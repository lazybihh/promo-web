import {useRef,useEffect,useMemo} from 'react'
import Background from '../themes/Background'
import {palette} from '../information/settings'
import { detailProfile, detailLayouts, detailLayoutFor } from './detailConfig'
import {defaults} from '../themes/presets'
import DetailView from './DetailView'
import './style.css'
const channels=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const luminance=h=>channels(h).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)
const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05)
// moves the accent toward the text colour until it is readable on the theme background
function readable(accent,bg,ink){
  let c=accent
  for(let k=.1;contrast(c,bg)<5&&k<=1;k+=.1) c='#'+channels(accent).map((v,i)=>Math.round(v+(channels(ink)[i]-v)*k).toString(16).padStart(2,'0')).join('')
  return c
}
export default function DetailsPage({ id, sites, close, previewSection, preview=false, reset, shareUrl }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    el.showModal()
  return () => el.close()
  }, [])
  const site = sites.find((s) => s.id === id)
  const profile = useMemo(()=>detailProfile(site),[site])
  const layout=Math.max(0,detailLayouts.indexOf(detailLayoutFor(site)))
  // Focus the section when changing categories, not on every keystroke.
  useEffect(()=>{
    if(!preview)return
    const selector={Intro:'.hero,.edHero',Images:'.gallery,.aboutShot',Benefits:'.reasons',Features:'#walk',Audience:'.paths',Steps:'.steps,.how',FAQs:'.faq',Proof:'.evidence',Enquiry:'#enquiry'}[previewSection]
    const el=ref.current
    if(selector)el?.querySelector(selector)?.scrollIntoView({block:'start',behavior:'instant'})
    else el?.scrollTo({top:0,behavior:'instant'})
  },[preview,previewSection,layout,reset])
  const c=defaults[site.background]
  const light=h=>parseInt(h.slice(1,3),16)+parseInt(h.slice(3,5),16)+parseInt(h.slice(5,7),16)>382
  const theme=light(site.theme.bg)===light(c.base)?site.theme:{bg:c.base,ink:c.ink,accent:c.accent,onAccent:c.base}
  const colors=palette({...site,theme:{...theme,accent:readable(theme.accent,theme.bg,theme.ink)}})
  const vars=Object.fromEntries(Object.entries(colors).map(([k,v])=>['--'+k,v]))
  return (
    <dialog
      ref={ref}
      className="arcPromo" style={{...vars,"--ink":colors.heading,"--base":theme.bg}}
      aria-label={site.name + ' details'}
      onCancel={(e) => {
        if (e.target === ref.current) {
          e.preventDefault()
          close()
        }
      }}
    >
      <div className="bg"><Background id={site.background} media={site} paused={site.paused} active /></div>
      <DetailView key={id+layout} s={profile} layout={layout} back={close} preview={preview} shareUrl={site.sharing!==false?shareUrl:undefined}/>
    </dialog>
  )
}
