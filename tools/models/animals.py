"""Blender -b -t 3 -P animals.py -- cow pig hen     (previews land in cwd)
Farm animals from a side and a front photo (animal_ref/). The side outline is inflated to measured widths, legs, ears and tails are
lofted on, and both photos are painted back with bump and shine. A small skeleton lets them walk, graze and peck.
Units are pixels of the reference sheet: u along the body (nose to the right), v down, x across."""
import bpy as b,numpy as np,sys,math,json,struct
from pathlib import Path
from mathutils import Vector
M=Path(__file__).parent;G={'__file__':str(M/'people2.py'),'__name__':'lib'};exec((M/'people2.py').read_text().split('def build(id)')[0],G)
cut,blur,edt,nets,bilinear,smooth,mix=[G[k] for k in ('cut','blur','edt','nets','bilinear','smooth','mix')]
OUT=M.parents[1]/'public/models/animals';OUT.mkdir(parents=True,exist_ok=True)
def sheet(n):
 im=b.data.images.load(str(M/'animal_ref'/(n+'.jpg')));w,h=im.size;a=np.empty(w*h*4,'f');im.pixels.foreach_get(a);return a.reshape(h,w,4)[::-1,:,:3].copy()
# legs: rows of v, back edge, front edge, distance from the middle, half width.  WM: half width of the body along u.  hull: half width seen from the front, by v
A=dict(
 cow=dict(split=1172,cx=1345,ground=884,m=1.45/672,u0=420,st=3.5,tris=10000,at=2048,off=lambda U,V:((U<62)&(V>235))|((U<72)&(V>330)),
  belly=[(60,515),(100,560),(184,585),(192,618),(262,628),(322,598),(400,626),(600,600),(664,604),(760,628),(840,628),(1200,628)],
  WM=[(50,48),(75,78),(110,102),(170,122),(250,128),(350,146),(450,155),(550,150),(650,128),(720,114),(780,98),(830,76),(900,52),(955,47),(1000,56),(1040,60),(1080,51),(1110,46),(1140,45),(1158,40)],
  hull=[(140,24),(150,40),(170,54),(200,75),(230,115),(300,150),(420,158),(520,152),(590,128),(640,100)],
  legs=[dict(n='h',s=[(400,72,240,56,52),(520,86,215,70,56),(560,88,204,72,50),(600,80,186,72,42),(650,78,165,69,33),(700,84,150,66,25),(750,88,136,64,21),(800,91,138,64,21),(838,99,146,66,26),(860,104,160,68,31),(884,110,178,70,33)]),
   dict(n='f',s=[(400,672,780,66,40),(520,668,768,74,42),(560,666,760,74,38),(600,667,752,71,33),(650,675,746,64,27),(700,682,742,60,24),(730,687,739,59,22),(760,690,728,58,18),(800,692,729,59,18),(835,697,742,63,25),(860,700,760,68,30),(884,706,776,71,33)])],
  ear=[(42,203,975,14,10),(80,206,972,25,9),(115,208,968,31,7),(142,202,964,25,5),(160,195,961,8,3)],tail=[(66,238,0,13),(56,290,0,10),(55,400,0,8),(57,520,0,9),(57,590,0,16),(56,650,0,19),(58,700,0,13),(60,730,0,4)],
  teats=[(205,632,34,7),(250,632,34,7)],face=[(140,142),(195,208),(228,242),(330,348),(360,396),(420,420)],fu=(930,985),front=660,
  bumps=[(1041,228,22,17,7),(1034,206,34,12,6),(985,300,55,45,6),(172,238,38,24,11),(722,420,62,110,9),(650,440,24,110,-8),(272,330,45,62,-9),(108,420,60,95,10),(1143,326,8,10,-6),(1090,262,34,16,5),(240,565,60,45,-26)],eye=(1041,228,9),neck=(790,300),head=(965,235),tailj=(62,255),knee=(655,735),hipv=(470,470),low=15),
 pig=dict(split=1162,cx=1337,ground=842,m=.78/580,u0=430,st=3.5,tris=8500,at=2048,off=lambda U,V:((U<118)&(V<292+(118-U)*.95))|(V<np.interp(U,[930,945,1000,1020,1040,1050],[0,258,278,300,330,0])),
  belly=[(40,540),(95,575),(200,572),(240,592),(300,632),(420,655),(600,618),(690,606),(820,588),(900,620),(1200,620)],
  WM=[(48,44),(80,92),(120,118),(200,138),(350,148),(500,152),(650,150),(750,142),(830,126),(900,112),(960,98),(1010,87),(1050,66),(1080,49),(1110,40),(1148,37)],
  hull=[(240,60),(262,90),(300,115),(350,134),(420,150),(560,150),(640,110)],
  legs=[dict(n='h',s=[(410,72,250,72,52),(560,90,238,84,54),(600,100,218,84,46),(650,93,194,80,38),(700,103,174,77,30),(750,108,165,76,25),(790,108,166,78,26),(815,122,176,80,28),(842,134,188,82,29)]),
   dict(n='f',s=[(410,672,825,78,46),(560,682,820,88,48),(600,690,812,86,42),(650,703,800,78,36),(700,716,795,74,31),(750,720,788,76,25),(790,726,793,79,26),(815,745,806,81,28),(842,766,818,82,29)])],
  plate=dict(p=[(68,308,965,16),(98,272,967,38),(122,232,971,38),(138,200,975,21),(150,172,979,4)],w=(.86,-.5),t=7),
  tail=[(92,330,0,12),(76,306,4,11),(70,284,8,10),(84,268,12,9),(103,271,15,8),(112,286,17,7),(101,300,19,4)],
  face=[(240,232),(350,340),(436,436),(505,505),(520,520)],fu=(930,985),front=690,
  bumps=[(140,440,82,115,13),(236,520,24,64,-12),(742,470,76,112,11),(664,500,18,92,-9),(958,440,52,50,9),(1012,350,17,12,5),(1005,328,30,9,4),(912,360,12,85,-5),(1075,420,26,9,-3)],eye=(1012,349,7),neck=(850,380),head=(930,370),tailj=(92,325),knee=(650,745),hipv=(500,500),low=13),
 hen=dict(split=1030,cx=1290,ground=964,m=.45/885,u0=500,st=3.2,tris=7000,at=1024,off=lambda U,V:((U>850)&(V<np.interp(U,[850,880,905,930,948,955],[79,82,92,108,124,200]))&(U<952))|((U>866)&(V>172)&(U<940)&(V<216)&(U-866>(V-172)*.25)),
  belly=[(0,812),(460,812),(500,826),(530,812),(1000,812)],
  WM=[(75,12),(120,24),(180,50),(250,98),(350,158),(450,188),(550,197),(650,190),(720,172),(780,140),(830,110),(870,78),(895,58),(915,24),(935,14),(976,3)],
  hull=[(75,14),(90,34),(118,46),(150,50),(200,76),(250,94),(300,112),(350,142),(400,184),(480,196),(620,202),(700,190),(760,152),(812,95)],
  legs=[dict(n='h',s=[(740,440,560,100,46),(790,462,528,98,28),(815,471,514,97,16),(850,482,515,96,13),(900,487,520,96,13),(935,489,526,96,15),(950,492,524,96,13)])],
  toes=[[(508,938,96,13),(560,948,96,11),(620,952,96,9),(652,958,96,3)],[(508,938,98,12),(550,950,128,10),(590,954,158,8),(612,960,176,3)],[(508,938,94,12),(550,950,66,10),(590,954,40,8),(610,960,24,3)],[(500,938,96,11),(470,946,92,9),(450,960,90,3)]],
  comb=1,wattle=(895,186,27,25,31,13),tail=None,face=[(75,68),(120,116),(150,146),(200,196),(260,260)],fu=(800,850),front=700,
  bumps=[(470,470,170,72,17),(620,430,90,80,14),(887,120,20,18,6)],eye=(887,120,12),neck=(800,300),head=(850,150),tailj=(230,340),knee=(815,900),hipv=(770,770),low=10))
