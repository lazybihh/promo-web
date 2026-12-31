import { jewels, finish, field } from './effects'
import { makeParts, makeTools } from './helpers'
import { useEffect, useRef } from 'react'
import * as T from 'three'
import t01 from './scenes/t01'
import t02 from './scenes/t02'
import t03 from './scenes/t03'
import t04 from './scenes/t04'
import t05 from './scenes/t05'
import t06 from './scenes/t06'
import t07 from './scenes/t07'
import t08 from './scenes/t08'
import t09 from './scenes/t09'
import t10 from './scenes/t10'

const sceneBuilders = { T01: t01, T02: t02, T03: t03, T04: t04, T05: t05, T06: t06, T07: t07, T08: t08, T09: t09, T10: t10 }

const webglAttributes = { alpha: true, depth: true, stencil: false, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'default', failIfMajorPerformanceCaveat: false }

// Shared Three.js engine: renderer, lights, loop, resize, caching and cleanup.
// Each theme supplies its own geometry in scenes/t01.js to t10.js.
export default function Studio({ id, c, active, warm, showcase, device, paused=false }) {
  const host = useRef(), playing = useRef(active&&!paused), refresh = useRef()
  const keep = active || warm
  useEffect(() => {
    playing.current = active&&!paused
    refresh.current?.()
  }, [active,paused])
  useEffect(() => {
    if (!keep) return
    const el = host.current
    // Start the arriving scene only after the track has settled, even on slow GPUs.
    const deck = el.closest('.deck')
    if (deck?.dataset.moving) {
      let cleanup
      const start = () => { cleanup = mount() }
      deck.addEventListener('slideSettled', start, { once: true })
      return () => { deck.removeEventListener('slideSettled', start); cleanup?.() }
    }
    return mount()
    function mount() {
      const scene = new T.Scene()
      const canvas = document.createElement('canvas')
      let gl = null
      try { gl = canvas.getContext('webgl2', webglAttributes) } catch { gl = null }
      if (!gl) { el.classList.add('fallback'); return }
      let r
      try { r = new T.WebGLRenderer({ canvas, context: gl, ...webglAttributes }) }
      catch { el.classList.add('fallback'); return }
      el.classList.remove('fallback')
      el.append(r.domElement)
      r.toneMapping = T.ACESFilmicToneMapping
      r.toneMappingExposure = c.light
      const cam = new T.PerspectiveCamera(33.398, 1, .1, 36)
      cam.position.z = 10
      const { root, parts, add, orb } = makeParts()
      const builder = sceneBuilders[id]
      if (builder.base) builder.base({ add, orb, parts })
      const anchor = new T.Group()
      anchor.add(root)
      // Apply the stored part colours before the theme extras create their own meshes.
      for (const [key, g] of Object.entries(parts)) {
        const v = c.parts[key]
        for (const o of g.children) {
          const m = o.material
          m.color.set(v.color)
          if (m.isMeshStandardMaterial) {
            m.metalness = v.metalness
            m.roughness = v.roughness
            if (m.emissiveIntensity > 1) m.emissive.set(v.color)
          }
        }
      }
      const tools = makeTools(root)
      if (builder.extras) builder.extras(tools, { c, parts })
      tools.satellites(+id.slice(1), c)
      const dust = field(id, c)
      const highlights = jewels(id, c), shine = finish(root, id)
      scene.add(highlights.mesh)
      const key = new T.DirectionalLight('#fff9f2', 2.4), rim = new T.DirectionalLight(c.accent, 3.2)
      key.position.set(-4, 6, 4)
      rim.position.set(4, 2, -3)
      scene.add(anchor, key, rim, new T.HemisphereLight(0xf3f6ff, 0x75665f, .68), dust.cloud)
      const map = document.createElement('canvas')
      map.width = 1024
      map.height = 512
      const ctx = map.getContext('2d')
      ctx.fillStyle = '#090a12'
      ctx.fillRect(0, 0, 1024, 512)
      for (const [x, y, w, h, color] of [[25, 40, 142, 240, '#ffffff'], [190, 25, 10, 408, '#ffecd5'], [285, 90, 95, 355, '#8694b1'], [390, 0, 290, 96, '#fff'], [510, 162, 16, 300, '#fff'], [644, 60, 72, 370, '#fff'], [735, 34, 6, 410, '#e9ba8d'], [839, 36, 148, 180, '#fff'], [0, 452, 1024, 60, '#676672']]) {
        const wash = ctx.createLinearGradient(x, y, x + w, y + h)
        wash.addColorStop(0, color)
        wash.addColorStop(.52, color)
        wash.addColorStop(1, '#30303b')
        ctx.fillStyle = wash
        ctx.fillRect(x, y, w, h)
      }
      const env = new T.CanvasTexture(map)
      env.colorSpace = T.SRGBColorSpace
      env.mapping = T.EquirectangularReflectionMapping
      scene.environment = env
      const still = matchMedia('(prefers-reduced-motion: reduce)')
      let t = 0, x = 0, y = 0, tx = 0, ty = 0, frame, last = 0, width = 6, small = false
      const offsets = { D01: [0, 0, 0], D02: [-.03, .01, .08], D03: [.02, .01, -.07], D04: [-.02, -.03, .025], D05: [.03, 0, -.12] }
      const [ox, oy, rot] = offsets[device] || [0, 0, 0]
      function draw(now) {
        if (document.hidden) return
        if (playing.current && !still.matches) frame = requestAnimationFrame(draw)
        if (last && now - last < 32) return
        const dt = last ? Math.min(.08, (now - last) / 1000) : 0
        last = now
        if (!still.matches && playing.current) t += dt * c.speed
        x += (tx - x) * .085
        y += (ty - y) * .085
        root.rotation.set(y * .11 + .025 * sin(.35 * t), x * .16 + .078 * sin(t * .33), rot)
        root.position.y = .042 * sin(t * .51)
        scene.environmentRotation.y = .32 * sin(t * .17)
        parts.satellite.position.y = .075 * sin(.73 * t)
        parts.satellite.rotation.z = .042 * sin(t * .46)
        if (builder.motion) builder.motion(t, { root, parts })
        tools.animate(t)
        dust.animate(t, x, y, width, 6, small)
        highlights.step(t, x, y, width, small, showcase)
        shine(t)
        r.render(scene, cam)
        if (!el.classList.contains('ready')) el.classList.add('ready')
      }
      const { sin } = Math
      function update() {
        cancelAnimationFrame(frame)
        last = 0
        if (still.matches) { t = x = y = tx = ty = 0 }
        if (!document.hidden) draw(performance.now())
      }
      function size() {
        const w = el.clientWidth, h = el.clientHeight
        if (!w || !h) return
        const tall = w <= h
        small = w < 620 || h < 450
        width = w / h * 6
        cam.aspect = w / h
        cam.updateProjectionMatrix()
        const welcome = !!el.closest('.welcome')
        const px = tall ? .5 : showcase ? .694 + ox : welcome ? .77 : .726
        const stage = showcase && tall && el.closest('.show')?.querySelector('.stage')
        const center = stage && w <= 700 ? .68 : stage ? (stage.offsetTop + (stage.offsetHeight - 40) / 2) / h : .693
        const py = tall ? (showcase ? center : welcome ? .29 : .46) : (id === 'T09' && !showcase ? .433 : .48 - oy)
        const scale = (tall ? Math.min(w / 420 * 0.5, showcase ? .53 : .49, width / 5.3) :
          Math.min(showcase ? 1.22 : 1.08, width * (showcase ? .133 : .111)))
        anchor.position.set((px - .5) * width, (.5 - py) * 6, 0)
        anchor.scale.setScalar(scale * (welcome && !tall ? .89 : 1) * ({ T01: .96, T09: showcase ? .82 : .77, T04: .92, T05: .89, T08: .94, T10: .94 }[id] || 1))
        // Give fine edges extra samples at 1x while capping the total GPU cost.
        const target = Math.min(window.devicePixelRatio, 1.25)
        r.setPixelRatio(Math.min(target, Math.sqrt((small ? 700000 : 1500000) / (w * h)), 4096 / w, 4096 / h))
        r.setSize(w, h)
        update()
      }
      function move(e) {
        if (still.matches || !playing.current || e.pointerType !== 'mouse') return
        tx = e.clientX / innerWidth - .5
        ty = e.clientY / innerHeight - .5
      }
      refresh.current = () => {
        cancelAnimationFrame(frame)
        if (playing.current) update()
      }
      const ro = new ResizeObserver(size)
      ro.observe(el)
      const stage = showcase && el.closest('.show')?.querySelector('.stage')
      if (stage) ro.observe(stage)
      window.addEventListener('pointermove', move)
      document.addEventListener('visibilitychange', update)
      still.addEventListener('change', update)
      return () => {
        refresh.current = null
        el.classList.remove('ready')
        ro.disconnect()
        cancelAnimationFrame(frame)
        window.removeEventListener('pointermove', move)
        document.removeEventListener('visibilitychange', update)
        still.removeEventListener('change', update)
        scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); if (o.isInstancedMesh) o.dispose() })
        env.dispose()
        r.dispose()
        r.forceContextLoss()
        r.domElement.remove()
      }
    }
  }, [id, c, keep, showcase, device])
  return <div className="art" ref={host} />
}
