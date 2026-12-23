"""Hoofstra High. References: 1990s conventional school buses, American brick high schools, corridor lockers, gym bleachers, science-fair volcanoes."""
from lib import *
ASSETS = {}
def asset(f): ASSETS[f.__name__] = f; return f
Y = 'paint:e8a21a:d98f10'; BK = 'plastic:1a1a1c'
def wheel(a, name, x, y, z, r, w, hub='enamel:d9d4c4'):
    s = 1 if x > 0 else -1
    with a.node(name, x, y, z):
        a.lathe(x - w / 2, y, z, [(r * .6, 0), (r * .93, .0), (r, .03), (r, w - .03), (r * .93, w), (r * .6, w)], 'rubber:1d1d1f', 24, 'x', cap=False); [a.box(x, y + cos(t) * r * .985 - .012, z + sin(t) * r * .985, w * .9, .024, .05, 'rubber:161618', .003, (t, 0, 0)) for t in [i / 22 * tau for i in range(22)]]
        a.lathe(x, y, z, [(r * .62, s * w * .42), (r * .56, s * w * .3), (r * .3, s * w * .34), (r * .22, s * w * .5), (.0, s * w * .52)], hub, 18, 'x', cap=False); [a.cyl((x + s * w * .32, y + cos(t) * r * .38, z + sin(t) * r * .38), (x + s * w * .38, y + cos(t) * r * .38, z + sin(t) * r * .38), .018, 'steel:77797b', 6) for t in [i / 6 * tau for i in range(6)]]
