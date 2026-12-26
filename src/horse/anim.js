// Animation library: maps an animation state (AV) to a pose. AV is small and serialisable so the same code
// drives the local player, split-screen friends and networked horses.
import { clamp, lerp, smooth, TAU } from '../core/util.js';
import { LEGS } from './rig.js';

export const A = { RIDE: 0, AIR: 1, GRIND: 2, MANUAL: 3, NOSE: 4, LIP: 5, WALL: 6, RAG: 7, UP: 8, IDLE: 9, SHOW: 10 };
export const newAV = () => ({ code: A.IDLE, t: 0, phase: 0, speed: 0, crouch: 0, lean: 0, bal: 0, style: 0, grab: -1, grabW: 0, tuck: 0, vy: 0, push: 0, sw: 0, ground: [0, 0, 0, 0] });
const sin = Math.sin, cos = Math.cos;

export function animate(h, av, dt) {
  h.begin(); let rate = 14; h.lick = 0;
  switch (av.code) {
    case A.RIDE: case A.WALL: rate = ride(h, av); break;
    case A.AIR: rate = air(h, av); break;
    case A.GRIND: rate = grind(h, av); break;
    case A.MANUAL: manual(h, av); break;
    case A.NOSE: noseManual(h, av); break;
    case A.LIP: rate = lip(h, av); break;
    case A.IDLE: idle(h, av); break;
    case A.SHOW: show(h, av); rate = 9; break;
  }
  h.update(dt, rate);
}
function idle(h, av) {
  const t = h.time, br = sin(t * 1.5) * 0.012, sh = sin(t * 0.43);
  h.bt.y = -0.015 + br; h.bt.x = sh * 0.025; h.bt.roll = sh * 0.012;
  for (const [i, l] of LEGS.entries()) h.foot(l, 0, av.ground[i], 0);
  const fid = 1 - (av.still || 0) * 0.92, bored = fid * smooth((sin(t * 0.31) - 0.55) * 4), look = fid * sin(t * 0.37) * sin(t * 0.83); // still: standing for the judge
  h.rot('neck1', 0.12 + bored * 0.55 + br, look * 0.22).rot('neck2', 0.05 + bored * 0.2, look * 0.2).rot('head', -0.12 + bored * 0.1 + sin(t * 0.9) * 0.05, look * 0.12, look * 0.1);
  const paw = fid * smooth((sin(t * 0.53 + 2) - 0.86) * 9); if (paw > 0.01) h.foot('fL', 0, 0.14 * paw * (0.5 + 0.5 * sin(t * 9)), 0.12 * paw * cos(t * 9), 1);
  const ear = (p) => smooth((sin(t * 2.3 + p) - 0.8) * 6) * 0.6; h.rot('earL', ear(0), 0, -0.1).rot('earR', ear(2.2), 0, 0.1); h.rot('tail1', 0, 0, sin(t * 1.7) * 0.35 * (0.4 + 0.6 * smooth(sin(t * 0.7)))); h.rot('jaw', fid * smooth((sin(t * 0.61) - 0.7) * 5) * (0.12 + 0.1 * sin(t * 7)));
}
/** phase offsets + duty per gait */
const GAITS = { walk: [[0.25, 0.75, 0, 0.5], 0.62, 0.24, 0.10], trot: [[0.5, 0, 0, 0.5], 0.46, 0.34, 0.17], gallop: [[0.55, 0.68, 0, 0.13], 0.30, 0.58, 0.26] };
export const strideLen = (s) => { const g = s < 2.6 ? GAITS.walk : s < 6 ? GAITS.trot : GAITS.gallop; return 2 * g[2] / g[1]; };
export const hoofPhases = (s) => (s < 2.6 ? GAITS.walk : s < 6 ? GAITS.trot : GAITS.gallop)[0];
function ride(h, av) {
  const s = Math.abs(av.speed), run = av.push * (1 - av.crouch), gl = 1 - run, ph = av.phase, c = av.crouch, fast = clamp((s - 5) / 4), lean = av.lean;
  if (s < 0.35 && c < 0.1 && av.code === A.RIDE) { idle(h, av); return 12; }
  const [of, duty, amp0, lift] = s < 2.6 ? GAITS.walk : s < 6 ? GAITS.trot : GAITS.gallop, amp = amp0 * clamp(s / 3, 0.35, 1);
  const osc = ph * TAU, rock = fast * run;
  // Blend the two-beat trot into the gallop. Reuse both oscillators for
  // head carriage so the torso no longer changes frequency in a single frame.
  const trotBeat = sin(osc*2 + .6), gallopBeat = sin(osc + .6);
  h.bt.y = -0.05 - 0.05 * rock + run * (lerp(trotBeat, gallopBeat, fast) * (0.03 + 0.05 * rock)) - gl * (0.10 + 0.06 * clamp(s / 12)) - c * 0.27;
  h.bt.pitch = rock * sin(osc + 2.0) * 0.10 + c * 0.03; h.bt.roll = -lean * 0.20 * clamp(s / 6);
  h.rot('spine', rock * sin(osc + 0.5) * 0.10, lean * 0.10).rot('chest', -rock * sin(osc + 0.9) * 0.08, lean * 0.10);
  for (const [i, l] of LEGS.entries()) {
    const p = (((ph + of[i]) % 1) + 1) % 1; let z, y;
    if (p < duty) { z = lerp(amp, -amp, p / duty); y = 0; } else { const q = (p - duty) / (1 - duty); z = lerp(-amp, amp, smooth(q)); y = sin(q * Math.PI) * lift * (l[0] === 'f' ? 1.15 : 1); }
    const gz = (l[0] === 'f' ? 0.16 : -0.14) * (0.5 + c * 0.7), gx = (l[1] === 'L' ? 1 : -1) * (0.05 + c * 0.05);
    h.foot(l, gx * gl, y * run + av.ground[i], z * run + gz * gl);
  }
  const nod = rock * sin(osc + 1.2) * 0.13 + (1 - fast) * run * trotBeat * 0.04;
  h.rot('neck1', 0.22 + 0.24 * fast + nod + c * 0.42, lean * 0.16).rot('neck2', 0.08 + c * 0.05 + nod * 0.4, lean * 0.2).rot('head', -0.18 - 0.20 * fast - nod * 0.8 - c * 0.42, lean * 0.12, -lean * 0.1);
  h.rot('earL', -0.5 * fast - 0.5 * c).rot('earR', -0.5 * fast - 0.5 * c).rot('tail1', 0.55 * fast + 0.25 * gl).rot('jaw', 0.04 + 0.08 * fast + (s > 13 ? 0.14 : 0));
  return av.push > 0.5 ? 26 : 15;
}
function airBase(h, av, w = 1) {
  const up = clamp(av.vy / 5, -1, 1), T = av.tuck, reach = clamp(-up) * (1 - T);
  for (const l of LEGS) { const f = l[0] === 'f'; h.leg(l, w * (f ? 0.35 + 0.15 * reach : -0.05 - 0.2 * clamp(up)), w * (0.25 + 0.55 * T + (f ? 0.45 * clamp(up) + 0.1 : 0.18) - 0.28 * reach), 0.04 + 0.1 * T); }
  h.bt.pitch = -0.16 * up * (1 - T); h.rot('neck1', (0.05 + 0.15 * T) * w).rot('head', -0.1).rot('earL', -0.3 * up).rot('earR', -0.3 * up).rot('tail1', 0.4 + 0.3 * up).rot('jaw', 0.06 + 0.1 * T);
}
// grabs: each is a silly freeze-frame. index matches GRABS in data/tricks.js
const GRAB = [
  (h) => { h.leg('fL', 1.5, 0.05).leg('fR', 0.3, 1.0).leg('hL', 0.2, 0.7).leg('hR', 0.2, 0.7); h.rot('neck1', 0.75).rot('neck2', 0.4).rot('head', 0.35); h.bt.pitch = 0.2; }, // nose touch hoof
  (h) => { h.leg('fL', 0.6, 0.9).leg('fR', 0.6, 0.9).leg('hL', 0.9, 0.4).leg('hR', 0.9, 0.4); h.rot('spine', 0.55).rot('chest', 0.45).rot('neck1', 0.7, 0.35).rot('neck2', 0.5, 0.3).rot('head', 0.5); h.bt.pitch = -0.35; }, // indy: curl up
  (h) => { h.rot('spine', 0, 0.55).rot('chest', 0, 0.6).rot('neck1', 0.2, 0.95).rot('neck2', 0, 0.8).rot('head', 0, 0.5).rot('jaw', 0.35); for (const l of LEGS) h.leg(l, 0.1, 0.55); h.rot('tail1', 0, 0.8, -0.8); h.bt.roll = 0.35; }, // bites own tail
  (h) => { for (const l of LEGS) h.leg(l, l[0] === 'f' ? 0.2 : -0.2, 0.05, 1.05); h.rot('neck1', -0.45).rot('neck2', -0.3).rot('head', -0.4).rot('jaw', 0.4); h.bt.roll = 0.15; }, // starfish
  (h, t) => { const w = t * 7; h.leg('fL', sin(w) * 0.9, 0.3).leg('fR', -sin(w) * 0.9, 0.3).leg('hL', -sin(w) * 0.9, 0.25).leg('hR', sin(w) * 0.9, 0.25); h.rot('neck1', -0.2).rot('head', -0.1); h.bt.pitch = -0.4; }, // airwalk
  (h) => { h.leg('fL', 1.75, -0.12).leg('fR', 1.75, -0.12).leg('hL', -1.35, -0.1).leg('hR', -1.35, -0.1); h.rot('neck1', 0.35).rot('neck2', 0.25).rot('head', -0.75).rot('earL', -0.9).rot('earR', -0.9); h.bt.pitch = 0.1; }, // superhorse
  (h) => { h.leg('fL', 0.9, 1.15).leg('fR', 0.9, 1.15).leg('hL', -1.3, 0.0).leg('hR', 1.1, 0.35); h.rot('neck1', -0.5).rot('neck2', -0.35).rot('head', 0.4); h.bt.pitch = -0.55; h.bt.roll = -0.3; }, // judo kick
  (h) => { h.leg('fL', 1.2, 0.95, -0.15).leg('fR', 1.2, 0.95, -0.15).leg('hL', 1.15, 0.05, 0.25).leg('hR', 1.15, 0.05, 0.25); h.rot('spine', 0.4).rot('chest', 0.2).rot('neck1', 0.0).rot('head', 0.35); h.bt.pitch = -1.25; }, // meditating
  (h, t) => { for (const l of LEGS) h.leg(l, 0, -0.12, 0.03); h.rot('neck1', -0.1); h.bt.y = sin(t * 5) * 0.25; }, // 8 carousel
  (h, t) => { for (const l of LEGS) h.leg(l, 0, -0.12, 0); h.rot('neck1', -0.05); h.bt.roll = sin(t * 3) * 0.05; }, // 9 trojan: total rigor
  (h, t) => { h.leg('fL', 1.6, -0.1, 0.3).leg('fR', 1.6, -0.1, 0.3).leg('hL', -1.0, 0).leg('hR', -1.0, 0); h.rot('neck1', -0.3).rot('head', -0.3); h.bt.y = sin(t * 9) * 0.12; }, // 10 pegasus
];
function air(h, av) { airBase(h, av, 1 - av.grabW); if (av.grab >= 0 && av.grabW > 0.01) { const keep = Float32Array.from(h.tgt), b = { ...h.bt }; h.begin(); GRAB[av.grab](h, av.t); const w = av.grabW; for (let i = 0; i < keep.length; i++) h.tgt[i] = h.tgt[i] * w + keep[i] * (1 - w); for (const k in b) h.bt[k] = h.bt[k] * w + b[k] * (1 - w); } return av.tuck > 0.5 ? 20 : 13; }
function onRail(h, legs, y = 0) { for (const l of legs) h.foot(l, -h.hoofRest(l)[0] + (l[1] === 'L' ? 0.03 : -0.03), y, 0); }
function grind(h, av) {
  const t = av.t, wob = av.bal, w = sin(t * 11) * 0.03; h.rot('tail1', 0.3, 0, wob * 0.5);
  const ears = (x) => h.rot('earL', x).rot('earR', x);
  switch (av.style) {
    default: case 0: h.bt.y = -0.22 + w * 0.4; h.bt.roll = wob * 0.55; onRail(h, LEGS); h.rot('neck1', 0.3, 0, -wob * 0.4).rot('head', -0.3, 0, -wob * 0.4); ears(-0.4); break; // 50-50 tightrope
    case 1: h.bt.pitch = 0.62; h.bt.roll = wob * 0.5; h.seat('front', 0.84, 0.1); h.foot('fL', -h.hoofRest('fL')[0] + 0.03, 0, -0.42).foot('fR', -h.hoofRest('fR')[0] - 0.03, 0, -0.42); h.leg('hL', -0.7 + w * 4, 0.35).leg('hR', -0.9 - w * 4, 0.2); h.rot('neck1', -0.35).rot('head', -0.2); break; // nosegrind
    case 2: h.bt.pitch = -0.6; h.bt.roll = wob * 0.5; h.seat('hind', 0.92, -0.15); h.foot('hL', -h.hoofRest('hL')[0] + 0.03, 0, 0.5).foot('hR', -h.hoofRest('hR')[0] - 0.03, 0, 0.5); h.leg('fL', 0.7 + w * 5, 0.7).leg('fR', 0.7 - w * 5, 0.9); h.rot('neck1', 0.2).rot('head', 0.1); break; // 5-0
    case 3: h.bt.yaw = Math.PI / 2; h.bt.y = -0.93; h.bt.pitch = wob * 0.55; for (const l of LEGS) h.leg(l, (l[0] === 'f' ? 0.5 : -0.35) + sin(t * 8 + (l[1] === 'L' ? 0 : 2)) * 0.12, 0.35, 0.12); h.rot('neck1', -0.15).rot('head', 0.05).rot('jaw', 0.25); ears(-0.7); break; // boardslide on the belly
    case 4: h.bt.yaw = Math.PI / 2; h.bt.pitch = 0.3 + wob * 0.5; h.bt.y = -1.02; h.bt.z = -0.55; h.leg('fL', 0.9, 0.2, 0.3).leg('fR', 0.9, 0.2, 0.3).leg('hL', -0.9, 0.3).leg('hR', -0.6, 0.5); h.rot('neck1', -0.3).rot('head', -0.4).rot('jaw', 0.5); ears(-0.9); break; // noseslide on the chest
    case 5: h.bt.yaw = Math.PI / 2; h.bt.pitch = -0.95 + wob * 0.5; h.bt.y = -0.55; h.bt.z = 0.45; h.leg('hL', 1.15, 0.15, 0.25).leg('hR', 1.15, 0.15, 0.25).leg('fL', 0.6, 0.9).leg('fR', 0.6, 0.9); h.rot('neck1', 0.5).rot('head', 0.2); break; // tailslide: sat down
    case 6: h.bt.yaw = 0.5; h.bt.pitch = 0.5; h.bt.roll = wob * 0.5; h.seat('front', 0.82, 0.1); h.foot('fL', -0.17, 0, -0.4).foot('fR', 0.17, 0, -0.4); h.leg('hL', -0.4, 0.5, 0.3).leg('hR', -1.1, 0.0, 0.1); h.rot('neck1', -0.3, -0.4).rot('head', -0.1); break; // crooked
    case 7: h.bt.yaw = -0.45; h.bt.pitch = -0.38; h.bt.roll = 0.15 + wob * 0.5; h.seat('hind', 0.88, -0.15); h.foot('hL', -0.17, 0, 0.45).foot('hR', 0.17, 0, 0.45); h.leg('fL', -0.4, 0.2, 0.2).leg('fR', 0.8, 0.8); h.rot('neck1', 0.1, 0.5).rot('head', 0, 0.2); break; // smith
    case 8: h.bt.roll = Math.PI + wob * 0.5; h.bt.y = -0.72; for (const [i, l] of LEGS.entries()) h.leg(l, sin(t * 7 + i * 1.6) * 0.35 + (l[0] === 'f' ? 0.2 : -0.1), 0.55 + sin(t * 9 + i) * 0.2, 0.15); h.rot('neck1', 0.55).rot('neck2', 0.35).rot('head', -0.2).rot('jaw', 0.45); h.lick = 0.5; break; // on its back
    case 9: h.bt.yaw = t * 13; h.bt.pitch = Math.PI * 0.55; h.bt.y = 0.35; h.leg('fL', 0.7, 0.8).leg('fR', 0.7, 0.8).leg('hL', -0.2, 0, 0.95).leg('hR', -0.2, 0, 0.95); h.rot('neck1', 0.3).rot('neck2', 0.4).rot('head', 0.6); return 40; // head spin
    case 10: h.bt.pitch = sin(t * 6) * 0.42 + wob * 0.2; h.bt.y = -0.06; for (const l of LEGS) h.leg(l, l[0] === 'f' ? 0.55 : -0.5, -0.12); h.rot('neck1', -0.1); return 25; // rocking horse
    case 11: h.bt.y = -0.1 + Math.abs(sin(t * 8)) * 0.1; h.bt.yaw = sin(t * 4) * 0.7; for (const [i, l] of LEGS.entries()) h.leg(l, sin(t * 16 + i * Math.PI) * 0.3, 0.3 + 0.4 * Math.max(0, sin(t * 16 + i * Math.PI)), sin(t * 8) * 0.2); h.rot('neck1', -0.25).rot('head', 0.35, sin(t * 8) * 0.3); return 28; // dressage
  }
  return 13;
}
function manual(h, av) {
  const b = av.bal, t = av.t, s = av.style; // rearing on the hind legs
  if (s === 1) { h.bt.pitch = -1.15 - b * 0.35; h.seat('hind', 0.98, -0.5); h.foot('hL', 0.05, 0, 0.28 + sin(t * 9) * 0.16).foot('hR', -0.05, 0, 0.28 - sin(t * 9) * 0.16); h.leg('fL', 1.3 + sin(t * 9) * 0.5, 0.3, 0.3).leg('fR', 1.3 - sin(t * 9) * 0.5, 0.3, 0.3); h.rot('neck1', 0.7, sin(t * 4.5) * 0.3).rot('head', 0.3).rot('jaw', 0.3); return; } // walks upright like a guy
  h.bt.pitch = -0.72 - b * 0.55; h.seat('hind', 0.93 + sin(t * 7) * 0.015, -0.5); h.foot('hL', 0.03, 0, 0.22).foot('hR', -0.03, 0, 0.14);
  h.leg('fL', 0.75 + sin(t * 6.5) * 0.35, 0.75).leg('fR', 0.65 - sin(t * 6.5) * 0.35, 0.95); h.rot('neck1', 0.35 + b * 0.35).rot('neck2', 0.15).rot('head', 0.15 + b * 0.2).rot('jaw', 0.12).rot('tail1', 0.3).rot('earL', -0.3).rot('earR', -0.3);
}
function noseManual(h, av) {
  const b = av.bal, t = av.t; // handstand on the fores, rear end up
  h.bt.pitch = 0.78 - b * 0.5; h.seat('front', 0.83 + sin(t * 7) * 0.015, 0.30); h.foot('fL', 0.02, 0, -0.18).foot('fR', -0.02, 0, -0.26);
  h.leg('hL', -0.75 + sin(t * 6) * 0.3, 0.25).leg('hR', -0.75 - sin(t * 6) * 0.3, 0.45); h.rot('neck1', -0.55 - b * 0.3).rot('neck2', -0.2).rot('head', -0.25).rot('jaw', 0.2).rot('tail1', 0.9).rot('earL', -0.6).rot('earR', -0.6);
}
function lip(h, av) {
  const b = av.bal, t = av.t;
  if (av.style === 1) { h.bt.y = -0.2; h.bt.roll = b * 0.5; onRail(h, LEGS); h.bt.yaw = Math.PI / 2; h.rot('neck1', 0.1).rot('head', -0.1); return 12; }
  if (av.style === 2) { h.bt.pitch = -1.45 + b * 0.4; h.bt.y = 0.12; h.leg('hL', 0.2, 0.1, 0.1).leg('hR', 0.2, 0.1, 0.1); h.leg('fL', 1.6, -0.1, 0.5).leg('fR', 1.6, -0.1, 0.5); h.rot('neck1', 0.1).rot('head', -0.3).rot('jaw', 0.3); return 12; }
  h.bt.pitch = 2.55 + b * 0.35; h.seat('front', 0.92, 0); h.leg('fL', 2.5 + b * 0.3, 0.0).leg('fR', 2.5 + b * 0.3, 0.0); h.leg('hL', -0.3 + sin(t * 5) * 0.4, 0.35, 0.3).leg('hR', -0.3 - sin(t * 5) * 0.4, 0.15, 0.3); h.rot('neck1', -0.75).rot('neck2', -0.6).rot('head', -0.5).rot('jaw', 0.2).rot('earL', -0.8).rot('earR', -0.8);
  return 12;
}
/** menu poses */
function show(h, av) {
  const t = h.time; if (av.style === 1) { h.bt.pitch = -0.62 + sin(t * 2) * 0.05; h.seat('hind', 0.95, -0.5); h.foot('hL', 0.03, 0, 0.22).foot('hR', -0.03, 0, 0.1); h.leg('fL', 0.9 + sin(t * 5) * 0.3, 0.7).leg('fR', 0.8 - sin(t * 5) * 0.3, 0.9); h.rot('neck1', 0.2).rot('head', 0.1).rot('jaw', 0.35 + 0.1 * sin(t * 14)); }
  else if (av.style === 2) { h.bt.pitch = 1.57 * 2 * 0; h.bt.y = -1.0; h.bt.roll = 1.5; for (const [i, l] of LEGS.entries()) h.leg(l, sin(t * 3 + i) * 0.1, 0.25); h.rot('jaw', 0.4); h.lick = 0.6; }
  else idle(h, av);
}
