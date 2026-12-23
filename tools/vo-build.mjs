// Cuts the raw voice recordings into lines: node tools/vo-build.mjs <dir with <voice>.mp3 and <voice>.json word timings> [voice…]
// Writes public/sfx/vo/<voice>.mp3 (all its lines, trimmed, evened out, short gaps) and src/data/vo-cues.js ([start, length] of each line).
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import { script, VOICES } from '../src/data/voices.js';
const run = promisify(execFile), DIR = process.argv[2], only = process.argv.slice(3), SR = 44100, OUT = 'public/sfx/vo', CUES = 'src/data/vo-cues.js';
fs.mkdirSync(OUT, { recursive: true });
const cues = fs.existsSync(CUES) ? { ...(await import('../' + CUES)).CUES } : {};
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/** exact spans from word timings, when we have them */
function fromWords(id, L) {
  // drop the [direction] tags, then walk the words line by line
  let inTag = false; const words = JSON.parse(fs.readFileSync(`${DIR}/${id}.json`)).filter((w) => { const open = w.text.includes('['), was = inTag || open; if (open) inTag = true; if (w.text.includes(']')) inTag = false; return !was; });
  let k = 0; return L.map((l) => { const want = norm(l.text), s = words[k]; let got = '', e; while (got.length < want.length && k < words.length) { e = words[k++]; got += norm(e.text); } if (got !== want) throw Error(`${id}: heard "${got}" for "${want}"`); return [s.start, e.end]; });
}
/** otherwise: choose which silences are the breaks between lines, so that each piece is about as long as its text and the breaks are the long silences */
function fromPauses(L, env) {
  const loud = env.map((v) => v > 0.02), S = []; let i = 0, first = loud.indexOf(true), last = loud.lastIndexOf(true);
  while (i < env.length) { if (loud[i]) { i++; continue; } let j = i; while (j < env.length && !loud[j]) j++; if (j - i >= 22 && i > first && j <= last) S.push([i, j]); i = j; }
  const want = L.map((l) => l.text.length * 0.055 + 0.45 + 0.28 * (l.text.match(/[.!?,](?= )/g) || []).length), cuts = [[first, first], ...S, [last + 1, last + 1]], N = L.length, M = cuts.length;
  const talk = (a, b) => (cuts[b][0] - cuts[a][1]) / 100, cost = Array.from({ length: N + 1 }, () => Array(M).fill(Infinity)), from = Array.from({ length: N + 1 }, () => Array(M).fill(-1)); cost[0][0] = 0;
  // pace of this speaker
  const pace = (cuts.slice(1).reduce((t, c, k) => t + (c[0] - cuts[k][1]) / 100, 0)) / want.reduce((t, v) => t + v, 0), inner = 0.12;
  for (let n = 1; n <= N; n++) for (let b = n; b < M; b++) for (let a = n - 1; a < b; a++) {
    if (cost[n - 1][a] === Infinity || (n === N && b !== M - 1)) continue;
    let skipped = 0; for (let k = a + 1; k < b; k++) skipped += ((cuts[k][1] - cuts[k][0]) / 100) ** 1.5; // a long silence inside a line is suspicious
    const d = Math.log(talk(a, b) / (want[n - 1] * (pace + inner))), c = cost[n - 1][a] + d * d * 2.2 + skipped * 3; if (c < cost[n][b]) { cost[n][b] = c; from[n][b] = a; }
  }
  const spans = []; let b = M - 1; for (let n = N; n > 0; n--) { const a = from[n][b]; spans.unshift([cuts[a][1] / 100, cuts[b][0] / 100]); b = a; } return spans;
}
async function voice(id) {
  const L = script(id);
  const { stdout } = await run('ffmpeg', ['-v', 'error', '-i', `${DIR}/${id}.mp3`, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { encoding: 'buffer', maxBuffer: 1 << 28 });
  const x = new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + stdout.length)), H = 441, env = [];
  for (let i = 0; i + H <= x.length; i += H) { let p = 0; for (let j = 0; j < H; j++) p = Math.max(p, Math.abs(x[i + j])); env.push(p); }
  const known = fs.existsSync(`${DIR}/${id}.json`), guess = fromPauses(L, env), spans = known ? fromWords(id, L) : guess;
  if (known) { const off = guess.filter((g, n) => (g[0] + g[1]) / 2 < spans[n][0] || (g[0] + g[1]) / 2 > spans[n][1]).length; console.log(`${id}: pause method agrees with the word timings on ${L.length - off} of ${L.length} lines`); }
  const out = [new Float32Array(SR * 0.05)], cue = []; let at = 0.05;
  spans.forEach(([a, b], n) => {
    // the timings can be a little off: walk outwards to real silence without running into the neighbouring lines
    const lo = Math.round((n ? (spans[n - 1][1] + a) / 2 : 0) * 100), hi = Math.round((n < spans.length - 1 ? (b + spans[n + 1][0]) / 2 : x.length / SR) * 100), quiet = 0.012;
    let i = Math.round(a * 100), j = Math.min(env.length - 1, Math.round(b * 100));
    while (i > lo && Math.max(env[i - 1] || 0, env[i - 2] || 0, env[i - 3] || 0, env[i - 6] || 0) > quiet) i--; while (i < j && env[i] < quiet) i++;
    while (j < hi && Math.max(env[j + 1] || 0, env[j + 2] || 0, env[j + 4] || 0, env[j + 8] || 0) > quiet) j++; while (j > i && env[j] < quiet) j--;
    const s = Math.max(0, (i - 2) * H), e = Math.min(x.length, (j + 8) * H), y = x.slice(s, e), m = y.length;
    // loudness: level the voiced part, then stop peaks
    const f = env.slice(i, j + 1).filter((v) => v > 0.03).sort((p, q) => p - q), lvl = f[Math.floor(f.length * 0.7)] || 0.1, g = 0.42 / lvl;
    for (let q = 0; q < m; q++) { let v = y[q] * g; const A = Math.abs(v); if (A > 0.6) v = Math.sign(v) * (0.6 + 0.35 * Math.tanh((A - 0.6) / 0.35)); y[q] = v * Math.min(1, q / 200, (m - q) / 1500); }
    cue.push([+at.toFixed(3), +(m / SR).toFixed(3)]); out.push(y, new Float32Array(SR * 0.15)); at += m / SR + Math.round(SR * 0.15) / SR;
  });
  const tmp = `${DIR}/${id}.f32`; fs.writeFileSync(tmp, Buffer.concat(out.map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength))));
  await run('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', tmp, '-b:a', '64k', `${OUT}/${id}.mp3`]); fs.unlinkSync(tmp);
  cues[id] = cue; const r = cue.map((c, i) => c[1] / (L[i].text.length * 0.06 + 0.35));
  return `${id} ${cue.length} lines ${at.toFixed(1)}s  odd: ${cue.map((c, i) => (r[i] > 1.9 || r[i] < 0.5 ? `${i}(${c[1]}s ${L[i].text})` : '')).filter(Boolean).join(' ') || '-'}`;
}
const list = only.length ? only : Object.keys(VOICES), res = [];
for (let i = 0; i < list.length; i += 6) res.push(...await Promise.all(list.slice(i, i + 6).map((id) => voice(id).catch((e) => `!! ${e.message}`))));
console.log(res.join('\n'));
fs.writeFileSync(CUES, `// Written by tools/vo-build.mjs: [start, length] in seconds of every line in public/sfx/vo/<voice>.mp3, in the order of src/data/voices.js\nexport const CUES = {\n${Object.entries(cues).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join('\n')}\n};\n`);
