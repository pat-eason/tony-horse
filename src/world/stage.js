// Turns StageBuilder output into a playable place: meshes, lightmap, sky, collision, rails and living props.
import { loadPonies } from './ponies.js'; import * as THREE from 'three'; import { MeshBVH } from 'three-mesh-bvh';
import { StageBuilder } from './builder.js'; import { decalMeshes } from './decals.js'; import { bayCanvas } from './bays.js'; import { MAT_INFO } from './matinfo.js'; import { surfaceTextures, signTexture } from './textures.js'; import { ambient, patchAmbient, ownAmbient } from '../core/dynlight.js'; import { PROPS } from './props2.js'; import { foliage, tufts, corn } from './foliage.js'; import { clamp, rng } from '../core/util.js'; import { brandCanvas } from '../data/brands.js'; import { loadModels, modelsFor, instances } from './models.js'; import { loadPeople, castOf } from './people.js'; import { warmTex, warmGeo, stageKeys } from '../core/gen.js';
import farm from './stages/farm.js'; import city from './stages/city.js'; import mall from './stages/mall.js'; import shop from './stages/shop.js'; import school from './stages/school.js'; import beach from './stages/beach.js'; import track from './stages/track.js'; import ski from './stages/ski.js'; import factory from './stages/factory.js';
export const STAGES = { farm, school, city, beach, mall, track, ski, factory, shop }; export const STAGE_IDS = Object.keys(STAGES).slice(0, 8);
/** career goals needed before a stage opens. Every other mode has the lot from the start. */
export const STAGE_LOCK = { farm: 0, school: 0, city: 3, beach: 6, mall: 10, track: 16, ski: 22, factory: 30 };
const LM = 2048, ray = new THREE.Ray(), V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), d = V();

