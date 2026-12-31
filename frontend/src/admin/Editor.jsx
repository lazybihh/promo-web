import { useEffect, useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { themes, defaults, withTheme } from '../themes/presets'
import { names, palette } from '../information/settings'
import { presets } from '../components/Devices'
import '../components/Devices.css'
import { api, upload, mediaUrl } from '../lib/api'
import Upload from './Upload'
import { toSlide, welcomeSlide } from '@arc/shared/site'
import { captures } from '../components/captures'
import PreviewStage from './PreviewStage'
import EditorPanels, { thumb, about } from './EditorPanels'

// Website and welcome editor. It holds edit history, uploads and save actions,
// while PreviewStage draws the live iframe and EditorPanels draws the form tabs.
export default function Editor({ site, others, back, branding, welcome }) {
  // Files waiting for the next save, and where each one landed once uploaded.
  const isWelcome = site.slug === 'welcome'
  const files = useRef(new Map()), stored = useRef(new Map())
  const normalize = c => isWelcome ? { ...c } : {
    details: '', detailsUrl: '', autoScroll: true, defaultFocus: 'auto', allowExpand: true,
    heroFeatures: true, heroStats: true, sharing: true, ...c
  }
  const [h, setH] = useState(() => ({ past: [], now: normalize(site.draft), future: [] }))
  useEffect(() => () => { for (const url of files.current.keys()) URL.revokeObjectURL(url) }, [])
  const [record, setRecord] = useState(site), [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(() => JSON.stringify(h.now))
  const [candidate, setCandidate] = useState(null)
  const [showNew, setShowNew] = useState(true)
  const [tab, setTab] = useState('General')
  const [view, setView] = useState('Desktop')
  const [mode, setMode] = useState('')
  const [run, setRun] = useState(0)
  const [modal, setModal] = useState(''), [bare, setBare] = useState(false)
  const [paused, setPaused] = useState(false), [reset, setReset] = useState(0), [scrolled, setScrolled] = useState(false)
  const [note, setNote] = useState('')
  const [width, setWidth] = useState(1000)
  const frame = useRef(), box = useRef(), last = useRef({})
  const now = h.now

  const resolve = c => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, stored.current.get(v) || v]))
  const dirty = JSON.stringify(resolve(now)) !== saved
  const shown = candidate && showNew ? { ...now, ...candidate } : now
  const latest = useRef(shown)
  const slide = config => isWelcome
    ? welcomeSlide(config, branding)
    : toSlide({ slug: site.slug, order: record.order, config })
  latest.current = {
    ...slide(shown), paused, reset, bare: !!modal && bare,
    others: others.map(w => toSlide({ ...w, config: w.published })),
    welcome: welcomeSlide(welcome, branding)
  }
  const send = () => frame.current?.contentWindow.postMessage(latest.current, location.origin)
  useEffect(send, [shown, paused, reset, bare, modal])

  useEffect(() => {
    const scroll = () => setScrolled(scrollY > 260)
    const esc = e => {
      if (e.key === 'Escape') { setModal(''); setCandidate(null); setMode('') }
    }
    addEventListener('scroll', scroll, { passive: true })
    addEventListener('keydown', esc)
    scroll()
    return () => { removeEventListener('scroll', scroll); removeEventListener('keydown', esc) }
  }, [])

  useEffect(() => {
    const ready = e => { if (e.origin === location.origin && e.data === 'preview-ready') send() }
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    addEventListener('message', ready)
    ro.observe(box.current)
    return () => { removeEventListener('message', ready); ro.disconnect() }
  }, [])

  useEffect(() => {
    if (!dirty) return
    const warn = e => e.preventDefault()
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [dirty])

  // Edits to one field within 800 ms count as a single undo step.
  function change(patch) {
    if (busy) return
    const k = Object.keys(patch).join(), t = Date.now()
    const merge = last.current.k === k && t - last.current.t < 800
    last.current = { k, t }
    setNote('')
    setH(h => ({ past: merge ? h.past : [...h.past, h.now], now: { ...h.now, ...patch }, future: [] }))
  }
  function undo() {
    last.current = {}
    setH(h => h.past.length ? { past: h.past.slice(0, -1), now: h.past.at(-1), future: [h.now, ...h.future] } : h)
  }
  function redo() {
    last.current = {}
    setH(h => h.future.length ? { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) } : h)
  }

  async function save(action) {
    setBusy(true)
    setNote('Saving…')
    try {
      if (action !== 'unpublish') {
        for (const k of isWelcome ? ['logo', 'favicon'] : ['desktop', 'mobile', 'logo', 'favicon']) {
          const url = now[k]
          if (url?.startsWith('blob:') && !stored.current.has(url)) {
            stored.current.set(url, await upload(files.current.get(url), p => setNote('Uploading ' + k + ': ' + p + '%')))
          }
        }
      }
      const config = resolve(now)
      const next = await api((isWelcome ? 'admin/welcome' : 'admin/websites/' + site.slug) + '/' + action, { revision: record.revision, config })
      setRecord(next)
      if (action !== 'unpublish') setSaved(JSON.stringify(config))
      setNote({ draft: 'Draft saved', publish: 'Published', unpublish: 'Unpublished' }[action] + ' at ' + new Date().toLocaleTimeString())
    } catch (e) {
      setNote(e.status === 401 ? 'Your session ended. Sign in again in another tab, then retry.' : e.message)
    }
    setBusy(false)
  }

  const image = k => <Upload key={k} kind={k} value={now[k]} set={(url, file) => {
    if (file) files.current.set(url, file)
    change({ [k]: url })
  }} />
  const shot = v => captures[now[v]] || mediaUrl(now[v])
  const field = (label, k, Tag = 'input') => <label>{label}
    <Tag value={now[k]} onChange={e => change({ [k]: e.target.value })} />
  </label>
  const lists = {
    background: Object.fromEntries(Object.entries(themes).map(([id, t]) => [id, t.name])),
    device: presets,
    info: names
  }
  const look = (k, id) => { setCandidate({ [k]: id }); setShowNew(true) }
  const open = (k, id) => { look(k, id); setModal(k); setBare(k === 'background') }
  const close = () => { setCandidate(null); setModal('') }
  const apply = () => { change(candidate); close() }
  const step = n => {
    const ids = Object.keys(lists[modal])
    look(modal, ids[(ids.indexOf(candidate[modal]) + n + ids.length) % ids.length])
  }

  const gallery = k => <div className="gallery">
    {Object.entries(lists[k]).map(([id, name]) => <article key={id} className={now[k] === id ? 'selected' : ''}>
      {k === 'device'
        ? <div className="shot" style={{ '--accent': defaults[now.background].accent, background: defaults[now.background].base }}>
          <div className={'devices tiny focus-both ' + id}>
            <div className="pair">
              {['desktop', 'mobile'].map(v => <div key={v} className={'frame ' + v}>
                <div className="screen">{now[v] && <img src={shot(v)} alt="" />}</div>
              </div>)}
            </div>
          </div>
        </div>
        : <img className={'shot ' + k} src={thumb(id)} alt={name + ' example'} />}
      <b>{name}</b>
      <small>{id}{now[k] === id && ', selected'}</small>
      {k === 'device' && <small>{about[id]}</small>}
      {k === 'background' && <span className="dots">{['base', 'shade', 'accent'].map(c => <i key={c} style={{ background: defaults[id][c] }} />)}</span>}
      <div className="actions">
        <button aria-label={'Preview ' + name} onClick={() => open(k, id)}>Preview</button>
        <button aria-label={'Apply ' + name} onClick={() => { change({ [k]: id }); setCandidate(null) }}>Apply</button>
      </div>
    </article>)}
  </div>

  const base = palette(withTheme(slide(now), now.background))
  const colour = (label, k) => {
    const value = (!now.match && now.custom[k]) || base[k]
    const set = v => change({ custom: { ...now.custom, [k]: v }, match: false })
    return <label key={k}>{label}
      <span className="colour">
        <input type="color" value={value} onChange={e => set(e.target.value)} />
        <input key={value} defaultValue={value} aria-label={label + ' HEX'} onChange={e => /^#[0-9a-f]{6}$/i.test(e.target.value) && set(e.target.value)} />
      </span>
    </label>
  }

  return <>
    <header className="actionbar">
      <div>
        <button className="back" disabled={busy} onClick={() => (!dirty || confirm('Leave without saving your changes?')) && back()}>
          <ArrowLeft size={14} />Back
        </button>
        <h1>{isWelcome ? 'Welcome Page' : now.title}</h1>
      </div>
      <span role="status">{(record.visible ? 'Published' : 'Unpublished') + '. ' + (note || (dirty ? 'Unsaved changes' : ''))}</span>
      <button onClick={undo} disabled={busy || !h.past.length}>Undo</button>
      <button onClick={redo} disabled={busy || !h.future.length}>Redo</button>
      <button onClick={() => setMode('full')}>Preview</button>
      <button disabled={busy || !record.published} onClick={() => change(normalize(record.published))}>Restore published</button>
      {!isWelcome && record.visible && <button disabled={busy} onClick={() => confirm('Hide this website from visitors?') && save('unpublish')}>Unpublish</button>}
      <button disabled={busy} onClick={() => save('draft')}>Save draft</button>
      <button className="main" disabled={busy} onClick={() => save('publish')}>Publish</button>
    </header>

    <PreviewStage
      frame={frame} box={box} width={width} view={view} setView={setView}
      mode={mode} setMode={setMode} scrolled={scrolled}
      modal={modal} candidate={candidate} lists={lists} bare={bare} setBare={setBare}
      showNew={showNew} setShowNew={setShowNew}
      paused={paused} setPaused={setPaused} run={run} setRun={setRun} reset={reset} setReset={setReset}
      step={step} apply={apply} close={close}
    />

    <EditorPanels
      tab={tab} setTab={setTab} isWelcome={isWelcome} now={now} change={change}
      field={field} image={image} colour={colour} gallery={gallery}
    />
  </>
}
