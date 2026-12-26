import { confine } from './bounds.js';
// Rider: the arcade skateboard simulation. Fixed 120 Hz, ray-based, no rigid bodies.
// `pos` is the point where the hooves meet the world. `up` is the surface normal, `fwd` the direction of travel.
import * as THREE from 'three';
import { FLIPS, GRABS, GRINDS, LIPS, SPECIALS } from '../data/tricks.js';
import { Combo } from './combo.js';
import { clamp, damp, lerp, wrapPi, smooth, TAU } from '../core/util.js';
import { A, newAV, strideLen } from '../horse/anim.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0), H = 1 / 120;
const G = 19, GV = 22, RAMP_G = 7.5; // free air, vert air, and rolling-on-slope gravity: ramps are deliberately forgiving
const t1 = V(), t2 = V(), t3 = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
const st = (r, i) => clamp((r.stats[i] ?? 6) / 10);

export class Rider {
  constructor({ stage, cfg, spawn, on = () => {} }) {
    this.stage = stage; this.cfg = cfg; this.stats = cfg.stats; this.on = on; this.combo = new Combo(); this.av = newAV(); this.acc = 0; this.pos = V(); this.vel = V(); this.up = V(0, 1, 0); this.fwd = V(0, 0, 1); this.vup = V(0, 1, 0); this.quat = new THREE.Quaternion(); this.trickQ = new THREE.Quaternion(); this.buf = {}; this.hist = []; this.frozen = false; this.time = 0; this.stat = { bails: 0, air: 0, grind: 0, manual: 0 };
    this.spawn(spawn);
  }
  get speed() { return this.vel.length(); }
  get special() { return this.combo.special >= 1; }
  get maxPush() { return 10.2 + 2.6 * st(this, 1) + (this.special ? 1.6 : 0); }
  get maxCrouch() { return 12.6 + 3.2 * st(this, 1) + (this.special ? 1.8 : 0); }
  spawn(s) {
    this.home = s; this.pos.set(...s.pos); confine(this.stage?.B, this.pos, 0.2); this.fwd.set(Math.sin(s.ry), 0, Math.cos(s.ry)); this.up.copy(Y); this.vup.copy(Y); this.vel.set(0, 0, 0); this.state = 'ground'; this.sw = false; this.swT = 0; this.trick = null; this.grab = null; this.spin = 0; this.spinV = 0; this.crouch = 0; this.landT = 9; this.air = 0; this.bal = { x: 0, v: 0, t: 0 }; this.lean = 0; this.steer = 0; this.spinWait = null; this.push = 0; this.safe = { pos: this.pos.clone(), ry: s.ry }; this.vert = null; this.rail = null; this.combo.reset(); this._orient(1, true);
  }
  // ------------------------------------------------------------------ frame + input buffering
  frame(dt, pad) {
    this.pad = pad; const p = pad.pressed; for (const k of ['ollie', 'flip', 'grab', 'grind', 'revert']) { if (p[k]) this.buf[k] = 0.24; } if (pad.released.ollie) this.buf.pop = 0.12;
    if (pad.dir !== this.lastDir) { if (pad.dir !== 'N') { this.hist.push({ d: pad.dir, t: this.time }); if (this.hist.length > 8) this.hist.shift(); this._manualInput(); } this.lastDir = pad.dir; }
    this.acc = Math.min(this.acc + dt, 0.1); while (this.acc >= H) { this.acc -= H; this.step(H); } this._av(dt);
  }
  _recent(seq, win = 0.55) { const h = this.hist, n = h.length; return n >= 2 && h[n - 1].d === seq[1] && h[n - 2].d === seq[0] && this.time - h[n - 2].t < win && this.time - h[n - 1].t < 0.35; }
  _manualInput() { const h = this.hist, n = h.length; if (n < 2) return; const a = h[n - 2], b = h[n - 1]; if (b.t - a.t > (this.state === 'manual' ? 0.16 : 0.36)) return; // mid-manual only a real flick counts, not a correction
    const u = (d) => d.includes('U'), d = (x) => x.includes('D'); if (u(a.d) && d(b.d)) this.buf.manual = 0.38, this.manNose = false; else if (d(a.d) && u(b.d)) this.buf.manual = 0.38, this.manNose = true; }
  take(k) { if (this.buf[k] > 0) { this.buf[k] = 0; return true; } return false; }
  _special(btn) { if (!this.special) return null; const s = SPECIALS.find((q) => q.btn === btn && this._recent(q.seq)); if (s) this.hist.length = 0; return s; }
  /** the map ends here, whatever the collision thinks */
  // Vehicles and other riders can displace us after the physics step.
  pushAside(direction, distance) {
    this.pos.addScaledVector(direction, distance);
    this._inside();
  }
  _inside() { confine(this.stage.B, this.pos, 0.2, this.vel); }
  step(dt) {
    this.time += dt; for (const k in this.buf) this.buf[k] -= dt; if (this.frozen) return; this.landT += dt;
    if (this.pos.y < this.stage.killY) { this.respawn(true); return; }
    switch (this.state) { case 'ground': this.ground(dt); break; case 'air': this._airStep(dt); break; case 'rail': this._railStep(dt); break; case 'manual': this.manual(dt); break; case 'lip': this.lip(dt); break; case 'wall': this.wall(dt); break; } this._inside(); this._orient(dt);
    if (this.full) this.combo.special = 1; if (this.special) this.combo.special = Math.max(1, this.combo.special); else this.combo.special = Math.max(0, this.combo.special - dt * 0.006);
    if (this.combo.active && !this._comboAlive()) { const r = this.combo.bank(); this.on('bank', r); }
  }
  _comboAlive() { return this.state !== 'ground' || this.landT < 0.2 || this.reverting > 0; }
  respawn(fell) { if (fell) { this.on('fell'); if (this.combo.active) { this.on('lost', this.combo.drop()); } } const s = this.safe; this.spawn({ pos: [s.pos.x, s.pos.y + 0.1, s.pos.z], ry: s.ry }); this.home = this.stage.spawns[0]; this.on('respawn'); }
  // ------------------------------------------------------------------ ground
  ground(dt) {
    const pad = this.pad, n = this.up; let s = this.vel.dot(this.fwd); const hold = pad.ollie, steep = n.y < 0.8;
    this.crouch = damp(this.crouch, hold ? 1 : 0, 14, dt);
    const slow = clamp(Math.abs(s) / 5), turn = (3.3 - 1.25 * clamp(s / 14) + 0.5 * this.crouch) * -(this.steer = damp(this.steer, pad.x, 16, dt)) * (0.45 + 0.55 * slow); this.lean = damp(this.lean, pad.x * slow, 9, dt);
    if (turn) this.fwd.applyAxisAngle(n, turn * dt);
    // propulsion
    const brake = pad.y < -0.55 && !this.crouchHold && this.landT > 0.3 && !hold, top = hold ? this.maxCrouch : this.maxPush; this.push = damp(this.push, 0, 5, dt);
    if (brake) s = Math.max(0, s - 17 * dt);
    else if (!steep) { if (s < top) { const go = hold || pad.y > 0.12 || (s > 1.2 && Math.abs(pad.x) > 0.25); if (go) { s = Math.min(top, s + (s < 6 ? 10.5 : hold ? 5 : 4) * dt); if (!hold) this.push = 1; } else s = Math.max(0, s - (s < 4 ? 3.2 : 1.8) * dt); /* let go: coast to a stop */ } else s = Math.max(top, s - 1.7 * dt); }
    s += -this.fwd.y * RAMP_G * dt * 1; // slope gravity
    if (s < 0) { s = -s; this.fwd.negate(); this.sw = !this.sw; this.swT = 0; } // rolled to a stop on a slope: come back down fakie
    this.vel.copy(this.fwd).multiplyScalar(s);
    // ollie / no-comply pop
    if (this.take('pop') && this.landT > 0.05) { this._ollie(s); return; }
    if (!this._move(dt, s)) return;
    // fakie sorts itself out on flat ground
    if (this.sw && n.y > 0.9) { this.swT += dt; if (this.swT > 0.9 && this.state === 'ground') { this.sw = false; this.on('pivot'); } }
    if (this.reverting > 0) this.reverting -= dt; else if (this.landT < 0.28 && this.fromVert && this.take('revert')) this._revert();
    if (this.buf.manual > 0 && s > 2.2 && (this.landT < 0.3 || !this.combo.active || this.reverting > 0) && n.y > 0.6) this._manual();
    else if (this.buf.flip > 0 && this.special && s > 2) { const sp = SPECIALS[8]; if (this._recent(sp.seq)) { this.take('flip'); this.hist.length = 0; this._manual(sp); } }
    if (n.y > 0.96 && this.surf !== 'water') { this.safeT = (this.safeT || 0) + dt; if (this.safeT > 1) { this.safeT = 0; this.safe.pos.copy(this.pos); confine(this.stage.B, this.safe.pos, 0.2); this.safe.ry = Math.atan2(this.fwd.x, this.fwd.z); } }
  }
  /** advance along the surface; returns false if we left it */
  _move(dt, s) {
    const n = this.up, w = this.stage, step = s * dt;
    // wall ahead?
    if (s > 0.05) {
      for (const hgt of [0.42, 1.0]) { const o = t1.copy(this.pos).addScaledVector(n, hgt), hit = w.ray(o, this.fwd, step + 1.05); if (!hit) continue; const c = hit.n.dot(n); if (c > 0.34 && hit.ramp >= -1 && hit.n.y > 0.02 && hgt < 0.5) continue; if (c > 0.34) continue; if (this._wall(hit, s)) return this.state === 'ground'; break; }
      for (const sd of [1, -1]) { const side = t2.crossVectors(n, this.fwd).multiplyScalar(sd), hit = w.ray(t1.copy(this.pos).addScaledVector(n, 0.6), side, 0.42); if (hit && Math.abs(hit.n.dot(n)) < 0.4) this.pos.addScaledVector(hit.n, (0.42 - hit.d) * 0.5); }
    }
    const np = t3.copy(this.pos).addScaledVector(this.fwd, step), snap = 0.16 + step * 1.3, hit = w.ray(t1.copy(np).addScaledVector(n, 0.95), t2.copy(n).negate(), 0.95 + snap);
    if (!hit) return this._launch(s);
    const c = hit.n.dot(n), rise = 0.95 - hit.d, convex = this.fwd.dot(hit.n) > 0.02;
    if (rise > 0.34 && c > 0.94) { return this._launch(s); }
    if (c < 0.2 || (convex && c < 0.76 && s > 3)) return this._launch(s);
    this.pos.copy(hit.p); this.lastRamp = hit.ramp; this.surf = hit.surf;
    if (c < 0.99999) { this.up.copy(hit.n); this.fwd.addScaledVector(hit.n, -this.fwd.dot(hit.n)).normalize(); this.vel.copy(this.fwd).multiplyScalar(s); }
    return true;
  }
  /** ceilings: stop rising when there is something solid just above, however fast you are going */
  _head(dt) { if (this.vel.y <= 0) return; const hit = this.stage.ray(t2.copy(this.pos).addScaledVector(Y, 0.9), Y, 1.05 + this.vel.y * dt); if (hit && hit.n.y < -0.3) this.vel.y = 0; }
  _wall(hit, s) {
    const into = -this.fwd.dot(hit.n); if (into < 0.05) return false;
    if (into > 0.82 && s > 11.5 && !this.stage.soft?.has(hit.surf)) { this.bail('wall', hit.n); return true; }
    this.on('bump', { s: s * into }); const f = this.fwd; f.addScaledVector(hit.n, into * (into > 0.6 ? 1.7 : 1.04)); f.addScaledVector(this.up, -f.dot(this.up)); if (f.lengthSq() < 0.01) f.copy(hit.n); f.normalize(); this.vel.copy(f).multiplyScalar(s * (1 - into * 0.55)); return true;
  }
  _launch(s) {
    const n = this.up, R = this.stage.ramps[this.lastRamp]; this.vel.copy(this.fwd).multiplyScalar(s); this.surfFrom = this.surf;
    if (R?.vert && n.y < 0.5 && this.vel.y > 0.5) this._vert(R, this.poppedVert); else this._air();
    if (this.poppedVert) this.poppedVert = false; return false;
  }
  _ollie(s) {
    const c = this.crouch, J = 6.3 + 2.0 * st(this, 4) * 1 + 1.0 * clamp(c); const R = this.stage.ramps[this.lastRamp]; this.on('ollie', { surf: this.surf });
    if (this.state === 'ground' && R?.vert && this.up.y < 0.93 && this.vel.y > 1.5) { this.poppedVert = true; const sp = Math.min(s + 2.6 + 1.6 * st(this, 0), 22); this.vel.copy(this.fwd).multiplyScalar(sp); this.crouch = 0; this.combo.takeoff(); if (!this._move(H, sp)) return; return; }
    const n = t1.copy(this.up).lerp(Y, 0.6).normalize(); this.vel.addScaledVector(n, J * (this.state === 'manual' ? 0.95 : 1)); if (this.vel.y < J * 0.8 && this.up.y > 0.6) this.vel.y = Math.max(this.vel.y, J * 0.8); this.pos.addScaledVector(this.up, 0.06); this._air();
  }
  // ------------------------------------------------------------------ air
  _air() { this.state = 'air'; this.vert = null; this.air = 0; this.spin = 0; this.spinV = 0; this.crouch = 0; this.peak = this.pos.y; this.from = this.pos.clone(); this.combo.takeoff(); this.fwdH = V(this.vel.x, 0, this.vel.z); if (this.fwdH.lengthSq() < 0.04) this.fwdH.set(this.fwd.x, 0, this.fwd.z); if (this.fwdH.lengthSq() < 1e-4) this.fwdH.set(0, 0, 1); this.fwdH.normalize(); this.on('air'); }
  _vert(R, pop) {
    const n = V(...R.n), along = V(R.b[0] - R.a[0], 0, R.b[2] - R.a[2]); const L = along.length(); along.normalize(); let up = this.vel.y; const lat = this.vel.dot(along) * 0.72; up = Math.sqrt(Math.max(0, this.vel.lengthSq() - lat * lat)) * (0.94 + 0.12 * st(this, 0));
    this.state = 'air'; this.air = 0; this.spin = 0; this.spinV = 0; this.crouch = 0; this.peak = this.pos.y; this.from = this.pos.clone(); this.combo.takeoff();
    this.vert = { R, n, along, L, up0: Math.max(1, up), side: Math.sign(lat || (this.pad.x ? -this.pad.x : 0.001)) || 1 }; this.vel.copy(along).multiplyScalar(lat); this.vel.y = up; this.up.copy(n); this.on('vert', { pop });
  }
  _airStep(dt) {
    const pad = this.pad, v = this.vert, w = this.stage; this.airT = (this.airT || 0); this.air += dt; this.stat.air = Math.max(this.stat.air, this.air);
    const fl = this.grab?.def.float && this.grab.held ? this.grab.def.float : 1; this.vel.y -= (v ? GV : G) * fl * (this.gk || 1) * dt; this.peak = Math.max(this.peak, this.pos.y);
    // spin
    // the direction that picked a trick is not a spin yet: it becomes one if you keep holding it
    let sx = pad.x; const W = this.spinWait; if (W) { if (Math.abs(sx) < 0.12 || Math.sign(sx) !== W.s || (W.t -= dt) <= 0) this.spinWait = null; else sx = 0; }
    const inp = clamp((pad.spinL ? 1 : 0) - (pad.spinR ? 1 : 0) - sx, -1, 1), rate = 5.9 + 3.6 * st(this, 2); this.spinV = damp(this.spinV, inp * rate, inp ? 9 : 7, dt); this.spin += this.spinV * dt;
    if (!inp && this.vel.y < 0) { const e = wrapPi(2 * this.spin) / 2; if (Math.abs(e) < 0.5) this.spin -= e * (1 - Math.exp(-3 * dt)); } // hands off on the way down: settle straight
    this._airTricks(dt);
    const prev = t3.copy(this.pos);
    if (v) { // locked to the plane of the coping
      this._head(dt);
      const lipY = v.R.a[1]; this.pos.addScaledVector(this.vel, dt); const off = t1.set(this.pos.x - v.R.a[0], 0, this.pos.z - v.R.a[2]), dist = off.dot(v.n), want = 0.16; if (this.pos.y > lipY - 0.3) this.pos.addScaledVector(v.n, (want - dist) * Math.min(1, dt * 10));
      const a = off.dot(v.along); if (a < -0.3 || a > v.L + 0.3) { this.vert = null; this.fwdH = v.along.clone().multiplyScalar(Math.sign(this.vel.dot(v.along)) || 1); this.up.copy(Y); return; }
      if (this.buf.revert > 0 && this.vel.y > -9 && this.pos.y > lipY - 0.2) { this.take('revert'); this._transfer(v); return; }
      if ((this.buf.grind > 0 || this.pad.grind) && Math.abs(this.pos.y - lipY) < (this.vel.y < 2 ? 1.5 : 0.9) && this.air > 0.05) { if (this._grind()) return; if (this._lip(v)) return; }
      if (this.vel.y < 0 && this.pos.y < lipY - 0.05) { const hit = w.ray(t1.copy(this.pos).addScaledVector(v.n, 1.6), t2.copy(v.n).negate(), 2.6); if (hit && hit.n.dot(v.n) > 0.1) { this.pos.copy(hit.p); this._land(hit); return; } if (this.pos.y < lipY - 1.2) { this.vert = null; this.fwdH = v.n.clone(); } }
      return;
    }
    if (this.buf.grind > 0 || (pad.grind && this.grindHold)) { if (this._grind()) return; if (this.buf.grind > 0 && this._wallride()) return; }
    this.pos.addScaledVector(this.vel, dt);
    // solid things in the way
    const hs = Math.hypot(this.vel.x, this.vel.z);
    if (hs > 0.5) { const d = t1.set(this.vel.x / hs, 0, this.vel.z / hs); for (const y of [0.55, 1.35]) { const hit = w.ray(t2.copy(prev).addScaledVector(Y, y), d, hs * dt + 0.8); if (hit && Math.abs(hit.n.y) < 0.35 && hit.n.dot(d) < -0.05 && !(hit.ramp >= 0 && hit.n.y > 0.03)) { if (this._bounce(hit, d, hs)) return; break; } } }
    this._head(dt);
    // feet
    const o = t1.copy(prev); o.y += 0.8; const to = t2.copy(this.pos).sub(o), d = to.length(); to.divideScalar(d); const hit = w.ray(o, to, d);
    if (hit && hit.n.y > 0.12 && this.vel.dot(hit.n) < 0.4) { this.pos.copy(hit.p); this._land(hit); return; }
    if (this.vel.y < -2) { const up = w.rescue?.(this.pos); if (up && up.n.y > 0.12) { this.pos.copy(up.p); this._land(up); return; } }
    // level out toward whatever we are about to land on
    const look = w.ray(t1.copy(this.pos).addScaledVector(Y, 0.4), t2.copy(this.vel).normalize().lerp(t3.set(0, -1, 0), 0.35).normalize(), 5); const goal = look && look.n.y > 0.4 && this.vel.y < 1 ? look.n : Y; this.up.lerp(goal, 1 - Math.exp(-(this.vel.y < 0 ? 6 : 2.2) * dt)).normalize();
  }
  _bounce(hit, d, hs) { const into = -hit.n.dot(d); if (into > 0.86 && hs > 12.5 && !hit.surf.startsWith('soft')) { this.bail('wall', hit.n); return true; } this.vel.addScaledVector(hit.n, -this.vel.dot(hit.n) * 1.45); this.pos.addScaledVector(hit.n, 0.04); this.fwdH.set(this.vel.x, 0, this.vel.z); if (this.fwdH.lengthSq() < 0.1) this.fwdH.copy(hit.n).setY(0); this.fwdH.normalize(); this.on('bump', { s: hs * into }); return false; }
  _transfer(v) {
    const tm = (h) => { const vy = this.vel.y, y = this.pos.y - h; return y < 0 ? 0.4 : (vy + Math.sqrt(vy * vy + 2 * G * y)) / G; }; let best = null;
    for (let d = 0.8; d < 7; d += 0.4) { const o = t1.copy(this.pos).addScaledVector(v.n, -d); o.y += 0.5; const hit = this.stage.ray(o, t2.set(0, -1, 0), 14); if (!hit) continue; if (hit.ramp >= 0 && this.stage.ramps[hit.ramp].vert && V(...this.stage.ramps[hit.ramp].n).dot(v.n) < -0.7) { const R = this.stage.ramps[hit.ramp], lx = t3.set(R.a[0] - this.pos.x, 0, R.a[2] - this.pos.z).dot(v.n); best = { d: -lx + 0.5, y: R.a[1] - 0.5, spine: true }; break; } if (hit.n.y > 0.9 && !best) best = { d: d + 0.8, y: hit.p.y }; }
    const d = best?.d ?? 3, t = Math.max(0.35, tm(best?.y ?? this.pos.y - 2)); this.vert = null; this.vel.addScaledVector(v.n, -d / t); this.fwdH = v.n.clone().negate(); this.spin = 0; this.combo.add(best?.spine ? 'Spine Transfer' : 'Vert Escape', best?.spine ? 250 : 100, { kind: 'move' }); this.on('trick');
  }
  // ------------------------------------------------------------------ air tricks
  _spinLater() { const x = this.pad.x; if (Math.abs(x) > 0.12 && Math.abs(this.spinV) < 3.2) this.spinWait = { s: Math.sign(x), t: 0.28 }; }
  _airTricks(dt) {
    const pad = this.pad, T = this.trick, g = this.grab;
    if (T) {
      T.t += dt; const p = clamp(T.t / T.dur), e = p < 1 ? lerp(p, smooth(p), 0.6) : 1, d = T.def;
      this.trickQ.setFromEuler(new THREE.Euler((d.pitch || 0) * TAU * e, 0, (d.roll || 0) * TAU * e, 'YXZ')); Q.setFromAxisAngle(Y, (d.yaw || 0) * TAU * e); this.trickQ.premultiply(Q);
      if (p >= 1) { this.trick = null; if (d.yaw % 1) this.spin += d.yaw * TAU; this.trickQ.identity(); this.on('caught'); }
    }
    if (this.buf.flip > 0) {
      if (T && T.t < 0.3 && T.def.dbl && this.buf.flip > 0.2) { this.take('flip'); const d = T.def.dbl; T.def = d; T.dur = d.dur; T.t *= 0.8; this.combo.used[T.item.name]--; const n = this.combo.used[d.name] || 0; this.combo.used[d.name] = n + 1; T.item.name = d.name; T.item.k = [1, 0.75, 0.5, 0.35, 0.2, 0.1][Math.min(n, 5)]; T.item.raw = d.pts; T.item.pts = d.pts * T.item.k; this.on('trick', d); }
      else if (!T && !g) { const s = this._special('flip'); this.take('flip'); if (s?.kind === 'flip') this._flip(s, true); else this._flip(FLIPS[pad.dir]); this._spinLater(); }
    }
    if (g) {
      g.t += dt; g.w = clamp(g.w + (g.held ? dt * 8 : -dt * 7)); if (g.held && !pad.grab && g.t > 0.16) g.held = false; if (g.held && g.t > 0.2) this.combo.hold(g.item, dt * g.def.pts * 1.25); if (!g.held && g.w <= 0) this.grab = null;
    } else if (this.buf.grab > 0 && !T) {
      const s = this._special('grab'); this.take('grab'); if (s?.kind === 'flip') this._flip(s, true); else { const d = s || GRABS[pad.dir]; this.grab = { def: d, t: 0, w: 0, held: true, item: this.combo.add(d.name, d.pts, { kind: 'grab', signature: s?.id === this.cfg.special }), special: !!s }; this.on('trick', d); if (s) this.on('specialTrick', s); } this._spinLater();
    }
  }
  _flip(d, special) { this.trick = { def: d, t: 0, dur: d.dur * (1.12 - 0.2 * st(this, 2)), item: this.combo.add(d.name, d.pts, { signature: special && d.id === this.cfg.special }), special }; this.on('trick', d); if (special) this.on('specialTrick', d); }
  // ------------------------------------------------------------------ landing
  _land(hit) {
    const v = this.vert, n = hit.n, tol = 0.92 + 0.42 * st(this, 5); let quality = 'clean'; const T = this.trick, r = Math.abs(wrapPi(this.spin));
    const impact = -this.vel.dot(n), sp = this.vel.length(); this.up.copy(n); this.surf = hit.surf; this.lastRamp = hit.ramp; this.fromVert = !!v || (hit.ramp >= 0 && n.y < 0.9);
    let bad = null; if (T && T.t / T.dur < 0.8) bad = 'trick'; else if (T) quality = 'sketchy'; if (this.grab?.held && this.grab.w > 0.6 && this.air > 0.25) bad = 'grab';
    if (r > tol && r < Math.PI - tol) bad = 'angle'; else if ((r > tol * 0.62 && r < Math.PI / 2) || (r < Math.PI - tol * 0.62 && r >= Math.PI / 2)) quality = 'sketchy'; else if (this.combo.active && Math.min(r, Math.PI - r) < 0.2 && !T && this.air > 0.35) quality = 'perfect';
    if (bad) { this.bail(bad, n); return; }
    const deg = Math.floor((Math.abs(this.spin) + tol) / Math.PI) * 180; if (deg) this.combo.spin(deg); if (r > Math.PI / 2) { this.sw = !this.sw; this.swT = 0; }
    this.trick = null; this.trickQ.identity(); this.grab = null; this.vel.addScaledVector(n, -this.vel.dot(n)); let s = this.vel.length(); this.vert = null; this.spin = 0;
    if (v) s = Math.max(s, sp * 0.97); else s = Math.min(Math.max(s, sp * (n.y < 0.9 ? 0.9 : 0.6)), Math.max(s, 24)); if (s < 0.3) { this.fwd.copy(this.fwdH || this.fwd); } else this.fwd.copy(this.vel); this.fwd.addScaledVector(n, -this.fwd.dot(n)); if (this.fwd.lengthSq() < 1e-4) this.fwd.set(n.z, 0, -n.x); this.fwd.normalize(); if (quality === 'sketchy') s *= 0.72; this.vel.copy(this.fwd).multiplyScalar(s);
    this.state = 'ground'; this.landT = 0; this.reverting = 0; if (quality === 'perfect') { const t = this.combo.items[this.combo.items.length - 1]; if (t) t.pts *= 1.1; }
    this.on('land', { quality, impact, surf: hit.surf, air: this.air, tricks: this.combo.items.length, height: this.peak - this.pos.y, from: this.from, to: this.pos }); if (v && this.take('revert')) this._revert();
    if (this.buf.manual > 0 && s > 2 && n.y > 0.6) this._manual();
  }
  _revert() { this.reverting = 0.45; this.sw = !this.sw; this.swT = 0; this.combo.add('Revert', 100, { kind: 'move' }); this.landT = 0; this.fromVert = false; this.on('revert'); }
  // ------------------------------------------------------------------ balance tricks
  _balStart(k = 1) { const s = Math.random() < 0.5 ? -1 : 1; this.bal = { x: 0.06 * s, v: 0.25 * s * k, t: 0, i: 0, h: null }; }
  _balance(dt, input) { if (this.god) { this.bal.t += dt; return true; } const b = this.bal, q = st(this, 3); b.t += dt;
    // whatever got you onto the rail is still held: it does not count until it moves, or for the first half second
    if (b.h === null) b.h = input; if (b.h !== false) { if (Math.abs(input) < 0.12 || Math.abs(input - b.h) > 0.3 || b.t > 0.5) b.h = false; else input = 0; } input = b.i = damp(b.i, input, 18, dt); const k = (2.6 + b.t * 0.85) * (1.45 - 0.65 * q); b.v += (b.x * k + input * (5.2 + b.t * 0.55) + (Math.sin(this.time * 7.3) + Math.sin(this.time * 3.1)) * 0.22) * dt; b.v *= Math.exp(-2.2 * dt); b.x += b.v * dt; return Math.abs(b.x) < 1; }
  _manual(sp) { const nose = !sp && this.manNose; this.take('manual'); this.state = 'manual'; this.nose = nose; const nm = sp ? sp.name : nose ? 'Nose Manewal' : 'Manewal'; this.hold = this.combo.add(nm, sp ? sp.pts : 100, { kind: 'manual', signature: sp && this.cfg.special === 8 }); this.manStyle = sp ? 1 : 0; this._balStart(); this.reverting = 0; this.on('trick', { name: nm }); if (sp) this.on('specialTrick', sp); }
  manual(dt) {
    const pad = this.pad; let s = Math.max(0, this.vel.dot(this.fwd) - 0.75 * dt - this.fwd.y * RAMP_G * dt); this.crouch = damp(this.crouch, pad.ollie ? 1 : 0, 14, dt); const turn = -pad.x * 1.7; if (turn) this.fwd.applyAxisAngle(this.up, turn * dt); this.lean = damp(this.lean, pad.x, 8, dt); this.vel.copy(this.fwd).multiplyScalar(s); this.stat.manual = Math.max(this.stat.manual, this.bal.t); this.combo.hold(this.hold, dt * (this.manStyle ? 700 : 260));
    if (this.take('pop')) { this._ollie(s); return; } if (!this._balance(dt, pad.y * (this.nose ? -1 : -1) * -1)) { this.bail('manual', this.up); return; } if (!this._move(dt, s)) return;
    if (s < 1 || this.take('grab') ) { this.state = 'ground'; this.landT = 0.05; } if (this.buf.manual > 0 && this.bal.t > 0.4) { this.take('manual'); if (this.manNose !== this.nose) this._manual(); }
  }
  _grind() {
    if (this.railCool > this.time) return false; const r = this.stage.findRail(this.pos, this.vel, this.vert ? 1.0 : 1.45); if (!r) return false; const d = r.dir, along = this.vel.dot(d), h = this.vel.length(); if (Math.abs(along) < Math.max(1.6, h * (this.vert ? 0.42 : 0.3))) return false;
    if (this.trick && this.trick.t / this.trick.dur < 0.55) return false; const sp = this._special('grind'); this.take('grind'); const dir = this.pad.dir, h2 = this.hist; let g = GRINDS[dir]; if (g.dbl && h2.length > 1 && h2[h2.length - 1].d === h2[h2.length - 2].d && this.time - h2[h2.length - 2].t < 0.45) g = g.dbl; if (sp) g = sp;
    const deg = Math.floor((Math.abs(this.spin) + 0.9) / Math.PI) * 180; if (deg) this.combo.spin(deg);
    this.trick = null; this.trickQ.identity(); this.grab = null; this.vert = null; this.state = 'rail'; this.rail = { r: r.rail, i: r.i, t: r.t, s: Math.sign(along) || 1, g, sp: !!sp, sp0: this.pos.clone().sub(r.p), k: 0 }; this.railSpeed = Math.max(6.2, Math.min(Math.abs(along) + 1.2, 19)); this._balStart(0.8); if (dir.includes('L') || dir.includes('R')) this.bal.v *= 0.6;
    this.hold = this.combo.add(g.name, g.pts, { kind: 'grind', signature: sp && sp.id === this.cfg.special }); this.pos.copy(r.p); this.spin = 0; this.railT = 0; this.on('grind', { type: r.rail.type, name: r.rail.name }); if (r.rail.name && !this.combo.gaps.has(r.rail.name)) this.gap(r.rail.name, r.rail.pts2 || 500); if (sp) this.on('specialTrick', sp); return true;
  }
  gap(name, pts) { if (this.combo.gaps.has(name)) return; this.combo.gaps.add(name); this.combo.add(name, pts, { kind: 'gap' }); this.on('gap', { name, pts }); }
  _railStep(dt) {
    const R = this.rail, r = R.r, a = r.V[R.i], b = r.V[R.i + 1], L = r.L[R.i]; this.railT += dt; this.stat.grind = Math.max(this.stat.grind, this.railT); const dir = t1.copy(b).sub(a).divideScalar(L); this.railSpeed += -dir.y * R.s * 9 * dt - 0.35 * dt; this.railSpeed = clamp(this.railSpeed, 3.2, 21); R.t += R.s * this.railSpeed * dt / L; this.combo.hold(this.hold, dt * R.g.pts * (R.sp ? 0.9 : 3.4));
    this.crouch = damp(this.crouch, this.pad.ollie ? 1 : 0, 14, dt); this.fwd.copy(dir).multiplyScalar(R.s); this.vel.copy(this.fwd).multiplyScalar(this.railSpeed);
    if (this.take('pop')) { const J = 6.0 + 1.9 * st(this, 4) + this.crouch; this.vel.y = Math.max(this.vel.y, 0) + J; const sd = t2.crossVectors(Y, this.fwd).normalize(); this.vel.addScaledVector(sd, -this.pad.x * 3.2); this.pos.y += 0.1; this.railCool = this.time + 0.22; this._air(); this.on('ollie', { surf: r.type }); return; }
    if (!this._balance(dt, this.pad.x)) { this.bail('grind', Y); return; }
    if (R.t > 1 || R.t < 0) { const over = (R.t > 1 ? R.t - 1 : -R.t) * L; let j = R.i + R.s; const n = r.V.length - 1; if (r.loop) j = (j + n) % n; if (j >= 0 && j < n) { const d2 = t2.copy(r.V[j + 1]).sub(r.V[j]).normalize(); if (d2.dot(dir) > 0.35) { R.i = j; R.t = R.s > 0 ? over / r.L[j] : 1 - over / r.L[j]; this.pos.lerpVectors(r.V[j], r.V[j + 1], clamp(R.t)); return; } } this.pos.lerpVectors(a, b, clamp(R.t)); this.vel.y += 1.6; this.pos.y += 0.05; this.pos.addScaledVector(this.fwd, 0.15); this.railCool = this.time + 0.3; this._air(); this.on('railEnd'); return; }
    this.pos.lerpVectors(a, b, R.t); if (this.buf.grind > 0 && this.railT > 0.35) { const s = this._special('grind'), g = s || GRINDS[this.pad.dir]; this.take('grind'); if (g.name !== R.g.name && this.pad.dir !== 'N') { R.g = g; R.sp = !!s; this.hold = this.combo.add(g.name, g.pts, { kind: 'grind' }); this.bal.t = Math.max(0, this.bal.t - 0.8); this.on('trick', g); if (s) this.on('specialTrick', s); } }
  }
  _lip(v) { const g = LIPS[this.pad.dir]; this.take('grind'); this.state = 'lip'; this.lipV = v; this.lipG = g; this.trick = null; this.trickQ.identity(); this.grab = null; const off = t1.set(this.pos.x - v.R.a[0], 0, this.pos.z - v.R.a[2]).dot(v.along); this.pos.set(...v.R.a).addScaledVector(v.along, clamp(off, 0.5, v.L - 0.5)); this.pos.y += 0.06; this.vel.set(0, 0, 0); this.up.copy(Y); this.fwd.copy(v.n).negate(); this._balStart(0.7); this.hold = this.combo.add(g.name, g.pts, { kind: 'lip' }); this.on('lip'); return true; }
  lip(dt) { this.combo.hold(this.hold, dt * 420); if (!this._balance(dt, this.pad.x || this.pad.y)) { this.pos.addScaledVector(this.lipV.n, 0.4); this.bail('lip', this.lipV.n); return; } if (this.take('pop') || (!this.pad.grind && this.bal.t > 0.35) || this.bal.t > 7) { const v = this.lipV, side = v.side; this.state = 'air'; this.vert = { ...v, up0: 3.4, side }; this.air = 0; this.spin = 0; this.vel.set(0, 3.4, 0); this.up.copy(v.n); this.pos.addScaledVector(v.n, 0.16); this.pos.y += 0.1; this.combo.takeoff(); this.railCool = this.time + 0.5; this.buf.grind = 0; this.on('air'); } }
  _wallride() {
    const h = t1.set(this.vel.x, 0, this.vel.z), s = h.length(); if (s < 4) return false; h.divideScalar(s); const side = V().crossVectors(Y, h); for (const d of [h.clone().add(side).normalize(), h.clone().sub(side).normalize(), side, side.clone().negate(), h]) { const hit = this.stage.ray(t2.copy(this.pos).setY(this.pos.y + 0.7), d, 1.7); if (!hit || Math.abs(hit.n.y) > 0.25) continue; const tan = this.vel.clone().addScaledVector(hit.n, -this.vel.dot(hit.n)); const ts = Math.hypot(tan.x, tan.z); if (ts < s * 0.35) continue; this.take('grind'); this.state = 'wall'; this.wn = hit.n.clone(); this.pos.copy(hit.p).addScaledVector(hit.n, 0.02); tan.y = Math.max(tan.y * 0.5, 1.8); this.vel.copy(tan).multiplyScalar(1).setLength(Math.max(s * 0.96, 7)); this.wallT = 0; this.trick = null; this.trickQ.identity(); this.grab = null; const dg = Math.floor((Math.abs(this.spin) + 0.9) / Math.PI) * 180; if (dg) this.combo.spin(dg); this.spin = 0; this.hold = this.combo.add('Wallride', 200, { kind: 'grind' }); this.up.copy(this.wn); this.on('wallride', { surf: hit.surf }); return true; } return false;
  }
  wall(dt) {
    this.wallT += dt; this.combo.hold(this.hold, dt * 300); this.vel.y -= 6.5 * dt; this.fwd.copy(this.vel).normalize(); this.crouch = damp(this.crouch, this.pad.ollie ? 1 : 0, 14, dt); this.pos.addScaledVector(this.vel, dt); const hit = this.stage.ray(t1.copy(this.pos).addScaledVector(this.wn, 0.8), t2.copy(this.wn).negate(), 1.2);
    const off = (n, y) => { this.vel.addScaledVector(this.wn, n); this.vel.y = Math.max(this.vel.y, 0) + y; this.pos.addScaledVector(this.wn, 0.25); this._air(); };
    if (this.take('pop')) { off(4.6, 6.4 + st(this, 4)); this.combo.add('Wallie', 250, { kind: 'move' }); this.on('ollie', { surf: 'wood' }); return; } if (!hit || Math.abs(hit.n.y) > 0.35 || this.wallT > 1.5 || this.vel.y < -4.5) { off(2.2, 0); return; } this.pos.copy(hit.p).addScaledVector(hit.n, 0.02); this.wn.copy(hit.n); this.up.copy(hit.n); this.vel.addScaledVector(hit.n, -this.vel.dot(hit.n)); const g = this.stage.ray(t1.copy(this.pos).addScaledVector(this.wn, 0.5), t2.set(0, -1, 0), 0.5); if (g && this.vel.y < 0) off(1.5, 0.5);
  }
  // ------------------------------------------------------------------ eating it
  bail(why, n) { if (this.state === 'bail') return; const lost = this.combo.drop(); this.stat.bails++; const v = this.vel.clone(); if (why === 'wall') v.addScaledVector(n, -v.dot(n) * 1.4).setY(v.y + 2.5); else if (this.state === 'rail') v.addScaledVector(t1.crossVectors(Y, this.fwd), Math.sign(this.bal.x || 1) * -3).setY(3); else if (why === 'manual') v.setY(3.4); else v.addScaledVector(n, 2.2);
    const ax = V().crossVectors(Y, this.fwd).multiplyScalar(why === 'manual' && !this.nose ? -4 : 5.5).addScaledVector(this.fwd, (Math.random() - 0.5) * 6).addScaledVector(Y, (Math.random() - 0.5) * 5); this.state = 'bail'; this.trick = null; this.grab = null; this.vert = null; this.rail = null; this.push = 0; this.on('bail', { why, lost, vel: v, spin: ax }); }
  hitBy(vel) { if (this.state === 'bail' || this.frozen) return; this.vel.copy(vel).multiplyScalar(1.1).setY(6.5); this.bail('hit', Y); }
  recover(pos, ry) { this.pos.copy(pos); confine(this.stage.B, this.pos, 0.2); this.vel.set(0, 0, 0); this.up.copy(Y); this.vup.copy(Y); this.fwd.set(Math.sin(ry), 0, Math.cos(ry)); this.state = 'ground'; this.sw = false; this.trickQ.identity(); this.landT = 9; this.crouch = 0; this.buf = {}; this.spin = 0; this.lean = 0; this._orient(1, true); }
  // ------------------------------------------------------------------ orientation + animation state
  _orient(dt, snap) {
    let up = this.up, f = t1; if (this.state === 'bail') return;
    if (this.state === 'air' && this.vert) { const v = this.vert, u = clamp((v.up0 - this.vel.y) / (2 * v.up0)), a = Math.PI * smooth(clamp((u - 0.22) / 0.56)) * -v.side; f.copy(Y).applyAxisAngle(v.n, a + this.spin); up = v.n; }
    else if (this.state === 'air') { f.copy(this.fwdH).applyAxisAngle(Y, this.spin); } else f.copy(this.fwd);
    this.vup.lerp(up, snap ? 1 : 1 - Math.exp(-(this.state === 'ground' ? 22 : 14) * dt)).normalize(); f.addScaledVector(this.vup, -f.dot(this.vup)); if (f.lengthSq() < 1e-5) f.set(0.01, 0, 1); f.normalize(); if (this.sw) f.negate();
    t2.crossVectors(this.vup, f).normalize(); M.makeBasis(t2, this.vup, t3.crossVectors(t2, this.vup)); Q2.setFromRotationMatrix(M); const k = snap ? 1 : 1 - Math.exp(-(this.state === 'air' ? 30 : this.reverting > 0 ? 11 : 16) * dt); this.quat.slerp(Q2, k);
  }
  _av(dt) {
    const a = this.av, s = this.vel.length(); const was = a.code; a.speed = s; a.crouch = this.crouch; a.lean = this.lean * (this.sw ? -1 : 1); a.vy = this.vel.y; a.push = this.push; a.sw = this.sw ? 1 : 0; a.grabW = 0; a.tuck = 0; a.bal = this.bal.x;
    a.phase = (a.phase + (this.sw ? -1 : 1) * dt * Math.min(s / (strideLen(s) || 1), 4.2)) % 1;
    switch (this.state) {
      case 'ground': a.code = A.RIDE; if (this.reverting > 0) a.crouch = 0.8; if (this.landT < 0.3) { a.crouch = Math.max(a.crouch, (1 - this.landT / 0.3) * 0.9); a.push *= this.landT / 0.3; } break;
      case 'air': a.code = A.AIR; if (this.vert) a.vy = clamp(this.vel.y, -4, 4); a.tuck = this.trick ? 1 : 0; if (this.grab) { a.grab = this.grab.def.pose; a.grabW = smooth(this.grab.w); a.t = this.grab.t; } else if (this.trick?.def.pose !== undefined) { a.grab = this.trick.def.pose; a.grabW = 1; a.t = this.trick.t; } break;
      case 'rail': a.code = A.GRIND; a.style = this.rail.g.style; a.t = this.railT; if (this.sw) a.bal = -a.bal; break;
      case 'manual': a.code = this.nose ? A.NOSE : A.MANUAL; a.style = this.manStyle; a.t = this.bal.t; a.bal = this.bal.x; break;
      case 'lip': a.code = A.LIP; a.style = this.lipG.style; a.t = this.bal.t; break;
      case 'wall': a.code = A.WALL; a.push = 1; a.crouch = this.crouch * 0.5; break;
      case 'bail': a.code = A.RAG; break;
    } if (a.code !== was && a.code === A.RIDE) a.style = 0;
  }
}
Rider.prototype.rail = undefined; Rider.prototype.bail_state = undefined;
// `rail` and `bail` are also field/method names, so dispatch those states explicitly
const step = Rider.prototype.step; Rider.prototype.step = function (dt) { if (this.state === 'rail' || this.state === 'bail') { this.time += dt; for (const k in this.buf) this.buf[k] -= dt; if (this.frozen) return; if (this.state === 'rail') { this._railStep(dt); this._orient(dt); } return; } step.call(this, dt); };
