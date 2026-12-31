import {useRef,useLayoutEffect} from 'react'
import {captures} from './captures'
import {mediaUrl} from '../services/api'
import './Dock.css'

// Square source windows in the shipped desktop captures.
const marks={genzes:[54,79,68],webmok:[130,-1,190],'multiclout-jobs':[95,83,56]}
function Mark({site}){
 // The built-in crop only fits the original screenshot.
 const crop=site.shots?.desktop==='previews/'+site.id+'-desktop.jpg'&&marks[site.id]
 const own=mediaUrl(site.favicon||site.logo)
 if(own)return <img src={own} alt="" draggable="false" width="20" height="20"/>
 if(site.id==='welcome')return <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="M3 19 12 3l9 16h-4l-5-9-5 9z" fill="currentColor"/><path d="m10 17 2-4 2 4z" fill="currentColor"/></svg>
 if(!crop)return <b aria-hidden="true">{site.name.slice(0,1)}</b>
 const [x,y,size]=crop
 return <i className={'brandMark '+site.id} style={{backgroundImage:'url('+captures[site.shots.desktop]+')',backgroundSize:2025*18/size+'px auto',backgroundPosition:(2-x*18/size)+'px '+(2-y*18/size)+'px'}}/>
}
function Chevron({back}){
 return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={back?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}/></svg>
}
export default function Dock({slides,active,go}){
 const rail=useRef(),marker=useRef(),drag=useRef(),skip=useRef(false)
 const t=slides[active].theme
 useLayoutEffect(()=>{
  const r=rail.current,selected=r.querySelector('[aria-current]')
  function place(animated=false){
   const {offsetLeft:left,offsetWidth:width}=selected
   const style=marker.current.style
   style.width=width+'px';style.transform='translateX('+left+'px)'
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
   r.scrollTo({left:left+(width-r.clientWidth)/2,behavior:animated&&!reduced?'smooth':'instant'})
  }
  if(r.contains(document.activeElement)) selected.focus({preventScroll:true})
  place(true)
  let first=true
  const observer=new ResizeObserver(()=>{if(!first)place();first=false;r.style.touchAction=r.scrollWidth>r.clientWidth?'pan-x':'pan-y'})
  observer.observe(r);observer.observe(selected)
  return ()=>observer.disconnect()
 },[active,slides.length])
 function up(e){
  const d=drag.current
  drag.current=null
  if(d?.short&&Math.abs(e.clientX-d.start)>35)go(active-Math.sign(e.clientX-d.start))
 }
 function down(e){
  skip.current=false
  if(e.button!==0||rail.current.scrollWidth>rail.current.clientWidth&&e.pointerType==='touch')return
  drag.current={start:e.clientX,scroll:rail.current.scrollLeft,short:rail.current.scrollWidth<=rail.current.clientWidth}
 }
 function move(e){
  const d=drag.current
  if(!d||!e.buttons)return
  const dx=e.clientX-d.start
  if(!skip.current&&Math.abs(dx)<6)return
  skip.current=true;rail.current.setPointerCapture(e.pointerId)
  rail.current.scrollLeft=d.scroll-dx
 }
 return <nav className="siteDock" aria-label="Website showcase" style={{'--bg':t.bg,'--ink':t.ink,'--accent':t.accent,'--on-accent':t.onAccent}}>
  <button className="dockArrow" aria-label="Previous website" disabled={!active} onClick={()=>go(active-1)}><Chevron back/></button>
  <div className="dockRail" ref={rail} style={{touchAction:slides.length>4?'pan-x':'pan-y'}} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>drag.current=null}
   onClickCapture={e=>{if(skip.current&&e.detail){e.stopPropagation();skip.current=false}}}>
   <div className="dockRow">
    <span aria-hidden="true" className="dockLight" ref={marker}/>
    {slides.map((s,i)=><button key={s.id} className="dockItem" aria-current={i===active||undefined} title={s.name} aria-label={'Show '+s.name} onClick={()=>go(i,true)}>
     <Mark site={s}/><span>{s.name}</span>{s.id==='multiclout-jobs'&&s.name==='Multiclout Jobs'&&<span className="shortName">Jobs</span>}
    </button>)}
   </div>
  </div>
  <button className="dockArrow" aria-label="Next website" disabled={active===slides.length-1} onClick={()=>go(active+1)}><Chevron/></button>
 </nav>
}
