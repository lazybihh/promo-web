# Data Flow

## Public read path

```mermaid
sequenceDiagram
  participant B as Browser
  participant S as server/index.js
  participant M as MongoDB
  B->>S: GET /
  S->>M: visible websites (sort order), WelcomePage, SiteSettings
  S->>S: read dist/index.html, inject title, meta, 3 globals
  S-->>B: HTML (8 MB, no-store)
  B->>B: App.jsx: welcomeSlide() + toSlide() per website
  B->>B: withTheme() overrides bg, ink, accent
  B->>B: layouts[s.layout] → Showcase → Background + Information + Devices
```

| Step | Code | What happens |
|---|---|---|
| Query | `server/index.js:57-59` | Returns `{slug, order, config: published}`. Drafts are never sent |
| Inject | `server/index.js:168-176` | JSON with `<` escaped, placed in `<head>` |
| Adapt | `data/site.js:5-6` | Flat config becomes a slide: `id=slug`, `shots={desktop,mobile}` |
| Theme | `config/backgroundDefaults.js:24-27` | Stored `background` ID selects colours |
| Select | `App.jsx:102-106`, `Information.jsx:23,33` | `layout` → page wrapper; `info` → I01–I05; `device` → CSS class |
| Details | `App.jsx:106,112`, `DetailsPage.jsx:25-46` | **Leaves the database path**: see below |

`GET /api/public/site` returns the same list, but no front-end code calls it. Keep it, since it is public API.

## Detail pages: a second data path

```mermaid
flowchart TD
  DB[(Website.published)] -->|name, logo, url, socials, background| DP[DetailsPage.jsx]
  G[details/guideData.js guides: about, benefits, paths, tour, steps] --> P
  J[details/data.js + data/projects.js + img/] --> P[profiles by ID]
  C[details/copy.js guides] -->|layout number, eligibility| DP
  P --> DP --> L[Layouts.jsx]
```

- Two different exports are both called `guides` (`copy.js` and `guideData.js`).
- `data.js` sets `faq`, `headline` and similar, then spreads `guideData.js` over them, so `guideData` wins where both define a field (it defines `steps`, `why`, `about` and others).
- From `copy.js`, only the three keys and `layout` are read (`App.jsx:106`, `DetailsPage.jsx:46`). Its `headline`, `steps`, `faq` and `highlight` text never reaches the screen, so editing it changes nothing.
- Admin edits to summary, features or "Extra details" do not change the detail page.

## Admin write path

```mermaid
sequenceDiagram
  participant E as Editor.jsx
  participant P as Preview iframe
  participant S as Server
  participant M as MongoDB
  E->>E: change(patch) → history {past, now, future}
  E->>P: postMessage(slide)
  E->>S: POST /api/admin/uploads (each blob: image)
  S-->>E: /media/<sha256>.ext
  E->>S: POST /api/admin/websites/:slug/draft|publish {revision, config}
  S->>S: CSRF → session → clean() → checkImages()
  S->>M: findOneAndUpdate({slug, revision}, $set, $inc revision)
  alt revision is stale
    S-->>E: 409
  else
    S-->>E: updated record
    S->>S: queue thumbnail capture
  end
```

Publish writes `draft` and `published` together and sets `visible:true`. Unpublish only sets `visible:false`. Welcome follows the same pattern at `/api/admin/welcome/:action`. Settings use `/api/admin/settings` with a revision but no draft.

`clean()` (`server/validate.js:14-34`) is a whitelist: any field it does not return is discarded.

## Image lifecycle

Upload → validate → `DATA_DIR/media/<hash>` + `Asset` record → referenced by `desktop`, `mobile`, `logo` or `favicon` → public once published → `server/cleanup.js` removes unreferenced files older than 7 days (manual, dry run by default).

## Sources of truth, fallbacks and duplicates

| Data | Places | Conflict |
|---|---|---|
| Website content | MongoDB; `data/projects.js` (seed and standalone fallback); `details/data.js`, `guideData.js`, `copy.js` | Detail pages ignore most database content |
| Theme colours | `backgroundDefaults.defaults`; its `buttons` map; `information/settings.js` `tones`; `projects.js` themes; overrides in `background.css`; literals in `accents.js` and `collection.js` | The WebGL accent and button accent differ per theme by design, but nothing documents this |
| Logos | upload; `originalLogos` in `Information.jsx:17`; `details/img`; crop coordinates in `Dock.jsx:6` | Three seeded IDs are special-cased |
| Defaults | `validate.blank`; `Editor.normalize` (line 22); `settings.prepare`; `?? / !==false` checks in components | Same default written up to four times |
| Site name "Arc Studio" | `site.js`, `validate.js`, `Welcome.jsx`, `Admin.jsx`, `index.html` | Minor |
| Admin draft preview | `Preview.jsx` falls back to seed `welcome` when the message has none (thumbnail captures) | Thumbnails can use seed welcome data |
| Device preferences | `localStorage` keys in the two lab tools | Never reach the database |

The server also imports front-end files (`db.js:3`, `thumbs.js:7`), so deployment needs `src/`, not only the builds.
