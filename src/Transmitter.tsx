import {useState,useRef,useEffect} from 'react'
import {Rotate3d,Play,ArrowDown} from 'lucide-react'
import {device} from './model'
import {useTime,useReplay,clock,pad,cyan} from './clock'
import {Wave} from './Wave'
import {Packet} from './Signals'
const parts=['Electrode Input','Amplifier','Encoder','Radio Transmitter and Antenna']
const text=['Receives the electrical signals collected by the ECG electrodes.','Increases the amplitude of the weak ECG signal to a suitable level for further processing.','Converts the ECG information into a suitable format for wireless transmission.','Radiates the radio-frequency signal carrying the ECG information toward the receiving system.']
export function Transmitter({demo}:{demo?:number}){
 const canvas=useRef<HTMLCanvasElement>(null)
 const model=useRef<ReturnType<typeof device>|null>(null)
 const [open,toggle]=useState(true)
 const [part,set]=useState(0)
 const [origin,run]=useState<number|null>(null)
 const [fallback,fail]=useState(false)
 const now=useTime(30)
 const t=origin===null?-1:now-origin
 useReplay(()=>{run(clock.time);toggle(true)},origin!==null)
 const p=demo??(t<0?part:Math.min(3,Math.floor(t/2.35)))
 useEffect(()=>{
   try{model.current=device(canvas.current!)}
   catch{fail(true)}
   return ()=>model.current?.dispose()
 },[])
 const pts=model.current?.draw(now,open,p)??parts.map((_,i)=>[430,145+i*84])
 const choose=(i:number)=>{run(null);set(i);toggle(true)}
 return <div className="transmitter">
 <div className="model">
  <canvas ref={canvas}/>
  {fallback&&<div className={'backup '+(open?'spread':'')}><i/><div>{parts.map((_,i)=><b key={i} className={i===p?'selected':''}/>)}</div><i><Wave seconds={1.6}/></i></div>}
  {open&&<svg viewBox="0 0 860 540">
   {p===3&&[0,1,2].map(i=><path key={'wave'+i} d={'M'+(pts[3][0]+30)+' '+(pts[3][1]-37)+'q40 37 0 74'} stroke={cyan} fill="none" strokeWidth="3" className="txArc" style={{animationDelay:-.6*i+'s'}}/>)}
   <path d={'M'+pts.map(a=>a.join(' ')).join(' L')} stroke="#46ffc2" strokeDasharray="5 7" className="flow" strokeWidth="3" fill="none"/>
   {pts.map(([x,y],i)=>{
     const a=i%2?626:208,b=42+140*i
     return <g key={i} role="button" aria-label={parts[i]} tabIndex={0} pointerEvents="bounding-box" onClick={()=>choose(i)} onKeyDown={e=>{if(e.key==='Enter')choose(i)}}>
      <path d={'M'+x+' '+y+' L'+(a+(i%2?-42:42))+' '+b+' H'+a} stroke={p===i?'#4fffb6':'#88baca'} strokeWidth="2" fill="none"/>
      <circle cx={x} cy={y} r="31" fill="transparent"/>
      <circle cx={x} cy={y} r="6" fill={p===i?'#4fffb6':'white'} className="pulse"/>
      <rect x={a-Number(!(i%2))*202} y={b-21} width={i===3?225:202} height={i===3?67:44} rx="8" fill="#06131f" stroke={p===i?'#4fffb6':'#386580'}/>
      <text x={i%2?a+14:19} y={b+7} fill={p===i?'#4fffb6':'white'} fontSize="18">{pad(i+1)}　{i===3?'Radio Transmitter':parts[i]}{i===3&&<tspan x={a+53} dy="23">and Antenna</tspan>}</text>
     </g>
   })}
  </svg>}
 </div>
 <div className="partInfo" key={p}>
  <span className="micro">{open?'Signal path　/　'+pad(p+1):'Assembled device'}</span>
  <h3>{open?parts[p]:'Wearable transmitter'}</h3>
  <p>{open?text[p]:'The case encloses a battery, electrode connector, processing electronics and radio in a compact device worn by the patient.'}</p>
  <small>{p<=1?'Electrode signal':p===2?'Sampled voltages':'Encoded data'}</small>
  {p===3?<Packet/>:<div className="scope"><Wave gain={p<=1?.22:1} mode={p===2?'sample':undefined} grid seconds={2}/></div>}
  {p>0&&<><small><ArrowDown size={18}/>{['','Amplified signal · ×5','Encoded samples','RF carrier · slowed'][p]}</small>
   {p===2?<Packet/>:<div className="scope"><Wave grid seconds={2} color={cyan} gain={p===1?1.1:1} mode={p===3?'rf':undefined}/></div>}</>}
 </div>
 <div className="actions"><button className="primary" onClick={()=>{toggle(true);run(clock.time)}}><Play/>Run Signal Through Transmitter</button><button onClick={()=>{run(null);set(p);toggle(!open)}}><Rotate3d/>{open?'Reassemble Device':'Explode Device'}</button></div>
 </div>
}
