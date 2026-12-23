// "NO REINS": the underground tape that plays on first load. Shot in-engine: scripted riders, a filmer with a fisheye, a bad VCR.
import { GLYPHS } from '../core/glyphs.js'; const KEYCAP = (s) => `<kbd class="kc">${s}</kbd>`; import * as THREE from 'three'; import { Stage } from '../world/stage.js'; import { FX } from '../core/fx.js'; import { Actor } from '../game/actor.js'; import { ScriptPad } from '../game/script.js'; import { SPOTS } from './shopview.js'; import { HORSES } from '../data/horses.js'; import { GETUPS } from '../horse/getup.js'; import { warmHorse } from '../core/gen.js'; import { brandCanvas, logoURL } from '../data/brands.js'; import { audio } from '../core/audio.js'; import { el, clamp, damp } from '../core/util.js';
const PI = Math.PI, V = (...a) => new THREE.Vector3(...a), SKIP = 3, W = new THREE.Vector3();
const H = (id) => Math.max(0, HORSES.findIndex((h) => h.id === id)), A3 = [0, 1, 4].map((i) => HORSES[i]);
// clip: who rides, put [x,y,z,heading,speed], pad script [[frames, pad]...], cam: fish (chasing on foot) | long (tripod)
const REEL = [
  { d: 2.6, card: 'b', h: '<div style="position:absolute;left:8%;top:8%;font-size:3em">PLAY ►</div><div style="position:absolute;right:8%;bottom:8%;font-size:2em">SP 0:00:00</div>', noise: 1, wait: true },
  { d: 3.4, card: 'k', h: '<div style="max-width:30em"><h1 style="font:400 3em Anton;color:#c21f1f">WARNING</h1><p style="font:500 1.35em/1.35 \'Barlow Condensed\'">Unauthorised duplication of this tape is frowned upon by horses everywhere. Do not try these stunts at home, in a stable, or while being a person. Violators will be sent to a nice farm. It is not a nice farm.</p></div>' },
  { d: 1.7, card: 'w', brand: 'ponystable', h: '<p>presents</p>', music: true },
  { d: 2.1, who: 0, put: [2, 0.05, 12, PI, 7], pad: [[60, { y: 1 }], [20, { y: 1, ollie: 1 }]], cam: 'fish', side: 1 },
  { d: 1.5, card: 'r', h: '<div><h1>NO<br>REINS</h1></div>', hit: true },
  { d: 3.5, who: 0, put: [0, 0.05, 12, PI, 7], pad: [[44, { y: 1 }], [20, { y: 1, ollie: 1 }], [6, { y: 1 }], [2, { x: -1, flip: 1 }]], cam: 'fish', side: -1, cap: 'Tony Horse<small>rides: himself</small>' },
  { d: 4.0, who: 0, put: [4, 0.05, 42, 0, 11], pad: [[62, { ollie: 1, y: 1 }], [3, {}], [3, { x: -1, flip: 1 }], [35, {}], [20, { x: 1, grab: 1 }]], cam: 'long', at: [14, 1.6, 49], f: 66 },
  { d: 4.6, talk: 'So people ask me. Where is your skateboard?', sub: '"So people ask me. Where is your skateboard?"' },
  { d: 3.6, talk: 'And I say. Brother. You are looking at it.', sub: '"And I say: brother. You are looking at it."' },
  { d: 3.2, who: 1, put: [7, 0.05, 0.2, PI / 2, 9], pad: [[24, { y: 1 }], [4, { y: 1, ollie: 1 }], [4, {}], [30, { grind: 1 }]], cam: 'fish', side: -1, name: 1 },
  { d: 3.6, who: 2, put: [4, 0.05, 42, 0, 11], pad: [[62, { ollie: 1, y: 1 }], [3, {}], [40, { x: 1, spinR: 1 }]], cam: 'long', at: [12.5, 0.6, 52], f: 66, name: 2 },
  { d: 1.2, card: 'k', h: '<div><h1 style="color:#b3121d">SLAMS</h1><p>(they are fine) (they are horses)</p></div>', hit: true },
  { d: 2.1, who: 0, put: [-30, 13, -8, PI / 2, 0], slam: [[8, 2, 1], [1, 3, -6]], cam: 'long', at: [-9, 1.5, -2], f: 60 },
  { d: 1.4, who: 1, put: [2, 1.2, 8, PI, 0], slam: [[0, 7, -12], [9, 0, 2]], cam: 'long', at: [8, 1, 0], f: 50 },
  { d: 1.4, who: 2, put: [0, 1, 30, 0, 0], slam: [[2, 9, 8], [-8, 3, 5]], cam: 'long', at: [8, 1.2, 36], f: 52 },
  { d: 1.5, who: 0, put: [-6, 1, 0, -PI / 2, 0], slam: [[-13, 4, 0], [2, 8, 8]], cam: 'long', at: [-10, 1, 7], f: 54 },
  { d: 1.5, who: 1, put: [20, 6, 14, PI, 0], slam: [[-4, 2, -7], [6, 6, 0]], cam: 'long', at: [12, 1.2, 14], f: 52 },
  { d: 6.4, who: 0, put: [0, 1, 12, PI, 0], slam: [[1, 2, -3], [2, 0, 3]], up: /Alien/, cam: 'long', at: [7, 1.2, 12], f: 58, sub: '"Every time. Every single time."', quick: 0.9 },
  ...['ponystable', 'santahooves', 'indeponydent', 'thrusher', 'elemane', 'elmares'].map((b, i) => ({ d: 0.42, card: i % 2 ? 'k' : 'w', brand: b, hit: true, h: '' })),
  { d: 3.4, card: 'k', logo: true, h: '<p>filmed by a horse &middot; edited by a horse<br>a game by Pat Eason</p>' },
];
export const REEL_SECS = REEL.reduce((a, s) => a + s.d, 0);
export class Video {
  constructor(app, shop, ui) { this.app = app; this.shop = shop; this.cam = new THREE.PerspectiveCamera(90, 1, 0.08, 900); this.e = el(`<div class="vid"><div class="fr"><div class="st"></div><div class="osd tl"></div><div class="osd tr"></div></div><div class="bk l"></div><div class="bk r"></div><div class="skip"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15.9"/><circle cx="20" cy="20" r="15.9"/></svg><span></span></div></div>`); this.st = this.e.querySelector('.st'); this.o1 = this.e.querySelector('.osd.tl'); this.o2 = this.e.querySelector('.osd.tr'); this.sk = this.e.querySelector('.skip'); this.lab = this.sk.querySelector('span'); ui.append(this.e); this.i = -1; this.t = 0; this.T = 0; this.hold = 0; this.acc = 0; this.pads = new ScriptPad(); this.c = V(); this.l = V(); }
  play() {
    const { app } = this, u = app.post.fin.uniforms; this.was = app.opt.retro; app.opt.retro = 1; u.retro.value = 1; app.resize(); this.done = new Promise((r) => { this.end = r; }); app.view = this; audio.unlock(); audio.el?.pause(); audio.playing = false; this.shop.quiet = true; this.loading = this.load().catch((e) => { console.error(e); this.failed = true; }); this.next(); return this.done;
  }
  async load() {
    await Promise.all(A3.map((h) => warmHorse(h.shape))); const S = await Stage.load('farm', this.app.r, { shadow: 2048 }); if (this.over) { S.dispose(); return; } S.fx = new FX(S.scene); S.setGoalItems?.(() => false); S.on = () => {}; S.sfx = (n, p, v = 1, r = 1) => audio.play(n, { vol: v * 0.4, rate: r }); this.A = A3.map((cfg) => new Actor({ stage: S, cfg, spawn: { pos: [0, 0.05, 12], ry: PI }, wild: 3 })); this.A.forEach((a) => a.setVisible(false)); for (let i = 0; i < 3; i++) S.update(1 / 60, []); this.S = S; this.shop.activate();
  }
  next() {
    const s = this.s = REEL[++this.i]; if (!s) { this.finish(); return; } this.t = 0; this.f = 0; this.cut = true; this.st.innerHTML = ''; this.jolt = s.card ? 0 : 0.35; const u = this.app.post.fin.uniforms; u.fish.value = s.cam === 'fish' ? 1 : 0; this.A?.forEach((a) => { a.setVisible(false); audio.stopLoop('grind' + a.name); });
    if (s.card) { const d = el(`<div class="tc ${s.card}"><div>${s.h}</div></div>`); if (s.brand) d.firstChild.prepend(brandCanvas(s.brand, 'sticker')); if (s.logo) d.firstChild.prepend(Object.assign(new Image(), { src: logoURL(), style: 'height:20em' })); this.st.append(d); if (s.hit) audio.play('land_clean' + (1 + this.i % 3), { vol: 0.6 }); }
    if (s.music) { audio.start(0); audio.duckTo(1); } if (s.talk) { this.shop.activate(); this.shop.go('head'); this.shop.p.set(...SPOTS.head[0]); this.shop.l.set(...SPOTS.head[1]); this.shop.f = SPOTS.head[2]; const sv = this.shop.bubble; this.shop.bubble = null; this.shop.say(s.talk); this.shop.bubble = sv; audio.duckTo(0.28); } else audio.duckTo(1);
    if (s.cap || s.name) { const h = s.name && HORSES[[0, 1, 4][s.name]]; this.st.append(el(`<div class="cap">${s.cap || `${h.name}<small>${h.style}</small>`}</div>`)); } if (s.sub) this.st.append(el(`<div class="sub">${s.sub}</div>`));
    if (s.who !== undefined && this.S) { this.S.activate(); const a = this.a = this.A[s.who], [x, y, z, ry, v] = s.put; a.setVisible(true); a.talk.stop(); a.respawn({ pos: [x, y, z], ry }); a.rider.vel.set(Math.sin(ry) * v, 0, Math.cos(ry) * v); this.pads.was = {}; a.pose(1 / 30); a.forceUp = s.up ? GETUPS.findIndex((g) => s.up.test(g.name)) : undefined; if (s.slam) { a.rider.bail('any', V(0, 1, 0)); a.rag.start(V(...s.slam[0]), V(...s.slam[1])); } }
  }
  input(s) { let f = this.f; for (const [n, c] of s.pad || []) { if (f < n) return c; f -= n; } return {}; }
  update(dt) {
    this.dt = dt; this.T += dt; this.t += dt; const I = this.app.input, kk = I.seen || I.prompts ? I.kind() : '?'; if (kk !== this.kk) { this.kk = kk; this.lab.innerHTML = kk === '?' ? `HOLD ${GLYPHS.ps4.ollie} OR ${GLYPHS.xbox.ollie} TO SKIP` : kk[0] === 'k' ? `HOLD ${KEYCAP('X')} OR ${KEYCAP('A')} TO SKIP` : `HOLD ${I.glyph().ollie} TO SKIP`; } const now = performance.now(), real = Math.min(1, (now - (this.last || now)) / 1000); this.last = now; this.hold = this.app.input.holdOk() ? this.hold + real : Math.max(0, this.hold - real * 3); // wall clock, so a slow machine still skips in 3 s
    this.sk.style.setProperty('--k', clamp(this.hold / SKIP)); if (this.hold >= SKIP) { audio.ui('ok'); this.finish(); return; }
    const s = this.s; if (!s) return; if (this.t >= s.d && !(s.wait && !this.S && !this.failed)) { this.next(); if (!this.s) return; if (this.failed) while (this.s && this.s.who !== undefined) this.next(); return; }
    const u = this.app.post.fin.uniforms; this.jolt = Math.max(0, this.jolt - dt * 1.6); u.rewind.value = (s.noise ? 0.9 : 0.1) + this.jolt; const tt = this.T + 1187, p2 = (n) => String(n | 0).padStart(2, '0'); this.o1.textContent = s.card ? '' : (tt * 2 | 0) % 2 ? '● REC' : '  REC'; this.o2.innerHTML = s.card ? '' : `AM 7:${p2(12 + this.i)}:${p2(tt % 60)}<br>JUL 04 1999`;
    if (s.talk) { this.shop.update(dt); return; } if (s.who === undefined || !this.S) return; this.acc = Math.min(0.1, this.acc + dt); while (this.acc >= 1 / 60) { this.acc -= 1 / 60; if (s.quick && this.t > s.quick && this.a.phase === 'rag') this.a.rise(); this.a.frame(1 / 60, this.pads.next(s.slam ? {} : this.input(s))); this.S.update(1 / 60, [this.a]); this.S.fx.update(1 / 60); this.f++; this.film(s, 1 / 60); }
  }
  film(s, dt) {
    const a = this.a, r = a.rider, c = this.cam, p = a.phase === 'ride' ? r.pos : a.focus, t = this.T, w = (k, n) => Math.sin(t * k + n) + Math.sin(t * k * 1.7 + n * 3) * 0.6;
    if (s.cam === 'fish') { const f = r.fwd, l = Math.hypot(f.x, f.z) || 1, fx = f.x / l, fz = f.z / l, q = V(p.x - fx * 0.5 + fz * 2.15 * s.side, Math.max(0.42, p.y * 0.45 + 0.5), p.z - fz * 0.5 - fx * 2.15 * s.side); if (this.cut) this.c.copy(q); else this.c.lerp(q, 1 - Math.exp(-9 * dt)); this.l.set(p.x + fx * 0.35, p.y + 1.05, p.z + fz * 0.35); c.fov = 100; c.position.copy(this.c); c.position.y += Math.abs(Math.sin(t * 8.5)) * 0.05 + w(3, 1) * 0.015; const g = this.S.ground(W.copy(c.position).setY(c.position.y + 1), 0.5, 4); if (g && c.position.y < g.p.y + 0.35) c.position.y = g.p.y + 0.35; } else { c.position.set(...s.at); W.set(p.x, p.y + 0.7, p.z); if (this.cut) this.l.copy(W); else this.l.lerp(W, 1 - Math.exp(-(s.slam ? 16 : 7) * dt)); const d = this.l.distanceTo(c.position); c.fov = damp(this.cut ? s.f : c.fov, clamp(2 * Math.atan(2.7 / Math.max(2, d)) * 57.3, 15, s.f), 3, dt); }
    this.cut = false; c.lookAt(this.l.x + w(1.9, 0) * 0.05, this.l.y + w(2.3, 2) * 0.05, this.l.z); c.rotateZ(w(1.3, 4) * 0.012);
  }
  render(dt) {
    const s = this.s; if (!s) return; const { r, post, W: w, H: h } = this.app; if (s.talk) { this.shop.render(dt); return; } post.rt.scissorTest = false; post.rt.viewport.set(0, 0, post.w, post.h); r.setRenderTarget(post.rt); r.setClearColor(0x000000, 1); r.clear(); if (s.who !== undefined && this.S) { const c = this.cam; c.aspect = w / h; c.updateProjectionMatrix(); post.fin.uniforms.exposure.value = (this.S.def.light.exposure || 1) * this.app.opt.bright * 1.08; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; this.S.fx.h.value = post.h / (2 * Math.tan(c.fov * PI / 360)); r.render(this.S.scene, c); post.view(c, this.S); } post.finish(w, h, dt);
  }
  finish() { if (this.over) return; this.over = true; this.s = null; this.end(); }
  dispose() { this.over = true; const u = this.app.post.fin.uniforms; u.fish.value = 0; u.rewind.value = 0; this.app.opt.retro = this.was; u.retro.value = this.was ? 1 : 0; this.app.resize(); this.A?.forEach((a) => a.dispose()); this.S?.dispose(); this.shop.talk?.stop(); this.shop.activate(); audio.duckTo(1); this.e.remove(); if (this.app.view === this) this.app.view = null; }
}
