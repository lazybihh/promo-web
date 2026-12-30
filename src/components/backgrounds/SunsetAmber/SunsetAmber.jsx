import './SunsetAmber.css'
export default function SunsetAmber(){
 return <div className="motif SunsetAmber">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i}}/>)}</div>
}
