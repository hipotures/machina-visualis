# Shared browser renderer

The static gallery uses native browser modules, The Mechanics and the exact
ECharts release vendored from frontier-dash. No Node build step. The renderer
takes a protocol archive object; the same interface will be used by the live
server. Source files are data, not HTML or JS. Static and live adapters should
call renderArchive(root, archive). The initial renderer supports the examples;
server-side semantic validation and large-history windowing are required for
production. The existing mathematical gallery is not migrated.
