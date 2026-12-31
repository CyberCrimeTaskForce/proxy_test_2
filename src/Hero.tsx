import React,{useEffect,useRef,useState} from 'react'

export function Arrow({angle=0}:{angle?:number}){
 return <svg width="20" height="20" viewBox="0 0 24 24" style={{transform:'rotate('+angle+'deg)'}} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>
}
const links=['About','Events','Glimpses','Pre-events','Sponsors']
export function Brand(){
 return <a className="brand" href="#home" aria-label="Proxy CSE home"><img width="27" src="/mark.svg" alt=""/><img width="96" src="/proxy.svg" alt="PROXY"/><span>CSE</span></a>
}
function Header(){
 const [open,toggle]=useState(false)
 const [sticky,stick]=useState(false)
 useEffect(()=>{
  const scroll=()=>stick(scrollY>40)
  const close=(e:KeyboardEvent)=>{if(e.key==='Escape')toggle(false)}
  scroll()
  window.addEventListener('scroll',scroll)
  window.addEventListener('keydown',close)
  return ()=>{window.removeEventListener('scroll',scroll); window.removeEventListener('keydown',close)}
 },[])
 return <header className={(sticky?'sticky ':'')+(open?'open':'')} onClick={e=>{if((e.target as Element).closest('a'))toggle(false)}}>
   <Brand/>
   <nav id="navigation">{links.map(name=><a key={name} href={'#'+name.toLowerCase()}>{name}</a>)}</nav>
   <a className="contact button" href="#contact">Contact Us <Arrow angle={-45}/></a>
   <button aria-controls="navigation" aria-expanded={open} aria-label={open?'Close menu':'Open menu'} className="menu" onClick={()=>toggle(!open)}><i/><i/></button>
 </header>
}
const scenes=['Tesseract','Singularity','Continuum']
export function Hero(){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [view,setView]=useState(0)
 const control=useRef({view:0,paused:false})
 const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 control.current.view=view
 control.current.paused=paused
 useEffect(()=>{
   let destroy:(()=>void)|undefined
   let disposed=false
   const element=canvas.current!
   if(element.getContext('webgl2',{alpha:true,antialias:true})){
    import('./scene').then(({mount})=>{if(!disposed)destroy=mount(element,control.current)}).catch(()=>element.hidden=true)
   }
   return ()=>{disposed=true;destroy?.()}
 },[])
 return <><Header/><section id="home" className="hero">
  <div className="sky"><div className="land"/><div className="haze"/><div className="poster" style={{backgroundImage:'url(/scene-'+view+'.webp)'}}/><canvas ref={canvas} aria-hidden="true"/></div>
  <div className="intro">
    <h1><img src="/proxy.svg" alt="PROXY"/><sup>3.0</sup></h1>
    <p className="mono date">21 — 24 JAN 2027 <i/> GEC THRISSUR</p>
    <a href="#events" className="button primary">Explore Events <Arrow angle={-45}/></a>
  </div>
  <div className="hero-base mono">
    <a className="scroll" href="#about"><Arrow angle={90}/> Scroll to explore</a>
    <div className="views">
     <span aria-live="polite"><b>0{view+1}</b> / {scenes[view]}</span>
     <button className="round" aria-label="Previous dimension" onClick={()=>setView((view+2)%3)}><Arrow angle={180}/></button>
     <button className="round" aria-label="Next dimension" onClick={()=>setView((view+1)%3)}><Arrow/></button>
    </div>
  </div>
  <button className="play" aria-label={paused?'Play animation':'Pause animation'} title={paused?'Play animation':'Pause animation'} onClick={()=>pause(!paused)}>{paused?'▶':'Ⅱ'}</button>
 </section></>
}
