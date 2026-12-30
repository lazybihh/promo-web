import './Identity.css'
export default function Identity({title,heading,logo,category,description,features,stats,actions,socials,domain}){
 return <>
  <div className="i-profile">
   {logo||<span aria-hidden="true">{title.split(/\s+/).slice(0,2).map(w=>w[0]).join('')}</span>}
   <div>{category}{domain&&<small>{domain}</small>}</div>
  </div>
  {heading(title,true)}{description}{stats}{features}{actions}{socials}
 </>
}
