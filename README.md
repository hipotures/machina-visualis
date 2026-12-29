# Machina Visualis

Interactive figures for the results published in
[hipotures/machina-mundi](https://github.com/hipotures/machina-mundi): bilinear algorithms for matrix
and octonion products, the flip-graph search that finds them, and graphs without cycles whose
length is a power of two.

**Site:** <https://hipotures.github.io/machina-visualis/> (add `?theme=light`, `?theme=dark` or
`?theme=coffee` to fix the theme).

| Topic | Pages |
|---|---|
| Bilinear | introduction (Strassen drawn as rank-one tensors), scheme gallery (every published scheme, re-checked exactly in the browser), records, structured 6×6 products, octonions with rank 25 (explicit) and rank 24 (certified) |
| Flip graph | introduction, search tree (one traced GPU search, sw4 from 64 to 33), how the search runs |
| Erdős–Gyárfás | introduction and results, small graphs, cubic bipartite graphs, cubic censuses, Tutte–Coxeter lifts |

## Layout

```text
index.html, bilinear/, flip-graph/, erdos-gyarfas/   static pages (plain HTML)
assets/site.css      site layer on top of The Mechanics: math type, figure stage, ±1 colours
assets/shell.js      site map, topbar, sidebar and theme switch for every page
assets/cubes.js      scheme parser, tensors from their definitions, exact check, cube renderer
assets/strassen.js   Figure 1 (Strassen, checked in the page)
assets/gallery.js    scheme gallery
assets/tree.js       search tree
assets/oct24.js      figures of the rank-24 octonion page (terms, symmetry, certificate, Jacobian)
data/bilinear/       copies of results/*/data/*.scheme.txt and index.json, plus the x* and
                     certificate files of the rank-24 octonion paper
data/flip-graph/sw4/ trace.jsonl and bests.json of one traced search
figures/<paper>/     SVG figures made by the generators in hipotures/machina-mundi
vendor/the-mechanics/  The Mechanics design system v0.1.12 (CSS, fonts, behaviours)
scripts/sync-conjectures.sh  refreshes data/bilinear and figures from a conjectures checkout
```

No build step: every page is static and fetches its data by relative URL. The Pages workflow
only copies the published directories into `_site`.

## Data and provenance

* **Schemes and figures.** `scripts/sync-conjectures.sh /path/to/machina-mundi` copies every
  `results/*/data/*.scheme.txt` into `data/bilinear/<paper>/`, writes `data/bilinear/index.json`,
  copies the files `*_xstar.txt` and `*.cert.txt` of certified decompositions without explicit
  coefficients (only `octonion-multiplication-rank-24` has them) and copies `assets/<paper>/*.svg` into `figures/<paper>/` when they are present. The schemes and the rank-24
  data are from hipotures/machina-mundi commit `4f40a4e` (93 schemes, unchanged since `3c4a95b`); the
  18 figures are from `3c4a95b`. The figures are made there by
  `scripts/build_showcase.py`, `fmm showcase-struct` and `fmm showcase-oct`, which write them to
  `assets/<paper>/` there (ignored by git since 31a1506); run them, then this script.
* **Search trace.** `data/flip-graph/sw4/trace.jsonl` (3,198,573 bytes, SHA-256
  `83d4d9ffad8aea23d926202242d1a8fb3e8e0ee9b43359890b33c9c650755477`) records one run of the
  GPU flip-graph search for sw4 over ℤ, seed 1, 4,096 walks, on an RTX 4070 Ti; it reached rank
  33 after 45.4 s. One JSON object per line: `start` (settings and the naive scheme), `d` (walk
  `w` dropped from rank `from` to `r` at time `t`, with the nonzero count `nnz` of its best
  scheme), `c` (walk `w` restarted from a copy of walk `src`), `p` (sampled current rank and
  nonzero count of the first 32 walks), `end`. `bests.json` holds the scheme files of the
  successive global bests. The tracing option is not yet part of the published search code;
  the rank-33 scheme was re-checked exactly.
* **Checks in the browser.** The gallery and Figure 1 rebuild each tensor from the definition of
  the product and multiply out the scheme with exact integer arithmetic (or modulo 3 for schemes
  over 𝔽₃). This repeats, and does not replace, the checks and Lean proofs in hipotures/machina-mundi.
  The rank-24 octonion page has no exact scheme to check: it multiplies out the 60-digit terms of
  the certified zero in double precision and recomputes its figures from the two data files.

## Run locally

Serve the repository root with any static web server, for example `npx serve .`, and open the
printed address. Opening the files directly from disk does not work, because the pages fetch
their data.

