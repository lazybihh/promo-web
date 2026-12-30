import {prepare} from "../information/settings.js"
// Add verified profiles in display order, e.g. {label:"Instagram",url:"https://...",enabled:true}
const profiles={welcome:[],genzes:['Instagram','Facebook','YouTube','X'].map((label,i)=>({label,url:['https://www.instagram.com/genzesofficial/','https://www.facebook.com/genzesofficial/','https://www.youtube.com/@genzesofficial','https://x.com/genzesofficial'][i]})),webmok:[
 {label:'Instagram',url:'https://www.instagram.com/webmokofficial/'},
 {label:'LinkedIn',url:'https://www.linkedin.com/company/webmok'},
 {label:'YouTube',url:'https://www.youtube.com/@webmok'},
 {label:'Facebook',url:'https://www.facebook.com/webmok'}
],"multiclout-jobs":[]}
const buttons = {details:'View Details',visit:'Visit Website'}
function project(id,name,url,layout,background,composition,summary,features,colors,order){
 const [bg,ink,accent,onAccent]=colors
 return prepare({device:({genzes:'D01',webmok:'D03','multiclout-jobs':'D02'})[id],socials:profiles[id],showSocials:true,id,name,title:name,order,enabled:true,url,layout,background,composition,summary,features,buttons,
  note:new URL(url).hostname,theme:{bg,ink,accent,onAccent},
  shots:{desktop:'previews/'+id+'-desktop.jpg',mobile:'previews/'+id+'-mobile.jpg'}})
}
export const slides=[
 {id:'welcome',socials:profiles.welcome,showSocials:true,order:1,enabled:true,layout:'welcome',background:'T01',composition:'left',name:'Welcome',
 title:'Web experiences that create impact.',summary:'Explore three websites on desktop and mobile, from creative communities to digital training and careers.',
 buttons:{explore:'Explore the showcase'},theme:{bg:'#09090b',ink:'#f6efe4',accent:'#e7b77a',onAccent:'#17110a'}},
 project('genzes','GENZES','https://genzes.in/','arch','T10','left','A social media platform for sharing creative work and connecting with others.',[],['#101114','#f9f9f7','#eeeeee','#111214'],2),
 project('webmok','Webmok','https://webmok.com/','layers','T03','right','Digital marketing services for businesses and practical training for students.', ['Web design','SEO','Social media','Training'],['#092447','#ffffff','#a3eeff','#092447'],3),
 project('multiclout-jobs','Multiclout Jobs','https://jobs.multiclout.com/','pedestal','T04','left','Explore jobs after college, submit a CV and get interview guidance.',[],['#f6fbff','#071b38','#006c74','#ffffff'],4)
]
