import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Globe,Hand,LogOut,Settings as SettingsIcon} from 'lucide-react'
import {logout} from '../services/authService'
import {listWebsites} from '../services/websiteService'
import {getPublicBranding,getSettings,getWelcome} from '../services/settingsService'
import '../App.css'
import './main.css'
import Brand from './Brand'
import Login from './Login'
import Websites from './Websites'
import Editor from './Editor'
import Settings from './Settings'
import './Admin.css'

export default function Admin(){
 const [site,open]=useState(null),[settings,openSettings]=useState(null)
 const leaveGuard=useRef(null),[navBusy,setNavBusy]=useState(false)
 const [branding,setBranding]=useState({siteName:'Arc Studio'}),[welcome,setWelcome]=useState(null)
 // auth is null until the first load answers, so signed-out visitors never see the shell flash.
 const [list,setList]=useState(null),[auth,setAuth]=useState(null),[error,setError]=useState('')
 const fail=e=>{if(e.status===401)return setAuth(false);setAuth(true);setError(e.message)}
 const load=()=>Promise.all([listWebsites(),getPublicBranding()]).then(([l,b])=>{setList(l);setBranding(b.settings);setWelcome(b.welcome);setAuth(true);setError('')}).catch(fail)
 const clearEditor=()=>{open(null);openSettings(null);window.scrollTo(0,0)}
 const allowed=()=>!navBusy&&(leaveGuard.current?.()??true)
 const back=()=>{clearEditor();load()}
 // Request the destination only after the active screen accepts leaving; keep
 // the navigation usable and avoid switching away mid-save or mid-upload.
 const navigate=async(target)=>{
  if((target==='welcome'&&site?.slug==='welcome')||(target==='settings'&&settings))return
  if(!allowed())return
  if(target==='websites'){back();return}
  clearEditor();setNavBusy(true);setError('')
  try{
   if(target==='welcome')open(await getWelcome())
   else if(target==='settings')openSettings(await getSettings())
  }catch(e){fail(e)}finally{setNavBusy(false)}
 }
 const signOut=async()=>{
  if(!allowed())return
  setNavBusy(true)
  try{await logout();clearEditor();setError('');setAuth(false)}catch(e){fail(e)}finally{setNavBusy(false)}
 }
 useEffect(()=>{load()},[])
 // Thumbnails are made on the server, so look again while any is out of date.
 useEffect(()=>{if(!site&&!settings&&auth&&list?.some(w=>w.thumbRev!==w.revision)){const t=setTimeout(load,3000);return ()=>clearTimeout(t)}},[list,site,settings,auth])
 if(auth===null)return <div className="admin"><p className="booting" role="status">Loading…</p></div>
 if(!auth)return <Login done={load}/>
 const onWelcome=site?.slug==='welcome'
 return <div className="admin">
  <header className="top"><div className="wrap">
   <Brand name={branding.siteName} logo={branding.logo}/>
   <nav aria-label="Admin navigation">
    <button aria-current={!settings&&!onWelcome?'page':undefined} disabled={navBusy} onClick={()=>navigate('websites')}><Globe size={16}/>Websites</button>
    <button aria-current={onWelcome?'page':undefined} disabled={navBusy||!list} onClick={()=>navigate('welcome')}><Hand size={16}/>Welcome Page</button>
    <button aria-current={settings?'page':undefined} disabled={navBusy||!list} onClick={()=>navigate('settings')}><SettingsIcon size={16}/>Settings</button>
   </nav>
   <div className="account">
    <a href="/" target="_blank" rel="noopener noreferrer">Preview site <ArrowUpRight size={16}/></a>
    <button disabled={navBusy} onClick={signOut}><LogOut size={16}/>Sign out</button>
   </div>
  </div></header>
  <main className="wrap">{navBusy?<p role="status" className="booting">Opening…</p>:site?<Editor key={site.slug} site={site} others={list.filter(w=>w.slug!==site.slug&&w.visible)} branding={branding} welcome={welcome} back={back} guardRef={leaveGuard}/>:settings?<Settings record={settings} onSaved={setBranding} back={back} guardRef={leaveGuard}/>:<>
   {error&&<p className="notice" role="alert">{error} <button onClick={load}>Try again</button></p>}
   {list?<Websites list={list} edit={open} reload={load}/>:!error&&<p role="status">Loading websites…</p>}
  </>}</main>
 </div>
}
