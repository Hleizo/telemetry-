import {useRef,useState} from 'react'
import {ArrowRight,HeartPulse,Signal,ChevronsRight} from 'lucide-react'
import {Wave} from './Wave'
import {clock,useFrame,clamp,ease} from './clock'

const pulse="l25 0 q10 -1 16 -9 t21 0 q5 9 16 9 h10 l6 16 10 -105 12 140 9 -51 h10 c20 0 18 -29 37 -29 s14 29 41 29 h47 "
const trace="M-158 0 "+pulse.replace('h47','h97').repeat(6)
export function Opening({start,leaving}:{start:()=>void,leaving:boolean}){
 const [origin]=useState(clock.time)
 const [ready,setReady]=useState(false)
 const el=useRef<HTMLElement>(null)
 const [skip,setSkip]=useState(false)
 useFrame(time=>{
  if(ready)return
  const t=skip?6:time-origin
  const style=el.current?.style
  style?.setProperty('--reveal',String(ease((t-.76)/2.15)))
  style?.setProperty('--title',String(ease((t-1.16)/1.75)))
  style?.setProperty('--action',String(ease((t-2.84)/1.36)))
  style?.setProperty('--draw',String(1-clamp((t-.18)/2.9)))
  if(t>4.2&&!ready)setReady(true)
 })
 return <section ref={el} className={'opening'+(leaving?' leaving':'')} onClick={e=>{if(!ready && !(e.target as Element).closest('button'))setSkip(true)}}>
  <div className="atmosphere"/>
  <div className="instrument">
   <svg viewBox="0 0 800 800" fill="none" stroke="#65dccb">
    <circle cx="400" cy="400" r="365" opacity=".18"/>
    <circle cx="400" cy="400" r="346" opacity=".33" strokeDasharray="1 7"/>
    <circle cx="400" cy="400" r="300" opacity=".13"/>
    {Array.from({length:120},(_,i)=><path key={i} transform={'rotate('+i*3+' 400 400)'} d={'M400 35v'+(i%5?5:14)} opacity={i%5?.25:.64}/>)}
    {[32,151,217,327].map(i=><g key={i} transform={'rotate('+i+' 400 400)'}><circle cx="400" cy="35" r="4" fill="#61ffd0"/><circle cx="400" cy="35" r="11" opacity=".36"/></g>)}
   </svg>
   <img src="/heart.png" alt="Luminous anatomical heart"/>
  </div>
  <svg className="lead" viewBox="0 -120 1600 240" preserveAspectRatio="none">
   <path d={trace} fill="none" stroke="#41ffad" strokeWidth="2.6" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset="var(--draw)"/>
   <path className="surge" d={trace} strokeWidth="4" stroke="white" fill="none" pathLength="1" strokeDasharray=".026 1"/>
  </svg>
  <div className="introCopy">
    <div className="lecture micro">Lecture 22</div>
    <h1>Central Station<br/><span>&amp; ECG Telemetry</span></h1>
    <p>From the Patient’s Heart to the Central Monitoring Station</p>
    <button className="primary explore" onClick={start}>Explore the System <ArrowRight/></button>
  </div>
  <div className="introVitals"><HeartPulse/><b>72</b> BPM <div><Wave seconds={1.95}/></div></div>
  <div className="introSim micro"><Signal/> Educational simulation</div>
  {!ready&&<button className="skip" onClick={()=>setSkip(true)}>Skip intro <ChevronsRight/></button>}
 </section>
}
