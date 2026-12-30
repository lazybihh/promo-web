# File Inventory

127 meaningful source files. "Dependencies" and "Used by" were generated from static imports; `bg/` = `components/backgrounds/`; paths omit `src/`. Entry points, CLI tools and test files have no importer. Complexity: L, M, H.

Classes: Essential, Needs simplification, Needs separation, Potentially redundant, Legacy or unused, Generated or build output.

## Root and build

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `admin.html` (2) | Admin HTML shell | Loads admin entry | admin/main.jsx | entry, script or route | L | Essential: Keep |
| `index.html` (22) | Public HTML shell | Inline intro animation, root element | main.jsx | entry, script or route | M | Essential: Keep as is |
| `themes.html` (2) | Theme-only build shell | Loads ThemesOnly | lab/ThemesOnly.jsx | entry, script or route | L | Potentially redundant: Confirm the themes build is used |
| `vite.admin.js` (4) | Admin build | Separate output | vite.config.js | entry, script or route | L | Essential: Keep |
| `vite.config.js` (21) | Public build | Inlines screenshots, single file, intro first | node:fs, vite, vite-plugin-singlefile | vite.admin.js | M | Needs simplification: Stop inlining for server builds |
| `vite.themes.js` (4) | Theme gallery build | Single-file themes page | vite, vite-plugin-singlefile | entry, script or route | L | Potentially redundant: Confirm use |

## server

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `server/cleanup.js` (28) | Manual cleanup CLI | Removes old unreferenced media, dry run default | mongoose, node:fs, node:path, server/db.js, server/media-refs.js | entry, script or route | L | Essential: Keep (documented in SERVER.md) |
| `server/db.js` (37) | Models and seeding | 5 models + seed marker; seed() creates admin, content, fills old records | mongoose, bcryptjs, data/projects.js, server/validate.js | scripts/genzes-theme.mjs, server/cleanup.js, server/index.js, server/thumbs.js | M | Needs separation: Separate seed from models |
| `server/index.js` (200) | API and web server | Auth, CSRF, uploads, CRUD, publish, HTML injection, media guard, startup | node:crypto, node:fs, node:path, multer, sharp, express, mongoose, bcryptjs, server/db.js, server/validate.js, server/thumbs.js, server/media-refs.js | entry, script or route | H | Needs separation: Split by concern |
| `server/media-refs.js` (10) | Image references | Name validation, reference queries | none | server/cleanup.js, server/index.js, tests/validation.test.js | L | Essential: Keep |
| `server/thumbs.js` (39) | Card thumbnails | Queue, headless Chromium, renderer token | node:crypto, node:fs, node:path, playwright, sharp, server/db.js, data/site.js | server/index.js | M | Essential: Keep |
| `server/validate.js` (53) | Input whitelist | clean, cleanWelcome, cleanSettings, defaults | none | server/db.js, server/index.js, tests/validation.test.js | M | Essential: Keep; share defaults |

## scripts

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `scripts/capture.mjs` (18) | Screenshot capture | Captures seed sites into public/previews | playwright, data/projects.js | entry, script or route | L | Essential: Keep as tool |
| `scripts/genzes-theme.mjs` (25) | One-time migration | GENZES T05 to T10 | mongoose, server/db.js | entry, script or route | L | Legacy or unused: Retire after confirming it ran |

## tests

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `tests/browser-v18.mjs` (130) | End-to-end script | 6 browser check groups; destructive to its database | playwright, node:assert, sharp | entry, script or route | M | Essential: Keep; split later |
| `tests/validation.test.js` (27) | Unit tests | 4 validation and media tests | node:test, node:assert, server/validate.js, server/media-refs.js | entry, script or route | L | Essential: Extend |

## src (entry and motion)

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `src/App.css` (24) | Global and deck styles | Base, track, slide | none | App.jsx, admin/Preview.jsx, admin/main.jsx | M | Essential: Review with layouts |
| `src/App.jsx` (118) | Public deck | Slide list, go(), wheel/key/touch, details overlay | details/DetailsPage.jsx, details/copy.js, components/Dock.jsx, react, gsap, showMotion.js, data/projects.js, data/site.js, config/backgroundDefaults.js, layouts/index.js, App.css | lab/DevicePicker.jsx, lab/Lab.jsx, main.jsx | H | Needs separation: Extract input handling |
| `src/main.jsx` (34) | Public entry | Mode switch, intro dismissal | lab/Lab.jsx, react-dom, @fontsource/dm-sans, @fontsource/bodoni-moda, App.jsx, lab/DevicePicker.jsx | index.html | L | Needs simplification: Exclude lab from production |
| `src/showMotion.js` (72) | Motion | useSceneCache (preload), transition() | react | App.jsx | M | Essential: Do not change behaviour |

