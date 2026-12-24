import {useEffect,useRef,useState} from 'react'
export const clock = {time:0, paused:false}
const listeners=new Set<(time:number)=>void>()
let prev=performance.now()
function tick(now:number){
  const dt=Math.max(0,Math.min(1,(now-prev)/1000))
  prev=now
  if(!clock.paused){
    clock.time+=dt
    listeners.forEach(fn=>fn(clock.time))
  }
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)

export function useFrame(fn:(t:number)=>void){
  const ref=useRef(fn)
  ref.current=fn
  useEffect(()=>{
    const run=(t:number)=>ref.current(t)
    listeners.add(run)
    return ()=>{listeners.delete(run)}
  },[])
}
export function useTime(rate=15){
  const [t,set]=useState(clock.time)
  useFrame(now=>{if(now-t>=1/rate || now<t)set(now)})
  return t
}
export function useReplay(fn:()=>void,enabled=true){
  useEffect(()=>{
    if(!enabled)return
    const handler=(event:Event)=>{event.preventDefault();fn()}
    window.addEventListener('lecture-replay',handler)
    return ()=>window.removeEventListener('lecture-replay',handler)
  },[fn,enabled])
}
export const clamp=(v:number)=>Math.max(0,Math.min(1,v))
export const ease=(v:number)=>clamp(v)**2*(3-2*clamp(v))
export const pad=(v:number)=>String(v).padStart(2,'0')
export const rates=[72,84,66,90,78,60]
export const green='#46ffab',cyan='#54ddff',red='#ff475f'
