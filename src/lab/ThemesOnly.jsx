import {useEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource/dm-sans/latin-600.css'
import {themes} from '../config/backgroundRegistry'
import {defaults} from '../config/backgroundDefaults'
import Background from '../components/backgrounds/BackgroundRenderer'
import './ThemesOnly.css'
const ids=Object.keys(themes)
function Review(){
 const [id,pick]=useState(ids.includes(location.hash.slice(1))?location.hash.slice(1):ids[0])
 const [hidden,hide]=useState(false)
 const touch=useRef(null)
 const c=defaults[id]
 function step(n){pick(old=>ids[(ids.indexOf(old)+n+ids.length)%ids.length])}
 useEffect(()=>{
  function key(e){
   if(e.key==='ArrowLeft')step(-1)
   if(e.key==='ArrowRight')step(1)
   if(e.key.toLowerCase()==='h')hide(v=>!v)
   if(e.key==='Escape')hide(false)
   if(/^[0-9]$/.test(e.key))pick(ids[(Number(e.key)+9)%10])
  }
  addEventListener('keydown',key)
  return ()=>removeEventListener('keydown',key)
 },[])
 function down(e){if(!e.target.closest('button'))touch.current=[e.clientX,e.clientY]}
 function up(e){
  if(!touch.current)return
  const [x,y]=touch.current
  touch.current=null
  const dx=e.clientX-x,dy=e.clientY-y
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))step(dx<0?1:-1)
  else if(Math.hypot(dx,dy)<10)hide(v=>!v)
 }
 return <main style={{color:c.ink,background:c.base,'--base':c.base}} onPointerDown={down} onPointerUp={up} onPointerCancel={()=>touch.current=null}>
  <Background key={id} id={id} active/>
  {!hidden&&<>
   <header><div aria-live="polite"><span>{id}</span>{themes[id].name}</div><button onClick={()=>hide(true)}>Hide controls</button></header>
   <nav aria-label="Themes">
    <button aria-label="Previous" onClick={()=>step(-1)}>←</button>
    {ids.map(k=><button key={k} title={themes[k].name} aria-label={k+' '+themes[k].name} aria-pressed={k===id} onClick={()=>pick(k)}>
     <i style={{background:'linear-gradient(130deg,'+defaults[k].base+','+defaults[k].shade+' 65%,'+defaults[k].accent+')'}}/>{k.slice(1)}
    </button>)}
    <button aria-label="Next" onClick={()=>step(1)}>→</button>
   </nav>
  </>}
 </main>
}
createRoot(document.getElementById('root')).render(<Review/>)