def st_(v,a,c):t=np.clip((v-a)/(c-a),0,1);return t*t*(3-2*t)
def smax(a,c,k):h=np.clip(.5+.5*(c-a)/k,0,1);return a*(1-h)+c*h+k*h*(1-h)
def build(id):
 c=A[id];b.ops.wm.read_factory_settings(use_empty=True);S=sheet(id);X=c['split'];ms,I0=cut(S[:,:X],thr=.045);mf,F0=cut(S[:,X:],thr=.045,trim=3);cx=c['cx']-X;st=c['st'];gr=c['ground'];s=c['m'];H=ms.shape[0]
 V_,U_=np.mgrid[0:H,0:X].astype('f');by=np.interp(U_[0],*zip(*c['belly']));body=ms&(V_<by)&~c['off'](U_,V_)
 L=lambda l,v,i:np.interp(v,[q[0] for q in l['s']],[q[i] for q in l['s']])
 near=body.copy()
 for l in c['legs']:near|=ms&(V_>=(520 if id!='hen' else 780))&(U_>L(l,V_,1)-6)&(U_<L(l,V_,2)+6)
 pad=48;gv=np.arange(max(0,np.where(ms.any(1))[0][0]-pad-(20 if id=='pig' else 0)),gr+3*st,st);gu=np.arange(0,X+st,st);xm=max(q[1] for q in c['WM'])+34;gx=np.arange(-xm,xm+st,st);GV,GU=np.meshgrid(gv,gu,indexing='ij')
 def dist(mask,sg):
  r=bilinear(blur(mask.astype('f'),sg)[...,None],GU,GV)[...,0];k=r>.5;D=np.where(k,edt(k)-.5,.5-edt(~k))*st;return blur(np.where(np.abs(D)<st*1.5,(r-.5)*2*st,D),.9)
 def thick(D):
  I=np.maximum(D,0);rg=(I>2)&(I>=np.maximum(np.maximum(np.roll(I,1,0),np.roll(I,-1,0)),np.maximum(np.roll(I,1,1),np.roll(I,-1,1)))-.5);R=I.copy();J=np.argwhere(rg);J=J[np.argsort(I[tuple(J.T)])]
  for j,i in J:
   r=I[j,i];n=int(r/st)+1;y0,y1,x0,x1=max(0,j-n),min(len(gv),j+n+1),max(0,i-n),min(len(gu),i+n+1);dd=((np.arange(y0,y1)-j)**2)[:,None]+((np.arange(x0,x1)-i)**2)[None];w=R[y0:y1,x0:x1];np.maximum(w,np.where(dd*st*st<r*r,r,0),out=w)
  k=(D>0).astype('f');return np.maximum(np.where(D>0,blur(R*k,22/st)/np.maximum(blur(k,22/st),.05),.1),I*1.001+.05)
 D=dist(body,2.);R=thick(D);Rc=smooth(np.maximum(R.max(0),4),4);WM=np.interp(gu,*zip(*c['WM']))
 I=np.maximum(D,0);t=np.clip(1-I/R,0,1);W=WM[None]*np.minimum(1.12,R/Rc[None])*np.maximum(0,1-t**2.25)**(1/2.1)
 for u,v,ru,rv,a in c['bumps']:W=W+a*np.exp(-((GU-u)/ru)**2-((GV-v)/rv)**2)*np.clip(I/26,0,1)
 hl=np.interp(gv,*zip(*c['hull']))[:,None]
 if id!='hen':hl=np.where(GV>600,999,np.where(GU>960,999,hl+4))
 W=-smax(-W,-hl,8.) if id=='hen' else np.minimum(W,hl);W=np.where(D>0,W,D)
 ax=np.abs(gx)[None,None];F=(W[...,None]-ax).astype('f')
 def ell(u,v,x,ru,rv,rx):return ((1-np.sqrt(((GU[...,None]-u)/ru)**2+((GV[...,None]-v)/rv)**2+((ax-x)/rx)**2))*min(ru,rv,rx)).astype('f')
 def tube(P,flat=None,mir=True):   # round tube through (u,v,x,r)
  best=None;P=np.array(P,float);X3=ax if mir else gx[None,None]
  n=6;q=np.concatenate([P[i]+(P[i+1]-P[i])*np.linspace(0,1,n,endpoint=False)[:,None] for i in range(len(P)-1)]+[P[-1:]])
  for i in range(len(q)-1):
   a,e=q[i],q[i+1];d=e[:3]-a[:3];L2=max((d*d).sum(),1e-6);lo=np.minimum(a[:3],e[:3])-max(a[3],e[3])-16;hi=np.maximum(a[:3],e[:3])+max(a[3],e[3])+16
   sv=slice(*np.searchsorted(gv,[lo[1],hi[1]]));su=slice(*np.searchsorted(gu,[lo[0],hi[0]]));pu,pv,px=GU[sv,su][...,None]-a[0],GV[sv,su][...,None]-a[1],X3-a[2];tt=np.clip((pu*d[0]+pv*d[1]+px*d[2])/L2,0,1);f=a[3]+(e[3]-a[3])*tt-np.sqrt((pu-d[0]*tt)**2+(pv-d[1]*tt)**2+(px-d[2]*tt)**2)
   if best is None:best=np.full(F.shape,-60.,'f')
   np.maximum(best[sv,su],f,out=best[sv,su])
  return best
 for l in c['legs']:
  v0,v1=l['s'][0][0],l['s'][-1][0];q=smooth(L(l,gv,1),2),smooth(L(l,gv,2),2),L(l,gv,3),L(l,gv,4);u0=((q[0]+q[1])/2)[:,None,None];hu=((q[1]-q[0])/2)[:,None,None];x0=q[2][:,None,None];hw=q[3][:,None,None]
  r=((np.abs(GU[...,None]-u0)/hu)**2.3+(np.abs(ax-x0)/hw)**2.3)**(1/2.3);f=(1-r)*np.minimum(hu,hw);f=np.minimum(f,np.minimum((GV-v0)*(1 if id=='hen' else .36),(v1-GV))[...,None]);F=smax(F,f.astype('f'),30. if id!='hen' else 14.)
  if id!='hen':   # cloven: a groove up the front of the hoof
   F=F-(5*np.exp(-((ax-x0)/3.5)**2)*st_(GV,gr-34,gr-20)[...,None]*st_(GU[...,None],u0+hu*.1,u0+hu*.8)).astype('f')
 for T in c.get('toes',[]):F=smax(F,tube(T),4.)
 for u,v,x,r in c.get('teats',[]):F=smax(F,ell(u,v,x,r,15,r),5.)
 if c.get('tail'):F=smax(F,tube(c['tail'],mir=False),5.)
 def loft(Q,wd,nd,th,cup=0):   # flat ear: (x,v,u,half width,half thickness)
  Q=np.array(Q,float);n=10;q=np.concatenate([Q[i]+(Q[i+1]-Q[i])*np.linspace(0,1,n,endpoint=False)[:,None] for i in range(len(Q)-1)]+[Q[-1:]]);best=np.full(F.shape,-60.,'f');wd=np.array(wd,float);nd=np.array(nd,float)
  for p in q:
   d=(ax-p[0]),(GV[...,None]-p[1]),(GU[...,None]-p[2]);a=sum(d[i]*wd[i] for i in range(3));e=sum(d[i]*nd[i] for i in range(3))-cup*(a/max(p[3],1))**2;o=sum((d[i])**2 for i in range(3))-a*a-sum(d[i]*nd[i] for i in range(3))**2;f=(1-np.sqrt((a/p[3])**2+(e/p[4])**2+np.maximum(o,0)/36))*min(p[4],p[3]);np.maximum(best,f,out=best)
  return best
 if c.get('ear'):F=smax(F,loft(c['ear'],(0,1,0),(0,0,1),0,7),5.)
 if c.get('plate'):
  p=c['plate'];w=np.array([p['w'][0],0,p['w'][1]]);w/=np.linalg.norm(w);nn=np.array([-w[2],0,w[0]]);F=smax(F,loft([(a,v,u,h,p['t'] if h>5 else 3) for a,v,u,h in p['p']],w,nn,0,9),6.)
 if c.get('comb'):
  cm=ms&(V_<150)&(U_>845)&(U_<955)&c['off'](U_,V_);cm|=ms&(V_<140)&(U_>858)&(U_<948)&(V_<np.interp(U_,[858,905,948],[96,112,136]));Dc=dist(cm,1.2);F=smax(F,(np.minimum(Dc*1.1,9)[...,None]-ax).astype('f'),3.);u,v,x,ru,rv,rx=c['wattle'];F=smax(F,ell(u,v,x,ru,rv,rx),3.)
 F=np.minimum(F,(gr-GV)[...,None]).astype('f');F[:2]=-9;F[-1]=-9;F[:,:1]=-9;F[:,-1]=-9;P,Q=nets(F,np.array([gv[0],gu[0],gx[0]]),st)
 lab=np.arange(len(P))
 for _ in range(300):
  m_=np.minimum.reduce([lab[Q[:,i]] for i in range(4)]);n_=lab.copy();[np.minimum.at(n_,Q[:,i],m_) for i in range(4)];n_=n_[n_]
  if (n_==lab).all():break
  lab=n_
 keep=lab==np.bincount(lab).argmax();re2=np.cumsum(keep)-1;Q=re2[Q[keep[Q[:,0]]]];P=P[keep]
 e1=np.concatenate([Q[:,i] for i in range(4)]+[Q[:,(i+1)%4] for i in range(4)]);e2=np.concatenate([Q[:,(i+1)%4] for i in range(4)]+[Q[:,i] for i in range(4)]);cnt=np.bincount(e1,minlength=len(P))[:,None]
 for it in range(8):
  f_=.6 if it%2==0 else -.61;Z=np.stack([np.bincount(e1,P[e2,i],len(P)) for i in range(3)],1)/np.maximum(cnt,1);P=P+(Z-P)*f_
 u0=c['u0'];vv=np.stack([P[:,2]*s,-(P[:,1]-u0)*s,(gr-P[:,0])*s],1);me=b.data.meshes.new(id);me.from_pydata(vv.tolist(),[],Q.tolist());me.update();obj=b.data.objects.new(id,me);scene=b.context.scene;scene.collection.objects.link(obj);b.context.view_layer.objects.active=obj;obj.select_set(True)
 b.ops.object.mode_set(mode='EDIT');b.ops.mesh.select_all(action='SELECT');b.ops.mesh.normals_make_consistent(inside=False);b.ops.object.mode_set(mode='OBJECT');me=obj.data
 vg=obj.vertex_groups.new(name='keep');imp=np.where(P[:,1]>c['head'][0]-10,.75,np.where(P[:,0]>c['knee'][0],.6,.4)) if id!='hen' else np.where((P[:,1]>840)&(P[:,0]<230),.8,np.where(P[:,0]>800,.65,.4))
 for l in np.unique(imp):vg.add(np.where(imp==l)[0].tolist(),float(l),'REPLACE')
 dm=obj.modifiers.new('d','DECIMATE');dm.ratio=min(1,c['tris']/(2*len(Q)));dm.vertex_group='keep';dm.invert_vertex_group=True;dm.vertex_group_factor=1.;dm.use_collapse_triangulate=True
 m2=b.data.meshes.new_from_object(obj.evaluated_get(b.context.evaluated_depsgraph_get()));obj.modifiers.clear();obj.vertex_groups.clear();obj.data=m2;me=m2;me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.update()
 nv=len(me.vertices);co=np.empty(nv*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);N=np.empty(nv*3);me.vertices.foreach_get('normal',N);N=N.reshape(-1,3)
 pu,pv,px=u0-co[:,1]/s,gr-co[:,2]/s,co[:,0]/s;PV=np.stack([pu,pv,px],1);NV=np.stack([-N[:,1],-N[:,2],N[:,0]],1)
 AT=c['at'];me.uv_layers.new(name='UVMap');b.ops.object.mode_set(mode='EDIT');b.ops.mesh.select_all(action='SELECT');b.ops.uv.smart_project(angle_limit=math.radians(72),island_margin=.004);b.ops.object.mode_set(mode='OBJECT');me=obj.data
 nl=len(me.loops);li=np.empty(nl,np.int32);me.loops.foreach_get('vertex_index',li);T=li.reshape(-1,3);uv=np.empty(nl*2);me.uv_layers[0].data.foreach_get('uv',uv);UV=uv.reshape(-1,3,2)*[1,-1]*AT+[0,AT]
 POS=np.zeros((AT,AT,3),'f');NOR=np.zeros((AT,AT,3),'f');cov=np.zeros((AT,AT),bool)
 for t in range(len(T)):
  a_,b_,c_=UV[t];x0,x1=max(0,int(min(a_[0],b_[0],c_[0]))-1),min(AT,int(max(a_[0],b_[0],c_[0]))+2);y0,y1=max(0,int(min(a_[1],b_[1],c_[1]))-1),min(AT,int(max(a_[1],b_[1],c_[1]))+2);det=(b_[0]-a_[0])*(c_[1]-a_[1])-(c_[0]-a_[0])*(b_[1]-a_[1])
  if abs(det)<1e-6 or x1<=x0 or y1<=y0:continue
  qx=np.arange(x0,x1)[None]+.5-a_[0];qy=np.arange(y0,y1)[:,None]+.5-a_[1];w1=(qx*(c_[1]-a_[1])-(c_[0]-a_[0])*qy)/det;w2=((b_[0]-a_[0])*qy-qx*(b_[1]-a_[1]))/det;w0=1-w1-w2;tol=-1.2/max(1,math.sqrt(abs(det)));k_=(w0>tol)&(w1>tol)&(w2>tol)
  if not k_.any():continue
  W3=np.stack([w0,w1,w2],-1)[k_];sub=(slice(y0,y1),slice(x0,x1));POS[sub][k_]=W3@PV[T[t]];NOR[sub][k_]=W3@NV[T[t]];cov[sub]|=k_
 # --- paint. Where the side turns away from the camera the photo is walked inwards, so nothing smears along the back
 p=POS[cov].astype(float);n=NOR[cov].astype(float);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6);u,v,x=p.T;Dn=dist(near,1.);Rn=np.minimum(thick(Dn),90);Gv,Gu=np.gradient(blur(Dn,1.5));gi=(np.clip(u/st,0,len(gu)-2),np.clip((v-gv[0])/st,0,len(gv)-2));smp=lambda a:bilinear(a[...,None],*gi)[...,0]
 turn=np.clip(1-np.abs(n[:,2]),0,1);gq=smp(Gu),smp(Gv);gl=np.maximum(np.hypot(*gq),.3);rq=np.maximum(smp(Rn),2);sh=np.maximum(rq*.42*turn**1.5+3,3-smp(Dn));wn_,=[np.where(cov[cov],1,1)]
 ub,vb=u+gq[0]/gl*sh,v+gq[1]/gl*sh
 # bare fallback: where the nearest photo pixel is not this animal's near side, the bled edge colour is used
 col=bilinear(I0,ub,vb)
 if id=='cow':   # tail and udder keep their own pixels
  tl=(u<70)&(v>262);col[tl]=bilinear(I0,np.clip(u[tl],42,68),v[tl])
 if id=='pig':
  sk=(u>932)&(u<1040)&(v<322);col[sk]=bilinear(I0,u[sk]-(u[sk]-932)*.6-62,np.maximum(v[sk]+14,300));tl=(u<118)&(v<290+(118-u)*.95);col[tl]=np.array([.80,.62,.58])*(.86+.12*np.sin(v[tl]*.5+u[tl]*.4))[:,None]
 hw=st_(u,*c['fu'])*(v<c['face'][-1][0]);fv=v+(np.interp(v,*zip(*c['face']))-v)*hw;front=bilinear(F0,cx+x*.985,fv);wf=np.clip((n[:,0]-.52)/.22,0,1)*(u>c['front'])
 far=np.zeros(len(u))
 if c.get('ear') or c.get('plate'):
  E=c.get('ear') or [(a,v2,u2,h,0) for a,v2,u2,h in c['plate']['p']];er=(np.abs(x)>(62 if id=='cow' else np.interp(v,[180,300],[88,100])))&(u>930)&(u<1015)&(v<(250 if id=='cow' else 322));wf=np.where(er,np.where(n[:,0]>-.15,1,.0),wf);bk=er&(n[:,0]<=-.15);far[bk]=1;col[bk]=bilinear(F0,cx+x[bk]*.97,fv[bk])*(.8 if id=='cow' else .93)
 if id=='hen':wf*=np.where((v>815),0,1);wf*=np.where((u>918)&(v<175),.0,1)
 col=mix(col,front,wf);col*=np.where((v>gr-3)&(n[:,1]>.6),.3,1)[:,None]
 # soft shade under the belly and between the legs, which even studio light washes out
 col*=(1-.30*np.clip(n[:,1],0,1)*(st_(v,380,560) if id!='hen' else st_(v,480,700)))[:,None];inner=np.zeros(len(u))
 atlas=np.full((AT,AT,3),.3,'f');atlas[cov]=col;fill=cov.copy()
 for _ in range(7):
  acc=np.zeros_like(atlas);w=np.zeros((AT,AT,1),'f')
  for d_,a in ((1,0),(-1,0),(1,1),(-1,1)):m_=np.roll(fill,d_,a);acc+=np.roll(atlas,d_,a)*m_[...,None];w+=m_[...,None]
  new=~fill&(w[...,0]>0);atlas[new]=(acc/np.maximum(w,1))[new];fill|=new
 # daylight in the game is stronger than in the studio: calm the whites and the reds
 g_=(atlas@np.array([.3,.6,.1],'f'))[...,None];atlas=(g_+(atlas-g_)*dict(cow=.95,pig=.92,hen=.80)[id])*(1-.20*np.clip((g_-.45)/.5,0,1))
 lum=atlas@np.array([.3,.6,.1],'f');PU,PY=POS[...,0],POS[...,1];rough=np.full((AT,AT),dict(cow=.62,pig=.6,hen=.66)[id],'f');eu,ev,er_=c['eye'];rough[(np.hypot(PU-eu,PY-ev)<er_)&cov]=.08
 if id=='cow':rough[(PU>1128)&(PY<355)&cov]=.32
 if id=='pig':rough[(PU>1128)&cov]=.35
 lg=np.log(np.maximum(lum,.03)) if id=='cow' else lum*2.2;b1,b2,b3=blur(lg,1.),blur(lg,3.),blur(lg,9.);hg=((lg-b1)*.5+(b1-b2)+(b2-b3)*(.12 if id=='cow' else .6))*dict(cow=1.1,pig=2.4,hen=3.6)[id];hg=np.where(fill,np.clip(hg,-.6,.6),0);gx_=(np.roll(hg,-1,1)-np.roll(hg,1,1))*.5;gy_=(np.roll(hg,-1,0)-np.roll(hg,1,0))*.5;ed=~cov|~np.roll(cov,2,0)|~np.roll(cov,-2,0)|~np.roll(cov,2,1)|~np.roll(cov,-2,1);gx_[ed]=0;gy_[ed]=0;zz=1/np.sqrt(1+gx_**2+gy_**2)
 def image(nm,a,cs,size=None):
  im=b.data.images.new(nm,AT,AT,alpha=False);im.colorspace_settings.name=cs;im.pixels.foreach_set(np.dstack((np.clip(a[::-1],0,1),np.ones((AT,AT)))).astype('f').ravel());im.update()
  if size and size!=AT:im.scale(size,size)
  im.pack();return im
 ni=image(id+'_n',np.dstack((-gx_*zz*.5+.5,gy_*zz*.5+.5,rough)),'Non-Color',1024)
 # --- skeleton
 xyz=lambda u,v,x=0:Vector((x*s,-(u-u0)*s,(gr-v)*s));bones={}
 mid=c['WM'];bones['body']=(None,xyz(u0,c['hipv'][0]));bones['neck']=('body',xyz(*c['neck']));bones['head']=('neck',xyz(*c['head']));bones['tail']=('body',xyz(*c['tailj']))
 for l in c['legs']:
  for sd,suf in ((1,'l'),(-1,'r')):
   hv=c['hipv'][0];kv=(c['knee'][0]+c['knee'][1])/2 if id=='hen' else c['knee'][0 if l['n']=='h' else 1];jt=lambda v:(float(L(l,v,1)+L(l,v,2))/2,v,sd*float(L(l,v,3)));bones[l['n']+'leg_'+suf]=('body',xyz(*jt(hv)));bones[l['n']+'shin_'+suf]=(l['n']+'leg_'+suf,xyz(*jt(kv)))
 Wt={k:np.zeros(nv) for k in bones};rest=np.ones(nv)
 nd=c['head'][0]-c['neck'][0]
 if id=='hen':hd=1-st_(pv,150,230);hd*=(pu>650);nk=(1-st_(pv,220,400))*(pu>560)*st_(pu,560,700)*(1-hd);tw=(1-st_(pu,170,290))*(1-st_(pv,470,600))
 else:hd=st_(pu,c['head'][0]-45,c['head'][0]+20);nk=st_(pu,c['neck'][0]-70,c['neck'][0]+60)*(1-hd);tw=((pu<70)*st_(pv,238,275)) if id=='cow' else ((pu<120)&(pv<292+(118-pu)*.95))*1.
 Wt['head']+=hd;Wt['neck']+=nk;Wt['tail']+=tw;rest-=hd+nk+tw;ud=(np.hypot((pu-245)/85,(pv-590)/70)<1)&(np.abs(px)<62) if id=='cow' else np.zeros(nv,bool)
 for l in c['legs']:
  v0,v1=(c['belly'][0][1]-10,c['belly'][0][1]+110) if id!='hen' else (770,820);uL,uR=L(l,pv,1),L(l,pv,2);inn=np.clip(1-np.maximum(uL-pu,pu-uR)/30,0,1)*(np.abs(px)>4);inn=np.where(pv>v1+25,1.*(np.minimum(np.abs(pu-uL),np.abs(pu-uR))<400)*((pu<480)==(l['n']=='h') if id!='hen' else 1),inn);w=rest*st_(pv,v0,v1)*inn*~ud
  k1,k2=c['knee'];kv=(k1+k2)/2 if id=='hen' else (k1 if l['n']=='h' else k2);sh_=st_(pv,kv-22,kv+22)
  for sd,suf in ((1,'l'),(-1,'r')):m_=(px>0)==(sd>0);Wt[l['n']+'leg_'+suf]+=w*(1-sh_)*m_;Wt[l['n']+'shin_'+suf]+=w*sh_*m_
 for k in Wt:
  if k!='body':Wt['body']-=Wt[k]
 Wt['body']+=1;Wt['body']=np.maximum(Wt['body'],0);tot=sum(Wt.values())
 arm=b.data.armatures.new('rig');rig=b.data.objects.new('rig',arm);scene.collection.objects.link(rig);b.context.view_layer.objects.active=rig;b.ops.object.mode_set(mode='EDIT')
 for nm,(par,q) in bones.items():
  e=arm.edit_bones.new(nm);e.head=q;e.tail=q+Vector((0,0,.05))
  if par:e.parent=arm.edit_bones[par]
 b.ops.object.mode_set(mode='OBJECT');obj.parent=rig;obj.modifiers.new('rig','ARMATURE').object=rig
 for nm in bones:
  g=obj.vertex_groups.new(name=nm)
  for i in np.where(Wt[nm]/tot>.02)[0]:g.add([int(i)],float(Wt[nm][i]/tot[i]),'REPLACE')
 lo=obj.copy();lo.data=obj.data.copy();lo.name=id+'_lo';scene.collection.objects.link(lo);lo.modifiers.clear();dm=lo.modifiers.new('d','DECIMATE');dm.ratio=.22;dm.use_collapse_triangulate=True;lo.data=b.data.meshes.new_from_object(lo.evaluated_get(b.context.evaluated_depsgraph_get()),preserve_all_data_layers=True,depsgraph=b.context.evaluated_depsgraph_get());lo.modifiers.new('rig','ARMATURE').object=rig;lo.parent=rig
 # --- coats: a second herd is the same animal with another dye job
 coats=[(id,atlas)]
 if id=='cow':dk=np.clip((.42-lum)/.2,0,1)[...,None]*(~((rough<.4)&cov))[...,None];coats.append(('cow2',atlas*(1-dk)+dk*(np.array([.31,.175,.10])*(.62+2.0*lum[...,None]))))
 if id=='hen':
  red=np.clip((atlas[...,0]-np.maximum(atlas[...,1],atlas[...,2])*1.75-.17)/.06,0,1)*((PU>830)&(PY<222));own=np.clip(red+((PY>806)|((PU>915)&(PY<180))|(np.hypot(PU-eu,PY-ev)<16)),0,1)[...,None];l_=lum[...,None];coats+=[('hen2',atlas*own+(1-own)*np.clip(np.array([.84,.81,.75])*(.50+1.3*l_),0,.86)),('hen3',atlas*own+(1-own)*np.array([.17,.16,.17])*(.35+3.*l_))]
 for nm,at in coats:
  im=image(nm,at,'sRGB');ma=b.data.materials.new('fur');ma.use_nodes=True;nt=ma.node_tree;bs=nt.nodes['Principled BSDF'];bs.inputs['Roughness'].default_value=.8;tx=nt.nodes.new('ShaderNodeTexImage');tx.image=im;nt.links.new(tx.outputs[0],bs.inputs[0]);tn=nt.nodes.new('ShaderNodeTexImage');tn.image=ni;nm_=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tn.outputs[0],nm_.inputs['Color']);nt.links.new(nm_.outputs[0],bs.inputs['Normal'])
  for o in (obj,lo):o.data.materials.clear();o.data.materials.append(ma)
  path=OUT/(nm+'.glb');b.ops.export_scene.gltf(filepath=str(path),export_animations=False,export_image_format='JPEG',export_jpeg_quality=86,export_yup=True);print('RESULT',nm,len(obj.data.polygons),len(lo.data.polygons),path.stat().st_size,'size',np.ptp(co,0).round(2))
 # --- preview
 lo.hide_render=True;nm_.inputs[0].default_value=0;scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=True;scene.world=b.data.worlds.new('w');scene.world.color=(.4,.43,.48);scene.view_settings.view_transform='Standard'
 b.ops.object.light_add(type='SUN',rotation=(.7,.5,.4));b.context.object.data.energy=2.6;b.ops.object.camera_add();cam=scene.camera=b.context.object;cam.data.type='ORTHO';ln=np.ptp(co[:,1]);ht=co[:,2].max();ma=lo.data.materials[0]
 bpy_im=[n for n in obj.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE'][0];bpy_im.image=b.data.images[id];scene.render.resolution_x=900;scene.render.resolution_y=720
 for i,d in enumerate([(1,-.0,.05),(.75,-.8,.22),(.02,-1,.08),(.6,.9,.45)]):
  d=Vector(d).normalized();mid=Vector((0,(co[:,1].max()+co[:,1].min())/2,ht/2));cam.location=mid+d*8;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=max(ln*1.12,ht*1.35);scene.render.filepath=str(Path.cwd()/f'an_{id}_{i}.png');b.ops.render.render(write_still=True)
for id in sys.argv[sys.argv.index('--')+1:]:build(id)
