// Everything you hear: one-shots, loops, layered landings, the jukebox, and the horses' voices.
import { asset } from './asset.js';
import { LOOSE } from '../world/matinfo.js'; import { SONGS } from '../data/songs.js'; import { store, clamp, pick } from './util.js';
const NAMES = 'land_clean1 land_clean2 land_clean3 land_perfect land_sketchy land_dirt land_wood land_metal bank1 bank2 bank3 tick special pickup goal ui_move ui_ok ui_back spray beep pop bail hoof_hard hoof_dirt grind_metal grind_wood whinny panic snort cheer ooh ufo glass smash moo chicken horn crane boing zap inflate whoosh splash choir amb_farm amb_school amb_city amb_beach amb_mall amb_track amb_ski amb_factory pony_laugh pony_squeal airhorn wub hitmarker ohh'.split(' ');
const FORM = { a: [820, 1250], o: [520, 900], e: [580, 1850], i: [360, 2200], u: [380, 820], y: [400, 1900] };
class Sound {
  constructor() { this.buf = {}; this.vol = { sfx: 0.9, music: 0.6, ...store.get('vol', {}) }; this.loops = {}; this.off = new Set(store.get('songsOff', [])); this.shuffle = store.get('shuffle', true); this.idx = 0; this.on = new Set(); this.ready = false; this.lastPlay = {}; }
  /** needs a user gesture */
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return this.loading; }
    const C = this.ctx = new (window.AudioContext || window.webkitAudioContext)(), g = (v, to) => { const n = C.createGain(); n.gain.value = v; n.connect(to); return n; };
    this.master = C.createDynamicsCompressor(); this.master.threshold.value = -9; this.master.ratio.value = 5; this.master.connect(C.destination); this.sfx = g(this.vol.sfx, this.master); this.mus = g(this.vol.music, this.master); this.duck = g(1, this.mus);
    const len = C.sampleRate * 1.3, ir = C.createBuffer(2, len, C.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; } this.verb = C.createConvolver(); this.verb.buffer = ir; this.wet = g(0.16, this.verb); this.verb.connect(this.sfx);
    this.el = new Audio(); this.el.preload = 'auto'; this.el.crossOrigin = 'anonymous'; const src = C.createMediaElementSource(this.el); this.an = C.createAnalyser(); this.an.fftSize = 512; this.fd = new Uint8Array(256); src.connect(this.an); this.an.connect(this.duck); this.el.addEventListener('ended', () => this.next(1, true)); this.el.addEventListener('error', () => { this.playing = false; });
    document.addEventListener('visibilitychange', () => { if (document.hidden) C.suspend(); else C.resume(); });
    return this.loading = Promise.all(NAMES.map(async (n) => { try { const r = await fetch(asset(`sfx/${n}.mp3`)); this.buf[n] = await C.decodeAudioData(await r.arrayBuffer()); } catch { /* one missing sound is not fatal */ } })).then(() => { this.ready = true; if (this.wantVox) this.loadVoices(this.wantVox); if (this.wantAmb) { const a = this.wantAmb; this.wantAmb = null; this.ambience(a); } });
  }
  setVol(k, v) { this.vol[k] = clamp(v); store.set('vol', this.vol); if (this.ctx) (k === 'sfx' ? this.sfx : this.mus).gain.setTargetAtTime(this.vol[k], this.ctx.currentTime, 0.03); }
  /** o: vol, rate, pan, var (random pitch), gap (min seconds between repeats), dry */
  play(n, o = {}) {
    const C = this.ctx, b = this.buf[n]; if (!C || !b || C.state !== 'running') return null; const t = C.currentTime; if (o.gap && t - (this.lastPlay[n] || -9) < o.gap) return null; this.lastPlay[n] = t;
    const s = C.createBufferSource(), g = C.createGain(); s.buffer = b; s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() - 0.5) * (o.var ?? 0.06)); g.gain.value = o.vol ?? 1; s.connect(g); let out = g; if (o.pan) { const p = C.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); g.connect(p); out = p; } out.connect(this.sfx); if (!o.dry) out.connect(this.wet); s.start(t + (o.at || 0), o.from || 0); return s;
  }
  /** fetch the recorded voices a stage needs and drop the rest. Half-rate mono: speech does not miss the top octave, memory does */
  async loadVoices(ids) {
    const V = this.vox ||= {}; for (const k of Object.keys(V)) if (!ids.includes(k)) delete V[k]; if (!this.ctx) { this.wantVox = ids; return; }
    for (const id of ids) if (!V[id]) try { const b = await (await fetch(asset(`sfx/vo/${id}.mp3`))).arrayBuffer(); V[id] = await new OfflineAudioContext(1, 1, 24000).decodeAudioData(b); } catch { /* they mime */ }
  }
  /** one recorded line. cue: [start, length] in seconds */
  vo(id, cue, o = {}) {
    const C = this.ctx, b = this.vox?.[id]; if (!C || !b || C.state !== 'running') return null; const s = C.createBufferSource(), g = C.createGain(), p = C.createStereoPanner(), t = C.currentTime; s.buffer = b; s.playbackRate.value = o.rate || 1; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((o.vol ?? 1) * 1.15, t + 0.012); p.pan.value = clamp(o.pan || 0, -1, 1);
    s.connect(g); g.connect(p); p.connect(this.sfx); p.connect(this.wet); s.start(t, Math.max(0, cue[0] - 0.02), cue[1] + 0.06); if ((o.vol ?? 1) > 0.4 && this.duck) this.duckFor(cue[1], 0.62); return s;
  }
  loop(key, n, vol, rate = 1) {
    const C = this.ctx; if (!C || !this.buf[n]) return; let L = this.loops[key]; if (L && L.n !== n) { this.stopLoop(key); L = null; }
    if (!L) { const s = C.createBufferSource(), g = C.createGain(); s.buffer = this.buf[n]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(this.sfx); s.start(); L = this.loops[key] = { s, g, n }; } L.g.gain.setTargetAtTime(vol, C.currentTime, 0.05); L.s.playbackRate.setTargetAtTime(rate, C.currentTime, 0.05);
  }
  stopLoop(key, fade = 0.12) { const L = this.loops[key]; if (!L) return; delete this.loops[key]; L.g.gain.setTargetAtTime(0, this.ctx.currentTime, fade / 3); L.s.stop(this.ctx.currentTime + fade * 2); }
  ambience(id) { if (!this.ready) { this.wantAmb = id; return; } if (!id) { this.stopLoop('amb', 0.8); return; } this.loop('amb', 'amb_' + id, 0.3); }
  stopAll() { for (const k of Object.keys(this.loops)) this.stopLoop(k); }
  // ---- the landing: a layered hit, because it is the sound you hear most. A tight clack, the surface underneath, and a reward on top.
  land(q, surf, impact, height = 0, pan = 0) {
    const v = clamp(0.5 + impact / 22, 0.45, 1); if (q === 'sketchy') { this.play('land_sketchy', { vol: v, pan }); this.play('snort', { vol: 0.35, pan, at: 0.12 }); } else this.play(pick(['land_clean1', 'land_clean2', 'land_clean3']), { vol: v, rate: 1.04 - clamp(height / 14) * 0.16, pan });
    const s = surf === 'wood' ? 'land_wood' : surf === 'metal' ? 'land_metal' : LOOSE[surf] ? 'land_dirt' : null; if (s) this.play(s, { vol: v * 0.75, pan }); if (q === 'perfect') this.play('land_perfect', { vol: 0.75, var: 0, pan, at: 0.03 });
    if (height > 3.4) this.thud(v);
  }
  thud(v) { const C = this.ctx; if (!C || C.state !== 'running') return; const o = C.createOscillator(), g = C.createGain(), t = C.currentTime; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.16); g.gain.setValueAtTime(v * 0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24); o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + 0.26); }
  bank(score) { this.play(score > 12000 ? 'bank3' : score > 2500 ? 'bank2' : 'bank1', { vol: 0.8, var: 0 }); if (score > 25000) this.play('cheer', { vol: 0.55 }); }
  hoof(surf, vol, rate = 1, pan = 0) { this.play(LOOSE[surf] ? 'hoof_dirt' : 'hoof_hard', { vol, rate: rate * (surf === 'wood' ? 0.82 : surf === 'metal' ? 1.22 : 1), var: 0.16, pan }); }
  ui(k) { this.play('ui_' + k, { vol: 0.55, var: k === 'move' ? 0.05 : 0, dry: true }); }
  /** one syllable of horse: a buzzy larynx through two vowel formants, with a whinny wobble */
  voice(q, pitch = 1, vol = 0.5) {
    const C = this.ctx; if (!C || C.state !== 'running') return; const t = C.currentTime, d = q.d * 0.95, o = C.createOscillator(), lfo = C.createOscillator(), lg = C.createGain(), g = C.createGain(), f0 = 118 * pitch; o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * 1.12, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.9, t + d); lfo.frequency.value = 23; lg.gain.value = f0 * 0.05; lfo.connect(lg); lg.connect(o.frequency);
    const F = FORM[q.v] || FORM.u; F.forEach((f, i) => { const b = C.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f * (0.86 + 0.08 * pitch); b.Q.value = i ? 9 : 6; const k = C.createGain(); k.gain.value = i ? 0.9 : 1.6; o.connect(b); b.connect(k); k.connect(g); }); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.025); g.gain.setValueAtTime(vol * 0.85, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.001, t + d); g.connect(this.sfx); o.start(t); lfo.start(t); o.stop(t + d + 0.02); lfo.stop(t + d + 0.02);
    if (/[.!?]/.test(q.end) && Math.random() < 0.4) this.play('snort', { vol: 0.22, rate: pitch, at: d });
  }
  // ---- jukebox
  get song() { return SONGS[this.idx]; }
  emit() { for (const f of this.on) f(this.song); }
  start(i) { this.unlock(); if (i !== undefined) this.idx = (i + SONGS.length) % SONGS.length; const u = asset(`music/${this.song.file}.mp3`); if (!this.el.src.endsWith(u)) this.el.src = u; this.el.play().then(() => { this.playing = true; this.emit(); }).catch(() => { this.playing = false; }); this.playing = true; this.emit(); }
  toggle() { if (!this.el?.src) return this.start(); if (this.el.paused) { this.el.play().catch(() => {}); this.playing = true; } else { this.el.pause(); this.playing = false; } this.emit(); }
  next(d = 1) { const L = SONGS.map((_, i) => i).filter((i) => !this.off.has(i)); if (!L.length) { this.playing = false; this.emit(); return; } let i; if (this.shuffle && d > 0 && L.length > 1) { do i = pick(L); while (i === this.idx); } else { i = this.idx; do i = (i + d + SONGS.length) % SONGS.length; while (this.off.has(i)); } this.start(i); }
  setOn(i, on) { if (on) this.off.delete(i); else this.off.add(i); store.set('songsOff', [...this.off]); if (!on && i === this.idx && this.playing) this.next(1); this.emit(); }
  setShuffle(v) { this.shuffle = v; store.set('shuffle', v); this.emit(); }
  /** drop the music for a moment, then bring it back */
  duckFor(sec, v = 0.25) { this.duckTo(v, 0.05); clearTimeout(this.dkT); this.dkT = setTimeout(() => this.duckTo(1, 0.4), sec * 1000); }
  duckTo(v, t = 0.2) { if (this.ctx) this.duck.gain.setTargetAtTime(v, this.ctx.currentTime, t); }
  /** 0..1 energy in the vocal range, for horses that sing along */
  level() { if (!this.an || !this.playing) return 0; this.an.getByteFrequencyData(this.fd); let s = 0; for (let i = 4; i < 30; i++) s += this.fd[i]; return clamp((s / 26 / 255 - 0.35) * 2.2); }
  bass() { if (!this.an || !this.playing) return 0; let s = 0; for (let i = 0; i < 4; i++) s += this.fd[i]; return clamp(s / 4 / 255); }
}
export const audio = new Sound();
