"""Mane Beach. References: Los Angeles County lifeguard towers, Santa Monica and Santa Cruz piers, seaside stalls, high strikers, herring gulls."""
from lib import *
ASSETS = {}
def asset(f): ASSETS[f.__name__] = f; return f
BL = 'paint:7fb6c4:6da6b6'; WD = 'wood:a48258'
@asset
def lifeguard():
    a = Asset('lifeguard', 1024, ao=.4, grime=.7); w, d, h0 = 2.6, 2.6, 1.7
    for sx in (-1, 1):
        for sz in (-1, 1): a.box(sx * 1.35, 0, sz * 1.35, .16, h0, .16, 'oldwood:8a7a62', .012)
    for s in (-1, 1): a.box(s * 1.35, .1, 0, .06, .14, 3.4, 'oldwood:8a7a62', .006, (.62, 0, 0)); a.box(0, .1, s * 1.35, 3.4, .14, .06, 'oldwood:8a7a62', .006, (0, 0, .62))
    [a.box(0, h0, -1.75 + i * .206, 3.7, .05, .195, WD, .006) for i in range(18)]; [a.box(s * 1.8, h0 - .16, 0, .08, .18, 3.7, BL, .006) for s in (-1, 1)]; a.box(0, h0 - .16, 1.82, 3.7, .18, .08, BL, .006)
    y = h0 + .05
    for s in (-1, 1): [a.box(s * 1.2, y + i * .2, -.35, .05, .205, 2.1, BL, .004, (0, 0, s * .05)) for i in range(5)]; a.box(s * 1.2, y + 1.0, -.35, .03, .85, 2.0, 'glass:3f555c', .004); [a.box(s * 1.2, y + 1.0, z, .06, .9, .07, BL, .005) for z in (-1.38, -.35, .68)]; a.box(s * 1.2, y + 1.85, -.35, .06, .15, 2.16, BL, .005)
    [a.box(0, y + i * .2, -1.38, 2.4, .205, .05, BL, .004, (s_ * .05, 0, 0)) for i, s_ in ((i, 1) for i in range(10))]; [a.box(s * .82, y, .68, .74, 2.0, .05, BL, .006) for s in (-1, 1)]; a.box(0, y + 1.75, .68, 1.0, .25, .05, BL, .006); a.box(0, y, -.3, 2.3, .02, 2.0, 'plastic:26302f', 0)
    a.ext([(-1.75, 0), (1.9, .12), (1.9, .22), (-1.75, .1)], 3.1, 'enamel:e4ddc9', 0, y + 2.0, -.1, plane='zy', b=.01); a.text('16 HANDS ON DUTY', 0, y + .5, -1.415, .2, 'flat:f2ecd8', (0, pi, 0), 'anton', w=2.1); a.text('LIFEGUARD', 0, y + 1.88, .712, .15, 'flat:c2301c', font='anton', w=.9); [a.text('7', s * 1.245, y + .55, -.35, .55, 'flat:f2ecd8', (0, s * pi / 2, 0), 'anton') for s in (-1, 1)]
    for x0, z0, x1, z1 in ((-1.8, 1.8, -.7, 1.8), (.7, 1.8, 1.8, 1.8), (-1.8, -1.6, -1.8, 1.8), (1.8, -1.6, 1.8, 1.8)):
        for t in (0, .5, 1): a.box(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, .07, .95, .07, BL, .006)
        for yy in (.45, .92): a.box((x0 + x1) / 2, y + yy, (z0 + z1) / 2, abs(x1 - x0) + .07, .06, abs(z1 - z0) + .07, BL, .006)
    L = 4.2; [a.box(0, h0 / 2 + .0 - .0, 1.9 + L / 2, .0 + 1.3, .06, math.hypot(L, h0), WD, .006, (math.atan2(h0, L), 0, 0))]; [a.box(0, h0 * (1 - (i + .5) / 12) + .04, 1.9 + L * (i + .5) / 12, 1.3, .03, .05, 'wood:7d6242', .004) for i in range(12)]
    for s in (-1, 1): [a.box(s * .66, h0 * (1 - t), 1.9 + L * t, .07, 1.0, .07, BL, .006) for t in (0.02, .5, .98)]; a.cyl((s * .66, h0 + .98, 1.9), (s * .66, .98, 1.9 + L), .035, BL, 6); a.cyl((s * .66, h0 + .5, 1.9), (s * .66, .5, 1.9 + L), .025, BL, 6)
    a.torus(1.28, y + .75, 1.86, .3, .07, 'enamel:e2601c', 'z', 20, 8); [a.torus(1.28, y + .75, 1.86, .3, .074, 'enamel:efe8d6', 'z', 5, 8, (t, t + .5)) for t in (0, pi / 2, pi, 3 * pi / 2)]; a.ext([(0, -.45), (.12, -.3), (.12, .3), (0, .45), (-.12, .3), (-.12, -.3)], .09, 'enamel:c2301c', -1.25, y + .75, 1.86, b=.02); a.cyl((-1.6, y, -1.5), (-1.6, y + 3.6, -1.5), .03, 'steel:b9bcc0', 8); a.sheet([[(-1.6 - x * .9, y + 3.0 + v * .5 - .1 * x, -1.5 + .1 * sin(x * 6) * x) for x in [i / 8 for i in range(9)]] for v in (0, .5, 1)], 'cloth:d8262c'); return a
