# File Consolidation and Simplification Audit

No project file was changed. Read `MERGE-KEEP-SPLIT-MAPPING.md` next.

## Summary
- **Merge** the small repeated files: theme motifs, page wrappers, information layouts and their CSS, detail text data, theme presets.
- **Split** only where one file does several jobs: `Editor.jsx`, `accents.js`, `details/Layouts.jsx`, `server/index.js`.
- **Keep** the folder shape mostly as it is. A large reshuffle makes you relearn the project and gains little.
- Source files go from **127 (measured) to 90 (planned)**, plus 3 new test files. If you decide to drop the lab tools, 80 plus tests.

## How findings were checked
| Label | Meaning |
|---|---|
| Measured | Counted by script, or tested in headless Chromium on the shipped `dist/index.html` |
| Code | Read in the source, not run |
| Estimate | My judgement |

I ran the 4 existing validation tests (all pass). I did **not** rebuild the project (no packages available, no network), run the server or MongoDB, or test on real devices. The browser tests assume the shipped `dist/` matches the source; the previous audit reported that a fresh build was byte-identical.

## Where I disagree with the previous audit
| Previous statement or plan | What I found | Effect |
|---|---|---|
| `guideData.js` overrides fields set in `data.js`, so keep the override order | **Measured:** they share no field names for any of the three sites | Merging is simpler and safer than described |
| Arch, Layers and Pedestal look "nearly identical" | **Measured:** deleting all their CSS rules changed nothing for the three seeded pairs at 7 screen sizes | Remove the 6 files. Do not fold their rules into `Showcase.css` |
| `information-base.css` plus one CSS file per layout | **Measured:** the layout files load *before* the base files today. Loading them after changed computed styles on 130 to 160 of 890 elements | Do not do this. Concatenate in the current order |
| Geometry in `geometry-t01-t05.js` and `geometry-t06-t10.js` | The number ranges mean nothing; you edit one theme at a time | One file per theme |
| Split `server/index.js` into six or so modules | It is about 200 lines | Three files |
| Split the editor into hooks plus three tab files | A junior would follow state across many files | Three files |
| Extract keyboard and swipe code from `App.jsx` | 117 lines, one user | Keep it |
| Reorganize into many new top-level folders | Mostly renaming | Move only what has a clear reason |

## Review of the current structure

### Fragmented or excessive (Code)
| Item | Evidence |
|---|---|
| 10 motif `.jsx` files | Same 4 lines, only the class name differs |
| 10 motif `.css` files | 2,529 bytes in total |
| `layouts/Arch`, `Layers`, `Pedestal` | 3-line wrappers around `Showcase` |
| `information/Glass.jsx`, `Grid.jsx` | Identical markup. `Editorial.jsx` adds one paragraph |
| `components/SocialLinks.*` | Used only by `Welcome.jsx` |
| `admin/shared.js` | 2 lines, used only by `Editor.jsx` |
| 9 information CSS files | Layered overrides on one panel |

### Custom hooks
| Hook | Verdict |
|---|---|
| `components/usePlayback.js` | Keep. Real logic: scrolling, sync, listeners, cleanup |
| `information/useFit.js` | Keep. Real measuring logic |
| `useSceneCache` in `showMotion.js` | Keep where it is |

None is unnecessary. Do not add more just to shorten a file.

### Duplicate utilities and configuration (Code)
| Duplicate | Where | Action |
|---|---|---|
| Safe https URL check | `validSocial` in `SocialLinks.jsx`, `safe()` in `information/settings.js` | Use `safe()` |
| Curved surface builder | `sheet()` in `collection.js`, `surface()` in `accents.js` (same formula, different default detail) | One function; pass the numbers |
| Tube builder | `filament()` and `piping()` (different segment counts) | One function; keep each caller's numbers |
| Rounded box helper | `accents.js` `round()` and direct calls elsewhere | Move to `helpers.js` |
| Theme colours | `backgroundDefaults.js` (colours and buttons), `settings.js` `tones`, names in `backgroundRegistry.js` | One presets file |
| Unused `pearl` constant | `collection.js` | Delete |

The server's URL check in `validate.js` stays separate. The server must not depend on browser code for validation.

### Large files that do need work
`admin/Editor.jsx` (many jobs), `three/accents.js` (one function for ten themes), `details/Layouts.jsx` (form, lightbox and three layouts), `server/index.js` (auth, API and page rendering).

## One thing to fix outside this audit
The project ZIP again contains `.env`. Leave it out when sharing, and change the admin password (in admin Settings) and `SESSION_SECRET` if the ZIP went to anyone else.

## Dependencies
| Package | Current use | Remove? | Replacement effort | Performance | Risk |
|---|---|---|---|---|---|
| `gsap` | Two `gsap.set` calls in `App.jsx` | Yes, optional | Easy: `track.style.transform='translateX(-'+100*n+'%)'` | Smaller bundle (not measured) | Low. Compare slide transitions and jumps |
| `vite`, `vite-plugin-singlefile` | Build only | Keep; can move to `devDependencies` | Easy | None | A server that installs without dev packages could no longer build |
| `three` | All 3D scenes | No | Very high | | |
| `lucide-react` | Icons in `Admin`, `Websites`, `Editor` | No | Small, but no real gain | Admin only | |
| `multer`, `sharp`, `bcryptjs` | Upload, image checks, passwords | No | Risky to rewrite | | Security |
| `playwright` | Admin thumbnails | No. Removing it removes a feature | | Heavy install | |
| `express`, `mongoose`, `react`, `react-dom` | Core | No | | | |
| `@fontsource/*` | Self-hosted fonts | No | | | Visual change |

`scripts/capture.mjs` says to install Playwright as a dev package, but it is already a normal dependency. Only the comment needs fixing.

## Future admin customization
- Keep theme presets as plain data (no functions), so they could later come from the database.
- Keep the `layout` field in the database and `validate.js`, even though the three variants currently look the same.
- **Important (Code):** the `primary` and `detail` part colours only reach meshes built in `art.js` and `collection.js` (T02, T03, T06, T07, T08). On T01, T04, T05, T09 and T10 those groups are empty. A future admin colour picker for these parts would do nothing on five themes.
- `satellite` colour is used by the small edge pieces and floating shapes on all themes.
