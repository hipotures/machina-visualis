# Machina Visualis

Use English for all repository content. Preserve scientific pages, data,
figures and their publication paths unless the owner explicitly requests migration.
Keep the site static. GitHub Pages publishes only the allowlist in the Pages workflow.
Keep private deployment values, credentials and live archives out of the site.

Use assets/shell.js and assets/shell.css for navigation, branding and theme controls.
Reuse the existing The Mechanics distribution. No Python or Node build pipeline.
Run node scripts/check-shell.mjs after changing the shared shell.

Experiment telemetry, the producer skill, dashboards and the Rust runtime belong
in the separate Visualis repository.

Review changes, verify affected pages, record unverified claims and commit and
push completed work through the normal repository workflow. No force pushes
or history rewrites.

The live rank catalog is maintained in data/live-catalog/ and data/rank-bounds/.
Follow README.md for witness metadata, attribution and evidence. Run
node scripts/catalog.mjs --write and commit both generated indexes with the inputs.
Use node scripts/catalog.mjs and node scripts/test-catalog.mjs before pushing.
Keep the historical manifest immutable. Do not send new records to RaD.
