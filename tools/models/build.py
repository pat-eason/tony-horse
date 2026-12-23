import bpy,sys,random,os,math
from math import *
from mathutils import Vector as V, Quaternion as Q
root=os.path.abspath('public/models/')+'/'
out=os.path.abspath('tools/models/renders/')+'/'
K='212126';D='414047';S='aaa9a1m';H='dfdbcbm';G='182535g';R='29272ar';W='ece3c7';B='24242am';L='c52b25';T='776456';A='66666am'
def start(n):
 global data,node,name
 bpy.ops.wm.read_factory_settings(use_empty=True)
 global hubs
 hubs={}
 data={};node='body';name=n;random.seed(13)
def axes(d):
 w=V(d).normalized();u=V((0,1,0)) if abs(w.y)<.9 else V((0,0,1))
 v=w.cross(u).normalized();return v.cross(w),v,w
def mesh(p,f,c,s=False):
 a,b=data.setdefault(node,([],[]));i=len(a)
 col=tuple((int(c[j:j+2],16)/255)**2.2 for j in (0,2,4));m={'m':'metal','r':'rubber','g':'glass','':'paint','t':'matte'}[c[6:]]
 for x,y,z in p:
  dust=max(0,1-z/(scale*.21))
  fac=random.uniform(.91,1.07)*(1-.29*dust)
  a.append(((y,-x,z),tuple(min(1,v*fac+dust*.024) for v in col)+(1,)))
 b.extend(([i+j for j in face],m,s and len(face)<=4) for face in f)
def loft(rows,c,s=False,caps=True,wrap=True):
 n=len(rows[0]);k=n*(len(rows)-1)
 f=[[i+j,i+(j+1)%n,i+n+(j+1)%n,i+n+j] for i in range(0,k,n) for j in range(n-1+wrap)]
 if caps:f.extend([list(reversed(range(n))),list(range(k,k+n))])
 mesh(sum(rows,[]),f,c,s)
def ring(p,d,profile,c,n=24):
 u,v,w=axes(d);p=V(p)
 loft([[p+w*h+r*(u*cos(i*tau/n)+v*sin(i*tau/n)) for i in range(n)] for h,r in profile],c,True)
def rod(p,q,r,c,n=12,r2=None):
 d=V(q)-V(p);ring(p,d,[(0,r),(d.length,r if r2==None else r2)],c,n)
def path(ps,r,c,n=8):
 for p,q in zip(ps,ps[1:]):rod(p,q,r,c,n)
def ball(p,size,c,n=16,h=9,rot=0):
 a,b,d=size
 loft([[V(p)+Q((0,1,0),rot)@V((a*cos(t)*cos(l),b*sin(t)*cos(l),d*sin(l))) for t in [i*tau/n for i in range(n)]] for l in [-1.55+3.1*i/h for i in range(h+1)]],c,True)
def box(p,size,c,e=0,rot=0,axis=(0,1,0)):
 a,b,d=[x/2 for x in size];e=min(e,a*.96,b*.96,d*.96)
 rows=[]
 for z,t in ([(-d,e),(-d+e,0),(d-e,0),(d,e)] if e else [(-d,0),(d,0)]):
  rows.append([V(p)+Q(axis,rot)@V((x,y,z)) for x,y in [(a-t,b-t),(-a+t,b-t),(-a+t,-b+t),(a-t,-b+t)]])
 loft(rows,c)
def face(ps,c):mesh(ps,[list(range(len(ps)))],c)
def tor(p,d,r,t,c,n=32,k=8):
 u,v,w=axes(d)
 rows=[[V(p)+(u*cos(i*tau/n)+v*sin(i*tau/n))*(r+t*cos(j*tau/k))+w*t*sin(j*tau/k) for j in range(k)] for i in range(n)]
 loft(rows+[rows[0]],c,True,False)
X=(1,0,0);Y=(0,1,0);Z=(0,0,1);both=(-1,1)
def center():
 # Put the horizontal bounds around the origin and seat the lowest point.
 pts=[p for a,b in data.values() for p,c in a]
 x,y,z=zip(*pts)
 maxZ=max(z)
 offset=V(((max(x)+min(x))/2,(max(y)+min(y))/2,min(z)))
 for key,(a,b) in data.items():
  lift=0
  if key in hubs:
   lift=min(p[2] for p,c in a)-offset.z
   hubs[key]=V(hubs[key])-offset-V((0,0,lift))
  for i,(p,c) in enumerate(a):
   v=V(p)-offset-V((0,0,lift))
   if name=='horsestatue':v.z*=3.2/(maxZ-offset.z)
   a[i]=(tuple(v),c)
