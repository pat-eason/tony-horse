import * as THREE from 'three';
import { Kit } from '../core/kit.js';

const bone = 0xefdcb5, ivory = 0xfff0cc, joint = 0xbd966c;
const steel = 0x354257, rim = 0x75859b, gold = 0xe8ac4b;
const pi = Math.PI, sides = [-1, 1];
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// Flared ends, narrow shaft and a slight bow. Rings share normals along the shaft.
function shaft(k, a, b, r, bow = 0) {
  const axis = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
  const u = new THREE.Vector3(1, 0, 0).cross(axis).normalize();
  const v = new THREE.Vector3().crossVectors(axis, u);
  const rows = [[0,.75],[.05,1.1],[.16,.72],[.47,.54],[.8,.62],[.94,1],[1,.85]];
  k.grid(rows.map(([t, w]) => Array.from({ length: 9 }, (_, i) => {
    const angle = i * 2 * pi / 9;
    const p = new THREE.Vector3(...lerp(a,b,t));
    p.z += bow * Math.sin(pi * t);
    return p.addScaledVector(u, r*w*Math.cos(angle)).addScaledVector(v, r*w*Math.sin(angle)).toArray();
  })), i => i === 0 || i === 6 ? joint : i === 3 ? ivory : bone, { wrap: true, cap: true });
}

function vertebrae(k, a, b, count, radius, end, spines = 0) {
  for (let i = 0; i < count; i++) {
    const p = lerp(a,b,i/count), q = lerp(a,b,(i+1)/count);
    const r = radius + (end-radius)*i/count;
    shaft(k,p,q,r);
    const [x,y,z] = lerp(p,q,.45);
    if (spines) {
      k.box(r*3.3, r*.54, r*.84, bone, [x,y,z], [.18,0,0]);
      k.tube([[x,y,z],[x,y+spines,z-.035]], r*.54, ivory, 2, 0, r*.26);
    }
  }
}

