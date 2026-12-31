import { sites, guides } from './content'
import { seedImage, isSeedImage } from '../../../shared/detailMedia.js'
import { featureIcon } from '../../../shared/featureIcons.js'
import { mediaUrl } from '../services/api'
import { captures } from '../components/captures'

export const detailLayouts=['showcase','explorer','editorial']
export const detailLayoutFor=site=>site.detailLayout||detailLayouts[guides[site.id]?.layout??0]
const seedFor=site=>sites.find(s=>s.id===site.id)
const demo=()=>({mode:'demo',heading:'',description:'',button:'Check enquiry',url:'',featureAsk:true})
const emptyProof=()=>({heading:'',text:'',label:'',url:''})
// Seed data remains a fallback until a detail edit is saved. Asset IDs are stable
// across production builds; hashed bundled URLs never enter database configurations.
export function defaultDetailConfig(site){
 const s=seedFor(site)
 if(s)return {
  category:s.category||'',headline:s.headline||'',tagline:s.tagline||'',overview:s.overview||'',primary:s.primary||'Visit website',
  inlineHeadline:!!s.inlineHeadline,about:s.about||'',why:s.why||'',aboutImage:s.aboutImage?seedImage(s.id,2):'',
  shots:s.shots.map((shot,i)=>({src:seedImage(s.id,i),caption:shot.caption,tall:!!shot.tall})),
  benefits:(s.benefits||[]).map(([icon,title,text])=>({icon,title,text})),
  features:s.features.map(f=>({key:f.key,title:f.title,short:f.short||'',long:f.long||'',icon:'',link:f.link||'',url:f.url||''})),
  paths:(s.paths||[]).map(([label,title,text,featureKey])=>({label,title,text,featureKey:featureKey||''})),
  steps:(s.steps||[]).map(([title,text])=>({title,text})),faq:(s.faq||[]).map(([question,answer])=>({question,answer})),
  proof:s.proof?{heading:s.proof[0],text:s.proof[1],label:s.proof[2],url:s.proof[3]}:emptyProof(),enquiry:demo()
 }
 return {
  category:site.category||'',headline:site.tagline||site.name||'',tagline:(site.summary||'').slice(0,180),overview:site.summary||'',primary:site.buttons?.visit||'Visit website',
  inlineHeadline:false,about:(site.details||'').slice(0,1000),why:'',aboutImage:'',
  shots:['desktop','mobile'].flatMap(k=>site.shots?.[k]?[{src:site.shots[k],caption:(site.name||'Website')+' — '+k+' view',tall:k==='mobile'}]:[]),
  benefits:[],features:(site.features||[]).flatMap((title,i)=>title.trim()?[{key:'feature-'+i,title,short:'',long:'',icon:featureIcon(site.icons?.[i]),link:'',url:''}]:[]),
  paths:[],steps:[],faq:[],proof:emptyProof(),enquiry:demo()
 }
}
export const detailConfig=site=>site.detailContent??defaultDetailConfig(site)
export function resolveDetailAsset(src){
 if(!src)return ''
 if(isSeedImage(src)){
  const [,id,index]=src.split(':');return sites.find(s=>s.id===id)?.shots[Number(index)]?.src||''
 }
 return captures[src]||mediaUrl(src)
}
export function detailProfile(site){
 const s=seedFor(site),d=detailConfig(site)
 return {
  ...d,id:site.id,name:site.name||site.title,url:site.url,
  explorerHeadline:!s||d.headline!==s.headline?d.headline:"",
  logo:mediaUrl(site.local?.logo||site.logo||s?.logo),
  socials:site.showSocials===false?[]:site.socials||[],
  shots:d.shots.filter(x=>x.src).map(x=>({...x,src:resolveDetailAsset(x.src)})).filter(x=>x.src),
  aboutImage:resolveDetailAsset(d.aboutImage),
  benefits:d.benefits.filter(x=>x.title.trim()).map(x=>[x.icon,x.title,x.text]),
  features:d.features.filter(x=>x.title.trim()),
  paths:d.paths.filter(x=>x.label.trim()&&x.title.trim()).map(x=>[x.label,x.title,x.text,x.featureKey]),
  steps:d.steps.filter(x=>x.title.trim()).map(x=>[x.title,x.text]),
  faq:d.faq.filter(x=>x.question.trim()&&x.answer.trim()).map(x=>[x.question,x.answer]),
  proof:[d.proof.heading,d.proof.text,d.proof.label,d.proof.url]
 }
}
