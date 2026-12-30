# Arc Studio V19: Project Overview

Audit date: 30 December 2026. No project file was modified. Builds and tests ran on a scratch copy.

## Executive summary

| Measure | Value |
|---|---|
| Meaningful source files | 127 (JS, JSX, MJS, CSS, HTML, Vite configs) |
| Physical lines / size | 7,247 lines / 351 KB. Many lines are very dense (up to 986 characters), so line counts understate the work |
| CSS share | 2,649 lines / 118 KB |
| Public build | `dist/index.html` is 8.0 MB (about 4.9 MB if gzipped) |
| Tests | 4 validation tests (pass), 1 browser script (not run here) |

**Largest files:** `details/style.css` (1,715 lines, 48 KB), `details/Layouts.jsx` (520), `details/guideData.js` (343), `three/accents.js` (225), `server/index.js` (200), `admin/Editor.jsx` (192 lines, 16 KB).

**Most complex:** `admin/Editor.jsx`, `three/accents.js` (one 200-line function), `three/Studio.jsx`, `details/Layouts.jsx`, `information/Information.jsx` with its four layered stylesheets.

### Most important problems
1. **Detail pages work only for the three seeded websites.** Their content and layout are hardcoded by ID. A new or duplicated website cannot get one.
2. **The enquiry form sends nothing.** It is a front-end demo with a timer.
3. **The public page is very heavy.** 8 MB, `no-store`, no compression in the app, 15 screenshots and detail images inlined as base64.
4. **Uploaded images are never cached** (`private, no-store`).
5. **Prototype tools ship to the public** and open with `/#themes`, `/#devices`, `/#information`.
6. **Theme and content data have several sources of truth** (database, seed file, two hardcoded detail datasets, three colour tables).
7. **Admin cannot choose the page layout** (`arch` / `layers` / `pedestal`), and the detail-page layout is fixed per seeded ID.

### Confirmed unused
- `src/information/Emblem.jsx` (105 lines) and `src/three/Scene.jsx` (127 lines): nothing imports them.
- Almost all of `src/details/copy.js` (180 lines). Only the three eligibility keys and their `layout` numbers are read; the `content` export and the other guide text are never used.
- Style settings the server always strips (font, radius, spacing, gradient end and others).

### Highest-priority opportunities
Remove dead code, keep the lab tools out of production, compress and cache delivery, stop inlining screenshots, then consolidate theme data.

### Leave untouched (until a visual baseline exists)
Theme geometry (`accents.js`, `collection.js`, `art.js`, `cut.js`, `particles.js`, `jewels.js`), `showMotion.js`, `usePlayback.js`, `sharpen.worker.js`, the inline intro in `index.html`, database schemas, API paths and media file naming.

## What the application is

- **Public site** (`/`): a horizontal deck with a welcome slide and one slide per website. Each slide has a Three.js background, an information panel and desktop/mobile previews.
- **Admin** (`/admin`): login, website list, editor with live iframe preview, welcome page editor, settings.
- **Server**: Express 5, MongoDB through Mongoose, uploads on disk, Playwright thumbnails.

```mermaid
flowchart LR
  V[Visitor] -->|GET /| S[Express server/index.js]
  A[Admin browser] -->|/admin + /api/admin| S
  S --> M[(MongoDB)]
  S --> D[(DATA_DIR: media, thumbs)]
  S -->|injects __SITE__ __WELCOME__ __SETTINGS__| H[dist/index.html]
  S --> DA[dist-admin/]
  T[thumbs.js: headless Chromium] -->|/admin#preview| S
  T --> D
```

## How each system works

Status: **Full** = implemented end to end in code. **Partial** = works with limits. **Missing** = not implemented. These come from reading code; browser behaviour was not re-run.

