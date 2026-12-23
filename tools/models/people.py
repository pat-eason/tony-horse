"""Blender -b -t 6 -P people.py -- ped0 ...   (output previews in cwd)"""
import bpy as b,numpy as np,sys,math,json,struct
from pathlib import Path
from mathutils import Vector
M=Path(__file__).parent
R=M/'people_ref'
O=M.parents[1]/'public/models/people'
ids='ped0 ped1 ped2 ped3 ped4 ped5 ped6 ped7 farmer guard filmer mannequin'.split()
heights=[1.80,1.83,1.70,1.68,1.74,1.78,1.65,1.76,1.79,1.81,1.77,1.75]
def photo(f):
 im=b.data.images.load(str(R/(f+'.jpg')))
 w,h=im.size
 a=np.empty(w*h*4,'f'); im.pixels.foreach_get(a)
 return a.reshape(h,w,4)[::-1,:,:3].copy()
def sample(a,x,y,W):
 return a[np.clip(np.rint(y*a.shape[1]/W).astype(int),0,len(a)-1),np.clip(np.rint(x*a.shape[1]/W).astype(int),0,a.shape[1]-1)]
def mix(a,c,t):
 return a+(c-a)*np.clip(t,0,1)[...,None]
def build(id):
 b.ops.wm.read_factory_settings(use_empty=True)
 k=ids.index(id);scale=heights[k]/400
 female=k in [2,3,6,11]
 body=photo(id)
 # Extend garment colours into gray matte using nearest scanline neighbours.
 bg=np.median(body[:,:12],axis=1)[:,None,:]
 valid=np.max(abs(body-bg),axis=2)>.075
 for row,ok in zip(body,valid):
  good=np.where(ok)[0]
  if len(good):
   bad=np.where(~ok)[0];j=np.searchsorted(good,bad)
   l=good[j-1];r=good[np.minimum(j,len(good)-1)]
   row[bad]=row[np.where(abs(l-bad)<abs(r-bad),l,r)]
 face=photo(id+'_head')
 atlas=np.full((1024,1024,3),.26)
 V=[];F=[];U=[];W=[];mat=[]
 def xyz(x,y,z):return Vector((x*scale,-z*scale,(400-y)*scale))
 bones={}
 def bone(n,p,x,y,z=0):bones[n]=(p,xyz(x,y,z))
 bone('hips',None,0,196);bone('spine','hips',0,157);bone('chest','spine',0,113);bone('neck','chest',0,59);bone('head','neck',0,40)
 sh=39 if female else 44
 for s,suf in [(1,'_l'),(-1,'_r')]:
  bone('upperarm'+suf,'chest',s*sh,77);bone('forearm'+suf,'upperarm'+suf,s*(sh+32),134);bone('hand'+suf,'forearm'+suf,s*(sh+56),186)
  bone('thigh'+suf,'hips',s*21,191);bone('shin'+suf,'thigh'+suf,s*27,279,3);bone('foot'+suf,'shin'+suf,s*31,372)
 def weights(y,chain):
  if isinstance(chain,str):return {chain:1}
  prev=chain[0]
  for c,r,n in chain[1:]:
   if y<c-r:return {prev:1}
   if y<c+r:return {prev:(c+r-y)/(2*r),n:(y-c+r)/(2*r)}
   prev=n
  return {prev:1}
 # profiles in 400 units, top to bottom. Texture coordinates in reference sheet pixels.
 def strip(box,rows,n,chain,skin=0,src=None,warp=None,tilt=0,ao=()):
  x0,y0,w,h=box
  a=np.array(rows,float)
  if k:
   if w==355:
    a[:,0]=53+(a[:,0]-53)*(hem-53)/148
    a[:,3]*=bf
    if female:
     a[:,3]*=[1,1,1,1,.99,.96,.87,.88,1,1.11,1.14,1.14]
     a[:,2]+=[0,0,0,1,4,5,2,1,0,0,0,0]
    if k==4:
     a[:,4]+=np.array([0,2,4,6,7,8,12,13,11,9,8,8]);a[:,2]+=np.array([0,0,1,1,2,3,5,6,5,4,4,4])
    src=[(y,v,fx,r,bx,r) for y,v,r in [(53,51,12),(77,64,26),(109,90,25),(hem-6,hem*.8+1,25),(hem+1,hem*.8+3,25)]]
   if w==125:src=[(51,48,fx,12,bx,12),(67,60,fx,15,bx,15)]
   if w==266:
    a[:,0]=[min(173,hem-10),184,206,219];a[:,3]*=.96
    src=[(135,114,fx,25,bx,25),(220,181,fx,28,bx,28)]
   if w in (150,94,44):
    a[:,1]-=np.sign(a[:,1])*(44-sh)
    a[:,3:]*=.78 if female else (.94 if k!=1 else 1.09)
    if w==150:
     if k in [7,8,9,11]:a[4:,3:]*=.77
     if k in [7,8,9,10]:
      a[3,3:]*=1.14
      a[3,0]=116 if k!=8 else 121
      a[4,0]=a[3,0]+2
      a[3:5,1]=s*(66 if k!=8 else 69)
      a[4:7,3:]*=1.1
     src=proj([(65,63,29,5),(90,78,37,8),(120,101,48,7),(145,120,57,6),(180,146,69,4),(184,149,70,4)])
    elif w==94:src=proj([(181,149,70,2),(201,162,73,2),(221,173,74,1)])
    if k==11:src=(.84,.81,.75)
   if w==156:
    a[:,3:]*=[1,1.16,.89,.72,1,.89,.93,.9,.96,.94,1,.69][k]
    if k in [3,11,10]:
     a[:,3:]*=np.array([1,1,1,1,.93,.92,.92,.96,1,1,.8,.68,.72,.59,.61])[:,None]
     if k==10:
      a[:8,3:]*=np.array([.82,.86,1.29,1.33,1.47,1.55,1.61,1.62])[:,None]
      a[7,0]=299;a[8,0]=301
      a[8:,3:]*=.86
      a[2:8,1]*=.91
     if k==10:a[:2,1]*=.89
    if k==6:a[8:,3:]*=np.linspace(1,1.55,7)[:,None]
    if k==8:a[9:,3:]*=.87
    src=proj([(184,153,18,14),(220,182,19,13),(270,222,20,12),(305,250,22,9),(350,285,22,7),(376,shoe-21,23,7)])
   if w==210:
    if female and k!=6:a[:,3:]*=.78
    if k==3:
     a[:,4]*=.92
     a[4:,0]-=[3,3,0]
     a[-1,2:]=[23,10,9]
    src=proj([(364,shoe-24,23,7),(384,shoe-13,24,8),(394,shoe-4,25,9),(400,shoe,25,9)])
   if k==11 and w==355:src=[(53,53,fx,20,bx,20),(84,75,fx,20,bx,20),(136,109,fx,18,bx,18)]
   if k==11 and w in (156,210,266,125):src=(.84,.81,.75)
  ys=a[:,0]
  v,u=np.mgrid[-3:h+3,-3:w+3]
  t=np.clip(u/w,0,1)*2*np.pi-np.pi;sn=np.sin(t);cs=np.cos(t)
  yy=ys[0]+np.clip(v/h,0,1)*(ys[-1]-ys[0])
  if callable(src):col=src(sn,cs,yy)
  elif isinstance(src,tuple):col=np.broadcast_to(src,t.shape+(3,)).copy()
  else:
   q=np.array(src,float)
   cy,cx,rx,backx,br=[np.interp(yy,q[:,0],r) for r in q.T[1:]]
   # fold the projection inwards slightly near the silhouette
   f=sample(body,cx+rx*sn*(.73 if 455==y0 and w==150 else 1),cy,BW);g=sample(body,backx-br*sn*(.73 if 455==y0 and w==150 else 1),cy,BW)
   col=mix(g,f,.5+cs*2.4)
   if k==6 and w==150:
    tile=sample(body,fx+sn*15,np.clip(cy,64,123),BW)
    col=mix(col,tile,(.76-abs(cs))*4)
   if k==0 and (w==150 or w==355):
    tile=sample(body,315+30*np.sin(t*1.2+yy*.013),94+64-abs((yy%128)-64),BW)
    col=mix(col,tile,np.maximum((.82-abs(cs))*3,(86-yy)/10 if w==150 else 0))
  for center,r,strength in ao:col*=1-strength*np.exp(-((yy-center)/r)**2)[...,None]
  atlas[y0-3:y0+h+3,x0-3:x0+w+3]=col
  start=len(V)
  for j,(y,x,z,rx,rz) in enumerate(a):
   for i in range(n):
    ang=(i/n*2-1)*math.pi
    dx=rx*math.sin(ang);dz=rz*math.cos(ang)
    pos=[x+dx,y+dx*tilt,z+dz]
    if warp:warp(pos,i-n//2,j)
    V.append(xyz(*pos));W.append(weights(pos[1],chain))
    if k in (3,11) and w==262:
     blend=max(0,min(1,(y-168)/43));left=max(0,min(1,.5+pos[0]/46))
     W[-1]={'hips':1-blend,'thigh_l':blend*left,'thigh_r':blend*(1-left)}
   if j:
    for i in range(n):
     l=start+(j-1)*n; p=l+i;q=l+(i+1)%n
     F.append((p,q,q+n,p+n));mat.append(skin)
     u0=x0+i*w/n;u1=u0+w/n
     y1,y2=[y0+h*(val-ys[0])/(ys[-1]-ys[0]) for val in ys[j-1:j+1]]
     U.extend([(u0,y1),(u1,y1),(u1,y2),(u0,y2)])
  for j in (0,len(a)-1):
   order=list(range(n))
   if not j:order.reverse()
   F.append(tuple(start+j*n+i for i in order));mat.append(skin)
   U.extend([(x0+w*i/n,y0+(h if j else 0)) for i in order])
 BW=420 if not k else 330
 fx=[105,82,84,82,83,83,83,81,82,82,83,88][k]
 bx=[315,247,245,248,246,247,246,246,248,248,247,244][k]
 hem=[201,187,184,145,190,215,165,160,150,163,212,136][k]
 bf=[1,.95,.82,.85,1.13,1,.8,.92,.93,.96,1.04,.75][k]
 shoe=[409,321,324,321,322,324,322,322,321,324,324,319][k]

 # reference registration
 front,profile,rear,top,chin,fw,deep=[
 (82,239,400,6,122,36,51),(81,231,400,6,116,35,49),(85,231,400,7,109,33,49),(81,231,400,13,129,39,53),(82,240,400,6,113,37,47),(82,240,400,4,109,34,47),(83,230,397,6,73,21,29),(81,236,400,5,111,35,46),(83,236,399,6,109,35,48),(83,238,400,10,115,34,47),(81,237,400,6,124,35,51),(80,239,400,4,108,34,43)][k]
 # Horizontal sections measured in the profile photo, excluding the nose.
 sections=np.array([(0,3,230,250),(2,10,213,269),(6,14,201,285),(11,17,199,294),(16,18,196,298),(21,18,191,297),(24,17,196,296),(27,17,198,294),(30,17,197,292),(33,16.6,193,289),(35,16,193,286),(37,15.8,192,282),(39,15.5,191,280),(41,15,192,277),(43,15,194,275),(46,14.5,192,273),(49,13.6,193,271),(51,12,199,270),(53,11.6,205,269),(55,11.5,210,269),(58,13,212,271),(65,18,205,279)])
 skin=tuple(sample(face,np.array(front+fw*.52),np.array(top+(chin-top)*.62),480))
 def portrait(sn,cs,y):
  v=np.interp(y,[0,4,25,34,40,52],[top+8,top+6,[60,59,58,71,59,54,41,56,57,64,63,54][k],[79,78,75,90,77,70,53,73,74,82,82,72][k],[94,92,88,106,91,86,61,87,89,96,96,88][k],chin])
  if not k:v=top+(chin-top)*np.minimum(48,np.where(y<4,8-y,y))/52
  if k==11:return np.full(sn.shape+(3,),(.84,.81,.75))
  r,a,d=[np.interp(y,sections[:,0],q) for q in sections.T[1:]]
  f=sample(face,front+sn*r*fw/17,v,480);g=sample(face,rear-sn*r*fw/17,v,480)
  side=sample(face,profile+((a+d)/2-cs*(d-a)/2-240)*deep/51,v,480)
  col=mix(side,mix(g,f,.5+cs*5),(abs(cs)-.50)/.32)
  neck=sample(face,front+sn*22,chin+10,480)
  if k==6:neck=sample(face,front+sn*8,chin+1,480)
  if k in (2,6):col=mix(col,sample(face,rear+sn*fw*.7,top+20+y*.6,480),np.maximum((12-y)/5,(.48-cs)*4))
  return mix(col,neck,(y-42-3*cs)/9)
 def features(p,i,j):
  if k==11:
   if 5<=j<=17:
    p[2]=math.cos(i*math.pi/12)*np.interp(p[1],[21,36,45,51],[21,19,16,14])+np.interp(p[1],[21,36,45,51],[0,1,2,2])
   return
  if k in (4,8,9,10) and j<=5:
   p[0]*=.84;p[2]*=.85;p[1]+=max(0,5-j)
  if female:p[0]*=.91 if j>10 else .96
  if k==4:p[0]*=1.12
  if k==3 and j<8:
   amount=max(0,1-abs(j-4)/4)
   p[0]*=1+amount*(.24+.04*math.sin(i*8+j))
   p[2]*=1+amount*.1
  c=math.cos(i*math.pi/12)
  if abs(i)<=2:
   p[2]+=[0,0,0,0,0,0,2,4,6,5,0,0,0,0,0,0,0,0,0,0,0,0][j]*[1,.15,0][abs(i)]
   if abs(i)==1 and 6<=j<=10:p[0]*=.69
   if abs(i) in [1,2] and j in (6,7):p[2]-=1.2
  p[1]-=min(1,1-c)*max(0,1-abs(p[1]-51)/10)*6
  if j<4:p[1]+=math.sin(i*4+j)*.26 if j else 0
 strip((4,4,1016,356),[(y,0,(480-a-d)/4.6,r,(d-a)/4.6) for y,r,a,d in sections],24,['head',(51,6,'neck'),(63,6,'chest')],1,portrait,features,ao=[(53,6,.045)])
 for s in ([] if k in [2,6,11] else (-1,1)):
  def ear(p,i,j):
   ang=i*math.pi/6
   p[:]=[s*[15,17.6,18.3,17.4,17.8][j],29+math.sin(ang)*[5,6.2,5.4,4,1][j]*s,-3+math.cos(ang)*[3,4,3.6,2.8,.6][j]+math.sin(ang)*s]
  def auricle(sn,cs,y):
   r=np.interp(y,[0,1,2,3,4],[.8,1,.84,.63,.15])
   return sample(face,profile+deep*(.17-.18*r*cs),top+(chin-top)*(.56+.117*r*sn*s),480)
  strip((4+(s+1)*65,370,120,74),[(i,0,0,1,1) for i in range(5)],12,'head',1,auricle,ear)
 torso=['chest',(115,22,'spine'),(158,22,'hips')]
 def sym(data):return [(y,v,105,r,315,r) for y,v,r in data]
 strip((4,455,355,318),[(53,0,0,16,17),(59,0,0,29,19),(68,0,0,46,23),(77,0,0,51,26),(96,0,1,47,29),(112,0,1,43,28),(134,0,0,41,26),(152,0,0,42,27),(177,0,0,43,28),(194,0,0,45,29),(201,0,0,44,29),(202,0,0,41,26)],20,torso,src=sym([(53,60,16),(70,77,42),(100,107,43),(143,150,39),(201,205,42)]),ao=[(55,16,.16)])
 if k not in (1,6,10,11):strip((385,370,125,70),[(51,0,-1,13,13),(52,0,-1,16,16),(56,0,0,21,20),(66,0,0,19,21),(67,0,0,16,18)],14,'chest',src=sym([(52,65,17),(66,77,19)]),warp=lambda p,i,j:p.__setitem__(1,p[1]+max(0,1-abs(i)/2)*10))
 if k not in (3,11):strip((4,783,266,90),[(173,0,0,40,26),(195,0,-1,44,26),(212,0,-2,41,23),(221,0,0,28,17)],16,'hips',src=sym([(173,186,38),(195,202,41),(221,226,39)]),ao=[(200,8,.18)])
 for s,suf in [(1,'_l'),(-1,'_r')]:
  arm=['chest',(69,9,'upperarm'+suf),(134,13,'forearm'+suf),(186,7,'hand'+suf)]
  leg=['hips',(194,19,'thigh'+suf),(279,16,'shin'+suf),(372,9,'foot'+suf)]
  def proj(data):return [(y,v,fx+s*x,r,bx-s*x,r) for y,v,x,r in data]
  def limb(data):return [(y,x*s,z,r,d) for y,x,z,r,d in data]
  offset=0 if s==1 else 1
  strip((369+offset*159,455,150,280),limb([(65,39,0,8,9),(75,45,0,15,18),(85,51,0,16,19),(105,61,0,15,17),(124,71,0,14,15),(133,76,0,14,15),(140,80,0,14,15),(151,86,0,13,14),(171,95,0,11,12),(175,97,0,9,10),(184,100,0,8,9)]),12,arm,src=proj([(68,77,40,5),(85,92,51,11),(110,117,63,11),(135,142,74,10),(151,158,82,9),(171,178,89,6),(184,186,91,5)]),tilt=.36*s,ao=[(84,16,.12),(175,2,.15)])
  strip((280+offset*105,784,94,120),limb([(181,99,0,7,8),(192,103,1,6,10),(202,104,1,5,10),(211,103,2,4,8),(218,101,3,3,6),(221,100,4,2,3)]),10,arm,1,proj([(181,190,87,3),(201,207,89,3),(221,222,87,1)]))
  strip((500,784,44,76),limb([(190,100,6,4,4),(198,97,11,4,4),(205,94,14,2,3)]),8,'hand'+suf,1,skin)
  strip((690+offset*166,370,156,421),limb([(184,21,0,20,22),(201,22,0,22,25),(222,23,0,22,25),(247,25,1,19,21),(267,26,2,17,18),(277,27,3,17,18),(285,27,2,16,17),(292,28,1,15,16),(308,29,-1,17,19),(331,30,-2,17,18),(350,30,0,16,17),(356,31,1,19,19),(362,31,0,16,17),(368,31,1,18,18),(376,31,1,16,17)]),12,leg,src=proj([(184,201,22,19),(220,227,23,20),(270,277,26,15),(300,307,27,14),(350,357,30,15),(376,384,31,12)]),ao=[(200,10,.18),(362,4,.12)])
  strip((560+offset*221,805,210,172),limb([(364,31,0,12,14),(377,31,2,13,17),(384,31,8,14,24),(390,31,12,15,29),(394,31,12,15,30),(395,31,12,16,31),(400,31,12,16,31)]),14,'foot'+suf,src=proj([(364,380,31,10),(384,392,32,12),(394,403,32,12),(400,409,33,12)]),ao=[(374,7,.24),(394,1,.26)])
 if k==3:
  for s,suf in [(1,'_l'),(-1,'_r')]:
   strip((520,370,140,70),[(390,s*31,-5,8,8),(400,s*31,-5,6,6)],8,'foot'+suf,src=(.22,.14,.11))
 # Additional garment geometry
 def panel(x,r,y0,y1,back=False):
  return lambda sn,cs,y:sample(body,x+sn*r*(-1 if back else 1),np.clip(y*.8+4,y0,y1),BW)
 extra=(519,370,162,75)
 band=(4,885,262,128)
 detail=(276,918,260,95)
 if k in [3,11]:
  end=281 if k==3 else 268
  strip(band,[(129,0,0,32,25),(161,0,0,41,29),(193,0,-1,48,32),(223,0,0,47,29),(end,0,1,49 if k==3 else 56,32),(end+1,0,1,47 if k==3 else 54,30)],16,'hips',src=[(129,115,fx,19,bx,19),(end,end*.8,fx,35,bx,35)])
 if k in (2,6):
  length=68 if k==2 else 121
  def locks(sn,cs,y):return sample(face,rear+sn*(36 if k==2 else 24),np.clip(y*1.85,20,128),480)
  strip(band,[(6,0,-8,10,9),(24,0,-13,20,12),(46,0,-16,21,11),(length,0,-23,24,10)],14,'head',1,locks)
  for side in (-1,1):
   for layer in range(2):
    strip(detail,[(6,side*10,-1,2,3),(23,side*16,layer*6-2,5,10),(46,side*18,layer*10-4,5,10),(length-layer*4,side*22,layer*17-8,6,7),(length+4,side*21,layer*19-9,1,3)],8,'head',1,locks)
  # Two-sided ribbon cards from the hair swatch, narrowing at the tips.
  for s in (-1,1):
   for layer in range(3):
    start=len(V)
    for j,(y,r) in enumerate([(13,1),(30,3),(48,3),(length-4+layer*3,2),(length+3+layer*3,.12)]):
     for edge in (-1,1):
      V.append(xyz(s*([14,18,19,23,24][j]+edge*r+layer*.6),y,[9,12,15,19,20][j]-layer*5));W.append({'head':1})
     if j:
      l=start+j*2
      F.append((l-2,l-1,l+1,l));mat.append(1)
      U.extend([(312,920+(j-1)*21),(366,920+(j-1)*21),(366,920+j*21),(312,920+j*21)])
 if k==2:strip(extra,[(61,32,0,3,19),(125,43,0,3,26),(143,46,0,8,28),(182,47,0,10,26),(187,47,0,8,20)],10,'chest',src=panel(119,4,110,141))
 if k==6:strip(extra,[(92,0,-25,12,8),(104,0,-29,23,13),(150,0,-28,25,16),(162,0,-26,23,12)],12,'chest',src=panel(bx,21,83,131,True))
 if k==1:strip(band,[(48,0,-9,23,20),(58,0,-12,31,24),(73,0,-20,34,21),(91,0,-25,12,9)],14,'chest',src=panel(bx,19,44,71,True))
 if k in (4,8,9,10):
  def hat(sn,cs,y):
   return sample(face,front+sn*fw*.61,np.interp(y,[0,16,22],[10,34,40]),480)
  strip(extra,[(0,0,0,6,8),(4,0,0,18,21),(10,0,0,21,25),(17,0,0,20,24),(19,0,0,19,23)],16,'head',src=hat)
  if k!=10:
   wide=k==8
   strip(detail,[(15,0,0 if wide else 19,22 if wide else 16,24 if wide else 13),(17,0,0 if wide else 20,39 if wide else 18,40 if wide else 16),(18,0,0 if wide else 20,38 if wide else 17,39 if wide else 15)],16,'head',src=hat)
 if k==9:
  strip(band,[(161,0,0,44,29),(177,0,0,45,30)],16,'hips',src=panel(fx,30,136,145))
  for side in (-1,1):strip((276,918,260,95),[(153,side*42,10,6,8),(182,side*42,10,7,9)],8,'hips',src=panel(53,4,133,151))
  strip((520,370,152,75),[(138,-45,14,1,1),(155,-45,14,1.2,1.2)],6,'hips',src=(.1,.1,.11))
  strip((12,965,180,30),[(146,45,16,4,5),(153,45,16,5,5),(155,45,16,3,3),(187,45,16,3,3)],8,'hips',src=(.11,.12,.13))
 scene=b.context.scene
 im=b.data.images.new(id,1024,1024)
 im.pixels.foreach_set(np.dstack((np.clip(atlas[::-1],0,1),np.ones((1024,1024)))).astype('f').ravel())
 im.filepath_raw=str(Path.cwd()/(id+'_atlas.jpg'));im.file_format='JPEG';im.save(quality=88)
 me=b.data.meshes.new(id);me.from_pydata(V,[],F);me.update()
 obj=b.data.objects.new(id,me);scene.collection.objects.link(obj)
 for name in ['cloth','skin']:
  m=b.data.materials.new(name);m.use_nodes=True
  nodes=m.node_tree.nodes;bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.87
  tex=nodes.new('ShaderNodeTexImage');tex.image=im;m.node_tree.links.new(tex.outputs[0],bs.inputs[0]);me.materials.append(m)
 uv=me.uv_layers.new()
 for loop,(u,v) in zip(uv.data,U):loop.uv=(u/1024,1-v/1024)
 for f,i in zip(me.polygons,mat):f.material_index=i;f.use_smooth=True
 me.flip_normals()
 arm=b.data.armatures.new('rig');rig=b.data.objects.new('rig',arm);scene.collection.objects.link(rig)
 b.context.view_layer.objects.active=rig;b.ops.object.mode_set(mode='EDIT')
 for n,(parent,p) in bones.items():
  e=arm.edit_bones.new(n);e.head=p;e.tail=next((v for par,v in bones.values() if par==n),p+Vector((0,0,.08)) if n=='head' else p+Vector((0,-.06,-.05)))
  if parent:e.parent=arm.edit_bones[parent]
 b.ops.object.mode_set(mode='OBJECT');obj.parent=rig;obj.modifiers.new('rig','ARMATURE').object=rig
 for n in bones:
  g=obj.vertex_groups.new(name=n)
  for i,d in enumerate(W):
   if d.get(n):g.add([i],d[n],'REPLACE')
 path=O/(id+'.glb')
 b.ops.export_scene.gltf(filepath=str(path),export_animations=False,export_image_format='JPEG',export_jpeg_quality=88,export_yup=True)
 raw=path.read_bytes();doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
 tris=sum(doc['accessors'][p['indices']]['count']//3 for m in doc['meshes'] for p in m['primitives'])
 print('RESULT',id,tris,len(raw),doc['images'],len(doc['skins'][0]['joints']))
def render(names):
 b.ops.wm.read_factory_settings(use_empty=True)
 scene=b.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=4;scene.cycles.use_denoising=True
 scene.world=b.data.worlds.new('soft');scene.world.color=(.34,.37,.42)
 scene.view_settings.view_transform='Standard'
 def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
 for x,y,z,power in [(-4,-5,6,700),(4,1,4,450)]:
  b.ops.object.light_add(type='AREA',location=(x,y,z));l=b.context.object;l.data.energy=power;l.data.shape='DISK';l.data.size=5;aim(l,(0,0,1))
 b.ops.object.camera_add(location=(0,-10,1));cam=scene.camera=b.context.object;cam.data.type='ORTHO'
 many=len(names)>1
 for j,id in enumerate(names):
  b.ops.import_scene.gltf(filepath=str(O/(id+'.glb')))
  rig=next(o for o in b.context.selected_objects if o.type=='ARMATURE')
  for o in b.context.selected_objects:
   if '_lo' in o.name:o.hide_render=True
  for m in b.data.materials:   # the blue channel of the bump picture is shine, which Blender would read as depth
   for n in (m.node_tree.nodes if m.node_tree else []):
    if n.type=='NORMAL_MAP':n.inputs[0].default_value=0
  rig.rotation_mode='XYZ'
  if many:rig.location.x=(j-5.5)*1.17;rig.rotation_euler.z=.65
 if many:
  b.ops.object.light_add(type='SUN',rotation=(.85,-.65,-.6))
  sun=b.context.object;sun.data.energy=2.1;sun.data.color=(1,.79,.59);sun.data.angle=.12
  b.ops.mesh.primitive_plane_add(size=60);cam.location.z=1.65;aim(cam,(0,0,.95));cam.data.ortho_scale=14.4
  scene.render.resolution_x=4200;scene.render.resolution_y=680
  scene.render.filepath=str(Path.cwd()/'lineup.png');b.ops.render.render(write_still=True);return
 h=heights[ids.index(id)]
 # Exercise the imported skin and inspect arm/knee flexion and seated posture.
 for s in ('_l','_r'):
  for n,a in [('forearm',100),('shin',-90),('thigh',90)]:
   pb=rig.pose.bones[n+s];pb.rotation_mode='XYZ';pb.rotation_euler.x=math.radians(a)
 cam.location.z=.97;aim(cam,(0,0,.97));cam.data.ortho_scale=2.15
 scene.render.resolution_x=620;scene.render.resolution_y=620
 rig.rotation_euler.z=.85
 scene.render.filepath=str(Path.cwd()/('sit_'+id+'.png'));b.ops.render.render(write_still=True)
 for pb in rig.pose.bones:pb.matrix_basis.identity();pb.rotation_mode='XYZ';pb.rotation_euler=(0,0,0)
 for s,sign in [('_l',1),('_r',-1)]:
  pb=rig.pose.bones['upperarm'+s];pb.matrix_basis=pb.bone.matrix_local.inverted().to_3x3().to_4x4() @ __import__('mathutils').Matrix.Rotation(-sign*2.42,4,'Y') @ pb.bone.matrix_local.to_3x3().to_4x4()
 rig.rotation_euler.z=0;cam.location.z=1.33;aim(cam,(0,0,1.33));cam.data.ortho_scale=2.8
 scene.render.filepath=str(Path.cwd()/('raise_'+id+'.png'));b.ops.render.render(write_still=True)
 for pb in rig.pose.bones:pb.rotation_euler=(0,0,0)
 frames=[]
 for i,angle in enumerate([0,39,90,180,0,42,90] if id=='ped0' else [0,39,90,180,0]):
  rig.rotation_euler.z=math.radians(angle);cam.location.z=h*(.5 if i<4 else .924);aim(cam,(0,0,cam.location.z))
  cam.data.ortho_scale=h*(1.07 if i<4 else .22)
  w=480 if i<4 else 740
  scene.render.resolution_x=w;scene.render.resolution_y=780
  path=Path.cwd()/(id+str(i)+'.png');scene.render.filepath=str(path);b.ops.render.render(write_still=True)
  pic=b.data.images.load(str(path));frames.append(np.array(pic.pixels[:],'f').reshape(780,w,4));path.unlink()
 arr=np.concatenate(frames[:5],1)
 if id=='ped0':
  ref=photo(id+'_head');y,x=np.mgrid[:780,:780]
  y,x=np.mgrid[:780,:2220]
  cmp=np.concatenate([np.concatenate(frames[4:],1),np.dstack((sample(ref,x*480/2220,(779-y)*160/780,480),np.ones_like(x)))],0)
  cp=b.data.images.new('comparison',2220,1560);cp.pixels.foreach_set(cmp.astype('f').ravel());cp.filepath_raw=str(Path.cwd()/'comparison.png');cp.file_format='PNG';cp.save()
 out=b.data.images.new('turn',arr.shape[1],780);out.pixels.foreach_set(arr.ravel());out.filepath_raw=str(Path.cwd()/('turn_'+id+'.png'));out.file_format='PNG';out.save()
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for id in args or ids+['lineup']:
 if id=='lineup':render(ids)
 else:build(id);render([id])
