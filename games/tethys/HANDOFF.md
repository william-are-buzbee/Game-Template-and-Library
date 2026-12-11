# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.310 (11 Dec 2026): the performance pass, 1 — packing the tall pools in motion** (chunks.js `POOL_BUSY`, `poolBusy`, `poolPackBytes`,
`poolPack`'s runs; test/pool.js). Report #297's worst place, a cloud forest 758 m up (tp(−15576, 1967)), read 14.6M triangles a frame where 7.6M
are on screen once the pools are packed: the instances a turn hides stay in the draw until a pool stands still 0.4 s, and in flight none does.
Now a pool in motion is packed when its hidden instances' vertices pass 300k and the pack is under 1 MB (the trees' pools; the herbs' are 2.5–2.9 MB
and are not). Flying over the place: the plants' triangles 11.8M → 9.1M a frame, the trees within 10% of what is in sight, for 0.07 ms of CPU and
~185 KB sent a frame. Still places: the same pixels and counts. **Ask**: CHANGELOG v11.310 Unseen 1–2 (an F9 report flying there; the trees'
middle distance). **Next** (the person's order, 11 Dec 2026, "no rush"): the founder picker as live 3D animals; the shore foam; the map's natural
colours; clouds from above; the rain's design; the far trees for flight as a series (Not done 1 is its first step).

**v11.309 (10 Dec 2026): the player as a species of the world, and the scuttle playable from the strand** (PLANET "No player species";
creatures_defs.js `FOUNDER_OF`; player.js `bodyKind`, `startSpot(C)`; save.js `OLD_CLADES`). The person: *"let the player begin as a land animal …
right now I flop around on land"*, and *"let those old saves go"*. The soft-arm, finback and coilshell (SPECS, DEFS, ROSTER, `CLADE_PRESETS`) are
struck; new game offers the arrow, the needle and the scuttle (and what has been seen) at the sizes they are; the scuttle starts on dry strand
5.5–14 m up and walks (2.3 m/s). Grip and the crusher's prey read the kind of body (`C.kind`). Old preset saves are deleted on the list's read.
Found on the way: `derive` drew on the world's seeded stream (each measured body shifted the world's random future); it has its own now.
Tests that were pinned on the presets' bodies keep them as a fixture, `test/presets308.json`. **Ask**: CHANGELOG v11.309 Unseen 1–4 (play the
scuttle; the list's order; its size; the arrow's eyes in the creator). **Next**: the performance pass with far trees and rocks (needs F9 reports),
then the forest walker once WALKERS Open is answered.

**v11.308 (10 Dec 2026): the shadows' flicker — the face normal from the camera, not the world** (scene.js `vFogRel`, `LIGHT_GLSL`,
`LIGHT_CLD_POST`; test/horizon.js). The run of fixes' first. The light block's face normal was the screen derivatives of the world position, which
32-bit floats hold to 4 mm at 46 km: noise near the eye far from the origin, so the shadow's standoff flipped into the surface and the ground shadowed
itself in a speckle that changed every frame (the person plays with the world's shadows and the ground casting: report #286). Now from the point
relative to the camera. At #286's place, a probe of frame-to-frame flicker ×0.15 (0.934 → 0.139); near the stage, where it barely showed, the same.
Cost: none measurable (one varying more; no draw, uniform or program more). **Ask**: the flicker on the land far from the stage; if any is left,
whether it steps as clouds pass (the world map's redraw on the light's turn, the next suspect). **Known, not changed**: the `texels` mode's world grid
(`PIX_GRID_V` 'world') is a world position too, the same arithmetic (off by default). **Next**: the player as a species of the world (the run of
fixes, 3); the walkers' doc is v11.307.

**v11.307 (10 Dec 2026): the walkers — when each clade came ashore, and what walks on the islands** (`WALKERS.md`, new; design only).
The person's ask: a timeline first, then how long evolution has had, then what it means; walkers before flyers; the sea says who comes ashore.
Earth's deep clock by default (TETHYS lists no dates): clades ~550 Myr, tidal flats ~500, hingeshells ashore ~430, ringmouths ~350–300; the
islands' 30 Myr allow radiations and a marine line ashore (Jamaica's crabs, 4 Myr), not a new body plan. Six candidates in outline; the forest
walker first — a land hingeshell from the scuttle's line, spawning in the sea at the springs, eating fallen seeds and eggs. **Ask**: WALKERS
Open 1–7 (the timeline, which walkers, slowbloods on land, the scuttle's size at ~1.4 m, the fleshy seed, playing a walker, names). **Next**: the
player as a species of the world (the run of fixes, 3).

**v11.305 (10 Dec 2026): the strand — black sand, the ground cover off the tide, and the drift line's trial, `strand()`** (LAND.md "The
strand", Open 11; chunks.js `SHORE_SAND`; flora.js `STRAND_FOOT`; grove.js `strand()`, `gvTidewoodB`, `gvWrack`, `gvCreeperB`, `gvSucMatB`,
`gvSprayB`, `gvCoastB`, `gvStiltB`). The strand read as turf to the water: its sand was olivine green everywhere (PLANET's, Earth's exception) under
the band's olive film. Now the sand is what the shore is made of, by the surface's age: a young coast's basalt black, an old one's reef pale — every
strand near the stage is young, so black. The tussock, the scrub and the cushion stand from 5.5 m, over spring high water (from 1.2, 2 and 4).
`strand()` in the console plants on the shore nearest the player each candidate in its band by height over the sea: the tidewood re-read on
stilt roots with seedlings hanging, the wrack, the creeper, the succulent mat, the wind-sheared spray shrub, the leaning crown, the tree on stilts.
**Ask**: which forms go into the world (Open 11); the black sand at the stage. **Next** (the person, 10 Dec 2026, of v11.304 in play: *"outstanding"*; *"some of the distant trees need work and possibly the moss on the trees in some places"*): before the strand's picks, a run of fixes so the game plays better, in a chat of its own — (1) the shadows' flicker, an old one; (2) a performance pass (F9 reports from the worst places first); (3) the player a species of the world, grown, with no player clades: the arrow for the ringmouths, the needle for the slowbloods, no juvenile start (PLANET.md, the roster's head; DIRECTION.md decided 6 struck; the same day); (4) distant trees seen far off, and (5) distant rocks, without the pop on land, at little cost (one project with 2: the far tree forms one merged draw, the rocks faded in); (6) the first walker and flyer (LANDLIFE: the crosser, a tern-sized flying ringmouth nesting on the strand; the scuttle ashore), a design doc first. Order proposed: 1, 3, then 2 with 4 and 5, then 6.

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
- **The person's open lists**, each in its doc: TETHYS.md's Open (first); LAND.md's Open (the lines' names, the platewood's and the tidewood's rebuilds, the flyers' bodies, fruit colours); analysis_loading.md §4 (the loading page's look, one wait or two, a cache in the browser);
  analysis_fog.md (its questions); BIOLUM.md §7; WATER.md Part 5 (light across the line, an audit, nothing built); DEEP.md §11 (the
  constructors' place); analysis_archipelago.md §8.4; DIRECTION.md's Open list; LINEAGE.md §11 and §7c.4; SEAFLOOR.md §6; PIXEL.md (ready to build).
