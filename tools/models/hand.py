"""Blender -b -t 4 -P hand.py     (previews land in cwd)
The hand of the player: an adult right hand and forearm, 1 unit = 10 cm once in the game. Proportions follow photographs of hands and the bones in them.
The shape is a distance field (one tapered capsule per bone, the pads of the palm, tendons), skinned with surface nets; creases, veins and nails are painted on as colour and bump.
Own axes in centimetres: x across (thumb side +), y from the wrist to the fingertips, z out of the back of the hand."""
import bpy as b,numpy as np,math
from pathlib import Path
from mathutils import Vector
M=Path(__file__).parent;G={'__file__':str(M/'people2.py'),'__name__':'lib'};exec((M/'people2.py').read_text().split('def build(id)')[0],G);nets,blur=G['nets'],G['blur']
OUT=M.parents[1]/'public/models';V=lambda *a:np.array(a,float);U=lambda v:v/np.linalg.norm(v);rng=np.random.default_rng(4)
def st_(v,a,c):t=np.clip((v-a)/(c-a),0,1);return t*t*(3-2*t)
def smin(a,c,k):h=np.clip(.5+.5*(c-a)/k,0,1);return c+(a-c)*h-k*h*(1-h)
# finger: knuckle, bone lengths, splay (degrees), bends, radii at the four joints
F=dict(idx=(V(2.95,9.3,.15),(4.7,2.7,2.35),5,(24,30,18),(1.0,.93,.80,.62)),mid=(V(.95,9.75,.35),(5.2,3.1,2.45),1,(24,31,19),(1.02,.95,.82,.64)),rin=(V(-1.1,9.3,.25),(4.8,2.9,2.4),-4,(25,32,19),(.98,.89,.77,.61)),pin=(V(-2.95,8.35,-.1),(3.7,2.1,2.05),-11,(26,32,19),(.88,.78,.67,.53)))
J={}
for n,(o,L,sp,bd,r) in F.items():
 p=[o];a=0
 for l,q in zip(L,bd):a+=math.radians(q);s=math.radians(sp);p.append(p[-1]+l*V(math.sin(s)*math.cos(a),math.cos(s)*math.cos(a),-math.sin(a)))
 J[n]=(p,r)
J['thu']=([V(2.0,1.7,-.9),V(4.35,4.9,-2.5),V(5.35,7.5,-3.9),V(5.55,9.9,-5.0)],(1.45,1.22,1.02,.76))
def dorsal(n,d):
 up=V(0,0,1) if n!='thu' else U(V(.86,-.12,.5));return U(up-(up@d)*d)
def seg(P,a,c):d=c-a;t=((P-a)@d)/(d@d);return t,np.linalg.norm(P-a-np.clip(t,0,1)[...,None]*d,axis=-1)
def cap(P,a,c,ra,rc):t,d=seg(P,a,c);return d-(ra+(rc-ra)*np.clip(t,0,1))
def ell(P,c,r,R=None):
 q=P-c
 if R is not None:q=q@R.T
 q=q/np.array(r);l=np.linalg.norm(q,axis=-1);return (l-1)*l/np.maximum(np.linalg.norm(q/np.array(r),axis=-1),1e-6)
def rot(axis,deg):
 k=U(np.array(axis,float));t=math.radians(deg);K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return (np.eye(3)+math.sin(t)*K+(1-math.cos(t))*K@K).T
