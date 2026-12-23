import bpy, math, random, sys
import os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','tex','shops','')
ids=sys.argv[sys.argv.index('--')+1:]
def hexc(h): h=h.lstrip('#'); return tuple(((int(h[i:i+2],16)/255)**2.2) for i in (0,2,4))+(1,)
class B:
  def __init__(s): s.m={}
  def add(s,mat,V,F):
    v,f=s.m.setdefault(mat,([],[])); o=len(v); v+=V; f+=[tuple(i+o for i in q) for q in F]
  def box(s,mat,c,d,rz=0,taper=1):
    x,y,z=c; a,b,h=[q/2 for q in d]; cs,sn=math.cos(rz),math.sin(rz); V=[]
    for k,t in((-1,1),(1,taper)):
      for i,j in((-1,-1),(1,-1),(1,1),(-1,1)): px,py=i*a*t,j*b*t; V.append((x+px*cs-py*sn,y+px*sn+py*cs,z+k*h))
    s.add(mat,V,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
  def cyl(s,mat,c,r,h,r2=None,n=20,ax='z'):
    r2=r if r2 is None else r2; x,y,z=c; V=[]
    for k,q in((-.5,r),(.5,r2)):
      for i in range(n):
        a=i/n*math.tau; p=(math.cos(a)*q,math.sin(a)*q,k*h); p=p if ax=='z' else (p[2],p[0],p[1]) if ax=='x' else (p[0],p[2],p[1]); V.append((x+p[0],y+p[1],z+p[2]))
    s.add(mat,V,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
  def ball(s,mat,c,r,sz=1,n=12):
    V=[];F=[]
    for j in range(n//2+1):
      t=j/(n//2)*math.pi
      for i in range(n): a=i/n*math.tau; V.append((c[0]+r*math.sin(t)*math.cos(a),c[1]+r*math.sin(t)*math.sin(a),c[2]+r*sz*math.cos(t)))
    for j in range(n//2):
      for i in range(n): F.append((j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n))
    s.add(mat,V,F)
def material(name):
  k,*o=name.split('|'); m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']; col=hexc(k); p.inputs['Base Color'].default_value=col
  o=dict((q.split('=')+['1'])[:2] for q in o)
  p.inputs['Roughness'].default_value=float(o.get('r',.55)); p.inputs['Metallic'].default_value=float(o.get('m',0))
  if 'e' in o: p.inputs['Emission Color'].default_value=col; p.inputs['Emission Strength'].default_value=float(o['e'])
  if 'wood' in o or 'cloth' in o or 'carpet' in o or 'tile' in o:
    g=N.new('ShaderNodeNewGeometry'); mp=N.new('ShaderNodeMapping'); L.new(g.outputs['Position'],mp.inputs['Vector']); ramp=N.new('ShaderNodeValToRGB'); a,b=[tuple(c*q for c in col[:3])+(1,) for q in((.55,1.25) if 'wood' in o else (.75,1.15))]; ramp.color_ramp.elements[0].color=a; ramp.color_ramp.elements[1].color=b
    if 'tile' in o:
      t=N.new('ShaderNodeTexChecker'); t.inputs['Scale'].default_value=float(o['tile'])*2; t.inputs['Color1'].default_value=col; t.inputs['Color2'].default_value=hexc(o.get('t2','eeeae0')); L.new(mp.outputs[0],t.inputs[0]); L.new(t.outputs[0],p.inputs['Base Color'])
    else:
      t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=3 if 'wood' in o else 60; t.inputs['Detail'].default_value=8; mp.inputs['Scale'].default_value=(12,1,12) if 'wood' in o else (1,1,1); L.new(mp.outputs[0],t.inputs['Vector']); L.new(t.outputs[0],ramp.inputs[0]); L.new(ramp.outputs[0],p.inputs['Base Color'])
  bv=N.new('ShaderNodeBevel'); bv.samples=4; bv.inputs[0].default_value=.012; L.new(bv.outputs[0],p.inputs['Normal']); return m
R=random.Random()
def fill(b,kind,cols,x,z0,y0,y1,dep,h,side):
  """stock one shelf bay against a side wall (side=-1/1) or the back wall (side=0; then x is along y). runs from y0 to y1"""
  def P(u,d,z): return (x-side*d,u,z) if side else (u,x-d,z)
  def S(u,d,z): return (d,u,z) if side else (u,d,z)
  u=y0+.05; c=lambda:R.choice(cols)
  while u<y1-.04:
    if kind=='books': w=R.uniform(.03,.07); q=R.uniform(.6,.92)*h; b.box(c(),P(u+w/2,dep*.5,z0+q/2),S(w*.92,dep*.8,q)); u+=w
    elif kind=='folded':
      w=.36; k=c(); n=max(2,int(h*.75/.05)); 
      for i in range(n): b.box(k if R.random()<.8 else c(),P(u+w/2+R.uniform(-.01,.01),dep*.5,z0+.026+i*.05),S(w*.86,dep*.8,.044))
      u+=w+.05
    elif kind=='bottles': r=R.choice([.035,.05,.06]); q=R.uniform(.45,.8)*h; k=c(); b.cyl(k,P(u+r,dep*.45,z0+q*.4),r,q*.8,n=14); b.cyl('#d8d8d8|m=.8|r=.3',P(u+r,dep*.45,z0+q*.86),r*.45,q*.14,n=10); u+=r*2+.025
    elif kind=='boxes': w=R.uniform(.12,.3); q=R.uniform(.5,.9)*h; b.box(c(),P(u+w/2,dep*.5,z0+q/2),S(w*.94,dep*.75,q)); u+=w+.01
    elif kind=='jars':
      r=.12; b.cyl('#ffffff|r=.1',P(u+r,dep*.5,z0+.02),r,.03); k=c()
      for i in range(34): b.ball(k if R.random()<.7 else c(),P(u+r+R.uniform(-.08,.08),dep*.5+R.uniform(-.08,.08),z0+.06+R.random()*h*.5),.034,1,8)
      b.cyl('#c02030|r=.3',P(u+r,dep*.5,z0+h*.72),r*1.02,.05); u+=r*2+.04
    elif kind=='shades': 
      b.box('#101010|r=.15',P(u+.06,dep*.55,z0+h*.45),S(.09,.03,.06)); b.box(c()+'|r=.1',P(u+.17,dep*.55,z0+h*.45),S(.09,.03,.06)); b.box('#c9a24a|m=1|r=.3',P(u+.115,dep*.55,z0+h*.5),S(.05,.02,.012)); u+=.3
    elif kind=='gadget': w=R.uniform(.15,.34); q=R.uniform(.35,.8)*h; b.box(c(),P(u+w/2,dep*.5,z0+q/2),S(w*.8,dep*.6,q)); b.box(R.choice(['#3fd0ff|e=2','#7dff9a|e=2','#ffb040|e=2']),P(u+w/2,dep*.82,z0+q*.62),S(w*.5,.02,q*.3)); u+=w+.07
    elif kind=='decks': w=.2; b.box(c()+'|r=.25',P(u+w/2,.05,z0+h*.5),S(w*.94,.03,h*.94)); b.box(c()+'|r=.25',P(u+w/2,.07,z0+h*.5),S(w*.6,.03,h*.4)); u+=w+.05
    elif kind=='tees': w=.52; k=c(); b.box(k+'|cloth',P(u+w/2,.05,z0+h*.42),S(w*.62,.03,h*.72)); b.box(k+'|cloth',P(u+w/2,.05,z0+h*.7),S(w*.96,.03,h*.2)); b.box(c()+'|r=.6',P(u+w/2,.075,z0+h*.46),S(w*.34,.01,h*.26)); u+=w+.06
    else: break
def shelf(b,kind,cols,side,x,y0,y1,z1=2.9,step=.55,frame='#8a5a30|wood',dep=.42,base=.35,foot=True):
  if side: b.box(frame,(x-side*.02,(y0+y1)/2,z1/2),(.05,y1-y0,z1))
  else: b.box(frame,((y0+y1)/2,x+.0,z1/2),(y1-y0,.05,z1))
  z=base
  while z<z1-.2:
    if side: b.box(frame,(x-side*dep/2,(y0+y1)/2,z-.02),(dep,y1-y0,.04))
    else: b.box(frame,((y0+y1)/2,x-dep/2,z-.02),(y1-y0,dep,.04))
    fill(b,kind,cols,x,z,y0,y1,dep,step-.05,side); z+=step
  if foot:
    if side: b.box(frame,(x-side*dep/2,(y0+y1)/2,(base-.04)/2),(dep,y1-y0,base-.04))
    else: b.box(frame,((y0+y1)/2,x-dep/2,(base-.04)/2),(y1-y0,dep,base-.04))
  n=max(1,round((y1-y0)/1.3))
  for i in range(n+1):
    u=y0+(y1-y0)*i/n
    b.box(frame,(x-side*dep/2,u,z1/2),(dep,.045,z1)) if side else b.box(frame,(u,x-dep/2,z1/2),(.045,dep,z1))
def rack(b,cols,x,y0,y1,z=1.62,rail='#c9ced6|m=1|r=.25',ln=.95):
  b.cyl(rail,(x,(y0+y1)/2,z),.018,y1-y0,ax='y')
  for y in(y0,y1): b.cyl(rail,(x,y,z/2),.02,z); b.box(rail,(x,y,.03),(.5,.05,.05))
  u=y0+.05; k=R.choice(cols)
  while u<y1-.04:
    if R.random()<.16: k=R.choice(cols)
    l=ln*R.uniform(.92,1.05); b.box(k+'|cloth',(x+R.uniform(-.01,.01),u,z-.12-l/2),(.46,.045,l),R.uniform(-.06,.06),.8); b.box(k+'|cloth',(x,u,z-.11),(.4,.04,.1)); u+=.066
def table(b,cols,x,y,w=1.3,d=.9,h=.8,top='#8a5a30|wood',stuff='folded'):
  b.box(top,(x,y,h-.03),(w,d,.06)); 
  for i in(-1,1):
    for j in(-1,1): b.box(top,(x+i*(w/2-.05),y+j*(d/2-.05),(h-.06)/2),(.07,.07,h-.06))
  b.box(top,(x,y,.25),(w*.94,d*.94,.03))
  for i in range(int(w/.4)):
    for j in range(2):
      px,py=x-w/2+.22+i*.4,y-d/4+j*d/2; k=R.choice(cols)
      if stuff=='folded':
        for q in range(R.randint(3,7)): b.box(k+'|cloth',(px,py,h+.025+q*.05),(.32,.3,.044),R.uniform(-.03,.03))
      elif stuff=='books':
        for q in range(R.randint(3,8)): b.box(R.choice(cols),(px,py,h+.02+q*.04),(.26,.32,.036),R.uniform(-.2,.2))
      else: b.cyl(k,(px,py,h+.12),.07,.24)
def counter(b,x,y,w,h=1.02,d=.7,front='#7a1f1f|wood',top='#e8e2d4|r=.2'):
  b.box(front,(x,y,h/2),(w,d,h)); b.box(top,(x,y,h+.03),(w+.1,d+.12,.06)); b.box('#1a1a1c',(x,y-.02,.06),(w,d+.02,.12))
  n=int(w/.6)
  for i in range(n): b.box(front,(x-w/2+w*(i+.5)/n,y-d/2-.015,h*.55),(w/n*.8,.03,h*.62))
def register(b,x,y,z): b.box('#d8d2c2|r=.4',(x,y,z+.09),(.4,.42,.18)); b.box('#cfc8b8|r=.4',(x,y+.05,z+.27),(.34,.2,.2)); b.box('#38e07a|e=2',(x,y-.06,z+.3),(.24,.02,.07))
def mirror(b,x,y,z,w,h): b.box('#c9a24a|m=.9|r=.3',(x,y,z),(w+.12,.05,h+.12)); b.box('#ffffff|m=1|r=.04',(x,y-.03,z),(w,.02,h))
def stool(b,x,y,k): b.cyl('#c9ced6|m=1|r=.2',(x,y,.36),.03,.72); b.cyl('#c9ced6|m=1|r=.2',(x,y,.02),.2,.04); b.cyl(k+'|r=.25',(x,y,.75),.2,.09)
D,W=9.,8.
def room(b,floor,wall,back,ceil='#efeae0',trim=None,lights='#fff0d8|e=9',beams=False):
  b.box(floor,(0,D/2-1.5,-.05),(W,D+3,.1)); b.box(ceil,(0,D/2-1.5,3.65),(W,D+3,.1))
  for s in(-1,1): b.box(wall,(s*W/2,D/2-1.5,1.8),(.1,D+3,3.7)); b.box(trim or '#3a2a20',(s*(W/2-.06),D/2-1.5,.08),(.04,D+3,.16)); b.box(trim or '#3a2a20',(s*(W/2-.06),D/2-1.5,3.5),(.08,D+3,.14))
  b.box(back,(0,D,1.8),(W,.1,3.7)); b.box(trim or '#3a2a20',(0,D-.07,.08),(W,.04,.16)); b.box(trim or '#3a2a20',(0,D-.07,3.5),(W,.08,.14))
  for y in(.8,2.8,4.8,6.8):
    for x in(-2.2,0,2.2): b.box(lights,(x,y,3.59),(1.1,.5,.03)); b.box('#c8c4ba',(x,y,3.6),(1.22,.62,.02))
    if beams: b.box('#4a2f1c|wood',(0,y+1,3.5),(W,.2,.24))
  for s in(-1,1):
    b.box('#222226',(s*2.9,D/2-.5,3.5),(.05,D,.05))
    for i in range(7): y=.4+i*1.25; b.cyl('#222226',(s*2.95,y,3.36),.055,.2,.075); b.cyl('#fff2d0|e=26',(s*2.95,y,3.255),.05,.01)
def plant(b,x,y,s=1):
  b.cyl('#a65a36',(x,y,.2*s),.16*s,.4*s,.2*s)
  for i in range(46): a=R.random()*6.28; r=R.random()*.45*s; b.ball(R.choice(['#2f6a2c','#3f8038','#265a28']),(x+math.cos(a)*r,y+math.sin(a)*r,(.55+R.random()*.9)*s),.085*s,.5,6)
def poster(b,x,y,z,w,h,cols): b.box('#1a1a1a',(x,y,z),(w+.06,.03,h+.06)); b.box(cols[0],(x,y-.02,z),(w,.02,h)); b.box(cols[1],(x,y-.035,z+h*.08),(w*.62,.02,h*.46)); b.ball(cols[2],(x,y-.03,z+h*.08),w*.2,1,14); b.box(cols[2],(x,y-.035,z-h*.36),(w*.8,.02,h*.08))
def food(b,k,main,board,items,equip):
  b.box('#c9ced6|m=.9|r=.28',(0,3.2,1.8),(W,.1,3.7)); b.box('#8a3a24|tile=5|t2=dcd2bc|r=.25',(0,.6,-.05),(W,6,.1)); b.box('#d8d2c4',(0,.6,3.65),(W,6,.1))
  for s in(-1,1): b.box(main+'|r=.3',(s*W/2,.6,1.8),(.1,6,3.7))
  b.box('#1a1a1e',(0,1.9,2.95),(W-.3,.24,1.02))
  for i in range(5):
    x=-3+i*1.5; b.box(board+'|e=1.6',(x,1.76,2.95),(1.4,.04,.92))
    for j in range(3): a=x-.42+j*.42; b.cyl('#fff8e8|e=1.2',(a,1.72,3.12),.17,.03,ax='y'); b.cyl(R.choice(items)+'|e=.9',(a,1.7,3.12),.14,.05,ax='y'); [b.ball(R.choice(items)+'|e=.7',(a+R.uniform(-.09,.09),1.68,3.12+R.uniform(-.09,.09)),.035,1,8) for _ in range(5)]
    for j in range(4): b.box('#fff6e0|e=2.2',(x-.12,1.73,2.84-j*.085),(.8*R.uniform(.7,1),.02,.026)); b.box('#ffd23a|e=2.4',(x+.52,1.73,2.84-j*.085),(.14,.02,.03))
  b.box('#ffffff|e=6',(0,2.1,2.4),(W-.6,.1,.04))
  for i in range(5):
    x=-3.1+i*1.55; e=equip[i%len(equip)]
    if e=='oven': b.box('#b8bec6|m=1|r=.25',(x,2.75,1.35),(1.35,.75,.8)); b.box('#ff8a2a|e=4',(x,2.36,1.32),(1.0,.02,.34)); b.box('#1a1a1a',(x,2.355,1.6),(1.1,.03,.05))
    elif e=='cups': [b.cyl(R.choice([main,'#f4f0e6']),(x-.5+c*.2,2.7,1.12+j*.09),.075,.1,.09) for c in range(6) for j in range(R.randint(4,9))]
    elif e=='fountain': b.box('#b8bec6|m=1|r=.3',(x,2.7,1.5),(1.3,.6,1.1)); b.box(main+'|e=1.6',(x,2.38,1.84),(1.2,.03,.3)); [b.cyl('#202024',(x-.45+c*.3,2.33,1.45),.03,.14) for c in range(4)]; [b.box(R.choice(items)+'|e=1.4',(x-.45+c*.3,2.37,1.62),(.16,.03,.1)) for c in range(4)]
    elif e=='juice': [ (b.cyl('#e8f0f4|r=.05',(x-.45+c*.45,2.65,1.28),.17,.05), b.cyl(items[c%len(items)]+'|r=.15|e=.35',(x-.45+c*.45,2.65,1.5),.16,.42), b.cyl('#2a2a2e',(x-.45+c*.45,2.65,1.74),.17,.06)) for c in range(3)]
    elif e=='wok': b.box('#8c929a|m=1|r=.3',(x,2.7,1.15),(1.4,.8,.3)); [ (b.cyl('#26262a|m=.8|r=.35',(x-.35+c*.7,2.6,1.36),.18,.14,.3), [b.ball(R.choice(items),(x-.35+c*.7+R.uniform(-.2,.2),2.6+R.uniform(-.15,.15),1.44),.05,1,8) for _ in range(22)]) for c in range(2)]
  b.box('#b8bec6|m=1|r=.3',(0,2.7,.5),(W-.2,.9,1.0)); b.box(main+'|r=.3',(0,.7,.5),(W-.2,.7,1.0)); b.box('#e8e4da|r=.15',(0,.62,1.03),(W-.1,.95,.07))
  for i in range(14): b.box('#f4efe2|r=.3' if i%2 else main+'|r=.3',(-3.9+i*.6,.33,.55),(.58,.04,.7))
  # heated display with product
  b.box('#c9ced6|m=1|r=.2',(-.9,.75,1.12),(3.6,.6,.1)); b.box('#c9ced6|m=1|r=.2',(-.9,.75,1.62),(3.6,.6,.05)); b.box('#ffd9a0|e=9',(-.9,.75,1.585),(3.3,.2,.02)); [b.box('#c9ced6|m=1|r=.2',(-.9+q*1.78,.75,1.37),(.04,.58,.46)) for q in(-1,0,1)]
  for i in range(13):
    x=-2.55+i*.275
    if k=='pizza': b.cyl('#d89a4a',(x,.7,1.2),.13,.035); b.cyl('#e8b030',(x,.7,1.225),.115,.02); [b.cyl('#b02818',(x+R.uniform(-.07,.07),.7+R.uniform(-.07,.07),1.24),.026,.012) for _ in range(6)]
    elif k=='cinnamon_rolls': [b.cyl(q,(x,.7,1.19+j*.022),.115-j*.022,.05) for j,q in enumerate(['#a8622c','#c98444','#8a4a20'])]; b.ball('#fff4e4|r=.2',(x,.7,1.27),.07,.5,10)
    elif k=='stirfry': b.box('#c9ced6|m=1|r=.3',(x,.7,1.19),(.25,.46,.05)); [b.ball(R.choice(items),(x+R.uniform(-.1,.1),.7+R.uniform(-.2,.2),1.24+R.random()*.04),.036,.8,7) for _ in range(20)]
    elif k=='citrus_drinks': b.cyl('#fff8ec',(x,.7,1.28),.06,.24,.08); b.cyl(R.choice(items),(x,.7,1.41),.078,.02); b.cyl('#e03030',(x+.02,.7,1.48),.01,.2)
    else: b.cyl('#e2b04a',(x,.7,1.24),.11,.06,ax='x'); [b.ball(R.choice(items),(x+R.uniform(-.03,.03),.7+R.uniform(-.08,.08),1.31),.03,1,7) for _ in range(9)]
  register(b,2.1,.65,1.06); register(b,3.1,.65,1.06)
  for q in(1.4,1.55): [b.cyl('#f4f0e6',(q,.7,1.1+j*.05),.05,.06,.06) for j in range(7)]
CL=dict(prep=['#1f3a6a','#e8e2d0','#7a1f2a','#2f5a3a','#c9b48a','#f2c8b0','#5a86b8'],bright=['#ff4fa0','#ffd23a','#3ad0e0','#ff7a2a','#8a4ae0','#5ad04a','#f4f4f4'],denim=['#26406a','#34588a','#4a70a0','#1c2c48','#7a94b4','#d8cfb8','#8a3a2a'],goth=['#141216','#1c1a20','#5a0f1c','#2a1a3a','#3a3a40'],books=['#7a1f1f','#1f3a5a','#2f5a3a','#c9a24a','#e8dcc0','#4a2a5a','#b8602a','#202024'])
def shop(b,k):
  if k=='prep_clothes': c=CL['prep']; room(b,'#8a5a32|wood|r=.25','#20382c','#2a4434',trim='#e8dcc0'); shelf(b,'folded',c,-1,-3.95,1,8.8,2.7,frame='#5a3420|wood'); shelf(b,'folded',c,1,3.95,1,8.8,2.7,frame='#5a3420|wood'); shelf(b,'folded',c,0,8.95,-3.4,-1.4,2.7,frame='#5a3420|wood'); shelf(b,'folded',c,0,8.95,1.4,3.4,2.7,frame='#5a3420|wood'); mirror(b,0,8.9,1.7,1.5,2.3); table(b,c,0,3.4,2); table(b,c,0,6,1.6); rack(b,c,-2.3,1.6,3.6); rack(b,c,2.3,1.6,3.6); rack(b,c,-2.2,5,7); rack(b,c,2.2,5,7); plant(b,-1.4,8.3); plant(b,1.4,8.3)
  elif k=='bargain_fashion': c=CL['bright']; room(b,'#d8d4cc|r=.15','#f4f0ec','#ffd23a',trim='#ff4fa0',lights='#ffffff|e=12'); [rack(b,c,x,y,y+1.7,1.6,ln=.8) for x in(-3.3,-1.9,1.9,3.3) for y in(1,3.2,5.4)]; [rack(b,c,s*3.7,1,8.6,2.9,ln=.8) for s in(-1,1)]; table(b,c,0,3,1.4,top='#f4f4f4|r=.2'); table(b,c,0,5.4,1.4,top='#f4f4f4|r=.2'); [poster(b,x,8.9,2.2,1.5,2.0,p) for x,p in((-2.4,['#ff4fa0','#fff4d0','#3ad0e0']),(0,['#3ad0e0','#fff4d0','#ff7a2a']),(2.4,['#8a4ae0','#fff4d0','#ffd23a']))]
  elif k=='bookstore': c=CL['books']; room(b,'#2f4a34|carpet','#5a3a24','#4a2f1c',beams=True); [shelf(b,'books',c,s,s*3.95,.6,8.8,3.2,.42,'#6a4022|wood',.34) for s in(-1,1)]; shelf(b,'books',c,0,8.95,-3.4,3.4,3.2,.42,'#6a4022|wood',.34); [shelf(b,'books',c,s,s*1.95,3.4,7.4,1.7,.42,'#6a4022|wood',.34) for s in(-1,1)]; [shelf(b,'books',c,-s,s*1.98,3.4,7.4,1.7,.42,'#6a4022|wood',.34) for s in(-1,1)]; table(b,c,0,2.6,1.7,stuff='books'); table(b,c,0,5.4,1.3,stuff='books'); plant(b,-3,.9,.9)
  elif k=='goth_shop': c=CL['goth']; room(b,'#1a1a1e|tile=1.6|t2=4a1020|r=.2','#1a1418','#2a0f16',ceil='#141216',trim='#7a1020',lights='#ff5a5a|e=5'); [rack(b,c,s*2.5,1.2,3.6) for s in(-1,1)]; [rack(b,c,s*2.5,4.6,7.2) for s in(-1,1)]; [[fill(b,'tees',['#0c0c0e','#5a0f1c','#e8e2d4','#3a1a4a'],s*3.92,z,.8,8.6,.1,.95,s) for z in(1.2,2.3)] for s in(-1,1)]; [fill(b,'tees',['#0c0c0e','#7a1020','#e8e2d4'],8.93,z,-3.4,3.4,.1,.95,0) for z in(1.4,2.4)]; counter(b,0,7.2,2.2,front='#2a1a20|wood',top='#141216|r=.1'); table(b,c,0,3.4,1.5,top='#26201e|wood'); [b.cyl('#ff3048|e=16',(x,8.8,3.25),.03,6 if x==0 else .1,ax='x') for x in(0,)]
  elif k=='gadgets': c=['#2a2c32|m=.7|r=.3','#c9ced6|m=.9|r=.2','#101114|r=.15','#8a6a3a|wood']; room(b,'#3a3c44|carpet','#c8b89a','#26282e',trim='#c9a24a'); [shelf(b,'gadget',c,s,s*3.95,.8,8.8,2.8,.6,'#22242a|r=.2',.45) for s in(-1,1)]; shelf(b,'gadget',c,0,8.95,-3.2,3.2,2.8,.6,'#22242a|r=.2',.45); [ (b.box('#3a3c44|r=.2',(0,y,.42),(1.7,1.1,.84)), b.box('#e8eef2|r=.05',(0,y,.87),(1.74,1.14,.05)), [fill(b,'gadget',c,y+.5+q*.0,.9,-.8,.8,.5,.42,0) for q in(0,1)]) for y in(2.6,5)]; [ (b.box('#4a2a1c|r=.3',(s*2.4,4.4,.45),(.9,.9,.3)), b.box('#4a2a1c|r=.3',(s*2.4,4.85,.95),(.9,.2,1.0)), [b.box('#4a2a1c|r=.3',(s*2.4+q*.45,4.4,.7),(.16,.9,.24)) for q in(-1,1)]) for s in(-1,1)]
  elif k=='smoothie': c=['#ff8a2a','#ffd23a','#ff4f6a','#7ac83a','#a04ac0']; room(b,'#f4e8c8|tile=1.4|t2=f59a2c|r=.15','#7ac83a','#ffb02a',trim='#e8407a'); counter(b,0,4.6,6.4,front='#e8407a|r=.3',top='#fff4e0|r=.15'); [stool(b,x,3.5,R.choice(c)) for x in(-2.6,-1.6,-.6,.6,1.6,2.6)]; [ (b.cyl('#d8e4ea|r=.05',(x,4.6,1.16),.1,.16), b.cyl(R.choice(c)+'|r=.1',(x,4.6,1.38),.09,.28,.12), b.cyl('#202024',(x,4.6,1.55),.12,.05)) for x in(-2.6,-2.2,-1.8,1.6,2.0,2.4)]; register(b,0,4.6,1.08); shelf(b,'jars',c,0,8.95,-3.4,3.4,2.2,.6,'#fff4e0|r=.3',.42,base=.95); [b.box(q+'|e=1.5',(x,8.85,2.85),(1.5,.05,.8)) for x,q in((-2.4,'#ff8a2a'),(-.8,'#e8407a'),(.8,'#7a3ac0'),(2.4,'#2aa84a'))]; [plant(b,s*3.4,2.2,1.2) for s in(-1,1)]; [b.ball(R.choice(c),(s*3.5+R.uniform(-.35,.35),5.8+R.uniform(-.5,.5),.75+R.random()*.35),.12,1,12) for s in(-1,1) for _ in range(40)]; [b.box('#8a5a30|wood',(s*3.5,5.8,.35),(1,1.4,.7)) for s in(-1,1)]
  elif k=='casual_denim': c=CL['denim']; room(b,'#b88a54|wood|r=.3','#e8e0d0','#7a3a28|tile=3|t2=8a4632',trim='#5a4630'); [shelf(b,'folded',c,s,s*3.95,.8,8.8,2.9,.48,'#c9a878|wood') for s in(-1,1)]; [table(b,c,0,y,2.2,1.1) for y in(2.4,4.8,7)]; [rack(b,c,s*2.4,y,y+1.6) for s in(-1,1) for y in(1.6,5)]; [poster(b,x,8.9,2.2,1.6,1.9,p) for x,p in((-2.2,['#e8dcc0','#34588a','#8a3a2a']),(2.2,['#34588a','#e8dcc0','#c9a24a']))]; mirror(b,0,8.9,1.6,1,2.2)
  elif k=='sunglasses': c=['#1a1a1e','#6a2a1a','#1f3a6a','#c9a24a']; room(b,'#e8e4dc|r=.1','#f4f2ec','#1f8ac0',trim='#c9ced6',lights='#ffffff|e=13'); [shelf(b,'shades',c,s,s*3.95,.6,8.8,3,.34,'#ffffff|r=.2',.22) for s in(-1,1)]; shelf(b,'shades',c,0,8.95,-3.4,-1,3,.34,'#ffffff|r=.2',.22); shelf(b,'shades',c,0,8.95,1,3.4,3,.34,'#ffffff|r=.2',.22); mirror(b,0,8.9,1.8,1.4,2); [ (b.cyl('#c9ced6|m=1|r=.15',(x,y,.9),.05,1.8), b.cyl('#ffffff|r=.2',(x,y,.05),.4,.1), [b.box(R.choice(c)+'|r=.08',(x+math.cos(a)*.24,y+math.sin(a)*.24,z),(.2,.05,.07),a+1.57) for z in(.7,.9,1.1,1.3,1.5,1.7) for a in[i*1.047 for i in range(6)]]) for x in(-1.8,1.8) for y in(2.2,4.4,6.6)]; b.box('#1f8ac0|r=.2',(0,4,.45),(1.5,2.4,.9)); b.box('#e8f4fa|r=.05',(0,4,.95),(1.54,2.44,.1)); fill(b,'shades',c,5,.98,-.7,.7,.5,.2,0); fill(b,'shades',c,4,.98,-.7,.7,.5,.2,0)
  elif k=='alt_tees': c=['#1a1a1e','#7ac83a','#5a2a8a','#d83a2a','#e8e4d8','#2a6ab0','#f59a1c']; room(b,'#4a4a50|r=.35','#2a2a30','#3a2050',ceil='#1a1a1e',trim='#7ac83a'); [[fill(b,'tees',c,s*3.92,z,.6,8.6,.1,.92,s) for z in(.4,1.4,2.4)] for s in(-1,1)]; [fill(b,'tees',c,8.93,z,-3.4,3.4,.1,.92,0) for z in(1.4,2.4)]; [rack(b,c,x,y,y+1.7,1.5,ln=.75) for x in(-2.1,2.1) for y in(1.4,3.8)]; counter(b,0,7.4,3.4,front='#5a2a8a|r=.4',top='#1a1a1e|r=.15'); register(b,.9,7.4,1.08); table(b,c,0,3.2,1.6,top='#26262a|r=.3'); b.cyl('#7dff5a|e=14',(0,8.85,3.35),.035,6.6,ax='x')
  elif k=='coffeehouse': c=['#6a3a1c','#3a2214','#c9a878','#2f5a3a','#e8dcc0']; room(b,'#6a4022|wood|r=.25','#c98a4a','#7a2f1c|tile=3.4|t2=8a3a24',beams=True,trim='#3a2214'); counter(b,0,6.6,5.6,front='#4a2a18|wood',top='#1c1a1a|r=.1'); shelf(b,'bottles',c,0,8.95,-3.2,3.2,2.6,.45,'#4a2a18|wood',.36,base=1.1); b.box('#c9ced6|m=1|r=.15',(-1.2,6.7,1.35),(1.1,.55,.55)); b.box('#b8602a|m=1|r=.2',(-1.2,6.7,1.66),(1.14,.58,.06)); [b.cyl('#202024',(-1.5+q*.3,6.38,1.24),.035,.12) for q in range(3)]; register(b,1.2,6.6,1.08); [b.cyl('#f4efe2',(.1+q*.12,6.5,1.12+j*.06),.045,.07,.055) for q in range(5) for j in range(4)]; [b.box('#1e2a22',(x,8.7,3.02),(1.9,.05,.62)) for x in(-2,0,2)]; [b.box('#f4efe2',(x+R.uniform(-.1,.1),8.66,3.2-j*.09),(1.3*R.uniform(.6,1),.02,.028)) for x in(-2,0,2) for j in range(5)]; [ (b.cyl('#3a2214|wood',(x,y,.74),.42,.05), b.cyl('#202024|m=.6',(x,y,.37),.04,.74), b.cyl('#202024|m=.6',(x,y,.02),.28,.04), b.cyl('#f4efe2',(x+.1,y,.81),.05,.08), [ (b.box('#4a2a18|wood',(x+q*.72,y,.44),(.42,.42,.05)), b.box('#4a2a18|wood',(x+q*.92,y,.76),(.05,.42,.6)), [b.box('#4a2a18|wood',(x+q*.72+i*.17,y+j*.17,.21),(.04,.04,.42)) for i in(-1,1) for j in(-1,1)]) for q in(-1,1)]) for x,y in((-2.4,2.4),(2.4,2.4),(-2.5,4.6),(2.5,4.6))]; [ (b.cyl('#202024',(x,6.4,3.1),.01,.8), b.cyl('#c98a4a|e=2.4',(x,6.4,2.62),.17,.2,.07)) for x in(-2,-1,0,1,2)]; plant(b,-3.5,6.2,1.2); plant(b,3.5,6.2,1.2)
  elif k=='hair_salon': c=['#e86aa8','#6ac0d8','#f4f0e6','#c9a24a','#7a4ac0']; room(b,'#1a1a1e|tile=1.2|t2=f0ece4|r=.1','#f0c8d4','#7ad0d0',trim='#c9ced6',lights='#ffffff|e=11'); [ (mirror(b,x,8.9,1.95,1.2,1.5), [b.ball('#fff2d0|e=16',(x+q*.7,8.8,1.3+j*.26),.05,1,10) for q in(-1,1) for j in range(6)], b.box('#f4f0e6|r=.2',(x,8.7,1.0),(1.5,.45,.08)), fill(b,'bottles',c,8.93,1.04,x-.65,x+.65,.36,.32,0)) for x in(-2.6,0,2.6)]; [ (b.cyl('#c9ced6|m=1|r=.15',(x,y,.22),.07,.44), b.cyl('#c9ced6|m=1|r=.15',(x,y,.02),.34,.04), b.box(k2+'|r=.3',(x,y,.54),(.62,.6,.16)), b.box(k2+'|r=.3',(x,y-.28,.98),(.58,.14,.8)), [b.box('#c9ced6|m=1|r=.2',(x+q*.36,y,.76),(.07,.5,.06)) for q in(-1,1)]) for x in(-2.6,0,2.6) for y,k2 in((7.3,'#b01c3a'),)]; [ (b.box('#b01c3a|r=.3',(s*3.3,y,.5),(.7,.7,.2)), b.box('#b01c3a|r=.3',(s*3.6,y,1.0),(.16,.7,1.0)), b.cyl('#c9ced6|m=1|r=.15',(s*3.7,y,1.3),.04,1.2), b.ball('#e8eef0|r=.1',(s*3.35,y,1.85),.36,.85,18)) for s in(-1,1) for y in(2,3.4,4.8)]; counter(b,0,3.6,2,front='#e86aa8|r=.3',top='#ffffff|r=.1'); register(b,.3,3.6,1.08); plant(b,-3.4,.8,1)
  elif k=='convenience': c=['#e03028','#ffd23a','#2a6ac0','#2fa84a','#f4f0e6','#ff8a2a','#7a3ac0']; room(b,'#e4e0d4|tile=1.6|t2=d0ccc0|r=.12','#f4f2ea','#e8e4da',trim='#d8302a',lights='#f4faff|e=13'); b.box('#c9ced6|m=.8|r=.3',(0,8.7,1.5),(7.4,.5,3)); [ (b.box('#dff2ff|e=3',(x,8.5,1.55),(1.36,.03,2.5)), [fill(b,'bottles',c,8.5,z,x-.62,x+.62,.3,.5,0) for z in(.4,.98,1.56,2.14)], b.box('#1a1a1e',(x+.72,8.14,1.55),(.06,.06,2.6))) for x in(-2.9,-1.45,0,1.45,2.9)]; [shelf(b,'boxes',c,s*q,s*(2.1 if q>0 else 2.14),1.2,7.2,1.6,.4,'#e8e4da|r=.3',.4,base=.2) for s in(-1,1) for q in(1,-1)]; [shelf(b,'boxes',c,s,s*3.95,.6,8,2.4,.4,'#e8e4da|r=.3',.36,base=.2) for s in(-1,1)]; [b.box('#d8302a',(s*2.12,4.2,1.7),(.9,6,.12)) for s in(-1,1)]
  elif k=='pawn_shop': c=['#8a5a30|wood','#c9a24a|m=1|r=.3','#2a2c32','#7a1f1f','#c9ced6|m=1|r=.3','#3a5a3a']; room(b,'#4a3a2c|wood|r=.4','#7a6a4a','#5a4a34',trim='#2a2018',lights='#ffe8b8|e=7'); [ (b.box('#5a3a20|wood',(s*2.6,4,.35),(.9,6.4,.7)), b.box('#eef4f4|r=.05',(s*2.6,4,1.0),(.92,6.42,.04)), [b.box(R.choice(c),(s*2.6+R.uniform(-.3,.3),1+i*.24,.78),(.14,.12,.12),R.random()) for i in range(26)], [b.box('#c9a24a|m=1|r=.3',(s*2.6+q*.45,4,.86),(.03,6.4,.03)) for q in(-1,1)]) for s in(-1,1)]; [shelf(b,'gadget',c,s,s*3.95,.6,8.8,3.1,.62,'#5a3a20|wood',.4,base=1.2) for s in(-1,1)]; counter(b,0,7,2.6,front='#5a3a20|wood'); register(b,.6,7,1.08); [ (b.ball(R.choice(['#b8602a','#1a1a1e','#7a1f1f','#c98a3a']),(x,8.8,1.75),.24,1.1,14), b.ball(R.choice(['#b8602a','#c98a3a']),(x,8.8,2.12),.17,1.1,14), b.box('#3a2214|wood',(x,8.75,2.6),(.07,.05,.9)), b.box('#1a1a1e',(x,8.75,3.08),(.12,.05,.2))) for x in(-2.7,-2,-1.3,1.3,2,2.7)]; [b.cyl('#c9a24a|m=1|r=.2',(x,8.7,2.6),.3,.1,ax='y') for x in(-.4,0,.4)]; [b.box('#1a1a1e',(x,0.2,1.8),(.03,.03,3.6)) for x in()]
  elif k=='burger_joint': c=['#c0202a','#f4f0e6']; room(b,'#c0202a|tile=1.4|t2=f4f0e6|r=.1','#f4ead0','#c9ced6|m=.8|r=.3',trim='#c0202a'); counter(b,0,6.4,6.6,front='#c0202a|r=.25',top='#e8e4da|r=.12'); [stool(b,-2.8+i*.8,5.5,'#c0202a') for i in range(8)]; [b.box('#fff0c8|e=2',(x,8.6,2.95),(1.5,.06,.7)) for x in(-2.4,-.8,.8,2.4)]; [b.box('#3a1a14|e=.2',(x+R.uniform(-.1,.1),8.55,3.16-j*.1),(1.0*R.uniform(.6,1),.02,.035)) for x in(-2.4,-.8,.8,2.4) for j in range(5)]; b.box('#a8aeb6|m=1|r=.3',(0,8.4,.55),(6.6,.8,1.1)); b.box('#c9ced6|m=1|r=.25',(0,8.3,2.3),(4,.9,.35)); [ (b.cyl('#7a3a1c',(x,8.2,1.13),.12,.04)) for x in[-1.4+i*.3 for i in range(10)]]; [ (b.box('#c0202a|r=.25',(s*3.3,y,.5),(1.1,.5,.18)), b.box('#c0202a|r=.25',(s*3.3,y+.28,1.0),(1.1,.14,.9)), b.box('#f4f0e6|r=.2',(s*3.3,y-.62,.76),(1.1,.6,.05)), b.box('#c9ced6|m=1|r=.2',(s*3.3,y-.62,.38),(.08,.08,.76)), b.cyl('#c02020',(s*3.3,y-.6,.88),.035,.18), b.cyl('#ffd23a',(s*3.3+.1,y-.6,.88),.035,.18)) for s in(-1,1) for y in(1.4,3.0,4.6)]; register(b,2.2,6.4,1.08); b.cyl('#ff4a4a|e=12',(0,8.7,3.42),.035,6.6,ax='x')
  elif k=='skate_shop': c=['#d8302a','#1a1a1e','#ffd23a','#2a6ac0','#7ac83a','#f4f0e6','#e8407a','#7a3ac0','#ff8a2a']; room(b,'#a87a48|wood|r=.3','#3a3a40','#c9a878|wood',trim='#1a1a1e',ceil='#2a2a2e'); [fill(b,'decks',c,8.93,z,-3.5,3.5,.1,.92,0) for z in(1.25,2.3)]; [[fill(b,'decks',c,s*3.92,z,3.4,8.6,.1,.92,s) for z in(1.25,2.3)] for s in(-1,1)]; [shelf(b,'boxes',['#f4f0e6','#1a1a1e','#d8302a','#2a6ac0'],s,s*3.95,.5,3.2,2.9,.36,'#8a5a30|wood',.36) for s in(-1,1)]; [rack(b,['#1a1a1e','#d8302a','#f4f0e6','#2a6ac0','#4a4a50'],s*2.1,2,4.4,1.5,ln=.75) for s in(-1,1)]; counter(b,0,6.6,4,front='#26262a|r=.4',top='#8a5a30|wood'); [fill(b,'bottles',['#f4f0e6','#ffd23a','#7ac83a','#ff8a2a'],6.9,1.08,-1.6,-.2,.4,.16,0)]; register(b,1.1,6.6,1.08); table(b,c,0,3,1.4,.8,.7)
  elif k=='candy': c=['#ff4f7a','#ffd23a','#5ad04a','#3aa0ff','#ff8a2a','#a04ae0','#ffffff']; room(b,'#ffffff|tile=1.6|t2=ff8ab0|r=.1','#fff0f4','#8ae0e8',trim='#ff4f7a',lights='#ffffff|e=11'); [shelf(b,'jars',c,s,s*3.95,.6,8.8,3,.52,'#ffffff|r=.25',.36) for s in(-1,1)]; shelf(b,'jars',c,0,8.95,-3.4,3.4,2.5,.52,'#ffffff|r=.25',.36); [ (b.box('#ff4f7a|r=.3',(x,y,.35),(1.4,1.1,.7)), [b.ball(R.choice(c)+'|r=.2',(x+R.uniform(-.6,.6),y+R.uniform(-.45,.45),.74+R.random()*.16),.055,1,8) for _ in range(150)]) for x,y in((0,2.6),(0,4.8),(-1.9,3.7),(1.9,3.7))]; [ (b.cyl('#ffffff',(x,8.7,2.85),.02,.5), b.cyl(q,(x,8.7,3.1),.26,.06,ax='y'), b.cyl('#ffffff',(x,8.66,3.1),.16,.06,ax='y'), b.cyl(q,(x,8.62,3.1),.08,.06,ax='y')) for x,q in zip((-3,-2,-1,0,1,2,3),c)]
  elif k=='perfume_hall': c=['#ffd9a0|r=.05','#e8a8b8|r=.05','#a8d0e8|r=.05','#c9a24a|m=1|r=.2','#d8c8f0|r=.05']; room(b,'#f0ece4|tile=.8|t2=1e1c1c|r=.05','#efe4d0','#f4ead8',trim='#c9a24a|m=1|r=.3'); [ (b.box('#f4ead8|r=.2',(x,y,.45),(1.5,2.0,.9)), b.box('#c9a24a|m=1|r=.25',(x,y,.92),(1.56,2.06,.04)), b.box('#f0f6f8|r=.04',(x,y,.97),(1.5,2.0,.07)), [fill(b,'bottles',c,y+q,1.01,x-.65,x+.65,.3,.3,0) for q in(-.5,.1,.7)]) for x in(-1.7,1.7) for y in(2.2,5.0)]; [shelf(b,'bottles',c,s,s*3.95,.8,8.8,2.8,.5,'#e8dcc0|r=.2',.36) for s in(-1,1)]; [ (b.cyl('#e8dcc8|r=.15',(x,y,1.8),.24,3.6), b.cyl('#c9a24a|m=1|r=.25',(x,y,.12),.32,.24), b.cyl('#c9a24a|m=1|r=.25',(x,y,3.4),.32,.24)) for x in(-3,3) for y in(3.6,7)]; mirror(b,0,8.9,1.8,2.2,2.2); [ (b.cyl('#c9a24a|m=1|r=.2',(0,y,3.3),.02,.6), [b.ball('#fff0d0|e=14',(math.cos(a)*.42,y+math.sin(a)*.42,2.98),.06,1.3,8) for a in[i*.785 for i in range(8)]], b.cyl('#c9a24a|m=1|r=.2',(0,y,2.9),.44,.03)) for y in(2.4,5.4)]; [ (b.box('#c9a24a|m=1|r=.3',(0,7.2,.5),(.8,.5,1.0)), [b.ball(R.choice(['#f4c8d0','#ffffff','#e88aa0']),(R.uniform(-.4,.4),7.2+R.uniform(-.3,.3),1.35+R.random()*.5),.1,1,8) for _ in range(50)])]
  elif k=='food_pizza': food(b,'pizza','#b8241c','#7a1a12',['#e8b030','#b02818','#4a8a2a','#f4e0b0'],['oven','oven','cups','fountain'])
  elif k=='food_cinnamon_rolls': food(b,'cinnamon_rolls','#2f6a78','#5a2f18',['#a8622c','#fff0dc','#c98444','#6a3416'],['oven','cups','fountain'])
  elif k=='food_stirfry': food(b,'stirfry','#1f1c1c','#a8241c',['#4a8a2a','#e86a2a','#c98444','#f4e0b0','#d83a2a'],['wok','wok','cups','fountain'])
  elif k=='food_citrus_drinks': food(b,'citrus_drinks','#f07a14','#1f7a3a',['#ff8a1c','#ffd23a','#ff5a6a','#fff0dc'],['juice','cups','juice','fountain'])
  elif k=='food_tacos': food(b,'tacos','#5a2a7a','#e0761c',['#4a8a2a','#c8402a','#ffd23a','#8a4a24'],['oven','cups','fountain','wok'])
for k in ids:
  bpy.ops.wm.read_factory_settings(use_empty=True); R.seed(k); b=B(); shop(b,k); sc=bpy.context.scene
  for name,(v,f) in b.m.items():
    me=bpy.data.meshes.new('m'); me.from_pydata(v,[],f); me.materials.append(material(name)); o=bpy.data.objects.new('o',me); sc.collection.objects.link(o)
  w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.93,.82,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35
  cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; isf=k.startswith('food'); co.location=(0,-5.2 if isf else -4.4,1.7 if isf else 1.62); co.rotation_euler=(math.pi/2,0,0); cam.sensor_width=36; cam.lens=28 if isf else 26; cam.shift_y=.03
  l=bpy.data.lights.new('f','AREA'); l.energy=160; l.size=5; l.color=(1,.9,.76); lo=bpy.data.objects.new('f',l); lo.location=(0,-2.6,3.3); lo.rotation_euler=(.9,0,0); sc.collection.objects.link(lo)
  sc.render.engine='CYCLES'; P=bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type='METAL'; P.get_devices(); [setattr(d,'use',True) for d in P.devices]; sc.cycles.device='GPU'; sc.cycles.samples=48; sc.cycles.use_denoising=True; sc.cycles.max_bounces=5
  sc.render.resolution_x=1024; sc.render.resolution_y=512; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Base Contrast'; sc.view_settings.exposure=.45; sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=84; sc.render.filepath=OUT+k+'.jpg'; bpy.ops.render.render(write_still=True)
