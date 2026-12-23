// The coat up close: short overlapping hairs that lie the way a horse's do (back along the barrel, down the neck and legs, toward the nose on the face).
// One small strand texture is drawn at load and read along those directions in rest space, so it needs no UVs, sticks to the skin and mips away with distance.
import * as THREE from 'three';
let _t; const N = 512;
/** R: height of the hair, G: which hair (a random shade), tiles both ways. Strands run along +u. */
export function strandTexture() {
  if (_t) return _t; const h = new Float32Array(N * N).fill(0.3), id = new Float32Array(N * N).fill(0.5); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 9500; k++) { const x0 = R() * N, y0 = R() * N, L = 34 + R() * 40, w = 1.1 + R() * 1.3, a = (R() + R() - 1) * 0.24, bend = (R() - 0.5) * 0.006, sh = R(), top = 0.45 + R() * 0.5; for (let i = 0; i < L; i++) { const t = i / L, y = y0 + a * i + bend * i * i, ww = w * Math.min(1, 3.2 * (1 - t)), c = Math.floor(y); for (let q = -2; q <= 2; q++) { const d = Math.abs(c + q + 0.5 - y) / ww; if (d >= 1) continue; const p = ((c + q + N * 2) % N) * N + ((x0 + i | 0) % N), v = top * (0.55 + 0.45 * t) * Math.sqrt(1 - d * d), m = Math.min(1, (1 - d) * 2) * Math.min(1, t * 5); h[p] += (v - h[p]) * m; id[p] += (sh - id[p]) * m; } } }
  const px = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { px[i * 4] = h[i] * 255; px[i * 4 + 1] = id[i] * 255; px[i * 4 + 3] = 255; }
  _t = new THREE.DataTexture(px, N, N); _t.wrapS = _t.wrapT = THREE.RepeatWrapping; _t.magFilter = THREE.LinearFilter; _t.minFilter = THREE.LinearMipmapLinearFilter; _t.generateMipmaps = true; _t.anisotropy = 8; _t.needsUpdate = true; return _t;
}
const GLSL = /* glsl */`
uniform sampler2D uStrand; uniform float uFur; varying vec3 vRestN;
// one patch of coat combed along d (which lies in the y-z plane): read on the flank and on the top/front, mixed by which way the skin faces
vec2 comb(vec3 p,vec3 n,vec3 d,float s){float u=dot(p,d)/s;vec3 c=vec3(0.,-d.z,d.y);float side=smoothstep(.35,.75,abs(n.x));vec2 r=vec2(0.);if(side>.01)r+=side*texture2D(uStrand,vec2(u,dot(p,c)*1.35/s)).rg;if(side<.99)r+=(1.-side)*texture2D(uStrand,vec2(u,p.x*1.35/s+.37)).rg;return r;}
vec2 coatHair(vec3 p,vec3 n,float s){
 float leg=smoothstep(1.0,.84,p.y),neck=smoothstep(uRef.z-.62,uRef.z-.38,p.z)*smoothstep(1.02,1.2,p.y),head=smoothstep(uRef.z+.03,uRef.z+.13,p.z)*step(uRef.y-.72,p.y); neck*=1.-head; leg*=1.-head; float body=(1.-leg)*(1.-neck)*(1.-head); vec2 r=vec2(0.); float w=leg+neck+head+body;
 if(leg>.01)r+=leg*comb(p,n,vec3(0.,-.993,-.119),s); if(neck>.01)r+=neck*comb(p,n,vec3(0.,-.905,-.425),s); if(head>.01)r+=head*comb(p,n,vec3(0.,-.632,.775),s*.8); if(body>.01)r+=body*comb(p,n,vec3(0.,-.33,-.944),s); return r/max(w,.01);}
`;
export function addFur(m) {
  const u = m.userData.u; u.uStrand = { value: strandTexture() }; u.uFur = { value: 1 }; const was = m.onBeforeCompile, key = m.customProgramCacheKey?.() || '';
  m.onBeforeCompile = (sh, r) => {
    was?.(sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRestN;').replace('#include <project_vertex>', 'vRestN = normal;\n#include <project_vertex>');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', GLSL + '\nvoid main() {')
      .replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
        float furK = cMetal > .5 || vMo > .4 || abs(uPat - 16.) < .5 || abs(uPat - 18.) < .5 ? 0. : uFur; vec2 fa = vec2(.5), fb = vec2(.5); vec3 fN = normalize(vRestN);
        if (furK > 0.) { furK *= mix(1., .45, smoothstep(uRef.z + .34, uRef.z + .46, vRest.z)); fa = coatHair(vRest, fN, .15); fb = coatHair(vRest + .031, fN, .4); // the nose is velvet, not coat
          float sh = (fa.g - .5) * .24 + (fa.r - .5) * .26 + (fb.g - .5) * .09 + (fb.r - .5) * .07; diffuseColor.rgb *= 1. + sh * furK; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.16 + .006, smoothstep(.55, .9, fa.r) * .5 * furK); }`)
      .replace('#include <clearcoat_normal_fragment_begin>', `if (furK > 0.) { float hh = (fa.r * .00026 + fb.r * .00032) * furK; vec3 sx = dFdx(vViewPosition), sy = dFdy(vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1) * faceDirection; vec3 g = sign(dt) * (dFdx(hh) * r1 + dFdy(hh) * r2), nb = abs(dt) * normal - g; if (dot(nb, nb) > 1e-24) normal = normalize(nb);
          float rim = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.); diffuseColor.rgb *= 1. + rim * .35 * furK; roughnessFactor = clamp(roughnessFactor + (.5 - fa.r) * .22 * furK, .3, 1.); } // hair ends catch the light round the outline
        #include <clearcoat_normal_fragment_begin>`);
  };
  m.customProgramCacheKey = () => key + 'fur1'; return m;
}
