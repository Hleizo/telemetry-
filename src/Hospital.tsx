import {useState,useRef,useEffect} from 'react'
import {AudioWaveform,MousePointer2} from 'lucide-react'
import {names,stages} from './text'
import {pad,rates,useFrame,clock,useTime,ease,clamp} from './clock'
import {Wave,activeVF,type Rhythm,sample} from './Wave'
import {Transmitter} from './Transmitter'
import {Torso} from './Signals'

export const points=[
 [835,470,0,0],[310,379,38,204],[345,476,42,578],[630,286,523,115],
 [1043,211,945,112],[964,424,838,681],[1330,447,1220,307],[401,305,228,116],[719,612,542,724]
]
function Patient(){
 return <g>
 <defs>
  <linearGradient id="skin"><stop stopColor="#99c1d2"/><stop offset=".24" stopColor="#bb9687"/><stop offset=".77" stopColor="#875c52"/><stop offset="1" stopColor="#392c34"/></linearGradient>
  <radialGradient id="head" cx=".68" cy=".35" r=".66"><stop stopColor="#e5c1a7"/><stop offset=".68" stopColor="#ad8070"/><stop offset="1" stopColor="#544750"/></radialGradient>
  <linearGradient id="hair" x2="0" y2="1"><stop stopColor="#647987"/><stop offset=".32" stopColor="#283546"/><stop offset="1" stopColor="#101829"/></linearGradient>
  <linearGradient id="cloth"><stop stopColor="#578493"/><stop offset=".25" stopColor="#c7e4eb"/><stop offset=".55" stopColor="#88afbc"/><stop offset=".81" stopColor="#7395a7"/><stop offset="1" stopColor="#29435e"/></linearGradient>
  <linearGradient id="pant"><stop stopColor="#23405a"/><stop offset=".42" stopColor="#50718d"/><stop offset="1" stopColor="#0e2639"/></linearGradient>
  <radialGradient id="shadow"><stop stopOpacity=".9"/><stop offset="1" stopOpacity="0"/></radialGradient>
 </defs>
 <ellipse cx="317" cy="698" rx="108" ry="19" fill="url(#shadow)"/>
 {[0,1].map(i=><g key={i} transform={'translate('+(i?324:283)+' 500)'}><g className={'leg leg'+i}>
 <path fill="url(#pant)" d="M-10 0L34 0L32 92L27 104L29 182Q18 193 -6 185L-8 109L-13 87Z"/>
 <path fill="#172e3f" stroke="#82abba" d="M-5 179Q15 180 26 176L34 186Q52 189 48 198Q30 204 -7 199Z"/>
 <path stroke="#b0ccd9" strokeWidth="4" d="M-6 198Q24 203 48 197"/>
 </g></g>)}
 <g className="breath">
 <path fill="url(#skin)" d="M299 316L333 312L335 344L356 358L306 401L279 351L299 339Z"/>
 <path fill="url(#head)" d="M291 286Q291 252 320 256Q345 256 347 282L345 291L351 300Q353 303 346 304L346 309L344 313Q344 330 331 329Q314 326 304 315Z"/>
 <path fill="url(#hair)" stroke="#516273" strokeWidth="1" d="M297 310C280 286 281 260 304 253Q334 243 349 263L345 277L338 269Q329 277 315 275L310 298Q291 280 299 306Z"/>
 <path fill="url(#skin)" d="M305 296C298 282 292 294 299 306Q305 311 307 303"/>
 <path stroke="#432e2a" strokeLinecap="round" fill="none" strokeWidth="2" d="M331 288q4 -2 11 1m-9 5q3 -2 8 0m-5 17q5 1 9 0"/>
 <ellipse cx="338" cy="294" rx="1.8" ry="1.6" fill="#19272f"/>
 <path d="M313 310Q331 323 343 317Q342 340 313 319Z" fill="#38292a" opacity=".3"/>
 <path fill="url(#cloth)" d="M297 337L317 363L333 338L362 351Q381 370 372 409L361 412L369 521Q329 538 263 518L271 416L247 411Q247 365 263 351Z"/>
 <path fill="none" stroke="#41677b" strokeWidth="3" d="M290 340L318 372L340 341M273 381L275 418M358 385L362 415"/>
 <path fill="url(#skin)" d="M357 409L373 405Q382 421 380 448Q388 475 387 490Q407 504 391 520Q378 520 376 499Q359 464 363 446Z"/>
 <path fill="none" stroke="#3f647b" strokeWidth="2" opacity=".45" d="M294 420q12 30 51 33M302 501l36 -9M358 459l-40 -5M270 478l30 -16M287 387l26 6"/>
 <path fill="none" stroke="#162734" strokeWidth="9" d="M268 472Q314 485 366 475"/>
 {[[287,375],[344,375],[349,430]].map(([x,y])=><g key={x}><circle cx={x} cy={y} r="9" fill="#f6fdff"/><circle cx={x} cy={y} r="4" fill="#007f92"/><path d={'M'+x+' '+y+' Q'+(x-19)+' 454 340 458'} stroke="#efffff" strokeWidth="2.5" fill="none"/></g>)}
 <rect x="326" y="454" width="36" height="50" rx="7" fill="#142735" stroke="#c5e1ee" strokeWidth="3"/>
 <rect x="330" y="461" width="27" height="15" rx="2" fill="#051521"/>
 <path d="M331 470h6l3 -6 4 10 3 -4h9" fill="none" stroke="#43ffb2" strokeWidth="1.7"/>
 <circle cx="344" cy="489" r="4" fill="#26f4bf"/>
 <g className="arm"><path fill="url(#skin)" d="M251 410L272 413Q277 432 274 452Q285 470 284 493L288 505Q306 519 299 526L293 521Q302 539 286 536Q275 534 275 513Q263 480 252 465Q245 453 251 410Z"/><path stroke="#b7e8ff" strokeWidth="8" d="M271 504l17 -6"/></g>
 </g></g>
}

