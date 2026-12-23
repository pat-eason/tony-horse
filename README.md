# Tony Horse's Pro Gaiter

**No skateboard. Just horse.** A browser homage to the sixth-generation Tony Hawk games in which the horse is the skater *and* the skateboard. A game by Pat Eason.

## Run it

```bash
npm install
npm run dev      # development, http://localhost:5199
npm start        # production build + server on the same port
npm test
```

`PORT=8080 npm start` changes the port. The server prints an address for other machines on your network; they can join online games through it. To play over the internet, run the same Node process on any host that allows WebSockets.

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
- Two people can share one keyboard: player one uses WASD with F G H T, player two uses the arrows with the number pad.
- Hold X or A (or the X key) for three seconds to skip the intro tape.

## Modes

Career (13 goals on each of three stages), Single Session, Free Range, Create-A-Horse. Multiplayer: Trick Attack, Mark Your Territory and Free Range online for up to 8; the same plus H.O.R.S.E. in split-screen for up to 4.

## Layout

| | |
|---|---|
| `src/game` | physics, tricks, scoring, camera, match rules |
| `src/horse` | horse mesh, coat, rig, animation, ragdoll, get-ups, talking mouth |
| `src/world` | stage builder, materials, props, the three stages and the barn skate shop |
| `src/ui` | menus, HUD, intro tape, album covers |
| `src/data` | horses, tricks, brands, songs and full lyrics |
| `server` | static files and WebSocket rooms |
| `tools` | Blender Cycles light baking, sound synthesis, stage checks |

After changing a stage's geometry, rebake its light with `SAMPLES=300 tools/bake.sh farm` (needs Blender).

Testing shortcuts: `/?play=farm|city|mall`, plus `&mode=attack|territory|horse|free`, `&n=2` for split-screen and `&ni=1` to skip the stage intro. `/?fast=1` skips to the title and `/?video=1&fast=1` plays the tape.

## Soundtrack

All ten songs have full-length lyrics in `src/data/songs.js`. **The recordings are 34–36 second radio edits** (first verse and chorus), because the ElevenLabs account ran short of credits. Each entry holds the exact prompt and target length (2.5–4 minutes) for the long version. To install one, replace the file in `public/music`, then set `full: true` on the song.

The audio was made on an ElevenLabs free plan. Check that plan's licence terms before publishing or selling anything with it.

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
- [Every THPS soundtrack ranked, Louder](https://www.loudersound.com/features/every-tony-hawks-pro-skater-soundtrack-ranked-from-worst-to-best), [Kotaku](https://kotaku.com/the-original-tony-hawks-pro-skater-soundtrack-is-still-1836549933), [NME](https://www.nme.com/features/tony-hawks-pro-skater-soundtrack-2020-vicarious-visions-2778165)
- [Birdhouse Skateboards](https://en.wikipedia.org/wiki/Birdhouse_Skateboards)

**The horse**
- Wikimedia Commons photographs: `AngloKabardiner2.jpg`, `American_quarter_horse.jpg`, `Head_conformation.JPG`, `Olderquartermaresideshot.jpg`, `Gelding-_8522_(9803062114).jpg`
- 3D models used for comparison only: [Poly Haven horse head](https://polyhaven.com/a/horse_head), [Poly Haven horse statue](https://polyhaven.com/a/horse_statue_01), and the three.js example horse

No reference images, models or logos are included in the game. The brands, bands and characters are parodies and are not affiliated with or endorsed by Activision, Tony Hawk or any company or artist they poke fun at.
