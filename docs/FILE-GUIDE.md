# Arc Studio V20 — File Guide

## Root files

- `index.html`: public HTML shell. Contains the inline intro loader.
- `admin.html`: admin HTML shell. Loads `src/admin/main.jsx`.
- `themes.html`: lab theme review shell. Loads `src/lab/ThemesOnly.jsx`.
- `vite.config.js`: normal public build. Images stay as separate files. Sets `__LAB__` false except development/gallery/devices.
- `vite.admin.js`: admin build. Output `dist-admin`. Does not copy `public/`.
- `vite.themes.js`: theme-only lab build. Output `themes-only`.
- `vite.standalone.js`: single-file offline build. Output `dist-standalone/index.html` with embedded images.
- `package.json`: scripts and dependencies.
- `.env.example`: safe placeholders only. Real `.env` is ignored by Git.

## Server

| File | Contains |
|---|---|
| `server/index.js` | Environment check, Express app, middleware order, public API, HTML injection, media permission check, static assets, startup |
| `server/auth.js` | `createAuth()`: signed cookie, session lookup, CSRF check, login limit, login, logout, password change |
| `server/admin-routes.js` | `registerAdminRoutes()`: uploads, welcome API, settings API, website list/create/order/duplicate/delete, publish actions, thumbnails |
| `server/db.js` | Mongoose models and one-time seed logic |
| `server/validate.js` | `clean`, `cleanWelcome`, `cleanSettings`, `blank`, defaults |
| `server/thumbs.js` | Thumbnail queue, Playwright capture, media and thumbs folders |
| `server/media-refs.js` | Image name validation, reference collection, media query helper |
| `server/cleanup.js` | Manual cleanup command for old unused media |

## Public source

| File | Contains |
|---|---|
| `src/main.jsx` | Renders `App`, or a lab tool in lab/dev builds. Removes the intro loader. |
| `src/App.jsx` | Slide list, `go()`, wheel/key/touch input, details overlay |
| `src/showMotion.js` | `useSceneCache` preloading and `transition()` Web Animations |
| `src/components/Showcase.jsx` | Website slide wrapper |
| `src/components/Devices.jsx` | Device preview frames, controls, viewer dialog |
| `src/components/Dock.jsx` | Bottom dock |
| `src/layouts/index.js` | Maps `welcome`, `arch`, `layers`, `pedestal` to components |
| `src/layouts/Welcome.jsx` | Welcome slide and its social links |

## Themes and Three.js

| File | Contains |
|---|---|
| `src/themes/presets.js` | Theme names, motif class names, colours, tones, button pairs, `withTheme()` |
| `src/themes/Background.jsx` | One background layer |
| `src/themes/Studio.jsx` | Shared Three.js engine: renderer, lights, loop, resize, caching hookup, cleanup |
| `src/themes/helpers.js` | Curved surface, tube, rounded box, part groups, theme tools, satellites |
| `src/themes/effects.js` | Particles, floating jewels, frosted finish |
| `src/themes/scenes/t01.js`–`t10.js` | Theme geometry and theme-only motion |
| `src/themes/ThemeMotif.jsx` | Shared CSS motif component |
| `src/themes/motifs.css` | Ten motif stylesheets combined |
| `src/themes/background.css` | Backdrop gradients and fallback |

## Information and detail pages

| File | Contains |
|---|---|
| `src/information/Information.jsx` | Panel data, links, details dialog, share dialog |
| `src/information/layouts.jsx` | Editorial (I01), Glass (I02), Grid (I03), Impact (I04), Identity (I05) |
| `src/information/information.css` | Combined panel styles in the original order |
| `src/information/settings.js` | Layout names, palette, style variables, `safe()` URL check |
| `src/details/DetailsPage.jsx` | Details dialog wrapper and profile merge |
| `src/details/DetailView.jsx` | Page shell, header, sections, lightbox state, reveal observer |
| `src/details/Layouts.jsx` | Three detail layouts and shared Heading, Gallery, Shot, Lightbox, FAQ |
| `src/details/Enquiry.jsx` | Enquiry form validation and demo success/failure states |
| `src/details/Guide.jsx` | Benefits, audience paths, evidence, feature panel and scene |
| `src/details/content.js` | Static detail profiles, guide content and layout numbers |

