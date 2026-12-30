import {useState} from 'react'
import {api} from './api'
import './Login.css'

export default function Login({done}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false)
 async function submit(e){
  e.preventDefault();setBusy(true);setError('')
  try{await api('login',Object.fromEntries(new FormData(e.target)));await done()}catch(x){setError(x.message)}
  setBusy(false)
 }
 return <div className="admin login"><form onSubmit={submit}>
  <h1>Arc Studio</h1><p>Sign in to manage your websites.</p>
  <label>Email<input name="email" type="email" autoComplete="username" required/></label>
  <label>Password<input name="password" type="password" autoComplete="current-password" required/></label>
  {error&&<p role="alert">{error}</p>}
  <button className="main" disabled={busy}>{busy?'Signing in…':'Sign in'}</button>
 </form></div>
}
