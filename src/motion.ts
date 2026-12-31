import gsap from 'gsap'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

let first = true
export function motion() {
  const scroll = new Lenis({
    lerp: 0.095,
    smoothWheel: true,
    anchors: true,
    prevent: (el) => el.closest('dialog,nav') !== null,
  })
  const tick = (seconds: number) => scroll.raf(seconds * 1000)
  scroll.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)
  const observer = new ResizeObserver(() => {
    scroll.resize()
    ScrollTrigger.refresh()
  })
  observer.observe(document.body)
  const modal = new MutationObserver(() => {
    if (document.querySelector('dialog[open]')) scroll.stop()
    else scroll.start()
  })
  modal.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['open'],
  })
  let cleanupOpening: (() => void) | undefined
  const effects = gsap.context(() => {
    gsap.set('h1 span,.section-head,.block h2,.reel,.partner,.last-word', {
      transformPerspective: 1150,
    })
    if (first) {
      const opening = gsap.timeline({ defaults: { ease: 'power3.out' } })
      opening
        .set('.loading', { display: 'grid' })
        .from('.loading img', { scale: 0.35, rotationY: 180, duration: 0.75 })
        .from(
          '.loading i',
          {
            autoAlpha: 0,
            scale: 0,
            rotation: 140,
            duration: 0.88,
            stagger: 0.075,
          },
          0,
        )
        .to(
          '.loading i',
          { scale: 3.7, autoAlpha: 0, duration: 0.65, stagger: 0.05 },
          1.1,
        )
        .to(
          '.loading',
          {
            clipPath: 'inset(50% 0% 50% 0%)',
            duration: 0.68,
            ease: 'power3.inOut',
          },
          1.28,
        )
        .set('.loading', { display: 'none' })
        .from('.vista', { scale: 1.68, duration: 1.65 }, 1.28)
        .from(
          'h1 span',
          {
            yPercent: 75,
            rotationX: 92,
            opacity: 0,
            duration: 0.94,
            stagger: 0.06,
          },
          1.48,
        )
        .from(
          '.overline,.edition,.metadata,.intro .primary,header,.hero-base > *',
          {
            y: 20,
            opacity: 0,
            stagger: 0.072,
            duration: 0.74,
            clearProps: 'transform,opacity',
          },
          1.58,
        )
      const skip = () => {
        opening.progress(1)
      }
      // A slow WebGL compile must never keep the page behind the loader.
      const safety = window.setTimeout(skip, 3400)
      window.addEventListener('wheel', skip, { once: true })
      window.addEventListener('touchstart', skip, { once: true })
      window.addEventListener('keydown', skip, { once: true })
      cleanupOpening = () => {
        clearTimeout(safety)
        window.removeEventListener('wheel', skip)
        window.removeEventListener('touchstart', skip)
        window.removeEventListener('keydown', skip)
      }
      opening.eventCallback('onComplete', cleanupOpening)
    }
    first = false
    const hero = gsap.timeline({
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    })
    hero
      .to('.terrain', { '--hero-veil': 0, ease: 'none' }, 0)
      .to('.landscape', { scale: 1.22, ease: 'none' }, 0)
      .to('.vista', { autoAlpha: 0, ease: 'power1.inOut' }, 0)
      .to(
        '.intro',
        { yPercent: -42, scale: 1.12, opacity: 0, duration: 0.33 },
        0,
      )
      .to('.hero-base', { opacity: 0, duration: 0.11 }, 0)
    // Crossfade overlapping full-viewport plates. No section owns an image
    // edge, so a fast jump or reverse scroll lands on the same composite.
    const scenery = [
      ['.sands', '#events', 0.4],
      ['.infinity', '#pre-events', 0.5],
    ] as const
    for (const [layer, trigger, opacity] of scenery) {
      const direction = layer === '.infinity' ? -1 : 1
      const crossing = gsap.timeline({
        defaults: { ease: 'sine.inOut' },
        scrollTrigger: {
          trigger,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      })
      crossing
        .to(layer, { autoAlpha: opacity, duration: 0.4 }, 0)
        .to(layer, { autoAlpha: 0, duration: 0.4 }, 0.6)
        .fromTo(
          layer,
          { scaleX: direction * 1.12, scaleY: 1.12 },
          { scaleX: direction, scaleY: 1, duration: 1, ease: 'none' },
          0,
        )
    }
    gsap.fromTo(
      '.range',
      { scale: 1.16, yPercent: 4 },
      {
        scale: 1,
        yPercent: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: 'main',
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: true,
        },
      },
    )
    gsap.to('.strata', {
      autoAlpha: 0.65,
      ease: 'sine.inOut',
      scrollTrigger: {
        trigger: '.sun',
        start: 'top bottom',
        end: 'max',
        scrub: true,
      },
    })
    gsap.utils.toArray<HTMLElement>('.block, .schedule').forEach((el, i) => {
      const targets = el.querySelectorAll(
        ':scope > .section-head, :scope > h2, .about-body h2, .runway > div > h2, :scope > .tag, :scope > .mail',
      )
      const scene = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 95%',
          end: 'clamp(top 20%)',
          scrub: 0.4,
        },
      })
      if (targets.length)
        scene.from(
          targets,
          {
            y: 68,
            opacity: 0,
            rotateX: -43,
            duration: 0.65,
          },
          0,
        )
      const art = el.querySelector('.selector,.hypercube,:scope > .field')
      if (art)
        scene.from(
          art,
          {
            scale: 0.26,
            rotate: i % 2 ? -65 : 65,
            yPercent: 28,
            opacity: 0,
            duration: 1,
          },
          0,
        )
      const text = el.querySelectorAll(
        '.event-copy,.soon,.lead,.details > *, :scope > .dates button',
      )
      if (text.length)
        scene.from(
          text,
          { y: 55, opacity: 0, duration: 0.65, stagger: 0.08 },
          0.05,
        )
    })
    gsap.to('.selector .planes', {
      rotation: 100,
      ease: 'none',
      scrollTrigger: {
        trigger: '#events',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    })
    gsap.from('.partner', {
      rotationY: 85,
      opacity: 0,
      scale: 0.75,
      stagger: 0.07,
      scrollTrigger: {
        trigger: '.logos',
        start: 'top 94%',
        end: 'clamp(top 50%)',
        scrub: 0.38,
      },
    })
    gsap.from('.dates', {
      clipPath: 'inset(0 100% 0 -2%)',
      scrollTrigger: {
        trigger: '.dates',
        start: 'top 92%',
        end: 'top 55%',
        scrub: 0.38,
      },
    })
    gsap.to('.partner svg', {
      rotation: 145,
      ease: 'none',
      stagger: 0.06,
      scrollTrigger: {
        trigger: '.partners',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    })
    gsap.from('.reel', {
      rotationX: -38,
      rotationY: 27,
      yPercent: 28,
      opacity: 0,
      scale: 0.65,
      scrollTrigger: {
        trigger: '.gallery',
        start: 'top 78%',
        end: 'top 17%',
        scrub: 0.35,
      },
    })
    gsap.from('.stats div', {
      y: 75,
      opacity: 0,
      stagger: 0.12,
      scrollTrigger: {
        trigger: '.stats',
        start: 'top 90%',
        end: 'top 55%',
        scrub: 0.45,
      },
    })
    gsap.from('.last-word', {
      scale: 0.58,
      yPercent: 82,
      rotationX: 68,
      scrollTrigger: {
        trigger: 'footer',
        start: 'top 70%',
        end: 'clamp(bottom bottom)',
        scrub: 0.4,
      },
    })
    gsap.utils.toArray<HTMLElement>('.passage').forEach((el) => {
      const crossing = gsap.timeline({
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.35,
        },
      })
      const iris = el.querySelector('.iris')
      if (iris) {
        const sun = el.classList.contains('sun')
        crossing.fromTo(
          el.querySelectorAll('i'),
          {
            z: -600,
            opacity: 0,
            rotationY: sun ? -95 : 0,
            rotation: -60,
          },
          {
            z: 430,
            opacity: 1,
            rotationY: sun ? 105 : 0,
            rotation: 135,
            duration: 0.76,
            stagger: 0.03,
            ease: 'sine.inOut',
          },
          0,
        )
      } else {
        const direction = el.classList.contains('fold') ? -1 : 1
        crossing
          .fromTo(
            el.querySelectorAll('path'),
            { x: -300 * direction, scaleY: 0.05, svgOrigin: '800 100' },
            {
              x: 300 * direction,
              scaleY: 1.35,
              duration: 0.74,
              stagger: 0.009,
              ease: 'sine.inOut',
            },
            0,
          )
          .to(
            el.querySelector('svg'),
            { scaleY: 0.05, duration: 0.36, ease: 'sine.in' },
            0.64,
          )
      }
    })
  })
  return () => {
    cleanupOpening?.()
    observer.disconnect()
    modal.disconnect()
    gsap.ticker.remove(tick)
    scroll.destroy()
    effects.revert()
  }
}
