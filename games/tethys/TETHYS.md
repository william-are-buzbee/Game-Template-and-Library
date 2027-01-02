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
  made decidable. **A law or a thing is told by how many times Earth's life arrived at it independently** (the person, 9 Dec 2026, of
  LANDLIFE.md's ladder: *"your breakdown of Tethys vs earth evolution based on how likely it is to have happened"*): arrived at many times (cones,
  animal-carried pollen, a fleshy seed coat, the camera eye), it is a law, and Tethys has it where its causes hold; arrived at once (the flower), it
  is one history's thing, and Tethys's lineages do not have it unless the person adds it. A single origin whose first steps recur (the seed) counts
  as likely.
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
| the lineages | four animal clades from a few founders (ringmouths, slowbloods, hingeshells, the drifters), no clade with jaws, bone and a fast metabolism together; the sessile lines. **Flyers exist** (the person, 7 Dec 2026: *"100% we will have flyers"*), from the continents' land radiations, not designed: flying hingeshells and ringmouths the person's leanings, slowbloods unlikely; the flyer that carries seeds to the islands feeds at sea and nests on land, seeds riding its body (the person, 9 Dec 2026, "for now"): a flying ringmouth about a tern's size (the person, 9 Dec 2026: *"a safe pick, a safe size"*), and small flyers reach the islands on the wind. **No flowers** (the person, 9 Dec 2026: *"no flowers is perfect for Tethys"*): the land's seed plants bear naked seeds in cones or on stalks; a fleshy seed coat where an animal eats it | Earth's phyla; Earth's flowering plants | the roster (PLANET The three clades, TAXA, CLADES); the land's plants, which crossed on the wind, the sea and the flyers' bodies (LANDLIFE, LAND) |
| the sparkle | a parallel ecosystem over the world, marked | none | LINEAGE §7c (a rough draft) |

**Earth's, said because each was once in question:** gravity 1 g (14 to v9.3); oxygen ~21% (decided 12 Sep 2026; 28% before, still in some
places, below); the planet's size (region.js `RG_R`); the ocean's chemistry, so the water round ours is oxic to the floor with an oxygen
minimum, and a basin goes anoxic only by Earth's rule, when the food raining onto its sill outruns its inflow's oxygen (DEEP §2; none does today);
the light in water (PLANET Light); the volcano's rock (basalt); **life on land, ~470 Myr of it on the continents** (the person, 7 Dec 2026: the
islands' plants are colonists from there, radiated through the archipelago, and what each says about the continents is only what it must —
LAND.md, *"we can't retcon stuff from this decision"*).

## The chain, and what is not derived yet

givens → **the province** (region.js `regionModel`: the plume run over the plate for 30 Myr; members born, built, eroded, sunk and reefed; each
member's state falls out) → **each member a record** (`rgRecord`: its profile, land, valleys, reef, lagoon, ridges, canyons, insular slope) →
**the ground** (world.js `islandH`, `sample`) → **the nine fields and oxygen** → **life by envelope** (`FLORA`, `SPAWN`, the ledger).

| link | as built (3 Dec 2026) |
|---|---|
| the province | derived, and checked against Earth's archipelagos by blind sheets (analysis_archipelago §10) |
| the model's members | derived from their state, size and age, with the November passes (rift ridges and canyons v11.138, the insular slope v11.141, valleys v11.151) |
| ours and the giant | **un-pinned** (v11.280): no longer records. The model's own members stand where they stood, born and built by the same rules and the November passes as every member: m168, a 2,834 m composite whose land reaches the origin, where ours stood, and m171, 1.5 km of land 28 km south-west of the origin. What stays of them is the province's frame, not islands: the plume track still passes under their two places at set ages (region.js `RG_ANCHOR`), and the plateau's top is the level solved for ours to v11.279 (`REGION_K.top`). None by hand since v11.286: seed 32's m122, struck v11.244–285, is born as the model makes it (Decided 6 Dec) |
| **the terraces** | **cut** (v11.281): each high island's from its own history, the sea on Tethys's curve over the rock its base carried (its own sinking, the swell, its neighbours' moat or arch), worked by the surf; benches where that shoreline stood longest, ramps with soft risers, sharper to windward and smeared in the lee (region.js `rgBench`). To v11.280 stamped: eight 12 m steps from −60 to −156, the same everywhere. Still stamped: the reefs' one bench at −122. Not cut: above today's sea, on active shields (Open) |
| **the sea level** | **Tethys's own** (v11.281, below): an ice volume that grows slowly and melts at once, driven by Earth's orbital rhythms with each world's own phases (region.js `rgSeaSet`); since 1 Ma cycles of ~100 kyr, lowstands −120 to −150, highstands within 10 m of today, today early in an interglacial. Before 2.9 Ma still v11.280's sawtooth (Open). To v11.280 Earth's sawtooth with a straight fall, which never pauses, so cut no terrace |
| **the collapses** | **generated** (v11.283, below): every island that stood more than 2.5 km over its base fails while it is tall and growing, on a flank between its rift arms; the scar an amphitheatre with a headwall, a chute down the flank, the debris spread over the floor; later lava fills the scars, so an active shield shows its last few and an old island its last ones worn down with it (region.js `rgColl`, `rgFan`; world.js `islandH`). At Tenerife's rate since v11.284 (the person's: more, if Earth allows), the fans' own ground rubble, boulders and crags while fresh. Seed 32: m168 eleven (two scars, heads to 800 m deep), m109 fifteen (two worn scars). Not built: slumps, turbidites, collapses on seamounts and reefs (Open) |
| the one-offs | **gone** (v11.280), with ours' tidal cylinder (below); the collapse back as a generator (v11.283) |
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
6. **The curve: Earth's, made.** By the rule, what TETHYS.md does not list is Earth's: about 120 m between high and low, cycles of roughly
   100 kyr that fall slowly and rise fast, today at a high, seeded per world, terraces cut where the sea stood longest: *"Yes go right ahead with
   the curve using those defaults."* Built at v11.281 (below). The moon's part was not derived: built with Earth's periods (Open).

## Decided 5 Dec 2026 (the person)

1. **The collapse generator, next** (built v11.283, below): *"I think the generation is going well and we simply just continue. … let's get
   started on your suggestion for the collapse generator next."* What the person liked on v11.281's map, to keep: the coasts' variety (smooth
   stretches and cliffs on the water), the small island near where ours stood (m171), and the long sloping terraces down: *"seeing more
   smooth, uneven transitions felt right."* The map as a whole read believable; the tells left were the smooth oval high islands (no
   collapses: this), the platform's 3 km grid seams and the −1,000 m contour maze south of m168.
