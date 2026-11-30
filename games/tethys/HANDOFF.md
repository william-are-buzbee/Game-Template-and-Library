# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.263 (30 Nov 2026): a fin you place** (creatures_spec.js `PARTS.fin`, `finFrame`; lab.js `labFinSel`; creator.js; test/fins.js, test/creator.js;
CREATOR.md Nineteenth round). The person, on v11.262: *"it felt right"*. A `fin` for every swimming clade: dropped on the skin (one on the midline, a
pair off it), aimed, twisted, its span, chord, tip and sweep by handles and strip, still or beating — and what it does is its plate's: drag, steadying
by its place, lift. **Next:** v11.264, the two axes and lift in play. **Ask:** how placing a fin feels; whether the bars should show left–right and up–down.

**v11.262 (30 Nov 2026): fins as plates** (creatures_spec.js `finPlate`, `finForces`, derive, `DERIVE_K` finCf … modeTurn; test/fins.js; CREATOR.md
Eighteenth round). The person: fins placed anywhere should *"actually affect the physics of movement without being arbitrary"*; answered: convert all,
split the turn, lift, all three clades. Every fin is a plate; drag, steadiness on each axis (against the body's Munk moment) and lift come from its size,
place and facing; the hand numbers are gone. Speeds within ±10%; seven turns moved more (basker ×0.56, soft-arm ×0.83, veil ×0.86, plumb ×1.10, flicker
×1.21, grazer ×1.31, eel ×1.32). **Next:** the placeable fin (v11.263), the two axes and lift in play (v11.264). **Ask:** how the seven feel.

**v11.261 (30 Nov 2026): the ringmouths' arms as pieces** (creatures_spec.js `PARTS.arms` `each`, `armsPlan`; parts.js `armRing`, `ringCurl`;
lab.js `labArm*`; creator.js `CRT.arm`, `crtArmAdd`; test/creator.js; CREATOR.md Seventeenth round). Each arm of a ring is an entry (angle, length,
width, spread, segments, widths, bend, a mirrored pair), picked by a click and shaped by the appendage's handles; one arm pair dropped from the arms tab.
The ring stays one ring (pose, grab, hold, autotomy as before); the ten planned rings carry their plans written out, the same to the bit. **Ask:**
whether pieces of the ring (not appendages) is right for the ringmouths; the beak as pieces.

**v11.260 (30 Nov 2026): the petals as mirrored pairs** (creatures_spec.js the twelve petal mouths and the blank; lab.js the strip's split;
test/creator.js; CREATOR.md Sixteenth round). The person: *"separate appendages is the right call, but still inverted on each side"*. Every petal
ring is now mirrored pairs, the ring turned until it is its own mirror (1.35°, −6.15°, 16.35°); the split makes a mirror-true ring into pairs.
**Next:** the ringmouths' arm rings and beaks as pieces (the person's yes). **Ask:** whether the darter's and needle's four petals read right as an ×.

**v11.259 (30 Nov 2026): every creature one map, every spawn row one** (creatures_ai.js `Cr`; creatures_defs.js `spawnRow`; test/live.js part 3a).
The census's `creatures` 11 shapes were not keys: spawn's literal of 172 keys is past V8's 128 for a shared literal map, so the first ten spawns (before
spawn's feedback vector) kept a map each, read by every frame's loop. A class's constructor now makes a creature (one map from the first, all fields in the
object), and the rows are remade as one literal. Census: creatures 1, spawn rows 1; the simulation the same to the bit. **Open:** `flora entries` 47;
`their st` 2 (a `0` that later holds decimals: fine under four). **Ask:** nothing.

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
- **The person's open lists**, each in its doc: analysis_loading.md §4 (the loading page's look, one wait or two, a cache in the browser);
  analysis_fog.md (its questions); BIOLUM.md §7; WATER.md Part 5 (light across the line, an audit, nothing built); DEEP.md §11 (the
  constructors' place); analysis_archipelago.md §8.4; DIRECTION.md's Open list; LINEAGE.md §11 and §7c.4; SEAFLOOR.md §6; PIXEL.md (ready to build).
