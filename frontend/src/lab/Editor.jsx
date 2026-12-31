
import {palette,safe} from '../information/settings'
import './Editor.css'

function Field({label,value,edit,multi=false,max=90,url=false}){
 const Tag=multi?'textarea':'input'
 return <label>{label}<Tag value={value??''} maxLength={url?500:max} onChange={e=>edit(e.target.value)}/>
 {url&&value&&!safe(value)&&<small>Use a complete HTTPS address.</small>}</label>
}
function Options({label,values,value,edit}){
 return <label>{label}<select value={value??''} onChange={e=>edit(e.target.value)}>{values.map(x=><option key={x} value={x}>{x||'Layout default'}</option>)}</select></label>
}
function List({items,edit,empty,title,limit,render}){
 return <fieldset><legend>{title}</legend>{items.map((item,i)=>{
  function move(dir){
   const list=[...items]
   list.splice(i+dir,0,...list.splice(i,1))
   edit(list)
  }
  return <div key={i} className="entry">
   {render(item,patch=>edit(items.map((v,j)=>i===j?{...v,...patch}:v)))}
   <div><button disabled={!i} onClick={()=>move(-1)} aria-label="Move up">↑</button>
   <button disabled={i===items.length-1} onClick={()=>move(1)} aria-label="Move down">↓</button>
   <button onClick={()=>edit(items.filter((_,j)=>j!==i))}>Remove</button></div>
  </div>
 })}{items.length<limit&&<button onClick={()=>edit([...items,empty])}>＋ Add {title.toLowerCase()}</button>}</fieldset>
}
const colors={
 'Text & accents':{heading:'Heading',body:'Description',highlight:'Highlight',end:'Gradient end',category:'Category',badge:'Badge fill',badgeBorder:'Badge outline'},
 'Visit button':{primary:'Background',primaryText:'Text',primaryBorder:'Border'},
 'Details button':{secondary:'Background',secondaryText:'Text',secondaryBorder:'Border'},
 'Hover & icons':{hover:'Button hover',hoverText:'Hover text',icon:'Feature icons',iconBg:'Icon fill',social:'Social icons',socialHover:'Social hover'},
 'Card':{surface:'Card fill',outline:'Card outline'}
}
export default function Editor({tab,set,d,change,upload,clear,message,close}){

 const c=d.custom||{},base=palette(d)
 function style(k,v){
  const next={...c}
  if(v===undefined||v==='')delete next[k];else next[k]=v
  change({custom:next,match:false})
 }
 const field=(label,k,opts={})=><Field label={label} value={d[k]} edit={v=>change({[k]:v})} {...opts}/>
 const option=(label,k,values)=><Options label={label} values={values} value={c[k]} edit={v=>style(k,v)}/>
 const slider=(name,k,min,max,fallback)=><label>{name} · {c[k]??fallback}<input type="range" min={min} max={max} value={c[k]??fallback} onChange={e=>style(k,+e.target.value)}/></label>
 return <aside className="editor" aria-label="Edit information">
  <div className="ed-head"><b>{d.name}</b><button onClick={close} aria-label="Close editor">✕</button></div>
  <div className="tabs">{['Content','Style','Social','Images'].map(t=><button key={t} aria-pressed={t===tab} onClick={()=>set(t)}>{t}</button>)}</div>
  <div className="fields" key={tab}>
   {tab==='Content'&&<>
    <Options label="Information position" values={['left','right']} value={d.composition} edit={composition=>change({composition})}/>
    {field('Website name','title',{max:48})}
    {field('Category','category',{max:54})}
    {field('Tagline · Editorial & Impact','tagline',{multi:true})}
    {field('Highlight in heading','highlight')}
    {field('Description','summary',{multi:true,max:420})}
    {field('Details popup text','details',{multi:true,max:1800})}
    {['visit','details'].map(k=><Field key={k} label={k==='visit'?'Visit button':'Details button'} value={d.buttons[k]} edit={v=>change({buttons:{...d.buttons,[k]:v}})} max={32}/>)}
    {field('Website URL','url',{url:true})}
    {field('Details URL · blank opens popup','detailsUrl',{url:true})}
    <label><input type="checkbox" checked={d.heroFeatures!==false} onChange={e=>change({heroFeatures:e.target.checked})}/> Show features on the hero</label>
    <List title="Feature" limit={6} empty={{label:'',icon:'check'}} items={d.features.map((label,i)=>({label,icon:d.icons[i]||'check'}))} edit={list=>change({features:list.map(x=>x.label),icons:list.map(x=>x.icon)})}
     render={(x,edit)=><><Field label="Feature label" value={x.label} edit={label=>edit({label})}/><Options label="Icon" values={['grid','search','book','people','star','check','play']} value={x.icon} edit={icon=>edit({icon})}/></>}/>
    <label><input type="checkbox" checked={d.heroStats!==false} onChange={e=>change({heroStats:e.target.checked})}/> Show statistics on the hero</label>
    <List title="Statistic" limit={3} empty={{label:'',value:''}} items={d.stats} edit={stats=>change({stats})}
     render={(x,edit)=><><Field label="Value" value={x.value} edit={value=>edit({value})}/><Field label="Label" value={x.label} edit={label=>edit({label})}/></>}/>
    <small>All layouts support features and statistics. Extra content opens in the details panel when space is limited.</small>
   </>}
   {tab==='Social'&&<>
    <label><input type="checkbox" checked={d.showSocials} onChange={e=>change({showSocials:e.target.checked})}/> Show profiles</label>
    {!d.socials.length&&<small>No profile links yet. Add an official account below. Sharing links are separate.</small>}
    <label><input type="checkbox" checked={d.sharing!==false} onChange={e=>change({sharing:e.target.checked})}/> Allow website sharing</label>
    <small>Up to four icons appear directly. Extra profiles open from the + count. Use Instagram, LinkedIn, Facebook, X or YouTube for a matching icon. Other networks use a link icon.</small>
    <List title="Profile" limit={12} empty={{label:'',url:''}} items={d.socials} edit={socials=>change({socials,showSocials:socials.length>d.socials.length?true:d.showSocials})} render={(x,edit)=><>
     <Field label="Network" value={x.label} edit={label=>edit({label})}/>
     <Field label="Profile URL" url value={x.url} edit={url=>edit({url})}/>
    </>}/>
   </>}
   {tab==='Images'&&<>
    <small>These files stay on your device until you reload.</small>
    {['logo','desktop','mobile'].map(k=><label key={k}>{k}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>upload(e,k)}/>{d.local?.[k]&&<button onClick={()=>clear(k)}>Remove replacement</button>}</label>)}
   </>}
   {tab==='Style'&&<>
    <div className="tabs"><button aria-pressed={d.match} onClick={()=>change({match:true})}>Match Theme</button><button aria-pressed={!d.match} onClick={()=>change({match:false})}>Custom</button></div>
    <small>{d.match?'Using the banner palette. Select Custom to override individual settings.':'Unchanged settings follow the banner. Use ↺ to undo one change.'}</small>
    <button onClick={()=>change({custom:{},match:true})}>Reset to Theme</button>
    {!d.match&&<>
    {Object.entries(colors).map(([group,keys])=><fieldset key={group}><legend>{group}</legend>
     {Object.entries(keys).map(([k,label])=><div className="swatch" key={k}>
      <label>{label}<input type="color" value={c[k]||base[k]||base.highlight} onChange={e=>style(k,e.target.value)}/></label>
      <button disabled={!c[k]} aria-label={'Reset '+k} onClick={()=>style(k)}>↺</button></div>)}
    </fieldset>)}
    {option('Heading font','font',['','Sans','Serif'])}
    {option('Weight','weight',['','400','500','600','800'])}
    {option('Alignment','align',['left','center','right'])}
    {option('Social icons','socialShape',['Circle','Square'])}
    {slider('Heading scale %','size',65,135,100)}
    {slider('Body scale %','textSize',80,130,100)}
    {slider('Spacing %','spacing',60,140,100)}
    {slider('Button radius','radius',0,36,['I01','I02','I04'].includes(d.info)?32:11)}
    {slider('Card radius','corner',0,40,24)}
    {slider('Card opacity %','opacity',10,100,d.info==='I02'?53:86)}
    </>}
   </>}
  </div>
  <small role="status">{message||'Browser preview'}</small>
 </aside>
}
