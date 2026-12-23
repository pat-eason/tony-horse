// The people of a stage: what they do all day, what they make of a skateboarding horse, and which of them gets to say so.
// Each one has a home spot and a daily round: walk to something nearby (a bench, a vending machine, a friend), use it, walk back.
import * as THREE from 'three'; import { Kit } from '../core/kit.js'; import { audio } from '../core/audio.js'; import { Person, bodyOf } from './people.js'; import { PEOPLE, script } from '../data/voices.js'; import { CUES } from '../data/vo-cues.js'; import { clamp, damp, wrapPi } from '../core/util.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, t1 = V(), t2 = V(), rnd = (a, b) => a + Math.random() * (b - a), any = (L) => L[Math.random() * L.length | 0];
const near = (p, riders, R) => { let b = null, bd = R * R; for (const r of riders) { const d = (r.rider.pos.x - p.x) ** 2 + (r.rider.pos.z - p.z) ** 2; if (d < bd && Math.abs(r.rider.pos.y - p.y) < 4) { bd = d; b = r; } } return b; };
// --- things in their hands. Built hanging straight down from the hand, which is how the bodies stand at rest ------------
const HELD = {
  phone: () => new Kit().box(0.07, 0.14, 0.012, 0x16181c, [0, -0.02, 0.035]).box(0.06, 0.115, 0.004, 0x8fb7d8, [0, -0.015, 0.0425], 0, 0.5),
  cup: () => new Kit().cyl(0.03, 0.04, 0.12, 0xe9e2d2, [0, -0.02, 0.05], [PI / 2, 0, 0], 14).cyl(0.0385, 0.0405, 0.045, 0x8a5a34, [0, -0.02, 0.05], [PI / 2, 0, 0], 14).cyl(0.042, 0.038, 0.014, 0x2a211c, [0, -0.02, 0.115], [PI / 2, 0, 0], 14),
  bag: () => new Kit().box(0.3, 0.34, 0.13, 0xb8452f, [0, -0.4, 0]).box(0.22, 0.1, 0.135, 0xefe6d2, [0, -0.36, 0]).box(0.012, 0.22, 0.012, 0xe9e2d2, [0.07, -0.14, 0.04]).box(0.012, 0.22, 0.012, 0xe9e2d2, [-0.07, -0.14, 0.04]).box(0.15, 0.012, 0.012, 0xe9e2d2, [0, -0.035, 0.04]),
  broom: () => new Kit().cyl(0.013, 0.013, 1.35, 0xb08a55, [0, -0.3, 0.02], 0, 10).box(0.42, 0.06, 0.07, 0x7a3a28, [0, -0.98, 0.02]).box(0.4, 0.1, 0.06, 0xc9a45a, [0, -1.05, 0.02]),
  seed: () => new Kit().box(0.09, 0.13, 0.06, 0xb08d5a, [0, -0.05, 0.02]).box(0.08, 0.02, 0.05, 0xd9c48a, [0, 0.015, 0.02]),
};
// --- what there is to do with a thing: how far in front of it to stand, what to do there, and what to hold ----------------
const DO = {
  bench: { d: 0.12, act: 'sit', y: 0.46, side: [-0.5, 0.45] }, picnictable: { d: 0.72, act: 'sit', y: 0.46, flip: 1, side: [-0.5, 0.5] }, adirondack: { d: 0.02, act: 'sit', y: 0.38 }, beachchair: { d: 0.02, act: 'sit', y: 0.36 },
  snackmachine: { d: 0.85, act: 'use' }, soda: { d: 0.8, act: 'use' }, arcadecab: { d: 0.78, act: 'play' }, tvbank: { d: 1.3, act: 'watch' }, trophycase: { d: 0.95, act: 'read' }, lockers: { d: 0.7, act: 'use' }, waterfountain: { d: 0.75, act: 'bend' }, meter: { d: 0.55, act: 'use' }, newsbox: { d: 0.7, act: 'use' }, payphone: { d: 0.65, act: 'phone', hold: null },
  directory: { d: 1.0, act: 'read' }, toteboard: { d: 3.2, act: 'read' }, marquee: { d: 2.4, act: 'read' }, betbooth: { d: 1.15, act: 'order' }, cart: { d: 1.35, act: 'order' }, stall: { d: 1.7, act: 'order' }, spyglass: { d: 0.55, act: 'play' }, firepit: { d: 1.35, act: 'warm', any: 1 }, fountain: { d: 2.9, act: 'photo', any: 1 }, pigeons: { d: 2.6, act: 'feed', any: 1 },
  mailbox: { d: 0.7, act: 'use' }, shoegrid: { d: 1.1, act: 'read' }, mustang: { d: 2.8, act: 'photo', any: 1 }, scarecrow: { d: 1.4, act: 'photo', any: 1 }, trough: { d: 0.8, act: 'bend' }, controldesk: { d: 0.8, act: 'play' }, highstriker: { d: 1.6, act: 'watch' }, skirack: { d: 0.8, act: 'use' }, surfboards: { d: 1.0, act: 'read' }, gumball: { d: 0.6, act: 'use' }, trashcan: { d: 0.65, act: 'toss' }, carousel: { d: 4.1, act: 'watch', any: 1 }, volcano: { d: 1.1, act: 'read', any: 1 }, snowhorse: { d: 1.5, act: 'photo', any: 1 }, sandcastle: { d: 1.4, act: 'photo', any: 1 }, cow: { d: 1.8, act: 'photo', any: 1 },
};
const HOLD = { phone: 'phone', text: 'phone', photo: 'phone', drink: 'cup', sweep: 'broom', feed: 'seed' };
const IDLE = ['stand', 'hips', 'cross', 'phone', 'text', 'pocket', 'drink', 'cross', 'text'], SWEEP = { mall: 'ped4', school: 'ped4', factory: 'ped12', city: 'ped7', track: 'ped11', farm: 'farmer' };
const BIG = 9000, NICE = 1800;

