"""Churchill Frowns. References: numbered starting gates on road wheels, infield tote boards, two-horse trailers, winner's circle garlands, floodlight masts."""
from lib import *
ASSETS = {}
def asset(f): ASSETS[f.__name__] = f; return f
GR = 'paint:1f5a3c:1a4c33'; WH = 'enamel:e9e5d8'
def tyre(a, x, y, z, r, w, hub='enamel:d9d4c4'): a.lathe(x - w / 2, y, z, [(r * .55, 0), (r * .94, 0), (r, .03), (r, w - .03), (r * .94, w), (r * .55, w)], 'rubber:1d1d1f', 20, 'x', cap=False); [a.lathe(x + s * w * .3, y, z, [(r * .57, 0), (r * .3, s * .02), (r * .2, s * .06), (0, s * .06)], hub, 14, 'x', cap=False) for s in (-1, 1)]
@asset
def startgate():
    a = Asset('startgate', 1024, ao=.4, samples=20, grime=.7); n = 8; k = 1.15; W = n * k
    for i in range(n + 1):
        x = -W / 2 + i * k; a.box(x, .25, 0, .1, 2.45, .12, GR, .01); a.box(x, .25, -2.6, .1, 2.45, .12, GR, .01); a.box(x, .7, -1.3, .06, 1.3, 2.5, 'leather:20352c', .025); a.box(x, 2.6, -1.3, .1, .12, 2.7, GR, .01); a.box(x, .25, -1.3, .08, .1, 2.6, GR, .01)
    a.box(0, 2.7, 0, W + .3, .62, .22, GR, .02); a.box(0, 2.7, -2.6, W + .3, .2, .16, GR, .02); a.box(0, 3.32, -.6, W + .3, .06, 1.4, 'steel:6b7074', .01); a.text('CHURCHILL FROWNS', 0, 3.6, -.1, .42, 'enamel:e8c65a', font='anton', w=6)
    for i in range(n):
        x = -W / 2 + (i + .5) * k; c = ('c2301c', 'efe8d6', '22408a', 'e9c23a', '2f7a4a', '1c1c20', 'e2701c', 'e59ab8')[i]; a.cyl((x, 3.02, .1), (x, 3.02, .135), .23, 'enamel:' + c, 18); a.text(str(i + 1), x, 3.02, .142, .3, 'flat:' + ('1c1c20' if c in ('efe8d6', 'e9c23a', 'e59ab8') else 'f2ecd8'), font='anton')
        if i not in (2, 5): [(a.box(x + s * .27, .75, .12 + .0, .5, 1.3, .035, 'steel:9a9da0', .008, (0, s * .22, 0)), a.box(x + s * .27, 1.05, .145, .4, .6, .03, 'leather:20352c', .02, (0, s * .22, 0))) for s in (-1, 1)]
        else: [a.box(x + s * .5, .75, .36, .04, 1.3, .5, 'steel:9a9da0', .008) for s in (-1, 1)]
        a.box(x, .95, -2.62, .95, .9, .05, 'leather:20352c', .02)
    for s in (-1, 1):
        for z in (-2.2, -.5): tyre(a, s * (W / 2 + .35), .45, z, .45, .26)
        a.box(s * (W / 2 + .2), .4, -1.3, .16, .14, 2.4, 'steel:3a3c40', .01)
    a.tube([(-W / 2 - .2, .45, -1.3), (-W / 2 - 1.8, .45, -1.3)], .06, 'steel:3a3c40', 8); return a
