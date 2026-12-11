# mv-server

Central Rust application using the Laravel Rust 0.2 application bootstrap,
Axum 0.8 API routes, Tokio, SQLx SQLite WAL and the same browser renderer as
the static gallery. Build with cargo build --release -p mv-server.
Configure MV_DATA_DIR, MV_BIND, MV_ADMIN_TOKEN (at least 32 characters),
MV_POLL_SECONDS (default 30), HOMESTACK_HEARTBEAT_SECONDS (default 60).
The data directory is private and stores source settings, credentials,
definitions and measurements. SQLite WAL uses synchronous FULL before ACK.
Do not place its database on a network filesystem. Back up using SQLite's
backup mechanism rather than copying a live database.

The browser manages source registration, disable/enable and removal; removing
a source preserves history. The admin key is sent as a bearer token, not in
the URL, and kept in the browser's session storage. Use private HTTP or TLS.
No source credentials are sent back to the browser. Downloading an archive
is explicit; never publish without review.

The initial live API returns a bounded archive (10,000 measurements or 64 MiB).
It refuses oversized history rather than silently truncating. Add a proper
time-window and snapshot baseline query before long-running production use.
The current viewer reloads an archive on change; incremental chart updates
and large-history optimization are follow-up work.

Build and runtime validation remain required. Do not treat this implementation
as a tested deployment. Follow the HomeStack preflight and measure the built
image before enabling its manifest or publishing a release.
