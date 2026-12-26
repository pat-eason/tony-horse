// The horse body. A smooth-union signed distance field of round cones is polygonised with surface nets,
// then skinned by distance-to-bone. Changing `shape` re-sculpts the actual animal (draft, pony, mule...).
// Horse faces +Z, left side is +X, hooves stand on y = 0.
import * as THREE from 'three';

export const BONES = ['root', 'spine', 'chest', 'neck1', 'neck2', 'head', 'jaw', 'earL', 'earR', 'tail1', 'tail2', 'tail3', 'tail4',
  'fL1', 'fL2', 'fL3', 'fR1', 'fR2', 'fR3', 'hL1', 'hL2', 'hL3', 'hL4', 'hR1', 'hR2', 'hR3', 'hR4', 'maneA', 'maneB', 'fore', 'lip'];
export const PARENT = { spine: 'root', chest: 'spine', neck1: 'chest', neck2: 'neck1', head: 'neck2', jaw: 'head', earL: 'head', earR: 'head', tail1: 'root', tail2: 'tail1', tail3: 'tail2', tail4: 'tail3', fL1: 'chest', fL2: 'fL1', fL3: 'fL2', fR1: 'chest', fR2: 'fR1', fR3: 'fR2', hL1: 'root', hL2: 'hL1', hL3: 'hL2', hL4: 'hL3', hR1: 'root', hR2: 'hR1', hR3: 'hR2', hR4: 'hR3', maneA: 'neck1', maneB: 'neck2', fore: 'head', lip: 'head' };
export const BI = Object.fromEntries(BONES.map((b, i) => [b, i]));
/** the mouth is sculpted this far open (radians) so it has a real inside, then folded shut for the rest pose */
const QC = 0.435, OPEN = 0.55, OC = Math.cos(OPEN), OS = Math.sin(OPEN);
export const DEFAULT_SHAPE = { leg: 1, barrel: 1, neck: 1, head: 1, ear: 1, bulk: 1, scale: 1 };

export function restJoints(s) {
  const L = s.leg, by = (L - 1) * 0.95, nk = s.neck, hd = s.head;
  const N1 = [0, 1.44 + by, 0.60], n2 = [0, N1[1] + 0.31 * nk, N1[2] + 0.25 * nk], h = [0, n2[1] + 0.28 * nk, n2[2] + 0.17 * nk];
  const H = (y, z, x = 0) => [x * hd, h[1] + y * hd, h[2] + z * hd];
  const leg = (y) => y * L;
  const J = {
    root: [0, 1.30 + by, -0.55], spine: [0, 1.33 + by, -0.12], chest: [0, 1.30 + by, 0.32], neck1: N1, neck2: n2, head: h, jaw: H(-0.12, 0.05),
    earL: H(0.10, -0.03, 0.07), earR: H(0.10, -0.03, -0.07), tail1: [0, 1.465 + by, -0.935], tail2: [0, 1.28 + by, -1.1], tail3: [0, 0.95 + by, -1.15], tail4: [0, 0.66 + by, -1.15],
    maneA: [0, n2[1] - 0.12 * nk, n2[2] - 0.22], maneB: [0, h[1] - 0.05, h[2] - 0.15], fore: H(0.10, 0.03), lip: H(-0.323, 0.355), muzzle: H(-0.385, 0.46), eye: H(-0.085, 0.17, 0.103),
  };
  for (const [k, x] of [['L', 1], ['R', -1]]) {
    J['f' + k + '1'] = [0.165 * x * s.bulk, 1.0 + by, 0.475]; J['f' + k + '2'] = [0.158 * x * s.bulk, leg(0.445), 0.455]; J['f' + k + '3'] = [0.158 * x * s.bulk, leg(0.19), 0.438]; J['f' + k + '4'] = [0.158 * x * s.bulk, 0, 0.51];
    J['h' + k + '1'] = [0.15 * x * s.bulk, 1.16 + by, -0.62]; J['h' + k + '2'] = [0.18 * x * s.bulk, leg(0.88), -0.5]; J['h' + k + '3'] = [0.162 * x * s.bulk, leg(0.54), -0.8]; J['h' + k + '4'] = [0.162 * x * s.bulk, leg(0.2), -0.768]; J['h' + k + '5'] = [0.162 * x * s.bulk, 0, -0.69];
  }
  return J;
}

