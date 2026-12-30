# Final Proposed Structure

`+` new or merged file, `*` waits for your decision. Unmarked files stay or only move. The mapping for every current file is in `MERGE-KEEP-SPLIT-MAPPING.md`.

```
index.html  admin.html  themes.html*
vite.config.js  vite.admin.js  vite.themes.js*
package.json  package-lock.json  .env.example  .gitignore
docs/                       + old test reports and design notes (moved)
licenses/
public/previews/              screenshots (path is stored in the database: do not move)
data/                         uploads and thumbnails (runtime, not in git)

src/
  main.jsx  App.jsx  App.css
  showMotion.js               slide transitions and scene cache

  layouts/                    public page types
    index.js                  welcome, arch, layers, pedestal
    Welcome.jsx  Welcome.css  includes social links

  components/                 device layouts and public controls
    Showcase.jsx  Showcase.css
    Devices.jsx  Devices.css  D01–D05
    Dock.jsx  Dock.css
    ScreenCapture.jsx  sharpen.worker.js
    usePlayback.js  captures.js

  information/                information layouts
    Information.jsx
    layouts.jsx             + I01–I05
    information.css         +
    Social.jsx  Icon.jsx  settings.js  useFit.js

  details/                    detail pages
    DetailsPage.jsx
    DetailView.jsx          + shell and lightbox
    Layouts.jsx               Showcase, Explorer, Editorial
    Enquiry.jsx             +
    Guide.jsx
    content.js              + all static text
    style.css
    img/

  themes/
    presets.js              +
    Background.jsx
    ThemeMotif.jsx          +
    background.css
    motifs.css              +
    Studio.jsx                Three.js engine
    helpers.js              +
    effects.js              +
    scenes/
      t01.js t02.js t03.js t04.js t05.js   +
      t06.js t07.js t08.js t09.js t10.js   +

  shared/                     used by browser AND server
    projects.js               seed websites
    site.js                   stored config → slide

  admin/
    main.jsx  Admin.jsx  api.js  admin.css +
    Login.jsx  Websites.jsx  Settings.jsx  Upload.jsx
    Editor.jsx  PreviewStage.jsx +  EditorPanels.jsx +
    Preview.jsx  DraftView.jsx
    thumbs/

  lab/*                       DevicePicker.jsx/.css, Editor.jsx/.css, Lab.jsx,
                              lab.css, ThemesOnly.jsx/.css

server/
  index.js                    startup, public pages, media
  auth.js                   +
  admin-routes.js           +
  db.js  validate.js  thumbs.js  media-refs.js  cleanup.js

scripts/
  capture.mjs  genzes-theme.mjs*

tests/
  validation.test.js  browser-v18.mjs
  theme-geometry.test.js    + new
  css-snapshot.mjs          + new
  api.test.js               + new
```

**Animations** stay next to what they animate: `showMotion.js`, `components/usePlayback.js`, theme motion in `themes/scenes/`, the intro inline in `index.html`. A separate `animations/` folder would separate code that changes together.

Folders are renamed only where needed: `components/backgrounds`, `config` and `three` become `themes`; `data` becomes `shared`.

## Improvement
| Metric | Current (measured) | Proposed (planned or estimate) |
|---|---|---|
| Source files | 127 | 90 + 3 tests; 80 + 3 if the lab goes |
| JSX files | 49 | 34 |
| JavaScript files (`.js`, `.mjs`) | 35 | 39, plus 3 tests (ten theme files are new) |
| CSS files | 40 | 14 |
| HTML files | 3 | 3 |
| Configuration files (package, lock, 3 Vite, `.env`, example, ignore) | 8 | 8 |
| Unnecessary page wrappers | 3 components + 3 CSS files | 0 |
| Duplicate code | 10 identical motif components; 2 identical information layouts; 3 pairs of similar helpers | Removed |
| Unused components | 2 (`Scene.jsx`, `Emblem.jsx`) | 0 |
| Largest component | `details/Layouts.jsx`, 519 lines, 16 KB; `Editor.jsx`, 191 dense lines, 16 KB | Below about 400 formatted lines (estimate) |
| Runtime dependencies in `package.json` | 15 | 14 if `gsap` is removed |

Line totals are not a target: formatting the dense code will make the line count go **up**.
