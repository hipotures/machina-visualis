# Runtime components

- mv-protocol validates definitions, measurements and archives offline.
- mv-source serves the producer's immutable files and accepts exact-ID ACKs.
- mv-server polls sources and serves private history using Laravel Rust, Axum,
  Tokio and SQLite WAL. The shared renderer is embedded at compile time.

From the root run `cargo test --locked --workspace` and
`cargo build --locked --release --workspace`. Run the isolated integration
checks with `bash scripts/smoke-telemetry.sh`, `bash scripts/check-recovery.sh`
and `bash scripts/check-history.sh` (curl, jq, OpenSSL and SQLite CLI).
Use `node scripts/check-renderer.mjs` for fixture and renderer checks.
See the component READMEs for settings and the HomeStack notes for image tests.
