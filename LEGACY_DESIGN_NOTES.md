# Arc Studio • Phase 13

Use Node 24 and npm ci, then npm run dev. Open / for the public deck, /#information for the picker or /#themes for the theme gallery. Reload after changing hashes.

## Information picker

Choose a website, background and device pair above the hero. Select a layout below. Edit opens a working panel for the selected site. Preview shows the complete horizontal deck using these browser settings. Layouts returns to the picker.

- Content supports left or right placement, name, tagline, category, description, details, buttons, HTTPS links, features and statistics. Leave the details URL empty to use the popup. Clear a button label to hide it.
- Match Theme follows the banner. Custom saves individual overrides. Switching back to Match Theme temporarily suspends overrides. Reset to Theme deletes them for that site. Use the individual reset arrows for colours. Supplying a gradient end changes the highlighted word in the heading. Some controls depend on the chosen design.
- Social accepts HTTPS links. Add, move, remove or hide them. The starting profiles for GENZES and Webmok come from links in their site code. No official profile was confirmed for Multiclout Jobs.
- Images lets you test a local logo and desktop or mobile captures until reload. The original project assets remain untouched.
- Text, styles and selections are saved in localStorage where allowed. The standalone public build uses project defaults, independent of picker storage. The editor has no account, server or publish function.

## Presets

I01 Editorial Signature uses the site name and an italic tagline. I02 Floating Glass has feature tags. I03 Feature Grid uses labelled icons. I04 Modern Impact leads with the tagline and can highlight a word. I05 Brand Identity includes a 3D medallion or logo, domain and optional statistics. Long content scrolls within the information area. All five can use the same details popup.

Change public defaults in src/data/projects.js and src/information/settings.js. Each information design has a JSX and CSS file in src/information. Information.jsx supplies actions and the shared popup. Editor.jsx handles temporary edits. Replace public/previews images before rebuilding.

- npm run build produces dist/index.html
- npm run devices produces devices/index.html
- npm run gallery produces gallery/index.html

Each HTML build includes the fonts and JPEG previews for offline viewing. Visit Website needs internet. Public slides move horizontally via wheel, arrow keys, swipe and bottom indicators. Vertical scrolling over a screenshot stays inside it. The previews start synced, hold for five seconds and then scroll at 16 CSS pixels per second on the longer track. They pause at the bottom and ease back to the top. Hover or focus pauses both. Reduced motion starts paused. The toolbar provides Duo, Desktop, Mobile, Sync, Pause or Play, and Expand. Changing layouts restarts at the top. Click a screen or use Expand to read at a larger size.

D01 Balanced Duo • D02 Floating Asymmetry • D03 Layered Perspective • D04 Elevated Display • D05 Mobile Focus

## Screenshots

The six JPGs show the opening portions of https://genzes.in/, https://webmok.com/ and https://jobs.multiclout.com/ at desktop and mobile sizes. They are still images. These sites and their branding belong to their respective owners. Confirm approval before public distribution.

Replace files in public/previews with the same names and restart Vite or rebuild. Use tall JPGs at least 1350 pixels wide for desktop and 780 for mobile. Keep the page top at the top of the image. The optional capture script overwrites matching images. For sites you have permission to capture, install Playwright with npm install -D playwright and npx playwright install chromium, then run npm run capture -- genzes webmok multiclout-jobs. Inspect results for popups and missing media before rebuilding.

## V6 information styling

The five information layouts show a small Three.js emblem when no logo is supplied. A local logo replaces the emblem. On devices without WebGL a CSS ornament is used. Pointer movement changes reflections and angle. Reduced motion keeps the emblems still. The public slide transition clears only its own animation properties, preserving the React colour and typography settings. For regression testing use normal motion, wait for slide entry to finish and check the title size and both actions after moving away and back.

## V7 device compositions

Select the third dropdown in the picker to compare all five presets on any site. D01 Balanced Duo uses a larger straight desktop with the phone in front of the right edge. D02 Floating Asymmetry raises the phone on the right. D03 Layered Perspective retains the V6 Webmok arrangement. D04 Elevated Display lifts the desktop over the lower-left phone. D05 Mobile Focus enlarges the portrait screen. Expand either capture to view content behind the overlap.

