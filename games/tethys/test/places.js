// test/places.js — where the tests and the benches stand (v11.280). The world is generated and nothing in it is pinned (TETHYS.md, the
// one-offs), so the places they stood at before — ours' shelf forest at (330, 0), the open water at (900, 0), ours' fed flank, the vent
// field, the giant's caldera and coast — went with ours and the giant. These were found by a scan of the world as generated at v11.280
// (sample, envW and the flashers' stock over the stage's 20 km round, the stage being player.js STAGE, the shallows nearest the origin),
// and found again by the same scan at v11.286: m122 came back (TETHYS.md, Decided 6 Dec) and its load sank the plate under all of them
// (m168 29 m lower, its coast drawn in; the stage moved from (2473, 1698), which stood at −91 m). At v11.398 m168's coast under the sea was
// made again (ROCKS.md): the stage moved to (5165, 600), and the places on that coast were found by the same rules again; at v11.401 the shelf went into it, and the seven of them it changed (weed, open, shelf, lagoon, flats, alone, surf) were found again. Each place's own words say
// what it was before. Each test that stands at one says so in its own words when the place is no longer what it was: a world change that moves
// the ground under one means a new scan, not a looser test.
module.exports={
  stage:[5165,600],     // player.js STAGE as found at load: the shallows nearest the origin, −19.1 m, flat to 3 m over 16, rock (substrate 0.91) ((2006, 1654) to v11.397, (2473, 1698) to v11.285)
  weed:[6528,-5940],     // a stalk forest: the canopy's envelope (STATION.canopy) over 0.8 at −34 m, and at four fifths of the ground within 200 m, 6.7 km from the stage
                         // ((−879, 11804) to v11.400, now −15; (−2514, 13094) to v11.397, (733, 10518) to v11.285)
  open:[5725,1220],     // open water 830 m off the stage: the floor 131 m down and the gentlest there, a current of 0.5 m/s ((5485, 1260) to v11.400, now −92; (2465, 1851) to v11.397, (3065, 1797) to v11.285)
  shelf:[-23800,500],   // island water at −17 m, flat to 2 m over 40, the flashers' stock 0.25 at the clock's start, one of m168's dimmest shelves, 29 km from the stage ((−22912, 726) to v11.400, now −12 and sand; (−3959, 13485) to v11.397, (−4027, 13948) to v11.285)
  lagoon:[5039,726],    // the stage's own shallows, −5.3 m, flat to 3 m over 20, 180 m off it ((5264, 688) to v11.400, now dry; (2065, 1608) to v11.397, (2473, 1448) to v11.285)
  rock:[5903,-4790],     // hard floor, flat to 2 m over 20, −12.5 m (substrate 0.92), 5.4 km from the stage: the walkers' and the hook's ground
                         // ((1486, 6774) to v11.397, (5673, 138) to v11.285)
  flats:[5165,175],      // a gentle shore beside the stage, 430 m off it: at low water nine tenths of its 60 m round in the wet band (TIDEW), the most within 9 km
                         // ((5090, 825) to v11.400, now −9.5; (5646, −3706), 41%, to v11.397, (1753, 2498) to v11.285)
  flank:[-14358,21859],  // a fed flank, −157 m: the flashers' stock 0.42, the brightest of the 150–600 m water within 30 km (v11.281: m171 came out 15 m lower under the sea's new curve;
                         // (−14527, 21448) to v11.285, (−15027, 20198) to v11.280)
  deep:[4970,3413],      // the nearest floor under −650 m to the stage (2.8 km), −654, mud (substrate 0.18): the pall's water, the nepheloid layer ((4830, 3361) to v11.397, (4945, 3568) to v11.285)
  abyss:[5600,5400],     // the nearest floor under −950 m inside the fine ledger's box (±HALF), −954 at 4.8 km, mud: the old chemocline's column, and plankton's basin cell.
                         // Since v11.286 nothing in the box reaches −1150 (the deepest −1038, at its edge): the saddle m122 and m168 share lifts the floor between them.
                         // ((12114, 6340), "under −1150", to v11.285: it read −840 by then)
  ring:[5969,-1757],     // the tidal front's ring, 2.5 km from the stage, its floor −128 m (the crop's live 0.76 against 0.25 past the break, 680 m out) ((2477, 1939) to v11.397, (2967, 2072) to v11.285)
  beside:[6610,-1530],    // past the break beside it, −275 m: the slope with no ring ((3230, 2394) to v11.397, (3585, 2540) to v11.285)
  surf:[6566,-6788],     // windward shallows, −4.5 m, the wave exposure 0.98 (7.5 km from the stage) ((6458, −6686) to v11.400, now −2.8; (5856, −9288) to v11.397, (6773, −8502) to v11.285)
  lee:[-16194,22654],    // lee shallows on sand, −3.5 m (substrate 0.23, exposure 0.25), the sandiest such within 30 km of two, where test/ringmouths.js's lone quill
                         // found a spot to v11.397 (`alone` now) ((−16427, 21348) to v11.285, now −24; to v11.281 the sandiest, (−16127, 22998), had no cell near it for the quill)
  alone:[-24187,-107],   // m168's sheltered shore, where most of its lone quills live (22 of its 29 cells within 2 km, 24 of 44 to v11.400, at (−22467, 1183); the row's env, POP.k over 0.3): v11.398, test/ringmouths.js
  wood:[696,826],        // a coast wood on m168 above the stage, +116 m, the canopy whole, 4.5 km from it ((1473, 698) at +106 to v11.285, now +81)
  arena:[5991,-4959],    // a floor flat to 3 m over 60 × 160 m at −30 m, sand (5.6 km from the stage): combat's ground, the nearest such strip found at v11.398 where its checks hold
                         // ((5706, −2796) to v11.397, (−1477, 12398) to v11.285)
  tidewood:[-18738,9240], // the first bay's beach, the person's own spot (v11.457): 240 tidewoods in its 3×3 of cells while they stood; they are on the bench (flora.js BENCH), and test/pool.js asks for
                          // them here ((−12363, 9353) to v11.455, a stand of 12 at v11.286 whose shore has moved since: none had grown there for a while)
  sand:[36506,-13096],   // sand in the shallows (substrate 0.18 at −13.6 m), the nearest such to the stage: m122's lagoon, 3.6 km inside its barrier. m168's shelves are
                         // young rock ((67920, 4820) at −18 to v11.285, now −107: under m122's moat)
};
