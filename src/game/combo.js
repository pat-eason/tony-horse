// Scoring, modelled on the classic rules: sum of base points x number of tricks, spins multiply a trick's base,
// repeats go stale, and nothing counts until you roll away.
const STALE = [1, 0.75, 0.5, 0.35, 0.2, 0.1];
export class Combo {
  constructor() { this.total = 0; this.best = 0; this.bestTricks = 0; this.used = {}; this.reset(); this.special = 0; this.banked = []; }
  reset() { this.items = []; this.airStart = 0; this.gaps = new Set(); }
  get active() { return this.items.length > 0; }
  get base() { return Math.round(this.items.reduce((a, t) => a + t.pts * t.spin, 0)); }
  get mult() { return this.items.reduce((a, t) => a + t.mult, 0); }
  get score() { return this.base * this.mult; }
  add(name, pts, { mult = 1, kind = 'trick', signature = false } = {}) {
    const n = this.used[name] || 0, k = kind === 'gap' ? 1 : STALE[Math.min(n, STALE.length - 1)]; if (kind !== 'gap') this.used[name] = n + 1;
    const t = { name, pts: pts * k * (signature ? 1.5 : 1), raw: pts, spin: 1, mult, kind, k, deg: 0 }; this.items.push(t); return t;
  }
  hold(t, pts) { t.pts += pts * t.k; }
  takeoff() { this.airStart = this.items.length; }
  /** award a spin to the tricks done in this air (or as its own trick) */
  spin(deg) {
    if (deg < 180) return; const f = 1 + deg / 360, air = this.items.slice(this.airStart).filter((t) => t.kind === 'trick' || t.kind === 'grab' || t.kind === 'ollie');
    if (air.length) { const t = air.reduce((a, b) => (b.raw > a.raw ? b : a)); t.spin = f; t.deg = deg; } else { const t = this.add(`${deg} Spin`, 100); t.spin = f; }
  }
  bank() { const s = this.score, r = { score: s, base: this.base, mult: this.mult, items: this.items, gaps: this.gaps }; this.total += s; if (s > this.best) { this.best = s; this.bestTricks = this.items.length; } this.special = Math.min(1, this.special + s / 9000 + this.items.length * 0.025); this.reset(); return r; }
  drop() { const s = this.score; this.reset(); this.special = 0; return s; }
  text() { return this.items.map((t) => (t.deg ? `${t.deg} ` : '') + t.name); }
}
