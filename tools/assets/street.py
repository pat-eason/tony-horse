"""City and mall furniture. References: US collection boxes, bulk vending racks, mall directories, fairground gallopers, American municipal street furniture."""
from lib import *
ASSETS = {}
def asset(f): ASSETS[f.__name__] = f; return f
@asset
def hydrant():
    a = Asset('hydrant', 512, ao=.12); c = 'paint:b3201b'; d = 'paint:d9d2c4'; B = lambda R, y, n=8: [a.cyl((cos(i / n * tau) * R, y, sin(i / n * tau) * R), (cos(i / n * tau) * R, y + .02, sin(i / n * tau) * R), .013, 'steel:8d8a84', 6) for i in range(n)]
    a.lathe(0, 0, 0, [(.18, 0), (.18, .04), (.165, .05), (.125, .055), (.118, .08), (.118, .47), (.125, .48), (.16, .485), (.16, .53), (.14, .535), (.135, .57), (.12, .63), (.08, .68), (.045, .7), (.045, .72)], c, 24); B(.147, .05); B(.142, .53); a.cyl((0, .72, 0), (0, .77, 0), .026, d, 5)
    for i in range(8): a.box(cos(i / 8 * tau) * .118, .12, sin(i / 8 * tau) * .118, .012, .32, .012, c, .003, (0, -i / 8 * tau, 0))
    for s in (-1, 1): a.lathe(0, .36, 0, [(.06, s * .1), (.06, s * .16), (.072, s * .165), (.072, s * .2), (.066, s * .205), (.03, s * .21)], c, 14, 'x'); a.cyl((s * .205, .36, 0), (s * .235, .36, 0), .02, d, 5)
    a.lathe(0, .33, 0, [(.08, .1), (.08, .155), (.095, .16), (.095, .2), (.088, .207), (.03, .21)], c, 16, 'z'); a.cyl((0, .33, .205), (0, .33, .24), .024, d, 5)
    for s in (-1, 1): a.tube([(s * .19, .29, .02), (s * .15, .24, .08), (s * .06, .25, .16), (0, .24, .18)], .005, 'steel:7a7772', 5)
    return a
@asset
def mailbox():
    a = Asset('mailbox', 512, ao=.18); c = 'paint:1f4688'; R = .26; pr = [(-.24, .16), (.24, .16), (.24, .9)] + [(.24 * cos(t), .9 + R * sin(t)) for t in [i / 10 * pi for i in range(1, 10)]] + [(-.24, .9)]
    a.ext(pr, .5, c, plane='zy'); [a.ext([(x * 1.06, .14 + (y - .16) * 1.012) for x, y in pr], .03, c, s * .255, plane='zy') for s in (-1, 1)]
    for sx in (-1, 1):
        for sz in (-1, 1): a.ext([(-.03, 0), (.03, 0), (.03, .19), (-.03, .19)], .05, c, sx * .23, 0, sz * .2, b=.006); a.cyl((sx * .23, .0, sz * .2), (sx * .23, .012, sz * .2), .045, 'steel:6a6c6e', 8)
    a.box(0, .93, .2, .42, .17, .06, 'paint:18396f', .012, (-.42, 0, 0)); a.box(0, .955, .245, .36, .028, .05, 'steel:8f9296', .006, (-.42, 0, 0)); a.box(0, .28, .244, .42, .5, .014, c, .005); a.cyl((.16, .52, .25), (.16, .52, .262), .022, 'steel:9a9da0', 10); a.box(0, .56, .252, .3, .16, .006, 'paper:ece8dc', .002)
    a.text('U.S. MARE', 0, .665, .2565, .07, 'flat:1f4688', font='anton'); [a.box(0, .575 + i * .013, .2565, .22, .005, .001, 'flat:55585e', 0) for i in range(4)]; [a.text('U.S. MARE', s * .2715, .88, 0, .11, 'flat:ece8dc', (0, s * pi / 2, 0), 'anton') for s in (-1, 1)]; [a.box(s * .272, .8, 0, .001, .014, .36, 'flat:c23a30', 0) for s in (-1, 1)]; return a
