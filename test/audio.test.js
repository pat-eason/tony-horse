import test from 'node:test'; import assert from 'node:assert/strict';
globalThis.localStorage ||= { getItem: () => null, setItem() {} };
const { audio } = await import('../src/core/audio.js'); const { SONGS } = await import('../src/data/songs.js');
const opened = (off) => { let got = -1; audio.off = new Set(off); audio.unlock = () => {}; audio.start = (i) => { got = i; }; audio.open(); return got; };
test('the soundtrack opens on Superstallion', () => { assert.equal(SONGS[opened([])].title, 'Superstallion'); });
test('switched off, it opens on the first song still on the list', () => { assert.equal(opened([0]), 1); assert.equal(opened([0, 1, 2, 5]), 3); });
test('with every song off it stays quiet', () => { assert.equal(opened(SONGS.map((_, i) => i)), -1); });
