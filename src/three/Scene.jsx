import { useEffect, useRef } from 'react'
import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Sets are built 6 units wide with the origin at the floor, centred under the [data-anchor] element.
function build(variant, accent) {
  const g = new T.Group(), floats = []
  const mat = (color, metalness, roughness, extra) => new T.MeshStandardMaterial({ color, metalness, roughness, ...extra })
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o }
  const float = o => { floats.push([o, o.position.y]); return o }
  const disc = (r, h, m, y, z = 0, x = 0) => add(new T.CylinderGeometry(r, r, h, 96), m, x, y, z)
  const ring = (r, tube, m, x, y, z) => add(new T.TorusGeometry(r, tube, 32, 160), m, x, y, z)
  if (variant === 'welcome') {
    float(add(new T.TorusKnotGeometry(1.55, .46, 360, 64, 2, 3), mat('#e4e6ea', 1, .07), 0, 3))
    float(ring(2.75, .045, mat(accent, 1, .18), 0, 3, 0)).rotation.set(1.25, .25, 0)
    ring(3.7, .025, mat(accent, 1, .3), 0, 3, -2.5)
    disc(2.5, .35, mat('#101116', .9, .22), -.18); ring(2.5, .025, mat(accent, 1, .2), 0, 0, 0).rotation.x = Math.PI / 2
  } else if (variant === 'arch') {
    const arch = (r, z, m) => {
      const s = new T.Shape().moveTo(-r, 0).lineTo(-r, 2.6).absarc(0, 2.6, r, Math.PI, 0, true).lineTo(r, 0).lineTo(r - .42, 0).lineTo(r - .42, 2.6).absarc(0, 2.6, r - .42, 0, Math.PI, false).lineTo(-r + .42, 0)
      add(new T.ExtrudeGeometry(s, { depth: .6, bevelSize: .04, bevelThickness: .04, curveSegments: 64 }), m, 0, -.3, z)
    }
    const stone = mat('#efe3d1', 0, .8), bronze = mat('#9a6a43', .9, .32)
    arch(2.5, -1.8, stone); arch(3.15, -3.2, bronze); arch(3.9, -4.6, stone)
    disc(3.4, .22, stone, -.11); disc(3.9, .22, stone, -.33); ring(3.4, .025, bronze, 0, 0, 0).rotation.x = Math.PI / 2
    float(add(new T.SphereGeometry(.42, 64, 48), bronze, 3.5, .7, .3))
  } else if (variant === 'layers') {
    const card = mat('#b9834f', 0, .85), tape = mat(accent, .2, .4)
    const parcel = (s, x, y, z, turn) => {
      const p = add(new RoundedBoxGeometry(s, s * .72, s * .85, 3, .04), card, x, y, z)
      const strip = new T.Mesh(new T.BoxGeometry(s * .18, s * .73, s * .86), tape); p.add(strip); p.rotation.set(.12, turn, .06); return p
    }
    parcel(1.2, -2.9, .48, .2, .6); parcel(.85, 2.6, .35, .6, -.5); float(parcel(.7, 2.6, 3.9, -.6, .8)); float(parcel(.55, -3.2, 3.2, -1, -.7))
    const glass = mat('#8fb6c4', .6, .05, { transparent: true, opacity: .16, depthWrite: false })
    for (let i = 0; i < 3; i++) add(new RoundedBoxGeometry(2.3, 4.6, .08, 3, .04), glass, -2.4 + i * 2.4, 2.3, -2.6 - i * .5).rotation.y = -.3
    const glow = mat('#000', 0, 1, { emissive: accent, emissiveIntensity: 1.6 })
    for (const x of [-3.7, 3.7]) add(new T.BoxGeometry(.05, 6, .05), glow, x, 2.6, -3.5)
    add(new T.BoxGeometry(7.2, .2, 2.6), mat('#14191d', .8, .25), 0, -.12)
    add(new T.BoxGeometry(7.2, .03, .03), glow, 0, -.04, 1.31)
  } else {
    const titanium = mat('#b9bcc4', 1, .28), white = mat('#f7f8fa', .05, .35)
    disc(2.6, .3, white, -.16, -.3); disc(2.75, .1, titanium, -.36, -.3)
    disc(.85, .7, white, .05, .5, 2.34); ring(.85, .02, titanium, 2.34, .4, .5).rotation.x = Math.PI / 2
    ring(2.2, .06, titanium, 0, 1.9, -2); ring(2.7, .016, mat('#8fb4ff', 1, .2), 0, 1.5, -2.4)
    float(add(new T.SphereGeometry(.34, 64, 48), mat('#eef2ff', 1, .03), 3.2, 3.6, -.8))
  }
  return { g, floats }
}

