import * as T from 'three'
import { RoundedBoxGeometry, sin } from '../helpers'

// T03 Digital Blue: glass panels, light rails and cubes.
export default {
  base({ add, parts }) {
    for (let i = 0; i < 4; i++) {
      const box = new RoundedBoxGeometry(2.7, 3.35, .095, 4, .046)
      const xyz = [(i - 1.5) * .55, (1.5 - i) * .22, (i - 1.5) * .42]
      const rot = [.27, -.69, .25]
      add('primary', box, xyz, rot, { transparent: true, opacity: .27, depthWrite: false })
      const edge = new T.LineSegments(new T.EdgesGeometry(box, 25), new T.LineBasicMaterial({ transparent: true, opacity: .94 }))
      edge.position.set(...xyz)
      edge.rotation.set(...rot)
      parts.detail.add(edge)
      for (const x of [-1.34, 1.34]) {
        const side = add('detail', new T.BoxGeometry(.015, 3.28, .018), xyz, rot, { emissiveIntensity: 1.3 })
        side.translateX(x)
      }
      for (const y of [-1.66, 1.66]) {
        const rail = add('detail', new T.BoxGeometry(2.6, .025, .025), xyz, rot, { emissiveIntensity: 1.3 })
        rail.translateY(y)
      }
    }
    for (const [x, y, r] of [[-1.85, -1, .41], [1.84, 1.51, .29], [1.47, -1.86, .17]])
      add('satellite', new RoundedBoxGeometry(r, r, r, 3, .04), [x, y, 1], [.5, .45, .56])
  },
  extras({ newGroup, line, tile }) {
    for (const [x, y, r] of [[-1.92, 1.24, .74], [1.73, -1.07, .9], [1.04, 2.02, .46]]) {
      tile(x, y, .68, r, r * .73, .085, .28, '#61c9ff', .29)
    }
    for (let i = 0; i < 3; i++) line(newGroup(0, 0, -1.5, .28, .025), u => [u * 5.2 - 2.6, -1.98 + i * .16 + .25 * sin(u * 4), 0], .006, '#58d7ff')
  }
}
