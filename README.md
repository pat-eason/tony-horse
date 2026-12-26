<p align="center"><img src="docs/logo.png" alt="Tony Horse's Pro Gaiter" width="620"></p>

<p align="center"><b>No skateboard. Just horse.</b><br>A browser homage to the classic Tony Hawk games in which the horse is the skater <i>and</i> the skateboard.<br>A game by Pat Eason.</p>

<p align="center"><a href="https://apps.pateason.dev/tony-horse/game/"><b>Play it now</b></a> &nbsp;·&nbsp; <a href="https://apps.pateason.dev/tony-horse/">Trailer and downloads</a></p>

![Tony Horse over the pool at Mane Beach](docs/screens/beach.jpg)

| | |
|---|---|
| ![Hay Fever Farm](docs/screens/farm.jpg) | ![Hoofstra High](docs/screens/school.jpg) |
| ![Colt City](docs/screens/city.jpg) | ![The Gallop-ria](docs/screens/mall.jpg) |
| ![Churchill Frowns](docs/screens/track.jpg) | ![Aspen Stables](docs/screens/ski.jpg) |
| ![The Glue Factory](docs/screens/factory.jpg) | ![Picking a horse in the barn skate shop](docs/screens/select.jpg) |
| ![Create-A-Horse](docs/screens/workshop.jpg) | ![The jukebox](docs/screens/jukebox.jpg) |

It plays like the PlayStation 2 era and is built to look like the Xbox 360 and PlayStation 3 era: eight stages, eighteen horses, forty-two original songs, split-screen for four and online for eight.

<p align="center"><img src="docs/box/case.jpg" alt="The box: Tony Horse's Pro Gaiter for NeighStation 2" width="820"></p>

It comes with a box and a 24-page manual, like games used to: [front](docs/box/front.jpg), [printable sleeve](docs/box/wrap.jpg), [manual (PDF)](docs/manual/manual.pdf). The cheat codes are on page 22, in somebody else's handwriting.

![Pages from the manual](docs/manual/spreads.jpg)

## Run it

```bash
npm install
npm run dev      # development, http://localhost:5199
npm start        # production build + server on the same port
npm test
```

`PORT=8080 npm start` changes the port. The server prints an address for other machines on your network; they can join online games through it. To play over the internet, run the same Node process on any host that allows WebSockets.

The first visit loads the intro tape and its song in full, so neither stutters. The rest arrives quietly while the tape plays, so the tape cuts straight to the title with the music still going. Skip the tape early and there is a short second load for the menus. After that the game keeps its files on your machine and starts in a few seconds. Songs are saved in the background while you play, about 290 MB in all. A new build only fetches what changed. This needs `npm start` and either `localhost` or HTTPS; over plain HTTP on a local network the browser's ordinary cache is used instead.

How much arrives early depends on the connection, which the game times while the loading bar fills:

| Speed | What happens |
|---|---|
| 2.5 MB/s and up | everything is fetched ahead: stages, voices and all forty-two songs |
| 0.6 to 2.5 MB/s, or not known yet | everything except the songs, which stream one ahead |
| Below 0.6 MB/s, mobile data or data saver | stages load when picked and songs stream |

Options → Downloads overrides the guess.

## Desktop app

`desktop/` wraps the game in an app for Macs with Apple Silicon, 64-bit Windows and 64-bit Linux. Everything is inside it, all forty-two songs included, so nothing streams and it plays without a connection. Only online rooms need the internet, and they are the same rooms the website uses. When it opens it also reads one small file from the website, to say when there is a newer version. Full screen is in Options, and the main menu gets a way out: Hang Up Your Shoes.

```sh
npm install && cd desktop && npm install
npm run game     # build the game for the desktop
npm start        # run it in a window
npm run pack     # make the app for the system you are on, in desktop/out (about 400 MB): .dmg, .zip, or .deb and .tar.gz
```

Released copies are built and signed by GitHub Actions (`.github/workflows/desktop.yml`). Set `version` in `package.json` and `desktop/package.json`, and in the download section of `site/index.html`, then push the matching tag, for example `v1.0.0`. Running the workflow by hand builds the app without publishing it. Signing needs these repository secrets: `APPLE_CERTIFICATE` (the .p12 file in base64), `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY`, `APPLE_ID`, `APPLE_PASSWORD` (an app-specific password) and `APPLE_TEAM_ID`. If any is missing, the release stays a draft.

## Controls

