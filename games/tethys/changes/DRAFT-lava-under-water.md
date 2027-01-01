## v11.NNN — Lava coming out under the sea: one place (1 Jan 2027)

**Now:** at (-16086, 23436), 43 to 60 m down on m171's west side, a heap of black pillows hangs down a steep black flank, and in two or three places at a time it is still growing. A pillow comes out of the end of the one before it, bare and glowing, and in two seconds it has a black skin. The skin splits, a thin line glows in it, orange and then red, and goes dark in seconds; and the next one comes out of its front. A low bank of milky water lies on it and goes with the current. By day it is a dark heap with pale water on it, after dark a small red light on the slope, the only one down there.

**Why.** The person, 1 Jan 2027: *"Go right ahead with 1-4."* This is the fourth of the four kinds of vent, as one place.

**The cause.** An arm of the rift is fed by a wall of melt standing in the crack under it. Most of it never comes up at the top: it breaks out of the side, where the flank falls away steepest and there is least rock to hold it (region.js `LU`, `luPlace`). Under 40 m of water it cannot boil over, so nothing comes up into the air.

**The heap.** 459 old pillows, 0.3 to 1.4 m across, most of them in long strings with a narrow neck between each and the next; 13,723 faces. Nearly half of the larger have a dead crack along the back. 45 more move (pillows.js, new).

**Heat.** It is the water's and nobody's hurt: `tempAt`, and nothing else. `tempAt` answered 27 degrees for everything above 60 m, so it has a case for this place. The sea is 27 there already and no animal is quicker for more, so it changes nothing that one would see.

**Solid.** The old ones over 0.84 m, as rock is. The ones that move too, each a round bar as long and as thick as it is at that moment: under 2 µs for a body that is near, nothing for one that is not.

**What moved.** Only the ground there, in x -16110 to -16054, z 23380 to 23450: up 3.3 m at the most, down 0.3 beside it, and round that by less than 5 cm. Of 30,000 places asked over the whole world in both versions, none.

**What it cost.** Counted at 25 m, against the rust garden's branch:

| | before | now |
|---|---|---|
| a frame, high: draws, triangles | 435, 1.52M | 442, 1.49M |
| a frame, low | 276, 887k | 290, 867k |
| bytes sent to the GPU a frame, high / low | 78 / 52 KB | 119 / 73 KB, but see below |
| programs made at the boot, high / low | 70 / 69 | 70 / 69 |
| programs made in play on meeting it | 0 | 0 |

Fewer triangles, for some 300 fewer things stand there than did: the ground round the heap is bare. Away from it nothing is added: past 190 m the moving ones are not there at all, and no place in test/gpu.json is nearer than 31 km.

**The bytes.** Of the 41 KB more on high, 33,280 B is not the lava's: it is the pool of silt that animals kick up (fx.js `fxPts`, 1,040 grains), sent whole every frame for as long as one grain is afloat. gpu.js takes the animals away and counts at once, and here four grains still hung. The version without the lava had none afloat just then. Counted again eight seconds later the pool is sent in neither, and what is left is the lava's own: 9 KB a frame, the moving pillows' places and colours and the thin lines far off. On low the same: one grain afloat, 14,080 B (440 grains), and 8 KB of the lava's.

**The load.** Once, when the cell is made: the heap is laid in 107 steps and cut in 39 records, with the game going on between them; about 50 ms each in all, no step over 8. Processor time, in fresh processes without a screen, on a busy machine. The moving ones take about 0.05 ms a frame.

**Checked.** test/pillows.js, new, on both settings: where it is and why; no old pillow wider than 1.65 m; each lies on the ground or on another; those that move begin and end out of sight, and in a whole round of nine minutes, asked twenty times a second, none jumps in size, place or heat, nor does a light; the faces; a crack's light is the same from 60 m and from 120; a body is kept out, and a cell being planted is not told of them; the heat is in `tempAt` alone; no name in it is anybody else's.

With it on both settings: vents, block, rock, ground, landrock, seat, rest, census, creative, steer, player, sanded, smoke. On high: lavafalls, basalt, pool, registry, slowbloods, simrand, grazing, physics, snow. flatten --check, check:quick, the build. All pass but these three:

- `sanded` on low: two things on dry land have sand drifted against them, it wants more than five. The same without the lava, and on main at v11.498.
- `physics` and `snow` on high: every check but one time limit in each. Twenty rigged creatures took 4.2 to 7.7 ms a frame (limit 4), the drifting snow 0.65 and 0.75 ms (limit 0.6). The machine ran three times the work it has processors for. The version without the lava, run beside it, is over both limits too: 9.7 ms, and for the snow 0.82 without the lava and 0.77 with it, in the middle of twelve turns each. What CI says of these two is what counts.

Looked at in stills from 60, 25, 8 and 3 m at noon and after dark, and as one pillow comes out of another, twelve pictures half a second apart, on both settings.

**What was wrong in it on the way.** The old pillows were up to 3 m across and read as boulders. The milk was the springs' columns, and hung like a curtain. From far off the light was made up to three times as strong, to be seen; now it is what it is, and from 60 m by day it is a red spot and no more. Where two moving pillows met a red facet showed, for a crack ran round the root. The light jumped some metres when one string ended and the next began.

**Not checked:** played by hand; frames a second and the GPU's own time; the load timed in the game itself; the whole suite, which is CI's.

**Known and left.** With the eye in the milk itself, a fish close by is as milky as what is far behind it. From 60 m by day one sees the milk before the heap. A pillow's first two seconds are one glowing lump. Another such place needs code, not only a line: there is room for one.
