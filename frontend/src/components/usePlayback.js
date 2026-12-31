import {useLayoutEffect,useEffect} from 'react'

const extent=p=>p.clientHeight?Math.max(0,p.scrollHeight-p.clientHeight):0
const clamp=x=>Math.min(1,Math.max(0,x))
const progress=p=>clamp(p.scrollTop/(extent(p)||1))

export default function usePlayback(ref,active,sync,variant,paused,speed="normal",reset=0){
 useLayoutEffect(()=>{
  if(active)ref.current.querySelectorAll('.screen').forEach(p=>p.scrollTop=0)
 },[active,variant,reset,ref])

 useEffect(()=>{
  if(!active)return
  const panes=[...ref.current.querySelectorAll('.screen')]
  const groups=sync?[panes]:panes.map(p=>[p])
  const hover=new Set()
  let frame,last=performance.now(),hold=0
  const tracks=groups.map(group=>{
   const first=group.find(extent)
   const t={group,value:first?progress(first):0,delay:5000,returning:0}
   return t
  })
  const clean=[]
  for(const t of tracks){
   for(const p of t.group){
    const take=()=>{
     hold=performance.now()+2800
     t.manual=p
     t.returning=0
     t.delay=0
    }
    const handlers={
     pointerenter:e=>{if(e.pointerType==='mouse')hover.add(p)},
     pointerleave:()=>hover.delete(p),
     pointerdown:take,touchmove:take,wheel:take,keydown:take,
     scroll:()=>{
      if(t.manual!==p||!extent(p))return
      t.value=progress(p)
      hold=performance.now()+2800
      for(const q of t.group)if(q!==p)q.scrollTop=extent(q)*t.value
     }
    }
    for(const [name,fn] of Object.entries(handlers)){
     p.addEventListener(name,fn,{passive:true})
     clean.push(()=>p.removeEventListener(name,fn))
    }
   }
  }
  function tick(now){
   const dt=Math.min(80,now-last)
   last=now
   frame=requestAnimationFrame(tick)
   if(document.hidden||hover.size||now<hold||panes.includes(document.activeElement))return
   for(const t of tracks){
    const length=Math.max(...t.group.map(extent))
    if(!length)continue
    if(t.delay>0){t.delay-=dt;continue}
    t.manual=null
    if(t.returning){
     t.returning+=dt
     const u=clamp(t.returning/2200)
     t.value=1-u*u*(3-2*u)
     if(u===1){t.returning=0;t.delay=5000}
    }else{
     t.value=clamp(t.value+dt*({slow:.010,normal:.016,fast:.026}[speed]||.016)/length)
     if(t.value===1){t.delay=2200;t.returning=1}
    }
    for(const p of t.group)p.scrollTop=extent(p)*t.value
   }
  }
  function schedule(){
   cancelAnimationFrame(frame);last=performance.now()
   if(!paused&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  schedule()
  document.addEventListener('visibilitychange',schedule)
  return ()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',schedule);clean.forEach(fn=>fn())}
 },[active,sync,variant,paused,speed,reset,ref])
}