2. **The collapses: more, and fans that show** (built v11.284, below). On v11.283's preview: *"It's got some cool looking cliffs, not bad for
   now. the islands look really good honestly when you're on top looking out. Generation seems much better."* The fan's block at −834 m showed
   nothing, *"even with deep dark light turned off"*. The rate: *"What is plausible? … Would be good to look at Earths values. But in truth I
   think more landslides would be cooler because more variation and geographic complexity. But that's 100% something I'll axe in a heartbeat
   if you come to find that we're already pushing it."* Earth's: the Canaries' El Hierro, La Palma and Tenerife carry at least 14 giant slides,
   most in the last Myr (Masson et al. 2002); across them one every ~200 kyr, on one island one every 330–500 kyr (Hunt et al. 2013); Hawaii's
   17 major slides in its chain's few Myr. v11.283's m168, seven in 4 Myr, was at the slow end, so the rate doubled to Tenerife's (`RG_COLL.rate`
   1.5 → 3: m168 eleven in 2.9 Myr, one per 260 kyr; m109 fifteen in 5.2, one per 350). Not pushing it. The threshold stays at 2.5 km over the
   base: smaller cones do fail on Earth (Ritter Island's, 780 m above the sea, in 1888), but seed 32's only other islands with land stand
   100–165 m over the sea on 1.2 km bases, and a lower threshold would add slides to m168 first. The fans get their own ground: rubble, boulders
   and crags where the debris is fresh. The person: *"Absolutely, 267 is merged, let's go ahead with 11.284 with your changes."*

## The one-offs (gone, v11.280)

| one-off | in the code | what lives only there | how it can come back |
|---|---|---|---|
| the vent fissure and its chimney | world.js `VENT`, `LM.chimney`; chunks.js, far.js, audio.js, worldmap.js | the plume (the tube worm), the mat, the limpet; the basker (the picker and the ortho keep their other homes) | vents wherever the model has live volcanism: the waxing shield's rifts, a member's rejuvenated stage (DEEP §7). **The first back at v11.511** (region.js `VT`, ROCKS.md "Built: the hot springs"): hot springs where a live volcano's freshest rift goes into the sea; then chimneys of rust deeper on the same crack (`RV`). The black chimney and its smoke are out for good: no black smokers; the other deep kinds still wait |
| the seeps | `SEEP` | the cinder | the same generator, diffuse |
| the tuff cone ("the island") | `ISLE`, `CONE`, `coneK` | its tuff colour, its crater pond | flank cones along any member's rift zones, by its stage |
| the flank collapse: the scarp and the fan | `COLL` | the slide's slabs and heaps are mostly here | collapses by a rule on every member (most big ocean islands carry several). **Back as a generator at v11.283** (below): on every island tall enough, its scars and its fans where they fall (the landslides of 14 Nov 2026, dropped for their cost, rebuilt cheaply) |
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
- **A headwall and a field of fallen blocks:** the collapses (generated since v11.283): on seed 32, m168's two scars (the youngest's head 800 m
  deep) and the rubble and crags in their chutes; since v11.284 the youngest's fan too, boulders and crags over its blocky half.
