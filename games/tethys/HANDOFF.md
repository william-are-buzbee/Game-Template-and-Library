# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.271 (2 Dec 2026): the scarp's wall** (far.js `wallsGen`, `wallFlow`; flora.js `blockGeo`; chunks.js `placeWallSolids`; physics.js `BOXP`;
ROCK.md "The wall"). The person's first kit: every steep face under water laid block by block in level strata, the flows cut by the face; the
ground cannot cut a block, the ledges stand aside where the wall is. **Ask:** cliff or terraces (`#dio=scarp`); the land's cliffs; the next kit.

**v11.270 (2 Dec 2026): the rock diorama** (src/diorama.js, `#dio`; ROCK.md). The person: reshaping rocks one at a time "in a vacuum" looks
odd "15 different ways"; the rock goes to generated kits placed by the geology (ROCK.md), judged first here. `#dio=scarp|fan|edge`: the game
at the place with an orbit camera, r the rock on and off. The game's rock is unchanged. **Ask:** the diorama's views, and the first kit.

**v11.269 (2 Dec 2026): the noise buffers' own stream** (audio.js `auRng`; test/sound.json, test/snow.js). The sound check broke on a change to the
world with no sound changed: the noise buffers drew from Math.random after the boot's draws. Each now has its own seeded stream.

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
