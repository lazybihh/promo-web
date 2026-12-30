# Arc Studio V19 — final test report (29 December 2026)

Environment: Ubuntu 24.04, Node 22.22, local MongoDB 9.0.9, headless Chromium 158. V18 was previously tested on Node 24 with MongoDB 7.0.16.

## Fixed in V19
| Problem | Fix | Retest |
|---|---|---|
| The V18 archive had no `src/data/` folder, so it could not be built or started. The `.gitignore` entry `data` matched it. | Folder restored from the owner's corrected archive; `.gitignore` now ignores only top-level `/data/`. | Build, start and browser tests pass. |
| Behind a reverse proxy, all visitors shared one login limit, so anyone could lock the admin out. | Opt-in `TRUST_PROXY=1`. | With it, another address can still try to sign in while the attacker is blocked. |

No other application code changed.

## Passed
- Validation tests (4) and both production builds. `npm ci` reported no known vulnerabilities.
- V18 browser test (6 groups): sign-in, welcome editor, branding/SEO, password change, information and behaviour settings, private/public images, stale-revision guard, public dock.
- Access: anonymous requests refused; CSRF header and origin checks; cookie flags; tampered cookie; sign-out ends all sessions; login rate limit.
- Uploads: text, SVG, truncated and over-10 MB files rejected.
- Websites: add, save draft, publish, duplicate, reorder, delete; invalid name and URL refused; thumbnails generate and refresh after a draft edit.
- Publishing states: site without screenshots, uploaded screenshots on the public page, all sites unpublished.
- Image cleanup: recent files kept, dry run, apply.
- Simulated V17 upgrade: password, edits, revisions and unpublished state kept; an older V16-style record filled in; Welcome and Settings created; each site opens and saves.
- Layout: 25 device/information combinations on the three sites plus 10 themes, at 1440×900, 768×1024, 390×844, 360×640 and 844×390 (425 renders, WebGL off, motion reduced). No page errors, clipped devices, sideways overflow or hidden Visit button.
- Phone width (390 px): public pages, sign-in, website list, editor tabs and Settings have no sideways scrolling; screenshots inspected.

## Not tested
- A real V17 database (the upgrade test used records built to match it). Back up before upgrading.
- Physical phones, Safari, Firefox, MongoDB Atlas, a real HTTPS server.
- `npx playwright install` itself (download blocked here); thumbnails were tested with another Chromium set through `CHROMIUM_PATH`.
- Long-running performance, and 3D background animation on real graphics hardware.

## Known limitations
- On phones the editor's live preview stays pinned and takes about half the screen. Use **Collapse** for more room. Desktop is better for editing.
- A failed thumbnail is not retried until that website's draft is saved again.
- After upgrading from V17, saving an unchanged draft can show "Published, with draft changes" until you publish.
- Thumbnail capture uses a lot of CPU on small servers.
- Unused images stay on disk until you run the cleanup command. Downloaded public images cannot be recalled.
- Login limits reset when the server restarts and are per server process.
- Website previews are static screenshots, not live sites.
