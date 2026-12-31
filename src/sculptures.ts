import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Radiance of a machined rail. Narrow strips of light catch the bevels,
// while the inset channels reflect the core and the surrounding sky.
const alloy = new T.ShaderMaterial({
 vertexShader:`
 varying vec3 n,p,local;
 void main(){
  local=position;
  n=normalize(normalMatrix*normal);
  p=(modelViewMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*vec4(p,1.);
 }`,
 fragmentShader:`
 varying vec3 n,p,local;
 float noise(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
 void main(){
  vec3 N=normalize(n), V=normalize(-p), R=reflect(-V,N);
  float x=min(abs(local.x),abs(local.y))*2.;
  float y=local.z;
  float grain=noise(gl_FragCoord.xy);
  float side=step(abs(local.x),abs(local.y));
  float rim=pow(1.-abs(dot(N,V)),2.);
  float bands=.5+.5*cos(x*21.+sin(y*11.+x*3.));
  float stripe=pow(bands,6.);
  float t=dot(R,vec3(-.48,.75,.41))+.09*sin(y*7.+p.x*3.)+.11*stripe;
  float sun=pow(max(0.,1.-abs(t-.33)),8.)+.55*pow(max(0.,1.-abs(t+.7)),15.);
  float heat=clamp(.4-.42*N.y+.34*N.x+.2*sin(6.*y-p.x*3.),0.,1.);
  vec3 silver=vec3(.48,.93,1.);
  vec3 fire=vec3(1.,.32,.085);
  vec3 env=mix(silver,fire,smoothstep(.4,.65,heat));
  float light=.042+.06*stripe+.17*rim+sun*.52;
  vec3 c=light*env*(.83+.14*grain);
  float seam=smoothstep(.73,.96,x);
  float trace=1.-smoothstep(.015,.09,abs(x-.45));
  c+=seam*env*(.8+sun)+trace*(env+.16)*(.45+heat)*.69;
  c+=vec3(1.,.51,.22)*(smoothstep(.48,.51,abs(y))+.042*grain);
  gl_FragColor=vec4(c,1.);
 }`
})
export function hypercube(){
 const group=new T.Group()
 const corners=Array.from({length:16},(_,i)=>new T.Vector3())
 const rail=new RoundedBoxGeometry(1,1,1,2,.095)
 const edges:{a:number,b:number,mesh:T.Mesh,width:number}[]=[]
 for(let a=0;a<16;a++)for(let bit=1;bit<=8;bit*=2){
  if(a&bit) continue
  const b=a|bit
  const mesh=new T.Mesh(rail,alloy)
  const width=bit===8?.028:a<8?.11:.17
  edges.push({a,b,mesh,width})
  group.add(mesh)
 }
 const zAxis=new T.Vector3(0,0,1),dir=new T.Vector3()
 function project(angle:number,tilt:number){
  // XW and YW plane rotations followed by a perspective projection into XYZ.
  const c=Math.cos(angle),s=Math.sin(angle),u=Math.cos(tilt),v=Math.sin(tilt)
  corners.forEach((p,i)=>{
   const x=i&1?1:-1,y=i&2?1:-1,z=i&4?1:-1,w=i&8?1:-1
   const w1=x*s+w*c
   p.set(x*c-w*s,y*u-w1*v,z).multiplyScalar(1.48/(2.5-y*v-w1*u))
  })
  for(const {a,b,mesh,width} of edges){
   dir.subVectors(corners[b],corners[a])
   mesh.position.lerpVectors(corners[a],corners[b],.5)
   mesh.scale.set(width,width,dir.length()+width*.94)
   mesh.quaternion.setFromUnitVectors(zAxis,dir.normalize())
  }
 }
 return {group,project}
}

// Two alternate projections. Each contour is a continuous closed curve.
export function contours(mode:number){
 const group=new T.Group()
 const points:number[]=[],colors:number[]=[]
 const count=mode===1?90:75,steps=300,pi=Math.PI
 for(let j=0;j<count;j++){
  const a=2*pi*j/count
  for(let i=0;i<steps;i++)for(let k=0;k<2;k++){
   const t=(i+k)/steps*2*pi
   let x,y,z
   if(mode===1){
    const r=1.01+.42*Math.cos(a+t*3)
    x=r*Math.cos(t);y=r*Math.sin(t);z=.43*Math.sin(a+t*3)+.37*Math.cos(3*t)
   }else{
    const r=.99+.38*Math.cos(3*t)+.16*Math.sin(a+5*t)
    x=r*Math.cos(t*2);y=r*Math.sin(t*2);z=.52*Math.sin(3*t)+.16*Math.cos(a+5*t)
   }
   points.push(x,y,z)
   const f=.5+.5*Math.sin(t*3+a*.6)
   const b=(j%7===0?1:.4)*(.7+.3*Math.cos(a*3))
   colors.push((.16+.95*f)*b,(.95-.63*f)*b,(1.-.98*f)*b)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 group.add(new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false})))
 return group
}
