import * as T from 'three'
import { surface, tube, sin, cos, PI } from '../helpers'

// T06 Organic Green: folded leaf blades with raised midribs, veins and seeds.
export default {
  base({ add, orb }) {
    const main = 'primary', trim = 'detail'
    for (const [a, len, width, z] of [[.86, 3.08, .57, -.65], [.37, 4.27, .71, -.4], [-.29, 4.12, .62, .01], [-.83, 3.44, .63, .37], [-1.36, 2.74, .47, .63]]) {
      const blade = (u, v) => {
        const w = (v * 2 - 1), s = sin(PI * u) ** .82
        return [w * width * s + .34 * sin(3 * u), u * len, .48 * sin(3.8 * u) + s * (.35 * (1 - Math.abs(w)) + .3 * w * cos(4 * u))]
      }
      const anchor = [-.42, -1.87, z], rot = [.15, .34, a]
      const leaf = add(main, surface(blade, 64, 32), anchor, rot)
      const pos = leaf.geometry.attributes.position, colors = []
      for (let j = 0; j < pos.count; j++) {
        const t = Math.floor(j / 65) / 32, u = j % 65 / 64
        const shade = .42 + .55 * u + .08 * cos((u - Math.abs(t - .5) * .27) * 92)
        colors.push(shade, shade, .93 * shade)
      }
      leaf.geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      leaf.material.vertexColors = true
      add(trim, tube(u => blade(u, .5), .012, 72, 100, 7), anchor, rot)
    }
    orb(1.64, 1.12, .28, 1)
    orb(1.92, .64, .09, 1)
    orb(-1.92, -1.21, .19, 1)
  },
  extras({ newGroup, put, line, bead }) {
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4 + .5
      const g = newGroup(2.04 * cos(a), 1.92 * sin(a), .8 * cos(i), a - .46, .1)
      const blade = (u, v) => [(u - .5) * .81, (v - .5) * sin(u * PI) ** .73 * .36, .24 * sin(u * PI) + .24 * (v - .5) ** 2 + .15 * u]
      put(g, surface(blade, 26, 12), i % 2 ? '#bccc7d' : '#6fa276', .26, .36)
      line(g, u => blade(u, .5), .006, '#e9ddac')
    }
    for (let i = 0; i < 3; i++) bead(1.38 + i * .25, -1.16 + .32 * i, 1, .07 + i * .035, '#c6efcb')
  },
  motion(t, { root }) {
    root.rotation.z += .035 * Math.sin(t * .7)
  }
}
