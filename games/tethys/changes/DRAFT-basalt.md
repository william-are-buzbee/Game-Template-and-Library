## v11.NNN — New lava in the sea: the big island's south arm (31 Dec 2026)

**Now:** where young lava runs into the sea on the south arm of the big young island (m168), it has built black land out over the water (region.js `NL`, lava.js, new; ROCKS.md, "Built: new lava in the sea"). Eight places along 17 km of shore: a bench 5 to 9 m high with a broken edge, stacks and arches off it, a slope of black rubble under it, tongues of lava running on down over the old floor with heaps of pillows at their ends and along their sides, and in four of them a tube to swim through. No columns, fans or flowers. Only this arm: another young coast is one line in `NL.coasts`, on the person's word. Ask the person: is the black right, does a tongue's end read as lava, are the tubes big enough and light enough.

**Why.** The person, 31 Dec 2026: *"I also think basalt underwater (especially to make the area where the lava flowed down more interesting, assuming that's where the basalt would be) is a great idea too. At one point basalt was made and it looked good but we benched it. I'm confident basalt will be a cool part of the game."* That is where it would be. The arm's lava is some 16 years old, and it met the sea as a low red shore with a plain smooth slope under it.

**What it is.**

- **The ground.** The bench, the front under it (37°, loose rock's own), and 34 tongues, 25 to 52 m wide, 5 to 8 thick and 117 to 342 long, round on the back and steep at the nose, led by the way down. They are in the world's own ground, so plants, animals, the map, the far view and what one bumps into all have the same lava.
- **What lies on it, cut, few and large:** 16 stacks, 6 arches, 93 slabs over the edge, 93 falls of blocks, and 1129 pillows in 334 groups, the largest at the snouts. All of it can be bumped into.
- **Four tubes,** 60 to 76 m under a roof, one length of it fallen in, open at the top end. A body 2.4 m across swims each from end to end.
- **Bare for a reason.** Rock that is steep, loose or in the surf is black. Half the tongues are some centuries older, and coral stands on their backs: 44% covered between 8 and 22 m, against 0.6% of the raw rock beside it.

**The reef it met.** The first run along the arm laid 14 of these and took 271 of the arm's 667 big reef shapes (blocks, rims, rings, cups, canyons), 41%. Now the lava goes where a reef does not do well, by a rule: each place is asked how good the reef was before the lava, and a tongue stops short of a good one. One place in eight is let run on into the reef, for where the two meet is worth seeing. It takes 54 of the 667, 8.1%: 22 at that one place (3.3%), 32 at all the others (4.8%). 174 others stand where there were none, on the older lava and beside it: 786 on the arm now.

| on the arm | before | taken | new | now |
|---|---|---|---|---|
| mushroom blocks | 357 | 26 | 91 | 422 |
| shelf blocks | 240 | 19 | 58 | 279 |
| rims | 41 | 0 | 9 | 49 |
| cups | 14 | 2 | 3 | 15 |
| canyons | 7 | 3 | 4 | 8 |
| rings | 7 | 4 | 7 | 10 |
| coral stacks | 1 | 0 | 2 | 3 |

**What moved.** Only the arm. 1.4 million places were asked in both versions, 800,000 over the whole world and 600,000 round the arm: every one outside x −14,671 to −7,964, z 9,276 to 13,618 is the same to the bit. In that box the ground rose by up to 45 m where the shore was built out, and fell by up to 26 where the old ridges between the flows were filled and levelled round a delta. The cells round the first two bays and the shore of the person's second picture hold the same things to the last number. No landmark, saved view, title view, test's place or place for big basalt (`src/ledges.js`) stood in it. What did move is what lives there: the shapes in the table, and the smaller plants and corals of those eight stretches of shore.

**What it cost.** Against v11.477, on a busy machine, so times are the processor's and rough; what the GPU is asked is counted, and is exact.

| | before | now |
|---|---|---|
| a frame under water at the delta: draws, triangles | 182, 1.05M | 193, 1.22M |
| a frame from 40 m over it | 155, 1.47M | 209, 1.73M |
| a cell built there, the middle one of nine | 249 ms | 203 to 255 ms |
| the first bay's, for comparison | 649 ms | 543 to 622 ms |
| `sample()` on the lava | 2.3 µs | 2.9 to 3.1 µs |
| `sample()` on the arm beside it, and in the open sea | 2.89, 0.59 µs | 2.85, 0.59 µs |

The first bay's frame is 193 to 247 draws and 1.3 to 1.4M triangles: under water the arm costs less. From the air it draws more triangles than that, as it did before. At load, choosing the places costs 30 to 45 ms once; what lies on a delta is laid when one first comes near, 6 to 75 ms for each. No new program is compiled, and nothing at first sight.

**Found on the way.** The old shore's grid and the reef's blocks keep what they are told of the ground, and a delta being made asks the ground. So which came first decided what the old shore was, by who swam where: 154 places of 16,000 differed, and the far land by one triangle. Both are left out while a delta is made (`NL_OFF`), and `test/basalt.js` asks from both ends.

**Left as it is.** The arm's crest is still drawn as mud from about 250 m down, on lava 16 years old: that is the rule for mud by depth, asked everywhere, and did not fall out of this one.

**Checked:** `test/basalt.js`, new, on both tiers: where the lava stands, how much of a good reef is under it (0.4% of the ground where big shapes would stand), the same lava whoever asks first, the bench, the front, the noses, its black, the coral on it, the pillows round every tongue, what lies on it against its hulls, each tube swum. It has nothing to ask of the version before, and fails there. `test/region.js` asks one of its checks, the highest record's own, with the lava off (`NL.on`), for the shore it compares is now built out. By hand, all passing: types, lint, region, horizon, cells, coral (these two on both tiers), farlod, block, rockfoam, sanded, landrock, flows, ground, oldshore, young, great, stack, rim, shelf, seat, rock, age, reach, zones, sea, hue, spread, forms, records, census, tier, maps, and `check:quick`. Left to CI: every other test, and the browser's (`gpu.js --check` against `test/gpu.json` among them). Looked at in the real build at noon, nineteen views and the version before from the same places.

**Unseen, ask in this order:** type each in the preview's console; all are noon.

1. The tube, from outside its top end, then swim in: `at(-12955,-2.6,9533,2.82,-0.1,34)`. Is it big enough, and is it too dark inside? (From inside: `at(-12963,-11,9560,2.95,0,34)`.)
2. A tongue's end with its pillows, stopped among a reef: `at(-13943,-23.2,9784,0.407,0.05,34)`; a larger and darker one, 54 m down, `at(-12982,-50,9756,-0.46,0.12,34)`. Does it read as lava that stopped there?
3. The delta from the air: `at(-12790,40,9700,0.45,-0.35,34)`. Is the black right against the red land and the green water?
4. A reef grown on an older tongue's back: `at(-11914,-10,10017,-0.518,0.02,34)`. Is this how black rock and coral should meet?
5. A stack and the edge from under water, `at(-14108,-9.8,9674,-0.819,0.02,34)`: this is the one place where the lava took a reef, on purpose. Is that right, or should it keep off every one? Then: should the north arm have the same?
