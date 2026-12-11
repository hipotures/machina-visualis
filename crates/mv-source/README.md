# mv-source

Independent Rust HTTP daemon. Implement the exact protocol v1 API using Axum and
Tokio (or a smaller equivalent Rust HTTP stack). Configurable spool root,
private bind address, bearer token, bounded file count/bytes, no symlinks or
path traversal. Health tests the actual spool. Atomic publication belongs to
producers. ACK deletes only exact immutable pending IDs, is idempotent, and
must not acknowledge a failed deletion. Never delete on GET.

Acceptance: run against three fixtures; simulate missing ACK, interrupted
download, repeated ACK, invalid files, concurrent publication and restart.
No DB, no frontend, no file append/locks. This directory is the runtime
implementation handoff; no binary has been built or tested yet.
