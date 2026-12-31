import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import Background from '../themes/Background'
import {welcome} from '@arc/shared/site'
import {withTheme} from '../themes/presets'
import {layouts} from '../layouts'
import DetailsPage from '../details/DetailsPage'
import {guides} from '../details/content'
import Dock from '../components/Dock'
import '../App.css'
import './Preview.css'

// Pause holds every animation frame in this iframe, so the public components need no changes.
let paused=false,count=0,seen=0
const jobs=new Map(),frame=window.requestAnimationFrame.bind(window)
window.requestAnimationFrame=cb=>{jobs.set(++count,cb);return count}
window.cancelAnimationFrame=id=>jobs.delete(id)
frame(function pump(t){
 frame(pump)
 if(!paused)for(const id of [...jobs.keys()]){const cb=jobs.get(id);if(cb){jobs.delete(id);cb(t)}}
})
const extent=p=>p.scrollHeight-p.clientHeight
const screens=()=>[...document.querySelectorAll('.screen')]

// Runs inside the editor's iframe, so media queries and viewport units are real.
export default function Preview(){
 const [s,set]=useState(null)
 const held=useRef([])
 // Put screenshots back where they were: a theme or layout change would otherwise restart them.
 useLayoutEffect(()=>{screens().forEach((p,i)=>p.scrollTop=(held.current[i]||0)*extent(p))},[s])
 useEffect(()=>{
  const get=e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.id){paused=e.data.paused;held.current=e.data.reset!==seen?[]:screens().map(p=>p.scrollTop/(extent(p)||1));seen=e.data.reset;set(e.data)}}
  addEventListener('message',get)
  parent.postMessage('preview-ready',location.origin)
  return ()=>removeEventListener('message',get)
 },[])
 if(!s)return null
 const d=withTheme(s,s.background)
 const all=d.id==='welcome'?[d,...s.others.sort((a,b)=>a.order-b.order)]:[s.welcome||welcome,...[...s.others,d].sort((a,b)=>a.order-b.order)]
 const t=d.theme, Layout=layouts[d.layout]
 if(s.showDetails&&Object.hasOwn(guides,d.id))return <DetailsPage id={d.id} sites={[d]} close={()=>{}}/>
 if(s.bare)return <main className="deck"><Background key={d.background} id={d.background} active/></main>
 return <main className="deck"><div className="track">
  <section className="slide" style={{'--bg':t.bg,'--ink':t.ink,'--accent':t.accent,'--on-accent':t.onAccent}}>
   <Layout key={d.id+s.reset} data={d} active near next={all.length>1?()=>{}:null}/>
  </section></div>
  <Dock slides={all} active={all.indexOf(d)} go={()=>{}}/>
 </main>
}