| System | How it works | Status |
|---|---|---|
| Initialization | `main.jsx` picks `App`, `Lab` or `DevicePicker` by build mode or URL hash, then dismisses the intro. `App.jsx` builds the slide list once from injected globals, or seed data if none | Full |
| Horizontal navigation | `App.go()` moves the track with `gsap.set`, then `transition()` in `showMotion.js` animates with the Web Animations API. Wheel, keys, swipe, dock | Full |
| Mobile vertical scrolling | Portrait up to 700 px: `.showFlow` becomes a scrolling column (`Showcase.css`); wheel and key handlers in `App.jsx` yield to it. Slides still change horizontally | Full |
| Welcome page and loader | `#arc-intro` is inline in `index.html`. `main.jsx` removes it after 800 ms once the first scene is ready, at 2 s at the latest, or on input. Skipped with reduced motion | Full |
| Transitions and preloading | `useSceneCache` keeps 2 (limited devices) or 3 scenes and warms the next one when idle. Skipped with data saver or 2 GB memory or less | Full |
| 10 background themes | `BackgroundRenderer` = CSS gradient + CSS motif (12 `<i>` elements) + `Studio` WebGL scene | Full |
| 5 device layouts | One `Devices` component; `D01`–`D05` are CSS classes in `Devices.css`, plus a small 3D rotation offset in `Studio.jsx` | Full |
| 5 information layouts | `Information.jsx` prepares parts; `I01`–`I05` components arrange them | Full |
| 3 detail-page layouts | `Showcase`, `Explorer`, `Editorial` in `details/Layouts.jsx` | **Partial:** seeded three only, not selectable |
| Page layout variants | `arch`, `layers`, `pedestal` wrap the same `Showcase` | **Partial:** from CSS specificity, `.show.show.copy-*` overrides most of their grid rules, so they look nearly identical. Not editable in admin |
| Screenshots and device controls | `usePlayback` auto-scrolls and syncs; `ScreenCapture` sharpens in a worker; `Devices` has focus, pause, full-size viewer | Full |
| Enquiry form | Validates, waits 900 ms, says nothing was sent | **Missing** delivery and storage |
| Admin authentication | bcrypt, signed 12-hour cookie, `sessionVersion` revocation, custom-header and origin CSRF checks, in-memory login limit | Full (see audit S1–S3) |
| Website management | Add, edit, reorder, duplicate, publish, unpublish, delete | Full |
| Live preview and galleries | Editor posts a slide object to an iframe running `Preview.jsx`. Galleries use static images in `admin/thumbs` | **Partial:** preview shows the generic details dialog where the public site shows a detail page |
| Draft and publish | Websites and welcome have `draft`, `published`, `revision` | Full. Settings have no draft and go live on save |
| Uploads and storage | 10 MB, PNG/JPEG/WebP, decoded with sharp, named by SHA-256, served only if published or signed in | Full |
| Database | One `mongoose.connect` at startup; `seed()` creates admin and first content, and fills old records | Full |
| Global settings | Name, SEO title and description, logo, favicon | Full |
| Front/back communication | Public: data injected into HTML. Admin: JSON `fetch` (`api.js`), XHR for upload progress | Full |
| Per-website URLs | Only `/`, `/admin`, `/admin#draft=<slug>` and the lab hashes. Opening a site or detail page does not change the URL | **Missing** (not a defect unless wanted) |

## Verified, assumed, not tested

**Verified by running:** `npm ci`; 4/4 validation tests; `npm run build:site`; a fresh public build is byte-identical to the shipped `dist/index.html` and admin asset names match; `clean()` drops unsupported style keys; import-graph trace for unused files.

**From reading code, not run:** all runtime behaviour, security findings, CSS override effects, performance costs other than file sizes.

**Not inspected or tested:** a live server or MongoDB, any browser rendering, physical devices, your real database, uploaded media (`data/media` in the archive is empty), `npm audit`. The existing `TEST_REPORT.md` records earlier browser checks; I did not reproduce them.

**Reading depth:** server, admin logic, public components, engine and configuration were read in the source. For most stylesheets I used automated analysis plus targeted reading, and I sampled rather than read `Icon.jsx` paths, `guideData.js` (keys checked), `copy.js` (usage checked), `lab/Editor.jsx`, the capture script, test script and older reports.

**One thing to act on now:** the zip includes `.env` with your database address, session secret and admin password. I did not print or copy its values. If this zip has been shared, change the password and session secret.
