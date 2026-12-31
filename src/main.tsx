import React from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/manrope/index.css'
import '@fontsource/space-mono/latin-400.css'
import './style.css'
import {Hero} from './Hero'
import {About,Glimpses,Sponsors,Footer} from './Festival'
import {Events} from './Programme'
import './festival.css'
import {Comic,ComicContext} from './Timeline'
import {motion} from './motion'
function App(){
  React.useLayoutEffect(motion,[])
  const [paused,pause]=React.useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [secret,reveal]=React.useState<number>()
  const still=paused||secret!==undefined
  return <ComicContext.Provider value={{reveal}}>
    <Hero paused={paused} pause={pause}/>
    <main>
      <Events paused={still}/>
      <Glimpses/>
      <Events pre paused={still}/>
      <About/>
      <Sponsors/>
    </main>
    <Footer/>
    {secret!==undefined&&<Comic panel={secret} close={()=>reveal(undefined)}/>}
  </ComicContext.Provider>
}
createRoot(document.getElementById('root')!).render(<App/>)
