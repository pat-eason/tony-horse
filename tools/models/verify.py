"""Check shipping GLBs directly and through Blender's importer."""
import bpy,json,struct
from pathlib import Path
targets={
 'tractor':(3.4,1.9,2.19),'taxi':(5.4,2.176,1.7),'sedan':(5.4,2.176,1.48),
 'pickup':(5.3,2.176,1.78),'segway':(.598,.674,1.15),'hotdogcart':(2.05,1.89,2.5),
 'horsestatue':(2.53,1.58,3.2),'camcorder':(.38,.297,.217),'boombox':(.228,.62,.354),'crttv':(.457,.50,.453)}
table=[]
for name,target in targets.items():
 path=Path('public/models',name+'.glb').resolve()
 raw=path.read_bytes()
 assert raw[:4]==b'glTF' and len(raw)<1200000
 doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
 assert not doc.get('textures') and len(doc['materials'])<=5
 for m in doc['materials']:
  p=m['pbrMetallicRoughness']
  assert abs(p['roughnessFactor']-dict(paint=.35,metal=.35,matte=.85,glass=.06,rubber=.95)[m['name']])<1e-5
  assert abs(p.get('metallicFactor',1)-(.9 if m['name']=='metal' else 0))<1e-5
  assert p.get('baseColorFactor',[1]*4)==[1]*4
 nodes={n['name']:n for n in doc['nodes']}
 expected={'body'}
 if name in ['tractor','taxi','sedan','pickup','hotdogcart']:expected.update('wheel_'+i for i in ('fl','fr','rl','rr'))
 if name=='segway':expected.update(['wheel_l','wheel_r'])
 if name=='crttv':expected.add('screen')
 assert set(nodes)==expected and len(doc['nodes'])==len(expected)
 count=0
 for key,n in nodes.items():
  assert 'matrix' not in n and 'rotation' not in n and 'scale' not in n
  for p in doc['meshes'][n['mesh']]['primitives']:
   att=p['attributes']
   assert 'NORMAL' in att and 'COLOR_0' in att and 'COLOR_1' not in att
   assert ('TEXCOORD_0' in att)==(key=='screen')
   assert doc['accessors'][att['COLOR_0']]['count']==doc['accessors'][att['POSITION']]['count']
   count+=doc['accessors'][p['indices']]['count']//3
  if key.startswith('wheel'):
   x,y,z=n['translation']
   assert (x>0)==key.endswith('l') and y>0
   if name!='segway':assert (z>0)==(key[-2]=='f')
 if name in ['sedan','taxi']:assert abs(nodes['wheel_fl']['translation'][2]-nodes['wheel_rl']['translation'][2]-2.91)<1e-5
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(path))
 obs=bpy.context.scene.objects
 assert set(o.name for o in obs)==expected
 assert count==sum(len(o.data.polygons) for o in obs)
 assert 6000<=count<=(16000 if name=='horsestatue' else 14000)
 pts=[]
 for o in obs:
  assert len(o.data.color_attributes)==1
  world=[o.matrix_world@v.co for v in o.data.vertices]
  pts.extend(world)
  if o.name.startswith('wheel'):
   assert abs(min(v.z for v in world))<.0001
   assert abs(max(v.z for v in world)-2*o.location.z)<.003
   assert abs(max(v.y for v in world)+min(v.y for v in world)-2*o.location.y)<.003
  if o.name=='screen':
   assert max(v.y for v in world)<0
   for i in (0,1):
    val=[uv.uv[i] for uv in o.data.uv_layers.active.data]
    assert abs(min(val))<1e-5 and abs(max(val)-1)<1e-5
 # Check asymmetric landmarks on the positive glTF Z side.
 if name=='camcorder':
  glass=[v.co for poly in obs['body'].data.polygons if obs['body'].data.materials[poly.material_index].name=='glass' for v in [obs['body'].data.vertices[i] for i in poly.vertices]]
  assert max(-v.y for v in glass)>.19
 if name=='boombox':
  assert all(v.y<0 for v in [obs['body'].data.vertices[i].co for poly in obs['body'].data.polygons if obs['body'].data.materials[poly.material_index].name=='glass' for i in poly.vertices])
 if name=='horsestatue':assert min(-v.y for v in pts if v.z>3.07)>.2
 if name=='segway':assert max(-v.y for v in pts if .8<v.z<.9)>.24
 if name=='pickup':
  shape=obs['body'].data.shape_keys.key_blocks['tailgate_open']
  assert max(v.co.y for v in shape.data)>2.82
 # Blender (X,Y,Z) maps to glTF (X,Z,-Y).
 z,x,y=zip(*[(-v.y,v.x,v.z) for v in pts])
 assert abs(min(y))<1e-4 and abs(max(z)+min(z))<1e-4 and abs(max(x)+min(x))<1e-4
 dims=[max(t)-min(t) for t in (z,x,y)]
 assert all(abs(d-e)<.025 for d,e in zip(dims,target)),(name,dims)
 if name in ['sedan','taxi','pickup']:
  assert abs(max(abs(v.x) for v in pts if v.z<.65)*2-1.98)<.026
 if name=='hotdogcart':assert max(abs(v.x) for v in pts if v.z<1.5)<.435
 table.append(f'{path.name:19} {count:6}  '+ ' x '.join(f'{d:.3f}' for d in dims)+f'  {len(raw):7}')
print('File                  Tris    L x W x H (m)           Bytes')
print('\n'.join(table))
