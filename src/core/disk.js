// Keeps the game on the player's own machine. Downloaded files live in Cache Storage (see public/sw.js); horse bodies and textures we grow ourselves live in IndexedDB.
import { asset, DESKTOP } from './asset.js'; import workerURL from './gen.worker.js?worker&url';
const DEV = import.meta.env.DEV;
// ------------------------------------------------------------------ downloaded files
let ready = null, files = null;
/** start the service worker and wait, briefly, until it is the one answering */
export const cacheOn = () => ready ||= (async () => {
  if (DEV) { navigator.serviceWorker?.getRegistrations?.().then((L) => L.forEach((g) => g.unregister())).catch(() => {}); return false; } // same address as `npm start`: its copies must not shadow files being worked on
  if (DESKTOP) return false; // nothing to download
  if (!('serviceWorker' in navigator) || !globalThis.caches) return false; // plain http on a LAN address has neither, and falls back to the browser's own cache
  try { await navigator.serviceWorker.register(asset('sw.js')); const mine = () => new URL(navigator.serviceWorker.controller?.scriptURL || 'x:').pathname === asset('sw.js'); /* not the one from the game's old address */ if (!mine()) await Promise.race([new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', () => mine() && r())), new Promise((r) => setTimeout(r, 2500))]); return mine(); } catch (e) { console.warn('no local cache', e); return false; }
})();
const listing = async () => files ||= await fetch(asset('files.json')).then((r) => r.json()).then((j) => j.files).catch(() => null);
/** fetch everything the test accepts that is not on this machine yet. Resolves when done, or when stop() says so */
export async function keep(want, progress = () => {}, { lanes = 6, stop = () => false } = {}) {
  if (!(await cacheOn())) return progress(1); const F = await listing(); if (!F) return progress(1);
  let have = new Set(); try { have = new Set((await (await caches.open('tony-files')).keys()).map((q) => { const u = new URL(q.url); return u.pathname + u.search; })); } catch {}
  const L = Object.entries(F).filter(([p, [h]]) => want(p) && !have.has(`${asset(p.slice(1))}?v=${h}`)), all = L.reduce((n, [, [, b]]) => n + b, 0) || 1; let got = 0; if (!L.length) return progress(1); progress(0);
  const open = typeof lanes === 'function' ? lanes : () => lanes; // how many at once may change while it runs
  await Promise.all(Array.from({ length: 8 }, async (_, i) => { while (L.length && !stop()) { if (i >= open()) { await new Promise((r) => setTimeout(r, 150)); continue; } const [p, [, b]] = L.shift(); try { await (await fetch(asset(p.slice(1)), { priority: 'low' })).arrayBuffer(); } catch {} got += b; progress(got / all); } }));
}
// ------------------------------------------------------------------ generated things
// The built worker's file name carries a hash of the generator code, so a new recipe never reads an old result. In development nothing is stored.
const VER = DEV ? null : workerURL; let db = null;
const open = () => db ||= new Promise((r) => { try { const q = indexedDB.open('tony-grown', 1); q.onupgradeneeded = () => q.result.createObjectStore('g'); q.onsuccess = () => { const d = q.result; try { const S = d.transaction('g', 'readwrite').objectStore('g'); S.openKeyCursor().onsuccess = (e) => { const c = e.target.result; if (!c) return; if (!String(c.key).startsWith(VER + '|')) S.delete(c.key); c.continue(); }; } catch {} r(d); }; q.onerror = q.onblocked = () => r(null); } catch { r(null); } });
const ask = async (mode, f) => { const d = VER && await open(); if (!d) return null; return new Promise((r) => { try { const q = f(d.transaction('g', mode).objectStore('g')); q.onsuccess = () => r(q.result ?? null); q.onerror = () => r(null); } catch { r(null); } }); };
export const grown = (k) => ask('readonly', (s) => s.get(`${VER}|${k}`));
export const store = (k, v) => ask('readwrite', (s) => s.put(v, `${VER}|${k}`));
