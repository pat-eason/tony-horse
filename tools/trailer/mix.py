# The mix (run through cut.py: <blender's python> cut.py <work> sound). Music, narration, the game's own sounds at the frame they happened, and a few big hits.
import numpy as np
SR = 48000; N = int((END / 60 + .5) * SR); rng = np.random.default_rng(4); cache = {}
def load(p):
    if p not in cache: cache[p] = np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
    return cache[p]
VO, FX, MU = (lambda n: load(f'{WORK}/vo/{n}.mp3')), (lambda n: load(f'{ROOT}/public/sfx/{n}.mp3')), ROOT + '/public/music/01-superstallion.mp3'
bus = {k: np.zeros((N, 2)) for k in ('music', 'vo', 'epic', 'game', 'hits', 'air')}
def rate(x, r): i = np.arange(0, len(x) - 1, r); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
def put(b, x, t, g=1.0, fi=.003, fo=.01, pan=0, r=1.0):
    x = (rate(x, r) if abs(r - 1) > 1e-3 else x).copy(); a, z = min(len(x), int(fi * SR)), min(len(x), int(fo * SR)); x[:a] *= np.sin(np.linspace(0, np.pi / 2, a))[:, None] if a else 1; x[len(x) - z:] *= np.cos(np.linspace(0, np.pi / 2, z))[:, None] if z else 1
    x[:, 0] *= g * min(1, 1 - pan * .7); x[:, 1] *= g * min(1, 1 + pan * .7); i = int(round(t * SR)); j = max(0, -i); k = min(len(x), N - i); k > j and bus[b].__setitem__(slice(i + j, i + k), bus[b][i + j:i + k] + x[j:k])
