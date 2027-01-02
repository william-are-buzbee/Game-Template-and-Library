# CLAUDE.md — tethys

The rules and a short map. Read this first, then `HANDOFF.md` (where things stand), then the `DESIGN.md` section of any system before touching
it. **Before any change to a hand-over, a level of detail, the clouds, the sea's edge or a tier's constants, read `REGRESSIONS.md`** (v11.356: the
bugs that came back, the rule each broke, and test/motion.js, which flies them on both tiers). History is `changes/` (a file a version, since 28 Dec 2026) and `CHANGELOG.md` (every version before; grep it, never read it whole). Every test and bench: `test/README.md`. What every doc and source
file is for, at length: `README.md`. The plan for the project as a whole: `analysis_project.md`.

## What this is

An underwater exploration game in one three.js file. Subnautica-like: no tech, no oxygen — swimming, an ecology, predators, a surface to breach
and land to walk on. The player is a species of the world, nothing made for it (v11.309): each clade's founder is offered — the **arrow** (a ringmouth
jetter), the **needle** (a slowblood) and the **scuttle** (a hingeshell that walks; it starts on the strand) — with the **soarer** (v11.371: a ringmouth that flies; it starts in the air) and any species seen up close can be played. three.js r128 from
cdnjs (its module build since v11.215, copied onto the global `THREE`), the game itself no module, no framework; the one library is `@wb/core`. Old-school low-poly: boxes, lathes and spheres, flat shading
(the bodies, the plants, the sea and loose rock; **the ground alone is smooth**, v11.400 and v11.435, at the person's word, ROCKS.md),
countershaded vertex colours; the fog is the look. Text in the game: minimal, lowercase, letterspaced serif, only when needed. 1 unit = 1 m; the
player is the size its species is (the arrow 1.8 m long, the scuttle 1.4 m).

**The rule (the person, 3 Dec 2026; `TETHYS.md`): Tethys has Earth's physics and differs from Earth only in the givens `TETHYS.md` lists —
anything not on the list is Earth's.** It sharpens 8 Sep's "the island is fully believable from its logic — no biomes, no magic, even for
gameplay": a thing that can't be derived from the givens goes, and a difference from Earth with no given behind it is a holdover. (So in the province
the deep is oxic with an oxygen minimum, and a basin anoxic only when the food raining onto its sill outruns its inflow's oxygen, none today:
`oxyAt`, `chemoAt`, `chemoD`; GLOBE §9.1.) **Nothing is pinned or placed by hand** (3 Dec 2026): every island, landform and landmark is a
generator's output wherever its causes hold — since v11.280 ours and the giant are gone (the model's members stand where they were), and the
vents, the seeps, the cone, the dikes and ours' tidal cylinder are gone until generators bring them back (`TETHYS.md`); the collapses are one since v11.283 (region.js `rgColl`), the vents since v11.511, by the shore alone so far (region.js `VT`). No place has a name; every species places itself by a tolerance envelope over the condition
fields. Nothing glows, floats or moves without a physical reason; eyeshine is a reflection; bioluminescence only as events. Earth's laws and
statistics, never its things. **And where a look can be had from the physics or by taste, the physics** (the person, 7 Dec 2026, of a calm sea's
mirror: *"always physical option"*; GLOBE §11.4). **The one exception (the person, 23 Nov 2026; LINEAGE §7c, a rough draft): the sparkle**, a parallel
ecosystem over the world, marked on everything that carries it, which may excuse physics and size where that makes it a better mechanic;
everything without the mark stays under this rule.

## Build, test, run, look

Run in `games/tethys`; from the repository's root the same are `npm run build -w games/tethys` (also writes `dist/` for the site),
`npm test -w games/tethys` and `npm run dev -w games/tethys`.

```
node build.js            tethys.html (everything inlined), dev.html (src/*.js loaded separately), src/INDEX.md (every top-level name, its line)
node build.js --test     the build, then every headless test on both tiers; exit 1 on any failure (JOBS=n side by side, SHARD=k/n one part)
node serve.js            http://localhost:8080/dev.html (edit and refresh) or /tethys.html (the build)
node test/types.js       the type checker over src/ against its baseline, test/types.json (also `npm run typecheck`, which CI runs)
npm run smoke            the browser tests CI runs (test/browsers.js): node test/gpu.js --check a place at a time, test/flatten.js --check, test/sound.js --check a group or a mix at a time, test/boot.js, test/wcache_page.js, test/three187.js, test/depth_page.js, test/horizon_page.js; SHARD=k/n one part (CI: package.json "smokeShards" 12); SMOKE_SKIP=sky without motion.js's three long flights on high (CI: a pull request that changes no file of package.json's "smokeGroups" `sky`. A new file that draws the sky, the far land or the frame is added to that list)
```

- Node 22. Python is **not** on the person's PC; `build.py` is the same build for sandbox sessions. Change `build.js` and `build.py` together:
  their outputs are byte-identical (check with `cmp`).
- `tethys.html`, `dev.html` and `src/INDEX.md` are build output: gitignored, never edited. Run `node build.js` after a clone. The build stamps
  the highest version of `changes/` and `CHANGELOG.md` into both pages (`window.TETHYS_BUILD`): it is the version a report says.
- `@wb/core` is vendored as `vendor/wb-core.global.js` (one name, `WB`, first in `src/order.txt`), committed; `npm run vendor -w games/tethys`
  rewrites it and `npm test` fails when it is stale. `mulberry` and `hashStr` are `WB.Rng` and `WB.hashString`.
- `--test` runs the tests that time themselves (`ALONE` in build.js and build.py) one at a time first, then the rest (`SIDE`) side by side,
  longest first. A new test goes in one list, in both files, with its seconds (`JOBS=1` prints them; they balance CI's three shards,
  package.json `"shards": 3`). Only an `ALONE` test may read the wall clock.
- The headless tests concatenate `src/` in `order.txt` order against a stubbed THREE (`test/stub.js`: r128's own primitive points, real
  transforms) in Node. The world, terrain, collision and behaviour are real; rendering and sound are not. A new THREE API may need adding to
  the stub.
