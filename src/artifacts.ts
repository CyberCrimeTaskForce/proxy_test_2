import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// All three objects share the desert light and the same material library.
export function mountArtifacts(
  canvas: HTMLCanvasElement,
  control: { id: number; paused: boolean },
) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 50)
  camera.position.z = 7.4
  const copper = new T.MeshStandardMaterial({
    color: 0xc77946,
    metalness: 0.79,
    roughness: 0.32,
  })
  const basalt = new T.MeshStandardMaterial({
    color: 0x453d38,
    metalness: 0.67,
    roughness: 0.4,
  })
  const steel = new T.MeshStandardMaterial({
    color: 0xaaa5a0,
    metalness: 0.86,
    roughness: 0.24,
  })
  const fire = new T.MeshBasicMaterial({ color: 0xff8b32 })
  const white = new T.MeshBasicMaterial({ color: 0xffebc4 })
  let dirty = true,
    visible = false
  const env = new T.TextureLoader().load('/worlds/dunes.webp', () => {
    dirty = true
  })
  env.colorSpace = T.SRGBColorSpace
  env.mapping = T.EquirectangularReflectionMapping
  scene.environment = env
  scene.environmentIntensity = 1.6
  const lights = [
    [0xffe3ca, 3, 1, 2, 3],
    [0xff7535, 6, 2, -1, -2],
    [0x5ae2d4, 3.7, -4, 2, -2],
  ]
  for (const [color, intensity, x, y, z] of lights) {
    const light = new T.DirectionalLight(color, intensity)
    light.position.set(x, y, z)
    scene.add(light)
  }
  const objects = [new T.Group(), new T.Group(), new T.Group()]
  scene.add(...objects)
  function part(
    parent: T.Object3D,
    geometry: T.BufferGeometry,
    mat: T.Material,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const mesh = new T.Mesh(geometry, mat)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  const box = (x: number, y: number, z: number, r = 0.045) =>
    new RoundedBoxGeometry(x, y, z, 2, r)
  const ring = (r: number, w: number) => new T.TorusGeometry(r, w, 10, 84)
  const sphere = (r: number) => new T.SphereGeometry(r, 24, 18)

  // A sliding 3 × 3 × 3 puzzle, lit from the gaps between pieces.
  const slices = [new T.Group(), new T.Group(), new T.Group()]
  objects[0].add(...slices)
  const tile = box(0.59, 0.59, 0.59),
    face = box(0.447, 0.447, 0.455, 0.024)
  for (let y = -1; y <= 1; y++) {
    slices[y + 1].position.y = y * 0.67
    // Each lit core must turn with its own row or its corners poke through.
    part(slices[y + 1], box(1.67, y ? 0.5 : 0.65, 1.67), fire, 0, -y * 0.07)
    for (let x = -1; x <= 1; x++)
      for (let z = -1; z <= 1; z++) {
        const unit = part(slices[y + 1], tile, basalt, x * 0.67, 0, z * 0.67)
        const mat = (x + y + z + 3) % 3 === 0 ? copper : steel
        if (z) part(unit, face, mat, 0, 0, z * 0.08)
        if (x) part(unit, face, mat, x * 0.08, 0, 0)
        if (y) part(unit, face, mat, 0, y * 0.08, 0)
      }
  }

  // Armoured walker with a tracked optical head, hip servos and paired limbs.
  const bot = objects[1]
  const head = new T.Group()
  head.position.y = 0.36
  bot.add(head)
  part(head, box(1.61, 1.06, 1.17, 0.28), copper)
  part(head, box(1.46, 0.77, 0.34, 0.16), basalt, 0, 0, 0.475)
  for (const side of [-1, 1]) {
    part(
      head,
      box(0.46, 0.097, 0.09),
      fire,
      side * 0.32,
      0.03,
      0.637,
    ).rotation.z = side * 0.2
    part(
      head,
      box(0.34, 0.028, 0.1),
      white,
      side * 0.32,
      0.03,
      0.644,
    ).rotation.z = side * 0.2
    const ear = part(
      head,
      new T.CylinderGeometry(0.31, 0.31, 0.15, 32),
      steel,
      side * 0.8,
    )
    ear.rotation.z = Math.PI / 2
    part(head, ring(0.2, 0.026), fire, side * 0.875).rotation.y = Math.PI / 2
    for (let j = -1; j <= 1; j++)
      part(
        head,
        box(0.046, 0.088, 0.15),
        basalt,
        side * 0.19 + j * 0.063,
        0.497,
        0.24,
      )
  }
  part(bot, box(1.28, 0.79, 1.24, 0.21), basalt, 0, -0.4)
  part(bot, ring(0.2, 0.048), copper, 0, -0.39, 0.62)
  part(bot, sphere(0.132), fire, 0, -0.39, 0.62)
  const legs: T.Group[] = []
  for (const side of [-1, 1])
    for (const z of [-1, 1]) {
      const hip = new T.Group()
      bot.add(hip)
      hip.position.set(side * 0.56, -0.35, z * 0.4)
      hip.rotation.y = -side * z * 0.51
      const arm = part(hip, box(0.84, 0.234, 0.32), steel, side * 0.35, 0.14)
      arm.rotation.z = side * 0.42
      part(hip, sphere(0.217), basalt, side * 0.7, 0.28)
      part(hip, ring(0.139, 0.03), fire, side * 0.7, 0.28, 0.166)
      const foot = part(
        hip,
        new T.CylinderGeometry(0.21, 0.07, 1.26, 6),
        copper,
        side * 0.88,
        -0.26,
      )
      foot.rotation.z = side * 0.33
      part(hip, sphere(0.12), basalt, side * 1.08, -0.84)
      legs.push(hip)
    }

  // Nested gimbals with independent axes and a faceted luminous core.
  const gyros = Array.from({ length: 4 }, (_, i) => {
    const g = new T.Group(),
      r = 1.46 - i * 0.25
    objects[2].add(g)
    part(g, ring(r, 0.065), i % 2 ? steel : copper)
    part(g, ring(r - 0.084, 0.012), fire)
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6
      part(
        g,
        box(0.036, 0.105, 0.15, 0.012),
        j % 3 === 0 ? fire : basalt,
        r * Math.cos(a),
        r * Math.sin(a),
      ).rotation.z = a - Math.PI / 2
    }
    return g
  })
  const seed = part(objects[2], new T.IcosahedronGeometry(0.52, 0), copper)
  const edges = new T.LineSegments(
    new T.EdgesGeometry(seed.geometry),
    new T.LineBasicMaterial({ color: 0xffde89 }),
  )
  seed.add(edges)

  const resize = new ResizeObserver(() => {
    const s = Math.min(canvas.clientWidth * devicePixelRatio, 940)
    renderer.setSize(s, s, false)
    dirty = true
  })
  const observer = new IntersectionObserver(
    ([e]) => (visible = e.isIntersecting),
  )
  observer.observe(canvas)
  resize.observe(canvas)
  let time = 0,
    last = 0,
    current = -1
  const pointer = new T.Vector2(),
    target = new T.Vector2()
  function move(e: PointerEvent) {
    const bounds = canvas.getBoundingClientRect()
    target.set(
      (e.clientX - bounds.left) / bounds.width - 0.5,
      (e.clientY - bounds.top) / bounds.height - 0.5,
    )
  }
  function leave() {
    target.set(0, 0)
  }
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerleave', leave)
  const scales = [0, 0, 0]
  renderer.setAnimationLoop((now) => {
    if (
      !visible ||
      document.hidden ||
      (!dirty && current === control.id && control.paused)
    )
      return
    dirty = false
    const dt = control.paused ? 0 : Math.min(0.06, (now - last) / 1000)
    last = now
    time += dt
    current = control.id
    pointer.lerp(target, 1 - Math.exp(-dt * 6))
    const t = time
    objects.forEach((model, i) => {
      const goal = i === current ? 1 : 0
      scales[i] = control.paused
        ? goal
        : T.MathUtils.lerp(scales[i], goal, 1 - Math.exp(-dt * (goal ? 6 : 10)))
      model.visible = scales[i] > 0.004
      model.scale.setScalar(Math.max(0.001, scales[i]))
      model.position.y = 0.07 * Math.sin(t * 1.3)
      model.rotation.set(
        0.3 + pointer.y * 0.62,
        (1 - scales[i]) * 3.25 + pointer.x * 0.96,
        0,
      )
    })
    objects[0].rotation.x += 0.19
    objects[0].rotation.y += 0.62 + t * 0.19
    objects[0].rotation.z = 0.1
    slices[0].rotation.y = 0.785 * (1 - Math.cos(t * 0.85))
    slices[2].rotation.y = -0.785 * (1 - Math.cos(t * 1.18))
    bot.rotation.y += -0.24 + 0.24 * Math.sin(0.8 * t)
    head.rotation.y = 0.24 * Math.sin(t * 1.1) + pointer.x
    head.rotation.x = 0.09 * Math.cos(t * 1.7)
    legs.forEach(
      (hip, i) =>
        (hip.rotation.z = 0.09 * Math.sin(t * 2.6 + (i % 2) * Math.PI)),
    )
    gyros.forEach((g, i) =>
      g.rotation.set(i * 0.92 + t * 0.18, i * 1.6 - t * 0.28, t * 0.48),
    )
    seed.rotation.set(t * 0.4, t * 0.64, 0)
    renderer.render(scene, camera)
  })
  return () => {
    renderer.setAnimationLoop(null)
    observer.disconnect()
    resize.disconnect()
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerleave', leave)
    const meshes = new Set<T.BufferGeometry>()
    scene.traverse((node) => {
      if (node instanceof T.Mesh) meshes.add(node.geometry)
    })
    meshes.forEach((g) => g.dispose())
    edges.geometry.dispose()
    edges.material.dispose()
    for (const mat of [basalt, copper, steel, fire, white, env]) mat.dispose()
    renderer.dispose()
  }
}
