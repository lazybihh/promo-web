# Arc Studio V20

A single-page, horizontal showcase for selected websites, with a no-sidebar admin editor backed by Express and MongoDB.

V20 simplified the internal structure without changing the public design, admin design or stored data. See [docs/REFACTOR-REPORT.md](docs/REFACTOR-REPORT.md) and [docs/REFACTOR-PROGRESS.md](docs/REFACTOR-PROGRESS.md).

## Run the complete project

Follow [SERVER.md](SERVER.md) for installation, MongoDB, environment setup, startup and upgrading V17/V18.

- Public page: `/`
- Admin: `/admin`

## Environment

Copy `.env.example` to `.env` and fill in real values. Never share `.env`.

```
MONGODB_URI=mongodb://127.0.0.1:27017/arc
SESSION_SECRET=<32 or more random characters>
ADMIN_EMAIL=<your admin email>
ADMIN_PASSWORD=<10 or more characters>
PORT=3001
```

## Build and run

```bash
npm install
npm run build:site      # public build (dist/) + admin build (dist-admin/)
npm start               # Express server on PORT
```

Other build commands:

```bash
npm run dev             # Vite development server (includes lab tools)
npm run preview         # Vite preview of the public build
npm run build:standalone  # single-file offline build in dist-standalone/
npm run themes          # lab theme-only build in themes-only/
npm run capture         # capture seed website screenshots
```

In normal builds, screenshots and detail images are separate static files served from `dist/`. Hashed assets are cached for a long time. Unpublished media stays private.

## Project layout

- `src/` — public page, admin, themes, information and detail pages
- `src/themes/scenes/t01.js`–`t10.js` — one file per Three.js theme
- `server/` — Express server (`index.js`, `auth.js`, `admin-routes.js`) and helpers
- `public/previews/` — seed screenshots (paths are stored in the database; do not move)
- `data/` — uploads and thumbnails at runtime (not in Git)
- `docs/` — V20 structure, file guide, architecture, data flow and reports
- `docs/audits/` — the two audits used for V20

## Tests

```bash
node --test tests/*.test.js
```

`tests/browser-v18.mjs` is an end-to-end script. It needs a fresh disposable database and test environment. Do not run it against real data.

## More documentation

- [docs/PROJECT-STRUCTURE.md](docs/PROJECT-STRUCTURE.md)
- [docs/FILE-GUIDE.md](docs/FILE-GUIDE.md)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/DATA-FLOW.md](docs/DATA-FLOW.md)
- [docs/PERFORMANCE-REPORT.md](docs/PERFORMANCE-REPORT.md)
- [docs/TEST-REPORT.md](docs/TEST-REPORT.md)
- [docs/REFACTOR-REPORT.md](docs/REFACTOR-REPORT.md)
- [docs/REFACTOR-PROGRESS.md](docs/REFACTOR-PROGRESS.md)
- [SERVER.md](SERVER.md)

## Notes

The three starting websites are GENZES, Webmok and Multiclout Jobs. Device screenshots are supplied static captures, not live embeds. Verify permission to use the screenshots and brand assets before distributing the showcase publicly.

Earlier reports ([TEST_REPORT.md](TEST_REPORT.md), [V18_TEST_REPORT.md](V18_TEST_REPORT.md), [V17_TEST_REPORT.md](V17_TEST_REPORT.md)) and [LEGACY_DESIGN_NOTES.md](LEGACY_DESIGN_NOTES.md) are kept as history.
