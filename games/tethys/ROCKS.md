# ROCKS.md — what the ground is made of (26 December 2026)

Status: **step 1 of 4 built (v11.396).** The vision and the order are agreed with the person; steps 2 to 4 are not built. Above LAND.md, SEAFLOOR.md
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
| basalt pillars | lava that pooled thick and cooled slowly | six-sided columns | a band among a wall's layers | 2 |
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

## Next

2. **Pillars.** A band of columns where a flow pooled thick: painted on the wall from afar, solid only close up, so nothing grows as you approach (a 1 m column is a pixel at about 700 m). The geometry is in PR #250 (`a75e85b`) and #255 (`8e0fc11`).
3. **Late lava, obsidian, tuff.** `cut` already says where an old volcano's cap can be left: m122 has lost 273 m from its top, m109 1,713.
4. **The ridge, its vents, and copper.** Moves the region's age (`REGION_K.plateAge`), so it is a version of its own size.

## Open

- Limestone in air is all new sand and rubble: no atoll stands high enough today to have caves and pits.
- Green sand (Papakōlea's) needs a cone at the shore: with step 3's vents.
- The coats of the animals (`coatClassAt`) read their own classes, not this rule. To bring together when play reads the ground.
