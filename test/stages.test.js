import test from 'node:test'; import assert from 'node:assert/strict'; import * as THREE from 'three'; import { StageBuilder } from '../src/world/builder.js';
for (const id of ['farm', 'school', 'city', 'beach', 'mall', 'track', 'ski', 'factory']) {
  const S = (await import(`../src/world/stages/${id}.js`)).default, B = new StageBuilder(); S.build(B);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(B.cpos), 3)); const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rc = new THREE.Raycaster(), hit = (o, d, far) => { rc.set(o, d); rc.far = far; return rc.intersectObject(mesh)[0]?.distance; };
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
