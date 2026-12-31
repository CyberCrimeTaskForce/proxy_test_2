import React,{createContext,useContext,useEffect,useRef,useState} from 'react'
import './timeline.css'

export const ComicContext=createContext<{reveal:(panel:number)=>void}>({reveal:()=>{}})
export const useComic=()=>useContext(ComicContext)
const story=[
  ['Roll call','I built a bot to answer roll call while I was at PROXY.','The little 3.0 beside PROXY'],
  ['Present!','It worked. Then the bot marked itself present in four dimensions.','The sculpture beside Events'],
  ['Photo bomb','Look closely. That’s my bot in last year’s team photo. I built it yesterday.','An odd star in Glimpses'],
  ['Déjà brew','It came back with six cups of chai. Apparently I owe it for all six.','The sculpture beside Pre-events'],
  ['Double take','Another me walked out of the fourth dimension. We both had the same excuse.','The spinning hypercube in About'],
  ['Symlink','We sent the bot to find the original. It followed a shortcut to itself.','The last PROXY on the page'],
  ['Proxy error','The professor marked us all absent. He was at PROXY too.','']
]
const storageKey='proxy.lost-issue.v1'
function unlock(panel:number){
  const found=new Set<number>([panel])
  try{
    const stored=JSON.parse(localStorage.getItem(storageKey)??'[]')
    for(const n of stored)if(Number.isInteger(n)&&n>=0&&n<6)found.add(n)
    localStorage.setItem(storageKey,JSON.stringify([...found]))
  }catch{/* Private browsing still allows the current discovery. */}
  return found
}
export function Comic({panel,close}:{panel:number;close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [found]=useState(()=>unlock(panel))
  const [page,turn]=useState(panel)
  const missing=story.findIndex((_,i)=>!found.has(i))
  const [title,caption]=story[page]
  useEffect(()=>{
    const el=dialog.current!
    el.showModal()
    return ()=>el.close()
  },[])
  return <dialog className="comic" ref={dialog} onCancel={close} onClick={e=>{if(e.target===dialog.current)close()}} aria-labelledby="comic-title">
    <div className="issue">
      <div className="mono">PROXY / The lost issue • {found.size} of 6</div>
      <button className="round close" onClick={close} aria-label="Close comic">×</button>
      <div key={page} className="strip" aria-live="polite">
        <h2 id="comic-title">{title}</h2>
        <Panel page={page}/>
        <p>{caption}</p>
      </div>
      <div className="pages">
        {story.map(([name],i)=><button key={name} aria-label={'Panel '+(i+1)+(i===6?', finale':'')} aria-pressed={i===page} disabled={i===6?found.size<6:!found.has(i)} onClick={()=>turn(i)}>{i===6?'Finale':'0'+(i+1)}</button>)}
      </div>
      {missing<6?<small>Next clue — {story[missing][2]}</small>:<small>All six panels recovered. The finale is yours.</small>}
    </div>
  </dialog>
}

function Panel({page}:{page:number}){
  return <svg viewBox="0 0 520 270" aria-hidden="true"><rect width="520" height="270" fill="black"/></svg>
}
