# The pre-rendered scenes: the game's own farm and horse, lit like a film, with real strands for the coat.
#   blender -b -P tools/trailer/cg.py -- <work folder> <shot> <first> <last> [samples] [scale %]
# The work folder holds farm.json/.bin (tools/export-stage.mjs) and walk/stand/flip.glb (horse-out.js). Frames land in <work>/<shot>/0001.png ...
import bpy, sys, json, os, math, time, numpy as np
from mathutils import Vector, Matrix, noise
a = sys.argv[sys.argv.index('--') + 1:]; W, shot, F0, F1 = a[0], a[1], int(a[2]), int(a[3]); SAMP = int(a[4]) if len(a) > 4 else 64; PCT = int(a[5]) if len(a) > 5 else 100; ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); FPS = 30
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles; R = S.render
try: P = bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type = 'METAL'; P.get_devices(); [setattr(d, 'use', d.type != 'CPU') for d in P.devices]; C.device = 'GPU'
except Exception as e: print('cpu', e)
C.samples = SAMP; C.use_adaptive_sampling = True; C.adaptive_threshold = 0.03; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'
try: C.denoising_use_gpu = True
except Exception: pass
C.max_bounces = 6; C.diffuse_bounces = 2; C.glossy_bounces = 2; C.transmission_bounces = 2; C.volume_bounces = 0; C.transparent_max_bounces = 24; C.sample_clamp_indirect = 4; C.caustics_reflective = C.caustics_refractive = False; C.seed = 7
R.resolution_x, R.resolution_y, R.resolution_percentage = 1920, 816, PCT; R.image_settings.file_format = 'PNG'; R.image_settings.color_depth = '16'; R.use_persistent_data = True; R.fps = FPS; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.cycles_curves.shape = 'RIBBONS'
yup = lambda v: np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1)   # the game is y-up, Blender z-up
Y = lambda x, y, z: Vector((x, -z, y))
def tree(m): m.use_nodes = True; return m.node_tree
def pbr(name, col=(.5, .5, .5), rough=.7, metal=0, tex=None, size=2.5, tint=False, nstr=1.0, spec=.4):
    m = bpy.data.materials.new(name); t = tree(m); b = t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Base Color'].default_value = (*col, 1)
    if tex:
        p = f'{ROOT}/public/tex/env/{tex}.jpg'; g = t.nodes.new('ShaderNodeNewGeometry'); s = t.nodes.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; s.inputs['Scale'].default_value = 1 / size; t.links.new(g.outputs['Position'], s.inputs[0])
        def img(path, data=False): n = t.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(path, check_existing=True); n.projection = 'BOX'; n.projection_blend = .15; t.links.new(s.outputs[0], n.inputs[0]); n.image.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; return n
        n = img(p); o = n.outputs[0]
        if tint: v = t.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'tint'; x = t.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; t.links.new(o, x.inputs[6]); t.links.new(v.outputs[0], x.inputs[7]); o = x.outputs[2]
        t.links.new(o, b.inputs['Base Color']); w = t.nodes.new('ShaderNodeRGBToBW'); t.links.new(n.outputs[0], w.inputs[0]); k = t.nodes.new('ShaderNodeBump'); k.inputs['Strength'].default_value = .55 * nstr; k.inputs['Distance'].default_value = .02; t.links.new(w.outputs[0], k.inputs['Height']); t.links.new(k.outputs[0], b.inputs['Normal'])
    return m
