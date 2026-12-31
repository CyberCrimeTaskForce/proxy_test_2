import { Projection } from './Projection'
import React, { useState, useRef } from 'react'
import { Arrow, Brand } from './Hero'
import {
  days,
  email,
  locationLink,
  milestones,
  photos,
  social,
  sponsors,
} from './content'

export function About() {
  const [day, setDay] = useState(0)
  return (
    <section id="about" className="block">
      <p className="mono tag">About PROXY</p>
      <h2>
        Four days.
        <br />
        One more dimension.
      </h2>
      <div className="about-body">
        <p className="lead">
          PROXY is the national technical festival of the Department of Computer
          Science and Engineering at Government Engineering College, Thrissur.
          This January, teams take on a 36-hour series spanning code, autonomous
          bots and AI.
        </p>
        <Projection />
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
      <div className="schedule">
        <h3>Festival timeline</h3>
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
          <p>{days[day][2]}</p>
        </div>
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
  const start = useRef(0)
  const [id, title] = photos[index]
  function move(n: number) {
    set((i) => (i + n + photos.length) % photos.length)
  }
  return (
    <section className="block gallery" id="glimpses">
      <div>
        <p className="mono tag">Previous editions / Archive</p>
        <h2>Glimpses</h2>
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
              stroke="#ccc"
              strokeWidth=".17"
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
        </div>
      </div>
      <figure
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - start.current
          if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1)
        }}
      >
        <img
          loading="lazy"
          key={id}
          src={'/photos/' + id + '.webp'}
          alt={title}
        />
        <figcaption>
          <span aria-live="polite">
            <span className="mono">0{index + 1} / 07</span>
            {title}
          </span>
          <button
            className="round"
            aria-label="Previous photo"
            onClick={() => move(-1)}
          >
            <Arrow angle={180} />
          </button>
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
export function Milestones() {
  return (
    <section className="block milestones">
      <h3>Road to PROXY</h3>
      <div>
        {milestones.map(([date, name]) => (
          <div className="milestone" key={date}>
            <span className="mono">{date}</span>
            {name}
          </div>
        ))}
        <a className="button" href={social}>
          Follow updates <Arrow angle={-45} />
        </a>
      </div>
    </section>
  )
}
export function Sponsors() {
  return (
    <section className="block partners" id="sponsors">
      <div className="section-head">
        <h2>Past sponsors</h2>
        <a
          className="button"
          href={'mailto:' + email + '?subject=PROXY%203.0%20partnership'}
        >
          Become a sponsor <Arrow angle={-45} />
        </a>
      </div>
      <div className="logos">
        {sponsors.map(([id, name]) => (
          <img
            key={id}
            src={'/partners/' + id + '.webp'}
            alt={name}
            loading="lazy"
          />
        ))}
      </div>
    </section>
  )
}
export function Footer() {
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
      <img alt="" src="/logotype.svg" />
      <div className="ending">
        <Brand />
        <span className="mono">© 2027 PROXY CSE</span>
      </div>
    </footer>
  )
}
