# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.253 (29 Nov 2026): a part's configs, the stage at noon** (creator.js `crtConfigs`, `crtCfgApply`, `crtCfgHtml`; lab.js the click, `labClock`;
shell.html `#crt-cfg`; test/creator.js; CREATOR.md Eleventh round). The person: *"create the dropdown menu for each part when you click on it."* A
click on a part opens its configs as pictures beside the column: the shapes the clade's species wear (sizes aside — they are the wheel's), then the
styles none wears; a picture takes the part over, scaled to this body, its place kept, undoable. The stage is lit at noon whatever the world's hour.
At conception the grid offers the parent's clade only. **Ask:** the configs at 48 px; configs the player makes; whether the plumb → finback trouble
was the conception's grid.

**v11.252 (29 Nov 2026): the creator's hand, its breath and its stage** (lab.js `labFar`, `LAB_STAGE`; creatures_spec.js compile's split;
test/creator.js; CREATOR.md Tenth round; CHANGELOG). The person, after playing v11.251: a part dragged off the body now goes only when pulled well
clear (gone from sight out there); in the lab the parts' meshes hang from the body's, so a mantle's pulse or a coil's breath no longer swells over
them; the creator's stage is open water 12 m down. **Ask:** how the plumb → finback switch that lost the parts was made (not reproduced); the stage;
whether fins and tails should ride the breath too.

**v11.251 (28 Nov 2026): clarity — every piece on its body** (creatures_spec.js `seatParts`, `SEAT`; test/seat.js, test/gaps.js; CREATOR.md
Ninth round; DESIGN; CHANGELOG). The person: *"drag the parts and have 100% stick to where it should be"*. After a body's parts are built, every
piece off it is pulled onto the nearest thing held (the skin or a held piece) and one sunk whole is pushed out (not a mouth); decided on a kind's
first build and taped. The roster's 70 loose clusters → 6 under 3%; the darter, hoop and glim have eyes; anything dropped or dragged in the creator
stays on the skin. Cost: a kind's first build ×1.46 (once a session). **Next:** the creator's style and stage (the person's images); configs per
part. **Ask:** the roster in the zoo; the arrow's arms (a rig, not seated).

**v11.250 (28 Nov 2026): one kit a clade, one tile a part** (creator.js `CRT_STD`, `crtKinds`, `CRT_ON_CORE`, `crtAdd`; test/creator.js; new
test/gaps.js; CREATOR.md Eighth round; DESIGN; CHANGELOG). The person: *"Every animal of the same clade should have an identical set of tools, parts"*
and *"one part gets one spot on the left side list"*. The creator's column is the clade's: every kind its cores take, one tile each, dropping the
clade's standard style, drawn on the clade's blank — the finback, the ridge and the eel show the very same column (the eel's fins and tail turn its
own on). Configs per part are later. `node test/gaps.js` lists the parts that float off their bodies for the clarity pass (36 of 228 by 1% or more;
the veil's skirt, the crusher's tail, the flicker's eye stalks worst). **Next:** clarity — parts anchored to the skin. **v11.250.1:** the person's answers — every part,
species and coat free in the creator (`LAB_GATE` off); the standard styles stand until a play-test; configs per part later, a click on a placed part.

**v11.249 (27 Nov 2026): the ear's instruments — the audio overhaul's first step** (src/audio.js `auGraph`; src/bench.js `bnGraph`, `bnBed`, `bnMix`;
test/sound.js, test/sound.json; test/spectro.js LUFS; listen.html; pages.yml; AUDIO.md "The overhaul", "The ear's instruments"). Every sound rendered
headless and offline — one-shots, beds, the whole mix at eight places — measured (LUFS) and held in CI (`npm run smoke`); on every preview
`listen.html` plays each sound that differs from main's blind, and copies the verdicts as a comment. Nothing heard changed. The person's answers:
headphones, creature voices in scope, music theirs, a blind pass per audio PR, the network opened later. First finding: the mix is quiet (−30 to
−41 LUFS) and below 2 kHz everywhere. **Next:** phase 2, the engine (AUDIO.md). **Ask:** the mixes on the preview's listen.html; CI's 7–10 minutes.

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
