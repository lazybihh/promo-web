# Code Audit

Severity: **High** = affects users, function or large cost. **Medium** = maintenance risk or limited impact. **Low** = tidiness. All findings are from code reading unless marked *measured* or *run*. Paths are under `src/` unless they start with `server/`.

## Functionality gaps (changing these changes behaviour, so approve separately)

| ID | Sev | Location | Finding |
|---|---|---|---|
| F1 | High | `App.jsx:106,112`; `details/DetailsPage.jsx:26,46` | Detail pages are gated by hardcoded IDs. New and duplicated sites get only the small dialog |
| F2 | High | `details/Layouts.jsx:109-203` | Enquiry is a simulation (`setTimeout`, line 137). The page does say nothing is sent |
| F3 | Medium | `information/Information.jsx:55-56` | For seeded sites, "View Details" opens the static page, so the admin's "Extra details" is normally unreachable (only via a "+N" socials button, shown above 4 links) |
| F4 | Medium | `admin/Preview.jsx:35-42` | `openDetails` is never set, so admin preview differs from the public site |
| F5 | Medium | `admin/Editor.jsx:159-188` | No control for `layout`; new sites are always `arch` |
| F6 | Low | `admin/Editor.jsx:162`; `server/validate.js:29` | A ninth feature line makes saving fail; blank lines are stored |
| F7 | Low | `admin/Editor.jsx:127` | Editor says "Published" even when the draft differs (the list view does show this) |
| F8 | Low | `admin/Websites.jsx:49` | Publish from the card menu has no confirmation |

## Performance and memory

| ID | Sev | Location | Finding |
|---|---|---|---|
| P1 | High | `server/index.js:168-176`; `vite.config.js` | *Measured:* 8.0 MB HTML, of which about 6.7 MB is base64 JPEG (6 screenshots and 9 detail-page images). Sent `no-store`, no compression middleware, file re-read synchronously per request. A reverse proxy may or may not compress it |
| P2 | High | `server/index.js:182` | Media is `private, no-store`, although names are content hashes. Every visit downloads images again. The policy does protect unpublished images, so change with care |
| P3 | High | `components/captures.js`; `details/data.js:3`; `vite.config.js` | Seed screenshots are inlined into public and admin bundles, and detail images into the public single file. *Measured:* admin `Devices` chunk is 3.1 MB (2.0 MB gzip) |
| P4 | High | `main.jsx:1,7,10-11` | `Lab` and `DevicePicker` are static imports, so they ship to visitors. `viteSingleFile` inlines dynamic imports too, so lazy loading alone will not help; exclude them by build mode |
| P5 | Medium | `information/useFit.js:5-32` | Effect has no dependency list: every render of every slide rebuilds a `ResizeObserver` and runs forced layout loops |
| P6 | Medium | `App.jsx:101-108` | Each navigation re-renders all slides, which multiplies P5 |
| P7 | Medium | `three/Studio.jsx:27-140` | Up to 3 slide renderers plus one for an open detail page. Each builds its own 1024×512 environment canvas. Disposal is careful (`forceContextLoss`), but phones have WebGL context and memory limits |
| P8 | Low | `server/index.js:42` | Login-attempt `Map` entries are removed only on success |

## Security

| ID | Sev | Location | Finding |
|---|---|---|---|
| S1 | High if shared | zip root `.env` | Secrets are inside the archive (it is correctly git-ignored) |
| S2 | Medium | `server/index.js:43-52` | Parallel login requests can each read the count before any is recorded, so the 8-try limit can be exceeded. Not exploited or tested |
| S3 | Low | `server/index.js` | No security headers (CSP, `X-Frame-Options`, etc.) |

Good practice already present: whitelist validation, content-hashed uploads with full decode, revision-guarded writes, CSRF header plus origin check, session revocation, escaped injection.

## Size and responsibility

