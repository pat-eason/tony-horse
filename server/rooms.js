// Room relay. Each client simulates its own horse; the server owns membership, match start, and the match clock.
const CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ', MAX = 8, MODES = ['attack', 'territory', 'free'];
export const STAGES = ['farm', 'school', 'city', 'beach', 'mall', 'track', 'ski', 'factory'];
const clean = (s, n) => String(s ?? '').replace(/[^\p{L}\p{N} .,'!?&:-]/gu, '').slice(0, n);
export function attachRooms(wss, { countdown = 4000, runMs = 120000, grace = 6000, out = () => 0, latest = () => '' } = {}) {
  const rooms = new Map(); let nextId = 1;
  const send = (w, m) => { if (w.readyState === 1) w.send(JSON.stringify(m)); };
  const cast = (r, m, ex) => { const s = JSON.stringify(m); for (const p of r.players.values()) if (p.ws !== ex && p.ws.readyState === 1 && !(m.t === 's' && p.ws.bufferedAmount > 65536)) p.ws.send(s); };
  const info = (r) => ({ t: 'room', code: r.code, host: r.host, stage: r.stage, mode: r.mode, playing: r.playing, open: r.open, players: [...r.players.values()].map((p) => ({ id: p.id, name: p.name, horse: p.horse, score: p.score })) });
  const list = () => [...rooms.values()].filter((r) => r.open && r.players.size < MAX).slice(0, 30).map((r) => ({ code: r.code, stage: r.stage, mode: r.mode, n: r.players.size, host: r.players.get(r.host)?.name, playing: r.playing }));
  const finish = (r) => { clearTimeout(r.timer); if (!r.playing) return; r.playing = false; cast(r, { t: 'end', scores: [...r.players.values()].map((p) => ({ id: p.id, name: p.name, score: p.score })).sort((a, b) => b.score - a.score) }); cast(r, info(r)); };
  wss.on('connection', (ws, req) => {
    const me = { id: nextId++, ws, app: /^game:/.test(req?.headers.origin || ''), name: 'Horse', horse: null, score: 0, n: 0, win: Date.now() }; let room = null; ws.alive = true; if (me.app) latest();
    const leave = () => { if (!room) return; const r = room; room = null; r.players.delete(me.id); if (!r.players.size) { clearTimeout(r.timer); rooms.delete(r.code); return; } if (r.host === me.id) r.host = r.players.keys().next().value; cast(r, { t: 'left', id: me.id }); cast(r, info(r)); };
    const enter = (r) => { room = r; me.score = 0; r.players.set(me.id, me); send(ws, { t: 'you', id: me.id }); cast(r, info(r)); if (r.playing) send(ws, { t: 'start', stage: r.stage, mode: r.mode, inMs: 0, leftMs: r.mode === 'free' ? null : r.endAt - Date.now(), tags: r.tags }); };
    ws.on('pong', () => { ws.alive = true; }); ws.on('error', () => {}); ws.on('close', leave);
    ws.on('message', (buf) => {
      const now = Date.now(); if (now - me.win > 1000) { me.win = now; me.n = 0; } if (++me.n > 90) { if (me.n > 400) ws.close(1008, 'rate'); return; }
      let m; try { m = JSON.parse(buf); } catch { return; } if (!m || typeof m !== 'object') return;
      switch (m.t) {
        case 'hello': me.name = clean(m.name, 16) || 'Horse'; me.horse = m.horse && JSON.stringify(m.horse).length < 3000 ? m.horse : null; if (room) cast(room, info(room)); break;
        case 'list': send(ws, { t: 'list', rooms: list(), n: out(), ...(me.app && latest() ? { app: latest() } : {}) }); break;
        case 'host': { leave(); if (rooms.size > 500) return send(ws, { t: 'err', m: 'Server is full.' }); let c; do c = Array.from({ length: 4 }, () => CODE[Math.random() * CODE.length | 0]).join(''); while (rooms.has(c)); const r = { code: c, host: me.id, players: new Map(), stage: STAGES.includes(m.stage) ? m.stage : 'farm', mode: MODES.includes(m.mode) ? m.mode : 'attack', open: !!m.open, playing: false, tags: {} }; rooms.set(c, r); enter(r); break; }
        case 'join': { const r = rooms.get(clean(m.code, 4).toUpperCase()); if (!r) return send(ws, { t: 'err', m: 'No stable with that code.' }); if (r.players.size >= MAX) return send(ws, { t: 'err', m: 'That stable is full.' }); if (r === room) return; leave(); enter(r); break; }
        case 'leave': leave(); break;
        case 'cfg': if (room?.host === me.id && !room.playing) { if (STAGES.includes(m.stage)) room.stage = m.stage; if (MODES.includes(m.mode)) room.mode = m.mode; cast(room, info(room)); } break;
        case 'start': if (room?.host === me.id && !room.playing) { const r = room; r.playing = true; r.tags = {}; for (const p of r.players.values()) p.score = 0; r.endAt = now + countdown + runMs; cast(r, { t: 'start', stage: r.stage, mode: r.mode, inMs: countdown, leftMs: r.mode === 'free' ? null : runMs + countdown }); if (r.mode !== 'free') r.timer = setTimeout(() => finish(r), countdown + runMs + grace); } break;
        case 'stop': if (room?.host === me.id) finish(room); break;
        case 's': if (room?.playing && Array.isArray(m.d) && m.d.length <= 64 && m.d.every((v) => typeof v === 'number' && Number.isFinite(v))) cast(room, { t: 's', id: me.id, d: m.d }, ws); break;
        case 'score': if (room?.playing && Number.isFinite(m.v)) { me.score = Math.max(0, Math.min(1e9, Math.round(m.v))); cast(room, { t: 'score', id: me.id, v: me.score }); } break;
        case 'tag': if (room?.playing && room.mode === 'territory' && Number.isInteger(m.k) && m.k >= 0 && m.k < 400 && Number.isFinite(m.v)) { const cur = room.tags[m.k]; if (!cur || cur.v < m.v) { room.tags[m.k] = { id: me.id, v: Math.round(m.v) }; cast(room, { t: 'tag', k: m.k, id: me.id, v: Math.round(m.v) }); } } break;
        case 'smash': if (room?.playing && Number.isInteger(m.k)) cast(room, { t: 'smash', k: m.k, id: me.id }, ws); break;
        case 'chat': if (room) { const s = clean(m.m, 80); if (s) cast(room, { t: 'chat', id: me.id, name: me.name, m: s }); } break;
      }
    });
  });
  const hb = setInterval(() => { for (const w of wss.clients) { if (!w.alive) { w.terminate(); continue; } w.alive = false; w.ping(); } }, 15000); hb.unref?.();
  /** players on the desktop app, which has no other way of being counted */
  const apps = () => { let n = 0; for (const r of rooms.values()) for (const p of r.players.values()) if (p.app) n++; return n; };
  return { rooms, apps, close: () => clearInterval(hb) };
}
