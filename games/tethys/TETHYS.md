# TETHYS.md — what Tethys is

**Status (3 Dec 2026, the person): the most upstream document.** PLANET.md and every other doc sit under it; when they or the game disagree with
this page, they change. It holds no history: what is true now, what decides it, and what is not derived yet. A given changes only by the
person's word, dated here; the reasoning behind each lives in the doc it names.

## The rule

**Tethys has Earth's physics and differs from Earth only in the givens below. Anything not on the list is Earth's.** (The person, 3 Dec 2026.)

- **Where no given touches a thing,** it is Earth's answer, judged against Earth's statistics rather than a picture of one place: the
  measures and the blind sheets (analysis_archipelago §10, `test/measures.js`) are the yardstick.
- **Where a given touches it,** the difference is derived from that given, and shows. That is what makes the place Tethys and not Earth.
- **A difference from Earth with no given behind it** is a holdover, to derive or strike, or a new given. Only the person adds a given.
- **Earth's laws and statistics, never its things.** No Hawaii, no octopus. This is "Earth is reference, never template" (8 Sep 2026)
  made decidable.
- **Nothing pinned, nothing placed by hand** (the person, 3 Dec 2026). Every island, landform and landmark is a generator's output wherever its
  causes hold, so whatever exists once can exist anywhere its causes recur. Seeing the one vent field in the world is a tell, however well it
  is made. The 8 Sep rule (no biomes, no magic, nothing reads a place's name) is this rule applied to the game.
- **The one exception is the sparkle** (LINEAGE §7c): marked on everything that carries it, and it may excuse physics and size.

## The givens

| given | Tethys | Earth | where it shows (the doc) |
|---|---|---|---|
| the star | ~5300 K, late-G/early-K, ~0.9 M☉, ~0.5 L☉ | 5772 K | a warmer white light; ~14% fewer photons in the water's blue window; the year, ~185 local days, derived from it (PLANET The planet, the year) |
| the moon | one, large, at about half Earth's distance: ~8× the tidal force (decided 12 Sep 2026; **built as the older ~3×**, `LUNAR_H` 31.2, `SPRING_D` 13) | | 6–9 m tides on the banks and lagoons, a strand that walks twice a day, tidal streams round the flanks, bright nights; shore platforms cut across a wide tidal band (below) |
| the day | ~30 h: the one free number, bounded by the moon (`DAY_H`) | 24 h | the clock (PLANET, the year) |
| the tilt | 15° (`TILT`, v11.83) | 23.4° | weak seasons (PLANKTON §6) |
| the latitude | ~11.5° (`LAT` 0.2 rad; 10–20° decided 25 Sep 2026) | | the trades, a warm mixed layer, cyclones possible (GLOBE §2) |
| the continents | exist, thousands of kilometres away | | no rivers, no land's sediment or nutrient: food is the islands' upwelling (GLOBE §2, PLANET The mountain) |
| the plate | slow, 1.06 cm/yr, the old end north-east, turning 3°/Myr | Hawaii's ~9 cm/yr | a cluster, not a chain; sinking ~0.05 mm/yr, ~5 m a glacial cycle; flexure small (GLOBE §3, §9.1) |
| the plume | pulsing; 30 Myr of history; a pulse waxing now | | islands of every size and age side by side (GLOBE §2, §9) |
| the plateau | the province stands on a plume-built ridge at −0.9 to −1.6 km, built where the plume met a spreading ridge: a younger plate under the young end, its crust thickened by the extra melt (decided 4 Dec 2026; **not built**: `REGION_K.plateAge` is still 45 Myr) | Iceland, the Azores, the Galápagos; the Réunion plume's track where the Central Indian Ridge crossed it | the floor's depth and its grain (ridge-parallel hills, fracture-zone troughs), the deep's water (analysis_archipelago §10.3) |
| the ice ages | exist: the far continents carry the caps, our latitude stays warm; **the sea-level curve is Tethys's own** (the person, 3 Dec 2026), not designed yet | Earth's curve | every shoreline the sea has left, drowned or raised (below) |
| the lineages | four animal clades from a few founders (ringmouths, slowbloods, hingeshells, the drifters), no clade with jaws, bone and a fast metabolism together; the sessile lines | Earth's phyla | the roster (PLANET The three clades, TAXA, CLADES) |
| the sparkle | a parallel ecosystem over the world, marked | none | LINEAGE §7c (a rough draft) |

**Earth's, said because each was once in question:** gravity 1 g (14 to v9.3); oxygen ~21% (decided 12 Sep 2026; 28% before, still in some
places, below); the planet's size (region.js `RG_R`); the ocean's chemistry, so the water round ours is oxic to the floor with an oxygen
minimum, and a basin goes anoxic only by Earth's rule, when the food raining onto its sill outruns its inflow's oxygen (DEEP §2; none does today);
the light in water (PLANET Light); the volcano's rock (basalt).

