// A timber siege horse. The hull rides on the spine, with hinged knees and
// individual wheeled feet so the normal hoof planting and tricks still work.
import * as THREE from 'three';
import { Kit } from '../core/kit.js';
const wood = [0xb16b36,0x935126,0xc48546,0x97542b,0xbd773c,0x9e602f];
const dark = 0x502a1b, iron = 0x353031, rope = 0xe1bb7e, bronze = 0xdba557, red = 0x922e20;
const pi = Math.PI, sides = [-1,1], across = [0,0,pi/2];
const timber = i => wood[Math.abs(i)%wood.length];
const mid = (a,b) => a.map((x,i) => (x+b[i])/2);

// A rectangular beam running between two points in a side elevation.
function beam(k, a, b, width, depth, color) {
  const angle = Math.atan2(b[2]-a[2],b[1]-a[1]);
  k.box(width,Math.hypot(b[1]-a[1],b[2]-a[2]),depth,color,mid(a,b),[angle,0,0]);
}

function stud(k,x,y,z,r=.013) {
  k.cyl(r,r,.017,bronze,[x,y,z],across,8);
}

// Horizontal planks with short, broken grain strokes and staggered end joints.
function plank(k, s, x, y, z, length, h, i) {
  k.box(.047,h-.005,length,timber(i),[s*x,y,z]);
  for(let j=0;j<4;j++) {
    const len = length*(.12+.23*Math.abs(Math.sin(i*23+j)));
    k.box(.002,.002+j*.0007,len,j===1?0xd29557:0x703918,
      [s*(x+.024),y+h*(j-1.5)*.19,z+(length-len)*.46*Math.sin(i*42+j*4)],[.008*Math.sin(j+i),0,0]);
  }
}

function hull(k) {
  // The ports look into a dark hold. The boarding door is on the left flank.
  k.box(.49,.63,1.22,0x211712,[0,1.21,-.095]);
  const rows = [[.814,.216,.60],[.91,.276,.68],[1.006,.314,.731],[1.102,.34,.76],[1.198,.345,.77],[1.294,.345,.77],[1.39,.323,.746],[1.486,.284,.7],[1.582,.21,.6]];
  for (const s of sides) {
    rows.forEach(([y,x,l],i) => {
      const z = -.092;
      if (i === 5) {
        for (let j=0;j<5;j++) plank(k,s,x,y,z+(j-2)*.32,j === 0 || j === 4 ? .26 : .16,.096,i+j);
      } else {
        const seam = i%2 ? .18 : -.23;
        plank(k,s,x,y,z+(seam-l)/2,l+seam-.003,.096,i);
        plank(k,s,x,y,z+(seam+l)/2,l-seam-.003,.096,i+2);
      }
      for (const e of sides) k.box(x,.093,.05,timber(i+1),[s*x*.5,y,z+e*l]);
    });
    for (const z of [-.738,-.41,.226,.55]) {
      const path = rows.slice(1,-1).map(([y,x])=>[s*(x+.04),y,z]);
      for (let i=1;i<path.length;i++) beam(k,path[i-1],path[i],.039,.053,dark);
      for (const i of [1,3,5]) stud(k,s*(Math.abs(path[i][0])+.022),path[i][1],z);
    }
    for(const y of [.962,1.443]) k.box(.037,.045,1.41,iron,[s*.334,y,-.09]);
    // Painted running triangles on the upper sheer.
    k.box(.035,.09,1.34,red,[s*.318,1.493,-.09]);
    for (let j=0;j<13;j++) k.slab([[-.042,-.028],[.042,-.028],[0,.028]],.006,bronze,
      [s*.338,1.495,-.69+j*.1],[0,pi/2,0]);
    // Hinged, cross-framed hatch above the ladder.
    for (let i=0;i<5;i++) k.box(.023,.235,.045,timber(i),[s*.38,1.32,-.19+i*.049]);
    for (const y of [1.25,1.4]) {
      k.box(.016,.022,.238,iron,[s*.399,y,-.092]);
      stud(k,s*.413,y,-.177,.01);
    }
    k.torus(.027,.006,bronze,[s*.415,1.315,-.026],[0,pi/2,0]);
    for (const z of [-.22,.036]) {
      k.box(.036,.55,.033,timber(2),[s*.405,1.047,z]);
      for(const y of [.81,1.23]) stud(k,s*.425,y,z);
    }
    for(let j=0;j<5;j++) k.box(.035,.026,.29,rope,[s*.416,.83+j*.096,-.092]);
    for (const z of [-.582,.388]) {
      beam(k,[s*.391,1.004,z-.12],[s*.391,1.22,z+.12],.035,.038,dark);
      beam(k,[s*.392,1.22,z-.12],[s*.392,1.004,z+.12],.034,.038,dark);
      stud(k,s*.417,1.112,z,.022);
    }
  }
  for (let i=-2;i<=2;i++) k.box(.089,.052,1.24,timber(i+1),[i*.092,1.651,-.09]);
  k.box(.52,.1,1.4,dark,[0,.777,-.09]);
}

