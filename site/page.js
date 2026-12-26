// The front page's moving parts: the reel, the scroll effects, which download is yours, a box you can pick up, and your controller.
import { GLYPHS, padKind } from './pad/core/glyphs.js'; import { NAMES } from './pad/ui/controls.js'; // the game's own button prompts (copied here by tools/site.mjs)
const $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)], clamp = (v) => Math.min(1, Math.max(0, v)), motion = document.documentElement.classList.contains('motion');

// the game used to live at this address: old links into a stage still work
const q = new URLSearchParams(location.search); if (['play', 'fast', 'video'].some((k) => q.has(k))) location.replace('game/' + location.search);

// ------------------------------------------------------------------ the reel behind the logo
const reel = $('#loop'), hush = $('#hush'); let stopped = false;
if (motion && !navigator.connection?.saveData) {
  reel.src = innerWidth < 900 ? 'media/loop-small.mp4' : 'media/loop.mp4'; hush.hidden = false; const go = () => { if (!stopped) reel.play().catch(() => {}); };
  hush.onclick = () => { stopped = !stopped; hush.textContent = stopped ? 'Play background' : 'Pause background'; if (stopped) reel.pause(); else go(); };
  new IntersectionObserver(([e]) => { if (e.isIntersecting) go(); else reel.pause(); }).observe($('.hero'));
}

// ------------------------------------------------------------------ scrolling: one pass per frame, writing only custom properties
const box = $('#case'), stages = $('.stages'), track = $('#track'), into = [$('.screen'), ...all('.win')]; let marks = [], a = 27, held = false;
const face = () => { box.style.setProperty('--turn', a + 'deg'); const k = ((a % 360) + 360) % 360; $('#turn').textContent = k > 90 && k < 270 ? 'Back to the front' : 'Turn it over'; };
function measure() {
  const wide = motion && innerWidth >= 900 && innerHeight >= 560; stages.classList.toggle('slide', wide); track.style.transform = ''; const far = wide ? Math.max(0, track.scrollWidth - innerWidth) : 0; stages.style.height = wide ? `${innerHeight + far}px` : '';
  const at = (el) => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; }; marks = { hero: $('.hero').offsetHeight, art: [at($('#art')), $('#art').offsetHeight - innerHeight], stages: [at(stages), far], box: [at($('.stand')), $('.stand').offsetHeight], into: into.map((el) => [el, at(el), el.offsetHeight]) }; move();
}
function move() {
  const y = scrollY, H = innerHeight; $('.hero').style.setProperty('--p', clamp(y / marks.hero).toFixed(4));
  const art = $('#art'), p = clamp((y - marks.art[0] + H * 0.35) / (marks.art[1] + H * 0.35)); art.style.setProperty('--p', p.toFixed(4)); all('.shout span').forEach((s, i) => { const t = clamp((p - 0.08 - i * 0.13) / 0.22); s.style.setProperty('--on', ((1 - t) ** 3).toFixed(4)); });
  if (marks.stages[1]) track.style.transform = `translate3d(${-clamp((y - marks.stages[0]) / marks.stages[1]) * marks.stages[1]}px,0,0)`;
  for (const [el, top, h] of marks.into) el.style.setProperty('--in', (el.className === 'screen' ? clamp((y + H - top) / (H * 0.75)) : clamp((y + H - top) / (H + h))).toFixed(4));
  if (!held) { const t = clamp((y + H - marks.box[0]) / (H * 0.5 + marks.box[1] / 2)); a = 27 + (1 - t) ** 2 * 150; face(); }
}
if (motion) {
  let due = 0; addEventListener('scroll', () => { due ||= requestAnimationFrame(() => { due = 0; move(); }); }, { passive: true }); addEventListener('resize', measure); addEventListener('load', measure); document.fonts?.ready.then(measure); measure();
  const seen = new IntersectionObserver((L) => { for (const e of L) if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }, { rootMargin: '0px 0px -12% 0px' });
  for (const [sel, step] of [['.tape h2, .sponsors h2, .blurb > *, .more article > div:not(.win), .say > *, .pad, .press h2, .get > h2, .tunes > h2, .lead', 0.06], ['.wall blockquote', 0], ['.dl li', 0.1]]) all(sel).forEach((el) => { el.classList.add('rise'); el.style.setProperty('--wait', `${([...el.parentNode.children].indexOf(el) * step).toFixed(2)}s`); seen.observe(el); });
} else face();

