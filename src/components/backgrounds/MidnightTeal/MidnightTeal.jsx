import './MidnightTeal.css'
export default function MidnightTeal(){
 return <div className="motif MidnightTeal">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i}}/>)}</div>
}
