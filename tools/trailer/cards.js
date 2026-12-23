import '/src/ui/fonts.js'

const c = document.querySelector('canvas').getContext('2d')
const ink='#101022', lime='#c7fa32', paper='#fff7df', red='#e52132', gold='#ffce38'
const A='Anton', B='Black Ops One', M='Permanent Marker', D='Barlow Condensed', S='Georgia', W='Rubik Wet Paint'
const assets={}
const sources={logo:'/docs/logo.png', glue:'/brands/elmares.png', grip:'/ui/skin/grip.jpg', shoe:'/ui/skin/shoe.svg'}
window.ready=Promise.all([
  ...Object.entries(sources).map(([key,url])=>{
    const img=assets[key]=new Image()
    img.src=url
    return img.decode()
  }),
  ...[A,B,M,D,W].map(f=>document.fonts.load((f===D?'700 ':'')+'160px "'+f+'"')),
  document.fonts.load('500 30px "Barlow Condensed"')
]).then(()=>document.fonts.ready).then(()=>undefined)

const cards=window.CARDS={}
const draw={}
function card(id,secs,clear,fn){
  cards[id]={secs,clear}
  draw[id]=fn
}
let seed
function rand(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296 }
window.seek=(id,t)=>{
  c.reset()
  seed=813
  draw[id](Math.max(0,Math.min(t,cards[id].secs)))
}

