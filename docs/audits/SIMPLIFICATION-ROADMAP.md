# Simplification Roadmap

Nothing here starts until you approve it. Track A preserves behaviour. Track B changes behaviour and needs separate approval.

**Rollback for every phase:** work on one branch per phase under git, tag before merging, revert the merge to undo. Back up MongoDB and `DATA_DIR` before any phase that touches the server.

**Standard check (SC):** `node --test tests/*.test.js`, `npm run build:site`, `browser-v18.mjs` on a disposable database, screenshot comparison with the Phase 0 baseline.

## Track A: no visible change

### Phase 0: Safety net (do first)
- **Files:** `tests/`, new screenshot script, git.
- **Change:** commit the current state; capture screenshots of 10 themes, 5×5 device/information layouts, 3 detail layouts, at desktop, tablet, portrait and landscape phone, with motion reduced; record short videos of loader and transitions; add API tests for publish, revision conflict and media access.
- **Why / benefit:** there is no visual test today; this makes every later claim of "unchanged" checkable.
- **Risks:** WebGL screenshots vary by machine, so compare on one machine. **Test:** the baseline matches itself twice. **Rollback:** delete the new test files.

### Phase 1: Remove confirmed dead code
- **Files:** `Scene.jsx`, `Emblem.jsx`, `copy.js` (reduce to the three layout numbers), `Depth.css` emblem rules, D5–D8, D11.
- **Change:** delete; keep `data-anchor` removal in the same commit.
- **Why / benefit:** over 300 lines less to read, no runtime effect expected.
- **Risks:** `:empty` or layout rules depending on removed classes; D4 style keys wait for Phase 6 because the lab uses them. **Test:** SC. **Rollback:** revert.

### Phase 2: Format the code
- **Files:** all JS, JSX, CSS (formatter only).
- **Why / benefit:** reviewable diffs for every later phase.
- **Risks:** low; JSX whitespace can shift, and the exact-text replacements in `server/index.js` and `vite.config.js` must still match. **Test:** SC. **Rollback:** revert the single commit.

### Phase 3: Keep lab tools out of production
- **Files:** `main.jsx`, possibly `vite.config.js`. Needs your answer to question 1.
- **Change:** load lab code only in development or their own build modes.
- **Benefit:** smaller public bundle, no unfinished screens exposed.
- **Risks:** the three hashes stop working on the live site; older layout checks may use them. **Test:** SC, plus each mode build. **Rollback:** restore static imports.

### Phase 4: Faster delivery
- **Files:** `server/index.js`.
- **Change:** compress HTML and static files; cache the built template in memory; let browsers revalidate media with an ETag (`private, no-cache`) instead of `no-store`, keeping the permission check on every request.
- **Benefit:** much smaller transfers; images not re-downloaded.
- **Risks:** a rebuilt `dist` needs a restart once cached; a wrong cache header could expose unpublished images. **Test:** headers, 304 responses, anonymous 404 after unpublish. **Rollback:** revert.

### Phase 5: Stop inlining screenshots and detail images
- **Files:** `vite.config.js`, `captures.js`, `Devices.jsx`, `Dock.jsx`, server static routes for `/previews` and built assets, `details/data.js` output paths.
- **Change:** server builds reference image files (turn off single-file output for them, which also covers the 9 detail images); standalone builds may keep inlining.
- **Benefit:** removes most of the 8 MB.
- **Risks:** images can appear later, affecting loader timing and the sharpen step. **Test:** SC on a throttled network; loader video. **Rollback:** revert.

### Phase 6: One source for themes and defaults
- **Files:** `backgroundDefaults.js`, `backgroundRegistry.js`, `information/settings.js`, `validate.js`, `Editor.jsx`, `site.js`; 20 motif files into 2; D4 and D6.
- **Why / benefit:** one place to change a colour or default.
- **Risks:** merging colours that differ on purpose. Keep every value; only move it. Keep IDs T01–T10, D01–D05, I01–I05 and stored field names. **Test:** compare computed CSS variables before and after; SC. **Rollback:** revert.

### Phase 7: Split the server
- **Files:** `server/*`, new `shared/`.
- **Change:** move routes into modules in the same middleware order.
- **Risks:** order matters: public routes before auth, `duplicate` and `delete` before `:action`. **Test:** API tests for every route and status code. **Rollback:** revert.

### Phase 8: Split the editor
- **Files:** `Editor.jsx`, `Editor.css`, `Devices.jsx` (viewer).
- **Change:** extract history hook, preview-frame hook, tab components.
- **Risks:** undo merging, blob URL cleanup, iframe handshake. **Test:** manual editor checklist, SC. **Rollback:** revert.

### Phase 9: Split detail pages
- **Files:** `details/*`.
- **Change:** one file per layout; merge static data without changing text; split CSS while keeping cascade order.
- **Risks:** high CSS regression risk; merge only `data.js` and `guideData.js`, keeping their override order. **Test:** all 3 layouts at all widths, lightbox, keyboard, swipe. **Rollback:** revert.

### Phase 10: Consolidate information CSS
- **Files:** `Information.css`, `Finish.css`, `Depth.css`, `Revamp.css`, `Showcase.css`, five layout files; then `useFit.js` (run only when content changes).
- **Why / benefit:** fixes C3, C4 and P5.
- **Risks:** the highest visual risk in this list; do one layout at a time. **Test:** 25 combinations plus long-text cases. **Rollback:** revert per layout.

### Phase 11: Reorganize folders and engine files
- **Files:** moves as in `PROPOSED-STRUCTURE.md`; split `accents.js` by theme.
- **Risks:** broken imports, CSS order changes, `server` imports of `src/`. Keep moves separate from edits. **Test:** SC and every build script. **Rollback:** revert.

`gsap` removal can go with Phase 11 if transition videos still match; it is optional.

## Track B: fixes and features (behaviour changes)

| Phase | Files | Change and benefit | Risks | Tests | Rollback |
|---|---|---|---|---|---|
| B1 Secrets | `.env` | Rotate password and session secret; share zips without `.env` | Admin is signed out. Changing `ADMIN_PASSWORD` in `.env` does **not** change an existing account; use Settings | Sign in | Restore old secret |
| B2 Login limit | `server/index.js` | Count attempts before checking the password; expire entries | Locking out the real admin | Parallel requests | Revert |
| B3 Preview parity | `Preview.jsx` | Show the real detail page in preview | Preview keyboard handling | Seeded and new sites | Revert |
| B4 Admin controls | `Editor.jsx` | Layout selector; feature limit; draft-differs status | Variants currently look nearly alike | SC | Revert |
| B5 Enquiry delivery | new route and model, `Layouts.jsx` | Real submissions | Spam, personal data handling, email setup | Validation, rate limit | Feature flag |
| B6 Database detail pages | `db.js`, `validate.js`, editor, `detail-pages/` | Detail pages for any website | Schema change; must seed existing three without losing text | Migration on a database copy | Keep static data as fallback; restore backup |

## Suggested order

B1 now. Then 0 → 1 → 2 → 3 → 4, which are the lowest-risk gains. Decide the open questions before 5, B5 and B6.
