import './DigitalBlue.css'
export default function DigitalBlue(){
 return <div className="motif DigitalBlue">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i}}/>)}</div>
}