## src/admin

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `src/admin/Admin.css` (24) | Admin styles | Shell, buttons; unused .avatar | none | admin/Admin.jsx | L | Needs simplification: Remove unused rule |
| `src/admin/Admin.jsx` (37) | Admin shell | Session, navigation, loading, thumbnail polling | react, admin/Login.jsx, admin/api.js, lucide-react, admin/Websites.jsx, admin/Editor.jsx, admin/Settings.jsx, admin/Admin.css | admin/main.jsx | M | Essential: Keep |
| `src/admin/DraftView.css` (2) | Draft frame style | One rule | none | admin/DraftView.jsx | L | Potentially redundant: Merge into Admin.css |
| `src/admin/DraftView.jsx` (26) | Full-screen draft | Builds message from API | react, data/site.js, admin/api.js, admin/DraftView.css | admin/main.jsx | L | Essential: Keep |
| `src/admin/Editor.css` (37) | Editor styles | Stage, tabs, gallery; also used by Settings | none | admin/Editor.jsx, admin/Settings.jsx | M | Essential: Keep |
| `src/admin/Editor.jsx` (192) | Website and welcome editor | History, uploads, save/publish, preview frame and sizing, galleries, colours, 6 tabs | react, lucide-react, config/backgroundRegistry.js, config/backgroundDefaults.js, information/settings.js, components/Devices.jsx, components/Devices.css, admin/shared.js, admin/api.js, admin/Upload.jsx, data/site.js, components/captures.js, admin/Editor.css | admin/Admin.jsx | H | Needs separation: Phase 8 |
| `src/admin/Login.css` (5) | Login styles | Form | none | admin/Login.jsx | L | Essential: Keep |
| `src/admin/Login.jsx` (20) | Sign-in form | Calls login | react, admin/api.js, admin/Login.css | admin/Admin.jsx | L | Essential: Keep |
| `src/admin/Preview.jsx` (45) | Iframe renderer | postMessage, rAF pause patch, scroll restore | react, bg/BackgroundRenderer.jsx, data/site.js, config/backgroundDefaults.js, layouts/index.js, components/Dock.jsx, App.css | admin/main.jsx | M | Needs simplification: Match public details |
| `src/admin/Settings.jsx` (61) | Settings screen | Branding, SEO, password | react, admin/api.js, admin/Upload.jsx, admin/Editor.css | admin/Admin.jsx | M | Essential: Keep |
| `src/admin/Upload.css` (5) | Upload styles | Drop zone | none | admin/Upload.jsx | L | Essential: Keep |
| `src/admin/Upload.jsx` (36) | Image picker | Drag/drop, checks, size warnings | react, admin/Upload.css | admin/Editor.jsx, admin/Settings.jsx | M | Essential: Keep |
| `src/admin/Websites.css` (14) | List styles | Cards | none | admin/Websites.jsx | L | Essential: Keep |
| `src/admin/Websites.jsx` (57) | Website list | Filter, add, drag reorder, card actions | react, lucide-react, config/backgroundRegistry.js, admin/api.js, admin/Websites.css | admin/Admin.jsx | M | Essential: Minor cleanup |
| `src/admin/api.js` (17) | API client | api() and upload() | none | admin/Admin.jsx, admin/DraftView.jsx, admin/Editor.jsx, admin/Login.jsx, admin/Settings.jsx, admin/Websites.jsx | L | Essential: Keep |
| `src/admin/main.jsx` (9) | Admin entry | Lazy loads Admin, Preview or DraftView by hash | react, react-dom, @fontsource/dm-sans, @fontsource/bodoni-moda, App.css, admin/Preview.jsx, admin/DraftView.jsx, admin/Admin.jsx | admin.html | L | Essential: Keep |
| `src/admin/shared.js` (3) | Gallery thumb lookup | import.meta.glob of thumbs | none | admin/Editor.jsx | L | Needs simplification: Rename descriptively |

