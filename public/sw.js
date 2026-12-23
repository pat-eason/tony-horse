// Local copies of the game's files. Each copy is filed under its content hash (from files.json), so a changed file is fetched once and its old copy dropped.
const BASE = new URL('.', location.href).pathname, LIST = BASE + 'files.json', local = (p) => (p.startsWith(BASE) ? '/' + p.slice(BASE.length) : ''); // the game may be hosted under a folder such as /tony-horse/game/
const NAME = 'tony-files', KEEP = /^\/(tex|models|music|sfx|covers|brands|lightmaps|ui)\//; let list = null, at = 0;
const load = async (force) => {
  if (list && !force && Date.now() - at < 6e5) return list; const c = await caches.open(NAME);
  try { const r = await fetch(LIST, { cache: 'no-cache' }); if (r.ok) { if (!/json/.test(r.headers.get('Content-Type') || '')) { at = Date.now(); return list = null; } /* a server without a list: stay out of the way */ await c.put(LIST, r.clone()); list = (await r.json()).files; } } catch {}
  if (!list) list = await c.match(LIST).then((r) => r?.json()).then((j) => j?.files).catch(() => null); at = Date.now(); return list;
};
const BEFORE = BASE.replace(/game\/$/, ''); // until the website got a front page the game lived one folder up. What players saved from there is moved, not fetched again
const tidy = async () => { const L = await load(true); if (!L) return; const c = await caches.open(NAME); for (const q of await c.keys()) { const u = new URL(q.url); if (!u.pathname.startsWith(BASE) && u.pathname.startsWith(BEFORE)) { const p = '/' + u.pathname.slice(BEFORE.length), h = L[p]?.[0], to = `${BASE}${p.slice(1)}?v=${h}`; if (h && u.search === `?v=${h}` && !(await c.match(to))) await c.put(to, await c.match(q)); } if (u.pathname !== LIST && u.search !== `?v=${L[local(u.pathname)]?.[0]}`) await c.delete(q); } };
addEventListener('install', () => skipWaiting()); addEventListener('activate', (e) => e.waitUntil(Promise.all([clients.claim(), tidy()])));
/** sound players ask for slices */
const slice = async (res, range) => { const m = /^bytes=(\d*)-(\d*)$/.exec(range || ''); if (!m) return res; const b = await res.blob(), n = b.size, s = m[1] ? +m[1] : Math.max(0, n - +m[2]), t = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1; if (s > t) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } }); return new Response(b.slice(s, t + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type') || '', 'Content-Range': `bytes ${s}-${t}/${n}`, 'Content-Length': String(t - s + 1), 'Accept-Ranges': 'bytes' } }); };
/** the speed of the line: bytes over the time during which anything at all was coming down */
let bytes = 0, busy = 0, live = 0, since = 0; const begin = () => { if (!live++) since = performance.now(); }, end = (n) => { bytes += n; if (!--live) busy += performance.now() - since; if (bytes > 6e7) { bytes /= 2; busy /= 2; } }; // recent downloads count for more
addEventListener('message', (e) => { if (e.data === 'line') e.ports[0].postMessage({ bytes, ms: busy + (live ? performance.now() - since : 0) }); });
const going = new Map(), pull = (path, key, c) => { if (!going.has(key)) { begin(); let n = 0; going.set(key, fetch(path, { cache: 'no-cache' }).then(async (r) => { if (r.status === 200) { const size = +r.headers.get('Content-Length') || 0; await c.put(key, r.clone()).catch(() => {}); n = size; } return r; }).finally(() => { going.delete(key); end(n); })); } return going.get(key); };
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), range = e.request.headers.get('range'); if (e.request.method !== 'GET' || u.origin !== location.origin || !KEEP.test(local(u.pathname))) return;
  e.respondWith((async () => {
    const L = await load(), p = decodeURIComponent(local(u.pathname)), h = L?.[p]?.[0]; if (!h) return fetch(e.request); const c = await caches.open(NAME), key = `${u.pathname}?v=${h}`, hit = await c.match(key); if (hit) return slice(hit, range);
    if (range && u.searchParams.has('stream')) return fetch(e.request); // a slow or costly line: play it and keep nothing
    if (range) { e.waitUntil(pull(u.pathname, key, c).catch(() => {})); return fetch(e.request); } // start playing now, file the whole thing for next time
    return (await pull(u.pathname, key, c)).clone();
  })().catch(() => fetch(e.request)));
});
