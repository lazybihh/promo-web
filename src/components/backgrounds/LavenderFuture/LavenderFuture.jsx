import './LavenderFuture.css'
export default function LavenderFuture(){
 return <div className="motif LavenderFuture">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i}}/>)}</div>
}