## src/components

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `src/components/Devices.css` (125) | 5 device layouts | D01-D05, viewer, controls | none | admin/Editor.jsx, components/Devices.jsx | H | Essential: Preserve rules |
| `src/components/Devices.jsx` (117) | Device frames | Viewer dialog, controls, focus, playback, lab controls | components/ScreenCapture.jsx, components/usePlayback.js, react, react-dom, components/Devices.css, components/captures.js | admin/Editor.jsx, components/Showcase.jsx, lab/DevicePicker.jsx | H | Needs separation: Extract viewer |
| `src/components/Dock.css` (68) | Dock styles | Rail, marker | none | components/Dock.jsx | M | Essential: Keep |
| `src/components/Dock.jsx` (71) | Bottom navigation | Marks, drag, arrows; crops hardcoded for seed sites | react, components/captures.js, components/Dock.css | App.jsx, admin/Preview.jsx | M | Needs simplification: Keep design; isolate seed crops |
| `src/components/ScreenCapture.jsx` (76) | Sharp screenshots | Worker lifecycle and limits | react, components/sharpen.worker.js | components/Devices.jsx | M | Essential: Keep |
| `src/components/Showcase.css` (75) | Slide grid and mobile flow | Columns, information overrides, portrait scrolling | none | components/Showcase.jsx | H | Needs separation: Phase 10 |
| `src/components/Showcase.jsx` (14) | Website slide | Background + Information + Devices | bg/BackgroundRenderer.jsx, information/Information.jsx, components/Devices.jsx, components/Showcase.css | layouts/Arch.jsx, layouts/Layers.jsx, layouts/Pedestal.jsx | L | Essential: Becomes WebsiteSlide |
| `src/components/SocialLinks.css` (7) | Its styles | Pills | none | components/SocialLinks.jsx | L | Essential: Keep |
| `src/components/SocialLinks.jsx` (13) | Welcome social links | validSocial filter | components/SocialLinks.css | layouts/Welcome.jsx | L | Potentially redundant: Merge with information/Social |
| `src/components/backgrounds/BackgroundRenderer.jsx` (13) | Theme composer | CSS variables, motif, Studio | config/backgroundRegistry.js, config/backgroundDefaults.js, three/Studio.jsx, bg/background.css | admin/Preview.jsx, components/Showcase.jsx, details/DetailsPage.jsx, lab/Lab.jsx, lab/ThemesOnly.jsx, layouts/Welcome.jsx | L | Essential: Keep |
| `src/components/backgrounds/background.css` (38) | Backdrop styles | Gradients, per-theme overrides, fallback | none | bg/BackgroundRenderer.jsx | M | Essential: Keep values |
| `src/components/captures.js` (2) | Inlined screenshot map | Build-time constant | none | admin/Editor.jsx, components/Devices.jsx, components/Dock.jsx | L | Needs simplification: Phase 5 |
| `src/components/sharpen.worker.js` (28) | Sharpen filter | One pass after resize | none | components/ScreenCapture.jsx | L | Essential: Keep |
| `src/components/usePlayback.js` (75) | Auto-scroll | Sync, pause on interaction, rewind | react | components/Devices.jsx | M | Essential: Do not change |

## src/config

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `src/config/backgroundDefaults.js` (28) | Theme presets | Colours, button pairs, withTheme() | none | App.jsx, admin/Editor.jsx, admin/Preview.jsx, bg/BackgroundRenderer.jsx, details/DetailsPage.jsx, lab/DevicePicker.jsx, lab/Lab.jsx, lab/ThemesOnly.jsx | M | Needs simplification: Phase 6 |
| `src/config/backgroundRegistry.js` (23) | Theme registry | Names, motif components; unused labels | bg/GraphiteArchitecture/GraphiteArchitecture.jsx, bg/BlushPorcelain/BlushPorcelain.jsx, bg/SunsetAmber/SunsetAmber.jsx, bg/MidnightTeal/MidnightTeal.jsx, bg/OrganicGreen/OrganicGreen.jsx, bg/LavenderFuture/LavenderFuture.jsx, bg/ArcticGlass/ArcticGlass.jsx, bg/MidnightSilk/MidnightSilk.jsx, bg/WarmMinimalism/WarmMinimalism.jsx, bg/DigitalBlue/DigitalBlue.jsx | admin/Editor.jsx, admin/Websites.jsx, bg/BackgroundRenderer.jsx, lab/DevicePicker.jsx, lab/Lab.jsx, lab/ThemesOnly.jsx | L | Needs simplification: Phase 6 |

