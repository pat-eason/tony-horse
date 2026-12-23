// The ponies. Shetland-built, over-groomed and insufferable. They hold their patch of the map, talk trash when you ride past, laugh when you bail,
// and go over like skittles when you finally do something about it. Horses do not like ponies.
import * as THREE from 'three'; import { Horse } from '../horse/rig.js'; import { animate, newAV, A } from '../horse/anim.js'; import { Ragdoll } from '../horse/ragdoll.js'; import { GetUp } from '../horse/getup.js'; import { Talker } from '../horse/talk.js'; import { warmHorse } from '../core/gen.js'; import { audio } from '../core/audio.js'; import { PONY_VOICES, script } from '../data/voices.js'; import { CUES } from '../data/vo-cues.js'; import { syllables } from '../horse/talk.js'; import { clamp, damp, wrapPi } from '../core/util.js';
// Proportions from photographs of Shetlands: a deep barrel on short legs, thick neck, broad short head, small ears, and more mane than pony.
export const PONY_SHAPE = { leg: 0.62, barrel: 1.32, neck: 0.84, head: 1.18, ear: 0.7, bulk: 1.24, scale: 0.72 };
const P = (o) => ({ coat: '#8a4a24', coat2: '#cfc4b0', points: '#8a4a24', pointsOn: false, pattern: 0, socks: 0.3, blaze: 2, mane: 1, tail: 1, hair: '#cdb98e', hair2: '#d1182b', hairMode: 0, eye: '#2a1608', hoof: '#3a302a', special: 0, stats: [5, 5, 5, 5, 5, 5], shape: PONY_SHAPE, ...o });
export const PONIES = [
  P({ name: 'Buttons', hair: '#d2c094', gear: { neck: { id: 'medal' }, shoes: { id: 'iron' } } }), P({ name: 'Lord Trotsworth III', coat: '#1c1614', socks: 0, blaze: 0, hair: '#15100e', mane: 6, tail: 3, hair2: '#c02040', gear: { neck: { id: 'tie', c: '#7a1030' }, shoes: { id: 'gold' } } }),
  P({ name: 'Princess Clip-Clop', coat: '#c4baa8', coat2: '#8a5a38', pattern: 1, hair: '#d6ccb8', gear: { neck: { id: 'scarf', c: '#e86aa8' }, shoes: { id: 'iron' } } }), P({ name: 'Kyle', coat: '#6d5a48', hair: '#2a211c', mane: 1, gear: { neck: { id: 'chain' }, shoes: { id: 'sneaks' } } }), P({ name: 'Tater Trot', coat: '#a86a38', coat2: '#cfc4b0', pattern: 1, hair: '#cfc4b0', gear: { hat: { id: 'beanie', c: '#4a6a3a' }, shoes: { id: 'iron' } } }),
];
const VOICE = ['posh', 'lord', 'posh', 'brat', 'brat'], RATE = [1, 1, 1.07, 1, 0.92], last = {};
/** one recorded line from pony number k. kind: trash, gloat, grumble, awe (someone outranks them), cousin (someone should know better) */
export const ponyLine = (k, kind, s, pos, name, from, gain = 1) => {
  const v = VOICE[k % 5], L = PONY_VOICES[v][kind], key = v + kind; let i = Math.random() * L.length | 0; if (i === last[key]) i = (i + 1) % L.length; last[key] = i; const line = L[i], cue = CUES[v][script(v).findIndex((q) => q.k === kind) + i], q = s.hear?.(pos) || { g: 1, pan: 0 }, len = cue[1] / RATE[k % 5];
  const rec = !!audio.vo(v, cue, { vol: clamp(0.3 + q.g * 0.8) * gain, pan: q.pan, rate: RATE[k % 5] }); if (s.crowd) s.crowd.busy = Math.max(s.crowd.busy, s.time + len); s.on('ponysay', { line, name, from, pos, len }); return { line, len, rec };
};
/** what your horse has to say about it */
export const RETORT = ['Bitch.', 'Ponies are bitches. I said what I said.', 'Out of my way, birthday present.', 'Come back when you are fourteen two.', 'Go carry a toddler.', 'That is a dog with a hairdo.', 'Bitch, please. I have been to Kentucky.', 'Tell the petting zoo I said hi.', 'Not a horse. Never was.'], OVER = ['Mind your braids, bitch.', 'Did somebody leave a pony here?', 'You must be this tall to talk to me.'];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), t1 = V(), t2 = V(), UP = V(0, 1, 0), C = new THREE.Color();
export const loadPonies = () => warmHorse(PONY_SHAPE);
/** one pony prop. it.k: which one; it.say: false for a quiet one */
export const pony = (it, S) => {
  const cfg = PONIES[(it.k ?? 0) % PONIES.length], h = new Horse(cfg), g = h.group, home = V(...it.pos), av = newAV(), rag = new Ragdoll(h), amb = new THREE.Color(1, 1, 1); av.t = Math.random() * 9; av.code = A.IDLE; let phase = 'idle', up = null, quiet = 4 + Math.random() * 8, over = 0, down = 0, awake = true, far = 0, laugh = 0, slam = 0; g.position.copy(home); g.rotation.y = it.ry; const wasBail = new Map();
  const at = V(), pitch = 1.55 + (it.k || 0) * 0.07, talk = new Talker(h, (q, p) => { const k = o.rec ? 0 : o.gain; if (k > 0.04) audio.voice(q, p * pitch, 0.4 * k); }), relight = () => { S.lightAt(at.copy(phase === 'rag' ? rag.center : g.position), amb.setRGB(1, 1, 1)); h.setAmbient(amb); };
  const speak = (kind, s, ev) => { const q = ponyLine(it.k ?? 0, kind, s, g.position, cfg.name, ev, clamp(o.gain * 2)); o.rec = q.rec; talk.say(q.line, { rate: syllables(q.line).total / q.len }); quiet = 9 + Math.random() * 8; };
  animate(h, av, 0.016); relight(); const say = (a) => (a.cfg.id === 'mini' ? 'awe' : a.cfg.pony ? 'cousin' : 'trash');
  const o = { obj: g, placed: true, keepLight: true, kind: 'pony', r: 0.62, h: 1.15, dn: 1.1, gain: 0, get down() { return phase !== 'idle'; },
    reset() { up?.end(); up = null; phase = 'idle'; h.over = 0; h.mouth = 0; g.position.copy(home); g.rotation.set(0, it.ry, 0); this.beaten = false; h.resetSprings?.(); relight(); },
    touch(a, s) { if (phase !== 'idle' || a.phase === 'up') return; const v = a.rider.vel, sp = v.length(); if (sp < 3 && a.phase !== 'rag') return; phase = 'rag'; down = 0; slam = 0; talk.stop(); g.updateMatrixWorld(true); rag.start(t1.copy(v).multiplyScalar(0.95).setY(2.6 + Math.min(4, sp * 0.28)).clone(), V((Math.random() - 0.5) * 6 + v.z * 0.5, (Math.random() - 0.5) * 7, -v.x * 0.5)); s.sfx('pony_squeal', g.position, 0.95, 0.95 + Math.random() * 0.15); s.sfx('bail', g.position, 0.7, 1.35); s.fx?.dust(g.position, 12, '#c4b493', 1.1); const first = !this.beaten; this.beaten = true; s.on('pony', { from: a, pony: cfg, o: this, first }); },
    update(dt, t, R, s) {
      let best = null, bd = 1e9; for (const r of R) { const d = (r.rider.pos.x - g.position.x) ** 2 + (r.rider.pos.z - g.position.z) ** 2 + ((r.rider.pos.y - g.position.y) * 1.5) ** 2; if (d < bd) { bd = d; best = r; } } bd = Math.sqrt(bd); g.visible = bd < 95; if (bd > 60 && phase === 'idle') return; this.gain = clamp(1.15 - bd / 16); // nobody near: hold the pose, skip the work
      far += dt; if (phase === 'idle' && bd > 26) { if (far < 0.07) return; dt = far; } far = 0; talk.update(dt);
      if (phase === 'rag') { h.mouth = 0.7 + 0.3 * Math.sin(rag.t * 34); rag.step(dt, s); h.update(dt, 22); if (rag.impact > 4 && rag.t - slam > 0.15) { slam = rag.t; s.sfx('hoof_dirt', rag.center, 0.7, 1.3); s.fx?.dust(rag.center, 5, '#c4b493', 0.8); }
        if (rag.center.y < s.killY + 1 || (rag.still > 0.35 && rag.t > 0.9) || rag.t > 4) { const c = rag.center.clone(), hit = s.ground(c, 0.5, 6); if (!hit || hit.n.y < 0.7 || c.distanceTo(home) > 14) { this.reset(); return; } const ry = Math.atan2(rag.fwd.x, rag.fwd.z); g.position.copy(hit.p); g.quaternion.setFromAxisAngle(UP, ry); g.updateMatrixWorld(true); rag.apply(); up = new GetUp(0, h, rag, s.scene, () => {}, () => {}); phase = 'up'; relight(); } return; }
      if (phase === 'up') { h.mouth = damp(h.mouth, 0, 4, dt); if (up.update(dt, 1.1)) { up = null; phase = 'idle'; h.over = 0; h.resetSprings?.(); relight(); if (this.gain > 0) speak('grumble', s, best); } return; }
      av.t += dt; laugh -= dt; av.code = laugh > 0 ? A.SHOW : A.IDLE; av.style = 1;
      if (best && bd < 13) { const p = best.rider.pos, want = Math.atan2(p.x - g.position.x, p.z - g.position.z), d = wrapPi(want - g.rotation.y); if (Math.abs(d) > 0.5) g.rotation.y += d * Math.min(1, dt * 1.7); // square up to the big one
        const b = best.phase === 'rag'; if (b && !wasBail.get(best) && bd < 12) { laugh = 1.8; s.sfx('pony_laugh', g.position, 0.9, 0.95 + Math.random() * 0.15); speak('gloat', s, best); } wasBail.set(best, b);
        if (!b && (quiet -= dt) < 0 && !talk.talking && it.say !== false && s.time > (s.ponyTalk || 0)) { s.ponyTalk = s.time + 4.5; speak(say(best), s, best); }
        const y = best.rider.pos.y - g.position.y, hd = Math.hypot(p.x - g.position.x, p.z - g.position.z); if (over > 0) over -= dt; else if (hd < 0.95 && y > 1.15 && y < 5 && best.rider.state === 'air') { over = 2.5; s.on('ponyhop', { from: best, pony: cfg }); } }
      animate(h, av, dt); talk.pose(); }, dispose() { up?.end(); h.dispose?.(); } };
  return o;
};
