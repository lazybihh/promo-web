# Arc Studio V20 — Data Flow

## Public read path

1. Browser requests `GET /`.
2. `server/index.js` reads published websites, the published welcome page and site settings from MongoDB.
3. The server reads `dist/index.html` and injects:
   - the page title and meta description,
   - `window.__SITE__`, `window.__WELCOME__`, `window.__SETTINGS__`.
4. `src/App.jsx` turns stored websites into slides:
   - `src/shared/site.js` adapts stored config to a slide.
   - `src/themes/presets.js` `withTheme()` applies theme colours.
   - `src/layouts/index.js` selects the page layout.
5. `Showcase.jsx` renders Background, Information and Devices.
6. Build assets (`dist/assets`) and screenshots (`dist/previews`) are served by `express.static('dist')` with cache headers.

Draft records are never sent to visitors.

## API read path

- `GET /api/public/site` returns published websites.
- `GET /api/public/branding` returns published welcome and settings.

These routes remain public and unchanged.

## Detail pages

Details pages use two data sources:

- The published/stored website for name, logo, URL, socials and background.
- Static content in `src/details/content.js` for profile text, images, guide content and layout number.

The three seeded IDs are `genzes`, `webmok` and `multiclout-jobs`. Layout numbers are 0 (Showcase), 1 (Explorer) and 2 (Editorial).

## Admin write path

1. Admin signs in at `/admin`. `POST /api/login` is checked by `server/auth.js`.
2. `Editor.jsx` sends slide objects to the preview iframe with `postMessage`.
3. New image files upload to `POST /api/admin/uploads`:
   - server checks format, size and full decode with sharp,
   - file is saved under `data/media` named by SHA-256,
   - an `Asset` record is stored.
4. Draft/publish call `POST /api/admin/websites/:slug/draft|publish` with `{ revision, config }`.
5. Server checks CSRF, session, `clean()` validation and image references.
6. MongoDB update is guarded by `revision`. A stale revision returns 409.
7. Publish writes `draft` and `published` and sets `visible: true`.
8. Unpublish only sets `visible: false`.
9. Welcome page follows the same pattern at `/api/admin/welcome/:action`.
10. Settings use `/api/admin/settings` with a revision but no draft.
11. Thumbnail capture runs in the background for changed records.

## Media access

- Media files are content-addressed in `data/media`.
- Access is allowed for:
  - a signed-in admin,
  - the internal thumbnail renderer token,
  - files referenced by a published website, welcome page or settings.
- Other files return 404.
- `Cache-Control` for media stays `private, no-store` in V20. This preserves the existing privacy rule.

## Environment variables

Names are unchanged:

- `MONGODB_URI`
- `SESSION_SECRET` (32+ characters)
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `PORT`
- `TRUST_PROXY` (optional, `1` only behind one proxy)
- `DATA_DIR` (optional)
- `CHROMIUM_PATH` (optional)
- `NODE_ENV` (optional)

Real values are in `.env`, which is ignored by Git. `.env.example` contains safe placeholders.
