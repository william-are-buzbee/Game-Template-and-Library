# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.321 (12 Dec 2026): the clouds — no zoom, the deck downwind, no square, no line inside** (clouds.js `CLD.stretch`, `SHWR.drop`, `cldBaseAt`,
`cldDensT`; atmosphere.js `K.windS`, `FOG_CLD`, `CLD_LID`, `VOL_LID`, `uLid`). The zoom through storms and the clouds shrinking were one term: the
field's stretch along the wind followed the streets' weight, which moved with the weather and the camera's rain, and it scaled the field's absolute
coordinate (tens of km with the drift in it), so every cloud slid along the wind (229 m/s a minute after boot, km/s later) and shrank 15%: the stretch is
fixed. The sky's drift and base no longer follow the shaft at the camera (the drift the weather's wind eased over a minute; the base lowered in a
bowl under the cell itself); the deck drifts with the wind, not against it; the lid is a 240 km disc bent with the planet, not a 96 km square; inside
the deck the lid takes the dome's tone, so no line at the level. Unseen: v11.321 Unseen 1–5.

**v11.319 (12 Dec 2026): the clouds from above — no hole under you, the deck to its own horizon** (horizon.js `hzIn`, `HZ_REACH`, `hzSeaBuild`;
atmosphere.js `cloudVol`, `VOL_DECK`, `uLid`, `CLD_LID`). From 2000 m a flat circle under the eye was the horizon sea's hole, which the main pass's
sea fills only to its far plane: the hole now stays inside what the main pass reaches and closes from 1520 m up. From a summit the line along the
horizon was the flat deck's far edge, the haze stopping at 0.85, and the lid's cloud without the night eye: the deck is curved with the planet to
its own horizon, fades fully into the dome's colour there, the lid has the eye's gain, and each ray's cloud is laid once (the dome leaves the lid's
square to it). Unseen: v11.319 Unseen 1–3 (no circle from high up; no line from the summit, day and night; anything at the base again).

**v11.318 (11 Dec 2026): the rain on every ray, and its footprint** (clouds.js `rainAir`, `rainShaft`, `RAIN_FOOT`; scene.js `fogAir`; CLOUDS.md §10, options 2 and 3). A shower's curtain was the dome's alone, on rising rays. Now every fogged fragment's air segment takes the ray's chord through each shaft, cut at the fragment and the deck's base, toward the curtain's shade, and a fragment under a shaft is darkened (the ground wet, the sea roughened). From 300 m a shower 2.5 km off reads as a darker wall over a darker sea. **Ask**: CHANGELOG v11.318 Unseen 1. **Next**: option 1, the tower (what reads from over the deck); lightning later.

**v11.317 (11 Dec 2026): the clouds — sharp without the dither, the deck to the horizon, the march across the whole deck** (atmosphere.js `cloudVol`, `CLDP`, `CLDT`, `VOL_DECK`, `CLD_LID`). v11.314's 4×4 box blurred the clouds 10–16 screen pixels on the work tower (its buffer at half). Now the dither turns each frame and a resolve pass keeps a reprojected, clamped history: sharp at the target's size. Near the deck the march's steps ran out short of its far side (the clouds shrank as you neared it) and rays near level were faded and fell past the lid's edge (a band at the horizon): over the deck's base the steps span the deck, the fade is by distance, the reach and the lid 48 km. **Ask**: CHANGELOG v11.317 Unseen 1–3 (the work tower sharp; falling through, no shrink or pop; turning, no smear).

**v11.316 (11 Dec 2026): the shore's foam — white, lines that travel in** (atmosphere.js `FOAM_COV`, `FOAM_SUN`, `shoreFoam`, `SHORE`; scene.js
`waveBrk`, `BRK_CREST`). The foam was translucent and lit by the sky alone (the teal showed through: cyan), and the bores' phase was one over a
whole shallow flat (a grey sheet pulsing). Now foam is opaque where it is and sunlit; a bore is a front at a falling depth, 1.2 m wide whatever the
slope; the water's edge a line; the surf's breaking excess counts on the crests, held to 1 and fading past 1.5–4× breaking (the preview's white squares over the flats from the air,
fixed in the same version). The surface's draw unchanged (test/fill.js). **Ask**: CHANGELOG v11.316 Unseen 1–3 (white enough, moving as surf; too
little anywhere; no white blocks through a tide). Open: the shallows' green (the water's colour) — the person's call.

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
