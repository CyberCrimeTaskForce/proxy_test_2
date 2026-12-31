import React from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/manrope/index.css'
import '@fontsource/space-mono/latin-400.css'
import './style.css'
import {Hero} from './Hero'
import {About,Glimpses,Sponsors,Footer} from './Festival'
import {Events} from './Programme'
import './festival.css'
import {motion} from './motion'
function App(){
  React.useLayoutEffect(motion,[])
  return <>
    <Hero/>
    <main>
      <Events/>
      <Glimpses/>
      <Events pre/>
      <About/>
      <Sponsors/>
    </main>
    <Footer/>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