- **The type checker** (`test/types.js`; tsconfig.json, `types/globals.d.ts`): TypeScript reads src/*.js as the scripts they are, with r128's
  types (`@types/three@0.128.0`) and `@wb/core`'s source; nothing is converted or emitted. Its old errors (mostly the DOM's narrow types) are
  counted in `test/types.json`; a count that moves either way fails — a new error is a bug to fix, a fixed one is `--update`d, so the baseline
  only goes down. In JavaScript a plain object takes any key unchecked, so the checker guards the game's own objects only where they are
  typed: the record (`Rec`, world.js), the creature (`Creature`, creatures_ai.js) and the player (`Player`, player.js) are closed shapes
  listed beside their literals — a key misspelt or set that is not there is an error, the shape rule held at check time. A key added to one of
  those literals goes in its typedef too. When the checker is wrong, say why in a JSDoc type or `types/globals.d.ts`; never `@ts-ignore`.
- The benches are not in `--test`: `test/perf.js` (the pull request's table), `test/gpu.js` (exact GPU counts, held in CI), `test/sound.js`
  (every sound rendered headless and measured, held in CI to `test/sound.json`; its listening set is the site's `listen.html`, v11.249), `test/fill.js`
  (GPU time per draw, a proxy), `test/frames.js`, `test/bench.js`, `test/bench_creatures.js`; the person's own machines: `test/report.js`.

## Delivering a change

1. Edit `src/*.js`; a new file goes in `src/order.txt`. Content is usually `creatures_defs.js` (stats, spawns, envelopes) and `flora.js`. A new
   creature is a **spec** in `creatures_spec.js`: made in the lab (`#lab`), exported (its `PAL`/`DEFS`/`ROSTER`/`SPECS` lines), its `SPAWN`
   envelope by hand. A part the kit lacks goes in `PARTS`: its styles in `reg` with their clades (and `cores`, `params`), every parameter with
   its `label`, bands and default on its line (`test/registry.js` fails otherwise). There are no hand builders. A new plant is a `species()` in
   flora.js from grow.js's bauplans.
2. The tests of what the change touches green on both tiers (`node test/<name>.js`, and `TIER=low`; `test/README.md` lists what each checks), side by side; the whole
   suite is CI's (the root `docs/decisions.md` 32), and `node build.js --test` here is for a change whose reach is unclear; `node test/types.js` holding (or `test/types.json` lowered with `--update` when errors were
   fixed); **what it costs measured** if it touches a hot path ("Performance"); `node test/gpu.js --check` passing or `test/gpu.json` updated
   with the change.
3. **Look at it.** `node serve.js` (or the `tethys` launch config in the repository's `.claude/launch.json`) and `dev.html` in the app's browser
   (or `npm run look -- games/tethys` from the root): play to the changed
   thing, screenshot it. A hidden pane does not tick and its 0×0 viewport NaNs the menu: keep it visible, or drive the loop from the console —
   stub `requestAnimationFrame`, hold `player.pos`, call `loop(last+16.7)` a frame, and post `renderer.domElement.toDataURL()` to
   `/_bench/<name>.png` (serve.js writes `test/render/<name>.png`). A creature: also `node test/preview.js <id>`. "Unseen" in the CHANGELOG is
   only for what could not be looked at: the sound, and the person's GPU (but through a report).
4. **A file of its own in `changes/`**, named for the pull request's number (`changes/v11.<n>.md`; `changes/README.md` has the form): `## v11.<n> — title (date)`,
   a **"Now:"** paragraph (what changed, where, what to ask), then what changed and why, the knobs by name, what was seen, what it cost, and an
   **"Unseen, ask in this order"** list. Nothing is added to `CHANGELOG.md` any more. Update the `DESIGN.md` section whose
   numbers moved; a design doc gets a status note at its head when a pass builds or strikes it.
5. `HANDOFF.md` is what is open: change it only where something in it stops being true or a question is answered. The latest versions are the "Now:" of the newest files in `changes/`.
6. One commit and one pull request per version, on a `claude/…` branch, the message the version's heading. The root `CLAUDE.md` has the rest
   (the identity, never `main`, never force, no rebase or hard reset). The person's merge is the release.
7. `main` is the live game at `https://william-are-buzbee.github.io/Game-Template-and-Library/games/tethys/` (`map.html` beside it); a pull
   request's preview is `…/preview/<number>/games/tethys/`, linked on it and removed when it closes. The old site `william-are-buzbee.github.io/Tethys/` stays as it was.

Without a PC (the claude.ai sandbox): copy `tethys.html` to `/mnt/user-data/outputs/` and zip the folder as `tethys-src.zip`.

## Performance: every change says what it costs

The person (14 Nov 2026) plays the previews, feels lag, and puts the performance pass off — so lag piles up over versions nobody can name
(`sample()` doubled over v11.137–147 unmeasured). So every change that touches a hot path measures itself before and after, and its pull
request says what it cost before the person plays it (the root `docs/decisions.md` 26; the `perf` skill).

- **`node test/perf.js`**: the files the branch changed since its merge base with `origin/main` (the working tree counts), the benches they
  call for run against the sources from before, the pull request's table printed (and `test/render/perf.md`). `--all`, `--only gpu,frames`,
  `--ref <commit>` (which version moved a number), `--dry`. By hand: `git archive origin/main games/tethys/src games/tethys/vendor
  games/tethys/shell.html | tar -x -C <dir>`, then a bench with `BASE=<dir>/games/tethys`.

  | the change touches | the bench (`--only`) | it says |
  |---|---|---|
  | world.js, region.js, util.js — anything `sample()` reaches | `test/bench.js` (`world`) | the load, µs a sample over five windows, every piece the same or not |
  | creatures_*.js, physics.js, parts.js, combat.js, fx.js, player.js, the frame loop | `test/frames.js` (`frames`) | ms a frame of the creatures' work at the forest, the simulation the same or not |
  | a creature's build, chunks.js, flora.js, grow.js, ecology.js, reef.js — a cell's generation | `test/bench_creatures.js` (`creatures`) | every kind's build, ms a cell at five places, every body the same or not |
  | anything drawn: every src file but audio, save, input, the menus and the dev tools; shell.html | `test/gpu.js` (`gpu`) | draws, instances, triangles, programs, uniforms, passes, bytes uploaded and copied, readbacks, compiles at first sight, at seven places — exact counts |
  | what a shader costs per vertex and per pixel | `test/fill.js` (`fill`) | each draw timed alone under software WebGL, vertices and pixels apart, and whether the picture moved — a proxy, not the person's GPU |
  | content: a species, a plant, a knob | its system's tool | more of a thing is more cost: more builds, creatures and draws |

- **The pull request says it**: a before/after/ratio table under "What changed", the same in the CHANGELOG entry. Worse by more than 10%
  anywhere goes in its first line, with why it is worth it. What could not be measured, it says.
- **The shape rule**: an object read every frame or every sample is made with all its keys at once, in one literal, in one order — never a key
  added later, never `delete`, never built key by key from a list (a dictionary: every read a lookup by name; a third of the cost twice,
  v11.148–149, seen only by a profiler). `SHAPES=1 node test/frames.js` counts the hot tables' shapes; a new hot table goes in its `__tables`.
  **A function V8 keeps throwing out of optimised code** runs in a slower tier and boxes every decimal (garbage): `node test/deopts.js` lists
  the sites thrown out again and again during play (v11.200; islandH's was 25 times and 2.5× the time, v11.197).
  Open: the `FLORA` entries are 46 shapes for 92 (read at a cell's generation, not every frame).
- **When the person says it lags:** ask for a report — F9 after playing — and read it with `node test/report.js --search`: the machine, the
  frames by phase, the GPU's own time by pass, the worst places with their `at()` and an `AT=` line that stands test/fill.js and test/gpu.js at
  the worst frame, looking where it looked (v11.355: and the pose at the report, and `--path` the last 10 s flown before it). GPU time running away from the CPU's is draws, shaders and fill, which no CPU pass helps. Else measure the place
  (`PX= PZ= node test/frames.js`), then `BASE=` older versions to find the one that moved it. The reports' table by machine and version shows a
  creep on the person's own hardware.
- **In CI** no time is held (shared runners are noise). The deterministic proxies are: the records' shape (`test/records.js`), the creatures'
  (`test/live.js`), the build tape's replay (`test/registry.js`) and **the GPU's counts**: `node test/gpu.js --check` fails when a count at any
  place moves more than 10% from `test/gpu.json`. A change that means it runs `--update` and commits the file, so the diff shows what moved. The
  counts are the same on any machine (the bench's clock, `Math.random` seeded, the high tier at pixel ratio 1, 1600×900): a session's and CI's agree.

## Layout

`shell.html` the page (the build puts the scripts at `<!--SCRIPTS-->`); `src/` the game; `build.js`, `build.py`; `loader.js` tethys.html's loader (three.js and the world cache, then the game); `tsconfig.json` and `types/` the
type checker's; `serve.js` the dev server and
the sound bench's sink; `test/` the tests, the stub, the benches, the previews (`test/README.md`); `vendor/` `WB`; `tools/` vendor.js and
dist.js; `archive/` old docs kept whole; `parked/` code kept out of the game, unloaded and unchecked (v11.277: the contact blend and the volume; its README says how each was wired); the design docs.

| src file | owns |
|---|---|
| rec.js · probe.js | the flight recorder (loaded first) · the probe (F8: each part of the frame skipped in turn on the person's GPU, v11.208). The recorder: every frame by phase and place, the GPU's time by pass (`recGpu`), the worst frames, the errors; F9 / `report()` sends it, `machine()` names the browser |
| util.js | math helpers, `mulberry`, value noise |
| world.js | the world as a function: `sample(x,z)` → the ground and ten fields `FI`; `envW`; tide, clock, sun, moon, the year, weather, waves; the water's colour and plankton; oxygen; aprons; reef caps `CARB`; `lightPhys`; the wood `woodAt` |
| reach.js | where the sea can get to round the player (v11.476, `WATER.md` Part 10): the lowest way in from the open sea to every point, and what follows from it: which hollows keep a pool, how far a wave runs, what the body, the sheets and the fog read (`WAY`, `reachAt`, `reachGLSL`) |
| arrive.js | when a wave gets to a place and from which way (v11.491, `WATER.md` Part 11): each long wave's delay and strength round the player, over a coarse map and a fine one, by the tide; what turns the waves in to the beach and calms a lee (`ARR`, `arrAt`, `arrRun`, `arrGLSL`). On trial on one stretch of coast: `ARR.at`, null for the world |
| region.js | the region as a plume's history (`regionModel`, `REGION_K`); at load its members become the `ISLANDS` records (`rgBuild`) and its floor the world's (`rgFloor`) |
| ledges.js | where big rock can stand, by what made the ground: `ledgeAt`, `ledgeSites` (v11.477, `ARCHIPELAGO.md` "Where rock will stand"); nothing calls them in the game yet |
| physics.js | contact: the collider hash, capsules, verlet chains and rigs, body push, disturbance lists |
| arms.js | the pose an arm is drawn to: gathered, open, on its place on the prey, streamed back at speed (`ARM`, COMBAT.md §12) |
| scene.js | the tier `Q`, renderer, camera, lights, the fog, shadow maps, every shared material, the resolution `RES` |
| parts.js | the geometry kit `part`/`merge`, arm rigs and poses, `swimClock`, LOD bakes, the build tape |
| grow.js | the flora grammar: bauplans, `pigment(h,line)`, `species()`, `VPULL` |
| creatures_builders.js · creatures_spec.js | `PAL` and the part kit · the spec compiler: cores, the spine (`SPINE`, v11.246), `PARTS`, `compile`, `validate`, `derive`, `coatFor`, `SPECS` |
| longback.js | the long body of links in one skin (the eel, v11.507): the core `longback`, its mouth `wedges` and its tail `lashes` as the spec calls them; how it bends; `lkLay`, a body laid in a fixed pose; and the hole it rests in and hunts from (`LKH`, `BEHAVIOUR.md` §2b) |
| flora.js · reef.js | the species, rocks, big structures and `FLORA` · the sessile structures appended to it |
| block.js | the reef's big shapes (v11.438, `CORAL.md`): a block built by its seed, a cell's blocks as one mesh, the bodies they stop; where they stand and what they do to the ground is world.js `RB`, `rbBed`, `rbAt`; the old ring is `rbHall` and `rbRingBuild`; a shape's colour is its stand's, `rbTone` of world.js `reefHue` (v11.443, `CORAL.md` "The colours"). **`sample()` knows the blocks only while a cell is built** (`RB_OFF`, v11.447: they cost a hundred times the ground): elsewhere ask under `rbOn` |
| rim.js | the reef's rims (v11.440, `CORAL.md`): where an edge is, the lip that grows out over it, the slabs that broke off it, their shade; `reefFind` finds a cell's shapes a square at a time, and `reefWarm` all that they lean on before (v11.447) |
| canyon.js | the ridges of the canyon that takes a bay's sand out over its rim (v11.441, `CORAL.md`); where it lies, how it winds and where its tops have met is world.js `rbCanyon` |
| stack.js | the arch, the stack and the stump off the reef's wall where a canyon opens (v11.442, `CORAL.md` "The sea cliff"); like the rims they change nothing in the ground; mostly one of the three, and `SK.mark` lists the landmarks that keep all (v11.447) |
| lava.js | what lies on new lava in the sea, cut: slabs, blocks, pillows, stacks, arches, a tube's roof (v11.492, `ROCKS.md` "Built: new lava in the sea"); the ground of it, the bench, the front and the tongues, is region.js `NL` |
| lavafalls.js | the cut crust of the lava falls down the great cliff of the big island (v11.492, `ROCKS.md` "Built: the lava falls"): the sheet of each strand, the tongues over it, the hollow (`lfShell`), and the same crust on the horizon (`lfHz`); where they run, the ground of them and the old wall's rust and moss (`lfLine`, `lfAt`, `lfOld`) are region.js `LF`, and the great one's delta is one of its `NL` |
| columns.js | the column coast, cut (v11.501, `ROCKS.md` "Built: the column coast"): the faces of the columns that are free, the cave, the lengths that fell (`ccDrum`), its far copy in masses (`ccMass`), the body's stop (`ccBody`) and what does not grow there (`ccBare`); where each column stands and how high, the ground under them, the bend and the cave's plan are region.js `CC` |
| vents.js | the hot springs, seen (v11.511, `ROCKS.md` "Built: the hot springs"): the milk on the sea's face (`VT_MILK`, asked by atmosphere.js's `SURF_MAT`), the columns and the bubbles under it (`VT_COL`, `VT_AIR`), one flow for all of it (`ventStep`), the crust, which is the ground's own colour a pixel at a time (`VTG`, `vtGround`, asked by scene.js's `TERRAIN_MAT`), the cones and shelves at the mouths (`vtBuild`, block record k 13); where they are and how hot the ground is there is region.js `VT`, where the reef stops for it world.js `VTR`, its colours chunks.js `VTC` |
| rust.js | the rust chimneys, seen (v11.511, `ROCKS.md` "Built: the rust chimneys"): a stand of them, a heap with its spires and knobs (the leader's with a hole), cut as one thing (`rvBuild`, block record k 14), the mats, which are the ground's own colour (`RVG`, `rvGround`, asked by vents.js's `vtGround`), the warm water that bends what is behind it and the flakes in it (`RV_WARM`, `RV_FLK`, `rvStep`); where they are, why, and how warm the ground is there is region.js `RV` |
| forms.js | the cup, the pillars and the rose: three more ways a reef builds large (v11.445, `CORAL.md` "The second bay, and three more forms"); world.js says where each stands |
| oldshore.js | the shore of the last ice age, 105 to 165 m down: what hangs over the notch in its cliff, how its dead reef is broken, and the fans (v11.446, `CORAL.md` "The old shore"); world.js `OS` shapes the ground and says where each stands |
| flowers.js | the small animals in the reef's shade: cups, fans and the crowns that shut when one comes (v11.448, `CORAL.md` "The flowers"); tried in the first bay (`FL.at`), parked since v11.450 (`FL.on`) |
| young.js | the reef's middle sizes: the half-grown, four and a half to eight metres, and groups of young coral, half a metre to four, at the feet of the big shapes and out on the open floor, shelves on the walls, microatolls on the shallow flat, and what is left of the old small pieces there (v11.450 to v11.454, `CORAL.md` "The middle sizes"); over the world since v11.455 |
| small.js | the reef's small life, on every reef: the ground cover that fills the gaps on the floor, and the small animals under the big shapes and at their feet, the ringed one among them (v11.460, v11.463, `CORAL.md` "The small life") |
| great.js | the small life grown large, each in a gap with room for it, the budding tulip, and the cones and burrs on boulders, trunks, undersides and walls, on every reef and rocky coast (v11.463, `CORAL.md` "The small life") |
| coral.js | the reef's living skin (v11.404, `CORAL.md`): its pieces, the pieces of a cell, which are drawn, what a body meets; where it grows is world.js `RF`, `reefAt` |
| cabbage.js | the cabbage rose grown large: grown ones a man's height across and a rare old one of 5 to 8 m, in the green water of every reef (v11.485, `CORAL.md` "The small life", "The old roses"); asked last of all that stands, so it moves nothing large |
| creatures_defs.js | `DEFS` (roles, behaviour, `defPhysics`), `SPAWN`, `ROSTER` |
| creatures_ai.js | spawning, LOD, behaviour by role, hunger, the clock and the risk (v11.228), carcasses, eggs, the frame's update |
| orthos.js | the ortho's mind (`BEHAVIOUR.md` §3c): the packs (`BANDS`), the hour's ground (`BAND`), the look (`LOOK`), the hunt (`RING`), what it takes for food (`MEAL`), where you are safe (`OUT`), what fears them |
| chunks.js | cell streaming: grid, terrain, flora placement (`settleOn`, `clearOf`), the pools `POOLS`, solids, spawns, culling, `ORIGIN` |
| sanded.js | the loose ground against what lies on it (v11.472, `ROCKS.md` "The bank"): a boulder's bank of sand, its lee tail and trough, the silt on its flat faces, the grit at its foot; `SND` its knobs. On the end of the cell's own ground mesh |
| ecology.js | the ledger `POP`: capacity, the off-screen model, births owed; the fine box and coarse patches |
| far.js | past the cells: far terrain, the apron, big structures, impostors, the water and floor maps (`wmAt`) |
| rockfoam.js | the water round a rock: what stands through the surface near the eye, its outline at the water, and the foam and spray the waves make at it (v11.471, `DESIGN.md` "The water round a rock") |
| flight.js | flight (v11.371, `FLIGHT.md`): the air at a point (`airAt`), the winged body in it (`flyStep`), the launches |
| player.js · line.js | the player as a spec, movement, camera, abilities, the stomach · the line across generations: clutches, broods, moults, the editor at conception, the handover |
| atmosphere.js · clouds.js · horizon.js | the surface, sky, rain, haze, shafts, snow, fog and light by medium, HUD · the cloud field, caps, cloud fog, showers, the volume · the horizon tier; `renderFrame()` |
| combat.js · fx.js | holds, the edge and covering, wounds, blood, the player's grab and bite · debris, `bodyPose`, `hitFx`, the night's lights |
| weapons.js | a weapon hits where it is drawn (v11.500, COMBAT.md §13): the edges fitted to the built geometry (`edgeFit`), swept against the capsules (`wpnSweep`), the strike's phases and poses (`Wpn`, `WPN`, `WPN_POSE`), a hunter's aim with it, the grip and what stays on a point, the ram's blow, the lash's whips, the player's own; `WPN_AI`, `WPN_ME`: whose |
| eating.js | the dead and the eating of them (v11.487, `EATING.md`): the limp body, what each kind eats and how (`EATS`), the mouthful, the parts going in order (`eatenTo` is the one place a body loses anything), small prey going in, the pieces, the bones left, the bodies a save keeps |
| grazing.js · straining.js | what eats plants, film and sand, near the player (v11.497, `EATING.md` §4): going to a weed that is there, its instance shortened, the marks on the ground · what strains plankton (§5): the snow's own points caught on the net or the comb and carried to the mouth (`strainAt`, `strainRide`, `swarmPoint`, called from atmosphere.js) |
| audio.js · bench.js | procedural WebAudio · the sound bench |
| effects.js · worldmap.js · creative.js · above.js · save.js | the effects list (`e`) · the world map (`n`) · creative mode (`g`, v11.376) · the world from above (`v`, v11.379) · slots, the profile, `startNew`/`startFrom`, `slotDeath` |
| step.js | the fixed step (v11.210): `simStep`, the accumulator's constants, the drawing between steps (`lerpSnap`, `lerpApply`, `lerpRestore`) |
| menu.js zoo.js creator.js lab.js · input.js main.js | the menu, the bestiary, the creator's overlay (v11.248: the lab as pictures for the player), the creature lab · input; the boot `BOOT`, the frame loop, the readout |
| grove.js | the dev tools of the land's trials (v11.297): `grove()`, the jointed trees and fronds round the player; `strata()` (v11.301), the wet forest's candidate strata under the real roof; `strand()` (v11.305), the drift line's candidates on the nearest shore; H's 1.75 m person for scale |

**The docs**, most upstream first (each at length in README.md). When a doc's Open list says a choice is the person's, ask.
**`TETHYS.md` what Tethys is: the rule, the givens, what is not derived yet — above everything** · `PLANET.md` the planet, its rules and the roster — the game changes when it conflicts · `TAXA.md`, `FLORA.md`, `REEF.md`, `CORAL.md` the sessile life
(TAXA wins) · `LANDLIFE.md` how the land's life breeds and travels, and what crossed to the islands (no flowers; above LAND) · `WALKERS.md` the land's walkers: when each clade came ashore, and what walks on the islands (beside LANDLIFE) · `FLIGHT.md` the flyers and how flight works (beside LANDLIFE) · `LAND.md` the land's plants, where they came from and where they stand (wins over TAXA on the land) · `CLADES.md`, `DRIFTERS.md`, `CREATOR.md` the bodies and the lab, `VARIETY.md` the individual, `BEHAVIOUR.md` what they do · `ROCKS.md` what the ground is made of: every rock from its causes, the metals, the person's order of 26 Dec 2026 (above LAND, SEAFLOOR and DEEP for what a rock is) · `ARCHIPELAGO.md`, `GLOBE.md`, `DEEP.md`, `SEAFLOOR.md` the
islands, the region and the deep — read before placing an island or touching `CHEMO` · `PLANKTON.md`, `BIOLUM.md` (before any light on a
creature), `CLOUDS.md`, `WATER.md`, `PIXEL.md`, `POLISH.md`, `COMBAT.md`, `EATING.md`, `AUDIO.md` (every number chosen blind), `LINEAGE.md` ·
`DIRECTION.md` the game's loop; its Open list is the person's · **`DESIGN.md` the reference: a section per system, its numbers, knobs and
reasons** · `analysis_*.md` reviews with the person's answers (project, loading, fog, sessile, creators, archipelago with its working notes, flora
diversity, believability, review) · `changes/` the versions, a file each · `CHANGELOG.md` those before 28 Dec 2026 · `HANDOFF.md` what is open · `BACKLOG.md` the person's list of 22 Dec 2026, sorted, and what is next · `IDEAS.txt` their older one · `archive/` old docs whole.

## Architecture

- **The world is a function.** `sample(x,z,out)` (world.js) is the one truth: the ground and ten fields (`FI`: sub, flow, expo, nut, turb,
  young, heat, shel, rel, age — log₁₀ of the years the surface has stood, v11.294), analytic geology plus fbm; no biome ids anywhere. The height alone is `sampleH(x,z)` (v11.205: no array made for fields nobody reads). The islands are records (`ISLANDS`, `islandH` in each island's own
  frame: region.js's members, none pinned since v11.280) summed by smooth max over the model's floor (two records' meeting filled no higher than
  `FILL_TOP`, −20), found through the index (`RIX`, `recsAt` — never a loop over every record). Check any change to `islandH` or
  `sample` against the last commit's world over the old square, and say what moved. Species and structures carry `env` envelopes (`envW`,
  0..1). Landmarks: none since v11.280 (`LM` — the chimney, fixed by the geology, and the rest searched round ours at load by `findSpot`,
  seed 4242 — went with ours; a landmark comes back as a generator's, TETHYS.md).
- **Cells.** 215 m (`CELL`); the world a rectangle of 2,200×1,344 cells (`WORLD`; x `WX0`…`WX1` −110.1…362.9 km, z `WZ0`…`WZ1` −118.7…170.3 km;
  clamped by `worldX`/`worldZ`; `gridIn` its bounds); a table of cells is a `Map` by `ckey(i,j)`. `WORLD70`, the ±70.5 km square, is kept for the
  records' second pass, the flood's lattice and old saves. `NCELL` 240 and `HALF` 25.8 km are the old square: the grid's anchor (cell (0, 0) its corner,
  so every cell's place and seed holds) and the fine ledger's box. A loaded cell is a 49×49 grid of its conditions and a finer one of its height (`ch.hf`, v11.400: what is drawn, walked on and grown on), a terrain mesh, its flora as a block in each
  species' pool (the buttons, the rafts and the glow clouds keep a mesh per cell), its colliders and its creatures. `genChunk` is a generator
  run under a frame budget (`Q.budgetMs` at most: what the last frame left of `Q.target`),
  nearest first within `LOAD_R`: terrain → the structures' collision → cliffs → rock → flora (each asks `clearOf`) → creatures.
- **Near and far.** far.js builds every big structure, coarse terrain in 4×4-cell regions, the apron to 2000 m past the edge, impostor cards and
  the water/floor maps; cells draw fine terrain and small flora on top (far vertices under loaded cells pushed down; impostors off within
  `FLORA_FAR`, 450 m, of a loaded cell). Above the water the horizon tier draws every island's land and the sea to 250 km in a pass under the main one;
  under water the far plane is the end. `bigsFor(i,j)` is cached so near collision and far drawing agree; everything sits on the ground by
  `settleOn`.
- **Flora.** `FLORA` entries: per-cell tries, envelopes, placement flags, a per-entry rng (order moves nothing); the photosynthetic tinted by
  `pigment(h,line)`; `species()` packs three variants into one geometry, chosen per instance.
- **Creatures.** `SPECS[id]` → `compile` (a core's frame; parts merged into the body or made rigs; `derive` the mass, drag, thrust, speed, turn)
  → `DEFS[kind]` (role, prey, reach, strike, behaviour by hand; speed, accel and turn never typed: `defPhysics` reads the build) and `SPAWN`
  (capacity, envelope) → the ledger → `placeKind`/`spawn` (geometry shared per kind in `KIND_GEO`; rigs the creature's own) →
  `updateCreatures` by role (boid, trap, watch, hunter, graze, wander, ambush, drift, sail, swarm; `coil` struck v11.230), then contact. A `swarm` has no spec,
  body or capsule and is drawn by the snow; its `SPAWN` row's `crop` flag makes its capacity the plankton's (`ecoCap` × `cropK`); it is food for
  any build with a sieve (`derive.filter` → `DEFS.filter`; creatures_ai.js `FILTER`), and `ecoOf` puts it on that kind's paper prey, never on
  `DEFS.prey` — never chased, held or bitten.
- **The ledger is the truth about who lives where** (ecology.js): `POP.n[entry][cell]`; capacity from mean `envW`; unloaded cells run the model
  every `ECO_STEP`; a loaded cell spawns from it and writes back. A kill goes through `kill()`, a creature leaving through `removeCreature`, a new
  spawn through `placeKind` with an `ent` (−1: outside the ledger, never counted or reborn). `SPAWN.n` is capacity; the equilibrium (`node
  test/census.js 120`) is the count. A loop over the ledger walks `POP.cells[ei]` (`ecoMark` adds to it, `ecoIndexAll` rebuilds it after a load), never
  every cell; an index is `ecoId(i,j)` (−1 in a coarse patch not split) and `ecoIJ(c)`, never `i*NCELL+j`; past the fine box the ledger is
  coarse patches, split round the player.
- **Combat** (combat.js, COMBAT.md): a fight is a hold — the grip (jaws, arms, claws, read off the spec) and the held body's capsule as one point;
  the struggle by mass in kilograms (`kgOfBody`). **There are no hit points**: a hold kept is a pin (subdued: `SUBDUE`; the struggle fades with
  the held body's `STAMINA`), then the placed act by the edge against the covering (`EDGE`: swallowed — a sequence, `SWALLOW` — opened,
  skewered, crushed, the nerve cord) or the hunter lets go. Every bite is the edge where the hold is (`biteOn`, `cutAt`): nothing
  through the covering is a bruise; through it, the bite's radius (`EDGE_RHO` × the gape) against the capsule's severs (`SEVER`), opens the
  vitals (`VITAL`) or wounds, bleeding from a volume (`BLOOD`: weak at 15% lost, collapsed at 30%, dead at 40%); the piece is the biter's
  food, and a body `TORN` 0.25 eaten is dead. Venom (`DEFS.venom`) and autotomy ride the hold; a wound edits a live copy of the spec and
  `derive` reruns (`speedK`, `turnK`); a hold on a part's own capsule (`hitOwn`) takes the part (`losePart`); a dropped arm keeps a stump and
  grows back (`RIG_STUMP`, `c.grow`). Hingeshells fed under a basin's chemocline or in a vent's heat (none from v11.280 to v11.511; now a hot spring's) are poison to eat (`POISON`,
  `DEFS.immune`). `DEFS.hp` is only the forage (≤1) / immortal (≥1e8) flag. A hunter commits its bite 0.25 s out and misses prey that dodges across the line (`MISS`); hungry hunters take a
  bleeding body within `SMELL_R`. Drifters and the coil's withdraw bypass holds. The player's death ends the slot's animal: you continue as the
  nearest living child of that life, or the save is over (line.js).
- **The frame** (main.js `loop`; v11.210, step.js): streaming → menu, zoo, lab → **the sim at a fixed step** (`simStep`, `SIM_STEP` 1/60 s,
  as many as the frame's time holds, at most `SIM_STEP_MAX` 3: clock and tide → `updatePlayer` → `updateCreatures` (and contact, the player among
  the bodies) → `finishPlayer` (pose, own arms) → eggs, ecology, the save and the line's clocks → pads, wounds, states) → the drawing set between the
  last two steps (`lerpApply`), the far schools' instances (`siFrame`), the camera (`camFrame`) → disturbers, snow, ink, splashes, blood → atmosphere,
  surface → cull, lights, shadows, audio → HUD, effects → render → the poses back (`lerpRestore`) → `recFrame`. **Moving a piece breaks contact
  silently.** Creatures past 150 m step every other step; `lodNear`/`lodFar` swap parts for baked meshes.
- **The quality tier** `Q` (scene.js) is numbers, never code paths; `#low`/`#high` force it; else this browser's verdict from its GPU's own time
  (v11.199, `TIER_SAVED`, `tierFrame`: low at once from the menu when high is far too heavy, else from the next start; `tier('forget')` in the console to judge
  again; a verdict counts only in the form `TIER_FORM` — raise it when the evidence of every saved one is bad, as v11.340 did for the zoom); else low on small touch screens, high elsewhere. A tier is read at load only: never change `Q` in a session. `Q.cldSh` 0
  leaves the cloud shadows out of the shaders (the low tier). `Q.march` is the cloud volume's steps and `Q.vol` the master volume — never one for the other (it once played the game at 80× gain).
- **Sound** (audio.js): one `AudioContext`; the space read from the geometry round the listener four times a second; beds from the world's
  numbers; an eight-voice pool for placed emitters; `M` mutes.

## Conventions

- **Dense formatting.** One statement per line, no spaces after `,` or `:`, `if(x)y;`, long lines are normal, semicolons always.
  `creatures_spec.js`, `lab.js`, `flora.js` and `reef.js` are multi-line from an old reformat; new code there is dense too. Never reformat
  existing code.
- **Names.** `UPPER_SNAKE` constants, knob tables and uniform arrays; `camelCase` functions; short locals (`c` creature, `d` def, `F` frame,
  `st` state, `sub` submerged fraction). Builders end in `B`, geometries in `Geo`, generators in `Gen` (`function*`, drained with `yield*`),
  GLSL strings in `_GLSL`, uniform objects in `U`. Scratch vectors `T1..T4`, `_m`, `_q`: nothing allocates per frame in a hot loop; `len3`,
  not `Math.hypot`.
- **Comments.** First line `// file.js — what it owns`; sections `// ---------- name ----------`. Prose says *why*, cites the doc (`PLANET`,
  `DESIGN Contact`), the version (`v11.27`) and what the person saw, with the date. The user is "the person".
- **Knobs** are top-level `const NAME=value; // meaning, units` or a table with a comment per key (`GRIP`, `ECO`, `AU_K`, `DERIVE_K`, `Q`). The
  readout's tuners change some live; bake a tuned value in by name.
- **Randomness.** `mulberry(seed)` wherever the world must persist (cells by index, species by `hashStr(id)`, noise 1337).
  **What a creature or the player does draws from `SIMR`** (`srnd(a,b)`; v11.209): a choice, a timer, a spawn's build, a hit's shove. `Math.random` (and
  `rnd`) only for what is only seen — particles, snow, sparks — so a faster screen drawing more of them moves nothing in the world
  (test/simrand.js fails on a sim draw left on `Math.random`). The benches seed `Math.random`, so one draw more at load moves every draw after it.
  The sound draws from streams of its own (audio.js `auRng`, `AU_SRC_R`, `AU_THUMP_R`; v11.269, v11.282), never `Math.random`: a sound's take
  depends on the sound calls before it, not on the world (test/sound.js).
- **Units and frames.** 1 unit = 1 m, `GRAV` 9.8, y up, sea level 0, east +x, north −z, angles in radians from +x toward +z. **All creatures face
  +z.** A claws predator's `reach` (and an arms predator's past the near LOD) must exceed the contact distance of its and its prey's capsules or
  it never bites; a jaw bites when its mouth touches a capsule (`mouthOn`), its `reach` only the strike range's floor; near the player an arms
  predator takes hold when two arms touch the prey (`landsOn`). A day is 30 game hours in 80 real minutes (`DAY_MIN`, world.js; 40 to v11.398); rates are per game day.
- **An animation's beat is a `swimClock`, never `t*f(spd)`**: `t` is the session clock, and `t*f` spins on every change of speed.
- **One scope, one library.** The bundle is one strict IIFE (`tethysMain`); any file may use any name from any file (`grep -n name src/*.js`
  finds its uses), and a top-level name is unique across files: a second declaration replaces the first without a word (`test/lint.js` fails
  on it). The library is `@wb/core` and nothing else: no `OrbitControls`, no `BufferGeometryUtils` (parts.js has its own merge).
- **Docs carry status.** "Built, unseen" means reasoned without a look; a doc's head note says what a later pass struck. Struck features leave
  the game; a kit may stay for reference, marked so.
- **Stale statements: fix when touched**; nothing is cleaned speculatively. Known stale: TAXA.md's header (says nothing is built); the
  CHANGELOG's two v11.18.1 entries; DESIGN's two Landmarks sections and `GRAV=14` at the head of The medium; "biome" wording in far.js and
  scene.js; the hand-builder branches in creatures_defs.js and zoo.js; reef `fill`/`drop`/`clear` handling no entry sets. **Left alive on
  purpose** (each says so where it lives): `GLOW` and the `f.glow` branches, for bioluminescence as events (PLANET Hooks); the `pads` path through
  grow.js, chunks.js and physics.js (an empty loop a frame); `y:'mid'`; `DEFS.glim`, `SPECS.glim`, `PAL.glim` (a species, kept — the person,
  15 Sep 2026).

## Things that bite

- **`tp(x,z,y)` takes z second; the readout says x,y,z** (v11.355): a place read off a photo and typed into `tp` in the readout's order
  went 14 km under the sea (#358, #359's texts). Give the person `at(...)`, which is the readout's own order and carries the camera's angles and the
  clock; the readout, F9 and F8 print it.
- **Windows runs both arms of an `if` that holds a gradient loop** (v11.361; test/flatten.js, CLOUDS.md §18). The person's machines are Windows,
  where Chrome draws through ANGLE's Direct3D 11, and ANGLE flattens every `if` whose arms hold a loop with an implicit-level texture read
  (`texture`, `texture2D`) or a derivative in it, directly or in anything it calls: both arms run for every pixel. The dome carried the cloud march
  in an arm it never took (v11.188–v11.360) — over half the 4060's frame under water, invisible in the software proxy, which takes the branch. A
  texture without mipmaps reads the same through `textureLod(…,0.0)` (atmosphere.js `cldUpTx`), which is no gradient; a path a build never takes
  is left out of the string, not branched round. `node test/flatten.js` lists them (`--check` in the smoke tests, test/flatten.json the known ones: none).

- **A bound is only as good as the point it is measured from** (v11.339): a pool's tiles were judged from their cell's height, and on a slope
  tiles hundreds of metres past a cut counted as inside it — half the triangles at the person's highland, invisible in every picture (the vertex
  shader collapsed them). A tile is judged by its own box now (chunks.js `tileD`); test/tilereach.js holds both sides: nothing inside an edge
  left out, and what is sent within 1.6 of what is within it.

- **The device's pixel ratio is not a constant** (v11.338): a browser zoom changes it (and the page's CSS size), and so does a window moved to
  another screen. Read once at boot, it let a page zoomed out to 60% draw 2.4 times the panel's pixels — every full-screen pass paying — and the
  person's F9 reports looked like a slow GPU. scene.js `resPrSync` reads it again on a resize; anything else sized by it should too. A report
  now says the ratio at its end (`dprNow`) beside the boot's.

- **Measuring is not the world's business** (v11.309): the world's randomness is `SIMR` (util.js), and anything that draws on it changes every
  creature's future. `derive` builds a body to measure it, and that build drew on it, so the world hung on how many bodies had been measured — three
  presets struck took 32 draws off the load and a test's two hunts with them. derive has a stream of its own now (`DERIVE_SEED`); anything else
  that builds or measures without changing the world (a preview, a lab rebuild, the creator's tabs) should do the same.

- **A `//` mid-line swallows the rest of the line** (v11.219): the code style is dense, and a comment added before more code on the same line hides
  that code with no error — the fill light's colours for six days (v11.175 → v11.219), the tier's frame (v11.202 → v11.207), a test's placing of
  traps. test/lint.js now fails on a line comment whose text runs two statements together; put a comment at the line's end, or `/* */` mid-line.

- **A screen derivative is of something small** (v11.308): 32-bit floats hold a world position to 4 mm at 46 km, coarser than neighbouring pixels near the
  eye, so `dFdx(vFogPos)` is noise far from the origin. Take derivatives of `vFogRel` (the point from the camera, the world's axes) or a view-space
  position, never of a world position; test/horizon.js fails on the light block's.

- **three.js is a module** (v11.215, three.js-ready; analysis_project.md §6): every release after r160 ships only that, so r128's does too here.
  tethys.html imports it in loader.js (`tethysStart`) beside the world cache's read; dev.html and the bench page (test/benchpage.js) with a module
  script before the src files, which are `defer` so the two run in order, before the page's load event. Either way its exports are copied onto a plain
  `window.THREE` (a namespace is frozen). Its address is `THREE_URL` in build.js and build.py (the bench page reads build.js's), and is in the world
  cache's hash. What differs between r128 and a current three and costs nothing to say both ways is said both ways (`THREE.REVISION`, a name that
  exists, `vColor.rgb`): grep `three.js-ready`. Since v11.218 what differs and is mended both ways keys on scene.js `T187` (r187, the upgrade's target;
  only r128 and r187 are tested): `test/three187.js` (smoke) boots it on r187 and fails on a shader that does not compile or a chunk not as expected;
  `THREE=187` before any bench runs that bench on r187. A shader string written for one version's chunk text is checked on both.

- **The world cache** (src/wcache.js, loader.js — cacheload.js until v11.215; v11.214): tethys.html carries a hash of the game's code (build.js `WH`, `TETHYS_BUILD.wh`), and
  what the load builds the same way every time for one build — the maps' first fill, the caustic tiles, region.js's platform and saddles (v11.216) — is read from IndexedDB (`world:<hash>`) before
  the game's script runs and taken instead of computed (`wcBuf`); a miss computes as always and the boot's end writes it (`wcWrite`). A new product
  goes the same way: its site asks `wcBuf`, hands what it has to `wcKeep`, and test/wcache.js holds it to the bit against a fresh build. A change to
  anything the product reads changes the code's hash, so nothing stale is read; dev.html, the benches and the tests carry no hash and never cache. A
  product that is one object of arrays and values goes through `wcProduct` and a maker of its own (region.js `rgPlatMake`, `rgSadMake`): one literal
  for the built and the cached, so a hot path reads one shape — an object rebuilt key by key from a list is a dictionary past a dozen keys, which
  test/wcache.js checks (`%HasFastProperties`). The island records themselves (regionModel, rgBuild) hold closures and are not cached.

- **The sim steps; the drawing does not** (step.js, v11.210; analysis_project.md §7). Whatever one step leaves for the next goes in `simStep`, on
  its `h` (never the frame's `dt`); whatever is only seen runs once a frame on `dt` and is never read by a step — the camera above all (`camFrame`:
  from the body as drawn and the heading as the mouse left it), the particles, the snow, the sway. A thing that moves goes in `lerpSnap` and
  `lerpApply` or it is drawn at 60 Hz on a faster screen; an instance buffer written from bodies is written again once a frame from them as drawn
  (`siFrame`). The sim reads `g.matrix`, so `lerpRestore` puts back the pose and its matrix after the render. test/step.js runs one world at 30, 60
  and 144 Hz and holds every creature to the bit; test/simrand.js holds the sim's draws to `SIMR`.

- **The start is a sequence** (main.js `BOOT`; analysis_loading.md). tethys.html runs the game after the page's first paint (dev.html cannot: it
  loads the files one by one); nothing is drawn
  until the world round the camera has streamed, and the cells wait for the store's answer (the last slot's ledger is what they spawn from).
  Leaving the menu ends the boot at once (`bootFinish`), so a test's `choose` works; a test that drives the menu's own frames steps until
  `__boot.done`. The warm-up compiles with the shadow map as play has it (three keys every program by it). A new material that draws at the
  start goes in `warmPrep`'s lists or is in the scene by `load`'s end; test/gpu.js's `sight` says what was missed. The camera note
  (`tethys.cam`) carries its slot's id; a slot's world and player are `slotWorld` and `slotPlayer` (`startFrom` is a clear and both).
- **A slot is written with its summary** (save.js; v11.195). The menu's list (`saveList`) is the slots' summaries (`sum:<id>`), never the slots,
  which are tens of MB once played long. Write a slot only with `slotPut` (never `storePut`: its summary would go stale), read one with `slotGet`,
  delete with `slotDel`; a field the list shows goes in `slotSum` and `slotEntry`. test/slots.js counts the whole reads.
- **A save in play is in slices** (save.js; v11.196). The ledger is binary streams of runs (`popBin`, `popJob`/`popStep`; `pop.bin`, SAVE_V 4),
  Blobs in IndexedDB (`slotPack` at the put, `slotUnpack` in `slotGet`: never read a slot from the store but through `slotGet`), plain arrays as
  text (`slotJSON`: the shadow, the localStorage store, an export — never `JSON.stringify` a record). In play save with `saveSoon` (walked
  `POP_SLICE` values a frame); `saveNow` is the whole save at once, for when the state is about to change under it (a new game, the page
  leaving). To the menu the walk begins at the key (`saveLeave`), the fade's frames walk it, and `saveFinish` ends it under the black (v11.204). A record from before (arrays of runs) still loads; test/ledger.js writes them to check.
- **A species' variants are pulled** (grow.js `VPULL`, scene.js `VPULL_GLSL`, chunks.js `VPULL_N`). On WebGL2 a variant species draws `f.gp`
  (vertices that carry only their number) with `f.mp`, and the vertex shader fetches its instance's variant from `VPULL_TEX`: a flora material's
  vertex code reads `transformed`, `objectNormal` and `vColor`, never the `position`, `normal` or `color` attributes. `f.geo` is still the
  packed geometry for the CPU (bounds, previews, the stub, WebGL1).
- **Every flora material's cut is a uniform** (scene.js `farCut`, `cutUOf`, `CUT_V`; v11.194): `uCut` (near, far, fade), the material's own
  (`m.cutAt` [far, fade], null for FLORA_FAR's). A new flora material sets `cutAt`, prepends `CUT_V` and sets `sh.uniforms.uCut=cutUOf(m)`. The
  generic far copies it was made for were struck in v11.201 (they cost more than they saved; analysis_project.md §4); the tidewood's own
  (`TREE_LOD`, a card's copy) stays.
- **Under water the sky reaches the screen only through the window** (atmosphere.js `skyUnder`; v11.240): the dome and its cloud pass are left out
  when the view points below the tide's plane as the dome meets it, or when the window's weight on the dome is under half a level of 255 (deep). A new way
  for the sky to reach the screen from below — another blend, a reflection of the dome — goes into that bound, or test/skyunder.js and the pictures go wrong.
- **Under water the surface is drawn first as an occluder** (atmosphere.js `SURF_OCC`, `OCC`): its facets outside the window write depth before
  the dome and the sky (the facet's cosine to the eye under `OCC.cv` 0.25; the window opens at `WIN_LO` 0.35). What must be seen through the
  surface from below is seen in the window or not at all; a thing drawn before renderOrder −12 is under it; a change to the window's rule
  (`WIN_LO`, `REFR_MAX`) moves `OCC.cv` with it.
- **Sixteen texture units** a fragment shader. The tinted materials use 7 on WebGL2 (the caustic's tiles one array, `CAU_ARR`) and the flora's
  vertex shader an eighth (`uPull`); WebGL1 is at 16 still — a new map there fails every compile. A new map channel goes in the water and floor
  maps (`waterMap`/`floorMap`, 1440×1440, filled together in `wmFill`/`wmBlur`: read in shaders at `(p - uWmO)*WM_SCALE + 0.5`, on the CPU through `WM_A`, `WM_I0`), whose free channels are
  used up (floor b and a the crops, water a the front's X).
- **A body is built once per kind and coat, then replayed** (parts.js `GEO_TAPE`, creatures_ai.js `tapeBuild`). A builder is a function of its
  spec, scale and palette; nothing in it reads a primitive's geometry or a part's transform but `merge` (while a tape plays they are not made:
  `G.*` returns `LAZY_G` and `part`'s `m` is null; `test/registry.js` finds a builder that does). A creature's own rigs, clocks and randomness are made as before; `BUILD_TAPE.on` false builds
  whole. **Every creature, its `st` and its def are one shape**: a key a creature takes as it lives is in `Cr`'s constructor (unset; spawn's literal to v11.257 — past 128 keys a literal's map is not shared) and its
  `Creature` typedef, a `DEFS` key is in `DEF_KEYS`, a def is never written after load (`scaledDef` copies it flat); `test/live.js` fails
  otherwise, and the type checker on any typed path. The player is one shape the same way (`Player`, player.js).
- **A scan of the creatures by distance goes through the grid** (creatures_ai.js `CG`, `cgNear`; v11.238): `for(const o of cgNear(x,z,R)||creatures)`,
  the loop's tests as they were — it hands the live creatures within R in `creatures`' order, or null to walk them all. It is built at the step's start
  (`updateSchools`) and holds because inside the step's loop a body moves only in its own update and is re-filed after it (`cgMove`): code that moves
  another body in the loop re-files it, or test/scangrid.js fails (it checks every body's square at every scan). After the loop `CG.on` is false.
- **The main pass recomposes only the creatures' parts it draws** (creatures_ai.js `crMW`, `MW.hide`, horizon.js `renderFrame`; v11.238): a creature
  out of sight keeps its parts' matrices from the last frame they were drawn. The root's own `c.g.matrix` is kept current as three keeps it (the sim
  reads it); the sim never reads a part's `matrix`/`matrixWorld` — call `updateMatrixWorld(true)` on the group first, as the bakes do.
- **Every record is one shape** (world.js `recNew`, typed `Rec`): every key any record carries, in one order; a key unset with `undefined`, never
  `delete`d (`test/records.js`). In the world's paths a distance is `hyp2(x,z)`, never `Math.sqrt(x*x+z*z)`, which differs in the last place. Before and
  after any change to world.js or region.js: `BASE=<copy> node test/bench.js`.
- **A record's own objects are `rdata`'s** (world.js `RDATA`, `recSeal`; v11.197): rebuilt at the end of region.js's load on a prototype of their own,
  every field first `undefined`, so V8 never retires their shape (a plain literal's shape is shared with every object whose keys begin the same
  way, and one retired kept islandH out of optimised code for good: 2 KB of garbage a sample, 2.5× the time). A plain object put on a record
  after the load goes through `rdata`; `test/opt.js` fails on one that is not, and when islandH or sample ends unoptimised.
- **The wood is the terrain's** (scene.js `woodGLSL` on `TERRAIN_MAT`, horizon.js `HZ_WOOD`): `terrainColor` writes the canopy per vertex
  (`wo`) and the vertex shader raises it (`woodK`: to `WOOD_FILL.h` of the canopy over `WOOD_FILL.r`, the rest over `WOOD_RISE`). A new terrain mesh passes
  `terrainColor` a `wo` array and sets `aWood`, or it has no forest; the trees' far copies sink into it over `WOOD_RISE` (scene.js `WOOD_LOD.far`), so a change to
  one moves the other (v11.290). A wood tree's size, turn, variant, tint and form (v11.298: the pagoda or the candelabra, world.js `woodForm`) are its try's hash (chunks.js `woodPick`), never the cell's stream: far.js walks the
  same stream for its copies, and a draw added to the wood's placement moves every copy off its tree (test/woodfar.js). The colonnades are sites, not tries (world.js `woodSite`, cached for the session: never stale, since the world is a function), and no try stands within one's reach, near or far (`woodClear`); test/woodform.js. Both read a tree's cover and canopy at its own point (sample()), and the far copy stands on the near's grid (far.js, the bilinear of its four corners, as `ch.h`): since v11.295 a flow's margin is metres wide, and a tree read at its grid point stood on another flow than its copy. Collision and every height the game reads are the ground's, never the shell's; the depth pass leaves the shell down. **A wood tree is three draws by distance** (v11.335): the tree to `WOOD_LOD.d`, on the high tier its middle copy to `WOOD_MID.d` (grow.js `JMID`: the builder run again with less — a builder change that draws from its stream is fine, but anything that skips a draw under `JMID.on` makes the middle copy another tree), and the far copy past that (far.js `WOOD_FAR`, each form its own shape); a pool with a middle copy flags its tiles past it `AFAR` (−0.5), outside the tree's window (`HIDE_WOOD`) and the middle copy's (`HIDE_MID`) — test/woodfar.js 3.
- **A record may be an oval** (region.js `RG_OVAL`: `rot`, `sc`, `asq`): its radii (`rimR`, `land.r`, `reach`, its bound table `hi`, `quiet`) are in
  its own frame, never closer than the world distance over `sc` — compare through `rgLoc`/`rgAt`/
  `rgAlong` or over `sc`, never against a world distance directly.
- **Contact** is physics.js: colliders in a per-cell hash (`addSolid/addCapsule/addPad/addEllipsoid/addRock`, `solidPush`, `bodyPush`),
  capsules (`worldShapes/resolveBodies`), chains and rigs (`makeChain/simChain`, `makeRig/rigSkin/stepRigs`, posed by `ringPose/tailPose`).
  Chain buffers hold ≤39 points and ≤160 segments a rig. **A chain is one shape** (v11.258): every key any chain carries is in `makeChain`'s
  literal and a builder assigns it, never adds one (`test/live.js`, `test/creator.js`; the census's `chains` row). Every species geometry gets a per-cell clone for its instance attributes (`aVar`, `aDip`).
- **No NaN in a uniform array**: the sway shader's `DIST_A/DIST_B` (`vec4[12]`), the light block's `uSunW`, `uCastA/B` — r128's `flatten()`
  passes a typed array through only if its first element is a number.
- **The light block** (scene.js `LIGHT_GLSL` in `addTint`): the caustics and the bodies' shadows in every tinted fragment; `LIGHT_FX` false
  strips it if the GLSL fails (a black or magenta world at boot). `thinLight` regexes r128's Lambert chunk and warns rather than fails. Shadows
  are read by hand (`updateShadow`, `updateShadowS`, after `assignLights`), never through `receiveShadow`; the static map redraws only when the
  sun turns, the camera drifts 20 m, a cell loads or a switch flips.
- **The fog is not three's.** scene.js rewrites the fog chunks and shares uniforms through `THREE.ShaderLib`, pinned to r128's `cloneUniforms`.
  The camera goes in by hand (`uFogC`/`uFogR`): three's `cameraPosition` is (0,0,0) on Lambert/Basic/Points in r128 — never read it in a shared
  chunk. Fog is per material: `MAT`/sway/`MATFAR` "small" (fade sooner: a structure built with `MAT` vanishes at 300 m), `MATBIG`/`TERRAIN_MAT`/
  `GLOW` "big". `WAVE_GLSL` is generated from `WAVES`: never write the wave sum twice. The chunk ends with the eye's gain, `eyeC(col, gain)`
  (`EYE_GLSL`, world.js `NIGHT_EYE`): a world material with fog off, or a shader of its own that skips the chunk, calls it too, or stands up
  to ×4 darker on a moonless night (the dome and the horizon pass take it by hand).
- **The air** (world.js `HAZE`, `AIR`) is the boundary layer's slab, read by every material in air, the dome's band and the horizon pass; the far
  cut applies only under water, so a change to the far plane, the dome or the surface's far edge has a second consumer. `fogAir(col, o, rd, L,
  ck, fl)`: `fl` is the far end's height over the flat frame (0 in the world, the curve's drop in the horizon pass), or the far sea sinks under the slab. The slab follows
  `CLOUD_H`/`CLOUD_T`. `fogAir` calls `capFog` and `poolFog`, defined when clouds.js appends to the chunk: a shader that takes the chunk before
  clouds.js loads fails to link.
- **The mist's integral** (scene.js `mistL`) keeps both exponentials bounded: a ray dropping 90 m or more to the water once overflowed to black.
- **Past the world's edge** the edge regions' apron (`apronGen`) carries the far terrain 2000 m on; a mesh that ends at the edge shows against
  nothing.
- **The far layer draws every structure** (`bigsFor`) and every boulder (`rocksGen`, FLORA `farRock`); cells only register their collision —
  anything `big` or `farRock` that a cell draws itself pops and doubles. The ground rule is `settleOn`'s alone.
- **Draw distance.** The flora ends at `FLORA_FAR` (the reed at `Q.reed`, 160 m low and 300 high, and the strap at `THIN_CUT`, 160 m; v11.239) and fades into it (`FLORA_FADE`, scene.js `farCut`): a new small species wants a fading
  material (every sway, variant, rock and `MAT` instance has one); a new big one a card in `FAR_IMP` (a low-poly copy of itself, never crossed
  cards) and no cut. The disturbance loop runs only within `DIST_R` of the camera.
- **A plant's light copy** (v11.241; grow.js `PLOD`, `plodVariants`; chunks.js `poolPlod`; scene.js `HIDE_NEAR`, `HIDE_FAR`): on a tier with `Q.lod`
  (the low: 45 m) a pulled species' tiles past it draw a copy built by its own builder with every primitive at half its sides and segments
  (parts.js `GEO_LK` — never change how many random draws a builder makes, or the copy is another plant) and its small parts dropped. `aHide` has three
  values (0 near, 1 far, `AHIDE` hidden; a wood pool a fourth, `AFAR`, v11.335) and each instanced material a window of them (`uHide`); a pool with a copy packs near, far, hidden, its whole
  plant drawn to its last near block (`poolCount`). A copy's material is made beside its twin's: r128 sorts these draws by the material's id.
- **A split species** (v11.242; grow.js `VSPLIT`, `vsplitOf`; chunks.js `poolSplit`): a pulled species whose variants are uneven (the strap's beaded one
  ~640 vertices, its blade tufts ~70) has two pools, `POOLS` keyed by the entry for its heavy variants and by `f.split.key` for its light ones, each `P.f`
  the entry. A cell's instances go to the pool of their variant; every instance's random draws are taken first in the list's order (`poolAdd` draws the
  tint's pick unless the place gave one, then three jitters) — draw them in any other order and every later species' tints move (test/vsplit.js).
- **The pools** (chunks.js `POOLS`): a cell's small flora is a block in its species' pool (not in `ch.meshes`/`ch.flora`) — since v11.212 one block a
  tile (`POOL_TILE.k`² a cell, `poolTiles`: written in the rng's order, then put in tile order), each with its sphere — the blocks after a cell's moved
  down over them in one sweep on unload, the written range uploaded (`updateRange`). Out of sight — its cell's, or its tile wholly out of the view or past
  the pool's reach (`tileSeen`) — by a per-instance flag (`aHide`) in `addTint`'s vertex code, never moved by the view, packed once still; so a pooled
  species' material is a tinted one. A tile hides only what is not drawn anyway: test/pool.js fails if one hides an instance within its reach. Placement reads the cell's own hash only (`solidPush(…, own)`), which `placeBigSolids` completes with every
  neighbour's reaching structure (`test/pool.js` fails if a cell's blocks differ by arrival order).
- **Every core has a spine** (creatures_spec.js `SPINE`, v11.246): the knots the creator drags are the core's own numbers, so a body nobody touched
  is built by the same arithmetic (test/spine.js holds every species to the bit, and fails on a core with no adapter). A new core gets an adapter
  whose handles come from its numbers and go back through `spKeep`; a part that moves geometry the core bends reads the frame's `wAt`/`hAt`, and
  is moved by `ride` after it is built — never reads a knot itself.
- **Every piece is seated** (creatures_spec.js `seatParts`, v11.251): after the parts are built, a piece off the body is pulled onto it and one sunk
  whole in it pushed out, decided on a kind's first build and taped. A builder never needs to place a piece exactly on the skin; a mouth may sit
  inside (`SEAT.inner`). The seat reads places from position, turn and scale (`seatMat`): `matrixWorld` is stale at build (and the stub never sets
  it). A new mesh a part adds is a piece like any other; one that must float (none yet) needs a way out of `seatRun`. `test/seat.js` holds it.
  Since v11.478 the rigs are seated too: each chain's root is found a place on the body at the build and `seatRoots` puts it there after every pose
  (the hooks write a rig's points anew each frame, so a move at the build alone is lost). What a part's hook moves holds nothing of another part's;
  a node that keeps still in a part that has a hook says so (`userData.still`), one that turns about its own root too (`userData.root`: that root is
  put on the skin). `test/joints.js` measures every kind at rest, moving and in action, its young, its individual sets, children of it and parts put
  down off it: no gap over 1% of the length or 3 cm, no hull open, no foot in the air. A lathe that ends off the axis is an open tube: shut it (`G.pit`).
- **Capsules.** No hit capsule ends past the nose (`compile` clamps at `F.nose − r`; a hand-written list that reaches past it is cut back
  silently). A spec's own `hit` list puts the shell's capsule first and marks a part's own capsule `own` (the tails), or the covering reads the core's. A lost part is hidden and
  struck from the live spec, but the kind's shared far bake still has it past `lodNear`.
- **Shared geometry.** Never mutate a spawned creature's body geometry (shared per kind in `KIND_GEO`): build a variant. `disposeCreature`
  skips shared geometry.
- **Generators yield.** `buildTerrain`, `placeFloraType`, `makeSchool`, `bigsGen`, `impostorsGen` yield inside their big steps; a step that
  runs long is a frame over `Q.target`.
- **Local origins** (chunks.js `ORIGIN`): a cell's group sits at its corner (`ch.ox`, `ch.oz`) and a far region's at its own, so anything added
  to one holds local numbers — a vertex at `x - ch.ox`, an instance's translation at `e[12] - ch.ox` (`instLocal`), from the double, not the
  stored float. The pools hold translations relative to the render origin (`ORIGIN.x/z`, moved by `poolSnap`, following the camera); the snow,
  debris and blood keep doubles (`pp`, `fxP`, `blP`) and give the GPU copies — write the doubles. A horizon member's mesh sits at a lattice
  point. A mesh added in world coordinates lands a cell's or region's width away. Shaders take world positions through `modelMatrix` or the
  fog's `vFogPos`, never `position`.
- **The world is drawn into its own target, not the canvas** (v11.326, scene.js `WD`; horizon.js `renderFrame`: `wdBegin`, `wdEnd`). On WebGL2
  the context is made without antialiasing and the frame's passes draw into WD's multisampled buffers (Q.aa: 4 samples, else none), resolved into
  `WD.color` and `WD.depth` (the main pass's depth; the horizon pass's is cleared) and blitted to the canvas. So: `renderer.getRenderTarget()` is
  `WD.rt`, not null, inside the frame (a check for "the screen" takes either — atmosphere.js `refrMark`); a multisampled framebuffer cannot be
  copied from (`copyFramebufferToTexture`), it is blitted (`wdRefr`); WD's framebuffer binds are raw GL and put back as three left them. WebGL1 and
  `#nodepth` draw to the canvas as before. test/depth_page.js holds the picture the same as `#nodepth`'s and the depth on the ground.
