# GLOBE.md — the planet, then the region (25 Sep 2026)

Status: **designed, not built.** The person's decisions are in §7; the build is deferred to a chat with room for it (§8). Read PLANET.md first (The
planet, Geology) and ARCHIPELAGO.md: this doc revises ARCHIPELAGO's "one chain" into a cluster and says why; nothing in PLANET changes.
**Revised 10 Nov 2026:** no planet map — the region is drawn by a model of the plume's history (§9, agreed; **built v11.94**: src/region.js,
region.html, test/region.js — §8 step 1); a world that size, every member reachable (§10, proposed); the person's answers of that day in §7,
the build order in §8 rewritten.

## 1. Why zoom out

The game's rule is that everything on the island derives from its geology. The geology of an island *group* derives from its plate: how fast it
moves over the plume, how the plume pulses, how far the continents are, whether the sea has risen and fallen. Those are questions a planet answers
and a region cannot, and they are exactly the questions the chain has been guessing at — how many islands, how far apart, how big, which are drowned.
The person (25 Sep 2026): create the whole planet from its described characteristics, place ourselves on it, and when a region looks archipelago
enough, say "this is Tethys" and point at where the game could be. Island sizes are not to be guessed; the geology hands them over.

## 2. The planet's five facts (decided 25 Sep 2026)

1. **Continents exist, far away.** A world with plates and continents; ours is a small ocean plate a few thousand kilometres from any coast. Rivers
   and continental nutrient exist somewhere and matter nothing here. The feeling wanted is "something vast out there beyond the blue", never a
   coast on the horizon. PLANET's "no continent, so no river nutrients" stands as a statement about our neighbourhood.
2. **Latitude 10–20° (built: `LAT` 0.2 rad, 11.5°).** The trades, the easterly waves and the season are already this latitude's (CLOUDS.md, world.js
   `TILT` 15°, `sunDec`). Warm mixed layer, weak seasons, and cyclones possible — the storms pass of CLOUDS can be a cyclone's outer bands.
3. **A slow plate.** One to two centimetres a year over the plume (Hawaii's moves nine). Slow is the knob that turns a *chain* into a *cluster*:
   the volcanoes pile up round the plume instead of stringing out behind it. Direction matters only for which end is old, and that stays north-east
   (the sill is the drowned old end, world.js `SILL`).
4. **A pulsing plume.** The plume's flux varies over a few hundred thousand years, so members differ in size — two great, one enormous, some fine,
   some that never broke the surface. On Earth: the Canaries (Tenerife 3,700 m, La Gomera 1,500, the seamounts nothing).
5. **Ice ages, Earth's.** The far continents carry the caps; our latitude stays warm. The sea rises and falls ~120 m every ~100,000 years. This is
   what PLANET's "eustatic" 12 m terraces already assumed; now it is said. *(Revised 3 Dec 2026, the person: the ice ages stay, the curve is
   **Tethys's own**, designed with the terraces — TETHYS.md. Built v11.281 on Earth's defaults (region.js `rgSeaSet`): an ice volume on Earth's
   orbital rhythms with each world's own phases; before 2.9 Ma still the sawtooth.)*

## 3. What a slow plate makes: the cluster

The model is a **hotspot cluster with a seamount province** — Cape Verde (ten islands in a horseshoe 250 km across, 4,000 km² of land), the
Canaries (seven islands, 7,500 km², spacing 30–60 km, several visible from each, over a hundred seamounts and guyots round them), the Galápagos
(thirteen islands, as many drowned). Not Hawaii (a line), not the Philippines (an arc collision: it needs a trench next door, which would make us
andesite with no hotspot at all — the person wants that *size*, not that mechanism).

- **Land in the region:** 5,000–20,000 km² in all, over a province ~300 km across. The person's "twice Hawaii" (17,000 km² of land) is the top of
  what one plume makes; "a Philippines but not an Australia" is the same order.
- **Members:** on the order of six with summits above the sea and a dozen or more below it — the person's picture, and a seamount province's
  normal ratio. The visible six sit within ~40 km of one another (spacing 15–30 km: the Societies' spacing the built chain already has; Tahiti to
  Moorea is 17 km), so that from any one several show in various directions — the thing the person wants most ("almost nothing beats seeing
  multiple points of interest off in the distance").
- **Their differences are their ages**, and come free: the active shield with black flows, a plume and no shelf; the mature one with rain gullies,
  a windward cliff, a shelf and reef; the old one that is a rim and a lagoon (ours); the atoll; the guyot at −100 with a drowned reef on its flat
  top. Two islands of one age look alike, which is accurate.
- **The floor between them** is the province's ridge: feet overlapping into saddles at −900 to −1100, the basin floor beyond, the plate at −3800
  (ARCHIPELAGO, SEAFLOOR §4). "Islands that blend together and meld until they extend the floor" is this ridge; the drowned members are its
  high points.
- **Seen from the water:** a 900 m summit stands above the horizon to ~110 km in clear air; the haze allows ~35–40 km at the water on an ordinary day, ~60 in a calm, ~20 in a strong trade
  (v11.185, world.js `HAZE`; 15–30 km to v11.184). So "visible" means within ~30 km most days and the great ones on clear days from 60–100. The weather deciding which
  peaks show is part of the vibe, not a cost.

**What this revises.** ARCHIPELAGO.md's chain (the giant 18 km SW, the young shield 36, the seamount 50, ages rising NE) becomes one lobe of the
cluster; its members and the built records stay where they are. The world's 52 km square (`NCELL` 240) is one window into a ~300 km province;
the rest is the horizon tier and later growth.

## 4. What ice adds

Ice costs nothing at the planet level and pays on every island:

- **A second shoreline at −100 to −120** on every member: a wave-cut break, drowned beaches and notches, where the last lowstand's sea stood.
- **The gullies continue under water** to that depth — the giant's rain valleys were cut when the shelf was dry.
- **Karst on the old ones**: an atoll that stood 120 m out of the water for tens of thousands of years was rained on and dissolved — sinkholes,
  caves, blue holes — then flooded. The drowned rims read as real shorelines, not only subsidence.
- **The terraces** at 12 m are interstadial stillstands; the shelf's base (~−60, PLANET) and the −120 break are two different events.
  *(v11.281: no longer 12 m: cut where Tethys's curve held each high island's shore longest, region.js `rgBench`; TETHYS.md.)*

## 5. The tool: a planet map, then a region window

**Struck in part (10 Nov 2026):** the planet map (1) is not built — all it would hand over are §2's five facts, already decided. The region (2)
is drawn by §9's history model instead. Planet-Viewer (`labs/planet-viewer`) is Overworld's tool and has no relation to Tethys (the person).

Not a rendered sphere. Two pictures, both from rules, in the manner of `map.html` (loads world.js as it is):

1. **The planet** at continent resolution, equirectangular, drawn from a few rules rather than noise: plate polygons with motion vectors; ridges,
   trenches and hotspots; sea-floor depth from age (the standard curve, ~2500 m + 350 √age m); island chains along hotspot tracks by plate speed,
   clusters where the speed is low; arcs along trenches; the continents as outlines only; latitude bands for the trades, the westerlies and the
   gyres. Its job is to place us — a small ocean plate, low latitude, a plume under it, a continent ~3000 km away — and to make the region's
   numbers consequences instead of picks.
2. **The region**, a window of ~300 km cut from it: the province's members as records (`ISLANDS`, world.js), each with an age, a size from the
   plume's pulse and a state from its age (shield, mature, rim, atoll, guyot); the ridge between them; the −120 shoreline on each; the wind and
   the current from the planet's bands. The game's square is drawn on it. When the window looks like an archipelago the person says so, and the
   members' records go into `ISLANDS` in the order the horizon tier and the ledger can carry them (ARCHIPELAGO steps 1–4 are the pattern).

The value-noise machinery is not the tool here: a province is drawn by its logic (where the plume was when), and noise only grains it.

## 6. What it changes downstream, and what it does not

- **Nothing on our island**: `ISLANDS[0]` stays bit-identical (the identity test of ARCHIPELAGO step 1).
- **The chain's docs**: ARCHIPELAGO gets a head note pointing here; its table is one lobe.
- **The flora**: PLANET fixes the mixed layer at 26–28 °C; Earth kelp dies above ~20. "Kilometres of kelp reef" on the shelves is this planet's
  tropical weed forest (FLORA's, TAXA's), or it sits in an upwelling the plate map has to justify. To be decided on purpose, not by the word.
- **The road** (ARCHIPELAGO step 5, DIRECTION): the crossings between members are the saddles; the drifters and the cruisers live there.
- **Land life** (the person, 25 Sep 2026): the islands will carry flora and, later, play on land — an extension of the game, not part of this doc.

## 7. The person's answers (25 Sep 2026)

- Continents far away, yes; "a Philippines situation, not an Australia"; Iceland or twice Hawaii is the ballpark; the sight of land in the
  distance, and many of them in various directions, is the goal — "there is no reason to arbitrarily leave the world submerged".
- Latitude 10–20: yes.
- The chain's members: about six with visible peaks (two great, one awesome, two fine, one barely) and a dozen drowned, old or submerged;
  islands that blend into the floor with some rising higher. Asked whether that is plausible: it is a seamount province (§3).
- Plate direction: no preference; speed: whatever gives a believable, fun, messy series of islands — the slow plate's cluster, accepted.
- Ice: never considered; the terraces and the drowned rim are liked; what ice does to them is §4. Taken as Earth-like glacial cycles.
- **Accepted (25 Sep 2026): the cluster on a slow plate as the model, revising ARCHIPELAGO's single chain.**

**10 Nov 2026** (asked what comes next for the chain):

- No planet map; Planet-Viewer is Overworld's only. The plume's history as the model that hands over the members: agreed completely.
- **All six members reachable, eventually.** Realistically far apart if that is how far apart they are, and the whole world playable: "we can make
  a huge world, we just need to discuss how best to do that" (§10).
- **The test for any change**, our island included: not "make the world bigger" but "represent the island chain more accurately, and this piece is
  not accurate for x, y, z reasons" — accurate relative to this alien planet's Earth-like conditions. A lot of work has made the ecology feel
  believable; moving, adjusting or changing it is fine when it passes that test. Treat it less as a game than as a simulated ecology.
- **The giant gets its own attention later**, rivers included if a thorough look finds them plausible; rivers look expensive with the water
  physics as it is. Land can be ignored for now, until foliage can be made really cheaply: meanwhile it is "an awkward brown mountain".
- **Believability within scope, above all.** Not a straight line in one direction; different elevations and ages; space between things is fine,
  and long crossings are fine (fantastical things can later be placed between or around otherwise believable areas). As cool and
  player-friendly a space as a believable reading of the ecology allows. Some islands of the planet may be huge, near-continents, or tiny and far
  away: not shown here. The picture: the Galápagos or the Seychelles or something smaller — better, **several clusters at different
  elevations** — with enough formations that two areas that are "the same" in many ways look and feel different. Sameness where nature is
  samey is accepted.
- **The order of the work:** first a world that could stand on its own as a believable ecology for this planet, its conditions and its animals;
  only then the uniqueness and the human-positioned things that make a game fun.

## 8. Open, and the build

Open for the person, not to be decided here: the region's exact layout (picked on §9's page, as the chain was drawn on map.html); the weed
forests' warmth (§6); §9's and §10's open lists. Settled 10 Nov 2026: which member is which comes from the model, not from a pick; the world
grows to hold every member (§10).

The build, in order (rewritten 10 Nov 2026; the old one began with `globe.html`): (1) the region model (§9) and its page, ours and the giant
pinned (built v11.94, §9.1); (2) the person's layout (seed 32, 10 Nov 2026); (3) SEAFLOOR §4's formations as `islandH` terms by a member's age and state, each passing §7's test on our
island before it lands there; (4) the engine for a world that size (§10), every step invisible; (5) the records into `ISLANDS`, the horizon tier
first, then reachable — the game's own square first (its eleven members, the sill as the model's old track, the chemocline by the basins:
it needs no engine work, the square exists; **built v11.102**, §9.2); (6) the colonisation times (SEAFLOOR §6) and the young members' surface (SEAFLOOR §5). The giant's land is its own pass.

