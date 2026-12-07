# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.288 (7 Dec 2026): one light for every distance** (GLOBE.md §11, the person's order 1–2–3; horizon.js `HZ_LIT`, `hzLight`; clouds.js
`cloudK`; scene.js `LIGHT_CLD_LIT`; test/horizon.js). The land past the far plane was lit by a copy of its own, tuned at noon, never clouded and
black under the moon. It now takes the world's key (the sun, or the moon at night) and fill each frame, and each point its own cloud; the clouds'
shadow on every direct light is one rule (`cloudK`: the point's beam over the player's), so from under a cloud the near land in a gap is in full
sun, and nothing over the deck (1,550 m) is shaded by it. The far land's light is ×1.67 its draw at the 80 m view in the software proxy, the frame ×1.10; under water nothing moved. **Ask:** a broken sky from a summit by day and by moonlight (is the far
plane's line gone?); the near land in a gap while you stand under a cloud; the frame rate where the far land fills the view. Next: 2 the sea's
seam, 3 the trees in the middle distance (GLOBE.md §11).

**v11.286 (6 Dec 2026): m122 back as the model makes it** (TETHYS.md, Decided 6 Dec 3; region.js `REGION_K.strike` gone; test/places.js
rescanned). The person: *"add the island back as how the generator would've added it."* v11.244's strike by hand is gone with its knob: seed 32's
m122 is a high island of 1,029 m, 46 km east-south-east of the stage, its barrier 12.4 km out, no collapse drawn. Its load sinks the plate within ~120 km
(m168 29 m lower, 2,834 m; the east's summits within it 2–48 m), the saddle it shares with m168 lifts the floor between them, and six seamounts moved to it
from the world's edges. The stage moved to (2006, 1654), and every test place with it (each line says what it was); four tests' places or
bounds moved with the ground, each saying why (CHANGELOG). The bench places followed (the open water 17 km off m122, the shore and canopy at the
flats; test/frames.js reads the forest from test/places.js, where it had the old one's numbers). The code costs nothing; each tree at
its own places the cells, `sample()` and the creatures' frame are the same, and the stage from the surface asks 539 draws against 180 (a
stalk shallows, half the frame under water, 137 creatures in sight against 77). **Ask:** m122 and m109 as a pair on the map (TETHYS.md Open 2); a new game's start at the moved stage.

**v11.285 (6 Dec 2026): the big rocks' light far copies** (TETHYS.md, Decided 6 Dec; flora.js `rockGeo` `lite`, `ROCK_LITE`; far.js
`farLod`, `BIG_LOD`; test/farlod.js, new; test/stub.js). The person on v11.284: the headwall and the slides' ground kept; *"Go with 1 first"*.
Each rock kit has a copy from its own builder a facet level coarser (the same lumps, faces and shades): heaps 3,600 → 900 triangles, sheets
1,680 → 420 (low 900 → 540, 420 → 252). A region draws each kit twice, the whole within 150 m of the camera and the copy past it, each instance
packed into one from the region's list when it comes into sight or the camera has moved 20 m. On the fan 2.99M → 2.02M triangles at −340 m and 2.18M → 1.49M at −145 m (the rocks' draws ×0.48 in the software proxy); the pictures differ by 1 of 255; every kept place ×0.97–1.00. The fans' rocks are as v11.284 left
them; their first density would now cost 4.18M at −340 m against the forest's 3.07M (the person's call). **Ask:** the fan at speed (does a
rock change as it passes 150 m?); the frame rate there; the fans' density.

**v11.284 (5 Dec 2026): more collapses, and fans that show** (TETHYS.md, Decided 5 Dec 2; region.js `RG_COLL`, `rgFan`, `rgFanG`,
`rgGrain`; world.js `sample()`; flora.js; test/region.js, test/benchpage.js). The person on v11.283: cool cliffs, the islands good from the
top; the fan's block at −834 m showed nothing; more slides if Earth allows. The rate doubled to Tenerife's (one per 260 kyr on m168, eleven
since 3.1 Ma; m109 fifteen), the threshold kept (2.5 km: a lower one adds to m168 first). A fan's blocky half and its blocks are fresh rubble on
the floor's grid, bare to 0.3 Myr and buried by 0.8, read by `sample()` as rubble and fresh rock: boulders, `crag2` and `slab2` at any depth,
thinned to a block every ~110 m and a boulder every ~16 m (at their chute density a place on the fan asked 12.66M triangles). The floor's hills
are buried under a fan, so it is a smooth apron; its top is held under −250 m where fans stack. m168 shows two scars, not three (the draw:
the added slides mostly fell where the growing shield has filled them). The open-water bench place moved 50 km east of m168 (two old fans
raised its floor into the far layer's reach). On the young fan up to 2.3× the triangles (2.99M at −340 m, the forest's level); the load, `sample()`, the creatures and every kept place's GPU counts within noise. **Seen** by the person (6 Dec): the headwall and both fan places
read, the whole kept (TETHYS.md Decided 6 Dec 1); what is left of the collapses is TETHYS.md Open 3.

**v11.283 (5 Dec 2026): the flank collapses, generated** (TETHYS.md, Decided 5 Dec; region.js `rgColl`, `rgFan`; world.js `islandH`,
`sample()`; test/region.js). Earth's rule, every draw by the member's own id: a shield fails while tall and growing, from when its cone stood
2.5 km over its base until 0.8 Myr after its shield, on a flank between two rift arms, likelier where no neighbour buttresses it. The scar is
the ground lowered only (headwall, walls, a floor to the toe), refilled by later lava and worn with the island, three at most kept; its floor
bare rubble below the deepest its shore has stood since, the land's above (soil, sand or reef within 0.15 Myr). Every collapse's fan, scar or
none, is stamped into the floor's 1 km grid at load, so `sample()` reads it where it read the floor. Seed 32: m168 seven since 4.2 Ma, three
scars (0.20 Ma's 1.1 km headwall a drowned bay); m109 two, worn; 2,850 km³ of fans. The abyssal's test place searches to 30 km; the tidewood
stand keeps its place (17 trees → 13). The load, `sample()` and the GPU's counts unchanged within noise. Asked and answered (TETHYS.md,
Decided 5 Dec 2); its places are gone with the re-rolled slides (v11.284).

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
