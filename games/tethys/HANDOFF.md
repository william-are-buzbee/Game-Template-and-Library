# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.399 (27 Dec 2026): the columns are the cliff** (pillars.js `pilTop`, `PIL.back/stump/ledge/base/hue`, `pilSoilY`, `pilLid`; chunks.js `placePillars`, `pilEarth`; scene.js `PIL_GROUND`, `aPil`). The person saw ground mixed with static objects; real walls beside ours (Stuðlagil is the look they chose) showed why: a pooled flow is one upright face with a ledge, not posts up a slope. Columns 1.5 m across, were 2.6; soil banked on the ledge; a floor of bare hexagons where the cap fell; the foot baked red. Ask: the hill's own edge now, `at(46985,562,-15905,0,0,37)`; the floor, `at(47000,590,-15935,-0.25,-0.45,37)`; too red at the foot; plants on the ledge?

**v11.398 (26 Dec 2026): the columns' cap and their heaps** (pillars.js `PIL.cap`, `PIL.fall`, `PIL.heap`, `PIL_O`, `pilHack`, `pilRough`; far.js `colHeaps`; flora.js `COLPIECE`; physics.js `addRock`'s `HX`, `addPrism`'s slope; scene.js `pillarMaterial`). The upper two fifths of a pooled flow is a jumble riding the columns; broken rock is banked at their feet; and what breaks off rolls down to the first ground it can rest on and piles there. Ask: do they look like rock now, `at(46965,565,-15905,0.11,0,37)`; the heap in the wood under it, `at(46800,524,-15878,0.2,-0.05,37)`; are the caps too tall; too much rubble in the wood?

**v11.397 (26 Dec 2026): basalt columns** (ROCKS.md, step 2 of 4; src/pillars.js `PIL`, `pilTop`, `PIL_GLSL`, `PIL_SUN`; scene.js `PIL_GROUND`, `MATPIL`; horizon.js `HZ_PIL`; chunks.js `pilCell`, `pilAt`, `placePillars`; physics.js `addPrism`). Where a flow pooled thick a steep face shows a band of six-sided columns, on land and under water. The wall's own shader draws them at every distance; within 405 m solid ones stand in the same places. Next, agreed: pale lava with obsidian and tuff, then the ridge with its vents and copper. Ask: do they stay put as you fly in, `at(46973,562,-15835,0.11,0,37)`; too many or too few; too dark in shade?

**v11.396 (26 Dec 2026): what the ground is made of** (ROCKS.md, step 1 of 4; world.js `FI` lime/cut/pil/wth, `ROCK`, `rockAt`, `rockName`, `rockTint`; region.js `ws`, `dead`, `L.wear`; chunks.js `terrainColor`, `SAND_K`, `CINDER`; far.js; main.js `rock()`). One rule from what a spot has been through decides its rock, for the ground and every loose block, near and far: black shields, rusted old islands, a cooked core, black pillow lava, limestone reefs, sand of whatever stands above. No shape moved. Next, agreed: pillars, then pale lava with obsidian and tuff, then the ridge with its vents and copper. Ask: do the islands read as different; is the cinder too red; is a young island's dark water right?

**v11.395 (26 Dec 2026): the mountains' walls** (world.js `RAIN`, `rainCut`, `rainFace`, `scarWan`, the scar loop of `islandH`, `vlyCut`; scene.js `ROCK_L`, `vRk`; horizon.js `HZ_ROCK`, `HZ_SHORE.rise/wall`; chunks.js `placeCliffs`, `LEDGE_UP`). No slabs in air: a tall steep face above the sea is cut by its rain (ridges, grooves, a debris foot) in the ground itself, and its lava's layers are painted by height, the same near, far and at the horizon. Under water the slabs are where they were, all greys now (no hue jitter). Ask: the wall near and far, `at(-27700,857,-14300,-0.74,0.1,37)`; are the layers too strong or too weak; the slabs under water in grey.

## Open

- **From v11.391, still to ask:** does the glow round the animal look right; bright enough in the deep?
- **From v11.395, a blind check:** test/depth_page.js's `sheet` (the in-cloud fog's sheets, v11.336) reads the same with the sheets and without,
  16.73 and 16.73 in v11.394: its eye is in clear air. In thick cloud they are 2.0 to 3.1 against 1.5 to 1.9 without, and the limit is 5 (7.4 when made).
  So: have the sheets faded, and since which version; then its eye into cloud (`drift`), and a limit that fails without them.