function neck(k,a,b,start,end,n) {
  const angle=Math.atan2(b[2]-a[2],b[1]-a[1]), length=Math.hypot(b[2]-a[2],b[1]-a[1]);
  k.at(mid(a,b),[angle,0,0],()=>{
    for(let i=0;i<n;i++) {
      const t=i/(n-1), y=((i+.5)/n-.5)*length, d=start*(1-t)+end*t;
      k.box(d*.69,length/n-.004,d,timber(i+1),[0,y,-.04]);
      k.box(.105,length/n*.95,.16,red,[0,y,-.127-d/2]);
      k.box(.112,length/n*.94,.037,dark,[0,y,-.22-d/2]);
      for(const s of sides) stud(k,s*d*.35,y,.5*d-.08,.011);
    }
    for(const s of sides) beam(k,[s*(start*.35+.009),-length*.5,-.097],[s*(end*.35+.009),length*.5,-.097],.034,.065,dark);
  });
}

function head(k) {
  // Chamfered cheek blocks, tapered muzzle and an ancient painted eye.
  for (const s of sides) {
    const rot=[0,pi/2,0];
    k.slab([[.128,-.014],[.102,.137],[-.113,.174],[-.49,.081],[-.552,.006],[-.512,-.088],[-.24,-.059],[-.066,-.16],[.083,-.14]],
      .122,timber(2),[s*.062,0,0],rot);
    for(let j=0;j<4;j++) {
      const length=[.21,.35,.6,.43][j];
      k.box(.009,.008,length,dark,[s*.126,-.095+j*.061,length/2-.103],[.066,0,0]);
    }
    k.slab([[.1,.045],[-.09,.126],[-.257,.081],[-.157,-.013],[-.03,-.074]],.02,red,[s*.135,0,0],rot);
    k.cyl(.068,.068,.019,bronze,[s*.151,.045,.112],across,18);
    k.cyl(.047,.047,.023,iron,[s*.163,.045,.112],across,18);
    stud(k,s*.179,.045,.115,.019);
    k.slab([[0,0],[.137,.144],[.096,-.069]],.055,dark,[s*.087,.154,.009],rot);
    k.box(.021,.061,.13,dark,[s*.137,0,.453],[.21,0,0]);
    k.cyl(.023,.023,.021,iron,[s*.143,.006,.483],across,10);
    k.torus(.066,.01,bronze,[s*.14,-.096,.425],rot);
  }
  k.box(.286,.196,.04,iron,[0,.012,.345],[.03,0,0]);
  for(let j=0;j<4;j++) k.box(.285,.191,.012,rope,[0,.009,.316+j*.013]);
  for(let j=0;j<5;j++) k.box(.103,.1+.027*j,.082,red,[0,.17-j*.022,.033-j*.071],[.18,0,0]);
  k.box(.116,.045,.348,dark,[0,.12,-.099],[-.36,0,0]);
}

