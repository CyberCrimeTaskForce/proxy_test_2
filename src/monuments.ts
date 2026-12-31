import * as T from 'three'

// Contours measured in the 1672 × 941 art plate, clockwise from the apex.
// Keeping the four corners independently preserves the original perspective.
type Rim = [number, number, number, number, number, number, number, number]
const gates: [Rim, Rim][] = [
  [
    [1276, 53, 1599, 357, 1257, 714, 918, 396],
    [1257, 225, 1449, 378, 1260, 571, 1090, 375],
  ],
  [
    [1260, 236, 1428, 385, 1264, 565, 1107, 391],
    [1251, 294, 1378, 402, 1261, 525, 1145, 407],
  ],
  [
    [1254, 303, 1370, 405, 1264, 517, 1155, 410],
    [1255, 337, 1340, 409, 1261, 490, 1181, 419],
  ],
  [
    [1255, 341, 1337, 409, 1261, 488, 1184, 420],
    [1256, 361, 1317, 417, 1256, 473, 1200, 425],
  ],
  [
    [1257, 366, 1314, 419, 1256, 470, 1203, 426],
    [1257, 378, 1307, 422, 1254, 465, 1211, 429],
  ],
]

function gateGeometry([edge, hole]: [Rim, Rim], depth: number) {
  const vertices: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  // The front, bevel, inside walls, back and outer walls share boundaries
  // but have independent normals. The front is UV-mapped to the stone plate.
  const profile = [
    [0, 0.4],
    [0.022, 0.5],
    [0.47, 0.5],
    [0.5, 0.47],
    [0.97, -0.25],
    [1, -0.31],
    [1, -0.47],
    [0.97, -0.5],
    [0.03, -0.5],
    [0, -0.44],
    [0, 0.4],
  ]
  for (let j = 0; j < profile.length - 1; j++) {
    for (let k = 0; k < 4; k++) {
      const start = vertices.length / 3
      for (const [step, corner] of [
        [0, k],
        [0, (k + 1) % 4],
        [1, (k + 1) % 4],
        [1, k],
      ]) {
        const [u, z] = profile[j + step]
        const x = T.MathUtils.lerp(edge[2 * corner], hole[2 * corner], u)
        const y = T.MathUtils.lerp(
          edge[2 * corner + 1],
          hole[2 * corner + 1],
          u,
        )
        vertices.push(x - 1258, 388 - y, z * depth)
        const side = j >= 5
        uv.push(
          side ? (x - 38) / 1672 : x / 1672,
          1 - (side ? y + 14 : y) / 941,
        )
      }
      indices.push(start, start + 2, start + 1, start, start + 3, start + 2)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// An elliptical cross-section twists around a closed figure eight. Parallel
// transport keeps the broad faces continuous over both crossings.
function infinityGeometry() {
  const curve = new T.CatmullRomCurve3(
    Array.from({ length: 128 }, (_, i) => {
      const a = (i * Math.PI) / 64
      return new T.Vector3(
        312 * Math.cos(a),
        152 * Math.sin(2 * a),
        91 * Math.sin(a),
      )
    }),
    true,
  )
  const rows = 400,
    cols = 36,
    frame = curve.computeFrenetFrames(rows, true)
  const geo = new T.PlaneGeometry(1, 1, cols, rows)
  for (let i = 0; i <= rows; i++) {
    const a = (2 * Math.PI * i) / rows
    const center = curve.getPointAt(i / rows)
    const twist = 2 * a + 0.38 * Math.sin(a * 2)
    for (let j = 0; j <= cols; j++) {
      const b = (j * 2 * Math.PI) / cols
      const x = 84 * Math.cos(b),
        y = 45 * Math.sin(b)
      const p = center
        .clone()
        .addScaledVector(
          frame.normals[i],
          x * Math.cos(twist) - y * Math.sin(twist),
        )
        .addScaledVector(
          frame.binormals[i],
          x * Math.sin(twist) + y * Math.cos(twist),
        )
      geo.attributes.position.setXYZ(i * (cols + 1) + j, p.x, p.y, p.z)
    }
  }
  geo.computeVertexNormals()
  return geo
}

// Revolve closed profiles so that the cut planes are visible as slabs part.
function slab(j: number) {
  const r = 272,
    delta = (2 * r) / 11,
    mid = (j - 5) * delta
  const y = delta * 0.45
  const radius = (h: number) => Math.sqrt(Math.max(0, r * r - (mid + h) ** 2))
  const points = [new T.Vector2(0, -y), new T.Vector2(radius(-y) - 6, -y)]
  for (let i = 0; i <= 8; i++) {
    const h = (y - 3) * (i / 4 - 1)
    points.push(new T.Vector2(radius(h), h))
  }
  points.push(new T.Vector2(radius(y) - 6, y), new T.Vector2(0, y))
  const g = new T.LatheGeometry(points, 144)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      h = pos.getY(i)
    const ridge =
      0.012 * Math.sin(x * 0.23 + j) * Math.cos(z * 0.085) +
      0.009 * Math.sin(z * 0.11 + h)
    pos.setXYZ(i, x * (1 + ridge), h + ridge * 74, z * (1 + ridge))
  }
  g.computeVertexNormals()
  return g
}

function mineral(texture: T.Texture, mode: number) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      plate: { value: texture },
      kind: { value: mode },
      time: { value: 0 },
    },
    vertexShader: `
      varying vec2 st;
      varying vec3 N, P;
      void main(){
        st=uv;P=position;
        N=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D plate;
      uniform float kind,time;
      varying vec2 st;
      varying vec3 N,P;
      void main(){
        vec3 n=normalize(N);
        if(n.z<0.)n=-n;
        vec3 light=normalize(vec3(-.58,.91,-.15));
        float key=dot(light,n);
        float rim=pow(1.-abs(n.z),3.);
        vec3 gold=vec3(1.,.48,.106);
        vec3 col=texture2D(plate,st).rgb;
        if(kind<.5){
          col*=.98+.12*key;
          col+=gold*rim*.06;
        }else{
          vec2 uv=.00051*vec2(P.x+.65*P.z,P.y+.3*P.z);
          vec3 grain=texture2D(plate,vec2(.735,.775)+.118*fract(uv*3.)).rgb;
          vec3 env=texture2D(plate,vec2(.74,.56)+reflect(vec3(0.,0.,-1.),n).xy*.225).rgb;
          if(kind<1.5){
            float v=st.x*150.796+st.y*12.566;
            float groove=.5+.5*cos(v);
            float ridge=smoothstep(.92,.99,groove);
            float spec=pow(max(0.,dot(n,normalize(vec3(-.38,.68,.67)))),15.);
            col=vec3(.05,.037,.025)+env*.34+grain*.19+gold*max(0.,key)*.45;
            col*=.55+.44*groove;
            col+=gold*(rim*.98+ridge*(.15+.35*max(0.,key))+.36*spec);
            col+=vec3(1.,.91,.67)*spec*.51;
          }else{
            float face=pow(abs(n.y),3.);
            float heat=pow(abs(P.y)/22.5,7.);
            col=(vec3(.048,.019,.012)+grain*.56)*(.6+.85*key)+rim*gold*.82;
            col+=gold*heat*(.11+face*.45)*(.85+.15*cos(time*1.8));
            col+=vec3(.9,.14,.015)*face*.45;
          }
        }
        gl_FragColor=vec4(col,1.);
      }`,
  })
}