@asset
def ferriswheel():
    a = Asset('ferriswheel', 1024, ao=.5, samples=18, grime=.6); R = 8; H = 10; w = 'enamel:ece6d6'; rd = 'enamel:c2301c'
    for s in (-1, 1):
        for d in (-1, 1): a.cyl((d * 4.4, 0, s * 2.1), (0, H, s * 1.25), .16, w, 8, .12); a.box(d * 4.4, 0, s * 2.1, .9, .3, .9, 'conc:a8a090', .03)
        a.cyl((-2.2, H / 2, s * 1.67), (2.2, H / 2, s * 1.67), .09, w, 6); a.cyl((-3.3, H / 4, s * 1.88), (2.2, H / 2, s * 1.67), .05, w, 5); a.cyl((3.3, H / 4, s * 1.88), (-2.2, H / 2, s * 1.67), .05, w, 5)
    a.box(0, 0, 0, 5, .35, 3.4, 'wood:a48258', .02); a.box(3.2, .3, 1.9, 1.1, 2.1, 1.0, 'enamel:2f6f86', .02); a.box(3.2, 1.3, 2.41, .8, .7, .02, 'glass:3f555c', .004); a.ext([(-.75, 0), (.75, 0), (.6, .3), (0, .5), (-.6, .3)], 1.2, rd, 3.2, 2.4, 1.9)
    with a.node('wheel', 0, H, 0):
        a.cyl((0, H, -1.45), (0, H, 1.45), .28, 'steel:77797b', 14)
        for s in (-1, 1):
            z = s * .95
            for r, t, m in ((R, .07, w), (R - 1.0, .05, w), (2.6, .05, rd)): a.torus(0, H, z, r, t, m, 'z', 48, 6)
            a.lathe(0, H, z, [(.9, -.05), (.9, .05)], rd, 18, 'z')
            for i in range(24): t = i / 24 * tau; a.ball(cos(t + .065) * R, H + sin(t + .065) * R, z + s * .09, .085, 'lamp:' + ('ffd27a', 'ff6a4a', '7ad0ff')[i % 3], 6, 4)
            for i in range(12):
                t = i / 12 * tau; c, q = cos(t), sin(t); a.cyl((c * .5, H + q * .5, z), (c * R, H + q * R, z), .05, w, 5); t2 = t + tau / 24; a.cyl((c * (R - 1), H + q * (R - 1), z), (cos(t2) * R, H + sin(t2) * R, z), .03, w, 4, cap=False); a.cyl((cos(t2) * R, H + sin(t2) * R, z), (cos(t + tau / 12) * (R - 1), H + sin(t + tau / 12) * (R - 1), z), .03, w, 4, cap=False); [a.ball(c * r, H + q * r, z + s * .07, .06, 'lamp:ffe3a0', 5, 4) for r in (3.6, 4.8, 6)]
        for i in range(12): t = i / 12 * tau; a.cyl((cos(t) * R, H + sin(t) * R, -1.0), (cos(t) * R, H + sin(t) * R, 1.0), .05, 'steel:77797b', 6)
        for s in (-1, 1): a.text('MANE BEACH', 0, H, s * 1.02, .34, 'lamp:ffe3a0', (0, 0 if s > 0 else pi, 0), 'anton', w=1.5)
    return a