@asset
def schoolbus():
    a = Asset('schoolbus', 1024, ao=.45, grime=.9, samples=22); W = 2.36; H = W / 2; z0, z1 = -5.2, 2.7
    sec = lambda k=0, top=2.98: [(-H - k, .62), (-H - k, 2.25), (-H + .05 - k, 2.62), (-H + .22, 2.84), (-H + .55, top - .03), (0, top), (H - .55, top - .03), (H - .22, 2.84), (H - .05 + k, 2.62), (H + k, 2.25), (H + k, .62)]
    a.loft([[(x * .985, y - .02, z0) for x, y in sec()], [(x, y, z0 + .1) for x, y in sec()], [(x, y, z1 - .12) for x, y in sec()], [(x * .985, y - .02, z1) for x, y in sec()]], Y)
    # bonnet, wings, grille
    a.loft([[(-.92, .95, 2.7), (-.92, 1.45, 2.7), (-.8, 1.66, 2.7), (0, 1.74, 2.7), (.8, 1.66, 2.7), (.92, 1.45, 2.7), (.92, .95, 2.7)], [(-.86, .95, 3.7), (-.86, 1.36, 3.7), (-.74, 1.52, 3.7), (0, 1.58, 3.7), (.74, 1.52, 3.7), (.86, 1.36, 3.7), (.86, .95, 3.7)], [(-.8, .95, 4.12), (-.8, 1.25, 4.12), (-.68, 1.38, 4.1), (0, 1.43, 4.1), (.68, 1.38, 4.1), (.8, 1.25, 4.12), (.8, .95, 4.12)]], Y)
    for s in (-1, 1): a.loft([[(s * x, y, z) for x, y in ((.8, .8), (.82, hh), (1.05, hh), (1.17, hh - .1), (1.18, .8))] for z, hh in ((2.66, .95), (2.85, 1.15), (3.2, 1.25), (3.62, 1.22), (3.95, 1.08), (4.12, .92))], Y); a.cyl((s * 1.0, 1.0, 4.02), (s * 1.0, 1.0, 4.11), .115, 'chrome:c9ccd0', 16); a.cyl((s * 1.0, 1.0, 4.09), (s * 1.0, 1.0, 4.13), .095, 'lamp:f3ead0', 16); a.box(s * 1.0, .82, 4.05, .16, .05, .06, 'lamp:e0801a', .008)
    a.box(0, .82, 4.1, 1.28, .5, .08, 'steel:3a3c40', .02); [a.box(0, .87 + i * .07, 4.14, 1.18, .028, .03, 'chrome:b9bcc0', .004) for i in range(6)]; a.box(0, .5, 4.2, 2.4, .26, .12, BK, .025); a.box(0, .52, z0 - .1, 2.4, .26, .12, BK, .025); a.box(0, 1.35, 4.17, .3, .05, .02, 'chrome:c9ccd0', .004)
    a.box(0, .4, -1.2, 1.5, .3, 7.8, 'steel:26272a', .02); a.box(0, 1.72, z1 + .04, 1.96, .82, .05, 'glass:39474f', .02, (-.06, 0, 0)); a.box(0, 1.72, z1 + .075, .05, .8, .03, BK, .004, (-.06, 0, 0)); a.box(0, 2.58, z1 + .02, 1.5, .24, .1, 'paint:16161a', .02); a.text('SCHOOL BUS', 0, 2.7, z1 + .078, .25, 'flat:f2b63a', font='anton', w=1.35); a.text('SCHOOL BUS', 0, 2.66, z0 - .012, .22, 'flat:16161a', (0, pi, 0), 'anton', w=1.3)
    for s in (-1, 1):
        for i, c in ((0, 'd8231c'), (1, 'e8901c')): a.cyl((s * (.86 - i * .02 + (.16 if i == 0 else -.03)), 2.7, z1 - .02), (s * (.86 - i * .02 + (.16 if i == 0 else -.03)), 2.7, z1 + .06), .075, 'lamp:' + c, 14); a.cyl((s * (1.0 - i * .2), 2.62, z0 + .02), (s * (1.0 - i * .2), 2.62, z0 - .05), .075, 'lamp:' + c, 14)
        for y in (.98, 1.34, 1.66): a.box(s * (H + .012), y, -1.2, .03, .075, 7.75, BK, .008)
        for i in range(11): z = z0 + .55 + i * .665; (a.box(s * (H + .004), 1.8, z, .03, .52, .56, BK, .03), a.box(s * (H + .016), 1.84, z, .02, .2, .49, 'glass:3f4d55', .02), a.box(s * (H + .02), 2.065, z, .02, .21, .49, 'glass:4a5961', .02)) if not (s > 0 and i == 10) else None
        a.text('HOOFSTRA UNIFIED PASTURE DISTRICT', s * (H + .03), 1.52, -1.2, .19, 'flat:16161a', (0, s * pi / 2, 0), 'anton', w=5.6); a.text('NO. 13', s * (H + .03), .82, 1.6, .16, 'flat:16161a', (0, s * pi / 2, 0), 'anton'); a.tube([(s * 1.1, 1.4, 3.1), (s * 1.42, 1.75, 3.15), (s * 1.42, 2.1, 3.12)], .014, BK, 5); a.box(s * 1.42, 1.78, 3.13, .2, .34, .04, BK, .02)
        for z in (-3.3,): a.sheet([[(s * (H + .02), .62 + .52 * sin(t), z + .62 * cos(t)) for t in [i / 12 * pi for i in range(13)]], [(s * (H + .06), .62 + .56 * sin(t), z + .67 * cos(t)) for t in [i / 12 * pi for i in range(13)]]], BK); a.ext([(.6 * cos(t), .52 * sin(t)) for t in [i / 12 * pi for i in range(13)]], .02, BK, s * (H + .012), .62, z, plane='zy')
    a.box(H + .01, .7, 2.18, .03, 1.75, .7, BK, .02); [a.box(H + .026, .78, 2.18 + d, .02, 1.58, .3, 'glass:3f4d55', .02) for d in (-.165, .165)]; a.box(0, .75, z0 - .02, .86, 1.75, .04, Y, .02); a.box(0, 1.75, z0 - .045, .66, .55, .02, 'glass:39474f', .03); a.box(.3, 1.35, z0 - .05, .05, .16, .03, 'steel:77797b', .005); [a.box(s * .82, 1.8, z0 - .012, .5, .5, .03, 'glass:39474f', .03) for s in (-1, 1)]; a.text('CAUTION: THIS BUS STOPS AT ALL HAYSTACKS', 0, .98, z0 - .05, .09, 'flat:16161a', (0, pi, 0), 'cond', w=2.0)
    for i in range(7): a.box(0, 2.965, z0 + .9 + i * 1.05, 1.5, .025, .05, Y, .006)
    a.box(0, 2.96, -2.4, .7, .09, .7, 'enamel:e8e2cf', .02); a.cyl((-H - .02, 1.4, 1.4), (-H - .08, 1.4, 1.4), .03, 'steel:77797b', 6); a.ext([(.23 * cos(t), .23 * sin(t)) for t in [(i + .5) / 8 * tau for i in range(8)]], .025, 'paint:c21f1f', -H - .09, 1.4, 1.65, plane='zy'); a.text('WHOA', -H - .106, 1.4, 1.65, .16, 'flat:f1eee6', (0, -pi / 2, 0), 'anton'); a.tube([(.5, .42, -4.8), (.5, .42, -5.35)], .05, 'rust:5b4a3c', 8)
    for n, x, z in (('wheelFL', 1.0, 3.25), ('wheelFR', -1.0, 3.25), ('wheelBL', 1.02, -3.3), ('wheelBR', -1.02, -3.3)): wheel(a, n, x, .47, z, .47, .3)
    return a
