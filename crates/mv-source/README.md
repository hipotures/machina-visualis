# mv-source

Independent Rust HTTP daemon. Build with cargo build --release -p mv-source.
Configure MV_SPOOL, MV_SOURCE_BIND (default 127.0.0.1:8790), and a private
MV_SOURCE_TOKEN of 32–256 printable non-space ASCII characters. Use a protected service environment;
do not pass tokens on command lines or commit them. Bind only the intended
private interface; use TLS if a credential crosses an untrusted network.
The spool root is trusted local producer storage, not a shared writable
multi-tenant security boundary.

Implements the v1 source API. File reads are bounded and run on blocking
workers. GET never deletes. ACK deletes exact requested regular files and
is idempotent. Inspect the rejected count and source logs for malformed
entries. The collector reports semantic validation failures and conflicts
in its own logs. Each poll retries retained files. Preserve the originals
for diagnosis, resolve the cause and use fresh IDs for corrected samples.
Never let another consumer ACK the same spool.

Run `cargo build --locked --release --workspace`, followed by
`bash scripts/smoke-telemetry.sh` and `bash scripts/check-recovery.sh`
from the repository root. Both tests use isolated temporary storage.


## Install on a compute host

Run as the user that runs experiments (not root):

```bash
git clone https://github.com/hipotures/machina-visualis.git
cd machina-visualis
./scripts/install-mv-source.sh
```

On first install, enter the private LAN IP and port reachable from the central
server, or pass `--bind 192.168.1.10:8790` with your actual address. The
installer builds only mv-source, creates the user-owned spool and protected
configuration, installs and starts the systemd user unit, checks its HTTP
health, and attempts to enable user lingering for startup after reboot.
It prints the registration URL and a command to read the token privately.
Register the source once in the central Sources page; do not expose the port
on the Internet. `--no-linger` skips the lingering step.

To update, run `git pull --ff-only` and the same installer again. Existing
configuration, token, spool, pending data and compatible unit are preserved;
the executable is replaced atomically and the service restarted. The
installer does not install or modify the central server. It requires Linux,
systemd user services, Rust/Cargo, OpenSSL and curl.

`systemctl --user status mv-source.service` and
`journalctl --user -u mv-source.service -n 50` show service status and logs.

## Continuous host telemetry

On Linux, mv-source publishes a separate **Host — name** dashboard through the
existing spool every 30 seconds, including when there are no experiments.
Choose it in the Live experiment selector. Set `MV_HOST_MONITOR_SECONDS=0` to
disable monitoring or set another interval (minimum five seconds).
`MV_HOST_MONITOR_NAME` overrides the display name.

The host dashboard includes CPU utilization and RAM usage. NVIDIA readings
include GPU utilization, used VRAM, temperature, board power and limit,
graphics and memory clocks, fan speed, PCIe generation and width, and optional
PCIe RX/TX in driver-reported MB/s. Board power and limit and both clocks have
historical charts. CPU utilization is averaged over the sampling interval and
starts with the second sample. GPU readings are point samples. Missing
readings are null. NVIDIA probes require `timeout` and `nvidia-smi` on PATH
and run only on hosts with the NVIDIA device or driver.

CPU model and topology, RAM capacity, and GPU model, UUID and VRAM capacity
are hardware snapshots sent at startup and when inventory changes. Dynamic
measurements use persistent compact GPU slots (`g0`, `g1`, etc.). Retain
`.mv-host-monitor-state.json` in the spool to preserve dashboard identity and
GPU assignments across restarts. Keep the spool on a local filesystem that
supports hard links. Pending files accumulate during collector outages.

### Experiment resource telemetry

When serving a producer measurement, the source includes the newest retained
reading at or before its observed time, if it is at most one sampling period
old. The producer's file and definition are immutable. Old backlogs or reports
outside retained sensor history may have no readings. Source restarts reset
sensor history. The SQLite measurement stores source readings and experiment
datasets in a single payload. The live dashboard plots both on the experiment
timeline. The experiment overlay includes CPU, one-minute load, RAM, GPU
utilization and VRAM. It uses compact device IDs such as `GPU-g0`. Archives
recorded before this change may contain an earlier UUID-labeled series.

Upgrade the central server before switching sources to an enrichment-capable
binary. Older central versions reject the optional resources field.

### On-demand process-count test

Run this as the spool owner on the source host after building the release
workspace and updating the server and source:

```sh
MV_SPOOL=/path/to/source/spool scripts/test-experiment-telemetry.sh
```

The script publishes three observations 30 seconds apart under a fresh
`test-process-states-…` ID with the dashboard title
`[TEST] Process states`. An optional positional argument changes the sample
count. It counts processes by the state column of `top`. One chart shows a
series for each of `R`, `S`, `D`, `Z`, `T`, and `I`, with other codes
counted in an additional series. Traced processes (`t`) count toward `T`.
It needs Linux procps, jq, coreutils and
the `mv-protocol` validator. Set `MV_VALIDATOR` to override the release binary
path. The source and collector import it through their normal protocol.
