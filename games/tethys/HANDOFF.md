# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.258 (30 Nov 2026): every creature one map, every spawn row one** (creatures_ai.js `Cr`; creatures_defs.js `spawnRow`; test/live.js part 3a).
The census's `creatures` 11 shapes were not keys: spawn's literal of 172 keys is past V8's 128 for a shared literal map, so the first ten spawns (before
spawn's feedback vector) kept a map each, read by every frame's loop. A class's constructor now makes a creature (one map from the first, all fields in the
object), and the rows are remade as one literal. Census: creatures 1, spawn rows 1; the simulation the same to the bit. **Open:** `flora entries` 47;
`their st` 2 (a `0` that later holds decimals: fine under four). **Ask:** nothing.

**v11.256 (30 Nov 2026): an appendage of its own shape, put on the skin under the hand** (creatures_spec.js `PARTS.limb`, `limbShape`,
`limbBloom`, the mouth's `hole`; lab.js `labSkinHit`, `LAB_LH`; creator.js `crtLimbStrip`; test/creator.js; CREATOR.md Fourteenth round). The
person: placing felt *"strangely on an orb"*, and each appendage needs *"its own characteristics"* — answered: handles on the part, rotation for
appendages now and every part next, mirror and ring. The root goes on the mesh under the hand and slides over it; each appendage aims (yaw, pitch),
twists, curves, has a width per segment and a count, and copies as a pair or a ring. Handles: segment balls (wheel width, drag curve), the tip
(drag aim and length); an icon strip. Every petal mouth in the roster rebuilds from a `hole` and a ring of petals to a micrometre. **Next:**
rotation for every part. **Ask:** the handles' feel; which species to move onto appendages first.

**v11.255 (29 Nov 2026): one appendage at a time, and a body that holds still** (creatures_spec.js `PARTS.limb`, `limbRoot`,
`BREATH_RIDE`; lab.js `updateLab`; creator.js; test/creator.js; CREATOR.md Thirteenth round). The person: *"make each appendage a thing you can
assemble into mouth parts"*, answered: a mirror pair, all three clades, the roster kept, still while editing. A new part, the appendage: one chain
dropped on the skin with its mirror, its job its style's (feed opens on the bite and closes; arm swims and holds; feel sways), one rig a body in
play. The creator holds the body at rest unless it swims or acts. In play the arms' roots ride the breath (low-passed, so the jet does not fold
them). **Ask:** whether appendages read well round a mouth; their sizes at drop; moving the roster's mouths onto them, one species at a time.

**v11.254 (29 Nov 2026): the parts in tabs, and every part moves** (creator.js `crtPanel`, `crtUsable`, `crtSelect`, `crtDrop`; lab.js
`labPlaceKeys`; the cone's `y`; shell.html; test/creator.js; CREATOR.md Twelfth round). The person, with Spore's editor: *"tabs for the types of parts,
then the variants below"*, and the shell *"feels stuck when trying to drag it anywhere."* The column is a panel: a tab a kind, every variant of the open
kind under it, dragged on to add (put by its own attach point), clicked to reshape the part picked; a click on a part picks it and opens its tab
(v11.253's list beside the column is gone into it); Delete removes the part picked. The drag moved only `z` and `y`, and a shell's place is `cz`/`cy`
or `z0` — now a part moves by its style's own place numbers, and the cone has a height. **Ask:** the panel's size; a shell on the soft-arm; whether a
narrow window wants the camera moved off the panel.

**v11.253 (29 Nov 2026): a part's configs, the stage at noon** (creator.js `crtConfigs`, `crtCfgApply`; lab.js `labClock`; test/creator.js;
CREATOR.md Eleventh round). The person: *"create the dropdown menu for each part when you click on it."* A part's configs: the shapes the clade's
species wear (sizes aside — they are the wheel's), then the styles none wears; one takes the part over, scaled to this body, its place kept, undoable
(v11.254 put them in the panel). The stage is lit at noon whatever the world's hour. At conception the grid offers the parent's clade only.
**Ask:** configs the player makes; whether the plumb → finback trouble was the conception's grid.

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
