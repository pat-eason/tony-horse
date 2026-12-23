"""The Glue Factory. References: open-top process kettles, bottling lines, counterbalance forklifts, pallet racking, riveted boilers, PLC-era control desks."""
from lib import *
ASSETS = {}
def asset(f): ASSETS[f.__name__] = f; return f
IR = 'paint:4a5a55:3f4e4a'; YL = 'enamel:e0b020'; GL = 'food:f3ecd6'
@asset
def vat():
    a = Asset('vat', 1024, ao=.4, grime=1.1, samples=20); r = 2.2; h = 2.9
    a.lathe(0, .5, 0, [(1.3, 0), (1.9, .25), (r, .7), (r, h - .5), (r + .08, h - .5), (r + .08, h - .38), (r - .06, h - .38), (r - .08, .8)], 'metal:6f6a60:5a4634', 40, cap=False); [a.lathe(0, y, 0, [(r + .012, 0), (r + .045, .02), (r + .045, .12), (r + .012, .14)], 'metal:5a5348', 40, cap=False) for y in (1.15, 2.0, 2.7)]
    for y in (1.22, 2.07): [a.ball(cos(t) * (r + .045), y, sin(t) * (r + .045), .035, 'metal:4a4238', 6, 4) for t in [i / 28 * tau for i in range(28)]]
    for i in range(6): t = (i + .5) / 6 * tau; a.box(cos(t) * 1.75, 0, sin(t) * 1.75, .22, 1.1, .22, 'rust:5a4634', .02); a.box(cos(t) * 1.75, 0, sin(t) * 1.75, .42, .05, .42, 'rust:5a4634', .01)
    a.torus(0, .55, 0, 1.35, .06, 'copper:9a5a34' if False else 'metal:9a5a34', 'y', 28, 6); [a.ball(cos(t) * 1.35, .66, sin(t) * 1.35, (.07, .12, .07), 'lamp:ff7a1c', 6, 5) for t in [i / 16 * tau for i in range(16)]]
    with a.at(ry=.4): a.cyl((0, 1.0, r - .1), (0, 1.0, r + .5), .16, 'metal:77706a', 14); a.torus(0, 1.32, r + .3, .2, .025, 'enamel:c2301c', 'y', 16, 6); a.cyl((0, 1.0, r + .3), (0, 1.34, r + .3), .04, 'steel:9a9da0', 8); [a.cyl((cos(t) * .2, 1.32, r + .3 + sin(t) * .2), (0, 1.32, r + .3), .015, 'enamel:c2301c', 5) for t in (0, pi / 2, pi, 3 * pi / 2)]; a.cyl((0, 1.72, r + .02), (0, 1.72, r + .1), .17, 'steel:9a9da0', 18); a.cyl((0, 1.72, r + .1), (0, 1.72, r + .11), .145, 'enamel:efe8d6', 18); a.box(.03, 1.72, r + .118, .012, .12, .006, 'flat:c2301c', 0, (0, 0, -.6)); a.box(0, 2.18, r + .035, 1.0, .36, .02, YL, .01, (0, 0, 0)); a.text('DO NOT ASK', 0, 2.36, r + .05, .22, 'flat:1c1c20', font='anton', w=.9)
    for i in range(5): t = 1.6 + i * .16; a.tube([(cos(t) * (r + .06), h + .1, sin(t) * (r + .06)), (cos(t) * (r + .09), h - .5 - (i * 5 % 4) * .22, sin(t) * (r + .09)), (cos(t) * (r + .085), h - .62 - (i * 5 % 4) * .22, sin(t) * (r + .085))], [.06, .05, .07], GL, 7)
    return a
