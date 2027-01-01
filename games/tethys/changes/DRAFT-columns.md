## v11.NNN — The column coast: basalt columns, from the grass to the seabed (31 Dec 2026)

**Now:** on the big island's south-east coast, at (1820, 1530), a headland of basalt columns stands out into the sea (region.js `CC`, the plan and the ground; columns.js, new, what is drawn and what a body meets; ROCKS.md, "Built: the column coast"). A flat turf top 45 m up, dark columns 3.6 m thick straight down into the water and on to the sand at 27 m, a paler, bent upper third over a dark line, great steps going down into the sea at one corner, three stacks off it, a cave to swim into, and lengths of column fallen at the foot. One place and only one; a second is one line of `CC.places`, on the person's word. Ask the person: is it known at once from the water, does the cave draw you in, and are the columns too thick.

**Why.** The person, 31 Dec 2026, with eight photographs: *"Can we discuss making basalt on land and also underwater? These images are a good showcase. I would also look into other games that use basalt pillars like this."* Then: *"As a response to the basalt questions, its whatever makes the most sense plausibly and believably. After that, we would do something that visually reads well and that grass to seabed sounds cool. Thicker columns work just fine."*

**What it is.**

- **Its cause.** A river cut the valley there while the sea stood 120 m lower; a late, thick flow filled it and the drowned gully off its mouth, cooled for decades and cracked into columns. The sea rose, the older rock on both sides wore back faster than the fill, and the valley's filling stands out as a headland. So nothing on it is a pillow: it was made in the air, and drowned.
- **Thicker than Earth's columns** (0.3 to 2.5 m; these 3.6), on purpose and by the person's word. Two tries at the true size, in December, were right and did not read.
- **It breaks in groups,** 25 m wide, then 11, and seldom by one column: that is what gives it an outline instead of a bar chart. The upper third cooled from above and is another rock: thinner columns that lean and hang a little over the thick ones. On the north-east the thick ones bend as well, away from the low waist of the headland, by up to 19 m between head and foot.
- **Its colour** is every other cliff's basalt, dark grey, the upper third a little browner (the person, 1 January 2027: *"Definately make the steps gray like the basalt"*). The first drawing was twice as light, with cream tops.
- **The cave,** in the front, at the water's edge: 33 m deep, 7.6 wide on the whole and 6 at its narrowest, half of it under water, its floor stumps and its roof the ends of columns at many heights. Dark, but the tops of the stumps can be seen to the back. A body 2.4 m across swims in and out.
- **The foot:** 80 lengths of column lie on the sand in heaps, 21 of them across two others. All of them stop a body.
- **What grows** is chosen by the game's own rules, which now take a column's top for the floor it is: weed and young coral on the ledges from 6 m down, tussocks on the turf. Bare where the surf and its spray reach (6 m under to 10 m over). No tree within 13 m of the rim; no tall stalk within 9 m of the wall, and fewer than elsewhere for 50.
- **Far off** (from some 1.7 km; 1 km on the low tier) it is drawn as its blocks and not as its columns: 6,300 triangles for 71,000. The outline, the dark line and the wet band stay where they are. Looked at in steps of about 90 m across the place where the one goes over into the other: what changes is the grain, columns to plain faces, in a thing 90 pixels wide. It can be seen if one looks for it in two stills side by side; the light was matched so that nothing darkens or brightens.

**The reef it met.** None to speak of: nine big reef shapes stood within 500 m, and nine do now. Of 108 places on the floor there where coral would take, 79 were left (counted before the broken corner was last cut back, and not again); the ledges give new ones in their stead (183 places asked, 5 m apart, are a floor to coral and weed).

**What moved.** Only that coast. A million places were asked in both versions, half over the whole world and half within 3 km: every one outside x 1157 to 2297, z 1010 to 2114 is the same to the bit, and what did move lies in x 1250 to 2164, z 1301 to 2107. The ground rose by up to 113 m there, where the flow fills the old gully, and fell nowhere. No landmark, title view or bay stands in it.

**What it cost.** Against v11.492, on a busy machine, so times are the processor's and rough; what the GPU is asked is counted, and is exact.

| | before | now |
|---|---|---|
| a frame 300 m off, high tier: draws, triangles | 193, 2.22M | 207, 2.23M |
| near the wall, high | 230, 2.02M | 236, 2.01M |
| on the head, high | 304, 1.70M | 298, 1.68M |
| the same three, low tier | 142, 807k / 164, 834k / 228, 769k | 155, 896k / 161, 869k / 192, 800k |
| a cell made at the head, high / low | 144 / 115 ms | 196 / 165 ms |
| a cell made at the root | 69 / 52 ms | 72 / 57 ms |
| one `sample()` on the head, and beside it | 2.8, 3.8 µs | 3.9, 4.2 µs |
| `sample()` anywhere else | 1.94 to 2.25 µs | 1.90 to 2.11 µs |
| the world's load | 1.07 s | 1.00 s (no change that can be told from noise) |
| sent to the GPU at the start, high / low | 67.7 / 36.4 MB | 68.2 / 36.9 MB |
| the creatures' frame at the wall, under water | 1.41 ms, one in twenty over 2.3 | 2.15 ms, one in twenty over 5.3 |
| the creatures' frame in the forest, which has no columns | 1.60 ms | 1.72 ms, the simulation the same to the bit |

The two that went up are the cells at the head, by a third to two fifths (nine or so cells in the whole world, made in small steps over many frames), and the creatures' frame at the wall, by half. The second was two and a half times until it was asked once, by squares of 6 m, how high the columns round a place stand (`ccHigh`): most of a thousand creatures there are far from any.

