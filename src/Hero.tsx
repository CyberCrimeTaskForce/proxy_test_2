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
const links = ['About', 'Events', 'Glimpses', 'Pre-events', 'Sponsors']
export function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Proxy CSE home">
      <img width="27" src="/mark.svg" alt="" />
      <img width="96" src="/proxy.svg" alt="PROXY" />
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
const scenes = ['Vortex', 'Möbius', 'Tesseract']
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
    if (element.getContext('webgl2', { alpha: true, antialias: false })) {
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
        <div className="sky">
          <div
            className="poster"
            style={{ backgroundImage: 'url(/scene-' + view + '.webp)' }}
          />
          <canvas ref={canvas} aria-hidden="true" />
        </div>
        <div className="intro">
          <h1
            aria-label="PROXY 3.0"
            onPointerMove={(e) => {
              const box = e.currentTarget.getBoundingClientRect()
              e.currentTarget.style.setProperty(
                '--spot',
                ((e.clientX - box.left) / box.width) * 100 + '%',
              )
            }}
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <span style={{ animationDelay: i * 0.08 + 's' }} key={i}>
                <img src="/logotype.svg" alt="" />
              </span>
            ))}
          </h1>
          <button
            className="edition"
            title="Open a hidden timeline"
            aria-label="3.0 — Open a hidden timeline"
            aria-haspopup="dialog"
            onClick={() => openSecret(true)}
          >
            3.0
          </button>
          <p className="mono date">
            21 — 24 JAN 2027 <i /> GEC THRISSUR
          </p>
          <a href="#events" className="button primary">
            Explore Events <Arrow angle={-45} />
          </a>
        </div>
        <div className="hero-base mono">
          <a className="scroll" href="#about">
            <Arrow angle={90} /> Scroll to explore
          </a>
          <div className="views">
            <span aria-live="polite">
              <b>0{view + 1}</b> / {scenes[view]}
            </span>
            <button
              className="round"
              aria-label="Previous dimension"
              onClick={() => setView((view + 2) % 3)}
            >
              <Arrow angle={180} />
            </button>
            <button
              className="round"
              aria-label="Next dimension"
              onClick={() => setView((view + 1) % 3)}
            >
              <Arrow />
            </button>
          </div>
        </div>
        <button
          hidden={!live}
          className="play"
          aria-label={paused ? 'Play animation' : 'Pause animation'}
          title={paused ? 'Play animation' : 'Pause animation'}
          onClick={() => pause(!paused)}
        >
          {paused ? '▶' : 'Ⅱ'}
        </button>
      </section>
      {secret && <Timeline close={() => openSecret(false)} />}
    </>
  )
}