def field(P):
 x,y,z=P[...,0],P[...,1],P[...,2]
 # forearm: oval, flat at the wrist, swelling towards the elbow
 fy=np.clip(-y,0,22);w=np.interp(fy,[0,2,6,12,22],[2.95,2.85,3.05,3.7,4.6]);h=np.interp(fy,[0,2,6,12,22],[1.95,2.0,2.3,2.9,3.8]);arm=(np.sqrt((x/w)**2+((z+.25)/h)**2)-1)*np.minimum(w,h);arm=-smin(-arm,-(y-2.6),2.2)
 d=arm;pl=None
 for n in F:
  o=J[n][0][0];q=cap(P,V(o[0]*.42,.6,-.15),o+V(0,-.35,-.25),1.35,1.12);pl=q if pl is None else smin(pl,q,.9)
 pl=smin(pl,ell(P,V(0,5.0,-.55),(3.6,4.6,1.35)),.9);pl=smin(pl,ell(P,V(-.05,8.0,-.15),(3.5,1.7,.98)),.8);d=smin(d,pl,1.6)
 d=smin(d,ell(P,V(2.35,3.9,-1.55),(1.75,3.2,1.45),rot((0,0,1),-24)),.9);d=smin(d,ell(P,V(-2.55,3.7,-1.25),(1.35,3.3,1.25),rot((0,0,1),6)),.9)
 for n in F:o=J[n][0][0];d=smin(d,ell(P,o+V(0,-.15,-1.05),(1.0,.85,.65)),.5)
 d=smin(d,ell(P,V(3.3,6.0,-1.35),(1.5,2.3,.75),rot((0,0,1),-35)),1.1)   # the web of the thumb
 fs=None
 for n,(p,r) in J.items():
  q=None
  for i in range(3):
   rb=r[i+1]*(1.0 if i<2 else .97);s=cap(P,p[i],p[i+1]-(U(p[i+1]-p[i])*rb if i==2 else 0),r[i]*(.97 if i else 1),rb);dr=U(p[i+1]-p[i]);dn=dorsal(n,dr);mid=(p[i]+p[i+1])/2
   s=smin(s,ell(P,mid-dn*r[i]*.30,(r[i]*.86,)*3)*1.,.45)                                   # soft pad on the underside
   if i:s=smin(s,ell(P,p[i]+dn*r[i]*.22,(r[i]*.86,)*3),.3)                                  # the joint itself
   if i==2:tip=p[3]-dr*rb*1.05-dn*rb*.30;s=smin(s,ell(P,tip,(rb*.88,)*3),.3)
   q=s if q is None else smin(q,s,.28)
  if n=='thu':thumb=q
  else:fs=q if fs is None else smin(fs,q,.10)
  if n!='thu':q2=ell(P,p[0]+V(0,-.1,.42),(.78,.95,.62));d=smin(d,q2,.55)                    # knuckles
 d=smin(d,fs,.62);d=smin(d,thumb,.75)
 for n in F:   # tendons stand up across the back
  o=J[n][0][0];t,q=seg(P,V(o[0]*.25,.8,1.35),o+V(0,-.5,.72));d=d-.13*np.exp(-(q/.34)**2)*st_(t,.12,.4)*(1-st_(t,.85,1.02))
 d=d-.22*np.exp(-(((x+2.05)/.62)**2+((y+1.2)/.8)**2+((z-1.4)/.9)**2));return d                # the bump of the wrist bone
