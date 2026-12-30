import {useEffect,useRef,useState} from 'react'
import {ArrowLeft} from 'lucide-react'
import {themes} from '../config/backgroundRegistry'
import {defaults,withTheme} from '../config/backgroundDefaults'
import {names,palette} from '../information/settings'
import {presets} from '../components/Devices'
import '../components/Devices.css'
import {thumb} from './shared'
import {api,upload} from './api'
import Upload from './Upload'
import {toSlide,welcomeSlide} from '../data/site'
import {captures} from '../components/captures'
import './Editor.css'

const sizes={Desktop:[1440,900],Tablet:[768,1024],Phone:[390,844]}
const about={D01:'Straight desktop with the phone overlapping the right edge.',D02:'Tilted desktop with a raised phone on the right.',D03:'Angled layers with the phone lower on the left.',D04:'Lifted desktop above a lower-left phone.',D05:'Larger phone in front of a smaller desktop.'}

export default function Editor({site,others,back,branding,welcome}){
 // Files waiting for the next save, and where each one landed once uploaded.
 const isWelcome=site.slug==='welcome'
 const files=useRef(new Map()),stored=useRef(new Map())
 const normalize=c=>isWelcome?{...c}:{details:'',detailsUrl:'',autoScroll:true,defaultFocus:'auto',allowExpand:true,heroFeatures:true,heroStats:true,sharing:true,...c}
 const [h,setH]=useState(()=>({past:[],now:normalize(site.draft),future:[]}))
 useEffect(()=>()=>{for(const url of files.current.keys())URL.revokeObjectURL(url)},[])
 const [record,setRecord]=useState(site),[busy,setBusy]=useState(false)
 const [saved,setSaved]=useState(()=>JSON.stringify(h.now))
 const [candidate,setCandidate]=useState(null)
 const [showNew,setShowNew]=useState(true)
 const [tab,setTab]=useState('General')
 const [view,setView]=useState('Desktop')
 const [mode,setMode]=useState('')
 const [run,setRun]=useState(0)
 const [modal,setModal]=useState(''),[bare,setBare]=useState(false),[paused,setPaused]=useState(false),[reset,setReset]=useState(0),[scrolled,setScrolled]=useState(false)
 const [note,setNote]=useState('')
 const [width,setWidth]=useState(1000)
 const frame=useRef(),box=useRef(),last=useRef({})
 const now=h.now
 const resolve=c=>Object.fromEntries(Object.entries(c).map(([k,v])=>[k,stored.current.get(v)||v]))
 const dirty=JSON.stringify(resolve(now))!==saved
 const shown=candidate&&showNew?{...now,...candidate}:now
 const latest=useRef(shown);const slide=config=>isWelcome?welcomeSlide(config,branding):toSlide({slug:site.slug,order:record.order,config})
 latest.current={...slide(shown),paused,reset,bare:!!modal&&bare,others:others.map(w=>toSlide({...w,config:w.published})),welcome:welcomeSlide(welcome,branding)}
 const send=()=>frame.current?.contentWindow.postMessage(latest.current,location.origin)
 useEffect(send,[shown,paused,reset,bare,modal])
 useEffect(()=>{
  const scroll=()=>setScrolled(scrollY>260)
  const esc=e=>{if(e.key==='Escape'){setModal('');setCandidate(null);setMode('')}}
  addEventListener('scroll',scroll,{passive:true});addEventListener('keydown',esc);scroll()
  return ()=>{removeEventListener('scroll',scroll);removeEventListener('keydown',esc)}
 },[])
 useEffect(()=>{
  const ready=e=>{if(e.origin===location.origin&&e.data==='preview-ready')send()}
  const ro=new ResizeObserver(([e])=>setWidth(e.contentRect.width))
  addEventListener('message',ready);ro.observe(box.current)
  return ()=>{removeEventListener('message',ready);ro.disconnect()}
 },[])
 useEffect(()=>{
  if(!dirty)return
  const warn=e=>e.preventDefault()
  addEventListener('beforeunload',warn)
  return ()=>removeEventListener('beforeunload',warn)
 },[dirty])

 // Edits to one field within 800 ms count as a single undo step.
 function change(patch){
  if(busy)return
  const k=Object.keys(patch).join(), t=Date.now()
  const merge=last.current.k===k&&t-last.current.t<800
  last.current={k,t};setNote('')
  setH(h=>({past:merge?h.past:[...h.past,h.now],now:{...h.now,...patch},future:[]}))
 }
 function undo(){last.current={};setH(h=>h.past.length?{past:h.past.slice(0,-1),now:h.past.at(-1),future:[h.now,...h.future]}:h)}
 function redo(){last.current={};setH(h=>h.future.length?{past:[...h.past,h.now],now:h.future[0],future:h.future.slice(1)}:h)}
 async function send_(action){
  setBusy(true);setNote('Saving…')
  try{
   if(action!=='unpublish')for(const k of isWelcome?['logo','favicon']:['desktop','mobile','logo','favicon']){
    const url=now[k]
    if(url?.startsWith('blob:')&&!stored.current.has(url))stored.current.set(url,await upload(files.current.get(url),p=>setNote('Uploading '+k+': '+p+'%')))
   }
   const config=resolve(now)
   const next=await api((isWelcome?'admin/welcome':'admin/websites/'+site.slug)+'/'+action,{revision:record.revision,config})
   setRecord(next)
   if(action!=='unpublish')setSaved(JSON.stringify(config))
   setNote({draft:'Draft saved',publish:'Published',unpublish:'Unpublished'}[action]+' at '+new Date().toLocaleTimeString())
  }catch(e){setNote(e.status===401?'Your session ended. Sign in again in another tab, then retry.':e.message)}
  setBusy(false)
 }
 const image=k=><Upload key={k} kind={k} value={now[k]} set={(url,file)=>{if(file)files.current.set(url,file);change({[k]:url})}}/>
 const shot=v=>captures[now[v]]||now[v]
 const [w,ht]=sizes[view]
 const full=!!modal||mode==='full'
 const small=!full&&(mode==='small'||(mode===''&&scrolled))
 const large=Math.min(560,innerHeight*(mode==='large'&&scrolled?.4:.6))
 const tall=full?innerHeight-150:small?Math.min(220,innerHeight*.25):large
 const scale=Math.min(width/w,tall/ht)
 // Keeps the page height steady when the preview shrinks itself, so scrolling never jumps.
 const gap=mode===''&&small?Math.max(0,ht*Math.min(width/w,large/ht)-ht*scale):0
 const field=(label,k,Tag='input')=><label>{label}<Tag value={now[k]} onChange={e=>change({[k]:e.target.value})}/></label>
 const lists={background:Object.fromEntries(Object.entries(themes).map(([id,t])=>[id,t.name])),device:presets,info:names}
 const look=(k,id)=>{setCandidate({[k]:id});setShowNew(true)}
 const open=(k,id)=>{look(k,id);setModal(k);setBare(k==='background')}
 const close=()=>{setCandidate(null);setModal('')}
 const apply=()=>{change(candidate);close()}
 const step=n=>{const ids=Object.keys(lists[modal]);look(modal,ids[(ids.indexOf(candidate[modal])+n+ids.length)%ids.length])}
 const gallery=k=><div className="gallery">{Object.entries(lists[k]).map(([id,name])=>
  <article key={id} className={now[k]===id?'selected':''}>
   {k==='device'?<div className="shot" style={{'--accent':defaults[now.background].accent,background:defaults[now.background].base}}><div className={'devices tiny focus-both '+id}><div className="pair">{['desktop','mobile'].map(v=><div key={v} className={'frame '+v}><div className="screen">{now[v]&&<img src={shot(v)} alt=""/>}</div></div>)}</div></div></div>
   :<img className={'shot '+k} src={thumb(id)} alt={name+' example'}/>}
   <b>{name}</b><small>{id}{now[k]===id&&', selected'}</small>
   {k==='device'&&<small>{about[id]}</small>}
   {k==='background'&&<span className="dots">{['base','shade','accent'].map(c=><i key={c} style={{background:defaults[id][c]}}/>)}</span>}
   <div className="actions"><button aria-label={'Preview '+name} onClick={()=>open(k,id)}>Preview</button><button aria-label={'Apply '+name} onClick={()=>{change({[k]:id});setCandidate(null)}}>Apply</button></div>
  </article>)}</div>
 const base=palette(withTheme(slide(now),now.background))
 const colour=(label,k)=>{
  const value=(!now.match&&now.custom[k])||base[k]
  const set=v=>change({custom:{...now.custom,[k]:v},match:false})
  return <label key={k}>{label}<span className="colour">
   <input type="color" value={value} onChange={e=>set(e.target.value)}/>
   <input key={value} defaultValue={value} aria-label={label+' HEX'} onChange={e=>/^#[0-9a-f]{6}$/i.test(e.target.value)&&set(e.target.value)}/>
  </span></label>
 }
 return <>
  <header className="actionbar">
   <div><button className="back" disabled={busy} onClick={()=>(!dirty||confirm('Leave without saving your changes?'))&&back()}><ArrowLeft size={14}/>Back</button><h1>{isWelcome?'Welcome Page':now.title}</h1></div>
   <span role="status">{(record.visible?'Published':'Unpublished')+'. '+(note||(dirty?'Unsaved changes':''))}</span>
   <button onClick={undo} disabled={busy||!h.past.length}>Undo</button>
   <button onClick={redo} disabled={busy||!h.future.length}>Redo</button>
   <button onClick={()=>setMode('full')}>Preview</button>
   <button disabled={busy||!record.published} onClick={()=>change(normalize(record.published))}>Restore published</button>
   {!isWelcome&&record.visible&&<button disabled={busy} onClick={()=>confirm('Hide this website from visitors?')&&send_('unpublish')}>Unpublish</button>}
   <button disabled={busy} onClick={()=>send_('draft')}>Save draft</button>
   <button className="main" disabled={busy} onClick={()=>send_('publish')}>Publish</button>
  </header>
  <section className={'stagebox '+(full?'full':mode)}>
   <div className="tools"><b>{modal?lists[modal][candidate?.[modal]]:'Hero preview'}</b>
    {Object.keys(sizes).map(v=><button key={v} aria-pressed={v===view} onClick={()=>setView(v)}>{v}</button>)}
    <button onClick={()=>{setPaused(false);setRun(run+1)}}>Restart</button>
    <button onClick={()=>setPaused(!paused)}>{paused?'Resume':'Pause'}</button>
    <button onClick={()=>setReset(reset+1)}>Reset position</button>
    <button onClick={()=>setMode(small?'large':'small')}>{small?'Enlarge':'Compact'}</button>
    <button onClick={()=>setMode(mode==='hidden'?'':'hidden')}>{mode==='hidden'?'Show':'Collapse'}</button>
    <button onClick={()=>setMode(mode==='full'?'':'full')}>{mode==='full'?'Close':'Expand'}</button>
   </div>
   <div ref={box} className="fit" style={{height:mode==='hidden'?0:ht*scale}}>
    <div style={{width:w*scale,height:ht*scale}}>
     <iframe key={run} ref={frame} title="Live preview" src="/admin#preview" style={{width:w,height:ht,transform:`scale(${scale})`}}/>
    </div>
   </div>
   {modal&&<div className="tools">
    <button onClick={()=>step(-1)}>Previous</button><button onClick={()=>step(1)}>Next</button>
    {modal==='background'&&<button onClick={()=>setBare(!bare)}>{bare?'Show my content':'Background only'}</button>}
    <button aria-pressed={!showNew} onClick={()=>setShowNew(false)}>Current</button>
    <button aria-pressed={showNew} onClick={()=>setShowNew(true)}>Candidate</button>
    <button className="main" onClick={apply}>Apply</button><button onClick={close}>Cancel</button>
   </div>}
  </section>
  <div style={{height:gap}}/><div className="editpanel"><div className="tabs">{(isWelcome?['General','Background','Information','Social links']:['General','Background','Devices','Information','Social links','Behaviour']).map(t=><button key={t} aria-pressed={t===tab} onClick={()=>setTab(t)}>{t}</button>)}</div>
  <div className="panel">
   {tab==='General'&&isWelcome&&<>{field('Welcome heading','title','textarea')}{field('Description','summary','textarea')}<label>Explore button text<input value={now.buttons.explore} onChange={e=>change({buttons:{explore:e.target.value}})}/></label>{image('logo')}{image('favicon')}</>}
   {tab==='General'&&!isWelcome&&<>{field('Website name','title')}{field('Website URL (https)','url')}{field('Heading (Modern Impact layout)','tagline','textarea')}{field('Highlighted text','highlight')}{field('Category','category')}{field('Description','summary','textarea')}<label>Features, one per line<textarea value={now.features.join('\n')} onChange={e=>change({features:e.target.value.split('\n')})}/></label>{now.features.filter(f=>f.trim()).length>0&&<fieldset><legend>Feature icons</legend>{now.features.map((f,i)=>f.trim()&&<label key={i}>{f}<select value={now.icons[i]||'check'} onChange={e=>{const icons=now.features.map((_,j)=>j===i?e.target.value:now.icons[j]||'check');change({icons})}}>{['check','grid','search','people','book','star','play','link'].map(v=><option key={v}>{v}</option>)}</select></label>)}</fieldset>}{field('Extra details (details dialog)','details','textarea')}{field('Optional details URL (https)','detailsUrl')}{image('logo')}{image('favicon')}</>}
   {tab==='Background'&&gallery('background')}
   {tab==='Devices'&&<>{image('desktop')}{image('mobile')}{gallery('device')}</>}
   {tab==='Information'&&<>
    {!isWelcome&&gallery('info')}
    {!isWelcome&&['visit','details'].map(k=><label key={k}>{k==='visit'?'Visit button text':'Details button text'}<input value={now.buttons[k]} onChange={e=>change({buttons:{...now.buttons,[k]:e.target.value}})}/></label>)}
    <div className="editor-section"><h2>Colours</h2><label className="check"><input type="checkbox" checked={now.match} onChange={e=>change({match:e.target.checked})}/>Match selected theme automatically</label></div>
    {colour('Heading','heading')}{colour('Description','body')}{!isWelcome&&colour('Highlighted text','highlight')}{!isWelcome&&colour('Category','category')}
    {colour('Primary button','primary')}{colour('Primary button text','primaryText')}{!isWelcome&&colour('Details button','secondary')}{!isWelcome&&colour('Details button text','secondaryText')}
    {colour('Social icons and links','social')}{!isWelcome&&colour('Card surface','surface')}
    <button onClick={()=>change({custom:{},match:true})}>Reset to theme</button>
    {!isWelcome&&<><div className="editor-section"><h2>Statistics</h2></div>{now.stats.map((item,i)=><fieldset key={i}>{['value','label'].map(k=><label key={k}>{k==='value'?'Value':'Label'}<input value={item[k]} onChange={e=>change({stats:now.stats.map((v,j)=>j===i?{...v,[k]:e.target.value}:v)})}/></label>)}<button onClick={()=>change({stats:now.stats.filter((_,j)=>j!==i)})}>Remove statistic</button></fieldset>)}<button disabled={now.stats.length>=4} onClick={()=>change({stats:[...now.stats,{value:'',label:''}]})}>Add statistic</button></>}

   </>}
   {tab==='Social links'&&<>
    <label className="check"><input type="checkbox" checked={now.showSocials} onChange={e=>change({showSocials:e.target.checked})}/>Show social links</label>
    {now.socials.map((x,i)=><fieldset key={i}>
     {['label','url'].map(k=><label key={k}>{k==='url'?'Profile URL (https)':'Platform'}<input value={x[k]} onChange={e=>change({socials:now.socials.map((v,j)=>i===j?{...v,[k]:e.target.value}:v)})}/></label>)}
     <div className="actions"><button disabled={!i} onClick={()=>{const a=[...now.socials];a.splice(i-1,0,...a.splice(i,1));change({socials:a})}}>Move earlier</button>
     <button onClick={()=>change({socials:now.socials.filter((_,j)=>j!==i)})}>Remove</button></div>
    </fieldset>)}
    <button disabled={now.socials.length>=12} onClick={()=>change({socials:[...now.socials,{label:'',url:''}]})}>Add profile</button>
   </>}
   {tab==='Behaviour'&&<><label>Information position<select value={now.composition} onChange={e=>change({composition:e.target.value})}><option value="left">Left</option><option value="right">Right</option></select></label>
    <label>Initial device view<select value={now.defaultFocus} onChange={e=>change({defaultFocus:e.target.value})}><option value="auto">Automatic (responsive)</option><option value="both">Desktop and mobile</option><option value="desktop">Desktop only</option><option value="mobile">Mobile only</option></select></label>
    {Object.entries({autoScroll:'Automatically scroll screenshots',syncScroll:'Synchronise desktop and mobile scrolling',allowExpand:'Allow full-size screenshot viewing',heroFeatures:'Show features on hero',heroStats:'Show statistics on hero',sharing:'Show share button'}).map(([k,label])=><label className="check" key={k}><input type="checkbox" checked={now[k]!==false} onChange={e=>change({[k]:e.target.checked})}/>{label}</label>)}
   </>}
  </div></div>
 </>
}