- **From v11.390, still to ask:** the picker's rise as one shot, its pace; the flyer's size and bank.
- **From v11.388, still to ask:** how long the black is (another slot, random starts); whether anything still pops in.
- **From v11.387, still to ask:** the bars in motion from the air; the surf patches on the low sands.
- **From v11.386, still to ask:** the sun's road on the water by day, its sparkle, and the moon's: too bright?
- **From v11.385, still to ask:** how it is to be in a whirlpool; too strong or weak; its roar; too many near the start?
- **From v11.384, still to ask:** the lightning's flash in motion, its thunder, how often.
- **From v11.383, still to ask:** the gale in motion; whether being moved by the waves spoils aiming.
- **From v11.382, still to ask:** is the rain too faint from afar; is it enough when you are in it?
- **From v11.380, still to ask:** does `v` feel like `n`; is `n` still wanted?
- **From v11.379, still to ask:** does the world from above run smoothly at the top?
- **From v11.378, still to ask:** the flyer's beat in motion, the camera at take-off, is it too blue?
- **From v11.376:** is the `n` trip the right length; is unhurt right as creative's default?
- **From v11.375, still to ask:** is the band over the clouds gone in motion; is the sea from the air right, or too busy?
- **From v11.374, still to ask:** is the sunset too orange or not enough; is the shade under a cloud right on land; a new game opens in a milky sea of ~10 days: wanted?
- **From v11.373, still to ask:** does the far land's hand-over at ~1.5 km read as a step; is its grain too much or too little?
- **From v11.371, still to ask:** the flyer's name; whether lift is where the clouds say. Is the stall fair, is space enough (v11.372)? Next for it (FLIGHT.md decided 3): feeding, colonies, other flyers, the islands' flightless ones.
- **Decided 22 Dec 2026, under way:** whirlpools, storms and waves (WATER.md Part 6). The waves and the gale are v11.383, the lightning v11.384. Next: the whirlpools (tidal, off the passes) with the waterspout throwing things.
- **From #390** (v11.369, the 4060; the first report pasted from the clipboard, which works): the GPU 9.3 ms at the median, 15.8 at the 95th; ~19 ms over forest at `tp(-7948,-19138)` from 1,270 m (flora 5.3, the horizon 4.5); 200–258 ms freezes as cells generate, which a fast flyer will meet more often.
- **From v11.364, still to ask:** F8 and F9 at `tp(207541,31250,-48)`: the clouds' march under water, now only where the window shows the sky.
- **From v11.363, still to ask:** F8 at #371's pose, then an F9: the stipe's fix (a depth pre-pass, cheaper pixels, or fewer vertices) waits on the flora's split.
- **From v11.361, still to probe on the 4060:** the peak and the tower (F8 there).
- **From v11.360, still to ask:** the coast's flicker from the air (most likely v11.387's), and the "something is loading in when I rotate" not reproduced: an F9 at that moment (`at(99562,762.8,-14635,0.61,-0.37,2.54,2.58)`, slabs of flat sand at the upper left).
- **From v11.359, still to ask:** a quick look round 100 m up at the person's place, at night and by day: no print of the body's tail on the clouds in a fast turn (CHANGELOG v11.359).
- **From v11.356, still open:** the sea at 2 km (test/motion.js; CHANGELOG v11.356). The disc at 1 km on high is gone: 3.74 when held, 1.38 at v11.366 already (measured at v11.367; which version did it is not known).
- **The clouds' budget** (v11.352, CLOUDS.md §15; since v11.361 §18: most of what the probes called the clouds was the dome's hidden march — measure again first): ask the person to try, in the preview, `cloudPx(0.45)` and `cloudPx(0.2)` against
  `cloudPx(0.8)`, F8 at each and a look while flying — then a fixed budget, one by the GPU's clock, or as it is.
- **The plan** (analysis_project.md, the person's order, 20 Nov 2026): 1 the recorder (v11.191), 2 the docs (v11.192) and 3 the type checker (v11.193)
  done; 4 the flora's far copies built (v11.194) and struck (v11.201), and the tier that follows the machine (v11.199, the person's call); 7 a fixed step and seeded sim done
  (v11.209, v11.210); 6 three.js: the spike scoped it (4–6 days, analysis_project.md §6), v11.215 did the loading and the fixes that work on both
  versions, the rest after the tower's F8 (the person, 22 Nov); 5 the cells in workers: judged low value against the world cache (v11.214), not
  started; one door and its key end to end at any point.
- **Reports** (`node test/report.js --search`): #137 and #138, a work tower `20e1` (Intel UHD 730): high tier 82 ms a frame, the GPU 84 ms (main
  pass 75), 3.9M triangles; `#low` 33 ms, the GPU 35, 1.6M triangles — the GPU fell with the triangles (×0.41 against ×0.40), not the pixels (×0.81).
  They are step 4's before. The desktop tier is `high` on that chip; the boot under `#low` had a 7.4 s menu frame the recorder does not itemise.
  #141–#144, the home machine `kasd` (Brave hides the card), v11.194: 120 fps, the GPU 7.8–8.8 ms of 8.3; its freezes were the save store's read
  (v11.195) and write (v11.196), and the collector (200–325 ms every minute or two; the heap 1.5 GB in play, 2.9 GB at the list's reads — the old
  list held every slot whole). #144 is `#lod` at another place and size than #143, so no pair yet: one more without `#lod` at tp(-8479,5431,-11)
  in the same window settles it on that card (the work tower's pair still decides).
- **The person's open lists**, each in its doc: TETHYS.md's Open (first); LAND.md's Open (the lines' names, the platewood's and the tidewood's rebuilds, the flyers' bodies, fruit colours); analysis_loading.md §4 (the loading page's look, one wait or two, a cache in the browser);
  analysis_fog.md (its questions); BIOLUM.md §7; WATER.md Part 5 (light across the line, an audit, nothing built); DEEP.md §11 (the
  constructors' place); analysis_archipelago.md §8.4; DIRECTION.md's Open list; LINEAGE.md §11 and §7c.4; SEAFLOOR.md §6; PIXEL.md (ready to build).