## src/data

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `src/data/projects.js` (24) | Seed and fallback websites | 3 sites + welcome; used by server and client | information/settings.js | scripts/capture.mjs, server/db.js, App.jsx, data/site.js, details/data.js, lab/DevicePicker.jsx, lab/Lab.jsx | M | Needs separation: Move to shared/ |
| `src/data/site.js` (7) | Slide adapter | toSlide, welcomeSlide | data/projects.js | server/thumbs.js, App.jsx, admin/DraftView.jsx, admin/Editor.jsx, admin/Preview.jsx | L | Essential: Move to shared/ |

## src/information

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `src/information/Depth.css` (58) | 3D-look overrides | Third layer; includes dead emblem rules | none | information/Information.jsx | M | Needs simplification: Phases 1 and 10 |
| `src/information/Editorial.css` (5) | I01 styles | Specific rules | none | information/Editorial.jsx | L | Essential: Keep |
| `src/information/Editorial.jsx` (6) | I01 layout | Arranges parts | information/Editorial.css | information/Information.jsx | L | Essential: Combine the five layouts |
| `src/information/Emblem.jsx` (105) | 3D emblem | Unused renderer | react, three | none | M | Legacy or unused: Delete (Phase 1) |
| `src/information/Finish.css` (69) | Hierarchy overrides | Second style layer | none | information/Information.jsx | H | Needs simplification: Phase 10 |
| `src/information/Glass.css` (6) | I02 styles | Specific rules | none | information/Glass.jsx | L | Essential: Keep |
| `src/information/Glass.jsx` (5) | I02 layout | Arranges parts | information/Glass.css | information/Information.jsx | L | Essential: Combine |
| `src/information/Grid.css` (5) | I03 styles | Specific rules | none | information/Grid.jsx | L | Essential: Keep |
| `src/information/Grid.jsx` (5) | I03 layout | Arranges parts | information/Grid.css | information/Information.jsx | L | Essential: Combine |
| `src/information/Icon.jsx` (20) | Icon set | SVG paths by name | none | details/Guide.jsx, details/Layouts.jsx, information/Information.jsx, information/Social.jsx | L | Essential: Move to shared/ |
| `src/information/Identity.css` (5) | I05 styles | Specific rules | none | information/Identity.jsx | L | Essential: Keep |
| `src/information/Identity.jsx` (11) | I05 layout | Arranges parts | information/Identity.css | information/Information.jsx | L | Essential: Combine |
| `src/information/Impact.css` (6) | I04 styles | Specific rules | none | information/Impact.jsx | L | Essential: Keep |
| `src/information/Impact.jsx` (6) | I04 layout | Arranges parts | information/Impact.css | information/Information.jsx | L | Essential: Combine |
| `src/information/Information.css` (76) | Base panel styles | Shared by I01-I05 | none | information/Information.jsx | H | Needs simplification: Phase 10 |
| `src/information/Information.jsx` (77) | Information panel | Parts, dialog, share, logo fallback | information/useFit.js, information/Social.jsx, react, react-dom, information/settings.js, information/Icon.jsx, information/Editorial.jsx, information/Glass.jsx, information/Grid.jsx, information/Impact.jsx, information/Identity.jsx, information/Information.css, information/Finish.css, details/img/logo-genzes.png, details/img/logo-webmok.png, details/img/logo-multiclout-jobs.png, information/Depth.css, information/Revamp.css, @fontsource/dm-sans, @fontsource/bodoni-moda | components/Showcase.jsx | H | Needs separation: Separate dialog |
| `src/information/Revamp.css` (114) | Composition overrides | Fourth layer | none | information/Information.jsx | H | Needs simplification: Phase 10 |
| `src/information/Social.jsx` (33) | Socials and share | Icon links, share sheet | information/Icon.jsx, react | information/Information.jsx | L | Essential: Keep |
| `src/information/settings.js` (37) | Info metadata and styling | names, seed starters, tones, styling(), safe() | none | admin/Editor.jsx, data/projects.js, details/DetailsPage.jsx, details/Guide.jsx, details/Layouts.jsx, information/Information.jsx, lab/DevicePicker.jsx, lab/Editor.jsx, layouts/Welcome.jsx | M | Needs separation: Split; remove unsaved keys |
| `src/information/useFit.js` (34) | Text fitting | Measures and steps down density | react | information/Information.jsx | M | Needs simplification: Run only on content change |

