export const names={I01:'Editorial Signature',I02:'Floating Glass',I03:'Feature Grid',I04:'Modern Impact',I05:'Brand Identity'}
const starters={
 genzes:['I04','Social networking','Connect.\nCreate.\nGrow.',['Creator profiles','Communities','Share videos','Social feed']],
 webmok:['I03','Digital marketing','Learn. Build. Grow.',[]],
 'multiclout-jobs':['I05','Careers & recruitment','Your next opportunity.',['Job search','CV uploads','Career advice','Job alerts']]
}
export function prepare(site){
 const [info,category,tagline,features]=starters[site.id]||['I01','','',[]]
 return {info,category,tagline,highlight:tagline.split(' ').at(-1),stats:[],custom:{},match:true,icons:['grid','search','people','book'],...site,features:site.features.length?site.features:features}
}
const tones={
 T01:['#eec282','#ded7cf','#201e20'],T02:['#5a2b14','#412e22','#ecdfce'],
 T03:['#91efff','#e2efff','#08224b'],T04:['#003f4a','#1d3647','#dae7ee'],
 T05:['#d9baff','#ece3ff','#281948'],T06:['#dfedab','#e2ebd5','#133c2e'],
 T07:['#87fff0','#c6e2e3','#072e36'],T08:['#ffcf87','#ffe3d1','#431f16'],
 T09:['#541b34','#472133','#efdcdd'],T10:['#f0f0f0','#dddddf','#222329']
}
export function palette(d){
 const [highlight,body,surface]=tones[d.background]
 const {ink,accent,onAccent}=d.theme
 return {heading:ink,body,highlight,category:highlight,badge:surface,badgeBorder:highlight,primary:accent,primaryText:onAccent,primaryBorder:accent,secondary:surface,secondaryText:ink,secondaryBorder:ink,hover:ink,hoverText:surface,icon:highlight,iconBg:surface,social:ink,socialHover:highlight,surface,outline:ink}
}
export function styling(d){
 const values={...palette(d),...(!d.match&&d.custom)}
 const vars=Object.fromEntries(Object.entries(values).map(([k,v])=>['--i-'+k,v]))
 const glass=d.info==='I02'
 return {...vars,'--i-secondFill':!d.match&&d.custom.secondary||undefined,'--i-alpha':(values.opacity??(glass?53:86))+'%','--i-pad':(values.spacing??100)/100,
 '--i-round':(values.radius??(['I01','I02','I04'].includes(d.info)?32:11))+'px','--i-card':(values.corner??24)+'px',
 '--i-scale':(values.size??100)/100,'--i-text':(values.textSize??100)/100,
 '--i-align':values.align||'left','--i-justify':({center:'center',right:'flex-end'})[values.align]||'flex-start',
 '--i-face':values.font==='Serif'?'"Bodoni Moda"':values.font==='Sans'?'"DM Sans"':undefined,
 '--i-weight':values.weight||undefined,'--i-socialRadius':values.socialShape==='Square'?'6px':'50%'}
}
export function safe(raw){
 try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}
}
