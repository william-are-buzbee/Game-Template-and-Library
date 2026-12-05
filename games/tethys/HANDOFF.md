# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.284 (5 Dec 2026): more collapses, and fans that show** (TETHYS.md, Decided 5 Dec 2; region.js `RG_COLL`, `rgFan`, `rgFanG`,
`rgGrain`; world.js `sample()`; flora.js; test/region.js, test/benchpage.js). The person on v11.283: cool cliffs, the islands good from the
top; the fan's block at −834 m showed nothing; more slides if Earth allows. The rate doubled to Tenerife's (one per 260 kyr on m168, eleven
since 3.1 Ma; m109 fifteen), the threshold kept (2.5 km: a lower one adds to m168 first). A fan's blocky half and its blocks are fresh rubble on
the floor's grid, bare to 0.3 Myr and buried by 0.8, read by `sample()` as rubble and fresh rock: boulders, `crag2` and `slab2` at any depth,
thinned to a block every ~110 m and a boulder every ~16 m (at their chute density a place on the fan asked 12.66M triangles). The floor's hills
are buried under a fan, so it is a smooth apron; its top is held under −250 m where fans stack. m168 shows two scars, not three (the draw:
the added slides mostly fell where the growing shield has filled them). The open-water bench place moved 50 km east of m168 (two old fans
raised its floor into the far layer's reach). On the young fan up to 2.3× the triangles (2.99M at −340 m, the forest's level); the load, `sample()`, the creatures and every kept place's GPU counts within noise. **Ask:** the headwall from the scar's floor, tp(-27500,-9400) facing north-east; the
fan's rubble, tp(-30250,-3500) (−157 m) and tp(-36437,4050) (−496 m); the aprons on the map; the rate (TETHYS.md Open 3).

**v11.283 (5 Dec 2026): the flank collapses, generated** (TETHYS.md, Decided 5 Dec; region.js `rgColl`, `rgFan`; world.js `islandH`,
`sample()`; test/region.js). Earth's rule, every draw by the member's own id: a shield fails while tall and growing, from when its cone stood
2.5 km over its base until 0.8 Myr after its shield, on a flank between two rift arms, likelier where no neighbour buttresses it. The scar is
the ground lowered only (headwall, walls, a floor to the toe), refilled by later lava and worn with the island, three at most kept; its floor
bare rubble below the deepest its shore has stood since, the land's above (soil, sand or reef within 0.15 Myr). Every collapse's fan, scar or
none, is stamped into the floor's 1 km grid at load, so `sample()` reads it where it read the floor. Seed 32: m168 seven since 4.2 Ma, three
scars (0.20 Ma's 1.1 km headwall a drowned bay); m109 two, worn; 2,850 km³ of fans. The abyssal's test place searches to 30 km; the tidewood
stand keeps its place (17 trees → 13). The load, `sample()` and the GPU's counts unchanged within noise. Asked and answered (TETHYS.md,
Decided 5 Dec 2); its places are gone with the re-rolled slides (v11.284).

**v11.282 (5 Dec 2026): the sound's last two draws on streams of their own** (audio.js `AU_SRC_R`, `AU_THUMP_R`; test/sound.json). Where a
bed's loop starts in its buffer and where a one-shot's noise starts came from `Math.random`, after the boot's draws, so any change to what the boot
loads moved every shot and bed in test/sound.json (v11.280's stage did). Each is a seeded stream now; a change to the world moves no shot, buffer
or bed (the stage moved, the bench's seed changed: 41 of 41 the same to the bit). test/sound.json re-recorded, within 0.3 LU. **Ask:** nothing.

**v11.281 (4 Dec 2026): the sea's own curve, the terraces cut from it** (TETHYS.md step 4; region.js `rgSeaSet`, `rgBench`; world.js
`islandH`; test/region.js, test/places.js). The sea is an ice volume on Earth's orbital rhythms with each world's own phases (Earth's defaults,
the person's word): ~100 kyr cycles since 1 Ma, lowstands −110 to −150, today 7 kyr into an interglacial; before 2.9 Ma still the sawtooth.
Each high island's terraces are cut from its own history (benches where its shoreline stood longest, ramps with soft risers, sharper to windward),
not stamped. Seed 32's only terraced island, m109, has its band mostly under its barrier's lagoon, so little shows; m171 came out 15 m lower and
two test places on its lee were re-found. Unseen: m109 at tp(103628,-16695), m171's lee. Open in TETHYS.md: the moon, deep time, raised benches.

**v11.280 (4 Dec 2026): nothing pinned** (TETHYS.md steps 1–3; world.js, region.js, player.js, save.js; test/places.js, new). The one-offs
are gone (the vent and its chimney, the seeps, the cone, the collapse, the dikes, ours' rifts, rim, lee shadow and tidal cylinder; the six vent
species built, never placed); ours and the giant are un-pinned, so `ISLANDS` is the model's 14 members and the origin is +213 m on m168; a new
game starts in random shallows, and the stage (menu, bestiary, lab, respawn, tests) is the shallows nearest the origin, found at load, (2473,
1698). Every test that stood on ours stands at a found place (test/places.js). Findings in the CHANGELOG: the start's shallows are young rock with
no sand or shelter near, the tidal front is a ~16 m depth contour round every island until the flow's pass, combat's ridge checks are marginal to
the ground. **Ask:** a few new games' starts; the title screen's shot; TETHYS.md's Open (the curve, m122).

## Open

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
- **The person's open lists**, each in its doc: TETHYS.md's Open (first); analysis_loading.md §4 (the loading page's look, one wait or two, a cache in the browser);
  analysis_fog.md (its questions); BIOLUM.md §7; WATER.md Part 5 (light across the line, an audit, nothing built); DEEP.md §11 (the
  constructors' place); analysis_archipelago.md §8.4; DIRECTION.md's Open list; LINEAGE.md §11 and §7c.4; SEAFLOOR.md §6; PIXEL.md (ready to build).