@asset
def gluebottle():
    a = Asset('gluebottle', 1024, ao=.5, grime=.5, samples=20); w = 'enamel:f1ede0'; sc = lambda y, x, z, n=28: [(math.copysign(abs(cos(t)) ** .6, cos(t)) * x, y, math.copysign(abs(sin(t)) ** .6, sin(t)) * z) for t in [i / n * tau for i in range(n)]]
    a.loft([sc(0, 1.7, 1.05), sc(.12, 1.85, 1.15), sc(3.6, 1.85, 1.15), sc(4.4, 1.7, 1.05), sc(5.0, 1.0, .8), sc(5.2, .72, .72)], w); a.lathe(0, 5.15, 0, [(.8, 0), (.8, .5), (.7, .6), (.45, .75), (.32, 1.5), (.18, 1.9), (0, 1.92)], 'enamel:e2701c', 24); [a.box(cos(t) * .8, 5.18, sin(t) * .8, .05, .44, .05, 'enamel:d0621a', .015, (0, -t, 0)) for t in [i / 24 * tau for i in range(24)]]
    for ry in (0, pi):
        with a.at(ry=ry): a.box(0, .7, 1.12, 2.9, 2.7, .06, 'enamel:22408a', .03); a.text("ELMARE'S", 0, 2.95, 1.155, .62, 'enamel:f1ede0', font='anton', w=2.5); a.text('GLUE', 0, 2.2, 1.155, .8, 'enamel:e2701c', font='ops', w=2.4); a.text('100% SOMEBODY', 0, 1.62, 1.155, .22, 'enamel:f1ede0', font='cond', w=2.2); a.text('NET WT. 1 HORSE (1,100 LB)', 0, .95, 1.155, .16, 'enamel:f1ede0', font='cond', w=2.4)
    a.tube([(.1, 7.05, 0), (.3, 6.9, .1), (.36, 6.2, .3), (.62, 5.85, .55), (.86, 5.5, .6), (.95, 5.1, .72), (1.15, 4.6, .95), (1.2, 4.0, 1.16), (1.2, 3.75, 1.18)], [.1, .13, .1, .11, .12, .1, .12, .1, .15], GL, 8); return a
@asset
def forklift():
    a = Asset('forklift', 1024, ao=.35, grime=.9); o = 'body:f2efe6'; bk = 'plastic:1c1d20'; a.box(0, .35, -.2, 1.1, .5, 1.9, o, .05); a.box(0, .3, -1.05, 1.12, .95, .5, 'enamel:26282a', .12); a.box(0, .85, -.6, 1.0, .35, .85, o, .06); a.box(0, 1.2, -.5, .55, .1, .5, 'leather:1c1d20', .04); a.box(0, 1.25, -.78, .55, .5, .1, 'leather:1c1d20', .04, (-.12, 0, 0)); a.box(0, .85, .5, 1.0, .4, .2, o, .04, (-.2, 0, 0)); a.torus(0, 1.32, .26, .17, .018, bk, 'y', 16, 6); a.cyl((0, 1.1, .45), (0, 1.32, .26), .025, bk, 6); [a.cyl((.2 + i * .07, 1.15, .42), (.2 + i * .07, 1.32, .36), .01, 'steel:9a9da0', 5) for i in range(3)]
    for s in (-1, 1): a.tube([(s * .5, .85, .6), (s * .48, 2.44, .25), (s * .48, 2.46, -.85), (s * .5, 1.1, -1.05)], .035, bk, 7); a.lathe(s * .55 - .12, .34, .5, [(.18, 0), (.34, .0), (.34, .24), (.18, .24)], 'rubber:1a1a1c', 18, 'x', cap=False); a.lathe(s * .55 - .1, .27, -.85, [(.14, 0), (.27, .0), (.27, .2), (.14, .2)], 'rubber:1a1a1c', 18, 'x', cap=False); a.lathe(s * .6, .34, .5, [(.19, 0), (0, s * .04)], 'enamel:efe8d6', 12, 'x', cap=False); a.lathe(s * .6, .27, -.85, [(.15, 0), (0, s * .04)], 'enamel:efe8d6', 12, 'x', cap=False)
    for i in range(6): a.box(0, 2.46, -.75 + i * .19, .96, .03, .04, bk, .006)
    a.lathe(0, 2.49, -.6, [(.07, 0), (.07, .1), (0, .12)], 'lamp:ff9a1c', 10)
    for s in (-1, 1): a.box(s * .34, .08, .92, .09, 2.3, .12, 'steel:3a3c40', .01); a.box(s * .26, .3, .96, .07, 2.3, .09, 'steel:55585a', .01); a.box(s * .24, .1, 1.62, .13, .045, 1.15, 'steel:77797b', .01); a.box(s * .24, .1, 1.06, .13, .62, .05, 'steel:77797b', .01); a.text('COLT 45', s * .556, .6, -.3, .17, 'flat:26262a', (0, s * pi / 2, 0), 'anton')
    [a.box(0, y, .95, .72, .09, .07, 'steel:3a3c40', .01) for y in (.3, 1.2, 2.25)]; a.cyl((0, .2, .92), (0, 2.1, .92), .045, 'chrome:b9bcc0', 10); a.box(0, .35, 1.02, .9, .1, .05, 'steel:55585a', .01); a.box(0, .75, 1.02, .9, .1, .05, 'steel:55585a', .01); return a
