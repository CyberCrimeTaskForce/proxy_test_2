import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import './timeline.css'

export const ComicContext = createContext<{ reveal: (panel: number) => void }>({
  reveal: () => {},
})
export const useComic = () => useContext(ComicContext)
const story = [
  [
    'Earth-616',
    'I asked JARVIS to mark me present while I went to PROXY. He asked which Earth. I should’ve been more specific.',
    'The edition number under PROXY',
    'jarvis',
  ],
  [
    'Shadow clones',
    'The bot learned Shadow Clone Jutsu. Now four of me are in class and every single one wants my lab record.',
    'The shape inside the three event switches',
    'naruto',
  ],
  [
    'Flashpoint',
    'I built the bot this morning. Why is it in the PROXY ’24 photo? Barry, what did you change this time?',
    'The stray star below the photo map',
    'flashpoint',
  ],
  [
    'Infinity chai',
    'Six cups. Six Infinity Stones. One snap. Half my attendance disappeared.',
    'The sculpture by Coming soon',
    'thanos',
  ],
  [
    'Mirror match',
    'The other me said he was the real one. We pointed at each other for ten minutes. Neither of us has seen Spider-Man, apparently.',
    'The extra axis in About',
    'spidey',
  ],
  [
    'Infinite Void',
    'The bot opened a Domain Expansion. I can see every possible exam question at once. I still can’t answer number two.',
    'The wordmark at the end of the page',
    'gojo',
  ],
  [
    'Proxy error',
    'Gotham’s greatest detective cracked the case. The professor marked us all absent because he was at PROXY too.',
    '',
    'gotham',
  ],
]

// The same discoveries are reachable from touch targets in each section.
export function useSecretCodes(reveal: (panel: number) => void) {
  useEffect(() => {
    let keys = ''
    function type(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        document.querySelector('dialog[open]') ||
        e.key.length !== 1
      )
        return
      keys = (keys + e.key.toLowerCase()).slice(-16)
      const index = story.findIndex(
        ([, , , code], i) => i < 6 && keys.endsWith(code),
      )
      if (index !== -1) {
        keys = ''
        reveal(index)
      }
    }
    document.addEventListener('keydown', type)
    return () => document.removeEventListener('keydown', type)
  }, [reveal])
}
const storageKey = 'proxy.lost-issue.v2'
const discoveries = new Set<number>()
function unlock(panel: number) {
  const found = new Set(discoveries).add(panel)
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    for (const n of stored)
      if (Number.isInteger(n) && n >= 0 && n < 6) found.add(n)
    localStorage.setItem(storageKey, JSON.stringify([...found]))
  } catch {
    /* Keep the discoveries in memory when browser storage is unavailable. */
  }
  discoveries.add(panel)
  return found
}
export function Comic({ panel, close }: { panel: number; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [found] = useState(() => unlock(panel))
  const [page, turn] = useState(panel)
  const missing = story.findIndex((_, i) => !found.has(i))
  const [title, caption] = story[page]
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className="comic"
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
      aria-labelledby="comic-title"
    >
      <div className="issue">
        <div className="mono">PROXY / Earth 680009 • {found.size} of 6</div>
        <button
          className="round close"
          onClick={close}
          aria-label="Close comic"
        >
          ×
        </button>
        <div key={page} className="strip" aria-live="polite">
          <h2 id="comic-title">{title}</h2>
          <Panel page={page} />
          <p>{caption}</p>
        </div>
        <div className="ink-code">
          {page < 6 ? 'Secret code / ' + story[page][3] : 'END OF ISSUE 01'}
        </div>
        <div className="pages">
          {story.map(([name], i) => (
            <button
              key={name}
              aria-label={'Panel ' + (i + 1) + (i === 6 ? ', finale' : '')}
              aria-pressed={i === page}
              disabled={i === 6 ? found.size < 6 : !found.has(i)}
              onClick={() => turn(i)}
            >
              {i === 6 ? 'Finale' : '0' + (i + 1)}
            </button>
          ))}
        </div>
        {missing < 6 ? (
          <small>Next clue — {story[missing][2]}</small>
        ) : (
          <small>All six panels recovered. The finale is yours.</small>
        )}
      </div>
    </dialog>
  )
}

