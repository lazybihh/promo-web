import useFit from './useFit'
import {Social,Share} from './Social'
import {useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {styling,safe} from './settings'
import Icon from './Icon'
import Editorial from './Editorial'
import Glass from './Glass'
import Grid from './Grid'
import Impact from './Impact'
import Identity from './Identity'
import './Information.css'
import './Finish.css'
import genzesLogo from '../details/img/logo-genzes.png'
import webmokLogo from '../details/img/logo-webmok.png'
import jobsLogo from '../details/img/logo-multiclout-jobs.png'
const originalLogos={genzes:genzesLogo,webmok:webmokLogo,'multiclout-jobs':jobsLogo}
import './Depth.css'
import './Revamp.css'
import '@fontsource/dm-sans/latin-800.css'
import '@fontsource/bodoni-moda/latin-500-italic.css'

const designs={I01:Editorial,I02:Glass,I03:Grid,I04:Impact,I05:Identity}
export default function Information({d,active}){
 const modal=useRef(),region=useRef()
 useFit(region)
 const [sharing,setSharing]=useState(false)
 function open(share=false){
  setSharing(share)
  modal.current.showModal()
  modal.current.scrollTop=0
 }
 const Layout=designs[d.info]||Editorial
 const visit=safe(d.url), secondary=safe(d.detailsUrl)
 const links=d.showSocials?d.socials.filter(s=>s.enabled!==false&&s.label.trim()&&safe(s.url)):[]
 const title=d.title.trim()||d.name
 const [broken,markBroken]=useState(null)
 const source=d.local?.logo||d.logo
 const logo=(broken!==source && source)||originalLogos[d.id]
 const heading=(text,last=false)=>{
  const at=d.highlight?text.toLowerCase().indexOf(d.highlight.toLowerCase()):-1
  const cut=text.lastIndexOf(' ')
  return <h2>{at<0?(last&&cut>0?<>{text.slice(0,cut)} <em>{text.slice(cut+1)}</em></>:text):<>{text.slice(0,at)}<em className={d.custom?.end&&!d.match?"gradient":""}>{text.slice(at,at+d.highlight.length)}</em>{text.slice(at+d.highlight.length)}</>}</h2>
 }
 const primary=visit&&d.buttons.visit&&<a className="i-primary" href={visit} target="_blank" rel="noopener noreferrer">{d.buttons.visit}<Icon name="arrow"/></a>
 const style=styling(d)
 const parts={
  title,heading,domain:visit&&new URL(visit).hostname,
  logo:logo?<img className="i-logo" src={logo} alt={title+" logo"} onError={()=>markBroken(logo)}/>:<span className="brandInitial" aria-hidden="true">{title.slice(0,1)}</span>,
  category:d.category&&<span className="i-cat">{d.category}</span>,
  description:d.summary&&<p className="i-body">{d.summary}</p>,
  features:d.features.some(f=>f.trim())&&<ul className="i-features">{d.features.map((f,i)=>f.trim()&&<li key={i}><Icon name={d.icons[i]||'check'}/>{f}</li>)}</ul>,
  actions:<div className="i-actions">{primary}{d.buttons.details&&(secondary?
   <a className="i-second" href={secondary} target="_blank" rel="noopener noreferrer">{d.buttons.details}</a>:
   <button className="i-second" onClick={d.openDetails||(()=>open())}>{d.buttons.details}</button>)}
   {(!d.buttons.details||secondary)&&<button className="read-all" onClick={()=>open()}>More info</button>}
  </div>,
  socials:<Social links={links} edit={d.editSocials} open={()=>open()} share={visit&&d.sharing!==false?()=>open(true):null}/>,
  stats:d.stats.some(x=>x.value&&x.label)&&<dl className="i-stats">{d.stats.map((x,i)=>x.value&&x.label&&<div key={i}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>
 }
 return <div ref={region} className="story" role="region" aria-label={title+' information'} tabIndex={0} key={d.info}>
  <div className={'i-block '+d.info} style={style} data-enter><Layout {...parts} features={d.heroFeatures!==false&&parts.features} stats={d.heroStats!==false&&parts.stats} d={d}/></div>
  {createPortal(<dialog className="i-dialog" ref={modal} style={style} aria-label={title+(sharing?' sharing':' details')}>
   <button className="i-close" aria-label="Close details" onClick={()=>modal.current.close()}>×</button>
   {sharing?<Share title={title} url={visit}/>:<>
    {parts.category}<h2>{title}</h2>
    {d.tagline&&<strong>{d.tagline}</strong>}
    {d.summary&&<p className="i-body">{d.summary}</p>}
    {d.details&&d.details!==d.summary&&<p className="i-body">{d.details}</p>}
    {parts.features}{parts.stats}
    <Social links={links} all/>
    <div className="i-actions">{primary}</div>
   </>}
  </dialog>,document.body)}
 </div>
}
