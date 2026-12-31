import * as T from 'three'
import { round } from '../helpers'

// T02 Warm Minimalism: ivory arches, bronze trim and spheres.
export default {
  base({ add, orb }) {
    function arch(r, w, x, y, z, key) {
      const s = new T.Shape()
      s.moveTo(-r, -2.34)
      s.lineTo(-r, 0)
      s.absarc(0, 0, r, Math.PI, 0, true)
      s.lineTo(r, -2.34)
      s.lineTo(r - w, -2.34)
      s.lineTo(r - w, 0)
      s.absarc(0, 0, r - w, 0, Math.PI, false)
      s.lineTo(-r + w, -2.34)
      s.closePath()
      add(key, new T.ExtrudeGeometry(s, { depth: .27, curveSegments: 56, bevelThickness: .018, bevelSize: .014, bevelSegments: 4 }), [x, y, z], [0, -.36, 0])
    }
    arch(1.89, .34, -.22, .24, -.6, 'primary')
    arch(1.46, .32, .05, .04, .04, 'primary')
    arch(1.07, .025, .29, -.15, .68, 'detail')
    arch(2.04, .009, -.23, .23, -.69, 'detail')
    orb(.16, -.55, .58, 1)
    orb(1.75, 1.24, .24, .5)
    orb(-1.7, -1.42, .32, 1)
  },
  extras({ newGroup, put, tile }) {
    for (let i = 0; i < 3; i++) {
      const g = newGroup(-.15, -2.38 + i * .155, -.55 + i * .19, 0, .009)
      const m = put(g, new T.CylinderGeometry(2.45 - i * .18, 2.45 - i * .18, .155, 64), i === 1 ? '#bc8351' : '#ecd5bc', i === 1 ? .67 : .04, .48)
      m.scale.z = .59
      m.rotation.x = .18
    }
    for (let i = 0; i < 8; i++) put(newGroup(1.63 + i * .095, -.85, -1, 0, .008), round(.065, 2.42 + i * .17, .10), '#e5c4a0', .18, .6)
    tile(-1.74, .57, -1, .81, 2.52, .11, -.01, '#cb9a74', .36)
  }
}
