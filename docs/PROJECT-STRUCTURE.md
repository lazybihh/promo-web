# Arc Studio V20 — Project Structure

This file shows where the code lives after the V20 simplification.

```
index.html                 Public page shell and intro loader
admin.html                 Admin page shell
themes.html                Lab theme-only build shell
vite.config.js             Normal public build (separate assets)
vite.admin.js              Admin build (dist-admin)
vite.themes.js             Lab themes build
vite.standalone.js         Single-file offline build (dist-standalone)

server/                    Express server (never sent to browsers)
  index.js                 Startup, middleware order, public data, HTML injection, media, static files
  auth.js                  Session cookie, CSRF check, login, logout, password change
  admin-routes.js          Uploads, welcome, settings, website CRUD, order, publish, thumbnails
  db.js                    Mongoose models and seed
  validate.js              Input whitelist and defaults
  thumbs.js                Playwright thumbnail queue and paths
  media-refs.js            Image reference helpers
  cleanup.js               Manual media cleanup tool

src/
  main.jsx                 Public entry and intro dismissal
  App.jsx                  Public deck, navigation, details overlay
  showMotion.js            Slide transitions and scene cache
  App.css                  Reset, deck, slide basics

  layouts/                 Page types
    index.js               welcome, arch, layers, pedestal
    Welcome.jsx/.css       Welcome page and its social links

  components/              Public UI
    Showcase.jsx/.css      Website slide (background + information + devices)
    Devices.jsx/.css       Five device layouts and fullscreen viewer
    Dock.jsx/.css          Bottom navigation dock
    ScreenCapture.jsx      Sharp screenshot renderer
    sharpen.worker.js      Image worker
    usePlayback.js         Auto-scroll playback hook
    captures.js            Build-time screenshot lookup

  information/             Information panel
    Information.jsx        Panel and details/share dialog
    layouts.jsx            I01–I05 layouts together
    information.css        All panel styles in the original cascade order
    Social.jsx, Icon.jsx   Social/share controls and icon set
    settings.js            Layout names, palette, styling variables, safe URL check
    useFit.js              Text fit measuring

  details/                 Detail pages (seeded websites only)
    DetailsPage.jsx        Dialog, contrast adjustment, profile merge
    DetailView.jsx         Page shell, header, reveal effect, lightbox state
    Layouts.jsx            Showcase, Explorer, Editorial and shared parts
    Enquiry.jsx            Enquiry form and demo states
    Guide.jsx              Benefits, paths, evidence, feature visuals
    content.js             All static detail text and site profiles
    style.css              Detail page styles
    img/                   Detail screenshots and logos

  themes/                  Background and Three.js system
    presets.js             Theme names, colours, tones, button pairs, withTheme()
    Background.jsx         Gradient + motif + WebGL scene
    ThemeMotif.jsx         Shared CSS motif component
    motifs.css             All ten motif styles
    background.css         Backdrop styles
    Studio.jsx             Shared Three.js engine
    helpers.js             Geometry and scene helpers
    effects.js             Particles, jewels, frosted finish
    scenes/t01.js–t10.js   One file per theme

  shared/                  Used by browser and server
    projects.js            Starter websites and prepare()
    site.js                Stored config to slide adapter

  admin/                   Admin UI (separate build)
    main.jsx, Admin.jsx    Entry, session shell
    api.js                 JSON and upload client
    Login.jsx, Websites.jsx, Settings.jsx, Upload.jsx
    Editor.jsx             Editor state, history, uploads, save/publish
    PreviewStage.jsx       Live iframe preview and compare controls
    EditorPanels.jsx       Six form tabs, galleries, thumbnail lookup
    Preview.jsx            Iframe renderer for editor thumbnails
    DraftView.jsx          Fullscreen saved draft
    admin.css              All admin styles
    thumbs/                Static gallery images

  lab/                     Development tools (excluded from normal production build)
    Lab.jsx                Theme review
    DevicePicker.jsx       Device/information layout picker
    Editor.jsx             Prototype content editor
    ThemesOnly.jsx         Standalone theme review for themes build

public/previews/           Seed screenshots (paths stored in database; do not move)
data/                      Runtime uploads and thumbnails (not in Git)
scripts/                   capture.mjs, genzes-theme.mjs
tests/                     validation.test.js, browser-v18.mjs
docs/                      V20 documentation and docs/audits/
```

## Where to edit common things

| Change | File |
|---|---|
| One theme's 3D shapes | `src/themes/scenes/tNN.js` |
| One theme's colours or button pair | `src/themes/presets.js` |
| Shared 3D helpers | `src/themes/helpers.js` |
| Three.js loop, lights, resize, cleanup | `src/themes/Studio.jsx` |
| Particles or jewels | `src/themes/effects.js` |
| CSS motif shapes | `src/themes/ThemeMotif.jsx` and `motifs.css` |
| Device layout D01–D05 | `src/components/Devices.css` (and offset in `Studio.jsx`) |
| Information layout I01–I05 | `src/information/layouts.jsx`, styles in `information.css` |
| Detail layout Showcase/Explorer/Editorial | `src/details/Layouts.jsx`, `DetailView.jsx`, `Enquiry.jsx` |
| Detail page text | `src/details/content.js` |
| Starter websites | `src/shared/projects.js` |
| Admin form fields | `src/admin/EditorPanels.jsx` |
| Admin preview sizing | `src/admin/PreviewStage.jsx` |
| Admin API routes | `server/admin-routes.js` |
| Login/session/CSRF | `server/auth.js` |
