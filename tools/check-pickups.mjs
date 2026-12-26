// node tools/check-pickups.mjs [stage ...]
// Approximate routes from the first spawn over floors and grind paths.
// This screens for isolated areas, not for precise trick timing. It models a
// rider as a point, ignores moving props and permits short hops without speed.
import { BufferGeometry, Float32BufferAttribute, DoubleSide, Ray, Vector3 } from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { StageBuilder } from '../src/world/builder.js';
import { confine } from '../src/game/bounds.js';

const stages = process.argv.slice(2);
if (!stages.length) stages.push('farm', 'school', 'city', 'beach', 'mall', 'track', 'ski', 'factory');
const step = 0.5, stride = 1000;
const key = p => Math.round(p.x / step) * stride + Math.round(p.z / step);
const offsets = [0, stride + 1, stride - 1, -stride + 1, -stride - 1];
for (const n of [1, 3, 5]) offsets.push(n, -n, n * stride, -n * stride);

for (const id of stages) {
  const B = new StageBuilder();
  (await import('../src/world/stages/' + id + '.js')).default.build(B);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(B.cpos, 3));
  const mesh = new MeshBVH(geometry), cells = new Map();
  function add(p) {
    const k = key(p);
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(p);
  }

  // Keep stacked surfaces separate. Offset the grid slightly from wall seams.
  const [left, back, right, front] = B.limit;
  const ray = new Ray(new Vector3(), new Vector3(0, -1, 0));
  for (let x = Math.ceil(left) + 0.03; x < right; x += step) {
    for (let z = Math.ceil(back) + 0.03; z < front; z += step) {
      ray.origin.set(x, 50, z);
      confine(B, ray.origin, 0.2);
      if (ray.origin.x !== x || ray.origin.z !== z) continue;
      let ceiling = 50;
      for (const hit of mesh.raycast(ray, DoubleSide).sort((a, b) => a.distance - b.distance)) {
        const p = hit.point;
        if (ceiling - p.y > 1.9 && Math.abs(hit.face.normal.y) > 0.35 && p.y < 21) add(p);
        ceiling = p.y;
      }
    }
  }
  for (const { pts } of B.rails) {
    for (let i = 1; i < pts.length; i++) {
      const a = new Vector3(...pts[i - 1]), b = new Vector3(...pts[i]);
      const n = Math.max(1, Math.ceil(a.distanceTo(b) * 3));
      for (let j = 0; j <= n; j++) add(a.clone().lerp(b, j / n));
    }
  }

  const start = new Vector3(...B.items.find(i => i.kind === 'spawn').pos);
  const queue = (cells.get(key(start)) || []).filter(p => Math.abs(p.y - start.y) < 0.8);
  const seen = new Set(queue);
  for (let i = 0; i < queue.length; i++) {
    const a = queue[i], k = key(a);
    ray.origin.copy(a);
    ray.origin.y += 1.65;
    for (const offset of offsets) {
      for (const b of cells.get(k + offset) || []) {
        if (seen.has(b) || b.y - a.y > 1.8 || a.y - b.y > 6) continue;
        const d = ray.direction.subVectors(b, a).length();
        ray.direction.normalize();
        if (d > 0.001 && mesh.raycastFirst(ray, DoubleSide, 0, d)) continue;
        seen.add(b);
        queue.push(b);
      }
    }
  }
  const pickups = B.items.filter(i => ['letter', 'glue', 'tape'].includes(i.kind));
  const missing = pickups.filter(({ pos: [x, y, z] }) => !queue.some(p =>
    p.y > y - 3.7 && p.y < y + 2.2 && Math.hypot(p.x - x, p.z - z) < 1.65));
  console.log(id, pickups.length - missing.length, '/', pickups.length, 'pickup approaches found');
  for (const item of missing) console.error('  Check', item.ch || item.kind, item.pos);
  if (missing.length) process.exitCode = 1;
}
