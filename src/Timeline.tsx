import React, { useRef, useEffect, useState, type CSSProperties } from 'react'
import './timeline.css'

const stones = [
  ['Space', '#339dff', 14, 41],
  ['Reality', '#ff3448', 29, 27],
  ['Power', '#aa66ff', 44, 16],
  ['Mind', '#ffdd38', 59, 22],
  ['Time', '#5cf08a', 73, 32],
  ['Soul', '#ff8c32', 87, 44],
] as const

// The canopy and the roots share a trunk. Use a seeded generator to keep
// paths still as their light changes, even when the viewport rotates.
function drawTree(ctx: CanvasRenderingContext2D, found: boolean[]) {
  const { width, height } = ctx.canvas
  let seed = 217
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const complete = found.every(Boolean)
  ctx.setTransform(width / 1000, 0, 0, height / 800, 0, 0)
  ctx.clearRect(0, 0, 1000, 800)
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 1550; i++) {
    ctx.fillStyle = 'rgba(207,237,231,' + rand() ** 6 * 0.8 + ')'
    ctx.fillRect(rand() * 1000, rand() * 800, 1, 1)
  }
  function twig(
    x: number,
    y: number,
    angle: number,
    length: number,
    depth: number,
  ) {
    const u = x + Math.cos(angle) * length,
      v = y + Math.sin(angle) * length
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(
      (x + u) * 0.5 + rand() * 13 - 6,
      (y + v) * 0.5 + rand() * 11 - 5,
      u,
      v,
    )
    ctx.lineWidth = 0.38 + depth * 0.18
    ctx.stroke()
    if (depth > 0) {
      twig(
        u,
        v,
        angle + rand() * 0.78,
        length * (0.55 + 0.35 * rand()),
        depth - 1,
      )
      twig(
        u,
        v,
        angle - rand() * 0.85,
        length * (0.54 + 0.32 * rand()),
        depth - 1,
      )
    } else {
      ctx.fillRect(u, v, 0.5 + rand() * 1.6, 0.5 + rand() * 1.5)
    }
  }
  stones.forEach(([, hue, x, y], i) => {
    const color = complete ? '#66f598' : found[i] ? hue : '#edb975'
    ctx.strokeStyle = ctx.fillStyle = color
    const dx = x * 10 - 500
    for (let j = 0; j < 56; j++) {
      const k = j / 56
      const offset = Math.sin(k * 12.56) * 26
      const endX = 500 + dx + (rand() - 0.5) * 185,
        endY = y * 8 + rand() * 133 - 37
      const bend = dx * 0.36 + offset + rand() * 45
      ctx.globalAlpha = found[i] ? 0.32 : 0.12
      ctx.lineWidth = 0.55 + rand() * 0.54
      ctx.beginPath()
      ctx.moveTo(500 + dx * 1.4 + rand() * 120 - 60, 755 + rand() * 100)
      ctx.bezierCurveTo(
        500 + dx * 1.25,
        580 + rand() * 145,
        460 + offset,
        715,
        500 + offset,
        509,
      )
      ctx.bezierCurveTo(
        535 - offset,
        420 + rand() * 40,
        500 + bend,
        450 + rand() * 20,
        endX,
        endY,
      )
      ctx.stroke()
      if (j % 2 === 0) {
        ctx.globalAlpha = found[i] ? 0.58 : 0.18
        twig(endX, endY, Math.atan2(-150, dx), 32 + rand() * 54, 4)
      }
    }
    ctx.strokeStyle = complete ? '#ffe98f' : color
    for (let j = 0; j < 12; j++) {
      ctx.globalAlpha = found[i] ? 0.7 : 0.2
      ctx.lineWidth = 0.9
      ctx.beginPath()
      ctx.moveTo(500, 609)
      ctx.bezierCurveTo(
        470 + rand() * 100,
        446,
        500 + dx * 0.64,
        406,
        x * 10,
        y * 8,
      )
      ctx.stroke()
    }
  })
}
export function Timeline({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null),
    canvas = useRef<HTMLCanvasElement>(null)
  const [found, set] = useState(stones.map(() => false))
  const count = found.filter(Boolean).length
  const complete = count === stones.length
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  useEffect(() => {
    const ctx = canvas.current!.getContext('2d')
    if (ctx) drawTree(ctx, found)
  }, [found])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      className={'secret' + (complete ? ' complete' : '')}
      aria-labelledby="timeline-label"
    >
      <button
        className="round close"
        onClick={close}
        aria-label="Return to PROXY"
      >
        ×
      </button>
      <div className="branches">
        <canvas aria-hidden="true" width="1800" height="1440" ref={canvas} />
        {stones.map(([name, color, x, y], i) => (
          <button
            type="button"
            key={name}
            title={name + ' Stone'}
            aria-label={name + ' Stone'}
            aria-pressed={found[i]}
            style={
              { left: x + '%', top: y + '%', '--jewel': color } as CSSProperties
            }
            className="stone"
            onClick={() => set((old) => old.map((hit, j) => hit || i === j))}
          >
            <svg viewBox="0 0 44 60" aria-hidden="true">
              <path
                d="M22 0 41 12 44 37 23 60 0 40 4 15Z"
                fill="currentColor"
              />
              <path
                d="M4 15 22 0 15 18 0 40Z M15 18 30 17 41 12 22 0Z"
                fill="#fff9"
              />
              <path
                d="M0 40 15 18 14 37 23 60Z M30 17 41 12 44 37 27 43Z"
                fill="#0006"
              />
              <path d="M14 37 30 17 27 43 23 60Z" fill="#fff6" />
              <path
                d="M4 15 15 18 30 17 44 37 27 43 14 37Z"
                fill="none"
                stroke="#fff9"
              />
            </svg>
          </button>
        ))}
      </div>
      <div className="secret-copy" aria-live="polite">
        <p className="mono">
          {complete
            ? 'All timelines connected'
            : count + ' / 6 · Activate the Infinity Stones'}
        </p>
        <h2 id="timeline-label">
          {complete ? 'Yggdrasil' : 'The Sacred Timeline'}
        </h2>
        {complete && (
          <button className="button" onClick={close}>
            Return to PROXY
          </button>
        )}
      </div>
    </dialog>
  )
}
