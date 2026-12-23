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
const dirOf = (x, y) => { const h = x > 0.42 ? 'R' : x < -0.42 ? 'L' : '', v = y > 0.42 ? 'U' : y < -0.42 ? 'D' : ''; return (v + h) || 'N'; };
const MENU_KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'ok', Space: 'ok', KeyK: 'ok', Escape: 'back', Backspace: 'back', KeyL: 'back', KeyJ: 'x', KeyI: 'y', KeyU: 'l', KeyO: 'r', KeyQ: 'l', KeyE: 'r' };
export class Input {
  constructor() {
    this.down = new Set(); this.prev = {}; this.last = 'kb'; this.ev = []; this.typing = false; this.rep = {}; this.listeners = []; this.gpPrev = {}; this.vibrate = true;
    addEventListener('keydown', (e) => {
      const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && t.type !== 'range') { if (e.code === 'Escape' || e.code === 'Enter') t.blur(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return; if (/^(Arrow|Space|Tab|Backspace|Slash|Quote)/.test(e.code)) e.preventDefault(); this.last = 'kb'; this.wake();
      const m = MENU_KEYS[e.code]; if (m && (!e.repeat || /up|down|left|right/.test(m))) this.ev.push({ b: m, dev: 'kb', code: e.code }); if (e.code === 'Escape' && !e.repeat) this.ev.push({ b: 'pause', dev: 'kb' }); if (!e.repeat) { this.ev.push({ b: 'key', code: e.code, key: e.key, dev: 'kb' }); } this.down.add(e.code);
    });
    addEventListener('keyup', (e) => this.down.delete(e.code)); addEventListener('blur', () => this.down.clear()); addEventListener('pointerdown', () => { this.wake(); });
    // a pad stays invisible to the page until one of its buttons is pressed; from that moment it owns the prompts
    addEventListener('gamepadconnected', (e) => { this.last = 'gp' + e.gamepad.index; this.on?.('pad', e.gamepad); }); addEventListener('gamepaddisconnected', (e) => { if (this.last === 'gp' + e.gamepad.index) { const g = this.gps()[0]; this.last = g ? 'gp' + g.index : 'kb'; } this.on?.('unpad', e.gamepad); });
  }
  wake() { for (const f of this.listeners.splice(0)) f(); }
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
      const id = 'gp' + g.index, p = this.gpPrev[id] || (this.gpPrev[id] = { b: [], d: 'N', t: 0 }), dead = (v) => (Math.abs(v) < 0.22 ? 0 : v), x = dead(g.axes[0] || 0) + (g.buttons[15]?.pressed ? 1 : 0) - (g.buttons[14]?.pressed ? 1 : 0), y = -dead(g.axes[1] || 0) + (g.buttons[12]?.pressed ? 1 : 0) - (g.buttons[13]?.pressed ? 1 : 0), d = dirOf(x, y);
      const names = { 0: 'ok', 1: 'back', 2: 'x', 3: 'y', 4: 'l', 5: 'r', 9: 'pause', 8: 'select' }; g.buttons.forEach((b, i) => { if (b.pressed && !p.b[i]) { this.last = id; this.wake(); if (names[i]) this.ev.push({ b: names[i], dev: id }); } p.b[i] = b.pressed; });
      const m = { U: 'up', D: 'down', L: 'left', R: 'right' }[d]; if (d !== p.d) { p.d = d; p.t = now + 380; if (m) { this.last = id; this.ev.push({ b: m, dev: id }); } } else if (m && now > p.t) { p.t = now + 110; this.ev.push({ b: m, dev: id }); }
      p.x = Math.max(-1, Math.min(1, x)); p.y = Math.max(-1, Math.min(1, y));
    }
  }
  /** drain menu events */
  events() { const e = this.ev; this.ev = []; return e; }
  /** true while the skip/confirm button is held: Cross or A on a pad, X / A / Enter / Space on the keyboard */
  holdOk() { if (['KeyX', 'KeyA', 'Enter', 'Space', 'KeyK'].some((k) => this.down.has(k))) return true; return this.gps().some((g) => g.buttons[0]?.pressed || g.buttons[2]?.pressed); }
  pad(dev) {
    const o = { x: 0, y: 0, dir: 'N', pressed: {}, released: {} }, was = this.prev[dev] || {}; for (const b of BTN) o[b] = false;
    if (dev[0] === 'g') { const g = this.gps().find((q) => 'gp' + q.index === dev), p = this.gpPrev[dev]; if (g && p) { o.x = p.x || 0; o.y = p.y || 0; for (const b of BTN) o[b] = GP[b].some((i) => g.buttons[i]?.pressed || g.buttons[i]?.value > 0.5); } }
    else { const K = KEYS[dev], on = (k) => K[k].some((c) => this.down.has(c)); o.x = (on('right') ? 1 : 0) - (on('left') ? 1 : 0); o.y = (on('up') ? 1 : 0) - (on('down') ? 1 : 0); for (const b of BTN) o[b] = on(b); }
    // a single player can use any controller at any time
    if (dev === 'kb' && this.solo) for (const g of this.gps()) { const q = this.pad('gp' + g.index); if (Math.abs(q.x) + Math.abs(q.y) > 0.1) { o.x = q.x; o.y = q.y; } for (const b of BTN) o[b] ||= q[b]; }
    o.dir = dirOf(o.x, o.y); for (const b of BTN) { o.pressed[b] = o[b] && !was[b]; o.released[b] = !o[b] && !!was[b]; } this.prev[dev] = Object.fromEntries(BTN.map((b) => [b, o[b]])); return o;
  }
  rumble(dev, strong, weak, ms) { if (!this.vibrate) return; const L = dev === 'kb' && this.solo ? this.gps().filter((g) => 'gp' + g.index === this.last) : this.gps().filter((g) => 'gp' + g.index === dev); for (const g of L) try { g.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); } catch { /* unsupported */ } }
  devices(split) { const g = this.gps().map((q) => 'gp' + q.index); return split ? [...g, 'kb1', 'kb2'] : ['kb', ...g]; }
}
export const emptyPad = () => ({ x: 0, y: 0, dir: 'N', pressed: {}, released: {} });
