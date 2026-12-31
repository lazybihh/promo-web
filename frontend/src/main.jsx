import { createRoot } from 'react-dom/client'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/bodoni-moda/latin-500.css'
import App from './App'

const mode = import.meta.env.MODE
const root = createRoot(document.getElementById('root'))

// Lab tools exist only in development and the gallery/devices builds.
const labHash = ['#devices', '#information', '#themes'].includes(location.hash)
const labMode = __LAB__ && (mode === 'devices' || mode === 'gallery' || labHash)

if (labMode) {
  if (mode === 'devices' || ['#devices', '#information'].includes(location.hash)) {
    import('./lab/DevicePicker').then(module => root.render(<module.default />))
  } else {
    import('./lab/Lab').then(module => root.render(<module.default />))
  }
} else {
  root.render(<App />)
}

// The cover is part of the initial document, never a slide or a route.
const intro = document.getElementById('arc-intro')
if (intro) {
  if (labMode || matchMedia('(prefers-reduced-motion: reduce)').matches) intro.remove()
  else {
    const started = performance.now()
    const dismiss = () => {
      if (!intro.isConnected || intro.classList.contains('done')) return
      intro.classList.add('done')
      setTimeout(() => intro.remove(), 300)
    }
    const check = () => {
      const elapsed = performance.now() - started
      if (elapsed >= 2000 || (elapsed >= 800 && document.querySelector('.deck .slide:not([inert]) :is(.art.ready,.art.fallback)'))) dismiss()
      else if (intro.isConnected) requestAnimationFrame(check)
    }
    requestAnimationFrame(check)
    for (const name of ['pointerdown', 'wheel', 'keydown']) addEventListener(name, dismiss, { once: true, passive: true })
  }
}