| | Keyboard | Xbox | PlayStation |
|---|---|---|---|
| Steer, push, brake | WASD / arrows | left stick, d-pad | left stick, d-pad |
| Crouch, release to ollie | K or Space | A | ✕ |
| Flip trick + direction | J | X | □ |
| Grab + direction (hold) | L | B | ○ |
| Grind, lip trick, wallride | I | Y | △ |
| Spin in the air | Q / E, U / O | LB / RB | L1 / R1 |
| Revert | Shift | LT / RT | L2 / R2 |
| Pause | Esc | Menu | Options |

- **Manewal** (balance on two legs): up, down on the ground. **Nose manewal**: down, up. Balance with up and down.
- **Specials**: fill the meter, then two directions plus a button. Each horse's signature is on its select card.
- **Push** by holding up. Let go and the horse coasts to a stop.
- Two people can share one keyboard: player one uses WASD with F G H T, player two uses the arrows with the number pad.
- Prompts on screen match the pad in your hands (Xbox 360, Xbox, PS3, PS4, PS5, Switch). **Options > Button prompts** overrides the guess.
- The intro tape plays every time the game starts. Hold ✕ or A (or the X key) for three seconds to skip it.

## Modes

Career, Single Session, Free Range, Create-A-Horse. In the workshop, the right stick turns your horse and zooms in and out (Q and E to turn, Z and X to zoom, or drag and scroll with a mouse), and the camera moves in on whatever part you are changing. Multiplayer: Trot Attack, Mark Your Territory and Free Range online for up to 8; the same plus H.O.R.S.E. in split-screen for up to 4.

The first time you press start, the game asks how you want the picture and then shows the controls for whatever you are holding. Both picture settings stay in **Options**.

| Resolution | |
|---|---|
| NeighStation 2 (448 lines) | Just like old times. Jagged edges included. |
| NeighStation 3 (720 lines) | Just like slightly less old times. |
| Full Hay-D (1080 lines) | The default. |
| Quad Hay-D (1440 lines) | You can count the flies. |

The game never draws more lines than your window has, and drops by itself if the frame rate does. Picture shape is 16:9 or 4:3, with black bars where needed. **MLG Pro mode**, also in Options, celebrates big combos the way 2008 would have wanted.

## Stages

| | Stage | Career goals needed |
|---|---|---|
| 1 | Hay Fever Farm | 0 |
| 2 | Hoofstra High | 0 |
| 3 | Colt City | 3 |
| 4 | Mane Beach | 6 |
| 5 | The Gallop-ria (mall) | 10 |
| 6 | Churchill Frowns (racetrack) | 16 |
| 7 | Aspen Stables (ski resort) | 22 |
| 8 | The Glue Factory | 30 |

Every stage is open from the start outside Career. Each has 13 or 14 goals, five letters, five bottles of glue and a resident gang of ponies. Horses do not like ponies.

Ten of the eighteen horses are locked. The hints on the select screen say how to earn them.

## Cheat codes

**Options > Cheats**, type the word, press Enter. Type it again to switch it off. Codes take effect from the next run you start.

| Code | What it does |
|---|---|
| `BIGHEAD` | Big heads. Same brains. |
| `MOONSHOES` | Less than half the gravity |
| `GLUESTICK` | Your horse leaves a trail of glue |
| `FULLHAY` | The special meter never empties |
| `HORSEPLAY` | Perfect balance on every grind and manewal |
| ↑ ↑ ↓ ↓ ← → ← → | On any menu, with a pad or the arrow keys. Unlocks somebody who should not exist. |

## Easter eggs

<details>
<summary>Spoilers: secret horses, hidden jokes and things that react when you hit them</summary>

**Secret horses**

| Horse | How |
|---|---|
| MISSING_HORSE | The arrow code above |
| Pat Neigh-son | Watch the credits to the very end (Extras) |
| Area Fifty-Hoof | Get abducted by aliens twice while getting up from a bail, playing alone. **Options > Silliness** must be on "All of it", which it is unless you changed it. |
| Maximus Minimus | Land a 50,000 point combo. He is thirty-one inches tall and he is not a pony. |
| Butterscotch Biscuit | Flatten 20 ponies. She is one, and she has opinions about it. |
| Eunice Corn, Peg Assist, Elmare Gluefoot | Find 5, 15 and all 40 bottles of Elmare's Glue |
| The Trojan, KnightMare | Complete 10 and 40 career goals |

**On the menus**

- Type `GLUE` on any menu. The shop takes it badly. Type it again to clean up.
- Sir Loin, who runs the shop, is a cow. Everyone is being polite about it.
- On the horse select screen, press X / □ to hear a horse talk about itself.
- Leave the shop alone for a while and the horses start talking.
- **Options > It is 2001 mode** plays the game through a composite cable. **MLG Pro mode** brings back 2009 whenever you land something ridiculous.

