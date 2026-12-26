import test from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three'; import { StageBuilder } from '../src/world/builder.js';
for (const id of ['farm', 'school', 'city', 'beach', 'mall', 'track', 'ski', 'factory']) {
  const S = (await import(`../src/world/stages/${id}.js`)).default, B = new StageBuilder(); S.build(B);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(B.cpos), 3)); const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rc = new THREE.Raycaster(), hit = (o, d, far) => { rc.set(o, d); rc.far = far; return rc.intersectObject(mesh)[0]?.distance; };
  test(id + ': collectibles have ground below and are outside solid walls', () => {
    const bottles = B.items.filter(item => item.kind === 'glue');
    assert.deepEqual(bottles.map(item => item.i).sort(), [0, 1, 2, 3, 4]);
    for (const item of B.items.filter(i => ['glue', 'letter', 'tape'].includes(i.kind))) {
      const p = new THREE.Vector3(...item.pos), at = item.kind + ' at ' + item.pos;
      assert.ok(hit(p, new THREE.Vector3(0, -1, 0), 60) !== undefined, at + ' lacks ground');
      // Inside a solid box all four horizontal rays hit back faces first.
      rc.far = 100;
      const enclosed = [[1,0,0], [-1,0,0], [0,0,1], [0,0,-1]].every(axis => {
        const dir = new THREE.Vector3(...axis);
        rc.set(p, dir);
        return rc.intersectObject(mesh)[0]?.face.normal.dot(dir) > 0;
      });
      assert.ok(!enclosed, at + ' enclosed by walls');
    }
  });
  test(id + ': pickups are within local jump or grind reach', () => {
    // A charged ollie at minimum stats gives 7.3 m/s under 19 m/s² gravity.
    // Allow a little less than the theoretical peak and pickup radius.
    const jump = 7.3 ** 2 / (2 * 19) - 0.1;
    const up = new THREE.Vector3(0, 1, 0), down = up.clone().negate();
    const misses = [];
    for (const item of B.items.filter(i => ['glue', 'letter', 'tape'].includes(i.kind))) {
      const p = new THREE.Vector3(...item.pos);
      const reachable = q => {
        const rise = Math.max(0, p.y - q.y - 2.35);
        if (rise > jump || q.y > p.y + 2) return false;
        const ceiling = hit(q.clone().addScaledVector(up, 0.1), up, 1.9 + rise);
        return ceiling === undefined;
      };
      let found = false;
      for (const radius of [0, 0.8, 1.55]) {
        for (let i = 0; i < (radius ? 12 : 1); i++) {
          const a = i * Math.PI / 6;
          const q = p.clone().add(new THREE.Vector3(radius * Math.cos(a), 0, radius * Math.sin(a)));
          rc.set(q, down);
          rc.far = jump + 2.35;
          const floor = rc.intersectObject(mesh)[0];
          if (floor && Math.abs(floor.face.normal.y) > 0.6 && reachable(floor.point)) { found = true; break; }
        }
        if (found) break;
      }
      if (!found) for (const rail of B.rails) {
        for (let i = 1; i < rail.pts.length; i++) {
          const a = new THREE.Vector3(...rail.pts[i - 1]), b = new THREE.Vector3(...rail.pts[i]);
          const q = new THREE.Line3(a,b).closestPointToPoint(p, true, new THREE.Vector3());
          if (Math.hypot(q.x - p.x, q.z - p.z) < 1.55 && reachable(q)) { found = true; break; }
        }
        if (found) break;
      }
      if (!found) misses.push([item.ch || item.kind, ...item.pos]);
    }
    assert.deepEqual(misses, []);
  });
  if (id === 'mall') test('mall: open shops have no permanent collision across the entrance', () => {
    for (const x of [-10, 12.5]) for (const y of [0.5, 1.5]) {
      assert.equal(hit(new THREE.Vector3(x, y, -22), new THREE.Vector3(0, 0, -1), 2), undefined);
    }
  });
  const spawns = B.items.filter((i) => i.kind === 'spawn');
  test(`${id}: four open spawn points, on the ground, with room for the horse and the camera`, () => {
    assert.ok(spawns.length >= 4);
    for (const { pos, ry } of spawns) {
      const at = `${id} spawn ${pos.map((v) => v.toFixed(1))}`, o = new THREE.Vector3(pos[0], pos[1] + 1, pos[2]), f = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), side = new THREE.Vector3(f.z, 0, -f.x);
      assert.ok(hit(o, new THREE.Vector3(0, -1, 0), 1.4), at + ' has no floor'); assert.equal(hit(o, new THREE.Vector3(0, 1, 0), 3), undefined, at + ' is under something');
      assert.equal(hit(o, side, 1), undefined, at + ' left'); assert.equal(hit(o, side.clone().negate(), 1), undefined, at + ' right'); assert.equal(hit(o, f, 3), undefined, at + ' front'); assert.equal(hit(o, new THREE.Vector3().copy(f).multiplyScalar(-1).setY(0.35).normalize(), 4.5), undefined, at + ' camera');
      for (const p of B.items) if (['directory', 'mannequin'].includes(p.kind) && Math.abs(p.pos[1] - pos[1]) < 2) { const v = new THREE.Vector3(p.pos[0] - pos[0], 0, p.pos[2] - pos[2]), along = -v.dot(f); assert.ok(!(along > 0 && along < 6 && Math.abs(v.dot(side)) < 1.6), at + ` camera is blocked by a ${p.kind}`); }
    }
    for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(spawns[i].pos[0] - spawns[j].pos[0], spawns[i].pos[2] - spawns[j].pos[2]) > 2, 'spawns overlap');
  });
  test(`${id}: every gap goal exists, five glue bottles, H-O-R-S-E letters, enough things to smash`, () => {
    const names = new Set([...B.rails, ...B.gaps].map((r) => r.name)), n = (k) => B.items.filter((i) => i.kind === k).length; for (const [q] of S.goals.gaps) assert.ok(names.has(q), q);
    for (const f of B.items) if (f.kind === 'tufts') for (let x = -f.w / 2 + 0.5; x < f.w / 2; x += Math.max(1.4, f.w / 24)) for (let z = -f.d / 2 + 0.5; z < f.d / 2; z += Math.max(1.4, f.d / 24)) { const X = f.pos[0] + x, Z = f.pos[2] + z; if (!(f.avoid || []).some(([a, b, c, d]) => X > a && X < c && Z > b && Z < d)) assert.ok(hit(new THREE.Vector3(X, f.pos[1] + 0.5, Z), new THREE.Vector3(0, -1, 0), 1.6), `grass over a hole at ${X.toFixed(1)}, ${Z.toFixed(1)}`); }
    assert.equal(n('glue'), 5); assert.equal(n('letter'), 5); assert.ok(n(S.goals.smash[0]) >= S.goals.smash[1]); assert.ok(!B.cpos.some(Number.isNaN));
  });
}

test('track: loading ramps meet the barn eaves and grind rails follow the ridges', async () => {
  const B = new StageBuilder();
  (await import('../src/world/stages/track.js')).default.build(B);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(B.cpos, 3));
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const height = (x, z) => new THREE.Raycaster(new THREE.Vector3(x, 12, z), new THREE.Vector3(0, -1, 0)).intersectObject(mesh)[0].point.y;
  const ridges = B.rails.filter(r => r.name === 'Stable Relationship');
  assert.equal(ridges.length, 3);
  for (const { pts: [[left, y, z], [right]] } of ridges) {
    const x = (left + right) / 2;
    assert.ok(Math.abs(height(x, z) - y) < 0.05);
    const lane = x + 3.8;
    assert.ok(Math.abs(height(lane, z - 4.85) - height(lane, z - 4.75)) < 0.1);
    for (const item of B.items) {
      if (item.kind !== 'model') continue;
      const [u, , v] = item.pos;
      assert.ok(v < 41 || v > 47.2 || Math.abs(u - lane) > 2, item.id + ' in run-up at ' + item.pos);
    }
  }
});
