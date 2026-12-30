# Proposed Structure (not implemented)

## Is the current layout easy to maintain?

The top level is good: admin, server, engine, layouts and information are already separate. The difficulties are:

- `components/` mixes public UI, the background system, a worker and hooks.
- "layouts" means three different things: page wrappers (`layouts/`), information layouts (`information/`), detail layouts (`details/Layouts.jsx`).
- Theme data is split between `config/`, `components/backgrounds/`, `information/settings.js` and `three/`.
- 26 files are a few lines each (10 motifs × 2, 3 wrappers × 2).
- The server imports from front-end folders.

## Target

Fewer, descriptively named files. Move in small steps; no new framework, TypeScript or state library.

```
src/
  public-site/
    main.jsx
    PublicApp.jsx
    deck-navigation.js          (wheel, keys, swipe, taken from App.jsx)
    slide-transitions.js        (showMotion.js)
    WelcomeSlide.jsx + .css
    WebsiteSlide.jsx + .css     (Showcase + the three small wrappers)
    WebsiteDock.jsx + .css
  devices/
    DevicePreview.jsx + device-layouts.css
    ScreenshotViewer.jsx
    ScreenCapture.jsx, sharpen.worker.js, use-screenshot-playback.js
  information/
    InformationPanel.jsx
    information-layouts.jsx     (I01–I05 together)
    information-base.css + one css per layout that needs it
    fit-text.js, social-links.jsx
  detail-pages/
    DetailPage.jsx
    layout-showcase.jsx, layout-explorer.jsx, layout-editorial.jsx
    detail-sections.jsx         (hero, gallery, lightbox, FAQ)
    EnquiryForm.jsx
    detail-content.js           (the three static datasets merged)
    detail-base.css + one css per layout
  themes/
    theme-presets.js            (all colours, names, registry)
    ThemeBackground.jsx
    theme-motifs.jsx + theme-motifs.css
    three/
      ThemeScene.jsx, particles.js, jewels.js
      geometry-t01-t05.js, geometry-t06-t10.js
  admin/
    AdminApp.jsx, login, websites, settings screens
    editor/
      WebsiteEditor.jsx, use-editor-history.js, use-preview-frame.js
      editor-tab-general.jsx, editor-tab-design.jsx, editor-tab-social.jsx
    preview/ Preview.jsx, DraftView.jsx
    api.js, gallery-thumbs/
  shared/                       (used by both front end and server)
    website-defaults.js, slide-adapter.js, safe-url.js, seed-websites.js, Icon.jsx
  lab/                          (development builds only)
server/
  index.js                      (startup and mounting only)
  auth.js, routes-public.js, routes-admin.js, uploads.js, render-page.js
  db.js, seed.js, validate.js, thumbs.js, media-refs.js, cleanup.js
tests/  scripts/  public/
```

## Where each requested responsibility goes

| Responsibility | Folder |
|---|---|
| Public frontend | `public-site/` |
| Admin frontend | `admin/` |
| Backend | `server/` |
| Three.js engine | `themes/three/` |
| Theme presets | `themes/theme-presets.js` |
| Device layouts | `devices/` |
| Information layouts | `information/` |
| Detail-page layouts | `detail-pages/` |
| Animation utilities | `public-site/slide-transitions.js`, `devices/use-screenshot-playback.js` |
| API services | `admin/api.js` |
| Shared utilities | `shared/` |

## Deliberately not proposed

- One component copy per page: websites are data-driven, so shared layouts are the point. Duplicating them would multiply every fix.
- A config-driven rewrite of theme geometry. Moving code between files is enough; rewriting coordinates risks the designs.
- A monorepo or separate packages.

## Open questions for you

1. Should the lab tools (`/#themes`, `/#devices`, `/#information`) stay reachable on the live site?
2. Should new websites eventually get detail pages edited in admin? This affects the database design.
3. Should the enquiry form send email, store records, or stay a demo?
4. Are the standalone `gallery`, `devices` and `themes` builds still used?
