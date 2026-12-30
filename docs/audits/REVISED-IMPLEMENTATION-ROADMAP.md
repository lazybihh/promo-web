# Revised Implementation Roadmap

Nothing starts until you approve it. Do one phase per branch, and undo a phase by reverting its merge. No public design, feature, admin design or database schema changes.

**Standard check:** `node --test tests/*.test.js`, `npm run build:site`, style comparison, a manual look at the changed screens.

| Phase | Work | Difficulty | Risk | Done when |
|---|---|---|---|---|
| 0. Safety net | Start git (the ZIP has no repository), keep `.env` out. Add screenshot and computed-style snapshots, theme fingerprints, API tests | Medium | None to the app | Two runs of each snapshot match |
| 1. Dead code | Delete `Scene.jsx`, `Emblem.jsx`, `.emblem` rules, unused `pearl`, unused `copy.js` text, unused `DetailsPage` props, duplicate `syncScroll` in `validate.js` | Easy | Low | Standard check |
| 2. Format | Formatter only, one commit. Check that the exact-text replacements in `server/index.js` and `vite.config.js` still match | Easy | Low | Standard check |
| 3. Easy merges | Motifs, page wrappers, social links | Easy | Low | Snapshots identical |
| 4. Information panel | Merge components; concatenate CSS in current order; then remove overridden rules | Medium | Medium | Snapshots identical at all sizes |
| 5. Detail pages | `content.js`; split `Layouts.jsx`; clean `style.css` | Medium | Medium | `sites` object identical; lightbox, form, keyboard and swipe checked |
| 6. Theme presets | `presets.js`, move theme folders | Medium | Medium | Every colour value matches; CSS variables identical |
| 7. Three.js | Helpers, then one theme per commit | Hard | Medium to High | Fingerprint and screenshot match for that theme |
| 8. Admin | Split editor; merge admin CSS | Medium | Medium | Undo, redo, upload, preview, publish, conflict message |
| 9. Shared and server | `shared/`, then `auth.js` and `admin-routes.js` with the same middleware order | Medium | Medium | API tests: status codes, CSRF, login limit, media privacy |
| 10. Decisions | Lab tools, `gsap`, one-time script, optional environment-canvas reuse | Easy | Low | Your approval each |

## Notes for risky phases
- **Phase 3:** keep the class names `arch`, `layers`, `pedestal`.
- **Phase 4:** order is Editorial, Glass, Grid, Impact, Identity, Information, Finish, Depth, Revamp.
- **Phase 9:** keep public routes before the sign-in check, and `duplicate` and `delete` before `:action`.

## Stop points
After phase 4 you have most of the simplification with little risk. Phases 7 to 9 can wait until you want to work in those areas.

## Decisions I need from you
1. Do you still use the lab tools (`/#themes`, `/#devices`, `/#information`, and the `gallery`, `devices`, `themes` builds)? Removing them is a functionality change. In my check, removing their imports kept the public CSS order the same.
2. Has every installation run `scripts/genzes-theme.mjs`?
3. Should Arch, Layers and Pedestal ever look different? That would be a design change and a separate task.

The security, performance and missing-feature findings of the previous audit (detail pages for new websites, enquiry delivery, page weight) still stand and are not repeated here.
