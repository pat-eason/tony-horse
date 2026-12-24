// Keyboard and gamepads (Xbox / PlayStation / generic, via the standard mapping).
// Devices: 'kb' (whole keyboard), 'kb1' / 'kb2' (split halves), 'gp0'..'gp3'.
import { GLYPHS, padKind, KINDS } from './glyphs.js';
const BTN = ['ollie', 'flip', 'grab', 'grind', 'revert', 'spinL', 'spinR'];
const KEYS = {
  kb: { up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], ollie: ['Space', 'KeyK'], flip: ['KeyJ'], grab: ['KeyL'], grind: ['KeyI'], revert: ['ShiftLeft', 'ShiftRight'], spinL: ['KeyU', 'KeyQ'], spinR: ['KeyO', 'KeyE'] },
  kb1: { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], ollie: ['KeyG', 'Space'], flip: ['KeyF'], grab: ['KeyH'], grind: ['KeyT'], revert: ['KeyR'], spinL: ['KeyQ'], spinR: ['KeyE'] },
  kb2: { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], ollie: ['Numpad2', 'Period'], flip: ['Numpad4', 'Comma'], grab: ['Numpad6', 'Slash'], grind: ['Numpad8', 'Semicolon'], revert: ['Numpad0', 'ShiftRight'], spinL: ['Numpad7', 'BracketLeft'], spinR: ['Numpad9', 'BracketRight'] },
};
const GP = { ollie: [0], flip: [2], grab: [1], grind: [3], revert: [6, 7], spinL: [4], spinR: [5] };
/** eight-way direction. was: the last answer, which is made a little hard to leave so a stick resting on a border cannot chatter */
export const dirOf = (x, y, was = 'N') => { const m = Math.hypot(x, y); if (m < (was === 'N' ? 0.5 : 0.36)) return 'N'; const on = (v, c) => v / m > (was.includes(c) ? 0.36 : 0.44); return (on(y, 'U') ? 'U' : on(-y, 'D') ? 'D' : '') + (on(x, 'R') ? 'R' : on(-x, 'L') ? 'L' : ''); };
const DEAD = 0.18, RIM = 0.93, cl = (v) => Math.max(-1, Math.min(1, v));
/** one stick axis: still in the middle, gentle around it, full power just short of the rim, and no jump anywhere */
export const axis = (v) => { const t = Math.min(1, (Math.abs(v) - DEAD) / (RIM - DEAD)); return t <= 0 ? 0 : Math.sign(v) * t * (0.55 + 0.45 * t); };
/** worn sticks do not rest at zero: a small value that has not moved for a second is the new middle */
const centre = (c, v, now) => { if (!(v >= c.lo && v <= c.hi)) { if (Math.max(c.hi, v) - Math.min(c.lo, v) > 0.012) { c.lo = c.hi = v; c.t = now; } else { c.lo = Math.min(c.lo, v); c.hi = Math.max(c.hi, v); } } const m = (c.lo + c.hi) / 2; if (now - c.t > 1000 && Math.abs(m) < 0.25) c.at = m; const d = v - c.at; return d / (1 - Math.sign(d) * c.at); };
const ctr = () => ({ at: 0, lo: 9, hi: -9, t: 0 });
const MENU_KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'ok', Space: 'ok', KeyK: 'ok', Escape: 'back', Backspace: 'back', KeyL: 'back', KeyJ: 'x', KeyI: 'y', KeyU: 'l', KeyO: 'r', KeyQ: 'l', KeyE: 'r' };
export class Input {
  constructor() {
    this.down = new Set(); this.prev = {}; this.last = 'kb'; this.ev = []; this.typing = false; this.rep = {}; this.listeners = []; this.gpPrev = {}; this.vibrate = true;
    addEventListener('keydown', (e) => {
      const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && t.type !== 'range') { if (e.code === 'Escape' || e.code === 'Enter') t.blur(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return; if (/^(Arrow|Space|Tab|Backspace|Slash|Quote)/.test(e.code)) e.preventDefault(); this.last = 'kb'; this.wake();
      const m = MENU_KEYS[e.code]; if (m && (!e.repeat || /up|down|left|right/.test(m))) this.ev.push({ b: m, dev: 'kb', code: e.code }); if (e.code === 'Escape' && !e.repeat) this.ev.push({ b: 'pause', dev: 'kb' }); if (!e.repeat) { this.ev.push({ b: 'key', code: e.code, key: e.key, dev: 'kb' }); } this.down.add(e.code);
    });
    addEventListener('keyup', (e) => this.down.delete(e.code)); addEventListener('blur', () => { this.down.clear(); for (const g of this.gps()) { const p = this.gpPrev['gp' + g.index]; if (p) p.held = g.timestamp; } }); addEventListener('pointerdown', () => { this.wake(); });
    // a pad stays invisible to the page until one of its buttons is pressed; from that moment it owns the prompts
    addEventListener('gamepadconnected', (e) => { this.last = 'gp' + e.gamepad.index; this.on?.('pad', e.gamepad); }); addEventListener('gamepaddisconnected', (e) => { if (this.last === 'gp' + e.gamepad.index) { const g = this.gps()[0]; this.last = g ? 'gp' + g.index : 'kb'; } this.on?.('unpad', e.gamepad); });
  }
  wake() { this.at = performance.now(); for (const f of this.listeners.splice(0)) f(); }
  onWake(f) { this.listeners.push(f); }
  gps() { try { return [...(navigator.getGamepads?.() || [])].filter((g) => g && g.connected && g.buttons.length >= 10); } catch { return []; } }
  /** controller family for prompts: xbox, xbox360, ps3, ps4, ps5, switch, or kb / kb1 / kb2. o.prompts can force one */
  kind(dev) { if (!dev) { if (this.prompts) return KINDS[this.prompts]; dev = this.last; } if (dev[0] !== 'g') return dev; if (this.prompts && KINDS[this.prompts] !== 'kb') return KINDS[this.prompts]; const g = this.gps().find((q) => 'gp' + q.index === dev); return g ? padKind(g.id) : 'xbox'; }
  isKb(dev) { return this.kind(dev)[0] === 'k'; }
  glyph(dev) { return GLYPHS[this.kind(dev)]; }
  /** once per frame, before anything reads input */
  poll(now) {
    if (!this.seen) { const g = this.gps()[0]; if (g) { this.seen = true; if (!this.down.size) this.last = 'gp' + g.index; } }
    for (const g of this.gps()) {
      const id = 'gp' + g.index, p = this.gpPrev[id] || (this.gpPrev[id] = { b: [], d: 'N', t: 0, cx: ctr(), cy: ctr(), cr: ctr(), cz: ctr() }), on = (i) => (g.buttons[i]?.pressed ? 1 : 0), dx = on(15) - on(14), dy = on(12) - on(13);
      // a page that loses focus is left holding the last thing the pad said: let go until it says something new
      if (p.held !== undefined && p.held !== g.timestamp) p.held = undefined; const off = p.held !== undefined, sx = off ? 0 : centre(p.cx, g.axes[0] || 0, now), sy = off ? 0 : -centre(p.cy, g.axes[1] || 0, now), d = off ? 'N' : dx || dy ? dirOf(dx, dy) : dirOf(sx, sy, p.d);
      const names = { 0: 'ok', 1: 'back', 2: 'x', 3: 'y', 4: 'l', 5: 'r', 9: 'pause', 8: 'select' }; g.buttons.forEach((b, i) => { if (b.pressed && !p.b[i]) { this.last = id; this.wake(); if (names[i]) this.ev.push({ b: names[i], dev: id }); } p.b[i] = b.pressed; });
      const m = { U: 'up', D: 'down', L: 'left', R: 'right' }[d]; if (d !== p.d) { p.d = d; p.t = now + 380; if (m) { this.last = id; this.ev.push({ b: m, dev: id }); } } else if (m && now > p.t) { p.t = now + 110; this.ev.push({ b: m, dev: id }); }
      p.r = off ? 0 : axis(centre(p.cr, g.axes[2] || 0, now)); p.z = off ? 0 : axis(centre(p.cz, g.axes[3] || 0, now)); if (Math.abs(p.r) > 0.3 || Math.abs(p.z) > 0.3) this.last = id;
      p.x = off ? 0 : cl(dx || (dy ? 0 : axis(sx))); p.y = off ? 0 : cl(dy || (dx ? 0 : axis(sy)));
    }
  }
  /** drain menu events */
  events() { const e = this.ev; this.ev = []; return e; }
  /** true while the skip/confirm button is held: Cross or A on a pad, X / A / Enter / Space on the keyboard */
  holdOk() { if (['KeyX', 'KeyA', 'Enter', 'Space', 'KeyK'].some((k) => this.down.has(k))) return true; return this.gps().some((g) => g.buttons[0]?.pressed || g.buttons[2]?.pressed); }
  /** right stick, sideways. Q and E stand in for it on the keyboard */
  look() { let v = (this.down.has('KeyE') ? 1 : 0) - (this.down.has('KeyQ') ? 1 : 0); for (const g of this.gps()) v += this.gpPrev['gp' + g.index]?.r || 0; return cl(v); }
  /** right stick, up and down: pull it back to step away. Z and X, or minus and plus, on the keyboard */
  zoom() { const on = (...k) => (k.some((c) => this.down.has(c)) ? 1 : 0); let v = on('KeyZ', 'Minus', 'NumpadSubtract') - on('KeyX', 'Equal', 'NumpadAdd'); for (const g of this.gps()) v += this.gpPrev['gp' + g.index]?.z || 0; return cl(v); }
  pad(dev) {
    const o = { x: 0, y: 0, dir: 'N', pressed: {}, released: {} }, was = this.prev[dev] || {}; for (const b of BTN) o[b] = false;
    if (dev[0] === 'g') { const g = this.gps().find((q) => 'gp' + q.index === dev), p = this.gpPrev[dev]; if (g && p && p.held === undefined) { o.x = p.x || 0; o.y = p.y || 0; o.dir = p.d; for (const b of BTN) o[b] = GP[b].some((i) => g.buttons[i]?.pressed || g.buttons[i]?.value > 0.5); } }
    else { const K = KEYS[dev], on = (k) => K[k].some((c) => this.down.has(c)); o.x = (on('right') ? 1 : 0) - (on('left') ? 1 : 0); o.y = (on('up') ? 1 : 0) - (on('down') ? 1 : 0); for (const b of BTN) o[b] = on(b); o.dir = dirOf(o.x, o.y); }
    // a single player can use any controller at any time
    if (dev === 'kb' && this.solo) for (const g of this.gps()) { const q = this.pad('gp' + g.index); if (q.dir !== 'N' || Math.abs(q.x) + Math.abs(q.y) > 0.02) { o.x = q.x; o.y = q.y; o.dir = q.dir; } for (const b of BTN) o[b] ||= q[b]; }
    for (const b of BTN) { o.pressed[b] = o[b] && !was[b]; o.released[b] = !o[b] && !!was[b]; } this.prev[dev] = Object.fromEntries(BTN.map((b) => [b, o[b]])); return o;
  }
  rumble(dev, strong, weak, ms) { if (!this.vibrate) return; const L = dev === 'kb' && this.solo ? this.gps().filter((g) => 'gp' + g.index === this.last) : this.gps().filter((g) => 'gp' + g.index === dev); for (const g of L) try { g.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); } catch { /* unsupported */ } }
  devices(split) { const g = this.gps().map((q) => 'gp' + q.index); return split ? [...g, 'kb1', 'kb2'] : ['kb', ...g]; }
}
export const emptyPad = () => ({ x: 0, y: 0, dir: 'N', pressed: {}, released: {} });
