import './SocialLinks.css'
export function validSocial({label,url,enabled}={}){
 if(enabled===false||typeof label!=='string'||!label.trim())return false
 try{const link=new URL(url);return link.protocol==='https:'&&!link.username&&!link.password}catch{return false}
}
export default function SocialLinks({data}){
 const items=(data.socials||[]).filter(validSocial)
 if(data.showSocials===false||!items.length)return null
 return <nav className="socialLinks" aria-label={data.name+' social profiles'}>
  {items.map(({label,url},i)=><a key={url+i} href={url} target="_blank" rel="noopener noreferrer">{label} <span aria-hidden="true">↗</span></a>)}
 </nav>
}
