// Turns a scripted stick/button state into the same pad object a controller produces.
import { emptyPad } from '../core/input.js';
const B = ['ollie', 'flip', 'grab', 'grind', 'revert', 'spinL', 'spinR'];
const dir = (x, y) => ((y > 0.4 ? 'U' : y < -0.4 ? 'D' : '') + (x > 0.4 ? 'R' : x < -0.4 ? 'L' : '')) || 'N';
export class ScriptPad {
  constructor() { this.was = {}; }
  next(cur = {}) { const o = { ...emptyPad(), x: cur.x || 0, y: cur.y || 0 }, w = this.was; o.dir = dir(o.x, o.y); for (const b of B) { o[b] = !!cur[b]; o.pressed[b] = o[b] && !w[b]; o.released[b] = !o[b] && !!w[b]; } this.was = Object.fromEntries(B.map((b) => [b, o[b]])); return o; }
}
