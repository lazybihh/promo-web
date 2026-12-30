import Editor from './Editor'
import {names} from '../information/settings'
import App from '../App'
import {useState} from 'react'
import {themes} from '../config/backgroundRegistry'
import {withTheme} from '../config/backgroundDefaults'
import {slides} from '../data/projects'
import {layouts} from '../layouts'
import {presets} from '../components/Devices'
import './DevicePicker.css'

const sites=slides.filter(s=>s.shots && s.enabled)
const key='arc:information:v5'
function initial(){
 try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}
}
export default function DevicePicker(){
 const [panel,setPanel]=useState('Content')
 const [editing,edit]=useState(false)
 const [preview,setPreview]=useState(false)
 const [site,select]=useState(sites[0])
 const [settings,save]=useState(initial)
 const [files,update]=useState({})
 const [message,notify]=useState('')
 const choice=settings[site.id]||{}
 const data=withTheme({...site,...choice},themes[choice.background]?choice.background:site.background)
 data.device=presets[choice.device]?choice.device:site.device
 data.picker=true
 data.changeSync=value=>change({syncScroll:value})
 data.editSocials=()=>{setPanel('Social');edit(true)}
 data.local=files[site.id]
 const v=data.theme, Layout=layouts[site.layout]
 function change(patch){
  const next={...settings,[site.id]:{...choice,...patch}}
  save(next)
  try{localStorage.setItem(key,JSON.stringify(next))}catch{notify('Session only')}
 }
 async function upload(e,kind){
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  const src=URL.createObjectURL(file)
  const img=new Image()
  img.src=src
  try{await img.decode()}catch{URL.revokeObjectURL(src);notify('Invalid image');return}
  URL.revokeObjectURL(data.local?.[kind])
  update(old=>({...old,[site.id]:{...old[site.id],[kind]:src}}))
  notify('Local until reload')
 }
 if(preview){
  const overrides=Object.fromEntries(sites.map(s=>{
   const pref=settings[s.id]||{}
   return [s.id,{...pref,background:themes[pref.background]?pref.background:s.background,
    device:presets[pref.device]?pref.device:s.device,local:files[s.id]}]
  }))
  return <><App overrides={overrides} initial={sites.indexOf(site)+1}/>
   <button className="toPicker" onClick={()=>setPreview(false)}>← Layouts</button></>
 }
 return <div className={editing?"workbench editing":"workbench"}><main className="picker">
  <header>
   <strong>Arc Studio</strong>
   <select aria-label="Website" value={site.id} onChange={e=>select(sites.find(s=>s.id===e.target.value))}>
    {sites.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
   </select>
   <select aria-label="Theme" value={data.background} onChange={e=>change({background:e.target.value})}>
    {Object.entries(themes).map(([id,t])=><option key={id} value={id}>{t.name}</option>)}
   </select>
   <select aria-label="Devices" value={data.device} onChange={e=>change({device:e.target.value})}>
    {Object.entries(presets).map(([id,name])=><option value={id} key={id}>{name}</option>)}
   </select>
   <button className="editToggle" aria-expanded={editing} onClick={()=>{setPanel("Content");edit(!editing)}}>Edit</button>
   <button className="tryDeck" onClick={()=>setPreview(true)}>Preview</button>
  </header>
  <section className="slide" style={{'--bg':v.bg,'--ink':v.ink,'--accent':v.accent,'--on-accent':v.onAccent}}>
   <Layout key={site.id} data={data} active near/>
  </section>
  <footer>{Object.entries(names).map(([id,title])=>
   <button key={id} aria-pressed={id===data.info} onClick={()=>change({info:id})}>
    <b>{id.slice(1)}</b><span>{title}</span>
   </button>)}</footer>
 </main>
 {editing&&<Editor tab={panel} set={setPanel} key={site.id} d={data} upload={upload} change={change} message={message} close={()=>edit(false)}
  clear={k=>{URL.revokeObjectURL(data.local[k]);update({...files,[site.id]:{...data.local,[k]:undefined}})}}/>}
 </div>
}
