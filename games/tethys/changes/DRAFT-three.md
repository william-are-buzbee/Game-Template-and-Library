## v11.NNN — A live volcano under the sea, the wound shell, and the hingeshells in closed plates (2 January 2027)

**Now:** three pieces of work in one version, because the person asked for fewer pull requests (*"I am always open to fewer PRs if possible as well. They take a long time to land on git and go through our checks"*, 2 Jan 2027). They were made and tested one on another, and each has its part below: hot springs, rust chimneys, a rust garden and growing lava on the youngest live volcano; the ortho, the plumb and the quill under a shell with one ridge wound round it, and a new animal, the gleaner; all seventeen hingeshells drawn again, with nothing on them that opens.

### Part 1: a live volcano under the sea

#### Hot springs by the shore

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

#### Rust chimneys at the reef's foot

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

#### A rust garden below them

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

#### Lava coming out under the sea, in one place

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

### Part 2: the wound shell, and the gleaner

**Now:** the ortho, the plumb and the quill carry a shell with one ridge wound round it, and are drawn again under it. The ortho is 8.5 m long, the plumb 13 and the quill 2.4. A new ringmouth lives on the reefs: the gleaner, 1.4 m and 43 kg, which eats what is left and what has died, in three forms.

The person, 1 January, on the sheet of the arrows: *"the shell looks just insanely good. we need something like that"*; on the shells' own sheet: *"I love the shell and the cousin and I especially love everything that isn't the old ortho and old stuff. I really really enjoy both the plain and rimmed cousins, I think they could both work as variants including ones WITH the spikey arm pieces. I dont even need to see it, I'm sold"*. On the sizes: *"That proposed size change looks good to me."*

| | the old body | now |
|---|---|---|
| ortho | 10.8 m, 6.2 t, 8.9 m/s, mouth 40 cm | 8.5 m, 3.25 t, 9.4 m/s, mouth 32 cm |
| plumb | 20.1 m, 17.3 t, 11.5 m/s, mouth 54 cm | 13 m, 5.1 t, 11.5 m/s, mouth 31 cm |
| quill | 4.7 m, 170 kg, 6.5 m/s, mouth 12 cm | 2.4 m, 33 kg, 5.9 m/s, mouth 6 cm |
| gleaner | | 1.4 m, 43 kg, 3.5 m/s, 5.9 in fright, mouth 7 cm |

**The shell** is one style of the spec's shell part, `wound`, made by its numbers and by no animal's name: how long, how wide at the mouth and the tip, how many turns, how high the ridge and how far it leans, how far the whole tube corkscrews. Under the ridge runs the dark line. The ortho's is a twisted horn, the plumb's nearly straight, the quill's slim. The gleaner's is not wound: three ribs of bone along a soft body (`keels`), with a rim round the back of the head in two of its forms.

**What each part is for.** The ridge stiffens the tube, as a corrugated sheet is stiffer than a flat one, so the shell can be thin and light. The ortho's two long arms shut together are its spear, and how you tell what it means to do (`BEHAVIOUR.md` §3c); the two short thick ones hold what is caught at the mouth, and two fingers turn it. The gleaner picks with two arms and holds on with two, and two small ones feed the mouth; its soft body draws in between the ribs, and the rim stands over the gaps. In the spiked form the two lower ribs run on into long clawed arms.

**The gleaner** (`creatures_defs.js`, the last row of `SPAWN`, so that old saves keep their counts). By day it lies among the rock. From dusk it swims a hand over the ground, and it smells a carcass from 90 m and comes to it. When a hunter is near it stops and draws in, and goes when the hunter is close. Eels, lurkers and crushers eat it. Half are plain, three in ten rimmed, two in ten spiked. Its word: one who goes over the field after the reapers and takes what they left.

**What they eat, gone over again with the small fish at their new weights.** A ringmouth takes whole what is under 0.12 of its own weight.
- An ortho takes needles, darters and pickers whole and tears at grazers. At 3.25 t it takes an arrow whole too. What a pack hunts goes by its share of an ortho's weight (`MEAL.risk`), not by its kind, so an arrow is food to them at any size.
- A plumb takes darters, needles, flickers, sifters and arrows whole, and tears at hoses, eels, watchers and grazers, as before.
- A quill takes flickers and darters whole, and tears at needles. A needle is 28% of its weight, which is what it was of the old quill's before either was drawn again.

