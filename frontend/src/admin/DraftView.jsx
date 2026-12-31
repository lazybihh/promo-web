import {useEffect,useRef,useState} from 'react'
import {toSlide,welcomeSlide} from '@arc/shared/site'
import {listWebsites} from '../services/websiteService'
import {getPublicBranding} from '../services/settingsService'
import '../App.css'
import './DraftView.css'

// A saved draft, full screen. The data comes from the signed-in API, never from a public address.
export default function DraftView(){
 const frame=useRef(),[message,setMessage]=useState(null),[error,setError]=useState('')
 useEffect(()=>{
  const slug=location.hash.slice(7)
  Promise.all([listWebsites(),getPublicBranding()]).then(([list,b])=>{
   const w=list.find(x=>x.slug===slug)
   if(!w)return setError('This website no longer exists.')
   setMessage({...toSlide({...w,config:w.draft}),reset:0,welcome:welcomeSlide(b.welcome,b.settings),others:list.filter(x=>x!==w&&x.visible).map(x=>toSlide({...x,config:x.published}))})
  }).catch(e=>setError(e.status===401?'Sign in at /admin, then reload this page.':e.message))
 },[])
 const send=()=>message&&frame.current?.contentWindow.postMessage(message,location.origin)
 useEffect(()=>{
  const ready=e=>e.source===frame.current?.contentWindow&&e.data==='preview-ready'&&send()
  addEventListener('message',ready);send()
  return ()=>removeEventListener('message',ready)
 },[message])
 if(error)return <p className="draftview-error" role="alert">{error}</p>
 return <iframe className="draftview" ref={frame} title="Draft preview" src="/admin#preview"/>
}
