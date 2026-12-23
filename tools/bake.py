# Light bake: blender -b -P tools/bake.py -- in.json in.bin out_dir [samples]
# Everything except direct sun goes in the map: skylight, lamps, neon, and every bounce of the sun.
import bpy, json, sys, os, math, numpy as np
a = sys.argv[sys.argv.index('--') + 1:]; D = json.load(open(a[0])); raw = np.fromfile(a[1], dtype=np.float32); out = a[2]; N = int(a[3]) if len(a) > 3 else 512; SZ = 2048
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles; C.samples = N; C.use_adaptive_sampling = False; C.max_bounces = 8; C.diffuse_bounces = 6; C.sample_clamp_indirect = 2.5; C.sample_clamp_direct = 12; C.caustics_reflective = C.caustics_refractive = False
try:
    P = bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type = 'METAL'; P.get_devices(); [setattr(d, 'use', d.type != 'CPU') for d in P.devices]; C.device = 'GPU'
except Exception as e: print('cpu', e)
img = bpy.data.images.new('lm', SZ, SZ, float_buffer=True, alpha=True); img.colorspace_settings.name = 'Non-Color'
def mat(g, bake=True):
    m = bpy.data.materials.new(g['name']); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); d = t.nodes.new('ShaderNodeBsdfDiffuse'); c = [min(0.85, x) for x in g['col']]; at = t.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'tint'; mx = t.nodes.new('ShaderNodeVectorMath'); mx.operation = 'MULTIPLY'; mx.inputs[1].default_value = c; t.links.new(at.outputs[0], mx.inputs[0]); t.links.new(mx.outputs[0], d.inputs[0]); sh = d.outputs[0]
    if not bake: d.inputs[0].default_value = (*c, 1); t.links.remove(d.inputs[0].links[0])
    if g.get('emit'):
        e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*[x * D['light']['lamp'] for x in g['emit']], 1); e.inputs[1].default_value = 1; ad = t.nodes.new('ShaderNodeAddShader'); t.links.new(sh, ad.inputs[0]); t.links.new(e.outputs[0], ad.inputs[1]); sh = ad.outputs[0]
    if g.get('alpha'):
        tr = t.nodes.new('ShaderNodeBsdfTransparent'); mi = t.nodes.new('ShaderNodeMixShader'); mi.inputs[0].default_value = 0.12; t.links.new(tr.outputs[0], mi.inputs[1]); t.links.new(sh, mi.inputs[2]); sh = mi.outputs[0]
    t.links.new(sh, o.inputs[0])
    if bake: i = t.nodes.new('ShaderNodeTexImage'); i.image = img; t.nodes.active = i; i.select = True
    return m
V, U, K, MI = [], [], [], []; me = bpy.data.meshes.new('stage')
for gi, g in enumerate(D['groups']):
    n = g['n']; o = g['off'] // 4; p = raw[o:o + n * 3].reshape(-1, 3); u = raw[o + n * 3:o + n * 5].reshape(-1, 2); c = raw[o + n * 5:o + n * 8].reshape(-1, 3); V.append(np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1)); U.append(np.stack([u[:, 0], 1 - u[:, 1]], 1)); K.append(c); MI.append(np.full(n // 3, gi, np.int32)); me.materials.append(mat(g))
V = np.concatenate(V); U = np.concatenate(U); K = np.concatenate(K); MI = np.concatenate(MI); n = len(V); me.vertices.add(n); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.loops.add(n); me.loops.foreach_set('vertex_index', np.arange(n, dtype=np.int32)); me.polygons.add(n // 3); me.polygons.foreach_set('loop_start', np.arange(0, n, 3, dtype=np.int32)); me.polygons.foreach_set('material_index', MI)
uv = me.uv_layers.new(name='lm'); uv.uv.foreach_set('vector', U.astype(np.float32).ravel()); col = me.color_attributes.new('tint', 'FLOAT_COLOR', 'CORNER'); col.data.foreach_set('color', np.concatenate([K, np.ones((n, 1))], 1).astype(np.float32).ravel()); me.update(); me.validate(); ob = bpy.data.objects.new('stage', me); S.collection.objects.link(ob)
leaf = mat({'name': 'leaf', 'col': [0.09, 0.14, 0.04]}, False)
for t in D['blobs']:
    x, y, z = t['p']; bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, location=(x, -z, y + t['h'])); b = bpy.context.object; r = t['r'] * 0.75; b.scale = (r, r, r * t['sq']); b.data.materials.append(leaf)
cm = mat({'name': 'corn', 'col': [0.22, 0.2, 0.06]}, False)
for c in D['corn']:
    x, y, z = c['p']; s = 2.0; i = -c['w'] / 2 + 1
    while i < c['w'] / 2:
        j = -c['d'] / 2 + 1
        while j < c['d'] / 2:
            if not any((i - h[0]) ** 2 + (j - h[1]) ** 2 < (h[2] + .6) ** 2 for h in c['holes']) and not any(p[0] - .8 < i < p[2] + .8 and p[1] - .8 < j < p[3] + .8 for p in c['paths']): bpy.ops.mesh.primitive_cube_add(size=1, location=(x + i, -(z + j), 0.95)); b = bpy.context.object; b.scale = (s, s, 1.7); b.data.materials.append(cm)
            j += s
        i += s