**In the stages**

- Fifteen percent is the correct amount to tip a cow. (Farm)
- Ring the dinner bell. (Farm)
- Ride over a broken hydrant. (City)
- Get past mall security without going around him. (Mall)
- Enter the science fair. (School)
- Boomboxes skip the song when you ride into them.
- Ponies react to being jumped over. Then to being landed on. Your horse answers back, and one of the horses is related to them.
- Stand still too long and the crowd turns on you. One sweet old lady needs new violin strings.
- The Glue Factory would like you to know who Barbara was.

</details>

## Layout

| | |
|---|---|
| `src/game` | physics, tricks, scoring, camera, match rules |
| `src/horse` | horse mesh, coat, hair, rig, animation, ragdoll, get-ups, talking mouth |
| `src/core` | renderer, lighting, input, controller glyphs, audio, background workers, loading, connection check and the local file cache |
| `src/world` | stage builder, surfaces, foliage, props, people, ponies |
| `src/world/stages` | the eight stages and the barn skate shop; `dress-*.js` for shopfronts and facades, `clutter.js` for the small stuff |
| `src/ui` | menus, first-run setup, HUD, intro tape, loading horse, album covers |
| `src/data` | horses, tricks, brands, bands, songs with full lyrics, voice lines |
| `server` | static files, WebSocket rooms and the live player count (`/game/herd` shows it as JSON, by stage and mode) |
| `site` | the front page: trailer, box, downloads. `tools/site.mjs` puts it next to the game after a build |
| `tools/trailer` | how the trailer was filmed, rendered, cut and mixed |
| `desktop` | the desktop app around the game, its icon and its packaging |
| `tools` | Blender and Python asset builders, light baking, stage checks |

### The crowd

`src/world/crowd.js` runs the people. Twenty of them, from schoolkids to pensioners, are cast eight to ten to a stage. They stroll, chat, read, order food, sweep, feed pigeons and take photos. They also watch you: big combos draw a crowd, bails get laughed at, and anyone in your way dives. Their lines are recorded, with captions, and play from where the speaker is standing.

### Rebuilding assets

