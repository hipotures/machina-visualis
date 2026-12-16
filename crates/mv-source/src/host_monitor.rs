//! Host-wide Linux telemetry, using the existing immutable spool protocol.
//! No scientific producer, network connection or model is required.
use anyhow::{Context, Result, ensure};
use chrono::{SecondsFormat, Utc};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value, json};
use std::{
    collections::{BTreeMap, BTreeSet},
    fs::{self, File, OpenOptions},
    io::Write,
    path::{Path, PathBuf},
    process::Command,
    thread,
    time::{Duration, Instant},
};

const GPU_FIELDS: [&str; 12] = [
    "util_pct", "vram_used_mib", "temp_c", "power_w", "power_limit_w",
    "gpu_mhz", "memory_mhz", "fan_pct", "pcie_gen", "pcie_width",
    "pcie_rx_mb_s", "pcie_tx_mb_s",
];
const QUERY: &str = "--query-gpu=index,uuid,name,memory.total,utilization.gpu,memory.used,temperature.gpu,power.draw,power.limit,clocks.gr,clocks.mem,fan.speed,pcie.link.gen.current,pcie.link.width.current";

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq, Eq)]
struct Card {
    uuid: String,
    name: String,
    total_mib: Option<u64>,
}
#[derive(Debug, Serialize, Deserialize)]
struct Identity {
    experiment: String,
    cards: Vec<Card>, // append-only slots; never reuse an old card's dataset
}
struct Reading {
    index: u32,
    card: Card,
    values: [Option<f64>; 12],
}

fn uuid() -> Result<String> {
    let id = fs::read_to_string("/proc/sys/kernel/random/uuid")?.trim().to_owned();
    ensure!(mv_protocol::valid_id(&id), "invalid random identifier");
    Ok(id)
}

fn mkdir(path: &Path) -> Result<()> {
    match fs::create_dir(path) {
        Ok(()) => {
            if let Some(parent) = path.parent() { File::open(parent)?.sync_all()?; }
        }
        Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => {}
        Err(e) => return Err(e.into()),
    }
    super::directory(path)
}

