import * as T from 'three'
import { round, sin } from '../helpers'

// T04 Arctic Glass: frosted sheets, waves and dew.
export default {
  extras({ newGroup, put, line, foil, bead }) {
    for (let i = 0; i < 4; i++) {
      const g = newGroup((i - 1.5) * .68, (1.5 - i) * .24, (i - 1.5) * .48, -.31, .084)
      const plate = put(g, round(2.48, 3.27, .15, .07), ['#6da2cc', '#a5e8fa', '#d7f8ff', '#98c9ec'][i], .13, .16, .39)
      plate.material.emissive.set([0x1b72c8, 0x8adaeb, 0xeefaff, 0x75bcfa][i])
      plate.material.emissiveIntensity = .46
      plate.rotation.set(.42, -.56, .08)
      const rim = put(g, new T.TubeGeometry(new T.CatmullRomCurve3(new T.Shape().moveTo(-1.06, 1.58).lineTo(1.06, 1.58).quadraticCurveTo(1.2, 1.58, 1.2, 1.43).lineTo(1.2, -1.43).quadraticCurveTo(1.2, -1.58, 1.06, -1.58).lineTo(-1.06, -1.58).quadraticCurveTo(-1.2, -1.58, -1.2, -1.43).lineTo(-1.2, 1.43).quadraticCurveTo(-1.2, 1.58, -1.06, 1.58).getSpacedPoints(120).map(p => new T.Vector3(p.x, p.y, .07))), 140, .014, 6), '#ffffff', .1, .14)
      rim.rotation.copy(plate.rotation)
      for (let k = 0; k < 4; k++) {
        const stripe = put(g, round(.017, 2.93, .012), '#e9fbff', .25, .23, .66)
        stripe.rotation.copy(plate.rotation)
        stripe.translateX(-1.08 + k * .05)
        stripe.translateZ(.087)
      }
    }
    for (let i = 0; i < 2; i++) foil(newGroup(0, -1.28 + i * .37, 1.38 + i * .1, .13, .036), (u, v) => [(u - .5) * 6.35, .37 * sin(u * 5 + i + .5) + .48 * v, .35 * sin(u * 6 + v)], i ? '#4eb5e3' : '#9ee4fa', '#eaffff', .41)
    bead(-2, 1.15, .7, .24, '#bbefff')
    bead(1.74, 1.59, .9, .14, '#97cff8')
    bead(1.42, -1.53, 1.9, .19, '#e2f8ff')
  }
}
