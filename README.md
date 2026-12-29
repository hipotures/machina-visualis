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

## Rank bounds in Live catalog

The section at `bilinear/live-catalog.html#rank-bounds` reads `data/rank-bounds/index.json` on page load and Refresh. Its files live in this repository, outside the directory replaced by the scheme gallery sync. The older characteristic-zero scheme archive loads independently.

Add a row per product, domain and rank type. The product follows the glossary convention. Supply the lower and upper bounds, review status, a short English proof or reference note and, optionally, a ternary integer scheme. Use the existing rows as examples. Keep each filename local to this directory. Retain the source and authorship of reused material. Only include material cleared for public release.

Run `node scripts/check-rank-bounds.mjs` before committing. The Pages workflow repeats the check on push to main. It checks the metadata, proof file presence and each supplied scheme against the tensor definition using the gallery's exact arithmetic. A reviewer must establish the lower bound and applicability to the stated domain separately. The displayed rank is exact only when both bounds coincide.
