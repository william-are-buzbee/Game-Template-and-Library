// test/places.js — where the tests and the benches stand (v11.280). The world is generated and nothing in it is pinned (TETHYS.md, the
// one-offs), so the places they stood at before — ours' shelf forest at (330, 0), the open water at (900, 0), ours' fed flank, the vent
// field, the giant's caldera and coast — went with ours and the giant. These were found by a scan of the world as generated at v11.280
// (sample, envW and the flashers' stock over the stage's 20 km round, the stage being player.js STAGE, the shallows nearest the origin),
// and found again by the same scan at v11.286: m122 came back (TETHYS.md, Decided 6 Dec) and its load sank the plate under all of them
// (m168 29 m lower, its coast drawn in; the stage moved from (2473, 1698), which stood at −91 m). Each place's own words say what it
// was before. Each test that stands at one says so in its own words when the place is no longer what it was: a world change that moves
// the ground under one means a new scan, not a looser test.
module.exports={
  stage:[2006,1654],     // player.js STAGE as found at load: the shallows nearest the origin, −22.5 m, flat to 3 m over 16, rock (substrate 1.00) ((2473, 1698) to v11.285)
  weed:[-2514,13094],    // a stalk forest: the canopy's envelope (STATION.canopy) over 0.8 at −36 m, the most of it within 200 m (37 points at 60 m), 12 km from the stage
                         // ((733, 10518) at −28 to v11.285, now −82)
  open:[2465,1851],      // open water 500 m off the stage: the floor 121 m down, a current to 0.64 m/s within 200 m of it ((3065, 1797) to v11.285)
  shelf:[-3959,13485],   // island water at −19 m, the flashers' stock 0.16 at the clock's start, the dim shelf nearest the old one ((−4027, 13948) to v11.285, now −52)
  lagoon:[2065,1608],    // the stage's own shallows, −5.4 m, 75 m off it ((2473, 1448) to v11.285)
  rock:[1486,6774],      // hard floor, flat to 2 m over 20, −13 m (substrate 0.84), the nearest such at −13 to the stage (5.1 km): the walkers' and the hook's ground.
                         // The nearest in the scan's band, (5606, −986) at −15.9, leaves the hook blind to the player 3.4 m under it ((5673, 138) to v11.285)
  flats:[5646,-3706],    // a gentle shore 6.5 km from the stage: at low water 41% of its 60 m round in the wet band (TIDEW), the most within 15 km; one of 30%,
                         // (5246, −1106), is nearer ((1753, 2498) to v11.285, now under 33 m: m168's coast round the stage drowned 30 m)
  flank:[-14358,21859],  // a fed flank, −157 m: the flashers' stock 0.42, the brightest of the 150–600 m water within 30 km (v11.281: m171 came out 15 m lower under the sea's new curve;
                         // (−14527, 21448) to v11.285, (−15027, 20198) to v11.280)
  deep:[4830,3361],      // the nearest floor under −650 m to the stage (3.3 km), −688, mud (substrate 0.15): the pall's water, the nepheloid layer ((4945, 3568) to v11.285)
  abyss:[5600,5400],     // the nearest floor under −950 m inside the fine ledger's box (±HALF), −957 at 5.2 km, mud: the old chemocline's column, and plankton's basin cell.
                         // Since v11.286 nothing in the box reaches −1150 (the deepest −1038, at its edge): the saddle m122 and m168 share lifts the floor between them.
                         // ((12114, 6340), "under −1150", to v11.285: it read −840 by then)
  ring:[2477,1939],      // the tidal front's ring off the stage, its floor −133 m (the crop's live 0.69 against 0.22 past the break, 1.1 km out) ((2967, 2072) to v11.285)
  beside:[3230,2394],    // past the break beside it, −276 m: the slope with no ring ((3585, 2540) to v11.285)
  surf:[5856,-9288],     // windward shallows, −4.6 m, the wave exposure whole (11.6 km from the stage) ((6773, −8502) to v11.285, now −35)
  lee:[-16194,22654],    // lee shallows on sand, −3.5 m (substrate 0.23, exposure 0.25), the sandiest such within 30 km of two, where test/ringmouths.js's lone quill
                         // finds a spot ((−16427, 21348) to v11.285, now −24; to v11.281 the sandiest, (−16127, 22998), had no cell near it for the quill)
  wood:[696,826],        // a coast wood on m168 above the stage, +116 m, the canopy whole, 1.6 km from it ((1473, 698) at +106 to v11.285, now +81)
  arena:[5706,-2796],    // a floor flat to 3 m over 60 × 160 m at −26 m (5.8 km from the stage): combat's ground, the nearest such strip where its checks hold.
                         // Seven such strips at −17 to −27 m within 30 km; at the nearest, (1356, 3204), two fail (the petals' bite, the orbit), at the others one to five
                         // ((−1477, 12398) to v11.285, now −82)
  tidewood:[-12363,9353], // a tidewood stand, 12 trees in its 3×3 of cells, the nearest such with a dozen (16 km from the stage; FLORA tidetree `stand`; (−12777, 9448)
                          // to v11.285, 13 trees, now under the sea; 17 trees to v11.282: m168's 0.47 Ma collapse lowered part of its shore)
  sand:[36506,-13096],   // sand in the shallows (substrate 0.18 at −13.6 m), the nearest such to the stage: m122's lagoon, 3.6 km inside its barrier. m168's shelves are
                         // young rock ((67920, 4820) at −18 to v11.285, now −107: under m122's moat)
};