@asset
def gondola():
    a = Asset('gondola', 512, ao=.25, grime=.5); c = 'body:f0ece2'; a.lathe(0, -1.75, 0, [(.35, 0), (.62, .08), (.8, .4), (.82, .75), (.78, .76), (.74, .4), (.5, .15)], c, 16, cap=True); a.torus(0, -1.0, 0, .8, .035, 'enamel:efe6d2', 'y', 18, 6); a.torus(0, -1.18, 0, .55, .09, 'leather:8a4a2c', 'y', 14, 6)
    for i in range(4): t = (i + .5) / 4 * tau; a.cyl((cos(t) * .76, -1.0, sin(t) * .76), (cos(t) * .7, -.12, sin(t) * .7), .022, 'enamel:efe6d2', 6)
    a.lathe(0, -.14, 0, [(.98, 0), (.95, .03), (.5, .16), (.0, .24)], c, 16, cap=False); a.lathe(0, -.15, 0, [(.97, 0), (.5, .1), (0, .15)], 'enamel:cfc6b2', 16, cap=False); a.cyl((0, .05, 0), (0, .12, 0), .06, 'steel:77797b', 8); return a
@asset
def stall():
    a = Asset('stall', 1024, ao=.35, grime=.6); w, d = 3.2, 2.2; a.box(0, 0, 0, w, .95, d, 'enamel:e8dfc8', .015)
    for i in range(16): a.box(-w / 2 + .1 + i * .2, .06, d / 2 + .006, .1, .82, .012, 'enamel:c2301c', .002)
    a.box(0, .95, .12, w + .2, .06, d + .3, WD, .012); [a.box(sx * (w / 2 - .06), .95, sz * (d / 2 - .06), .1, 1.55, .1, 'enamel:e8dfc8', .008) for sx in (-1, 1) for sz in (-1, 1)]; a.box(0, 1.0, -d / 2 + .06, w - .1, 1.5, .05, 'enamel:2f6f86', .006); a.box(0, 2.45, -.1, w + .1, .3, d - .1, 'enamel:e8dfc8', .015)
    for i in range(8):
        x = -w / 2 - .1 + (i + .5) * (w + .2) / 8; k = (w + .2) / 8; m = 'cloth:' + ('c2301c', 'efe8d6')[i % 2]; a.sheet([[(x + u * k, 2.72 - v * .55 - .02 * sin(u * pi + 1.57), d / 2 - .1 + v * .95) for u in (-.5, 0, .5)] for v in (0, .5, 1)], m); a.ext([(-k / 2, 0), (k / 2, 0), (k / 2, -.1), (k * .3, -.17), (0, -.2), (-k * .3, -.17), (-k / 2, -.1)], .012, m, x, 2.17, d / 2 + .85)
    a.box(0, 2.75, .7, 2.6, .62, .1, 'enamel:22408a', .03); a.text('SALTED MARE TAFFY', 0, 3.06, .756, .32, 'lamp:ffe08a', font='anton', w=2.4); [a.ball(-1.25 + i * .25, y, .76, .035, 'lamp:ffe3a0', 6, 4) for i in range(11) for y in (2.79, 3.33)]
    R = a.r; [a.lathe(-1.3 + i * .32, 1.01, .75, [(.09, 0), (.1, .02), (.1, .22), (.07, .25)], 'clear:dfeef2', 10) for i in range(4)]; [a.lathe(-1.3 + i * .32, 1.02, .75, [(.08, 0), (.085, .15), (.0, .19)], 'food:' + c, 8) for i, c in enumerate(('e57aa8', '7ac0e0', 'e9d52a', '8fd06a'))]; a.box(.9, 1.01, .5, .5, .38, .4, 'enamel:c2301c', .02); a.box(.9, 1.39, .5, .5, .3, .4, 'clear:dfeef2', 0); a.meta([(.9, 1.45, .5, .18, .07, .14)], 'food:f2e2a8', .04, 160)
    for i in range(5): a.box(-1.2 + i * .6, 1.6, -d / 2 + .1, .44, .5, .02, 'paper:' + ('e9d52a', 'efe8d6', 'e57aa8', 'efe8d6', '8fd06a')[i], .003); a.text(('TAFFY\n1.50', 'HAY-VE A\nCONE 2.00', 'CORN\nNUTS', 'OAT\nDOGS', 'CARROT\nFRIES')[i], -1.2 + i * .6, 1.85, -d / 2 + .112, .1, 'flat:26262a', font='anton', w=.4)
    return a
