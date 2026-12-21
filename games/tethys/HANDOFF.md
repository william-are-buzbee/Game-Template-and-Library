# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.364 (21 Dec 2026): the clouds under water, only where the window shows them** (atmosphere.js `skyRayY`, the march's `uUwY`; test/skyunder.js).
Under water the clouds were ~2.3 ms of the 4060's frame (#374, #375, 48 m down): the march over the whole screen. v11.240's deep test now runs ray by
ray: a ray whose nearest possible surface is too faint to show the dome (under half a level of 255, with the refraction's reach and the resolve's reads as
margin) returns before the loop. At #374's pose the proxy's march ×0.78, the picture the same pixel for pixel at seven poses. The rest is the window's own
rays; a cheaper march under water would change the picture (the person's call). Ask: F8 and F9 at `tp(207541,31250,-48)`.

**v11.363 (21 Dec 2026): F8 splits the flora** (probe.js `PROBE_FLORA`, `probeFloraTop`; test/probe.js; test/report.js). Under water at #366's pose the
flora is 4.5 of the 4060's 13.9 ms (#371). In the proxy (test/fill.js at that pose) the stipe is ~70% of it, 85% of that its pixels: it covers 43% of the
screen from below at 1.74 fragments a pixel, and its fragment shader is the light block (~42%: caustics' warp and taps, two shadow maps) and the fog
(~34%) — but the 4060's own probe puts the caustics at 0.17 ms and the shadows at 0.72, so the proxy's ratios are not the GPU's. F8 now measures it
there: the three pools drawing the most each skipped alone ('flora <species>'), and 'flora pixels' (the flora under a one-pixel scissor: its vertices
run, its pixels not). Ask the person: F8 at #371's pose, then an F9; the fix (a depth pre-pass for the stipe, cheaper pixels, or fewer vertices) waits on it.

**v11.362 (21 Dec 2026): F9's link always fits** (rec.js `recShrink`, `recBody`, `recMd`; test/rec.js). The person's F9 after several F8s was GitHub's
"bad request": the four probes a report keeps rode every level of the shrink whole, and at the last a long session's link was still over 7.4 kB and
was sent anyway. The probes thin with the level now (four, two, one; the newest kept), and past the last level the link is the summary alone, the data
on the clipboard to paste. v11.361 on the 4060 (#369–#371): under water at #366's pose the GPU's frame 13.9 ms against 37.8 (the dome 0.81 against
21.8); in the air the dome's draw 0.07 ms, the sky pass 0.4–0.7 over a session (1.1–2.2 in #339–#366). Still to probe: the peak and the tower.

**v11.361 (21 Dec 2026): the dome's hidden march** (atmosphere.js `CLD_SEP`, `cldUpTx`; CLOUDS.md §18; test/flatten.js). The person's probes put the
dome's one draw at 8 of 23 ms (the tower, #363) and 22 of 38 under water (the 4060, #366); the proxy at a twentieth. The dome held the march in an arm
it never takes, and Direct3D (Chrome on Windows, through ANGLE) runs both arms of an if that holds a gradient loop. Gone, with four smaller ones in the
march and its resolve; test/flatten.js finds them in every shader (five before, none after). The picture the same. Ask the person: F8 at #363's and #366's
poses on the preview (the at() lines are in the CHANGELOG), then an F9 — and only then §15's choices for what the clouds still cost.

**v11.360 (20 Dec 2026): the coast's flicker** (player.js `camNearSet`; CLAUDE.md "The main camera's near plane moves"). The person's
*"flickering along the coastline"* from 755 m: depth precision, the sea and the sand a step apart at a fixed 0.2 m near plane. The plane now
follows what is near (half the body's nearest depth, the clearance to animals and the ground), 1.35 m from the air over a small body; the shore's
flicker a third (high) and a fifth (low) of what it was. Their "something is loading in when I rotate" was not reproduced: ask for an F9 at that
moment (`at(99562,762.8,-14635,0.61,-0.37,2.54,2.58)` is where they saw it, slabs of flat sand at the upper left).

## Open

- **From v11.359, still to ask:** a quick look round 100 m up at the person's place, at night and by day: no print of the body's tail on the clouds in a fast turn (CHANGELOG v11.359).
- **From v11.358, still to ask:** whether the hand-over to the horizon pass's coarse land at ~1 km still reads as a step now the blue ring is gone, at the person's photo's place `at(-21953,271.7,1916,-0.21,-0.4,9.41,0.42)` (REGRESSIONS.md §1).
- **From v11.356, still open:** the disc at 1 km on high, the sea at 2 km (test/motion.js found both; CHANGELOG v11.356).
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
