# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.346 (17 Dec 2026): the near cells' crowns** (far.js `crownPack`; scene.js `crownHash`; LAND.md decided 21). The person's line that
moved with the camera from ~1 km over a wood: past the swap to the crowns (0.6–0.75 of FAR) the loaded cells' trees were drawn by neither the
pool's far copy (it ends there) nor the crowns (they skipped the loaded cells) — a bare patch under the camera. Now the crowns take them too, and
the pool's copy and the crown swap by one number, the tree's place in the world. test/woodfar.js 4. Ask: the same spot and turns — is the line
gone. The far shrub layer (C) is under way on its own branch.

**v11.345 (17 Dec 2026): the far crowns' light** (horizon.js `HZ_CROWN_FS`; scene.js `FAR_THIN`; LAND.md decided 20). The person's "bright
line between the lighter trees and the darker ones", seen from the air: the horizon pass lit the crowns past 0.955 of the far plane by the land's
full n·l, where the main pass gives them 0.65 of the sun (the far material's thin rule) — half as much light again on every lit top past the
hand-over, the field's too. Now one rule both sides. Stacked on #346. Ask: the same flight — is the line gone, and do the far crowns still read neon
(the colour pass waits behind the shrubs if so). Next: C, the far shrub layer.

**v11.344 (16 Dec 2026): the field — the wood to 8 km** (horizon.js `FIELD`, `hzLat`, `fieldTile`, `fieldStep`, `FIELD_MAT`; scene.js
`WOOD_FIELD`; LAND.md decided 19 and "The field"). The person's "distant tree ideas": past where the regions end (2.1 km; 1.5 low) the wood is
crowns made from the horizon's own land, thinned by (2.1 km / d)² with the survivors widened, each shrinking away rather than popping, to 8 km
(5 low), where the shell now rises; matched to the regions' crowns where they meet (cover, height, colour). One draw. Stacked on #345 (on #344).
Ask: a flight at the glide and over the person's plain from 848 m — the hand-over at 1.85–2.1 km, and whether the far crowns read as forest.

**v11.343 (16 Dec 2026): the crowns** (scene.js `WOOD_CROWN`, `crownMaterial`; far.js `crownShape`, `CROWN_GEO`, `crownPack`; horizon.js
`HZ_CROWN_MAT`; LAND.md decided 18 and "The crowns"). The person's "progressively lower poly" trees: past 0.6–0.75 of the far plane (each tree at
its own distance) every region tree is its crown, 8 triangles, one mesh a region a pass; the main pass draws them to 0.955 of the far plane, the
horizon pass past it, and the shell rises only where the built regions end (far plane + 250 → + 500 m), so the trees go on to 2.1 km (1.5 low).
Stacked on v11.342 (#344). Next, the person's "distant tree ideas": the forest's texture past 2.1 km.

**v11.342 (16 Dec 2026): the far wood's trees whole** (scene.js `WOOD_FILL`; far.js `farWoodGeo`; LAND.md decided 17 and "The far wood"). The
person's ring from 848 m was the wood: past 450 m the regions' trees were top tiers over a bright fill. Now the fill is shade on the ground and the
regions' copies stand whole to the rise (1.36 km); the risen shell at 0.84 of the canopy's light. A painted canopy on the shell was built and struck
(the person: "looks a little odd"); the tussock-and-herb speckle (plan A) is parked. Next, the person's: lower-poly tiers past 1.36 km, thinned and
scaled up. Also: boot.js's zoom check polls from Node (CI's browser test 8 was red on main too).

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
