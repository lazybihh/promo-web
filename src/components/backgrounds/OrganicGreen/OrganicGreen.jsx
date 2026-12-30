import './OrganicGreen.css'
export default function OrganicGreen(){
 return <div className="motif OrganicGreen">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i}}/>)}</div>
}
