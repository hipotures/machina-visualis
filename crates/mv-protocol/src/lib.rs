//! Version 1 shape, semantic and compatibility validation shared by the runtime.
use anyhow::{Context, Result, ensure};
use serde_json::{Map, Value};
use std::collections::{BTreeMap, BTreeSet};

pub const VERSION: u64 = 1;
pub const MAX_FILE_BYTES: usize = 1024 * 1024;
pub const MAX_BATCH_BYTES: usize = 16 * 1024 * 1024;
pub const MAX_BATCH_FILES: usize = 1000;

pub fn valid_id(s: &str) -> bool {
    !s.is_empty() && s.len() <= 80 && s.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_')
}
pub fn id(v: &Value) -> Result<&str> {
    let s = v.as_str().context("identifier must be a string")?;
    ensure!(valid_id(s), "invalid identifier");
    Ok(s)
}
pub fn version(v: &Value) -> Result<u64> {
    let n = v.as_u64().context("version must be an integer")?;
    ensure!((1..=99_999_999).contains(&n), "invalid version");
    Ok(n)
}
pub fn time_ms(v: &Value) -> Result<i64> {
    let s = v.as_str().context("timestamp must be a string")?;
    ensure!(s.ends_with('Z'), "timestamp must be UTC (Z)");
    Ok(chrono::DateTime::parse_from_rfc3339(s)?.timestamp_millis())
}
fn object<'a>(v: &'a Value, required: &[&str], optional: &[&str]) -> Result<&'a Map<String, Value>> {
    let m = v.as_object().context("expected object")?;
    for k in required { ensure!(m.contains_key(*k), "missing field {k}"); }
    for k in m.keys() { ensure!(required.contains(&k.as_str()) || optional.contains(&k.as_str()), "unknown field {k}"); }
    Ok(m)
}
fn array(v: &Value) -> Result<&Vec<Value>> { v.as_array().context("expected array") }
fn text(v: &Value) -> Result<&str> { v.as_str().context("expected string") }
fn opt_text(v: &Value, k: &str) -> Result<()> { if let Some(x) = v.get(k) { text(x)?; } Ok(()) }
fn finite(v: &Value) -> Result<f64> {
    let n = v.as_f64().context("expected number")?;
    ensure!(n.is_finite(), "non-finite number"); Ok(n)
}
fn bound(v: &Value) -> Result<Option<f64>> { if v.is_null() { Ok(None) } else { Ok(Some(finite(v)?)) } }
fn named<'a>(v: &'a Value) -> Result<BTreeMap<&'a str, &'a Value>> {
    let mut m = BTreeMap::new();
    for x in array(v)? { ensure!(m.insert(id(&x["id"])?, x).is_none(), "duplicate ID"); }
    ensure!(!m.is_empty(), "empty declarations");
    Ok(m)
}
fn one_of(v: &Value, choices: &[&str]) -> Result<()> { ensure!(choices.contains(&text(v)?), "unsupported value"); Ok(()) }

