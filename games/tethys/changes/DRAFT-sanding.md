## v11.NNN — Sand against the rocks (30 Dec 2026)

**Now:** loose rock lies in the ground, not on it. The sand rises against each boulder in a smooth, uneven bank, with a trough and a lip on the side the current meets and a longer tail behind; silt lies on its flat faces, and a few cut stones of its own rock at its foot (`src/sanded.js`; the knobs are `SND`: height `h`, width `w`, silt `dust`, grit `grit`, how much on land `land`). On land it is only soil gathered on the upper side. No rock was moved. Ask the person: is it enough, or should the sand come higher; and is the silt on the flat faces right, or were the rocks better all black.

**Why.** The person, 30 Dec 2026: *"Seeing a perfectly clean divide between the rocks and the ground looks a little odd, but the rocks placement is great"*; the rocks under water *"look much better, but also lack the kind of 'sanded' look on the ground that you'd expect."*

**What it is.** ROCKS.md, "The bank", has the causes, from photographs of the sea floor, NOAA's dives off American Samoa among them. The bank is ground: it is smooth, in the colour the ground has just there, and drawn with it. What is on the rock is cut: a face takes the silt whole and in one colour, or not at all. It is there only where the ground is loose, so not on bare lava, a wall or the living reef, and low in the breakers. Boulders, the blocks fallen at a wall's foot and the reefs' structures have it; the coral does not yet (ROCKS.md says how to give it to something else).

**Found on the way.**

- On land the same bank as under water read as a pale ring round every boulder, a sticker. It is a fifth of that now, and the rest is what a slope brings down.
- Silt laid a hair over each face left dark cracks between two faces. It is moved out from the rock's middle instead, so two faces still meet.
- Tried by reckoning and left: a finer ground there (its 1.1 m is too coarse for a stone's foot, and it would move what grows and walks on it).

**What it cost.** At the person's spot (`at(-20105,-36.1,8704,-0.11,-0.42,34)`) 171 draws before and after, triangles 1.34M → 1.38M, vertices 4.03M → 4.16M, bytes uploaded a frame the same, no program compiled at first sight; 3.8 MB more in buffers at the load. A cell's bank is 2,000 to 10,000 triangles where there are rocks, 17,000 in the stoniest looked at (142 rocks), next to none elsewhere. Building a cell takes longer where there are rocks: 83 → 100 ms at that spot, 158 → 203 in the first bay, 150 → 207 in the stoniest (the best of three, a noisy machine); it is cut in small steps, under 1 ms each but the last; the longest step of a whole cell was 2.0 → 4.5, 7.1 → 8.0 and 5.0 → 5.3 ms.

**Checked:** `test/sanded.js`, new, on both tiers; `ground` (which now reads the ground's own triangles, not the banks on the end of the same mesh), `cells` and `origins` (a cell's own numbers may reach 10 m past its edge: a rock at the edge has its bank round it), `seat`, `rock`, `probe`, `coral`, `small`, `great`, `young`, `rec`, `farlod`, `lint`; `check:quick` and the build. Looked at in this session: the person's spot, two views close to its rocks, the first bay, the black shore, old land, by day, on both tiers.

**Unseen, ask in this order:** how it reads in motion and with the lamp at night; small animals at a rock's very foot, which stand on the ground under the bank and so wade in it (it is rarely over a metre high, and only there); the first bay's rocks among the coral.
