import {useEffect,useRef,useState} from 'react'
import {login} from '../services/authService'
import {getPublicBranding} from '../services/settingsService'
import Brand from './Brand'
import {Eye,EyeOff} from 'lucide-react'
import './Login.css'

export default function Login({done}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[brand,setBrand]=useState({})
 const password=useRef(),[visible,setVisible]=useState(false)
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
  <label>Password<span className="password-field"><input ref={password} name="password" type={visible?"text":"password"} autoComplete="current-password" required/><button type="button" aria-label={visible?"Hide password":"Show password"} onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button></span></label>
  {error&&<p role="alert">{error}</p>}
  <button className="main" disabled={busy}>{busy?'Signing in…':'Sign in'}</button>
 </form></div>
}
