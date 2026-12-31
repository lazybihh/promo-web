import {useEffect,useState} from 'react'
import {mediaUrl} from '../services/api'
import './Upload.css'

const kinds={desktop:['Desktop screenshot',1350,0,'1600 px wide or more'],mobile:['Mobile screenshot',780,0,'780 px wide or more'],logo:['Website logo',128,128,'at least 128 × 128 px'],favicon:['Navigation favicon',64,64,'square, at least 64 × 64 px']}
export default function Upload({kind,value,set}){
 const [label,minW,minH,advice]=kinds[kind]
 const [info,setInfo]=useState(null),[error,setError]=useState('')
 useEffect(()=>{
  setInfo(null)
  if(!value)return
  let live=true
  const img=new Image(),src=mediaUrl(value)
  img.onload=async()=>{const size=(await(await fetch(src,{credentials:'include'})).blob()).size;live&&setInfo({w:img.naturalWidth,h:img.naturalHeight,size})}
  img.src=src
  return ()=>{live=false}
 },[value])
 async function choose(file){
  setError('')
  if(!file)return
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10e6)return setError('Use a PNG, JPEG or WebP image up to 10 MB.')
  const url=URL.createObjectURL(file)
  try{const img=new Image();img.src=url;await img.decode()}catch{URL.revokeObjectURL(url);return setError('This file is not a readable image.')}
  set(url,file)
 }
 const warnings=info?[(info.w<minW||info.h<minH)&&'Small image: it may look soft.',kind==='favicon'&&info.w!==info.h&&'Not square.',info.h>8192&&'Very tall: skips the sharpening step.'].filter(Boolean):[]
 return <fieldset className="upload" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();choose(e.dataTransfer.files[0])}}>
  <legend>{label}</legend>
  {value?<a href={mediaUrl(value)} target="_blank" title="View full size"><img src={mediaUrl(value)} alt={label}/></a>:<p>Drop an image here</p>}
  <small>{info&&`${info.w} × ${info.h} px, ${Math.ceil(info.size/1024)} KB. `}Recommended: {advice}.</small>
  {warnings.map(w=><small key={w} className="warn">{w}</small>)}
  {error&&<small role="alert" className="warn">{error}</small>}
  <label>{value?'Replace':'Browse'}<input type="file" accept="image/png,image/jpeg,image/webp" aria-label={label+' file'} onChange={e=>{choose(e.target.files[0]);e.target.value=''}}/></label>
  {value&&<button type="button" onClick={()=>set('')}>Remove {label.toLowerCase()}</button>}
 </fieldset>
}