def bake():
 from mathutils.bvhtree import BVHTree
 objs=list(bpy.context.scene.objects)
 verts=[];faces=[]
 for ob in objs:
  me=ob.data;start=len(verts);verts.extend(ob.matrix_world@v.co for v in me.vertices)
  faces.extend([start+i for i in f.vertices] for f in me.polygons)
 tree=BVHTree.FromPolygons(verts,faces)
 for ob in objs:
  if ob.name=='screen':continue
  me=ob.data;cols=me.color_attributes[0].data
  edge=set()
  for e in me.edges:
   if (me.vertices[e.vertices[0]].normal.dot(me.vertices[e.vertices[1]].normal)<.78):edge.update(e.vertices)
  for v in me.vertices:
   n=v.normal;p=ob.matrix_world@v.co+n*scale*.0011
   u,vv,w=axes(n);occ=0
   for i in range(10):
    t=i*2.4;r=sqrt((i+.4)/10)
    d=n*sqrt(1-r*r)+(u*cos(t)+vv*sin(t))*r
    dist=tree.ray_cast(p,d,scale*.154)[3]
    if dist!=None:occ+=1-dist/(scale*.154)
   k=cols[v.index];wear=random.uniform(.002,.033) if v.index in edge and random.random()<.36 else 0
   k.color=(*(min(1,(ch+wear)*(1-.061*occ)*(.79 if n.z<-.55 else 1)) for ch in k.color[:3]),1)

def finish():
 center()
 mats={}
 for key,(a,b) in data.items():
  me=bpy.data.meshes.new(key);me.from_pydata([p for p,c in a],[],[f for f,m,s in b]);me.update()
  ob=bpy.data.objects.new(key,me);bpy.context.collection.objects.link(ob)
  cols=me.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
  for i,(p,c) in enumerate(a):cols.data[i].color=c
  for poly,(f,m,s) in zip(me.polygons,b):
   if m not in mats:
    mt=mats[m]=bpy.data.materials.new(m);mt.use_nodes=True
    bs=mt.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(1,1,1,1)
    bs.inputs['Metallic'].default_value=.9 if m=='metal' else 0
    bs.inputs['Roughness'].default_value={'glass':.06,'rubber':.95,'matte':.85}.get(m,.35)
   if m not in me.materials:me.materials.append(mats[m])
   poly.material_index=me.materials.find(m);poly.use_smooth=s
  bpy.context.view_layer.objects.active=ob;ob.select_set(True)
  bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
  if key in hubs:
   bpy.context.scene.cursor.location=hubs[key];bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
  if key=='screen':
   uv=me.uv_layers.new()
   for l in me.loops:
    x,y,z=me.vertices[l.vertex_index].co;uv.data[l.index].uv=(x/.4+.5,(z-.237)/.3+.5)
  ob.select_set(False)
 bpy.context.view_layer.update();bake()
 if name=='pickup':
  target=bpy.data.objects['body'];target.shape_key_add(name='Basis')
  opened=target.shape_key_add(name='tailgate_open');pivot=V((0,2.45,.824-.0037))
  for i in gate:opened.data[i].co=pivot+Q(X,-pi/2)@(target.data.vertices[i].co-pivot)
 bpy.ops.export_scene.gltf(export_morph_normal=False,filepath=root+name+'.glb',export_vertex_color='ACTIVE',export_yup=True,export_cameras=False)
 print('TRIS',name,sum(len(p.vertices)-2 for o in bpy.context.scene.objects for p in o.data.polygons),flush=True)
 if 'skip' in sys.argv:return
 sc=bpy.context.scene;sc.render.engine='BLENDER_WORKBENCH';sh=sc.display.shading;sh.light='STUDIO';sh.color_type='VERTEX';sh.show_cavity=True;sh.cavity_type='BOTH';sc.display.render_aa='8'
 sc.render.resolution_x=540;sc.render.resolution_y=400;sc.render.resolution_percentage=100
 pts=[o.matrix_world@v.co for o in sc.objects for v in o.data.vertices]
 cam=bpy.data.cameras.new('cam');ob=bpy.data.objects.new('cam',cam);sc.collection.objects.link(ob);sc.camera=ob;cam.type='ORTHO'
 for suffix,d in zip('ab',[(1,-1.24,.55),(1,0,.08)]):
  q=V(d).to_track_quat('Z','Y');ob.rotation_euler=q.to_euler()
  bounds=[(min(t),max(t)) for t in zip(*(q.inverted()@p for p in pts))]
  ob.location=q@V([(a+b)/2 for a,b in bounds])+V(d)*9;cam.ortho_scale=max((b-a)*f for (a,b),f in zip(bounds,[1.12,1.53]))
  sc.render.filepath=out+name+'_'+suffix+'.png';bpy.ops.render.render(write_still=True)
 if name=='pickup':
  opened.value=1;ob.location=(6,8,5);ob.rotation_euler=(V((0,0,.84))-ob.location).to_track_quat('-Z','Y').to_euler()
  sc.render.filepath=out+'pickup_open.png';bpy.ops.render.render(write_still=True)
