// The desktop app: one window, and the whole game read from this machine. The network is for online rooms (src/net/client.js) and one small file, read when the game opens, that says which version is the newest.
import { app, BrowserWindow, Menu, protocol, ipcMain, net, powerSaveBlocker, session, shell } from 'electron';
import fs from 'node:fs'; import path from 'node:path'; import { Readable } from 'node:stream'; import { resolve, range } from './files.js';
const here = import.meta.dirname, GAME = app.isPackaged ? path.join(process.resourcesPath, 'game') : path.join(here, 'game'), HOME = 'game://tony-horse/', TITLE = "Tony Horse's Pro Gaiter", SITE = 'https://apps.pateason.dev/tony-horse/', NEWS = process.env.TONY_NEWS || SITE + 'game/version.json'; // tests bring their own
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.json': 'application/json', '.glb': 'model/gltf-binary' };
app.setName(TITLE); if (process.platform === 'win32') app.setAppUserModelId('dev.pateason.tony-horse'); if (process.platform === 'linux') app.commandLine.appendSwitch('class', 'tony-horse'); /* the taskbar finds the icon by these */
app.setAboutPanelOptions({ applicationName: TITLE, applicationVersion: app.getVersion(), copyright: 'Copyright © 2026 Pat Eason', credits: 'A game by Pat Eason. Built with Claude, three.js and Electron. Art by Astra. Music, voices and sound effects generated with ElevenLabs (elevenlabs.io).', authors: ['Pat Eason'], website: SITE, iconPath: path.join(here, 'icon.png') });
if (process.env.TONY_DATA) app.setPath('userData', process.env.TONY_DATA); // tests keep their own saves
// a proper address of its own, so saves have somewhere to live and stay there between versions
protocol.registerSchemesAsPrivileged([{ scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); // a press on a controller does not count as a click, and the song has to start all the same
app.commandLine.appendSwitch('force_high_performance_gpu');
let win = null;
function serve(req) {
  const p = resolve(GAME, req.url); let st; try { st = p && fs.statSync(p); } catch {} if (!st?.isFile()) return new Response('Not in this barn', { status: 404 });
  const h = { 'Content-Type': TYPE[path.extname(p)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' }, r = range(req.headers.get('range'), st.size);
  if (r === false) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${st.size}` } });
  const [a, b] = r || [0, st.size - 1]; h['Content-Length'] = String(st.size ? b - a + 1 : 0); if (r) h['Content-Range'] = `bytes ${a}-${b}/${st.size}`;
  return new Response(st.size ? Readable.toWeb(fs.createReadStream(p, { start: a, end: b })) : null, { status: r ? 206 : 200, headers: h });
}
function open() {
  const f = path.join(app.getPath('userData'), 'window.json'); let was = {}; try { was = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {}
  win = new BrowserWindow({ width: was.width || 1280, height: was.height || 720, minWidth: 640, minHeight: 360, useContentSize: true, ...(was.full ? { fullscreen: true } : {}), /* a plain false would switch full screen off for good on a Mac */ title: TITLE, backgroundColor: '#000', autoHideMenuBar: true, ...(process.platform === 'linux' ? { icon: path.join(here, 'icon.png') } : {}), webPreferences: { preload: path.join(here, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, devTools: !app.isPackaged } });
  win.on('page-title-updated', (e) => e.preventDefault()); win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(HOME)) e.preventDefault(); });
  const tell = () => win?.webContents.send('full', win.isFullScreen()); win.on('enter-full-screen', tell); win.on('leave-full-screen', tell);
  win.on('close', () => { const [width, height] = win.isFullScreen() ? [was.width, was.height] : win.getContentSize(); try { fs.writeFileSync(f, JSON.stringify({ width, height, full: win.isFullScreen() })); } catch {} }); win.on('closed', () => { win = null; });
  // holding a controller does not count as using the computer, so the screen would dim in the middle of a run
  let awake = null; win.on('focus', () => { awake ??= powerSaveBlocker.start('prevent-display-sleep'); }); win.on('blur', () => { if (awake !== null) powerSaveBlocker.stop(awake); awake = null; });
  win.loadURL(HOME + (process.env.TONY_QUERY || ''));
}
/** { version, news } from the website, or null without a connection. Nothing about the player or the computer goes with it */
const news = async () => { try { const r = await net.fetch(NEWS, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(8000), headers: { 'User-Agent': 'tony-horse' } }); return r.ok ? await r.json() : null; } catch { return null; } };
const full = () => win?.setFullScreen(!win.isFullScreen()), mine = (e) => e.senderFrame?.url.startsWith(HOME);
if (!app.requestSingleInstanceLock()) app.quit(); else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    protocol.handle('game', serve); session.defaultSession.setPermissionRequestHandler((_, what, ok) => ok(what === 'fullscreen')); ipcMain.on('quit', (e) => mine(e) && app.quit()); ipcMain.on('full', (e) => mine(e) && full()); ipcMain.on('site', (e) => mine(e) && shell.openExternal(SITE + '#download')); /* only ever this one page */ ipcMain.handle('isFull', () => !!win?.isFullScreen()); ipcMain.handle('news', (e) => (mine(e) ? news() : null));
    // no Reload or Close shortcuts: Ctrl+W and Ctrl+R are too close to the controls
    Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: TITLE, submenu: [{ role: 'about' }, { type: 'separator' }, ...(process.platform === 'darwin' ? [{ role: 'hide' }, { role: 'hideOthers' }, { type: 'separator' }] : []), { role: 'quit' }] }, { role: 'editMenu' }, { label: 'View', submenu: [{ label: 'Full Screen', accelerator: process.platform === 'darwin' ? 'Ctrl+Command+F' : 'F11', click: full }] }]));
    open(); app.on('activate', () => { if (!win) open(); });
  });
  app.on('window-all-closed', () => app.quit());
}
