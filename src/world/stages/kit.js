// Shared construction helpers for the three stages. DOM-free: these also run in Node for the light bake.
import { storefront } from './shops.js';
export const PI = Math.PI;
/** split-rail fence you can grind: pts [[x,z],...] at ground height y */
export function fence(B, pts, o = {}) {
  const { y = 0, h = 1.05, mat = 'greywood', name, boards = 3, tint } = o;
  for (let k = 0; k < pts.length - 1; k++) { const [a, b] = [pts[k], pts[k + 1]], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), n = Math.max(1, Math.round(L / 2.6)); B.at(a[0], y, a[1], ry, () => { for (let i = k ? 1 : 0; i <= n; i++) B.box(0, 0, i * L / n, 0.13, h + 0.06, 0.13, mat, { tint, collide: false }); for (let i = 0; i < boards; i++) B.box(0.0, h * (0.28 + 0.62 * i / Math.max(1, boards - 1)) - 0.06, L / 2, 0.05, 0.13, L, mat, { tint, collide: false }); B.cbox(0, 0, L / 2, 0.1, h, L, 'wood'); }); }
  B.grind(pts.map((p) => [p[0], y + h, p[1]]), 'wood', name);
}
/** gable or gambrel roofed box. local: ridge along X */
export function gable(B, w, d, y, prof, roof, wall, o = {}) { // prof: [[z,y],...] from eave to ridge (z>=0), ridge last
  const x0 = -w / 2, x1 = w / 2, ov = o.over ?? 0.5; for (const s of [1, -1]) { for (let i = 0; i < prof.length - 1; i++) { const [z0, y0] = prof[i], [z1, y1] = prof[i + 1], a = [x0 - ov, y + y0, z0 * s], b = [x1 + ov, y + y0, z0 * s], c = [x1 + ov, y + y1, z1 * s], e = [x0 - ov, y + y1, z1 * s]; if (s > 0) B.quad(a, b, c, e, roof, { double: true, tint: o.roofTint }); else B.quad(b, a, e, c, roof, { double: true, tint: o.roofTint }); } }
  for (const x of [x0, x1]) for (let i = 0; i < prof.length - 1; i++) { const [z0, y0] = prof[i], [z1, y1] = prof[i + 1], base = o.wallFrom ?? prof[0][1]; const L = [x, y + Math.max(y0, base), z0], R = [x, y + Math.max(y0, base), -z0]; const T0 = [x, y + y1, z1], T1 = [x, y + y1, -z1]; if (z1 < 0.01) B.tri(...(x > 0 ? [L, R, T0] : [R, L, T0]), wall, { double: true, tint: o.wallTint }); else B.quad(...(x > 0 ? [L, R, T1, T0] : [R, L, T0, T1]), wall, { double: true, tint: o.wallTint }); }
}
/** a city block front: shopfront at street level, flats or offices above. Faces local +Z, front at z = 0. */
export function building(B, x, z, ry, w, h, d, mat, o = {}) {
  B.at(x, 0, z, ry, () => {
    const g = o.shop ? 4.2 : 0; if (g) { B.box(0, 0, -d / 2 - 1.2, w, g, d - 2.4, o.base || 'stone', { skip: 't' }); storefront(B, w, g, { depth: 2.2, awnName: 'Awning Yawn', ...o.front }); }
    B.box(0, g, -d / 2, w, h - g, d, mat, { top: 'rooftar' }); B.box(0, h, -d / 2, w + 0.4, 0.5, d + 0.4, o.trim || 'curb', { top: 'rooftar' });
    if (o.tank) { B.cyl(w * 0.2, h + 2.2, -d / 2, 1.6, 2.6, 'greywood'); B.cyl(w * 0.2, h + 4.8, -d / 2, 1.8, 1.1, 'darksteel', { r1: 0.1 }); for (const q of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) B.tube([[w * 0.2 + q[0], h, -d / 2 + q[1]], [w * 0.2 + q[0], h + 2.2, -d / 2 + q[1]]], 0.08, 'darksteel'); }
    if (o.fire) for (let y = g + 1.5; y < h - 2; y += 3.4) { B.box(w * 0.28, y, 0.6, 3.2, 0.08, 1.1, 'darksteel', { collide: false }); B.rail([[w * 0.28 - 1.6, y + 0.9, 1.1], [w * 0.28 + 1.6, y + 0.9, 1.1]], { mat: 'darksteel', r: 0.025, gap: 0.5, h: 0.9 }); }
  });
}
/** low grindable ledge / planter */
export const ledge = (B, x, z, w, d, h, mat = 'marble', o = {}) => B.box(x, o.y || 0, z, w, h, d, mat, { grind: true, gname: o.name, ...o });
export function planter(B, x, z, w, d, o = {}) { const h = o.h || 0.55, y = o.y || 0, m = o.mat || 'granite'; B.box(x, y, z, w, h, d, m, { grind: true, gname: o.name, top: 'dirt', topO: { tint: [0.5, 0.42, 0.36] } }); for (const q of [-1, 1]) { B.box(x + q * (w / 2 - 0.13), y + h - 0.02, z, 0.26, 0.05, d, m); B.box(x, y + h - 0.02, z + q * (d / 2 - 0.13), w, 0.05, 0.26, m); } if (o.tree) tree(B, x, y + h, z, o.tree, o.sp); }
export function tree(B, x, y, z, s = 1, sp = 'oak') { const pine = sp.endsWith('pine'), h = (pine ? 2.8 : 3.1) * s; B.cyl(x, y, z, 0.16 * s, h, 'bark', { r1: 0.1 * s, seg: 7, cap: false }); B.item('tree', x, y, z, 0, { h: pine ? h * 1.15 : h * 1.12, r: (pine ? 1.6 : 1.75) * s, sq: pine ? 1.7 : 0.85, sp }); }
export const lampPost = (B, x, z, o = {}) => { const h = o.h || 5, y = o.y || 0; B.cyl(x, y, z, 0.12, h, 'darksteel', { r1: 0.06, seg: 8 }); B.cyl(x, y, z, 0.2, 0.5, 'darksteel', { r1: 0.13, seg: 8 }); B.cyl(x, y + h, z, 0.1, 0.42, 'lamp', { r1: 0.2, seg: 10, collide: false }); B.cyl(x, y + h + 0.42, z, 0.24, 0.12, 'darksteel', { r1: 0.05, seg: 10, collide: false }); };
/** invisible wall around the playable area */
/** collision-only floor, for the backs of things nobody is meant to reach */
export const under = (B, x0, z0, x1, z1, y = -0.1, surf = 'concrete') => B.cquad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], surf);
export function bounds(B, x0, z0, x1, z1, h = 30) { B.limit = [x0, z0, x1, z1]; B.cbox((x0 + x1) / 2, -5, z0 - 0.5, x1 - x0 + 2, h, 1, 'soft'); B.cbox((x0 + x1) / 2, -5, z1 + 0.5, x1 - x0 + 2, h, 1, 'soft'); B.cbox(x0 - 0.5, -5, (z0 + z1) / 2, 1, h, z1 - z0 + 2, 'soft'); B.cbox(x1 + 0.5, -5, (z0 + z1) / 2, 1, h, z1 - z0 + 2, 'soft'); }
/** four-sided pyramid funbox with a flat top */
export function pyramid(B, x, z, w, d, h, L, mat, o = {}) { const y = o.y || 0, a = w / 2, b = d / 2; B.at(x, y, z, o.ry || 0, () => { B.floor(-a, -b, a, b, h, o.top || mat); B.quad([-a - L, 0, b + L], [a + L, 0, b + L], [a, h, b], [-a, h, b], mat); B.quad([a + L, 0, -b - L], [-a - L, 0, -b - L], [-a, h, -b], [a, h, -b], mat); B.quad([a + L, 0, b + L], [a + L, 0, -b - L], [a, h, -b], [a, h, b], mat); B.quad([-a - L, 0, -b - L], [-a - L, 0, b + L], [-a, h, b], [-a, h, -b], mat); }); }
export const letters = (B, L) => L.forEach(([x, y, z], i) => B.item('letter', x, y, z, 0, { ch: 'HORSE'[i], i }));
export function glue(B, locations) {
  // Some rooms place bottles in local coordinates before the main list.
  const start = B.items.filter(item => item.kind === 'glue').length;
  locations.forEach(([x, y, z], i) => B.item('glue', x, y, z, 0, { i: start + i }));
}
