import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export { RoundedBoxGeometry }
export const { sin, cos, PI } = Math

export const round = (w, h, d, b = .045) => new RoundedBoxGeometry(w, h, d, 3, Math.min(b, d * .48))

// Build a curved surface by moving the vertices of a plane.
export const surface = (fn, n = 100, m = 24) => {
  const geo = new T.PlaneGeometry(1, 1, n, m)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(i % (n + 1) / n, Math.floor(i / (n + 1)) / m))
  geo.computeVertexNormals()
  return geo
}

// Build a tube along a curve. Callers keep their own point and segment counts.
export function tube(fn, r, points = 68, segments = 96, radial = 6) {
  const path = new T.CatmullRomCurve3(Array.from({ length: points }, (_, j) => new T.Vector3(...fn(j / (points - 1)))))
  return new T.TubeGeometry(path, segments, r, radial, false)
}

// Create the three colour groups used by every theme. Their order must stay the same.
export function makeParts() {
  const root = new T.Group()
  const parts = {}
  for (const key of ['primary', 'detail', 'satellite']) {
    const group = new T.Group()
    root.add(group)
    parts[key] = group
  }
  function add(key, geometry, xyz, rot = [0, 0, 0], props = {}) {
    const obj = new T.Mesh(geometry, new T.MeshStandardMaterial({ side: T.DoubleSide, ...props }))
    obj.position.set(...xyz)
    obj.rotation.set(...rot)
    parts[key].add(obj)
    return obj
  }
  const orb = (x, y, r, z) => add('satellite', new T.SphereGeometry(r, 36, 24), [x, y, z])
  return { root, parts, add, orb }
}

// Tools used by each theme's geometry function.
export function makeTools(root) {
  const groups = []
  const clock = { value: 0 }
  function newGroup(x, y, z, turn = 0, amp = .06) {
    const g = new T.Group()
    g.position.set(x, y, z)
    g.rotation.z = turn
    root.add(g)
    groups.push({ g, x, y, z, turn, amp })
    return g
  }
  function put(parent, geometry, color, metalness = .32, roughness = .28, opacity = 1) {
    const material = new T.MeshStandardMaterial({
      color, metalness, roughness, side: T.DoubleSide,
      transparent: opacity < 1, opacity, depthWrite: opacity === 1
    })
    const m = new T.Mesh(geometry, material)
    parent.add(m)
    return m
  }
  function line(parent, fn, r, col) {
    return put(parent, tube(fn, r), col, .71, .2)
  }
  function foil(parent, fn, col, trim, opacity = 1, w = .01) {
    const m = put(parent, surface(fn), col, .49, .29, opacity)
    const pieces = [m]
    for (const edge of [0, 1]) pieces.push(line(parent, u => fn(u, edge), w, trim))
    for (const piece of pieces) {
      piece.material.onBeforeCompile = shader => {
        shader.uniforms.clock = clock
        shader.vertexShader = 'uniform float clock;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y += 0.045*sin(position.x*2.2 + clock*.44 + position.z);')
      }
    }
    return m
  }
  function bead(x, y, z, r, col) {
    put(newGroup(x, y, z, 0, .08), new T.SphereGeometry(r, 24, 16), col, .62, .16)
  }
  function tile(x, y, z, w, h, d, turn, col, alpha) {
    const g = newGroup(x, y, z, turn)
    const m = put(g, round(w, h, d), col, .25, .21, alpha)
    m.rotation.set(.26, -.5, .02)
    const edges = new T.LineSegments(new T.EdgesGeometry(m.geometry, 32), new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6 }))
    edges.rotation.copy(m.rotation)
    g.add(edges)
    return g
  }
  // Four small edge pieces shared by every theme. They must be created after the theme groups.
  function satellites(n, c) {
    for (let i = 0; i < 4; i++) {
      const a = (i * 1.57 + n * .67), size = .05 + .027 * ((i + n) % 4)
      const g = newGroup(2.38 * cos(a), 2.18 * sin(a), sin(i * 3) * .9, a, .11)
      const geo = [2, 6, 7, 9].includes(n) ? new T.SphereGeometry(size * .59, 14, 10) :
        n === 5 ? new T.OctahedronGeometry(size) : round(size * (n === 10 ? 3 : 1.5), size * (n === 1 ? 3 : 1), size * .54)
      put(g, geo, c.parts.satellite.color, .7, .21).rotation.set(.5, .6, .35)
    }
  }
  function animate(t) {
    clock.value = t
    groups.forEach(({ g, y, amp, turn }, i) => {
      g.position.y = y + amp * sin(t * .46 + i * 1.31)
      g.rotation.z = turn + amp * .31 * sin(t * .28 + i)
    })
  }
  return { newGroup, put, line, foil, bead, tile, satellites, animate }
}
