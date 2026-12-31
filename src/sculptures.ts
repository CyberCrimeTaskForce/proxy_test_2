// A closed sheet in four dimensions, sampled in strands. Every particle
// keeps its UV coordinates as the projection moves between shapes.
export const vertexShader = `
attribute vec3 seed;
uniform float time,ratio,pixel,scroll,phase,energy,drag;
uniform vec2 cursor;
varying vec3 color;
const float tau=6.283185307;
mat2 turn(float a){float c=cos(a), s=sin(a);return mat2(c,s,-s,c);}
// Encode a tesseract edge as its free axis and three fixed signs.
vec3 tesseract(float t) {
 float j=position.y*32., bits=mod(floor(j),8.);
 vec3 fixedAxes=mod(floor(bits/vec3(1.,2.,4.)),2.)*2.-1.;
 float x=position.x*2.-1.;
 vec4 q=j<8.?vec4(x,fixedAxes):j<16.?vec4(fixedAxes.x,x,fixedAxes.yz):
        j<24.?vec4(fixedAxes.xy,x,fixedAxes.z):vec4(fixedAxes,x);
 q.xw=turn(.24+.28*sin(t))*q.xw;
 q.yw=turn(.32*cos(t))*q.yw;
 q.yz=turn(.38)*q.yz;
 q.xz=turn(.37)*q.xz;
 q.xy=turn(.3+.22*sin(t))*q.xy;
 vec3 edge=q.xyz*.79/(1.-q.w*.28);
 // Fine secondary filaments fan out from each vertex.
 float width=(.08+.1*seed.z*seed.z)*(1.-x*x);
 return edge+width*vec3(sin(j*75.),cos(j*49.),0.);
}
void main(){
 float t=time*.16+drag, u=position.x*tau, v=position.y*tau;
 float a=u+.09*sin(2.*v+t)+t*.12;
 float w=v+.48*sin(3.*u+.7*t)+.22*cos(5.*u-.3*t)+t*.45;
 float ripple=.16*sin(3.*w+sin(4.*a+t))+.085*sin(6.*a-2.*w+.5*t);
 float r=.94+.31*cos(w)+ripple;
 vec4 p=vec4(r*cos(a),r*sin(a),.43*sin(w)+.32*sin(2.*a+t),.52*cos(w-a+t*.5));
 p.yz=turn(.38*sin(2.*a+t))*p.yz;
 p.xw=turn(.29*sin(t*.7)+scroll*1.9)*p.xw;
 p.zw=turn(a+.4*t)*p.zw;
 vec3 vortex=p.xyz/(1.-p.w*.31);
 vortex.xy=turn(-.39)*vec2(vortex.x*1.13,vortex.y*.91);
 float h=v+a*.5;
 vec3 ribbon=vec3((.98+.42*cos(h))*cos(a),(.9+.4*cos(h))*sin(a),sin(h)*.7);
 ribbon.y+=.25*sin(3.*a-t);
 ribbon.xy=turn(.48)*ribbon.xy;
 vec3 portal=vec3(0.);
 float b=mod(phase,3.);
 if(b>1.)portal=tesseract(t);
 vec3 pos=mix(vortex,ribbon,smoothstep(0.,1.,b));
 pos=mix(pos,portal,smoothstep(1.,2.,b));
 pos=mix(pos,vortex,smoothstep(2.,3.,b));
 float spread=.002+.062*pow(abs(seed.z),8.)+.002*sin(w*13.);
 pos+=seed*(spread+.017*(1.-abs(b-2.))*step(1.,b));
 pos.xy*=1.+scroll*2.;
 vec2 xy=pos.xy*vec2(1.03,1.17);
 xy.x*=max(1.,.82/ratio);
 vec2 delta=(xy-cursor)*vec2(ratio,1.);
 float proximity=energy*exp(-dot(delta,delta)*4.);
 xy+=turn(.68)*delta*proximity*.31;
 float density=(.24+.52*pow(abs(sin(3.*w+a*2.+t)),3.)+.2*sin(v*39.));
 float bright=density*(.56+.44*seed.x)*(.64+pos.z*.44);
 bright*=smoothstep(.28,.72,length(xy*vec2(1.,1.45)));
 bright*=1.-.95*smoothstep(.63,1.,abs(xy.y));
 bright*=1.-.66*scroll;
 float silver=.65+.56*pow(max(0.,seed.x),5.);
 float hue=.5+.5*sin(2.*a+w+pos.z+.6*t);
 vec3 pigment=mix(vec3(.16,1.6,1.38),vec3(2.,.49,.09),smoothstep(.4,.6,hue));
 color=bright*mix(vec3(silver),pigment*(1.+.8*proximity),smoothstep(.025,.7,proximity));
 gl_Position=vec4(xy,0.,1.);
 gl_PointSize=pixel*(1.11+.41*seed.y+.21*pos.z);
}`
export const fragmentShader = `
varying vec3 color;
void main(){
 vec2 s=gl_PointCoord-.5;
 gl_FragColor=vec4(color,1.-smoothstep(.08,.27,dot(s,s)));
}`