export default function Scene({ variant, accent, active }) {
  const host = useRef(), api = useRef()
  useEffect(() => {
    const el = host.current, page = el.parentElement
    let renderer
    try { renderer = new T.WebGLRenderer({ alpha: true, antialias: true }) } catch { el.classList.add('nogl'); return }
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(35, 1, .1, 60)
    camera.position.z = 12
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap
    el.append(renderer.domElement)
    const pmrem = new T.PMREMGenerator(renderer), room = new RoomEnvironment(), env = pmrem.fromScene(room, .03)
    scene.environment = env.texture
    const dark = variant === 'welcome' || variant === 'layers'
    scene.environmentIntensity = dark ? .65 : .9
    const bg = new T.Color(getComputedStyle(page.closest('.slide')).getPropertyValue('--bg').trim())
    scene.fog = new T.Fog(bg, 14, 26)
    const key = new T.DirectionalLight(variant === 'pedestal' ? '#e8efff' : '#ffe9cc', dark ? 2.4 : 1.8)
    key.position.set(-5, 8, 7); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6
    Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 })
    const rim = new T.PointLight(accent, 40, 20); rim.position.set(5, 3, 1)
    const { g, floats } = build(variant, accent)
    // Mirrored copy under a translucent floor gives a soft reflection without a second render pass.
    const mirror = g.clone(); mirror.scale.y = -1
    const floor = new T.Mesh(new T.PlaneGeometry(70, 30), new T.MeshStandardMaterial({ color: bg, roughness: .55, metalness: dark ? .5 : 0, transparent: true, opacity: dark ? .82 : .9 }))
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true
    const world = new T.Group(); world.add(g, mirror, floor); scene.add(world, key, rim)
    floor.position.y = -.5; mirror.position.y = -1

    const still = matchMedia('(prefers-reduced-motion: reduce)'), aim = { x: 0, y: 0 }, eased = { x: 0, y: 0 }
    let frame, on = false, last = 0, t = 0, intro = 0
    const draw = () => {
      camera.position.set(eased.x * .9, -eased.y * .5, 12); camera.lookAt(0, 0, 0)
      page.style.setProperty('--px', eased.x.toFixed(3)); page.style.setProperty('--py', eased.y.toFixed(3))
      renderer.render(scene, camera)
    }
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; intro = Math.min(1, intro + dt / 1.8)
      eased.x += (aim.x - eased.x) * .05; eased.y += (aim.y - eased.y) * .05
      const away = (1 - intro) ** 3
      g.rotation.y = -.3 * away
      floats.forEach(([o, y], i) => { o.position.y = y + Math.sin(t * .8 + i * 2) * .1 + away * .6 })
      if (variant === 'welcome') floats[0][0].rotation.set(Math.sin(t * .25) * .25 + eased.y * .4, t * .18 + eased.x * .6, t * .06)
      draw(); frame = requestAnimationFrame(loop)
    }
    const run = () => {
      cancelAnimationFrame(frame); last = performance.now()
      if (on && !still.matches && !document.hidden) frame = requestAnimationFrame(loop); else draw()
    }
    const size = () => {
      const w = el.clientWidth, h = el.clientHeight, a = page.querySelector('[data-anchor]')
      if (!w || !h || !a) return
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix()
      // Layout offsets ignore GSAP transforms, so measuring mid-transition is safe.
      let x = 0, y = 0
      for (let n = a; n && n !== page; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop }
      const unit = 2 * 12 * Math.tan(T.MathUtils.degToRad(17.5)) / h
      world.position.set((x + a.offsetWidth / 2 - w / 2) * unit, (h / 2 - y - a.offsetHeight) * unit, 0)
      world.scale.setScalar(a.offsetWidth * unit / 6)
      mirror.visible = !(variant === 'welcome' && w < h)
      draw()
    }
    const move = e => { if (on && e.pointerType === 'mouse' && !e.target.closest('.rig')) { aim.x = e.clientX / innerWidth - .5; aim.y = e.clientY / innerHeight - .5 } }
    const ro = new ResizeObserver(size); ro.observe(el); const anchor = page.querySelector('[data-anchor]'); if (anchor) ro.observe(anchor)
    addEventListener('pointermove', move); document.addEventListener('visibilitychange', run); still.addEventListener('change', run)
    api.current = v => { if (v && !on) intro = 0; on = v; size(); run() }
    return () => {
      cancelAnimationFrame(frame); ro.disconnect(); removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', run); still.removeEventListener('change', run)
      scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose() })
      env.dispose(); room.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); api.current = null
    }
  }, [variant, accent])
  useEffect(() => { api.current?.(active) }, [active, variant, accent])
  return <div ref={host} className="scene" aria-hidden="true" />
}
