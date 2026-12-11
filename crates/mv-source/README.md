# mv-source

Independent Rust HTTP daemon. Build with cargo build --release -p mv-source.
Configure MV_SPOOL, MV_SOURCE_BIND (default 127.0.0.1:8790), and a private
MV_SOURCE_TOKEN of at least 32 characters. Use a protected service environment;
do not pass tokens on command lines or commit them. Bind only the intended
private interface; use TLS if a credential crosses an untrusted network.
The spool root is trusted local producer storage, not a shared writable
multi-tenant security boundary.

Implements the v1 source API. File reads are bounded and run on blocking
workers. GET never deletes. ACK deletes exact requested regular files and
is idempotent. Unreadable/invalid entries return an error, not a successful
ACK. No SQLite or frontend. The producer owns atomic publication.

The implementation must pass CI and an isolated runtime test before deployment.
Test missing ACK, interrupted download, repeated ACK, invalid files, concurrent
publication and restart. Resource and runtime validation remain pending.
