import {useState,useEffect} from 'react'
import {defaults} from '../config/backgroundDefaults'
import {themes} from '../config/backgroundRegistry'
import {slides} from '../data/projects'
import Background from '../components/backgrounds/BackgroundRenderer'
import App from '../App'
import './lab.css'

const ids=Object.keys(themes)
const sites=slides.filter(s=>s.enabled!==false).sort((a,b)=>a.order-b.order)
const key='arc:fixed-themes:v1'
function read(){
 try{
  const stored=JSON.parse(localStorage.getItem(key)||'{}')
  return Object.fromEntries(sites.filter(s=>ids.includes(stored[s.id])).map(s=>[s.id,stored[s.id]]))
 }catch{return {}}
}
export default function Lab(){
 const [site,setSite]=useState(0),[choices,save]=useState(read),[copy,show]=useState(true)
 const [preview,setPreview]=useState(false),[temporary,temp]=useState(false)
 const selected=sites[site],id=choices[selected.id]||selected.background,c=defaults[id]
 function choose(value){
  const next={...choices,[selected.id]:value}
  save(next)
  try{localStorage.setItem(key,JSON.stringify(next))}catch{temp(true)}
 }
 function step(dir){choose(ids[(ids.indexOf(id)+dir+ids.length)%ids.length])}
 useEffect(()=>{
  function keys(e){
   if(e.key==='Escape')setPreview(false)
   if(preview||e.target.matches('select')||e.repeat)return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft')step(e.key==='ArrowRight'?1:-1)
  }
  window.addEventListener('keydown',keys)
  return ()=>window.removeEventListener('keydown',keys)
 })
 if(preview)return <><App choices={choices} initial={site}/><button className="returnLab" onClick={()=>setPreview(false)}>← Themes</button></>
 const [first,...last]=themes[id].name.split(' ')
 return <main className="lab" style={{color:c.ink,background:c.base,'--paper':c.base}}>
  <Background id={id} active/>
  <header><strong>Arc Studio</strong><div>
   <select aria-label="Website" value={site} onChange={e=>setSite(+e.target.value)}>
    {sites.map((s,i)=><option key={s.id} value={i}>{s.name}</option>)}
   </select>
   <button onClick={()=>show(!copy)}>{copy?'Hide text':'Show text'}</button>
   <button className="viewSite" onClick={()=>setPreview(true)}>Preview site ↗</button>
  </div></header>
  {copy&&<article aria-live="polite"><h1>{first}<br/><em>{last.join(' ')}</em></h1>
   <p>{temporary?'Session only':'Selected for'} · {selected.name}</p>
  </article>}
  <footer aria-label="Theme selection">
   <button aria-label="Previous theme" onClick={()=>step(-1)}>←</button>
   {ids.map(k=><button className="swatch" title={themes[k].name} aria-label={themes[k].name} key={k} aria-pressed={id===k} onClick={()=>choose(k)}><i style={{background:'linear-gradient(130deg,'+defaults[k].base+' 12%,'+defaults[k].shade+' 66%,'+defaults[k].accent+')'}}/></button>)}
   <button aria-label="Next theme" onClick={()=>step(1)}>→</button>
  </footer>
 </main>
}
