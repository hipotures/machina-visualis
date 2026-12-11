//! Bounded independent source polling, durable import, then exact-ID ACK.
use crate::App;
use anyhow::{Context,Result,ensure};
use mv_protocol::{MAX_BATCH_BYTES,MAX_FILE_BYTES,compatible,id,validate_definition,validate_measurement,version,time_ms};
use serde_json::{Value,json};
use sqlx::{Row,SqlitePool};
use std::{collections::{HashMap,BTreeSet},time::Duration};
#[derive(Clone)]
struct Source{id:String,url:String,token:String}
async fn request(a:&App,s:&Source,path:&str,body:Option<Value>,limit:usize)->Result<Value>{
    let url=format!("{}{}",s.url,path);
    let mut req=if let Some(body)=body{a.client.post(url).json(&body)}else{a.client.get(url)};
    req=req.bearer_auth(&s.token);
    let mut response=req.send().await?.error_for_status()?;
    ensure!(response.content_length().is_none_or(|n|n<=limit as u64),"response too large");
    let mut bytes=Vec::new();
    while let Some(chunk)=response.chunk().await?{ensure!(bytes.len()+chunk.len()<=limit,"response too large");bytes.extend_from_slice(&chunk);}
    Ok(serde_json::from_slice(&bytes)?)
}
async fn save_definition(db:&SqlitePool,s:&Source,v:&Value)->Result<()>{
    validate_definition(v)?;
    let exp=id(&v["experiment_id"])?;let ver=version(&v["version"])? as i64;let payload=serde_json::to_string(v)?;
    let mut tx=db.begin().await?;
    let existing=sqlx::query("SELECT version,payload FROM definitions WHERE experiment_id=?").bind(exp).fetch_all(&mut *tx).await?;
    for row in existing{let n:i64=row.try_get("version")?;let raw:String=row.try_get("payload")?;let old:Value=serde_json::from_str(&raw)?;if n==ver{ensure!(old==*v,"definition version reused with different content");}else{compatible(&old,v)?;}}
    sqlx::query("INSERT INTO definitions(experiment_id,version,payload,source_id) VALUES(?,?,?,?) ON CONFLICT(experiment_id,version) DO NOTHING").bind(exp).bind(ver).bind(payload).bind(&s.id).execute(&mut *tx).await?;
    tx.commit().await?;Ok(())
}
async fn save_batch(db:&SqlitePool,s:&Source,exp:&str,values:&[Value])->Result<Vec<String>>{
    let mut tx=db.begin().await?;let mut ack=Vec::new();let mut definitions=HashMap::<i64,Value>::new();let mut seen=BTreeSet::new();
    for v in values{
        ensure!(v["experiment_id"].as_str()==Some(exp),"measurement experiment mismatch");
        let mid=id(&v["measurement_id"])?;ensure!(seen.insert(mid),"duplicate ID in batch");
        let ver=version(&v["definition_version"])? as i64;
        if !definitions.contains_key(&ver){
            let raw=sqlx::query_scalar::<_,String>("SELECT payload FROM definitions WHERE experiment_id=? AND version=?").bind(exp).bind(ver).fetch_optional(&mut *tx).await?.context("missing measurement definition")?;
            definitions.insert(ver,serde_json::from_str(&raw)?);
        }
        validate_measurement(v,&definitions[&ver])?;
        let observed=time_ms(&v["observed_at"])?;let payload=serde_json::to_string(v)?;
        let existing=sqlx::query_scalar::<_,String>("SELECT payload FROM measurements WHERE experiment_id=? AND id=?").bind(exp).bind(mid).fetch_optional(&mut *tx).await?;
        if let Some(raw)=existing{let old:Value=serde_json::from_str(&raw)?;ensure!(old==*v,"measurement ID reused with different content");}
        else{sqlx::query("INSERT INTO measurements(experiment_id,id,version,observed_ms,payload,source_id) VALUES(?,?,?,?,?,?)").bind(exp).bind(mid).bind(ver).bind(observed).bind(payload).bind(&s.id).execute(&mut *tx).await?;}
        ack.push(mid.to_string());
    }
    // FULL synchronous SQLite WAL commit is the only permission to acknowledge.
    tx.commit().await?;Ok(ack)
}
async fn one(a:&App,s:&Source)->Result<()>{
    let inv=request(a,s,"/api/v1/experiments",None,MAX_BATCH_BYTES).await?;
    let experiments=inv["experiments"].as_array().context("invalid inventory")?;
    let mut failures=0;
    for experiment in experiments{
        let result=async{
            let exp=id(&experiment["id"])?;
            let vers=experiment["versions"].as_array().context("missing versions")?;
            for v in vers{let v=version(v)?;let origin=sqlx::query_scalar::<_,String>("SELECT source_id FROM definitions WHERE experiment_id=? AND version=?").bind(exp).bind(v as i64).fetch_optional(&a.db).await?;
                if origin.as_deref()!=Some(s.id.as_str()){let d=request(a,s,&format!("/api/v1/experiments/{exp}/definitions/{v}"),None,MAX_FILE_BYTES).await?;
                    ensure!(d["experiment_id"].as_str()==Some(exp)&&d["version"].as_u64()==Some(v),"definition identity mismatch");save_definition(&a.db,s,&d).await?;}
            }
            // Limit each cycle so a long offline backlog cannot starve the next experiment.
            for _ in 0..8{
                let b=request(a,s,&format!("/api/v1/experiments/{exp}/measurements?limit=100"),None,MAX_BATCH_BYTES).await?;
                let rows=b["measurements"].as_array().context("invalid batch")?;ensure!(rows.len()<=100,"batch too large");if rows.is_empty(){break;}
                let ids=save_batch(&a.db,s,exp,rows).await?;
                let response=request(a,s,&format!("/api/v1/experiments/{exp}/ack"),Some(json!({"ids":ids})),MAX_FILE_BYTES).await?;
                let got=response["acknowledged"].as_array().context("invalid ACK response")?;
                let got:BTreeSet<_>=got.iter().map(|x|x.as_str().unwrap_or("")).collect();let expected:BTreeSet<_>=ids.iter().map(String::as_str).collect();
                ensure!(got==expected,"incomplete ACK");
            }
            Ok::<(),anyhow::Error>(())
        }.await;
        if let Err(e)=result{failures+=1;eprintln!("source {} experiment import error: {e:#}",s.id);}
    }
    ensure!(failures==0,"{failures} experiment(s) failed synchronization");Ok(())
}
struct Jobs(HashMap<String,tokio::task::JoinHandle<()>>);
impl Drop for Jobs { fn drop(&mut self){for job in self.0.values(){job.abort();}} }
pub async fn run(a:App,poll:u64){
    let mut guard=Jobs(HashMap::new());
    let jobs=&mut guard.0;
    let mut tick=tokio::time::interval(Duration::from_secs(poll));
    loop{
        tick.tick().await;
        let rows=match sqlx::query("SELECT id,url,token FROM sources WHERE enabled=1").fetch_all(&a.db).await{Ok(rows)=>rows,Err(e)=>{eprintln!("source list: {e}");continue;}};
        let enabled:BTreeSet<String>=rows.iter().filter_map(|r|r.try_get("id").ok()).collect();
        jobs.retain(|id,job|{if !enabled.contains(id){job.abort();false}else{!job.is_finished()}});
        for row in rows{
            let s=Source{id:row.get("id"),url:row.get("url"),token:row.get("token")};
            if jobs.contains_key(&s.id){continue;}
            let key=s.id.clone();let app=a.clone();
            jobs.insert(key,tokio::spawn(async move{
                let result=one(&app,&s).await;
                let update=if let Err(e)=result{
                    // Persist only a bounded generic error; no URL/token or response body in UI.
                    eprintln!("source {} sync failed: {e:#}",s.id);
                    sqlx::query("UPDATE sources SET last_error='Synchronization failed; check source and server logs' WHERE id=?").bind(&s.id).execute(&app.db).await
                }else{sqlx::query("UPDATE sources SET last_success=?,last_error=NULL WHERE id=?").bind(chrono::Utc::now().to_rfc3339()).bind(&s.id).execute(&app.db).await};
                if let Err(e)=update{eprintln!("source status: {e}");}
            }));
        }
    }
}
