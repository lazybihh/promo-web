import DetailsPage from './details/DetailsPage'
import {guides} from './details/content'
import Dock from './components/Dock'
import { useLayoutEffect, useCallback, useEffect, useRef, useState, useMemo } from 'react'
import {transition,useSceneCache} from './showMotion'
import { slides as all } from './shared/projects'
import {toSlide, welcomeSlide} from './shared/site'
import {withTheme} from './themes/presets'
import { layouts } from './layouts'
import './App.css'

// `enabled` and `order` let a future admin hide and reorder sections.
// The server adds window.__SITE__; standalone builds use the built-in defaults.
const remote = globalThis.__SITE__
const merged = !remote ? all : [welcomeSlide(globalThis.__WELCOME__,globalThis.__SETTINGS__), ...remote.filter(r => r.config).map(toSlide)]
const published = merged.filter(s => s.enabled !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const EMPTY={}
export default function App({choices=EMPTY,initial=0,overrides=EMPTY}) {
  const slides=useMemo(()=>published.map(s=>withTheme({...s,...overrides[s.id]},choices[s.id])),[choices,overrides])
  const [details,openDetails]=useState(null)
  const [active, setActive] = useState(initial)
  const animation=useRef(), root = useRef(), track = useRef(), current = useRef(initial)

  const cached=useSceneCache(active,slides.length,details,root)
  useLayoutEffect(()=>()=>animation.current?.(),[])
  useLayoutEffect(()=>{if(track.current)track.current.style.transform='translateX(-'+100*initial+'%)'},[initial])
  const go = useCallback((to, direct = false) => {
    const next = Math.max(0, Math.min(slides.length - 1, to))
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
  }, [slides.length])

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
          <Layout warm={cached.includes(i)} data={Object.hasOwn(guides,s.id)?{...s,openDetails:()=>openDetails(s.id)}:s} active={!details && i === active} near={Math.abs(i - active) < 2} next={slides.length>1?()=>go(1):null} />
        </section>
      })}
    </div>
    <Dock slides={slides} active={active} go={go}/>
  </main>
  {details && <DetailsPage id={details} sites={slides.filter(s=>Object.hasOwn(guides,s.id))} next={openDetails} close={()=>{
    go(slides.findIndex(s=>s.id===details))
    openDetails(null)
  }}/> }
  </>
}
