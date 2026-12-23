"""Blender -b -t 6 -P people2.py -- ped8 ped9 ...   (previews land in cwd)
The second half of the cast. Unlike people.py, which bends one shared body, this measures each person from their own sheet: the outline of the torso,
arms and legs comes from the front and back photos, the head from the front and profile photos. Units: 0 = top of the head, 400 = soles."""
import bpy as b,numpy as np,sys,math,json,struct
from pathlib import Path
from mathutils import Vector
M=Path(__file__).parent
G={'__file__':str(M/'people.py')}
exec((M/'people.py').read_text().split('args=sys.argv')[0],G)   # shares photo(), sample() and render()
photo,mix=G['photo'],G['mix']
# h: metres. chin, eye, mouth: rows in the 480px head sheet. ear: its centre in the profile panel. sy: shoulder line, hem: bottom of the top (units)
# dep: body depth / width at chest, belly, hips. belly: how far the belly pushes forward. bun: x, y, r in the profile panel. back: skull limit there
C=dict(
 ped8=dict(h=1.88,chin=372,eye=183,mouth=272,ear=(248,212),sy=55,hem=223,dep=(.62,.80,.74),belly=7),
 ped9=dict(h=1.55,chin=341,eye=200,mouth=292,ear=(251,264),sy=69,hem=208,dep=(.64,.66,.66),belly=2,noear=1),
 ped10=dict(h=1.63,chin=349,eye=178,mouth=280,ear=(248,229),sy=66,hem=205,dep=(.66,.72,.72),belly=4,bun=(400,243,43),back=362),
 ped11=dict(h=1.64,chin=358,eye=181,mouth=296,ear=(259,226),sy=63,hem=196,dep=(.60,.62,.62),belly=1),
 ped12=dict(h=1.79,chin=341,eye=166,mouth=266,ear=(251,210),sy=52,hem=192,dep=(.60,.62,.64),belly=1,bun=(411,224,34),back=356),
 ped13=dict(h=1.66,chin=325,eye=178,mouth=269,ear=(235,213),sy=63,hem=228,dep=(.64,.62,.66),belly=0,face=97,hair=113,long=1),
 ped14=dict(h=1.90,chin=344,eye=195,mouth=285,ear=(256,227),sy=69,hem=199,dep=(.56,.56,.60),belly=0),
 ped15=dict(h=1.75,chin=310,eye=160,mouth=253,ear=(240,192),sy=71,hem=191,dep=(.62,.62,.64),belly=1,noear=1,scarf=1),
 ped16=dict(h=1.80,chin=341,eye=192,mouth=288,ear=(251,216),sy=58,hem=183,dep=(.60,.56,.64),belly=0))
G['ids'].extend(C);G['heights'].extend(c['h'] for c in C.values())
def smooth(v,n):
 p=np.pad(v,n,mode='edge');return np.convolve(p,np.ones(2*n+1)/(2*n+1),'valid')
def opening(v,n):
 w=lambda a,f:np.array([f(a[max(0,i-n):i+n+1]) for i in range(len(a))])
 return w(w(v,np.min),np.max)
def bilinear(a,x,y):
 h,w=a.shape[:2];x=np.clip(x,0,w-1.001);y=np.clip(y,0,h-1.001);i=x.astype(int);j=y.astype(int);u=(x-i)[...,None];v=(y-j)[...,None]
 return (a[j,i]*(1-u)+a[j,i+1]*u)*(1-v)+(a[j+1,i]*(1-u)+a[j+1,i+1]*u)*v