## Design

The Mechanics (<https://github.com/hipotures/the-mechanics>), installed into
`vendor/the-mechanics` by its release installer; the agent skill is in
`.claude/skills/the-mechanics`. Mathematics is set in STIX Two Text (Google Fonts). Figures sit
on a near-black stage in the Dark and Coffee themes, and the traced item of a figure gets an ink
frame instead of a fill.

## License

CC0 1.0 (public domain), see [LICENSE](LICENSE). The Mechanics and the IBM Plex fonts keep their
own licenses in `vendor/the-mechanics`.

### Application brand assets

The logos and favicons are generated by [The Mechanics](https://github.com/hipotures/the-mechanics). `brand.lock` pins the release and archive checksum. Run `scripts/sync-brand.sh` after updating the lock; CI verifies the committed assets with `scripts/sync-brand.sh --check` before building.

## Live catalog

Machina Visualis owns the [Live catalog](bilinear/live-catalog.html), [JSON](data/live-catalog/rank-catalog.json) and [scorecard](data/live-catalog/SCORECARD.md). The page works from this checkout alone. Keep these records outside `data/bilinear/`, which the gallery sync replaces.

1. Put new characteristic-zero witnesses in `data/live-catalog/schemes/` as `<shape>_r<length>_<tag>_<zt|z|q>.scheme.txt`. Use lowercase identifiers. Include the field, shape and zero-based terms in FMM format. Verify one formula with `node scripts/verify-scheme.mjs kt4 data/rank-bounds/kt4_r15_flip_z.scheme.txt`.
2. Beside it put a JSON file with the same stem, replacing `.scheme.txt` with `.json`. Supply `format` (for example `kt4`), `rank`, `ring` as printed by the verifier, `repository`, and `discovered_utc` in UTC with a Z suffix. ATS supplies its own canonical tensor digest and provenance. Retain the author and applicable license.
3. For a reviewed rank result put the proof note and optional integer witness in `data/rank-bounds/` and add a row for each domain to [its index](data/rank-bounds/index.json). The combination of shape, domain and rank type must be unique. A reviewer must establish the lower bound. Automatic checks cover the metadata, proof file presence and supplied formulas. Ordinary integer witnesses enter the main matrix once per file, including those shared between domains.
4. Run `node scripts/catalog.mjs --write`, then `node scripts/catalog.mjs`, `node scripts/test-catalog.mjs` and `node scripts/check-shell.mjs` with Node 22. Commit the inputs and both updated indexes together. A push to main runs the checks and deploys the static site. Refresh bypasses the cache and preserves the previous view on failure.

JSON schema 2 uses `catalog_id` for the data revision. The site header also links to the deployment revision. Each cell's `dims` gives the numbers of independent coordinates in the two inputs and the output. Large denominators beyond the safe integer range are decimal strings.

The matrix shows verified scheme lengths. The domain table also includes cited bounds without a local formula. In `rank_bounds`, `proof` and `scheme` refer to files under `data/rank-bounds/`. A reviewed ordinary upper bound can instead refer to an existing witness by `catalog_scheme`, a path under `schemes/` relative to the feed. The generator can tighten an ordinary upper bound only when all reduced denominators are invertible in that domain. It preserves stronger cited bounds and rejects any conflict with the reviewed lower bound. The standalone bounds index preserves the reviewed snapshot.

### Historical import

The [manifest](data/live-catalog/archive.json) pins the [RaD import](https://github.com/hipotures/rad/tree/3457ae09eda2b441170cf40e8d65b0b365592fab/matrix-multiplication-flip-graph). It lists all 763 structured schemes, including three outside the 760 milestones. Historical dates and commits identify first addition. The SHA-256 values refer to imported files. Nine source comments with machine paths were shortened, with the original digests retained as `source_sha256`. All coefficient rows are unchanged. The 23 ATS metadata files retain their original canonical tensor digests.

The site also preserves four explicit octonion formulas and one real certificate. Its verification checks exact identities for the formulas and the archived digest for the certificate. Reports link to the original pinned revision. Counting coefficients in the ternary length-26 formula gives 261 nonzeros, correcting the old label of 287. The formula itself is unchanged.

ISSAC ’26 comparisons use the [flip-cpd table](data/live-catalog/issac26_baseline.json) and its [MIT license](data/live-catalog/LICENSE-flip-cpd.txt). Rational upper bounds include schemes defined over the integers. The kt4 integer witness is a conversion of the credited flip-cpd formula. The proof note contains the original and a self-contained replay.