export function knight(part, J) {
  // Lateral proportions from the Kentucky Horse Council's Equine Skeletal Structure.
  part('spine', k => {
    vertebrae(k,[0,1.42,-.56],[0,1.43,-.34],6,.044,.042,.066);
    vertebrae(k,[0,1.43,-.34],[0,1.45,.53],18,.041,.045,.115);
    k.tube([[0,.91,-.04],[0,.865,.28],[0,.96,.54],[0,1.15,.63]],.034,joint,12,0,.049);
    for (const s of sides) {
      // Costal arch joins the shorter trailing ribs to the sternum.
      k.tube([[0,.9,.07],[s*.115,.92,-.09],[s*.19,1.04,-.29],[s*.17,1.21,-.43]],.017,joint,14,0,.01);
      for (let i = 0; i < 18; i++) {
        const t = i/17, z = .516 - .835*t, sweep = Math.sin(pi*t);
        const w = .135 + .167*sweep + .04*t;
        const y = .885 + .07*(1-t)**5 + .305*t**3;
        const tip = Math.max(0, (t-.47)/.53);
        k.tube([[s*.028,1.44,z],[s*w*.72,1.397,z-.025],
          [s*w,1.29,z-.058],[s*w*.92,y+.11,z-.1],
          [s*(.012+.17*Math.sin(tip*1.85)),y,z-.1]],.0185-.003*t,bone,12,0,.012);
      }
    }
  });
  part('root', k => {
    vertebrae(k,[0,1.42,-.56],J.tail1,5,.056,.036,.075);
    for (const s of sides) {
      k.tube([[0,1.43,-.59],[s*.21,1.42,-.45],[s*.168,1.2,-.63],[s*.18,1.24,-.91],[0,1.39,-.82]],.049,bone,14);
      k.tube([[s*.185,1.38,-.48],[s*.214,1.44,-.65],[s*.18,1.28,-.89]],.042,ivory,8);
      k.ball(1,bone,[s*.153,1.2,-.63],0,[.08,.088,.1]);
    }
  });
  part('chest', k => {
    for (const s of sides) {
      // Flat shoulder blade and its ridge, humerus and projecting elbow.
      k.slab([[-.11,0],[.12,.04],[.16,-.04],[-.17,-.38],[-.23,-.34]],.042,bone,[s*.214,1.51,.405],[0,pi/2,0]);
      k.tube([[s*.245,1.54,.34],[s*.25,1.38,.43],[s*.214,1.15,.615]],.021,ivory,6);
      shaft(k,[s*.2,1.16,.605],[s*.165,1,.475],.068,.035);
      k.ball(.06,bone,[s*.2,1.16,.605]);
    }
  });
  part('neck1', k => vertebrae(k,J.neck1,J.neck2,4,.067,.055,.062));
  part('neck2', k => vertebrae(k,J.neck2,J.head,3,.057,.07,.055));
  for (const l of ['fL','fR','hL','hR']) {
    const front = l[0] === 'f', last = front ? 3 : 4;
    for (let i = 1; i <= last; i++) part(l+i, k => {
      const a = J[l+i], b = [...J[l+(i+1)]];
      if (i === last) b[1] = .063;
      const r = (front ? [0,.048,.036,.033] : [0,.065,.05,.037,.033])[i];
      shaft(k,a,b,r,i === 1 ? .033 : 0);
      k.ball(r*.87,joint,a);
      if (i === last-1) {
        const [x,y,z] = a;
        k.tube([[x,y,z],[x,y+.035,z-.045],[x,y+(front ? .042 : .107),z-.065]],.022,bone,4);
        k.tube([[x,y,z-.025],[x,b[1]+.065,b[2]-.025]],.014,joint,3,0,.004);
      }
      if (front && i === 1) k.tube([[a[0],1.079,.385],a,lerp(a,b,.58)],.031,bone,7,0,.009);
    });
  }
  for (let i=1;i<=4;i++) part('tail'+i,k => {
    const a=J['tail'+i], b=J['tail'+(i+1)] || [0,.43,-1.17];
    vertebrae(k,a,b,5,.04-.007*i,.033-.007*i);
  });
  part('head', k => k.at(J.head, [.68,0,0], () => skull(k)));
  part('jaw', k => k.at(J.head, [.68,0,0], () => {
    for (const s of sides) {
      k.tube([[s*.072,-.043,.084],[s*.09,-.166,.115],[s*.062,-.17,.28],[s*.032,-.122,.54]],.037,bone,12,0,.018);
      k.tube([[s*.067,-.16,.2],[s*.05,-.115,.32]],.026,joint,4);
      for (let j=0;j<6;j++) k.box(.024,.036,.022,ivory,[s*.056,-.099,.215+j*.024]);
    }
    k.ball(1,bone,[0,-.122,.539],0,[.053,.022,.037]);
    for(let i=-2;i<=2;i++) k.box(.016,.032,.018,ivory,[i*.017,-.099,.562-i*i*.004]);
  }));
}

