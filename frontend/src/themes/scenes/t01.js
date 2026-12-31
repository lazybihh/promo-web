import { sin, cos } from '../helpers'

// T01 Midnight Silk: bias-cut satin with a separate deforming seam along each selvedge.
export default {
  extras({ newGroup, put, line, foil, tile }) {
    for (let i = 0; i < 4; i++) {
      const g = newGroup(.06, (i - 1.5) * .53, (i - 1.5) * .47, .59 + .035 * i, .055)
      const cut = (u, v) => {
        const x = (u - .5) * 7.8, a = 1.24 * x + i * .9, t = (v - .5) * (i === 2 ? .45 : 1.23)
        return [x, .67 * sin(1.13 * x + i * .66) + t * cos(.83 * a) + .14 * sin(4 * v + x), .62 * cos(1.26 * x + i * .7) + t * sin(.83 * a) + .09 * cos(v * 8 + .6 * x)]
      }
      const fabric = foil(g, cut, ['#191f36', '#445071', '#d3a16d', '#202a46'][i], i === 1 ? '#a1afc6' : '#f1cd92', 1, i === 2 ? .014 : .007)
      fabric.material.metalness = .68
      fabric.material.roughness = i === 2 ? .22 : .32
      if (i === 1 || i === 3) for (const v of [.055, .09]) line(g, u => cut(u, v), .0035, '#ccac83')
    }
    tile(-1.15, 1.24, -1.4, 1.75, 2.55, .09, -.38, '#515769', .21)
    tile(1.14, -1.1, -1.3, 2, 2.42, .13, -.38, '#393b4b', .32)
  }
}
