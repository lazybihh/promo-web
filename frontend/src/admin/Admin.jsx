import {useEffect,useState} from 'react'
import Login from './Login'
import {api, mediaUrl} from '../lib/api'
import {ArrowUpRight} from 'lucide-react'
import Websites from './Websites'
import Editor from './Editor'
import Settings from './Settings'
import './admin.css'

export default function Admin(){
 const [site,open]=useState(null),[settings,openSettings]=useState(null)
 const [branding,setBranding]=useState({siteName:'Arc Studio'}),[welcome,setWelcome]=useState(null)
 const [list,setList]=useState(null),[auth,setAuth]=useState(true),[error,setError]=useState('')
 const fail=e=>e.status===401?setAuth(false):setError(e.message)
 const load=()=>Promise.all([api('admin/websites'),api('public/branding')]).then(([l,b])=>{setList(l);setBranding(b.settings);setWelcome(b.welcome);setAuth(true);setError('')}).catch(fail)
 const openWelcome=()=>api('admin/welcome').then(w=>{setError('');open(w)}).catch(fail)
 const showSettings=()=>api('admin/settings').then(s=>{setError('');openSettings(s)}).catch(fail)
 const back=()=>{open(null);openSettings(null);load()}
 useEffect(()=>{load()},[])
 // Thumbnails are made on the server, so look again while any is out of date.
 useEffect(()=>{if(!site&&!settings&&auth&&list?.some(w=>w.thumbRev!==w.revision)){const t=setTimeout(load,3000);return ()=>clearTimeout(t)}},[list,site,settings,auth])
 if(!auth)return <Login done={load}/>
 const editing=!!(site||settings)
 return <div className="admin">
  <header className="top"><div className="wrap">
   <strong className="word">{branding.logo?<img src={mediaUrl(branding.logo)} alt=""/>:<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 20 12 2l10 18h-4L12 9l-6 11zM10 19l2-4 2 4z"/></svg>}{branding.siteName}</strong>
   <nav aria-label="Admin navigation">
    <button aria-current={!settings&&site?.slug!=='welcome'?'page':undefined} disabled={editing} onClick={load}>Websites</button>
    <button aria-current={site?.slug==='welcome'?'page':undefined} disabled={editing||!list} onClick={openWelcome}>Welcome Page</button>
    <button aria-current={settings?'page':undefined} disabled={editing||!list} onClick={showSettings}>Settings</button>
   </nav>
   <a href="/" target="_blank" rel="noopener noreferrer">Preview site <ArrowUpRight size={16}/></a><button disabled={editing} onClick={()=>api('logout',{}).then(()=>{open(null);setAuth(false)}).catch(fail)}>Sign out</button>
  </div></header>
  <main className="wrap">{site?<Editor key={site.slug} site={site} others={list.filter(w=>w.slug!==site.slug&&w.visible)} branding={branding} welcome={welcome} back={back}/>:settings?<Settings record={settings} onSaved={setBranding} back={back}/>:error?<p role="alert">{error} <button onClick={load}>Try again</button></p>:list?<Websites list={list} edit={open} reload={load}/>:<p>Loading websites…</p>}</main>
 </div>
}
