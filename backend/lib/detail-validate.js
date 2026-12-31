import { featureIcon } from '../../shared/featureIcons.js'
import { isSeedImage } from '../../shared/detailMedia.js'
const fail=m=>{throw Object.assign(new Error(m),{status:400})}
const str=(v,max,name)=>typeof v==='string'&&v.length<=max?v:fail(name+' is invalid (limit '+max+')')
const obj=(x,name)=>x&&typeof x==='object'&&!Array.isArray(x)?x:fail('Invalid '+name)
const rows=(value,max,name,fn)=>{
 if(!Array.isArray(value)||value.length>max)fail('Use up to '+max+' '+name)
 return value.map((v,i)=>fn(obj(v,name),i))
}
const img=v=>typeof v==='string'&&(v===''||isSeedImage(v)||/^(\/media\/[a-f0-9]{64}\.(png|jpg|webp)|previews\/[a-z-]+-(desktop|mobile)\.jpg)$/.test(v))?v:fail('Invalid detail image')
const url=v=>{
 if(v==='')return ''
 try{const u=new URL(v);if(u.protocol==='https:'&&!u.username&&!u.password&&v.length<=500)return v}catch{}
 fail('Detail links must be complete HTTPS addresses')
}
const key=v=>typeof v==='string'&&/^[a-z0-9-]{1,48}$/.test(v)?v:fail('Invalid feature reference')
const ic=v=>v===''?'':featureIcon(str(v,20,'Icon'))
const fields=(r,defs)=>Object.fromEntries(defs.map(([k,max])=>[k,str(r[k]??'',max,k)]))
export function cleanDetailContent(value){
 if(value==null)return null
 const d=obj(value,'detail content'),q=obj(d.enquiry,'enquiry')
 if(!['demo','external','off'].includes(q.mode))fail('Unknown enquiry mode')
 const destination=url(q.url??'')
 if(q.mode==='external'&&!destination)fail('Enter an HTTPS enquiry destination')
 const features=rows(d.features,12,'detail features',f=>({
  key:key(f.key),...fields(f,[['title',70],['short',120],['long',1000],['link',70]]),icon:ic(f.icon??''),url:url(f.url??'')
 }))
 if(new Set(features.map(x=>x.key)).size!==features.length)fail('Duplicate detail feature identifiers')
 const featureKeys=new Set(features.map(x=>x.key))
 return {
  ...fields(d,[['category',70],['headline',120],['tagline',180],['overview',600],['primary',40],['about',1000],['why',100]]),
  inlineHeadline:!!d.inlineHeadline,aboutImage:img(d.aboutImage??''),
  shots:rows(d.shots,6,'screenshots',s=>({src:img(s.src??''),caption:str(s.caption??'',120,'Screenshot caption'),tall:!!s.tall})),
  benefits:rows(d.benefits,8,'benefits',b=>({...fields(b,[['title',100],['text',650]]),icon:ic(b.icon??'check')||'check'})),
  features,
  paths:rows(d.paths,6,'audiences',p=>({...fields(p,[['label',48],['title',100],['text',650]]),featureKey:p.featureKey&&featureKeys.has(p.featureKey)?p.featureKey:''})),
  steps:rows(d.steps,8,'steps',s=>fields(s,[['title',100],['text',600]])),
  faq:rows(d.faq,12,'FAQs',s=>fields(s,[['question',160],['answer',850]])),
  proof:{...fields(obj(d.proof,'proof'),[['heading',100],['text',700],['label',70]]),url:url(d.proof.url??'')},
  enquiry:{mode:q.mode,...fields(q,[['heading',100],['description',350],['button',40]]),url:destination,featureAsk:q.featureAsk!==false}
 }
}
