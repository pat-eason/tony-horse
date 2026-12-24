import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { WebSocketServer, WebSocket } from 'ws'; import { newer, buildOf, VERSION, update } from '../src/core/update.js'; import { makeLatest } from '../server/latest.js'; import { attachRooms } from '../server/rooms.js';
const wait = (n = 5) => new Promise((r) => setTimeout(r, n));
test('later versions are told from earlier ones, and nonsense from both', () => {
  for (const [a, b] of [['1.1.0', '1.0.0'], ['1.0.10', '1.0.9'], ['2.0.0', '1.9.9'], ['v1.2.0', '1.1.9']]) { assert.ok(newer(a, b), `${a} > ${b}`); assert.ok(!newer(b, a), `${b} < ${a}`); }
  for (const v of [VERSION, '', null, undefined, 'soon', '9.9', '<b>9.9.9</b>']) assert.ok(!newer(v, VERSION), String(v)); assert.equal(VERSION, JSON.parse(fs.readFileSync('package.json', 'utf8')).version);
});
test('a page knows its own build from its main script, at any address', () => { assert.equal(buildOf('<script type="module" crossorigin src="/tony-horse/game/assets/index-Ab_3-x.js"></script>'), 'index-Ab_3-x'); assert.equal(buildOf('http://localhost:5199/game/assets/index-Q1.js'), 'index-Q1'); assert.equal(buildOf('/src/main.js'), ''); });
test('the same news is only told once', () => { let n = 0; update.on = () => n++; update.offer('9.0.0', 'b1'); update.offer('9.0.0', 'b1'); assert.equal(n, 1); update.offer('9.0.0', 'b2'); assert.equal(n, 2); update.on = null; update.next = null; });
test('the newest download is looked up at most once an hour, and a bad answer changes nothing', async () => {
  let t = 0, n = 0, say = { ok: true, json: async () => ({ tag_name: 'v1.2.3' }) }; const L = makeLatest({ ask: async () => { n++; if (say === 'down') throw new Error('down'); return say; }, now: () => t });
  assert.equal(L(), ''); await wait(); assert.equal(L(), '1.2.3'); assert.equal(n, 1); t = 3600000; say = 'down'; L(); await wait(); assert.equal(L(), '1.2.3'); assert.equal(n, 2); t *= 2; say = { ok: true, json: async () => ({ tag_name: 'nightly<script>' }) }; L(); await wait(); assert.equal(L(), '1.2.3');
});
test('only desktop players are told about downloads', async () => {
  const wss = new WebSocketServer({ port: 0, host: '127.0.0.1' }), R = attachRooms(wss, { latest: () => '1.2.3' }); await new Promise((r) => wss.on('listening', r));
  const ask = (origin) => new Promise((ok, no) => { const w = new WebSocket(`ws://127.0.0.1:${wss.address().port}`, { origin }); w.on('error', no); w.on('open', () => w.send('{"t":"list"}')); w.on('message', (b) => { w.close(); ok(JSON.parse(b)); }); });
  try { assert.equal((await ask('game://tony-horse')).app, '1.2.3'); assert.ok(!('app' in await ask('https://apps.pateason.dev'))); } finally { R.close(); for (const c of wss.clients) c.terminate(); wss.close(); }
});
test('the front page names the version its download buttons give you', () => { const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), page = read('site/index.html'); assert.equal(/>Version ([\d.]+)</.exec(page)?.[1], JSON.parse(read('package.json')).version); assert.equal((page.match(/releases\/latest\/download\/Tony-Horse-/g) || []).length, 4); });
