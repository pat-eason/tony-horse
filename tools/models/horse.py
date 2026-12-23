import sys
sys.path.insert(0,'tools/models')
sys.dont_write_bytecode=True
import build as b
from build import *
run('horsestatue',3.2)
C='906341m';pat='497c69m'
def muscle(p,q,r,w=None):
 d=V(q)-V(p);ball((V(p)+V(q))/2,(d.length*.61,w or r,r),C,20,12,-atan2(d.z,d.x))
def strand(ps,rs,c=C):
 for i,(p,r) in enumerate(zip(ps,rs)):
  ball(p,(r,r,r),c,12,7)
  if i:rod(ps[i-1],p,rs[i-1],c,12,r)
ball((-.411,0,1.375),(.425,.367,.471),C,24,16,-.5)
ball((-.057,0,1.729),(.728,.361,.402),C,28,18,-.805)
ball((.299,0,2.027),(.374,.378,.421),C,24,16,-.84)
muscle((.086,0,2.047),(.473,0,2.884),.288,.21)
muscle((.354,0,2.021),(.547,0,2.788),.229,.194)
ball((.551,0,2.807),(.265,.176,.207),C,24,12,.23)
muscle((.572,0,2.889),(.99,0,2.571),.133,.135)
ball((.977,0,2.535),(.149,.136,.117),C,20,12,.57)
muscle((.561,0,2.689),(.988,0,2.453),.084,.098)
for s in both:
 y=s*.231;f=.115*s
 ball((-.432+f,y,1.329),(.29,.188,.393),C,20,14,-.13)
 muscle((-.504+f,y,1.543),(-.194+f,y,1.012),.174,.153)
 strand([(-.482+f,y,1.343),(-.237+f,y,1.048),(-.558+f,y,.694),(-.507+f,y,.369),(-.427+f,y,.248)],[.213,.134,.078,.065,.071])
 muscle((-.246+f,y,1.07),(-.558+f,y,.707),.103,.095)
 muscle((.064,y,2.17),(.493,y,1.929),.158,.145)
 muscle((.45,y,1.95),(.271,y,1.658),.131,.113)
 knee=(.716+.067*s,y,1.826+.207*s)
 strand([(.461,y,1.978),(.314,y,1.711),knee,(knee[0]-.111,y,1.559+.195*s),(knee[0]-.084,y,1.481+.195*s)],[.13,.115,.082,.058,.051])
 muscle((.308,y,1.72),knee,.094,.089)
 muscle((.19,s*.148,2.215),(.471,s*.127,2.741),.088,.072)
 ball((.576,s*.094,2.741),(.144,.099,.154),C)
 strand([(.433,s*.107,2.923),(.429,s*.128,3.045),(.467,s*.15,3.164)],[.059,.052,.015])
 ball((.741,s*.115,2.837),(.087,.058,.054),C,16,9,.21)
 ball((1.008,s*.096,2.56),(.071,.054,.062),C)
strand([(-.696,0,1.493),(-1.006,0,1.333),(-1.11,.082,1.001),(-1.034,.132,.646),(-1.182,.146,.291)],[.106,.141,.145,.115,.084])
# union and relax
p,f=b.data.pop('body')
me=bpy.data.meshes.new('clay');me.from_pydata([v for v,c in p],[],[v for v,m,s in f]);me.update()
ob=bpy.data.objects.new('clay',me);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
me.remesh_voxel_size=.018
bpy.ops.object.voxel_remesh()
for typ in ['SMOOTH','DECIMATE']:
 md=ob.modifiers.new('shape',typ)
 if typ=='SMOOTH':md.factor=.68;md.iterations=7
 else:md.ratio=10700/sum(len(p.vertices)-2 for p in ob.data.polygons)
 bpy.ops.object.modifier_apply(modifier=md.name)
me=ob.data
a=[];faces=[];adj=[set() for v in me.vertices]
for p in me.polygons:
 faces.append((list(p.vertices),'metal',True))
 for i in p.vertices:adj[i].update(p.vertices)
for v in me.vertices:
 x,y,z=v.co
 curv=sum((me.vertices[i].co-v.co).dot(v.normal) for i in adj[v.index])/len(adj[v.index])
 t=max(0,min(1,.25+curv*140+.14*sin(19*x+11*z)*cos(23*y)+random.uniform(-.11,.11)))
 a.append((tuple(v.co),(.298-.242*t,.139+.072*t,.057+.104*t,1)))
b.data['body']=(a,faces)
bpy.data.objects.remove(ob,do_unlink=True)
for s in both:
 y=s*.231
 ring((-.385+.115*s,y,.168),Z,[(0,.112),(.035,.114),(.122,.079)],'593d2cm')
 ring((.632+.067*s,y,1.493+.195*s),(.428,0,-1),[(0,.06),(.082,.092),(.119,.091)],'533b2em')
 ball((.738,s*.16,2.826),(.044,.019,.03),'362c23m',12,7,.34)
 ball((1.042,s*.135,2.56),(.037,.016,.023),'362c23m',12,7,.69)
 path([(.907,s*.105,2.478),(.987,s*.127,2.481),(1.082,s*.078,2.469)],.007,'41382cm',6)
def lock(pts,widths,col):
 rows=[]
 for i,(p,r) in enumerate(zip(pts,widths)):
  d=V(pts[min(len(pts)-1,i+1)])-V(pts[max(i-1,0)])
  u,v,w=axes(d)
  rows.append([V(p)+r*(u*cos(j*tau/7)+v*sin(j*tau/7)) for j in range(7)])
 loft(rows,col,True)
for i in range(14):
 z=i*.045;x=.397-z*.484+.025*sin(i)
 lock([(x,0,2.955-z),(x-.116,.051,2.933-z),(x-.192,.111,2.867-z),(x-.194,.154,2.785-z),(x-.161,.18,2.718-z),(x-.184,.193,2.637-z+.046*cos(i))],[.054,.069,.071,.058,.044,.004],C if i%4 else '735438m')
for i in range(8):
 y=(i-3)*.037
 lock([(-.747,y,1.536),(-1.036,y,1.414),(-1.193,y+.041,1.182),(-1.23,y+.081,.981),(-1.165,y+.121,.674),(-1.24,y+.137,.413),(-1.303+.064*sin(i),y+.121,.152)],[.04,.055,.053,.048,.054,.041,.006],C)
ball((-1.134,.12,.123),(.317,.268,.183),'5f5c55t',9,5)
for i in range(10):
 x=-.55+random.uniform(-.524,.448);y=random.uniform(-.342,.342)
 ball((x,y,.113),(.288,.241,.102+random.random()*.071),'666355t',8,4,.12)
ring((-.582,0,0),Z,[(0,.79),(.085,.782),(.16,.672)],'534e46t',16)
finish()
