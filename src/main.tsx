import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope/index.css'
import '@fontsource/space-mono/latin-400.css'
import '@fontsource/michroma/latin-400.css'
import './style.css'
import { Hero } from './Hero'
import { About, Schedule, Glimpses, Sponsors, Footer } from './Festival'
import { Events, PreEvents } from './Programme'
import './festival.css'
import { Comic, ComicContext, useSecretCodes } from './Timeline'
import { motion } from './motion'
// A fan of curves crosses at a shared vanishing point. The two larger
// crossings frame the landscape as the viewer moves between scenes.
const Passage = React.memo(function Passage({
  scene,
}: {
  scene: 'wind' | 'gate' | 'fold' | 'sun' | 'tide'
}) {
  const panorama = scene === 'gate' || scene === 'sun'
  return (
    <div className={'passage ' + scene} aria-hidden="true">
      {panorama ? (
        <div className="iris">
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} style={{ scale: 1 - i * 0.09 }} />
          ))}
        </div>
      ) : (
        <svg viewBox="0 0 1600 200" preserveAspectRatio="none">
          {Array.from({ length: 28 }, (_, i) => {
            const u = i / 27
            const k = scene === 'fold' ? -1 : 1
            const a = k * (110 - 225 * u)
            const b = scene === 'tide' ? a * 0.55 : Math.cos(u * Math.PI) * 100
            return (
              <path
                key={i}
                d={`M-400 100 C 120 ${100 - a},330 ${100 + b},800 100 S 1390 ${100 + a},2000 100`}
                opacity={0.12 + 0.52 * u ** 3}
                vectorEffect="non-scaling-stroke"
              />
            )
          })}
        </svg>
      )}
    </div>
  )
})
function App() {
  const [paused, pause] = React.useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  React.useLayoutEffect(() => {
    // A hash can arrive before React has mounted the target. Resolve it
    // after fonts settle so a reload opens the same section under the loader.
    const hash = location.hash
    const target = document.getElementById(hash.slice(1))
    if (!target) return
    let cancelled = false
    const cancel = () => {
      cancelled = true
    }
    const inputs = ['wheel', 'pointerdown', 'keydown']
    inputs.forEach((type) =>
      window.addEventListener(type, cancel, { once: true }),
    )
    document.fonts.ready
      .then(() => {
        if (!cancelled && location.hash === hash) {
          target.scrollIntoView({ behavior: 'instant' })
        }
      })
      .finally(() =>
        inputs.forEach((type) => window.removeEventListener(type, cancel)),
      )
    return cancel
  }, [])
  React.useLayoutEffect(() => {
    document.documentElement.dataset.motion = paused ? 'off' : 'on'
    if (!paused) return motion()
  }, [paused])
  React.useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => pause(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const [secret, reveal] = React.useState<number>()
  useSecretCodes(reveal)
  const still = paused || secret !== undefined
  return (
    <ComicContext.Provider value={{ reveal }}>
      <div className="loading" aria-hidden="true">
        <div>
          <i />
          <i />
          <i />
          <img width="47" alt="" src="/mark.svg" />
        </div>
      </div>
      <Hero paused={still} pause={pause} />
      <main>
        <About paused={paused} />
        <Passage scene="fold" />
        <Events paused={still} />
        <Passage scene="wind" />
        <Glimpses />
        <Passage scene="gate" />
        <PreEvents paused={still} />
        <Schedule />
        <Passage scene="sun" />
        <Sponsors />
      </main>
      <Passage scene="tide" />
      <Footer />
      {secret !== undefined && (
        <Comic panel={secret} close={() => reveal(undefined)} />
      )}
    </ComicContext.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
