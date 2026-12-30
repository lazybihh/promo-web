import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const {sin,cos,PI}=Math
function sheet(fn,n=96,m=24){
 const geo=new T.PlaneGeometry(1,1,n,m),p=geo.attributes.position
 for(let i=0;i<p.count;i++)p.setXYZ(i,...fn((i%(n+1))/n,Math.floor(i/(n+1))/m))
 geo.computeVertexNormals()
 return geo
}
function filament(fn,r=.009){
 const path=new T.CatmullRomCurve3(Array.from({length:72},(_,i)=>new T.Vector3(...fn(i/71))))
 return new T.TubeGeometry(path,100,r,7,false)
}
const pearl=(r)=>new T.SphereGeometry(r,40,28)
export function collection(id,add,orb){
 const main='primary',trim='detail',extra='satellite'
 const O=[0,0,0]
 if(id==='T06'){
  // Folded leaf blades with a raised midrib.
  for(const [a,len,width,z] of [[.86,3.08,.57,-.65],[.37,4.27,.71,-.4],[-.29,4.12,.62,.01],[-.83,3.44,.63,.37],[-1.36,2.74,.47,.63]]){
   const blade=(u,v)=>{
    const w=(v*2-1),s=sin(PI*u)**.82
    return [w*width*s+.34*sin(3*u),u*len, .48*sin(3.8*u)+s*(.35*(1-Math.abs(w))+.3*w*cos(4*u))]
   }
   const anchor=[-.42,-1.87,z],rot=[.15,.34,a]
   const leaf=add(main,sheet(blade,64,32),anchor,rot)
   const pos=leaf.geometry.attributes.position,colors=[]
   for(let j=0;j<pos.count;j++){
    const t=Math.floor(j/65)/32,u=j%65/64
    const shade=.42+.55*u+.08*cos((u-Math.abs(t-.5)*.27)*92)
    colors.push(shade,shade,.93*shade)
   }
   leaf.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   leaf.material.vertexColors=true
   add(trim,filament(u=>blade(u,.5),.012),anchor,rot)
  }
  orb(1.64,1.12,.28,1);orb(1.92,.64,.09,1);orb(-1.92,-1.21,.19,1)
 }
 if(id==='T07'){
  for(let i=0;i<5;i++){
   const wave=(u,v)=>{
    const x=u*2-1,s=v*2-1,f=sin(PI*u)**.6
    return [x*2.27, .83*sin(x*3.2+i*.45)+.38*(i-2)+s*.5*f+.2*x, .52*(i-2)+s*.74+.45*cos(4*x+s)]
   }
   add(main,sheet(wave),O,[0,0,.33],{transparent:true,depthWrite:false,opacity:.43})
   add(trim,filament(u=>wave(u,1),.012),O,[0,0,.33])
   add(trim,filament(u=>wave(u,0),.006),O,[0,0,.33])
  }
  orb(-1.52,1.21,.43,1);orb(-.91,1.62,.11,1);orb(1.35,-1.28,.29,1);orb(1.8,-1.4,.072,1)
 }
 if(id==='T08'){
  for(let i=-3;i<=3;i++){
   const rot=[.43,i*.21-.63,.23]
   add(i===0||i===-2?trim:main,new RoundedBoxGeometry(2.72,.115,2.28,5,.05),[-i*.145,i*.48,i*.15],rot,i%2?{transparent:true,opacity:.63,depthWrite:false}:{})
  }
  for(const [x,y,r] of [[1.78,1.15,.46],[-1.95,-.51,.34],[1.85,-.36,.18]])
   add(extra,new RoundedBoxGeometry(r,r,.1,3,.04),[x,y,1],[.52,.67,.31])
 }
}
