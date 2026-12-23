// The game's logo and emblem, drawn as vectors: a horseshoe that is also a half-pipe. Original lettering designed by Astra.
const ink='#101220',bone='#fff6da',lime='#c7fa32',blue='#3e42ac'
const letters={
  P:[68,'M0 100V0H52L68 16V53L53 68H26V100ZM26 20V48H40L43 45V23L40 20Z'],
  R:[71,'M0 100V0H53L68 15V50L56 62L72 100H44L31 66H26V100ZM26 20V46H40L43 43V23L40 20Z'],
  O:[71,'M0 84V16L16 0H55L71 16V84L55 100H16ZM26 24V76L30 80H41L45 76V24L41 20H30Z'],
  G:[73,'M0 84V16L16 0H57L73 16V34H46V24L42 20H30L26 24V76L30 80H43L47 76V62H36V43H73V84L57 100H16Z'],
  A:[76,'M0 100L19 0H57L76 100H49L47 82H28L26 100ZM30 62H45L38 20Z'],
  I:[27,'M0 0H27V100H0Z'],
  T:[66,'M0 0H66V23H46V100H20V23H0Z'],
  E:[62,'M0 0H62V21H26V39H56V59H26V79H62V100H0Z'],
  N:[71,'M0 100V0H25L48 50V0H71V100H47L23 48V100Z'],
  Y:[72,'M0 0H27L36 38L46 0H72L49 62V100H23V62Z'],
  H:[72,'M0 0H26V38H46V0H72V100H46V61H26V100H0Z'],
  S:[68,'M0 85V68H26V78L29 81H40L43 78V68L39 64L11 54L1 43V15L16 0H53L67 14V31H42V22L39 19H29L26 22V32L30 36L58 46L68 57V85L53 100H15Z'],
  "'":[20,'M0 0H20V20L9 37H0L5 21H0Z'],' ':[17,'']
}

function path(x,d,c){
  x.fillStyle=c;
  x.fill(new Path2D(d),'evenodd')
}

function word(x,t,a,b,w,h,c,g=6,k=.18){
  let n=-g;
  for(let l of t)n+=letters[l][0]+g
  x.save();
  x.translate(a,b);
  x.transform(w/n,0,-k*h/100,h/100,0,0)
  for(let l of t){
    let [u,d]=letters[l];
    path(x,d,c);
    x.translate(u+g,0)
  }
  x.restore()
}

function shoe(x,a,b,s,c){
  x.save();
  x.translate(a,b);
  x.scale(s,s)
  path(x,'M-94 0H-46V14H-51V28C-51 95 51 95 51 28V14H46V0H94V14H77V30C77 132 -77 132 -77 30V14H-94Z',c)
  for(let i of [-1,1])for(let j of [0,1,2]){
    x.save();
    x.translate(0,30);
    x.rotate(i*j*.51);
    if(x.globalCompositeOperation==='destination-out')x.globalCompositeOperation='source-over'
    x.fillStyle=ink;
    x.fillRect(i*64-4,-5,8,11);
    x.restore()
  }x.restore()
}

function fade(x,h,colors){
  const f=x.createLinearGradient(0,0,0,h)
  colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));
  return f
}

function hero(x,t,a,w,green){
  x.save();
  x.translate(a,119);
  x.transform(w/(t==='PRO'?222:400),0,-.29,1.54,0,0)
  for(let l of t){
    let [u,d]=letters[l],p=new Path2D(d)
    x.save();
    x.translate(0,6);
    path(x,d,green?'#407d31':'#606190');
    x.restore()
    path(x,d,fade(x,100,green?['#edff84','#ceff39','#a3e916']:['#fffef5',bone,'#d8cfbb']))
    // Fade a regular halftone screen into the lower faces.
    if (Math.abs(x.getTransform().a)>0.8) {
      x.save();
      x.clip(p,'evenodd');
      x.fillStyle='#10122030'
      for(let j=60;j<100;j+=3)for(let i=(j%2)*1.5;i<u;i+=3){
        x.beginPath();
        x.arc(i,j,(j-59)*.027,0,7);
        x.fill()
      }
      x.restore()
    }
    facets(x,d);
    x.translate(u+6,0)
  }
  x.restore()
}

export function drawLogo(x,w,h,sticker=false){
  x.save();
  x.scale(w/900,h/420);
  x.transform(1,-.055,0,.98,0,34)
  let d='M23 312L61 95H164L216 32H782L770 95H876L838 312H581L503 378H369L302 312Z'
  x.lineJoin="miter";
  x.miterLimit=5
  if(!sticker)for(let [n,c] of [[29,ink],[21,bone],[11,blue]]){
    x.lineWidth=n;
    x.strokeStyle=c;
    x.stroke(new Path2D(d))
  }
  path(x,d,ink)
  if(sticker)x.globalCompositeOperation="destination-out"
  word(x,"TONY HORSE'S",216,48,529,58,bone,10)
  if(sticker){
    word(x,'PRO',79,119,252,154,bone,6,29/154)
    word(x,'GAITER',356,119,491*405/400,154,bone,6,29/154)
  }else {
    hero(x,'PRO',79,252,false);
    hero(x,'GAITER',356,491,true)
  }
  shoe(x,440,292,.69,lime)
  path(x,'M56 292H396V301.66H54ZM483 292H819L816 301.66H483Z',lime)
  x.restore()
}

export function drawMark(x,s){
  x.save();
  x.scale(s/200,s/200);
  
  x.transform(1,-.055,0,1,0,6)
  let d='M10 114L27 17H189L174 115L145 177L99 189L46 172Z'
  x.strokeStyle=bone;
  x.lineWidth=8;
  x.stroke(new Path2D(d));
  path(x,d,ink)
  word(x,'P',44,30,59,77,bone);
  word(x,'G',109,30,62,77,lime)
  shoe(x,95,115,.63,lime);
  x.restore()
}
// Intersect inset edges to get a continuous chamfer around each contour.

function facets(x,d){
  for(const contour of d.split('M').slice(1)){
    let a=0,b=0
    let pts=contour.match(/[LHV]?[0-9 ]+/g).map(s=>{
      if(s.startsWith('H'))a=+s.slice(1)
      else if(s.startsWith('V'))b=+s.slice(1)
      else [a,b]=s.replace('L','').split(' ').map(Number)
      return [a,b]
    })
    let n=pts.length
    let normals=pts.map(([a,b],i)=>{
      let [u,v]=pts[(i+1)%n],r=Math.hypot(u-a,v-b)
      return [(b-v)/r,(u-a)/r]
    })
    let inset=pts.map(([a,b],i)=>{
      let [u,v]=normals[i],[j,k]=normals[(i+n-1)%n],r=2.8/(1+u*j+v*k)
      return [a+(u+j)*r,b+(v+k)*r]
    })
    pts.forEach((p,i)=>{
      let j=(i+1)%n,[u,v]=normals[i],light=u*.55+v
      path(x,'M'+[p,pts[j],inset[j],inset[i]].join('L')+'Z',light>0?'rgba(255,255,255,'+light*.73+')':'rgba(18,20,52,'+(-light*.31)+')')
    })
  }
}
