import {useState} from 'react'
import {Pencil,Eye,Plus,ArrowLeft,ArrowRight} from 'lucide-react'
import {themes} from '../config/backgroundRegistry'
import {api} from './api'
import './Websites.css'

const status=w=>!w.visible?'Unpublished':JSON.stringify(w.draft)===JSON.stringify(w.published)?'Published':'Published, with draft changes'
const filters={All:()=>true,Published:w=>w.visible,Unpublished:w=>!w.visible}
export default function Websites({list,edit,reload}){
 const [filter,setFilter]=useState('All'),[adding,setAdding]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false),[drag,setDrag]=useState('')
 async function run(path,body){
  setBusy(true);setError('')
  try{const out=await api(path,body);await reload();return out}catch(e){setError(e.message);await reload()}
  finally{setBusy(false)}
 }
 const act=(w,a)=>run('admin/websites/'+w.slug+'/'+a,{revision:w.revision,config:w.draft})
 function move(slug,to){
  const order=list.map(w=>w.slug),from=order.indexOf(slug)
  if(from<0||to<0||to>=order.length||from===to)return
  order.splice(to,0,...order.splice(from,1))
  run('admin/order',{slugs:order})
 }
 async function add(e){
  e.preventDefault()
  const site=await run('admin/websites',Object.fromEntries(new FormData(e.target)))
  if(site){setAdding(false);edit(site)}
 }
 const shown=list.filter(filters[filter])
 return <>
  <div className="heading"><div><h1>Websites</h1><p>Manage the websites in your showcase.</p></div><button className="main" onClick={()=>setAdding(!adding)}><Plus size={16}/>Add website</button></div>
  {adding&&<form className="add" onSubmit={add}><label>Website name<input name="title" maxLength="48" required/></label><label>Website URL<input name="url" type="url" pattern="https://.*" placeholder="https://" required/></label><button className="main" disabled={busy}>Create draft</button></form>}
  {error&&<p role="alert">{error}</p>}
  <div className="filters">{Object.keys(filters).map(f=><button key={f} aria-pressed={f===filter} onClick={()=>setFilter(f)}>{f} {list.filter(filters[f]).length}</button>)}<small>{filter==='All'?'Drag cards, or use the arrows, to reorder.':'Show All to reorder.'}</small></div>
  {!shown.length&&<p>No websites here yet.</p>}
  <div className="cards">{shown.map(w=>{const d=w.draft,i=list.indexOf(w),name=d.title,fresh=w.thumbRev===w.revision
   return <article key={w.slug} data-slug={w.slug} draggable={filter==='All'} onDragStart={e=>{e.dataTransfer.setData('text',w.slug);setDrag(w.slug)}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();move(drag,i)}}>
    {w.thumbRev!=null&&!w.thumbFailed?<img src={'/api/admin/thumbs/'+w.slug+'?v='+w.thumbRev} alt={name+' preview'}/>:<div className="pending">{w.thumbFailed?'Thumbnail unavailable':'Creating thumbnail…'}</div>}
    <div><h2>{name}</h2><p>{new URL(d.url).hostname}</p><p className="meta">{themes[d.background].name}. {status(w)}{!fresh&&w.thumbRev!=null&&'. Updating thumbnail…'}</p>
     <div className="actions">
      <button onClick={()=>edit(w)} aria-label={'Edit '+name}><Pencil size={16}/>Edit</button>
      <a href={'/admin#draft='+w.slug} target="_blank" aria-label={'Preview '+name}><Eye size={16}/>Preview</a>
     </div>
     <div className="actions">
      <button aria-label={'Move '+name+' earlier'} disabled={busy||filter!=='All'||!i} onClick={()=>move(w.slug,i-1)}><ArrowLeft size={16}/></button>
      <button aria-label={'Move '+name+' later'} disabled={busy||filter!=='All'||i===list.length-1} onClick={()=>move(w.slug,i+1)}><ArrowRight size={16}/></button>
     </div>
     <details><summary aria-label={'More actions for '+name}>More actions</summary><div className="actions">
      <button disabled={busy} onClick={()=>act(w,'duplicate')}>Duplicate</button>
      <button disabled={busy} onClick={()=>act(w,'publish')}>Publish</button>
      {w.visible&&<button disabled={busy} onClick={()=>confirm('Hide '+name+' from visitors?')&&act(w,'unpublish')}>Unpublish</button>}
      <button disabled={busy} onClick={()=>confirm('Delete '+name+'? This cannot be undone.')&&act(w,'delete')}>Delete</button>
     </div></details>
    </div>
   </article>})}</div>
 </>
}
