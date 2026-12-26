// The sponsors: a pile of magazine ads (or logos) to leaf through. The list is sponsors.json, made from src/data/lore.js by tools/site.mjs; the pictures are the game's own.
const $ = (s) => document.querySelector(s), box = $('#sponsors'), pile = $('#pile'), tale = $('#tale'), slaps = $('#slaps'), hold = $('#sp-hold'), motion = document.documentElement.classList.contains('motion'), STAY = 10000;
const L = await fetch('sponsors.json').then((r) => r.json()), n = L.length, wrap = (i) => ((i % n) + n) % n;
const light = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).reduce((s, v, i) => s + [0.2126, 0.7152, 0.0722][i] * (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), 0), ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** the brand's brighter colour, as long as it can be read on its own background */
const accent = ([bg, ink, a, b]) => { const best = ratio(a, bg) >= ratio(b, bg) ? a : b; return ratio(best, bg) >= 4.5 ? best : ink; };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const pages = L.map((b) => { const p = make('div'), ad = make('img', 'ad'), logo = make('img', 'logo'); ad.width = 672; ad.height = 900; logo.width = logo.height = 512; ad.alt = `Magazine ad for ${b.name}: ${b.ad.join('. ')}`; logo.alt = `${b.name} logo`; for (const i of [ad, logo]) { i.draggable = false; i.decoding = 'async'; } p.append(ad, logo); return p; }); pile.append(...pages);
const tabs = L.map((b, i) => { const li = make('li'), t = make('button'), g = make('img'); t.type = 'button'; g.src = `art/brands/${b.id}.webp`; g.width = g.height = 160; g.alt = b.name; g.loading = 'lazy'; t.append(g); t.onclick = () => { stop(); go(i); }; li.append(t); return t.title = b.name, slaps.append(li), t; });
let at = -1, logos = false, near = false, playing = motion, over = false, timer = 0;
/** fetch only what is on show or about to be */
const fill = () => { if (!near) return; for (const d of [0, 1, 2, 3, -1]) { const i = wrap(at + d), [ad, logo] = pages[i].children, e = logos ? logo : ad; if (!e.getAttribute('src')) e.src = `game/brands/${L[i].id}${logos ? '.png' : '-poster.jpg'}`; } };
function go(to) {
  to = wrap(to); if (to === at) return; const was = at, b = L[to]; at = to; pages.forEach((p, i) => { const d = wrap(i - at); p.className = d < 3 ? `d${d}` : i === was || d === n - 1 ? 'gone' : ''; p.ariaHidden = String(d !== 0); });
  box.style.setProperty('--bg', b.c[0]); box.style.setProperty('--ac', accent(b.c)); const spot = make('p', 'spot'); spot.append(make('b', '', 'Spotted: '), b.spot + '.'); tale.replaceChildren(make('p', 'what', b.what), make('h3', '', b.name), make('p', 'tag', b.tag), make('p', 'text', b.text), spot); $('#sp-n').textContent = `${at + 1} of ${n}`;
  tabs.forEach((t, i) => t.setAttribute('aria-current', String(i === at))); const t = tabs[at].parentNode; slaps.scrollTo({ left: t.offsetLeft - slaps.offsetLeft - (slaps.clientWidth - t.offsetWidth) / 2, behavior: motion && was >= 0 ? 'smooth' : 'auto' }); fill(); tick();
}
/** moves on by itself until somebody takes over; waits while it is being read, or is out of sight */
function tick() { clearTimeout(timer); hold.textContent = playing ? 'Pause' : 'Play'; tale.ariaLive = playing ? 'off' : 'polite'; if (playing && near && !over) timer = setTimeout(() => (document.hidden ? tick() : go(at + 1)), STAY); }
function stop() { playing = false; tick(); }
const step = (d) => { stop(); go(at + d); }; $('#sp-next').onclick = () => step(1); $('#sp-back').onclick = () => step(-1); hold.onclick = () => { playing = !playing; tick(); };
box.querySelectorAll('[data-show]').forEach((b) => { b.onclick = () => { logos = b.dataset.show === 'logos'; pile.classList.toggle('logos', logos); box.querySelectorAll('[data-show]').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); fill(); }; });
let x0 = null; pile.onpointerdown = (e) => { if (e.button) return; x0 = e.clientX; pile.setPointerCapture(e.pointerId); }; pile.onpointerup = (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; step(dx > 40 ? -1 : 1); }; pile.onpointercancel = () => { x0 = null; }; // a tap or a swipe
box.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || e.altKey || e.metaKey || e.ctrlKey) return; e.preventDefault(); const tab = tabs.includes(document.activeElement); step(d); if (tab) tabs[at].focus({ preventScroll: true }); });
$('.show').onpointerenter = (e) => { if (e.pointerType === 'mouse') { over = true; tick(); } }; $('.show').onpointerleave = () => { over = false; tick(); };
go(0); new IntersectionObserver(([e]) => { near = e.isIntersecting; fill(); tick(); }, { rootMargin: '200px' }).observe(box); dispatchEvent(new Event('resize')); // page.js measures again
