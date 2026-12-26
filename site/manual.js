// The manual: a booklet that stands next to the box, comes to you when you click it, and turns its pages in 3D. Pages are art/manual/01.webp to 24.webp; without JavaScript the same links open the PDF.
const $ = (s) => document.querySelector(s), N = 24, LAST = N / 2, S = 10, still = document.documentElement.classList.contains('still'), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const TITLES = ['Front cover', 'Before you play', 'Contents', 'The story of Tony', 'Getting started', 'Letter pad', 'Symbol pad', 'Menu & screen', 'Your first run', 'Flips & grabs', 'Rails & ramps', 'Combos & specials', 'Create-A-Horse', 'The starting eight', 'Behind the gates', 'First four stops', 'Last four stops', 'Career goals', 'Multiplayer', 'The Neighbox', 'Options & support', 'Cheat codes', 'Notes', 'Back cover'];
const src = (p) => `art/manual/${String(p).padStart(2, '0')}.webp`, there = (p) => p >= 1 && p <= N, kept = new Map(), load = (p) => { if (!there(p)) return null; if (!kept.has(p)) { const i = new Image(); i.src = src(p); kept.set(p, i.decode().catch(() => kept.delete(p))); } return kept.get(p); }, near = (s) => [-2, -1, 0, 1, 2, 3].forEach((d) => load(s * 2 + d));
const mini = $('#mini'), make = (cls, tag = 'div') => { const e = document.createElement(tag); e.className = cls; return e; }, pic = () => { const i = new Image(); i.alt = ''; i.decoding = 'sync'; i.draggable = false; return i; };
const peek = () => { for (const p of [2, 3]) load(p)?.then(() => { const i = mini.querySelector(`[data-p="${p}"]`); if (!i.src) i.src = src(p); }); }; mini.addEventListener('pointerenter', peek); mini.addEventListener('focus', peek);
const seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; seen.disconnect(); peek(); Promise.all([load(2), load(3)]).then(() => mini.classList.add('peek')); }, { threshold: 0.8 }); if (!still) seen.observe(mini); // the cover cracks open once, so it reads as a thing you can pick up

