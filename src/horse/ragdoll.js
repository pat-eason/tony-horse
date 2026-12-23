// Verlet ragdoll. 17 particles, distance constraints, sphere-vs-world collision, then bones are aimed at particles.
import * as THREE from 'three';
import { BONES, BI } from './mesh.js';
const v = () => new THREE.Vector3(), a = v(), b = v(), c = v(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m = new THREE.Matrix4();
const P = ['pL', 'pR', 'cL', 'cR', 'wt', 'pt', 'nk', 'hd', 'mz', 'fLk', 'fLh', 'fRk', 'fRh', 'hLk', 'hLh', 'hRk', 'hRh'], PI = Object.fromEntries(P.map((n, i) => [n, i]));
const RAD = [.2, .2, .2, .2, .15, .15, .13, .13, .08, .06, .06, .06, .06, .06, .06, .06, .06], INV = [.7, .7, .7, .7, .7, .7, 1, 1, 1.3, 1.4, 1.6, 1.4, 1.6, 1.4, 1.6, 1.4, 1.6];

export class Ragdoll {
  constructor(h) {
    const J = h.J; this.h = h; const s = h.shape, w = 0.17 * s.bulk;
    this.rest = { pL: [w, J.root[1] - 0.05, J.root[2]], pR: [-w, J.root[1] - 0.05, J.root[2]], cL: [w, J.chest[1] - 0.05, J.chest[2]], cR: [-w, J.chest[1] - 0.05, J.chest[2]], wt: [0, J.chest[1] + 0.18, J.chest[2] - 0.05], pt: [0, J.root[1] + 0.18, J.root[2]], nk: J.neck2, hd: J.head, mz: J.muzzle, fLk: J.fL2, fLh: [J.fL4[0], 0.06, J.fL4[2]], fRk: J.fR2, fRh: [J.fR4[0], 0.06, J.fR4[2]], hLk: J.hL3, hLh: [J.hL5[0], 0.06, J.hL5[2]], hRk: J.hR3, hRh: [J.hR5[0], 0.06, J.hR5[2]] };
    const C = []; const link = (x, y, st = 1, min = 0) => C.push([PI[x], PI[y], st, min]);
    const box = ['pL', 'pR', 'cL', 'cR', 'wt', 'pt']; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) link(box[i], box[j]);
    link('cL', 'nk'); link('cR', 'nk'); link('wt', 'nk', 0.6); link('nk', 'hd'); link('hd', 'mz'); link('nk', 'mz', 1, 0.75); link('wt', 'hd', 1, 0.6); link('mz', 'cL', 1, 0.5); link('mz', 'cR', 1, 0.5);
    for (const [x, o] of [['L', 'R'], ['R', 'L']]) { link('c' + x, `f${x}k`); link('c' + o, `f${x}k`, 0.35, 0.62); link(`f${x}k`, `f${x}h`); link('c' + x, `f${x}h`, 1, 0.5); link('p' + x, `f${x}k`, 1, 0.45); link('p' + x, `h${x}k`); link('p' + o, `h${x}k`, 0.35, 0.62); link(`h${x}k`, `h${x}h`); link('p' + x, `h${x}h`, 1, 0.5); link('c' + x, `h${x}k`, 1, 0.5); link('wt', `f${x}k`, 1, 0.75); link('pt', `h${x}k`, 1, 0.75); }
    link('fLk', 'fRk', 0.5, 0.5); link('hLk', 'hRk', 0.5, 0.5);
    this.C = C; this.x = P.map(v); this.o = P.map(v); this.hist = []; this.active = false; this.sc = 1;
  }
  /** start from the current pose with a linear velocity and spin (world axis * rad/s) */
  start(vel, spin) {
    const h = this.h, g = h.group; g.updateMatrixWorld(true); this.sc = g.scale.x; const bone = { pL: 'root', pR: 'root', cL: 'chest', cR: 'chest', wt: 'chest', pt: 'root', nk: 'neck2', hd: 'head', mz: 'head', fLk: 'fL2', fLh: 'fL3', fRk: 'fR2', fRh: 'fR3', hLk: 'hL3', hLh: 'hL4', hRk: 'hR3', hRh: 'hR4' };
    this.D = this.C.map(([i, j]) => a.set(...this.rest[P[i]]).distanceTo(b.set(...this.rest[P[j]])) * this.sc);
    const com = v(); P.forEach((n, i) => { const J = h.J[bone[n]], r = this.rest[n]; this.x[i].set(r[0] - J[0], r[1] - J[1], r[2] - J[2]).applyMatrix4(h.bone(bone[n]).matrixWorld); if (i < 6) com.addScaledVector(this.x[i], 1 / 6); });
    P.forEach((n, i) => { a.copy(vel); if (spin) a.add(b.copy(spin).cross(c.copy(this.x[i]).sub(com))); a.x += (Math.random() - 0.5) * 1.5; a.z += (Math.random() - 0.5) * 1.5; this.o[i].copy(this.x[i]).addScaledVector(a, -1 / 120); });
    this.active = true; this.t = 0; this.hist.length = 0; this.still = 0; this.impact = 0; this.acc = 0;
  }
  step(dt, world) {
    this.acc += Math.min(dt, 0.05); this.impact = 0; while (this.acc >= 1 / 120) { this.acc -= 1 / 120; this._sub(1 / 120, world); }
    this.t += dt; if (this.hist.length < 400) this.hist.push(this.x.map((p) => p.clone())); this.apply();
  }
  /** nothing may start on the wrong side of a wall or floor */
  settle(world) { const m0 = v(); for (let i = 0; i < 6; i++) m0.addScaledVector(this.x[i], 1 / 6); P.forEach((n, i) => { const x = this.x[i], r = RAD[i] * this.sc; a.copy(x).sub(m0); const L = a.length(); if (L < 1e-4) return; const hit = world.ray(m0, a.divideScalar(L), L + r * 0.5); if (!hit) return; c.copy(this.o[i]).sub(x); x.copy(hit.p).addScaledVector(hit.n, r); this.o[i].copy(x).add(c); if (c.dot(hit.n) > 0 === false) this.o[i].addScaledVector(hit.n, -c.dot(hit.n)); }); }
  /** put the whole heap somewhere else, at rest */
  shift(d) { this.x.forEach((p, i) => { p.add(d); this.o[i].copy(p); }); this.center.add(d); }
  _sub(h, world) {
    let mv = 0; for (let i = 0; i < P.length; i++) { const x = this.x[i], o = this.o[i]; a.copy(x).sub(o).multiplyScalar(0.9992).clampLength(0, 42 * h); mv = Math.max(mv, a.length() / h); o.copy(x); x.add(a); x.y -= 19 * h * h; }
    for (let it = 0; it < 7; it++) this.C.forEach(([i, j, st, min], k) => { a.copy(this.x[j]).sub(this.x[i]); const d = a.length() || 1e-6, L = this.D[k]; if (min && d > L * min && d < L) return; const goal = min && d < L * min ? L * min : L, wi = INV[i], wj = INV[j]; a.multiplyScalar((d - goal) / d * st / (wi + wj)); this.x[i].addScaledVector(a, wi); this.x[j].addScaledVector(a, -wj); });
    for (let i = 0; i < P.length; i++) {
      const x = this.x[i], o = this.o[i], r = RAD[i] * this.sc, hit = world.sphere(o, x, r); if (!hit) continue;
      a.copy(x).sub(o); const vn = a.dot(hit.n); x.copy(hit.p); b.copy(a).addScaledVector(hit.n, -vn); // tangential motion
      if (-vn / h > this.impact) this.impact = -vn / h; const fr = i < 9 ? 0.955 : 0.9; o.copy(x).addScaledVector(b, -fr).addScaledVector(hit.n, Math.max(vn * 0.28, -r * 0.7)); // never leave the old position under the floor: the next step would not see it cross
    }
    this.still = mv < 1.4 ? this.still + h : 0;
  }
  /** pose bones from particles (also used for network/rewind playback) */
  apply(X = this.x) {
    const h = this.h, J = h.J, g = h.group, inv = m.copy(g.matrixWorld).invert().clone(), oq = g.getWorldQuaternion(new THREE.Quaternion()).invert();
    const f = v().copy(X[2]).add(X[3]).sub(X[0]).sub(X[1]).normalize(), l = v().copy(X[0]).sub(X[1]).add(X[2]).sub(X[3]), u = v().crossVectors(f, l).normalize(); l.crossVectors(u, f).normalize();
    const wq = new THREE.Quaternion().setFromRotationMatrix(m.makeBasis(l, u, f)); // world rotation of the trunk
    const pc = v().copy(X[0]).add(X[1]).multiplyScalar(0.5).addScaledVector(u, 0.05 * this.sc); h.overPos.copy(pc).applyMatrix4(inv);
    const Q = h.overQ; Q.forEach((z) => z.identity()); Q[0].copy(oq).multiply(wq);
    const W = { chest: wq, root: wq }; // world rotations by bone
    const aim = (bone, par, from, to, pf, pt) => { a.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize(); b.copy(pt).sub(pf).normalize().applyQuaternion(q.copy(W[par]).invert()); Q[BI[bone]].setFromUnitVectors(a, b); W[bone] = W[par].clone().multiply(Q[BI[bone]]); };
    const nb = v().copy(X[2]).add(X[3]).multiplyScalar(0.5).addScaledVector(u, 0.19 * this.sc).addScaledVector(f, 0.28 * this.sc);
    aim('neck1', 'chest', J.neck1, J.neck2, nb, X[6]); aim('neck2', 'neck1', J.neck2, J.head, X[6], X[7]); aim('head', 'neck2', J.head, J.muzzle, X[7], X[8]); Q[BI.jaw].setFromAxisAngle(a.set(1, 0, 0), 0.45);
    for (const [s, k] of [['L', 0], ['R', 2]]) {
      const hip = v().set(...J[`f${s}1`]).sub(b.set(...J.root)).multiplyScalar(this.sc).applyQuaternion(wq).add(pc); aim(`f${s}1`, 'chest', J[`f${s}1`], J[`f${s}2`], hip, X[9 + k]); aim(`f${s}2`, `f${s}1`, J[`f${s}2`], J[`f${s}4`], X[9 + k], X[10 + k]);
      const h2 = v().set(...J[`h${s}1`]).sub(b.set(...J.root)).multiplyScalar(this.sc).applyQuaternion(wq).add(pc); aim(`h${s}1`, 'root', J[`h${s}1`], J[`h${s}3`], h2, X[13 + k]); aim(`h${s}3`, `h${s}1`, J[`h${s}3`], J[`h${s}5`], X[13 + k], X[14 + k]);
    }
    h.over = 1; this.wq = wq; this.center = pc; this.fwd = f; this.up = u;
  }
}
