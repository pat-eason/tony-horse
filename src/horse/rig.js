// A renderable, posable horse. Poses are euler targets that get damped toward; legs can be planted with IK.
import * as THREE from 'three';
import { BONES, PARENT, BI, horseGeometry } from './mesh.js';
import { coatMaterial, applyCoat } from './coat.js';
import { construct } from './constructs.js';
import { dynMaterial } from '../core/dynlight.js';
import { hairMesh } from './hair.js';
import { Kit } from '../core/kit.js';
import { buildGear } from './gear.js';
import { clamp, hexLin } from '../core/util.js';

export const LEGS = ['fL', 'fR', 'hL', 'hR'];
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e1 = new THREE.Euler(), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4();
export const COM = 1.15;
let _hoof; /** hoof capsule: sloped toe, lower heel, slight flare, soft coronet band */
function hoofGeo() {
  if (_hoof) return _hoof; const P = [], I = [], R = [[0.066, 0, 0.012, 0.0], [0.0655, 0.012, 0.011, 0.0], [0.059, 0.05, -0.001, 0.0], [0.052, 0.086, -0.015, -0.012], [0.05, 0.096, -0.02, -0.014], [0.043, 0.104, -0.024, -0.016], [0.03, 0.108, -0.026, -0.016]], n = 18;
  for (const [r, y, z, dy] of R) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), back = c < 0 ? 0.86 : 1.06; P.push(sn * r * (c < -0.6 ? 0.92 : 1), y + (c < 0 ? dy * -c : 0), z + c * r * back); }
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); } const b = P.length / 3; P.push(0, 0, 0); for (let i = 0; i < n; i++) I.push(b, i + 1, i);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return _hoof = g.toNonIndexed();
}

