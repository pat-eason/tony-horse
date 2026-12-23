// Every surface texture is painted in code: colour, height (-> normal map) and roughness. 512px, PS2-memory-card friendly.
import { asset } from '../core/asset.js';
import * as THREE from 'three';
import { MAT_INFO } from './matinfo.js';
import { rng, clamp, lerp, hexRgb } from '../core/util.js';

const N = 512, NS = 256; let F = null;
function fields() { // tileable value-noise fbm lookups
  if (F) return F; F = [];
  for (let s = 0; s < 4; s++) {
    const r = rng(91 + s * 17), out = new Float32Array(NS * NS); let amp = 0.5, tot = 0;
    for (let f = [4, 8, 16, 2][s]; f <= 128; f *= 2) {
      const g = Float32Array.from({ length: f * f }, r); tot += amp;
      for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) { const fx = x / NS * f, fy = y / NS * f, ix = fx | 0, iy = fy | 0; let a = fx - ix, b = fy - iy; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const x1 = (ix + 1) % f, y1 = (iy + 1) % f; out[y * NS + x] += amp * lerp(lerp(g[iy * f + ix], g[iy * f + x1], a), lerp(g[y1 * f + ix], g[y1 * f + x1], a), b); }
      amp *= 0.55;
    }
    for (let i = 0; i < out.length; i++) out[i] /= tot; F.push(out);
  } return F;
}
const nz = (s, u, v) => F[s][(((v * NS | 0) % NS + NS) % NS) * NS + (((u * NS | 0) % NS + NS) % NS)];
const cells = (n, seed) => { const r = rng(seed); return Float32Array.from({ length: n }, r); };
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sc = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const H = hexRgb;
// painter(u,v) -> [rgb 0..1, height 0..1, roughness multiplier]
const speck = (c, a = 0.25, h = 0.3) => (u, v) => { const n = nz(0, u, v), f = nz(2, u * 3, v * 3); return [sc(c, 1 + (n - 0.5) * a * 1.4 + (f - 0.5) * a), n * h + f * h, 1 + (n - 0.5) * 0.5]; };
const slabs = (c, nx, ny, gap, seed, a = 0.12, bond = 0, gapc = 0.55) => { const k = cells(nx * ny, seed); return (u, v) => { const y = v * ny, j = y | 0, x = u * nx + (j % 2) * bond, i = ((x | 0) % nx + nx) % nx, fx = x - (x | 0), fy = y - j, e = Math.min(fx, 1 - fx) / nx, e2 = Math.min(fy, 1 - fy) / ny, d = Math.min(e, e2), t = clamp(d / gap), n = nz(0, u, v), f = nz(2, u * 2, v * 2), b = 1 + (k[j * nx + i] - 0.5) * a * 2 + (n - 0.5) * 0.25 + (f - 0.5) * 0.14; return [sc(c, b * lerp(gapc, 1, t)), t * 0.7 + f * 0.15, lerp(1.2, 1, t) + (n - 0.5) * 0.3]; }; };
const boards = (c, n, seed, o = {}) => { const k = cells(n * 4, seed); return (u, v) => { if (o.h) [u, v] = [v, u]; const x = u * n, i = x | 0, fx = x - i, e = Math.min(fx, 1 - fx), t = clamp(e / 0.05), g = nz(1, u * 2 + k[i] * 9, v * 0.25 + k[i]), g2 = nz(2, u * 6 + k[i], v * 0.5), b = 1 + (k[i] - 0.5) * (o.a ?? 0.35) + (g - 0.5) * 0.45 + (g2 - 0.5) * 0.22; let col = sc(c, b); if (o.wear) { const w = clamp((nz(0, u * 1.5, v * 1.5) - 0.56) * 6); col = mix3(col, sc(o.wear, 0.7 + g * 0.6), w * 0.75); } const jy = (v + k[i + n]) % 1, nail = Math.hypot((fx - 0.5) * 2, 0) < 0.12 && Math.abs(jy - 0.5) < 0.004; return [sc(col, nail ? 0.4 : lerp(0.4, 1, t)), t * 0.7 + g * 0.3, 1]; }; };
const corr = (c, n, o = {}) => (u, v) => { const s = Math.sin(u * n * Math.PI * 2) * 0.5 + 0.5, m = nz(0, u, v), f = nz(1, u * 2, v * 0.6), rust = clamp((m * 0.6 + f * 0.5 - (o.rust ?? 0.72)) * 5); return [mix3(sc(c, 0.86 + s * 0.16 + (m - 0.5) * 0.18), [0.42, 0.22, 0.12], rust * 0.8), s, 1 + rust]; };
const windows = (wall, wallP, nx, ny, o) => { const k = cells(nx * ny * 2, o.seed); return (u, v) => { const x = u * nx, y = v * ny, i = x | 0, j = y | 0, fx = x - i, fy = y - j, w = o.w, h = o.h, ix = Math.abs(fx - 0.5) < w / 2, iy = fy > o.y && fy < o.y + h; if (ix && iy) { const px = (fx - 0.5) / w + 0.5, py = (fy - o.y) / h, fr = px < 0.05 || px > 0.95 || py < 0.03 || py > 0.97 || Math.abs(py - 0.5) < 0.018 || (o.mull && Math.abs(px - 0.5) < 0.018); if (fr) return [o.frame, 0.6, 0.8]; const lit = k[j * nx + i], blind = py > 1 - k[nx * ny + j * nx + i] * 0.7; let c = mix3([0.16, 0.22, 0.28], [0.42, 0.54, 0.64], py * 0.6 + nz(3, u * 2, v * 2) * 0.5); if (blind) c = mix3(c, [0.72, 0.68, 0.6], 0.6); if (lit > 0.86) c = mix3(c, [0.95, 0.8, 0.5], 0.55); return [c, 0.15, 0.12]; } if (Math.abs(fx - 0.5) < w / 2 + 0.03 && fy > o.y - 0.045 && fy < o.y) return [o.frame.map((q) => q * 1.05), 0.95, 0.9]; const [c, hh, r] = wallP(u, v); return [sc(c, fy < 0.04 && o.band ? 1.18 : 1), 0.7 + hh * 0.25, r]; }; };
const br = (c, seed) => slabs(H(c), 10, 30, 0.0045, seed, 0.28, 0.5, 0.82), W2 = '#d9d6cc';
const PAINT = {
  concrete: (() => { const p = speck(H('#a8a49b'), 0.22, 0.2); return (u, v) => { const [c, h, r] = p(u, v), crack = Math.abs(nz(3, u + nz(1, u, v) * 0.08, v) - 0.5) < 0.004 ? 0.6 : 1, st = clamp((nz(3, u + 0.3, v) - 0.55) * 4); return [sc(c, crack * (1 - st * 0.16)), h * crack, r]; }; })(),
  slab: slabs(H('#b3ada2'), 2, 2, 0.006, 5, 0.08), smooth: (() => { const p = speck(H('#b9b5ac'), 0.14, 0.08); return (u, v) => { const [c, h, r] = p(u, v), st = nz(3, u * 1, v * 1); return [sc(c, 0.9 + st * 0.2), h, 0.7 + st * 0.6]; }; })(),
  asphalt: (u, v) => { const f = nz(2, u * 6, v * 6), n = nz(0, u, v), cr = Math.abs(nz(3, u + nz(1, u, v) * 0.1, v + 0.4) - 0.5) < 0.003; return [sc([0.29, 0.29, 0.305], (cr ? 0.55 : 1) * (0.8 + f * 0.35 + n * 0.1)), f, 1 - n * 0.2]; },
  road: (u, v) => { const f = nz(2, u * 8, v * 8), n = nz(0, u, v); return [sc([0.275, 0.275, 0.285], 0.8 + f * 0.3 + n * 0.12), f * 0.8, 1 - n * 0.25]; }, curb: slabs(H('#bdb8ad'), 1, 1, 0.01, 4, 0.05),
  brick: br('#8d4a37', 11), brickbank: br('#9c5440', 12), tanbrick: br('#b8926a', 13), plaster: speck(H('#d8cfbd'), 0.12, 0.5), stucco: speck(H('#c98d62'), 0.14, 0.6), stone: slabs(H('#94897a'), 4, 6, 0.012, 8, 0.3, 0.5, 0.6), cobble: slabs(H('#7d7871'), 8, 12, 0.012, 9, 0.35, 0.5, 0.5),
  marble: (u, v) => { const w = nz(3, u + nz(0, u, v) * 0.35, v + nz(1, u, v) * 0.2), vein = clamp(1 - Math.abs(w - 0.5) * 22), n = nz(0, u, v); return [mix3(sc([0.84, 0.82, 0.78], 0.94 + n * 0.1), [0.5, 0.49, 0.5], vein * 0.45), 0.5, 0.8 + n * 0.5]; },
  granite: (u, v) => { const f = nz(2, u * 5, v * 5), g = nz(1, u * 7, v * 7); return [sc([0.42, 0.41, 0.43], 0.6 + f * 0.6 + (g > 0.62 ? 0.35 : 0)), 0.5, 1]; },
  terrazzo: (() => { const k = cells(1024, 77); return (u, v) => { let c = [0.8, 0.76, 0.69]; const x = u * 96, y = v * 96, i = x | 0, j = y | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const q = (((j + b + 32) % 32) * 32 + (i + a + 32) % 32), d = Math.hypot(i + a + k[q] - x, j + b + k[(q * 7 + 3) % 1024] - y); if (d < 0.2 + k[(q * 13) % 1024] * 0.22) c = [[0.7, 0.58, 0.5], [0.56, 0.57, 0.56], [0.88, 0.86, 0.81], [0.72, 0.66, 0.55]][q * 7 % 4]; } const g = Math.min(u % 0.5, v % 0.5) < 0.004; return [g ? [0.66, 0.55, 0.3] : sc(c, 0.95 + nz(0, u, v) * 0.1), 0.5, 0.8 + nz(0, u, v) * 0.5]; }; })(),
  malltile: slabs(H('#c9b79c'), 4, 4, 0.004, 21, 0.1, 0, 0.7), foodtile: slabs(H('#b8684a'), 6, 6, 0.005, 24, 0.2, 0, 1.2), checker: (u, v) => { const a = ((u * 4 | 0) + (v * 4 | 0)) % 2, n = nz(0, u, v), g = Math.min((u * 4) % 1, (v * 4) % 1) < 0.015; return [sc(a ? [0.85, 0.83, 0.79] : [0.13, 0.12, 0.14], g ? 0.6 : 0.95 + n * 0.12), g ? 0.2 : 0.6, 1]; },
  carpet: (u, v) => { const a = Math.sin(u * 25.13) * Math.sin(v * 25.13), b = Math.sin((u + v) * 37.7), f = nz(2, u * 8, v * 8), c = a > 0.8 ? [0.317, 0.463, 0.471] : b > 0.988 ? [0.584, 0.349, 0.263] : [0.224, 0.157, 0.247]; return [sc(c, 0.7 + f * 0.6), f, 1]; },
  ply: (u, v) => { const g = nz(1, u * 0.7, v * 5), n = nz(3, u + g * 0.05, v * 1.5), e = Math.min(v, 1 - v) < 0.004 || Math.min(u % 0.5, 0.5 - u % 0.5) < 0.0015, sk = clamp((nz(0, u * 2, v) - 0.6) * 4); return [sc(mix3([0.8, 0.63, 0.41], [0.63, 0.45, 0.27], g * 0.6 + (Math.sin(n * 60) * 0.5 + 0.5) * 0.25), (e ? 0.5 : 1) * (1 - sk * 0.16)), e ? 0.1 : 0.6 + g * 0.15, 0.9 + sk]; },
  plyside: boards([0.6, 0.45, 0.28], 4, 31), planks: boards([0.58, 0.44, 0.3], 8, 32), greywood: boards([0.54, 0.5, 0.44], 8, 33), barnred: boards([0.56, 0.16, 0.12], 10, 34, { wear: [0.5, 0.42, 0.36], a: 0.2 }), whitewood: boards([0.88, 0.86, 0.8], 10, 35, { wear: [0.6, 0.54, 0.46], a: 0.08 }),
  parquet: (() => { const p = boards([0.68, 0.46, 0.24], 12, 36), q = boards([0.68, 0.46, 0.24], 12, 37, { h: 1 }); return (u, v) => (((u * 3 | 0) + (v * 3 | 0)) % 2 ? p(u, v) : q(u, v)); })(),
  hay: (u, v) => { const a = nz(1, u * 0.6, v * 6), b = nz(2, u * 7 + a, v * 0.8), s = nz(2, (u + v) * 3, (u - v) * 3); return [mix3([0.88, 0.72, 0.34], [0.5, 0.36, 0.13], clamp(a * 0.7 + b * 0.8 - 0.35)), a * 0.5 + b * 0.5 + s * 0.2, 1]; },
  steel: speck([0.71, 0.73, 0.75], 0.08, 0.1), darksteel: speck([0.3, 0.31, 0.33], 0.15, 0.1), paintmetal: speck([1, 1, 1], 0.05, 0.1), brass: speck([0.8, 0.63, 0.3], 0.1, 0.1), tin: corr([0.62, 0.66, 0.67], 12), rusttin: corr([0.6, 0.45, 0.36], 12, { rust: 0.5 }), container: corr([1, 1, 1], 8, { rust: 0.82 }),
  grate: (u, v) => { const a = Math.min((u * 16) % 1, 1 - (u * 16) % 1), b = Math.min((v * 5) % 1, 1 - (v * 5) % 1), t = a < 0.2 || b < 0.08; return [t ? [0.45, 0.46, 0.48] : [0.05, 0.05, 0.06], t ? 1 : 0, 1]; }, escal: (u, v) => { const a = (u * 24) % 1, b = (v * 3) % 1; return [sc([0.55, 0.57, 0.6], (a < 0.4 ? 0.35 : 1) * (b < 0.06 ? 0.4 : 1)), a < 0.4 ? 0 : 1, 1]; },
  grass: (u, v) => { const a = nz(2, u * 6, v * 2.5), b = nz(0, u, v), c = nz(3, u, v), d = nz(2, u * 3.3, v * 7); return [mix3(mix3([0.34, 0.46, 0.17], [0.58, 0.63, 0.3], a * 0.55 + d * 0.45), [0.68, 0.6, 0.35], clamp((c - 0.52) * 3.2) * 0.55).map((x) => x * (0.75 + b * 0.5)), a * 0.6 + d * 0.4, 1]; },
  dirt: (u, v) => { const n = nz(0, u, v), f = nz(2, u * 4, v * 4), p = clamp((nz(1, u * 9, v * 9) - 0.6) * 5), t = nz(3, u, v); return [sc(mix3([0.66, 0.5, 0.34], [0.5, 0.37, 0.24], t), (0.76 + n * 0.32 + f * 0.2) * (1 + p * 0.1)), f * 0.5 + p * 0.3 + n * 0.2, 1]; },
  soil: (u, v) => { const f = nz(2, u * 5, v * 5), r = Math.sin(u * Math.PI * 2 * 6) * 0.5 + 0.5; return [sc([0.45, 0.31, 0.2], 0.6 + f * 0.4 + r * 0.25), r * 0.7 + f * 0.3, 1]; }, gravel: (() => { const p = slabs(H('#a59b8b'), 34, 34, 0.012, 41, 0.5, 0.5, 0.5); return (u, v) => p(u + nz(0, u, v) * 0.06, v + nz(1, u, v) * 0.06); })(),
  hill: (u, v) => { const a = nz(0, u, v), b = nz(2, u * 5, v * 5), c = nz(3, u, v); return [mix3([0.42, 0.52, 0.22], [0.62, 0.6, 0.32], c * 0.8).map((x) => x * (0.7 + a * 0.35 + b * 0.3)), 0.5, 1]; }, wheat: (u, v) => { const a = nz(2, u * 8, v * 3), r = Math.sin(u * 150) * 0.5 + 0.5; return [sc([0.82, 0.68, 0.34], 0.65 + a * 0.4 + r * 0.15), a, 1]; },
  leaves: (u, v) => { const a = nz(2, u * 4, v * 4), b = nz(1, u * 3, v * 3); return [mix3([0.14, 0.24, 0.08], [0.46, 0.58, 0.24], a * 0.6 + b * 0.5), a, 1]; }, bark: (u, v) => { const a = nz(1, u * 5, v * 0.7); return [sc([0.46, 0.37, 0.28], 0.5 + a), a, 1]; },
  snow: (u, v) => { const a = nz(0, u, v), b = nz(2, u * 5, v * 5), c = nz(3, u, v), g = nz(2, u * 9 + 0.3, v * 9) > 0.74 ? 0.05 : 0; return [mix3([0.83, 0.88, 0.95], [0.96, 0.97, 0.985], clamp(a * 0.7 + c * 0.7 - 0.2)).map((x) => x * (0.94 + b * 0.09) + g), c * 0.6 + a * 0.5 + b * 0.15, 1 - g * 6]; },
  packsnow: (u, v) => { const r = Math.sin(u * Math.PI * 2 * 26 + nz(0, u, v) * 1.2) * 0.5 + 0.5, a = nz(0, u, v), b = nz(2, u * 5, v * 5); return [sc([0.88, 0.92, 0.97], 0.88 + r * 0.09 + (a - 0.5) * 0.12 + b * 0.05), r * 0.5 + a * 0.4, 1]; },
  ice: (u, v) => { const n = nz(3, u, v), k = Math.abs(nz(0, u * 1.0 + nz(1, u, v) * 0.15, v) - 0.5), cr = k < 0.006 ? 0.18 : 0, s = Math.abs(nz(1, u * 0.4, v * 9) - 0.5) < 0.008 ? 0.1 : 0; return [mix3([0.56, 0.74, 0.82], [0.84, 0.91, 0.95], n).map((x) => x + cr + s), 0.5 - cr - s, 1 + (cr + s) * 14]; },
  rock: (u, v) => { const a = nz(0, u, v), b = nz(1, u * 2, v * 3), c = Math.abs(nz(3, u + a * 0.2, v) - 0.5), k = clamp(c * 14); return [sc(mix3([0.4, 0.37, 0.35], [0.62, 0.58, 0.53], b), (0.6 + a * 0.6) * (0.65 + k * 0.35)), a * 0.7 + b * 0.5 + k * 0.4, 1]; },
  alp: (u, v) => { const a = nz(0, u, v), b = nz(1, u * 2 + a * 0.3, v * 2), t = clamp((b * 0.7 + a * 0.6 - 0.62) * 9); return [mix3([0.9, 0.93, 0.98], [0.34, 0.36, 0.42], t).map((x) => x * (0.86 + nz(2, u * 6, v * 6) * 0.2)), 0.5 + a * 0.5, 1]; },
  logs: (u, v) => { const y = v * 9, j = y | 0, f = y - j, s = Math.sin(f * Math.PI), g = nz(1, v * 3 + j * 0.37, u * 0.5 + j * 0.21), e = nz(2, u * 4 + j, v * 2); return [sc(mix3([0.44, 0.27, 0.15], [0.66, 0.45, 0.27], g), (0.35 + s * 0.65) * (0.9 + e * 0.2)), s, 1]; },
  sand: (u, v) => { const a = nz(0, u, v), r = Math.sin((v + nz(3, u, v) * 0.22) * Math.PI * 2 * 14) * 0.5 + 0.5, f = nz(2, u * 7, v * 7), sh = nz(2, u * 9, v * 9 + 0.4) > 0.77 ? 0.12 : 0; return [sc([0.86, 0.76, 0.57], 0.8 + a * 0.16 + r * 0.07 + f * 0.14).map((x) => x + sh * 0.5), r * 0.45 + a * 0.5 + f * 0.2, 1]; },
  wetsand: (u, v) => { const a = nz(0, u, v), f = nz(2, u * 7, v * 7); return [sc([0.62, 0.52, 0.38], 0.78 + a * 0.24 + f * 0.12), a * 0.6 + f * 0.1, 0.8 + a * 0.5]; },
  boardwalk: boards([0.66, 0.57, 0.46], 11, 81, { a: 0.4, wear: [0.8, 0.72, 0.58] }),
  track: (u, v) => { const r = Math.sin(u * Math.PI * 2 * 20 + nz(1, u, v) * 2) * 0.5 + 0.5, f = nz(2, u * 5, v * 3), n = nz(0, u, v), c = nz(1, u * 9, v * 9) > 0.66 ? 0.14 : 0; return [sc([0.6, 0.43, 0.29], 0.66 + r * 0.12 + f * 0.24 + n * 0.2 - c), r * 0.5 + f * 0.6, 1]; },
  turf: (u, v) => { const a = nz(2, u * 8, v * 4), b = nz(0, u, v), d = nz(2, u * 4, v * 9), k = u < 0.5 ? 1.12 : 0.88; return [sc(mix3([0.27, 0.44, 0.15], [0.47, 0.62, 0.26], a * 0.5 + d * 0.5), k * (0.78 + b * 0.36)), a * 0.6 + d * 0.4, 1]; },
  hedge: (u, v) => { const a = nz(2, u * 5, v * 5), b = nz(1, u * 5, v * 5), t = clamp(a * 0.9 + b * 0.7 - 0.45); return [mix3([0.06, 0.12, 0.04], [0.33, 0.48, 0.17], t), t, 1]; },
  lino: (() => { const k = cells(64, 91); return (u, v) => { const x = u * 8, y = v * 8, i = x | 0, j = y | 0, f = nz(2, u * 9, v * 9), n = nz(0, u, v), e = Math.min(x - i, 1 - x + i, y - j, 1 - y + j) < 0.012, sp = nz(1, u * 9.3, v * 8.7) > 0.63 ? 0.86 : 1, q = k[j * 8 + i]; return [sc((i % 4 === 1 && j % 4 === 1) ? [0.28, 0.42, 0.52] : [0.82, 0.78, 0.68], (e ? 0.72 : 1) * sp * (0.92 + q * 0.08) * (0.9 + n * 0.12 + f * 0.05)), e ? 0.3 : 0.6, 1 + (n - 0.5) * 0.9]; }; })(),
  ceiltile: (u, v) => { const x = u * 4, y = v * 2, fx = x - (x | 0), fy = y - (y | 0), e = Math.min(fx, 1 - fx) < 0.03 || Math.min(fy, 1 - fy) < 0.016, h = nz(2, u * 9, v * 9) > 0.7; return [e ? [0.9, 0.9, 0.88] : sc([0.84, 0.82, 0.76], (h ? 0.7 : 1) * (0.94 + nz(0, u, v) * 0.1)), e ? 0.9 : h ? 0.1 : 0.5, 1]; },
  block: slabs(H('#ded7c4'), 6, 12, 0.006, 92, 0.05, 0.5, 0.78), schoolwin: windows(0, br('#94503a', 93), 2, 2, { w: 0.76, h: 0.6, y: 0.24, frame: H('#d9d5ca'), seed: 94, mull: 1 }),
  factwin: (() => { const w = br('#6e3f30', 95), k = cells(512, 96); return (u, v) => { const x = u * 2, i = x | 0, fx = x - i, fy = v; if (Math.abs(fx - 0.5) < 0.36 && fy > 0.12 && fy < 0.86 + 0.06 * Math.sqrt(Math.max(0, 1 - ((fx - 0.5) / 0.36) ** 2))) { const px = (fx - 0.14) / 0.72 * 5, py = (fy - 0.12) / 0.8 * 9, a = px - (px | 0), b = py - (py | 0), q = k[(py | 0) * 5 + (px | 0) + i * 64]; if (a < 0.07 || b < 0.05) return [[0.12, 0.13, 0.13], 0.7, 0.8]; return [q > 0.86 ? [0.05, 0.05, 0.06] : mix3([0.42, 0.3, 0.16], [0.95, 0.66, 0.3], q * 0.7 + (1 - fy) * 0.3), 0.4, 0.4]; } return w(u, v); }; })(),
  oilfloor: (u, v) => { const n = nz(0, u, v), a = nz(3, u, v), f = nz(2, u * 6, v * 6), st = clamp((a - 0.52) * 7), j = Math.min(u % 0.5, v % 0.5) < 0.003; return [sc(mix3([0.56, 0.54, 0.5], [0.27, 0.24, 0.21], st * 0.75), (j ? 0.5 : 1) * (0.84 + n * 0.2 + f * 0.1)), j ? 0.2 : 0.6, 1.3 - st * 0.9]; },
  safety: (u, v) => { const a = ((u + v) * 4) % 1 < 0.5, n = nz(0, u * 2, v * 2), w = nz(2, u * 5, v * 5) > 0.68; return [sc(w ? [0.35, 0.33, 0.3] : a ? [0.92, 0.7, 0.1] : [0.1, 0.1, 0.1], 0.8 + n * 0.3), w ? 0.3 : 0.6, 1]; },
  glue: (u, v) => { const n = nz(3, u + nz(0, u, v) * 0.35, v + nz(1, u, v) * 0.25), s = Math.sin(n * 30) * 0.5 + 0.5; return [sc([0.95, 0.91, 0.81], 0.88 + s * 0.12), s * 0.5 + n, 1]; },
  rustplate: (u, v) => { const a = nz(0, u, v), b = nz(1, u * 2, v), t = clamp((a * 0.8 + b * 0.5 - 0.5) * 4), x = (u * 4) % 1, y = (v * 4) % 1, e = Math.min(x, y) < 0.02, rv = Math.hypot(Math.min(x, 1 - x) - 0.07, ((v * 32) % 1 - 0.5) / 8) < 0.02; return [sc(mix3([0.34, 0.35, 0.34], [0.5, 0.27, 0.15], t), (e ? 0.45 : 1) * (0.8 + b * 0.35) * (rv ? 1.3 : 1)), e ? 0 : rv ? 1 : 0.5, 0.7 + t * 0.7]; },
  shingle: slabs(H('#5f5c5e'), 12, 14, 0.006, 51, 0.35, 0.5, 0.5), rooftar: speck(H('#5c5a58'), 0.3, 0.5), siding: (u, v) => { const f = (v * 10) % 1, n = nz(1, u * 0.5, v * 3); return [sc([0.86, 0.88, 0.87], (f < 0.08 ? 0.55 : 0.92 + f * 0.08) * (0.94 + n * 0.12)), f, 1]; },
  winhouse: (u, v) => { const fr = Math.min(u, 1 - u, v, 1 - v) < 0.07 || Math.abs(u - 0.5) < 0.025 || Math.abs(v - 0.5) < 0.025; const cur = Math.min(u, 1 - u) < 0.2 + 0.1 * v; return [fr ? [0.94, 0.93, 0.9] : cur ? [0.7, 0.62, 0.52] : mix3([0.13, 0.17, 0.2], [0.4, 0.5, 0.58], v), 0.5, fr ? 5 : 1]; },
  office: windows(H('#8b949b'), speck(H('#8b949b'), 0.06, 0.1), 6, 3, { w: 0.88, h: 0.72, y: 0.16, frame: [0.3, 0.33, 0.36], seed: 61, mull: 1 }), aptbrick: windows(0, br('#8a4c38', 14), 3, 3, { w: 0.42, h: 0.56, y: 0.24, frame: H(W2), seed: 62, mull: 0 }), apttan: windows(0, speck(H('#bda27c'), 0.12, 0.3), 4, 3, { w: 0.5, h: 0.6, y: 0.2, frame: H('#5b4a3a'), seed: 63, mull: 1, band: 1 }), aptgrey: windows(0, speck(H('#97999b'), 0.12, 0.3), 4, 3, { w: 0.62, h: 0.5, y: 0.26, frame: H('#33363a'), seed: 64, mull: 1, band: 1 }),
  shopglass: (u, v) => { const fr = Math.min(u, 1 - u) < 0.015 || Math.min(v, 1 - v) < 0.03 || Math.abs(u - 0.5) < 0.008, n = nz(3, u * 2, v); const shelf = v < 0.6 && ((v * 8) % 1 < 0.6) && nz(1, u * 3, Math.floor(v * 8) * 0.13) > 0.48; return [fr ? [0.2, 0.2, 0.22] : shelf ? mix3([0.62, 0.5, 0.36], [0.4, 0.5, 0.58], n) : mix3([0.12, 0.15, 0.17], [0.55, 0.52, 0.42], v * 0.7 * n + v * 0.2), 0.5, fr ? 4 : 1]; }, shopin: speck(H('#c9c0b0'), 0.06, 0.1),
};
const cache = new Map(); let aniso = 8; export const setAniso = (a) => { aniso = a; };
/** raw pixels for a surface; runs in a worker when possible */
export function paintSurface(name) {
  const p = PAINT[name]; if (!p) return null; fields();
  const c = new Uint8ClampedArray(N * N * 4), h = new Float32Array(N * N), rg = new Uint8Array(N * N * 4), nm = new Uint8Array(N * N * 4), info = MAT_INFO[name];
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const [q, hh, r] = p((x + 0.5) / N, (y + 0.5) / N); c[i * 4] = q[0] * 255; c[i * 4 + 1] = q[1] * 255; c[i * 4 + 2] = q[2] * 255; c[i * 4 + 3] = 255; h[i] = hh; rg[i * 4 + 1] = clamp(r * info.rough) * 255; rg[i * 4 + 2] = info.metal * 255; rg[i * 4 + 3] = 255; }
  const k = 2.4 * info.nrm; if (info.nrm > 0) for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const dx = (h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N]) * k, dy = (h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]) * k, l = 1 / Math.hypot(dx, dy, 1); nm[i * 4] = (-dx * l * 0.5 + 0.5) * 255; nm[i * 4 + 1] = (-dy * l * 0.5 + 0.5) * 255; nm[i * 4 + 2] = (l * 0.5 + 0.5) * 255; nm[i * 4 + 3] = 255; }
  return { c, rg, nm };
}
/** surfaces made from photographs (tools/tex.py): colour, and a second picture holding bump direction (rg) and roughness (b) */
const PHOTO = new Set('concrete slab asphalt brick tanbrick plaster stone cobble marble malltile ply planks greywood barnred whitewood parquet hay grass dirt soil gravel bark snow packsnow rock sand boardwalk track hedge oilfloor rustplate rusttin block shingle aptbrick apttan aptgrey office schoolwin factwin terrazzo lino granite logs ice foodtile ceiltile siding'.split(' '));
/** the same photograph, recoloured: [source, roughness x, bump x] */
const LIKE = { road: ['asphalt', 1, 1], rooftar: ['asphalt', 1.05, 1.3], curb: ['concrete', 1, 0.8], smooth: ['concrete', 0.7, 0.5], brickbank: ['brick', 1, 0.8], stucco: ['plaster', 1, 1.6], turf: ['grass', 1, 0.8], hill: ['grass', 1, 0.6], leaves: ['hedge', 1, 1], wetsand: ['sand', 0.34, 0.5], plyside: ['planks', 1, 0.6] };
/** metres of ground each photograph really covers, where that differs from the material's tile */
const SPAN = { granite: 1.2, terrazzo: 2.4, ice: 6, grass: 2.1, dirt: 3.2, soil: 3, gravel: 2, track: 3.4, sand: 4, asphalt: 3.6, snow: 6, packsnow: 3.6, hedge: 1.5, bark: 1.1, rock: 4.2, oilfloor: 5, hay: 1.3 }, SOFT = { grass: 0.55, dirt: 0.75, gravel: 0.8, sand: 0.8, soil: 0.8, hedge: 0.8 };
const lin = (h) => hexRgb(h).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)), L = typeof document === 'undefined' ? null : new THREE.TextureLoader(), shots = new Map();
const shot = (f, srgb) => { if (!shots.has(f)) shots.set(f, L.loadAsync(asset(`tex/env/${f}.jpg`)).then((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; })); return shots.get(f); };
export const isPhoto = (n) => PHOTO.has(n) || !!LIKE[n];
export async function loadPhoto(n) {
  if (cache.has(n)) return; const [src, rk, nk] = LIKE[n] || [n, 1, 1]; try {
    const [map, normalMap] = await Promise.all([shot(src, true), shot(src + '_n')]), o = { map, normalMap, photo: true, rough: rk, bump: nk * (SOFT[src] || 1) }; const k = SPAN[src] ? (MAT_INFO[n].lm < 0.1 ? 4 : MAT_INFO[n].tile / SPAN[src]) : 1; if (k !== 1) for (const q of ['map', 'normalMap']) { o[q] = o[q].clone(); o[q].repeat.setScalar(k); }
    if (LIKE[n]) { const a = lin(MAT_INFO[n].col), b = lin(MAT_INFO[src].col); o.tint = new THREE.Color().setRGB(...a.map((v, i) => Math.min(4, v / b[i]))); } cache.set(n, o);
  } catch { console.warn('surface photo missing', n); PHOTO.delete(n); delete LIKE[n]; }
}
export const hasSurface = (n) => cache.has(n) || !PAINT[n];
export function seedSurface(name, { c, rg, nm }) {
  const info = MAT_INFO[name], T = (d, srgb) => { const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  const out = { map: T(c, true), roughnessMap: T(rg), ...(info.nrm > 0 ? { normalMap: T(nm) } : {}) }; if (info.metal) out.metalnessMap = out.roughnessMap; cache.set(name, out); return out;
}
export function surfaceTextures(name) { if (cache.has(name)) return cache.get(name); const p = paintSurface(name); return p ? seedSurface(name, p) : {}; }
// painted signs -------------------------------------------------------------------------------------------------
function signStyle(s) {
  if (/COL\.|MANAGEMENT|OFFICE|BARN [ABC]$/.test(s)) return 'brass';
  if (/CLEARANCE|REQUIRED|HANDRAIL|CROSSING|NO RUNNING|IN ONLY/.test(s)) return 'safety';
  if (/SCHOOL|FOALS|101|LGEBRA|EQUESTRY|NURSE|TEAM|SCIENCE/.test(s)) return 'felt';
  if (/FARM|PUMPKIN|TACK|STAFF|LODGE|STALL|PIER|AGRA|OATMEAL/.test(s)) return 'wood';
  if (/DAYS|TICKETS|OFF$|PRICE|\$|OPEN|BUY|REFUND|PROPERTY/.test(s)) return 'marquee';
  if (/FINISH|SALE|TROT|PROM|INGREDIENT|FAMILIES|RENTALS|DYE|POSES|BITCHES|FROWNS/.test(s)) return 'banner';
  if (/BOTTLE|OATS IN|OATS OUT|THROWN|EXIT|4 FT/.test(s)) return 'stencil';
  return 'enamel';
}

const horseProfile = ('M7 62L32 27L30 5L43 18L48 4L54 19Q86 24 95 85L74 68L78 92L39 92Q61 72 59 47L49 62L21 81L9 77Z M32 40L43 34L39 41Z M14 65L20 61L17 68Z');
const shoe = ('M17 93C-40 -23 140 -23 83 93L62 88C103 1 -3 1 38 88Z M15 55h6v7h-6Z M19 70h6v7h-6Z M79 55h6v7h-6Z M75 70h6v7h-6Z');
export function signTexture(json) {
  const [text, fg, bg, font, ratio, border, style] = JSON.parse(json);
  const kind = style || signStyle(text), r = rng(text.length * 77 + text.charCodeAt(0));
  const H = ratio > 6 ? 112 : ratio > 2 ? 192 : 304;
  const c = document.createElement('canvas');
  c.width = Math.min(1024, Math.round(H * ratio)); c.height = H;
  // Layout in physical proportions even on very long fascia boards.
  const x = c.getContext('2d'), W = ratio * 100;
  x.scale(c.width / W, H / 100);
  const rect = (a,b,w,h,color) => { x.fillStyle = color; x.fillRect(a,b,w,h); };
  const disc = (a,b,d,color) => { x.fillStyle = color; x.beginPath(); x.arc(a,b,d,0,7); x.fill(); };
  const frame = (d,size,color,rad=0) => {
    x.beginPath(); x.roundRect(d,d,W-2*d,100-2*d,rad);
    x.strokeStyle = color; x.lineWidth = size; x.stroke();
  };
  const wash = (colors, horizontal=false) => {
    const g = x.createLinearGradient(0,0,horizontal ? W : 0,horizontal ? 0 : 100);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
    rect(0,0,W,100,g);
  };
  const ink = '#191a20', ivory = '#fff2ce';
  let color = fg, face = 'Anton', left = 14, right = W-14, top = 14, bottom = 86;
  const board = kind === 'marquee' || kind === 'felt';
  function icon(path,a,b,size,paint) {
    x.save(); x.translate(a,b); x.scale(size/100,size/100); x.fillStyle = paint; x.fill(new Path2D(path),'evenodd'); x.restore();
  }
  function type(s,a,b,w,h,f,paint,loose=false) {
    x.save();
    x.font = f === 'serif' ? 'bold 90px Georgia,serif' : (f==='Barlow Condensed'?'700 ':'')+'90px "'+f+'",sans-serif';
    const m = x.measureText(s), height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 70;
    x.translate(a+w/2,b+h/2);
    x.scale(Math.min(w/m.width,h/height*1.6),h/height);
    x.translate(-m.width/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
    x.fillStyle = paint;
    if (loose) {
      let p = 0;
      for (const ch of s) {
        x.save(); x.translate(p,r()*4-2); x.rotate((r()-.5)*.065); x.fillText(ch,0,0); x.restore();
        p+=x.measureText(ch).width;
      }
    } else x.fillText(s,0,0);
    x.restore();
  }
  rect(0,0,W,100,bg);
  switch (kind) {
    case 'brass':
      wash(['#855827','#edce81','#bd8a43','#ffe6a1','#99622c'],true);
      frame(4,2,'#6f451e'); frame(7,1,ivory); color='#382619'; face='serif';
      x.shadowColor='#ffefae'; x.shadowOffsetY=2; top=22; bottom=78;
      break;
    case 'wood':
      rect(0,0,W,100,'#873823'); color=ivory; face='Permanent Marker';
      for (let i=0;i<300;i++) rect(r()*W,r()*100,r()*W*.45,r(),i%2?'#220e0833':'#efaa632e');
      for (const y of [32,67]) { rect(0,y,W,1.4,'#2b130c'); rect(0,y+1.5,W,.7,'#da9759'); }
      if (W>320) { icon(shoe,14,16,69,ivory); left=96; }
      top=20; bottom=80;
      break;
    case 'banner':
      for (let i=0;i<W;i+=12) rect(i,0,5,100,'#0000000b');
      for (let i=0;i<6;i++) {
        x.beginPath(); x.moveTo(0,i*18-10); x.quadraticCurveTo(W*.5,i*18+32,W,i*18-10);
        x.strokeStyle='#0000000b'; x.lineWidth=8; x.stroke();
      }
      frame(4,1,'#0006'); face=/FINISH|FROWNS/.test(text)?'Black Ops One':'Barlow Condensed';
      if (/FINISH/.test(text)) {
        for(let i=0;i<5;i++) for(let j=0;j<3;j++) rect(20*j,20*i,20,20,(i+j)%2?ivory:ink);
        left=72;
      }
      break;
    case 'safety':
      rect(0,0,W,100,'#ffce38'); color=ink;
      rect(0,0,W,30,ink); type('CAUTION',W*.25,5,W*.5,20,'Barlow Condensed',ivory);
      for(let a=8;a<W-10;a+=17) if(a<W*.21 || a>W*.76) {
        x.save(); x.translate(a,4); x.transform(1,0,-.35,1,0,0); rect(0,0,9,22,'#ffce38'); x.restore();
      }
      icon(horseProfile,9,34,60,ink); left=76; top=40; bottom=89; frame(1.5,3,ink);
      break;
    case 'felt':
    case 'marquee':
      rect(0,0,W,100,kind==='felt'?'#172840':'#f6e5bb');
      color=kind==='felt'?'#fff7df':'#261b1c'; face='Barlow Condensed';
      for (let y=5;y<99;y+=kind==='felt'?5:22) rect(0,y,W,1,'#0004');
      frame(3,6,kind==='felt'?'#a46b38':'#665d50'); frame(6,1,'#fff9');
      if (kind==='felt' && W>360) {icon(horseProfile,13,12,76,'#f9bb41');left=98;}
      break;
    case 'light':
      rect(0,0,W,100,'#101622'); frame(3,4,'#444149'); frame(8,1,fg);
      color=fg==='#fff4d9'?'#94ffea':fg; face=font;
      x.shadowColor=color; x.shadowBlur=H*.055; top=18; bottom=82;
      break;
    case 'stencil':
      rect(0,0,W,100,'#b9b3a3'); face='Black Ops One'; color='#262423';
      for(let i=0;i<W*3;i++) disc(r()*W,r()*100,r()*1.3,'#33251a22');
      break;
    default:
      rect(0,0,W,100,'#56554b'); x.beginPath(); x.roundRect(1,1,W-2,98,11); x.fillStyle=bg; x.fill();
      frame(6,3,border||fg,8);
      if (W>290 && /HANDS|PONIES|PARK|HORSE|TRAILERS/.test(text)) {
        icon(horseProfile,14,14,72,fg); left=94;
      }
      if (/^(MOGULS|SLALOM|EXPERT-ISH|PARK)$/.test(text)) {
        x.save(); x.translate(48,50); x.rotate(Math.PI/4); rect(-21,-21,42,42,fg); x.restore(); left=90;
      }
      top=18; bottom=82;
  }
  let lines=text.split('\n');
  if (ratio<1.1 && text.split(" ").length===4) lines=text.split(" ");
  if(lines.length===1 && ratio<2.5 && text.includes(' ')) {
    const words=text.split(' ');
    let head=words.shift();
    while(words.length>1 && head.length+words[0].length<text.length*.62) head+=' '+words.shift();
    lines=[head,words.join(' ')];
  }
  const area=bottom-top;
  lines.forEach((s,i)=>{
    const single=lines.length===1, two=lines.length===2;
    const y=single?0:two?(i?.62:0):i/lines.length;
    const h=single?1:two?(i?.36:.51):.85/lines.length;
    type(s,left,top+y*area,right-left,h*area,i?'Barlow Condensed':face,color,board||kind==='wood');
  });
  x.shadowBlur=0; x.shadowOffsetY=0;
  if (kind!=='stencil' && !board) for(const a of [9,W-9]) for(const b of [10,90]){
    disc(a,b+1,3.3,'#20181099'); disc(a,b,2.8,'#d0c6a8');
    if(kind==='banner') disc(a,b,1.9,ink); else rect(a-1.8,b,3.6,.8,'#53483e');
  }
  wash(['#0005','#fff1','#0000','#0001','#0005']);
  for(let i=0;i<W*.8;i++) rect(r()*W,r()*100,1+r()*4,r()*1.2,i%2?'#fff2':'#170e0826');
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=aniso; return t;
}