st=.15;lo=V(-6.4,-13,-9.6);n=[int(q/st) for q in (15,33.5,12.6)];ax=[lo[i]+np.arange(n[i])*st for i in range(3)];D=np.empty(n,'f')
for i in range(0,n[0],12):D[i:i+12]=field(np.stack(np.meshgrid(ax[0][i:i+12],ax[1],ax[2],indexing='ij'),-1))
D[:,0]=9;D[:,-1]=9;D[0]=9;D[-1]=9;D[:,:,0]=9;D[:,:,-1]=9
P,Q=nets(-D,lo,st)
e1=np.concatenate([Q[:,i] for i in range(4)]+[Q[:,(i+1)%4] for i in range(4)]);e2=np.concatenate([Q[:,(i+1)%4] for i in range(4)]+[Q[:,i] for i in range(4)]);cnt=np.bincount(e1,minlength=len(P))[:,None]
for it in range(6):Z=np.stack([np.bincount(e1,P[e2,i],len(P)) for i in range(3)],1)/np.maximum(cnt,1);P=P+(Z-P)*(.55 if it%2==0 else -.56)
b.ops.wm.read_factory_settings(use_empty=True);S=.1;toB=lambda p:np.stack([p[...,0],-p[...,2],p[...,1]],-1)*S   # so that the exported axes are the ones above
me=b.data.meshes.new('hand');me.from_pydata(toB(P).tolist(),[],Q.tolist());me.update();obj=b.data.objects.new('hand',me);scene=b.context.scene;scene.collection.objects.link(obj);b.context.view_layer.objects.active=obj;obj.select_set(True)
b.ops.object.mode_set(mode='EDIT');b.ops.mesh.select_all(action='SELECT');b.ops.mesh.normals_make_consistent(inside=False);b.ops.object.mode_set(mode='OBJECT')
dm=obj.modifiers.new('d','DECIMATE');dm.ratio=min(1,15000/(2*len(Q)));dm.use_collapse_triangulate=True;m2=b.data.meshes.new_from_object(obj.evaluated_get(b.context.evaluated_depsgraph_get()));obj.modifiers.clear();obj.data=me=m2;me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.update()
nv=len(me.vertices);co=np.empty(nv*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);N=np.empty(nv*3);me.vertices.foreach_get('normal',N);N=N.reshape(-1,3);fr=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1);PV,NV=fr(co)/S,fr(N)
AT=2048;me.uv_layers.new(name='UVMap');b.ops.object.mode_set(mode='EDIT');b.ops.mesh.select_all(action='SELECT');b.ops.uv.smart_project(angle_limit=math.radians(70),island_margin=.004);b.ops.object.mode_set(mode='OBJECT');me=obj.data
nl=len(me.loops);li=np.empty(nl,np.int32);me.loops.foreach_get('vertex_index',li);T=li.reshape(-1,3);uv=np.empty(nl*2);me.uv_layers[0].data.foreach_get('uv',uv);UV=uv.reshape(-1,3,2)*[1,-1]*AT+[0,AT]
POS=np.zeros((AT,AT,3),'f');NOR=np.zeros((AT,AT,3),'f');cov=np.zeros((AT,AT),bool)
for t in range(len(T)):
 a_,b_,c_=UV[t];x0,x1=max(0,int(min(a_[0],b_[0],c_[0]))-1),min(AT,int(max(a_[0],b_[0],c_[0]))+2);y0,y1=max(0,int(min(a_[1],b_[1],c_[1]))-1),min(AT,int(max(a_[1],b_[1],c_[1]))+2);det=(b_[0]-a_[0])*(c_[1]-a_[1])-(c_[0]-a_[0])*(b_[1]-a_[1])
 if abs(det)<1e-6 or x1<=x0 or y1<=y0:continue
 qx=np.arange(x0,x1)[None]+.5-a_[0];qy=np.arange(y0,y1)[:,None]+.5-a_[1];w1=(qx*(c_[1]-a_[1])-(c_[0]-a_[0])*qy)/det;w2=((b_[0]-a_[0])*qy-qx*(b_[1]-a_[1]))/det;w0=1-w1-w2;tol=-1.6/max(1,math.sqrt(abs(det)));k=(w0>tol)&(w1>tol)&(w2>tol)
 if k.any():W3=np.stack([w0,w1,w2],-1)[k];sub=(slice(y0,y1),slice(x0,x1));POS[sub][k]=W3@PV[T[t]];NOR[sub][k]=W3@NV[T[t]];cov[sub]|=k
p=POS[cov].astype(float);nn=NOR[cov].astype(float);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-6);x,y,z=p.T
LAT=rng.random((32,32,32))
def noise(q,f):
 q=q*f;i=np.floor(q).astype(int);t=q-i;t=t*t*(3-2*t);r=0
 for a in (0,1):
  for c in (0,1):
   for e in (0,1):r=r+LAT[(i[:,0]+a)%32,(i[:,1]+c)%32,(i[:,2]+e)%32]*(t[:,0] if a else 1-t[:,0])*(t[:,1] if c else 1-t[:,1])*(t[:,2] if e else 1-t[:,2])
 return r
