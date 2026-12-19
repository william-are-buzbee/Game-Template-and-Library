# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.357 (19 Dec 2026): the in-cloud fog made exact, tried and dropped; the motion test measures the right things** (CLOUDS.md §16;
test/motion.js `grain`, `hold`). The exact fog (the register's way out, approved that morning) turned the view inside a cloud into a grey wall: it
knows only the eye's density, and the land showing through where the cloud thins is the march's. The person chose A: measure the faults where
they are. Two of v11.356's cloud numbers were the test: low's dots (the screen grouped by the dither's phases reads low's 0.35 scale; 0.63 with
the clouds off) and the smear (a second of cloud drift). Measured in the clouds' own target and at a held moment, the history leaves the same
small residue on both tiers, its lag 2 of 255, and low's march size cannot be told from the whole buffer's inside a cloud. Ask the person for
an F9 the moment the blur in a cloud shows (the pose and path since v11.355), to fly it. Still open from v11.356: the disc at 1 km on high, the
sea at 2 km.

**v11.356 (19 Dec 2026): the bugs that come back** (`REGRESSIONS.md`; test/motion.js, test/motion.json). The person: the same fixes keep
coming back, on one tier or the other. The register lists each class — the ring of detail round you, the clouds' flicker and blur, low against
high, colour steps at hand-overs — the versions behind it and the rule broken. test/motion.js flies them on both tiers (in CI): what stays fixed
to the eye while flying over land at 300 m–2 km, flicker, the dither's dots and the smear inside the deck, flicker at the horizon still and
turning. First flight: a disc of other ground ~0.9 km out fixed round you at 1,000 m on high (not on low), a pale sea fixed to the eye at the coast from 2 km on both, the low tier's dither imprint 6× high's inside the deck. Next: the fog inside the deck made exact (the person's yes, 19 Dec), then the disc.

**v11.355 (19 Dec 2026): reports and photos you can stand in again** (main.js `at`; rec.js `recPose`, `recAt`, the path; test/report.js
`--path`). The person: the same bugs keep coming back, and a report should carry *"angle you are facing and also angle of camera"*. The
readout's position is now `at(x,y,z,yaw,pitch,clock[,body])`, and the console's `at()` takes exactly that — the place, the camera's angles, the
clock — holding the body there. F9 says the pose at the report, the worst places as `at()` with their angles, and keeps the last 10 s of the path
(10 points a second); F8 the pose it was taken at. Benches take `AT=x,y,z,yaw,pitch,h`. One of four the person said yes to on 19 Dec 2026: a
register of the bugs that come back, motion tests on both tiers, this, and exact fog inside the cloud deck. Ask: a photo with the readout, or an F9.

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

## Open

- **The clouds' budget** (v11.352, CLOUDS.md §15): ask the person to try, in the preview, `cloudPx(0.45)` and `cloudPx(0.2)` against
  `cloudPx(0.8)`, F8 at each and a look while flying — then a fixed budget, one by the GPU's clock, or as it is.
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
