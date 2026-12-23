// Coat shader: patterns are evaluated in rest-pose object space, so they stick to the body and never need UVs.
import * as THREE from 'three';
import { patchAmbient } from '../core/dynlight.js'; import { addFur } from './fur.js';

export const PATTERNS = ['Solid', 'Pinto', 'Appaloosa', 'Dapple', 'Zebra', 'Holstein', 'Leopard', 'Tiger', 'Camo', 'Hot Rod Flames', 'Galaxy', 'Checkerboard', 'Argyle', 'Tie-Dye', 'Chrome', 'Solid Gold', 'Trojan Wood', 'Skeleton', 'Lava', 'Circuit'];
export const BLAZES = ['None', 'Star', 'Stripe', 'Blaze', 'Bald Face', 'Lightning'];

const GLSL = /* glsl */`
varying vec3 vRest; varying float vPart,vAO,vMo;
uniform vec3 uBase,uSecond,uPoint,uHair; uniform float uPat,uPoints,uSocks,uBlaze,uTime,uDirt,uLean; uniform vec4 uRef; uniform vec3 uEye,uNos;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
vec2 cell(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,id=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z);vec3 q=i+g;vec3 o=vec3(h31(q),h31(q+17.),h31(q+41.));float d=length(g+o-f);if(d<a){a=d;id=h31(q+5.);}}return vec2(a,id);}
vec3 pal(float t){return .5+.5*cos(6.2831*(t+vec3(0.,.33,.67)));}
vec3 coat(out float metal,out float rough,out vec3 glowC){
 vec3 p=vRest; metal=0.;rough=.5;glowC=vec3(0.);vec3 c=uBase;float leg=1.-smoothstep(.35,.95,p.y); float pat=floor(uPat+.5);
 float leg2=1.-smoothstep(.78,1.08,p.y); vec3 fp=mix(vec3(p.x*320.,p.y*205.,p.z*85.),vec3(p.x*320.,p.y*85.,p.z*320.),leg2); float fur=vn(fp)*.6+vn(fp*.37+9.)*.4;
 float belly=smoothstep(1.15,.9,p.y)*step(.7,p.y);
 if(pat==1.){float n=fbm(p*2.6+3.);c=mix(uBase,uSecond,smoothstep(.49,.51,n));}
 else if(pat==2.){vec2 w=cell(p*11.);float r=smoothstep(.1,-.5,p.z);float sp=smoothstep(.36,.30,w.x)*step(.35,w.y);c=mix(uBase,uSecond,r*(1.-sp));}
 else if(pat==3.){vec2 w=cell(p*8.);c=mix(uSecond,uBase,smoothstep(.1,.62,w.x)*.75+.25*fbm(p*5.));c=mix(c,uPoint,leg*.8);}
 else if(pat==4.){float bend=p.y-uRef.x-1.43;
  float a=p.z*9.+p.y*3.-6.5*(bend+sqrt(bend*bend+.008))*smoothstep(.06,.62,p.z)+fbm(p*2.)*3.2; 
  float legMix=1.-smoothstep(.63,.94,p.y-uRef.x);
  a+=legMix*((p.y-uRef.x-.94)*23.-9.*(p.z-(p.z>0.?.45:-.77)));
  c=mix(uBase,uSecond,smoothstep(-.12,.12,sin(a*2.2)));}
 else if(pat==5.){float n=fbm(p*vec3(2.2,1.9,1.9)+11.);c=mix(uBase,uSecond,smoothstep(.50,.515,n));}
 else if(pat==6.){vec2 w=cell(p*13.);float r=smoothstep(.42,.38,w.x),i=smoothstep(.24,.2,w.x);c=mix(uBase,uSecond,r-i*.75);}
 else if(pat==7.){float a=p.z*11.+fbm(p*vec3(3.,5.,3.))*6.;float s=smoothstep(.35,.6,sin(a*1.7))*smoothstep(-.3,.6,fbm(p*4.)-.2+p.y*.2);c=mix(uBase,uSecond,s);}
 else if(pat==8.){float a=fbm(p*4.),b=fbm(p*4.+19.);c=mix(uBase,uSecond,step(.52,a));c=mix(c,uPoint,step(.57,b));c=mix(c,uBase*.35,step(.62,fbm(p*4.+41.)));}
 else if(pat==9.){float f=(p.z+1.1)*.48+(fbm(vec3(p.x*2.,p.y*5.5,p.z*1.6))-.5)*1.0;float a=1.-smoothstep(.58,.6,1.-f+.05);float b=1.-smoothstep(.70,.72,1.-f+.25);c=mix(uBase,uSecond,1.-a);c=mix(c,vec3(1.,.72,.05),(1.-a)*b*.0);float e=smoothstep(.0,.05,abs(1.-f+.05-.59));c=mix(vec3(1.,.75,.1),c,e);rough=.28;}
 else if(pat==10.){float n=fbm(p*3.+uTime*.05);c=mix(uBase,uSecond,smoothstep(.35,.7,n));float s=pow(h31(floor(p*70.)),60.);glowC=vec3(s*2.5)+uSecond*pow(n,4.)*.9;rough=.3;}
 else if(pat==11.){vec3 q=floor(p*7.5);c=mix(uBase,uSecond,mod(q.y+q.z+(abs(p.x)>.12?0.:1.),2.));rough=.35;}
 else if(pat==12.){vec2 q=vec2(p.z,p.y)*4.;vec2 r=vec2(q.x+q.y,q.x-q.y);vec2 f=floor(r);c=mix(uBase,uSecond,mod(f.x+f.y,2.));vec2 l=abs(fract(r+.5)-.5);c=mix(c,uPoint,step(min(l.x,l.y),.035));}
 else if(pat==13.){float r=length(vec2(p.z*.9,p.y-1.25))*2.2,a=atan(p.y-1.25,p.z);c=pal(r*.6+a*.5/3.1416+fbm(p*5.)*.35)*.85;c=pow(c,vec3(1.6));}
 else if(pat==14.){metal=1.;rough=.12;c=mix(vec3(.85),uBase,.35);}
 else if(pat==15.){metal=1.;rough=.22;c=vec3(1.,.66,.18);}
 else if(pat==16.){float pl=floor(p.y*7.+(abs(p.x)>.2?.5:0.));float g=sin((p.z*3.+pl*3.7+fbm(vec3(p.z*1.5,p.y*26.,p.x*6.))*2.)*6.);c=mix(vec3(.36,.2,.09),vec3(.56,.35,.17),.5+.5*g*.5+h31(vec3(pl))*.2);c*=smoothstep(0.,.05,abs(fract(p.y*7.+(abs(p.x)>.2?.5:0.))-.5)*-1.+.5);rough=.8;}
 else if(pat==17.){c=uBase*.12;float b=0.;float ax=abs(p.x);if(p.y>.95&&p.z>-.35&&p.z<.45&&p.y<1.5)b=smoothstep(.2,.45,sin(p.z*46.+(p.y-1.3)*7.))*step(.02,ax);
   b=max(b,smoothstep(.055,.04,abs(p.y-1.42-uRef.x))*step(p.z,.4)*step(-.9,p.z)*step(.3,sin(p.z*60.)+.6));if(p.y<.95){vec2 l=vec2(ax-.165,0.);b=max(b,step(.3,p.y)*step(sin(p.y*17.)*.5+.5,.93));b*=smoothstep(.085,.05,abs(p.z-(p.z>0.?.48:-.70)))*.95;}
   if(p.y>1.52+uRef.x){float hd=smoothstep(.0,.03,length(p.yz-uRef.yz)-.05);b=max(b,step(uRef.z-.12,p.z)*hd);float nk=step(p.z,uRef.z-.12);b=max(b,nk*step(.25,sin(p.y*42.))*step(.03,ax));}
   c=mix(c,uSecond,clamp(b,0.,1.));glowC=uSecond*b*.18;}
 else if(pat==18.){float n=fbm(p*5.+vec3(0.,-uTime*.12,0.));float cr=smoothstep(.09,.0,abs(n-.5));c=uBase*.25;glowC=mix(vec3(1.6,.25,.02),vec3(2.,1.2,.3),cr)*cr*1.6;rough=.9;}
 else if(pat==19.){vec3 q=p*12.;vec3 f=abs(fract(q)-.5);float id=h31(floor(q));float l=step(.44,max(f.y,f.z))*step(.4,id);float nd=smoothstep(.14,.1,length(f.yz-.0))*step(.7,id);c=uBase;glowC=uSecond*(l*.8+nd*1.5)*(.55+.45*sin(uTime*3.+id*30.));rough=.35;}
 if(pat<14.||pat>19.){
  float pts=smoothstep(.74,.46,p.y+(vn(p*18.)-.5)*.1)*uPoints; c=mix(c,uPoint,pts*(pat==0.||pat==2.||pat==3.?1.:0.));
  if(pat==0.){float m=smoothstep(uRef.z+.18,uRef.z+.42,p.z)*uPoints;c=mix(c,uPoint,m*.8);c*=.82+.36*fbm(p*2.7);vec2 dp=cell(p*vec3(9.,9.,9.)+fbm(p*6.)*.6);float bd=smoothstep(.95,1.1,p.y)*smoothstep(uRef.z-.25,uRef.z-.6,p.z);c*=1.+bd*.13*(smoothstep(.62,.15,dp.x)-.45);c*=mix(1.,.8,smoothstep(1.42,1.56,p.y-uRef.x)*bd);}
  float sk=uSocks*.62; if(sk>.01)c=mix(c,vec3(.74,.70,.64)*(.8+.3*vn(p*vec3(160.,30.,160.))),smoothstep(sk+.02,sk-.02,p.y+(vn(p*40.)-.5)*.05));
  c=mix(c,c*1.12+.012,belly*.45);
 }
 if(uBlaze>.5&&p.z>uRef.z-.02&&(pat<14.||pat>19.)){
  float ax=abs(p.x+(fbm(p*14.)-.5)*.018),dz=p.z-uRef.z,b=floor(uBlaze+.5),up=uRef.w-p.y;float front=smoothstep(-.05,-.01,p.y-uRef.y+dz*.85-.03);float w=0.;
  if(b==1.)w=smoothstep(.035,.028,length(vec2(p.x,dz-.14)));
  if(b==2.)w=smoothstep(.016,.011,ax)*step(dz,.36);
  if(b==3.)w=smoothstep(.0,.05,dz)*smoothstep(.037,.029,ax*(1.+.25*sin(dz*18.)));
  if(b==4.)w=step(.08,dz)*smoothstep(.10,.085,ax);
  if(b==5.)w=smoothstep(.022,.016,abs(p.x+.03*sign(sin(dz*30.))*fract(dz*9.55)*1.6-.02))*step(dz,.38);
  c=mix(c,vec3(.95,.94,.91),w*front);
 }
 if(vPart>1.5)c=mix(c*.8,vec3(.28,.18,.10),.13+.75*vn(p*vec3(510.,53.,480.)));else if(vPart>.5&&pat<14.)c=mix(c,uPoint,.35*uPoints*smoothstep(.067,.14,p.y-uRef.y));
 vec2 head=vec2(p.y-uRef.y-.02,p.z-uRef.z)/((uNos.z-uRef.z)/.446);
 float q=dot(head,vec2(-.6418,.7669)), hp=dot(head,vec2(.7669,.6418));
 float eu=(p.z-uEye.z)*.94-(abs(p.x)-uEye.x)*.34, ev=p.y-uEye.y+.16*eu+10.*eu*eu;
 float fold=exp(-pow(abs(ev-.017)*365.,2.))+.45*exp(-pow(abs(ev-.024)*440.,2.));
 c*=1.-.44*fold*smoothstep(.031,.012,abs(eu))*smoothstep(.06,.09,abs(p.x));
 float mz=smoothstep(.403,.555,q)*smoothstep(-.26,-.14,hp)*smoothstep(.15,.22,head.y);if(pat<14.)c=mix(c,vec3(.05,.036,.034)+c*.18,mz*.82);c*=1.-smoothstep(.042,.014,length(vec3(abs(p.x)-uEye.x,p.y-uEye.y,p.z-uEye.z)))*.47;c*=1.-smoothstep(.044,.017,length(vec3((abs(p.x)-uNos.x)*.44,(p.y-uNos.y)*.65,(p.z-uNos.z)*1.25)))*.63;
 if(pat<14.)c*=1.-.44*smoothstep(.006,.001,abs(hp+.061-.064*(q-.44)))*smoothstep(.423,.454,q)*smoothstep(.617,.583,q)*step(.23,head.y);
 if(metal<.5){c*=.93+.14*fur;rough=max(rough,.45)+(fur-.5)*.14+mz*.08;if(vPart>.5)rough=.85;} {float mo=smoothstep(.35,.75,vMo);c=mix(c,vec3(.089,.014,.019),mo);rough=mix(rough,.34,mo);} 
 if(metal<.5){float dk=smoothstep(.075,.05,abs(p.x))*smoothstep(-.925,-.965,p.z+(vn(p*60.)-.5)*.03)*step(1.12,p.y-uRef.x);c=mix(c,uHair*(.6+.6*vn(p*vec3(300.,20.,60.))),dk);}
 c=mix(c,vec3(.26,.17,.10),uDirt*smoothstep(.45,.6,fbm(p*6.)+.2-leg*-.2)); return c;}
`;
// Surface veins and the lay of the coat, traced from photographs of clipped thoroughbreds. (z, y) pairs on the flank, mirrored left and right.
const VEIN = [[[0.50, 1.06], [0.44, 0.95], [0.47, 0.82], [0.44, 0.68]], [[0.44, 0.95], [0.53, 0.88], [0.52, 0.76]], [[0.28, 1.0], [0.1, 0.955], [-0.12, 0.955], [-0.32, 1.02]], [[0.1, 0.955], [0.02, 1.03], [-0.08, 1.05]], [[-0.6, 1.0], [-0.66, 0.88], [-0.74, 0.76], [-0.78, 0.64]], [[-0.66, 0.88], [-0.61, 0.8]], [[0.56, 1.3], [0.48, 1.2], [0.5, 1.06]], [[0.48, 1.2], [0.36, 1.14]]];
const SEG = VEIN.flatMap((L) => L.slice(1).map((b, i) => `vec4(${[...L[i], ...b].map((v) => v.toFixed(3))})`));
const LAY = /* glsl */`
float sg(vec2 p,vec4 s){vec2 d=s.zw-s.xy,q=p-s.xy;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t);}
float veins(vec3 r){float up=uRef.x;vec2 p=vec2(r.z,r.y-up*smoothstep(.6,1.,r.y));p+=(vec2(vn(r*17.),vn(r*17.+31.))-.5)*.05;float m=1.;${SEG.map((s) => `m=min(m,sg(p,${s}));`).join('')}
 vec2 h=vec2((r.y-uRef.y)/1.,r.z-uRef.z);m=min(m,sg(h,vec4(-.16,.20,-.23,.30)));m=min(m,sg(h,vec4(-.23,.30,-.25,.37)));m=min(m,sg(h,vec4(-.16,.20,-.12,.25)));return smoothstep(.015,.0,m)*smoothstep(.045,.075,abs(r.x))*(.55+.45*vn(r*8.));}
vec3 lay(vec3 r){vec3 d=vec3(0.,-.35,-1.);d=mix(d,vec3(0.,-1.,-.12),smoothstep(1.0,.82,r.y));float n=smoothstep(uRef.z-.62,uRef.z-.35,r.z)*step(1.1,r.y);d=mix(d,vec3(0.,-.85,-.4),n);d=mix(d,vec3(0.,-.62,.76),smoothstep(uRef.z+.05,uRef.z+.16,r.z));d.y+=.5*sin(r.z*9.+r.y*4.)*.35;return normalize(d);}
`, SHEEN = /* glsl */`
#if NUM_DIR_LIGHTS > 0
 if(cMetal<.5&&vMo<.5){ vec3 rx=dFdx(vRest),ry=dFdy(vRest),vx=dFdx(-vViewPosition),vy=dFdy(-vViewPosition),f=lay(vRest); float A=dot(rx,rx),B=dot(rx,ry),C=dot(ry,ry),D=A*C-B*B; if(D>1e-16){ float p1=dot(f,rx),p2=dot(f,ry); vec3 T=vx*((C*p1-B*p2)/D)+vy*((A*p2-B*p1)/D); T=normalize(T+normal*((vn(fp*1.1)-.5)*.3+(vn(vRest*9.)-.5)*.25)+1e-5);
  vec3 hv=normalize(normalize(vViewPosition)+directionalLights[0].direction); float th=dot(T,hv),s=sqrt(max(0.,1.-th*th)); vec3 lit=directLight.color*saturate(dot(normal,directionalLights[0].direction)*1.1)*.3183; reflectedLight.directSpecular += lit*(pow(s,60.)*.05+pow(s,14.)*.016)*(vec3(.34)+diffuseColor.rgb*(2.1-1.9*max(diffuseColor.r,diffuseColor.g)))*(vPart>.5?.3:1.)*clamp(vAO*1.2,0.,1.); } }
#endif
`;
export function coatMaterial() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.55, side: THREE.FrontSide });
  const u = m.userData.u = { uBase: { value: new THREE.Color() }, uSecond: { value: new THREE.Color() }, uPoint: { value: new THREE.Color() }, uHair: { value: new THREE.Color() }, uPat: { value: 0 }, uPoints: { value: 0 }, uSocks: { value: 0 }, uBlaze: { value: 0 }, uTime: { value: 0 }, uLean: { value: 1 }, uDirt: { value: 0 }, uRef: { value: new THREE.Vector4() }, uEye: { value: new THREE.Vector3() }, uNos: { value: new THREE.Vector3() } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPart, aAO, aMouth; varying vec3 vRest; varying float vPart, vAO, vMo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest=position; vPart=aPart; vAO=aAO; vMo=aMouth;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL + LAY)
      .replace('#include <color_fragment>', 'float cMetal,cRough; vec3 cGlow; diffuseColor.rgb = coat(cMetal,cRough,cGlow); if(cMetal<.5) diffuseColor.rgb *= 1.-.42*diffuseColor.rgb; diffuseColor.rgb *= mix(vec3(1.), pow(vec3(clamp(vAO,.05,1.)),vec3(.95,1.08,1.15)), cMetal>.5?.5:.85);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(!(dot(normal,normal)>.5)) normal=normalize(vViewPosition);
        vec3 fp; { fp = vRest.y<.95 ? vec3(vRest.x*230.,vRest.y*38.,vRest.z*230.) : vec3(vRest.x*230.,vRest.y*130.,vRest.z*38.); fp=fp.xzy*mat3(.8,.36,-.48,-.6,.48,-.64,0.,.8,.6)+vec3(vn(vRest*31.),vn(vRest*29.+7.),vn(vRest*37.+3.))*.32; float fd = clamp(1.6-length(vViewPosition)*.16, 0., 1.); float hh = (vn(fp)*.00014 + fbm(vRest*24.)*.00014 + (fd>.02&&vPart<.5?veins(vRest)*.00063*uLean:0.))*(cMetal>.5?0.:1.)*fd; vec3 sx=dFdx(vViewPosition), sy=dFdy(vViewPosition); vec3 r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1)*faceDirection; vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2); vec3 nb=abs(dt)*normal-gr; if(dot(nb,nb)>1e-24) normal=normalize(nb); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = cRough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = cMetal;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += cGlow;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + SHEEN);
  };
  patchAmbient(m); m.customProgramCacheKey = () => 'coat4'; return addFur(m);
}
export function applyCoat(m, cfg, J) {
  const u = m.userData.u; u.uBase.value.set(cfg.coat); u.uSecond.value.set(cfg.coat2); u.uPoint.value.set(cfg.points); u.uHair.value.set(cfg.hair || cfg.points);
  u.uFur.value = cfg.pony || cfg.id === 'mini' ? 1.5 : 1; u.uLean.value = cfg.pony || cfg.id === 'mini' || cfg.shape?.barrel > 1.1 ? 0 : 1; u.uPat.value = cfg.pattern; u.uPoints.value = cfg.pointsOn ? 1 : 0; u.uSocks.value = cfg.socks; u.uBlaze.value = cfg.blaze;
  u.uEye.value.set(...J.eyeS); u.uNos.value.set(...J.nosS); u.uRef.value.set(J.root[1] - 1.30, J.head[1] - 0.02, J.head[2], J.head[1] + 0.1);
}