## Admin

| File | Contains |
|---|---|
| `src/admin/main.jsx` | Loads Admin, Preview or DraftView by hash |
| `src/admin/Admin.jsx` | Session check, navigation, loading, thumbnail polling |
| `src/admin/Editor.jsx` | Edit history, files, save/publish, header and tab buttons |
| `src/admin/PreviewStage.jsx` | Live iframe, sizing, scroll shrink, modal compare controls |
| `src/admin/EditorPanels.jsx` | Six form tabs, colour fields, galleries, thumbnail lookup |
| `src/admin/Websites.jsx` | Website cards, filter, add, reorder, card actions |
| `src/admin/Settings.jsx` | Branding, metadata, password forms |
| `src/admin/Login.jsx` | Sign-in form |
| `src/admin/Upload.jsx` | Image picker with size checks |
| `src/admin/Preview.jsx` | Iframe preview renderer |
| `src/admin/DraftView.jsx` | Fullscreen saved draft viewer |
| `src/admin/api.js` | JSON fetch and upload XHR helpers |
| `src/admin/admin.css` | All admin styles in the original order |

## Mapping from old files to new files

| Old file(s) | New location |
|---|---|
| `src/three/Scene.jsx`, `src/information/Emblem.jsx` | Removed (unused) |
| `src/three/Studio.jsx` | `src/themes/Studio.jsx` |
| `src/three/accents.js`, `art.js`, `collection.js`, `cut.js` | `src/themes/helpers.js` + `src/themes/scenes/t01.js`–`t10.js` |
| `src/three/particles.js`, `jewels.js` | `src/themes/effects.js` |
| `src/config/backgroundDefaults.js`, `backgroundRegistry.js`, tones from `settings.js` | `src/themes/presets.js` |
| `src/components/backgrounds/*/*.jsx` (10 files) | `src/themes/ThemeMotif.jsx` |
| `src/components/backgrounds/*/*.css` (10 files) | `src/themes/motifs.css` |
| `src/components/backgrounds/BackgroundRenderer.jsx` | `src/themes/Background.jsx` |
| `src/components/backgrounds/background.css` | `src/themes/background.css` |
| `src/layouts/Arch/Layers/Pedestal.jsx` and `.css` | `src/layouts/index.js` (CSS removed) |
| `src/components/SocialLinks.jsx` and `.css` | `src/layouts/Welcome.jsx` and `Welcome.css` |
| `src/information/Editorial/Glass/Grid/Impact/Identity.jsx` | `src/information/layouts.jsx` |
| Nine information CSS files | `src/information/information.css` |
| `src/details/copy.js`, `data.js`, `guideData.js` | `src/details/content.js` |
| `src/details/Layouts.jsx` | `src/details/DetailView.jsx`, `Layouts.jsx`, `Enquiry.jsx` |
| `src/data/projects.js`, `site.js` | `src/shared/projects.js`, `src/shared/site.js` |
| `src/admin/Editor.jsx` | `Editor.jsx`, `PreviewStage.jsx`, `EditorPanels.jsx` |
| `src/admin/shared.js` | Thumbnail lookup inside `EditorPanels.jsx` |
| Admin CSS files (Login, Websites, Upload, Editor, Admin) | `src/admin/admin.css` |
| `src/admin/DraftView.css` | Inline style in `DraftView.jsx` |
| `server/index.js` | `index.js`, `auth.js`, `admin-routes.js` |
| `src/lab/*` | Kept; excluded from normal production builds |
| `scripts/genzes-theme.mjs` | Kept; one-time migration script |