@asset
def lockers():
    a = Asset('lockers', 1024, ao=.12, grime=.9); c = ['paint:2f5f7a', 'paint:2f5f7a', 'paint:35677f', 'paint:2b5870']; a.box(0, 0, 0, 1.84, .1, .4, 'plastic:26282a', .004); a.box(0, .1, 0, 1.84, 1.8, .42, c[0], .008)
    for i in range(6):
        x = -.765 + i * .306
        for j, (y, h) in enumerate(((.12, .87), (1.01, .87))):
            m = c[(i * 3 + j) % 4]; a.box(x, y, .216, .292, h, .018, m, .005); [a.box(x, y + h - .11 - k * .028, .2275, .15, .01, .008, 'plastic:15202a', .002) for k in range(4)]; [a.box(x, y + .07 + k * .028, .2275, .15, .01, .008, 'plastic:15202a', .002) for k in range(3)]; a.box(x + .1, y + h * .48, .228, .034, .12, .012, 'steel:8f9296', .004); a.cyl((x + .1, y + h * .45, .235), (x + .1, y + h * .45, .25), .022, 'plastic:1a1b1d', 10); a.box(x, y + h - .045, .227, .05, .022, .004, 'chrome:c9b070', .001); a.text(str(214 + i * 2 + j), x, y + h - .034, .2296, .018, 'flat:1a1a1c', font='cond')
    a.box(-.46, 1.24, .2262, .13, .1, .003, 'paper:e8b9c9', 0, (0, 0, .1)); a.text('PONYSTABLE', .155, .5, .2262, .045, 'flat:e8e0c8', (0, 0, .2), 'marker'); a.text('GO FOALS', -.15, 1.42, .2262, .05, 'flat:e8c23a', (0, 0, -.12), 'marker'); return a
