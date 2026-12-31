import {useEffect,useRef} from 'react'
import Sharpen from './sharpen.worker.js?worker&inline'

// Keep the original image in flow for native scrolling and instant fallback.
// Only process visible screenshots, after the frame has settled.
export default function ScreenCapture({src,alt,active,tilted}){
  const image=useRef(null),buffer=useRef(null)
  useEffect(()=>{
    if(!active || !window.Worker || !window.OffscreenCanvas || !window.createImageBitmap)return
    const img=image.current,canvas=buffer.current
    let generation=0,timer,worker,lastWidth=0
    function clear(){
      generation++
      clearTimeout(timer)
      worker?.terminate()
      worker=null
      img.style.opacity=''
      canvas.hidden=true
      canvas.width=canvas.height=1
    }
    async function prepare(id,width,height){
      try{
        const source=await createImageBitmap(img)
        if(id!==generation){source.close();return}
        try{
          worker=new Sharpen()
          worker.onerror=()=>{if(id===generation)clear()}
          worker.onmessage=({data:bitmap})=>{
            try{
              if(id!==generation)return
              canvas.width=width
              canvas.height=height
              const ctx=canvas.getContext('bitmaprenderer')
              if(ctx)ctx.transferFromImageBitmap(bitmap)
              else canvas.getContext('2d').drawImage(bitmap,0,0)
              canvas.hidden=false
              img.style.opacity='0'
            }finally{
              bitmap.close()
              if(id===generation){worker?.terminate();worker=null}
            }
          }
          worker.postMessage({source,width,height,tilted},[source])
        }catch(error){source.close();throw error}
      }catch{if(id===generation)clear()}
    }
    const deck=img.closest(".deck")
    function queue(){
      if(deck?.dataset.moving)return
      const w=img.naturalWidth,h=img.naturalHeight
      const width=Math.round(img.clientWidth*window.devicePixelRatio)
      if(!w||!h||width===lastWidth)return
      lastWidth=width
      clear()
      const height=Math.round(img.clientHeight*window.devicePixelRatio)
      if(!width||!height||width>=w*.95||height>8192||width*height>3200000||w*h>16000000)return
      const id=generation
      timer=setTimeout(()=>prepare(id,width,height),180)
    }
    const observer=new ResizeObserver(queue)
    observer.observe(img)
    deck?.addEventListener("slideSettled",queue)
    img.addEventListener('load',queue)
    window.addEventListener('resize',queue)
    queue()
    return ()=>{
      observer.disconnect()
      deck?.removeEventListener("slideSettled",queue)
      img.removeEventListener('load',queue)
      window.removeEventListener('resize',queue)
      clear()
    }
  },[src,active,tilted])
  return <div className="capture"><img ref={image} src={src} alt={alt} draggable="false" decoding="async"/><canvas ref={buffer} hidden aria-hidden="true"/></div>
}
