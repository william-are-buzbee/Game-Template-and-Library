# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.282 (5 Dec 2026): the sound's own streams** (audio.js `auStream`, `AU_OFS`; test/sound.json). Where a bed's loop starts and where a
thump's noise starts drew from the page's `Math.random`, so a change to the world moved every one-shot and bed in test/sound.json; now each has a
stream of its own and audio.js draws nothing from `Math.random`. sound.json re-recorded once more (every loudness within 0.3 LU): a world change
should move only the mixes from here. A single stray draw at the boot's end is absorbed by the snow's refresh (the Kruskal count), so a test of
this wants two or more. **Ask:** the preview's `listen.html`, blind — the beds and shots should sound as main's.

**v11.281 (4 Dec 2026): the sea's own curve, the terraces cut from it** (TETHYS.md step 4; region.js `rgSeaSet`, `rgBench`; world.js
`islandH`; test/region.js, test/places.js). The sea is an ice volume on Earth's orbital rhythms with each world's own phases (Earth's defaults,
the person's word): ~100 kyr cycles since 1 Ma, lowstands −110 to −150, today 7 kyr into an interglacial; before 2.9 Ma still the sawtooth.
Each high island's terraces are cut from its own history (benches where its shoreline stood longest, ramps with soft risers, sharper to windward),
not stamped. Seed 32's only terraced island, m109, has its band mostly under its barrier's lagoon, so little shows; m171 came out 15 m lower and
two test places on its lee were re-found. Unseen: m109 at tp(103628,-16695), m171's lee. Open in TETHYS.md: the moon, deep time, raised benches.

**v11.280 (4 Dec 2026): nothing pinned** (TETHYS.md steps 1–3; world.js, region.js, player.js, save.js; test/places.js, new). The one-offs
are gone (the vent and its chimney, the seeps, the cone, the collapse, the dikes, ours' rifts, rim, lee shadow and tidal cylinder; the six vent
species built, never placed); ours and the giant are un-pinned, so `ISLANDS` is the model's 14 members and the origin is +213 m on m168; a new
game starts in random shallows, and the stage (menu, bestiary, lab, respawn, tests) is the shallows nearest the origin, found at load, (2473,
1698). Every test that stood on ours stands at a found place (test/places.js). Findings in the CHANGELOG: the start's shallows are young rock with
no sand or shelter near, the tidal front is a ~16 m depth contour round every island until the flow's pass, combat's ridge checks are marginal to
the ground. **Ask:** a few new games' starts; the title screen's shot; TETHYS.md's Open (the curve, m122).

**v11.279 (4 Dec 2026): what Tethys is** (TETHYS.md, new; docs only). The rule, the person's: Tethys has Earth's physics and differs from
Earth only in the givens TETHYS.md lists — anything not on the list is Earth's. Decided: un-pin ours and the giant (the least derived ground in
the world: the November passes skip them), nothing placed by hand (the vents, the seeps, the cone, the collapse and the dikes go until generators
bring them back everywhere), Tethys's own sea-level curve with the terraces cut from it, the east kept. Answered 4 Dec: the explorer's list as
drafted, the vent species may vanish meanwhile, the start any shallows at random, the plateau the near-ridge plume (not built). Collapses come
back as a generator (answered 4 Dec, v11.280). **Ask:** the curve.

**v11.278 (3 Dec 2026; made 2 Dec as a v11.269): the hover holds its station in a current** (creatures_ai.js `seek`'s `fight`, `restStep`; test/clock.js; BEHAVIOUR §2). A
resting hoverer fought the current at the same 0.1 of its speed it drifts at, so a needle in a 0.7 m/s current slid off its spot all its rest; now it
works up to its cruise against the current. test/clock.js's three checks that passed or failed by the bodies' builds now test the behaviour (`SEED=n`:
31–100 pass). **Ask:** whether a resting needle or arrow in a current holds its place.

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
- **The person's open lists**, each in its doc: TETHYS.md's Open (first); analysis_loading.md §4 (the loading page's look, one wait or two, a cache in the browser);
  analysis_fog.md (its questions); BIOLUM.md §7; WATER.md Part 5 (light across the line, an audit, nothing built); DEEP.md §11 (the
  constructors' place); analysis_archipelago.md §8.4; DIRECTION.md's Open list; LINEAGE.md §11 and §7c.4; SEAFLOOR.md §6; PIXEL.md (ready to build).
