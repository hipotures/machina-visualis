# Runtime components

- mv-protocol: Rust semantic validation of protocol v1.
- mv-source: independent immutable-file HTTP spool daemon.
- mv-server: central Laravel Rust/Axum application with SQLite, source polling,
  and shared static/live browser renderer.

Build from the root with cargo build --release --workspace. Run cargo test
--workspace. The runtime has been authored but requires compiler, integration,
browser and OCI preflight verification. Do not activate deployment metadata
before these gates pass. No Python or Node build pipeline.