@asset
def palletrack():
    a = Asset('palletrack', 1024, ao=.4, grime=.8); w = 5.4
    for x in (-2.7, 0, 2.7):
        for z in (-.5, .5): a.box(x, 0, z, .1, 4.6, .09, 'paint:22408a', .006); a.box(x, 0, z, .2, .02, .2, 'paint:22408a', .003)
        for i in range(4): a.cyl((x, .3 + i * 1.1, -.5 if i % 2 else .5), (x, 1.4 + i * 1.1, .5 if i % 2 else -.5), .02, 'paint:22408a', 5)
    R = a.r
    for y in (1.45, 2.95):
        for z in (-.5, .5): a.box(0, y, z, w, .12, .07, 'enamel:e2601c', .006)
        a.box(0, y + .12, 0, w, .02, 1.0, 'galv:9a9da0', .003)
    for y in (0, 1.6, 3.1):
        for i in range(4):
            x = -2.0 + i * 1.33; [a.box(x, y + .1, -.4 + j * .16, 1.1, .02, .12, 'wood:b08a58', .003) for j in range(6)]; [a.box(x + s, y, 0, .09, .1, .95, 'wood:9a7648', .003) for s in (-.5, 0, .5)]; k = int(R() * 4)
            if k == 0: [a.lathe(x + sx * .26, y + .12, sz * .24, [(.22, 0), (.24, .02), (.23, .3), (.24, .32), (.24, .36), (.23, .38), (.23, .7), (.21, .72)], 'enamel:' + ('efe8d6', 'e2701c', '22408a')[i % 3], 14) for sx in (-1, 1) for sz in (-1, 1)]
            elif k < 3: [a.box(x + sx * .26, y + .12 + j * .34, sz * .23, .5, .33, .44, 'paper:b58a58', .008) for sx in (-1, 1) for sz in (-1, 1) for j in range(3 if k == 1 else 2)]; a.text("ELMARE'S", x + .26, y + .32, .455, .1, 'flat:22408a', font='anton'); a.text('THIS WAY UP', x - .26, y + .28, .455, .06, 'flat:3a2a1c', font='cond')
            else: a.meta([(x, y + .3 + j * .22, 0, .5, .13, .42) for j in range(3)], 'cloth:d6cfbb', .07, 300); a.text('OATS?', x, y + .5, .44, .16, 'flat:7a2a1c', font='marker')
    return a
