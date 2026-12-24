import {useLayoutEffect,useRef} from 'react'
import {useFrame,clock,green,red,cyan} from './clock'

export type Event={start:number,end:number}
export type Rhythm={vf?:Event[], early?:number[]}
export const activeVF=(r?:Rhythm,t=clock.time)=>r?.vf?.some(e=>e.start<=t&&t<e.end)??false
const bell=(x:number,w:number)=>Math.exp(-.5*(x/w)**2)
export function beat(x:number,wide=false){
  if(wide) return 1.13*bell(x,.025)-.62*bell(x-.052,.023)-.33*bell(x-.24,.067)
  return .137*bell(x+.176,.027)-.14*bell(x+.024,.007)+1.03*bell(x,.0095)-.28*bell(x-.026,.011)+.29*bell(x-.263,.052)
}
export function sample(t:number,bpm:number,r?:Rhythm){
  if(activeVF(r,t))return (.38+.12*Math.sin(3.8*t))*Math.sin(32*t+1.8*Math.sin(6.2*t))+.17*Math.sin(48.3*t+Math.sin(8*t))+.09*Math.sin(72*t)+.094*Math.sin(14.5*t)
  const rr=60/bpm, n=Math.floor(t/rr)
  let y=.013*Math.sin(2.68*t)
  for(let i=n-1;i<=n+1;i++){
    const early=r?.early?.includes(i)
    const x=t-i*rr+(early?.32*rr:0)
    if(x>-.31 && x<.48)y+=beat(x,early)
  }
  return y
}
export function peaks(from:number,to:number,bpm:number,r?:Rhythm){
  const rr=60/bpm, list=[]
  for(let i=Math.ceil(from/rr);i<=Math.ceil(to/rr);i++){
    const early=r?.early?.includes(i),t=(i-(early?.32:0))*rr
    if(t>=from&&t<=to&&!activeVF(r,t))list.push({t,early})
  }
  return list
}
// Illustrative 8-bit offset representation, with a slowed FSK carrier.
export const encode=(v:number)=>Math.max(0,Math.min(255,Math.round(85+143*v)))
function carrier(t:number){
 const interval=Math.floor(t*10)
 const value=encode(sample(Math.floor(interval/8)*.8,72))
 const bit=value >> (7-(interval&7)) & 1
 return .64*Math.sin(2*Math.PI*(t*10-interval)*(1+bit))
}
function recovered(t:number){
 const step=Math.floor(t*250)
 const a=encode(sample(step/250,72)),b=encode(sample((step+1)/250,72))
 return (a+(b-a)*(t*250-step)-85)/143
}
type Props={bpm?:number,rhythm?:Rhythm,seconds?:number,color?:string,mode?:'qrs'|'rr'|'sample'|'rf'|'paper'|'compare'|'small',gain?:number,grid?:boolean,at?:number,delay?:number,calibrated?:boolean}
export function Wave(props:Props){
 const ref=useRef<HTMLCanvasElement>(null)
 function draw(now:number){
  const canvas=ref.current
  if(!canvas)return
  const ctx=canvas.getContext('2d')!, w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const ratio=Math.min(2,window.devicePixelRatio*1.5)
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  }
  ctx.setTransform(ratio,0,0,ratio,0,0)
  ctx.clearRect(0,0,w,h)
  const {bpm=72,rhythm,seconds=3,mode,grid,gain=1,delay=0,at,calibrated}=props
  const paper=mode==='paper',end=(at??now)-delay, left=end-seconds
  const px=w/seconds,step=px/25,amp=(calibrated?step*10:h*.49)*gain,base=h*(mode==='rf'?.5:.67)
  const color=props.color??(paper?'#24191f':activeVF(rhythm,end)?red:green)
  const path=(x:number,y:number,X:number,Y:number,c:string,width=1)=>{
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()
  }
  if(grid||paper){
   for(let i=0;i<=w/step;i++)path(i*step,0,i*step,h,paper?(i%5?'#efb6bc':'#e5858b'):(i%5?'#123040':'#215164'),.85)
   for(let i=0;i<=h/step;i++)path(0,i*step,w,i*step,paper?(i%5?'#efb6bc':'#e5858b'):(i%5?'#123040':'#215164'),.85)
  }
  if(mode==='qrs'||mode==='rr'){
    const marks=peaks(left,end,bpm,rhythm)
    for(const p of marks){
      const x=(p.t-left)*px,width=px*(p.early?.16:.09)
      ctx.fillStyle=p.early?'#ffbf5038':'#38d9ff24'
      ctx.fillRect(x-width/2,0,width,h)
      ctx.fillStyle=p.early?'#ffc35f':cyan
      const top=base-amp-18
      ctx.beginPath();ctx.moveTo(x-6,top-9);ctx.lineTo(x+6,top-9);ctx.lineTo(x,top);ctx.fill()
      ctx.font='bold 15px monospace';ctx.textAlign='center';ctx.fillText('R',x,top-13)
    }
    if(mode==='rr'){
      const pair=marks.findIndex(p=>p.early)
      const index=pair>0?pair:marks.length-1
      const a=marks[index-1],b=marks[index]
      if(a&&b&&b.t-a.t<=1.5*60/bpm){
        const x=(a.t-left)*px,X=(b.t-left)*px,y=h-27,c=b.early?'#ffc35f':cyan
        path(x,y,x,y-14,c,2);path(X,y,X,y-14,c,2)
        path(x,y,x+(X-x)*Math.min(1,(end-b.t)*6),y,c,2)
        ctx.fillStyle=c;ctx.font='bold 16px monospace'
        ctx.fillText(Math.round((b.t-a.t)*1000)+' ms',(x+X)/2,y-6)
      }
    }
    if(!activeVF(rhythm,end))path(w-3,0,w-3,h,cyan,3)
  }
  const get=(t:number)=>mode==='rf'?carrier(t):mode==='compare'?recovered(t):sample(t,bpm,rhythm)
  ctx.beginPath()
  for(let x=0;x<=w;x+=.75)ctx.lineTo(x,base-amp*get(left+x/px))
  ctx.strokeStyle=color;ctx.lineWidth=paper?1.6:h<60?1.35:2.45;ctx.lineJoin='round';ctx.stroke()
  if(mode==='sample'){
   for(let i=Math.ceil(left*24);i<end*24;i++){
    const t=i/24,x=(t-left)*px,y=base-amp*get(t)
    path(x,base,x,y,cyan);ctx.fillStyle=cyan;ctx.beginPath();ctx.arc(x,y,3.4,0,7);ctx.fill()
   }
  }
  if(at===undefined&&!paper){
   ctx.beginPath();ctx.fillStyle=color;ctx.arc(w-2,base-amp*get(end),h<60?1.7:4,0,7);ctx.fill()
  }
 }
 useFrame(t=>{if(props.at===undefined)draw(t)})
 useLayoutEffect(()=>{draw(clock.time);const ob=new ResizeObserver(()=>draw(clock.time));ob.observe(ref.current!);return ()=>ob.disconnect()},[props])
 return <canvas ref={ref} className="wave" aria-label="Simulated ECG signal"/>
}
