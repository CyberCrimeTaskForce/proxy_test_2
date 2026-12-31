import React, { useState, useRef, useEffect } from 'react'
import { Art } from './Art'
import { useComic } from './Timeline'
import { events } from './content'

function EventField({
  id,
  warm,
  pre,
  paused,
}: {
  id: number
  warm: boolean
  pre: boolean
  paused: boolean
}) {
  const { reveal } = useComic()
  const canvas = useRef<HTMLCanvasElement>(null)
  const control = useRef({ id, warm, paused })
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const el = canvas.current!
    let dispose: (() => void) | undefined
    let cancelled = false
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        if (!el.getContext('webgl2', { alpha: true, antialias: !pre })) return
        const load = pre
          ? import('./fields').then((module) => module.mountField)
          : import('./artifacts').then((module) => module.mountArtifacts)
        load
          .then((mountField) => {
            if (cancelled) return
            dispose = mountField(el, control.current)
            setReady(true)
          })
          .catch(() => setReady(false))
      },
      { rootMargin: '240px' },
    )
    observer.observe(el)
    return () => {
      cancelled = true
      dispose?.()
      observer.disconnect()
    }
  }, [pre])
  Object.assign(control.current, { id, warm, paused })
  return (
    <button
      className="field"
      aria-label={'Inspect the ' + (pre ? 'pre-event' : 'event') + ' sculpture'}
      aria-haspopup="dialog"
      onClick={() => reveal(pre ? 3 : 1)}
    >
      {!ready && <Art index={id} />}
      <canvas ref={canvas} aria-hidden="true" />
    </button>
  )
}

export function Events({ paused }: { paused: boolean }) {
  const [index, select] = useState(0)
  const focus = events[index]
  return (
    <section id="events" className="block programme">
      <div className="section-head">
        <h2>Events</h2>
      </div>
      <div className="catalogue">
        <div className="event-copy" aria-live="polite">
          <article key={index}>
            <h3>{focus.title}</h3>
            <p>
              {focus.lines[0]}
              <br />
              {focus.lines[1]}
            </p>
          </article>
        </div>
        <div className="selector" role="group" aria-label="Flagship events">
          <svg className="planes" aria-hidden="true" viewBox="0 0 400 400">
            {Array.from({ length: 11 }, (_, i) => (
              <path
                key={i}
                d="M200 8 392 200 200 392 8 200Z"
                transform={
                  'rotate(' +
                  i * 3 +
                  ' 200 200) translate(' +
                  i * 6 +
                  ' ' +
                  i * 6 +
                  ') scale(' +
                  (1 - i * 0.03) +
                  ')'
                }
              />
            ))}
          </svg>
          <EventField pre={false} warm id={index} paused={paused} />
          {events.map((event, i) => (
            <button
              key={event.title}
              className="event mono"
              aria-pressed={i === index}
              aria-label={'Event ' + (i + 1) + ' — ' + event.title}
              onClick={() => select(i)}
            >
              Event 0{i + 1}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export function PreEvents({ paused }: { paused: boolean }) {
  return (
    <section className="block runway" id="pre-events">
      <div>
        <h2>Pre-events</h2>
        <p className="soon mono">
          Coming soon
          <span aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <i key={i} />
            ))}
          </span>
        </p>
      </div>
      <EventField pre warm id={1} paused={paused} />
    </section>
  )
}
