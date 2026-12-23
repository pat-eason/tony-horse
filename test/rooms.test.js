import test from 'node:test'; import assert from 'node:assert/strict'; import http from 'node:http'; import { WebSocketServer, WebSocket } from 'ws'; import { attachRooms } from '../server/rooms.js';
async function boot(o) { const srv = http.createServer(), wss = new WebSocketServer({ server: srv }), R = attachRooms(wss, o); await new Promise((r) => srv.listen(0, '127.0.0.1', r)); return { R, url: `ws://127.0.0.1:${srv.address().port}`, stop: () => { R.close(); for (const c of wss.clients) c.terminate(); wss.close(); srv.close(); } }; }
async function client(url, name) { const ws = new WebSocket(url), got = [], waits = []; ws.on('message', (b) => { const m = JSON.parse(b); got.push(m); for (const w of [...waits]) if (w.f(m)) { waits.splice(waits.indexOf(w), 1); w.ok(m); } }); await new Promise((r) => ws.on('open', r)); const c = { ws, got, send: (m) => ws.send(JSON.stringify(m)), wait: (f) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timed out waiting: ' + f)), 2000); waits.push({ f, ok: (m) => { clearTimeout(t); ok(m); } }); }), ask: (m, f) => { const p = c.wait(f); c.send(m); return p; } }; c.send({ t: 'hello', name, horse: { id: 'tony', name: 'Tony' } }); return c; }
const room = (n) => (m) => m.t === 'room' && m.players.length === n;
test('host, join by code, play a territory match, and get results', async () => {
  const S = await boot({ countdown: 20, runMs: 500, grace: 50 }); try {
    const a = await client(S.url, 'Ann'), b = await client(S.url, 'Bob'), r = await a.ask({ t: 'host', stage: 'mall', mode: 'territory', open: true }, room(1)); assert.match(r.code, /^[A-Z]{4}$/); assert.equal(r.stage, 'mall');
    const both = a.wait(room(2)), j = await b.ask({ t: 'join', code: r.code.toLowerCase() }, room(2)); assert.deepEqual(j.players.map((p) => p.name), ['Ann', 'Bob']); await both;
    const st = b.wait((m) => m.t === 'start'); a.send({ t: 'start' }); assert.equal((await st).mode, 'territory');
    const snap = a.wait((m) => m.t === 's'); b.send({ t: 's', d: [1, 2, 3.5] }); assert.deepEqual((await snap).d, [1, 2, 3.5]);
    await a.ask({ t: 'tag', k: 3, v: 500 }, (m) => m.t === 'tag' && m.v === 500); b.send({ t: 'tag', k: 3, v: 400 }); const t = await b.ask({ t: 'tag', k: 3, v: 900 }, (m) => m.t === 'tag' && m.v === 900); assert.equal(t.k, 3); assert.ok(!a.got.some((m) => m.t === 'tag' && m.v === 400), 'a lower score must not steal a rail');
    b.send({ t: 'score', v: 700 }); a.send({ t: 'score', v: 300 }); const end = await a.wait((m) => m.t === 'end'); assert.deepEqual(end.scores.map((s) => [s.name, s.score]), [['Bob', 700], ['Ann', 300]]);
  } finally { S.stop(); }
});
test('only the host can start or change the room, and the host role passes on', async () => {
  const S = await boot({ countdown: 10, runMs: 5000 }); try {
    const a = await client(S.url, 'Ann'), b = await client(S.url, 'Bob'), r = await a.ask({ t: 'host', stage: 'farm', mode: 'attack' }, room(1)); await b.ask({ t: 'join', code: r.code }, room(2)); b.send({ t: 'start' }); b.send({ t: 'cfg', stage: 'city' }); await new Promise((k) => setTimeout(k, 80)); assert.ok(!a.got.some((m) => m.t === 'start')); assert.ok(!a.got.some((m) => m.t === 'room' && m.stage === 'city'));
    const p = b.wait(room(1)); a.ws.close(); const after = await p; assert.equal(after.host, after.players[0].id); assert.equal((await b.ask({ t: 'cfg', stage: 'city' }, (m) => m.t === 'room' && m.stage === 'city')).stage, 'city');
  } finally { S.stop(); }
});
test('late joiners get the running match; bad input is ignored; private rooms are unlisted; rooms cap at 8', async () => {
  const S = await boot({ countdown: 10, runMs: 60000 }); try {
    const a = await client(S.url, '<b>Ann</b>'), r = await a.ask({ t: 'host', stage: 'farm', mode: 'attack', open: false }, room(1)); assert.ok(!/[<>]/.test(r.players[0].name)); await a.ask({ t: 'start' }, (m) => m.t === 'start'); a.ws.send('not json'); a.ws.send('null'); a.send({ t: 's', d: ['x'] }); a.send({ t: 'score', v: 'NaN' });
    const L = []; for (let i = 0; i < 7; i++) { const c = await client(S.url, 'P' + i); L.push(c); const s = await c.ask({ t: 'join', code: r.code }, (m) => m.t === 'start'); assert.ok(s.leftMs > 0); }
    const x = await client(S.url, 'Late'); assert.match((await x.ask({ t: 'join', code: r.code }, (m) => m.t === 'err')).m, /full/); assert.match((await x.ask({ t: 'join', code: 'QQQQ' }, (m) => m.t === 'err')).m, /No stable/); assert.equal((await x.ask({ t: 'list' }, (m) => m.t === 'list')).rooms.length, 0); assert.ok(!L[0].got.some((m) => m.t === 's'));
  } finally { S.stop(); }
});
