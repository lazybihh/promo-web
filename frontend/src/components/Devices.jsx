import ScreenCapture from './ScreenCapture'
import usePlayback from './usePlayback'
import {useRef,useLayoutEffect,useEffect,useState} from 'react'
import {createPortal} from 'react-dom'
import './Devices.css'

export const presets = {
 D01:'Balanced Duo', D02:'Floating Asymmetry', D03:'Layered Perspective',
 D04:'Elevated Display', D05:'Mobile Focus'
}
const kinds=['desktop','mobile']
import {captures} from './captures'
import {mediaUrl} from '../services/api'

function Cover({data}){
 return <div className={'cover '+data.id}>
  <strong>{data.name}</strong><span>Preview pending</span>
 </div>
}

function Viewer({data,initial,images,close}){
 const dialog=useRef()
 const [kind,pick]=useState(initial)
 const [zoom,setZoom]=useState(false)
 const [native,setNative]=useState(false)
 const reading=useRef(null)
 const pos=useRef([0,0])
 function resize(nextZoom,nextNative){
  const el=reading.current
  pos.current=[el.scrollTop/Math.max(1,el.scrollHeight-el.clientHeight),el.scrollLeft/Math.max(1,el.scrollWidth-el.clientWidth)]
  setZoom(nextZoom);setNative(nextNative)
 }
 useLayoutEffect(()=>{
  const el=reading.current
  el.scrollTop=pos.current[0]*(el.scrollHeight-el.clientHeight)
  el.scrollLeft=pos.current[1]*(el.scrollWidth-el.clientWidth)
 },[zoom,native,kind])
 useEffect(()=>{dialog.current.showModal()},[])
 return createPortal(<dialog aria-label={data.name+' expanded preview'} ref={dialog} onClose={close} className="viewer">
  <header><strong>{data.name}</strong>
   {kinds.map(k=><button key={k} aria-pressed={kind===k} onClick={()=>{pick(k);setZoom(false);setNative(false);pos.current=[0,0]}}>{k}</button>)}
   {images[kind]&&<button onClick={()=>resize(!zoom,false)}>{zoom?'Fit':'Zoom +'}</button>}
   {images[kind]&&<button aria-pressed={native} title="Original image dimensions" onClick={()=>resize(false,!native)}>1:1</button>}
   <button onClick={()=>dialog.current.close()} aria-label="Close preview">✕</button>
  </header>
  <div ref={reading} className="reading" tabIndex={0} key={kind}>
   <div className={kind+(native?' native':zoom?' zoom':'')}>
    {images[kind]?<img src={images[kind]} alt={data.name+' '+kind}/>:<Cover data={data}/>}
   </div>
  </div>
 </dialog>,document.body)
}

export default function Devices({data,near,active}){
 const root=useRef()
 const sync=data.syncScroll!==false
 const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const change=()=>pause(data.autoScroll===false||media.matches)
  media.addEventListener('change',change)
  return ()=>media.removeEventListener('change',change)
 },[data.autoScroll])
 const [viewer,open]=useState(null)
 const [selection,setFocus]=useState(null)
 const [small,setSmall]=useState(()=>matchMedia('(max-width: 700px) and (orientation:portrait)').matches)
 useEffect(()=>{
  const query=matchMedia('(max-width: 700px) and (orientation:portrait)')
  const resize=()=>setSmall(query.matches)
  resize()
  query.addEventListener('change',resize)
  return ()=>query.removeEventListener('change',resize)
 },[])
 const auto=data.autoScroll!==false
 useEffect(()=>{pause(!auto||matchMedia('(prefers-reduced-motion: reduce)').matches)},[auto])
 const allowExpand=data.allowExpand!==false
 const initial=data.defaultFocus&&data.defaultFocus!=='auto'?data.defaultFocus:(!data.picker&&small?'desktop':'both')
 const focus=selection||initial
 useEffect(()=>setFocus(null),[data.defaultFocus])
 useEffect(()=>{if(data.picker)setFocus(null)},[data.device,data.picker])
 const images=Object.fromEntries(kinds.map(k=>[k,data.local?.[k]||captures[data.shots[k]]||mediaUrl(data.shots[k])]))
 usePlayback(root,active,sync,focus+data.device+data.background+Object.values(data.local||{}).join(),paused||!!viewer||!!data.paused,data.scrollSpeed,data.reset)
 return <div ref={root} className={'devices '+data.device+' focus-'+focus}>
  <div className="pair">
   {kinds.map(kind=><div className={'frame '+kind} key={kind}>
    {!data.picker&&allowExpand&&<span className="enlargeHint" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><path d={paths.expand}/></svg></span>}
    <div className="screen" tabIndex={0} role="region" aria-description={allowExpand?"Press Enter to expand":undefined} aria-label={data.name+' '+kind+' preview'}
      onClick={()=>allowExpand&&open(kind)} onKeyDown={e=>{if(allowExpand&&e.key==='Enter')open(kind)}}>
     {near&&images[kind]?<ScreenCapture key={images[kind].slice(-50)} src={images[kind]} alt={data.name+' '+kind+' homepage'} active={active} tilted={focus==='both'&&(kind==='desktop'?data.device!=='D01':['D02','D03'].includes(data.device))}/>:<Cover data={data}/>}
    </div>
   </div>)}
  </div>
  <div className={'viewTools device-controls'+(data.picker?' editorTools':' visitorTools')} role="group" aria-label="Preview controls">
   {['both',...kinds].map(k=><Tool key={k} icon={k} label={k==='both'?'Duo':k==='mobile'?'Mobile':'Desktop'} pressed={focus===k} run={()=>setFocus(k)}/>)}
   <i/>
   {data.picker&&focus==='both'&&<Tool icon="sync" label="Sync scrolling" pressed={sync} run={()=>data.changeSync(!sync)}/>}
   <Tool icon={paused?'play':'pause'} label={paused?'Play scrolling':'Pause scrolling'} run={()=>pause(!paused)}/>
   {!data.picker&&small&&allowExpand&&<Tool icon="expand" label="Expand preview" run={()=>open(focus==='both'?'desktop':focus)}/>}
   {data.picker&&allowExpand&&<Tool icon="expand" label="Expand preview" run={()=>open(focus==='both'?(data.device==='D05'?'mobile':'desktop'):focus)}/>}
  </div>
  {viewer&&<Viewer data={data} initial={viewer} images={images} close={()=>open(null)}/>}
 </div>
}

const paths={
 both:'M13 17H2V4H19V8M6 21H12M10 17V21M16 10H22V21H16Z',
 desktop:'M2 4H22V17H2ZM8 21H16M12 17V21',
 mobile:'M6 2H18V22H6ZM11 19H13',
 sync:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
 pause:'M8 5V19M16 5V19',play:'M6 4L20 12L6 20Z',
 expand:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15'
}
function Tool({icon,label,pressed,run}){
 return <button aria-label={label} data-hint={label} aria-pressed={pressed} onClick={run}>
  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={icon==='pause'?3:1.8} strokeLinecap="round" strokeLinejoin="round"><path d={paths[icon]}/></svg>
 </button>
}
