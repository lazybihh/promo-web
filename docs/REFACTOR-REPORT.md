# Arc Studio V20 — Refactor Report

## Summary

V20 followed Option B (balanced simplification): remove dead code, merge small files with the same job, split only genuinely large multi-job files, keep React, plain JavaScript, ordinary CSS, Express and MongoDB.

## Measured before and after

| Measure | Before | After |
|---|---|---|
| Meaningful source files | 127 (audit count) | 91 (84 under src/server/scripts/tests + 3 HTML + 4 Vite configs) |
| JSX files | 49 | 34 |
| JavaScript and MJS files | 35 | 36 |
| CSS files | 40 | 14 |
| Source code + CSS lines / bytes | 7,247 lines / 351 KB (audit) | 7,375 lines / 341,161 bytes for src/server/scripts/tests (old dense code partly reformatted; line count not a target) |
| Largest source file | `details/style.css` 1,715 lines; `details/Layouts.jsx` 520 lines | `details/style.css` 1,714 lines; `details/content.js` 476 lines; `details/Layouts.jsx` 327 lines |
| Runtime dependencies | 15 | 14 |
| Public HTML | 8,037,195 bytes | 2,319 bytes |
| Admin dist total | about 3.1 MB Devices chunk (audit) | 1,405,184 bytes total |

## Merged

- Ten motif `.jsx` files → `src/themes/ThemeMotif.jsx`.
- Ten motif `.css` files → `src/themes/motifs.css`.
- `backgroundDefaults.js`, `backgroundRegistry.js` and theme tones → `src/themes/presets.js`.
- `three/particles.js` and `three/jewels.js` → `src/themes/effects.js`.
- `layouts/Arch/Layers/Pedestal.jsx` → three variant functions in `src/layouts/index.js`.
- `components/SocialLinks.jsx/.css` → inside `src/layouts/Welcome.jsx/.css`.
- Five information layout JSX files → `src/information/layouts.jsx`.
- Nine information CSS files → `src/information/information.css` (order preserved).
- `details/copy.js`, `data.js`, `guideData.js` → `src/details/content.js`.
- `data/projects.js`, `data/site.js` → `src/shared/projects.js`, `src/shared/site.js`.
- `admin/shared.js` → thumbnail lookup inside `src/admin/EditorPanels.jsx`.
- Admin CSS files → `src/admin/admin.css`; `DraftView.css` → inline style.

## Split

- `details/Layouts.jsx` → `Layouts.jsx`, `DetailView.jsx`, `Enquiry.jsx`.
- `admin/Editor.jsx` → `Editor.jsx`, `PreviewStage.jsx`, `EditorPanels.jsx`.
- `server/index.js` → `index.js`, `auth.js`, `admin-routes.js`.
- `three/accents.js`, `art.js`, `collection.js`, `cut.js` → `themes/helpers.js` + `themes/effects.js` + `themes/scenes/t01.js`–`t10.js`.

## Removed

| Removed | Reason |
|---|---|
| `src/three/Scene.jsx` | Not imported anywhere |
| `src/information/Emblem.jsx` | Not imported anywhere |
| `.emblem` CSS rules | Only used by unused Emblem |
| `.avatar` CSS rules | No matching element |
| `.nogl` CSS rule | No matching element |
| `layouts/Arch.css`, `Layers.css`, `Pedestal.css` | Audit measured no visual effect; classes kept |
| Unused `pearl` in old collection code | Never used |
| Duplicate `syncScroll` property in `server/validate.js` | Same value written twice |
| `gsap` dependency and two `gsap.set` calls | Replaced with direct `track.style.transform` |
| Unused `content` and guide text in `details/copy.js` | Never read by UI |
| `admin/DraftView.css`, `admin/shared.js` | Merged elsewhere |

## Optimized

- Screenshots and detail images are separate static assets in normal builds.
- Public and admin builds serve screenshots from `/previews`.
- Long cache headers for hashed `/assets/` and one-day cache for `/previews/`.
- Admin build does not duplicate previews.
- Lab tools are excluded from the normal production bundle.
- Standalone single-file build retained as `npm run build:standalone`.

## Preserved

- All ten themes (fingerprints match).
- All five device layouts, five information layouts, three detail layouts.
- Theme IDs, device IDs, information IDs, layout IDs, database schemas, API paths and environment variable names.
- Draft/publish, revision checks, upload limits, media privacy, CSRF, login limit, password change.
- Welcome loader, transitions, scene cache, dock, device viewer, detail content and forms.
- Admin workflows and appearance.

## Could not complete or verify

- Phase 2 formatting is only partial. New and rewritten files use readable formatting; many old dense files were not reformatted.
- Phase 4 CSS: merged files and removed dead rules, but did not remove the ~218 overridden declarations or consolidate `details/style.css`, because no browser style baseline was captured.
- Phase 10: Express compression was not added; media caching remains `private, no-store`.
- Phase 11: `vite` and `vite-plugin-singlefile` remain in dependencies (not moved to devDependencies); server login race and missing security headers noted by the audit were not changed.
- Not tested in browser with MongoDB: admin flows, API, responsive widths, visual screenshots.

## Security notes

- Real `.env` is ignored by Git and was not committed or printed.
- `.env.example` has safe placeholders.
- The earlier audit reported that an older project ZIP included `.env`. If that ZIP was shared, change the admin password in Settings and rotate `SESSION_SECRET`.
- Database schemas and existing data were not changed.