def run(n,h):
 global scale
 scale=h;start(n)
def wheel(id,x,y,r,w,kind='car'):
 global node
 node='wheel_'+id;hubs[node]=(y,-x,r);p=(x,y,r);s=copysign(1,y);d=(0,s,0);t=w/2
 ring(p,d,[(t*a,r*b) for a,b in [(-1,.76),(-.96,.9),(-.74,.99),(.72,.99),(.97,.91),(1,.76)]],R,32)
 ring(p,d,[(t*.93,r*.67),(t*1.04,r*.66),(t*1.06,r*.61),(t*.98,r*.55)],W if kind=='farm' else S,32)
 ring(p,d,[(t,r*.52),(t*1.04,r*.47),(t*1.15,r*.28),(t*1.16,r*.23)],W if kind=='farm' else A,24)
 ring(p,d,[(t*1.12,r*.22),(t*1.26,r*.19),(t*1.29,r*.16)],H if kind=='car' else K,16)
 for i in range(10):
  a=tau*i/10;rod((x+r*.435*cos(a),y+s*t,r+r*.435*sin(a)),(x+r*.435*cos(a),y+s*t*1.13,r+r*.435*sin(a)),r*.067,K,8)
  if i%2:rod((x+r*.25*cos(a),y+s*t*1.12,r+r*.25*sin(a)),(x+r*.25*cos(a),y+s*t*1.22,r+r*.25*sin(a)),r*.038,H,6)
 node='body'
