import './MidnightSilk.css'
export default function MidnightSilk(){
 return <div className="motif MidnightSilk">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i}}/>)}</div>
}