**How the orthos hunt** did not change, but their distances did: where a pack closes its ring, where a feint shuts its arms and how fast it goes round you are in an ortho's own lengths now. In metres, the shorter animal closed early and struck 2 to 5 seconds sooner.

**Where they can be hit.** A capsule could not follow a taper, so there are three along each shell for two, and the head's own. A quill was seen caught where two parts meet and held by the farther one. That hold was right: a claw had shut on each of the two at once, and the check read the pair as one. It asks each claw now, and each is on what it holds.

**The arms** stand no farther than 52° out from straight ahead on any of the three as it turns on prey beside it. `test/arms.js` asks that as an angle, and not only as so much past where they lie at rest, so a later body cannot loosen it by lying flat.

**Plumbs stand by lower walls.** A shorter one needs less water over it, so there are walls it can hang at that the old one could not.

**A stand of quills is not put inside a basalt column.** A cell knew its ground and not the columns on it, and by the column coast five quills hung in the rock. Such a spot is passed over (`ccOn`).

**A body lies on the ground it stopped on.** How high an animal rests was read where its resting place was, and it counts as there from a metre and a half away. So on a slope one in three of them slept over the ground and not on it, most by a few centimetres and a wedge or a watcher by more than half a metre. In a hollow the other thing went wrong, and a lash's nose or tail was up to 0.7 m in the ground. The height is read where the body comes to rest now, and over a hollow it lies as much higher as keeps its nose and its tail 6 cm out (`lieOver`, creatures_ai.js). Of some 330 put down on slopes, 118 hung over the ground by 2 cm or more and 2 do; 15 had an end in it and 3 do. The two lean on a rock, and the three are lashes under one, which holds them down: a lash looks for cover by its girth and not by its length. On flat ground nothing lies higher than it did. A body at rest keeps still, 0.05 mm a step at most over 30 s. One that is pushed as it sleeps is laid again once it is a centimetre from where it lay; to v11.497 it kept the lie of the place it was pushed from, up to 12° off the ground and its nose 0.3 m in it. It is asked while a body settles, 0.3 µs a step, and never of a still one. `test/rest.js` asks for it, and of both ends of a body now (of the nose alone to then, and of a small body half a metre out before it, where it has no nose).

**In the creator** the gleaner's body takes a knot like any other: put one in on its back, and fatten or thin it there (`girth`). The ribs follow.

**What it cost**, processor time, this beside the branch under it, the middle of three runs:

| | before | now |
|---|---|---|
| one body's pose and arms, a step: ortho, plumb, quill | 239, 285, 290 µs | 142, 158, 102 µs |
| the same, a gleaner | | 160 µs |
| a whole step with five orthos about you | 0.46 ms | 0.40 ms |
| a whole step with twenty gleaners at one carcass | | 1.5 ms (twenty scuttles: 0.3) |
| building one: ortho, plumb, quill | 1.7, 2.5, 1.8 ms | 4.1, 4.0, 3.0 ms |
| the same, a gleaner | | 3.4 ms |
| the first of each in a game | 2 to 3 ms | 11, 11, 6, 12 ms |

