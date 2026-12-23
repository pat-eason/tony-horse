"""Run Blender -b -P dressing.py from the desired sheet and notes directory."""
import sys, json, struct, random
from pathlib import Path
from math import *
import bpy, numpy as np
from mathutils import Vector as V, Quaternion as Q
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).parent))
import build
out=Path(__file__).resolve().parents[2]/'public/models'
K='20242a'; D='464950'; S='b6b6acm'; A='65686bm'; W='eee4cct'; R='242328r'; L='b52e22'; G='192831g'
X,Y,Z=(1,0,0),(0,1,0),(0,0,1)
both=(-1,1)
def begin(id,w,h,d,limit):
 global parts,name,size,budget
 parts=[];name=id;size=(w,h,d);budget=limit
 random.seed(42)
def loft(rows,c,s=False,convex=False):
 n=len(rows[0]);k=n*(len(rows)-1)
 faces=[([i+j,i+(j+1)%n,i+n+(j+1)%n,i+n+j],s) for i in range(0,k,n) for j in range(n)]
 faces.extend([(list(range(n))[::-1],False),(list(range(k,k+n)),False)])
 parts.append(([V(p) for row in rows for p in row],faces,c,convex))
def rect(a,b,e=0):
 return [(a-e,b),(-a+e,b),(-a,b-e),(-a,-b+e),(-a+e,-b),(a-e,-b),(a,-b+e),(a,b-e)] if e else [(a,b),(-a,b),(-a,-b),(a,-b)]
def box(x,y,z,w,h,d,c,e=0,t=0,axis=X):
 a,b,f=w/2,h/2,d/2
 rows=[]
 for l,r in ([(-f,e),(-f+e,0),(f-e,0),(f,e)] if e else [(-f,0),(f,0)]):
  rows.append([V((x,y,z))+Q(axis,t)@V((u,v,l)) for u,v in rect(a-r,b-r)])
 loft(rows,c,False,True)
def panel(x,y,z,w,h,d,c,e):
 loft([[(x+a,y+b,z+l) for a,b in rect(w/2,h/2,e)] for l in (-d/2,d/2)],c,False,True)
def turn(p,axis,profile,c,n=12):
 u,v,w=build.axes(axis)
 loft([[V(p)+w*l+r*(u*cos(i*tau/n)+v*sin(i*tau/n)) for i in range(n)] for l,r in profile],c,True)
def rod(p,q,r,c,n=8):
 d=V(q)-V(p);turn(p,d,[(0,r),(d.length,r)],c,n)
def tube(points,r,c,n=6):
 ps=list(map(V,points));rows=[]
 for i,p in enumerate(ps):
  w=(ps[min(i+1,len(ps)-1)]-ps[max(i-1,0)]).normalized()
  u=build.axes(w)[0] if not i else (u-w*u.dot(w)).normalized()
  v=w.cross(u);a=r[i] if isinstance(r,list) else r
  rows.append([p+a*(u*cos(j*tau/n)+v*sin(j*tau/n)) for j in range(n)])
 loft(rows,c,True)
def plate(x,y,z,w,h,c,t=0):
 parts.append(([V((x,y,z))+Q(Z,t)@V((a,b,0)) for a,b in rect(w/2,h/2)], [([0,1,2,3],False)],c,False))