@asset
def boiler():
    a = Asset('boiler', 1024, ao=.4, grime=1.1); r = 1.25; m = 'metal:3f4a48:5a4030'; [a.box(0, 0, z, 2.2, .6, .5, 'conc:8f887c', .02) for z in (-1.8, 1.8)]; a.lathe(0, 1.65, -3.0, [(0, -.35), (.7, -.28), (1.1, -.12), (r, 0), (r, 6), (r + .08, 6), (r + .08, 6.12), (r - .1, 6.12)], m, 32, 'z', cap=False); a.lathe(0, 1.65, 3.1, [(r - .02, 0), (0, .05)], 'enamel:2f3a38', 28, 'z', cap=False)
    for z in (-2.9, -1.4, .1, 1.6): a.torus(0, 1.65, z, r + .012, .035, m, 'z', 32, 5); [a.ball(cos(t) * (r + .03), 1.65 + sin(t) * (r + .03), z + d, .03, m, 5, 4) for t in [i / 20 * tau for i in range(20)] for d in (.09,)]
    for s in (-1, 1): a.lathe(s * .5, 1.3, 3.14, [(.38, 0), (.38, .07), (.34, .1), (0, .1)], 'metal:55504a', 18, 'z'); a.box(s * .5, 1.27, 3.25, .6, .06, .04, 'steel:77797b', .01); [a.box(s * .5 - .15 + i * .1, 1.42, 3.24, .05, .14, .02, 'lamp:ff6a1c', .005) for i in range(4)]
    a.cyl((0, 2.25, 3.13), (0, 2.25, 3.22), .2, 'chrome:d9b254', 20); a.cyl((0, 2.25, 3.22), (0, 2.25, 3.23), .17, 'enamel:efe8d6', 20); a.box(.04, 2.24, 3.236, .014, .14, .006, 'flat:c2301c', 0, (0, 0, -.9)); a.cyl((0, 2.8, -1.6), (0, 6.5, -1.6), .36, 'rust:6a5a4a', 16); [a.torus(0, y, -1.6, .37, .04, 'rust:5a4a3c', 'y', 16, 5) for y in (3.4, 5.0)]; a.lathe(0, 2.8, .8, [(.4, 0), (.4, .35), (.45, .35), (.45, .42), (0, .5)], m, 18); a.tube([(0, 3.2, .8), (0, 3.7, .8), (.6, 3.9, .8), (1.7, 3.9, .8), (1.7, 0, .8)], .09, 'enamel:c2301c', 10); a.torus(0, 3.45, .8, .16, .02, YL, 'y', 14, 5); a.box(0, .9, 3.17, .9, .16, .02, YL, .005); a.text('OLD FAITHFUL', 0, .98, 3.185, .12, 'flat:1c1c20', font='anton', w=.84); return a
