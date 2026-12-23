// Films the loading-screen horse: Tony doing real tricks in the real game, seen side-on with everything else switched off.
// Runs in the development page (?fast=1&play=track&ni=1). Leaves the sheets in window.filmed as WebP data URLs for public/ui/loader/, and prints the timings used in src/ui/loader.js.
const THREE = await import('/node_modules/three/build/three.module.js').catch(() => null) || globalThis.THREE;
const { ScriptPad } = await import('/src/game/script.js'); const s = app.view, a = s.actors[0], r = a.rider, G = a.h.group; app.manual = true; const GET = 0; // a get-up with no chickens, hands or spaceships in it, since only the horse is filmed

const W = 288, H = 272, COLS = 12, FPS = 25, SS = 2, WIDE = 4.8, FLOOR = 0.26; // one frame, the sheet, and metres across
let sp = new ScriptPad(); const p0 = app.input.pad, tick = (c) => { app.input.pad = () => sp.next(c || {}); s.update(1 / 60); app.input.pad = p0; };
// ---- somewhere flat and long enough to ride for six seconds
const flat = (x, z, ry) => { put(x, 0.05, z, ry, 9); r.gk = 1; let y0 = null; for (let f = 0; f < 360; f++) { tick({ y: 1 }); if (a.phase !== 'ride' || (f > 20 && r.state !== 'ground')) return false; if (f === 25) y0 = r.pos.y; if (f > 25 && Math.abs(r.pos.y - y0) > 0.015) return false; if (f > 60 && r.vel.length() < 7) return false; } return true; };
let spot = null; for (const ry of [Math.PI / 2, -Math.PI / 2, 0, Math.PI]) for (let x = -70; x <= 70 && !spot; x += 5) for (let z = -60; z <= 60 && !spot; z += 4) if (flat(x, z, ry)) spot = [x, z, ry]; if (!spot) throw new Error('nowhere flat');
// ---- the side-on camera, looking at nothing but the horse
const cam = new THREE.OrthographicCamera(-WIDE / 2, WIDE / 2, WIDE * H / W - FLOOR, -FLOOR, 0.1, 60), rt = new THREE.WebGLRenderTarget(W * SS, H * SS, { samples: 4 }), _ = cam.layers.set(7), px = new Uint8Array(W * SS * H * SS * 4), big = new OffscreenCanvas(W * SS, H * SS), bx = big.getContext('2d');
const shoot = (y0, side) => { const R = app.r, sc = s.S.scene, bg = sc.background, fog = sc.fog, c = new THREE.Color(), al = R.getClearAlpha(); R.getClearColor(c); G.traverse((o) => o.layers.enable(7)); sc.background = null; sc.fog = null;
  const p = a.phase === 'ride' ? r.pos : a.focus; cam.position.set(p.x + side.x * 20, y0, p.z + side.z * 20); cam.up.set(0, 1, 0); cam.lookAt(p.x, y0, p.z); cam.updateMatrixWorld(); R.setRenderTarget(rt); R.setScissorTest(false); R.setClearColor(0, 0); R.clear(); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, W * SS, H * SS, px); R.setRenderTarget(null); R.setClearColor(c, al); sc.background = bg; sc.fog = fog;
  const im = new ImageData(W * SS, H * SS); for (let y = 0; y < H * SS; y++) for (let x = 0; x < W * SS; x++) im.data[(y * W * SS + x) * 4 + 3] = px[((H * SS - 1 - y) * W * SS + x) * 4 + 3] > 110 ? 255 : 0; bx.putImageData(im, 0, 0); const o = new OffscreenCanvas(W, H); o.getContext('2d').drawImage(big, 0, 0, W, H); return o; };
