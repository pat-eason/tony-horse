// Prints the recording script for one voice: node tools/vo-script.mjs ped0
import { script, VOICES } from '../src/data/voices.js';
const TAG = { hi: 'curious', nice: 'impressed', big: 'shouting, thrilled', grind: 'amused', bail: 'wincing, laughing', dive: 'yelling, startled', smash: 'annoyed', taunt: 'mocking', pony: 'smug', trash: 'snooty', gloat: 'laughing', grumble: 'indignant', awe: 'hushed, nervous', cousin: 'disapproving' };
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VOICES)) { const s = script(id).map((l) => `[${TAG[l.k]}] ${l.text}`).join('\n\n[long pause]\n\n'); console.log(process.argv[2] ? s : `${id}: ${script(id).length} lines, ${s.length} chars, text ${script(id).reduce((a, l) => a + l.text.length, 0)}`); }
