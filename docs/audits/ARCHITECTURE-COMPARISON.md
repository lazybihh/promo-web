# Architecture Comparison

**Option A, minimal consolidation:** remove dead files and wrappers; merge motifs, information layouts and CSS, social links and detail text. Large files stay.

**Option B, balanced:** Option A plus theme presets, one file per theme, splitting `Editor.jsx`, `details/Layouts.jsx` and `server/index.js`, admin CSS merge, and a `shared/` folder.

**Option C, extensive:** feature folders, a component folder per layout and theme, hooks and service layers, a theme plug-in registry, separate controller and route modules.

| Criteria | Option A | Option B | Option C |
|---|---|---|---|
| Source files | 85 (counted from the plan) | 90 (counted), plus 3 tests | About 140 (estimate) |
| Beginner readability | Better than now | Best | Harder: many indirections |
| Maintainability | Modest gain | Large gain | Large only with a bigger team |
| Future scalability | Low | Good for admin-managed themes and content | Highest, not needed yet |
| Implementation difficulty | Easy to Medium | Medium, Hard for Three.js | Hard |
| Regression risk | Low to Medium (CSS) | Medium | High |
| Debugging simplicity | Better | Best: one obvious file per concern | Longer call chains |

## Recommendation: Option B
Option A has fewer files but keeps the two things that are hardest for you: finding one theme's code, and an editor that does everything. Fewer files is not the goal.

You can also **stop after Option A**. It is the first part of Option B, so nothing is wasted.

Option C would solve problems this project does not have: one developer, one admin, three seeded websites.