## 9. The region as a plume's history (10 Nov 2026; agreed in principle, the stages proposed)

The members are not placed; a plume is run and they fall out of it. The inputs are §2's facts and a handful of knobs: the plate's speed and
heading (1–2 cm a year, the old end north-east), the plume's flux over time (the pulse), its footprint (~100 km), the plate's elastic thickness,
the sea-level curve (Earth's glacial cycles, §4) and the reef's growth rate.

1. **The head.** A plume arriving builds a plateau of thickened crust: the province's platform. The game already says so — the basin floor at
   −1100 stands 2.7 km over the plate at −3800 (PLANET, The basin). Earth: the Galápagos platform, the Mascarene Plateau.
2. **The tail.** Volcanoes on the plateau, each born where the plume's footprint meets an old weakness (a fracture zone, an earlier rift), its
   volume the flux of its time. The pulse makes clusters in time and the plate turns time into distance: **clusters along the track, each one
   scattered, not a line.** At 1.5 cm a year, 20 Myr is 300 km of track (the Canaries: 21 Myr, 500 km).
3. **Each member's rise and fall.** Thermal subsidence; **flexure** — every new volcano bends the plate into a moat round itself, sinking its
   neighbours (Maui and Lanai sink under the Big Island; ours drowns beside the giant, which gives its subsidence a cause), and an arch beyond
   that lifts older members (Makatea, an atoll raised 113 m on Tahiti's arch; PLANET's "moat and arch, 50–150 km out — nothing at this scale"
   is at this scale now); the sea level; erosion.
4. **The reef against relative sea level decides the state:** high island; rim and lagoon (ours); atoll; raised atoll (limestone cliffs and caves
   on an arch); **carbonate bank** — sinking slowly enough for the reef to keep up: a flat, lit, shallow sea tens of km across at −10 to −60, dry at
   every lowstand, so karst and blue holes across it (Saya de Malha, 40,000 km² on the Réunion hotspot's track; the Great Bahama Bank's blue
   holes); guyot (the reef outrun: a flat top from −100 to −1000); seamount (never surfaced). The Seychelles' granite is a continental sliver and
   has no place here; its bank's form does, by this route.
5. **The water.** The old tracks' ridges enclose basins on the plateau; under a basin's sill the water is the chemocline's (PLANET); outside, the
   flank's deep is oxic and cold. A member inside and one outside are different places below −450. The current enters through the gaps (the
   upwelling), islands shelter one another's coasts and shade one another's wakes, and a bank turns the tide into streams. These are where two
   members of one age stop being the same. (Built v11.117: the islands' wave shadows and wakes, world.js `SHELTER`; the gaps' jets and
   the banks' tidal streams are not.)

Out come records for `ISLANDS`, each with its age, volume and state, and each member's colonisation time (SEAFLOOR §6) with them. `ISLANDS[0]`
and `[1]` are pinned: the model is tuned until they fall out of it, never overwritten. The model is a recipe (the repository's rule 3): run at
load from its seed and knobs, not typed as records. Its page sits beside map.html — the knobs, the province, the game's world on it — and the
person picks the layout. ARCHIPELAGO's young shield and seamount stay if the model puts something there.

What the model asks of the code: `CHEMO` is one constant (world.js); a deep outside the basin wants the chemocline's depth by place, or an oxygen
field beside the nine.

Answered by the person (10 Nov 2026, the second round): **a second basin may have its own sill and so its own chemocline** — the −450 is our
basin's, not the planet's (Cariaco's sits near −250 behind a 146 m sill); **ours is not young** — "whatever age gives the greatest variety and
the most tools and creative options", the creatures' own ages being as vague (DIRECTION, Open 1, closed: an input to the model, chosen when it
is built); **the stages: "that looks awesome — go ahead and build it."**

### 9.1 As built (v11.94, 10 Nov 2026)

`src/region.js` (`regionModel`, `regionGrid`, `regionBasins`, `regionSeen`; the knobs `REGION_K`, the pins `REGION_PINS`), drawn by
`region.html`, checked by `test/region.js`. In `order.txt` but not called by the game: its records go into `ISLANDS` with §8 step 5. What the
stages became, and what running them taught:

- **Ages.** Ours 3 Ma (the person: not young, the most variety); the plate 1.06 cm/yr, so the giant 1.31 Ma; the history 30 Myr, the track
  ~320 km, turning 3°/Myr (a quarter circle). Ours at 3 Ma comes out a rim at sea level with a living reef and the giant 900 m with one — the
  records' states — with no hand-setting beyond their volumes (82 and 297 km³, tuned). Erosion (0.45/Myr) and the waves leave nothing high
  past ~4 Myr: every high island in the province is from the giant's pulse or the one waxing now.
- **The births** are a power law (N(>V) ∝ V^−0.75, the smallest 6 km³): most are seamounts that never surface; a pulse makes ~6 over
  30 km³ and ~2 over 100. A pulse is pinned at the giant's birth, another waxing now (ARCHIPELAGO's active young shield; `young`).
- **A slow plate's reefs never drown.** Subsidence here is ~0.05 mm/yr (the loads are small: the giant's moat is ~200 m), so a reef top sinks
  ~5 m between highstands and every deglaciation's sea simply comes back up to it; reef growth rate makes no difference. Left alone, every
  old member is an atoll or a bank — the Tuamotus — and the game's own sill (drowned shields at −150 to −410) could not exist. **What stops a
  reef here is PLANET's own rule:** the lime polyps win only in clear, bright water. The current enters across the province's upstream face
  (the game's: the gap in the sill), and a member with nothing upstream to shelter it within 90 km (`fedL`) sits in the open ocean's fed water,
  where the weed takes its shallows: no reef (`fedK` 0), so it is planed and sinks — the guyots. Seed 32: all 28 guyots are fed; 103 atolls and
  banks in the lee.
- *v11.121 (analysis_archipelago §6): `erode` 0.15 (high islands to ~10 Ma) and `Te` 15 (α 31 km); every member the edifice that holds its
  volume (7° land on 12° flanks), the awesome shield held at 2,533 m; the high islands' barrier reefs built. The numbers in this list are v11.94's.*
- **Flexure is small at these sizes** (α 15.7 km at Te 6 km): the arch is ~1.4% of the moat, metres. No raised atoll comes out of any seed;
  §9's Makatea needs a Tahiti-sized load. The awesome member's moat (735 m under a 2,600 km³ shield) is the largest effect.
- **Colonisation comes free:** each member's first light and the nearest lit member then. Seed 32: median 11 km from a neighbour, the
  longest 54 km, one from afar (the founders).
- **The basin: the model does not make ours.** Its ridges are saddles at −1000 to −1500; it encloses basins of its own but none round ours.
  (v11.96 refined which go anoxic: a sill between −100 and −1100, so the inflow is the oxygen minimum's water, 10 km² or more — seed 32's
  big dark is then the 320 km² basin west behind −957/−980; its 1,260 km² basin behind −1273 takes ventilated deep water and stays oxic.) With the game's own ground inside its square, the water beside ours reaches
  the open ocean over ~−1060. The game's chemocline at −450 wants a sill near −430 all round, which a hotspot province does not build. Open
  for the person (below).
- **Births inside the game's square are kept and flagged**: the game has only floor there. Seed 32 puts a 308 m, 3.1 Ma island 20 km north
  of ours (in the awesome shield's moat). A proposal for §8 step 5, to be judged by §7's test, not built.
- **The default, seed 32** — of 60 surveyed, the nearest to the person's picture of 25 Sep: an active shield of 2,533 m (1,337 km², 47 km
  north-west of ours: the awesome one), the giant 900 and another of 820 (the great), 308 and 243 (the fine), 50 and ours (the barely); 5
  over the horizon from ours (the giant and the 308 on an ordinary day, three on clear days); 47 guyots, drowned banks and seamounts; 2,005 km²
  of land. region.html surveys any 30 seeds under any knobs.

**The person's answers (10 Nov 2026, the third round):**
- **The basins: "let the model's basins decide how it naturally should play out."** The −450 chemocline round ours goes. Seed 32 at a 1.1 km
  grid: the water round ours is open to the floor (out over ~−1060 east, −969 south, −1225 across the sill's corner); the nearest silled
  basin is 28 km west, between ours, the giant and the awesome shield (317 km², sill −980, chemocline −1000, floor −1363); the next 63 km
  east (−1134) and 116 km east (1,264 km², −1295). About 1% of the sea floor in the province lies under a chemocline. What the −450 carries
  today — `CHEMO` in ten files (the milky plate, the seep line, the iron domes, the poison by feeding, the anoxic manganese plain, the
  abyssal's rim) and eight envelopes — moves to where the basins put the dark, or is re-derived for an oxic deep (DIRECTION's "what is at the
  bottom" with it). The darkness of depth is the light's and stays where it is. A basin's sill comes out of a coarse grid here; the build
  computes it at the game's grain.
- **The layout: seed 32** (§8 step 2, done).
- **The proposals inside the square: accepted** — "the world we have now is nice but we are going to need to make some big changes, so
  that's ok." Seed 32 puts eleven members there: the 308 m high island 20 km north of ours, five atolls (three awash, two just under), five
  seamounts; the hand-built sill (world.js `SILL`) is to become the model's own old track.
- Still open: whether the reef on the fed face is none (`fedK` 0) or a little.
- What the deep becomes under the basins, the pit struck and the constructors' structures: **DEEP.md** (designed 10 Nov 2026).

### 9.2 The square from the model (v11.102, 11 Nov 2026; the person: "go ahead, start rebuilding the square")

Every member whose ground reaches the world (the square and the far layer's 2 km past it) is a record in `ISLANDS`, made at load from the seed
and the knobs (region.js `rgBuild`; DESIGN, The region). Not only the square's eleven: a member outside whose flank reaches in is the square's
ground there, and leaving it out would have left a flat floor where the model has a mountain. Seed 32, what that is:

- **The north-west corner is the awesome shield's southern side** — its coast crosses the corner (land from (−25.8, −16) to (−12.5, −25.8) km),
  its flank down to its moat at −1730. The model's active shield of 2,533 m, 47 km off, built with the giant's kit (an "awkward brown
  mountain" for now, as the giant was: the person, 10 Nov 2026), a caldera, flows down two rift zones on the fracture grain (one pointing at
  the 308 m island), no shelf (its lava reaches the sea). Its own pass, like the giant's, is later.
- **The 308 m island 20 km north** (m138, 3.1 Ma, older than ours): land 5.4 km in radius on a 4 km shelf cut by the waves into it — the model
  drew its coast at 8.3 km and no shelf; the shelf is cut into the land, so the flank stays where the model's 12° cone puts it (to have
  added it outside put its foot 3 km from ours). Two younger seamounts the model put on its land (0.99 and 2.62 Ma) are not built: the model
  draws every cone from the plateau, and a birth on another member's flank there is a cone inside it.
- **Ten atolls and two banks**: ours scaled to each reef's ring, the rim at the reef's top today — awash, with islets to +6 to v11.498 and since v11.503 motus over the highest tide on the side the waves strike (world.js `MOTU`) (m134 south-east,
  m140 south, m115, m124, m152 past the edges), or under (m141 −5 east, m131 −17 north-north-east, m139 −22 on the 308 m island's shelf edge, m133
  −21 and m148 −46 past the west edge) — and the lagoons deeper on a wider ring. The north-east corner is the edge of a carbonate bank 32 km
  across (m122), its flat 20 m under; another (m127) lies past the east edge.
- **Three seamounts and a guyot**: m146 (−371) and m147 (−348) east of ours, m143 (−607) on m141's flank; the guyot m136 (−370) past the north
  edge. Their upper 200 m bare and knobbed with pillow mounds 30 m high: the deep gardens and the relict's rock, which to v11.101 were the
  sill's summits.
- **The floor is the model's**: −1100 beside ours (the pin), −1730 in the awesome's moat, −820 at the south-west corner. **The sill is
  gone**, and its gap's jet with it; the current's upwelling is every member's own (each upstream flank), blended where two meet.
- **The basins decide the dark** (the person, 10 Nov 2026): one silled basin in the square now, 12 km² behind −1010 between m131, m141 and
  the bank's flank (its chemocline −1030, its floor −1170) — the first anoxic water the player can reach. Ours, the giant and the floor
  between are open.
- **The apron** covers 87% of the floor under −700 (every island's debris; the ooze the rest). The awesome shield's run-out is capped at
  the giant's 11 km: more land feeds a thicker apron, not a longer one (its turbidites pond in its own moat).

What the sill's own life became (census, 200 days, nothing loaded): every kind holds; the square's capacity is 3.7× v11.101's (765,000
against 205,000: the atolls, the banks and the high island's shelf are reef and shelf). **The relict** (SEAFLOOR §3: bare rock −280..−450,
"the sill's") keeps 14 km² of the 38 it had once walls count as rock (the drowned atolls' walls, the two seamounts' summits; the loaded
cells see slope), but on paper only the summits (the ledger sees no slope), so it starts the off-screen model at 3. **The darkrind** (the
reds' crust at the light's floor in the clearest water, FLORA) loses its home: 4 ha against 252 — every bare rock that high now lies in some
island's fed water. Open for the person: let the darkrind go, or let its clear water be somewhere the model has (a drowned summit up-current,
past the square: §10). **The person (11 Nov 2026): the darkrind "fine being off for now"; the relict "increased a bit" and the deep gardens
onto the banks' and atolls' deep slopes — both by the reefs' carbonate cap, v11.107 (DEEP §3): the relict 81 on paper in the old square (3).**

Not yet: the members past the square that show over the horizon (the 820 m m154 and the 243 m m155 are built because their feet reach in;
the rest wait for §10's per-member horizon meshes); the young members' fresh surface and the colonisation times (§8 step 6); the fed face's
reef (`fedK`, still open).

## 10. A world that size (10 Nov 2026; agreed — the person, 11 Nov 2026: "engine work for a bigger world is great", "get started" — being built, §10.1)

What is already unbounded: `sample()` is analytic, and JavaScript's numbers are doubles, so the sim, the physics, the ledger's values and the
saves are exact at any distance. The limits are what is kept per cell for the whole world, and what the GPU gets as float32.

- **The GPU.** Every mesh's vertices local to its own corner, the mesh placed at the corner: three composes the model-view matrix in doubles, so
  the large numbers cancel before float32. The pools and the far regions relative to a render origin that re-snaps as the player travels (a
  re-snap rewrites the pools' matrices: rare). The terrain is written in world coordinates today (chunks.js `buildTerrain`): 2 mm at the square's
  edge, about 1.6 cm of vertex jitter at 200 km.
- **The ledger.** Its tables are dense (50 entries × five Float32 and a Uint8 × 57,600 cells, about 60 MB) and cannot grow. Two tiers: fine cells
  near the player, the same model on coarse patches beyond — the off-screen model is already a model — a patch split into cells by capacity as
  the player comes and merged as they go. The point records (broods, carcasses, the line) as they are.
- **Cells.** No `NCELL`: a cell is an (i, j) in a hash. The square's edge, the clamp and the apron go; the region's own floor is the edge.
- **The whole-world things become windows:** the water and floor maps (1440², and the texture units are full) scroll round the player; the big
  structures, the impostors and the landmarks stream by region as the far terrain has since v11.58; `sample()` finds its islands through an index
  of the records' reaches instead of a loop over every one; the horizon tier keeps a mesh per member, built as it comes within the disc.
- **Order, each step invisible** — the world at any place the same to the bit, and a test that says so: the records' index; the local origins;
  the cell hash; the ledger's tiers; the windows. Then the world grows to what §9 gives.

Not proposed: separate windows per cluster with a fade between them. The crossing is part of the world.

### 10.1 As built

**The person (11 Nov 2026): "yes, ±70 km first."** The world grows first to ±70 km (140 km a side), which holds every member that shows from
ours (the giant, the 308 m island, the awesome shield, the 820 and 243 m islands); the province (300+ km of track) later. That size changes the
order. At 70 km float32 still holds the ground to 8 mm, so the local origins wait for the province, and a cell grid of 652² is a plain larger
array, so the cell hash waits too. What stands in the way at ±70 km is what is kept per area of the world: the maps (1440² over the square at
36 m; 490 MB of the CPU's arrays at that grain over 140 km) and the ledger (50 entries × 21 bytes × 425,000 cells, ~425 MB, and a paper census
of every cell at boot). So: (2) the maps as a window round the player; (3) the ledger in tiers; (4) the growth to ±70 km — the cell grid, the
clamp, the records reaching the new edge, the chemocline's flood, the horizon's box. Then, before the province: the local origins, the cell hash,
a horizon mesh per member.

- **Step 1, the records' index (v11.103).** world.js `RIX`, `recsAt`: a grid of 2 km buckets, each with the records (in ISLANDS order) whose
  reach or apron's run-out touches it; `sample()`, `apronAt` and `coneK` read their bucket instead of every record. Seed 32: 22 records in
  68 × 60 buckets over 136 × 120 km, 1.2 a bucket on average; `sample()` 1.21 µs against 1.99 over that extent. The world is v11.102's to
  the bit (test/records.js, the index against the old loop at ~110,000 points; and against v11.102's own code at 150,000). What v11.102 taught
  the rest of the plan: `sample()`'s cost is the island records it must compute where they overlap, not the loop — each record's bound table
  (v11.102, region.js `rgBound`) is what keeps that down, and a world of the whole province is mostly open floor between clusters, so the
  per-sample cost should not grow with it; the horizon tier's one mesh does (1.1 s of build for 20 records), which is why its per-member
  meshes are in the windows' step.
- **Step 2, the maps as a window (v11.104).** scene.js `WM_HALF` (120 cells, the v11.65 square), `WM_O` (the window's centre, the shaders'
  `uWmO`); far.js `WM_A` (the anchor: the v11.65 square's corner, a fixed grid of 36 m texels), `WM_I0`/`WM_J0` (the window's corner on it),
  `wmRecentre`, `wmShiftGen`. Every map read is relative to the window; once the player is half a half-width from its centre the window is
  centred on them again by whole regions — the overlap rolled, the uncovered strips (a quarter of the window away at least, where no far region
  stands) filled coarse a slice a frame — so a moved window holds at a place exactly what one filled there would. It moves only when the world
  is wider than it: not yet, so the maps are v11.103's to the byte (test/maps.js; with the window patched to half the square, a move of 10 km
  leaves every read in the overlap the same to the bit and the strip as a boot fill puts it).
- **Step 3, the ledger in tiers (v11.105).** ecology.js: the fine box (the v11.65 square) keeps its cells; past it coarse patches of 8×8 cells
  run the same model, each hunter's response tabulated from its cells at the census so a patch's mixing does not feed it prey it would not
  reach; a patch near the player splits into its cells and merges back when they have gone (DESIGN, The ecology). The person (11 Nov 2026),
  asked whether a coarse patch looks different: it does not — a coarse patch is only how a far place's animals are counted; the loaded cells
  are always fine, and a patch splits into cells by capacity before any of them loads. While the world is the square there are no patches:
  v11.104's ledger to the bit (test/ledger.js; and with the box patched smaller, the coarse ring against the fine within a few percent for
  every kind but the two rare deep hunters).
- **Step 4, the growth to ±70 km (v11.106; the person, 11 Nov 2026: "go ahead with the growth to ±70 km").** world.js `GRID0` −208,
  `GRIDN` 656, `WHALF` 70,520: the world is cells −208…447, 141 km a side. Cell (0, 0) is still the v11.65 square's corner and `HALF` its
  anchor, so every cell keeps its place and its seeds; `gridIn`, `gridIdx` index the dense tables over the world (the loaded cells, the far
  layer's structure and card caches: 430,336 cells). The far regions are 164² (a window round the player for the scan, a list for the loops),
  the ledger's patches 82² (5,824 coarse round the box), the maps' window moves, the clamp is ±WHALF. The records (region.js `rgBuild`) are
  built in two passes — the 20 that reach the old square as v11.102 built them, then the 25 the world alone reaches (the low island m150 58 km
  west, banks and atolls), by an rng of their own — and the floor's lattice is v11.102's grown by whole nodes. The old square is v11.105's
  to the bit: its ground and nine fields at 150,000 points, its maps to the byte, its ledger to the float (every kind, 40 days), the chimney.
  **What it changed: the chemocline's flood**, now over the world at the game's grain. The moat round ours and DEEP §5's basin 28 km west are
  one water there, 603 km² behind a sill at −999 (an atoll's foot 33 km east-south-east, 25 m over the model's floor; to v11.105 the square's
  edge let the moat out east), its chemocline −1019, its floor −1384: 414 km² of the old square's floor under it, 127 km² within 10 km of
  ours. The model's own grid still has ours open (its cones are not the records' flanks). The person (11 Nov 2026): "believability is the
  deciding factor". Built v11.108 (DEEP §5): a silled basin is anoxic only when the food raining onto its sill outruns its inflow's oxygen,
  and none in the world does — the moat round ours is still water, oxic.
- **Before the province (the person, 11 Nov 2026: "go ahead and do the engine work"): a horizon mesh per member (v11.109).** horizon.js:
  each live coarse cell of v11.102's pass belongs to the record it lies deepest inside, each member is a mesh, built nearest first (from ours
  the giant's land after 5.4% of the build) and culled by its own sphere; the union is v11.107's one mesh to the bit (test/horizon.js). For
  the province the members beyond `HZ_FAR` will be left unbuilt and built as they come in; nothing streams yet. Next: the local origins,
  then the cell hash.
- **Local origins (v11.110).** Every mesh that held world coordinates holds them local to its own corner and is placed there — a cell's group
  at the cell's corner (terrain, its own flora, its structures' shadow proxies, its plumes, its falls), a far region's at the region's, each
  horizon member at a lattice point by it — and the flora pools relative to a render origin that re-snaps to the player's kilometre square
  once 4 km off (chunks.js `ORIGIN`, `poolSnap`). three composes the model-view matrix in doubles, so the GPU never cancels a large
  translation against a large vertex: at 300 km that would have been ~3 cm of swim. The shaders needed nothing. Everything is where it was to
  within the old floats' rounding (test/origins.js: as built against world coordinates, at ours and 36 km out). Not moved: the snow, blood
  and debris points near the camera (8 mm at 70 km; for the province — moved in v11.113). Next: the cell hash.
- **The cell hash (v11.111).** No table is the world's size any more: the loaded cells (chunks.js `chunks`, one `Map` by `ckey(i, j)`, a
  number for any cell within 112,000 km; `chunkIJ`, `chunkAt`), the far layer's structure and card caches and its regions (far.js; a region
  numbered from cell 0, the world's edge `RG0`/`RG1`) — to v11.110 dense arrays of 430,336 cells and 26,896 regions, which a province would
  have made millions. The same cells, regions and contents load as before at ours, 36 km out and in the far south-west (node, against
  v11.110), and test/cells.js pins the lookups. **What the province still needs** (none of it built): the world's bounds lifted — the clamp
  (`gridIn`, `WHALF`), the apron at the edge — with the model's own floor as the edge; the ledger's coarse patches, dense over the world (82²
  today, a tier coarser again or a hash past a few hundred km); the members beyond `HZ_FAR` left out of the horizon until they come in; the
  near particles (snow, blood, debris) against the render origin; the records' index and the chemocline's flood over a window, not the world.
- **The province (the person, 11 Nov 2026: "go ahead with the province").** The model's 159 members' feet run from 69 km west of ours to
  300 km east and from 93 km north to 121 km south: lopsided, its old members trailing east. A square round ours big enough would be ±305 km
  and mostly empty, and the ledger's coarse patches over it ~100 MB; so the world becomes a rectangle round the province. Three steps:
  **v11.112, the world as a rectangle** (world.js `WORLD`, `WX0`…`WZ1`, `inWorld`, `worldX`/`worldZ`; every user per axis; ±70.5 km still,
  so nothing moves — the ground at 150,000 points, the records, the flood the same) **and the ledger's coarse patches censused near the
  player** (ecology.js `ECO_PR` 40 km at boot, nearest first, `ECO_PN` a tick as the player travels; the rest wait, out of the model, at
  their equilibrium). **v11.113, the horizon by sight** (horizon.js `hzWatch`, `hzSight`, `hzStep`: a member is built once its top could
stand above the camera's horizon, nearest first, one at a time; from the water at ours 6 of the 35), **the flood over frames** (world.js
`chemoGen`, `chemoStep` a slice a frame; anything that asks first finishes it) **and the particles on the render origin** (the snow, debris
and blood in doubles, their GPU copies against `ORIGIN`; the rain about the camera; the origin follows the camera). **v11.114** took the
  records' fill off the banks (found on the province's map: their lagoons met at up to +90, ~4,000 km² of false land over the province).
  **v11.115, the growth:** the world is the rectangle round the members' feet, x −75.7 … 306.2 km, z −101.5 … 125.6 km (1,776 × 1,056 cells,
  382 × 227 km); every member that reaches it is a record (`rgBuild`'s third pass, after the old square's and ±70.5 km's, so those are as they
  were): 122 records, 37 members struck under a neighbour's flank — the new 75 are 41 atolls, 25 banks and 9 guyots, all east of ours, no new
  island above the sea but the reefs' crests. The ±70.5 km world is v11.114's to the bit; the flood keeps its lattice (the moat 603 km² behind
  −999 as before) and finds eleven silled basins, none anoxic (the nearest 0.81); the ledger's 28,404 coarse patches wait uncensused past
  40 km, their hunters' tables by row (25 MB, not 52); a save's patches move to the same cells. The province is the world.
