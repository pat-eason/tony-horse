// The tape measure and the cloth: where a horse's surface is, and what things worn on it are made of.
// Everything is measured on the resting body and given in the frame of the bone the item hangs from, so it fits a Shetland as well as a Clydesdale.
import * as THREE from 'three'; import { surfaceProbe } from './mesh.js'; import { dynMaterial } from '../core/dynlight.js'; import { clamp } from '../core/util.js';
const PI = Math.PI, TAU = PI * 2, AY = -0.6418, AZ = 0.7669; // the line of the face, poll to muzzle
const cache = new Map();
const probeOf = (s) => { const k = JSON.stringify([s.leg, s.barrel, s.neck, s.head, s.ear, s.bulk]); let q = cache.get(k); if (!q) { if (cache.size > 24) cache.delete(cache.keys().next().value); const f = surfaceProbe(s), memo = new Map(); q = (o, d, m) => { const id = o.map((v) => v.toFixed(3)).join() + d.map((v) => v.toFixed(3)).join(); let r = memo.get(id); if (r === undefined) memo.set(id, r = f(o, d, m)); return r; }; cache.set(k, q); } return q; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** closed loops never dip below what was measured, but the dents are bridged the way a strap would */
const taut = (r, wrap = true) => { const n = r.length, at = (i) => r[wrap ? (i + n) % n : clamp(i, 0, n - 1)]; return r.map((v, i) => Math.max(v, (at(i - 1) + at(i + 1)) / 2, (at(i - 2) + at(i + 2)) / 2)); };
export class Fit {
  constructor(h, bone) { this.J = h.J; this.s = h.shape; this.probe = probeOf(h.shape); this.o = h.J[bone]; }
  out(p) { return [p[0] - this.o[0], p[1] - this.o[1], p[2] - this.o[2]]; }
  /** head frame: x across, u up the face towards the poll, p out from the face, all in head sizes */
  face(x, u, p) { const h = this.J.head, s = this.s.head; return this.out([x * s, h[1] + s * (-u * AY + p * AZ), h[2] + s * (-u * AZ - p * AY)]); }
  /** the skin of the head at face co-ordinates x,u seen from inside at depth p0, pushed out by off */
  cheek(o, d, off = 0) { const h = this.J.head, s = this.s.head, w = ([x, u, p], k) => [x * s, k * h[1] + s * (-u * AY + p * AZ), k * h[2] + s * (-u * AZ - p * AY)], a = w(o, 1), b = unit(w(d, 0)), r = this.probe(a, b, 0.4) + off * s; return this.out(a.map((v, i) => v + b[i] * r)); }
  /** a loop round the neck at t (0 withers end, 1 poll end). Angle 0 is the throat. tilt lets the front hang lower */
  neck(t, tilt = 0, n = 44) {
    const a = this.J.neck1, b = this.J.neck2, C = mix(a, b, t), ax = unit([0, b[1] - a[1], b[2] - a[2]]), c = Math.cos(tilt), s = Math.sin(tilt), N = [0, ax[1] * c + ax[2] * s, ax[2] * c - ax[1] * s], F = [0, -N[2], N[1]], r = taut(taut(Array.from({ length: n }, (_, i) => { const q = i / n * TAU; return this.probe(C, [Math.sin(q), F[1] * Math.cos(q), F[2] * Math.cos(q)], 0.7); })));
    return { n, N, F, at: (q, off = 0, lift = 0) => { const i = ((q / TAU % 1) + 1) % 1 * n, k = i | 0, R = r[k] + (r[(k + 1) % n] - r[k]) * (i - k) + off, sn = Math.sin(q), cs = Math.cos(q); return this.out([C[0] + sn * R + N[0] * lift, C[1] + F[1] * cs * R + N[1] * lift, C[2] + F[2] * cs * R + N[2] * lift]); } };
  }
  /** the barrel at z along the body, a radians round from the spine towards the left side */
  back(z, a, off = 0) { const c = [0, 1.2 + (this.s.leg - 1) * 0.95, z], d = [Math.sin(a), Math.cos(a), 0], r = this.probe(c, d, 0.8) + off; return this.out([d[0] * r, c[1] + d[1] * r, z]); }
  /** a leg: l bone prefix, y as a share of leg length, a round from the front */
  leg(l, y, a, off = 0) {
    const J = this.J, f = l[0] === 'f', L = this.s.leg, st = f ? [[0.445, 0.45], [0.3, 0.437], [0.19, 0.436], [0.13, 0.465], [0.05, 0.5]] : [[0.62, -0.79], [0.54, -0.805], [0.4, -0.782], [0.2, -0.77], [0.13, -0.735], [0.05, -0.7]]; let i = 0; while (i < st.length - 2 && y < st[i + 1][0]) i++;
    const z = st[i][1] + (st[i + 1][1] - st[i][1]) * (y - st[i][0]) / (st[i + 1][0] - st[i][0]), c = [J[l + '3'][0], y * L, z], d = [Math.sin(a), 0, Math.cos(a)], r = this.probe([Math.abs(c[0]), c[1], z], [c[0] < 0 ? -d[0] : d[0], 0, d[2]], 0.2) + off; return this.out([c[0] + d[0] * r, c[1], z + d[2] * r]);
  }
}
// ---------------------------------------------------------------- shapes that use the tape measure
/** a strap swept along a path. P(q, off, lift) is the surface, sec the strap's section [[off, lift], ...] */
export const strap = (k, P, sec, c, { a = 0, b = TAU, n = 44, wrap = Math.abs(b - a - TAU) < 1e-6 } = {}) => { const rows = Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return sec.map(([o, l]) => P(q, o, l)); }); return k.grid(rows, typeof c === 'function' ? (i, j) => c(i / n, j / (sec.length - 1)) : c, { wrap: true, cap: !wrap }); };
/** section of a flat strap, w wide and t thick, off the skin by o */
export const flat = (w, t, o = 0.004) => [[o, -w / 2], [o + t * 0.7, -w / 2], [o + t, -w * 0.38], [o + t, 0], [o + t, w * 0.38], [o + t * 0.7, w / 2], [o, w / 2]];
/** section of a round cord */
export const round = (r, o = 0, n = 8, sq = 1) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [o + r * sq + Math.cos(a) * r * sq, Math.sin(a) * r]; });
/** a sheet with thickness and a proper edge, laid over a surface: P(u, v, off), u and v in 0..1 */
export const sheet = (k, P, c, { m = 18, n = 26, t = 0.012, o = 0.008, lift = () => 0 } = {}) => { const C = typeof c === 'function' ? c : () => c, top = [], bot = []; for (let i = 0; i <= m; i++) { const A = [], B = []; for (let j = 0; j <= n; j++) { const u = i / m, v = j / n, e = Math.min(1, Math.min(u * m, (1 - u) * m, v * n, (1 - v) * n) * 0.8 + 0.35), l = lift(u, v); A.push(P(u, v, o + t * e + l)); B.push(P(u, v, o * 0.4 + l * 0.9)); } top.push(A); bot.push(B); } k.grid(top, (i, j) => C(i / m, j / n)); k.grid(bot.map((r) => [...r].reverse()), (i, j) => C(i / m, 1 - j / n));
  const E = [...Array.from({ length: n }, (_, j) => [0, j]), ...Array.from({ length: m }, (_, i) => [i, n]), ...Array.from({ length: n }, (_, j) => [m, n - j]), ...Array.from({ length: m }, (_, i) => [m - i, 0])]; return k.grid([E.map(([i, j]) => top[i][j]), E.map(([i, j]) => bot[i][j])], (_, q) => C(E[q][0] / m, E[q][1] / n), { wrap: true }); };