Fewer arms, so a step is cheaper. A build is dearer because each is built twice, near and far, and the shell has more faces. Twenty gleaners are more than should ever meet: a cell of reef holds two or three. What a frame asks of the GPU (`test/gpu.js`, ten places, against the small fish's tree): draws from 15 fewer (the canopy) to 12 more (the coast), triangles within 0.6 % but for the high view's 4 % more, which was not traced. 8.8 KB more go to buffers a frame at nine of the ten, and that is the arrow's new arms, whose first body this branch stands on and which are in these counts; the forest's 36 KB more were not traced. The load: 40 draws and 0.6 MB of buffers more. All the creatures' work in a frame (`BASE=… node test/frames.js`, best of three, on a busy machine): ×1.04 in the weed and ×1.04 on the reef, with 17 and 15 more animals there.

**From afar** each is built a second time with a third of the faces, as the arrow is.

| | ortho | plumb | quill | gleaner |
|---|---|---|---|---|
| faces near / far | 1,183 / 431 | 1,359 / 549 | 933 / 388 | 1,264 / 398 |

**Old saves.** An ortho, plumb or quill saved in a line or the creator keeps the body it was saved with, old shell and eight arms and all (`test/oldshells.js`). Wild ones are the new kind.

**Tests changed, and why.** None asks less.
- `orthos.js`: what was written in metres for an animal of 8 or 11 m is in its own lengths, the same numbers for the old one.
- `plumb.js`: a body more than 360 m from the player is only moved as far as it is drawn, and the check at 420 m was of that. It is at 300 m.
- `arms.js`: the absolute angle above, added. An ortho's six arms round an arrow stand 0.56 m apart where eight on a longer body stood farther.
- `weapons.js`: a hold is measured for each claw. Of twenty rams, each of another seed, one stays on, before and after: five are asked, and four must throw it.
- `creator.js`: the old rings of eight are asked of the old specs, and the new ones of the new.
- `player.js`: gleaners are edible, and the eel it watches took one of them first: they are moved out of its way like its other food. And the list of species seen is asked with what the run has met set aside: a hose that had swum by was not seen a second time.
- `clock.js`: a resting body's shifts are asked each for itself, a whole step from where the body is. It was how far its spot had gone from the minute's first, which luck could leave short.
- `ringmouths.js`, `spine.js`: the gleaner's row, and the new lengths.

### Part 3: the hingeshells in closed plates

**Now:** all seventeen hingeshells are drawn again. Each is a smooth shield for a head and a row of stiff arched plates behind it, every plate lying over the front of the next with a dark line under its edge. Nothing on them opens. The scuttle is the umbrella the person picked: two rings of eight leaves on a stalk over a soft body, which come down when it is frightened. Most are shorter and lighter. They hunt more slowly, and what they hunt still does not get away.

| | the old body | now | |
|---|---|---|---|
| sickle | 12.7 m, 30 t, 8.5 m/s | 8.3 m, 6.4 t, 8.6 | two long blades, folded |
| lash | 11.4 m, 5.8 t, 7.7 | 7.9 m, 0.68 t, 7.6 | trails two whips |
| tread | 17.2 m, 137 t, 0.9 | 17.1 m, 151 t, 0.9 | a row of eyes under its brow |
| hood | 6.5 m, 1.8 t, 7.1 | 4.0 m, 1.2 t, 4.8 | a shield with two horns behind |
| hose | 4.5 m, 0.96 t, 6.5 | 2.4 m, 50 kg, 4.4 | its mouth on a ringed hose |
| relict | 12.2 m, 8.8 t, 8.6 | 7.9 m, 4.4 t, 3.8 | the hose's pale relative, no arms |
| comb | 17.9 m, 32 t, 1.8 | 12.8 m, 4.0 t, 1.7 | two combs held out, long paddles |
| sifter | 0.60 m, 2.8 kg, 1.3 | 0.57 m, 1.3 kg, 1.4 | the same in one piece |
| ram | 11.0 m, 37 t, 10 | 6.4 m, 9.2 t, 6.9 | one thick curved front |
| scuttle | 2.0 m, 590 kg, 2.3 | 1.2 m, 100 kg, 1.5 | the umbrella |
| wedge | 1.9 m, 610 kg, 1.8 | 0.9 m, 47 kg, 1.1 | low, flat to the surf's rock |
| plough | 3.1 m, 1.9 t, 2.4 | 1.8 m, 230 kg, 1.9 | a wedge that turns the sand |
| cinder | 2.3 m, 630 kg, 2.8 | 1.2 m, 100 kg, 2.1 | scabbed by the vents |
| trap | 4.8 m, 4.4 t | 3.0 m, 1.0 t | in the sand, eyes and claws out |
| hook | 5.5 m, 1.1 t, 5.6 | 3.2 m, 220 kg, 4.1 | head down on a face of rock |
| picker | 3.5 m, 35 kg, 3.9 | 2.4 m, 20 kg, 4.2 | eight legs, half a metre of body |
| flicker | 0.30 m, 0.24 kg, 1.8 | 0.31 m, 0.33 kg, 1.8 | a clear pip with a tail |

Lengths are over all, the hook's and the picker's from leg to leg; the speed is the fastest.

The person, 1 January: *"they are just these segmented insectoid like underwater creatures"*; *"I think the hingeshells need no gimmick … Except the scuttle is perfect"*; *"I enjoy A for everything except B for the tread"*; and of the first six in the game, *"The slower hunting sounds perfect- I love love love how these new guys look. As long as the prey can't get away, we're good."*

**One body for the clade** (`src/plated.js`), set by numbers: an outline, the plates, the shield's length. Each plate turns a few degrees on the next, 18° from end to end: that joint is the hinge in the clade's name now.

**What they hunt does not get away.** Sixteen starts each, a minute to each: every hunter has each of its own prey in 15 or 16. Four did not at first, and no mend is a faster hunter.
- The hose gave up after eight seconds while it was gaining. They count from when it last came a metre nearer now (`HINGE.gain`).
- The lash's whips went just over what they were swung at; and past 53 m from you (37 on the low tier) they never moved, in the old body too: 5 flickers of 16. There they go by a table now (`whipsFar`), and it has 16.
- The relict's rush ended half a metre short. It lasts 0.75 s, for 0.4.
- The sickle hung motionless with half its grazers, its blade in beside all that matters; the old one did with 5 of 16. One blade holds now and the other goes in at the nape once the grazer has stopped struggling (`biteOn`): 16 of 16.

**The two that wait.** Fish kept five metres from the old trap, buried or not. Sitting still, it and the hook are as hard to see as anything else that hides (`inPlace`). The trap comes up out of its sand a metre at the most, and sinks back (`LEAP`); the hook lies on a real face of rock where there is one (`perchSpot`). Of 96 passing needles the trap has 96 (88 before) and the hook 69 (43); of 96 bands of flickers the trap takes one from 61, where fish never came near the old one.

**What hunts them** still does: the same before and after within one. Among boulders a ridge wedges itself between two stones and has a picker in 19 of 48 (27); on open sand in 32 of 32, as before.

**A stomach by its weight.** A meal went by the cube of the length, and these are light for their length: a hose's stomach was a quarter of it. It is 8.8% of the weight for all, as the old hose's was (`STOMACH`), and a strainer's takes at least twelve seconds to fill (`FILTER.fill`).

**Put right on the way.** A hingeshell stopped by a rock on the way to its den slept beside it, uncovered (`LIE.hang`, `tallOf`). The hook's violet grey turned green on rusty rock, where most of them live: a coat's hue goes to its water's the short way round now (`hueNear`). No other coat moves by it.

**Old games** keep their hingeshells, each in its kind's new form (`OLD_BODY`).

**What it cost**, processor time, this beside the branch under it. All the creatures' work in a frame (`test/frames.js`, two runs each): 2.50 ms in the weed, was 2.87; 1.85 in the first bay, was 2.08. (By the wall clock the bay read ×1.34, then ×0.79: a busy machine.) A swimmer's pose is dearer, 4 to 12 µs a step where it was 1 (the tread 24; the lash 113, its whips', as before). To build one: 1 to 7 ms, was 1 to 4; the first of all seventeen 110 ms together, was 84.

What a frame asks of the GPU (`test/gpu.js`, ten places): the same or less at every one, no program made in play.
- The atoll: 7 draws and 4.8% of the triangles fewer, for it is full of small swimmers (a sifter is 262 faces, was 1,302; a flicker 212, was 498). The shore 2.6% of the triangles; the forest, the canopy, the coast and the wood 1 to 3 draws and up to 1.5%. The open water: nothing.
- Out of the water (the coast, the shore, the high view, the glide, the peak) 5 KB fewer to buffers a frame, and the wood 17: your own arms, for a limb no point of which has moved is not sent again (`RIG_STILL`).

**Checks.** 55 of the tests were run with everything joined, green, 33 of them again after the last change to the source (`biteOn`); the rest is CI's. `player`, `weapons`, `combat`, `arrow`, `creator`, `rest`, `steer` and `hold` ask the same things of other animals or other sizes. `hingeshells` gained what they hunt, what they hunt from their place, and that no coat turns a colour that is neither its own nor its water's.

**Unseen, ask in this order.** The hook, plain at five metres and faint at nine: too well hidden? The lash, with its fins: should some go without? Then how they all move in real play, and a frame's time on a graphics card.

### Part 4: the checks take less time

GitHub's checks of a Tethys pull request took 23 to 35 minutes, as long as the slowest of its machines. The three long flights over the clouds (`test/motion.js` on high: `deck`, `ring`, `body`) are left out of a pull request that changes none of the files that draw the sky, the far land or the frame (package.json's `"smokeGroups"`), and run on every merge. The person, 2 Jan 2027: *"yes, skip the cloud checks unless the sky changes"*. `test/depth_page.js` and `test/smoke.js` go in three runs each (`ONLY`, `PICKS`), the tests on five machines and the browser tests on twelve, dealt by what each takes there (`test/seconds.json`). `DRY=1 node build.js --test` prints a part's runs without making them. docs/decisions.md, 36.
