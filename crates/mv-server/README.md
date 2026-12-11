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

The live viewer defaults to a six-hour window relative to the latest observation;
other windows and All are selectable. The API returns at most 10,000 window
measurements or 64 MiB, plus exact predecessor measurements needed for snapshots.
The renderer filters predecessor append rows. Complete exports use an unwindowed
request and fail explicitly if oversized. All history remains in SQLite.
Incremental chart updates, downsampling and large streaming exports remain
follow-up work.

Build and runtime validation remain required. Do not treat this implementation
as a tested deployment. Follow the HomeStack preflight and measure the built
image before enabling its manifest or publishing a release.
