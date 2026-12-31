# Progress • Admin redesign

Starting source is Arc-Studio-V19(5).zip. These phases track the new admin only. V20 refactor reports describe earlier work.

| Phase | State | Evidence |
|---|---|---|
| 01 Foundation | Verified (targeted checks; gaps listed in log) | Services, dark shell and login, per-JSX CSS. Live backend tests pass |
| 02 Websites | Pending | — |
| 03 Design | Pending | — |
| 04 Content | Pending | — |
| 05 Details | Pending | — |
| 06 Behaviour | Pending | — |
| 07 Welcome | Pending | — |
| 08 Settings | Pending | — |
| 09 Integration | Pending | — |

## Checkpoint log

Append an entry after each meaningful change and before switching agents. Update the table too. Use In progress, Blocked, Implemented — verification pending, or Verified. Keep the latest working files with the log.

- Date, phase and snapshot identifier
- Completed step and exact paths changed
- Test command or browser journey, environment and result
- Failed or skipped checks and reason
- Next concrete action and any dependency

### 2026-12-31 • Phase 01 • incoming snapshot Arc-Studio-Claude-Ready.zip (no Git)

- Done: frontend services replace `lib/api.js`; `admin.css` split so every admin JSX imports its own stylesheet; dark purple login and horizontal header; loading state before the first auth answer. Exact paths are in ADMIN-HANDOVER.md.
- Baseline (before edits): `npm test` 4/4, `npm run build` pass, `tests/browser-v18.mjs` 6/6. A style and screenshot capture failed on a harness setup error. The owner then stopped baseline work and waived visual parity for the old admin.
- After edits: `npm test` 8/8; `npm run build` and `npm run build:standalone` pass; public CSS bundle byte-identical to the incoming build; `tests/browser-v18.mjs` 6/6, exit 0.
- Targeted live browser checks (real MongoDB 8.0.40, real backend, Chromium, disposable database) at 1366x768, 390px and 320px, on dev and production builds: signed-out load, wrong password, unreachable server, sign in, refresh, navigation, Settings logo upload and save, website and welcome editors, `#preview`, `#draft=` signed in and out, Preview site, failed load and retry, sign out. No page errors or horizontal overflow. The last production-build run included every source change.
- Website actions through the UI (1366px, dev): create, reorder and reload, duplicate, publish, unpublish, delete all pass.
- Mocked only: `tests/services.test.js` (stubbed fetch and XHR).
- Not checked: before/after visual comparison; tablet and wide desktop; Firefox, Safari, real devices; Windows case rename; session expiry while editing; keyboard-only walkthrough and a measured contrast audit.
- Next: Phase 02, Websites.