// ------------------------------------------------------------------ the book: two stacks of paper and one leaf in the air. The leaf is ten strips, each hinged on the one before, so it can bend
const D = make('reader', 'dialog'); D.setAttribute('aria-label', 'The manual'); D.tabIndex = -1; D.innerHTML = `<div class="veil"></div><div class="desk"><div class="book"><div class="ground"></div><div class="stack l"><img alt="" decoding="sync" draggable="false"><b></b><u></u><i class="side"></i><i class="foot"></i></div><div class="stack r"><img alt="" decoding="sync" draggable="false"><b></b><u></u><i class="side"></i><i class="foot"></i><i class="fold"></i></div><div class="leaf"></div></div></div>
<div class="rail"><button type="button" class="prev" aria-label="Previous page">←</button><p role="status"><b></b><span></span></p><button type="button" class="next" aria-label="Next page">→</button><a href="media/tony-horse-manual.pdf" download>Download PDF</a><button type="button" class="shut">Close</button></div>`; document.body.append(D);
const desk = D.querySelector('.desk'), book = D.querySelector('.book'), L = D.querySelector('.l'), R = D.querySelector('.r'), leaf = D.querySelector('.leaf'), veil = D.querySelector('.veil'), ground = D.querySelector('.ground'), strips = []; for (let k = 0, at = leaf; k < S; k++) { const s = make('strip'), f = ['a', 'b'].map((c) => { const e = make(c), i = pic(), u = document.createElement('u'), g = document.createElement('b'); e.append(i, g, u); s.append(e); return { e, i, u, g }; }); at.append(s); at = s; strips.push({ s, f }); }
let pw = 400, thin = false, at = 0, side = 1, want = 0, pose = 0, turn = null, home = { x: 0, y: 0, k: 0.4 }, tilt = [0, 0], aim = [0, 0], due = 0, busy = false, shutting = false;
const pages = (s) => [s * 2, s * 2 + 1], pan = (s, d) => (s === 0 ? -0.5 : s === LAST ? 0.5 : thin ? -0.5 * d : 0), show = (el, p) => { const on = there(p); el.style.visibility = on ? '' : 'hidden'; if (on && el.dataset.p !== String(p)) { el.dataset.p = p; el.querySelector('img').src = src(p); el.classList.toggle('card', p === 1 || p === N); } };
function size() {
  const W = innerWidth, H = innerHeight - 76; thin = W < 760 && W < innerHeight; pw = Math.floor(Math.min(thin ? W - 28 : (W - 70) / 2, (H - (thin ? 40 : 84)) / 1.501, 640) / S) * S; const ph = Math.round(pw * 1.501), w = pw / S; book.style.setProperty('--pw', pw + 'px'); book.style.setProperty('--ph', ph + 'px');
  strips.forEach(({ s, f }, k) => { s.style.left = (k ? w : 0) + 'px'; s.style.width = w + 'px'; f.forEach(({ i, g }, back) => { i.style.left = g.style.left = -(back ? pw - (k + 1) * w : k * w) + 'px'; }); }); draw();
}
function draw() {
  const t = turn ? turn.t : 0, a = turn ? turn.a : at, b = turn ? turn.b : at, x = turn ? mix(pan(a, turn.da), pan(b, turn.db), turn.t) : pan(at, side), part = mix(a, b, t) / LAST, T = Math.max(5, pw * 0.02), k = pose;
  L.style.setProperty('--t', T * part + 'px'); R.style.setProperty('--t', T * (1 - part) + 'px'); veil.style.opacity = k; const s = mix(home.k, 1, k), up = Math.sin(Math.PI * k) * 0.06;
  book.style.transform = `translate3d(${mix(home.x, 0, k)}px,${mix(home.y, 0, k)}px,0) rotateX(${mix(3, still ? 0 : 9 + tilt[1], k)}deg) rotateY(${mix(24, tilt[0], k)}deg) scale3d(${s + up},${s + up},${s + up}) translateX(${x * pw}px)`;
  const wide = 1 - Math.abs(mix(pan0(a), pan0(b), t)) * 2; ground.style.transform = `translate3d(${mix(0, -pw, clamp(part * LAST))}px,0,${-T - 1}px)`; ground.style.width = pw * (1 + wide) + 'px'; ground.style.opacity = k;
  leaf.style.visibility = turn ? 'visible' : 'hidden'; const lift = Math.sin(Math.PI * t); L.querySelector('u').style.opacity = turn ? lift * 0.5 * clamp(t * 2 - 0.5) : 0; R.querySelector('u').style.opacity = turn ? lift * 0.5 * clamp(1.5 - t * 2) : 0; if (!turn) return;
  const stiff = a === 0 || b === LAST ? 0.18 : 1, bend = -Math.sin(Math.PI * 2 * t) * 74 * stiff, root = -180 * t; leaf.style.transform = `translateZ(${0.6 + lift * 1.5}px)`;
  strips.forEach(({ s: e, f }, n) => { e.style.transform = `rotateY(${n ? bend / (S - 1) : root}deg)`; const dark = Math.sin(clamp(-(root + (bend * n) / (S - 1)), 0, 180) * Math.PI / 180); f[0].u.style.opacity = dark * 0.42; f[1].u.style.opacity = dark * 0.3; });
}
const pan0 = (s) => (s === 0 ? -0.5 : s === LAST ? 0.5 : 0);
const run = (ms, step) => new Promise((done) => { if (still || !ms) { step(1); done(); return; } const t0 = performance.now(), f = (now) => { const t = clamp((now - t0) / ms); step(t); if (t < 1) requestAnimationFrame(f); else done(); }; requestAnimationFrame(f); }), frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

// ------------------------------------------------------------------ turning
function lift(a, b) { // pick up the leaf between two places in the book (a before b); everything in between goes with it
  const [la, ra] = pages(a), [lb, rb] = pages(b); show(L, la); show(R, rb); for (const { f } of strips) [ra, lb].forEach((p, i) => { if (f[i].i.dataset.p !== String(p)) { f[i].i.dataset.p = p; f[i].i.src = src(p); f[i].e.classList.toggle('card', p === 1 || p === N); } }); turn = { a, b, t: 0, da: 1, db: -1 };
}
async function drop(to, d) { at = to; side = to === 0 ? 1 : to === LAST ? -1 : d; const [l, r] = pages(at); show(L, l); show(R, r); await frame(); turn = null; draw(); near(at); say(); }
async function go(to, ms = 900, d = 0) {
  to = clamp(to, 0, LAST); if (to === at || busy) return; busy = true; const fwd = to > at, [a, b] = fwd ? [at, to] : [to, at]; await Promise.race([Promise.all([...pages(a), ...pages(b)].map(load)), new Promise((r) => setTimeout(r, 2500))]); lift(a, b); if (d) turn[fwd ? 'db' : 'da'] = d; turn.t = fwd ? 0 : 1; await run(ms, (t) => { turn.t = fwd ? ease(t) : 1 - ease(t); draw(); }); await drop(to, d || (fwd ? -1 : 1)); busy = false;
}
async function step(d) { // on a phone the two pages of a spread are two steps
  if (shutting || !D.open) return; if (thin && !busy && at > 0 && at < LAST && side !== d) { busy = true; const s = side; await run(260, (t) => { side = mix(s, d, ease(t)); draw(); }); side = d; busy = false; say(); return; }
  if (busy) { want = clamp(want + d, -3, 3); return; } want = 0; await go(at + d); while (want && !shutting) { const w = Math.sign(want); want -= w; await go(at + w, 480); }
}
function say() { const [l, r] = pages(at), on = thin ? [side > 0 ? r : l] : [l, r].filter(there), inner = on.filter((p) => p > 1 && p < N); D.querySelector('.rail b').textContent = inner.length ? `${inner.join(' and ')} of ${N}` : TITLES[on[0] - 1]; D.querySelector('.rail span').textContent = inner.map((p) => TITLES[p - 1]).join(', '); D.querySelector('.prev').disabled = at === 0; D.querySelector('.next').disabled = at === LAST; }

