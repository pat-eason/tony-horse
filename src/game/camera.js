// Third-person chase camera with a dedicated vert mode, bail orbit and wall avoidance.
import * as THREE from 'three'; import { damp, clamp, wrapPi } from '../core/util.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), t1 = V(), t2 = V(), t3 = V();
export class ChaseCam {
  constructor(aspect) { this.cam = new THREE.PerspectiveCamera(60, aspect, 0.12, 900); this.yaw = 0; this.look = V(); this.pos = V(); this.first = true; this.shake = 0; this.fov = 60; this.h = 2.3; this.d = 5.6; this.look0 = 0; }
  kick(k) { this.shake = Math.min(0.5, this.shake + k); }
  update(dt, a, stage, pad) {
    const r = a.rider, c = this.cam, bail = a.phase !== 'ride', p = bail ? a.focus : r.pos; let d = this.d, h = this.h, up = 1.25, k = 6.5, yaw = this.yaw, sp = r.vel.length();
    if (bail) { yaw += dt * 0.35; d = 5.2; h = 2.4; up = a.phase === 'up' ? 1.1 : 0.7; k = 2; }
    else if (r.state === 'air' && r.vert) { const n = r.vert.n; yaw = Math.atan2(-n.x, -n.z); const q = clamp((r.pos.y - r.vert.R.a[1]) / 6); d = 7.2 + q; h = 2.6 + q * 2.4; k = 3.6; up = 0.75 + clamp(r.vel.y * 0.05, -0.7, 0.3); }
    else if (r.state === 'lip') { const n = r.lipV.n; yaw = Math.atan2(-n.x, -n.z) + 0.55; d = 6; k = 2.5; }
    else { const f = r.state === 'air' && r.fwdH ? r.fwdH : r.fwd, l = Math.hypot(f.x, f.z); if (l > 0.35) yaw = Math.atan2(f.x, f.z); k = r.state === 'air' ? 2.2 : sp < 1 ? 2.2 : 4.6; if (r.state === 'rail') { k = 3; h = 2.0; } if (r.state === 'manual') h = 1.9; h += clamp(-r.fwd.y, -0.35, 0.5) * 2.2; d += clamp(sp / 22) * 0.9; }
    const steep = r.state === 'ground' && r.up.y < 0.7; if (steep) k *= 0.35; if (this.first) this.yaw = yaw; else this.yaw += wrapPi(yaw - this.yaw) * (1 - Math.exp(-k * dt)); if (bail) this.yaw = yaw;
    t1.set(p.x, p.y + up, p.z); if (this.first) this.look.copy(t1); else { const s = 1 - Math.exp(-14 * dt); this.look.x += (t1.x - this.look.x) * s; this.look.z += (t1.z - this.look.z) * s; this.look.y += (t1.y - this.look.y) * (1 - Math.exp(-(r.state === 'air' ? (r.vert ? 13 : 8) : 12) * dt)); }
    t2.set(this.look.x - Math.sin(this.yaw) * d, this.look.y - up + h, this.look.z - Math.cos(this.yaw) * d);
    const dir = t3.copy(t2).sub(this.look), L = dir.length(); dir.divideScalar(L); let m = L; const hit = stage.ray(this.look, dir, L + 0.35); if (hit) m = Math.max(1.3, hit.d - 0.35); this.dist = this.first ? m : m < this.dist ? damp(this.dist, m, 18, dt) : damp(this.dist, m, 3, dt); t2.copy(this.look).addScaledVector(dir, this.dist);
    const g = stage.ground(t2, 0.6, 1.2); if (g && t2.y < g.p.y + 0.35) t2.y = g.p.y + 0.35;
    if (this.first) this.pos.copy(t2); else this.pos.lerp(t2, 1 - Math.exp(-16 * dt)); this.shake = damp(this.shake, 0, 7, dt); c.position.copy(this.pos); const s = this.shake * 0.35; c.position.x += (Math.random() - 0.5) * s; c.position.y += (Math.random() - 0.5) * s;
    c.lookAt(this.look.x + Math.sin(this.yaw) * 1.2, this.look.y - 0.05, this.look.z + Math.cos(this.yaw) * 1.2); const F = (this.wide || 58) + clamp((sp - 9) / 12) * 9 + (a.rider.special ? 2 : 0); this.fov = this.first ? F : damp(this.fov, F, 3, dt); c.fov = this.fov; c.updateProjectionMatrix(); this.first = false;
  }
  cut() { this.first = true; }
}