// ------------------------------------------------------------------ the trailer: from YouTube once data-youtube has a video id, else the copy in media/. Nothing is asked of YouTube before the click
const screen_ = $('.screen'), tube = screen_.dataset.youtube;
if (tube) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'roll'; b.innerHTML = '<img src="art/poster.jpg" width="1280" height="720" alt=""><span>Play trailer</span>';
  b.onclick = () => { document.dispatchEvent(new Event('trailer')); const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(tube)}?autoplay=1&rel=0&playsinline=1`; f.title = "Tony Horse's Pro Gaiter trailer"; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; b.replaceWith(f); f.focus(); }; screen_.replaceChildren(b); document.addEventListener('song', () => { if (!b.isConnected) screen_.replaceChildren(b); }); // one sound at a time
} else { const v = screen_.querySelector('video'); v.onplay = () => document.dispatchEvent(new Event('trailer')); document.addEventListener('song', () => v.pause()); }

// ------------------------------------------------------------------ the box
let from = null; $('#turn').onclick = () => { held = true; const k = ((a % 360) + 360) % 360; a = Math.round(a / 360) * 360 + (k > 90 && k < 270 ? 27 : 207); face(); };
box.onpointerdown = (e) => { held = true; from = { x: e.clientX, a }; box.setPointerCapture(e.pointerId); box.classList.add('held'); }; box.onpointermove = (e) => { if (from) { a = from.a + (e.clientX - from.x) * 0.6; face(); } }; box.onpointerup = box.onpointercancel = () => { from = null; box.classList.remove('held'); };

// ------------------------------------------------------------------ your download
export function system(ua, touch = 0) { // phones and tablets get no suggestion: there is nothing for them to install
  if (/iPhone|iPad|iPod|Android|CrOS/.test(ua) || (/Macintosh/.test(ua) && touch > 1)) return null; if (/Windows/.test(ua)) return { os: 'windows', name: 'Windows' }; if (/Macintosh|Mac OS X/.test(ua)) return { os: 'mac', name: 'Mac' };
  if (/Linux|X11/.test(ua)) return { os: 'linux', name: 'Linux', tar: /Fedora|SUSE|Arch|Red Hat|Gentoo/i.test(ua) }; return null;
}
const mine = system(navigator.userAgent, navigator.maxTouchPoints), card = mine && $(`[data-os=${mine.os}]`), get = $('#get');
if (card) {
  const link = card.querySelector(mine.tar ? 'small a' : '.btn'), small = { windows: '64-bit, Windows 10 or newer', mac: 'Apple Silicon, M1 or newer', linux: mine.tar ? '64-bit, .tar.gz' : '64-bit, .deb' }[mine.os];
  card.classList.add('you'); card.parentNode.prepend(card); get.href = link.href; get.innerHTML = `<b>Download for ${mine.name}</b><small>${small}</small>`; $('#others').hidden = false;
  // most browsers will not say which chip a Mac has. When one does and it is Intel, do not hand out an app that cannot start
  if (mine.os === 'mac') navigator.userAgentData?.getHighEntropyValues?.(['architecture']).then(({ architecture }) => { if (architecture !== 'x86') return; get.href = '#download'; get.innerHTML = '<b>Download the game</b><small>Windows, Linux and newer Macs</small>'; card.classList.remove('you'); $('#macchip').textContent = 'Needs Apple Silicon. This Mac has an Intel chip, so play in the browser instead.'; }).catch(() => {});
}

// ------------------------------------------------------------------ your controller
const say = $('#padsay'), pic = (k) => (k[0] === 'p' ? 'dualsense' : 'xbox'), HOME = '<b>Best with an Xbox or PlayStation controller.</b> Plug it in and press any button.', LIVE = $('#live').textContent;
const WORDS = { revert2: ['Revert', 'as you land from vert'], spinL: ['Spin left'], stick: ['Steer', 'up pushes, down brakes'], dpad: ['Steer, the old way', 'just like old times'], revert: ['Revert', 'either one will do'], spinR: ['Spin right'], grind: ['Grind', 'or lip trick, or wallride'], grab: ['Grab', 'hold it for points'], ollie: ['Ollie', 'hold to crouch, let go to jump'], flip: ['Flip', 'the whole horse goes round'], pause: ['Pause'] };
const PRESS = { revert2: 6, revert: 7, spinL: 4, spinR: 5, grind: 3, grab: 1, ollie: 0, flip: 2, pause: 9 }, W = 1000, H = 520, PW = 510; let kind = '', shown = '', lights = {}, SIZE = null;
/** the picture in the middle, and a line from each control to what it does. pads.json says where the controls are in each picture */
function show(k) {
  if (k === shown || !SIZE) return; shown = k; const G = GLYPHS[k], S = SIZE[pic(k)], f = PW / S.w, x0 = (W - PW) / 2, y0 = (H - S.h * f) / 2 + 22, at = (n) => [x0 + S.parts[n][0] * f, y0 + S.parts[n][1] * f, S.radii[n] * f], glyph = (n) => (n === 'dpad' ? G.dir('') : G[n]);
  let wires = '', labels = ''; const label = (n, x, y, side) => { labels += `<div class="lab ${side}" style="left:${x / 10}%;top:${(y / H) * 100}%"><b>${side === 'l' ? '' : glyph(n)}${WORDS[n][0]}${side === 'l' ? glyph(n) : ''}</b>${WORDS[n][1] ? `<small>${WORDS[n][1]}</small>` : ''}</div>`; };
  const column = (names, side) => names.forEach((n, i) => { const [x, y, r] = at(n), ly = 46 + (i + 0.5) * ((H - 60) / names.length), end = side === 'l' ? x0 - 22 : x0 + PW + 22, d = side === 'l' ? -1 : 1; wires += n === 'flip' ? `M${x} ${y + r}V${ly}H${end}` : `M${x + d * Math.min(r, 14)} ${y}L${side === 'l' ? x0 - 4 : x0 + PW + 4} ${ly}H${end}`; label(n, end + d * 8, ly, side); });
  column(['revert2', 'spinL', ...['stick', 'dpad'].sort((a, b) => S.parts[a][1] - S.parts[b][1])], 'l'); column(['revert', 'spinR', 'grind', 'grab', 'ollie', 'flip'], 'r'); const [mx, my, mr] = at('pause'); wires += `M${mx} ${my - mr}V${y0 - 14}`; label('pause', mx, y0 - 30, 'm');
  $('#pad').innerHTML = `<div class="dia"><div class="shot" style="left:${x0 / 10}%;top:${(y0 / H) * 100}%;width:${PW / 10}%"><img src="art/pad-${pic(k)}.webp" width="${S.w}" height="${S.h}" alt="${pic(k) === 'xbox' ? 'An Xbox Series controller' : 'A DualSense controller'}">${Object.keys(S.parts).map((n) => `<i data-part="${n}" style="left:${(S.parts[n][0] / S.w) * 100}%;top:${(S.parts[n][1] / S.h) * 100}%;width:${(S.radii[n] / S.w) * 270}%"></i>`).join('')}</div><svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${wires}"/></svg>${labels}</div>`;
  lights = Object.fromEntries([...$('#pad').querySelectorAll('i')].map((i) => [i.dataset.part, i])); $('#moves').innerHTML = ['ollie', 'flip', 'grab', 'grind', 'spinL', 'spinR', 'stick', 'revert'].map((n) => `<li>${G[n]}${WORDS[n][0]}</li>`).join(''); all('[data-pad]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pad[0] === k[0])));
}
all('[data-pad]').forEach((b) => { b.onclick = () => show(b.dataset.pad); }); fetch('art/pads.json').then((r) => r.json()).then((j) => { SIZE = j; show(kind || 'xbox'); });
let was = false; const pads = () => [...(navigator.getGamepads?.() || [])].filter((p) => p?.connected);
function poll() {
  const p = pads()[0]; if (!p) { kind = ''; $('#pads').classList.remove('on'); say.innerHTML = HOME; $('#live').textContent = LIVE; return; } const k = padKind(p.id), down = (i) => !!p.buttons[i]?.pressed, push = (i) => Math.hypot(p.axes[i] || 0, p.axes[i + 1] || 0) > 0.35;
  if (k !== kind) { kind = k; show(k === 'xbox360' ? 'xbox' : k); $('#pads').classList.add('on'); say.innerHTML = `<b>${NAMES[k]} connected.</b> Press ${GLYPHS[k].pause} to play.`; $('#live').textContent = `That is ${/^X/.test(NAMES[k]) ? 'an' : 'a'} ${NAMES[k]}. Tony approves.`; was = true; }
  for (const n in lights) lights[n].classList.toggle('hit', n === 'stick' ? push(0) : n === 'rstick' ? push(2) : n === 'dpad' ? [12, 13, 14, 15].some(down) : down(PRESS[n])); const start = down(9); if (start && !was) { location.href = 'game/'; return; } was = start; requestAnimationFrame(poll);
}
addEventListener('gamepadconnected', () => { if (!kind) poll(); }); if (pads().length) poll();

// ------------------------------------------------------------------ how many are playing right now (server/herd.js). One horse on its own is left in peace
const herd = $('#herd'), look = () => { if (document.hidden) return; fetch('game/herd', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { n: 0 })).then(({ n }) => { herd.hidden = !(n > 1); herd.textContent = `${n} horses playing right now`; }).catch(() => { herd.hidden = true; }); };
look(); setInterval(look, 30000); document.addEventListener('visibilitychange', look);
