# Arc Studio V20 — Refactor Progress

## Baseline (before implementation)

- Git branch: `v20-refactor`
- Git state before first edit: baseline commit where all project files were added; real `.env` stayed ignored.
- Backup archive: `/tmp/arc-v19-backup/arc-v19-src.tar.gz` (local temp copy, not in project).
- Source counts from audits: 127 meaningful files, 49 JSX, 35 JS/MJS, 40 CSS.
- Validation tests: 4 pass, 0 fail.
- Builds: `npm run build:site` passed; public HTML = 8,037,195 bytes.
- Existing errors/limits: detail pages only for seeded sites; enquiry is demo only; admin preview difference; no layout selector; browser-v18 test destructive and not run.
- Baseline screenshots: not captured before edits (limitation, recorded in TEST-REPORT.md).

## Completed phases

| Phase | Status | Notes |
|---|---|---|
| 0. Backup and baseline | Done | Git branch, backup tar, counts, tests, builds recorded |
| 1. Dead code | Done | Removed Scene, Emblem, dead CSS rules, unused copy text, duplicates; kept lab tools and GENZES script |
| 2. Formatting | Partial | New/split files formatted; many old dense files unchanged |
| 3. File consolidation | Done | Motifs, presets, wrappers, information layouts/CSS, detail content, shared data, admin shared |
| 4. CSS simplification | Partial | Information/motif/admin CSS merged in original order; dead rules removed; overridden rules and details/style.css not cleaned |
| 5. Detail pages | Done | DetailView, Layouts, Enquiry, content.js |
| 6. Three.js | Done | Shared Studio + helpers/effects + scenes/t01–t10; 10/10 fingerprints match |
| 7. Public frontend | Done | `App.jsx` kept; two gsap calls replaced; lab excluded from production |
| 8. Admin | Done | Editor split into Editor, PreviewStage, EditorPanels; admin CSS merged |
| 9. Backend | Done | index, auth, admin-routes split; middleware and route order kept |
| 10. Performance/builds | Partial | Separate assets, caching headers, admin dedup, standalone mode; no compression, media cache unchanged |
| 11. Dependencies/security | Partial | gsap removed; `.env` ignored; vite tools still in dependencies; server audit issues reported, not changed |

## Files merged, split, removed, moved

See `docs/FILE-GUIDE.md` for the full file mapping and `docs/REFACTOR-REPORT.md` for the summary.

## Architectural decisions

- Followed Option B from the second audit.
- Kept `App.jsx` navigation together.
- Kept class names and IDs: `arch`, `layers`, `pedestal`, T01–T10, D01–D05, I01–I05, layouts 0/1/2.
- Preserved information CSS block order: Editorial, Glass, Grid, Impact, Identity, Information, Finish, Depth, Revamp.
- Preserved server middleware order and route order (`duplicate`/`delete` before `:action`).
- Kept `scripts/genzes-theme.mjs` and lab tools.
- Audit discrepancy checked: `data.js` and `guideData.js` shared no field names, so merge was safe; `content.js` preserves the final `sites` data.

## Tests completed

- `node --test tests/*.test.js`: 4 pass.
- `npm run build:site`: pass.
- `npm run build:standalone`: pass.
- `npm run themes`, `npm run gallery`, `npm run devices`: pass.
- Three.js mesh fingerprint: all 10 themes match old engine.
- Standalone browser smoke test: pass (4 slides, welcome, dock, navigation, 0 errors).
- Lab code absent from public JS bundle.

## Known limitations

- No MongoDB/server/browser end-to-end tests were run.
- No responsive width matrix test and no computed-style comparison.
- Overridden CSS declarations and `details/style.css` were left intact on purpose.
- Existing functionality gaps F1–F8 from the audit remain unchanged.
- Media cache stays `private, no-store`; Express compression not added.
- `vite` and `vite-plugin-singlefile` remain in runtime dependencies.

## Remaining work / exact next step

Next step: run `tests/browser-v18.mjs` against a fresh disposable MongoDB database and a test `.env`, then fix any regression found. After that, capture screenshots at the 9 required widths for before/after comparison and clean overridden CSS declarations one file at a time.
