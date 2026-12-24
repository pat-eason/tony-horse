// The newest desktop download, for telling desktop players there is one. Asked of GitHub at most once an hour, and only while a desktop app is connected.
const URL = 'https://api.github.com/repos/pat-eason/tony-horse/releases/latest';
export function makeLatest({ ask = (u) => fetch(u, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'game-server' }, signal: AbortSignal.timeout(8000) }), every = 3600000, now = Date.now } = {}) {
  let v = '', at = -Infinity; return () => { if (now() - at >= every) { at = now(); Promise.resolve().then(() => ask(URL)).then((r) => (r.ok ? r.json() : null)).then((m) => { const t = /^v?(\d+\.\d+\.\d+)$/.exec(m?.tag_name || ''); if (t && !m.draft && !m.prerelease) v = t[1]; }).catch(() => {}); } return v; };
}