def shoegrid():
 begin('shoegrid',2.30,1.94,.46,2240)
 for s in both:
  box(s*1.075,.97,-.177,.071,1.94,.075,K,.009)
  box(s*1.075,.038,0,.115,.076,.46,D,.012)
 box(0,1.85,-.171,2.14,.14,.06,K,.009)
 for j in range(3):
  h=.26+j*.59;z=.04-.04*j
  box(0,h-.03,z,2.3,.06,.38,D,.01)
  box(0,h-.025,z+.19,2.28,.033,.009,K)
  for s in both:rod((s*1.075,h-.21,-.16),(s*1.075,h-.053,z+.12),.019,K,5)
  for i in range(3):
   x=(i-1)*.72+(.075 if j==1 else -.055)
   q=Q(Y,(-1 if j==1 else 1)*(.92+.13*i))
   def pt(a,b,l):return V((x,h,z))+q@V((a,b,l))
   def foot(y,f):
    return [pt(a*f,y+max(0,l-.101)*.19,l*f) for a,l in [(.04,-.157),(-.04,-.157),(-.055,-.11),(-.049,-.024),(-.066,.07),(-.054,.135),(-.025,.16),(.032,.156),(.063,.113),(.057,.035),(.046,-.049),(.054,-.119)]]
   loft([foot(0,.96),foot(.013,1),foot(.033,1)],'e8dfc7r')
   rows=[]
   for l,w,y in [(-.15,.041,.135),(-.09,.052,.138),(-.026,.046,.15),(.065,.059,.087),(.122,.049,.076),(.154,.025,.056)]:
    rows.append([pt(a*w,.03+(y-.03)*b,l) for a,b in [(1,0),(.93,.58),(.55,1),(-.55,1),(-.93,.58),(-1,0)]])
   loft(rows,['b52721t','922420t','cd3928t'][j],True)
   loft([[pt(a*r,y+b*.004,-.091+b*.045) for a,b in rect(1,1,.42)[::-1]] for y,r in [(.134,.034),(.145,.031)]], '351f21t')
   for k in range(4):
    l=-.015+.02*k
    parts.append(([pt(a,.155-(l+b+.026)*.69,l+b) for a,b in rect(.033,.004)], [([3,2,1,0],False)],'eee2cet',False))
   for s in both:
    parts.append(([pt(s*a,b,l) for a,b,l in [(.05,.044,-.07),(.05,.044,-.042),(.059,.092,.029),(.056,.105,.019)]],[([0,1,2,3][::-s],False)],W,False))
def tvbank():
 begin('tvbank',2.16,1.68,.62,1960)
 for j in range(3):
  for i in range(2):
   x=(i-.5)*1.08;y=.28+.56*j;live=(i+j)%2
   def shell(rows,c,s=False):
    loft([[(x+dx+a,y+b,z) for a,b in rect(w,h,e)] for z,w,h,e,dx in rows],c,s)
   shell([(-.31,.36,.196,.034,0),(.036,.513,.26,.026,0),(.05,.54,.28,.024,0),(.255,.54,.28,.024,0),(.279,.519,.26,.022,0)],'c7b99ft')
   shell([(.278,.426,.245,.049,-.075),(.295,.411,.23,.046,-.075)],'403d39t')
   shell([(.294,.393,.217,.051,-.075),(.319,.337,.19,.061,-.075),(.338,.222,.124,.043,-.075)],'759da2g' if live else '273037g',True)
   x+=.425
   for k in range(10):plate(x,y+.024+k*.02,.280,.114,.009,'403a33t')
   for k in range(2):turn((x,y-.053-k*.095,.278),Z,[(0,.044),(.026,.044),(.031,.037)],'514a40t',8)
   box(x,y-.221,.285,.119,.033,.014,'433e39t')
   if live:box(x-.033,y-.221,.295,.028,.014,.009,'68ff65l')
   for k in range(6):
    for s in both:
     xx=x-.425+.5406*s
     parts.append((list(map(V,[(xx,y+a,.088+.025*k+b) for a,b in rect(.146,.006)])),[([0,1,2,3][::s],False)],'625949t',False))
def newsbox():
 begin('newsbox',.52,1.13,.45,760)
 c='aa3226'
 box(0,.041,0,.5,.082,.398,'752721',.014)
 for s in both:
  rod((s*.194,.071,.159),(s*.194,.09,.159),.016,A,6)
  box(s*.205,.988,.18,.017,.058,.019,'752721')
  for y in [.53,.883]:rod((s*.211,y,.231),(s*.211,y,.239),.007,S,6)
 box(0,.261,-.034,.38,.4,.29,c,.016)
 box(0,.738,-.015,.491,.598,.382,c,.014)
 box(0,1.064,-.005,.52,.071,.435,c,.014,.14)
 box(0,.708,.187,.457,.467,.046,'722821',.008)
 panel(0,.715,.211,.397,.354,.012,G,.015)
 for s in both:
  box(.213*s,.714,.217,.031,.43,.035,c,.005)
  box(0,.711+.203*s,.217,.421,.049,.035,c,.005)
  rod((s*.11,.486,.22),(s*.204,.486,.22),.016,A)
  rod((s*.106,.914,.23),(s*.106,.914,.282),.012,S)
 rod((-.118,.914,.28),(.118,.914,.28),.014,S)
 box(.121,.988,.193,.149,.079,.049,S,.007)
 box(.121,.997,.22,.081,.012,.012,K)
 box(-.086,.986,.183,.208,.057,.017,'e4ccb0',.005)
 box(0,.475,.233,.084,.066,.037,S,.006)
 rod((0,.477,.25),(0,.477,.263),.018,A,10)
 plate(0,.477,.264,.006,.019,K)
 for i in range(4):box(0,.136+i*.03,.114,.236,.009,.012,'66241c')
