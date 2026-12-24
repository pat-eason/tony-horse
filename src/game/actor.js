// One horse in the world: physics (Rider) + body (Horse) + ragdoll + get-up + voice + effects.
import { LOOSE } from '../world/matinfo.js'; import * as THREE from 'three'; import { Rider } from './player.js'; import { Horse } from '../horse/rig.js'; import { animate, newAV, A, hoofPhases } from '../horse/anim.js'; import { Ragdoll } from '../horse/ragdoll.js'; import { GetUp, GETUPS, pickGetup } from '../horse/getup.js'; import { Talker } from '../horse/talk.js'; import { audio } from '../core/audio.js'; import { emptyPad } from '../core/input.js'; import { clamp, pick, damp } from '../core/util.js';
const V = () => new THREE.Vector3(), t1 = V(), t2 = V(), Yq = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
const QUIPS = { any: ['I meant to do that.', 'Ow. My everything.', 'Nobody saw that. Right?', 'Neigh problem.', 'Tell my mane I love her.', 'That is going on the tape.', 'Not the glue factory. I can walk. Look.', 'Ten out of hen.', 'I have made a hoof of myself.', 'Rub some oats on it.', 'I am more glue than horse at this point.', 'Gravity is a trot of lies.', 'My vet has a boat because of me.'], wall: ['Who put a wall there?', 'I did not whinny that one.'], hit: ['I had the right of neigh!', 'Horn please!', 'That is a hoof and run!'], grind: ['The rail and I disagree.'], manual: ['Two legs bad.'] };
let blobTex; const blobMat = () => { if (!blobTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(0.5, 'rgba(0,0,0,.38)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); blobTex = new THREE.CanvasTexture(c); } return new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false }); };
export class Actor {
  constructor({ stage, cfg, spawn, on = () => {}, name, wild = 3, local = true }) {
    this.stage = stage; this.cfg = cfg; this.name = name || cfg.name; this.on = on; this.local = local; this.wild = wild; this.phase = 'ride'; this.focus = V(); this.h = new Horse(cfg); stage.scene.add(this.h.group); this.rag = new Ragdoll(this.h); this.pan = 0; this.amb = new THREE.Color(1, 1, 1); this.ambT = 0; this.last = -1; this.legs = [0, 0, 0, 0]; this.vol = local ? 1 : 0.35;
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.6).rotateX(-Math.PI / 2), blobMat()); this.blob.renderOrder = 1; stage.scene.add(this.blob); this.talk = new Talker(this.h, (q, p) => audio.voice(q, p * (1.25 - 0.3 * (cfg.shape?.scale ?? 1)) * (cfg.shape?.leg < 0.75 ? 1.35 : 1), 0.42 * this.vol));
    this.rider = new Rider({ stage, cfg, spawn, on: (n, d) => this.ev(n, d) }); this.pose(1 / 60); this.place(); this.h.resetSprings?.();
  }
  get group() { return this.h.group; }
  sfx(n, vol = 1, rate = 1) { audio.play(n, { vol: vol * this.vol, rate, pan: this.pan }); }
  say(t, o) { this.talk.say(t, o); this.on('say', t); }
  ev(n, d) {
    const r = this.rider, fx = this.stage.fx, v = this.vol, soft = LOOSE;
    switch (n) {
      case 'ollie': audio.play('pop', { vol: 0.75 * v, rate: 0.92 + Math.random() * 0.1, pan: this.pan }); if (soft[d.surf]) fx.dust(r.pos, 6, soft[d.surf]); break;
      case 'trick': audio.play('whoosh', { vol: 0.3 * v, rate: 1.4, pan: this.pan }); break;
      case 'caught': audio.play('hoof_hard', { vol: 0.35 * v, rate: 1.5, pan: this.pan }); break;
      case 'specialTrick': this.sfx('whinny', 0.8); break;
      case 'land': audio.land(d.quality, d.surf, d.impact * v, d.height, this.pan); if (soft[d.surf]) fx.dust(r.pos, 5 + d.impact * 1.2, soft[d.surf], 1 + d.impact / 22); else if (d.impact > 6) fx.dust(r.pos, 5, '#c9c4ba', 0.7); if (d.surf === 'water') { fx.water(r.pos, 24); this.sfx('splash', 0.8); } break;
      case 'revert': audio.play('grind_wood', { vol: 0.35 * v, rate: 1.7, from: 0.2, pan: this.pan }); fx.dust(r.pos, 6, '#cfcac0', 0.7); break;
      case 'grind': audio.play(d.type === 'wood' ? 'land_wood' : 'land_metal', { vol: 0.6 * v, rate: 1.25, pan: this.pan }); break;
      case 'lip': audio.play('land_metal', { vol: 0.5 * v, pan: this.pan }); break;
      case 'wallride': this.sfx('land_wood', 0.6); break;
      case 'bump': if (d.s > 3) this.sfx('hoof_hard', 0.6, 0.7); break;
      case 'bail': this.bail(d); break;
      case 'fell': this.sfx('splash', 0.4, 0.7); break;
      case 'respawn': this.endBail(); this.place(); this.h.resetSprings?.(); break;
    }
    this.on(n, d);
  }
  bail(d) {
    this.phase = 'rag'; this.why = d.why; this.talk.stop(); this.place(); this.rag.start(d.vel, d.spin); this.rag.settle(this.stage); this.focus.copy(this.rider.pos); this.focus.y += 1; this.slam = 0; this.sfx('bail', 1); this.sfx('panic', 0.55, 1 + Math.random() * 0.2); this.mash = 0; if (this.rider.special) this.sfx('ooh', 0.7);
  }
  endBail() { if (this.phase === 'ride') return; this.up?.end(); this.up = null; this.phase = 'ride'; this.h.over = 0; this.h.mouth = 0; }
  frame(dt, pad) {
    const r = this.rider, S = this.stage; pad ||= emptyPad(); r.frame(dt, pad); this.ambT -= dt; if (this.ambT < 0) { this.ambT = 0.12; S.lightAt(this.phase === 'ride' ? r.pos : this.focus, this.amb); } C.copy(this.h.amb?.value || this.amb); this.h.setAmbient(C.lerp(this.amb, 1 - Math.exp(-6 * dt)));
    if (this.phase === 'ride') { this.pose(dt); this.place(); this.loops(dt); }
    else if (this.phase === 'rag') {
      this.h.mouth = 0.6 + 0.4 * Math.sin(this.rag.t * 30); this.rag.step(dt, S); if ((this.under = (this.under || 0) + 1) % 6 === 0) { const up = S.rescue(this.rag.center); if (up) this.rag.shift(t1.set(0, up.p.y + 0.6 - this.rag.center.y, 0)); const L = S.B?.limit, c = this.rag.center; if (L && (c.x < L[0] || c.x > L[2] || c.z < L[1] || c.z > L[3])) this.rag.shift(t1.set(clamp(c.x, L[0] + 0.8, L[2] - 0.8) - c.x, 0, clamp(c.z, L[1] + 0.8, L[3] - 0.8) - c.z)); } this.h.update(dt, 22); this.focus.lerp(this.rag.center, 1 - Math.exp(-10 * dt)); if (this.rag.impact > 3.5 && this.rag.t - this.slam > 0.12) { this.slam = this.rag.t; const k = clamp(this.rag.impact / 14); this.sfx(k > 0.5 ? 'bail' : 'hoof_dirt', 0.35 + k * 0.6, 1.1 - k * 0.3); S.fx.dust(this.rag.center.clone().setY(this.rag.center.y - 0.4), 4 + k * 10, '#bcae96', 0.8 + k); this.on('slam', k); }
      if (pad.pressed.ollie || pad.pressed.flip) this.mash++; if (this.rag.center.y < S.killY) { this.endBail(); r.respawn(true); return; } if (this.rag.still > 0.3 || this.rag.t > (this.mash > 1 ? 1.3 : 3.6)) this.rise();
    } else if (this.phase === 'up') { this.h.mouth = damp(this.h.mouth, 0, 4, dt); if (this.up.update(dt, 1 + Math.min(0.8, this.mash * 0.12))) this.risen(); else if (pad.pressed.ollie) this.mash++; }
    this.shade();
  }
  /** move the body's anchor under the pile of horse, then hand over to a get-up */
  rise() {
    const g = this.h.group, c = this.rag.center.clone(), hit = this.stage.ground(c, 0.4, 6), s = this.rider.safe; let ry = Math.atan2(this.rag.fwd.x, this.rag.fwd.z); this.upAt = hit && hit.n.y > 0.75 && this.stage.surfOK?.(hit) !== false ? hit.p.clone() : null; if (!this.upAt) { const q = this.stage.ground(c.clone().lerp(s.pos, 0.3), 1, 8); this.upAt = q && q.n.y > 0.75 ? q.p.clone() : s.pos.clone(); }
    this.moveTo = null; const base = hit ? hit.p : this.upAt; g.position.copy(base); g.quaternion.setFromAxisAngle(UP, ry); g.updateMatrixWorld(true); this.rag.apply(); this.upRy = ry; const i = this.forceUp ?? pickGetup(this.wild, this.last); this.last = i; this.h.trick.identity(); this.up = new GetUp(i, this.h, this.rag, this.stage.scene, (n, v, q) => this.sfx(n, v, q), (k, v) => this.on(k, v), this.stage.fx); this.phase = 'up'; this.on('getup', { i, name: GETUPS[i].name, wild: GETUPS[i].wild }); this.focus.copy(base); this.focus.y += 0.9; this.base = base;
  }
  risen() {
    this.up = null; this.phase = 'ride'; this.h.over = 0; const p = this.base.distanceTo(this.upAt) > 0.6 ? this.upAt : this.base; this.rider.recover(p, this.upRy); this.h.resetSprings?.(); this.place(); this.on('risen', this.last); if (this.local && Math.random() < 0.55) this.say(pick([...(QUIPS[this.why] || []), ...QUIPS.any]));
  }
  pose(dt) { this.talk.update(dt); if (!this.talk.talking) { const s = this.rider.state; this.h.mouth = Math.max(this.h.mouth, s === 'rail' ? 0.12 : this.rider.special && s === 'air' ? 0.35 : 0); } animate(this.h, this.rider.av, dt); }
  place() { const r = this.rider, g = this.h.group; g.position.copy(r.pos); g.quaternion.copy(r.quat); this.h.trick.copy(r.trickQ); if (this.phase === 'ride') { this.focus.copy(r.pos); this.focus.y += 1; } }
  loops(dt) {
    const r = this.rider, fx = this.stage.fx, id = this.name, sp = r.vel.length(), L = this.local;
    if (r.state === 'rail') { const w = r.rail.r.type === 'wood'; if (L) audio.loop('grind' + id, w ? 'grind_wood' : 'grind_metal', 0.42, 0.8 + sp / 26); if (!w && Math.random() < dt * 90) fx.sparks(r.pos, 2, r.vel); else if (w && Math.random() < dt * 20) fx.dust(r.pos, 1, '#b99b74', 0.6); } else if (L) audio.stopLoop('grind' + id);
    if ((r.state === 'ground' || r.state === 'manual' || r.state === 'wall') && sp > 0.8) { const O = hoofPhases(sp), a = r.av, glide = r.state === 'ground' && a.push < 0.4, soft = r.surf !== 'soft' && LOOSE[r.surf]; for (let i = 0; i < 4; i++) { const p = (((a.phase + O[i]) % 1) + 1) % 1; if (!glide && p < this.legs[i] - 0.4 && (r.state !== 'manual' || i > 1 !== r.nose)) { audio.hoof(r.surf, (0.2 + clamp(sp / 14) * 0.3) * this.vol, 0.92 + i * 0.05, this.pan); if (soft && sp > 5 && Math.random() < 0.6) { this.h.hoofWorld(['fL', 'fR', 'hL', 'hR'][i], t1); fx.dust(t1, 1, soft, 0.7); } } this.legs[i] = p; } if (glide && soft && Math.random() < dt * 24 * clamp(sp / 9)) fx.dust(r.pos, 1, soft, 0.8); }
    if (r.special && Math.random() < dt * 40) { fx.spawn(r.pos.x + (Math.random() - 0.5), r.pos.y + 0.5 + Math.random() * 1.3, r.pos.z + (Math.random() - 0.5), 0, 0.6, 0, { c: Math.random() < 0.5 ? '#ffd21f' : '#ff7a14', life: 0.5, s: 0.07, s1: 0.01, glow: 5, a: 1 }); }
    if (this.cfg.sticky && sp > 2 && r.state === 'ground' && Math.random() < dt * 10) fx.spawn(r.pos.x, r.pos.y + 0.05, r.pos.z, 0, 0, 0, { c: '#ffffff', life: 2.5, s: 0.16, s1: 0.2, a: 0.85 });
  }
  shade() { const p = this.phase === 'ride' ? this.rider.pos : this.focus, b = this.blob, h = this.stage.ray(t1.copy(p).addScaledVector(UP, 0.5), t2.set(0, -1, 0), 9); if (!h) { b.visible = false; return; } b.visible = true; const d = Math.max(0, p.y - h.p.y), k = clamp(1 - d / 6); b.position.copy(h.p).addScaledVector(h.n, 0.015); Yq.setFromUnitVectors(UP, h.n); b.quaternion.copy(Yq); if (this.phase === 'ride') b.quaternion.multiply(Yq.setFromAxisAngle(UP, Math.atan2(this.rider.fwd.x, this.rider.fwd.z))); b.material.opacity = 0.62 * k * k; b.scale.setScalar((0.9 + d * 0.14) * (this.cfg.shape?.scale ?? 1)); }
  respawn(s) { this.endBail(); this.rider.spawn(s); this.place(); this.h.resetSprings?.(); }
  setVisible(v) { this.h.group.visible = v; this.blob.visible = v; }
  dispose() { audio.stopLoop('grind' + this.name); this.up?.end(); this.stage.scene.remove(this.h.group, this.blob); this.h.dispose(); }
}
/** a horse driven by network snapshots */
export class Ghost {
  constructor({ stage, cfg, name, id }) { this.stage = stage; this.id = id; this.name = name; this.cfg = cfg; this.h = new Horse(cfg); this.av = newAV(); this.rag = new Ragdoll(this.h); this.buf = []; this.phase = 'ride'; this.pos = V(); this.vel = V(); this.focus = V(); this.score = 0; stage.scene.add(this.h.group); this.h.group.visible = false; this.talk = new Talker(this.h, () => {}); }
  push(d) { const now = performance.now(); this.buf.push({ t: now, d }); if (this.buf.length > 20) this.buf.shift(); }
  static pack(a) { const r = a.rider, v = r.av, g = r.quat, q = r.trickQ, R = (x, k = 1000) => Math.round(x * k) / k, p = a.phase === 'ride' ? r.pos : a.focus; return [a.phase === 'ride' ? 0 : a.phase === 'rag' ? 1 : 2, a.last, R(p.x), R(p.y), R(p.z), R(g.x), R(g.y), R(g.z), R(g.w), R(q.x), R(q.y), R(q.z), R(q.w), v.code, R(v.t), R(v.phase), R(v.speed, 10), R(v.crouch, 50), R(v.lean, 50), R(v.bal, 50), v.style, v.grab, R(v.grabW, 50), R(v.tuck, 50), R(v.vy, 10), R(v.push, 20), v.sw, R(r.vel.x, 10), R(r.vel.y, 10), R(r.vel.z, 10)]; }
  frame(dt) {
    const T = performance.now() - 120, B = this.buf; if (!B.length) return; let i = B.length - 1; while (i > 0 && B[i].t > T) i--; const a = B[i], b = B[i + 1] || a, k = b === a ? 0 : clamp((T - a.t) / (b.t - a.t)), A0 = a.d, B0 = b.d, g = this.h.group; g.visible = true; const st = A0[0];
    if (st === 0) { if (this.phase !== 'ride') { this.up?.end(); this.up = null; this.phase = 'ride'; this.h.over = 0; } g.position.set(A0[2] + (B0[2] - A0[2]) * k, A0[3] + (B0[3] - A0[3]) * k, A0[4] + (B0[4] - A0[4]) * k); g.quaternion.set(A0[5], A0[6], A0[7], A0[8]).slerp(Yq.set(B0[5], B0[6], B0[7], B0[8]), k).normalize(); this.h.trick.set(A0[9], A0[10], A0[11], A0[12]).slerp(Yq.set(B0[9], B0[10], B0[11], B0[12]), k).normalize(); const v = this.av; v.code = A0[13]; let p0 = A0[15], p1 = B0[15]; if (p1 < p0 - 0.5) p1++; Object.assign(v, { t: A0[14], phase: (p0 + (p1 - p0) * k) % 1, speed: A0[16], crouch: A0[17], lean: A0[18], bal: A0[19], style: A0[20], grab: A0[21], grabW: A0[22], tuck: A0[23], vy: A0[24], push: A0[25], sw: A0[26] }); this.vel.set(A0[27], A0[28], A0[29]); animate(this.h, v, dt); this.pos.copy(g.position); this.focus.copy(g.position); }
    else if (this.phase === 'ride') { this.phase = 'rag'; this.rag.start(this.vel.clone().setY(this.vel.y + 3), t1.set(3, 2, 1).clone()); }
    if (this.phase === 'rag') { this.rag.step(dt, this.stage); this.h.update(dt, 22); this.focus.copy(this.rag.center); if (st === 2) { g.position.set(A0[2], A0[3] - 0.9, A0[4]); g.quaternion.setFromAxisAngle(UP, Math.atan2(this.rag.fwd.x, this.rag.fwd.z)); g.updateMatrixWorld(true); this.rag.apply(); this.up = new GetUp(Math.max(0, A0[1]), this.h, this.rag, this.stage.scene, () => {}, () => {}); this.phase = 'up'; } } else if (this.phase === 'up' && this.up?.update(dt)) { this.up = null; this.phase = 'wait'; }
    this.h.setAmbient(this.stage.lightAt(this.focus, C.setRGB(1, 1, 1)));
  }
  dispose() { this.up?.end(); this.stage.scene.remove(this.h.group); this.h.dispose(); }
}
