import * as T from 'three'
import { vertexShader, fragmentShader } from './sculptures'

export function mount(
  canvas: HTMLCanvasElement,
  control: { view: number; paused: boolean },
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
  })
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const scene = new T.Scene()
  const uniforms = {
    time: { value: 0 },
    phase: { value: control.view },
    scroll: { value: 0 },
    drag: { value: 0 },
    pixel: { value: 1 },
    ratio: { value: 1 },
    energy: { value: 0 },
    cursor: { value: new T.Vector2() },
  }
  const material = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: T.AdditiveBlending,
  })
  const mobile = innerWidth < 700
  const rows = mobile ? 235 : 480,
    cols = mobile ? 640 : 1080
  const positions = new Float32Array(rows * cols * 3),
    seeds = new Float32Array(rows * cols * 3)
  let seed = 77
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < rows * cols; i++) {
    const j = i * 3
    positions[j] = ((i % cols) + random()) / cols
    positions[j + 1] = Math.floor(i / cols) / rows
    seeds[j] = random() * 2 - 1
    seeds[j + 1] = random() * 2 - 1
    seeds[j + 2] = random() * 2 - 1
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3))
  geometry.setAttribute('seed', new T.BufferAttribute(seeds, 3))
  const particles = new T.Points(geometry, material)
  particles.frustumCulled = false
  scene.add(particles)
  let visible = true,
    frame = 0,
    last = 0,
    drag = 0,
    held = false,
    prev = 0,
    energy = 0,
    phase = control.view
  const pointer = new T.Vector2()
  const title = canvas.closest('section')!.querySelector('h1')!
  const modulo = (n: number) => ((n % 3) + 3) % 3
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const dpr = Math.min(2, devicePixelRatio)
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    uniforms.ratio.value = w / h
    uniforms.pixel.value =
      dpr * Math.max(1.06, Math.sqrt((w * h) / (rows * cols)) * 0.94)
    renderer.render(scene, camera)
  }
  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    if (!visible || document.hidden) {
      last = now
      return
    }
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const u = uniforms
    if (modulo(phase) !== control.view)
      phase += control.view === modulo(phase + 1) ? 1 : -1
    if (control.paused) {
      if (u.phase.value === phase && u.energy.value === 0) return
      u.phase.value = phase
      u.energy.value = 0
    } else {
      u.time.value += dt
      u.phase.value += (phase - u.phase.value) * dt * 4.5
      u.cursor.value.lerp(pointer, dt * 6)
      u.energy.value += (energy - u.energy.value) * dt * 5
      u.drag.value += (drag - u.drag.value) * dt * 4
      u.scroll.value +=
        (Math.min(1, scrollY / canvas.clientHeight) - u.scroll.value) * dt * 7
    }
    title.style.setProperty('--travel', String(u.scroll.value))
    renderer.render(scene, camera)
  }
  const observer = new IntersectionObserver(
    ([entry]) => (visible = entry.isIntersecting),
  )
  observer.observe(canvas)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  canvas.onpointermove = (e) => {
    pointer.set(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.offsetY / canvas.clientHeight) * 2,
    )
    energy = 1
    if (held) {
      drag += (e.clientX - prev) * 0.005
      prev = e.clientX
    }
  }
  canvas.onpointerdown = (e) => {
    held = true
    prev = e.clientX
    canvas.setPointerCapture(e.pointerId)
    canvas.onpointermove?.(e)
  }
  canvas.onlostpointercapture = () => (held = false)
  canvas.onpointerleave = () => (energy = 0)
  resize()
  canvas.classList.add('ready')
  frame = requestAnimationFrame(tick)
  return () => {
    cancelAnimationFrame(frame)
    ro.disconnect()
    observer.disconnect()
    canvas.onpointermove =
      canvas.onpointerdown =
      canvas.onlostpointercapture =
      canvas.onpointerleave =
        null
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }
}
