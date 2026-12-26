// Rigid pieces in bind space. Each vertex follows exactly one joint so boards
// and bones stay solid through the same tricks, IK and ragdolls as the roster.
import * as THREE from 'three';
import { Kit } from '../core/kit.js';
import { BI, DEFAULT_SHAPE, restJoints } from './mesh.js';
import { knight, fire } from './knight.js';
import { trojan, wheels } from './trojan.js';

const cache = new Map();
export function construct(id) {
  if (id !== 'bones' && id !== 'trojan') return null;
  if (cache.has(id)) return cache.get(id);
  const shape = { ...DEFAULT_SHAPE }, joints = restJoints(shape);
  const k = new Kit(), indices = [];
  function part(name, draw) {
    draw(k);
    while (indices.length / 4 < k.p.length / 3) indices.push(BI[name], 0, 0, 0);
  }
  (id === 'bones' ? knight : trojan)(part, joints);
  const geometry = k.geometry(), weights = new Uint8Array(indices.length);
  for (let i = 0; i < weights.length; i += 4) weights[i] = 1;
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(indices, 4));
  geometry.setAttribute('skinWeight', new THREE.Uint8BufferAttribute(weights, 4));
  const model = { shape, joints, geometry, mount: id === 'bones' ? fire : wheels };
  cache.set(id, model);
  return model;
}
