// The live player count. While the game is open in a browser and someone is playing, it checks in with the server every 30 seconds and gets the count back (server/herd.js).
// The desktop app never does: it only hears the count along with the list of online rooms.
import { asset, DESKTOP } from '../core/asset.js';
const EVERY = 30000, IDLE = 300000, id = Array.from({ length: 16 }, () => (Math.random() * 36 | 0).toString(36)).join(''); // a new one every time the game loads, kept nowhere
export const herd = {
  n: 0, on: null,
  set(n) { n = Math.max(0, n | 0); if (n === this.n) return; this.n = n; this.on?.(); },
  get text() { return !this.n ? '' : this.n > 1 ? `${this.n} horses playing right now` : DESKTOP ? '1 horse playing right now' : 'Just you playing right now'; },
  /** `where()` says how many are on this couch and what they are playing; `idle()` is how long ago anyone touched anything */
  start(where, idle) {
    if (DESKTOP || this.going) return; this.going = true; const url = asset('herd');
    const beat = () => { if (document.hidden || idle() > IDLE) return; fetch(url, { method: 'POST', body: JSON.stringify({ id, ...where() }), signal: AbortSignal.timeout?.(10000) }).then((r) => (r.ok ? r.json() : { n: 0 })).then((m) => this.set(m.n)).catch(() => this.set(0)); };
    beat(); setInterval(beat, EVERY); document.addEventListener('visibilitychange', beat); addEventListener('pagehide', () => navigator.sendBeacon?.(url, JSON.stringify({ id, bye: 1 })));
  },
};
