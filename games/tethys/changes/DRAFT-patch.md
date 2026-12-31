## v11.NNN — The lagoons' patch reefs are reefs (31 December 2026)

**Now:** the rises on the floor of a lagoon are coral reefs. On the great banks of the east, in the atolls and behind the green islands' rings there is one every half kilometre or so, and from anywhere on the sand the next is some 300 to 400 m away. The new reef stands on all of them: the big shapes, the half-grown, the young, the walls' shelves, the microatolls on top. Round each is a bare ring, 5 to 20 m wide, and then the grass begins. CORAL.md "The patch reefs"; world.js `PR`, `reefUp`, `GZ`; young.js `ygStill`; test/patch.js.

**Why.** A survey of the map found them: built as patch reefs, and nothing on them but sand and grass, over 5,800 km2 of banks alone. The person, 31 Dec 2026, on being told: *"yes please start on the step 1 fixes you mentioned, keep going on that list until you encounter a question. anything you feel you are unsure about, let me know. Good finds."*

**Two faults, not one.**

- One line of the ground's rule says that the floor of a lagoon is sand. It took in whatever stood up out of the floor.
- Most of the banks' rises ended in a flat 2 m under the mean sea, and the lowest tide is at 4.75 m. Half of their ground was laid dry by every low tide and would have been bare as rock too. The water was never the trouble: it is still in there but clear.

**The rule.** A reef grows from the floor to the low water. So what stands up out of a lagoon's floor is rock, with rubble round its foot, and its top is where the low water lets coral live, 5 to 5.5 m under the mean sea. A noise of about a hundred metres parts it into reefs that have come up, reefs that are behind, and courts of sand where none grew. Still water brings little food, so the smaller coral comes in stands with open ground between. Behind a rim's crest, where the waves come over, there are heads on the sand.

**What came by itself.** All the new reef needed was hard ground in clear water. The ground cover and the small animals are not there: they stand in the first bay alone until the person says otherwise.

| | rock, rubble, sand on the rises | with coral | each rise carries: big, half-grown, young, small | to the next reef (the middle of all places on the sand) |
|---|---|---|---|---|
| bank by (198795, 70195) | 0, 0, 100 → **66, 4, 30** | 0% → **57%** | 0 → **96, 148, 287, 1,090** | over 3 km → **394 m** |
| bank by (285000, 120000) | 0, 0, 100 → **66, 4, 29** | 1% → **57%** | 0 → **130, 205, 391, 1,468** | over 3 km → **369 m** |
| bank by (232800, 14700) | 0, 0, 100 → **58, 4, 38** | 1% → **50%** | 0 → **124, 200, 380, 1,484** | over 3 km → **360 m** |
| atoll m88 | 0, 0, 100 → **55, 4, 41** | 1% → **47%** | 1, 2, 2, 12 → **108, 152, 293, 1,093** | about 3 km → **256 m** |
| behind m122's ring | 0, 0, 99 → **32, 5, 64** | 2% → **29%** | 3, 11, 15, 61 → **157, 203, 376, 1,451** | over 3 km → **299 m** |
| behind m109's ring | 0, 0, 100 → **23, 7, 70** | 1% → **23%** | 2, 3, 7, 25 → **146, 75, 181, 614** | over 3 km → **395 m** |

**What does not move.** Outside the rims the ground is the same to the bit (131,096 places compared). Neither do the young corals there (4,570 squares). Of the 249 rings and canyons outside the rims round the three widest lagoons, 9 that touched a lagoon's ground went or moved a little and 14 came. Inside those rims there are 180 rings, which were 62, and 226 canyons, which were 217. Three islands' landmarks had been set on the sides of lagoon rises while these were sand; they are on the best canyon there is on the same island now: m122's is at (44988, -7713), 200 m from where it was, m88's at (71141, 4786) and m109's at (102688, 6001).

**Tried and left:** the rises as one solid lump (a loaf, rock from foot to top); their tops at 2 m as they were (bare); hollows by a finer noise (evenly speckled); the slopes without the still water's thinning (studded with slabs from top to bottom); a ring cut by the hundred-metre squares that keep weeds off reefs elsewhere (square holes in the meadow); one width of ring for all.

**What it cost.** More is drawn on and round a rise than was, and less than in the first bay, which was the limit set. A frame at 1600x900 (test/gpu.js), and a cell's build in processor time, the mean of nine cells:

| | draws | triangles | a cell's build, ms |
|---|---|---|---|
| the first bay, inside; from 60 m off | 193; 247, both as before | 1.27M; 1.39M, as before | 492 → 510 |
| the plain between two reefs | 178 → 132 | 1.01M → 1.02M | 87 → 89 |
| a rise from 60 m | 123 → 135 | 1.19M → 1.00M | |
| on its top | 85 → 172 | 1.36M → 1.07M | 87 → 198 |
| an atoll's lagoon, several in sight | 117 → 235 | 1.02M → 1.10M | 141 → 240 |
| behind a green island's ring | 136 → 186 | 0.95M → 0.96M | 141 → 276 |

The triangles hardly move, or fall, because grass goes where the reef comes. The most draws are the atoll's, 235, twice what they were and 12 under the bay's. The pools hold 28,700 pieces round a rise (29,400 before), with room for 69,000 (50,000), 4.4 MB; the bay's have room for 138,000. A `sample()` takes no longer. Nothing had to be thinned for the cost; `ygStill` is there for the look. Of the ten places test/gpu.js keeps one moved: `atoll`, a kelp stand on the outer slope at (109800, 4000), faces a rim with a lagoon behind it, and there are reefs in that lagoon now: 206 → 209 draws, 2.01M → 2.31M triangles, 15% more, and test/gpu.json says so.

**Checked:** `patch`, new, on both tiers: on two banks, an atoll and behind a barrier what stands up is rock with coral on it, with sand and rubble where they belong and next to none of it over the lowest tide; no hard edge; outside the rims the same to the bit; the new reef is on one of them; the bare ring, in the paint and in the plants as laid. The version before fails it. `young` had pinned a lagoon's sand bank, at (71592, -3238), as ground where no shelves grow: it is a reef now, and the pin has moved to a bank of sand at (84359, -19237). `spread` found the three landmarks. The rest is the pull request's to list.

**Unseen, ask in this order:** a rise on the bank from over the grass, `at(198510,-10,70470,2.214,-0.273,34)`: whether it reads as an island of coral, and whether the bare ring shows; its top, `at(198360,-7,70445,-2.578,-0.044,34)`; another bank, `at(285100,-18,120700,0.942,0.044,34)`: the pale rubble at its foot; behind m122's ring, `at(43420,-9,-24500,2.531,0.016,34)`, the fullest of them: whether it is too busy; an atoll's lagoon, `at(72700,-16,28050,2.279,0.011,34)`. Then a swim over a bank's sand from one to the next: whether there are too many or too few.
