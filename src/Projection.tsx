import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Draw the projected edges on a transparent plane. This shares the hero's
// fourth-axis perspective without opening a second WebGL context.
export function Projection({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext('2d')
    if (!ctx) return
    const camera = { angle: 0.43 }
    const { sin, cos } = Math
    const vertices = Array.from({ length: 16 }, (_, i) => [
      i & 1 ? 1 : -1,
      i & 2 ? 1 : -1,
      i & 4 ? 1 : -1,
      i & 8 ? 1 : -1,
    ])
    const ink = ctx.createLinearGradient(120, 230, 670, 510)
    ink.addColorStop(0, '#48ccbe')
    ink.addColorStop(0.43, '#f0e7d9')
    ink.addColorStop(1, '#fa8c45')
    function draw(c: CanvasRenderingContext2D) {
      c.clearRect(0, 0, 800, 800)
      c.strokeStyle = ink
      c.fillStyle = ink
      for (let k = 0; k < 25; k++) {
        const a = camera.angle + k * 0.012,
          b = 0.6 + a * 0.8
        const pts = vertices.map(([x, y, z, w]) => {
          const u = x * cos(a) - w * sin(a),
            v = w * cos(a) + x * sin(a)
          const r = y * cos(b) - z * sin(b),
            s = y * sin(b) + z * cos(b)
          const m = (164 - k * 2) / (1 - 0.24 * v - 0.1 * s)
          return [
            400 + (u * 0.89 + s * 0.46) * m,
            400 + (r * 0.95 + u * 0.31 - s * 0.17) * m,
          ]
        })
        c.globalAlpha = k === 0 ? 0.85 : 0.24 - k * 0.007
        c.lineWidth = k === 0 ? 1.95 : 0.98
        c.beginPath()
        pts.forEach(([x, y], i) => {
          for (let bit = 1; bit <= 8; bit *= 2)
            if (!(i & bit)) {
              c.moveTo(x, y)
              c.lineTo(pts[i | bit][0], pts[i | bit][1])
            }
          if (!k) {
            c.moveTo(x + 5, y)
            c.arc(x, y, 5, 0, Math.PI * 2)
            c.fillRect(x - 2, y - 2, 4, 4)
          }
        })
        c.stroke()
      }
    }
    draw(ctx)
    if (paused) return
    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion:no-preference)', () => {
      gsap.to(camera, {
        angle: 3.9,
        ease: 'none',
        onUpdate: () => draw(ctx),
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.65,
        },
      })
    })
    return () => media.revert()
  }, [paused])
  return (
    <canvas
      ref={canvas}
      className="projection"
      width="800"
      height="800"
      aria-hidden="true"
    />
  )
}
