## v11.NNN — Lava coming out under the sea: one place (1 Jan 2027)

**Now:** at (-16086, 23436), 43 to 60 m down on m171's west side, a heap of black pillows hangs down a steep black flank, and in two or three places at a time it is still growing. A pillow swells out of the end of the one before it, in some ten seconds. Its skin is black; where it has split a thin line glows, orange and then red, and goes dark in seconds, and the next one splits out of its front. Over it the water is grey and milky and shakes with the heat. By day it is a dark heap with pale water on it, after dark a small red light on the slope, the only one down there.

**Why.** The person, 1 Jan 2027: *"Go right ahead with 1-4."* This is the fourth of the four kinds of vent, as one place.

**The cause.** An arm of the rift is fed by a wall of melt standing in the crack under it. Most of it never comes up at the top: it breaks out of the side, where the flank falls away steepest and there is least rock to hold it (region.js `LU`, `luPlace`). Under 40 m of water it cannot boil over, so nothing comes up into the air.

**Picture stage.** Nothing is tested yet, and it hurts nobody: it is warm to an animal (`tempAt`) and no more.

**What it costs so far**, at 25 m, against the rust garden's branch:

| | before | now |
|---|---|---|
| a frame, high: draws, triangles | 435, 1.52M | 441, 1.49M |
| a frame, low | 276, 887k | 288, 867k |
| bytes sent to the GPU a frame, high / low | 78 / 52 KB | 117 / 58 KB |
| programs made at the boot, high / low | 70 / 69 | 70 / 69 |
| programs made in play on meeting it | 0 | 0 |

Fewer triangles, for less grows on the bare ground than lies on it now. The pillows that move are 6 KB a frame, and that is all of it on the low setting. The other 33 on the high one are not explained yet: one large upload in the four frames counted would do it. The heap is 12,299 faces in the cell's rock, in 32 records of one to three milliseconds undisturbed (the first, cold, 8) and up to 30 on the busy machine; laying it out is 38 steps, none over 0.6 undisturbed. What moves takes 0.04 ms a frame, and 8 ms once, when one comes within 190 m.
