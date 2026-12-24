import {useState,useEffect,useCallback} from 'react'
import {createRoot} from 'react-dom/client'
import {Activity,Maximize,Minimize,Pause,Play,RotateCcw,House,Tags,NotebookText,MessageSquareText,X,RefreshCw,ArrowLeft} from 'lucide-react'
import '@fontsource-variable/inter'
import '@fontsource/ibm-plex-mono/latin-400.css'
import {clock,pad} from './clock'
import {Opening} from './Opening'
import {Hospital,Journey} from './Hospital'
import {Electrodes,RadioPath,Bedside} from './Signals'
import {Transmitter} from './Transmitter'
import {Station,PatientLab,lessons} from './Station'
import {type Rhythm} from './Wave'
import {names,notes,explanations,stages} from './text'
import './style.css'
import './scenes.css'
import './station.css'

const empty=():Rhythm[]=>Array.from({length:6},()=>({}))
const scale=()=>Math.min(window.innerWidth/1600,window.innerHeight/900)
function App(){
 const [zoom,resize]=useState(scale)
 const [intro,setIntro]=useState(true),[leaving,leave]=useState(false)
 const [history,nav]=useState([0]),scene=history.at(-1)!
 const [patient,select]=useState<number|null>(null)
 const [page,show]=useState(0)
 const [records,setRecords]=useState(empty)
 const [paused,pause]=useState(false),[labels,label]=useState(true),[info,explain]=useState(true),[note,read]=useState(false)
 const [rev,repeat]=useState(0),[full,screen]=useState(false)
 const [origin,begin]=useState<number|null>(null),[tour,seek]=useState<number|null>(null)
 const report=useCallback((t:number)=>{if(t>=0)seek(Math.min(24.87,Math.floor(t/2.26)*2.26+.001))},[])
 const play=(stop:boolean)=>{
  clock.paused=stop;pause(stop)
  document.querySelector('.camera')?.getAnimations().forEach(animation=>stop?animation.pause():animation.play())
 }
 const travel=()=>{play(false);begin(clock.time);seek(0)}
 const enter=()=>{
  if(leaving)return
  play(false);leave(true)
  setTimeout(()=>{setIntro(false);leave(false)},900)
 }
 const exit=()=>{begin(null);seek(null);play(false)}
 const home=()=>{exit();nav([0]);select(null);setIntro(false);leave(false);play(false)}
 const go=(n:number)=>{if(n===scene)return;nav(h=>[...h,n]);select(null);play(false)}
 const choose=(i:number)=>{go(6);show(0);select(i)}
 const back=()=>{
   if(intro){enter();return}
   if(tour!==null){exit();return}
   if(patient!==null){select(null);return}
   if(history.length>1)nav(h=>h.slice(0,-1))
   else {setIntro(true);play(false)}
 }
 const replay=()=>{
   play(false)
   if(origin!==null){travel();return}
   if(window.dispatchEvent(new Event('lecture-replay',{cancelable:true})))repeat(v=>v+1)
 }
 const reset=()=>{home();setRecords(empty());label(true);explain(true);read(false);repeat(v=>v+1)}
 const fullscreen=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
 }
 useEffect(()=>{
   const handle=()=>resize(scale())
   const mode=()=>screen(!!document.fullscreenElement)
   window.addEventListener('resize',handle);document.addEventListener('fullscreenchange',mode)
   return ()=>{window.removeEventListener('resize',handle);document.removeEventListener('fullscreenchange',mode)}
 },[])
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
   switch(e.key.toLowerCase()){
    case 'f':fullscreen();break
    case 'escape':if(document.fullscreenElement)fullscreen();else if(note)read(false);else back();break
    case ' ':e.preventDefault();play(!paused);break
    case 'r':replay();break
    case 'h':home();break
    case 'l':label(!labels);break
    case 'n':read(!note);break
    case 'enter':if(intro&&!(e.target instanceof HTMLButtonElement))enter();break
   }
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 })
 const button=(title:string,Icon:typeof Activity,onClick:()=>void,on=false)=><button type="button" title={title} aria-label={title} className={on?'on':''} onClick={onClick}><Icon/></button>
 const act=tour!==null
 const n=act?Math.floor(tour/2.26):0
 return <main className={(paused?'paused ':'')+(!info?'hideInfo ':'')+(!labels?'hideLabels ':'')+(intro?'start':'inner')}>
 <div className="stage" style={{transform:'translate(-50%, -50%) scale('+zoom+')'}}>
   {(!intro||leaving)&&<Hospital key={'ward'+rev} scene={scene} labels={labels} go={go} records={records} tour={tour} origin={origin} begin={travel}/>}
   {!intro&&scene>0&&<section className={'detail scene'+scene} key={scene+'-'+rev}>
    {patient===null&&<div className="heading"><button onClick={back} aria-label="Return to previous scene"><ArrowLeft/></button><span className="micro">{pad(scene)}</span><h2>{names[scene]}</h2>{scene===6&&<small>6 patients　·　Select a bed to inspect</small>}</div>}
    {scene===1?<Electrodes/>:scene===2?<Transmitter/>:scene<=5?<RadioPath scene={scene} go={go}/>:scene===6?
     patient===null?<Station records={records} select={choose} restore={()=>setRecords(records.map(r=>({...r,vf:r.vf?.map(e=>({...e,end:Math.min(clock.time,e.end)}))})))}/>:
     <PatientLab id={patient} r={records[patient]} change={r=>setRecords(records.map((v,i)=>i===patient?r:v))} page={page} show={show} back={()=>select(null)}/>:<Bedside records={records} scene={scene} open={choose}/>}
    {scene!==6&&<p className="explanation">{explanations[scene]}</p>}
   </section>}
   {origin!==null&&<><Journey key={origin} origin={origin} report={report}/><div className="tourControls">
    <button onClick={()=>play(!paused)}>{paused?<Play/>:<Pause/>}{paused?'Resume':'Pause'}</button>
    <button onClick={travel}><RotateCcw/>Replay</button><button onClick={exit}><X/>Exit</button>
   </div></>}
   {!intro&&<div className="sim micro"><i/> Educational simulation</div>}
 </div>
 {intro&&<Opening key={rev} start={enter} leaving={leaving}/>}
 <header>
  <button className="brand" title="Lecture 22 · Opening" onClick={()=>{home();setIntro(true);repeat(v=>v+1)}}>
    <svg width="48" height="38" viewBox="0 0 48 38" fill="none"><path d="M1 20H10L15 11L21 35L28 3L34 25L38 20H47" stroke="currentColor" strokeWidth="3.3" strokeLinejoin="round" strokeLinecap="round"/></svg>
    Biomedical Engineering
  </button>
  <nav>
   {!intro&&<>{button('Return to System Overview (H)',House,home)}{button('Reset Simulation',RefreshCw,reset)}<i/></>}
   {button(paused?'Resume Animations (Space)':'Pause Animations (Space)',paused?Play:Pause,()=>play(!paused),paused)}
   {button('Replay Current Animation (R)',RotateCcw,replay)}
   {!intro&&<>{button((labels?'Hide':'Show')+' Component Labels (L)',Tags,()=>label(!labels),!labels)}
   {button((info?'Hide':'Show')+' Explanations',MessageSquareText,()=>explain(!info),!info)}</>}
   {button('Presenter Notes (N)',NotebookText,()=>read(!note),note)}
   <i/>{button('Fullscreen (F)',full?Minimize:Maximize,fullscreen)}
  </nav>
 </header>
 {note&&<aside><button onClick={()=>read(false)} aria-label="Close notes"><X/></button>
  <div className="micro">Presenter notes</div><h3>{intro?'Lecture 22':act?'One heartbeat':names[scene]}</h3>
  <p>{intro?'Ask how a moving patient’s heartbeat reaches a screen in another room. Introduce telemetry as measurement at a distance, then explore the hospital.':act?stages[n]?.[1]??notes[0]:patient!==null?lessons[page]+' Point to the matching patient ID. These are scripted teaching signals.':notes[scene]}</p>
  <small>H　Overview　 /　 L　Labels　 /　 F　Fullscreen<br/>R　Replay　 /　 Space　Pause　 /　 Esc　Back</small>
 </aside>}
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
