# Arc Studio V19 — deployment

## Requirements
- Node.js 24 (22.12 or later also works)
- MongoDB 7 or later, local or Atlas
- A persistent disk for `DATA_DIR` (uploads and thumbnails)

## Install and run
1. Unzip, and run every command from the project folder.
2. `npm ci`
3. `npx playwright install --with-deps chromium` (for website card thumbnails)
4. `cp .env.example .env`, then set `MONGODB_URI`, a random `SESSION_SECRET` of 32+ characters, and the first admin's `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10 characters minimum, 72 bytes maximum).
5. `npm run build:site`
6. `npm start`

Public site: http://localhost:3001. Admin: http://localhost:3001/admin.

## Production
- Set `NODE_ENV=production` and serve over HTTPS. Sign-in will not work over plain HTTP in this mode.
- Behind a reverse proxy, pass the original `Host` header (otherwise saving is blocked) and `X-Forwarded-For`, set `TRUST_PROXY=1`, and keep the app port closed to the internet. For nginx:

```nginx
location / {
  proxy_pass http://127.0.0.1:3001;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  client_max_body_size 11m;
}
```

- Keep the process running with a service manager such as systemd or pm2, with the project folder as its working directory.
- Back up the database and `DATA_DIR` together.

## Upgrade from V17 or V18
Back up the database and the whole `DATA_DIR` (default `data/`) first. Replace the application files, keeping `.env` and `data/`, then run `npm ci`, `npm run build:site` and `npm start`. Use the same database and session secret. Existing drafts, published content, uploads and the admin password stay; nothing needs re-uploading.

## Admin
- Websites: add, reorder, edit, duplicate, publish, unpublish and delete.
- Each website: background, device and information layouts, content, colours, screenshots, statistics, links and display behaviour, with live preview, drafts and publishing.
- Welcome Page: edited and published separately.
- Settings: site name, logo, favicon, page title, description and password. Changing the password signs out other sessions.

## Uploaded images
`/media` files are visible to visitors only when published content or settings use them; signed-in admins can see all of them. To remove unused files older than seven days, stop the server, back up, then:

```sh
node --env-file=.env server/cleanup.js          # dry run
node --env-file=.env server/cleanup.js --apply
```

## Checks
```sh
node --test tests/validation.test.js
npm run build:site
```
`tests/browser-v18.mjs` changes its database and password. Run it only against a new, disposable database with the server running and the same `PORT`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and optional `CHROMIUM_PATH`.