@asset
def toteboard():
    a = Asset('toteboard', 1024, ao=.5, samples=18, grime=.5); [a.box(x, 0, -.5, .5, 2.6, .8, 'conc:a8a49a', .03) for x in (-5.4, 0, 5.4)]; a.box(0, 2.4, 0, 14, 5.2, .9, 'enamel:16241c', .03); a.box(0, 7.6, 0, 14.4, 1.3, 1.0, GR, .03); a.text('CHURCHILL FROWNS', 0, 8.27, .51, .85, 'lamp:f3e4b0', font='anton', w=9); a.box(0, 2.3, .1, 14.3, .14, 1.0, WH, .01); a.box(0, 7.52, .1, 14.3, .14, 1.0, WH, .01)
    am = 'lamp:ffb52a'; N = ('HOOF HEARTED', 'NEIGH SAYER', 'GLUE STICK', 'MANE EVENT', 'LATE AGAIN', 'STALL TACTICS', 'BET THE FARM', 'THIRD MORTGAGE'); O = ('5-2', '9-1', '99-1', '3-1', '40-1', '12-1', '7-2', '500-1')
    for x, t in ((-6.2, 'NO'), (-3.6, 'HORSE'), (-.6, 'ODDS'), (2.3, 'POOL')): a.text(t, x, 7.15, .46, .26, WH, font='cond')
    for i in range(8): y = 6.68 - i * .55; a.box(-2.2, y - .23, .455, 9.0, .47, .02, 'plastic:0c100e', .004); a.text(str(i + 1), -6.2, y, .47, .36, am, font='cond'); a.text(N[i], -3.6, y, .47, .34, am, font='cond', w=3.6); a.text(O[i], -.6, y, .47, .36, am, font='cond'); a.text(str(1370 * (i * 7 % 9 + 2)), 1.4, y, .47, .36, am, font='cond')
    for y, t, v in ((6.7, 'RACE', '6'), (5.5, 'POST TIME', '6:66'), (4.3, 'TRACK', 'MUDDY'), (3.1, 'RESULT', 'NEIGH')): a.box(4.9, y - .42, .455, 3.4, .72, .02, 'plastic:0c100e', .004); a.text(t, 4.9, y + .46, .47, .2, WH, font='cond'); a.text(v, 4.9, y - .06, .47, .52, am, font='cond', w=3.0)
    [a.ball(x, 9.0, 0, .12, 'lamp:ffe3a0', 6, 4) for x in [-7 + i for i in range(15)]]; return a
@asset
def horsetrailer():
    a = Asset('horsetrailer', 512, ao=.35, grime=.8); c = 'body:f2efe6'; P = [(-1.0, .55), (-1.0, 2.35), (-.9, 2.55), (-.6, 2.66), (.6, 2.66), (.9, 2.55), (1.0, 2.35), (1.0, .55)]; r = lambda z, k, dy=0: [(x * k, y + dy, z) for x, y in P]
    a.loft([r(-1.9, .98), r(-1.85, 1), r(1.2, 1), r(1.7, .9, -.05), r(2.05, .62, -.12)], c); a.box(0, .42, 0, 1.9, .16, 3.8, 'steel:3a3c40', .02)
    for s in (-1, 1):
        a.box(s * 1.006, 1.15, -.2, .02, .16, 3.1, 'enamel:2f5f7a', .004); a.box(s * 1.006, 1.36, -.2, .02, .05, 3.1, 'enamel:2f5f7a', .004); [a.box(s * 1.008, 1.72, z, .02, .42, .62, 'glass:39474f', .03) for z in (-1.1, .3)]; [tyre(a, s * 1.02, .36, z, .36, .22) for z in (-.62, .2)]
        a.sheet([[(s * x, .4 + .47 * sin(t), -.21 + .98 * cos(t)) for t in [i / 12 * pi for i in range(13)]] for x in (1.0, 1.2)], c); a.sheet([[(s * 1.2, .4 + k * sin(t), -.21 + k * 2.08 * cos(t)) for t in [i / 12 * pi for i in range(13)]] for k in (.47, .41)], c); a.box(s * .8, .62, -1.925, .16, .1, .03, 'lamp:c2201c', .008); a.box(s * .49, .75, -1.91, .92, 1.25, .04, c, .015); a.text('OLD\nNAG' if s < 0 else 'ON\nBOARD', s * .49, 1.4, -1.935, .2, 'flat:2f5f7a', (0, pi, 0), 'anton')
    a.tube([(-.6, .5, 1.8), (0, .5, 2.9), (.6, .5, 1.8)], .045, 'steel:3a3c40', 8); a.cyl((0, .5, 2.8), (0, .52, 3.1), .05, 'steel:77797b', 8); a.cyl((0, .05, 2.6), (0, .85, 2.6), .035, 'steel:9a9da0', 8); a.cyl((0, .0, 2.6), (0, .1, 2.6), .08, 'rubber:1d1d1f', 10); return a
