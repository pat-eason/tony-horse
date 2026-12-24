// How many people are playing right now. Each open game checks in every 30 seconds with a number it made up when it loaded; the number is forgotten soon after it stops. Nothing is written down.
import { STAGES } from './rooms.js';
const MODES = ['career', 'single', 'free', 'attack', 'territory', 'horse'];
/** `extra` adds players who do not check in: the desktop app only talks to the server while it is in an online room */
export function makeHerd({ ttl = 75000, max = 5000, extra = () => 0, now = Date.now } = {}) {
  const seen = new Map(); // oldest first
  const sweep = () => { const t = now() - ttl; for (const [id, v] of seen) { if (v.at > t) break; seen.delete(id); } };
  const beat = (m) => {
    if (!m || typeof m !== 'object' || typeof m.id !== 'string' || !/^[a-z0-9]{8,24}$/.test(m.id)) return false; sweep(); const known = seen.delete(m.id); if (m.bye) return true; if (!known && seen.size >= max) return true;
    seen.set(m.id, { at: now(), p: Math.max(1, Math.min(4, m.p | 0)), stage: STAGES.includes(m.stage) ? m.stage : 'menus', mode: MODES.includes(m.mode) ? m.mode : null }); return true;
  };
  const count = () => { sweep(); let n = extra(); for (const v of seen.values()) n += v.p; return n; };
  const look = () => { const n = count(), stages = {}, modes = {}; for (const { p, stage, mode } of seen.values()) { stages[stage] = (stages[stage] || 0) + p; if (mode) modes[mode] = (modes[mode] || 0) + p; } return { n, stages, modes }; };
  /** GET: the count, and where everybody is. POST: a game checking in, which gets the count back. False if the request is for something else. */
  const handle = (req, res) => {
    if (!/^\/(game\/)?herd(\?|$)/.test(req.url)) return false; const say = (code, m) => res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(m));
    if (req.method === 'GET') say(200, look()); else if (req.method !== 'POST') say(405, {}); else {
      let s = ''; req.setEncoding('utf8'); req.on('error', () => {}); req.on('data', (d) => { if (s.length <= 300) s += d; });
      req.on('end', () => { let m = null; if (s.length <= 300) try { m = JSON.parse(s); } catch {} if (beat(m)) say(200, { n: count() }); else say(400, {}); });
    }
    return true;
  };
  return { beat, count, look, handle };
}
