## v11.NNN — Rust gardens below the chimneys: the first one (1 Jan 2027)

**Now:** at (-15984, 23792), 81 to 98 m down on m171's south-west side, just below the rust chimneys and beside them, rust lies on the black lava in soft patches that hang down the slope: orange to yellow where it is thick, dark and thin at the edges, where the black shows through in streaks. It is swollen into low folds and a few steps. Five small clumps of knobs stand along the lines it comes from, to the knee or the waist: chimneys that never grew. From 40 m it is a warm patch on a dark slope; follow it up and you are at the chimneys. This is one garden, to be looked at before there are more.

**Why.** The person, 1 Jan 2027: *"Rust chimneys and gardens down sound awesome. Go right ahead with 1-4."* This is the third of the four.

**The cause.** The same heat. Under the chimneys the crack that feeds them splits as it goes down the flank, into three short tears side by side. The water in them has lost its warmth on the way, comes out too slowly to build a mouth, and rusts where it lies. So the crust is thickest along a tear and in the hollow under it, and hangs downhill from there (region.js `OG`, the rule and the field; garden.js, new, what is seen).

**What is paint and what is cut.** All that is soft is the ground itself, raised, 1.2 m at the most, and painted. Only the knobs are cut. Cushions, ledges, lips and clumps were cut first and thrown out: each lay on the slope like something put there.

**Changed beside it.** No fallen stone and no loose block lies on the crust (chunks.js, far.js): it would have grown over them.

**What moved.** Only the ground there, in x -16010 to -15968, z 23771 to 23817: up 1.2 m at the most, down 0.2 along the tears. Of 30,000 places asked over the whole world in both versions, none.

**What it cost.** Counted at the garden, against the chimneys' branch:

| | before | now |
|---|---|---|
| a frame, high: draws, triangles | 233, 1.54M | 233, 1.54M |
| a frame, low | 158, 919k | 158, 917k |
| bytes sent to the GPU a frame, high / low | 78 / 52 KB | 78 / 52 KB |
| programs made at the boot, high / low | 70 / 69 | 70 / 69 |
| programs made in play on meeting it | 0 | 0 |

726 faces, in the cell's one mesh of rock. The frame draws no more triangles than before, since fewer stones lie there. What is not in these numbers: the ground's shader does more work a pixel where the garden is on the screen, and this machine cannot time a GPU.

**Checked at this stage:** looked at in the real game at 40, 12 and 4 m, from above, from the side, with the chimneys in the same view, after dark and on the low setting. Types and lint.

**Not checked yet:** the tests (this is the picture stage), the load, played by hand, frames a second.