The ten kept places pass `gpu.js --check` on the high tier, every count within 10% of `test/gpu.json`; five of the ten, `canopy`, `forest`, `atoll`, `open` and `peak`, are the same to the last draw. On the low tier, side by side with the version before: no count is up by more than a tenth (`high`: 20 draws to 22, 4% more triangles), and the same five are the same. No new program is compiled, and nothing at first sight.

**Found on the way.**

- Side faces that are hexagons' are thin, and thin faces glitter: past a kilometre and a half a column is under two pixels wide, and all of them together looked like static and put the kept place `high` over its 10%. Merged into their blocks they are both cheap and still.
- A mean colour is not a mean look: blocks with exactly the columns' average colour came out ten levels lighter under the dark line than the columns they stand for, in the game at that distance, and had to be darkened by a sixth (`CCM.fold`).
- `region.js` is loaded without `columns.js` by a dozen tests and tools. The rule for the bend was first written with the drawing, and `sample()` asks for it; it lives with the plan now.
- "The same" is only as good as where it was asked. The quicker way for a body to meet the columns was tried on 150,000 bodies and never differed; the simulation did. The bodies had all been put along the walls, and none before the head, where the fallen lengths lie. Asked over all of it, 400,000 times, one differs: a body 12 m across, for which the quick way is not meant.
- What a wood's rule says of a place also colours its turf (`_wd.site`). Kept from the trees one way, the rim went grey; the trees are now taken off after the turf has been told.

**Joined with the bodies** (v11.487 to this, 1 Jan 2027). A dead body, its arms, a scrap of it and a sleeper's slope ask for the floor at their own height now (`floorAt`), as everything that lives already did here: by the old question the wall's top, 50 m up, was the ground beside it, and three bodies of five thrown at the wall were set on the turf. And one fault of v11.487's own came out at this wall: what a body is held off sideways by counted as what it lies on, and since the way down of a wave is not given to what lies on the ground, every wave took a light body a little higher, 8 m in half a minute. Only what pushes it up is ground now. `test/columns.js` part 9 throws five bodies at the wall and holds both.

A cell's stations, where quills hang in a stand, were weighed by the ground too, and it does not know the columns: five quills stood in the rock, 3 m over their floor for the 4.5 they want. A spot with a column over it is passed over now (`ccOn`, chunks.js). `test/plumb.js` found it, when it was run over what the columns had been joined with.

**Changed in an old test.** `test/region.js` asks one of its checks, the highest record's own, with the columns off (`CC.on`), as it already does for the reef, the old shore and the new lava: a flow that fills a valley stands higher than the record of the ground it filled. `test/columns.js` holds the ground there instead.

**Checked:** `test/columns.js`, new. Its eight parts: off, the ground is what it was; the top runs back into the land with no edge; the ground and the drawn columns agree; nothing hangs, the fallen lengths too; the same whoever asks first; no body gets into a column, and one that walks can climb out of the sea; the cave; what grows. On both tiers also: region, records, cells, basalt, farlod, landrock, coral, young, ground, steer, hold, player, fly, woodfar, above, creative. On the high tier: age, flows, shelf, wcache, rock, rockfoam, horizon, lavafalls, oldshore, block, small, great, stack, rim, seat, reach, zones, sea, hue, spread, forms, tier, maps, sanded, step, senses, drifters, combat, grove, woodform, census; lint, types, one scope. `physics` has one check that is a time limit, "20 rigged creatures under 4 ms": on this busy machine it failed two times in three for the version before and two in three for this one, in turns; all its others pass. `horizon` on the low tier fails four checks, the same four as the version before; it is not run there.

Looked at, in stills: from 3 km, 1.5 km, 300 m, the air, the wall from both sides, the walk from its root and from the head, the inland end, under water at the wall and the foot, the cave from outside, from inside looking out and looking in, the bent side, dusk, a gale; on the low tier four of these.

**Not checked:** played by hand; frames a second and the GPU's own time, which a session cannot measure; sound; the whole suite, which is CI's. Known, and left: at dusk a face turned to the low sun is lit orange though its neighbour stands in the way, as everywhere in the game; the undersides of the cave's roof look a little olive, the ground's light; a few columns are tinted with rust, and on the low tier, under water, one of them stands out brown among the green; a few green pixels can show at the waterline from 1.4 to 1.65 km, the rock seen through thin water.

**Unseen, ask in this order:** type each in the preview's console; all are noon, and the ones that end in 214 at low water.

1. From the water, 300 m off: `at(2310,8,2010,0.927,0.03,34)`; then from 1.5 km: `at(3152,8,2607,0.925,0.03,34)`. Is it known at once for what it is?
2. The cave, from outside at low water, then swim in: `at(2071,1.5,1829,0.826,0.05,214)`; from inside its mouth, `at(2046,1.5,1806,0.826,0.02,214)`. Is it big enough, and is it too dark?
3. The walk: out along the top from the root, `at(1600,62,1440,-2.3,-0.12,34)`, and looking back from the head, `at(1950,49,1700,0.95,-0.06,34)`. Does the turf's edge look right?
4. Under water, the wall and what fell: `at(2085,-12,1840,0.95,0.05,34)`. Is that where the columns should end, in sand?
5. The side where they bend: `at(2010,8,1470,2.0,0.14,34)`. Bent enough, or too much?
6. Then: is one such place enough for the world?
