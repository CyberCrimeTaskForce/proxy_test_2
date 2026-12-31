import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

function pointer() {
  const cursor = document.createElement('div')
  cursor.className = 'cursor'
  cursor.setAttribute('aria-hidden', 'true')
  document.body.appendChild(cursor)
  const ring = document.createElement('i')
  cursor.appendChild(ring)
  let hidden = true
  let x = 0,
    y = 0
  const offsetX = gsap.quickTo(ring, 'x', {
    duration: 0.28,
    ease: 'power3.out',
  })
  const offsetY = gsap.quickTo(ring, 'y', {
    duration: 0.28,
    ease: 'power3.out',
  })
  function hide() {
    hidden = true
    document.documentElement.classList.remove('has-cursor')
  }
  function move(e: PointerEvent) {
    if (e.pointerType === 'touch' || document.querySelector('dialog[open]')) {
      hide()
      return
    }
    const target = e.target as Element
    const over = target.closest('a, button, canvas')
    cursor.classList.toggle('enlarge', !!over)
    cursor.classList.toggle('interactive', !!over && !over.matches('canvas'))
    if (!hidden) {
      gsap.set(ring, {
        x: (gsap.getProperty(ring, 'x') as number) + x - e.clientX,
        y: (gsap.getProperty(ring, 'y') as number) + y - e.clientY,
      })
      offsetX(0)
      offsetY(0)
    }
    x = e.clientX
    y = e.clientY
    cursor.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
    document.documentElement.classList.add('has-cursor')
    hidden = false
  }
  window.addEventListener('pointermove', move)
  document.addEventListener('pointerleave', hide)
  window.addEventListener('blur', hide)
  return () => {
    hide()
    cursor.remove()
    window.removeEventListener('pointermove', move)
    document.removeEventListener('pointerleave', hide)
    window.removeEventListener('blur', hide)
  }
}

export function motion() {
  const media = gsap.matchMedia()
  media.add(
    '(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',
    pointer,
  )
  media.add('(prefers-reduced-motion:no-preference)', () => {
    const reveal = (group: string, stagger = 0.08) => {
      gsap.utils.toArray<HTMLElement>(group).forEach((element) => {
        gsap.from(element.children, {
          scrollTrigger: {
            trigger: element,
            start: 'top 94%',
            once: true,
            fastScrollEnd: true,
          },
          duration: 0.95,
          y: 46,
          opacity: 0,
          ease: 'power3.out',
          stagger,
          clearProps: 'transform,opacity',
        })
      })
    }
    reveal('.programme-heading,.stats,.dates,.details,.logos,.milestones>div')
    gsap.utils
      .toArray<HTMLElement>(
        '.event,.gallery figure,.block h2:not(.programme-heading h2),.lead,.mail',
      )
      .forEach((el) => {
        gsap.from(el, {
          scrollTrigger: {
            trigger: el,
            start: 'top 95%',
            once: true,
            fastScrollEnd: true,
          },
          duration: 1.12,
          opacity: 0,
          rotationX: el.matches('.event') ? 22 : 0,
          transformPerspective: 850,
          y: 54,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        })
      })
    gsap.utils.toArray<HTMLElement>('.trails').forEach((el) => {
      gsap.fromTo(
        el,
        { xPercent: -8, rotation: -9 },
        {
          xPercent: 5,
          rotation: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        },
      )
    })
    gsap.from('footer>img', {
      yPercent: 40,
      rotationX: 32,
      transformPerspective: 900,
      ease: 'none',
      scrollTrigger: {
        trigger: 'footer',
        start: 'top 85%',
        end: 'bottom bottom',
        scrub: 0.55,
      },
    })
    const observer = new ResizeObserver(() => ScrollTrigger.refresh())
    observer.observe(document.body)
    return () => observer.disconnect()
  })
  return () => media.revert()
}
