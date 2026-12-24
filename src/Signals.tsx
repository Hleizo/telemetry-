import {useState} from 'react'
import {ArrowRight, Radio,Activity,Network,RadioTower} from 'lucide-react'
import {Wave,beat,sample,encode,type Rhythm,activeVF} from './Wave'
import {clamp,clock,cyan,green,pad,rates,useTime,useReplay,ease} from './clock'
export function shape(wide=false){
 return Array.from({length:701},(_,i)=>(i?'L':'M')+i+' '+(160-beat(i/900-.32,wide)*111)).join('')
}
export function Torso(){
 const t=useTime(30)
 const v=Math.abs(sample(t,72))
 const phase=(t+.205)%(60/72)
 return <div className="anatomy">
  <img src="/torso.png" alt="Three surface electrodes and leads on a translucent torso"/>
  <div className="activation" style={{opacity:.15+v*1.5,top:42+sample(t+.17,72)*5+'%'}}/>
  <svg className="impulse" viewBox="0 0 610 575" fill="none" stroke="#afffd7" strokeLinecap="round">
    {['M312 216Q340 200 355 231T373 255','M329 254Q315 284 330 323T387 278','M329 254Q310 263 308 293T351 331'].map((d,i)=><path key={i} d={d} pathLength="1" strokeDasharray=".29 1.2" strokeWidth="4" strokeDashoffset={.29-clamp((phase-(i?.17:0))/(i?.13:.12))*1.31}/>)}
  </svg>
  <b className="tag">Surface electrodes</b>
 </div>
}
export function Electrodes(){
 const [feature,set]=useState(1)
 return <div className="split">
 <Torso/>
 <div className="electro">
  <h3 className="micro"><Activity/> Live ECG　·　72 BPM</h3>
  <div style={{height:145}}><Wave grid/></div>
  <h3>Select a feature on the beat</h3>
  <svg viewBox="0 0 700 224" className="single">
    <path d={shape()} stroke={green} strokeWidth="3" fill="none"/>
    {['P wave','QRS complex','T wave'].map((label,i)=>{
     const [x,w]=[[65,135],[222,145],[390,265]][i]
     return <g key={label} role="button" aria-label={label} tabIndex={0} onKeyDown={e=>{if(e.key==='Enter')set(i)}} onClick={()=>set(i)}>
     <rect x={x} y="9" width={w} height="210" rx="6" fill={i===feature?'#38d9ff22':'transparent'} stroke={i===feature?cyan:'transparent'}/>
     <text x={x+w/2} y={i===1?32:86} textAnchor="middle" fontSize="19" fill={i===feature?cyan:'white'}>{label}</text></g>
    })}
  </svg>
  <p>{['Atrial depolarization produces the P wave as electrical activation spreads through the atria.','Ventricular depolarization produces the QRS complex. The R peak provides a useful timing reference for successive beats.','Ventricular repolarization produces the T wave as ventricular cells return toward their resting electrical state.'][feature]}</p>
 </div></div>
}
export function Packet(){
 const t=useTime(12)
 return <div className="packet">{Array.from({length:4},(_,i)=><code key={i}>{encode(sample(t-(3-i)*.04,72)).toString(2).padStart(8,'0')}</code>)}</div>
}
function Hardware({index}:{index:number}){
 return <svg viewBox="0 0 250 180" className="equipment" fill="#122b40" stroke="#77afc6" strokeWidth="2">
 {index===0?<g>
  <rect x="69" y="22" width="112" height="150" rx="18" fill="#93b1bf"/>
  <rect x="78" y="32" width="94" height="130" rx="12"/>
  <rect x="84" y="46" width="83" height="53" rx="4" fill="#01101f"/>
  <path d="M87 76h14q6 -9 12 0h5l4 5 5 -29 6 38 5 -14h4q8 -20 14 0h9" stroke={green} fill="none"/>
  <circle cx="125" cy="129" r="12" stroke={green}/>
  {[94,123,152].map(x=><rect key={x} x={x} y="8" width="11" height="17" rx="3"/>)}
 </g>:index===1?<g>
  <path d="M113 41h24v62h-24z"/><ellipse cx="125" cy="39" rx="55" ry="12"/>
  <path d="M12 111Q31 76 125 74T238 111Q230 142 125 143T12 111" fill="#aac8dd"/>
  <ellipse cx="125" cy="110" rx="113" ry="25" fill="#e2f3ff"/>
  <ellipse cx="125" cy="113" rx="51" ry="12"/><ellipse cx="125" cy="113" rx="22" ry="5" fill={green}/>
 </g>:<g>
  {[0,1,2].map(i=><g key={i} transform={'translate(0 '+i*46+')'}>
    <path d="M10 38L42 15H220L240 38" fill="#30546b"/><rect x="10" y="38" width="230" height="42" rx="4"/>
    {Array.from({length:18},(_,j)=><path key={j} d={'M'+(24+j*6)+' 49v19'} stroke="#051422" strokeWidth="4"/>)}
    {[0,1,2,3].map(j=><circle key={j} cx={159+j*18} cy="58" r="4" fill={green} className="pulse"/>)}
  </g>)}</g>}
 </svg>
}
export function RadioPath({scene,go}:{scene:number,go:(n:number)=>void}){
 const [origin,set]=useState(-10)
 const time=useTime(30)
 const f=(time-origin)/6
 useReplay(()=>set(clock.time))
 const following=f>=0&&f<1
 const u=following?ease(f):scene===3?.22:scene===4?.5:.79
 const k=following?1+.12*Math.min(1,f*7,(1-f)*7):1
 return <div className="radioScene">
  <div className="track" style={{transform:'translateX('+((.5-u)*(k-1)*62)+'%) scale('+k+')'}}>
    <svg viewBox="0 0 1400 220" className="pathway">
     <path d="M172 110H1240" stroke="#45e3ff" strokeWidth="3" strokeDasharray="7 9"/>
     <path className="flow" d="M172 110H1240" stroke="white" strokeWidth="4" strokeDasharray="22 121"/>
     {[0,1,2,3].map(i=><path key={i} d="M338 35Q410 110 338 185" fill="none" stroke={cyan} strokeWidth="4" className="rfArc" style={{animationDelay:-i*.66+'s'}}/>)}
     <path d="M511 100l15 10-15 10 M1010 100l15 10-15 10" fill="none" stroke={green} strokeWidth="5"/>
    </svg>
    {['Wearable transmitter','Receiving antenna','Telemetry receiver'].map((v,i)=><button key={v} onClick={()=>go(i===0?2:i+3)} className={Math.round(u*2)===i?'current':''}><Hardware index={i}/>{v}</button>)}
    {following&&<div className="traveller" style={{left:11+78*u+'%'}}>ECG · 01</div>}
  </div>
  <div className="chain">
    <div>Original ECG<Wave seconds={1.8}/></div><ArrowRight/>
    <div>Encoded samples<Packet/></div><ArrowRight/>
    <div>RF carrier · slowed<Wave mode="rf" seconds={1.4} color={cyan}/></div><ArrowRight/>
    <div>Recovered ECG · +0.3 s<Wave mode="compare" seconds={1.8} delay={.3}/></div>
  </div>
  <div className="actions"><button className="primary" onClick={()=>set(clock.time)}><Radio/>Follow the Signal</button>
   <span>{following?['Encode the samples','Modulate a carrier','Capture the radio signal','Demodulate and decode','Forward to the station'][Math.floor(f*5)]:['Two carrier frequencies represent binary 0 and 1.','The radio field induces a voltage at the antenna.','The receiver converts recovered bits to voltage samples.'][scene-3]}</span>
   <button onClick={()=>go(6)}>Central station <ArrowRight/></button></div>
 </div>
}
export function Bedside({scene,records,open}:{scene:number,records:Rhythm[],open:(id:number)=>void}){
 const [id,set]=useState(scene===7?1:0)
 const alarm=activeVF(records[id])
 return <div className="network">
  <div className="sources">
   {[0,1,2,3].map(i=><button key={i} className={id===i?'selected':''} onClick={()=>set(i)}>
    {i===0?<RadioTower/>:<Activity/>} {i===0?'Mobile 01':'Bed '+pad(i+1)}<div><Wave seconds={2.3} bpm={rates[i]} rhythm={records[i]}/></div>
   </button>)}
  </div>
  <svg viewBox="0 0 510 520" className="wires">
  {[0,1,2,3].map(i=>{
   const d='M0 '+(65+130*i)+'H108L220 '+(i?345:130)+'H340L440 260H510'
   return <g key={i} opacity={id===i?1:.32}><path d={d} stroke={i?cyan:green} strokeDasharray={i?'':'9 7'} strokeWidth="3" fill="none"/><path d={d} fill="none" stroke="white" strokeWidth="5" strokeDasharray="18 142" className="flow"/></g>
  })}
  <text x="220" y="101" fill={green}>Radio + receiver</text>
  <text x="220" y="319" fill={cyan}>Hospital LAN</text>
  </svg>
  <div className="destination">
    <h3>Central station　/　Bed {pad(id+1)}</h3>
    <div className="monitor"><span>ECG　II</span><b>{alarm?'VF':rates[id]+' BPM'}</b>
    <div><Wave grid bpm={rates[id]} rhythm={records[id]} seconds={2.3}/></div></div>
    <button onClick={()=>open(id)}>Open patient monitor <ArrowRight/></button>
  </div>
  <div className="legend"><Radio color={green}/> Wireless telemetry　　<Network color={cyan}/> Wired hospital network</div>
 </div>
}