@asset
def trophycase():
    a = Asset('trophycase', 1024, ao=.2, grime=.4); w = 2.4; a.box(0, 0, 0, w, .5, .5, 'varnish:6b3f22', .012); a.box(0, 2.0, 0, w, .22, .5, 'varnish:6b3f22', .012); a.box(0, .5, -.235, w, 1.5, .03, 'cloth:7a1f2c', 0); [a.box(s * (w / 2 - .03), .5, 0, .06, 1.5, .5, 'varnish:6b3f22', .006) for s in (-1, 1)]; a.box(0, .5, .22, .05, 1.5, .05, 'varnish:6b3f22', .006); a.text('HALL OF NEIGHM', 0, 2.11, .252, .15, 'chrome:d9b254', font='anton')
    for y in (1.0, 1.48): a.box(0, y, 0, w - .12, .018, .42, 'glass:9fb6b8', .002)
    g = 'chrome:d9a83c'; R = a.r
    def cup(x, y, k, z=0): a.box(x, y, z, .15 * k, .07 * k, .15 * k, 'varnish:3a2418', .004); a.lathe(x, y + .07 * k, z, [(.05 * k, 0), (.015 * k, .03 * k), (.015 * k, .08 * k), (.05 * k, .11 * k), (.075 * k, .2 * k), (.085 * k, .25 * k), (.075 * k, .245 * k), (.03 * k, .13 * k)], g, 14, cap=False); [a.torus(x + s * .085 * k, y + .24 * k, z, .035 * k, .007 * k, g, 'z', 10, 5) for s in (-1, 1)]
    for x, y, k in ((-1.0, .5, 1.5), (-.62, .5, 1.1), (-.28, .5, 1.3), (.3, .5, 1.7), (.75, .5, 1.1), (1.05, .5, 1.3), (-1.0, 1.02, 1.1), (-.45, 1.02, 1.2), (.62, 1.02, 1.3), (-.8, 1.5, 1.2), (.3, 1.5, 1.1), (.95, 1.5, 1.2)): cup(x, y, k, (R() - .5) * .12)
    for x, y, k, m in ((-.72, 1.018, .17, g), (.25, 1.018, .17, 'chrome:c8cacc'), (.98, 1.018, .15, g), (-.25, 1.498, .17, g)): a.box(x, y, 0, .24, .05, .13, 'varnish:3a2418', .004); s_ = a.at(x, y + .05, 0, pi / 2, k=k); s_.__enter__(); a.horse('rear' if m == g else 'leap', m, None, 420); s_.__exit__(None, None, None)
    a.box(.62, 1.6, -.2, .34, .26, .02, 'varnish:3a2418', .004); a.box(.62, 1.62, -.185, .28, .2, .01, 'paper:c9b48c', 0); a.text('STATE CHAMPS', .62, 1.75, -.178, .035, 'flat:7a1f2c', font='cond'); a.text('HAYBALL \'94', .62, 1.69, -.178, .05, 'flat:26262a', font='anton'); [a.box(s * w / 4, .5, .235, w / 2 - .06, 1.5, .008, 'clear:d9e8ea', 0) for s in (-1, 1)]; [a.ext([(0, 0), (.16, .05), (0, .1)], .004, 'cloth:e8c23a', -w / 2 + .1 + i * .19, 1.9, .225, (0, 0, -pi / 2)) for i in range(6)]; return a
@asset
def hoop():
    a = Asset('hoop', 512, ao=.2); a.tube([(0, 0, -1.2), (0, 2.6, -1.2), (0, 3.25, -.95), (0, 3.4, -.1)], .065, 'paint:2b3036', 10); a.lathe(0, 0, -1.2, [(.2, 0), (.2, .04), (.08, .05)], 'steel:55585a', 12); a.tube([(0, 2.5, -1.2), (0, 3.1, -.1)], .035, 'paint:2b3036', 8); a.box(0, 2.9, 0, 1.8, 1.05, .04, 'enamel:e8e4d8', .012); a.box(0, 2.88, 0, 1.86, .05, .06, 'plastic:2a3a6a', .01)
    for x, y, w, h in ((0, 3.05, .6, .04), (0, 3.46, .6, .04), (-.28, 3.05, .04, .45), (.28, 3.05, .04, .45), (0, 2.93, 1.7, .03), (0, 3.89, 1.7, .03), (-.85, 2.93, .03, .99), (.85, 2.93, .03, .99)): a.box(x, y, .022, w, h, .004, 'flat:c2471c', 0)
    a.torus(0, 3.05, .38, .225, .012, 'paint:d9501c', 'y', 20, 6); a.box(0, 3.0, .09, .12, .1, .14, 'paint:d9501c', .01)
    for i in range(12): # net
        p = lambda q, y, r: (cos(q / 12 * tau) * r, y, .38 + sin(q / 12 * tau) * r)
        for d in (-1, 1): a.tube([p(i, 3.04, .22), p(i + d * .5, 2.92, .18), p(i + d, 2.8, .145), p(i + d * 1.5, 2.68, .12), p(i + d * 2, 2.6, .125)], .006, 'cloth:e8e4d8', 3, cap=False)
    a.text('FOALS', 0, 3.72, .024, .16, 'flat:2a3a6a', font='ops'); return a