def car(tr=False,taxi=False):
 global gate
 run('pickup' if tr else 'taxi' if taxi else 'sedan',1.78 if tr else 1.48)
 c='537e98' if tr else 'ffb513' if taxi else 'dddedb'
 a,b=(-1.65,1.65) if tr else (-1.43,1.48);r=.37 if tr else .334
 h=1.21 if tr else .911;low=.4 if tr else .24;end=2.55 if tr else 2.61
 box((0,0,low+.065),(4.95,1.34,.19),K,.06)
 for s in both:
  for x,k in [(a,'r'),(b,'f')]:wheel(k+('l' if s==1 else 'r'),x,s*.846,r,.216)
 def ht(x):return h if tr else h+.061*max(0,1-abs(x+.5)/2)-.082*max(0,x-1.67)
 def width(x):return .98-.074*max(0,abs(x)-1.95)**2*(1 if tr else 3)
 def shell(l,u,ax,bed):
  rows=[];arc=r+.072
  for x,z in [(l,low)]+sum(([(v-arc-.04,low)]+[(v-arc*cos(t*pi/14),r+arc*sin(t*pi/14)) for t in range(15)]+[(v+arc+.04,low)] for v in ax),[])+[(u,low)]:
   w=width(x);j=ht(x)
   side=[(.716,z), (w-.052,z),(w-.012,z+.045),(w,j-.135),(w-.006,j-.07),(w-.047,j-.012)]
   if bed:
    rows.append([(x,s*y,k) for y,k in side+[(.85,j),(.85,z)]])
   else:rows.append([(x,y,k) for y,k in side+[(.76,j),(0,j+.028),(-.76,j)]+[(-y,k) for y,k in side[::-1]]])
  loft(rows,c,True)
 if tr:
  for s in both:shell(-end,-.19,[a],True)
  shell(-.163,end,[b],False)
  box((-1.37,0,.777),(2.34,1.76,.096),c,.02)
  for i in range(-8,9):box((-1.36,i*.095,.833),(2.17,.05,.026),'466779',.01)
  first=len(data["body"][0])
  box((-2.5,0,1.017),(.1,1.677,.386),c,.023);box((-2.56,0,1.125),(.03,.28,.055),S,.009)
  box((-2.561,0,1.006),(.019,1.645,.194),W,.008)
  gate=range(first,len(data["body"][0]))
  for y in [-.67,.67]:rod((-2.546,y-.109,.824),(-2.546,y+.109,.824),.022,S)
 else:shell(-end,end,[a,b],False)
 # cabin
 l,u,l2,u2,top,ww=(-.15,1.27,-.105,.9,1.78,.824) if tr else (-1.82,1.23,-1.12,.47,1.48,.715)
 base=h+.012
 def section(x,z,w):
  return [(x,y,k) for y,k in [(-w,base-.02),(-w,z-.038),(-w+.075,z),(0,z+.022),(w-.075,z),(w,z-.038),(w,base-.02)]]
 # tapered cabin
 rows=[]
 for f,w,z in [(0,.916,base),( .89,ww+.024,top-.081),(1,ww,top-.039),(1.055,ww-.063,top-.009)]:
  m=l+(l2-l)*f;n=u+(u2-u)*f
  rows.append([(m,-w,z),(n,-w,z),(n+.023,0,z+.009),(n,w,z),(m,w,z),(m-.024,0,z+.009)])
 loft(rows,c,True)
 for x,j in [(l,l2),(u,u2)]:
  sign=1 if x==u else -1
  def wind(t,v):
   return (x+(j-x)*t+sign*(.014+.024*(1-abs(v))),v*(.856+t*(ww-.9)),base+(top-.081-base)*t/.89+.011)
  for v in both:path([wind(.033,v),wind(.835,v)],.016,K)
  for t in [.033,.835]:path([wind(t,v) for v in [-1,0,1]],.014,K)
  loft([[wind(t,v) for v in [-1,0,1]] for t in [.033,.835]],G,False,False,False)
 for s in both:
  def window(t,x):return (x,s*(.929-(.908-ww)*t),base+t*(top-.05-base))
  for ax in (a,b):
   path([(ax-(r+.078)*cos(i*pi/16),s*.963,r+(r+.078)*sin(i*pi/16)) for i in range(17)],.018,c,6)
  path([(x,s*.709,ht(x)+.007) for x in [1.32,1.69,2.05,end-.04]],.006,D,6)
  box((end+.086,s*.572,low+.183),(.023,.239,.039),D,.009)
  for x,y,m,n in ([(l+.095,u-.104,l2+.066,u2-.056)] if tr else [(-1.43,-.399,-.975,-.395),(-.337,1.1,-.338,.442)]):
   ps=[window(.053,x),window(.053,y),window(.87,n),window(.87,m)]
   face(ps,G);path(ps+[ps[0]],.016,K)
  for x in ([-.11,1.126] if tr else [-1.21,-.368,.895]):
   z=r+.392 if abs(x-a)<.4 else low+.052
   path([(x,s*.969,z),(x,s*.983,h-.13),(x,s*.949,ht(x))],.008,K)
  for x in ([-.005] if tr else [-1.07,-.221]):box((x,s*.986,h-.112),(.165,.036,.037),S,.013)
  x=1.035 if tr else .81
  rod((x,s*.89,h+.06),(x,s*1.029,h+.138),.025,K)
  box((x,s*1.015,h+.154),(.112,.146,.136 if tr else .092),K,.032)
  box((0,s*.969,low+.081),(2.22 if tr else 1.968,.035,.053),S if tr else D,.009)
  if tr:
   for x,length in [(-1.357,2.314),(1.154,2.592)]:
    box((x,s*.98,1.005),(length,.012,.196),W,.005);box((x,s*.99,.905),(length,.011,.015),S)
   for i in range(32):
    x=random.uniform(-.08,1.14);box((x,s*.974,.459+random.random()*.074),(.057,.013,random.random()*.052),'905036',.005)
  else:
   box((-.04,s*.984,.545),(1.94,.015,.041),K,.006)
   if taxi:
    for i in range(38):box((-1.025+.052*i,s*.985,.711+.052*(i%2)),(.052,.012,.052),K)
 for s in both:
  box((s*(end+.006),0,low+.122),(.17,1.978,.204),S if tr else c,.043)
  box((s*(end+.092),0,low+.12),(.016,1.81,.04),K,.007)
  if not tr:box((-end-.01,s*.765,h-.157),(.043,.31,.197),L,.018)
  if not tr:box((-end-.034,s*.724,h-.175),(.014,.222,.042),W)
  if not tr:box((-end-.026,s*.76,h-.109),(.018,.306,.018),'fb4934')
  if tr:
   box((-end-.006,s*.903,.966),(.039,.132,.327),K,.017)
   box((-end-.021,s*.903,.968),(.028,.111,.301),L,.013)
   box((-end-.036,s*.903,.892),(.012,.104,.058),W,.005)
   box((end,s*.769,.929),(.082,.355,.447),S,.023)
   ring((end+.034,s*.769,.963),X,[(0,.15),(.03,.139),(.04,.117)],K)
   ring((end+.065,s*.769,.963),X,[(0,.115),(.02,.113),(.029,.086)],W)
   box((end+.049,s*.77,.758),(.03,.241,.046),'f39826',.01)
  else:
   box((end+.004,s*.654,.695),(.069,.449,.164),H,.027)
   for i in range(10):box((end+.04,s*(.463+.033*i),.694),(.01,.008,.127),W)
   box((end+.031,s*.835,.692),(.023,.071,.133),'ed8b21',.01)
 z=.931 if tr else .696;w=1.181 if tr else .858;j=.422 if tr else .19
 box((end+.009,0,z),(.081,w,j),S,.034);box((end+.051,0,z),(.021,w-.05,j-.043),K,.01)
 for i in range(-8,9):box((end+.065,i*w/19,z),(.016,.012,j-.043),S)
 for i in range(-2,3):box((end+.066,0,z+i*j*.174),(.019,w-.036,.012),S)
 box((-end-.04,0,.562 if tr else h-.17),(.031,.336,.15),K,.011)
 if taxi:
  box((-.26,0,1.506),(.334,.691,.064),K,.022);box((-.26,0,1.61),(.233,.637,.187),'ffe898',.043)
 finish()
