import React, { memo } from 'react'

const { sin, cos, PI } = Math
const tau = 2 * PI
type Curve = (u: number, v: number) => number[]
function curve(line: Curve, v: number, steps = 84) {
  let d = ''
  for (let j = 0; j <= steps; j++) {
    const [x, y] = line(j / steps, v)
    d += (j ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)
  }
  return d
}
function strands(n: number, line: Curve) {
  return Array.from({ length: n }, (_, i) => (
    <path
      key={i}
      d={curve(line, i / n)}
      opacity={0.25 + 0.45 * (0.5 + 0.5 * sin(i * 1.6))}
    />
  ))
}
function mesh(line: Curve, rows: number, cols: number) {
  return (
    <>
      {strands(rows, line)}
      {strands(cols, (u, v) => line(v, u))}
    </>
  )
}
function ring(u: number, v: number) {
  const r = 79 + 23 * cos(v * tau)
  return [
    120 + r * cos(u * tau),
    120 + r * sin(u * tau) * 0.55 + 21 * sin(v * tau),
  ]
}
function wave(u: number, v: number) {
  return [
    255 * u - 4,
    142 +
      44 * v -
      u * 58 -
      (36 * sin(u * 6 + v * 3) + 48 * cos(5 * v)) * sin(u * PI),
  ]
}
function Planes() {
  return (
    <g transform="translate(42 91) skewY(27)">
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={'translate(' + i * 19 + ' ' + -17 * i + ')'}>
          <rect
            width="72"
            height="80"
            fill="currentColor"
            fillOpacity={i === 3 ? 0.09 : 0.015}
            strokeWidth=".8"
          />
          <circle r="1.5" fill="white" />
          <circle cx="72" cy="80" r="1.2" fill="white" />
        </g>
      ))}
    </g>
  )
}
function Orbit() {
  return (
    <g transform="rotate(-40 120 120)">
      {[43, 62, 89, 116].map((r, i) => (
        <g key={i}>
          <ellipse
            cx="120"
            cy="120"
            rx={r}
            ry={r * 0.42}
            opacity={0.75 - i * 0.12}
          />
          <circle
            cx={120 + (i % 2 === 1 ? r : -r)}
            cy="120"
            r="1.4"
            fill="white"
          />
        </g>
      ))}
      <circle
        cx="120"
        cy="120"
        r="4"
        fill="white"
        style={{ filter: 'drop-shadow(0 0 6px #ff8a3d)' }}
      />
    </g>
  )
}
function Cubes() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          transform={
            'translate(' +
            (18 + i * 49) +
            ' ' +
            (154 - i * 32) +
            ') scale(' +
            (i === 1 ? 0.75 : 1.12) +
            ')'
          }
          strokeWidth=".9"
          d="M0 0v-49l43-24 43 24V0L43 24ZM0-49l43 24 43-24M43-25V24M43-73v49L0 0m43-24L86 0"
        />
      ))}
    </>
  )
}
export const Art = memo(function Art({ index }: { index: number }) {
  function shape() {
    switch (index) {
      case 0:
        return <g transform="rotate(-44 120 120)">{mesh(ring, 20, 42)}</g>
      case 1:
        return <Planes />
      case 2:
        return mesh(wave, 14, 18)
      case 3:
        return <Cubes />
      case 4:
        return (
          <g transform="rotate(22 120 120)">
            {mesh(
              (u, v) => [
                120 + 86 * cos(u * tau) * sin(v * PI),
                120 + 70 * cos(v * PI) + 27 * sin(u * tau) * sin(v * PI),
              ],
              17,
              27,
            )}
          </g>
        )
      case 5:
        return <g strokeDasharray="1 3">{strands(55, wave)}</g>
      case 6:
        return (
          <g transform="rotate(46 120 120)">
            {mesh(
              (u, v) => [
                120 + sin(u * tau) * 72 + 29 * cos(v * tau),
                120 + sin(u * 2 * tau) * 55 + 29 * sin(v * tau),
              ],
              14,
              44,
            )}
          </g>
        )
      case 7:
        return <Orbit />
      default:
        return strands(42, (u, v) => [
          120 + (55 + 35 * cos(6 * tau * u + v * 3)) * cos(u * tau),
          120 + (55 + 35 * cos(6 * tau * u + v * 3)) * sin(u * tau),
        ])
    }
  }
  return (
    <svg
      className="art"
      viewBox="0 0 240 240"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth=".65"
      fill="none"
    >
      {shape()}
    </svg>
  )
})

export const Trails = memo(function Trails() {
  return (
    <>
      {[0, 1].map((n) => (
        <svg
          key={n}
          className={'trails trail' + n}
          viewBox="0 0 850 350"
          fill="none"
          aria-hidden="true"
          stroke="currentColor"
          strokeLinecap="round"
        >
          {Array.from({ length: 28 }, (_, i) => (
            <path
              key={i}
              opacity={0.18 + 0.52 * (0.5 + 0.5 * cos(i * 3))}
              strokeWidth={i % 7 === 0 ? 1.7 : 1}
              strokeDasharray={i % 2 ? '0.3 6' : '0.3 3'}
              d={curve(
                (u, v) => [
                  430 +
                    (370 + 65 * cos(tau * v)) * cos(tau * u) +
                    65 * sin(tau * u * 2 + v * 3),
                  116 +
                    sin(tau * u + 0.7 * v) * (120 + 60 * cos(v * 4)) -
                    110 * cos(u * tau),
                ],
                i / 28,
                180,
              )}
            />
          ))}
        </svg>
      ))}
    </>
  )
})