def feedstack():
 begin('feedstack',1.14,.78,.8,1320)
 for i in range(3):
  box((i-1)*.49,.062,0,.099,.094,.77,'9a693et')
  box((i-1)*.49,.012,0,.128,.024,.79,'bb8854t')
 for i in range(7):
  z=(i-3)*.115
  for a,b in ([(-.57,-.143),(-.122,.57)] if i in (1,6) else [(-.57,.57)]):
   box((a+b)/2,.119,z,b-a,.031,.103,'d4a467t' if i%2 else 'bf905at')
 for j in range(2):
  for s in both:
   q=Q(Y,.058*s*(1-2*j))
   def row(l,r):
    return [V((.03*s,.29+j*.301,s*.188))+q@V((l,.154*r*copysign(abs(sin(t))**.64,sin(t))+.023*(l/.53)**2+.018*sin(9*l+2*j+s)*abs(l/.53)+.009*cos(t*3+l*12),.19*r*(1+.047*sin(21*l+3*t+j))*copysign(abs(cos(t))**.72,cos(t)))) for t in [i*tau/10 for i in reversed(range(10))]]
   loft([row(l,r) for l,r in [(-.528,.26),(-.485,.78),(-.351,.976),(-.081,1),(.052,.905),(.31,1),(.46,.84),(.525,.26)]],'d2aa63t' if s==1 else 'bd914et',True)
   for a in both:
    # Stitching follows the cloth, with a pinched folded end.
    loft([row(a*l,r) for l,r in [(.354,.995),(.392,.961)][::a]],'66734ct',True)
    del parts[-1][1][-2:]
    loft([row(a*l,r) for l,r in [(.522,.301),(.541,.184)][::a]],'a3834bt',True)
    del parts[-1][1][-2 if a==1 else -1]
def hose():
 begin('hose',.74,.81,.2,1280)
 panel(0,.703,-.075,.24,.21,.035,L,.027)
 box(0,.738,.013,.201,.035,.165,'85231b',.007)
 panel(0,.755,.095,.225,.102,.023,L,.017)
 ps=[]
 for i in range(73):
  a=i*tau/24;r=.362-.00177*i+.007*sin(3*a)
  ps.append((r*sin(a),.407+.00068*i+(.363-.00175*i)*cos(a),-.048+i*.00148))
 ps.extend([(.146,.652,.063),(.278,.61,.068),(.35,.546,.066),(.349,.43,.062)])
 tube(ps,.021,'365a47r',6)
 p=(.349,.432,.062)
 turn(p,(0,-1,0),[(0,.025),(.036,.026),(.041,.036),(.066,.036),(.086,.026),(.152,.021),(.167,.031),(.203,.031),(.209,.025)],S,10)
 rod((.349,.224,.062),(.349,.219,.062),.018,R)
 tube([(.33,.372,.062),(.284,.334,.062),(.289,.251,.062)],.009,A)
 for s in both:rod((s*.079,.75,.105),(s*.079,.75,.115),.011,S,6)