if __name__=='__main__':
 car();car(taxi=True);car(True)
def arch(x,y,z,r,w,c,start=.18,stop=2.96):
 loft([[(x+j*cos(t),y+k,z+j*sin(t)) for j,k in [(r,-w),(r,w),(r+.023,w),(r+.023,-w)]] for t in [start+(stop-start)*i/20 for i in range(21)]],c,True)
def tractor():
 global node
 run('tractor',2);c='ad4032';red='8f3028'
 for s,id in zip(both,'rl'):
  for x,y,r,w in [(-.968,.745,.675,.32),(1.335,.132,.325,.158)]:
   wheel(('r' if x<0 else 'f')+id,x,s*y,r,w,'farm')
   node='wheel_'+('r' if x<0 else 'f')+id
   if x>0:
    for k in [-.04,0,.04]:tor((x,s*y+k,r),Y,.317,.009,R,24,6)
   for i in range(22 if x<0 else 0):
    t=i*tau/22
    for j in both:
     u=t+j*.004
     pts=[V((x,s*y,r))+Q(Y,-u)@Q(Z,j*.53)@V((a*w,b*w+j*w*.22,h+r*.949)) for h in [-.026,.044] for a,b in [(-.102,-.28),(.102,-.28),(.102,.28),(-.102,.28)]]
     loft([pts[:4],pts[4:]],R)
   node='body'
  arch(-.968,s*.68,.675,.737,.205,c,.44,2.47)
  box((-.922,s*.49,1.014),(.694,.047,.624),red,.022)
  box((-.366,s*.392,.723),(.815,.311,.056),A,.018)
  for i in range(5):box((-.582+i*.099,s*.397,.755),(.043,.261,.012),K)
  for i in range(16):box((.659+i*.047,s*.333,1.319),(.022,.029,.267),B,.009,-.105)
  for i in range(4):
   rod((.136+i*.2,s*.196,.848),(.136+i*.2,s*.196,1.154),.095,red)
   path([(.136+i*.2,s*.277,1.036),(.136+i*.2,s*.355,.978),(.225+i*.2,s*.355,.897)],.032,A)
  rod((.116,s*.361,.898),(.95,s*.361,.898),.043,B)
  rod((.018,s*.331,1.397),(.018,s*.486,1.397),.029,B)
  ring((-.06,s*.467,1.416),X,[(0,.041),(.061,.109),(.133,.114)],c)
  rod((.073,s*.467,1.416),(.089,s*.467,1.416),.092,W)
 rod((-.968,-.742,.675),(-.968,.742,.675),.131,B,16)
 rod((1.335,-.16,.325),(1.335,.16,.325),.077,A)
 rod((1.335,0,.325),(1.335,0,.923),.108,red)
 box((.16,0,.74),(2.603,.452,.232),red,.055)
 box((.617,0,.962),(1.538,.535,.433),B,.074)
 box((-.737,0,.774),(.871,.52,.421),red,.118)
 rows=[]
 for x,f in [(-.153,.78),(-.124,.93),(-.069,1),(1.507,1),(1.583,.95),(1.627,.83)]:
  rows.append([(x,f*y,1.34+f*z) for y,z in [(-.329,-.205),(.329,-.205),(.332,.088),(.321,.138),(.291,.179),(.246,.209),(.174,.226),(0,.235),(-.174,.226),(-.246,.209),(-.291,.179),(-.321,.138),(-.332,.088)]])
 loft(rows,c,True)
 for s in both:
  rod((-.064,.331*s,1.186),(1.51,.331*s,1.186),.012,red)
  rod((-.474,.328*s,.772),(-.553,.33*s,1.138),.012,S)
  ball((-.553,.33*s,1.138),(.033,.033,.034),K,10,6)
  rod((.71,.275*s,.792),(1.28,.275*s,.792),.073,red,12)
  rod((.455,.27*s,.754),(1.283,.27*s,.754),.026,B)
 box((1.617,0,1.211),(.134,.535,.666),red,.066)
 box((1.681,0,1.217),(.024,.448,.563),K,.011)
 for i in range(13):box((1.701,0,.964+i*.042),(.038,.455,.019),c,.007)
 rod((.533,.114,1.514),(.533,.114,2.149),.049,B)
 ring((.533,.114,1.579),Z,[(0,.055),(.051,.084),(.393,.084),(.42,.049)],A)
 box((.53,.114,2.16),(.146,.123,.021),B,.01,-.16)
 rod((1.309,0,1.56),(1.309,0,1.598),.083,S)
 rod((-.088,0,1.11),(-.541,0,1.766),.039,B)
 tor((-.541,0,1.766),(-.453,0,.656),.236,.021,K,28,6)
 for i in range(3):
  t=i*tau/3;rod((-.541,0,1.766),(-.541+.194*cos(t),.236*sin(t),1.766+.134*cos(t)),.014,S)
 path([(-1.061,0,.942),(-1.209,0,1.008),(-1.263,0,1.158),(-.993,0,1.188)],.035,B)
 loft([[(-1.014+.219*f*cos(t),.267*f*sin(t),1.218+f*f*(.104-.072*cos(t))) for t in [i*tau/24 for i in range(24)]] for f in [.04,.55,1,1.035]],c,True,False)
 finish()