// ---------------------------------------------------------------------------------------------------------------
// Anatomy. Each part is a loft along an axis with separate front / back / side radii at every station, traced from
// side and front views of a lean sport horse. Grooves and ridges then cut the muscle lines into the surface.
// In the sagittal plane the "front" direction n is up for the barrel, crest for the neck, face for the head, +Z for legs.
const spline = (P, sub) => { const out = [], g = (i) => P[Math.max(0, Math.min(P.length - 1, i))]; for (let i = 0; i < P.length - 1; i++) { const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (let k = 0; k < sub; k++) { const t = k / sub, t2 = t * t, t3 = t2 * t; out.push(b.map((v, q) => (typeof v !== 'number' ? v : 0.5 * (2 * v + (c[q] - a[q]) * t + (2 * a[q] - 5 * v + 4 * c[q] - d[q]) * t2 + (3 * v - a[q] - 3 * c[q] + d[q]) * t3)))); } } out.push(P[P.length - 1]); return out; };
/** stations: [x, y, z, front, back, side, bone, bone2?] */
export function loft(st, o = {}) {
  const pts = spline(st.map((p) => p.slice(0, 6)), o.sub || 4), n = pts.length, seg = [], sub = o.sub || 4; let R = 0;
  for (let i = 0; i < n - 1; i++) { const a = pts[i], b = pts[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1e-6; seg.push({ a, b, d, ll: l * l, t: [d[1] / l, d[2] / l], u: i / sub }); }
  for (const p of pts) R = Math.max(R, p[3], p[4], p[5]); const m = R * (o.tight || 1) + 0.13;
  return { seg, k: o.k ?? 0.06, e: o.e || 2.2, tri: o.tri || 0, st, bones: st.map((p) => [p[6], p[7] || p[6]]), lo: [0, 1, 2].map((q) => Math.min(...pts.map((p) => p[q])) - m), hi: [0, 1, 2].map((q) => Math.max(...pts.map((p) => p[q])) + m), cap: o.cap || 1, w: o.w || 1 };
}
export function loftDist(p, x, y, z, out) {
  let best = 1e9, bs = null, bt = 0;
  for (const s of p.seg) { let t = ((x - s.a[0]) * s.d[0] + (y - s.a[1]) * s.d[1] + (z - s.a[2]) * s.d[2]) / s.ll; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = x - s.a[0] - s.d[0] * t, dy = y - s.a[1] - s.d[1] * t, dz = z - s.a[2] - s.d[2] * t, d = dx * dx + dy * dy + dz * dz; if (d < best) { best = d; bs = s; bt = t; } }
  const s = bs, a = s.a, b = s.b, t = bt, L = (q) => a[q] + (b[q] - a[q]) * t, dx = x - L(0), dy = y - L(1), dz = z - L(2), n = dy * s.t[1] - dz * s.t[0], ax = dy * s.t[0] + dz * s.t[1]; if (out) out.u = s.u + t / (p.seg.length / (p.st.length - 1));
  const f = Math.max(0.004, n > 0 ? L(3) : L(4)), sm = Math.max(0.004, L(5)), w = sm * (1 - p.tri * Math.max(0, Math.min(1, n / f)) ** 1.4), nn = Math.abs(n) / f, xx = Math.abs(dx) / w, over = Math.abs(ax) / (Math.min(f, sm) * p.cap), r = Math.pow(Math.pow(nn, p.e) + Math.pow(xx, p.e), 1 / p.e), rr = over > 0.02 ? Math.hypot(r, over) : r;
  if (rr < 1e-5) return -Math.min(f, w); // first-order distance: (r-1)/|grad r|
  const gx = Math.pow(xx, p.e - 1) / w, gn = Math.pow(nn, p.e - 1) / f, g = Math.hypot(gx, gn) / Math.pow(Math.max(r, 1e-4), p.e - 1) || 1 / Math.min(f, w); return (rr - 1) / Math.max(g, 1 / Math.max(f, w) * 0.7);
}
function prims(s, J) {
  const b = s.barrel, u = s.bulk, hd = s.head, by = (s.leg - 1) * 0.95, t = 0.6 + 0.4 * u, L = s.leg, out = [], add = (st, o) => out.push(loft(st, o));
  const ty = 1.2 + by, T = (z, up, dn, w, b1, b2) => [0, ty, z, up, dn * (0.35 + 0.65 * b), w * (0.4 + 0.3 * b + 0.3 * u), b1, b2];
  add([T(-1.015, 0.13, 0.1, 0.05, 'root'), T(-0.96, 0.242, 0.18, 0.148, 'root'), T(-0.85, 0.312, 0.23, 0.226, 'root'), T(-0.68, 0.353, 0.245, 0.262, 'root'), T(-0.5, 0.357, 0.235, 0.265, 'root'), T(-0.32, 0.338, 0.265, 0.27, 'root', 'spine'), T(-0.14, 0.313, 0.324, 0.291, 'spine'), T(0.04, 0.308, 0.379, 0.3, 'spine'), T(0.18, 0.335, 0.406, 0.282, 'spine', 'chest'), T(0.3, 0.375, 0.38, 0.25, 'chest'), T(0.44, 0.35, 0.365, 0.218, 'chest'), T(0.565, 0.265, 0.27, 0.19, 'chest'), T(0.635, 0.15, 0.135, 0.138, 'chest', 'neck1')], { k: 0.09, e: 2.15, tri: 0.42, cap: 1.1 });
  // neck: from inside the chest up to the poll
  const N = (y, z, c, th, w, b1, b2) => [0, y, z, c * (0.7 + 0.3 * u), th * (0.6 + 0.4 * u), w * t, b1, b2], n1 = J.neck1, n2 = J.neck2, h = J.head, mid = (p, q, k) => [p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  add([N(n1[1] - 0.17, n1[2] - 0.2, 0.27, 0.32, 0.185, 'chest'), N(n1[1] - 0.02, n1[2] - 0.05, 0.225, 0.3, 0.162, 'chest', 'neck1'), N(...mid(n1, n2, 0.42), 0.214, 0.219, 0.135, 'neck1'), N(...mid(n1, n2, 0.95), 0.198, 0.157, 0.111, 'neck1', 'neck2'), N(...mid(n2, h, 0.6), 0.162, 0.116, 0.096, 'neck2'), N(h[1] - 0.03, h[2] - 0.045, 0.105, 0.118, 0.082, 'neck2', 'head')], { k: 0.095, e: 2.1, tri: 0.35 });
  // head: stations along the profile from the poll (s) with offsets toward the face (p)
  const ay = -0.6418, az = 0.7669, H = (q, p, x, f, bk, w, b1, b2) => [x * hd, h[1] + (q * ay + p * az) * hd, h[2] + (q * az - p * ay) * hd, f * hd, bk * hd, w * hd, b1, b2 || b1];
  add([H(-0.06, 0, 0, 0.068, 0.09, 0.062, 'head'), H(0.03, 0, 0, 0.092, 0.15, 0.09, 'head'), H(0.1, 0, 0, 0.101, 0.18, 0.108, 'head'), H(0.17, 0, 0, 0.1, 0.18, 0.113, 'head'), H(0.24, 0, 0, 0.091, 0.155, 0.091, 'head'), H(0.31, 0, 0, 0.085, 0.12, 0.075, 'head'), H(0.4, 0, 0, 0.081, 0.09, 0.064, 'head'), H(0.49, 0, 0, 0.078, 0.066, 0.066, 'head'), H(0.55, 0, 0, 0.086, 0.064, 0.074, 'head'), H(0.592, -0.004, 0, 0.076, 0.066, 0.069, 'head'), H(0.612, -0.01, 0, 0.05, 0.056, 0.05, 'head')], { k: 0.024, e: 2.55, tri: 0.29, cap: 0.6 });
  add([H(0.0, -0.1, 0.05, 0.06, 0.105, 0.046, 'head'), H(0.07, -0.115, 0.06, 0.09, 0.127, 0.054, 'head'), H(0.145, -0.118, 0.06, 0.09, 0.118, 0.054, 'head'), H(0.215, -0.108, 0.05, 0.066, 0.09, 0.045, 'head'), H(0.275, -0.095, 0.034, 0.04, 0.05, 0.034, 'head')], { k: 0.051, e: 2.3, sub: 3 }); // the big round cheek plate
  const C0 = H(QC, -0.062, 0, 1, 1, 1), JF = (...a) => { const r = H(...a), y = r[1] - C0[1], z = r[2] - C0[2]; r[1] = C0[1] + y * OC - z * OS; r[2] = C0[2] + y * OS + z * OC; return r; }; out.corner = [C0[1], C0[2]];
  add([H(0.16, -0.16, 0, 0.05, 0.055, 0.06, 'jaw', 'head'), H(0.27, -0.128, 0, 0.05, 0.045, 0.052, 'jaw', 'head'), H(0.36, -0.104, 0, 0.05, 0.028, 0.045, 'jaw', 'head'), H(0.42, -0.09, 0, 0.044, 0.022, 0.04, 'jaw', 'head')], { k: 0.03, e: 2.2, cap: 0.7 });
  add([JF(0.44, -0.088, 0, 0.022, 0.026, 0.04, 'jaw'), JF(.478,-.083,0,.027,.025,.047,'jaw'), JF(.51,-.082,0,.028,.026,.05,'jaw'), JF(.54,-.084,0,.029,.032,.051,'jaw'), JF(.57,-.082,0,.029,.023,.048,'jaw'), JF(.593,-.079,0,.028,.016,.041,'jaw'), JF(.605,-.076,0,.021,.011,.03,'jaw')], { k: 0.012, e: 2.65, cap: 0.62 }); out.jawF = out[out.length - 1]; // lower lip and chin
  add([H(0.5, 0.03, 0.044, 0.024, 0.026, 0.024, 'head'), H(0.545, 0.042, 0.053, 0.032, 0.035, 0.03, 'head'), H(0.585, 0.024, 0.05, 0.025, 0.03, 0.025, 'head')], { k: 0.022, sub: 2 }); // nostril wing
  add([H(0.12, 0.07, 0.078, 0.02, 0.022, 0.02, 'head'), H(0.142, 0.071, 0.088, 0.02, 0.027, 0.021, 'head'), H(0.203, 0.06, 0.072, 0.014, 0.018, 0.016, 'head')], { k: 0.04, sub: 3 }); // brow
  add([H(0.19, -0.03, 0.068, 0.02, 0.028, 0.034, 'head'), H(0.27, -0.024, 0.059, 0.018, 0.024, 0.03, 'head'), H(0.35, -0.016, 0.046, 0.016, 0.02, 0.026, 'head')], { k: 0.029, sub: 2 }); // facial crest
  add([[0, J.tail1[1] - 0.01, J.tail1[2] + 0.1, 0.05, 0.05, 0.05, 'root'], [0, J.tail1[1] - 0.03, J.tail1[2] - 0.01, 0.026, 0.026, 0.026, 'tail1'], [0, J.tail2[1] + 0.03, J.tail2[2] + 0.02, 0.018, 0.018, 0.018, 'tail1', 'tail2']], { k: 0.04 });
  // legs: x, y(fraction of leg below the elbow/stifle), radii front/back/side
  const xf = J.fL1[0], x2 = J.fL2[0], x3 = J.hL1[0], x4 = J.hL3[0], leg = (y) => y * L, F = (x, y, z, f, bk, w, b1, b2, m = t) => [x, y, z, f * m, bk * m, w * m, b1, b2];
  const Fl = (y, z, f, bk, w, b1, b2) => F(x2, y > 0.12 ? leg(y) : y, z + 0.055, f, bk, w, b1, b2), Hl = (y, z, f, bk, w, b1, b2) => F(x4, y > 0.12 ? leg(y) : y, z, f, bk, w, b1, b2);
  add([F(xf * 0.42, 1.46 + by, 0.24, 0.14, 0.15, 0.085, 'chest', 0, u), F(xf * 0.67, 1.28 + by, 0.43, 0.172, 0.19, 0.122, 'chest', 0, u), F(xf * 0.88, 1.09 + by, 0.497, 0.152, 0.19, 0.117, 'chest', 'fL1', u), F(xf * 0.99, 0.93 + by, 0.47, 0.119, 0.161, 0.104, 'fL1'), Fl(0.8, 0.397, 0.096, 0.105, 0.082, 'fL1'), Fl(0.68, 0.39, 0.079, 0.088, 0.069, 'fL1'), Fl(0.56, 0.392, 0.059, 0.061, 0.053, 'fL1'), Fl(0.49, 0.398, 0.057, 0.053, 0.053, 'fL1', 'fL2'), Fl(0.435, 0.401, 0.061, 0.055, 0.054, 'fL2'), Fl(0.385, 0.392, 0.043, 0.049, 0.041, 'fL2'), Fl(0.32, 0.384, 0.037, 0.051, 0.035, 'fL2'), Fl(0.25, 0.38, 0.036, 0.052, 0.035, 'fL2'), Fl(0.195, 0.382, 0.047, 0.065, 0.048, 'fL2', 'fL3'), Fl(0.145, 0.404, 0.035, 0.04, 0.036, 'fL3'), Fl(0.095, 0.43, 0.048, 0.047, 0.05, 'fL3'), Fl(0.05, 0.446, 0.052, 0.049, 0.052, 'fL3')], { k: 0.072, e: 2.05 });
  add([F(x3 * 0.6, 1.35 + by, -0.66, 0.17, 0.2, 0.12, 'root', 0, u), F(x3 * 0.84, 1.22 + by, -0.7, 0.24, 0.27, 0.15, 'root', 'hL1', u), F(x3 * 1.02, 1.08 + by, -0.69, 0.228, 0.258, 0.144, 'hL1', 0, u), F(x3 * 1.12, 0.95 + by * 0.8, -0.685, 0.182, 0.218, 0.118, 'hL1', 'hL2', u), F(x3 * 1.13, leg(0.83), -0.71, 0.133, 0.145, 0.096, 'hL2'), Hl(0.72, -0.748, 0.094, 0.091, 0.072, 'hL2'), Hl(0.63, -0.785, 0.062, 0.072, 0.052, 'hL2'), Hl(0.55, -0.8, 0.061, 0.084, 0.057, 'hL3'), Hl(0.48, -0.79, 0.045, 0.055, 0.043, 'hL3'), Hl(0.4, -0.778, 0.04, 0.056, 0.038, 'hL3'), Hl(0.28, -0.77, 0.038, 0.054, 0.037, 'hL3'), Hl(0.205, -0.768, 0.05, 0.069, 0.05, 'hL3', 'hL4'), Hl(0.148, -0.746, 0.036, 0.041, 0.037, 'hL4'), Hl(0.095, -0.72, 0.049, 0.048, 0.051, 'hL4'), Hl(0.05, -0.7, 0.054, 0.05, 0.054, 'hL4')], { k: 0.06, e: 2.05 });
  add([F(x4, leg(0.7), -0.828, 0.018, 0.018, 0.016, 'hL2'), F(x4, leg(0.625), -0.884, 0.024, 0.024, 0.022, 'hL2'), F(x4, leg(0.55), -0.855, 0.024, 0.02, 0.025, 'hL3')], { k: 0.026, sub: 3 }); // point of hock + achilles
  // Blend the auricular root into the poll before meshing.
  add([[.049*hd,h[1]+.022*hd,h[2]-.025*hd,.043*hd,.041*hd,.038*hd,'head'],
       [.063*hd,h[1]+.074*hd,h[2]-.027*hd,.032*hd,.033*hd,.032*hd,'head','earL'],
       [.069*hd,h[1]+.093*hd,h[2]-.031*hd,.024*hd,.027*hd,.026*hd,'earL']],{k:.034*hd,sub:2});
  // muscle lines: [depth, sigma, x-min, y-points...] displacement in the skin (positive = groove)
  const Y = (y) => y + by, Q = (q, p) => { const r = H(q, p, 0, 1, 1, 1); return [r[1], r[2]]; }; out.lines = [
    [-0.007, 0.05, 0.06, [Y(1.3), 0.34], [Y(1.12), 0.42]], [-0.006, 0.045, 0.06, [Y(1.22), 0.26], [Y(1.08), 0.33]], [-0.007, 0.06, 0.06, [Y(1.36), -0.7], [Y(1.12), -0.76]], [-0.005, 0.05, 0.06, [Y(1.2), -0.55], [Y(1.0), -0.56]], [-0.005, 0.03, 0.05, [Y(1.3), 0.62], [Y(1.12), 0.66]], [-0.004, 0.028, 0.08, [leg(0.84), 0.42], [leg(0.7), 0.42]],
    [0.006, 0.02, 0.05, [Y(1.1), 0.58], [Y(0.96), 0.5], [leg(0.9), 0.48]], [0.005, 0.03, 0.08, [Y(1.03), 0.2], [Y(1.06), -0.05], [Y(1.1), -0.28]], [0.005, 0.022, 0.05, [Y(1.44), -0.5], [Y(1.3), -0.44]],
    [0.016, 0.036, 0.05, [Y(1.44), 0.12], [Y(1.26), 0.17], [Y(1.05), 0.25], [Y(0.86), 0.29]], [0.015, 0.035, 0.05, [Y(1.52), 0.34], [Y(1.36), 0.53], [Y(1.18), 0.63]], [0.012, 0.029, 0.08, [Y(0.99), 0.24], [Y(1.05), 0.38], [Y(1.15), 0.55]], [0.009, 0.034, 0.06, [Y(1.38), 0.22], [Y(1.18), 0.35], [Y(1.06), 0.42]],
    [0.023, 0.048, 0.06, [Y(1.4), -0.3], [Y(1.2), -0.34], [Y(1.02), -0.42]], [0.0101, 0.028, 0.06, [Y(1.38), -0.86], [Y(1.14), -0.87], [Y(0.92), -0.78]], [0.0058, 0.03, 0.05, [Y(1.42), -0.62], [Y(1.2), -0.7], [Y(1.0), -0.7]], [0.0101, 0.017, 0.05, [leg(0.88), -0.65], [leg(0.7), -0.74]], [0.0101, 0.012, 0.08, [leg(0.86), 0.445], [leg(0.6), 0.45]], [0.0058, 0.01, 0.08, [leg(0.84), 0.49], [leg(0.66), 0.48]],
    [0.010, 0.036, 0.03, [n1[1] - 0.14, n1[2] + 0.12], [n2[1] - 0.15, n2[2] + 0.08], [h[1] - 0.26*hd, h[2] - 0.052*hd]], [0.005, 0.035, 0.03, [n1[1] + 0.08, n1[2] - 0.02], [n2[1], n2[2] - 0.03], [h[1] - 0.05, h[2] - 0.05]],
    ...[0, 1, 2, 3, 4].map((i) => [0.0011, 0.016, 0.1, [Y(1.36), -0.2 + i * 0.075], [Y(1.0), -0.12 + i * 0.075]]), [0.008, 0.007, 0, [leg(0.38), 0.418], [leg(0.23), 0.411]], [0.0087, 0.007, 0, [leg(0.44), -0.802], [leg(0.24), -0.792]],
    [0.0045, 0.032, 0.03, Q(0.285, -0.05), Q(0.275, -0.11), Q(0.23, -0.18)],
    [-.012,.045,.12,[Y(1.16),.36],[Y(.99),.32]], [.013,.026,.12,[Y(.99),.33],[leg(.83),.383]],
    [.011,.022,.09,[leg(.76),-.791],[leg(.62),-.83]], [-.009,.036,.09,[leg(.87),-.64],[leg(.69),-.71]],
    [0.0045, .044, .06, Q(.063,.038), Q(.088,.052)], [-.006,.022,.07,Q(.11,.01),Q(.121,.052),Q(.157,.077)],
    [.0038,.035,.042,Q(.235,.022),Q(.32,.02),Q(.446,.009)], [-.003,.019,.024,Q(.24,.069),Q(.42,.062)],
    [.004,.039,.035,Q(.021,-.185),Q(.088,-.239),Q(.17,-.226)],
  ];
  const nos = H(0.555, 0.032, 0.068, 1, 1, 1), eye = H(0.155, 0.044, 0.103, 1, 1, 1); out.origin = h; out.hd = hd; out.holes = []; out.eye = eye.slice(0, 3); out.nos = nos.slice(0, 3); return out;
}
const lineD = (l, y, z) => { let m = 1e9; for (let i = 3; i < l.length - 1; i++) { const a = l[i], b = l[i + 1], dy = b[0] - a[0], dz = b[1] - a[1]; let t = ((y - a[0]) * dy + (z - a[1]) * dz) / (dy * dy + dz * dz); t = t < 0 ? 0 : t > 1 ? 1 : t; const p = y - a[0] - dy * t, q = z - a[1] - dz * t; m = Math.min(m, p * p + q * q); } return m; };
function field(P, x, y, z, coarse) {
  if (x < 0) x = -x; let d = 0.3;
  for (const p of P) { if (x < p.lo[0] || x > p.hi[0] || y < p.lo[1] || y > p.hi[1] || z < p.lo[2] || z > p.hi[2]) continue; const e = loftDist(p, x, y, z), h = Math.max(p.k - Math.abs(d - e), 0) / p.k; d = Math.min(d, e) - h * h * p.k * 0.25; }
  if (coarse || d > 0.05 || d < -0.06) return d;
  for (const l of P.lines) { if (x < l[2]) continue; const q = lineD(l, y, z), s2 = l[1] * l[1]; if (q < s2 * 9) d += l[0] * Math.exp(-q / s2) * Math.min(1, (x - l[2]) / 0.03 + (l[2] === 0 ? 1 : 0)); }
  // Hook the alar slit around the tip of the false nostril.
  const hd = P.hd, dz = (z-P.origin[2])/hd;
  if(dz>.345 && dz<.57 && x<.115*hd) {
    const dy=(y-P.origin[1])/hd, q=dz*.7669-dy*.6418, p=dz*.6418+dy*.7669, u=x/hd;
    let r=1;
    for(let i=-4;i<=4;i++) {
      const t=i*.25, a=q-.553-.027*t, b=p-.037+.014*t+.013*t*t, c=u-.068-.007*t;
      r=Math.min(r,Math.sqrt(a*a+(.76*b-.65*c)**2+.29*(.65*b+.76*c)**2)-.0143+.005*t);
    }
    d-=hd*.007*Math.exp(-(((r-.008)/.011)**2));
    const k=.006*hd, f=-r*hd;
    d=Math.max(d,f)+Math.max(0,k-Math.abs(d-f))**2/(4*k);
  }
  for (const h of P.holes) { const q = Math.hypot(x - h[0], y - h[1], z - h[2]) - h[3], e = -q, k = Math.max(h[4] - Math.abs(d - e), 0) / h[4]; d = Math.max(d, e) + k * k * h[4] * 0.25; }
  return d;
}

const cache = new Map();
/** grid lines: fine where the animal has detail (face, legs), coarse elsewhere */
const axis = (stops) => { const o = [stops[0][0]]; for (let i = 0; i < stops.length - 1; i++) { const [a, h] = stops[i], b = stops[i + 1][0], n = Math.max(1, Math.round((b - a) / h)); for (let k = 1; k <= n; k++) o.push(a + (b - a) * k / n); } return o; };
const keyOf = (s) => JSON.stringify([7, s.leg, s.barrel, s.neck, s.head, s.ear, s.bulk]);
export const hasHorse = (shape) => { const k = keyOf({ ...DEFAULT_SHAPE, ...shape }); return cache.has(k) || k; }, seedHorse = (k, o) => cache.set(k, o);
export function horseGeometry(shape) {
  const s = { ...DEFAULT_SHAPE, ...shape }, key = keyOf(s);
  if (cache.has(key)) return cache.get(key);
  const J = restJoints(s), P = prims(s, J), hy = J.head[1], hz = J.head[2], hd = s.head, wx = 0.36 * Math.max(1, s.bulk, s.barrel) + 0.06, top = 0.95 * s.leg;
  const hx = axis([[0, 0.0088], [0.13, 0.0088], [0.22, 0.021], [wx, 0.021]]), X = [...hx.slice(1).reverse().map((v) => -v), ...hx], Yg = axis([[0.055, 0.017], [0.3, 0.018], [0.62, 0.024], [top - 0.1, 0.024], [hy - 0.62 * hd, 0.0088], [hy + 0.18, 0.0088]]), Z = axis([[-1.2, 0.024], [-0.93, 0.0175], [-0.64, 0.025], [0.3, 0.0175], [0.5, 0.024], [hz - 0.1, 0.0088], [J.muzzle[2] + 0.15, 0.0088]]), nx = X.length, ny = Yg.length, nz = Z.length, half = hx.length - 1;
  const G = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = half; i < nx; i++) { const v = field(P, X[i], Yg[j], Z[k]); G[id(i, j, k)] = v; G[id(2 * half - i, j, k)] = v; }
  const V = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], c = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let q = 0; q < 8; q++) { c[q] = G[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (c[q] < 0) m |= 1 << q; } if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, cnt = 0; for (const [a, b] of E) if ((c[a] < 0) !== (c[b] < 0)) { const t = c[a] / (c[a] - c[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; cnt++; }
    V[id(i, j, k)] = pos.length / 3; pos.push(X[i] + (X[i + 1] - X[i]) * x / cnt, Yg[j] + (Yg[j + 1] - Yg[j]) * y / cnt, Z[k] + (Z[k + 1] - Z[k]) * z / cnt);
  }
  const quad = (a, b, d, e, f) => { if (f) idx.push(a, b, d, a, d, e); else idx.push(a, d, b, a, e, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = G[id(i, j, k)] < 0;
    if (o !== G[id(i + 1, j, k)] < 0) quad(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], o);
    if (o !== G[id(i, j + 1, k)] < 0) quad(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], o);
    if (o !== G[id(i, j, k + 1)] < 0) quad(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], o);
  }
  // Boundary cells without a complete quad have no neighbours or valid skin weights.
  const remap = new Int32Array(pos.length/3).fill(-1);
  for(const i of idx) remap[i]=0;
  let used=0;
  for(let i=0;i<remap.length;i++) if(remap[i]===0) {
    remap[i]=used;
    for(let j=0;j<3;j++) pos[used*3+j]=pos[i*3+j];
    used++;
  }
  pos.length=used*3;
  for(let i=0;i<idx.length;i++) idx[i]=remap[idx[i]];
  // project onto the surface, then normals, baked ambient occlusion and skin weights
  const nv = pos.length / 3, nor = [], ao = [], si = [], sw = [], mouth = [], e = 0.004, acc = new Float32Array(BONES.length), U = { u: 0 };
  const nbr = Array.from({ length: nv }, () => new Set()); for (let i = 0; i < idx.length; i += 3) { const [a, b, c2] = [idx[i], idx[i + 1], idx[i + 2]]; nbr[a].add(b).add(c2); nbr[b].add(a).add(c2); nbr[c2].add(a).add(b); }
  const NB = nbr.map((q) => [...q]), face = new Float32Array(nv); let sm = null; /** Taubin smoothing: removes the terracing left by unioning lofts without shrinking the legs; eases off around the features of the face */
  const smooth = (n) => { let A = Float32Array.from(pos), B = new Float32Array(nv * 3); for (let it = 0; it < n * 2; it++) { const l = it % 2 ? -0.53 : 0.5; for (let v = 0; v < nv; v++) { const q = NB[v], w = l * face[v]; let a = 0, b = 0, c2 = 0; for (const u of q) { a += A[u * 3]; b += A[u * 3 + 1]; c2 += A[u * 3 + 2]; } const m = q.length || 1, i = v * 3; B[i] = A[i] + (a / m - A[i]) * w; B[i + 1] = A[i + 1] + (b / m - A[i + 1]) * w; B[i + 2] = A[i + 2] + (c2 / m - A[i + 2]) * w; } [A, B] = [B, A]; } for (let i = 0; i < pos.length; i++) pos[i] = A[i];
    sm = new Float32Array(nv * 3); for (let i = 0; i < idx.length; i += 3) { const a = idx[i] * 3, b = idx[i + 1] * 3, c2 = idx[i + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c2] - pos[a], vy = pos[c2 + 1] - pos[a + 1], vz = pos[c2 + 2] - pos[a + 2], nx2 = uy * vz - uz * vy, ny2 = uz * vx - ux * vz, nz2 = ux * vy - uy * vx; for (const k of [a, b, c2]) { sm[k] += nx2; sm[k + 1] += ny2; sm[k + 2] += nz2; } } let N2 = new Float32Array(nv * 3); for (let it = 0; it < 3; it++) { for (let v = 0; v < nv; v++) { let a = sm[v * 3], b = sm[v * 3 + 1], c2 = sm[v * 3 + 2], l = Math.hypot(a, b, c2) || 1; a /= l; b /= l; c2 /= l; for (const u of NB[v]) { const m = Math.hypot(sm[u * 3], sm[u * 3 + 1], sm[u * 3 + 2]) || 1, w = 0.5 * face[v]; a += sm[u * 3] / m * w; b += sm[u * 3 + 1] / m * w; c2 += sm[u * 3 + 2] / m * w; } l = Math.hypot(a, b, c2) || 1; N2[v * 3] = a / l; N2[v * 3 + 1] = b / l; N2[v * 3 + 2] = c2 / l; } [sm, N2] = [N2, sm]; } };
  const grad = (x, y, z) => { const a = field(P, x + e, y, z) - field(P, x - e, y, z), b = field(P, x, y + e, z) - field(P, x, y - e, z), q = field(P, x, y, z + e) - field(P, x, y, z - e), l = Math.hypot(a, b, q); return l > 1e-7 ? [a / l, b / l, q / l, l / (2 * e)] : [0, -1, 0, 1]; };
  for (let v = 0; v < nv; v++) { let x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; if (y > 0.09) { const g = grad(x, y, z), f = Math.max(-0.006, Math.min(0.006, field(P, x, y, z) / Math.max(g[3], 0.5))); x -= g[0] * f; y -= g[1] * f; z -= g[2] * f; pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z; }
    const q = ((y - hy) * -0.6418 + (z - hz) * 0.7669) / hd, de = Math.min(Math.hypot(Math.abs(x) - P.eye[0], y - P.eye[1], z - P.eye[2]), Math.hypot(Math.abs(x) - P.nos[0], y - P.nos[1], z - P.nos[2])), near = z > hz - 0.02 && y > hy - 0.7 * hd; face[v] = near ? Math.max(0.16, Math.min(1, (de - 0.026) / 0.05) * (q > 0.4 ? 0.3 : 0.75)) : 1; }
  // Shape a continuous orbital bed in the same tangent frame as the cornea.
  for(let i=0;i<pos.length;i+=3) {
    const dx=(Math.abs(pos[i])-P.eye[0])/hd, v=(pos[i+1]-P.eye[1])/hd, dz=(pos[i+2]-P.eye[2])/hd;
    if(Math.abs(v)>.075 || Math.abs(dz)>.08 || dx<-.052) continue;
    const u=.94*dz-.34*dx, d=.94*dx+.34*dz, y=v+.16*u, r=Math.hypot(u,y*1.18);
    const f=THREE.MathUtils.smoothstep(.072-r,0,.043);
    const bed=.0128-8*u*u-8*v*v-.006*Math.exp(-((u/.027)**2+(y/.014)**2))+.0035*Math.exp(-(((y-.0225+9*u*u)/.0055)**2));
    const shift=(bed-d)*f*hd;
    pos[i]+=Math.sign(pos[i])*.94*shift; pos[i+2]+=.34*shift;
    face[i/3]=.55;
  }
  smooth(16);
  for (let v = 0; v < nv; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], g = [sm[v * 3], sm[v * 3 + 1], sm[v * 3 + 2]]; nor.push(g[0], g[1], g[2]); let occ = 0; for (const [h, w] of [[0.012, 1.6], [0.03, 1.1], [0.065, 0.8], [0.12, 0.6]]) occ += w * Math.max(0, h - field(P, x + g[0] * h, y + g[1] * h, z + g[2] * h)) / h; const cheek=THREE.MathUtils.smoothstep(z,hz-.13*hd,hz+.03*hd)*THREE.MathUtils.smoothstep(y,hy-.37*hd,hy-.23*hd);
    ao.push(Math.max(.12,1-occ*(.36-.21*cheek)));
    acc.fill(0); const ax = Math.abs(x), side = (q) => (x < 0 ? q.replace('L', 'R') : q);
    for (const p of P) { if (ax < p.lo[0] || ax > p.hi[0] || y < p.lo[1] || y > p.hi[1] || z < p.lo[2] || z > p.hi[2]) continue; const d = loftDist(p, ax, y, z, U), w = Math.exp(-Math.max(d + 0.045, 0) * 38); if (w < 1e-4) continue; const n = p.st.length, i = Math.min(n - 2, U.u | 0), f = U.u - i, B = p.bones; for (const [q, k] of [[i, 1 - f], [i + 1, f]]) { acc[BI[side(B[q][0])]] += w * k * 0.5; acc[BI[side(B[q][1])]] += w * k * 0.5; } }
    // mouth interior, upper-lip weights, then fold the jaw shut
    const hq = ((y - hy) * -0.6418 + (z - hz) * 0.7669) / hd, hp = ((y - hy) * 0.7669 + (z - hz) * 0.6418) / hd; let mo = 0;
    if(hq>.39 && z>hz && hp<-.018) {
      const lower=loftDist(P.jawF,ax,y,z)<loftDist(P[2],ax,y,z);
      const f=Math.max(0,Math.min(1,(hq-.407)/.056));
      acc[BI.jaw]*=1-f; acc[BI.head]*=1-f;
      acc[lower?BI.jaw:BI.head]+=f;
      const inside=lower?g[1]*.317+g[2]*.948:-g[1]*.767-g[2]*.642;
      mo=f*Math.max(0,Math.min(1,(.533-hq)*80))*Math.min(1,Math.max(0,(inside-.25)*2.4))*Math.min(1,Math.max(0,(.028-ax/hd)*90));
    }
    mouth.push(mo);
    if (hq > 0.45) { const st = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, w = acc[BI.head] * st(0.46, 0.57, hq) * st(0.05, -0.005, hp); acc[BI.lip] = w; acc[BI.head] -= w; }
    const o = [...acc.keys()].sort((p, q) => acc[q] - acc[p]).slice(0, 4), sum = o.reduce((q, i) => q + acc[i], 0) || 1; si.push(...o); sw.push(...o.map((i) => acc[i] / sum));
    if (hq > 0.36 && z > hz) { const dj = loftDist(P.jawF, ax, y, z), du = loftDist(P[2], ax, y, z), t = Math.max(0, Math.min(1, 0.5 + (du - dj) / 0.02)), wj = t * t * (3 - 2 * t); if (wj > 0.001) { const r = -(OPEN + 0.107) * wj * Math.max(0, Math.min(1, (hq - QC + 0.035) / 0.05)), cr = Math.cos(r), sr = Math.sin(r), dy = y - P.corner[0], dz = z - P.corner[1], i = v * 3; pos[i + 1] = P.corner[0] + dy * cr - dz * sr; pos[i + 2] = P.corner[1] + dy * sr + dz * cr; nor[i + 1] = g[1] * cr - g[2] * sr; nor[i + 2] = g[1] * sr + g[2] * cr; } }
  }
  // ears: thin curled leaves with real thickness at the rim
  const parts = new Array(nv).fill(0);
  // Continuous lining runs from the left commissure across the throat to the right.
  const lining=pos.length/3, steps=10;
  const path=spline([[-.012,.596],[-.036,.554],[-.039,.507],[-.036,.47],[-.03,.442],[0,.43],[.03,.442],[.036,.47],[.039,.507],[.036,.554],[.012,.596]],3);
  for(let i=0;i<path.length;i++) for(let j=0;j<=steps;j++) {
    const [x,u]=path[i], t=j/steps, f=THREE.MathUtils.smoothstep(u,.46,.57), q=u-(.008+.019*f)*Math.sin(Math.PI*t), p=-.027-.054*t;
    pos.push(x*hd,hy+hd*(-.6418*q+.7669*p),hz+hd*(.7669*q+.6418*p));
    nor.push(-Math.sign(x)*.8,-.36,.48); parts.push(0); mouth.push(1); ao.push(.12);
    si.push(BI.jaw,BI.head,BI.lip,0); sw.push(t,(1-t)*(1-f),(1-t)*f,0);
    if(i&&j) { const k=lining+i*(steps+1)+j; quad(k-steps-2,k-1,k,k-steps-1,false); }
  }
  // Stretch the outer cheek over the rear of the lining.
  for(const side of [-1,1]) {
    const start=pos.length/3;
    for(let i=0;i<=8;i++) for(let j=0;j<=10;j++) {
      const u=i/8,t=j/10, arch=Math.sin(Math.PI*t), q=.417+.084*u-.026*arch*u, p=-.026-.062*t;
      const x=.016+.012*Math.sin(Math.PI*u*.85)+.012*arch-.012*u**5;
      pos.push(side*hd*x,hy+hd*(-.6418*q+.7669*p),hz+hd*(.7669*q+.6418*p));
      nor.push(side*Math.cos(u*u*1.35),-.642*Math.sin(u*u*1.35),.767*Math.sin(u*u*1.35)); parts.push(0); mouth.push(0); ao.push(.55-.42*u**2);
      si.push(BI.jaw,BI.head,0,0); sw.push(t,1-t,0,0);
      if(i&&j) {const k=start+i*11+j; quad(k-12,k-1,k,k-11,side>0);}
    }
  }
  for (const [nm, sx] of [['earL', 1], ['earR', -1]]) {
    // A closed horseshoe section rolls back around the conchal bowl.
    const b = J[nm], base = pos.length/3, rows = 18;
    const rim = spline([[0,-.88],[.66,-.64],[1,.12],[.81,.81],[.6,.88],[.64,.3],[.42,-.24],[0,-.42],[-.42,-.24],[-.64,.3],[-.6,.88],[-.81,.81],[-1,.12],[-.66,-.64],[0,-.88]],2), N=rim.length-1;
    for(let r=0;r<=rows;r++) {
      const t=r/rows, w=.039*hd*(.55+.54*Math.sin(Math.PI*t))*THREE.MathUtils.smoothstep(t,-.09,.47)*(1-t**4)*(1+.15*(s.ear-1)), a=.33+.26*t;
      for(let i=0;i<N;i++) {
        const opening=THREE.MathUtils.smoothstep(t,.26,.55), ang=i*Math.PI*2/N;
        const u=THREE.MathUtils.lerp(Math.sin(ang),rim[i][0],opening), v=THREE.MathUtils.lerp(-Math.cos(ang),rim[i][1],opening), x=w*(u*Math.cos(a)+v*Math.sin(a)), z=w*(v*Math.cos(a)-u*Math.sin(a));
        pos.push(b[0]+sx*(x+hd*(-.012+.058*t-.027*t**5-.03*(1-t)**4)),b[1]+hd*(.173*t*s.ear-.059-.033*(1-t)**6),b[2]+z+hd*(.012-.035*t+.038*t**4));
        const inner=t>.39&&i>7&&i<21, k=Math.min(1,t*3);
        si.push(BI[nm],BI.head,0,0); sw.push(k,1-k,0,0); parts.push(inner?2:1); mouth.push(0); ao.push((.86+.14*k)*(inner?.28+.49*Math.abs(u)+.15*t:1));
        if(r) { const j=base+r*N+i,l=base+r*N+(i+1)%N; quad(j-N,l-N,l,j,sx<0); }
      }
    }
    for(let i=base;i<pos.length/3;i++) {
      const j=base+(Math.floor((i-base)/N))*N, p=k=>new THREE.Vector3().fromArray(pos,3*k);
      const across=p(j+(i-j+1)%N).sub(p(j+(i-j+N-1)%N)), up=p(i>=base+rows*N?i:i+N).sub(p(i<base+N?i:i-N));
      nor.push(...(i>=base+rows*N?[0,1,0]:across.cross(up).normalize().multiplyScalar(-sx).toArray()));
    }
  }
  const g = new THREE.BufferGeometry(), at = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  at('position', pos, 3); at('normal', nor, 3); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); at('skinWeight', sw, 4); at('aPart', parts, 1); at('aAO', ao, 1); at('aMouth', mouth, 1); g.setIndex(idx);
  J.eyeS = P.eye; J.nosS = P.nos; const out = { geometry: g, joints: J, shape: s }; cache.set(key, out); return out;
}
/** a stand-in for a body that is still growing: the last finished one, stretched joint by joint to the new proportions. Good enough to look at for the two seconds it is needed */
export function stretchHorse(from, shape) {
  const a = horseGeometry(from), s = { ...DEFAULT_SHAPE, ...shape }, o = a.shape, J = restJoints(s), P = prims(s, J), g = new THREE.BufferGeometry(); for (const k in a.geometry.attributes) if (k !== 'position') g.setAttribute(k, a.geometry.attributes[k]); g.setIndex(a.geometry.index); J.eyeS = P.eye; J.nosS = P.nos;
  const hd = s.head / o.head, t = (0.6 + 0.4 * s.bulk) / (0.6 + 0.4 * o.bulk), w = (0.4 + 0.3 * s.barrel + 0.3 * s.bulk) / (0.4 + 0.3 * o.barrel + 0.3 * o.bulk), dn = (0.35 + 0.65 * s.barrel) / (0.35 + 0.65 * o.barrel), L = s.leg / o.leg, nk = s.neck / o.neck;
  const S = BONES.map((n) => (/^(head|jaw|lip|fore)$/.test(n) ? [hd, hd, hd] : n.startsWith('ear') ? [hd, hd * s.ear / o.ear, hd] : /^neck|^mane/.test(n) ? [t, nk, t] : /^(root|spine|chest)$/.test(n) ? [w, 1, 1] : /^tail/.test(n) ? [1, 1, 1] : /1$/.test(n) ? [s.bulk / o.bulk, 1, 1] : [t, L, t])), F = BONES.map((n) => a.joints[n]), T = BONES.map((n) => J[n]), trunk = new Set(['root', 'spine', 'chest'].map((n) => BI[n]));
  const p = a.geometry.attributes.position.array, si = a.geometry.attributes.skinIndex.array, sw = a.geometry.attributes.skinWeight.array, q = new Float32Array(p.length), y0 = 1.2 + (o.leg - 1) * 0.95;
  for (let i = 0, j = 0; i < p.length; i += 3, j += 4) { let x = 0, y = 0, z = 0, m = 0; for (let k = 0; k < 4; k++) { const v = sw[j + k]; if (!v) continue; const b = si[j + k], f = F[b], u = T[b], c = S[b], belly = trunk.has(b) && p[i + 1] < y0 ? (p[i + 1] - y0) * (dn - 1) : 0; x += v * (u[0] + (p[i] - f[0]) * c[0]); y += v * (u[1] + (p[i + 1] - f[1]) * c[1] + belly); z += v * (u[2] + (p[i + 2] - f[2]) * c[2]); m += v; } q[i] = x / m; q[i + 1] = y / m; q[i + 2] = z / m; }
  g.setAttribute('position', new THREE.BufferAttribute(q, 3)); g.userData.standIn = true; return { geometry: g, joints: J, shape: s };
}
/** a probe for one body: how far from o, along unit vector d, until the ray leaves the horse. Starts from inside and walks out, so it finds the near surface */
export function surfaceProbe(shape) {
  const s = { ...DEFAULT_SHAPE, ...shape }, P = prims(s, restJoints(s)), f = (o, d, t) => field(P, o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t, true);
  return (o, d, max = 0.8) => { let a = 0, b = 0; while (b < max) { const v = f(o, d, b); if (v > 0) break; a = b; b += Math.max(0.012, -v * 0.7); } if (b >= max) return max; for (let i = 0; i < 7; i++) { const m = (a + b) / 2; if (f(o, d, m) > 0) b = m; else a = m; } return (a + b) / 2; };
}
/** nearest body-surface point along a ray from inside; used to seat hats, saddles and glasses on any shape */
export function surfaceAlong(shape, o, d, max = 0.8) {
  const s = { ...DEFAULT_SHAPE, ...shape }, P = prims(s, restJoints(s)); let t = max; const st = 0.01;
  while (t > 0 && field(P, o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t, true) > 0) t -= st; return t;
}
