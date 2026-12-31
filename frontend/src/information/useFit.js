import {useLayoutEffect} from 'react'

// Measure real rendered copy, including loaded fonts, rather than counting characters.
export default function useFit(ref){
 useLayoutEffect(()=>{
  const node=ref.current
  let alive=true
  function fit(){
   if(!alive)return
   const block=node.querySelector('.i-block')
   node.dataset.fit='0'
   node.removeAttribute('data-extra')
   if(node.closest('.deck') && matchMedia('(max-width:700px) and (orientation:portrait)').matches)return
   const over=()=>block.offsetHeight+parseFloat(getComputedStyle(node).paddingTop)+parseFloat(getComputedStyle(node).paddingBottom)>node.clientHeight+1||block.scrollWidth>block.clientWidth+1
   for(let level=1;level<=6&&over();level++){
    node.dataset.fit=String(level)
    if(level>=2)node.dataset.extra='true'
   }
   const clipped=[...block.querySelectorAll('h2,.i-body,.i-cat,.i-row b,.i-script,.i-profile small')].some(e=>e.scrollHeight>e.clientHeight+2)
   if(clipped){
    node.dataset.extra='true'
    while(over()&&Number(node.dataset.fit)<6)node.dataset.fit=String(Number(node.dataset.fit)+1)
   }
  }
  fit()
  const ro=new ResizeObserver(fit)
  ro.observe(node.closest('.show'))
  document.fonts.ready.then(fit)
  const logo=node.querySelector('.i-logo')
  logo?.addEventListener('load',fit)
  return ()=>{alive=false;ro.disconnect();logo?.removeEventListener('load',fit)}
 })
}
