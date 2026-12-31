# Arc Studio V20

A single-page, horizontal showcase for selected websites, with a no-sidebar admin editor. The project is split into separate packages in one npm workspace:

- `frontend/` — React and Vite public site, admin and theme lab.
- `backend/` — Express API, MongoDB models, uploads, auth and thumbnail capture. It does not serve HTML or static frontend files.
- `shared/` — starter project data and site helpers used by both packages.

See [SERVER.md](SERVER.md) for installation, environment setup, production deployment and upgrades.

## Run locally

Requirements: Node.js 22.12 or later, MongoDB 7 or later (local or Atlas), and a persistent disk for uploads.

```bash
npm install
npx playwright install chromium
cp backend/.env.example backend/.env      # fill in real values
cp frontend/.env.example frontend/.env    # set the API URL
```

Start the two packages in separate terminals:

```bash
npm run dev:backend   # API on http://localhost:4000
npm run dev:frontend  # site on http://localhost:5173
```

- Public site: http://localhost:5173
- Admin: http://localhost:5173/admin
- API example: http://localhost:4000/api/public/site

For a production build, run `npm run build` and serve `frontend/dist/` with a static host. See [SERVER.md](SERVER.md) for the `/admin` rewrite and API deployment.

## Environment

Real environment files are ignored by Git. Never share them.

`backend/.env`:

```
MONGODB_URI=mongodb://127.0.0.1:27017/arc
SESSION_SECRET=<32 or more random characters>
ADMIN_EMAIL=<your admin email>
ADMIN_PASSWORD=<10 or more characters>
PORT=4000
FRONTEND_URL=http://localhost:5173
CLIENT_ORIGINS=http://localhost:5173
```

`frontend/.env`:

```
VITE_API_URL=http://localhost:4000
```

`CLIENT_ORIGINS` is a comma-separated list of frontend origins allowed to call the API with cookies.

## Build and scripts

```bash
npm run build             # frontend public build and admin build in frontend/dist/
npm run build:site        # same as npm run build
npm start                 # API server from backend/
npm run dev:frontend      # Vite development server (includes lab tools)
npm run dev:backend       # API server with file watching
npm run preview           # Vite preview of the frontend build
npm run build:standalone  # single-file offline frontend build in frontend/dist-standalone/
npm run themes            # lab theme review build
npm run capture           # capture seed website screenshots (frontend/public/previews)
```

`npm run build` creates `frontend/dist/index.html` and its assets. Host the folder as static files and serve `index.html` for `/admin`.

## Project layout

- `frontend/` — HTML shells, Vite configs, `public/` assets and `src/` (public page, admin, themes, information and detail pages)
  - `frontend/src/themes/scenes/t01.js`–`t10.js` — one file per Three.js theme
  - `frontend/public/previews/` — seed screenshots (paths are stored in the database; do not move)
- `backend/` — API package (no nested `src` or `server` folder)
  - `server.js`, `app.js` — startup and Express app
  - `config/`, `lib/` — environment, validation, paths and media references
  - `models/`, `services/` — Mongoose models and business logic
  - `routes/`, `middleware/` — public/admin routes, CORS, auth, uploads and errors
  - `scripts/` — cleanup and capture scripts
  - `uploads/` — uploads and thumbnails at runtime (not in Git); legacy `data/` migrates on startup
- `shared/` — `@arc/shared/projects` and `@arc/shared/site`
- `tests/` — validation tests and end-to-end browser script
- `docs/` — design and refactor notes. Older docs describe the combined V20 layout; see `README.md` and `SERVER.md` for the current split layout.

## Tests

```bash
npm run test
```

`tests/browser-v18.mjs` is an end-to-end script. It needs both servers running, a fresh disposable database and a test environment. Do not run it against real data.

```bash
ADMIN_EMAIL=... ADMIN_PASSWORD=... PORT=4000 FRONTEND_URL=http://localhost:5173 node tests/browser-v18.mjs
```

## Notes

The three starting websites are GENZES, Webmok and Multiclout Jobs. Device screenshots are supplied static captures, not live embeds. Verify permission to use the screenshots and brand assets before distributing the showcase publicly.


### Project folders

backend/lib holds validation, safe file paths and media-reference helpers shared by backend routes/services. backend/uploads is runtime storage for uploaded media and generated thumbnails (excluded from Git). frontend/gallery and frontend/devices are optional generated design-lab builds from npm run gallery/devices. Their source lives in frontend/src/lab and shared components; generated folders may be deleted and rebuilt. Do not delete backend/lib or source components. Browser routes use stable website IDs and the -detail suffix; see SERVER.md for deployment history fallback.