# --- paint: colour and height, both worked out from where the skin is on the hand
H=(noise(p,5.5)-.5)*.008+(noise(p+9,11)-.5)*.004;back=st_(nn[:,2],-.25,.45);red=(noise(p,.55)-.5)*.5+(noise(p,1.6)-.5)*.35;dark=np.zeros(len(p));nail=np.zeros(len(p));lun=np.zeros(len(p));white=np.zeros(len(p))
best=np.full(len(p),9.);who=np.full(len(p),-1);names=list(J)
for i,m in enumerate(names):
 pp,r=J[m];q=np.min([seg(p,pp[j],pp[j+1])[1] for j in range(3)],0)-np.mean(r);k=q<best;best[k]=q[k];who[k]=i
for i,m in enumerate(names):
 pp,r=J[m];on=(who==i)
 for j in range(3):
  d=U(pp[j+1]-pp[j]);dn=dorsal(m,d);sd=np.cross(d,dn);q=p-pp[j];s=q@d;l=q@sd;top=st_(nn@dn,-.15,.5);bot=st_(-(nn@dn),-.05,.5);near=on&(np.linalg.norm(p-pp[j],axis=1)<2.1)
  if j:   # each joint: loose folded skin on top, a clean crease or two underneath
   e=np.exp(-(s/.42)**2)*near;fold=.5+.5*np.cos(2*math.pi*(s+.05*np.sin(l*5+i)+.03*np.sin(l*13))/.19);H-=e*top*fold*.05;dark+=e*top*fold*.20;red+=e*top*.55
   for o,w,a in ((0,.05,.085),(.22 if j==1 else 9,.04,.05)):c=np.exp(-((s-o-.05*np.cos(l*2))/w)**2)*near*bot;H-=c*a;dark+=c*.42
  elif m!='thu':c=np.exp(-((s-2.05)/.06)**2)*on*bot*(s<3);H-=c*.08;dark+=c*.4
  if j==2:
   Lr=np.linalg.norm(pp[3]-pp[2]);tp=s-(Lr-.12);W_=r[3]*(.80 if m!='thu' else .86);Ln=1.18 if m!='thu' else 1.45;u=(tp+Ln/2)/(Ln/2);vv=l/W_;f=np.abs(u)**(3.2)*1.+np.abs(vv)**3.0;ok=on&((nn@dn)>.05)&(s>0);c=ok*st_(1-f,-.02,.10);nail=np.maximum(nail,c);rim=ok*np.exp(-((f-1.06)/.16)**2);H-=rim*.035;dark+=rim*.20*(u<.75);H+=c*.03;lun=np.maximum(lun,c*st_(-u,.38,.62)*(np.abs(vv)<.8));white=np.maximum(white,c*st_(u,.70,.84));red+=on*st_(s,Lr*.45,Lr)*.35*(1-c)
# lines of the palm, veins of the back
def line(pts,w):
 pts=np.array(pts,float);q=np.concatenate([pts[i]+(pts[i+1]-pts[i])*np.linspace(0,1,14,endpoint=False)[:,None] for i in range(len(pts)-1)]+[pts[-1:]]);m=np.full(len(p),9.)
 for a in q:m=np.minimum(m,np.hypot(x-a[0],y-a[1]))
 return np.exp(-(m/w)**2)
