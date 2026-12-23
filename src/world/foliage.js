// Trees, corn and grass built from photographed branches (tools/tex.py, leaf_*.png): limbs, layered leaf cards with dark interiors, swaying in the wind. All instanced.
import { asset } from '../core/asset.js';
import * as THREE from 'three'; import { patchAmbient } from '../core/dynlight.js'; import { rng } from '../core/util.js'; import { MAT_INFO } from './matinfo.js'; import { surfaceTextures, loadPhoto } from './textures.js';
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
const TEX = new Map(), FILE = { fern: 'palm' }, file = (sp) => FILE[sp] || (['oak', 'fall', 'pine', 'snowpine', 'palm', 'tuft', 'weeds', 'corn'].includes(sp) ? sp : 'oak');
const leaf = (n) => { if (!TEX.has(n)) TEX.set(n, new THREE.TextureLoader().loadAsync(asset(`tex/env/leaf_${n}.png`)).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TEX.get(n).t = t; return t; })); return TEX.get(n); };
/** fetch the pictures a stage's plants need before anything is built */
export const loadLeaves = (items) => { const n = new Set(); for (const i of items) { if (i.kind === 'tree') n.add(file(i.sp || 'oak')); if (i.kind === 'corn') n.add('corn'); if (i.kind === 'tufts') n.add('tuft').add('weeds'); } return Promise.all([...[...n].map(leaf), n.size ? loadPhoto('bark') : null]); };
const map = (n) => leaf(n).t;
function plant(mapT, stage, k, o = {}) {
  stage.wind ||= { value: 0 }; const m = patchAmbient(new THREE.MeshStandardMaterial({ map: mapT, alphaTest: 0.42, alphaToCoverage: true, side: THREE.DoubleSide, roughness: o.rough ?? 0.72, vertexColors: true })), prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { prev?.call(m, s, r); s.uniforms.uW = stage.wind;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uW;').replace('#include <begin_vertex>', `#include <begin_vertex>\n{ vec4 w0 = instanceMatrix*vec4(position,1.); float a = ${k.toFixed(3)}*max(0., position.y + ${(o.base ?? 0).toFixed(2)}); transformed.x += sin(uW*1.7+w0.x*.35+w0.z*.2)*a + sin(uW*5.1+w0.x*2.7+w0.y*3.1)*a*.22; transformed.z += cos(uW*1.3+w0.z*.4)*a*.7 + cos(uW*4.3+w0.y*2.3+w0.z*2.9)*a*.2; }`);
    // cards are lit as the rounded clump they stand for; far copies keep their fullness as the picture shrinks
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize( vNormal );').replace('#include <map_fragment>', '#include <map_fragment>\n{ vec2 q = vMapUv * vec2( textureSize( map, 0 ) ); float lod = max( 0., .5 * log2( max( dot( dFdx( q ), dFdx( q ) ), dot( dFdy( q ), dFdy( q ) ) ) ) ); diffuseColor.a *= 1. + lod * .24; }'); };
  m.customProgramCacheKey = () => 'plant' + k + (o.base ?? 0); return m;
}
const shade = (mapT) => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mapT, alphaTest: 0.4, side: THREE.DoubleSide });
class Cards {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  /** one quad: four corners a b c d, with a normal and a shade for each */
  quad(q, nor, sh, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) { for (const j of [0, 1, 2, 0, 2, 3]) { this.p.push(...q[j]); this.n.push(...nor[j]); this.u.push(...uv[j]); const s = sh[j]; this.c.push(s, s, s); } }
  geo() { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); return g; }
}
// where the leaf masses sit in a broadleaf crown (x, y, z, radius)
const CROWN = [[0, 0.28, 0, 0.66], [0.5, -0.02, 0.22, 0.5], [-0.42, 0.06, 0.4, 0.5], [-0.2, -0.04, -0.52, 0.5], [0.34, 0.12, -0.42, 0.46], [-0.58, -0.22, -0.08, 0.4], [0.16, -0.26, 0.6, 0.4], [0.62, -0.28, -0.24, 0.36]];
function crown() {
  const r = rng(5), K = new Cards(), up = new THREE.Vector3(0, 1, 0);
  CROWN.forEach(([mx, my, mz, mr], q) => { const n = Math.round(9 + mr * 26); for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + q, y = 1 - (i + 0.5) / n * 1.85, rr = Math.sqrt(Math.max(0, 1 - y * y)), inner = i % 5 === 4, k = (inner ? 0.35 : 0.7 + r() * r() * 0.55) * mr; Z.set(Math.cos(a) * rr, y, Math.sin(a) * rr); const c = [mx + Z.x * k, my + Z.y * k * 0.86, mz + Z.z * k];
    Z.x += (r() - 0.5) * 1.3; Z.y += (r() - 0.5) * 1.1 + 0.25; Z.z += (r() - 0.5) * 1.3; Z.normalize(); X.crossVectors(up, Z).normalize(); Y.crossVectors(Z, X); const w = r() * 6.283, s = (0.21 + r() * 0.09) * (inner ? 1.25 : 1), cs = Math.cos(w) * s, sn = Math.sin(w) * s;
    const Qd = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const e = u * cs - v * sn, f = u * sn + v * cs; return [c[0] + X.x * e + Y.x * f, c[1] + X.y * e + Y.y * f, c[2] + X.z * e + Y.z * f]; });
    const nr = Qd.map((p) => P.set(p[0] - mx * 0.5, p[1] + 0.3, p[2] - mz * 0.5).normalize().multiplyScalar(0.8).addScaledVector(Z, 0.35).normalize().toArray()), sh = Qd.map((p) => { const d = Math.hypot(p[0], p[1] * 1.05, p[2]); return Math.min(1, (inner ? 0.3 : 0.42) + Math.max(0, d - 0.25) * 0.62) * (0.8 + 0.2 * Math.max(-1, Math.min(1, p[1] * 1.6))); }); K.quad(Qd, nr, sh);
  } }); return K.geo();
}
/** conifers: whorls of flat boughs that droop from the stem, long at the bottom, short at the top */
function spire() {
  const r = rng(11), K = new Cards(), tiers = 17; for (let t = 0; t < tiers; t++) { const v = t / (tiers - 1), n = Math.round(9 - v * 4), len = (1 - v) ** 0.85 * 0.98 + 0.13, y0 = -1 + v * 1.86; for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + t * 1.1 + r() * 0.5, L = len * (0.82 + r() * 0.32), W = L * 0.46 + 0.05, dr = 0.12 + (1 - v) * 0.42 + r() * 0.12, roll = (r() - 0.5) * 0.9, c = Math.cos(a), s = Math.sin(a); let px = 0.02, py = y0, tilt = 0.32 * v - dr * 0.4; const rows = [];
    for (let k = 0; k <= 3; k++) { const ro = roll * 0.55; rows.push([[c * px + s * W * Math.cos(ro), py - W * Math.sin(ro) - 0.05, s * px - c * W * Math.cos(ro)], [c * px, py, s * px], [c * px - s * W * Math.cos(ro), py + W * Math.sin(ro) - 0.05, s * px + c * W * Math.cos(ro)], px]); px += Math.cos(tilt) * L / 3; py += Math.sin(tilt) * L / 3; tilt -= dr * 0.45; }
    for (let k = 0; k < 3; k++) for (const h of [0, 1]) { const A = rows[k], B = rows[k + 1], nn = (p) => P.set(p[0], 0.55 + Math.hypot(p[0], p[2]) * 0.2, p[2]).normalize().toArray(), sh = (p) => Math.min(1, 0.3 + Math.hypot(p[0], p[2]) / (len + 0.02) * 0.72), q = [A[h], A[h + 1], B[h + 1], B[h]]; K.quad(q, q.map(nn), q.map(sh), [[h / 2, k / 3], [(h + 1) / 2, k / 3], [(h + 1) / 2, (k + 1) / 3], [h / 2, (k + 1) / 3]]); }
  } } return K.geo();
}
function fronds(fern) {
  const K = new Cards(), r = rng(9), n = fern ? 26 : 24, N = 7; for (let f = 0; f < n; f++) { const a = f * 2.39996, el = fern ? 0.35 + (f % 5) * 0.2 : -0.35 + (f % 6) * 0.3, L = (fern ? 0.95 : 1.2) * (0.85 + r() * 0.3), wd = fern ? 0.13 : 0.3; let px = 0, py = 0, t = el; const row = [], c = Math.cos(a), s = Math.sin(a);
    for (let k = 0; k <= N; k++) { const fold = 0.14 * wd * 2; row.push([[c * px - s * wd, py - fold - 0.02, s * px + c * wd], [c * px, py + 0.03, s * px], [c * px + s * wd, py - fold - 0.02, s * px - c * wd], P.set(-Math.sin(t) * c * 0.6, 1, -Math.sin(t) * s * 0.6).normalize().toArray(), 0.5 + 0.5 * k / N]); px += Math.cos(t) * L / N; py += Math.sin(t) * L / N; t -= (fern ? 0.55 : 0.46) * 5 / N; }
    for (let k = 0; k < N; k++) for (const h of [0, 1]) { const A = row[k], B = row[k + 1]; K.quad([A[h], A[h + 1], B[h + 1], B[h]], [A[3], A[3], B[3], B[3]], [A[4], A[4], B[4], B[4]], [[h / 2, k / N], [(h + 1) / 2, k / N], [(h + 1) / 2, (k + 1) / N], [h / 2, (k + 1) / N]]); } } return K.geo();
}
/** limbs from the top of the trunk out into the crown */
function limbs() { const K = new Cards(), n = 6, A = new THREE.Vector3(0, -1.02, 0); CROWN.forEach(([x, y, z, m], q) => { const B = new THREE.Vector3(x * 1.1, y + m * 0.25, z * 1.1), D = B.clone().sub(A).normalize(); X.set(D.y, -D.x, 0.01).normalize(); Y.crossVectors(D, X); const mid = A.clone().lerp(B, 0.5).add(new THREE.Vector3(x * 0.18, -0.06, z * 0.18)), pts = [A, mid, B], R = [0.062, 0.036, 0.012]; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const q4 = [[k, i], [k, i + 1], [k + 1, i + 1], [k + 1, i]].map(([e, j]) => { const w = j / n * 6.283, ux = X.x * Math.cos(w) + Y.x * Math.sin(w), uy = X.y * Math.cos(w) + Y.y * Math.sin(w), uz = X.z * Math.cos(w) + Y.z * Math.sin(w); return [[pts[e].x + ux * R[e], pts[e].y + uy * R[e], pts[e].z + uz * R[e]], [ux, uy, uz], [j / n * 0.5, e * 0.7 + q * 0.13]]; }); K.quad(q4.map((v) => v[0]), q4.map((v) => v[1]), [0.75, 0.75, 0.5, 0.5].map((v, j) => (k ? 0.5 : v)), q4.map((v) => v[2])); } }); return K.geo(); }
export function foliage(list, stage) {
  const G = new THREE.Group(), r = rng(5), kinds = {}; for (const t of list) (kinds[t.sp || 'oak'] ||= []).push(t);
  for (const [sp, L] of Object.entries(kinds)) {
    const fr = sp === 'palm' || sp === 'fern', co = sp.endsWith('pine'), T = map(file(sp)), g = fr ? fronds(sp === 'fern') : co ? spire() : crown(), im = new THREE.InstancedMesh(g, plant(T, stage, fr ? 0.05 : 0.02, { base: 1, rough: sp === 'palm' ? 0.55 : 0.8 }), L.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.customDepthMaterial = shade(T); const li = fr || co ? null : new THREE.InstancedMesh(limbs(), patchAmbient(new THREE.MeshStandardMaterial({ map: surfaceTextures('bark').map, vertexColors: true, roughness: 1 })), L.length);
    L.forEach((t, i) => { const w = fr || co ? 1 : 0.94 + r() * 0.14; M.compose(P.set(...t.pos).add(S.set(0, t.h, 0)), Q.setFromEuler(E.set(0, r() * 6.283, 0)), S.set(t.r * w, t.r * (t.sq || 0.85) * (2 - w), t.r * w)); im.setMatrixAt(i, M); li?.setMatrixAt(i, M); const v = r(); im.setColorAt(i, sp === 'fall' ? C.setHSL(0.07 + v * 0.06, 0.2, 0.48 + r() * 0.16) : sp === 'snowpine' ? C.setScalar(0.82 + v * 0.14) : co ? C.setHSL(0.24, 0.12, 0.66 + v * 0.22) : C.setHSL(0.16 + v * 0.07, 0.22, 0.5 + r() * 0.16)); });
    if (li) { li.castShadow = li.receiveShadow = true; li.frustumCulled = false; G.add(li); } G.add(im);
  } return G;
}
/** n crossed upright cards, darker at the foot */
const cross = (w, h, n = 2, lean = 0) => { const K = new Cards(), r = rng(3); for (let k = 0; k < n; k++) { const a = (k + r() * 0.4) / n * Math.PI, c = Math.cos(a) * w / 2, s = Math.sin(a) * w / 2, l = lean * (r() - 0.5) * 2, o = lean * (r() - 0.5); K.quad([[-c + o, 0, -s], [c + o, 0, s], [c + s * l + o, h, s - c * l], [-c + s * l + o, h, -s - c * l]], [0, 0, 0, 0].map(() => [0, 1, 0]), [0.42, 0.42, 1, 1]); } return K.geo(); };
function cards(g, T, n, stage, k, shadow) { const im = new THREE.InstancedMesh(g, plant(T, stage, k, { rough: 0.9 }), n); im.receiveShadow = true; im.castShadow = !!shadow; im.frustumCulled = false; if (shadow) im.customDepthMaterial = shade(T); return im; }
export function corn(fields, stage) {
  const L = [], r = rng(8); for (const f of fields) for (let x = -f.w / 2; x < f.w / 2; x += 1.05) for (let z = -f.d / 2; z < f.d / 2; z += 0.8) { const p = [x + (r() - 0.5) * 0.3, z + (r() - 0.5) * 0.4]; if ((f.holes || []).some(([hx, hz, hr]) => Math.hypot(p[0] - hx, p[1] - hz) < hr) || (f.paths || []).some(([a, b, c, d]) => p[0] > a && p[0] < c && p[1] > b && p[1] < d)) continue; L.push([f.pos[0] + p[0], f.pos[1], f.pos[2] + p[1]]); }
  const im = cards(cross(1.7, 2.6, 3), map('corn'), L.length, stage, 0.03, true); L.forEach((p, i) => { im.setMatrixAt(i, M.compose(P.set(...p), Q.setFromEuler(E.set(0, r() * 6, 0)), S.setScalar(0.82 + r() * 0.36))); im.setColorAt(i, C.setHSL(0.14, 0.18, 0.56 + r() * 0.26)); }); return im;
}
/** grass, three times as thick as asked for, with a clump of wild flowers here and there */
export function tufts(fields, stage) {
  const G = new THREE.Group(), r = rng(6), A = [], B = []; for (const f of fields) for (let k = 0; k < f.n * 3; k++) { let x, z, ok = false; for (let q = 0; q < 8 && !ok; q++) { x = f.pos[0] + (r() - 0.5) * f.w; z = f.pos[2] + (r() - 0.5) * f.d; ok = !(f.avoid || []).some(([a, b, c, d]) => x > a && x < c && z > b && z < d); } if (!ok) continue; const clump = Math.sin(x * 0.9 + 1.3) * Math.sin(z * 0.8) + Math.sin(x * 0.31) * Math.cos(z * 0.27); if (clump < -0.55 && r() < 0.7) continue; (r() < 0.09 ? B : A).push([x, f.pos[1], z, 0.55 + Math.max(0, clump) * 0.35 + r() * 0.6]); }
  for (const [L, n, g, y] of [[A, 'tuft', cross(0.85, 0.46, 3, 0.14), 0.62], [B, 'weeds', cross(0.62, 0.5, 2, 0.08), 0.68]]) { if (!L.length) continue; const im = cards(g, map(n), L.length, stage, 0.1); L.forEach(([a, b, c, s], i) => { im.setMatrixAt(i, M.compose(P.set(a, b, c), Q.setFromEuler(E.set((r() - 0.5) * 0.2, r() * 6, (r() - 0.5) * 0.2)), S.set(s, s * (0.75 + r() * 0.5), s))); im.setColorAt(i, C.setHSL(0.17 + r() * 0.05, 0.16, y + r() * 0.2)); }); G.add(im); }
  return G;
}
