// The barn skate shop behind every menu: camera spots, the featured horse, the shopkeeper, and their opinions.
import * as THREE from 'three'; import { Stage } from '../world/stage.js'; import { FX } from '../core/fx.js'; import { Horse } from '../horse/rig.js'; import { animate, newAV, A } from '../horse/anim.js'; import { Talker } from '../horse/talk.js'; import { audio } from '../core/audio.js'; import { HORSES } from '../data/horses.js'; import { warmHorse } from '../core/gen.js'; import { damp, pick, smooth, clamp } from '../core/util.js';
const V = (...a) => new THREE.Vector3(...a);
export const SPOTS = { main: [[-1.3, 1.75, 8.0], [0.75, 1.45, 0], 50], title: [[-0.2, 1.5, 8.6], [0.2, 1.9, 0], 56], select: [[-0.5, 1.6, 7.4], [1.0, 1.25, 2.6], 46], head: [[1.1, 2.15, 6.2], [1.45, 1.8, 3.2], 36], body: [[-0.6, 1.7, 7.0], [1.05, 1.25, 2.7], 42], legs: [[-0.1, 0.75, 6.6], [1.25, 0.7, 2.9], 38], rear: [[-1.4, 1.7, 0.4], [1.2, 1.35, 2.6], 42], juke: [[2.7, 1.75, -2.2], [5.2, 1.2, 0.6], 56], wall: [[-1.6, 1.8, 3.4], [-7, 1.75, 4.6], 56], door: [[-0.2, 1.5, 2.8], [0.6, 1.5, -11], 54], stage: [[2.4, 2.2, 3.4], [6.9, 2.0, 0.6], 54] };
const LINES = ['Skate shop. Barn. Skate barn.', 'I am not a horse that skateboards. I am a horse. That skateboards.', 'They asked if I was on glue. I said, not yet.', 'Elmare\'s? Never touch the stuff. I had an uncle.', 'You break it, you graze it.', 'I put the hoof in hoofflip. It was already there.', 'My knees are on backwards and I still landed it.', 'Every scar is a story. This one is a mailbox.', 'I do my own stunts. Nobody else fits the saddle.', 'Try the free range. It has a range. It is free.', 'If the shoe fits, that is four hundred dollars.', 'Manuals are just standing up with confidence.', 'I do not hate ponies. I just think they are bitches.', 'A pony asked me for skate tips. I said, grow.', 'Under fourteen two, you pay the pony tax.'];
const KEEP = ['No shirt, no shoes, no problem. Actually, shoes. Four of them.', 'I am also a horse. Moo. Neigh. Neigh.', 'Glue is on aisle seven. We do not talk about aisle seven.', 'Are you gonna buy something or just stand there on all fours?', 'Decks are half off. The other half is a horse.', 'We reserve the right to refuse service to ponies. We use it.', 'A pony came in for a full-size deck. We all had a good laugh.', 'The name is PONYSTABLE. It is ironic. Read a book.'];
export class ShopView {
  constructor(app) { this.app = app; this.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 200); this.spot = SPOTS.title; this.p = V(...SPOTS.title[0]); this.l = V(...SPOTS.title[1]); this.f = SPOTS.title[2]; this.t = 0; this.turn = 0; this.yaw = -0.55; this.next = 9; this.kT = 16; this.sw = 0; }
  async load(progress) {
    const S = this.S = await Stage.load('shop', this.app.r, { progress, shadow: 2048 }); this.fx = S.fx = new FX(S.scene); await Promise.all([warmHorse(HORSES[0].shape), warmHorse(HORSES[7].shape)]);
    this.keeper = new Horse(HORSES[7]); this.keeper.group.position.set(6.1, 0, -1.9); this.keeper.group.rotation.y = -1.25; this.kav = Object.assign(newAV(), { code: A.IDLE, t: 3 }); S.scene.add(this.keeper.group); this.kt = new Talker(this.keeper, (q, p) => audio.voice(q, p * 0.62, 0.2)); this.keeper.setAmbient(new THREE.Color(0.7, 0.68, 0.66));
    this.at = V(1.55, 0, 2.7); this.amb = new THREE.Color(0.62, 0.55, 0.5); // the floor logo hides the baked light here, so the star gets their own
    const spot = (c, i, p, t, a) => { const L = new THREE.SpotLight(c, i, 16, a, 0.8, 1.6); L.position.set(...p); L.target.position.set(...t); S.scene.add(L, L.target); (this.spots ||= []).push([L, i]); return L; }; spot('#ffd2a0', 95, [-2.6, 4.3, 7.4], [1.5, 1.1, 2.7], 0.5); spot('#9fc4ff', 70, [4.6, 3.9, -0.8], [1.5, 1.4, 2.7], 0.55); spot('#ffe3c0', 40, [3.4, 3.8, 1.4], [6.1, 1.2, -1.9], 0.5);
    await this.setHorse(HORSES[0]);
  }
  async setHorse(cfg, spin = true) { const k = this.want = {}; await warmHorse(cfg.shape); if (this.want !== k) return; this.shade(false); if (this.h) this.h.setConfig(cfg); else { this.h = new Horse(cfg); this.S.scene.add(this.h.group); this.av = Object.assign(newAV(), { code: A.IDLE }); this.talk = new Talker(this.h, (q, p) => audio.voice(q, p * this.pitch, 0.34)); this.h.group.position.copy(this.at); this.h.setAmbient(this.amb); } this.cfg = cfg; this.pitch = (1.25 - 0.3 * (cfg.shape?.scale ?? 1)) * (cfg.shape?.leg < 0.75 ? 1.35 : 1); if (spin) { this.sw = 1; this.fx.dust(this.at, 14, '#b99b74', 1.2); } this.h.resetSprings?.(); }
  /** darken into a silhouette for locked characters */
  shade(v) {
    this.h?.group.traverse((o) => {
      if (!o.isMesh) return; const u = o.userData;
      if (!v) { if (u.lit) { o.material = u.lit; u.lit = null; } return; }
      if (u.lit || Array.isArray(o.material) || o.material.blending === THREE.AdditiveBlending) return; // burning shoes stay lit: that is the clue
      const m = u.lit = o.material; o.material = new THREE.MeshBasicMaterial({ color: 0x030304, map: m.map || null, alphaMap: m.alphaMap || null, alphaTest: m.alphaTest, side: m.side });
    });
  }
  lock(v) { this.locked = v; this.spots?.forEach(([L, i], k) => { L.intensity = v && k < 2 ? (k ? i * 0.12 : 0) : i; }); this.h?.setAmbient(v ? new THREE.Color(0.012, 0.012, 0.016) : this.amb); this.shade(v); }
  go(n) { this.spot = SPOTS[n] || SPOTS.main; }
  say(t, who = 'talk') { this[who]?.say(t); this.bubble?.(t, who); }
  activate() { this.S.activate(); }
  update(dt) {
    this.t += dt; const S = this.S; globalThis.__bass = audio.bass(); S.update(dt, []); this.fx.update(dt); const k = 1 - Math.exp(-3.4 * dt), [p, l, f] = this.spot; this.p.lerp(V(...p), k); this.l.lerp(V(...l), k); this.f = damp(this.f, f, 3.4, dt);
    if (this.h) {
      this.sw = Math.max(0, this.sw - dt * 1.6); const s = smooth(this.sw); this.h.group.rotation.y = this.yaw + this.turn + s * 5; this.h.group.position.y = Math.sin(this.sw * Math.PI) * 0.35; const av = this.av; av.t += dt; av.code = this.show > 0 ? A.SHOW : A.IDLE; av.style = this.showS || 0; if (this.show > 0) this.show -= dt; this.talk.update(dt); if (!this.talk.talking && audio.playing && this.sing) this.talk.sing(audio.level()); else if (!this.talk.talking) this.h.mouth = damp(this.h.mouth, 0, 8, dt); animate(this.h, av, dt);
      if (!this.quiet && !this.locked && (this.next -= dt) < 0) { this.next = 14 + Math.random() * 12; if (Math.random() < 0.25) { this.show = 1.6; this.showS = 1; audio.play('whinny', { vol: 0.35 }); } else this.say(pick(LINES)); }
    }
    this.kav.t += dt; this.kt.update(dt); animate(this.keeper, this.kav, dt); if (!this.quiet && (this.kT -= dt) < 0) { this.kT = 28 + Math.random() * 16; if (!this.talk?.talking) this.say(pick(KEEP), 'kt'); }
  }
  render(dt) {
    const { r, post, W, H } = this.app, c = this.cam, asp = W / H; c.position.copy(this.p); c.position.x += Math.sin(this.t * 0.4) * 0.035; c.position.y += Math.sin(this.t * 0.53) * 0.02; c.aspect = asp; c.fov = asp < 1.4 ? this.f * clamp(1.4 / asp, 1, 1.5) : this.f; c.lookAt(this.l); c.updateProjectionMatrix(); r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; post.fin.uniforms.exposure.value = this.S.def.light.exposure * this.app.opt.bright; post.rt.scissorTest = false; post.rt.viewport.set(0, 0, post.w, post.h); r.setRenderTarget(post.rt); r.clear(); this.fx.h.value = post.h / (2 * Math.tan(c.fov * Math.PI / 360)); r.render(this.S.scene, c); post.view(c, this.S); post.finish(W, H, dt);
  }
  /** screen position (0..1) of a horse's head, for speech bubbles */
  headAt(who) { const h = who === 'kt' ? this.keeper : this.h, v = h.bone('head').getWorldPosition(V()); v.y += 0.35; v.project(this.cam); return [v.x * 0.5 + 0.5, 0.5 - v.y * 0.5, v.z < 1]; }
}