// No replacement of published files. Only local identity state may be replaced.
fn publish(path: &Path, bytes: &[u8], replace: bool) -> Result<()> {
    ensure!(bytes.len() <= mv_protocol::MAX_FILE_BYTES, "host sample too large");
    let parent = path.parent().context("missing parent")?;
    let temp = parent.join(format!(".host-{}.tmp", uuid()?));
    let result = (|| -> Result<()> {
        let mut f = OpenOptions::new().write(true).create_new(true).open(&temp)?;
        f.write_all(bytes)?;
        f.sync_all()?;
        drop(f);
        if replace {
            fs::rename(&temp, path)?;
        } else {
            fs::hard_link(&temp, path)?;
            fs::remove_file(&temp)?;
        }
        File::open(parent)?.sync_all()?;
        Ok(())
    })();
    let _ = fs::remove_file(&temp);
    result
}
fn read_identity(root: &Path) -> Result<Identity> {
    let path = root.join(".mv-host-monitor-state.json");
    match super::read_json(&path) {
        Ok(value) => {
            let state: Identity = serde_json::from_value(value)?;
            ensure!(mv_protocol::valid_id(&state.experiment) && state.experiment.starts_with("host-"), "invalid host identity");
            ensure!(state.cards.len() <= 64, "too many GPU slots");
            ensure!(state.cards.iter().map(|c| &c.uuid).collect::<BTreeSet<_>>().len() == state.cards.len(), "duplicate GPU identity");
            Ok(state)
        }
        Err(_e) if !path.exists() && fs::symlink_metadata(&path).is_err_and(|e| e.kind()==std::io::ErrorKind::NotFound) => {
            let state = Identity { experiment: format!("host-{}", uuid()?), cards: vec![] };
            publish(&path, &serde_json::to_vec(&state)?, false)?;
            Ok(state)
        }
        Err(e) => Err(e),
    }
}
fn number(s: &str) -> Option<f64> {
    s.trim().parse::<f64>().ok().filter(|n| n.is_finite() && *n >= 0.0)
}
fn parse_gpu(text: &str) -> Result<Vec<Reading>> {
    let mut result = Vec::new();
    let mut ids = BTreeSet::new();
    let mut indexes = BTreeSet::new();
    for line in text.lines().filter(|l| !l.trim().is_empty()) {
        let columns: Vec<_> = line.split(',').map(str::trim).collect();
        ensure!(columns.len() == 14, "unexpected NVIDIA CSV columns");
        let index = columns[0].parse::<u32>()?;
        let id = columns[1];
        ensure!(id.starts_with("GPU-") && mv_protocol::valid_id(id), "invalid GPU UUID");
        ensure!(ids.insert(id) && indexes.insert(index), "duplicate GPU");
        let mut values = [None; 12];
        for (i, value) in columns[4..].iter().enumerate() { values[i] = number(value); }
        for i in [0, 7] { values[i] = values[i].filter(|n| *n <= 100.0); }
        result.push(Reading {
            index,
            card: Card {
                uuid: id.to_owned(),
                name: columns[2].to_owned(),
                total_mib: columns[3].parse().ok(),
            },
            values,
        });
    }
    ensure!(result.len() <= 64, "too many GPUs");
    Ok(result)
}
// Linux coreutils timeout bounds even a driver query that stops responding.
// Do not forward the source transport credential to diagnostic subprocesses.
fn nvidia(args: &[&str]) -> Result<String> {
    let out = Command::new("timeout")
        .args(["--kill-after=1s", "5s", "nvidia-smi"])
        .args(args).env("LC_ALL", "C").env_remove("MV_SOURCE_TOKEN")
        .output()?;
    ensure!(out.status.success(), "NVIDIA query failed ({})", out.status);
    Ok(String::from_utf8(out.stdout)?)
}
fn parse_pcie(text: &str) -> BTreeMap<u32, (Option<f64>, Option<f64>)> {
    // dmon -s t: gpu, rxpci, txpci; NVIDIA documents MB/s, not MiB/s.
    text.lines().filter_map(|line| {
        let parts: Vec<_> = line.split_whitespace().collect();
        if parts.len() != 3 { return None; }
        Some((parts[0].parse().ok()?, (number(parts[1]), number(parts[2]))))
    }).collect()
}
fn gpu_readings() -> Result<Vec<Reading>> {
    // Avoid spawning tools on CPU-only machines. Retry on later samples if a
    // driver is installed or recovers; a missing driver is not zero utilization.
    if !Path::new("/proc/driver/nvidia/gpus").is_dir() &&
       !Path::new("/dev/nvidiactl").exists() { return Ok(vec![]); }
    let raw = nvidia(&[QUERY, "--format=csv,noheader,nounits"])?;
    let mut cards = parse_gpu(&raw)?;
    if !cards.is_empty() {
        if let Ok(pcie) = nvidia(&["dmon", "-s", "t", "-c", "1"]) {
            let pcie = parse_pcie(&pcie);
            // Verify index-to-UUID association again before accepting index-only dmon.
            if let Ok(map) = nvidia(&["--query-gpu=index,uuid", "--format=csv,noheader,nounits"]) {
                let current: BTreeMap<u32, String> = map.lines().filter_map(|line| {
                    let (i, id) = line.split_once(',')?;
                    Some((i.trim().parse().ok()?, id.trim().to_owned()))
                }).collect();
                for card in &mut cards {
                    if current.get(&card.index) == Some(&card.card.uuid) {
                        if let Some(&(rx, tx)) = pcie.get(&card.index) {
                            card.values[10] = rx;
                            card.values[11] = tx;
                        }
                    }
                }
            }
        }
    }
    Ok(cards)
}

