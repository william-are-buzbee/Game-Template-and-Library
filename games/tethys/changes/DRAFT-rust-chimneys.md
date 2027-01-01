## v11.NNN — Rust chimneys at the reef's foot: the first group (1 Jan 2027)

**Now:** at (-15964, 23786), 70 to 80 m down on m171's south-west side, straight below the hot springs, where the deep reef ends on black lava, a group of rust chimneys (region.js `RV`, the rule and the field; rust.js, new, what is seen; ROCKS.md, "Built: the rust chimneys"). A leader 4.3 m to its highest horn, two lower stands 6 and 7 m from it, and one that fell and lies down the slope in three lengths. Each is a dark lumpy heap with four to six short thick spires growing from it like horns and knobs on its sides, two or three open mouths to a stand and the rest grown shut, and rust runs down from every lip like wax, with black rock between. The leader has a low dark hole in its side, under a brow with rust hanging off it. Dark orange-brown mats lie at their feet, with a bare ring round all of it. The water over them is clear and shimmers, and a few flakes of rust drift in it. No smoke. This is one group, to be looked at before there are more.

**Why.** The person, 1 Jan 2027: *"Rust chimneys and gardens down sound awesome. Go right ahead with 1-4."* This is the second of the four.

**The rule.** The springs' own crack; how deep it opens decides what comes out of it. In the shallows gas, which is the milk; under 60 m the sea holds the gas in, and what seeps out is warm water with iron in it, which rusts where it meets the sea.

**Changed beside it.** The white and yellow sulphur tufts (flora.js `mat`) begin at 0.3 of heat, not 0.18, so that they do not grow on iron. The bubbling heard over warm ground (audio.js) fades out from 40 to 60 m down: nothing bubbles here. The old black chimney, its smoke and its light are out of the code (flora.js `chimney`, chunks.js `addPlume`, `addLight`); they had grown nowhere since v11.280.

**What moved.** Only the ground about them, by 0.2 m up at the most, in x -15994 to -15937, z 23758 to 23812: 60,000 places asked in both versions, half over the whole world, and none of the world's half did. The deep reef lost 80 of some 5,270 m² within 60 m.

**What it cost.** Counted at the group, 12 m off, against the branch it stands on; the counts are exact, the times from a busy machine.

| | before | now |
|---|---|---|
| a frame, high: draws, triangles | 232, 1.44M | 234, 1.44M |
| a frame, low | 150, 901k | 151, 899k |
| bytes sent to the GPU a frame, high / low | 78 / 52 KB | 78 / 52 KB |
| programs made at the boot, high / low | 68 / 67 | 70 / 69 |
| programs made in play on meeting them | 0 | 0 |
| the rule, at the world's load (both kinds of vent) | 19 ms | 19 ms |
| a point of the world asked, over the whole of it | 1.5 µs | 1.5 µs |
| the making of the one cell they stand in, in slices | 152 ms | 163 ms, the largest slice 7 |

2,914 faces in all, in the cell's one mesh of rock. The two draws are the water that bends and the flakes; the low setting has the flakes only.

The ten kept places (test/gpu.json, counted again) draw what they drew to the last number; at the boot two programs more, 68 to 70.

**Checked.** test/vents.js, 15 checks of theirs beside the springs' 16: one group by the crack's own rule, and five it would allow, its depth, its heat under 0.3 and without an edge, no coral and no lime on it, found again the same, gone when the volcano is dead or with either switch; each stand cut the same whichever is asked first, its height, its foot in the ground, no gap and no open bottom from 6,953 looks all round, every open mouth dark, no two alike and level from anywhere, the mats about their feet only. On both tiers: vents, ground, rock, region, map, seahue, block, basalt, clip, census, hue, seat, plumb, small, smoke. On the high one: types, lint, columns, above, coral, skyunder, earth, maps, origins, forms, canyon, stack, rim, oldshore, slowbloods, combat, audio, flowers, spread, variety, registry, cells, pool, lavafalls, landrock, wcache, zones, ledger; flatten `--check`. Snow missed its clock once and met it the second time. One fails, and not by this: physics, its clock (20 rigged creatures under 4 ms a frame; 4.8 to 5.7 here), on a machine with four times the work it has cores for: the version before misses it there as well.

**No faces in them.** With every mouth open, two of a size side by side made eyes, and from above one stand was an owl. Of two alike that can be seen together one is shut now; from 217 ways round each stand there were 52 such pairs, and there are none.

**Found by the new test, and mended.** Faces in the folds of a spire were turned one at a time, so a sliver could turn its back, and the water was to be seen through the necks of some spires. A band is turned as one now.

**Not checked:** played by hand; frames a second and the GPU's own time; the sound; the whole suite, which is CI's.

**Known, and left.**

- From 12 m the fallen one is lost in the dark, and from 40 m the colour is: what is seen there is the outline.
- After dark the lips are pale brown, which is what blue light makes of rust.

**The other groups, not built.** The rule lets a group stand in five places, this one and four more: the other side of this volcano, both sides of m165, and the south of m168. The sixth place its crack reaches is a wall of 71 degrees, and nothing stands on more than 40 (`RV.steep`, chosen by building the group on even slopes of 30 to 55). Where they are is in BACKLOG.md; they wait for the person.
