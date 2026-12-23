"""Farm and general yard props. References: Commons photos of pine crates, bourbon barrels, small square and round bales, village scarecrows, galvanised bins."""
from lib import *
ASSETS = {}
def asset(f): ASSETS[f.__name__] = f; return f
@asset
def crate():
    a = Asset('crate', 512, ao=.25); W = ['wood:a8804e', 'wood:96703f', 'wood:b58d5a']
    a.box(0, .02, 0, .93, .94, .93, 'wood:6f5230', 0)
    for ry in range(4):
        with a.at(ry=ry * pi / 2):
            for i in range(5): a.box((i - 2) * .188, .03, .475, .176, .93, .03, W[(i + ry) % 3], .006)
            for y in (.03, .87): a.box(0, y, .5, 1.0, .11, .03, W[y > .5], .007)
            for x in (-.445, .445): a.box(x, .14, .5, .11, .73, .03, W[1], .007)
            a.box(0, .445, .5, .95, .1, .024, W[2], .006, (0, 0, .74 if ry % 2 else -.74))
            for x in (-.445, .445):
                for y in (.06, .11, .9, .95): a.cyl((x, y, .514), (x, y, .518), .009, 'steel:55524e', 6)
    for i in range(5): a.box((i - 2) * .188, .955, 0, .176, .03, .95, W[(i + 1) % 3], .006)
    for z in (-.44, .44): a.box(0, .98, z, 1, .022, .1, W[0], .006)
    a.text('OATS', .0, .92, .5166, .1, 'flat:3a2a1c', font='ops', w=.4); a.text('FRAGILE', 0, .92, -.5166, .1, 'flat:8f2a1c', (0, pi, 0), 'ops', w=.5); a.text('THIS WAY UP', .5166, .085, 0, .08, 'flat:3a2a1c', (0, pi / 2, 0), 'ops'); return a
@asset
def barrelwood():
    a = Asset('barrelwood', 512, ao=.25); n = 18; P = [(.265, 0), (.305, .16), (.334, .34), (.342, .45), (.334, .56), (.305, .74), (.265, .9)]
    for i in range(n):
        t0, t1 = (i + .035) / n * tau, (i + .965) / n * tau; m = ['wood:8a6236', 'wood:7b5530', 'wood:966d3e'][i % 3]
        a.loft([[(cos(t) * (r - q), y, sin(t) * (r - q)) for t, q in ((t0, .006), ((t0 * 3 + t1) / 4, 0), ((t0 + t1 * 3) / 4, 0), (t1, .006), (t1, .03), (t0, .03))] for r, y in P], m)
    for y, r in ((.055, .284), (.15, .304), (.3, .331), (.57, .334), (.72, .312), (.83, .287)): a.lathe(0, y, 0, [(r - .012, 0), (r + .004, 0), (r + .005, .042), (r - .012, .042)], 'steel:4d4c4c', 24)
    a.lathe(0, .84, 0, [(.25, 0), (.25, .02)], 'wood:7b5530', 24); [a.box((i - 2.5) * .083, .855, 0, .078, .012, 2 * math.sqrt(.25 ** 2 - ((i - 2.5) * .083) ** 2) * .97, ['wood:8a6236', 'wood:7b5530'][i % 2], .003) for i in range(6)]; a.lathe(0, 0, 0, [(.25, .03), (.25, .04)], 'wood:5b4024', 18)
    a.cyl((0, .45, .335), (0, .45, .36), .028, 'wood:c9a878', 10); a.text('OLD FORELOCK', 0, .872, .0, .07, 'flat:2a1c12', (-pi / 2, 0, 0), 'ops', w=.44); return a
