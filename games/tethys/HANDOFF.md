# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.337 (15 Dec 2026): one shower cell an episode, and none taken away** (clouds.js `updateCells`, `cellBirth`, `CELL_DRY`). The person's
big cloud that vanished: the episode was found by walking back from a moving clock, so every 20 real seconds of rain made a new cell and the
oldest of two was dropped in one frame (a year: 4982 cells for 865 episodes, 1047 dropped at over half strength). Now an episode is rain after a
dry quarter hour, born once; a third waits while the oldest fades. A year: 785 cells for 853 episodes, none taken away. Ask: does a shower's
tower now grow, pass and fade without blinking out?

**v11.336 (15 Dec 2026): sheets in the fog inside a cloud — stage 4** (clouds.js `CLD_SHEET`, `cldSheet`; atmosphere.js `cloudVol`; CLOUDS.md).
Inside the deck the near fog was the eye's one density to 500 m; now each near sample takes the cloud's own density there, varied by a wind-carried
flattened noise (sheets) and shaded by the sheet's slope toward the light, with 12 m steps near the eye. Flying through a cloud, lighter and
darker drifts pass; the world shows where the cloud thins. WebGL2 only; out of cloud nothing changes. In cloud, no cost measurable in software (the run's noise ±7%).
Unseen: v11.336 Unseen 1–4.

**v11.335 (15 Dec 2026): the far trees** (far.js `WOOD_FAR`, `farStar`, `farLimb`; scene.js `WOOD_MID`, `midMat`, `AFAR`; grow.js `JMID`; chunks.js
`poolMid`; LAND.md decided 16, "The far trees"). The person chose all three of the look's options: each far copy its own tree's shape (the candelabra a
cup of leaders and rosettes, the pale emergent a forked trunk under a dome), every tier opened into lobes, and on the high tier a middle copy from 220 to
450 m — the tree itself built with less. Triangles inside the wood ×1.30, the software GPU's time ×0.98. Unseen: v11.335 Unseen 1–4.

**v11.334 (15 Dec 2026): the clouds on the world map** (worldmap.js `WMAP_CLD`, `wmapCloudRow`, `wmapCloudGen`). The `n` map draws the deck's
cover where it is now: the field's density at the base (clouds.js `cldDensity`, the showers' bumps and the giant's cap in it), white at 0.8 of it,
remade every second or two under 2 ms a frame and slid by the wind's drift in between, so it moves. `u` turns it off. Each point over its own ground:
none over ground above the deck (the giant's summit, the person's first look). The person chose it on the map and as cover (15 Dec 2026). Only while the map is open. Unseen: v11.334 Unseen 1–4.

**v11.333 (15 Dec 2026): the far layer — the deck to its horizon from over it** (atmosphere.js `VOL_AIR`, `vFarE`; CLOUDS.md). From 3–6 km up
the deck went to a flat haze band a third of the way to its horizon: the clouds' haze was 9 km of air at any height. From the deck or over it a cloud
is now hazed by the air on its ray (the world's model, and a thin air thinning with height: 6e-5, the person's choice over 2.5e-5, which left a
line at the horizon), and a far sample's edge is softened by its step (the
far march's streaks). Under the deck nothing changes. +2.3% of a software frame from 6 km, nothing elsewhere. The motes (#325) were dropped (the
person: "looks like snow"). Unseen: v11.333 Unseen 1–4.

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