@asset
def garland():
    a = Asset('garland', 512, ao=.1, grime=.1); R = a.r; [a.cyl((sx * .38, 0, sz), (sx * .1, 1.75, sz * .2), .022, 'wood:9a7a50', 6) for sx in (-1, 1) for sz in (-.3,)]; a.cyl((0, 0, .4), (0, 1.7, -.06), .022, 'wood:9a7a50', 6)
    for i in range(150): # a horseshoe of roses
        t = -1.15 + (i % 50) / 49 * (pi + 2.3); r = .52 + (R() - .5) * .16; x, y, z = cos(t) * r, 1.22 + sin(t) * r * 1.12, .05 + R() * .07; (a.ball(x, y, z + .03, .036 + R() * .012, 'cloth:' + ('b3182a', 'c9243a', '96121f')[i % 3], 6, 5) if i % 3 else a.box(x, y - .03, z, .1, .06, .012, 'leaf:2f5a2a', 0, (R() - .5, R() - .5, R() * 6)))
    a.sheet([[(x, y + .015 * sin(x * 9), .16 + .02 * sin(x * 8 + y)) for x in (-.42, -.2, 0, .2, .42)] for y in (.92, 1.08)], 'cloth:e8c65a'); a.text('WINNER-ISH', 0, 1.0, .19, .1, 'flat:26262a', font='anton', w=.74); return a
@asset
def floodtower():
    a = Asset('floodtower', 512, ao=.45, grime=.5); H = 15; w = lambda y: .75 - .45 * y / H; m = 'steel:9a9da0'
    for sx in (-1, 1):
        for sz in (-1, 1): a.cyl((sx * w(0), 0, sz * w(0)), (sx * w(H), H, sz * w(H)), .07, m, 6); a.box(sx * .75, 0, sz * .75, .5, .25, .5, 'conc:a8a49a', .02)
    for i in range(10):
        y0, y1 = i * 1.5, (i + 1) * 1.5; p, q = w(y0), w(y1); s = 1 if i % 2 else -1
        for A, B in (((-s * p, y0, p), (s * q, y1, q)), ((s * p, y0, -p), (-s * q, y1, -q)), ((p, y0, s * p), (q, y1, -s * q)), ((-p, y0, -s * p), (-q, y1, s * q))): a.cyl(A, B, .03, m, 4, cap=False)
        [a.cyl((-q, y1, z * q), (q, y1, z * q), .025, m, 4, cap=False) for z in (-1, 1)]
    a.box(0, H, 0, 4.2, .1, .8, m, .01); a.box(0, H + .1, .05, 4.2, 3.2, .1, m, .01)
    for i in range(5):
        for j in range(4): x, y = -1.68 + i * .84, H + .5 + j * .78; a.lathe(x, y, .12, [(.12, 0), (.34, .2), (.36, .24)], 'enamel:3a3f44', 12, 'z', cap=False); a.lathe(x, y, .33, [(.33, 0), (0, .03)], 'lamp:fff3d0', 12, 'z', cap=False)
    return a