- **Above the water the clouds are laid by the world's depth** (v11.327, atmosphere.js `cloudOver`, `CLD_OVR`; horizon.js `renderFrame`'s `cn`). With
  WD on, the clouds on and the horizon tier built, the horizon pass draws into the depth range's back half and the world into its front half
  (`gl.depthRange`, `WD.split`; nothing clears the depth between them), so a depth read in `WD.depth` means a different camera in each half (`wdZ`).
  Then the depth is resolved mid-frame, the march stops at it, the overlay is drawn over what was drawn and the dome last, on the rest. In that frame
  `cloudLid` hides the disc and the shell and zeroes the cloud fog's deck and caps (FOG_CAP[0], [3]): anything that reads them after `cloudPass` reads
  0 (the cloud's density at the eye is in `WD_U.uNearK` from then on). Something new drawn in the world takes the cloud in front of it for free — if it writes depth. A transparent thing that does not is drawn
  before the cloud and covered by the cloud of whatever is behind it.
  The world's far plane is stored as `WD.split`, which a 24-bit depth rounds a step past: `wdZ` counts to `WD.split + 1e-6` as the world's (v11.328;
  read as the horizon pass's near plane, 20 m, the land at 1600 m took no cloud). Anything that reads `WD.depth` reads it through `wdZ`, and anything
  that lays the march at full size through `cldUp` (the overlay; the dome with depth 1e9): a plain bilinear read takes the cloud of a leaf's march
  pixel into the sky beside it.
- **The cloud march has two outputs** (v11.330, atmosphere.js `CLDP`, `cldZAttach`): its shader is GLSL3 (`glslVersion`), writing the cloud to
  location 0 and the cloud's distance to location 1, and the march's framebuffer takes `P.rz` as its second attachment by raw GL with the draw
  buffers set once (r128 has no multiple render targets and never touches the draw buffers). A three that does (r150 and on) would undo it, so a
  three.js upgrade moves this to its own multiple targets. Under the cloud base the haze over the cloud comes in by `uLid.z` (0 at the base, 1 at
  `VOL_DECK.blend` under it) as the march's own haze (`dk`) goes out; the eye's fog fades over `VOL_DECK.soft` above the base.
- **Test sandboxes are WebGL1** (`GL2` false in test/horizon.js's page stub): code only WebGL2 runs — the clouds' close detail (v11.331,
  `CLD_DET`'s 3D texture), `cldUp`'s level-0 reads — is checked in test/depth_page.js's `UNIT`, in Chromium. A check in horizon.js guarded by `GL2`
  never runs.
- **Three clears to `scene.background`** whatever `renderer.autoClear` says (r128's WebGLBackground): a pass drawn before the main one is wiped
  unless the main scene's background is nulled for that frame (horizon.js `renderFrame`). Near-plane clipping is by view depth, not distance:
  a near plane at the far plane cuts a dome and anything off-axis to a 32° cone.
- **The main camera's near plane moves** (v11.360, player.js `camNearSet`): 0.2 m by the ground, under water, in first person or beside an
  animal, out to a quarter-octave step under half the body's nearest depth from the air (1.35 m for a small body), for the depth buffer's
  precision along the coasts. Anything that turns a depth back into a distance reads `camera.near` that frame (`wdZ` through `uWDk.y`), never 0.2;
  anything drawn nearer the eye than the body (a new effect at the lens) is counted in `camNearFor` or clipped.
- **The stub**: `setTimeout` runs at once; `location.hash` comes from `TIER`; `Matrix4.lookAt`, `setFromRotationMatrix` and `slerp` are real and
  an object's matrix composes from its quaternion; `add` takes an object from its old parent, as three's does. A body placed by hand faces +z
  until something turns it: set the player's facing with `faceQ(P)` after its yaw.
- In the sandbox a second writer once edited `src/` mid-session; build from a clean copy and say so.

## Dev tools in the game

- **Keys.** `n` the world map (wheel zooms, drag pans, a click goes there in creative mode only (v11.376: across the world in sight, creative.js `crvGo`), `v` the world from above (v11.379, above.js: the live game, over the animal first, 12 to 600 m up with the near world drawn (v11.503), and one turn of the wheel more, from 2 to 210 km; wheel, drag, `u` the clouds aside; in creative mode a click draws the way to a place, enter or `go` takes you, v11.380), `o` the marks, `u` the clouds — the deck's cover live, on by default; the person, 15 Dec 2026: on this map, as white translucent cover, not a weather map nor a page of its own); `z` the bestiary (←→ step, space strike, s cruise);
  `l` the lab, `p` place its spec; `e` the effects list; `b` the sound bench (1 one-shots, 2 noise and irs, 3 the beds, 4 a live capture, 5 the mix here offline; needs
  `node serve.js`; `node test/sound.js` runs 1–3 and the mixes headless, v11.249); `f` first person; `H` a 1.75 m person beside you for scale (in play, the lab and the creator; again takes it away; v11.297); `x` lay a clutch (any body but a drifter's, grown, on the floor; a soft ringmouth once, then it broods; a
  hingeshell at a den; it opens the editor at conception, where `l` lays); `r` or right mouse grab, click bite; `Q` the body's ability; `M` mute; **F9** send a report; **F8** the probe: what each part of the frame costs this GPU here (~15–30 s, hold still, leave the window be; kept for the next report).
- **The readout**: backquote (or `'`, F3) — fps, frame ms, work/worst, gen, res, draws, tris, cells, pools, far, creatures, phys, render (the
  submit and any wait), **gpu** (the card's own time, where the browser times it), heap, the tier, the medium, the place, oxygen, tide, hour,
  year, sun, moon, light, cloud, rain; the fog, audio and ecology lines. With it open the keys tune — the fog (`FOG_TUNE`: 1-2 3-4 5-6 7-8 9-0 -= [] ,. ;/
  o-n t-y u-i), the sound (`AU_TUNE`: g-h j-k v-b), the camera (`CAM_TUNE`: ←→ fov, pgdn-pgup the first person's, ↓↑ the arm); Backspace resets.
- **The console**: `at(x,y,z,yaw,pitch,h,body)` (v11.355: the readout's own order — y absolute, the camera's yaw and pitch in radians, the clock `clockH`, the body's facing; each left out stays; the body held there until `hover()`; `at()` alone says the pose now — the readout, F9 and F8 all write it); `tp(x,z,y)` (z second: y above the ground, or a negative absolute depth; clamped to the world); `hover(y)` (held in the air where you are, or y over the ground; `hover()` again falls; v11.294); `grove()` (v11.297: the jointed trees and fronds of the 8 Dec mockups planted round you on land, with a `tp()` to each part; again clears it); `strata()` (v11.301: the wet forest's candidate strata — trunked fans, rosette trees, pale emergents, and coats and climbers on the real pagodas — at the wet forest, `tp(-500,0)`; again clears it); `strand()` (v11.305: the drift line's candidates — the tidewood re-read, the wrack, the creeper, the succulent mat, the spray shrub, two coastal trees — each in its band on the shore nearest you, within 400 m; again clears it); `skip(days)` (in play; the clock on by game
  days, a fraction moving the hour; boot is phase 0.6 of `YEAR_D` 185, so `skip(28)` is the windy peak and `skip(120)` the still); `falls()`, `palls()` (pall ground nearest the stage: `tp(4970,3413,-640)`, test/places.js `deep`), `milky()` (each with the `tp()` or `skip()` to it); `wmap.st`
  (what the world map cost); `report()` (F9); `probe()` (F8);
  `machine('home')` (this browser's name in its reports); `tier()` (this start's tier, why, and the machine's verdict; `tier('forget')` judges again).
- **The URL**: `#low` `#high`, `#nodepth` (v11.326: the world drawn to the canvas as to v11.325, nothing kept — for comparing the cost on one machine), `#zoo`, `#lab` or `#lab=<base64 spec>`, `#bench` (it arms the first click: an audio context needs a gesture),
  `#creator` (grants the menu's creator word), `#stage` (v11.280: a new game starts at the stage, player.js `STAGE`, the shallows nearest the
  origin, not by the picker's islet (v11.393, pick.js `pickSeat`) or at random (save.js `startNew`, player.js `startSpot`); test/stub.js always sets it, so a test's start is the same every run).
- **The menu**: new game, continue — the slot whose world the menu shows, into it at once, and only it: not there after a death that ended the
  line or on a first visit (v11.213, the person's rule) — saves (any slot; in IndexedDB — clear the site's data to start clean; the tests use memory),
  options (the effects list), the creator. Esc in play with the pointer free saves and returns (esc twice when locked). A death writes its cause to the slot.
- **The effects list** (`e`): the cosmetic systems, each switched live; a slider under a switch is a row in `FX_SLIDERS` and a number in `FX_DEF`.
  Each tier keeps its own choices (`tethys.fx`, `tethys.fx.low`; v11.203); the low tier starts with `FX_LOW_OFF` off.
- `map.html` (planned islands, the `PLAN` string for test/map.js) and `region.html` (the province from region.js, its knobs, a survey of 30
  seeds, the recipe to paste into `REGION_K`) load `src/` as it is; open them on serve.js or from the file. Not part of the game.
- The heaviest place is a stalk forest at (−879, 11804), −36 m (test/places.js `weed`, where the tests and benches stand; (−2514, 13094) to v11.397, (733, 10518) to
  v11.285, ours' shelf forest at (330, 0) to v11.279). test/places.js holds every place the tests stand at, found by a scan of the world as generated.

## The person

- Concise replies, dry wit, no praise, no constant agreement; disagree when it is reasonable. Be plain about what you can and cannot do: from
  here you can build, test, serve, look and screenshot; you cannot hear the sound (measure it: `test/sound.js`; ask through the preview's `listen.html`), and their GPU is measured only by their reports (F9; the GPU's
  time needs desktop Chrome's timer).
- Likes questions and is open to ideas. When a design choice is theirs (a doc's Open list, anything about the planet or the roster, what to
  strike), ask, don't guess, and record the answer in the doc with the date. The old per-version ask lists are a record of what was never
  looked at, not questions pending (15 Sep 2026).
- Plays on desktop: an RTX 4060, and several machines (home and two work towers, 20 Nov 2026). The phone is secondary and may lose things as
  long as desktop is "fantastically smooth".
- Cadence: content prompts freely; a performance pass whenever frame time creeps; and since 14 Nov 2026 every change to a hot path says what
  it cost, so a creep is seen in the version that made it.