/** stacked outlines, each [y, halfwidth, front, back, squareness] about z = 0: shoes, mostly */
export const last = (k, rows, c, { n = 28, cap = true } = {}) => k.grid(rows.map(([y, w, f, b, e = 2.3]) => Array.from({ length: n }, (_, i) => { const a = -i / n * TAU, C = Math.cos(a), S = Math.sin(a), p = 2 / e; return [Math.sign(S) * Math.abs(S) ** p * w, y, Math.sign(C) * Math.abs(C) ** p * (C > 0 ? f : b)]; })), c, { wrap: true, cap });
// ---------------------------------------------------------------- cloth, leather and the rest
const N = 128, hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (u, v, f) => { const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, s = (t) => t * t * (3 - 2 * t), h = (p, q) => hash((p + f) % f, (q + f) % f); return (h(i, j) * (1 - s(a)) + h(i + 1, j) * s(a)) * (1 - s(b)) + (h(i, j + 1) * (1 - s(a)) + h(i + 1, j + 1) * s(a)) * s(b); };
const cells = (u, v, f) => { let m = 9, m2 = 9; const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y); for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const a = (i + p + f) % f, b = (j + q + f) % f, d = Math.hypot(i + p + hash(a, b) - x, j + q + hash(b + 7, a) - y); if (d < m) { m2 = m; m = d; } else if (d < m2) m2 = d; } return m2 - m; };
const weave = (u, v, f) => { const x = u * f, y = v * f, o = (Math.floor(x) + Math.floor(y)) % 2, a = Math.abs(Math.sin(x * PI)), b = Math.abs(Math.sin(y * PI)); return o ? a * (0.6 + 0.4 * b) : b * (0.6 + 0.4 * a); };
// name: [size of one tile in metres, height field, strength, roughness, material options]
const STUFF = {
  cloth: [0.03, (u, v) => weave(u, v, 8), 1.2, 0.92], knit: [0.075, (u, v) => { const x = (u * 6) % 1, d = Math.abs(x - 0.5) * 2, y = (v * 8 + d * 0.8) % 1; return Math.sin(y * PI) ** 0.6 * (1 - d ** 4) * 0.95; }, 3.2, 1], leather: [0.05, (u, v) => Math.min(1, cells(u, v, 9) * 2.2) * 0.8 + noise(u, v, 20) * 0.2, 0.7, 0.5],
  straw: [0.05, (u, v) => weave(u, v, 4) * 0.8 + noise(u, v, 30) * 0.2, 2.6, 0.85], fuzz: [0.05, (u, v) => noise(u * 1, v, 26) * 0.6 + noise(u, v, 60) * 0.4, 2, 1], shaggy: [0.08, (u, v) => noise(u, v, 5) * 0.3 + Math.abs(Math.sin((u * 14 + noise(u, v, 4) * 1.5) * PI)) * 0.7, 2.4, 1], card: [0.12, (u) => 0.5 + 0.5 * Math.sin(u * TAU * 14), 0.3, 0.9],
  plastic: [0, null, 0, 0.32], gloss: [0, null, 0, 0.08], rubber: [0, null, 0, 0.75], metal: [0, null, 0, 0.26, { metal: 0.92 }], chrome: [0, null, 0, 0.1, { metal: 1 }], dull: [0.09, (u, v) => noise(u, v, 12) * 0.5 + noise(u, v, 40) * 0.5, 0.5, 0.55, { metal: 0.75 }], lens: [0, null, 0, 0.04, { metal: 0.55 }], clear: [0, null, 0, 0.05, { opacity: 0.38 }],
};
const bumps = new Map(), mats = new Map();
function bumpOf(h, k, rough) {
  const H = new Float32Array(N * N), c = document.createElement('canvas'); c.width = c.height = N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = h(x / N, y / N); const x2 = c.getContext('2d'), I = x2.createImageData(N, N), D = I.data;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const g = (a, b) => H[((b + N) % N) * N + (a + N) % N], dx = (g(x - 1, y) - g(x + 1, y)) * k, dy = (g(x, y + 1) - g(x, y - 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * N + x) * 4; D[i] = (dx / l * 0.5 + 0.5) * 255; D[i + 1] = (dy / l * 0.5 + 0.5) * 255; D[i + 2] = clamp(rough * (1.12 - 0.24 * H[y * N + x])) * 255; D[i + 3] = 255; }
  x2.putImageData(I, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
/** the material of that name, shared by every horse in the barn */
export function stuff(name) {
  const key = name || 'plastic'; if (mats.has(key)) return mats.get(key); const [size, h, k, rough, o = {}] = STUFF[key] || STUFF.plastic; let bump = null; if (h) { bump = bumps.get(h) || bumpOf(h, k, rough); bump.repeat.setScalar(1 / size); bumps.set(h, bump); }
  const m = dynMaterial({ rough, side: THREE.DoubleSide, unique: true, bump, ...o }); mats.set(key, m); return m;
}