def segway():
 run('segway',1.15)
 for s,id in zip(both,'rl'):
  wheel(id,0,s*.263,.24,.113)
  arch(0,s*.264,.24,.252,.073,K,.17,3.11)
  box((0,s*.112,.205),(.379,.166,.051),R,.023)
  for i in range(15):box((-.153+i*.022,s*.112,.232),(.011,.149,.006),D,.003)
  rod((.135,s*.132,1.104),(.12,s*.31,1.085),.026,R,24)
  for i in range(14):tor((.13,s*(.164+i*.01),1.102-i*.001),Y,.026,.002,K,16,5)
 box((0,0,.154),(.438,.434,.119),A,.05)
 rod((.157,0,.166),(.128,0,1.104),.033,S,24)
 rod((.157,0,.166),(.143,0,.606),.044,K,24)
 rod((.135,-.187,1.104),(.135,.187,1.104),.028,A)
 box((.135,0,1.102),(.128,.166,.096),K,.027)
 for s in both:
  box((.297,s*.117,.916),(.025,.019,.163),D,.008)
  box((.232,s*.148,.838),(.09,.016,.138),K,.006)
  box((.235,s*.158,.881),(.077,.007,.008),S)
  box((.244,s*.263,.303),(.023,.079,.046),'ee8726',.01,-.25)
 box((.22,0,.863),(.141,.295,.262),'39383at',.033)
 box((.281,0,.921),(.043,.297,.122),K,.021)
 box((.306,0,.887),(.011,.254,.018),S,.004)
 for s in both:box((.312,s*.098,.862),(.023,.032,.054),B,.008)
 finish()
