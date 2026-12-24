import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ease} from './clock'

export function device(canvas:HTMLCanvasElement){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setSize(1720,1080,false)
 renderer.outputColorSpace=T.SRGBColorSpace
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-430,430,270,-270,1,2500)
 camera.position.z=1200
 const model=new T.Group()
 scene.add(model,new T.HemisphereLight(0xdaffff,0x6275a1,2.1))
 const key=new T.DirectionalLight(0xffffff,2.2),rim=new T.DirectionalLight(0x42ddff,1.35)
 key.position.set(80,400,300);rim.position.set(-340,70,-180)
 scene.add(key,rim)
 const sub=(p:T.Group)=>{const g=new T.Group();p.add(g);return g}
 const back=sub(model),face=sub(model),board=sub(model)
 const mats=new Map<number,T.MeshStandardMaterial>(),geos=new Map<string,T.BufferGeometry>()
 function part(p:T.Group,x:number,y:number,z:number,w:number,h:number,d:number,c:number,r=0){
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.43,metalness:.32}))
  const id=[w,h,d,r].join()
  if(!geos.has(id))geos.set(id,r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d))
  const m=new T.Mesh(geos.get(id),mats.get(c))
  m.position.set(x,y,z);p.add(m);return m
 }
 const white=0xd4e3ed,navy=0x112338,gold=0xe6b660,metal=0x97b7cb
 part(back,0,0,0,211,332,40,metal,18)
 part(back,0,0,18,203,323,13,navy,6)
 part(back,0,-46,26,147,174,20,0x455869,8)
 for(let i=0;i<2;i++)part(back,0,-51+i*70,38,125,52,8,0x718fa8,4)
 part(board,0,0,0,187,306,9,0x076254,4)
 for(const a of [-1,1])for(const b of [-1,1])part(board,a*82,b*142,6,11,11,4,gold,2)
 for(let i=0;i<23;i++){
  const x=-71+i*6,y=-135+(i*37)%236
  part(board,x,y+18,5,1.2,91,.9,0x4dafa2)
  part(board,x+7,y-28,5,15,1.3,.9,0x4dafa2)
  part(board,x+14,y-27,6,4,4,2,gold)
 }
 for(let i=0;i<16;i++)for(const a of [-1,1]){
  const x=a*70,y=-119+i*16
  part(board,x,y,7,24,8,4,metal)
  part(board,x,y,10,15,8,6,i%4?navy:gold)
 }
 const chips=[125,48,-35,-116].map((y,i)=>{
  const g=sub(board)
  g.position.y=y
  const w=i===0?116:i===3?94:62
  const m=part(g,0,0,0,w,54,15,navy,4)
  m.material=m.material.clone()
  if(i===0){
   for(const x of [-40,0,40]){
    part(g,x,22,2,23,44,23,metal,5)
    part(g,x,25,14,14,15,3,gold)
   }
  }else if(i===3){
   for(let k=0;k<6;k++){
    part(g,-36+k*14,0,9,5,34,2,gold)
    part(g,-29+k*14,k%2?-15:15,9,15,4,2,gold)
   }
  }else{
   for(const a of [-1,1])for(let j=-4;j<=4;j++){
    part(g,j*6,a*30,0,3,8,4,gold)
    part(g,a*35,j*5,0,9,3,5,gold)
   }
   part(g,-21,15,8,6,6,1,metal,1)
   for(let j=0;j<=i;j++)part(g,0,j*6-6,8,26,2,1,metal)
  }
  return {g,m}
 })
 part(face,0,0,0,211,332,41,white,19)
 const seal=part(face,0,0,-39,204,325,48,navy,9)
 part(face,0,0,20,191,311,9,0x284258,4)
 part(face,0,64,26,161,100,6,0x031421,3)
 for(let i=0;i<7;i++)part(face,0,-92+i*8,25,110,3,3,0x081522)
 part(face,0,-12,29,42,42,9,metal,4)
 part(face,0,-12,34,30,30,4,0x163141,2)
 part(face,0,-12,37,12,12,2,0x2dffc3)
 const a=[[-70,63],[-47,63],[-40,70],[-32,63],[-22,63],[-18,56],[-12,98],[-6,41],[1,63],[19,63],[26,75],[34,75],[41,63],[70,63]]
 for(let i=1;i<a.length;i++){
   const [x,y]=a[i-1],dx=a[i][0]-x,dy=a[i][1]-y
   part(face,x+dx/2,y+dy/2,30,Math.hypot(dx,dy),3,1,0x37ff90).rotation.z=Math.atan2(dy,dx)
 }
 let open=0,last=-1
 return {
 draw(t:number,explode:boolean,highlight:number){
  open=Math.max(0,Math.min(1,open+(explode?1:-1)*(last<0?0:t-last)*.9))
  last=t
  const e=ease(open)
  model.rotation.set(-.23-.1*e,.35+.51*e+.09*Math.sin(.92*t),-.08)
  back.position.z=-44-222*e
  face.position.z=43+252*e
  seal.scale.z=1-.95*e
  seal.position.z=-16-23*(1-e)
  chips.forEach(({g,m},i)=>{
   g.position.z=14+e*56
   m.material.emissive.set(i===highlight?0x00ac7a:0x000000)
  })
  renderer.render(scene,camera)
  return chips.map(({g})=>{
    const v=g.getWorldPosition(new T.Vector3()).project(camera)
    return [430+430*v.x,270-270*v.y]
  })
 },
 dispose(){
  mats.forEach(m=>m.dispose());geos.forEach(g=>g.dispose());chips.forEach(c=>c.m.material.dispose())
  renderer.dispose()
 }}
}