@asset
def barrel():
    a = Asset('barrel', 512, ao=.25); r = .3; pr = [(r - .012, 0), (r + .006, .006), (r + .006, .02), (r, .03)]
    for y in (.29, .59): pr += [(r, y - .03), (r + .014, y - .012), (r + .014, y + .012), (r, y + .03)]
    pr += [(r, .86), (r + .006, .87), (r + .006, .888), (r - .01, .892), (r - .014, .872)]; a.lathe(0, 0, 0, pr, 'body:f2efe8', 24); a.cyl((.17, .872, .05), (.17, .892, .05), .036, 'steel:8a8c8e', 12); a.cyl((-.16, .872, -.1), (-.16, .886, -.1), .02, 'steel:8a8c8e', 10); a.box(.17, .892, .05, .05, .012, .012, 'steel:6a6c6e', .002); return a
@asset
def haybale():
    a = Asset('haybale', 512, ao=.12, grime=.5); R = a.r; nx, ny, nz = 12, 5, 6; w, h, d = 1.06, .44, .52
    def f(u, v, k): # lumpy flakes with twine pulled in
        x, y, z = u * w / 2, v * h / 2, k * d / 2; q = .5 + .5 * sin(x * 34); p = .012 * q + .02 * (R() - .5); tw = min(abs(x - .24), abs(x + .24)); pn = -.022 * math.exp(-(tw / .05) ** 2); return (x * (1 + p * .4), h / 2 + y + v * (p + pn), z + k * (p + pn))
    P = {}; g = lambda i, j, k: P[(i, j, k)] if (i, j, k) in P else P.setdefault((i, j, k), f(i / nx * 2 - 1, j / ny * 2 - 1, k / nz * 2 - 1)); F = lambda q: a.add([p for r in q for p in r], [[i * len(q[0]) + j, i * len(q[0]) + j + 1, (i + 1) * len(q[0]) + j + 1, (i + 1) * len(q[0]) + j] for i in range(len(q) - 1) for j in range(len(q[0]) - 1)], 'straw:c9a552:b18b3c')
    F([[g(i, j, nz) for i in range(nx + 1)] for j in range(ny + 1)]); F([[g(nx - i, j, 0) for i in range(nx + 1)] for j in range(ny + 1)]); F([[g(i, ny, nz - k) for i in range(nx + 1)] for k in range(nz + 1)]); F([[g(i, 0, k) for i in range(nx + 1)] for k in range(nz + 1)]); F([[g(nx, j, nz - k) for k in range(nz + 1)] for j in range(ny + 1)]); F([[g(0, j, k) for k in range(nz + 1)] for j in range(ny + 1)])
    for x in (-.24, .24): a.tube([(x, y, z) for y, z in ((-.0, -.25), (.03, -.262), (.41, -.262), (.443, -.24), (.446, .24), (.41, .262), (.03, .262), (0, .25))], .007, 'cloth:c4512e', 5, closed=True)
    for i in range(46):
        s = R(); x = (R() - .5); c = ['straw:e4cb80', 'straw:b8923f'][i % 2]; L = .06 + R() * .1; k = 1 if R() < .5 else -1
        if s < .4: p, q = (x, .44, (R() - .5) * .48), V(((R() - .5), .25, (R() - .5)))
        elif s < .8: p, q = (x, .05 + R() * .36, k * .262), V(((R() - .5), (R() - .7) * .6, k * .3))
        else: p, q = (k * .53, .05 + R() * .36, (R() - .5) * .48), V((k * .4, (R() - .6), R() - .5))
        q.normalize(); a.cyl(p, tuple(V(p) + q * L), .0035, c, 3, cap=False)
    return a
