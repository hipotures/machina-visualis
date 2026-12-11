//! Immutable-file spool transport. No database or visualization dependencies.
use anyhow::{Context, Result, ensure};
use axum::{Json, Router, extract::{Path as RoutePath, Query, State}, http::{HeaderMap, StatusCode}, response::{IntoResponse, Response}, routing::{get, post}};
use clap::Parser;
use mv_protocol::{MAX_BATCH_BYTES, MAX_BATCH_FILES, MAX_FILE_BYTES, valid_id};
use serde::Deserialize;
use serde_json::{Value,json};
use std::{fs, io::Read, path::{Path,PathBuf}, sync::Arc};
#[derive(Parser)]
struct Settings {
    #[arg(long,env="MV_SPOOL")] spool:PathBuf,
    #[arg(long,env="MV_SOURCE_BIND",default_value="127.0.0.1:8790")] bind:std::net::SocketAddr,
    #[arg(long,env="MV_SOURCE_TOKEN",hide_env_values=true)] token:String,
}
#[derive(Clone)]
struct App { root:PathBuf, token:Arc<str> }
struct Error(StatusCode,String);
impl IntoResponse for Error {
    fn into_response(self)->Response{(self.0,Json(json!({"error":self.1}))).into_response()}
}
type Api=std::result::Result<Json<Value>,Error>;
fn bad(e:impl ToString)->Error{Error(StatusCode::BAD_REQUEST,e.to_string())}
fn authorize(a:&App,h:&HeaderMap)->std::result::Result<(),Error>{
    let s=h.get("authorization").and_then(|v|v.to_str().ok()).and_then(|v|v.strip_prefix("Bearer ")).unwrap_or("");
    if s.len()==a.token.len()&&s.bytes().zip(a.token.bytes()).fold(0u8,|acc,(x,y)|acc|(x^y))==0 {Ok(())}else{Err(Error(StatusCode::UNAUTHORIZED,"unauthorized".into()))}
}
fn directory(p:&Path)->Result<()> {
    let m=fs::symlink_metadata(p)?;
    ensure!(m.is_dir()&&!m.file_type().is_symlink(),"not a regular directory"); Ok(())
}
fn experiment(a:&App,id:&str)->Result<PathBuf>{
    ensure!(valid_id(id),"invalid experiment ID");
    let p=a.root.join(id);directory(&p)?;Ok(p)
}
fn read_json(p:&Path)->Result<Value>{
    let m=fs::symlink_metadata(p)?;
    ensure!(m.is_file()&&!m.file_type().is_symlink()&&m.len()<=MAX_FILE_BYTES as u64,"invalid or oversized JSON file");
    let mut bytes=Vec::new();fs::File::open(p)?.take((MAX_FILE_BYTES+1) as u64).read_to_end(&mut bytes)?;
    ensure!(bytes.len()<=MAX_FILE_BYTES,"oversized JSON file");
    Ok(serde_json::from_slice(&bytes)?)
}
fn json_files(p:&Path)->Result<Vec<PathBuf>>{
    directory(p)?;
    let mut files=Vec::new();
    for e in fs::read_dir(p)? { let p=e?.path(); if p.extension().and_then(|x|x.to_str())==Some("json"){let m=fs::symlink_metadata(&p)?;ensure!(m.is_file()&&!m.file_type().is_symlink(),"invalid JSON entry");files.push(p);} }
    files.sort();Ok(files)
}
fn versions(p:&Path)->Result<Vec<u64>>{
    json_files(&p.join("definitions"))?.iter().map(|p|{
        let s=p.file_stem().and_then(|x|x.to_str()).context("invalid definition filename")?;
        let n=s.parse::<u64>()?;ensure!(n>0&&n<=99_999_999&&s==format!("{n:08}"),"invalid definition filename");Ok(n)
    }).collect()
}
async fn blocking(f:impl FnOnce()->Result<Value>+Send+'static)->Api{
    let value=tokio::task::spawn_blocking(f).await.map_err(|_|Error(StatusCode::INTERNAL_SERVER_ERROR,"worker failure".into()))?.map_err(|e|{eprintln!("spool error: {e:#}");Error(StatusCode::UNPROCESSABLE_ENTITY,"spool entry invalid or inaccessible".into())})?;
    Ok(Json(value))
}
async fn health(State(a):State<App>)->Response{
    match tokio::task::spawn_blocking(move||fs::read_dir(a.root).map(|_|())).await{
        Ok(Ok(()))=>(StatusCode::OK,Json(json!({"status":"pass"}))).into_response(),
        _=>(StatusCode::SERVICE_UNAVAILABLE,Json(json!({"status":"fail"}))).into_response()
    }
}
async fn inventory(State(a):State<App>,h:HeaderMap)->Api{
    authorize(&a,&h)?;
    blocking(move||{
        directory(&a.root)?;
        let mut out=Vec::new();
        for entry in fs::read_dir(&a.root)?{
            let entry=entry?;let ft=entry.file_type()?;
            if !ft.is_dir()||ft.is_symlink(){continue}
            let name=entry.file_name();let id=name.to_str().context("non UTF-8 experiment ID")?;
            ensure!(valid_id(id),"invalid experiment directory name");
            // A producer can be creating a directory before its first definition.
            let p=entry.path();if !p.join("definitions").exists(){continue}
            let versions=versions(&p)?;if versions.is_empty(){continue}
            out.push(json!({"id":id,"versions":versions}));
        }
        out.sort_by(|x,y|x["id"].as_str().cmp(&y["id"].as_str()));
        Ok(json!({"experiments":out}))
    }).await
}
async fn definition(State(a):State<App>,RoutePath((id,v)):RoutePath<(String,u64)>,h:HeaderMap)->Api{
    authorize(&a,&h)?;if !valid_id(&id)||v==0||v>99_999_999{return Err(bad("invalid experiment or version"));}
    blocking(move||{
        let dir=experiment(&a,&id)?.join("definitions");directory(&dir)?;
        let x=read_json(&dir.join(format!("{v:08}.json")))?;
        ensure!(x["experiment_id"].as_str()==Some(id.as_str())&&x["version"].as_u64()==Some(v),"definition identity mismatch");
        Ok(x)
    }).await
}
#[derive(Deserialize)]
struct BatchQuery{limit:Option<usize>}
async fn measurements(State(a):State<App>,RoutePath(id):RoutePath<String>,Query(q):Query<BatchQuery>,h:HeaderMap)->Api{
    authorize(&a,&h)?;let limit=q.limit.unwrap_or(100);if !valid_id(&id)||!(1..=MAX_BATCH_FILES).contains(&limit){return Err(bad("invalid experiment or limit"));}
    blocking(move||{
        let p=experiment(&a,&id)?.join("pending");
        if !p.exists(){return Ok(json!({"measurements":[]}));}
        let mut out=Vec::new();let mut size=32;
        for path in json_files(&p)?.into_iter().take(limit){
            let name=path.file_stem().and_then(|x|x.to_str()).context("invalid filename")?;ensure!(valid_id(name),"invalid measurement filename");
            let x=read_json(&path)?;ensure!(x["experiment_id"].as_str()==Some(id.as_str())&&x["measurement_id"].as_str()==Some(name),"measurement identity mismatch");
            size+=serde_json::to_vec(&x)?.len()+1;
            if size>MAX_BATCH_BYTES{break}
            out.push(x);
        }
        Ok(json!({"measurements":out}))
    }).await
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Ack{ids:Vec<String>}
async fn ack(State(a):State<App>,RoutePath(id):RoutePath<String>,h:HeaderMap,Json(q):Json<Ack>)->Api{
    authorize(&a,&h)?;
    let unique:std::collections::BTreeSet<_>=q.ids.iter().collect();
    if !valid_id(&id)||q.ids.is_empty()||q.ids.len()>MAX_BATCH_FILES||unique.len()!=q.ids.len()||q.ids.iter().any(|x|!valid_id(x)){return Err(bad("invalid ACK"));}
    blocking(move||{
        let p=experiment(&a,&id)?.join("pending");
        if p.exists(){directory(&p)?;}
        for id in &q.ids{
            let f=p.join(format!("{id}.json"));
            match fs::symlink_metadata(&f){
                Ok(m)=>{ensure!(m.is_file()&&!m.file_type().is_symlink(),"invalid ACK target");match fs::remove_file(&f){Ok(())=>{},Err(e) if e.kind()==std::io::ErrorKind::NotFound=>{},Err(e)=>return Err(e.into())}}
                Err(e) if e.kind()==std::io::ErrorKind::NotFound=>{},
                Err(e)=>return Err(e.into()),
            }
        }
        #[cfg(unix)]
        if p.exists(){fs::File::open(&p)?.sync_all()?;}
        Ok(json!({"acknowledged":q.ids}))
    }).await
}
async fn shutdown(){
    #[cfg(unix)]
    {if let Ok(mut term)=tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate()){tokio::select!{_=tokio::signal::ctrl_c()=>{},_=term.recv()=>{}}return;}}
    let _=tokio::signal::ctrl_c().await;
}
#[tokio::main]
async fn main()->Result<()>{
    let settings=Settings::parse();ensure!(settings.token.len()>=32,"source token must have at least 32 characters");
    fs::create_dir_all(&settings.spool)?;directory(&settings.spool)?;
    let state=App{root:settings.spool.canonicalize()?,token:Arc::from(settings.token)};
    let app=Router::new().route("/health",get(health)).route("/api/v1/experiments",get(inventory))
        .route("/api/v1/experiments/{id}/definitions/{version}",get(definition))
        .route("/api/v1/experiments/{id}/measurements",get(measurements))
        .route("/api/v1/experiments/{id}/ack",post(ack)).with_state(state);
    let listener=tokio::net::TcpListener::bind(settings.bind).await?;eprintln!("mv-source listening on {}",listener.local_addr()?);
    axum::serve(listener,app).with_graceful_shutdown(shutdown()).await?;Ok(())
}
