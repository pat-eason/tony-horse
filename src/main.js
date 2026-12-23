// App shell: renderer, options, the frame loop, and which screen owns it.
import * as THREE from 'three'; import './ui/fonts.js'; import './ui/style.css'; import './ui/glyphs.css';
import { Post } from './core/post.js'; import { Input } from './core/input.js'; import { audio } from './core/audio.js'; import { store, clamp } from './core/util.js'; import { loadFonts } from './data/brands.js'; import { Flow } from './ui/flow.js'; import { resOf, migrate, SHAPES } from './core/picture.js';
const canvas = document.getElementById('gl'), r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: import.meta.env.DEV });
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.setPixelRatio(1); r.autoClear = false;
export const DEFAULTS = { sfx: 0.8, music: 0.65, bright: 1, px: 1080, shadow: 4096, retro: 0, wild: 3, vibrate: 1, name: '', aspect: 0, prompts: 0, mlg: 0, loading: 0 };
const app = window.app = {
  r, post: new Post(r), input: new Input(), audio, ui: document.getElementById('ui'), opt: { ...DEFAULTS, ...migrate(store.get('opt', {})) }, W: 0, H: 0, view: null,
  applyOpt() { store.set('opt', this.opt); audio.setVol('sfx', this.opt.sfx); audio.setVol('music', this.opt.music); this.input.vibrate = !!this.opt.vibrate; this.input.prompts = this.opt.prompts | 0; const f = this.post.fin.uniforms; f.retro.value = this.opt.retro ? 1 : 0; this.resize(); },
  // the picture keeps its shape: 16:9 (or 4:3 from Options), centred, black bars take up the rest
  resize() { document.documentElement.classList.toggle('ar43', !!this.opt.aspect); const A = (SHAPES[this.opt.aspect] || SHAPES[0]).a, w = Math.floor(Math.min(innerWidth, innerHeight * A)), h = Math.round(w / A), box = `position:fixed;left:${Math.floor((innerWidth - w) / 2)}px;top:${Math.floor((innerHeight - h) / 2)}px;width:${w}px;height:${h}px;`, d = Math.min(devicePixelRatio || 1, 2); this.W = Math.round(w * d); this.H = Math.round(h * d); r.setSize(this.W, this.H, false); canvas.style.cssText = box + 'display:block'; this.ui.style.cssText = box + 'right:auto;bottom:auto;container-type:size;'; const R = resOf(this.opt), px = this.opt.retro ? Math.min(480, R.px) : R.px; this.post.scale = Math.min(1, px / this.H) * this.auto; this.post.samples = this.opt.retro ? 0 : R.aa; this.post.size(this.W, this.H); document.documentElement.style.setProperty('--u', clamp(Math.min(w / 80, h / 45), 7, 26) + 'px'); },
  auto: 1, slow: 0,
  unlocks() { this.flow?.unlocks(); },
};
await loadFonts(); app.applyOpt(); addEventListener('resize', () => app.resize());
document.addEventListener('visibilitychange', () => { if (document.hidden) app.view?.blur?.(); });
let last = performance.now(), acc = 0, n = 0;
/** drop internal resolution a notch if the GPU cannot hold frame rate */
function pace(dt) { acc += dt; if (++n < 90) return; const f = acc / n; acc = 0; n = 0; if (document.hidden) return; if (f > 1 / 42 && app.auto > 0.6) { app.auto -= 0.12; app.resize(); } else if (f < 1 / 58 && app.auto < 1 && ++app.slow > 12) { app.slow = 0; app.auto = Math.min(1, app.auto + 0.12); app.resize(); } }
app.step = (dt) => { app.input.poll(performance.now()); const ev = app.input.events(); app.flow.input(ev, dt); app.view?.update?.(dt); app.view?.render?.(dt); };
r.setAnimationLoop((t) => { const raw = (t - last) / 1000; last = t; if (app.manual) return; const dt = clamp(raw, 0, 0.05); if (raw < 0.2) pace(raw); app.step(dt); });
app.flow = new Flow(app); app.flow.boot();
if (import.meta.env.DEV) import('./game/drive.js').then((m) => m.install(app));
if (import.meta.hot) import.meta.hot.accept(() => location.reload());
