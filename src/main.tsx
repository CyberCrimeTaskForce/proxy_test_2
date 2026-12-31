import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope/index.css'
import '@fontsource/space-mono/latin-400.css'
import './style.css'
import { Hero } from './Hero'
import { About, Glimpses, Milestones, Sponsors, Footer } from './Festival'
import { Events } from './Programme'
import './festival.css'
import { motion } from './motion'
function App() {
  React.useLayoutEffect(motion, [])
  return (
    <>
      <Hero />
      <main>
        <About />
        <Events />
        <Glimpses />
        <Events pre />
        <Milestones />
        <Sponsors />
      </main>
      <Footer />
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
