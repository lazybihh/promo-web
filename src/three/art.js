import {collection} from './collection'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export function buildArt(id){
 const root=new T.Group(),parts={}
 for(const key of ['primary','detail','satellite']){
  const group=new T.Group();root.add(group);parts[key]=group
 }
 function add(key,geometry,xyz,rot=[0,0,0],props={}){
  const obj=new T.Mesh(geometry,new T.MeshStandardMaterial({side:T.DoubleSide,...props}))
  obj.position.set(...xyz);obj.rotation.set(...rot);parts[key].add(obj);return obj
 }
 const orb=(x,y,r,z)=>add('satellite',new T.SphereGeometry(r,36,24),[x,y,z])
 if(id==='T02'){
  function arch(r,w,x,y,z,key){
   const s=new T.Shape()
   s.moveTo(-r,-2.34);s.lineTo(-r,0);s.absarc(0,0,r,Math.PI,0,true);s.lineTo(r,-2.34);s.lineTo(r-w,-2.34);s.lineTo(r-w,0);s.absarc(0,0,r-w,0,Math.PI,false);s.lineTo(-r+w,-2.34);s.closePath()
   add(key,new T.ExtrudeGeometry(s,{depth:.27,curveSegments:56,bevelThickness:.018,bevelSize:.014,bevelSegments:4}),[x,y,z],[0,-.36,0])
  }
  arch(1.89,.34,-.22,.24,-.6,'primary');arch(1.46,.32,.05,.04,.04,'primary')
  arch(1.07,.025,.29,-.15,.68,'detail');arch(2.04,.009,-.23,.23,-.69,'detail')
  orb(.16,-.55,.58,1);orb(1.75,1.24,.24,.5);orb(-1.7,-1.42,.32,1)
 }else if(id==='T03'){
  for(let i=0;i<4;i++){
   const box=new RoundedBoxGeometry(2.7,3.35,.095,4,.046),xyz=[(i-1.5)*.55,(1.5-i)*.22,(i-1.5)*.42],rot=[.27,-.69,.25]
   add('primary',box,xyz,rot,{transparent:true,opacity:.27,depthWrite:false})
   const edge=new T.LineSegments(new T.EdgesGeometry(box,25),new T.LineBasicMaterial({transparent:true,opacity:.94}))
   edge.position.set(...xyz);edge.rotation.set(...rot);parts.detail.add(edge)
   for(const x of [-1.34,1.34]){
    const side=add("detail",new T.BoxGeometry(.015,3.28,.018),xyz,rot,{emissiveIntensity:1.3})
    side.translateX(x)
   }
   for(const y of [-1.66,1.66]){
    const rail=add('detail',new T.BoxGeometry(2.6,.025,.025),xyz,rot,{emissiveIntensity:1.3})
    rail.translateY(y)
   }
  }
  for(const [x,y,r] of [[-1.85,-1,.41],[1.84,1.51,.29],[1.47,-1.86,.17]])
   add('satellite',new RoundedBoxGeometry(r,r,r,3,.04),[x,y,1],[.5,.45,.56])
 }
 collection(id,add,orb)
 return {root,parts}
}
