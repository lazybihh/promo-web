# Arc Studio V18 — verification

Test environment: Node 24, local MongoDB 7.0.16, Chromium with software rendering. Both the public build and admin build succeeded. The existing V17 code and assets were used as the starting point.

## Passed

- Four Node validation tests: compatibility defaults, new information/behaviour fields, welcome/settings validation and valid media references.
- Browser: signed-in admin and three original seeded websites.
- Welcome live heading, theme and custom colour; draft remains private; Publish changes public welcome data.
- Site branding and SEO metadata, including generated HTML title and description.
- Password update; old password refused; current session remains signed in.
- Information gallery preview/cancel/apply, statistics in Details when the layout is compact, default mobile view, autoplay setting, expansion disabled, and saved draft without changing published settings.
- Upload access: draft-only images refused for anonymous visitors, authenticated image access allowed, published image stays accessible while a draft replaces it, old image becomes private on publishing the replacement, and unpublished media becomes private.
- Welcome and global settings images can become public when referenced by published/saved content.
- Stale website revision is rejected.
- Public dock selection, mobile-width welcome, no captured page errors.
- Initial three card thumbnail files were generated on the actual server.

The final smoke-test run passed. Earlier runs exposed test selector/visibility assumptions, corrected in the test script (including the existing behaviour that long information overflows to Details). The Back button in Settings received an accessible label. The final run used the rebuilt application after that change.

## Not yet verified

- Upgrading a copy of a real existing V17 database (compatibility defaults are implemented and tested at validation level).
- The entire V17 regression matrix, physical phones, Atlas and production HTTPS.
- Thumbnail refresh for every draft revision, and the offline cleanup command on real customer data. The cleanup reference logic has a unit test; use dry-run before applying.
- Long-duration scrolling/performance across all 10 × 5 × 5 combinations.

## Known limits

- Card thumbnails retain the existing single-worker browser capture; it may be slow on a small server.
- Images that are no longer used remain on disk until the documented offline cleanup is run. Already downloaded public images cannot be recalled.
- Captures are screenshots, not interactive copies of the featured websites.
- Long content can be shown in Details when the selected hero has insufficient room.
- The final broad regression and deployment check is V19; no additional product features are required for that pass.
