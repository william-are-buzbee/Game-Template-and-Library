# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.376 (23 Dec 2026): creative mode** (src/creative.js; DESIGN.md "Creative mode"). BACKLOG B. `g` in any game: fly, a free camera, go to a height or by the map (across the world in sight), the hour, the rare clouds, animals put here or been, unhurt and unseen, and views kept for the
home screen. It marks the save for good; in any other game the map goes nowhere. Ask: is the trip the right length; is unhurt right as the default; should the home screen have views of its own before any is kept?

**v11.375 (23 Dec 2026): the clouds keep their shape as you climb, and the sea does not tile** (atmosphere.js `cloudVol`; clouds.js `CLD_SHEET.turn`; world.js `SWELL_WARP`, `CHOP_WARP`, `WARP_SET`). BACKLOG A3 and A4. What is read of a cloud goes by its distance, not by the ray's step; the
swell's crests bend and go in groups instead of crossing in a net, in the physics as on the screen. Ask: is the band gone in motion; is the sea from the air right, or too busy? Open: the sun's glare has a dull grey middle near the eye (BACKLOG A5).

**v11.374 (23 Dec 2026): dusk, the milky sea, and the clouds' shadows** (scene.js `SKY_GLOW`, `TWI`; world.js `TWIL`, `KEY`, `MILKY`, `CLD_DIFF`; far.js `rainPulse`; DESIGN.md "Dusk"). STUDY-LIGHT.md built. Sunsets go gold, pale, blue, drawing down to a line; the pink band opposite is a tint; the
light falls all the way to the night with no cliff and no swing of the key light. A milky sea lasts days, about once a year (a new game opens in one), and does not blink. The shade under a cloud is a third of the light, not a sixth. Ask: is the sunset too orange or not enough; is the shade right on land?

**v11.373 (22 Dec 2026): the land from the air** (horizon.js `HZ_SHORE`, `HZ_BAND`, `HZ_GRAIN`; DESIGN.md "The horizon tier"). BACKLOG A1 and A2. The far land's shore is four times finer, so the atolls' islets are islets and not shards; the tide's bands and the
ground's grain are drawn on it by the pixel; it goes in tiles the view can cull. Its build takes twice as long, in the same slices. Ask: does the hand-over at ~1.5 km still read as a step (v11.358's question too); is the grain too much or too little?

**v11.372 (22 Dec 2026): up is up, and it can stall** (src/flight.js `FLY.stall`, `push`, `crash`, `flyHit`; FLIGHT.md). The person flew v11.371 (*"so much fun"*) and found it hard to go up and too careful going down. Looking up now climbs until the speed runs out, then it stalls; a dive
first buys the height; space climbs at once; a hard landing tumbles it. The flyer no longer sticks to the sea's floor. Ask: is the stall fair; is space enough? A crash only tumbles, no wound (decided).

## Open

- **From v11.371, still to ask:** the flyer's name; whether lift is where the clouds say. Next for it: the body and its motion (FLIGHT.md decided 3), then feeding, colonies, other flyers, the islands' flightless ones.
- **Decided 22 Dec 2026, to build:** an overhaul of whirlpools, storms and waves, a waterspout throwing things with it; an overhaul of the rain, which *"looks like a perfect circle in the map and stands out visually"*.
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
