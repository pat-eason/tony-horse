// Google Analytics for the front page only: the game and the desktop app have none. The measurement id is data-ga in index.html; while that is empty, nothing is loaded.
const id = document.documentElement.dataset.ga, live = location.hostname === 'apps.pateason.dev', no = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
if (/^G-[A-Z0-9]+$/.test(id || '') && live && !no) {
  window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; const ads = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  gtag('consent', 'default', { ...ads, analytics_storage: 'granted' });
  gtag('consent', 'default', { ...ads, analytics_storage: 'denied', region: ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'] }); // no cookies where they need a yes first
  gtag('js', new Date()); gtag('config', id, { allow_google_signals: false });
  const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`; document.head.append(s);
  const say = (name, more = {}) => gtag('event', name, { ...more, transport_type: 'beacon' });
  document.addEventListener('click', (e) => { const h = e.target.closest?.('a')?.getAttribute('href') || ''; if (h === 'game/') say('play_game'); else if (h.includes('/latest/download/')) say('download_game', { file: h.split('/').pop() }); });
  document.addEventListener('trailer', () => say('play_trailer')); let heard = false; document.addEventListener('song', () => { if (!heard) say('play_music'); heard = true; }); // once a visit is enough
}