## The chain, and what is not derived yet

givens → **the province** (region.js `regionModel`: the plume run over the plate for 30 Myr; members born, built, eroded, sunk and reefed; each
member's state falls out) → **each member a record** (`rgRecord`: its profile, land, valleys, reef, lagoon, ridges, canyons, insular slope) →
**the ground** (world.js `islandH`, `sample`) → **the nine fields and oxygen** → **life by envelope** (`FLORA`, `SPAWN`, the ledger).

| link | as built (3 Dec 2026) |
|---|---|
| the province | derived, and checked against Earth's archipelagos by blind sheets (analysis_archipelago §10) |
| the model's members | derived from their state, size and age, with the November passes (rift ridges and canyons v11.138, the insular slope v11.141, valleys v11.151) |
| ours and the giant | **un-pinned** (v11.280): no longer records. The model's own members stand where they stood, born and built by the same rules and the November passes as every member: m168, a 2,863 m composite whose land reaches the origin, where ours stood, and m171, 1.5 km of land 28 km south-west of the origin. What stays of them is the province's frame, not islands: the plume track still passes under their two places at set ages (region.js `RG_ANCHOR`), and the plateau's top is the level solved for ours to v11.279 (`REGION_K.top`). One hand edit stays, seed 32's m122 struck (Open) |
| **the terraces** | **stamped**: eight 12 m steps from −60 to −156 (treads 25–67 m, risers near 60°), the same at every bearing, on ours, the giant and every high island the model makes |
| **the sea level** | **simplified**: `rgSea` is Earth's sawtooth with a straight fall. A sea that never pauses cuts no terrace, only a ramp and the bench at its foot (the model's reefs' one bench at −122) |
| the one-offs | **gone** (v11.280), with ours' tidal cylinder (below) |
| the fields | derived from the ground, the wind, the current and the tide |
| life | derived by envelope; species authored (the radiation) |

## Decided 3 Dec 2026 (the person)

1. **The rule** above, and this page as the canon.
2. **Un-pin ours and the giant.** Their ground becomes the model's, as every member's is. The person's worry, kept as its condition: *"making
   changes and then a month down the line, realizing I slowly changed what made the island interesting to explore and wishing I could go
   back."* So, before the un-pinning: the list below agreed; the before set shot at v11.270 (each place on the list, from the diorama) and kept
   in the pull request; the un-pinning in steps, each its own preview. v11.270 stays the last pinned version, and any merged version rebuilds
   from git. *(Under way in another chat since 3 Dec 2026, CHANGELOG v11.277: "un-fixing the island"; the diorama is gone with the rock work,
   so the before set is shot in the game, at v11.278, whose ground is v11.270's to the bit.)* Done at v11.280, in one step with the one-offs and
   the start (the person, 4 Dec 2026: *"You don't have to be as careful as I made it sound"*).
3. **Nothing hand-placed.** The one-offs go, and come back only as generators that put them wherever their causes hold.
4. **Tethys's own sea-level curve**, designed with the terraces.
5. **The east kept.** The platform with its atolls and banks at the province's old end and the high islands at its young end is the Mascarene
   pattern (Réunion, Mauritius, the Nazareth and Saya de Malha banks, Chagos along the same hotspot's track), derived by the model and measured
   against Earth's banks (analysis_archipelago §8). The person likes Chagos-style archipelagos for this game.

## Decided 4 Dec 2026 (the person)

1. **What ours gives an explorer:** the list below, as drafted ("That seems right").
2. **The vent species may vanish** until a generator puts vents back: *"you almost never see them anyway."* So the one-offs can go before
   their generators.
3. **The start: the shallows, anywhere.** Once nothing is pinned the player begins in any shallow water the province has, at random; the person
   teleports round the world to look. Later a generated island in a plausible place that plays well, found or made by the generator, not placed.
4. **The plateau's cause: the near-ridge plume** (analysis_archipelago §10.3), the Réunion plume's story, whose track the east already follows.
   The depth stays; the plate under the young end gets younger and the floor its ridge's grain, when that pass is built.
5. **Collapses come back, as a generator**, and every other formation that makes sense with them, one at a time: *"we will for sure go for a
   collapse and other formation generator. We will generate everything that makes sense, one at a time when the time is right."* Each one-off's
   row below says how it comes back. The same day, on the east: *"some really cool areas… 100% our generation and looks like some awesome
   terraces."*

## The one-offs (gone, v11.280)

| one-off | in the code | what lives only there | how it can come back |
|---|---|---|---|
| the vent fissure and its chimney | world.js `VENT`, `LM.chimney`; chunks.js, far.js, audio.js, worldmap.js | the plume, the mat, the chimneys, the limpet; the basker (the picker and the ortho keep their other homes) | vents wherever the model has live volcanism: the waxing shield's rifts, a member's rejuvenated stage (DEEP §7) |
| the seeps | `SEEP` | the cinder | the same generator, diffuse |
| the tuff cone ("the island") | `ISLE`, `CONE`, `coneK` | its tuff colour, its crater pond | flank cones along any member's rift zones, by its stage |
| the flank collapse: the scarp and the fan | `COLL` | the slide's slabs and heaps are mostly here | collapses by a rule on every member (most big ocean islands carry several). The model's plan dropped landslides on 14 Nov 2026 (analysis_archipelago §11), so with ours' gone the world has none: the person's (Open) |
| the dike swarm | `DIKE`: 22 ridges, evenly spaced, on ours' windward flank | | dikes along every member's rift zones, exposed where the waves have cut deepest |
| ours' rift arms and rim | `RIFT_A`, `RIM_R` | | the model gives its members both by rule; un-pinning hands ours the model's |
| ours' tidal cylinder | world.js `tidalAt` (`TIDE_R`) | the tidal front's ring at the break, broken at the two stagnation points (PLANKTON §4) | the flow's pass: the stream bent round every island by rule. Until then it is the open ocean's everywhere, 0.5 m/s at springs, and the front a depth contour, about 16 m, whole round every island |

Taking the vents and seeps out took six species with them (four sessile, the basker and the cinder) until a generator puts vents back: built,
never placed (the person, 4 Dec 2026: they may vanish meanwhile).

## What ours gives an explorer (agreed 4 Dec 2026)

What the un-pinning must keep. Each item is a cause a generator must produce, on ours and wherever else its causes hold, never a stamp:

- **A rim and its lagoon:** the last land, awash at high springs, round a calm lagoon with passes the tide runs through. Cause: the summit
  of a 3 Ma shield at the sea with a living reef (the model's "rim and lagoon" state). No longer where the player starts (4 Dec 2026, above).
- **The fed flank's forest:** the weed and the filter-feeders where the current strikes and wells up. Already derived.
- **Ledges to swim down:** the terraces, irregular from now on (below). The one place the look is meant to change.
- **A headwall and a field of fallen blocks:** the collapse, if collapses are generated.
- **Bare ridges on the windward flank:** the dikes, if dikes are generated.
- **A warm place in the cold:** the vents, when they are generated.
- **The deep beyond the flank** going down to the floor, and **the giant on the horizon** from the surface.

## The terraces and the curve (to design)

A recipe, run once at load: each island's relative sea-level history (Tethys's curve, plus its own sinking, plus its neighbours' moat or arch
from the model) cuts benches where the sea lingered, by the waves' energy across the tidal band. Each island's set is then its own, uneven in
depth and width, wider to windward, buried in the lee, crossed by valleys, and some stand above today's sea. The moon's part: on Earth, shore
platforms slope more as the tide grows, near-flat with a sharp step under small tides and ramps of a few degrees under large ones, so Tethys's
benches are ramps with soft risers, not flat treads.

The curve must say, before anything is cut: how deep its lowstands go (the deepest shoreline, the shelf's edge); where it pauses on the way
down (the terraces); whether earlier highstands stood above today's (benches and notches above the water); its period (how many shorelines an
island's age holds); and where today sits in it. Proposed, not decided: made, not drawn, from a few seeded orbital rhythms driving an ice volume
that grows slowly and melts fast, which is why Earth's sea falls in steps and rises at once. How a 15° tilt and the close moon change those
rhythms is the design's first question; the answer may be "little".

## Stale statements this page settles

Fixed with this page (v11.279): CLAUDE.md's rule (28% oxygen, "a young shield volcano"); PLANET's head, its Atmosphere and Moon bullets, its
Geology preamble, Drowned shorelines and The floor's depth; GLOBE §2's fifth fact; ARCHIPELAGO's age for ours; analysis_archipelago §10.3 answered. Left for the pass that touches them (code and the
reference): world.js's head ("a young oceanic shield volcano, almost drowned"); world.js's and DESIGN's reasons that lean on 28% oxygen (the
lee's fires, the rust, the cheap reaction); the moon as built.

## Open, for the person

1. **The curve:** its depth, its pauses, its highstands, its period.
2. **The struck m122** (region.js `REGION_K.strike`; the person, 26 Nov 2026: *"there shouldn't really be two sunken islands in one spot … pick
   one and kill it"*): the one hand edit of the province left. Keep it, or let seed 32's 799 m island be born beside m109 and judge the pair as
   the model makes it?