function skull(k) {
  k.ball(1,bone,[0,.005,.06],0,[.115,.12,.153]);
  k.tube([[0,.045,.12],[0,.052,.24],[0,.019,.39],[0,.012,.499]],.069,bone,10,0,.026);
  for (const s of sides) {
    k.tube([[s*.08,-.038,.08],[s*.1,-.054,.19],[s*.055,-.038,.33],[s*.03,-.049,.535]],.042,bone,12,0,.018);
    k.tube([[s*.096,-.014,.187],[s*.061,.02,.29],[s*.036,-.033,.407]],.026,ivory,8);
    k.torus(.057,.013,ivory,[s*.107,.002,.156],[0,pi/2,0],[1.1,.94,1]);
    k.ball(1,0x180e0e,[s*.108,0,.156],0,[.018,.046,.051]);
    k.ball(1,0xff3002,[s*.134,.006,.16],0,[.01,.012,.03],3);
    for (let j=0;j<6;j++) k.box(.026,.033,.021,ivory,[s*.055,-.068,.214+j*.024]);
  }
  k.ball(1,bone,[0,-.047,.53],0,[.055,.03,.041]);
  for(let i=-2;i<=2;i++) k.box(.016,.034,.022,ivory,[i*.017,-.072,.569-i*i*.004]);
  // Sallet with a swept rear skirt, hinged cheek plates and a gilded comb.
  k.at([0,.05,.056],[-.12,0,0],()=>{
    // The pointed visor has a gap above its lower lip for the eye slit.
    for (const s of sides) {
      const edge = [[.162,-.026,.006],[.152,-.026,.122],[.108,-.034,.199],[.012,-.047,.257]];
      const lip = edge.map(([x,y,z])=>[x*s,y-.063,z+.002]);
      const bottom = [[s*.126,-.195,.012],[s*.119,-.2,.103],[s*.091,-.155,.156],[0,-.145,.197]];
      k.grid([bottom,lip],steel,{flat:true});
      k.tube(lip,.006,gold,6);
      k.tube(bottom,.006,rim,6);
      k.tube(edge.map(([x,y,z])=>[s*x,y,z]),.009,gold,6);
      for (let j=0;j<4;j++) {
        const a = lerp(lip[1],lip[2],.07+j*.23), b = lerp(bottom[1],bottom[2],.07+j*.23);
        k.tube([lerp(a,b,.18),lerp(a,b,.78)],.005,0x090c12,2);
      }
    }
    k.tube([[0,-.145,.197],[0,-.047,.257],[0,.109,.145]],.014,gold,6);
    // Taper the chamfron down the bridge of the nose.
    for (const side of sides) {
      const ridge = [[0,.085,.133],[0,.047,.234],[0,-.016,.346],[0,-.044,.394]];
      const border = [[side*.094,.035,.127],[side*.074,.001,.217],[side*.045,-.048,.332],[0,-.044,.394]];
      k.grid([ridge,border],steel,{flat:true});
      k.tube(border,.005,gold,5);
      if (side > 0) k.tube(ridge,.007,gold,6);
    }
    k.turn([[.165,-.045],[.163,.018],[.148,.078],[.109,.129],[.05,.158],[.002,.165]],steel,[0,0,0],0,[1,1,1.22],24);
    k.torus(.163,.011,gold,[0,-.038,0],[pi/2,0,0],[1,1.23,1]);
    k.slab([[-.205,-.04],[-.15,.102],[-.06,.18],[.09,.198],[.207,.12],[.255,-.072],[.09,.03]],.022,gold,[0,0,0],[0,pi/2,0]);
    for (const s of sides) {
      k.slab([[-.05,-.008],[.145,-.017],[.211,-.12],[.08,-.14],[-.012,-.12]],.019,steel,[s*.143,0,0],[0,pi/2,0]);
      k.cyl(.029,.029,.019,gold,[s*.158,-.04,.01],[0,0,pi/2]);
      k.cyl(.015,.015,.021,rim,[s*.16,-.04,.01],[0,0,pi/2]);
      for (let i=0;i<4;i++) k.box(.012,.047,.009,0x121724,[s*.154,-.083,-.05-i*.026],[.28,0,0]);
      for (let i=0;i<6;i++) k.ball(.007,gold,[s*.16*Math.sin(.46*i),.004,.196*Math.cos(.46*i)]);
    }
  });
}

