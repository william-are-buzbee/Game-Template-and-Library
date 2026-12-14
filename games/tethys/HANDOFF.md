# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.329 (14 Dec 2026): solid clouds from beside them and passing through** (atmosphere.js `VOL_GLSL`, `VOL_DECK.k`, `VOL_DECK.n`). From the deck's
height or over it, a ray's march steps were its length over the budget all along (600 m level), so a near cloud was hit or missed by the jitter and
read half transparent — the horizon through it. The steps now start at 30 m and grow to that size (100 m at 1 km), on top of the old budget. Costs
+2.5–4.7% of a software frame at the deck's height, nothing under it. Next: stage 4. Unseen: v11.329 Unseen 1–3.

**v11.328.1 (14 Dec 2026): the benches' page asks for no pointer lock** (test/benchpage.js). Main's red depth_page after #317: headless
Chrome grants the pointer lock `choose()` asks for, and then leaks ~1 GB every 10 s of wall clock when the machine is short of cores; the test's
first shot ran CI's machine down to the 1 GB floor. The page's `requestPointerLock` does nothing now; no bench moves the mouse. Not the game.

**v11.328 (14 Dec 2026): the clouds' edges against thin things — the clouds' rewrite, stage 3** (atmosphere.js `cldUp`, `CLDT.dz`, `wdZ`; CLOUDS.md
§11). The dome lays the march through the overlay's depth-weighted upsample (`cldUp`, with the sky's depth), so no rim of clear sky round leaves; the
march's history is clamped only by neighbours at its own depth, so none while moving either; `wdZ` reads the world's far plane a step past the split
as 1600 m, not 20 (the dotted line along a cloud's lower edge on the giant's flank). Next: stage 4, flight (close detail, wisps, the far layer, the
history by the eye's move). Unseen: v11.328 Unseen 1–3.

**v11.327 (14 Dec 2026): the clouds marched to the world's depth — the clouds' rewrite, stage 2** (atmosphere.js `cloudOver`, `CLD_OVR`, `cldMarch`,
`WD_GLSL`; horizon.js `renderFrame`; scene.js `wdDepth`, `WD.split`; CLOUDS.md §11). Above the water on WebGL2 the horizon pass and the world share
one depth, the march stops at it, and the cloud is laid over what was drawn; the dome takes the sky. The disc, the shell, the ground texture and the
cloud fog's deck and caps are WebGL1's and the underwater frame's only. Inside the deck the fog's density at the eye rides the march's first 500 m (as
thick as before). `#nodepth` gives the old clouds for comparing. Unseen: v11.327 Unseen 1–4.

**v11.326 (13 Dec 2026): the world drawn into its own target, its depth kept — the clouds' rewrite, stage 1** (scene.js `WD`, `wdBegin`, `wdEnd`,
`wdRefr`; CLOUDS.md §11). On WebGL2 the frame's passes draw into a 4-sample framebuffer of their own, resolved into `WD.color` and `WD.depth` and
blitted to the canvas; `#nodepth` draws to the canvas as before, for comparing the cost. Nothing seen changes (test/depth_page.js: the same picture
pixel for pixel). Next: stage 2, the cloud march stopped at `WD.depth` (the disc, the shell and the ground texture then WebGL1's only). Unseen:
v11.326 Unseen 1–2.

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