export function Hospital({scene,labels,go,records,tour,begin,origin}:{scene:number,labels:boolean,go:(i:number)=>void,records:Rhythm[],tour:number|null,begin:()=>void,origin:number|null}){
 const [hover,setHover]=useState(0)
 const walker=useRef<SVGGElement>(null)
 const packet=useRef<SVGCircleElement>(null)
 const route=useRef<SVGPathElement>(null)
 const active=scene===0&&tour===null
 const [hidden,hide]=useState(false)
 useEffect(()=>{
  if(scene===0){hide(false);setHover(0);return}
  const timer=setTimeout(()=>hide(true),1150)
  return ()=>clearTimeout(timer)
 },[scene])
 const s=tour===null?-1:Math.min(11,Math.floor(tour/2.26))
 const focus=tour!==null?[1,1,2,2,2,3,4,5,6,6,6,0][s]:active?hover:scene
 const [x,y]=points[focus]
 const k=tour!==null?[2.7,2.2,2.5,2.5,2.5,1.6,2.35,2.15,2.1,2.1,2.1,1][s]:scene>0?(scene===6?9:3.4):1
 const targetX=s>=0&&s<11?(s<6?490:1070):836
 const targetY=s>=0&&s<11?445:470
 const move=k===1?'none':'translate('+(targetX-k*x)/16.72+'%,'+(targetY-k*y)/9.41+'%) scale('+k+')'
 useFrame(t=>{
   if(hidden)return
   const d=-19+24*Math.sin(t*.56)
   if(packet.current&&route.current&&origin!==null){
     if(s===5)route.current.setAttribute('d','M'+(344+d)+' 473 Q603 177 1043 220')
     const u=ease((t-origin)/2.26-s)
     const location=route.current.getPointAtLength(route.current.getTotalLength()*u)
     packet.current.setAttribute('cx',String(location.x))
     packet.current.setAttribute('cy',String(location.y))
   }
   document.getElementById('radioLink')?.setAttribute('d','M'+(344+d)+' 473 Q603 177 976 226')
   walker.current?.setAttribute('transform','translate('+d+' '+(4*Math.sin(t*5))+')')
   for(const i of [1,2]){
    const [a,b,c,f]=points[i]
    const p=document.getElementById('anchor'+i)
    p?.setAttribute('transform','translate('+d+' '+(4*Math.sin(t*5))+')')
    document.getElementById('wire'+i)?.setAttribute('d','M'+(a+d)+' '+(b+4*Math.sin(t*5))+' L'+(a+d-56)+' '+(f+21)+' H'+c)
   }
 })
 return <div className={'hospital'+(active?' active':'')+(tour!==null?' touring':'')} onMouseLeave={()=>setHover(0)}>
  <div className="camera" style={{transform:move,display:hidden?'none':undefined}}>
   <img className="ward" src="/ward.png" alt="Hospital room and central monitoring station"/>
   <svg viewBox="0 0 1672 941" className="map">
    <path d="M405 325V611H966V585H1192V491" stroke="#40d9ff" strokeWidth="3" fill="none"/>
    <path className="flow" d="M405 325V611H966V585H1192V491" stroke="white" strokeWidth="5" fill="none" strokeDasharray="16 155"/>
    <path d="M1042 237V302H966V354 M1024 473H1140" stroke="#35ffb2" strokeWidth="3" strokeDasharray="7 7" className="flow" fill="none"/>
    <path id="radioLink" d="M344 473 Q603 177 976 226" fill="none" stroke="#35ffb2" strokeWidth="2" strokeDasharray="6 9" className="flow"/>
    {[0,1,2,3,4].map(i=><path key={i} className="radioArc" d="M410 331 Q486 356 504 436" fill="none" stroke="#4dffc3" strokeWidth="5" style={{animationDelay:-i*.65+'s'}}/>)}
    <g ref={walker}><Patient/></g>
   </svg>
   {[0,1,2].map(i=><div className={'tinyScreen tiny'+i} key={i}>{[i*2,i*2+1].map(j=><div key={j}><Wave seconds={3.7} bpm={rates[j]} rhythm={records[j]}/><b style={{color:activeVF(records[j])?'red':undefined}}>{activeVF(records[j])?'VF':rates[j]}</b></div>)}</div>)}
   <div className="bedScreen"><Wave seconds={2} bpm={84}/></div>
   {focus>0&&<div className="spot" style={{background:'radial-gradient(circle at '+x/16.72+'% '+y/9.41+'%,transparent 4%,#00091870 23%)'}}/>}
   <svg viewBox="0 0 1672 941" className="map labels">
    {s>=5&&s<=7&&<g>
      <path ref={route} d={s===5?'M344 473 Q603 177 1043 220':s===6?'M1043 220V302H966V424':'M966 424L1010 473H1150'} fill="none" stroke="#ffffb3" strokeWidth="2" strokeDasharray="6 12"/>
      <circle ref={packet} r="8" fill="white" stroke="#ffe382" strokeWidth="3" style={{filter:'drop-shadow(0 0 8px #ffed80)'}}/>
    </g>}
    {points.slice(1).map(([a,b,c,f],idx)=>{
     const i=idx+1, lit=i===focus, w=[0,205,268,242,240,245,340,217,228][i]
     if(!active&&(!lit||s===5||s>=8))return null
     return <g key={i} onKeyDown={e=>{if(e.key==='Enter')go(i)}} className={lit?'lit':''} onMouseEnter={()=>setHover(i)} onMouseLeave={()=>setHover(0)} onClick={()=>go(i)}>
      {labels&&active&&<>
       <path id={'wire'+i} d={'M'+a+' '+b+' L'+(a-35)+' '+(f+21)+' H'+(c+10)} stroke="#9af7ff" strokeWidth="1.5" fill="none"/>
       <g tabIndex={0} aria-label={names[i]} role="button" id={'label'+i}>
       <rect x={c} y={f} width={w} height="44" rx="9" fill="#061420" fillOpacity=".94" stroke={lit?'#49ffbe':'#528190'}/>
       <circle cx={c} cy={f+22} r="4" fill="#57ffbd"/>
       <text x={c+17} y={f+29} fill="#54ffba" fontFamily="IBM Plex Mono" fontSize="19">{pad(i)}</text>
       <text x={c+53} y={f+29} fill="white" fontFamily="Inter Variable" fontWeight="550" fontSize="19">{names[i]}</text>
      </g></>}
      <g id={'anchor'+i}>
       {i===6?<rect x="1115" y="403" width="440" height="110" fill="transparent"/>:i===5?<rect x="908" y="348" width="120" height="225" fill="transparent"/>:i===4?<ellipse cx={a} cy={b} rx="95" ry="46" fill="transparent"/>:<circle cx={a} cy={b} r="43" fill="transparent"/>}
       <circle className="pulse" cx={a} cy={b} r={lit?24:15} fill="#26ffae33" stroke="#51ffd4" strokeWidth="2"/>
       <circle cx={a} cy={b} r={lit?9:5} fill="white" stroke="#30ffaf" strokeWidth="3"/>
      </g>
     </g>
    })}
   </svg>
  </div>
  {active&&<><div className="overviewTitle"><h2>System Overview</h2><small><MousePointer2 size={18}/> Select a component to explore</small></div>
   <button className="primary follow" onClick={begin}><AudioWaveform/>Follow One Heartbeat</button></>}
 </div>
}
export function Journey({origin,report}:{origin:number,report:(t:number)=>void}){
 const t=useTime(30)-origin
 const s=Math.min(11,Math.floor(t/2.26))
 useFrame(time=>report(time-origin))
 const progress=clamp((t-s*2.26)/2.26)
 if(s===11)return <div className="finish"><h2>Continuous cardiac monitoring.</h2>Multiple patients. One central station.</div>
 return <>
 {s<5&&<div className="tourDetail">{s<2?<Torso/>:<Transmitter demo={s-2}/>}</div>}
 <div key={s} className={'journey '+(s>=6?'west':'')}>
  <span className="micro">One heartbeat　/　{pad(s+1)} of 11</span>
  <h2>{stages[s][0]}</h2><p>{stages[s][1]}</p>
  {s===0?<img src="/heart.png" width="200"/>:<div className="tourWave">
    <Wave seconds={s===9?2.1:.83} at={s===9?1.96:.53} mode={s===9?'qrs':s===4?'sample':s===5||s===6?'rf':undefined} gain={s===2?.2:1} grid/>
    <i style={{left:100*ease(progress)+'%'}}/>
    </div>}
  {s===4&&<code>{Math.round(1024+sample(progress*.83-.3,72)*900).toString(2).padStart(12,'0')}</code>}
  {s===10&&<div className="stored" style={{width:progress*100+'%'}}/>}
 </div></>
}