// Grain streams start just behind the sloping lower edge. Gravity separates
// each wisp, and wind moves the lighter grains furthest from the source.
function fallingSand() {
  const streams = [
    -277, -253, -238, -217, -113, -94, -73, -66, 68, 87, 119, 145, 158, 213,
    226,
  ]
  const points = new T.BufferGeometry()
  const seeds = new T.BufferAttribute(new Float32Array(18000 * 3), 3)
  for (let i = 0; i < seeds.count; i++) {
    const x = streams[i % streams.length]
    seeds.setXYZ(
      i,
      x + (Math.random() + Math.random() - 1) * 13,
      Math.random(),
      Math.random(),
    )
  }
  points.setAttribute('position', seeds)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time: { value: 0 }, pixel: { value: 1 } },
    vertexShader: `
      uniform float time,pixel;
      varying float alpha,light;
      void main(){
        float x=position.x;
        float speed=position.z;
        float life=fract(position.y+time*(.29+.22*speed));
        float fall=life*(.28+life*.72);
        float y=-308.+abs(x)*(x<0.?.94:1.04);
        float height=min(200.+speed*110.,y+420.);
        float wind=fall*(16.*speed-19.+sin(.8*time+x*.05)*6.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(x+wind,y-height*fall,-44.,1.);
        gl_PointSize=clamp(pixel*(1.8+2.7*speed),1.2,6.);
        alpha=(1.-smoothstep(.15,1.,life))*.22;
        light=pow(speed,9.);
      }`,
    fragmentShader: `
      varying float alpha,light;
      void main(){
        vec2 p=gl_PointCoord-.5;
        p.x*=2.;
        gl_FragColor=vec4(mix(vec3(.13,.043,.009),vec3(.98,.56,.18),light),
          alpha*max(0.,1.-2.*length(p)));
      }`,
  })
  const sand = new T.Points(points, material)
  sand.frustumCulled = false
  return sand
}