@asset
def baleround():
    a = Asset('baleround', 1024, ao=.2, grime=.5); R = a.r; n, m = 40, 9; r = .74; w = 1.2; bump = [[r + .012 * sin(i * 5.1) + (R() - .5) * .022 - (.02 if j in (0, m) else 0) for i in range(n)] for j in range(m + 1)]
    a.loft([[((j / m - .5) * w, .74 + cos(i / n * tau) * bump[j][i], sin(i / n * tau) * bump[j][i]) for i in range(n)] for j in range(m + 1)], 'straw:c4a04e:a9853a', cap=False)
    for s in (-1, 1): # wound ends: a real spiral
        kk = 9; ring = lambda k, i: r * (1 - (k + i / n) / kk) if k else bump[0 if s < 0 else m][i]; a.loft([[(s * (w / 2 + (.018 if k % 2 else -.012) + (R() - .5) * .01), .74 + cos(i / n * tau) * max(.01, ring(k, i)), sin(i / n * tau) * max(.01, ring(k, i))) for i in range(n)] for k in range(kk)], 'straw:b8933f:cfae5e', cap=True)
        a.tube([(s * (w / 2 + .014), .74 + cos(t) * (r * (1 - t / 52)), sin(t) * (r * (1 - t / 52))) for t in [i * .3 for i in range(1, 165)]], .006, 'straw:7d6128', 3, cap=False)
    for x in [(i - 4) * .125 for i in range(9)]: a.torus(x, .74, 0, r + .012, .0035, 'cloth:e6e2d2', 'x', 30, 3)
    for i in range(60): t = R() * tau; p = V(((R() - .5) * 1.1, .74 + cos(t) * r, sin(t) * r)); d = V(((R() - .5) * 1.2, cos(t) * .5 - sin(t) * .7, sin(t) * .5 + cos(t) * .7)).normalized(); a.cyl(p, p + d * (.06 + R() * .1), .004, ['straw:e4cb80', 'straw:a9853a'][i % 2], 3, cap=False)
    return a
