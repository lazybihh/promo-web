import * as T from 'three'
import { surface, tube, sin, cos, PI } from '../helpers'

// T07 Midnight Teal: waves, filaments and droplets.
export default {
  base({ add, orb }) {
    const main = 'primary', trim = 'detail'
    for (let i = 0; i < 5; i++) {
      const wave = (u, v) => {
        const x = u * 2 - 1, s = v * 2 - 1, f = sin(PI * u) ** .6
        return [x * 2.27, .83 * sin(x * 3.2 + i * .45) + .38 * (i - 2) + s * .5 * f + .2 * x, .52 * (i - 2) + s * .74 + .45 * cos(4 * x + s)]
      }
      add(main, surface(wave, 96, 24), [0, 0, 0], [0, 0, .33], { transparent: true, depthWrite: false, opacity: .43 })
      add(trim, tube(u => wave(u, 1), .012, 72, 100, 7), [0, 0, 0], [0, 0, .33])
      add(trim, tube(u => wave(u, 0), .006, 72, 100, 7), [0, 0, 0], [0, 0, .33])
    }
    orb(-1.52, 1.21, .43, 1)
    orb(-.91, 1.62, .11, 1)
    orb(1.35, -1.28, .29, 1)
    orb(1.8, -1.4, .072, 1)
  },
  extras({ newGroup, put, line, foil, bead }) {
    for (let i = 0; i < 4; i++) line(newGroup(0, 0, -1.31, .32), u => [(u - .5) * 6, .71 * sin(6 * u + .17 * i) + 1.25 - i * .13, .31 * cos(u * 5)], .007, '#8efbe9')
    for (let i = 0; i < 6; i++) bead(1.9 * cos(i * 1.28), 1.75 * sin(i * 1.28), 1.35, .065 + .065 * (i % 3), '#95e0dc')
    foil(newGroup(0, -.41, 1.4, .4), (u, v) => [(u - .5) * 5.7, .63 * sin(u * 6 - 1) + .34 * v, .35 * cos(u * 7 + v)], '#45b9bb', '#aefff9', .37)
  },
  motion(t, { root }) {
    root.rotation.x += .09 * Math.sin(t * .55)
  }
}