def mesh(name, co, tris, mat, smooth=False, attrs={}):
    me = bpy.data.meshes.new(name); me.vertices.add(len(co)); me.vertices.foreach_set('co', np.asarray(co, np.float32).ravel()); n = len(tris); me.loops.add(n * 3); me.loops.foreach_set('vertex_index', np.asarray(tris, np.int32).ravel()); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n * 3, 3, dtype=np.int32)); me.update(calc_edges=True)
    if smooth: me.polygons.foreach_set('use_smooth', np.ones(n, bool))
    for k, v in attrs.items(): at = me.color_attributes.new(k, 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([v, np.ones((len(v), 1))], 1).astype(np.float32).ravel())
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o); me.materials.append(mat); return o
# ---------------------------------------------------------------- the farm
HAS = {f[:-4] for f in os.listdir(f'{ROOT}/public/tex/env') if f.endswith('.jpg') and not f.endswith('_n.jpg')}; SIZE = dict(grass=5, dirt=5, soil=4, concrete=4, planks=2.6, greywood=2.6, barnred=3, whitewood=2.5, shingle=3.2, siding=3, brick=2, rusttin=2, hay=1.5, bark=1.4, stone=2)
def farm():
    D = json.load(open(f'{W}/farm.json')); raw = np.fromfile(f'{W}/farm.bin', np.float32); mats = {}
    for i, g in enumerate(D['groups']):
        n = g['n']; o = g['off'] // 4; pos = raw[o:o + n * 3].reshape(-1, 3); col = raw[o + n * 5:o + n * 8].reshape(-1, 3); nm = g['name']
        if nm in ('sign', 'art', 'glowsign'): continue
        if nm not in mats: mats[nm] = pbr(nm, g['col'], .45 if 'steel' in nm or nm in ('tin', 'brass', 'paintmetal') else .8, .8 if nm in ('steel', 'darksteel', 'tin', 'brass') else 0, nm if nm in HAS else 'grass' if nm == 'hill' else 'hay' if nm == 'wheat' else None, SIZE.get(nm, 8 if nm == 'hill' else 3), True)
        mesh(f'{nm}{i}', yup(pos), np.arange(n).reshape(-1, 3), mats[nm], attrs={'tint': col})
    # trees: a trunk is already in the farm; the crowns are thousands of photographed leaves
    lm = bpy.data.materials.new('leaf'); t = tree(lm); b = t.nodes['Principled BSDF']; n = t.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(f'{ROOT}/public/tex/env/leaf_oak.png'); t.links.new(n.outputs[0], b.inputs['Base Color']); t.links.new(n.outputs[1], b.inputs['Alpha']); b.inputs['Roughness'].default_value = .6; b.inputs['Transmission Weight'].default_value = 0
    rng = np.random.default_rng(3)
    for k, q in enumerate(D['blobs']):
        N = 420; d = rng.normal(size=(N, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; rr = rng.uniform(.55, 1, N)[:, None]; r = q['r']; c = np.array([q['p'][0], q['p'][1] + q['h'], q['p'][2]]); p = c + d * rr * np.array([r, r * (q.get('sq') or 1), r]) * 1.05; u = rng.normal(size=(N, 3)); u /= np.linalg.norm(u, axis=1)[:, None]; v = np.cross(u, rng.normal(size=(N, 3))); v /= np.linalg.norm(v, axis=1)[:, None]; s = rng.uniform(.5, .95, N)[:, None] * min(1.2, r * .42)
        co = np.stack([p - u * s - v * s, p + u * s - v * s, p + u * s + v * s, p - u * s + v * s], 1).reshape(-1, 3); i = np.arange(N)[:, None] * 4; o = mesh(f'crown{k}', yup(co), np.concatenate([i + [0, 1, 2], i + [0, 2, 3]], 1).reshape(-1, 3), lm); uv = o.data.uv_layers.new(name='uv'); q4 = np.array([[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]], np.float32); uv.data.foreach_set('uv', np.tile(q4, (N, 1)).ravel())
    lib = {}
    for q in D['models']:
        f = f"{ROOT}/public/models/{q['id']}.glb"
        if not os.path.exists(f): continue
        if q['id'] not in lib: was = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); new = [o for o in bpy.data.objects if o not in was]; c = bpy.data.collections.new(q['id']); [(c.objects.link(o), [k.objects.unlink(o) for k in list(o.users_collection) if k != c]) for o in new]; lib[q['id']] = c
        e = bpy.data.objects.new(q['id'], None); e.instance_type = 'COLLECTION'; e.instance_collection = lib[q['id']]; e.location = Y(*q['p']); e.rotation_euler = (0, 0, q['r']); e.scale = [q['k']] * 3; S.collection.objects.link(e)
# ---------------------------------------------------------------- the horse
class Horse:
    def __init__(s, clip, at=(0, 0, 0), ry=0, strands=170000, length=.013, near=None):
        was = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{W}/{clip}.glb'); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o not in was and o.name.startswith('Icosphere')]; s.ob = [o for o in bpy.data.objects if o not in was]; root = bpy.data.objects.new('horse', None); S.collection.objects.link(root); [setattr(o, 'parent', root) for o in s.ob if o.parent is None]; root.location = Y(*at); root.rotation_euler = (0, 0, ry); s.root = root; s.arm = next(o for o in s.ob if o.type == 'ARMATURE')
        s.skin = max((o for o in s.ob if o.type == 'MESH' and o.data.materials and o.data.materials[0].name.startswith('skin')), key=lambda o: len(o.data.vertices)); s.hair = next(o for o in s.ob if o.type == 'MESH' and o.data.materials and o.data.materials[0].name.startswith('hair')); s.looks(); s.L = length
        me = s.skin.data; me.calc_loop_triangles(); T = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); rest = np.stack([co[:, 0], co[:, 2], -co[:, 1]], -1); s.rest = rest; s.eyeat = np.array(json.load(open(f'{W}/eye.json')))
        ca = me.color_attributes[0]; col = np.empty(len(ca.data) * 4, np.float32); ca.data.foreach_get('color', col); col = col.reshape(-1, 4)[:, :3]
        if ca.domain == 'CORNER': li = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', li); c2 = np.zeros((n, 3), np.float32); c2[li] = col; col = c2
        at = next(x for x in me.attributes if x.name.lower().startswith('_coat')); ex = np.empty(n * 4, np.float32); at.data.foreach_get('color' if 'COLOR' in at.data_type else 'vector' if 'VECTOR' in at.data_type else 'value', ex) ; ex = ex.reshape(-1, 4); part, mouth = ex[:, 1], ex[:, 3]
        P = rest[T]; area = np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1); ok = (part[T].max(1) < .5) & (mouth[T].max(1) < .15); hz = P[:, :, 2].mean(1); hy = P[:, :, 1].mean(1); face = hz > .95; w = area * ok * np.where(face, 2.6, 1); w = w * (np.linalg.norm(P.mean(1) - s.eyeat, axis=1) < near) if near else w; r = np.random.default_rng(1); f = r.choice(len(T), strands, p=w / w.sum()); b = r.random((strands, 2)); fl = b.sum(1) > 1; b[fl] = 1 - b[fl]; s.t = T[f]; s.b = np.stack([1 - b.sum(1), b[:, 0], b[:, 1]], 1).astype(np.float32)[:, :, None]
        p = (rest[s.t] * s.b).sum(1); d = np.tile([0, -.33, -.944], (strands, 1)); leg = p[:, 1] < .95; d[leg] = [0, -.993, -.119]; nk = (p[:, 2] > .55) & (p[:, 1] > 1.2); d[nk] = [0, -.905, -.425]; hd = p[:, 2] > 1.0; d[hd] = [0, -.632, .775]; s.d = d.astype(np.float32)   # which way a horse's coat lies
        s.len = (s.L * r.uniform(.6, 1.15, strands) * np.where(hd, .5, 1) * np.where(leg, .8, 1)).astype(np.float32); s.j = r.normal(size=(strands, 3)).astype(np.float32) * .16; c = (col[s.t] * s.b).sum(1) * r.uniform(.75, 1.3, strands)[:, None]; s.n = strands
        cu = s.cu = bpy.data.hair_curves.new('coat'); cu.add_curves([3] * strands); o = s.fo = bpy.data.objects.new('coat', cu); S.collection.objects.link(o); cu.materials.append(s.furmat()); k = cu.attributes.new('tone', 'FLOAT_COLOR', 'CURVE'); k.data.foreach_set('color', np.concatenate([c, np.ones((strands, 1))], 1).astype(np.float32).ravel()); q = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT'); q.data.foreach_set('value', np.tile(np.array([.00052, .0004, .00008], np.float32) * (.5 if near else 1), strands))
    def furmat(s):
        m = bpy.data.materials.new('fur'); t = tree(m); t.nodes.clear(); h = t.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'COLOR'; h.inputs['Roughness'].default_value = .32; h.inputs['Radial Roughness'].default_value = .5; v = t.nodes.new('ShaderNodeAttribute'); v.attribute_name = 'tone'; o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(v.outputs[0], h.inputs['Color']); t.links.new(h.outputs[0], o.inputs[0]); return m
    def looks(s):
        import bmesh
        for o in s.ob:   # the eye: its middle is forty points in one spot, which close up shows as a ring
            if o.type != 'MESH' or not o.data.color_attributes or max(o.dimensions) > .3 or min(o.dimensions) > .07: continue
            me = o.data; q = bmesh.new(); q.from_mesh(me); bmesh.ops.remove_doubles(q, verts=q.verts, dist=.00002); q.to_mesh(me); q.free(); c = me.attributes.get('custom_normal'); c and me.attributes.remove(c); me.shade_smooth()
        for o in s.ob:
            if o.type != 'MESH': continue
            for m in o.data.materials:
                t = m.node_tree; b = next((n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'), None)
                if not b: continue
                if not b.inputs['Base Color'].is_linked and o.data.color_attributes: v = t.nodes.new('ShaderNodeVertexColor'); v.layer_name = o.data.color_attributes[0].name; t.links.new(v.outputs[0], b.inputs['Base Color'])
                if m.name.startswith('hair') and not m.get('done'):
                    m['done'] = 1; n = t.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(f'{W}/strand.png', check_existing=True); n.interpolation = 'Cubic'; b.inputs['Roughness'].default_value = .38; b.inputs['Anisotropic'].default_value = .7; t.links.new(n.outputs[1], b.inputs['Alpha']); b.inputs['Specular IOR Level'].default_value = .5; b.inputs['Sheen Weight'].default_value = .2
    def pose(s, frame):   # frame of the clip (60 a second), may be a fraction
        k = frame * FPS / 60 + S.render.fps * 0 ; S.frame_set(int(math.floor(k)), subframe=k - math.floor(k)); dg = bpy.context.evaluated_depsgraph_get(); e = s.skin.evaluated_get(dg); me = e.to_mesh(); n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); M = np.array(e.matrix_world, np.float32); co = co @ M[:3, :3].T + M[:3, 3]; e.to_mesh_clear()
        A, B, Cc = co[s.t[:, 0]], co[s.t[:, 1]], co[s.t[:, 2]]; nrm = np.cross(B - A, Cc - A); nrm /= np.linalg.norm(nrm, axis=1)[:, None] + 1e-9; r = s.rest[s.t]; e1, e2 = r[:, 1] - r[:, 0], r[:, 2] - r[:, 0]; rn = np.cross(e1, e2); rn /= np.linalg.norm(rn, axis=1)[:, None] + 1e-12; d = s.d - rn * (s.d * rn).sum(1)[:, None]
        g11, g12, g22 = (e1 * e1).sum(1), (e1 * e2).sum(1), (e2 * e2).sum(1); d1, d2 = (d * e1).sum(1), (d * e2).sum(1); det = g11 * g22 - g12 * g12 + 1e-18; u, v = (g22 * d1 - g12 * d2) / det, (g11 * d2 - g12 * d1) / det; wd = (B - A) * u[:, None] + (Cc - A) * v[:, None]; wd /= np.linalg.norm(wd, axis=1)[:, None] + 1e-9; wd = wd + s.j; root = A * s.b[:, 0] + B * s.b[:, 1] + Cc * s.b[:, 2]; L = s.len[:, None]
        pts = np.stack([root - nrm * .0008, root + wd * L * .5 + nrm * L * .24, root + wd * L + nrm * L * .26], 1); s.cu.position_data.foreach_set('vector', pts.astype(np.float32).ravel()); s.cu.update_tag(); s.co = co; return co
    def eye(s): i = np.where((np.abs(s.rest - s.eyeat) ** 2).sum(1) < .0009)[0]; return Vector(s.co[i].mean(0).tolist())   # the left eye, wherever the head has gone
    def bone(s, n): e = s.arm.evaluated_get(bpy.context.evaluated_depsgraph_get()); return e.matrix_world @ e.pose.bones[n].head
# ---------------------------------------------------------------- light, air, lens
def sky(elev=4, az=0, strength=.35, sun=1.0, disc=1.6, air=1.2, dust=2.5):
    w = bpy.data.worlds.new('w'); S.world = w; t = tree(w); b = t.nodes['Background']; k = t.nodes.new('ShaderNodeTexSky'); k.sun_elevation = math.radians(elev); k.sun_rotation = math.radians(az); k.sun_size = math.radians(disc); k.sun_intensity = sun
    for p, v in (('air_density', air), ('dust_density', dust), ('aerosol_density', dust)):
        if hasattr(k, p): setattr(k, p, v)
    t.links.new(k.outputs[0], b.inputs[0]); b.inputs[1].default_value = strength; w.cycles.sampling_method = 'AUTOMATIC'; return k
def fog(density=.012, size=(260, 260, 14), g=.7, z=0, col=(1, .9, .78)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, z + size[2] / 2)); o = bpy.context.object; o.scale = size; m = bpy.data.materials.new('fog'); t = tree(m); t.nodes.clear(); v = t.nodes.new('ShaderNodeVolumeScatter'); v.inputs['Color'].default_value = (*col, 1); v.inputs['Density'].default_value = density; v.inputs['Anisotropy'].default_value = g; q = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(v.outputs[0], q.inputs['Volume']); o.data.materials.append(m); C.volume_max_steps = 128; return o
def light(kind, at, to, power, size=1, col=(1, 1, 1)): d = bpy.data.lights.new(kind, 'AREA'); d.energy = power; d.size = size; d.color = col; o = bpy.data.objects.new(kind, d); S.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); return o
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera = cam
def look(at, to, lens=50, focus=None, stop=2.8, roll=0): cam.location = at; q = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(roll, 4, 'Z'); cam.rotation_euler = q.to_euler(); cam.data.lens = lens; cam.data.sensor_width = 36; cam.data.clip_end = 3000; cam.data.dof.use_dof = focus is not None; cam.data.dof.focus_distance = focus or 10; cam.data.dof.aperture_fstop = stop
ease = lambda t: t * t * (3 - 2 * t)
exec(open(os.path.join(os.path.dirname(__file__), 'shots.py')).read())
setup, frame = SHOTS[shot]; H = setup(); os.makedirs(f'{W}/{shot}', exist_ok=True)
for f in range(F0, F1 + 1, int(a[6]) if len(a) > 6 else 1):
    p = f'{W}/{shot}/{f:04d}.png'
    if os.path.exists(p) and PCT > 60: continue
    t0 = time.time(); frame(H, f / FPS); R.filepath = p; bpy.ops.render.render(write_still=True); print('FRAME', shot, f, round(time.time() - t0, 1), flush=True)
