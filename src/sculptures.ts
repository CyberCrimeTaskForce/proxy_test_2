// A closed sheet in four dimensions, sampled in strands. Every particle
// keeps its UV coordinates as the projection moves between shapes.
export const vertexShader = `
attribute vec3 seed;
uniform float time,pixel,scroll,phase,energy;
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
 float t=time*.16, u=position.x*tau, v=position.y*tau;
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
 float light=.4+.6*seed.y*seed.y;
 float flicker=.65+.35*sin(seed.x*40.+time*2.);
 float power=(.014+energy*.41+scroll*.68)*light*flicker;
 color=power*mix(vec3(1.,.59,.24),vec3(.2,1.,.92),smoothstep(.12,.7,scroll))*(.66+.33*pos.z);
 pos.xy+=cursor*(.3+.2*pos.z);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
 gl_PointSize=pixel*(1.4+.52*seed.y+.3*pos.z);
}`
export const fragmentShader = `
varying vec3 color;
void main(){
 vec2 s=gl_PointCoord-.5;
 gl_FragColor=vec4(color,1.-smoothstep(.08,.27,dot(s,s)));
}`