cut_ = lambda x, a, b: x[int(a * SR):int(b * SR)]; bar = lambda n: .298 + n * 240 / 176; T = lambda f: f / 60
def bell(f, d, g=.3): t = np.arange(int(d * SR)) / SR; y = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * q) for m, a, q in ((1, 1, 3), (2, .5, 5), (3.01, .3, 8), (4.2, .15, 12))) * g; return np.stack([y, y], 1)
def boom(d=1.6, f0=95, f1=30, g=1): t = np.arange(int(d * SR)) / SR; y = np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 14)) / SR) * np.exp(-t * 3.2) * g; return np.stack([y, y], 1)
def lowpass(x, hz): k = np.exp(-2 * np.pi * hz / SR); y = np.empty_like(x); n = 4096; F = np.fft.rfft(x, axis=0); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F / np.sqrt(1 + (q / hz) ** 4)[:, None], len(x), axis=0)
# ---- act one: the sad cover, opened up so the narrator fits between the sung lines
sad = VO('sad'); put('music', cut_(sad, 0, 9.75), 1.0, 1.0, .02, .6); put('music', cut_(sad, .35, 4.2), 10.05, .95, .5, .6); put('music', cut_(sad, 9.4, 14.25), 13.5, 1.0, .35, .9); put('music', cut_(sad, 1.7, 5.2), 17.7, .62, .7, 1.2); put('music', cut_(sad, 12.95, 17.12), T(T0) - 4.17, 1.1, .5, .012)
w = rng.standard_normal((int(T(T0) * SR), 2)); w = lowpass(w, 420) * (.6 + .4 * np.sin(np.arange(len(w)) / SR * .9))[:, None]; put('air', w, 0, .035, 1.5, .02); put('air', cut_(FX('amb_farm'), 0, 7.5), 2.0, .16, 1.2, 1.2); put('air', cut_(FX('amb_farm'), 1, 7.5), 11.5, .12, 1, 1.2)
put('hits', VO('braam'), 2.15, .42, .05, 1); put('hits', boom(2.4, 60, 26, .55), 9.5); put('hits', boom(2.4, 60, 26, .55), 12.5); put('hits', VO('braam'), 17.0, .28, .3, 1.5, r=.84); put('hits', boom(3, 70, 24, .8), 21.1); put('air', VO('hooves'), 6.2, 2.6, .1, .4); put('hits', cut_(VO('snort'), 0, 2.2), 22.85, 1.3, .02, .4)
put('hits', VO('riser')[-int(3.9 * SR):], T(T0) - 3.9, .62, .8, .004); put('hits', FX('whoosh'), 25.6, .5, .1, .2, r=.45)
# ---- the song. It stops dead whenever the joke needs the room
song = load(MU); b = lambda a, z: cut_(song, bar(a), bar(z)); G = .74
put('music', b(0, 11), T(T0), G, .001, .01); tail = b(88, 94.5); put('music', tail[:-int(.36 * SR)], T(T0) + 11 * 240 / 176, G, .01, .002); st = tail[-int(.36 * SR):]; q = np.cumsum(np.linspace(1, .05, int(.62 * SR))); q = q[q < len(st) - 1]; put('music', np.stack([np.interp(q, np.arange(len(st)), st[:, c]) for c in (0, 1)], 1), T(T0) + 17.5 * 240 / 176 - .36, G, .002, .15)
put('music', b(43, 54.5), T(T2), G, .001, .012); put('music', b(56, 63.5), T(T4), G, .001, .012); put('music', song[int(bar(120) * SR):], T(T6), G, .001, .05)
put('air', FX('amb_school')[:int(3 * SR)], T(T1) + .15, .13, .3, .2); put('air', FX('amb_farm')[:int(2.6 * SR)], T(T5), .1, .1, .3)
# ---- voices
def say(b, n, a, z, t, g, r=1.0): put(b, cut_(VO(n), max(0, a - .02), z + .1), t - .02, g, .01, .08, r=r)
for a, z, t in ((.22, 2.26, 2.75), (2.76, 3.94, 4.95), (4.72, 5.99, 10.0), (6.81, 7.78, 11.4), (8.63, 9.91, 12.75), (10.85, 12.38, 17.45), (12.75, 14.33, 19.25), (15.28, 16.65, 21.55)): say('epic', 'epicB', a, z, t, 1.55)
H = 1.12
for a, z, t in ((0, 3.45, T(T0) + 2 * 240 / 176), (3.76, 4.84, 33.36), (5.08, 6.54, 38.86), (6.81, 9.02, 43.62), (9.29, 11.08, 45.98), (11.33, 12.78, 47.97), (13.12, 14.84, 49.44), (15.17, 17.31, T(T1) + .42), (17.66, 19.33, T(T2) + 1.12), (19.59, 20.95, T(T2) + 2.86), (21.29, 23.36, T(T6) + .75), (23.55, 24.7, T(T6) + 3.14)): say('vo', 'hypeB', a, z, t, H * {13.12: 1.35, 15.17: 1.2, 19.59: 3.0}.get(a, 1))
L = np.concatenate([cut_(VO('legal'), .02, 3.82), cut_(VO('legal'), 5.42, 7.1)]); os.path.exists(WORK + '/fast.wav') and os.remove(WORK + '/fast.wav')
def tempo(x, k): return np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', f'atempo={k}', '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
put('vo', tempo(L, 1.32), T(T6) + 4.75, 1.25, .01, .05); put('vo', tempo(cut_(VO('legal'), 3.82, 5.42), 1.12), T(T5) + .7, 1.35, .01, .05)
# ---- what the game itself sounded like
for e in E:
    p = f"{WORK}/full/{e['clip']}.json"
    if e['cg'] or not e['clip'] or not os.path.exists(p): continue
    ev = json.load(open(p)); grind = {}; f2t = lambda f: T(e['t']) + (f - e['at']) / 60 / e['speed']; last = {}
    for q in ev:
        f = q[0]
        if q[1] == 'loop' and str(q[2]).startswith('grind'): grind.setdefault((q[2], q[3]), []).append((f, q[4], q[5] if len(q) > 5 else 1)); continue
        if q[1] in ('loop', 'stopLoop', 'vo') or not (e['at'] - 1 <= f < e['at'] + e['n'] * e['speed'] - 2): continue
        n, v, r, pan = q[1:5]; at = q[5] if len(q) > 5 else 0
        if last.get(n, -99) > f - 3: continue
        last[n] = f
        if n == 'thud': put('hits', boom(.5, 120, 38, .5), f2t(f)); continue
        if not os.path.exists(f'{ROOT}/public/sfx/{n}.mp3'): continue
        x = FX(n); left = (e['t'] + e['n']) / 60 - f2t(f) + .25; r2 = (r or 1) * (max(.55, e['speed']) if e['speed'] < .9 else 1); x = x[:int(max(.05, left) * SR * r2)]; put('game', x, f2t(f) + at, v * .8 * e['sfx'], .002, .12, pan or 0, r2)
        if n == 'bail': big = .5 * e['sfx'] if not e.get('hit') else .14; e['hit'] = 1; put('hits', boom(.7, 130, 34, big), f2t(f))
    for (k, n), h in grind.items():
        a, z = max(h[0][0], e['at']), min(h[-1][0], e['at'] + e['n'] * e['speed'])
        if z - a > 3 and os.path.exists(f'{ROOT}/public/sfx/{n}.mp3'): x = FX(n); x = np.tile(x, (4, 1))[:int((z - a) / 60 * SR / e['speed'])]; put('game', x, f2t(a), np.mean([q[1] for q in h]) * .75 * e['sfx'], .01, .05)