@asset
def bleachers():
    a = Asset('bleachers', 1024, ao=.35); w = 6; al = 'steel:a9adb0'
    for i in range(5):
        y, z = .42 + i * .3, -i * .62; a.box(0, y, z, w, .045, .26, al, .008); a.box(0, y + .02, z, w, .006, .2, 'steel:b9bdc0', 0)
        if i: a.box(0, y - .3, z + .02, w, .03, .3, al, .006)
    for x in (-2.8, -1.4, 0, 1.4, 2.8):
        a.tube([(x, 0, .14), (x, .4, .08), (x, 1.62, -2.5)], .025, 'steel:7f8386', 6); a.tube([(x, 0, -2.6), (x, 1.62, -2.5)], .025, 'steel:7f8386', 6); a.tube([(x, .03, .1), (x, .03, -2.6)], .025, 'steel:7f8386', 6); a.tube([(x, 0.03, -1.2), (x, 1.05, -1.3)], .02, 'steel:7f8386', 6)
    for y in (2.0, 2.35, 2.7): a.cyl((-3, y, -2.62), (3, y, -2.62), .018, 'steel:7f8386', 6)
    for x in (-3, -1.5, 0, 1.5, 3): a.cyl((x, 1.55, -2.62), (x, 2.7, -2.62), .02, 'steel:7f8386', 6)
    a.sheet([[(x, y, -2.66) for x in (-3, 0, 3)] for y in (2.0, 2.7)], 'cloth:2a3a6a'); a.text('HOME OF THE FIGHTING FOALS', 0, 2.35, -2.655, .36, 'flat:e8c23a', font='ops', w=5.4); [a.cyl((x, .465 + i * .3, -i * .62 + .02), (x, .6 + i * .3, -i * .62 + .02), .04, 'paper:' + c, 10, .05) for x, i, c in ((-1.8, 1, 'd8262c'), (.9, 3, 'e8e2d2'), (2.1, 2, 'd8262c'))]; return a
@asset
def flagpole():
    a = Asset('flagpole', 512, ao=.25, grime=.6); a.lathe(0, 0, 0, [(.7, 0), (.7, .35), (.62, .42), (.2, .42), (.18, .5), (.1, .52)], 'conc:b0a898', 20); a.cyl((0, .5, 0), (0, 9.6, 0), .075, 'steel:b9bcc0', 12, .04); a.ball(0, 9.7, 0, .12, 'chrome:d9b254', 12, 8); a.cyl((.09, 1.2, 0), (.06, 9.4, 0), .008, 'cloth:e8e4d8', 4)
    f = lambda y0, h, w, m: a.sheet([[(.06 + x * w, y0 + v * h - .16 * x * x - .03 * sin(x * 7), .16 * sin(x * 7 + v * .8) * x) for x in [i / 14 for i in range(15)]] for v in (0, .25, .5, .75, 1)], m)
    f(7.9, 1.35, 2.2, 'cloth:22306a:1b2756'); [a.sheet([[(.06 + x * 2.2, y + (0 if e else .16) - .16 * x * x - .03 * sin(x * 7), .16 * sin(x * 7 + (y - 7.9) / 1.35 * .8) * x + dz) for x in [i / 14 for i in range(15)]] for e in (1, 0)], 'cloth:e8c23a', False) for y in (8.1, 8.95) for dz in (.006,)]; f(6.4, .95, 1.5, 'cloth:e8e2d2'); return a
@asset
def mustang():
    a = Asset('mustang', 1024, ao=.4, grime=.8); a.box(0, 0, 0, 2.4, .3, 3.6, 'conc:b0a898', .03); a.box(0, .3, 0, 2.0, .9, 3.2, 'conc:a39a88', .04); a.box(0, 1.2, 0, 2.2, .16, 3.4, 'conc:b8b0a0', .03)
    with a.at(0, 1.32, .1, k=1.35): a.horse('rear', 'metal:7a5a34:4f6a58', 'metal:5f4628:44594b', 4200, 900)
    for s in (-1, 1): a.box(s * 1.006, .5, 0, .03, .5, 1.9, 'metal:8a6a34', .01); a.text('FIGHTING FOALS', s * 1.024, .84, 0, .25, 'chrome:e0b85a', (0, s * pi / 2, 0), 'anton', w=1.7); a.text('CLASS OF 1887 (HANDS TALL)', s * 1.024, .62, 0, .09, 'chrome:e0b85a', (0, s * pi / 2, 0), 'cond')
    return a
