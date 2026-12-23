# The game case for the end card: a real DVD-style keep case, 136 x 190 x 14 mm, wrapped in docs/box/wrap.jpg. 30 fps, see-through background.
#   blender -b -P tools/trailer/case.py -- <out folder> <first> <last> [step] [samples]
import bpy, sys, os, math
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; OUT, F0, F1 = A[0], int(A[1]), int(A[2]); STEP = int(A[3]) if len(A) > 3 else 1; SAMP = int(A[4]) if len(A) > 4 else 40
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles; R = S.render
P = bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type = 'METAL'; P.get_devices(); [setattr(d, 'use', d.type != 'CPU') for d in P.devices]; C.device = 'GPU'
C.samples = SAMP; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.max_bounces = 6; R.film_transparent = True; R.resolution_x, R.resolution_y = 960, 1080; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'; R.use_persistent_data = True; R.fps = 30; R.use_motion_blur = True; R.motion_blur_shutter = .5; S.view_settings.view_transform = 'Standard'
W, H, D, WF, WS = 1.36, 1.9, .15, 1530 / 3224, 164 / 3224
def mat(name, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; [setattr(b.inputs[i], 'default_value', v) for i, v in k.items()]; return m, b
root = bpy.data.objects.new('case', None); S.collection.objects.link(root)
def add(name, me, m): o = bpy.data.objects.new(name, me); S.collection.objects.link(o); o.parent = root; me.materials.append(m); return o
def box(w, d, h): v = [(x * w / 2, y * d / 2, z * h / 2) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; me = bpy.data.meshes.new('b'); me.from_pydata(v, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); return me
plastic, _ = mat('plastic', **{'Base Color': (.006, .007, .009, 1), 'Roughness': .28, 'Specular IOR Level': .6}); body = add('body', box(W + .035, D, H + .04), plastic); b = body.modifiers.new('r', 'BEVEL'); b.width = .022; b.segments = 5; [setattr(p, 'use_smooth', True) for p in body.data.polygons]
paper, pb = mat('paper', **{'Roughness': .16, 'Coat Weight': 1.0, 'Coat Roughness': .035, 'Specular IOR Level': .35}); t = paper.node_tree; im = t.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(ROOT + '/docs/box/wrap.jpg'); im.interpolation = 'Cubic'; t.links.new(im.outputs[0], pb.inputs['Base Color'])
n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; bu = t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .05; bu.inputs['Distance'].default_value = .1; t.links.new(n.outputs[0], bu.inputs['Height']); t.links.new(bu.outputs[0], pb.inputs['Coat Normal'])  # the sleeve never sits quite flat
def sheet(name, pts, u0, u1): me = bpy.data.meshes.new(name); me.from_pydata(pts, [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', q) for i, q in enumerate([(u0, 0), (u1, 0), (u1, 1), (u0, 1)])]; return add(name, me, paper)
w, h, e = W / 2 - .012, H / 2 - .012, D / 2 + .0015; X = W / 2 + .0175 + .0015; s = D / 2 - .012
sheet('front', [(-w, -e, -h), (w, -e, -h), (w, -e, h), (-w, -e, h)], 1 - WF, 1); sheet('back', [(w, e, -h), (-w, e, -h), (-w, e, h), (w, e, h)], 0, WF); sheet('spine', [(-X, s, -h), (-X, -s, -h), (-X, -s, h), (-X, s, h)], WF, WF + WS)
def lamp(p, to, size, sy, e, col=(1, 1, 1)): l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y, l.energy, l.color = size, sy, e, col; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(to) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
lamp((-1.4, -5, 2.6), (0, 0, 0), 1.5, 2.6, 95); lamp((3.6, -2.6, .6), (0, 0, 0), .5, 4, 90, (.75, .88, 1)); lamp((-4, -1.2, 0), (0, 0, 0), .7, 4, 70, (.78, 1, .45)); lamp((0, 3, 3.5), (0, 0, .5), 4, 1, 160, (.7, 1, .5))
wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (.05, .055, .07, 1)
cd = bpy.data.cameras.new('c'); cd.lens = 82; cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); S.camera = cam; cam.location = (0, -6.1, .18); cam.rotation_euler = (Vector((0, 0, .0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
# thrown in from below, two turns, then it settles and drifts so the light slides across the sleeve
for f in range(-1, 331):
    t = f / 30; k = min(1, max(0, t / 1.0)); q = 1 - (1 - k) ** 3.2; yaw = math.radians(18 - 5 * min(1, t / 10) + (1 - q) * -706); root.rotation_euler = (math.radians(-2 + 10 * (1 - q)), math.radians(-3.5 + 14 * (1 - q)), yaw); root.location = (0, 0, -3.2 * (1 - q) ** 1.6 + .012 * math.sin(t * 1.4)); root.scale = [.62 + .38 * q] * 3
    for c in ('rotation_euler', 'location', 'scale'): root.keyframe_insert(c, frame=f)
os.makedirs(OUT, exist_ok=True)
for f in range(F0, F1 + 1, STEP):
    p = f'{OUT}/{f:04d}.png'
    if os.path.exists(p): continue
    S.frame_set(f); R.filepath = p; bpy.ops.render.render(write_still=True); print('FRAME', f, flush=True)
