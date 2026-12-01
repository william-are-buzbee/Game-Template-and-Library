# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.269 (1 Dec 2026): rock from the geology** (flora.js `BOULDER_R`, `rockSilt`, `blocksGeo`, `pillowGeo`, `strataGeo`, `hexColumnGeo`;
chunks.js `placeCliffs`, `colBand`, `colonnade`, `dikeStack`, `settleOn` `lie`; scene.js `ROCK_FOOT`; physics.js `HEXP`; DESIGN "The rock").
The person: the rocks looked like "wafers or frisbees". The old angular block, about half buried, lying on the slope, silted on top, its foot
in the floor's colour; round only in the surf; the fan's sheets thick jointed blocks; pillow lava on the rift arms under the sea; cliffs of
strata set into the face, a rare band of columns where a flow ponded thick, a dike's columns lying across it (the person's choices, 1 Dec,
after a first look at worn rock and columns on every face). **Ask:** the bands (rare enough?), the dikes' ends, the burial, the pillows.

**v11.268 (1 Dec 2026): colour as tabs** (creatures_spec.js `coatFromColour`, `coatTab`; creator.js `crtCoats`; test/creator.js; CREATOR.md
Twenty-second round). The person found the painter confusing; now the coats' card has tabs — its kind's coats, each pigment its clade carries, and
nonsense — each twelve whole-creature palettes: one click colours the whole animal (body, countershaded belly, darker marks, softer fins). The painter
is struck. **Next, the person's:** countershading by degree, texture. **Ask:** whether twelve a tab is enough.

**v11.267.1 (1 Dec 2026): one arm lit, with its twin** (lab.js `labArmOverlay`, `labArmLight`; CREATOR.md Twenty-first round). The person: the hold on an arm is
right, but hovering lit the whole mouth. Now the arm under the hand lights alone (its own triangles drawn over in the lit colour), and a bundle's arms
the same, each with its mirror twin (the person: yes). Bundles stay as the shift-click (the person: nothing more on them).

**v11.267 (1 Dec 2026): the painter** (struck in v11.268 for tabs) (creatures_spec.js `COAT_PIGMENTS`, `coatPigments`, `pigmentRgb`, `coatSlots`; creator.js `crtPaint`; test/creator.js;
CREATOR.md Twenty-first round). Beside the coats: each colour slot painted by a pigment its clade can make or eat — melanin, carotenoid, ommochrome
(ringmouths), its blood, structure, pale; a ringmouth's shell by the water's minerals — on a pad of the pigment's ramp and richness; or, free, any
colour (cosmetic, unmarked). **Ask:** whether the pigments give enough room, and whether the free switch should say more than its rainbow.

**v11.266 (1 Dec 2026): the stat sheet** (creator.js `crtStatRows`, `crtBars`; shell.html `#crt-stats`; test/creator.js; CREATOR.md Twenty-first round).
The creator's bars as a card in the upper right, each labelled — speed, the two turns, acceleration, mass, length — its number on hover; none under the
name. **Next:** v11.267, colour by pigment and a free switch. **Ask:** whether the card says enough, or too much.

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
