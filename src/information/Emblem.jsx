import {useEffect,useRef} from 'react'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// A single small renderer follows the active information panel.
let renderer
function sculpture(type,tint){
 const root=new T.Group()
 const silver=new T.MeshStandardMaterial({color:0xe6ecf8,metalness:.86,roughness:.21})
 const metal=new T.MeshStandardMaterial({color:tint,metalness:.68,roughness:.21})
 function mesh(shape,mat=metal){
  const m=new T.Mesh(shape,mat)
  root.add(m)
  return m
 }
 if(type==='I01'){
  mesh(new T.TorusGeometry(.81,.105,18,80)).rotation.x=.82
  mesh(new T.TorusGeometry(.76,.085,18,80),silver).rotation.y=.98
  mesh(new T.SphereGeometry(.32,32,24))
  root.rotation.z=.5
 }else if(type==='I02'){
  mesh(new T.OctahedronGeometry(.84)).rotation.set(.23,.52,.11)
  mesh(new T.TorusGeometry(.93,.047,16,80),silver).rotation.set(1.12,.3,.6)
 }else if(type==='I03'){
  for(let i=-1;i<=1;i++)mesh(new RoundedBoxGeometry(1.25,.145,1.25,4,.07),i===0?silver:metal).position.y=.39*i
  root.rotation.set(.46,.76,0)
 }else if(type==='I04'){
  mesh(new T.TorusKnotGeometry(.52,.155,132,20,2,3))
  root.rotation.set(.52,-.48,.2)
 }else{
  mesh(new T.CylinderGeometry(.81,.81,.25,72),metal).rotation.x=Math.PI/2
  mesh(new T.TorusGeometry(.8,.059,12,72),silver).position.z=.12
  mesh(new T.TorusGeometry(.69,.014,10,72),silver).position.z=.13
  for(let i=-1;i<=1;i++){
   const bar=mesh(new RoundedBoxGeometry(.155,i===0?.87:.56,.12,3,.04),silver)
   bar.position.set(i*.26,i*.04,.18)
   bar.rotation.z=-.25
  }
  root.rotation.y=-.29
 }
 return root
}
export default function Emblem({type,tint,active}){
 const ref=useRef()
 useEffect(()=>{
  if(!active)return
  const host=ref.current
  try{
   if(!renderer){
    renderer=new T.WebGLRenderer({alpha:true,antialias:true})
    renderer.setSize(172,172,false)
   }
  }catch{return}
  const r=renderer
  host.append(r.domElement)
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.06,1.06,1.06,-1.06,.1,12)
  camera.position.z=5
  const item=sculpture(type,tint),turn=new T.Group()
  turn.add(item)
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#13162a';ctx.fillRect(0,0,256,128)
  for(const [x,y,w,h,c] of [[0,0,256,28,'#ebf5ff'],[12,31,48,65,'#fff'],[84,4,9,93,'#fff'],[116,16,58,65,tint],[192,33,46,47,'#fff'],[0,107,256,11,'#adbfea']]){
   ctx.fillStyle=c;ctx.fillRect(x,y,w,h)
  }
  const env=new T.CanvasTexture(canvas)
  env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
  scene.environment=env
  const light=new T.DirectionalLight(0xffffff,3.5)
  light.position.set(-2,4,3)
  scene.add(turn,light,new T.AmbientLight(0xffffff,.65))
  const block=host.closest('.i-block'),media=matchMedia('(prefers-reduced-motion: reduce)')
  let frame
  function render(x,y){
   turn.rotation.set(-y*.32,x*.55,0)
   block.style.setProperty('--tiltX',-y*4+'deg')
   block.style.setProperty('--tiltY',x*5+'deg')
   block.style.setProperty('--shine',50+x*45+'%')
   r.render(scene,camera)
  }
  function move(e){
   if(media.matches||e.pointerType!=='mouse')return
   const box=block.getBoundingClientRect()
   cancelAnimationFrame(frame)
   frame=requestAnimationFrame(()=>render((e.clientX-box.left)/box.width*2-1,(e.clientY-box.top)/box.height*2-1))
  }
  function reset(){cancelAnimationFrame(frame);render(0,0)}
  reset()
  block.addEventListener('pointermove',move)
  block.addEventListener('pointerleave',reset)
  media.addEventListener('change',reset)
  return ()=>{
   cancelAnimationFrame(frame)
   block.removeEventListener('pointermove',move)
   block.removeEventListener('pointerleave',reset)
   media.removeEventListener('change',reset)
   if(r.domElement.parentNode===host)r.domElement.remove()
   item.children.forEach(m=>{m.geometry.dispose();m.material.dispose()})
   env.dispose()
  }
 },[active,type,tint])
 return <span className="emblem" aria-hidden="true" ref={ref}/>
}
