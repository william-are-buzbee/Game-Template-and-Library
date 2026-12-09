# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.302 (9 Dec 2026): the land's lineage — how it breeds and travels, and what crossed** (`LANDLIFE.md`, new, above LAND.md; LAND decided 13;
TETHYS.md the lineages and the rule). Design only, nothing in the game changed. Earth's ladder sorted by how many times each step evolved: spores,
cones, wind pollen, floating and clinging seeds certain or likely; the seed very likely; animal-carried pollen and fleshy seed coats likely where
their animal is; the flower and dust seeds once, so none. The person: no flowers; the islands' seed carrier a sea-feeding flyer that nests on land,
seeds stuck to it ("for now"). So the islands are spore plants (wind), drift seeds (sea) and clinging seeds from the flyer's colonies; the dust-seed
tree and the berries struck, the clinging shrubs added, the fixers and rosettes re-derived. Nothing built changes: every land form in the world is a
spore plant or a drift seed. The person's second round (LANDLIFE decided 5–9): the crosser a flying ringmouth, small (a tern's size, 0.8 m across,
0.2–0.3 kg: copper blood soars, it doesn't flap far); small flyers reach the islands on the wind; visited cones coloured for them; inland walkers
will come; colonies places only if believable. LANDLIFE "How the ringmouths flew": tide flats → a lung → the trees → glides → flapping → back to
sea → soaring the trades; floating ruled out, hovering only on the wind. Third round (decided 10, 11): colonies are generated places (where their
causes hold now; their soil where they held), and an animal takes what it would and can reach, the player's eggs and young included. **Ask**
(LANDLIFE Open): only the fleshy seed for an inland walker, later, and the names.

**v11.301 (9 Dec 2026): the wet forest's strata, a trial — `strata()` in the console** (LAND.md "The wet forest's strata — the trial (v11.301)",
Open 10; src/grove.js `gvTreeFanB`, `gvRosetteB`, `gvFixerB`, `gvClimbJB`, `gvClimbRB`, `gvCoat`, `gvNest`, `gvTreeOf`, `gvSegOf`, `STRATA`). Build order 3,
by decided 8's order (the lineage, mockups, then built): every candidate for the strata under the wet forest's roof planted among the real pagodas,
nothing in the world changed. A trunked fan (the fan brake's blade raised on a root-mantle stem; one stem, forked once or twice), a rosette tree (a pole
when young, branched after flowering), a pale emergent of the fixers (buttresses, edge-on sickles; a parasol crown and a billowed one, 1.45–1.6 of the
roof), and on the real pagodas — each rebuilt from its variant's seed — the coat (mats on the rain side, beards, nests) and two climbers (the jointed
root-climber, the rosette climber). At `tp(-500,0)`: 713k triangles, a frame's ×1.28 (2.54M → 3.24M) while it stands, 14 draws more; nothing until
called. **Ask, in this order** (Open 10): the emergent's crown, parasol or billowed or both; which climbers; one stem or forked; the rosette tree as one
plant's life; the coat's thickness and colour; the nests. Then they go into the world by their physics. **The person, after playing it (9 Dec,
LAND decided 12): "very adaptive", but a defined lineage first** — how the land's plants breed and travel, beside the animals that carry them, with a
long view; no new land form until it is written and discussed. That document is the next work, not more forms.

**v11.300 (9 Dec 2026): the wood's rendering pass — the near plants culled at their own reach, the far trees' tiers as lenses** (LAND.md Open 9;
chunks.js `POOL_TILE` `kf`, `fine`, a pool's `tk`, `ch.tvf`; scene.js `MOSS_CUT`, `MATGM`; far.js `farLens`, `WOOD_LENS`; test/pool.js). Report #286's
densest wood (`tp(46393,-14051)`, 10 m over a cloud forest) measured by what is drawn: 7.35M triangles, much of it plants sent past their cut — a pool
culled in whole 72 m tiles. A pool cut within 250 m (the ground cover, the herbs, the seagrass, the near trees) now culls in 36 m tiles, and the cushion
is drawn to 50 m. Each far tree's tiers are shallow double cones, so a far stand from a low eye is its canopy's mass, not trunks with the sky between
edge-on discs (the person's "flat parts that you can see through"). The swap stays at 220 m (160 m tried: 10–15% fewer triangles, the copies' band
visibly nearer from 50 m up — the person's call). Cost: the worst frame's triangles ×0.79 (7.35M → 5.78M), the wet forest's ×0.95 (3.14M → 2.99M), the
bench places within 1% (the wood ×0.97); the culling 0.05 → 0.09 ms a frame there; the far copies 2–2.4× their triangles. **Ask:** a far stand from
50 m (`tp(-500,0,50)`); 220 m or 160 m; the cloud forest's floor (`tp(-8776,-18815,2)`); F9 after a minute at `tp(46393,-14051,10)` against #286's 11.7 ms.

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
Open from it: the trees' tint against the ferns (LAND Open 8, mended in v11.299), the far trees' see-through discs (Open 9, mended in v11.300). **Ask:** the colonnade
now (`tp(-826,610,2)`, the widest `tp(103367,-7679,2)`) — enough leaf, and its edge over the pagodas; the dry woodland's candelabras (`tp(1000,250,2)`);
the wet forest (`tp(-500,0,2)`) and its edge with the dry; the cloud forest's short pagodas (`tp(-5250,500,2)`).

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
