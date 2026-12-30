import './Editorial.css'
export default function Editorial({title,heading,logo,category,description,features,stats,actions,socials,d}){
 return <><div className="i-row">{logo}{category}</div>{heading(title)}
 {d.tagline&&<p className="i-script">{d.tagline}</p>}{description}{features}{stats}{actions}{socials}</>
}
