import {useEffect,useRef,useState,useSyncExternalStore} from 'react'
import {mediaUrl} from '../services/api'
import './CustomBackdrop.css'

const useMedia=query=>useSyncExternalStore(change=>{const m=matchMedia(query);m.addEventListener('change',change);return ()=>m.removeEventListener('change',change)},()=>matchMedia(query).matches)

// Uploaded image or video behind a slide. Nothing downloads until the slide is needed.
export default function CustomBackdrop({media:m,active,warm,paused}){
 const small=useMedia('(max-width: 700px)'),calm=useMedia('(prefers-reduced-motion: reduce)')
 const video=useRef()
 const isVideo=m.bgMode==='video'
 const [seen,setSeen]=useState(active)
 useEffect(()=>{if(active)setSeen(true)},[active])
 const src=isVideo?(small&&m.bgVideoMobile)||m.bgVideo:(small&&m.bgImageMobile)||m.bgImage
 const staticMode=calm||m.backgroundMotion==='still'
 const playing=isVideo&&src&&seen&&(!staticMode||!m.bgPoster)
 useEffect(()=>{
  const v=video.current
  if(!v)return
  v.muted=true
  if(active&&!paused&&!staticMode&&!document.hidden)v.play().catch(()=>{})
  else v.pause()
  const visibility=()=>{if(active&&!paused&&!staticMode&&!document.hidden)v.play().catch(()=>{});else v.pause()}
  document.addEventListener('visibilitychange',visibility)
  return ()=>document.removeEventListener('visibilitychange',visibility)
 },[active,paused,playing,src,staticMode])
 const style={objectFit:m.bgFit,objectPosition:m.bgPosition}
 const still=isVideo?m.bgPoster:src
 return <div className="custom-media">
  {still&&(seen||warm)&&<img src={mediaUrl(still)} style={style} alt=""/>}
  {playing&&<video key={src} ref={video} src={mediaUrl(src)} style={style} muted loop playsInline preload="auto"/>}
  <i style={{background:m.bgOverlay,opacity:m.bgOpacity/100}}/>
 </div>
}
