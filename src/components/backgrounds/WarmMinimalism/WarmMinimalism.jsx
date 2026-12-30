import './WarmMinimalism.css'
export default function WarmMinimalism(){
 return <div className="motif WarmMinimalism">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i}}/>)}</div>
}
