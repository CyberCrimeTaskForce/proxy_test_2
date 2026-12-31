import React, { useState, useRef, useEffect } from 'react'
import { Arrow } from './Hero'
import { Art } from './Art'
import {useComic} from './Timeline'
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
const flagship=events.filter(item=>item.category==='Flagship')
const otherEvents=events.filter(item=>item.category!=='Flagship')
const categories=['All',...new Set(otherEvents.map(e=>e.category))]

function EventField({id,warm,pre,paused}:{id:number;warm:boolean;pre:boolean;paused:boolean}){
  const {reveal}=useComic()
  const canvas=useRef<HTMLCanvasElement>(null)
  const control=useRef({id,warm,paused})
  const [ready,setReady]=useState(false)
  useEffect(()=>{
    const el=canvas.current!
    let dispose:(()=>void)|undefined
    let cancelled=false
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      observer.disconnect()
      if(!el.getContext('webgl2',{alpha:true}))return
      import('./fields').then(({mountField})=>{
        if(cancelled)return
        dispose=mountField(el,control.current)
        setReady(true)
      }).catch(()=>setReady(false))
    },{rootMargin:'240px'})
    observer.observe(el)
    return ()=>{cancelled=true;dispose?.();observer.disconnect()}
  },[])
  Object.assign(control.current,{id,warm,paused})
  return <button className="field" aria-label={'Inspect the '+(pre?'pre-event':'flagship')+' sculpture'} aria-haspopup="dialog" onClick={()=>reveal(pre?3:1)}>
    {!ready&&<Art index={id}/>}
    <canvas ref={canvas} aria-hidden="true"/>
  </button>
}

export function Events({pre=false,paused}:{pre?:boolean;paused:boolean}){
  const [active,select]=useState('All')
  const [detail,show]=useState<FestEvent>()
  const [highlight,point]=useState<FestEvent>()
  const entries=pre?otherEvents.filter(e=>active==='All'||active===e.category):flagship
  const focus=highlight&&entries.includes(highlight)?highlight:entries[0]
  return <section className="block programme" id={pre?'pre-events':'events'}>
    <div className="programme-heading">
      <h2>{pre?'Pre-events':'Events'}</h2>
      {pre?<div className="filters" aria-label="Pre-event categories" role="group">
        {categories.map(cat=><button key={cat} aria-pressed={cat===active} onClick={()=>{select(cat);point(undefined)}}>{cat}</button>)}
      </div>:<p className="mono">36-hour flagship series <span>/</span> 22 – 24 Jan</p>}
    </div>
    <EventField id={events.indexOf(focus)} warm={!!highlight} pre={pre} paused={paused||!!detail}/>
    <div className="entries">
      {entries.map(event=>
        <button className="event" key={event.title} onPointerEnter={()=>point(event)} onPointerLeave={()=>point(undefined)} onFocus={()=>point(event)} onBlur={()=>point(undefined)} onClick={()=>show(event)} aria-haspopup="dialog">
          <span className="mono">{String((pre?otherEvents:flagship).indexOf(event)+1).padStart(2,'0')}</span>
          <span className="card-title">{event.title}</span>
          <span className="summary">{event.summary}</span>
          <Arrow angle={-45}/>
        </button>
      )}
      {!pre&&<a className="button" href="#pre-events">View pre-events <Arrow angle={45}/></a>}
    </div>
    {detail&&<EventDetails item={detail} close={()=>show(undefined)}/>}
  </section>
}