export function buildStage(id) { const B = new StageBuilder(); STAGES[id].build(B); return B.packLightmap(LM); }
function skyMaterial(s) {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { zen: { value: new THREE.Color(...s.zenith) }, hor: { value: new THREE.Color(...s.horizon) }, gnd: { value: new THREE.Color(...s.ground) }, sun: { value: new THREE.Vector3(...s.sunDir).normalize() }, sc: { value: new THREE.Color(...s.sunCol) }, cc: { value: new THREE.Color(...s.cloud) }, cover: { value: s.cover ?? 0.5 }, pw: { value: s.pow ?? 0.48 }, t: { value: 0 }, disc: { value: 1 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 zen,hor,gnd,sun,sc,cc; uniform float cover,t,disc,pw; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+17.; a*=.5; } return s; }
      void main(){ vec3 v=normalize(d); float y=v.y, s=max(dot(v,sun),0.); vec3 c=mix(hor,zen,pow(clamp(y,0.,1.),pw)); c+=sc*(pow(s,6.)*.05+pow(s,60.)*.12); if(y>.01){ vec2 p=v.xz/(y+.12)*1.1+t*.004; float k=fb(p*1.3), k2=fb(p*1.3+sun.xz*.12); float cl=smoothstep(cover,cover+.24,k)*smoothstep(.01,.16,y); vec3 lit=cc*(.72+clamp((k-k2)*3.2,-.35,.6))+sc*pow(s,8.)*.14; c=mix(c,lit,cl*.9); } c=mix(c,gnd,smoothstep(0.,-.06,y)); c+=sc*disc*smoothstep(.9994,.99975,s)*30.; gl_FragColor=vec4(c,1.); }` });
}
export class Stage {
  static async load(id, renderer, o = {}) { const s = new Stage(id, renderer, o); await s._init(o.progress || (() => {})); return s; }
  constructor(id, renderer, o) { this.id = id; this.def = STAGES[id]; this.r = renderer; this.o = o; this.scene = new THREE.Scene(); this.time = 0; this.soft = new Set(['soft', 'water']); this.items = []; this.killY = this.def.killY ?? -12; this.listeners = []; this.on = () => {}; this.sfx = () => {}; }
  async _init(progress) {
    const T0 = performance.now(), tick = (p) => { progress(p); (this.prof ||= []).push([+p.toFixed(2), Math.round(performance.now() - T0)]); return new Promise((r) => setTimeout(r, 0)); }; await tick(0.02); const B = this.B = buildStage(this.id), L = this.def.light; await tick(0.08); const jobs = [loadModels(modelsFor(B.items)), loadPeople(castOf(B.items)), ...[...B.groups.keys()].map((n) => warmTex(n.split(':')[0])), ...stageKeys(this.id).map(warmGeo)].filter(Boolean); let nd = 0; await Promise.all(jobs.map((j) => j.then(() => progress(0.08 + 0.2 * ++nd / jobs.length)))); await tick(0.28);
    if (B.items.some((q) => q.kind === 'pony')) await loadPonies(); this.spawns = B.items.filter((i) => i.kind === 'spawn'); this.ramps = B.ramps; this.gaps = B.gaps; this.activate();
    await this._lightmap(); await tick(0.3); this._sky(); await this._meshes(tick); this._collision(); this._rails(); await tick(0.85); this._items(); await tick(1);
  }
  /** ambient light uniforms are shared, so whichever stage is on screen claims them */
  activate() { const L = this.def.light; ambient.sky.value.setRGB(...L.ambSky); ambient.ground.value.setRGB(...L.ambGround); ambient.spec.value = L.spec ?? 0.35; }
  async _lightmap() {
    try { const [im, meta] = await Promise.all([fetch(`/lightmaps/${this.id}.webp`).then((r) => r.blob()).then((b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })), fetch(`/lightmaps/${this.id}.json`).then((r) => r.json())]); const t = this.lm = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.channel = 1; t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; this.lmK = meta.scale; const cv = document.createElement('canvas'); cv.width = cv.height = LM; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, LM, LM); this.lmPx = x.getImageData(0, 0, LM, LM).data; } catch { this.lm = null; }
  }
  _sky() {
    const L = this.def.light, S = this.scene; this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), skyMaterial(L.sky)); this.sky.frustumCulled = false; this.sky.renderOrder = -10; S.add(this.sky);
    const es = new THREE.Scene(), m = skyMaterial(L.sky); m.uniforms.disc.value = 0; es.add(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m)); const ec = L.envScene?.(THREE); const pm = new THREE.PMREMGenerator(this.r); this.env = pm.fromScene(ec || es, 0, 0.05, 50).texture; pm.dispose(); S.environment = this.env;
    if (L.fog) S.fog = new THREE.Fog(new THREE.Color(...L.fog[0]), L.fog[1], L.fog[2]);
    const s = this.sun = new THREE.DirectionalLight(new THREE.Color(...L.sun.col), L.sun.i), D = new THREE.Vector3(...L.sun.dir).normalize(), e = this.def.extent; s.position.copy(D).multiplyScalar(120).add(new THREE.Vector3(e.cx || 0, 0, e.cz || 0)); s.target.position.set(e.cx || 0, 0, e.cz || 0); s.castShadow = true; const q = this.o.shadow || 4096; s.shadow.mapSize.set(q, q); const c = s.shadow.camera; c.left = c.bottom = -e.r; c.right = c.top = e.r; c.near = 5; c.far = 260; s.shadow.bias = -0.0002; s.shadow.normalBias = 0.05; s.shadow.radius = L.sun.soft || 2; S.add(s, s.target);
  }
  material(name) {
    const [base, ...rest] = name.split(':'), I = MAT_INFO[base], arg = rest.join(':'); let m;
    if (base === 'photo' || base === 'psign') { const t = new THREE.TextureLoader().load(base === 'photo' ? `/tex/${arg}.jpg` : `/tex/signs/${arg}.jpg`, undefined, undefined, () => console.warn('missing texture', name)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; m = new THREE.MeshBasicMaterial({ map: t }); m.color.setScalar(base === 'photo' ? 1.05 : 0.95); return m; }
    if (base === 'bay') { const t = new THREE.CanvasTexture(bayCanvas(rest[0], +rest[1])); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; m = new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.95, roughness: 0.12, metalness: 0 }); m.envMap = this.env; if (this.lm) { m.lightMap = this.lm; m.lightMapIntensity = this.lmK; } patchAmbient(m, null, true); m.customProgramCacheKey = () => 'static' + !!this.lm; return m; }
    if (base === 'glowsign') { m = new THREE.MeshBasicMaterial({ map: signTexture(arg) }); m.color.setScalar(I.emit); return m; }
    if (base === 'art' || base === 'glowart') { const [id, kind, v] = rest, t = new THREE.CanvasTexture(brandCanvas(id, kind, +v)); t.image.paints.push(() => { t.needsUpdate = true; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (base === 'glowart') { m = new THREE.MeshBasicMaterial({ map: t }); m.color.setScalar(I.emit); return m; } m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.65, alphaTest: kind === 'sticker' || kind === 'deck' ? 0.4 : 0 }); m.shadowSide = THREE.DoubleSide; m.envMap = this.env; if (this.lm) { m.lightMap = this.lm; m.lightMapIntensity = this.lmK; } patchAmbient(m, null, true); m.customProgramCacheKey = () => 'static' + !!this.lm; return m; }
    if (I.emit) { m = new THREE.MeshBasicMaterial({ color: I.col }); m.color.multiplyScalar(I.emit); return m; }
    const T = base === 'sign' ? { map: signTexture(arg) } : I.alpha ? {} : surfaceTextures(base); m = new THREE.MeshStandardMaterial({ ...T, color: I.alpha ? I.col : '#ffffff', vertexColors: true, roughness: T.roughnessMap ? 1 : I.rough, metalness: T.metalnessMap ? 1 : I.metal, transparent: !!I.alpha, opacity: I.alpha || 1, side: I.alpha ? THREE.DoubleSide : THREE.FrontSide, depthWrite: !I.alpha });
    m.shadowSide = THREE.DoubleSide; m.envMap = this.env; if (this.lm) { m.lightMap = this.lm; m.lightMapIntensity = this.lmK; } patchAmbient(m, null, true); m.customProgramCacheKey = () => 'static' + !!this.lm; return m;
  }
  async _meshes(tick) {
    let i = 0; const n = this.B.groups.size; this.static = new THREE.Group(); this.scene.add(this.static); if (this.B.decals.length) this.scene.add(decalMeshes(this.B.decals)); this.tris = 0;
    for (const [name, g] of this.B.groups) { const geo = new THREE.BufferGeometry(), at = (k, a, s) => geo.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); at('position', g.pos, 3); at('normal', g.nor, 3); at('uv', g.uv, 2); at('uv1', g.uv1, 2); at('color', g.col, 3); const I = MAT_INFO[name.split(':')[0]], t0 = performance.now(), m = new THREE.Mesh(geo, this.material(name)); (this.slow ||= []).push([Math.round(performance.now() - t0), name]); m.visible = !I.hide; m.castShadow = !I.noshadow && !I.alpha; m.receiveShadow = !I.emit; if (I.alpha) m.renderOrder = 3; m.matrixAutoUpdate = false; this.static.add(m); this.tris += g.pos.length / 9; if (++i % 3 === 0) await tick(0.3 + 0.5 * i / n); }
  }
  // ---- collision
  _collision() {
    const B = this.B, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(B.cpos), 3)); const n = B.cpos.length / 9; g.setIndex(new THREE.BufferAttribute(Uint32Array.from({ length: n * 3 }, (_, i) => i), 1)); this.bvh = new MeshBVH(g, { targetLeafSize: 8 }); this.cidx = g.index.array; this.cuv = new Float32Array(B.cuv); this.hitT = { point: new THREE.Vector3() };
  }
  tri(f) { return this.cidx[f * 3] / 3 | 0; }
  ray(o, dir, max) {
    ray.origin.copy(o); ray.direction.copy(dir); const h = this.bvh.raycastFirst(ray, THREE.DoubleSide, 0, max); if (!h) return null; const t = this.tri(h.faceIndex), n = this._n(t, new THREE.Vector3()); if (n.dot(dir) > 0) n.negate(); return { d: h.distance, p: h.point.clone(), n, ramp: this.B.cramp[t], surf: this.B.csurf[t], tri: t };
  }
  _n(t, out) { const p = this.B.cpos, i = t * 9; a.set(p[i], p[i + 1], p[i + 2]); b.set(p[i + 3], p[i + 4], p[i + 5]).sub(a); c.set(p[i + 6], p[i + 7], p[i + 8]).sub(a); return out.crossVectors(b, c).normalize(); }
  sphere(o, x, r) {
    d.copy(x).sub(o); const L = d.length(); if (L > 1e-5) { d.divideScalar(L); const h = this.ray(o, d, L + r * 0.5); if (h) return { p: h.p.addScaledVector(h.n, r), n: h.n }; }
    const h = this.bvh.closestPointToPoint(x, this.hitT, 0, r); if (!h || h.distance >= r) return null; const n = new THREE.Vector3().copy(x).sub(h.point), l = n.length(); if (l < 1e-5) this._n(this.tri(h.faceIndex), n); else n.divideScalar(l); return { p: h.point.clone().addScaledVector(n, r), n };
  }
  ground(p, up = 1.5, max = 30) { return this.ray(a.clone().copy(p).setY(p.y + up), new THREE.Vector3(0, -1, 0), max + up); }
  /** irradiance (relative to the stage's open-sky ambient) under a point: dynamic objects are tinted by it */
  lightAt(p, out) {
    if (!this.lmPx) return out.setRGB(1, 1, 1); const h = this.ray(d.copy(p).setY(p.y + 0.6), c.set(0, -1, 0), 12); if (!h || this.B.cchart[h.tri] < 0) return out; const P = this.B.cpos, i = h.tri * 9, bc = THREE.Triangle.getBarycoord(h.p, new THREE.Vector3(P[i], P[i + 1], P[i + 2]), new THREE.Vector3(P[i + 3], P[i + 4], P[i + 5]), new THREE.Vector3(P[i + 6], P[i + 7], P[i + 8]), new THREE.Vector3()); if (!bc) return out;
    const j = h.tri * 6, U = this.cuv, u = U[j] * bc.x + U[j + 2] * bc.y + U[j + 4] * bc.z, v = U[j + 1] * bc.x + U[j + 3] * bc.y + U[j + 5] * bc.z, k = ((clamp(v) * (LM - 1) | 0) * LM + (clamp(u) * (LM - 1) | 0)) * 4, L = (q) => (this.lmPx[k + q] / 255) ** 2.2 * this.lmK / Math.PI, A = ambient.sky.value; out.setRGB(L(0) / A.r, L(1) / A.g, L(2) / A.b); const m = Math.max(out.r, out.g, out.b); return m > 1.2 ? out.multiplyScalar((1.2 + (m - 1.2) * 0.22) / m) : out;
  }
  /** the same, but from the brighter of a few spots around p, for things that stand in their own shadow */
  lightNear(p, out, r = 0.8) { const L = [], q = new THREE.Vector3(), k = new THREE.Color(); for (const [x, z] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { this.lightAt(q.set(p.x + x, p.y + 0.1, p.z + z), k.setRGB(1, 1, 1)); L.push([k.r, k.g, k.b]); } L.sort((a, b) => b[0] + b[1] + b[2] - a[0] - a[1] - a[2]); return out.setRGB((L[0][0] + L[1][0]) / 2, (L[0][1] + L[1][1]) / 2, (L[0][2] + L[1][2]) / 2); }
  // ---- rails
  _rails() { this.rails = this.B.rails.map((r, id) => { const V = r.pts.map((p) => new THREE.Vector3(...p)), L = V.slice(1).map((v, i) => Math.max(1e-3, v.distanceTo(V[i]))), box = new THREE.Box3().setFromPoints(V); return { ...r, id, V, L, box }; }); }
  addRail(pts, type, name) { const V = pts.map((p) => new THREE.Vector3(...p)); const r = { pts, type, name, id: this.rails.length, V, L: V.slice(1).map((v, i) => v.distanceTo(V[i])), box: new THREE.Box3().setFromPoints(V) }; this.rails.push(r); return r; }
  findRail(p, v, R) {
    let best = null, bs = 1e9; const h = Math.hypot(v.x, v.z) || 1; for (const r of this.rails) { if (r.off || r.box.distanceToPoint(p) > R) continue; for (let i = 0; i < r.L.length; i++) { a.copy(r.V[i]); b.copy(r.V[i + 1]).sub(a).divideScalar(r.L[i]); const s = clamp(c.copy(p).sub(a).dot(b), 0.02, r.L[i] - 0.02); c.copy(a).addScaledVector(b, s); const dy = c.y - p.y, hd = Math.hypot(c.x - p.x, c.z - p.z), dist = Math.hypot(hd, dy); if (dist > R || dy > 0.75) continue; const al = Math.abs(v.x * b.x + v.z * b.z) / h, sc = dist + (1 - al) * 0.9 + (dy > 0.3 ? 0.4 : 0); if (al > 0.25 && sc < bs) { bs = sc; best = { rail: r, i, t: s / r.L[i], p: c.clone(), dir: b.clone() }; } } } return best;
  }
  // ---- props
  _items() {
    const S = this.scene, by = {}; for (const it of this.B.items) (by[it.kind] ||= []).push(it); this.byKind = by; this.live = new THREE.Group(); S.add(this.live);
    if (by.tree) S.add(foliage(by.tree, this)); if (by.corn) S.add(this.corn = corn(by.corn, this)); if (by.tufts) S.add(tufts(by.tufts, this)); if (by.model) S.add(instances(by.model, (p, c) => this.lightAt(p, c))); const col = new THREE.Color(1, 1, 1);
    for (const it of this.B.items) { const K = PROPS[it.kind]; if (!K) continue; const o = K(it, this) || {}; o.it = it; o.kind = it.kind; o.id = this.items.length; o.pos = o.obj ? o.obj.position : new THREE.Vector3(...it.pos); if (o.obj) { if (!o.placed) { o.obj.position.set(...it.pos); o.obj.rotation.y = it.ry; } if (!o.keepLight) { this.lightNear(o.obj.position, col); ownAmbient(o.obj, { value: col.clone() }); o.obj.traverse((m) => m.isSkinnedMesh && m.material.userData.amb?.value.copy(col)); } this.live.add(o.obj); } this.items.push(o); }
  }
  update(dt, riders) { this.time += dt; this.sky.material.uniforms.t.value = this.time; this.wind && (this.wind.value = this.time); for (const o of this.items) { o.update?.(dt, this.time, riders, this); if (o.dead || !o.touch) continue; for (const r of riders) { const R = r.rider, dx = R.pos.x - o.pos.x, dz = R.pos.z - o.pos.z, dy = R.pos.y - o.pos.y; if (dx * dx + dz * dz < (o.r + 0.6) ** 2 && dy > -(o.dn ?? 1.6) && dy < (o.h ?? 1.5)) o.touch(r, this); } } }
  smash(o, vel, from) { if (o.dead) return; o.dead = true; o.smash?.(vel, this); this.on('smash', { o, from }); }
  reset() { for (const o of this.items) { if (o.dead || o.used) { o.dead = o.used = false; if (o.obj) o.obj.visible = true; } o.reset?.(); } }
  setGoalItems(show) { for (const o of this.items) if (o.goalItem) { const on = show(o); o.dead = !on; o.obj.visible = on; } }
  dispose() { this.scene.traverse((o) => { o.geometry?.dispose?.(); if (o.material && !Array.isArray(o.material)) o.material.dispose?.(); }); this.lm?.dispose(); this.env?.dispose(); this.sun.shadow.map?.dispose(); }
}
