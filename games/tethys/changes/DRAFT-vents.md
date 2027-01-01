## v11.NNN — A live volcano under the sea: hot springs, rust chimneys and a rust garden (1 January 2027)

### Hot springs by the shore

**Now:** off the south-west shore of m171, the youngest live volcano, at (-15883, 23646), hot springs come up through the lava 8 to 28 m down (region.js `VT`, the rule and the field; vents.js, new, what is seen; ROCKS.md, "Built: the hot springs"). From the air, three pale turquoise places on the dark sea, each trailing away down the current; from a boat's height only the steam where the same crack comes ashore, and the pale water from some 100 m; under water, white columns from the floor to the surface, lines of smaller ones between, bubbles in strings, and on black rock with no coral on it white sheets, yellow about low stepped mouths. Nothing harms anybody yet and no animal is new. Ask the person: is it known for a hot spring from the air, does one want to swim to it, and is the crust's colour right.

**Why.** The person, 1 Jan 2027: *"As for the vents discussion, hot springs make the most sense I agree for visibility. Rust chimneys and gardens down sound awesome. Go right ahead with 1-4."* This is the first of the four.

**What it is.**

- **Its cause, and the rule.** The heat field had been 0 everywhere since v11.280. It is given back where three things meet: magma near (a bell 3 km wide about a live volcano's middle), a fresh way up (the rift arm its last lava came by: whole under 30 years, nothing past 125) and sea water 4 to 30 m deep over it. Of three live volcanoes one has all three, on one arm. Nobody picked the place; the next kinds of vent will read the same field.
- **Cracks, then mouths.** One crack in line with the rift and four short ones beside it, 27 mouths on them, strongest at a crack's middle. Three are great, and only their milk reaches the surface.
- **The milk on the sea is the sea's own colour,** worked out with the rest of its light: no sheet laid over it, so no edge to it. It is duller than the water round it where the sky is mirrored, because gas coming up breaks the face.
- **One flow** moves the columns, the bubbles and the trails: the steady current, the tide's stream, the wind on the top. They turn with the tide.
- **The ground goes by its heat,** from the outside in: reef, bare black lava, white sheets, dull yellow and rust at the mouths. All of that is the ground's own colour, with a soft ragged edge and nothing lying on it. The reef lost about a twentieth of its cover within 300 m (2,065 places with coral on them to 1,961).
- **Only the mouths are cut:** a low stepped cone round a dark throat, and shelves lapping out from it, 9 to 12 pieces at a great one and 1 to 3 at another. No face of them looks down.

**What was there already, unused since v11.280.**

- *Redone:* the bright yellow patches painted on the ground (now white sheets, and dull yellow and rust at the mouths).
- *Dropped:* the brown water over heat (a smoker's, and these are not smokers).
- *Used as they are:* the sound of bubbling, and the marine snow's answer to heat.
- *Kept for the deep stages, and not seen here:* the chimney with its plume of grey points, the tube plumes, the hair, the mats in tufts, the limpet, and the basker. All are held below 60 m now.

**What the heat does by itself to what lives there.** Three cinders come, by their own row (heat of 0.06 and up), and nothing else does. The basker would have had a tenth of an animal at 24 m down; its row is now the deep's, below 60 m, so it has none. An arrow's body is not warmed: above 60 m the sea's temperature is one number, 27 degrees, over a mouth and off it.

**What moved.** Only that shore. 60,000 places asked in both versions, half over the whole world: all that changed lie in x -15974 to -15799, z 23546 to 23744, and none of the world's half did. The ground itself by 0.2 m up and 0.6 m down at the most.

**What it cost.** What the GPU is asked is counted, and is exact; the times were taken on a busy machine.

| | before | now |
|---|---|---|
| a frame under water among them, high: draws, triangles | 240, 1.20M | 228, 1.14M |
| from the air over the sea, 120 m up, high | 241, 1.78M | 231, 1.76M |
| under water, low | 146, 592k | 132, 570k |
| bytes sent to the GPU a frame: under water high, from the air, under water low | 78, 55, 52 KB | 110, 55, 66 KB |
| programs made at the boot, high / low | 65 / 64 | 68 / 67 |
| programs made in play on meeting them | 0 | 0 |
| the world's load | 2.69 s | 2.82 s |
| a point of the world asked, over the whole of it | 1.76 µs | 1.77 µs |
| added to the making of a cell there (four have them), in slices | | up to 20 ms, and 1,300 to 5,200 triangles of ground |

Counted again on the springs as they are now, against the branch they stand on. It draws less because the coral that stood there is gone. The bytes are up by more than a tenth under water, and not by the springs, which send none (their water and steam move in the shader): other animals come in place of the coral's, and a kind of schooling fish more in sight sends its own 32 KB. The ten kept places (test/gpu.json, kept again here) draw what they drew: one uniform more a frame in each, and three more programs at the boot, 65 to 68.

**Checked.** test/vents.js, new (16 checks: one place and no other, the mouths' depth and lines, the field without an edge, no coral and no lime, the same twice, nothing with the switch off; a mouth built at each, none looking down or standing over a metre, every throat dark, the ground carrying its heat). On both tiers: ground, rock, region, map, seahue, block, basalt, clip, census. On the high one: types, lint, columns, above, coral, hue, skyunder, earth, maps. Snow runs through but for its clock (under 0.6 ms a frame), which the version before misses as well on a machine this busy.

**Not checked:** played by hand; frames a second and the GPU's own time; the sound; the whole suite, which is CI's.

**Known, and left.**

- From low over the sea at 500 m the milk cannot be seen, only the steam on the shore. It lies flat, at half a degree, and is thinner than a line of the picture.
- Under 15 m of green water the dull yellow is olive.
- At slack water the trails shrink to spots, for there is no flow to draw them out.

### Rust chimneys at the reef's foot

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

### A rust garden below them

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

**Checked.** test/vents.js, seven checks of its own beside the springs' and the chimneys': the ground comes through the crust nowhere; what one stands on is what one sees; every lip 0.08 m or more and none straight for long; no hole in the thick of it; the same whichever piece is asked first; nothing raised anywhere else. With it on both settings: block, rock, ground, landrock, seat, census, creative, rest and sanded; on the high one grazing and steer; types, lint, one name once, `check:quick`; every shader compiled on both settings and no `if` in one that would be run both ways (flatten). `sanded` fails on the low setting, with this or without: it asks for more than five banks of sand on dry land and finds two, and so it does at v11.498. What was wrong in it on the way: gaps in the thick rust, where a piece or two stood off by themselves and the black showed through (now a group of four or fewer with rust all round it is filled); lips of a centimetre that were only a line; and a dark red band where the crust is steep, for it was coloured as a lip.

Looked at in stills at noon and after dark, on both settings, from 150, 80, 40, 12, 4 and 2 m and from above; in pairs half a metre apart from 80 and 150 m, for crawling, and there is none; and a stone, a grazer and the arrow lying on it, from the side at 3 m.

**Not checked:** played by hand; frames a second and the GPU's own time; the load timed in the game itself; the whole suite, which is CI's.

**Known and left.** From 80 m on it is green and no longer rust: that much water takes the red out of anything. On the steepest parts a long animal's nose or tail is off the crust, as on any round ground. The knobs are rock to whatever lies down there, so an animal can come to rest against one or on it.