palm=st_(-nn[:,2],.0,.5)*(y<9.4)*(y>.3);wob=.06*np.sin(y*4)
for pts in ([(3.5,7.0),(2.0,7.1),(.2,6.3),(-2.0,5.2)],[(-3.4,7.0),(-1.6,7.3),(.4,8.0),(1.9,8.9)],[(3.6,6.7),(2.1,6.0),(1.0,4.4),(.7,2.2),(.9,.9)]):c=line(pts,.09)*palm*(who!=4);H-=c*.09;dark+=c*.38
for o in (.05,.42):c=np.exp(-((y-o-.1*np.cos(x*1.2))/.06)**2)*st_(-nn[:,2],-.1,.4);H-=c*.06;dark+=c*.28
for o in (-.1,.25,.6):c=np.exp(-((y-o-.06*np.sin(x*3))/.10)**2)*back;H-=c*.012;dark+=c*.05
vein=np.zeros(len(p))
for pts in ([(-1.9,8.0),(-1.7,6.6),(-.9,5.2),(-1.0,3.4),(-.3,1.6),(.5,-1),(1.2,-5),(1.0,-12)],[(.0,8.4),(-.2,7.0),(-.9,5.2)],[(1.9,8.0),(1.7,6.2),(2.2,4.4),(1.9,2.4),(1.2,.4),(.5,-1)],[(1.7,6.2),(.6,5.0),(-.2,3.8),(-1.0,3.4)],[(-2.2,-2),(-1.8,-5),(-2.4,-9),(-2.0,-13)]):vein=np.maximum(vein,line(pts,.20))
vein*=back;H+=vein*.045
palmar=1-back;c0=np.array([.72,.475,.345]);c1=np.array([.80,.545,.445]);col=c0+(c1-c0)*palmar[:,None];col=col*(1+np.stack([red*.05,-red*.17,-red*.20],1));col=col*(1-.10*vein[:,None]*np.array([1.3,.4,.1]));kn=np.zeros(len(p))
for m in F:kn=np.maximum(kn,np.exp(-(np.linalg.norm(p-J[m][0][0]-V(0,0,.9),axis=1)/.8)**2))
col*=1+kn[:,None]*np.array([.05,-.10,-.10]);col*=(1+.10*(noise(p,3.1)-.5)+.07*(noise(p,8)-.5))[:,None];fk=st_(noise(p+3,3.7),.84,.96)*back;col*=1-fk[:,None]*np.array([.06,.10,.12]);col*=1-np.clip(dark,0,.62)[:,None]*np.array([.50,.78,.80])
nc=np.array([.83,.60,.50]);nc=nc+(np.array([.90,.76,.68])-nc)*(lun*.7)[:,None];nc=nc+(np.array([.92,.88,.78])-nc)*white[:,None];col=col+(nc-col)*nail[:,None];rgh=.52-.06*palmar+.05*(noise(p,6)-.5)-.26*nail
def bleed(a):
 f=cov.copy();a=a.copy()
 for _ in range(8):
  acc=np.zeros_like(a);w=np.zeros((AT,AT,1),'f')
  for d_,k in ((1,0),(-1,0),(1,1),(-1,1)):m_=np.roll(f,d_,k);acc+=np.roll(a,d_,k)*m_[...,None];w+=m_[...,None]
  new=~f&(w[...,0]>0);a[new]=(acc/np.maximum(w,1))[new];f|=new
 return a
atlas=np.full((AT,AT,3),.5,'f');atlas[cov]=col;hr=np.zeros((AT,AT,2),'f');hr[cov]=np.stack([H,rgh],1);atlas,hr=bleed(atlas),bleed(hr)
dens=math.sqrt(cov.sum()/max(1,sum(q.area for q in me.polygons)/S/S));hg=hr[...,0]*dens*1.5;gx=(np.roll(hg,-1,1)-np.roll(hg,1,1))*.5;gy=(np.roll(hg,-1,0)-np.roll(hg,1,0))*.5;zz=1/np.sqrt(1+gx**2+gy**2)
def image(nm,a,cs):im=b.data.images.new(nm,AT,AT,alpha=False);im.colorspace_settings.name=cs;im.pixels.foreach_set(np.dstack((np.clip(a[::-1],0,1),np.ones((AT,AT)))).astype('f').ravel());im.update();im.pack();return im
im,ni=image('hand_c',atlas,'sRGB'),image('hand_n',np.dstack((-gx*zz*.5+.5,gy*zz*.5+.5,hr[...,1])),'Non-Color')
ma=b.data.materials.new('skin');ma.use_nodes=True;nt=ma.node_tree;bs=nt.nodes['Principled BSDF'];bs.inputs['Roughness'].default_value=.5;tx=nt.nodes.new('ShaderNodeTexImage');tx.image=im;nt.links.new(tx.outputs[0],bs.inputs[0]);tn=nt.nodes.new('ShaderNodeTexImage');tn.image=ni;nm=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tn.outputs[0],nm.inputs['Color']);nt.links.new(nm.outputs[0],bs.inputs['Normal']);me.materials.clear();me.materials.append(ma)
# --- bones and what follows them
bones={'arm':(None,V(0,-13,-.2)),'palm':('arm',V(0,0,-.1))};W={'arm':1-st_(PV[:,1],-1.6,1.4)};fld={}
for m,(pp,r) in J.items():
 fld[m]=np.min([cap(PV,pp[j],pp[j+1],r[j],r[j+1]) for j in range(3)],0)
 for j in range(3):bones[f'{m}{j+1}']=('palm' if j==0 else f'{m}{j}',pp[j])
