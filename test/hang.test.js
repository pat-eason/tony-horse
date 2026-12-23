import test from 'node:test'; import assert from 'node:assert/strict';
import { Hangers, Sway, Air, WIND } from '../src/world/hang.js'; import { StageBuilder } from '../src/world/builder.js';
const V = (x, y, z) => ({ x, y, z }), IDS = Object.keys(WIND);
test('every hung thing in every stage keeps a finite, gentle swing', async () => {
  for (const id of IDS) { const B = new StageBuilder(); (await import(`../src/world/stages/${id}.js`)).default.build(B); assert.ok(B.hangs.length && B.hangs.length < 100, `${id} ${B.hangs.length}`);
    const H = new Hangers(id, B.hangs); let top = 0; for (let i = 0; i < 60 * 40; i++) { H.update(1 / 60); for (const h of H.list) { assert.ok(Number.isFinite(h.a + h.b + h.y + h.amp + h.ph), id); top = Math.max(top, Math.abs(h.a)); } } assert.ok(top > 0.002 && top < 0.3, `${id} leans ${top.toFixed(3)}`); }
});
test('a passing horse sets a sign swinging, then it settles', () => {
  const air = new Air('mall'), s = new Sway({ p: V(0, 2, 0), n: [0, 1], L: 1.2, k: 0.1 }), horse = { rider: { pos: V(0, 0.8, -6), vel: V(0, 0, 12) } }; let peak = 0, late = 0;
  for (let i = 0; i < 60 * 14; i++) { air.t += 1 / 60; horse.rider.pos.z += 0.2; s.step(1 / 60, air, [horse]); if (i < 150) peak = Math.max(peak, Math.abs(s.a)); if (i > 60 * 12) late = Math.max(late, Math.abs(s.a)); }
  assert.ok(peak > 0.06, `peak ${peak}`); assert.ok(late < peak * 0.4, `late ${late} of ${peak}`);
});