// ------------------------------------------------------------------ out of the box and back in
function whence() { const r = mini.getBoundingClientRect(); home = { x: r.left + r.width / 2 - desk.clientWidth / 2, y: r.top + r.height / 2 - desk.clientHeight / 2, k: mini.offsetWidth / pw }; }
async function open() {
  if (D.open) return; shutting = false; want = 0; at = 0; side = 1; pose = 0; turn = null; tilt = [0, 0]; aim = [0, 0]; near(1); await load(1); D.showModal(); D.focus(); size(); whence(); show(L, 0); show(R, 1); draw(); say(); await frame(); mini.classList.add('out');
  const fly = run(850, (t) => { if (!shutting) { pose = ease(t); draw(); } }); await new Promise((r) => setTimeout(r, still ? 0 : 480)); if (!shutting) await go(1, 1100, thin ? 1 : 0); await fly;
}
async function close() {
  if (shutting || !D.open) return; shutting = true; want = 0; while (busy) await frame(); whence(); const from = pose, back = go(0, 620); await new Promise((r) => setTimeout(r, still || at === 0 ? 0 : 260)); await run(620, (t) => { pose = from * (1 - ease(t)); draw(); }); await back; D.close();
}
D.addEventListener('close', () => { mini.classList.remove('out'); shutting = false; }); D.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
for (const a of document.querySelectorAll('[data-read]')) a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(); });
D.querySelector('.prev').onclick = () => step(-1); D.querySelector('.next').onclick = () => step(1); D.querySelector('.shut').onclick = close;
D.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (d) { e.preventDefault(); step(d); } else if (e.key === 'Home') go(0); else if (e.key === 'End') go(LAST); });
addEventListener('resize', () => { if (D.open) { size(); say(); } });

// ------------------------------------------------------------------ hands on: take a page by its edge and pull it over, or just click it
let grab = null; const spine = () => desk.clientWidth / 2 + pan(at, side) * pw;
desk.onpointerdown = (e) => { if (busy || shutting || e.button) return; const x = e.clientX - spine(), y = Math.abs(e.clientY - desk.clientHeight / 2); if (Math.abs(x) > pw * 1.04 || y > pw * 0.8) { grab = { out: true, x: e.clientX }; return; } const d = x > 0 ? 1 : -1, to = at + d; grab = { x: e.clientX, cx: spine(), r: Math.max(Math.abs(x), pw * 0.45), d, to, can: to >= 0 && to <= LAST && !(thin && at > 0 && at < LAST && side !== d), moved: false }; desk.setPointerCapture(e.pointerId); };
desk.onpointermove = (e) => {
  if (!grab) { if (!still && e.pointerType === 'mouse') { aim = [(e.clientX / innerWidth - 0.5) * 9, (0.5 - e.clientY / innerHeight) * 6]; sway(); } return; } if (grab.out) return; const dx = e.clientX - grab.x; if (!grab.moved && Math.abs(dx) < 7) return; if (!grab.moved) { grab.moved = true; if (grab.can && Math.sign(dx) === -grab.d) { busy = true; lift(Math.min(at, grab.to), Math.max(at, grab.to)); if (thin) turn[grab.d > 0 ? 'da' : 'db'] = side; grab.live = true; } }
  if (grab.live) { turn.t = clamp(Math.acos(clamp((e.clientX - grab.cx) / grab.r, -1, 1)) / Math.PI, 0.001, 0.999); draw(); }
};
desk.onpointerup = desk.onpointercancel = async (e) => {
  const g = grab; grab = null; if (!g) return; const dx = e.clientX - g.x; if (g.out) { if (Math.abs(dx) < 7) close(); return; } if (!g.live) { if (!g.moved) step(g.d); else if (e.type === 'pointerup') step(dx < 0 ? 1 : -1); return; }
  const t0 = turn.t, gone = g.d > 0 ? t0 : 1 - t0, over = e.type === 'pointerup' && gone > 0.22, end = over === g.d > 0 ? 1 : 0; await run(160 + 520 * Math.abs(end - t0), (t) => { turn.t = mix(t0, end, 1 - (1 - t) ** 3); draw(); }); await drop(over ? g.to : at, over ? -g.d : side); busy = false;
};
function sway() { due ||= requestAnimationFrame(function f() { tilt = tilt.map((v, i) => mix(v, aim[i], 0.12)); draw(); due = D.open && Math.hypot(tilt[0] - aim[0], tilt[1] - aim[1]) > 0.02 ? requestAnimationFrame(f) : 0; }); }
