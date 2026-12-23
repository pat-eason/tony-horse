"""Asset kit: model in game space (x right, y up, z towards you), then bake wear, grime, grain and shading into one texture.
blender -b -P tools/assets/build.py -- crate cone ...   -> public/models/<id>.glb"""
import bpy, bmesh, math, os, sys, random, json, contextlib
from mathutils import Vector as V, Matrix as M, Euler
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); FD = ROOT + '/node_modules/@fontsource/'
FONTS = {'anton': 'anton/files/anton-latin-400-normal', 'ops': 'black-ops-one/files/black-ops-one-latin-400-normal', 'marker': 'permanent-marker/files/permanent-marker-latin-400-normal', 'cond': 'barlow-condensed/files/barlow-condensed-latin-700-normal'}
pi, tau, sin, cos = math.pi, math.tau, math.sin, math.cos
lin = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def hexc(h): h = h.lstrip('#'); h = ''.join(c * 2 for c in h) if len(h) == 3 else h; return tuple(lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))
# kind -> game material class, grain (scale, stretch, amount), wear (amount, colour), dirt, fine speckle, base AO strength
K = dict(
  paint=('paint', (3, 1, .10), (.55, '6b6560'), .35, .05, .75), body=('body', (3, 1, .05), (.12, '8a8680'), .4, .03, .75), enamel=('paint', (3, 1, .05), (.12, 'd8d4ca'), .22, .02, .7), plastic=('plastic', (4, 1, .06), (.15, 'cfcabf'), .25, .04, .75),
  wood=('matte', (5, 14, .42), (.35, 'd9b98a'), .35, .10, .8), oldwood=('matte', (6, 18, .6), (.5, 'b3aa9a'), .5, .16, .85), varnish=('paint', (4, 14, .35), (.25, 'd9b98a'), .2, .05, .75),
  metal=('metal', (6, 8, .14), (.3, 'e2e4e6'), .3, .06, .7), chrome=('metal', (5, 1, .04), (.05, 'ffffff'), .15, .02, .6), steel=('steel', (6, 6, .2), (.4, 'c9ccd0'), .4, .09, .8), rust=('matte', (7, 1, .55), (.4, 'a5653a'), .4, .2, .85), galv=('steel', (14, 1, .25), (.2, 'd5d9dc'), .35, .08, .75),
  rubber=('rubber', (8, 1, .15), (.3, '55534f'), .45, .1, .8), cloth=('matte', (9, 1, .16), (.15, 'ffffff'), .2, .12, .8), leather=('plastic', (9, 1, .2), (.4, 'a07850'), .3, .1, .8), straw=('matte', (10, 30, .75), (.3, 'ecd58e'), .3, .3, .9),
  conc=('matte', (5, 1, .22), (.3, 'd8d4ca'), .45, .16, .8), clay=('matte', (5, 1, .2), (.3, 'e0a27c'), .4, .1, .8), leaf=('matte', (6, 3, .4), (.2, 'b5c777'), .1, .15, .7), snow=('matte', (3, 1, .05), (0, 'ffffff'), 0, .03, .5), food=('matte', (8, 1, .3), (0, 'ffffff'), 0, .15, .7), flat=('matte', (4, 1, .03), (0, 'ffffff'), .1, .02, .6), paper=('matte', (4, 1, .05), (.05, 'ffffff'), .12, .03, .5),
  glass=('glass', (3, 1, .05), (0, 'ffffff'), .1, .0, .4), lamp=('lamp', (3, 1, .02), (0, 'ffffff'), 0, 0, .1), clear=('clear', None, None, 0, 0, 0), img=('matte', None, None, .15, 0, .5), imgl=('lamp', None, None, 0, 0, .1), imgg=('paint', None, None, .1, 0, .5))
