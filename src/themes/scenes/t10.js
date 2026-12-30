import * as T from 'three'
import { round, sin } from '../helpers'

// T10 Graphite Architecture: offset parallel stone blades with aluminium returns.
export default {
  extras({ newGroup, put }) {
    for (let i = 0; i < 7; i++) {
      const h = [3.35, 4.06, 3.71, 4.64, 4.18, 3.77, 2.96][i]
      const g = newGroup((i - 3) * .57, .18 * sin(i * 2), .21 * i - .7, -.42, .045)
      g.rotation.y = -.42
      const slab = put(g, round(.48, h, .67, .027), ['#505660', '#17191e', '#5f636a', '#272b30'][i % 4], .6, .38)
      slab.rotation.x = .1
      const inlay = put(g, round(.022, h - .055, .029, .006), '#c9ccd2', .8, .19)
      inlay.rotation.x = .1
      inlay.position.set(-.19, -.034, .34)
      if (i % 3 === 1) for (let j = 0; j < 6; j++) {
        const fin = put(g, round(.021, h - .1, .04, .005), '#646870', .78, .35)
        fin.rotation.x = .1
        fin.position.set(-.12 + j * .058, -.033, .35)
      }
    }
    for (let i = 0; i < 2; i++) {
      const g = newGroup(.05, .14, i ? 1.28 : -1.4, -.42, .036)
      g.rotation.y = -.28
      const w = i ? 1.39 : 2.13, h = i ? 1.48 : 2.22
      for (const sign of [-1, 1]) {
        put(g, round(2 * w, .035, .075), '#acb2ba', .88, .18).position.y = sign * h
        put(g, round(.035, 2 * h, .075), '#acb2ba', .88, .18).position.x = sign * w
      }
    }
  }
}
