//! Host-wide Linux readings attached to experiment measurements by mv-source.
use anyhow::{Result, ensure};
use chrono::Utc;
use serde_json::{Value, json};
use std::{
    collections::{BTreeMap, BTreeSet, VecDeque},
    fs,
    path::Path,
    process::Command,
    sync::{Arc, RwLock},
    thread,
    time::{Duration, Instant},
};

const QUERY: &str = "--query-gpu=index,uuid,utilization.gpu,memory.used";
type Samples = VecDeque<(i64, Value)>;
pub type History = Arc<RwLock<Samples>>;

fn number(s: &str) -> Option<f64> {
    s.trim()
        .parse::<f64>()
        .ok()
        .filter(|n| n.is_finite() && *n >= 0.0)
}

fn parse_gpu(text: &str) -> Result<Value> {
    let mut devices = BTreeMap::new();
    let mut indices = BTreeSet::new();
    for line in text.lines().filter(|line| !line.trim().is_empty()) {
        let columns: Vec<_> = line.split(',').map(str::trim).collect();
        ensure!(columns.len() == 4, "unexpected NVIDIA CSV columns");
        let index = columns[0].parse::<u32>()?;
        let uuid = columns[1];
        ensure!(
            uuid.starts_with("GPU-") && mv_protocol::valid_id(uuid),
            "invalid GPU UUID"
        );
        ensure!(
            indices.insert(index) && !devices.contains_key(uuid),
            "duplicate GPU"
        );
        devices.insert(
            uuid,
            json!({
                "util_pct": number(columns[2]).filter(|n| *n <= 100.0),
                "vram_used_mib": number(columns[3])
            }),
        );
    }
    ensure!(devices.len() <= 64, "too many GPUs");
    Ok(json!(devices))
}

fn gpu_readings() -> Result<Value> {
    if !Path::new("/proc/driver/nvidia/gpus").is_dir() && !Path::new("/dev/nvidiactl").exists() {
        return Ok(json!({}));
    }
    let out = Command::new("timeout")
        .args([
            "--kill-after=1s",
            "5s",
            "nvidia-smi",
            QUERY,
            "--format=csv,noheader,nounits",
        ])
        .env("LC_ALL", "C")
        .env_remove("MV_SOURCE_TOKEN")
        .output()?;
    ensure!(out.status.success(), "NVIDIA query failed ({})", out.status);
    parse_gpu(std::str::from_utf8(&out.stdout)?)
}

fn cpu_ticks(text: &str) -> Option<(u64, u64, usize)> {
    let line = text.lines().find(|l| l.starts_with("cpu "))?;
    let v: Vec<u64> = line
        .split_whitespace()
        .skip(1)
        .take(8)
        .map(str::parse)
        .collect::<std::result::Result<_, _>>()
        .ok()?;
    if v.len() < 5 {
        return None;
    }
    // guest and guest_nice are already included in user/nice; exclude them.
    let total = v.iter().try_fold(0u64, |sum, n| sum.checked_add(*n))?;
    let idle = v[3].checked_add(v[4])?;
    let logical = text
        .lines()
        .filter(|l| {
            l.split_whitespace()
                .next()
                .and_then(|s| s.strip_prefix("cpu"))
                .is_some_and(|s| !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit()))
        })
        .count();
    Some((total, idle, logical))
}
fn cpu_pct(previous: Option<(u64, u64, usize)>, current: Option<(u64, u64, usize)>) -> Option<f64> {
    let (pt, pi, pn) = previous?;
    let (ct, ci, cn) = current?;
    if pn != cn {
        return None;
    }
    let total = ct.checked_sub(pt)?;
    let idle = ci.checked_sub(pi)?;
    if total == 0 || idle > total {
        return None;
    }
    Some(100.0 * (total - idle) as f64 / total as f64)
}
fn memory(text: &str) -> Option<(u64, u64)> {
    let field = |key: &str| {
        text.lines().find_map(|line| {
            let (k, rest) = line.split_once(':')?;
            if k != key {
                return None;
            }
            rest.split_whitespace().next()?.parse::<u64>().ok()
        })
    };
    let total = field("MemTotal")?;
    let available = field("MemAvailable")?;
    if total == 0 || available > total {
        return None;
    }
    Some((total, total - available))
}
fn load_average(text: &str) -> Option<f64> {
    number(text.split_whitespace().next()?)
}

