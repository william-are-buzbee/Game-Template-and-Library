# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.299 (9 Dec 2026): the understory — the fan brake, the whorl herb, the split ribbon; the trees unstained** (LAND.md "The understory
(v11.299)", Open 8; flora.js `fanBrakeB`, `FAN`, `whorlB`, `WHORL`, `splitRibbonB`, `RIBBON`, `LANDC` whorl and splitribbon; world.js `WOOD_WIND`, `_wd.wind`;
grow.js `LZ.wd`; chunks.js `floraChem`, the `comb` yaw, `TC_L[6]`; far.js the trees' copies; scene.js `HERB_CUT`, `MATGH`; test/age.js 8). The three
fronds the person kept in the grove, each where its shape wins: the fan brake in the brake's places (the brake and `frond` gone), the whorl herb on the
floor of every wet wood (46% of the land), the split ribbon where the wind loads the ground (a new key of the land's state, `wd`: the windward face times
a ridge or the spray belt's back; 3% of the land, mostly 18–40 m up the windward coasts), combed downwind. The trees and the ground cover no longer take
the sea's stain (grow.js `tintBy`): its lime band, open above −22 m, had washed 64% of the wood toward cream — the person's "pinkish" trees. The herbs
are drawn to 90 m. Cost: at the wet forest (`tp(-500,0)`) a frame's triangles ×1.18 (2.65M → 3.14M), the whorl herb's, most of it past the cut in
its pool's 72 m tiles; at the seven bench places within 1% (the wood's ×0.96: the fan brake is lighter than the brake), a draw more where a herb is in sight; 2.8 MB more
buffers at the load. **Ask:** the wet forest's floor (`tp(-500,0,2)`): enough herb, too much, the right green; the
fan brake on a young flow (`tp(-21028,-3330,2)`); the ribbon on the spray belt (`tp(-54428,4369,2)`) — it is ankle-high and subtle; the trees' colour
at the colonnade (`tp(-826,610,2)`).

