# CSS Simplification

## Current state (measured)
| Item | Value |
|---|---|
| CSS files | 40, 2,649 lines, 118 KB |
| Declarations in the public bundle (longhand, as the browser counts them) | 8,040 |
| Of these, replaced later by the same selector in the same media query | 218 (includes 25 in lab CSS) |
| Selectors defined in 2 or more public files | 47 |
| Different media conditions in the public bundle | 52 |

## Which files control which component
| Component | Files | Note |
|---|---|---|
| Information panel | 5 layout files, `Information`, `Finish`, `Depth`, `Revamp`, plus rules in `Showcase.css` | Main source of confusion |
| Page grid `.show` | `Showcase.css`, `Dock.css`, 3 wrapper files | Wrapper rules have no visible effect |
| Welcome | `Welcome.css`, `App.css` | Small; leave it |
| Devices | `Devices.css`, `Showcase.css` (phone portrait), `Dock.css` | Leave split by context |
| Detail pages | `details/style.css` | One file with many appended fix sections |

## Overridden declarations, by file (source)
| File | Count |
|---|---|
| `details/style.css` | 85 |
| `information/Grid.css` | 28 |
| `lab/DevicePicker.css` | 25 |
| `components/Devices.css` | 23 |
| `information/Finish.css` | 22 |
| `information/Editorial.css` | 12 |
| `information/Glass.css` | 7 |
| `Depth.css`, `Revamp.css` | 4 each |
| `Information.css`, `Impact.css`, `Identity.css` | 2 each |
| `background.css`, `Dock.css` | 1 each |

### Removal test (measured)
I removed the overridden declarations from the built page inside the browser (166 in the minified bundle) and compared computed styles with the original.

| Area | Screen sizes | Differences |
|---|---|---|
| Information panel: all 25 information × device pairs | 1440×900, 1280×600, 768×1024, 390×844, 844×390 | 0 of 890 elements |
| Device area, same pages | same 5 | 0 |
| Three seeded detail pages | 1440×900, 1280×600, 768×1024, 390×844 | 0 |

Two identical runs also gave 0 differences, so the comparison is stable.

**Not covered:** hover and focus states, open dialogs, data-failure states, animation running (reduced motion was on), the lab tools, Safari and Firefox. A repeated property can also be a deliberate fallback for older browsers, so read each removal before committing it.

## The order trap (measured)
`Information.jsx` imports the five layout components **before** its own CSS. So the real order is:

`Editorial → Glass → Grid → Impact → Identity → Information → Finish → Depth → Revamp → Devices → Showcase`

When I moved the layout rules after the base rules, 130 to 160 of 890 elements changed (height, font size, padding, background). Any merge must keep this order.

## Unused CSS
| Selector | Where | Confidence |
|---|---|---|
| Rules of `Arch.css`, `Layers.css`, `Pedestal.css` | layouts | High (browser test) |
| `.info …` | `App.css`, `SocialLinks.css`, `Layers.css`, `Pedestal.css`, `DevicePicker.css` | High: no element has this class on the public page |
| `.emblem` | `Depth.css`, `Revamp.css` | High: only the unused `Emblem.jsx` created it |
| `.nogl` | `App.css` | High (no source match) |
| `.avatar` | `Admin.css` | High (no source match) |
| `.MonochromeStudio`, `.mini` | lab CSS | Check in the lab tools |
| `.artIcon .aud .compactCrop .enlarge .explain .film .focusCrop .folio .guideImage .inlineView .pager .spot .stack .topicBody` | `details/style.css`, 56 of 499 rules use only these | Candidate. Confirm in the browser before deleting |

## Specificity
`.show.show.show` in `Showcase.css` and `Dock.css` is unusual, but other rules depend on winning or losing against it. **Do not lower it** during consolidation. It can be a separate, tested change later.

## Media queries
Many are repeated (`max-width: 900px`, the phone-portrait query, the short-screen query). **Do not unify breakpoint values**: nearly equal values change the layout at some sizes. Do not move blocks together either unless the comparison test passes.

## Recommended organization
| File | Holds |
|---|---|
| `App.css` | Reset, deck, buttons (unchanged) |
| `themes/background.css`, `themes/motifs.css` | Background and motif shapes |
| `information/information.css` | All panel styles, with a header comment for each former file |
| `components/{Devices,Dock,Showcase}.css` | As now |
| `layouts/Welcome.css` | Welcome and its social links |
| `details/style.css` | One cleaned file |
| `admin/admin.css` | All admin styles |
| `lab/*.css` | Unchanged until you decide about the lab |

## Safe order of work
1. Format the CSS. No value changes.
2. Concatenate the nine information files in the order above, imported where `Information.jsx` imports them now (before `Devices` and `Showcase` styles load). Compare.
3. Delete overridden declarations, one former file at a time. Compare after each.
4. Delete unused selectors.
5. Only then, optionally, regroup rules by layout (`.I01`, `.I02`…). This is the riskiest step and gives the least.

For `details/style.css`, do steps 1, 3 and 4. Split it later only if it is still hard to work with, and only into consecutive blocks imported in the same order. Splitting it by layout would change the order.

## The comparison method
Use Playwright with reduced motion. For each screen size, save `getComputedStyle` (including `::before` and `::after`) and the size of every element under `.slide` before the change, then compare after. Inject test websites with `window.__SITE__` to cover every layout without a database. Add hover, focus and open-dialog states, and screenshots.
