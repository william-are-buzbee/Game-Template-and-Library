# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.354 (18 Dec 2026): each far crown its own tree** (horizon.js `fieldPick`, `hzLat`'s F; LAND.md "The field"). The person: the most
distant trees should read as the same plants as the near. Each field crown is now picked by the regions' own rule (chunks.js `woodPick`) from
what its lattice point keeps: its form, its species' tint, its jitter, its form's shade — the regions' mosaic, the mean within 1% of theirs.
+6 MB of lattices, the field's tiles ×1.46 to make, nothing a frame. Stacked on #358. Ask: from the headwall and from the air, do the far woods
read as the same trees; is the mosaic too busy at 5–8 km.

**v11.353 (18 Dec 2026): the field's crowns as wide and as lit as the regions'** (scene.js `WOOD_FIELD.rs`, `lift`; horizon.js `FIELD_MAT`,
`fieldGeo`; LAND.md "The field"). The person's line where the painted field takes over from the region crowns (1.85–2.1 km high). Not the colour
(within 3%): the field's crowns were sized by their height, so short dense wood was left bare (56% cover against 80%), and lit as steep blobs.
Now 12 m whatever the height, the ring's normal lifted 0.2: the step 9.8% at worst → 3.6% (headwall and highland, 70° and 33° suns). The high
tier only; the low keeps v11.352's (nothing tried bettered both places there). Numbered after #357's v11.352. Ask: the headwall, turning, at noon
and evening — is the line gone; does the far wood read too bright now.

**v11.352 (18 Dec 2026): the clouds' cost** (CLOUDS.md §15; main.js `cloudPx`). Report #354: the clouds 6.9 ms of a 15 ms frame where
they fill the view. The march is most of it and costs what it marches: no part of a sample is free to cut without changing the picture. Ask the
person: in the preview, `cloudPx(0.45)` and `cloudPx(0.2)` against `cloudPx(0.8)`, F8 at each and a look while flying — then a fixed budget, one
by the GPU's clock, or as it is. Next: the tree colour step at the mid→far crown swap.

**v11.351 (18 Dec 2026): the clouds' resolve** (atmosphere.js `CLDP`'s resolve, `cldUp`, `CLD_OVER.zs`; CLOUDS.md §14). The person's dots
mid-jump and dashed line across the far clouds, at night in the deck. The history was taken by a distance the dithered march writes, so moving it
printed the dither (×4.25 → ×1.17 mid-jump); and the far sea against the sky beside it was matched by depth as a leaf against the sky (now past
30 km all depths are the sky's there). Stacked on #355. Ask: the same two places — jump, turn, and fly through a cloud: dots, dashes, blur. Next:
the clouds' cost.

**v11.350 (18 Dec 2026): the hand-overs by distance** (scene.js `HZ_FADE`, `crownMaterial`; horizon.js `HZ_CROWN_MAT`; far.js `crownPack`;
LAND.md decided 23). The person's video from the m168 headwall: a line across the far trees that moved as they turned. The ground's fade and the
crowns' hand-over to the horizon pass were by view depth and swept across the land with the camera; now by distance, a ring fixed on the land.
The line the person meant turned out to be the swap to the crowns (by its colour), next after the clouds. Ask: the headwall, turning — does
anything still slide across the land.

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