## V8 information layouts

Use the + button beside social links or Add socials when no profiles are set. Edit > Social is also available. Each site stores its own list. The first four valid, enabled profiles are shown on the hero. Select the count to access all profiles. Website sharing can be disabled independently. Public sharing links open a third-party share page only when clicked. No Multiclout Jobs accounts have been assumed.

All five layouts accept features and statistics. Uncheck either hero option to keep those items in the built-in details panel. The hero adjusts to the available space and moves overflow to View Details. If the details button uses an external address or is omitted, More info appears for overflow. The standalone showcase uses project defaults. Preview inside the picker reflects browser edits.

## Theme-only review

Use npm run themes to build themes-only/themes.html or open /themes.html during development. Choose T01–T10 using the bottom row, left and right arrows, swipe or number keys (0 selects T10). Press H or tap the backdrop to toggle controls.

## Phase 9 backgrounds

T01 Midnight Silk, T04 Arctic Glass and T10 Graphite Architecture replace the earlier designs at the same IDs. Each of the ten presets has its own shapes, accent pieces and 3D particle field. See src/three/Studio.jsx for camera placement and motion, accents.js for additional geometry and particles.js for instanced details. Reduced motion freezes the scene. Without WebGL, a simplified CSS background remains.

The three Arc HTML files in the archive open directly in a modern browser. The picker saves locally and does not publish changes to the separate showcase.

## Phase 10

Blush Porcelain replaces Editorial Rose at T09. Saved preset IDs are unchanged. All ten backgrounds use a smaller particle field plus a second instanced layer of accent pieces. See src/three/jewels.js for their placement and the glass highlight shader. The glass effect approximates refraction with reflections, edge highlights and transparency. The phone layout uses fewer objects.

Open Arc-Themes-V13.html to compare backgrounds. Open Arc-Layout-Picker-V13.html to preview combinations or Arc-Showcase-V13.html to see the default public deck. The three HTML files are standalone builds. Rebuild them after any source edits with npm run themes, npm run devices and npm run build respectively.

## Phase 11

Lavender Future has cut amethyst and ice prisms defined in src/three/cut.js. The Blush Porcelain fan has curved ceramic surfaces, fluting, gilded borders and a stepped base. All presets share a pixel-budgeted canvas with extra edge sampling on standard displays and a higher resolution lighting map. The preview images inside the devices remain the original captures.

Open Arc-Themes-V13.html#T05 or Arc-Themes-V13.html#T09 for the two revised scenes. The number keys 5 and 9 work from the same file.

## Phase 12

The theme-only build is unchanged from V11. All five device compositions now use ScreenCapture.jsx to prepare a display-sized bitmap on image load or resize. Tilted screens get extra samples. Native image rendering remains available if the canvas is unavailable or the image is too large. Scroll and playback use the same DOM viewports. The source captures are unchanged.

Select a device or the expand icon to inspect a screenshot. Use 1:1 to display it at its intrinsic CSS width, scroll to inspect details, and select 1:1 again to fit. Zoom + is separate. Escape closes the viewer. The standalone editor stores choices locally, with temporary image uploads. It does not update the separate public HTML.

## Phase 13

The bottom dock is built from enabled slides ordered by order. The current brand marks use CSS crops of the bundled captures. New entries can pass a logo image URL through the logo property (use an embedded asset for offline playback). Otherwise the first letter is displayed. The narrow phone label Jobs retains the full accessible name.

Use arrows or swipe to move slides. When there are more entries than fit, swipe or drag the dock itself to browse. Select a logo to visit that slide. Press Home or End to jump to an endpoint. Keyboard focus on a device screen reveals the expand hint. Enter or a tap opens the viewer.

Duo, desktop, phone and play/pause are public. The editor retains sync and expand in Duo. Set syncScroll to false on a project to turn off synchronized playback by default. The picker saves per-site sync preferences locally and uses them in Preview. The standalone showcase uses the source defaults.
