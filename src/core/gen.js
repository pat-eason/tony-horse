// Worker pool in front of the texture / geometry generators. Results are dropped into the same caches the synchronous paths use,
// so anything that was not warmed up still works, just slower.
import * as THREE from 'three'; import { seedSurface, hasSurface } from '../world/textures.js'; import { seedSculpt, hasSculpt } from '../world/sculpt.js'; import { seedHorse, hasHorse } from '../horse/mesh.js'; import KEYS from '../world/geo-keys.js';
let pool = null, next = 1; const wait = new Map(), queue = [], busy = new Set(), going = new Map();
const start = () => { if (pool) return; const n = Math.max(2, Math.min(6, (navigator.hardwareConcurrency || 4) - 2)); pool = Array.from({ length: n }, () => { const w = new Worker(new URL('./gen.worker.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data }) => { busy.delete(w); const f = wait.get(data.id); wait.delete(data.id); pump(); f?.(data.out); }; w.onerror = () => { busy.delete(w); const f = wait.get(w.job); wait.delete(w.job); pump(); f?.(null); }; return w; }); };
const pump = () => { for (const w of pool) { if (busy.has(w) || !queue.length) continue; const j = queue.shift(); busy.add(w); w.job = j.id; w.postMessage(j); } };
const job = (m, a, front) => new Promise((r) => { start(); const id = next++; wait.set(id, r); queue[front ? 'unshift' : 'push']({ id, m, a }); pump(); });
const geo = (p) => { const g = new THREE.BufferGeometry(); for (const [k, a, s] of p.at) g.setAttribute(k, new THREE.BufferAttribute(a, s)); if (p.idx) g.setIndex(new THREE.BufferAttribute(p.idx, 1)); return g; };
const once = (k, f) => { if (!going.has(k)) going.set(k, f().finally(() => going.delete(k))); return going.get(k); };
export const warmTex = (n) => (hasSurface(n) ? null : once('t' + n, () => job('tex', n).then((o) => { if (o) seedSurface(n, o); })));
export const warmGeo = (k) => (hasSculpt(k) ? null : once('g' + k, () => job('geo', k).then((o) => { if (o) seedSculpt(k, geo(o)); })));
export const warmHorse = (shape, front = true) => { const k = hasHorse(shape); return k === true ? null : once(k, () => job('horse', shape, front).then((o) => { if (o) seedHorse(k, { geometry: geo(o.g), joints: o.joints, shape: o.shape }); })); };
export const stageKeys = (id) => KEYS[id] || [];
