// The loading screen's horse. Tony, filmed side-on in the real game (tools/loader/film.js), rides, flips and now and then whiffs it, beside a percentage and a guess at the time left.
// The film is moved by transforms alone, so it keeps rolling while the page is busy building a stage.
import { el, store, pick } from '../core/util.js'; import { asset } from '../core/asset.js';
const COLS = 12, TILE = 12; // frames across a sheet; one stretch of ground, in em
/** say: [seconds, words]. go: how far the ground has moved, in stretches, at each point of the take; it ends on a whole one so the loop never shows */
export const CLIPS = {
  a: { rows: 8, secs: 3.6, say: [[0.7, 'Double Kickflip'], [1.55, 'Double Kickflip + Manewal'], [2.5, '']], go: [[0, 0], [1, 6]] },
  b: { rows: 6, secs: 2.65, say: [[0.65, '360 Nosebag'], [1.8, '']], go: [[0, 0], [1, 4]] },
  whiff: { rows: 15, secs: 6.87, say: [[0.6, 'Super Horse'], [1.4, () => pick(WHIFFS), 1], [3.5, 'Walk it off'], [5.6, '']], go: [[0, 0], [0.2, 2.2], [0.27, 2.8], [0.34, 3], [0.79, 3], [0.88, 3.4], [1, 4]] },
};
const WHIFFS = ['Whiffed it', 'Nobody saw that', 'Neigh problem', 'Still loading. Still sore', 'That was the wind', 'He meant to do that'];
/** what comes next: tricks, and a whiff every third or fourth go */
export function* running(rnd = Math.random) { let last = '', since = 0; for (;;) { const k = since >= 2 && (since >= 3 || rnd() < 0.5) ? 'whiff' : last === 'a' ? 'b' : last === 'b' ? 'a' : rnd() < 0.5 ? 'a' : 'b'; since = k === 'whiff' ? 0 : since + 1; if (k !== 'whiff') last = k; yield k; } }
/** Time left. Trusts how long this load took last time at first, then more and more how fast this one is going. */
export class Eta {
  constructor(prior, now = 0) { this.prior = prior; this.t0 = this.t = now; this.left = prior; }
  at(p, now) { const gone = now - this.t0, dt = now - this.t; this.t = now; const w = p * p > 0.02 ? Math.min(1, p * 1.4) : 0, total = w ? (gone / p) * w + this.prior * (1 - w) : this.prior, est = Math.max(p >= 1 ? 0 : 0.5, total - gone); this.left += (est - this.left) * Math.min(1, dt * 1.5); return this.left; }
  words(p) { const s = this.left; return p >= 1 ? 'Ready' : s < 2.5 ? 'Nearly there' : s > 90 ? `About ${Math.round(s / 60)} minutes left` : `About ${s > 15 ? Math.round(s / 5) * 5 : Math.ceil(s)} seconds left`; }
}
const film = (k) => { const i = new Image(); i.src = asset(`ui/loader/${k}.webp`); return i.decode().then(() => i, () => null); };
/** key: which load this is, so its length can be remembered. prior: a first guess in seconds */
export function trotter(label, key, prior) {
  const e = el(`<div class="trot"><div class="pic"><div class="far"></div><div class="fr"></div><div class="near"></div><b></b></div><div class="ln"><span></span><em>0%</em></div><i class="tb"><u></u></i><small></small></div>`), q = (s) => e.querySelector(s), [fr, near, far, cap, num, eta, name, fill] = ['.fr', '.near', '.far', '.pic b', 'em', 'small', 'span', 'u'].map(q);
  name.textContent = label; const sec = () => performance.now() / 1000, T = new Eta(store.get('took.' + key) || prior, sec()), t0 = sec(), order = running(); let p = 0, shown = 0, over = false, noted = false, said = '', timers = [];
  const talk = (C) => { timers.forEach(clearTimeout); cap.textContent = ''; timers = C.say.map(([t, w, bad]) => setTimeout(() => { cap.textContent = typeof w === 'function' ? w() : w; cap.className = bad ? 'bad' : ''; }, t * 1000)); };
  const roll = async () => { const reels = { a: film('a'), b: film('b'), whiff: film('whiff') };
    while (!over) { const k = order.next().value, C = CLIPS[k], im = await reels[k]; if (over) return; if (!im) { await new Promise((r) => setTimeout(r, 1000)); continue; }
      const ry = document.createElement('div'); ry.style.height = C.rows * 100 + '%'; ry.append(im); fr.replaceChildren(ry); const ms = C.secs * 1000, many = { duration: ms, iterations: Infinity }, main = ry.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { ...many, easing: `steps(${C.rows})` });
      const all = [main, im.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }], { duration: ms / C.rows, iterations: Infinity, easing: `steps(${COLS})` }), near.animate(C.go.map(([offset, n]) => ({ offset, transform: `translateX(${-n * TILE}em)` })), many), far.animate(C.go.map(([offset, n]) => ({ offset, transform: `translateX(${-n / C.go.at(-1)[1] * 30}em)` })), many)]; talk(C);
      for (;;) { const t = main.currentTime || 0, rest = ms - (t % ms); await new Promise((r) => setTimeout(r, rest)); if (over) break; if (((main.currentTime || 0) % ms) < 140) break; talk(C); } // woke up late because the page was busy? he has started the same trick again: let him finish it
      if (!over) all.forEach((a) => a.cancel()); }
  };
  roll(); const tick = () => { if (over) return; shown += (p - shown) * 0.16; if (p - shown < 0.004) shown = p; const n = Math.floor(shown * 100 + 1e-6) + '%'; if (num.textContent !== n) num.textContent = n; fill.style.transform = `scaleX(${shown})`; if (!said) { T.at(p, sec()); const w = T.words(p); if (eta.textContent !== w) eta.textContent = w; } requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  return { e, bar: (v) => { p = Math.max(p, Math.min(1, v)); if (p >= 1 && !noted) { noted = true; store.set('took.' + key, +(sec() - t0).toFixed(1)); } }, name: (s) => { name.textContent = s; }, say: (s) => { said = eta.textContent = s; }, done: () => { over = true; timers.forEach(clearTimeout); e.remove(); } };
}