if __name__=='__main__':tractor();segway()
def cart():
 global node
 run('hotdogcart',2.5)
 box((.055,0,.6),(1.533,.726,.692),S,.043)
 box((.055,0,.954),(1.62,.847,.091),H,.026)
 box((.055,0,.303),(1.544,.753,.076),A,.017)
 for s,id in zip(both,'rl'):
  y=s*.4
  for x,r,k in [(-.39,.292,'r'),(.664,.115,'f')]:
   node='wheel_'+k+id;hubs[node]=(y,-x,r);p=(x,y,r)
   tor(p,Y,r-.028,.028,R,32,8)
   tor(p,Y,r-.057,.011,H,32,6)
   for i in range(16):
    t=i*tau/16;rod(p,(x+(r-.056)*cos(t),y,r+(r-.056)*sin(t)),.005,S,6)
   rod((x,y-.029,r),(x,y+.029,r),.026,A)
   node='body'
   rod((x,s*.32,.35),(x,s*.38,r),.024,A)
  path([(-.611,s*.332,.873),(-.91,s*.332,1.013),(-1.027,s*.332,1.013)],.023,S)
  for x in [-.326,.429]:
   box((x,s*.371,.626),(.686,.024,.478),A,.009);box((x,s*.387,.626),(.655,.017,.449),S,.008)
   box((x+.21,s*.407,.778),(.124,.028,.034),B,.011)
  for i in range(9):box((.233+i*.041,s*.399,.476),(.021,.012,.101),D,.005)
  for x in [-.413,-.069,.277]:
   box((x,s*.191,1.003),(.324,.343,.019),B,.009)
   box((x,s*.191,1.024),(.303,.322,.048),S,.019)
   rod((x,s*.191,1.042),(x,s*.191,1.084),.032,K)
 rod((-1.027,-.349,1.013),(-1.027,.349,1.013),.027,K)
 for i,c in enumerate([L,'e3ad24',W]):
  ring((.671,i*.143-.141,1),Z,[(0,.046),(.174,.046),(.191,.026),(.214,.022),(.259,.005)],c)
 box((.827,0,.646),(.023,.593,.377),A,.01)
 box((.843,0,.646),(.016,.553,.332),S,.007)
 for i in range(9):box((.86,0,.545+.025*i),(.025,.394,.013),A,.006)
 for s in both:
  rod((.888,.29*s,.355),(.888,.29*s,.898),.017,H)
  rod((.809,.29*s,.392),(.888,.29*s,.392),.017,H)
  rod((.809,.29*s,.869),(.888,.29*s,.869),.017,H)
 rod((.048,0,.99),(.048,0,2.5),.022,S)
 for i in range(12):
  def umb(t,r,z):return (.048+r*cos(t),r*sin(t),z)
  t=i*tau/12;col='c62928' if i%2 else 'ffcb38'
  loft([[umb(t+j*tau/72,r,z-.052*sin(pi*j/6)*f) for j in range(7)] for r,z,f in [(.012,2.478,0),(.35,2.408,0),(.733,2.241,0),(.94,2.083,0),(.943,1.979,1)]],col,True,False,False)
  path([(.048,0,1.905),umb(t,.733,2.237),umb(t,.94,2.082)],.009,A,6)
 finish()
def tv():
 global node
 run('crttv',.46)
 loft([[(x,y*w,z*h+.235) for y,z in [(-1,-.88),(-.87,-1),(.87,-1),(1,-.88),(1,.88),(.87,1),(-.87,1),(-1,.88)]] for x,w,h in [(-.228,.142,.133),(-.207,.162,.15),(-.088,.183,.175),(.047,.248,.213),(.153,.248,.213)]],D)
 box((.164,0,.235),(.076,.5,.436),K,.018)
 box((0,0,.016),(.337,.427,.032),K,.011)
 for s in both:
  for i in range(27):box((.207,s*.226,.134+.008*i),(.011,.029,.004),D,.0016)
  for i in range(17):box((.055+i*.005,s*.249,.333),(.003,.006,.096),K,.001)
 box((.206,0,.055),(.014,.421,.045),D,.006)
 for i in range(7):box((.217,.089+.019*i,.055),(.014,.015,.011),K,.003)
 for i,c in enumerate([W,L,'edbe35']):rod((.21,-.137+i*.022,.055),(.221,-.137+i*.022,.055),.007,c)
 # recessed grille slots, input rings and bezel
 for s in both:
  for i in range(25):
   box((.211,s*.226,.138+.008*i),(.006,.027,.003),B,.0013)
  box((.205,s*.202,.237),(.012,.006,.309),D,.002)
  box((.205,0,.237+s*.152),(.012,.403,.006),D,.002)
 for i in range(3):tor((.222,-.137+i*.022,.055),X,.006,.0013,S,20,5)
 rod((.214,-.193,.055),(.225,-.193,.055),.014,K,24)
 node='screen'
 loft([[(.207+.022*(1-u*u)*(1-v*v),.2*u,.237+.15*v) for u in [j/16 for j in range(-16,17)]] for v in [k/12 for k in range(-12,13)]],G,True,False,False)
 finish()
