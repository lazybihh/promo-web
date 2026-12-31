import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import Background from '../themes/Background'
import {welcome} from '@arc/shared/site'
import {withTheme} from '../themes/presets'
import {layouts} from '../layouts'
import DetailsPage from '../details/DetailsPage'
import Dock from '../components/Dock'
import '../App.css'
import './Preview.css'

const extent=p=>p.scrollHeight-p.clientHeight
const screens=()=>[...document.querySelectorAll('.screen')]

// Runs inside the editor's iframe, so media queries and viewport units are real.
export default function Preview(){
 const [s,set]=useState(null)
 const held=useRef([]), seen=useRef(0)
 // Put screenshots back where they were: a theme or layout change would otherwise restart them.
 useLayoutEffect(()=>{screens().forEach((p,i)=>p.scrollTop=(held.current[i]||0)*extent(p))},[s])
 useEffect(()=>{
  const get=e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.id){held.current=e.data.reset!==seen.current?[]:screens().map(p=>p.scrollTop/(extent(p)||1));seen.current=e.data.reset;set(e.data)}}
  addEventListener('message',get)
  parent.postMessage('preview-ready',location.origin)
  return ()=>removeEventListener('message',get)
 },[])
 if(!s)return null
 const d=withTheme(s,s.background)
 const all=d.id==='welcome'?[d,...s.others.sort((a,b)=>a.order-b.order)]:[s.welcome||welcome,...[...s.others,d].sort((a,b)=>a.order-b.order)]
 const t=d.theme, Layout=layouts[d.layout]
 if(s.showDetails&&d.id!=='welcome')return <DetailsPage id={d.id} sites={[d]} close={()=>parent.postMessage('preview-home',location.origin)} previewSection={s.detailSection} reset={s.reset} preview/>
 if(s.bare)return <main className="deck"><Background key={d.background} id={d.background} media={d} paused={s.paused} active/></main>
 return <main className="deck"><div className="track">
  <section className="slide" style={{'--bg':t.bg,'--ink':t.ink,'--accent':t.accent,'--on-accent':t.onAccent}}>
   <Layout key={d.id} data={d.id==="welcome"?d:{...d,openDetails:()=>parent.postMessage("preview-details",location.origin)}} active near next={all.length>1?()=>{}:null}/>
  </section></div>
  <Dock slides={all} active={all.indexOf(d)} go={()=>{}}/>
 </main>
}
