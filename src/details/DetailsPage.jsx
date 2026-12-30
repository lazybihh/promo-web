import {useRef,useEffect,useMemo} from 'react'
import Background from '../components/backgrounds/BackgroundRenderer'
import {palette} from '../information/settings'
import {guides} from './copy'
import {defaults} from '../config/backgroundDefaults'
import {sites as profiles} from './data'
import Detail from './Layouts'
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
export default function DetailsPage({ id, sites, close, layout, children }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    el.showModal()
  return () => el.close()
  }, [])
  const site = sites.find((s) => s.id === id)
  const profile = useMemo(()=>({...profiles.find(p=>p.id===id),name:site.name,logo:site.local?.logo||site.logo||profiles.find(p=>p.id===id)?.logo,url:site.url,socials:site.showSocials===false?[]:site.socials||[]}),[site,id])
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
      {children}
      <div className="bg"><Background id={site.background} active /></div>
      <Detail key={id} s={profile} layout={layout??guides[id].layout} back={close}/>
    </dialog>
  )
}