@asset
def scarecrow():
    a = Asset('scarecrow', 1024, ao=.25); R = a.r; a.cyl((0, 0, -.06), (.01, 2.0, -.06), .035, 'oldwood:7a6248', 8, .03); a.cyl((-.86, 1.45, -.06), (.86, 1.5, -.06), .026, 'oldwood:7a6248', 8, .022)
    def ring(x, y, z, rx, rz, n=16, wob=.0, ph=0): return [(x + cos(i / n * tau) * rx * (1 + wob * sin(i * 2.6 + ph)), y + .012 * sin(i * 1.9 + ph), z + sin(i / n * tau) * rz * (1 + wob * cos(i * 3.3 + ph))) for i in range(n)]
    sh = 'cloth:a2402f:7c2c22'; a.loft([ring(0, .82, 0, .30, .19, wob=.09), ring(0, .92, 0, .27, .17, wob=.07, ph=1), ring(.01, 1.05, 0, .245, .15, wob=.05, ph=2), ring(0, 1.25, 0, .255, .155, wob=.03, ph=3), ring(0, 1.42, 0, .27, .14, ph=4), ring(0, 1.5, 0, .2, .11), ring(0, 1.56, 0, .09, .08)], sh)
    for s in (-1, 1):
        a.loft([[(s * x, y + cos(i / 10 * tau) * r * k + .01 * sin(i * 2 + x * 20), sin(i / 10 * tau) * r) for i in range(10)] for x, y, r, k in ((.18, 1.43, .1, 1.1), (.32, 1.42, .1, 1.15), (.5, 1.42, .095, 1.3), (.66, 1.42, .1, 1.35), (.76, 1.43, .115, 1.4))], sh)
        for i in range(14): t = R() * tau; a.cyl((s * .74, 1.44 + cos(t) * .05, sin(t) * .05), (s * (.9 + R() * .12), 1.4 + cos(t) * .12 - R() * .08, sin(t) * .13), .005, 'straw:d9bb68', 3, cap=False)
        a.loft([ring(s * .11, .86, 0, .13, .14, 10, .04), ring(s * .115, .7, .005, .115, .12, 10, .06, 1), ring(s * .13, .5, .01, .11, .115, 10, .07, 2), ring(s * .14, .34, 0, .125, .12, 10, .08, 3)], 'cloth:3f5878:2f4460')
        for i in range(12): t = R() * tau; a.cyl((s * .14 + cos(t) * .06, .38, sin(t) * .06), (s * .14 + cos(t) * .11, .2 + R() * .08, sin(t) * .11), .005, 'straw:d9bb68', 3, cap=False)
        a.box(s * .12, 1.0, .165, .11, .12, .01, ['cloth:d7b45a', 'cloth:5f7f4a'][s > 0], .003, (0, 0, .15 * s)); a.ext([(-.05, -.15), (.05, -.15), (.035, .2), (-.03, .2)], .012, 'cloth:34506f', s * .15, 1.3, .15, (.05, 0, -s * .1))
    a.box(.13, .62, .12, .09, .1, .008, 'cloth:b9563e', .002, (0, 0, .2)); a.tube([(cos(t) * .24, .99 + .01 * sin(t * 3), sin(t) * .15) for t in [i / 16 * tau for i in range(16)]], .014, 'straw:b79a5c', 6, closed=True); a.cyl((.05, .98, .16), (.09, .84, .19), .012, 'straw:b79a5c', 5)
    a.meta([(0, 1.77, .0, .155, .185, .15), (0, 1.64, .0, .09, .08, .085)], 'cloth:c9ad78:b0925c', .035, 420); a.torus(0, 1.6, 0, .078, .013, 'straw:a88a4e', 'y', 14, 5)
    for x, r in ((-.06, .026), (.062, .021)):
        a.cyl((x, 1.8, .135), (x, 1.8, .162), r, 'plastic:1b1a1c', 10); [a.cyl((x + dx, 1.8 + dy, .162), (x + dx, 1.8 + dy, .165), .004, 'flat:d8d0bc', 5) for dx, dy in ((.007, .007), (-.007, -.007), (.007, -.007), (-.007, .007))]
    a.tube([(-.08, 1.715, .134), (-.04, 1.69, .153), (0, 1.683, .157), (.045, 1.692, .152), (.085, 1.72, .133)], .005, 'cloth:2b211a', 4); [a.cyl((-.07 + i * .0235, 1.68 + abs(i - 3) * .005, .154), (-.068 + i * .0235, 1.712 + abs(i - 3) * .006, .155), .0035, 'cloth:2b211a', 4) for i in range(7)]; a.ext([(0, .03), (-.022, -.02), (.022, -.02)], .012, 'cloth:b5532e', 0, 1.755, .158)
    H = lambda r, y, w=0: [(cos(i / 22 * tau) * r * (1 + .03 * sin(i * 2.3)), y + w * sin(i * .9 + .6), sin(i / 22 * tau) * r * (1 + .03 * cos(i * 1.7))) for i in range(22)]
    with a.at(0, 1.88, 0, rz=.09, rx=-.08): a.loft([H(.34, -.01, .022), H(.3, .012, .012), H(.17, .022), H(.155, .03), H(.14, .13), H(.11, .175), H(.03, .185)], 'straw:c79f52:a88340', False); a.loft([H(.335, -.018, .022), H(.16, .01), H(.02, .015)], 'straw:9a7838', False); a.lathe(0, .03, 0, [(.158, 0), (.154, .035)], 'cloth:7a2a22', 22, cap=False)
    for i in range(24):
        t = R() * tau
        if sin(t) < .4: a.cyl((cos(t) * .12, 1.86, sin(t) * .12 - .01), (cos(t) * .19, 1.72 - R() * .08, sin(t) * .17 - .03), .0045, 'straw:d9bb68', 3, cap=False)
    return a
@asset
def binfarm():
    a = Asset('binfarm', 512, ao=.2); n = 40; rows = []
    for r, y in ((.225, .02), (.235, .06), (.236, .061), (.27, .66), (.272, .7)): rows.append([(cos(i / n * tau) * (r + (.007 * (i % 2) if .06 < y < .67 else .004)), y, sin(i / n * tau) * (r + (.007 * (i % 2) if .06 < y < .67 else .004))) for i in range(n)])
    a.loft(rows, 'galv:a4abaf'); a.torus(0, .7, 0, .276, .01, 'galv:b0b6b9', 'y', 24, 6); a.torus(0, .03, 0, .232, .009, 'galv:8f969a', 'y', 24, 6)
    with a.at(.02, .705, 0, rz=.05): a.lathe(0, 0, 0, [(.292, -.015), (.296, 0), (.285, .012), (.2, .05), (.19, .062), (.08, .085), (.0, .09)], 'galv:adb3b7', 24, cap=False); a.tube([(-.07, .085, 0), (-.06, .13, 0), (.06, .13, 0), (.07, .085, 0)], .009, 'galv:8f969a', 6)
    for s in (-1, 1): a.box(s * .272, .5, 0, .02, .05, .12, 'galv:8f969a', .004); a.tube([(s * .28, .52, -.06), (s * .315, .5, -.06), (s * .325, .49, 0), (s * .315, .5, .06), (s * .28, .52, .06)], .008, 'galv:7f868a', 6)
    return a
