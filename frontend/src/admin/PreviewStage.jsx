import { useEffect, useRef, useState } from 'react'
import './PreviewStage.css'

// Live preview frame inside the editor. The parent owns the iframe ref and message sending.
// The iframe is only scaled, never moved in the tree, so view and fullscreen changes do not reload it.
const sizes = { Desktop: [1440, 900], Tablet: [768, 1024], Mobile: [390, 844] }

export default function PreviewStage({ frame, paused, setPaused, resetPosition, children }) {
  const [view, setView] = useState('Desktop')
  const [full, setFull] = useState(false), [hidden, setHidden] = useState(false)
  const [run, setRun] = useState(0)
  const [box, setBox] = useState({ width: 0, height: 0 })
  const fit = useRef()
  const [w, base] = sizes[view]
  // Desktop height follows the free space (720–900), so a wide box leaves less empty at the sides.
  const h = view === 'Desktop' && box.width ? Math.round(Math.min(900, Math.max(720, w * box.height / box.width))) : base
  const scale = Math.min(box.width / w, box.height / h)

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setBox(e.contentRect))
    ro.observe(fit.current)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    if (!full) return
    const esc = e => e.key === 'Escape' && setFull(false)
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [full])

  return <section aria-label="Preview" className={'stagebox' + (full ? ' full' : '') + (hidden ? ' hidden' : '')}>
    <div className="stage-tools">
      <div role="group" aria-label="Viewport">
        {Object.keys(sizes).map(v => <button key={v} aria-pressed={v === view} onClick={() => setView(v)}>{v}</button>)}
      </div>
      <div role="group" aria-label="Preview controls">
        <button onClick={() => { setPaused(false); setRun(run + 1) }}>Restart</button>
        <button onClick={() => setPaused(!paused)}>{paused ? 'Resume' : 'Pause'}</button>
        <button onClick={resetPosition}>Reset position</button>
        {children}
        {!full && <button className="collapse" onClick={() => setHidden(!hidden)}>{hidden ? 'Show preview' : 'Collapse'}</button>}
        <button onClick={() => setFull(!full)}>{full ? 'Exit fullscreen' : 'Fullscreen'}</button>
      </div>
    </div>
    <div ref={fit} className="fit">
      <div style={{ width: w * scale, height: h * scale }}>
        <iframe
          key={run}
          ref={frame}
          title="Live preview"
          src="/admin#preview"
          style={{ width: w, height: h, transform: `scale(${scale})` }}
        />
      </div>
    </div>
  </section>
}