**v11.298 (8 Dec 2026): the wood's three forms, each where its shape wins** (LAND.md "The forms' places", "Built (v11.298)"; flora.js `pagodaB`,
`candelabraB`, `colonnadeB`, `CAND_K`, `COL_K`; grow.js the jointed kit, `J_BAND`; world.js `woodForm`, `WOOD_FORM`, `woodSite`, `WOOD_SITE`; chunks.js
`woodPick`, `woodPlace`, `tileFar`; far.js `farWoodGeo`, `WOOD_FAR`; scene.js `CAND_LOD`, `COL_LOD`, `HIDE_ALL`; test/woodform.js). The platewood is
gone: its tries stand the pagoda where it is wet and the candelabra where it is dry, on ridges and over the inversion (each in three kinds by the
place), and the colonnades stand on sites of their own — warm, wet, wooded, old and level ground, 520 in the world, up to 172 m across. Every far copy
is its own form. The near tree now draws only to its 220 m cut (to v11.297 to 450 m, cut in the shader). Cost: in a wood the frame's triangles ×1.44 (1.66M → 2.40M) and draws ×1.20; elsewhere within 3%; 3.9 MB more texture at the load; the world, the
simulation and a cell's build the same. The person, after the preview (LAND.md 11): the colonnades "look awesome", the browner soil
under the widest the best colours — and too few leaves on them, so **v11.298.1** (flora.js `COL_LAT`): a lateral each side of every node to half the gap
to the next limb, shoots along it, 3.1 m plates, a dome of shoots over the trunk — from overhead 62–74% of the crown in leaf (15–19% before); cost: a frame under a colonnade ×1.00–1.01, the seven places the same, 3.4 MB more texture at the load.
The report (#286, v11.298): 120 Hz mostly held; the densest woods 7.5M triangles and 11.7 ms of GPU (60 Hz), no colonnade near them — the wood's next pass.
Open from it: the trees' tint against the ferns (LAND Open 8, mended in v11.299), the far trees' see-through discs (Open 9, for the rendering pass). **Ask:** the colonnade
now (`tp(-826,610,2)`, the widest `tp(103367,-7679,2)`) — enough leaf, and its edge over the pagodas; the dry woodland's candelabras (`tp(1000,250,2)`);
the wet forest (`tp(-500,0,2)`) and its edge with the dry; the cloud forest's short pagodas (`tp(-5250,500,2)`).

**v11.297 (8 Dec 2026): the grove — the jointed trees and fronds to walk among; H, a person for scale** (LAND.md "Decided (8 Dec 2026)" 9, Open
6–7; src/grove.js `grove`, `GV_CAND`, `gvCand`, the builders `gvPagodaB`, `gvCandelabraB`, `gvColonnadeB`, `gvFanB`, `gvWhorlB`, `gvRibbonB`, `humanB`,
`humanToggle`; scene.js `SHS_EXTRA`; input.js H; test/grove.js). After the mockups the person chose the jointed ancestry, kept all three forms and all
three fronds to try, and asked for a trial in the game: `grove()` in the console plants round you on land a stand of pagodas (a roof, a 40 m emergent),
the candelabras as a grid of nine (the trunk's girth by the limbs' spread), colonnades over open ground with candelabras between, and a plot of each
frond, and answers with a `tp()` to each; `grove()` again clears it. H puts a 1.75 m person beside you (in play, the lab and the creator). Nothing in the
world changes; the wood's rebuild (v11.298) follows what is chosen in the grove. Cost: none until called; planted, ~0.5 M triangles in 13 draws and half
a second to build. **Ask:** which candelabra; the stand from above and inside; the colonnades' roots; which frond replaces the brake, and where; H's
figure.

**v11.296 (8 Dec 2026): the ground cover over the whole island, by zone** (LAND.md "Decided (8 Dec 2026)" and "The ground cover"; chunks.js
`TC_L`, `ch.lz`, `TURF_C`, `placeFloraType`; grow.js `landEnv`, `landW`, `zoneTint`, `lcJit`; flora.js `LANDC`, `brakeB`, `frond`, `cushionB`, the
tussock's and the scrub's `land`; scene.js `MATGT`; test/age.js 7). The person's plant order: the ground cover, then the tree (v11.298 after v11.297's grove, "sooner rather than
later", a believable crown with room for big variants), then the understory; colour by the flyers' eyes in Earth's range; performance not first but
measured. terrainColor keeps the land's state a vertex (development, rain, cover, cloud band, over the inversion, bog) and a land plant is placed by
envelopes over it. The tussock and the scrub over the whole island (to v11.295 under 60 m, a holdover), the brake (new: fern rosettes and thickets on
the wet's open ground) and the cushion (new: moss domes on wet young flows, the cloud forest's floor, bogs, over the inversion); each coloured by its
zone, the jointed line no longer neon; the turf's paint darker in the cloud band and grey over the inversion. The small ones drawn to 160 m.
Cost: what a frame draws where the cover is new — triangles ×2.59 at a young wet flow, ×2.25 in the dry lee, ×1.24 in the wood (the software
proxy ×1.27 at the flow: the brake and the cushion) — and a wood cell ×1.17 (+1.6 ms); the load, the world, the creatures and the other places within
noise. To buy back: the brake's pinnae, the cushion's tries, the 160 m cut, a light copy on the high tier. **Ask:** the brake rosettes on a young wet flow (`tp(-13031,5652,3)`, look east); the dry lee's tussock
(`tp(38191,-20329,3)`); the cloud forest's moss (`tp(-8776,-18815,3)`); the grey moss over the inversion (`tp(-22605,-22007,3)`); the 160 m edge.

**v11.295 (8 Dec 2026): young lava up close — bare, sharp, standing** (LAND.md "Up close"; world.js `flowAge`, `AGE.ew`/`fr`/`lft`/`rl`, islandH's
relief; region.js `rgBound`; chunks.js `terrainColor`, `placeFloraType`, `ch.dv`; flora.js `turf`; far.js `woodImpGen`; test/age.js 3 and 6). The person,
of v11.294 from the ground: "a brown color palette swap". Now a young flow is bare (no tussock or scrub before the turf's development), its margins
and toes a ramp of 3 m (were 130 m and more), lobed at four scales, and it stands on what it buried by its thickness (2–7 m, falling to none at
8 kyr), 'a'ā a rubble with levees and pāhoehoe low billows; the last flows 3.5–8.5 m tongues; a front black, not a cliff's grey. The near wood
reads its fields at the tree and the far copy stands on the near's grid. Cost: `sample()` ×1.12–1.25 on the land-heavy window, a wood cell ×1.10, the far wood's copies ×1.28–1.32; the load and the other cells within noise. **Ask:** a front from the ground (`tp(-24874,-28555,15)`, look
east-northeast); rubble underfoot; the windward's last flows' height; fresh lava's bareness; the high view as before.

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
