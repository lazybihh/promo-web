# Arc Studio V20 — Performance Report

These numbers are measured on this machine from build output and file sizes.

## Measured before and after

| Measure | Before | After |
|---|---|---|
| Public HTML `dist/index.html` | 8,037,195 bytes (built before changes) | 2,319 bytes (gzip 1.23 kB) |
| Public screenshots | Embedded as base64 in HTML | Separate files in `dist/previews` (2,318,789 bytes total) |
| Detail images | Embedded in single HTML | Separate hashed files in `dist/assets` |
| Public `dist` total | 8.0 MB single HTML | 6,201,436 bytes total (HTML 2.3 kB, assets 3,880,328 bytes, previews 2,318,789 bytes) |
| Public JS file | inside single HTML | 890,619 bytes |
| Public CSS file | inside single HTML | 92,020 bytes |
| Admin `dist-admin` total | 3.1 MB Devices chunk alone (audit measurement) | 1,405,184 bytes total |
| Standalone build | 8.0 MB single HTML | 7,939,679 bytes single HTML (images embedded by design) |
| Runtime dependency count | 15 | 14 (`gsap` removed) |
| Lab tools in public bundle | Included | Excluded from normal production build |

## What changed

1. `vite.config.js` now maps screenshots to file paths instead of base64 strings.
2. Normal public build no longer uses single-file output. HTML no longer contains image data.
3. `server/index.js` serves `dist/assets` and `dist/previews` with `express.static`.
4. Hashed files under `/assets/` receive `Cache-Control: public, max-age=31536000, immutable`.
5. Seed screenshots under `/previews/` receive `Cache-Control: public, max-age=86400`.
6. Admin build does not copy `public/` (`publicDir: false`), avoiding a second copy of previews.
7. `src/main.jsx` loads lab tools only when `__LAB__` is true (development, gallery, devices builds).
8. `npm run build:standalone` creates the old single-file offline build with embedded images.
9. Removed `gsap`, used only for two `transform` writes in `App.jsx`. Those now use `track.style.transform`.

## What was not done or measured

- No compression middleware was added to Express.
- Media files remain `private, no-store`. This protects unpublished images but means repeat visits download them again.
- No runtime browser timing was measured (no frame-rate or transition timing claims).
- Total page weight still includes about 6.2 MB of images and fonts across the build. They are now separate, cacheable files instead of one HTML response.
- Standalone build is still large by design.

## How to compare later

1. Run `npm run build:site`.
2. Check `dist/index.html` size and `dist/` total size.
3. Use browser DevTools Network to compare transferred bytes and repeat visits with caching.
4. Compare the same screen on desktop and mobile with reduced motion on and off.
