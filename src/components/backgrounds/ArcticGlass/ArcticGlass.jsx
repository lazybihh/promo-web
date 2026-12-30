import './ArcticGlass.css'
export default function ArcticGlass(){
 return <div className="motif ArcticGlass">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i}}/>)}</div>
}
