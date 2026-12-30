# Merge, Keep and Split Mapping

Paths are under `src/` unless they start with `server/`, `scripts/` or `tests/`.

## Merges
| Existing files | Proposed file | Reason | Benefits | Risks | Difficulty |
|---|---|---|---|---|---|
| 10 files `components/backgrounds/*/*.jsx` | `themes/ThemeMotif.jsx` | Same code, different class | Fix the motif once | A misspelled name shows no motif | Easy |
| 10 files `components/backgrounds/*/*.css` | `themes/motifs.css` | Each rule is scoped by class | All motif shapes side by side | Very low; do not rename classes | Easy |
| `layouts/Arch.jsx`, `Layers.jsx`, `Pedestal.jsx` | `layouts/index.js` | Wrappers only pass `variant` | 3 files fewer | Define the three components once, outside render, or React remounts them | Easy |
| `layouts/Arch.css`, `Layers.css`, `Pedestal.css` | removed | Overridden by `Dock.css` and `Showcase.css`; `.info` selectors match nothing | Less misleading code | Tested on the 3 seeded pairs; repeat for other pairs | Easy |
| `information/Editorial, Glass, Grid, Impact, Identity.jsx` | `information/layouts.jsx` | Small variations of one arrangement | Compare all five at once | Keep element order per layout | Easy |
| 5 layout CSS + `Information, Finish, Depth, Revamp.css` | `information/information.css` | One panel, one stylesheet | No hidden import order | Order must stay: Editorial, Glass, Grid, Impact, Identity, Information, Finish, Depth, Revamp | Medium |
| `config/backgroundDefaults.js`, `backgroundRegistry.js` (plus `tones` from `settings.js`) | `themes/presets.js` | One theme, one record | One place to edit a theme | Copying a colour wrongly; compare values by script | Medium |
| `details/data.js`, `guideData.js`, `copy.js` | `details/content.js` | All static text for the same three sites | One place per site; easy to move to a database later | Lose a text line; compare the final `sites` object before and after | Medium |
| `three/particles.js`, `jewels.js` | `themes/effects.js` | Both make floating instanced shapes | One effects file | Keep the two random/position formulas untouched | Easy |
| `three/cut.js` | `themes/scenes/t05.js` | Only T05 uses it | T05 is complete in one file | Shader text must be copied exactly | Easy |
| `components/SocialLinks.jsx`, `.css` | `layouts/Welcome.jsx`, `.css` | One user | Welcome is self-contained | Put social CSS before welcome CSS | Easy |
| `admin/Admin, Editor, Login, Upload, Websites.css` | `admin/admin.css` | About 80 lines in total | One admin stylesheet | Keep order: Login, Websites, Devices import, Upload, Editor, Admin | Easy |
| `admin/DraftView.css` | style in `DraftView.jsx` | One rule | One file fewer | It loads apart from Admin, so it cannot rely on `admin.css` | Easy |
| `admin/shared.js` | `admin/EditorPanels.jsx` | 2-line helper | One file fewer | `import.meta.glob` path must stay correct | Easy |

## Candidates I examined and do not recommend merging
| Files | Why they stay apart |
|---|---|
| Device styles (`Devices.css` with anything else) | Already one file. Also used by the admin gallery |
| `showMotion.js` with `usePlayback.js` | Slide movement and screenshot scrolling are unrelated |
| `ScreenCapture.jsx` with `sharpen.worker.js` | A worker must be its own module |
| `captures.js` with a component | Three files import this build-time value |
| `vite.config.js`, `vite.admin.js`, `vite.themes.js` | Each is a separate build. Merging adds mode conditions |
| `server/media-refs.js` with `validate.js` | Small, pure, and used by the server, cleanup and tests |
| `server/validate.js` with `db.js` | Tests run validation without a database |
| `Studio.jsx` with `BackgroundRenderer.jsx` | WebGL lifecycle and CSS background are different jobs |
| `Social.jsx` with `Information.jsx` | Two clear components (icons row, share panel) |
| `Login.jsx`, `Upload.jsx`, `Websites.jsx`, `Settings.jsx` | Separate screens or reused control |