| ID | Sev | Location | Finding |
|---|---|---|---|
| C1 | High | `admin/Editor.jsx:18-191` | One component holds history, upload, save/publish, iframe messaging, preview sizing, galleries, colour fields and six tabs. About 15 state values |
| C2 | High | `details/style.css` | 1,715 lines, 506 rules, 39 repeated selectors, added in appended "fix" sections |
| C3 | High | `information/{Information,Finish,Depth,Revamp}.css` + `components/Showcase.css` | Layered overrides; 28 selectors are defined in 2 or more files across the project. Import order matters |
| C4 | Medium | `components/Showcase.css:2-6,11-13` | Specificity forced with `.show.show.show` |
| C5 | Medium | `three/accents.js:16-224` | One function with an `if` block per theme; theme geometry also lives in `art.js` and `collection.js` |
| C6 | Medium | `details/Layouts.jsx` | Shot, lightbox, enquiry, heading, three layouts and the shell in one file |
| C7 | Medium | `server/index.js` | Auth, CSRF, uploads, websites, settings, HTML rendering and startup in one file |
| C8 | Medium | `components/Devices.jsx:28-102` | Viewer, lab-only editor controls (`data.picker`) and visitor controls mixed |
| C9 | Low | `components/Devices.jsx:57-62,73-74` | Two effects manage the same autoplay pause state |
| C10 | Low | Dense one-line code throughout, e.g. `Editor.jsx:162` (986 characters) | Hard to review and diff. A formatter would help more than any restructure |

Three.js split by theme (useful before touching it):

| Theme | T01 | T02 | T03 | T04 | T05 | T06 | T07 | T08 | T09 | T10 |
|---|---|---|---|---|---|---|---|---|---|---|
| `art.js` | | ✓ | ✓ | | | | | | | |
| `collection.js` | | | | | | ✓ | ✓ | ✓ | | |
| `accents.js` block | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `cut.js` | | | | | ✓ | | | | | |

## Duplication and dead code

| ID | Sev | Location | Finding | Confidence |
|---|---|---|---|---|
| D1 | Medium | `three/Scene.jsx` | Not imported anywhere (old renderer). Its `data-anchor` hook remains at `layouts/Welcome.jsx:10` | Confirmed |
| D2 | Medium | `information/Emblem.jsx`; `Depth.css:2-4` and `.emblem`, `--tiltX/--tiltY` rules | Component unused, so its styles are inert | Confirmed |
| D3 | Medium | `details/copy.js` | `content` is never imported; in `guides`, only the keys and `layout` are read | Confirmed |
| D4 | Medium | `information/settings.js:23-33`; `Information.jsx:43`; most of `lab/Editor.jsx` | `opacity`, `radius`, `spacing`, `font`, `end` etc. are stripped by `clean()` (*run*), so they never persist | Confirmed for database data |
| D5 | Low | `App.jsx:105` | `theme.font` and `theme.image` are never set | Confirmed |
| D6 | Low | `config/backgroundDefaults.js` | `parallax`, and part `scale/x/y/rotation/visible`, are never read; `decor` and `objects` are always true; `particles:65` is capped to 52 | Confirmed |
| D7 | Low | `config/backgroundRegistry.js` `labels` | No reader found | Confirmed |
| D8 | Low | `App.jsx:112` `next` prop; `.avatar` in `Admin.css`; `.MonochromeStudio` in `lab.css` | Unused | Confirmed |
| D9 | Low | `details/style.css` classes `artIcon, aud, compactCrop, enlarge, explain, film, focusCrop, folio, guideImage, inlineView, pager, spot, stack, topicBody` | No literal match in JS | **Candidates only:** check with browser coverage |
| D10 | Low | 10 motif `.jsx` files | Identical except the class name | Confirmed |
| D11 | Low | `server/validate.js:22,25` | `syncScroll` assigned twice | Confirmed |
| D12 | Low | `scripts/genzes-theme.mjs` | One-time migration, no npm script | Probably legacy; confirm every install has run it |

Not dead despite looking so: `server/cleanup.js` (documented in `SERVER.md`), `focus-*`, `copy-*` and `l1`–`l3` classes (built from strings), `lab/` (reachable by hash and by `gallery`, `devices`, `themes` scripts).

## Dependencies and configuration

| Item | Finding |
|---|---|
| `gsap` | Used only for two `gsap.set` calls (`App.jsx:29,45`). Removable with care |
| `vite`, `vite-plugin-singlefile` | Build tools listed as runtime dependencies |
| `playwright` | Needed at runtime for thumbnails, a heavy install |
| `lucide-react` | Admin only; fine |
| Vite dev server | No `/api` proxy, so the admin cannot be developed with `npm run dev` |
| Server paths | `dist/` and `dist-admin/` are relative to the working folder |
| Tests | No component, API unit or visual tests; `browser-v18.mjs` changes its database and password |

## State and requests

No repeated-request loop was found. The website list is refetched every 3 s only while thumbnails are pending (`Admin.jsx:21`). `ScreenCapture`, `usePlayback` and `Studio` clean up their listeners, timers and workers. `Preview.jsx:9-17` replaces `requestAnimationFrame` to implement Pause, a fragile global patch whose effect on GSAP or Web Animations I did not test.
