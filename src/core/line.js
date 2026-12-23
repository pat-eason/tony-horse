// How good is this player's connection, and so: what is fetched ahead of time, and what waits until it is wanted?
// The first load is the speed test. The service worker times every real download (public/sw.js), so nothing extra is fetched to find out.
import { store } from './util.js'; import { DESKTOP } from './asset.js';
export const LOADING = ['Auto', 'Everything', 'Only what I need'];
export const PLANS = {
  wide: { name: 'wide', menus: /^\/(covers|brands|ui)\//, stages: true, songs: 'all' }, // the whole game, records and all, for next time
  fair: { name: 'fair', menus: /^\/(covers|brands|ui)\//, stages: true, songs: 'next' }, // everything but the records: one song ahead
  thin: { name: 'thin', menus: /^\/ui\//, stages: false, songs: 'stream' }, // stages when they are picked, songs as they play
};
/** rate: measured megabytes a second, or null. net: what the browser says, where it says anything (navigator.connection). want: the player's own choice from Options */
export function plan(rate, net = null, want = 0) {
  if (want === 1) return PLANS.wide; const slow = rate !== null && rate < 0.6, held = !!net?.saveData || want === 2;
  if (held || net?.type === 'cellular' || slow || (rate === null && /2g|3g/.test(net?.effectiveType || ''))) return PLANS.thin; // a phone plan may be fast and still cost money
  return rate === null || rate < 2.5 ? PLANS.fair : PLANS.wide;
}
/** megabytes a second over everything downloaded so far; the last visit's figure if this one has hardly downloaded anything */
export async function speed() {
  const sw = globalThis.navigator?.serviceWorker?.controller; let m = null;
  if (sw) m = await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = (e) => r(e.data); setTimeout(r, 400, null); sw.postMessage('line', [c.port2]); });
  if (m && m.bytes > 3e6 && m.ms > 300) { const v = m.bytes / 1000 / m.ms; store.set('line', +v.toFixed(2)); return v; } return store.get('line', null);
}
export const judge = async (want) => DESKTOP ? PLANS.wide : plan(await speed(), globalThis.navigator?.connection, want);
