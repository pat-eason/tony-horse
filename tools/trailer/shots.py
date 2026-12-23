# What the camera sees in each pre-rendered scene. frame(H, t) sets everything for t seconds in. (Read by cg.py.) Positions are the game's: metres, y up, north is -z.
def mix(a, b, k): return a + (b - a) * k
# 1. dawn. one animal on a barn
def s_wide(): sky(8.6, -2.3, .085, 1, 4.6, 2.2, 6); farm(); fog(.0028, (420, 420, 22), .75); return Horse('stand', (-26, 12.12, -25), math.pi / 2, 40000, .02)
def f_wide(h, t): h.pose(60 + t * 45); k = t / 5; look(Y(-23.5, 1.9, mix(56, 51, k)), Y(-26.9, 11.9, -25), 92, 80, 5.6)
# 2. hooves
def s_hoof(): sky(5, SUNN, .16, 1, 2, 1.3, 3); farm(); fog(.02, (120, 120, 3), .8, col=(1, .82, .6)); return Horse('walk', (-8, 0.02, -8), 0, 170000, .013)
def f_hoof(h, t): h.pose(8 + t * 26); p = h.bone('fL3'); z = -8 + (8 + t * 26) / 60 * 1.5; look(Y(-6.75, .3, z + 2.2), Y(-7.95, .42, z + .35), 55, 2.1, 1.8)
# 3. the eye
def s_eye(): sky(5, SUNN + 38, .13, 1, 2, 1.3, 3); farm(); light('fill', Y(-5, 2.4, 3.5), Y(-8, 1.9, 1), 14, 1.2, (.7, .82, 1)); h = Horse('stand', (-8, 0, 0), 0, 420000, .0085, .24); return h
def f_eye(h, t): h.pose(90 + t * 40); p = h.eye(); look(p + Y(mix(.62, .52, t / 3), .03, .26), p + Y(0, -.004, .004), 100, mix(.67, .58, t / 3), 5.6)
# 4. the drop
def s_drop(): sky(4, SUNN + 180, .16, 1, 2.6, 1.3, 3.5); farm(); fog(.0034, (520, 520, 34), .75); h = Horse('stand', (-36, 9.45, -18.8), 0, 110000, .015); h.root.rotation_mode = 'XYZ'; h.root.rotation_euler = (-math.radians(17), 0, 0); return h
def f_drop(h, t): h.pose(40 + t * 45); k = ease(min(1, t / 4)); look(Y(mix(-37.9, -34.6, k), mix(12.9, 13.6, k), mix(-25.2, -26.2, k)), Y(-35.9, 9.4, -9), 34, 8, 5.6)
# 5. the face
def s_face(): sky(5, SUNN + 40, .17, 1, 2, 1.3, 3); farm(); fog(.007, (200, 200, 12), .75); light('fill', Y(-3.5, 2.6, 5), Y(-8, 1.8, 1), 34, 2.5, (.8, .88, 1)); return Horse('stand', (-8, 0, 0), 0, 300000, .011)
def f_face(h, t): h.pose(150 + t * 40); p = h.bone('head'); look(p + Y(.8, -.42, mix(3.1, 2.8, t / 3)), p + Y(.03, -.31, .25), 70, 2.6, 3.2)
# 6. and then
def s_flip(): sky(6, SUNN, .17, 1, 3.4, 1.3, 3); farm(); fog(.01, (200, 200, 8), .78, col=(1, .84, .64)); return Horse('flip', (0, 0, 0), 0, 170000, .013)
def f_flip(h, t): co = h.pose(18 + t * 15); c = co.mean(0); look(Vector((c[0] + 1.5, c[1] - 4.6, .35 + t * .12)), Vector((c[0], c[1], c[2] + .25)), 30, 4.6, 2.8)
SUNN = 0
SHOTS = {k[2:]: (v, globals()['f_' + k[2:]]) for k, v in list(globals().items()) if k.startswith('s_') and 'f_' + k[2:] in globals()}
