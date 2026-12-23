// Worker pool in front of the texture / geometry generators. Results are dropped into the same caches the synchronous paths use,
// so anything that was not warmed up still works, just slower.
import * as THREE from 'three'; import { seedSurface, hasSurface, isPhoto, loadPhoto } from '../world/textures.js'; import { seedHorse, hasHorse } from '../horse/mesh.js'; import { grown, store } from './disk.js';
let pool = null, next = 1; const wait = new Map(), queue = [], busy = new Set(), going = new Map();
const start = () => { if (pool) return; const n = Math.max(2, Math.min(6, (navigator.hardwareConcurrency || 4) - 2)); pool = Array.from({ length: n }, () => { const w = new Worker(new URL('./gen.worker.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data }) => { busy.delete(w); const f = wait.get(data.id); wait.delete(data.id); pump(); f?.(data.out); }; w.onerror = () => { busy.delete(w); const f = wait.get(w.job); wait.delete(w.job); pump(); f?.(null); }; return w; }); };
let most = 9;
/** how many workers may be busy at once: fewer while something is being watched */
export const ease = (n = 9) => { most = n; if (pool) pump(); };
const pump = () => { for (const w of pool) { if (busy.has(w) || !queue.length || busy.size >= most) continue; const j = queue.shift(); busy.add(w); w.job = j.id; w.postMessage(j); } };
const job = (m, a, front) => new Promise((r) => { start(); const id = next++; wait.set(id, r); queue[front ? 'unshift' : 'push']({ id, m, a }); pump(); });
const geo = (p) => { const g = new THREE.BufferGeometry(); for (const [k, a, s] of p.at) g.setAttribute(k, new THREE.BufferAttribute(a, s)); if (p.idx) g.setIndex(new THREE.BufferAttribute(p.idx, 1)); return g; };
const once = (k, f) => { if (!going.has(k)) going.set(k, f().finally(() => going.delete(k))); return going.get(k); };
/** from this machine if it was grown here before, otherwise grow it and file it */
const keepsake = async (k, f) => { const h = await grown(k); if (h) return h; const o = await f(); if (o) { late.push([k, o]); if (late.length === 1) idle(file); } return o; };
const late = [], idle = (f) => (globalThis.requestIdleCallback ? requestIdleCallback(f, { timeout: 20000 }) : setTimeout(f, 200)), file = () => { if (most < 9) return setTimeout(() => idle(file), 1000); const [k, o] = late[0]; store(k, o); late.shift(); if (late.length) idle(file); }; // filing copies megabytes, so one at a time, when nothing is moving
export const warmTex = (n) => (hasSurface(n) ? null : once('t' + n, () => (isPhoto(n) ? loadPhoto(n) : keepsake('t' + n, () => job('tex', n)).then((o) => { if (o) seedSurface(n, o); }))));
export const warmHorse = (shape, front = true) => { const k = hasHorse(shape); return k === true ? null : once(k, () => keepsake('h' + JSON.stringify(shape || 0), () => job('horse', shape, front)).then((o) => { if (o) seedHorse(k, { geometry: geo(o.g), joints: o.joints, shape: o.shape }); })); };
