"""Photo -> tiling game material.  blender -b -P tools/tex.py -- <dir of name.png> [name ...]
Finds the crop that repeats best, evens out the lighting, and writes public/tex/env/<name>.jpg (colour)
and <name>_n.jpg (red, green: bump direction; blue: roughness). Leaf cut-outs (leaf_*.png) become trimmed WebP-free PNGs."""
import bpy, numpy as np, sys, os, subprocess, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); OUT = ROOT + '/public/tex/env/'; os.makedirs(OUT, exist_ok=True); SZ = 1024
# name: bump strength, roughness at mid grey, how much brightness changes roughness (+ = bright is rougher), height sign, average colour to steer toward, how far
P = dict(concrete=(1.0, .82, .2, 1, 'a8a49b', .6), slab=(1.0, .82, .2, 1, 'b3ada2', .6), asphalt=(1.5, .88, .15, 1, '505053', .7), brick=(1.6, .85, .1, -.35, '8d4a37', .5), tanbrick=(1.5, .85, .1, .5, 'b8926a', .5), plaster=(.8, .85, .1, 1, 'd8cfbd', .6), stone=(2.2, .9, .1, 1, '94897a', .5), cobble=(2.4, .78, .3, 1, '7d7871', .5),
  marble=(.0, .24, .1, 1, 'd3cec4', .5), malltile=(.7, .3, .3, 1, 'c9b79c', .5), ply=(.6, .55, .3, 1, 'c39a63', .6), planks=(1.5, .72, .4, 1, '8a6a48', .5), greywood=(1.7, .85, .2, 1, '857b6d', .5), barnred=(1.4, .72, .2, 1, '8f2c22', .4), whitewood=(1.2, .66, .1, 1, 'ddd8cb', .5), parquet=(.4, .32, .4, 1, 'a8753f', .5), hay=(2.2, .95, .1, 1, 'c9a54a', .5),
  grass=(1.8, .95, .1, 1, '6a7b3c', .5), dirt=(1.3, .95, .1, 1, '9a7a58', .6), soil=(2.2, .95, .1, 1, '6b4a30', .5), gravel=(2.4, .9, .1, 1, 'a59b8b', .5), bark=(2.6, .95, .1, 1, '6a5340', .5), snow=(1.0, .75, -.2, 1, 'cfd8e2', .6), packsnow=(1.6, .7, -.2, 1, 'c6d2de', .6), rock=(2.4, .9, .1, 1, '7b7570', .5), sand=(1.6, .95, .1, 1, 'dcc390', .5), boardwalk=(1.6, .82, .2, 1, 'a18c70', .5),
  aptbrick=(1.3, .85, .1, 1, '7d4a3a', .35), apttan=(1.2, .85, .1, 1, 'a98f6c', .35), aptgrey=(1.2, .85, .1, 1, '8a8b8a', .35), office=(.6, .3, .5, 1, '5d6c78', .3), schoolwin=(1.1, .8, .1, 1, '8d5f4c', .35), factwin=(1.5, .8, .1, 1, '66473a', .35),
  terrazzo=(.0, .22, .1, 1, 'cfc4b2', .5), lino=(.3, .26, .4, 1, 'cfc7b2', .5), granite=(.1, .38, .1, 1, '6d6a6c', .5), logs=(2.2, .75, .2, 1, '7d5433', .5), ice=(.5, .14, .6, 1, 'b4cfdd', .5), foodtile=(.8, .4, .2, 1, 'a8664c', .5), ceiltile=(1.0, .9, .1, 1, 'dcd8cc', .5), siding=(1.3, .62, .1, 1, 'cfd8dc', .5),
  track=(1.8, .95, .1, 1, '8d6544', .5), hedge=(2.4, .75, .3, 1, '3a5f2a', .4), oilfloor=(.8, .55, 1.0, 1, '77726a', .5), rustplate=(1.6, .6, .6, 1, '6e4a38', .4), rusttin=(2.2, .55, .2, 1, '8c7560', .4), block=(1.2, .5, .1, 1, 'ddd6c2', .6), shingle=(1.8, .95, .1, 1, '5d5a5c', .6))
GLASS = dict(aptbrick=(.3, .7, .4), apttan=(.34, .8, .43), aptgrey=(.36, .62, .13), office=(.4, .62, .1), schoolwin=(.3, 2, 2), factwin=(.3, 2, 2))
def load(p):
    im = bpy.data.images.load(p); w, h = im.size; a = np.empty(w * h * 4, 'f'); im.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1].copy()
def save(a, p, q='yuv444p', qs='3'):
    a = np.clip(a * 255 + .5, 0, 255).astype(np.uint8); h, w, c = a.shape
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24' if c == 3 else 'rgba', '-s', f'{w}x{h}', '-i', '-', *(['-pix_fmt', q.replace('yuv', 'yuvj'), '-q:v', qs] if c == 3 else ['-pix_fmt', 'rgba']), p], input=a.tobytes(), check=True)
def blur(a, s):
    f = lambda n: np.exp(-2 * (np.pi * s * np.fft.fftfreq(n)) ** 2); k = f(a.shape[0])[:, None] * f(a.shape[1])[None]; A = a if a.ndim == 3 else a[..., None]
    o = np.stack([np.fft.ifft2(np.fft.fft2(A[..., i]) * k).real for i in range(A.shape[2])], 2); return o if a.ndim == 3 else o[..., 0]
