import test from 'node:test';
import assert from 'node:assert/strict';
import { StageBuilder } from '../src/world/builder.js';
import { Rider } from '../src/game/player.js';
import { confine } from '../src/game/bounds.js';

for (const id of ['farm', 'school', 'city', 'beach', 'mall', 'track', 'ski', 'factory']) {
  test(id + ' keeps goals and grind paths inside the playable area', async () => {
    const B = new StageBuilder();
    (await import('../src/world/stages/' + id + '.js')).default.build(B);
    function check([x, , z], name, inset) {
      const p = { x, z };
      confine(B, p, inset);
      assert.ok(Math.hypot(x - p.x, z - p.z) < 1e-5, name + ' at ' + [x, z]);
    }
    for (const i of B.items) if (['spawn', 'letter', 'glue', 'tape'].includes(i.kind)) check(i.pos, i.kind, 0.2);
    // Sample along each segment too, since a straight line between two
    // valid endpoints can cut across a corner of the playable area.
    for (const rail of B.rails) {
      for (let i = 1; i < rail.pts.length; i++) {
        const a = rail.pts[i - 1], b = rail.pts[i];
        const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) * 2));
        for (let j = 0; j <= n; j++) check(a.map((v, k) => v + (b[k] - v) * j / n), rail.name, 0);
      }
    }
    for (const inset of [0.2, 0.8]) {
      for (const x of [-150, 0, 150]) for (const z of [-150, 0, 150]) {
        const p = { x, z };
        confine(B, p, inset);
        const [l, t, r, b] = B.limit;
        assert.ok(p.x >= l + inset && p.x <= r - inset && p.z >= t + inset && p.z <= b - inset);
      }
    }
  });
}

test('beach blocks open water, permits pier and dodgem access and preserves motion along the boundary', async () => {
  const B = new StageBuilder();
  (await import('../src/world/stages/beach.js')).default.build(B);
  const spawn = B.items.find(i => i.kind === 'spawn');
  const rider = new Rider({ stage: { B, spawns: [spawn] }, cfg: { stats: [] }, spawn });
  rider.recover({ x: 48, y: 15, z: 80 }, 0);
  assert.deepEqual(rider.pos.toArray(), [33.8, 15, 65.8]);
  rider.pushAside({ x: 1, y: 0, z: 0 }, 0.12);
  rider.pushAside({ x: 0, y: 0, z: 1 }, 0.05);
  assert.deepEqual(rider.pos.toArray(), [33.8, 15, 65.8]);
  rider.safe.pos.set(-50, 0, 68);
  rider.respawn(false);
  assert.equal(rider.pos.z, 53.8);
  const p = { x: -20, z: 72 }, v = { x: 8, z: 12 };
  confine(B, p, 0.2, v);
  assert.deepEqual(p, { x: -20, z: 53.8 });
  assert.deepEqual(v, { x: 8, z: 0 });
  for (let z = -13; z <= 64; z += 0.25) {
    const q = { x: z < 0 ? 50 : 21, z };
    confine(B, q, 0.8);
    assert.equal(q.z, z);
  }
});
