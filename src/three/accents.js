import {prism} from './cut'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const {sin,cos,PI}=Math
const round=(w,h,d,b=.045)=>new RoundedBoxGeometry(w,h,d,3,Math.min(b,d*.48))
const surface=(fn,n=100,m=24)=>{
 const geo=new T.PlaneGeometry(1,1,n,m),p=geo.attributes.position
 for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(i%(n+1)/n,Math.floor(i/(n+1))/m))
 geo.computeVertexNormals()
 return geo
}
function piping(fn,r){
 const path=new T.CatmullRomCurve3(Array.from({length:68},(_,j)=>new T.Vector3(...fn(j/67))))
 return new T.TubeGeometry(path,96,r,6,false)
}
export function arrange(root,id,c){
 const n=+id.slice(1)
 const groups=[],clock={value:0}
 const newGroup=(x,y,z,turn=0,amp=.06)=>{
  const g=new T.Group()
  g.position.set(x,y,z);g.rotation.z=turn;root.add(g)
  groups.push({g,x,y,z,turn,amp})
  return g
 }
 function put(parent,geometry,color,metalness=.32,roughness=.28,opacity=1){
  const material=new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1})
  const m=new T.Mesh(geometry,material)
  parent.add(m)
  return m
 }
 function line(parent,fn,r,col){
  return put(parent,piping(fn,r),col,.71,.2)
 }
 function foil(parent,fn,col,trim,opacity=1,w=.01){
  const m=put(parent,surface(fn),col,.49,.29,opacity)
  const pieces=[m]
  for(const edge of [0,1])pieces.push(line(parent,u=>fn(u,edge),w,trim))
  for(const piece of pieces){
   piece.material.onBeforeCompile=shader=>{
    shader.uniforms.clock=clock
    shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y += 0.045*sin(position.x*2.2 + clock*.44 + position.z);')
   }
  }
  return m
 }
 function bead(x,y,z,r,col){
  put(newGroup(x,y,z,0,.08),new T.SphereGeometry(r,24,16),col,.62,.16)
 }
 function tile(x,y,z,w,h,d,turn,col,alpha){
  const g=newGroup(x,y,z,turn)
  const m=put(g,round(w,h,d),col,.25,.21,alpha)
  m.rotation.set(.26,-.5,.02)
  const edges=new T.LineSegments(new T.EdgesGeometry(m.geometry,32),new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.6}))
  edges.rotation.copy(m.rotation);g.add(edges)
  return g
 }
 if(n===1){
  // Bias-cut satin, with a separate deforming seam along each selvedge.
  for(let i=0;i<4;i++){
   const g=newGroup(.06,(i-1.5)*.53,(i-1.5)*.47,.59+.035*i,.055)
   const cut=(u,v)=>{
    const x=(u-.5)*7.8,a=1.24*x+i*.9,t=(v-.5)*(i===2?.45:1.23)
    return [x,.67*sin(1.13*x+i*.66)+t*cos(.83*a)+.14*sin(4*v+x),.62*cos(1.26*x+i*.7)+t*sin(.83*a)+.09*cos(v*8+.6*x)]
   }
   const fabric=foil(g,cut,['#191f36','#445071','#d3a16d','#202a46'][i],i===1?'#a1afc6':'#f1cd92',1,i===2?.014:.007)
   fabric.material.metalness=.68;fabric.material.roughness=i===2?.22:.32
   if(i===1||i===3)for(const v of [.055,.09])line(g,u=>cut(u,v),.0035,'#ccac83')
  }
  tile(-1.15,1.24,-1.4,1.75,2.55,.09,-.38,'#515769',.21)
  tile(1.14,-1.1,-1.3,2,2.42,.13,-.38,'#393b4b',.32)
 }
 if(n===2){
  for(let i=0;i<3;i++){
   const g=newGroup(-.15,-2.38+i*.155,-.55+i*.19,0,.009)
   const m=put(g,new T.CylinderGeometry(2.45-i*.18,2.45-i*.18,.155,64),i===1?'#bc8351':'#ecd5bc',i===1?.67:.04,.48)
   m.scale.z=.59;m.rotation.x=.18
  }
  for(let i=0;i<8;i++)put(newGroup(1.63+i*.095,-.85,-1,0,.008),round(.065,2.42+i*.17,.10),'#e5c4a0',.18,.6)
  tile(-1.74,.57,-1,.81,2.52,.11,-.01,'#cb9a74',.36)
 }
 if(n===3){
  for(const [x,y,r] of [[-1.92,1.24,.74],[1.73,-1.07,.9],[1.04,2.02,.46]]){
   tile(x,y,.68,r,r*.73,.085,.28,'#61c9ff',.29)
  }
  for(let i=0;i<3;i++)line(newGroup(0,0,-1.5,.28,.025),u=>[u*5.2-2.6,-1.98+i*.16+.25*sin(u*4),0],.006,'#58d7ff')
 }
 if(n===4){
  for(let i=0;i<4;i++){
   const g=newGroup((i-1.5)*.68,(1.5-i)*.24,(i-1.5)*.48,-.31,.084)
   const plate=put(g,round(2.48,3.27,.15,.07),['#6da2cc','#a5e8fa','#d7f8ff','#98c9ec'][i],.13,.16,.39)
   plate.material.emissive.set([0x1b72c8,0x8adaeb,0xeefaff,0x75bcfa][i]);plate.material.emissiveIntensity=.46
   plate.rotation.set(.42,-.56,.08)
   const rim=put(g,new T.TubeGeometry(new T.CatmullRomCurve3(new T.Shape().moveTo(-1.06,1.58).lineTo(1.06,1.58).quadraticCurveTo(1.2,1.58,1.2,1.43).lineTo(1.2,-1.43).quadraticCurveTo(1.2,-1.58,1.06,-1.58).lineTo(-1.06,-1.58).quadraticCurveTo(-1.2,-1.58,-1.2,-1.43).lineTo(-1.2,1.43).quadraticCurveTo(-1.2,1.58,-1.06,1.58).getSpacedPoints(120).map(p=>new T.Vector3(p.x,p.y,.07))),140,.014,6),'#ffffff',.1,.14)
   rim.rotation.copy(plate.rotation)
   for(let k=0;k<4;k++){
    const stripe=put(g,round(.017,2.93,.012),'#e9fbff',.25,.23,.66)
    stripe.rotation.copy(plate.rotation);stripe.translateX(-1.08+k*.05);stripe.translateZ(.087)
   }
  }
  for(let i=0;i<2;i++)foil(newGroup(0,-1.28+i*.37,1.38+i*.1,.13,.036),(u,v)=>[(u-.5)*6.35,.37*sin(u*5+i+.5)+.48*v,.35*sin(u*6+v)],i?'#4eb5e3':'#9ee4fa','#eaffff',.41)
  bead(-2,1.15,.7,.24,'#bbefff');bead(1.74,1.59,.9,.14,'#97cff8');bead(1.42,-1.53,1.9,.19,'#e2f8ff')
 }
 if(n===5){
  const violet=['#efeaff','#a77ef5','#e1bdff','#8858da','#9287f0','#cc9fec','#9270ff','#7854c0']
  const ice=['#edfcff','#79aafd','#a4f4ff','#4396eb','#c4a3ff','#84cfff','#a7e2ff','#6e7ad9']
  prism(newGroup(-.18,.12,0,0,.032),0,0,0,.81,4.7,-.32,.17,violet)
  prism(newGroup(1.03,-.44,.84,0,.053),0,0,0,.49,3.03,-.53,.56,ice)
  prism(newGroup(-1.32,-.23,-.32,0,.051),0,0,0,.42,2.76,-.13,.42,ice)
  for(const [x,y,r] of [[1.62,1.24,.19],[-1.37,1.5,.15],[.8,-1.88,.12],[-1.87,-1.33,.11]]){
   put(newGroup(x,y,.5,x,.095),new T.OctahedronGeometry(r),'#dcbcff',.34,.14).rotation.set(.38,.55,.2)
  }
  for(let i=0;i<2;i++)foil(newGroup(0,i?.82:-.8,i?-1.3:1.63,.48,.048),(u,v)=>[(u-.5)*5.68,.38*sin(u*6.2+i)+.23*v*cos(u*5),.5*cos(u*6)+v*.36],i?'#93caff':'#efadff','#f7dcff',.26,.007)
 }
 if(n===6){
  for(let i=0;i<7;i++){
   const a=i*2.4+.5
   const g=newGroup(2.04*cos(a),1.92*sin(a),.8*cos(i),a-.46,.1)
   const blade=(u,v)=>[(u-.5)*.81,(v-.5)*sin(u*PI)**.73*.36,.24*sin(u*PI)+.24*(v-.5)**2+.15*u]
   put(g,surface(blade,26,12),i%2?'#bccc7d':'#6fa276',.26,.36)
   line(g,u=>blade(u,.5),.006,'#e9ddac')
  }

   for(let i=0;i<3;i++)bead(1.38+i*.25,-1.16+.32*i,1,.07+i*.035,'#c6efcb')
 }
 if(n===9){
  // Art Deco fan. Continuous curved faces avoid the diagonal shading of a bent flat cap.
  for(let i=0;i<5;i++){
   const g=newGroup((i-2)*.49,-.05-.065*Math.abs(i-2),i*.39-.86,(2-i)*.215,.009)
   g.rotation.y=-.25
   const h=[1.36,1.94,2.24,1.79,1.28][i],w=.83,foot=-2.08
   const pearl=i%2===1
   const glaze=['#af5667','#fff0d9','#ed9fa9','#ffe9dc','#d07886'][i]
   const relief=x=>.22*(1-(x/w)**2)+(pearl?0:.009*cos(62*x))
   const face=surface((u,v)=>{
    const a=PI*u,x=-w*cos(a)
    return [x,foot+(h-w+w*sin(a)-foot)*v,relief(x)]
   },144,52)
   const colors=[],pos=face.attributes.position
   for(let j=0;j<pos.count;j++){
    const x=pos.getX(j),y=pos.getY(j)
    const seam=i===4?0:.41*Math.exp(-((x+.09-y*.185)**2)*11)
    const a=(1-seam)*(.68+.3*(y+2)/4)*(.42+.58*Math.min(1,Math.max(0,(y+1.84)*2.9)))
    colors.push(a,a,a)
   }
   face.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   const panel=put(g,face,glaze,pearl?.065:.26,pearl?.24:.31)
   panel.material.vertexColors=true
   const lip=(a,r)=>[-r*cos(a),h-w+r*sin(a),relief(-r*cos(a))+.012]
   for(const rr of [w,w-.082]){
    const col=rr===w?'#b97043':'#ffdda1',radius=rr===w?.028:.009
    line(g,u=>lip(u*PI,rr),radius,col)
    for(const x of [-rr,rr])line(g,u=>[x,foot+u*(h-w-foot),relief(x)+.012],radius,col)
   }
   for(const x of [-w,w])put(g,surface((u,v)=>[x,foot+u*(h-w-foot),-.115*v],8,2),'#bd7854',.58,.25)
   put(g,surface((u,v)=>[-w*cos(u*PI),h-w+w*sin(u*PI),-.115*v],80,3),'#be7750',.64,.22)
  }
  for(let i=0;i<3;i++){
   const g=newGroup(0,-2.01+i*.13,0,0,0),r=2.39-.115*i
   const plinth=put(g,new T.CylinderGeometry(r,r,.135,128),i===1?'#b16942':'#fff0de',i===1?.83:.15,.24)
   plinth.rotation.x=.145
   if(i===2){
    const band=put(g,new T.TorusGeometry(r-.063,.018,10,128),'#c48750',.78,.2)
    band.rotation.x=PI/2+.145;band.position.y=.07
    const shadow=put(g,new T.CircleGeometry(1,96),'#803c32',0,1,.18)
    shadow.rotation.x=-PI/2+.145;shadow.scale.set(1.8,.92,1);shadow.position.y=.073
   }
  }
  for(const [x,y,r] of [[-1.94,1.11,.21],[1.96,.91,.13],[-1.74,-1.15,.11]]){
   bead(x,y,.99,r,'#f0c1ac');bead(x-.17,y+.28,.89,.046,'#c87b52')
  }
 }
 if(n===7){
  for(let i=0;i<4;i++)line(newGroup(0,0,-1.31,.32),u=>[(u-.5)*6,.71*sin(6*u+.17*i)+1.25-i*.13,.31*cos(u*5)],.007,'#8efbe9')
  for(let i=0;i<6;i++)bead(1.9*cos(i*1.28),1.75*sin(i*1.28),1.35,.065+.065*(i%3),'#95e0dc')
  foil(newGroup(0,-.41,1.4,.4),(u,v)=>[(u-.5)*5.7,.63*sin(u*6-1)+.34*v,.35*cos(u*7+v)],'#45b9bb','#aefff9',.37)
 }
 if(n===8){
  for(let i=0;i<3;i++){
   const g=newGroup(-.9+i*.92,.05,-1.6,.26)
   const m=put(g,round(1.36,3.85,.09),'#ff9636',.16,.26,.32);m.rotation.y=-.48
  }
  for(let i=0;i<2;i++)foil(newGroup(0,-1.42+i*.36,1.5,.24),(u,v)=>[(u-.5)*5.3,.33*cos(u*5+i)+.29*v,.42*sin(u*6+v)],'#b35120','#ffbd6d',.85)
 }
 if(n===10){
  // Offset parallel stone blades, with thin aluminium returns.
  for(let i=0;i<7;i++){
   const h=[3.35,4.06,3.71,4.64,4.18,3.77,2.96][i]
   const g=newGroup((i-3)*.57,.18*sin(i*2),.21*i-.7,-.42,.045)
   g.rotation.y=-.42
   const slab=put(g,round(.48,h,.67,.027),['#505660','#17191e','#5f636a','#272b30'][i%4],.6,.38)
   slab.rotation.x=.1
   const inlay=put(g,round(.022,h-.055,.029,.006),'#c9ccd2',.8,.19)
   inlay.rotation.x=.1;inlay.position.set(-.19,-.034,.34)
   if(i%3===1)for(let j=0;j<6;j++){
    const fin=put(g,round(.021,h-.1,.04,.005),'#646870',.78,.35)
    fin.rotation.x=.1;fin.position.set(-.12+j*.058,-.033,.35)
   }
  }
  for(let i=0;i<2;i++){
   const g=newGroup(.05,.14,i?1.28:-1.4,-.42,.036)
   g.rotation.y=-.28
   const w=i?1.39:2.13,h=i?1.48:2.22
   for(const sign of [-1,1]){
    put(g,round(2*w,.035,.075),'#acb2ba',.88,.18).position.y=sign*h
    put(g,round(.035,2*h,.075),'#acb2ba',.88,.18).position.x=sign*w
   }
  }
 }
 // Secondary pieces are deliberately distributed at the perimeter.
 for(let i=0;i<4;i++){
  const a=(i*1.57+n*.67),size=.05+.027*((i+n)%4)
  const g=newGroup(2.38*cos(a),2.18*sin(a),sin(i*3)*.9,a,.11)
  const geo=[2,6,7,9].includes(n)?new T.SphereGeometry(size*.59,14,10):
   n===5?new T.OctahedronGeometry(size):round(size*(n===10?3:1.5),size*(n===1?3:1),size*.54)
  put(g,geo,c.parts.satellite.color,.7,.21).rotation.set(.5,.6,.35)
 }
 return t=>{
  clock.value=t
  groups.forEach(({g,y,amp,turn},i)=>{
   g.position.y=y+amp*sin(t*.46+i*1.31)
   g.rotation.z=turn+amp*.31*sin(t*.28+i)
  })
 }
}