fn validate_dimension(d: &Value) -> Result<()> {
    object(d, &["id", "type"], &["label", "unit", "domain", "min", "max", "quantization", "origin", "nullable"])?;
    id(&d["id"])?;
    let ty = text(&d["type"])?;
    ensure!(["time","integer","number","string","boolean"].contains(&ty), "unknown dimension type");
    opt_text(d,"label")?; opt_text(d,"unit")?;
    if let Some(domain) = d.get("domain") { one_of(domain,&["continuous","discrete","categorical","temporal"])?; }
    if let Some(n) = d.get("nullable") { ensure!(n.is_boolean(), "nullable must be boolean"); }
    let lo = bound(&d["min"])?; let hi = bound(&d["max"])?;
    if let (Some(a), Some(b)) = (lo, hi) { ensure!(a <= b, "inverted bounds"); }
    let q = bound(&d["quantization"])?;
    if let Some(q) = q { ensure!(q > 0.0, "quantization must be positive"); }
    if let Some(o) = d.get("origin") { finite(o)?; }
    if !["integer","number"].contains(&ty) { ensure!(lo.is_none() && hi.is_none() && q.is_none() && d.get("origin").is_none(), "numeric constraints on non-numeric dimension"); }
    Ok(())
}
fn validate_cell(v: &Value, d: &Value) -> Result<()> {
    if v.is_null() { ensure!(d["nullable"] == true, "null in non-nullable dimension"); return Ok(()); }
    match text(&d["type"])? {
        "time" => { time_ms(v)?; }
        "string" => { text(v)?; }
        "boolean" => ensure!(v.is_boolean(), "expected boolean"),
        "integer" | "number" => {
            let n = finite(v)?;
            if d["type"] == "integer" {
                ensure!(v.as_i64().is_some_and(|x| x.unsigned_abs() <= 9_007_199_254_740_991), "expected safe integer");
            }
            if let Some(lo) = bound(&d["min"])? { ensure!(n >= lo, "below minimum"); }
            if let Some(hi) = bound(&d["max"])? { ensure!(n <= hi, "above maximum"); }
            if let Some(q) = bound(&d["quantization"])? {
                let t = (n - d["origin"].as_f64().unwrap_or(0.0)) / q;
                ensure!(t.is_finite() && (t-t.round()).abs() <= 1e-8_f64.max(t.abs()*f64::EPSILON*4.0), "invalid quantization");
            }
        }
        _ => anyhow::bail!("unknown dimension type")
    }
    Ok(())
}
fn safe_option(v: &Value, depth: usize, parent: &str) -> Result<()> {
    ensure!(depth <= 32, "option nesting too deep");
    if let Some(s) = v.as_str() {
        let lower = s.to_ascii_lowercase();
        ensure!(!s.contains('<') && !["javascript:", "data:", "image:", "http://", "https://"].iter().any(|x| lower.contains(x)), "external or HTML option");
    }
    if let Some(m) = v.as_object() {
        for (k,x) in m {
            ensure!(!["__proto__","prototype","constructor","renderItem","formatter","dataset","source","graphic","rich","link","url","image","backgroundColor","color","textStyle","toolbox","aria","tooltip","animation","universalTransition","optionToContent"].contains(&k.as_str()), "unsupported option {k}");
            ensure!(k != "data" || ["markLine","markPoint","markArea"].contains(&parent), "data must come from a dataset");
            safe_option(x,depth+1,k)?;
        }
    }
    if let Some(a) = v.as_array() { for x in a { safe_option(x,depth+1,parent)?; } }
    Ok(())
}
pub fn validate_definition(v: &Value) -> Result<()> {
    object(v,&["protocol_version","experiment_id","version","title","datasets","widgets","layout"],&["description"])?;
    ensure!(v["protocol_version"].as_u64() == Some(VERSION),"unsupported protocol");
    id(&v["experiment_id"])?; version(&v["version"])?;
    ensure!(!text(&v["title"])?.is_empty(),"empty title"); opt_text(v,"description")?;
    let datasets = named(&v["datasets"])?;
    for d in datasets.values() {
        object(d,&["id","mode","dimensions"],&[])?;
        one_of(&d["mode"],&["append","snapshot"])?;
        for dim in named(&d["dimensions"])?.values() { validate_dimension(dim)?; }
    }
    let widgets = named(&v["widgets"])?;
    for w in widgets.values() {
        object(w,&["id","title","kind","datasets"],&["description","option","field","reduce"])?;
        text(&w["title"])?; opt_text(w,"description")?;
        let ids = array(&w["datasets"])?;
        ensure!(!ids.is_empty(),"no widget datasets");
        let mut unique = BTreeSet::new();
        let mut sets = Vec::new();
        for x in ids { let key=id(x)?; ensure!(unique.insert(key),"duplicate widget dataset"); sets.push(*datasets.get(key).context("unknown widget dataset")?); }
        match text(&w["kind"])? {
            "chart" => {
                let option = &w["option"];
                ensure!(option.is_object(),"missing chart option");
                safe_option(option,0,"")?;
                let series = array(&option["series"])?;
                ensure!(!series.is_empty(),"no chart series");
                for s in series {
                    one_of(&s["type"],&["line","bar","scatter","heatmap","pie","boxplot","candlestick","effectScatter"])?;
                    let index = match s.get("datasetIndex") { Some(x)=>x.as_u64().context("invalid datasetIndex")? as usize, None=>0 };
                    let set = sets.get(index).context("invalid datasetIndex")?;
                    let dims = named(&set["dimensions"])?;
                    let encode = s["encode"].as_object().context("series requires encode")?;
                    ensure!(!encode.is_empty(),"empty encode");
                    for x in encode.values() {
                        let check = |x:&Value| -> Result<()> {
                            if let Some(k)=x.as_str() { ensure!(dims.contains_key(k),"unknown encoded dimension {k}"); }
                            else { ensure!(x.as_u64().is_some_and(|i| i < dims.len() as u64),"invalid encoded dimension index"); }
                            Ok(())
                        };
                        if let Some(a)=x.as_array(){for x in a{check(x)?;}}else{check(x)?;}
                    }
                }
            }
            "kpi" => {
                ensure!(sets.len()==1,"KPI requires one dataset");
                let dims=named(&sets[0]["dimensions"])?;
                let field=dims.get(id(&w["field"])?).context("unknown KPI field")?;
                one_of(&w["reduce"],&["last","min","max","sum"])?;
                if w["reduce"]!="last" { one_of(&field["type"],&["integer","number"])?; }
            }
            "table" => ensure!(sets.len()==1,"table requires one dataset"),
            _ => anyhow::bail!("unknown widget kind")
        }
    }
    let mut placed=BTreeSet::new();
    let sections=array(&v["layout"])?; ensure!(!sections.is_empty(),"empty layout");
    for sec in sections {
        object(sec,&["title","panels"],&[])?; text(&sec["title"])?;
        let panels=array(&sec["panels"])?; ensure!(!panels.is_empty(),"empty section");
        for p in panels {
            object(p,&["title","columns","widgets"],&[])?; text(&p["title"])?;
            ensure!(p["columns"].as_u64().is_some_and(|n|(1..=4).contains(&n)),"invalid panel columns");
            let list=array(&p["widgets"])?; ensure!(!list.is_empty(),"empty panel");
            for w in list { let k=id(w)?; ensure!(widgets.contains_key(k)&&placed.insert(k),"invalid widget placement"); }
        }
    }
    ensure!(placed.len()==widgets.len(),"unplaced widgets");
    Ok(())
}
pub fn compatible(a: &Value,b: &Value) -> Result<()> {
    ensure!(a["experiment_id"]==b["experiment_id"],"experiment identity mismatch");
    let left=named(&a["datasets"])?; let right=named(&b["datasets"])?;
    for (id,x) in left { if let Some(y)=right.get(id) { ensure!(x==*y,"dataset {id} changed semantics"); } }
    Ok(())
}
pub fn validate_measurement(v: &Value, definition: &Value) -> Result<()> {
    object(v,&["protocol_version","experiment_id","measurement_id","definition_version","observed_at","datasets"],&["status"])?;
    ensure!(v["protocol_version"].as_u64()==Some(VERSION),"unsupported protocol");
    id(&v["experiment_id"])?; id(&v["measurement_id"])?;
    ensure!(v["experiment_id"]==definition["experiment_id"]&&version(&v["definition_version"])?==version(&definition["version"])?,"definition mismatch");
    time_ms(&v["observed_at"])?;
    if let Some(s)=v.get("status"){one_of(s,&["running","completed","failed","interrupted"])?;}
    let datasets=named(&definition["datasets"])?;
    for (k,rows) in v["datasets"].as_object().context("datasets must be an object")? {
        let d=datasets.get(k.as_str()).context("unknown dataset")?;
        let dims=named(&d["dimensions"])?;
        for row in array(rows)? {
            let m=row.as_object().context("invalid row")?;
            ensure!(m.len()==dims.len(),"row dimensions mismatch");
            for (id,dim) in &dims { validate_cell(m.get(*id).context("missing dimension")?,dim).with_context(||format!("dataset {k}, dimension {id}"))?; }
        }
    }
    Ok(())
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn published_archives_validate() {
        for fixture in [
            include_str!("../../../dashboards/demo-tensor/archive.json"),
            include_str!("../../../dashboards/demo-cwc/archive.json"),
            include_str!("../../../dashboards/demo-benchmark/archive.json"),
        ] {
            let a:Value=serde_json::from_str(fixture).unwrap();
            let d=&a["definitions"][0];validate_definition(d).unwrap();
            for m in a["measurements"].as_array().unwrap(){validate_measurement(m,d).unwrap();}
        }
    }
    #[test]
    fn rejects_bad_values_and_duplicate_placements() {
        let mut d:Value=serde_json::from_str(include_str!("../../../protocol/examples/demo-tensor/definition.json")).unwrap();
        let mut m:Value=serde_json::from_str(include_str!("../../../protocol/examples/demo-tensor/measurement.json")).unwrap();
        m["datasets"]["progress"][0]["rank"]=serde_json::json!(12.5);
        assert!(validate_measurement(&m,&d).is_err());
        d["layout"][0]["panels"][0]["widgets"].as_array_mut().unwrap().push(serde_json::json!("rank"));
        assert!(validate_definition(&d).is_err());
    }
}