## src/three

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `src/three/Scene.jsx` (127) | Previous renderer | Unused | react, three | none | H | Legacy or unused: Delete (Phase 1) |
| `src/three/Studio.jsx` (145) | Theme scene runtime | Renderer, lights, environment, sizing, 30fps loop, disposal; mount/draw/size/move | three/jewels.js, react, three, three/art.js, three/accents.js, three/particles.js | bg/BackgroundRenderer.jsx | H | Needs simplification: Extract sizing table |
| `src/three/accents.js` (225) | Theme geometry and motion | arrange() with helpers put/line/foil/bead/tile and a block per theme | three/cut.js, three | three/Studio.jsx | H | Needs separation: Split by theme, no rewrite |
| `src/three/art.js` (44) | Base groups | buildArt(); T02, T03 geometry | three/collection.js, three | three/Studio.jsx | M | Essential: Keep |
| `src/three/collection.js` (60) | Theme geometry | T06-T08 | three | three/art.js | M | Essential: Keep |
| `src/three/cut.js` (46) | Faceted crystal | prism() and shader | three | three/accents.js | M | Essential: Keep |
| `src/three/jewels.js` (53) | Floating jewels | jewels(), finish() edge shader | three | three/Studio.jsx | M | Essential: Keep |
| `src/three/particles.js` (29) | Dust | Seeded instanced particles | three | three/Studio.jsx | L | Essential: Keep |

## src/layouts

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `src/layouts/Arch.css` (2) | Variant CSS | One grid rule, largely overridden | none | layouts/Arch.jsx | L | Potentially redundant: Verify visually |
| `src/layouts/Arch.jsx` (4) | Variant wrapper | Passes variant=arch | components/Showcase.jsx, layouts/Arch.css | layouts/index.js | L | Potentially redundant: Merge wrappers |
| `src/layouts/Layers.css` (4) | Variant CSS | Grid rules, largely overridden | none | layouts/Layers.jsx | L | Potentially redundant: Verify visually |
| `src/layouts/Layers.jsx` (4) | Variant wrapper | variant=layers | components/Showcase.jsx, layouts/Layers.css | layouts/index.js | L | Potentially redundant: Merge wrappers |
| `src/layouts/Pedestal.css` (3) | Variant CSS | Extra bottom padding, portrait rule | none | layouts/Pedestal.jsx | L | Potentially redundant: Verify visually |
| `src/layouts/Pedestal.jsx` (4) | Variant wrapper | variant=pedestal | components/Showcase.jsx, layouts/Pedestal.css | layouts/index.js | L | Potentially redundant: Merge wrappers |
| `src/layouts/Welcome.css` (24) | Welcome styles | Layout | none | layouts/Welcome.jsx | M | Essential: Keep |
| `src/layouts/Welcome.jsx` (19) | Welcome slide | Brand, copy, explore, socials | components/SocialLinks.jsx, bg/BackgroundRenderer.jsx, layouts/Welcome.css, information/settings.js | layouts/index.js | L | Essential: Keep |
| `src/layouts/index.js` (7) | Layout map | welcome, arch, layers, pedestal | layouts/Welcome.jsx, layouts/Arch.jsx, layouts/Layers.jsx, layouts/Pedestal.jsx | App.jsx, admin/Preview.jsx, lab/DevicePicker.jsx | L | Essential: Keep the keys |