@asset
def volcano():
    a = Asset('volcano', 512, ao=.18, grime=.4); R = a.r; a.box(0, .7, 0, 1.3, .035, .7, 'enamel:c9b48c', .006); [a.tube([(x, .7, z * .28), (x, 0, z * .3)], .018, 'steel:9a9da0', 6) for x in (-.58, .58) for z in (-1, 1)]; a.box(0, .735, 0, .7, .02, .56, 'wood:b08a58', .003); n = 20
    a.loft([[(cos(i / n * tau) * r * (1 + .16 * sin(i * 2.3 + r * 20) * (r > .06)), .755 + y, sin(i / n * tau) * r * .85 * (1 + .16 * cos(i * 3.1 + r * 9) * (r > .06))) for i in range(n)] for r, y in ((.29, 0), (.22, .1), (.15, .2), (.09, .3), (.07, .33), (.045, .31), (.03, .24))], 'clay:6b4a34:4f3626', False)
    for t, L in ((.6, .24), (1.9, .27), (3.4, .2), (4.8, .26)): a.tube([(cos(t) * r * 1.02, .755 + y, sin(t) * r * .87) for r, y in ((.05, .33), (.095, .305), (.155, .205), (.05 + L * .72, .11), (L + .03, .02))], [.022, .025, .024, .028, .035], 'lamp:e2481a', 6)
    a.ball(0, 1.065, 0, (.05, .025, .05), 'lamp:ff7a2a', 10, 6)
    for i, (x, r, c) in enumerate(((-.42, .42, 'e8e2d2'), (.0, 0, 'f0eada'), (.42, -.42, 'e8e2d2'))): a.box(x * 1.0, .74, -.28 + abs(x) * .22, .44, .6, .012, 'paper:' + c, .002, (0, r, 0))
    a.text('VOLCANOS', 0, 1.24, -.272, .11, 'flat:c2301c', font='marker', w=.4); a.text('AND', -.42, 1.24, -.182, .06, 'flat:26262a', (0, .42, 0), 'marker'); a.text('ARE THEY\nHORSES?', -.42, 1.08, -.182, .08, 'flat:2a3a8a', (0, .42, 0), 'marker', w=.36); a.text('NO.', .42, 1.12, -.182, .16, 'flat:26262a', (0, -.42, 0), 'marker'); a.text('3RD PLACE', .5, .73, .352, .05, 'flat:f1e6c0', font='cond'); a.ext([(.05 * cos(t) * (1 if i % 2 else .8), .05 * sin(t) * (1 if i % 2 else .8)) for i, t in enumerate([i / 16 * tau for i in range(16)])], .01, 'cloth:8a5a2a', .3, .7, .36); return a
@asset
def marquee():
    a = Asset('marquee', 512, ao=.3, grime=.6); a.box(0, 0, 0, 3.6, .7, .8, 'clay:8d4a37', .02); a.box(0, .7, 0, 3.8, .1, 1.0, 'conc:c8c0b0', .02); [a.box(s * 1.65, .8, 0, .3, 2.0, .5, 'clay:8d4a37', .015) for s in (-1, 1)]; a.box(0, 2.8, 0, 3.9, .14, .7, 'conc:c8c0b0', .02); a.box(0, .86, 0, 3.0, 1.9, .3, 'plastic:26282c', .015)
    for ry in (0, pi):
        with a.at(ry=ry): a.box(0, .92, .155, 2.86, 1.2, .012, 'lamp:e8e2cc', .002); a.box(0, 2.16, .155, 2.86, .54, .012, 'lamp:22306a', .002); a.text('HOOFSTRA HIGH', 0, 2.43, .163, .32, 'lamp:f2d04a', font='anton', w=2.6); [a.box(0, .92 + i * .3, .163, 2.86, .012, .008, 'plastic:9a9688', 0) for i in range(1, 4)]; [a.text(t, 0, 1.96 - i * .3, .163, .22, 'lamp:1c1c20', font='cond', w=2.7) for i, t in enumerate(('PROM: STALLS AVAILABLE', 'BAKE SALE - OATS ONLY', 'NO SKATING. NO GALLOPING', 'PTA MEETING CANTERED'))]
    return a
