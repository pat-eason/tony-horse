// Manes and tails: skinned locks of low-poly hair, coloured per vertex.
import * as THREE from 'three';
import { BI, surfaceAlong } from './mesh.js';
import { hexLin, rng, lerp } from '../core/util.js';
import { dynMaterial } from '../core/dynlight.js';

export const MANES = ['Natural', 'Supermodel', 'Mohawk', 'Liberty Spikes', 'Mullet', 'Dreads', 'Show Braids', 'Afro', 'Emo Fringe', 'Pompadour', 'Bowl Cut', 'On Fire', 'Shaved'];
export const TAILS = ['Natural', 'Floor Length', 'Bobbed', 'Braided', 'Pom-Pom', 'Dreads', 'Rat Tail', 'On Fire', 'Feather Duster', 'None'];
export const HAIR_MODES = ['Solid', 'Dipped Tips', 'Streaks', 'Rainbow', 'Roots'];

let _tex; /** strand atlas: u<0.12 is solid (for braids, dreads, puffs); the rest is combed hair fading out at the tips */
function strandTex() {
  if (_tex) return _tex; const W = 512, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), r = rng(77); x.clearRect(0, 0, W, H);
  for (let i = 0; i < 620; i++) { const a = W * (0.17 + r() * 0.8), len = H * (0.55 + Math.sqrt(r()) * 0.45) * (1 - Math.abs(a / W - 0.57) * 0.35), g = (r() < 0.3 ? 175 : 45) + r() * 80 | 0; x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = 0.8 + r() * 1.1; x.beginPath(); x.moveTo(a, -4); const d = (r() - 0.5) * 46; x.bezierCurveTo(a + d * 0.2, len * 0.35, a + d, len * 0.6, a + d * 0.6 + (0.57 * W - a) * 0.25, len); x.stroke(); }
  x.fillStyle = '#d0d0d0'; x.fillRect(0, 0, W * 0.13, H); for (let i = 0; i < 200; i++) { const g = 150 + r() * 105 | 0; x.fillStyle = `rgba(${g},${g},${g},.5)`; x.fillRect(r() * W * 0.13, r() * H, 2, 20 + r() * 90); } x.clearRect(W * 0.13, 0, W * 0.02, H);
  const d = x.getImageData(0, 0, W, H), p = d.data; let m = 0; for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const i = (y * W + q) * 4; if (p[i + 3] < 8) { p[i] = p[i + 1] = p[i + 2] = 150; } } x.putImageData(d, 0, 0);
  const t = new THREE.DataTexture(new Uint8Array(d.data.buffer), W, H, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return _tex = t;
}
const V = (a) => new THREE.Vector3(...a), hsv = (h) => { const c = new THREE.Color().setHSL(h % 1, 0.95, 0.5); return [c.r, c.g, c.b]; };

