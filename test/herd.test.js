import test from 'node:test'; import assert from 'node:assert/strict'; import http from 'node:http'; import { WebSocketServer, WebSocket } from 'ws'; import { makeHerd } from '../server/herd.js'; import { attachRooms } from '../server/rooms.js';
const A = 'aaaaaaaa1', B = 'bbbbbbbb2';
test('players are counted while they check in, once each, and forgotten when they stop', () => {
  let t = 0; const H = makeHerd({ ttl: 75000, now: () => t }); assert.equal(H.count(), 0);
  H.beat({ id: A }); H.beat({ id: A }); H.beat({ id: B, p: 3, stage: 'farm', mode: 'horse' }); assert.equal(H.count(), 4, 'a couch counts everyone on it'); assert.deepEqual(H.look(), { n: 4, stages: { menus: 1, farm: 3 }, modes: { horse: 3 } });
  t = 50000; H.beat({ id: A, stage: 'mall', mode: 'free' }); t = 80000; assert.equal(H.count(), 1, 'the couch went quiet'); H.beat({ id: A, bye: 1 }); assert.equal(H.count(), 0);
});
test('made-up check-ins cannot grow the list without end or put anything in it', () => {
  const H = makeHerd({ max: 3 }); for (const m of [null, 7, 'x', {}, { id: 5 }, { id: 'short' }, { id: '<script>alert' }, { id: 'a'.repeat(40) }]) assert.equal(H.beat(m), false);
  for (let i = 0; i < 9; i++) H.beat({ id: 'player00' + i, p: 1 }); assert.equal(H.count(), 3); H.beat({ id: 'player000', p: 900, stage: '<b>', mode: '__proto__' }); assert.deepEqual(H.look(), { n: 6, stages: { menus: 6 }, modes: {} });
});
test('over the wire: checking in, looking, bad requests, and desktop players in online rooms', async () => {
  const wss = new WebSocketServer({ noServer: true }), R = attachRooms(wss, { out: () => H.count() }), H = makeHerd({ extra: R.apps }), srv = http.createServer((q, s) => { if (!H.handle(q, s)) s.writeHead(404).end(); });
  srv.on('upgrade', (q, k, h) => wss.handleUpgrade(q, k, h, (w) => wss.emit('connection', w, q))); await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const at = `127.0.0.1:${srv.address().port}`, post = (body) => fetch(`http://${at}/game/herd`, { method: 'POST', body });
  const join = async (origin) => { const ws = new WebSocket(`ws://${at}`, { origin }), next = (f) => new Promise((ok) => ws.on('message', (b) => { const m = JSON.parse(b); if (f(m)) ok(m); })); await new Promise((r) => ws.on('open', r)); const list = next((m) => m.t === 'list'); ws.send('{"t":"list"}'); const n = (await list).n, room = next((m) => m.t === 'room'); ws.send('{"t":"host"}'); await room; return n; };
  try {
    assert.deepEqual(await (await post(JSON.stringify({ id: A }))).json(), { n: 1 }); const r = await fetch(`http://${at}/herd`); assert.equal(r.headers.get('cache-control'), 'no-store'); assert.equal((await r.json()).n, 1);
    assert.equal((await post('nope')).status, 400); assert.equal((await post(JSON.stringify({ id: A, pad: 'x'.repeat(5000) }))).status, 400); assert.equal((await fetch(`http://${at}/herd`, { method: 'DELETE' })).status, 405); assert.equal((await fetch(`http://${at}/herds`)).status, 404);
    assert.equal(await join('game://tony-horse'), 1, 'not in a room yet'); assert.equal(H.count(), 2); await join('https://apps.pateason.dev'); assert.equal(H.count(), 2, 'a browser in a room already checks in');
  } finally { R.close(); for (const c of wss.clients) c.terminate(); srv.closeAllConnections(); srv.close(); }
});
