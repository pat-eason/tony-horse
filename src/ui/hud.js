// Per-player heads-up display, laid out like the PS2-era originals: score + special top left, clock top centre, trick string at the bottom.
import { el, esc, fmt } from '../core/util.js'; import { SPECIALS, ARROWS } from '../data/tricks.js';
export const COLORS = ['#ffb400', '#36b8ff', '#ff4fa0', '#6fdc4f', '#c98bff', '#ff7a3d', '#4dffd2', '#f4f4f4'];
export class Hud {
  constructor(root, i, a, mode) {
    this.a = a; this.mode = mode; this.e = el(`<div class="hud" style="--c:${COLORS[i]}"><div class="h-tl"><div class="h-score">0</div><div class="h-spec"><i></i></div><span class="h-label">SPECIAL</span><div class="h-name">${esc(a?.name || '')}</div></div><div class="h-time"></div><div class="h-letters"></div><div class="h-trick"><div class="h-list"></div><div class="h-pts"></div></div><div class="h-bal"><i></i></div><div class="h-balv"><i></i></div><div class="h-msg"></div><div class="h-say"></div><div class="h-big"></div></div>`); root.append(this.e); const q = (s) => this.e.querySelector(s);
    this.score = q('.h-score'); this.spec = q('.h-spec'); this.specI = q('.h-spec i'); this.time = q('.h-time'); this.trick = q('.h-trick'); this.list = q('.h-list'); this.pts = q('.h-pts'); this.bal = q('.h-bal'); this.balI = q('.h-bal i'); this.balv = q('.h-balv'); this.balvI = q('.h-balv i'); this.msg = q('.h-msg'); this.sayE = q('.h-say'); this.big = q('.h-big'); this.let = q('.h-letters'); this.shown = 0; this.key = ''; this.hold = 0;
  }
  place(x, y, w, h) { this.e.classList.toggle("compact", w < 1 && h < 1); Object.assign(this.e.style, { left: x * 100 + '%', top: y * 100 + '%', width: w * 100 + '%', height: h * 100 + '%', fontSize: `calc(${Math.min(w, h) === 1 ? 1 : w < 1 && h < 1 ? 0.71 : 0.74} * var(--u))` }); }
  setTime(t) { if (t === null) { this.time.textContent = ''; return; } const s = Math.max(0, Math.ceil(t)), k = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; if (this.tk !== k) { this.tk = k; this.time.textContent = k; this.time.classList.toggle('low', s <= 10); } }
  letters(got) { this.let.innerHTML = [...'HORSE'].map((c, i) => `<b class="${got[i] ? 'on' : ''}">${c}</b>`).join(''); }
  notify(t, cls = '') { const n = el(`<div class="note ${cls}">${t}</div>`); this.msg.append(n); while (this.msg.children.length > 3) this.msg.firstChild.remove(); setTimeout(() => n.remove(), 3400); }
  shout(t, cls = '', ms = 1500) { this.big.innerHTML = `<div class="${cls}">${t}</div>`; clearTimeout(this.bt); this.bt = setTimeout(() => { this.big.innerHTML = ''; }, ms); }
  say(t, sec = 2.4) { this.sayE.innerHTML = `<span>“${esc(t)}”</span>`; clearTimeout(this.st); this.st = setTimeout(() => { this.sayE.innerHTML = ''; }, sec * 1000 + 350); }
  banked(r) { this.trick.className = 'h-trick banked'; this.pts.innerHTML = `<b>${fmt(r.score)}</b>`; this.hold = 1.5; this.key = ''; }
  lost(d) { this.trick.className = 'h-trick lost'; this.hold = 1.3; this.key = ''; }
  update(dt) {
    const a = this.a, r = a.rider, c = r.combo, tot = this.total ?? c.total; if (this.shown !== tot) { const d = tot - this.shown; this.shown = Math.abs(d) < 3 ? tot : this.shown + d * Math.min(1, dt * 9); this.score.textContent = fmt(this.shown); } this.specI.style.width = c.special * 100 + '%'; this.spec.classList.toggle('on', c.special >= 1);
    if (c.active) { const items = c.items, k = items.length + ':' + items.map((t) => t.name + t.deg).join(); if (k !== this.key) { this.key = k; this.trick.className = 'h-trick on'; const L = items.slice(-9); this.list.innerHTML = (items.length > 9 ? '… + ' : '') + L.map((t, i) => `<span class="${t.kind === 'gap' ? 'gap' : SPECIALS.some((s) => s.name === t.name) ? 'sp' : ''}${i === L.length - 1 ? ' new' : ''}">${t.deg ? t.deg + ' ' : ''}${esc(t.name)}</span>`).join(' + '); } const p = `${fmt(c.base)} <em>×</em> ${c.mult}`; if (this.pk !== p) { this.pk = p; this.pts.innerHTML = p; } this.hold = 0; } else if (this.hold > 0) { this.hold -= dt; if (this.hold <= 0) { this.trick.className = 'h-trick'; this.list.textContent = ''; this.pts.textContent = ''; this.pk = ''; } }
    const st = a.phase === 'ride' ? r.state : ''; this.bal.classList.toggle('on', st === 'rail' || st === 'lip'); this.balv.classList.toggle('on', st === 'manual'); if (st === 'rail' || st === 'lip') this.balI.style.transform = `rotate(${r.bal.x * 62}deg)`; else if (st === 'manual') this.balvI.style.transform = `rotate(${(r.nose ? 1 : -1) * r.bal.x * 62}deg)`;
  }
  dispose() { this.e.remove(); }
}
export const specialHint = (s, g) => `${s.seq.map((d) => ARROWS[d]).join(' ')} + ${g[s.btn]}`;
