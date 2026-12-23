// The soundtrack: every song in the game, listed from songs.json (tools/site.mjs writes it from the game's own data), and a player that stays with you down the page. Nothing is fetched from game/music/ before you press play.
const $ = (s) => document.querySelector(s), SONGS = await fetch('songs.json').then((r) => r.json()), root = $('#music'), bar = $('#bar'), A = new Audio(), time = (n) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`, esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, PLAY = svg('M7 4v16l13-8z'), PAUSE = svg('M6 4h4v16H6zM14 4h4v16h-4z'), small = (s) => `art/covers/${s.art}.jpg`, big = (s) => `game/covers/${s.art}.jpg`;
let at = -1, order = SONGS.map((_, i) => i), mixed = false, dragging = false, misses = 0; A.preload = 'none';

$('#songs').innerHTML = SONGS.map((s, i) => `<li><button type="button" data-i="${i}" aria-label="Play ${esc(s.title)} by ${esc(s.artist)}"><span class="no"><i>${i + 1}</i>${PLAY}<em><b></b><b></b><b></b></em></span><img src="${small(s)}" width="48" height="48" loading="lazy" alt=""><span class="ti"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></span><span class="al">${esc(s.album)}</span><span class="du">${time(s.secs)}</span></button></li>`).join('');
const rows = [...root.querySelectorAll('[data-i]')];

/** the big cover beside the list: the song that is on, or the one it opens with */
function card(s) { $('#now').innerHTML = `<img src="${big(s)}" width="640" height="640" loading="lazy" alt="Album cover: ${esc(s.album)} by ${esc(s.artist)}"><div><h3>${esc(s.title)}</h3><p class="who2"><b>${esc(s.artist)}</b>, from <cite>${esc(s.album)}</cite> (${s.year})</p><p class="bio">${esc(s.genre)}. ${esc(s.bio)}</p></div>`; }
function paint() {
  const on = !A.paused; root.classList.toggle('on', on); rows.forEach((b, i) => { const me = i === at; b.classList.toggle('me', me); if (me) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); b.setAttribute('aria-label', `${me && on ? 'Pause' : 'Play'} ${SONGS[i].title} by ${SONGS[i].artist}`); });
  for (const b of [$('#pp'), $('#all')]) { b.innerHTML = (on ? PAUSE : PLAY) + (b.id === 'all' ? `<span>${on ? 'Pause' : 'Play'}</span>` : ''); b.setAttribute('aria-label', on ? 'Pause' : 'Play'); }
}
function clock() { const d = SONGS[at]?.secs || 1, full = A.duration || d; if (!dragging) { $('#seek').max = full; $('#seek').value = A.currentTime; } const t = dragging ? +$('#seek').value : A.currentTime; $('#seek').style.setProperty('--at', (t / full) * 100 + '%'); $('#seek').setAttribute('aria-valuetext', `${time(t)} of ${time(full)}`); $('#t0').textContent = time(t); $('#t1').textContent = time(full); }
const start = () => A.play().catch((e) => { if (e.name === 'NotAllowedError') paint(); }); // a song that will not load ends up in A.onerror
function put(i) {
  const s = SONGS[(at = i)]; A.src = `game/music/${s.file}.mp3`; bar.hidden = false; document.body.classList.add('playing'); $('#bart').innerHTML = `<img src="${small(s)}" width="56" height="56" alt=""><span><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></span>`; $('#oops').textContent = ''; card(s); clock();
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: s.artist, album: s.album, artwork: [{ src: new URL(big(s), location.href).href, sizes: '640x640', type: 'image/jpeg' }] }); start();
}
const step = (d) => put(order[(order.indexOf(at) + d + order.length) % order.length]), next = () => step(1), prev = () => { if (A.currentTime > 3) { A.currentTime = 0; clock(); } else step(-1); }, toggle = () => { if (at < 0) put(order[0]); else if (A.paused) start(); else A.pause(); };
function mix() { mixed = !mixed; order = SONGS.map((_, i) => i); if (mixed) { for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } if (at >= 0) order = [at, ...order.filter((i) => i !== at)]; } document.querySelectorAll('.mix').forEach((b) => b.setAttribute('aria-pressed', String(mixed))); }

rows.forEach((b, i) => { b.onclick = () => (i === at ? toggle() : put(i)); }); $('#pp').onclick = $('#all').onclick = toggle; $('#next').onclick = next; $('#prev').onclick = prev; document.querySelectorAll('.mix').forEach((b) => { b.onclick = mix; });
$('#seek').oninput = () => { dragging = true; clock(); }; $('#seek').onchange = () => { A.currentTime = +$('#seek').value; dragging = false; clock(); };
const loud = (v) => { A.volume = v; $('#vol').value = v; $('#vol').style.setProperty('--at', v * 100 + '%'); }; let kept = null; try { kept = localStorage.getItem('tony-site-volume'); } catch { /* private window */ } loud(kept === null ? 0.8 : Math.min(1, Math.max(0, +kept || 0))); $('#vol').oninput = () => { loud(+$('#vol').value); try { localStorage.setItem('tony-site-volume', A.volume); } catch { /* private window */ } };
$('#shut').onclick = () => { A.pause(); bar.hidden = true; document.body.classList.remove('playing'); rows[at]?.focus({ preventScroll: true }); };
A.onplay = () => { bar.hidden = false; document.body.classList.add('playing'); document.dispatchEvent(new Event('song')); paint(); }; A.onpause = paint; A.ontimeupdate = A.onloadedmetadata = clock; A.onplaying = () => { misses = 0; }; A.onended = next;
A.onerror = () => { paint(); $('#oops').textContent = 'That song would not load. '; if (++misses < 3) setTimeout(() => { if (A.error) next(); }, 1500); }; document.addEventListener('trailer', () => A.pause()); // one sound at a time
if ('mediaSession' in navigator) for (const [k, f] of [['play', start], ['pause', () => A.pause()], ['nexttrack', next], ['previoustrack', prev], ['seekto', (e) => { A.currentTime = e.seekTime; }]]) try { navigator.mediaSession.setActionHandler(k, f); } catch { /* not in this browser */ }
card(SONGS[0]); paint(); clock(); root.classList.add('ready'); dispatchEvent(new Event('resize')); // the page is taller now
