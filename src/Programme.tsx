import React, { useState, useRef, useEffect } from 'react'
import { Arrow } from './Hero'
import { Art, Trails } from './Art'
import { email, events, type FestEvent } from './content'

function EventDetails({ item, close }: { item: FestEvent; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  const link =
    item.registrationUrl ??
    'mailto:' +
      email +
      '?subject=' +
      encodeURIComponent('PROXY 3.0 | Registration for ' + item.title) +
      '&body=' +
      encodeURIComponent(
        'Hello PROXY team,\n\nI would like to register for ' +
          item.title +
          '. Could you send me the registration link and eligibility details?',
      )
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-labelledby="detailTitle"
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <article>
        <button
          className="round close"
          onClick={close}
          aria-label="Close event details"
        >
          ×
        </button>
        <span className="mono tag">{item.category}</span>
        <h3 id="detailTitle">{item.title}</h3>
        <p className="mono">{item.date} / GEC Thrissur</p>
        <p>{item.description}</p>
        {item.category === 'Flagship' && (
          <p>
            Part of the 36-hour flagship series. Teams compete across all three
            challenges for one overall title. Registration opens on 1 January.
          </p>
        )}
        <a className="button primary" href={link}>
          {item.registrationUrl ? 'Register now' : 'Ask about registration'}{' '}
          <Arrow angle={-45} />
        </a>
      </article>
    </dialog>
  )
}
const flagship = events.filter((item) => item.category === 'Flagship')
const otherEvents = events.filter((item) => item.category !== 'Flagship')
const categories = ['All', ...new Set(otherEvents.map((e) => e.category))]
export function Events({ pre = false }: { pre?: boolean }) {
  const [active, select] = useState('All')
  const [detail, show] = useState<FestEvent>()
  const entries = pre ? otherEvents : flagship
  return (
    <section className="block programme" id={pre ? 'pre-events' : 'events'}>
      <Trails />
      <div className="programme-heading">
        <div className="mono">// {pre ? 'Pre-events' : 'Events'}</div>
        <h2>{pre ? 'Pre-events' : 'Events'}</h2>
        <p>
          {pre
            ? 'Exhibitions, workshops, talks and live performances.'
            : 'Compete. Build. Solve. Repeat.'}
        </p>
        {pre ? (
          <div
            className="filters"
            aria-label="Pre-event categories"
            role="group"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                aria-pressed={cat === active}
                onClick={() => select(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : (
          <a className="button" href="#pre-events">
            View pre-events <Arrow angle={45} />
          </a>
        )}
      </div>
      <div className="cards">
        {entries.map(
          (event, i) =>
            (active === 'All' || event.category === active) && (
              <button
                className="event"
                key={event.title}
                onPointerMove={(e) => {
                  if (
                    e.pointerType !== 'mouse' ||
                    matchMedia('(prefers-reduced-motion: reduce)').matches
                  )
                    return
                  const el = e.currentTarget,
                    box = el.getBoundingClientRect()
                  el.style.setProperty(
                    '--rx',
                    (0.5 - (e.clientY - box.top) / box.height) * 10 + 'deg',
                  )
                  el.style.setProperty(
                    '--ry',
                    ((e.clientX - box.left) / box.width - 0.5) * 12 + 'deg',
                  )
                }}
                onPointerLeave={(e) => {
                  e.currentTarget.style.removeProperty('--rx')
                  e.currentTarget.style.removeProperty('--ry')
                }}
                onClick={() => show(event)}
                aria-haspopup="dialog"
              >
                <span className="mono">
                  {pre
                    ? event.category
                    : (['Competition', 'Robotics', 'Hackathon'][i] ??
                      event.category)}
                </span>
                <Art index={events.indexOf(event)} />
                <span className="card-title">{event.title}</span>
                <span className="summary">{event.summary}</span>
                <Arrow />
              </button>
            ),
        )}
      </div>
      {detail && <EventDetails item={detail} close={() => show(undefined)} />}
    </section>
  )
}
