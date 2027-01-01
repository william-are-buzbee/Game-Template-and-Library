## v11.NNN — Rust gardens below the chimneys: the first one (1 Jan 2027)

**Now:** at (-15984, 23792), 81 to 98 m down on m171's south-west side, just below the rust chimneys and beside them, a crust of rust lies on the black lava in five ragged tongues that hang down the slope. It is cut into flat pieces, each one colour, from dull yellow where it is thick to dark rust at the edge, where it breaks up and the black shows through. It has run downhill in rounded lobes that lap over each other like wax. Nine small clumps of knobs stand in the thick of it, to the knee or the waist, some only just through: chimneys that never grew. From 40 m it is a warm patch on a dark slope; follow it up and you are at the chimneys. This is one garden, to be looked at before there are more.

**Why.** The person, 1 Jan 2027: *"Rust chimneys and gardens down sound awesome. Go right ahead with 1-4."* This is the third of the four.

**The cause.** The same heat. Under the chimneys the crack that feeds them splits as it goes down the flank, into three short tears side by side. The water in them has lost its warmth on the way, comes out too slowly to build a mouth, and rusts where it lies. So the crust is thickest along a tear and in the hollow under it, and hangs downhill from there (region.js `OG`, the rule and the field; garden.js, new, what is seen).

**What is ground and what is cut.** The ground under it is raised, 1.2 m at the most. All that is seen of the crust lies on that, and is cut. The first version was painted on the ground, with colours that faded into each other, and it looked out of focus; the reef's mats had the same trouble once and the same cure.

**Changed beside it.** No fallen stone and no loose block lies on the crust (chunks.js, far.js): it would have grown over them.

**What moved.** Only the ground there, in x -16010 to -15968, z 23771 to 23817: up 1.2 m at the most, down 0.2 along the tears. Of 30,000 places asked over the whole world in both versions, none.

**What it cost.** Counted at the garden, with the chimneys in view, against the chimneys' branch:

| | before | now |
|---|---|---|
| a frame, high: draws, triangles | 233, 1.54M | 233, 1.55M |
| a frame, low | 158, 919k | 158, 927k |
| bytes sent to the GPU a frame, high / low | 78 / 52 KB | 78 / 52 KB |
| programs made at the boot, high / low | 70 / 69 | 70 / 69 |
| programs made in play on meeting it | 0 | 0 |

10,798 faces, in the cell's one mesh of rock. The ground's shader is the one it was, letter for letter: there is no paint in it for the garden any more. What the garden adds is work once, when its cell is loaded: some 140 to 200 ms of it in a test without a screen, on a busy machine, cut in 115 pieces, the longest 11 to 21 ms, with the game going on between them, and some 20 ms before those to lay them out (the chimneys beside it: 25 to 35 ms in four pieces, the longest 9 to 20). Not timed in the game itself.

**Checked at this stage:** looked at in the real game at 40, 12, 4 and 2 m, from above, with the chimneys in the same view, after dark and on the low setting; two frames half a metre apart at 40 m, for crawling. Types and lint; the tests of the vents (high and low), the blocks and the rocks (high); no shader has an `if` flattened on Windows (test/flatten.js).

**Not checked yet:** the other tests (this is the picture stage), the load in the game, played by hand, frames a second. Nothing stands on the crust: what walks or lies on the bottom there stands on the ground under it, up to 0.7 m down.
