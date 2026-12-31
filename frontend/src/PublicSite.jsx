import DetailsPage from './details/DetailsPage'
import Dock from './components/Dock'
import { useLayoutEffect, useCallback, useEffect, useRef, useState, useMemo } from 'react'
import {transition,useSceneCache} from './showMotion'
import { slides as all } from '@arc/shared/projects'
import { toSlide, welcomeSlide, branding as defaultBranding } from '@arc/shared/site'
import { mediaUrl } from './services/api'
import { getPublicSite } from './services/websiteService'
import { getPublicBranding } from './services/settingsService'
import {withTheme} from './themes/presets'
import { layouts } from './layouts'
import { publicHref, publicUrl, readPublicPath, matchPublicPath } from './publicRoutes'
import './App.css'

// `enabled` and `order` let a future admin hide and reorder sections.
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const EMPTY = {}

function applyBranding(settings = defaultBranding) {
  document.title = settings.seoTitle || settings.siteName || document.title
  if (settings.seoDescription) {
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta) }
    meta.content = settings.seoDescription
  }
  if (settings.favicon) {
    let link = document.querySelector('link[rel="icon"]')
    if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link) }
    link.href = mediaUrl(settings.favicon)
  }
}

export default function App(props) {
 const [data, setData] = useState(() => {
  if (__STANDALONE__) return { sites: null, welcome: null, settings: defaultBranding }
  if (globalThis.__SITE__) return { sites: globalThis.__SITE__, welcome: globalThis.__WELCOME__ || null, settings: globalThis.__SETTINGS__ || defaultBranding }
  return null
 })
 useEffect(() => {
  if (data) return
  let live = true
  Promise.all([getPublicSite(), getPublicBranding()])
   .then(([sites, b]) => { if (live) setData({ sites, welcome: b.welcome, settings: b.settings || defaultBranding }) })
   .catch(error => { console.warn('Arc Studio: the API could not be reached, showing built-in content.', error); if (live) setData({ sites: null, welcome: null, settings: defaultBranding }) })
  return () => { live = false }
 }, [data])
 useEffect(() => { if (data) applyBranding(data.settings) }, [data])
 if (!data) return null
 return <Deck {...props} data={data}/>
}

