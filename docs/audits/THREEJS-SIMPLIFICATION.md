# Three.js Simplification

## How it works now (Code)
| File | Job |
|---|---|
| `three/Studio.jsx` | Renderer, camera, lights, environment map, animation loop, resize, pointer, cleanup |
| `three/art.js` | Creates the groups `primary`, `detail`, `satellite`; builds base meshes for T02, T03 |
| `three/collection.js` | Base meshes for T06, T07, T08 |
| `three/accents.js` | `arrange()`: one function with a block for every theme, plus shared edge pieces |
| `three/cut.js` | Cut crystals for T05 |
| `three/particles.js`, `jewels.js` | Floating instanced shapes; `jewels.js` also has the frosted-glass shader |
| `three/Scene.jsx` | Old renderer, never imported |

To change one theme you can need to look in `art.js` or `collection.js`, `accents.js`, `Studio.jsx` (scale and motion), `particles.js`, `jewels.js`, `backgroundDefaults.js`, `backgroundRegistry.js`, `settings.js` and `background.css`.

## Comparison of approaches
| Approach | Good | Bad | Verdict |
|---|---|---|---|
| 1. One independent file per theme (own renderer and loop) | Total freedom | Ten copies of lifecycle and disposal code; a leak fix must be made ten times | No |
| 2. Shared engine + configuration files only | Few files | These shapes are custom functions, not data. You would need to invent a configuration language and rewrite coordinates | No |
| 3. Grouped geometry files + shared configuration | Moderate file sizes | Grouping is arbitrary; you search for your theme | Acceptable, not best |
| 4. **Shared engine + one geometry module per theme + one presets data file** | One place for shapes, one for colours and numbers, one engine | 10 small files | **Recommended** |

This adds files (7 engine files today, not counting `Scene.jsx`, become 13). I still recommend it: after formatting, the dense code of `accents.js`, `art.js`, `collection.js` and `cut.js` would be several hundred lines in one file (estimate).

## Target
```
themes/
  presets.js      colours, buttons, tones, names, scale and shape numbers
  Studio.jsx      lifecycle, lights, environment, loop, resize, cleanup
  helpers.js      mesh, line, surface, tube, rounded box, moving group, bead, tile, foil
  effects.js      particles, jewels, frosted finish
  scenes/t01.js … t10.js
```
Each theme file has up to three parts:
```js
export function base({ add, orb }) {}        // meshes that take the part colours (T02, T03, T06–T08)
export function extras(tools) {}             // meshes that keep their own colours
export function motion(t, { root, parts }) {} // only T06, T07, T08, T09 need this
```

| Concern | Where it goes |
|---|---|
| Shared materials | A `mesh()` helper in `helpers.js`. Keep one new material per mesh; sharing instances would link animations and colours |
| Lighting | Stays in `Studio.jsx` (same for all, rim uses the accent) |
| Geometry | `scenes/tNN.js` |
| Theme-specific objects | Same file (T05 takes the code of `cut.js`) |
| Particles | `effects.js`; shape and ratios per theme become preset values |
| Animation loop | One, in `Studio.jsx`, about 30 frames per second as now |
| Scene caching | Keep `useSceneCache` |
| Disposal | Keep exactly: traverse and dispose, environment, renderer, `forceContextLoss` |
| Responsive position | Formula stays in `Studio.jsx`; the per-theme scale table and T09 offset move to `presets.js` |

Optional later: draw the 1024×512 environment canvas once and reuse it (each renderer still needs its own texture). This is a small performance change, so do it separately.

## Rules that keep the visuals the same
1. **Order of colouring:** part colours are applied after `base` and **before** `extras`. Reversing this recolours the extras.
2. **Order of creation:** each moving group's animation phase depends on its index. Create them in the same order.
3. The four shared edge pieces must be created **after** each theme's own groups.
4. Add `root` children in the same order: the three part groups first.
5. Run the frosted finish after all meshes exist. It skips materials that already have their own shader (foil and crystals).
6. Copy shader strings character for character; they use text replacement.
7. Keep `cut.js`'s `seam` scale, and every segment count and radius.
8. Keep the seeded random number formula in `particles.js`.
9. Keep the `satellite` motion on themes that have satellite meshes.

## Proving nothing changed
Before moving code, record a fingerprint of every theme with a small Node script (no browser needed):
```js
const { root, parts } = buildArt(id)
const animate = arrange(root, id, defaults[id])
animate(1.5)
const rows = []
root.traverse(o => rows.push([
  o.type, o.position.toArray(), o.rotation.toArray(), o.scale.toArray(),
  o.geometry && [...o.geometry.attributes.position.array],
  o.material && [o.material.color.getHexString(), o.material.metalness,
                 o.material.roughness, o.material.opacity, o.material.transparent]
]))
// hash JSON.stringify(rows) and save one hash per theme
```
Include the colour override from `Studio.jsx` in the script. Run it with `npx tsx` for the current code, because its imports have no `.js` extension. I have not run this script.

The fingerprint does not check shaders, lights or screen placement. Also compare screenshots with reduced motion on (the scene then draws one fixed frame), on the same machine.

## Effort
Hard, mostly because of care rather than new code. Move one theme per commit, starting with a small one (T07 or T08).
