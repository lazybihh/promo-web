import * as T from 'three'
import { round, surface, sin, cos, PI } from '../helpers'

// T09 Blush Porcelain: art deco fan, plinths and beads.
export default {
  extras({ newGroup, put, line, bead }) {
    // Art Deco fan. Continuous curved faces avoid the diagonal shading of a bent flat cap.
    for (let i = 0; i < 5; i++) {
      const g = newGroup((i - 2) * .49, -.05 - .065 * Math.abs(i - 2), i * .39 - .86, (2 - i) * .215, .009)
      g.rotation.y = -.25
      const h = [1.36, 1.94, 2.24, 1.79, 1.28][i], w = .83, foot = -2.08
      const pearl = i % 2 === 1
      const glaze = ['#af5667', '#fff0d9', '#ed9fa9', '#ffe9dc', '#d07886'][i]
      const relief = x => .22 * (1 - (x / w) ** 2) + (pearl ? 0 : .009 * cos(62 * x))
      const face = surface((u, v) => {
        const a = PI * u, x = -w * cos(a)
        return [x, foot + (h - w + w * sin(a) - foot) * v, relief(x)]
      }, 144, 52)
      const colors = [], pos = face.attributes.position
      for (let j = 0; j < pos.count; j++) {
        const x = pos.getX(j), y = pos.getY(j)
        const seam = i === 4 ? 0 : .41 * Math.exp(-((x + .09 - y * .185) ** 2) * 11)
        const a = (1 - seam) * (.68 + .3 * (y + 2) / 4) * (.42 + .58 * Math.min(1, Math.max(0, (y + 1.84) * 2.9)))
        colors.push(a, a, a)
      }
      face.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      const panel = put(g, face, glaze, pearl ? .065 : .26, pearl ? .24 : .31)
      panel.material.vertexColors = true
      const lip = (a, r) => [-r * cos(a), h - w + r * sin(a), relief(-r * cos(a)) + .012]
      for (const rr of [w, w - .082]) {
        const col = rr === w ? '#b97043' : '#ffdda1', radius = rr === w ? .028 : .009
        line(g, u => lip(u * PI, rr), radius, col)
        for (const x of [-rr, rr]) line(g, u => [x, foot + u * (h - w - foot), relief(x) + .012], radius, col)
      }
      for (const x of [-w, w]) put(g, surface((u, v) => [x, foot + u * (h - w - foot), -.115 * v], 8, 2), '#bd7854', .58, .25)
      put(g, surface((u, v) => [-w * cos(u * PI), h - w + w * sin(u * PI), -.115 * v], 80, 3), '#be7750', .64, .22)
    }
    for (let i = 0; i < 3; i++) {
      const g = newGroup(0, -2.01 + i * .13, 0, 0, 0), r = 2.39 - .115 * i
      const plinth = put(g, new T.CylinderGeometry(r, r, .135, 128), i === 1 ? '#b16942' : '#fff0de', i === 1 ? .83 : .15, .24)
      plinth.rotation.x = .145
      if (i === 2) {
        const band = put(g, new T.TorusGeometry(r - .063, .018, 10, 128), '#c48750', .78, .2)
        band.rotation.x = PI / 2 + .145
        band.position.y = .07
        const shadow = put(g, new T.CircleGeometry(1, 96), '#803c32', 0, 1, .18)
        shadow.rotation.x = -PI / 2 + .145
        shadow.scale.set(1.8, .92, 1)
        shadow.position.y = .073
      }
    }
    for (const [x, y, r] of [[-1.94, 1.11, .21], [1.96, .91, .13], [-1.74, -1.15, .11]]) {
      bead(x, y, .99, r, '#f0c1ac')
      bead(x - .17, y + .28, .89, .046, '#c87b52')
    }
  },
  motion(t, { root }) {
    root.rotation.y += .12 * Math.sin(t * .48)
  }
}
