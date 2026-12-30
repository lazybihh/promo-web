# Arc Studio V20 — Test Report

## Checks that passed

| Check | Result |
|---|---|
| `node --test tests/*.test.js` | 4 passed, 0 failed (before and after changes) |
| `npm run build:site` | Passed (public + admin) |
| `npm run build:standalone` | Passed (single file 7,939,679 bytes) |
| `npm run themes` | Passed (lab theme build) |
| `npm run gallery` | Passed (lab gallery build) |
| `npm run devices` | Passed (lab device build) |
| Three.js fingerprint comparison | 10 of 10 themes MATCH (SHA-256 of mesh tree, geometry, colours, transforms and animation at t=1.5) |
| Standalone browser smoke test (Playwright Chromium, 1440×900, reduced motion) | Passed: 4 slides, 1 welcome page, 1 active WebGL canvas, 3 information panels, 4 dock items, click Explore moved to GENZES, 0 page errors |
| Lab code excluded from public bundle | Confirmed by string check on `dist/assets/index-*.js` |

## Checks not completed

| Check | Status | Reason |
|---|---|---|
| `tests/browser-v18.mjs` | Not run | Needs a running server and a disposable MongoDB database. It also changes the admin password and records. |
| Admin login, CRUD, upload, publish, undo/redo in a browser | Not run | Same reason: no test database/server session was available. |
| Backend API/status/CSRF/media tests | Not run | No running MongoDB instance and no API test file was added. |
| Full responsive testing at 320, 360, 390, 430, 768, 1024, 1366, 1440, 1920 px | Not run | Only one 1440×900 smoke viewport was checked. |
| Visual baseline screenshots and before/after comparison | Not completed | Baseline screenshots were not captured before the first edits. CSS order was preserved, but computed styles were not compared. |
| WebGL screenshot comparison | Not completed | The deterministic mesh fingerprint matched for all 10 themes, but shaders, lighting and screen placement were not compared visually. |
| Database migration/seed test | Not run | No database was modified or started. |

## What was verified by reading or by build

- Removed modules had no imports before deletion (static import search).
- New imports resolve in all build modes that were run.
- Server files pass `node --check`.
- Validation tests cover old defaults, new fields, welcome/settings and media references.
- New Three.js scene files produced the same mesh fingerprint as the old engine for all ten theme IDs.

## Known limitations carried over

- Detail pages work only for the seeded websites (`genzes`, `webmok`, `multiclout-jobs`).
- Enquiry form is still a front-end demo.
- Admin preview shows the details dialog instead of seeded detail pages.
- Page layout (`arch`, `layers`, `pedestal`) is still not editable in admin.
- Real browser and database verification is still needed before release.