# ---- hits, stings and one paid jingle
t_ = {e['name']: T(e['t']) for e in E}; put('hits', VO('slamA'), T(T0) - .02, 1.5); put('hits', boom(1.8, 110, 30, 1), T(T0))
for n, g in (('phy', .8), ('make', .8), ('juke', .8), ('ram', 1.1), ('tro', 1.0)): put('hits', VO('slamB'), t_[n] - .02, g)
put('hits', VO('slamB'), t_['board'] + 122 / 60, 1.1); put('hits', VO('slamB'), t_['st1'] + 14 / 60, .9); put('hits', VO('slamB'), t_['split'] + 19 / 60, .8); put('hits', VO('slamA'), t_['juke'] + 85 / 60, .9); put('hits', VO('slamA'), t_['pony'] + 92 / 60, 1.4); put('hits', boom(1.2, 90, 30, .8), t_['pony'] + 92 / 60)
for i in range(1, 8): put('hits', VO('slamB'), t_[f'r{i}'] - .02, 1.0); put('hits', boom(.8, 120, 36, .5), t_[f'r{i}'])
put('game', FX('ooh'), t_['r2'] + .1, .7); put('game', FX('bank3'), t_['r1'] + .1, .5); put('game', FX('snort'), t_['r3'] + .75, .9); put('game', FX('whinny'), t_['r5'] + .55, .7); put('game', FX('pony_squeal'), t_['r6'] + .15, .9); put('hits', VO('slamA'), t_['r6'] + .8, .7); put('game', FX('choir')[:int(1.34 * SR)], t_['r7'], .85, .003, .05)
for i, f in enumerate((783.99, 1046.5, 1318.5, 1567.98)): put('hits', bell(f, 1.3, .24), t_['r4'] + .25 + i * .13)
put('hits', FX('tick'), t_['r8'] + .1, .6); put('hits', VO('snort')[:int(1.6 * SR)], t_['r8'] + 1.35, .55); put('hits', VO('slamA'), t_['rating'], 1.0); put('game', FX('moo'), t_['rating'] + 2.3 - .75, .5)
put('hits', VO('slamA'), t_['end'], 1.4); put('hits', boom(2, 110, 28, 1), t_['end']); put('hits', FX('whoosh'), t_['end'] + .05, .8, r=.8); put('hits', VO('slamB'), t_['end'] + 3.1, 1.2); put('hits', boom(1.6, 100, 30, .9), t_['end'] + 3.1); put('hits', cut_(FX('hoof_hard'), 0, .5), T(T6) + 10.35, .9)
k = FX('grind_metal'); a, z = t_['r1'], t_['r8']; m = int((z - a) * SR); i = np.cumsum(np.linspace(.95, 1.55, m)) % (len(k) - 2); put('game', np.stack([np.interp(i, np.arange(len(k)), k[:, c]) for c in (0, 1)], 1) * np.linspace(.1, .34, m)[:, None], a, 1, .1, .004)  # one long rail under every quote, squealing more each time
# ---- rooms, ducking, glue
def room(x, sec, wet, pre=.02): n = int(sec * SR); ir = rng.standard_normal((n, 2)) * (1 - np.arange(n) / n)[:, None] ** 3.5; ir = lowpass(ir, 3800); ir /= np.sqrt((ir ** 2).sum(0)); M = 1 << int(np.ceil(np.log2(len(x) + n))); y = np.fft.irfft(np.fft.rfft(x, M, axis=0) * np.fft.rfft(ir, M, axis=0), M, axis=0)[:len(x)]; d = int(pre * SR); return x + np.concatenate([np.zeros((d, 2)), y[:-d]]) * wet
bus['epic'] = room(bus['epic'], 2.6, .24); bus['vo'] = room(bus['vo'], .9, .07); v = np.abs(bus['vo'] + bus['epic'] * .8).max(1); n = SR // 100; e_ = v[:len(v) // n * n].reshape(-1, n).max(1); g = np.zeros_like(e_); c = 0
for i, q in enumerate(e_): q = min(1, q / .12); c = q if q > c else c + (q - c) * .045; g[i] = c
g = np.convolve(g, np.ones(7) / 7, 'same'); g = np.interp(np.arange(N), (np.arange(len(g)) + .5) * n, g)[:, None]; music = bus['music'] * (1 - .56 * g); game = bus['game'] * .62 * (1 - .4 * g)
hits = bus['hits'] * .62 * (1 - .25 * g)
quiet = np.where(np.arange(N) < (T(T0) - .02) * SR, .56, 1)[:, None]  # act one sits well under the song, so the song can kick the door in
for nm, a, z in [('epic', 2.75, 4.8), ('epic', 10, 11.2), ('epic', 21.6, 22.9)] + [('vo', q, q + 1) for q in (30.2, 32, 33.5, 39.1, 43.9, 46.2, 48.2, 49.7, 52, 55, 56.7, T(T5) + .8, T(T6) + 1, T(T6) + 3.2, T(T6) + 5, T(T6) + 7)]:
    k = slice(int(a * SR), int(z * SR)); band = lambda x: (lambda F, q: np.sqrt((np.abs(F[(q > 350) & (q < 4000)]) ** 2).sum()))(np.fft.rfft(x[k].mean(1)), np.fft.rfftfreq(k.stop - k.start, 1 / SR)); print(f'{a:.1f}s voice over everything else {20 * np.log10(band(bus[nm]) / (band(music + game + hits + bus["air"]) + 1e-9)):+.1f} dB', end=' · ')
print(); mix = (music + bus['epic'] + bus['vo'] + game + hits + bus['air']) * quiet; mix = mix[:int(END / 60 * SR)]; mix = np.tanh(mix * .8) / .8 * .72
for k, x in dict(bus, music=music, game=game).items(): print(k, 'rms by act', [round(float(20 * np.log10(np.sqrt((x[int(T(a) * SR):int(T(z) * SR)] ** 2).mean()) + 1e-6)), 1) for a, z in ((0, T0), (T0, T1), (T1, T2), (T2, T3), (T4, T5), (T6, END))])
raw = WORK + '/raw.f32'; mix.astype(np.float32).tofile(raw); sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', raw, '-af', 'acompressor=threshold=-14dB:ratio=2:attack=12:release=180:makeup=1.6,alimiter=limit=0.89:attack=3:release=60:level=false,volume=0dB', '-c:a', 'pcm_s24le', WORK + '/mix.wav']); os.remove(raw)
r = sp.run(['ffmpeg', '-hide_banner', '-i', WORK + '/mix.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; print(' '.join(l.strip() for l in r.splitlines()[-14:] if 'I:' in l or 'Peak:' in l or 'LRA:' in l))