- **v11.136, the world widened (the person, 13 Nov 2026: "go ahead with widening the world's edge").** Since the composites (v11.134) the
  members stand 30–50 km apart, and the box cut the platform east and south (x 306, z 125.6 km; the platform runs to 332 and 139). The world
  is the rectangle round every member's reach and the whole platform with 30 km of open sea past the farthest, on the 8-cell grid: x −110.1 …
  362.9 km, z −118.7 … 170.3 km (2,200 × 1,344 cells, 473 × 289 km, 57% more). Every cell keeps its place; the platform's grid grows from
  its old corner by whole nodes. The ±70.5 km world the same to the bit; the old box differs at 4.6% of a 1 km lattice — the platform made
  whole at its old edge, and the open plate past track age 16 Ma: the old end's 350 m lowering (v11.126) fell on the open plate too, a
  straight step across the floor where the curving track's age sweeps by in 2–4 km, and is the plateau's alone now. The ledger's coarse
  patches 45,300 (their tables ~40 MB by v11.115's rate); boot ~7% longer (the platform's grid); the suite's census 18%.

**The province reviewed (12 Nov 2026, `analysis_archipelago.md`).** The west believable; the east's circles wrong in shape — land discs wider
than the volcanoes under them, reefs on the cones but none on the plateau that stood in the light at 24–30 Ma, rims crossing each other's
lagoons. **The person (12 Nov 2026):** the east one carbonate platform; the land shrunk to the volumes; high islands lasting about 10 Myr
(`erode` 0.15, "though I am not sure"); the giant's barrier reef with this work. The shape (12 Nov 2026): Earth's slopes (7° land on 12°
flanks, summits ~40% lower), the awesome shield pinned at 2,533 m. The build, three versions: the members' shape and clock with the high islands'
reefs; the plateau's platform; margins and lagoons (`analysis_archipelago.md` §6). Then (13 Nov 2026, §8): the platform a chain of banks over
drowned necks — the old end's relief and its necks swept (v11.126).