@asset
def bincity():
    a = Asset('bincity', 512, ao=.25); n = 26; c = 'paint:1f5238'; a.lathe(0, .05, 0, [(.235, 0), (.3, .78)], 'plastic:15161a', 18)
    for i in range(n): t = i / n * tau; a.tube([(cos(t) * r, y, sin(t) * r) for r, y in ((.262, .05), (.29, .4), (.305, .72), (.355, .88))], .011, c, 4)
    for y, r in ((.05, .266), (.42, .3), (.72, .316)): a.torus(0, y, 0, r, .013, c, 'y', 26, 6)
    a.torus(0, .885, 0, .358, .018, c, 'y', 26, 7); a.lathe(0, 0, 0, [(.2, 0), (.24, .03), (.2, .05)], c, 18); a.meta([(0, .78, 0, .24, .09, .24), (.1, .85, .05, .12, .08, .1), (-.1, .84, -.08, .12, .07, .13)], 'plastic:26262b:3b3b42', .05, 260)
    for i, (x, z, m) in enumerate(((.07, .12, 'paper:e8e2d2'), (-.14, .06, 'paper:b7452f'), (.02, -.14, 'paper:d9c25a'), (.17, -.04, 'paper:5a86a8'))): a.lathe(x, .85, z, [(.028, 0), (.04, .1)], m, 10); a.lathe(x, .95, z, [(.044, 0), (.044, .012)], 'plastic:f1eee6', 10)
    return a
@asset
def cone():
    a = Asset('cone', 256, ao=.12); a.box(0, 0, 0, .38, .035, .38, 'rubber:26262a', .012); o = 'plastic:f2551a:d94712'; w = 'plastic:ece8dd'
    for pr, m in (([(.158, 0), (.15, .012), (.132, .02), (.107, .2)], o), ([(.107, .2), (.0835, .36)], w), ([(.0835, .36), (.077, .405)], o), ([(.077, .405), (.063, .5)], w), ([(.063, .5), (.035, .66), (.032, .675), (.022, .675), (.024, .6)], o)): a.lathe(0, .034, 0, pr, m, 24, cap=False)
    a.text('CITY OF COLTS', 0, .13, .1405, .036, 'flat:1b1a1c', (-.13, 0, 0), 'ops'); return a
@asset
def pumpkin():
    a = Asset('pumpkin', 256, ao=.12, grime=.5); n = 36; rows = []
    for j in range(9):
        t = j / 8 * pi; rows.append([(cos(i / n * tau) * sin(t) * (.23 - .028 * (1 - abs(sin(i / n * tau * 4.5))) ** 2), .19 - cos(t) * (.17 - .05 * (abs(cos(t)) ** 6)), sin(i / n * tau) * sin(t) * (.23 - .028 * (1 - abs(sin(i / n * tau * 4.5))) ** 2)) for i in range(n)])
    a.loft(rows, 'food:dd6f18:c4570f', False); a.tube([(0, .29, 0), (.0, .345, 0), (.02, .385, .01), (.05, .4, .02)], [.04, .022, .018, .02], 'leaf:6c7434', 7); a.ext([(0, 0), (.09, .05), (.15, .02), (.12, -.05), (.05, -.06)], .006, 'leaf:55702c', .02, .335, .03, (-1.2, .5, 0)); a.tube([(.03, .34, 0), (.1, .35, .06), (.13, .33, .12), (.1, .32, .15), (.12, .34, .17)], .005, 'leaf:7d8a40', 4); return a
