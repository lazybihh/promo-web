import './GraphiteArchitecture.css'
export default function GraphiteArchitecture(){
 return <div className="motif GraphiteArchitecture">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i}}/>)}</div>
}
