# ROCKS.md — what the ground is made of (26 December 2026)

Status: **steps 1 and 2 of 4 built (v11.396, v11.397).** The vision and the order are agreed with the person; steps 3 and 4 are not built. Above LAND.md, SEAFLOOR.md
and DEEP.md where they say what a rock *is*; below PLANET.md. The shapes of loose rock (heaps, sheets, blocks, ledges) are DESIGN.md's Structures;
`archive/ROCK.md` is an older, dropped attempt at shapes, and its lesson holds: changing a rock's form alone made it "look odd 15 different ways".

## What the person asked and answered

- 26 Dec 2026: *"I'd like to discuss rocks, dirt, any kind of substrate that is downstream of metals and the physics that created the Tethys
  archipelago."* Not against *"dozens or even hundreds of unique types of rocks because that's exactly what real physics would produce. If it should be
  here, we ought to make it."* The metals should be in the game's *"earthly objects"*; different styles are worth trying, like the basalt pillars of PR #250.
- 26 Dec 2026, decided: **seen first, played later** (*"let's focus on making it visual first. Gameplay later"*): the metals are only seen for now, and
  the rule is built so that play can read it. **Strict** (*"I agree about the strictness"*): no rock an ocean's volcano cannot make. The order below (*"I agree with 1-4"*).

## The rule: write the causes, not the rocks

A volcano in the open ocean has one ingredient, **basalt**. So there is no granite, no slate, no marble and no white quartz sand anywhere in Tethys: they
need a continent. Everything that differs comes from three questions, asked of every spot:

1. **Which melt?** The volcano's own stage: the shield's thin black flows; long after it, a little pale thick lava; long after that, small late vents.
2. **How did it cool?** In air (flows), in water (pillows, glass), in a deep pool (columns), in an explosion (ash, which sets into tuff).
3. **What has happened since?** Rain and time (rust, then red clay), the volcano's own hot water (green, cooked rock at its heart), the sea (glass to ochre,
   a black skin of manganese), a reef growing on it (limestone), the waves (sand of whatever stands above).

About thirty rocks a person could tell apart, and a hundred or more variations, come out of the answers. Nothing is placed by name.

| rock | made by | looks | where | step |
|---|---|---|---|---|
| shield basalt | the shield's flows, one on another | black, weathering to grey; layers on a wall (DESIGN "Walls in air") | every island | built |
| cinder | fountains along a rift, the iron burnt in the air | dark maroon | the crests of the rift arms on land | built |
| rusted basalt | a dead volcano's rock in the rain for a million years | brown-red, less in the lee | m122, m109 | built |
| the cooked core | the volcano's own hot water, deep inside; seen only once the rain has taken what lay over it | grey-green (chlorite, epidote) | m109's heart: 1.7 km of it has gone | built |
| red clay | the same rock leached to soil | red | old flat wet ground (LAND.md, `AGE_C`) | v11.294 |
| pillow lava | eruption under the sea | black glass; ochre as the glass rots | every flank under the shore it was built to | colour built; shapes later |
| manganese crust | bare rock in moving water for millions of years | a black skin | old deep rock (DEEP.md) | v11.97 |
| reef limestone | the reef | cream, grey in the deep | atolls, banks, the rings round old islands | built |
| basalt pillars | lava that pooled thick and cooled slowly | six-sided columns | a band among a wall's layers, on land and under water | built |
| late lava | the last melt of an old volcano | pale grey; pumice, rarely obsidian | the caps of a few old volcanoes | 3 |
| tuff | hot ash wetted by the sea | tan to honey, soft, cut by the waves | vents on or by a shore | 3 |
| vent rock | hot springs on the ridge | black, brassy, green with copper | the near ridge | 4 |
| mantle rock | the sea floor split to the mantle | dark green; white carbonate towers | the deepest cracks | 4 |

