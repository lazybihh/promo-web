import { platformIcon } from '../../../shared/socialPlatforms.js'
import Icon from './Icon'
import {useState} from 'react'

export function Social({links,edit,all,open,share}){
 const items=all?links:links.slice(0,4)
 if(!links.length&&!edit&&!share)return null
 return <nav className="connect" aria-label="Social links and sharing">
  {items.length>0&&<div className="i-social">
   {items.map((item,i)=><a key={i} aria-label={item.label} title={item.label} href={item.url} target="_blank" rel="noopener noreferrer"><Icon name={platformIcon(item)}/>{all&&<span>{item.label}</span>}</a>)}
  </div>}
  {!all&&links.length>4&&<button onClick={open} aria-label="All social profiles">+{links.length-4}</button>}
  {edit&&<button className="edit-social" title="Edit social profiles" aria-label="Edit social profiles" onClick={edit}><Icon name="plus"/>{!items.length&&'Add socials'}</button>}
  {share&&<button className="share-site" aria-label="Share website" title="Share website" onClick={share}><Icon name="share"/>{!edit&&!items.length&&'Share website'}</button>}
 </nav>
}

export function Share({url,title}){
 const [status,notify]=useState('')
 const link=encodeURIComponent(url)
 async function copy(){
  try{await navigator.clipboard.writeText(url);notify('Link copied')}
  catch{notify('Select the address below to copy it.')}
 }
 return <><h2>Share {title}</h2>
  <div className="share-list">
   {Object.entries({LinkedIn:'https://www.linkedin.com/sharing/share-offsite/?url=',WhatsApp:'https://wa.me/?text=',X:'https://twitter.com/intent/tweet?url='}).map(([label,base])=>
    <a key={label} href={base+link} target="_blank" rel="noopener noreferrer">{label}<Icon name="arrow"/></a>)}
   <button onClick={copy}>Copy link<Icon name="link"/></button>
  </div>
  <span role="status">{status}</span><input aria-label="Website address" value={url} readOnly onFocus={e=>e.target.select()}/>
 </>
}
