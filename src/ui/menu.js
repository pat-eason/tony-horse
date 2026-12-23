// Menu widgets. A Panel is a header tab, a list of rows, and a hint; it knows nothing about the game.
import { el, esc } from '../core/util.js'; import { audio } from '../core/audio.js';
/** row: { t, sub, go, val: () => string, cyc: (dir) => void, off, hint, head } */
export class Panel {
  constructor({ title, rows, back, cls = '', hint = '', foot, keys }) { this.o = { title, back, hint, keys }; this.rows = rows; this.i = Math.max(0, rows.findIndex((r) => !r.head && !r.off)); this.e = el(`<div class="panel ${cls}" data-menu="${esc(title)}"><div class="p-head"><span>${esc(title)}</span></div><div class="p-list"></div><div class="p-hint"></div>${foot || ''}</div>`); this.list = this.e.querySelector('.p-list'); this.hintE = this.e.querySelector('.p-hint'); this.draw(); }
  setRows(rows, keep = true) { this.rows = rows; this.i = keep ? Math.min(this.i, rows.length - 1) : 0; if (rows[this.i]?.head || rows[this.i]?.off) this.i = Math.max(0, rows.findIndex((r) => !r.head && !r.off)); this.draw(); }
  draw() {
    this.list.innerHTML = ''; this.rows.forEach((r, i) => { const d = el(`<div class="row ${r.head ? 'rhead' : ''} ${r.off ? 'off' : ''} ${r.cls || ''}"><span>${r.html || esc(r.t)}</span>${r.val ? `<em>${r.cyc ? '<i class="ar">◄</i>' : ''}<b></b>${r.cyc ? '<i class="ar r">►</i>' : ''}</em>` : ''}</div>`); if (!r.head) { d.onpointerenter = (e) => { if (e.pointerType === 'mouse' && this.i !== i && !r.off) { this.i = i; audio.ui('move'); this.sel(); } }; d.onclick = (e) => { if (r.off) return; this.i = i; this.sel(); if (r.cyc && !r.go) this.cyc(e.target.classList.contains('ar') && !e.target.classList.contains('r') ? -1 : 1); else this.ok(); }; } r.e = d; this.list.append(d); }); this.sel(true); }
  vals() { for (const r of this.rows) if (r.val) {
    const value = r.val();
    r.e.querySelector('b').innerHTML = value;
    if (this.o.title === 'Options' && /^\d+%$/.test(value))
      r.e.style.setProperty('--level', r.t === 'Brightness' ? (parseInt(value, 10) - 60) + '%' : value);
  } }
  sel(quiet) { this.vals(); this.rows.forEach((r, i) => r.e.classList.toggle('sel', i === this.i)); const r = this.rows[this.i]; this.e.dataset.position = [this.i + 1, this.rows.length].map(n => String(n).padStart(2, '0')).join(' / '); this.hintE.innerHTML = r?.hint || this.o.hint || ''; r?.e.scrollIntoView({ block: 'nearest' }); r?.focus?.(quiet); this.onsel?.(this.i, r); }
  move(d) { const n = this.rows.length; let i = this.i, g = 0; do i = (i + d + n) % n; while ((this.rows[i].head || this.rows[i].off) && ++g < n); if (i !== this.i) { this.i = i; audio.ui('move'); this.sel(); } }
  cyc(d) { const r = this.rows[this.i]; if (!r?.cyc) return; r.cyc(d); audio.ui('move'); this.sel(); }
  ok() { const r = this.rows[this.i]; if (!r || r.off) return; if (r.go) { audio.ui('ok'); r.go(); } else if (r.cyc) this.cyc(1); }
  input(b) { if (b === 'up') this.move(-1); else if (b === 'down') this.move(1); else if (b === 'left') this.cyc(-1); else if (b === 'right') this.cyc(1); else if (b === 'ok') this.ok(); else if (b === 'back') { if (this.o.back) { audio.ui('back'); this.o.back(); } } else this.o.keys?.[b]?.(); }
}
