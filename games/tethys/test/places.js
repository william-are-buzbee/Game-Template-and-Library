// test/places.js — where the tests and the benches stand (v11.280). The world is generated and nothing in it is pinned (TETHYS.md, the
// one-offs), so the places they stood at before — ours' shelf forest at (330, 0), the open water at (900, 0), ours' fed flank, the vent
// field, the giant's caldera and coast — went with ours and the giant. These were found by a scan of the world as generated at v11.280
// (sample, envW and the flashers' stock over the stage's 20 km round, the stage being player.js STAGE, the shallows nearest the origin
// at (2473, 1698), −22 m). Each test that stands at one says so in its own words when the place is no longer what it was: a world
// change that moves the ground under one means a new scan, not a looser test.
module.exports={
  stage:[2473,1698],     // player.js STAGE as found at load: the shallows nearest the origin, −22 m, flat to 3 m over 16, young rock (substrate 0.96)
  weed:[733,10518],      // a stalk forest: the canopy's envelope (STATION.canopy) over 0.8 at −28 m, the most of it within 200 m, 9 km from the stage
  open:[3065,1797],      // open water 600 m off the stage: the floor 130 m down, a current to 0.65 m/s within 200 m of it
  shelf:[-4027,13948],   // island water at −21 m, the flashers' stock 0.18 at the clock's start (the shelves near the stage run brighter, 0.4–0.6)
  lagoon:[2473,1448],    // the stage's own shallows, −5 m
  rock:[5673,138],       // hard floor, flat to 2 m over 20, −13 m (substrate 0.91), the nearest such to the stage: the walkers' and the hook's ground
  flats:[1753,2498],     // a gentle shore 1 km from the stage: at low water a third of its 60 m round in the wet band (TIDEW), the most near the stage
  flank:[-14527,21448],  // a fed flank, −151 m: the flashers' stock 0.57, the brightest of the 150–600 m water within 20 km (v11.281: m171 came out 15 m lower under the sea's new curve; to v11.280 (−15027, 20198))
  deep:[4945,3568],      // the nearest floor under −650 m to the stage (3.1 km), mud (substrate 0.15): the pall's water, the nepheloid layer
  abyss:[12114,6340],    // the nearest floor under −1150 m (10.7 km), mud: the old chemocline's column
  ring:[2967,2072],      // the tidal front's ring off the stage, its floor −117 m (the crop's live 0.70 against 0.22 past the break)
  beside:[3585,2540],    // past the break beside it, −278 m: the slope with no ring
  surf:[6773,-8502],     // windward shallows, −5 m, the wave exposure whole (11 km from the stage)
  lee:[-16427,21348],    // lee shallows on sand, −4 m (substrate 0.27, exposure 0.32), the second sandiest such within 30 km: the sandiest, (−16127, 22998), has no cell near it where test/ringmouths.js's lone quill finds a spot (v11.281, as the flank; to v11.280 (−15977, 21048))
  wood:[1473,698],       // a coast wood on m168 above the stage, +106 m, the canopy whole
  arena:[-1477,12398],   // a floor flat to 3 m over 60 × 160 m at −26 m (11.4 km from the stage): combat's ground. Six such strips at −17 to −27 m within 40 km;
                         // at the other five one to four of combat's ridge checks fail (the miss, the orbit, the fold): they are marginal to the ground
  tidewood:[-12777,9448], // a tidewood stand, 13 trees in its 3×3 of cells, the nearest such with a dozen (17 km from the stage; FLORA tidetree `stand`; 17 trees
                          // to v11.282: m168's 0.47 Ma collapse lowered part of its shore)
  sand:[67920,4820],     // sand in the shallows (substrate 0.19 at −18 m), the nearest such to the stage: m168's shelves are young rock (the start's
                         // round had sand flats while it was ours; 2 of its 292 shallow points under 0.3 now, 100 of 1,261 then)
};