/** act(f, air) says which buttons are down; the take is cut to start and end on the same stride */
const film = (name, act, secs) => {
  put(spot[0], 0.05, spot[1], spot[2], 10); sp = new ScriptPad(); r.gk = 0.95; const side = new THREE.Vector3(); let yaw = spot[2]; for (let f = 0; f < 40; f++) tick({ y: 1 }); const y0 = r.pos.y, T = [], log = []; a.forceUp = GET; let air = 0, last = null;
  for (let f = 0; f < secs * 60 + 60; f++) { tick(act(f, r.state === 'air' ? ++air : (air = 0), T)); const st = a.phase === 'ride' ? r.state : a.phase; if (st === 'up') { const d = a.upRy - yaw; yaw += Math.atan2(Math.sin(d), Math.cos(d)) * 0.07; } else if (st === 'ground' && f > 60) { const d = Math.atan2(r.fwd.x, r.fwd.z) - yaw; yaw += Math.atan2(Math.sin(d), Math.cos(d)) * 0.2; } side.set(-Math.cos(yaw), 0, Math.sin(yaw)); /* he may land facing anywhere: walk round to his side while he gets up */ if (st !== last) log.push([f, last = st]); const cut = st === 'up' && T.at(-1)?.st === 'rag'; T.push({ im: cut ? T.at(-1).im : shoot(y0, side), ph: r.av.phase, st }); }
  const wrap = (v) => ((v % 1) + 1) % 1, start = T.findIndex((t, i) => i && wrap(t.ph) < wrap(T[i - 1].ph)); let end = -1; for (let i = Math.min(T.length - 1, start + Math.round(secs * 60)); i > start + 60; i--) if (T[i].st === 'ground' && T[i - 1].st === 'ground' && wrap(T[i].ph) < wrap(T[i - 1].ph)) { end = i; break; }
  const N = Math.ceil((end - start) / 60 * FPS / COLS) * COLS, sheet = document.createElement('canvas'); sheet.width = W * COLS; sheet.height = H * (N / COLS); const x = sheet.getContext('2d'); for (let i = 0; i < N; i++) x.drawImage(T[start + Math.round((end - start) * i / N)].im, (i % COLS) * W, Math.floor(i / COLS) * H);
  { const d = x.getImageData(0, 0, sheet.width, sheet.height), D = d.data; for (let i = 0; i < D.length; i += 4) { D[i] = D[i + 1] = D[i + 2] = 0; D[i + 3] = Math.round(D[i + 3] / 51) * 51; } x.putImageData(d, 0, 0); } // six levels of edge are plenty, and pack small
  return { sheet: sheet.toDataURL('image/webp', 0.3), start, end, secs: +((end - start) / 60).toFixed(2), rows: N / COLS, log };
};
window.filmed = {
  a: film('a', (f, air) => (f < 24 ? { y: 1 } : f < 40 ? { y: 1, ollie: 1 } : air > 4 && air < 8 ? { x: -1, flip: 1 } : air > 12 && air < 15 ? { x: -1, flip: 1 } : air > 38 && air < 46 ? { y: 1 } : air >= 46 && air < 54 ? { y: -1 } : air ? {} : f > 142 && f < 146 ? { y: 1, grab: 1 } : { y: f > 118 ? 1 : 0 }), 3.6),
  b: film('b', (f, air) => (f < 24 ? { y: 1 } : f < 40 ? { y: 1, ollie: 1 } : air > 3 && air < 20 ? { y: 1, grab: 1, spinL: 1 } : air >= 20 && air < 43 ? { grab: 1, spinL: 1 } : { y: air ? 0 : 1 }), 2.9),
  whiff: film('whiff', (f, air) => (f < 24 ? { y: 1 } : f < 34 ? { y: 1, ollie: 1 } : air > 8 ? { x: 1, y: 1, grab: 1 } : f > 200 && a.phase === 'ride' ? { y: 1 } : { y: 1 }), 7),
};
JSON.stringify({ spot, clips: Object.fromEntries(Object.entries(filmed).map(([k, v]) => [k, { start: v.start, end: v.end, secs: v.secs, rows: v.rows, log: v.log, kb: v.sheet.length / 1365 | 0 }])) })
