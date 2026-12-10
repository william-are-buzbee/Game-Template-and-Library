# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.305 (10 Dec 2026): the strand — black sand, the ground cover off the tide, and the drift line's trial, `strand()`** (LAND.md "The
strand", Open 11; chunks.js `SHORE_SAND`; flora.js `STRAND_FOOT`; grove.js `strand()`, `gvTidewoodB`, `gvWrack`, `gvCreeperB`, `gvSucMatB`,
`gvSprayB`, `gvCoastB`, `gvStiltB`). The strand read as turf to the water: its sand was olivine green everywhere (PLANET's, Earth's exception) under
the band's olive film. Now the sand is what the shore is made of, by the surface's age: a young coast's basalt black, an old one's reef pale — every
strand near the stage is young, so black. The tussock, the scrub and the cushion stand from 5.5 m, over spring high water (from 1.2, 2 and 4).
`strand()` in the console plants on the shore nearest the player each candidate in its band by height over the sea: the tidewood re-read on
stilt roots with seedlings hanging, the wrack, the creeper, the succulent mat, the wind-sheared spray shrub, the leaning crown, the tree on stilts.
**Ask**: which forms go into the world (Open 11); the black sand at the stage. **Next** (the person, 10 Dec 2026, of v11.304 in play: *"outstanding"*; *"some of the distant trees need work and possibly the moss on the trees in some places"*): before the strand's picks, a run of fixes so the game plays better, in a chat of its own — (1) the shadows' flicker, an old one; (2) a performance pass (F9 reports from the worst places first); (3) the player a species of the world, grown, with no player clades: the arrow for the ringmouths, the needle for the slowbloods, no juvenile start (PLANET.md, the roster's head; DIRECTION.md decided 6 struck; the same day); (4) distant trees seen far off, and (5) distant rocks, without the pop on land, at little cost (one project with 2: the far tree forms one merged draw, the rocks faded in); (6) the first walker and flyer (LANDLIFE: the crosser, a tern-sized flying ringmouth nesting on the strand; the scuttle ashore), a design doc first. Order proposed: 1, 3, then 2 with 4 and 5, then 6.

**v11.304 (10 Dec 2026): the strata in the world — the trunked fan, the riders, the pale emergent** (LAND.md "The strata in the world (v11.304)",
decided 14, 15; flora.js `fanTreeB`, `coatB`, `climbJB`, `climbRB`, `fixerB`, `RIDE`, `FIX_K`, `pagodaHost`; chunks.js `woodRiders`; world.js
`WOOD_FORM.fix`; far.js `WOOD_FAR[3]`; test/strata.js). Decided 14's picks at game weight (180–2,500 triangles a plant), each by its physics: the trunked
fan under the wet roof (the ground cover's envelopes); on the pagodas, by each tree's hash and the land's state, the coat (a moss skin on the bark — the
trunk's own faces moved out 1.5 cm, the cloud band's 5 cm, torn at the edges; a ring at the foot, patches up the bole, the limbs' upper faces, beards,
nests), the root-climber on the wettest, shadiest trunks and the rosette climber where it is lighter; the pale emergent as the wood's fourth form, in the
emergent's place on young ground out of the cloud band, its crown by exposure (parasol where wind or dryness opens it, billowed in shelter, a quarter
young). Riders are built on the pagoda variant's own trunk and drawn on its matrix. 189 pale emergents over the world; at the wet forest 5,274 of 6,114
pagodas coated, 1,334 climbers, 3,189 trunked fans. Cost: at the wet forest from the eye a frame's draws ×1.22 (65 → 79) and triangles ×1.13 (2.99M →
3.37M) — most of the draws the emergents' far copies, a draw a far region (to buy back if it lags); the wood place's draws ×1.12 (gpu.json updated);
the world, the cells and the bodies the same. **Ask**: the coat as a skin (enough moss?); the emergents over the roof from a hill; the trunked
fans' number; the root-climber reads only close. **Next**: the strand (decided 15, ahead of the dry lee): the drift line, the tidewood re-read.

**v11.303 (10 Dec 2026): the strata chosen — the trial to the lineage, and the person's picks** (src/grove.js `gvCone`; LAND decided 14, Open 10
closed). `strata()`'s seed plants rebuilt as LANDLIFE has them: the rosette tree a pollen plant (a tan-yellow cone in a rosette's heart) or a seed
plant (an olive-brown cone there, dull sticky seeds on stalks under the rosette), the spent cone at each fork; the rosette climber's cobs and the
emergent's pods cones. The person's picks: the emergent's crowns; both climbers, each by its physics (the root-climber, a spore plant, on the wettest
trunks; the rosette climber, a seed plant, higher in the light); the trunked fan one stem; the rosette tree held out of the world (its line's ground
is the cliffs); the coat thick; the nests; the colonnade their favourite to stand under. The trial now 830k triangles at the wet forest (713k; the
thick coat most of it). **Ask**: the cones' colours
in the preview; the emergent's crown, both by place or one.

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