// One draw for the fire. Every tongue bends and pulses about its own root.
export function fire(h) {
  const k = new Kit(), waves = [];
  for (let i = 0; i < 24; i++) {
    const u = i / 23, angle = u*5.1 - 2.55;
    const x = .144*Math.sin(angle), z = -.143*Math.cos(angle);
    const height = (.115+.33*Math.cos(angle/2))*(.84+.24*Math.sin(11*i));
    const width = .066+.016*Math.sin(4*i);
    const rows = Array.from({length: 10}, (_,j) => {
      const t = j/9, r = width*(1-t**1.7)*(.44+.56*Math.sin(3.14*t));
      return Array.from({length: 7}, (_,n) => {
        const a = n*2*pi/7;
        return [x*(1+.25*t)+r*Math.cos(a), .017+height*t, z-.135*t*t-.045*t+r*Math.sin(a)];
      });
    });
    const first = k.p.length;
    k.grid(rows, 0xffffff, {wrap:true});
    for (let j=first; j<k.p.length; j+=3) waves.push((k.p[j+1]-.017)/height, i*1.74);
  }
  // Recycle sparks in the same draw, using negative wave heights to mark them.
  for (let i=0; i<24; i++) {
    const first = k.p.length;
    k.cyl(.001,.004,.019,0xffffff,[.17*Math.sin(i*7),.14,.13*Math.cos(i*3)],0,4);
    for (let j=first; j<k.p.length; j+=3) waves.push(-1, i*2.4);
  }
  const geo = k.geometry();
  geo.setAttribute('wave',new THREE.Float32BufferAttribute(waves,2));
  const time = {value:0};
  const mat = new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.DoubleSide, transparent:true, depthWrite:false});
  mat.onBeforeCompile = s => {
    s.uniforms.clockTime = time;
    s.vertexShader = 'uniform float clockTime; attribute vec2 wave; varying float heat;\n' +
      s.vertexShader.replace('#include <begin_vertex>', `
        vec3 transformed=position;
        float t=wave.x, phase=clockTime*3.14159265;
        if (t < 0.) {
          float age=fract(clockTime + wave.y*.117);
          transformed.y+=age*(.38+.16*sin(wave.y));
          transformed.z-=age*(.3+.08*sin(phase*3.+wave.y));
          transformed.x+=.055*age*sin(phase*2.+wave.y);
          heat=.24+age*.76;
        } else {
          float a=wave.y+phase*3.-t*7.;
          transformed.x+=.028*t*sin(a);
          transformed.z+=.049*t*cos(a)+.025*t*sin(phase*2.-t*10.);
          transformed.y+=.083*t*sin(phase*4.+wave.y);
          heat=t;
        }
      `);
    s.fragmentShader = 'varying float heat;\n' + s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      diffuseColor.rgb=mix(vec3(3.,1.7,.34),vec3(1.9,.28,.008),smoothstep(.09,.51,heat));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.024,.002),smoothstep(.48,.85,heat));
      diffuseColor.a*=.94*(1.-smoothstep(.77,1.,heat));
    `);
  };
  const flame = h.attach('head',new THREE.Mesh(geo,mat));
  flame.name = 'Hellfire';
  flame.rotation.x = -.29;
  flame.frustumCulled = false;
  // Soft falloff around the plume, without a real-time light or a texture.
  const glow = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { clockTime: time },
    vertexShader: `
      varying vec2 local;
      void main() {
        local = uv * 2. - 1.;
        vec4 center = modelViewMatrix * vec4(0.,0.,0.,1.);
        center.xy += position.xy;
        gl_Position = projectionMatrix * center;
      }`,
    fragmentShader: `
      varying vec2 local;
      uniform float clockTime;
      void main() {
        float f = max(0., 1. - length(local));
        gl_FragColor = vec4(1.,.155,.012, f*f*(.56+.07*sin(clockTime*12.56637)));
      }`
  });
  const halo = h.attach('head', new THREE.Mesh(new THREE.PlaneGeometry(.95,.95),glow));
  halo.position.set(0,.23,-.14);
  halo.renderOrder = 2;
  return {
    tick: () => { time.value = h.time; },
    dispose: () => { geo.dispose(); mat.dispose(); halo.geometry.dispose(); glow.dispose(); }
  };
}
