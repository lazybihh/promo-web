import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,Copy,Eye,EyeOff,MoreHorizontal,Pencil,Trash2,Upload} from 'lucide-react'
import {publicPath} from '../publicRoutes'
import {thumbUrl} from '../services/websiteService'
import './WebsiteCard.css'

export const hasDraftChanges=w=>!!w.published&&JSON.stringify(w.draft)!==JSON.stringify(w.published)
export const domain=w=>{try{return new URL(w.draft.url).hostname}catch{return w.draft.url}}

// Thumbnails are captured on the server, so a card can be waiting, outdated or failed.
function Thumbnail({site}){
 const src=site.thumbRev!=null&&!site.thumbFailed?thumbUrl(site.slug,site.thumbRev):''
 const [result,setResult]=useState({})
 const state=result.src===src?result.state:''
 const failed=site.thumbFailed||state==='error'
 return <div className="thumb">
  {src&&!failed&&<img src={src} alt={site.draft.title+' preview'} draggable="false" onLoad={()=>setResult({src,state:'ready'})} onError={()=>setResult({src,state:'error'})}/>}
  {failed?<span className="thumb-note">Thumbnail unavailable</span>
   :!src?<span className="thumb-note loading">Creating thumbnail…</span>
   :state!=='ready'?<span className="thumb-note loading">Loading thumbnail…</span>
   :site.thumbRev!==site.revision&&<span className="thumb-updating">Updating thumbnail…</span>}
 </div>
}

function Menu({site,busy,actions}){
 const [open,setOpen]=useState(false)
 const root=useRef(),trigger=useRef()
 const name=site.draft.title,changes=hasDraftChanges(site)
 useEffect(()=>{
  if(!open)return
  const outside=e=>!root.current.contains(e.target)&&setOpen(false)
  const escape=e=>{if(e.key==='Escape'){setOpen(false);trigger.current.focus()}}
  addEventListener('pointerdown',outside);addEventListener('keydown',escape)
  return ()=>{removeEventListener('pointerdown',outside);removeEventListener('keydown',escape)}
 },[open])
 const pick=action=>()=>{setOpen(false);trigger.current.focus();action(site)}
 return <div className="menu" ref={root} onBlur={e=>e.relatedTarget&&!root.current.contains(e.relatedTarget)&&setOpen(false)}>
  <button ref={trigger} className="icon" aria-label={'More actions for '+name} aria-expanded={open} onClick={()=>setOpen(!open)}><MoreHorizontal size={18}/></button>
  {open&&<div className="menu-list">
   <button disabled={busy} onClick={pick(actions.duplicate)}><Copy size={16}/>Duplicate</button>
   <button disabled={busy||(site.visible&&!changes)} onClick={pick(actions.publish)}><Upload size={16}/>{site.visible&&changes?'Publish changes':'Publish'}</button>
   {site.visible&&<><a href={publicPath(site.slug)} target="_blank" rel="noopener noreferrer" onClick={()=>setOpen(false)}><Eye size={16}/>Open public showcase</a><a href={publicPath(site.slug,true)} target="_blank" rel="noopener noreferrer" onClick={()=>setOpen(false)}><Eye size={16}/>Open public details</a></>}
   {site.visible&&<button disabled={busy} onClick={pick(actions.unpublish)}><EyeOff size={16}/>Unpublish</button>}
   <button className="danger" disabled={busy} onClick={pick(actions.remove)}><Trash2 size={16}/>Delete</button>
  </div>}
 </div>
}

export default function WebsiteCard({site,busy,actions,edit,order,drag}){
 const name=site.draft.title
 const arrow=(step,label,Icon,end)=><button className="icon" data-move={step} aria-label={'Move '+name+' '+label} aria-disabled={busy||!order.enabled||end} onClick={()=>order.enabled&&!end&&order.move(step)}><Icon size={18}/></button>
 return <article className={'website-card'+(drag.from===site.slug?' dragging':'')+(drag.over===site.slug?' drop-target':'')} data-slug={site.slug} {...drag.handlers}>
  <Thumbnail site={site}/>
  <div className="card-body">
   <h2 title={name}>{name}</h2>
   <p className="domain">{domain(site)}</p>
   <ul className="badges" aria-label="Status">
    <li className={site.visible?'live':''}>{site.visible?'Published':'Unpublished'}</li>
    {hasDraftChanges(site)&&<li className="changes">Unpublished changes</li>}
   </ul>
   <div className="primary-actions">
    <button className="main" aria-label={'Edit '+name} onClick={()=>edit(site)}><Pencil size={16}/>Edit</button>
    <a href={'/admin#draft='+site.slug} target="_blank" rel="noopener" aria-label={'Preview '+name}><Eye size={16}/>Draft preview</a>
   </div>
   <div className="card-tools">
    {arrow(-1,'earlier',ArrowLeft,order.first)}
    {arrow(1,'later',ArrowRight,order.last)}
    <Menu site={site} busy={busy} actions={actions}/>
   </div>
  </div>
 </article>
}
