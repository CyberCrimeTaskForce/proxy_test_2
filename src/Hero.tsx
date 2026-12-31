import React, { useEffect, useRef, useState } from 'react'
import { useComic } from './Timeline'
import { locationLink } from './content'

export function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      style={{ transform: 'rotate(' + angle + 'deg)' }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M2 12h19m-8-8 8 8-8 8" />
    </svg>
  )
}

export function Brand() {
  return (
    <a className="brand" href="#home" aria-label="PROXY CSE home">
      <img width="26" src="/mark.svg" alt="" />
      <img width="102" src="/proxy.svg" alt="PROXY" />
      <span>CSE</span>
    </a>
  )
}

const links = ['Home', 'About', 'Events', 'Glimpses', 'Pre-events', 'Sponsors']
function Header() {
  const [open, toggle] = useState(false)
  const [active, setActive] = useState('home')
  const [sticky, stick] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(
        '#home, main > section[id], #contact',
      ),
    )
    function scroll() {
      stick(scrollY > 35)
      const current = sections
        .filter((el) => el.getBoundingClientRect().top < innerHeight * 0.38)
        .pop()
      setActive(current?.id ?? 'home')
    }
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) {
        toggle(false)
        menu.current?.focus()
      }
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('keydown', close)
    }
  }, [open])
  return (
    <header
      className={(sticky ? 'sticky ' : '') + (open ? 'open' : '')}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false)
      }}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) toggle(false)
      }}
    >
      <Brand />
      <button
        ref={menu}
        aria-controls="navigation"
        aria-expanded={open}
        aria-label={open ? 'Close menu' : 'Open menu'}
        className="menu"
        onClick={() => toggle(!open)}
      >
        <i />
        <i />
      </button>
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
        Contact us <Arrow angle={-45} />
      </a>
    </header>
  )
}

const worlds = [
  ['fold', 'The Fold'],
  ['loop', 'Infinity'],
  ['strata', 'Strata'],
]
export function Hero({
  paused,
  pause,
}: {
  paused: boolean
  pause: (value: boolean) => void
}) {
  const { reveal } = useComic()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [view, setView] = useState(0)
  const control = useRef({ view: 0, paused })
  control.current.view = view
  control.current.paused = paused
  useEffect(() => {
    let destroy: (() => void) | undefined
    let disposed = false
    const element = canvas.current!
    if (element.getContext('webgl2', { alpha: true, antialias: true })) {
      import('./scene')
        .then(({ mount }) => {
          if (!disposed) destroy = mount(element, control.current)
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
      <div className="terrain" aria-hidden="true">
        <div className="range" />
        <div className="sands" />
        <div className="infinity" />
        <div className="strata" />
        <div className="vista" data-view={view}>
          <div className="landscape">
            <img
              className="dunes"
              src="/worlds/dunes.webp"
              alt=""
              fetchPriority="high"
            />
            {worlds.map(([image], i) => (
              <img
                src={'/worlds/' + image + '.webp'}
                alt=""
                className={'poster' + (i === view ? ' visible' : '')}
                fetchPriority={i === 0 ? 'high' : 'low'}
                key={image}
              />
            ))}
          </div>
          <canvas ref={canvas} />
        </div>
      </div>
      <section id="home" className="hero" aria-label="PROXY 3.0">
        <div className="intro">
          <p className="overline">
            <i />
            National level tech fest
          </p>
          <div className="title">
            <h1 aria-label="PROXY 3.0">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i}>
                  <img src="/proxy.svg" alt="" />
                </span>
              ))}
            </h1>
            <button
              className="edition"
              title="Read the lost issue"
              aria-label="3.0 — Read the lost issue"
              aria-haspopup="dialog"
              onClick={() => reveal(0)}
            >
              3.0
            </button>
          </div>
          <div className="metadata">
            <a href="#timeline">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="5" width="18" height="16" rx="3" />
                <path d="M3 10h18M8 3v4m8-4v4M7 14h2m2 0h2m2 0h2M7 17h2m2 0h2" />
              </svg>
              21 – 24 Jan 2027
            </a>
            <i />
            <a href={locationLink} target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0Z" />
                <circle cx="12" cy="10" r="2.8" />
              </svg>
              GEC Thrissur
            </a>
          </div>
          <a href="#events" className="button primary">
            Explore Events <Arrow angle={-45} />
          </a>
        </div>
        <div className="hero-base mono">
          <button
            className="play"
            aria-label={paused ? 'Play animation' : 'Pause animation'}
            aria-pressed={!paused}
            onClick={() => pause(!paused)}
          >
            <span className="bars">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <i key={i} />
              ))}
            </span>
            Motion {paused ? 'off' : 'on'}
          </button>
          <a className="scroll" href="#about">
            Scroll to explore
            <span />
          </a>
          <div className="views">
            <div className="meter" aria-live="polite" aria-atomic="true">
              <span className="sr">{worlds[view][1]}, dimension </span>
              <b>0{view + 1}</b>
              <i>
                <span
                  style={{ transform: 'translateX(' + view * 100 + '%)' }}
                />
              </i>
              03
            </div>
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
      </section>
    </>
  )
}