/** light runs along a strand, not off a surface: two highlights, one white near the root side, one tinted with the hair */
function strands(m) {
  const old = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (sh, r) => { old?.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize( vNormal );').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
 { vec3 dn=normalize((viewMatrix*vec4(.0,-1.,0.,0.)).xyz),T=dn-normal*dot(dn,normal); float tl=length(T); if(tl>.05){ T/=tl; float j=fract(sin(floor(vMapUv.x*90.)*12.9898)*43758.5453)-.5; vec3 T1=normalize(T+normal*(j*.5-.08)),T2=normalize(T+normal*(j*.6+.16)),hv=normalize(normalize(vViewPosition)+directionalLights[0].direction); float a=dot(T1,hv),b=dot(T2,hv); vec3 lit=directLight.color*saturate(dot(normal,directionalLights[0].direction)*.6+.4)*(.35+.65*texture2D(map,vMapUv).g); reflectedLight.directSpecular+=lit*(pow(sqrt(max(0.,1.-a*a)),90.)*vec3(.03,.028,.026)+pow(sqrt(max(0.,1.-b*b)),24.)*(vec3(.008,.0065,.005)+vColor.rgb*.14)); reflectedLight.directDiffuse*=1.+j*.5; } }
#endif`); }; m.customProgramCacheKey = () => (key ? key() : '') + 'hair';
}
export function hairMesh(cfg, J, skeleton) {
  const R = rng(4242), pos = [], nor = [], col = [], glow = [], si = [], sw = [], idx = [], uv = [];
  const lift = (c) => c.map((v) => v * 1.05 + 0.003), warm = (c) => [c[0] + 0.007, c[1] + 0.004, c[2] + 0.001], c1 = warm(lift(hexLin(cfg.hair))), c2 = lift(hexLin(cfg.hair2)), mode = cfg.hairMode, s = cfg.fullShape;
  let g = 0; // current glow
  const shade = (t, i, n, j) => { let c = c1; if (mode === 1) c = c1.map((v, q) => lerp(v, c2[q], Math.min(1, Math.max(0, t * 2.4 - 1.1)))); if (mode === 2) c = i % 3 === 1 ? c2 : c1; if (mode === 3) c = hsv(i / n); if (mode === 4) c = c1.map((v, q) => lerp(c2[q], v, Math.min(1, t * 3))); return c.map((v) => v * j); };
  const fire = (t, j) => [[1.0, 0.55, 0.08], [1.0, 0.26, 0.015], [0.75, 0.05, 0.005]].reduce((a, c, i) => { const w = Math.max(0, 1 - Math.abs(t * 2 - i)); return a.map((v, q) => v + c[q] * w * j * 0.75); }, [0, 0, 0]);
  /** one lock: pts Vector3[], w width fn(t), side = width direction, th thickness ratio, bones fn(t)->[[bone,w]...] */
  function card(pts, w, side, bones, colour, out) { // flat strip of combed hair, gently cupped, normals bent outward so it shades as a volume
    const base = pos.length / 3, n = pts.length, u0 = 0.16 + R() * 0.3, u1 = u0 + 0.36 + R() * 0.12, K = 2;
    for (let i = 0; i < n; i++) { const t = i / (n - 1), d = (pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)])).normalize(), a = side.clone().addScaledVector(d, -side.dot(d)).normalize(), b = d.clone().cross(a), ww = w(t), c = colour(t), bw = bones(t); if (out && b.dot(out) < 0) b.negate(); for (let q = 0; q <= K; q++) { const e = q / K * 2 - 1, cup = (1 - e * e) * ww * 0.35, nn = b.clone().addScaledVector(a, e * 0.55).normalize(); pos.push(pts[i].x + a.x * e * ww + b.x * cup, pts[i].y + a.y * e * ww + b.y * cup, pts[i].z + a.z * e * ww + b.z * cup); nor.push(nn.x, nn.y, nn.z); col.push(...c); glow.push(g); uv.push(u0 + (u1 - u0) * q / K, t * 0.985 + 0.005); for (let k = 0; k < 4; k++) { si.push(bw[k] ? BI[bw[k][0]] : 0); sw.push(bw[k] ? bw[k][1] : 0); } } }
    for (let i = 0; i < n - 1; i++) for (let q = 0; q < K; q++) { const a = base + i * (K + 1) + q, b = a + K + 1; idx.push(a, a + 1, b + 1, a, b + 1, b); }
  }
  function lock(pts, w, side, th, bones, colour, out, w0 = 0.026) {
    if (th < 0.75 && !g) { for (let q = 0; q < 2; q++) { const j = V([(R() - 0.5) * 0.018, 0, (R() - 0.5) * 0.02]); card(pts.map((p, i) => p.clone().addScaledVector(j, 0.4 + i * 0.35)), (t) => (w0 + w(Math.min(t, 0.45)) * 1.1)*(1-.88*t**3), side, bones, colour, out); } return; }
    const base = pos.length / 3, n = pts.length, S = 6;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), d = (pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)])).normalize(), a = side.clone().addScaledVector(d, -side.dot(d)).normalize(), b = d.clone().cross(a), ww = w(t), c = colour(t), bw = bones(t);
      for (let q = 0; q < S; q++) {
        const an = q / S * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an), nn = a.clone().multiplyScalar(ca * th).addScaledVector(b, sa).normalize();
        pos.push(pts[i].x + a.x * ca * ww + b.x * sa * ww * th, pts[i].y + a.y * ca * ww + b.y * sa * ww * th, pts[i].z + a.z * ca * ww + b.z * sa * ww * th); nor.push(nn.x, nn.y, nn.z); col.push(...c.map((v) => v * (0.82 + 0.18 * (q % 2)))); glow.push(g); uv.push(0.02 + 0.08 * (q % 2), t);
        for (let k = 0; k < 4; k++) { si.push(bw[k] ? BI[bw[k][0]] : 0); sw.push(bw[k] ? bw[k][1] : 0); }
      }
    }
    for (let i = 0; i < n - 1; i++) for (let q = 0; q < S; q++) { const a = base + i * S + q, b = base + i * S + (q + 1) % S; idx.push(a, b, b + S, a, b + S, a + S); }
  }
  function puff(c, r, bones, colour, bump = 0.12) {
    const ge = new THREE.IcosahedronGeometry(1, 3), p = ge.attributes.position, base = pos.length / 3;
    for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + (Math.sin(v.x * 11 + c.y * 20) * Math.sin(v.y * 13) * Math.sin(v.z * 12 + c.z * 9)) * bump * 2; pos.push(c.x + v.x * r * k, c.y + v.y * r * k, c.z + v.z * r * k); nor.push(v.x, v.y, v.z); col.push(...colour.map((q) => q * (0.6 + k * 0.4))); glow.push(g); uv.push(0.02 + (i % 7) * 0.012, (i * 0.137) % 1); for (let q = 0; q < 4; q++) { si.push(bones[q] ? BI[bones[q][0]] : 0); sw.push(bones[q] ? bones[q][1] : 0); } idx.push(base + i); }
  }
  // crest of the neck: u in 0..1 from withers to poll
  const A = V([0, J.neck1[1] - 0.06, J.neck1[2] - 0.17]), B = V(J.neck2), C = V(J.head), u1 = s.bulk;
  const CT = Array.from({ length: 13 }, (_, i) => { const u = i / 12, seg = u < 0.55 ? u / 0.55 : (u - 0.55) / 0.45, a = u < 0.55 ? A : B, b = u < 0.55 ? B : C, ax = b.clone().sub(a).normalize(), c = a.clone().lerp(b, seg); return [surfaceAlong(cfg.shape, c.toArray(), [0, ax.z, -ax.y], 0.4), surfaceAlong(cfg.shape, c.toArray(), [1, 0, 0], 0.4)]; }); // the real neck, so roots sit on the crest of any build
  const crest = (u) => {
    const seg = u < 0.55 ? u / 0.55 : (u - 0.55) / 0.45, a = u < 0.55 ? A : B, b = u < 0.55 ? B : C, ax = b.clone().sub(a).normalize(), f = Math.max(0, Math.min(11.999, u * 12)), i = f | 0, r = lerp(CT[i][0], CT[i + 1][0], f - i), nw = lerp(CT[i][1], CT[i + 1][1], f - i);
    return { p: a.clone().lerp(b, seg).add(new THREE.Vector3(0, ax.z, -ax.y).multiplyScalar(r * 0.98)), n: new THREE.Vector3(0, ax.z, -ax.y), ax, r, nw, c: a.clone().lerp(b, seg) };
  };
  const nb = (u, sway) => { const a = u < 0.4 ? 'neck1' : 'neck2', m = u < 0.5 ? 'maneA' : 'maneB'; return (t) => { const k = sway * Math.min(1, t * 1.6); return [[a, 1 - k], [m, k]]; }; };
  const X = V([1, 0, 0]);
  /** point at arc length l from the crest: hugs the neck to its widest point, then hangs */
  const hang = (c, side, l, off) => { const R0 = (c.r + c.nw) / 2, f = Math.min(1.35, l / R0), rest = Math.max(0, l - f * R0), q = c.c.clone().addScaledVector(c.n, (c.r + off) * Math.cos(f)); q.x += side * (c.nw * (0.78 + 0.22 * Math.sin(f)) + off) * Math.sin(f); q.y -= rest; q.z -= rest * 0.12; return q; };
  /** a continuous curtain of fine hair from withers to poll, several layers deep */
  const curtain = (side, L, layers, o = {}) => { for (let y = 0; y < layers; y++) { const C = 44, Rw = 9, base = pos.length / 3, ph = R() * 9, k0 = 0.62 + 0.38 * (1 - y / layers); for (let i = 0; i <= C; i++) { const u = (o.u0 ?? 0.0) + ((o.u1 ?? 1.0) - (o.u0 ?? 0.0)) * i / C, c = crest(u), taper = Math.min(1, 0.04 + (u - (o.u0 ?? 0)) * 4, .12+(1-u)*6), l = L * k0 * taper * (0.88 + 0.045 * Math.sin(i * .9 + ph) + 0.06 * Math.sin(i * 0.48 + ph * 2) + (R() - 0.5) * 0.05), b = nb(u, o.sway ?? 0.85), sh = 0.72 + 0.3 * R(), pp = (i * 0.19 + y * 0.31) % 2, uu = 0.2 + 0.72 * (pp > 1 ? 2 - pp : pp); for (let j = 0; j <= Rw; j++) { const t = j / Rw, q = hang(c, side, t * l, -.016 + .031*Math.min(1,t*4) + (layers-y)*.003*Math.sin(t*2.6)); q.z += Math.sin(i * 0.9 + t * 2 + ph) * 0.008 * t; pos.push(q.x, q.y, q.z); const nn = V([side * (0.35 + 0.65 * Math.min(1, t * 2.5)), 0.75 * (1 - t) + 0.15, Math.sin(i * 1.3 + ph) * 0.35]).normalize(); nor.push(nn.x, nn.y, nn.z); col.push(...shade(t, Math.floor(i / 2), C / 2, sh * (0.55 + 0.45 * (1 - y / layers) + 0.12 * t))); glow.push(g); uv.push(uu, 0.02 + t * 0.95); const bw = b(t); for (let k = 0; k < 4; k++) { si.push(bw[k] ? BI[bw[k][0]] : 0); sw.push(bw[k] ? bw[k][1] : 0); } } } for (let i = 0; i < C; i++) for (let j = 0; j < Rw; j++) { const a = base + i * (Rw + 1) + j, b = a + Rw + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); } } };
  const drape = (u, side, L, w, i, n, sway = 0.85, th = 0.3) => { // falls down one side of the neck
    const c = crest(u), j = 0.78 + R() * 0.35, l = L * (0.92 + R() * 0.16), pts = [];
    for (let k = 0; k <= 5; k++) { const t = k / 5, q = hang(c, side, t * l, -.018 + Math.min(1,t*4)*(.039+R()*.006)); q.z += Math.sin(t * 3 + i) * 0.012 * t; pts.push(q); }
    lock(pts, (t) => w * (t < 0.15 ? 0.8 + t : 1 - (t - 0.15) ** 2 * 1.05), c.ax, th, nb(u, sway), (t) => shade(t, i, n, j * (0.8 + 0.3 * t)), V([side, 0.25, 0]), .014);
  };
  const up = (u, L, w, i, n, lean = 0, th = 0.35, fireOn = false) => {
    const c = crest(u), j = 0.8 + R() * 0.35, pts = []; for (let k = 0; k <= 4; k++) { const t = k / 4; pts.push(c.p.clone().addScaledVector(c.n, t * L - 0.03).addScaledVector(c.ax, lean * t * t * L).add(new THREE.Vector3((R() - 0.5) * 0.02, 0, 0))); }
    lock(pts, (t) => w * (1 - t * 0.93), c.ax, th, nb(u, 0.25), (t) => (fireOn ? fire(t, j) : shade(t, i, n, j)));
  };
  const HF = (q, p, x) => new THREE.Vector3(x * s.head, J.head[1] + (q * -0.6418 + p * 0.7669) * s.head, J.head[2] + (q * 0.7669 + p * 0.6418) * s.head);
  const fore = (L, w, n, dir, off = 0) => { const down = dir[0] < 0; for (let i = 0; i < n; i++) { const o = i / Math.max(1, n - 1) - 0.5, pts = [], j = R(); for (let k = 0; k <= 5; k++) { const t = k / 5; if (down) { const q = -0.083 + t * L * (0.52 + 0.49 * j - .19*o), x = o * (0.085 + t * 0.026) + off * t + .038*Math.sin(t*4)*t + (j - 0.5) * 0.02 * t, sf = q < 0.03 ? 0.068 + (q + 0.06) * 0.267 : q < 0.13 ? 0.092 + (q - 0.03) * 0.07 : 0.099 - (q - 0.13) * 0.075, pp = sf * Math.pow(Math.max(0.04, 1 - Math.pow(Math.abs(x) / 0.085, 2.3)), 1 / 2.3); pts.push(HF(q, pp + .006 + .012*j*Math.sin(t*3.14) - .015*t - .009*(i%3===0?1:0) - .033*(1-t)**8, x)); } else { const f = V(J.fore); pts.push(new THREE.Vector3(o * 0.07 + off * t + o * t * 0.06, f.y + 0.014 + dir[0] * t * L * s.head - (t * t) * dir[2] * L, f.z - 0.03 + dir[1] * t * L * s.head)); } }
    lock(pts, (t) => w * (1 - t * t * 0.93), X, 0.35, (t) => [['head', 1 - t * t * 0.12], ['fore', t * t * 0.12]], (t) => shade(t, i + 3, n + 6, 0.7 + R() * 0.4), V([o, 0.6, 0.8]), 0.004); } };
  // The short side sees only the roots turning over the crest.
  function roll() {
    const path=new THREE.CatmullRomCurve3(Array.from({length:19},(_,i)=>crest(.105+.87*i/18).p));
    for(let j=0;j<6;j++) {
      const pts=[];
      for(let i=0;i<=52;i++) {
        const t=i/52, f=Math.sin(Math.PI*t)**.45, p=path.getPoint(t), d=path.getTangent(t);
        p.x=(j-3)*.005*f;
        pts.push(p.addScaledVector(V([0,d.z,-d.y]),-.011+f*(.026-.001*(j-3)**2+.0015*Math.cos(i*.7+j))));
      }
      const root=t=>nb(.105+.87*t,0)(0), tint=t=>shade(t,j,7,.87);
      card(pts,t=>.008,X,root,tint,V([0,1,-1]));
      if(j===5 || j===1) card(pts.map(p=>p.clone().add(V([0,-.011,.011]))),t=>.02,V([0,1,-1]),root,tint,X);
    }
  }
  const S = cfg.mane, N = 22;
  if (S === 0) {
    // Keep the four layers and 64 locks, with a shorter fall on the off side.
    curtain(-1, .445, 3, { sway: .65, u0: .1 });
    curtain(1, .285, 1, { sway: .52, u0: .12 });
    roll();
    for (let i = 0; i < 64; i++) {
      const short = i % 3 === 1, u = .1 + .845 * i / 63;
      const taper = Math.min(1, .08 + (u - .1) * 4, .1 + (1 - u) * 6);
      const length = (short ? .235 : .367) + R() * .087 + .022 * Math.sin(25 * u);
      drape(u, short ? 1 : -1, length * taper, .008 + R() * .008, i, 64, short ? .52 : .7);
    }
    fore(.32, .014, 23, [-.75, .75, 0]);
  }
  if (S === 1) { curtain(-1, 0.72, 5, { sway: 0.95 }); curtain(1, 0.5, 4, { sway: 0.95 }); for (const q of [-1, 1]) for (let i = 0; i < 9; i++) drape(0.04 + 0.94 * i / 8, q, 0.6, 0.035, i, 9, 0.95); fore(0.34, 0.03, 6, [-0.75, 0.7, 0], 0.02); }
  if (S === 2) { for (let i = 0; i < 30; i++) up(0.03 + 0.97 * i / 29, 0.19, 0.035, i, 30, 0.15); fore(0.13, 0.026, 3, [0.7, 0.6, 0]); }
  if (S === 3) { for (let i = 0; i < 8; i++) up(0.06 + 0.93 * i / 7, 0.36, 0.05, i, 8, 0.05, 0.8); fore(0.26, 0.04, 1, [0.9, 0.6, 0]); }
  if (S === 4) { for (let i = 0; i < 20; i++) { const u = 0.02 + 0.96 * i / 19; if (u < 0.42) for (const q of [-1, 1]) drape(u, q, 0.6, 0.055, i, 20, 0.9); else up(u, 0.07, 0.032, i, 20, 0.4); } fore(0.1, 0.03, 4, [0.4, 0.8, 0]); }
  if (S === 5) { for (const q of [-1, 1]) for (let i = 0; i < 11; i++) drape(0.05 + 0.93 * i / 10, q, 0.42, 0.022, i, 11, 0.95, 0.95); fore(0.3, 0.017, 5, [-0.75, 0.7, 0]); }
  if (S === 6) { for (let i = 0; i < 11; i++) { const u = 0.05 + 0.93 * i / 10, c = crest(u); puff(c.p.clone().addScaledVector(c.n, 0.02), 0.038, nb(u, 0)(0), shade(0.3, i, 11, 1), 0.05); puff(c.p.clone().addScaledVector(c.n, 0.055), 0.018, nb(u, 0)(0), c2, 0); } puff(V(J.fore).add(V([0, 0.03, 0.03])), 0.04, [['head', 1]], c1, 0.05); }
  if (S === 7) { for (let i = 0; i < 7; i++) { const u = 0.05 + 0.95 * i / 6, c = crest(u); puff(c.p.clone().addScaledVector(c.n, 0.09), 0.13 + 0.06 * u, nb(u, 0.2)(1), shade(0.5, 0, 7, 0.85), 0.2); } puff(V(J.fore).add(V([0, 0.10, 0.0])), 0.17 * s.head, [['head', 1]], shade(0.6, 6, 7, 0.9), 0.16); }
  if (S === 8) { curtain(-1, 0.4, 4); curtain(1, 0.14, 2); fore(0.42, 0.04, 6, [-0.72, 0.62, 0], 0.09); fore(0.36, 0.035, 4, [-0.6, 0.66, 0], 0.12); }
  if (S === 9) { for (let i = 0; i < 20; i++) up(0.03 + 0.9 * i / 19, 0.05, 0.04, i, 20, -0.4); for (let i = 0; i < 9; i++) { const f = V(J.fore), o = i / 8 - 0.5, pts = []; for (let k = 0; k <= 6; k++) { const a = k / 6 * 3.6; pts.push(new THREE.Vector3(o * 0.13, f.y + 0.02 + Math.sin(a) * 0.09 + k * 0.012, f.z - 0.03 + (1 - Math.cos(a)) * 0.075)); } lock(pts, (t) => 0.036 * (1 - t * 0.5), X, 0.7, () => [['head', 1]], (t) => shade(t, i, 9, 0.8 + R() * 0.25)); } }
  if (S === 10) { for (const q of [-1, 1]) curtain(q, 0.2, 4, { sway: 0.25 }); fore(0.17, 0.034, 6, [-0.7, 0.75, 0]); }
  if (S === 11) { g = 1.1; for (let r = 0; r < 2; r++) for (let i = 0; i < 24; i++) up(0.02 + 0.97 * i / 23, 0.2 + R() * 0.2, 0.055, i, 24, -0.5 - R() * 0.4, 0.6, true); g = 0; }
  // --- tail
  const T = cfg.tail, tb = [V(J.tail1), V(J.tail2), V(J.tail3), V(J.tail4)];
  const tailBones = (y) => { const ys = tb.map((v) => v.y); if (y > ys[1]) return [['tail1', 1]]; if (y > ys[2]) { const k = (ys[1] - y) / (ys[1] - ys[2]); return [['tail2', 1 - k * 0.5], ['tail3', k * 0.5]]; } const k = Math.min(1, (ys[2] - y) / (ys[2] - ys[3])); return [['tail3', 1 - k], ['tail4', k]]; };
  const strand = (L, spread, w, i, n, o = {}) => { const a = R() * 6.28, r = Math.sqrt(R()) * spread, root = tb[0].clone().lerp(tb[1], (o.from ?? 0) + R() * (o.rs ?? 0.8)), j = 0.75 + R() * 0.4, pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6; pts.push(new THREE.Vector3(root.x + Math.cos(a) * r * (0.32 + 0.68 * Math.sin(Math.min(1, t * 1.7) * Math.PI * 0.5)), Math.max(0.03, root.y - t * L * (o.lift ? 1 - t * o.lift : 1)), root.z - 0.05 * Math.sin(t * 2) - (o.back || 0) * t + Math.sin(a) * r * (0.32 + 0.68 * Math.sin(Math.min(1, t * 1.7) * Math.PI * 0.5)))); } lock(pts, (t) => w * (0.5 + 1.2 * t) * (1 - Math.max(0, t - 0.6) * 2.2), V([Math.cos(a + 1.57), 0, Math.sin(a + 1.57)]), o.th ?? 0.35, (t) => tailBones(pts[Math.round(t * 6)].y), (t) => (o.fire ? fire(t, j) : shade(t, i, n, j))); };
  if (T === 0) for (let i = 0; i < 52; i++) strand(1.1 + R() * 0.22, 0.072, 0.019, i, 52, { rs: 0.48, back: 0.035 });
  if (T === 1) for (let i = 0; i < 24; i++) strand(1.32, 0.13, 0.042, i, 24);
  if (T === 2) for (let i = 0; i < 12; i++) strand(0.36, 0.07, 0.036, i, 12);
  if (T === 3) { for (let i = 0; i < 12; i++) { const y = tb[1].y - i * 0.058, z = tb[1].z - Math.sin(i / 12 * 1.5) * 0.06; for (const q of [-1, 1]) puff(new THREE.Vector3(q * 0.022, y + q * 0.013, z), 0.04, tailBones(y), shade(i / 12, i * 2 + (q > 0 ? 1 : 0), 24, q > 0 ? 1 : 0.8), 0.03); } for (let i = 0; i < 6; i++) strand(0.98, 0.05, 0.02, i, 6, { from: 0.9, rs: 0.1 }); }
  if (T === 4) { puff(new THREE.Vector3(0, tb[1].y - 0.02, tb[1].z - 0.03), 0.17, [['tail2', 1]], shade(0.5, 1, 3, 0.95), 0.14); }
  if (T === 5) for (let i = 0; i < 14; i++) strand(0.85, 0.12, 0.018, i, 14, { th: 0.95 });
  if (T === 6) for (let i = 0; i < 2; i++) strand(0.9, 0.012, 0.012, i, 2, { th: 0.9 });
  if (T === 7) { g = 1.1; for (let i = 0; i < 26; i++) strand(0.75, 0.13, 0.05, i, 26, { fire: true, th: 0.6, back: 0.15 }); g = 0; }
  if (T === 8) for (let i = 0; i < 26; i++) strand(0.5, 0.2, 0.035, i, 26, { back: 0.12, rs: 1 });
  // Short guard hairs follow the rolled edge and point into the ear.
  g=0;
  for(const side of [-1,1]) for(let i=0;i<20;i++) {
    const bone=side>0?'earL':'earR', t=.46+.35*R(), a=.33+.26*t, edge=i%2?1:-1;
    const w=.039*(.55+.54*Math.sin(Math.PI*t))*THREE.MathUtils.smoothstep(t,-.09,.47)*(1-t**4)*(1+.15*(s.ear-1));
    const pts=[0,.5,1].map(k=>{
      const x=w*edge*(.73-.58*k), z=w*(.26+.29*k);
      return V(J[bone]).addScaledVector(V([side*(-.012+.058*t-.027*t**5-.03*(1-t)**4+x*Math.cos(a)+z*Math.sin(a)),.173*t*s.ear-.059+k*.019,.012-.035*t+.038*t**4+z*Math.cos(a)-x*Math.sin(a)]),s.head);
    });
    card(pts,k=>.006*(1-.94*k),V([0,1,0]),()=>[[bone,1]],k=>[.12+.07*k,.079+.05*k,.05+.04*k],V([0,0,1]));
  }
  for(const side of [-1,1]) for(let i=0;i<10;i++) {
    const bone=side>0?'earL':'earR', x=side*(R()-.5)*.046;
    const pts=[0,.5,1].map(t=>V(J[bone]).addScaledVector(V([x-side*.011*(1-t),-.039+t*(.034+.008*R()),.029+.009*Math.sin(t*Math.PI)-x*x*10]),s.head));
    card(pts,t=>.0035*(1-.94*t),X,t=>[[bone,.65+.35*t],['head',.35-.35*t]],t=>warm(warm(c1)),V([0,0,1]));
  }
  if (!pos.length) return null;
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); ge.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); ge.setAttribute('glow', new THREE.Float32BufferAttribute(glow, 1)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  ge.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); ge.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); ge.setIndex(idx);
  const m = new THREE.SkinnedMesh(ge, dynMaterial({ rough: 0.82, side: THREE.DoubleSide, unique: true, map: strandTex(), alphaTest: 0.34 })); m.material.alphaToCoverage = true; m.material.envMapIntensity = 0.45; strands(m.material); m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: strandTex(), alphaTest: 0.34, side: THREE.DoubleSide }); m.bind(skeleton, new THREE.Matrix4()); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; return m;
}