pub fn run(history: History, period: Duration) {
    if !cfg!(target_os = "linux") {
        eprintln!("experiment resource monitoring requires Linux");
        return;
    }
    let mut previous = None;
    loop {
        let start = Instant::now();
        let now = Utc::now();
        let current = fs::read_to_string("/proc/stat")
            .ok()
            .and_then(|s| cpu_ticks(&s));
        let cpu = cpu_pct(previous, current);
        previous = current;
        let mem = fs::read_to_string("/proc/meminfo")
            .ok()
            .and_then(|s| memory(&s));
        let load = fs::read_to_string("/proc/loadavg")
            .ok()
            .and_then(|s| load_average(&s));
        let gpus = gpu_readings().unwrap_or_else(|e| {
            eprintln!("GPU telemetry: {e:#}");
            json!({})
        });
        let reading = json!({
            "sampled_at": now.to_rfc3339_opts(chrono::SecondsFormat::Millis, true),
            "cpu_pct": cpu,
            "load_1m": load,
            "ram_used_gib": mem.map(|(_, used)| used as f64 / 1048576.0),
            "ram_pct": mem.map(|(total, used)| 100.0 * used as f64 / total as f64),
            "gpus": gpus
        });
        {
            let mut samples = history.write().expect("resource history lock");
            samples.push_back((now.timestamp_millis(), reading));
            if samples.len() > 120 {
                samples.pop_front();
            }
        }
        thread::sleep(
            period
                .saturating_sub(start.elapsed())
                .max(Duration::from_secs(1)),
        );
    }
}

pub fn attach(samples: &Samples, period: Duration, measurement: &mut Value) {
    if measurement.get("resources").is_some() {
        return;
    }
    let Ok(observed) = mv_protocol::time_ms(&measurement["observed_at"]) else {
        return;
    };
    let Some((_, reading)) = samples.iter().rev().find(|(at, _)| {
        let age = i128::from(observed) - i128::from(*at);
        age >= 0 && age as u128 <= period.as_millis()
    }) else {
        return;
    };
    measurement["resources"] = reading.clone();
    if serde_json::to_vec(measurement).is_ok_and(|bytes| bytes.len() > mv_protocol::MAX_FILE_BYTES)
    {
        measurement
            .as_object_mut()
            .expect("measurement object")
            .remove("resources");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cpu_and_ram() {
        let a = cpu_ticks("cpu  10 0 10 80 0 0 0 0 3 0\ncpu0 0\n");
        let b = cpu_ticks("cpu  40 0 30 130 0 0 0 0 5 0\ncpu0 0\n");
        assert_eq!(cpu_pct(a, b), Some(50.0));
        assert_eq!(cpu_pct(None, b), None);
        assert_eq!(cpu_pct(b, a), None);
        assert_eq!(
            memory("MemTotal: 1024 kB\nMemAvailable: 256 kB\n"),
            Some((1024, 768))
        );
        assert_eq!(memory("MemTotal: 1024 kB\n"), None);
    }

    #[test]
    fn gpu_and_load() -> Result<()> {
        let gpus = parse_gpu("0, GPU-abc, 42, [N/A]")?;
        assert_eq!(gpus["GPU-abc"]["util_pct"], 42.0);
        assert!(gpus["GPU-abc"]["vram_used_mib"].is_null());
        assert_eq!(load_average("16.01 15.92 14.15 1/100 1234"), Some(16.01));
        Ok(())
    }
}
