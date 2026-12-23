// The controls, drawn on whatever is in your hands. Shown once on a first run.
import { GLYPHS } from '../core/glyphs.js';
const at = (x, y, h, c = '') => `<div class="ct ${c}" style="left:${(x / 9.6).toFixed(2)}%;top:${(y / 4).toFixed(2)}%">${h}</div>`, lab = (x, y, t, s, r) => at(x, y, `<b>${t}</b>${s ? `<small>${s}</small>` : ''}`, r ? 'lab r' : 'lab');
const svg = (s) => `<svg viewBox="0 0 960 400">${s}</svg>`, wire = (d) => `<path class="w" d="${d}"/>`, well = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" class="well"/>`;
function pad(G, kind) {
  const ps = kind[0] === 'p', S = ps ? [418, 262] : [346, 180], D = ps ? [346, 180] : [418, 262], body = 'M338 112C296 112 274 152 260 226C246 306 248 370 290 374C326 377 346 334 378 316H582C614 334 634 377 670 374C712 370 714 306 700 226C686 152 664 112 622 112C594 112 584 124 562 124H398C376 124 366 112 338 112Z';
  const cross = `<path class="well" d="M${D[0] - 11} ${D[1] - 34}h22v23h23v22h-23v23h-22v-23h-23v-22h23z"/>`;
  return svg(`<path class="shell" d="${body}"/><path class="shine" d="M340 122C306 124 288 160 276 218M620 122C654 124 672 160 684 218"/>${well(...S, 34)}${well(542, 262, 34)}<circle cx="542" cy="262" r="21" class="cap"/>${cross}`
    + wire('M326 44H226') + wire('M322 92H226') + wire(ps ? `M384 262H300V252H226` : 'M312 180H226') + wire(ps ? 'M312 180H226' : 'M384 262H226')
    + wire('M636 44H734') + wire('M640 92H734') + wire('M630 142H734') + wire('M664 180H700V194H734') + wire('M614 230V246H734') + wire('M580 196V298H734') + wire('M480 156V84'))
    + at(346, 44, G.revert2, 'gl') + at(346, 92, G.spinL, 'gl') + at(...S, G.stick, 'gl big') + at(614, 44, G.revert, 'gl') + at(614, 92, G.spinR, 'gl') + at(614, 146, G.grind, 'gl') + at(648, 180, G.grab, 'gl') + at(614, 214, G.ollie, 'gl') + at(580, 180, G.flip, 'gl') + at(480, 170, G.pause, 'gl')
    + lab(220, 44, 'Revert', 'as you land from vert', 1) + lab(220, 92, 'Spin left', '', 1) + lab(220, ps ? 252 : 180, 'Steer', 'up pushes, down brakes', 1) + lab(220, ps ? 180 : 262, 'Steer, the old way', 'just like old times', 1) + lab(480, 70, 'Pause', '', 0).replace('lab', 'lab mid')
    + lab(740, 44, 'Revert', '') + lab(740, 92, 'Spin right', '') + lab(740, 142, 'Grind', 'or lip trick, or wallride') + lab(740, 194, 'Grab', 'hold it for points') + lab(740, 246, 'Ollie', 'hold to crouch, let go to jump') + lab(740, 298, 'Flip', 'the whole horse goes round');
}
function board() {
  const key = (x, y, k, t, hot = 1, w = 92) => at(x, y, `<b>${k}</b><small>${t}</small>`, 'cap' + (hot ? '' : ' dim')).replace('style="', `style="width:${(w / 9.6).toFixed(2)}%;`);
  return at(238, 32, 'Two hooves here', 'zone') + at(712, 32, 'Two hooves there', 'zone')
    + key(140, 98, 'ESC', 'Pause', 0) + key(238, 98, 'W', 'Push') + key(140, 192, 'A', 'Turn') + key(238, 192, 'S', 'Brake') + key(336, 192, 'D', 'Turn') + key(163, 286, 'SHIFT', 'Revert', 1, 138) + key(388, 286, 'SPACE', 'Ollie as well', 0, 276)
    + key(614, 98, 'U', 'Spin left') + key(712, 98, 'I', 'Grind') + key(810, 98, 'O', 'Spin right') + key(614, 192, 'J', 'Flip') + key(712, 192, 'K', 'Ollie') + key(810, 192, 'L', 'Grab') + at(712, 286, '<b>Hold Ollie to crouch.</b><small>Let go to jump.</small>', 'lab mid');
}
export const NAMES = { kb: 'Keyboard', xbox: 'Xbox pad', xbox360: 'Xbox 360 pad', ps3: 'PlayStation 3 pad', ps4: 'PlayStation 4 pad', ps5: 'PlayStation 5 pad', switch: 'Switch pad' };
export function controlsHTML(kind) {
  const G = GLYPHS[kind] || GLYPHS.kb, kb = kind[0] === 'k', dir = kb ? '<kbd class="kc">W A S D</kbd>' : G.stick;
  return `<div class="dia">${kb ? board() : pad(G, kind)}</div><div class="tips3"><div><h3>Pick a trick</h3><p>${dir} + ${G.flip}${G.grab} or ${G.grind}. Eight directions, eight ways to regret it.</p></div><div><h3>Keep it going</h3><p>${G.dir2('U')} ${G.dir2('D')} for a Manewal. Balance on two legs and the combo lives.</p></div><div><h3>Land it</h3><p>Feet down, facing the way you are going. All four, if you can.</p></div></div>`;
}
