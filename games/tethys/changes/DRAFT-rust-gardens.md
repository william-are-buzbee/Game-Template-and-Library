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

10,342 faces, in the cell's one mesh of rock. The ground's shader is the one it was, letter for letter: there is no paint in it for the garden. What the garden adds is work once, when its cell is loaded: 114 pieces, with the game going on between them. Cut in ten fresh processes without a screen, each piece's least of the ten: 58 ms in all, the longest 2.6. The machine was busy all the while, some twelve programs on four processors, and as it came, one process took 130 to 200 ms and its longest piece 9 to 19; a piece's middle of the ten was 7.1 at the longest. So the long ones are the machine and code running for the first time, and not the piece. (The version before this one, by the same measure: 62 and 5.2, as it came 138 to 237 and 11 to 22.) Not timed in the game itself.

**You stand on what you see.** The ground there is the crust's own top, for whatever walks, lies or swims down on it, and for what hangs over it: to within 0.1 m everywhere but at a lip's very edge.
