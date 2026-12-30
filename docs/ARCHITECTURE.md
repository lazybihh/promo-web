# Arc Studio V20 — Architecture

## Overview

Arc Studio has three parts:

1. **Public website** — a horizontal deck with one welcome slide and one slide per website.
2. **Admin** — a separate React build for login, website editing, settings and live preview.
3. **Server** — Express + MongoDB that injects published data into the public HTML and serves the admin API.

The public build and admin build are separate. Admin code never loads on the public page.

## Public page

- `src/main.jsx` renders `App`. Lab tools load only in development or their own build modes.
- `App.jsx` builds the slide list from `window.__SITE__`, `window.__WELCOME__`, `window.__SETTINGS__`, or from the starter data when no server data exists.
- Each slide uses a page layout from `src/layouts/index.js`: `welcome`, `arch`, `layers` or `pedestal`.
- Website slides use `Showcase.jsx`, which places three parts:
  - `Background` from `src/themes/Background.jsx` (gradient + CSS motif + Three.js scene).
  - `Information` from `src/information/Information.jsx` (I01–I05 layout).
  - `Devices` from `src/components/Devices.jsx` (D01–D05 device layout).
- `Dock.jsx` is the bottom navigation. `App.jsx` handles wheel, keyboard, touch and direct switching.
- `showMotion.js` animates slide changes with the Web Animations API and keeps nearby scenes warm.
- Detail pages open in an overlay for the three seeded website IDs. Their content is static in `src/details/content.js`.

## Three.js system

`src/themes/Studio.jsx` owns the shared engine:

- WebGL renderer, camera, lights, environment map.
- One animation loop at about 30 frames per second.
- Resize observer and pointer response.
- Scene keep-alive (`active` or `warm`).
- Disposal of geometry, materials, environment, renderer and WebGL context.

Each theme file in `src/themes/scenes/` supplies only its own geometry and motion:

- `base({ add, orb, parts })`: meshes that use the theme part colours.
- `extras(tools, { c, parts })`: theme-only shapes.
- `motion(t, { root, parts })`: optional theme-only movement.

`helpers.js` holds shared geometry builders and tools. `effects.js` holds particles, jewels and frosted finish. `presets.js` holds all theme colours and numbers.

Colour order is important: base meshes are built first, part colours are applied, then theme extras and shared satellite pieces are added. This keeps the existing appearances.

## Information layouts

`src/information/layouts.jsx` contains the five layouts. `information.css` combines the nine old stylesheets in their original order:

Editorial → Glass → Grid → Impact → Identity → Information → Finish → Depth → Revamp.

Do not reorder these blocks without a visual check.

## Detail pages

- `DetailsPage.jsx` opens the dialog, adjusts accent contrast and merges the stored site with the static profile.
- `DetailView.jsx` draws the shell, header, sections and reveal animation.
- `Layouts.jsx` draws Showcase, Explorer and Editorial plus shared parts (Heading, Gallery, Shot, Lightbox, FAQ).
- `Enquiry.jsx` draws the enquiry form. It is a front-end demo and sends nothing.
- `content.js` holds all static text and images for the three seeded sites.

## Admin

- `Admin.jsx` checks the session, loads the website list and switches screens.
- `Editor.jsx` keeps edit history, pending uploads, save/publish calls and the action bar.
- `PreviewStage.jsx` draws the responsive iframe and modal compare toolbar.
- `EditorPanels.jsx` draws the six tabs and the theme/device/information galleries.
- `Preview.jsx` runs inside the iframe and renders the same components as the public page.

Undo/redo, revision checks, drafts and publish states are unchanged.

## Server

`server/index.js` sets the middleware order:

1. JSON parser and body limit.
2. CSRF check on `/api`.
3. `POST /api/login`.
4. Public API routes (no sign-in needed).
5. Sign-in check for all other `/api` routes.
6. Admin routes from `server/admin-routes.js`.
7. `/api` 404.
8. Static public assets (`dist/assets`, `dist/previews`).
9. Public HTML at `/`, admin page at `/admin`, media permission check, admin static files, error handler.

`server/auth.js` holds session, CSRF, login limit, logout and password logic. `server/admin-routes.js` holds uploads and website/welcome/settings APIs.

## Data storage

MongoDB models are unchanged: `Administrator`, `Website`, `Asset`, `WelcomePage`, `SiteSettings`, `Seed`. Database schemas, API paths, environment variable names and theme/layout IDs are unchanged.

## Known design limits (unchanged in V20)

- Detail pages work only for the three seeded website IDs. New or duplicated sites use the details dialog.
- The details layout is fixed per seeded ID and is not editable in admin.
- The enquiry form validates and shows demo states but sends nothing.
- Admin preview shows the generic details dialog instead of a seeded detail page.
- Admin cannot choose the page layout (`arch`/`layers`/`pedestal`).
- A ninth feature line fails validation; blank lines are stored as before.
- Editor status does not show "draft differs" in the editor header.
- Publishing from the card menu has no confirmation.
