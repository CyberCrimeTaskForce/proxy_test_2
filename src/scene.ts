import * as T from 'three'
import { sculpture } from './sculptures'

export function mount(canvas: HTMLCanvasElement, control: {view:number;paused:boolean}) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  const camera=new T.PerspectiveCamera(40,1,.1,20)
  camera.position.z=4.1
  const scene=new T.Scene()
  const {group,uniforms,update,dispose}=sculpture()
  scene.add(group)
  let view=control.view, visible=true, last=0, time=0, scroll=0, drag=0, held=false, previous=0, energy=0, angle=0, transition=1
  const pointer=new T.Vector2(.5,.5)
  uniforms.cursor.value.copy(pointer)
  function render() {
    const {x,y}=uniforms.cursor.value
    const cube=view===2
    group.rotation.set(
      (cube?.38:-.16)+(y-.5)*.52+Math.sin(time*.38)*.13,
      (cube?.47:.1)+(x-.5)*.66+Math.sin(time*.27)*.18+angle,
      (cube?-.27:.34)+Math.sin(time*.23)*.25+scroll*.76+(1-transition)*1.4,
    )
    group.scale.setScalar((1+scroll*1.1)*(.04+.96*transition))
    update(view,time,angle+scroll*1.5)
    renderer.render(scene,camera)
  }
  function resize(){
    const size=Math.min(1500,Math.round(canvas.clientWidth*Math.min(1.6,devicePixelRatio)))
    renderer.setSize(size,size,false)
    uniforms.resolution.value.set(size,size)
    render()
  }
  function tick(now:number) {
    if (!visible || document.hidden) return
    const dt=Math.min(.05,(now-last)/1000)
    last=now
    if(control.paused){
      if(view===control.view && transition===1 && !uniforms.heat.value) return
      view=control.view
      transition=1
      uniforms.heat.value=0
    }else{
      time+=dt
      if(view!==control.view) {
        transition=Math.max(0,transition-dt*4.8)
        if(!transition)view=control.view
      } else transition=Math.min(1,transition+dt*3.4)
      scroll+=(Math.min(1,scrollY/innerHeight)-scroll)*dt*6
      angle+=(drag-angle)*dt*6
      uniforms.cursor.value.lerp(pointer,dt*5)
      uniforms.heat.value+=(energy-uniforms.heat.value)*dt*6
    }
    render()
  }
  const observer=new IntersectionObserver(([entry])=>visible=entry.isIntersecting)
  observer.observe(canvas)
  const ro=new ResizeObserver(resize)
  ro.observe(canvas)
  function move(e:PointerEvent){
    const bounds=canvas.getBoundingClientRect()
    const x=(e.clientX-bounds.left)/bounds.width, y=1-(e.clientY-bounds.top)/bounds.height
    pointer.set(T.MathUtils.clamp(x,-.2,1.2),T.MathUtils.clamp(y,0,1))
    energy=Math.hypot(x-.5,y-.5)<.41?1:0
    if(held){
      drag+=(e.clientX-previous)*.009
      previous=e.clientX
    }
  }
  window.addEventListener('pointermove',move)
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    held=true
    previous=e.clientX
    move(e)
  }
  canvas.onlostpointercapture=()=>held=false
  canvas.onpointerleave=()=>energy=0
  resize()
  renderer.setAnimationLoop(tick)
  return ()=>{
    renderer.setAnimationLoop(null)
    ro.disconnect()
    observer.disconnect()
    window.removeEventListener('pointermove',move)
    canvas.onpointerdown=canvas.onpointerleave=canvas.onlostpointercapture=null
    dispose()
    renderer.dispose()
  }
}
