// Which version this is, and whether there is a newer one. In a browser the page compares itself with version.json (written by tools/files.mjs after each build) and a reload brings the new one in.
// The desktop app asks the website for the same file once, when it opens (desktop/main.js), and hears about later downloads from the server while the player is in Stable Connection. It remembers, so it can still say so without a connection.
import pkg from '../../package.json' with { type: 'json' };
import { asset, DESKTOP } from './asset.js'; import { store } from './util.js';
export const VERSION = pkg.version;
const num = (v) => (/^v?(\d+)\.(\d+)\.(\d+)$/.exec(v || '') || []).slice(1).map(Number);
/** is version a later than version b? Anything that is not a version is not */
export const newer = (a, b) => { const x = num(a), y = num(b); if (!x.length || !y.length) return false; const i = x.findIndex((n, k) => n !== y[k]); return i >= 0 && x[i] > y[i]; };
/** what is new in the versions after `than`: the newest two, which is what the card has room for. It came over the network, so anything odd is dropped */
export const since = (news, than) => (Array.isArray(news) ? news : []).filter((n) => newer(n?.v, than) && Array.isArray(n.lines)).slice(0, 2).map((n) => ({ v: n.v, lines: n.lines.filter((l) => typeof l === 'string' && l).slice(0, 5).map((l) => l.slice(0, 120)) }));
/** the name of the page's main script, which has a new one whenever any of the code changes */
export const buildOf = (html) => /\/assets\/([\w.-]+)\.js/.exec(html)?.[1] || '';
const EVERY = 600000, here = () => buildOf([...document.querySelectorAll('script[type=module][src]')].map((s) => s.src).join(' ')), tab = { get: () => { try { return sessionStorage.getItem('tony-took'); } catch { return null; } }, set: (v) => { try { sessionStorage.setItem('tony-took', v); } catch {} } };
export const update = {
  /** { version, build, news } once there is something newer */
  next: null, on: null, at: -EVERY,
  /** false when a reload has already been tried and brought back the same old page: asking again would go round in circles */
  offer(v, build = '', news = []) { if (this.next?.version === v && this.next.build === build) return; if (build && tab.get() === build) return; this.next = { version: v, build, news: since(news, VERSION) }; this.on?.(); },
  heard(v) { if (!DESKTOP || !newer(v, this.next?.version || VERSION)) return; store.set('newest', v); this.ask(); },
  /** the desktop app's way of looking */
  async ask() { const m = await Promise.resolve(globalThis.desktop?.news?.()).catch(() => null), was = store.get('newest'); if (newer(m?.version, VERSION) && !newer(was, m.version)) { store.set('newest', m.version); this.offer(m.version, '', m.news); } else if (newer(was, VERSION)) this.offer(was, '', m?.news); },
  async look(force) {
    if (DESKTOP) return this.ask(); const now = performance.now(), mine = here(); if (!mine || (!force && now - this.at < EVERY)) return; this.at = now; // no built script: this is the dev server
    try { const r = await fetch(asset('version.json'), { cache: 'no-cache', signal: AbortSignal.timeout?.(10000) }); if (!r.ok) return; const m = await r.json(); if (m?.build && m.build !== mine) this.offer(String(m.version), m.build, m.news); } catch {}
  },
  start() { if (this.going) return; this.going = true; this.look(); if (DESKTOP) return; setInterval(() => document.hidden || this.look(), EVERY); document.addEventListener('visibilitychange', () => document.hidden || this.look()); },
  take() { if (DESKTOP) globalThis.desktop?.site?.(); else { tab.set(this.next.build); location.reload(); } },
};
