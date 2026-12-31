import {useEffect,useState} from 'react'

// Keep the previous slide until its exit finishes. Warm only the next scene when idle.
export function useSceneCache(active,count,details,deck){
 const [saved,setSaved]=useState([active])
 useEffect(()=>{
  if(details)return
  const limited=matchMedia('(max-width:700px)').matches || navigator.deviceMemory<=4 || navigator.hardwareConcurrency<=4
  let idle,timeout
  const el=deck.current
  function settle(){
   const next=active+1<count?active+1:active-1
   const retain=()=>setSaved(old=>[...new Set([active,...old])].slice(0,limited?2:3))
   retain()
   if(next<0||navigator.connection?.saveData||navigator.deviceMemory<=2)return
   const prepare=()=>{
    if(document.hidden||el.dataset.moving)return
    setSaved(old=>[...new Set([active,next,...old])].slice(0,limited?2:3))
   }
   timeout=setTimeout(()=>{
    if(window.requestIdleCallback) idle=requestIdleCallback(prepare,{timeout:1800})
    else prepare()
   },limited?1450:900)
  }
  if(el.dataset.moving)el.addEventListener('slideSettled',settle,{once:true})
  else settle()
  return ()=>{
   clearTimeout(timeout)
   if(idle!=null)cancelIdleCallback(idle)
   el.removeEventListener('slideSettled',settle)
  }
 },[active,count,details,deck])
 return saved
}

// Stack just the outgoing and incoming slides. No intervening slide passes the viewport.
export function transition(track,from,to,direct,finish){
 const prev=track.children[from],next=track.children[to]
 const dir=Math.sign(to-from),mobile=matchMedia('(max-width:700px)').matches
 const time=mobile?520:660,offset=(to-from)*100
 const ease='cubic-bezier(.2,.72,.24,1)',running=[]
 function play(node,frames,duration,delay=0){
  if(node)running.push(node.animate(frames,{duration,delay,easing:ease,fill:'both'}))
 }
 prev.style.zIndex='2'
 prev.style.pointerEvents='none'
 play(prev,[{transform:'translateX('+offset+'%)',opacity:1},{transform:'translateX('+(offset-(direct?0:dir*11))+'%)',opacity:0}],time*.73)
 function reveal(selector,delay,dist){
  play(next.querySelector(selector),[
   {opacity:0,transform:'translate3d('+(direct?0:dir*dist)+'px,10px,0)'},
   {opacity:1,transform:'translate3d(0,0,0)'}
  ],time-delay,delay)
 }
 reveal('.i-row,.i-profile,.brand',55,22)
 reveal('.i-block h2,.welcome-copy',85,34)
 reveal('.i-body',115,26)
 reveal('.i-actions',135,22)
 play(next.querySelector('.stage'),[
  {opacity:0,transform:'perspective(1200px) translateX('+(direct?0:dir*(mobile?24:68))+'px) rotateY('+(mobile||direct?0:dir*5)+'deg) scale(.97)'},
  {opacity:1,transform:'perspective(1200px) translateX(0) rotateY(0) scale(1)'}
 ],time-60,60)
 let ended=false
 function cancel(){
  ended=true
  running.forEach(anim=>anim.cancel())
  prev.style.zIndex=''
  prev.style.pointerEvents=''
 }
 Promise.all(running.map(a=>a.finished)).then(()=>{if(!ended){cancel();finish()}},()=>{})
 return cancel
}
