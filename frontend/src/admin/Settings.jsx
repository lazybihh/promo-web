import {useEffect,useRef,useState} from 'react'
import {changePassword as updatePassword} from '../services/authService'
import {saveSettings} from '../services/settingsService'
import {uploadImage} from '../services/uploadService'
import Upload from './Upload'
import './forms.css'
import './Settings.css'

export default function Settings({record,back,onSaved,guardRef}){
 const [config,setConfig]=useState(record.config)
 const [revision,setRevision]=useState(record.revision)
 const [saved,setSaved]=useState(JSON.stringify(record.config))
 const [status,setStatus]=useState(''),[busy,setBusy]=useState(false)
 const [current,setCurrent]=useState(''),[password,setPassword]=useState(''),[confirmPassword,setConfirm]=useState(''),[passwordStatus,setPasswordStatus]=useState('')
 const files=useRef(new Map())
 const dirty=JSON.stringify(config)!==saved
 const passwordDirty=!!(current||password||confirmPassword)
 useEffect(()=>{
  if(!guardRef)return
  guardRef.current=()=>!busy&&(!(dirty||passwordDirty)||confirm('Leave without saving your settings?'))
  return ()=>{guardRef.current=null}
 },[guardRef,dirty,passwordDirty,busy])
 useEffect(()=>()=>{for(const url of files.current.keys())URL.revokeObjectURL(url)},[])
 useEffect(()=>{
  if(!dirty&&!passwordDirty)return
  const warn=e=>e.preventDefault()
  addEventListener('beforeunload',warn)
  return ()=>removeEventListener('beforeunload',warn)
 },[dirty,passwordDirty])
 const patch=(k,v)=>{setConfig(c=>({...c,[k]:v}));setStatus('')}
 async function save(e){
  e.preventDefault();setBusy(true);setStatus('Saving…')
  try{
   const next={...config}
   for(const k of ['logo','favicon'])if(next[k]?.startsWith('blob:'))next[k]=await uploadImage(files.current.get(next[k]),p=>setStatus('Uploading '+k+': '+p+'%'))
   const result=await saveSettings(revision,next)
   setRevision(result.revision);setConfig(result.config);setSaved(JSON.stringify(result.config));onSaved(result.config);setStatus('Settings saved')
  }catch(e){setStatus(e.message)}
  finally{setBusy(false)}
 }
 async function changePassword(e){
  e.preventDefault()
  if(password!==confirmPassword)return setPasswordStatus('New passwords do not match.')
  setBusy(true);setPasswordStatus('Changing password…')
  try{await updatePassword(current,password);setCurrent('');setPassword('');setConfirm('');setPasswordStatus('Password updated. Other sessions were signed out.')}
  catch(e){setPasswordStatus(e.message)}
  finally{setBusy(false)}
 }
 return <div className="settings-page">
  <header className="actionbar"><div><button className="back" aria-label="Back" disabled={busy} onClick={()=>{if(!(dirty||passwordDirty)||confirm('Leave without saving your settings?'))back()}}>← Back</button><h1>Settings</h1></div><span role="status">{status||(dirty?'Unsaved changes':'')}</span></header>
  <form className="editpanel" onSubmit={save}><div className="panel">
   <div className="editor-section"><h2>Site branding</h2><p>Shown on the public welcome page, unless its own logo is set.</p></div>
   <label className="wide-field">Site name<input disabled={busy} required maxLength={48} value={config.siteName} onChange={e=>patch('siteName',e.target.value)}/></label>
   
   {['logo','favicon'].map(k=><Upload kind={k} key={k} disabled={busy} value={config[k]} set={(url,file)=>{if(file)files.current.set(url,file);patch(k,url)}}/>)}
   <div className="editor-section"><h2>Page metadata</h2></div>
   <label className="wide-field">Browser title<input disabled={busy} maxLength={100} value={config.seoTitle} onChange={e=>patch('seoTitle',e.target.value)}/></label>
   <label className="wide-field">Meta description<textarea disabled={busy} maxLength={300} value={config.seoDescription} onChange={e=>patch('seoDescription',e.target.value)}/></label>
   <button className="main" disabled={busy||!dirty}>Save settings</button>
  </div></form>
  <form className="editpanel" onSubmit={changePassword}><div className="panel">
   <div className="editor-section"><h2>Change admin password</h2></div>
   <label>Current password<input disabled={busy} required type="password" autoComplete="current-password" value={current} onChange={e=>setCurrent(e.target.value)}/></label>
   <label>New password<input disabled={busy} required type="password" minLength={10} maxLength={72} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
   <label>Confirm new password<input disabled={busy} required type="password" minLength={10} autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirm(e.target.value)}/></label>
   <button className="main" type="submit" disabled={busy}>Update password</button><p role="status">{passwordStatus}</p>
  </div></form>
 </div>
}
