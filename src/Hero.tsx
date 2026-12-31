import { Timeline } from './Timeline'
import React, { useEffect, useRef, useState } from 'react'

export function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      style={{ transform: 'rotate(' + angle + 'deg)' }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  )
}
const links = ['Events', 'Glimpses', 'Pre-events', 'About', 'Sponsors']
export function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Proxy CSE home">
      <img width="27" src="/mark.svg" alt="" />
      <img width="96" src="/logotype.svg" alt="PROXY" />
      <span>CSE</span>
    </a>
  )
}
function Header() {
  const [open, toggle] = useState(false)
  const [active, setActive] = useState('')
  const [sticky, stick] = useState(false)
  useEffect(() => {
    const sections = links.map((link) =>
      document.getElementById(link.toLowerCase())!,
    )
    const scroll = () => {
      stick(scrollY > 40)
      const current = sections.find((section) => {
        const box = section.getBoundingClientRect()
        return box.top <= innerHeight * 0.35 && box.bottom > innerHeight * 0.35
      })
      setActive(current?.id ?? '')
    }
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggle(false)
    }
    scroll()
    window.addEventListener('scroll', scroll)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('keydown', close)
    }
  }, [])
  return (
    <header
      className={(sticky ? 'sticky ' : '') + (open ? 'open' : '')}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) toggle(false)
      }}
    >
      <Brand />
      <nav id="navigation">
        {links.map((name) => (
          <a
            key={name}
            aria-current={
              active === name.toLowerCase() ? 'location' : undefined
            }
            href={'#' + name.toLowerCase()}
          >
            {name}
          </a>
        ))}
      </nav>
      <a className="contact button" href="#contact">
        Contact Us <Arrow angle={-45} />
      </a>
      <button
        aria-controls="navigation"
        aria-expanded={open}
        aria-label={open ? 'Close menu' : 'Open menu'}
        className="menu"
        onClick={() => toggle(!open)}
      >
        <i />
        <i />
      </button>
    </header>
  )
}
const scenes = ['Trefoil', 'Möbius', 'Tesseract']
export function Hero() {
  const [live, setLive] = useState(false)
  const [secret, openSecret] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [view, setView] = useState(0)
  const control = useRef({ view: 0, paused: false })
  const [paused, pause] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  control.current.view = view
  control.current.paused = paused || secret
  useEffect(() => {
    let destroy: (() => void) | undefined
    let disposed = false
    const element = canvas.current!
    if (element.getContext('webgl2', { alpha: true, antialias: true })) {
      import('./scene')
        .then(({ mount }) => {
          if (!disposed) {
            destroy = mount(element, control.current)
            setLive(true)
          }
        })
        .catch(() => (element.hidden = true))
    }
    return () => {
      disposed = true
      destroy?.()
    }
  }, [])
  return (
    <>
      <Header />
      <section id="home" className="hero">
        <div className="terrain"/>
        <div className="stars"/>
        <div className={'sky'+(live?' live':'')}>
          <svg className="orbit" viewBox="0 0 800 800" aria-hidden="true">
            <g fill="none" stroke="currentColor">
              <ellipse cx="400" cy="400" rx="390" ry="219" transform="rotate(-32 400 400)" opacity=".42" strokeWidth=".7"/>
              <circle cx="400" cy="400" r="346" strokeDasharray="1 8" opacity=".5"/>
              <ellipse cx="400" cy="400" rx="436" ry="128" transform="rotate(22 400 400)" opacity=".3" strokeWidth=".7"/>
            </g>
            {[[105,512],[712,168],[156,246],[600,573],[386,54]].map(([x,y],i)=>
              <g key={i} transform={'translate('+x+' '+y+')'}>
                <circle r={i%2?3:2} fill="#ffe384"/>
                {i%2===1&& <circle r="8" stroke="#ffe384" strokeWidth=".7" fill="none"/>}
              </g>
            )}
          </svg>
          <div className="poster" style={{backgroundImage:'url(/form-'+view+'.webp)'}}/>
          <canvas ref={canvas} aria-hidden="true"/>
        </div>
        <div className="intro">
          <p className="mono eyebrow">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 0v24M0 12h24M3.5 3.5l17 17m0-17-17 17"/>
            </svg>
            National Tech Fest
          </p>
          <div className="title">
            <h1 aria-label="PROXY 3.0" onPointerMove={e=>{
              const box=e.currentTarget.getBoundingClientRect()
              e.currentTarget.style.setProperty('--spot',(e.clientX-box.left)/box.width*100+'%')
            }}>
              <img src="/logotype.svg" alt="PROXY"/>
            </h1>
            <button className="edition" title="Open a hidden timeline" aria-label="3.0 — Open a hidden timeline" aria-haspopup="dialog" onClick={()=>openSecret(true)}>3.0</button>
          </div>
          <p className="mono date">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 11h18"/></svg>
            21 – 24 Jan 2027 <i />
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/></svg>
            GEC Thrissur
          </p>
          <a href="#events" className="button primary">Explore Events <Arrow angle={-45}/></a>
        </div>
        <div className="hero-base mono">
          <a className="scroll" href="#events" aria-label="Scroll to events"><Arrow angle={90}/> Scroll to explore</a>
          <div className="views">
            <span aria-live="polite"><b>0{view+1}</b> <i/> {scenes[view]}</span>
            <button className="round" aria-label="Previous dimension" onClick={()=>setView((view+2)%3)}><Arrow angle={180}/></button>
            <button className="round" aria-label="Next dimension" onClick={()=>setView((view+1)%3)}><Arrow/></button>
            <button hidden={!live} className="play round" aria-label={paused?'Play animation':'Pause animation'} title={paused?'Play animation':'Pause animation'} onClick={()=>pause(!paused)}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={paused?'M4 2L14 8L4 14Z':'M4 2H7V14H4ZM10 2H13V14H10Z'}/></svg>
            </button>
          </div>
        </div>
      </section>
      {secret && <Timeline close={()=>openSecret(false)}/>}
    </>
  )
}