@asset
def umbrella():
    a = Asset('umbrella', 512, ao=.3, grime=.4); a.cyl((0, 0, 0), (.12, 2.35, 0), .022, 'enamel:efe8d6', 8)
    with a.at(.115, 2.3, 0, rz=-.05):
        for i in range(8):
            t0, t1 = i / 8 * tau, (i + 1) / 8 * tau; a.sheet([[(cos(t) * r, .02 - y - (.05 if 0 < k < 4 else 0) * (r / 1.4) * .6, sin(t) * r) for k, t in enumerate([t0 + (t1 - t0) * j / 4 for j in range(5)])] for r, y in ((.03, -.05), (.6, .06), (1.15, .27), (1.42, .46))], 'cloth:' + ('1f7f8a', 'efe8d6')[i % 2]); a.cyl((0, .03, 0), (cos(t0) * 1.42, -.45, sin(t0) * 1.42), .007, 'steel:b9bcc0', 4)
        a.ball(0, .1, 0, .035, 'enamel:efe8d6', 8, 6)
    return a
@asset
def beachchair():
    a = Asset('beachchair', 256, ao=.15, grime=.5)
    for s in (-1, 1): a.tube([(s * .3, .02, .5), (s * .3, .32, .42), (s * .3, .3, -.2), (s * .3, .02, -.35)], .014, 'steel:c8cacc', 6); a.tube([(s * .3, .3, -.05), (s * .3, .95, -.55)], .014, 'steel:c8cacc', 6); a.box(s * .33, .5, .08, .06, .025, .45, 'wood:b08a58', .006)
    for i in range(6): a.box(-.25 + i * .1, .28 - .0, .14, .095, .012, .56, 'cloth:' + ('e2601c', 'efe8d6')[i % 2], 0, (-.08, 0, 0)); a.box(-.25 + i * .1, .3, -.31, .095, .72, .012, 'cloth:' + ('e2601c', 'efe8d6')[i % 2], 0, (-.65, 0, 0))
    return a
@asset
def cooler():
    a = Asset('cooler', 256, ao=.12, grime=.6); a.box(0, 0, 0, .62, .32, .38, 'enamel:c2301c', .02, taper=1.06); a.box(0, .32, 0, .68, .08, .43, 'enamel:efe8d6', .02); a.tube([(-.34, .3, 0), (-.37, .16, 0), (-.34, .16, 0)], .012, 'steel:c8cacc', 5); a.tube([(.34, .3, 0), (.37, .16, 0), (.34, .16, 0)], .012, 'steel:c8cacc', 5); a.text('OAT SODA', 0, .17, .205, .12, 'flat:efe8d6', font='anton'); return a
@asset
def sandcastle():
    a = Asset('sandcastle', 512, ao=.2, grime=0); m = 'clay:d6b684:c6a470'; a.lathe(0, 0, 0, [(.85, 0), (.72, .06), (.62, .1)], m, 20)
    def tower(x, z, r, h, cone=True):
        a.lathe(x, .06, z, [(r * 1.15, 0), (r, .05), (r * .92, h), (r * 1.08, h + .03), (r * 1.08, h + .08), (r * .8, h + .08)], m, 14); [a.box(x + cos(t) * r * .98, .06 + h + .08, z + sin(t) * r * .98, r * .32, .05, r * .32, m, .008, (0, -t, 0)) for t in [i / 7 * tau for i in range(7)]]
        if cone: a.lathe(x, .06 + h + .08, z, [(r * .7, 0), (.01, r * 1.7)], m, 12)
    for sx in (-1, 1):
        for sz in (-1, 1): tower(sx * .42, sz * .36, .13, .36)
    tower(0, 0, .2, .56); [a.box(0, .06, s * .36, .7, .24, .1, m, .012) for s in (-1, 1)]; [a.box(s * .42, .06, 0, .1, .24, .56, m, .012) for s in (-1, 1)]; [a.box(-.24 + i * .12, .3, s * .36, .06, .05, .1, m, .006) for i in range(5) for s in (-1, 1)]; a.ext([(-.07, 0), (.07, 0), (.07, .1)] + [(.07 * cos(t), .1 + .07 * sin(t)) for t in (pi * .25, pi * .5, pi * .75)] + [(-.07, .1)], .02, 'clay:7d6238', 0, .07, .415)
    a.cyl((0, 1.0, 0), (0, 1.28, 0), .006, 'wood:b08a58', 4); a.ext([(0, 0), (.17, .05), (0, .1)], .004, 'cloth:d8262c', .003, 1.17, 0); a.lathe(.75, .03, .5, [(.07, 0), (.1, .16), (.105, .17), (.095, .165)], 'plastic:2b8fc9', 14); a.tube([(.65, .2, .5), (.75, .3, .5), (.85, .2, .5)], .006, 'plastic:efe8d6', 4); return a