def resize(a, h, w):
    y = (np.arange(h) + .5) * a.shape[0] / h - .5; x = (np.arange(w) + .5) * a.shape[1] / w - .5; j = np.floor(y).astype(int); i = np.floor(x).astype(int); v = (y - j)[:, None, None]; u = (x - i)[None, :, None]; H, W = a.shape[:2]
    return (a[j % H][:, i % W] * (1 - u) + a[j % H][:, (i + 1) % W] * u) * (1 - v) + (a[(j + 1) % H][:, i % W] * (1 - u) + a[(j + 1) % H][:, (i + 1) % W] * u) * v
def seam(a, w=56):
    """along axis 1: choose where to cut so both ends match, then blend the overlap"""
    N = a.shape[1]; g = a.mean(2); best = (9e9, 0, N - w)
    for s in range(0, 100, 4):
        A = g[:, s:s + w]; A = A - A.mean()
        for p in range(int(N * .72), N - w - s, 2):
            B = g[:, s + p:s + p + w]; e = ((A - (B - B.mean())) ** 2).mean() / (A.var() + B.var() + 1e-6) + .25 * (1 - p / N)
            if e < best[0]: best = (e, s, p)
    e, s, p = best; t = np.linspace(0, 1, w)[None, :, None]; t = t * t * (3 - 2 * t); o = a[:, s:s + p].copy(); m = a.mean((0, 1)); k = np.sqrt(t * t + (1 - t) ** 2); X = a[:, s + p:s + p + w] - m; Y = o[:, :w] - m; amt = min(1, max(0, e)); o[:, :w] = m + (X * (1 - t) + Y * t) / (1 + (k - 1) * amt); return o, e
def material(n, src):
    bump, rough, rk, sign, col, pull = P[n]; a = load(src)[..., :3]; a, e1 = seam(a); a, e2 = seam(a.transpose(1, 0, 2)); a = a.transpose(1, 0, 2); a = resize(a, SZ, SZ)
    low = blur(a, SZ / 5); fk = .3 if n in ('aptbrick', 'apttan', 'aptgrey', 'office', 'schoolwin', 'factwin') else .85; a = a * (1 - fk + fk * a.mean((0, 1)) / np.maximum(low, .02)) # flatten uneven light
    want = np.array([int(col[i:i + 2], 16) / 255 for i in (0, 2, 4)]); m = a.mean((0, 1)); a = np.clip(a * (1 + (want / m - 1) * pull), 0, 1); L = a @ np.array([.3, .6, .1])
    d = [L - blur(L, 1.2), blur(L, 1.2) - blur(L, 4), blur(L, 4) - blur(L, 14), blur(L, 14) - blur(L, 40)]; sd = max(.012, np.sqrt(sum(x.var() for x in d))); h = (d[0] * .35 + d[1] * 1.0 + d[2] * 1.6 + d[3] * 1.5) / sd * sign
    if n == 'brick': h = blur((a[..., 0] - a[..., 2]) - .12, 1.2) / .06 + d[1] / sd * .5  # red clay stands proud of grey mortar
    h = np.clip(h, -3, 3); gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * bump * .55; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * bump * .55; z = 1 / np.sqrt(gx * gx + gy * gy + 1); r = np.clip(rough + rk * (L - L.mean()) * 1.2 - .10 * np.clip(blur(h, 2), -1, 1) * .5, .06, 1)
    if n in GLASS: # window glass reflects; lit rooms are marked by zero roughness, which the game turns into glow
        dk, wr, wd = GLASS[n]; wb = blur(L, 5); r = np.where((wb < dk) & (a[..., 0] - a[..., 2] < .12), .14, r); lit = blur(((a[..., 0] > wr) & (a[..., 0] - a[..., 2] > wd)).astype(float), 1.5) > .5; r[lit] = 0; print('  lit', round(float(lit.mean()), 4), 'glass', round(float((r == .14).mean()), 3))
    save(a, OUT + n + '.jpg', 'yuv420p'); save(np.dstack((-gx * z * .5 + .5, gy * z * .5 + .5, r)), OUT + n + '_n.jpg'); print(f'TEX {n} seam {e1:.2f} {e2:.2f} mean', '#%02x%02x%02x' % tuple(int(v * 255) for v in a.mean((0, 1))), flush=True)
def leaf(n, src):
    a = load(src); k = a[..., 3]; ys, xs = np.where(k > .1); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; a = a[y0:y1, x0:x1]
    # carry leaf colour outwards under the transparent edge so distant copies do not turn pale
    w = a[..., 3:]; c = a[..., :3] * w; s = 1
    o = a[..., :3].copy(); filled = w[..., 0] > .6
    for s in (2, 5, 12, 30, 80):
        F = filled[..., None].astype(float); bw = blur(F, s); bc = blur(o * filled[..., None], s); g = ~filled & (bw[..., 0] > .02); o[g] = (bc / np.maximum(bw, 1e-4))[g]; filled |= g
    o[~filled] = o[a[..., 3] > .6].mean(0)
    q = 768 if n in ('oak', 'fall', 'pine', 'snowpine', 'corn') else 512; r = resize(np.dstack((np.clip(o, 0, 1), a[..., 3])), q, q if n != 'palm' else q // 2); save(r, OUT + f'leaf_{n}.png'); print('LEAF', n, a.shape, 'cover', round(float((r[..., 3] > .4).mean()), 2), flush=True)
D, *names = sys.argv[sys.argv.index('--') + 1:]
for f in sorted(os.listdir(D)):
    n = f[:-4]
    if f.endswith('.png') and (not names or n in names): (leaf(n[5:], D + '/' + f) if n.startswith('leaf_') else material(n, D + '/' + f) if n in P else None)
