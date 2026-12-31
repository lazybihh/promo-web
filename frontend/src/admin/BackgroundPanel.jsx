import {useState} from 'react'
import {mediaUrl} from '../services/api'
import './BackgroundPanel.css'

const stills=['image/jpeg','image/png','image/webp'],videos=['video/mp4','video/webm']
const fields={
 image:[['bgImage','Background image'],['bgImageMobile','Mobile image (optional)']],
 video:[['bgVideo','Background video'],['bgVideoMobile','Mobile video (optional)'],['bgPoster','Poster / fallback image']]
}

// Background mode and custom media controls. Preset thumbnails are passed in as children.
export default function BackgroundPanel({now,change,addFile,bare,setBare,children}){
 const [error,setError]=useState('')
 const mode=now.bgMode
 function choose(key,isVideo,file){
  if(!file)return
  const limit=isVideo?25:5
  if(!(isVideo?videos:stills).includes(file.type)||file.size>limit*1024*1024)
   return setError((isVideo?'Use an MP4 or WebM video':'Use a JPG, PNG or WebP image')+' up to '+limit+' MB.')
  setError('')
  const url=URL.createObjectURL(file)
  addFile(url,file)
  change({[key]:url},false)
 }
 return <div className="bgpanel">
  <div className="bgmodes" role="group" aria-label="Background mode">
   {[['preset','Preset'],['image','Custom image'],['video','Custom video']].map(([id,name])=>
    <button type="button" key={id} aria-pressed={mode===id} onClick={()=>{setError('');mode!==id&&change({bgMode:id},false)}}>{name}</button>)}
  </div>
  <button type="button" className="bg-preview-only" aria-pressed={bare} onClick={()=>setBare(!bare)}>{bare?'Show full page':'Preview background only'}</button>
  {mode==='preset'?children:<>
   {fields[mode].map(([key,label])=>{
    const isVideo=key.startsWith('bgVideo')
    return <fieldset key={key}>
     <legend>{label}</legend>
     {now[key]&&(isVideo?<video src={mediaUrl(now[key])} muted controls preload="metadata"/>:<img src={mediaUrl(now[key])} alt={label}/>)}
     <label>{now[key]?'Replace':'Upload'} ({isVideo?'MP4, WebM, 25 MB':'JPG, PNG, WebP, 5 MB'})
      <input type="file" accept={(isVideo?videos:stills).join()} onChange={e=>{choose(key,isVideo,e.target.files[0]);e.target.value=''}}/></label>
     {now[key]&&<button type="button" onClick={()=>change({[key]:''},false)}>Remove</button>}
    </fieldset>
   })}
   {error&&<p role="alert">{error}</p>}
   <label>Fit<select value={now.bgFit} onChange={e=>change({bgFit:e.target.value})}><option value="cover">Fill the screen</option><option value="contain">Show all of it</option></select></label>
   <label>Position<select value={now.bgPosition} onChange={e=>change({bgPosition:e.target.value})}>{['center','top','bottom','left','right'].map(v=><option key={v}>{v}</option>)}</select></label>
   <label>Overlay colour<input type="color" value={now.bgOverlay} onChange={e=>change({bgOverlay:e.target.value})}/></label>
   <div className="bgmodes">
    <button type="button" onClick={()=>change({bgOverlay:'#000000'},false)}>Dark</button>
    <button type="button" onClick={()=>change({bgOverlay:'#ffffff'},false)}>Light</button>
   </div>
   <label>Overlay opacity: {now.bgOpacity}%<input type="range" min="0" max="90" value={now.bgOpacity} onChange={e=>change({bgOpacity:Number(e.target.value)})}/></label>
  </>}
 </div>
}
