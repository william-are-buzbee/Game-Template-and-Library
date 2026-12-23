# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.382 (23 Dec 2026): the rain** (clouds.js `RAINC`; atmosphere.js `RAIND`; CLOUDS.md §25). It was one upright cylinder: a disc from above, a grey box from beside. Now five leaning cores a shower that come and go, soft sheets of the cloud's own grey; the drops are the vertex shader's, more and deeper. `cloud('rain')` or creative's `rain`. Ask: is it now too faint from afar; is it enough when you are in it?

**v11.381 (23 Dec 2026): one long frame a game, gone** (ecology.js `ecoSettleGen`, `ECO_PACE`). The ledger's opening census ended in one frame of 150-230 ms; it is settled a few pieces a frame now, to the same numbers.

**v11.380 (23 Dec 2026): draw the way in `v`, and go** (above.js `abvGo`, `abvFrom`; far.js `wmShiftGen`; horizon.js `HZ_FILL`; DESIGN.md "The world from above"). The person: the view is to be the real map, and *"I'm here, then I'm picked up and move over here"*, as on `n`. The eye drops to the animal, then it is `n`'s trip. The card of animals is gone. The sea map's 40-180 ms freezes are gone too. New games start as they did (the person). Ask: does it feel like `n`, and is `n` still wanted?

**v11.379 (23 Dec 2026): the world from above** (src/above.js; horizon.js `WW`, `hzSeaHi`, `hzPlanes`; atmosphere.js `VOL_HIGH`; DESIGN.md "The world from above"). BACKLOG C. `v`: the eye rises to 42 km over the live world, wheel 2.3–210 km, drag, `u` the clouds aside, `v` back. In creative mode a click goes
there, or into an animal that lives there. Ask: does it run smoothly at the top?

**v11.378 (23 Dec 2026): the flyer's body and its motion** (creatures_builders.js `webWings`, parts.js `flyArms`, scene.js `MATWEB`, player.js `camArm`; FLIGHT.md "How it moves"). Wings that draw in from the tip and close round the body, light through the web, a stance on its wrists, arms that tuck and come down to land,
the camera in as the wings close. The flight is as it was. Ask: does the beat look right in motion; is the camera comfortable at take-off; is it too blue?

**v11.377 (23 Dec 2026): the title screen turns through five views** (creative.js `HOME_OWN`, `homeNext`): under the stalks, over a mountain at evening, a misty cloud forest, an island from 500 m, the open sea at sunset, and where you last left. Kept views take their place. Decided by the person the same day (*"It should indeed rotate"*). Ask: which of the five is weakest?

## Open

- **From v11.376:** is the `n` trip the right length; is unhurt right as creative's default?
- **From v11.375, still to ask:** is the band over the clouds gone in motion; is the sea from the air right, or too busy? The sun's glare has a dull grey middle near the eye (BACKLOG A5).
- **From v11.374, still to ask:** is the sunset too orange or not enough; is the shade under a cloud right on land; a new game opens in a milky sea of ~10 days: wanted?
- **From v11.373, still to ask:** does the far land's hand-over at ~1.5 km read as a step; is its grain too much or too little?
- **From v11.371, still to ask:** the flyer's name; whether lift is where the clouds say. Is the stall fair, is space enough (v11.372)? Next for it (FLIGHT.md decided 3): feeding, colonies, other flyers, the islands' flightless ones.
- **Decided 22 Dec 2026, to build:** an overhaul of whirlpools, storms and waves, a waterspout throwing things with it (the rain is v11.382).
- **From #390** (v11.369, the 4060; the first report pasted from the clipboard, which works): the GPU 9.3 ms at the median, 15.8 at the 95th; ~19 ms over forest at `tp(-7948,-19138)` from 1,270 m (flora 5.3, the horizon 4.5); 200–258 ms freezes as cells generate, which a fast flyer will meet more often.
- **From v11.364, still to ask:** F8 and F9 at `tp(207541,31250,-48)`: the clouds' march under water, now only where the window shows the sky.
- **From v11.363, still to ask:** F8 at #371's pose, then an F9: the stipe's fix (a depth pre-pass, cheaper pixels, or fewer vertices) waits on the flora's split.
- **From v11.361, still to probe on the 4060:** the peak and the tower (F8 there).
- **From v11.360, still to ask:** the coast's flicker from the air, and the "something is loading in when I rotate" not reproduced: an F9 at that moment (`at(99562,762.8,-14635,0.61,-0.37,2.54,2.58)`, slabs of flat sand at the upper left).
- **From v11.359, still to ask:** a quick look round 100 m up at the person's place, at night and by day: no print of the body's tail on the clouds in a fast turn (CHANGELOG v11.359).
- **From v11.356, still open:** the sea at 2 km (test/motion.js; CHANGELOG v11.356). The disc at 1 km on high is gone: 3.74 when held, 1.38 at v11.366 already (measured at v11.367; which version did it is not known).
- **The clouds' budget** (v11.352, CLOUDS.md §15; since v11.361 §18: most of what the probes called the clouds was the dome's hidden march — measure again first): ask the person to try, in the preview, `cloudPx(0.45)` and `cloudPx(0.2)` against
  `cloudPx(0.8)`, F8 at each and a look while flying — then a fixed budget, one by the GPU's clock, or as it is.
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