# placed models throw soft shadows and bounce a neutral colour; one mesh per model, linked copies
mm = mat({'name': 'model', 'col': [0.3, 0.28, 0.25]}, False); src = {}
for q in D.get('models', []):
    if q['id'] in ('cagelamp', 'floodtower', 'lamppost', 'streetlight'): continue
    if q['id'] not in src:
        old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models', q['id'] + '.glb')); new = [o for o in bpy.data.objects if o not in old]; bpy.context.view_layer.update(); src[q['id']] = [(o.data, o.matrix_world.copy()) for o in new if o.type == 'MESH' and not any('clear' in (m.name.lower() if m else '') for m in o.data.materials)]
        for o in new: bpy.data.objects.remove(o)
        for me2, _ in src[q['id']]: me2.materials.clear(); me2.materials.append(mm)
    x, y, z = q['p']; M4 = __import__('mathutils').Matrix; T = M4.Translation((x, -z, y)) @ M4.Rotation(q['r'], 4, 'Z') @ M4.Scale(q['k'], 4)
    for me2, w in src[q['id']]: o = bpy.data.objects.new('m', me2); o.matrix_world = T @ w; S.collection.objects.link(o)
L = D['light']; W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; t = W.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputWorld'); bg = t.nodes.new('ShaderNodeBackground'); tc = t.nodes.new('ShaderNodeTexCoord'); sp = t.nodes.new('ShaderNodeSeparateXYZ'); cr = t.nodes.new('ShaderNodeValToRGB'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 1
sk = L['sky']; e = cr.color_ramp.elements; e[0].position = 0; e[0].color = (*sk['ground'], 1); e[1].position = 1; e[1].color = (*sk['zenith'], 1)
cl = sk['cloud']; mixc = lambda c, k: [c[i] * (1 - k) + cl[i] * k for i in range(3)]
for p, c in [(0.49, sk['ground']), (0.5, sk['horizon']), (0.6, mixc([sk['horizon'][i] * .55 + sk['zenith'][i] * .45 for i in range(3)], .25)), (0.75, mixc(sk['zenith'], .3))]: q = e.new(p); q.color = (*c, 1)
t.links.new(tc.outputs['Generated'], sp.inputs[0]); t.links.new(sp.outputs[2], mr.inputs[0]); t.links.new(mr.outputs[0], cr.inputs[0]); t.links.new(cr.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = L['gain']; t.links.new(bg.outputs[0], o.inputs[0])
from mathutils import Vector
d = L['sun']['dir']; sl = bpy.data.lights.new('sun', 'SUN'); sl.energy = L['sun']['i']; sl.color = L['sun']['col']; sl.angle = math.radians(1.2); so = bpy.data.objects.new('sun', sl); so.rotation_euler = Vector((-d[0], d[2], -d[1])).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(so)
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; S.render.bake.margin = 2; S.render.bake.use_clear = True
def bake(f): bpy.ops.object.bake(type='DIFFUSE', pass_filter=f, margin=2, use_clear=True); r = np.empty(SZ * SZ * 4, np.float32); img.pixels.foreach_get(r); return r.reshape(SZ, SZ, 4)
A = bake({'INDIRECT'}); so.hide_render = True; B = bake({'DIRECT'}); R = A[..., :3] + B[..., :3]; ok = (A[..., 3] > 0.5) | (B[..., 3] > 0.5); R = np.nan_to_num(np.maximum(R, 0)); R = R + 0.05 * R[ok].mean(axis=0)
# edge-aware denoise: average neighbours whose brightness is close, never across chart gaps
for step, tol in [(1, .5), (2, .35), (4, .25), (1, .2)]:
    acc = R.copy(); w = np.ones((SZ, SZ, 1), np.float32); l = R.mean(2, keepdims=True) + 1e-3
    for dy in (-step, 0, step):
        for dx in (-step, 0, step):
            if dx or dy: q = np.roll(R, (dy, dx), (0, 1)); k = np.roll(ok, (dy, dx), (0, 1))[..., None] & ok[..., None]; g = np.exp(-((q.mean(2, keepdims=True) - l) / (l * tol + .01)) ** 2) * k; acc += q * g; w += g
    R = acc / w
lum = R[ok].max(axis=1); mx = float(np.percentile(lum, 99.6)); mx = min(max(mx, .2), 7.0); avg = R[ok].mean(axis=0); R[~ok] = avg; E = np.clip(R / mx, 0, 1); E = np.where(E <= .0031308, E * 12.92, 1.055 * E ** (1 / 2.4) - .055)
im = bpy.data.images.new('out', SZ, SZ, alpha=False); im.colorspace_settings.name = 'sRGB'; px = np.ones((SZ, SZ, 4), np.float32); px[..., :3] = E; im.pixels.foreach_set(px.ravel()); os.makedirs(out, exist_ok=True); im.filepath_raw = os.path.join(out, D['id'] + '.webp'); im.file_format = 'WEBP'; im.save(quality=93)
json.dump({'scale': round(mx * math.pi, 4)}, open(os.path.join(out, D['id'] + '.json'), 'w')); print('BAKED', D['id'], 'max', mx, 'avg', avg, 'cover', float(ok.mean()))
