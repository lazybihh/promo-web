import * as T from 'three'
import { cos, sin } from '../helpers'

// Cut the crown and pavilion separately so their facets catch different softboxes.
function prism(parent, x, y, z, r, h, tilt, turn, hues) {
  const vertices = [], colors = [], lines = []
  const ring = (level, radius, offset = 0) => Array.from({ length: 8 }, (_, i) => {
    const a = i * Math.PI / 4 + offset
    return [r * radius * Math.cos(a), h * level, r * radius * Math.sin(a)]
  })
  const top = [r * .14, h * .51, 0], bottom = [-r * .16, -h * .51, 0]
  const a = ring(.295, .99), b = ring(-.31, .99), c = ring(.386, .62, .25), d = ring(-.393, .58, -.17)
  const color = (idx, s) => new T.Color(hues[(idx + 8) % 8]).multiplyScalar(s).toArray()
  function tri(u, v, w, p, q, m) { vertices.push(...u, ...v, ...w); colors.push(...p, ...q, ...m) }
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8, light = color(i, 1.36), dark = color(i, .46), ice = color(j, 1.15)
    tri(a[i], a[j], b[j], light, light, dark)
    tri(a[i], b[j], b[i], light, dark, dark)
    tri(a[i], c[i], a[j], dark, ice, light)
    tri(c[i], c[j], a[j], ice, color(j, .48), color(i, 1.35))
    tri(c[i], top, c[j], color(i, .95), color(0, 1.6), color(i, 1.2))
    tri(b[i], b[j], d[i], ice, light, color(i, .21))
    tri(d[i], b[j], d[j], color(j, .42), dark, ice)
    tri(d[i], d[j], bottom, color(i, .47), ice, color(i, 1.14))
    lines.push(...a[i], ...b[i], ...a[i], ...a[j], ...b[i], ...b[j], ...a[i], ...c[i], ...c[i], ...top, ...b[i], ...d[i], ...d[i], ...bottom)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const mat = new T.MeshStandardMaterial({ vertexColors: true, metalness: .22, roughness: .15, side: T.DoubleSide })
  mat.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 cutPos;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n cutPos=position;')
    s.fragmentShader = 'varying vec3 cutPos;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
   vec3 eye=normalize(vViewPosition);
   float f=abs(dot(normal,eye));
   float q=cutPos.y*.66-cutPos.x*.65+normal.x*.36+eye.x*.5;
   float glint=exp(-abs(q-.32)*18.)+.48*exp(-abs(q+.66)*35.);
   float band=smoothstep(.15,.155,q)-smoothstep(.48,.49,q);
   outgoingLight=mix(outgoingLight,diffuseColor.rgb,.38)+vec3(.62,.75,1.)*(.36*glint+.12*band+.48*pow(1.-f,3.));
   #include <opaque_fragment>`)
  }
  const stone = new T.Mesh(geo, mat)
  stone.position.set(x, y, z)
  stone.rotation.set(.11, turn, tilt)
  const edges = new T.BufferGeometry()
  edges.setAttribute('position', new T.Float32BufferAttribute(lines, 3))
  const seam = new T.LineSegments(edges, new T.LineBasicMaterial({ color: 0xfaf5ff, opacity: .4, transparent: true, depthWrite: false }))
  seam.scale.setScalar(1.002)
  stone.add(seam)
  parent.add(stone)
}

// T05 Lavender Future: amethyst and ice prisms, shards and floating shapes.
export default {
  extras({ newGroup, put, foil }) {
    const violet = ['#efeaff', '#a77ef5', '#e1bdff', '#8858da', '#9287f0', '#cc9fec', '#9270ff', '#7854c0']
    const ice = ['#edfcff', '#79aafd', '#a4f4ff', '#4396eb', '#c4a3ff', '#84cfff', '#a7e2ff', '#6e7ad9']
    prism(newGroup(-.18, .12, 0, 0, .032), 0, 0, 0, .81, 4.7, -.32, .17, violet)
    prism(newGroup(1.03, -.44, .84, 0, .053), 0, 0, 0, .49, 3.03, -.53, .56, ice)
    prism(newGroup(-1.32, -.23, -.32, 0, .051), 0, 0, 0, .42, 2.76, -.13, .42, ice)
    for (const [x, y, r] of [[1.62, 1.24, .19], [-1.37, 1.5, .15], [.8, -1.88, .12], [-1.87, -1.33, .11]]) {
      put(newGroup(x, y, .5, x, .095), new T.OctahedronGeometry(r), '#dcbcff', .34, .14).rotation.set(.38, .55, .2)
    }
    for (let i = 0; i < 2; i++) foil(newGroup(0, i ? .82 : -.8, i ? -1.3 : 1.63, .48, .048), (u, v) => [(u - .5) * 5.68, .38 * sin(u * 6.2 + i) + .23 * v * cos(u * 5), .5 * cos(u * 6) + v * .36], i ? '#93caff' : '#efadff', '#f7dcff', .26, .007)
  }
}
