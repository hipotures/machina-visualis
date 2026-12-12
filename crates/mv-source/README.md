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
