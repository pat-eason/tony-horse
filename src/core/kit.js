// Kit: builds one merged, vertex-coloured geometry out of primitives.
// Used for everything that is not baked into a stage: horse gear, animals, vehicles, breakables.
import * as THREE from 'three';
import { hexLin } from './util.js';
import { dynMaterial } from './dynlight.js';

const cache = new Map();
const prim = (key, make) => { if (!cache.has(key)) { const g = make(); cache.set(key, g.index ? g.toNonIndexed() : g); } return cache.get(key); };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), N3 = new THREE.Matrix3(), V = new THREE.Vector3();

export class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.stack = [new THREE.Matrix4()]; }
  get top() { return this.stack[this.stack.length - 1]; }
  /** Run fn with a local transform. pos [x,y,z], rot [x,y,z] radians, scale number|[x,y,z] */
  at(pos, rot, scale, fn) {
    if (typeof rot === 'function') { fn = rot; rot = 0; scale = 1; }
    if (typeof scale === 'function') { fn = scale; scale = 1; }
    this.stack.push(this.top.clone().multiply(mat(pos, rot, scale))); fn(this); this.stack.pop(); return this;
  }
  add(geo, color, pos = [0, 0, 0], rot = 0, scale = 1, glow = 0) {
    M.copy(this.top).multiply(mat(pos, rot, scale)); N3.getNormalMatrix(M);
    const flip = M.determinant() < 0, c = Array.isArray(color) ? color : hexLin(color), a = geo.attributes.position, b = geo.attributes.normal;
    for (let i = 0; i < a.count; i++) {
      const j = flip ? i - (i % 3) + [0, 2, 1][i % 3] : i;
      V.fromBufferAttribute(a, j).applyMatrix4(M); this.p.push(V.x, V.y, V.z);
      V.fromBufferAttribute(b, j).applyMatrix3(N3).normalize(); this.n.push(V.x, V.y, V.z);
      this.c.push(c[0], c[1], c[2]); this.g.push(glow);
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
  text(str, w, h, color, bg, pos, rot) { (this.labels ||= []).push({ str, w, h, color, bg, m: this.top.clone().multiply(mat(pos, rot, 1)) }); return this; }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('glow', new THREE.Float32BufferAttribute(this.g, 1));
    return g;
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
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dynMaterial({ map: t, vertexColors: false })); q.applyMatrix4(m); return q;
}