// Reuse the same inked characters across panels. All coordinates below
// are in the 520 × 270 print area of a single comic frame.
function Panel({ page }: { page: number }) {
  const paper = '#faf9f3'
  const poses = [
    ['translate(286 137) rotate(-9) scale(1.32)'],
    [
      'translate(70 180) rotate(-22) scale(.58)',
      'translate(178 137) rotate(-12) scale(.75)',
      'translate(300 122) scale(.89)',
      'translate(433 115) rotate(12)',
    ],
    ['translate(280 107) rotate(-9) scale(.63)'],
    ['translate(261 130) scale(1.08)'],
    ['translate(262 196) rotate(-7) scale(.52)'],
    [
      'translate(175 87) rotate(-24) scale(.69)',
      'translate(327 189) rotate(156) scale(.69)',
    ],
    ['translate(85 220) rotate(16) scale(.67)'],
  ]
  return (
    <svg
      viewBox="0 0 520 270"
      aria-hidden="true"
      stroke="#090909"
      strokeWidth="5"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill={paper}
    >
      <defs>
        <pattern
          id="halftone"
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(24)"
        >
          <circle r="1.9" cx="3.5" cy="3.5" fill="#111" stroke="none" />
        </pattern>
        <g id="bot">
          <path
            d="M-34 43 Q-64 41 -70 7 M34 43 Q70 46 73 13"
            fill="none"
            strokeWidth="14"
          />
          <circle cx="-71" cy="6" r="11" />
          <circle cx="73" cy="11" r="11" />
          <path d="M-40 19H40L28 78H-28Z" />
          <path
            d="M-32 58 30 37 29 78H-28Z"
            fill="url(#halftone)"
            stroke="none"
          />
          <path d="M-18 80V94M18 80V94" strokeWidth="13" />
          <path d="M0 -43V-68" />
          <circle cy="-75" r="9" fill="var(--accent)" />
          <rect x="-63" y="-47" width="126" height="85" rx="25" />
          <rect x="-52" y="-34" width="104" height="60" rx="19" fill="black" />
          <path stroke="white" strokeWidth="10" d="M-20 -16V3M20 -16V3" />
          <path stroke="var(--brass)" d="M-6 10Q0 16 6 10" fill="none" />
          <circle r="9" cy="55" fill="var(--brass)" />
        </g>
        <g id="student">
          <path d="M-86 122Q-90 31 -28 32L38 32Q89 37 87 122" fill="black" />
          <path
            d="M-76 114L-65 60 0 95 64 60 73 114"
            fill="url(#halftone)"
            stroke={paper}
          />
          <path d="M-50 43L-34 109M42 49L25 115" stroke={paper} />
          <ellipse rx="74" ry="71" />
          <path
            d="M-74 0A74 71 0 0 0 72 13Q-23 60 -74 0"
            fill="url(#halftone)"
            stroke="none"
          />
          <rect x="-53" y="-34" width="123" height="74" rx="36" fill="black" />
          <path d="M-11 -9V9M32 -9V9" strokeWidth="10" stroke="white" />
          <path d="M-43 -51Q-26 -65 4 -63" fill="none" />
          <rect
            x="-81"
            y="-18"
            width="19"
            height="45"
            rx="9"
            fill="var(--brass)"
          />
        </g>
        <g id="chai">
          <path d="M-25 -20H25L18 32H-18Z" />
          <path d="M-22 -6H22L20 14H-20Z" fill="var(--accent)" />
          <path
            d="M-10 -30C4 -42 -23 -45 -6 -58 M8 -31C22 -41 -2 -47 12 -62"
            fill="none"
            strokeWidth="3"
          />
        </g>
      </defs>
      <rect width="520" height="270" fill="url(#halftone)" stroke="none" />
      <g transform="translate(260 135)" fill="#080808" stroke="none">
        {Array.from({ length: 78 }, (_, i) => (
          <path
            key={i}
            transform={'rotate(' + (i * 360) / 78 + ')'}
            d={
              'M-9 -320 0 ' +
              (-85 - 78 * Math.abs(Math.cos(i * 16))) +
              ' 6 -320Z'
            }
          />
        ))}
      </g>
      {page === 0 && (
        <>
          <use
            href="#student"
            transform="translate(54 201) rotate(-15) scale(1.25)"
          />
          <path
            d="M380 54 411 19 400 56 463 45 399 88 418 61Z"
            fill="var(--accent)"
          />
          <path d="M115 301 85 198H204L235 301Z" />
          <circle cx="155" cy="246" r="10" fill="black" />
        </>
      )}
      {page === 2 && (
        <g transform="rotate(-5 260 135)">
          <rect x="88" y="8" width="344" height="240" />
          <rect x="102" y="21" width="316" height="187" fill="var(--brass)" />
          <use href="#student" transform="translate(174 121) scale(.71)" />
          <use href="#student" transform="translate(364 141) scale(-.55 .55)" />
          <text
            x="221"
            y="236"
            fontFamily="monospace"
            fontWeight="bold"
            fontSize="22"
            stroke="none"
            fill="black"
          >
            ’24
          </text>
        </g>
      )}
      {page === 4 && (
        <>
          <use
            href="#student"
            transform="translate(108 154) rotate(-9) scale(1.32)"
          />
          <use
            href="#student"
            transform="translate(415 154) rotate(9) scale(-1.32 1.32)"
          />
        </>
      )}
      {page === 5 && (
        <>
          <path
            d="M260 135C540 -161 536 433 260 135S-19 435 260 135"
            strokeWidth="37"
            fill="none"
          />
          <path
            d="M260 135C540 -161 536 433 260 135S-19 435 260 135"
            stroke="var(--brass)"
            strokeWidth="23"
            fill="none"
            strokeDasharray="4 10"
          />
        </>
      )}
      {page === 6 && (
        <>
          <use href="#student" transform="translate(326 114) scale(-1.7 1.7)" />
          <path
            d="M183 126Q191 91 242 95L297 122 347 97Q418 86 421 124L378 114Q339 163 298 134 257 161 225 119Z"
            fill="white"
          />
        </>
      )}
      {poses[page].map((transform) => (
        <use href="#bot" key={transform} transform={transform} />
      ))}
      {page === 3 &&
        [78, 145, 212, 279, 346, 413].map((x, i) => (
          <use
            key={i}
            href="#chai"
            transform={'translate(' + x + ' ' + (209 - i * 3) + ') rotate(-5)'}
          />
        ))}
      {page === 3 &&
        ['#ef6b29', '#65cad0', '#8ab974', '#b38ec3', '#ffe15a', '#e3492b'].map(
          (color, i) => (
            <ellipse
              key={i}
              cx={78 + i * 67}
              cy={211 - i * 3}
              rx={8}
              ry={11}
              fill={color}
              strokeWidth={3}
            />
          ),
        )}
      {page === 2 && (
        <path
          d="M241 52C183 41 181 179 280 171S354 24 230 49"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="7"
        />
      )}
      <text
        transform={
          [
            'translate(392 210) rotate(-14)',
            'translate(28 78) rotate(-10)',
            'translate(365 220) rotate(9)',
            'translate(16 104) rotate(-16)',
            'translate(219 104) rotate(-7)',
            'translate(185 168) rotate(-22)',
            'translate(149 263) rotate(-8)',
          ][page]
        }
        fontFamily="Manrope Variable,sans-serif"
        fontWeight="900"
        fontSize={page === 6 ? 47 : 55}
        fontStyle="italic"
        paintOrder="stroke"
        strokeWidth="10"
        letterSpacing="-2"
      >
        {['616', '×4', '?!', 'SNAP!', '?!', '∞', 'ABSENT'][page]}
      </text>
    </svg>
  )
}
