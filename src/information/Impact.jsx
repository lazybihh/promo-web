import './Impact.css'
export default function Impact({title,heading,logo,category,description,features,stats,actions,socials,d}){
 return <><div className="i-row">{logo}<div>{d.tagline&&<b>{title}</b>}{category}</div></div>
 {heading(d.tagline||title)}{description}{features}{stats}{actions}{socials}</>
}
