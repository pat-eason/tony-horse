// Kit: builds one merged, vertex-coloured geometry out of primitives.
// Used for everything that is not baked into a stage: horse gear, animals, vehicles, breakables.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'; import { hexLin } from './util.js';
import { dynMaterial } from './dynlight.js';

const cache = new Map();
const prim = (key, make) => { if (!cache.has(key)) { const g = make(); cache.set(key, g.index ? g.toNonIndexed() : g); } return cache.get(key); };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), N3 = new THREE.Matrix3(), V = new THREE.Vector3();

export class Kit {
  constructor() { this.parts = new Map(); this.use(''); this.stack = [new THREE.Matrix4()]; }
  /** switch material: everything added from here on goes to the part of that name, see group() */
  use(name) { if (!this.parts.has(name)) this.parts.set(name, { p: [], n: [], c: [], g: [] }); this.stuff = name; const q = this.parts.get(name); this.p = q.p; this.n = q.n; this.c = q.c; this.g = q.g; return this; }
  get empty() { return !this.labels && [...this.parts.values()].every((q) => !q.p.length); }
  get top() { return this.stack[this.stack.length - 1]; }
  /** Run fn with a local transform. pos [x,y,z], rot [x,y,z] radians, scale number|[x,y,z] */
  at(pos, rot, scale, fn) {
    if (typeof rot === 'function') { fn = rot; rot = 0; scale = 1; }
    if (typeof scale === 'function') { fn = scale; scale = 1; }
    this.stack.push(this.top.clone().multiply(mat(pos, rot, scale))); fn(this); this.stack.pop(); return this;
  }
  add(geo, color, pos = [0, 0, 0], rot = 0, scale = 1, glow = 0) {
    M.copy(this.top).multiply(mat(pos, rot, scale)); N3.getNormalMatrix(M);
    const flip = M.determinant() < 0, c = Array.isArray(color) ? color : hexLin(color), a = geo.attributes.position, b = geo.attributes.normal, own = geo.attributes.color;
    for (let i = 0; i < a.count; i++) {
      const j = flip ? i - (i % 3) + [0, 2, 1][i % 3] : i;
      V.fromBufferAttribute(a, j).applyMatrix4(M); this.p.push(V.x, V.y, V.z);
      V.fromBufferAttribute(b, j).applyMatrix3(N3).normalize(); this.n.push(V.x, V.y, V.z);
      if (own) this.c.push(own.getX(j), own.getY(j), own.getZ(j)); else this.c.push(c[0], c[1], c[2]); this.g.push(glow);
    }
    return this;
  }
  box(w, h, d, color, pos, rot, glow) { return this.add(prim('box', () => new THREE.BoxGeometry(1, 1, 1)), color, pos, rot, [w, h, d], glow); }
  ball(r, color, pos, rot, sc = 1, glow) { const s = Array.isArray(sc) ? sc : [sc, sc, sc]; return this.add(prim('ball', () => new THREE.SphereGeometry(1, 14, 10)), color, pos, rot, s.map((v) => v * r), glow); }
  dome(r, color, pos, rot, sc = 1, glow) { const s = Array.isArray(sc) ? sc : [sc, sc, sc]; return this.add(prim('dome', () => new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)), color, pos, rot, s.map((v) => v * r), glow); }
  cyl(r0, r1, h, color, pos, rot, seg = 14, glow) { return this.add(prim(`cyl${r0}/${r1}/${seg}`, () => new THREE.CylinderGeometry(r1, r0, 1, seg)), color, pos, rot, [1, h, 1], glow); }
  cone(r, h, color, pos, rot, seg = 12, glow) { return this.cyl(r, 0.0001, h, color, pos, rot, seg, glow); }
  torus(R, r, color, pos, rot, sc = 1, arc = Math.PI * 2, glow) { return this.add(prim(`tor${R}/${r}/${arc}`, () => new THREE.TorusGeometry(R, r, 8, 22, arc)), color, pos, rot, sc, glow); }
  disc(r, color, pos, rot, seg = 20, glow) { return this.cyl(r, r, 0.004, color, pos, rot, seg, glow); }
  /** extruded 2D outline: pts [[x,y],...] */
  slab(pts, depth, color, pos, rot, sc = 1, glow) {
    const sh = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
    let g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2);
    if (g.index) g = g.toNonIndexed();
    return this.add(g, color, pos, rot, sc, glow);
  }
  tube(points, r, color, seg = 24, glow, r1) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    let g = new THREE.TubeGeometry(curve, seg, 1, 7, false); const a = g.attributes.position, uv = g.attributes.uv, c = new THREE.Vector3();
    for (let i = 0; i < a.count; i++) { const t = uv.getX(i); curve.getPointAt(t, c); V.fromBufferAttribute(a, i).sub(c).multiplyScalar(r1 === undefined ? r : r + (r1 - r) * t).add(c); a.setXYZ(i, V.x, V.y, V.z); }
    return this.add(g.toNonIndexed(), color, [0, 0, 0], 0, 1, glow);
  }
  /** a smooth skin over rows of points. wrap: each row is a closed loop. cap: close the first and last loops. color: one colour, or (row, column) => colour */
  grid(rows, color, { wrap = false, cap = false, flat = false, glow = 0 } = {}) {
    const n = rows[0].length, P = [], I = [], C = typeof color === 'function' ? [] : null; rows.forEach((R, i) => R.forEach((v, j) => { P.push(...v); C?.push(...hexLin(color(i, j))); }));
    const m = wrap ? n : n - 1; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * n + j, b = i * n + (j + 1) % n; I.push(a, b, b + n, a, b + n, a + n); }
    if (cap) for (const i of [0, rows.length - 1]) { const R = rows[i], b = P.length / 3; for (const v of R) { P.push(...v); C?.push(...hexLin(color(i, 0))); } const m0 = [0, 1, 2].map((q) => R.reduce((t, v) => t + v[q], 0) / n); P.push(...m0); C?.push(...hexLin(color(i, 0))); for (let j = 0; j < n; j++) { const a = b + j, c = b + (j + 1) % n; I.push(...(i ? [a, c, b + n] : [c, a, b + n])); } }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (C) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); if (flat) g = g.toNonIndexed(); g.computeVertexNormals(); return this.add(g.index ? g.toNonIndexed() : g, C ? 0xffffff : color, [0, 0, 0], 0, 1, glow);
  }
  /** turned on a lathe: profile [[radius, height], ...] */
  turn(pr, color, pos, rot, sc = 1, seg = 28, glow = 0) { return this.at(pos || [0, 0, 0], rot || 0, sc, () => this.grid(pr.map(([r, y]) => Array.from({ length: seg }, (_, j) => { const a = -j / seg * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; })), color, { wrap: true, glow })); }
  /** a box with soft edges */
  rbox(w, h, d, r, color, pos, rot, glow) { const q = Math.min(r, w / 2, h / 2, d / 2) * 0.999; return this.add(prim(`rb${w}/${h}/${d}/${q}`, () => new RoundedBoxGeometry(w, h, d, 2, q)), color, pos, rot, 1, glow); }
  text(str, w, h, color, bg, pos, rot) { (this.labels ||= []).push({ str, w, h, color, bg, m: this.top.clone().multiply(mat(pos, rot, 1)) }); return this; }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('glow', new THREE.Float32BufferAttribute(this.g, 1));
    return g;
  }
  /** one mesh per material used. stuff: name => material */
  group(stuff) {
    const G = new THREE.Group(); for (const [name, q] of this.parts) {
      if (!q.p.length) continue; this.use(name); const g = this.geometry(), uv = new Float32Array(q.p.length / 3 * 2); for (let i = 0, j = 0; i < q.p.length; i += 3, j += 2) { const x = Math.abs(q.n[i]), y = Math.abs(q.n[i + 1]), z = Math.abs(q.n[i + 2]), a = x > y && x > z ? 2 : 0, b = y >= x && y >= z ? 2 : 1; uv[j] = q.p[i + a]; uv[j + 1] = q.p[i + b]; }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const m = new THREE.Mesh(g, stuff(name)); m.castShadow = m.receiveShadow = true; G.add(m);
    }
    for (const l of this.labels || []) G.add(labelMesh(l)); return G;
  }
  mesh(opts) {
    const m = new THREE.Mesh(this.geometry(), dynMaterial(opts)); m.castShadow = m.receiveShadow = true;
    for (const l of this.labels || []) m.add(labelMesh(l));
    return m;
  }
}
function mat(pos = [0, 0, 0], rot = 0, scale = 1) {
  if (typeof rot === 'number') E.set(0, rot, 0); else E.set(rot[0], rot[1], rot[2]);
  if (typeof scale === 'number') S.set(scale, scale, scale); else S.set(...scale);
  return new THREE.Matrix4().compose(P.set(...pos), Q.setFromEuler(E), S);
}
function labelMesh({ str, w, h, color, bg, m }) {
  const c = document.createElement('canvas'); c.width = 256; c.height = Math.max(16, Math.round(256 * h / w));
  const x = c.getContext('2d'); x.fillStyle = bg || '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
  let s = c.height * 0.8; x.font = `${s}px Anton, Impact, sans-serif`; const tw = x.measureText(str).width; if (tw > 236) s *= 236 / tw;
  x.font = `${s}px Anton, Impact, sans-serif`; x.fillText(str, 128, c.height * 0.54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dynMaterial({ map: t, vertexColors: false })); q.userData.label = t; q.applyMatrix4(m); return q;
}
