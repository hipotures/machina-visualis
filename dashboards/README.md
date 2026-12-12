# Static dashboards

Open index.html via a static HTTP server, or visit the Pages gallery at
https://hipotures.github.io/machina-visualis/dashboards/.
Three complete synthetic archives exercise the common renderer. Choose the
example and theme using the toolbar. All assets are local; no build step.
The existing mathematical pages are unchanged. Future exports must be reviewed
for sensitive data before publishing.

For local preview run `bash scripts/catalog.sh` from the repository root
(requires jq), then serve the repository over HTTP. Pages generates the same
catalog from the reviewed `dashboards/<slug>/archive.json` files in its staging
directory. The highest definition version supplies the title. Every committed
archive in this directory becomes public. Never point it at private storage.
