"""Second pass over the first generation of models: same shapes, now with worn paint, panel grime and baked shading."""
from lib import *
ASSETS = {}
KIND = {'paint': 'enamel', 'matte': 'plastic', 'metal': 'chrome', 'glass': 'glass', 'rubber': 'rubber', 'lamp': 'lamp'}
def load(id, tex, ao, tint=False, kinds=None, grime=1, sm=42):
    a = Asset(id, tex, ao=ao, grime=grime, smooth=sm, samples=20); kd = {**KIND, **(kinds or {})}; bpy.ops.import_scene.gltf(filepath=f'{ROOT}/tools/models/src/{id}.glb'); obs = [o for o in bpy.context.scene.objects if o.type == 'MESH']; back = lambda v: V((v[0], v[2], -v[1]))
    for o in obs:
        me = o.data; nm = o.name.split('.')[0]; keep = nm.startswith('wheel') or nm in ('screen', 'tape', 'handle'); W = o.matrix_world; piv = back(W.translation); ca = me.color_attributes[0] if me.color_attributes else None; F = {}
        for p in me.polygons:
            k = (me.materials[p.material_index].name if me.materials else 'paint').lower().split('.')[0]; k = next((q for q in KIND if q in k), 'paint'); c = V((0, 0, 0))
            if tint and k == 'paint':
                for li in p.loop_indices: c += V(ca.data[li if ca.domain == 'CORNER' else me.loops[li].vertex_index].color[:3])
                c /= len(p.vertices); hi, lo_ = max(c), min(c); k = 'body' if (hi > .3 and hi - lo_ < .22 * hi if tint == 'all' else hi > .12 and hi - lo_ > .15 * hi) else k
            F.setdefault(k, []).append(p)
        for k, ps in F.items():
            idx = {}; vs = []; cs = []; fs = []
            for p in ps:
                f = []
                for li in p.loop_indices:
                    v = me.loops[li].vertex_index; c = tuple(round(x, 3) for x in (ca.data[li if ca.domain == 'CORNER' else v].color[:3] if ca else (.6, .6, .6)))
                    if k == 'body': m = min(1, max(c) * 1.25); c = (m, m, m)
                    if (v, c) not in idx: idx[(v, c)] = len(vs); vs.append(back(W @ me.vertices[v].co)); cs.append(c)
                    f.append(idx[(v, c)])
                fs.append(f)
            mk = ('body' if k == 'body' else kd[k]) + ':vc'
            if keep:
                with a.node(nm, *piv): a.add(vs, fs, mk, True, None, cs)
            else: a.add(vs, fs, mk, True, None, cs)
    for o in obs: bpy.data.objects.remove(o)
    return a
def reg(id, *q, **k): ASSETS[id] = lambda: load(id, *q, **k)
reg('tractor', 1024, .35, kinds={'paint': 'paint'}); reg('taxi', 1024, .35); reg('sedan', 1024, .35, 'all'); reg('pickup', 1024, .35, True, kinds={'paint': 'enamel'}, grime=1.3); reg('segway', 512, .2); reg('hotdogcart', 512, .3); reg('horsestatue', 1024, .4, kinds={'matte': 'conc', 'metal': 'metal', 'paint': 'metal'}); reg('camcorder', 512, .08); reg('boombox', 512, .1); reg('crttv', 512, .12)
for k, t, ao in (('shoegrid', 512, .2), ('tvbank', 512, .2), ('newsbox', 512, .25), ('soda', 512, .25), ('payphone', 512, .2), ('trays', 256, .15), ('meter', 256, .15), ('ticketstrip', 256, .1)): reg(k, t, ao)
reg('feedstack', 512, .25, kinds={'matte': 'cloth', 'paint': 'wood'}); reg('hose', 512, .15); reg('milkchurn', 256, .2, kinds={'metal': 'galv', 'paint': 'galv'}); reg('parcelstack', 512, .2, kinds={'matte': 'paper', 'paint': 'paper'})