@asset
def trough():
    a = Asset('trough', 512, ao=.25); P = [(-.36, .52), (-.27, .12), (.27, .12), (.36, .52)]; m = 'galv:98a0a4'
    for s in (-1, 1): a.ext([(-.36, .56), (-.26, .1), (.26, .1), (.36, .56)], .025, m, s * 1.1, 0, 0, plane='zy')
    for (z0, y0), (z1, y1) in ((P[0], P[1]), (P[1], P[2]), (P[2], P[3])): L = math.hypot(z1 - z0, y1 - y0); a.box(0, (y0 + y1) / 2 - .012, (z0 + z1) / 2, 2.2, .024, L + .02, m, .004, (-math.atan2(y1 - y0, z1 - z0), 0, 0))
    for z in (-.37, .37): a.cyl((-1.12, .56, z), (1.12, .56, z), .022, m, 8)
    for x in (-.8, .8): a.ext([(-.34, 0), (-.27, 0), (-.2, .1), (.2, .1), (.27, 0), (.34, 0), (.28, .16), (-.28, .16)], .07, 'oldwood:7a6248', x, 0, 0, plane='zy')
    a.box(0, .44, 0, 2.16, .01, .64, 'glass:5f7f86', 0); return a
@asset
def windpump():
    a = Asset('windpump', 1024, ao=.4, samples=20); H = 11; g = 'galv:9aa2a6'; f = lambda y: 1.4 - 1.22 * y / H
    for sx in (-1, 1):
        for sz in (-1, 1): a.cyl((sx * 1.4, 0, sz * 1.4), (sx * .18, H, sz * .18), .05, g, 6, .04); a.box(sx * 1.4, 0, sz * 1.4, .4, .22, .4, 'conc:a09a8e', .03)
    ys = [0, 2.1, 4, 5.8, 7.4, 8.8, 10]
    for k in range(6):
        y0, y1 = ys[k], ys[k + 1]
        for i in range(4):
            with a.at(ry=i * pi / 2): w0, w1 = f(y0), f(y1); a.cyl((-w1, y1, w1), (w1, y1, w1), .026, g, 5); a.cyl((-w0, y0, w0), (w1, y1, w1), .014, g, 4, cap=False); a.cyl((w0, y0, w0), (-w1, y1, w1), .014, g, 4, cap=False)
    for i in range(26): y = .5 + i * .38; w = f(y); a.cyl((w - .02, y, w - .3), (w - .02, y, w), .012, g, 4)
    a.cyl((0, .1, 0), (0, H, 0), .022, 'steel:6a6c6c', 6); a.cyl((0, 0, 0), (0, .7, 0), .09, 'paint:7c2d22', 10); a.tube([(0, .55, 0), (.4, .55, 0), (.55, .4, 0)], .04, 'steel:6a6c6c', 8); a.lathe(0, H - .5, 0, [(.85, 0), (.85, .06)], 'oldwood:7a6248', 12); a.torus(0, H + .1, 0, .82, .018, g, 'y', 16, 5); [a.cyl((cos(t) * .82, H - .45, sin(t) * .82), (cos(t) * .82, H + .1, sin(t) * .82), .014, g, 4) for t in [i / 8 * tau for i in range(8)]]
    with a.node('head', 0, H + .35, 0):
        a.box(0, H + .12, 0, .34, .42, .7, 'paint:6d3f2c', .05); a.cyl((0, H + .35, .3), (0, H + .35, .5), .06, 'steel:6a6c6c', 8); a.cyl((0, H + .35, -.3), (0, H + .35, -1.5), .025, g, 6); a.ext([(-1.1, -.12), (-1.3, -.3), (-2.35, -.55), (-2.35, .55), (-1.3, .3), (-1.1, .12)], .02, 'paint:b32a1e', 0, H + .35, 0, plane='zy'); [a.text('MANESTAY', s * .014, H + .35, -1.82, .26, 'flat:f1ead8', (0, s * pi / 2, 0), 'anton', w=.95) for s in (-1, 1)]
    with a.node('hub', 0, H + .35, .55):
        a.cyl((0, H + .35, .5), (0, H + .35, .72), .1, 'paint:6d3f2c', 10)
        for q in (.55, 1.28): a.torus(0, H + .35, .56, q, .014, g, 'z', 30, 4)
        for i in range(18):
            with a.at(0, H + .35, .56, rz=i / 18 * tau): a.sheet([[(x * (.2 + r) * .16, r, .05 * x + .06 * x * x) for x in (-1, -.3, .4, 1)] for r in (.45, .95, 1.45)], 'paint:b32a1e' if i % 6 == 0 else 'galv:b4babd')
        for i in range(6): t = i / 6 * tau; a.cyl((0, H + .35, .62), (cos(t) * 1.3, H + .35 + sin(t) * 1.3, .58), .012, g, 4)
    return a