def soda():
 begin('soda',1.02,1.78,.68,1560)
 box(0,.067,-.02,.919,.134,.586,R,.015)
 box(0,.469,0,1.02,.718,.65,S,.016)
 box(0,.48,.329,.95,.62,.026,'34373br',.01)
 for x in [-.422,.422]:
  for y in [.208,.752]:rod((x,y,.34),(x,y,.348),.009,S,6)
 for i in range(10):box(0,.23+i*.022,.347,.76,.009,.014,A)
 box(0,1.259,-.156,1.016,.912,.337,A,.014)
 box(0,1.093,.016,.936,.459,.018,R)
 box(0,.844,0,1.02,.069,.674,R,.012)
 for i in range(32):box((i-15.5)*.03,.883,.177,.016,.014,.271,S)
 box(0,1.553,0,1.02,.454,.671,R,.023)
 panel(0,1.619,.337,.951,.23,.023,'ffb236l',.026)
 for s in both:box(s*.499,1.54,0,.038,.387,.629,S,.008)
 for i,c in enumerate(['ae2319','d77b1c','307558','872331','38688f','b5371f']):
  x=(i-2.5)*.154
  box(x,1.393,.274,.131,.154,.164,R,.011)
  box(x,1.409,.362,.112,.104,.014,c)
  plate(x,1.38,.37,.088,.009,'f9db99')
  turn((x,1.323,.258),(0,-1,0),[(0,.056),(.032,.055),(.052,.032),(.081,.029)],R,8)
  box(x,1.219,.165,.031,.214,.012,S,0,.22)
  box(x,1.124,.146,.073,.058,.021,A,.007)
def payphone():
 begin('payphone',.54,.91,.34,1680)
 c='275582'
 box(0,.455,-.143,.539,.91,.045,c,.01)
 box(0,.883,.004,.54,.054,.335,'33669b',.009)
 for s in both:
  loft([[(x,y,z) for y,z in [(.009,-.135),(.87,-.135),(.87,.155),(.747,.155),(.43,.037),(.041,.037),(.009,.012)]] for x in sorted([.242*s,.269*s])],c)
  box(s*.212,.799,-.109,.029,.077,.034,'173c62',.005)
 box(.012,.482,-.037,.382,.644,.172,'252932',.019)
 box(.061,.571,.055,.254,.429,.037,S,.008)
 box(.012,.255,.054,.342,.194,.035,A,.007)
 box(.019,.717,.078,.116,.071,.02,K,.004)
 plate(.019,.717,.089,.095,.052,'e3d5ac')
 turn((.136,.712,.072),Z,[(0,.041),(.017,.043),(.026,.035)],A,16)
 box(.136,.712,.101,.009,.051,.009,R)
 box(.036,.516,.077,.155,.21,.023,K,.006)
 for i in range(3):
  for j in range(4):
   x=-.009+i*.045;y=.584-j*.045
   box(x,y,.097,.037,.034,.022,S,.004)
   plate(x,y,.109,.008,.013,K)
 box(-.067,.241,.075,.119,.099,.011,S,.003)
 for i in range(6):plate(-.068,.212+.011*i,.082,.094 if i!=5 else .061,.005,K)
 box(.091,.25,.077,.132,.088,.023,R,.006)
 box(-.067,.241,.075,.119,.099,.011,S,.003)
 for i in range(6):plate(-.068,.212+.011*i,.082,.094 if i!=5 else .061,.005,K)
 box(.091,.254,.093,.105,.061,.017,S,.004,-.26)
 for i in range(6):box(.148,.44+i*.023,.076,.044,.008,.008,K)
 for y in [.382,.703]:
  box(-.133,y,.079,.123,.093,.076,A,.01)
  turn((-.136,y,.095),Z,[(0,.055),(.039,.066),(.06,.062),(.069,.046)],R,14)
  rod((-.136,y,.163),(-.136,y,.167),.031,'37383br',10)
 tube([(-.136,y,z) for y,z in [(.382,.135),(.428,.153),(.478,.161),(.609,.161),(.662,.153),(.703,.135)]],[.044,.034,.026,.026,.034,.044],R,10)
 tube([(-.137,.337,.137),(-.165,.263,.13),(-.182,.112,.106)]+[(-.103-.079*cos(a),.113-.088*sin(a),.106-.023*a) for a in [i*pi/14 for i in range(1,15)]]+[(-.024,.177,.031)],.008,A,7)
def milkchurn():
 begin('milkchurn',.41,.72,.41,840)
 turn((0,0,0),Y,[(.022,.192),(.067,.199),(.49,.17),(.561,.122),(.581,.118),(.639,.119)],'969893t',16)
 def rim(prof):turn((0,0,0),Y,prof,S,16)
 rim([(0,.195),(.008,.205),(.041,.205),(.049,.199)])
 rim([(.449,.174),(.457,.181),(.477,.18),(.482,.172)])
 rim([(.611,.12),(.617,.135),(.636,.136),(.656,.127),(.665,.112)])
 for s in both:
  tube([(s*x,y,0) for x,y in [(.122,.535),(.17,.552),(.193,.57),(.193,.609),(.173,.621),(.111,.597)]],.013,A,6)

 tube([(-.061,.661,0),(-.051,.704,0),(.051,.704,0),(.061,.661,0)],.011,A,6)
