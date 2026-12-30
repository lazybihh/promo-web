# Arc Studio V17 test report
Browser tests in Chromium against a local MongoDB, on a single-core machine. No application code changed after the passing runs below.

## Passed
- Gallery and preview regression (16 checks): pause, scroll kept on theme change, reset position, preview modal, next, current/candidate, cancel, phone and tablet sizes, undo, redo, pinned compact preview, collapse, no page errors.
- Access: anonymous list, upload and thumbnail requests refused.
- Header Preview opens the public site; a card's Preview shows that draft.
- New fourth website: appears in the editor; logo, favicon and screenshots preview before saving; low resolution warning; remove and undo; draft stays private; publish adds it to the dock.
- A published image is kept when the draft replaces it; leaving without saving changes nothing.
- A card thumbnail was generated.
- Move buttons and drag reorder the public dock; duplicate, filter, unpublish and delete work.
- The three original websites were unchanged.
- A file that is not an image is rejected in the browser and by the server.

The non-image check failed in the full website run because the test did not wait for the message. It passed in a later run with the wait added; that later run did not finish.

## Not tested
- A thumbnail updating after a draft is edited and saved.
- Upgrading an existing V16 database. Back it up before starting V17.
- MongoDB Atlas, a real phone, or the admin at phone width in this version.

## Known limits
- Thumbnail capture is CPU heavy (about 16 s each on one core) and slows the server while it runs.
- Deleted or replaced images stay on disk.
- Uploaded images are reachable by anyone who has their long random-looking address, including draft images.
- The welcome text still says "three websites". Welcome Page and Settings are not built.