/** keeps every person of one stage, and hands out attention: one voice at a time, nearest first, nobody repeating themselves */
export class Crowd {
  constructor(S) { this.S = S; this.M = []; this.busy = 0; this.heat = 0; this.idle = new Map(); this.used = new Set(); }
  /** things worth walking to, worked out once the whole stage stands */
  get spots() {
    if (this._s) return this._s; const L = this._s = []; for (const it of this.S.B.items) { const k = it.kind === 'model' ? it.id : it.kind, D = DO[k]; if (!D || (k === 'fountain' && (it.r || 2.5) > 3.6)) continue;
      const K = it.k || 1, turns = D.any ? [0, 1, 2, 3, 4, 5].map((i) => i / 6 * PI * 2) : D.flip ? [0, PI] : [0]; for (const a of turns) for (const s of D.side || [0]) { const y = it.ry + a, d = D.d * K, x = it.pos[0] + Math.sin(y) * d + Math.cos(y) * s, z = it.pos[2] + Math.cos(y) * d - Math.sin(y) * s; L.push({ p: V(x, it.pos[1], z), ry: D.act === 'sit' ? (D.flip ? y + PI : y) : y + PI, act: D.act, y: D.y, k, hold: D.hold }); } } return L;
  }
  /** a straight walk with nothing in the way and no step, drop or water under it. e: how much of the far end to forgive (you cannot see through the bench you sit on) */
  clear(a, b, e = 0.45) {
    const S = this.S, d = t1.copy(b).sub(a).setY(0), L = d.length(); if (L < 0.3) return true; d.divideScalar(L); const dir = V(d.x, 0, d.z), sx = V(d.z, 0, -d.x); for (const h of [0.35, 1.1]) for (const s of [-0.28, 0.28]) if (S.ray(V(a.x + sx.x * s, a.y + h, a.z + sx.z * s), dir, Math.max(0.1, L - e))) return false;
    for (let s = 0.4; s < L - e; s += 0.55) { const g = S.ground(V(a.x + d.x * s, a.y, a.z + d.z * s), 0.9, 2.5); if (!g || Math.abs(g.p.y - a.y) > 0.07 || g.n.y < 0.97 || g.surf === 'water') return false; } return true;
  }
  add(m) { this.M.push(m); return m; }
  /** pick one of the people within earshot to say something. o: near, chance, force, who */
  say(kind, from, o = {}) {
    const S = this.S, t = S.time; if (t < this.busy - (o.force ? 1.6 : 0) || Math.random() > (o.chance ?? 1)) return null; const p = o.at || from?.rider.pos; if (!p) return null; let best = null, bd = o.near || 20;
    for (const m of o.who ? [o.who] : this.M) { if (!PEOPLE[m.P.id]?.[kind] || (m.hush > t && !o.who) || (m.down && kind !== 'dive') || Math.abs(m.g.position.y - p.y) > 9) continue; const d = m.g.position.distanceTo(p) * rnd(0.75, 1.25); if (d < bd) { bd = d; best = m; } } if (!best) return null;
    const id = best.P.id, L = PEOPLE[id][kind], last = (this.last ||= {}), key = id + kind; const n0 = last[key] ?? (Math.random() * L.length | 0), i = (n0 + 1) % L.length; last[key] = i; const n = script(id).findIndex((q) => q.k === kind) + i, cue = CUES[id]?.[n] || [0, 2]; let q = S.hear?.(best.g.position) || { g: 1, pan: 0 };
    audio.vo(id, cue, { vol: clamp(0.35 + q.g * 0.85), pan: q.pan }); best.P.talk = cue[1]; best.hush = t + cue[1] + rnd(9, 16); this.busy = t + cue[1] + (o.force ? 0.6 : 2.2); S.on('npcsay', { line: L[i], len: cue[1], from, pos: best.g.position }); return best;
  }
  /** what the riders are up to. n: bank, bail, grind, smash, pony */
  event(n, a, d) {
    const p = a?.rider?.pos; if (!p) return; const S = this.S; this.idle.set(a, S.time);
    if (n === 'bank') { if (d >= BIG) { this.heat = S.time + 12; this.say('big', a, { near: 34, force: 1 }); this.react(p, 30, ['cheer', 'clap', 'photo', 'cheer', 'fist'], 3.4); } else if (d >= NICE) { this.say('nice', a, { near: 22, chance: 0.6 }); this.react(p, 15, ['clap', 'point', 'photo'], 2, 3); } }
    else if (n === 'bail') { this.say('bail', a, { near: 24, chance: 0.75 }); this.react(p, 18, ['laugh', 'facepalm', 'shock', 'point', 'photo'], 2.6); } else if (n === 'grind') this.say('grind', a, { near: 13, chance: 0.28 }); else if (n === 'smash') this.say('smash', a, { near: 17, chance: 0.32 }); else if (n === 'pony') { this.say('pony', a, { near: 20, chance: 0.55 }); this.react(p, 14, ['laugh', 'clap', 'shock'], 2.4); }
  }
  react(p, R, L, sec, max = 99) { const near_ = this.M.map((m) => [m.g.position.distanceTo(p), m]).filter(([d, m]) => d < R && !m.down).sort((a, b) => a[0] - b[0]).slice(0, max); for (const [d, m] of near_) { m.react = any(L); m.reactT = sec * rnd(0.7, 1.2); m.wait = d * 0.018 + rnd(0, 0.25); } }
  update(dt, R) { const t = this.S.time; for (const a of R) { const v = a.rider.vel.length(); if (a.rider.combo.active || a.phase !== 'ride') this.idle.set(a, t); if (!this.idle.has(a)) this.idle.set(a, t); if (v > 5) this.nag = 0; if (t - this.idle.get(a) > 20 + (this.nag || 0) * 16 && v < 5) { this.idle.set(a, t); this.nag = Math.min(4, (this.nag || 0) + 1); this.say('taunt', a, { near: 13 }); } } }
  reset() { this.idle.clear(); this.busy = 0; this.heat = 0; }
}

