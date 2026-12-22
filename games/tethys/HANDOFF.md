# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.371 (22 Dec 2026): the first flyer** (src/flight.js `FLY`, `airAt`; the part `wings`; `SPECS.soarer`; FLIGHT.md). A ringmouth 3 m across that soars and dives, playable from a new game, starting in the air. Real lift and drag; growing clouds,
gust fronts and windward slopes lift it. A rough body: next is the body and its motion (FLIGHT.md decided 3), then feeding, colonies and other flyers, then the islands' flightless ones. Ask: how it feels by hand; whether lift is where the clouds say; its name.

**v11.370 (22 Dec 2026): waterspouts** (src/spout.js `SPT`, `updateSpouts`, `SPT_PASS`; CLOUDS.md §22). A shower born into light wind lets one down over the sea: a dark mark on the water, a ring of spray, the funnel from the cloud
down, a leaning rope that breaks. About seven minutes, about one an hour of play; none over land. Its own draw after the clouds: nothing while there is none. `cloud('spout')` facing open sea. Ask: does it turn and drift as it
should; the cost from 300 m and from inside (F8); should it move what it touches (now only its wind is felt)?

**v11.369 (22 Dec 2026): cloud formations** (clouds.js `cldForm`, `CLD_FNT`, `CLD_ROLL`, `CLD_LEE`; atmosphere.js `ICE`; world.js `MILKY.under`; CLOUDS.md §21). The ring a dying shower
leaves, a dawn roll off the giant, the giant's clear wake, ripples behind the 1.1 km island, a halo with sun dogs, a milky sea lighting the bases. No cost found in the
march. `cloud('ring')`, `'roll'`, `'wake'`, `'ripples'` show them. Ask: does the ring spread without boiling; are the ripples too neat; is the halo too common (one day in four)?

**v11.368 (22 Dec 2026): clouds grow and die** (clouds.js `CLD_LIFE`, `cldLife`; CLOUDS.md §20, LANDLIFE.md). Each ~1.2 km of cloud swings between growing and
dying in about 25 minutes, its crown four minutes behind its base; shadows, map and fog with it. The lift for flyers is written down, not built: nothing
flies yet. The person on its preview: *"the large clouds were fantastic"*. Ask: watch one cloud for five minutes; does it live, or does it boil?

**v11.367 (22 Dec 2026): the clouds from above** (clouds.js `CLD_TOP`, `CLD_MID`, `cldThAt`; atmosphere.js `CL_LIT`, `cldShade`, `GLORY`, `skyAir`, `VOL_AIR.b`;
CLOUDS.md §19). The person's yes to six fixes: lumps 70–290 m across, smooth light and a bluer shade (§8's bands gone), tops that close under the ceiling,
the zenith darker by the eye's height, the ground in haze from the deck up as the clouds are, the glory and the cloudbow. The march ×1.2–1.3 in the proxy; the
4060 unmeasured. Ask: shimmer in the lumps while flying; F8 over the deck; a tower from 9 km; the sky at 10 km; noon tops white enough.

## Open

- **Decided 22 Dec 2026, to build:** an overhaul of whirlpools, storms and waves, a waterspout throwing things with it; an overhaul of the rain, which *"looks like a perfect circle in the map and stands out visually"*.
- **From #390** (v11.369, the 4060; the first report pasted from the clipboard, which works): the GPU 9.3 ms at the median, 15.8 at the 95th; ~19 ms over forest at `tp(-7948,-19138)` from 1,270 m (flora 5.3, the horizon 4.5); 200–258 ms freezes as cells generate, which a fast flyer will meet more often.
- **From v11.364, still to ask:** F8 and F9 at `tp(207541,31250,-48)`: the clouds' march under water, now only where the window shows the sky.
- **From v11.363, still to ask:** F8 at #371's pose, then an F9: the stipe's fix (a depth pre-pass, cheaper pixels, or fewer vertices) waits on the flora's split.
- **From v11.361, still to probe on the 4060:** the peak and the tower (F8 there).
- **From v11.360, still to ask:** the coast's flicker from the air, and the "something is loading in when I rotate" not reproduced: an F9 at that moment (`at(99562,762.8,-14635,0.61,-0.37,2.54,2.58)`, slabs of flat sand at the upper left).
- **From v11.359, still to ask:** a quick look round 100 m up at the person's place, at night and by day: no print of the body's tail on the clouds in a fast turn (CHANGELOG v11.359).
- **From v11.358, still to ask:** whether the hand-over to the horizon pass's coarse land at ~1 km still reads as a step now the blue ring is gone, at the person's photo's place `at(-21953,271.7,1916,-0.21,-0.4,9.41,0.42)` (REGRESSIONS.md §1).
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