function Deck({choices=EMPTY,initial,overrides=EMPTY,data}) {
 const published=useMemo(()=>{
  const merged = data.sites
   ? [welcomeSlide(data.welcome, data.settings), ...data.sites.filter(r => r.config).map(toSlide)]
   : all
  return merged.filter(s => s.enabled !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
 },[data])
 const slides=useMemo(()=>published.map(s=>withTheme({...s,...overrides[s.id]},choices[s.id])),[published,choices,overrides])
  // Lab previews explicitly supply an initial slide and never alter public history.
  const routed=initial===undefined
  const entry=useRef(routed?matchPublicPath(readPublicPath(location),slides):{id:slides[initial]?.id||'welcome',detail:false})
  const start=Math.max(0,slides.findIndex(s=>s.id===entry.current.id))
  const [details,openDetails]=useState(entry.current.detail?entry.current.id:null)
  const [active, setActive] = useState(start)
  const animation=useRef(), root = useRef(), track = useRef(), current = useRef(start)
  const route=(id,detail=false,replace=false,fromHero=false)=>{
    if(!routed)return
    const href=publicHref(id,detail)
    const here=location.pathname+(location.protocol==='file:'?location.search+location.hash:'')
    if(href===here)return
    history[replace?'replaceState':'pushState']({arc:true,fromHero},'',href)
  }

  const cached=useSceneCache(active,slides.length,details,root)
  useLayoutEffect(()=>()=>animation.current?.(),[])
  useLayoutEffect(()=>{if(track.current)track.current.style.transform='translateX(-'+100*start+'%)';if(routed)route(entry.current.id,entry.current.detail,true)},[])
  const go = useCallback((to, direct = false, writeUrl = true) => {
    const next = Math.max(0, Math.min(slides.length - 1, to))
    if(writeUrl){openDetails(null);route(slides[next].id)}
    if (next === current.current) return
    const previous=current.current
    const jump=direct || Math.abs(next-previous)>1
    animation.current?.()
    const flow=track.current.children[next].querySelector('.showFlow')
    if(flow)flow.scrollTop=0
    current.current=next
    const finish=()=>{
      animation.current=null
      if(!root.current)return
      delete root.current.dataset.moving
      root.current.dispatchEvent(new Event('slideSettled'))
    }
    track.current.style.transform='translateX(-'+100*next+'%)'
    if(still() || !track.current.animate)finish()
    else {
      root.current.dataset.moving='true'
      animation.current=transition(track.current,previous,next,jump,finish)
    }
    setActive(next)
  }, [slides,routed])

  const showDetails=id=>{
    const index=slides.findIndex(s=>s.id===id&&s.id!=='welcome')
    if(index<0)return
    go(index,true,false)
    route(id,true,false,true)
    openDetails(id)
  }
  const closeDetails=()=>{
    if(routed&&history.state?.fromHero){history.back();return}
    route(details,false)
    openDetails(null)
  }
  useEffect(()=>{
    if(!routed)return
    const restore=()=>{
      const found=matchPublicPath(readPublicPath(location),slides)
      go(Math.max(0,slides.findIndex(s=>s.id===found.id)),true,false)
      openDetails(found.detail?found.id:null)
    }
    addEventListener('popstate',restore)
    return ()=>removeEventListener('popstate',restore)
  },[slides,go,routed])
  useEffect(()=>{
    if(!routed)return
    const name=slides[active]?.name
    const base=data.settings?.seoTitle||data.settings?.siteName||'Arc Studio'
    document.title=active===0?base:(name+(details?' — Details':'')+' | '+base)
  },[active,details,slides,data.settings,routed])

  useEffect(() => {
    const el = root.current
    let sum = 0, locked = false, timer, start
    const vertical = matchMedia('(max-width: 700px) and (orientation: portrait)')
    const wheel = e => {
      if (vertical.matches && e.target.closest('.show') && Math.abs(e.deltaY)>=Math.abs(e.deltaX)) return
      if (locked) {
        clearTimeout(timer)
        timer=setTimeout(()=>{sum=0;locked=false},235)
        return
      }
      if (e.target.closest('.story,.welcome-copy')?.scrollHeight > e.target.closest('.story,.welcome-copy')?.clientHeight && Math.abs(e.deltaY)>Math.abs(e.deltaX)) return
      if (document.querySelector('dialog[open]') || e.ctrlKey || e.target.closest('.device-controls,.siteDock')) return
      const screen = e.target.closest('.screen')
      // A scrollable preview keeps its own wheel input, even at its ends.
      if (screen && screen.scrollHeight > screen.clientHeight) return
      // One gesture moves one slide: stay locked until trackpad inertia goes quiet.
      clearTimeout(timer); timer = setTimeout(() => { sum = 0; locked = false }, 235)

      sum += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 40 : 1)
      if (Math.abs(sum) > 40) { locked = true; go(current.current + Math.sign(sum)) }
    }
    const key = e => {
      if (document.querySelector('dialog[open]') || e.target.closest('select, input, .screen')) return
      if(vertical.matches && ['PageDown','PageUp','Home','End'].includes(e.key) && track.current.children[current.current].querySelector('.showFlow'))return
      const to = { ArrowRight: current.current + 1, ArrowLeft: current.current - 1, PageDown: current.current + 1, PageUp: current.current - 1, Home: 0, End: slides.length - 1 }[e.key]
      if (to === undefined || (e.target.closest('.screen') && !e.key.startsWith('Arrow'))) return
      e.preventDefault(); if (!e.repeat) go(to)
    }
    const down = e => { start = !e.target.closest('.device-controls,.siteDock') && e.touches.length === 1 ? e.touches[0] : null }
    const cancel = () => { start=null }
    const up = e => {
      if (!start) return
      const dx = e.changedTouches[0].clientX - start.clientX, dy = e.changedTouches[0].clientY - start.clientY
      start = null
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) go(current.current - Math.sign(dx))
    }
    el.addEventListener('wheel', wheel, { passive: true })
    el.addEventListener('touchstart', down, { passive: true })
    el.addEventListener('touchcancel',cancel,{passive:true})
    el.addEventListener('touchend', up, { passive: true })
    addEventListener('keydown', key)
    return () => { clearTimeout(timer); el.removeEventListener('touchcancel',cancel); el.removeEventListener('wheel', wheel); el.removeEventListener('touchstart', down); el.removeEventListener('touchend', up); removeEventListener('keydown', key) }
  }, [go])

  return <><main ref={root} className="deck" aria-roledescription="carousel">
    <div ref={track} className="track">
      {slides.map((s, i) => {
        const Layout = layouts[s.layout]
        const v = s.theme
        return <section key={s.id} className="slide" aria-label={s.name} inert={i !== active}
          style={{ '--bg': v.bg, '--ink': v.ink, '--accent': v.accent, '--on-accent': v.onAccent, '--display': v.font, backgroundImage: v.image && `url(${v.image})` }}>
          <Layout warm={cached.includes(i)} data={s.id!=='welcome'?{...s,shareUrl:routed?publicUrl(s.id):undefined,openDetails:()=>showDetails(s.id)}:s} active={!details && i === active} near={Math.abs(i - active) < 2} next={slides.length>1?()=>go(1):null} />
        </section>
      })}
    </div>
    <Dock slides={slides} active={active} go={go}/>
  </main>
  {details && <DetailsPage key={details} id={details} sites={slides.filter(s=>s.id!=='welcome')} shareUrl={routed?publicUrl(details,true):undefined} close={closeDetails}/> }
  </>
}
