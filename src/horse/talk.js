// Makes a horse talk: text -> syllables -> jaw, lip and head movement, plus a mumbled horse voice. No recorded speech needed.
import { damp } from '../core/util.js';
const OPEN = { a: 1, o: 0.85, e: 0.6, i: 0.42, u: 0.5, y: 0.4 }, WIDE = { a: 0.1, o: -0.5, e: 0.7, i: 0.9, u: -0.8, y: 0.6 };
/** [{t, d, v: vowel or '', open, lip, w: word index}] */
export function syllables(text, rate = 1) {
  const out = []; let t = 0; text.split(/\s+/).forEach((word, w) => {
    const clean = word.toLowerCase().replace(/[^a-z]/g, ''), parts = clean.replace(/e$/, (m, i) => (i > 2 ? '' : m)).match(/[^aeiouy]*[aeiouy]+/g) || [clean || 'm'];
    parts.forEach((p, i) => { const v = p.match(/[aeiouy]/)?.[0] || 'u', shut = /[mbpfvw]/.test(p[0] || ''), d = (0.115 + 0.035 * Math.min(3, p.length) + (i === parts.length - 1 ? 0.03 : 0)) / rate; out.push({ t, d, v, shut, open: OPEN[v] * (0.8 + 0.3 * Math.abs(Math.sin(t * 9 + w))), lip: WIDE[v], w, end: i === parts.length - 1 ? word.slice(-1) : '' }); t += d; });
    t += /[.!?]$/.test(word) ? 0.38 / rate : /[,;:—-]$/.test(word) ? 0.2 / rate : 0.03 / rate;
  }); out.total = t; return out;
}
export class Talker {
  /** voice(syl, pitch) is called at the start of every syllable */
  constructor(horse, voice) { this.h = horse; this.voice = voice; this.s = null; this.m = 0; this.l = 0; this.nod = 0; }
  say(text, { rate = 1, pitch = 1, done } = {}) { this.text = text; this.words = text.split(/\s+/); this.s = syllables(text, rate); this.t = 0; this.i = -1; this.pitch = pitch; this.done = done; this.word = 0; return this.s.total; }
  stop() { this.s = null; }
  get talking() { return !!this.s; }
  /** sing along: level 0..1 from the music analyser */
  sing(level) { this.level = level; }
  update(dt) {
    let m = 0, l = 0; const S = this.s;
    if (S) {
      this.t += dt; while (this.i + 1 < S.length && S[this.i + 1].t <= this.t) { this.i++; const q = S[this.i]; this.word = q.w; const last = q.end === '?' ? 1.25 : q.end === '.' ? 0.86 : 1; this.voice?.(q, this.pitch * last * (1 + 0.09 * Math.sin(this.i * 2.1))); if (q.w % 3 === 0) this.nod = 1; }
      const q = S[this.i]; if (q) { const u = (this.t - q.t) / q.d; if (u < 1) { m = Math.sin(Math.min(1, u * (q.shut ? 1 : 1.1) + (q.shut ? 0 : 0.08)) * Math.PI) ** 0.7 * q.open; l = q.lip * Math.sin(u * Math.PI); } }
      if (this.t > S.total + 0.1) { this.s = null; this.done?.(); }
    } else if (this.level) { m = this.level; l = Math.sin(performance.now() / 170) * 0.5 * this.level; }
    this.m = damp(this.m, m, 26, dt); this.l = damp(this.l, l, 18, dt); this.nod = damp(this.nod, 0, 5, dt); this.h.mouth = this.m; this.h.lipCurl = this.l; this.level = 0;
  }
  /** call while posing, before Horse.update */
  pose() { this.h.rot('head', -0.05 * this.m + 0.09 * this.nod, Math.sin((this.t || 0) * 1.7) * 0.05 * (this.s ? 1 : 0)).rot('neck2', 0.05 * this.nod); }
}
