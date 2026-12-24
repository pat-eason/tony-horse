// Who and what turns up when a horse needs helping to its feet (getup.js): the hand of the player, the hens, and the heavy equipment.
import * as THREE from 'three'; import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'; import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { asset } from '../core/asset.js'; import { dynMaterial } from '../core/dynlight.js'; import { Kit } from '../core/kit.js'; import { loadAnimals, Beast } from '../world/animals.js'; import { stuff, Fit, strap, flat } from './fit.js';
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, range = (n, f) => Array.from({ length: n }, (_, i) => f(i)), X = new THREE.Vector3(1, 0, 0);
let hand = null, hens = false, job = null;
/** fetch the models before anybody falls over. A scene whose cast has not arrived is simply not picked */
export const warmCast = () => job ||= Promise.all([
  new GLTFLoader().loadAsync(asset('models/hand.glb')).then((g) => { hand = g.scene; }).catch((e) => console.warn('hand', e.message)),
  loadAnimals([0, 1, 2].map((v) => ({ kind: 'chicken', v }))).then(() => { hens = new Beast('hen').hi?.length > 0; }),
]);
export const hasHand = () => !!hand, hasHens = () => hens;
export const henSet = (n) => range(n, (i) => { const b = new Beast(['hen2', 'hen', 'hen3'][i % 3], 0.37 * i + 0.11); b.detail(true); b.eat = false; b.next = 99; return b; });

/** The hand: tools/models/hand.py, ten centimetres to the unit. x is the thumb side, y the way the fingers point, z out of the back of the hand */
export class Hand {
  constructor(sleeve = 0x7d1f2a) {
    const g = this.obj = clone(hand); this.B = {}; this.R = {}; g.updateMatrixWorld(true); g.traverse((n) => { if (n.isBone) this.B[n.name] = n; if (!n.isMesh) return; const m = n.material; if (m.map) m.map.anisotropy = 8; n.material = dynMaterial({ map: m.map, bump: m.normalMap, bumpK: 0.8, vertexColors: false, rough: 0.5, unique: true }); n.castShadow = n.receiveShadow = true; n.frustumCulled = false; });
    for (const [k, b] of Object.entries(this.B)) { const p = b.parent.getWorldQuaternion(new THREE.Quaternion()); this.R[k] = { l: b.quaternion.clone(), p, i: p.clone().invert() }; }
    // the arm of a jumper, bunched up where it meets the ribbed cuff
    const k = new Kit(), N = 40, ring = (y, w, h, f = 0) => range(N, (i) => { const a = i / N * TAU, q = 1 + f * (sin(a * 3 + y * 5) * 0.6 + sin(a * 5 - y * 8) * 0.4); return [cos(a) * w * q, y, -0.03 + sin(a) * h * q]; });
    k.use('knit'); k.grid(range(12, (i) => { const u = i / 11, e = Math.sqrt(1 - (2 * u - 1) ** 4); return ring(-0.62 - u * 0.52, 0.33 + 0.05 * e + u * 0.06, 0.245 + 0.05 * e + u * 0.05); }), (i, j) => (j % 4 < 2 ? sleeve : (sleeve >> 1) & 0x7f7f7f), { wrap: true });
    k.use('fuzz'); k.grid(range(46, (i) => { const u = i / 45, y = -1.06 - u * 9.5, b = Math.exp(-u * 13), s = sin(i * 1.9) * 0.5 + sin(i * 0.83 + 1) * 0.5; return ring(y, 0.47 + 0.16 * b + u * 0.5 + 0.045 * s * (0.35 + b), 0.37 + 0.15 * b + u * 0.42 + 0.045 * s * (0.35 + b), 0.035); }), sleeve, { wrap: true });
    this.sleeve = k.group(stuff); this.obj.add(this.sleeve);
  }
  turn(k, x, y = 0, z = 0) { const b = this.B[k], r = this.R[k]; b.quaternion.copy(r.i).multiply(Hand.q.setFromEuler(Hand.e.set(x, y, z))).multiply(r.p).multiply(r.l); }
  /** 0 is wide open, 1 is closed round a horse. wag lets the fingers drum one after another */
  grip(g, wag = 0, t = 0) {
    const F = [['idx', 0.02], ['mid', 0], ['rin', -0.02], ['pin', -0.05]]; F.forEach(([n, s], i) => { const w = wag * sin(t * 11 - i * 0.9) * 0.16, a = -0.42 + g * 0.86 + w; this.turn(n + 1, -a, 0, s * (1 - g) * 3); this.turn(n + 2, -(-0.3 + g * 0.92 + i * 0.04 * g + w)); this.turn(n + 3, -(-0.2 + g * 0.55 + w)); });
    this.turn('thu1', -0.1 + g * 1.0, 0.12, -0.18 + g * 0.3); this.turn('thu2', -g * 0.22, -g * 0.12, 0); this.turn('thu3', 0.12 - g * 0.4, -g * 0.1, 0);
  }
  static q = new THREE.Quaternion(); static e = new THREE.Euler(0, 0, 0, 'YXZ');
}