## Files that must stay independent
| Files | Reason |
|---|---|
| Everything in `server/` versus front end | Secrets and database code must never enter a browser bundle |
| `admin/` versus public | Visitors should not download admin code |
| `themes/scenes/t01.js` to `t10.js` | Each theme is customized on its own |
| `Devices.jsx`, `Dock.jsx`, `Showcase.jsx`, `Information.jsx`, `Studio.jsx` | Distinct responsibilities, several of them reused |
| `usePlayback.js`, `useFit.js` | Testable behaviour with cleanup |
| `validate.js`, `media-refs.js` | Unit-tested |

## Splits
| Current | Result | Contents | Worth it because |
|---|---|---|---|
| `admin/Editor.jsx` (191 very dense lines) | `Editor.jsx` | Edit history, files, save and publish, header, tab buttons | Three separate concerns |
| | `PreviewStage.jsx` | Iframe, message sending, sizing, scroll shrinking, compare controls | |
| | `EditorPanels.jsx` | Six tab bodies, galleries, colour fields | |
| `details/Layouts.jsx` (519 lines) | `DetailView.jsx` | Page shell, header, lightbox, reveal effect | Form and layouts change for different reasons |
| | `Layouts.jsx` | Showcase, Explorer, Editorial and their shared Heading, Gallery, Shot | |
| | `Enquiry.jsx` | Form, checks, demo states | |
| `three/accents.js`, `art.js`, `collection.js` | `themes/helpers.js`, `scenes/t01.js` to `t10.js` | Helpers; one theme per file | See `THREEJS-SIMPLIFICATION.md` |
| `server/index.js` (199 lines) | `index.js` | Startup, middleware order, public data, page rendering, media | Auth is easier to review alone |
| | `auth.js` | Session cookie, CSRF check, login, logout, password | |
| | `admin-routes.js` | Uploads, welcome, settings, websites | |
| `information/settings.js` | `settings.js` | `names`, `palette`, `styling`, `safe` | Server stops depending on UI settings |
| | `shared/projects.js` | `prepare` and starter values | |
| | `themes/presets.js` | `tones` | |

## Reviewed and not split
- `App.jsx` (117 lines): one screen, one set of input handlers.
- `Devices.jsx` (116 lines): the full-size viewer is already a separate function. Move it to its own file only if it still feels long after formatting.
- `validate.js` (52 lines): one job.
- `Studio.jsx` (144 lines): one lifecycle. It gets shorter when theme numbers move out.
- `details/style.css`: clean first. See `CSS-SIMPLIFICATION.md`.

## Every source file (127)
“Keep unchanged” and “Move” still allow import-path updates. A note such as “optional” marks a small suggested edit.

