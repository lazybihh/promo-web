import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Plus, Search, Trash2, X } from 'lucide-react'
import Icon from '../information/Icon'
import { socialPlatforms, platformFor } from '../../../shared/socialPlatforms.js'
import { moveRow } from './contentRows'
import './SocialEditor.css'

export default function SocialEditor({now,change,busy}){
 const [picker,setPicker]=useState(null),[query,setQuery]=useState('')
 const search=useRef(), opener=useRef()
 const list=now.socials
 const matches=socialPlatforms.filter(x=>(x.label+' '+x.id).toLowerCase().includes(query.trim().toLowerCase()))
 useEffect(()=>{if(picker!==null)search.current?.focus()},[picker])
 const close=()=>{setPicker(null);opener.current?.focus()}
 const commit=arr=>change({socials:arr},false)
 const patch=(i,fields,typing=false)=>change({socials:list.map((x,j)=>i===j?{...x,...fields}:x)},typing)
 const open=(i,e)=>{opener.current=e.currentTarget;setQuery('');setPicker(picker===i?null:i)}
 function choose(p){
  if(picker===-1){
   if(list.length>=12)return close()
   commit([...list,{platform:p.id,label:p.id==='custom'?'':p.label,url:''}])
  }else patch(picker,{platform:p.id,label:p.id==='custom'?(platformFor(list[picker]).id==='custom'?list[picker].label:''):p.label})
  close()
 }
 const catalog= <div className="platform-picker" role="region" aria-label="Choose social platform" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();close()}}}>
  <div className="platform-search"><Search size={16}/><input ref={search} type="search" aria-label="Search platforms" placeholder="Search social platforms" value={query} onChange={e=>setQuery(e.target.value)}/><button type="button" aria-label="Close platform picker" onClick={close}><X size={16}/></button></div>
  <div className="platform-grid">{matches.map(p=><button key={p.id} type="button" disabled={busy} aria-label={'Select '+p.label} aria-pressed={picker>=0&&platformFor(list[picker]).id===p.id} onClick={()=>choose(p)}><Icon name={p.icon}/><span>{p.label}</span></button>)}</div>
  {!matches.length&&<p>No matching platforms. Search another name or choose Custom link.</p>}
 </div>
 return <section className="social-editor">
  <div className="social-heading"><div><h2>Social profiles</h2><p>Choose the platform, then paste its profile URL.</p></div><span>{list.length}/12</span></div>
  <label className="check-row"><input type="checkbox" checked={now.showSocials} disabled={busy} onChange={e=>change({showSocials:e.target.checked},false)}/><span>Show social links on the website</span></label>
  {!list.length&&<p className="social-empty">No profiles yet. Select a platform to get started.</p>}
  {list.map((row,i)=>{
    const platform=platformFor(row)
    let valid=true;try{const u=new URL(row.url);valid=u.protocol==='https:'&&!u.username&&!u.password}catch{valid=false}
    return <div className="social-card" key={i}>
     <div className="social-card-top">
      <button type="button" className="platform-choice" aria-label={'Change platform '+(i+1)} aria-expanded={picker===i} disabled={busy} onClick={e=>open(i,e)}><span className="platform-symbol"><Icon name={platform.icon}/></span><span>{platform.id==='custom'?(row.label||'Custom link'):platform.label}<small>Change platform</small></span><ChevronDown size={15}/></button>
      <div className="social-actions">
       <button type="button" title="Move earlier" aria-label={'Move profile '+(i+1)+' earlier'} disabled={busy||i===0} onClick={()=>{setPicker(null);commit(moveRow(list,i,-1))}}><ChevronUp size={16}/></button>
       <button type="button" title="Move later" aria-label={'Move profile '+(i+1)+' later'} disabled={busy||i===list.length-1} onClick={()=>{setPicker(null);commit(moveRow(list,i,1))}}><ChevronDown size={16}/></button>
       <button type="button" className="remove" title="Remove" aria-label={'Remove profile '+(i+1)} disabled={busy} onClick={()=>{setPicker(null);commit(list.filter((_,j)=>j!==i))}}><Trash2 size={16}/></button>
      </div>
     </div>
     {picker===i&&catalog}
     {platform.id==='custom'&&<label>Custom name<input maxLength={40} aria-label={'Custom platform name '+(i+1)} value={row.label||''} disabled={busy} onChange={e=>patch(i,{platform:'custom',label:e.target.value},true)}/></label>}
     <label>Profile URL (HTTPS)<input aria-label={'Profile URL '+(i+1)} type="url" placeholder="https://…" maxLength={500} value={row.url||''} disabled={busy} aria-invalid={!!row.url&&!valid||undefined} onChange={e=>patch(i,{url:e.target.value},true)}/>{row.url&&!valid&&<small className="social-warning">Enter a complete HTTPS address.</small>}</label>
    </div>
  })}
  <button type="button" className="social-add" disabled={busy||list.length>=12} aria-expanded={picker===-1} onClick={e=>open(-1,e)}><Plus size={18}/>Add profile</button>
  {picker===-1&&catalog}
 </section>
}
