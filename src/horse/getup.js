// How a horse gets back on its feet. Roughly ordered from "vet-approved" to "file a police report".
// Each entry: { name, dur, wild, setup(ctx) -> state, tick(t01, dt, ctx) }.
// ctx: { h (Horse), rag, scene, group, sfx(name,vol,rate), pose(fn), blend(w), t (seconds), fx }
import * as THREE from 'three';
import { Kit } from '../core/kit.js';
import { clamp, lerp, smooth, smoothstep as ss, easeOutBack, easeOutBounce } from '../core/util.js';
import { LEGS } from './rig.js';
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const glowMat = (c, o = 0.35) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
const stand = (h) => { for (const l of LEGS) h.foot(l, 0, 0, 0); };
/** lying on its belly, legs folded underneath */
const sternal = (h, k = 1) => { h.bt.y = -0.86 * k; for (const l of LEGS) l[0] === 'f' ? h.leg(l, 0.55 * k, 1.35 * k) : h.leg(l, 0.75 * k, 1.35 * k, 0.2 * k); h.rot('neck1', 0.1).rot('head', -0.05); };
const limp = (h) => { for (const [i, l] of LEGS.entries()) h.leg(l, 0.1 - i * 0.05, 0.35, 0.05); h.rot('neck1', 0.35).rot('neck2', 0.2).rot('head', 0.3).rot('jaw', 0.45).rot('tail1', -0.4); h.lick = 0.7; };
const add = (c, k, o) => { const m = k.mesh(o); c.group.add(m); return m; };
const once = (c, key, t, at, fn) => { if (t >= at && !c.done[key]) { c.done[key] = 1; fn(); } };