@asset
def controldesk():
    a = Asset('controldesk', 512, ao=.2, grime=.7); g = 'enamel:6f8a80'; a.box(0, 0, 0, 2.6, .78, .7, g, .02); a.box(0, .78, -.22, 2.6, 1.05, .28, g, .02); a.box(0, .76, .1, 2.6, .05, .62, 'enamel:57706a', .01, (.22, 0, 0)); R = a.r
    for i in range(16): x = -1.15 + (i % 8) * .32; z = .02 + (i // 8) * .2; k = i % 4; y = .845 - z * .22; (a.cyl((x, y, z), (x, y + .03, z), .035, 'lamp:' + ('e2301c', '3fae5a', 'e9b52a')[i % 3], 10) if k < 2 else a.box(x, y, z, .05, .07, .05, 'plastic:1c1d20', .008) if k == 2 else a.lathe(x, y, z, [(.045, 0), (.04, .03), (0, .03)], 'plastic:1c1d20', 10))
    for i in range(5): x = -1.0 + i * .5; a.cyl((x, 1.52, -.08), (x, 1.52, -.05), .16, 'steel:26282a', 18); a.cyl((x, 1.52, -.05), (x, 1.52, -.045), .135, 'lamp:e8e0c0', 18); a.box(x, 1.5, -.042, .01, .1, .004, 'flat:c2301c', 0, (0, 0, 1.2 - i * .5))
    for i in range(12): a.cyl((-1.1 + i * .2, 1.22, -.08), (-1.1 + i * .2, 1.22, -.05), .025, 'lamp:' + ('e2301c', '3fae5a', 'e9b52a', '3fae5a')[int(R() * 4)], 8)
    a.text('STIR  /  DO NOT STIR  /  NEIGH', 0, 1.02, -.075, .08, 'flat:efe8d6', font='cond', w=2.2); a.box(.95, .84, .22, .2, .012, .16, YL, .003); a.lathe(.95, .85, .22, [(.04, 0), (.04, .03), (.07, .04), (.07, .07), (0, .08)], 'enamel:c2301c', 14); return a
@asset
def cagelamp():
    a = Asset('cagelamp', 256, ao=.15, grime=.6); a.cyl((0, 0, 0), (0, -.35, 0), .02, 'steel:3a3c40', 6); a.lathe(0, -.62, 0, [(.42, 0), (.36, .08), (.14, .2), (.1, .3), (0, .3)], 'enamel:2f4a40', 20, cap=False); a.lathe(0, -.625, 0, [(.41, 0), (.35, .075), (.13, .19)], 'enamel:efe8d6', 20, cap=False); a.ball(0, -.62, 0, (.11, .15, .11), 'lamp:ffcf8a', 10, 8); [a.tube([(cos(t) * .3, -.6, sin(t) * .3), (cos(t) * .26, -.75, sin(t) * .26), (0, -.86, 0)], .008, 'steel:55585a', 4) for t in [i / 6 * tau for i in range(6)]]; a.torus(0, -.72, 0, .27, .008, 'steel:55585a', 'y', 16, 4); return a
@asset
def gear():
    a = Asset('gear', 512, ao=.3, grime=1.1); n = 18; R = 1.5; P = []
    for i in range(n):
        for d, r in ((-.3, R - .22), (-.17, R), (.17, R), (.3, R - .22)): t = (i + d) / n * tau; P.append((cos(t) * r, sin(t) * r))
    a.sheet([[(x, y, z) for x, y in P + P[:1]] for z in (-.18, .18)], 'metal:6a625a:5a4634'); [a.lathe(0, 0, s * .18, [(1.12, 0), (1.3, 0)], 'metal:6a625a:5a4634', 36, 'z', cap=False) for s in (-1, 1)]
    for s in (-1, 1): I = []; ring = [(cos(t) * 1.2, sin(t) * 1.2) for t in [i / (4 * n) * tau for i in range(4 * n)]]; a.sheet([[(x, y, s * .18) for x, y in q + q[:1]] for q in (P, ring)], 'metal:6a625a:5a4634', True)
    a.lathe(0, 0, -.18, [(1.12, 0), (1.12, .36)], 'metal:5a5248', 36, 'z', cap=False); [a.box(cos(t) * .68, sin(t) * .68 - .0, 0, .001 + .9, .001 + .2, .2, 'metal:6a625a:5a4634', .03, (0, 0, t)) for t in [i / 6 * tau for i in range(6)]]; a.lathe(0, 0, -.3, [(0, 0), (.32, 0), (.36, .04), (.36, .56), (.32, .6), (0, .6)], 'metal:5a5248', 20, 'z'); a.lathe(0, 0, -.45, [(0, 0), (.14, 0), (.14, .9), (0, .9)], 'steel:9a9da0', 12, 'z'); return a
@asset
def agitator():
    a = Asset('agitator', 256, ao=.3, grime=.9); a.cyl((0, -1.2, 0), (0, 2.6, 0), .09, 'steel:8a8d90', 10); a.box(0, -.35, 0, 3.4, .12, .16, 'steel:77797b', .02); [a.box(s * x, -1.0, 0, .1, .75, .16, 'steel:77797b', .02) for s in (-1, 1) for x in (.6, 1.1, 1.65)]; [a.meta([(s * x, -.95, 0, .13, .14, .14)], GL, .05, 90) for s in (-1, 1) for x in (.6, 1.1, 1.65)]; a.lathe(0, 2.2, 0, [(.26, 0), (.26, .5), (.2, .56), (0, .56)], 'enamel:2f6f86', 14); return a
@asset
def bottles():
    a = Asset('bottles', 256, ao=.15, grime=.2)
    for i in range(4):
        x = -.6 + i * .4; a.loft([[(cos(t) * r * 1.0, y, sin(t) * r * .7) for t in [j / 12 * tau for j in range(12)]] for y, r in ((0, .13), (.02, .145), (.34, .145), (.42, .11), (.46, .06))], 'enamel:f1ede0'); a.lathe(x * 0 + 0, 0, 0, [(0, 0), (0, .001)], 'enamel:f1ede0', 3) if False else None
        break
    a.lathe(0, .45, 0, [(.07, 0), (.07, .05), (.035, .08), (.015, .17), (0, .17)], 'enamel:e2701c', 12); a.box(0, .08, .1, .2, .2, .006, 'enamel:22408a', .002); a.text("ELMARE'S", 0, .22, .1045, .05, 'flat:f1ede0', font='anton'); a.text('GLUE', 0, .15, .1045, .06, 'flat:e2701c', font='ops'); return a
