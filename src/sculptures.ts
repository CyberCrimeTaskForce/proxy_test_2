import * as T from 'three'

// Two closed ribbons. A fourth coordinate carries the wave around the knot.
// Turning in XW before the perspective divide changes the apparent weave.
const surface = `
uniform float time, turn4;
uniform bool mobius;
varying vec3 normalEye, eye;
varying vec2 sheet;
const float PI = 3.14159265;
vec3 path(float t) {
  float a = turn4 + .135*sin(.39*time);
  vec4 p = vec4((sin(t)+2.*sin(2.*t))/3., (cos(t)-2.*cos(2.*t))/3.,
                -.41*sin(3.*t), .31*cos(3.*t+.33*time));
  if(mobius) p = vec4(.86*cos(t),.86*sin(t),.26*sin(2.*t),.42*sin(3.*t+.4*time));
  p.xw = mat2(cos(a),sin(a),-sin(a),cos(a))*p.xw;
  return p.xyz/(1.-.24*p.w);
}
vec3 point(float t, float v) {
  vec3 center = path(t);
  vec3 tangent = normalize(path(t+.002)-path(t-.002));
  vec3 n = normalize(vec3(tangent.y,-tangent.x,0.));
  vec3 b = cross(tangent,n);
  float angle = 1.5*t + .4*sin(.43*time) + .55;
  float x = (mobius?.48:.335)*cos(v);
  float y = (mobius?.085:.215)*sin(v);
  return center + (x*cos(angle)-y*sin(angle))*n + (x*sin(angle)+y*cos(angle))*b;
}
void main() {
  float t=uv.x*PI*2., v=(uv.y+uv.x*1.5)*PI*2.;
  vec3 pos = point(t,v);
  vec3 du = point(t+.002,v) - point(t-.002,v);
  vec3 dv = point(t,v+.002) - point(t,v-.002);
  vec4 p = modelViewMatrix * vec4(pos,1.);
  eye = -p.xyz;
  normalEye = normalMatrix * normalize(cross(dv,du));
  sheet = vec2(t,v);
  gl_Position = projectionMatrix*p;
}`

const reflection = `
uniform float heat;
uniform vec2 cursor, resolution;
varying vec3 normalEye, eye;
varying vec2 sheet;
float strip(float x, float w) { return exp(-abs(x)/w); }
float studio(vec3 r) {
  // Reflected softboxes, dark horizon and narrow strip lights.
  float h = r.y + .22*r.x + .12*sin(6.*r.z+3.*r.x);
  float y = r.x + .33*r.z;
  float light = .04 + .08*h + .35*smoothstep(.16,.9,h);
  light += .92*strip(h-.31,.165) + .55*strip(h-.29,.025);
  light += .65*strip(h+.6,.11) + .42*strip(h+.58,.025);
  light += .7*strip(y+.62,.14) + .72*strip(y-.78,.045);
  light += .52*strip(h+.09,.018);
  return light;
}
void main(){
  vec3 V = normalize(eye);
  vec3 N = normalize(normalEye);
  float f = 1.-abs(dot(N,V));
  float phase = sheet.y*76.;
  float detail = 1.-smoothstep(1.,5.,fwidth(phase));
  vec3 d = normalize(cross(dFdx(eye)*dFdy(sheet.y)-dFdy(eye)*dFdx(sheet.y),N));
  vec3 rib = normalize(N + d*.115*sin(phase)*detail);
  float light = studio(reflect(-V,rib));
  float rim = pow(f,3.);
  float occlusion = smoothstep(3.25,5.0,eye.z);
  float groove = .5+.5*cos(phase);
  light = light*(1.-.62*occlusion)*(1.-.72*detail*pow(groove,4.));
  light += .13*pow(1.-groove,6.)*detail + .62*rim;
  float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  light += (grain-.5)*.057;
  vec2 dist = gl_FragCoord.xy/resolution - cursor;
  float shine = heat*exp(-dot(dist,dist)*10.);
  vec3 tint = mix(vec3(1.,.995,.965),vec3(1.32,1.07,.36),shine);
  gl_FragColor = vec4(light*tint + vec3(.014),1.);
}`

export function sculpture() {
  const uniforms = {
    time: {value:0}, turn4: {value:0}, heat: {value:0},
    resolution: {value:new T.Vector2()}, cursor: {value:new T.Vector2()},
    mobius: {value:false},
  }
  const geometry = new T.PlaneGeometry(1,1,360,96)
  const material = new T.ShaderMaterial({
    uniforms, vertexShader:surface, fragmentShader:reflection,
    side:T.DoubleSide,
  })
  const sheet = new T.Mesh(geometry,material)
  sheet.frustumCulled=false

  // Each of the 16 corners connects to one neighbour per axis.
  const corners = Array.from({length:16},()=>new T.Vector3())
  const edges = new T.InstancedMesh(new T.CylinderGeometry(1,1,1,16),material,32)
  const nodes = new T.InstancedMesh(new T.SphereGeometry(.074,20,16),material,16)
  const axis = new T.Vector3(0,1,0)
  const pen = new T.Object3D()
  const line = new T.Vector3()
  const frameMaterial = new T.ShaderMaterial({
    uniforms, fragmentShader:reflection,
    vertexShader:`
      varying vec3 normalEye,eye;
      varying vec2 sheet;
      void main(){
        vec4 pos = modelViewMatrix * instanceMatrix * vec4(position,1.);
        eye = -pos.xyz;
        sheet = vec2(uv.y,uv.x*.5);
        normalEye = normalMatrix * mat3(instanceMatrix)*normal;
        gl_Position=projectionMatrix*pos;
      }`,
  })
  nodes.material=edges.material=frameMaterial
  nodes.frustumCulled=edges.frustumCulled=false
  function project(a:number) {
    const {sin,cos}=Math
    corners.forEach((v,i)=>{
      const [x,y,z,w]=[1,2,4,8].map(bit=>i&bit?1:-1)
      const b=a*.61
      const k=.51/(1-.32*(w*cos(a)+x*sin(a)))
      v.set(x*cos(a)-w*sin(a),y*cos(b)-z*sin(b),z*cos(b)+y*sin(b)).multiplyScalar(k)
      nodes.setMatrixAt(i,pen.matrix.makeTranslation(v))
    })
    let index=0
    corners.forEach((v,i)=>{
      for(let bit=1;bit<=8;bit*=2) {
        if(i&bit) continue
        line.subVectors(corners[i|bit],v)
        pen.position.copy(v).addScaledVector(line,.5)
        pen.scale.set(.034,line.length(),.034)
        pen.quaternion.setFromUnitVectors(axis,line.normalize())
        pen.updateMatrix()
        edges.setMatrixAt(index++,pen.matrix)
      }
    })
    edges.instanceMatrix.needsUpdate=nodes.instanceMatrix.needsUpdate=true
  }
  const group=new T.Group()
  group.add(sheet,edges,nodes)
  function update(view:number,time:number,turn:number) {
    sheet.visible=view!==2
    edges.visible=nodes.visible=view===2
    uniforms.mobius.value=view===1
    uniforms.time.value=time
    uniforms.turn4.value=turn
    if(view===2) project(.32+time*.21+turn)
  }
  function dispose(){
    for(const mesh of [sheet,edges,nodes])mesh.geometry.dispose()
    edges.dispose()
    nodes.dispose()
    material.dispose()
    frameMaterial.dispose()
  }
  return {group,update,uniforms,dispose}
}