/** one feather lying along +x, its vane d wide */
const feather = (k, L, d, c, bend = 0.05) => k.grid(range(9, (i) => { const u = i / 8, w = d * (u < 0.2 ? 0.45 + u * 2.2 : u < 0.72 ? 0.89 + 0.11 * sin((u - 0.2) * 6) : Math.sqrt(Math.max(0, 1 - ((u - 0.72) / 0.28) ** 2)) * 0.92 + 0.03); return [-0.62, -0.3, 0, 0.3, 0.38].map((v, j) => [u * L, -bend * u * u * L + (j === 2 ? 0.005 : 0) - Math.abs(v) * 0.03 * w, v * w - 0.10 * u * u * L]); }), (i, j) => (j === 2 ? 0xd9d2c0 : c));
/** a swan's wing in two joints. side is 1 or -1 */
export function wing(side) {
  const root = new THREE.Group(), tip = new THREE.Group(), a = new Kit(), b = new Kit(); a.use('card'); b.use('card');
  const row = (k, n, x0, x1, L0, L1, w, y, ya, yb, z) => { for (let i = 0; i < n; i++) { const t = i / (n - 1); k.at([x0 + (x1 - x0) * t, y + i * 0.0016, z - 0.02 * t], [0, ya + (yb - ya) * t, 0], () => feather(k, L0 + (L1 - L0) * t, w, [0xd9d6cc, 0xcfcabc, 0xd5d1c5][i % 3])); } };
  row(a, 10, 0.02, 0.62, 0.5, 0.62, 0.115, 0, 1.75, 1.42, -0.02); row(a, 9, 0.02, 0.62, 0.3, 0.36, 0.10, 0.018, 1.75, 1.42, 0.0); row(a, 9, 0.03, 0.62, 0.17, 0.2, 0.09, 0.034, 1.7, 1.45, 0.015);
  row(b, 10, 0.02, 0.44, 0.66, 0.92, 0.12, 0, 1.4, 0.12, -0.01); row(b, 8, 0.0, 0.4, 0.38, 0.48, 0.10, 0.018, 1.4, 0.35, 0.0); row(b, 8, 0.0, 0.38, 0.2, 0.22, 0.085, 0.034, 1.4, 0.5, 0.012);
  for (const [k, L] of [[a, 0.66], [b, 0.44]]) { k.use('fuzz'); k.grid(range(12, (i) => { const u = i / 11, r = (0.062 - 0.026 * u) * Math.sqrt(1 - (2 * u - 1) ** 8 * 0.98) * (k === a ? 1 : 0.72); return range(10, (j) => [u * L, 0.02 + cos(j / 10 * TAU) * r * 0.72, 0.035 + 0.02 * sin(u * PI) + sin(j / 10 * TAU) * r]); }), 0xd6d2c6, { wrap: true, cap: true }); }
  root.add(a.group(stuff), tip); tip.position.set(0.64, 0, 0.0); tip.add(b.group(stuff)); root.scale.x = side; return { root, tip };
}