@asset
def dinnerbell():
    a = Asset('dinnerbell', 512, ao=.15); a.box(0, 0, 0, .13, 2.62, .13, 'oldwood:7a5c3c', .012); a.box(.28, 2.5, 0, .82, .1, .1, 'oldwood:7a5c3c', .012); a.box(.2, 2.24, 0, .4, .06, .06, 'oldwood:6b4f35', .008, (0, 0, .78)); a.box(0, 0, 0, .36, .12, .36, 'conc:9a948a', .03)
    for s in (-1, 1): a.box(.42 + s * .17, 2.36, 0, .02, .16, .05, 'steel:2f2f33', .004)
    a.cyl((.24, 2.4, 0), (.6, 2.4, 0), .014, 'steel:2f2f33', 8)
    with a.node('bell', .42, 2.4, 0): a.lathe(.42, 1.98, 0, [(.255, -.01), (.262, .01), (.235, .045), (.19, .12), (.165, .22), (.15, .3), (.11, .35), (.04, .37), (.04, .43)], 'metal:c08d3a:9c6c28', 24); a.cyl((.42, 2.0, 0), (.42, 1.96, 0), .012, 'steel:2f2f33', 6); a.ball(.42, 1.95, 0, .042, 'steel:2f2f33', 10, 6); a.cyl((.42, 1.94, 0), (.42, 1.45, 0), .008, 'cloth:c9b48c', 5); a.ball(.42, 1.44, 0, .02, 'cloth:c9b48c', 6, 5)
    return a
@asset
def mailboxfarm():
    a = Asset('mailboxfarm', 512, ao=.15); a.box(0, 0, 0, .1, 1.1, .1, 'oldwood:7a5c3c', .01); a.box(0, 1.0, .08, .09, .08, .56, 'oldwood:7a5c3c', .008); a.box(0, .78, .14, .06, .05, .34, 'oldwood:6b4f35', .006, (.8, 0, 0)); g = 'galv:b3b8bb'; pr = lambda k=0: [(-.1 - k, 0), (.1 + k, 0), (.1 + k, .12)] + [((.1 + k) * cos(t), .12 + (.1 + k) * sin(t)) for t in [i / 8 * pi for i in range(1, 8)]] + [(-.1 - k, .12)]
    a.box(0, 1.08, .08, .19, .015, .5, 'oldwood:6b4f35', .003); a.ext(pr(), .5, g, 0, 1.095, .09); a.ext(pr(.006), .035, g, 0, 1.092, .345); a.ext(pr(.005), .02, g, 0, 1.092, -.155); a.torus(0, 1.25, .37, .022, .005, 'steel:55585a', 'z', 10, 5); a.box(.11, 1.17, .13, .012, .19, .022, 'paint:c21f1f', .003); a.box(.112, 1.31, .16, .012, .06, .09, 'paint:c21f1f', .003); a.cyl((.1, 1.185, .13), (.122, 1.185, .13), .012, 'steel:55585a', 8); [a.text('THE BRAYS', s * .1018, 1.15, .09, .08, 'flat:26221e', (0, s * pi / 2, 0), 'marker', w=.36) for s in (-1, 1)]; return a
