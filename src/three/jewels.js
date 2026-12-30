import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Anchors in screen space keep the margins quiet around the headline and viewer controls.
const points=[[.45,.155,1],[.53,.822,.86],[.9,.19,1],[.94,.756,.81],[.27,.108,.64],[.143,.855,.77],[.354,.79,.52],[.65,.08,.52],[.845,.83,.63],[.971,.42,.59],[.481,.185,.39],[.177,.824,.34],[.875,.162,.42],[.372,.832,.29]]
const portrait=[[.12,.57,1],[.88,.54,.84],[.9,.85,.8],[.08,.813,.68],[.19,.53,.41],[.78,.876,.43],[.85,.58,.38]]
export function jewels(id,c){
 const n=+id.slice(1)
 const geom=[1,3,8,10].includes(n)?new RoundedBoxGeometry(1,1,.32,3,.135):
  n===9?new T.SphereGeometry(.5,22,16):n===5?new T.OctahedronGeometry(.61):new T.SphereGeometry(.5,22,16)
 const gloss=new T.MeshStandardMaterial({roughness:n===2?.31:.18,metalness:[1,2,8,10].includes(n)?.78:.42})
 const mesh=new T.InstancedMesh(geom,gloss,points.length)
 const obj=new T.Object3D(),col=new T.Color()
 const ratio=[1.65,1,1.05,1.12,1.25,1.97,1,1.6,1,2.65][n-1]
 for(let i=0;i<points.length;i++)mesh.setColorAt(i,col.set(i%3===0?c.parts.satellite.color:c.accent).lerp(new T.Color('#ffffff'),i%2?.28:.07))
 mesh.frustumCulled=false
 function step(t,x,y,width,small,showcase){
  const tall=width<=6,coords=tall?portrait:points
  mesh.count=small?Math.min(7,coords.length):coords.length
  for(let i=0;i<mesh.count;i++){
   let [a,b,s]=coords[i]
   const seed=n*.63+i*4.1,z=1.6*Math.sin(seed),depth=1-z/10
   if(tall&&!showcase)b=(b-.53)*1.56+.175
   const k=(small?.115:.137)*s*depth
   obj.position.set((a-.5)*width*depth+.065*Math.sin(t*.26+seed)+x*.08*z,(.5-b)*6*depth+.09*Math.cos(t*.32+seed)+y*.08*z,z)
   obj.rotation.set(n===9?1.12:.48+.24*Math.sin(seed+t*.38),.44+.3*Math.cos(seed+t*.26),n===10?-.42:seed+.2*Math.sin(t*.43+i))
   obj.scale.set(k,k*ratio,n===6?k*.31:k)
   obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
 return {mesh,step}
}

// Simulate frosted edges and a broad moving studio highlight without a second render pass.
export function finish(root,id){
 const timer={value:0}
 root.traverse(o=>{
  const m=o.material
  if(!m?.isMeshStandardMaterial||!m.transparent||m.opacity>.9||Object.hasOwn(m,'onBeforeCompile'))return
  m.onBeforeCompile=shader=>{
   shader.uniforms.phase=timer
   shader.fragmentShader='uniform float phase;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float edge=pow(1.0-abs(dot(normal,normalize(vViewPosition))),2.6);
    float beam=exp(-pow(abs(vViewPosition.x*.72+vViewPosition.y*.36+sin(phase*.24)*1.22)*2.3,2.0));
    outgoingLight+=vec3(.78,.9,1.)*(edge*.68+beam*.24);
    diffuseColor.a=min(1.,diffuseColor.a+edge*.36+beam*.09);
    #include <opaque_fragment>`)
  }
 })
 return t=>timer.value=t
}
