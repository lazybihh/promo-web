import {useRef,useState} from 'react'
import {Plus,Search,X} from 'lucide-react'
import {createWebsite,reorderWebsites,duplicateWebsite,deleteWebsite,publishWebsite,unpublishWebsite} from '../services/websiteService'
import WebsiteCard,{domain} from './WebsiteCard'
import './Websites.css'

const filters={All:()=>true,Published:w=>w.visible,Unpublished:w=>!w.visible}

// Mirrors the server's rules, so most mistakes are explained before a request is made.
function check({title,url}){
 const errors={}
 if(!title)errors.title='Enter a website name.'
 let link
 try{link=new URL(url)}catch{}
 if(link?.protocol!=='https:'||link.username||link.password||url.length>500)errors.url='Enter a full address that starts with https://'
 return errors
}

export default function Websites({list,edit,reload}){
 const [filter,setFilter]=useState('All'),[query,setQuery]=useState('')
 const [adding,setAdding]=useState(false),[fields,setFields]=useState({}),[formError,setFormError]=useState('')
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState(null),[drag,setDrag]=useState({})
 // State updates too late to stop a double click, so requests are guarded by a ref.
 const lock=useRef(false),cards=useRef()

 // Runs one write at a time, then reloads so the list and revisions match the server.
 async function run(task,success,onError){
  if(lock.current)return
  lock.current=true;setBusy(true);setNotice(null)
  try{
   const out=await task()
   await reload()
   if(success)setNotice({text:success})
   return out
  }catch(e){
   const text=e.status?e.message:'Could not reach the server. Check your connection and try again.'
   onError?onError(text):setNotice({text,error:true})
   await reload()
  }finally{lock.current=false;setBusy(false)}
 }

 const payload=w=>({revision:w.revision,config:w.draft})
 const actions={
  duplicate:w=>run(()=>duplicateWebsite(w.slug,payload(w)),'Duplicated '+w.draft.title+' as a new draft.'),
  publish:w=>run(()=>publishWebsite(w.slug,payload(w)),'Published '+w.draft.title+'.'),
  unpublish:w=>confirm('Unpublish '+w.draft.title+'? Visitors will no longer see it.')&&run(()=>unpublishWebsite(w.slug,payload(w)),'Unpublished '+w.draft.title+'.'),
  remove:w=>confirm('Delete '+w.draft.title+'? This cannot be undone.')&&run(()=>deleteWebsite(w.slug,payload(w)),'Deleted '+w.draft.title+'.')
 }

 const term=query.trim().toLowerCase()
 const shown=list.filter(w=>filters[filter](w)&&(w.draft.title+' '+domain(w)).toLowerCase().includes(term))
 const canOrder=filter==='All'&&!term

 async function move(slug,to,step){
  const order=list.map(w=>w.slug),from=order.indexOf(slug)
  if(!canOrder||from<0||to<0||to>=order.length||from===to)return
  order.splice(to,0,...order.splice(from,1))
  await run(()=>reorderWebsites(order),'Order saved.')
  // Moving a card can drop keyboard focus, so put it back on the same arrow.
  if(step)requestAnimationFrame(()=>cards.current?.querySelector(`[data-slug="${slug}"] [data-move="${step}"]`)?.focus())
 }

 const dragFor=(w,i)=>({from:drag.from,over:drag.from!==w.slug?drag.over:'',handlers:canOrder&&!busy?{
  draggable:true,
  onDragStart:e=>{e.dataTransfer.setData('text/plain',w.slug);e.dataTransfer.effectAllowed='move';setDrag({from:w.slug})},
  onDragOver:e=>{if(!drag.from)return;e.preventDefault();if(drag.over!==w.slug)setDrag({...drag,over:w.slug})},
  onDrop:e=>{e.preventDefault();move(drag.from,i);setDrag({})},
  onDragEnd:()=>setDrag({})
 }:{}})

 const openForm=()=>{setAdding(true);setFields({});setFormError('')}
 async function add(e){
  e.preventDefault()
  const data=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,v.trim()]))
  const errors=check(data)
  setFields(errors);setFormError('')
  const first=Object.keys(errors)[0]
  if(first)return e.target.elements[first].focus()
  const site=await run(()=>createWebsite(data),'',setFormError)
  if(site){setAdding(false);edit(site)}
 }
 const input=(name,label,hint,props)=><div className="field">
  <label htmlFor={'new-'+name}>{label}</label>
  <input id={'new-'+name} name={name} aria-invalid={!!fields[name]} aria-describedby={'new-'+name+'-help'} onChange={()=>fields[name]&&setFields({...fields,[name]:''})} {...props}/>
  <small id={'new-'+name+'-help'} className={fields[name]?'invalid':''} role={fields[name]?'alert':undefined}>{fields[name]||hint}</small>
 </div>

 return <div className="websites">
  <div className="page-head">
   <div><h1>Websites</h1><p>Manage the websites in your showcase.</p></div>
   <button className="main" aria-expanded={adding} onClick={()=>adding?setAdding(false):openForm()}><Plus size={16}/>Add website</button>
  </div>

  {adding&&<form className="create" onSubmit={add} noValidate aria-busy={busy} aria-label="New website">
   <h2>New website</h2>
   <p>It starts as an unpublished draft. The editor opens next.</p>
   <div className="create-fields">
    {input('title','Website name','Up to 48 characters.',{maxLength:48,autoFocus:true,autoComplete:'off'})}
    {input('url','Website URL','The live address, starting with https://',{type:'url',placeholder:'https://example.com',maxLength:500})}
   </div>
   {formError&&<p role="alert" className="form-error">{formError}</p>}
   <div className="create-actions">
    <button className="main" disabled={busy}>{busy?'Creating…':'Create draft'}</button>
    <button type="button" disabled={busy} onClick={()=>setAdding(false)}>Cancel</button>
   </div>
  </form>}

  {list.length>0&&<>
   <div className="toolbar">
    <div className="search"><Search size={17} aria-hidden="true"/><input type="search" aria-label="Search by name or domain" placeholder="Search by name or domain" value={query} onChange={e=>setQuery(e.target.value)}/></div>
    <div className="filters" role="group" aria-label="Filter by status">{Object.keys(filters).map(f=><button key={f} aria-pressed={f===filter} onClick={()=>setFilter(f)}>{f} <span>{list.filter(filters[f]).length}</span></button>)}</div>
   </div>
   <p className="order-hint">{canOrder?'Drag cards, or use the arrows, to change the order visitors see.':'To reorder, clear the search and choose All.'}</p>
  </>}

  {!shown.length&&<div className="empty">
   {!list.length?<><h2>Your showcase is empty</h2><p>Add a website to start building it.</p><button onClick={openForm}>Add your first website</button></>
    :<><h2>Nothing matches</h2><p>{term?'No '+(filter==='All'?'':filter.toLowerCase()+' ')+'result for “'+query.trim()+'”.':'No '+filter.toLowerCase()+' websites.'}</p><button onClick={()=>{setQuery('');setFilter('All')}}>Show all websites</button></>}
  </div>}

  <div className="cards" ref={cards}>{shown.map(w=>{
   const i=list.indexOf(w)
   return <WebsiteCard key={w.slug} site={w} busy={busy} actions={actions} edit={edit} drag={dragFor(w,i)}
    order={{enabled:canOrder,first:!i,last:i===list.length-1,move:step=>move(w.slug,i+step,step)}}/>
  })}</div>

  <div className={'toast'+(notice?.error?' error':'')} role={notice?.error?'alert':'status'}>
   {notice&&<><span>{notice.text}</span><button aria-label="Dismiss message" onClick={()=>setNotice(null)}><X size={16}/></button></>}
  </div>
 </div>
}