fn cpu_ticks(text: &str) -> Option<(u64, u64, usize)> {
    let line = text.lines().find(|l| l.starts_with("cpu "))?;
    let v: Vec<u64> = line.split_whitespace().skip(1).take(8)
        .map(str::parse).collect::<std::result::Result<_, _>>().ok()?;
    if v.len() < 5 { return None; }
    // guest and guest_nice are already included in user/nice; exclude them.
    let total = v.iter().try_fold(0u64, |sum, n| sum.checked_add(*n))?;
    let idle = v[3].checked_add(v[4])?;
    let logical = text.lines().filter(|l| l.split_whitespace().next()
        .and_then(|s| s.strip_prefix("cpu")).is_some_and(|s| !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit()))).count();
    Some((total, idle, logical))
}
fn cpu_pct(previous: Option<(u64,u64,usize)>, current: Option<(u64,u64,usize)>) -> Option<f64> {
    let (pt, pi, pn) = previous?;
    let (ct, ci, cn) = current?;
    if pn != cn { return None; }
    let total = ct.checked_sub(pt)?;
    let idle = ci.checked_sub(pi)?;
    if total == 0 || idle > total { return None; }
    Some(100.0 * (total-idle) as f64 / total as f64)
}
fn memory(text: &str) -> Option<(u64,u64)> {
    let field = |key: &str| text.lines().find_map(|line| {
        let (k, rest) = line.split_once(':')?;
        if k != key { return None; }
        rest.split_whitespace().next()?.parse::<u64>().ok()
    });
    let total = field("MemTotal")?;
    let available = field("MemAvailable")?;
    if total == 0 || available > total { return None; }
    Some((total, total-available))
}
fn dim(id: &str, unit: &str, pct: bool) -> Value {
    json!({"id":id,"type":"number","unit":unit,"nullable":true,"min":0,
        "max":if pct {json!(100)} else {Value::Null},"precision":2})
}
fn time_dim() -> Value { json!({"id":"time","type":"time","domain":"temporal"}) }
fn str_dim(id: &str) -> Value { json!({"id":id,"type":"string","nullable":true}) }
fn chart(id: &str, title: &str, dataset: &str, unit: &str, fields: &[(&str,&str)], pct: bool) -> Value {
    let series: Vec<_> = fields.iter().map(|(field,name)| json!({
        "name":name,"type":"line","showSymbol":false,"connectNulls":false,
        "encode":{"x":"time","y":field}
    })).collect();
    let mut axis = json!({"type":"value","name":unit,"min":0});
    if pct { axis["max"] = json!(100); }
    json!({"id":id,"title":title,"kind":"chart","datasets":[dataset],
        "option":{"xAxis":{"type":"time"},"yAxis":axis,"series":series}})
}
fn kpi(id: &str, title: &str, dataset: &str, field: &str) -> Value {
    json!({"id":id,"title":title,"kind":"kpi","datasets":[dataset],"field":field,"reduce":"last"})
}
fn definition(identity: &Identity, name: &str, version: u64) -> Value {
    let mut datasets = vec![
        json!({"id":"host","mode":"append","dimensions":[time_dim(),dim("cpu_pct","%",true),dim("ram_used_gib","GiB",false),dim("ram_pct","%",true)]}),
        json!({"id":"hardware","mode":"snapshot","dimensions":[str_dim("device"),str_dim("model"),str_dim("uuid"),dim("capacity_mib","MiB",false),dim("logical_cpus","",false)]}),
        json!({"id":"health","mode":"snapshot","dimensions":[str_dim("gpu_probe")]}),
    ];
    let mut widgets = vec![
        kpi("cpu_now","CPU utilization","host","cpu_pct"),
        kpi("ram_now","RAM utilization","host","ram_pct"),
        chart("cpu","CPU utilization","host","%",&[("cpu_pct","CPU")],true),
        chart("ram","RAM used","host","GiB",&[("ram_used_gib","RAM")],false),
        json!({"id":"hardware_table","title":"Hardware inventory","kind":"table","datasets":["hardware"]}),
        json!({"id":"health_table","title":"GPU probe","kind":"table","datasets":["health"]}),
    ];
    let mut layout = vec![json!({"title":"Host resources","panels":[
        {"title":"Latest sample","columns":2,"widgets":["cpu_now","ram_now"]},
        {"title":"History","columns":2,"widgets":["cpu","ram"]},
        {"title":"Inventory and sensor status","columns":2,"widgets":["hardware_table","health_table"]}
    ]})];
    let units = ["%","MiB","°C","W","W","MHz","MHz","%","","","MB/s","MB/s"];
    for (slot, card) in identity.cards.iter().enumerate() {
        let key = format!("g{slot}");
        let mut dims = vec![time_dim()];
        for (i, field) in GPU_FIELDS.iter().enumerate() { dims.push(dim(field, units[i], i==0 || i==7)); }
        datasets.push(json!({"id":key,"mode":"append","dimensions":dims}));
        let groups: [(&str,&str,&str,&[(&str,&str)],bool);8] = [
            ("util","GPU utilization","%",&[("util_pct","GPU")],true),
            ("vram","VRAM used","MiB",&[("vram_used_mib","VRAM")],false),
            ("temp","Temperature","°C",&[("temp_c","GPU")],false),
            ("power","Board power and limit","W",&[("power_w","Draw"),("power_limit_w","Limit")],false),
            ("clocks","Clock frequencies","MHz",&[("gpu_mhz","Graphics"),("memory_mhz","Memory")],false),
            ("fan","Fan speed","%",&[("fan_pct","Fan")],true),
            ("link","PCIe link","",&[("pcie_gen","Generation"),("pcie_width","Lanes")],false),
            ("traffic","PCIe throughput","MB/s",&[("pcie_rx_mb_s","RX"),("pcie_tx_mb_s","TX")],false),
        ];
        let mut charts = vec![];
        for (suffix,title,unit,fields,pct) in groups {
            let id = format!("{key}_{suffix}");
            widgets.push(chart(&id,title,&key,unit,fields,pct));
            charts.push(id);
        }
        let mut latest = vec![];
        for (suffix,title,field) in [("u","GPU utilization","util_pct"),("v","VRAM used","vram_used_mib"),("t","Temperature","temp_c"),("p","Board power","power_w")] {
            let id = format!("{key}_now_{suffix}");
            widgets.push(kpi(&id,title,&key,field)); latest.push(id);
        }
        layout.push(json!({"title":format!("GPU {slot} — {}",card.name),"panels":[
            {"title":"Latest sample","columns":4,"widgets":latest},
            {"title":"History","columns":2,"widgets":charts}
        ]}));
    }
    json!({"protocol_version":1,"experiment_id":identity.experiment,"version":version,
        "title":format!("Host — {name}"),"description":"Host-wide measurements, independent of experiments. Missing sensors are null. GPU slots are persistent; GPU utilization and PCIe traffic are driver samples, CPU is an interval average.",
        "datasets":datasets,"widgets":widgets,"layout":layout})
}
fn ensure_definition(dir: &Path, identity: &Identity, name: &str) -> Result<Value> {
    let mut rejected = 0;
    let versions = super::versions(dir, &mut rejected)?;
    ensure!(rejected == 0, "invalid host definition filenames");
    let version = versions.last().copied().unwrap_or(1);
    let mut desired = definition(identity,name,version);
    mv_protocol::validate_definition(&desired)?;
    if !versions.is_empty() {
        let old = super::read_json(&dir.join(format!("{version:08}.json")))?;
        if old == desired { return Ok(old); }
        mv_protocol::compatible(&old,&desired)?;
        desired["version"] = json!(version.checked_add(1).context("version overflow")?);
    }
    let version = desired["version"].as_u64().context("missing version")?;
    mv_protocol::validate_definition(&desired)?;
    publish(&dir.join(format!("{version:08}.json")), &serde_json::to_vec(&desired)?, false)?;
    Ok(desired)
}
fn cpu_model() -> Option<String> {
    fs::read_to_string("/proc/cpuinfo").ok()?.lines().find_map(|line| {
        let (key,value) = line.split_once(':')?;
        (key.trim()=="model name").then(|| value.trim().to_owned())
    })
}
fn hardware(identity: &Identity, cpu: Option<&str>, logical: Option<usize>, mem: Option<(u64,u64)>) -> Value {
    let mut rows = vec![json!({"device":"CPU","model":cpu,"uuid":null,"capacity_mib":null,"logical_cpus":logical}),
        json!({"device":"RAM","model":null,"uuid":null,"capacity_mib":mem.map(|(total,_)|total as f64/1024.0),"logical_cpus":null})];
    for (slot, card) in identity.cards.iter().enumerate() {
        rows.push(json!({"device":format!("g{slot}"),"model":card.name,"uuid":card.uuid,"capacity_mib":card.total_mib,"logical_cpus":null}));
    }
    json!(rows)
}
fn sample_datasets(identity: &Identity, reading: &[Reading], time: &str, cpu: Option<f64>, mem: Option<(u64,u64)>) -> Map<String,Value> {
    let mut rows = Map::new();
    rows.insert("host".into(),json!([{"time":time,"cpu_pct":cpu,"ram_used_gib":mem.map(|(_,used)|used as f64/1048576.0),
        "ram_pct":mem.map(|(total,used)|100.0*used as f64/total as f64)}]));
    for (slot, card) in identity.cards.iter().enumerate() {
        let values = reading.iter().find(|r| r.card.uuid==card.uuid).map(|r|r.values).unwrap_or([None;12]);
        let mut row = Map::new();
        row.insert("time".into(),json!(time));
        for (field, value) in GPU_FIELDS.iter().zip(values) { row.insert((*field).into(),json!(value)); }
        rows.insert(format!("g{slot}"),json!([row]));
    }
    rows
}
fn update_cards(identity: &mut Identity, readings: &[Reading]) -> Result<bool> {
    let mut changed = false;
    for r in readings {
        if let Some(old) = identity.cards.iter_mut().find(|c|c.uuid==r.card.uuid) {
            // A temporary unsupported capacity must not erase known hardware.
            let mut card = r.card.clone();
            if card.total_mib.is_none() { card.total_mib=old.total_mib; }
            if card.name.is_empty() || card.name=="[N/A]" { card.name=old.name.clone(); }
            if *old != card { *old=card; changed=true; }
        } else {
            ensure!(identity.cards.len()<64,"GPU slot limit reached");
            identity.cards.push(r.card.clone()); changed=true;
        }
    }
    Ok(changed)
}
struct Monitor {
    root: PathBuf,
    identity: Identity,
    name: String,
    previous: Option<(u64,u64,usize)>,
    inventory: Option<Value>,
    health: Option<String>,
    cpu_model: Option<String>,
}
impl Monitor {
    fn new(root: PathBuf, name: Option<String>) -> Result<Self> {
        let identity=read_identity(&root)?;
        let name=name.filter(|n|!n.trim().is_empty()).unwrap_or_else(||
            fs::read_to_string("/proc/sys/kernel/hostname").map(|n|n.trim().to_owned()).unwrap_or_else(|_|"Linux host".into()));
        Ok(Self{root,identity,name,previous:None,inventory:None,health:None,cpu_model:cpu_model()})
    }
    fn sample(&mut self) -> Result<()> {
        let current=fs::read_to_string("/proc/stat").ok().and_then(|s|cpu_ticks(&s));
        let cpu=cpu_pct(self.previous,current);
        self.previous=current;
        let mem=fs::read_to_string("/proc/meminfo").ok().and_then(|s|memory(&s));
        let (readings,health)=match gpu_readings() {
            Ok(r) => {
                let status=if r.is_empty() {"No NVIDIA GPU detected"} else {"Available"};
                (r,status)
            }
            Err(_) => (vec![],"NVIDIA query unavailable"),
        };
        // Persist stable slot assignments before publishing any dependent file.
        // Re-read durable state on each pass so a failed state write cannot
        // accidentally publish a slot assignment that will be lost on restart.
        let mut identity=read_identity(&self.root)?;
        if update_cards(&mut identity,&readings)? {
            publish(&self.root.join(".mv-host-monitor-state.json"),&serde_json::to_vec(&identity)?,true)?;
        }
        self.identity=identity;
        let dir=self.root.join(&self.identity.experiment);
        mkdir(&dir)?;
        let defs=dir.join("definitions"); mkdir(&defs)?;
        let pending=dir.join("pending"); mkdir(&pending)?;
        let def=ensure_definition(&defs,&self.identity,&self.name)?;
        let time=Utc::now().to_rfc3339_opts(SecondsFormat::Millis,true);
        let mut rows=sample_datasets(&self.identity,&readings,&time,cpu,mem);
        let inventory=hardware(&self.identity,self.cpu_model.as_deref(),current.map(|c|c.2),mem);
        if self.inventory.as_ref()!=Some(&inventory) { rows.insert("hardware".into(),inventory.clone()); }
        if self.health.as_deref()!=Some(health) { rows.insert("health".into(),json!([{"gpu_probe":health}])); }
        let id=uuid()?;
        let sample=json!({"protocol_version":1,"experiment_id":self.identity.experiment,
            "measurement_id":id,"definition_version":def["version"],"observed_at":time,
            "status":"running","datasets":rows});
        mv_protocol::validate_measurement(&sample,&def)?;
        publish(&pending.join(format!("{id}.json")),&serde_json::to_vec(&sample)?,false)?;
        self.inventory=Some(inventory);
        self.health=Some(health.into());
        Ok(())
    }
}
pub fn run(root: PathBuf, name: Option<String>, seconds: u64) {
    if !cfg!(target_os="linux") {
        eprintln!("host monitor: Linux only; source transport remains available");
        return;
    }
    let period=Duration::from_secs(seconds);
    let mut monitor=None;
    loop {
        let start=Instant::now();
        if monitor.is_none() {
            match Monitor::new(root.clone(),name.clone()) {
                Ok(m)=>monitor=Some(m),
                Err(e)=>eprintln!("host monitor initialization: {e:#}"),
            }
        }
        if let Some(m)=monitor.as_mut() {
            if let Err(e)=m.sample() { eprintln!("host monitor sample: {e:#}"); }
        }
        // Never replay missed intervals or start overlapping GPU commands.
        thread::sleep(period.saturating_sub(start.elapsed()).max(Duration::from_secs(1)));
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    const GPU: &str = "0, GPU-6c849b47-7111-9265-9d42-ff8eddc05a2d, NVIDIA GeForce RTX 4090, 24564, 100, 4500, 60, 350.77, 480.00, 2775, 10251, 45, 4, 16";
    #[test]
    fn cpu_and_ram() {
        let a=cpu_ticks("cpu  10 0 10 80 0 0 0 0 3 0\ncpu0 0\n");
        let b=cpu_ticks("cpu  40 0 30 130 0 0 0 0 5 0\ncpu0 0\n");
        assert_eq!(cpu_pct(a,b),Some(50.0));
        assert_eq!(cpu_pct(None,b),None);
        assert_eq!(cpu_pct(b,a),None);
        assert_eq!(memory("MemTotal: 1024 kB\nMemAvailable: 256 kB\n"),Some((1024,768)));
        assert_eq!(memory("MemTotal: 1024 kB\n"),None);
    }
    #[test]
    fn stable_slots_and_compact_measurements() -> Result<()> {
        let mut identity=Identity{experiment:"host-test".into(),cards:vec![]};
        let base=definition(&identity,"CPU only",1);
        mv_protocol::validate_definition(&base)?;
        let readings=parse_gpu(GPU)?;
        assert_eq!(readings[0].values[3],Some(350.77));
        assert!(update_cards(&mut identity,&readings)?);
        let second=GPU.replace("0, GPU-6c849b47-7111-9265-9d42-ff8eddc05a2d","1, GPU-other").replace("RTX 4090","RTX 4070 Ti");
        let two=parse_gpu(&format!("{second}\n{GPU}"))?;
        assert!(update_cards(&mut identity,&two)?);
        assert_eq!(identity.cards[0].name,"NVIDIA GeForce RTX 4090");
        assert!(!update_cards(&mut identity,&parse_gpu(&GPU.replace("0, GPU-","9, GPU-"))?)?);
        let def=definition(&identity,"Test",2);
        mv_protocol::validate_definition(&def)?;
        mv_protocol::compatible(&base,&def)?;
        let rows=sample_datasets(&identity,&readings,"2026-12-16T12:00:00.000Z",Some(50.0),Some((1024,512)));
        assert!(rows["g1"][0]["util_pct"].is_null());
        let sample=json!({"protocol_version":1,"experiment_id":"host-test","measurement_id":"sample",
            "definition_version":2,"observed_at":"2026-12-16T12:00:00.000Z","status":"running","datasets":rows});
        mv_protocol::validate_measurement(&sample,&def)?;
        assert!(!sample.to_string().contains("GeForce"));
        assert!(!sample.to_string().contains("GPU-6c"));
        assert_eq!(parse_pcie("# gpu rxpci txpci\n0 5 2\n1 - -")[&0],(Some(5.0),Some(2.0)));
        assert_eq!(parse_gpu(&GPU.replace("350.77","[N/A]"))?[0].values[3],None);
        assert!(parse_gpu("invalid").is_err());
        Ok(())
    }
    #[test]
    fn spool_identity_and_immutable_files() -> Result<()> {
        let root=std::env::temp_dir().join(format!("mv-host-test-{}",uuid()?));
        fs::create_dir(&root)?;
        let result=(||->Result<()> {
            let mut m=Monitor::new(root.clone(),Some("Test host".into()))?;
            m.sample()?;
            let first=m.identity.experiment.clone();
            let dir=root.join(&first);
            let def=super::super::read_json(&dir.join("definitions/00000001.json"))?;
            let first_file=fs::read_dir(dir.join("pending"))?.next().context("no first sample")??.path();
            let first_bytes=fs::read(&first_file)?;
            m.sample()?;
            let resumed=Monitor::new(root.clone(),Some("Test host".into()))?;
            assert_eq!(resumed.identity.experiment,first);
            assert_eq!(fs::read(&first_file)?,first_bytes);
            let files: Vec<_>=fs::read_dir(dir.join("pending"))?.collect::<std::io::Result<_>>()?;
            assert_eq!(files.len(),2);
            for f in files { mv_protocol::validate_measurement(&super::super::read_json(&f.path())?,&def)?; }
            assert!(publish(&first_file,b"changed",false).is_err());
            assert_eq!(fs::read(&first_file)?,first_bytes);
            Ok(())
        })();
        let _=fs::remove_dir_all(&root);
        result
    }
}
