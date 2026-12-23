// Offline sound designer. Two jobs:
//  1. The landing system: every landing = hoof flam + deck clack + sub thump + roll-out, graded by how clean it was,
//     and a separate "bank" sting that scales with the combo you just cashed in.
//  2. Stand-ins for effects that have not been generated with ElevenLabs yet (same filenames, so they can be swapped).
// Raw ElevenLabs takes live in tools/raw-sfx and are trimmed + normalised here too.
import { execFileSync } from 'child_process';
import fs from 'fs';
const SR = 44100, TAU = Math.PI * 2, OUT = 'public/sfx';
fs.mkdirSync(OUT, { recursive: true });
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, nz = () => rnd() * 2 - 1;
const buf = (s) => new Float32Array(Math.ceil(s * SR));
const mix = (a, b, at = 0, g = 1) => { const o = Math.floor(at * SR); for (let i = 0; i < b.length && i + o < a.length; i++) if (i + o >= 0) a[i + o] += b[i] * g; return a; };
const gen = (s, f) => { const b = buf(s); for (let i = 0; i < b.length; i++) b[i] = f(i / SR, i); return b; };
// biquad
function bq(x, type, f, q = 0.7) {
  const w = TAU * f / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q); let b0, b1, b2;
  if (type === 'lp') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; } else if (type === 'hp') { b0 = b2 = (1 + c) / 2; b1 = -(1 + c); } else { b0 = al; b1 = 0; b2 = -al; }
  const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al, y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y;
}
const noise = (s, dec = 0) => gen(s, (t) => nz() * (dec ? Math.exp(-t * dec) : 1));
const modal = (s, parts) => gen(s, (t) => parts.reduce((a, [f, g, d]) => a + Math.sin(TAU * f * t) * g * Math.exp(-t * d), 0)); // struck object
const sat = (x, d = 1.5) => x.map((v) => Math.tanh(v * d));
const fade = (x, a = 0.002, r = 0.02) => { const A = a * SR, R = r * SR; return x.map((v, i) => v * Math.min(1, i / A, (x.length - i) / R)); };
const norm = (x, p = 0.9) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return m ? x.map((v) => v * p / m) : x; };
const load = (n) => { const r = execFileSync('ffmpeg', ['-v', 'error', '-i', `tools/raw-sfx/${n}.mp3`, '-f', 'f32le', '-ac', '1', '-ar', SR, '-'], { maxBuffer: 1e9 }); return new Float32Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.length)); };
const trim = (x, th = 0.03) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); let i = 0; while (i < x.length && Math.abs(x[i]) < m * th) i++; return x.slice(Math.max(0, i - 40)); };
function save(n, x, peak = 0.9) {
  x = norm(x, peak); const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + x.length * 2, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(x.length * 2, 40);
  const d = Buffer.alloc(x.length * 2); x.forEach((v, i) => d.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
  fs.writeFileSync('/tmp/_th.wav', Buffer.concat([h, d])); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', '/tmp/_th.wav', '-b:a', '160k', `${OUT}/${n}.mp3`]); fs.unlinkSync('/tmp/_th.wav');
}
// ---------- landing layers
// One horseshoe strike: coconut body (two resonances) + iron tick.
const hoof = (p = 1, iron = 1) => { let x = modal(0.12, [[620 * p, 1, 70], [1040 * p, 0.7, 95], [1730 * p, 0.35, 130]]); mix(x, modal(0.12, [[3150 * p, 0.3, 90], [4720 * p, 0.22, 120], [6900 * p, 0.12, 170]]), 0, iron); mix(x, bq(noise(0.02, 260), 'hp', 1800), 0, 0.7); return x; };
// The skateboard half of the sound: maple deck slap with truck rattle.
const deck = (p = 1) => { let x = modal(0.16, [[182 * p, 1, 38], [326 * p, 0.9, 52], [545 * p, 0.6, 75], [880 * p, 0.35, 110]]); mix(x, bq(noise(0.05, 120), 'bp', 2100, 0.8), 0, 1.6); for (let i = 0; i < 4; i++) mix(x, bq(noise(0.012, 420), 'bp', 5200 + i * 500, 3), 0.02 + i * 0.017 + rnd() * 0.004, 0.8 - i * 0.16); return x; };
const thump = (f = 95, d = 16, s = 0.28) => gen(s, (t) => Math.sin(TAU * (f * 0.5 * t + f * 0.5 * (1 - Math.exp(-t * 30)) / 30)) * Math.exp(-t * d));
const roll = (s, f, d) => bq(bq(gen(s, (t) => nz() * Math.exp(-t * d) * (1 + 0.5 * Math.sin(TAU * 31 * t))), 'bp', f, 0.9), 'hp', 180);
const flam = (gaps, p, iron) => { const x = buf(0.3); let t = 0; gaps.forEach((g, i) => { t += g; mix(x, hoof(p * (0.94 + rnd() * 0.12), iron), t, i ? 0.85 - i * 0.06 : 1); }); return x; };
const land = ({ gaps, p = 1, iron = 1, deckG = 1, sub = 1, rollG = 0.35, rollF = 700, len = 0.62 }) => {
  const x = buf(len); mix(x, deck(p), 0, deckG); mix(x, deck(p * 1.13), gaps[1] + 0.016, deckG * 0.6); mix(x, flam(gaps, p, iron), 0, 0.75); mix(x, thump(), 0, 1.5 * sub); mix(x, roll(len - 0.04, rollF, 7), 0.03, rollG);
  return fade(sat(norm(x, 1), 1.7), 0.0005, 0.08);
};
// clean landings: tight four-hoof flam, three variations so repeats never machine-gun
[[0, .011, .017, .009], [0, .008, .021, .012], [0, .014, .013, .010]].forEach((g, i) => save(`land_clean${i + 1}`, land({ gaps: g, p: [1, 1.05, 0.95][i] })));
// perfect: same hit with a ringing horseshoe on top (inharmonic, like the ringer in a horseshoe pit)
{ const x = buf(1.1); mix(x, land({ gaps: [0, .006, .008, .006], rollG: 0.25 }), 0, 1); mix(x, modal(1.1, [[2093, 0.34, 4.2], [3322, 0.22, 5.5], [4930, 0.16, 7], [6870, 0.09, 10], [2101, 0.3, 4]]), 0.004, 0.55); save('land_perfect', fade(x, 0.0005, 0.1)); }
// sketchy: stumbling uneven flam and a skid
{ const x = buf(0.8); mix(x, land({ gaps: [0, .045, .07, .055], deckG: 0.7 }), 0); mix(x, bq(gen(0.45, (t) => nz() * Math.sin(Math.PI * t / 0.45) ** 0.6 * (0.6 + 0.4 * Math.sin(TAU * 47 * t))), 'bp', 2600, 1.6), 0.09, 1.1); save('land_sketchy', fade(x, 0.0005, 0.1)); }
{ const x = buf(0.6); const d = bq(land({ gaps: [0, .012, .02, .012], iron: 0.1, deckG: 0.35, sub: 1.3, rollG: 0.1 }), 'lp', 1500); mix(x, d); mix(x, bq(noise(0.25, 18), 'bp', 900, 0.6), 0.004, 0.8); save('land_dirt', fade(x, 0.001, 0.1)); }
{ const x = land({ gaps: [0, .012, .018, .01], p: 0.72, iron: 0.4, deckG: 1.5, sub: 1.1, rollF: 420 }); save('land_wood', x); }
{ const x = buf(0.7); mix(x, land({ gaps: [0, .01, .016, .01], deckG: 0.5 })); mix(x, modal(0.7, [[410, .5, 9], [733, .4, 11], [1187, .3, 13], [1890, .2, 17]]), 0, 0.6); save('land_metal', fade(x, 0.0005, 0.1)); }
// ---------- cashing in the combo. Palm-muted power chord + cymbal; bigger combo = more chord
const pluck = (f, s, damp = 0.996) => { const n = Math.round(SR / f), d = new Float32Array(n).map(nz), x = buf(s); for (let i = 0; i < x.length; i++) { const k = i % n; x[i] = d[k]; d[k] = (d[k] + d[(k + 1) % n]) * 0.5 * damp; } return x; };
const chord = (root, s, damp) => { const x = buf(s); for (const [m, g] of [[1, 1], [1.4983, 0.8], [2, 0.7]]) { mix(x, pluck(root * m, s, damp), 0, g); mix(x, pluck(root * m * 1.004, s, damp), 0.004, g * 0.7); } return bq(bq(sat(x.map((v) => v * 6), 2.2), 'lp', 4200), 'hp', 90); };
const cym = (s, d) => bq(noise(s, d), 'hp', 6500);
{ const x = buf(0.35); mix(x, chord(110, 0.35, 0.955)); mix(x, cym(0.12, 40), 0, 0.3); save('bank1', fade(x, 0.001, 0.08), 0.7); }
{ const x = buf(0.75); mix(x, chord(98, 0.2, 0.96)); mix(x, chord(130.8, 0.6, 0.985), 0.12, 1.1); mix(x, cym(0.6, 9), 0.12, 0.4); save('bank2', fade(x, 0.001, 0.2), 0.8); }
{ const x = buf(1.9); [[98, 0], [98, .11], [116.5, .22]].forEach(([f, t]) => mix(x, chord(f, 0.16, 0.96), t)); mix(x, chord(146.8, 1.5, 0.998), 0.36, 1.2); mix(x, chord(73.4, 1.5, 0.998), 0.36, 0.8); mix(x, cym(1.5, 3.2), 0.36, 0.6); mix(x, thump(70, 7, 0.6), 0.36, 2); save('bank3', fade(x, 0.001, 0.4), 0.9); }
// trick tick: tiny ratchet when a trick joins the combo
{ const x = buf(0.09); mix(x, modal(0.09, [[1480, 1, 60], [2960, .4, 90]])); mix(x, bq(noise(0.01, 500), 'hp', 3000), 0, 0.5); save('tick', fade(x, 0.0005, 0.01), 0.6); }
// special meter full: the endorphin whoosh
{ const x = buf(1.3); let ph = 0; const n = gen(1.3, (t) => nz() * Math.min(1, t * 1.3) ** 2 * (t > 1 ? Math.exp(-(t - 1) * 14) : 1)); let y1 = 0; const y = n.map((v, i) => { const t = i / SR, k = 0.02 + 0.3 * t; y1 += (v - y1) * k; return y1; }); mix(x, y, 0, 2.5); mix(x, gen(1.3, (t) => { ph += TAU * (110 * 2 ** (t * 2)) / SR; return Math.sin(ph) * Math.min(1, t) * 0.35 * (t > 1 ? Math.exp(-(t - 1) * 9) : 1); })); mix(x, modal(0.3, [[1760, .6, 12], [2217, .5, 12], [2637, .5, 11]]), 1, 0.5); save('special', fade(x, 0.01, 0.1)); }
// letter / goal pickups, menu blips
{ const x = buf(0.6); [[880, 0], [1318.5, .07], [1760, .14]].forEach(([f, t]) => mix(x, modal(0.45, [[f, 1, 9], [f * 2.76, .3, 20], [f * 5.4, .12, 40]]), t, 0.7)); save('pickup', fade(x)); }
{ const x = buf(1.6); [[0, 98], [.16, 98], [.32, 130.8], [.48, 146.8]].forEach(([t, f], i) => mix(x, chord(f, i === 3 ? 1.1 : 0.15, i === 3 ? 0.997 : 0.965), t)); mix(x, cym(1.1, 4), 0.48, 0.6); save('goal', fade(x, 0.001, 0.3)); }
{ const x = buf(0.07); mix(x, hoof(1.3, 1)); save('ui_move', fade(x, 0.0005, 0.01), 0.55); }
{ const x = buf(0.3); mix(x, hoof(0.8, 1)); mix(x, deck(0.9), 0.05); save('ui_ok', fade(x), 0.8); }
{ const x = buf(0.25); mix(x, gen(0.25, (t) => nz() * Math.exp(-t * 22))); save('ui_back', fade(bq(x, 'bp', 1400, 1.2)), 0.6); }
{ const x = buf(0.6); mix(x, bq(gen(0.6, (t) => nz() * (Math.sin(TAU * (6 + t * 20) * t) > -0.3 ? 1 : 0.2) * Math.min(1, t * 20)), 'bp', 5000, 0.8)); save('spray', fade(x, 0.01, 0.15), 0.6); }
{ const x = buf(0.5); mix(x, modal(0.5, [[1000, 1, 3]])); save('beep', fade(x, 0.002, 0.1), 0.5); }
// ---------- stand-ins for the effects ElevenLabs rate-limited
const glide = (s, fF, aF, harm) => { let ph = 0; return gen(s, (t) => { ph += TAU * fF(t) / SR; let v = 0; for (let h = 1; h <= harm; h++) v += Math.sin(ph * h) / h; return v * aF(t); }); };
const env = (a, r, s) => (t) => Math.min(1, t / a, (s - t) / r);
{ const s = 1.5; let x = glide(s, (t) => 118 + 34 * Math.sin(Math.PI * Math.min(1, t / 1.1)) - t * 14 + Math.sin(t * 34) * 2, env(0.12, 0.35, s), 14); x = bq(x, 'bp', 480, 1.1).map((v, i) => v + bq.length * 0); mix(x, bq(noise(s), 'bp', 700, 1), 0, 0.05); save('moo', fade(sat(norm(x, 1), 1.6))); }
{ const x = buf(1); [[0, .09], [.13, .08], [.25, .3]].forEach(([t, s]) => mix(x, bq(glide(s, (u) => 520 + 900 * Math.sin(Math.PI * Math.min(1, u / s)) + nz() * 60, env(0.01, 0.05, s), 6), 'bp', 1700, 1.4), t)); for (let i = 0; i < 9; i++) mix(x, bq(noise(0.05, 60), 'bp', 700, 0.8), 0.35 + i * 0.065, 0.5); save('chicken', fade(x)); }
{ const x = buf(0.8); for (const [t, s] of [[0, .22], [.33, .4]]) for (const f of [392, 494]) mix(x, glide(s, () => f, env(0.01, 0.03, s), 9), t, 0.4); save('horn', fade(sat(x, 2)), 0.7); }
{ const s = 2, x = bq(glide(s, (t) => 82 + 26 * Math.min(1, t * 2), env(0.15, 0.2, s), 12), 'lp', 1600); for (let i = 0; i < 26; i++) mix(x, modal(0.07, [[2300 + rnd() * 1800, 1, 60], [4100, .5, 80]]), i * 0.075 + rnd() * 0.03, 0.6); save('crane', fade(x), 0.8); }
{ const x = buf(1); for (let i = 0; i < 16; i++) { const p = 0.7 + rnd() * 1.2; mix(x, modal(0.14, [[240 * p, 1, 40], [530 * p, .8, 55], [1220 * p, .5, 80]]), i ? (rnd() ** 1.7) * 0.75 : 0, i ? 0.55 : 1.6); } mix(x, noise(0.15, 30), 0, 0.8); save('smash', fade(x)); }
{ const s = 0.6; save('boing', fade(glide(s, (t) => 180 + 170 * Math.abs(Math.sin(t * 24)) * Math.exp(-t * 2) + t * 200, (t) => Math.exp(-t * 5), 5)), 0.8); }
{ const x = buf(1.1); mix(x, glide(0.6, (t) => 500 * 2 ** (t * 3), (t) => 0.25 * Math.min(1, t * 6), 2)); mix(x, gen(0.25, (t) => nz() * Math.exp(-t * 14) * (Math.sin(TAU * 120 * t) > 0 ? 1 : 0.1)), 0.6, 1); mix(x, thump(110, 12), 0.62, 1.4); save('zap', fade(x)); }
{ const x = buf(1.5); mix(x, bq(gen(0.75, (t) => nz() * t), 'bp', 1800, 1)); mix(x, glide(0.75, (t) => 700 + 900 * t + 90 * Math.sin(t * 90), (t) => 0.12 * t, 3)); mix(x, glide(0.7, (t) => 150 - 70 * t + nz() * 30, (t) => (Math.sin(TAU * 38 * t) > -0.2 ? 0.7 : 0.15) * (1 - t / 0.7), 14), 0.78); save('inflate', fade(x), 0.8); }
{ const s = 0.42; let y = 0; save('whoosh', fade(bq(gen(s, (t) => { const e = Math.sin(Math.PI * t / s) ** 2; y += (nz() - y) * (0.08 + 0.35 * e); return y * e; }), 'hp', 250)), 0.7); }
{ const s = 1; const x = gen(s, (t) => nz() * Math.min(1, t * 60) * Math.exp(-t * 4.5)); const y = bq(x, 'lp', 2600); mix(y, thump(80, 9, 0.4), 0, 0.8); for (let i = 0; i < 18; i++) mix(y, glide(0.06, (t) => 500 + rnd() * 5 + 2200 * t / 0.06, env(0.005, 0.03, 0.06), 1), 0.2 + rnd() * 0.7, 0.12); save('splash', fade(y)); }
{ const s = 2.6, x = buf(s); for (const f of [261.6, 329.6, 392, 523.3, 659.3]) for (const d of [0.994, 1, 1.007]) mix(x, bq(glide(s, (t) => f * d * (1 + 0.006 * Math.sin(TAU * 5.3 * t + f)), env(0.5, 0.9, s), 7), 'bp', 900, 0.7), 0, 0.12); for (let i = 0; i < 16; i++) mix(x, modal(0.6, [[523.3 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24, 26][i] / 12), 1, 6]]), i * 0.045, 0.14); save('choir', fade(x, 0.02, 0.3)); }
// ambience loops: start/end crossfaded so they tile
const loopify = (x, xf = 0.6) => { const n = Math.floor(xf * SR), y = x.slice(0, x.length - n); for (let i = 0; i < n; i++) { const k = i / n; y[i] = x[i] * Math.sqrt(k) + x[x.length - n + i] * Math.sqrt(1 - k); } return y; };
{ const s = 12.6; let x = bq(gen(s, (t) => nz() * (0.6 + 0.4 * Math.sin(t * 0.9) * Math.sin(t * 0.37))), 'bp', 900, 0.4).map((v) => v * 0.25); const bird = (f, n) => { const b = buf(n * 0.13 + 0.1); for (let i = 0; i < n; i++) mix(b, glide(0.09, (t) => f * (1 + 0.35 * Math.sin(t * 60 + i)), env(0.01, 0.03, 0.09), 1), i * 0.13); return b; }; for (let i = 0; i < 13; i++) mix(x, bird(2300 + rnd() * 2200, 2 + Math.floor(rnd() * 4)), rnd() * 11.4, 0.05 + rnd() * 0.07); mix(x, gen(s, (t) => Math.sin(TAU * 4300 * t) * Math.max(0, Math.sin(TAU * 21 * t)) * 0.02 * (0.5 + 0.5 * Math.sin(t * 1.4)))); save('amb_farm', loopify(x), 0.5); }
{ const s = 12.6; let y = 0; let x = gen(s, (t) => { y += (nz() - y) * 0.035; return y * (1 + 0.4 * Math.sin(t * 0.7)); }).map((v) => v * 2.2); for (let i = 0; i < 6; i++) { const L = 3, c = bq(gen(L, (t) => nz() * Math.exp(-(((t - L / 2) / 0.6) ** 2))), 'bp', 500 + rnd() * 400, 0.6); mix(x, c, rnd() * 9.4, 0.25); } mix(x, glide(0.3, () => 415, env(0.02, 0.05, 0.3), 6), 7.2, 0.02); mix(x, gen(s, (t) => Math.sin(TAU * 118 * t) * 0.02)); save('amb_city', loopify(x), 0.5); }
{ const s = 12.6; let x = buf(s); for (let v = 0; v < 26; v++) { let t = rnd() * 0.5; const f = 110 + rnd() * 160, pan = 0.02 + rnd() * 0.05; while (t < s - 0.4) { const L = 0.1 + rnd() * 0.18; mix(x, bq(glide(L, (u) => f * (1 + 0.15 * Math.sin(u * 14 + v)), env(0.03, 0.06, L), 8), 'bp', 450 + rnd() * 1100, 2), t, pan); t += L + rnd() * 0.35; } } const wet = buf(s); for (const [d, g] of [[.031, .6], [.057, .5], [.093, .42], [.141, .33], [.21, .25], [.32, .17]]) mix(wet, x, d, g); x = bq(wet, 'lp', 1900); mix(x, bq(noise(s), 'bp', 1500, 0.4), 0, 0.05); save('amb_mall', loopify(x), 0.5); }
// ---------- ElevenLabs takes: trim leading silence, normalise
for (const n of ['whinny', 'panic', 'snort', 'hoof_hard', 'hoof_dirt', 'pop', 'bail', 'cheer', 'ooh', 'ufo', 'glass']) if (fs.existsSync(`tools/raw-sfx/${n}.mp3`)) save(n, fade(trim(load(n)), 0.001, 0.03));
for (const n of ['grind_metal', 'grind_wood']) save(n, load(n), 0.8);
for (const n of ['moo', 'chicken', 'horn', 'crane', 'smash', 'boing', 'zap', 'inflate', 'whoosh', 'splash', 'choir', 'amb_farm', 'amb_city', 'amb_mall']) if (fs.existsSync(`tools/raw-sfx/${n}.mp3`)) save(n, load(n)); // real takes win
console.log(fs.readdirSync(OUT).length, 'sounds written');