def trays():
 begin('trays',.57,1.36,.58,1080)
 box(0,.143,0,.57,.056,.58,A,.011)
 for s in both:
  for t in both:
   x=s*.263;z=t*.267
   box(x,.75,z,.026,1.22,.026,S)
   box(x*.82,.094,z*.82,.043,.076,.047,A)
   rod((x*.82-.024,.054,z*.82),(x*.82+.024,.054,z*.82),.054,R,9)
   rod((x*.82-.028,.054,z*.82),(x*.82+.028,.054,z*.82),.019,S,6)
  box(s*.263,1.344,0,.032,.032,.56,S)
 for j in range(4):
  y=.174+j*.293
  if j:box(0,y-.017,0,.542,.029,.56,A)
  for i in range(6):
   c=['217876','d56929'][(j+i//5)%2]
   loft([[(a,y+i*.044+b,l) for a,l in rect(w,d)[::-1]] for b,w,d in [(-.003,.231,.249),(.01,.245,.263),(.041,.245,.263)]],c)
   plate(0,y+.018+i*.044,.264,.124,.014,'383737')
   plate(0,y+.036+i*.044,.264,.482,.006,'64a69b' if c=='217876' else 'f3a557')
 for s in both:
  box(s*.235,1.332,0,.019,.049,.521,'217876',.004)
  box(0,1.332,s*.253,.46,.049,.019,'217876',.004)
  box(s*.264,.758,0,.023,1.156,.019,S)
  for j in range(4):
   box(s*.263,.317+j*.293,0,.024,.016,.528,A)
 box(0,1.344,-.267,.538,.032,.031,S)
def parcelstack():
 begin('parcelstack',.9,.67,.54,440)
 for j,(x,y,z,w,h,d,t) in enumerate([(0,.138,0,.89,.276,.52,.022),(-.192,.413,-.009,.46,.274,.448,-.063),(.216,.473,.014,.331,.394,.391,.11)]):
  q=Q(Y,t);p=V((x,y,z))
  a=w/2;b=h/2;f=d/2
  def at(u,v,l):return p+q@V((u,v,l))
  rows=[]
  for v,e in [(-b,.004),(-b+.009,0),(b-.054,0),(b-.008,.001),(b,.006)]:
   cut=.074 if j==2 and v>b-.05 else .009
   rows.append([at(u,v,l) for u,l in [(a-e,-f+e),(-a+e,-f+e),(-a+e,f-e),(a-cut,f-e),(a-e,f-cut)]])
  loft(rows,['af7947t','cca06at','be8d55t'][j])
  for s in both:
   box(*at(0,b-.044,s*(f+.001)),.064,.087,.003,'d2ac74',0,t,Y)
   box(*at(0,b+.001,s*(f-.028)),w-.019,.003,.043,'d7b47e',0,t,Y)
  box(*at(0,b+.002,0),.064,.003,d,'dbb783',0,t,Y)
  box(*at(-a*.55,.004,f+.002),.118,.079,.003,W,0,t,Y)
  for k in range(4):
   parts.append(([at(-a*.55-.011+u,.027-.011*k+v,f+.004) for u,v in rect(.037-.004*k,.002)], [([0,1,2,3],False)],'736654t',False))
def meter():
 begin('meter',.46,.81,.2,720)
 box(0,.442,-.043,.46,.526,.112,'767b79',.014)
 box(0,.453,.016,.426,.477,.023,'989b94',.008)
 for s in both:
  x=s*.127
  turn((x,0,-.05),Y,[(0,.032),(.129,.032),(.132,.044),(.161,.044),(.162,.036),(.19,.036)],S,6)
  for y in [.245,.66]:rod((s*.185,y,.027),(s*.185,y,.036),.012,A,6)
 turn((0,.612,.025),Z,[(0,.187),(.016,.198),(.062,.184),(.063,.161)],A,20)
 turn((0,.612,.087),Z,[(0,.158),(.012,.148),(.016,.112)],'c7d5c8g',20)
 for i in range(31):
  t=(i-15)*.145
  plate(.128*sin(t),.612+.128*cos(t),.103,.006,.03 if i%5==0 else .014,K,-t)
 plate(-.042,.649,.105,.009,.157,'a02e21',.84)
 rod((0,.612,.103),(0,.612,.11),.021,K,10)
 box(0,.551,.106,.137,.045,.007,K)
 for i in range(5):plate((i-2)*.025,.551,.11,.017,.026,'f7ebc4')
 box(0,.339,.036,.229,.091,.026,A,.005)
 plate(0,.339,.05,.202,.066,K)
 for i in range(4):plate(0,.32+i*.012,.051,.167,.004,'dfd4b3')
def ticketstrip():
 begin('ticketstrip',.78,.28,.028,240)
 panel(0,.14,0,.78,.28,.019,K,.019)
 for i,digit in enumerate(['abcdef','abc','abcdfg']):
  x=(i-1)*.199-.052
  for s in both:
   box(x,.14+s*.054,.011,.181,.104,.005,W)
   box(x+s*.081,.14,.014,.011,.039,.006,D)
  for k,(a,b,w,h) in zip('abcdefg',[(0,.081,.091,.017),(.046,.041,.017,.075),(.046,-.041,.017,.075),(0,-.081,.091,.017),(-.046,-.041,.017,.075),(-.046,.041,.017,.075),(0,0,.091,.015)]):
   if k in digit:plate(x+a,.14+b,.014,w,h,'292626t')
 turn((.311,.14,.009),Z,[(0,.041),(.006,.041),(.009,.035)],'f1271bl',10)
preview=[]
notes=['# Dressing props','Measured GLB positions in metres, X × Y × Z. +Y up, +Z front.','',
 '|ID|Triangles|Budget|Bounds min|Bounds max|Size|Materials|','|---|---:|---:|---|---|---|---|']
def buried_test():
 # For stepped and curved parts, test containment against their original shells.
 from mathutils.bvhtree import BVHTree
 trees=[]
 for pts,faces,c,solid in parts:
  if len(faces)<3:continue
  tree=BVHTree.FromPolygons(pts,[f for f,_ in faces])
  xyz=np.array(pts)
  trees.append((pts,xyz.min(0),xyz.max(0),tree))
 def buried(pts,face):
  vs=[pts[j] for j in face]
  center=sum(vs,V())/len(vs)
  normal=(vs[1]-vs[0]).cross(vs[2]-vs[0]).normalized()
  sample=[p.lerp(center,.0003)+normal*.000002 for p in vs+[center]]
  low=np.min(sample,0); high=np.max(sample,0)
  for other,a,b,t in trees:
   if other is pts or (low<a).any() or (high>b).any():continue
   def inside(p):
    for direction in ((.733,.456,.62),(-.31,.81,-.54)):
     hit,n,_,_=t.ray_cast(p,V(direction))
     if hit is None or n.dot(V(direction))<=0:return False
    return True
   if all(inside(p) for p in sample):return True
  return False
 return buried

def finish():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 buried=buried_test()
 coords=np.array([p for pts,*_ in parts for p in pts])
 low=coords.min(0);high=coords.max(0);offset=(high+low)/2;offset[1]=low[1]
 verts=[];polys=[];cols=[];mats={}
 for pts,faces,c,solid in parts:
  m={'':'paint','t':'matte','r':'rubber','m':'metal','l':'lamp','g':'glass'}[c[6:]]
  mats.setdefault(m,len(mats))
  indices={}
  for face,s in faces:
   if buried(pts,face):continue
   for j in face:
    if j in indices:continue
    indices[j]=len(verts)
    x,y,z=(np.array(pts[j])-offset)*size/(high-low)
    verts.append((x,-z,y))
    dust=max(0,1-y/size[1]*5)
    fac=random.uniform(.9,1.08)*(1-.32*dust)
    cols.append(tuple(min(1,(int(c[i:i+2],16)/255)**2.2*fac+.012*dust) for i in (0,2,4))+(1,))
   polys.append(([indices[j] for j in face],mats[m],s))
 me=bpy.data.meshes.new('body');me.from_pydata(verts,[],[p for p,m,s in polys]);me.update()
 ob=bpy.data.objects.new('body',me);bpy.context.collection.objects.link(ob)
 for m in mats:
  mt=bpy.data.materials.new(m);mt.use_nodes=True
  bs=mt.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(1,1,1,1)
  bs.inputs['Metallic'].default_value=.9 if m=='metal' else 0
  bs.inputs['Roughness'].default_value={'glass':.06,'rubber':.95,'matte':.85,'lamp':.3}.get(m,.35)
  me.materials.append(mt)
 for poly,(_,m,s) in zip(me.polygons,polys):poly.material_index=m;poly.use_smooth=s
 attr=me.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
 for i,v in enumerate(cols):attr.data[i].color=v
 bpy.context.view_layer.update();build.scale=size[1];build.bake()
 preview.append((verts,polys,[tuple(v.color) for v in attr.data]))
 path=out/(name+'.glb')
 bpy.ops.export_scene.gltf(filepath=str(path),export_vertex_color='ACTIVE',export_yup=True,export_cameras=False)
 raw=path.read_bytes();end=20+struct.unpack_from('<I',raw,12)[0];doc=json.loads(raw[20:end])
 def read(i):
  a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']]
  return np.frombuffer(raw,{5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']],a['count']*(3 if a['type']=='VEC3' else 1),end+8+v.get('byteOffset',0)+a.get('byteOffset',0))
 tris=0;points=[]
 assert len(doc['meshes'])==1 and not doc.get('textures')
 for p in doc['meshes'][0]['primitives']:
  att=p['attributes'];assert 'COLOR_0' in att and 'NORMAL' in att
  xyz=read(att['POSITION']).reshape(-1,3);points.extend(xyz)
  ids=read(p['indices']).reshape(-1,3);tris+=len(ids)
  a,b,c=xyz[ids].transpose(1,0,2)
  assert np.all(np.linalg.norm(np.cross(b-a,c-a),axis=1)>1e-10)
 lo=np.min(points,0);hi=np.max(points,0)
 assert np.allclose(hi-lo,size) and np.allclose(lo,[-size[0]/2,0,-size[2]/2])
 def fmt(v):return ' × '.join('%.3f'%x for x in v)
 print('RESULT',name,tris,budget,len(mats),flush=True)
 assert tris<=budget and len(mats)<=4 and len(doc['meshes'][0]['primitives'])==len(mats)
 notes.append(f'|{name}|{tris}|{budget}|{fmt(lo)}|{fmt(hi)}|{fmt(hi-lo)}|{", ".join(mats)}|')
def sheet():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 sc=bpy.context.scene;sc.render.engine='BLENDER_WORKBENCH';sh=sc.display.shading;sh.light='STUDIO';sh.color_type='VERTEX';sh.show_cavity=True;sh.cavity_type='BOTH';sc.display.render_aa='8'
 sc.render.resolution_x=1600;sc.render.resolution_y=1200;sc.render.resolution_percentage=100
 cam=bpy.data.cameras.new('cam');ob=bpy.data.objects.new('cam',cam);sc.collection.objects.link(ob);sc.camera=ob;cam.type='ORTHO';cam.ortho_scale=4;ob.location=(0,0,10)
 for i,(verts,polys,colors) in enumerate(preview):
  q=V((.42,-1,.31 if i!=11 else .09)).to_track_quat('Z','Y').inverted()
  pts=np.array([q@V(p) for p in verts]);hi=pts.max(0);lo=pts.min(0)
  pts=(pts-(hi+lo)/2)*.88/max((hi-lo)[:2])+[i%4-1.5,1-i//4,0]
  me=bpy.data.meshes.new('preview');me.from_pydata(pts.tolist(),[],[p for p,m,s in polys]);me.update()
  for f,(_,m,s) in zip(me.polygons,polys):f.use_smooth=s
  attr=me.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
  for j,v in enumerate(colors):attr.data[j].color=v
  sc.collection.objects.link(bpy.data.objects.new('preview',me))
 sc.world=bpy.data.worlds.new('Neutral')
 sc.world.color=(.13,.14,.155);sh.background_type='WORLD'
 sc.render.filepath=str(Path.cwd()/'sheet.png');bpy.ops.render.render(write_still=True)
for fn in (shoegrid,tvbank,newsbox,feedstack,hose,soda,payphone,milkchurn,trays,parcelstack,meter,ticketstrip):
 fn();finish()
Path('notes.md').write_text('\n'.join(notes)+'\n')
sheet()
