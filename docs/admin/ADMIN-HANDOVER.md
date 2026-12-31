# Current handover

## Status

Phase 01 is done and verified by targeted checks. Phase 02 (Websites) is next and has not been started.
Incoming snapshot: Arc-Studio-Claude-Ready.zip (no Git). Never overwrite a newer handover with an older copy.

## Merge actions for Phase 01

1. BEFORE copying the patch, rename `frontend/src/admin/admin.css` to `admin.legacy-phase01.css` (same folder).
2. Copy the patch over the workspace root.
3. Delete `frontend/src/admin/admin.legacy-phase01.css` and `frontend/src/lib/api.js`, then the empty `frontend/src/lib/`.

No dependency, lockfile, backend, route, schema, stored-data or default changes.

## File map

`frontend/src/services/`

| File | Contents |
|---|---|
| api.js | `apiUrl`, `httpError`, `request` (GET, or POST with x-arc when a body is given), `mediaUrl` |
| authService.js | `login`, `logout`, `changePassword` |
| websiteService.js | public site, list, create, reorder, duplicate, delete, draft, publish, unpublish, `thumbUrl` |
| settingsService.js | public branding, settings read/save, welcome read/draft/publish |
| uploadService.js | `uploadImage(file, progress)` |

`frontend/src/admin/` (each JSX imports its same-stem CSS)

| Component | Responsibility | Styles |
|---|---|---|
| main | picks Preview, DraftView or Admin (lazy) | `.admin` tokens, base elements, focus, `.actions` |
| Admin | auth state, header navigation, routing by state | document scroll, header, page width |
| Brand (new) | logo and site name, used by header and login | brand mark |
| Login | sign-in form | login card |
| Websites, Settings, Upload | existing screens | own rules |
| Editor | working draft, history, save, design gallery | gallery |
| EditorPanels | editor tabs and fields | tabs, colour inputs |
| PreviewStage | live preview frame | stage, toolbar, sticky behaviour |
| Preview | public renderer inside the iframe | intentionally no rules |
| DraftView | full-screen saved draft | frame and error |

`forms.css` is shared by Settings, Editor and EditorPanels (action bar, panel fields). It has no JSX pair.

Changed imports only: App.jsx, components/Devices.jsx, components/Dock.jsx, layouts/Welcome.jsx, information/Information.jsx, details/DetailsPage.jsx.
Tests: `tests/services.test.js` is new.

## Rules to keep

- `main.css` loads in the preview iframe too. Keep every selector there under `.admin`.
- Base element rules use `:where()` so component rules override them without depending on load order.
- `.fit iframe` sets `color-scheme: normal` so the dark admin does not affect the preview.
- Colours come from the tokens in `main.css`.

## Behaviour changes

- A "Loading…" screen replaces the brief shell flash before the first auth answer.
- A non-401 load error after sign-in now shows the shell with Try again, instead of leaving the login form silent.
- Login shows public branding, reports an unreachable server, and selects the password after a failure.

## Setup and tests

`npm ci`, then `npm test` and `npm run build` from the root. For live checks set values based on both `.env.example` files, start a disposable MongoDB, then `npm run dev:backend` and `npm run dev:frontend`.
`node tests/browser-v18.mjs` needs a fresh disposable database, ADMIN_EMAIL, ADMIN_PASSWORD and, if required, CHROMIUM_PATH. It changes the password and data.

## Known limitations

- Existing screens are recoloured only; their layout is unchanged. The editor toolbar is long and the sticky preview takes much of a phone screen (Phase 03).
- Website cards still use text status and an expandable actions list (Phase 02).
- Public bundles still exceed Vite's 500 kB warning, as before.
- In the test harness the backend did not always stop on SIGTERM after publishing; cause not investigated.
- Unchecked items are listed in ADMIN-PROGRESS.md.

## Next action

Open ADMIN-ROADMAP.md, Phase 02. Start with `Websites.jsx` and `backend/routes/websites.routes.js`.