def cut(a,thr=.034):
 """mask of the figure against the grey backdrop, and the photo with its edge colours bled outwards"""
 h,w=a.shape[:2];e=8;l=np.median(a[:,:e],1);r=np.median(a[:,-e:],1);t=np.linspace(0,1,w)[None,:,None]
 if np.abs(l-r).max()>.06:l=r=np.minimum(l,r)*0+np.median(a[:h//8,:e].reshape(-1,3),0)   # shoulders reach the side of the frame
 bg=l[:,None]*(1-t)+r[:,None]*t;d=np.max(np.abs(a-bg),2);d=(d+np.roll(d,1,0)+np.roll(d,-1,0)+np.roll(d,1,1)+np.roll(d,-1,1))/5
 # backdrop = everything grey that can be reached from the edge, so grey cloth and pale stripes inside the figure stay
 free=d<=thr;sea=np.zeros((h,w),bool);sea[0]=free[0];sea[:h*3//4,0]=free[:h*3//4,0];sea[:h*3//4,-1]=free[:h*3//4,-1];n0=-1
 while sea.sum()!=n0:
  n0=sea.sum()
  for _ in range(12):
   q=sea.copy();q[1:]|=sea[:-1];q[:-1]|=sea[1:];q[:,1:]|=sea[:,:-1];q[:,:-1]|=sea[:,1:];sea=q&free
 m=~sea
 # contact shadows are grey: keep only what differs in hue or a lot
 sat=np.max(a,2)-np.min(a,2);m&=~((np.arange(h)[:,None]>h*.93)&(sat<.05)&(d<.2)&(a.mean(2)<bg.mean(2)))
 out=a.copy()
 for y in range(h):
  g=np.where(m[y])[0]
  if len(g)<3:continue
  g=g[1:-1] if len(g)>8 else g;q=np.arange(w);j=np.clip(np.searchsorted(g,q),1,len(g)-1);n=np.where(np.abs(g[j-1]-q)<=np.abs(g[j]-q),g[j-1],g[j]);gap=np.abs(n-q)
  k=gap>0;out[y,k]=a[y,n[k]]
 return m,out
def runs(row,least=3):
 d=np.diff(np.concatenate(([0],row.astype(int),[0])));s=np.where(d>0)[0];e=np.where(d<0)[0]
 return [(p,q) for p,q in zip(s,e) if q-p>=least]
def build(id):
 c=C[id];b.ops.wm.read_factory_settings(use_empty=True);scale=c['h']/400
 sheet=photo(id);H,Wd=sheet.shape[:2];half=Wd//2
 views=[]
 for a in (sheet[:,:half],sheet[:,half:]):
  m,o=cut(a);rows=np.where(m.sum(1)>8)[0];top,bot=rows[0],rows[-1];cols=np.where(m[top:top+(bot-top)//9].any(0))[0]
  views.append((m,o,top,(bot-top)/400.,(cols[0]+cols[-1])/2))
 (mf,F0,tf,uf,cx),(mb,B0,tb,ub,bx)=views
 front=lambda x,y:bilinear(F0,cx+x*uf,tf+y*uf)
 rear=lambda x,y:bilinear(B0,bx-x*ub,tb+y*ub)
 ys=np.arange(0,400.);tor=np.full(400,np.nan);armc=np.full(400,np.nan);armw=np.full(400,np.nan);legc=np.full(400,np.nan);legw=np.full(400,np.nan);full=np.zeros(400)
 for y in range(400):
  R=[((p-cx)/uf,(q-cx)/uf) for p,q in runs(mf[int(tf+(y+.5)*uf)])]
  if not R:continue
  full[y]=(R[-1][1]-R[0][0])/2;mid=[r for r in R if r[0]<4 and r[1]>-4]
  out=[r for r in R if abs(r[0]+r[1])/2>36 and y<250]
  if mid and mid[0][0]<-6 and mid[0][1]>6:tor[y]=(mid[0][1]-mid[0][0])/2
  if len(out)>=2 and out[0][1]<0<out[-1][0]:
   armc[y]=(out[-1][0]+out[-1][1]-out[0][0]-out[0][1])/4;armw[y]=(out[-1][1]-out[-1][0]+out[0][1]-out[0][0])/4
  L=[r for r in R if abs(r[0]+r[1])/2<=50]
  if y>195 and len(L)==2 and L[0][1]<=3 and L[1][0]>=-3:
   legc[y]=(L[1][0]+L[1][1]-L[0][0]-L[0][1])/4;legw[y]=(L[1][1]-L[1][0]+L[0][1]-L[0][0])/4
 ok=lambda v:np.where(~np.isnan(v))[0]
 fill=lambda v:np.interp(ys,ok(v),v[ok(v)])
 pit=ok(armc)[0];tip=ok(armc)[-1];fork=ok(legc)[0]
 armfit=np.polyfit(np.arange(pit+6,tip-34),armc[pit+6:tip-34][~np.isnan(armc[pit+6:tip-34])] if not np.isnan(armc[pit+6:tip-34]).any() else fill(armc)[pit+6:tip-34],2)
 ac=smooth(fill(armc),4);aw=smooth(fill(armw),3);lc=smooth(fill(legc),4);lw=smooth(fill(legw),4)
 t=tor.copy();t[:pit+3]=np.nan;t[min(fork,c['hem']+20):]=np.nan;t=smooth(fill(t),4)
 # above the armpit the arms hide the ribs: ease into the shoulder line
 sy=c['sy'];slope=(ac[pit+30]-ac[pit+5])/25.;shx=ac[pit+4]-slope*(pit+4-(sy+20))-1.5;joint=(shx,sy+20)
 print('MEASURE',id,'pit',pit,'tip',tip,'fork',fork,'chest',round(t[pit+3],1),'waist',round(t[150],1),'hip',round(t[195],1),'leg',round(lw[260],1),round(lw[340],1),'arm',round(aw[pit+15],1),'shoulder',[round(q,1) for q in joint])
 # --- head
 hs=photo(id+'_head');P=hs.shape[1]//3;pan=[cut(hs[:,i*P:(i+1)*P]) for i in range(3)];K=480/P
 hm=[p[0] for p in pan];hp=[p[1] for p in pan]
 def edge(m,cap):
  lo=np.full(P,np.nan);hi=np.full(P,np.nan)
  for y in range(int(cap)):
   R=runs(m[y],6)
   if R:r=max(R,key=lambda r:r[1]-r[0]);lo[y],hi[y]=r
  return lo,hi
 fl,fh=edge(hm[0],P);pl,ph=edge(hm[1],P);bl,bh=edge(hm[2],P)
 first=lambda v:ok2(v)[0]
 ok2=lambda v:np.where(~np.isnan(v))[0]
 T0,T1,T2=first(fl),first(pl),first(bl);e=int(c['eye']/K);fc=np.nanmedian((fl+fh)[T0+20:e+20])/2;bc=np.nanmedian((bl+bh)[T2+20:e+20])/2
 # size of the head sheet against the full figure: make the two outlines agree down to the eyes
 best=(-1,);gy,gx=np.mgrid[3:44:.6,-15:15.1:.6];tgt=front(gx,gy).mean(2);tgt=tgt-tgt.mean()
 for s in np.linspace(.105,.20,39):
  for dy in np.arange(-5,5.1,.5):
   for dx in (-1.5,-.75,0,.75,1.5):
    q=bilinear(hs[:,:P],fc+(gx+dx)/s,T0+(gy-dy)/s).mean(2);q=q-q.mean();er=(q*tgt).sum()/math.sqrt((q*q).sum()*(tgt*tgt).sum())
    if er>best[0]:best=(er,s,dy)
 s=best[1];off=best[2]/s;T0-=off;T1-=off;T2-=off;chin=(c['chin']/K-T0)*s;eye=(c['eye']/K-T0)*s;mouth=(c['mouth']/K-T0)*s;print('HEAD',id,'scale',round(s,3),'chin',round(chin,1),'err',round(best[0],2))
 ex,ey=c['ear'][0]/K,(c['ear'][1]/K-T0)*s
 zat=lambda px:(ex-px)*s-3
 end=sy+13;n=60;yy=np.linspace(0,end,int(end*2)+1);row=lambda T:T+yy/s
 at=lambda v,T:np.interp(row(T),ok2(v),v[ok2(v)])
 rx=at(fh-fl,T0)/2*s;zf=zat(at(pl,T1));zb=zat(at(ph,T1))
 if 'back' in c:zb=np.maximum(zb,np.where(yy>chin*.3,zat(c['back']/K),-99))
 if 'face' in c:rx=np.minimum(rx,np.interp(yy,[0,eye*.6,eye,chin,chin+6],[99,c['face']*s/K*1.02,c['face']*s/K,c['face']*s/K*.86,c['face']*s/K*.62]))
 if 'long' in c:zb=np.maximum(zb,np.interp(yy,[0,eye*.4,chin,chin+8],[-99,zb[int(eye)],zat(330/K),zat(300/K)]))
 rx=smooth(opening(rx,12) if not c.get('scarf') and not c.get('noear') else rx,4);zf[:6]=zf[6];zb=smooth(zb,3)
 # a round crown, whatever stray hairs do
 dome=np.sqrt(np.clip(1-np.clip(1-yy/(eye*.72),0,1)**2.3,0,1));k=int(eye*.72*2);mid=(zf[k]+zb[k])/2;rx[:k]=np.maximum(rx[:k]*.3+.7*rx[k]*dome[:k],rx[k]*dome[:k]*.96);zf[:k]=mid+(zf[k]-mid)*dome[:k]*.97;zb[:k]=mid+(zb[k]-mid)*dome[:k]*.98
 # neck: narrowest place below the chin, then straight down inside the collar
 nk=np.argmin(np.where((yy>chin-2)&(yy<sy+4),rx,99));neck=rx[nk]
 lim=1.0 if not c.get('scarf') else 1.32
 under=yy>yy[nk];rx[under]=np.minimum(rx[under],neck*lim+(0 if lim==1 else 2));k2=int(np.argmin(np.abs(yy-min(chin+7,end-3))));under=yy>yy[k2]
 zf[under]=np.minimum(zf[under],zf[k2]+(3 if lim>1 else 1));zb[under]=np.maximum(zb[under],zb[k2]-(4 if lim>1 else 1))
 # the profile without the nose: straight from brow to upper lip
 a0,a1=eye-3.2,mouth-2.4;nose=(yy>a0)&(yy<a1);flat=zf.copy();flat[nose]=np.minimum(zf[nose],np.interp(yy[nose],[a0,a1],[np.interp(a0,yy,zf),np.interp(a1,yy,zf)]))
 V=[];F=[];U=[];W=[];mat=[];atlas=np.full((1024,1024,3),.26)
 def xyz(x,y,z):return Vector((x*scale,-z*scale,(400-y)*scale))
 bones={}
 def bone(nm,p,x,y,z=0):bones[nm]=(p,xyz(x,y,z))
 wrist=tip-37;elbow=(joint[1]+wrist)/2-2;ax=lambda y:float(np.interp(y,[joint[1],pit+8,pit+16],[joint[0],ac[pit+8],ac[pit+16]])) if y<pit+16 else float(ac[int(min(y,tip-6))])
 bone('hips',None,0,196);bone('spine','hips',0,157);bone('chest','spine',0,sy+52);bone('neck','chest',0,sy+1,-3);bone('head','neck',0,chin*.8,-2)
 hipx=t[195]*.5
 for sd,suf in [(1,'_l'),(-1,'_r')]:
  bone('upperarm'+suf,'chest',sd*(joint[0]-3),joint[1]);bone('forearm'+suf,'upperarm'+suf,sd*ax(elbow),elbow);bone('hand'+suf,'forearm'+suf,sd*ax(wrist),wrist)
  bone('thigh'+suf,'hips',sd*hipx,191);bone('shin'+suf,'thigh'+suf,sd*lc[279],279,2);bone('foot'+suf,'shin'+suf,sd*lc[366],372)
 def weights(y,chain):
  if isinstance(chain,str):return {chain:1}
  prev=chain[0]
  for cc,r,nm in chain[1:]:
   if y<cc-r:return {prev:1}
   if y<cc+r:return {prev:(cc+r-y)/(2*r),nm:(y-cc+r)/(2*r)}
   prev=nm
  return {prev:1}
 def strip(box,rings,colour,chain,skin=0,weigh=None):
  """rings: arrays of points (n,3) in units; colour(points) paints the matching atlas box"""
  x0,y0,w,h=box;R=np.array(rings,float);m,n=R.shape[:2];st=len(V)
  L=np.concatenate(([0],np.cumsum(np.maximum(.4,np.linalg.norm(np.diff(R,axis=0),axis=2).mean(1)))));L=L/L[-1]*h
  gv=np.clip(np.arange(-3,h+3),0,h);gu=np.clip(np.arange(-3,w+3),0,w)/w*n
  j=np.clip(np.searchsorted(L,gv,'right')-1,0,m-2);fy=((gv-L[j])/np.maximum(1e-6,L[j+1]-L[j]))[:,None,None];i=gu.astype(int)%n;i2=(i+1)%n;fx=(gu-np.floor(gu))[None,:,None]
  top=R[j][:,i]*(1-fx)+R[j][:,i2]*fx;bot=R[j+1][:,i]*(1-fx)+R[j+1][:,i2]*fx;pts=top*(1-fy)+bot*fy;ang=(gu/n*2-1)*np.pi
  atlas[y0-3:y0+h+3,x0-3:x0+w+3]=colour(pts,np.broadcast_to(ang,pts.shape[:2]))
  for ring in R:
   for p in ring:V.append(xyz(*p));W.append((weigh or (lambda q:weights(q[1],chain)))(p))
  for j in range(1,m):
   for i in range(n):
    l=st+(j-1)*n;p=l+i;q=l+(i+1)%n;F.append((p,q,q+n,p+n));mat.append(skin);u0=x0+i*w/n;u1=u0+w/n;U.extend([(u0,y0+L[j-1]),(u1,y0+L[j-1]),(u1,y0+L[j]),(u0,y0+L[j])])
  for j in (0,m-1):
   o=list(range(n))
   if not j:o.reverse()
   F.append(tuple(st+j*n+i for i in o));mat.append(skin);U.extend([(x0+w*i/n,y0+(h if j else 0)) for i in o])
 angs=lambda n:(np.arange(n)/n*2-1)*np.pi
 def ring(x,y,z,r,d,n,pw=1.):
  a=angs(n);f=lambda v:np.sign(v)*np.abs(v)**pw;return np.stack([x+r*f(np.sin(a)),np.full(n,float(y)),z+d*f(np.cos(a))],1)
 def cloth(cx0,rad,squeeze=.94,ao=()):
  """front and back photos wrapped round: near the sides the picture is spread over the depth instead of smearing its edge"""
  def f(p,a):
   y=p[...,1];C0=cx0(y);r=rad(y);lin=np.arcsin(np.clip(np.sin(a),-1,1))/(np.pi/2);x=C0+r*(np.sin(a)*.62+lin*.38)*squeeze
   col=mix(rear(x,y),front(x,y),.5+np.cos(a)*3.2)
   for yc,wd,k in ao:col=col*(1-k*np.exp(-((y-yc)/wd)**2))[...,None]
   return col
  return f
 # head
 ks=np.unique(np.clip([0,.6,2.2,5,9,13.5,eye*.66,eye*.82,eye-3,eye-.5,eye+2,(eye+mouth)/2-.6,(eye+mouth)/2+2.2,mouth-3,mouth-1,mouth+.8,mouth+3,chin-3.5,chin-1.2,chin+.8,chin+3.5,chin+8,end],0,end));ks=ks[np.concatenate(([True],np.diff(ks)>.45))];I=lambda v,y:float(np.interp(y,yy,v));N=24;rings=[]
 for y in ks:
  y=min(y,end);r=max(.8,I(rx,y))*(.55 if y<.3 else .97);f,g,bk=I(flat,y),I(zf,y),I(zb,y);zc=(f+bk)/2;d=(f-bk)/2*(.6 if y<.3 else .985);R=ring(0,y,zc,r,d,N,.9)
  for i,p in enumerate(R):
   k=abs(i-N//2);ca=math.cos((i/N*2-1)*math.pi)
   if y>eye-4 and y<mouth-1.5:
    if k==0:p[2]=g
    elif k==1:p[0]*=.72;p[2]+=(g-f)*.22
   if k in (1,2) and abs(y-eye)<2.4 and not c.get('flateyes'):p[2]-=.9
   if not c.get('scarf'):p[1]-=min(1,1-ca)*max(0,1-abs(y-chin)/9)*5
   if y<4 and y>.3:p[1]+=math.sin(i*4+y*3)*.25
  rings.append(R)
 pw=fh-fl
 def face(p,a):
  x,y,z=p[...,0],p[...,1],p[...,2];ry=y/s
  f=bilinear(hp[0],fc+x/s*.985,T0+ry);g=bilinear(hp[2],bc-x/s*.985,T2+ry);sd=bilinear(hp[1],np.clip(ex-(z+3)/s,0,P-2),T1+ry)
  if 'bun' in c:   # paint skull hair where the bun hides it
   u=(c['bun'][0]/K,c['bun'][1]/K,c['bun'][2]/K);px=ex-(z+3)/s;py=T1+ry;ins=(px>u[0]-u[2]*1.5)&(np.abs(py-u[1])<u[2]*1.3);sd=np.where(ins[...,None],bilinear(hp[1],np.minimum(px,u[0]-u[2]*1.7),np.minimum(py,u[1])),sd);g=np.where((np.hypot(x/s,ry+T2-u[1])<u[2]*1.35)[...,None],bilinear(hp[2],bc-x/s*.8,np.full_like(ry,u[1]-u[2]*1.7)),g)
  col=mix(sd,mix(g,f,.5+np.cos(a)*5),(np.abs(np.cos(a))-.52)/.3)
  if c.get('long'):col=mix(col,bilinear(hp[2],bc-x/s*.7,T2+ry),np.maximum((7-y)/4,(.25-np.cos(a))*4))
  if not c.get('scarf'):   # throat: skin from below the chin, not beard or collar
   q=bilinear(hp[0],fc+x/s*.55,np.full_like(ry,T0+(chin+ (3.2 if id!='ped8' else 8))/s));col=mix(col,q,np.clip((y-chin-1.5)/3,0,1)*np.clip(np.cos(a)*2+1.2,0,1))
   col=col*(1-.32*np.exp(-((y-chin-3)/3.5)**2)*np.clip(np.cos(a)+.4,0,1))[...,None]
  return col
 strip((4,4,1016,356),rings,face,['head',(chin+3,5,'neck'),(sy+9,5,'chest')],1)
 if not c.get('noear'):
  re=I(rx,ey)
  for sd in (-1,1):
   R=[]
   for q,(o,sc) in enumerate([(-1.6,.86),(.9,1),(1.9,.92),(1.5,.62),(1.0,.2)]):
    R.append([[sd*(re*.965+o),ey+math.sin(i*math.pi/6)*5.6*sc*sd*(1 if sd>0 else 1),-3+(math.cos(i*math.pi/6)*3.3*sc+math.sin(i*math.pi/6)*-.6*sd)] for i in range(12)])
   strip((772+(sd+1)*40,814,60,56),R,lambda p,a:bilinear(hp[1],ex-(p[...,2]+3)/s,T1+p[...,1]/s),'head',1)
 if 'bun' in c:
  u=[q/K for q in c['bun']];r=u[2]*s;z=zat(u[0]);y=(u[1]-T1)*s;R=[ring(0,y-r*math.cos(q),z+(2.5 if abs(q-1.57)>1 else 0),max(.3,r*math.sin(q))*1.05,max(.3,r*math.sin(q)),12) for q in (.15,.7,1.3,1.9,2.5,3.0)]
  strip((772,906,240,104),R,lambda p,a:bilinear(hp[2],bc-p[...,0]/s*.9,T2+p[...,1]/s+0),'head',1)
 if c.get('long'):
  hw=lambda y:float(np.interp(y,[0,8,20,40,chin+4,c['hair']-14,c['hair']],[7,15,19,22,24,20,13]));R=[]
  for y in (2,8,18,32,46,58,72,88,c['hair']-9,c['hair']):R.append(ring(0,y,np.interp(y,[0,8,20,50,70,113],[-3,-5,-8,-13,-20,-25]),hw(y),np.interp(y,[0,8,20,50,70,113],[7,13,13,9,6,2.5]),14))
  strip((772,906,240,104),R,lambda p,a:bilinear(hp[2],bc-p[...,0]/s*.9,np.minimum(T2+p[...,1]/s,P*2-14-(T2+p[...,1]/s)*1.0+0)) ,None,1,lambda q:{'head':1} if q[1]<50 else {'head':max(0,1-(q[1]-50)/40),'chest':min(1,(q[1]-50)/40)})
 # torso
 dc,db,dh=c['dep'];hem=c['hem'];dep=lambda y:float(np.interp(y,[sy,sy+14,sy+40,150,185,230],[.95,.52,dc,db,dh,dh]));bz=lambda y:c['belly']*math.exp(-((y-158)/34.)**2)
 sho=min(joint[0]+1.5,t[pit+4]*1.08);nr=neck+(2.2 if not c.get('scarf') else 3);tr=lambda y:(nr if y<sy-1 else nr+2 if y<sy+1 else float(min(max(nr+2,full[int(y)]-.5),sho)) if y<pit-6 else float(np.interp(y,[pit-6,pit+4],[sho,t[pit+4]])) if y<pit+4 else float(t[int(min(y,399))]))
 dz=lambda y:float(np.interp(y,[sy-3,sy,sy+6,sy+16,sy+40,150,185,230],[nr*.95,nr*1.12,nr*1.3,t[sy+40]*dc*.86,t[sy+40]*dc,t[150]*db,t[185]*dh,t[229]*dh]))
 low=min(hem,235);rowsY=[sy-3,sy,sy+4,sy+9,sy+16,(sy+16+pit)/2,pit+2]+list(np.linspace(pit+14,low-1,8))+[low];R=[]
 for y in rowsY:
  r=tr(min(y,low-1));z=float(np.interp(y,[sy-3,sy+20],[-3,0]))+bz(y);last=y==low;R.append(ring(0,y,z,r*(.93 if last else 1),dz(y)*(.92 if last else 1),20,.93))
 trv=np.vectorize(tr)
 def skirtw(q):
  if q[1]<200 or hem<215:return weights(q[1],['chest',(sy+54,20,'spine'),(160,20,'hips')])
  k=min(.75,(q[1]-200)/36);l=max(0,min(1,.5+q[0]/40));return {'hips':1-k,'thigh_l':k*l,'thigh_r':k*(1-l)}
 strip((4,372,500,300),R,cloth(lambda y:0*y,lambda y:trv(np.minimum(y,low-2)),ao=[(chin+4,5,.18)] if chin+4>sy-3 else ()),None,0,skirtw)
 # arms
 for sd,suf in [(1,'_l'),(-1,'_r')]:
  q0=joint[1];Y=[q0-13,q0-9,q0-2,q0+8]+list(np.linspace(max(pit+4,q0+16),wrist,9));R=[]
  for j,y in enumerate(Y):
   yc=max(y,q0-6);x=ax(max(y,q0))-(max(0,q0-y)*.55);dx=(ax(min(tip-10,yc+8))-ax(max(q0,yc-2)))/max(1,(min(tip-10,yc+8)-max(q0,yc-2)));th=math.atan(max(.15,dx));r=(float(aw[int(max(pit+6,y))])*math.cos(th))*(1 if y>q0+4 else [.35,.72,.98,1.02][j]);dz=r*(1.02 if y<elbow else .98);a=angs(12)
   px=r*np.sin(a);R.append(np.stack([sd*x+px*math.cos(th),y+px*math.sin(th)*-sd*1.0,dz*np.cos(a)],1))
  axv=np.vectorize(ax)
  def sleeve(p,a,sd=sd):
   x,y=p[...,0],np.maximum(p[...,1],sy+9);C0=sd*axv(y);xx=C0+(x-C0)*.86;col=mix(rear(xx,y),front(xx,y),.5+np.cos(a)*3);return col*(1-.14*np.exp(-((y-pit)/12)**2)*np.clip(-np.sin(a)*sd,0,1))[...,None]
  strip((512 if sd>0 else 768,372,250,300),R,sleeve,['chest',(q0-3,8,'upperarm'+suf),(elbow,12,'forearm'+suf),(wrist,6,'hand'+suf)])
  # hand: seen edge on in the photo, so the palm's width goes front to back
  dx=(ax(wrist)-ax(wrist-20))/20.;k=min(1.18,max(.86,aw[int(wrist)]/6.6));R=[]
  for d,r,dz,z in [(-2,5.4,6.3,0),(5,5.2,7.2,.6),(12,5.2,9.0,1.6),(20,4.7,9.2,2.2),(28,3.9,8,2.6),(34,3.0,6,2.8),(37.5,1.4,3,2.8)]:
   R.append(ring(sd*(ax(wrist)+dx*d*(1 if d<14 else .8)),wrist+d,z,r*k,dz*k*.86,10))
  pal=lambda p,a,sd=sd:mix(rear(sd*axv(np.minimum(p[...,1],tip-7))+(p[...,0]-sd*axv(np.minimum(p[...,1],tip-7)))*.55,np.minimum(p[...,1],tip-5)),front(sd*axv(np.minimum(p[...,1],tip-7))+(p[...,0]-sd*axv(np.minimum(p[...,1],tip-7)))*.55,np.minimum(p[...,1],tip-5)),.5+np.cos(a)*2)
  strip((512 if sd>0 else 640,794,120,104),R,pal,'hand'+suf,1)
  R=[ring(sd*(ax(wrist)-1.5+dx*d),wrist+d,z,r,r,8) for d,z,r in [(8,6,2.6),(15,10,2.9),(22,12,2.5),(26,12.6,1.2)]];strip((900 if sd>0 else 958,814,50,56),R,lambda p,a,sd=sd:front(np.full(a.shape,sd*ax(wrist+14)),np.clip(p[...,1],wrist+8,tip-8)),'hand'+suf,1)
  # legs: from inside the pelvis to the shoe
  def lx(y):
   if y>=fork+3:return float(lc[int(min(y,372))]),float(lw[int(min(y,372))])
   o=float(np.interp(y,[180,fork+3],[t[int(low-2)]*.93,lc[fork+3]+lw[fork+3]]));i=float(np.interp(y,[180,fork+3],[1.5,max(.5,lc[fork+3]-lw[fork+3])]));return (o+i)/2,(o-i)/2
  Y=[max(184,low-12),max(200,low-2),fork,fork+12]+list(np.linspace(max(fork+26,252),362,9))+[374];R=[];ld=lambda y:float(np.interp(y,[184,230,280,300,376],[dh*2.05,max(1.08,dh*1.55),1.12,1.1,1.0]))
  for j,y in enumerate(Y):x,r=lx(y);x9,r9=lx(362);x,r=(x,r) if y<366 else (x9,r9*.98);R.append(ring(sd*x,y,float(np.interp(y,[184,280,330,374],[0,1.5,-1.5,0])),r,min(r*ld(y),r+6 if y<250 else r+3,t[min(int(y),fork-6)]*dh*(.9 if y<low else .97) if y<=fork else 99),12))
  lxc=np.vectorize(lambda y:lx(min(y,366))[0]);lxr=np.vectorize(lambda y:lx(min(y,366))[1])
  strip((4 if sd>0 else 260,680,250,336),R,cloth(lambda y,sd=sd:sd*lxc(y),lambda y:lxr(y),.9,ao=[(fork,10,.16),(368,4,.12)]),['hips',(194,17,'thigh'+suf),(279,15,'shin'+suf),(370,8,'foot'+suf)])
  fw=c.get('foot',1)*(12.5 if c['h']>1.7 else 12);xf=float(lc[378]) if not np.isnan(lc[378]) else lx(366)[0]
  R=[ring(sd*xf,y,z,r*fw,d,14) for y,z,r,d in [(362,0,.86,11),(374,1,.98,14),(382,6,1.02,21),(389,10,1.1,26),(394,11.5,1.15,28.5),(395,11.5,1.22,29.5),(400,11.5,1.22,29.5)]]
  def shoe(p,a,sd=sd):
   x=sd*xf+(p[...,0]-sd*xf)*.8;z=p[...,2];y=p[...,1];fy=np.where(z>10,np.clip(386+ (y-382)*.75-(z-10)*.12,372,397),y);return mix(rear(x,np.minimum(y,397)),front(x,np.minimum(fy,397)),.5+np.cos(a)*2.2)
  strip((772 if sd>0 else 896,680,116,122),R,shoe,'foot'+suf)
 # pelvis under the hem
 R=[ring(0,y,0,r,r*dh,16) for y,r in [(hem-22 if hem<215 else 190,tr(min(hem,215)-12)*.93),(min(hem+4,214),tr(min(hem,215)-3)*.95),(max(min(hem+14,fork-3),fork-14),lx(fork-10)[0]+lx(fork-10)[1]-.8),(fork+2,(lc[fork+3]+lw[fork+3])*.72),(fork+7,(lc[fork+3]+lw[fork+3])*.4)]]
 strip((512,680,250,100),R,cloth(lambda y:0*y,lambda y:np.interp(y,[180,fork,fork+8],[t[190]*.95,(lc[fork+3]+lw[fork+3])*.86,(lc[fork+3]+lw[fork+3])*.6]),ao=[(fork,9,.2),(hem,5,.2)]),'hips')
 # --- mesh, material, rig, export
 scene=b.context.scene;im=b.data.images.new(id,1024,1024);im.pixels.foreach_set(np.dstack((np.clip(atlas[::-1],0,1),np.ones((1024,1024)))).astype('f').ravel());im.filepath_raw=str(Path.cwd()/(id+'_atlas.jpg'));im.file_format='JPEG';im.save(quality=88)
 me=b.data.meshes.new(id);me.from_pydata(V,[],F);me.update();obj=b.data.objects.new(id,me);scene.collection.objects.link(obj)
 for name in ['cloth','skin']:
  m=b.data.materials.new(name);m.use_nodes=True;nodes=m.node_tree.nodes;bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.87;tex=nodes.new('ShaderNodeTexImage');tex.image=im;m.node_tree.links.new(tex.outputs[0],bs.inputs[0]);me.materials.append(m)
 uv=me.uv_layers.new()
 for loop,(u,v) in zip(uv.data,U):loop.uv=(u/1024,1-v/1024)
 for f,i in zip(me.polygons,mat):f.material_index=i;f.use_smooth=True
 me.flip_normals();arm=b.data.armatures.new('rig');rig=b.data.objects.new('rig',arm);scene.collection.objects.link(rig);b.context.view_layer.objects.active=rig;b.ops.object.mode_set(mode='EDIT')
 for nm,(parent,p) in bones.items():
  q=arm.edit_bones.new(nm);q.head=p;q.tail=next((v for par,v in bones.values() if par==nm),p+Vector((0,0,.08)) if nm=='head' else p+Vector((0,-.06,-.05)))
  if parent:q.parent=arm.edit_bones[parent]
 b.ops.object.mode_set(mode='OBJECT');obj.parent=rig;obj.modifiers.new('rig','ARMATURE').object=rig
 for nm in bones:
  g=obj.vertex_groups.new(name=nm)
  for i,d in enumerate(W):
   if d.get(nm):g.add([i],d[nm],'REPLACE')
 path=G['O']/(id+'.glb');b.ops.export_scene.gltf(filepath=str(path),export_animations=False,export_image_format='JPEG',export_jpeg_quality=88,export_yup=True)
 raw=path.read_bytes();doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]]);print('RESULT',id,sum(doc['accessors'][p['indices']]['count']//3 for m in doc['meshes'] for p in m['primitives']),len(raw))
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
quiet='fast' in args
for id in [a for a in args if a!='fast'] or list(C):
 build(id)
 G['render']([id])