function at(x,y,deg,fn,scale=1){
  c.save()
  c.translate(x,y)
  c.rotate(deg*Math.PI/180)
  c.scale(scale,scale)
  fn()
  c.restore()
}
function rect(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(x-w/2,y-h/2,w,h)
}
function path(points,color,stroke,width=1){
  c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  c.closePath()
  if(color){c.fillStyle=color;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function circle(x,y,r,color){
  c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fillStyle=color; c.fill()
}
function gloss(y,h,colors){
  const g=c.createLinearGradient(0,y-h/2,0,y+h/2)
  colors.forEach((col,i)=>g.addColorStop([0,.46,.51,.84,1][i],col))
  return g
}
const silver=['#fff','#dbe8fa','#8492ad','#fff','#a3aec7']
const acid=['#faffaa','#d6ff44','#a7db0a','#c9ff21','#77a308']
const brass=['#fff7bb','#ffd24e','#be6d13','#ffe68a','#db9530']
// Position by visible glyph bounds, including punctuation and marker overhang.
function type(s,x,y,w,h,color=paper,font=A,edge=0,outline=ink,slant=0,spacing=0){
  c.save()
  c.font=(font===D||font===S?'700 ':'')+'160px "'+font+'"'
  c.letterSpacing=spacing+'px'
  const m=c.measureText(s)
  const sx=w/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft)
  const sy=h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
  c.translate(x,y); c.transform(sx,0,-slant*sy,sy,0,0)
  const X=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2
  const Y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
  if(edge){
    c.lineJoin='round'; c.lineWidth=edge*2/Math.min(sx,sy); c.strokeStyle=outline
    c.strokeText(s,X,Y)
  }
  c.fillStyle=Array.isArray(color)?gloss(0,h/sy,color):color
  c.fillText(s,X,Y)
  c.restore()
}
function hero(s,x,y,w,h,color=silver,font=A,slant=.13){
  type(s,x+6,y+12,w,h,ink,font,15,ink,slant)
  type(s,x,y,w,h,color,font,10,ink,slant)
}
function tear(x,y,w,h,color){
  const pts=[]
  for(const side of [-1,1]){
    for(let i=0;i<=160;i++)pts.push([x+side*w*(.5-i/160),y+side*h/2+rand()*9+5*Math.sin(i*.38)])
    for(let i=0;i<30;i++)pts.push([x-side*w/2+(rand()-.5)*Math.min(17,w*.08),y+side*h*(.5-i/30)])
  }
  path(pts,color)
}
function texture(amount=.15){
  c.save()
  c.resetTransform()
  c.globalCompositeOperation='source-atop'
  c.globalAlpha=amount
  c.drawImage(assets.grip,0,0,1920,1080)
  c.globalAlpha=amount*1.4
  for(let i=0;i<4600;i++){
    const x=rand()*1920,y=rand()*1080
    rect(x,y,rand()**7*18+1,rand()*3,i%2?'#fff':'#000')
  }
  c.restore()
}
function dots(x,y,w,h,color){
  for(let j=0;j<h;j+=13)for(let i=0;i<w;i+=13)
    circle(x+i+(j%26)/2,y+j,6*(1-j/h),color)
}
function burst(x,y,color,n=32){
  for(let i=0;i<n;i++)at(x,y,i*360/n,()=>path([[0,0],[2300,-100],[2300,100]],color))
}
function star(x,y,r,color,n=5,inner=.46){
  path(Array.from({length:n*2},(_,i)=>{
    const a=i*Math.PI/n, d=r*(i%2?inner:1)
    return [x+Math.sin(a)*d,y-Math.cos(a)*d]
  }),color)
}
function stripes(x,y,n,h,color){
  for(let i=0;i<n;i++,x+=38)path([[x,y],[x+21,y],[x+21-h*.4,y+h],[x-h*.4,y+h]],color)
}
function stamp(s,x,y,w,h,angle,color=red,bg=paper){
  at(x,y,angle,()=>{
    rect(5,9,w+20,h+20,ink)
    rect(0,0,w+16,h+16,bg)
    rect(0,0,w,h,color)
    rect(0,0,w-16,h-16,bg)
    type(s,0,0,w*.88,h*.62,color,B)
  })
}
function shake(t){
  const k=[1,-.68,.39,-.19][Math.floor(t*30)]||0
  c.translate(14*k,12*Math.abs(k))
  c.rotate(-.007*k)
}
card('presents',2.2,false,t=>{
  rect(960,540,1920,1080,'black')
  c.globalAlpha=Math.min(1,t*2.7,(2.2-t)*3)
  type('PAT EASON PRESENTS',960,540,650+t*18,31,'#eeeae2','Times New Roman',0,ink,0,44)
})
card('notactual',3,true,()=>{
  type('Not actual gameplay. The horse is actual size.',960,970,534,28,'white',D,3,'#000b')
})
card('actual',3,true,t=>{
  at(960,871,-3,()=>{
    shake(t)
    rect(0,0,408,64,ink)
    rect(0,0,400,56,paper)
    rect(0,0,394,50,ink)
    type('ACTUAL GAMEPLAY. We checked.',0,0,368,28,'white',D)
  })
  texture(.19)
})

function feature(name,x,y,angle,fn){
  card('f_'+name,1.4,true,t=>{
    at(x,y,angle,()=>{shake(t);fn(t)})
    texture(.115)
  })
}
feature('board',960,570,-6,()=>{
  tear(-145,-151,1140,207,ink)
  type('THE HORSE',-243,-154,830,151,paper,B,0,ink,.12)
  at(412,-139,6,()=>{
    tear(0,0,404,149,red)
    type('IS THE',0,0,341,98,paper,M)
  })
  tear(0,85,1508,285,lime)
  type('SKATEBOARD',0,85,1412,233,ink,A,0,ink,.12)
  stripes(404,230,8,40,ink)
})
feature('stages',944,634,-4,()=>{
  path([[-685,-130],[810,-130],[716,158],[-685,158]],ink,paper,9)
  stripes(-220,164,24,37,lime)
  path([[-783,-240],[-545,-299],[-246,-228],[-305,157],[-564,275],[-770,141]],'#303fb0',ink,30)
  c.strokeStyle=paper;c.lineWidth=8;c.stroke()
  hero('8',-530,-20,277,397,acid,B)
  hero('STAGES',222,0,967,205)
})
feature('physics',960,524,4,()=>{
  // A chalk trajectory and its landing point.
  c.setLineDash([18,15])
  c.beginPath();c.moveTo(-776,105);c.quadraticCurveTo(-482,-687,661,-187)
  c.lineWidth=15;c.strokeStyle=ink;c.stroke();c.lineWidth=8;c.strokeStyle=paper;c.stroke();c.setLineDash([])
  path([[612,-235],[691,-176],[591,-167],[635,-191]],paper,ink,5)
  at(-380,-114,-11,()=>{
    tear(0,0,570,218,lime)
    type('REAL',0,0,493,155,ink,M)
  })
  hero('HORSE',283,-102,723,164,silver,B)
  hero('PHYSICS',0,154,1230,259,'#ffb51b',W,0)
})
feature('online',984,547,-3,()=>{
  at(0,0,0,()=>{
    c.transform(1,0,-.22,1,0,0)
    rect(-170,-118,1050,198,ink)
    rect(0,112,1390,273,ink)
    rect(0,108,1360,242,gloss(108,242,['#5366de','#3745aa','#182073','#3542a1','#14155a']))
    for(let i=0;i<4;i++)rect(425+i*60,-40-i*23,41,40+i*46,lime)
  })
  type('UP TO',-514,-118,207,78,paper,B,0,ink,.18)
  type('8',-283,-118,146,164,lime,A,0,ink,.18)
  type('HORSES',85,-118,534,127,paper,A,0,ink,.18)
  hero('ONLINE',-18,100,1124,180,acid,B,.21)
})
feature('create',949,571,-5,()=>{
  const letters='CREATE-A-HORSE'
  ;[...letters].forEach((s,i)=>{
    const h=[208,257,220,282,228][i%5]
    at((i-6.5)*114,13*Math.sin(i*3.5),[3,-3,2,-2,0][i%5],()=>{
      const bg=[paper,ink,lime,red][i%4]
      rect(3,12,110,h,ink)
      tear(0,0,106,h,bg)
      type(s,0,0,76,s==='-'?29:h*.71,i%2?paper:ink,[A,B,M,A][i%4])
    })
  })
})
feature('songs',969,571,-8,t=>{
  circle(-425,-45,316,ink)
  for(let r=180;r<310;r+=8){c.beginPath();c.arc(-425,-45,r,0,7);c.strokeStyle='#454357';c.lineWidth=2;c.stroke()}
  circle(-425,-45,167,red)
  hero('42',-425,-61,425,288,acid,B)
  hero('SONGS',268,-48,908,230)
  if(t<82/60)return // the narrator gets there first
  const k=1+.5*Math.max(0,1-(t-82/60)*15)
  tear(240,166,922*k,110*k,lime)
  type('(all of them about horses)',240,166,837*k,67*k,ink,M)
})
feature('ponies',960,540,-10,()=>{
  stamp('NO PONIES',0,0,1420,344,0,'#c71328')
  dots(-696,-159,1390,65,'#6e08132d')
})

function review(n,bg,fn){
  card('r'+n,1.5,false,t=>{
    rect(960,540,1920,1080,bg)
    at(960,540,0,()=>{c.translate(-960,-540);fn(t)},1+.018*t)
    texture(n===7?.075:.12)
  })
}
function plate(s,x,y,w){
  at(x,y,0,()=>{
    c.transform(1,0,-.2,1,0,0)
    rect(6,9,w,113,ink)
    rect(0,0,w,112,gloss(0,112,silver))
    rect(0,0,w-13,99,gloss(0,99,['#56577d','#29294d','#0a0920','#262448','#111123']))
    type(s,0,0,w-93,52,silver,B)
  })
}
review(1,'#283598',()=>{
  burst(960,530,'#414abf',26)
  dots(0,0,1920,500,'#0c123d88')
  at(960,534,-5,()=>{
    for(let i=-2;i<=2;i++)star(i*124,-343+i*i*13,62,gold)
    hero('“FINALLY, KNEES.”',0,-86,1554,244,silver)
    hero('11/10',0,206,577,202,acid,B)
    stripes(-707,175,9,65,lime);stripes(410,175,9,65,lime)
  })
  plate('HOOF & CONTROLLER',960,939,735)
})
review(2,'#ffb82c',()=>{
  dots(0,0,1920,750,'#cb4d15aa')
  at(960,500,3,()=>{
    tear(0,0,2170,490,paper)
    tear(0,0,2150,448,ink)
    type('“MY VET SAYS',-90,-111,1103,154,paper,B)
    type('THIS IS IMPOSSIBLE.”',15,95,1512,171,lime,A,0,ink,.1)
  })
  for(let i=-2;i<=2;i++)at(960+i*173,152,-i*5,()=>c.drawImage(assets.shoe,-77,-77,154,154))
  type('STABLE GAMER',960,866,747,93,ink,A,0,ink,.17)
  type('M O N T H L Y',960,966,456,39,ink,B)
})
review(3,'#efe3c3',()=>{
  const brown='#3b201c'
  for(const y of [88,235,247,860,875,986])rect(960,y,1660,y===235||y===875?9:3,brown)
  type('The Weekend Farrier',960,163,1120,96,brown,S)
  for(const x of [250,1670])star(x,162,43,brown)
  type('“I HAVE SOME',702,447,1080,148,brown,S)
  type('QUESTIONS.”',702,660,1090,175,brown,S)
  at(1552,548,-12,()=>{
    circle(0,0,224,'#a62b20');circle(0,0,213,paper);circle(0,0,207,'#a62b20')
    type('9.5',0,0,314,165,paper,M)
  })
  for(let i=0;i<4;i++)for(let j=0;j<9;j++)rect(345+i*410,901+j*8,330+rand()*50,4,'#55342985')
})
review(4,'#83ffd1',()=>{
  burst(440,519,'#c7ffe4',23)
  for(let i=0;i<85;i++)star(rand()*1920,rand()*1080,rand()*29,'#fff9',4,.25)
  at(456,514,-7,()=>c.drawImage(assets.glue,-357,-357,714,714))
  at(1299,503,-5,()=>{
    hero('“IT REALLY',0,-218,835,149,paper,A,0)
    hero('STICKS',0,0,863,211,'#ff2982',W,0)
    hero('WITH YOU.”',0,218,871,151,paper,A,0)
  })
  stamp('A PAID SPONSOR',960,941,640,92,-1,ink,paper)
})
review(5,'#101125',()=>{
  for(let j=0;j<1080;j+=6)rect(960,j,1920,2,'#45458255')
  at(0,0,0,()=>{
    c.transform(1,0,-.3,1,0,0)
    stripes(470,132,37,40,lime)
    stripes(720,906,37,40,lime)
  })
  type('“400 HOURS PLAYED.',960,345,1440,169,silver,B,0,ink,.11)
  type('I AM A HORSE.”',960,593,1528,235,acid,A,0,ink,.11)
  circle(662,814,45,lime)
  path([[634,812],[646,802],[660,819],[681,788],[693,798],[662,840]],ink)
  type('VERIFIED HORSE',1025,814,536,55,paper,D,0,ink,0,15)
})
review(6,'#ffbbdc',t=>{
  dots(0,0,1920,1080,'#d5459755')
  for(let i=0;i<30;i++)star(rand()*1920,rand()*1080,rand()*72,'#fff9',4,.23)
  type('Pony Weekly',960,175,841,142,'#b11778',S,10,'white',.15)
  at(960,528,-3,()=>{
    tear(0,0,2060,349,'#5c134f')
    type('“0/10. RUDE TO PONIES.”',0,0,1573,191,paper,A)
  })
  if(t>=.4)at(1280,839,-9,()=>{
    shake(t-.4)
    stamp('SUE US',0,0,710,182,0,'#c21528')
  })
})
review(7,'#090712',()=>{
  const glow=c.createRadialGradient(960,500,0,960,500,930)
  glow.addColorStop(0,'#493021');glow.addColorStop(1,'#090712')
  rect(960,540,1920,1080,glow)
  for(let i=0;i<470;i++)circle(rand()*1920,rand()*1080,rand()**4*4,'#ffce7180')
  const metal=gloss(527,835,brass)
  for(const side of [-1,1]){
    c.save();c.translate(960,0);c.scale(side,1)
    c.beginPath();c.moveTo(295,924);c.bezierCurveTo(760,873,933,438,648,137)
    c.lineWidth=7;c.strokeStyle=metal;c.stroke()
    for(let i=1;i<=15;i++){
      const u=i/16,v=1-u
      const x=295*v**3+3*760*v*v*u+3*933*v*u*u+648*u**3
      const y=924*v**3+3*873*v*v*u+3*438*v*u*u+137*u**3
      for(const d of [-1,1])at(x,y,-7-131*u+34*d,()=>{
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(48,-37,114,0);c.quadraticCurveTo(47,28,0,0)
        c.fillStyle=gloss(0,46,brass);c.fill()
      })
    }
    c.restore()
  }
  star(960,196,69,gold)
  type('NEIGH',960,420,1050,222,brass,S)
  type('OF THE YEAR',960,656,1021,113,paper,S)
  type('AN AWARD WE MADE UP',960,835,637,42,paper,D,0,ink,0,22)
})
review(8,'#ece4cc',()=>{
  for(let y=30;y<1080;y+=88)rect(960,y,1920,3,'#8db1c5')
  rect(211,540,4,1080,'#e28c88')
  for(let y=140;y<1000;y+=370)circle(80,y,29,ink)
  at(1010,517,-4,()=>{
    type('“HE SHOULD',-66,-151,1168,193,'#202159',M)
    type('CALL MORE.”',55,87,1222,201,'#202159',M)
    path([[-285,241],[475,200],[510,208],[-290,259]],red)
    type('— the developer’s mum',199,329,808,68,'#202159',M)
  })
})
card('rating',2.4,false,()=>{
  rect(960,540,1920,1080,ink)
  dots(0,0,1920,670,'#7278cc55')
  at(960,540,-2,()=>{
    tear(0,0,1590,807,paper)
    tear(0,-87,1545,588,lime)
    stripes(-685,-307,10,60,ink);stripes(374,-307,10,60,ink)
    type('STABLE RATING:',0,-277,625,66,ink,B)
    type('HIGH IN FIBER.',0,-25,1361,292,ink,A,0,ink,.1)
    type('Contains strong language towards ponies.',0,303,1400,85,ink,D)
  })
  texture(.14)
})
card('end',9,true,t=>{
  function slam(start,y,fn){
    if(t<start)return
    const k=Math.max(0,1-(t-start)*5)
    at(1315,y,-2*k,fn,1+.075*k*k*Math.cos(7*k))
  }
  slam(.3,288,()=>c.drawImage(assets.logo,-445,-208,890,416))
  slam(3.12,577,()=>hero('OUT NOW',0,0,836,151,acid,B))
  if(t>=4){
    type('PLAY IT FREE IN YOUR BROWSER',1315,731,757,46,paper,D,4,ink,0,12)
    rect(1315,819,944,106,lime)
    type('apps.pateason.dev/tony-horse',1315,819,875,75,ink,D)
  }
  if(t>=4.8)type('A GAME BY PAT EASON',1315,933,553,39,paper,B,3)
  if(t>=5.3)type('Horse sold separately. Ponies not included, on purpose. No horses were turned into anything during development.',1315,1003,945,22,'#eeeef2',D,2)
})