@asset
def betbooth():
    a = Asset('betbooth', 1024, ao=.3, grime=.6); w = 4.2; a.box(0, 0, 0, w, 1.02, 1.8, GR, .02); a.box(0, 1.02, .18, w + .2, .07, 1.7, 'varnish:6b3f22', .012); a.box(0, 1.09, -.85, w, 1.7, .08, WH, .01); [a.box(x, 1.09, .75, .14, 1.7, .14, WH, .012) for x in (-2.03, -.68, .68, 2.03)]; a.box(0, 2.7, 0, w + .3, .75, 2.0, GR, .03)
    for i, (t, n) in enumerate((('WIN', '1'), ('PLACE', '2'), ('REGRET', '3'))):
        x = -1.36 + i * 1.36; a.box(x, 2.78, 1.005, 1.2, .56, .03, 'lamp:f3e4b0', .006); a.text(t, x, 3.06, 1.025, .34, 'lamp:5a1420', font='anton', w=1.05); [a.cyl((x - .5 + j * .125, 1.09, .75), (x - .5 + j * .125, 2.68, .75), .012, 'chrome:d9b254', 6) for j in range(9)]; a.ext([(-.18, 0), (.18, 0)] + [(.18 * cos(q), .22 + .14 * sin(q)) for q in [i_ / 8 * pi for i_ in range(9)]], .03, 'varnish:3a2418', x, 1.09, .75); a.box(x, .16, .905, 1.16, .7, .02, 'paint:174a31', .01); a.text(n, x, .52, .92, .42, 'flat:e8c65a', font='anton'); a.box(x + .2, 1.09, -.1, .34, .26, .3, 'plastic:b8b2a0', .02); a.box(x + .2, 1.15, .055, .26, .16, .01, 'lamp:3fae5a', .004)
    a.text('LAST CHANCE TO KEEP YOUR HAY', 0, .1, .92, .1, 'flat:e8c65a', font='cond', w=3); return a
@asset
def jump():
    a = Asset('jump', 512, ao=.25, grime=.5); w = 4
    for s in (-1, 1): a.box(s * 2.25, .1, 0, .1, 1.7, .1, WH, .01); a.box(s * 2.75, .1, 0, .1, 1.35, .1, WH, .01); a.box(s * 2.5, .02, 0, .7, .1, .8, WH, .01); [a.box(s * 2.5, .3 + i * .28, 0, .45, .2, .03, 'enamel:' + ('c2301c', 'efe8d6')[i % 2], .006) for i in range(4)]; a.cyl((s * 2.5, 1.9 - .1, 0), (s * 2.5, 1.95, 0), .05, 'enamel:e8c65a', 8)
    for y in (.45, .8, 1.15):
        for i in range(8): a.cyl((-w / 2 - .2 + i * .55, y, 0), (-w / 2 - .2 + (i + 1) * .55, y, 0), .055, 'enamel:' + ('c2301c', 'efe8d6')[i % 2], 10, cap=(i in (0, 7)))
    R = a.r
    for i in range(16): x = -1.9 + i * .253; a.lathe(x, .0, .12 * (-1) ** i, [(.09, 0), (.12, .15)], 'clay:9a5232', 8); [a.ball(x + (R() - .5) * .16, .2 + R() * .12, .12 * (-1) ** i + (R() - .5) * .16, .05, ('leaf:3a6a2e', 'cloth:' + ('d8263a', 'e9c23a', 'efe8d6')[i % 3])[j % 2], 6, 4) for j in range(6)]
    return a
@asset
def winnersign():
    a = Asset('winnersign', 512, ao=.3, grime=.4)
    for s in (-1, 1): a.box(s * 2.6, 0, 0, .5, 1.0, .5, 'clay:8d4a37', .02); a.box(s * 2.6, 1.0, 0, .6, .1, .6, 'conc:c8c0b0', .02); a.box(s * 2.6, 1.1, 0, .2, 2.4, .2, WH, .02)
    n = 14; a.sheet([[(cos(t) * r, 3.35 + sin(t) * (r - 1.75), z) for t in [i / n * pi for i in range(n + 1)]] for r, z in ((2.75, .1), (2.75, -.1), (2.3, -.1), (2.3, .1), (2.75, .1))], GR); a.box(0, 3.3, 0, 5.6, .5, .18, GR, .02); a.text("WINNER'S CIRCLE", 0, 3.55, .1, .36, 'enamel:e8c65a', font='anton', w=4.4); a.text("WINNER'S CIRCLE", 0, 3.55, -.1, .36, 'enamel:e8c65a', (0, pi, 0), 'anton', w=4.4); return a
