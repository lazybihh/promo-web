import { cleanDetailContent } from './detail-validate.js'
import { platformFor, platformLabel, validPlatform } from '../../shared/socialPlatforms.js'
import { featureIcon, featureIconStyles } from '../../shared/featureIcons.js'
const fail=m=>{throw Object.assign(new Error(m),{status:400})}
const text=(v,max,name)=>typeof v==='string'&&v.length<=max?v:fail(name+' is too long or missing (limit '+max+')')
const pick=(v,ok,name)=>typeof v==='string'&&ok.test(v)?v:fail('Unknown '+name)
const list=(v,max,name)=>Array.isArray(v)&&v.length<=max?v:fail('Use up to '+max+' '+name)
function link(v,name){
 try{const u=new URL(v);if(u.protocol==='https:'&&!u.username&&!u.password&&v.length<=500)return v}catch{}
 fail(name+' must be a complete https address')
}
const image=(v,name)=>typeof v==='string'&&(v===''||/^(\/media\/[a-f0-9]{64}\.(png|jpg|webp)|previews\/[a-z-]+-(desktop|mobile)\.jpg)$/.test(v))?v:fail('Invalid '+name)
const video=(v,name)=>v===''||/^\/media\/[a-f0-9]{64}\.(mp4|webm)$/.test(v)?v:fail('Invalid '+name)
export const backdrop={bgMode:'preset',bgImage:'',bgImageMobile:'',bgVideo:'',bgVideoMobile:'',bgPoster:'',bgFit:'cover',bgPosition:'center',bgOverlay:'#000000',bgOpacity:40}
const cleanBackdrop=c=>{
 const b={...backdrop,...Object.fromEntries(Object.keys(backdrop).filter(k=>c[k]!==undefined).map(k=>[k,c[k]]))}
 const still=k=>image(b[k],'background image')
 return {bgMode:pick(b.bgMode,/^(preset|image|video)$/,'background mode'),
  bgImage:still('bgImage'),bgImageMobile:still('bgImageMobile'),bgPoster:still('bgPoster'),
  bgVideo:video(b.bgVideo,'background video'),bgVideoMobile:video(b.bgVideoMobile,'background video'),
  bgFit:pick(b.bgFit,/^(cover|contain)$/,'background fit'),bgPosition:pick(b.bgPosition,/^(center|top|bottom|left|right)$/,'background position'),
  bgOverlay:pick(b.bgOverlay,/^#[0-9a-f]{6}$/i,'overlay colour'),
  bgOpacity:Number.isFinite(b.bgOpacity)&&b.bgOpacity>=0&&b.bgOpacity<=90?b.bgOpacity:fail('Overlay opacity must be 0 to 90')}
}
export const colourKeys=['heading','body','highlight','category','primary','primaryText','secondary','secondaryText','social','surface']
const colours=c=>Object.fromEntries(colourKeys.filter(k=>c.custom?.[k]).map(k=>[k,pick(c.custom[k],/^#[0-9a-f]{6}$/i,'colour')]))
const socials=c=>list(c.socials,12,'social profiles').map(s=>{
 if(!s||typeof s!=='object')fail('Invalid social profile')
 if(s.platform!==undefined&&!validPlatform(s.platform))fail('Unknown social platform')
 const platform=platformFor(s).id
 const label=platform==='custom'?text(s.label,40,'Custom platform name'):platformLabel(s)
 if(!label.trim())fail('Enter a custom platform name')
 return {platform,label,url:link(s.url,'Profile URL')}
})
export const behaviour={autoScroll:true,syncScroll:true,defaultFocus:'auto',scrollSpeed:'normal',backgroundMotion:'animated',allowExpand:true,heroFeatures:true,heroStats:true,sharing:true}
export function clean(c){
 if(!c||typeof c!=='object')fail('Nothing to save')
 return {
  ...cleanBackdrop(c),
  title:text(c.title,48,'Website name')||fail('Enter a website name'),url:link(c.url,'Website URL'),
  category:text(c.category,54,'Category'),tagline:text(c.tagline,90,'Heading'),highlight:text(c.highlight,90,'Highlighted text'),
  summary:text(c.summary,420,'Description'),details:text(c.details??'',1200,'Details'),detailsUrl:c.detailsUrl?link(c.detailsUrl,'Details URL'):'',
  background:pick(c.background,/^T(0[1-9]|10)$/,'theme'),device:pick(c.device,/^D0[1-5]$/,'device layout'),info:pick(c.info,/^I0[1-5]$/,'information layout'),composition:pick(c.composition,/^(left|right)$/,'position'),
  layout:pick(c.layout,/^(arch|layers|pedestal)$/,'page layout'),
  // Optional: empty keeps the website's original detail layout.
  detailLayout:pick(c.detailLayout??'',/^(showcase|explorer|editorial)?$/,'detail layout'),
  detailContent:cleanDetailContent(c.detailContent),
  buttons:{visit:text(c.buttons?.visit,32,'Visit button'),details:text(c.buttons?.details,32,'Details button')},
  custom:colours(c),
  ...Object.fromEntries(['autoScroll','syncScroll','allowExpand','heroFeatures','heroStats','sharing'].map(k=>[k,c[k]!==false])),
  defaultFocus:pick(c.defaultFocus??'auto',/^(auto|both|desktop|mobile)$/,'initial device view'),
  scrollSpeed:pick(c.scrollSpeed??'normal',/^(slow|normal|fast)$/,'scroll speed'),
  backgroundMotion:pick(c.backgroundMotion??'animated',/^(animated|still)$/,'background motion'),
  match:!!c.match,showSocials:!!c.showSocials,
  socials:socials(c),
  features:list(c.features,8,'features').map(f=>text(f,40,'Feature')),
  stats:list(c.stats,4,'statistics').map(x=>({value:text(x?.value,16,'Statistic'),label:text(x?.label,32,'Statistic label')})),
  icons:list(c.icons,8,'icons').map(i=>featureIcon(pick(i,/^[a-z]{1,20}$/,'icon'))),
  featureIconStyle:pick(c.featureIconStyle??'outline',new RegExp('^('+featureIconStyles.join('|')+')$'),'feature icon style'),
  desktop:image(c.desktop,'desktop screenshot'),mobile:image(c.mobile,'mobile screenshot'),logo:image(c.logo,'logo'),favicon:image(c.favicon,'favicon')
 }
}
export const blank={...behaviour,details:'',detailsUrl:'',category:'',tagline:'',highlight:'',summary:'',background:'T01',device:'D01',info:'I01',composition:'left',layout:'arch',buttons:{visit:'Visit Website',details:'View Details'},custom:{},match:true,showSocials:true,socials:[],features:[],stats:[],icons:['grid','search','people','book'],featureIconStyle:'outline',desktop:'',mobile:'',logo:'',favicon:''}

export const welcomeDefaults={title:'Web experiences that create impact.',summary:'Explore selected websites on desktop and mobile, from creative communities to digital training and careers.',background:'T01',composition:'left',buttons:{explore:'Explore the showcase'},custom:{},match:true,showSocials:true,socials:[],logo:'',favicon:''}
export function cleanWelcome(c){
 if(!c||typeof c!=='object')fail('Nothing to save')
 return {...cleanBackdrop(c),title:text(c.title,90,'Heading')||fail('Enter a heading'),summary:text(c.summary,420,'Description'),
 background:pick(c.background,/^T(0[1-9]|10)$/,'theme'),composition:'left',
 buttons:{explore:text(c.buttons?.explore,40,'Explore button')},custom:colours(c),
 match:c.match!==false,showSocials:c.showSocials!==false,socials:socials(c),
 logo:image(c.logo??'','logo'),favicon:image(c.favicon??'','favicon')}
}
export const settingsDefaults={siteName:'Arc Studio',seoTitle:'Arc Studio — Selected web experiences',seoDescription:'Explore selected websites on desktop and mobile.',logo:'',favicon:''}
export function cleanSettings(c){
 if(!c||typeof c!=='object')fail('Nothing to save')
 return {siteName:text(c.siteName,48,'Site name')||fail('Enter a site name'),
 seoTitle:text(c.seoTitle,100,'Page title'),seoDescription:text(c.seoDescription,300,'Meta description'),
 logo:image(c.logo??'','logo'),favicon:image(c.favicon??'','favicon')}
}