Everything below needs [Blender](https://www.blender.org) and is only for changing the game, not for playing it.

| To change | Run |
|---|---|
| a prop | `blender -b -P tools/assets/build.py -- bench taxi` |
| a person | `blender -b -t 3 -P tools/models/people2.py -- ped8` |
| a farm animal | `blender -b -P tools/models/animals.py -- cow pig hen` |
| the giant hand | `blender -b -t 5 -P tools/models/hand.py` |
| a surface | `blender -b -P tools/tex.py -- <folder of photos> brick` |
| the horse on the loading screens | run `tools/loader/film.js` in the development page, then save its sheets to `public/ui/loader/` |
| a stage's light, after moving anything solid | `SAMPLES=256 tools/bake.sh farm` |

### Checks

- `npm test`: data, physics, input, voices, server, connection check and the local file cache
- `node tools/check-stages.mjs`: broken geometry, letters and glue in every stage
- `node tools/check-holes.mjs`: gaps a horse could fall through

Testing shortcuts: `/?play=farm|school|city|beach|mall|track|ski|factory`, plus `&mode=attack|territory|horse|free`, `&n=2` for split-screen, `&h=3` for a horse and `&ni=1` to skip the stage intro. `/?fast=1` skips to the title and `/?video=1&fast=1` plays the tape. In development, `/stage-lab.html?s=farm` and `/horse-lab.html?m=roster` show stages and horses on their own.

## Soundtrack

Forty-two songs by twenty-eight bands from thirty-one albums, each 2.5 to 4 minutes long, with complete lyrics timed to the recording. The jukebox shows album art, lyrics and band notes, and lets you skip or switch off any track.

- `src/data/songs.js` holds the lyrics, timings and the prompt behind each recording.
- The recordings carry their own title, artist, album, year, lyrics and cover. After adding a song, run `node tools/tag-songs.mjs`; it never touches the sound.
- `node tools/album.mjs <folder>` gathers the songs into an album folder for yourself. It is not offered for download: ElevenLabs' [music terms](https://elevenlabs.io/music-terms) (4.2) want written permission before a collection of songs is.
- `src/data/bands.js` is the catalogue: each band's sound, themes, albums and things it would never do, so a new song can sit next to its old ones.

The music, voices, some sound effects and the reference pictures behind the people, farm animals and surfaces were generated with ElevenLabs, the earliest effects on its free plan and the rest on a paid one. Check its current licence terms before selling the game. `tools/licenses.mjs` writes `licenses.txt`, the credits and licences of the fonts and libraries, into every build.

## References

**How the games play**
- [Scoring and combos, Activision support](https://support.activision.com/tony-hawks-pro-skater-1-2/articles/tony-hawks-pro-skater-1-2-scoring-and-combos)
- [Recreating THPS skating physics](https://tutasmaster.github.io/project/skate/)
- [THPS1 speedrun guide](https://www.speedrun.com/thps1/guides/1wg8v)
- [Making of Tony Hawk's Pro Skater, GamesRadar](https://www.gamesradar.com/tony-hawks-pro-skater-making-of-20-years-old)

**Stages**
- [Mall goals and gaps](https://www.pushsquare.com/guides/tony-hawks-pro-skater-1-plus-2-mall-all-park-goals-gaps-and-challenges) and [Suburbia goals and collectibles](https://www.pushsquare.com/guides/tony-hawks-pro-skater-3-plus-4-suburbia-walkthrough-all-park-goals-and-collectibles), Push Square
- [Tony Hawk's Games Wiki](https://tonyhawkgames.fandom.com): Foundry, Los Angeles, Mall

**Music and brands**
- Track lists: [THPS2](https://tonyhawkgames.fandom.com/wiki/Tony_Hawk%27s_Pro_Skater_2/Soundtrack), [THPS3](https://tonyhawkgames.fandom.com/wiki/Tony_Hawk%27s_Pro_Skater_3/Soundtrack), [THPS4](https://tonyhawkgames.fandom.com/wiki/Tony_Hawk%27s_Pro_Skater_4/Soundtrack)
- [Every THPS soundtrack ranked, Louder](https://www.loudersound.com/features/every-tony-hawks-pro-skater-soundtrack-ranked-from-worst-to-best), [Kotaku](https://kotaku.com/the-original-tony-hawks-pro-skater-soundtrack-is-still-1836549933), [NME](https://www.nme.com/features/tony-hawks-pro-skater-soundtrack-2020-vicarious-visions-2778165)
- [Birdhouse Skateboards](https://en.wikipedia.org/wiki/Birdhouse_Skateboards)

**Look**
- [Polygon counts in Xbox 360 and PS3 games](https://polycount.com/discussion/141061/polycounts-in-next-gen-games-thread), Polycount
- [The digital horses of Red Dead Redemption](https://www.gamespot.com/articles/breaking-in-the-digital-horses-of-red-dead-redemption/1100-6261863/), GameSpot
- [Skate (2007)](https://en.wikipedia.org/wiki/Skate_(2007_video_game))

**The horse**
- Wikimedia Commons photographs: `AngloKabardiner2.jpg`, `American_quarter_horse.jpg`, `Head_conformation.JPG`, `Olderquartermaresideshot.jpg`, `Gelding-_8522_(9803062114).jpg`
- 3D models used for comparison only: [Poly Haven horse head](https://polyhaven.com/a/horse_head), [Poly Haven horse statue](https://polyhaven.com/a/horse_statue_01), and the three.js example horse

No photographs, models or logos from these references are included in the game. The brands, bands and characters are parodies and are not affiliated with or endorsed by Activision, Tony Hawk or any company or artist they poke fun at.

## Deploy

The front page is [apps.pateason.dev/tony-horse/](https://apps.pateason.dev/tony-horse/) and the game is [apps.pateason.dev/tony-horse/game/](https://apps.pateason.dev/tony-horse/game/). `npm run build` makes both in `dist/`; `SITE=/tony-horse/` tells it the folder they will be served from. The game used to live at the front page's address: old links with `?play=` are sent on, and files players had saved are moved by `public/sw.js`.
One Docker container serves the built game and the multiplayer relay, behind the shared Caddy
proxy from `droplet-infra`. GitHub Actions builds and tests the image on pull requests; pushes to
`main` (and manual runs on `main`) also send it to the droplet over SSH and publish the route.

Repository secrets: `DROPLET_HOST`, `DROPLET_USER`, `DROPLET_SSH_KEY`, `DROPLET_KNOWN_HOSTS` and,
optionally, `DROPLET_SSH_PORT`.

Rooms are kept in memory, so a redeploy ends any matches in progress.

Anything fetched from `public/` must go through `asset()` in `src/core/asset.js`, or it will 404 under `/tony-horse/game/`.