## 11. The far view: one light, many levels (7 Dec 2026; the person's order)

The person (7 Dec 2026), on what makes the world *"feel like a videogame"*: past a line the land is bright under dark clouds, and at night the land
near is moonlit and patched with cloud while far off it is *"generic night time dark"*; the distant water has *"a hard cutoff … a square rendering
line"*; green land is *"a distant view problem now"*; and trees far off, as other games draw them *"without insane performance cost"*. *"Let's
primarily discuss that as it's upstream of everything I'm seeing ingame right now."*

**What was found: one cause.** Above the water the frame is two passes (§10.1, DESIGN "The horizon tier"): the world to the far plane (`FAR`, 1.6 km
on the high tier, 1.0 on the low) and the horizon pass past `HZ_SEA0`·`FAR`. The horizon pass had its own copy of the light, and the copy fell
behind: its land lit by the sun's colour times the daylight, never the moon, never the cloud over the player or over the point; its sea a flat
mirror of the sky, with no glitter and no cloud shadows. The near water is a square grid (±1.05·`FAR`) cut by the far plane, a straight cut, so
where it ends the water's look changes along a line. And the trees are real to 450 m (`FLORA_FAR`) and the wood's shell beyond (DESIGN "The wood"):
from 450 m to a few kilometres a forest is a smooth roof.

