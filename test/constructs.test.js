import test from 'node:test';
import assert from 'node:assert/strict';
import { HORSES } from '../src/data/horses.js';
import { Horse } from '../src/horse/rig.js';
import { construct } from '../src/horse/constructs.js';
import { A, animate, newAV } from '../src/horse/anim.js';

const knight = HORSES.find(h => h.id === 'bones');
const trojan = HORSES.find(h => h.id === 'trojan');

test('unlockables retain their save keys and use separate rigid geometry', () => {
  assert.equal(knight.name, 'KnightMare');
  assert.equal(knight.lock.goals, 40);
  assert.equal(trojan.lock.goals, 10);
  assert.equal(construct(HORSES[0].id), null);
  assert.notEqual(construct(knight.id).geometry, construct(trojan.id).geometry);
  for (const cfg of [knight, trojan]) {
    const h = new Horse(cfg);
    const { position, skinIndex, skinWeight } = h.skin.geometry.attributes;
    assert.equal(h.hair, null);
    assert.equal(position.count, skinIndex.count);
    assert.equal(position.count, skinWeight.count);
    for (let i = 0; i < position.count; i++) {
      assert.ok(skinIndex.getX(i) < h.bones.length);
      assert.equal(skinWeight.getX(i), 1);
    }
    for (const code of [A.IDLE, A.RIDE, A.AIR, A.GRIND, A.MANUAL, A.NOSE, A.LIP, A.WALL]) {
      animate(h, { ...newAV(), code, speed: 8, phase: .4, push: 1 }, 1 / 60);
      for (const b of h.bones) assert.ok(b.matrixWorld.elements.every(Number.isFinite), b.name);
    }
    h.dispose();
  }
});

test('switching horses replaces helmet fire with four rolling wheels and back', () => {
  const h = new Horse(knight);
  assert.ok(h.group.getObjectByName('Hellfire'));
  h.setConfig(trojan);
  assert.equal(h.group.getObjectByName('Hellfire'), undefined);
  const wheels = h.group.getObjectsByProperty('name', 'Chariot wheel');
  assert.equal(wheels.length, 4);
  animate(h, newAV(), 1 / 60);
  h.group.position.z += .165;
  animate(h, newAV(), 1 / 60);
  for (const wheel of wheels) assert.ok(Math.abs(wheel.rotation.x - 1) < 1e-6);
  h.setConfig(knight);
  assert.equal(h.group.getObjectByName('Chariot wheel'), undefined);
  assert.ok(h.group.getObjectByName('Hellfire'));
  h.dispose();
});
