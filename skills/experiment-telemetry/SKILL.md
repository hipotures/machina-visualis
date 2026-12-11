---
name: experiment-telemetry
description: Instrument scientific or engineering experiments for Machina Visualis using immutable versioned JSON definitions, ECharts options, and atomic per-measurement files. Use when asked to add live telemetry or publish a static experiment dashboard.
---

# Experiment telemetry

Read the canonical [protocol](../../protocol/README.md), its
[schemas](../../protocol/schemas/) and the three [examples](../../protocol/examples/).
If using a skill installed outside the repository, obtain those exact versioned
files from https://github.com/hipotures/machina-visualis before implementation.
Do not guess a protocol or invent fields.

## Workflow

1. Understand the experiment, its objective, baseline, meaningful progress and
   diagnostics. Choose useful measurements; avoid vanity metrics. Preserve the
   original experiment, correctness checks and scientific evidence.
2. Determine the producer's existing language and hot path. Instrument there
   without adding another dashboard, runtime framework, database or HTTP client.
   Use native file and JSON facilities in the existing language. Do not introduce
   Python into a non-Python project. Keep the cost out of critical loops.
3. Generate an experiment ID and version 1 definition. Choose stable dataset and
   dimension IDs, exact units, types, domains, bounds and quantization when known.
   Do not invent bounds. Use exact strings plus an explicitly approximate view
   dimension for large integers/high precision values. Decide append vs snapshot.
4. Define panels and widgets in the definition. Use standard ECharts 6.1.0
   option JSON, not a bespoke visualization language. Map every series with
   datasetIndex and encode. Use independent axes for unlike units, proper
   ranges, log axes only for positive values, step only for state-like metrics,
   and null gaps rather than fabricated zeroes. Layout expresses grouping and
   preferred column counts; Machina Visualis owns CSS, colors and responsiveness.
   No HTML, inline scripts, custom renderItem, remote images, or formatter code.
5. Publish the immutable definition before any measurement referring to it.
   Emit one immutable JSON file per measurement, typically every 30 seconds.
   Use atomic same-directory temporary file + rename, flush and sync as required
   by the protocol. Preserve IDs across retries; use fresh IDs across runs.
   Never append or update an existing measurement, call ACK, or delete pending
   files. Source daemon handles delivery; the producer never needs networking.
6. Emit terminal status in a final measurement on normal completion/failure
   when possible. A killed process may leave no final measurement; do not
   fabricate one. Version the definition when adding widgets/datasets; preserve
   existing dataset semantics. Validate every generated file against the
   protocol and check the static viewer with a small deterministic fixture.
7. For integration, use an operator-configured spool root, not a hardcoded home
   path. Run source and central services separately. Report emitted file paths,
   representative definitions, units, cadence, overhead, tests and remaining
   limitations. Follow the repository's commit/push workflow.

## What not to build

Do not build a dedicated dashboard, use JSONL offsets/locks, install Trackio,
introduce Vega-Lite, add a bespoke server to the experiment, change the existing
solver architecture just for telemetry, or auto-publish private data.

## Acceptance

- Definition and measurement examples satisfy schema and semantic constraints.
- UI uses meaningful axes, grouping and units, including discrete/log cases.
- A stopped collector does not stop computation; files remain pending.
- A restart creates no reused measurement IDs or rewritten definitions.
- Existing correctness checks still pass; telemetry overhead is measured.
- No secrets or private source addresses in published definitions.
