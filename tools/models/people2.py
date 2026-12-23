"""Blender -b -t 3 -P people2.py -- ped8 ped9 ...   (previews land in cwd)
The whole cast. Each person is one closed body: the outline in their own front photo is inflated to a solid (every sleeve, hem and finger included),
a head measured from the front and profile photos is fused on, the face is sculpted, and the photos are painted back with bump and shine derived from them.
Units: 0 = top of the head, 400 = soles."""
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
 ped0=dict(h=1.80,chin=352,eye=183,mouth=270,ear=(275,220),sy=57),
 ped1=dict(h=1.83,chin=347,eye=175,mouth=272,ear=(250,212),sy=55),
 ped2=dict(h=1.70,chin=325,eye=177,mouth=264,ear=(220,225),sy=62,face=92,noear=1,bust=1.12),
 ped3=dict(h=1.68,chin=385,eye=212,mouth=320,ear=(235,255),sy=60,face=112,noear=1,bust=1.12,skirt=280),
 ped4=dict(h=1.74,chin=330,eye=175,mouth=278,ear=(265,230),sy=55,dep=(.62,.76,.7),belly=5,hat=1),
 ped5=dict(h=1.78,chin=322,eye=165,mouth=257,ear=(275,200),sy=55),
 ped6=dict(h=1.65,chin=222,eye=123,mouth=183,ear=(220,140),sy=60,face=55,noear=1,long=1,bust=1.05,pack=1),
 ped7=dict(h=1.76,chin=330,eye=170,mouth=260,ear=(253,205),sy=56),
 farmer=dict(h=1.79,chin=318,eye=175,mouth=262,ear=(240,215),sy=60,hat=1,face=112,noear=1,brim=1),
 guard=dict(h=1.81,chin=328,eye=195,mouth=280,ear=(257,230),sy=60,hat=1),
 filmer=dict(h=1.77,chin=358,eye=190,mouth=282,ear=(260,240),sy=60,face=100,noear=1),
 ped8=dict(h=1.88,chin=372,eye=183,mouth=272,ear=(248,212),sy=55,hem=223,dep=(.62,.80,.74),belly=7,pocket=3),
 ped9=dict(h=1.55,chin=341,eye=200,mouth=292,ear=(251,264),sy=69,hem=208,dep=(.64,.66,.66),belly=2,noear=1,face=100,bust=1.1),
 ped10=dict(h=1.63,chin=349,eye=178,mouth=280,ear=(248,229),sy=66,hem=205,dep=(.66,.72,.72),belly=4,bun=(400,243,43),back=362,bust=1.15),
 ped11=dict(h=1.64,chin=358,eye=181,mouth=296,ear=(259,226),sy=63,hem=196,dep=(.60,.62,.62),belly=1),
 ped12=dict(h=1.79,chin=341,eye=166,mouth=266,ear=(251,210),sy=52,hem=192,dep=(.60,.62,.64),belly=1,bun=(411,224,34),back=356),
 ped13=dict(h=1.66,chin=325,eye=178,mouth=269,ear=(235,213),sy=63,hem=228,dep=(.64,.62,.66),belly=0,face=97,noear=1,long=1,bust=1.1,skirt=226),
 ped14=dict(h=1.90,chin=344,eye=195,mouth=285,ear=(256,227),sy=69,hem=199,dep=(.56,.56,.60),belly=0),
 ped15=dict(h=1.75,chin=310,eye=160,mouth=253,ear=(240,192),sy=71,hem=191,dep=(.62,.62,.64),belly=1,noear=1,scarf=1,bust=1.08,pocket=5),
 ped16=dict(h=1.80,chin=341,eye=192,mouth=288,ear=(251,216),sy=58,hem=183,dep=(.60,.56,.64),belly=0,bust=1.08,pocket=6))
for n,c in C.items():
 if n not in G['ids']:G['ids'].append(n);G['heights'].append(c['h'])
def smooth(v,n):
 p=np.pad(v,n,mode='edge');return np.convolve(p,np.ones(2*n+1)/(2*n+1),'valid')
def opening(v,n):
 w=lambda a,f:np.array([f(a[max(0,i-n):i+n+1]) for i in range(len(a))])
 return w(w(v,np.min),np.max)
def bilinear(a,x,y):
 h,w=a.shape[:2];x=np.clip(x,0,w-1.001);y=np.clip(y,0,h-1.001);i=x.astype(int);j=y.astype(int);u=(x-i)[...,None];v=(y-j)[...,None]
 return (a[j,i]*(1-u)+a[j,i+1]*u)*(1-v)+(a[j+1,i]*(1-u)+a[j+1,i+1]*u)*v
