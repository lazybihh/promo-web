import { useState } from 'react'
import {ChevronDown,ChevronUp,ChevronRight,Plus,Trash2,Search,X} from 'lucide-react'
import {featureIcons} from '../../../shared/featureIcons.js'
import Icon from '../information/Icon'
import { detailConfig, resolveDetailAsset } from '../details/detailConfig'
import { moveRow } from './contentRows'
import Upload from './Upload'
import './DetailEditor.css'

function Field({label,value,change,max,textarea=false,busy,type='text',placeholder}){
 const Tag=textarea?'textarea':'input'
 return <label className="detail-field"><span>{label}{max&&<small>{String(value??'').length}/{max}</small>}</span>
  <Tag aria-label={label} type={textarea?undefined:type} value={value??''} maxLength={max} placeholder={placeholder} disabled={busy} onChange={e=>change(e.target.value)}/>
 </label>
}
function IconChoice({value,onChange,busy,allowAuto=false}){
 const [open,setOpen]=useState(false),[query,setQuery]=useState('')
 const icons=featureIcons.filter(x=>(x.label+' '+x.id).toLowerCase().includes(query.toLowerCase()))
 const selected=featureIcons.find(x=>x.id===value)
 return <div className="detail-icon-choice">
  <button type="button" className="detail-icon-trigger" disabled={busy} aria-expanded={open} onClick={()=>{setQuery('');setOpen(!open)}}><Icon name={value||'grid'}/>{value?selected?.label||value:'Automatic illustration'}<ChevronDown size={14}/></button>
  {open&&<div className="detail-icon-picker" onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}>
   <div className="detail-icon-search"><Search size={15}/><input type="search" autoFocus aria-label="Search detail icons" value={query} placeholder="Search icons" onChange={e=>setQuery(e.target.value)}/><button type="button" aria-label="Close icon picker" onClick={()=>setOpen(false)}><X size={15}/></button></div>
   <div className="detail-icon-grid">
    {allowAuto&&!query&&<button type="button" aria-pressed={!value} onClick={()=>{onChange('');setOpen(false)}}><Icon name="sparkles"/>Automatic</button>}
    {icons.map(x=><button type="button" key={x.id} aria-pressed={value===x.id} disabled={busy} onClick={()=>{onChange(x.id);setOpen(false)}}><Icon name={x.id}/><span>{x.label}</span></button>)}
   </div>
   {!icons.length&&<p>No matching icons.</p>}
  </div>}
 </div>
}
function ListEditor({title,singular,rows,limit,make,change,busy,render,label}){
 const [open,setOpen]=useState(0)
 const move=(i,d)=>{change(moveRow(rows,i,d),false);setOpen(i+d)}
 return <div className="detail-list">
  <div className="detail-list-head"><h2>{title}</h2><small>{rows.length}/{limit}</small></div>
  {!rows.length&&<p className="detail-empty">No {title.toLowerCase()} yet.</p>}
  {rows.map((row,i)=><article className="detail-card" key={row.key||i}>
    <header><button type="button" className="detail-card-title" aria-expanded={open===i} onClick={()=>setOpen(open===i?-1:i)}><ChevronRight size={15} className={open===i?'expanded':''}/><span>{label(row)||singular+' '+(i+1)}</span></button>
     <div className="detail-row-actions">
      <button type="button" disabled={busy||i===0} onClick={()=>move(i,-1)} aria-label={'Move '+singular.toLowerCase()+' '+(i+1)+' earlier'}><ChevronUp size={16}/></button>
      <button type="button" disabled={busy||i===rows.length-1} onClick={()=>move(i,1)} aria-label={'Move '+singular.toLowerCase()+' '+(i+1)+' later'}><ChevronDown size={16}/></button>
      <button type="button" disabled={busy} className="remove" aria-label={'Remove '+singular.toLowerCase()+' '+(i+1)} onClick={()=>{change(rows.filter((_,j)=>j!==i),false);setOpen(Math.max(0,i-1))}}><Trash2 size={16}/></button>
     </div></header>
    {open===i&&<div className="detail-card-body">{render(row,(patch,merge=true)=>change(rows.map((x,j)=>i===j?{...x,...patch}:x),merge?singular+':'+i+':'+Object.keys(patch).join():false),i)}</div>}
  </article>)}
  <button type="button" className="detail-add" disabled={busy||rows.length>=limit} onClick={()=>{change([...rows,make()],false);setOpen(rows.length)}}><Plus size={17}/>Add {singular.toLowerCase()}</button>
 </div>
}
const listInfo={
 Benefits:['benefits','Benefits','Benefit',8,()=>({title:'',text:'',icon:'check'}),x=>x.title],
 Features:['features','Feature stories','Feature',12,()=>({key:'feature-'+crypto.randomUUID(),title:'',short:'',long:'',icon:'grid',link:'',url:''}),x=>x.title],
 Audience:['paths','Audience paths','Audience',6,()=>({label:'',title:'',text:'',featureKey:''}),x=>x.label],
 Steps:['steps','Getting started','Step',8,()=>({title:'',text:''}),x=>x.title],
 FAQs:['faq','Common questions','Question',12,()=>({question:'',answer:''}),x=>x.question],
 Images:['shots','Gallery screenshots','Screenshot',6,()=>({src:'',caption:'',tall:false}),x=>x.caption]
}
export default function DetailEditor({tab,site,now,change,busy,addFile,gallery}){
 const d=detailConfig(site)
 const commit=(patch,merge=true)=>change({detailContent:{...d,...patch}},merge===true?'detail:'+Object.keys(patch).join():merge)
 const field=(label,key,max,opts={})=><Field key={key} label={label} value={d[key]} change={v=>commit({[key]:v})} max={max} busy={busy} {...opts}/>
 const asset=(kind,value,set,label)=><Upload kind={kind} value={value} resolveSource={resolveDetailAsset} disabled={busy} customLabel={label} set={(url,file)=>{if(file)addFile(url,file);set(url)}}/>
 const rowField=(row,patch,label,key,max,opts={})=><Field key={key} label={label} value={row[key]} change={v=>patch({[key]:v})} max={max} busy={busy} {...opts}/>
 const list=listInfo[tab]
 return <div className="detail-editor">
  {tab==='Layout'&&<>
   <h2>Detail page layout</h2><p>Choose a layout for these details. Your content stays the same.</p>{gallery('detailLayout')}
  </>}
  {tab==='Intro'&&<>
   <section className="detail-group">
    <h2>Page introduction</h2>
    {field('Category','category',70)}
    {field('Detail headline','headline',120)}
    <label className="check-row"><input type="checkbox" checked={d.inlineHeadline} disabled={busy} onChange={e=>commit({inlineHeadline:e.target.checked},false)}/><span>Keep headline on one line where space allows</span></label>
    {field('Short introduction','tagline',180,{textarea:true})}
    {field('Overview','overview',600,{textarea:true})}
    {field('Visit button label','primary',40)}
   </section>
   <section className="detail-group">
    <h2>About</h2>{field('About heading','why',100)}{field('About description','about',1000,{textarea:true})}
    <Field label="Optional external details URL" value={now.detailsUrl} max={500} type="url" busy={busy} change={v=>change({detailsUrl:v})}/>
    {now.detailsUrl&&<small>Visitors will open this external address rather than the built-in detail page.</small>}
    <Field label="Extra details (legacy)" value={now.details} max={1200} textarea busy={busy} change={v=>change({details:v})}/>
    {now.detailContent&&<button type="button" disabled={busy} onClick={()=>confirm('Restore the original detail content?')&&change({detailContent:null},false)}>Restore default detail content</button>}
   </section>
  </>}
  {tab==='Images'&&<section className="detail-group">{asset('about',d.aboutImage,src=>commit({aboutImage:src},false),'About image')}</section>}
  {list&&<ListEditor key={tab} title={list[1]} singular={list[2]} rows={d[list[0]]} limit={list[3]} make={list[4]} label={list[5]} busy={busy}
   change={(rows,merge)=>commit({[list[0]]:rows,...(tab==='Features'?{paths:d.paths.map(p=>({...p,featureKey:rows.some(f=>f.key===p.featureKey)?p.featureKey:''}))}:{})},merge)}
   render={(row,patch,i)=><>
    {tab==='Images'&&<>{asset('detail',row.src,src=>patch({src},false),'Screenshot '+(i+1))}{rowField(row,patch,'Caption','caption',120)}<label className="check-row"><input type="checkbox" aria-label="Fit portrait screenshot" aria-describedby="portrait-help" checked={row.tall} disabled={busy} onChange={e=>patch({tall:e.target.checked},false)}/><span>Fit portrait screenshot<small id="portrait-help">Use for tall mobile images. Shows the full image in a bounded-height frame, without rotating or cropping it.</small></span></label></>}
    {tab==='Benefits'&&<><IconChoice value={row.icon} onChange={icon=>patch({icon},false)} busy={busy}/>{rowField(row,patch,'Benefit title','title',100)}{rowField(row,patch,'Description','text',650,{textarea:true})}</>}
    {tab==='Features'&&<><IconChoice value={row.icon} onChange={icon=>patch({icon},false)} busy={busy} allowAuto/>{rowField(row,patch,'Feature title','title',70)}{rowField(row,patch,'Short heading','short',120)}{rowField(row,patch,'Feature description','long',1000,{textarea:true})}{rowField(row,patch,'Link label','link',70)}{rowField(row,patch,'Feature link (optional)','url',500,{type:'url'})}</>}
    {tab==='Audience'&&<>{rowField(row,patch,'Audience label','label',48)}{rowField(row,patch,'Title','title',100)}{rowField(row,patch,'Description','text',650,{textarea:true})}<label>Related feature<select aria-label="Related feature" disabled={busy} value={row.featureKey} onChange={e=>patch({featureKey:e.target.value},false)}><option value="">None</option>{d.features.filter(f=>f.title.trim()).map(f=><option key={f.key} value={f.key}>{f.title}</option>)}</select></label></>}
    {tab==='Steps'&&<>{rowField(row,patch,'Step title','title',100)}{rowField(row,patch,'Description','text',600,{textarea:true})}</>}
    {tab==='FAQs'&&<>{rowField(row,patch,'Question','question',160)}{rowField(row,patch,'Answer','answer',850,{textarea:true})}</>}
   </>}/>}
  {tab==='Proof'&&<section className="detail-group"><h2>Supporting information</h2><p>Optional source or evidence link shown near the end of the detail page.</p>
   {rowField(d.proof,patch=>commit({proof:{...d.proof,...patch}}),'Heading','heading',100)}
   {rowField(d.proof,patch=>commit({proof:{...d.proof,...patch}}),'Description','text',700,{textarea:true})}
   {rowField(d.proof,patch=>commit({proof:{...d.proof,...patch}}),'Link label','label',70)}
   {rowField(d.proof,patch=>commit({proof:{...d.proof,...patch}}),'Source URL','url',500,{type:'url'})}
  </section>}
  {tab==='Enquiry'&&<section className="detail-group">
   <h2>Enquiry options</h2>
   <div className="enquiry-modes" role="group" aria-label="Enquiry mode">
    {[['demo','Demo form'],['external','Contact link'],['off','Hidden']].map(([id,label])=><button key={id} type="button" aria-pressed={d.enquiry.mode===id} disabled={busy} onClick={()=>commit({enquiry:{...d.enquiry,mode:id,button:d.enquiry.mode===id?d.enquiry.button:id==='external'?'Contact us':'Check enquiry'}},false)}>{label}</button>)}
   </div>
   {d.enquiry.mode==='demo'&&<p className="detail-note">The form validates input locally. It does not send or store messages.</p>}
   {d.enquiry.mode==='external'&&<p className="detail-note">Visitors open your verified contact page to submit their enquiry.</p>}
   {d.enquiry.mode!=='off'&&<>
    {rowField(d.enquiry,patch=>commit({enquiry:{...d.enquiry,...patch}}),'Enquiry heading','heading',100)}
    {rowField(d.enquiry,patch=>commit({enquiry:{...d.enquiry,...patch}}),'Description','description',350,{textarea:true})}
    {rowField(d.enquiry,patch=>commit({enquiry:{...d.enquiry,...patch}}),'Button text','button',40)}
    {d.enquiry.mode==='external'&&rowField(d.enquiry,patch=>commit({enquiry:{...d.enquiry,...patch}}),'Contact page URL','url',500,{type:'url'})}
    <label className="check-row"><input type="checkbox" checked={d.enquiry.featureAsk} disabled={busy} onChange={e=>commit({enquiry:{...d.enquiry,featureAsk:e.target.checked}},false)}/><span>Show “Ask about this” on feature cards</span></label>
   </>}
  </section>}
 </div>
}