# relief in metres (grain, fine speckle) and how shiny each class is; both are baked into the second picture
REL = dict(paint=(.0008, .0004), body=(0, .0001), enamel=(.0005, .0002), plastic=(.0003, .0005), wood=(.003, .0008), oldwood=(.007, .0015), varnish=(.0012, .0003), metal=(.0004, .0003), chrome=(0, 0), steel=(.0012, .0008), rust=(.005, .003), galv=(.0008, .0006), rubber=(.001, .0014), cloth=(.004, .0022), leather=(.002, .0022), straw=(.016, .004), conc=(.003, .0028), clay=(.0016, .0014), leaf=(.004, .001), snow=(.01, .003), food=(.004, .002), flat=(0, 0), paper=(.0006, .0002))
ROUGH = dict(body=.28, paint=.42, plastic=.55, matte=.9, steel=.46, metal=.26, glass=.07, rubber=.88, lamp=.3)
fine = lambda n: n if n < 8 else round(n * 1.5)
class Asset:
    def __init__(s, id, tex=512, grime=1, seed=1, ao=.35, samples=28, smooth=42):
        s.id, s.tex, s.grime, s.ao, s.samples, s.smooth = id, min(1024, tex * 2), grime, ao, samples, smooth; s.nodes = {'': (V((0, 0, 0)), [])}; s.cur = ''; s.alt = {}; s.xf = [M.Identity(4)]; s.R = random.Random(seed); s.r = s.R.random
    @contextlib.contextmanager
    def at(s, x=0, y=0, z=0, ry=0, rx=0, rz=0, k=1): s.xf.append(s.xf[-1] @ M.Translation((x, y, z)) @ Euler((rx, ry, rz), 'YXZ').to_matrix().to_4x4() @ (M.Diagonal((*(k if isinstance(k, tuple) else (k, k, k)), 1)))); yield; s.xf.pop()
    @contextlib.contextmanager
    def node(s, name, x=0, y=0, z=0):
        o = s.cur; s.nodes.setdefault(name, (s.xf[-1] @ V((x, y, z)), [])); s.cur = name; yield; s.cur = o
    def add(s, vs, fs, mat, sm=True, uv=None, vc=None):
        """vs in local space; grain follows the longest side of the part"""
        P = [V(v) for v in vs]; lo = [min(p[i] for p in P) for i in range(3)]; hi = [max(p[i] for p in P) for i in range(3)]; ax = sorted(range(3), key=lambda i: lo[i] - hi[i]); off = V((s.r() * 40, s.r() * 40, s.r() * 40)); L = [V((p[ax[0]], p[ax[1]], p[ax[2]])) + off for p in P]; X = s.xf[-1]; W = [X @ p for p in P]
        if X.determinant() < 0: fs = [f[::-1] for f in fs]; uv = [u[::-1] for u in uv] if uv else None
        s.nodes[s.cur][1].append((W, fs, mat, L, sm, uv, s.r(), vc)); return s
    def _bm(s, bm, mat, sm=True): bm.verts.index_update(); s.add([v.co[:] for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], mat, sm); bm.free(); return s
    def box(s, x, y, z, w, h, d, mat, b=.008, r=(0, 0, 0), seg=2, taper=1):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts: k = taper if v.co.y > 0 else 1; v.co = V((v.co.x * w * k, v.co.y * h, v.co.z * d * k))
        b = min(b, w * .3, h * .3, d * .3)
        if b > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, affect='EDGES', profile=.6)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        with s.at(x, y + h / 2, z, r[1], r[0], r[2]): s._bm(bm, mat)
        return s
    def loft(s, rings, mat, cap=True, sm=True, closed=False, flip=False):
        n = len(rings[0]); k = len(rings); vs = [p for r in rings for p in r]; fs = []
        for j in range(k if closed else k - 1):
            for i in range(n): a, b = j * n, ((j + 1) % k) * n; fs.append([a + i, a + (i + 1) % n, b + (i + 1) % n, b + i])
        if cap and not closed: fs += [list(range(n))[::-1], [(k - 1) * n + i for i in range(n)]]
        bm = bmesh.new(); B = [bm.verts.new(v) for v in vs]
        for f in fs:
            q = []; [q.append(B[i]) for i in f if B[i] not in q]
            if len(q) > 2:
                try: bm.faces.new(q)
                except ValueError: pass
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        if flip: bmesh.ops.reverse_faces(bm, faces=bm.faces)
        return s._bm(bm, mat, sm)
    def lathe(s, x, y, z, prof, mat, n=16, axis='y', cap=True, sm=True, a0=0, flip=False):
        """prof: [(radius, along), ...]"""
        n = fine(n)
        def pt(r, t, i): a = a0 + i / n * tau; u, w = cos(a) * r, sin(a) * r; return {'y': (u, t, w), 'x': (t, u, w), 'z': (u, w, t)}[axis]
        with s.at(x, y, z): return s.loft([[pt(max(r, 1e-4), t, i) for i in range(n)] for r, t in prof], mat, cap, sm, flip=flip)
    def cyl(s, p, q, r, mat, n=14, r2=None, cap=True, b=0):
        n = fine(n); p, q = V(p), V(q); d = q - p; L = d.length; w = d / L; u = (V((1, 0, 0)) if abs(w.y) > .9 else V((0, 1, 0))).cross(w).normalized(); v = w.cross(u); r2 = r if r2 is None else r2; R = [(0, r), (L, r2)] if not b else [(0, r - b), (b, r), (L - b, r2), (L, r2 - b)]
        return s.loft([[p + w * t + (u * cos(i / n * tau) + v * sin(i / n * tau)) * k for i in range(n)] for t, k in R], mat, cap)
    def tube(s, pts, r, mat, n=8, closed=False, cap=True):
        n = fine(n); P = [V(p) for p in pts]; k = len(P); rows = []; u = None
        for i, p in enumerate(P):
            w = (P[(i + 1) % k] - P[i - 1]) if closed else (P[min(i + 1, k - 1)] - P[max(i - 1, 0)]); w.normalize(); u = (V((1, 0, 0)) if abs(w.y) > .9 else V((0, 1, 0))).cross(w) if u is None else u - w * u.dot(w); u.normalize(); v = w.cross(u); q = r[i] if isinstance(r, (list, tuple)) else r; rows.append([p + (u * cos(j / n * tau) + v * sin(j / n * tau)) * q for j in range(n)])
        return s.loft(rows, mat, cap, closed=closed)
    def torus(s, x, y, z, R, r, mat, axis='y', n=20, m=8, a=(0, tau)):
        n = fine(n); full = abs(a[1] - a[0] - tau) < 1e-6; N = n if full else n + 1; T = [a[0] + (a[1] - a[0]) * i / n for i in range(N)]; f = {'y': lambda t: (cos(t) * R, 0, sin(t) * R), 'x': lambda t: (0, cos(t) * R, sin(t) * R), 'z': lambda t: (cos(t) * R, sin(t) * R, 0)}[axis]
        with s.at(x, y, z): return s.tube([f(t) for t in T], r, mat, m, closed=full)
    def ball(s, x, y, z, r, mat, n=12, m=8, rot=(0, 0, 0), half=False):
        m = fine(m); R = r if isinstance(r, tuple) else (r, r, r); a0 = 0 if half else -pi / 2; prof = [(cos(a0 + (pi / 2 - a0) * i / m), sin(a0 + (pi / 2 - a0) * i / m)) for i in range(m + 1)]
        with s.at(x, y, z, rot[1], rot[0], rot[2], k=R): return s.lathe(0, 0, 0, prof, mat, n)
    def ext(s, poly, d, mat, x=0, y=0, z=0, r=(0, 0, 0), b=0, plane='xy'):
        """polygon in xy (or zy) pushed through depth d, centred"""
        bm = bmesh.new(); A = [bm.verts.new((p[0], p[1], -d / 2)) for p in poly]; B = [bm.verts.new((p[0], p[1], d / 2)) for p in poly]; n = len(poly); bm.faces.new(A[::-1]); bm.faces.new(B); [bm.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i])) for i in range(n)]
        if b: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6 or len(poly) < 9], offset=b, segments=1, affect='EDGES')
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        with s.at(x, y, z, r[1] + (-pi / 2 if plane == 'zy' else 0), r[0], r[2]): s._bm(bm, mat)
        return s
    def sheet(s, rows, mat, double=True, sm=True):
        n = len(rows[0]); vs = [p for r in rows for p in r]; fs = [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(len(rows) - 1) for i in range(n - 1)]; s.add(vs, fs, mat, sm)
        if double: s.add(vs, [f[::-1] for f in fs], mat, sm)
        return s
    def text(s, t, x, y, z, size, mat, r=(0, 0, 0), font='anton', ext=0, res=None, w=None):
        res = res or (1 if size < .15 else 2)
        c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.font = bpy.data.fonts.load(FD + FONTS[font] + '.woff', check_existing=True); c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = ext; c.resolution_u = res; o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me = o.to_mesh(); k = 1
        if w and me.vertices: xs = [v.co.x for v in me.vertices]; k = min(1, w / (max(xs) - min(xs)))
        with s.at(x, y, z, r[1], r[0], r[2], k): s.add([v.co[:] for v in me.vertices], [list(p.vertices) for p in me.polygons], mat, False)
        o.to_mesh_clear(); bpy.data.objects.remove(o); return s
    def img(s, path, x, y, z, w, h, r=(0, 0, 0), kind='img', uv=(0, 0, 1, 1)):
        a, b, c, d = uv
        with s.at(x, y, z, r[1], r[0], r[2]): return s.add([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [[0, 1, 2, 3]], f'{kind}:{path}', False, [[(a, b), (c, b), (c, d), (a, d)]])
    def meta(s, el, mat, res=.05, tris=None, sm=True):
        """soft organic mass from ellipsoids: (x,y,z, rx,ry,rz [, rotation])"""
        mb = bpy.data.metaballs.new('m'); mb.resolution = res; mb.threshold = .3; o = bpy.data.objects.new('m', mb); bpy.context.scene.collection.objects.link(o)
        for e in el:
            q = mb.elements.new(type='ELLIPSOID'); q.co = e[:3]; k = 1.38; q.size_x, q.size_y, q.size_z = [a * k for a in e[3:6]]; q.radius = 1
            if len(e) > 6: q.rotation = Euler(e[6]).to_quaternion()
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        if tris and len(me.polygons):
            bm.to_mesh(me); bm.free(); q = bpy.data.objects.new('q', me); bpy.context.scene.collection.objects.link(q); dm = q.modifiers.new('d', 'DECIMATE'); dm.ratio = min(1, tris / sum(len(p.vertices) - 2 for p in me.polygons)); bpy.context.view_layer.update(); me2 = bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); bm = bmesh.new(); bm.from_mesh(me2); bpy.data.objects.remove(q)
        return s._bm(bm, mat, sm)
    def mesh(s, P, I, mat, tris=None, weld=1e-4):
        me = bpy.data.meshes.new('q'); me.from_pydata([tuple(map(float, p)) for p in P], [], [tuple(map(int, i)) for i in I]); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=weld)
        if tris: bm.to_mesh(me); bm.free(); q = bpy.data.objects.new('q', me); bpy.context.scene.collection.objects.link(q); dm = q.modifiers.new('d', 'DECIMATE'); dm.ratio = min(1, tris / max(1, len(me.polygons))); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); bm = bmesh.new(); bm.from_mesh(me); bpy.data.objects.remove(q)
        return s._bm(bm, mat)
    def horse(s, pose, mat, mane=None, tris=2600, hair=700):
        """the game's own horse, frozen in a pose (tools/assets/horse/*.npz)"""
        d = np.load(ROOT + f'/tools/assets/horse/{pose}.npz'); s.mesh(d['bp'], d['bi'], mat, tris)
        if mane: s.mesh(d['hp'], d['hi'], mane, hair)
        return d
    # ------------------------------------------------------------------ materials
    def shader(s, key, img):
        kind, _, arg = key.partition(':'); cls, grain, wear, dirt, speck, aos = K[kind]; m = bpy.data.materials.new(key); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new
        def N(k, **kw):
            n = t.nodes.new(k); [setattr(n, a, b) for a, b in kw.items()]; return n
        o = N('ShaderNodeOutputMaterial'); e = N('ShaderNodeEmission'); L(e.outputs[0], o.inputs[0])
        def put(v, sock, three=False):
            if isinstance(v, bpy.types.NodeSocket): L(v, sock)
            else: sock.default_value = (*v, 1) if three else v
        def mix(f, a, b, mode='MIX'): q = N('ShaderNodeMix', data_type='RGBA', blend_type=mode); put(f, q.inputs[0]); put(a, q.inputs[6], True); put(b, q.inputs[7], True); return q.outputs[2]
        def mth(op, a, b=0, cl=False): q = N('ShaderNodeMath', operation=op, use_clamp=cl); put(a, q.inputs[0]); put(b, q.inputs[1]); return q.outputs[0]
        def rng(v, a, b, c=0, d=1):
            q = N('ShaderNodeMapRange', clamp=True); L(v, q.inputs[0]); [setattr(q.inputs[i + 1], 'default_value', x) for i, x in enumerate((a, b, c, d))]; return q.outputs[0]
        def grey(k): q = N('ShaderNodeCombineColor'); [L(k, q.inputs[i]) for i in range(3)]; return q.outputs[0]
        at = N('ShaderNodeAttribute', attribute_name='loc'); rn = N('ShaderNodeAttribute', attribute_name='rnd')
        def scaled(k): v = N('ShaderNodeVectorMath', operation='MULTIPLY'); L(at.outputs[1], v.inputs[0]); v.inputs[1].default_value = k; return v.outputs[0]
        def noise(sc, st=1, det=4, rough=.6): q = N('ShaderNodeTexNoise'); q.inputs['Detail'].default_value = det; q.inputs['Roughness'].default_value = rough; q.inputs['Scale'].default_value = 1; L(scaled((sc, sc * st, sc * st)), q.inputs['Vector']); return q.outputs[0]
        if kind.startswith('img'):
            q = N('ShaderNodeTexImage'); q.image = bpy.data.images.load(arg if arg.startswith('/') else ROOT + '/public/' + arg, check_existing=True); u = N('ShaderNodeUVMap', uv_map='src'); L(u.outputs[0], q.inputs[0]); col = mix(q.outputs[1], hexc('e8e4da'), q.outputs[0])
        else:
            if arg == 'vc': vq = N('ShaderNodeAttribute', attribute_name='vc').outputs[1]; cs = [(.5, .45, .4)]; col = mix(rng(noise(1.7, 1, 3), .35, .7), vq, mix(1, vq, (.86, .86, .86), 'MULTIPLY'))
            else: cs = [hexc(h) for h in arg.split(':')]; col = mix(rng(noise(1.7, 1, 3), .35, .7), cs[0], cs[1] if len(cs) > 1 else [c * .86 for c in cs[0]])
            col = mix(1, col, grey(rng(noise(grain[0], grain[1], 6), .3, .7, 1 - grain[2], 1 + grain[2] * .45)), 'MULTIPLY')
            if kind in ('wood', 'oldwood', 'varnish'): # growth rings, and each board its own shade
                w = N('ShaderNodeTexWave', wave_type='BANDS', bands_direction='Y'); L(scaled((1.2, 26, 26)), w.inputs[0]); w.inputs['Distortion'].default_value = 5; w.inputs['Detail'].default_value = 3; w.inputs['Detail Scale'].default_value = 1.2; col = mix(rng(w.outputs[1], .55, .95, 0, .5), col, [c * .42 for c in cs[0]]); col = mix(1, col, grey(rng(rn.outputs[2], 0, 1, .72, 1.16)), 'MULTIPLY')
            if speck: col = mix(1, col, grey(rng(noise(60, 1, 2, .8), .3, .7, 1 - speck, 1 + speck)), 'MULTIPLY')
            if wear[0] and s.grime:
                bv = N('ShaderNodeBevel', samples=6); bv.inputs[0].default_value = s.ao * .035; ge = N('ShaderNodeNewGeometry'); dt = N('ShaderNodeVectorMath', operation='DOT_PRODUCT'); L(bv.outputs[0], dt.inputs[0]); L(ge.outputs['Normal'], dt.inputs[1]); wm = mth('MULTIPLY', rng(dt.outputs['Value'], .995, .93), rng(noise(9, 1, 5, .75), .46, .62), True); col = mix(mth('MULTIPLY', wm, wear[0] * s.grime), col, hexc(wear[1]))
            if kind in ('paint', 'steel', 'rust', 'galv') and s.grime: col = mix(mth('MULTIPLY', rng(noise(5, 1, 7, .8), .62, .7), .55 * s.grime if kind != 'rust' else .5), col, hexc('6e3f22'))
        ao = N('ShaderNodeAmbientOcclusion', samples=16); ao.inputs['Distance'].default_value = s.ao; A = ao.outputs[1]
        if dirt and s.grime:
            col = mix(mth('MULTIPLY', mth('MULTIPLY', rng(A, .75, .2), rng(noise(4, 1, 6, .7), .3, .6, .4, 1)), dirt * 1.5 * s.grime, True), col, hexc('3b2f24')); gp = N('ShaderNodeNewGeometry'); xy = N('ShaderNodeSeparateXYZ'); L(gp.outputs['Position'], xy.inputs[0]); low = mth('MULTIPLY', rng(xy.outputs[2], .5, 0), rng(noise(6, 1, 5), .35, .65, .2, 1)); col = mix(mth('MULTIPLY', low, dirt * .55 * s.grime), col, hexc('7a6a55'))
        col = mix(1, col, grey(rng(A, 0, 1, 1 - aos, 1)), 'MULTIPLY'); L(col, e.inputs[0])
        rel = REL.get(kind, (0, 0)); hs = []
        if rel[0]: hs.append(mth('MULTIPLY', noise(grain[0] * 2.2, grain[1], 6, .7), rel[0] * 2))
        if rel[1]: hs.append(mth('MULTIPLY', noise(85, 1, 3, .75), rel[1] * 2))
        if kind in ('wood', 'oldwood', 'varnish'): hs.append(mth('MULTIPLY', rng(w.outputs[1], .5, .95), -rel[0] * .7))
        if kind in ('cloth', 'leather'): v1 = N('ShaderNodeTexVoronoi'); L(scaled((130, 130, 130)), v1.inputs[0]); hs.append(mth('MULTIPLY', v1.outputs[0], -rel[1]))
        if kind in ('paint', 'steel', 'rust', 'galv') and s.grime: hs.append(mth('MULTIPLY', rng(noise(5, 1, 7, .8), .6, .68), -.0012))
        tot = None
        for h in hs: tot = h if tot is None else mth('ADD', tot, h)
        ed = N('ShaderNodeBevel', samples=8); ed.inputs[0].default_value = s.ao * .03; pb = N('ShaderNodeBsdfPrincipled'); nout = ed.outputs[0]
        if tot is not None: bu = N('ShaderNodeBump'); bu.inputs['Strength'].default_value = .85; bu.inputs['Distance'].default_value = 1; L(tot, bu.inputs['Height']); L(nout, bu.inputs['Normal']); nout = bu.outputs[0]
        L(nout, pb.inputs['Normal']); ro = ROUGH.get(cls, .8); rv = mth('ADD', ro, mth('MULTIPLY', mth('SUBTRACT', noise(3.2, 1, 6, .7), .5), .5 if cls in ('steel', 'paint', 'plastic', 'metal', 'body') else .2))
        if dirt and s.grime: rv = mth('ADD', rv, mth('MULTIPLY', rng(A, .8, .3), .35 * dirt * s.grime))
        if kind in ('paint', 'steel', 'rust', 'galv') and s.grime: rv = mth('ADD', rv, mth('MULTIPLY', rng(noise(5, 1, 7, .8), .62, .7), .3))
        e2 = N('ShaderNodeEmission'); L(grey(mth('MAXIMUM', mth('MINIMUM', rv, 1), .04)), e2.inputs[0]); s.alt[m.name] = (o, pb, e2)
        i = N('ShaderNodeTexImage'); i.image = img; t.nodes.active = i; i.select = True; return m
    # ------------------------------------------------------------------ build
    def build(s, out=None):
        sc = bpy.context.scene; [bpy.data.objects.remove(o) for o in list(sc.collection.objects)]; img = bpy.data.images.new(s.id, s.tex, s.tex, alpha=False); img.colorspace_settings.name = 'sRGB'; mats = {}; obs = []; tris = 0; G = lambda p: V((p[0], -p[2], p[1]))
        for name, (piv, parts) in s.nodes.items():
            for clear in (False, True):
                P = [p for p in parts if p[2].startswith('clear') == clear]
                if not P: continue
                vs, fs, mi, loc, rnd, sm, uvs, keys, vcs = [], [], [], [], [], [], [], [], []
                for (W, F, mat, Lc, smo, uv, r, vc) in P:
                    b = len(vs); vs += [G(w - piv) for w in W]; loc += Lc; rnd += [r] * len(W); vcs += vc or [(1, 1, 1)] * len(W)
                    if mat not in keys: keys.append(mat)
                    k = keys.index(mat)
                    for j, f in enumerate(F): fs.append([b + i for i in f]); mi.append(k); sm.append(smo); uvs += uv[j] if uv else [(0, 0)] * len(f)
                me = bpy.data.meshes.new(name or s.id); me.from_pydata(vs, [], fs); me.polygons.foreach_set('material_index', mi); me.polygons.foreach_set('use_smooth', sm); a = me.attributes.new('loc', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', [c for v in loc for c in v]); a = me.attributes.new('rnd', 'FLOAT', 'POINT'); a.data.foreach_set('value', rnd); a = me.attributes.new('vc', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', [c for v in vcs for c in v]); me.uv_layers.new(name='UVMap'); u = me.uv_layers.new(name='src'); u.data.foreach_set('uv', [c for q in uvs for c in q]); me.uv_layers.active_index = 0; me.uv_layers[0].active_render = True
                for k in keys:
                    if k not in mats: mats[k] = bpy.data.materials.new('clear') if clear else s.shader(k, img)
                    me.materials.append(mats[k])
                me.validate(); o = bpy.data.objects.new((name or s.id) + ('_clear' if clear else ''), me); o.location = G(piv); sc.collection.objects.link(o); obs.append((o, keys, clear)); tris += sum(len(p.vertices) - 2 for p in me.polygons)
        bk = [o for o, k, c in obs if not c]
        for o, k, c in obs: o.hide_render = c
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in bk]; bpy.context.view_layer.objects.active = bk[0]
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=1.2 / s.tex, correct_aspect=False, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
        sc.cycles.samples = s.samples; bpy.ops.object.bake(type='EMIT', margin=6, use_clear=True)
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(s.smooth))
        for o in bk: w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
        def second(name, pick, kind, smp):
            im = bpy.data.images.new(name, s.tex, s.tex, alpha=False); im.colorspace_settings.name = 'Non-Color'
            for mm in mats.values():
                if mm.name not in s.alt: continue
                o_, pb, e2 = s.alt[mm.name]; t = mm.node_tree; t.links.new((pb, e2)[pick].outputs[0], o_.inputs[0]); t.nodes.active.image = im
            sc.cycles.samples = smp; bpy.ops.object.bake(type=kind, margin=6, use_clear=True); a = np.empty(s.tex * s.tex * 4, 'f'); im.pixels.foreach_get(a); return im, a
        nim, na = second(s.id + '_n', 0, 'NORMAL', 10); _, ra = second(s.id + '_r', 1, 'EMIT', 4); na[2::4] = ra[0::4]; nim.pixels.foreach_set(na); nim.update(); nim.pack()
        cls = {}
        def final(k):
            c = K[k.split(':')[0]][0]; key = k if c == 'clear' else c
            if key in cls: return cls[key]
            m = cls[key] = bpy.data.materials.new(c); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
            if c == 'clear': b.inputs[0].default_value = (*hexc(k.split(':')[1]), 1)
            else: i = m.node_tree.nodes.new('ShaderNodeTexImage'); i.image = img; m.node_tree.links.new(i.outputs[0], b.inputs[0]); j = m.node_tree.nodes.new('ShaderNodeTexImage'); j.image = nim; q = m.node_tree.nodes.new('ShaderNodeNormalMap'); m.node_tree.links.new(j.outputs[0], q.inputs['Color']); m.node_tree.links.new(q.outputs[0], b.inputs['Normal'])
            return m
        for o, keys, c in obs:
            me = o.data; idx = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('material_index', idx); F = [final(k) for k in keys]; U = list(dict.fromkeys(F)); idx = np.array([U.index(f) for f in F], np.int32)[idx]; me.materials.clear(); [me.materials.append(m) for m in U]; me.polygons.foreach_set('material_index', idx); me.uv_layers.remove(me.uv_layers['src']); [me.attributes.remove(me.attributes[a]) for a in ('loc', 'rnd', 'vc')]; o.hide_render = False; o.select_set(True)
        p = (out or ROOT + '/public/models') + f'/{s.id}.glb'; img.pack(); bpy.ops.export_scene.gltf(filepath=p, use_selection=True, export_apply=True, export_image_format='JPEG', export_image_quality=82, export_animations=False, export_yup=True, export_attributes=False)
        lo = V((9e9,) * 3); hi = -lo
        for o, *_ in obs:
            for v in o.data.vertices: q = v.co + o.location; lo = V(map(min, lo, q)); hi = V(map(max, hi, q))
        print(f'BUILT {s.id} {tris} tris {os.path.getsize(p) // 1024} KB size {hi.x - lo.x:.2f} x {hi.z - lo.z:.2f} x {hi.y - lo.y:.2f}', flush=True)
def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.use_adaptive_sampling = False; S.view_settings.view_transform = 'Standard'; S.render.bake.use_selected_to_active = False
    try: P = bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type = 'METAL'; P.get_devices(); [setattr(d, 'use', d.type != 'CPU') for d in P.devices]; S.cycles.device = 'GPU'
    except Exception as e: print('cpu', e)
