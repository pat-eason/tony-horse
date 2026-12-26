# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Tony Horse's Pro Gaiter: a browser skateboarding game (three.js, plain ES modules, Vite) where the horse is also the skateboard. It plays like a PS2-era Tony Hawk game and should look like Xbox 360 / PS3. `README.md` covers controls, modes, cheats, download tiers and asset rebuild commands.

## Commands

```bash
npm run dev      # Node server with Vite middleware, http://localhost:5199 (also in .claude/launch.json)
npm start        # vite build + files.json + the front page, then serve dist/: / is site/, /game/ is the game (needed to exercise the service worker)
node tools/site-dev.mjs   # the front page at http://localhost:5200/tony-horse/, refreshed on save (`site` in .claude/launch.json)
npm test         # node --test
node --test test/stages.test.js
node --test --test-name-pattern=farm test/stages.test.js
node tools/check-stages.mjs farm   # geometry, rail, letter and glue report (no argument = all stages)
node tools/check-holes.mjs farm    # places a horse could fall through
SAMPLES=256 tools/bake.sh farm     # rebake a lightmap (needs Blender; set BLENDER if not on PATH)
```

There is no linter or formatter. Source is deliberately dense, with long lines and several statements or imports on each; match the file you are editing.

## Trying things in the browser

- `/?play=<stage>&mode=attack|territory|horse|free&n=2&h=3&ni=1` jumps into a run (`ni` skips the intro); `/?fast=1` skips to the title.
- Dev-only pages: `/stage-lab.html?s=farm&v=x,y,z,tx,ty,tz|...`, `/horse-lab.html?m=roster`, `/brand-lab.html`.
- In development `window.app` is the game, and `src/game/drive.js` adds deterministic helpers: `drive(script)`, `put(...)`, `roam(secs)`, `reach(rail)`, `check()`. They set `app.manual`, which stops the real-time loop.
- The service worker and IndexedDB cache are off in development.

## Architecture

**Shell and screens.** `src/main.js` owns the renderer, options and frame loop. `app.view` is whatever is on screen (a `Session`, `ShopView` or `Video`), and `ui/flow.js` holds every screen and transition outside a run.

**A run.** `game/session.js` holds the mode rules and goals for 1–4 local horses plus online ghosts. Each `game/actor.js` `Actor` joins a `Rider` (physics and tricks, `game/player.js`) to a `Horse` (`horse/`), a ragdoll and get-ups. The rider reports what happened through `on(name, data)`: the actor turns that into sound and effects, then passes it to the session for scoring.

**Stages are code, shared between browser and Node.** Each `world/stages/*.js` exports a definition with `build(B)` and `goals`, written against `world/builder.js`. The same build runs in the game (`world/stage.js`), in the tests and check tools, and in `tools/export-stage.mjs` for the Blender light bake. So `builder.js`, the stage files, `matinfo.js` and `modelinfo.js` (collision boxes and grind edges for `.glb` props) must stay free of DOM and three.js. After moving anything solid, rebake that stage's lightmap.

The stage id list is repeated: `world/stage.js`, `server/rooms.js`, `tools/bake.sh`, `tools/check-*.mjs` and several tests.

**Generation and caching.** Surfaces and horse bodies are grown at run time in a worker pool (`core/gen.js`), with a synchronous fallback, and kept in IndexedDB (`core/disk.js`), keyed by the built worker's hashed URL. Downloaded files are cached by `public/sw.js` under content hashes from `files.json`, which `tools/files.mjs` writes after the build. The list of cached folders under `public/` appears in both `sw.js` and `files.mjs`.
`core/line.js` turns the measured download speed into what is fetched ahead.

**Desktop app.** `desktop/` is an Electron wrapper with its own `package.json` (`npm run game`, `npm start`, `npm run pack`, and `npm test`, which the root tests do not cover). It builds the game with `VITE_DESKTOP=1`, exposed as `DESKTOP` in `core/asset.js`, serves it over `game://` with no service worker, and uses the website's multiplayer server. `.github/workflows/desktop.yml` publishes it on `v*` tags.

**Multiplayer.** `server/rooms.js` only relays: each client simulates its own horse, and the server owns membership, match start and the clock. Rooms are in memory.

**Live player count.** The browser game checks in every 30 seconds while someone is playing (`src/net/herd.js`); `server/herd.js` keeps the count in memory and answers at `/game/herd`. The main menu, the online screen and the front page show it. The desktop app must never check in (it promises to use the internet only for online rooms and for looking up the newest version), so the server counts it by its `game://` origin while it is in a room.

**Get-ups.** `horse/getup.js` holds the scenes that put a fallen horse back on its feet and `horse/cast.js` the people and props in them. The hand comes from `tools/models/hand.py`. A scene whose model has not downloaded is skipped (`need`). Do not add lamps in these scenes: a new light makes every material compile again and the game freezes; use `glow`, `shaft` and `flare`.

**Version and updates.** The number is `version` in `package.json` (keep `desktop/package.json` the same). `tools/files.mjs` writes it with the build name to `game/version.json`; `src/core/update.js` compares that with the running build and the main menu offers a reload. The desktop app reads the live `version.json` once when it opens (`news` in `desktop/main.js`; `TONY_NEWS` points tests elsewhere) and also hears about releases from the multiplayer server on the online screen (`server/latest.js`). What is new in each version is written in `src/data/news.js`, newest first: it goes into `version.json` and the update prompt, and a test wants an entry for the current version.

**Data.** Horses, tricks, brands, bands, songs (with per-line lyric timings) and voice lines live in `src/data/`. `data/vo-cues.js` is generated by `tools/vo-build.mjs`. The tests assert that data and files in `public/` agree (song count, recordings, lightmaps, models), so adding content usually means updating both.

## Hosting

- Anything fetched from `public/` must go through `asset()` in `src/core/asset.js`, or it will 404 under `/tony-horse/game/`.
- `site/` is the front page at `/tony-horse/` (plain HTML, CSS and JS, no build). `tools/site.mjs` copies it into `dist/` with the game's controller drawings and a `songs.json` made from `src/data/` for the page's music player (`site/player.js`, small covers in `site/art/covers/`), and fails if it asks for a file that is not there. `site/manual.js` is the 3D manual beside the box: its pages are `site/art/manual/01.webp` to `24.webp` and its download is `site/media/tony-horse-manual.pdf`, a lighter copy of `docs/manual/manual.pdf`, so a change to the manual means updating all three: edit `tools/manual/`, run `node tools/manual/build.mjs`, and copy the results where its header says. `site/sponsors.js` is the slideshow of the game's made-up brands: its words, and the stages each one can be spotted on, are in `src/data/lore.js` (a test checks them against the stages), its pictures are the game's own, and the small logos in `site/art/brands/` are 160 px copies. `site/stats.js` is Google Analytics for that page only (id in `data-ga` in `site/index.html`); the game and desktop app have none.
- Pushing to `main` deploys to production. CI is `docker build`, which runs `npm test`.
- `.dockerignore` is an allow-list and the `Dockerfile` copies only `tools/files.mjs` from `tools/`, so a test or build step that needs another file must add it to both.
