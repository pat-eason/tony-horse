// node pack.mjs [--platform=darwin|win32|linux] [--arch=arm64|x64] [--game-only]     builds the game for the desktop, then wraps it in an app under desktop/out
// Mac: a .dmg. Windows: a .zip to unpack and run. Linux: a .deb, and a .tar.gz for everyone without dpkg. Run each on its own system.
// Signs when APPLE_SIGNING_IDENTITY is set, and has Apple check the app when APPLE_ID, APPLE_PASSWORD and APPLE_TEAM_ID are set too. GitHub Actions does both (.github/workflows/desktop.yml).
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { packager } from '@electron/packager';
const here = import.meta.dirname, root = path.dirname(here), arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] || d, pkg = JSON.parse(fs.readFileSync(path.join(here, 'package.json'), 'utf8')), game = path.join(here, 'game'), stage = path.join(here, 'stage'), E = process.env;
const platform = arg('platform', process.platform), arch = arg('arch', process.arch);
execFileSync(process.execPath, [path.join(root, 'node_modules/vite/bin/vite.js'), 'build', '--base=/', `--outDir=${game}`, '--emptyOutDir'], { cwd: root, stdio: 'inherit', env: { ...E, VITE_DESKTOP: '1' } }); fs.rmSync(path.join(game, 'sw.js'), { force: true });
if (process.argv.includes('--game-only')) process.exit(0);
fs.rmSync(stage, { recursive: true, force: true }); fs.mkdirSync(stage); for (const f of ['main.js', 'files.js', 'preload.cjs', 'icon.png']) fs.copyFileSync(path.join(here, f), path.join(stage, f));
fs.writeFileSync(path.join(stage, 'package.json'), JSON.stringify({ name: pkg.name, productName: pkg.productName, version: pkg.version, type: 'module', main: pkg.main, author: pkg.author, description: pkg.description }));
const sign = E.APPLE_SIGNING_IDENTITY, notary = sign && E.APPLE_ID && E.APPLE_PASSWORD && E.APPLE_TEAM_ID;
const [out] = await packager({ dir: stage, out: path.join(here, 'out'), overwrite: true, platform, arch, name: pkg.productName, executableName: 'tony-horse', appBundleId: 'dev.pateason.tony-horse', appCategoryType: 'public.app-category.arcade-games', appCopyright: 'Pat Eason', icon: path.join(here, 'icon'), electronVersion: pkg.devDependencies.electron, asar: true, prune: false, extraResource: [game], darwinDarkModeSupport: true,
  ...(sign ? { osxSign: { identity: sign, continueOnError: false } } : {}), ...(notary ? { osxNotarize: { appleId: E.APPLE_ID, appleIdPassword: E.APPLE_PASSWORD, teamId: E.APPLE_TEAM_ID } } : {}) });
fs.rmSync(stage, { recursive: true, force: true }); console.log(`${out}\n${sign ? 'signed' : 'not signed'}, ${notary ? 'checked by Apple' : 'not checked by Apple'}`);
if (platform === 'darwin') { // the usual disk image: drag the horse to Applications
  const dmg = path.join(here, 'out', `Tony-Horse-${pkg.version}-mac-${arch}.dmg`), tray = path.join(here, 'out', 'tray'); fs.rmSync(tray, { recursive: true, force: true }); fs.mkdirSync(tray);
  execFileSync('ditto', [path.join(out, pkg.productName + '.app'), path.join(tray, pkg.productName + '.app')]); fs.symlinkSync('/Applications', path.join(tray, 'Applications')); execFileSync('hdiutil', ['create', '-volname', 'Tony Horse', '-srcfolder', tray, '-ov', '-format', 'UDZO', dmg], { stdio: 'inherit' });
  fs.rmSync(tray, { recursive: true, force: true }); if (sign) execFileSync('codesign', ['--sign', sign, '--timestamp', dmg], { stdio: 'inherit' }); console.log(dmg, (fs.statSync(dmg).size / 1e6).toFixed(0) + ' MB');
}
const label = `Tony-Horse-${pkg.version}`, run = (c, a, o = {}) => execFileSync(c, a, { stdio: 'inherit', ...o }), size = (f) => console.log(f, (fs.statSync(f).size / 1e6).toFixed(0) + ' MB');
if (platform === 'win32') { const zip = path.join(here, 'out', `${label}-windows-${arch}.zip`), dir = path.join(here, 'out', 'Tony Horse'); fs.rmSync(dir, { recursive: true, force: true }); fs.renameSync(out, dir); fs.rmSync(zip, { force: true }); run('7z', ['a', '-tzip', '-mx=5', '-bso0', '-bsp0', zip, 'Tony Horse'], { cwd: path.join(here, 'out') }); size(zip); }
if (platform === 'linux') {
  const tar = path.join(here, 'out', `${label}-linux-${arch}.tar.gz`), deb = path.join(here, 'out', `${label}-linux-${arch}.deb`), box = path.join(here, 'out', 'deb'), put = (f, text, mode = 0o644) => { const p = path.join(box, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text, { mode }); };
  run('tar', ['-czf', tar, '--transform', 's,^[^/]*,tony-horse,', path.basename(out)], { cwd: path.join(here, 'out') }); size(tar);
  fs.rmSync(box, { recursive: true, force: true }); fs.mkdirSync(path.join(box, 'opt'), { recursive: true }); fs.cpSync(out, path.join(box, 'opt/tony-horse'), { recursive: true, verbatimSymlinks: true }); fs.mkdirSync(path.join(box, 'usr/share/icons/hicolor/512x512/apps'), { recursive: true }); fs.copyFileSync(path.join(here, 'icon.png'), path.join(box, 'usr/share/icons/hicolor/512x512/apps/tony-horse.png'));
  put('usr/share/applications/tony-horse.desktop', `[Desktop Entry]\nType=Application\nName=${pkg.productName}\nComment=The horse is the skateboard\nExec=/opt/tony-horse/tony-horse\nIcon=tony-horse\nCategories=Game;SportsGame;\nTerminal=false\n`);
  // Chromium's sandbox helper has to belong to root with the setuid bit where user namespaces are locked down (Ubuntu 23.10 and later)
  put('DEBIAN/postinst', '#!/bin/sh\nset -e\nchown root:root /opt/tony-horse/chrome-sandbox\nchmod 4755 /opt/tony-horse/chrome-sandbox\n', 0o755);
  put('DEBIAN/control', `Package: tony-horse\nVersion: ${pkg.version}\nSection: games\nPriority: optional\nArchitecture: ${arch === 'x64' ? 'amd64' : arch}\nMaintainer: Pat Eason <5049511+pat-eason@users.noreply.github.com>\nHomepage: https://apps.pateason.dev/tony-horse/\nDepends: libgtk-3-0t64 | libgtk-3-0, libnss3, libxss1, libasound2t64 | libasound2, libgbm1, libxtst6, xdg-utils\nDescription: ${pkg.productName}\n A skateboarding game where the horse is also the skateboard.\n`);
  run('dpkg-deb', ['--root-owner-group', '-Zxz', '--build', box, deb]); fs.rmSync(box, { recursive: true, force: true }); size(deb);
}