## src/details

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `src/details/DetailsPage.jsx` (50) | Detail overlay | Dialog, contrast adjustment, profile merge | react, bg/BackgroundRenderer.jsx, information/settings.js, details/copy.js, config/backgroundDefaults.js, details/data.js, details/Layouts.jsx, details/style.css | App.jsx | M | Needs simplification: Phase 9 / B6 |
| `src/details/Guide.jsx` (163) | Detail sections | Benefits, Paths, Evidence, FeaturePanel, FeatureScene | react, information/Icon.jsx, information/settings.js | details/Layouts.jsx | M | Essential: Keep |
| `src/details/Layouts.jsx` (520) | 3 detail layouts | Shot, Lightbox, Enquiry, Heading, Gallery, Showcase, Explorer, Editorial, Detail | details/Guide.jsx, react, information/settings.js, information/Icon.jsx | details/DetailsPage.jsx | H | Needs separation: Phase 9 |
| `src/details/copy.js` (180) | Layout choice and copy | only guides keys and layout are read; the rest is unused | none | App.jsx, details/DetailsPage.jsx | M | Needs simplification: Reduce to layout numbers |
| `src/details/data.js` (130) | Static profiles | Builds 3 profiles and images | details/guideData.js, data/projects.js | details/DetailsPage.jsx | M | Needs separation: Merge static data |
| `src/details/guideData.js` (343) | Static guide content | about, benefits, paths, tour | none | details/data.js | M | Needs simplification: Merge; later database |
| `src/details/style.css` (1715) | Detail styles | All three layouts, lightbox, enquiry, appended fixes | none | details/DetailsPage.jsx | H | Needs separation: Phase 9 |

## src/lab

| File path (lines) | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `src/lab/DevicePicker.css` (79) | Picker styles | Workbench | none | lab/DevicePicker.jsx | M | Potentially redundant: With picker |
| `src/lab/DevicePicker.jsx` (86) | Layout picker tool | /#devices, /#information, local storage | lab/Editor.jsx, information/settings.js, App.jsx, react, config/backgroundRegistry.js, config/backgroundDefaults.js, data/projects.js, layouts/index.js, components/Devices.jsx, lab/DevicePicker.css | main.jsx | M | Potentially redundant: Development only |
| `src/lab/Editor.css` (24) | Prototype editor styles | Panel | none | lab/Editor.jsx | L | Potentially redundant: With editor |
| `src/lab/Editor.jsx` (109) | Prototype content editor | Fields, lists, colours mostly unsupported by server | information/settings.js, lab/Editor.css | lab/DevicePicker.jsx | H | Legacy or unused: Retire with picker if unused |
| `src/lab/Lab.jsx` (58) | Theme gallery tool | /#themes | react, config/backgroundDefaults.js, config/backgroundRegistry.js, data/projects.js, bg/BackgroundRenderer.jsx, App.jsx, lab/lab.css | main.jsx | M | Potentially redundant: Development only |
| `src/lab/ThemesOnly.css` (19) | Theme review styles | Controls | none | lab/ThemesOnly.jsx | L | Potentially redundant: With ThemesOnly |
| `src/lab/ThemesOnly.jsx` (50) | Standalone theme review | themes build | react, react-dom, @fontsource/dm-sans, config/backgroundRegistry.js, config/backgroundDefaults.js, bg/BackgroundRenderer.jsx, lab/ThemesOnly.css | themes.html | L | Potentially redundant: Confirm use |
| `src/lab/lab.css` (28) | Gallery styles | Includes an unused selector | none | lab/Lab.jsx | L | Potentially redundant: With Lab |

## Theme motifs (20 files)