- **Bare ridges on the windward flank:** the dikes, if dikes are generated.
- **A warm place in the cold:** the vents, when they are generated.
- **The deep beyond the flank** going down to the floor, and **the giant on the horizon** from the surface.

## The terraces and the curve (built v11.281)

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

**As built (v11.281).** *The curve* (region.js `rgSeaSet`, `rgSea`): an ice volume grows at a rate that tapers as it fills and shrinks
with the summer sun (precession scaled by eccentricity, and obliquity, at Earth's periods with the world's own phases); when the ice and the sun
together pass a threshold the ice collapses to the interglacial's level (each its own, a few metres either side of today's) and stays until the
sun turns. The threshold and the rates are three eras' (41 kyr before 2.5 Ma, a blend to 1.25, 100 kyr since 0.75), so the cycles lengthen
and deepen as Earth's did. Today is placed 7 kyr into the interglacial nearest the run's middle. Seed 32's last Myr: nine terminations, the
lowstands since 0.8 Ma −109 to −149 (Earth's −100 to −135: ours run some 10 m deeper, kept because the east's banks stand as they stood), rises
of ~7 kyr from −80 to −20 and falls of ~35. *The terraces* (`rgBench`): over the last 3 Myr since its shield was built, each step's shoreline is put at today's
depth on the island (the sea minus how far its base has moved since), the surf works a band about it, and the work is summed by depth with
older work buried (0.3 Myr e-folds). Benches are the sum's peaks by prominence; the band's drop is shared out as ramps on them and soft risers
between, two tables per island (windward and lee) blended by exposure in `islandH`. Seed 32 has one terraced island, m109 (benches at −124,
−101, −75, −65), and its band lies mostly inside its barrier reef's lagoon, whose floor fills it to −52, as on main: the change shows in a few
patches. Other seeds' high islands without a barrier show it whole (seed 7: m98, m137, m65; seed 1234: m129, m141, m105, m67).

## The collapses (built v11.283)

