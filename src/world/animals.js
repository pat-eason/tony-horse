// Farm animals (tools/models/animals.py -> public/models/animals): one skinned body each, plus a light one for far away.
import { asset } from '../core/asset.js';
import * as THREE from 'three'; import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'; import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'; import { dynMaterial } from '../core/dynlight.js'; import { damp, clamp, wrapPi } from '../core/util.js';
const LIB = {}, WAIT = {}, ID = { cow: ['cow', 'cow2'], pig: ['pig'], chicken: ['hen2', 'hen', 'hen3'] }, X = new THREE.Vector3(1, 0, 0), q1 = new THREE.Quaternion(), e1 = new THREE.Euler(0, 0, 0, 'YXZ');
export const beastOf = (it) => { const L = ID[it.kind]; return L && L[(it.v || 0) % L.length]; };
export const loadAnimals = (items) => Promise.all([...new Set(items.map(beastOf).filter(Boolean))].map((id) => WAIT[id] ||= new GLTFLoader().loadAsync(asset(`models/animals/${id}.glb`)).then((g) => { LIB[id] = g.scene; }).catch((e) => console.warn('animal', id, e.message))));
// stride: metres per full step. amp: leg swing. feed: how far neck, head and body tip down to eat
const GAIT = { cow: { stride: 1.5, amp: 0.36, feed: [0.92, 0.32, 0], fix: [5, 9], up: [4, 8] }, pig: { stride: 0.85, amp: 0.46, feed: [0.3, 0.26, 0.03], fix: [3, 6], up: [2, 5] }, hen: { stride: 0.34, amp: 0.6, feed: [1.15, 0.45, 0.42], fix: [0.5, 1.6], up: [0.8, 3] } };
const LEGS = [['hleg_l', 'hshin_l', 0, 0], ['fleg_l', 'fshin_l', 0.25, 1], ['hleg_r', 'hshin_r', 0.5, 0], ['fleg_r', 'fshin_r', 0.75, 1]];
export class Beast {
  constructor(id, seed = 0) {
    this.obj = new THREE.Group(); this.kind = id.replace(/\d/, ''); this.G = GAIT[this.kind]; this.ph = seed % 1; this.t = seed * 7; this.feed = 0; this.eat = seed % 1 > 0.5; this.next = (seed * 3.7) % 4; this.yaw = 0; this.B = {}; this.R = {}; const src = LIB[id]; if (!src) return;
    const c = clone(src); this.obj.add(c); c.updateMatrixWorld(true); c.traverse((n) => { if (n.isBone) this.B[n.name] = n; if (!n.isMesh) return; const mt = n.material, lo = /_lo/.test(n.name) || /_lo/.test(n.parent?.name); (this[lo ? 'lo' : 'hi'] ||= []).push(n); if (mt.map) mt.map.anisotropy = 4; n.material = dynMaterial({ map: mt.map, bump: lo ? null : mt.normalMap || null, bumpK: 0.9, vertexColors: false, rough: 0.8, unique: true }); n.castShadow = n.receiveShadow = true; n.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.7, 0), 1.9); });
    for (const [k, b] of Object.entries(this.B)) { const p = b.parent.getWorldQuaternion(new THREE.Quaternion()); this.R[k] = { l: b.quaternion.clone(), p, i: p.clone().invert() }; } this.detail(false);
  }
  detail(on) { if (!this.lo || this.fine === on) return; this.fine = on; for (const m of this.lo) m.visible = !on; for (const m of this.hi) m.visible = on; }
  /** the light of the ground it has wandered onto */
  light(c, dt) { for (const m of this.obj.lit ||= [...(this.lo || []), ...(this.hi || [])]) m.material.userData.amb.value.lerp(c, Math.min(1, dt * 4)); }
  /** turn a bone by angles given in the animal's own space: x nods down, y looks left, z rolls */
  turn(k, x, y = 0, z = 0) { const b = this.B[k], r = this.R[k]; if (!b) return; b.quaternion.copy(r.i).multiply(q1.setFromEuler(e1.set(x, y, z))).multiply(r.p).multiply(r.l); }
  /** v: speed in m/s; look: yaw towards something worth staring at, or null; kick: on its side and not happy */
  update(dt, v, look = null, kick = false) {
    const G = this.G, hen = this.kind === 'hen'; this.t += dt; this.ph = (this.ph + v * dt / (G.stride * (1 + Math.min(1, v / 4) * 0.7))) % 1; const go = clamp(v / 0.35), A = G.amp * go * (1 + Math.min(0.5, v * 0.12)); this.next -= dt; if (this.next < 0) { this.eat = !this.eat; const [a, b] = this.eat ? G.fix : G.up; this.next = a + (b - a) * Math.abs(Math.sin(this.t * 91.7)); }
    this.feed = damp(this.feed, this.eat && go < 0.2 && look === null && !kick ? 1 : 0, hen ? 13 : 2.6, dt); this.yaw = damp(this.yaw, look === null || kick ? Math.sin(this.t * 0.31) * 0.16 * (1 - this.feed) : clamp(wrapPi(look), -0.95, 0.95), hen ? 14 : 3.5, dt); const f = this.feed, nib = f * Math.sin(this.t * (hen ? 24 : 5.5)) * (hen ? 0.1 : 0.035), bob = hen ? Math.sin(this.ph * Math.PI * 4) * 0.16 * go : Math.sin(this.ph * Math.PI * 4) * 0.045 * go;
    this.turn('body', G.feed[2] * f, 0, Math.sin(this.ph * Math.PI * 2) * 0.025 * go); this.turn('neck', G.feed[0] * f + nib + bob, this.yaw * 0.6); this.turn('head', G.feed[1] * f - bob * (hen ? 1 : 0.4), this.yaw * 0.5); this.turn('tail', 0, 0, hen ? 0 : Math.sin(this.t * (this.kind === 'pig' ? 7 : 1.7)) * (this.kind === 'pig' ? 0.2 : 0.16 + 0.2 * Math.max(0, Math.sin(this.t * 0.43))));
    for (const [leg, shin, o, fore] of LEGS) { if (!this.B[leg]) continue; const p = ((this.ph + o) % 1) * Math.PI * 2, s = kick ? Math.sin(this.t * 11 + o * 9) * 0.3 : Math.sin(p) * A, lift = kick ? 0.35 + 0.25 * Math.sin(this.t * 13 + o * 7) : Math.max(0, -Math.cos(p)) * A * 1.5, k = fore ? 1 : -0.55; this.turn(leg, s - (fore ? 0.25 : -0.3) * lift - G.feed[2] * f, 0, 0); this.turn(shin, lift * k * (hen ? -1.4 : 1), 0, 0); }
  }
}
