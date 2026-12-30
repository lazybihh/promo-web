import * as T from 'three'
export function field(id,c){
 const seed=Number(id.slice(1))
 let state=seed*997
 const rand=()=>((state=state*16807%2147483647)/2147483647)
 const count=Math.min(c.particles,52)
 const type=seed-1
 const geom=[2,7,9].includes(type)?new T.BoxGeometry(1,1,.36):[4,0].includes(type)?new T.OctahedronGeometry(.62):new T.SphereGeometry(.55,8,5)
 const ratios=[[.62,1.3,.55],[1,.82,1],[1,1,.5],[1,1.15,1],[.85,1.7,.53],[.56,1.8,.25],[1,1,1],[.72,1.58,.45],[.75,1.9,.28],[.6,2.4,.67]][type]
 const material=new T.MeshStandardMaterial({color:c.accent,metalness:.48,roughness:.32,emissive:c.accent,emissiveIntensity:.14,transparent:true,opacity:.51,depthWrite:false})
 const cloud=new T.InstancedMesh(geom,material,count)
 cloud.frustumCulled=false
 const obj=new T.Object3D()
 const seeds=Array.from({length:count},()=>[rand(),rand(),rand(),rand(),rand()*6.28])
 function animate(t,x,y,width,height,small){
  cloud.count=small?24:count
  for(let i=0;i<cloud.count;i++){
   const [u,v,d,s,a]=seeds[i],z=5*d-3,f=1-z/10,k=(.011+s*.033)*(.54+d*.8)*(small?1.3:1)
   obj.position.set((u-.5)*width*f+.09*Math.sin(t*.19+a)+x*.27*d,(v-.5)*height*f+.12*Math.sin(t*(.12+.11*s)+i)-y*.18*d,z)
   obj.rotation.set(a+t*.12,i+t*.24,a+.6*Math.sin(t*.4+a))
   obj.scale.set(...ratios).multiplyScalar(k)
   obj.updateMatrix()
   cloud.setMatrixAt(i,obj.matrix)
  }
  cloud.instanceMatrix.needsUpdate=true
 }
 return {cloud,animate}
}
