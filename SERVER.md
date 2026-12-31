# Arc Studio — deployment

The frontend and backend are separate packages. The backend is an API only; it does not serve `frontend/dist` or HTML pages.

## Requirements
- Node.js 24 (22.12 or later also works)
- MongoDB 7 or later, local or Atlas
- A persistent disk for `DATA_DIR` (uploads and thumbnails)
- Playwright Chromium on the API host for website card thumbnails

## Install
Run every command from the project folder.

1. `npm ci`
2. `npx playwright install --with-deps chromium`
3. `cp backend/.env.example backend/.env`, then set:
   - `MONGODB_URI`
   - a random `SESSION_SECRET` of 32+ characters
   - the first admin's `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10 characters minimum, 72 bytes maximum)
   - `FRONTEND_URL`, the public origin of the frontend
   - `CLIENT_ORIGINS`, the comma-separated frontend origins allowed to send cookies
4. `cp frontend/.env.example frontend/.env`, then set `VITE_API_URL` to the public API origin (for example `http://localhost:4000`).
5. `npm run build` — creates `frontend/dist/index.html`, `frontend/dist/admin.html` and assets.

## Run locally
Start both servers in separate terminals:

```bash
npm run dev:backend   # API on http://localhost:4000
npm run dev:frontend  # site on http://localhost:5173
```

- Public site: http://localhost:5173
- Admin: http://localhost:5173/admin
- API: http://localhost:4000

The Vite development and preview servers rewrite `/admin` to `/admin.html`. The backend `.env` in local development uses `PORT=4000`, `FRONTEND_URL=http://localhost:5173` and `CLIENT_ORIGINS=http://localhost:5173`.

For a quick production-like local check, run `npm run build`, `npm start` for the API, and `npm run preview -w @arc/frontend` for the built frontend.

## Production
- Build the frontend with `npm run build` and host `frontend/dist/` as static files on the frontend origin.
- Configure the static host to rewrite `/admin` to `/admin.html`. For nginx:

```nginx
root /var/www/arc-studio/frontend/dist;
location = /admin {
  try_files /admin.html =404;
}
location / {
  try_files $uri $uri/ /index.html;
}
```

- Run the API separately with `npm start` from the project folder (or `node --env-file=.env server.js` from `backend/`). Set `NODE_ENV=production` and serve over HTTPS; cookies are `Secure` in production.
- Set `FRONTEND_URL=https://studio.example.com` and `CLIENT_ORIGINS=https://studio.example.com` in `backend/.env`. Add more origins separated by commas if needed.
- Cookies are set by the API host. If the frontend and API are on the same site (for example `studio.example.com` and `api.example.com`), keep `COOKIE_SAMESITE=lax` (the default). If they are on different sites, use HTTPS and set `COOKIE_SAMESITE=none`.
- Thumbnail capture opens `FRONTEND_URL/admin#preview` with Playwright, so the API server must be able to reach the frontend URL.
- Behind a reverse proxy, pass `X-Forwarded-For`, set `TRUST_PROXY=1`, and keep the API port closed to the internet. The API only needs its own host and `/api` paths proxied; CORS checks use `CLIENT_ORIGINS`. For nginx:

```nginx
location /api/ {
  proxy_pass http://127.0.0.1:4000;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  client_max_body_size 11m;
}
location /media/ {
  proxy_pass http://127.0.0.1:4000;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```

- Keep the API process running with a service manager such as systemd or pm2, with the project folder as its working directory.
- Back up the database and `DATA_DIR` (default `backend/data/`) together.

## Upgrade from the combined V20 layout
Back up the database and the whole existing `data/` folder first. Replace the application files, move the old data into `backend/data/`, copy the old environment values into `backend/.env` and set `PORT`, `FRONTEND_URL` and `CLIENT_ORIGINS`. Create `frontend/.env` with `VITE_API_URL`, run `npm ci` and `npm run build`, then deploy `frontend/dist/` and start the API. Use the same database and session secret. Existing drafts, published content, uploads and the admin password stay; nothing needs re-uploading.

## Admin
- Websites: add, reorder, edit, duplicate, publish, unpublish and delete.
- Each website: background, device and information layouts, content, colours, screenshots, statistics, links and display behaviour, with live preview, drafts and publishing.
- Welcome Page: edited and published separately.
- Settings: site name, logo, favicon, page title, description and password. Changing the password signs out other sessions.

## Uploaded images
`/media` files are visible to visitors only when published content or settings use them; signed-in admins can see all of them. To remove unused files older than seven days, stop the server, back up, then from `backend/`:

```sh
node --env-file=.env scripts/cleanup.js          # dry run
node --env-file=.env scripts/cleanup.js --apply
```

Or from the project root:

```sh
npm run cleanup -w @arc/backend
npm run cleanup -w @arc/backend -- --apply
```

## Checks
```sh
npm run test
npm run build
```

`tests/browser-v18.mjs` changes its database and password. Run it only against a new, disposable database, with both servers running and the same `PORT`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `FRONTEND_URL` and optional `CHROMIUM_PATH`.

```sh
ADMIN_EMAIL=... ADMIN_PASSWORD=... PORT=4000 FRONTEND_URL=http://localhost:5173 node tests/browser-v18.mjs
```