export class Horse {
  constructor(cfg) {
    this.group = new THREE.Group(); this.body = new THREE.Group(); this.group.add(this.body); // body pivots about the centre of mass
    this.off = new THREE.Group(); this.body.add(this.off);
    this.coat = coatMaterial(); this.amb = this.coat.userData.amb;
    const n = BONES.length; this.tgt = new Float32Array(n * 3); this.cur = new Float32Array(n * 3);
    this.b = { yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, z: 0 }; this.bt = { ...this.b }; // body offset current/target
    this.trick = new THREE.Quaternion(); this.plant = LEGS.map(() => ({ w: 0, t: new THREE.Vector3() })); this.plantCur = LEGS.map(() => ({ w: 0, t: new THREE.Vector3() }));
    this.over = 0; this.overQ = BONES.map(() => new THREE.Quaternion()); this.overPos = new THREE.Vector3(); // ragdoll override
    this.mode = 'pose'; this.time = Math.random() * 100; this.springs = []; this.vis = {};
    this.setConfig(cfg);
  }
  /** body: a stand-in from stretchHorse, to look at while the real one is grown */
  setConfig(cfg, body) {
    this.skeleton?.dispose();
    this.constructFx?.dispose();
    this.constructFx = null;
    const model = construct(cfg.id);
    const { geometry, joints: J, shape } = model || body || horseGeometry(cfg.shape); if (this.skin?.geometry.userData.standIn) this.skin.geometry.dispose(); const keep = this.cfg; this.cfg = cfg; this.J = J; this.shape = shape;
    if (!model) applyCoat(this.coat, cfg, J);
    else if (!this.hardSurface) {
      this.hardSurface = dynMaterial({ rough: .48, unique: true, side: THREE.DoubleSide });
      this.hardSurface.userData.amb = this.amb;
    }
    while (this.off.children.length) this.off.remove(this.off.children[0]);
    this.hair?.geometry.dispose(); this.hair?.material.dispose();
    this.bones = BONES.map((nm) => { const b = new THREE.Bone(); b.name = nm; const j = J[nm], p = PARENT[nm] ? J[PARENT[nm]] : [0, 0, 0]; b.position.set(j[0] - p[0], j[1] - p[1], j[2] - p[2]); b.userData.rest = b.position.clone(); return b; });
    BONES.forEach((nm, i) => { if (PARENT[nm]) this.bones[BI[PARENT[nm]]].add(this.bones[i]); });
    this.off.add(this.bones[0]); this.off.position.set(0, -COM, 0); this.body.position.y = COM; this.off.updateMatrixWorld(true);
    const inv = BONES.map((nm) => new THREE.Matrix4().makeTranslation(-J[nm][0], -J[nm][1], -J[nm][2])); this.skeleton = new THREE.Skeleton(this.bones, inv);
    this.skin = new THREE.SkinnedMesh(geometry, model ? this.hardSurface : this.coat); this.skin.bind(this.skeleton, new THREE.Matrix4()); this.skin.castShadow = this.skin.receiveShadow = true; this.skin.frustumCulled = false; this.off.add(this.skin);
    this.hair = model ? null : hairMesh({ ...cfg, fullShape: shape }, J, this.skeleton); if (this.hair) this.off.add(this.hair);
    if (model) {
      this.tongue = null;
      this.rigid = [];
      this.mouth = this.lipCurl = 0;
    } else this._face();
    this._hooves(cfg.id !== 'trojan');
    this.gear = buildGear(this, cfg);
    this.constructFx = model?.mount(this);
    this.group.scale.setScalar(shape.scale); this._ikTables(); this._initSprings();
    for (const o of [this.hair, ...this.rigid]) if (o) o.traverse?.((c) => { if (c.material) c.userData.horseLit = true; });
    if (!keep) this.cur.fill(0);
    return this;
  }
  bone(n) { return this.bones[BI[n]]; }
  attach(bone, obj) { this.bone(bone).add(obj); (this.rigid ||= []).push(obj); return obj; }
  _face() {
    this.rigid = []; const J = this.J, E = J.eyeS, H = J.head, s = this.shape.head, c = this.cfg;
    // Shared almond boundary keeps the wet eye flush with both lid margins.
    for (const wet of [true, false]) {
      const pos = [], col = [], idx = [], N = 40, geo = new THREE.BufferGeometry();
      for (const side of [-1,1]) {
        const point = (u,v,d,color) => {
          pos.push(side*(E[0]+s*(.94*d-.34*u)), E[1]-H[1]+s*v, E[2]-H[2]+s*(.94*u+.34*d));
          col.push(...new THREE.Color(color).toArray());
        };
        const edge = a => { const x = Math.cos(a), y = Math.sin(a); return [.0299*x+.001*x*x, y*(y>0?.0136:.0138)*(1-(y>0?.29:.37)*x*x)-.004*x-.002*x*x]; };
        const depth = (u,v) => .0158-11.5*(u*u+v*v);
        const rings = wet ? 15 : 4;
        for (let j=0;j<=rings;j++) for (let i=0;i<N;i++) {
          const a=i*2*Math.PI/N, x=Math.cos(a), y=Math.sin(a), [u,v]=edge(a), k=pos.length/3;
          if (wet) {
            const t=j/rings, U=u*t, V=v*t, r=Math.hypot(U+.002,V), pupil=Math.hypot((U+.002)/.014,V/.0045);
            const iris=new THREE.Color(c.eye).multiplyScalar((.77-.74*y*t)*(.85+.15*Math.sin(i*33)));
            const dye=new THREE.Color(pupil<1?0x060404:r>.017?U>.022?0x321617:0x100909:iris);
            const sky=THREE.MathUtils.smoothstep(V,-.003,.009)*(1-t**4);
            const glint=Math.exp(-(((U-.007)/.0038)**2+((V-.005)/.0021)**2));
            point(U,V,depth(U,V),dye.add(new THREE.Color(.061,.08,.109).multiplyScalar(sky)).addScalar(.65*glint));
          } else {
            const w=[0,.0008,.0017,.003,.005][j], d=[0,.00045,0,-.0015,-.005][j];
            const color=[0x150d0c,0x31221c,0x36241c,0x473129,c.coat][j];
            point(u+w*x,v+w*y,depth(u,v)+d,color);
          }
          if(j) { const l=i===N-1?k-N+1:k+1; if(side>0) idx.push(k-N,l,k,l-N,l,k-N); else idx.push(k-N,k,l,l-N,k-N,l); }
        }
        if (!wet) for(let i=0;i<32;i++) {
          const a=.45+i*.075, [u,v]=edge(a), d=depth(u,v), k=pos.length/3, h=.009+.003*Math.sin(i*41);
          point(u-.0011,v+.001,d+.0007,0x180e09); point(u+.0011,v+.001,d+.0007,0x180e09);
          point(u-.006,v-.003+.002*Math.cos(i),d+h,0x38241a); idx.push(k,k+1,k+2);
        }
      }
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); geo.setIndex(idx); geo.computeVertexNormals();
      this.attach('head', new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:wet?.12:.68})));
    }
    // Build each dental arcade as one strip. Grooves stop short of the gum.
    const oral = (bone,q,p,rough,build) => {
      const pos=[], col=[], idx=[], geo=new THREE.BufferGeometry();
      const vertex=(x,y,z,color,shade=1)=>{
        pos.push(x,y,z); col.push(...new THREE.Color(color).multiplyScalar(shade).toArray());
      };
      const sweep=(n,m,fn)=>{
        const start=pos.length/3;
        for(let i=0;i<=n;i++) for(let j=0;j<m;j++) {
          const a=start+i*m+j, b=start+i*m+(j+1)%m;
          fn(i/n,j);
          if(i) idx.push(a-m,a,b,b,b-m,a-m);
        }
        for(let j=1;j<m-1;j++) {
          const end=start+n*m;
          idx.push(start,start+j,start+j+1,end,end+j+1,end+j);
        }
      };
      build(sweep,vertex);
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); geo.setIndex(idx); geo.computeVertexNormals();
      const obj=this.attach(bone,new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:rough,side:THREE.DoubleSide})));
      obj.position.set(0,H[1]+s*(-.6418*q+.7669*p)-J[bone][1],H[2]+s*(.7669*q+.6418*p)-J[bone][2]);
      obj.rotation.x=.697; obj.scale.setScalar(s);
      return obj;
    };
    for(const dir of [1,-1]) oral(dir>0?'head':'jaw',dir>0?.581:.562,dir>0?-.074:-.038,.42,(sweep,vertex)=>{
      const section=[[-.011,.021],[-.001,.021],[0,.006],[-.0004,.001],[-.002,0],[-.009,0],[-.011,.002]];
      sweep(48,section.length,(t,j)=>{
        const a=(t-.5)*2.12, groove=Math.pow(Math.cos(t*6*Math.PI),12), [z,y]=section[j];
        const r=.041+z-.0008*groove;
        vertex(r*Math.sin(a),dir*(y+.001*groove+.001*a*a),r*Math.cos(a)-.041,0xe5d9b9,(1-.23*groove)*(.94-.25*a*a));
      });
      sweep(24,10,(t,j)=>{
        const a=(t-.5)*2.44, b=j*Math.PI/5, r=.034+.009*Math.cos(b);
        vertex(r*Math.sin(a),dir*(.016+.008*Math.sin(b)),r*Math.cos(a)-.041,0x36171a);
      });
    });
    this.tongue=oral('jaw',.405,-.047,.48,(sweep,vertex)=>{
      sweep(18,20,(t,j)=>{
        const a=j*Math.PI/10, taper=Math.sqrt(1-t**7), x=Math.cos(a);
        vertex(.032*x*taper,(.0065*Math.sin(a)-.0016*Math.exp(-28*x*x))*taper-.005*(1-t)**2-.0004*t,.13*t,0x653740,.24+.76*t);
      });
    });
    this.mouth=0; this.lipCurl=0;
  }
  _hooves(render) {
    const J = this.J, col = this.cfg.hoof || '#2b2522'; this.hoofLocal = {}; const u = 0.6 + 0.4 * this.shape.bulk;
    for (const l of LEGS) {
      const last = l[0] === 'f' ? 3 : 4, a = J[l + last], b = J[l + (last + 1)], k = new Kit();
      this.hoofLocal[l] = new THREE.Vector3(0, -a[1], b[2] - a[2]);
      if (!render) continue;
      k.add(hoofGeo(), col, [0, -a[1], b[2] - a[2] - 0.01], 0, [u * 1.13, 1.02, u * 1.15 * (l[0] === 'f' ? 1 : 0.94)]);
      this.attach(l + last, k.mesh({ rough: 0.42 }));
    }
  }
  // ---- leg IK: joint angles as a function of a single fold parameter, solved by table lookup
  _angles(l, f) { return l[0] === 'f' ? [-0.75 * f, 1.55 * f, 0] : [-0.62 * f, 1.25 * f, -1.12 * f, 0]; }
  _ikTables() {
    this.tab = {};
    for (const l of LEGS) {
      const J = this.J, n = l[0] === 'f' ? 4 : 5, T = [];
      for (let i = 0; i <= 30; i++) { const f = -0.12 + i / 30 * 1.72, a = this._angles(l, f); let y = 0, z = 0, s = 0; for (let k = 1; k < n; k++) { if (k < n - 1) s += a[k - 1]; else s = 0; /* pastern stays level */ const p = J[l + k], q = J[l + (k + 1)], dy = q[1] - p[1], dz = q[2] - p[2], c = Math.cos(s), sn = Math.sin(s); y += dy * c - dz * sn; z += dy * sn + dz * c; } T.push([f, Math.hypot(y, z), Math.atan2(z, -y)]); }
      this.tab[l] = T;
    }
  }
  _ik(l, target, w) { // target in group space (unscaled)
    const f = l[0] === 'f', par = this.bone(f ? 'chest' : 'root'), hip = this.bone(l + '1');
    m1.copy(par.matrixWorld).premultiply(this._gi); v1.copy(hip.position).applyMatrix4(m1); v2.copy(target).sub(v1); // group space
    q1.setFromRotationMatrix(m1).invert(); v2.applyQuaternion(q1); // parent space
    const T = this.tab[l], d = clamp(Math.hypot(v2.y, v2.z), T[30][1], Math.max(T[0][1], T[1][1])); let i = 1; while (i < 30 && T[i][1] > d) i++;
    const a = T[i - 1], b = T[i], k = clamp((a[1] - d) / (a[1] - b[1] || 1)), fold = a[0] + (b[0] - a[0]) * k, ang = a[2] + (b[2] - a[2]) * k, want = Math.atan2(v2.z, -v2.y), A = this._angles(l, fold), base = -(want - ang);
    // positive x-rotation swings a hanging leg backwards (-z), hence the sign
    const n = A.length; let sum = base; const out = [base + A[0]]; for (let j = 1; j < n - 1; j++) { out.push(A[j]); } for (let j = 0; j < n - 1; j++) sum += A[j];
    e1.setFromQuaternion(q2.copy(q1).invert(), 'YXZ'); out.push(-sum - e1.x);
    const side = Math.atan2(v2.x, -v2.y);
    for (let j = 0; j < n; j++) { const o = BI[l + (j + 1)] * 3; this.cur[o] += (clamp(out[j], -2.6, 2.6) - this.cur[o]) * w; if (j === 0) this.cur[o + 2] += (side - this.cur[o + 2]) * w; }
  }
  rot(n, x = 0, y = 0, z = 0) { const i = BI[n] * 3; this.tgt[i] += x; this.tgt[i + 1] += y; this.tgt[i + 2] += z; return this; }
  /** FK leg: swing>0 is forward, fold bends knee/hock and tucks the hoof, splay>0 outward */
  leg(l, swing, fold = 0, splay = 0) {
    const s = l[1] === 'L' ? 1 : -1;
    if (l[0] === 'f') this.rot(l + '1', -swing - 0.35 * fold, 0, s * splay).rot(l + '2', 1.5 * fold).rot(l + '3', 0.7 * fold);
    else this.rot(l + '1', -swing - 0.62 * fold, 0, s * splay).rot(l + '2', 1.2 * fold).rot(l + '3', -1.05 * fold).rot(l + '4', 0.8 * fold);
    return this;
  }
  foot(l, x, y, z, w = 1) { const p = this.plant[LEGS.indexOf(l)], h = this.hoofRest(l); p.w = w; p.t.set(h[0] + x, h[1] + y, h[2] + z); return this; }
  hoofRest(l) { return this.J[l + (l[0] === 'f' ? 4 : 5)]; }
  begin() { this.tgt.fill(0); this.rot('neck1', -0.1).rot('neck2', 0.08).rot('head', 0.26); /* natural head carriage */ Object.assign(this.bt, { yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, z: 0 }); for (const p of this.plant) p.w = 0; }
  /** put a hip/shoulder at a given height & z in group space after the body pitch in bt */
  seat(which, height, z) {
    const j = this.J[which === 'hind' ? 'hL1' : 'fL1'], p = this.bt.pitch, y0 = j[1] - COM, c = Math.cos(p), s = Math.sin(p);
    this.bt.y = height - COM - (y0 * c - j[2] * s); this.bt.z = (z ?? j[2]) - (y0 * s + j[2] * c); return this;
  }
  update(dt, rate = 14) {
    this.time += dt; const k = 1 - Math.exp(-rate * dt), cu = this.cur, tg = this.tgt; this.coat.userData.u.uTime.value = this.time;
    for (let i = 0; i < cu.length; i++) cu[i] += (tg[i] - cu[i]) * k;
    for (const q in this.b) { let d = this.bt[q] - this.b[q]; if (q === 'yaw') d = Math.atan2(Math.sin(d), Math.cos(d)); this.b[q] += d * k; }
    const b = this.b; this.body.position.set(b.x, COM + b.y, b.z); this.body.quaternion.setFromEuler(e1.set(b.pitch, b.yaw, b.roll, 'YXZ')).multiply(this.trick);
    this._apply(0, 3);
    // IK only reads the chest and root transforms. Update their ancestor chain
    // here and leave the full traversal until the final pose is ready.
    this.bone('chest').updateWorldMatrix(true, false);
    this._gi = m2.copy(this.group.matrixWorld).invert();
    LEGS.forEach((l, i) => { const p = this.plant[i], c = this.plantCur[i]; c.w += (p.w - c.w) * Math.min(1, k * 1.3); if (p.w > 0) { if (c.w < 0.05) c.t.copy(p.t); else c.t.lerp(p.t, Math.min(1, k * 2.2)); } if (c.w > 0.01) this._ik(l, c.t, c.w); });
    this._apply(3, BONES.length);
    if (this.over > 0) { // ragdoll pose is stored in group space, so convert the trunk into the (moving) offset node
      const r = this.bones[0]; m1.copy(this.group.matrixWorld).invert().multiply(this.off.matrixWorld).invert(); v1.copy(this.overPos).applyMatrix4(m1); r.position.lerp(v1, this.over); q1.setFromRotationMatrix(m1.extractRotation(m1)).multiply(this.overQ[0]); r.quaternion.slerp(q1, this.over);
      for (let i = 1; i < BONES.length; i++) this.bones[i].quaternion.slerp(this.overQ[i], this.over); } else this.bones[0].position.copy(this.bones[0].userData.rest);
    if (this.earSet) for (const [n, x] of [['earL', -1], ['earR', 1]]) this.bone(n).rotation.set(-0.3 + this.bone(n).rotation.x * 0.3, 0, x * this.earSet); // under a hat the ears stick out sideways, like a donkey's
    this._mouth(); this.group.updateMatrixWorld(true); this._spring(dt); this.constructFx?.tick(dt); if (this.tongue) this.tongue.scale.z = this.shape.head * (1 + (this.lick || 0)); this.gearTick?.(dt);
  }
  /** 0..1 jaw drop and -1..1 lip curl on top of whatever the pose is doing: used for talking, singing and chewing */
  _mouth() { const j = Math.max(this.mouth || 0, (this.grin || 0) * 0.3), l = Math.max(this.lipCurl || 0, this.grin || 0); if (!j && !l) return; const J = this.bone('jaw'), L = this.bone('lip'); J.quaternion.multiply(q1.setFromEuler(e1.set(j * (.143 + .059*j), 0, l * 0.02))); L.quaternion.multiply(q1.setFromEuler(e1.set(-0.143 * l - 0.047 * j, l * 0.036, 0))); }
  _apply(a, b) { for (let i = a; i < b; i++) { if (this.isSpring[i]) continue; const o = i * 3; this.bones[i].quaternion.setFromEuler(e1.set(this.cur[o], this.cur[o + 1], this.cur[o + 2], 'YXZ')); } }
  // ---- hair & tail springs (verlet pendulums in world space, so flips fling them around)
  _initSprings() {
    const J = this.J, d = (a, b) => new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    this.springs = [['tail1', d(J.tail1, J.tail2), 0.5, 26], ['tail2', d(J.tail2, J.tail3), 0.8, 9], ['tail3', d(J.tail3, J.tail4), 0.9, 5], ['tail4', new THREE.Vector3(0, -0.28, 0), 0.9, 3], ['maneA', new THREE.Vector3(0, -0.3, -0.03), 0.8, 14], ['maneB', new THREE.Vector3(0, -0.3, -0.03), 0.8, 14], ['fore', new THREE.Vector3(0, -0.15, 0.15), 0.35, 52]].map(([n, dir, g, stiff]) => ({ b: this.bone(n), i: BI[n], rest: dir.clone().normalize(), len: dir.length(), g, stiff, p: null, o: new THREE.Vector3() }));
    this.isSpring = BONES.map((n) => this.springs.some((s) => s.b.name === n));
  }
  resetSprings() { for (const s of this.springs) s.p = null; }
  _spring(dt) {
    dt = Math.min(dt, 1 / 30); if (dt <= 0) return; const sc = this.group.scale.x;
    for (const s of this.springs) {
      const par = s.b.parent; par.updateWorldMatrix(false, false); q1.setFromRotationMatrix(m1.extractRotation(par.matrixWorld)); v1.copy(s.b.position).applyMatrix4(par.matrixWorld); // root
      const o = s.i * 3; v3.copy(s.rest); if (this.tgt[o] || this.tgt[o + 1] || this.tgt[o + 2]) v3.applyEuler(e1.set(this.tgt[o], this.tgt[o + 1], this.tgt[o + 2], 'YXZ')); v3.applyQuaternion(q1); // rest dir world
      const L = s.len * sc; if (!s.p || s.p.distanceToSquared(v1) > 9) { s.p = v1.clone().addScaledVector(v3, L); s.o.copy(s.p); }
      v2.copy(s.p).sub(s.o).multiplyScalar(Math.exp(-3.2 * dt)).clampLength(0, 0.5); s.o.copy(s.p); s.p.add(v2); s.p.y -= 9 * s.g * dt * dt;
      s.p.lerp(v2.copy(v1).addScaledVector(v3, L), 1 - Math.exp(-s.stiff * dt)); v2.copy(s.p).sub(v1).normalize(); s.p.copy(v1).addScaledVector(v2, L);
      v2.applyQuaternion(q2.copy(q1).invert()); s.b.quaternion.setFromUnitVectors(s.rest, v2); s.b.updateMatrixWorld(true);
    }
  }
  hoofWorld(l, out = new THREE.Vector3()) { return this.bone(l + (l[0] === 'f' ? 3 : 4)).localToWorld(out.copy(this.hoofLocal[l])); }
  setAmbient(c) { this.amb.value.copy(c); }
  dispose() { this.group.parent?.remove(this.group); this.skeleton.dispose(); this.coat.dispose(); this.hardSurface?.dispose(); this.constructFx?.dispose(); this.hair?.geometry.dispose(); this.hair?.material.dispose(); }
}
