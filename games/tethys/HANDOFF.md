# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.314 (11 Dec 2026): clouds from above, and the rain's design** (atmosphere.js `cloudVol`, `CLD_LID`, `cloudLid`; horizon.js `renderFrame`; CLOUDS.md §10). Over the deck the clouds were missing: the march returned nothing for a falling ray. Now it marches falling rays from the deck's top (or the eye) to its base into the same low-resolution target, and a lid at the deck's top (its base with the eye inside), in the near pass and the horizon's, lays it over the world with the depth test. Over the deck in SwiftShader the cloud target is 3.7 → 252 ms of a 577 → 802 ms frame; under it nothing changes. The march's dither, upscaled, read as hatching from above: a 4×4 box pass at the target's size and a magic-square dither cancel it (the target 170 → 174 ms). CLOUDS.md §10 is the rain's design: what shows a shower today and from where, and five options. **Ask**: CHANGELOG v11.314 Unseen 1–2 (the clouds from above and inside on the preview; which rain options, in what order — recommended the curtain on every ray and the footprint, then the tower). **Next**: the rain the person picks; the far trees for flight.

**v11.311 (11 Dec 2026): the founder picker — the three founders alive on screen, to click** (pick.js, new; menu.js `menuFounders`,
`menuPage`; shell.html `#pkrow`, `#pkseen`; test/player.js). New game shows the arrow, the needle and the scuttle as the bestiary's live bodies in
a row on the floor near the stage, each with its name, niche, where it starts and its length; hover turns one toward you, a click starts as it; the
species seen up close are a row of names under them. The spot is chosen where the fewest plants stand between the camera and the row (`pickSpot`:
rings round the stage, twelve views each, the pooled plants counted on a 2 m grid), 49 ms a look while the cells stream. Nothing runs in play.
**Ask**: CHANGELOG v11.311 Unseen 1–3 (do the three read at a glance; an ugly spot, where; the seen row as names or small bodies). **Next**: the
shore foam, the map's colours, clouds from above, the rain's design (the person's order, 11 Dec 2026).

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
