import * as T from 'three'
import { makeMonuments } from './monuments'
import { vertexShader, fragmentShader } from './sculptures'

// Normalized positions keep the outermost fragments clear of the wordmark.
// Depth varies independently, so near fragments cross the horizon faster.
const shards = [
  [-0.29, -0.07, 0.009],
  [-0.35, 0.23, 0.012],
  [-0.43, 0.28, 0.006],
  [-0.24, 0.34, 0.007],
  [-0.51, -0.14, 0.006],
  [-0.27, -0.22, 0.012],
  [-0.32, -0.19, 0.004],
  [0.14, -0.29, 0.009],
  [0.29, -0.19, 0.017],
  [0.38, -0.05, 0.009],
  [0.36, 0.18, 0.014],
  [0.24, 0.33, 0.005],
  [-0.32, 0.16, 0.004],
  [0.41, 0.1, 0.004],
  [0.33, -0.23, 0.005],
  [-0.22, -0.27, 0.005],
]

export function mount(
  canvas: HTMLCanvasElement,
  control: { view: number; paused: boolean },
) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const vista = canvas.parentElement!
  const surface = vista.querySelector<HTMLImageElement>('.dunes')!
  const fallback = vista.querySelector<HTMLImageElement>('.poster')!
  renderer.autoClear = false
  const stage = new T.Scene()
  const gateCamera = new T.OrthographicCamera(-836, 836, 470.5, -470.5, 1, 4000)
  gateCamera.position.z = 1700
  const texture = new T.Texture(fallback)
  const monuments = makeMonuments(texture)
  stage.add(...monuments.groups)
  let ready = false,
    disposed = false
  Promise.all([surface.decode(), fallback.decode()])
    .then(() => {
      if (disposed) return
      texture.needsUpdate = true
      ready = dirty = true
    })
    .catch(() => {
      /* Keep the original hero poster when decoding fails. */
    })

  const camera = new T.PerspectiveCamera(45, 1, 0.1, 30)
  camera.position.z = 4
  const scene = new T.Scene()
  let seed = 329
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const light = new T.DirectionalLight(0xffab57, 5)
  light.position.set(-1, 1, -1)
  scene.add(light, new T.HemisphereLight(0xffcb93, 0xf48847, 0.68))
  const rock = new T.MeshStandardMaterial({
    color: 0x693c27,
    flatShading: true,
    roughness: 0.79,
  })
  const fragments = shards.map(() => {
    const geo = new T.DodecahedronGeometry(1, 1)
    const p = geo.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const r = 1 + 0.22 * Math.sin(x * 12 + z * 3) * Math.cos(y * 18 - z * 4)
      p.setXYZ(i, x * r * 0.65, y * r, z * r * 0.8)
    }
    geo.computeVertexNormals()
    const mesh = new T.Mesh(geo, rock)
    scene.add(mesh)
    return { mesh, depth: random() * 1.7 - 0.8, phase: random() * Math.PI * 2 }
  })
  const time = { value: 0 }
  const dust = new T.BufferGeometry()
  const points = Float32Array.from({ length: 3000 * 3 }, random)
  dust.setAttribute('position', new T.BufferAttribute(points, 3))
  // Keep the alpha already in the canvas. Adding alpha along with the
  // light would make dense particle trails obscure the landscape.
  const glow = {
    transparent: true,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.SrcAlphaFactor,
    blendDst: T.OneFactor,
    blendSrcAlpha: T.ZeroFactor,
    blendDstAlpha: T.OneFactor,
  } as const
  const dustMat = new T.ShaderMaterial({
    uniforms: { time, ratio: { value: 1 }, tint: { value: new T.Color() } },
    vertexShader: `
      uniform float time,ratio;
      varying float intensity;
      void main(){
        vec3 a=position;
        float z=a.z*a.z;
        float t=time*(.02+z*.05);
        vec3 pos=vec3(fract(a.x+t*.35)*10.-5.,fract(a.y+t*.22)*5.-2.5,z*3.-1.);
        pos.y+=sin(3.*pos.x+t+50.*z)*.07;
        intensity=(.32+.29*sin(time*1.6+120.*a.x))*(.25+.65*z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
        gl_PointSize=ratio*(1.25+4.5*z*z);
      }`,
    fragmentShader: `
      uniform vec3 tint;
      varying float intensity;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(tint,intensity*pow(max(0.,1.-2.*d),2.));
      }`,
    ...glow,
  })
  const motes = new T.Points(dust, dustMat)
  motes.frustumCulled = false
  scene.add(motes)
  const point = new T.Vector2(),
    cursor = new T.Vector2()
  // The three landscapes share a single particle mesh. Each row is a
  // parametric strand, or one of the 32 edges when projected from 4D.
  const rows = innerWidth < 760 ? 64 : 128,
    cols = 256
  const strands = new T.BufferGeometry()
  const uv = new T.BufferAttribute(new Float32Array(rows * cols * 3), 3)
  for (let i = 0; i < uv.count; i++)
    uv.setXYZ(i, (i % cols) / cols, Math.floor(i / cols) / rows, 0)
  strands.setAttribute('position', uv)
  strands.setAttribute(
    'seed',
    new T.BufferAttribute(
      Float32Array.from({ length: uv.count * 3 }, () => random() * 2 - 1),
      3,
    ),
  )
  const uniforms = {
    time,
    pixel: { value: 1 },
    scroll: { value: 0 },
    phase: { value: 2 },
    energy: { value: 0 },
    cursor: { value: new T.Vector2() },
  }
  const ink = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    ...glow,
  })
  const sculpture = new T.Points(strands, ink)
  sculpture.frustumCulled = false
  scene.add(sculpture)
  let dirty = true,
    visible = false,
    mobile = false,
    aspect = 1,
    last = 0,
    view = -1,
    phase = 2
  function move(e: PointerEvent) {
    point.set(
      e.clientX / innerWidth - 0.5,
      0.5 - e.clientY / canvas.clientHeight,
    )
  }
  function reset() {
    point.set(0, 0)
  }
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    mobile = matchMedia('(max-width:640px), (max-aspect-ratio:1/1)').matches
    // Use layout dimensions rather than transformed bounds during the scroll zoom.
    const sky = surface.parentElement!
    const left = mobile ? w / 2 - 0.75 * surface.clientWidth : sky.offsetLeft
    const ux = 1672 / (surface.clientWidth || w)
    const uy = 941 / (surface.clientHeight || h)
    gateCamera.left = -left * ux - 1258
    gateCamera.right = gateCamera.left + w * ux
    gateCamera.top = sky.offsetTop * uy + 388
    gateCamera.bottom = gateCamera.top - h * uy
    gateCamera.updateProjectionMatrix()
    aspect = w / h
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    const ratio = Math.min(window.devicePixelRatio, 1.65)
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    dustMat.uniforms.ratio.value = ratio
    uniforms.pixel.value = ratio
    dirty = true
  })
  const weights = [1, 0, 0]
  const observer = new IntersectionObserver(
    ([entry]) => (visible = entry.isIntersecting),
  )
  // The canvas now stays in the viewport. Pause it once the hero has left.
  observer.observe(document.getElementById('home')!)
  resize.observe(canvas)
  resize.observe(surface)
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerdown', move)
  document.addEventListener('pointerleave', reset)
  renderer.setAnimationLoop((now) => {
    if (
      !visible ||
      document.hidden ||
      (!dirty && view === control.view && control.paused)
    )
      return
    const dt = control.paused ? 0 : Math.min((now - last) / 1000, 0.05)
    last = now
    dirty = false
    if (view !== control.view) {
      view = control.view
      const dest = [2, 1, 0][view]
      phase = dest + 3 * Math.round((uniforms.phase.value - dest) / 3)
    }
    uniforms.phase.value = control.paused
      ? phase
      : T.MathUtils.lerp(uniforms.phase.value, phase, 1 - Math.exp(-dt * 4))

    time.value += dt
    const t = time.value
    const h = 8 * Math.tan(Math.PI / 8)
    cursor.lerp(point, 1 - Math.exp(-dt * 4))
    const progress = control.paused
      ? 0
      : Math.min(1, scrollY / canvas.clientHeight)
    camera.position.set(cursor.x * 0.24, cursor.y * 0.19, 4 - progress * 1.65)
    const size = mobile ? 0.5 : Math.min(aspect / 1.78, 1)
    const centerX = mobile ? 0 : aspect * 0.5 - Math.min(aspect, 1.93) * 0.253
    const centerY = mobile ? 0.205 : 0.06
    const dx = cursor.x * aspect - centerX,
      dy = cursor.y - centerY
    const near = Math.max(0, 1 - Math.hypot(dx, dy) / (0.35 * size))
    uniforms.energy.value = near * near
    uniforms.scroll.value = progress
    uniforms.cursor.value.set(dx * near, dy * near)
    sculpture.scale.setScalar(
      h * size * (0.14 + near * 0.065 + progress * 0.48),
    )
    sculpture.rotation.z = progress * 1.25
    sculpture.position.set(
      h * centerX + camera.position.x,
      h * centerY + camera.position.y,
      0,
    )
    dustMat.uniforms.tint.value.setHex([0xffb266, 0x64dbcd, 0xff8847][view])
    light.color.setHex([0xffad5d, 0x8dfae9, 0xff7739][view])
    fragments.forEach(({ mesh, depth, phase }, i) => {
      const [x, y, r] = shards[i]
      const a =
        phase + t * 0.23 + ((2 - uniforms.phase.value) * 2 * Math.PI) / 3
      const scale = h * (1 - depth / 4)
      mesh.scale.setScalar(r * size * scale)
      mesh.position.set(
        (centerX + size * (x + 0.018 * Math.cos(a))) * scale,
        (centerY + size * (y + 0.021 * Math.sin(a))) * scale,
        depth + 0.08 * Math.cos(a),
      )
      mesh.rotation.set(a, 0.7 * a + cursor.x, i + a * 0.34 + cursor.y)
    })
    renderer.clear()
    if (ready) {
      monuments.pose(t, progress, cursor)
      monuments.groups.forEach((group, i) => {
        const aim = i === view ? 1 : 0
        const amount = control.paused
          ? aim
          : T.MathUtils.lerp(weights[i], aim, 1 - Math.exp(-dt * 4.6))
        weights[i] = amount
        group.visible = amount > 0.012
        group.scale.setScalar(
          Math.max(0.001, amount) * (1 + progress * progress * 0.9),
        )
        group.rotation.y = (1 - amount) * (aim ? -1 : 1) * 1.75
        group.position.y = Math.sin(t * 0.63) * 6 + progress * 36
      })
      renderer.render(stage, gateCamera)
      renderer.clearDepth()
      if (!vista.classList.contains('live')) vista.classList.add('live')
    }
    renderer.render(scene, camera)
  })
  return () => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerdown', move)
    document.removeEventListener('pointerleave', reset)
    disposed = true
    monuments.dispose()
    texture.dispose()
    vista.classList.remove('live')
    strands.dispose()
    ink.dispose()
    renderer.setAnimationLoop(null)
    fragments.forEach(({ mesh }) => mesh.geometry.dispose())
    rock.dispose()
    dustMat.dispose()
    dust.dispose()
    resize.disconnect()
    observer.disconnect()
    renderer.dispose()
  }
}
