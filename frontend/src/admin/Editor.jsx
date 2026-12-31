import { useEffect, useRef, useState } from 'react'
import { themes, defaults, withTheme } from '../themes/presets'
import { names, palette } from '../information/settings'
import { presets } from '../components/Devices'
import { detailLayoutFor } from '../details/detailConfig'
import { detailMediaRefs, mapDetailMedia } from '../../../shared/detailMedia.js'
import BackgroundPanel from './BackgroundPanel'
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
export default function Editor({ site, others, back, branding, welcome, guardRef }) {
  // Files waiting for the next save, and where each one landed once uploaded.
  const isWelcome = site.slug === 'welcome'
  const files = useRef(new Map()), stored = useRef(new Map())
  const backdrop = { bgMode: 'preset', bgImage: '', bgImageMobile: '', bgVideo: '', bgVideoMobile: '', bgPoster: '', bgFit: 'cover', bgPosition: 'center', bgOverlay: '#000000', bgOpacity: 40 }
  const normalize = c => isWelcome ? { ...backdrop, ...c } : {
    ...backdrop,
    details: '', detailsUrl: '', autoScroll: true, syncScroll: true, defaultFocus: 'auto', scrollSpeed: 'normal', backgroundMotion: 'animated', allowExpand: true,
    heroFeatures: true, heroStats: true, sharing: true, detailLayout: '', featureIconStyle: 'outline', detailContent: null, ...c
  }
  const [h, setH] = useState(() => ({ past: [], now: normalize(site.draft), future: [] }))
  useEffect(() => () => { for (const url of files.current.keys()) URL.revokeObjectURL(url) }, [])
  const [record, setRecord] = useState(site), [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(() => JSON.stringify(h.now))
  // Which category is open, and which section inside Design and Content.
  const [at, setAt] = useState({ group: 'Design', Design: 'Background', Content: isWelcome ? 'Welcome' : 'Website', 'Detail Page':'Intro' })
  const [bare, setBare] = useState(false)
  const [paused, setPaused] = useState(false), [reset, setReset] = useState(0)
  const [note, setNote] = useState(''), [failed, setFailed] = useState(false)
  const frame = useRef(), last = useRef({})
  const now = h.now

  const asset = v => stored.current.get(v) || v
  const resolve = c => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, k==='detailContent'?mapDetailMedia(v,asset):asset(v)]))
  const dirty = JSON.stringify(resolve(now)) !== saved
  useEffect(()=>{
    if(!guardRef)return
    guardRef.current=()=>!busy&&(!dirty||confirm('Leave without saving your changes?'))
    return ()=>{guardRef.current=null}
  },[guardRef,dirty,busy])
  const showBare = bare && at.group === 'Design' && at.Design === 'Background'
  const showDetails = at.group === 'Detail Page' || (at.group === 'Design' && at.Design === 'Detail Page')
  const detailSection = at.group==='Detail Page'?at['Detail Page']:'Layout'
  const latest = useRef()
  const slide = config => isWelcome
    ? welcomeSlide(config, branding)
    : toSlide({ slug: site.slug, order: record.order, config })
  latest.current = {
    ...slide(now), paused, reset, bare: showBare, showDetails, detailSection,
    others: others.map(w => toSlide({ ...w, config: w.published })),
    welcome: welcomeSlide(welcome, branding)
  }
  const send = () => frame.current?.contentWindow.postMessage(latest.current, location.origin)
  useEffect(send, [now, paused, reset, showBare, showDetails, detailSection])

  useEffect(() => {
    const ready = e => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return
      if(e.data==='preview-ready')send()
      if(e.data==='preview-home')setAt(a=>({...a,group:'Content'}))
      if(e.data==='preview-details'&&!isWelcome)setAt(a=>({...a,group:'Detail Page','Detail Page':'Intro'}))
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
    const k = typeof mergeable==='string'?mergeable:Object.keys(patch).join(), t = Date.now()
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
        for (const k of [...(isWelcome ? [] : ['desktop', 'mobile']), 'logo', 'favicon', 'bgImage', 'bgImageMobile', 'bgVideo', 'bgVideoMobile', 'bgPoster']) {
          const url = now[k]
          if (url?.startsWith('blob:') && !stored.current.has(url)) {
            stored.current.set(url, await uploadImage(files.current.get(url), p => setNote('Uploading ' + k + ': ' + p + '%')))
          }
        }
        for(const url of detailMediaRefs(now)){
          if(url.startsWith('blob:')&&!stored.current.has(url))stored.current.set(url,await uploadImage(files.current.get(url),p=>setNote('Uploading detail image: '+p+'%')))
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

  const image = k => <Upload key={k} kind={k} value={now[k]} disabled={busy} set={(url, file) => {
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

  const hasDetails = !isWelcome
  const selectedDetail=detailLayoutFor(slide(now))
  const gallery = k => <PresetGallery
    kind={k} items={lists[k]} busy={busy} now={now} shot={shot} choose={choose}
    selected={k === 'detailLayout' ? selectedDetail : now[k]}
    locked={k === 'detailLayout' && !hasDetails}
  />

  const base = palette(withTheme(slide(now), now.background))
  // Current choices, shown under the Design section buttons.
  const current = {
    Background: lists.background[now.background],
    Devices: lists.device[now.device],
    Information: lists.info[now.info],
    'Detail Page': hasDetails ? details[selectedDetail] : 'Not available',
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

    <div className="workspace">
      <PreviewStage frame={frame} paused={paused} setPaused={setPaused} resetPosition={() => setReset(reset + 1)}/>

      <EditorPanels
        at={at} setAt={setAt} isWelcome={isWelcome} current={current} now={now} change={change}
        field={field} image={image} base={base} busy={busy} site={slide(now)} addFile={(url,file)=>files.current.set(url,file)}
        gallery={k => k !== 'background' ? gallery(k) : <BackgroundPanel now={now} change={change} bare={bare} setBare={setBare} addFile={(url, file) => files.current.set(url, file)}>{gallery(k)}</BackgroundPanel>}
      />
    </div>
  </div>
}
