# Runtime components

The protocol, examples and browser renderer are implemented separately from the
runtime. Build the two Rust applications below using the existing frontier-dash
and cwc-dash patterns. Do not copy domain-specific SQL or chart modules. The
source has no SQLite or frontend. The server owns SQLite and embeds the shared
renderer and The Mechanics. No Python. See each component's README for its
implementation contract and acceptance gates.
