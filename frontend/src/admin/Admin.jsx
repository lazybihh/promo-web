import {useEffect,useState} from 'react'
import {ArrowUpRight,Globe,Hand,LogOut,Settings as SettingsIcon} from 'lucide-react'
import {logout} from '../services/authService'
import {listWebsites} from '../services/websiteService'
import {getPublicBranding,getSettings,getWelcome} from '../services/settingsService'
import Brand from './Brand'
import Login from './Login'
import Websites from './Websites'
import Editor from './Editor'
import Settings from './Settings'
import './Admin.css'

export default function Admin(){
 const [site,open]=useState(null),[settings,openSettings]=useState(null)
 const [branding,setBranding]=useState({siteName:'Arc Studio'}),[welcome,setWelcome]=useState(null)
 // auth is null until the first load answers, so signed-out visitors never see the shell flash.
 const [list,setList]=useState(null),[auth,setAuth]=useState(null),[error,setError]=useState('')
 const fail=e=>{if(e.status===401)return setAuth(false);setAuth(true);setError(e.message)}
 const load=()=>Promise.all([listWebsites(),getPublicBranding()]).then(([l,b])=>{setList(l);setBranding(b.settings);setWelcome(b.welcome);setAuth(true);setError('')}).catch(fail)
 const openWelcome=()=>getWelcome().then(w=>{setError('');open(w)}).catch(fail)
 const showSettings=()=>getSettings().then(s=>{setError('');openSettings(s)}).catch(fail)
 const signOut=()=>logout().then(()=>{open(null);setError('');setAuth(false)}).catch(fail)
 const back=()=>{open(null);openSettings(null);load()}
 useEffect(()=>{load()},[])
 // Thumbnails are made on the server, so look again while any is out of date.
 useEffect(()=>{if(!site&&!settings&&auth&&list?.some(w=>w.thumbRev!==w.revision)){const t=setTimeout(load,3000);return ()=>clearTimeout(t)}},[list,site,settings,auth])
 if(auth===null)return <div className="admin"><p className="booting" role="status">Loading…</p></div>
 if(!auth)return <Login done={load}/>
 const editing=!!(site||settings)
 const onWelcome=site?.slug==='welcome'
 const hint=editing?'Use Back to leave this screen':undefined
 return <div className="admin">
  <header className="top"><div className="wrap">
   <Brand name={branding.siteName} logo={branding.logo}/>
   <nav aria-label="Admin navigation">
    <button aria-current={!settings&&!onWelcome?'page':undefined} disabled={editing} title={hint} onClick={load}><Globe size={16}/>Websites</button>
    <button aria-current={onWelcome?'page':undefined} disabled={editing||!list} title={hint} onClick={openWelcome}><Hand size={16}/>Welcome Page</button>
    <button aria-current={settings?'page':undefined} disabled={editing||!list} title={hint} onClick={showSettings}><SettingsIcon size={16}/>Settings</button>
   </nav>
   <div className="account">
    <a href="/" target="_blank" rel="noopener noreferrer">Preview site <ArrowUpRight size={16}/></a>
    <button disabled={editing} title={hint} onClick={signOut}><LogOut size={16}/>Sign out</button>
   </div>
  </div></header>
  <main className="wrap">{site?<Editor key={site.slug} site={site} others={list.filter(w=>w.slug!==site.slug&&w.visible)} branding={branding} welcome={welcome} back={back}/>:settings?<Settings record={settings} onSaved={setBranding} back={back}/>:<>
   {error&&<p className="notice" role="alert">{error} <button onClick={load}>Try again</button></p>}
   {list?<Websites list={list} edit={open} reload={load}/>:!error&&<p role="status">Loading websites…</p>}
  </>}</main>
 </div>
}
