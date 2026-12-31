import { useEffect, useRef, useState } from 'react'
import { themes, defaults, withTheme } from '../themes/presets'
import { names, palette } from '../information/settings'
import { presets } from '../components/Devices'
import { guides } from '../details/content'
import PresetGallery, { details } from './PresetGallery'
import { mediaUrl } from '../services/api'
import { saveWebsiteDraft, publishWebsite, unpublishWebsite } from '../services/websiteService'
import { saveWelcomeDraft, publishWelcome } from '../services/settingsService'
import { uploadImage } from '../services/uploadService'
import Upload from './Upload'
import { toSlide, welcomeSlide } from '@arc/shared/site'
import { captures } from '../components/captures'
import PreviewStage from './PreviewStage'
import EditorToolbar from './EditorToolbar'
import EditorPanels from './EditorPanels'
import './forms.css'
import './Editor.css'

// Website and welcome editor. It holds edit history, uploads and save actions,
// while EditorToolbar, PreviewStage and EditorPanels draw the top bar, live iframe and forms.
export default function Editor({ site, others, back, branding, welcome }) {
  // Files waiting for the next save, and where each one landed once uploaded.
  const isWelcome = site.slug === 'welcome'
  const files = useRef(new Map()), stored = useRef(new Map())
  const normalize = c => isWelcome ? { ...c } : {
    details: '', detailsUrl: '', autoScroll: true, defaultFocus: 'auto', allowExpand: true,
    heroFeatures: true, heroStats: true, sharing: true, detailLayout: '', ...c
  }
  const [h, setH] = useState(() => ({ past: [], now: normalize(site.draft), future: [] }))
  useEffect(() => () => { for (const url of files.current.keys()) URL.revokeObjectURL(url) }, [])
  const [record, setRecord] = useState(site), [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(() => JSON.stringify(h.now))
  // Which category is open, and which section inside Design and Content.
  const [at, setAt] = useState({ group: 'Design', Design: 'Background', Content: isWelcome ? 'Welcome' : 'Website' })
  const [bare, setBare] = useState(false)
  const [paused, setPaused] = useState(false), [reset, setReset] = useState(0)
  const [note, setNote] = useState(''), [failed, setFailed] = useState(false)
  const frame = useRef(), last = useRef({})
  const now = h.now

  const resolve = c => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, stored.current.get(v) || v]))
  const dirty = JSON.stringify(resolve(now)) !== saved
  const showBare = bare && at.group === 'Design' && at.Design === 'Background'
  const showDetails = at.group === 'Design' && at.Design === 'Detail Page'
  const latest = useRef()
  const slide = config => isWelcome
    ? welcomeSlide(config, branding)
    : toSlide({ slug: site.slug, order: record.order, config })
  latest.current = {
    ...slide(now), paused, reset, bare: showBare, showDetails,
    others: others.map(w => toSlide({ ...w, config: w.published })),
    welcome: welcomeSlide(welcome, branding)
  }
  const send = () => frame.current?.contentWindow.postMessage(latest.current, location.origin)
  useEffect(send, [now, paused, reset, showBare, showDetails])

  useEffect(() => {
    const ready = e => {
      if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data === 'preview-ready') send()
    }
    addEventListener('message', ready)
    return () => removeEventListener('message', ready)
  }, [])

  useEffect(() => {
    if (!dirty) return
    const warn = e => e.preventDefault()
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [dirty])

  // Typing in one field within 800 ms counts as a single undo step. Preset clicks pass merge = false.
  function change(patch, mergeable = true) {
    if (busy) return
    const k = Object.keys(patch).join(), t = Date.now()
    const merge = mergeable && last.current.k === k && t - last.current.t < 800
    last.current = mergeable ? { k, t } : {}
    clearNote()
    setH(h => ({ past: merge ? h.past : [...h.past, h.now], now: { ...h.now, ...patch }, future: [] }))
  }
  function clearNote() { setNote(''); setFailed(false) }
  function undo() {
    last.current = {}
    clearNote()
    setH(h => h.past.length ? { past: h.past.slice(0, -1), now: h.past.at(-1), future: [h.now, ...h.future] } : h)
  }
  function redo() {
    last.current = {}
    clearNote()
    setH(h => h.future.length ? { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) } : h)
  }

  async function save(action) {
    setBusy(true)
    setFailed(false)
    setNote('Saving…')
    try {
      if (action !== 'unpublish') {
        for (const k of isWelcome ? ['logo', 'favicon'] : ['desktop', 'mobile', 'logo', 'favicon']) {
          const url = now[k]
          if (url?.startsWith('blob:') && !stored.current.has(url)) {
            stored.current.set(url, await uploadImage(files.current.get(url), p => setNote('Uploading ' + k + ': ' + p + '%')))
          }
        }
      }
      const config = resolve(now)
      const payload = { revision: record.revision, config }
      const next = await (isWelcome
        ? { draft: saveWelcomeDraft, publish: publishWelcome }[action](payload)
        : { draft: saveWebsiteDraft, publish: publishWebsite, unpublish: unpublishWebsite }[action](site.slug, payload))
      setRecord(next)
      if (action !== 'unpublish') setSaved(JSON.stringify(config))
      setNote({ draft: 'Draft saved', publish: 'Published', unpublish: 'Unpublished' }[action] + ' at ' + new Date().toLocaleTimeString())
    } catch (e) {
      setFailed(true)
      setNote(e.status === 401 ? 'Your session ended. Sign in again in another tab, then retry.'
        : e.status === 409 ? 'Save conflict: ' + e.message + ' Your edits are still on screen. Copy them first, because reloading discards them.'
        : 'Save failed: ' + e.message + ' Your edits are still on screen.')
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
    info: names,
    detailLayout: details
  }
  const choose = (k, id) => now[k] !== id && change({ [k]: id }, false)

  const hasDetails = Object.hasOwn(guides, site.slug)
  const gallery = k => <PresetGallery
    kind={k} items={lists[k]} busy={busy} now={now} shot={shot} choose={choose}
    selected={k === 'detailLayout' ? now.detailLayout || (hasDetails ? Object.keys(details)[guides[site.slug].layout] : '') : now[k]}
    locked={k === 'detailLayout' && !hasDetails}
  />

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

  // Current choices, shown under the Design section buttons.
  const current = {
    Background: lists.background[now.background],
    Devices: lists.device[now.device],
    Information: lists.info[now.info],
    'Detail Page': hasDetails ? details[now.detailLayout || Object.keys(details)[guides[site.slug].layout]] : 'Not available',
    Colours: now.match ? 'Match theme' : 'Custom'
  }
  const status = busy || failed ? note : dirty ? 'Unsaved changes' : note || 'No unsaved changes'

  return <div className="editor">
    <EditorToolbar
      title={isWelcome ? 'Welcome Page' : now.title} live={record.visible}
      status={status} failed={failed} busy={busy}
      canUndo={!!h.past.length} canRedo={!!h.future.length}
      canRestore={!!record.published} canUnpublish={!isWelcome && record.visible}
      back={() => (!dirty || confirm('Leave without saving your changes?')) && back()}
      undo={undo} redo={redo}
      restore={() => change(normalize(record.published), false)}
      unpublish={() => confirm('Hide this website from visitors?') && save('unpublish')}
      saveDraft={() => save('draft')} publish={() => save('publish')}
    />

    <div className={at.group === 'Design' && at.Design !== 'Colours' ? 'workspace picking' : 'workspace'}>
      <PreviewStage frame={frame} paused={paused} setPaused={setPaused} resetPosition={() => setReset(reset + 1)}>
        {at.group === 'Design' && at.Design === 'Background' &&
          <button aria-pressed={bare} onClick={() => setBare(!bare)}>Background only</button>}
      </PreviewStage>

      <EditorPanels
        at={at} setAt={setAt} isWelcome={isWelcome} current={current} now={now} change={change}
        field={field} image={image} colour={colour} gallery={gallery}
      />
    </div>
  </div>
}
