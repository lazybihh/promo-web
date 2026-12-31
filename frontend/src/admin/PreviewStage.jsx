// Live preview frame inside the editor. The parent owns the iframe ref and message sending.
const sizes = { Desktop: [1440, 900], Tablet: [768, 1024], Phone: [390, 844] }

export default function PreviewStage({
  frame, box, width, view, setView, mode, setMode, scrolled,
  modal, candidate, lists, bare, setBare, showNew, setShowNew,
  paused, setPaused, run, setRun, reset, setReset,
  step, apply, close
}) {
  const [w, ht] = sizes[view]
  const full = !!modal || mode === 'full'
  const small = !full && (mode === 'small' || (mode === '' && scrolled))
  const large = Math.min(560, innerHeight * (mode === 'large' && scrolled ? .4 : .6))
  const tall = full ? innerHeight - 150 : small ? Math.min(220, innerHeight * .25) : large
  const scale = Math.min(width / w, tall / ht)
  // Keep the page height steady when the preview shrinks itself, so scrolling never jumps.
  const gap = mode === '' && small ? Math.max(0, ht * Math.min(width / w, large / ht) - ht * scale) : 0

  return <>
    <section className={'stagebox ' + (full ? 'full' : mode)}>
      <div className="tools">
        <b>{modal ? lists[modal][candidate?.[modal]] : 'Hero preview'}</b>
        {Object.keys(sizes).map(v => <button key={v} aria-pressed={v === view} onClick={() => setView(v)}>{v}</button>)}
        <button onClick={() => { setPaused(false); setRun(run + 1) }}>Restart</button>
        <button onClick={() => setPaused(!paused)}>{paused ? 'Resume' : 'Pause'}</button>
        <button onClick={() => setReset(reset + 1)}>Reset position</button>
        <button onClick={() => setMode(small ? 'large' : 'small')}>{small ? 'Enlarge' : 'Compact'}</button>
        <button onClick={() => setMode(mode === 'hidden' ? '' : 'hidden')}>{mode === 'hidden' ? 'Show' : 'Collapse'}</button>
        <button onClick={() => setMode(mode === 'full' ? '' : 'full')}>{mode === 'full' ? 'Close' : 'Expand'}</button>
      </div>
      <div ref={box} className="fit" style={{ height: mode === 'hidden' ? 0 : ht * scale }}>
        <div style={{ width: w * scale, height: ht * scale }}>
          <iframe
            key={run}
            ref={frame}
            title="Live preview"
            src="/admin#preview"
            style={{ width: w, height: ht, transform: `scale(${scale})` }}
          />
        </div>
      </div>
      {modal && <div className="tools">
        <button onClick={() => step(-1)}>Previous</button>
        <button onClick={() => step(1)}>Next</button>
        {modal === 'background' && <button onClick={() => setBare(!bare)}>{bare ? 'Show my content' : 'Background only'}</button>}
        <button aria-pressed={!showNew} onClick={() => setShowNew(false)}>Current</button>
        <button aria-pressed={showNew} onClick={() => setShowNew(true)}>Candidate</button>
        <button className="main" onClick={apply}>Apply</button>
        <button onClick={close}>Cancel</button>
      </div>}
    </section>
    <div style={{ height: gap }} />
  </>
}