@asset
def surfboards():
    a = Asset('surfboards', 512, ao=.25, grime=.6); [a.box(x, 0, -.1, .1, 1.1, .1, WD, .01) for x in (-1.5, 1.5)]; a.box(0, .9, -.1, 3.2, .1, .08, WD, .01); a.box(0, .12, -.05, 3.2, .1, .2, WD, .01)
    for i, (c, s, L) in enumerate((('e9c23a', 'c2301c', 2.3), ('efe8d6', '1f7f8a', 2.0), ('e2601c', 'efe8d6', 2.5), ('7fc4b4', '22408a', 2.15), ('efe8d6', 'd8262c', 2.35))):
        x = -1.15 + i * .58; f = lambda k, w=1: [(w * .25 * sin(pi * min(1, max(0, t)) ** .8) * k, .15 + t * L) for t in [j / 12 for j in range(13)]]
        with a.at(x, 0, .05, rx=-.12): P = f(1) + [(-u, v) for u, v in f(1)[-2:0:-1]]; a.ext(P, .055, 'enamel:' + c, b=.012); Q_ = f(.28) + [(-u, v) for u, v in f(.28)[-2:0:-1]]; a.ext(Q_, .06, 'enamel:' + s); a.ext([(0, 0), (.02, .16), (.1, .02)], .012, 'plastic:1c1c1e', .0, .3, -.06, (0, pi / 2, 0))
    a.text('RENTALS $5/HR  $900/FALL', 0, .95, -.055, .075, 'flat:efe8d6', font='cond'); return a
@asset
def highstriker():
    a = Asset('highstriker', 512, ao=.25, grime=.5); a.box(0, 0, 0, 1.2, .25, 1.0, 'enamel:22408a', .03); a.lathe(0, .25, .25, [(.2, 0), (.2, .1), (.16, .13), (.0, .14)], 'rubber:26262a', 14); a.ext([(-.35, .25), (.35, .25), (.22, 4.2), (-.22, 4.2)], .12, 'enamel:c2301c', 0, 0, -.25, b=.01)
    L = ('PONY', 'DONKEY', 'MULE', 'COLT', 'MARE', 'STALLION', 'CLYDESDALE')
    for i, t in enumerate(L): y = .75 + i * .5; a.box(0, y - .11, -.18, .5 - i * .025, .2, .02, 'lamp:' + ('efe8d6', 'e9d52a')[i % 2], .003); a.text(t, 0, y - .01, -.166, .12, 'lamp:1c1c20', font='anton', w=.42 - i * .02)
    a.lathe(0, 4.45, -.25, [(.36, -.05), (.36, .05)], 'enamel:e9c23a', 18, 'z'); a.lathe(0, 4.45, -.19, [(.24, 0), (.2, .07), (.05, .13), (0, .135)], 'chrome:d9b254', 16, 'z', cap=False); [a.ball(cos(t) * .4, 4.45 + sin(t) * .4, -.2, .04, 'lamp:ffe3a0', 6, 4) for t in [i / 12 * tau for i in range(12)]]; [a.ball(s * (.38 - y * .03), y, -.2, .03, 'lamp:ffe3a0', 6, 4) for s in (-1, 1) for y in [.5 + i * .35 for i in range(11)]]; a.cyl((.75, .05, .5), (.5, .95, .2), .025, 'wood:b08a58', 8); a.cyl((.66, .1, .64), (.86, .1, .4), .09, 'wood:8a5a34', 12); return a