export function trojan(part,J) {
  part('spine',hull);
  part('chest',k=>neck(k,[0,1.225,.458],J.neck1,.675,.56,3));
  part('neck1',k=>{
    neck(k,J.neck1,J.neck2,.58,.402,5);
    k.at(mid(J.neck1,J.neck2),[.68,0,0],()=>{
      for (let j=0;j<4;j++) k.box(.42,.014,.59,rope,[0,j*.017,-.042]);
    });
  });
  part('neck2',k=>neck(k,J.neck2,J.head,.402,.314,4));
  part('head',k=>k.at(J.head,[.35,0,0],()=>head(k)));
  part('jaw',k=>k.at(J.head,[.35,0,0],()=>k.box(.216,.059,.416,dark,[0,-.126,.292],[-.031,0,0])));
  for (const s of sides) {
    const side=s>0?'L':'R';
    for (const type of ['h','f']) {
      const last = type==='f'?3:4, l=type+side;
      for(let i=1;i<=last;i++) part(l+i,k=>{
        const a=J[l+i], b=[...J[l+(i+1)]], w=i === 1 ? .161 : .121;
        if(i===last) b[1]=.116;
        beam(k,a,b,w,w,timber(i));
        if (i === last) k.cyl(.033,.033,.18,iron,[b[0]+s*.04,.165,b[2]],across,10);
        for(const q of [-1,1]) beam(k,[a[0]+q*w*.28,...a.slice(1)],[b[0]+q*w*.28,...b.slice(1)],.01,w+.004,dark);
        k.cyl(w*.64,w*.64,w+.044,iron,a,across,12);
        stud(k,a[0]+s*(w/2+.03),a[1],a[2],.032);
        if(i<last) for(let j=0;j<4;j++) {
          const t=.68+j*.064;
          k.cyl(w*.76,w*.76,.017,rope,a.map((v,i)=>v+(b[i]-v)*t),[Math.atan2(a[2]-b[2],a[1]-b[1]),0,0],12);
        }
      });
    }
  }
  // Carved tail made of staggered slats bound at the base.
  part('root',k=>{
    for(let i=-2;i<=2;i++) {
      const a=[i*.042,1.504,-.738], b=[i*.055,1.38,-1.131+Math.abs(i)*.035];
      beam(k,a,b,.04,.122,timber(i+3));
      beam(k,b,[i*.069,.74+.08*Math.abs(i),-1.265+Math.abs(i)*.025],.048,.105,timber(i+2));
    }
    for(let i=0;i<4;i++) k.box(.284,.016,.168,rope,[0,1.296-i*.02,-1.131]);
  });
}

let wheel;
function wheelGeometry() {
  const k=new Kit();
  k.torus(.144,.021,iron,[0,0,0],[0,pi/2,0]);
  k.torus(.125,.02,timber(2),[0,0,0],[0,pi/2,0]);
  for(let j=0;j<5;j++) k.box(.032,.026,.26,timber(j),[0,0,0],[j*pi/5,0,0]);
  k.cyl(.052,.052,.102,dark,[0,0,0],across);
  k.cyl(.032,.032,.115,bronze,[0,0,0],across,10);
  return k.geometry();
}
export function wheels(h) {
  wheel ||= wheelGeometry();
  const meshes = ['fL','fR','hL','hR'].map(l=>{
    const w=new THREE.Mesh(wheel,h.hardSurface);
    w.name='Chariot wheel';
    w.castShadow=w.receiveShadow=true;
    w.position.copy(h.hoofLocal[l]);
    w.position.y+=.165;
    w.position.x+=l[1] === 'L' ? .106 : -.106;
    return h.attach(l+(l[0]==='f'?3:4),w);
  });
  const p = new THREE.Vector3(), prev = new THREE.Vector3(), dir = new THREE.Vector3();
  let ready=false;
  return { tick() {
    h.group.getWorldPosition(p);
    h.group.getWorldDirection(dir);
    const distance=prev.sub(p).dot(dir);
    if(ready && Math.abs(distance)<1) for(const w of meshes) w.rotation.x-=distance/.165;
    prev.copy(p);
    ready=true;
  }, dispose() {} };
}