/** a flying saucer that has seen some use, and the driver */
export function saucer() {
  const k = new Kit(); k.use('metal'); k.turn([[0.02, 0.32], [0.8, 0.3], [0.98, 0.25], [1.5, 0.1], [1.92, 0.015], [2.0, -0.03], [1.94, -0.075], [1.55, -0.14], [1.1, -0.26], [0.95, -0.3]], (i) => (i > 3 && i < 7 ? 0xb9c4cc : 0x93a1ab), [0, 0, 0], 0, 1, 56);
  k.use('dull'); k.turn([[0.95, -0.3], [0.9, -0.36], [0.62, -0.38], [0.6, -0.3], [0.02, -0.28]], 0x3c454d, [0, 0, 0], 0, 1, 40); k.torus(0.8, 0.045, 0x59646d, [0, 0.31, 0], [PI / 2, 0, 0]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.at([0, 0, 0], a, () => { k.rbox(0.012, 0.01, 0.62, 0.004, 0x4a545c, [0, 0.185, 1.32], [0.235, 0, 0]); k.ball(0.018, 0x707b84, [0.18, 0.225, 1.2]); }); }
  k.use('gloss'); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; k.ball(0.075, [0xff5a3d, 0xffd84d, 0x59d8ff][i % 3], [cos(a) * 1.84, -0.03, sin(a) * 1.84], 0, [1, 0.75, 1], 1.9); } k.turn([[0.02, -0.33], [0.5, -0.33], [0.55, -0.3]], 0x9dffc8, [0, 0, 0], 0, 1, 30, 2.4);
  k.ball(0.19, 0x7f9a86, [0, 0.72, 0], 0, [0.92, 1.12, 0.98]); k.ball(0.12, 0x7f9a86, [0, 0.58, 0.05], 0, [0.75, 1, 0.8]); k.cyl(0.045, 0.06, 0.2, 0x728c79, [0, 0.44, 0]); k.ball(0.16, 0x4e5a63, [0, 0.33, 0], 0, [1.15, 0.7, 0.8]); for (const x of [-1, 1]) { k.ball(0.066, 0x050607, [x * 0.085, 0.69, 0.145], [0.25, x * 0.5, x * 0.6], [0.8, 1.35, 0.5]); k.tube([[x * 0.17, 0.4, 0], [x * 0.3, 0.42, 0.18], [x * 0.24, 0.5, 0.36]], 0.024, 0x7f9a86, 10); }
  k.use('clear'); k.dome(0.76, 0xbfeee0, [0, 0.3, 0], 0, [1, 1.02, 1]); return k.group(stuff);
}
/** the hook block of a site crane, hook at the bottom, rope going up out of sight */
export function hookBlock() {
  const k = new Kit(); k.use('metal'); for (const x of [-0.07, 0.07]) for (const z of [-0.035, 0.035]) k.cyl(0.013, 0.013, 30, 0x3a3d42, [x, 15.75, z], 0, 6); k.torus(0.115, 0.03, 0x8d9299, [0, 0, 0], [0, 0, 2.5], 1, 4.2); k.cone(0.03, 0.1, 0x8d9299, [0.105, 0.085, 0], [0, 0, 0.25], 10); k.cyl(0.035, 0.03, 0.16, 0x8d9299, [-0.005, 0.18, 0]); k.rbox(0.012, 0.15, 0.03, 0.005, 0xc0392b, [0.075, 0.08, 0], [0, 0, 0.75]);
  k.use('gloss'); for (const z of [-0.085, 0.085]) k.at([0, 0.5, z], 0, () => { k.slab([[-0.17, -0.24], [0.17, -0.24], [0.24, -0.1], [0.24, 0.16], [0.13, 0.28], [-0.13, 0.28], [-0.24, 0.16], [-0.24, -0.1]], 0.03, 0xf2b01e, [0, 0, 0]); for (let i = -1; i < 2; i++) k.slab([[-0.05, -0.09], [0.02, -0.09], [0.05, 0.09], [-0.02, 0.09]], 0.034, 0x17181b, [i * 0.13, -0.06, 0]); });
  k.use('dull'); k.cyl(0.17, 0.17, 0.12, 0x35383d, [0, 0.54, 0], [PI / 2, 0, 0], 22); k.cyl(0.045, 0.045, 0.25, 0x9aa0a8, [0, 0.54, 0], [PI / 2, 0, 0], 12); k.rbox(0.2, 0.1, 0.1, 0.02, 0x4b4f55, [0, 0.27, 0]); k.text('SWL 1 HORSE', 0.3, 0.055, '#17181b', '#f2b01e', [0, 0.66, 0.103]); return k.group(stuff);
}
/** two lifting slings round this horse's barrel, meeting at apex above its back. Hangs from the spine, so it goes where the horse goes */
export function slings(h, apex) {
  const F = new Fit(h, 'spine'), k = new Kit(); k.use('cloth'); for (const z of [0.2, -0.36]) { const P = (a, o, l) => { const q = F.back(z, a, o); return [q[0], q[1], q[2] + l]; }; strap(k, P, flat(0.13, 0.012, 0.006), (u, v) => (v > 0.4 && v < 0.6 ? 0xffd9b0 : 0xe8641b), { a: 1.15, b: TAU - 1.15, n: 40, wrap: false });
    for (const s of [1, -1]) { const a = F.back(z, s * 1.15, 0.012), b = F.out([0, apex, 0]); k.grid(range(9, (i) => { const u = i / 8, w = 0.065 * (1 - u * 0.62); return [[-w, 0.006], [w, 0.006], [w, -0.006], [-w, -0.006]].map(([p, q]) => [a[0] + (b[0] - a[0]) * u + q, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + p]); }), 0xe8641b, { wrap: true }); } } return k.group(stuff);
}
/** a cardboard box with its flaps open, and what was in it. spring is one unit tall, for stretching */
export function parcel() {
  const k = new Kit(), t = 0.02, w = 1.15, H = 0.3; k.use('card'); for (const [x, z, r] of [[0, w / 2, 0], [0, -w / 2, 0], [w / 2, 0, PI / 2], [-w / 2, 0, PI / 2]]) k.at([x, 0, z], r, () => { k.box(w, H, t, 0xa87b4c, [0, H / 2, 0]); }); k.box(w, t, w, 0x7d5a36, [0, 0.012, 0]);
  for (const a of [0, 1, 2, 3]) k.at([0, H, 0], a * PI / 2, () => k.box(w * 0.97, 0.014, 0.44, 0xb58a58, [0, -0.03 - 0.03 * (a % 2), w / 2 + 0.2], [0.24 + 0.09 * a, 0, 0])); k.use('plastic'); k.box(0.13, H * 0.8, 0.004, 0xcfa96b, [0.38, H * 0.42, w / 2 + 0.013]); k.box(0.3, 0.19, 0.004, 0xf3f0e6, [-0.3, 0.14, w / 2 + 0.013]); k.text('AWNRY MAIL ORDER', 0.28, 0.05, '#222', '#f3f0e6', [-0.3, 0.19, w / 2 + 0.018]); k.text('THIS WAY UP (THE HORSE)', 0.28, 0.035, '#b3261e', '#f3f0e6', [-0.3, 0.12, w / 2 + 0.018]);
  const s = new Kit(); s.use('chrome'); s.tube(range(170, (i) => { const u = i / 169, a = u * TAU * 7, r = 0.36 - 0.07 * sin(u * PI); return [cos(a) * r, u, sin(a) * r]; }), 0.034, 0xdfe4ea, 260); const p = new Kit(); p.use('gloss'); p.turn([[0.02, 0.05], [0.5, 0.05], [0.56, 0.03], [0.56, 0], [0.5, -0.02], [0.02, -0.02]], 0xc62128, [0, 0, 0], 0, 1, 36); p.use('dull'); p.turn([[0.3, -0.02], [0.4, -0.02], [0.4, -0.06], [0.3, -0.06]], 0x5a5f66, [0, 0, 0], 0, 1, 28);
  return { box: k.group(stuff), spring: s.group(stuff), plate: p.group(stuff) };
}
/** one paddle, business end towards -z */
export function paddle() { const k = new Kit(); k.use('chrome'); k.rbox(0.2, 0.145, 0.018, 0.008, 0xdfe5ea, [0, 0, -0.035]); k.use('plastic'); k.rbox(0.225, 0.17, 0.05, 0.022, 0x2a2d33, [0, 0, 0]); k.tube([[0, 0.05, 0.02], [0, 0.085, 0.1], [0, 0.02, 0.15], [0, -0.09, 0.16], [0, -0.15, 0.13]], 0.034, 0xd9dde0, 20); k.cyl(0.02, 0.02, 0.02, 0xe8432e, [0, 0.075, 0.13], [0.9, 0, 0], 12, 1.2); return k.group(stuff); }
/** the box it plugs into. The line on the screen is drawn by beat() */
export function monitor() {
  const k = new Kit(); k.use('plastic'); k.rbox(0.56, 0.4, 0.3, 0.05, 0xe4e2da, [0, 0.24, 0]); k.rbox(0.5, 0.3, 0.02, 0.012, 0x23262b, [0, 0.27, 0.145]); k.tube([[-0.2, 0.43, 0], [-0.18, 0.53, 0], [0.18, 0.53, 0], [0.2, 0.43, 0]], 0.02, 0x33373d, 20); k.cyl(0.035, 0.035, 0.03, 0xd9a521, [0.18, 0.21, 0.16], [PI / 2, 0, 0], 18); k.cyl(0.022, 0.022, 0.03, 0xd3362c, [0.18, 0.33, 0.16], [PI / 2, 0, 0], 16, 1); for (const x of [-0.2, 0.2]) k.rbox(0.08, 0.05, 0.24, 0.02, 0x33373d, [x, 0.025, 0]);
  const g = k.group(stuff), c = document.createElement('canvas'); c.width = 128; c.height = 80; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshBasicMaterial({ map: t })); m.position.set(-0.07, 0.28, 0.158); g.add(m); const x = c.getContext('2d');
  g.beat = (s, alive) => { x.fillStyle = '#04120a'; x.fillRect(0, 0, 128, 80); x.strokeStyle = '#46ff8c'; x.lineWidth = 2.5; x.beginPath(); for (let i = 0; i < 128; i++) { const u = (i / 64 + s * 1.6) % 1, y = alive ? 42 - 30 * Math.exp(-(((u - 0.4) / 0.03) ** 2)) + 13 * Math.exp(-(((u - 0.47) / 0.03) ** 2)) - 6 * Math.exp(-(((u - 0.7) / 0.07) ** 2)) : 42 + sin(i * 0.7 + s * 9); x[i ? 'lineTo' : 'moveTo'](i, y); } x.stroke(); t.needsUpdate = true; }; g.tex = t; return g;
}
/** a curly lead from a to b, rebuilt as the ends move */
export function lead(n = 14) { const g = new THREE.BufferGeometry(), N = n * 8, R = 5, p = new Float32Array(N * R * 3), I = []; for (let i = 0; i < N - 1; i++) for (let j = 0; j < R; j++) { const a = i * R + j, b = i * R + (j + 1) % R; I.push(a, b, b + R, a, b + R, a + R); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(I); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.6 })); m.frustumCulled = false; m.castShadow = true;
  m.span = (a, b) => { for (let i = 0; i < N; i++) { const u = i / (N - 1), s = i / 8 * TAU, sag = -0.35 * sin(u * PI); for (let j = 0; j < R; j++) { const q = j / R * TAU, r = 0.03 + 0.009 * cos(q), o = (i * R + j) * 3; p[o] = a.x + (b.x - a.x) * u + cos(s) * r; p[o + 1] = Math.max(0.03, a.y + (b.y - a.y) * u + sag) + sin(s) * r; p[o + 2] = a.z + (b.z - a.z) * u + sin(q) * 0.009; } } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; return m; }
