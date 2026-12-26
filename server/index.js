// Static file server + WebSocket rooms: the front page (site/) at /, the game at /game/. `--dev` serves the game itself at / through Vite.
import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os'; import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws'; import { attachRooms } from './rooms.js'; import { makeHerd } from './herd.js'; import { makeLatest } from './latest.js';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), dev = process.argv.includes('--dev'), PORT = +process.env.PORT || 5199;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf', '.bin': 'application/octet-stream' };
const wss = new WebSocketServer({ noServer: true, maxPayload: 16384 }), rooms = attachRooms(wss, { out: () => herd.count(), latest: makeLatest() }), herd = makeHerd({ extra: rooms.apps });
const server = http.createServer(); let vite;
if (dev) {
  const { createServer } = await import('vite');
  vite = await createServer({ root, appType: 'spa', server: { middlewareMode: true, hmr: { server } } });
  server.on('request', (req, res) => { if (!herd.handle(req, res)) vite.middlewares(req, res); });
} else server.on('request', (req, res) => {
  if (herd.handle(req, res)) return; const dist = path.join(root, 'dist'); let p; try { p = path.normalize(path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname))); } catch { res.writeHead(400).end(); return; }
  if (p !== dist && !p.startsWith(dist + path.sep)) { res.writeHead(403).end(); return; }
  if (p === path.join(dist, 'game')) { res.writeHead(301, { Location: 'game/' + (req.url.match(/\?.*/)?.[0] || '') }).end(); return; } // relative, so it holds behind a proxy that strips /tony-horse
  if (!fs.existsSync(path.join(dist, 'index.html'))) { res.writeHead(500).end('Run `npm run build` first.'); return; }
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html'); if (!fs.existsSync(p)) { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not in this barn.'); return; }
  const st = fs.statSync(p), h = { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': p.includes('/assets/') ? 'public,max-age=31536000,immutable' : 'no-cache', ETag: `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"` }, m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (!m && req.headers['if-none-match'] === h.ETag) { res.writeHead(304, { ETag: h.ETag, 'Cache-Control': h['Cache-Control'] }).end(); return; }
  if (m) { const a = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1; if (a > b) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }).end(); return; } res.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1 }); fs.createReadStream(p, { start: a, end: b }).pipe(res); return; }
  res.writeHead(200, { ...h, 'Content-Length': st.size }); fs.createReadStream(p).pipe(res);
});
server.on('upgrade', (req, sock, head) => { if (/^\/(game\/)?ws$/.test(new URL(req.url, 'http://x').pathname)) wss.handleUpgrade(req, sock, head, (w) => wss.emit('connection', w, req)); else if (!dev) sock.destroy(); });
server.listen(PORT, () => {
  console.log(`\n  TONY HORSE is out of the gate: http://localhost:${PORT}`);
  for (const n of Object.values(os.networkInterfaces()).flat()) if (n.family === 'IPv4' && !n.internal) console.log(`  On your network:               http://${n.address}:${PORT}`);
  console.log('');
});