@asset
def desk():
    a = Asset('desk', 256, ao=.15); a.box(0, .68, .12, .6, .03, .45, 'varnish:b0834e', .01); a.box(0, .56, .12, .52, .1, .38, 'steel:8f9296', .006); [a.tube([(s * .24, .02, .3), (s * .24, .56, .22), (s * .24, .4, -.1), (s * .2, .4, -.5), (s * .2, .02, -.56)], .014, 'steel:9a9da0', 6) for s in (-1, 1)]; a.box(0, .41, -.4, .4, .03, .38, 'plastic:2f6f86', .015); a.box(0, .58, -.6, .4, .26, .025, 'plastic:2f6f86', .02, (-.15, 0, 0)); a.text('NEIGH', .1, .7115, .1, .06, 'flat:3a2a1c', (-pi / 2, 0, .3), 'marker'); return a
@asset
def bikerack():
    a = Asset('bikerack', 512, ao=.2); P = [(-1.4, 0, 0)]
    for i in range(5): x = -1.4 + i * .56; P += [(x, .7, 0), (x + .06, .8, 0), (x + .22, .8, 0), (x + .28, .7, 0), (x + .28, .16, 0), (x + .34, .08, 0), (x + .5, .08, 0), (x + .56, .16, 0)] if i < 4 else [(x, .7, 0), (x + .06, .8, 0), (x + .22, .8, 0), (x + .28, .7, 0), (x + .28, 0, 0)]
    a.tube(P, .03, 'steel:9a9da0', 8)
    for bx, c in ((-.98, 'b3202c'), (.44, '2f6f4a')): # two bikes
        for z in (-.52, .52): a.torus(bx, .34, z, .31, .018, 'rubber:1c1c1e', 'x', 20, 5); [a.cyl((bx, .34 - cos(t) * .3, z - sin(t) * .3), (bx, .34 + cos(t) * .3, z + sin(t) * .3), .0025, 'steel:b9bcc0', 3) for t in [i / 6 * pi for i in range(6)]]
        m = 'paint:' + c; [a.cyl(p, q, .014, m, 6) for p, q in (((bx, .34, -.52), (bx, .33, -.08)), ((bx, .33, -.08), (bx, .72, -.2)), ((bx, .34, -.52), (bx, .7, -.2)), ((bx, .33, -.08), (bx, .68, .34)), ((bx, .7, -.2), (bx, .74, .33)), ((bx, .34, .52), (bx, .9, .32)))]; a.box(bx, .78, -.22, .12, .05, .24, 'leather:26262a', .02); a.tube([(bx - .26, .92, .26), (bx, .9, .33), (bx + .26, .92, .26)], .012, 'chrome:c8cacc', 6); a.cyl((bx + .04, .33, -.08), (bx + .05, .33, -.08), .08, 'steel:77797b', 12)
    return a
@asset
def waterfountain():
    a = Asset('waterfountain', 256, ao=.15); a.box(0, .75, .17, .46, .16, .34, 'steel:a9adb0', .03); a.box(0, .35, .08, .4, .42, .16, 'steel:8f9296', .015); a.lathe(0, .905, .18, [(.17, 0), (.15, -.01), (.02, -.05)], 'steel:8a8d90', 18, cap=False); a.tube([(.12, .9, .06), (.12, .96, .07), (.1, .98, .11)], .012, 'chrome:c8cacc', 6); a.cyl((0, .83, .335), (0, .83, .355), .025, 'chrome:c8cacc', 10); return a
