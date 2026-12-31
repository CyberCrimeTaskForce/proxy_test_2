import * as T from 'three'
import {hypercube,contours} from './sculptures'

function halo(){
 const c=document.createElement('canvas');c.width=c.height=256
 const ctx=c.getContext('2d')!,g=ctx.createRadialGradient(128,128,0,128,128,128)
 ;['#ffffff','#fffceb','#ffc177','#ff711c','#ff530099','#ff510037','#ff510000'].forEach((color,i)=>g.addColorStop([0,.022,.049,.1,.21,.43,1][i],color))
 ctx.fillStyle=g;ctx.fillRect(0,0,256,256)
 return new T.CanvasTexture(c)
}
function stars(){
 const pos=[],clr=[]
 let seed=95
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<3300;i++){
  const x=(random()-.5)*18,y=(random()-.4)*8
  pos.push(x,y,random()*3-3)
  const a=random()**4*(.4+.6*random())
  clr.push(a,a*.93,a*.76)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(clr,3))
 return new T.Points(geo,new T.PointsMaterial({size:.011,vertexColors:true,transparent:true,blending:T.AdditiveBlending,opacity:.83}))
}
export function mount(canvas:HTMLCanvasElement,control:{view:number,paused:boolean}){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const camera=new T.PerspectiveCamera(44,1,.1,80)
 camera.position.z=8
 const scene=new T.Scene(),stage=new T.Group(),cube=hypercube(),dust=stars()
 const models=[cube.group,contours(1),contours(2)]
 stage.add(...models);const waves=ripples();scene.add(dust,stage,waves)
 const map=halo()
 function light(x:number,y:number,scale:number,ratio=1){
  const obj=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  obj.position.set(x,y,0)
  obj.scale.set(scale,scale*ratio,1)
  stage.add(obj)
  return obj
 }
 const core=light(0,0,2.9),flare=light(0,0,4.8,.013)
 light(0,0,1,.09).material.rotation=Math.PI/2
 const satellites:T.Sprite[]=[]
 for(let j=0;j<3;j++){
  const radius=2.3+j*.51,angle=[.29,-.19,.32][j]
  const orbit=new T.Group()
  orbit.rotation.set(0,0,angle)
  const path=new T.EllipseCurve(0,0,radius,.45+j*.08,0,Math.PI*2,false,0)
  const geo=new T.BufferGeometry().setFromPoints(path.getPoints(256))
  const line=new T.Line(geo,new T.LineBasicMaterial({color:j===1?0x7fc5c9:0xffb577,opacity:j===2?.18:.45,transparent:true}))
  orbit.add(line)
  const dot=light(0,0,.31)
  orbit.add(dot);satellites.push(dot)
  stage.add(orbit)
 }
 let scroll=0,scale=1,visible=true,time=0,frame=0,last=0,mode=control.view,transition=1
 let x=0,y=0,tx=0,ty=0,drag=0,held=false,prev=0
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio))
  renderer.setSize(w,h,false)
  camera.aspect=w/h
  camera.setViewOffset(w,h,0,h*.167,w,h)
  camera.updateProjectionMatrix()
  scale=Math.min(.83,w/h*1.55)
  draw()
 }
 function draw(){
  const t=time
  stage.scale.setScalar(scale*(1+scroll*1.7))
  stage.position.y=.045*Math.sin(t*.75)-scroll*.55
  waves.rotation.z=.018*Math.sin(t*.27)+x*.05;waves.position.y=.08*Math.sin(t*.4)+y*.18;dust.rotation.z=t*.002
  dust.position.set(x*.06,y*.06,scroll*2)
  cube.project(-.087+.105*Math.sin(t*.42)+drag+.9*scroll+x*.11,-.05+.09*Math.sin(t*.37)+y*.08)
  const model=models[mode]
  models.forEach((m,i)=>m.visible=i===mode)
  model.scale.setScalar(transition)
  model.rotation.set(.42+.075*Math.sin(t*.36)+y*.27,-.49+.12*Math.sin(t*.29)+x*.35,.21+.09*Math.sin(t*.3)+scroll*.9+(mode?t*.14+drag:0)+.9*(1-transition))
  core.material.opacity=.86+.1*Math.sin(t*2)
  flare.material.opacity=.75+.18*Math.cos(t)
  satellites.forEach((dot,j)=>{
   const a=t*.09+[3.4,.55,5.7][j]
   dot.position.set((2.3+j*.51)*Math.cos(a),(.45+j*.08)*Math.sin(a),0)
  })
  renderer.render(scene,camera)
 }
 function tick(now:number){
  frame=requestAnimationFrame(tick)
  if(!visible||document.hidden){last=now;return}
  const dt=Math.min(.05,(now-last)/1000);last=now
  if(control.paused&&mode===control.view&&transition===1)return
  if(control.paused){mode=control.view;transition=1}
  else{
   time+=dt
   x+=(tx-x)*dt*3;y+=(ty-y)*dt*3
   scroll+=(Math.min(1,scrollY/canvas.clientHeight)-scroll)*dt*7
   if(mode!==control.view){
    transition=Math.max(0,transition-dt*4)
    if(!transition)mode=control.view
   }else transition=Math.min(1,transition+dt*2.7)
  }
  draw()
 }
 const observer=new IntersectionObserver(([entry])=>visible=entry.isIntersecting)
 observer.observe(canvas)
 const ro=new ResizeObserver(resize);ro.observe(canvas)
 canvas.onpointermove=e=>{
  tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.4
  if(held){drag+=(e.clientX-prev)*.009;prev=e.clientX; if(control.paused)draw()}
 }
 canvas.onpointerdown=e=>{held=true;prev=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onlostpointercapture=()=>held=false
 canvas.onpointerleave=()=>{tx=ty=0}
 resize()
 canvas.classList.add('ready')
 frame=requestAnimationFrame(tick)
 return ()=>{
  cancelAnimationFrame(frame);ro.disconnect();observer.disconnect()
  canvas.onpointermove=canvas.onpointerdown=canvas.onlostpointercapture=canvas.onpointerleave=null
  scene.traverse(m=>{if(m instanceof T.Mesh||m instanceof T.Line||m instanceof T.Points||m instanceof T.Sprite){m.geometry.dispose();m.material.dispose()}})
  map.dispose();renderer.dispose()
 }
}

// Interleaved contours at the edges of the gravity well.
function ripples(){
 const p=[],c=[]
 for(const side of [-1,1]){
  for(let j=0;j<54;j++){
   const v=j/53
   for(let i=0;i<150;i++)for(let k=0;k<2;k++){
    const u=(i+k)/150,x=.9+u*8
    const y=Math.sin(x*.98-v*1.1)*(.08+u*.89)+(.5-v)*u*2.4-.18+side*.12*x
    p.push(side*x,y,-1+Math.sin(4*v))
    const f=(j%8===0?1.4:.52)*u**1.3*(1-Math.abs(v-.5)*1.85)
    if(side>0)c.push(f,.375*f,.14*f)
    else c.push(.23*f,.86*f,.85*f)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 return new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.26,blending:T.AdditiveBlending,depthWrite:false}))
}
