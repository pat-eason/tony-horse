// Fictional sponsors: horse-pun send-ups of the look of 90s/00s skate brands, with original artwork (see public/brands).
// Each brand ships a die-cut mark, a wide lock-up, a deck graphic and a magazine ad. brandCanvas() answers at once and repaints when the art lands.
import { asset } from '../core/asset.js';
import { rng } from '../core/util.js'; import { drawLogo } from './logo.js'; export { drawLogo };
export const txt = (x, s, cx, cy, size, fill, o = {}) => { x.save(); x.translate(cx, cy); if (o.rot) x.rotate(o.rot); if (o.skew) x.transform(1, o.skew, o.skewX || 0, 1, 0, 0); x.font = `${o.w || ''} ${size}px "${o.font || 'Anton'}", Impact, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (o.ls) x.letterSpacing = o.ls + 'px'; const m = x.measureText(s).width; if (o.max && m > o.max) x.scale(o.max / m, o.keep ? 1 : Math.max(0.72, o.max / m)); if (o.sx) x.scale(o.sx, 1); x.lineJoin = 'round'; if (o.sh) { x.fillStyle = o.sh; x.strokeStyle = o.sh; x.lineWidth = o.lw || 0; for (let i = 1; i <= (o.shd || 5); i++) { if (o.lw) x.strokeText(s, i, i); x.fillText(s, i, i); } } if (o.st2) { x.strokeStyle = o.st2; x.lineWidth = (o.lw || 6) + 7; x.strokeText(s, 0, 0); } if (o.st) { x.strokeStyle = o.st; x.lineWidth = o.lw || 6; x.strokeText(s, 0, 0); } x.fillStyle = fill; x.fillText(s, 0, 0); x.restore(); };
export const arc = (x, s, cx, cy, r, a0, size, fill, o = {}) => { x.save(); x.font = `${size}px "${o.font || 'Anton'}", Impact, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = fill; const W = [...s].map((c) => x.measureText(c).width + (o.ls || 1)), tot = W.reduce((a, b) => a + b, 0), d = o.under ? -1 : 1; let a = a0 - d * tot / r / 2; [...s].forEach((c, i) => { a += d * W[i] / r / 2; x.save(); x.translate(cx + Math.sin(a) * r, cy - Math.cos(a) * r); x.rotate(a + (o.under ? Math.PI : 0)); if (o.st) { x.strokeStyle = o.st; x.lineWidth = o.lw || 4; x.lineJoin = 'round'; x.strokeText(c, 0, 0); } x.fillText(c, 0, 0); x.restore(); a += d * W[i] / r / 2; }); x.restore(); };
/** bg / ink / two accents */
export const BRANDS = {
  ponystable: { name: 'Ponystable', what: "Horseboards", tag: "Death before dismount", c: ["#10091a", "#fff6cc", "#acff00", "#e41925"], ad: ["BIT ME", "The only deck with dental records."] },
  santahooves: { name: 'Santa Hooves', what: "Coastal decks", tag: "High tide. Low rider.", c: ["#00263f", "#fffff0", "#00dfcb", "#ff7200"], ad: ["YOU ARE HERE", "Your rider is three miles back."] },
  indeponydent: { name: 'Indeponydent', what: "Truck & Trailer Co.", tag: "Rated for one horsepower", c: ["#270f13", "#ffeecb", "#a41222", "#81766a"], ad: ["NO TRAILER", "He followed us home."] },
  hindustries: { name: 'World Hindustries', what: "Kick testing division", tag: "Stand well back", c: ["#210d36", "#fffcef", "#e318a4", "#ffe500"], ad: ["FACTORY SECOND", "The first one kicked us."] },
  haymachine: { name: 'Hay Machine', what: "Bale processing", tag: "Please do not feed the machine", c: ["#171907", "#fff7c8", "#b6c61a", "#ff7100"], ad: ["TWO BALES IN", "Still looking for the off switch."] },
  thrusher: { name: 'Thrusher', what: "Magazine", tag: "Read it in the stall", c: ["#100e13", "#fff4d7", "#ff5900", "#a11108"], ad: ["ISSUE 16", "The centerfold is a gate."] },
  barns: { name: 'Barns', what: "Horseshoes", tag: "Four on the floor", c: ["#003838", "#fffdea", "#008878", "#e42a19"], ad: ["SOLD IN PAIRS", "He could only afford the fronts."] },
  spurfire: { name: 'Spurfire', what: "Wheels", tag: "Burn through a set", c: ["#070f42", "#ffffff", "#ff2214", "#0946ff"], ad: ["SPARE TIRE", "One for each ankle."] },
  elemane: { name: 'Elemane', what: "Wind Water Fire Hay", tag: "Let it grow wild", c: ["#481b0a", "#fff4cc", "#ec7211", "#91a01a"], ad: ["WIND TESTED", "The horse stayed parked."] },
  coltcom: { name: 'Coltcom', what: "Pasture division", tag: "Against confinement", c: ["#141414", "#ffffff", "#ffea00", "#565656"], ad: ["LOOSE AGAIN", "We left him the combination."] },
  tackshop: { name: 'Alien Tackshop', what: "Extraterrestrial tack", tag: "Missing since midnight", c: ["#200f37", "#edfff7", "#b35fea", "#55ffac"], ad: ["CROP LOSS", "They took the whole horse this time."] },
  mare: { name: 'Mare', what: "Horseboards", tag: "Her own horsepower", c: ["#140c10", "#fff6dc", "#c60724", "#654033"], ad: ["GOOD BONES", "She plans to keep them."] },
  shettys: { name: "Shetty's", what: "Miniature hardware", tag: "Small bolts. Big attitude.", c: ["#042044", "#ffffe4", "#ffcd00", "#0060ba"], ad: ["SHORT THREAD", "One inch of bolt. Three feet of pony."] },
  oatsiris: { name: 'Oatsiris', what: "Oversized footwear", tag: "Seven tongues per hoof", c: ["#071532", "#ffffff", "#074fff", "#8ecaff"], ad: ["40% MORE TONGUE", "Still licks the salt block."] },
  elmares: { name: "Elmare's Glue", what: "School adhesive", tag: "Made with someone you know", c: ["#30103c", "#ffffff", "#ff087c", "#41ecae"], ad: ["CLASS OF '99", "Barbara holds the yearbook together."] },
  gluefactory: { name: 'The Glue Factory', what: "Skatepark & retirement", tag: "Stick around", c: ["#091932", "#fff0ce", "#f52214", "#365774"], ad: ["RETIREMENT", "Your stall has been reassigned."] },
  mountainchew: { name: 'Mountain Chew', what: "Alpine forage", tag: "Take it one bite at a time", c: ["#370943", "#fff5cf", "#ff8200", "#b5279f"], ad: ["SLOW FOOD", "He started this hill on Monday."] },
  haydrenaline: { name: 'Haydrenaline', what: "Energy trough", tag: "900% of your daily hay", c: ["#190c26", "#ffffff", "#caff00", "#ff008f"], ad: ["WIDE AWAKE", "He counted every rail twice."] },
  neighstation: { name: 'NeighStation 2', what: "Game console", tag: "No thumbs required", c: ["#032626", "#ffffff", "#00dfba", "#ff5941"], ad: ["PLAYER TWO", "Your tail has joined the game."] },
  stockbuster: { name: 'Stockbuster Video', what: "Video rental", tag: "Be kind, rein-wind", c: ["#0f092c", "#ffffff", "#ff0088", "#00edff"], ad: ["OVERDUE", "The tape came back alone."] },
  slimgelding: { name: 'Slim Gelding', what: "Meat-free snack sticks", tag: "All hay. No horse.", c: ["#451407", "#fff5ce", "#ffbc00", "#c91a0c"], ad: ["HAY INSIDE", "The wrapper took longer to eat."] },
  boneswish: { name: 'Bones Bridlegade', what: "Wheels", tag: "Ride to the bone", c: ["#090915", "#fff6de", "#e20031", "#005cee"], ad: ["LIFETIME WARRANTY", "The wheels outlasted him."] },
};
export const BRAND_IDS = Object.keys(BRANDS), adCopy = (id) => BRANDS[id].ad;
const imgs = new Map(), cache = new Map(), SIZE = { sticker: [320, 320], banner: [768, 256], poster: [448, 600], deck: [288, 1056], tee: [320, 320] }, FILE = { sticker: '.png', tee: '.png', banner: '-wide.png', poster: '-poster.jpg', deck: '-deck.jpg' };
const load = (id, kind) => { const f = asset(`brands/${id}${FILE[kind]}`); if (!imgs.has(f)) imgs.set(f, new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = f; })); return imgs.get(f); };
/** warm the browser cache with what the first screens need */
export const loadBrands = (ids = BRAND_IDS, kinds = ['sticker', 'deck']) => Promise.all(ids.flatMap((id) => kinds.map((k) => load(id, k))));
/** kind: sticker | banner | poster | deck | tee. v varies ground colour and wear. Returns a canvas; c.paints: callbacks after it repaints */
export function brandCanvas(id, kind = 'sticker', v = 0) {
  const key = [id, kind, v].join(); if (cache.has(key)) return cache.get(key); const B = BRANDS[id], [w, h] = SIZE[kind], c = document.createElement('canvas'), solid = kind !== 'sticker'; c.width = w; c.height = h; c.paints = []; const x = c.getContext('2d'), r = rng(id.length * 91 + v * 7), ground = B.c[[0, 2, 3][v % 3]];
  if (solid) { x.fillStyle = kind === 'deck' ? '#c99a62' : ground; x.fillRect(0, 0, w, h); }
  load(id, kind).then((i) => { if (!i) return; if (kind === 'banner') { x.fillStyle = ground; x.fillRect(0, 0, w, h); x.fillStyle = B.c[1]; x.globalAlpha = 0.9; x.fillRect(0, 9, w, 5); x.fillRect(0, h - 14, w, 5); x.globalAlpha = 1; x.drawImage(i, 26, 20, w - 52, (w - 52) * i.height / i.width > h - 40 ? h - 40 : (w - 52) * i.height / i.width); } else if (kind === 'tee') { x.fillStyle = ground; x.fillRect(0, 0, w, h); x.drawImage(i, w * 0.1, h * 0.1, w * 0.8, h * 0.8); } else x.drawImage(i, 0, 0, w, h);
    if (kind === 'deck') { x.fillStyle = '#8f959c'; for (const y of [0.137, 0.183, 0.817, 0.863]) for (const q of [0.4, 0.6]) { x.beginPath(); x.arc(q * w, y * h, 5, 0, 7); x.fill(); } }
    if (solid) { x.globalCompositeOperation = 'source-atop'; for (let k = 0; k < 60; k++) { x.globalAlpha = 0.03 + r() * 0.05; x.fillStyle = k % 2 ? '#000' : '#fff'; x.fillRect(r() * w, r() * h, 2 + r() * 40, 1 + r() * 2); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } c.paints.forEach((f) => f(c)); });
  cache.set(key, c); return c;
}
/** the game's own logo lives in logo.js */
let _logo; export const logoURL = () => { if (_logo) return _logo; const c = document.createElement('canvas'); c.width = 1350; c.height = 630; drawLogo(c.getContext('2d'), 1350, 630); return _logo = c.toDataURL(); };
let _f; export const loadFonts = () => _f ||= Promise.all([['Permanent Marker', 400], ['Anton', 400], ['Rubik Wet Paint', 400], ['Black Ops One', 400], ['Barlow Condensed', 700], ['Barlow Condensed', 500], ['Rubik Spray Paint', 400]].map(([f, w]) => document.fonts.load(`${w} 40px "${f}"`).catch(() => {})));