export function makeMonuments(plate: T.Texture) {
  const materials = [0, 1, 2].map((i) => mineral(plate, i))
  const groups = materials.map(() => new T.Group())
  const frames = gates.map((pair, i) => {
    const mesh = new T.Mesh(
      gateGeometry(pair, [126, 61, 40, 26, 18][i]),
      materials[0],
    )
    groups[0].add(mesh)
    return mesh
  })
  const sand = fallingSand()
  frames[0].add(sand)
  const loop = new T.Mesh(infinityGeometry(), materials[1])
  groups[1].add(loop)
  const layers = Array.from({ length: 11 }, (_, i) => {
    const mesh = new T.Mesh(slab(i), materials[2])
    groups[2].add(mesh)
    return mesh
  })
  const core = new T.Mesh(
    new T.SphereGeometry(238, 48, 32),
    new T.MeshBasicMaterial({ color: 0xff7216 }),
  )
  groups[2].add(core)
  function pose(t: number, scroll: number, mouse: T.Vector2) {
    const pull = scroll * scroll
    frames.forEach((frame, i) => {
      const drift = Math.sin(t * 0.67 + i * 0.67)
      frame.position.set(0, drift * (i + 3), -i * 108)
      frame.rotation.set(
        0.04 * Math.sin(t * 0.46 + i) + mouse.y * 0.17,
        0.11 * mouse.x + 0.04 * drift,
        0.012 * drift * (i + 1) +
          (i % 2 ? -1 : 1) * (pull * 1.3 + mouse.x * i * 0.047),
      )
      frame.scale.setScalar(1 + pull * (6 - i) * 0.45)
    })
    loop.rotation.set(
      0.16 * Math.sin(t * 0.43) + mouse.y * 0.36,
      0.17 * Math.sin(t * 0.38) + mouse.x * 0.52,
      0.1 + pull * 2.1,
    )
    layers.forEach((mesh, i) => {
      mesh.position.y = (i - 5) * (52 + scroll * 52 + 1.6 * Math.sin(t * 0.84))
      mesh.rotation.y = t * 0.12 * (i % 2 === 0 ? 1 : -1)
      mesh.position.x =
        (i - 5) * (mouse.x * 8 + Math.cos(i + 0.75 * t) * 1.5 + pull * 19)
    })
    groups[2].rotation.set(
      0.1 * Math.sin(t * 0.41) + mouse.y * 0.28,
      0.18,
      mouse.x * 0.2 + pull * 1.84,
    )
    materials[2].uniforms.time.value = t
    sand.material.uniforms.time.value = t
    sand.material.uniforms.pixel.value =
      Math.min(1.65, devicePixelRatio) * Math.min(1, innerHeight / 940)
  }
  function dispose() {
    for (const mesh of [...frames, loop, ...layers, core])
      mesh.geometry.dispose()
    sand.geometry.dispose()
    sand.material.dispose()
    core.material.dispose()
    materials.forEach((mat) => mat.dispose())
  }
  return { groups, pose, dispose }
}
