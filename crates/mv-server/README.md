# mv-server

Central Rust application using the Laravel Rust 0.2 application bootstrap,
Axum 0.8 API routes, Tokio, SQLx SQLite WAL and the same browser renderer as
the static gallery. Build with cargo build --release -p mv-server.
Configure MV_DATA_DIR, MV_BIND, MV_ADMIN_TOKEN (32–256 ASCII letters, digits, hyphens or underscores),
MV_POLL_SECONDS (default 30), HOMESTACK_HEARTBEAT_SECONDS (default 60).
The data directory is private and stores source settings, credentials,
definitions and measurements. SQLite WAL uses synchronous FULL before ACK.
Do not place its database on a network filesystem. Back up using SQLite's
backup mechanism rather than copying a live database.

The browser manages source registration, editing, disable/enable and removal; removing
a source preserves history. The admin key is sent as a bearer token, not in
the URL, and kept in the browser's session storage. Use private HTTP or TLS.
No source credentials are sent back to the browser. Downloading an archive
is explicit; never publish without review.

For a local test set MV_ADMIN_TOKEN to a fresh value from `openssl rand -hex 32`,
start `target/release/mv-server` and open http://127.0.0.1:8080/. Connect
with that key. Register the source origin and its separate bearer token.
Use a trusted private network or TLS termination, and protect the data
directory and backups like credentials. Source URLs must be HTTP(S) origins.
Changing an origin requires supplying a new token. Up to 64 sources are
supported. Rejected files and failed connections appear in the source
summary. Use the source and collector logs for individual file diagnostics.

The viewer polls every 30 seconds while visible. Its six-hour window follows
the latest observation. The SQLite arrival cursor includes out-of-order
deliveries. A window accepts 10,000 measurements plus snapshot predecessors
within a 16 MiB response. Four windows and four collector pages may be in
flight. Choose a narrower interval for dense measurements. Download archive
uses a separate streaming endpoint even when the window is too large.
One export at a time holds a consistent read transaction for up to ten
minutes. Provide WAL growth headroom while exporting. Browser downloads use
a Blob. For very large exports use an authenticated HTTP client that writes
to a temporary file and checks successful completion before renaming it.

On first startup with an older database, a transaction rebuilds the
measurement table with stable arrival IDs, counts and snapshot indexes.
Back up beforehand and allow temporary space for a second copy and WAL.
Runtime settings come from the service environment. The database persists
source settings and history. Reusing the same mounted home keeps both.