/** one person. it.path: a route to stroll; it.pose: a fixed post; it.y sits them on something built into the stage */
export const npc = (it, S) => {
  const C = S.crowd, id = bodyOf(it), P = new Person(id, { pose: it.pose || 'stand' }), g = P.obj, home = V(...it.pos), col = new THREE.Color(1, 1, 1), W = it.path?.map((q) => V(q[0], home.y, q[1])), seat = it.pose === 'sit', post = IDLE.includes(it.pose), walkSp = rnd(0.95, 1.4); P.seated = seat;
  const sweeper = !W && !it.pose && SWEEP[S.id] === id && !C.used.has('sweep') && (C.used.add('sweep'), true); let st = 'home', T = rnd(4, 16), goal = null, spot = null, dive = 0, dx = 0, dz = 0, wi = 1, lit = 0, sp = 0, mad = 0, far = 0, seen = 0, pose = it.pose || (sweeper ? 'sweep' : any(IDLE)), pal = null, opts = null, stuck = 0;
  g.position.copy(W ? W[0] : home); g.rotation.y = it.ry; const relight = () => { S.lightNear ? S.lightNear(g.position, col) : col.setRGB(1, 1, 1); P.amb.value.copy(col); }, bag = W && Math.random() < 0.45; relight(); P.pose = pose; if (bag) P.hold('bag', HELD.bag);
  const face = (y, k, dt) => { g.rotation.y += wrapPi(y - g.rotation.y) * Math.min(1, dt * k); }, setHold = (p) => P.hold(bag ? 'bag' : HOLD[p] || null, HELD[bag ? 'bag' : HOLD[p]]);
  const leave = () => { if (spot) { C.used.delete(spot); spot = null; } if (pal) { pal.pal = null; pal = null; me.pal = null; } }, settle = (p) => { pose = p; setHold(p); };
  /** what is within a stroll of home, worked out the first time they get bored */
  const options = () => opts ||= C.spots.filter((s) => { const d = s.p.distanceTo(home); return d < 13 && d > 0.8 && Math.abs(s.p.y - home.y) < 0.12 && C.clear(home, s.p, s.act === 'sit' ? 0.95 : 0.4); }).slice(0, 14).concat([0, 1, 2, 3, 4, 5].map((i) => { const a = i / 6 * PI * 2 + home.x, d = 2.5 + (i * 7 + Math.abs(home.z | 0)) % 4; return { p: V(home.x + Math.sin(a) * d, home.y, home.z + Math.cos(a) * d), ry: a, act: 'idle' }; }).filter((s) => C.clear(home, s.p, 0)));
  const plan = () => {
    if (Math.random() < 0.3) { const f = C.M.find((m) => m !== me && m.free && !m.pal && m.g.position.distanceTo(home) < 11 && Math.abs(m.g.position.y - home.y) < 0.1 && C.clear(home, m.g.position, 0.9)); if (f) { pal = f; f.pal = me; me.pal = f; const d = t2.copy(home).sub(f.g.position).setY(0).normalize(); goal = f.g.position.clone().addScaledVector(d, 1.05); spot = null; st = 'go'; return; } }
    const L = options().filter((s) => !C.used.has(s)); if (!L.length) { T = rnd(8, 20); settle(any(IDLE)); return; } spot = any(L); C.used.add(spot); goal = spot.p; st = 'go';
  };
  const me = C.add({ g, P, react: null, reactT: 0, wait: 0, hush: 0, pal: null, get down() { return dive > 0; }, get free() { return st === 'home' && !W && !it.pose && !sweeper; } });
  const o = { obj: g, placed: true, keepLight: true, r: 0.5, h: 2, reset() { leave(); dive = mad = 0; st = 'home'; T = rnd(4, 14); g.rotation.x = 0; g.position.copy(W ? W[0] : home); me.react = null; C.reset(); },
    update(dt, t, R, s) {
      const n60 = near(g.position, R, 62); g.visible = !R.length || !!near(g.position, R, 120); if (!n60) return; const d0 = Math.hypot(n60.rider.pos.x - g.position.x, n60.rider.pos.z - g.position.z); P.detail(d0 < 15); far += dt; if (d0 > 24 && far < (d0 > 42 ? 0.09 : 0.045) && !(dive > 0)) return; dt = Math.min(0.12, far); far = 0; if ((W || st !== 'home') && (lit -= dt) < 0) { lit = 0.35; relight(); }
      const a = near(g.position, R, 13), eye = a && t1.copy(a.rider.pos).setY(a.rider.pos.y + 1.4), on = me.react && (me.wait -= dt) < 0; if (on && (me.reactT -= dt) < 0) me.react = null; const show = on && me.react;
      if (dive > 0) { dive += dt; const up = dive > 2.4 ? clamp((3.3 - dive) / 0.9) : 1, k = clamp(dive / 0.42); P.pose = dive > 2.4 ? 'shock' : 'dive'; g.rotation.x = 1.45 * Math.sin(k * PI / 2) * up; const v = k < 1 ? 5.4 : dive < 0.8 ? 1.6 : 0; if (v && !S.ray(V(g.position.x, home.y + 0.6, g.position.z), V(dx, 0, dz), 0.7)) { g.position.x += dx * dt * v; g.position.z += dz * dt * v; } g.position.y = home.y + Math.sin(k * PI) * 0.75 + (k >= 1 ? 0.13 * up : 0); P.update(dt); if (dive > 3.3) { dive = 0; mad = 2.8; g.rotation.x = 0; g.position.y = home.y; leave(); st = W ? 'home' : 'back'; goal = home; } return; }
      if (a && !seat && st !== 'sit') { const p = a.rider.pos, v = a.rider.vel, d = Math.hypot(p.x - g.position.x, p.z - g.position.z), v2 = Math.hypot(v.x, v.z), toward = v2 > 3 ? ((g.position.x - p.x) * v.x + (g.position.z - p.z) * v.z) / (d * v2 || 1) : 0;
        if (d < 1 + v2 * 0.28 && (toward > 0.75 || d < 1.4) && v2 > 2.5) { const side = Math.sign((g.position.x - p.x) * v.z - (g.position.z - p.z) * v.x) || 1; dx = v.z / v2 * side; dz = -v.x / v2 * side; dive = 0.001; g.rotation.y = Math.atan2(dx, dz); P.hold(null); C.say('dive', a, { who: me, force: 1 }); s.on('dive', { from: a, pos: g.position }); return; }
        if (d < 8 && !seen) { seen = 1; C.say('hi', a, { who: me, chance: 0.4 }); } }
      let go = 0, want = null, use = pose;
      if (mad > 0) { mad -= dt; use = 'fist'; if (a) want = Math.atan2(a.rider.pos.x - g.position.x, a.rider.pos.z - g.position.z); }
      else if (show) { use = me.react; if (a && !seat && st !== 'sit') want = Math.atan2(a.rider.pos.x - g.position.x, a.rider.pos.z - g.position.z); if (st === 'sit' || seat) use = { cheer: 'cheer', fist: 'fist' }[use] || use; }
      else if (W) { const crowdIn = a && Math.hypot(a.rider.pos.x - g.position.x, a.rider.pos.z - g.position.z) < 5; use = 'stand'; if (!crowdIn) { const w = W[wi % W.length]; t2.copy(w).sub(g.position).setY(0); if (t2.length() < 0.4) wi++; else { want = Math.atan2(t2.x, t2.z); go = walkSp; } } else use = 'shock'; }
      else if (it.pose) { /* on their post, but nobody stands one way all day */ if (post && (T -= dt) < 0) { T = rnd(12, 30); settle(Math.random() < 0.5 ? it.pose : any(IDLE)); } } else if (st === 'go' || st === 'back') {
        t2.copy(goal).sub(g.position).setY(0); const d = t2.length(); use = 'stand'; stuck += dt; if (d < 0.16 || stuck > 25) { stuck = 0; if (st === 'back') { st = 'home'; T = rnd(6, 18); settle(sweeper ? 'sweep' : any(IDLE)); } else { T = rnd(9, 24); if (spot?.act === 'sit') { st = 'sit'; g.position.set(spot.p.x, home.y + spot.y - P.hipY + 0.11, spot.p.z); P.seated = true; settle(any(['sit', 'sit', 'sittext'])); if (pose === 'sittext') P.hold('phone', HELD.phone); } else { st = 'act'; settle(pal ? 'chat' : spot.act === 'idle' ? any(IDLE) : spot.act); if (spot && 'hold' in spot && spot.hold === null) P.hold(null); if (pal) pal.chat = T; } } } else { want = Math.atan2(t2.x, t2.z); go = Math.min(walkSp, 0.35 + d * 1.6); }
      } else if (st === 'act' || st === 'sit') {
        if (pal) want = Math.atan2(pal.g.position.x - g.position.x, pal.g.position.z - g.position.z); else if (st === 'act') want = spot.ry; if (st === 'sit') want = spot.ry; if ((T -= dt) < 0 || (pal && pal.down)) { const up = st === 'sit'; if (up) { P.seated = false; g.position.y = home.y; } leave(); st = 'back'; goal = home; settle('stand'); }
      } else if (me.pal) { want = Math.atan2(me.pal.g.position.x - g.position.x, me.pal.g.position.z - g.position.z); if (g.position.distanceTo(me.pal.g.position) < 1.5) use = 'chat'; }
      else { const hot = t < C.heat && a && !sweeper; if (hot && g.position.distanceTo(home) < 1 && !me.fan) { const d = t2.copy(a.rider.pos).sub(g.position).setY(0), L = d.length(); if (L > 7) { const q = g.position.clone().addScaledVector(d.divideScalar(L), Math.min(5, L - 6)); me.fan = 1; if (C.clear(home, q, 0)) { spot = { p: q, ry: Math.atan2(d.x, d.z), act: any(['photo', 'clap', 'watch']) }; goal = q; st = 'go'; } } } else if (!hot) me.fan = 0;
        if (sweeper) { const k = t * 0.16; want = it.ry + Math.sin(k) * 1.4; go = Math.max(0, Math.sin(t * 0.5)) * 0.25; if (g.position.distanceTo(home) > 2.2) { st = 'back'; goal = home; } else if (go && S.ray(V(g.position.x, home.y + 0.5, g.position.z), V(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y)), 0.9)) go = 0; }
        else { if (a) { const y = Math.atan2(a.rider.pos.x - g.position.x, a.rider.pos.z - g.position.z); if (Math.abs(wrapPi(y - g.rotation.y)) > 0.9) want = y; const v2 = Math.hypot(a.rider.vel.x, a.rider.vel.z); if (v2 > 4 && a.rider.pos.distanceTo(g.position) < 5) use = 'shock'; } if ((T -= dt) < 0) plan(); } }
      if (P.talk > 0 && use !== 'fist' && !seat && st !== 'sit' && !go) use = show ? use : 'chat'; P.pose = use; if (want !== null) face(want, go ? 5 : 3.2, dt); if (st === 'go' || st === 'back' || W) if (go && want !== null && Math.abs(wrapPi(want - g.rotation.y)) > 1) go *= 0.15;
      sp = damp(sp, go, 6, dt); if (sp > 0.05) { g.position.x += Math.sin(g.rotation.y) * sp * dt; g.position.z += Math.cos(g.rotation.y) * sp * dt; } P.update(dt, eye || (me.pal && t1.copy(me.pal.g.position).setY(me.pal.g.position.y + 1.55)) || null, sp);
    } };
  return o;
};