@asset
def spyglass():
    a = Asset('spyglass', 256, ao=.12, grime=.6); m = 'enamel:2f6f86'; a.lathe(0, 0, 0, [(.2, 0), (.2, .03), (.07, .06), (.055, 1.1), (.09, 1.15)], m, 14); a.meta([(0, 1.35, 0, .2, .17, .14)], m, .04, 200); [a.cyl((s * .09, 1.38, -.12), (s * .09, 1.38, .24), .06, m, 12, .075) for s in (-1, 1)]; [a.cyl((s * .09, 1.38, .235), (s * .09, 1.38, .245), .06, 'glass:39474f', 12) for s in (-1, 1)]; [a.cyl((s * .09, 1.38, -.16), (s * .09, 1.38, -.12), .04, 'rubber:1c1c1e', 10) for s in (-1, 1)]; a.box(0, 1.2, .13, .1, .08, .03, 'chrome:c8cacc', .005); a.text('25c', 0, 1.27, .147, .04, 'flat:efe8d6', font='cond'); return a
@asset
def gull():
    a = Asset('gull', 256, ao=.08, grime=.2); w = 'cloth:ece9e0'; g = 'cloth:9aa3aa'; a.meta([(0, .2, 0, .07, .07, .14), (0, .29, .12, .045, .05, .05), (0, .21, -.13, .045, .035, .08), (0, .25, .08, .05, .07, .05)], w, .022, 420)
    for s in (-1, 1): a.meta([(s * .062, .22, -.05, .022, .055, .14), (s * .045, .2, -.19, .012, .025, .08)], g, .022, 160); a.box(s * .035, .19, -.29, .012, .02, .09, 'plastic:26282a', .003); a.cyl((s * .03, .14, .0), (s * .035, 0, .01), .006, 'plastic:d9a03c', 5); a.ext([(0, 0), (.03, .06), (-.03, .06)], .005, 'plastic:d9a03c', s * .035, .004, .0, (pi / 2, 0, 0)); a.ball(s * .036, .305, .145, .008, 'plastic:1c1c1e', 6, 5)
    a.loft([[(cos(t) * r, y + sin(t) * r * 1.2, z) for t in [i / 6 * tau for i in range(6)]] for z, y, r in ((.155, .285, .02), (.2, .28, .013), (.225, .268, .004))], 'plastic:e0a82c'); return a
@asset
def bumpercar():
    a = Asset('bumpercar', 512, ao=.25, grime=.7); n = 24; E = lambda k, y, zz=0: [(cos(i / n * tau) * .62 * k, y, sin(i / n * tau) * .95 * k + zz) for i in range(n)]; a.loft([E(1.02, .12), E(1.12, .16), E(1.14, .24), E(1.12, .32), E(1.02, .35)], 'rubber:1f1f22'); a.loft([E(.98, .3), E(.98, .5), E(.9, .62), E(.72, .66), E(.66, .6), E(.62, .3)], 'body:f0ece2', cap=False); a.loft([[(x * .56, y, z) for x, y in ((-1, .4), (-.9, .72), (0, .8), (.9, .72), (1, .4))] for z in (.35, .75, .9)], 'body:e2ded2'); a.box(0, .35, -.35, .8, .16, .4, 'leather:26262a', .05); a.box(0, .48, -.58, .8, .42, .12, 'leather:26262a', .05, (-.15, 0, 0)); a.torus(0, .82, .16, .15, .018, 'plastic:1c1c1e', 'y', 16, 6); a.cyl((0, .7, .32), (0, .82, .16), .02, 'steel:77797b', 6); a.cyl((0, .6, -.78), (0, 2.6, -.95), .016, 'steel:9a9da0', 6); [a.cyl((s * .28, .56, .86), (s * .28, .56, .93), .07, 'lamp:ffe3a0', 12) for s in (-1, 1)]; a.text('13', 0, .74, .72, .22, 'flat:26262a', (-1.35, 0, 0), 'anton'); return a
