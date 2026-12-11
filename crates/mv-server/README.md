# mv-server

Central Rust application using Laravel Rust 0.2, Axum 0.8, Tokio and SQLx SQLite
WAL. Reference implementations: hipotures/tensor-rank-lower-bounds/dashboard
and hipotures/rad/constant-weight-codes/dashboard. Reuse shared renderer,
vendored ECharts and The Mechanics; no domain-specific chart modules.
Persist source configurations, immutable definitions and measurements with
unique IDs, commit durably before ACK, and expose archives to the browser.
Provide source registration/edit/disable/remove through authenticated UI/API;
removal must preserve history. Poll sources independently with bounded requests
and no redirects. Store source credentials privately; never return them to the
browser. Show offline/error status separately from experiment completion.
Static archive export is explicit and must exclude secrets and source addresses.

Use HomeStack's current schema-3 authoring skill and status contract, persistent
/home/app/data, real heartbeat and readiness, graceful shutdown, single local
state instance. Measure a real OCI image before finalizing resource defaults or
publishing a release. This directory is the runtime implementation handoff;
no server binary has been built or tested yet.
