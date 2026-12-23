// Everything that hangs: chain-hung signs, lamps, cables, pinned banners, flags. The geometry stays in the baked stage; each hung thing is a small
// pendulum on the CPU (gravity, air drag, gusts that roll across the stage, the wake of a passing horse) and the vertex shader leans it to match.
import * as THREE from 'three';
/** wind per stage: average speed in m/s and heading. Indoors it is only a draught. */
export const WIND = { farm: [3.4, 0.7], school: [2.9, -0.5], city: [3.6, 2.2], beach: [4, 1.2], mall: [2.7, 0.4], track: [3.2, 0.2], ski: [4.4, -0.9], factory: [3, 1.9], shop: [2.4, 0.3] };
const G = 9.8, clamp = (v, m) => Math.max(-m, Math.min(m, v));
export class Air {
  constructor(id) { const [v, a] = WIND[id] || [2, 0]; this.v = v; this.x = Math.sin(a); this.z = Math.cos(a); this.t = 0; }
  /** air speed at a point: a gust front travels down the wind, so neighbours move one after another */
  at(p, riders, out, reach = 0) {
    const s = this.t - (p.x * this.x + p.z * this.z) / 9, g = Math.max(0, 0.62 + 0.34 * Math.sin(s * 0.53) + 0.26 * Math.sin(s * 1.31 + 1.7) + 0.16 * Math.sin(s * 2.93 + p.x)), e = Math.sin(s * 0.41 + p.z * 0.2) * 0.35, v = this.v * g;
    out.x = v * (this.x + this.z * e); out.z = v * (this.z - this.x * e);
    if (riders) for (const r of riders) { const R = r.rider || r, dx = R.pos.x - p.x, dz = R.pos.z - p.z, dy = R.pos.y + 1.2 - p.y, q = Math.max(0, Math.sqrt(dx * dx + dy * dy + dz * dz) - reach); if (q > 5 || !R.vel) continue; const k = 0.85 * Math.exp(-q * q / 3.4); out.x += R.vel.x * k; out.z += R.vel.z * k; }
    return out;
  }
}
const W = { x: 0, z: 0 };
/** one hung thing. o: { p centre, n [x,z] facing, L pendulum length, k drag over mass, free, twist, reach } */
export class Sway {
  constructor(o) { Object.assign(this, { L: 1, k: 0.05, damp: 0.35, max: 0.5, reach: 0.5 }, o); this.a = this.va = this.b = this.vb = this.y = this.vy = 0; this.amp = 0; this.ph = (o.p.x * 1.7 + o.p.z * 2.3) % 6.28; }
  step(dt, air, riders) {
    air.at(this.p, riders, W, this.reach); const [nx, nz] = this.n, wn = W.x * nx + W.z * nz, wt = W.x * nz - W.z * nx, L = this.L, h = Math.min(dt, 0.05) / 2;
    for (let i = 0; i < 2; i++) {
      const r = wn - L * this.va; this.va += (-G / L * Math.sin(this.a) - this.damp * this.va + this.k * r * Math.abs(r) / L) * h; this.a = clamp(this.a + this.va * h, this.max); if (Math.abs(this.a) >= this.max) this.va *= -0.3;
      if (this.free) { const q = wt - L * this.vb; this.vb += (-G / L * Math.sin(this.b) - this.damp * this.vb + this.k * q * Math.abs(q) / L) * h; this.b = clamp(this.b + this.vb * h, this.max); if (Math.abs(this.b) >= this.max) this.vb *= -0.3; }
      if (this.twist) { this.vy += (-1.1 * this.y - 0.3 * this.vy + 0.035 * wn * wt * 0.4 + 0.02 * wt) * h; this.y = clamp(this.y + this.vy * h, 0.4); }
    }
    const v = Math.hypot(W.x, W.z); this.amp += (Math.min(1, v / 7) - this.amp) * Math.min(1, dt * 2.5); this.ph = (this.ph + (1.4 + v * 1.1) * dt) % 6283.18;
  }
}
const GLSL = (n) => `
attribute vec4 aHang; uniform vec4 uHa[${n}], uHb[${n}];
#ifdef HANG_INST
attribute vec2 iHang;
#endif
void hangAt( out vec3 o, out vec3 g, out vec3 hn ){
  o = g = hn = vec3( 0. ); if ( aHang.x < .5 ) return; float d = aHang.y;
#ifdef HANG_INST
  if ( iHang.x < .5 ) return; int i = int( iHang.x + .5 ) - 1; float sc = length( instanceMatrix[1].xyz ); if ( aHang.w <= 0. ) d = max( 0., iHang.y - position.y * sc );
#else
  int i = int( aHang.x + .5 ) - 1;
#endif
  vec4 a = uHa[i], b = uHb[i]; vec3 n = vec3( a.x, 0., a.y ), t = vec3( a.y, 0., -a.x ); float s = aHang.z, w = aHang.w, q = s * 2.1 + d * 1.3 - b.y;
  o = n * ( sin( a.z ) * d + sin( b.z ) * s ) + t * sin( a.w ) * d; o.y = d * ( 1. - cos( a.z ) * cos( a.w ) );
  o += n * b.x * w * ( sin( q ) + b.w + .35 * sin( q * 1.9 + s ) ); g = ( t * 2.1 + vec3( 0., -1.3, 0. ) ) * b.x * w * cos( q ); hn = n;
}`;
export class Hangers {
  constructor(id, list = []) {
    this.air = new Air(id); this.list = list.map((h) => new Sway({ ...h, p: new THREE.Vector3(...h.c) })); this.n = this.list.length;
    this.A = { value: this.list.map(() => new THREE.Vector4()) }; this.B = { value: this.list.map(() => new THREE.Vector4()) }; for (let i = 0; i < 240; i++) this.update(1 / 30); // already moving when the curtain goes up
  }
  update(dt, riders) { this.air.t += dt; this.list.forEach((h, i) => { h.step(dt, this.air, riders); this.A.value[i].set(h.n[0], h.n[1], h.a, h.b); this.B.value[i].set(h.wave * h.amp, h.ph, h.y, h.bias); }); }
  patch(m, inst) {
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey(); if (inst) m.defines = { ...m.defines, HANG_INST: 1 };
    m.onBeforeCompile = (sh, r) => { prev?.call(m, sh, r); sh.uniforms.uHa = this.A; sh.uniforms.uHb = this.B; const L = inst ? ' { mat3 im = mat3( instanceMatrix ); float s2 = dot( im[1], im[1] ); hO = ( hO * im ) / s2; hG = ( hG * im ) / sqrt( s2 ); hN = ( hN * im ) / sqrt( s2 ); }' : '';
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + GLSL(this.n)).replace('void main() {', `void main() {\nvec3 hO, hG, hN; hangAt( hO, hG, hN );${L}`).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize( objectNormal - sign( dot( objectNormal, hN ) ) * hG );').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += hO;'); };
    m.customProgramCacheKey = () => key + 'hang' + this.n + !!inst; return m;
  }
  depth(inst) { return this.patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), inst); }
}