Earth's rule: an ocean island's flank fails in giant slides while the shield is tall and growing — its rift zones' dikes push the flanks
between them out until a sector goes (Tenerife's Icod, Orotava and Güímar in the last Myr, El Hierro's El Golfo, La Palma's Cumbre Nueva,
Hawaii's Nu'uanu): an amphitheatre 10–20 km across with a headwall up to ~1 km, a chute down the submarine flank, a debris avalanche over the
floor for tens of km with hummocks and blocks. The lava that comes after fills the scars (Teide stands in Icod's), erosion wears an old
island's down with it, and the debris stays on the floor whatever covers its scar.

**As built** (region.js `RG_COLL`, `rgColl`, `rgFan`; world.js `islandH`; every number a member's own draws by its id). *When:* while the
cone stands more than 2.5 km over its base, until 0.8 Myr after its shield, at 3 a Myr per km of height over that (v11.284, Tenerife's; 1.5 to v11.283) (the count thinned by the
height then, so most come late). *Where:* on a flank between two of its rift arms, the one its neighbours do not buttress likelier, jittered
by a fifth of the gap. *What:* the headwall's top 0.15–0.4 of the land's radius from the centre, the scar 0.5–0.9 of it across and widening
down the flank to its toe on the floor; its depth 0.35–0.55 of the land's height at the head, a third of that at the coast (60–300 m), none
at the toe; walls at 45° when fresh, 24° after 2.5 Myr; refilled by 2.5 times the height the shield grew after it. *Kept* as a scar (`R.coll`,
at most three, newest first) where 60 m or more is left and no later one cut it away; in `islandH` the ground is lowered only (the bounds
hold), the walls' line wandering ~1.4 km, its floor's hummocks under the sea; below the deepest its shore has stood since, its floor rubble
and fresh rock for the fields (`cw`, `young`: the crags, `crag2` and the boulders' ground again); above that the surf, the reef and the sand
have had it, and it is the land's, soil within 0.15 Myr. *The fans* (`R.cfan`, every collapse's): the scar's volume at the island's size then, bulked by 1.2,
run out 20 km × (V/10 km³)^0.4 (8–80) and spread 3.5 times as wide by their end, thickest at the toe, hummocky, 2–5 blocks 1.2–3 km across
and up to 300 m tall, stamped into the floor's 1 km grid once every record stands, so `sample()` pays nothing for them (the dropped
landslides' fans were islandH's: `sample()` 40–74% slower). *Their ground* (v11.284): where the debris lies 5–30 m thick or more over the
blocky half by its toe, and under its blocks, fresh rubble (the grid's `C`: the boulders, `crag2` and `slab2` at any depth), bare to 0.3 Myr
and buried by the drape by 0.8 (Earth's 1–2 cm a kyr near the islands: 3–16 m over boulders and blocks of 1–14 m; the hummocks and big blocks
stay as relief; a big block every ~110 m, a boulder every ~16 m); the
floor's abyssal hills and fracture zones are buried under it, hollows first, so a fan is a smooth apron with its hummocks and blocks on it.
Never above −250 m (eased in from −350): where fans stack, the debris that would pile into the shallows is taken to spread and be reworked by
the waves (m168's west flank, five fans and up to 800 m of debris, is held at −350 m).

Seed 32 (v11.284): **m168** (the 2,834 m shield since v11.286 — 2,863 before m122's load — 5.2 Ma, still growing) eleven collapses since 3.1 Ma, two left as scars — 0.19 Ma on its
south-west (its head 790 m deep, its floor rubble below −225 m; −157 to v11.285) and 0.73 Ma on its north (620 m), the other nine refilled or cut away by younger
ones; five of them on the same west flank — its fans 50–240 km³ each, 1,600 km³ in all; **m109** (14 Ma, worn to 451 m; 471 to v11.285) fifteen, between 12.6
and 7.4 Ma, two left as worn scars 120–175 m deep, 1,730 km³ of fans under the drape; m171 and m165 too small; m122 (v11.286) none drawn — above the threshold by 239 m for 2.7 Myr, an expected 1.9, and none came. (v11.283: seven each, three and
two scars.) Seed 1234's m129 three (one drowned into its lagoon, as
Kāne'ohe Bay lies in Nu'uanu's), seed 2026's m136 two meeting at its summit like El Hierro's.

## Stale statements this page settles

Fixed with this page (v11.279): CLAUDE.md's rule (28% oxygen, "a young shield volcano"); PLANET's head, its Atmosphere and Moon bullets, its
Geology preamble, Drowned shorelines and The floor's depth; GLOBE §2's fifth fact; ARCHIPELAGO's age for ours; analysis_archipelago §10.3 answered. Left for the pass that touches them (code and the
reference): world.js's head ("a young oceanic shield volcano, almost drowned"); world.js's and DESIGN's reasons that lean on 28% oxygen (the
lee's fires, the rust, the cheap reaction); the moon as built.

## Decided 6 Dec 2026 (the person)

1. **The collapses, kept** (v11.284). On its preview: *"I truly enjoy how the scarp looks, the huge wall is just awesome, I love that. That's
   awesome, it adds so much character and the landslide is unique and makes for great underwater geography."* Both of its places read (the
   headwall from the scar's floor, the fan's rubble), and over the map *"SO MUCH looks good."*
2. **The big rocks' light far copies, next** (built v11.285): *"Go with 1 first"* — the copies v11.284 thinned the fans' rocks for want of.
3. **m122 comes back** (Open 2, below; built v11.286): *"for 4 we can definately add the island back as how the generator would've
   added it."* The strike of 26 Nov goes, its knob with it (`REGION_K.strike`); seed 32's island stands 1,029 m beside m109 as the model makes
   it (799 m when it was struck: the sea's curve and the terraces since moved it), its barrier reef 12.4 km out. Its load sinks the plate
   within ~120 km (m168 29 m, the stage's shallows 25–70 m where the coast drew in), the saddle it shares with m168 lifts the floor between
   them, and the seamounts' draw puts six round it and loses six at the world's edges.

## Open, for the person

1. **The curve** (v11.281, Earth's defaults, above): what is left. *The moon:* a close moon would quicken the axis's precession (to ~5 kyr
   at a 3× tide) and so the rhythm the ice answers to; built with Earth's periods by the person's word, not derived. *Deep time:* before 2.9 Ma
   the sea is still v11.280's sawtooth (the east's old banks were built on it, and the made curve's mean there moved them). *Raised benches:*
   none cut above today's sea (the highstands reach a few metres). *The reefs' bench at −122* is still stamped, and active shields carry no
   terraces (ours had them).
2. **m122** (the person, 26 Nov 2026: *"there shouldn't really be two sunken islands in one spot … pick one and kill it"*; struck by hand
   v11.244–285): back as the model makes it, Decided 6 Dec 3, built v11.286. Open: how the pair reads, m122 and m109 56 km apart in the map's
   middle, each a high island inside its barrier.
3. **The collapses** (v11.283–284, above): what is left. *The rate* is Tenerife's (Decided 5 Dec). *Not built:* slumps (the slow deep failures
   that bench a flank, Hawaii's Hilina), the turbidites a slide sheds far over the floor, collapses on seamounts and on the reefs' margins (the
   bites stand for those); hummocks finer than the floor's 1 km grid; the waves' reworking of a pile that reaches the shallows (a cap at −250 m
   stands for it). An old scar keeps the valleys it was cut across, lowered with it, rather than its own.
