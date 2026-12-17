# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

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

**v11.341 (16 Dec 2026): the clouds marched at a fixed number of pixels** (scene.js `Q.cloudPx`; atmosphere.js `cldMarch`). The person's
report #338 at their largest window (3240×1822, their worst case on purpose): in the cloud's base the sky and the clouds 16 of 25 ms, the march
growing with every pixel. It now marches Q.cloudRes of the buffer to 0.8M pixels at most (0.35M on low): their usual window and 1600×900 unchanged,
at their largest the clouds' passes ×0.59 (the proxy). Ask: a report at the largest window in the cloud's base, tp(-29920,-25509).

**v11.340 (15 Dec 2026): every saved tier judged again** (scene.js `TIER_FORM`). The person's screenshots were on the low tier, and they
did not know why: the machine's verdict (v11.199) had timed their GPU on high while the buffer ignored their browser's zoom (to v11.337), over the
20 ms that puts a machine low, and on low it read 7 ms, never under the 6 that raises it. Low also has no antialiasing, the likely cause of the flicker
they saw at the trees' edges and the specks of far crowns (not compared on high there). A verdict now counts only in the new form, so the next start is high and judged again. Seen: the
preview started at the default, high (the person, 16 Dec 2026; report #338: the GPU's median 11.8 ms, under the 20).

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