export const GETUPS = [
  { name: 'The Professional', wild: 0, dur: 2.2, tick(t, dt, c) { // how a real horse stands: roll up, fores out, heave
    c.blend(1 - ss(0.05, 0.35, t)); c.pose((h) => {
      if (t < 0.45) sternal(h); else { const f = ss(0.45, 0.68, t), b = ss(0.62, 0.86, t); h.bt.pitch = -0.62 * f * (1 - b); h.bt.y = lerp(-0.86, -0.02, b * 0.55 + f * 0.45); h.foot('fL', 0.05, 0, 0.35 * (1 - b), f).foot('fR', -0.05, 0, 0.22 * (1 - b), f); if (b > 0) h.foot('hL', 0.05, 0, 0, b).foot('hR', -0.05, 0, 0, b); for (const l of ['hL', 'hR']) h.leg(l, 0.75 * (1 - b), 1.35 * (1 - b)); h.rot('neck1', -0.35 * f * (1 - b)).rot('head', 0.2 * f * (1 - b)); }
      if (t > 0.86) { const s = Math.sin(t * 90) * (1 - t) * 4; h.bt.roll = s * 0.09; h.rot('neck1', 0, 0, s * 0.2).rot('head', 0, 0, -s * 0.4); } });
    once(c, 'a', t, 0.5, () => c.sfx('snort')); once(c, 'b', t, 0.68, () => c.sfx('hoof_hard')); once(c, 'c', t, 0.8, () => c.sfx('hoof_hard')); } },
  { name: 'Walk It Off', wild: 0, dur: 1.5, tick(t, dt, c) {
    c.blend(1 - ss(0, 0.4, t)); c.pose((h) => { const b = ss(0.25, 0.7, t); h.bt.y = lerp(-0.7, 0, b); h.bt.roll = 0.25 * (1 - b); for (const l of LEGS) h.foot(l, 0, 0, 0, 1); const w = ss(0.6, 0.75, t) * (1 - ss(0.95, 1, t)); h.rot('neck1', 0.4 * (1 - b), 0.5 * Math.sin(t * 30) * w).rot('head', 0.2, 0.3 * Math.sin(t * 30) * w); });
    once(c, 'a', t, 0.3, () => c.sfx('hoof_hard')); once(c, 'b', t, 0.62, () => c.sfx('snort')); } },
  { name: 'Kip-Up', wild: 1, dur: 1.35, tick(t, dt, c) { // on the back, wind up, pop
    c.blend(1 - ss(0, 0.22, t)); const j = ss(0.45, 0.78, t); c.pose((h) => { h.bt.pitch = -PI * (1 - j) ; h.bt.y = lerp(-0.72, 0, j) + Math.sin(j * PI) * 1.15; const w = ss(0.2, 0.42, t) * (1 - j); for (const l of LEGS) h.leg(l, l[0] === 'f' ? 1.1 * w : 1.5 * w, 0.8 * w); if (t > 0.78) { h.bt.y = -0.25 * (1 - ss(0.78, 0.95, t)); stand(h); } h.rot('neck1', 0.5 * (1 - j)); });
    once(c, 'a', t, 0.46, () => c.sfx('whoosh')); once(c, 'b', t, 0.78, () => c.sfx('land_clean2')); } },
  { name: 'Breakdancer', wild: 1, dur: 2.0, tick(t, dt, c) {
    c.blend(1 - ss(0, 0.2, t)); const s = ss(0.1, 0.35, t), o = ss(0.68, 0.9, t); c.pose((h) => { h.bt.yaw = t * t * PI * 9 * (1 - o) + o * PI * 8; h.bt.roll = PI * (1 - o); h.bt.y = lerp(-0.7, 0, o) + Math.sin(o * PI) * 0.7; for (const [i, l] of LEGS.entries()) h.leg(l, Math.sin(t * 26 + i * PI / 2) * 0.8 * s * (1 - o), 0.35 * (1 - o), 0.75 * s * (1 - o)); if (o >= 1) stand(h); }); c.h.b.yaw = c.h.bt.yaw;
    once(c, 'a', t, 0.1, () => c.sfx('whoosh')); once(c, 'a2', t, 0.35, () => c.sfx('whoosh', 1, 1.3)); once(c, 'b', t, 0.9, () => c.sfx('land_perfect')); } },
  { name: 'Alien Abduction', wild: 3, dur: 4.2, setup(c) {
    const k = new Kit(); k.ball(1.9, 0x98a6b4, [0, 0, 0], 0, [1, 0.2, 1]); k.ball(1.5, 0x5d6a78, [0, -0.16, 0], 0, [1, 0.16, 1]); k.dome(0.78, 0x6ff0c0, [0, 0.25, 0], 0, [1, 0.9, 1], 0.5); k.ball(0.24, 0x55c04a, [0, 0.62, 0], 0, [0.85, 1.15, 0.85], 0.3); for (const x of [-1, 1]) k.ball(0.07, 0x060606, [x * 0.1, 0.66, 0.18], [0, 0, x * 0.5], [1, 1.5, 0.6]);
    for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; k.ball(0.09, [0xff4d3d, 0xffe14d, 0x4dd2ff][i % 3], [Math.cos(a) * 1.72, 0, Math.sin(a) * 1.72], 0, 1, 2); }
    c.ship = add(c, k, { rough: 0.2, metal: 0.5 }); c.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.55, 6, 24, 1, true), glowMat(0x7dffb0, 0.28)); c.beam.position.y = 3; c.group.add(c.beam); c.rings = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 28), glowMat(0xc8ffe0, 0.6)); m.rotation.x = PI / 2; c.group.add(m); return m; }); c.sfx('ufo', 1); },
    tick(t, dt, c) {
      const inn = easeOutBack(ss(0, 0.16, t)), out = ss(0.88, 1, t); c.ship.position.set(lerp(-26, 0, inn) + out * out * 40, lerp(16, 6.1, inn) + out * out * 14 + Math.sin(c.t * 3) * 0.12, 0); c.ship.rotation.y = c.t * 2.4; c.ship.rotation.z = (1 - inn) * 0.6 - out * 0.7;
      const bm = ss(0.17, 0.22, t) * (1 - ss(0.83, 0.88, t)); c.beam.scale.set(bm, 1, bm); c.beam.visible = bm > 0.01; c.beam.material.opacity = 0.22 + 0.08 * Math.sin(c.t * 30); c.rings.forEach((r, i) => { const q = (c.t * 0.7 + i / 5) % 1; r.position.y = q * 5.6; r.scale.setScalar(lerp(1.5, 0.75, q) * bm + 0.001); });
      const up = ss(0.24, 0.5, t), dn = ss(0.62, 0.84, t); c.blend(1 - ss(0.26, 0.48, t)); c.pose((h) => { h.bt.y = up * 2.3 * (1 - easeOutBounce(dn)); h.bt.yaw = ss(0.3, 0.8, t) * PI * 4; h.bt.roll = 0.5 * up * (1 - dn) * Math.sin(c.t * 2); if (dn < 1) for (const [i, l] of LEGS.entries()) h.leg(l, Math.sin(c.t * 5 + i * 2) * 0.35 * (1 - dn), 0.4 * (1 - dn), 0.25 * (1 - dn)); else stand(h); h.rot('neck1', -0.3 * up * (1 - dn), Math.sin(c.t * 3) * 0.4 * (1 - dn)).rot('jaw', 0.4 * (1 - dn)); }); c.h.b.yaw = c.h.bt.yaw;
      once(c, 'm', t, 0.4, () => c.sfx('panic', 0.7, 1.15)); once(c, 'l', t, 0.75, () => c.sfx('land_clean1')); } },
  { name: 'Construction Crew', wild: 2, dur: 3.4, setup(c) {
    const k = new Kit(); k.tube([[0, 0.55, 0], [0, 30, 0]], 0.03, 0x2b2d33, 2); k.box(0.34, 0.4, 0.22, 0xffc21a, [0, 0.42, 0]); k.torus(0.2, 0.05, 0xb9bec6, [0, 0.06, 0], [0, 0, -2.2], 1, PI * 1.5); c.hook = add(c, k, { rough: 0.35, metal: 0.4 }); const s = new Kit(); s.torus(0.42, 0.055, 0xff7a1a, [0, 0, 0], [0, 0, 0], [0.95, 1.0, 3]); s.tube([[-0.25, 0.32, 0], [0, 0.75, 0], [0.25, 0.32, 0]], 0.02, 0xff7a1a, 8); c.sling = add(c, s); c.sfx('crane'); },
    tick(t, dt, c) {
      const d = ss(0, 0.2, t), u = ss(0.28, 0.55, t), l = ss(0.68, 0.88, t), bye = ss(0.9, 1, t), y = lerp(0.1, 1.5, u) * (1 - l), sw = Math.sin(c.t * 2.6) * 0.18 * u * (1 - l); c.blend(1 - ss(0.28, 0.5, t));
      c.pose((h) => { h.bt.y = u > 0 ? y - 0.1 * (1 - l) : 0; h.bt.pitch = sw; if (l < 0.98) for (const [i, q] of LEGS.entries()) h.leg(q, 0.05 + sw + 0.05 * Math.sin(c.t * 4 + i), 0.18 * (1 - l), 0.04); else stand(h); h.rot('neck1', 0.65 * (1 - l)).rot('head', 0.3 * (1 - l)).rot('jaw', 0.3 * (1 - l)); });
      const hy = COMY + (u > 0 ? y : 0) + 0.35; c.sling.position.set(0, hy - 0.42, 0); c.sling.visible = t > 0.22 && t < 0.9; c.hook.position.set(0, hy + 0.35 + (1 - d) * 14 + bye * 16, 0); once(c, 'b', t, 0.5, () => c.sfx('crane', 0.7, 0.9)); once(c, 'l', t, 0.86, () => c.sfx('land_metal')); } },
  { name: 'Divine Intervention', wild: 2, dur: 3.6, setup(c) {
    c.ray = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.9, 14, 24, 1, true), glowMat(0xffe9a8, 0.3)); c.ray.position.y = 7; c.group.add(c.ray); const k = new Kit(); k.torus(0.36, 0.045, 0xffe28a, [0, 0, 0], [PI / 2, 0, 0], 1, PI * 2, 1.6); c.halo = add(c, k); const w = new Kit(); for (let i = 0; i < 9; i++) w.at([0, 0, -i * 0.05], [0, 0.35 + i * 0.1, 1.05 - i * 0.14], () => w.ball(0.12, 0xffffff, [0.55 - i * 0.03, 0, 0], 0, [4 - i * 0.22, 0.16, 0.8], 0.25)); c.wL = add(c, w); c.wR = c.wL.clone(); c.group.add(c.wR); c.wR.scale.x = -1; c.sfx('choir'); },
    tick(t, dt, c) {
      const on = ss(0, 0.14, t) * (1 - ss(0.9, 1, t)), up = ss(0.14, 0.5, t), dn = ss(0.66, 0.9, t), y = up * 1.7 * (1 - dn); c.ray.material.opacity = 0.32 * on; c.ray.rotation.y = c.t * 0.4; c.blend(1 - ss(0.16, 0.46, t));
      c.pose((h) => { h.bt.y = y + Math.sin(c.t * 3) * 0.06 * up; h.bt.pitch = -0.35 * up * (1 - dn); if (dn < 1) { h.leg('fL', 0.75 * up * (1 - dn), 0.9 * (1 - dn)).leg('fR', 0.6 * up * (1 - dn), 1.1 * (1 - dn)).leg('hL', -0.4 * (1 - dn), 0.2 * (1 - dn)).leg('hR', -0.2 * (1 - dn), 0.3 * (1 - dn)); } else stand(h); h.rot('neck1', -0.25 * up * (1 - dn)).rot('head', -0.25 * up * (1 - dn)); });
      const fl = Math.sin(c.t * 7) * 0.35, k = ss(0.12, 0.3, t) * (1 - ss(0.86, 0.96, t)); for (const [m, s] of [[c.wL, 1], [c.wR, -1]]) { m.position.set(0.14 * s, 1.5 + y, 0.12); m.rotation.z = fl * s; m.scale.set(s * k + 0.001 * s, k + 0.001, k + 0.001); } c.halo.position.set(0, 2.5 + y, 0.95); c.halo.scale.setScalar(k + 0.001); } },
  { name: 'Hoof Inflation', wild: 2, dur: 3.0, tick(t, dt, c) {
    const u = ss(0.05, 0.42, t), pop = ss(0.62, 0.95, t), s = 1 + 0.75 * u * (1 - ss(0.62, 0.78, t)); c.blend(1 - ss(0.12, 0.4, t)); c.h.off.scale.set(s, lerp(1, s, 0.75), lerp(1, s, 0.5)); c.h.off.position.y = -1.15 * lerp(1, s, 0.75);
    c.pose((h) => { const f = u * (1 - pop); h.bt.y = f * 1.9 + Math.sin(c.t * 4) * 0.08 * f; h.bt.roll = Math.sin(c.t * 2.5) * 0.25 * f + (pop > 0 && pop < 1 ? Math.sin(pop * 40) * 0.6 * (1 - pop) : 0); h.bt.yaw = pop > 0 ? pop * PI * 6 : 0; if (pop < 1) for (const l of LEGS) h.leg(l, 0, 0, 0.85 * f); else stand(h); h.rot('neck1', -0.2 * f).rot('jaw', 0.5 * f); }); c.h.b.yaw = c.h.bt.yaw;
    once(c, 'i', t, 0.05, () => c.sfx('inflate')); once(c, 'p', t, 0.62, () => c.sfx('inflate', 1, 1.5)); once(c, 'l', t, 0.93, () => c.sfx('land_clean3')); }, end(c) { c.h.off.scale.set(1, 1, 1); c.h.off.position.y = -1.15; } },
  { name: 'Mail-Order Spring', wild: 2, dur: 2.0, setup(c) { const pts = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * PI * 14; pts.push([Math.cos(a) * 0.42, i / 90, Math.sin(a) * 0.42]); } const k = new Kit(); k.tube(pts, 0.05, 0xd8232b, 140); k.cyl(0.6, 0.6, 0.04, 0xffc21a, [0, 1.0, 0]); c.spr = add(c, k, { rough: 0.3, metal: 0.3 }); const b = new Kit(); b.box(1.2, 0.14, 1.2, 0x7a4f2a, [0, 0.03, 0]); b.text('AWNRY MAIL ORDER', 1.0, 0.11, '#fff', '#7a4f2a', [0, 0.03, 0.605]); c.box = add(c, b); },
    tick(t, dt, c) {
      const go = t > 0.3, q = go ? (t - 0.3) / 0.7 : 0, y = go ? Math.abs(Math.sin(q * PI * 2.5)) * 2.6 * (1 - q) ** 1.6 : 0, sp = go ? lerp(0.15, 0, ss(0.75, 1, q)) + Math.min(y, 2.2) * (1 - ss(0.5, 0.7, q)) : 0.12; c.spr.scale.set(1, Math.max(0.03, sp), 1); c.spr.position.y = 0.06; c.spr.visible = q < 0.72; c.box.visible = q < 0.9; c.blend(1 - ss(0.3, 0.42, t));
      c.pose((h) => { h.bt.y = y; h.bt.roll = q < 0.45 ? q / 0.45 * PI * 2 : 0; if (y > 0.15) for (const l of LEGS) h.leg(l, l[0] === 'f' ? 0.5 : -0.4, 0.25, 0.35); else { stand(h); h.bt.y = -0.12 * (1 - q); } h.rot('jaw', 0.4 * (1 - q)); }); if (q < 0.45) c.h.b.roll = c.h.bt.roll; else if (c.h.b.roll > PI) c.h.b.roll -= PI * 2;
      once(c, 'b', t, 0.3, () => c.sfx('boing')); once(c, 'b2', t, 0.58, () => c.sfx('boing', 0.7, 1.2)); once(c, 'b3', t, 0.86, () => c.sfx('boing', 0.5, 1.4)); } },
  { name: 'CLEAR!', wild: 1, dur: 2.6, setup(c) { const mk = () => { const k = new Kit(); k.box(0.3, 0.2, 0.05, 0xd8dde2, [0, 0, 0]); k.box(0.2, 0.05, 0.08, 0x23252b, [0, 0, 0.09]); k.box(0.12, 0.05, 0.004, 0xff3b30, [0, 0.06, 0.028], 0, 1); return add(c, k); }; c.p1 = mk(); c.p2 = mk(); c.flash = new THREE.PointLight(0x9fd8ff, 0, 9); c.flash.position.y = 1.2; c.group.add(c.flash); },
    tick(t, dt, c) {
      const hit = [0.24, 0.5, 0.72], near = Math.max(...hit.map((x) => 1 - clamp(Math.abs(t - x) / 0.07))), bye = ss(0.8, 0.95, t), z = 0.6 + (1 - near) * 0.7 + bye * 8; for (const [p, s] of [[c.p1, 1], [c.p2, -1]]) { p.position.set(s * z, 0.55 + bye * 2, 0.2 * s); p.rotation.y = s * PI / 2; }
      let j = 0; hit.forEach((x, i) => { const d = t - x; if (d > 0 && d < 0.14) j = Math.max(j, Math.sin(d / 0.14 * PI) * (0.6 + i * 0.35)); once(c, 'z' + i, t, x - 0.1, () => c.sfx('zap', 1, 1 + i * 0.12)); }); c.flash.intensity = hit.some((x) => t > x && t < x + 0.05) ? 80 : 0;
      const u = ss(0.72, 0.88, t); c.blend(1 - ss(0.72, 0.8, t)); c.h.overPos.y += 0; c.jolt(j * 0.7 * (1 - u)); c.pose((h) => { h.bt.y = -0.5 * (1 - u) + Math.sin(u * PI) * 0.7; if (u < 1) for (const l of LEGS) h.leg(l, 0, -0.1, 0.45 * (1 - u)); else stand(h); const s = u >= 1 ? Math.sin(c.t * 60) * (1 - t) * 0.6 : 0; h.bt.roll = s * 0.1; h.rot('neck1', -0.3 * (1 - u), 0, s).rot('jaw', 0.5 * (1 - u)); }); } },
  { name: 'Poultry Assistance', wild: 2, dur: 3.6, setup(c) { c.hens = Array.from({ length: 9 }, (_, i) => { const k = new Kit(), col = [0xf7f3ea, 0xb5602a, 0x3a2a24][i % 3]; k.ball(0.15, col, [0, 0.18, 0], 0, [0.85, 0.9, 1.2]); k.ball(0.075, col, [0, 0.35, 0.13]); k.cone(0.025, 0.06, 0xf0a020, [0, 0.345, 0.215], [PI / 2, 0, 0], 6); k.ball(0.03, 0xd8232b, [0, 0.43, 0.12], 0, [0.4, 1, 1.4]); for (const x of [-1, 1]) { k.ball(0.09, col, [x * 0.12, 0.19, -0.02], 0, [0.35, 0.8, 1.3]); k.ball(0.011, 0x060606, [x * 0.06, 0.37, 0.175]); } for (const x of [-0.05, 0.05]) k.cyl(0.012, 0.012, 0.1, 0xf0a020, [x, 0.04, 0]); const m = add(c, k); m.userData.a = i / 9 * PI * 2; return m; }); c.sfx('chicken'); },
    tick(t, dt, c) {
      const inn = ss(0, 0.25, t), u = ss(0.3, 0.55, t), d = ss(0.7, 0.85, t), bye = ss(0.86, 1, t), y = 0.55 * u * (1 - d); c.hens.forEach((m, i) => { const a = m.userData.a, r = lerp(7, 0.55, inn) + bye * 8, zz = Math.sin(a) * r * 1.6; m.position.set(Math.cos(a) * r, Math.abs(Math.sin(c.t * 14 + i)) * (0.12 * (1 - inn) + bye * 0.2), zz); m.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)) + (bye > 0 ? PI : 0); if (u > 0 && d < 1) m.rotation.y = 0; m.scale.setScalar(1.25); });
      c.blend(1 - ss(0.32, 0.55, t)); c.pose((h) => { h.bt.y = y + Math.sin(c.t * 22) * 0.025 * u * (1 - d) - 0.25 * (1 - d); h.bt.roll = Math.sin(c.t * 9) * 0.06 * (1 - d); if (d < 1) for (const [i, l] of LEGS.entries()) h.leg(l, Math.sin(c.t * 6 + i) * 0.15, 0.5 * (1 - d), 0.15); else stand(h); h.rot('neck1', 0, Math.sin(c.t * 5) * 0.4 * (1 - d)); }); once(c, 'k', t, 0.4, () => c.sfx('chicken', 0.8, 1.2)); once(c, 'k2', t, 0.86, () => c.sfx('chicken', 1, 0.9)); } },
  { name: 'Be Kind, Rewind', wild: 2, dur: 1.9, setup(c) { c.sfx('whoosh', 1, 0.6); c.fx?.('rewind', 1); }, tick(t, dt, c) { // plays the actual bail backwards
    const H = c.rag.hist, n = H.length, k = ss(0, 0.8, t); if (n > 2 && t < 0.8) { c.rag.apply(H[Math.max(0, Math.floor((1 - k) * (n - 1)))]); c.h.over = 1; } else c.blend(1 - ss(0.8, 0.96, t)); c.pose((h) => stand(h)); c.fx?.('rewind', t < 0.9 ? 1 : 0); once(c, 'w', t, 0.3, () => c.sfx('ui_back', 1, 0.7)); once(c, 'w2', t, 0.55, () => c.sfx('ui_back', 1, 0.9)); }, end(c) { c.fx?.('rewind', 0); } },
  { name: 'Hand of the Player', wild: 3, dur: 2.8, setup(c) { // an enormous hand from above picks up its toy
    const k = new Kit(), s = 0xe0a37c; k.box(1.1, 0.38, 1.0, s, [0, 1.1, 0]); k.cyl(0.42, 0.5, 9, s, [0, 5.7, 0], 0, 16); k.cyl(0.62, 0.62, 4, 0xc4262e, [0, 6.8, 0], 0, 16); for (let i = 0; i < 4; i++) { k.tube([[-0.42 + i * 0.28, 1.05, 0.45], [-0.42 + i * 0.28, 0.75, 0.72], [-0.42 + i * 0.28, 0.25, 0.6], [-0.42 + i * 0.28, 0.0, 0.42]], 0.13, s, 14); k.ball(0.13, s, [-0.42 + i * 0.28, 0, 0.42]); } k.tube([[0, 1.05, -0.45], [0, 0.65, -0.72], [0, 0.1, -0.45]], 0.16, s, 12); k.ball(0.16, s, [0, 0.1, -0.45]); c.hand = add(c, k, { rough: 0.6 }); c.hand.rotation.y = PI / 2; },
    tick(t, dt, c) {
      const d = ss(0, 0.25, t), u = ss(0.33, 0.5, t), l = ss(0.62, 0.78, t), bye = ss(0.84, 1, t), y = 1.6 * u * (1 - l); c.hand.position.set(0, 0.95 + y + (1 - d) * 11 + bye * 12, -0.1); c.blend(1 - ss(0.34, 0.5, t)); const sh = u * (1 - l) * Math.sin(c.t * 24);
      c.pose((h) => { h.bt.y = y; h.bt.roll = sh * 0.14; h.bt.pitch = sh * 0.06; if (l < 1) for (const [i, q] of LEGS.entries()) h.leg(q, sh * 0.3 * (i % 2 ? 1 : -1), 0.12, 0.05); else stand(h); h.rot('neck1', 0, sh * 0.3).rot('head', 0, sh * 0.3); }); once(c, 'w', t, 0.02, () => c.sfx('whoosh', 1, 0.5)); once(c, 'l', t, 0.77, () => c.sfx('land_wood', 1, 0.8)); once(c, 'n', t, 0.45, () => c.sfx('panic', 0.6, 1.3)); } },
];
const COMY = 1.15;
/** wildness 0 realistic only .. 3 anything. Repeats are avoided per horse. */
export function pickGetup(level, last, r = Math.random) {
  const pool = GETUPS.map((g, i) => i).filter((i) => i !== last && (level >= 3 ? true : level <= 0 ? GETUPS[i].wild === 0 : GETUPS[i].wild <= level));
  const w = pool.map((i) => (level >= 3 ? [0.6, 1, 1.2, 1.3][GETUPS[i].wild] : 1)); let x = r() * w.reduce((a, b) => a + b, 0); for (let k = 0; k < pool.length; k++) if ((x -= w[k]) <= 0) return pool[k]; return pool[0];
}
export class GetUp {
  constructor(i, h, rag, scene, sfx, fx) {
    this.def = GETUPS[i]; this.i = i; const g = new THREE.Group(); g.position.copy(h.group.position); g.quaternion.copy(h.group.quaternion); scene.add(g);
    this.c = { h, rag, scene, group: g, sfx, fx, t: 0, done: {}, blend: (w) => { h.over = w; }, jolt: (y) => { h.overPos.y = this.base + y; }, pose: (fn) => { h.begin(); fn(h); } }; this.base = h.overPos.y; h.over = 1; this.def.setup?.(this.c);
  }
  update(dt, speed = 1) { const c = this.c; c.t += dt * speed; const t = Math.min(1, c.t / this.def.dur); c.h.lick = 0; this.def.tick(t, dt, c); c.h.update(dt, 22); if (t >= 1) { this.end(); return true; } return false; }
  end() { if (this.dead) return; this.dead = true; this.def.end?.(this.c); this.c.h.over = 0; this.c.group.parent?.remove(this.c.group); this.c.group.traverse((o) => { o.geometry?.dispose?.(); }); }
}
