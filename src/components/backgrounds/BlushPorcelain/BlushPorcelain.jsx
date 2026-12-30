import './BlushPorcelain.css'
export default function BlushPorcelain(){
 return <div className="motif BlushPorcelain">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i}}/>)}</div>
}