def boom():
 run('boombox',.295)
 box((0,0,.124),(.191,.62,.241),D,.041)
 box((.088,0,.119),(.029,.609,.213),K,.013)
 for s in both:
  y=s*.207
  ring((.098,y,.11),X,[(0,.098),(.011,.096),(.022,.088),(.018,.081),(.006,.077),(.009,.068),(.005,.032)],D,40)
  tor((.119,y,.11),X,.086,.003,S,40)
  tor((.11,y,.11),X,.072,.006,R,40)
  ball((.111,y,.11),(.019,.034,.034),K,24)
  ring((.101,s*.127,.192),X,[(0,.021),(.014,.019),(.016,.013)],A)
  box((.111,s*.055,.078),(.023,.104,.079),D,.006)
  box((.124,s*.055,.083),(.008,.089,.043),G,.003)
  for j in both:
   rod((.128,s*.055+.022*j,.084),(.13,s*.055+.022*j,.084),.01,A)
  box((.13,s*.055,.054),(.004,.084,.004),S)
  for i in range(6):box((.118,s*(.014+i*.016),.136),(.027,.013,.018),S if i else L,.003)
  rod((0,s*.211,.201),(0,s*.211,.343),.014,K)
  rod((.033,s*.222,.23),(.033,s*.222,.269),.032,K,32)
  tor((.033,s*.222,.263),Z,.032,.002,S)
 for s in both:
  for i in range(10):box((-.044+i*.011,s*.311,.119),(.006,.008,.116),K,.002)
  for j in both:tor((.131,s*.055+.022*j,.084),X,.007,.0015,K,14,5)
  box((0,s*.211,.258),(.046,.041,.061),K,.007)
 box((0,0,.343),(.041,.448,.029),K,.011)
 box((.109,0,.185),(.019,.203,.053),G,.007)
 for i in range(32):box((.12,-.091+.006*i,.189),(.002,.001,.018 if i%4==0 else .009),W)
 box((.122,.013,.185),(.003,.003,.043),L)
 rod((-.059,-.269,.249),(-.059,.221,.255),.006,S)
 finish()
def camera():
 run('camcorder',.205)
 box((-.031,0,.074),(.228,.122,.143),D,.029)
 box((-.027,0,.016),(.239,.129,.032),K,.011)
 box((-.158,0,.066),(.061,.104,.113),K,.012)
 for i in range(7):box((-.186,0,.031+.011*i),(.01,.086,.005),D,.002)
 ring((.061,0,.079),X,[(0,.057),(.024,.061),(.063,.061),(.07,.054),(.087,.071),(.109,.077),(.123,.077),(.126,.068)],K,48)
 for i in range(7):tor((.089+.006*i,0,.079),X,.061,.002,A if i in (0,6) else R,40,6)
 tor((.166,0,.079),X,.076,.0025,L,48)
 ball((.183,0,.079),(.014,.067,.067),'243d47g',40,16)
 path([(-.111,0,.139),(-.09,0,.201),(.019,0,.201),(.045,0,.131)],.016,K,12)
 ring((-.119,0,.145),(-1,0,0),[(0,.022),(.04,.023),(.061,.034),(.077,.034)],R)
 rod((-.018,.039,.182),(.156,.039,.182),.019,K,24)
 for i in range(16):tor((.049+i*.006,.039,.182),X,.019,.0017,D,20,5)
 rod((.024,.002,.182),(.024,.04,.182),.011,A)
 box((-.036,.068,.076),(.151,.029,.109),K,.013)
 for i in range(5):rod((-.097+.025*i,.079,.113),(-.097+.025*i,.087,.113),.007,S if i else L)
 rod((.037,-.072,.029),(.037,-.072,.111),.011,A)
 box((.036,-.136,.074),(.02,.126,.093),D,.008)
 for i in range(13):box((-.092+i*.008,.085,.056),(.004,.006,.036),B,.001)
 for x in [-.093,-.031]:
  ring((x,.084,.081),Y,[(0,.017),(.007,.017),(.01,.014)],K,24)
  tor((x,.095,.081),Y,.013,.0015,A,20,5)
  box((x,.096,.09),(.002,.003,.007),W)
 box((.047,-.135,.075),(.006,.098,.057),K,.002)
 for i in range(5):box((.051,-.104-i*.016,.075),(.005,.003,.038),D,.001)
 box((.025,-.136,.074),(.004,.111,.08),G,.001)
 finish()
if __name__=='__main__':cart();tv();boom();camera()