| File path | Purpose | Main responsibilities | Dependencies | Used by | Cx | Class: recommendation |
|---|---|---|---|---|---|---|
| `src/components/backgrounds/ArcticGlass/ArcticGlass.jsx` | ArcticGlass motif | Renders 12 decorative elements | ArcticGlass.css | config/backgroundRegistry.js | L | Potentially redundant: one shared component |
| `src/components/backgrounds/ArcticGlass/ArcticGlass.css` | ArcticGlass motif | CSS shapes for this theme | none | ArcticGlass.jsx | L | Essential: keep rules, may combine |
| `src/components/backgrounds/BlushPorcelain/BlushPorcelain.jsx` | BlushPorcelain motif | Renders 12 decorative elements | BlushPorcelain.css | config/backgroundRegistry.js | L | Potentially redundant: one shared component |
| `src/components/backgrounds/BlushPorcelain/BlushPorcelain.css` | BlushPorcelain motif | CSS shapes for this theme | none | BlushPorcelain.jsx | L | Essential: keep rules, may combine |
| `src/components/backgrounds/DigitalBlue/DigitalBlue.jsx` | DigitalBlue motif | Renders 12 decorative elements | DigitalBlue.css | config/backgroundRegistry.js | L | Potentially redundant: one shared component |
| `src/components/backgrounds/DigitalBlue/DigitalBlue.css` | DigitalBlue motif | CSS shapes for this theme | none | DigitalBlue.jsx | L | Essential: keep rules, may combine |
| `src/components/backgrounds/GraphiteArchitecture/GraphiteArchitecture.jsx` | GraphiteArchitecture motif | Renders 12 decorative elements | GraphiteArchitecture.css | config/backgroundRegistry.js | L | Potentially redundant: one shared component |
| `src/components/backgrounds/GraphiteArchitecture/GraphiteArchitecture.css` | GraphiteArchitecture motif | CSS shapes for this theme | none | GraphiteArchitecture.jsx | L | Essential: keep rules, may combine |
| `src/components/backgrounds/LavenderFuture/LavenderFuture.jsx` | LavenderFuture motif | Renders 12 decorative elements | LavenderFuture.css | config/backgroundRegistry.js | L | Potentially redundant: one shared component |
| `src/components/backgrounds/LavenderFuture/LavenderFuture.css` | LavenderFuture motif | CSS shapes for this theme | none | LavenderFuture.jsx | L | Essential: keep rules, may combine |
| `src/components/backgrounds/MidnightSilk/MidnightSilk.jsx` | MidnightSilk motif | Renders 12 decorative elements | MidnightSilk.css | config/backgroundRegistry.js | L | Potentially redundant: one shared component |
| `src/components/backgrounds/MidnightSilk/MidnightSilk.css` | MidnightSilk motif | CSS shapes for this theme | none | MidnightSilk.jsx | L | Essential: keep rules, may combine |
| `src/components/backgrounds/MidnightTeal/MidnightTeal.jsx` | MidnightTeal motif | Renders 12 decorative elements | MidnightTeal.css | config/backgroundRegistry.js | L | Potentially redundant: one shared component |
| `src/components/backgrounds/MidnightTeal/MidnightTeal.css` | MidnightTeal motif | CSS shapes for this theme | none | MidnightTeal.jsx | L | Essential: keep rules, may combine |
| `src/components/backgrounds/OrganicGreen/OrganicGreen.jsx` | OrganicGreen motif | Renders 12 decorative elements | OrganicGreen.css | config/backgroundRegistry.js | L | Potentially redundant: one shared component |
| `src/components/backgrounds/OrganicGreen/OrganicGreen.css` | OrganicGreen motif | CSS shapes for this theme | none | OrganicGreen.jsx | L | Essential: keep rules, may combine |
| `src/components/backgrounds/SunsetAmber/SunsetAmber.jsx` | SunsetAmber motif | Renders 12 decorative elements | SunsetAmber.css | config/backgroundRegistry.js | L | Potentially redundant: one shared component |
| `src/components/backgrounds/SunsetAmber/SunsetAmber.css` | SunsetAmber motif | CSS shapes for this theme | none | SunsetAmber.jsx | L | Essential: keep rules, may combine |
| `src/components/backgrounds/WarmMinimalism/WarmMinimalism.jsx` | WarmMinimalism motif | Renders 12 decorative elements | WarmMinimalism.css | config/backgroundRegistry.js | L | Potentially redundant: one shared component |
| `src/components/backgrounds/WarmMinimalism/WarmMinimalism.css` | WarmMinimalism motif | CSS shapes for this theme | none | WarmMinimalism.jsx | L | Essential: keep rules, may combine |

## Assets, output and documents

| Path | Class | Notes |
|---|---|---|
| `public/previews/` (6 JPEG, 2.3 MB) | Essential | Seed screenshots; keep paths, the database refers to them |
| `src/details/img/` (12) | Essential | Detail screenshots and logos |
| `src/admin/thumbs/` (15) | Essential | Static gallery images; no generator script, so they can go stale |
| `dist/`, `dist-admin/` | Generated or build output | A fresh build reproduces the public file exactly |
| `data/thumbs/` (3), `data/media/` (empty) | Generated (runtime data) | Back up `data/`; uploads are not in this archive |
| `licenses/` (5) | Essential | Font and library licences |
| `package.json`, `package-lock.json`, `.gitignore`, `.env.example` | Essential | Configuration |
| `.env` | Essential locally | Secrets: keep out of shared archives |
| `README.md`, `SERVER.md`, `TEST_REPORT.md` | Essential | Current documentation |
| `V17_TEST_REPORT.md`, `V18_TEST_REPORT.md`, `LEGACY_DESIGN_NOTES.md` | Legacy | History; could move to `docs/history/` |