**The sand is the rock above it.** Black where a young volcano's shore breaks up; cream where a reef sheds. Off a young island's sheltered side the reef's
crumbs win within a few thousand years (Kona's white pockets); on the side the waves strike, and on a rift, it stays dark.

## The metals

Where each kind of blood's metal is, for when play reads it:

- **Iron** (the slowbloods): fresh basalt and its black sand; rust; the water downcurrent of a young island, whose iron feeds the plankton (Crozet's blooms).
- **Copper** (the ringmouths): the vents, and green stains round them. There are no vents until step 4: the ridge near the plume was decided on 4 Dec 2026 (TETHYS.md) and is not built.
- **Vanadium** (the hingeshells): in the magnetite of black sand; and in the seawater, from which sea squirts gather it ten million times over.

## Built: step 1, one rule for every rock (v11.396)

- **What a spot knows** (world.js `FI`): `lime`, a reef's limestone and not the volcano's basalt; `cut`, the metres of volcano that have gone from over it: the rain's
  wear (`L.wear`, the region model's `m.Ef`, none at the coast), a valley's cut, a slide's; `pil`, erupted under the sea: below the shore the volcano was built to, which stands
  `ws` metres under today's (m122 −141, m109 −597: they have sunk since); `wth`, log₁₀ of the years the rock has weathered. A valley's wall is a fresh face of old rock: `age` young, `wth` old.
- **What rock that is** (world.js `ROCK`, `rockAt`, `rockName`): the weights of the kinds and the bare colour, from the height and those fields only. Whatever draws rock asks it: the ground's cliffs, rubble and
  bare land (chunks.js `terrainColor`, so near, far, the horizon and the map alike), and the blocks, heaps, sheets and ledges (`rockTint`; far.js, `makeInstanced`). To v11.395 all of it was one grey, on a reef too.
- **The sand** (chunks.js `SAND_K`, with v11.305's `SHORE_SAND` at the strand). **The cinder** (`CINDER`).
- **`rock()`** in the console says what is under you and why; `rock(x, z)` for anywhere. test/rock.js holds the rules.

Play can ask the same rule: what an animal's shell or blood is made from is then a question about the ground it lives on (LINEAGE.md §6b's stores, proposed).

## Built: step 2, the pillars (v11.397)

A shield's lava comes in flows. Where one filled a hollow it cooled slowly from its top and its floor inwards, and shrank and cracked into six-sided columns, square to the ground it lay on: so they stand upright, in a band, with the ordinary layers
over and under them, wherever a steep face cuts the pool.

- **Which flows:** the wall is flows 34 m apart by height, one rule for the whole planet (src/pillars.js `PIL`); a fifth of them pooled, and each of those only here and there, as a lens up to 34 m deep. About 5% of the bare steep rock in air, 7% under water. None on limestone.
- **Never placed for a look:** the same rule on every volcano, so an old island's are rust and a young one's black, each the colour of its own ground.
- **Drawn twice from one rule:** the wall's own shader draws them at every distance, and within 405 m solid ones stand in exactly the same places, their tops steps you can stand on. The how: DESIGN.md "Columns".
- 26 Dec 2026, the person, of the first pictures: *"Is that normal for that type of rock? Like it climbs up a cliff face like that? If that's what it does due to physics, then sweet … it just looks a little odd."* Measured: the flows tilt 3.5° in the middle, 9 in 10 under 7°, as a shield's do; the
  steep run in the picture was the wall coming at the camera. The steps are real (such cliffs are "traps", from the Swedish for stairs). What a real one has and ours has not: a heap of broken columns at its foot, without which a thin row is a fence stood on a wall; and a cap, the flow's top cooled fast into a jumble (the
  entablature). And ours are 2.6 m across (1.5 since v11.399) where most real ones are 0.5 to 2, so that they read from farther. Offered: the heap and the cap. The person, the same day: *"yes please, focus on the heap and the cap. Glad to know it's believable"*.
- **The cap and the heap** (v11.398). *The cap:* a pool's top is cooled by rain and air, fast and from every side, so it breaks into a jumble (the entablature) while its foot makes columns: the upper two fifths of a pooled flow, riding the columns and running back into the wall. Where columns broke away, their cap went with them: the
  steps are bare. *The heap:* a piece that breaks off goes down the steepest way until the ground is gentle enough for broken rock to rest on (37°), and lies there with the others. So a heap is at the foot of a face, not under every band: half the columned faces in air have such ground within 28 m below them, one in ten not within 200 m (measured).
  Broken rock banks against the columns' own feet too, but not on a sheer wall.
- 27 Dec 2026, the person, of v11.398: *"I'd need some real world pictures to show a comparison to earth. I think it's the blend of the ground mixed in with static objects."* Right: in the photographs (Staffa; Yellowstone; Stuðlagil) the columns are the ground, one upright face with a ledge on it; ours were posts on a ramp, with the ramp
  between. Offered: the pooled flow as a real step in the mountain. The person, the same day: *"I enjoy the stuolagil one, it looks great. The question is if that image translates to the larger mountain … As long as basalt is believable as the floor. This whole thing has to be downstream of the physical world."* So **Stuðlagil is the look**, and the scale is answered so: a
  column's width is set by how fast the lava cooled, a few tenths of a metre to about 2.5 (the Devils Postpile's are about 1, the Devils Tower's about 2), and not by the size of the hill; a mountain has more flows, not bigger columns, so its face is cliff, ledge, cliff, ledge.
- **The cliff** (v11.399). A pooled flow stands to its own top at one front. The softer rock above sheds soil onto the ledge. Where the cap has fallen off the front the columns' tops are a floor. The flow's foot is the rubble it came down on, baked red. Columns are 1.5 m across.
- PR #250's tilted fan of columns was not used: a fan needs a dyke or a buried valley, which no wall here has cut yet. Its lesson was (they read as columns by their broken tops and their joints).

## Next

3. **Late lava, obsidian, tuff.** `cut` already says where an old volcano's cap can be left: m122 has lost 273 m from its top, m109 1,713.
4. **The ridge, its vents, and copper.** Moves the region's age (`REGION_K.plateAge`), so it is a version of its own size.

## Open

- Limestone in air is all new sand and rubble: no atoll stands high enough today to have caves and pits.
- Green sand (Papakōlea's) needs a cone at the shore: with step 3's vents.
- The coats of the animals (`coatClassAt`) read their own classes, not this rule. To bring together when play reads the ground.
