import {useEffect,useRef,useState} from 'react'
import {login} from '../services/authService'
import {getPublicBranding} from '../services/settingsService'
import Brand from './Brand'
import './Login.css'

export default function Login({done}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[brand,setBrand]=useState({})
 const password=useRef()
 // Branding is public. The default name stays if it cannot be read.
 useEffect(()=>{getPublicBranding().then(b=>setBrand(b.settings||{})).catch(()=>{})},[])
 async function submit(e){
  e.preventDefault()
  const credentials=Object.fromEntries(new FormData(e.target))
  setBusy(true);setError('')
  try{await login(credentials);await done()}
  catch(x){
   // No status means the request never reached the server.
   setError(x.status?x.message:'Could not reach the server. Check your connection and try again.')
   password.current?.select()
  }
  setBusy(false)
 }
 return <div className="admin login"><form onSubmit={submit} aria-busy={busy}>
  <Brand name={brand.siteName||undefined} logo={brand.logo}/>
  <h1>Sign in</h1><p>Manage your websites.</p>
  <label>Email<input name="email" type="email" autoComplete="username" required autoFocus/></label>
  <label>Password<input ref={password} name="password" type="password" autoComplete="current-password" required/></label>
  {error&&<p role="alert">{error}</p>}
  <button className="main" disabled={busy}>{busy?'Signing in…':'Sign in'}</button>
 </form></div>
}
