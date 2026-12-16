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


## Continuous host monitoring

On Linux, the source automatically publishes a host dashboard every 30 seconds,
even without scientific experiments or a connected central server. Set
`MV_HOST_MONITOR_SECONDS=0` to disable it, or set a different interval (minimum
5 seconds). Optionally set `MV_HOST_MONITOR_NAME` to override the hostname
shown in the dashboard. Restart only the source service after updating its
binary or environment. Existing experiment producers are independent.

Host CPU is the interval average from /proc/stat (idle and iowait excluded
from busy time; guest time not counted twice). RAM used is MemTotal minus
MemAvailable. The first CPU sample and invalid/reset counters are null.
On NVIDIA hosts, the source uses bounded nvidia-smi queries (requires
coreutils timeout and nvidia-smi on the service PATH). It records GPU utilization,
VRAM used, GPU temperature, board power and limit, graphics and memory clocks,
fan speed, current PCIe generation and width, and optional PCIe RX/TX in the
driver-reported MB/s from dmon. Unsupported readings are null. No GPU tools
are invoked on a host without the NVIDIA device/driver indicators. GPU probes
are snapshots, not averages over the entire interval. This is host-wide,
not per-process or per-campaign attribution. Other GPU vendors are not supported.

One host experiment uses a persistent identity in
`.mv-host-monitor-state.json` in the existing spool. Keep this file and the
experiment definitions across service upgrades and restarts; do not copy it to
another host. A GPU UUID is resolved locally into a stable compact slot
(`g0`, `g1`, etc.). Full device names, UUIDs, CPU model and capacities are
published only in hardware snapshots on startup/change; the regular append
samples contain only timestamps and numerical fields. GPU additions create a
compatible immutable definition version; old slots are never reassigned.
Unavailable or removed devices produce null gaps. The source publishes and
validates complete immutable files via a no-replace hard link, file sync and
directory sync. It does not contact the collector or delete pending samples
outside the existing ACK route. Use a private local spool supporting hard links
and one source process per spool. The central server needs no change and
discovers the host experiment through its existing inventory API. Monitor
spool free space during prolonged collector outages; history is not
automatically deleted. A source restart leaves the host experiment running;
an offline source is not proof of completion.

GPU sensing and file publication run on a dedicated thread, not an HTTP worker.
Errors are logged, and missed intervals are not replayed. GPU query overhead
and driver-specific field availability must be checked on the actual hosts;
the tests use fixtures for NVIDIA values.
