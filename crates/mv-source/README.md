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
make install
```

On first install, the first menu option is all IPv4 interfaces (`0.0.0.0:8790`).
Press Enter to accept it, or select a specific UP interface or localhost by
number. Noninteractive installation also defaults to all IPv4 interfaces.
When binding to all interfaces, register
the actual host address reachable from the central server.
Choose Custom IP:PORT for a different listener, or run `make install BIND=192.168.1.10:8790` with your actual address. The
installer builds mv-source and the mv-protocol validator, installs the
`machina-visualis` CLI and producer skill, creates the user-owned spool and protected
configuration, installs and starts the systemd user unit, checks its HTTP
health, and attempts to enable user lingering for startup after reboot.
It prints the registration URL and a command to read the token privately.
Register the source once in the central Sources page; do not expose the port
on the Internet. `make install NO_LINGER=1` skips the lingering step.

To update, run `make install` again. It pulls with `git pull --ff-only`.
Use `make install-local` to install the current checkout without pulling. Existing
configuration, token, spool, pending data and compatible unit are preserved;
the executable is replaced atomically and the service restarted. The
installer does not install or modify the central server. It requires Linux,
systemd user services, Rust/Cargo, Make, OpenSSL and curl. The CLI and validator
are installed in `~/.local/bin` (add it to PATH if needed).
Run `machina-visualis doctor` or `make doctor` to check the local installation.
Run `machina-visualis --skill` to print the bundled skill,
`machina-visualis spool` to discover the spool, and
`machina-visualis validate FILES` to validate producer documents. Published JSON
files in definitions/ and pending/ automatically receive identity checks. Use
`machina-visualis validate --check-layout FILES` to require spool paths in a
producer preflight.

Inspect the local queue with `machina-visualis status` or
`machina-visualis status EXPERIMENT_ID --max-age 60`. The command reports
pending file counts, local validation failures (including definitions), the
oldest pending file age in seconds based on modification time, and the number
of overdue files when a maximum age is specified. It returns nonzero for
rejected or overdue files and never mutates the spool. A valid pending file
can be awaiting delivery. Select a maximum age appropriate to the cadence
and collector interval. Use `machina-visualis doctor` for source health.

`systemctl --user status mv-source.service` and
`journalctl --user -u mv-source.service -n 50` show service status and logs.

## Experiment resource telemetry

On Linux, mv-source reads host CPU, load average, RAM, and available NVIDIA
utilization, used VRAM, temperature, board power and limit, graphics and memory
clocks, fan speed, PCIe generation and width, and optional PCIe RX/TX every
30 seconds. Set `MV_HOST_MONITOR_SECONDS=0` to
disable readings or set a different period (minimum five seconds). Linux CPU
utilization is the interval average from /proc/stat and starts with the second
reading. Load is the one-minute average from /proc/loadavg. Used RAM is MemTotal
minus MemAvailable. NVIDIA readings require `timeout` and `nvidia-smi`; they
use stable compact device IDs with collectors that support extended telemetry.
Model, CPU topology, RAM capacity and VRAM capacity are sent as sparse inventory
snapshots attached to the experiment. The readings
describe the whole host and concurrent experiments can share the same reading.

When serving a producer measurement, the source includes the newest retained
reading at or before its observed time, if it is at most one sampling period
old. The producer's file and definition are immutable. Old backlogs or reports
outside retained sensor history may have no readings. Source restarts reset
sensor history. The SQLite measurement stores source readings and experiment
datasets in a single payload. The live dashboard plots both on the experiment
timeline in **Host resources**, including power and clocks over time. Resource
records are saved when an experiment publishes a measurement.

Collectors that predate extended telemetry continue receiving the earlier
CPU, RAM, GPU utilization and used VRAM fields.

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
