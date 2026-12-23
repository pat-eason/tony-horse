// Thin WebSocket client for the room server. Every handler gets the raw message.
import { asset, DESKTOP } from '../core/asset.js';
/** the rooms live next to the website; the desktop app has no server of its own and joins the same ones */
const ROOMS = () => DESKTOP ? 'wss://apps.pateason.dev/tony-horse/game/ws' : `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}${asset('ws')}`;
export class Net {
  constructor() { this.subs = new Set(); this.room = null; this.id = 0; this.ready = null; }
  connect() { if (this.ws && this.ws.readyState < 2) return this.ready; const ws = this.ws = new WebSocket(ROOMS()); this.ready = new Promise((ok, no) => { ws.onopen = () => ok(); ws.onerror = () => no(new Error('offline')); }); this.ready.catch(() => {}); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.t === 'you') this.id = m.id; if (m.t === 'room') this.room = m; for (const f of [...this.subs]) f(m); }; ws.onclose = () => { this.room = null; for (const f of [...this.subs]) f({ t: 'closed' }); }; return this.ready; }
  send(m) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  sub(f) { this.subs.add(f); return () => this.subs.delete(f); }
  get host() { return this.room?.host === this.id; }
  slot(id) { const i = this.room?.players.findIndex((p) => p.id === id) ?? 0; return Math.max(0, i) % 8; }
  leave() { this.send({ t: 'leave' }); this.room = null; }
}
