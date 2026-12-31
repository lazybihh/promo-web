import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Monitor, Smartphone, Image, ExternalLink, Trash2 } from 'lucide-react'
import { mediaUrl } from '../services/api'
import './Upload.css'

const kinds={
 desktop:['Desktop screenshot',1350,0,'1600 px wide or more',Monitor],
 mobile:['Mobile screenshot',780,0,'780 px wide or more',Smartphone],
 logo:['Website logo',128,128,'at least 128 × 128 px',Image],
 favicon:['Navigation favicon',64,64,'square, at least 64 × 64 px',Image],
 detail:['Detail screenshot',1000,0,'at least 1200 px wide',Image],
 about:['About image',800,0,'at least 1000 px wide',Image]
}
const types=['image/png','image/jpeg','image/webp']
export default function Upload({kind,value,set,disabled=false,resolveSource=mediaUrl,customLabel}){
 const [defaultLabel,minW,minH,advice,Symbol]=kinds[kind]
 const label=customLabel||defaultLabel
 const [info,setInfo]=useState(null),[error,setError]=useState(''),[drag,setDrag]=useState(false),[pending,setPending]=useState(false),[local,setLocal]=useState(null)
 const input=useRef(),request=useRef(0),locked=useRef(disabled)
 const src=resolveSource(value)
 locked.current=disabled
 useEffect(()=>{request.current++;setPending(false)},[value])
 useEffect(()=>()=>{request.current++},[])
 async function choose(file){
  if(locked.current||!file)return
  setError('')
  const id=++request.current
  if(!types.includes(file.type)||file.size>10e6){setPending(false);setError('Use a PNG, JPEG or WebP image up to 10 MB.');return}
  const url=URL.createObjectURL(file)
  setPending(true)
  try{
   const img=new window.Image()
   img.src=url
   await img.decode()
   if(img.naturalWidth>16000||img.naturalHeight>16000)throw new Error('Image dimensions must be at most 16000 pixels per side.')
   if(id!==request.current||locked.current){URL.revokeObjectURL(url);return}
   setLocal({url,name:file.name,size:file.size})
   set(url,file)
  }catch(e){
   URL.revokeObjectURL(url)
   if(id===request.current)setError(e.message==='Image dimensions must be at most 16000 pixels per side.'?e.message:'This file is not a readable image.')
  }finally{if(id===request.current)setPending(false)}
 }
 const meta=info?.src===src?info:null
 const warnings=meta?[(meta.w<minW||meta.h<minH)&&'Small image: it may look soft.',kind==='favicon'&&meta.w!==meta.h&&'Not square.',meta.h>8192&&'Very tall: skips the sharpening step.'].filter(Boolean):[]
 const file=local?.url===value?local:null
 const remove=()=>{request.current++;setError('');setPending(false);set('')}
 return <fieldset className={'upload upload-'+kind+(drag?' dragging':'')} onDragOver={e=>{e.preventDefault();if(!disabled)setDrag(true)}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget))setDrag(false)}} onDrop={e=>{e.preventDefault();setDrag(false);choose(e.dataTransfer.files[0])}}>
  <legend><Symbol size={15}/>{label}</legend>
  {value?<div className="upload-preview">
   <img key={src} src={src} alt={label} onLoad={e=>setInfo({src,w:e.currentTarget.naturalWidth,h:e.currentTarget.naturalHeight})} onError={()=>setError('Could not load this image. Replace it or try again.')}/>
   <a href={src} target="_blank" rel="noopener noreferrer" aria-label={'View full size '+label.toLowerCase()} title="View full size"><ExternalLink size={15}/></a>
  </div>:<div className="upload-empty"><ImagePlus size={25}/><span>Drop an image or browse</span></div>}
  <div className="upload-description">
   {file&&<strong title={file.name}>{file.name}</strong>}
   {meta&&<small>{meta.w} × {meta.h} px{file?' · '+Math.ceil(file.size/1024)+' KB':''}</small>}
   <small>Recommended: {advice}.</small>
   {warnings.map(w=><small key={w} className="warn">{w}</small>)}
   {pending&&<small role="status">Checking image…</small>}
   {error&&<small role="alert" className="warn">{error}</small>}
  </div>
  <div className="upload-actions">
   <input ref={input} type="file" accept={types.join(',')} aria-label={label+' file'} disabled={disabled} onChange={e=>{choose(e.target.files[0]);e.target.value=''}}/>
   <button type="button" disabled={disabled||pending} onClick={()=>input.current.click()}>{value?'Replace':'Browse'}</button>
   {value&&<button type="button" className="upload-remove" disabled={disabled} aria-label={'Remove '+label.toLowerCase()} title="Remove image" onClick={remove}><Trash2 size={16}/>Remove</button>}
  </div>
 </fieldset>
}