def cut(a,thr=.034,pocket=0,trim=1):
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
 if pocket: # backdrop shut in between arm and body
  s0=d<thr*.6;k=pocket;r=s0.copy()
  for _ in range(k):q=r.copy();q[1:]&=r[:-1];q[:-1]&=r[1:];q[:,1:]&=r[:,:-1];q[:,:-1]&=r[:,1:];r=q
  if pocket>3:   # only between the legs, judged against the backdrop seen right there
   hc=np.where((d[:h//9]>.12).sum(0)>4)[0];mc=int((hc[0]+hc[-1])/2);loc=np.median(a[:,mc-3:mc+4],1)[:,None];sm=a.copy()
   for sx in (1,2):sm=(sm+np.roll(sm,sx,0)+np.roll(sm,-sx,0)+np.roll(sm,sx,1)+np.roll(sm,-sx,1))/5
   near=(np.abs(sm-loc).max(2)<.028)&(np.arange(h)[:,None]>h*(.585 if pocket==5 else .56))&(np.arange(h)[:,None]<h*.955);r=near&(np.abs(np.arange(w)[None]-mc)<4);r&=np.abs(np.arange(w)[None]-mc)<w*.2;near&=np.abs(np.arange(w)[None]-mc)<w*.2;n0=-1
   while r.sum()!=n0:
    n0=r.sum()
    for _ in range(12):
     q=r.copy();q[1:]|=r[:-1];q[:-1]|=r[1:];q[:,1:]|=r[:,:-1];q[:,:-1]|=r[:,1:];r=q&near
   for op in (0,0,0,0,1,1,1,1):
    q=r.copy()
    if op:q[1:]|=r[:-1];q[:-1]|=r[1:];q[:,1:]|=r[:,:-1];q[:,:-1]|=r[:,1:]
    else:q[1:]&=r[:-1];q[:-1]&=r[1:];q[:,1:]&=r[:,:-1];q[:,:-1]&=r[:,1:]
    r=q
   gap_=r
   if pocket==6:   # grey sweatpants on grey: inseam measured by hand (row, half width) in 400ths of the height
    tp=np.where((d>.12).sum(1)>8)[0];un=(tp[-1]-tp[0])/400;ro=(np.arange(h)-tp[0])/un;hw=np.interp(ro,[212,240,278,320,355,374,390],[0,4.5,13.5,21,26,25,23])*un;gap_=(np.abs(np.arange(w)[None]-mc)<hw[:,None])&(ro[:,None]<392)
  if pocket<4:sea=sea|r
  n0=-1
  while sea.sum()!=n0:
   n0=sea.sum()
   for _ in range(12):
    q=sea.copy();q[1:]|=sea[:-1];q[:-1]|=sea[1:];q[:,1:]|=sea[:,:-1];q[:,:-1]|=sea[:,1:];sea=q&free
 m=~sea
 if pocket>3:m&=~gap_
 # contact shadows are grey: keep only what differs in hue or a lot
 sat=np.max(a,2)-np.min(a,2);m&=~((np.arange(h)[:,None]>h*(.84 if pocket==3 else .93))&(sat<(.07 if pocket==3 else .05))&(d<(.3 if pocket==3 else .2))&(a.mean(2)<bg.mean(2))&(a.mean(2)>bg.mean(2)*.42))
 # give back anything that leaves a hole inside a shoe
 free=~m;sea=np.zeros((h,w),bool);sea[0]=free[0];sea[:,0]=free[:,0];sea[:,-1]=free[:,-1];n0=-1
 while sea.sum()!=n0:
  n0=sea.sum()
  for _ in range(12):
   q=sea.copy();q[1:]|=sea[:-1];q[:-1]|=sea[1:];q[:,1:]|=sea[:,:-1];q[:,:-1]|=sea[:,1:];sea=q&free
 lowr=np.arange(h)[:,None]>h*.88;m|=free&~sea&lowr
 if pocket>3:   # pale shoes: close the nibbled soles
  z=m[h*9//10:].copy()
  for _ in range(9):q=z.copy();q[1:]|=z[:-1];q[:-1]|=z[1:];q[:,1:]|=z[:,:-1];q[:,:-1]|=z[:,1:];z=q
  for _ in range(9):q=z.copy();q[1:]&=z[:-1];q[:-1]&=z[1:];q[:,1:]&=z[:,:-1];q[:,:-1]&=z[:,1:];z=q
  m[h*9//10:]|=z;lg=np.where(m[int(h*.89)])[0];m[h*9//10:,:max(0,lg[0]-3)]=False;m[h*9//10:,lg[-1]+4:]=False
 out=a.copy()
 for y in range(h):
  g=np.where(m[y])[0]
  if len(g)<3:continue
  g=g[trim:-trim] if len(g)>trim*4 else g;q=np.arange(w);j=np.clip(np.searchsorted(g,q),1,len(g)-1);n=np.where(np.abs(g[j-1]-q)<=np.abs(g[j]-q),g[j-1],g[j]);gap=np.abs(n-q)
  k=gap>0;out[y,k]=a[y,n[k]]
 if trim>1:
  n=m.sum(1)
  for y in range(h//3,-1,-1):
   if n[y]<w*.14:out[y]=out[y+1]
 return m,out
def runs(row,least=3):
 d=np.diff(np.concatenate(([0],row.astype(int),[0])));s=np.where(d>0)[0];e=np.where(d<0)[0]
 return [(p,q) for p,q in zip(s,e) if q-p>=least]

def blur(a,sg):
 n=int(sg*3)+1;k=np.exp(-.5*(np.arange(-n,n+1)/sg)**2);k/=k.sum()
 for ax in (0,1):a=np.apply_along_axis(lambda v:np.convolve(np.pad(v,n,mode='edge'),k,'valid'),ax,a)
 return a
def edt(m):
 """distance from every cell to the nearest cell outside m"""
 h,w=m.shape;g=np.full((h,w),9999.,'f');d=np.where(m,9999.,0.).astype('f')
 for x in range(1,w):d[:,x]=np.minimum(d[:,x],d[:,x-1]+1)
 for x in range(w-2,-1,-1):d[:,x]=np.minimum(d[:,x],d[:,x+1]+1)
 d2=d*d;Y=np.arange(h,dtype='f')
 for y in range(h):lo,hi=max(0,y-90),min(h,y+91);g[y]=(d2[lo:hi]+((Y[lo:hi]-y)**2)[:,None]).min(0)
 return np.sqrt(g)
def nets(F,o,st):
 """surface nets: one smooth closed quad mesh round F>0"""
 S=F>0;c=[S[a:S.shape[0]-1+a,b_:S.shape[1]-1+b_,d:S.shape[2]-1+d] for a in (0,1) for b_ in (0,1) for d in (0,1)];n=sum(q.astype(np.int8) for q in c);J=np.argwhere((n>0)&(n<8));ix=np.full(n.shape,-1,np.int32);ix[tuple(J.T)]=np.arange(len(J));P=np.zeros((len(J),3));N=np.zeros(len(J))
 cor=[(a,b_,d) for a in (0,1) for b_ in (0,1) for d in (0,1)];val=[F[J[:,0]+a,J[:,1]+b_,J[:,2]+d] for a,b_,d in cor]
 for i in range(8):
  for j in range(i+1,8):
   if sum(abs(p-q) for p,q in zip(cor[i],cor[j]))!=1:continue
   u,v=val[i],val[j];k=(u>0)!=(v>0);t=np.where(k,u/np.where(k,u-v,1),0)[:,None];P+=k[:,None]*(np.array(cor[i])*(1-t)+np.array(cor[j])*t);N+=k
 P=(J+P/N[:,None])*st+o;Q=[]
 for ax in range(3):
  sl=[slice(None)]*3;sh=[slice(None)]*3;sl[ax]=slice(0,-1);sh[ax]=slice(1,None);A,B=S[tuple(sl)],S[tuple(sh)];E=np.argwhere(A!=B);u,v=[a for a in range(3) if a!=ax];E=E[(E[:,u]>0)&(E[:,v]>0)&(E[:,u]<S.shape[u]-1)&(E[:,v]<S.shape[v]-1)];f=A[tuple(E.T)]
  def cell(du,dv):e=E.copy();e[:,u]-=du;e[:,v]-=dv;return ix[tuple(e.T)]
  q=np.stack([cell(1,1),cell(0,1),cell(0,0),cell(1,0)],1);flip=f if ax!=1 else ~f;q[~flip]=q[~flip][:,::-1];Q.append(q)
 return P,np.concatenate(Q)
def build(id):
 c=C[id];b.ops.wm.read_factory_settings(use_empty=True);scale=c['h']/400;sy=c['sy'];dc,db_,dh=c.get('dep',(.60,.60,.64));belly=c.get('belly',0)
 sheet=photo(id);H,Wd=sheet.shape[:2];half=Wd//2;views=[]
 for a in (sheet[:,:half],sheet[:,half:]):
  m,o=cut(a,pocket=c.get('pocket',0));rows=np.where(m.sum(1)>8)[0];top,bot=rows[0],rows[-1];cols=np.where(m[top:top+(bot-top)//9].any(0))[0];views.append((m,o,top,(bot-top)/400.,(cols[0]+cols[-1])/2))
 (mf,F0,tf,uf,cx),(mb,B0,tb,ub,bx)=views
 if 'dbg' in sys.argv:im=b.data.images.new('m',half,H);im.pixels.foreach_set(np.dstack([mf[::-1]]*4).astype('f').ravel());im.filepath_raw=str(Path.cwd()/('mask_'+id+'.png'));im.file_format='PNG';im.save()
 front=lambda x,y:bilinear(F0,cx+x*uf,tf+y*uf)
 rear=lambda x,y:bilinear(B0,bx-x*ub,tb+y*ub)
 # --- outline on a grid, floor pushed away so shoes keep a flat sole
 st=.8;XM=136;gx=np.arange(-XM,XM+st,st);gy=np.arange(-8,440,st);GX,GY=np.meshgrid(gx,gy);yc=np.minimum(GY,396)
 raw=bilinear(blur(mf.astype('f'),uf*.45)[...,None],cx+GX*uf,tf+yc*uf)[...,0];raw[(np.abs(cx+GX*uf-half/2)>half/2-2)|(GY<0)]=0;msk=raw>.5
 D=np.where(msk,edt(msk)-.5,.5-edt(~msk))*st;D=np.where(np.abs(D)<st*1.5,(raw-.5)*2*st+D*.0,D);D=blur(D,.9)
 # local limb thickness: biggest disc inside the outline that covers each spot
 I=np.maximum(D,0);ridge=(I>1.2)&(I>=np.maximum(np.maximum(np.roll(I,1,0),np.roll(I,-1,0)),np.maximum(np.roll(I,1,1),np.roll(I,-1,1)))-.12);R=I.copy();J=np.argwhere(ridge);J=J[np.argsort(I[tuple(J.T)])]
 for j,i in J:
  r=I[j,i];n=int(r/st)+1;y0,y1,x0,x1=max(0,j-n),min(len(gy),j+n+1),max(0,i-n),min(len(gx),i+n+1);dd=((np.arange(y0,y1)-j)**2)[:,None]+((np.arange(x0,x1)-i)**2)[None];w=R[y0:y1,x0:x1];np.maximum(w,np.where(dd*st*st<r*r,r,0),out=w)
 mk=msk.astype('f');R=np.where(msk,blur(R*mk,3.2/st)/np.maximum(blur(mk,3.2/st),.05),.1);R=np.maximum(R,I*1.001+.05)
 # --- where the joints are
 full=np.full(400,np.nan);inner=np.full(400,np.nan);outer=np.full(400,np.nan);legc=np.full(400,np.nan);aw=np.full(400,np.nan);tor=np.full(400,np.nan)
 for y in range(400):
  r=[((p)*st-XM,(q)*st-XM) for p,q in runs(msk[int((y+8)/st)],2)]
  if not r:continue
  full[y]=(r[-1][1]-r[0][0])/2;mid=[q for q in r if q[0]<4 and q[1]>-4]
  if mid and mid[0][1]>6:tor[y]=(mid[0][1]-mid[0][0])/2
  if mid and len(r)>=3 and r[0][1]<mid[0][0] and r[-1][0]>mid[0][1] and sy+20<y<250:inner[y]=((r[-1][0]-mid[0][1])/2+mid[0][1]+(mid[0][0]-r[0][1])/2-mid[0][0])/2;outer[y]=(r[-1][0]+r[-1][1]-r[0][0]-r[0][1])/4;aw[y]=(r[-1][1]-r[-1][0])/2
  elif not mid and len(r)>=4 and 180<y<250:inner[y]=(r[-1][0]+r[-2][1])/2;outer[y]=(r[-1][0]+r[-1][1]-r[0][0]-r[0][1])/4
  L=[q for q in r if abs(q[0]+q[1])/2<=48]
  if y>190 and len(L)==2 and L[0][1]<=3 and L[1][0]>=-3:legc[y]=(L[1][0]+L[1][1]-L[0][0]-L[0][1])/4
 ok=lambda v:np.where(~np.isnan(v))[0];ys=np.arange(400.);gap=ok(inner);pit=int(gap[0]);tip=int(gap[-1]);fork=int(ok(legc)[0]);inn=np.interp(ys,gap,inner[gap]);oc=smooth(np.interp(ys,ok(outer),outer[ok(outer)]),4);lc=smooth(np.interp(ys,ok(legc),legc[ok(legc)]),4)
 jx=float(np.nanmean(full[sy+17:sy+24]))-9.5;joint=(jx,sy+20);tip0=tip;wrist=tip-36;elbow=(joint[1]+wrist)/2-1
 print('MEASURE',id,'pit',pit,'tip',tip,'fork',fork,'joint',[round(q,1) for q in joint],'chest R',round(float(R[int((110+8)/st),len(gx)//2]),1))
 hs=photo(id+'_head');P=hs.shape[1]//3;pan=[cut(hs[:,i*P:(i+1)*P],trim=5) for i in range(3)];K=480/P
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
 best=(-1,);hy,hx=np.mgrid[3:44:.6,-15:15.1:.6];tgt=front(hx,hy).mean(2);tgt=tgt-tgt.mean()
 for s in np.linspace(.105,.20,39)*K:
  for dy in np.arange(-5,5.1,.5):
   for dx in (-1.5,-.75,0,.75,1.5):
    q=bilinear(hs[:,:P],fc+(hx+dx)/s,T0+(hy-dy)/s).mean(2);q=q-q.mean();er=(q*tgt).sum()/math.sqrt((q*q).sum()*(tgt*tgt).sum())
    if er>best[0]:best=(er,s,dy)
 s=best[1];off=best[2]/s;T0-=off;T1-=off;T2-=off;chin=(c['chin']/K-T0)*s;eye=(c['eye']/K-T0)*s;mouth=(c['mouth']/K-T0)*s;print('HEAD',id,'scale',round(s,3),'chin',round(chin,1),'err',round(best[0],2))
 ex,ey=c['ear'][0]/K,(c['ear'][1]/K-T0)*s
 zat=lambda px:(ex-px)*s-3
 end=sy+13;n=60;yy=np.linspace(0,end,int(end*2)+1);row=lambda T:T+yy/s
 at=lambda v,T:np.interp(row(T),ok2(v),v[ok2(v)])
 rx=at(fh-fl,T0)/2*s;zf=zat(at(pl,T1));zb=zat(at(ph,T1))
 if 'back' in c:zb=np.maximum(zb,np.where(yy>chin*.3,zat(c['back']/K),-99))
 rx0=rx.copy()
 if 'face' in c:rx=np.minimum(rx,np.interp(yy,[0,eye*.6,eye,chin,chin+6],[99,c['face']*s/K*1.02,c['face']*s/K,c['face']*s/K*.86,c['face']*s/K*.62]))
 if 'zzz' in c:zb=np.maximum(zb,np.interp(yy,[0,eye*.4,chin,chin+8],[-99,zb[int(eye)],zat(330/K),zat(300/K)]))
 hair=smooth(rx0,3) if 'face' in c else None
 rx=smooth(opening(rx,12) if not c.get('scarf') and not c.get('noear') else rx,4);zf[:6]=zf[6];zb=smooth(zb,3)
 # a round crown, whatever stray hairs do
 dome=np.ones(len(yy)) if c.get('hat') else np.sqrt(np.clip(1-np.clip(1-yy/(eye*.72),0,1)**2.3,0,1));k=int(eye*.72*2);mid=(zf[k]+zb[k])/2;rx[:k]=rx[:k] if c.get('hat') else np.maximum(rx[:k]*.3+.7*rx[k]*dome[:k],rx[k]*dome[:k]*.96);zf[:k]=zf[:k] if c.get('hat') else mid+(zf[k]-mid)*dome[:k]*.97;zb[:k]=zb[:k] if c.get('hat') else mid+(zb[k]-mid)*dome[:k]*.98
 if hair is not None and not c.get('hat'):hair[:k]=np.minimum(hair[:k],hair[k]*dome[:k]*1.02)
 # neck: narrowest place below the chin, then straight down inside the collar
 nk=np.argmin(np.where((yy>chin-2)&(yy<max(sy+4,chin+7)),rx,99));neck=rx[nk]
 lim=1.0 if not c.get('scarf') else 1.32
 under=yy>yy[nk];rx[under]=np.minimum(rx[under],neck*lim+(0 if lim==1 else 2));k2=int(np.argmin(np.abs(yy-min(chin+7,end-3))));under=yy>yy[k2]
 zf[under]=np.minimum(zf[under],zf[k2]+(3 if lim>1 else 1));zb[under]=np.maximum(zb[under],zb[k2]-(4 if lim>1 else 1))
 tt=np.clip((yy-yy[k2])/max(1,end-yy[k2]),0,1);rx=rx*(1-.45*tt);zf=zf*(1-tt)+np.minimum(zf,neck*.25-3)*tt   # the throat sinks into the chest
 # the profile without the nose: straight from brow to upper lip
 a0,a1=eye-3.2,mouth-2.4;nose=(yy>a0)&(yy<a1);flat=zf.copy();flat[nose]=np.minimum(zf[nose],np.interp(yy[nose],[a0,a1],[np.interp(a0,yy,zf),np.interp(a1,yy,zf)]))

 # --- the solid
 zs=np.arange(-74,76,st);Yk=gy;top_k=lambda pts,v:np.interp(Yk,pts,v)[:,None]
 wide=np.clip((R-13)/12,0,1);dep=np.interp(GY,[sy,sy+14,sy+42,150,190,225,260],[.8,.62,dc,db_,dh,dh,dh]);kk=1.04*(1-wide)+dep*wide
 low=GY<chin+1.5;u=np.clip(1-I/R,0,1);h=np.where(D>0,kk*np.sqrt(np.maximum(0,I*(2*R-I))),D);h=np.where(low&(D>0),h*.45,h) if c.get('long') else np.where(low,np.minimum(h*.45,(GY-chin+4)*.8),h)
 tk=np.clip((sy+15-GY)/15,0,1)*(GY>=chin-3)   # the neck is a neck, however wide the hair beside it
 if ('face' in c and not c.get('brim')) or c.get('scarf'):h=np.where((D>0)&(tk>0),h*(1-tk)+tk*np.minimum(h,np.maximum(neck*.98*np.sqrt(np.maximum(0,1-(GX/(neck+.9))**2)),4.5)),h)
 wf=np.exp(-((GY-fork+4)/27.)**4)*np.clip(D/5,0,1);im_=(D>1.5).astype('f');h=h*(1-wf)+blur(h*im_,11)/np.maximum(blur(im_,11),.05)*wf*np.sqrt(np.clip(1-u**2.2,0,1))**.5
 if c.get('skirt'):
  sk_=c['skirt'];wd_=np.interp(GY,ok(tor),smooth(tor[ok(tor)],3));hs_=dh*1.02*wd_*np.sqrt(np.maximum(0,1-np.minimum(1,np.abs(GX)/wd_)**2.4));wk=np.clip((GY-sk_+58)/26,0,1)*(GY<sk_-1);h=np.where((D>0)&(np.abs(GX)<wd_),h*(1-wk)+hs_*wk,h)
 foot=np.clip((GY-362)/12,0,1);hz=np.interp(GY,[362,374,382,389,394,400],[11,13.5,19.5,24.5,27.5,28.5]);u=np.clip(1-I/R,0,1);hs2=hz*np.sqrt(np.maximum(0,1-u**2.4));h=np.where(D>0,h*(1-foot)+hs2*foot,h)
 zc=np.interp(GY,[0,sy,sy+20,186,280,330,362,374,382,389,394],[-6,-3,-1,0,1.5,-1.5,0,1,6,10,11.5])+belly*np.exp(-((GY-158)/34)**2)*wide*.6
 g_=lambda c0,w:np.exp(-((GY-c0)/w)**2)*wide
 kf=1+(c.get('bust',1.03)-1)*2.2*g_(sy+48,17)*np.clip(1.25-np.abs(np.abs(GX)-15)/15,0,1)+belly*.03*g_(160,26);kb=1+.20*g_(208,18)+.05*g_(sy+34,20)-.13*g_(158,20)
 if c.get('pack'):kb=kb+.55*g_(118,30)*np.clip((22-np.abs(GX))/6,0,1)
 dz=zs[None,None]-zc[...,None];Fd=(np.where(dz>0,(h*np.where(D>0,kf,1))[...,None],(h*np.where(D>0,kb,1))[...,None])-np.abs(dz)).astype('f')
 # head: a flattened oval in every row, front and back measured apart
 I1=lambda v,y=gy:np.interp(y,yy,v);inh=(gy>=0)&(gy<=end);A=np.maximum(I1(rx),.5)[:,None,None];zf_,zb_=I1(flat),I1(zb);z0=np.interp(gy,[0,eye,chin,end],[-6,-6,-5,-3]);z0=np.clip(z0,zb_+1,zf_-1)[:,None,None];X=np.abs(gx)[None,:,None];Zq=zs[None,None];d1=np.where(Zq>z0,zf_[:,None,None]-z0,z0-zb_[:,None,None]);pw=2.25
 rho=((X/A)**pw+(np.abs(Zq-z0)/np.maximum(d1,.5))**pw)**(1/pw);Fh=(1-rho)*np.minimum(A,np.maximum(d1,.5));Fh=np.minimum(Fh,np.minimum(gy,end-gy)[:,None,None]*1.4)
 if hair is not None: # hair stands wider than the face but only from the ears back
  Ah=np.maximum(I1(hair),.5)[:,None,None];tq=np.clip((gy-eye*.2)/(eye*.65),0,1);front_=((zf_-1.2)*(1-tq)+np.interp(gy,[eye*.85,eye*1.25,chin],[5,1.5,-1])*tq)[:,None,None];m0=(front_+zb_[:,None,None])/2;d2=np.maximum((front_-zb_[:,None,None])/2,.6);r2=((X/Ah)**2.3+(np.abs(Zq-m0)/d2)**2.3)**(1/2.3);Fa=(1-r2)*np.minimum(Ah,d2);lim_=(sy+10 if c.get('long') else min(end,chin+14));Fa=np.minimum(Fa,np.minimum((gy-.5)*1.2,(lim_-gy)*.34)[:,None,None])
  if not c.get('brim'):Fh=np.maximum(Fh,Fa)
 def ell(x,y,z,a,b_,d):return ((1-np.sqrt(((gx[None,:,None]-x)/a)**2+((gy[:,None,None]-y)/b_)**2+((Zq-z)/d)**2))*min(a,b_,d)).astype('f')
 if not c.get('noear'):
  re_=float(np.interp(ey,yy,rx))
  for sd in (-1,1):Fh=np.maximum(Fh,ell(sd*(re_*.93+1.1),ey,-3,1.9,5.7,3.5))
 if 'bun' in c:q=[v/K for v in c['bun']];Fh=np.maximum(Fh,ell(0,(q[1]-T1)*s,zat(q[0]),q[2]*s,q[2]*s,q[2]*s))
 if c.get('brim'): # straw brim, tipped back
  yb=lambda z:((np.interp(z,[-34,0,32],[250,178,122]))/K-T0)*s;Fh=np.maximum(Fh,np.minimum(1.15-np.abs(gy[:,None,None]-yb(Zq)-(X/33)**2*1.5),(1-np.sqrt((X/(213/K*s))**2+((Zq+1)/33)**2))*30))
 k=1.6;hh=np.clip(.5+.5*(Fh-Fd)/k,0,1);Fd=(Fd*(1-hh)+Fh*hh+k*hh*(1-hh)).astype('f');Fd=np.minimum(Fd,(400-gy)[:,None,None]).astype('f')
 P,Q=nets(Fd,np.array([gy[0],gx[0],zs[0]]),st);P=P[:,[1,0,2]] # -> x,y,z
 # drop specks, relax the steps
 lab=np.arange(len(P));
 for _ in range(200):
  m_=np.minimum.reduce([lab[Q[:,i]] for i in range(4)]);n_=lab.copy();[np.minimum.at(n_,Q[:,i],m_) for i in range(4)];n_=n_[n_]
  if (n_==lab).all():break
  lab=n_
 big=np.bincount(lab,minlength=len(P)).argmax();keep=lab==big;re2=np.cumsum(keep)-1;Q=re2[Q[keep[Q[:,0]]]];P=P[keep]
 e1=np.concatenate([Q[:,i] for i in range(4)]+[Q[:,(i+1)%4] for i in range(4)]);e2=np.concatenate([Q[:,(i+1)%4] for i in range(4)]+[Q[:,i] for i in range(4)]);cnt=np.bincount(e1,minlength=len(P))[:,None]
 hand=(np.abs(P[:,0])>np.interp(P[:,1],ys,inn))&(P[:,1]>wrist-4)&(P[:,1]<tip+8);sm=np.where(hand|(P[:,1]>398.5),.35,1.)[:,None]
 for it in range(6):
  f_=.6 if it%2==0 else -.61;S=np.stack([np.bincount(e1,P[e2,i],len(P)) for i in range(3)],1)/np.maximum(cnt,1);P=P+(S-P)*f_*sm
 for it in range(2):S=np.stack([np.bincount(e1,P[e2,i],len(P)) for i in range(3)],1)/np.maximum(cnt,1);P=P+(S-P)*.5*sm
 # --- the face
 x,y,z=P.T;fa=(z>z0.min()+4)&(y<chin+4);E=lambda v,c0,w:np.exp(-((v-c0)/w)**2);fw=float(np.interp(eye+3,yy,rx));eo=fw*.43
 ns=np.interp(y,yy,zf-flat);wn=np.interp(y,[eye-3,eye+1,mouth-7,mouth-3],[1.7,1.5,3.0,2.6]);dzf=ns*np.exp(-(np.abs(x)/wn)**2.4)
 ax_=np.abs(x);dzf+=-1.5*E(ax_,eo,3.6)*E(y,eye-.4,2.5)+.75*E(ax_,eo,1.9)*E(y,eye,1.2)+.55*E(ax_,eo*.95,4.6)*E(y,eye-4.4,1.6)   # sockets, eyeballs, brows
 nb=mouth-5.2;dzf+=.9*E(ax_,2.5,1.1)*E(y,nb,1.4)+.7*E(ax_,fw*.62,4)*E(y,nb-2,3.4)-.45*E(ax_,fw*.5,3)*E(y,mouth,4)   # nostrils, cheekbones, hollow
 dzf+=.75*E(ax_,0,4.6)*(E(y,mouth-1.3,1.0)+1.05*E(y,mouth+1.5,1.1))-.65*E(ax_,0,4.8)*E(y,mouth+.1,.5)-.45*E(ax_,0,4)*E(y,mouth+4,1.2)
 P[:,2]+=np.where(fa,dzf*np.clip((z-z0.min()-4)/6,0,1),0)
 # --- into blender, thin out everywhere but the face and hands
 vv=np.stack([P[:,0]*scale,-P[:,2]*scale,(400-P[:,1])*scale],1);me=b.data.meshes.new(id);me.from_pydata(vv.tolist(),[],Q.tolist());me.update();obj=b.data.objects.new(id,me);scene=b.context.scene;scene.collection.objects.link(obj)
 vg=obj.vertex_groups.new(name='keep');imp=np.where((P[:,1]<chin+2)&(P[:,2]>-3)&(np.abs(P[:,0])<fw+2),.7,np.where(hand,.6,np.where(P[:,1]<sy,.5,np.where(P[:,1]>370,.45,.4))));lv=np.round(imp*20).astype(int)
 for l in np.unique(lv):vg.add(np.where(lv==l)[0].tolist(),float(l/20),'REPLACE')
 dm=obj.modifiers.new('d','DECIMATE');dm.ratio=min(1,c.get('tris',15000)/(2*len(Q)));dm.vertex_group='keep';dm.invert_vertex_group=True;dm.vertex_group_factor=1.;dm.use_collapse_triangulate=True
 m2=b.data.meshes.new_from_object(obj.evaluated_get(b.context.evaluated_depsgraph_get()));obj.modifiers.clear();obj.vertex_groups.clear();obj.data=m2;me=m2
 nv=len(me.vertices);co=np.empty(nv*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);V=np.stack([co[:,0]/scale,400-co[:,2]/scale,-co[:,1]/scale],1);print('TRIS',id,2*len(Q),'->',len(me.polygons));me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.update()
 # smart unwrap for the body, a wrap-around strip for the head
 nl=len(me.loops);li=np.empty(nl,np.int32);me.loops.foreach_get('vertex_index',li);T=li.reshape(-1,3);cen=V[T].mean(1);isH=cen[:,1]<chin+2.5;AT=2048;HB=700
 b.context.view_layer.objects.active=obj;obj.select_set(True);me.uv_layers.new(name='UVMap');sel=np.zeros(len(T),bool);sel[~isH]=True;b.context.scene.tool_settings.mesh_select_mode=(False,False,True)
 b.ops.object.mode_set(mode='EDIT');b.ops.mesh.select_all(action='DESELECT');b.ops.object.mode_set(mode='OBJECT');me=obj.data;me.vertices.foreach_set('select',np.zeros(nv,bool));me.edges.foreach_set('select',np.zeros(len(me.edges),bool));me.polygons.foreach_set('select',sel)
 b.ops.object.mode_set(mode='EDIT');b.ops.uv.smart_project(angle_limit=math.radians(70),island_margin=.004,correct_aspect=False,scale_to_bounds=False);b.ops.object.mode_set(mode='OBJECT');me=obj.data
 uv=np.empty(nl*2);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,3,2);UV=np.empty_like(uv);w_=uv[~isH];lo,hi=w_.reshape(-1,2).min(0),w_.reshape(-1,2).max(0);UV[~isH]=(w_-lo)/(hi-lo)*[AT-12,AT-HB-14]+[6,HB+8]
 hv=V[T[isH]];zc_h=np.interp(hv[...,1],gy,z0[:,0,0]);an=np.arctan2(hv[...,0],hv[...,2]-zc_h);ca=np.arctan2(np.sin(an).mean(1),np.cos(an).mean(1))[:,None];an=ca+np.angle(np.exp(1j*(an-ca)));pole=np.hypot(hv[...,0],hv[...,2]-zc_h)<.4;an=np.where(pole,ca,an)
 # the front of the face gets most of the strip
 sp=lambda a:np.sign(a)*np.interp(np.abs(a),[0,1.2,np.pi,4.2],[0,.30,.485,.56]);UV[isH]=np.stack([(sp(an)+.5)*(AT-160)+80,np.clip(hv[...,1],0,chin+6)/(chin+6)*(HB-16)+8],-1)
 # --- paint: work out which spot on the body every texel is, then ask the photos
 vn=np.empty(nv*3);me.vertices.foreach_get('normal',vn);vn=vn.reshape(-1,3);VN=np.stack([vn[:,0],-vn[:,2],-vn[:,1]],1);POS=np.zeros((AT,AT,3),'f');NOR=np.zeros((AT,AT,3),'f');cov=np.zeros((AT,AT),bool)
 for t in range(len(T)):
  a_,b_,c_=UV[t];x0,x1=int(min(a_[0],b_[0],c_[0]))-1,int(max(a_[0],b_[0],c_[0]))+2;y0,y1=int(min(a_[1],b_[1],c_[1]))-1,int(max(a_[1],b_[1],c_[1]))+2;x0=max(x0,0);y0=max(y0,0);x1=min(x1,AT);y1=min(y1,AT);det=(b_[0]-a_[0])*(c_[1]-a_[1])-(c_[0]-a_[0])*(b_[1]-a_[1])
  if abs(det)<1e-6 or x1<=x0 or y1<=y0:continue
  px=np.arange(x0,x1)[None]+.5-a_[0];py=np.arange(y0,y1)[:,None]+.5-a_[1];w1=(px*(c_[1]-a_[1])-(c_[0]-a_[0])*py)/det;w2=((b_[0]-a_[0])*py-px*(b_[1]-a_[1]))/det;w0=1-w1-w2;tol=-1.2/max(1,math.sqrt(abs(det)));k_=(w0>tol)&(w1>tol)&(w2>tol)
  if not k_.any():continue
  W3=np.stack([w0,w1,w2],-1)[k_];i3=T[t];sub=(slice(y0,y1),slice(x0,x1));POS[sub][k_]=W3@V[i3];NOR[sub][k_]=W3@VN[i3];cov[sub]|=k_
 PW=480/K
 def face(p,a):
  x,y,z=p[...,0],p[...,1],p[...,2];ry=np.where(y<9,1.8+y*.8,y)/s;px0=np.clip(np.abs(np.cos(a)),0,1)
  f=bilinear(hp[0],fc+x/s*.985,T0+ry);g=bilinear(hp[2],bc-x/s*.985,T2+ry);sd=bilinear(hp[1],np.clip(ex-(z+3)/s,0,PW-2),T1+ry)
  if 'bun' in c:   # paint skull hair where the bun hides it
   u=(c['bun'][0]/K,c['bun'][1]/K,c['bun'][2]/K);px=ex-(z+3)/s;py=T1+ry;ins=(px>u[0]-u[2]*1.5)&(np.abs(py-u[1])<u[2]*1.3);sd=np.where(ins[...,None],bilinear(hp[1],np.minimum(px,u[0]-u[2]*1.7),np.minimum(py,u[1])),sd);g=np.where((np.hypot(x/s,ry+T2-u[1])<u[2]*1.35)[...,None],bilinear(hp[2],bc-x/s*.8,np.full_like(ry,u[1]-u[2]*1.7)),g)
  col=mix(sd,mix(g,f,.5+np.cos(a)*5),(np.abs(np.cos(a))-.52)/.3)
  if not c.get('scarf'):   # throat: skin from below the chin, not beard or collar
   q=bilinear(hp[0],fc+x/s*.55,np.full_like(ry,T0+(chin+ (3.2 if id!='ped8' else 8))/s));lq=(q@np.array([.3,.6,.1])).mean();ck=bilinear(hp[0],np.array([fc-6/s,fc+6/s]),np.array([T0+(eye+7)/s]*2)).mean(0)@np.array([.3,.6,.1]);q=q*np.clip(.72*ck/max(lq,.02),1,2.6);col=mix(col,q,np.clip((y-chin-1.5)/3,0,1)*np.clip(np.cos(a)*2+1.2,0,1))
   col=col*(1-.16*np.exp(-((y-chin-3)/3.5)**2)*np.clip(np.cos(a)+.4,0,1))[...,None]
  return col

 atlas=np.full((AT,AT,3),.3,'f');jj=np.argwhere(cov);p=POS[cov].astype(float);n=NOR[cov].astype(float);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6);x,y,z=p.T
 gi=(np.clip((x+XM)/st,0,len(gx)-2),np.clip((y+8)/st,0,len(gy)-2));smp=lambda a:bilinear(a[...,None],*gi)[...,0];Gy,Gx=np.gradient(blur(D,1.5));Dq,Rq=np.maximum(smp(D),0),smp(R);u=np.clip(1-Dq/Rq,0,1);u2=(.6*u+.4*np.arcsin(u)*2/np.pi)*.92;sh=Rq*(u-u2)*np.clip((u-.3)/.35,0,1)+1.5*np.clip((u-.45)/.4,0,1);gxq,gyq=smp(Gx),smp(Gy);gl=np.maximum(np.hypot(gxq,gyq),.3);X2=x+gxq/gl*sh;Y2=y+gyq/gl*sh*(y<366)
 toe=(y>370)&(z>9);Y2=np.where(toe,np.clip(385+(y-382)*.75-(z-10)*.16,371,397),np.minimum(Y2,397));af=bilinear(mf.astype('f')[...,None],cx+X2*uf,tf+Y2*uf)[...,0];ab=bilinear(mb.astype('f')[...,None],bx-X2*ub,tb+Y2*ub)[...,0];wt=np.where(toe,1,np.clip(.5+n[:,2]*3.2,0,1));wt=np.where((ab<.6)&(af>.6),1,np.where((af<.6)&(ab>.6),0,wt));col=mix(rear(X2,Y2),front(X2,Y2),wt);col*=np.where((y>398.6)&(n[:,1]>.6),.25,1)[:,None]
 hd=y<chin+7;ph,nh=p[hd],n[hd];zq=np.interp(ph[:,1],gy,z0[:,0,0]);ang=np.arctan2(ph[:,0],ph[:,2]-zq);rq=np.interp(ph[:,1],yy,rx);dq=np.where(ph[:,2]>zq,np.interp(ph[:,1],yy,flat)-zq,zq-np.interp(ph[:,1],yy,zb));a2=np.arctan2(ph[:,0]/np.maximum(rq,.5),(ph[:,2]-zq)/np.maximum(dq,.5));pf=ph.copy()
 if hair is not None:side=np.abs(ph[:,0])>rq+.6;a2=np.where(side,np.arctan2(nh[:,0],nh[:,2]),a2);pf[side,2]=np.minimum(ph[side,2],-7);pf[side,0]=np.sign(ph[side,0])*(rq[side]+(np.abs(ph[side,0])-rq[side])*.74)
 ch=face(pf,a2)
 if hair is not None and not c.get('brim'): # sideways hair: take the profile, the face photo only shows its thin edge
  pass
 if c.get('brim'):
  bw=(np.hypot(ph[:,0]/27,(ph[:,2]+1)/27)>1)|(np.abs(nh[:,1])>.8);br=bw&(ph[:,1]>6)&(np.abs(ph[:,1]-yb(ph[:,2]))<4);ch[br]=bilinear(hp[0],fc+(np.mod(ph[br,0]*1.7,60)-30)/K*1.4,T0+(14+np.mod(ph[br,2]*1.9,26))/K)*np.where(nh[br,1]>0,.6,1.0)[:,None]
 t_=np.clip((ph[:,1]-chin-1.5)/4.5,0,1);t_=np.where((np.abs(ph[:,0])>fw)&(ph[:,1]>chin-6),np.maximum(t_,np.clip((ph[:,1]-chin+6)/6,0,1)),t_);col[hd]=mix(ch,col[hd],t_);atlas[cov]=col
 # bleed past the island edges
 fill_=cov.copy()
 for _ in range(7):
  acc=np.zeros_like(atlas);w=np.zeros((AT,AT,1),'f')
  for d_,ax in ((1,0),(-1,0),(1,1),(-1,1)):m_=np.roll(fill_,d_,ax);acc+=np.roll(atlas,d_,ax)*m_[...,None];w+=m_[...,None]
  new_=~fill_&(w[...,0]>0);atlas[new_]=(acc/np.maximum(w,1))[new_];fill_|=new_
 # skin by its colour, compared with this person's own cheeks
 chk=np.concatenate([bilinear(hp[0],np.array([fc-fw*.5/s,fc+fw*.5/s]),np.array([T0+(eye+7)/s]*2)),bilinear(hp[0],np.array([fc,fc+3]),np.array([T0+(eye-9)/s]*2))]).mean(0) if not c.get('hat') else bilinear(hp[0],np.array([fc-fw*.5/s,fc+fw*.5/s]),np.array([T0+(eye+7)/s]*2)).mean(0)
 chrom=lambda a:a/np.maximum(a.sum(-1,keepdims=True),.05);L=atlas@np.array([.3,.6,.1],'f');skin=np.clip(1.6-np.abs(chrom(atlas)-chrom(chk)).sum(-1)/.05,0,1)*np.clip(1.5-np.abs(L-chk@np.array([.3,.6,.1]))/.22,0,1);PY=POS[...,1];AXx=np.abs(POS[...,0]);skin*=((PY<sy+16)|(AXx>np.interp(PY,ys,inn)-2)|(PY>275))
 rough=.86-.36*skin
 hr=(PY<chin)&cov&(skin<.3)&(PY>0);rough[hr]=.55;eyeM=(np.hypot((AXx-eo)/2.3,(PY-eye)/1.15)<1)&(POS[...,2]>4)&cov;rough[eyeM]=.1
 import colorsys
 lp=lambda a,q:blur(a,q);b1,b2,b3=lp(L,1.1),lp(L,3.5),lp(L,12.);hgt=((L-b1)*.5+(b1-b2)*1.0+(b2-b3)*.7)*(1-.72*skin)*5;hgt=np.where(fill_,hgt,0);gxn=(np.roll(hgt,-1,1)-np.roll(hgt,1,1))*.5;gyn=(np.roll(hgt,-1,0)-np.roll(hgt,1,0))*.5;ed=~cov|~np.roll(cov,2,0)|~np.roll(cov,-2,0)|~np.roll(cov,2,1)|~np.roll(cov,-2,1);gxn[ed]=0;gyn[ed]=0;zz=1/np.sqrt(1+gxn**2+gyn**2)
 def image(nm,a,cs,size=None):
  im=b.data.images.new(nm,AT,AT,alpha=False);im.colorspace_settings.name=cs;im.pixels.foreach_set(np.dstack((np.clip(a[::-1],0,1),np.ones((AT,AT)))).astype('f').ravel());im.update()
  if size:im.scale(size,size)
  im.pack();return im
 im=image(id,atlas,'sRGB');ni=image(id+'_n',np.dstack((-gxn*zz*.5+.5,gyn*zz*.5+.5,rough)),'Non-Color',1024)
 ma=b.data.materials.new('cloth');ma.use_nodes=True;nt=ma.node_tree;bs=nt.nodes['Principled BSDF'];bs.inputs['Roughness'].default_value=.8;tx=nt.nodes.new('ShaderNodeTexImage');tx.image=im;nt.links.new(tx.outputs[0],bs.inputs[0]);tn=nt.nodes.new('ShaderNodeTexImage');tn.image=ni;nm=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tn.outputs[0],nm.inputs['Color']);nt.links.new(nm.outputs[0],bs.inputs['Normal']);me.materials.clear();me.materials.append(ma);me.polygons.foreach_set('material_index',np.zeros(len(me.polygons),np.int32))
 fin=UV.reshape(-1,2).copy();fin[:,0]/=AT;fin[:,1]=1-fin[:,1]/AT;me.uv_layers[0].data.foreach_set('uv',fin.ravel());me.update()
 # --- bones and how much each one pulls
 def xyz(x,y,z):return Vector((x*scale,-z*scale,(400-y)*scale))
 bones={}
 def bone(nm,p,x,y,z=0):bones[nm]=(p,xyz(x,y,z))
 axm=lambda y:float(np.interp(y,[joint[1],pit+8],[joint[0],oc[pit+8]])) if y<pit+8 else float(oc[int(min(y,tip-6))])
 bone('hips',None,0,196);bone('spine','hips',0,157);bone('chest','spine',0,sy+52);bone('neck','chest',0,sy+1,-3);bone('head','neck',0,chin*.8,-2);hipx=float(np.interp(fork+12,ys,lc))*.92
 for sd,suf in [(1,'_l'),(-1,'_r')]:
  bone('upperarm'+suf,'chest',sd*(joint[0]-1),joint[1]);bone('forearm'+suf,'upperarm'+suf,sd*axm(elbow),elbow);bone('hand'+suf,'forearm'+suf,sd*axm(wrist),wrist);bone('thigh'+suf,'hips',sd*hipx,191);bone('shin'+suf,'thigh'+suf,sd*lc[max(279,fork+4)],279,2);bone('foot'+suf,'shin'+suf,sd*lc[366],372)
 st_=lambda v,a,b_:np.clip((v-a)/(b_-a),0,1)**2*(3-2*np.clip((v-a)/(b_-a),0,1));x,y,z=V.T;Wt={k_:np.zeros(nv) for k_ in bones};bd=np.interp(y,[sy-2,sy+12,pit,pit+1],[joint[0]-1,joint[0]-3,inn[pit],inn[pit]]);bd=np.where(y>pit,np.interp(y,ys,inn),bd);sf=np.interp(y,[sy,pit-6,pit+6],[7,6,1.5]);arm=st_(np.abs(x),bd-sf,bd+sf)*(y<tip+6)*(y>sy-8);ch_=1-arm;L_=x>0
 A1=st_(y,elbow-9,elbow+9);A2=st_(y,wrist-5,wrist+5)
 for suf,m_ in (('_l',L_),('_r',~L_)):Wt['upperarm'+suf]+=arm*m_*(1-A1);Wt['forearm'+suf]+=arm*m_*A1*(1-A2);Wt['hand'+suf]+=arm*m_*A2
 hdw=1-st_(y,chin-1,chin+8);nkw=1-st_(y,sy-1,sy+15);hb_=st_(-z,6,11)*(y>chin-4)*(1-st_(y,sy-14,sy+10)) if c.get('long') else np.zeros(nv);w_h=ch_*np.maximum(hdw,hb_*.8);w_n=(ch_-w_h)*nkw;rest=ch_-w_h-w_n;sp1=st_(y,sy+34,sy+74);hp1=st_(y,142,178);sk=c.get('skirt');th=st_(y,180,214) if not sk else st_(y,186,sk+6)*.92
 Wt['head']+=w_h;Wt['neck']+=w_n;Wt['chest']+=rest*(1-sp1);Wt['spine']+=rest*sp1*(1-hp1);hip=rest*sp1*hp1;legs=np.where(y>(sk+4 if sk else 214),1.,th);Wt['hips']+=hip*(1-legs);wd=np.where(y<fork+4,(26. if sk else 7.),.5);lf=st_(x,-wd,wd);kn=st_(y,264,294)*(1 if not sk else st_(y,sk-6,sk+8));ft=st_(y,362,378)
 for suf,m_ in (('_l',lf),('_r',1-lf)):q=hip*legs*m_;Wt['thigh'+suf]+=q*(1-kn);Wt['shin'+suf]+=q*kn*(1-ft);Wt['foot'+suf]+=q*kn*ft
 tot=sum(Wt.values());W=[{k_:v[i]/tot[i] for k_,v in Wt.items() if v[i]/tot[i]>.02} for i in range(nv)]
 arm=b.data.armatures.new('rig');rig=b.data.objects.new('rig',arm);scene.collection.objects.link(rig);b.context.view_layer.objects.active=rig;b.ops.object.mode_set(mode='EDIT')
 for nm,(parent,p) in bones.items():
  q=arm.edit_bones.new(nm);q.head=p;q.tail=next((v for par,v in bones.values() if par==nm),p+Vector((0,0,.08)) if nm=='head' else p+Vector((0,-.06,-.05)))
  if parent:q.parent=arm.edit_bones[parent]
 b.ops.object.mode_set(mode='OBJECT');obj.parent=rig;obj.modifiers.new('rig','ARMATURE').object=rig
 for nm in bones:
  g=obj.vertex_groups.new(name=nm)
  for i,d in enumerate(W):
   if d.get(nm):g.add([i],d[nm],'REPLACE')
 # a light version for the far side of the street
 lo=obj.copy();lo.data=obj.data.copy();lo.name=id+'_lo';scene.collection.objects.link(lo);lo.modifiers.clear();dm=lo.modifiers.new('d','DECIMATE');dm.ratio=.2;dm.use_collapse_triangulate=True;lo.data=b.data.meshes.new_from_object(lo.evaluated_get(b.context.evaluated_depsgraph_get()),preserve_all_data_layers=True,depsgraph=b.context.evaluated_depsgraph_get());lo.modifiers.new('rig','ARMATURE').object=rig;lo.parent=rig
 path=G['O']/(id+'.glb');b.ops.export_scene.gltf(filepath=str(path),export_animations=False,export_image_format='JPEG',export_jpeg_quality=88,export_yup=True)
 raw=path.read_bytes();doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]]);print('RESULT',id,sum(doc['accessors'][p['indices']]['count']//3 for m in doc['meshes'] for p in m['primitives']),len(raw))
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for id in [a for a in args if a!='dbg'] or list(C):
 build(id)
 G['render']([id])