own=np.argmin(np.stack([fld[m] for m in J]),0)
for i,m in enumerate(J):
 pp,r=J[m];on=(own==i)*1.
 def past(j,w):
  d=U(pp[j+1]-pp[j]);e=U(pp[j]-pp[j-1]) if j else d;k=U(d+e);return st_((PV-pp[j])@k,-w,w)
 a=on*past(0,.95 if m!='thu' else 1.5)*(st_(1.1-fld[m],0,.9));q=past(1,.55);t=past(2,.45);W[m+'1']=a*(1-q);W[m+'2']=a*q*(1-t);W[m+'3']=a*q*t
W['palm']=np.maximum(0,1-sum(W.values()));e1=T[:,[0,1,2]].ravel();e2=T[:,[1,2,0]].ravel();a1,a2=np.concatenate([e1,e2]),np.concatenate([e2,e1]);cnt=np.maximum(np.bincount(a1,minlength=nv),1)
for k in W:
 for _ in range(4):W[k]=W[k]*.5+.5*np.bincount(a1,W[k][a2],nv)/cnt
tot=sum(W.values());arm=b.data.armatures.new('rig');rig=b.data.objects.new('rig',arm);scene.collection.objects.link(rig);b.context.view_layer.objects.active=rig;b.ops.object.mode_set(mode='EDIT')
for k,(par,q) in bones.items():
 e=arm.edit_bones.new(k);e.head=Vector(toB(q));e.tail=e.head+Vector((0,0,.05))
 if par:e.parent=arm.edit_bones[par]
b.ops.object.mode_set(mode='OBJECT');obj.parent=rig;obj.modifiers.new('rig','ARMATURE').object=rig
for k in bones:
 g=obj.vertex_groups.new(name=k)
 for i in np.where(W[k]/tot>.02)[0]:g.add([int(i)],float(W[k][i]/tot[i]),'REPLACE')
path=OUT/'hand.glb';b.ops.export_scene.gltf(filepath=str(path),export_animations=False,export_image_format='JPEG',export_jpeg_quality=84,export_yup=True);print('RESULT',len(me.polygons),path.stat().st_size,'size cm',np.ptp(PV,0).round(1),'texels per cm',round(dens,1))
# --- preview
nm.inputs[0].default_value=0;scene.render.engine='CYCLES';scene.cycles.samples=16;scene.cycles.use_denoising=True;scene.world=b.data.worlds.new('w');scene.world.color=(.4,.43,.48);scene.view_settings.view_transform='Standard';b.ops.object.light_add(type='SUN',rotation=(.7,.5,.4));b.context.object.data.energy=2.4;b.ops.object.light_add(type='SUN',rotation=(-.9,2.6,.2));b.context.object.data.energy=1.6;b.ops.object.camera_add();cam=scene.camera=b.context.object;cam.data.type='ORTHO';scene.render.resolution_x=700;scene.render.resolution_y=800
for i,d in enumerate([(0,0,1),(0,0,-1),(1,.1,.15),(-.6,.5,.75)]):d=Vector(toB(U(V(*d)))).normalized();mid=Vector(toB(V(.3,5.5,-2)));cam.location=mid+d*6;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.5;scene.render.filepath=str(Path.cwd()/f'hand_{i}.png');b.ops.render.render(write_still=True)
