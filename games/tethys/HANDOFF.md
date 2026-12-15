# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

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
person: "looks like snow"). Next: the in-cloud fog varying along the line of sight. Unseen: v11.333 Unseen 1–4.

**v11.332 (15 Dec 2026): wisps — the clouds' tops combed by the wind** (clouds.js `CLD_WISP`, `wsk`; CLOUDS.md). Toward a cloud's top, near the
eye, the close detail's tile is read stretched along the wind and leaning downwind, so the tops' edges comb out into strands; the sides stay lumpy.
+2–7% of a software frame at the deck's height. The person chose both kinds of wisps, these first; the particles (#325)
were dropped. Unseen: v11.332 Unseen 1–4.

**v11.331 (14 Dec 2026): the clouds' close detail — stage 4** (clouds.js `CLD_DET`, `cldDetData`; atmosphere.js `vDetW`, `CLDUP_GLSL`;
CLOUDS.md). Within 1200 m of the eye the march adds a billowed 3D noise (a 32³ tile made at load, ~20 ms) to the field before its edge, so a near
cloud's side breaks into lumps with shaded undersides instead of a smooth wall; centred, so a cloud is the same size near as far. WebGL2 only.
Mipmapped, read at the march's step (the near steps showed the jitter's grid). +9–15% of a software frame at the deck's height, nothing
elsewhere. `cldUp` unrolled: Windows' X3595 and X4000 warnings gone. Next in stage 4:
wisps, the far layer. Unseen: v11.331 Unseen 1–4.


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
