import { useComic } from './Timeline'
import { Projection } from './Projection'
import React, { useState, useRef } from 'react'
import { Arrow, Brand } from './Hero'
import { days, email, locationLink, photos, social, sponsors } from './content'

export function About({ paused }: { paused: boolean }) {
  const { reveal } = useComic()
  return (
    <section id="about" className="block">
      <div className="about-body">
        <div>
          <h2>
            About
            <br />
            PROXY
          </h2>
          <p className="lead">
            PROXY is the national tech fest of the Department of Computer
            Science and Engineering at Government Engineering College, Thrissur.
          </p>
          <p className="lead">
            Imagine a sphere passing through a flat world. Its inhabitants see a
            circle grow, shrink and vanish. What would we see if something
            passed through our world from a fourth dimension?
          </p>
        </div>
        <button
          className="hypercube"
          aria-label="Inspect the hypercube"
          aria-haspopup="dialog"
          onClick={() => reveal(4)}
        >
          <Projection paused={paused} />
        </button>
      </div>
      <div className="stats">
        {[
          ['1,500+', 'Registrations'],
          ['530+', 'Teams'],
          ['375+', 'Colleges'],
        ].map(([value, label]) => (
          <div key={label}>
            {value}
            <span className="mono">{label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
export function Schedule() {
  const [day, setDay] = useState(0)
  return (
    <section className="block schedule" id="timeline">
      <h2>Timeline</h2>
      <div className="dates">
        {days.map(([date], i) => (
          <button
            key={date}
            aria-pressed={day === i}
            onClick={() => setDay(i)}
            className="mono"
          >
            {date} Jan
          </button>
        ))}
      </div>
      <div key={day} aria-live="polite" className="schedule-detail">
        <span>{days[day][1]}</span>
      </div>
    </section>
  )
}

const points = [
  [5, 64],
  [19, 40],
  [34, 52],
  [48, 14],
  [63, 41],
  [77, 24],
  [94, 60],
]
export function Glimpses() {
  const [index, set] = useState(0)
  const { reveal } = useComic()
  const start = useRef(0)
  function move(n: number) {
    set((i) => (i + n + photos.length) % photos.length)
  }
  return (
    <section className="block gallery" id="glimpses">
      <div className="section-head">
        <div>
          <p className="tag mono">Moments from PROXY 2.0</p>
          <h2>Glimpses</h2>
        </div>
        <div
          className="constellation"
          role="group"
          aria-label="Select an archive photo"
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polyline
              points={points.map((p) => p.join(',')).join(' ')}
              fill="none"
              stroke="currentColor"
              vectorEffect="non-scaling-stroke"
              opacity=".5"
            />
          </svg>
          {points.map(([x, y], i) => (
            <button
              key={i}
              style={{ left: x + '%', top: y + '%' }}
              aria-label={photos[i][1]}
              aria-pressed={i === index}
              onClick={() => set(i)}
            />
          ))}
          <button
            className="stray"
            aria-label="Inspect the stray star"
            aria-haspopup="dialog"
            onClick={() => reveal(2)}
          >
            ✦
          </button>
        </div>
      </div>
      <figure
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - start.current
          if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1)
        }}
      >
        <div className="reel">
          {photos.map(([id, title], i) => {
            const middle = Math.floor(photos.length / 2)
            const offset =
              ((i - index + middle + photos.length) % photos.length) - middle
            return (
              <button
                className="frame"
                key={id}
                data-offset={offset}
                style={{ '--offset': offset } as React.CSSProperties}
                aria-label={'Show ' + title}
                disabled={offset === 0 || Math.abs(offset) > 1}
                onClick={() => set(i)}
              >
                <img
                  loading="lazy"
                  src={'/photos/' + id + '.webp'}
                  alt={title}
                />
              </button>
            )
          })}
        </div>
        <figcaption>
          <button
            className="round"
            aria-label="Previous photo"
            onClick={() => move(-1)}
          >
            <Arrow angle={180} />
          </button>
          <span aria-live="polite">
            <span className="mono">
              0{index + 1} / 0{photos.length}
            </span>
            {photos[index][1]}
          </span>
          <button
            className="round"
            aria-label="Next photo"
            onClick={() => move(1)}
          >
            <Arrow />
          </button>
        </figcaption>
      </figure>
    </section>
  )
}
export function Sponsors() {
  return (
    <section className="block partners" id="sponsors">
      <div className="section-head">
        <div>
          <p className="tag mono">Previous editions</p>
          <h2>Sponsors</h2>
        </div>
        <a
          className="button"
          href={'mailto:' + email + '?subject=PROXY%203.0%20partnership'}
        >
          Become a sponsor <Arrow angle={-45} />
        </a>
      </div>
      <div className="logos">
        {sponsors.map(([id, name]) => (
          <div className="partner" key={id}>
            <svg aria-hidden="true" viewBox="0 0 240 240">
              {Array.from({ length: 10 }, (_, i) => (
                <rect
                  key={i}
                  x="39"
                  y="39"
                  width="162"
                  height="162"
                  transform={'rotate(' + i * 9 + ' 120 120)'}
                />
              ))}
            </svg>
            <img src={'/partners/' + id + '.webp'} alt={name} loading="lazy" />
          </div>
        ))}
      </div>
    </section>
  )
}
export function Footer() {
  const { reveal } = useComic()
  return (
    <footer id="contact" className="block">
      <p className="mono tag">Contact us</p>
      <a className="mail" href={'mailto:' + email}>
        {email} <Arrow angle={-45} />
      </a>
      <div className="details">
        <a href={locationLink}>
          Department of CSE
          <br />
          Government Engineering College
          <br />
          Thrissur, Kerala ↗
        </a>
        <div>
          <a href="tel:+918089434277">+91 80894 34277</a>
          <a href="tel:+919778031653">+91 97780 31653</a>
        </div>
        <div>
          <a href={social}>Instagram ↗</a>
          <a href="https://www.linkedin.com/company/proxy-cse-gect/">
            LinkedIn ↗
          </a>
        </div>
        <a className="round" aria-label="Back to top" href="#home">
          <Arrow angle={-90} />
        </a>
      </div>
      <button
        className="last-word"
        aria-label="Inspect the final PROXY"
        aria-haspopup="dialog"
        onClick={() => reveal(5)}
      >
        <img alt="" src="/proxy.svg" />
      </button>
      <div className="ending">
        <Brand />
        <span className="mono">© 2027 PROXY CSE</span>
      </div>
    </footer>
  )
}