| Current file | Class | Destination | Note |
|---|---|---|---|
| `admin.html` | Keep unchanged | `admin.html` |  |
| `index.html` | Keep unchanged | `index.html` |  |
| `scripts/capture.mjs` | Keep unchanged | `scripts/capture.mjs` |  |
| `scripts/genzes-theme.mjs` | Requires further investigation | `scripts/genzes-theme.mjs` | one-time migration; has every install run it? |
| `server/cleanup.js` | Keep unchanged | `server/cleanup.js` |  |
| `server/db.js` | Keep unchanged | `server/db.js` |  |
| `server/index.js` | Split | server/index.js + auth.js + admin-routes.js | startup/public, auth, admin API |
| `server/media-refs.js` | Keep unchanged | `server/media-refs.js` |  |
| `server/thumbs.js` | Keep unchanged | `server/thumbs.js` |  |
| `server/validate.js` | Keep unchanged | `server/validate.js` |  |
| `src/App.css` | Keep unchanged | `src/App.css` |  |
| `src/App.jsx` | Keep unchanged | `src/App.jsx` | optional: replace two gsap calls |
| `src/admin/Admin.css` | Merge | `src/admin/admin.css` | keep current cascade order |
| `src/admin/Admin.jsx` | Keep unchanged | `src/admin/Admin.jsx` |  |
| `src/admin/DraftView.css` | Merge | `src/admin/DraftView.jsx` | one rule; DraftView loads separately from Admin |
| `src/admin/DraftView.jsx` | Keep unchanged | `src/admin/DraftView.jsx` |  |
| `src/admin/Editor.css` | Merge | `src/admin/admin.css` | keep current cascade order |
| `src/admin/Editor.jsx` | Split | src/admin/Editor.jsx + PreviewStage.jsx + EditorPanels.jsx | state, preview, tabs |
| `src/admin/Login.css` | Merge | `src/admin/admin.css` | keep current cascade order |
| `src/admin/Login.jsx` | Keep unchanged | `src/admin/Login.jsx` |  |
| `src/admin/Preview.jsx` | Keep unchanged | `src/admin/Preview.jsx` |  |
| `src/admin/Settings.jsx` | Keep unchanged | `src/admin/Settings.jsx` |  |
| `src/admin/Upload.css` | Merge | `src/admin/admin.css` | keep current cascade order |
| `src/admin/Upload.jsx` | Keep unchanged | `src/admin/Upload.jsx` |  |
| `src/admin/Websites.css` | Merge | `src/admin/admin.css` | keep current cascade order |
| `src/admin/Websites.jsx` | Keep unchanged | `src/admin/Websites.jsx` |  |
| `src/admin/api.js` | Keep unchanged | `src/admin/api.js` |  |
| `src/admin/main.jsx` | Keep unchanged | `src/admin/main.jsx` |  |
| `src/admin/shared.js` | Merge | `src/admin/EditorPanels.jsx` | 2-line helper with one user |
| `src/components/Devices.css` | Keep unchanged | `src/components/Devices.css` |  |
| `src/components/Devices.jsx` | Keep unchanged | `src/components/Devices.jsx` |  |
| `src/components/Dock.css` | Keep unchanged | `src/components/Dock.css` |  |
| `src/components/Dock.jsx` | Keep unchanged | `src/components/Dock.jsx` |  |
| `src/components/ScreenCapture.jsx` | Keep unchanged | `src/components/ScreenCapture.jsx` |  |
| `src/components/Showcase.css` | Keep unchanged | `src/components/Showcase.css` |  |
| `src/components/Showcase.jsx` | Keep unchanged | `src/components/Showcase.jsx` |  |
| `src/components/SocialLinks.css` | Merge | `src/layouts/Welcome.css` | only user is Welcome |
| `src/components/SocialLinks.jsx` | Merge | `src/layouts/Welcome.jsx` | only user is Welcome |
| `src/components/backgrounds/ArcticGlass/ArcticGlass.css` | Merge | `src/themes/motifs.css` | rules already scoped by class |
| `src/components/backgrounds/ArcticGlass/ArcticGlass.jsx` | Merge | `src/themes/ThemeMotif.jsx` | identical except class name |
| `src/components/backgrounds/BackgroundRenderer.jsx` | Move | `src/themes/Background.jsx` | renders motif and WebGL scene |
| `src/components/backgrounds/BlushPorcelain/BlushPorcelain.css` | Merge | `src/themes/motifs.css` | rules already scoped by class |
| `src/components/backgrounds/BlushPorcelain/BlushPorcelain.jsx` | Merge | `src/themes/ThemeMotif.jsx` | identical except class name |
| `src/components/backgrounds/DigitalBlue/DigitalBlue.css` | Merge | `src/themes/motifs.css` | rules already scoped by class |
| `src/components/backgrounds/DigitalBlue/DigitalBlue.jsx` | Merge | `src/themes/ThemeMotif.jsx` | identical except class name |
| `src/components/backgrounds/GraphiteArchitecture/GraphiteArchitecture.css` | Merge | `src/themes/motifs.css` | rules already scoped by class |
| `src/components/backgrounds/GraphiteArchitecture/GraphiteArchitecture.jsx` | Merge | `src/themes/ThemeMotif.jsx` | identical except class name |
| `src/components/backgrounds/LavenderFuture/LavenderFuture.css` | Merge | `src/themes/motifs.css` | rules already scoped by class |
| `src/components/backgrounds/LavenderFuture/LavenderFuture.jsx` | Merge | `src/themes/ThemeMotif.jsx` | identical except class name |
| `src/components/backgrounds/MidnightSilk/MidnightSilk.css` | Merge | `src/themes/motifs.css` | rules already scoped by class |
| `src/components/backgrounds/MidnightSilk/MidnightSilk.jsx` | Merge | `src/themes/ThemeMotif.jsx` | identical except class name |
| `src/components/backgrounds/MidnightTeal/MidnightTeal.css` | Merge | `src/themes/motifs.css` | rules already scoped by class |
| `src/components/backgrounds/MidnightTeal/MidnightTeal.jsx` | Merge | `src/themes/ThemeMotif.jsx` | identical except class name |
| `src/components/backgrounds/OrganicGreen/OrganicGreen.css` | Merge | `src/themes/motifs.css` | rules already scoped by class |
| `src/components/backgrounds/OrganicGreen/OrganicGreen.jsx` | Merge | `src/themes/ThemeMotif.jsx` | identical except class name |
| `src/components/backgrounds/SunsetAmber/SunsetAmber.css` | Merge | `src/themes/motifs.css` | rules already scoped by class |
| `src/components/backgrounds/SunsetAmber/SunsetAmber.jsx` | Merge | `src/themes/ThemeMotif.jsx` | identical except class name |
| `src/components/backgrounds/WarmMinimalism/WarmMinimalism.css` | Merge | `src/themes/motifs.css` | rules already scoped by class |
| `src/components/backgrounds/WarmMinimalism/WarmMinimalism.jsx` | Merge | `src/themes/ThemeMotif.jsx` | identical except class name |
| `src/components/backgrounds/background.css` | Move | `src/themes/background.css` | keep import position |
| `src/components/captures.js` | Keep unchanged | `src/components/captures.js` |  |
| `src/components/sharpen.worker.js` | Keep unchanged | `src/components/sharpen.worker.js` |  |
| `src/components/usePlayback.js` | Keep unchanged | `src/components/usePlayback.js` |  |
| `src/config/backgroundDefaults.js` | Merge | `src/themes/presets.js` | one record per theme |
| `src/config/backgroundRegistry.js` | Merge | `src/themes/presets.js` | one record per theme |
| `src/data/projects.js` | Move | `src/shared/projects.js` | also used by server |
| `src/data/site.js` | Move | `src/shared/site.js` | also used by server |
| `src/details/DetailsPage.jsx` | Keep unchanged | `src/details/DetailsPage.jsx` | drop unused layout/children props |
| `src/details/Guide.jsx` | Keep unchanged | `src/details/Guide.jsx` |  |
| `src/details/Layouts.jsx` | Split | src/details/Layouts.jsx + DetailView.jsx + Enquiry.jsx | shell, layouts, form |
| `src/details/copy.js` | Merge | `src/details/content.js` | no overlapping keys |
| `src/details/data.js` | Merge | `src/details/content.js` | no overlapping keys |
| `src/details/guideData.js` | Merge | `src/details/content.js` | no overlapping keys |
| `src/details/style.css` | Keep unchanged | `src/details/style.css` | clean inside one file |
| `src/information/Depth.css` | Merge | `src/information/information.css` | concatenate in current order |
| `src/information/Editorial.css` | Merge | `src/information/information.css` | concatenate in current order |
| `src/information/Editorial.jsx` | Merge | `src/information/layouts.jsx` | 5 to 14 line component |
| `src/information/Emblem.jsx` | Remove | (none) | never imported |
| `src/information/Finish.css` | Merge | `src/information/information.css` | concatenate in current order |
| `src/information/Glass.css` | Merge | `src/information/information.css` | concatenate in current order |
| `src/information/Glass.jsx` | Merge | `src/information/layouts.jsx` | 5 to 14 line component |
| `src/information/Grid.css` | Merge | `src/information/information.css` | concatenate in current order |
| `src/information/Grid.jsx` | Merge | `src/information/layouts.jsx` | 5 to 14 line component |
| `src/information/Icon.jsx` | Keep unchanged | `src/information/Icon.jsx` |  |
| `src/information/Identity.css` | Merge | `src/information/information.css` | concatenate in current order |
| `src/information/Identity.jsx` | Merge | `src/information/layouts.jsx` | 5 to 14 line component |
| `src/information/Impact.css` | Merge | `src/information/information.css` | concatenate in current order |
| `src/information/Impact.jsx` | Merge | `src/information/layouts.jsx` | 5 to 14 line component |
| `src/information/Information.css` | Merge | `src/information/information.css` | concatenate in current order |
| `src/information/Information.jsx` | Keep unchanged | `src/information/Information.jsx` |  |
| `src/information/Revamp.css` | Merge | `src/information/information.css` | concatenate in current order |
| `src/information/Social.jsx` | Keep unchanged | `src/information/Social.jsx` |  |
| `src/information/settings.js` | Split | src/information/settings.js + src/shared/projects.js + src/themes/presets.js | helpers stay; seed starters and theme tones move out |
| `src/information/useFit.js` | Keep unchanged | `src/information/useFit.js` |  |
| `src/lab/DevicePicker.css` | Requires further investigation | `src/lab/DevicePicker.css` | are the lab tools still needed? |
| `src/lab/DevicePicker.jsx` | Requires further investigation | `src/lab/DevicePicker.jsx` | are the lab tools still needed? |
| `src/lab/Editor.css` | Requires further investigation | `src/lab/Editor.css` | are the lab tools still needed? |
| `src/lab/Editor.jsx` | Requires further investigation | `src/lab/Editor.jsx` | are the lab tools still needed? |
| `src/lab/Lab.jsx` | Requires further investigation | `src/lab/Lab.jsx` | are the lab tools still needed? |
| `src/lab/ThemesOnly.css` | Requires further investigation | `src/lab/ThemesOnly.css` | are the lab tools still needed? |
| `src/lab/ThemesOnly.jsx` | Requires further investigation | `src/lab/ThemesOnly.jsx` | are the lab tools still needed? |
| `src/lab/lab.css` | Requires further investigation | `src/lab/lab.css` | are the lab tools still needed? |
| `src/layouts/Arch.css` | Remove | (none) | no visible effect in tests |
| `src/layouts/Arch.jsx` | Merge | `src/layouts/index.js` | three-line wrapper |
| `src/layouts/Layers.css` | Remove | (none) | no visible effect in tests |
| `src/layouts/Layers.jsx` | Merge | `src/layouts/index.js` | three-line wrapper |
| `src/layouts/Pedestal.css` | Remove | (none) | no visible effect in tests |
| `src/layouts/Pedestal.jsx` | Merge | `src/layouts/index.js` | three-line wrapper |
| `src/layouts/Welcome.css` | Merge | `src/layouts/Welcome.css` | SocialLinks rules go first |
| `src/layouts/Welcome.jsx` | Merge | `src/layouts/Welcome.jsx` | absorbs SocialLinks |
| `src/layouts/index.js` | Keep unchanged | `src/layouts/index.js` | gains the three variant definitions |
| `src/main.jsx` | Keep unchanged | `src/main.jsx` | lab imports depend on your decision |
| `src/showMotion.js` | Keep unchanged | `src/showMotion.js` |  |
| `src/three/Scene.jsx` | Remove | (none) | never imported |
| `src/three/Studio.jsx` | Move | `src/themes/Studio.jsx` | theme-specific numbers move to theme files |
| `src/three/accents.js` | Split | src/themes/helpers.js + src/themes/scenes/t01.js to t10.js | one theme per file |
| `src/three/art.js` | Split | src/themes/helpers.js + scenes/t02.js, t03.js |  |
| `src/three/collection.js` | Split | src/themes/helpers.js + scenes/t06.js, t07.js, t08.js |  |
| `src/three/cut.js` | Merge | `src/themes/scenes/t05.js` | only T05 uses it |
| `src/three/jewels.js` | Merge | `src/themes/effects.js` | both are ambient instanced effects |
| `src/three/particles.js` | Merge | `src/themes/effects.js` | both are ambient instanced effects |
| `tests/browser-v18.mjs` | Keep unchanged | `tests/browser-v18.mjs` |  |
| `tests/validation.test.js` | Keep unchanged | `tests/validation.test.js` |  |
| `themes.html` | Requires further investigation | `themes.html` | belongs to lab themes build |
| `vite.admin.js` | Keep unchanged | `vite.admin.js` |  |
| `vite.config.js` | Keep unchanged | `vite.config.js` |  |
| `vite.themes.js` | Requires further investigation | `vite.themes.js` | belongs to lab themes build |
