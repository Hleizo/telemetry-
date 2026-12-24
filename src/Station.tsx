import {useState} from 'react'
import {Activity,Bell,BellRing,ChartNoAxesCombined,Database,Printer,HeartPulse,TriangleAlert,ArrowLeft,Play} from 'lucide-react'
import {Wave,activeVF,peaks,type Rhythm} from './Wave'
import {shape} from './Signals'
import {clock,pad,rates,useTime,green,cyan} from './clock'
import {explanations} from './text'
export const topics=['ECG Display','Arrhythmia Analysis','Alarm System','Data Storage','ECG Printer']
const icons=[Activity,ChartNoAxesCombined,Bell,Database,Printer]
const modes=['QRS Detection','Beat Classification','Ventricular Fibrillation']
export const lessons=[
 'The display plots voltage against time. One small square represents 40 milliseconds horizontally and 0.1 millivolt vertically at the indicated scale.',
 'The system identifies QRS complexes to determine the occurrence and timing of ventricular electrical activation.',
 'The system classifies beats by analyzing their waveform morphology and the time intervals between consecutive beats.',
 'Ventricular fibrillation is characterized by disorganized electrical activity without recognizable organized QRS complexes. The monitoring system analyzes the signal pattern and generates an emergency alarm when VF is suspected.',
 'The central station links a high-priority alarm to the affected bed so the observer can immediately identify which patient triggered the alert.',
 'Time-stamped ECG samples remain available for review. Move the timeline to retrieve a previous strip while the station continues recording.',
 'The recorder prints a time-stamped strip of the selected signal on a grid, preserving beat shape and timing for review.'
]
const idFor=(id:number)=>'PT–'+(2401+id)
function rateNow(id:number,r:Rhythm,t:number){
 if(activeVF(r,t))return '—'
 const last=peaks(t-3,t,rates[id],r).slice(-2)
 if(last.length===2&&last.some(p=>p.early))return Math.round(60/(last[1].t-last[0].t))
 return rates[id]
}
export function Station({records,select,restore}:{records:Rhythm[],select:(i:number)=>void,restore:()=>void}){
 const t=useTime(6), alarm=records.some(r=>activeVF(r))
 return <div className="station">
  <div className="beds">
   {rates.map((bpm,i)=>{
    const vf=activeVF(records[i])
    return <button key={i} className={'bed '+(vf?'alarm':'')} onClick={()=>select(i)}>
      <div className="bedHead"><b>Bed {pad(i+1)}</b><code>{idFor(i)}</code><small>{vf?<><BellRing/>HIGH PRIORITY · VF</>:<><Bell/>No alarm</>}</small></div>
      <div className="bedBody"><div><Wave seconds={4.1} bpm={bpm} rhythm={records[i]}/></div><strong>{rateNow(i,records[i],t)}<small>BPM</small></strong></div>
      <div className="bedFoot"><span>II　·　{vf?'Suspected ventricular fibrillation':'Monitoring'}</span><span>{i===0?'Telemetry':'Bedside'}</span></div>
    </button>
   })}
  </div>
  {alarm&&<button className="restore" onClick={restore}>Restore Normal Rhythm</button>}
  <p className="explanation">{explanations[6]}</p>
 </div>
}
function Comparison({bpm}:{bpm:number}){
 const [overlay,set]=useState(false)
 return <div className="comparison">
  {[false,true].map((early,i)=><div key={i} style={{color:early?cyan:green}}>
    <svg viewBox="0 0 700 224" preserveAspectRatio="none">
     <path d={shape(early)} stroke="currentColor" strokeWidth="7" fill="none"/>
     {overlay&&<path d={shape(!early)} stroke={early?green:cyan} strokeDasharray="12 6" strokeWidth="6" fill="none"/>}
    </svg>
    <span>{early?'Premature':'Normal'} · QRS ≈ {early?160:90} ms<br/>R–R {Math.round(60000/bpm*(early?.68:1))} ms</span>
  </div>)}
  <button onClick={()=>set(!overlay)}>{overlay?'Separate beats':'Overlay beats'}</button>
 </div>
}
function Storage({r,bpm}:{r:Rhythm,bpm:number}){
 const t=useTime(10)
 const [time,set]=useState<number|null>(null)
 const end=time??t
 const min=Math.min(t-60,end)
 return <div className="storage">
  <div className="storageLine"><span className="micro">● Recording</span><code>{time===null?'Live feed':(t-end).toFixed(1)+' s ago'}　/　{activeVF(r,end)?'VF':'ECG II'}</code><button onClick={()=>set(time===null?t:null)}>{time===null?'Freeze strip':'Return to live'}</button></div>
  <div className="strip"><Wave at={end} rhythm={r} bpm={bpm} seconds={6} calibrated grid/></div>
  <input type="range" aria-label="Recording timeline" min={min} max={t} value={end} step=".04" onChange={e=>set(+e.target.value)}/>
  <div className="rangeEnds"><span>−{Math.round(t-min)} s</span><span>Drag to retrieve ECG</span><span>Live</span></div>
 </div>
}
function Paper({id,r}:{id:number,r:Rhythm}){
 const [at,set]=useState(clock.time)
 return <div className="printing">
 <div className="printer"><i/>ECG　/　STRIP RECORDER<div/></div>
 <div className="slot"><div className="paper" key={at}>
   <code>Bed {pad(id+1)}　 {idFor(id)}　 Lead II　 25 mm/s　 10 mm/mV　 T + {at.toFixed(1)} s</code>
   <div><Wave at={at} mode="paper" calibrated seconds={5} rhythm={r} bpm={rates[id]}/></div>
 </div></div>
 <button onClick={()=>set(clock.time)}><Printer/>Print current strip</button>
 </div>
}
type PatientProps={id:number,r:Rhythm,change:(r:Rhythm)=>void,page:number,show:(n:number)=>void,back:()=>void}
export function PatientLab({id,r,change,page,show,back}:PatientProps){
 const t=useTime(14), bpm=rates[id], rr=60/bpm
 const [start,setStart]=useState(clock.time)
 const [early,setEarly]=useState<number|null>(null)
 const vf=activeVF(r), analysis=page>=1&&page<=3, tab=analysis?1:page>3?page-2:0
 const count=peaks(start,t,bpm,r).length
 const diff=(early!==null?.68:1)*rr
 const insert=()=>{
  const i=Math.ceil(clock.time/rr+.45)
  setEarly(i)
  change({...r,early:[...new Set([...(r.early??[]),i])]})
 }
 const toggleVF=()=>{
  const events=r.vf??[]
  change({...r,vf:vf?events.map(e=>e.end===Infinity?{...e,end:clock.time}:e):[...events,{start:clock.time,end:Infinity}]})
  setEarly(null);setStart(clock.time)
 }
 return <div className={'lab '+(vf?'critical':'')}>
  <div className="patientHead">
   <button onClick={back}><ArrowLeft/>All patients</button>
   <h2>Bed {pad(id+1)}</h2><code>{idFor(id)}</code>
   {vf?<b className="danger"><TriangleAlert/> HIGH PRIORITY　·　SUSPECTED VF</b>:<span>Lead II　 /　 Monitoring</span>}
   <strong><HeartPulse/>{rateNow(id,r,t)} BPM</strong>
  </div>
  <div className="tabs">
  {topics.map((v,i)=>{const Icon=icons[i];return <button key={v} className={tab===i?'selected':''} onClick={()=>{show([0,1,4,5,6][i]);setStart(clock.time)}}><Icon/>{v}</button>})}
  </div>
  {analysis&&<div className="modes">{modes.map((v,i)=><button key={i} className={page===i+1?'selected':''} onClick={()=>{show(i+1);setStart(clock.time)}}>{String.fromCharCode(65+i)}　{v}</button>)}</div>}
  {page===5?<Storage bpm={bpm} r={r}/>:page===6?<Paper id={id} r={r}/>:<>
   <div className="chart" key={page}>
    <Wave bpm={bpm} rhythm={r} seconds={6} mode={page===1?'qrs':page===2?'rr':undefined} calibrated grid/>
    <code>II　 25 mm/s　 10 mm/mV</code>
   </div>
   <div className="readout">
    {page===0&&!vf&&<><Activity/>6-second window　·　Horizontal axis　Time　 /　 Vertical axis　Voltage</>}
    {page===1&&<><b>{count} beats detected</b><span>R-peak markers　 /　 Simulated timing</span></>}
    {page===2&&!vf&&<div className="classification"><div><b>{early!==null?'Premature':'Normal'} interval　 {Math.round(diff*1000)} ms</b>
     <div>Heart rate = 60 / R–R (s)　 =　60 / {diff.toFixed(3)} ≈ {Math.round(60/diff)} BPM</div></div>
     <button onClick={()=>{if(early!==null)setEarly(null);else insert()}}>{early!==null?'Use normal example':'Introduce premature beat'}</button>
     <Comparison bpm={bpm}/></div>}
    {page===4&&<span className={vf?'danger':''}><BellRing/> {vf?'Alarm active · Bed '+pad(id+1):'Monitoring · No active alarm'}</span>}
    {(vf||page===3||page===4)&&<button className={vf?'restore':'primary'} onClick={toggleVF}>{vf?'Restore Normal Rhythm':'Simulate Ventricular Fibrillation'}</button>}
   </div>
  </>}
  <p className="explanation">{lessons[page]}</p>
  <small className="disclaimer">Educational simulation only　·　Scripted rhythms and markers　·　No validated medical detection algorithm</small>
 </div>
}
