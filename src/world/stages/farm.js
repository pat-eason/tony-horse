// Hay Fever Farm. References: gambrel barns with staved silos and split-rail fences, and the open, line-everywhere layout of
// classic outdoor stages: one dominant building you ride through, over and along, with transition on every edge.
import { clutter } from './clutter.js'; import { PI, fence, gable, ledge, tree, bounds, pyramid, letters, glue } from './kit.js'; import { dressFarm, yardFarm } from './dress-farm.js';
import { place } from '../modelinfo.js';
const WHITE = [1, 1, 1], RED = [1, 1, 1];
function build(B) {
  // ---- ground
  const g = 'grass', d = 'dirt';
  B.floor(-66, -66, 66, -46, 0, g).floor(-66, -46, -48, 66, 0, g).floor(30, -46, 66, 4, 0, g).floor(30, 4, 38, 66, 0, g).floor(64, 4, 66, 66, 0, g).floor(38, 52, 64, 66, 0, g).floor(38, 4, 64, 52, 0, 'soil');
  B.floor(-48, -46, 30, 20, 0, d).floor(-48, 20, 30, 24, 0, g).floor(-48, 24, -46, 40, 0, g).floor(14, 24, 30, 40, 0, g).floor(-48, 40, 30, 66, 0, g);
  B.item('tufts', 0, 0, 0, 0, { w: 128, d: 128, n: 1500, avoid: [[-48, -46, 30, 20], [-47, 23, 15, 41], [38, 4, 64, 52], [-42, 44, 26, 62]] });
  // ---- irrigation ditch: a concrete half-pipe
  const q = { mat: 'concrete', side: 'concrete', deck: 0, guard: false, coping: true }, Lq = 3.33;
  B.floor(-46, 24 + Lq, 14, 40 - Lq, -3, 'concrete', { tint: [0.86, 0.84, 0.8] });
  B.quarter(-16, -3, 40 - Lq, 60, 3, 0, { ...q, name: 'Ditch Lip' }); B.quarter(-16, -3, 24 + Lq, 60, 3, PI, { ...q, name: 'Ditch Lip' });
  B.quarter(14 - Lq, -3, 32, 9.34, 3, PI / 2, { ...q }); B.quarter(-46 + Lq, -3, 32, 9.34, 3, -PI / 2, { ...q });
  for (const [z0, z1] of [[24, 24 + Lq], [40 - Lq, 40]]) { B.quad([-46, -3, z1], [-46, -3, z0], [-46, 0, z0], [-46, 0, z1], 'concrete'); B.quad([14, -3, z0], [14, -3, z1], [14, 0, z1], [14, 0, z0], 'concrete'); } // close the corners
  B.cyl(14 - Lq + 1.6, -2.2, 32, 1.1, 0.1, 'darksteel', { cap: true }); B.ramp(-8, 0, 20.4, 5, 1.25, 3.4, 0, 'planks', { side: 'greywood' });
  B.box(-28, -0.02, 32, 2.6, 0.24, 17.4, 'planks', { grind: 'z', gname: 'Troll Bridge', bottom: true }); fence(B, [[-29.2, 24.2], [-29.2, 39.8]], { y: 0.2, h: 0.9, name: 'Troll Bridge' });
  // ---- the barn: ride through, over, and along it
  B.at(-30, 0, -25, 0, () => {
    const m = 'barnred', T = 0.22; B.floor(-12, -8, 12, 8, 0.02, 'planks', { collide: false });
    for (const s of [1, -1]) { const z = 8 * s; if (s > 0) { B.box(-7.4, 0, z, 9.2, 5, T, m); B.box(7.4, 0, z, 9.2, 5, T, m); B.box(0, 3.9, z, 5.6, 1.1, T, m); B.box(0, 3.75, z + 0.14, 6.1, 0.2, 0.08, 'whitewood'); for (const x of [-2.9, 2.9]) B.box(x, 0, z + 0.14, 0.22, 3.8, 0.08, 'whitewood'); } else B.box(0, 0, z, 24, 5, T, m);
      for (const x of [-9, -5.4, 5.4, 9]) { B.box(x, 2.1, z + s * 0.12, 1.3, 1.3, 0.06, 'whitewood', { collide: false }); B.box(x, 2.24, z + s * 0.14, 1.02, 1.02, 0.06, 'winhouse', { collide: false }); } }
    for (const x of [-12, 12]) { for (const s of [1, -1]) B.box(x, 0, 5.6 * s, T, 5, 4.8, m); B.box(x, 4.3, 0, T, 0.7, 6.4, m); const o = x > 0 ? 0.14 : -0.14; for (const z of [-3.2, 3.2]) B.box(x + o, 0, z, 0.08, 4.3, 0.24, 'whitewood', { collide: false }); B.box(x + o, 4.2, 0, 0.08, 0.24, 6.6, 'whitewood', { collide: false }); // big doors slid open
      for (const s of [1, -1]) B.at(x + o * 2, 0, 4.9 * s, PI / 2, () => { B.box(0, 0.1, 0, 3.2, 4.1, 0.08, m, { collide: false }); for (const [a, b] of [[0.72, 1], [0.72, -1]]) B.tube([[-1.45, 0.25, 0.07 * Math.sign(x)], [1.45, 4.05, 0.07 * Math.sign(x)]].map((p) => [p[0] * b, p[1], p[2]]), 0.07, 'whitewood', { seg: 4 }); for (const y of [0.2, 4.1]) B.box(0, y, 0, 3.2, 0.14, 0.12, 'whitewood', { collide: false }); });
      B.box(x + o, 7, 0, 0.08, 2.0, 2.2, 'whitewood', { collide: false }); B.box(x + o * 1.3, 7.15, 0, 0.08, 1.7, 1.9, 'darksteel', { collide: false }); }
    gable(B, 24, 16, 0, [[8.7, 4.3], [5.2, 9.6], [0, 12]], 'shingle', m, { over: 0.9, wallFrom: 5 });
    B.rail([[-12.9, 12.35, 0], [12.9, 12.35, 0]], { mat: 'tin', h: 0.35, gap: 2.4, name: 'Raise the Woof' });
    // loft with a quarter up to it, posts and beams
    B.box(0, 3.2, -5.6, 23.6, 0.2, 4.6, 'planks', { bottom: true, grind: 'x', gname: 'Loft Lofty' }); B.quarter(-5, 0, -3.3 + 3.77, 11, 3.4, PI, { deck: 0, mat: 'ply', name: 'Loft Lofty' });
    for (const x of [-8, 0, 8]) for (const z of [-3.2, 3.4]) if (!(z < 0 && x < 1 && x > -11)) B.box(x, 0, z, 0.24, 5, 0.24, 'greywood'); for (const x of [-8, 0, 8]) B.box(x, 5, 0, 0.22, 0.26, 16, 'greywood', { collide: false });
    for (const x of [-6, 6]) B.cyl(x, 4.6, 3, 0.09, 0.3, 'lamp', { r1: 0.22, collide: false });
    ledge(B, 7, 5.6, 5, 0.7, 0.6, 'greywood', { name: 'Trough Luck' }); B.item('haybale', -7, 3.4, -6, 0.3).item('haybale', -8.4, 3.4, -5.2, 1.2).item('haybale', 9.6, 0, -5.8, 0.4, { round: 1 }).item('tape', 6, 4.6, -6);
    B.art('ponystable', 'banner', 0, 6, 1.0, -7.86, 6, 0); B.art('haymachine', 'poster', 0, -8.2, 1.2, 7.86, 1.5, PI);
  });
  B.art('gluefactory', 'banner', 0, -37, 1.6, -16.72, 7, 0, { frame: 'whitewood' }); B.sign('HAY FEVER FARM', -30, 5.4, -16.3, 9, 1.4, 0, { fg: '#f3efe2', bg: '#5d1712', font: 'Black Ops One', border: '#f3efe2', back: 'greywood' });
  // grain elevator: a long plank ramp from the yard onto the upper roof
  { const x = -36, z0 = 7, z1 = -19.9, h = 9.75; B.quad([x + 1.7, 0, z0], [x - 1.7, 0, z0], [x - 1.7, h, z1], [x + 1.7, h, z1].map((v) => v), 'planks', { double: true }); for (const s of [1.7, -1.7]) { B.rail([[x + s, 0.7, z0], [x + s, h + 0.7, z1]], { mat: 'darksteel', gap: 3, h: 0.7, name: 'Stairway to Hay-ven' }); } for (let i = 1; i < 5; i++) { const t = i / 5, y = h * t, z = z0 + (z1 - z0) * t; for (const s of [1.5, -1.5]) B.tube([[x + s, 0, z], [x + s, y, z]], 0.09, 'greywood'); B.tube([[x - 1.5, 0.3, z], [x + 1.5, y - 0.3, z]], 0.05, 'greywood'); } }
  // silos
  for (const [z, h, r] of [[-20, 14, 3.1], [-29, 11.5, 2.8]]) { B.cyl(-50, 0, z, r, h, 'concrete', { seg: 22, tint: [0.95, 0.93, 0.9] }); for (let y = 1; y < h; y += 1.5) B.cyl(-50, y, z, r + 0.03, 0.07, 'darksteel', { seg: 22, cap: false, collide: false }); B.cyl(-50, h, z, r, 1, 'tin', { seg: 22, profile: [[r + 0.1, 0], [r * 0.93, r * 0.36], [r * 0.7, r * 0.7], [r * 0.38, r * 0.92], [0.02, r]] }); }
  // ---- farmhouse with porch, stairs, and the power line
  B.at(36, 0, -30, 0, () => {
    B.box(0, 0, 0, 13, 6.2, 9, 'siding', { skip: 't' }); gable(B, 13, 9, 0, [[5.1, 5.9], [0, 9.6]], 'shingle', 'siding', { over: 0.6, wallFrom: 6.2 }); B.box(4, 7.2, -1.5, 1, 4, 1, 'brick');
    B.box(0, 0, 6, 13, 1.1, 3, 'planks', { grind: 'x', gname: 'Porch Pirate', side: 'whitewood' }); B.box(0, 3.9, 6.1, 13.6, 0.18, 3.5, 'shingle', { bottom: true, grind: 'x', gname: 'Porch Lights Out' }); for (const x of [-6.2, -2.4, 2.4, 6.2]) B.box(x, 1.1, 7.3, 0.18, 2.8, 0.18, 'whitewood');
    B.stairs(0, 0, 7.5, 3.6, 1.1, 2.2, 0, 'planks', { rails: [-1.7, 1.7], railName: 'Porch Rail', railTint: [0.9, 0.9, 0.88] }); B.rail([[-6.2, 1.95, 7.4], [-2.4, 1.95, 7.4]], { mat: 'whitewood', gap: 0.6, h: 0.85, name: 'Porch Pirate' }); B.rail([[2.4, 1.95, 7.4], [6.2, 1.95, 7.4]], { mat: 'whitewood', gap: 0.6, h: 0.85, name: 'Porch Pirate' });
    const win = (x, y, z, w, h, ry) => B.at(x, y, z, ry, () => { B.box(0, 0, 0.03, w + 0.24, h + 0.24, 0.06, 'whitewood', { collide: false }); B.quad([-w / 2, 0.12, 0.08], [w / 2, 0.12, 0.08], [w / 2, h + 0.12, 0.08], [-w / 2, h + 0.12, 0.08], 'winhouse', { fit: true, collide: false }); }); for (const x of [-4.6, 4.6]) { win(x, 1.8, 4.5, 1.6, 1.6, 0); win(x, 4.3, 4.5, 1.2, 1.3, 0); } win(0, 4.3, 4.5, 1.2, 1.3, 0); B.box(0, 1.1, 4.56, 1.1, 2.2, 0.08, 'barnred', { collide: false }); for (const z of [-2, 2]) { win(-6.5, 2, z, 1.3, 1.6, -PI / 2); win(6.5, 2, z, 1.3, 1.6, PI / 2); }
  });
  const pole = (x, z, h) => { B.cyl(x, 0, z, 0.15, h, 'greywood', { seg: 7 }); B.box(x, h - 0.6, z, 0.12, 0.12, 2.2, 'greywood'); }; pole(17, -36, 9); pole(-4, -36, 9.4);
  B.tube([[29.4, 7.4, -31], [17, 9.05, -36], [-4, 9.45, -36], [-17.1, 9.9, -29.5]], 0.035, 'darksteel', { seg: 5 }); B.grind([[29.4, 7.42, -31], [17, 9.07, -36], [-4, 9.47, -36], [-17.1, 9.92, -29.5]], 'metal', 'Power Trip', { pts2: 1200 });
  // ---- yard: hay trailer funbox, kickers, coop, pens
  B.box(2, 0.55, -6, 3.4, 0.45, 9, 'planks', { grind: 'z', gname: 'Trailer Trash', side: 'barnred', bottom: true }); for (const z of [-9, -3]) for (const x of [0.2, 3.8]) B.at(x, 0.42, z, PI / 2, () => B.tube([[0, 0, -0.15], [0, 0, 0.15]], 0.42, 'darksteel', { seg: 14 })); B.ramp(2, 0, 2.2, 3.4, 1.0, 3.7, PI, 'planks', { side: 'greywood', back: false }); B.ramp(2, 0, -14.2, 3.4, 1.0, 3.7, 0, 'planks', { side: 'greywood', back: false });
  B.rail([[4.6, 0.75, -11], [4.6, 0.75, -1]], { mat: 'rusttin', name: 'Trailer Hitch' });
  B.at(18, 0, -14, 0, () => { B.ramp(0, 0, 0, 5, 2.4, 5.5, PI, 'shingle', { side: 'barnred', deck: 1.4 }); B.box(0, 0.7, -7.05, 1, 1.2, 0.1, 'darksteel', { collide: false }); B.box(1.8, 0.9, -7.05, 0.8, 0.8, 0.1, 'whitewood', { collide: false }); B.grind([[-2.5, 2.45, -6.9], [2.5, 2.45, -6.9]], 'wood', 'Coop de Grace'); });
  fence(B, [[10, -26], [10, -38], [26, -38], [26, -26]], { name: 'Hen Pecked', mat: 'whitewood' }); fence(B, [[-14, 2], [-14, 12], [-26, 12]], { name: 'Pig Pen-alty', h: 0.85 }); fence(B, [[-26, 2], [-20, 2]], { name: 'Pig Pen-alty', h: 0.85 });
  B.floor(-26, 2, -14, 12, 0.015, 'soil', { collide: false }); ledge(B, -20, 11, 5, 0.8, 0.5, 'greywood', { name: 'Trough Luck' }); ledge(B, 12, 8, 7, 0.9, 0.55, 'concrete', { name: 'Trough Luck', tint: [0.9, 0.9, 0.86] }); ledge(B, 20, 8, 5, 0.9, 0.9, 'concrete', { name: 'Trough Luck', tint: [0.9, 0.9, 0.86] });
  pyramid(B, 16, -0, 3, 3, 1.1, 2.6, 'planks', { top: 'planks' }); B.rail([[13, 1.75, 0], [19, 1.75, 0]], { gap: 2.4, h: 0.65, mat: 'rusttin', name: 'Hitching Post' });
  // ---- silage bunkers and transition around the edges
  const bun = { mat: 'concrete', side: 'concrete', deck: 2.4, tint: [0.92, 0.9, 0.86], sideTint: [0.86, 0.84, 0.8] };
  B.quarter(-27, 0, 52, 24, 3.6, 0, { ...bun, name: 'Bunker Bed' }); B.quarter(4, 0, 52, 26, 3.6, 0, { ...bun, name: 'Bunker Bed' }); B.rail([[-15, 4.0, 55.8], [-9, 4.0, 55.8]], { h: 4, gap: 6, name: 'Bunker Hop' });
  B.quarter(-58.5, 0, -2, 26, 3.4, -PI / 2, { ...bun, name: 'Wild West' }); B.quarter(-6, 0, -52, 30, 3.2, PI, { deck: 2.4, name: 'North Forty' }); B.quarter(-52, 0, -52, 14, 4.4, PI, { deck: 2.4, name: 'High Horse' }); B.quarter(56, 0, -10, 20, 3.2, PI / 2, { deck: 2.4, name: 'East Bound' });
  B.ramp(-15, 0, 45, 4, 1.4, 3.5, PI, 'hay', {}); B.ramp(24, 0, 28, 5, 1.6, 4, -PI / 2, 'hay', { deck: 1.2 });
  // brands: farm-sized sponsor banners on the fences
  fence(B, [[-64, -64], [64, -64], [64, 2]], { h: 1.3, name: 'Fence Sitter' }); fence(B, [[-64, -64], [-64, 64], [36, 64]], { h: 1.3, name: 'Fence Sitter' });
  [['santahooves', -20, -63.7, 0], ['elmares', 14, -63.7, 0], ['mountainchew', 40, -63.7, 0], ['indeponydent', 63.7, -40, -PI / 2], ['haymachine', -63.7, 32, PI / 2], ['thrusher', -20, 63.7, PI], ['elemane', 8, 63.7, PI]].forEach(([b, x, z, r], i) => B.art(b, 'banner', i, x, 0.35, z, 6.5, r));
  // billboard over the corn
  B.at(50, 0, 56, PI, () => { for (const x of [-5, 0, 5]) B.box(x, 0, -0.3, 0.3, 4, 0.3, 'greywood'); B.box(0, 4, -0.25, 13, 5, 0.3, 'whitewood', { grind: 'x', gname: 'Bill Bored' }); B.art('gluefactory', 'banner', 1, 0, 4.35, 0, 12.4, 0); });
  // ---- crops, trees, horizon
  B.item('corn', 51, 0, 28, 0, { w: 24, d: 44, holes: [[-2, 4, 5.4], [5, -11, 2.6]], paths: [[-3.2, -22, -0.8, 4], [-3, 1, 12, 3.4], [-12, -12.4, 5, -10]] });
  for (const [x, z, s, sp] of [[-60, -40, 1.9], [-58, 20, 1.7], [60, -50, 2], [30, -54, 1.7], [22, 60, 1.7, 'fall'], [-46, 60, 1.9], [34, 48, 1.5, 'fall'], [58, -26, 1.6], [47, -38, 1.7, 'fall'], [-20, -60, 1.5], [6, -60, 1.6]]) tree(B, x, 0, z, s, sp);
  dressFarm(B); yardFarm(B); for (const [x, y, z, r, k] of [[21.4, 0, 13.6, 0.4, 0], [23, 0, 12.8, -0.5, 2], [19.8, 0, 12.4, 1.0, 3], [-22, 0, 20, 0.6, 1], [-20.6, 0, 21.2, -0.9, 4], [30, 0, 2, -1.4, 0]]) B.item('pony', x, y, z, r, { k });
  // Field lunch stops flank the North Forty deck.
  for (const x of [-37, 18]) {
    for (const dx of [-2.4, 2.4]) place(B, 'picnictable', x + dx, 0, -53, 0);
    place(B, 'cooler', x, 0, -56, 0);
  }
  clutter(B, 'farm'); bounds(B, -65, -65, 65, 65);
  { const R = [76, 92, 112, 155, 235], n = 48, H = (a, r) => (r < 77 ? -0.05 : (Math.sin(a * 3 + 1) * 0.5 + Math.sin(a * 7) * 0.25 + 0.8) * (r - 76) * 0.14), ring = (r) => Array.from({ length: n + 1 }, (_, i) => { const a = -i / n * PI * 2, k = r; return [Math.sin(a) * k, H(a, r), Math.cos(a) * k]; }); for (let k = 0; k < R.length - 1; k++) B.patch([ring(R[k]), ring(R[k + 1])], k === 1 ? 'wheat' : 'hill', { smooth: true, loop: true, collide: false, tile: 24 }); for (const [x0, z0, x1, z1] of [[-94, -94, 94, -66], [-94, 66, 94, 94], [-94, -66, -66, 66], [66, -66, 94, 66]]) B.floor(x0, z0, x1, z1, -0.02, 'hill', { collide: false, lm: 0.03 }); for (let i = 0; i < 46; i++) { const a = i * 2.399, r = 92 + (i * 37 % 62), x = Math.sin(a) * r, z = Math.cos(a) * r; B.item('tree', x, H(a, r) - 0.35, z, 0, { h: 3.2, r: 3 + (i % 4) * 0.8, sq: i % 3 ? 0.9 : 1.6, sp: i % 5 === 0 ? 'fall' : i % 3 ? 'oak' : 'pine' }); } }
  // ---- living things and stuff to break
  B.item('spawn', 2, 0.05, 12, PI).item('spawn', -4, 0.05, 14, PI).item('spawn', 8, 0.05, 14, PI).item('spawn', 14, 0.05, 14, PI);
  letters(B, [[-30, 13.6, -25], [2, 2.6, -6], [-28, -1.2, 28.8], [48.8, 1.4, 32], [36, 5.4, -23.6]]); glue(B, [[-50, 1.2, -36], [56.2, 1.2, 17], [-38.5, 4.6, -31], [9, -1.8, 32], [61, 1.2, -61]]);
  [[-10, 16], [24, 16], [26, 44], [-50, 44], [44, -4], [-4, -44]].forEach(([x, z], i) => B.item('scarecrow', x, 0, z, i)); for (const [x, z] of [[-9, -12], [-10, -12.6], [-9.4, -11.2], [24, -4], [25, -4.7], [30, 0], [31, 0.8], [-44, 4], [-45, 4.8], [-43.6, 5.2]]) B.item('pumpkin', x, 0, z, x);
  B.item('haybale', -12, 0, -34, 0.3, { round: 1 }).item('haybale', -8, 0, -40, 1.3, { round: 1 }).item('haybale', 28, 0, 34, 0.7, { round: 1 }).item('haybale', -40, 0, 46, 2, { round: 1 }).item('haybale', 6, 0, -20, 0.2).item('haybale', 7.4, 0, -20.4, 0.9).item('haybale', 6.7, 0.48, -20.1, 0.5);
  for (const [x, z, v] of [[-56, 12, 0], [-54, 20, 1], [-59, 28, 0], [-53, 34, 1], [-57, 42, 0]]) B.item('cow', x, 0, z, x, { v, range: 7 }); for (const x of [-23, -20, -17]) B.item('pig', x, 0, 7, x, { range: 5 }); for (let i = 0; i < 7; i++) B.item('chicken', 15 + (i % 4) * 2.4, 0, -29 - (i % 3) * 2.6, i, { v: i % 3, range: 8 });
  B.item('tractor', 0, 0, 0, 0, { path: [[-12, 18], [24, 18], [27, 4], [27, -20], [8, -23], [-8, -20], [-11, 0]] }).item('pickup', 25, 0, -40.5, 0.4, { c: '#3f6d8c' }); B.cbox(25, 0, -40.5, 2.2, 1.5, 5, 'metal');
  B.item('windmill', 45, 0, -56).item('bell', 28.2, 0, -21.4).item('mailbox', 30, 0, 10, -PI / 2, { farm: 1 }).item('npc', 38.5, 1.1, -24.2, 0, { farmer: 1 }).item('camera', 8, 0, 18, PI).item('boombox', -7.6, 0, 12.4, 2);
  B.rail([[42, 2.2, -14], [54, 2.2, -14]], { mat: 'greywood', gap: 12, h: 2.2, r: 0.04, name: 'Hung Out to Dry', tint: WHITE }); B.item('cloth', 48, 2.14, -14, 0, { n: 6, gap: 1.7 }); for (const [x, z, c] of [[-13, -14, 1], [-13.8, -14.6, 1], [10, 3, 0], [44, -20, 0]]) B.item('barrel', x, 0, z, 0, c ? { wood: 1 } : { c: 0x2c5f9e }); for (const [x, z] of [[-15, -30], [-14, -31], [31, -18]]) B.item('crate', x, 0, z, x); B.item('trashcan', 29, 0, -24, 0, { farm: 1 }).item('trashcan', -44, 0, -14, 0, { farm: 1 });
  B.gap('Ditch Effort', 1500, [-8, 21, 14, 7, 0.3, 12], [-8, 44, 30, 8, -0.5, 12]); B.gap('Roof Goof', 1000, [-30, -25, 27, 12, 8, 30], [-30, -10, 60, 13, -1, 4]); B.gap('Roof to Bunk', 2000, [-30, -25, 27, 12, 8, 30], [-30, -44, 60, 12, -1, 4]); B.gap('Trailer Hop', 500, [2, 1, 8, 6, 0.3, 6], [2, -13, 8, 7, -1, 1.4]); B.gap('Bunker Bunny', 900, [-27, 54, 24, 6, 3, 12], [4, 54, 26, 6, 3, 12]); B.gap('Porch and Peace', 750, [36, -24, 14, 4, 1, 6], [36, -14, 16, 9, -1, 0.8]);
  // Wall notices
  B.sign("OATS  40¢\nPER MOUTHFUL", -38.0, 1.5, -32.87, 2.4, .94, 0, { wall: 'barnred', style: 'wood', glow: true, fg: '#fff4d9', bg: '#164450' });
  B.sign("LOST\nBARBARA\nBAY MARE", -33.0, 1.4, -32.87, 1.5, 1.5, 0, { wall: 'barnred', style: 'felt', glow: true, fg: '#fff4d9', bg: '#164450' });
  B.sign("KICK ZONE", -30.0, 1.3, -32.87, 3, .9, 0, { wall: 'barnred', style: 'safety', glow: true, fg: '#fff4d9', bg: '#164450' });
}
export default {
  id: 'farm', name: 'Hay Fever Farm', place: 'Upstate Neigh York', time: '7:12 AM', blurb: 'One barn. One ditch. No supervision.', build, extent: { r: 78, cx: 0, cz: 0 }, killY: -9, amb: 'farm', intro: [[[40, 16, 40], [-6, 3, -10]], [[-62, 6, 10], [-30, 6, -25]], [[2, 3.2, 24], [0, 2, -8]]],
  goals: { high: 15000, pro: 45000, sick: 120000, combo: 12000, smash: ['scarecrow', 5, 'Fire 5 scarecrows'], gaps: [['Raise the Woof', 'Grind the barn ridge'], ['Ditch Effort', 'Clear the ditch'], ['Power Trip', 'Grind the power line']], tasks: [['tip', 3, 'Tip 3 cows'], ['bell', 1, 'Ring for dinner'], ['nose', 1, 'Nosegrind the Trough Luck'], ['pony', 5, 'Put 5 ponies in their place']], tape: 'Find the lost tape' },
  light: { skyGain: 0.8, lamp: 5, exposure: 1.12, ambSky: [0.36, 0.52, 0.8], ambGround: [0.3, 0.22, 0.13], spec: 0.5, sky: { pow: 0.34, zenith: [0.05, 0.27, 0.86], horizon: [1.2, 0.95, 0.62], ground: [0.36, 0.29, 0.2], sunDir: [0.7, 0.36, 0.58], sunCol: [2.3, 1.35, 0.65], cloud: [1.5, 1.2, 0.98], cover: 0.53 }, sun: { dir: [0.7, 0.36, 0.58], col: [1, 0.76, 0.48], i: 10, soft: 2 }, fog: [[0.86, 0.8, 0.68], 100, 460],
    air: { d: 0.0042, far: 80, g: 0.78, fall: 0.09, k: 1.5, ao: 0.8 }, grade: { lo: [0.95, 1, 1.07], hi: [1.04, 1, 0.92], con: 0.42, sat: 1.22, bloom: 0.42 } },
};