@asset
def directory():
    a = Asset('directory', 1024, ao=.2, grime=.5); a.box(0, 0, 0, 1.06, .1, .46, 'conc:55525a', .02); a.box(0, .1, 0, .98, .06, .38, 'chrome:c9a14a', .01)
    for s in (-1, 1): a.cyl((s * .47, .16, 0), (s * .47, 1.96, 0), .045, 'chrome:c9a14a', 14); a.ball(s * .47, 1.99, 0, .055, 'chrome:c9a14a', 12, 8)
    a.box(0, .22, 0, .88, 1.66, .13, 'plastic:2c2a33', .02); a.box(0, 1.78, 0, .96, .2, .17, 'plastic:7a2347', .02)
    for ry in (0, pi):
        with a.at(ry=ry):
            a.text('YOU ARE HORSE', 0, 1.88, .087, .12, 'flat:f4d98a', font='anton', w=.84); a.box(0, .3, .066, .78, 1.42, .012, 'lamp:cfc7b4', .003)
            y0 = .98; a.text('THE GALLOPERIA', 0, 1.665, .0735, .06, 'lamp:7a2347', font='anton')
            for (x, y, w, h, c) in ((-.26, .5, .16, .2, '5d8fb0'), (-.26, .27, .16, .22, 'd08a3a'), (-.26, .02, .16, .22, '7ba35c'), (.26, .5, .16, .2, 'b35f80'), (.26, .27, .16, .22, '5d8fb0'), (.26, .02, .16, .22, 'd08a3a'), (-.08, .5, .14, .1, '7ba35c'), (.08, .5, .14, .1, 'c9b13f'), (0, .02, .3, .1, 'b35f80')): a.box(x, y0 + y - .1, .073, w, h, .003, 'lamp:' + c, 0)
            a.cyl((0, y0 + .27, .073), (0, y0 + .27, .076), .07, 'lamp:86bcd0', 16); a.cyl((.12, y0 + .16, .073), (.12, y0 + .16, .0775), .018, 'lamp:d81f1f', 10); a.cyl((.12, y0 + .16, .073), (.12, y0 + .16, .077), .028, 'lamp:f7f2e6', 10)
            for i, t in enumerate(('1  HOOF LOCKER', '2  ORANGE JOCKEYUS', '3  SPENCERS GIFTS HORSES', '4  COLT TOPIC', '5  SPURS OUTLET', '6  VICTORIA\'S STIRRUP')[:6]): a.text(t, 0 if 0 else (-.19 if i % 2 == 0 else .19), .78 - (i // 2) * .1, .0735, .034, 'lamp:33303a', font='cond', w=.34)
            for i in range(5): a.box(-.3 + i * .15, .36, .073, .1, .1, .003, 'lamp:' + ('7a2347', '33303a', '5d8fb0', '7ba35c', 'd08a3a')[i], 0)
    return a
@asset
def gumball():
    a = Asset('gumball', 512, ao=.14, grime=.7); R = a.r; r = 'paint:b3201b'; ch = 'chrome:c8cacc'
    for x in (-.33, .33): a.tube([(x, .02, -.2), (x, .02, .2)], .022, ch, 8); a.cyl((x, .02, 0), (x, .62, 0), .026, ch, 10); [a.cyl((x, 0, z), (x, .03, z), .03, 'rubber:1c1c1e', 8) for z in (-.2, .2)]
    a.box(0, .6, 0, .94, .05, .32, r, .012); a.tube([(-.33, .3, 0), (.33, .3, 0)], .016, ch, 8)
    P = [('d8262c', 'e9b52a', '2f9a4c', '2b62c9', 'e57aa8', 'f0ece2')] * 3; cc = [None, ['e9b52a', 'd96a1c'], ['5a3a24', 'b3201b', '2f6b3a', 'e9b52a']]
    for i in range(3):
        x = (i - 1) * .31
        a.ext([(-.105, .65), (.105, .65), (.12, .7), (.12, .93), (.1, .97), (-.1, .97), (-.12, .93), (-.12, .7)], .22, r, x, b=.008); a.box(x, .74, .115, .11, .13, .015, ch, .005); a.cyl((x, .815, .12), (x, .815, .15), .026, ch, 10); a.box(x, .807, .15, .075, .016, .014, ch, .004); a.box(x, .67, .125, .1, .055, .05, ch, .008); a.box(x, .68, .15, .075, .035, .004, 'plastic:1c1c1e', .001); a.box(x, .9, .112, .13, .04, .004, 'paper:f0d56a', .001); a.text('25c', x, .92, .1155, .035, 'flat:b3201b', font='anton')
        a.lathe(x, .965, 0, [(.115, 0), (.12, .02), (.105, .03)], ch, 18); cols = cc[i] or list(P[0]); n = 0
        for j in range(120 if i else 95):
            u, v, w = R() * 2 - 1, R(), R() * 2 - 1
            if u * u + w * w + (v * 1.7 - .85) ** 2 > .86 or (v < .82 and u * u + w * w < .34): continue
            q = .021 if i == 0 else .015; a.ball(x + u * .125, .985 + v * .2, w * .125, (q, q * (1 if i == 0 else .7), q), 'food:' + cols[int(R() * len(cols))], 6, 4)
        a.lathe(x, .985, 0, [(.095, 0), (.128, .05), (.142, .12), (.132, .19), (.1, .245), (.075, .26)], 'clear:dfeef2', 18, cap=False); a.lathe(x, 1.24, 0, [(.09, 0), (.092, .02), (.075, .035), (.03, .05), (.02, .07), (0, .072)], r, 18)
    return a
@asset
def planterpot():
    a = Asset('planterpot', 512, ao=.22); R = a.r; a.lathe(0, 0, 0, [(.21, 0), (.235, .02), (.3, .4), (.325, .41), (.335, .43), (.335, .5), (.32, .51), (.295, .5), (.29, .46)], 'clay:b5673f', 24); a.lathe(0, .455, 0, [(.29, 0), (.15, .025), (0, .03)], 'clay:3a281c', 18)
    for i in range(34):
        t = i * 2.4; l = .5 + R() * .45; d = .16 + R() * .4; w = .035 + R() * .02; c = ['leaf:3f7032', 'leaf:5a8c3c', 'leaf:35602c'][i % 3]; rows = []
        for j in range(6): k = j / 5; rr = .03 + d * k ** 1.4; y = .48 + l * (k - .42 * k ** 3); ww = w * sin(pi * min(1, .12 + k * .9)) + .002; rows.append([(cos(t) * rr - sin(t) * ww * s, y - abs(s) * .012, sin(t) * rr + cos(t) * ww * s) for s in (-1, 0, 1)])
        a.sheet(rows, c)
    return a
@asset
def tape():
    a = Asset('tape', 512, ao=.05, grime=.6); a.box(0, -.26, 0, .94, .52, .13, 'plastic:1b1b1f', .012); a.box(0, -.06, .063, .56, .2, .01, 'glass:48606c', .004)
    for x in (-.16, .16): a.cyl((x, .04, .066), (x, .04, .071), .085, 'plastic:e9e5d8', 18); a.cyl((x, .04, .07), (x, .04, .074), .035, 'plastic:26262a', 6); a.cyl((x, .04, .066), (x, .04, .0705), .1 if x < 0 else .09, 'plastic:4a3428', 18)
    a.box(0, .1, .062, .8, .14, .012, 'paper:efe8d2', .002); a.box(0, .21, .0685, .8, .02, .001, 'flat:c21f2b', 0); a.text('THE LOST TAPE', 0, .155, .069, .085, 'flat:2a2a55', font='marker', w=.74); [a.box(x, -.26, .064, .012, .52, .006, 'plastic:2c2c33', .001) for x in (-.44, .44)]; [a.cyl((x, y, .064), (x, y, .068), .012, 'steel:77797c', 6) for x in (-.42, .42) for y in (-.22, .22)]; a.box(0, .14, -.063, .6, .06, .006, 'plastic:26262b', .002); a.text('PLAY LOUD', 0, -.1, -.0655, .1, 'flat:77777d', (0, pi, 0), 'ops'); return a
@asset
def carouselhorse():
    a = Asset('carouselhorse', 1024, ao=.2, grime=.35); d = a.horse('leap', 'enamel:efe6d2:e3d5ba', 'enamel:c79a3f:a87524', 1900, 450); bp = d['bp']; at = lambda z, y0=.0: bp[np.abs(bp[:, 2] - z) < .04]
    zs = (-.18, -.04, .1, .24); rows = []
    for z in zs:
        q = at(z); q = q[(q[:, 1] > np.percentile(q[:, 1], 40))]; cx = 0; cy = (q[:, 1].max() + q[:, 1].min()) / 2 - .05; ry = q[:, 1].max() - cy + .025; rx = np.abs(q[:, 0]).max() + .025; rows.append([(sin(t) * rx, cy + cos(t) * ry, z) for t in [(-1.9 + i / 12 * 3.8) for i in range(13)]])
    a.sheet(rows, 'enamel:b3202c'); a.sheet([[(x * 1.03, y + .012, z) for x, y, z in (rows[1][3:10])], [(x * 1.03, y + .02, z) for x, y, z in rows[2][3:10]]], 'enamel:2b58a0')
    for e in (0, -1): a.tube([(x * 1.01, y + .004, z) for x, y, z in rows[e]], .014, 'enamel:d9aa3c', 6)
    top = max(p[1] for r in rows for p in r); a.box(0, top - .02, .27, .3, .1, .05, 'enamel:7a1f2c', .02, (-.3, 0, 0)); a.box(0, top - .01, -.2, .34, .13, .05, 'enamel:7a1f2c', .02, (.35, 0, 0))
    for i in range(5): x, y, z = rows[2][2 + i * 2]; a.ball(x * 1.04, y, z, .028, 'enamel:' + ('d9aa3c', '2f8f6a', 'd9aa3c', '2f8f6a', 'd9aa3c')[i], 8, 5)
    a.cyl((0, -.6, .03), (0, 3.2, .03), .03, 'chrome:d9b254', 10); [a.tube([(cos(t * 1.2) * .035, y, .03 + sin(t * 1.2) * .035) for t, y in [(i, top + .1 + i * .06) for i in range(34)]], .009, 'chrome:f0cf78', 4)]; return a
@asset
def carousel():
    a = Asset('carousel', 1024, ao=.4, samples=20, grime=.4); r = 3.6; g = 'enamel:d2a13e'; a.lathe(0, 0, 0, [(r, .0), (r, .05), (r - .06, .07), (r - .06, .22), (r, .24), (r, .3)], g, 40); a.lathe(0, .3, 0, [(r - .02, 0), (r * .5, .004), (.4, .006)], 'varnish:8a5632', 40)
    for i in range(20): t = (i + .5) / 20 * tau; a.box(cos(t) * (r - .045), .09, sin(t) * (r - .045), .02, .12, .62, 'enamel:' + ('9c2030', '244f86')[i % 2], .004, (0, -t, 0)); a.ball(cos(t) * (r - .03), .15, sin(t) * (r - .03), .03, 'lamp:ffe3a0', 6, 5)
    n = 12
    for i in range(n):
        with a.at(ry=(i + .5) / n * tau):
            w = 2 * .78 * math.tan(pi / n); a.box(0, .3, .75, w, 2.9, .05, 'enamel:efe2c4', .01); a.box(0, .5, .785, w * .78, .7, .02, 'enamel:' + ('9c2030', '244f86')[i % 2], .01); a.box(0, 1.35, .785, w * .8, 1.35, .02, g, .015); a.box(0, 1.41, .795, w * .66, 1.22, .015, 'chrome:cfdce0', .004); [a.ball(sx * w * .45, 1.4 + k * .31, .8, .022, 'lamp:ffe3a0', 6, 4) for sx in (-1, 1) for k in range(5)]
    a.lathe(0, 3.3, 0, [(.8, 0), (1.0, .06), (r * 1.0, .1)], 'enamel:efe2c4', 24, cap=False); N = 24
    for i in range(N):
        with a.at(ry=i / N * tau):
            w = 2 * r * 1.04 * math.tan(pi / N); c = ('9c2030', 'efe2c4')[i % 2]; a.ext([(-w / 2, .5), (-w / 2, .08), (-w * .32, .0), (0, -.12), (w * .32, .0), (w / 2, .08), (w / 2, .5)], .05, 'enamel:' + ('efe2c4', '9c2030')[i % 2], 0, 3.35, r * 1.04, b=.01); a.cyl((0, 3.6, r * 1.04 + .02), (0, 3.6, r * 1.04 + .04), .11, g if i % 2 else 'chrome:cfdce0', 12); a.ball(w * .5, 3.42, r * 1.05, .035, 'lamp:ffe3a0', 6, 5); a.ball(w * .5, 3.8, r * 1.05, .035, 'lamp:ffe3a0', 6, 5)
            a.sheet([[(x * w * k, y, z) for x in (-.5, 0, .5)] for k, y, z in ((1, 3.84, r * 1.06), (.72, 4.2, r * .76), (.4, 4.62, r * .42), (.1, 4.95, r * .1))], 'cloth:' + ('b0222e', 'efe2c4')[i % 2])
    a.lathe(0, 3.82, 0, [(r * 1.09, 0), (r * 1.09, .06), (r * 1.03, .06)], g, 40, cap=False); a.lathe(0, 4.9, 0, [(.36, 0), (.3, .1), (.1, .16), (.14, .28), (.1, .4), (.0, .62)], g, 14); a.text('GIDDY-UP-GO-ROUND', 0, 3.6, r * 1.04 + .06, .2, 'enamel:244f86', font='anton'); return a
@asset
def kiddyride():
    a = Asset('kiddyride', 1024, ao=.2, grime=.6); a.box(0, 0, 0, .78, .26, 1.3, 'enamel:2b58a0', .03); a.box(0, .26, 0, .7, .03, 1.2, 'rubber:2a2a2e', .01); a.cyl((0, .28, 0), (0, .7, 0), .05, 'chrome:c8cacc', 12)
    with a.node('horse', 0, .6, 0):
        with a.at(0, .42, -.02, k=.58): a.horse('leap', 'plastic:b5702f:9c5a22', 'plastic:f0e2bd', 2600, 700)
        a.meta([(0, 1.26, -.05, .13, .07, .2)], 'plastic:b3202c', .05, 260)
    a.box(.0, .29, -.56, .3, .95, .16, 'enamel:b3202c', .02); a.box(0, 1.24, -.56, .5, .3, .1, 'enamel:e9b52a', .03); a.text('GIDDY-UP', 0, 1.39, -.505, .14, 'flat:b3202c', font='anton'); a.box(0, .85, -.475, .16, .2, .02, 'chrome:c8cacc', .005); a.text('25c', 0, 1.1, -.475, .09, 'flat:f4ead0', font='anton'); [a.text('SADDLE UP, SPORT!', s * .392, .14, 0, .12, 'flat:f4ead0', (0, s * pi / 2, 0), 'marker', w=1.1) for s in (-1, 1)]; return a
@asset
def bench():
    a = Asset('bench', 512, ao=.2); m = 'paint:26352c'
    for x in (-.78, .78): a.tube([(x, 0, .25), (x, .2, .22), (x, .42, .24), (x, .44, -.12), (x, .62, -.2), (x, .88, -.27)], .024, m, 6); a.tube([(x, 0, -.26), (x, .2, -.18), (x, .42, -.1)], .024, m, 6); a.tube([(x, .42, .24), (x, .62, .25), (x, .66, .1), (x, .64, -.2)], .02, m, 6)
    for i in range(5): a.box(0, .435, .21 - i * .078, 1.8, .03, .066, 'wood:8f6238', .006)
    for i in range(4): a.box(0, .52 + i * .088, -.155 - i * .032, 1.8, .07, .028, 'wood:8f6238', .006, (-.33, 0, 0))
    a.box(0, .7, -.198, .3, .05, .006, 'chrome:c9a14a', .001, (-.33, 0, 0)); return a
@asset
def dumpster():
    a = Asset('dumpster', 1024, ao=.35, grime=1.3); c = 'paint:2d5a3d'; a.ext([(-.75, .16), (.6, .16), (.75, 1.0), (.75, 1.18), (-.75, 1.42)], 1.9, c, plane='zy', b=.012)
    for x in (-.7, -.35, 0, .35, .7): a.box(x, .3, .705, .06, .75, .06, c, .008, (.17, 0, 0))
    for s in (-1, 1): a.box(s * .98, .55, 0, .1, .16, 1.1, c, .012); a.box(s * .97, 1.05, .0, .05, .07, 1.45, c, .008)
    for s in (-1, 1): a.box(s * .475, 1.33, .0, .93, .035, 1.54, 'plastic:23252a', .01, (.158, 0, 0)); [a.box(s * .475 + k * .27, 1.355, 0, .05, .02, 1.45, 'plastic:23252a', .005, (.158, 0, 0)) for k in (-1, 0, 1)]
    for sx in (-1, 1):
        for sz in (-1, 1): a.cyl((sx * .78 - .03, .08, sz * .5), (sx * .78 + .03, .08, sz * .5), .08, 'rubber:1c1c1e', 12); a.box(sx * .78, .08, sz * .5, .09, .1, .12, 'steel:55585a', .006)
    a.text('NEIGH-BORHOOD WASTE', 0, .72, .755, .2, 'flat:e9e4d4', (-.17, 0, 0), 'anton', w=1.1); a.text('NO PARKING. NO GRAZING.', 0, .47, .705, .075, 'flat:e9c62a', (-.17, 0, 0), 'cond'); a.box(-.5, 1.28, -.3, .4, .25, .3, 'plastic:26262b', .08, (.3, .4, .2)); return a
@asset
def acunit():
    a = Asset('acunit', 512, ao=.25, grime=1.2); c = 'enamel:b9b6aa'; a.box(0, .1, 0, 1.4, .95, 1.1, c, .02); [a.box(x, 0, 0, .1, .1, 1.1, 'steel:77797b', .008) for x in (-.55, .55)]
    for i in range(9): [a.box(0, .2 + i * .085, s * .553, 1.2, .03, .02, 'enamel:95938a', .004, (s * .5, 0, 0)) for s in (-1, 1)]
    a.lathe(0, 1.05, 0, [(.46, 0), (.44, .09), (.42, .1), (.41, .02)], 'steel:55585a', 24); a.lathe(0, 1.04, 0, [(.42, .01), (.0, .012)], 'plastic:1c1c1e', 20); [a.torus(0, 1.14, 0, q, .006, 'steel:8f9296', 'y', 24, 4) for q in (.12, .22, .32, .42)]; [a.cyl((cos(t) * .44, 1.14, sin(t) * .44), (-cos(t) * .44, 1.14, -sin(t) * .44), .006, 'steel:8f9296', 4) for t in (0, pi / 3, 2 * pi / 3)]
    with a.at(0, 1.09, 0): [a.box(cos(t) * .2, -.01, sin(t) * .2, .34, .012, .12, 'steel:6a6c6e', .002, (.3, -t, 0)) for t in [i / 5 * tau for i in range(5)]]
    a.tube([(.7, .3, .3), (.85, .3, .3), (.88, .05, .3), (1.3, .05, .3)], .035, 'galv:9aa2a6', 8); return a
@asset
def picnictable():
    a = Asset('picnictable', 512, ao=.3); W = ['wood:9a7046', 'wood:8a623a', 'wood:a87d50']
    for i in range(5): a.box(0, .72, (i - 2) * .15, 2.0, .045, .142, W[i % 3], .008)
    for s in (-1, 1):
        for i in range(2): a.box(0, .42, s * (.62 + i * .15), 2.0, .045, .142, W[(i + s) % 3], .008)
        a.box(s * .7, .37, 0, .045, .1, 1.62, W[1], .006); a.box(s * .7, .64, 0, .045, .08, .72, W[1], .006); [a.box(s * .745, -.02, q * .36, .045, .84, .1, W[0], .006, (q * .5, 0, 0)) for q in (-1, 1)]; [a.cyl((s * .775, .42, q * .39), (s * .785, .42, q * .39), .018, 'steel:77797b', 8) for q in (-1, 1)]
    a.box(0, .3, 0, 1.3, .06, .045, W[1], .005); a.text('B.B. + P.P. 4EVER', .3, .7665, .1, .07, 'flat:4a3220', (-pi / 2, 0, 0), 'marker'); a.text('PONIES SUCK', -.45, .7665, -.12, .09, 'flat:3a2a1c', (-pi / 2, 0, 0), 'marker'); return a
@asset
def snackmachine():
    a = Asset('snackmachine', 1024, ao=.2, grime=.6); R = a.r; a.box(0, .05, 0, 1.0, 1.8, .8, 'enamel:22242c', .02); [a.box(x, 0, 0, .12, .05, .7, 'rubber:1c1c1e', .005) for x in (-.4, .4)]; a.box(-.13, .52, .395, .66, 1.12, .02, 'lamp:3a3630', .003); a.box(0, 1.66, .4, .96, .17, .03, 'lamp:e23a2a', .01); a.text('HAY MAKERS', 0, 1.745, .418, .13, 'lamp:fff0c0', font='anton')
    cs = ['d8262c', 'e9b52a', '2f9a4c', '2b62c9', 'd96a1c', '8a3aa0', 'e8e2d2', '5a3a24']
    for r in range(5):
        a.box(-.13, .56 + r * .21, .405, .64, .012, .03, 'chrome:a8abb0', .002); [a.box(-.4 + c * .108, .575 + r * .21, .41, .08, .13 if r > 1 else .1, .025, 'lamp:' + cs[int(R() * 8)], .012) for c in range(6)]; [a.box(-.4 + c * .108, .562 + r * .21, .422, .03, .012, .004, 'paper:f1eee6', 0) for c in range(6)]
    a.box(-.13, .52, .43, .66, 1.12, .004, 'clear:bcd3da', 0); a.box(-.13, .28, .4, .6, .18, .02, 'plastic:15151a', .006); a.box(.34, .75, .4, .2, .75, .02, 'plastic:3a3c44', .008); a.box(.34, 1.36, .412, .14, .06, .006, 'lamp:3fd46a', .001); [a.box(.30 + (i % 3) * .042, 1.24 - (i // 3) * .05, .412, .03, .035, .006, 'plastic:c9c6bd', .002) for i in range(9)]; a.box(.34, .98, .412, .12, .04, .008, 'chrome:a8abb0', .002); a.box(.34, .84, .412, .09, .09, .012, 'chrome:a8abb0', .004); [a.box(s * .503, .5, 0, .002, .5, .6, 'enamel:e23a2a', 0) for s in (-1, 1)]; [a.text('EAT LIKE ONE', s * .5055, .75, 0, .14, 'flat:fff0c0', (0, s * pi / 2, 0), 'anton') for s in (-1, 1)]; return a
@asset
def arcadecab():
    a = Asset('arcadecab', 1024, ao=.2, grime=.5); P = [(-.42, 0), (.3, 0), (.3, .75), (.44, .86), (.42, .96), (.2, 1.06), (.1, 1.5), (.3, 1.62), (.3, 1.85), (-.42, 1.85)]; [a.ext(P, .03, 'enamel:2a2440', s * .33, plane='zy', b=.004) for s in (-1, 1)]
    a.box(0, .02, -.06, .63, .74, .7, 'plastic:1b1a22', .004); a.box(0, .06, .27, .5, .55, .02, 'steel:3a3c44', .005); [a.box(x, .36, .283, .09, .14, .008, 'chrome:a8abb0', .003) for x in (-.09, .09)]; [a.box(x, .43, .288, .02, .03, .006, 'lamp:e23a2a', .001) for x in (-.09, .09)]
    a.box(0, .86, .3, .63, .04, .26, 'plastic:26252e', .006, (.22, 0, 0)); a.cyl((-.17, .9, .31), (-.17, .99, .3), .008, 'chrome:c8cacc', 6); a.ball(-.17, 1.0, .3, .026, 'plastic:d8262c', 10, 7); [a.cyl((.02 + (i % 3) * .07, .895 + (i // 3) * .014, .34 - (i // 3) * .07), (.02 + (i % 3) * .07, .915 + (i // 3) * .014, .335 - (i // 3) * .07), .018, 'plastic:' + ('e9b52a', '2b62c9', '2f9a4c')[i % 3], 10) for i in range(6)]
    a.box(0, .98, -.1, .63, .62, .3, 'plastic:15151a', .003, (-.23, 0, 0))
    with a.at(0, 1.29, .125, rx=-.23):
        a.box(0, -.2, -.01, .5, .4, .02, 'lamp:141c3c', .004); a.box(0, -.2, .002, .48, .07, .002, 'lamp:3c7a34', 0); [a.box(-.2 + i * .1, -.13, .002, .05, .05, .002, 'lamp:b8863a', 0) for i in range(5)]; a.box(-.1, -.05, .003, .05, .035, .002, 'lamp:c96a2c', 0); a.box(-.075, -.025, .003, .015, .03, .002, 'lamp:c96a2c', 0); a.text('HI 99999', 0, .16, .003, .045, 'lamp:f2e35a', font='cond'); a.text('STALLION FORCE', 0, .07, .003, .075, 'lamp:ff5ac0', font='anton', w=.44)
    a.box(0, 1.62, .27, .63, .22, .05, 'lamp:3a1c70', .004); a.text('STALLION FORCE', 0, 1.73, .297, .15, 'lamp:ffd84a', font='anton', w=.56); [a.ext([(-.35, .3), (.2, .3), (.25, .75), (-.05, 1.3), (-.35, 1.6)], .002, 'enamel:c23a7a', s * .347, plane='zy') for s in (-1, 1)]; [a.text('GALLOP!', s * .3495, .85, -.08, .17, 'flat:ffd84a', (0, s * pi / 2, .5 * s), 'ops') for s in (-1, 1)]; return a
@asset
def trafficlight():
    a = Asset('trafficlight', 512, ao=.25); m = 'paint:3a4038'; a.lathe(0, 0, 0, [(.2, 0), (.2, .06), (.14, .1), (.1, .5), (.075, .6), (.06, 5.6), (.05, 5.65)], m, 12); a.tube([(0, 5.3, 0), (.6, 5.75, 0), (2.0, 5.95, 0), (4.6, 6.0, 0)], [.05, .05, .042, .035], m, 8)
    for x, ry in ((4.3, 0), (2.4, 0), (0, 0)):
        y = 5.0 if x else 3.2; z = 0 if x else .2
        with a.at(x, y, z): a.box(0, 0, 0, .32, .95, .2, 'paint:c79a1f', .02); a.box(0, -.05, -.11, .5, 1.12, .015, 'plastic:1a1b1a', .01) if x else None; [(a.cyl((0, .16 + i * .3, .1), (0, .16 + i * .3, .112), .1, 'lamp:' + ('2fae6a', '6b4a14', '5a1512')[i], 14), a.torus(0, .16 + i * .3, .16, .108, .008, 'plastic:1a1b1a', 'z', 14, 4, (0, pi)), a.sheet([[(cos(t) * .108, .16 + i * .3 + sin(t) * .108, z) for t in [j / 8 * pi for j in range(9)]] for z in (.1, .2)], 'plastic:1a1b1a')) for i in range(3)]
        if x: a.cyl((x, y + .95, 0), (x, 6.0, 0), .025, m, 6)
    a.box(.0, 2.6, .12, .3, .36, .12, 'paint:c79a1f', .015); a.box(0, 2.63, .182, .24, .28, .006, 'lamp:c9581c', .002); a.box(0, 1.1, .08, .13, .2, .06, 'paint:c79a1f', .01); a.cyl((0, 1.2, .11), (0, 1.2, .125), .03, 'chrome:c8cacc', 10); a.text('3RD & HAY ST', 1.2, 5.6, .04, .2, 'flat:f4f2ea', font='cond'); a.box(1.2, 5.47, .02, 1.1, .26, .02, 'paint:1f6b3f', .004); return a
@asset
def busshelter():
    a = Asset('busshelter', 1024, ao=.35, samples=20); m = 'paint:2c3a40'
    for x in (-1.75, 0, 1.75): a.box(x, 0, -.6, .07, 2.5, .07, m, .006); a.box(x, 2.38, -.05, .06, .08, 1.25, m, .006, (.06, 0, 0))
    a.box(1.75, 0, .5, .07, 2.42, .07, m, .006); a.box(-1.75, 0, .5, .07, 2.42, .07, m, .006); a.box(0, 2.46, -.02, 3.8, .06, 1.5, m, .02, (.06, 0, 0)); a.box(0, 2.4, .72, 3.8, .16, .04, 'paint:c79a1f', .006); a.text('COLT CITY TRANSIT', 0, 2.48, .745, .12, 'flat:1c1c1e', font='anton'); [a.box(x, .35, -.6, 1.62, 1.9, .012, 'clear:c5dde2', 0) for x in (-.88, .88)]; [a.box(x, y, -.6, 1.7, .05, .05, m, .004) for x in (-.88, .88) for y in (.3, 2.25)]
    a.box(-1.75, .3, -.05, .1, 1.95, 1.05, m, .01); [a.box(-1.75 + s * .053, .38, -.05, .006, 1.8, .92, 'lamp:e8e0cc', 0) for s in (-1, 1)]; [a.img('brands/ponystable-poster.jpg', -1.75 + s * .058, 1.28, -.05, .9, 1.78, (0, s * pi / 2, 0), 'imgl', (0, 0, 1, 1)) for s in (-1, 1)]
    for i in range(4): a.box(.5, .46, -.22 - i * .085, 2.1, .03, .072, 'steel:9a9da0', .006)
    [a.box(x, 0, -.35, .05, .46, .3, m, .006) for x in (-.4, 1.4)]; return a
@asset
def pigeon():
    """feral rock dove: dark head, green-purple neck, pale wings with two dark bars, dark tail tip, red feet"""
    a = Asset('pigeon', 512, ao=.12, grime=.12, smooth=60); n = 14
    # skin rings from bill to tail: z, y, half width, half height, lean (rings follow the S of the neck)
    R = [(.147, .262, .010, .010, .1), (.140, .266, .018, .019, .1), (.124, .270, .0235, .0255, .1), (.106, .266, .025, .029, .35), (.094, .250, .0255, .032, .75), (.086, .230, .029, .036, .95), (.078, .208, .036, .043, .85), (.066, .186, .045, .052, .6), (.045, .166, .053, .059, .35), (.015, .152, .057, .061, .2), (-.025, .144, .055, .056, .12), (-.065, .138, .046, .044, .1), (-.100, .134, .034, .028, .08), (-.130, .130, .027, .015, .08)]
    def ring(z, y, w, h, l): return [(cos(i / n * tau) * w, y + sin(i / n * tau) * h * cos(l), z - sin(i / n * tau) * h * sin(l)) for i in range(n)]
    zones = [(0, 4, '4b525c'), (4, 5, '45575a'), (5, 6, '3d6156'), (6, 7, '575064'), (7, 8, '6c6776'), (8, 13, '8b929c')]
    for i, j, c in zones: a.loft([ring(*r) for r in R[i:j + 1]], 'cloth:' + c, cap=False)
    # tail: grey fan with the dark band at its end
    T = lambda z, y, w, h: [(cos(i / n * tau) * w, y + sin(i / n * tau) * h, z) for i in range(n)]
    a.loft([ring(*R[-1]), T(-.165, .125, .029, .009), T(-.196, .121, .032, .006)], 'cloth:868d97', cap=False); a.loft([T(-.196, .121, .032, .006), T(-.226, .117, .034, .005), T(-.234, .116, .030, .003)], 'cloth:2b2e35')
    # folded wings, in bands so the two bars and dark tips sit where they do on the bird
    def wing(s, z, y, h, o):
        k = 8; return [(s * (o + .010 * sin(i / (k - 1) * pi)), y + (i / (k - 1) - .5) * 2 * h, z + (i / (k - 1) - .5) * h * .9) for i in range(k)] + [(s * (o - .010), y + (.5 - i / (k - 1)) * 1.7 * h, z + (.5 - i / (k - 1)) * h * .9) for i in range(k)]
    W = [(.052, .176, .018, .046), (.040, .172, .036, .050), (.010, .164, .043, .052), (-.030, .155, .040, .050), (-.043, .152, .038, .049), (-.062, .148, .034, .046), (-.075, .146, .031, .044), (-.100, .141, .024, .038), (-.150, .134, .014, .028), (-.200, .128, .005, .020)]
    for s in (-1, 1):
        for i, j, c in ((0, 3, 'a4aab3'), (3, 4, '2e3138'), (4, 5, 'a0a6af'), (5, 6, '2e3138'), (6, 7, '8d949e'), (7, 9, '33363d')): a.loft([wing(s, *w) for w in W[i:j + 1]], 'cloth:' + c, cap=i in (0, 7))
        # leg: feathered thigh, red shank, three toes forward and one back
        a.cyl((s * .024, .112, .004), (s * .024, .066, .010), .015, 'cloth:8b929c', 8, .007); a.cyl((s * .024, .07, .010), (s * .026, .008, .004), .0040, 'plastic:a84a44', 6)
        for q, l in ((-.5, .036), (0, .042), (.5, .036), (pi, .02)): a.cyl((s * .026, .007, .004), (s * .026 + sin(q) * l, .003, .004 + cos(q) * l), .0042, 'plastic:b0483f', 5, .002)
        a.ball(s * .0215, .273, .126, .0050, 'plastic:c25a1c', 10, 7); a.ball(s * .0238, .273, .127, .0033, 'plastic:0c0c0e', 8, 6)
    a.loft([[(cos(i / 8 * tau) * r, y + sin(i / 8 * tau) * r * .9, z) for i in range(8)] for z, y, r in ((.128, .265, .0125), (.147, .262, .0098), (.158, .259, .0062), (.170, .254, .0044), (.177, .249, .002))], 'plastic:26262a'); [a.ball(s * .0032, .2685, .1485, .0046, 'cloth:cfcac0', 8, 6) for s in (-1, 1)]
    # open wings for flight, hinged at the shoulder and folded away on the ground
    for s, nm in ((1, 'wingL'), (-1, 'wingR')):
        with a.node(nm, s * .045, .185, .03):
            sec = [(0, .055, -.075), (.07, .072, -.080), (.15, .078, -.085), (.23, .045, -.095), (.30, -.010, -.105), (.335, -.055, -.110)]
            P = lambda x, z, y=0: (s * (x + .045), .185 + y + .02 * sin(x * 9), .03 + z - .02)
            for f0, f1, c in ((0, .5, 'a4aab3'), (.5, .62, '2e3138'), (.62, .74, 'a0a6af'), (.74, 1, '3a3d45')): a.sheet([[P(x, z0 + (z1 - z0) * f) for x, z0, z1 in sec] for f in (f0, f1)], 'cloth:' + c)
    return a
