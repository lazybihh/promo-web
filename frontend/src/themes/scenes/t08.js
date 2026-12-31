import * as T from 'three'
import { RoundedBoxGeometry, round, sin } from '../helpers'

// T08 Sunset Amber: amber slabs, copper inlays and blocks.
export default {
  base({ add }) {
    for (let i = -3; i <= 3; i++) {
      const rot = [.43, i * .21 - .63, .23]
      add(i === 0 || i === -2 ? 'detail' : 'primary', new RoundedBoxGeometry(2.72, .115, 2.28, 5, .05), [-i * .145, i * .48, i * .15], rot, i % 2 ? { transparent: true, opacity: .63, depthWrite: false } : {})
    }
    for (const [x, y, r] of [[1.78, 1.15, .46], [-1.95, -.51, .34], [1.85, -.36, .18]])
      add('satellite', new RoundedBoxGeometry(r, r, .1, 3, .04), [x, y, 1], [.52, .67, .31])
  },
  extras({ newGroup, put, foil }) {
    for (let i = 0; i < 3; i++) {
      const g = newGroup(-.9 + i * .92, .05, -1.6, .26)
      const m = put(g, round(1.36, 3.85, .09), '#ff9636', .16, .26, .32)
      m.rotation.y = -.48
    }
    for (let i = 0; i < 2; i++) foil(newGroup(0, -1.42 + i * .36, 1.5, .24), (u, v) => [(u - .5) * 5.3, .33 * Math.cos(u * 5 + i) + .29 * v, .42 * Math.sin(u * 6 + v)], '#b35120', '#ffbd6d', .85)
  },
  motion(t, { parts }) {
    for (const o of [...parts.primary.children, ...parts.detail.children]) o.rotation.y = o.position.y / .48 * (.21 + .06 * sin(t * .56)) - .63
  }
}
