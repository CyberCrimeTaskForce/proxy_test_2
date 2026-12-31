import * as T from 'three'

// The pre-event sculpture changes form every few seconds. Keeping both
// endpoints on the GPU lets an interrupted morph start exactly where it was.
const vertexShader = `
attribute vec3 destination;
attribute float noise;
uniform float progress, size, warmth;
varying vec3 ink;
void main() {
  vec3 point=mix(position,destination,progress);
  point*=1.+.35*sin(3.14159*progress)*noise;
  vec4 p=modelViewMatrix*vec4(point,1.);
  float light=(.55+.4*point.z)*(.24+.76*noise);
  vec3 pigment=mix(vec3(.23,1.31,1.17),vec3(1.6,.52,.2),smoothstep(-.45,.5,p.x+p.y*.5));
  ink=mix(vec3(1.),pigment,warmth)*light;
  gl_PointSize=size*(.6+noise*.85);
  gl_Position=projectionMatrix*p;
}`
const fragmentShader = `
varying vec3 ink;
void main(){
  vec2 s=gl_PointCoord-.5;
  gl_FragColor=vec4(ink,1.-smoothstep(.025,.25,dot(s,s)));
}`

function sample(
  id: number,
  points: T.BufferAttribute,
  rows: number,
  columns: number,
) {
  const { PI, sin, cos } = Math
  const tau = 2 * PI
  let seed = 535
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < points.count; i++) {
    const u = (tau * ((i % columns) + random())) / columns
    const v = (tau * Math.floor(i / columns)) / rows
    let x = 0,
      y = 0,
      z = 0
    if (id === 0 || id === 6) {
      // Closed trefoil and cinquefoil paths, with a twist through the tube.
      const a = (id === 0 ? 3 : 5) * u
      const r = 0.71 + 0.26 * cos(a) + 0.18 * cos(v + u * 4)
      x = r * cos(2 * u)
      y = r * sin(2 * u)
      z = 0.4 * sin(a) + 0.18 * sin(v + u * 4)
    } else if (id === 1 || id === 3) {
      // Stacked, successively rotated square cross-sections.
      const h = v / PI - 1
      const t = (id === 1 ? h * h : h) * 1.35
      const q =
        (id === 1 ? 0.53 + 0.17 * cos(3 * v) : 0.6) /
        Math.max(Math.abs(cos(u)), Math.abs(sin(u)))
      x = q * cos(u + t)
      z = q * sin(u + t)
      y = h * 0.81
    } else if (id === 2 || id === 7) {
      const r =
        id === 2
          ? 0.78 + 0.17 * cos(v * 6 + u * 3) + 0.13 * sin(5 * u)
          : 0.65 + 0.32 * sin(10 * v)
      x = r * cos(u) * sin(v)
      y = r * sin(u) * sin(v)
      z = r * cos(v)
    } else if (id === 4 || id === 5) {
      const t = v / PI - 1
      if (id === 4) {
        x = u / PI - 0.98
        y = t * 0.85
        z = 0.37 * cos(1.6 * u + 2 * t) * sin(v)
      } else {
        const r = 0.74 + 0.38 * t * cos(u * 0.5)
        x = r * cos(u)
        y = r * sin(u)
        z = 0.45 * t * sin(u * 0.5) + 0.2 * cos(3 * u)
      }
    } else {
      const r = 0.66 + 0.24 * cos(7 * u + v) + 0.12 * cos(v)
      x = r * cos(u)
      y = r * sin(u)
      z = 0.29 * sin(v) + 0.16 * cos(7 * u)
    }
    const blur = 0.003 + 0.115 * random() ** 10
    points.setXYZ(
      i,
      x + blur * (random() - 0.5),
      y + blur * (random() - 0.5),
      z + blur * (random() - 0.5),
    )
  }
  points.needsUpdate = true
}
export function mountField(
  canvas: HTMLCanvasElement,
  control: { id: number; warm: boolean; paused: boolean },
) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true })
  const camera = new T.OrthographicCamera(-1.31, 1.31, 1.31, -1.31, 0.1, 10)
  camera.position.z = 4
  const scene = new T.Scene()
  const rows = innerWidth < 740 ? 74 : 140,
    columns = 560
  const size = columns * rows
  const geometry = new T.BufferGeometry()
  const start = new T.BufferAttribute(new Float32Array(size * 3), 3)
  const end = new T.BufferAttribute(new Float32Array(size * 3), 3)
  const noise = new T.BufferAttribute(
    Float32Array.from({ length: size }, Math.random),
    1,
  )
  const sequence = [control.id, 5, 0, 3, 6, 4, 7, 8, 2]
  let id = control.id
  sample(id, end, rows, columns)
  geometry.setAttribute('position', start)
  geometry.setAttribute('destination', end)
  geometry.setAttribute('noise', noise)
  const uniforms = {
    progress: { value: 1 },
    size: { value: 1 },
    warmth: { value: 0 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const cloud = new T.Points(geometry, material)
  cloud.frustumCulled = false
  scene.add(cloud)
  let last = 0,
    time = 0,
    visible = false,
    dirty = true
  const ro = new ResizeObserver(() => {
    const side = Math.min(1200, canvas.clientWidth * devicePixelRatio)
    renderer.setSize(side, side, false)
    uniforms.size.value = side / 340
    dirty = true
  })
  ro.observe(canvas)
  const observer = new IntersectionObserver(
    ([entry]) => (visible = entry.isIntersecting),
  )
  observer.observe(canvas)
  let phase = 1
  renderer.setAnimationLoop((now) => {
    if (!visible || document.hidden) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const u = uniforms
    const next = sequence[Math.floor(time / 5) % sequence.length]
    if (id !== next) {
      for (let j = 0; j < size * 3; j++)
        start.array[j] += (end.array[j] - start.array[j]) * u.progress.value
      start.needsUpdate = true
      id = next
      sample(id, end, rows, columns)
      phase = 0
    }
    const target =
      control.warm || canvas.parentElement?.matches(':hover,:focus-visible')
        ? 1
        : 0
    if (control.paused) {
      if (!dirty && phase === 1 && u.warmth.value === target) return
      phase = 1
      u.warmth.value = target
    } else {
      time += dt
      phase = Math.min(1, phase + dt * 0.86)
      u.warmth.value += (target - u.warmth.value) * dt * 6
    }
    u.progress.value = phase * phase * (3 - 2 * phase)
    cloud.rotation.set(
      0.3 + 0.26 * Math.sin(time * 0.32),
      0.37 + 0.5 * Math.sin(time * 0.24),
      0.4 + time * 0.078,
    )
    renderer.render(scene, camera)
    dirty = false
  })

  return () => {
    renderer.setAnimationLoop(null)
    observer.disconnect()
    ro.disconnect()
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }
}
