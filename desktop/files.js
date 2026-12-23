// Which file an address means, and which part of it was asked for. Kept apart from Electron so it can be tested without it.
import path from 'node:path';
export function resolve(root, url) {
  let q; try { q = decodeURIComponent(new URL(url).pathname); } catch { return null; } if (q.includes('\0')) return null;
  const p = path.join(root, q === '/' ? 'index.html' : q); return p.startsWith(root + path.sep) ? p : null;
}
/** null: the whole file. false: nothing there. Otherwise [first, last] byte */
export function range(head, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(head || ''); if (!m || (!m[1] && !m[2])) return null;
  const a = m[1] ? +m[1] : Math.max(0, size - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1; return a > b || a >= size ? false : [a, b];
}