**How it is done elsewhere.** The geometry gets cheaper with distance and the light never does: every layer calls the same lighting, cloud and haze,
so a hill 20 km off stands under the same cloud as the player's feet. The clouds' shadows as one texture every material reads; the sea one surface
to the horizon, the waves' detail turned into roughness as it shrinks under a pixel, so the sun's glitter runs on to the horizon (Bruneton, Neyret
and Holzschuch 2010, *Real-time Realistic Ocean Lighting using Seamless Transitions from Geometry to BRDF*); a tree as its mesh, a light copy, an
impostor (drawn from many sides into a texture at load, one card lit by its baked normals), then the ground's colour: past 2–3 km a tree is under
5 pixels.

**The person (7 Dec 2026):** *"Please go right ahead with 1, then 2, then 3. Most likely 4 in agreement with your realism suggestion about not
following the map for now."*
1. **One light for every distance**: the horizon's land by the world's own lights and each point's cloud. Built v11.288 (§11.1).
2. **The sea's seam**: the near water faded by distance into a far sea with the same glitter, roughness and cloud shadows. Built v11.289 (§11.2).
3. **Trees in the middle distance**: impostors (or a light copy) from 450 m to the far plane, the crowns in the shell's light beyond. Built v11.290 (§11.3).
4. **The land's colour stays as it is for now**, not the map's green (the map's ramp is a map's convention by height, v11.287, not what covers the
   land). Seed 32's land on a 200 m grid: 46% under the wood's canopy, 3% turf, 32% hay (the lees, as Earth's are brown), 18% bare rock; the mean
   from afar (0.32, 0.33, 0.21), a khaki. The canopy itself (`WOOD_C.col`) is a real forest's dark olive.

### 11.1 As built (v11.288): one light

- **The horizon's land** (horizon.js `HZ_LIT`, `hzLight`): the key and the fill the world's terrain has — scene.js `sun` (the sun by day, the moon by
  night, its strength the beam at the player) along the luminary (`uFogS`, the key's own direction in air) and `hemi` by the normal's tilt —
  read each frame, their intensity over `LI`, so three's Lambert and Phong sums and the horizon's are one; the key times the point's cloud.
- **The clouds' rule, one for all** (clouds.js `cloudK`): the point's beam over the player's, which the key already carries. On the direct light
  of the surface, of everything lit in air (scene.js `LIGHT_CLD_LIT` at three's `lights_fragment_end`) and of the horizon's land. A face under
  less cloud than the player is brighter, to the whole beam: to v11.287 the land's was left as it was (so from under a cloud the near land in the
  sun was as dark as the player's) and the surface's capped at 4.
- **Over the deck no shadow** (clouds.js `cloudSh`): a point over `CLOUD_H` + `CLOUD_T` (1,550 m) is in the sun, one inside the deck under the
  share of it above. To v11.287 the field was read below any point over the base.
- Seen (the pictures in the chat, 7 Dec 2026): from 80 m over the stage up m168's flank, at noon, under a broken deck with the player under a cloud, and
  under a full moon — the line at the far plane gone in each.

### 11.2 As built (v11.289): one sea

- **The roughness** (scene.js `SEA_RGH`, `seaRough`, `ripVar`): every slope the surface stops drawing — a wave faded by the grid (`aSpace`) and
  where its phase turns past `SLOPE_AA` a pixel, a ripple ring past `RIP_FAR`, a capillary past a pixel — leaves its mean square under the pixel,
  `su2`: the waves' from their slope's amplitude, (ak)² (κ 0.588, their sharpened shape's; v11.291 — to v11.290 a², the k left out), the rings' measured from their own tiles at load (`RIP_VAR`, each
  ~0.011–0.013, times the gust's square, `GU2` where the gust is under a pixel too), the capillaries' a²k²/2. The drawn surface and the roughness
  add to the same sea (Bruneton et al. 2010).
- **Where it goes**: the glint's lobe (Beckmann m² = 2/502 + `su2` as Blinn-Phong's shininess); its masking (`seaGk`: Smith's, height-correlated,
  where the slopes are filtered — three's Blinn-Phong has N·L N·V, which darkens toward grazing, so the road toward a low sun went out as its slopes
  went into the lobe); the mirrored ray, which climbs by the facets that face the eye (√(y² + π`su2`)), and the Fresnel's incidence (√(cos² +
  π/4·`s2t`), v11.291: by all the slopes, drawn or not — to v11.290 `su2`; the law at that incidence Fresnel's own since v11.461, `seaFr`, 0.85 of a cube before, WATER.md Part 8); and the sun's and the moon's discs and sharp glare, which leave the mirrored sky as the lobe takes them (exp(−1000·`su2`)).
- **The seam**: over the last 0.6–0.97 of `FAR` (by distance, so round) the near surface goes opaque over the far sea's column (v11.291
  `seaUnder`: the water there as the fog chunk paints it under the surface from above; to v11.290 `seaCol`, the open ocean's one colour), the water under it the far sea's, and at the far plane it is the horizon's
  sea pixel for pixel: the disc (horizon.js `HZ_SEA_MAT`) is the surface's rule by hand — three's Phong term for term, the waves and ripples
  as roughness, the key the world's (§11.1) with each point's cloud, the foam by breaking (`seaBrk`), the milky sea by the gold at each point (to
  v11.288 the camera's: world.js `milkyAt` goes). `HZ_SEA_K` and `HZ_SEA_U` go.
- **The water dome** is unchanged — the water under the translucent surface; test/horizon_page.js compares with and without it with the surface
  drawn opaque, since the rough Fresnel lets the surface by the line pass more of it (by up to 92 of 255 there, against 22).
- Seen (the pictures in the chat, 7 Dec 2026), toward an 8° sun from 30 m: to v11.288 the far sea a pale mirror of the horizon's glow with a
  needle of glint and a line at 1.6 km; now a rough blue to a crisp horizon, the road of glitter from the near sparkles to it, and the clouds'
  shadows on it. At noon from 30 m and at 16 h from 80 m the same blue to the line, the clouds' shadows on it to the horizon; under the moon its road. From a swimmer's eye the sea by the line is
  darker (the facets that face the eye mirror higher sky) and the pale band under the horizon is gone.

### 11.2.1 The sea's lines from a swimmer's eye (v11.291)

The person, 7 Dec 2026, with two pictures from a swimmer's eye: *"a pretty clear area you can see, like a line where it clearly changes and
another white looking line as well."* Three faults of v11.289, each a line at the horizon:

- **The white line** over the deep sea: `seaRough` summed a² for the waves the surface stops drawing, where their slope's mean square is (ak)². The
  long swell's 0.30 m was 0.05 where its slope's is 1e-4, and the far sea's `su2` ~0.2 where the trades' is ~0.04 (Cox–Munk's at 7 m/s). The
  lobe that wide, under the masking, made a white line at the horizon, and the rough Fresnel kept the far sea dark under it. Now the far sea goes
  evenly from the sea's blue to the sky's; toward a low sun its road narrows to the sun.
- **The pale row**: the near surface is translucent, and the water dome behind it steps aside a pixel above the plane's horizon (its own test,
  `DOME_M`), so past ~790 m from 2.7 m (~430 m from 1 m) the sky came through the surface's last rows. The surface now goes opaque over the column
  wherever the dome may have stepped aside behind it (the ray's depth at the dome a pixel's step down, the waves' trough under it).
- **The band under the horizon and the darker line over it**, over the shallows most (a calm lagoon, 100–400 m out from 2.7 m). The Fresnel at
  grazing is the mean surface's (the drawn facets made wedges there, v11.7), its roughness `su2`: the slopes no longer drawn. Near the eye the waves
  are drawn, so the mean's Fresnel was a calm's; past them it took the waves' slopes and fell, 0.71 → 0.59 — a lighter band, then the sea line
  darker. It now takes all the slopes' mean square, drawn or not (`s2t`: `seaRough`'s w, `ripVar`'s y), the same near and far. With the
  roughness out of the Fresnel altogether the band went too, which is how it was found.
- **The column** under the surface's last stretch and the far disc was the open ocean's one colour (`seaCol`); over a lagoon or a bank that runs
  past 0.6 of the far plane it is now the water there (`seaUnder`, scene.js: the veil from above, as the fog chunk paints under the surface).
- Seen: over the lagoon in a calm from 2.7 m main showed the person's picture (a white line on the horizon, a dark band under it, then lighter
  water); now the rows rise evenly to the line, there and over the deep sea, toward a low sun and from 1 m.
- From a swimmer's eye the near water is ~7% darker within ~60 m: the near sea at grazing mirrors the sky as a wavy sea does, where it did as a calm.
  From a height (the view's cosine past `REFL_GRAZE`) the facets' own Fresnel decides, as before.

### 11.3 As built (v11.290): the trees to the roof

- **What was in the way.** The platewood's plates are a sheet thick. A copy of the tree, however good, is from a low eye at a kilometre a field of trunks with
  the plates edge-on between them — the real trees at 300–450 m were already that, and the shell (DESIGN "The wood") hid it past them by standing for the
  whole forest from 450 m. So the copies come with the shell's own help: it rises in two steps, not one (scene.js `woodK`) — to 0.6 of the canopy's height
  over 300–450 m (`WOOD_FILL`: the crowns' mass under the top two tiers and the shade under them, hiding the trunks' lower part and the floor between), and
  the rest of the way over 0.65–0.85 of the far plane (`WOOD_RISE`), where the copies shrink into their roots, so past that the roof is the forest as before.
- **The copies** (far.js `farPlatewoodGeo`; scene.js `WOOD_LOD`, `MATWDF`): the real tree to 220 m (90 on the low tier), then a 21-triangle copy on its pool's
  own instances to the near cells' edge (as the tidewood's, v11.188), then the far regions' 13-triangle copies (the top two tiers; the lowest is at the fill's
  line) to the roof. Their trunks are drawn in to the axis over 300–450 m: past it a trunk is under a pixel and drawn as scattered pink ones, which over 450–650 m (the first try)
  were a picket fence along a cloud's shadow from 40 m over the wood; so the regions' copies are crowns on the fill.
- **The same trees.** A copy that is not its tree swaps a cell's forest for another at the cell's 450 m edge. A tree's size, turn, variant and tint are now its
  try's hash (chunks.js `woodPick`) and the cell's stream only places it (three draws a try), so far.js walks the stream with sample() for the cell's grid and
  stands each copy on its tree: 4,841 of the wood's 4,842 (test/woodfar.js); 4% of the copies have no tree (the near's `clearOf`: a boulder, a trunk). Every
  platewood moved once for it (the same forest, other trees).
- **What it costs.** Region squares are 860 m and reach past the roof's line, so each region's copies are packed by the cell (`woodPack`): only the cells that
  are not the pool's and come within the line. Inside the wood, from the ground: 32,400 instances drawn against 11,900, the frame's triangles ×1.30 and its
  software-proxy time ×1.09; at the coast and the shore ×1.0–1.1. A wooded cell's far build 1.3 → 2.6 ms (spread over frames by `Q.farMs`); a region's lists
  now leave with it (they were kept for every cell ever built).
- Seen (the pictures in the chat, 7 Dec 2026): from 40 m over the wood up m168's flank, the crowns now go on from 450 m to ~1.3 km over a green fill and into
  the roof, where to v11.289 a smooth green roof began at 450 m; from 80 m over the stage the sparse coastal trees go on past 450 m.

### 11.4 The person's four (7 Dec 2026): the horizon, the sunset, the shade, the stripes — v11.292

The person on v11.291, with four pictures: the water line *"can look actually still quite like a single line. Is that believable?"*; *"the sunsets felt
a bit weak"*; and the clouds' shade, *"very much dark … sometimes seems very real looking, other times (especially at a far distance) it can make the
island look like a dalmatian."*

**What was found.** The crisp horizon is mostly physical: a breezy sea's far edge is a line, its haze thin over a few kilometres of sea. The sunset
did weaken, two ways: v11.289's far sea stopped mirroring the sky like glass (right for the trades' sea, ~10 m/s, mean square slope 0.055); and the
sun's disc was drawn darker than its own glow, the tone curve keeping its hue with no way to white, an older fault. The shade was too dark: a cloud
took 0.85 of all the sun's light, so a face in its shadow was lit by the sky alone, ~0.2–0.33 of full sun where a real cumulus shadow is ~0.3–0.5.
And from height, stripes running to a point on the horizon (picture 3).

**The person (7 Dec 2026):** *"Yes go ahead with all four. And 4 is great for being physical. always physical option."* Standing, beside the rule
of 3 Dec (CLAUDE.md): where a look can be had from the physics or by taste, the physics.
1. **The shade lit by the cloud's own light**: the light a cloud scatters down through itself on the shadow.
2. **The sun's disc brighter than its glow.**
3. **The stripes from height** gone.
4. **A calm sea mirrors the sky**: as a calm does, not by a knob. (The calm already smooths the sea, `SEA_CHOP`: the far sea's mean square slope
   0.0078 in a calm against 0.055 in the trades, its Fresnel at the horizon 0.67 against 0.42. I first told the person the calm stayed as rough as a
   breezy sea: a misread of the probe, corrected in the chat.)

### 11.4.1 As built (v11.292)

- **The shade** (world.js `CLD_DIFF`; clouds.js `cloudC`, `cloudKs`; scene.js `LIGHT_CLD_LIT`, `LIGHT_CLD_POST`; atmosphere.js the surface;
  horizon.js the far land and sea). A cumulus of optical depth ~25–30 and asymmetry 0.85 sends ~1/(1 + 0.75·(1 − g)·τ) ≈ a quarter of the sunlight
  on its top out of its base, scattered; its direct beam is nothing. So the direct light takes two shares: the diffuse 1 − 0.75·c (`CLD_DIFF`), the
  beam and the glints 1 − 0.85·c (`CLD_SHADE`, as before: the glitter, the caustics, the shafts and the sharp shadows are the beam's). Measured on the
  same ground from 80 m over the stage at noon, with and without the shade: 0.155 → 0.21 of the sunlit ground on screen (the median, after the tone
  curve); the far island from the stage 0.33 → 0.37. Simplified: the cloud's light still comes from the sun's direction (weighted by the face's
  cosine, and three's shadow map still darkens it) where it comes from the whole base.
- **The disc** (atmosphere.js the dome; world.js `SUN_DISC`; scene.js `skyLite2`). The disc is ~10⁵ times the sky's brightness at noon, past any
  display, so it goes on after the tone curve, display-referred: the beam's colour (`SKYC`'s sunlight) at full brightness, whitened while the haze
  along the ray lets more than `SUN_DISC.clear` (0.3) of it through — white by day, white-yellow ~4° up. Since v11.NNN (the colour audit) a pale yellow
  (`low`) from there to the horizon, with a small glare close round it (`glare`): 10⁵ is e^11.5, and the haze on a clear evening takes e^7 at 1° and e^10
  on the horizon, so the sun is the brightest thing in sight to the last minute. To v11.498 it was the beam's own orange there on a sky of that orange, and could not be seen. Past an
  optical depth of `air` 9 it goes to the deep orange, a disc one can look at, and past 16 to 24 the haze hides it; a cloud or a shower hides it at any height. The sea's mirror takes the same white. The glow round it (the haze's forward scatter, `MIST_L` beside
  `MIST_C`) takes the luminary's colour at the haze's luminance: a golden aureole round a low sun, where it was the haze's grey.
- **The calm's mirror** (scene.js `skyRefl`). The reflection mirrored the clear sky's gradient (`skyLite2`) and not the haze the dome shows along
  the same ray, so a calm's mirror lacked the horizon's haze and the glow round a low sun. `skyRefl` adds the haze along the reflected ray as the dome
  does: the near and far sea (`HZ_SEA_MAT`) alike.
- **The stripes** (world.js `SEA_WARP`, `seaWarp`; scene.js `swGLSL`, every wave sum). Each wave is one sine, so its crests run straight to the
  horizon, and from height a crest that points at the eye is a line the light draws to 1.5 km (`seaRough` keeps a component in the light while its
  phase turns slowly a pixel, and along a crest it does not turn). The stripes were the 15 m wave's crests, found from 28 m at 19 h by their angle
  (41° off the view: the wave's crests are `WIND_A`+0.36−π/2); a warp of the ripples' 40 m tile, tried first, left them as they were and was taken
  out. A wind sea has a directional spread of ~±30° and crests two or three wavelengths long; a swell's are long and stay so. So the wind sea
  (L < 20 m: the 15, 8.5 and 6 m) is read at a warped point, p + W(p): four slow sines (3 m, 127–193 m), the warp's slope 0.12 rms and 0.23 at most,
  so a wave's heading and length wander by ~±8° and ±13% and its phase along a crest turns by π every 3–4 wavelengths. Static: the crests run through
  it, forming and breaking. The physics (`waveH`), the surface's mesh, its slopes (with the warp's Jacobian), the fog's water line, the caustics' and
  the ripples' carry all read the same point; test/horizon.js runs the shaders' warp as JavaScript and holds it to the physics' to 3 mm.
- Seen (the pictures in the chat; main beside these). From 28 m at 19 h looking north over the shallows: main's lines converging on a point at the
  right of the horizon are curved, broken crests. From 60 m into a low sun: main's rows of glitter converging on the left are broken; a faint lattice
  of the swell's rows remains (a swell's crests are long). From 3 m at 14 h the sea is as it was. A 15° sun: a white disc in a golden aureole (main:
  an orange disc darker than its pale grey glow); 4° up, a pale disc; at the horizon the deep orange it was.
