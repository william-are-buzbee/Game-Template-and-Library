## v11.NNN — The lava falls: black lava down the great cliff (31 Dec 2026)

**Now:** black lava comes over the great cliff of the big young island (m168) in three places (region.js `LF`, lavafalls.js, new; ROCKS.md, "Built: the lava falls"). The great one, at (−20420, 100), is a skirt of black 1.1 km wide at its foot. It comes from a black cone on the rim, broken open toward the cliff, runs on over the plain for 1.7 km and out into the sea as a delta. It is one dark shape from the crater to the water, and is known from 4.6 km out. The old wall behind it is stained rust and moss. Its head is hollow: a flyer goes in under an arch and out by a hole in the roof. The lava is cold, with no glow and no steam. Ask the person: is it known at once from far out, and is the hollow worth flying into.

**Why.** The person, 31 Dec 2026, on being offered it as a landmark: *"And I like your idea about the mountain with black lava, and I look forward to it."* And of black rock in general: *"make some actually '3d' rocks … we will 100% do that"*. The cliff was the largest thing on the island and all one grey.

**What it is.**

- **The cone** the lava came out of, 640 m behind the lip: Puʻu ʻŌʻō's shape, 194 m over its crater on one side and 98 on the other, broken open where the lava ran out, cut in fifteen sides. At 4.6 km the haze gives the lava and the cliff the same grey, so what is known from there has to stand against the sky. `LF.falls[0].cone=null` takes it away.
- **Three falls,** 492, 375 and 652 m down the face, not evenly set. Each comes over narrow, parts round islands of the old ground with a point at the top, and is one again at the foot. What it does follows from the ground: the line is walked up from the lip and down from the foot by the fall of the land.
- **The crust, cut:** long faces, 50 to 86 m down the fall, raised at the free sides; seven tongues over the sheet, stopped at different heights; five fingers that never got down and thin to a point; feet that end round, each where it stopped. On the plain the flow's edge is a low wall of the same crust, so it runs clean from any distance. About 3,900 faces for all of it, and all of it can be bumped into.
- **The hollow,** where the core ran out from under its crust: 170 m long, some 120 wide, 30 to 45 from the wall to the roof, red-brown inside. A body 8 m across flies in and out with three metres to spare all round.
- **The delta:** one large hand, a smaller one grown together with it for part of its way, and a stub, the coves between of different depths; four tongues below with pillows, one of them a tube; two stacks and an arch. The same lava as v11.492's, with its own numbers.
- **The old wall** about each fall, rust where dry and moss where wet, each ledge with streaks of its own, and less of it the farther from the lava.

**The reef it met.** Of the 1,163 big reef shapes within 1.6 by 1.9 km of the delta it takes 100, 8.2% of their area (v11.492's arm: 8.1%), and 7 new ones stand: 1,070 now. Most of those taken are small: 59 of the 100 are shelf blocks.

**What moved.** Only the falls and what they ran over. 400,000 places were asked in both versions, half over the whole world and half round the falls: every one outside x −22,249 to −19,664, z −4,997 to 1,631 is the same to the bit. Inside it the ground rose by up to 207 m (the cone) and fell by up to 2.6. The cells of the first two bays, of the person's second picture and of v11.492's arm hold the same things to the last number. No landmark, title view or bay stands in the box. One test's place does, and its ground is unchanged. A picture the person sent for v11.358, `at(-21953,271.7,1916,-0.21,-0.4)`, looks over this shore and now has the delta in it.

**What it cost.** Against v11.492, on a busy machine, so times are the processor's and rough; what the GPU is asked is counted, and is exact.

| | before | now |
|---|---|---|
| a frame from the air, 350 m up, crater to reef: draws, triangles | 145, 2.01M | 150, 2.01M |
| a frame 850 m from the great fall | 122, 1.73M | 130, 1.73M |
| a frame under water at the delta | 299, 1.30M | 259, 1.17M |
| a frame from the water, 4.6 km off | 147, 1.31M | 148, 1.31M |
| the buffers filled at load | 67.3 MB | 67.7 MB |
| a cell built on the great face, the middle one of nine and the longest | 101, 462 ms | 254, 1384 ms |
| on the plain | 94, 184 ms | 159, 343 ms |
| at the delta | 336, 813 ms | 377, 812 ms |
| at the second fall | 130, 195 ms | 340, 483 ms |
| the first bay's, for comparison | 450, 1708 ms | 415, 1535 ms |
| `sample()` on the plain and the face | 3.2 µs | 5.7 µs |
| `sample()` at the delta | 2.6 µs | 4.0 µs |
| `sample()` on the island off the falls | 2.5 to 2.6 µs | 2.5 to 2.6 µs |
| `sample()` in the open sea (several runs) | 0.43 to 0.57 µs | 0.54 to 0.59 µs |

The two views from the air were over 1.4M triangles before the falls (the wood and the land), and still are; the falls add next to none. The crust takes about 0.2 s to make, once. It is made with the horizon, in 272 slices, most under 6 ms and the longest 25 to 30. No new program is compiled, and nothing at first sight.

**Found on the way.**

- A hull whose planes are taken from three corners of a face (`nlBox`) does not close where the face is long and twisted. It left wedges of rock up to 10 km long that nobody could see. The falls have their own (`lfBox`), and the test asks every hull how far it reaches past what is drawn (6 m at most). v11.492's own hulls were asked the same: 4.7 m at most, nothing to mend.
- An edge that is only a colour is a staircase in the far regions, whose ground has a point every 18 m. v11.492's flows and the old red ones have soft edges and do not show it; a hard black edge on pale sand does.
- The first builds were strands of 30 m, each laid on the wall: from 3 km, hairs. Strands of short lengths with a lip under each were a caterpillar. What carries is width, and an outline against the sky.

**Checked:** `test/lavafalls.js`, new, on both tiers; on v11.492 it fails at its first line, for there is no lava on the cliff. On the full tier: landrock, region, cells, ground, coral, flows, farlod, block, rockfoam, basalt, sanded, great, records, tier, maps, horizon, census; on the low one: cells and basalt. The types and lint. All pass, on the final ground. The crust was put into slices after most of these had begun; it is the same crust to the bit. Everything else is left to CI. Looked at in the real game at noon, from 4.6 km to inside the hollow and under water, with no error on the page. Coming nearer from 1,750 to 1,550 m in steps of 50, across the place where the horizon hands over to the near land, nothing was seen to change shape. Not looked at: other hours, storms, the low tier in a browser, and flying it by hand.

**Unseen, ask in this order:** type each in the preview's console; all are noon.

1. From the water, 3 km off: `at(-23000,8,1600,-1.046,0.08,34)`. Is it known at once? Then from 4.6 km: `at(-24600,8,1900,-1.165,0.06,34)`.
2. The whole of it from the air, crater to reef: `at(-22500,350,1700,-0.9,-0.35,34)`. Is it one thing? Is the delta right?
3. Fly in at the arch and out at the hole: `at(-20640,400,150,-1.4,0.5,34)`; from inside, `at(-20500,520,128,-1.5,0.9,34)`. Is it big enough, is it too dark?
4. From inside the crater, out through its breach to the sea: `at(-19935,818,-312,2.29,0.02,34)`. Is the cone the right size, or should it be the mountain itself?
5. The foot, with the islands of old ground: `at(-20850,215,180,-1.38,0.5,34)`. At noon the wall is in its own shade: is the black still rock there, or a hole?
