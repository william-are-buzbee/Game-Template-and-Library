## v11.NNN — Hot springs by the shore: a live volcano's heat in the sea (1 Jan 2027)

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
