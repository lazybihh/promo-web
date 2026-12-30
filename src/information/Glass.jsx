import './Glass.css'
export default function Glass({title,heading,logo,category,description,features,stats,actions,socials}){
 return <><div className="i-row">{logo}{category}</div>{heading(title)}{description}{features}{stats}{actions}{socials}</>
}
