import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import vm from 'node:vm'; import { listFiles } from '../tools/files.mjs';
const tree = (o) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'tony-')); for (const [p, s] of Object.entries(o)) { fs.mkdirSync(path.dirname(path.join(d, p)), { recursive: true }); fs.writeFileSync(path.join(d, p), s); } return d; };
test('the file list follows the content of each file and nothing else', () => {
  const a = tree({ 'tex/a.jpg': 'one', 'sfx/vo/b.mp3': 'two', 'tex/.DS_Store': 'x', 'index.html': 'y' }), A = listFiles(a), b = tree({ 'tex/a.jpg': 'one!', 'sfx/vo/b.mp3': 'two' }), B = listFiles(b);
  assert.deepEqual(Object.keys(A).sort(), ['/sfx/vo/b.mp3', '/tex/a.jpg']); assert.equal(A['/tex/a.jpg'][1], 3); assert.notEqual(A['/tex/a.jpg'][0], B['/tex/a.jpg'][0]); assert.equal(A['/sfx/vo/b.mp3'][0], B['/sfx/vo/b.mp3'][0]); for (const d of [a, b]) fs.rmSync(d, { recursive: true });
});
/** run the real service worker against a pretend network */
const boot = (net, base = '/') => {
  const on = {}, C = new Map(), log = [], key = (q) => new URL(typeof q === 'string' ? q : q.url, 'http://h').href, cache = { match: async (q) => C.get(key(q))?.clone(), put: async (q, r) => { C.set(key(q), r); }, keys: async () => [...C.keys()].map((url) => ({ url })), delete: async (q) => C.delete(key(q)) };
  const box = { performance, URL, Response, Map, Date, Promise, String, Math, JSON, decodeURIComponent, location: { origin: 'http://h', href: `http://h${base}sw.js` }, caches: { open: async () => cache }, clients: { claim: async () => {} }, skipWaiting() {}, addEventListener: (n, f) => { on[n] = f; }, fetch: async (q) => { const p = new URL(typeof q === 'string' ? q : q.url, 'http://h').pathname; log.push(p); const b = net[p]; return b === undefined ? new Response('', { status: 404 }) : new Response(b, { headers: { 'Content-Length': String(b.length), 'Content-Type': b[0] === '{' ? 'application/json' : 'text/plain' } }); } };
  vm.runInNewContext(fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), box); const get = async (p, range) => { let out; on.fetch({ request: { url: 'http://h' + p, method: 'GET', headers: { get: (n) => (n === 'range' ? range || null : null) } }, respondWith: (r) => { out = r; }, waitUntil: () => {} }); return out && await out; }; const activate = async () => { let w; on.activate({ waitUntil: (q) => { w = q; } }); await w; }; const line = () => new Promise((r) => on.message({ data: 'line', ports: [{ postMessage: r }] })); return { get, activate, log, C, line };
};
test('a file is downloaded once, then served from this machine', async () => {
  const s = boot({ '/files.json': JSON.stringify({ files: { '/tex/a.jpg': ['h1', 5] } }), '/tex/a.jpg': 'hello' }); assert.equal(await (await s.get('/tex/a.jpg')).text(), 'hello'); assert.equal(await (await s.get('/tex/a.jpg')).text(), 'hello'); assert.equal(s.log.filter((p) => p === '/tex/a.jpg').length, 1);
  const r = await s.get('/tex/a.jpg', 'bytes=1-3'); assert.equal(r.status, 206); assert.equal(r.headers.get('content-range'), 'bytes 1-3/5'); assert.equal(await r.text(), 'ell'); assert.equal(await (await s.get('/tex/a.jpg', 'bytes=-2')).text(), 'lo'); assert.equal((await s.get('/tex/a.jpg', 'bytes=9-')).status, 416);
});
test('a changed file replaces its old copy, and pages and rooms are left alone', async () => {
  const net = { '/files.json': JSON.stringify({ files: { '/tex/a.jpg': ['h1', 3] } }), '/tex/a.jpg': 'old' }, s = boot(net); await s.get('/tex/a.jpg'); net['/files.json'] = JSON.stringify({ files: { '/tex/a.jpg': ['h2', 3] } }); net['/tex/a.jpg'] = 'new'; await s.activate();
  assert.ok(![...s.C.keys()].some((k) => k.endsWith('v=h1'))); assert.equal(await (await s.get('/tex/a.jpg')).text(), 'new'); assert.equal(await s.get('/'), undefined); assert.equal(await s.get('/ws'), undefined); assert.equal((await s.get('/tex/unknown.jpg')).status, 404);
});
test('a server that has no file list gets its files served straight through', async () => {
  const s = boot({ '/files.json': '<!doctype html>', '/tex/a.jpg': 'one' }); await s.get('/tex/a.jpg'); await s.get('/tex/a.jpg'); assert.equal(s.log.filter((p) => p === '/tex/a.jpg').length, 2); assert.equal(s.C.size, 0);
});
test('the cache works, and minds its own business, when the game is hosted under a folder', async () => {
  const s = boot({ '/tony-horse/files.json': JSON.stringify({ files: { '/tex/a.jpg': ['h1', 5] } }), '/tony-horse/tex/a.jpg': 'hello' }, '/tony-horse/'); await s.activate(); for (let i = 0; i < 2; i++) assert.equal(await (await s.get('/tony-horse/tex/a.jpg')).text(), 'hello');
  assert.equal(s.log.filter((p) => p === '/tony-horse/tex/a.jpg').length, 1); assert.equal(await s.get('/tex/a.jpg'), undefined); assert.equal(await s.get('/other/tex/a.jpg'), undefined);
});
test('real downloads are timed, copies on this machine are not', async () => {
  const s = boot({ '/files.json': JSON.stringify({ files: { '/tex/a.jpg': ['h1', 5] } }), '/tex/a.jpg': 'hello' }); await s.get('/tex/a.jpg'); await new Promise((r) => setTimeout(r, 5)); const one = await s.line(); assert.equal(one.bytes, 5); assert.ok(one.ms >= 0); await s.get('/tex/a.jpg'); assert.equal((await s.line()).bytes, 5); assert.equal((await s.line()).ms, one.ms);
});
test('a streamed song is played without being filed', async () => {
  const s = boot({ '/files.json': JSON.stringify({ files: { '/music/a.mp3': ['h1', 5] } }), '/music/a.mp3': 'hello' }); await s.get('/music/a.mp3?stream', 'bytes=0-'); await new Promise((r) => setTimeout(r, 5)); assert.ok(![...s.C.keys()].some((k) => k.includes('/music/'))); assert.equal(s.log.filter((p) => p === '/music/a.mp3').length, 1); await s.get('/music/a.mp3'); assert.equal((await s.get('/music/a.mp3?stream', 'bytes=1-2')).status, 206);
});
test('files saved at the game\'s old address move along, unless they have changed since', async () => {
  const s = boot({ '/tony-horse/game/files.json': JSON.stringify({ files: { '/tex/a.jpg': ['h1', 5], '/tex/b.jpg': ['h2', 5] } }), '/tony-horse/game/tex/b.jpg': 'fresh' }, '/tony-horse/game/'); s.C.set('http://h/tony-horse/tex/a.jpg?v=h1', new Response('hello')); s.C.set('http://h/tony-horse/tex/b.jpg?v=old', new Response('stale')); await s.activate();
  assert.equal(await (await s.get('/tony-horse/game/tex/a.jpg')).text(), 'hello'); assert.equal(s.log.filter((p) => p.endsWith('a.jpg')).length, 0); assert.equal(await (await s.get('/tony-horse/game/tex/b.jpg')).text(), 'fresh'); assert.ok(![...s.C.keys()].some((k) => k.includes('/tony-horse/tex/')));
});
