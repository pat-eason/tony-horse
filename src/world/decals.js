// Wear and paint laid over finished surfaces: tracks, stains, straw, cracks, murals. Drawn on neutral grey and blended at 2x multiply,
// so every mark keeps the light, shadow and texture of whatever is under it, and the light bake never needs to know.
import * as THREE from 'three'; import { rng } from '../core/util.js';
const G = '#808080', T = 6.2832;
// Single-stroke alphabets in a 60 x 100 cell. Build the outline across the
// whole word before painting the fill so adjacent strokes interlock.
const hand = {
  U:'M4 3 L5 67 Q8 121 51 82 L57 3', N:'M3 98 L4 2 L55 97 L56 4',
  B:'M6 98V6 Q84 -6 31 46 Q91 66 6 98 M8 51L33 45',
  R:'M5 99V7 Q94 -7 10 57 L60 97', I:'M6 5H53 M30 6V94 M5 96H54',
  D:'M6 94V5 Q59 8 56 53 Q55 94 6 94', L:'M10 4L5 95L59 87',
  E:'M58 3L6 9V95L58 92 M7 53L46 47', S:'M58 9Q7 -8 5 29C0 51 61 39 54 74Q49 103 2 91',
  T:'M0 10L62 3 M33 6L28 98', A:'M0 99L28 4L59 98 M11 67L48 60',
  O:'M30 4C-8 0 -5 99 29 96C66 96 67 4 30 4Z',
  G:'M55 18C22 -27 -8 44 10 81Q25 111 55 82V54L35 56',
  H:'M6 4L4 98 M52 4V96 M5 52L56 45', F:'M6 99V8L60 3 M6 52L45 47',
  '!':'M31 1L24 63 M21 90L22 94'
};
function throwUp(word, fill, rim, depth, weight, lean) {
  return (x,w,h,r)=>{
    const span=word.length*77;
    x.scale(w/(span+60),h/193); x.translate(22,38);
    x.lineJoin=x.lineCap='round';
    for(let i=0;i<word.length*52;i++){
      x.fillStyle=i%3?rim:depth; x.globalAlpha=r()*.7;
      x.beginPath(); x.arc(r()*span, r()*146-22,r()**4*6+.4,0,7); x.fill();
    }
    x.globalAlpha=1;
    const path=new Path2D();
    [...word].forEach((ch,i)=>{
      const tilt=lean+(r()-.5)*.13;
      path.addPath(new Path2D(hand[ch]),new DOMMatrix([1,r()*.12-.06,-tilt,.93+r()*.12,77*i+tilt*100,6-r()*13]));
    });
    if (word==='NEIGH!') {
      path.moveTo(5,119); path.quadraticCurveTo(span/2,144,span-20,111);
      path.moveTo(152,-6); path.lineTo(134,-24); path.lineTo(164,-17); path.lineTo(176,-29);
      path.lineTo(193,-15); path.lineTo(226,-24); path.lineTo(215,-8);
    } else if (word==='HOOF') {
      x.lineJoin='bevel'; x.lineCap='square';
      path.moveTo(14,120); path.lineTo(150,116); path.moveTo(180,116); path.lineTo(288,113);
    } else if (word==='HANDS') {
      path.moveTo(22,131); path.lineTo(355,110);
    } else if (word==='STALLION') {
      x.lineJoin='miter'; x.miterLimit=2; x.lineCap='butt';
      path.moveTo(5,129); path.lineTo(310,113); path.lineTo(258,136); path.lineTo(span,109);
    } else {
    path.moveTo(4,127); path.quadraticCurveTo(span*.6,103,span-8,118);
    path.lineTo(span-32,106); path.moveTo(span-8,118); path.lineTo(span-38,137);
    }
    function stroke(c,width,a,b) {
      x.save(); x.translate(a,b); x.lineWidth=width; x.strokeStyle=c; x.stroke(path); x.restore();
    }
    for(let i=0;i<word.length*2;i++){
      const a=10+r()*(span-48),b=125+r()*23;
      x.fillStyle=depth; x.fillRect(a,113,1.8,b-113);
      x.beginPath(); x.arc(a+.9,b,1.8,0,7); x.fill();
    }
    if (word==='STALLION') {
      stroke('#12141e',weight+9,4,4); stroke(fill,weight,0,0);
      x.setLineDash([45,15,3,20]); stroke('#191521',2,-2,1);
      return;
    }
    stroke('#171222',weight+20,6,6); stroke(depth,weight+14,5,6);
    stroke(rim,weight+9,0,0); stroke('#151225',weight+5,0,0);
    const paint=x.createLinearGradient(0,0,0,114);
    paint.addColorStop(0,'#fffbe2'); paint.addColorStop(.48,fill);
    paint.addColorStop(.5,depth); paint.addColorStop(1,fill);
    stroke(word==='HOOF'?fill:word==='HANDS'?'#f1eada':paint,weight,0,0);
    x.setLineDash([12,44,4,35]); stroke('#fff9da',2,-weight*.23,-weight*.28);
  };
}
const P = {
  tracks: [256, 1024, (x, w, h, r) => { for (const c of [0.26, 0.74]) for (let y = 0; y < h; y += 7) { const k = 0.55 + 0.45 * Math.sin(y * 0.021 + c * 9); if (r() < 0.06) continue; x.fillStyle = `rgba(66,48,36,${0.5 * k})`; x.fillRect(w * (c - 0.09) + Math.sin(y * 0.01) * 5, y, w * 0.18, 4.5); x.fillStyle = `rgba(176,160,140,${0.35 * k})`; x.fillRect(w * (c - 0.125) + Math.sin(y * 0.01) * 5, y, w * 0.03, 7); x.fillRect(w * (c + 0.095) + Math.sin(y * 0.01) * 5, y, w * 0.03, 7); } }],
  churn: [512, 512, (x, w, h, r) => { for (let i = 0; i < 240; i++) { const a = r() * T, d = Math.sqrt(r()) * w * 0.44, X = w / 2 + Math.cos(a) * d, Y = h / 2 + Math.sin(a) * d, s = 9 + r() * 7, k = 1 - d / (w * 0.46); x.save(); x.translate(X, Y); x.rotate(r() * T); x.strokeStyle = `rgba(52,38,28,${0.55 * k})`; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, s, 0.5, T - 0.5); x.stroke(); x.strokeStyle = `rgba(190,170,146,${0.35 * k})`; x.lineWidth = 2; x.beginPath(); x.arc(-2, -2, s + 3, 2, 4.6); x.stroke(); x.restore(); } }],
  mud: [512, 512, (x, w, h, r) => { blob(x, w, h, r, [70, 52, 40], 0.62, 60); blob(x, w * 0.7, h * 0.7, r, [96, 104, 116], 0.4, 24, w * 0.15, h * 0.15); }], stain: [256, 256, (x, w, h, r) => blob(x, w, h, r, [58, 54, 52], 0.42, 40)], oil: [256, 256, (x, w, h, r) => { blob(x, w, h, r, [34, 32, 36], 0.7, 22); for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(36,34,38,.7)'; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); x.fill(); } }],
  straw: [512, 512, (x, w, h, r) => { for (let i = 0; i < 900; i++) { const a = r() * T, d = Math.pow(r(), 0.7) * w * 0.46, l = 8 + r() * 22, t = r() * T; x.strokeStyle = ['#ffeaa0', '#f0cf78', '#d8b45c', '#6d5c3c'][r() * 4 | 0]; x.globalAlpha = 0.85 * (1 - d / (w * 0.5)); x.lineWidth = 1.6; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d); x.lineTo(w / 2 + Math.cos(a) * d + Math.cos(t) * l, h / 2 + Math.sin(a) * d + Math.sin(t) * l); x.stroke(); } x.globalAlpha = 1; }],
  leaves: [512, 512, (x, w, h, r) => { for (let i = 0; i < 150; i++) { const a = r() * T, d = Math.sqrt(r()) * w * 0.46; x.save(); x.translate(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d); x.rotate(r() * T); x.fillStyle = ['#e8913a', '#c85a22', '#f0c04a', '#7a4a26', '#a83a1c'][r() * 5 | 0]; x.beginPath(); x.ellipse(0, 0, 9 + r() * 5, 4 + r() * 3, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(40,24,14,.6)'; x.fillRect(-10, -0.6, 22, 1.2); x.restore(); } }],
  cracks: [512, 512, (x, w, h, r) => { const go = (X, Y, a, n, k) => { x.lineWidth = k; x.strokeStyle = 'rgba(34,33,34,.85)'; x.beginPath(); x.moveTo(X, Y); for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.9; X += Math.cos(a) * 14; Y += Math.sin(a) * 14; x.lineTo(X, Y); if (r() < 0.12 && k > 1) { x.stroke(); go(X, Y, a + (r() < 0.5 ? 1 : -1), n * 0.5 | 0, k * 0.6); x.beginPath(); x.moveTo(X, Y); x.lineWidth = k; } } x.stroke(); }; for (let i = 0; i < 4; i++) go(w * r(), h * r(), r() * T, 26, 2.6); }],
  skid: [128, 1024, (x, w, h, r) => { for (const c of [0.3, 0.7]) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(24,24,26,0)'); g.addColorStop(0.3, 'rgba(24,24,26,.7)'); g.addColorStop(1, 'rgba(24,24,26,.1)'); x.fillStyle = g; for (let i = 0; i < 6; i++) x.fillRect(w * (c - 0.08) + i * w * 0.027, 0, w * 0.018, h * (0.8 + r() * 0.2)); } }],
  manhole: [256, 256, (x, w) => { x.translate(w / 2, w / 2); x.fillStyle = '#3d3c3e'; disc(x, 118); x.fillStyle = '#77736e'; disc(x, 108); x.strokeStyle = '#403f41'; x.lineWidth = 5; for (const q of [92, 66, 40]) { x.beginPath(); x.arc(0, 0, q, 0, 7); x.stroke(); } for (let i = 0; i < 16; i++) { x.save(); x.rotate(i / 16 * T); x.fillStyle = '#454446'; x.fillRect(44, -3, 58, 6); x.restore(); } x.fillStyle = '#4a494b'; disc(x, 26); x.fillStyle = '#918c84'; x.font = '26px Anton'; x.textAlign = 'center'; x.fillText('C C', 0, 10); }],
  drain: [256, 128, (x, w, h) => { x.fillStyle = '#4a494b'; x.fillRect(6, 6, w - 12, h - 12); x.fillStyle = '#161617'; for (let i = 0; i < 12; i++) x.fillRect(20 + i * 18.4, 18, 10, h - 36); }],
  arrow: [256, 512, (x, w, h, r) => { x.fillStyle = '#f0ece0'; x.beginPath(); for (const [a, b] of [[0.42, 1], [0.42, 0.42], [0.2, 0.42], [0.5, 0.04], [0.8, 0.42], [0.58, 0.42], [0.58, 1]]) x.lineTo(a * w, b * h); x.fill(); worn(x, w, h, r); }],
  only: [512, 512, (x, w, h, r) => { x.fillStyle = '#f0ece0'; x.textAlign = 'center'; x.font = '190px Anton'; x.save(); x.scale(1, 1.25); x.fillText('HORSES', w / 2, 190, w * 0.94); x.fillText('ONLY', w / 2, 390, w * 0.94); x.restore(); worn(x, w, h, r); }],
  chalk: [512, 512, (x, w, h, r) => { x.strokeStyle = '#eef0f2'; x.lineWidth = 6; x.lineCap = 'round'; const n = [[0.5, 0.86], [0.5, 0.7], [0.32, 0.54], [0.68, 0.54], [0.5, 0.38], [0.32, 0.22], [0.68, 0.22]]; n.forEach(([a, b], i) => { x.strokeRect(a * w - 42, b * h - 38, 84, 74); x.fillStyle = ['#ffb8d8', '#bfe4ff', '#fff2a0'][i % 3]; x.font = '52px "Permanent Marker"'; x.textAlign = 'center'; x.fillText(i + 1, a * w, b * h + 18); }); x.fillStyle = '#ffd8ea'; x.font = '44px "Permanent Marker"'; x.fillText('NO PONIES', w / 2, 40); worn(x, w, h, r, 0.5); }],
  splash: [512, 256, (x, w, h, r) => { for (let i = 0; i < 60; i++) { const a = r() * w; x.fillStyle = `rgba(74,56,42,${0.25 + r() * 0.4})`; x.beginPath(); x.ellipse(a, h, 20 + r() * 40, h * (0.15 + r() * 0.75), 0, 0, 7); x.fill(); } }], tide: [1024, 128, (x, w, h, r) => { for (let i = 0; i < w; i += 6) { const a = h * (0.25 + 0.2 * Math.sin(i * 0.02) + r() * 0.25); x.fillStyle = 'rgba(66,64,60,.5)'; x.fillRect(i, a, 6, h - a); x.fillStyle = 'rgba(190,186,176,.5)'; x.fillRect(i, a - 4, 6, 4); } }], rust: [128, 512, (x, w, h, r) => { for (let i = 0; i < 22; i++) { const a = w * (0.15 + r() * 0.7), l = h * (0.3 + r() * 0.65), g = x.createLinearGradient(0, 0, 0, l); g.addColorStop(0, 'rgba(112,58,30,.6)'); g.addColorStop(1, 'rgba(112,58,30,0)'); x.fillStyle = g; x.fillRect(a, 0, 3 + r() * 8, l); } }],
  // --- paint
  mural: [2048, 640, throwUp('UNBRIDLED','#ffc432','#fff0b6','#d32853',19,.21)],
  ponies: [1024, 420, (x, w, h, r) => { x.fillStyle = '#d8d2c6'; x.fillRect(30, 40, w - 60, h - 90); wild(x, 'PONIES', w / 2, h * 0.5, 190, w * 0.8, '#17161a', '#ff3d6e', r, 5); wild(x, 'ARE BITCHES', w / 2, h * 0.86, 150, w * 0.86, '#ff3d6e', '#17161a', r, 4); drip(x, w, h, r, '#ff3d6e'); }],
  tag1: [512, 256, throwUp('STALLION','#bcf526','#312242','#387642',13,.15)],
  tag2: [512, 256, throwUp('NEIGH!','#72eaf8','#fc93bc','#4e43ce',21,-.06)],
  tag3: [512, 256, throwUp('HOOF','#ef9672','#fece59','#a52626',16,.26)],
  tag4: [512, 512, (x,w,h,r)=>{
    x.fillStyle='#1b1420'; x.translate(20,40); x.rotate(-.07);
    x.font='128px "Permanent Marker"'; x.fillText('14.2',33,114,356);
    x.save(); x.translate(-14,108); throwUp('HANDS','#e5deff','#171426','#9844bb',17,.2)(x,480,225,r); x.restore();
    x.font='86px "Rubik Spray Paint"'; x.fillText('OR GO HOME',1,407,442);
    worn(x,w,h,r,.35);
  }],
  stencil: [256, 256, (x, w, h, r) => { x.translate(w / 2, h / 2 + 8); x.lineWidth = 26; x.strokeStyle = '#1c1b1e'; x.beginPath(); x.arc(0, 0, 74, 2.2, 7.22); x.stroke(); x.fillStyle = '#808080'; for (let i = 0; i < 7; i++) { const a = 2.45 + i * 0.75; x.beginPath(); x.arc(Math.cos(a) * 74, Math.sin(a) * 74, 6, 0, 7); x.fill(); } }],
  bills: [1024, 512, (x, w, h, r) => { const C = ['#f0e6c8', '#ff8a5a', '#8ad0c8', '#f6e05a', '#e8e4ec', '#f29ac0'], L = ['TONIGHT', 'LIVE!', 'BAD EQUESTRIAN', 'LOST PONY (KEEP HIM)', 'STABLE FOR RENT', 'HAY SALE', 'THE MAREMONES', '2 GUYS 1 BARN', 'ONE NEIGHT ONLY', 'HOOF & MOUTH']; for (let i = 0; i < 26; i++) { const a = 92 + r() * 40, b = a * 1.4; x.save(); x.translate(60 + r() * (w - 170), 20 + r() * (h - b - 30)); x.rotate((r() - 0.5) * 0.14); x.fillStyle = 'rgba(40,38,36,.5)'; x.fillRect(4, 5, a, b); x.fillStyle = C[i % 6]; x.fillRect(0, 0, a, b); x.fillStyle = '#1b1a1d'; x.font = '26px Anton'; x.textAlign = 'center'; x.fillText(L[i % L.length], a / 2, 34, a * 0.88); x.fillRect(a * 0.12, 46, a * 0.76, b * 0.4); for (let q = 0; q < 4; q++) x.fillRect(a * 0.14, b * 0.72 + q * 9, a * (0.4 + r() * 0.32), 4); if (r() < 0.5) { x.fillStyle = G; x.beginPath(); x.moveTo(a, 0); x.lineTo(a - 34, 0); x.lineTo(a, 40); x.fill(); } x.restore(); } }],
  band7: [256, 384, (x, w, h, r) => band(x, w, h, r, '07')], band8: [256, 384, (x, w, h, r) => band(x, w, h, r, '08')],
};
const disc = (x, q) => { x.beginPath(); x.arc(0, 0, q, 0, 7); x.fill(); }, blob = (x, w, h, r, c, a, n, ox = 0, oy = 0) => { for (let i = 0; i < n; i++) { const t = r() * T, d = Math.sqrt(r()) * w * 0.26, q = w * (0.08 + r() * 0.15), X = ox + w / 2 + Math.cos(t) * d, Y = oy + h / 2 + Math.sin(t) * d, g = x.createRadialGradient(X, Y, 0, X, Y, q); g.addColorStop(0, `rgba(${c},${a * 0.3})`); g.addColorStop(0.7, `rgba(${c},${a * 0.2})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(X - q, Y - q, q * 2, q * 2); } };
const worn = (x, w, h, r, k = 1) => { x.fillStyle = G; for (let i = 0; i < 500 * k; i++) { x.globalAlpha = 0.5; x.fillRect(r() * w, r() * h, 2 + r() * 12, 1 + r() * 4); } x.globalAlpha = 1; }, drip = (x, w, h, r, c) => { x.fillStyle = c; for (let i = 0; i < 12; i++) x.fillRect(w * (0.1 + r() * 0.8), h * 0.7, 3, h * r() * 0.28); };
function wild(x, s, X, Y, px, mw, a, b, r, lw) { x.font = `${px}px "Rubik Wet Paint", "Permanent Marker"`; x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = b; x.lineWidth = lw || px * 0.13; x.strokeText(s, X + px * 0.03, Y + px * 0.03, mw); x.fillStyle = a; x.fillText(s, X, Y, mw); }
function band(x, w, h, r, n) { x.fillStyle = '#c8912e'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a282a'; x.fillRect(0, 0, w, 26); x.fillRect(0, h - 26, w, 26); x.font = '210px Anton'; x.textAlign = 'center'; x.fillText(n, w / 2, h * 0.68); worn(x, w, h, r, 0.7); }
export const DECALS = Object.keys(P); const C = {};
export function decalCanvas(k) { const [w, h, f] = P[k], c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = G; x.fillRect(0, 0, w, h); x.save(); f(x, w, h, rng(k.length * 31 + 7)); x.restore(); const e = Math.min(6, w / 40); x.strokeStyle = G; x.lineWidth = e; x.strokeRect(0, 0, w, h); return c; }
/** list: [{k, p: [bl, br, tr, tl]}] in world space -> one mesh per kind */
export function decalMeshes(list) {
  const by = {}, out = new THREE.Group(); for (const d of list) (by[d.k] ||= []).push(d); for (const [k, L] of Object.entries(by)) { if (!P[k]) { console.warn('no decal', k); continue; } const pos = [], uv = []; for (const d of L) for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...d.p[i]); uv.push([0, 1, 1, 0][i], [0, 0, 1, 1][i]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const t = C[k] ||= new THREE.CanvasTexture(decalCanvas(k)); t.anisotropy = 8; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { t: { value: t } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 u; void main(){ gl_FragColor=vec4(texture2D(t,u).rgb,1.); }', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })); m.renderOrder = 1; m.matrixAutoUpdate = false; out.add(m); }
  return out;
}
