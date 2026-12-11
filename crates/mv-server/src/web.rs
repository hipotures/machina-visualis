//! Shared static assets, authenticated operator API, and HomeStack health.
use crate::App;
use anyhow::Result;
use axum::{Json,Router,extract::{State,Path,Query},http::{HeaderMap,StatusCode,header},response::{IntoResponse,Response},routing::{get,patch}};
use serde::Deserialize;
use serde_json::{Value,json};
use sqlx::Row;
use std::sync::atomic::Ordering;
use laravel::prelude::{Application,Router as LaravelRouter};
use laravel::http::middleware::TrustHosts;
struct ApiError(StatusCode,String);
impl IntoResponse for ApiError{fn into_response(self)->Response{(self.0,Json(json!({"error":self.1}))).into_response()}}
impl From<sqlx::Error> for ApiError{fn from(e:sqlx::Error)->Self{eprintln!("database: {e}");Self(StatusCode::INTERNAL_SERVER_ERROR,"database error".into())}}
impl From<serde_json::Error> for ApiError{fn from(e:serde_json::Error)->Self{eprintln!("stored JSON: {e}");Self(StatusCode::INTERNAL_SERVER_ERROR,"stored JSON invalid".into())}}
type Api=std::result::Result<Json<Value>,ApiError>;
fn bad(msg:&str)->ApiError{ApiError(StatusCode::BAD_REQUEST,msg.into())}
fn auth(a:&App,h:&HeaderMap)->std::result::Result<(),ApiError>{
    let s=h.get(header::AUTHORIZATION).and_then(|v|v.to_str().ok()).and_then(|v|v.strip_prefix("Bearer ")).unwrap_or("");
    if s.len()==a.token.len()&&s.bytes().zip(a.token.bytes()).fold(0u8,|a,(x,y)|a|(x^y))==0{Ok(())}else{Err(ApiError(StatusCode::UNAUTHORIZED,"unauthorized".into()))}
}
async fn source_list(State(a):State<App>,h:HeaderMap)->Api{
    auth(&a,&h)?;
    let rows=sqlx::query("SELECT id,name,url,enabled,last_success,last_error FROM sources ORDER BY name,id").fetch_all(&a.db).await?;
    Ok(Json(json!({"sources":rows.into_iter().map(|r|json!({"id":r.get::<String,_>("id"),"name":r.get::<String,_>("name"),"url":r.get::<String,_>("url"),"enabled":r.get::<i64,_>("enabled")!=0,"last_success":r.get::<Option<String>,_>("last_success"),"last_error":r.get::<Option<String>,_>("last_error")})).collect::<Vec<_>>()})))
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct SourceInput{name:String,url:String,token:String}
async fn add_source(State(a):State<App>,h:HeaderMap,Json(s):Json<SourceInput>)->Api{
    auth(&a,&h)?;
    let url=reqwest::Url::parse(&s.url).map_err(|_|bad("invalid URL"))?;
    if !["http","https"].contains(&url.scheme())||url.host_str().is_none()||!url.username().is_empty()||url.password().is_some()||url.query().is_some()||url.fragment().is_some()||url.path()!="/"||s.name.trim().is_empty()||s.name.len()>128||s.token.len()<32||s.token.len()>256||!s.token.bytes().all(|b|b.is_ascii_graphic()){return Err(bad("invalid source settings"));}
    let count=sqlx::query_scalar::<_,i64>("SELECT COUNT(*) FROM sources").fetch_one(&a.db).await?;if count>=64{return Err(bad("source limit reached"));}
    let id=uuid::Uuid::new_v4().to_string();
    let result=sqlx::query("INSERT INTO sources(id,name,url,token) VALUES(?,?,?,?) ON CONFLICT(url) DO NOTHING").bind(&id).bind(s.name.trim()).bind(url.as_str().trim_end_matches('/')).bind(s.token).execute(&a.db).await?;
    if result.rows_affected()==0{return Err(ApiError(StatusCode::CONFLICT,"source URL already registered".into()));}
    Ok(Json(json!({"id":id})))
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Enable{enabled:bool}
async fn set_enabled(State(a):State<App>,Path(id):Path<String>,h:HeaderMap,Json(s):Json<Enable>)->Api{
    auth(&a,&h)?;let result=sqlx::query("UPDATE sources SET enabled=? WHERE id=?").bind(if s.enabled{1i64}else{0}).bind(id).execute(&a.db).await?;
    if result.rows_affected()==0{return Err(ApiError(StatusCode::NOT_FOUND,"source not found".into()));}Ok(Json(json!({"ok":true})))
}
async fn remove_source(State(a):State<App>,Path(id):Path<String>,h:HeaderMap)->Api{
    auth(&a,&h)?;sqlx::query("DELETE FROM sources WHERE id=?").bind(id).execute(&a.db).await?;Ok(Json(json!({"ok":true})))
}
async fn experiments(State(a):State<App>,h:HeaderMap)->Api{
    auth(&a,&h)?;
    let rows=sqlx::query("SELECT d.experiment_id,d.version,d.payload,(SELECT COUNT(*) FROM measurements m WHERE m.experiment_id=d.experiment_id) AS count,(SELECT MAX(observed_ms) FROM measurements m WHERE m.experiment_id=d.experiment_id) AS latest FROM definitions d WHERE d.version=(SELECT MAX(x.version) FROM definitions x WHERE x.experiment_id=d.experiment_id) ORDER BY latest DESC,d.experiment_id").fetch_all(&a.db).await?;
    let mut result=Vec::new();
    for r in rows{let d:Value=serde_json::from_str(&r.get::<String,_>("payload"))?;result.push(json!({"id":r.get::<String,_>("experiment_id"),"version":r.get::<i64,_>("version"),"title":d["title"],"count":r.get::<i64,_>("count"),"latest":r.get::<Option<i64>,_>("latest")}));}
    Ok(Json(json!({"experiments":result})))
}
#[derive(Deserialize)]
struct ArchiveQuery{limit:Option<i64>,since_ms:Option<i64>,before_ms:Option<i64>}
async fn archive(State(a):State<App>,Path(id):Path<String>,Query(q):Query<ArchiveQuery>,h:HeaderMap)->Api{
    auth(&a,&h)?;if !mv_protocol::valid_id(&id){return Err(bad("invalid experiment ID"));}
    let limit=q.limit.unwrap_or(10000);if !(1..=10000).contains(&limit){return Err(bad("limit must be 1..10000"));}
    let since=q.since_ms.unwrap_or(i64::MIN);let before=q.before_ms.unwrap_or(i64::MAX);
    if since>before{return Err(bad("inverted time window"));}
    let mut tx=a.db.begin().await?;
    let defs=sqlx::query_scalar::<_,String>("SELECT payload FROM definitions WHERE experiment_id=? ORDER BY version").bind(&id).fetch_all(&mut *tx).await?;
    if defs.is_empty(){return Err(ApiError(StatusCode::NOT_FOUND,"experiment not found".into()));}
    let (count,bytes):(i64,i64)=sqlx::query_as("SELECT COUNT(*),COALESCE(SUM(length(CAST(payload AS BLOB))),0) FROM measurements WHERE experiment_id=? AND observed_ms>=? AND observed_ms<=?").bind(&id).bind(since).bind(before).fetch_one(&mut *tx).await?;
    if count>limit||bytes>64*1024*1024{return Err(ApiError(StatusCode::PAYLOAD_TOO_LARGE,"archive exceeds response budget; choose a smaller time window".into()));}
    let mut rows=sqlx::query_scalar::<_,String>("SELECT payload FROM measurements WHERE experiment_id=? AND observed_ms>=? AND observed_ms<=? ORDER BY observed_ms,id LIMIT ?").bind(&id).bind(since).bind(before).bind(limit).fetch_all(&mut *tx).await?;
    if q.since_ms.is_some(){
        // Return original predecessor measurements, not invented or altered
        // samples. The renderer excludes their append rows from the window.
        let latest:Value=serde_json::from_str(defs.last().expect("nonempty"))?;
        let mut baseline=std::collections::BTreeSet::new();
        if let Some(datasets)=latest["datasets"].as_array(){
            for dataset in datasets.iter().filter(|d|d["mode"]=="snapshot"){
                let Some(key)=dataset["id"].as_str() else{continue};
                let prior=sqlx::query_scalar::<_,String>("SELECT m.payload FROM measurements m WHERE m.experiment_id=? AND m.observed_ms<? AND EXISTS (SELECT 1 FROM json_each(m.payload,'$.datasets') j WHERE j.key=?) ORDER BY m.observed_ms DESC,m.id DESC LIMIT 1").bind(&id).bind(since).bind(key).fetch_optional(&mut *tx).await?;
                if let Some(prior)=prior{baseline.insert(prior);}
            }
        }
        rows.extend(baseline);
    }
    tx.commit().await?;
    let mut size=0usize;
    let parse=|items:Vec<String>,size:&mut usize|->std::result::Result<Vec<Value>,ApiError>{
        let mut out=Vec::new();for raw in items{*size=size.saturating_add(raw.len());if *size>64*1024*1024{return Err(ApiError(StatusCode::PAYLOAD_TOO_LARGE,"archive exceeds response budget".into()));}out.push(serde_json::from_str(&raw)?);}Ok(out)
    };
    Ok(Json(json!({"protocol_version":1,"experiment_id":id,"definitions":parse(defs,&mut size)?,"measurements":parse(rows,&mut size)?})))
}

async fn probe(State(a):State<App>)->StatusCode{
    match sqlx::query_scalar::<_,i64>("SELECT 1").fetch_one(&a.db).await{Ok(1)=>StatusCode::OK,_=>StatusCode::SERVICE_UNAVAILABLE}
}
fn health_response(a:&App,ready:Option<bool>)->Response{
    let live=a.alive();let pass=live&&ready.unwrap_or(true);let status=if pass{"pass"}else{"fail"};
    let mut checks=json!({"heartbeat:age":[{"status":if live{"pass"}else{"fail"},"observedValue":a.age(),"observedUnit":"s"}],"heartbeat:count":[{"status":if live{"pass"}else{"fail"},"observedValue":a.heartbeat_count.load(Ordering::Relaxed)}]});
    if let Some(ok)=ready{checks["database:connection"]=json!([{"status":if ok{"pass"}else{"fail"}}]);}
    (if pass{StatusCode::OK}else{StatusCode::SERVICE_UNAVAILABLE},[(header::CONTENT_TYPE,"application/health+json"),(header::CACHE_CONTROL,"no-store")],Json(json!({"status":status,"checks":checks}))).into_response()
}
async fn live(State(a):State<App>)->Response{health_response(&a,None)}
async fn ready(State(a):State<App>)->Response{let ok=sqlx::query_scalar::<_,i64>("SELECT 1").fetch_one(&a.db).await.is_ok();health_response(&a,Some(ok))}
async fn status(State(a):State<App>)->Response{
    let rss=std::fs::read_to_string("/proc/self/status").ok().and_then(|s|s.lines().find(|l|l.starts_with("VmRSS:")).and_then(|l|l.split_whitespace().nth(1)).and_then(|s|s.parse::<u64>().ok())).and_then(|n|n.checked_mul(1024)).filter(|n|*n>0);
    ([(header::CACHE_CONTROL,"no-store")],Json(json!({"schema":3,"status":if a.alive(){"pass"}else{"fail"},"process_rss_bytes":rss}))).into_response()
}
fn asset(bytes:&'static [u8],mime:&'static str)->Response{([(header::CONTENT_TYPE,mime),(header::X_CONTENT_TYPE_OPTIONS,"nosniff")],bytes).into_response()}
async fn home()->Response{asset(include_bytes!("../../../live/index.html"),"text/html; charset=utf-8")}
async fn live_js()->Response{asset(include_bytes!("../../../live/app.js"),"text/javascript; charset=utf-8")}
async fn renderer_js()->Response{asset(include_bytes!("../../../renderer/renderer.js"),"text/javascript; charset=utf-8")}
async fn renderer_css()->Response{asset(include_bytes!("../../../renderer/renderer.css"),"text/css; charset=utf-8")}
async fn echarts()->Response{asset(include_bytes!("../../../renderer/vendor/echarts.min.js"),"text/javascript; charset=utf-8")}
async fn mechanics(Path(path):Path<String>)->Response{
    match path.as_str(){
        "the-mechanics.css"=>asset(include_bytes!("../../../vendor/the-mechanics/the-mechanics.css"),"text/css; charset=utf-8"),
        "fonts.css"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts.css"),"text/css; charset=utf-8"),
        "fonts/ibm-plex-sans-latin-400-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-sans-latin-400-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-sans-latin-500-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-sans-latin-500-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-sans-latin-600-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-sans-latin-600-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-sans-latin-700-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-sans-latin-700-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-sans-latin-ext-400-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-sans-latin-ext-400-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-sans-latin-ext-500-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-sans-latin-ext-500-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-sans-latin-ext-600-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-sans-latin-ext-600-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-sans-latin-ext-700-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-sans-latin-ext-700-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-mono-latin-400-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-mono-latin-400-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-mono-latin-500-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-mono-latin-500-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-mono-latin-600-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-mono-latin-600-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-mono-latin-700-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-mono-latin-700-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-mono-latin-ext-400-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-mono-latin-ext-400-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-mono-latin-ext-500-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-mono-latin-ext-500-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-mono-latin-ext-600-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-mono-latin-ext-600-normal.woff2"),"font/woff2"),
        "fonts/ibm-plex-mono-latin-ext-700-normal.woff2"=>asset(include_bytes!("../../../vendor/the-mechanics/fonts/ibm-plex-mono-latin-ext-700-normal.woff2"),"font/woff2"),
        _=>StatusCode::NOT_FOUND.into_response()
    }
}
pub async fn router(a:App)->Result<Router>{
    // Keep the same Laravel Rust bootstrap as the existing dashboards. Axum
    // owns the typed API extractors and exact embedded asset routes.
    let application=Application::configure().with_routing(|routing,_|{routing.routes(|_r:&mut LaravelRouter|{});})
        .with_middleware(|middleware,_|{middleware.remove::<TrustHosts>();}).try_create().map_err(|e|anyhow::anyhow!("{e}"))?;
    application.boot().await.map_err(|e|anyhow::anyhow!("{e}"))?;
    let api=Router::new().route("/",get(home)).route("/live/app.js",get(live_js))
        .route("/renderer/renderer.js",get(renderer_js)).route("/renderer/renderer.css",get(renderer_css))
        .route("/renderer/vendor/echarts.min.js",get(echarts)).route("/vendor/the-mechanics/{*path}",get(mechanics))
        .route("/health/probe",get(probe)).route("/health/live",get(live)).route("/health/ready",get(ready)).route("/.well-known/homestack/status",get(status))
        .route("/api/v1/sources",get(source_list).post(add_source)).route("/api/v1/sources/{id}",patch(set_enabled).delete(remove_source))
        .route("/api/v1/experiments",get(experiments)).route("/api/v1/archives/{id}",get(archive)).with_state(a);
    Ok(application.into_router().merge(api))
}
