# DESIGN — how tethys works, system by system

Reference, not a tutorial: read the section for the system you are about to touch (`grep -n '^## ' DESIGN.md` lists them).
Each section names the owning file and the knobs. The code's own comments explain the mechanism at the line; this file
holds the reasons, the numbers and what the person asked for. History and what has or hasn't been seen: `CHANGELOG.md`.

1. [World shape](#world-shape) — rings, sectors, biome ids, relief, cliffs
2. [Landmarks](#landmarks)
4. [Land](#land) — rim, skerries, island, the strand, the scuttler
5. [The surface](#the-surface) — waves, the mesh and its shader, the camera at the surface
5a. [The sky](#the-sky) — the clock, the sun and the moon, the weather, the dome shader, light by time, rain
6. [The medium](#the-medium) — submersion, gravity, flopping, splashes, land as refuge
7. [Visibility](#visibility) — the fog override, the water map, the dome, the through-water tint
8. [The far layer](#the-far-layer) — far terrain, structures, landmarks, impostors
9. [Flora and materials](#flora-and-materials) — the `FLORA` table, geometry kit, sway
10. [Structures, solids and cliffs](#structures-solids-and-cliffs)
11. [Contact](#contact) — colliders, hitboxes, pads, chains (arms, tails, tentacles), the bend, the snow
12. [The canopy](#the-canopy) — struck v11.81: the retention field
13. [Creatures](#creatures) — roles, predators, LOD, spawning, what was removed
14. [The player](#the-player)
14a. [The body's effects](#the-bodys-effects) — silt, bubbles, scraps; squash and stretch, banking, the stun; the flinch, the flush, the snap
15. [Performance and the quality tier](#performance-and-the-quality-tier)
16. [HUD, readout, compass, text](#hud-readout-compass-text)
17. [Determinism](#determinism)
18. [Hooks for things not built yet](#hooks-for-things-not-built-yet)

## World shape

`world.js`: `sample(x,z) → {h,f}` is the analytic terrain and the **condition fields** at a point, and the single source of
truth. Everything (cell grids, the far terrain, landmark search, structure and flora placement, spawns, the water map) reads
it. **The world is a rectangle (v11.112, `WORLD`: cells [i0, i1) × [j0, j1), x `WX0`…`WX1`, z `WZ0`…`WZ1`; `gridIn`, `inWorld`, `worldX`/`worldZ` the clamp) — since v11.136 cells −392 … 1807 by −432 … 911, x −110.1 … 362.9 km, z −118.7 … 170.3 km, 473 × 289 km: every member's reach and the whole platform with 30 km of open sea round them (v11.115–135 the province (GLOBE §10.1): cells −232 … 1543 by −352 … 703, x −75.7 … 306.2 km, z −101.5 … 125.6 km, 382 × 227 km round the region model's members' feet, the platform cut east and south) (±70,520 v11.106–114, cells −208 … 447, `WORLD70`, a square to v11.111); `NCELL` and `HALF` are the old square's, the grid's anchor (cell (0, 0) its corner) and the fine ledger's box, and the old square is v11.105's to the bit over 150,000 samples.** `CELL=215, NCELL=240, HALF=25800` (v11.65; 120 and 12900 from v11.58, 16 and 1720 to v11.57 — the island's own square is the middle 16 cells and is untouched to the bit, verified over 185,761 samples at every change — but once, on purpose: v11.95 struck the pit, and the 491 samples within 130 m of it are all that moved; the whole 25.8 km world of v11.64 likewise at 50 m). The geology it encodes is PLANET.md's Geology section (the caldera and its rim, the
shield profile, the terraces as rings, the collapse scarp and fan, the dike ridges, the rift arms with the
fissure, the flank cone); its parameters are the constants at the top of world.js (`WIND_A`, `CUR_A`, `RIFT_A`, `COLL`,
`DIKE`, `RIM_R`, `VENT`, `SEEP` (v11.96), `ISLE`, `FLANK_*`; `PIT` until v11.95) — and since v11.61 those constants are one record, `ISLANDS[0]` (to v11.279: since v11.280
every record is region.js's, none pinned, and the one-offs are gone, TETHYS.md; since v11.283 a record's `coll` its collapses' scars and `cfan` their fans, region.js `rgColl`): an island is a record
(place, turn, radial scale, noise offset, the profile as steps, the terraces, the rim, the collapse, the dikes, the rifts, the fissure, the cone,
the lower flank, its reach), `islandH()` is the geology in the island's own frame, and `sample()` takes the smooth max of every island in reach over
the basement with the highest island's conditions (the saddle between two is the max of both). Proved bit-identical for ours over the old square
and the whole world; the archipelago is more records. **The land term** (v11.62, ARCHIPELAGO step 2): a record's `land` block is the subaerial shield inside `land.r` — the surface a mix of a cone and an S-curve to the summit `land.h` (4° at the shore and the summit, 9° mid-flank), a wave-cut cliff `land.cliff` where `expoW` is high, rain gullies `land.gully` (`n` valleys on their own angle, cut toward a graded floor `h·t^1.8`, the planezes flat between, the depth the rain — 1 windward, `lee` in the lee — times a per-valley draw), the last flows `land.flows` as low young ridges within `hw` of a rift, a summit caldera `land.cald`; `hSmooth` carries the surface less a third of the cut. The kit's last constants went into the record too: `riftR`, the shelf edge off the terraces' band, the upwelling's `fade`, no lagoon without `rimR`. **The giant** is `ISLANDS[1]` at (−15400, 9200): land r 7000 to 900 m with a caldera (r 700, 110 m), 36 gullies, flows on rifts 2.6 and 5.74, a 1 km shelf, the terraces 8000–8800, the flank at 12° to the floor at ~13.8 km, `reach` 16000; its foot reaches ours (the saddle −927 at 4.5 km from our centre); its centre is 2.5 km past the edge until `NCELL` grows (step 4). **The lower flank** (v11.28): beyond the apron's toe (`FLANK_R` 1560, wavy) the floor
does not fall into a void but goes on down the seamount's flank — the slope ramps with no crease from the apron's 5.7° to 16.7° over 250 m
(`FLANK_S0`, `FLANK_W`), eases to 12.4° between 600 and 2600 m beyond the toe (`FLANK_S1`, `FLANK_A/B`), ribbed ±15% by sector — −320 at the
old square's edge on an axis, ~−580 at a corner. **The floor** (v11.58, PLANET The basin; world.js `BASIN`, `smax` in util.js; the model's since v11.102, region.js `rgFloor`):
past r 2400 the flank meets the floor through a 200 m knee — `smax`, exact past the knee, so nothing inside the old square changes (two
records meet through the same knee, a saddle's sediment fill; since v11.114 the fill stops at `FILL_TOP` −20, a bank's lagoon floor — `fillK`
shrinks the knee so the corner never rises past it, and above it two grounds meet at their plain max: to v11.113 coalesced banks' lagoons met
at up to +90, ~360 km² of plateau in the ±70.5 km world that no member of the model has); the floor is
the model's (the plateau, the swell, every load's moat: −1100 beside ours by the pin, −1730 in the awesome shield's moat at the north-west
corner, −820 at the south-west) with abyssal hills ±60 m at ~1.5 km; the seamount effect (`nut`'s upwelling, the current's wake) is every
record's, each fading over its own `fade` (ours rw 3–6 km), blended (The region, below). To v11.101 the floor was a flat −1100 and a hand-built
sill (`SILL`, v11.58) crossed the north-east corner — a ridge of drowned older shields 13 km out, summits to −150, the gap's jet (`gapF`: flow
0.95, nut +0.35), the outer flank to the plate at −3800 (v11.65); since v11.102 what it stood for (older members of the province up-current) is
the model's own members. Below the light (ground < −450) is the floor and the islands' lower flanks (the pit struck v11.95). **There are no biomes** (since v10): no ids, no names, no sector tables. The fan's hummocks are
rounded mounds — `smooth(0.5, 0.68, fbm)` (v11.19.1; a tent's crease before, which everything settled on it clipped through).

**The fields** (`FI`, nine floats 0..1 in `s.f`): `sub` substrate (0 mud, ⅓ sand, ⅔ rubble, 1 rock), `flow` current (the
flank the current strikes, the shelf break, the rim passes; nothing in the lagoon), `expo` wave exposure (the shore facing the
wind, to −30), `nut` food (upwelling on the struck flank, the shelf break, the vents), `turb` turbidity (stirred sediment,
plankton in fed lit water, a vent's plume), `young` fresh basalt (the fan, the rift flows, the fissure), `heat` (the
fissure), `shel` (the lagoon), `rel` relief (0.5 flat, 1 a crest: the dikes; 0 a gully, and on land under 0 in a deep valley, by its depth: `REL`, `relCut`, v11.477). Steepness goes into `sub` afterwards
(`fixF(f,slope)`: a steep face is bare rock) — the cell from its grid, far.js from two extra samples. Light, temperature,
pressure and oxygen are functions of depth and need no field. **A reef's carbonate cap (v11.107, world.js `CARB`, islandH's `carb`;
DEEP §3):** on an atoll's, a bank's or a drowned bank's slope from its terraces' foot to −1000, spurs every 320 m round the record, 30 m from
chute to crest on the ground alone (a crest reads `rel` up to ~0.95, a chute ~0.2), the crests hard (`cover` less 0.75 by `carb`, sub to
~0.9) and the chutes the reef's shed sand and mud; the bound table carries 0.6·`CARB.A` for them (region.js `rgBound`).

**Envelopes.** `envW(env,h,slope,f)` is a species' tolerance: the product over the envelope's keys (`h`, `slope`, any field)
of a plateau `[lo,hi]` with a soft edge (`[lo,hi,edge]`; default 15% of the range, at most 10 m for `h`). Density = `per` ×
tolerance. Flora entries (`flora.js`) and spawns (`creatures_defs.js` `SPAWN`, a list of `{kind,n,env}`) both use it;
`placeFloraType`, far.js `bigsFor`/`impostorsFor` and `spawnChunkCreatures` (`cellW`: the cell's mean tolerance over a 6×6
grid; `chunkPoint`: weighted rejection) evaluate it. Predators get the envelope of their prey's ground and cover.

**The current** (`chunks.js` `currentAt(x,z,y,out)`, v10.1): the water's velocity from the loaded cell's grid — along the
contour, in the sense `flowYaw` gives the fixed flora (their local +z: fans face across it, the colonies' lines trail along
it), `CUR_MAX` 1.2 m/s at full `flow`, ×0.45 within the bottom 8 m, zero with no cell loaded. Read every frame by the player
(scaled by submersion), by creatures within 200 units (cached 0.4–0.6 s in `c.cur`) and once per frame for the marine snow.
`steadyOf(ch,…)` is the steady part from a given cell: the cell being built gives every sway instance `aCur` (its base's
steady current, world xz) and `aTide` (the tidal stream at full flood), and the sway shader leans it downstream of their sum
— see [The bend](#contact); `currentOf` adds the tidal stream times its rate now (v10.3, [The surface](#the-surface)).
Static instances (rafts, colonies) do not drift yet.

**The fine ground (v11.400; chunks.js `FINE`, `fineGrid`, `buildTerrain`).** The 49×49 grid is 4.5 m a square, and the ground is not flat between its points: on the young volcano's coast half the squares bend by more than 15 cm, one by 5 m,
and a wall running across them was a row of even ribs. So a square is asked at its middle and the middles of its sides as well (2.2 m), unless the ground runs straight past them (`FINE.turn`: most of the open floor, which asks nothing more), and one that bends there by more than `FINE.bend` 30 cm, or has a wall's lip or foot beside it (`FINE.sharp`), is asked at 1.1 m. The cell keeps it all as one 193×193 grid, `ch.hf` (the straight
line between points not asked), and **that is the ground**: `ch.h` reads it, so what is drawn, what is swum into and walked on, and what every plant, block and animal stands on are one surface (off the world's own function by 0.9 m at the worst point of seven places, and by more than 0.4 m at under 0.3% of the points of any). `hg` and `fg`
stay for the conditions and for `ch.slope`, which the species are placed by. The mesh: a flat square two triangles, a bent one a fan round its middle, one asked finely 32, its rim drawn with the points its sides have. A side is asked by its own points alone, so two squares, and two cells,
have the same points along it: no gap, and the same normal and colour to the bit. 5,000 triangles on the open sea floor, 9,000 to 34,000 on slopes and coasts (4,608 everywhere to v11.398). Normals are the ground's own slope, so it is lit smoothly; across a cell's edge that slope is asked of the world and not of the grid, whose unasked points the next cell does not have.
On the end of the same mesh, since v11.472, is the sand banked against what lies on the ground (src/sanded.js, ROCKS.md "The bank"); `ch.ground` says how much of the mesh is the ground's own, which is what test/ground.js reads.

**Sand and rock, and the line between them (v11.400; scene.js `SRL`; chunks.js `TC_G`).** The person: *"sections remain distinct … while keeping a more high res boundary between the two"*. The colour was one mix from point to point, so a triangle's edges showed in every margin. A point carries the colour it would have as sand and
as rock and how much of it is rock, and each pixel is the one or the other: where the mix, moved by a little noise, passes a half, with the sand shaded against the rock's foot. Past 170 to 330 m it is the mix again, which is what the far ground has. **The line is only where there is a margin** (`SRL.edge`, `steep`; chunks.js `GE`): where the substrate changes by 0.6% to 2% a metre or more (a real margin 2 to 10), or the ground is steep. A flat floor that is half of each for a hundred metres (the young shore's shallows, an atoll's slope) and all land have none: the line's own unevenness cut puddles out of them, and its shade drew smears (the person, 28 Dec 2026). The shade is only where the two are two colours (`two`). The substrate is eased over the points 2.2 m round each (`soft`), so the line does not go by the grid's teeth; and where a lagoon's sand meets the old volcano standing out of it, it thins to nothing over 25 cm of depth (world.js `LAG_FE`), its rock the volcano's until 1 to 3 m of reef lie on it.

**Cells** (`chunks.js`): height grid `hg` (49×49) and field grid `fg` (49×49×9) per cell; `ch.h`, `ch.slope`, `ch.f`
(nearest vertex), `ch.w(env,x,z)`. `groundAt` reads the grid if loaded, else `sample()`. `chunkGrid` mirrors the `chunks`
map for cheap 3×3 lookups. `genChunk` is a generator run under a per-frame budget in `manageChunks()`. Chunk seams: positions
are computed from integer grid indices so they match exactly. `terrainColor` (by substrate, young rock, lime in clear bright
water, sulfur at the fissure, the seagrass beds, the shore by height, bare rock on steep ground) is shared with the far terrain; `waterColor`
(world.js: by the floor's depth, `WCOL`, toward silt with turbidity, brown in the plume; the plankton's green left it in v11.81) fills the water map. **The clear shallows (v11.509; the person, 1 Jan 2027: "the half version"):** `WCOL`'s first 60 m are
half-way from the grey-green they were to what clear sea passes, hue 226 → 233 at the surface and 218 → 230 over 60 m, and the reef's sand under it (`SUB_COL`, `SHORE_SAND.reef`) is less yellow, so a lagoon's floor is a pale turquoise and not mint. 150 m and deeper are as they were; where the sea is fed the plankton's tint lies over it and the bays have hardly moved.

**The plankton** (v11.81, PLANKTON.md §3–4, §7, §12; world.js the plankton section, far.js the maps, scene.js the fog block). The water's own
life is a field, never organisms: a standing stock C in mg/m³ of pigment, in three kinds — green (the greens' ancestor: bright, shallow, fed),
gold (the floaters': stirred, freshly fed — the flank, the front, days after a storm) and red (the reds': the dim deep maximum under the
mixed layer) — and the water's colour is which kind is winning. `plank(x,z,s)` is the column per place: C = `PLK.c0` 0.035 × 10^(`cexp` 2.1 ×
the food less the vents' share), × (1 + `shallow` 1.5 × a floor within the lit layer × (1 + 0.6 shel)) for the benthic return, × (1 + `lee` 1.5
× `leeW`) for the retention field (§12: the v9 canopy mask renamed for what it is — three eddies in the wake — and stripped of its paint; the sailer
fleets and the buttons' `leePer` still pile up in it); the lit crop split green/gold by the stirred share (0.9 flow + 0.3 expo, halved over a
shallow floor); X = log10(depth/u³), Simpson–Hunter's criterion with u the tidal stream on a spring (`tidalAt`). The numbers it lands on: the
basin 0.06 (a gyre), the shelf 0.32, the fed flank's break 3.8 (gold 2.7), the lagoon 0.2 (green), the lee's eddy 0.25 against 0.10 past it, the
gap's jet 0.33 (gold). **The maps**: the two crops on a log scale (`plankEnc`, 0.03–20) in the floor map's blue and alpha, X as (X−1)/5 in the
water map's alpha — filled and blurred with the colour and the floor (`wmFill`/`wmBlur`, one sample() per texel), because the fragment shaders
were at WebGL's 16 texture units and a third map could not be bound (seen: the world was the veil alone). **The clock** (`uFogB`, `FOG_B`,
far.js `bloomTick` per frame): the front is a Gaussian on X about `xc` 2.1 (width `xs` 0.3), shifted by 3·log10(amp/springAmp) — the ring sits
where the open stream (0.5 m/s at springs) mixes the column, ~16 m, and moves shoreward at neaps, a whole depth contour round every island
(v11.280; to v11.279 ours' tidal cylinder put it on the shelf break, ~125 m, and broke it at the two stagnation points on the current's axis,
which the flow's pass will bring back by rule, TETHYS.md); it feeds the lit layer × (1 + `front` 1.2; 2.0 to v11.81) and unmakes the
deep maximum × (1 − 0.7). The storm's pulse: the rain of the past four days (`weatherAt`, 2 h steps) through a kernel rising over a day and
decaying over three, less `calm` 0.15 (the trades' own showers — one most days — are the climatology, not a storm), × `storm` 4 on the gold:
×1.7 at the peak of a 24-day run. **The vertical** (`bloomC`, from a texel, the floor's depth and the point's depth): green to 45 m fading
out by 85, gold to 60 fading by 110, red a Gaussian at 95 ± 35 (the deep chlorophyll maximum; gone by ~165, TAXA's deep-rind floor); the red is
not stored but derived — the lit crop × `red` 0.5 × a floor deeper than 60–140 × (1 − 0.6 stirred). **The colour** (`bloomTint`, `PIGK`): a
kind's crop saturates twice, w1 = C/(C+`k1` 1.5; 0.8 to v11.81 — the person's look: the shelf went pea-green and the ring was a wall) toward the kind's multiplier (green 1.05/1.06/0.62, gold 1.35/1.06/0.58, red 0.90/0.70/0.83:
pigment absorbs blue and red; the reds leave a dimmer plum) and w2 = C/(C+`k2` 6) toward the heavy stage (green olive 1.15/0.92/0.70, gold brown
1.20/0.88/0.60) — multipliers on the column's colour, applied in `fogVeil` at each of its two samples' own depth and on the CPU for the ambient
(`bloomAt`, updateAtmosphere), so depth's darkening stands. From the air the downward darkening `UPWELL` carries the tint too (v11.82.1), and the snow's top metres show through the surface's body (atmosphere.js `snAU`: the alpha × exp(−depth/2.5) with the camera in air).

**The year in the water** (v11.83, PLANKTON.md §6, pass 3; world.js `YEAR_D` 185, `TILT` 0.262, `YEAR_P0` 0.6, `yearPhase`, `sunDec`, `seasonAt`; `uFogB.w`).
The season is the wind, and it reaches the water through one number: s = `seasonAt` = −sin(2π·phase), +1 at the windy peak (the sun south of the
equator: an 11.5° N island's winter, when Earth's north-east trades are strongest) and −1 at the still. `weatherAt` biases the calms by it (the
wind's threshold ±0.06: ~15% calm hours at the windy peak, ~40% at the still; a year sampled headless: 224 calm hours against 437) and the showers
(±0.02). `bloomC` reads s from `uFogB.w`/`FOG_B[3]` (far.js `bloomTick`): the mixed layer 64 × (1 + 0.3 s) — 83 m windy, 45 still — with the green's
floor at 0.7–1.33 of it and the gold's at 0.94–1.72; the deep maximum at its base + 31, its width 35 × (1 + 0.2 s); the gold × (1 + 0.35 s), the green
× (1 + 0.15 s), the red × (1 − 0.3 s). Over the fed slope at 3 m: gold 0.56 windy against 0.27 still; at 70 m the lit crop 1.10 against 0.03; the red's
peak 0.44 at 75 m still against 0.24 at 115 windy — §6's table, in numbers. Boot is phase 0.6, early in the windy half (s +0.59). The ledger's
capacity does not read the season: `sample()` stays a function of place and the census is untouched; the ecology will breathe through the swarms
(pass 4), which eat the crop. The day's migration (§5) waits for the swarms too — the snow's live kind is the crop, and the crop does not migrate.
Seen (`test/render/v83_flank_boot.png`, `v83_flank_windy.png`, `v83_flank_still.png`): the fed flank at −20 olive-green at the windy peak (day 212)
and blue-teal at the still (day 120). The GLSL is generated from the same tables (`BLOOM_GLSL`). Every number is a start
(the person, 22 Sep: plausible first, then tune). Seen (`test/render/v81_*.png`): the fed flank's break olive-green, the side break's ring
olive, the lagoon a faint green over the flats, the thermocline over the fed slope a dim grey-green, the basin blue, the lee's patch its
ordinary blue-teal with the fleets over it (the green ghost gone). Not built (passes 2–6): the snow off the field, the day and the year, the
swarms, filter feeding, the bloom night.

## The region

`region.js` (v11.94, GLOBE.md §9–9.1): the province as a plume's history, pure data; since v11.102 the game's world is built from it (below). `regionModel(K)` runs the
plume under the plate for `REGION_K.span` (30 Myr) in steps of `RG_DT` (2 kyr): the track through ours (`ageOurs` 3 Ma) and the giant (1.31 Ma
at `v` 1.06 cm/yr, turning `turn` 3°/Myr); births by the flux (`base` 0.3 and the pulses: one at the giant's birth, `young` waxing now) on a
power law (`vol` 6 km³, `beta` 0.75, `vMax` 3000), scattered over `foot` 40 km and drawn onto fracture zones (`fracSp`, `fracA`, `fracPull`);
each member, at its birth, the edifice that holds its volume by where its base lies below the sea — 12° under it, 7° above (`rgShape2`,
v11.121; to v11.120 a 12° cone with a 7° land drawn over it, 2–2.6 V; `rgShape`'s 12° cone stays as the history's bound), its base the plateau (`platW`, `headR`, solved so the floor beside ours is `floor`)
plus the plate's cooling (`plateAge`), the swell (`swell`, `swellW`) and the flexure of every load (`Te`, kei by `rgKei`); erosion (`erode`)
and planing (`plane`, `wb`) after the shield; the reef by `rgSea` (Tethys's curve since v11.281, `rgSeaSet`: TETHYS.md; Earth's sawtooth to v11.280) at `reef` mm/yr decaying with depth (`light`), drowned
past `photic`, none on the fed face (`fedL`, `fedK`). The pins' volumes are tuned by secant until their summits are `REGION_PINS`'s, and with them the members in `tune` (v11.121: the awesome
shield's 2,533 m, the person's answer (c) — on Earth's slopes it needs `Te` 15, 6,290 km³; no pins and nothing in `tune` since v11.280). Nothing is struck:
v11.244–285 a `strike` table (by seed; the person, 26 Nov: no two sunken islands in one spot) kept seed 32's m122 from being born — no record, reef, load
or moat — and since v11.286 (the person, 6 Dec: back "as how the generator would've added it") the knob is gone and m122 stands 1,029 m, 46 km east-south-east of
the stage and 56 km from m109's like island in the map's middle (v11.243 struck the atoll m93 by mistake). Each
member ends with a state (`RG_STATE`), its flat top, its shore, its first light and the neighbour it was settled from. `regionGrid` draws the
province (and the game's own ground inside its square), `regionBasins` floods it from the edge for every cell's sill and the basins,
`regionSeen` what clears the horizon from a point. ~0.3 s a run; `test/region.js` pins it.

**The square from the model (v11.102, GLOBE §8 step 5).** At load (`REGION`, `rgBuild`) every member whose ground reaches the world (the
square and the far layer's 2 km past it) becomes a record in `ISLANDS`, shaped by its state with islandH's kit (`rgRecord`; its noise seed
`ns` = 1000 + 37·n for member m<n> and its rifts' draws by its id, since v11.132, so no record reshapes another): a high island or
an active shield as land (`land`: shore and height the model's, gullies, a caldera and flows down two rift zones on the fracture grain when
young), its shelf cut into the land by its age with the flank where the model's 12° cone puts it; a high or rim island with a living reef ring off its coast (v11.121) with its barrier reef (`R.barrier`, `rgBarrier`; `rgCap`
and islandH's cap: by max over the island's ground, the lagoon to the ring, the crest awash or under with passes, a wall and a 31° fore-reef
outside; the giant's from the model, −44 m, in the awesome shield's moat); an atoll or a bank as ours scaled to its reef's
ring (`rimR`, `rimH` the reef's top today, `lagH` deeper on a wider ring); a seamount or guyot as a cone, its upper 200 m swept bare (`bare`)
and knobbed with pillow mounds 30 m high (`knob`). A member whose summit lies under another's ground at its centre is struck (to v11.130
the model drew every cone from the plateau; since v11.131 one born on an older member's finished shield stands on it). Seed 32: 20 records (the awesome shield's southern side in the north-west corner, the 308 m island 20 km north,
the 243 and 820 m islands past the south-west and west edges, ten atolls and two banks, three seamounts and a guyot), 8 struck. The floor
under them is the model's (`rgFloor`: plateau, swell, every load's moat, on a 1 km grid read by a Catmull-Rom patch), −1100 beside ours by the
pin; the hand-built sill (`SILL`, v11.58–v11.101) is gone. Ours and the giant are their own records, unchanged inside their cores (2400 m)
to the bit; past them the model's floor and neighbours. Cost: `sample()` ~2.3 µs over the square (0.74 in v11.101) — far more of the square
is island now — kept there by an exact skip: each model record (and the giant) carries a table of the most its ground can stand by radius
(`rgBound`), and sample() evaluates the records in reach highest bound first, stopping once none can raise the ground or be the highest;
one under the ground past its features gives only its influence (`islandW`). The model's records read their six angular noises from tables
(`R.an`, `anT`). The seamount effect is blended (v11.102): every record's influence `isl` joined as 1−Π(1−isl), the current's aspect
weighted by them, where to v11.101 the highest record's alone counted and two neighbours' halos met on a straight seam. And the smooth
surface (`hs`, the relief's reference) goes down the lower flank with the ground: to v11.101 it stayed at the apron's −290, so the relief
read 0 on every lower flank and on the floor inside every record's reach. **The plateau's platform (v11.122; analysis_archipelago §2.3):** region.js `rgPlatform` runs the members' reef rule on the plateau's own
surface on a 3 km grid (`RG_PLG`; the plateau's level, cooling, swell and every load's moat, refreshed every `RG_PL_K.rf`; erosion and planing
above the sea; steps of `RG_PL_K.dt`); no fed rule (the platform is its own up-current margin). `RG_PL` keeps where the reef lives today, its
top and a signed distance to its margin; `rgPlat` reads it with a warped margin (`warp`, `warp2`): the rim at the top with islets (v11.503: world.js `motuH`, an atoll's too) and passes,
the lagoon to `lag` over `lagW` rolling ±`karst`, a wall at `wall` outside. `sample()` takes it where it stands above the records and the
floor, with its own fields (lagoon, rim, the margin's aspect, the wall's spurs) and its influence outside within `isl`. A member on it is
struck by 'platform' (`rgPlatSd`); a cell on it is the old east's range (chunks.js `chRange`). Seed 32 to v11.125: one platform of 29,259 km², 61 members buried.
**The old end's relief and its necks (v11.126; analysis_archipelago §8):** the head's plateau `relief.C` m under platW's flat top past track age
`t0`, with volcanic centres — `nh` where the head arrived, scattered over the plume's footprint, one at each pulse from `tmin` (none within `gap` of a
stronger one) — grown from their pulses, overlapping ones by a 4-norm (regionModel `rlAt`, `rlT`: the members' bases, `high`, `floorAt` and the
platform take it; nothing west of `t0` − 3). Where a point lies between two centres (`rlNeck`: the lesser's shape `sad` of the greater's, ±0.2) the
reef is swept: it grows at `swept` of the rate and its top dissolves at `diss` mm/yr while the sea has left it (the platform's steps `RG_PL_K.dtf`
from `tf` Ma; the members on a neck likewise), so it keeps up through the Pliocene's 30 m swings and gives up under the Pleistocene's 70–120 m.
`RG_PL` keeps the carbonate too (`sd2`, `top2`), and `rgPlat` lays a drowned flat there, walled where it meets the plateau. Seed 32: 8,298 km² of
banks (four over 300 km²) on 12,087 km² drowned, most at −72, two early necks at −430 and ~−1,000; 15 members buried, the 39 on necks drowned.
**The banks' margins by their side (v11.127; analysis_archipelago §8.5 step 2):** `rgPlat` reads how squarely a margin faces the trade swell
(its outward normal against `WIND_A`) and `RG_PL.fe`, the run of the bank's shallows upwind of it. Windward: the crest at the reef's top, its
flat broader and its passes fewer, the atolls' wall outside (`wf`, through `rgFlank`). Lee: the crest `leeD`·(1 − e^(−fetch/`leeF`)) under the sea
(never below the lagoon's floor + 15), no islets, a slope of 15° easing to 7° (`lf`). Each bank's lagoon `RG_PL.lg`, `rgLagD` of the disc of its
area. `RG_PL.sd2`/`top2` hold the drowned carbonate alone (with the living, v11.126, its wall from the sea overrode their margins).
**The margins' slopes (v11.142; analysis_archipelago §11.4):** below the walls, every margin falls as Earth's banks do (Chagos, the Maldives:
−330 m 2 km out from the 100 m line, −650 at 5, −1,100 at 10) — `rgSlope`, a run of slopes eased one into the next, `RG_PL_K.mw` (windward, past
the bench at −122), `ml` (the lee's sand, a shoulder, the slope, the apron), `dw`/`dl` (the drowned flat's, by its own side). The side and the
slopes' steepness (`rgMq`, ×0.6–1.6 by the margin's foot) are the grid nodes' (`RG_PL.wl`, `mq`, `wl2`, `mq2`), read bilinearly; past 1.5–4 km
the exact distance (`RG_PL.so`, `so2`) and the warps fading; 16 km out the aprons eased onto sample()'s floor. A reef drowned past −300 m
(`deep`) is the floor's, not the flat's.
**No wall of the grid's (v11.483):** whatever hangs on which way a margin faces (the crest's breadth and its passes, the wall's place, the lagoon's depth
near it, the food and the current) is told by the nodes' outward normals (`RG_PL.nX`, `nZ`) blended between the four, as the distance is; where they
point against each other (the middle of a bank, a narrow channel) the blend is short, and under `RG_PL_K.nMin` it is left short: neither windward
nor lee. To v11.476 it was the distance's slope in one square of the grid, another past every line 3 km apart: 243 km of straight wall in water
under 400 m, 135 of them in the top 60 m, and forests and coral that stopped dead. **Where two pieces of a reef's ground meet at different heights a bank of
rubble joins them** (`RG_RUB`, `rgRubble`, `rgRubProf`): `k` of the fall within `w` m of the brink, about the angle broken coral rests at, the rest run
out by `toe` m. Behind a lee crest (the sand outside stands 6 m over the floor inside; its brink wanders 12 m), and outside the rim of every reef
record whose first fall had no room (a ring over about 5 km: m31, m54, m60, m91, and the drowned m4, m8, m24). The smaller atolls' first fall had 26 to
53 m and is as it was. The drowned flat's roll fades to its edge, its own way out comes in over its last 800 m, and where it stands over a living
bank's edge it runs on in over it and down. test/region.js holds all of it: no step on the grid's lines, at the margins, or at those joins.
**The saddles (v11.143; analysis_archipelago §11.5):** the islands stand on a shared base, as Earth's plume archipelagos do. `rgSaddles`
(built last at load, on a 1 km grid): the shallows above −100 m by each record's own profile and the platform's carbonate, each piece of 2 km² a
region (not ours), each region's exact distance (`rgEdt`), the pairs that are somewhere each other's nearest; each pair's base a lens falling from
−160 m at ~1.7° (its pass at −160 − s·gap/2) and off the line by how far the way round is longer than the gap; the highest of the pairs', its pits
filled three quarters to their rims (ponded basins). sample() reads it by `rgSad` (Catmull-Rom), the floor's hills and its own roll on it, by the
floor's knee, never past FILL_TOP; a hard max within 3 km of ours.
**The saddles' flats and scarps (v11.152; analysis_archipelago §10.9):** sample() steps the base (`rgStep`, `RG_STEP`): in every `H` (350 m) of depth a
flat and a riser (`w` of the step, by a noise over 1/`fw`), the levels shifted by `ph`·H of a `fo`-octave noise over 1/`f` (lobate fronts, flats at
differing depths), the mean kept, never above −160; cones in 6 km cells (`cone`: chance, height, radius, long along `REGION_K.fracA`); the floor's
hills and the roll on it at `hk` of their v11.143–144 share. The skip takes `up`·H + `cone.h1` over the smooth base, so it stays exact.
**The floor's grain (v11.144; analysis_archipelago §11.6):** `rgGrain` (built by `rgGrainBuild`, `RG_GR_K`) is added to the floor in sample():
the abyssal hills (a noise stretched along the old ridge, across `K.fracA`), the old fracture zones on the model's own lines (`REGION.fz`: troughs
with a transverse ridge, their depth and line rolling along them) and 280 seamounts (a grid of 8 km cells; their tops under −250 m with the hills
under them). Never under −500 m, so sample()'s record skip under fl − hill − 2.5 knees holds; the saddles' base carries 0.6 of the hills.
Under a slide's fan (v11.284) the hills and the zones are buried by its debris' thickness (region.js `RG_FL.D`, `rgFanG`; `RG_COLL.fan.bur`):
the hollows e-folding under 60 m of it, the crests under 200, so a fan is a smooth apron with its own hummocks and blocks; the seamounts stand out
of it. The fans' ground beside it (`RG_FL.C`: fresh rubble, bare to 0.3 Myr and buried by the drape by 0.8) is `sample()`'s `cw` and `young` where the floor
is the ground.
**The shallows' relief (v11.145; analysis_archipelago §11.7):** the drowned flat's top is `rgShoal`'s — swells and basins over 40 and 9 km,
channels along a noise's middle contour, never above −22 m (`RG_PL_K.shoal`), its margin starting from it; the living lagoons roll by `karst` and
`karst2`; `lagoonF`'s knolls come in fields (`LAGF.cl`, `cf`).
**The banks' lagoons (v11.146; analysis_archipelago §11.8):** a living bank's lagoon floor is `rgLagFloor`'s — a flat at 18–32 m and basins in
it with crisp, irregular edges, down to ~50 m under it (`RG_PL_K.lb`), as Chagos's bank; `lagoonF`'s knolls fewer, larger, and fewer in a
basin. The slopes' aspect (the waves', the current's) is the nodes' normal (`RG_PL.nX`, `nZ`; the drowned flat's
`nX2`, `nZ2`, blended across the crease where its slope meets a bank's).
**The fed rule by its time (v11.130):** a member's upstream ones (`m.up`, within `fedL` up-current across its foot) shelter it while one stands in
the light (`litNow`, a step behind); fed now, its reef takes no hold and grows at `fedK`. `m.fed` is today's.
**Composite volcanoes (v11.134, analysis_archipelago §9):** the births are vents; oldest first a vent within `K.comp.C` (40 km) of a volcano
that had a vent in the last `K.comp.tau` (2.5 Myr) builds onto it, else starts one. A volcano is one member: its largest vent's id (a tuned
vent's id and place, as a pin's), its first vent's age, the vents' volume-weighted centre, their volume, its shield done when its last vent's is
(`Tspan`, which `rgShape` keeps), `m.vents`; its record an oval along their spread (`m.asp`, `m.rot`). The pins stand alone and a vent they would
take is theirs. `K.comp` null draws the 159 separate cones of v11.133. The lineages' cuts are thirds of ours' own hops.
**Submarine ridges and flank canyons (v11.138, analysis_archipelago §11):** every record but the pins carries `R.rdg` (region.js `rgRidges`):
per rift arm (rgLobe's, in its own frame) a crest from the shelf's edge (`r0`, the profile's height there `h0`) falling at `s` (~4°, steepening to
twice by its end), its half-width `W` tapering to a quarter at its tip, small cones on it, irregular edges and ~11° sides, met with the flank by a
smooth max (world.js islandH); and `R.cny`, radial troughs ~60 m deep on the flank from the shelf's edge to the deep. The bound is by the point:
`rdgEnv` the ridge's envelope without its noise, `rdgBound` at sample()'s recLoc point, `rdgNear` before the lobe's step past the island's reach
(`R.reach` its own; `R.rdgR` its ridges' far end; `R.rdgF` the deepest floor beside them) — so only points near a ridge pay for the frame.
**Lobed outlines (v11.135):** every record but the pins carries `R.lobe`, its outline over the turn in its own frame (after the turn and the
squeeze): the union of its vents' cones and its rift zones' arms (`RG_LOBE`), its mean square 1 (the area kept). `lmax`, its farthest, multiplies
`sc`, so every bound read by sc (the reach, the bound tables, `quiet`, horizon's tops, the shelter's width) stays a bound; world.js `lbF` gives the
scale at an angle and unlobed radius, whole to `lbR` (its land's or rim's radius) and `far` of it two radii out; sample() reads each record's own
radius (`recLoc`) for its core, reach, bound, quiet and influence, so the bounds are exact in every direction. islandH, islandW, rgLoc, rgAt (`rgLbFix`, the fixed point), rgAlong, shSupport and shRadius read it; clouds' caps and
horizon's build order take the scale without it. Since v11.151 `lbAt` reads the table as a cubic B-spline (to v11.150 straight lines between its
48 points: the slope kinked along 48 rays, a faceted cone with creases to the summit); its weights are never negative, so it never passes lmax.
**The coast by its valleys (v11.151; analysis_archipelago §10.8):** every model high island but a satellite on land carries `R.vly` (region.js
`rgVly`, `RG_VLY`): `n0` master valleys and `n1` valleys (one every `sp` of coast), each a centre jittered off an even comb, a head (`m`, `s`: the
share of the land's radius in from the coast — none reaches the summit), a mouth's half-width, a draw, a mouth's depth under the sea and its floor
at its head (`hd` under the old surface) and its ripeness, in typed arrays of seven. world.js `vlyCut` cuts them into the land on an angle warped by a noise over
position (its reach `wa` and wavelength `wl` shares of the land's radius): the floor concave from its head to its mouth (`p`), a delta's flat where it crosses the sea, the mouth at its floor whatever the
rain and the depth upslope by the rain's side times the draw times the island's ripeness (`mat`, the time since its shield over `ripe`; v11.477: on a volcano still building each valley's own, by the vent whose ground it is in: `rgValleys`, `VNT`,
its floor never under `hold` m, so its coast does not move, and each as wide as its depth asks: no plain side over `wall`); past the
coast the masters run on as channels (`g`) across the shelf (`xs`) or the lagoon. The small valleys run on too (v11.498): each one's drowned bed falls by `g`, closes in by `cn` and is let go by `cx` m, by when the shelf
has mostly sunk below it (to v11.480 they ended at the coast line, a wall of up to 12 m across every bay). At the coast a floor is reckoned from the land's plain flank, as inland, and from `cb` m out from the ground itself. A barrier's masters drown to its lagoon's floor less `ic`, each
by its own share; where one's channel meets the reef the crest is a pass (`_vy.m`, its weight across the channel). `vlyLag`: the lagoon's floor
with basins (`md` m deepest mid-way, where the lagoon is wide, in patches) and the channels. A barrier's ring steps back on its lee half by `kl`
(`rgRingAt`; islandH by the same exposure), and `rgBound` holds its crest from there out; `rgMargins` reads each ring where it stands. The flows of
a young island run from vents along the rift zones (start and end by slot) on the valleys' angle. Everything here only lowers the ground but the
crest's range, so the bound tables hold. The giant keeps v11.62's gullies; ours and the giant's own ground the same to the bit.
**A growing volcano's land (v11.477; ARCHIPELAGO.md "A young coast's ground"):** m168's land has no noise in its angle. Its surface goes down in the steps of its flows (`lavaStep`, `LVS`; told by the shield's plain slope, `hsL`: told by the ground with its coves and banks, an edge 13 m high was a metre wide), cones stand on its rift arms (`R.cone`, `coneAt`),
its long-finished shields are cut by valleys (`rgValleys`) and its scars by none. Ground under the highest tide is still computed with the noise (`_wbl`: `islandH` asks that ground first by the shore and in a scar's outer part, `wblSea`, and stops there if it is under 5 m; elsewhere second, where the land is low), so
nothing drowned moved. From 5 to 14 m of *that* ground the land's own takes over, or as the new ground rises from 60 to 150 m over the sea (`LVS.keep`, `LVS.top`), with no edge between them. `ledgeAt` and `ledgeSites` (src/ledges.js) say where big rock can stand.
**A growing volcano's coast under the sea (v11.398; ROCKS.md "Built: a growing volcano's coast"):** `islandH` turns the angle it reads its sectors at
by ±0.22 of noise, which on m168 (23 km in radius) moved the ground by hundreds of metres and folded the slope over itself. On a record with
`rgSlumpy` (still building, not a satellite, land over `RG_SLP.min`: m168) that turn dies out over the last 1.7 km to the shore (`R.jt`), a small wave in
metres takes its place (`coastWave`), and from 500 m inside the shore to 9 km out `slumpAt` shapes the plain slope: the flows' ribs and chutes, then
the deltas and slides whose sectors hold the point (`R.slp`, `R.sls`, `R.sli`; their fields are listed at `RG_SLP`), then the rubble's blocks and the
stacks (`slBlock`, one to a cell, so a point asks one). It gives sand and rock with the height (`_cs`), and `sample` puts them into the substrate. Every slide and
delta has a slot round the coast and draws from a generator of its own, its geometry rounded: node and the browser differ in a square root's last bit, and a
chain of draws made two coasts of it. `rgBound` allows for 90 m more there. Two faults of v11.398's, found and mended in v11.401: the ribs were read by the angle, which jumps at ±π (a straight step up to 22 m high out to sea; the ribs fade out there now), and where the
shore runs nearly outward, in the notches between the island's lobes, "metres out" goes by up to nine times too fast and a slide there was a step up to 36 m high in 1 m: none stands there now (`rgSquare`, `RG_SHF.sq`; 8% of the shore). Steps over 8 m in 1 m of ground: 1 pair in 100,000 (1 in 9,000 before), 16 m the most.
**The shelf (v11.401; ROCKS.md "Built: the shelf"):** `shelfT` maps the slope's depth to the shelf's, a line of five pieces: the first bench, a step, the second bench, the drop, the foot, and by `SHF.to` (88 m) the slope as it was. It never turns over and never leaves the water. `shelfAt` puts it on the plain slope and its ribs before the
deltas and slides, so they cut it, and on a collapse scar's own shore after it; its strength and seven numbers are a table by the angle (`R.shf`, 1,024 sectors, `rgShelf`), read between two entries, with the metres along the shore beside them, which place the ridges (`shelfR`): an angle is not a distance on an oval island. `hSmooth` takes
the plain slope's own shift, so the relief field sees the edge and not the whole shelf. Held by test/shelf.js.
**The coast by sinking (v11.153; analysis_archipelago §10.11):** the model keeps the rain's erosion (`m.Ef`, `K.erode`'s share) apart from the sea's
planation; a member's shore, and its ring when its reef took hold, are where its flank as the rain left it meets the sea — the sea's flat
`(E − Ef)/RG_S` plus `(zv + Ef)/RG_SA` (`RG_COAST`; to v11.152 `rtop + zv/RG_SA`, a cone planed of everything it lost, which moved an old island's coast
inward by its rain). The pins as they were.
**The reefs' shapes by many scales (v11.154; analysis_archipelago §10.12–10.13):** two parts. *The margins' bites:* every model record with a margin
over ~1 km round (region.js `rgBite`, `RG_BITE`) carries `R.bite`, a table of `N` (720) angles in its own frame: one scar every `sp` m of its margin
(by its own draws, `'bite:'+id`), `w` m across log-uniform, `d` of its width deep and at most `D` of its radius (`DL` on a high island), the profile a
half-ellipse (sharp corners: the headlands). world.js `lbF` multiplies the lobe's scale by 1 − the bite (`btAt`, straight between the table's
points), faded outward as the lobe is; on a high island (`R.btR`: its reef's radius, or `sh` of its coast's) the bite grows from half its land's
radius to there, so the scar takes the shelf and the reef more than the old coast. A bite only draws the record's ground inward at its angle, so
the bound tables (never rising outward) hold, and every reader of the lobe (rgLoc, rgAt, rgLbFix, the shelter) sees it. The pins none.
*The lagoons:* behind every model reef (an atoll's or bank's rim, a barrier) the back-reef sand apron (`apronF`, `BACKREEF`): a flat `flat` m under
the reef's top that ends in a slope from `in` of its width, the width `k` of the ring's radius within `w`, `ww` its share leeward to windward,
lobed by a noise; then the floor by many scales (`lagoonM`, `LAGM`): basins of ±`bA` m over km by the lagoon's depth, knolls from a field of
`oct` octaves from `f` (sizes from tens of metres to kilometres, clustered), reticulate ridges along a ridged noise (`ret`), the blue holes
lagoonF's. The platform keeps lagoonF. The floor's depth law (rgLagD) is unchanged.
**Young cones on old islands (v11.131):** a member's host (`m.host`) is the older, bigger one whose foot it is born inside and whose shield was
built before its birth, highest there by their 12° shapes; each step its base is the host's surface there (`m.off`), so it sinks and wears with
it. Its record's `R.sat` (`b` its base, `k`, `host`): islandH steepens its flank `k`-fold below `b` (the skirt; the host's record is the ground
beyond); on land `land.b` and `h0` are its base, no terraces. A satellite never buries its own host; one on land worn to within 20 m of its base
is struck by it.
**Ovals (v11.129):** a member born on a fracture zone (`m.frac`) is an oval record along `K.fracA` (region.js `RG_OVAL`; `rot`, `sc` = √aspect, `asq` =
aspect: islandH squeezes across after turning and scaling, so area and volume are the round one's); `rgLoc`, `rgAt`, `rgAlong` give a record's own frame to
what compares world places with its radii (`rgMargins`), `shSupport`/`shRadius` its width to the shelter; the record list by the round footprint, the
burials (v11.131) by the burier's own frame. A record's bound table and `quiet` are by its own radius: `sample()` reads them at the world distance over `sc`.
**The atolls' rims by the wind (v11.128):** world.js `islandH` gives a model reef's rim (`R.patch`) and a barrier the same rule by `expoW` — windward a
broader flat with fewer passes, leeward the crest `REEF_LEE` under the sea by the chord of its lagoon upwind, more passes; ours' rim as it was.
**Reefs (v11.123; analysis_archipelago §3):** a reef record's lagoon is `rgLagD` deep by its ring; its floor carries patch reefs and blue
holes (world.js `LAGF`, `lagoonF`: the model's reefs, the barriers and the platform, not ours; since v11.484 the patch reefs are rock, topped at
the low water, CORAL.md "The patch reefs"); its outer slope is a reef's — terrace, a wall
to −122, the one lowstand bench, the wall to −580, the talus (rgRecord; the first fall, from the reef flat's edge, a bank of rubble on a ring over 5 km
since v11.483, above). `rgMargins` gives each reef record a rim table `R.rimM` by angle
(`RG_RM` bins, `rgAng`): an arc inside another reef's lagoon or the platform's is that lagoon (islandH scales the crest and fills its band),
small reefs wholly inside a wide lagoon kept as faros, merged reefs sharing their deepest lagoon. `FILL_TOP` −150: two grounds meet at their
plain max above it.
**The islands shelter each other (v11.117;
analysis_flora_diversity §5.4; GLOBE §9 stage 5):** world.js `SHELTER`, `shelterBuild`, `shT`, `R.sh`. A record's aspect to the wind and
the current was its own alone; now what stands upwind and upstream scales the water's `expoW` and `upW` at each face. A wave shadow: every
other record at the surface upwind (tops from −25 to −3 count, a reef awash fully), e-fold `w.L` 30 km (the swell bent round it fills in, the
trade sea grows back over its fetch), capped at 0.7. A wake: anything standing above −200 (−20 fully) up-current, e-fold 1.5× its width, at
least 12 km, capped at 0.5 — slower water past it (`flow` reads `upW`), less upwelling on the next flank, so less food. Each shadow starts
past the obstacle's width and spans its width plus `edge` 3 km across; per record a table of 32 angles at its coast, built once at load
after `rgBuild`. Only the water's fields take it: `islandH` hands `upW`·(1−shelter) and `expoW`·(1−shelter) out, while the land's rain and
its sea cliffs keep the record's own aspect (a first try sheltered those too and moved the land by up to 348 m). The pins (ours, the giant)
take none — their fields were set by hand, already against the drowned atoll up-current of ours — and cast it on the others.

**The records' index (v11.103, GLOBE §10 step 1; world.js `RIX`, `rixBuild`, `recsAt`).** The lookups by place — `sample()`, and per vertex
`apronAt` and `coneK` — take the records near a point from a grid of `RIX.B` (2 km) buckets, each listing in ISLANDS order the records whose
range (the reach, or the apron's run-out where longer: `rixRange`) touches it. Built on first use and again whenever ISLANDS has grown (the
chimney's `sample()` at load builds it for ours and the giant; region.js's records rebuild it). Seed 32: 68 × 60 buckets, 1.2 records each on
average; `sample()` 1.21 µs over the index's extent against 1.99 over every record. `RIX.on` false is the loop over every record: test/records.js
holds the two to the bit. A new lookup by place reads `recsAt`, never a loop over ISLANDS. `APRON_L` moved up beside `BASIN` (the index's
first build, at the chimney, reads it).


**The world's cost (v11.148, the performance pass; `node test/bench.js`).** After the archipelago's believability work (v11.126–147) a `sample()`
cost 1.1 µs over the world and 2.4 round ours (node, every record met first, as the game has by its first frame), and the world's load 1.4 s.
The pass changed no double anywhere (the bench's fingerprints: every window, 300,000 random points, every piece of the region's data) and brought
them to 0.75 and 1.2 µs and 1.1 s: over the world ×0.67, the ±70.5 km world ×0.60, ours' square ×0.51, the platform ×0.67, the load ×0.80
(against v11.137, before that work: ×1.30, ×0.99, ×0.63, ×1.48, ×0.99). In the game it is the boot and everything that samples in bulk (the
maps, the far regions, the horizon, the census, the basins' flood); a cell's own generation is two thirds the creatures' builds and a tenth `sample()`.
What it was, largest first, and what keeps it:
- **Every record one shape** (world.js `recNew`). The fifteen records had seven key orders; past four an engine drops a property read's fast
  path, so each `R.x` in `sample()` and `islandH` was a lookup by name — a third of the cost near the islands. A record starts as `recNew()`'s
  55 keys, all unset, and is filled from there. A new key goes in that list; a key is unset with `undefined`, never deleted (test/records.js).
  The lesson holds for any table of records read in a hot loop: one literal, one key order.
- **A record's data on shapes V8 never retires** (v11.197; world.js `RDATA`, `rdata`, `recSeal`, at the end of region.js's load). A record's own
  objects (`land`, its `gully`, `cald`, `flows`, `vly`, `barrier`, `terr`, `flank`, …) were literals, whose shapes V8 shares with every object whose
  keys begin the same way ({n: …} is every counter in the game). When one of those first holds a decimal where the others held integers, V8 changes
  the field's storage and retires the shape; the objects made before keep the retired one. A property read of such an object never misses (its
  handler is cached), so the object is never moved to the new shape, and the optimiser takes no feedback from a retired shape — so islandH was
  thrown out of optimised code at `L.gully.lee` 25 times in 200,000 samples and stayed in the baseline tier, where every decimal is a new heap
  object: 2 KB of garbage a sample() and 3.1 µs where optimised it is 1.25. Each such object is now rebuilt on `RDATA`'s prototype (a tree of
  shapes no other object shares), every field first set `undefined`, which V8 stores as any value from the start: no storage change to come, no
  shape retired. The terrain is bit-identical (sample()'s height and nine fields over the world and round home, 1.3M values). test/opt.js holds it.
- **The value noise from tables** (util.js `vnoise`, `permF`): the lattice's four corners read straight, their `/255` done once. `fbm` is a
  quarter of `sample()`.
- **`hyp2`** (util.js): `Math.hypot` for two arguments in plain arithmetic, the engine's own double. V8's allocates a list a call. Use it in
  the world's paths; `Math.sqrt(x*x+y*y)` is not the same double.
- **Work whose result is multiplied by zero or never read, not done:** the cover's shelf term below −75 m (a power and a noise at every deep
  point), the platform's lagoon floor outside the margin (five noises computed and dropped) and its basins' noises off the basins, the saddles'
  roll where the base cannot reach the ground, the flank's edge noise inside the flank, the rim's passes off the rim. Each is exact by its own
  argument, written where it stands.
- **A record's local point once:** `sample()` keeps `recLoc`'s (`_isX`, `_isZ`) and hands it to `islandH` and `islandW` (their `plx`, `plz`),
  which turned, scaled, squeezed and lobed the point again (two trig calls, an `atan2`, a table read each). Ours and the giant take their
  angular noises from an angle's cosine and sine once (`angN`), and a remainder only where it is not the number itself (`sectorW`, `awn`).
- **The load:** the track's nearest point once for its distance and its age, over the segments that can be nearest (regionModel's `trk`: a
  floor node ran two or three loops of 120 segments); no array made for a point with no relief (`RL0`); `rlT` in two halves for the platform's
  steps (`rlG`, `rlTg`); `rgBound`'s copy of its record once, not per radius; the grain's lines by index, not a `Map`.
What is left in `sample()` is flat: the noise 15–25%, `islandH`, the platform, the grain, the first loop over a bucket's records. Known and not
taken: a neighbour whose reach holds the point but whose ground is far under it still pays `recLoc` (an `atan2`) before its bound says so —
5–10% near the islands; skipping it needs a bound by the world distance for the ridges too, one more thing every new ground feature must keep.
A ground-only `sample()` (no fields) would be 11–15% cheaper for the callers that read only `h` (the basins' flood, the saddles, the slopes).

## The water's oxygen

`world.js` (v11.96, DEEP.md §2, §9): `OXY` replaces `CHEMO` (the chemocline at −450 under the whole world, to v11.95). `oxyAt(x,y,z,nut)` is
the water's oxygen as a share of the surface's: 1 to the light's base (`OXY.photic` −150), falling through the minimum's core (`OXY.core`
−500..−800) to `OXY.min` — 0.25 where the island's food rains (`nut` 0.52 and over), 0.5 in the open basin (`nut` 0.12) — and back to
`OXY.deep` 0.5 by `OXY.floor` (−1100); 0 under a basin's chemocline. `chemoAt(x,z)` is that chemocline (or null): region.js's flood over the
game's own ground at `OXY.G` (400 m), built on the first call (~70 ms), the world's edge the open ocean; a basin is silled by region.js's rule
(its sill between −100 and `OXY.floor`, 150 m deep behind it, 10 km² or more). None in the square to v11.101; since v11.102 the model's members
enclose one: 12 km² behind −1010, its chemocline −1030, its floor −1170, 20 km north-north-east of ours between the drowned atoll (m131), the
atoll east (m141) and the bank's flank (test/region.js lists it). **Since v11.106 the flood is the world's** (353² at 400 m from the world's
corner, ~0.3 s on the first call; v11.112 the world's rectangle, `nx` × `nz`; v11.113 eight rows a slice, `chemoStep(4)` a frame from the menu on, finished at once by
anything that asks first) and finds five: that one (13 km² behind −1007), 38 km² behind −927 at 24.7 km east, two small ones far east
(−604, −616), and **603 km² behind −999 — the moat round ours joined to DEEP §5's basin 28 km west** (the sill an atoll's foot 33 km east-south-
east; to v11.105 the square's edge let the moat out). **Since v11.108 a silled basin is anoxic only when its food outruns its inflow**
(`chemoD(sill, nut)` = `OXY.anox` 2.4 × the basin's mean `nut` × (−sill/100)^−0.86, Martin's curve for the food that reaches the sill, over
`oxyProf(sill, nut)`, the oxygen the inflow brings; anoxic at 1 — Cariaco's 146 m sill under rich water 1.04, Santa Barbara's 475 m 1.15,
Santa Monica's 740 m 0.82, San Clemente's 1800 m 0.12): none in the world is (the moat 0.09; the nearest, the two small ones east, 0.80 and
0.70), so `chemoAt` is null everywhere and the dark's machinery waits for a basin that earns it. The ledger does not read the chemocline. `OXY.top` (−450) is
the minimum's upper edge: where the open water's life is squeezed above it (`openY`, the mid flora's and the schools' depths over the deep) —
the old −450's number with its new reason. Readers: chunks.js (sessile life, `f.chemo` bands for the seep and the grey mats), far.js,
combat.js `POISON`, creatures_spec.js `coatClassAt`'s `cz`, atmosphere.js `SN_CH` (the snow's plate and black flakes, by the camera's column),
the pall's placement in the core, worldmap.js and the maps' contour, the readout's `oxy`; and (v11.98) envW's `oxy` term, `oxyProf(h, nut)` at the ground, for the deep gardens' envelopes; (v11.101) the player's oxygen (DEEP §9). Not yet: the swarms'
day depth by it.

## Landmarks

`world.js`: the chimney sits where the geology puts it (rift arm 0, the fissure's middle; the pit crater was the other until v11.95); the
rest are searched (`findSpot(rng, ok, r0, r1)`: the flattest patch in the band whose sample passes `ok`, seed 4242, fixed
sequence — new ones on the end): the bones (struck v11.100: a holdover; the falls are the bones now, DEEP §4), the lantern heart and the great lantern on mud with no heat; the neck
(`LM.neck`, v10.2; the colossal spire's search, so it stands where that stood) on a dike crest: `flora.js neckGeo`, one
kit at 26× — a fat core, a ring of columns, two cap blocks, a talus — ~65 m across, 43 m above its crest, 130 with the
talus; its lumps are the cell's solids through `LMK.neck.matrix`. Meshes are built once at boot (`far.js` `LMK`); a cell registers only the solids, lights and plumes of
the landmarks inside it (`placeLandmarks`). Everything else keeps 110 units clear of `LM.all` (`nearLandmark`). The arches
and the massif are gone (v10).

## Landmarks

`world.js` `findSpot` searches the terrain for a flat patch of a given biome in a radius band; `LM` is set
once at load with seed 4242, in a fixed sequence (the chimney now; the bones (v11.100), the pit, the arches, the spire, the heart and the lantern are gone — **new ones
go on the end** so earlier positions don't move). `findSpot` takes an optional `minDepth`, used so the great arch lands
on deep ground. Because positions are searched, they survive terrain tweaks.

The set: two arches (the great one in the terraces, breaking the surface; a small one in the spires), a ribcage on the
plain, a 50-unit chimney with a plume, a lantern-heart ring, a colossal spire, the great lantern (`LM.lantern`, one
lantern tree at 11× with its own light), and the pit (struck v11.95).

Meshes are built once at boot and kept (`far.js` `LMK`, using `gridH` for their ground height so they sit on the fine
mesh to 1e-6); a cell registers only the solids, lights and plumes of the landmarks inside it (`chunks.js`
`placeLandmarks`). Landmarks with `keep` discs (the small arch: its feet, r≈51) push structures and ledges away
(`nearLandmark`); everything else keeps 110 units clear of `LM.all`. The colossal spire became the neck in v10.2 (the
section above); the surface-breaking boulder mountain (see [Hooks](#hooks-for-things-not-built-yet)) would want a site of its own.

## The arches

Both arches are rock piles built the way the crags are, standing on **outcrops** that are part of the terrain. Four
layers, innermost first.

**Site (`world.js` `archSite`).** After every landmark is placed (so nothing moves), the profile is fixed on the *bare*
ground: half-span `R`, the yaw where both feet find the most similar ground, mean foot height `fy`, and a semi-ellipse
(rise `Ha = min(0.72R, 0.8Ht)`) on short piers (`Hp`), stored as `p.site`. Great arch numbers: bare ground −222 at the
centre, `R = clamp(−h·1.8, 240, 420)` = 400 → **800 span**; crown centre line **+44** (`crown` option), lump radius 30
at the crown (`tc`) and 52 at the base (`tb`), so the rock spans the surface at about ±264 (a ~530-wide bridge),
underside ~+12 at the centre, top ~+95 with satellites. The small arch: R 46, rise 1.15, tc 4.6, tb 8, `keepFeet`.

**Outcrops (`world.js` `archOutcrops`, `outcropH`).** One entry per foot in `OUTCROPS`; `sample()` adds a noise-warped
dome of radius `R` (200 for the great arch, 55 for the small) with ridged crags on its flanks (`step:0`; v7.1 quantised
them into 12-unit terrace steps, v7.2 made them ridged after the person saw "scaling" on the steep flank). The mound
height is measured from whatever `sample()` returns *at that moment* — for the great arch, the massif, which is enabled
between the two calls. The mound's top is at `fy + 0.35·Ht` (+ ridge), so the arch's lower third — its piers and the
steep start of the ellipse — is buried and the visible arch emerges from rock. Being terrain, the mounds go into the
height grid, collision and creature ground queries for free.

**The massif (`world.js` `MASSIF`, `massifW`).** The great arch is a formation on one rock, not a bridge between two
mounds — the person: "this whole arch region is supposed to be made of the same material, a large rock that happens to
have a cool formation on top. We need the actual rock." `MASSIF` is a span-aligned ellipse around `LM.arch1` (semi-axes
`R+200`=600 along the span, 300 across, edge warped ±22% by noise); `massifW(x,z)` is its mask (1 inside 0.62 of the
edge, 0 at it). Inside, in `sample()`: every ring step's steepness is lerped to 0.25 (a long slope — this removed the
shelf the person saw at the seaward foot: the 1170 step used to drop 55 in a wall right at the mound's edge; now the
mound and the massif run on down it into the deep), the terraces'/rockfall's/spires' own relief is faded out by
`(1−mw)`, and the massif adds `mw·(58 + 42·rg² + 18·hills + 5·fine)` — the rockfall's recipe, larger (noise scale 0.013
vs 0.016) and lifted, so the rock floor stands ~130 above the sand beyond it. Where `mw>0.5` the biome is **14, "the
arch"**: grey floor `BCOL[14]`, the terraces' water colour, `SPAWN[14]` = lurkers, ridge-backs, the great, jellies, a
pack, and since v9.3 a **paved** structure table: `slab`/`slab2` (sheet rock, 16/14 per cell, no `field` clustering so
the rock is continuous), `cragm`/`cragm2` (the crag kit without clustering, 2/1 per cell, 22–48 / 18–40) plus bigrock 18,
boulder 420, whip 60, vase 16 (sponge 40 until v9.6), fan 30. v7.3–v9.2 had 35 crags and tors a cell here and a heap of round boulders under
the crown — "the most rocky area in the game" — which the person, having seen it, called terrible: what they had meant
was the rockfall's look, the floor covered in sheets of flat rock, "a normal stone environment, smooth". ~3.2% of the
map; 7 cells are dominated by it. The floor under the crown is ~−115 (bare −222), so the opening is ~150 tall instead of ~230. Enabled after
`archSite` fixes the profile on the bare ground, so the arch itself did not move from v7.1 (feet −190/−197 bare, yaw
30°). Knobs: the fade band `0.62` in `massifW`; the lift `58`.

**The pavement (`flora.js`, `site.pave`).** Along the span, between the two summits, ~170 flat slabs (r 12–30, y-stretch
0.34–0.48, wide in xz, lying nearly level) are laid over the floor inside an ellipse ±330 along, ±170 across, each sunk
40% of its thickness and lifted a random quarter-radius so they shingle where they overlap; their tops sit 5–20 above
the ridged massif floor (mean 12), so under the crown (floor ~−115, underside +8) there is **~100 units of open water
over a floor of stone sheets**. This replaced the v7.3–v9.2 heap (460 round boulders r 11–36 settled to a line 46 high;
"terrible"). Knobs: `n`, `r0..r1`, the 0.34 y-stretch, the 0.22 lift.

**Lumps (`flora.js` `archLayout`, `ARCH1`/`ARCH2`).** Dodecahedral lumps along the profile with one to three
satellites each (on the span they sit on top and to the sides, not underneath); piers as stacks; over each outcrop
`0.26·R` boulders (radius `tb·(0.2..0.75)`, bigger toward the pier; since v9.3 flat — y-stretch `0.5+0.35q`, thickest
at the pier so the trunks keep their mass, lying level, sunk 45% of their thickness, and no longer stacked two high);
talus around a foot with no outcrop. Everything whose top ends up below the terrain is dropped. The layout is
world space; `placeLandmarks` bakes into each cell only the lumps whose centres fall in it and registers those as the
cell's solids — the great arch touches 12 cells, ~215 lumps plus ~170 pavement slabs, ~23k tris (60 per faceted lump,
see [Structures](#structures-solids-and-cliffs)). Colour per vertex by height
(`tideTint` in chunks.js): grey below −6, dark wet band through the wave zone, warm dry rock above +5. The great arch
has no `keep` discs at its feet any more — crags and ledges on the outcrops are the point. `archTop(x,z)` keeps surface
rafts off the crown (the person noticed and liked this). No flora or light on the arch itself yet (tussock/scrub on the
dry top is the obvious next touch; not asked).

## Land

`sample()` no longer clamps to −4. Three things break the surface, all analytic with masks so nothing else moved
(verified: every landmark and the pit are at exactly their pre-land positions). Total land is ~0.4% of the map.
Shoreline slopes: median 0.12, p90 0.44 — flat enough to flop across.

1. **The atoll rim** — the reef plateau is lerped up to `2.5±3.5` between rw 125–262, gated by an angular mask
   (`angNoise(aw,2.4,77)`), giving three low sandy islet arcs around the lagoon with passes between; the lagoon and the
   peak are untouched (spawn is still −10 water).
2. **Skerries** — in two clusters of the rockfall (`angNoise(aw,2.5,88)`) the ridge spines get +36 on
   `smooth(0.45,0.85,rg)`, so the sharpest crags stand up to +14 out of the sea (about 1% of the sector).
3. **The island** — `ISLE` at angle 5.15, r 500 in the bladder forest: a reef wall rising to a **tidal flat**
   (`−0.6±2.6`, bars and pools, 40–60 units wide) and a hill to about +42.

Ground above 0.5 is **the strand** (the old biome 13; no id since v10). Colours are done in `terrainColor` (chunks.js) by height:
sand from −4, a dark wet band across the wave zone (−1.6 to 1.2), the dry strand above 1.5, the land's own ground from 3.5 and whole at 7 (v11.477: `SHORE_SAND.top`; sooner where
it is steep, `steep`; to v11.463 from 6 to 18 and never whole, so old islands were cream to 20 m and pale to the top); the slope→rock
lerp still applies on top. **v11.305 (LAND.md "The strand"):** the sand is what the shore is made of, by the surface's age (`SHORE_SAND`:
`FI.age` over 4.6–5.6, log₁₀ years, a noise of ±0.4 moving the line): a young coast's own basalt, black `[0.25,0.24,0.23]`, an old one's
the fringing reef's carbonate `[0.80,0.7525,0.6325]` (v11.509: less yellow, with the sand under water; `[0.80,0.75,0.60]` before); wet ×0.62–0.68, dry ×1.12–1.06 of it. To v11.304 olivine green everywhere `[0.58,0.62,0.40]`
(v11, PLANET: "basalt sheds green sand", which is Papakōlea's exception, not the rule), and under the band's olive film the strand read as
turf to the water. The rock above the spray zone is dark basalt `[0.27,0.26,0.25]`. **Its rust (v11.509; world.js `RUST`; the person, 1 Jan 2027: keep it, less of it, only in hollows and on stones):** iron
rusts where water stands on it and the soil is old. `terrainColor` says how far a spot is open old ground (`RUST_K`: none on fresh lava, under a crust, a bog, litter or the reef's sand, half under turf, none on a slope), and the near ground (chunks.js `buildTerrain`) lays
it where the land is a hollow, lower than the mean of four points 18 m round it by `hol` 0.3 m (none) to 0.95 (all). The ground's shader (scene.js `RUST_GLSL`) cuts its edge and its holes, one brown `[0.325,0.245,0.185]`, and lets it go over 220 to 400 m: the far land has none. 8% of the
starting land, in the runnels that go down to the sea. A stone on land has it on a third of its faces, by where it lies (`stone`: of those the rain washed out three in four, of a flow's own rubble and a wall's fallen blocks fewer, of the surf's none; far.js `landRocks`, scene.js `RUST_V`).
To v11.498 `[0.44,0.28,0.18]` by a 20 m noise wherever it fell, soft orange blotches on a quarter of the open ground.  The tide's film and bleach on rock are the
band (scene.js), not this. Unseen; the old warm-grey land is `[0.44,0.42,0.36]` with no rust term.

**The tidal forest** (`flora.js` `tidetree`, `tidewoodB`; TAXA, the greens in air; v11, rebuilt v11.15). The 6–9 m tide band is the one place a rigid
trunk reaching for light is the winning form — in air, where drag is the wind's and buoyancy is no help — so the land's
centrepiece is a green that stood up, and it kept the greens' signature, the jointed axis: a ribbed 6 / 9 / 12 m trunk (×0.8–1.3, `jointed`:
`axis` with `rib`, a dark ring at every node) on four to six splayed props (the base is under water twice a day; on sand a holdfast has
nothing to hold), a whorl of six to eight tapering rods with a kink at every node above 3.2 m (the springs reach 4.5), a brush at the
tip (`whorl`); 510 tris a variant. The **reed** (`reedB`) is its dwarf on the sheltered tide band (`expo` ≤ 0.4, `h` −5.5..1.6, 900 a cell,
`air`, `MATGL`): jointed leafless uprights in clumps, under water at high tide. The scrub (`scrubB`, jointed dry whorls) and the tussock
(`tussockB`, small jointed shoots) are the greens on rain above the tide, species with three variants since v11.15, `MATGL`, all tinted
by `pigment(h,'green')` (the tussock and the scrub by their zone since v11.296: [The ground cover](#the-ground-cover)) — but the tidewood, since v11.190 on pigment's `greenAir` (grow.js `PIG`, `PIG_BOOST`): one colour, [0.35, 0.47, 0.21],
with no sunscreen boost, between the greens' shallow green and the wood's leaf (`WOOD_C.leaf`); to v11.189 the greens' 0–15 m ×1.22, [0.44, 0.73, 0.24], which the person
found neon beside the wood (20 Nov 2026; six colours tried in the game, this the midpoint of the two they liked). `env {h:[−3.5,2.8], expo:[0,0.75]}`, `per` 150 (700 to v11.233), `field` 0.02, `maxSlope` 0.5,
(none stands since v11.457: it is on the bench, flora.js `BENCH`) and since v11.234 in **stands** (the person, 25 Nov 2026: "an eye sore … should be sparse"; FLORA "The tidewood's stands"): `stand`
[0.0003, 0.72, 0.78, 0.15] — chunks.js `standK`, a seeded noise at ~3 km that is zero under 0.72 and full over 0.78, both lowered by up to 0.15 by
the catchment of the land whose coast is nearest (`isleK`, `STAND_LAND` [1500, 7000, 2000, 5000]: a high or shield island's land radius from none to
full, fading 2–5 km off its coast; a record without land — ours, an atoll, a bank — and the carbonate platform none). So a big island keeps trees on a quarter to a third of
the shore they stood on, a small one on a tenth or none; read by placeFloraType and far.js impostorsGen alike. The world's census
(v11.234): 50,362 trees on 2,046 cells, from 1,528,208 on 10,759; none round ours. The trunk and props are capsules
(`col`), the crown is soft. Its material `MATTR` is a slow wind sway from the crown, never capped to the water (`air:true` in
`placeFloraType` lets it stand into the air) and never leaning to the current (`MATTR.land`: `makeInstanced` gives it no `aCur`).
A far impostor (`farTreeGeo`, stride 2) so the wood reads across the lagoon. v11.124 (the person, 12 Nov 2026: "strange looking square LOD's"): it was a crossed pair of 1.2 m cards 9 m tall under a flat six-sided pad, olive on olive — from the water a fence of dark posts with plates at 40% of the real wood's brightness; it is now the real one's middle size in 37 triangles (10 the cards): a four-sided trunk 0.3 → 0.12 m, four props, and the whorls at 4.5, 6 and 7.5 m and the brush at 9 (6, 7, 7 and 5 rods), each rod one upright triangle from the trunk to where the real kinked rod ends (2.2, 2.5, 2.7 and 1.2 m out), so the crown is the real goblet from any side. It draws one of the real three heights (`hs`), keeps the real one's slope and wet-sand rules (`maxSlope` 0.5, `minH`), and is tinted as the real ones are (`pig`: `pigment(h,'green')` and `tintBy`) on JOINT and white. Looked at from the water at 450 m to 1.5 km by day and night, round ours and off the giant. Land flora (`flora.js`): `tussock` (`minH:1.2`, per 1500), `scrub` (`minH:2`, per 110), `stranded` (`minH:0.4`, per 26 — a dead
sailer's float on the windward strand, `MATVD`), boulders, bigrock, and `crag` structures (on land they are not scaled down to stay under the surface; tors
no longer grow on land — the person wanted none above the water). Surface rafts skip ground
above −4; since v11.400 no slab stands on a wall anywhere, and blocks lie at the feet of the walls under water (`placeCliffs`).

**The scuttler** (`buildScuttler`, `scuttle` in `DEFS`): a trilobite-ish walker, `legs:true, floor:true`, edible (food
10), role graze; flees the player, ridge-backs and arrow squid. Spawned by land area in every cell (`landN`, up to 8)
plus `SPAWN[13]` and a couple per shallows cell. Arrow packs' `prey` includes it. It is the only thing with legs and
the proof that the walking path works (headless, one walked 15 units in 20 s without leaving the ground). It exists so
there is a reason to flop ashore.

Decided without asking (the person said "use your judgement" for the above-water layer; all easy to change): where the
land is; that it is its own biome called "the strand"; ~1.2-unit waves; that a fish on land flops rather than dies;
that land is a refuge from predators; the scuttler.

**The giant's land** (v11.62, ARCHIPELAGO step 2; world.js `islandH`, the record's `land`). The first land above a few metres: the giant's
shield rises from its shore to a summit at 900 by the `land` term (World shape, above) — a coastal plain of the same olivine sand and dry strand
in the lee, a 40 m wave-cut cliff on the windward coast (its face is sand-coloured to the top: `terrainColor`'s ramp runs sand → dry → rock over
−4..18 by height alone, so the cliff reads as a bluff — open), 36 rain gullies down the windward flank to floors graded to the sea (bays at
their mouths, 150 m deep near the coast, 270 mid-flank; the lee's are 20–50), planezes of the old surface between, the last flows as 8 m ridges
of young rock on the rift zones, and a summit caldera 1.4 km across and 110 m deep. Above 18 m the ground is `terrainColor`'s dark basalt with
rust patches; the land flora is by the existing rules and stops where its envelopes stop (`tussock` and `scrub` at `h` 60 to v11.295), so the slopes above
that were bare but for boulders and crags to v11.178 — since v11.180 the wood (below) is green on them where the rain is. The
scuttler spawns by land area as anywhere. Only the eastern flank from ~640 m down is inside the world until `NCELL` grows (step 4); the
player's clamp holds at the edge and the apron carries the coarse terrain 2 km further. Seen from the shore, a valley and the edge (CHANGELOG
v11.62); the summit only on the map.

**The wood (v11.180, 18 Nov 2026; world.js `WOOD`, `WOOD_C`, `woodAt`; chunks.js `terrainColor`, `placeFloraType` `f.wood`; scene.js `woodGLSL`,
`woodShell`, `MATWD`; horizon.js `HZ_WOOD`; flora.js `platewood`, since v11.298 `pagodaB`, `candelabraB`, `colonnadeB` (`platewoodB` to v11.297); world.js `woodForm`, `woodSite`; test/leaf.js, test/woodform.js; TAXA "The wood").** The person: a canopy over the big islands'
land, "a loose silhouette … painted on the entirety of these larger islands at no real performance hit", with LODs, the existing trees left alone, the colour
from the star. **Where:** `woodAt(x, z, h, sl, f)` is the cover 0..1 from the fields sample() already gives — a rain index (`WOOD.base` 0.42 on any land;
`oro` 0.58 × the windward aspect × `smooth(0, lift 350, h)` to the inversion at `CLOUD_H + CLOUD_T`, gone 650 m above it (v11.477: in a valley the height is the flank's before it was cut, `relCut`: the air climbs the flank, so the floors on the wet side are the wettest ground; a slide's wide floor goes by its own height); `lee` 0.2 on the lee's middle
slopes; −`inv` 0.35 above the inversion; ±0.08 of stands at a kilometre's scale — to v11.292 the lee's burns, LAND.md's holdover) through `smooth(0.40, 0.64)` with ±0.11 of
gaps at ~70 m, times the site: off the spray (`h` 4 → 10, 38 on the windward face), cliffs (gradient 1.3 → 2.4 bare), the heat; and since v11.294 the ground's development (below; to v11.293 young flows by `young` 0.12 → 0.4). The windward aspect is sample()'s `expo` on land (0.25 + 0.75 × the record's aspect). The giant 47% mean cover, 37% closed;
the awesome shield 63%, 56%; ours none. **Its colour** (test/leaf.js): a pigment pair sits where the ground's light changes fastest (Arp et al. 2020); the red
pair falls at 677 nm for this star in Tethys's air and 678 for the Sun in Earth's — set by O₂'s B band and water's 720, not by the star — and the blue is
the greens' own (TAXA: a marine line; Earth's land plants kept the green algae's chlorophylls), so the leaf is Earth's: `WOOD_C.leaf` [0.325, 0.398, 0.207],
hue 83°; a canopy many leaves deep with 60% of it sunlit, `col` [0.254, 0.314, 0.156]; drier, `dry` [0.30, 0.31, 0.18] (paler, yellower: sunscreen).
**The zones' colours (v11.293, LAND.md; world.js `WOOD_Z`):** the crown's colour is the leaf taken through three of Earth's mechanisms in turn, each by a share
woodAt already had the fields for — dry (the dry share, as before: toward `dryL`, `dry` over the canopy's depth), cloud (the windward flank from `CLOUD_H` 650
± 150 m to the inversion, 1,550, −100/+150: the leaf × `leafK` 0.9 with `mossK` 0.3 of a mat's coat, `moss` [0.29, 0.33, 0.14], an estimate), hairs (over the
inversion from +50 to +450 m, and at `hairYK` 0.5 of that on young ground, development 3.6 → 2.6 (`hairY`, v11.294; `young` 0.04 → 0.2 to v11.293): `hairK` 0.4 toward a grey of `hairL` 1.2 × the crown's
luminance) — and the canopy is the crown × `can` (`col` over `leaf`). The canopy goes to the shaders as three bytes in `aWood.w` (scene.js `WOOD_DEC`:
powers of two and integers, exact in a highp float; the dry share to v11.292); the crown, unpacked, to the trees (`_wd.c`, chunks.js `woodPick`: the
pick × the crown over the leaf), and a tree differs from its neighbour by one shake of all three channels (`T.j`, 0.85–1.1; v11.509: lighter or darker, never
another hue; to v11.498 each channel had its own, in proportion to the crown's saturation). **The bark (v11.509; flora.js `WOOD_BARK`, `ownC`; scene.js `BARK_GLSL`):** each form has one
bark of its own colour (the pagoda [0.36, 0.33, 0.27], the candelabra, the colonnade, the pale emergent), written as a vertex colour below nought, which is not under the instance's tint:
the shader takes the tint out and keeps half of how light or dark the tree is. Along m168's windward ray: the leaf to ~650 m, [0.29, 0.35, 0.17] from 750 to 1,500, [0.40, 0.41,
0.30] at 1,880. Of m168's cover, by woodAt over its land: 39% in the cloud band, 8% over the inversion, 16% dry.
**The ground's age (v11.294, LAND.md "The ground's age"; v11.295 up close, LAND.md "Up close"; world.js `AGE`, `flowAge`, `AGE_D`, `AGE_C`; region.js rgRecord's `L.ag`; test/age.js):** sample()'s
tenth field `age` (`FI.age`) is log₁₀ of the years since the surface was made or bared. A record's land carries ten numbers (`L.ag`): an active shield's
(state `shield`) `AGE.act` — its flanks 2.3–3.4 by flow, +0.6 off the rift sectors, +0.5 from the summit to the coast; its last flows 0.3–2.3; the caldera
0.5–1.5; the rift arms 1–2.5 — a post-shield's `AGE.post` (flanks 4–5.2, flows 2.5–4, caldera 3–4, rifts 3–4.5), an old island's all its shield's end
(age − Ts). islandH reads them where it builds the flanks: a mosaic of flows (`flowAge`: the comb of slots warped by a 1 km noise, `wand` 1.6, each slot
cut along its length into `nb` 3.2 pieces, each piece's age its draw; each seam between flows at its own place in its slot, `skew` 0.7 of it about the
middle (`flowSeam`: flows 0.3–1.7 slots wide), wandering across the slope by `lobe` 40 m at ~1/`lf` 250 m down to tens of metres (`lo` 4 octaves); every
margin, seam and toe sharp, a ramp `ew` 3 m either side (a cell's grid step; v11.294 blended over a quarter of a slot, 130 m and more: "a brown color
palette swap"); `edge` 0.3 older in a seam's kipuka, `em` 30 m at most either side, half the seams none — with every seam mid-slot and straight the
summit wore even spokes); the last flows (by `flow` 0.05 → 0.4; since v11.295 sharp-sided tongues `lft` 0.35–0.85 of their `L.flows.h` thick), the caldera's floor and its overflows (`cdW` 4 walls' widths past the rim), the rift arms (`rwk`), the valleys
(their cut over `vlyD` 10 → 250 m toward `vly` 4.5 → 3) and the collapses' scars (each scar's age, `RG_CL` slot 19) only ever younger. A platform's ground
is `sea` 7.5. **The relief (v11.295, `AGE.rl`):** a young flow stands on the ground it buried — its thickness its own draw in `t` 2–7 m, all of it at
age `y` 0.5 and none at 3.9, log-linearly (so at a margin the younger stands over the older by its thickness times their ages' difference over the
window); at its margins and toes a front over twice `ew` or `fr` 0.6 of the thickness over the record's scale, whichever is wider (~40°); its surface
by its kind's draw ('a'ā more of it downslope by `aaU` 0.35): 'a'ā a clinker rubble `aa` 0.9 m at ~1/`aF` 4 m with levees `lev` 1.5 m 1–14 m in from
its sides, pāhoehoe billows `pa` 0.6 m at ~1/`pF` 14 m; none on a caldera's floor, in a valley's cut or a slide's scar, nor within `cst` 12 m of the
shore. region.js `rgBound` widens a record's bound by the most it adds. On m168 flows under 30 yr stand 4.2 m on average with the last flows' and
the rubble flattened out, and 73% of its margins at 2 m have the younger side over a metre higher (test/age.js 6). **Development** (woodAt, `_wd.dev`) is the age a slope can hold (`slip` 6.5 on the flat → 3.5 at gradient 1) plus the rain's (`rain` −1.3 → +1
over the rain index `rainR` 0.15 → 0.9: the lee's dry forest most of its cover by ~10 kyr); it drives the turf (`turf` 2.2 → 3.2; since v11.295 also the turf's species, by the cell's development a vertex, and since v11.296 the ground
cover by the land's whole state a vertex: [The ground cover](#the-ground-cover)), the cover (`wood` 2.6 → 3.6), the canopy's height (`hLo` 0.35 → all of it over `hUp`
3 → 4.6; × (1 − `oldK` 0.45) over `old` 6.3 → 7.5), the bogs (`bog` 6.6 → 7.2 × flat, `bogS` 0.15 → 0.05, × wet, `bogR` 0.7 → 0.85; the cover × (1 − `bogK` 0.7)
of it) and the hairs. terrainColor's ground (`AGE_C`): fresh lava `lava` [0.085, 0.085, 0.095] under development `fresh` 1.6 → 2.8 (its fronts its own black, not a
cliff's grey: the rock slope × (1 − fresh), v11.295); crusts over 1.4 → 2.2 and
gone over 2.8 → 3.6 (`crustK` 0.65), the dry's `patina`, the middle's `lichen`, the wet's `moss` by the rain index over `crustR` 0.3 / 0.55 / 0.85; the soil's
tan only from `soil` 1.8 → 3; red `clay` over `old` 6 → 7 where it is bare; a bog's `bog` mat × `bogK` 0.85 of its open ground. far.js `woodImpGen` bounds
the cover at slope 0 over a bog's cut, then takes the slope at the grid's vertex as the cell does; since v11.295 the near reads the fields and the
ground at the tree (sample() at its point, as the far always did: a margin between two grid points split a tree from its copy) and the far copy
stands on the near's ground, the bilinear of the grid's four corners (on a young flow's rubble the point's ground is a metre off the grid's). m168: 12% of its land under 100 yr, 5% to 1 kyr, 61% to
10 kyr, 23% to 100 kyr (v11.295: 11%, 6%, 62%, 21%); its cover 0.510 → 0.549 (the windward's 1–10 kyr ground closed forest, the last flows and the lee's young lava open). m122's mean
canopy 11.4 → 8.8 m and m109's 5.2 → 3.8 m (the leached planezes; their valleys keep their height), their cover 0.63 → 0.60 and 0.33 → 0.31 (the bogs).
**Three tiers, one rule:** `terrainColor` writes four floats a vertex — the cover, the canopy's height × cover with the crowns' relief (`WOOD.H` 22 m in the
wet, 0.45 of it in the dry and stunted 0.55 by the cloud forest's top, ±30% on a ~14 m noise), the crowns' light 0.82–1.18, the canopy's colour (v11.293; the dry share to v11.292) — as `aWood` on
the cells' terrain, the far regions' and the horizon's meshes; the vertex shader raises the vertex and mixes the canopy's colour by the cover by distance
(scene.js `woodK`, v11.290): over `WOOD_FILL.r` (300 → 450 m) the canopy's colour at `WOOD_FILL.l` 0.65 of its light, the shade under the trees (since
v11.342; to v11.341 it also rose to 0.6 of the canopy's height at full light — a bright lawn the regions' copies poked their top tiers through, LAND.md
decided 17) — and over `WOOD_RISE` (since v11.344 the field's end, 6.4 → 8 km on the high tier, 4 → 5 on the low; v11.343 `FAR` + 250 → + 500 m,
where the built regions end; to v11.342 0.65 → 0.85 of `FAR`, 1,040 → 1,360 and 650 → 850) all the way up, so past that the
forest is the island's own surface to the horizon — a roof whose edge is a wall where the cover drops — and inside 300 m it is down. Risen, its
light is `WOOD_FILL.lFar` 0.84 of the canopy's (v11.342; 1 to v11.341), a stand's mean from afar. The **trees** stand on it
(v11.298, LAND.md "The forms' places"; to v11.297 the platewood, three ribbed segments and two or three tiers of seven plates, 52–66 triangles): the
`platewood` entry's tries — `per` 300 a cell, accepted by the cover, scaled to the canopy's height where it stands (`f.wood`), a trunk capsule — each stand
the **pagoda** (flora.js `pagodaB`: a leader with whorled tiers, the lower shed; 460/660/916 triangles for the young, the canopy and the emergent) or
the **candelabra** (`candelabraB`, `CAND_K`, `jFork`: a bole forking into three leaders, every fork 10° or more over level, plate rosettes at the tips and
side shoots on any branch over 2.2 m; 1,248/1,266/948 for the tall upright, the thick and the short wide) by world.js `woodForm` over woodAt's last call
(`_wd.dry`, `.hi`, `.cov`, `.cl`) and the relief (`FI.rel`), two draws of the try's own hash (chunks.js `woodPick`), so the far walk makes the same tree.
The pagoda's share (1 − dry)(1 − hi)(1 − 0.7 ridge) against the candelabra's dry + 1.2 hi + 0.7 ridge (`WOOD_FORM`); within the pagoda the emergent in
gullies, the young in gaps and in the cloud band; within the candelabra a score of the dryness, the openness, the inversion and a ridge. The **colonnade**
(`colonnadeB`, `COL_K`: level limbs whose nodes root into columns that lean and kink, two leafy shoots a node; since v11.298.1, `COL_LAT`, a lateral
each side of every node reaching half the gap to the next limb less a plate, a shoot each 3.8 m along it, 3.1 m plates, and shoots up the trunk over the last
tier — from overhead 62–74% of the crown's disc in leaf, 15–19% before; 3,540/9,742/15,384, 2,092/4,962/7,340 to v11.298) stands on sites of
its own (world.js `WOOD_SITE`, `woodSite`, `woodSitesIn`): a candidate a 180 m square, live where warm (4–560 m, under the cloud band), wet, wooded,
on ground over 200 years old and level under its crown, its reach by the ground's age (16 → 75 m ± 15%), scaled across by the reach and up by its 0.35
power (172 m across, 30 m tall at the most), no other tree within its reach (`woodClear`); 520 in the world. Since v11.304 (LAND.md decided 14, "The strata in the world") a
fourth form, the **pale emergent** (flora.js `fixerB`, `FIX_K`, `FIXC`: a pale bole on buttress fins, limbs forking in threes, edge-on sickles at the tips;
the parasol, the billowed and the young, 1.45/1.45/1.12 of the roof), takes the pagoda's emergent place by `WOOD_FORM.fix` (0.6 of it under the
development 4, none past 5.5 nor past the cloud band's share 0.8; the parasol by the wind's load, a ridge or the dryness, none in a gully; a quarter
young) from the emergent's own draw scaled, so nothing else moves; its far copy `WOOD_FAR[3]`, scene.js `FIX_LOD`, `MATWDFX`. **What rides the
pagodas** (chunks.js `woodRiders`, flora.js `RIDE`, `RIDE_F`): the coat (`coatB`: a skin on the bark, the trunk's own faces moved out and torn at the edges, `RIDE.moss`; thick in the cloud band), the root-climber (`climbJB`) and the
rosette climber (`climbRB`), each a species of three variants built on the pagoda's own variants (`pagodaHost`) and drawn on the tree's own matrix
by its hash and the land's state at it (`ch.lz`), on `MATRI` (MATWD's program, cut at `RIDE_CUT` 80 m). **The trunked fan** (`fantree`,
`fanTreeB`, `FANT`): the ground cover's envelopes under the wet roof, on `MATFT` (MATWD's program, `FAN_CUT` 140 m), a stem capsule. The node bands of the jointed kit (grow.js
`jRing`, `J_BAND`) are no taller than 9 cm and swell less past a 25 cm radius. All three `MATWD` (a slow sway, thin 0.25, `land`), cut at `WOOD_LOD.d`
(220 m; 90 on the low tier); **on the high tier, 220 → 450 m (`WOOD_MID.d`), the tree's middle copy** (v11.335; grow.js `JMID`, `midVariants`; chunks.js
`poolMid`; scene.js `midMat`, `HIDE_MID`, `AFAR`): the form's builder run again on its own seeds with no limb under 0.2 m of radius, no node bands, each
plate one triangle and every third leaf, at half the bark's sides — the same tree at a fifth to two fifths of the vertices, on the pool's buffers, its tiles past 450 m
flagged `AFAR` (the far copy's alone), and the far copy past it; a tile whose nearest tree is past the tree's cut is the middle and far copies' (chunks.js `tileFar` with a far copy, v11.298: to v11.297 the
tree was drawn to 450 m and cut in the shader). **Its far copy** (v11.290, GLOBE §11.3; far.js `farPlatewoodGeo` — since v11.298 `farWoodGeo`, a copy a form from its measured crown, `WOOD_FAR`, and scene.js `CAND_LOD`, `COL_LOD`, each variant's height and width apart, `hs`, `hw`; scene.js `WOOD_LOD`, `MATWDF`): past that, the same tree as a
three-sided trunk and a flat heptagon a tier (21 triangles; since v11.300 each tier a lens, far.js `farLens`, `WOOD_LENS`: a cone 0.14 of the tier's
radius up over it and 0.1 down under it, the underside in shade at 0.72 — a flat disc from a low eye is a line, and a far stand was its trunks with the sky
between, LAND.md Open 9; the pagoda's copy 62 triangles, the candelabra's 48, the colonnade's 84, the regions' 23 each, from 26, 21, 57 and 13; **since v11.335** each copy its own tree's
shape and every tier opened — far.js `farStar`, `farLimb`: a tier n lobes each `fill` of its share, the candelabra a bole and three leaders to three rosettes, the
colonnade a ring of clumps, the pale emergent four leaders under a lobed dome; 44, 62, 144 and 76 triangles, the regions' 19, 21, 69 and 15; LAND.md "The far trees") on the pool's own instances (chunks.js `poolLod`, as the tidewood's) to the near cells' edge,
and past a cell's `FLORA_FAR` edge the far regions' copies (13: the top two tiers on a three-faced spike, the lowest under the fill), scaled whole by the
variant, their trunks drawn in to the axis over 300 → 450 m (under a pixel past it, drawn as a picket of pink pixels), to v11.342 shrunk into their roots over `WOOD_RISE` as the shell rose over them; **since v11.343** each tree goes over to its **crown** (far.js
`farCrownGeo`, scene.js `WOOD_CROWN`: two four-sided cones on its widest ring, 8 triangles) at its own distance in 0.6 → 0.75 of `FAR` (`crownHash`), the crowns
drawn by the main pass to 0.955 of `FAR` by view depth and by the horizon pass past it (horizon.js `HZ_CROWN_MAT`, the same buffers), each ending at its own
distance where the built regions end (`WOOD_FIELD.end`; v11.343 sinking into the shell there; LAND.md decided 18, "The crowns"); **since v11.344** past them
the **field** (horizon.js `FIELD`, scene.js `WOOD_FIELD`: crowns made from the horizon members' own lattices, 20 m apart at full cover, thinned by
(2.1 km / d)² with the survivors widened, one draw in the horizon pass) to 8 km (5 low), where the shell rises (LAND.md decided 19, "The field"). The
copies are the trees: a tree's size, turn, variant and tint are its try's hash (chunks.js `woodPick`), not the cell's stream, and far.js `woodImpGen` walks
the cell's stream with sample() for its grid, so every near tree has its copy where it stands (test/woodfar.js: 4,841 of 4,842 in the wood; the 4% of
copies with no tree are those the near's `clearOf` took out). A region's copies draw only its cells that are not the pool's and come within `WOOD_LOD.far`
(`woodPack`, `WOOD_HYS` 25 m), packed to the front of its buffers when that set changes. Under a canopy the floor is `floor` (litter and the shade's seedlings, × the cover × 0.8); on open land the turf — the tussock and scrub as the eye
sums them — `grass` where it rains and `hay` where it does not, × the site × (1 − cover) × 0.55. sample() is untouched: the ground is the ground, collision
with it. The depth pass leaves the shell down. Costs (CHANGELOG v11.180): sample() the same to the bit; a cell's terrain and flora on wooded land; the
horizon's build; on the GPU a vec4 a terrain vertex and up to ~4,000 trees within 450 m (not measured). The far copies (CHANGELOG v11.290): inside the wood
32,400 instances drawn against 11,900, the frame's triangles ×1.30, its software-proxy time ×1.09; a wooded cell's far build 1.3 → 2.6 ms.

**The island as a tuff cone (v11.86, 23 Sep 2026; world.js `CONE`, `coneK`, the `R.isle` block of `islandH`; chunks.js `terrainColor`, `placeCliffs`; flora.js `scrub`).** The person: the round 40 m hill with a plume on a round flat "looks too neat to feel like it could've been any island in the game" — a tutorial zone. A small vent erupting into shallow water on a shield's flank builds a tuff cone (Diamond Head, Koko Crater, Capelinhos), and its shape is the forces on it, which is what the hill lacked. Within 270 m of the cone's centre (nothing outside moves: 24,649 samples over the island's square bit-identical to v11.85): a Gaussian ring of radius `r` 70, inner width `wIn` 16 (a steep crater wall), outer `wOut` 60 (34° flanks), height `h` 30 × (1 + `lean` 0.6 × cos of the angle off downwind) — 48 m where the trades drop the ash (world 200°, the west-north-west rim; Diamond Head's high point is on its trade-wind rim), 12 upwind — × ±25% noise; breached on the upwind axis (`gapA` 0.8 rad fading from 0.36, the rim down to `gapH` −2.5: the sea broke in); the crater floor at `floor` 0.8 ± 0.5, a pond through the gap at every high tide, a salt pan at the low; the windward outer slope cut back to a cliff from r + 6 to r + 22 (`up`: 1 on the face the waves strike) over a wave-cut platform at `plat` −3 ± 1.2; the lee's flat of bars and pools at `flat` −0.6 ± 2.6 reaching `flatR` 120 all round, `spit` 80 further down-current and `leeR` 40 downwind, blended into the shelf over 80 m — the spit points down the current, which runs toward the caldera rim, and its 200 is v11.85's reach there, so the saddle between the cone and the rim (−13 to −2, 275–375 m from the spawn) is unchanged. The cone has its own exposure (`expoW` blended to 0.5 − 0.5·cos within 240 m: 1 on its windward face, 0 in its lee) and its ring is rock (`coneRock` = smooth(2, 8, the ridge's height) → `sub` ≥ 0.85 there: the boulder apron and the cliff kit's ledges, which `placeCliffs` tints tuff on the cone by `coneK`). Tuff altered by hot water is palagonite, tan to ochre: `terrainColor` blends the land to `tuff` 0.62/0.50/0.32 by `coneK` × smooth(1.5, 4, h), from the strand up, the same rule on the far terrain. The scrub keeps to `expo` ≤ 0.65 (salt-blasted off the windward rim; it grows in the crater and on the lee). Cold: the fumarole and the vog of v11.17.1 are struck (The sky, The mist) — a monogenetic cone erupts once. Land within 300 m: 2.9 ha → 6.9 ha (the ring's flanks). Seen: `test/render/v86_before_*.png` / `v86_after_*.png` — from the air the ring, the green crater floor with its pond, the breach with surf in it, the tan rims and their ledges; from the rim of the caldera a lower, longer, tan island where the round hill stood; underwater to windward a rock-strewn platform, to the lee the flat. Knobs to expect questions on: `h` (the size of the whole thing follows it: a 30 m rim needs a 190 m foot at 34°), the scrub's stalks on the lee flat, the ledges' size on the inner wall.

### The ground cover

v11.296 (LAND.md "The ground cover"). A land plant's `land` (flora.js) is the best of a list of envelopes (grow.js `landEnv`: each a plateau
[lo, hi, e] a key, soft over e, default 15% of the range, × its `k`) over the land's state at the try's nearest vertex (grow.js `landW`, `lzAt`):
chunks.js terrainColor writes `TC_L` (LZ: `dv` the development, `r` the rain index, `wc` the wood's cover, `cl` the cloud band's share, `hi` the share
over the inversion, `bog`, `wd` the wind's load (v11.299: world.js `WOOD_WIND`, the windward face × the greater of a ridge, `FI.rel` 0.55 → 0.75, and the
spray belt's back); under the spray's reach the age alone and the rest 0) and buildTerrain keeps it, `LZN` 7 floats a vertex, as `ch.lz` (a
land cell's only: a species with `land` skips a cell without, its own stream, nothing else moves). The species (per cell at full, scale):

| species | line · builder | `land` (best of) | per · s · cut |
|---|---|---|---|
| tussock | jointed · `tussockB` | open turf (`dv` 3.2, soft 1; `wc` ≤ 0.3, soft 0.5) × 0.45; or dry (`r` ≤ 0.45, soft 0.15); or over the inversion (`hi` ≥ 0.5, soft 0.4) | 1500 · 0.5–1.3 · `THIN_CUT` |
| scrub | jointed · `scrubB` | open turf (`dv` 3.2; `wc` ≤ 0.4, soft 0.4); `env` expo ≤ 0.65 | 110 · 0.7–1.8 · `FLORA_FAR` |
| brake | fronds · `fanBrakeB` (v11.299; `brakeB`, `frond` to v11.298) | `dv` ≥ 2.8 (soft 0.6), `r` ≥ 0.55 (soft 0.1), `wc` ≤ 0.4 (soft 0.35), `hi` ≤ 0.2, `bog` ≤ 0.1, `wd` ≤ 0.45 (soft 0.3) | 1200 · 0.8–1.6 · `THIN_CUT` |
| whorl | jointed · `whorlB` (v11.299) | a wet canopy's floor (`dv` ≥ 3, soft 0.5; `wc` ≥ 0.45, soft 0.25; `r` ≥ 0.7, soft 0.2; `hi` ≤ 0.3); a bog's margin (`dv` ≥ 2.6, `bog` 0.15–0.6, `r` ≥ 0.55) × 0.6 | 2000 · 0.8–1.4 · `HERB_CUT` |
| splitribbon | fronds · `splitRibbonB` (v11.299), `comb` 0.6 | the wind's load (`wd` ≥ 0.45, soft 0.25), `r` ≥ 0.45 (soft 0.15), `wc` ≤ 0.5 (soft 0.3), `dv` ≥ 2.6, `hi` ≤ 0.3 | 2400 · 0.7–1.2 · `HERB_CUT` |
| cushion | mats · `cushionB` | a wet young flow (`dv` 1.8–3.4, soft 0.5; `r` ≥ 0.75); the cloud band (`cl` ≥ 0.4, `dv` ≥ 2.2); a bog (`bog` ≥ 0.3); over the inversion × 0.6 | 1500 · 0.6–1.4 · `MOSS_CUT` |

Their colour is the place's (grow.js `zoneTint`, flora.js `LANDC`; no pick, no draw): the line's `dry` to `wet` by smooth(0.38, 0.6) of the rain index (the turf's
split), a bog's colour by the bog's share where the line has one, the cloud band's darker leaf and mats by its share (WOOD_Z `leafK`, `moss`, `mossK`), and
the grey of hairs (`hairK`, `hairL`) by the share over the inversion or `hy` of the crowns' young-ground term. The turf's paint (chunks.js `TURF_C`:
`grass`, `hay`, `hy` 0) takes the same. The tussock and the brake are drawn to `THIN_CUT` [160, 40] (scene.js `MATGT`, MATGL's program
with its own cut), the whorl herb and the split ribbon to `HERB_CUT` [90, 25] (`MATGH`, the same program), the cushion to `MOSS_CUT` [50, 15]
(v11.300, `MATGM`: domes under 0.25 m tall, under 5 px past 50 m; to v11.299 `THIN_CUT`, 10,657 drawn at the densest wood of report #286). A `comb` (v11.299) turns the plant's local +x
downwind (`-WIND_A`) ± half its value, a draw in place of the random yaw's. None of them, nor the wood, takes the sea's stain (chunks.js `floraChem`).

## The surface

**The tide (`world.js` `tideAt`, `tideRate`, `tideAmp`, `TIDE`, `clockH`; v10.3).** Mean sea level is 0; the water stands `TIDE`
above it now. One large close moon (PLANET, Moon): semidiurnal, period `TIDE_P` = half the lunar day (31.2 h → 15.6 h: two a
day on the 30 h clock, ~1.2 h later each day), amplitude swinging `TIDE_A0` 3.0 (neaps) to `TIDE_A1` 4.5 (springs) over half a
lunar month (`SPRING_D` 13 days) — the 6–9 m range decided. The clock: `clockH = t·CLOCK_RATE` game hours since boot, a day
in eighty real minutes (`DAY_MIN`, v11.399; forty to v11.398), so a tide takes 42 minutes and the water at mid-tide on a spring moves
1.1 cm a second — a rock's wet line walks a metre in a minute and a half. Boot is mid-flood on a spring (tide 0, rising, 9 m
range in the first cycle). `main.js` sets `clockH`, `TIDE`, `tideU`, `tideRU` and `tintU.x` once a frame before anything reads
the water. Everything that reads the water level reads `waveH` (which is `TIDE` + the waves), so the medium model, the
strand, splashes, the camera's side, the surface crossing and the HUD depth (`TIDE − y`) follow it with no other change;
the surface mesh sits at `TIDE` (`updateSurface`) and the shader adds the waves; rafts and colonies bob on `waveH + uTide`;
the far raft/colony discs are lifted by `cullFar`. Consequences on the map (headless): the rim is land along 40% of its ring
at mean level and 2% at a high spring — it drowns, as PLANET says it does — and 34% of it is a pass more than 4.5 under at
a low spring; the island's dry land goes 2 → 3 → 6 ha from high to low springs. Kelp that reaches the surface is folded
to the water in the sway shader (`cap`, [The bend](#contact)). Not done: the cones and crowns opening on the flood; the
rim stays where it is (raise it 2 m in `sample()` if land should survive high water); day and night on the same clock.

**The tidal stream (`world.js` `tidalAt`, `TIDE_A`, `TIDE_U`).** *v11.280 (TETHYS.md, the one-offs): the stream is the open ocean's
everywhere, `TIDE_U` along `TIDE_A`, until the flow's pass bends it round every island by rule; what follows is ours' cylinder to v11.279.*
The ocean's tide moved water past the island as a
rectilinear stream along `TIDE_A` (= `CUR_A`; toward it on the flood, back on the ebb), deflected by the shield as potential
flow round a cylinder of radius `TIDE_R` 900 (the slope: over the shelf and terraces the water is too shallow to go over).
Inside the cylinder the surface flow: tangential, 2·`TIDE_U` (1.0 m/s) on the flanks square to the axis, nothing at the
two points on it — the fed flank and the wake, so the kelp forest and the canopy keep their steady current — and it
splits at the upstream point and rejoins downstream, unlike the steady current (`steadyOf`), which goes one way round
(clockwise: `dx=-gz/gl, dz=gx/gl`). On the collapse side the flood adds to it, on the dikes the ebb does: there the
current runs 1.6 one way at mid-ebb and 0.4 the other at mid-flood on a spring, and turns twice a day. Inside the rim a
through-flow pass to pass at half speed (0.25) blended over the rim's width: the lagoon flushes as a through-flow, not by its
own volume (a 250 m lagoon filling 9 m through its passes would run at centimetres a second — the passes on the axis get
0.13 in and out). `currentOf` = `steadyOf` + `tidalAt`·`tideRate`, both with the bottom boundary layer; the sway shader gets
`aCur` (steady) and `aTide` (full flood) per instance and sums them with `uTideR`.

**The band (`scene.js` `BAND_GLSL`, `addTint(m,key,small,band)`; `MATROCK`, `MATROCKB`, `TERRAIN_MAT` 0.7).** The tide's mark
on rock, by world height in the fragment (the through-water tint's `vWy`): the intertidal, the spring range ±4.5 with soft
edges, is a dark olive film (the mat of what lives between the tides — the cones and crusts sit in it); above it to ~+7 the
spray zone, bleached pale; and 0.2–1.6 above the water *now* (`uTint.x` = `TIDE`) the rock is darker, wet — the line that
walks. Boulders, bigrocks and ledges draw with `MATROCK` (small-thing fog), every structure and the neck with `MATROCKB`,
the terrain at 0.7 (the flats and the passes get the wet mark and less film). Creatures (`MAT`, `MATBIG`) and the sessile
animals (`MATV`) have no band.

**Waves (`world.js` `WAVES`, `waveH`).** *v11.383 (WATER.md Part 6): a gale raises the long waves, each by its own gain (`WAVES`' g; `SEA_CHOP` goes from 1 to 2), and `orbitAt` is what a wave does to a body in it.* *v11.44: each wave's amplitude at a point is its deep-water amplitude × Green's law as the floor comes up (≤ ×1.6) × the place's wave energy (*v11.46: 1 on open water less the island's wind shadow, `waveEnergy`/`LEE`, world.js — v11.44 read the shore field `expo`, zero over deep water, and the open sea had 35% of its chop for two versions*) (the floor map's green channel: exposure and the lagoon's shelter; the wind sea whole, the swell by half), capped at 0.39 × the water depth — the breaking limit — with the excess drawn as foam; `waveFac` in world.js and `waveAmpGLSL` in scene.js are the one rule, read by every sum. v11.42: the directions follow `WIND_A`.* Mean sea level is 0; `waveH(x,z)` is the water level at a point *now* (the tide plus the waves). Five
directional components (v11.46: seven — the 46 m swell as two trains at ±0.15 rad of 0.28, a directional spread, so its crests are ~150 m long and the far sea a lattice of lozenges; v11.45: six — a 150 m, 0.30 m long swell from upwind in the trade belt, `WIND_A`+0.08, last in the table; period 9.8 s, drawn to ~1.4 km), wavelengths 46/29/15/8.5/6/150, amplitudes summing to 1.47 (`WAVE_AMP`), deep-water dispersion
`ω=√(gk)` so the swell outruns the chop, crests sharpened by `wsh()` (which also puts the mean level at about −0.3).
The physics, the surface mesh and the rafts' bob all read the same formula: `scene.js` `WAVE_GLSL` is generated from
`WAVES`, so the GLSL cannot drift from the JS (checked numerically to 1e-3). *v11.292 (GLOBE §11.4.1): the wind sea (L < 20) short-crested —
read at a warped point, p + `SEA_WARP`'s four slow sines (3 m, 127–193 m; slope 0.12 rms), the same in `waveH` (`seaWarp`) and every GLSL sum
(`swGLSL`; the slopes with its Jacobian), so its crests wander ±8° and break every 3–4 wavelengths instead of running to the horizon as lines;
test/horizon.js holds the shaders' warp to the physics' to 3 mm.* *v11.375: the long waves and the two shortest wander too, each along its own way (`SWELL_WARP`, `CHOP_WARP`; `swellWarp`, `wanderGLSL`): straight, the two 46 m trains were a net, 46 m by 154,
to the horizon, and from 400 m to 3 km the sun's glitter drew it as a basket's weave. The two of a pair bend opposite ways and trade strength as they go (`WARP_SET`), so the sea goes in sets and its height is what it was.*

**The mesh (`atmosphere.js` `sg`, `SURF_MAT`, `surface`).** One `BufferGeometry`, a 192×192 grid (96 on low) mapped by
`x = 1.05·FAR·(0.06u+0.94u³)` (v11.4; 0.12/0.88 before) so it reaches past the far plane with quads ~1.05 units under the
camera and ~50 at the edge; per-vertex `aSpace` holds the local spacing, and each wave fades out in the shader where the grid
can't resolve it — **fully drawn at seven samples a wavelength, gone at three and a third** (`WAVE_GLSL`, `0.14L`→`0.30L`;
until v11.4 it was 3.6→2.0, so every wave was drawn as an aliased sawtooth over a band of distance before it went: invisible
under a noon sun, rows of light-and-dark wedges under a low one), and it **fades to its mean**, `WSH_MEAN` (−0.195) of its
amplitude — the crest sharpening's offset — so the flat far sea sits at the near sea's level. On high: the chop is gone by ~25 m,
the 15 m wave by ~56, the 29 m by ~136, the swell by ~260; the physics keeps all of them everywhere. Follows the camera snapped to the finest
spacing so the tessellation doesn't swim. **Its place in the transparent pass is set by the medium** (`surface.renderOrder` −1 under
water, +1 above; v11.6): three sorts transparent objects by the NDC depth of each object's *origin*, and the surface's origin is the
camera's snapped x,z at `TIDE` — near the line it is within a metre of the camera and hops a grid step at a time, in front of the
camera plane one frame and behind it the next, so the surface swapped places every few frames with the shimmer sprite (blended down
to 26% under the mirror, added on top over it), the jellies and the snow. From below it is the farthest transparent thing on any ray
(drawn first), from above everything transparent is beneath it (drawn last); rain and spray are 2, over it. Material: one flat-shaded `MeshPhongMaterial` (injected via
`onBeforeCompile`), `DoubleSide`, transparent, **depthWrite on since v11.5** (off before: at grazing angles both slopes of
every wave were drawn over each other in index order; now a crest's front slope hides what is behind it). Flat shading gets
the facet normal from screen derivatives, which always faces the viewer. **The topside Fresnel (`cm`) is taken against the mean surface, not the facet**
(`vNup`, up in view space; v11.7): at grazing a facet's small tilt swung `(1−cv)³` from 0.7 to 0.9, and from just above the water the
foreshortened grid read as tennis-court wedges of near-white and blue; the facet still lights the diffuse, the specular and the
refracted glint. **The underside's window (`cv`) stays per facet**: each facet flipping between the bright window and the mirror is
what makes the surface from below read as moving water (v11.7's first cut smoothed it too; the person missed it at once). **The look is chosen by the camera's medium
(`uUnder`)** (v8.3: until then the far slopes — front faces, seen from under water — wore the topside look, sky Fresnel at
96% alpha, which painted the underwater horizon a pale sky-cyan the fog never reached), **with one face test on top
(v11.5): a back face with the camera in air is the water body** — opaque, unlit, `TINT_COL·uWin`, no glints. That is what
a camera in a trough sees through a crest's translucent near face; drawn as the far surface's reflected sky it was a pale
ceiling with a hard edge along the crest line, visible only at eye level (v11–v11.4's "clipping"). Top look (camera above; *v11.45: the reflected sky is `skyLite` of the eye reflected off the facet — the zenith at the feet, the horizon far off, every facet its own elevation of the sky, `REFL_FACET` 1 — composited as a reflection: alpha = uBody + R − uBody·R (the foam whole) and the colour divided by it, so the blend is R·sky + (1−R)·(the body over the column); R the facet's Fresnel where the view is steep and the mean's at grazing, `REFL_GRAZE` [0.12, 0.35] of cm. The paragraph as written is v11.3–v11.44.*): dark diffuse `0x123a4c` (water is a poor diffuse reflector), fading out as the Fresnel term
`fr=(1−cosθ)³` takes over (*v11.461: Fresnel's law for water, scene.js `seaFr`, 0.02 + 0.98·(1−cosθ)⁵, in place of 0.85 of the cube; WATER.md Part 8*); the reflected sky `uSkyR` (0.85·horizon + 0.2·zenith, the sky's own colour by the hour) added as
**emissive** — a reflection is not lit by the sun; until v11.3 it was diffuse, and at a low sun the far sea went dark and
glassy and showed the far layer's trench through it — with alpha to 1.0 at grazing (0.96 before); foam (*v11.50.2: the surf's breaking excess `vBrk` alone — the whitecaps by the wind sea's steepness, v11.46's `FOAM_S` [0.17, 0.27] rad of `chopSlope` with a downwave trail and wind-aligned streaks, `vFoam`, are struck: sparkles from below, and the person asked for them gone from above too; by height, `vH/uAmp > 0.62`, to v11.45*) at
crests, Blinn-Phong glints toward the luminary (*v11.46: over the ripple layer's slope — the caustic's trains as a gradient tile, `ripSlope`, plus three capillary trains `RIP_CAP`, tilting only the normal the specular sees, `GLIT_K`; specular 0xd8d8d8 at shininess 500 — and the reflection's normal tilted by the slope of what the mesh faded out, `restSlope`, `SLOPE_AA` (*v11.289, GLOBE §11.2: `seaRough`, and every slope the surface stops drawing leaves its mean square, `su2`, in the glint's width and Smith's masking (`seaGk`), the mirrored ray's height and the Fresnel's incidence (v11.291: the Fresnel by all the slopes, drawn or not, `s2t`, and the waves' mean square (ak)² where it was a²), `SEA_RGH`; the last 0.6–0.97 of `FAR` goes over to the far sea's column (v11.291 `seaUnder`, the water there; `seaCol` to v11.290), and wherever the water dome may step aside behind it (v11.291)*); a breach leaves a foam patch and bubbles, player.js `residues`; rain from below mats the window and speckles it, `rainRing`; v11.50.1: the whitecaps were taken off the underside — from 40 m down the wind-aligned streaks were pale lozenges scattered over the surface, seen as sparkles; v11.50.2 struck them from above too; the surf `vBrk` still shows from below*). Underside look (camera
below; *v11.51: the underside reads the frame through each facet — `refrMark`, an empty mesh at renderOrder 0.5 in the opaque pass, copies the drawing buffer (`copyFramebufferToTexture`, `refrTex`, RGB) after the sky, the far layer, the terrain and the creatures and before the player's body (renderOrder 1 under water, `P.ro`); the surface is opaque from below and mixes the copy in by `winT`, sampled at its pixel moved by the differential refraction (the eye through the facet minus the eye through the mean surface, in px by the focal lengths `uRefrRes`; the mean's own bending — the cone — left out on purpose), the facet tilted further by the ripple rings (`ripSlopeR`, `REFR_RIP` 0.35; the capillaries folded the image into stripes), capped at `REFR_MAX` 0.05 of the height, five taps `REFR_BLUR` 1.5 px; `WIN_LO`/`WIN_HI` 0.35–0.8 (was 0.05–0.8). The `refraction` switch and its `wobble` slider (`FX.refrK` × `REFR_K` 1) are on the effects list; off, the v11.50 blend.* *v11.50: the default underside is translucent by the facet's angle to the eye (`WIN_T` 0.7 straight up, nothing at grazing, × the water's transmittance) over the mirror's colour, with the sky dome drawn under water, so the sky and anything in the air are seen through the surface as they are — the person's ask ("through a shader"; the physical window read as a snowglobe); the window below is the `snell window` switch on the effects list.* *v11.49: the window shows the dome's own clouds — cumulus, scud and cirrus (`CLOUD_GLSL`, shared with SKY_FS) along the refracted eye per facet — and the sun (and the moon) once, a soft blob along the eye refracted through the mean surface, the disc and sharp glare off per facet (`skyLite2`'s `dsc`): a disc through every facet was a scatter of little bright circles flickering as the facets turned, and the deck's mean shade stood in for clouds the window never drew.* *v11.43: inside the window the eye is refracted through the facet and the sky read in that direction by `skyLite`, a reduced copy of the sky shader — the sun's disc through the facets is the glint, the shimmer sprite is gone; outside it the mirror is the veil in the reflected direction (v11.42.3); the numbers below are the v11.7–v11.42 window*): the normal is flipped so sunlight reads as coming *through*; **Snell's window** `snell = smoothstep(0.25, 0.65,
|cos|)` between the view ray and the facet normal — inside it (overhead, out to ~15–50° elevation, softened past the
physical 48°) the fixed colour `(0.22,0.46,0.56)`, emissive `(0.16,0.34,0.42)·(0.35+0.65·uDf)` and the refracted glint
`T = refract(-V, -N, 1.33)`, `pow(dot(T,L),40)`, alpha 0.62; outside it the surface is a total-internal-reflection
mirror of the water below: no diffuse, emissive `fogColor·0.9` (the veil at the camera), alpha 0.74. So the underwater
horizon is one colour whether the eye lands on the surface, the far floor or the dome. Knobs: the mirror's `0.9`. *v11.52: the Snell
window (v11.43–v11.49, the `snell window` row) is struck — the person: it looks bad — so the underside is v11.50's translucent facet (`WIN_T`, `WIN_LO`,
`WIN_HI`) with v11.51's refraction, and the cloud march is no longer compiled into the surface.* *v11.172 (WATER.md Part 5, B): the mirror is darkened by the light it reflects — the reflected ray's slope down, to `MIRROR.dn` once it points `MIRROR.full` down, nothing at grazing — and the underside's sun-lit diffuse is gone outside the foam: from 4 m the ceiling was 1.8× the level water to the horizon; `dim mirror` on the effects list.* *v11.174 (WATER.md Part 5, D and E): the horizon in the window's rim — the eye refracted out through the facet (1.33), the sky that way without the disc (`skyLite2`), over a band of the eye's angle to the facet round the critical angle (`RIM_C` −`out` 0.10, +`in` 0.30), by `k` 0.6 — so a sunset shows at the rim as a peach band turning with the facets; and the window's detail by the water between (`WIN_DET`): the frame through the window mixed toward the sky's smooth light pulled 0.35 toward the zenith, plus the sun as a blurred spot toward the refracted sun (`uSunW`, cos^40, 0.6 by the beam's share), by 1 − exp(−distance/25 m) — clouds gone by ~40 m, a glowing window with the sun's spot at 60. `window rim`, `window depth` on the effects list.*
Its triangles are drawn from the eye outward (v11.462, test/sea.js): the sheet is see-through and hides the back of a wave by its own depth alone, so the nearer must come first, whichever way one looks. The eye is kept over its middle square (`updateSurface`).

**The camera at the surface (`player.js`).** *v11.42: the camera is no longer held clear of the water — `CAM_CLEAR` and the target's nudge are gone; it rests on the line if the player puts it there, and the view is half air, half water, because the fog is decided per fragment (below, The two-segment fog). `camAbove` flips `CAM_FLIP` 0.4 past the wave with `CAM_DWELL` and drives only the light's crossfade, the sound and the water's own things. The paragraph as written describes v11.6–v11.41.* `player.camAbove` is which side of the water the camera is on. The camera
target is nudged to stay ≥0.5 clear of the wave on its side, and flips only when its natural spot is >0.9 past the
surface on the other side and not within `CAM_DWELL` (0.5 s) of the last flip; swimming right at the surface puts the camera above, looking down at
you through the water. **The camera itself is then held `CAM_CLEAR` (0.35, above the near plane) clear of the wave at its own x,z**
(v11.6): the lerp lags the target and the chop moves under it, so until then the camera sat a few centimetres on the wrong side
for runs of frames. **`updateAtmosphere` takes the medium from `camAbove`** in play (v11.6; until then it compared the camera's
height with `waveH` afresh every frame, with no hysteresis — every frame the chop passed the camera the whole set below
flipped, which was the v11.5 "flicker at the water line"; the raw test remains for the menu and the bestiary). **The crossing (v11.7, `MED_T` 0.25 s, `medK`)**: the *medium* changes in one frame — the camera's side, the surface's look, the fog
(air: `AIR.dens` 0.0024 since v11.45 (0.0030 before) — and since v11.45 the far colour is the sky in the ray's direction, `skyFar`, so the sea's edge cannot show whatever the density; the veil model with it) and the
domes and the tint from above (`uTint.y`) are the medium and switch with it — and the *light* crossfades over `MED_T`: the hemisphere
(the water's veil pair toward the approved noon pair), the sun (the flickering surface value toward 1.35) and the audio. **The water's own
things — the shimmer, the snow, the player's glow — fade in by `medK` when the camera goes under and are hidden the frame it comes up**
(v11.7.2, `wk`): faded both ways, the shimmer plane (1.5 m over the surface, 90 m wide, additive) sat a metre over a freshly surfaced
camera for a quarter of a second — the sky three times too bright at the flip, dimming: the flash on every breach at night (fifth video). v11.7's first cut also mixed the two fogs and faded the sky over the water's dome: the water's veil
read into the air (its map sampled along rays that point over the void) wrapped the shore in teal on every breach — seen, struck. Boot and a respawn set the medium instantly (`snapMed`). Within a medium fog still drifts as before.

**Sky.** Since v11 the dome is one shader and the sun moves: [The sky](#the-sky). The air is the boundary layer's haze since v11.185 (The mist above the water, below; v11.45–63 a radial fog of 0.0024, a hazy coast, 0.0030 to v11.44); since v11.45 every fragment in air converges to the sky in its own direction with the haze to infinity (`skyFar`, the rule the veil has had since v11.27), so the sea mesh's far edge is the sky and cannot show; before that lowering it
for a sharper horizon may expose the sea mesh's far edge; it thickens under rain.

**The shore's foam (v11.169, atmosphere.js `SHORE`, `shoreFoam`; WATER.md Part 4 item 4).** The surf's foam was the breaking excess on the floor map (`vBrk`, ~36 m texels): a band, nothing at a beach's scale. A near map of the ground — the loaded 5×5 cells' own height grids (`ch.hf`, the terrain mesh's), 481² texels at 2.2 m (241² at 4.5 m to v11.398; one byte each where it was four, so the same memory), −12…+4 m in a byte (`nearBuild`, rebuilt when the player changes cell or a cell loads) — gives the depth d and the floor's slope m under each surface fragment. (Since v11.476 the near map is the reach map's, src/reach.js and WATER.md Part 10: the same points, real heights, and with the ground the lip and the head the sea needs to get there; `NEAR_F` is gone, and the edge's line is counted from the water that stands there, not from the tide.) Two foams, × the place's wave height (the swell × the energy `vDw.y`, the chop × the wind): **the edge**, d under 0.18 m + half the wave height × the run-up (sin of the longest swell's ω: the swash, 9.8 s); **the bores**, inside 1.3× the breaking depth H/0.78, at phase ω·t − 2ω·√d/(m·√g) (a bore runs in at √(g·d): the lines bunch as the water shoals and follow the depth contours, as refraction bends real breakers), sharp at the front and decaying behind (`tail` 5), broken by a value noise, and only where the floor rises (`slope` 0.02–0.07: over a flat, every bump of the depth drew a contour — seen). Topside, and 0.6 of it from below. (v11.491, where the arrival maps are on, src/arrive.js: the bores are on the crests that are drawn, the longest wave's and the first swell's, sharp in front and torn to lace behind over some 1.5 m a metre of wave; and the swash goes by the longest wave's own time at each place, not one clock for the shore.) `shore foam` on the effects list, `strength` (`shoreK`, 0–2).

**The water round a rock (v11.471, rockfoam.js `RKF`, `rkBuild`, `rockFoam`; test/rockfoam.js).** The shore's foam is made from the ground's height, and a boulder is not ground: the water met it with no line, and the breaker was drawn over it. Now what stands through the water within 360 m has the same foam: every boulder (`rocksGen`) and every lump of the big rock kits (`bigsGen`); a sea stack is ground and had the shore's line already. Each one's drawn shape is cut level 0.7 m under the tide, at it and 0.7 m over it, as 16 radii round one middle, and the shader mixes the three by the wave's own height there, so the line is on the rock's face in the trough and on the crest (within a quarter of a metre at 99 places in 100). One texture of 256×275 has it: the first 256 rows are squares of 3 m about the player with the numbers of up to four rocks each, the rest the rocks, 14 a row. It is made again when the tide has moved 0.2 m, the player 24 m, or a cell comes. **What the water does**, all of it × the wave height there (the shore's own reckoning) and in a calm 0.35 of it (`calm`: the swell never stops, but with no wind little of it breaks): the *ring*, torn, on the open shore 1.4 m wide where the waves strike and 0.4 behind in the trades, 1.9 in a full gale, 0.5 in a calm, swelling as each front of the surf arrives; the *wash* thrown back off the struck side as it does; the *tail* of streaks drawn down the waves behind; the *breaker* stopped in the rock's lee, not drawn through it; and over a top the wave has gone over, broken white. The waves go down the wind, and turn up the floor over the shallows. **The spray** (`RKS`): when a crest over 0.2 m tops out at a rock within 70 m that stands clear of it, 10–30 drops go up its struck side and fall back, at most 160 at once and none drawn when none fly. It goes with `shore foam` on the effects list, and its `strength`.

**Light through the crests (v11.165, atmosphere.js `CREST`, WATER.md Part 4 item 3).** Seen from the air toward a low luminary, the top of a wave glows blue-green: its light goes in at the back, scatters forward through the thin water and out of the face toward the eye. The topside adds the beam (`uGlint`'s colour and level, × the cloud over the player and a shower, as the caustics have it) × what the water it crossed passes × `k` 1 × a Henyey–Greenstein lobe toward the luminary (`g` 0.8, relative to an even spread, capped at 12: ~4 at 25° off it, ~1 at 45°, so nothing at noon) × the crest (the wave's height over its amplitude, smooth 0 → 0.6) × less on a facet facing the light × the facet's own transmission (its Fresnel) × no foam. The whole is ÷ √(1 + (`knee` 3 × its strongest channel)²), so a faint one is as it was and none adds more than a third of white: toward a sun 10° up over fed water it was a neon green strip. `k` is a look: a single-scatter estimate gives 0.1–0.5, which on this swell is 1–3 levels of 255. The colour is the water's own (v11.509, the colour audit): `K` by channel and metre, clear sea's own absorption, over `s` metres, 9 at a crest's foot and 2.5 at its top, × the plankton's tint of the place (`cropT`): over the open sea a pale blue-green where it is thin, in a bay green. To v11.498 one green for every sea, (0.16, 0.62, 0.52) at `k` 2: on a blue sea a neon mint. Topside only: from below the window shows the light over the crest already. `crest light` on the effects list, `strength` (`crestK`, 0–2) under it; uniform `uSss` (atmosphere.js `surfaceU`), 0 off.

## The sky

**The year in the sky** (v11.83; world.js `skyDir(ha, out, dec)`): the sun's declination is `TILT`·sin(2π·`yearPhase`), the equinox at phase 0 with the
sun heading north; at 11.5° N with 15° it passes overhead twice a year and the day runs 14.5–15.6 h (15.0 at the equinox). The moon keeps declination
0 (its orbit's tilt is the moon pass's), so a full moon is exactly antisolar only near the equinoxes — the eclipses of v11.17.1 are seasonal now, which
is the physics. The wanderers ride the tilted ecliptic at their own longitude's declination. The stars still turn with the sun (no sidereal year).
The readout's clock line shows the year's phase and the season.

**The clock (`world.js`, next to the tide; v11).** Day and night run on `clockH`: `LAT` 0.2 (tropical: a 26–28 °C mixed
layer; no axial tilt is decided, so no seasons — 15 h of day, 15 of night), `SOLAR_H0` 11 (boot is late morning; sunset 11.5 h
= 31 real minutes in), `skyDir(ha)` a body's direction for an hour angle at declination 0 (rises +x east, transits south of the
zenith by LAT, sets −x: the sun comes up over the dikes and goes down over the collapse), `sunHA(h)`, `moonHA(h)` (the moon's
day is `LUNAR_H`), `moonIllum(h)` (1 at boot, 0 at 13 days: the synodic month is 2·`SPRING_D` = 26 days, exactly the tide's).
**The moon is full at boot** — a spring is a full or a new moon, and a full one makes the better first night — with its
upper transit at local midnight (`MOON_T0` 19), so the high water follows the transit by half an hour (a lunitidal interval);
it rises with the sunset. ~3× Earth's tidal force at the Moon's density is 1.44× the Moon's diameter whatever the split
between mass and distance (tidal ∝ M/a³, size ∝ R/a; the 26-day orbit puts it at about the Moon's distance): `MOON_R` 0.37° radius
(v11.17; to v11.16 it was drawn at 0.75°, three times the Moon's, as a look), twice the Moon's light, drawn as the look it was:
`MOONL` 0.28 of noon's light when full and high, ∝ illum^1.8 so a half moon gives a third (the Moon's own phase law gives a tenth; this line said a tenth to v11.158). The star (`STAR`, world.js): a 5300 K
dwarf, R 0.85 R☉, L 0.51 L☉, the orbit at 0.71 AU for Earth's insolation, so the disc is 1.2× the Sun's (`SUN_R` 0.32°); placeholders
with the derivation shown until the planet is placed. Both bodies run at declination 0 (the person, v11.17.1), so every full moon is eclipsed at
midnight — modelled: `UMBRA_R` 0.7°, `discOverlap` the lens fraction, `SKY.eclL` darkens the moon's light ×0.03 and reddens the disc,
`SKY.eclS` (the moon over the sun, the corona, the light to 3%) exists but never falls by day: 26 days × 30 h is exactly 25 lunar days,
so every conjunction is at local midnight. The moon's lit fraction is the geometry, `0.5·(1−sun·moon)`. Checked headless: sunset at h 11.5 with the moon at +3°, moon transit 78.5° at high water.

**The weather (`weatherAt(h)`).** Trade-wind weather over a warm sea, one function of the hour (v11.17 adds `cirrus` 0–1 on its own
slower noise: the outflow of far convection, moving on the upper wind `UPPER_A`/`UPPER_U`, the anti-trades): cover 0.15–0.9 on a slow noise
(features over a few game hours) and showers (`rain` 0..1) from a faster one thresholded at 0.71–0.78 — ~10% of the time, 20–120
game minutes each (one to five real minutes), the cover lifted 0.5 under one. Seeds chosen so boot is fair (cover 0.44) with the first
shower 3 game hours (8 real minutes) in. The wind: `WIND_A` (the waves' direction) at `WIND_U` 7 m/s, ×1.8 under a shower, in
**real time** — the clouds drift at 7 m/s across the sky like the waves run at real speed, while the weather itself changes on
the game clock.

**The air's light and the highlights (v11.175, world.js `ABOVE` {fill 0.55, sky (0.60, 0.76, 0.95), key 1.6}, `TONE` {T 0.7}; scene.js `toneC`; WATER.md Part 5 F; the person, 17 Nov 2026: "Above: yes please").** With `warm sun` the hemisphere in the air is `fill` × `sky` (was 0.85 × the pale `AIR.hemiSky`) and the sun `key` × its light (was 1.35): shade blue and darker, the sunlit side warm. With `soft highlights` every fogged material and the horizon pass end in `toneC` after the eye's gain: past `T` a colour is scaled by its largest channel onto T + (1−T)(1 − e^(−(m−T)/(1−T))), which nears 1 and never reaches it, so the hue is kept where every channel was cut at 1 — the strand's sand at noon (255, 254, 156), 46% of the frame clipped, now (241, 197, 119), 1%. The dome is left as it was (its clouds and the sun their own). Off: the approved v6 look. `uSkD.w` carries the switch. **The shade under a low sun (v11.509; `ABOVE.shade`, atmosphere.js `airShade`; the person, 1 Jan 2027, of the picture: "far better").** The fill went down with all the light, so with the sun 4° up a shade had 42% of noon's, and on the screen was near black under a sky that is still bright. It is multiplied by the clear sky's light to the power −`p` (1.1; the fill falls by 0.85), the sun's height deciding how much of that (`hi` sin 0.07 all of it, `lo` −0.035 none), and the ground's bounce with it: a shade keeps noon's fill and has 1.14 of it at 10°, 1.29 at 4°, as an eye or a camera opens up toward evening. To the digit the same with the sun over 24° or more than 2° under the horizon; ×1.49 at the horizon itself. A cloud, an eclipse and the sea's own light are left out of it.

**The state (`atmosphere.js` `SKY`, `updateSky`).** Once a frame from the clock: the sun, moon and luminary directions, `dayK`
(daylight at the surface as a fraction of noon: `0.28·smooth(−0.12,0.05,s)+0.72·smooth(0,0.4,s)` on `s`=sin altitude — dusk at
~0.22, gone six degrees under), `moonL`, `sunL` (the direct beam: ×(1−0.85·cover^1.5)(1−0.7·rain)), `skyL` (what reaches the
ground: `dayK·(1−0.45·cover−0.35·rain) + (1−dayK)·(moonL·(1−0.7·cover)+STARL)`, STARL 0.035 the moonless floor), the sky's colours
from `SKYC` keyframes on `s` (zenith, horizon = the air fog's colour, the glow round the sun's azimuth, the sunlight; the star is
5300 K so noon is a warm white and the sky a touch less saturated; MOONC blue-grey by moonlight, GREYC by overcast), `tint` (the
light's colour relative to noon, for everything that scales a noon look; *v11.172: the night's colour weighed by the night's light, `(1−dayK)·(moonL+STARL)`, not by `1−dayK` — it was a violet grey (0.78, 0.73, 0.80) at the sun's setting; beside it `tintS`, the clear zenith relative to noon's at luminance 1 (`DUSK`), the air's fill and the sky's share of the water's light, and `tintV`, the water's — the two by the beam's share `SUN_W[3]`, so a low sun leaves the water bluer and the beam gold; `dusk light` on the effects list, `tint0` the old one*), `night` (how much the stars show), `bow`, the wind
and its accumulated drift. **The luminary is the one directional light**: the sun by day, the moon by night, whichever gives
more (`sun.position`, `sun.color` set here; `SUN_POS` is only the boot value). It writes `FOG_T` (the sky's light and tint:
scene.js, shared through ShaderLib like the fog's) and `FOG_S` (the veil's glow now points at the luminary; the underwater
shimmer sprite hangs over the surface in the same direction, ≤60 m off — the two agree, as DESIGN Hooks asked). **The shimmer
(`sunMesh`, `SHIM_H` 1.5, `SHIM_A` 1.4; v11.6)** is a 90 m additive plane `SHIM_H` *above* the surface, clear of every crest, drawn
before the surface (renderOrder −2) so the surface blends over it — the glitter is on the water, seen through the window and the
mirror, and no underwater camera can reach its plane. Until v11.6 it hung 1.5 *under* the surface: from depth a glitter patch, but
a camera rising to the surface came up underneath it — a glowing ceiling half a metre overhead across the whole sky, then the near
plane slicing it as a straight edge sweeping down to the horizon, then culled — the band of transition at the water line. The
refracted glint's onset at the critical angle is masked (`smoothstep(0.60,0.72,cv)`, eta 1.25) so it fades in rather than cutting on.

**Light by time.** Above water: hemi = the approved noon pair (`AIR.hemiSky/hemiGround`) × `skyL` × `tint` (v11.509, `BELOW`: the ground's half is the soil's `hemiGround` by how much of the 40 m round the player is land, and the sea's own light from below with the sky it mirrors by how much is water: a cave over the sea is lit blue-green from under, where it was olive); sun 1.35 × `lumL`;
fog colour = the horizon colour every frame, density ×(1+1.2·rain), far ×(1+rain). Under water: the fog chunk multiplies the
veil by `uFogT.x` and by `uFogT.yzw` only above −40 (red is gone by −15: a sunset never reaches the shelf); `df` = the depth
daylight × `skyLw`, so the hemi, the surface underside, the snow and the audio lowpass follow; the sun's surface value × `lumLw`
(the sun-by-depth patch still darkens it by the lit point's depth); the from-above tint (`uTint.z`) × the sky's light. **The water's
own sky (v11.23, `K.skyLw`, `K.lumLw`):** the sea is lit by the whole sky's downwelling light, and cloud takes little of that — 12% of it,
a shower 8% more (`skyL` loses 30% and 20%: the air's look) — while the *beam* dies as before (`sunL`: the caustics, the shafts, the
shadows). The key light under water is the beam, or 0.6 × the diffuse light from above when the beam is gone (`lumLw`), its direction
raised toward the zenith as the beam dies (scene.js `updateShadow`, which sets the sun's direction: the refracted sun under water). Before
this a shower under water was darker than a moonlit night, since the sun *is* most of the underwater light and the sky had lost half.
`uFogT.x` is `skyL` in air and `skyLw` under water (updateAtmosphere). The
surface's top face reflects the sky's own colour (v11.45: `skyLite` in the reflected direction — the reduced sky, the sun's disc and glare in it; `uSkyR`, 0.85·horizon + 0.2·zenith, to v11.44), Snell's
window and the emissive scale by `uWin` (tint × skyL), the refracted glint takes the luminary's colour (`uGlint`). The player's
light: the depth term as before plus `0.5·(1−skyL)²` at night — a judgement call, see CHANGELOG v11 — divided by the eye's gain since v11.159, so it looks as it did.

**The eye (v11.159; an animal's since v11.162 — world.js `NIGHT_EYE`, atmosphere.js `eyeK`, `eyeStep`, `SKY.eye`/`eyeT`, scene.js `EYE_GLSL`).** *v11.162*
(the person, 16 Nov 2026: "nighttime is so dark you can't see anything as the finback … animals in darkness like that every day evolve to handle it";
"look into what an actual fish on earth tends to be able to see at night"): Earth's say a night-adapted animal sees far more than we do — brown and
brook trout forage to ~0.005 lux, the nocturnal reef fish (squirrelfish) have a deep-sea fish's banked rod retina, a cat needs a sixth of our light, and
a fish's retina rebuilds itself for the night over an hour or so at dusk. So a moonless night is seen about as we see moonlight and a moonlit one as we
see dusk: `ref` 0.6, `k` 0.4, `max` 4 — ~1.45 at sunset and a full moon, ~1.9 at a quarter, ~3.1 moonless (the eye begins at sunset; the bright day, the
sun over ~15°, untouched); on a clock, opening over `open` 80 s (a game hour, the retina's) and closing over `close` 5 s (`eyeStep`; set at once by a
boot, a load or `skip()`); and draining the colour toward a rod's blue-grey as it opens (`eyeC` in every fogged material's fog chunk, the dome and the
horizon pass: `desat` 0.6 at a moonless night's gain) — the cost a night eye pays, and what keeps a night you can see by a night. The glows (the
carcasses, the displays) keep their colour. The readout's `eye ×n→target` while it moves. **Later (the person):** eye size from the build sets the
night sight and the acuity ("for gameplay purposes eyes will affect visual acuity"). *v11.159–161 below:* The renderer has no exposure; every curve above was squashed by hand for a fixed eye, and a moonless night sits on `STARL` alone — nine nights in a row of the 26-day month (the moon new, or down all night) and most of four more: 54% of the month's night hours at or near 0.035 of noon (under 0.045) against a clear full moon's 0.28. Under water that floor also darkens the veil, so past a few metres it was black (the forest at 15 m, new moon: 68% of the frame under 20 of 255, against 12% at full moon). The eye opens: the frame is multiplied by `eye = clamp((ref/L)^k, 1, max)` with `ref` 0.26, `k` 0.5, `max` 2.4 (the person's choice, 16 Nov 2026: a moonless night between a quarter and a full moon's level today), `L` the sky's light in the camera's medium (`skyLw` under water, `skyL` in air, blended over the crossing by `medK` as the fog is). 1 at every hour with the sun more than a few degrees up, at most 1.06 with the sun on the horizon, ~1.0 at a full moon's midnight, 1.5 at a quarter moon, 2.4 on a moonless night (test/sky.js). ~~Never the depth~~ — **since v11.170 the depth too** (the person, 17 Nov 2026: "dark, eye adapts"): `L` under water is the sky's light × the daylight at the camera's depth (world.js `daylightAt`, with the deep's fade `DEEP`), so the eye opens going down as it does at dusk, to the same cap. Applied where every fogged material ends (scene.js `fog_fragment`, `col*uSkE.w` — `FOG_SKE[3]`), in the dome (`uEye`) and the horizon pass by hand, and the light shafts' strength; the HUD is HTML. A world material with fog off would miss it. The player's light is divided by it (the person: keep it). The moon's phase now shows mostly as what moonlight does — the beam, its caustics, the shadows — rather than as the whole frame's level. `night eyes` on the effects list sets it to 1; the readout shows `eye ×n` when it is over 1.

**The cloud field and the weather's clocks (v11.87, CLOUDS.md; clouds.js, world.js `weatherAt`).** The deck is one field, `cldN(w,f,fz)`, written twice — GLSL for the dome, the sea's topside and the land in air, JavaScript for the beam at the player and the lumps — from a float32-exact hash (Ashima's permute), so they agree: 3D value noise, the first octave plain and three billowed (gains 0.5/0.225/0.10/0.045), in the wind's frame, stretched along the wind `CLD.street` 0.5 × the trades with rows `CLD.rowL` 4200 m apart (`rowA` 0.07; a calm dissolves them), the tops leaning downwind `CLD.lean` 0.16, the vertical scale `CLD.zk` 0.55, a cap over every island whose land stands into the deck (`CLD_CAPS`: the giant, a Gaussian `capR` 3000×1800 m centred `capOff` 1200 m downwind of the summit, strength `CLD_S.cap` 0.22 at night to 0.42 by late afternoon × the trades). The threshold is the cover's quantile of the field (`CLD_TH`, 21 quantiles sampled at load; `cldThOf`), so the cover is the cloud fraction; the density `smoothstep(th+rise·fz², +CLD.edge 0.05)`, `rise` 0.30 less 60% when the tops spread. **The weather's clocks:** `day` = cos on the local hour, +1 at 5 h (two and a half hours before sunrise), −1 at 20 h — on the cover (+0.06) and the shower threshold (−0.025); `wave` = the easterly waves, a ~4-day noise −1..1 — on the cover (+0.10), the showers (−0.035), the wind (+0.05), the congestus (`deep` +0.3); the season on the cirrus (−0.35·s: the still season's, present 75% of its hours against 38%, means 0.40 / 0.12), the congestus (+0.5 still) and the haze (`hazeK` 1.5 still); `spread` (a full deck without rain toward dawn and in the morning) flattens the tops. The year: showers 8.5% of hours (dawn 0.125 against the afternoon's 0.06), calms 27%, mean cover 0.44, boot cover 0.53 with the first shower 3.25 h in (`test/sky.js`). **The beam at the player** (`cloudAt` → `K.cloudHere`, eased over ~0.7 s): `sunL` = dayK·(1−`CLD_SHADE` 0.85·cloudHere)·(1−0.7 rain), the moon's beam ×(1−0.8·cloudHere); the caustics, shafts and shadows follow. **The shadows** (`cloudSh`, `Q.cldSh` 1/0): the surface's direct light × the base's transmission at the fragment over the player's (exact for the direct term, capped ×4); the land in air darkened by the beam's share where it stands under more cloud than the player. **The lumps** (the `near clouds` switch): `LUMP_N` 24 heaps of 14–21 dodecahedra at the field's maxima within `LUMP_R` 2400 (a scan of `LUMP_CELL` 300 m cells every `LUMP_T` 0.5 s, 0.6 ms), measured by a walk (`LUMP_STEP` 100 × `LUMP_WALK` 14, ≥220 m), keyed by their cell, grown by scale at `LUMP_EASE` 0.5/s, drawn in the horizon pass under the deck's near fade `CLD.near` 1400–2600; five fixed lumps a cap; the lumps stand down as the cover closes (v11.88: × smooth 0.82→0.5 of the cover — a plateau of cloud gets one lump, so an overcast's near sky was a hole). **The showers (v11.88, CLOUDS.md §6; clouds.js `SHWR`, `CELLS`, `updateCells`):** the weather's `rain` is the trigger; an episode (its start hour ×4) births one cell `SHWR.ahead` 6000 m upwind of the player, across the wind by a hash in ±`SHWR.band` 4500, radius `SHWR.R` 2200–3200, steered along the wind at `SHWR.u` 2.2 × `WIND_U` (in the field's frame: that less the field's drift), alive `SHWR.life` 800 real s (grown over `grow` 120, gone over `fade` 220), `SHWR.n` 2 at once; its congestus `CLD.bump` 0.5 × a Gaussian at its anchor in the field (`cellK`; the deck's `T` × (1+2·cellK), a lump's height the same); the rain here = its strength × smooth(1.15→0.5 of `SHWR.shaft` 0.5 R, the distance); `cellNear` = its strength within three radii (the cover +0.25·cellNear, the bow); the curtain in `SKY_FS` (the ray's path through the shaft's cylinder to the base, α = (1−exp(−path/`SHWR.vis` 2500))·strength·smooth toward the axis, the colour the shade ×0.9 toward the horizon by distance and the mist to its distance, the far haze × (1−α)); the bow × max(curtain, rain here). Uniforms `uCellA`/`uCellB` (the anchor, 1/R², the strength). Uniforms: `uCld` (the drift x,z, the threshold, cloudHere), `uCldB` (the streets, the cap, the rise, the base's height) shared through ShaderLib; the dome's own `uDeckC`/`uDeckL` (the deck's sunlight: the keyframe at the sun's altitude plus 0.8° of depression, dimmed 45% at the horizon; lit until 0.8° under), `uLump`.

**The cloud volume (v11.89, CLOUDS.md §8; clouds.js `CLD_ATLAS`, `cldBake`, `cldFT`, `cldDensT`; atmosphere.js `VOL_GLSL` `cloudVol`).** The deck is a density in three dimensions, marched: the noise tiles at `CLD_ATLAS.per` 16 base cells (a period per octave, lacunarity 2), baked once by the GPU into 32 slices of 256² (2048×1024, half float or bytes; z 0–`zmax` 0.6) and read with the tile inset a texel and the height mixed between slices; the density at a world point is the field's (the wind's frame, the streets, the lean, the caps, the cells) at the height in the *local* deck (`uVolT.x` × (1+2·cellK)), thresholded at `th + rise·fz²` over `CLD.edge`. The march: the slab's entry and exit (the base `uCldB.w` to the deepest top `uVolT.y`; a camera inside starts at itself), up to `Q.vol` 80 steps (0 on the low tier: the slices) of `max(VOL_DT[0]` 30 m`, t·VOL_DT[1]` 0.018`)` from an ordered 4×4 dither, to `VOL_FAR` 16 km; α per step `1−exp(−d·dt·VOL_SIG` 1/120`)`; at every step with cloud the light from two samples toward the luminary at `VOL_L1` 120 and `VOL_L2` 300 m, `exp(−(l1·120+l2·180)·VOL_SIGL` 1/150`)`; the sun's share `sS/sA` quantised `floor(q·3+0.5)/3`, the ambient `0.85+0.3·(mean fz)` of a shade `mix(zen·0.5+hor·0.45, grey 0.55, 0.35)` by day; `col = mix(shd·amb, lit, q) + deckC·fw·(1−α)·1.2`, fogged toward the horizon by `1−exp(−mean t/9000)`·0.85; α × the horizon fade × the lumps' near fade. v11.90: the volume is the only clouds — `cloudDeck` (the slices), the scud, the lumps and their switches are struck; `Q.march` 80 / 28 (the key was `Q.vol` for one version and shadowed the master volume: 80× gain); `CLD.sc` 1/750; the ambient 0.95–1.2 of a shade half way to a light grey; `CLD.base` 0.12 rounds the bottom (the threshold + 0.8·rise·((base−fz)/base)² under it); `FZ0` 0.1.

**The dome (`sky`, `SKY_FS`; rewritten v11.17).** *(v11.87: the deck's slices read the field above, each its own shape; the thickness darkening is smooth (`thick`), the lighting samples the field 180 m toward the luminary at gain 12 (doubled as the sun lowers), a high sun lights the tops, a low one the bases (0.40·(1−fz)·(1−sunUp)·deckL) and the sides; the lit colour `mix(nightLit, dayLit, max(uDay,uDeckL))` with `dayLit` toward `uDeckC`·1.3 by 0.9·deckL; a silver lining `uDeckC·pow(d·lum,16)·(1−c)·1.2`; the cirrus on a coarse field (`fbm(cp·0.30)`, `0.70−0.30·cirrus` over 0.16) for where it is and a fine one (`0.50–0.76`) for the fibres, its unlit colour `zen·0.55+hor·0.15` — darker than the twilight — and the overcast sky's grey under rain. The v11.17 numbers below that these replace stand as the record.)* One `ShaderMaterial` on the camera-following dome, shown above water, and the
whole sky is in it, in this order. The **gradient** (`smoothstep(−0.04,0.55,up)` horizon→zenith), shaped as a Rayleigh sky is —
brightest toward the sun, darkest 90° from it (`0.92+0.10·cos²`) — with a broad haze **aureole** round the sun (`pow(cs,6)·0.17`,
stronger low) and the glow round a low sun's azimuth (`pow(azimuth·sun,3)·(1−up)⁴`). The **stars** (only when `uNight`>0: from the sun
a degree under the horizon to eight — civil twilight's end; washed by the moon, hidden by cloud): two hashed grids of *3D cells over
the unit sphere* in the sky's frame (`rotAx(d, pole, sunHA)`, the pole `LAT` above the north horizon), 16 and 44 cells to the unit —
each cell one star at a hashed point, drawn by its angular distance, so a star is the same round dot at the pole as at the horizon (the
v11 azimuth/elevation grid squeezed the cells toward the pole and the zenith and drew them as radial dashes: the "stretched" night); a
core and a faint halo on the brightest, a tint by hash (blue, warm, white), a twinkle; a **galaxy** band (`exp(−34·bx²)`, 9° wide)
with brightness along it and a dark lane. The **wanderers** (`PLANETS`, world.js): three steady, untwinkling points on the sun's
track at fixed elongations, out in the twilight before the stars (placeholders until the system is designed). The **moon** (inside
`MOON_R`: the disc's normal `n=e1·q.x+e2·q.y−moon·√(1−|q|²)` lit by `dot(n,sun)` with a soft terminator — the phase is geometry —
plus the planet's blue-grey light on the night side and mare-like patches; by day only the lit part shows, at 0.7) with a haze halo
(`0.22·moonL·exp(−2600(1−cm))`). The **cirrus** (`CIRRUS_H` 9500: the view ray on that plane, in the *upper* wind's frame
(`UPPER_A`, drifting at `UPPER_U` 18 m/s real time), a noise stretched 7000×1600 m so it streaks along the wind, plus a finer noise
across it; thresholded `0.80−0.22·cirrus` over 0.18, alpha ≤ 0.45; its colour `cirrC` from the CPU — white by day, the reddened
sunlight until the sun is 3.1° under the horizon (the depression for 9.5 km: the pink after sunset), then the night sky's grey,
moonlit a little). The **cumulus** deck: `Q.cloud` slices (5 / 2) from the base `CLOUD_H` (650) up through a thickness `T = min(CLOUD_T
900, 800·up)` — capped by the ray's slope so one cloud's slices spread at most 800 m across the deck, under a cloud's width; unbounded,
a low ray's slices were 700 m apart and drew one cloud as a stack of ribbons — each slice the ray projected onto its plane
(`p = cam.xz + d.xz·h/up + drift`, /1250 m; foreshortening to the horizon like a real deck, sliding with the camera), `fbm` 4 octaves
thresholded at `th + 0.30·fz²` over 0.08 with `th = 0.78−0.5·cover` — the threshold rising with height, so a cloud is widest at its
flat base and domed on top where the noise peaks; the slices composite base first, and where the base is thin (an edge, or a cloud
seen low from the side) the lit upper slices show through: the sides and tops of the trade cumulus, from below, without a volume.
Each slice is lit by sampling the field 0.11 noise units toward the luminary (`(n−n2)·7+0.30+0.45·fz`: the lit edge faces the light,
tops lit, bases shaded) **quantised to three flat steps** (a flat-shaded world wants flat clouds), lit colour toward the luminary's by
`clamp(3·lumL,0,0.9)` so sunset edges go amber and overcast goes grey, shade a blue-grey of the sky's, cores darker (`0.45−0.30·fz`
of the way), the whole deck fogged toward the horizon colour by `1−exp(−dist/9000)` (aerial perspective), fading out below 3°.
Under a shower (`rainA`) the base drops to 0.65·`CLOUD_H`, the deck grows to 3× `CLOUD_T` (a congestus) and ragged **scud** (one
extra slice at 0.45·`CLOUD_H`, a finer noise at /380 m drifting faster, thresholded 0.66–0.80 × rain, the shade colour × 0.8) composites
in front. Then the **haze band** (`mistFar`, scene.js `MIST_GLSL`: the marine haze and the spray integrated to infinity along the ray,
`ρ·H·exp(−camH/H)/max(up,0.012)` — the boundary layer seen edge on, the horizon's white band, glowing toward the light by
`uMistC.w·pow(d·lum,6)`, in the luminary's colour at the haze's luminance since v11.292, `uMistL`: a golden aureole round a low sun; below the
horizon the dome is all haze and the sea covers it), the **sun**'s disc over the haze (`SUN_R`, dimmed and reddened by it: a low sun through haze
is still a disc — under the clouds; *v11.292, GLOBE §11.4: put on after the tone curve, which keeps hue and had left a 10⁵× disc the orange of its
glow — the beam's colour at the display's white, whitened while the haze along the ray lets more than `SUN_DISC.clear` through; v11.509: a pale yellow under ~4°, `SUN_DISC.low`, until the haze's optical depth is past `air`*) and the glare (`pow(cs,300)·0.7+pow(cs,10)·0.13`,
reduced by 85% of the cloud in front and 60% of the haze), and the **bow** (42° from the antisolar point, violet in to red out, a 51°
reversed second at 35%; `bow = rain·sunL·smooth(0.66,0.35,alt)`: only a low sun with rain). Knobs: `CLOUD_H`, `CLOUD_T`, the `/1250`
scale, the `0.78−0.5` threshold and the `0.30·fz²` rise, the `800·up` cap, `Q.cloud`, the three steps, `CIRRUS_H`, the cirrus'
7000×1600 and `0.80−0.22`, `SKYC`, `MOONL`, `STARL`, the star grids' 16/44 and thresholds 0.66/0.74.

**The sky in the world's palette (v11.178, atmosphere.js `CL_LIT`, `LAGOON`, `AIRGLOW`, `TWI`; CLOUDS.md §9; the person, 18 Nov 2026).** The volume's light is the light that reaches a cloud, not the sky's colour (to v11.177 its shade was zen·0.9 + hor·0.2 by night — the night sky to the level — and a darker sky-blue by day): the dome's light on it the sky's mean (zen·0.55 + hor·0.45) with all but `sat` 0.30 of its colour gone; the shade `shD` 0.92 of it by day, `shN` 0.45 by night (below the sky: an unlit cloud at night is a dark starless shape); the lit side at night `litN` 0.8 of it plus the moon × `moon` 0.30; under rain `rain` 0.55; to v11.366 three bands, their edges eased (since v11.367 smooth, below). **The lagoon glow:** the pale floor under the mean point the ray saw tints the base by `tint` × `k` (the most at the base and in shade). v11.509 (the colour audit): how much pale floor shows through the water there is a map of its own (`lagMap`, one texel to eight of the water map's, ~290 m, so its edge is soft; far.js `lagGlow`, `LAG`: the reef's sand and not black sand, rock, rubble or mud, under 0.5 to 24 m of water); to v11.498 the floor map's depth alone, 1–40 m, at twice the strength with a hard edge at the waterline, and the black coasts' clouds had green patches with straight sides. **The airglow:** `col` × (1 − dayK) × van Rhijn's slant factor for a layer at 90 km (held to 4×), dimmed below `ext` 0.06: the night sky lighter than the sea, toward the horizon. **The twilight's far side:** across the half of the sky away from the sun, the planet's shadow (toward its luminance × `shC`, by `shK` 0.8, eased in over the lowest `foot`) to an edge at 0.01 + 0.85 × the depression (sines), the pink band (`belt` × the horizon's luminance × `bK` 0.6, `bw` 0.04) over it; the band from the sun at 3.4° to −6.9°, the shadow 0.6° to −8°; after the haze. **The tone curve** (`toneC`, `soft highlights`) now ends the dome as it ends the world and the horizon pass. Effects: `cloud light` (off: three hard bands), `lagoon glow`, `airglow`, `twilight bands`; off, each as v11.177.

**Dusk (v11.374; scene.js `SKY_GLOW`, `TWI`, `SKYGLOW_GLSL`, `skyDusk`; world.js `SKYC`, `TWIL`, `KEY`; STUDY-LIGHT.md; the person, 22 Dec 2026).** Two functions, one copy each, read by the dome, the air's far colour, the haze on the way, the clouds' own air and the sea's reflection. **`skyGl`:** toward a low sun, gold on the horizon, pale over it, then the blue. The gold's height is `uSkH.x`, by the sun's sine (`h`), so it draws down to a line as the sun sinks; under the sea's line it goes again. **`twiSide`:** opposite the sun, the planet's shadow (`shC`, `shK`), its edge an arc, and the pink belt over it, both a tint of the sky's own brightness, not light added to it. `SKYC`'s dusk horizons have no purple of their own. **The stars** come by brightness, the first at ~4° under, all by 12° (`gSt`). **The light:** `twilAt` keeps the sky's light on the world to 17° under, as the dome's colours do; the one key light fades out and in where the sun's and the moon's are near equal (`keyEase`) instead of swinging over the sky; a set sun has no glint (`LUM_SET`); the crests' green goes as the sun gets low (`CREST.low`).

**The clouds from above (v11.367, clouds.js `CLD_TOP`, `CLD_MID`; atmosphere.js `CL_LIT`, `cldShade`, `GLORY`, `skyAir`, `VOL_AIR`; CLOUDS.md §19; the person, 22 Dec 2026).** **Lumps:** the close detail's tile read again at `CLD_MID.span` 1,150 m (heads ~290, 140, 70 m), full to 6 km, gone by 14; WebGL2 only. **Tops:** the threshold (`cldThAt`, the shader's twin) rises past any value the field has before the layer's ceiling; a shower's tower bulges by the tile at 2,700 m. **Light:** smooth, not banded; a hollow between lumps darker than their crowns (`cav`, `cavA`); the light's loss in a fast part and a slow (`k1`, `k2`); the shade by `cldShade` for the march and the eye's fog alike, bluer and deeper the lower the sun. **The sky by height:** `FOG_SKG` = the zenith's share of itself at the sea by channel, for the dome and `skyFar`; reflections and the window from under water keep the sea's. **One air:** from the deck up the clouds fade by the clear air's Rayleigh and a grey `VOL_AIR.b` 4.76e-5 /m (`uAirX`), the ground (`FOG_A`) by the same with `VOL_AIR.land` 0.35 of the grey, since the haze under the deck covers it already. **The glory and the cloudbow** (`GLORY`) round the point opposite the sun, by the sun on the cloud.

**Clouds grow and die (v11.368, clouds.js `CLD_LIFE`, `cldLife`; CLOUDS.md §20; the person, 22 Dec 2026).** The regional cover carries a third term, a swing of ±0.45 over cells of ~1.2 × 1.5 km, each round once in about 1,500 s at its own moment and pace; at height h it is cos θ + `lag`·h·sin θ, so the crown is at its fullest about four minutes after the base. `cldVar` returns it with the cover and the size (x, y; z the crown's part, times the field's height), so the march, the shadows, the map and the eye's fog agree. Its clock is the game's seconds (`cldLifeAt(t)`, `uCldL.x`).

**Cloud formations (v11.369, clouds.js `cldForm`; CLOUDS.md §21; the person, 22 Dec 2026: "continue on new formations").** One term in the field for what the wind, a shower and an island do to it: the front a dying shower leaves (`CLD_FNT`: a broken ring of cumulus spreading to 5 km in 15 minutes, clear inside, a gust as it passes), the dawn roll off the giant (`CLD_ROLL`: the same front, some eleven mornings a year), the giant's clear wake and the bars behind the 1.1 km island (`CLD_LEE`, while the trades blow). Two are light: the 22° halo and the sun dogs (atmosphere.js `ICE`) and a milky sea on the cloud bases (`MILKY.under`). The console's `cloud('ring')` and its kin show them.

**The mist above the water (`HAZE`, `MIST_DAWN`, world.js; `updateHaze`, atmosphere.js; `MIST_GLSL`, scene.js; v11.17; the vog and the fumarole `VOG`/`FUME` struck v11.86 — the cone is a cold tuff cone, World shape).** What the climate
gives, not a look (the reasoning is a comment at `HAZE`): no sea fog on a warm sea under trade air — fog needs cold water under warm
air, or cold air over warm water, or land cooling all night, and this planet has none of the three (a fuming vent above water or a
calm would change that; neither is decided). What there is: **the boundary layer's haze** (v11.185, analysis_fog.md; the person, 19 Nov 2026: "physical visibility" and the weather in it) —
sea salt and sulfate, swollen by the humidity, filling the trades' mixed layer: a slab of `HAZE.dens` 0.9e-4 /m from the water to the cloud base
(`CLOUD_H` 650), `HAZE.cl` 0.5 of it in the cumulus layer to the inversion (`CLOUD_H + CLOUD_T`, 1,550), nothing above, each edge a ramp over
±`HAZE.soft` 60 m (scene.js `blF`: the slab's optical depth from the water to a height, exact; `blL` along a ray). With Rayleigh (below) that is
Koschmieder's 39 km at the water, an ordinary trade day; the column 0.099 (68% at 5° on the dome, 43% at 10°, 9% at the zenith). It moves with the
weather (atmosphere.js `updateHaze`; `SKY.salt`, `SKY.wash`, `SKY.vis` — the readout's `vis`): the salt is the whitecaps', `HAZE.calm` 0.5 of it in a
calm and × (1 + `HAZE.season` 0.4 · s) in the windy season, followed over `HAZE.slow` 6 game hours (set at once by a boot, a load, a skip, the run-on to a
hatch: `hazeSnap`); × weatherAt's `hazeK` (the humidity, 1–1.5); a shower's humidity × (1 + `HAZE.wet` 0.6 · rain); its rain a term of its own,
`HAZE.rain` 5e-4 /m at full rain (`uMistW.w`, scene.js `rnL`), only below `HAZE.rainH` 420 m (the shower's base) and for at most `HAZE.rainR` 1.5 km of
a ray (the shaft's width); the haze's light × (1 − `HAZE.shade` 0.4 · rain) under the cell; and after a shower the air washed, × (1 − `HAZE.wash` 0.4)
fading over `HAZE.washH` 8 game hours. So ~58 km in a calm, ~32 at boot's humid trades, ~6 in a shower. To v11.184 the haze was 1.7e-4 /m over a scale
height of 70 m (rho·H 0.012) — a film every elevated ray passed over — thicker and taller under a shower; analysis_fog §4 measured what that and the
radial fog did. And the surf's **spray**, `HAZE.spray` 0.0025 /m over
`HAZE.sprayH` 4 m × the wave-exposure field at the camera squared (`sample(x,z).f[FI.expo]`, eased over ~1.5 s — the same field that
places the cones and stirs the sand: a shore is a drift, not an event), × the wind under rain. Every material in air integrates both
layers along its ray in closed form (`mistRay`: cut at the water level, so the floor seen through the surface counts only its air), the
dome to infinity (`mistFar`), mixed toward `MIST_C` — the horizon colour lifted 0.3 toward the light's (`tint·skyL`: white by day,
amber at dusk, blue-grey by moonlight, dark on a moonless night) — glowing toward the luminary by `HAZE.glow` 0.8 × the beam's share
of the sky's light (a Mie forward peak: the bright horizon under a low sun, the moon's halo). Then the **clear air** (v11.185, world.js `AIR.ray`: Rayleigh by channel at the water, 0.63/1.24/2.8e-5 /m for red, green and blue, over the air's 8 km scale height; scene.js `fogAir`'s transmittance a vec3) toward the sky in the ray's direction — on long paths above the haze the blue goes four times faster than the red, so far ridges seen from a summit go blue. It replaced the radial fog (`AIR.dens`, `share`, `far`: a Gaussian near term, 35% of the contrast by 2 km at any height, over clear air; analysis_fog §4). The horizon pass hands `fogAir` the curve's drop at the fragment (`fl`), so the slab follows the planet and the far sea is not taken under it. Its far colour, since v11.45, is the dome's own sky in that direction, `skyFar` = `skyLite2(d,0)` (the reduced sky without the deck's mean shade, since the dome's gradient between its clouds is unshaded) mixed toward the haze by `mistFar`; the six shared vec4s `uSkA..uSkF` carry the sky to every material, written by `pushSky`. A third layer (`uMistW.yz`, v11.17.1) carries one local thing (two to v11.85: the **vog**, the cone's fumarole — a steam plume of 96 points off the summit and its SO2 gone to sulfate downwind as a Gaussian plume that greyed and warmed the mist — struck v11.86 with the cone gone cold, World shape): the **dawn mist** (`MIST_DAWN`: a clear calm night's evaporation mist on the lagoon, `lag`² at
the camera × cover < 0.45 × wind < 0.5 × the hours round sunrise, 0.02/m over 6 m). **Calms** (`weatherAt().wind`, ~25% of the time)
cut the wind to 0.15 of the trades, the spray to nothing and the chop (`SEA_CHOP`, `uChop`: the waves under L 20) to a quarter; the
swell runs on. Under water none of this applies (`uFogP.w`). Uniforms: `uMist` (dens, 1/h, spray, 1/sprayH), `uMistC` (rgb, glow),
`uMistW` (the water level, the third layer's dens and 1/h), shared through ShaderLib like the fog's.

**The cloud as fog (v11.186, clouds.js `CFOG`, `CAP_GLSL` — `capFog`, `poolFog` —, `POOLS_C`, `updateCloudFog`; scene.js `FOG_CAP`, `FOG_CAPC`, `FOG_POOL`;
analysis_fog.md §5, §6 items 3 and 5; the person, 19 Nov 2026).** A cloud touching the ground is fog, and the dome's march was the only thing that knew:
inside the giant's cap the sky went grey and the forest a kilometre off stood sharp. Every material in air (`fogAir`, the horizon pass with it) now takes
three stand-ins in closed form, the cloud first, toward the cloud's light `uCapC` — the volume's own shade (cloudVol's `shdC` by `CL_LIT`: the sky's mean
desaturated, × `shN` by night to `shD` by day, what the dome shows from inside a cloud) lifted `CFOG.lift` 0.2 toward the light, × (1 − `CFOG.shade`
0.35·rain), no forward glow (a glow made the far trees in the cap whiter than the dome's grey behind them — seen): **the caps** — each `CLD_CAPS` footprint
the field adds, sharpened × `CFOG.q` 1.5, filling the band from the deck's base (`FOG_CLDB[3]`, lower under a shower) to `CFOG.top` 0.6 of `CLOUD_T` above
it, `CFOG.k` 0.03 /m (~130 m of sight) at a full cap × `CLD_S.cap / CLD.capA` (the afternoon's swell, the wind, a shower): the ray's interval in the band,
then the Gaussian along it as an erf (Winitzki's); **the deck at the camera** — the field's 3D density where the camera is, the caps left out, ×
`CFOG.deck` 0.03 /m over at most `CFOG.deckR` 500 m of the ray inside the band (the shield's flanks, the high summits outside a cap); **the pools** — radiation
fog in a caldera (`POOLS_C`: every record with `land.cald`, its floor sampled at the centre and its rim found over eight bearings at load — three today: the
giant's, the shield's, m154's), a lens on the floor `CFOG.pool.fill` 0.6 × the caldera's depth tall and `rim` 0.9 × its rim wide, (1 − r²) × `pool.k`
0.03 /m, integrated from the ray's closest approach (no cancellation however far the camera), on a calm (`windK` under 0.5) clear (cover under 0.45) night
from `pool.from` −6 h of the sun's altitude after midnight to `pool.to` 1.5 h after sunrise, the two nearest within `pool.far` 30 km (`uPool`). From far off
a cap is near the haze's colour by the time the haze has had the ray, so the summit lost in its cloud shows at a few kilometres, not across the channel.
The readout's cloud line says `in cloud` and `pool`. Valleys are not pooled: a valley has no centre or floor to put a lens on.

**Rain (`updateRain`, `RAIND`).** Line segments the vertex shader moves (v11.382; a loop and an upload a frame before): 8000 drops (2400 low), each with
its own 6.5–10 m/s down and 0.5 of the wind, hanging in the world and wrapped in two boxes round the eye, ±14 m and, fainter, ±48 m, the alpha fading
with distance and down the streak, lit by the sky; a light rain is fewer drops, not fainter ones. The shower they fall from is CLOUDS.md §25; on the sea the drops'
rings (`uRain`, v11.18: per 0.8 m cell a splash and a ring growing to 0.34 m over 1.1 s, within ~30 m; the surface matte, specular ×0.4).
The light under a shower: `shade = 1 − 0.30·cover − 0.20·rain` (v11.18; ~0.52 of noon at the worst — it was 0.24, under a moonlit
night) while the direct beam still goes. The ambience opens (the medium's lowpass to 16 kHz, v11.14); the rain in air is a patter over a
hush (`AU.rainAir`, `AU.rainHush`) and from under the water a broad rush at the surface point (`AU.rain`, pink through 900 Hz) — v11.18;
both were highpassed hisses that screeched through the water's lowpass. Under water the light dims a little, the sound changes.

**Cost.** The dome is one draw; the fragment cost is up to twelve 4-octave value noises per sky pixel on desktop (`Q.cloud` 5 slices
× two, the cirrus two; only above water, only above the horizon; slices under the threshold skip their second noise and the march
breaks when the deck is opaque), the moon, the planets and the bow a few pixels, the stars ~10 hashes per pixel at night. The mist
adds two exponentials to every fragment in air. Rain is 420 lines. Unmeasured — the readout's `render` ms surfaced at noon with the
deck overhead, then at sunset, is the number to ask for; `Q.cloud` is the knob (3 halves the march).

## The medium

There is no ceiling. `sub` = the fraction of a body under the local water level
(`clamp((wl−(y−R))/(2R),0,1)`, R = 0.9 for the player, `size*0.4` for creatures). Swim thrust and water drag scale with
`sub`; gravity `GRAV=14` scales with `1−sub`; the air adds almost no drag. So a fish is neutrally buoyant when submerged
(exactly as before there was a surface), pops out and falls back when it swims up through the surface (a sprinting
finback clears it by ~8.5 units; `GRAV` is 9.8 since the planet became 1 g, 14 before), and porpoises if you hold space at the surface. The speed cap applies to the whole
velocity in water but only to the horizontal part in the air (terminal fall 30). `grounded` is set by the floor clamp.

**Ashore.** Out of the water and grounded, a clade without `legs` lies still and **flops** when you push (impulse 4.2
along the input, 4.8 up, every 0.7 s; ~0.98 s in the air at 9.8, ~3 u/s on the flat — it was ~2 at `GRAV` 14). A clade with `legs:true` (none yet — the hook is in
`updatePlayer`) walks at `landSpeed` and jumps with space. Creatures use the same model in `updateCreatures`: their
steering is blended back toward last frame's velocity by `1−sub` (no flying), and a beached swimmer flops downhill
(against the ground gradient) every ~1 s until it is wet again. Predators drop a target that is `grounded && sub<0.5`
(`ashore` in `updateHunter`): **land is a refuge**. `setWander` for swimmers retries up to six times for a target whose
ground is under `−3−size*0.6`, so they don't steer for the beach (two minutes headless near the rim produced no
spontaneous strandings).

**Splashes** (`player.js` `splash`): crossing the surface faster than ~2.5 u/s throws a burst of white points; creatures
within 160 splash too.

## The sound

`AUDIO.md` is the design (9 Sep 2026, the person's defaults); audio.js is the whole of it (v11.14; v11.14.1 darkened every bed after the first listen: "very loud", "hissy and white-noise adjacent" — the sources are pink and brown now, the levels halved, the compressor transparent, and the readout tunes it live: `g-h` the master, `j-k` every bed, `v-b` the water's lowpass, backspace resets). Not music (the person's, later: the
`AU.music` bus joins after the medium filter, uncoloured), not animal voices (a hook: one voice from the same pool). Everything is
procedural — noise buffers (white, brown, Kellet's pink — water's own colour, what most beds run on — and two sparse crackles) and impulse responses made in `initAudio` (on the pick: a gesture is needed), no files. The DSP is the
browser's audio thread; the main thread pushes parameters every `AU_DT` 0.05 s with `setTargetAtTime` (the audio thread smooths them:
no zipper noise, no per-frame writes) and probes the space every `AU_PT` 0.25 s. Every parameter goes through `auP`, which drops a
non-finite value. `updateAudio(dt)` runs last in the frame (main.js), with the camera where it is. Nothing reads a label: place is the
condition fields at the listener, the geometry round it, the depth.

**The bench** (bench.js, v11.34; `#bench` in the URL, `b` in play or on the menu) is how a sound gets looked at from a machine
that cannot hear one. It renders each one-shot through the real `thump()` into an `OfflineAudioContext` (`actx`, `AU.dry`,
`AU.send` and `AU.whiteBuf` swapped and restored in a `finally`), records each of the twenty-one live chains off `master` with
everything else hushed (`bnHush`/`bnRestore`, six seconds each, real time), and can record the master bus in situ. `AU.bench`
stops `updateAudio` while it holds the graph. The wavs go by `POST /_bench/<name>` to serve.js, which writes `test/render/`;
`node test/spectro.js` draws the log-frequency spectrogram and prints peak, rms, crest, centroid, rolloff85, the five band shares,
attack, decay to −40 dB, steadiness, clipping and DC. **The bench never reimplements a sound** — it calls the game's own code, so
it cannot go stale; `BN_SHOTS` (the arguments each call site passes) is the single exception and each entry names its site.

**The graph.** Sources → `dry` → `med` (a lowpass: 2.4 kHz at the surface to 600 Hz at 260 m, × `AU_K.cut`, 16 kHz in air, dipped 55% while hurt) →
`shelf` (a low shelf at 180 Hz: +3 dB with the floor within a metre, +5 while hurt, +2 below the chemocline) → a compressor (−3 dB, 8:1: a guard on
peaks only — the browser's compressor adds makeup gain by its threshold, and −14 dB lifted the whole bed) → `master` (`AU_K.vol` 0.5 · `Q.vol`; `m` mutes). Also from `dry`: the three **early-reflection taps** (dulled at 2.5 kHz, a delay each, a stereo pan
each) and the **reverb send** into two convolvers — the cove (0.7 s, 3 kHz closing to 500) and the cavern (2.4 s, 1.2 kHz to 200, 12 ms
pre-delay), each a unit-energy exponentially decaying stereo noise (`auIR`) — mixed by the space's size. Placed sounds go through a pool
of `AU_VN` 8 **voices** (gain → lowpass → `PannerNode`, HRTF on high `Q.hrtf`, equal-power on low; the panner's own distance model is
off: the curve is ours). An emitter (`auChain`: a looping noise → its filter → an out gain) holds a voice while it is among the eight
loudest at the ear (`e.g` > 0.006) and gives it back when not; a self sound (at the ear, unpanned) is a chain straight into `dry`.

**The listener** is the player's body, oriented as the camera (at the camera, your own body would be seven metres in front of you); in the
menu, the bestiary and the lab it is the camera.

**Distance and absorption**, per voice: gain `a/(1+d/18)` (a `flat` emitter's `a` is already its strength at the ear: the slosh, the
forest), cutoff `c0/(1+(d/60)²)`, silent past `reach` where one is set (the vent, 320 m). **Occlusion** (`auOcc`, each held voice about five
times a second): the line source → listener marched in ≤40 steps; a step under the ground or inside a solid (`auSolid`: the collider
hash, pads excepted; not within 6 m of the source — the vent sits in its own chimney) counts, `occ = 1−0.85ⁿ`; the voice loses up to 80%
of its gain and 7× its cutoff and sends 50% more to the reverb. One-shots (`thump`) go the same way with their own short nodes: delayed by
`d/SND_C` (1480 m/s: a bite 150 m off is 0.1 s late), absorbed, panned (equal-power).

**The space** (`auProbe`, 4 Hz): twelve rays from the listener (`AU_DIRS`: up, down, four level, four level-up 45°, two level-down 30°)
marched `AU_STEP` 3 m to `AU_REACH` 45 m through `groundAt`, the surface (from below, analytic: a mirror) and `auSolid`. From them: `enc`,
the closed fraction (the surface at half weight) → the wet, `enc²` (0.35× in air), split cove/cavern by the mean hit distance (`smooth(6,25)`);
the **taps**: the three nearest walls (not the floor), delay `2d/1480` (3–190 ms), gain `0.55/(1+d/6)` (0.35 for the surface), panned to the
wall's side of the camera — a rock face whispers back from its side, a gully closes in from both; the **floor** (the down ray) → the shelf;
the **lid** (the up ray on the surface, or the canopy mats) → the slosh louder and brighter.

**The sources** (AUDIO.md's table, the numbers as built; every bed × `AU_K.bed`). Self: the *column* (pink through a bandpass at 550 Hz, 0.05 in the shallows, gone by 150 m, a
0.015 floor); the *deep* (brown, 0.06 rising to 0.17 by 220 m); the *pressure* (two sines at 32 and 34.3 Hz, 0.05, below 380 m); the
*current* (pink, `currentAt` at the listener, 0.14 at 1.3 m/s, its cutoff rising with it); the *crackle* (two sparse impulse loops, 3.6 kHz,
left and right, 0.025 · `nut`, shallow, nearly double at night — the one biological bed); the *heat* (a bubbling hiss, 0.05 · `heat`); in
air the *wind* (by `SKY.wind`) and the *rain*. The body: the *flow* past it (pink, 0.16 · s², s the speed over the clade's top speed plus the
yaw rate, cutoff 180 + 1100·s; the finback's beat as a 30% swell on a phase clock of its own, never `t·f`); the *jet* (a burst per squeeze,
`P.jetT` wrapping); the *landing* (`P.landV` from the floor clamp: a click on rock, a thud on sediment, by `FI.sub`); the *knock* and the
*scrape* on rock, the *brush* through weed (physics.js `contactK`: `solidPush` reports whether it pushed against a solid flagged `fl` —
a swaying plant's, from `addFloraSolids` — or a hard one; the player reads it into `hitFl`/`hitRk`). Placed: the *slosh* (the surface point
over the listener, pink at 650 Hz + brown under 160, 0.22 and 0.28 × the wave's rate — `waveH` at the listener differenced tick to tick, so the sound follows
the chop you see — × `1/(1+depth/6)`, ×2.2 under the lid, in air the same source as lapping; the rain's patter through it); the
*breakers* (22 m uphill of the listener at the surface, brown + pink, 0.32 · `expo` · the ground within 28 m of the surface, swelling on the first wave's
half period); the *vent* (at the chimney's mouth: a rumble at 90 Hz and a pink boil at 1.1 kHz wandering 0.4–1, reach 320 m, occluded like
anything); the *forest* (the swaying flora's height summed per cell in a 4×4 grid, `ch.ac`, from `placeFloraType`; within 120 m
weighted `1/(1+d/30)` in 3D; density `√(sum/6000)`; placed at the weighted centre 6 m up; pink at 1.3 kHz, 0.1 · density · (0.2 + 0.8·(current/0.6 +
wave·0.6)): loud in a stream, near silent in slack water); the *passing bodies* (the six nearest creatures from `updateDisturbers.N6`,
each keeping its emitter while it stays near: pink, 0.45 · (size/8)^1.5 · speed/5, cutoff 200 + 1200/(1+size/4)). The old `thump` calls
(bites, hits, flops, splashes) now carry a noise transient over the sine and go through the space; the hit is placed at what hit you.

**Cost.** Main thread: `updateAudio` measured 0.1 ms a frame headless against the stub (test/audio.js; the browser's params are cheaper
than the stub's): the tick's 20 Hz pushes, two occlusion marches a tick, the forest's 144 buckets, and the probe's 180 `groundAt` and hash
reads four times a second. The audio thread: eight HRTF panners and two short convolvers — a few percent of one core, on its own thread,
not measurable from the sandbox. The readout's third line: the three knobs, `voices` held, `enc`, `size`, `floor`, `lid`, `wet`, `occ` (the mean over
held voices), `wave` (the rate, m/s), `cur`, `forest`.

## Visibility

**The fog is not three's** (`scene.js`, the fog block). It replaces the four fog shader chunks for every material,
before anything compiles:

1. **Fog depth is radial distance**, not view-space z. Three's default made the same object 0.6% visible dead ahead and
   16% visible in the corner of the screen at 350 units — the "it vanishes when I look at it" bug. The radial fix alone
   makes the edges of the screen *foggier* than before.
2. **Transmittance is two populations**, `share·exp(−(dens·d)²) + (1−share)·exp(−far·d)` (`SEA_FOG`, `AIR` in
   world.js): the near haze as it always was (share 1 is the pre-v8 fog exactly) plus a slow extinction that leaves a
   ghost of things far off, so the far layer reads as hazy terrain instead of ending at 300 units. Sea (dens 0.0068,
   share 0.88, far 0.0015): 66% contrast at 100 units, 23% at 200, 9% at 300, 6.6% at 400, 4.9% at 600, 3.6% at 800,
   2.7% at 1000, 1.3% at 1500 — the near field is the old game's, the tail is a 12% ghost that is gone by ~1000. v8 was
   share 0.66 / far 0.0019: 70/34/20/16/11/7/5/2 — the 20–34% band from 200 to 400 units is where every pad and stalk
   hung as a black cut-out in the person's first screenshots. **There are two shares** — `share` for *big* things and
   `shareS` for *small* ones, chosen per material: `addTint(m, key, small)` gives a material `FOG_PS` instead of
   `FOG_P`. Big: `TERRAIN_MAT` (near and far terrain), `MATBIG` (structures, landmarks, the far LOD of creatures of size
   ≥ 6 — `spawn` swaps it in), `GLOW`, the surface, the dome. Small: `MAT` (creatures, small flora, boulders, bigrocks),
   the sway materials (kelp, grass, bladders, rafts) and `MATFAR` (impostors — small so the swap with the real kelp at
   the loaded boundary doesn't pop). **They are equal by default** (v8.3): v8.2 shipped 0.82/0.90 as a stand-in for
   angular contrast sensitivity (a huge thing is seen at 5% contrast, a stalk isn't) and the person could see the
   ground and the objects fogging differently; the knob stays for anyone who wants forests to dissolve sooner than the
   floor. **There is one density per medium** (to v11.166; since v11.167 the water's is scaled by its plankton — *Murk by place* below, the person's call of 17 Nov 2026); `WATER` is a colour that belongs to the place, not a veil you walk into.
3. **Under water the veil's colour comes from `waterMap`**, a 96×96 world-space RGBA map (`WATER` by floor biome, the
   dark for the void, canopy weight in alpha; ~36 units per texel, box-blurred so borders blend over ~70 units; filled by
   `far.js` `wmFill/wmBlur`, a coarse pass at boot and a refinement per region; 1440² over the world's square since v11.65; **since v11.104 a
   window**, GLOBE §10.1 — scene.js `WM_HALF` 120 cells either side, its centre `WM_O`/`uWmO`, every shader reading at `(p − uWmO)·WM_SCALE +
   0.5`; on the CPU a fixed grid of texels anchored at the v11.65 square's corner (far.js `WM_A`) with the window's corner on it (`WM_I0`,
   `WM_J0`); `wmRecentre` centres it on the player again, by whole regions (24 texels), once they are half a half-width from its centre —
   `wmShiftGen` rolls every map and fills the uncovered strips coarse a slice a frame — and only when the world is wider than the window,
   which it is not yet: the maps are v11.103's to the byte, test/maps.js), sampled at the camera and at a point
   **at most `reach` (260) units along the ray** (or at the fragment if it is nearer): `1−placeMix` (0.6) of the camera's
   sample, `placeMix` (0.4) of the bounded one (the bound a soft min with a knee of `VEIL_K.reach` 100 since v11.177). **The floor's say in it fades with height** (v11.27): the map's colour is the
   `WATER` table at the *floor's* depth, which painted the void and the pit near-black into every ray that reached them
   (a dark band on the horizon in the void's direction from 260 units off — "the edge of the world"). Each sample is the table
   at the sample point's own depth (`wopen()`, GLSL from `WOPEN` since v11.177 — the table eased between its entries; `wcol()` from `WCOL`, a line, to v11.176; never brighter than the table at `OPEN_D` 150 — the sand's bounce
   is the floor's) blended toward the map's colour by exp(−(height above the floor − `FLOOR_FREE` 30)/`FLOOR_H` 80); the
   floor's depth comes from `floorMap` (scene.js; far.js fills it beside the water map; `wmFloor` for the CPU, which
   `updateAtmosphere` uses for the ambient). Within 30 of the floor nothing changed; over deep water the colour is the water's
   at that depth, whatever lies below. The light scattered into the eye comes from the water within a few
   extinction lengths of it, so this is both the physics and the fix for the horizon: in v8 the fragment's own sample was
   used, and beyond the rim the map is the void's colour, so 30% of near-black was painted into every horizon — the
   "runs into black" the person saw. Then: the plankton's tint (v11.81, [The plankton](#world-shape): `bloomTint` of `bloomC` at each sample's own depth,
   from the floor map's blue and alpha and the water map's alpha; to v11.80 the canopy's colour `WATER[12]` mixed in by the alpha above −70 and
   shaded by `1−0.28·cw`); **daylight read at the bounded point** (`dlAt` 1: `0.3+0.7·dl`, `dl`
   linear to `DL_REF` 420 deep with a `DL_MIN` 0.28 floor — one definition since v11.32, `daylightAt(y)` in world.js for the JS
and `DL_GLSL(y)` in scene.js for the four shader sites, both measuring depth from the tide), so the veil is darker looking down
into the deep and lighter looking up;
   **brighter toward the sun**, `1 + sun·dl·max(dot(ray, sunDir), 0)⁶` (`uFogS`, sun 0.8: ×1.6 looking straight at the
   sun, nothing at the horizon); and `bright` (1.0) scales the whole veil. Above water `fogColor` (`AIR.fog`) is used.

`scene.fog.color` (background + hemisphere light) reads the same map on the CPU (`wmSample`) with a 1.5/s lag, so all
three agree; it lerps at 0.25/s, so the ambient light shifts slowly across a border — if that reads as a veil, decouple
hemi from it. **The hemisphere light is the water's:** sky = fog × 1.8, **ground = fog × `ground` (0.8)** — v8's ground
was a fixed near-black (0x101c1c), so everything seen from below (the canopy's pads above all) was black; upwelling light
in water is water-coloured. Pads straight overhead are still silhouettes against the bright surface, which is right.
A black **dome** at 0.95·FAR (`waterDome`, atmosphere.js; both media since v11.42.3, drawn only below the water level, while the sky sphere draws only above it — the two tile at the water plane; *v11.237:* in air only where a pixel's step above it lies `DOME_M` (0.2 m) under the *drawn* sea at its point — the faded far sea sits `WAVE_MEAN` under the tide, and cut at the tide the dome showed bare past the surface's end, which the far plane cuts only 5% further out in the middle of the view: the person's flickering black line on the horizon; see The far layer, the horizon tier; *v11.468:* and from an eye in air under the tide, in a trough, always, WATER.md Part 9) is the sky under water: fogged like everything else (2.5%
black at its distance), it is the veil in every direction — dark toward the deep, sunlit toward the surface — with no
visible edge against the surface (both are the same shader at the same distance). **The veil closes fully between 0.62·FAR and
0.9·FAR** (`FOG_CUT_GLSL`, v11.27, in the fog block, `fogExtinctOnly` and the shafts): the slow population alone left 1.1% at the far
plane, and a percent of a lit terrain colour against the black dome was the far mesh's outline on the horizon; past the cut every
fragment is the veil in that direction exactly. Draw distance **1600** (1000 on low),
camera near 0.2. Depth darkens colour/light with an ambient floor of `df=0.28`.

**The `WATER` table (world.js) is the colour of the lit water column, before depth.** The shelf entries (0–4) are the
approved v5–v7 look. In v8 the slope entries (5–7) and the arch (14 = the terraces') were half the shelf's brightness on
top of the depth darkening, so the massif's shallow water (crown at the surface, floor under it −115) wore the deep's
murk; in v8.2 they are a tint of near-shelf brightness (the arch is the sedge flats' fog at 90%, over grey rock) and depth
does the darkening. The canopy (12) is set so that at full canopy weight, after its 0.28 shade, it matches the v5 canopy
fog. The deep entries (8–11) were dark on purpose; **since v11.28 the table ends at 250 and holds the deep blue below it** — water is not black,
the deep is dark because little light reaches it, and that is the daylight term (`dl`, 0.3+0.7·dl), not the colour. The person: no deliberately
black fog.

**The deep by day (v11.170, world.js `DEEP` {d0 120, L 90}, scene.js `DK_GLSL`; BIOLUM §7.9; the person, 17 Nov 2026: "dark, eye adapts").** Below `d0` the daylight curve above is multiplied by exp(−(depth − d0)/L): 13% of it at 300 m, 3% at 400, 1% at −540 (to v11.169 a floor of 0.28 from −300 down: a navy murk at noon at any depth). The veil's own floor (`0.3+0.7·dl`) and the ambient's take the same fade, so nothing lights the deep's water; the eye reads the light at its depth (The eye, above) and opens to its cap, draining the colour toward a rod's blue-grey. Seen, frame means at noon over the pall ground: 150 m 21 (was 33), 300 m 12 (31), 450 m 8 (30); the forest the same (87). `dark deep` on the effects list (off: v11.169's floor); uniform `uDeep` (`DEEP_U`: d0, 1/L, on).

**The light by depth and by direction (v11.173, world.js `DLIGHT` {L 101, near 20, up 1.6, dn 0.5}, scene.js `DL_GLSL`, `DIR_GLSL`; WATER.md Part 5 C; the person, 17 Nov 2026: "go with half for now").** With `depth light` on (`uDeep.w`, `DEEP_U[3]`) the daylight is one exponential, exp(−depth/L), the curve above and the deep's fade both replaced (floored at `DL_MIN` only with `dark deep` off); with the eye (opening past ~0.5·L) the frame's level is 0.61 at 50 m, 0.45 at 100 (seen: the level water at 100 m a frame mean of 29 against ~53 at 4 m), 0.33 at 150, 0.25 at 200, 0.14 at 300. A ray's daylight is read `near` metres along it from the eye (`fogVeil`'s `yl`; the colour of the place keeps `reach`/`placeMix`): read at 0.4 of 260 m, a ray looking up from 250 m saw daylight 104 m higher, three times the eye's, and the view up was brighter there than from 80 m (frame means 116 and 74; now 39 and 99, falling all the way down). And the veil has a shape by direction with the camera in the water (`dirK`, the dn argument of `fogWater`): `up` straight up, `dn` straight down, 1 level, by the ray's slope (a parabola through the three since v11.177) — the sea's up-to-level-to-down of one to two orders each, compressed. The water's own glow (`glowK`: the veil's and the ambient's 0.3 floor) is the same curve. `depth light` on the effects list (off: v11.172's).

**Colour lost by channel (v11.164; v11.164.1, world.js `SPECTRAL`, WATER.md Part 4).** The veil's curve above is the *blue's*; red and green are lost faster, by `exp(−k·m)` on top of it, `k` = red 0.10, green 0.004 (the blue's 0: the veil's curve) × the strength, then × `down` 0.05 (× `slant` 1.15) on the sun's way down and × `view` 0.08 on the way to the eye — on the game's own depth scale (its daylight keeps 87% at 55 m; water's own rates, v11.164, turned the world blue). The sun's way down (scene.js `SPEC_DOWN`, in `SUNK_V`/`SUNK_F` and on the caustic and the shadows, which are the beam) is counted from **the eye's own depth** (`adapt` 1, `uSpec.z`, updateFogCamera): what is at your depth keeps its colour, what is below you loses it — the eye adapts to the light where it is, as the night eye does to the dark. The way to the eye is `fogWater`'s `Ls`: the ray's metres in water from inside it; from the air the refracted path through the point's own depth (depth / cos θt, ≤1.5× the depth). Point lights are filtered only on the way to the eye. `per-channel colour` on the effects list; `strength` (`specK`, 0–12: 1 the default, 12 about v11.164's; FX_V 90 resets a strength saved on the old scale); one uniform, `uSpec` (scene.js `FOG_SPEC`; effects.js `specApply`).

**Murk by place (v11.167, scene.js `MURK`; WATER.md Part 4 item 6).** The fog's two densities are scaled by what is in the water: the plankton's crop at the veil's two samples (`bloomC`, the same the colour's tint reads), as particle attenuation ~0.4·C^0.57 /m over the water's own 0.06, relative to its value at `ref` 2.0 mg/m³ — the forest at (330, 0), where the fog was tuned (measured from the maps: the forest 2.1, the start and the lagoon 0.29, the shelf 0.7, open water 0.6–0.85, the fed flank's break 6.2). The forest is as it was; the fed flank ×1.8; a bloom (10–20) up to ×3 (`max`); poorer water down to ×0.8 (`min`: the far cut and the world's edge were tuned at 1). From the air too (the water part of the ray takes the same veil). Not followed by the shafts' and the sparks' own fog (`uFogD`). `murk` on the effects list, `strength` (`murkK`, 0–1, a mix toward 1); uniform `uMurk`.

**The lights' halo (v11.166, scene.js `HALO`, `haloL` in the fog chunk; WATER.md Part 4 item 2).** A light in water lights the water round it. Along the camera's water segment, each of four lights — the own light (`plight`) and the three nearest of the pool (vents, lures, the pall's cloud, glowing carcasses; `assignLights`) — adds its colour × intensity × `k` 0.05 × (atan((L−t)/h) + atan(t/h)) / h (since v11.177 less the same at √(h² + R²): the range, The veil’s corners rounded below), the single-scattering integral of an isotropic point source along the ray (t the light's projection on the ray, h its distance from it, at least `hmin` 0.25 m), faded past the light's own `distance` and by exp(−`ext` 0.03 × the distance to the light). A surface in front cuts the integral, so a body between the eye and a lamp stands in front of its glow. Under water only. `halo` on the effects list, `strength` (`haloK`, 0–3); uniforms `uHaloP`/`uHaloC` (four vec4 each, `HALO_P`/`HALO_C`, written by `haloSet`; never NaN). By day in the shallows every light is off and the loop is four branches.

**The veil's corners rounded (v11.177, world.js `WOPEN`, `VEIL_K`; scene.js `SMX_GLSL`, `DIR_GLSL`, `HALO.reach`; the person, 18 Nov 2026: lines in the distance, a horizon line, rings round you looking down, and the world's border in the own light's glow).** The veil was continuous and dithered (v11.29) but built of clamps and lines, and the eye sees a corner in a gradient's slope as a line (a Mach band) however smooth the value. It reads the colour 260 m along each ray, so a corner in depth is a corner at a fixed angle below the eye — a cone round you: a line under the horizon when level, rings looking down, moving with your depth. The corners and what replaced them: the open water's colour (`wopen`: the table at max(depth, `OPEN_D`), a line, cornered at 150 and at 250 — at 139 m the first sat 2.4° under the horizon) eased by smoothstep between the entries, the slope zero at each; the floor's say (exp(−max(h − `FLOOR_FREE`, 0)/`FLOOR_H`)) and the sample's bound (min(L, `reach`)) and the daylight's read (min(L, `near`)) by util.js's smooth max (`smx`/`smn` in GLSL; knees `VEIL_K` floor 24, reach 100, near 8 m — exact past the knee); `dirK` the parabola through up, 1 and dn (two lines meeting at the level to v11.176). The CPU's ambient (atmosphere.js) takes the same curve and knee. The maps keep `wcolAt`'s line: a corner there is a contour of the floor's depth on the map, blurred over 70 m. **The halo's range:** the water a light lights is 1/r² − 1/(r² + R²), R = `HALO.reach` 0.5 × the light's distance — ~1/r² by the lamp, gone by a few R; closed form, the same atan pair at h and at √(h² + R²). To v11.176 1/r² to infinity: a ray to the dome gathered 11–40% more than one ending on the floor 60 m off (passing the lamp at 10–30 m), and in the dark, where the glow is most of the light, every far edge stood out against the dome. **The ray per fragment:** the fog chunk takes d and rd from the fragment's own position (`vFogPos − uFogC`, its length and direction); to v11.176 d was `vFogDepth`, the vertices' lengths interpolated, and on a big triangle the position runs along the chord while that length does not — on the dome (a 24×12 sphere at 1.5 km) rd was up to ~3% short, differently on every facet. It moved the halo by the lamp (its h from t), `dirK`, the sun's glow and the sample point by facet: the dome's latitude rings, the horizon among them, and its meridians as faint lines; in the dark the own light's glow a third weaker on the dome than on the floor before it, the floor's far edge a hard line (seen headless at 610 m: 16 → 25 across it). horizon.js the same. **The vignette** is in `dithering()` since v11.177 (scene.js `VIG`, `VIG_A` 0.5 × s², s from half-way to the corner; the colour clipped at 1 first): the CSS layer it was could take only whole levels off a dark picture, undithered — two or three hard rings round the middle of the screen in the dark (a 1.2-level step at its edge, seen), and its line from 58% an ellipse in every view. Our own shaders with no dithering (the shafts, the rain, the sparks, the pall's faces) are not vignetted. **Not done:** the water map's texels (36 m, linear) still kink the veil where the sample point crosses them — faint, fixed to the world, drifting as you swim; a smooth read is four fetches a map.

**Tuning without a build:** with the readout open (backquote), `1-2` share, `3-4` shareS, `5-6` dens, `7-8` far, `9-0`
bright, `- =` sun, `[ ]` ground, `, .` reach, `; /` placeMix, `o p` dlAt, `t y` the caustics' strength and `u i` the shadows' (v11.13); keys repeat when held; Backspace restores the built-in
numbers; the readout's second line is the current set, made to be pasted back (`FOG_TUNE`, main.js; `applyFog`,
atmosphere.js, writes the uniforms). Shares at 1, sun 0, ground 0.15 is close to the pre-v8 fog. `shareS` only matters when it differs from `share`.

The uniforms (`uFogP`: far, share, placeMix, under-water flag — per material, `FOG_P`/`FOG_PS`; `uFogW`: **the tide**,
bright, dlAt, reach (v11.32: `uFogW.x` held the water map's scale, which is `1/(2*HALF)` and so a constant — it is written into
the shader strings as `WM_SCALE` and the slot carries `TIDE`, which the daylight curve needs and no vector had room for; main.js
writes `FOG_W[0]` with the other clock uniforms, and `fog_pars_vertex` declares `uFogW` too because `SUNK_V` reads it); `uFogS`: sun direction, sun glow; `uFogC`/`uFogR`: the camera's world position and rotation,
written per frame by `updateFogCamera`; `uWaterMap`) reach every material through
`THREE.ShaderLib[*].uniforms` — typed arrays are shared by reference through `cloneUniforms`, and the map returns itself
from `clone()`; `addTint` then replaces `uFogP` on the small materials. **This is pinned to r128 behaviour**; if a
future three is ever dropped in, check `cloneUniforms` first. **Never read three's `cameraPosition` or `viewMatrix` in a
chunk that Lambert, Basic or Points materials include:** r128 uploads `cameraPosition` only for Phong, Standard and
Shader materials, so on the others it is (0,0,0). v8–v8.4 did exactly that, and the world-space veil was right on the
Phong terrain alone while everything else was fogged from the world origin (CHANGELOG, v8.5). `modelMatrix` and
`modelViewMatrix` are safe everywhere. Fallback if the GLSL ever breaks (every material magenta /
scene black): comment the four `C.xxx=` assignments out and the game is back to three's planar fog with the far layer
still working.

**The two-segment fog (v11.42, v11.42.1; `scene.js` fog block: `fogVeil`, `fogWater`, `fogAir`; `FOG_A`, `FOG_AC`, `FOG_TC`, `FOG_PSURF`, `UPWELL`, `SCAT`).** The medium is not the camera's: every ray is cut where it crosses the water (the wave at the camera, `uFogAC.w`; the wave sum per fragment within 3 m of the tide; the mean beyond) and each part takes its own medium's fog, the part nearer the fragment first — the water's veil (the old body, now a function of its origin) and the air's haze and mist. `uFogP.w` is now "may split"; 0 on the surface mesh, whose fragments are the boundary. From above a downward ray's water is darkened toward `UPWELL` (the old tint colour over `WCOL[0]`; since v11.82.1 × the plankton's tint at the crossing point, `bloomTint` of `bloomC` at the surface — a green column is green from above, a bloom olive, the basin the blue it was), the water part is fogged over the *whole* ray's length (v11.42.1: the true ray refracts and shows a compressed sliver this geometry cannot draw; by its own length the far forest came through crisp from 2 m up), and its transmittance goes to zero at grazing by the chop's scatter (`SCAT` on the ray's elevation × the chop). A shallow floor is let off both (`SCAT_D`); *v11.475:* but through the face of a wave nothing is, there the surface itself is the water's colour whole (atmosphere.js `WFACE`, WATER.md Part 9). The surface's topside body is `SURF_BODY` 0.22 of alpha at normal incidence (0.66 before), × the plankton's tint of the place since v11.461 (`cropT`, the one `UPWELL` takes; WATER.md Part 8); its underside is opaque (v11.42.1). The through-water tint below is **gone** (v11.42); the paragraph stays for the history.

**Through-water tint** (`scene.js` `addTint`, v5–v11.41): injects a `vWy` world-height varying and, before the fog, mixes the
fragment toward `TINT_COL` by `1−exp(−0.05·depth)` × `uTint.y`. `uTint.y` is 1 only when the camera is above water, so
from above the reef reads pale and the shelf reads deep blue through the transparent surface; under water the ordinary
fog does the job and the tint is off. Applied to `MAT`, `MATBIG`, `MATFAR`, `GLOW`, `TERRAIN_MAT` and all sway materials;
not to points, jellies or ink.

**Light by place** (`atmosphere.js` `updateAtmosphere`): after the medium, biome and depth set the hemisphere/sun and
the player glow (the canopy's 0.72 light factor went in v11.81). **The sun is lit by the fragment's own depth** (v8.4,
`scene.js`, the sun-by-depth patch next to the fog block): `sun.intensity` is the surface value (1.2 × flicker × canopy)
and three's directional-light call in `lights_lambert_vertex` (Lambert, per vertex, world height from `mvPosition`)
and `lights_fragment_begin` (Phong, per fragment, `vFogPos.y`) is patched to scale `directLight.color` by the same
0.28..1 daylight curve the fog and the ambient use. At the player's own depth nothing changed; a floor 150 under a
player at the surface now gets 64% sun instead of 100%, so its lit faces no longer stand out of the dim veil in front of
them. Point lights (vents, the player's glow) are local and untouched; the hemisphere is still set by the player's depth.
The patch is a regex on the chunk text (`getDirectional…( directionalLight[s][ i ], geometry, directLight );`); if it
doesn't match it warns in the console and the sun is as it was. Hemisphere: sky = veil × 1.8, ground = veil × `ground`
(1.2, the tuner's `[ ]`) — top:side:bottom 1.8:1.5:1.2, a diffuse underwater field with the sun as a 2–3:1 key on top.
At 0.8 the down-tilted faces of the big rocks (the old heap's dodecahedra, r 11–36, faces 20–40 units) came out near black,
and at 23% residual contrast a black polygon 200 units off is still a black polygon: the person read them as ground the
fog didn't touch. Fog does not soften edges; only light can.

**Additive things and fog** (`scene.js` `fogExtinctOnly`): the glow clouds (`placeGlowClouds`, additive points) take
extinction only — mixing an additive colour toward the veil and then adding it leaves a bright smudge at any range (the
cyan speckles on the floor in the v8.3 screenshots). Same transmittance curve, no veil term. Anything else drawn additive
should get the same.

**The goal, in the person's words (Subnautica 2 as the reference):** a huge structure is not seen from very far, but it
is seen from a large distance because it is huge and the daylight carries it — a low-contrast mass in a luminous veil,
clearly occluded, not clearly drawn; probably not at night. Lighting that fits the fidelity of the low-poly world, with
distance and fog working together. What is built toward it: the split shares (big things carry, small things dissolve),
the bounded veil (no foreign colour on the horizon), daylight and sun in the veil. Built v11: day and night (The sky). Not built: a veil that
is a real integral of daylight along the ray (the bounded sample is a one-point stand-in); the `WATER` table for the
deep biomes still mixes tint with darkness.

**The air since v11.185** (world.js `HAZE`, `AIR`; analysis_fog.md): the boundary layer's slab and the clear air's Rayleigh (The mist above the water,
above) — from the water ~82% of the contrast at 2 km, ~60% at 5, ~16–20% at 18 (the giant), ~5% at 30; from a hillside inside the layer the same; from
above the inversion a summit 50 km off keeps ~48%. So the giant and the near neighbours show every day, the shield and the far ones on clear days (GLOBE §7).
The far cut (`FOG_CUT`) applies under water only; in air a fragment keeps its contrast to the far plane and the horizon tier continues past it. v11.64–184:
`AIR` dens 0.0009, share 0.35, far 0.00003 over the 70 m layer — 35% of the contrast gone by 2 km at any height, then clear air (from a hillside a flank
50 km off kept 14%). To v11.63: 0.0024 / 0.6 / 0.0018, "a hazy coast" of ~1 km, 47% at 300 m — the person's approved look of the day (WATER.md P6); the
numbers to go back to are in world.js's comment at `AIR`.

## The light

Built v11.13 from `POLISH.md` (pass A; the person's answers are recorded there). The rule that shaped it: fill is nearly free here and
vertices are the frame (AUDIT: four times the pixels cost 0.4 ms; hiding the flora took 4 of a 6 ms frame), so the light is done per
fragment in the shaders that already exist, from what every fragment already carries under `USE_FOG` — `vFogPos`, `uFogC`, `uFogS`,
`uFogT`, `uWaterMap`, `vWy`, `uTint.x` — and the flat face normal from screen derivatives. No new pass, no render target, no shadow
map. Everything below is unseen. Knobs live where the numbers are; the two strengths are on the readout's tuner (`t-y` caustics,
`u-i` shadows, `SEA_FOG.cau/shd`, world.js).

**Caustics (`scene.js` `CAU_GLSL` in `LIGHT_GLSL`, in `addTint` for every tinted material but `GLOW`; v11.35, redone from the 13 Sep
effects audit).** Derived, not painted. The web on a floor is the sun focused by the surface's curvature: for the surface point the
fragment's beam came through (up the refracted sun `uSunW` by the depth `d`, `uTint.x − vFogPos.y`, so the tide is in it), the map
from surface to floor has Jacobian `J = I − d·c·H` (`c` = 1 − 1/1.33, the paraxial refraction factor; `H` the height's Hessian) and the
irradiance is `1/|det J|` — mean 1 over the floor by construction, so light is redistributed and never added (v11.13's was a gain,
`1 + 1.3·k`, and blew the sand to white: that was the "looks ridiculously good" of the audit). The swell can't do it — `WAVES`' shortest
(L 6, A 0.06) focuses at ~60 m, never in the top 30 — the web is the wind's ripples, 1–3 m, which the surface mesh can't hold anyway;
so `CAU_RINGS` is that ripple layer, living only in the light — and baked (v11.36): five rings of eight trains (8, 4, 2, 1, 0.5 m at constant steepness ak 0.06 — v11.39, PLANET decided 14 Sep: a wind sea, no film,
no stated stylisation; "prioritise believability, even if it means smaller caustics" — each ring folds at its own depth and the disc
blur and the diffusion take the short ones first, so the net grows with depth on its own: a fine web at 2–4 m, metre cells at 5–10,
soft patches by 20; `Q.cau` 5 high, 3 low) on the `CAU_TILE` 40 m lattice, spread ±`CAU_SPREAD`
1.2 rad round the wind, random phases (`mulberry(1717)`), (v11.37–v11.38 had amplitudes ∝ L², equal curvature a ring — a slick's sea, in effect, for bigger cells; struck by the person's
decision); per ring two 384² byte tiles hold the sin and cos parts of (Hxx, Hxy, Hzz), and the fragment
recovers the exact broadband field at any time from two taps and one sincos a ring, since sin(k·x − ωt + φ) = sin(k·x+φ)cos ωt −
cos(k·x+φ)sin ωt (v11.35–v11.35.3: three then six per-fragment sines were a lattice, a stripe band, a print, then dots — a net
needs a random field), each ring at its deep-water speed √(gk) on `uTime`, the whole modulated by the gusts (v11.37: `CAU_GTEX`, a
64² tile of the world's value noise at `CAU_GUST` [110 m, 0.75] — patches of net and patches of calm, one tap; v11.39: sampled at
`ps − uWindOff`, the wind's integral, so the patches cross the floor at the wind's speed),
amplitude × `uChop` (a calm goes glassy and the web dies). The ripples ride the swell: the surface point is carried by the horizontal
orbital displacement (`A sin`, along the wave) of the `CAU_SWELL` 4 longest `WAVES` — ~2 rad of ripple phase from the 46 m swell alone —
which is what keeps three fixed trains from interfering into a lattice (seen: without it, a grid of ovals). The Hessian is the
tiles' (`−A k² sin · dir⊗dir` per train, summed at the bake), each ring blurred by the sun's disc and the beam's scatter (v11.35.2: `exp(−2(π·d·CAU_SUN/L)²)`,
`CAU_SUN` 0.02 rad (v11.36.2's 0.03 left every floor past ~18 m dark — the person's "nothing in the kelp forest"; the only intentional
cut is the floating colonies' canopy mask, 85% under a raft mat) — the short rings go first, so the cells grow with depth; and the contrast fades by
`exp(−d/CAU_D)`, 30 m (v11.38.1: the beam's diffusion by scatter — the person had a clear net at 73 m; real caustics are gone by 25–30 m
in clear water); the mean stays 1 at every depth; at
the surface `d·c·H → 0` gives 1 on its own), then a line where the focus `1/|det J|` reaches `CAU_T` 3 × `CAU_HI` 1.5 — in one of two versions, one switch (v11.38, `pixel light` on the effects list, `uPix`; the de-res — "The de-res", below — is its own row, `texels`, since v11.41.1): **pixel** — a hard `step`, the surface point snapped to a `CAU_PX` 0.3 m world grid after the swell carry
(v11.36.2, the person: the shader was too clean for the world), the pattern moving through the blocks like a display, and the shadows
read at the same grid (the receiver point snapped and moved along its face's plane, one hard tap; [The shadows](#the-light)) — one grain
for both; **smooth** — no snap, a `smoothstep` `CAU_SOFT` 0.5 either side of `CAU_T` (v11.38.1: 1.2 painted weak focus as broad faint smears
beside crisp lines — softness belongs to depth, not to the local strength), the four-tap shadows: the OG's broad sweeping
patches over the baked structure. `CAU_STEP` frames a second would step the clock too (0, continuous). and the cells darkened by `CAU_DARK` 0.35 × (1 − I) where the surface
defocuses (v11.39: light moved, not made — `test/caustic.js` prints the drawn factor's mean, 1.00 at every depth). Lines over 6–10%
of the floor from 3 to 16 m, nothing by 24 (v11.35.1: a clamp of 2 was a clip; v11.35.2: quarter steps were a halftone; v11.35.3: a hard two-tone was a print;
v11.36: a threshold of 1.5 was fat worms over a third of the floor — a fold line is thin only where |det| is small; v11.36.2: the
blocks; v11.38: both versions kept, to compare). Applied as `× (1 + cau·(I − 1))` (`cau` = `SEA_FOG.cau` 0.8 × `FX.cauK`, the effects list's `brightness` slider, v11.38.1; 1 is
physical; the readout's `t-y`), by the beam's share `uSunW.w`, `1 − 0.85·canopy`, and whether the beam reaches the face
(`clamp(dot(fn, sun)·2.5)`, the shadows' `nl` rule). Each ring fades from the eye by its own wavelength (`CAU_FAR` [30, 70]
wavelengths: the 0.65 m ring is gone by 45 m, the 3 m one by 210). `wd` gates the block to under water. Cost: 4 sines a fragment (the
carry), 2 taps and a sincos a ring, 1 tap for the gust; ~12 M sines once at boot (725 ms for the whole load on the dev PC); skipped whole at night
and under a shower (`uSunW.w` < 0.002). Seen (13 Sep, v11.36) in `test/caustic.js`'s pictures: a fine web with darker cells at 3 m, a net of 1–2 m cells at 10 m, nothing at 24 (v11.39); dense zones and calm
zones over 120 m, no tile grid (v11.37); on the menu's sand thin pale lines — white sand gives it little to show against. Tune in `test/caustic.js` first.

**The sun under water (`atmosphere.js` `updateSky` → `SUN_W`).** The luminary refracted at the surface, `sin θw = sin θa / 1.33`, so a
setting sun's beam under water is never flatter than 48° from the vertical; `w` = the beam's share of the light,
`clamp(lumL / skyL) · smooth(0.03, 0.3, alt) · clamp(3·lumL)` — nothing under cloud or rain, little from a grazing sun (most of it
reflects), a full moon's share under a clear sky (moonlight caustics are real and the nights are bright), a crescent's not. *v11.176 (world.js `GOLD`, `fresnelT`; `golden water`): the `smooth(0.03, 0.3, alt)` is Fresnel's transmission for unpolarised light into water, relative to the sun overhead's — 20% at 2°, 43% at 5°, 67% at 10° (the smoothstep's 0%, 12%, 55%): the golden hour's shafts and caustics were cut at the angles they are warmest; the veil's own tint (`tintV`, v11.172) keeps the old gate (`SKY.beamV`). And the veil's glow toward the luminary (`fogVeil`'s `uFogS` term) is added in its own colour, `gc`: the water's at noon, moving toward the sun's colour at the water's luminance by `k` 2.5 × exp(−depth/`d` 8 m), at most all of it, × how far the sun's colour is from noon's (1 − its blue relative to noon's) — a gold-green haze toward a low sun just under the surface (the sun's colour less the red the water takes), nothing below ~20 m (to v11.175 the glow multiplied the water's colour: teal toward any sun). `uMurk.y` carries the switch.*

**The shadows (v11.23; `scene.js` "Shadows", `updateShadow`, `castOn`, `ghostBody`; `Q.casters` 16 / 6).** One shadow map along the light,
rendered by three's own depth pass (`sun.castShadow`; `renderer.shadowMap.type` Basic — a plain depth, the filtering is ours) and read by hand
in every tinted fragment from the world position (`uShMap`, `uShMat` = `sun.shadow.matrix`, `uShP`, `uShL`); never through three's
`receiveShadow`, which in r128 keys a material's program per object while one material serves the whole scene. The map: 2048² on high,
1024² on low, ×2 with the effects list's "sharp shadows" (`shadowSize`; the map is disposed and remade on a change); an orthographic box
`SHM_R` 64 (40 low) either side of a point 0.45·R ahead of the camera, `SHM_D` 120 deep both ways along the light, its centre snapped to the
map's texels in the box's frame so the shadows don't crawl as the camera moves, its up vector north (the sun's and the moon's tracks lie
east–west over the zenith with declination 0, so three's `lookAt` never degenerates and the box never spins). The light: under water the
refracted sun `uSunW` (sin θw = sin θa / 1.33), in air the true one, blended by the crossing (`medK`), raised toward the zenith under cloud by
`1 − lumL/lumLw` — and this is the Lambert key's direction too, since the light and its shadow are one `DirectionalLight` (`sun.position`
and `sun.target` are set here; `FOG_S`, the veil's glow, keeps the true luminary). Per fragment: the receiver stepped two texels off its
face along the light's side of it (a normal offset; the face normal is the caustics' `fn`, from the screen derivatives of `vFogRel`, the point
from the camera — since v11.308; of `vFogPos`, the world point, to v11.307, which 32-bit floats hold to 4 mm at 46 km: the normal was noise near the eye
far from the origin, the offset flipped into the surface and the ground shadowed itself in a speckle that changed every frame), the map coordinate, the edge faded over the
outer 7% of the box, one centre tap for the metres between the caster and the fragment (`dm`, from the depth difference × the box's depth
range), four taps on a rotated square whose radius is 1.5 texels + 5%·dm (the penumbra widening with distance), each a shadow if the
caster is nearer the light, faded by `exp(−dm/35)` under water (scattering) and `/300` in air; a 0.3 m bias (`SHM_BIAS`). Strength
`shd` 0.55 × the beam's share × the sun patch's 0.28..1 depth curve × `nl` (v11.34.1: `clamp(dot(fn,uShL.xyz)·2.5,0,1)` — the shadow
takes the beam away, so a face the beam never reached has nothing to lose; without it a body's own map printed its dorsal silhouette,
chevrons and all, on its belly, which the flat-shaded Lambert had already left unlit), on the whole lit colour. Casters: every creature's meshes
(`c.shM`, gathered at spawn) when the creature is among the nearest `Q.casters` bodies by `distance − 8·size` within the box's reach
(`updateShadow` flips `castShadow` per creature so the depth pass is a few dozen draws); the player always; the menu's, the bestiary's and
the lab's creature (`castOn`). Nothing else casts into this map (the world has its own, below). In first person the body wears `MATGHOST` (no colour, no depth written) instead of
being hidden — three's depth pass skips a hidden object — so your own shadow is under you. Off: the effects list (`FX.shadows` →
`renderer.shadowMap.enabled` false and `LIGHT_K[1]` 0; no recompiles either way, since `castShadow` never changes).

**The world's shadows (v11.30; `scene.js` "the world's shadows", `updateShadowS`, `depthFor`, `shadowCaster`, `cellInBox`; the effects list's
"world shadows" and "ground shadows", both off by default).** The person asked for shadows from everything else — vines, rocks, coral, the
structures — built for performance first. What does not move should not be redrawn every frame, so it has a second map: `sunS`, a
`DirectionalLight` never added to the scene (it lights nothing; only its `.shadow` is used), the same box geometry as the creatures' map but
`SHS_R` 80 (50 low) either side of the camera itself — not ahead of it, so turning round moves nothing — and the same `SHM_D`. It is rendered
through three's own depth pass, which only runs inside `renderer.render` (r128's `setProgram` reads the render state that `render` sets up;
v11.30 called `shadowMap.render` bare and threw, leaving the map bound as the target — a black screen): a render of the scene through `camS`,
an orthographic camera on layer 1 looking at an empty 2 m box 500 km up, into a 4×4 target, with `shadowMap.enabled` forced on for the call
and put back. That render draws nothing — every static caster carries `shBounds`, its cell's sphere, and `frustumCulled` true, and r128's
`Frustum.intersectsObject` is patched to read `shBounds` (its own test uses the geometry's sphere by `matrixWorld`, meaningless for an
instanced mesh) so camS's empty box culls them all, while the depth pass tests the same sphere against the light's box, a better cull than
a cell's overlap test — and casts everything on layer 1 into the map of `sunS`, which sits in the scene on layer 1 with intensity 0: the
main camera never projects it, so it is neither a light nor a shadow to anything the person looks at, and the pass's render projects the
hemisphere, the player's light and the pool (all on layer 1 too) so three's light-state hash — and every material's program binding — is
the same in both renders. It runs only when: the light has turned `SHS_ANG` 0.005 rad (~0.3°: the sun does that in ~2 s by day, and the tip of a 30 m shadow moves 15 cm,
two texels), the camera has drifted `SHS_MOVE` 20 m from the last centre, a cell inside the box (`cellInBox`, a separating-axis test of the
cell's box on the shadow box's own three axes) has loaded or unloaded (`shadowDirty(ch)`), a switch flipped, or the map is missing; never more
often than `SHS_GAP` 0.25 s. Between refreshes the cost is the fragment's second set of taps and nothing else. A refresh is a spike: an instanced
mesh cannot be drawn by halves, so every cell the box overlaps submits all of its flora into the depth pass — ~4 cells at noon, ~8 at a low sun
when the box is long on the ground; the readout shows the pass's submit time and the count (`wshadow`). Casters: the cells' instanced flora and
rock (`ch.flora`), the structures (`ch.shBig`: the cell's own structures as instanced meshes on layer 1 only, chunks.js `placeBigSolids` — the far
layer's region mesh holds a whole region's structures and is never drawn into the map), the landmarks (`LMK.meshes`), and with "ground shadows"
the cell's terrain mesh (`ch.terrain`: a cliff's shadow on the sand; the terrain's cavity term stays, so a gully in shadow is darker than either
alone). Everything static sits on layer 1 as well as 0; the pass flips `castShadow` on for the casters inside the box, makes their cells
visible for the call (cullChunks hides what is behind the camera, and a kelp behind you casts ahead of you), renders through `camS` (a camera
used for its layer test only, layer 1, so the creatures on layer 0 stay out), and flips everything off again before three's own per-frame pass
runs inside `renderer.render` — which therefore still sees only the creatures. Each caster has a `customDepthMaterial` from `depthFor`: a
`MeshDepthMaterial` (RGBA packing, what `shDepth` unpacks) carrying the species material's own `onBeforeCompile` under a `DEPTH_PASS` define,
so the flora is drawn *at rest*: the variant collapse and the lean to the current kept (the shadow of the plant that is there), the sway, the
bodies' pushes, the wave under a raft and the sessile animals' breathing dropped — a shadow that swayed only at each refresh would jump, and
still is better than jumping. `thinLight` leaves a depth material alone. Front faces are culled as three does for every non-VSM map (the
material's `side` → `shadowSide`): for the terrain that means only the leeward facets steeper than the sun are written, which is exactly the
set that shadows a heightfield, and the lit facets can't acne. The fragment reads both maps (`uShMapS`, `uShMatS`, `uShPS`, `uShLS`; `SH_GLSL`
generates the same block for each) and keeps the darker; the shared `LIGHT_K[1]` is the strength of both. The depth programs (one per species
material, instanced) are compiled at boot behind the fade: `warmShaders` gives its warm-up meshes the depth materials and runs one forced
pass, so the switch does not stall the first time. Off: the map is disposed (16 MB at 2048², 67 MB sharp) and the fragment's branch is skipped
on a uniform. Not casting: the glow clouds, the far cards, the creatures' shadows of the world (the creatures' map has no world in
it — a fish under a ledge is still lit by the sun; that would want the world drawn into the per-frame map, the cost this design avoids).

**Light shafts (`atmosphere.js` `shafts`, `updateShafts`, `Q.shafts` 4 / 2).** The person: "as long as it's not forced and is believably
based on appropriate water physics". `SH_K²` tall additive quads (2–4 × up to 30 m) hanging from `SH_TOP` 3 under the surface along the
refracted sun, on a fixed world grid of `SH_S` 7 m cells round a centre 12 m ahead of the camera toward the sun's azimuth: a shaft is a
function of its cell (position, width, phase hashed from the cell), so the set shifts as the camera moves and no shaft ever jumps; the
edge of the patch is faded by distance from the centre. Vertices are written on the CPU each frame (the snow's way, 64 vertices), each
quad turned to face the camera about the vertical. Alpha per shaft: none over water shallower than 4 m under its top, full at 16 (the
bottom stops 1.5 m over `groundAt`, so a shaft never cuts a rock); × `1 − 0.85·canopy`; × a fade within 5 m of the camera (the near
plane never slices one); in the shader a soft width, a profile rising over the top 14% and decaying down the length, since v11.39 the surface's own focusing
over its head in place of the two-sine flicker it had (× (0.25 + 0.5·I), I from scene.js `cauFocus` at `SH_FOC` 8 m, the same tiles the
floor's net is drawn from — a shaft is a beam the surface focused), and the fog's extinction only (an additive thing takes no veil). **Blended as screen, not additive** (v11.50.2: `dst + src·(1 − dst)`, `CustomBlending` with `OneMinusDstColorFactor`/`OneFactor`): what a shaft adds is scaled by the pixel's distance from white, so it can never clip. **Drawn after the surface** (v11.50.3: `renderOrder` 0; the surface is −1 under water and writes depth): drawn before it, a shaft was erased wherever the surface was drawn over it — the whole far water above the horizon line — and survived only on what sits in front of the surface, the floor and the far kelp crowns at the water line: the person's white patch the shape of a shaft, made of crowns (15 Sep; v11.50.2's blend alone did not touch it). Strength `SH_A` 0.16 × the beam's
share × the sky's light × `wk` (hidden the frame the camera is in air, faded in under it, like the shimmer) × gone for a camera below
~50 m. Colour: the lamp's, `(0.55, 0.72, 0.8) × K.lumC` — white-warm under the sun, amber at dusk, silver-blue under the moon
(v11.31.4; the line that does it had been glued to the end of a comment since the pass, so until then they were the cold literal at
every hour). One draw, `renderOrder` −3. The one cinematic thing in the pass; `SH_A` 0 is off.

**Translucency (`thinLight`).** r128's Lambert lights both faces of a double-sided material in the vertex shader (`vLightFront`,
`vLightBack`) and the fragment picks one by `gl_FrontFacing`; `thinLight(sh, k)` replaces the pick with a `mix` so a share `k` of the
far face's light comes through: the weed, whips, the tussock and the far cards 0.35, bladders 0.3, rafts 0.2, colonies 0.15; the stipe,
the trunks, the sessile animals and rock none. The canopy from below, lit through at a sunset. A regex on the chunk; if it doesn't match
it warns once and the blades stay opaque.

**Occlusion at build.** Terrain (`chunks.js` `buildTerrain`): a vertex lower than the mean of its four neighbours at one grid step
(4.5 m; `sample()` beyond the cell's edge so both sides of a boundary agree, 196 samples a cell inside the yields) and two (clamped to
the grid) is in a gully or at the foot of a wall and darkens by up to 30% (`cav·0.14`); higher — a crest — lightens by up to 12%. The
far terrain has no cavity term (4% contrast at the boundary). The shade under the canopy (`terrainColor`, so the far terrain matches):
the floor darker by `0.22·canopyW` above −70. The foot of a boulder (`MATROCK`, `ROCK_FOOT`): the cell's rock sinks 0.35–0.45 of its
scale (`settleOn`); from that line up over 0.8 of the scale the rock darkens by 35% in the vertex shader — instanced only, the
structures keep their light.

**Small motions.** The sessile animals breathe (`MATV`, `PULSE_GLSL`): a 2.5% radial pulse of everything above 0.25 m local at 0.4–0.6 Hz,
phase from the instance's x,z — tubes, cups, lilies, tulips, chains, burrs, loops; crusts don't reach 0.25 m. The far cards sway
(`MATFAR`, `farMaterial`): 1.2 m at 25 m up on the sway materials' phase, so the hand-off at `FLORA_FAR` is not a forest going still;
the raft discs (y 0) don't move.

**The chemocline (the fog chunk, PLANET's ask). Struck from the fog v11.96 (DEEP.md §2):** no chemocline round ours; the plate and the brown come back as a basin's, by uniforms, when one is in the world (DEEP §9). What it was: a thin milky plate at −450: the ray's length inside [−452, −448] in closed form from
the camera's and the fragment's heights, an extinction of 0.25 a metre toward a pale grey (`0.62·skyL·0.5`, mixed 60% over the veil);
below it the veil's colour is warmed and darkened (×(1.12, 0.92, 0.72) by the bounded point's depth): browner, as PLANET says. Seen from
inside the plate the whole horizon is milk. The drain itself is not built.

**Fallbacks.** `LIGHT_FX` false (scene.js) strips caustics and shadows from every material; `SH_A` 0 kills the shafts; `SEA_FOG.cau/shd`
0 at the tuner; the effects list (`effects.js`) switches each system off at run time; `thinLight` and the sun patch warn rather than fail. If every tinted material comes up black or magenta at boot, the
GLSL is the first suspect: `warmShaders` compiles all of it in the first frame.
**The de-res (v11.40, PIXEL.md pass A; scene.js "The de-res", `PIX_T`).** The rule: in pixel mode a tinted surface's colour is constant over
a cell of a texel grid fixed to the thing it is on — the world for the ground and the landmarks (`grid 'world'` on `TERRAIN_MAT` and `MATLM`), the
body for an animal (object space × the object's scale, `PIX_TB` 0.15 m), the instance for a plant, a boulder, a structure, a far card (instance
space × its scale, read before the sway so the texels ride the blade, `PIX_T` 0.3 m = `CAU_PX`, one knob). `addTint` adds the varying `vGrid`
and, at the head of the tint chunk before the light block, `PIX_GLSL`: the fragment cannot re-run the vertex stage, but within a facet every
interpolated quantity is linear, so it extrapolates its own colour to the cell's centre with screen-space derivatives — the tangent basis
`dFdx/dFdy(vGrid)`, the centre's offset put on the face's plane along its dominant axis (a column: the xz grid on a floor, yz or xy on a wall,
the three-way pick a Minecraft block makes; the light's own snap is xz where |n.y| > 0.3), a 2×2 solve for the screen offset (a, b), then
`col + a·dFdx(col) + b·dFdy(col)`, posterised to `PIX_TONES` 16 levels a channel so a gradient reads as bands of tone. A face seen edge-on
(det of the basis ~0) is left alone. The fog, the veil, the sky, the points are untouched (decided: water is not a surface); the shimmer is
hidden. The tide band on the rocks (`BAND_GLSL`) runs after the snap and is still smooth across the texels (pass C). Cost: ~40 ops a fragment
behind a uniform branch, one varying; nothing allocated. Seen (14 Sep, the app's browser): floors in world blocks, bodies and boulders in two or
three bands with stepped edges — posterised more than texelised until pass B's grain; a flat-coloured blade shows nothing. Next: B (the grain
hash, the coats' patterns, `test/preview.js PIX=1`), C (the sea surface, the pixel font, the `pixel screen` row), D (the painter).

**The pattern in the texel (v11.41, PIXEL.md pass B; scene.js `PIX_CLS_GLSL`, creatures_spec.js "the texel pattern").** After the posterise,
one multiplier per cell: a hash of the cell's index gives {−1, 0, +1} × `PIX_GRAIN` 0.06, weighted by the material's class (`PIX_CLASS` — `cls`,
`addTint`'s sixth argument: terr [rock 0.6, sand 1.0] by the vertex colour's luminance, rock 0.6, plant/blade/card 0.4, body 0.5), plus the
class's mark: rock its grain on clumps of `PIX_ROCK_CLUMP` 3 cells (v11.41.1; the strata by world height were rings round every boulder, binned); a blade or card a vein every `PIX_VEIN` 3 cells across
the growth axis by 0.08; a body its coat's pattern in body space — `spec.pattern {kind, scale, tone}` from `PATTERNS` (none, stripes: bands
along z; spots: hashed clusters of scale² cells at 30%; plates: a grid of scale cells with a darker seam; scales: the same with every other row
offset), by clade unless the spec says (`PATTERN_BY_CLADE`: ringmouths spots, slowbloods stripes, hingeshells plates, drifters none; `PATTERN_DEF`
scale 3, tone 0.12). It rides the body as a per-vertex attribute `aPat` (`patternOn`, every mesh at the end of `compile` and the far LOD in
spawn) — a shared material cannot carry a per-mesh uniform in r128 — and a geometry without it draws no pattern. The lab's coat tab has the
three controls; `test/preview.js PIX=1` draws the same rules in JS. Seen 14 Sep: the sand as texture, strata on the boulders, stripes, spots,
plates and scales on the bodies. Left: C and D.

**The light out of the texel (v11.41.2).** The posterise banded the light too — the player's point light and the sun's falloff are smooth
per-vertex ramps, and sixteen tones made them level rings that travel with the player (the person: Morrowind). By default the fragment now
splits albedo (`diffuseColor.rgb`) from light (the rest), texelises and posterises the albedo alone and multiplies the smooth light back;
`banded light` on the effects list (`uTexL`) is the old look. v11.41.3: the smooth light froze the ground's colour patches (the person: "rainbow
sherbet"), so the posterise is dithered instead — a 2×2 Bayer offset per cell in place of the half-step rounding, in both modes — and a tone
boundary is a checkered band of cells, not a contour; banded light is the default again.

## Local origins (v11.110, GLOBE §10.1)

`chunks.js` `ORIGIN`, `poolSnap`, `originOf`, `instLocal`; far.js `genRegion`, `apronGen`; horizon.js `hzGen`; creatures_ai.js `fallShow`. The GPU's
float32 holds a world coordinate of 70 km to 8 mm and of 300 km to 3 cm, and a vertex shader that multiplies a large vertex by a model-view
matrix with the camera's large translation in it cancels the two there, so the ground swims by that much as the camera moves. three composes
the model-view matrix in doubles, so an object placed far off with small vertices loses nothing. So: a cell's group is placed at the cell's
corner and everything in it is local to that (`ch.ox`, `ch.oz`: the terrain's vertices, its own instanced flora's and its structures' shadow
proxies' translations, its falls' bones and patch); a far region's group at the region's corner (terrain and apron, structures,
cards — `imp.mats` local too); each horizon member's mesh at a lattice point by it (its vertices whole `Q.hz` steps from it, the curvature's
drop from `modelMatrix`). The flora pools span the loaded cells, so they hold translations relative to a render origin (`ORIGIN.x`, `ORIGIN.z`,
the pools' group placed there) that re-snaps to the player's `grid` (1 km) square once it is `snap` (4 km) off — every pooled instance's
translation shifted once, one ranged upload a pool. Each local number is taken from the double the world one was. The shaders needed nothing:
the fog's world position is the camera's plus the view-space offset (`fog_vertex`), the texels' and the sway's go through `modelMatrix`.
`ORIGIN.on` false writes world coordinates as before; test/origins.js boots both and compares every vertex and instance (0.12 mm apart at
ours, 0.98 at 36 km, the old floats' rounding). *v11.113:* the render origin follows the camera, not the player (they are metres apart in
third person); the snow (atmosphere.js `pp`), the debris (fx.js `fxP`) and the blood (combat.js `blP`) simulate in doubles and give the GPU
float32 copies against the origin (`ppG`, `fxPG`, `blPG`), the points placed there, and the player's light `plU` is against it too; the
sun shafts' quads likewise; the rain's streaks are about the camera, its lines placed there; a splash's spray and bubbles local to the splash.

## The far layer

`far.js`. The water map and the landmarks exist for the whole world at once; the regions stream (v11.58: built nearest first within `FAR_R`
2.7 km — the far plane plus a region's reach — and dropped beyond `FAR_DROP` 3.6 km, one a frame; a region is ~25 ms of CPU in 306 pieces; to
v11.57 all 16 were built once and kept, which 900 could not be). Draw cost on high: expect
+30–60 draws and +100–200k tris over a near-only world (far terrain ~35k visible, structures ~40k, the surface 74k).
Build cost: `sample()` is ~2 µs warm (35 cold); the whole layer ~200–400 ms of CPU, streamed under 14 ms/frame behind
the menu and `Q.farMs` (3/2) in play, nearest region first — the ring beyond the loaded cells is up within a second of
boot; if the person clicks within the first second the outer ring appears in play over the next few seconds. Far things
get only the sun/hemi (the light pool is assigned by distance), so distant vents don't glow.

- **The apron** (v11.27). The world is a square (±HALF to v11.105, ±WHALF since v11.106) and the far mesh ended there, with the black dome beyond — a straight
  silhouette 25 m past the player's clamp. A region on the world's edge carries its terrain on: six more columns of vertices beyond
  the edge at `APRON` offsets (60…2000, doubling), a block on a corner, from the same `sample()` (the lower flank, v11.28, going on down to ~−850), in the region's own mesh (`apronGen`), so there is no seam; `reg.ext` widens the sphere and the distance test in `cullFar`.
  The last offset must exceed FAR from the clamp on both tiers.
- **Far terrain.** **Regions** of 4×4 cells (`FR`; v11.111: region (ri, rj) the cells from 4ri, 4rj, the built ones in the `regions` Map by `ckey` and in `farList` for the loops each frame, the world's edge `RG0`, `RG1`; 26,896 in a dense array from `GRID0` in v11.106–110, 3,600 to v11.105, 900 before — `manageFar` scans only the regions within `FAR_R` of the player, `farCellChanged` only a cell's own and its neighbours; ~35 live round the player, built by `genRegion` under a budget in `manageFar`, dropped by `dropRegion`),
  each one mesh on an 18-unit grid (36 on low) — every 4th vertex of the fine grid from the *same* `sample()` calls, so
  far and near heights are bit-identical where they share a vertex (verified); coloured by the same `terrainColor`.
  Under loaded cells it is pushed 80 down (`farPushVertex/farCellChanged`; a vertex goes under only when *every* cell
  touching it is loaded); on the edge of the loaded block it is held at or below the fine mesh's heights within one
  coarse step (capped at 30) so the coarse edge never stands over the fine one — the far mesh dives under the fine edge
  (a hidden trench) instead of showing a sliver. ~74k tris for the whole world; a region is culled (`cullFar`) by a
  sphere that allows 120 of structure above its highest ground (`+80`, `+120` in `genRegion` — if a crag vanishes at
  the edge of the screen, the sphere is too small). The unload at `LOAD_R+1` swaps fine for coarse at ~645 units.
- **Structures.** Every `big` flora entry (crag, crag2, tor, slab, wall, slab2, olddome; since v11.181 also reef.js's olddome2, olddome3, microatoll,
  gaperbank, knoll — appended after the rocks, so their streams are untouched) is placed by
  `bigsFor(i,j)` from `sample()` and a per-(cell,type) rng (pure, cached, computed on first request by a region or by a
  cell loading before its region exists; a cell's pass yields every `BIG_YIELD` (16) tries counted over all entries — before v11.31.3
  the count was per entry against 50 and no entry has more than 20 tries, so it had never fired and a cell was always one step, measured
  at 0.27–0.54 ms over all 256 cells, inside `Q.farMs` either way; the rng is seeded by the entry's index among the `big` entries, which is why
  `slab` took `torm`'s old slot and `slab2` went after the megaspire — crags and megaspires stayed put), and drawn as
  **one InstancedMesh per geometry per region** (≤6 per region, 566 structures / 195k tris on high since v9.3's facets
  and slabs; 103k before) — near and far alike; the cell only registers their `lumps` as solids from the same cached
  list (`placeBigSolids`). `CAIRNS` (flora.js, struck v11.95 with the pit) were placed structures in world space appended to their cell's list through
  the same `bigPlace`. Nothing pops when a cell loads; `placeFloraType` returns immediately for `big`.
- **The kits' light copies** (v11.285; far.js `farLod`, flora.js `ROCK_LITE`). A heap is 900 triangles and a sheet 420 (3,600 and 1,680 on high to v11.403,
  the lumps four times as fine), and to v11.284 they were whole at any distance: v11.284's fans held thousands in sight (12.66M triangles a frame at a
  place on m168's at its first density, and v11.284 thinned them for it). Each kit now has a copy built by the same builder with `lite`
  (rockGeo: every draw taken in its order, so the corners and shades are the whole rock's, each face a flat pentagon, the mean of its five
  shades): 0.6 of the triangles, the same bounds. The block has one too: `boulderLite`, the round's twelve corners, 60 → 20, sized to cover as much as the near one (`BLK_LITE`); thousands are in sight at a shore, and at 36 a shore's frame is a tenth heavier. A region holds two instanced meshes a kit, the whole and the copy, and packs each instance into one of them from its
  own list (`mats`, `cols`): within `BIG_LOD` (150 m) of the camera the whole, past it the copy. A region packs when it comes into sight, when
  the camera has moved `BIG_LOD_STEP` (20 m) since its last pack, or when its square passes wholly beyond 170 m (then the copy alone, once);
  only what is packed is uploaded (chunks.js `poolUp`, either three's ranges). On a fan at −340 m the frame's triangles went 2.99M → 2.02M, at −145 m 2.18M → 1.49M; the
  copies against the whole, every kit in a frame either way, differ by at most 3 of 255 in 0.65% of the pixels at −340 m and 1 of 255 at
  −145 m. The reef's kits (≤1,124) have none. `test/farlod.js`.
- **Landmarks** (`LMK`): the chimney (the ribcage struck v11.100; the neck gone before) (the arches, the great lantern and
  the heart are built at boot with `gridH` for their ground height and kept; the cell registers solids/lights/plumes.
  The great lantern's and heart's glow meshes are persistent, drawn whenever in frustum.
- **Impostors** (`FAR_IMP`, `impostorsFor`). The flora that exists only in loaded cells (the stipe forest at 700/cell,
  bladders, rafts, colonies, the tidewood) gets a sparse stand-in beyond them — every 3rd stipe and every 2nd bladder as a low-poly copy of the
  real one (v11.155, far.js `farStipeGeo`, `farBladderGeo`: the builders' middle ecotype — the stipe a three-sided stalk, four nodes of two flat
  blades 1.3× the real's for the nodes left out, the canopy whorl's five blades, 32 tris; the bladder a three-sided stalk and four flat pentagon
  floats each with its two blades under it, 34 tris — in their own vertex colours under the real tint, `pig`), stretched to 1.4 under mean level
  (under the deepest trough, v11.4) as the real ones are to the surface. To v11.154 every 5th stipe and every 3rd bladder were a crossed pair of
  olive cards with a six-sided pad on top (10 tris), dimmed 0.55 and 0.7 (v11.42.4) — "two squares making an X that are stuck in the ground,
  until the real thing spawns in and looks great" (the person, 16 Nov 2026), as the tidewood's were "strange looking square LOD's". Every raft as a flat octagon the size of
  its pads (every 3rd small raft at 1.3× radius; the colonies one for one, in the skin's olive — the canopy's coverage comes
  out the same, ~2× the cell area), every 2nd tidewood as a low-poly copy of the real one, not a card (37 tris, v11.124; the tidal forest above). Placed by `placeFloraType`'s density rules (biome, field, pocket, canopy, slope, depth) from
  a pure per-cell rng — they match the near flora in density, not one for one — and drawn per region with `MATFAR`
  (Lambert, double-sided, swaying since v11.13, small-thing fog — the same as the real kelp's, so nothing pops at the swap). A loaded cell's run of instances is written as all-zero matrices (`farApplyCell`;
  draws nothing) and restored on unload. (v11.12: ~3.2k impostors / 20k tris for the whole world; v11.155 at the forest's shelf the far layer alone submits 245k tris, 200k with the cards); +41 instanced meshes if every
  region were visible. At the loaded boundary a cell's impostors vanish as its real flora
  appears (both at ~540–645 units) — a swap, not a blend; if it flickers on the unload/reload hysteresis, that's
  `LOAD_R+1` in chunks.js. Raft octagons sit at the raft's `ys` and do not bob (sub-pixel at that distance); `cullFar` lifts them by the tide, and
  drops the stipe and bladder copies (`im.reach`) by `min(TIDE,0)` so their tops and pads never stand in the air at low water (v11.2). The bladder
  card was 1.4 wide because from 800 units a thinner line aliased (v11.13); the copies' stalks are the real ones' (0.13–0.52 m) — the far
  forest at 3% contrast past 800 m may shimmer, which v11.155 could not see from a session. Not in the far layer: the ledges
  (the cell's grid's cliffs; they fade at 450 since v11.155), the small floor flora (it fades at 450; the meadows' beds are on the terrain, v11.156).
- **The boulders** (v11.157, `rocksGen`, `rockCache`; flora.js `farRock`: boulder, boulder2, boulder3, talus, one geometry `BOULDER_G`). The person, 16
  Nov 2026: the rocks on the plateaus pop in "long after you see the slope they are on top of" — the cells reach 430 m, the slope is seen to ~1 km.
  Like the structures: placed per cell from `sample()` by placeFloraType's rules for a rock (the envelope, the slope, the chemocline, settleOn's
  ground and face), each cell's own stream per entry, cached; drawn by the region as one instanced mesh (`MATROCKF`, faded at `ROCK_FAR` 900 over
  `ROCK_FADE` 120; 620 on the low tier, the far cut's start); the cell registers their collision, its neighbours' reaching over its line too, and
  casts them through a layer-1 proxy (chunks.js `placeRockSolids`). A coarse look first: a 13×13 lattice at 18 m per cell, each quad's best tolerance
  of each entry and its rise; a try its quad refuses (best + `RK_M` 0.15 under the draw, or no face for talus) costs no `sample()`. A cache entry goes
  with its region (`dropRegion`). Over 3 m above the sea the list is `landRocks`' instead (v11.470): the same list, drawing and collision, by causes in place of tolerances.

**The horizon tier** (v11.64, ARCHIPELAGO step 3; `horizon.js`). Above the water the frame is two passes: first a scene of its own — the sky
dome (moved from the main scene while the camera is in air), a sea disc from `HZ_SEA0`·FAR (0.75) to `HZ_FAR` (250 km, v11.65: from 886 m the horizon is 106 km off) about the camera, and one mesh
of every island's land sampled once from `sample()` at `Q.hz` metres (100 high, 200 low; a triangle stays if any corner is above `HZ_CUT`, −5) with
`terrainColor`'s colours — through a camera from `HZ_NEAR` (20 m) to 80 km — the land mesh itself only past `uHzMin` = `FAR` × `HZ_SEA0` (v11.86.1: nearer, its coarse triangles can stand over the camera in a hollow the fine ground has and the mesh does not — the tuff cone's crater — and nothing in the main pass covers the sky; the sea disc starts there too and the far regions reach past the far plane, so the handover is covered); then the main pass over it with the depth cleared. The planet's curvature
is a vertex-shader drop of d²/2R from the camera's foot on both (`HZ_R` Earth's). The mesh is lit by the world's own lights since v11.288 (GLOBE §11:
`HZ_LIT`, read each frame from scene.js `sun` and `hemi` — the key along the luminary, the sun or the moon, times each point's cloud, clouds.js
`cloudK` (`cloudKs` since v11.292: the diffuse share `CLD_DIFF`, CLOUDS §4), and the fill by the normal's tilt; to v11.287 a light of its own, `HZ_LIGHT`: ambient by the normal's tilt between horizon and zenith, the
sun by dayK, no moon and no cloud) and fogged by the same `fogAir` as the world without the cut; the disc is the surface's
topside rule by hand — three's Phong term for term, the waves' and ripples' slopes as roughness (`seaRough`, `ripVar`), the key the world's (`HZ_LIT`) with each point's cloud, the foam by breaking, the milky sea by the gold at each point — over the far sea's column, the water there seen from above (`seaUnder`, v11.291; to v11.290 the open ocean's one colour, `seaCol`), which the surface's last stretch goes over to, so at the far plane the two are one (v11.289, GLOBE §11.2; to v11.288 a flat mirror with no glitter over the column `HZ_SEA_U` from `HZ_SEA_K`, v11.65). Built on the first frame above the water (~17k vertices, ~100 ms) and kept; three draws. *v11.102:* coarse
first (`HZ_C`), only in the records' tops, a slice of `HZ_MS` a frame. *v11.109 (GLOBE §10.1): a mesh per member* (`hzLand`): each live coarse
cell belongs to the record it lies deepest inside, each member's cells are one mesh, built in order of the camera's distance to their tops'
edge when the build starts — from ours the giant's land is done after 5.4% of the build, the 308 m island's after 8.9% (all of it ~2.3 s of
CPU, ~6 s at 60 fps) — and culled by its own sphere widened by `HZ_DROP` (4 km) for the curvature. The members' meshes are v11.107's one mesh to
the bit (603,994 triangles; test/horizon.js), boundary vertices sampled once for each side; up to 35 draws where the one mesh was one, fewer
with the culling. *v11.113 (the province): by sight.* `hzSetup` fixes the lattice and the members' tops at the first surfacing; each frame
above the water `hzWatch` queues the members whose top could stand above the camera's horizon (`hzSight`: 3.57 km·√h for the camera's height
and the top's, plus the top's radius), nearest first, and `hzStep` builds them one at a time (`hzMember`, its own sample caches, nothing kept
between members). From the water at ours that is 6 of the 35 (ours, the giant, the 308 m, the awesome shield, the 820 m and the 243 m); from
the awesome shield's summit 41. `hzGen` still builds them all, for the test. Two rules it depends on:
the main scene's `background` is nulled for the frame (three clears to it regardless of `autoClear`), and the near plane is short (near-plane
clipping is by view depth). Under water the pass is skipped and the dome goes back. Seen (CHANGELOG v11.64): the giant on the horizon from open
water, its foot in the haze; the seam where the disc meets the surface mesh's far end is a shade lighter, left. *v11.237 (the sea line):* from a low eye a ray can pass over
the surface mesh's waves to the far plane — the drawn far sea sits up to ~0.7 m under the tide (`WAVE_MEAN` shoaled, the 150 m swell's trough
where the grid still draws it), and in the middle of the view the far plane is only 5% past the water dome — so the dome steps aside wherever the
sea's face might not be in front of it (DOME_M, a pixel's step up: multisampled, one fragment colours every sample, and half a pixel at
1.5 km is ~1 m), the disc reaches in under the main pass to `hzIn(h)` = FAR·h/(h + `HZ_DIP` 0.9) for an eye h over the tide (`HZ_IN` 5 rings
inside HZ_SEA0, drawn onto that circle by the vertex shader; the disc v11.233's from any eye over 2.7 m; a guarantee for a fine screen, a very low
eye and shoaled water — at 720 and 900 rows the sky's step below covers the line without it), and the sky in this pass is cut at the water a
pixel's step down (`uSkyStep` 1: it was cut per pixel too, leaving the samples over the disc's curved horizon to the clear colour; not cut at all,
it would shade the whole sea under the disc for nothing). test/horizon.js holds
the numbers, test/horizon_page.js (smoke) the picture. *v11.373 (the land seen from the air; the person, 22 Dec 2026):* three things on the land, `HZ_SHORE`, `HZ_BAND`, `HZ_GRAIN`.
**The shore is four times finer**: a quad that is wrong about the ground between the tides by more than `tol` 0.6 m (`hzFine`: five points of the half step against its own triangles)
is drawn 4 × 4, and the edge it shares with a plain quad stays on that quad's edge, so nothing opens (`fuse`). A live coarse cell now reaches to `deep` −30 m, for the islets whose
cell had every corner in the pass beside them. **It is drawn in tiles** of 12.8 km, each an index on its member's one set of points, culled apart; a tile past `far` 30 km
swaps to its plain quads (`hzTiles`). **The tide's bands and the ground's grain are drawn a pixel at a time**: the near ground's own `BAND_GLSL`, so the sand keeps its colour where the two
meet, and two sizes of value noise at half the contrast the 100 m step was measured to drop (the near mesh drops as much), each gone before its patches are a pixel wide and none
under a wood. Colours are still a point's: the edges between grounds stay as soft as the step.

## Flora and materials

What may grow where (green only to ~−20, nothing photosynthetic below ~−150, the deep's "plants" are animals) is set
by `PLANET.md`; the descent of the sessile life — three photosynthetic lines by pigment (greens, floaters, reds), the animal
lines' splits, the order they reached the mountain — is `TAXA.md` (v11.15); the six tests, the eight bauplans, the roster by band
and the placement rules are `FLORA.md`. All three outrank this section.

**The grammar (`grow.js`, since v9.5).** Eight bauplan builders push parts into a list: `axis` (a segmented stem;
returns its nodes), `branch` (recursive, `planar` 0 a bush to 1 a fan in the x-y plane, `tip` on the last level and `col2` its colour — v11.235, the fan's pale polyps),
`blades`/`bladeAt` (strips of quads along an axis, Euler YXZ: droop then spin), `tuft` (planes or rods from a point),
`cup` (a lathe: mouth, waist, base, lip, `closed`, `inner`), `disc` (a plate with polyp studs), `mound` (a squashed
sphere in growth bands, optional spines), `pads` (the rafts' discs, returning their pads) and `line` (a hanging
segmented line of four kinds). The lines' detailing: `polypTip`, `crown` (n two-segment box arms, radial or fanned in
the x-y plane, plus an eye ring of three-sided cones round the rim), `coneShell` (stacked six-sided rings in alternate
shades, comb legs out of the top). `pigment(h, line)` is the green gradient as a function *per line* (v11.15, TAXA: `PIG.green` green to −15, olive by −40
and no further; `PIG.float` olive to −15, gold-brown by −80, never green; `PIG.red` pink to −18, red-purple by −50, dark by −150;
+22% brightness above ~−20, +10% for the reds); `flowYaw(x,z)` is the contour direction from
`sample()`'s gradient (a slow noise angle on flat ground).

**Species (`flora.js`).** `species(id, fields, build)` calls `build(rg,k)` three times (k 0..2, rng seeded by the id) and
**packs the three variants into one geometry** with a per-vertex `vid`; the entry carries `vars[k]` (each variant's own
`col`/`pads`) and `top` (the tallest variant's highest point). The cell gives every instance an `aVar`
(`makeInstanced`, an `InstancedBufferAttribute` like the rafts' `aDip` — every species geometry is cloned per cell and
disposed with it) and the vertex shader collapses the other two variants to the instance origin (`VAR_GLSL`,
`VAR_COLLAPSE`/`VAR_BRANCH` in scene.js: in the sway materials the collapse comes *first*, so a collapsed vertex skips
the disturbance loop — two thirds of the vertices are collapsed and the loop is the cost; since v11.125 a collapsed vertex leaves the shader
there, `GONE`, skipping three's lighting and the fog as well — nothing it drew changes). One draw call per species;
**the readout's tris figure counts the collapsed triangles too**, so flora shows ~3× its drawn count — the ms is the
number to read. (Kept one-variant geometries on a variant-aware material carried a zero `vid`, `vid0`, until v11.67, when the bladder — the
last of them — became a species; nothing is drawn that way now.) Materials: `MATV` (Lambert, double-sided, the collapse) for rigid variant species; `MATS` (the stipe,
unit height stretched to the surface like the bladder), `MATM` (mid-height weed: ladder, ribbon) join `MATG MATB MATR
MATR2 MATW`; `MATK` is gone with the kelp.

**The place in the species (v11.67, the flora variety pass; SEAFLOOR §2, FLORA.md's placement rules).** Three things read the fields at the
instance's base (`ch.f(x,z)` in `placeFloraType`, the same nearest-vertex conditions the envelope reads), and none costs a draw. *The
ecotype:* an `eco` entry's variant index is drawn from `expo` instead of at random (grow.js `ecoK`: sheltered under `ECO_LO` 0.22, exposed over
`ECO_HI` 0.5, the thresholds jittered ±`ECO_MIX` 0.24/2 per instance, the one rng draw the random pick made so no cell's stream moves), and the
builder reads k 0..2 as sheltered..exposed — turf, wisp, chain, stipe, ladder, ribbon, bladder (a `species()` since v11.67, `bladderB`; it was the
last kept one-variant weed) and paddle. Since `expo` fades out by −30 (World shape), the coasts differed in the forest's top 25 m only; since
v11.116 the ecotype reads the water's motion, max(`expo`, `ECO_FLOW` 0.8 × `flow`), so below the wave base the current sorts the forest
(quartiles 0.27–0.51 there). *The clone (v11.116):* a `clone` entry (the runners: strap, grape) draws its variant from its patch — grow.js
`cloneK`, fbm at the `clone` frequency cut at its terciles — so a meadow is one habit and the next another. *The beds on the floor (v11.156; the person, 16 Nov 2026: the grass popping in under water
while the plateau it grows on is seen from far off):* a meadow is drawn as plants only to `FLORA_FAR`, and at 0.03 plants a square metre they cover a
few percent of the sand, so a bed was bare olivine sand until its shoots came in. chunks.js `meadowCover` is where a `meadow` species can be — its
envelope × its meadow's mask (`meadowM`) × its clumping (`fieldK`, capped at 1), the same functions `placeFloraType` reads, so the paint and the plants
agree (the plants' places the same to the bit) — and `terrainColor` lays the bed over the sand by it: the green line's pigment × `MEADOW_C` (0.6: the
rhizome mat, the shoots too small to draw, the detritus they hold) at `MEADOW_K` (0.5) of full cover. The cells' terrain and the far terrain alike, so
a bed reads to the fog's end and its shoots grow out of it; no tier term (the low tier's fewer plants stand on the same floor). *The young (v11.116):* `reach`
as [lo, hi] stands a reach entry at that share of the water column: the stipe's young, `stipeling` (300 a cell at 0.3–0.7, the adults 700),
the adult's form without the canopy whorl. *The
stain:* grow.js `tintBy(h,f,photo)` composes up to three stains (`TINT_CHEM`: rust [0.44,0.25,0.12] on the animals and dull [0.36,0.33,0.22]
on the weeds by `young` smoothed in over 0.15–0.6, cover 0.55 / 0.45; sulfur [1,0.94,0.62] by `heat` over 0.1–0.5, cover 0.7; cream
[0.92,0.86,0.72] on the shells where h > −22, `sub` > 0.65, `expo` > 0.45 and `nut` < 0.42 — the lime rind's water, and the coat class's rule
plus the clear-water term it lacks — cover 0.4, never on a weed) into one `[r,g,b,cover]` the cell lerps the tint toward before the ±jitter
(`makeInstanced`, `poolAdd`); null where the fields are ordinary. The rock, a surface float, an entry with `chem:false` (plume,
limpet) and, since v11.299, a plant in air (the wood, the ground cover: chunks.js `floraChem`; the lime's band is open above −22 m) take none. *The progression rule:* stipe, ladder, ribbon, bladder and tidetree carry `young: [0, 0.45]`, so the rift arms (0.7),
the fan (0.5–1) and the giant's flows (0.7) read bare and encrusted between two forests. Two habitat-only species: **paddle** (a green of
the runner line, `turb` ≥ 0.3 in the light on sand to mixed ground, 600 a cell: 5 ha on ours, 760 on the giant's windward shelf) and
**darkrind** (the reds' crust at −172..−142 on bare rock in water with `nut` ≤ 0.2: 85 ha on the sill's summits, none on an island; v11.102:
the sill gone, 4 ha in the square — every bare rock that high lies in some island's fed water now; the person, 11 Nov 2026: "fine being off
for now"). The
forest at (330, 0), like for like in the app's pane with the loop driven by hand (25 cells): 184 → 185 draws, 4.88 → 5.05 M triangles.

**The table.** Per species: `per` (instances per cell at full tolerance) and `env` (World shape, envelopes; v10 — the per-biome counts are gone), scale range, tilt, sink, `field`, `rim`,
`y: 'floor'|'surface'|'mid'`, `ys`, `reach`, `glow`, `vent`, `maxSlope`, `minH`, `canopyPer`, `pocket`, `meadow` (v11.116: [frequency, lo, hi] —
fbm patches over smooth(lo, hi), 6% between: the strap's meadows, about half the sand; v11.118 `meadow[3]` the noise's offset; since v11.156 the
beds are painted on the floor too — below), `clone`, `range`
(v11.119: the stretches of the colonisation chain a brooding line's species stands in — 0 the old east, 1 the middle, 2 the young west, by
hops from the founder, region.js `RANGE`, `rangeBuild`; a cell's by the record whose ground its middle is most inside, chunks.js `chRange`), `succ` (v11.120: [lo, hi], the storm clearing's age a species needs — grow.js `DIST`, `distAge`: patches
~60 m over 16–20% of the exposed hard shallows, their ages a mosaic; the reef's polyps 0.5–0.95, the canopy 0.3–0.6, its young and the lime
chain at once; the turfs and crusts none), `big`, and
since v9.5 `photo` (a weed: tinted by `pigment(ground depth, line)` per instance, `line` one of `green|float|red` since v11.15;
the `tints` list then only colours the far impostors), `flow` (yaw from `flowYaw`, ±0.25 rad), `band:[lo,hi]` (ground height the species stands in) and the
surface cap: a floor entry with `top` that would stand into the air is shortened in y to fit under −1.4 or skipped
below half its scale — a plant rooted above the tide line (`minH >= 0`) is exempt, as `air:true` is (v11.31.4: the cap fired on
land too, where the room to the surface is negative, so `tussock`, `scrub` and `stranded` had never been placed anywhere). `placeFloraType` (chunks.js) applies it per cell. Densities are in FLORA.md's roster and the
comment above the table; a pure cell is ~150k tris on the reef top and the shelf forest, ~80–120k elsewhere (headless
count, one variant drawn).

`parts.js` is the geometry kit both flora and creatures use: `G` primitive constructors, `part()` (geometry +
transform + colour + optional belly colour), `merge()` (bakes parts to one flat-shaded vertex-coloured geometry;
countershading by face-normal y), `eyes`, `armRing`/`animArms` (n arms on a ring around +z), `bakeLOD()`.
`G.lathe` reverses a profile written top-down before handing it to three (v11.34.1): `LatheGeometry`'s winding follows the point
order, so a descending profile comes out inside-out — invisible under `MAT`'s front-side culling, and countershaded upside down on
a double-sided material. The geometry is identical either way; only the normals turn out. Callers still read the array they passed
(`profR`, `nose`, `tail` in `creatures_spec.js`), so the reversed copy stays inside `G.lathe`.

Materials (`scene.js`; since v11.13 every tinted one but `GLOW` carries the caustics and the bodies' shadows in its fragment — [The light](#the-light)): `MAT` (Lambert, vertex colours) for creatures and rigid one-variant flora (rocks, limpets, chimneys; the fans until v11.235, a species on `MATV` since),
`MATBIG` (the same, with the big-thing fog — see Visibility) for structures, landmarks and big creatures' far LOD,
`GLOW` (Basic, vertex colours) for emissive parts, `TERRAIN_MAT` (flat Phong on high, Lambert on low), `MATFAR`
(Lambert, double-sided) for impostors, `MATV` (above), and `swayMaterial(amp,freq,hn,dir,bob,H,strand)` instances
`MATG MATB MATS MATM MATR MATR2 MATW` (short weed, bladders, the stipe, mid weed, rafts, colonies, whips and pens —
displacement in world units scaled per instance so tall and short plants bend alike; the raft ones bob on the wave and
dip under a body; all of them bend away from bodies, see [Contact](#contact)). All of them get `addTint`. Points,
jellies and ink use their own materials.

### The reef (v11.404)

What it is and why: `CORAL.md`. **The rule** is one function of the world, `reefAt(x,z,h,f)` (world.js `RF`): `c` the living cover, `pot` that without its patches, `k` the five forms' shares of it, `old` how much of the rest is the dead frame. It holds everywhere since v11.447 (`RF.home` is the two bays it was made in, which keep all their shapes), and
`reefNear` says cheaply, by squares of 108 m, where there can be none. Five things ask it and so agree: the ground's paint (chunks.js `terrainColor`), the pieces (coral.js `coralCell`), the floor's plants, which thin by (1 − c)² under it and the tall ones by `pot` (`placeFloraType`), and the loose blocks,
which are under it (`reefOver`: `placeCliffs`, far.js `rocksGen`). `reefLand` is what it has built, added in `sample()`.

**The blocks** (v11.438, CORAL.md "The big shapes"; world.js `RB`, src/block.js). A block is a record found by its bed's square alone (`rbBed`: the best of four spots by `rbSpot`, then its young), so any cell, and `sample()` itself, asks and gets the same ones; the ground it is found on is the ground with no block (`RB_OFF`), and `reefAt`'s one answer is put
back after. `rbHere` keeps the few that reach a square, `rbAt` says what they do at a point (rise, sand, shade, under one): `sample()` adds the rise and the sand, `buildTerrain` the shade, `placeFloraType`, `coralCell`, `reefOver` (loose rock) and `bigsGen` leave the ground they hold alone, and `fineGrid` asks it finely. `rbCell`, with the structures and before any
plant, puts each block's hulls (convex, twelve flats: physics.js's rock) in the hash of every cell it reaches, and the cell's own blocks in one mesh drawn as an instance of one with `MATSHELL`, a program that is already there. `shHash` is in util.js since, for `sample()` runs as the page loads.

**The rims** (v11.440, CORAL.md "Places to swim through"; src/rim.js). A lip is a record as a block is (kind 3), at most one to a square of `RL.sq` 40 m, but it does nothing to the ground, so `sample()` never asks for one: only a cell's build does. `rlFind` looks at the square's heights on a coarse grid, takes the best edge there (`rlSnap`: the most fall in the 9 m before it, the least rise behind) and follows it both ways, a station every 4.5 m,
to the square's end, a bend, a block or the drop's end; each station knows the wall below it (`h3`, `h6`, `h9`), so the shade (`rlAt`) needs no more samples. `rlBuild` runs an eight-cornered section along the stations, one strip with two ends, and each length of it is two hulls. `rlPile` finds how a slab can lean on the wall by the wall's own profile. `rbCell` draws and hashes lips with the blocks; `placeFloraType`, `coralCell` and `rocksGen` leave their ground alone.

**The canyon** (v11.441, CORAL.md; world.js `RB.run`, src/canyon.js). A block of kind 4, at most one to a square of 224 m. `rbCanyon` tries sixteen directions and six sideways slides from each node of a 14 m grid of bare heights (`rbGrid`, kept), wants a floor at `back` falling to `edge` with a drop past it, clear of blocks and rings, and takes the one with the most fall 26 m out. `rbGap(b,lane,s)` is the one number everything reads: how wide the slit over a lane is at s, less than 0 where the tops have met.
The ridges lean out as far as it leaves, `rbCanyonAt` shades the sand by it and calls it sand, and the test measures the roof against it. Unlike a rim it changes what `sample()` answers (the floor is sand, in shade), so it lives in world.js, which the map pages use alone. The ridges are strips of thirteen corners with two hulls a segment, open under the ground: a ray in a test stops where the ground starts (`rays.js` `far`).

**What stands off the wall** (v11.442, CORAL.md "The sea cliff"; src/stack.js). `skOf(canyon)` places the set in the canyon's own frame, on the side with the higher cliff, so nothing is searched for and `sample()` never asks. `rlFree` keeps the rims clear of it and `rlAt` gives its shade and keeps plants off. A core is a tube or a drum of eight corners with two rings to a bed. `skHull` is a hull round a tube's own line, not the upright prism `rbHull` cuts: under a tipped or level piece that prism would fill the water you swim through.
**The cup, the pillars and the rose** (v11.445, CORAL.md "The second bay, and three more forms"; world.js `rbCups`, `rbPillars`, `rbRoses`; src/forms.js) are blocks of kinds 6, 7 and 8 in `rbEach`, so the cell's mesh, its hulls, the shade and the plants' places come with them. A cup is a band of stations round its middle, each a closed loop round the wall's section: raise a loop's foot off the ground and there is a way in, sink its top and there is a gate, and it is one closed skin whatever is raised or sunk. A pillar bed takes the place of a bed of shelves (`rbBed`), and a clump gives way to a cup (`rbCut`). `SWELL` is how hard a coast is struck with the depth left out, written by every `sample()` for whoever asked it last.

**The old shore** (v11.446, CORAL.md "The old shore"; world.js `OS`, `osLand`, `osBed`, `osNotch`, `osFans`; src/oldshore.js) is the one place where `sample()` folds the ground by its own height: where the bare height crosses `osLine` it is a cliff, and before that a platform. `osBare` asks for the ground without the fold, `rbBare` without blocks. The notch, the dead reef and the fans are kinds 9, 0 and 1 (`b.dead`), and 10 in `rbEach`, so the mesh, the hulls, the shade and the plants' places come with them; `ch.rf` is true of a cell with either the reef or the old shore in it, `ch.os` of the second.

**The spread** (v11.447, CORAL.md "The spread"; world.js `RB_OFF`, `rbStep`, `rbOn`, `rbWarm`, `reefSq`, `reefRound`, `osPlace`; rim.js `reefWarm`; stack.js `SK.mark`). A block costs about a hundred times the ground under it, for it is known only once its neighbours are. So `sample()` gives the ground without the blocks' feet (0.9 m at the most) unless `RB_OFF` is false, and that is only so while a cell is built (`genChunk` runs `genCell` under `rbStep`). Far ground, the map, the pools and the spawns ask for none. The searches are generators, and `reefWarm` runs all of a cell's before anything asks for one, so no step of a build has to stop and find a neighbour's neighbour. **A new asker inside a cell's build gets the blocks; one outside does not, and wants `rbOn`.** Where a reef does well no forest stands (`reefWood`, from the depth and the fields alone): the stalks' placing asks it, and the station `canopy` and `weedAt` of what lives among them. The stage (player.js `STAGE`) is found on the rock under the reef, and nothing large stands within 30 m of it (`RB.keep`).

**The reef's colours** (v11.443, CORAL.md "The colours"; world.js `RH`, `rhSite`, `reefHue`). A site to each bed of `RB` (its old block, or a spot by the bed's hash where it is open) and a colour to each site: the clone whose own site, on a grid `RH.sq` beds wide, is nearest, dealt by the weights each colour has at the depth there. `reefHue(x, z)` is the nearest site's colour, and with `wavy` the ground's: the spot moved by two noises first, and the two nearest colours mixed over `RH.edge`. A site is kept (`RH_M`), so a spot costs nine distances. `rbTone(b, rg)` is a shape's (`b.led`, a young block's old one) and takes as many numbers from the shape's own seed as the draw from a list did, so no shape changed. `terrainColor` mixes it into the living ground and the old frame, and coral.js into its pieces. It answers from one array and leaves `reefAt`'s as it was (`rbBare`). **The weed on it** (v11.444, grow.js `RW`, `reefWeed(c, x, z, h, line)`): `pigment`'s colour with part of its saturation gone and part of the stand's hue at its own lightness, by the line and by `reefPlace`; it hands back `c` itself off the reef, for the reds, and above the lowest tides. Three places call it and must agree: `placeFloraType` (a cell with `ch.rf`), `terrainColor`'s meadow paint and `impostorsGen`'s `pig` copies. No draw from any stream.

**Found and cut a little at a time** (v11.440). `reefFind` runs first in `genChunk` and finds a cell's blocks, rings and lips a square to a step, and `rbCell` cuts one shape to a step. Before, the bay's first cell found and cut them all in two steps of 10 and 20 to 30 ms. A shape once cut is kept, so it was only ever the first time, and a second run of a benchmark does not show it: measure a cell's steps in a fresh process.

**The pieces** (coral.js `CORAL`: form k's copy c is entry 3k + c): six forms, three copies, three variants in each, drawn from the plants' vertex texture (`VPULL_N`). All are cut (`rcCut`: a triangle its own corners, one normal, one colour, as the plants' are). A form's builder says where each corner is in all three copies (`rcV`): a dome loses a ring and sides, a small colony draws in to its foot, a bush's spare boughs
move into the nearest kept one (`rcBush`), and a copy is the triangles that still have a size in it. The next copy's place and normal ride in the two spare numbers of a corner's texels (`RC_PK`, 8 bits a way, and an octahedron's 12 and 12), and each copy is made of those rounded places, so the shader's slide (`RC_PULL`, `RC.m` to `RC.d`) ends on it to the bit. `coralCell` lays them on a hexagon grid of `RC.g` 1.9 m over the whole world, each moved by its own hash, so a cell's do not depend on its neighbours or on any stream. A piece lies along its ground: the base is
sheared onto the slope and no longer than `RC.long`, the upright leans by `RC.lean`; on ground over a slope of 0.75 each place has a second. The frame is a flat sheet, so it shrinks where the ground falls away under its edge (`hump`) and is left out past 0.3 m. `ch.reef` keeps the matrices sorted by 6 m square and form.

**Drawn** (`reefDraw`, from `cullChunks`): one mesh a form and copy, seventeen at the most, filled afresh only when the eye has moved 0.7 m, turned or rolled 4°, or its lens or the cells have changed: the squares in a view as much wider than the screen's as the eye can turn before the next choice, whole to 27 m, plain to 80, plainest to 240 (the first two × `Q.lodNear`). Past `RC.thin` 72 m only a share of the pieces is drawn, by rank (`ch.reef.U`, and the fraction of `aVar`), each as much wider as makes up for it, in the shader as in the choice (`rcShare`); the frame has no last copy and sinks into its own paint. **Met** (`reefPush`, from
physics.js `solidPush`): a living piece is the cap of a ball as wide and as high as itself (`RC.solid`); no object is made for it, the squares under the body are read.

## Structures, solids and cliffs

**Rock (`flora.js` `rockGeo`, `DODEC`, since v9.3).** Every rock is a dodecahedron because `addRock` makes its exact
twelve-plane collider. It is drawn in facets: each pentagon split into five triangles from a centre pushed *inward* by
0.4–1 × `ROCK_DENT` (0.035) of the inradius, then **worn** (`WORN`, v11.400: the corners drawn in, the faces filled out toward a round,
the round made uneven, so it is a boulder and not a die), 60 triangles a lump on both tiers, each flat and one colour: a shade a face and
one a facet on it (`ROCK_JIT` ±7%, a colour attribute `merge()` multiplies in). **Hard edges since v11.435**, the block, the heaps, the sheets and the
fallen blocks alike: all of it is loose, bedrock being the ground itself since v11.400. What came before: 240 a lump on high with hard
edges (v9.6, `Q.rockLvl`; the person had seen big single lumps as "only a few faces" beside a floor of plain boulders); smooth (v11.400–v11.403, `smooth3`);
and hard again on that finer cut was tried for v11.435 and is mud: the planes are too small to catch the light apart.
The facets take their own rng from one draw of the kit's (`rockLump`), so they never move a
kit's lumps. The dent is inward so a lump
stays inside its collider (a 30-radius lump's face centres sit at most one unit in — a body hovers by that much at the
middle of a big face, never sinks). What the person found looks good, after a day of playing: rock "completely covering the
ground", "flat and wide as opposed to circular or vertical" (the rockfall); what looks odd: a big single lump.

**Where rock goes (v11.19).** Decided from PLANET's geology before any look, and the envelopes below are this list, nothing else.
Loose rock on a shield volcano has three sources and each puts it somewhere: (1) *a face sheds* — the scarp, the terraces' risers (a
drowned shore platform keeps the boulder beach that lay at its cliff foot), the dikes' flanks, the rim: blocks lie at the foot of the face,
never on it, and where a face fell in whole there is a rockfall cone; the face itself is bare ground (strata, the ledges, to v11.398) and the ridge or the riser is
the feature. Nothing loose lies on ground steeper than 40° (`REST_SLOPE`, v11.400), by the ground under the whole of it. (2) *The slide* — the hummocky fan is shattered blocks, so its hummocks wear piles of alike blocks, and the coherent plates of
the old flank (the toreva blocks) lie in it where it is thick, biggest nearest the scarp; nothing of the slide's lies on the rift arms
(intact flows, `young` 0.7: only their own rubble) or the fissure. (3) *A flow's own carapace* — small rubble on the fan's fresh basalt and
the arms. Nothing else: no heap on a tread, no plate on a riser, no rock for a look. And a rigid thing lies only where the ground can carry
it: `fit` rejects a placement whose footprint the ground leaves (an edge floating) or swallows.

**The rock (v10.5; v11.19).** Four forms, one placement rule, no place-specific rock. Every rock in the world is one of these at some
size (`flora.js`, "the four rock forms"; each kit returns `{geo, lumps, top, foot}` via `kit()`, and `rock(id, kit, o)` makes the entry
with the one basalt palette `ROCKT` and `MATROCK`):

| form | kit | entries | where (by the fields, never a place) |
|---|---|---|---|
| **block** | one dodecahedron (`boulderGeo`, collider `{d:1}`; 60 tris, 20 past `BIG_LOD`) | `boulder` 110 a cell on a slide's fresh rubble (`young` ≥ 0.6; 330 to v11.283), `boulder2` 60 on bare rock (`sub` ≥ 0.72, `maxSlope` 1.2), `boulder3` 12 on sand, **`talus`** 420 tries under a face (`face` [14, 6], off the fan and the arms) | the fan's field, a flow's rubble, and talus at the foot of every face: the risers' boulder beaches, the scarp, the dikes, the rim. All four under 3 m over the sea only (v11.470) |
| **block, on land** | the same one | `scree`, `washed`, `flowrock`, `surfrock` (far.js `LROCK`, `landRocks`; ROCKS.md "Loose rock on land") | v11.470: a wall's foot, a gully's bed, a flow too young for soil, a struck shore; nowhere else |
| **heap** | fifteen alike blocks piled two courses (`heapGeo`, 900 tris; past `BIG_LOD` its light copy, 540: the far layer above) | `crag` 8–20 (h −180..−60, `young` ≥ 0.8), `crag2` 6–14 (h −6000..−150, `young` ≥ 0.4, 2 a cell since v11.284), on the fan (`heat` ≤ 0.05), `fit` [0.35, 0.5]; `crag3` 4–10 under a face (`face` [16, 8], `sub` ≥ 0.6) | the fan's hummocks; a rockfall cone at a face's foot |
| **sheet** | seven flat lumps, shingled (`sheetGeo`, 5.6 wide; 420 tris; its light copy 252) | `slab` 6–14 (h −170..−60, `young` ≥ 0.8), `slab2` 5–12 (h −6000..−100, `young` ≥ 0.4, 1.5 a cell since v11.284), on the fan, `fit` [0.3, 0.55] | the slide's coherent blocks (toreva blocks) lying in the fan where it can carry them |
| **stack** | struck v11.95 with the pit and its seven cairns (the person: a holdover) | — | — |
| **mound** (v11.98, DEEP §3) | the heap kit (`HEAP_B`) in the deep reef former's pale rubble | `mound` 6–14, `per` 2, h −900..−200 on old (`young` ≤ 0.2), sharply convex (`rel` ≥ 0.85) hard ground, `oxy` ≥ 0.35 | the deep gardens' own rubble on the drowned summits; since v11.107 the reefs' spur crests (38.5 km² in the old square) |
| **fallen block** (`ledge`) | one broken block and its chips (`ledgeGeo`; three flat lumps in a row to v11.398) | `ledge`, `per` 0: `placeCliffs` lays them at the foot of steep faces under water | what has come off a wall |

The blocks are per-cell flora; heaps, sheets and stacks are structures (`big:true`: placed once for the whole world by
`bigsFor`, drawn by the far layer with `MATROCKB`, collision registered by the cell). **The placement rule** (`chunks.js`
`settleOn`, shared by `placeFloraType` and `far.js bigPlace`; the ground read from `sample()` far, and near through `hOut` — the
cell's own grid inside it and `sample()` past its edge, because `ch.h` clamps at the grid edge and a probe that reaches over a cell line
would read the edge vertex again. v11.31.3: before that, every `face`/`fit`/`drop` test saw a plateau in a band as wide as its radius on
every cell line, and talus — the only per-cell entry with one, `face` [14, 6] — lost 2.2% of its tries there, one-sided, because the face
above the point never registered. 8779 → 9013 boulders over 100 cells, and the 14 m band's share of them 23.1% → 24.9% against the 24.4%
of a cell's area it covers): a kit —
anything with `lumps`, the old dome included — reads the ground at eight points on its foot circle (`foot` × scale), lies on the
least-squares plane through them (`lieOn`, Euler YXZ, yaw first) and sinks by `sink` of its size plus half of how far the ground falls
away round it, so it is *in* the slope it sits on; with `fit` [gap, bury] it is not placed at all where the ground falls more than gap ×
scale under that plane or rises more than bury × scale above it (v11.19: a 157 m sheet lay across 60 m hummocks before); with `face`
[R, rise] anything is placed only where the ground within R rises `rise` above the point (talus lies under a face). A single block
(`tilt`) sits any way up, sunk by `sink` and a quarter of the slope. `settleOn` returns false for a rejection and the caller draws
nothing. Structures keep 110 clear of every landmark (`LM.all`) and are scaled to keep `top` 12 under the surface
unless on the strand. The world's rock structures: 160, 401k tris (v11.19; 238 and 262k before, 23 of them on the rift arms by the
`young ≥ 0.45` accident).

What went, and why (8 Sep 2026): the spires and megaspires (needles to the surface — "unbelievable"), then their replacements
the dike walls and the neck ("obsidian shards", then columns of scales — "no more spires, no more weird special spire
replacement rocks, just normal geography based on what's nearby"), the per-cell `bigrock` (a heap at a second scale: now
`crag3`), random tors (the tor and the cairns struck v11.95), `tilt` on structures, and the placement flags `lie`, `foot`,
`settle`, `radial`, `pre`. The dike crests are bare ridges now: blocks, the odd heap, ledges on the flanks, and the ridge
itself. The far layer's per-type rng runs over the `BIG` list by index, so every structure moved once with this cleanup.

**Nothing grows inside rock (v11.22, `chunks.js genChunk`, `clearOf`).** A cell places its rock first — `placeBigSolids` (its own
structures and the neighbours' that reach into it, by their foot circle; an unloaded neighbour's crag is seen, a loaded one's lump sits in two
hashes near the line, harmlessly), `placeCliffs`, then the `MATROCK` entries — and only then the rest of FLORA, each instance asking the
collision hash before it stands: `clearOf` puts its base as a pad (0.25 + 0.12 × height, 0.3–1.4) and, over 3 m, its middle through
`solidPush(…, ch, noPad)`. Rejected is not moved; it is not placed. Rigid plants earlier in FLORA are solids, so later ones keep out of
them too. There is no coat on rock (v11.20–11.21 tried a built reef and then colonies anchored on the geology's rock; both struck —
CHANGELOG v11.21–11.22, REEF.md). The two extra giant shapes (`olddome2`, `olddome3`, reef.js) remain.

**The sessile structures (v11.181, reef.js, `analysis_sessile.md`).** Structures like the rock (far-drawn with `MATROCKB` — the knoll with `MATSHELL` since v11.182, the same without the tides' band: wet
rock's stain, which its living tubes stand in by design — dodecahedral lumps for collision), each with `clear` — the metres its top stays under mean water (far.js `bigPlace`; 12 for the rock): the colonies 4.5 (the lowest spring
tide, `TIDE_A1`: a colony grows to the low water and stops), the knolls 3 (the springs' lows bare them). The **old domes** are the farmers' massive
colonies: `env` h −30..−5, `nut` 0–0.5, `young` 0–0.4 (the low wide one also `expo` 0–0.45); `s` 2–6, 2–5, 3.5–7.5 (3–9 m across, the low one to
14); to v11.178 21–40 m on the fed flanks to −150, 137 round ours. The **microatoll** (`per` 5) just under the lowest tide, −4.6..−7.5, 2–6 m. The
**gaper bank** (`per` 1 since v11.183, was 2; `flow`: long across the current) on fed hard ground in a current, −6..−90, `young` ≤ 0.6, 5–10 m long
(6–13 to v11.182); since v11.183 ~26 full-size gapers standing on their hinges (flora.js `gaperUp`), lids wide on the mantle, no combs, a fifth shut,
over a dark core, drawn with `MATSHELL`; 2.5k tris (to v11.182 42 lite gapers and 70 loose valves on pale cores, 3.5k: "a pile of rocks"). The lone
**gaper** `per` 35 since v11.183 (was 90); its clumps: three apart, four standing back to back. The **tube knoll** (`per` 2) on exposed rock, −2.5..−11,
`expo` ≥ 0.45, 2.5–6 m; since v11.182 a thicket — 24 long ribbed tubes rising and fanning out from a dark foot of their dead, the middle's
tallest, a crown (grow.js `crown(…, lite)`: 60 tris to the full one's 162) on every living mouth, a fifth dead and open; 2.7k tris (to v11.181 60
old tubes along a pale skin and 34 standing, a crown on every fifth, 2.9k: the person, 18 Nov 2026, "the rock looking ball of little worms"). Round ours the shallows are fed
(`nut` ≥ 0.6 in 87% of the hard ground from −5 to −30), so the domes are few there and the microatolls none; the atolls hold them.

**The reef (v11.20, `reef.js`, `REEF.md`).** The big "coral" things are framework — a landform built by life, alive only on its skin (a single colony
stops near 6–8 m; the tower is 4.5–6 now) — so they are built like the rock: dodecahedral lumps with facets and twelve-plane colliders, in a lime
palette, structures placed by `bigsGen`, set by `settleOn`, drawn by the far layer. Four kits by growth rules (`pinnacleGeo`, mushroom-shaped, with
or without a dead flat cap; `moundGeo`, long and low along the current; `atollGeo`, a plate with a live rim; `ridgeGeo`, a drowned reef along a lip)
and eight entries: `pinnacle`/`pinnacle2`/`pinnacle3` (−8..−32, clear, hard or sand, not young, no heat; the capped one `fill`s to `clear` 5), `atoll`
(−5.5..−11, `fill`), `drowned`/`drowned2` (−54..−165, `drop` [20, 6], `flow`), `coldreef` (−150..−430, flow ≥ 0.42, `flow`), `glassreef` (−200..−440,
mud, `flow`). Every kit has **anchors** (`lumpAnchors`: points and normals at 0.84 of a lump's circumradius on its upper surface, `top` where near
vertical) and every entry an **epi** table `[{id, w, on, p, k, free}]`; the cell coats it (`chunks.js coatStructure` in `placeEpibionts`, after
`placeBigSolids`): a species by weight from the entries the anchor's face allows, its own envelope at the anchor's depth with `sub` forced to 1
(`free` skips it), chance `p`, size `k` × the species' `s`, stood along the normal by `upTo` (a hand-rolled up→normal×yaw quaternion) sunk
0.12 + 0.05 × scale into the facets, never into the air; ordinary per-species instanced meshes and colliders, so the coat is near detail and the
framework never pops. Placer knobs: `clear` (the top's distance under mean level; default 12), `fill` (scale to reach it, capped by `s[1]`), `flow`
(yaw by `flowYaw`, the rng draw kept). `settleOn`: `drop` [R, fall], only where the ground within R falls `fall` below the point. Counts and the
unseen list: CHANGELOG v11.20. `FLORA=1 SCALE=12 DEPTH=-10 node test/preview.js pinnacle` shows a kit coated.

**Solids** (`physics.js` `addSolid/addCapsule/addPad/addLumps/solidPush`; the mechanism is in [Contact](#contact)): colliders
owned by the cell, in a 16-unit xz hash per cell, queried over the 3×3 cells around a point — a structure may reach at most
one cell past its owner (~215 units) or the query won't see it. A structure's `lumps` (local spheres) are transformed by
the instance matrix into the cell; landmarks register solids too (arches, colossal spire, chimney, great lantern); since v9
every rock and rigid plant does as well (`col` on the `FLORA` entry). `solidPush(p,pad,vel,extra,noPad)` runs up to
three passes and is called for the player (before the floor clamp, so the floor wins), the camera target (`noPad`),
creatures within 200 units and every point of every simulated arm; ~0.5 µs per query in a cell with 650 solids.
Lurkers won't be placed inside rock. Registering a solid also grows the cell's culling sphere (in 3D) so a wide structure
isn't culled while still on screen. Massif cells carry ~1000 solids from ledges, slabs, crags, arch and pavement plus a
few hundred boulders (~39 per 16-unit hash bucket, the same as v9.2's crags gave). Sphere junctions may catch.

**Cliffs under water — fallen blocks** (`chunks.js` `placeCliffs`, `TAL`; `flora.js` `ledgeGeo`; v11.400). A wall carries nothing: it is the ground's own shape. What has come off it lies at its foot: at each grid point under −7 m on ground no steeper than 37°, a wall is looked for up the hill
(`TAL.up` 6, 14 and 24 m off, steeper than 39° and 5 m high or more), and near one a block may lie, thinner with the distance, in falls and not evenly, most of them about a metre and the odd one 7. Each lies on the ground's tilt, sunk by a quarter, and not where a step would leave it hanging. It takes the colour of the
rock of the place (`rockTint`). To v11.398 the faces wore sheets of rock (`ledge` slabs along the contour, wherever the slope passed 49°), there to hide a grid too coarse for a wall; the person, 27 Dec 2026: *"If the larger rocks aren't as believable … let them go."*

**What rock it is** (v11.396; ROCKS.md; world.js `ROCK`, `rockAt`, `rockName`, `rockTint`). To v11.395 every rock was one basalt grey: the cliffs
(`ROCK_COL`), the rubble, and the loose blocks' three greys (`ROCKT`), on a coral atoll too. Now each asks one rule, which reads the height and the fields and nothing else.
Four fields were added for it (`FI`, `NF` 10 → 14): `lime` a reef's limestone, 0–1; `cut` the metres of volcano gone from over the spot (`L.wear` × (1 − u) for the rain's
wear, the valley's cut, the slide's); `pil` erupted under the sea, 0–1, over 40 m above to 60 below the record's `ws` (the shore it was built to, sunk since: 0 on a growing one, m122 −141, m109 −597, 1e4 on one that never reached
the air); `wth` log₁₀ of the years in the weather (the surface's age, or on a volcano a million years dead its death's, `R.dead`). The kinds, each laid over the last: shield basalt; rust (`rotA` 5.2–6.8 of `wth`, half
in the lee, a third under the sea); the cooked core (`coreC`, 450–1,300 m of `cut`); pillow lava, black glass going ochre over `glassA` 3–5 of the age; limestone, greyer from −60 to −500. The land's bare ground is it a little darker (then the
crusts, the clay and the lava as v11.294 has them); rubble 1.2 of it. **The blocks** (far.js, chunks.js `makeInstanced`) keep their draws, so none has moved or changed how light it is against its neighbours: only the grey is now the
place's rock. A slide's fan is broken flank, grey, not pillows. **The sand under water** (`SAND_K`): a young volcano's is its own black at the strand and gains the reef's crumbs from −4 to −16 m: 95% where the sand lies deep (`sub` under 0.42: the lee), 30%
where waves keep it to rubble, none on a rift. The first try had it black all round, and the start's shot went dark; the lee's white pockets off flows of a few thousand years are Kona's. **Cinder** (`CINDER`): maroon patches along a
rift arm's crest on land. **The cost:** a vertex's colour 0.1 to 0.15 µs more where rock or sand shows, of ~3 with its sample; nothing a frame. `rock()` in the console names what is under you. test/rock.js.

**Walls in air — the rain and the layers** (v11.395; the person, 25 Dec 2026, of the slabs on a mountain: *"rocks growing (and shrinking) as you
move about. Looks incredibly bad"*; the same slabs under water *"look so good"*). A slab ends 450 m off; under water the veil has closed by then, in
air the wall is seen from 30 km, so they were a patch round the player. Nothing placed near the player can dress such a wall, so what
dresses it is the ground's own. The rule is the physics', not an exception for mountains: rain falls on land and not under the sea.
- *The shape* (world.js `RAIN`): a face cut by a collapse (the scar loop of `islandH`) or a deep valley's side (`vlyCut`, over `RAIN.wall` m tall) has
  three sizes of ridge and groove down it (`rainCut`: ~1,100, 300 and 90 m apart, uneven, wandering), the rim biting back at each groove's head and a cone
  of debris at its mouth, and a profile steep at the rim and lying out at the foot (`rainFace`). It comes in by the ground's height over the sea
  (`RAIN.h`), the scar's age (`RAIN.age`) and how wet its side is (`RAIN.dry`); under the sea a scar is v11.394's. The outline of a scar in air
  wanders along its own length (`scarWan`), so the face does not fold; the ground is only ever lowered, within the scar's own depth, so the region's bound tables hold.
- *The layers* (scene.js `ROCK_L`): a shield is thousands of flows, seen edge on in a wall. Bands 9, 37 and 131 m thick by the height of the pixel, some with a
  clinker-red top, wandering, coming and going in patches, on bare ground steeper than ~45°; each size fades before a pixel spans it. The one
  piece of GLSL is in the cells', the regions' and the horizon's ground, and a cell weighs it by the far mesh's normal (`aFarN`), so there is no hand-over to see.
- *Far off* the horizon's lattice is 100 m (200 on low): a quad on a face steeper than 45° whose middle is off by over 15 m is drawn 4×4 (`HZ_SHORE.rise`, `wall`), as the shore is.

## Contact

`physics.js`, since v9 — what the person asked for as "proper collisions with all objects, everything moves when
interacted with, tentacles that wrap around prey physically, hitboxes based on actual contact, and landing on a lily pad".
Five pieces.

**Colliders.** Five kinds in the cell hash: spheres (cups, burrs, tulips, scrub), capsules
(towers, chimneys, the lantern trunk — `col` on the `FLORA` entry, local units, through the instance matrix:
capsule radii scale with the xz scale, spheres with the mean), ellipsoids (fans: the unit sphere through an affine map),
**rocks** — every dodecahedron in the game: boulders, bigrocks, and every lump of every crag, tor, ledge and both arches,
as *the dodecahedron's own twelve faces* through the lump's full affine world transform (`rockLump` keeps each lump's
circumradius, stretch and tilt; `addLumps` composes it with the instance matrix; `addRock` turns the twelve unit normals
`DN` into world planes through the inverse transpose, offset by the inradius 0.7947; a body of radius `pad` inside all
twelve planes leaves along the least-penetrated one, its velocity clipped against that normal — exact for a convex solid,
and every rock here is one) — and **pads** (every pad of every raft: a horizontal disc of half-thickness `h` that rides
`waveH` at the raft's origin and dips by its raft's `aDip`). History, because the person hit each stage: v9 gave rocks
spheres of their *shortest* axis (as the crags always had) — a stretched lump was open along 46% of its long side;
v9.1's ellipsoids closed that but a dodecahedron's vertices stand 26% past its inradius, so "half my fishy body" fitted
into a corner; v9.2's planes are the rock. Tested against the solid's own vertices (every world plane passes through five
of them) and 1000 interior points. **A body is a capsule** (`bodyPush`): the centre with its radius, then the nose and the
tail (`len` along the facing, radius `rn`) pushed out and carrying the body — the player at `0.7·size`/0.9/0.5, a
creature at `0.75·size`/`0.35·size`/`0.28·size` — so a finback can't park its snout in a rock either. Decided without
asking: **flora is either rigid or soft.** Rigid blocks; soft (kelp, grass, tussock, bladders, raft tendrils, whips)
never blocks — it bends out of your way (the bend, below). Fans ("the little triangles in the shallows") were soft in v9
and read as nothing; they are rigid and solid now. Kelp stalks are soft on purpose: bumping into 1400 stipes a cell on the
floor would be a wall; if a rigid kelp base is wanted, a `col` capsule on the `kelp` entry does it.

**Pads.** A body whose centre is above a pad's centre and whose underside is no more than `2h+0.5r` below the top is set
down on it (`lastPad`), also from up to 0.45 above (so it sticks to a pad rising on the swell); a body deeper than that at
the rim is pushed out sideways (the rim is a wall — you get onto a pad from above, by porpoising or flopping, not by
swimming into it); a body whose centre is under the pad is kept under it. On a pad the player is `grounded` and dry, so
the strand rules apply: it lies there and flops when pushed, and a flop off the edge is a splash. Creatures too (a fish
that jumps onto a raft flops until it is off). Each raft instance dips under load — spring 60, damping 7, target
`0.6/r` for the player (a 1.5-unit pad sinks 0.4, a 30-unit raft3 pad 0.03) — through a per-cell clone of the raft
geometry with an instanced `aDip` attribute the bob shader subtracts. The camera ignores pads.

**Hitboxes.** Every builder returns `hit`: capsules in the creature's own frame (the mantle, the shell, the tail, the
bell). **No capsule past the nose (v11.54):** `compile` clamps every capsule's nose end at `F.nose − r` — measured against the real hulls,
every lathe's capsule (the cores' formulas and the kept hand lists alike) ended 0.5–0.7 of a body unit past the frame's nose, 2 m at the
ridge's scale, so bodies touched before a mouth arrived and a hold's rope stopped that far off the jaws; the tail end is left alone. Each
capsule knows its owner part (`hitOwn`) and its covering (`b.cover`, DESIGN Combat). Each frame the creatures within 90 of the player and the player get them in world space (`worldShapes`), plus
`chainW`, the live segments of their arms. `resolveBodies` pushes touching bodies apart along the closest points of
their capsules (Ericson's segment–segment), the lighter one moving more (mass = size³, the player's clade `mass`, a
sitting lurker 10⁶ — it is wedged in its rock), and kills the closing velocity. The player is then kept out of every arm
and tail segment near it (`sphereOutOf`, one-way: the arms are simulated against the player's body from their side, so
the two meet in the middle). The old `collide()` — a sphere of `size*0.42+1` — is gone, and with it the rule that
`reach` must exceed it: a bite lands when `reach` is more than the two bodies' contact distance. **v11.31.1:** it almost never was.
Measured off the same `hit` capsules (`bodyExt`: `hitN`, how far the shape reaches forward of the origin; `hitB`, how far it reaches
in any direction), 45 of the 58 predator/prey pairs in DEFS had a `reach` under `hitN(biter) + hitB(prey)` — basker 4.6 against 8.1
to the player, abyssal 10 against 14, crusher 4.2 against 7.6, arrow 0.9 against 1.3 of a darter. With `resolveBodies` holding the
capsules apart, those hunters could not bite what was directly ahead: a basker on a grazer had to blow past and take it alongside its
mid-body (the first bite landed at a centre gap of 4.4, not the 8.6 its jaws are at), and off screen, where no bodies push apart, the
same bite landed at once. The DEFS numbers stay what they are — an animal's own reach — and the bite test now asks for
`reachOf(c,tg) = max(reach, hitN + hitB + BITE_M)`, `BITE_M` 0.3 m, at every site that measured against `reach`: the chase bite, the
strike's bite and its trigger range, the trap's strike, the lurker's lunge, the coil's ram, the drifters' sting, feeding at a carcass,
and the player's own grab and bite target (`playerTarget`). The arms' reach is `armReach` (`max(reach·k, reachOf) + prey·0.5`), never
narrower than it was.

**A rigid part in a group** (v11.80.1) cannot lag the way a chain does, so its builder swings it at its root from the body's own eased turn rate and acceleration (`fx.js bodyPose` keeps `o.turnV`/`o.accV`; the anim's state carries them as `st.turn`/`st.acc`). The frontal combs do it by `COMB_LAG` (0.22 rad per rad/s of turn, 0.05 per m/s², stop 0.5 rad — 15° behind through a 1.2 rad/s curve, about where the chains sit at that turn). The spears, the claws and the tread's feeding plates do not yet.

**Chains** (`makeChain/simChain`, the rigs `makeRig/rigSkin/stepRigs`; `parts.js` `armRing/ringPose/tailPose`). Every
arm ring (soft-arm, coilshell, the great, ortho, arrow, the veil's skirt), the lurker's eight floor-arms, the eel's whole
body and the jelly's tentacles are chains of `n` segments from a root welded to the creature. Each frame the creature's
`anim` writes the *rest* points (the old swim pose: `ringPose` is `animArms` as points, `tailPose` a `chain`'s nested
yaws; the eel's since v11.507 `lkPose`, longback.js: each joint keeps the bend the head made, and it goes down the body as the body goes forward) and `stepRigs` runs position-based dynamics: a spring to the rest (`ks`, 50 for arms, 130 for the eel, 14 for the
jelly), drag measured against the rest's own motion *except* `SWAY` (0.5) of the part that is not the body's own travel (v11.80: the body's translation is carried whole, so a steady swim carries the arms with it and a squid swimming arms-first does not stream backwards, but the body turning under them and the stroke moving them are water they push — a tip sits damp/ks × SWAY × that speed, 0.09 s of it, behind its rest for as long as a curve lasts: the finback's petals 0.11–0.23 m through a 69°/s curve against 0.07 cruising. The body's travel is read off the frame's origin, `o.rigO`, not `o.vel` — they need not agree). **A held ring (v11.93.2):** the body's *change* of travel reaches a chain only through that relaxation (`damp`, 9/s) and the spring, so a point lags a steady acceleration by about a/ks — 0.9 m under the soft-arm's squeeze (`jetImp` 10 m/s over `JET_W` 0.18 s, 55 m/s²), and an arm leading into the push cannot lag along its own length: the 1.05 m keel arms (`PLAN242` ±2.9) buckled, the fold walked down the joints and snapped out at the tip (9 m/s in a frame, one run in three by the arms' random stroke phase `c.ph`). `rig.hold` (0..1) is the share of the body's change of velocity (`SIM.dv`, from `o.rigV`; none across a jump or a gap) a rig's chains take whole; the jet style sets it to its pose's ease (closed on the jet, the ring is held together and goes with the body; open, it trails), every other rig leaves it 0. The turn and the stroke still lag by `SWAY`. Then the steps: the segment lengths kept from
the root outward (two passes), a joint limit (`cosMax`, 0.55) so nothing folds on itself — **a ramp since v10.8** (`JOINT_SOFT`
0.2 in cos: the point is eased toward the straight continuation from 41°, half-way a pass at 57°; the hard threshold snapped an
arm past it and flung the coil's short arms on every deceleration, since an arm leads a slowing body by `a/ks`) — then contact:
the ground, the solids (`solidPush` per point) and the body shapes it was given (its own at 85%, the player's, its prey's, its
neighbours'), then the lengths once more and the bodies once more so the last word is the contact's. **Own body, since v10.8:**
the first free point never collides with its own body (it sits where the arm leaves the hull, which the capsule overshoots), and
any other point may sit as deep as its rest point does and no deeper — the coil's, the great's and the watcher's roots sat inside
their capsules and shivered (pushed out, pulled back, every frame). **The cap (v11.481):** no point
moves faster about its root than `CHAIN_V` 40 m/s, whatever moved it — the spring's velocity was capped and what the lengths, the joints and the contact did to
a point was not. A whole body in one skin (the eel's, v11.507) moves no more than `SKIN_V` 8 m/s past the way it swims: against a rock its joints threw its tail about at the full 40. A chain behind its body (`sign` −1, the eel's) takes no grab: its tail had gone for what the eel bit, through its own neck, at up to 155 m/s. **Grab:** a hunter with a rig in
chase and within `armReach` (`reach*1.3 + prey*0.5`, floored by the two bodies' contact since v11.31.1; the lurker in its lunge at 1.6,
the player on a bite, and since v11.31 any arms with a hold —
[Combat](#combat)) has `grab` set; the tips are
drawn toward the prey's centre (8/s, scaled along the arm) with the rest spring at 30%, and the contact with the prey's
capsules is what makes them wrap — a hand closing on a ball. `holding` counts the touching points; a player brushed by
something's arms swims at 80% (`heldT`); held, at the grip's `slow`. One mesh per rig, skinned on the CPU (each vertex keeps its segment and offset; the
segment's frame is its direction, the arm's rest radial as roll reference, parallel-projected) in the creature's frame,
so the arm mesh stays a child of the group and the far-LOD bake, LOD switching and disposal see nothing new. Draw calls
went *down*: eight arm meshes became one. Chains not simulated for 0.25 s (far LOD) or whose root jumped more than 8
units (respawn) snap to the rest pose. Cost headless: ~35 µs a frame for an ortho's eight four-segment arms, ~20 for the
skin, ~20 for its shapes; the readout's `phys` figure is the whole of it plus contact, pads, disturbance and snow.
Buffers are sized for chains of ≤39 points and rigs of ≤160 segments (the veil is 66).

**The bend** (`scene.js` `swayMaterial`, `physics.js` `updateDisturbers`). Every sway material takes twelve disturbers
(`uDistA`: xyz and contact radius; `uDistB`: tail xyz and amplitude; `uDistU`: velocity and flow radius): the player as
a capsule *along its body*, nose to tail (`0.8·size` each way along the facing; v9.1's capsule trailed the velocity, so
plants dodged the tail and not the head), contact radius `1.5+0.4·size`, flow radius `0.9+0.35·size`; a **trail** of up
to six samples dropped every 1.3 units of travel and kept 1.7 s (contact only); and the six creatures nearest the camera
within 70, nose to tail likewise. **A stalk is pushed where the body is, and everything above the push goes with it:**
for each disturber the stalk is read at the body centre's height along it (`pd`, clamped to the plant's height `H·sy`),
the push found there, and applied to the vertex scaled by `min(h/hd, 1)` — full from the contact height up, tapering to
nothing at the root. A fish at the base of a kelp stalk shoves the whole stalk aside from its knee up; a fish that only
brushes past sways it. v9.1 read each vertex at its own height and ramped by height alone (`hb`): the base never moved
and the top only shifted when the body was up there — the person: "the vines don't move at all at the bottom". `strand`
(rafts: a cluster of separate tendrils under one pad) reads each tendril on the vertical through its own vertex instead
of the instance's axis. Two terms. *Contact:* `pd` is pushed out of the capsule by the depth it is inside, times the
amplitude; the trail's amplitude is an impulse response `e^{−2.2τ}cos(4.5τ)` (1 where the player is, zero at 0.35 s,
−0.2 at 0.7 s, gone by 1.7), so a stalk you pass bends round you, recoils past straight behind you and settles. *Flow:*
the water the body pushes — potential flow round a sphere of radius `a` moving at `U`, the same formula the snow follows
(below) — times `KFLOW` 0.45 units per unit of speed, dead by four radii: a plant bends before you reach it, is swept
aside as you pass at 2–3 units, and eases back as the flow fades. The sum is capped at 2.6 and rotated into the
instance's frame. What this still is not: the person's "we might just need a better physics system eventually to get
that right" is fair — it is a bend without inertia or a real spring (only the trail remembers), applied in the vertex
shader; a CPU chain per plant (the arms' system) is the next step if it is ever wanted, at ~1400 stalks a cell it would
have to be for the nearest few dozen only. **The current** (v10.2): every sway instance carries `aCur`, the water's
velocity at its base (`chunks.js makeInstanced` reads `currentOf` for any material with `m.sway`; a fresh geometry clone per
cell, like `aVar`), and the shader adds a static lean downstream: `LEAN` (3.0) × the material's sway amplitude × `k` (the
sway's ~h² profile) × current/`CUR_MAX`, capped at 0.85 of the vertex's height, with the tip dropped by `d²/2h` so the
stalk doesn't stretch; the oscillation amplitude halves at full current (a stalk in a current streams and flutters; the
back-and-forth is surge). Since v10.3 the current it leans to is `aCur + aTide·uTideR` (the tidal stream, [The
surface](#the-surface)), and every upright water material (`cap`: MATG, MATB, MATS, MATM, MATW; the tussock's MATGL is
exempt) folds any vertex above `uTide − 0.45` down to it, keeping 4% of the excess so the folded canopy doesn't z-fight:
a stipe built to the mean surface lies on the water at a low spring instead of standing 4 m into the air. At the fed flank's 0.5 m/s: a 40 m stipe's top leans ~4 m, turf ~0.45 m, a 10 m ladder ~1.5 m; in a
pass at 1.2 m/s, 7.7 / 1.05 / 3.3 m. v10.1 swayed about the vertical: "the plants seem to ignore the current" (the person). The uniform arrays go through `flatten()` in r128, which returns a typed array
as is only if its first element compares as a number — a NaN there would crash the upload, so nothing writes NaN into
them.

**The swarms (v11.84, PLANKTON.md §5, §10, pass 4; creatures_defs.js `DEFS.swarm`, `swarmBuild`, `cropK`; ecology.js `ecoCap`; chunks.js `placeKind`; creatures_ai.js `updateSwarm`, `swarmDepth`, `swarmPig`; atmosphere.js the swarm block).** The grazers of the water column as one thing: a cloud 8–14 m across (`SW_R` by the swarm's draw q), a ledger record like any kind — a `SPAWN` row of 2.5 a cell whose capacity is the envelope × `cropK` of the lit standing stock (world.js `cropAt`: half at 0.5 mg/m³, so 1.7 a cell at the ring, 2.2 on the fed flank, 0.3 in the basin), rates by hand (`r` 0.5, `cycle` 2: size 6 through `bioMass` would breed it like a ridge) — with no body: no geometry (`swarmBuild` an empty group; the LOD, the shadow list and the shared geometry are all empty and fine), no hit capsule (nothing bites it), no push (`ghost` skips `bodyPush`), no orientation. It is placed in the open water over its place (`openY` 10–40 up) with its pigment kind read off the crop there (`swarmPig`: gold on the flank, green in the lagoon). **Its day** (`swarmDepth(floor, dayK, moonL, q)`): the night layer `SW_NIGHT` −28 (−14·q), the day layer `SW_DAY` −380 (−60·q) or the floor + `SW_FLOOR` 6 where the floor comes first (over the shelf the grazers hide near the bottom by day), a full moon holding the night layer `SW_MOON` 45 m deeper (Tethys' moon gives 0.28 of noon: −80 under it), mixed by the sky's `dayK` so the transit rides the dusk and the dawn; the cloud climbs at `SW_RISE` 4 m/s real (a 300 m transit in ~80 s, one game hour), wanders within `home` 90 at `SW_WANDER` 0.35 and is carried by the current. **Drawn by the snow**: the last `SN_SW` (480, a quarter of `PN` on low) points of the snow's buffer are the swarm block; every half second `swAssign` gives `SN_SWP` 80 points each to the `SN_SWN` 6 swarms nearest the camera within `SW_SEE` 160 (`swBlock`: offsets in a flattened cloud, the kind's colour `SW_COL` a shade warmer than the snow's, size `SW_SZ` 1.7×, `pk` 254); in the loop those points relax to their place in the cloud (a slow jitter on `swSeed`) after the same `FLOW` scatter the snow takes, so a body parts them; a block whose swarm is gone parks at the camera. No new material, no new draw call, no points beyond the budget: the snow's own loop runs to `PN_SN`. Seen (`test/render/v84_swarm_beside.png`): a gold cloud at night over the shelf edge beside the kelp, dense against the snow. Headless (`test/plankton.js`): the layers −35 / −393 / −80 under a full moon / the floor over a 40 m shelf; 31 swarms in the loaded cells at the ring. Food since v11.85 (Filter feeding, below): `edible`, so mortal on the ledger; its biomass (`bioMass` 216 t) is `c.flesh`, eaten through, the cloud drawing the share its flesh leaves (`swarmShare`) and the ledger counting it so (`ecoWriteBack`); a swarm the ledger owes a loaded cell forms out of sight whole (`ecoTick` with `placeKind` `off`, no clutch, no juvenile). Not yet: grazing the crop down (the capacity is the crop's; a swarm eating the map would need the map to change).

**Filter feeding (v11.85, PLANKTON.md §11, pass 5; creatures_spec.js `derive.filter`, the `sieve` switch on the `comb` part and the `net` arms; creatures_defs.js `defPhysics`; ecology.js `ecoOf`; creatures_ai.js `FILTER`, `filterIntake`, `filterSeek`, `filterPlayer`, `swarmR`, `swarmShare`, `swarmSpent`, `seeOf`).** A body's sieve is an area off its build: the frontal `combs` (two combs of n segments × seg × the teeth's tl: the comb 13.3 m², the sifter 0.08), a `comb` part marked `sieve` (the rake's plane w × len, or n hanging plates: the ram's 1.2) or a webbed `net` marked `sieve` (the funnel's mouth, π(R + len·wsp/2)²: the veil's 99.8 at s 1.4) or a `tentacles` mouth marked `sieve` (v11.227: the ring held open, half of π(r + 0.8·len)²: the hoop's 32.7 m² at s 4.15; a def's `gape` opens it, `st.strike` on, only within a swarm's radius, so it is seen shut outside the cloud); with the square of the scale, and 0 on a body with none. The switch is the creator's, not the geometry's: the hingeshells' mouth combs rake the floor (the tread, the cinder, the wedge, the plough, the lash's) and the pall's net catches in the dark below the chemocline, where no swarm is — a geometric rule made every one of them a hunter of swarms on paper and would have starved the pall. **On the ledger** a kind with any sieve has the swarm on its prey (`ecoOf`, never on `DEFS.prey`: nothing chases, holds or bites a swarm, which has no capsule) and is a hunter — the type-III response, the condition, starvation, `ke`; the swarm is `edible` and so mortal, breeding at its hand `r` 0.5 toward the crop's capacity and taken by biomass share. The 120-day census: the swarms at 17,064 of 19,549; the sifter 19,737 → 20,965, the comb 237 → 288, the ram 160 → 205; nothing under a fifth. (The veil at hp 1e9 is still immortal on the paper and sits at `ke`, the capacity its swarms allow.) **Live**, the intake a second is `FILTER.eff` 0.35 × the sieve × the water through it (the body's speed, floored at the combs' own sweep `FILTER.sweep` 1 m/s) × the swarm's density (`c.flesh` — `bioMass` 216 t at full — over the cloud's volume, 4/3·π·R³ × 0.45 flattened, R `swarmR` 8–14 by q), capped by what the stomach has room for and what the swarm has left; off the stomach over the kind's meal as a kill's is, off the swarm's flesh, and a brooding ringmouth takes nothing (`feeds`). A starving veil hanging still in a full swarm is fed in ~45 s and takes half of it; the density falls with the flesh, so the tail is exponential — under a starving veil the last of a swarm takes ~140 s more — and at `FILTER.spent` 8% of its biomass the swarm disperses (`swarmSpent`: the ledger debited, `POP.eaten`). The snow draws the share of a swarm's points its flesh leaves (atmosphere.js, `swarmShare`), so the cloud thins as it is worked through; `ecoWriteBack` counts a half-eaten swarm as half. **The seek**: a filter feeder past `ECO.hungry` looks for the nearest swarm within `seeOf` — `FILTER.see` 120 + its `home` (the veil 320, the comb and the ram 300, a sifter school 150; a cloud tens of metres across is found from further than a fish is) — every `FILTER.scan` 0.5 s, swims to it at its cruise, circles inside at 0.7 of that through wander points in the cloud (`filterSeek`, state `filter`), and lets it go fed to `FILTER.full` 0.06 or when it is spent; the wander role (the veil, the comb) and the ram's idle between hunts go through it, and the wander role runs `hungerTick` now when it has a sieve. A sifter school moves as one: `updateSchools` reads the members' mean hunger, takes the swarm as the school's target and, feeding in it, as its home, so the ribbons follow the layer's day; each member takes its own intake (`updateBoid`). A swarm the ledger owes a loaded cell forms out of sight, whole (`ecoTick` through `placeKind` with `off`; no clutch, no juvenile — `juvDef` has no spec to scale). The player: see The player, The stomach. `test/plankton.js` has the numbers; `test/live.js` tables the filter feeders with the hunters (a swarm as a meal, `filter` as hunting). Costs: a scan every half second over the creatures for the swarms per hungry filter feeder or school, the intake a distance check a frame.

**The snow off the field (v11.82, PLANKTON.md §9, pass 2).** The `live` kind's weight is the plankton field's crop at the point: `snowSeed` caches
the maps' texel (`wmBloom`: the two crops, X, the floor — `pf` slots 6–9) and `snCrop` runs world.js `bloomC` on it at the point's height, so the
ring, the lee, the fed flank, the deep maximum at 95 and the thermocline's pile appear in the snow with no noise function: weight = 0.12 × a
floor of the finest debris in lit water + 0.9 × C/(C + `SN_CK` 0.6) × (1 + 0.5 × the thermocline's Gaussian). Its colour is the mix of the three
kinds' crops there (`SN_PIG`: green 0.70/0.86/0.62, gold 0.86/0.78/0.48, red 0.78/0.62/0.68) blended from `SN_PALE` by C/(C+0.5), so the shelf's
snow is greenish, the flank's warm, the deep maximum's plum-grey and poor water's pale; subtle by design ("a tiny bit more colour variation").
The **chain** kind (`SN_K[5]`, 0.5 size, 1.2 cm/s): a leader drawn at `SN_CHW` 0.12 of the live weight seeds one or two followers 28 cm apart
along a random direction (`snL` their leader; the followers share its look, fall and eddy phase, are never refreshed on their own, and re-roll
when the leader leaves the box, parks or changes kind — `snFree`, and a per-frame check for an orphan). Points are square, so this is the
only two-pixel thing without a texture fetch. Headless at the ring: live 59%, floc 21%, chain 20%; at the deep maximum the live weight 0.43
against 0.10 at 140 in the same column; the loop 0.25 ms a frame. Two knobs: `SN_CK` (how much crop fills the count), `SN_CHW` (the chains'
share; 0.4 gave a box that was 42% chains, since each leader brings 1.5 followers).

**The snow** (`atmosphere.js` `updatePlankton`, `snowW`, `snowSeed`, `SN_K`; `physics.js` `flowAt/FLOW`). Since v11.24 the snow is what
the column holds where the camera is, not one even cloud. Five kinds, each with a source, a sink and a size, and every point one of
them or *parked* (at the camera, clipped) where the water is sparse — so `Q.snow` points (1800 / 1000) are spent where the snow is:

| kind | what | where (the weight, `snowW`) | size | settles |
|---|---|---|---|---|
| live | the lit layer's own life and its finest debris, greenish-pale | `(0.35+0.65·nut)·(0.7·e^{−d/40} + 0.75·gauss((y+62)/9))` — the top and a chlorophyll maximum on the thermocline | 0.5 | 0.5 cm/s |
| floc | the aggregates: dead cells, mucus, pellets, grey-white to brown with depth, rust in the 25 m over the chemocline, milky in the plate | `(0.4+0.6·nut)(1+1.2·canopy)·[form·Martin + 0.9·gauss((y+64)/6) + 1.6·gauss((y+450)/7)]·0.9`, form = smooth(4,45,d), Martin = (max(d,90)/90)^−0.86; gone below −465 | 1.0 | 2 cm/s (×0.6–1.4 by size) |
| silt | the bed lifted, the colour of the bed (olivine sand, grey-brown mud, dark at a vent) | `(1−sub)·[expo·(0.35+0.65·chop)·(0.3+0.7·e^{−hf/12}) + (0.15+0.85·flow)·(1.2·e^{−hf/6}+0.4·e^{−hf/30}) + 0.4·shel·e^{−hf/10}]·(1+0.5·heat)` — the surf's column, the nepheloid layer over any mud, the lagoon's fines | 0.6 | 5 cm/s |
| bubble | breakers and whitecaps, rain on the surface; white | `max(expo·(0.3+0.7·chop), 0.25·smooth(0.45,1,chop))·e^{−d/2.2} + 0.35·rain·e^{−d/1.2}` | 0.55 | rises 28 cm/s |
| black | iron sulfide flakes under a basin's chemocline (`SN_CH`, the camera's column, world.js `chemoAt`; none round ours since v11.96) (the water is ferrous and sulfidic); the plume's sulfide grains at a vent, 30% white | `0.45·smooth(−448,−464,y) + 1.3·heat·e^{−hf/70}` | 1.35 | 0.6 cm/s |

**The particles are square, on purpose** (the person, 13 Sep 2026): an untextured `PointsMaterial` writes the whole quad, and
rounding them would cost *more* — a texture fetch per fragment for a sprite, or a distance test and a `discard`. They read as blocky
at 0.07–0.19 m (`pm.size` 0.14 × `SN_K[i].sz`) and that suits the flat-shaded art. Not a performance question either way.

`d` is depth under the tide, `hf` height over the floor, the fields the point's own (cached: `pf`, `ph`). A point re-rolls when it wraps
the 60 m box and at its refresh (one in 64 a frame, `SN_REF`): the fields, the floor and the canopy re-read where it is, the kind
re-drawn from the weights there — kept (velocity, look, no pop) if it draws the same kind — or parked with probability `1 − W/SN_W0`
(0.9), so the live share of the count tracks the water's density: ~100% in the thermocline's layer (W 2.5), 77% in the plate, 20–30% in
the mid-deep, 50% under the chemocline (fewer, bigger, black). Alpha is `min(1, w·SN_GAIN)` (3.0), set at the refresh (it moves as slowly
as the point sinks), zeroed between refreshes if the point leaves the water or enters the floor. A camera jump of more than 30 m reseeds
the whole cloud at once. The column, per frame: settling slowed 75% at the thermocline (−64, ±5) and 80% at the chemocline (±6) — the
density steps hold particles up, which is why thin layers exist — and lifted at 0.12·heat·e^{−hf/45} by a vent field's convection;
turbulence `0.22·smooth(75,25,d)·(0.35+0.65·wind) + 0.15·flow·e^{−hf/5} + 0.2·heat·e^{−hf/40}` as an eddy per point (two trig, none
in still water); the two longest waves' orbital velocity (`A·ω·e^{−kd}`, u along the wave in phase with the crest, w a quarter behind:
the snow circles under a passing swell, and its Stokes drift downwind falls out of the integration) in the top 15 m; the current at
the camera; and the flow round bodies as before: each point carries a velocity that relaxes (8/s) to the flow of the nearest bodies
and decays (2.5/s) after they have gone — potential flow round a moving sphere, `a³/(2r³)·(3(U·r̂)r̂ − U)`, pushed aside ahead, drawn
in behind, dead by four radii, plus a skin layer dragged along at `0.6·U·e^{−(r−a)/0.35a}`, the wake. Bodies: the player
(`a = 0.9+0.35·size`) and up to five moving creatures within 40 of the camera (`a = 0.45·size+0.3`). Points inside a body are pushed out.
Fall rates are ~10× reality (real aggregates: 50–200 m a day, motionless to a swimmer; the old 8 cm/s was 7 km a day and read as a
snowfall); the point is that the deep's flakes visibly fall slower than the shallows' silt.
Drawn as one `Points` with a per-point colour (the particle's own), size and alpha (`aSz`), patched into r128's points chunks by
`onBeforeCompile` (five replacements, `ptsLit`, shared with the debris and the blood; a miss warns and the snow is lit by the ambient alone).
**The light on it is the world's where each point is** (v11.236, `snowLight`; the person, 25 Nov 2026: *"an effect that is part of the world and is
only as bright as its surroundings"*): the terms the ground takes there × `SN_ALB` 0.74 (a flake against a surface of its own colour facing every
light) — the hemisphere's two colours averaged × its intensity (the material colour), the sun (the moon at night) × the daylight at the point's own
depth by channel (`DL_GLSL` × `SPEC_DOWN`, the ground's sun-by-depth), the own light by r128's falloff `(1 − r/40)²` and the pool's lights (the
bacteria, the pall, the lures, a carcass's glow) by the same over each one's distance; the opacity `SN_OP` 0.6, the flake's own, not the light's.
`SN_ALB` keeps the weed forest at 8 m at noon as it was. To v11.233 the material colour was `lerp((0.45,0.75,0.95), 1, df)` and the opacity
0.6·(0.45+0.55·df), df the daylight at the player's depth × the sky's: a floor that lit the snow at 45–95% of noon with no light at all, which the eye's
gain (×4 in the dark) raised again — 12 levels of 255 over a veil of 1 at 480 m by day, 23 at a moonlit midnight in the shallows; and the own light
was `I·1.6/(0.5+d²)` (3.2× the ground's at the lamp, a twentieth of it at 10 m). `test/snow.js` holds every drawn point under the ground's light
there × `SN_ALB` at six places and times. Points fade within 2 m of the camera and cap at 24 px. Headless cost 0.33 ms
a frame moving through the shelf forest in the sandbox against 0.17 for the old cloud (1800 points against 1400; the refresh and the
swell's trig are the rest); `test/snow.js` prints the kinds' mix at twelve sites down the column and checks the layering.
Known: the chimney landmark sits at raw angle 2.60 and the `heat` field (the warped angle) at 2.66–2.7, so the chimney's own water has
no heat and no vent snow — the fissure field 60 m east of it does. Open, the person's: the fall-rate compromise. (The black flakes outside the
torch and the moon's light on the snow at night were answered by the rule of v11.236: dark where the world is dark, lit by the moon as the ground is.)

## Combat

`combat.js`, v11.31 — the person's ask: the physical mechanics must be the combat mechanics; look at how real animals hunt; grabbing as
the core; the player grabs and bites as separate actions; blood; a realistic outcome, losing included. Before this a bite was a number
subtracted when two centres came within `reach` — the bodies had shapes and contact and the fight ignored them.

**What is real.** Aquatic predators do one of two things: swallow whole (gape-limited: most fish, a suction feeder) or take hold and
dismember (a cephalopod pulls prey to the beak; morays, crocodiles and orcas hold and shake; a mantis shrimp strikes then holds;
Anomalocaris's appendages fed a plate mouth). Bite-and-release is the exception (white sharks on seals: one bite, let it bleed, come
back — avoiding a struggle with something that can hurt you), and it is a mass-ratio strategy. So:

**A fight is a hold.** Every compiled body has a **grip** (`compile` derives it from the parts: `b.grip = {kind, at}`): slowbloods `jaw`
at the mouth ring; ringmouths `arms` at the beak (the arms close on it — the chain grab that already existed, `c.grab`); hingeshells
`claws` at the weapon (claws, spears, fold, whips; half its reach forward) or the plate mouth as a clamp if none. A rasp, a slit, a peck,
or no mouth: no grip (the drifters sting as before; the picker pecks carrion). A hunter that reaches its prey (`landBite` → `combatBite`)
no longer deals damage: **forage (hp ≤ 1) dies at the touch as before; anything that can fight is taken hold of.** The hold is a rope
between the grip's world point and a point on the held body's own hit capsule (the nearest axis point at the grab, kept in the held's
frame — **v11.31.1:** `freshShapes` rebuilds both bodies' capsules first if they are not this frame's, since `worldShapes` runs only
within 90 m of the player and a hold taken further off anchored the rope where that body last was, tens of metres from it), solved
every frame after `resolveBodies`, mass-weighted (a sitting lurker at 10⁶ pins you; a grazer drags the player): the
separating velocity along the rope is removed, the two velocities are pulled together at `HOLD_DRAG` 3/s, and the rope shortens at
`close` m/s until the bodies touch — then it is as long as the contact leaves it (`cWith`, set in `resolveBodies`), so the rope and the
push-apart never fight. A holder's speed is capped at 0.35 of its cruise while the hold stands (its AI still asks for the prey it has;
without the cap it ploughed off at full speed with the prey pushed ahead of it).

**The struggle.** The held one's steering is untouched — the grazer keeps fleeing, the player keeps swimming — and the velocity the rope
strips off it each frame is a force on the grip (`F = m_held·Δv/dt`, filtered at 5/s; **v11.31.1:** `updateHolds` returns on a frame of
no time — two rAF in the same millisecond divided by zero, and one NaN in `load` was a NaN rope for good; the guard `simChain` already had). A grip's strength is `GRIP.k · m_holder^(2/3)`
(muscle scales with cross-section; the player's clade multiplies it: `PLAYER_GRIP` soft 1.2, fin 1.0, coil 0.6). `pull` grows at
`load/str − 0.5` per second and the hold breaks past 1: a struggle at half the grip's strength never breaks it, at the strength in two
seconds, at twice it in under one. A bite on what holds you adds 0.35. A hold also ends when the holder's AI drops its target (the ink,
the stun, boredom at a withdrawn shell, a lost chase — **the AI still decides whom it wants; this decides what having it means**), when
either dies, or when something moves one of them (a respawn, a cell line: rope stretched by 3 m). Three one-line AI touches: the chase
clock (`ECO_CHASE`) stops while holding; the lurker and the trap keep their target while they have hold of it (the lurker drags its prey
home to the den and eats it there, which is what an octopus does).

**The states (v11.55, COMBAT.md pass 2). There are no hit points.** A fight asks three questions of the two builds. **Gape:** a slowblood
swallows a body whose widest capsule is under its mouth's radius × `GAPE_K` 1.15 (`swallows`; the player too — the finback's death); ringmouths
and hingeshells take forage in pieces at the touch by mass (`WHOLE`). **Pin:** a hold kept `PIN.t` 2.5 s × (m_held/m_holder)^0.6 (0.3..3) with
the struggle under `PIN.pull` 0.5 is a pin; a paralysed body is pinned at once; past 95 m (no rope, no struggle) the pin clock alone resolves
the fight. **The placed act** by the edge's verdict where the hold is (`placedAct`, `killBy`): `yes`/`nape` — opened (cut), skewered (point),
crushed (crush), bitten at the nerve cord (beak), dismembered (claws, shred); `thrash` — the next bite on the clock tears the piece out; `joint`,
`time`, `no` — the hunter lets go and looks elsewhere (`PIN.bored` 8 s). The player's hold acts on its bite (`playerBite`): pinned and through, the
bite kills; plain petals on a hide only tear. **Bites in the hold** on the hold's clock (`GRIP.cd`) are wounds: no number lands; the body bleeds
for its clade's clotting time (`BLEED_T`: ringmouths 6 s, slowbloods 14, hingeshells 3, drifters 4; a second bite restarts the clock), swims at
`WOUND_SLOW` 0.8 while it bleeds (`slowOf`: creatures through `seek`, the player through its speed), trickles, and never dies of it. A jaw still
lets go after a bite on prey heavier than `HOLD_BIG` 0.6 of itself. A hunter or ambusher bitten `FLEE.n` 3 times by the player (decaying by one
every 8 s) leaves. **The chemistry** (§3b): `venom` on `DEFS`/`CLADES` — `paralyse` (the lurker 7 s, the coilshell player 5 s; against slowbloods
and ringmouths) rides the holder's first bite in the hold: steering off, sinking, no ability, pinned at once; `sting` (the basker, the grazer:
spined) puts a jaw or arms off them after `STING.t` 0.45 s, at half speed for 6 s, 6 s before hunting again, only under `STING.mass` 4 × the
spined body's mass. **The trail, the miss, the poison (v11.56, pass 4).** A hungry hunter's scan takes a bleeding body on its prey list within `SMELL_R` 90 m as
its chase, past its `detect`, and keeps it while it bleeds (`findBleeding`, `bleeding`). **The miss rule** (`MISS`): a chasing hunter in reach
commits — `lungeC` = `t` 0.25 s, `st.strike` 1 (the mouth opens: the tell), the prey's position and the line to it kept (`commitAt`) — and the bite
lands when the clock runs out if the prey is within `range` 1.15 × reach and has moved under `k` 0.8 of its width across that line (`dodged`;
running away is the reach's business), else the jaws close on water (`missed`: `cool` 1.5 bite cooldowns, a snap, the player's fov kicked).
Strikers and the trap commit at the strike's start with its `dur` as the window (`missWin` scales by dur/t), the lurker's lunge as a chaser,
lasting out the commit; `dropTarget` forgets a commit. Seen 15 Sep 2026: a finback at sprint turning 90° at the tell is missed 4 of 5 at k
0.8 (caught 4 of 5 at 1.0), turning before the tell missed 5 of 5. **Injuries in the save** (save.js `injuriesLoad`): `arms`, `regrow`
(absolute world-clock times), `bleed`. **The poison** (`POISON`, `poisonTick` every 2 s per hingeshell): below `deep` −440 or where the field's
heat is over 0.45, `c.poison` loads to 1 in `load` 0.4 game days and clears in `clear` 3; a kill or a carcass over `min` 0.35 sickens the eater
(`sicken`: `sickT` `t` 45 s, `slow` 0.5, its cool held so it hunts nothing; the player slowed, the hurt flash) instead of feeding it; `DEFS.immune`
(the abyssal) eats it whole. **The wound as a spec edit (v11.57, pass 3).** The first wound copies the filled spec to the body (`liveSpec`); a lost part is `lost` on it and
`rederive` runs the calculator on the live build against the whole one: `speedK` (floored at `LOSE.floor` 0.2) into `slowOf`, `turnK` into the
turn rates; a dropped arm edits the arm count (`armsLive`). A hold on a capsule a part owns (`b.hitOwn`; the slowbloods' tail capsules are
`own: 'tail'`; a tail or a fin is skin) takes the part when the edge is through (`actOn` → `losePart`: the part's `r.nodes` hidden, a burst of
blood and a bleed, the holder let go with its mouthful — `LOSE.cool` 4 s, `meal` 0.15; a hunter that loses a part flees `LOSE.flee` 12 s);
a gape swallows from the body only. A dropped arm keeps `RIG_STUMP` 1 segment and the rest grow back with `c.grow` (`regrowTick`, the first
gone the first back); a tail never regrows. The commit coasts (`c.vel × (1−3·dt)`) so the bite lands where aimed. The far bake is shared per
kind, so a lost part shows again past `lodNear`. **Autotomy** (automatic): a ringmouth about to be pinned by a jaw or claws drops the held arm (`c.gone`: the chain's frames
collapse to its base in `rigSkin`), the hold goes with it, the holder keeps it (`AUTOTOMY.cool` 6 s), the arm regrows in `AUTOTOMY.regrow` 5
game days, never the last `keep` 2. **Death ends the slot's animal** (save.js `slotDeath`): the cause on the slot and on the life; since v11.69
you continue as the nearest living child ([The player](#the-player), the line), and with none the menu comes back from the spot with the cause and "no young: the line ends" as its note, the slot ended. `GRIP.first/bite/bleed` are a bite's size for the blood and the
debris now. On paper (`test/combat.js`): the eel pins the finback 0.73 s after the hold and tears it open at 1.6 s; the crusher, stone,
basker, ridge and abyssal swallow it 0.7 s into the hold; the sickle skewers it; the lurker and the ortho bite the nerve cord; the trap and
the hook let go.

| kind | k | cd | first | bite | bleed | close | slow | shake |
|---|---|---|---|---|---|---|---|---|
| jaw | 16 | 1.5 | 0.7 | 0.7 | 0.4 | 2.0 | 0.75 | 2.5 |
| arms | 16 | 0.9 | 0 | 0.45 | 0.25 | 1.5 | 0.55 | 0.8 |
| claws | 24 | 0.7 | 0.8 | 0.3 | 0.3 | 1.2 | 0.7 | 1.2 |

**The player.** Right mouse or **r**, held, is the grab: the clade's grip takes hold of the nearest live thing within the bite's reach
ahead and keeps it while the key is down (`playerGrab`; `P.hold`); let go and it goes. Forage small enough to eat (`WHOLE_P` 0.25 of
your mass: arrows, needles, rasps, scuttles; not a picker) is not grabbed — the bite gulps it as before. The finback's clamp bites
(half its `first`); the soft-arm's and coilshell's arms wrap (`P.grab`). Click is the bite (`playerBite`): a gulp, **a mouthful of a
carcass** (new: `flesh −= size·0.5`, heals 6 per unit — you eat what you kill, and what others killed), or a wound — ×1.5 as a tear on what
you hold. Held, you swim at `slow` (`P.heldK`) and the rope does the rest: you drag a darter, a grazer drags you, a ridge holds you
where it is. The mouth stays open on what is held (`st.strike` to the player's anim). Touch: a finger held still on the right side.

**Blood** (`bloodBurst`, `updateBlood`): one pooled point cloud (`BL_N` 480 / 240) through the snow's points patch (a size and an alpha
per point, lit by the snow's light and the player's torch), the clade's colour — copper grey-blue, iron red-brown, vanadium straw
(PLANET, blood) — drifting with the current and the flow round the bodies (`flowAt`), spreading, sinking a little, gone in 2.5–4.5 s;
a puff at every wound, a trickle from a bleeding body at its last wound; none above the water. On the effects list as `blood`.

**Letting go.** `dropTarget(c, cool)` (creatures_ai.js) is the one routine that ends a pursuit: target, `grab`, the hold, `bored`, the
tell and strike clocks, the face, the chase clock, and back to wander (an ambusher to `return`, a feeder and a sitter left alone). The
ink, the finback's pulse, the player's death, a lost chase and a kill each cleared a different subset before v11.31.1, and the one they
all missed was `c.grab` — a rigged hunter's arms went on reaching for the player from wander.

**The edge and the covering (v11.54, COMBAT.md §2 — pass 1 of injury as states).** Every compiled body has an **edge** beside its grip —
the weapon's if it has one (spears `point`; claws, fold, whips `claws`; ram `ram`), else the mouth's: `beak`, `rasp`, the hingeshells'
mouthparts `shred`, the slowbloods' petals by the `mouth:tentacles` (or, v11.257, `mouth:hole`) param `edge` (`hold` default; `cut` ridge, abyssal, eel, basker; `point`
needle; `crush` crusher) — and a **covering** per hit capsule by clade (ringmouths skin; slowbloods hide, plate under `plates`; hingeshells
plate, shell under the big valves; drifters skin; a shell part's capsule shell; a spec's own hit list puts the shell first), plus `gape`, the
mouth's radius at the world scale. `EDGE` (combat.js) is edge × covering → `yes` / `nape` / `joint` / `thrash` / `time` / `no`. A hold
records the capsule it took (`bodyPointNear` sets `bpIdx`), the covering and the verdict (`h.ci`, `h.edge`, `h.cover`, `h.thru`); the
readout's hold line shows them. **Nothing acts on the verdict yet** — pass 2 replaces the numbers with the states. `test/combat.js` §12 prints the
matrix (every hunter at contact behind each of its prey, the player as all three clades) and fails if a grip is over a metre off the body it
would hold; its findings are COMBAT.md §7.

**The wound and the blood (v11.91, COMBAT.md §10 pass A).** The person's eight points after hours as the finback (§10's table: blood with no
damage, blood not by the injury, no bleeding out, the hunter leaving after a tail, the petals' point, the orbit) — A is the first three. **One
mass**: `kgOfBody` (combat.js) is derive's mass × 1000, kilograms, per kind once and by the body's scale; `c.mass`/`c.mass0` and `player.mass`
carry it (the finback 1770 kg, the eel 780 since v11.507 and 2650 before, the ridge 45,450); `bodyMass` is the ledger's unit only. `GRIP.k` is N per kg^(2/3): jaw 90, arms
70, claws 130. **Every bite in a hold is the edge on the body** (`biteOn` → `cutAt`): the verdict (`EDGE`) says whether the covering opens at
all — not, a **bruise** (`bruise`: felt, no blood); through, the geometry: ρ = `EDGE_RHO[edge]` × the gape (cut 0.8, crush 1, beak 1, claws 1,
shred 0.7, rasp 1, point 0.35 — a point's depth is the needle's petals or the spears' length, `pointDepth`) against the struck capsule's r. A
limb (`hitOwn`) is **severed** at ρ ≥ `SEVER` 0.7 r (`losePart` returns its share of the body: the biter's food); the trunk is **opened to the
vitals** when ρ (or the point's depth) ≥ `VITAL.core` 0.75 r along the front 60% of the capsule (`front` 0.4 from the tail end) or ≥ `VITAL.nape`
0.3 r at the nape (`nape0`–`nape1` 0.55–0.8 of the capsule, the biter's mouth over `napeY` 0.25 r above the axis — the hold point is on the axis,
so the side is the mouth's); arms that have pinned a body bite at the nape wherever they hold (`atNape`); else a **wound** (`openWound`) of area
(ρ/r_trunk)² and the piece is eaten (`pieceShare`: (4/3)πρ³ × 1.05 t/m³ over the body, capped 0.3; `feedPiece`: its share of the body's food
over the eater's meal), and past `TORN` 0.25 of the body taken the body is dead, torn apart. The clamp of a jaw or claws is the first bite;
the arms only take hold. `placedAct` at the pin: the gape swallows; the nape's and the thrash's verdicts are the next bite's (`h.placed`); `yes`
has nothing to place; nothing, `PIN.bored`. `afterBite`: a severed limb releases the hold, the biter has `LOSE.cool` 4 s with the mouthful and
**keeps its target while hungry** (`ECO.hungry`). **Blood** (`BLOOD`): `vol` by clade (ringmouths 0.06, slowbloods 0.04, hingeshells 0.20,
drifters 0.02 of the mass); a wound's rate q₀ = `k` 0.05 × area × `vessel` (trunk 1, head 1.2, root 1.5, tail 1, fins 0.5, arms 0.6, punct 0.3)
× `press` (ringmouths 1.3, slowbloods 1, hingeshells 0.3, drifters 0.5) of the volume a second, decaying with τ = `BLEED_T` × (1 + area/`clot`
0.25), gone under 1e-4/s; `o.wounds` (≤ `max` 6, each {ci, at, q, tau, by, tT}), `o.bleed` = Σq, `o.blood` = the loss. `updateWounds` drains,
clots and trickles (`trail` 170 points/s per unit rate, 0.1–2 s apart; the burst `burst` 700 × q, 2–24); `bloodTick`: the loss over `weak`
0.15 → `bloodK` 1 → 0.5 by `collapse` 0.30 (`collapsed`: no sprint, no ability) → 0.2 at `dead` 0.40 → `bledOut` (the player's cause "bled out
after a ridge's bite"; a creature a carcass, its last wounder within `near` 40 m credited); fed and clotted the blood refills over `refill`
game days (ringmouths 1, slowbloods 4, hingeshells 2); a hunter past `weak` flees `LOSE.flee` (the life–dinner rule). `bloodK` multiplies
`slowOf` and the grip's strength. `smellR` = `SMELL_R` 90 × √(q/`qRef` 0.0086), ≤ 2×. Autotomy: the arm feeds by its share, the base bleeds as a
graze (ρ 0.15 r, `vessel.arms`). The save: `blood`, `wounds`, `eaten`. **Gone**: `dmg` in combat (`dmgOf`, `wound()`), `GRIP.first/bite/bleed`,
`HOLD_BIG`, `WOUND_SLOW`, `FLEE`, `LOSE.meal/floor`, `AUTOTOMY.meal`. On paper (`test/combat.js` §3, §5, §9, §16; the hunter table over 60 s):
the eel's flank wound 1.09%/s, the held finback weak at 10 s and bled out at 16; the tail severed by a ridge, the root 1.73%/s, 39 s to bleed
out alone; a beak's graze 1.6% and clotted; a soft sickle torn apart in a ridge's jaws at 21 s.

**Contact, not reach; the intercept and the lunge; the hold as a joint (v11.92, COMBAT.md §10 pass B).** A jaw's bite is a touch: the mouth is a
sphere at the grip's point of radius gape × `STRIKE.slack` 1.3, biting within `STRIKE.cone` 0.5 (cos) of the axis; it lands on the prey capsule it
touches (`mouthOn`, `landsOn`; a plain jaw draws a body it can swallow from `STRIKE.suck` 2 gapes: suction). Arms and claws bite at their reach
(`reachOf`, `armReach`, `BITE_M`). `MISS` is gone. The chase steers by `seekTurn` (creatures_ai.js): the heading turns at the turn rate (× `turnK` in a
lunge), braking into tight turns (`TURN_BRAKE` 0.9 at a reversal, floor 0.3 of the speed) and yawing past 2.3 rad; the facing follows the velocity at
`TURN_FACE` 5× the rate and by no more than `TURN_CAP` 1.5× it (v11.481, `turnTo`: ease, then cap — the ease alone turned a lash's head 14–16° in the frame
its strike ended), and in a strike snaps to the point at `TURN_STRIKE` 6×, capped at 3× (`c.face`), until the body is past the point: then the head goes on the
way the body goes. The aim (`aimAt`) leads by the time to close at the closing
speed, ≤ `STRIKE.lead` 0.8 s; a jaw hunter steers for `approachPt` — a nose-length (`noseD`) short of the prey along its facing (the run-up point of v11.92–183,
`STRIKE.runup` 5 m out on its own side when the prey was beside its mouth, is struck: v11.184 below). The commit (`c.commitT` = `STRIKE.dur`, 0.6 s to v11.183) at
`strikeRange` (contact + `STRIKE.range` 0.3 s of the sprint, `d.sprint` = derive's burst) with the prey ahead of the mouth (`mouthAhead`,
`STRIKE.face` 0.55): the heading locked on the point, the sprint, the steering `STRIKE.steer` 0.5, the bite on contact, a miss at the end
(`missed`, `STRIKE.cool` 1.5 cooldowns) then `STRIKE.coast` 0.5 s of coasting; strikers and ambushers commit the same way; `ECO_CHASE` restarts at a
commit. `impact`: an inelastic collision at the clamp (the centre-of-mass velocity to both); `blow`: elastic, the stun by the Δv. The hold: the grip and
the struck point (the capsule's surface toward the mouth) are one point, the gap closed by mass share and the velocities made one each frame
(`updateHolds`; no rope, no `HOLD_DRAG`, no `GRIP.close`); `resolveBodies` skips a held pair; the holder drifts (no seek) and turns by its mass share;
the arms holding the player do not push it out. `GRIP.k` jaw 450, arms 350, claws 650 (the joint takes the held body's whole thrust: 3 g from rest).
The mouth's chains (`mouthArms` marks `c.mouth`) and the arms are each drawn to a pose of their own (src/arms.js `armAim`, `armGoal`, `ARM`; COMBAT.md
§12, v11.486). The stub has real `lookAt`/`setFromRotationMatrix`/`slerp` and composes from the quaternion.

**The edge's work (v11.93, COMBAT.md §10 pass C).** **The verdict is physics** (`EDGE_K`, `COVER_T`, `thruK`, `thruOf`): an edge is through a covering
when F × σ ≥ τ × r — F = `K` × M^(2/3) the holder's force in newtons (K per kg^(2/3): cut 85, point 85, hold 85, crush 170, beak 150, claws 1300,
shred 40, rasp 20, ram 0), σ its sharpness (`s`: point 6, beak 5, cut 3, rasp 1.5, shred 1, claws 0.1, hold and ram 0), τ the covering's `cut`
toughness (skin 25e3, hide 100e3, plate 1.8e6 (1.2e6 to v11.511), shell 4e6 N per m of radius), r the struck capsule's radius; a crush is a fracture, F ≥ `crush` × r²
(skin 20e3, hide 50e3, plate 150e3, shell 200e3 N/m²). `h.k` is the ratio; `h.thru` the word (`yes`, `shake` — a cutting jaw that gets there by the
saw — or `no`). The `EDGE` table, `PIN` and `pinTime` are gone. **The holder's work** (`holderWork`, once a frame before the joint closes): a cutting jaw
**shakes** — `c.shakeYaw` = `SHAKE.amp` 0.44 rad × sin at `SHAKE.hz` 1.6 × √(`ref` 9 ÷ size) Hz, composed on the facing in creatures_ai.js (last
frame's yaw taken off before the steering, this frame's put on after: `c.shook`), the grip moving with the head and the joint swinging the held; every
cycle `h.saw` ×`SHAKE.saw` 1.5 to `sawMax` 3 and `biteOn` is through when k × saw ≥ 1; a **chain body** (the core's kind) **shakes and hauls** (v11.486;
it rolled to v11.481) — `TUG`: `hz` 0.51 cycles a second, `part` 0.55 of each a shake of `beats` 2 to ±`yaw` 0.46 rad (the same `c.shakeYaw`; fx.js `bodyPose`
keeps it out of the rear half of the chain), the rest a haul: the velocity eased to `back` 2.4 m/s tail first; **claws on a limb pull** — the holder's velocity eased
toward away at `PULL.back` 0.5 of its speed, `h.tear` growing by (max(`h.load`, K_claws × M^(2/3)) ÷ (`PULL.root` 6e6 × r²) − 1) per `PULL.t` 1 s, the
limb off at 1 (`severLimb`); a **plain jaw** clamps and waits. Far from the player (no joint) the saw grows on the clock and nothing moves. **Subdued**
(`SUBDUE`): `h.calm` counts the seconds the struggle has stayed under `k` 0.5 of the grip and `t` 1 makes the hold a pin (`h.pinned`; a paralysed body at
once; far, once the held clade's `full` + `fade` has passed); `bored` 8 s is the cooldown of a hunter whose edge can do nothing where it holds. **The
stamina** (`STAMINA`, `stamOf`, `stamK`, `stamTick`): `o.stam` 1 → 0 over `full` + `fade` seconds while held and not paralysed (slowbloods 6 + 6 to
`floor` 0.33, ringmouths 12 + 10 to 0.4, hingeshells 40 + 20 to 0.6, drifters 3 + 3 to 0.3), back over `rest` (40, 50, 90, 20 s) unheld; full thrust
while stam is over fade ÷ (full + fade), then falling to the floor; `slowOf` multiplies by `stamK` for a held body. **The swallow** (`SWALLOW`): at the
pin a slowblood whose gape takes the body (`swallows`, not a limb) sets `h.swallowT` = `h.swallowD` = `base` 1 + `k` 4 × length(held) ÷ length(swallower)
(`lengthOf`: derive's at the body's scale — the stone on the finback 6.7 s, a ridge 2.3); through it `h.la[2]` walks back from the grip by `draw` 0.9 of
the held's length, the grip's strength ×`grip` 2, the mouth does not bite, and at 0 `killBy(h,'swallowed')`. `placedAct`: the swallow; else an edge
whose k × sawMax ≥ 1 keeps biting; claws on a limb keep pulling; else `dropTarget(SUBDUE.bored)`. `EDGE_RHO.claws` 0.35 (a pinch). **The arms' cone**
(arms.js `ARM.cone` 0.8, 37°, a petal's 0.85; to v11.481 physics.js `ARM_CONE` 0.3, 72°): an arm goes for nothing outside it (unless the hold is already
on it) and keeps its pose; a slowblood's tail chain is not an arm (v11.481). **The edge at conception** (line.js `BUDGET.edge` 1.5, `EDGE_STEP`):
a `mouth:tentacles` `edge` change is one item, "the mouth's edge: hold → cut (the sawmouths' step)". The readout's hold line (main.js `holdLine`) shows k,
the saw, calm/subdued, the swallow, the tear and the held's stamina. test/combat.js is seeded (`mulberry(11)`); §18 covers the pass.

**The strike as it plays (v11.184, COMBAT.md §11 pass 1).** Measured against a finback holding still 6 m beside it, v11.183's hunters orbited it (the ortho
6.7 laps in 40 s with no strike, the sickle 4.9: pure pursuit puts a prey within a turning radius at the circle's centre), swam in and out (the ridge: the
run-up decided afresh each frame) or lunged short (the eel, 11 misses in 12: 0.6 s committed from too far). **The pivot** (creatures_ai.js `PIVOT`, `pivots`):
a hunter or striker in a chase whose prey is off its nose (`mouthAhead`, `STRIKE.face`), slower than `fast` 0.5 of its speed and within `k` 1.5 turning
radii (speed ÷ turn) past its mouth brakes (`seek`) to `crawl` 0.2 of its speed toward a station `noseD` + `stand` 2 m off the prey on its own side, and
faces it (`c.face`) at `rate` 3 × its turn rate (updateCreatures); past `max` 4 s of it, it swims out on its heading for `out` 1.2 s (the pass, `c.pivotT` < 0).
**The lunge** (`commit`): a jaw commits when its mouth's gap to the skin (combat.js `mouthGap`) is under `strikeReach` (the sprint × `STRIKE.range` 0.3 s +
the sphere); a lunge from under half its speed starts along the nose; it runs until the mouth has gone past the prey along its path (`mouthPast`) with the gap
`STRIKE.pass` 0.15 m past the least it reached (`c.gapMin`), after `min` 0.3 s, or `dur` 1.2 s — a miss is a real pass, a prey fleeing ahead is lunged at to the end; in the last `home` 0.15 s to contact the head faces the prey itself, if it lies within `homeCone`
0.97 (cos) of the line travelled (`headOn`). **What lands** (`landsOn`): a jaw by its sphere, or a face that ran into the prey (`cWith`) with the prey's skin
within the sphere plus the face's radius (`headR`) and `STRIKE.bump` 0.34 (cos) of the nose; arms when `LAND.arms` 2 of their chains touch it (physics.js
`stepRigs`: `o.armT`, `o.touchF`) or at their reach as before (the touch alone took the arrows' 0.14 m flickers too seldom); claws at their reach. A hunter's grip taken at its limbs' reach is drawn in by
`GRIP` `reel` (jaw 5, arms 2, claws 4 m/s: `h.len`, the joint at that length, `updateHolds`). The player is no longer pushed out of the limbs of a hunter whose
target it is (updateCreatures, `sphereOutOf`): its petals and arms are pushed off the body instead (simChain), and their touch is the grab. The petals touching
are not a bite (they reach 1.55 m on the ridge against a 0.89 m sphere: a ridge passing a grazer 1.6 m off its mouth had three of six on it). test/combat.js §19:
all nine hunters of the player take a still finback beside them in 0.3–1.1 s, none past 0.2 laps (v11.183: six never in 12 s); a ridge and an ortho finish a
finback crawling without its tail in 0.6 and 0.3 s (v11.183: not in 20 s, 1.35 and 2.88 laps).

## The canopy

**Struck in v11.81 (PLANKTON.md §12): the mask is the retention field `leeW` (world.js, the `EDDY` table) and places only the sailer fleets and
the buttons (`leePer`); the green water, the floor's shade, the snow's floc boost, the light's 0.72, the shafts' and the sound's lid, `underCanopy`,
`canopyFade` and `WATER_CANOPY` are gone — the water there is a little greener because it is productive (the crop's `lee` term), not because it is
under something. The rest of this section is the history.**

Biome 12 is a *surface* biome. `canopyW(x,z)` (world.js) is a soft mask: three patches (`CANOPY` table: angle, radius,
size — over the outer plain/void, the lantern fields, the vent field), each a dense core inside 0.55×size and a halo
thinning to zero at size, edges noise-warped; ~5% core, ~5% halo of the map. Outside the patches rafts use `pocket`
noise: full base density only in pockets (~17% of area), 10% of it elsewhere, so they read as occasional clusters with
the odd big one rather than a uniform sprinkle. The floor keeps its biome; `effectiveBiome(x,z,y)` returns 12 above −70
inside the mask, which drives fog, the label and a 0.72 light factor. Flora entries with `canopyPer` use the mask as a
density where it is 1: `raft` (v10.2: a flat leafy tangle in the surface plane — runners with dense small blades and
berry floats, wider than thick, `ys` −0.2 so the top just breaks the water; v10.1's branching-stem tangle "looked like
bark or a branch") and, since v11.16, the **buttons** (`button`, `buttonB`, `MATR`, `canopyPer` 60; DRIFTERS.md) — a drifter that grew a
pad to farm light: a green-blue disc with a violet rim and a fringe of short arms, in fleets, a far card. The float colonies of v9.5–v11.15
(`colony`, `colony2`, `MATR2`: white floats with fishing lines to 100 deep) are gone — they clipped, spawned into each other and read as
"pustules in the sky"; the fishing float is a creature now, the **sailer** (creatures_builders.js `buildSailer`, creatures_ai.js
`updateSailer`; DEFS `sailer`, `greatsailer`, role `sail`, `surface`): on the wave, carried by the current, sailing at 5% of the wind 40°
off downwind left- or right-handed, a body you push against, eight 25 m lines as soft chains posed by `linePose` (parts.js) to stream
against its way through the water, and stinging within `lines` metres of any simulated line point. Fleets spawn in the canopy mask
(chunks.js spawnChunkCreatures: 1–4 a cell plus a great one in a third of the cells); the odd one on open water (SPAWN). Pads are thin in y and placed at `ys` so the player's ceiling (−1.6) and camera
(−1.0) stay under them; the huge rafts don't conform to the wave. Since v9 every pad is a solid you can land on and
cannot rise through ([Contact](#contact)). Three jellies per canopy cell under the
surface. A canopy cell is ~110k tris — similar to a thick kelp cell. The person called it "truly awesome". Open: does
it want its own fauna beyond jellies; is "the canopy" the right name.

## Creatures

The ecology's rules — the three clades, the chemocline, temperature, eyes, blood and shell colour, the niche audit —
are `PLANET.md`, which outranks this section and the defs.

`creatures_defs.js` (**the content file**): `DEFS` species stats, `SPAWN` expected spawns per cell by dominant biome.
`creatures_builders.js`: `PAL` palettes, `buildX(scale, pal, opts)` per species returning `{g: Group, anim(t, spd,
state), hit, rigs}` (`hit`: body capsules; `rigs`: simulated arms/tails, [Contact](#contact)). **All creatures face +z.**

**Creatures, the spec (v11.10).** Most species are no longer hand builders but *specs* compiled by `creatures_spec.js`: a spec is
`{id, clade, core:{kind, ...}, parts:[{kind, style, ...}], coat, size, hit, stats}`; `compile(spec, s, pal)` returns exactly what a
hand builder returns, built from the same kit. Cores: `mantle` (jetters), `coilbody` (shelled ringmouths), `lathe` (slowbloods, with a
profile), `trunk` (hingeshells, the old `buildRaptor`). `PARTS` is the registry — each part's styles (`reg`, below), parameters with a
believable band and an extreme band, cost, whether it is paired — and `GRAMMAR` the clade's allowed cores and required parts.
`derive(spec)` is the calculator: mass from volume × the clade's density, drag from the frontal area, thrust from the propulsors
(fins undulate, a mantle jets, legs crawl, a coil is slow), and **since v11.71 it is the one source of every animal's speed, accel and turn**
(the person, 21 Sep 2026: "a universal logic of how fast an animal moves based on its size and mass and such"). `DERIVE_K` names every term
with its reason: **Fins as plates (v11.262, CREATOR.md Eighteenth round; `finPlate`, `finForces`):** every fin a part draws is a thin plate (its box's
thinnest side the normal, the side across the flow its span), and one rule says what it does — no part's turn or streamline by hand. Each plate:
friction on both sides `finCf` 0.005 × S, its edge `finEdge` 0.1 × t × b, and `finCn` 1.17 × S × |nz|³ turned across the stream (an `own` plate's
drag is its part's: the tail's lobes, the paddle rows); a low wing on the body (aspect 2b²/S), lift slope 2πA/(2 + √(A² + 4)) (Helmbold). About the
body's middle (its volume's centroid) a fin's steadying is CLα S n² (zc − z) — nx² on yaw, ny² on pitch: behind the middle it steadies, ahead it
unsteadies — against the body's own Munk moment 2V(k2 − k1) (Lamb's coefficients by the length over the width, `LAMB_K`): the margins `yawM`, `pitchM`
over V. A swimmer's turn on each axis is × exp(−`finTurn` 0.1 × margin) within [`finLo` 0.6, `finHi` 1.4] (`turnYaw`, `turnPitch`; `turn` their
geometric mean), with each propulsor's own factor refit (`modeTurn`: jet 1.364, paddles 0.933, tail 1.496). A sinker's `liftV`: the speed at which its
flat fins (ny², held at `liftA` 0.2 rad) carry its weight in water. The roster's speeds held within ±10% (`speed` 3.15 → 3.16); seven turns moved more,
the old fins' bonus (1 + 0.15 × h × len × 3, in metres whatever the body) gone (CHANGELOG v11.262).
**The placeable fin (v11.263, `PARTS.fin`):** a plate on the skin — root (x, y, z), span along the aim (yaw, pitch), chord turned about the span by
twist (`finFrame`), outline span, chord, tip, sweep, thickness th (a share of the body's length), mirrored off the midline; still it is merged into
the body, beating (`beat`) a mesh of its own flapping about its root, with a tail lobe's thrust for its area (lobeT × amp × √beat) and induced drag.
Its one plate goes through finForces as every fin's.
top speed = `speed` 3.15 × `mode` (tail 1, paddles 1, jet 0.95, bell 0.4, sail 0.25) × (thrust/drag)^`tdExp` 0.35 ×
(L/2)^`lenExp` 0.4 × the ceiling `(1+(L/ceilL)^ceilN)^(-lenExp/ceilN)` (`ceilL` 60 m, `ceilN` 4: neutral under 30 m, flat past 60 — a burst's
anaerobic store against the time to reach speed) × `chamber` 0.8; a jet's thrust is `jet` × volume^(2/3) (the pulse rate falls as 1/length); a
walker's speed is Froude's, `walk` × sqrt(g × leg), the leg's length off the `legs` part; a `tail` part's lobes (v11.73) give thrust `lobeT` 4.3
× lh × ll × amp × √beat and cost their volume (0.15 × lh × ll m³, the three boxes' 0.05 thickness) and two drags — `lobeF` 0.1 × lh × ll skin
friction and `lobeI` 5 × ll² × amp² induced (a foil's lift costs C_L²/(π × aspect), so a broad lobe pays and a tall one does not); `lobeT` was
refit so the tailed roster's geometric mean of speed held, and the roster moved within ±7% (CHANGELOG v11.73); the lobes' thrust is capped by the stem's muscle
(v11.74, `stemM` 40 per m² of the stem's mean cross-section π(stem/2L)², the lobes style taking the core's tail end: the roster runs 12–39 and nothing moves;
a lobe past it is "outrun" in the lab's readout); a body that is wasting (v11.74, `spec.waste` 0..1 on a live spec — a brooding ringmouth, line.js) has `waste`
0.8 of that share of its thrust gone; accel = `accel` × (thrust/drag)^0.35 / mass^`accMass`;
turn = `turn` / L^`turnExp`, × `flex` 1.8 for a body that bends along its length, capped at `turnMax`. Fitted to the roster by geometric mean
per mode against the kinds that swim for their life or their meal (CHANGELOG v11.71 has the table and every mover). `defPhysics`
(creatures_defs.js) writes `top`, `speed = top × pace`, `flee = top`, `turn` and `accel` onto every `DEFS` kind at load; no row carries a hand
speed, turn or accel — what stays by hand is behaviour (`pace`, `cruise`, `cruiseF`, `burst`, `detect`; `lunge` and `strike.speed` are still
absolute). `seek` scales its urgency by accel/`ACC_REF` 2, and the facing rate is `turn × clamp(|v|/top, TURN_MIN 0.35, 1)`. `statsOf(spec, locks)`
reads a spec's locks only for the dev lab; nothing in the world runs on one. `SPECS` holds the migrated species; `DEFS` and the player `CLADES`
call `compile(SPECS.x)`. `test/ident.js` proved the migration identical to the old builders (kept at `/home/claude/old_builders.js`
in that session; not in the repo). `coatFor(clade, depth, diet)` draws a palette from pigment chemistry (CREATOR.md, Colour).
Placed parts snap to the body: `bodySurf` is the core's section, the armour parts declare a `cover`, and `ctx.top(x,z)` /
`ctx.bottom(x,z)` give a part the surface with what lies on it; each clade's styles are its own (v11.11; the registry since v11.70).
`lab.js` is the tool on it (`#lab`, `l` from the menu, the bestiary or play; CREATOR.md). **Since v11.25 every species is a spec** (37
entries plus three scale variants; creatures_builders.js keeps the kit only): eleven cores — `mantle`, `coilbody`, `sac` (ringmouths),
`lathe`, `chain` (slowbloods; the chain's `finish` skins the rig over the body's parts and `provides` the tail), `trunk`, `shield`,
`bean`, `arches` (hingeshells; every hingeshell frame carries `z0 z1 LT w0 w1 h0 h1 H zh hy ht zf` for the armour and limb parts), `bell`,
`float` (drifters, the fourth clade in `GRAMMAR`: arms required, no eyes) — and the parts' styles for what the hand builders did (arms
`crawl/raise/net/hang/lines` with `PLANS`, legs `placed/walk/hang/rock/march/swim`, valves `placed/clam`, eyes `arc/rows`, mouth
`rasp/peck/slit`, tailplate `abdomen`, weapon `combs`, the `head` turret). `spec.mat 'glass'` is the translucent build. A core may supply
`thrust`, `mode` and `chambered` to the calculator, whose dry context has a body frame (the moving parts' thrust was lost since v11.18). `creatures_ai.js`: registries `creatures/schools/respawns`, `spawn()` (bakes the
far LOD), `setLOD`, steering, one `updateX` per role, `updateCreatures()`.

- **The registry (v11.70; `test/registry.js`).** What the lab offers and what the kit can build are one table. `PARTS[kind].reg` is every
  style of the kind: `{clades, cores?, params?}` — the clades it belongs to, the cores it can stand on (none listed: any of the clade's;
  `arms:withdraw` coilbody, `fins:trio` lathe) and the params it reads (none listed: all; `[]`: none). `styles` (the first is the
  default) and `clades` are read off it at load; `STYLE_CLADES`, `PSTYLE` and the lab's `LAB_NAME` / `LAB_NAME_BY` / `LAB_UNIT` are gone.
  A parameter, a part's or a core's, is one line: `{label, by?, unit?, k, b, x, d}` — its name (`by`: a style's own word where the key
  means another thing there), its unit (a `len` or a `z` is metres by its kind; `°`, `rad` said), its type `k` (`n` a count, `k` a
  number, `len` a length and `z` a place along the body, both × the core's reference length, `b` a switch, `s` one of `opts`, `l` a list),
  the believable band `b`, the extreme band `x`, the default `d` (a number, or a function of the frame and the part). So a key means one
  thing per part. **A style is one clade's** (the person, 21 Sep 2026: convergent parts on two clades are two pieces — `spines` is the
  slowbloods' `row` and the hingeshells' `thorns`); `off` keeps a style in the kit and offers it to no one (`arms:hold`); `was` names the
  style one was split from, so a spec that wears the old name keeps its numbers. Every piece has controls but `tail:stub` and `weapon:ram`,
  which build nothing (v11.70.1). Readers: `stylesFor(kind, clade, core)` (also empty for a kind the core `provides`: the chain is its own tail),
  `styleClades`, `paramsFor(kind, style)`, and `paramOf(owner, key, p, F)` / `paramsOf(owner, p, F)` — a parameter resolved for a body
  (label, unit, type, bands and range in the spec's units, default, value): the lab's sliders today; next the editor at conception, which
  prices a child's diff from these (LINEAGE §6), and direct manipulation, which hangs a handle on each. The lab: a build that throws is
  tried once more with the coat's missing colours filled from the clade's coats (`coatFill`; never ahead of need — a filled key would cut
  short the kit's `pal.mouth || pal.band` chains), and a core changed under a finished animal drops the parts it cannot carry, both said
  under the caption (`lab.note`). The test walks clade × core × kind × style through the real panel in both modes, the roster's panels
  and every species onto every other core, and fails on anything that does not compile, a control without a name, a value or a range,
  two controls with one name, a style offered outside its declaration, a style declared for two clades, a piece with no controls, or a
  fault in the registry itself.
- **The spine (v11.246; CREATOR.md "Sixth round"; creatures_spec.js `SPINE`; lab.js "the body by hand"; `test/spine.js`).** Every body is a
  chain of knots the creator drags and fattens by hand (Spore's grammar; analysis_creators.md). The knots live in each core's own numbers, so a
  body nobody touched is built by the same arithmetic it always was (all of SPECS to the bit): a lathe's rings are its profile, `[r, z, y, h]`
  once a ring is bent off the axis (`y`) or squashed (`h`) — `G.loft`, which is `G.lathe` for a plain profile and r128's lathe triangles
  otherwise; a trunk's, the arches' and the eel's are `knots` `{u, w, h, y}` down the body, two by default — the old taper, because `knotV`
  with knots at u 0 and 1 is `lerp` to the bit for any u; a mantle's are its back and front rings and any `rings` between (`mantleRings`; `kb`,
  `kf` 0.28 and 0.92 of R by default, `yb` the back's lift); an ellipsoid's (coilbody, bean, shield, float, a sac's sphere) are `ek`, five factors
  along it (`ELL_U`) that `G.ellK` applies to the sphere's vertices (`kw`, `kh` across and up, `dy`, `dz` in metres); a bell's are its rings
  (`prof`, `[r, y]`, `bellProf` the default). The head, snout and tail boxes, the collars, the shield and the knob are handles of their own.
  `SPINE[kind].knots(c)` gives the handles (`{z, y, w, h}` in the body's metres at s 1, ascending, with `move`, `size`, `chain`, `del`) and
  `set(c, H)` writes them back through `spKeep`, so a handle put down where it was leaves the very number (`SPINE_EPS` 1e-9 relative).
  `spineMove/Size/Add/Del` are the hand's operations on a spec: a chained knot never passes its neighbours; a knot put in lies on the body where
  it was (the body unchanged until it is moved); a trunk or the arches pulled longer grows plates at a `pitch` held from the first pull. A core
  whose knots left the straight gives its frame `ride(z) → [dy, dz]`, and `compile` moves every part's pieces (pitched with the bend about their
  own place) and meshes by it (`spineRide`; rig meshes are not moved) and its capsules with them; the parts themselves are built against the
  straight body. The frame's `wAt`/`hAt` read the knots' widths, so a part that sits on the surface sits on a bulge. The conception prices a
  reshape as a profile redrawn plus a switch for each knot put in or taken out (line.js, `SPINE_KEYS`). The lab draws the knots as beads on the
  spine with each section's ring (`labSpineDraw`), picks within 14 px of the cursor, drags in the body's middle plane (or, seen end on, the plane
  facing the eye), the wheel fattens (shift: height, alt: width) at ×1.06 a notch; a part under the cursor (a raycast of the split build) slides
  by its `z` and `y` and its wheel scales its `LAB_SIZE` keys; double-click adds or takes out a knot; ctrl+z undoes a gesture (60 deep). The body
  holds still while the cursor is on it (`lab.at`). v11.246.1 (the person's answers): the knots are drawn only while the cursor is on the body, a
  knot or a part (`LAB_SP.show`); the creator (`lab.player`) shows no core slider or profile table; a bend at a knot (the angle between the spans
  either side) is held to the clade's `SPINE_BEND` extreme by `spineMove` and warned past its believable band by `derive` (hingeshells 12/25°,
  slowbloods 25/50, ringmouths 35/70, drifters 15/30). v11.247, the shape's drag (The Sapling's; `SPINE_FORM`, `spineForm`): `derive`
  multiplies the core's cd by `form`, read off the chained knots as a side view (girth sqrt(w × h)): 1 + `lump` 0.5 × the girth's travel past one
  rise and one fall (over the widest girth) + `crook` 0.5 × the middle line's rise and fall (over the widest girth's diameter) + `rear` 1.5 × how far
  behind `rearFree` 0.6 of the way back the widest girth is (a tie goes to the frontmost). Every species of the roster is 1 (one rise and fall, a
  straight line, thickest no further back than 0.56), so none moved; derive returns `form` and `formWhy`, and the lab's caption says what the
  outline costs and why. A thickest-at-the-front body is not rewarded past the roster: the ideal is where the roster already is.
  v11.248, the creator as a picture (creator.js; CREATOR.md Seventh round; `test/creator.js`): with `lab.player` the panel, the caption and the hint
  are hidden (`#lab.player`, `body.creator`) and `#crt` drawn over the lab — the parts' pictures (`crtIcon`, `CRT_VIEW`: a 2D canvas, facets from the
  build's meshes painted far to near, lit by one light; `crtIconsStep` draws them 12 ms a frame; `CRT.icons` keeps them), dropped on the body
  (`crtDrop`: the drop's z on the middle plane) and dragged off it (`LAB_SP.drag.gone`); the icons' bar (`CRT_SVG`), the coat swatches, the name, the
  bars (`crtBars`), the conception's budget (`crtBudget`), the picker (`crtPicker`). `labRedo` beside `labUndo`. creator.js loads before lab.js (a
  `#lab` in the address opens the lab as lab.js loads). Not yet: rigs ride a bend (an arm rooted where the body bends stays where it was); a ring is
  kept upright, not turned square to a steep bend (a shear past ~40°); the eel's chain takes widths but no bend; the variety rows' core numbers
  (`VARY_AUTO.core`) move nothing a knot list stands in for.
  v11.250, one kit a clade (CREATOR.md Eighth round): the creator's column is the clade's (`crtKinds`: every kind a core of the clade takes; in the
  creator a kind once any style of it is seen), one tile a kind dropping `CRT_STD[clade][kind]`, drawn on the clade's blank (`crtSpecOf`, the coat
  through `coatFill`); a kind the core carries itself turns the core's own on (`CRT_ON_CORE`: the chain's dorsal fin and lobes); `crtCan`/`crtAdd`
  are the drop. `test/gaps.js` lists the parts that float off their bodies. v11.250.1: the creator's gate off (lab.js `LAB_GATE` false, the person
  28 Nov 2026): `labOk` and `labStyles` offer everything in the creator as in the dev lab.
  v11.251, the seat (CREATOR.md Ninth round; creatures_spec.js `seatParts`, `seatRun`, `SEAT` {on, eps 0.006 of the length, embed 0.15 of a piece's
  least extent and at most 2 eps, inner ['mouth']}): after the parts are built and ride the bend, every piece (touching primitives; a mesh of its
  own; the primitives merged inside one) is held if it touches the core's triangles or a held piece, pushed out if wholly inside (not a mouth),
  else pulled, nearest first, onto the nearest held thing. Places are composed from position, turn and scale (`seatMat`), never `matrixWorld`. A
  kind's first build decides and its meshes' moves go on the build's tape (`{seat: [{n, tri, d}]}`, one entry a compile). `test/seat.js` holds the
  roster within 3% and every part thrown off a body of each core back on it; `test/gaps.js` lists what is left.
  v11.478, the joints: `eps` is at most `SEAT.near` (2 cm in the world), a 0.6% of a 12 m body being a hand's width. A piece whose node a hook moves
  holds only what is in the same node. The rigs' roots are found too (`roots` on the tape's entry, three numbers a chain): inside the core or a still
  piece, or on the nearest skin, sunk as a piece is; `seatRoots` runs in the body's `anim` after the hooks and before the breath: a ring's or a
  line's root is that place whatever the pose (it was swung about the ring's middle, off the skin and back), an appendage's (`limb`) and a mouth's petals
  are moved by a fixed amount, as they open about the mouth's middle. Where two solids of a core do not meet, `neck` joins them (trunk, shield,
  arches). The mantle's anchors go by its radius (`fz`). `test/joints.js` holds all of it.
  v11.252 (CREATOR.md Tenth round): in the lab each part's own mesh hangs from the body's (it breathes with it, as the merged body does in play);
  a part goes only when let go well clear of the body (`labFar`, `LAB_FAR`), unseen while it is out there; the stage is open water (`LAB_STAGE`).
  v11.253 (CREATOR.md Eleventh round): a click on a part opens its configs (`crtConfigs`: the clade's species' shapes of the kind on the core, one a
  shape bar lengths and place, then the unworn styles; `crtCfgUsable`: those that build on this body), a picture taking it over (`crtCfgApply`: style
  and numbers, lengths × this body's girth over the source's, `crtGirth`; x, y, z kept); the stage lit at the day's noon (`labClock` after the steps).
  v11.254 (CREATOR.md Twelfth round): the column became a panel — tabs by kind (`crtTab`), the open kind's variants under them (`crtPanel`:
  `crtConfigs`, those that build here `crtUsable`, tried once a body's make-up in the clade's filled coat), each pictured on its species (`v|id|k`);
  a variant dragged on is added at the hand by its own place (`crtDrop`, `crtAddCfg`), clicked it reshapes the part picked (`crtSelect`, `CRT.sel`).
  A part's place is its style's own numbers (lab.js `labPlaceKeys`: `z` or every `k:'z'` number; `y`, `cy` or `y0`): a shell, a row, a crawling
  crown moved under the hand for the first time. The cone shell has a `y` (0).
  v11.255 (CREATOR.md Thirteenth round): the appendage (`PARTS.limb`): one chain on the skin (`limbRoot`), mirrored, posed out from the skin leaned
  by `fw` and curled by `curl` (`limbPose`); its job its style's (`LIMB_JOB`: feed blooms by `gape` on the bite and is a mouth chain, arm swings
  by `amp` and holds, feel sways); in play a body's appendages are one rig (`ctx.limbs`), in the lab one a part; `armsOf` skips them. The creator
  holds the body at rest unless it swims or acts. `BREATH_RIDE` {on, rate 3}: each chain moved by the body's low-passed scale at its root.
  v11.256 (CREATOR.md Fourteenth round): an appendage's root is where the hand put it on the mesh (lab.js `labSkinHit`, the face's normal for its
  aim, `labLimbSlide` over the skin); its shape `yaw`, `pitch`, `twist`, `curl`, `segs`, `ws` (each segment's width), `fill`; `mirror` or `ring`
  (at `ringY`; a feeding ring blooms about its centre, `limbBloom`); `rest`, `tell`, `gape`. The handles (`LAB_LH`): segment balls (wheel: width,
  drag: curve) and the tip (drag: aim and length); the strip (creator.js `crtLimbStrip`). The mouth's `hole` (`mouthCap`) and a ring of petals
  rebuild every petal mouth to a micrometre.
  v11.257 (CREATOR.md Fifteenth round): the roster's twelve petal mouths (and the slowbloods' blank) are a `hole` and a ring of `petal`
  appendages, built back into their rings to 10 µm with the same derive; `GRAMMAR.slowbloods.req` 'mouth' (any style). An appendage's mass by its
  drawn boxes (`fill`), its chains' phases from `SIMR`; `bloom` (a single appendage opening about `ringY`); the strip's split.
  v11.260 (CREATOR.md Sixteenth round): the roster's petals are mirrored pairs (`mirror`, `bloom`) — three for a ring of six, four for eight, two
  for four — the ring they make turned until it is its own mirror (six 1.35°, eight −6.15°, four 16.35°). The strip's split makes a ring that is its
  own mirror into pairs, any other into single pieces.
  v11.261 (CREATOR.md Seventeenth round): the ringmouths' arms as pieces. The ring stays one ring (`armRing`: one rig, its pose, the grab and
  hold, autotomy and regrowth unchanged); its arms are entries in the arms part's `each` (`armsPlan`): `phi`, `len` and `w` (× the ring's), `sp`,
  and their own `segs`, `ws`, `curl` (a bend along the arm, toward the axis or the floor: parts.js `ringCurl`; none, ringPose's closed forms),
  `mirror` (and its twin at −phi). The ten rings with a named plan (242, crawl, fan, raise) carry it written out, built to the bit as before. The
  creator: a click on an arm picks it (`CRT.arm`), the appendage's handles and strip shape it (the tip: round the ring, out, longer; a segment: the
  bend; the wheel: a segment's width, the length), its twin mirrored; one arm pair dropped on the ring from the arms tab.
- **Roles:** hunter (chases prey; `strike {tell, dur, speed, range}` for one that cocks and lunges — the tell slows it, turns it to
  the prey and drives `st.tell`, then a burst at `speed` with `st.strike` on and one bite within `reach`; `burst {on, off}`
  for burst-and-coast: speed and accel on a duty cycle, full for `on` s then a third for `off` s, in the chase and the wander
  alike), graze (`calm`: ignores threats — the tread), ambush (the lurker; `hang`: the hook, a home 5–14 m up in the structure,
  the strike pose on the drop; `upright`: the plumb, v11.223, and the quill, v11.227 — `updatePlumb`, below; a `canopy` [lo, hi] hangs it at its own height over the floor, drawn per animal, in place of the swarm's layer), trap (sits and never moves: prey within `detect` starts the tell — it turns to face it — then the
  strike, a bite within `reach`, then `cool`; as heavy as rock for contact), watch (the watcher: within `detect` of the player it
  walks to a standoff of `stand`, faces them, follows, backs off inside half the standoff, wanders when they leave), drift,
  wander (`deep`: keeps its wander below −458 — the pall), boid (below). `preyClade`: the player is prey only as that clade (the
  crusher and the coilshell). `clear`: the floor clearance in place of `size*0.35` (the trap at 0.45, the stone at 0.8: buried).
  Every creature carries `st` (tell, strike, jet) for its anim and may set `face`, a point it turns to instead of its velocity.
- **Boids** (`updateBoid`, since v10.7): a school is a loose ribbon. Each member steers toward the school's wandering target,
  aligns with and gathers to the members within 14 sizes, keeps 4.5 sizes from the close ones, adds a wander of its own (so the
  ribbon frays and re-forms) and flees the player within 6 and the school's threat within 8; the school (`updateSchools`) is its
  members' mean, wanders near home, and scans for the player and any hunter of its members' kind four times a second. Only its
  own school's members count: a ribbon of seven costs forty-two distances. Flickers in sevens, darters in nines. The v4 offsets
  from a school centre read as a block; this is what replaced them.
- **The schools' size (v11.168, creatures_ai.js `SCHOOL`, WATER.md Part 4 item 5; the person, 17 Nov 2026).** To v11.167 a school was one cell's worth
  (`grp` 8–10; at the forest 371 boids in 68 schools, five a school). The ledger is untouched — every animal is its cell's — but a cell puts its school at a spot
  shared by its 2×2 block of cells (`schoolSpot`, seeded by the block and kind), joining a ribbon of its kind with room within 45 m (`schoolNear`), and ribbons of a
  kind that meet within 25 m merge up to `max` 40 (`schoolMerge`, once a second). A cell's school placed at load is 30% juveniles (`schoolOpt`; the recruits'
  own body, grown up off screen). Measured: ribbons of 23–40 flickers and darters, a sifter's of 20, the totals the ledger's (391 boids against 371, the
  ledger's own scatter). A school holding members of a cell that unloads keeps the rest (chunks.js). **The far ribbon in one draw** (`SCHOOL_INST`, `siPush`,
  `siEnd`): past its `lodNear` a schooler holding nothing and held by nothing is one instance of its kind's far bake in an `InstancedMesh` per baked geometry
  (`setLOD` level 2 hides its own meshes; its group stays visible, so the growing up and the moult read it as before). The picture is the far bake's, unchanged
  (seen: identical frames on and off). The instanced mesh carries a white `instanceColor` — r128 reads one if the shared material's program wants it.
- **Cost rules** (v10.7, the population tripled): grazers scan for threats at 0.3 s (every frame was the biggest cost in the
  profile), schools at 0.25 s, hunters at 0.4 s, traps at 0.25 s; the wave is only read for creatures within reach of the
  surface; beyond 150 m a creature moves every other frame with two frames' `dt` (`par`, `accT`). Beyond 360 and its `lodFar`
  it isn't updated at all, as before.
- **Predators:** hunter role with `detect/reach/dmg/home` leash. A jaw bites when its mouth touches a capsule (`mouthOn`), its `reach` only the
  strike range's floor; arms and claws at their reach, floored by the two bodies' contact (`reachOf`). A hunter that loses blood past `BLOOD.weak` or a
  part leaves (the life–dinner rule, combat.js) — since v11.228 away from what wounded it (`c.dread`), not from the player whatever did. Predators with
  arms grab what they reach.
- **The clock and the risk (v11.228; BEHAVIOUR.md §2–3; creatures_defs.js `BEHAVE`, creatures_ai.js `CLK`, `CK`, `REST`, `RISK`).** The sim's own sun,
  once a step (`clockTick`; never `SKY`): `CK.day`, `night`, `dusk` summing to one, `CK.hi` the tide. A kind's hours (`act` [day, night, dusk, tide]) give
  `c.awake` at each scan (`awakeOf`); a hunter hunts past `huntAt` = `ECO.hungry` + `REST.k` 0.45 × (1 − awake) — 0.85 at none of its hours, hunger
  getting it up — and out of its hours rests (`rest`: cover, floor, bury, hover, slow; `restBegin`/`restStep`, under `REST.on` 0.35, up over `REST.off`
  0.5; v11.245 a hover keeps station, never still: `HOVER`, `hoverShift`, drifting 0.3 of its length (≥ 1.5 m) round a spot that shifts 0.8–2 lengths every
  20–40 s, at ≤ 0.1 of its speed over the ground and up to its cruise against the current, v11.278), taking only what comes within `REST.see` 0.35 of its detect; an ambusher looks that share of its radius; a trap's reflex rises by half; a school
  settles over the floor (`s.rest`). What it hunts is weighed (`riskOf`: the mass ratio from `RISK.m` 0.08 to 1, `unarmed` 0.6, `sting` +0.3, × its own
  blood lost, `weak` −0.7 for a failing body): it goes only while its need (`needOf`) is ≥ `RISK.k` 0.9 × the risk (`cap` 0.95), the nearest by distance ×
  (1 + risk) — the player weighed as any body (the 0.7 of v11.227 struck). Prey that watches a hunter that reads it (`insp`: a slowblood `circle`s, a
  ringmouth `stand`s off facing it; a hingeshell never looks) is looked at first (`inspect`, `inspectStep`): it runs — the chase; turns its back
  `RISK.back` 0.7 s — the chase; comes at it while watching — driven off after `deter` 3 s × (0.5 + need), for `cool` 20 s; at the look's end (`insp`
  4 + 10 × (1 − need) s) in at need ≥ `commit` 0.5, else away. Past `reckless` 0.85, straight in.
- **The senses (v11.229; BEHAVIOUR.md §3b; creatures_defs.js `EYE_K`, `LAT_CLADE`, `BEHAVE` `eye`/`lat`/`freeze`; creatures_ai.js `SENSE`, `SCENT`,
  `FREEZE`).** An animal notices another (`notices`) by sight or by its lateral line. Sight (`sightOf`): the light at the body seen, `CK.lg0` (the step's
  surface light, log10 of noon's, world.js `LIGHT_P`) falling a decade every 60 m, through the eye's [nothing, all] (`ring` −10.5/−5.5, `two` −10/−6,
  `stalk` −9/−5, `night` −11/−7, `deep` −12/−8); + `sil` 1.5 decades × the sine of the body's height over the eye (a silhouette); × `still` 0.35 + `big`
  0.08 a metre of its size for a still body, all of it from `move` 1.5 m/s; × (1 − `crypt` 0.6 × `c.crypt`, 1 when buried; `c.crypt` 0.25 + 0.5 × its
  morph's favour at its place); × (1 − `cover` 0.5 × the weed's envelope, `coverOf`, read once a second a body). The lateral line (`hearOf`): `lat` ×
  the hearer's size from 0.2 to 1.5 m/s (`SENSE.lat`), × √(the felt body's size over the hearer's) within 0.4–1.6; nothing for a still body. `findPrey`,
  the ambushers' and traps' scans, the schools' and grazers' threats and the watcher's curiosity all go through it. Scent (`plumeK`): blood and carrion
  ×1.6 downstream, ×0.2 upstream, by the current at the nose to 0.25 m/s. The freezers (rasp, scuttle, wedge, plough, cinder) hold still — a hingeshell
  clamped — at a threat beyond `FREEZE.bolt` 3 m + their size. The sky the step reads is `CK` (`clockTick`: `dayK`, `moonL`, the eclipses, `lg0`),
  and the pall's hold, cloud, dark and flee are the step's (fx.js `phoStep`).
- **The ringmouths (v11.230; BEHAVIOUR.md §3c; creatures_ai.js `PLUMB`, `QUILL`, `PACK`, `INK`, `LURK`).** The plumb forages at night (`'forage'`, after
  `PLUMB.wait` 15 s hungry at its post: legs at `jet` 0.8 m/s within `range` 90 m of its station at the layer's depth, leaning into its way), goes up a
  carrion's scent from `DEFS.scav` 150 m to eat over it (`plumbFeedR`: its clearance + `reach` 3 m), home at `full` 0.15 or the dawn; `trimOf` (its size
  factor, all of the layer to `trim` 1.2, none from 1.45) and its climb at `HANG.rise` over that factor. The quill's stand shares a phase (`phaseOf`, a
  `STAND` 6 m square) and, alarmed (the player within `QUILL.alarm` 8 m, a 4 m hunter within 12, noticed), it and its standmates within `stand` 4 m drop
  under their band and hold still `hide` 20 s. The arrows: `packCall` (idle mates within `PACK.r` 30 m past hunger `join` 0.2 join a hunt), `flankPt`
  (up to `flank` 9 m to their side of the line, straight from `close` 6 m); `inkEscape` (a chaser within `INK.near` 5 m, or held: once in `cool` 25 s,
  unseen `hide` 6 s, the chaser losing it at `slip` 0.6 for `lose` 4 s, the arrow off `run` 4 s). The lurker moves after `LURK.give` 90 s hungry at a post
  with nothing taken (`coverSpot`). The great is a hunter (prey the player, the grazer, the eel, the plough; `insp` `stand`), its ram the
  bite's opening blow (`landBite`); the `coil` role is struck. `POP.chases` counts the hunts begun (test/live.js).
- **The hangers roam; the plumb's night under the surface; the wider ranges (v11.230.1; BEHAVIOUR.md §3d; creatures_ai.js `ROAM`, `hangGo`, `hangPath`,
  `hangFloor`).** By day a sitting hanger moves its station by a chance a scan (`ROAM.hang` every 45 s on the mean, `step` 10–30 m, `leash` 50 m of its
  `post`, `jet` 0.6 m/s — v11.245, from 90 s and 0.35; `ROAM.stand` 25 s, 5–15 m, 40 m, 0.5 m/s), its jet made good over the ground in any current
  (`HANG.head` 1, `hangGo`), a plumb's new station settled out of the solids (`hangSettle`), a roam with no `ROAM.gain` 1 m of headway in `ROAM.stall`
  10 s at its start and 5 after given up where it is (`c.roamD`), in still water or, a quill of the weed, among the stalks; a stand goes together
  (`standFollow`). Every plumb leaves at dusk after `plumbWait` (`PLUMB.wait` × 0.5–1.5), hungry or not, and roams the night with its shell's top
  `HANG.surf` + 0–`PLUMB.surf` 3 m under the surface, across by its jet and up by its gas together (`hangGo`), its legs over floor and paths at least its
  arms' reach and gap under it; home at the dawn (`REST.off`). `PLUMB.full` struck. Rows with their own stations (`SPAWN` `st`, `stOf`): plumbs off the
  walls (`lee`, 0.4), quills alone in the weed (1) and past it (`lee`, 0.4); a pelagic arrow pack over the upwelling (`mid`, the creature's `pel`: placed
  in the column, wandering ±20 m of its depth).
- **The slowbloods (v11.231; BEHAVIOUR.md §3e; creatures_ai.js `TEMP`, `THERM`, `BASK`, `HERD`, `FORAY`, `CHASE`; creatures_defs.js `THERM_F`).** The water:
  `waterT` 27 °C to −60, then 3 + 24·e^((y+60)/200) (14.9 at −200, 5.7 at −500), a vent `TEMP.vent` 40 °C × heat over its floor, e-fold 60 m up. A
  slowblood's body (not the schools', not the player's) follows it once a second with `THERM.tau` 20 s a metre of length; its activity `c.therm` =
  2^((bodyT − 27)/10), floored by kind (ecto 0.25, mixo the ridge 0.8, giga the abyssal and the hoop 0.85, torpid the stone 0.75), × speed (`slowOf`),
  turn (`seekTurn`), notice (`findPrey`, the grazers' threats) and the hunger's clock. The basker goes home to bask under 0.55 and leaves at 0.92, and gives
  up a chase at 0.44. The grazers' herd: a fright calls neighbours within 12 m for 3 s, each relay 0.5 s shorter. The abyssal: a quarter of its deep
  wanders 120–320 m below its home, to −900. The chase: × (1 + `CHASE` 0.6 / 0.5 / 0.25 by clade) × `stamK`, the chase draining the clade's stamina,
  given up spent at 0.03 when not within twice its reach.
- **The hingeshells (v11.232; BEHAVIOUR.md §3f; creatures_ai.js `HINGE`, `DEN`, `HOOK`, `TIDEW`, `MOULT.cue`; creatures_spec.js `VALVE`).** A hingeshell
  hunter that strikes (`DEFS.hinge`) has no sprint (`CHASE.hingeshells` 0) and gives up a hunt after `HINGE.chase` 8 s with no strike begun or `misses` 2.
  The valves breathe at rest (under `VALVE.still` 0.3 of the anim's speed, up `lift` 0.1 rad over their resting lift and down over `p` 5 s, on the anim's clock, t + the creature's t0). A hingeshell
  that rests in cover (`DEFS.dens`) keeps its first cover as `c.den` and rests there within `DEN.r` 60 m; a grazer with one bolts for it within `flee` 18 m
  when it is not toward the threat and clamps in it; within `at` 1.5 m it has the weed's cover. In its last `MOULT.cue` 1 game hour before a moult its
  valves stay down and `awakeC` is 0; `MOULT.soft` 1 game day (was 0.5; the player's too). The hook strikes only below (`below` 0.3), climbs home at
  `HOOK.climb` 1 m/s, and after `give` 120 s hungry with nothing climbs to a post `step` 6–20 m off, `hang` 5–14 m up. A tidal scuttle at low water (CK.hi
  under `TIDEW.lo` 0.35) wanders to ground `band` 0.2–2.5 m over the waterline within `r` 60 m.
- **The drifters (v11.233; BEHAVIOUR.md §3g; creatures_ai.js `DRIFT`, `STRAND`).** A drifter (role `drift` or `sail`) holds a body of at most
  `DRIFT.take` 0.5 × its size that touches it — a jelly's bell and the column of arms `arms` 1.7 × its size under it, a sailer's lines (`DEFS.lines` of a
  line point, near LOD) — at `p` 0.35 a `scan` 0.25 s: paralysed, hauled to the mouth `haul` 5 s (the drifter's feedAt, feedT), eaten whole, then
  `full` 90 s digesting (its cool). The jelly (`BEHAVE.jelly.layer`) follows `swarmDepth` at `rise` 0.1 m/s, read every `read` 2 s. A sailer
  (`BEHAVE.sailer.strand`) under which there is less than `STRAND.depth` 0.4 m of water dies (a carcass), read every `STRAND.every` 1 s. `POP.stung`.
- **Removed by request:** the mid-water `weed` flora (the "floating spiky objects"); the `colony` creature (pink/cyan
  glowing chains); darter/glim **schools are no longer spawned** — the code (`school` role, `makeSchool`,
  `updateSchools`, `buildDarter`) is intact. They went because the rigid formation read as a block; if they return it
  should be as a loose boid ribbon with separation/alignment, not a fixed offset from a school centre. Also gone: the
  vent field's glowing `stalk` bulbs and the cyan/pink glow-cloud particles (`per` on `stalk`, `GC` in
  `placeGlowClouds`; restore with `8:30` / `8:2`) — the vents are orange-lit and silty now.
- **LOD:** `bakeLOD` flattens the group into one mesh per material; near = animated parts, far = static, culled beyond
  `lodFar = min(0.7·FAR, 120+40·size)` (a veil to 760, an abyssal to 720). Creatures beyond 360 units *and* beyond
  their `lodFar` aren't updated at all, so the big ones keep swimming while visible. A static far LOD of a 16-unit
  animal at 700 units is a smudge; if smudges bother them, drop the 40.
- **The individual (v11.66, the hingeshell variety pass; creatures_ai.js, the section over `spawn`; every clade's infrastructure).** Two of a
  kind were identical to v11.65. Every animal the ledger places (ent ≥ 0; the lab's placed spec, the fleets and the tests' bodies are plain)
  draws from the cell's own stream: a **size** within `VARY.spread` ±0.15 of its kind's — an instance scale on the group over the shared geometry,
  `scaledDef` chaining a def with the size-dependent numbers scaled (size, reach ×k, dmg ×k², speed/flee/lunge ×√k, detect/radius/clear ×k, food;
  the routine the juvenile uses at `ECO.juv`), the hit capsules through the group's scale, the gape ×k; a **coat class** from the place's
  chemistry (creatures_spec.js `coatClassAt(h, y, f, clade)`: sulfide under a basin's chemocline (`cz`, world.js `chemoAt`; below `CHEMO` −450 to v11.95) or at `heat` > 0.3, lime on rock above −26 with `expo` >
  0.35, rust on rock above −80, manganese on swept pavement (`flow` > 0.6) or old rock (`sub` > 0.55, `young` < 0.3) below −250 (v11.97; any mud below −200 to v11.96), a `d` suffix at `young` > 0.4; `coatChem` shifts the kind's `PAL` preset in HSL by
  `COAT_CLASSES`, on the keys `COAT_CHEM_KEYS[clade]` — the hingeshells' whole exoskeleton; the pale joints hold their lightness, the eyes and
  mouths never move, PAL_FIXED as palVariant; `''` for a clade with no keys), a geometry per kind, age and class in `KIND_GEO` (`kind~@cls`;
  buildKind swaps the preset for the build and puts it back); and, for a clade with `GRAMMAR.moult`, the **soft state**. `coatFor` takes the
  fields as a fifth argument and applies the class to a drawn coat. Cost: none per spawn beyond the build (40 sickles 17 ms either way); the
  cache held 18–29 class geometries over a tour of the island.
- **The individual's variants (v11.225; VARIETY.md; creatures_defs.js `VARIETY`, `VARIETY_CLADE`, `GROW`, `MORPHS`; creatures_ai.js `indiv`,
  `variantOf`, `variantSpec`, `variantDef`, `indivSeed`, `palMorph`).** A kind with a `VARIETY` row (v11.225: plumb, ortho, great, rasp) is, at its
  spawn, an individual of its **seed** — `indivSeed(cell, entry, its place among the entry's in the cell)`, so a cell shows the same animals each visit
  while its counts hold (the person, 23 Nov 2026: "the fixed locations feel good"); a juvenile grown up, a moult and a hardening keep it (`opt.seed`,
  `c.seed`). The seed draws a **morph** by the row's frequencies (the rare one 2%: the person, "1 in 50"), an **age rank** q (old past the row's `old`
  0.9), a **proportion set** b (of `sets`, the clade's default; set 0 the type) and its share of the **range**; its size is `GROW[law](q, size) × (1 ±
  range)` (`shell`: half the adults between the band's least and the type, the oldest few to its most — the plumb 0.85–1.5, so 13 m typical and 20 m
  old since v11.511) and replaces VARY's ±15% (whose draw is still taken from the cell's stream, so every draw after it holds). The variant (`morph.set`, `o` if old)
  is shared by every animal that is it: its spec (`variantSpec`: the row's `vary` params moved by up to their fraction, drawn from the kind's own seed,
  clamped to the registry's believable band widened to hold the type's value; old, the shell takes `oldShell` — a straightshell's tip shed, its shell's
  capsule shortened with it), its def (`variantDef`: a flat copy of the kind's with `defPhysics` on its own spec — speed, turn, accel are its), its
  palette (`buildKind`: the morph's transform, then `MORPHS.old` if old — the shell and band faded — then the place's class; untouched keys exact), its
  tape and its geometry (`KIND_GEO` `kind#key@cls`). A kind builds at most `max` (the clade's: ringmouths 12, hingeshells 10, slowbloods 6, drifters 4 —
  the person: "ringmouths in general should vary the most"); past it an animal takes the nearest built — its morph's type set, the common morph's set,
  the type. The ringmouths' shells take the place's chemistry since v11.225 (`COAT_CHEM_KEYS.ringmouths` shell, band). Not yet: combat's live spec
  and `kgOfKind` read the type's spec (a variant's mass is the type's at its scale); the clades' other growth laws, fouling and scars (VARIETY §7).
  `INDIV=1 node test/preview.js <id>` draws eight individuals at their sizes on one scale; test/variety.js holds it.
  **v11.226, every placed species** (the person, 24 Nov 2026: "variety for more species first"): a row for each of the 38 kinds the ledger places.
  The clade's law unless the row says (`VARIETY_CLADE.grow`): ringmouths `stop` (soft: grown and done, a narrow even band; the shelled keep
  `shell`), slowbloods `never` (an ectotherm's long tail of old giants), hingeshells `moult` (sizes in steps of `INSTAR` 1.18, Dyar's rule, the
  steps inside the row's band, `range` 0.02 so they stay steps), drifters `food` (the place's `nut` first, age second). The old take the clade's
  palette (`oldPal`: senescent, weathered, worn; the shelled `old`). A row without `vary` takes `VARY_AUTO`'s by its parts' and core's kinds (arm
  length, fins, tails, legs, combs, eyestalks, spines, barbels; the core's proportions; a lathe's girth as `prof`'s every radius), a param moving
  only where the spec sets it or its registry default is a number. Morphs: `melanic`, `erythristic` (the coat's pigmented keys, `MORPH_KEYS`;
  `hueTo` goes all the way round from teal so a red ringmouth is red, not yellow), `xanthic` (yellow: the lit shallows' carotenoids, the grazer),
  `leucistic`, and the pattern morphs `banded` and `spotted` (`MORPH_PAT`: their own pattern, drawn with the texels on, and a coat that reads with
  them off — a hard dark back, the floor's paler grey). Uniform (one morph, one set): darter, flicker, sifter (the oddity effect), pall, cinder.
  **v11.226.1, a morph's odds follow the place** (the person, 24 Nov 2026: no "random really dark ones in the bright dunes"; the black ridge "a lot
  more often in darker waters or open ocean"; "not deterministic, just chance"): `indiv(kind, seed, P)` weighs each morph's frequency by its favour
  at the place (`favourOf`: `FAVOUR.k` 0.08 + 3.12·f², the term `MORPH_FAVOUR`'s — melanic and erythristic `dark`, xanthic `lit`, banded `rock`,
  spotted `floor` — or the row's third element: `lit` for a red from a shore or weed diet, `sand`, `none` for a chromatophore red). `placeOf(ch,
  pos)` reads the place once at the spawn: `dark` the most of the light lost with depth (`smooth(−15, −250, y)`), the ground's tone near the floor
  (`GROUND_TONE` by `coatClassAt`'s class — lime and sand pale, rust mid, manganese and sulfide black, fresh basalt +0.35 — times `smooth(60, 5, y −
  floor)`) and the open ocean beneath (0.85 · `smooth(−80, −450, floor)`); `lit`, `rock`, `sand`, `floor`, `vent`, `nut`. The pale one and the type
  follow nothing. test/variety.js: the grazer's dark morph 1.3% on the bright dunes and 38.8% in a dark place (16% as written); the black ridge 37.3%
  over the open ocean and 2.1% in bright water; the pale one 1.5% in both.
- **The moult (v11.66, `MOULT`):** `frac` 0.05 of a moulting clade's placed adults start soft (never a boid); soft is `c.soft` — the `soft` class
  (pale), `st.soft` 1 (the valves clamp), `b.cover` all skin, state `sit`, laid by `hideSpot` on the floor within `hide` 6 m where a solid stands
  within 2 m; `updateSoft` hardens it after `soft` 0.5 days × mass^¼ out of sight (`harden`: a new adult spawned in its place, as `growUp`); a hard
  adult's `moultT` runs `every` 20 days × mass^¼ × (0.5..1.5) and, out of sight, unheld and not feeding, `moult` replaces it with its soft twin and
  drops its cast carapace (`dropShed`: a Mesh of `shedGeo(kind)` at the floor with the body's yaw, `keep` 0.85 of its scale, `shedT` 4 days,
  `sheds`, `updateSheds`; the cell's `sheds` go with it). `findPrey` takes a soft body of any kind when the hunter's mass ≥ `prey` 0.5 × its
  (`softPrey`). Old sheds as flora: `shedFlora` pushes an entry per moulting non-boid kind that spawns (`shed_<kind>`: `shedGeo` — the body in
  the `shed` coat, valves clamped, rigs left out, flattened, lifted by its clearance; `MAT`, `tints` near white, `s` 0.77–0.89, `sink` 0.08,
  `tilt`, `per` max(1, capacity × `shedPer` 0.5) with `rare` the fraction under one, `envs` the kind's SPAWN envelopes, `top` 0.6 size,
  `maxSlope` 1). placeFloraType reads `envs` (the best of several, `envsW`) and `rare` for any entry.
- **The stun** is every role's since v11.66 (updateCreatures, before the roles: the finback's blow, the ram's).
- **The player moults too** (v11.76, line.js): the same clocks and the same soft state on the player's body, by the world clock — [The player](#the-player).
- **Spawning:** from the ledger (v11.26, [The ecology](#the-ecology)): `spawnChunkCreatures` takes each entry's count from it and
  `placeKind` places it by kind in the entry's groups (`grp`); swimmers get proper water (floor under −5), not the surf; the strand's
  scuttles are an entry with `land`. Kills leave carcasses and nothing respawns; the ledger's births are laid as eggs.
- **The roster's builders (v10.6), placed v10.7:** the fifteen species PLANET proposed — `DEFS` carries their stats (first
  guesses) and `SPAWN` their envelopes; chunks.js `spawnChunkCreatures` has the kinds: `ribbon` (7 flickers), `darters` (9),
  `trio` (3 needles), `trap`/`stone` (lying on the floor at `clear`, any way round, sitting), `hook` (hung 5–14 m up where the
  envelope holds, clear of solids), `pall` (15–135 m over ground deeper than −470, never above −455), and any `floor` def on the
  ground. They are authored in metres at scale 1 (the roster's half-length is `size`; a floor species is built so its feet or
  underside sit `size*0.35` under its origin, the game's floor clearance). Shared kit in creatures_builders.js: `trunk` (plates
  with joint boxes between, the hingeshells' machine look), `leg` (two segments, a knob at the knee, an optional hook), `flapRow`
  and `flapWave` (a paddler's flaps down one side as one mesh per phase, three phases a side, beaten in a metachronal wave),
  `mouthRing`, `coilShell`; in parts.js ~~`eyeRing` (a prey ringmouth's mantle ring)~~ `eye` (v11.480), `stalkEye` (hingeshells), `G.quad`,
  `trunkPose` (a chain running forward from a head: the hose's proboscis) and `armRing`'s `web` option (each segment carries a
  quad out to the mid-angle of its neighbours at the radius of the pose `web.spread`; the halves meet in that pose and shear a
  little off it — the pall's net). Draw calls at near LOD: tread 15 (fourteen legs, each its own pivot), sickle 12, comb 10, trap 8,
  hose 8; the far LOD bakes each to one.
- **The body frame** (v11.18): `compile` puts the hull in a group `B.frame` with the fins, the tail's hinge and the mouth's cap; the
  slowbloods' sway (the tail part's `body`) is the frame's rotation.y, so all of it moves together. Rigs are skinned in the creature's
  frame and stay in `g`; a rig with `ride` (the mouth tentacles) has its rest points yawed by the frame after the hooks. A new part that
  adds meshes which should sway with the hull adds them to `ctx.bf`, not `ctx.g`.
- **The far pose and `lodNear`** (v11.18): `spawn` runs the idle anim and `rigRest` on every rig before the far bake, so a far creature's
  arms and lines are as they will be; `DEFS.x.lodNear` overrides `45 + 4·size` for the long-appendaged (sailer 130, greatsailer 230,
  pall 110, deepbell 90, lurker 75).
- **The current** (v11.18): `c.carried` — a sitter, a grounded body, a trap or a floor crawler is not advected; a swimmer is, and `seek`
  and the boid steer subtract the current from the wanted ground velocity (`curComp`, clipped to `CUR_FIGHT` 1.2 × the speed asked), so it
  faces upstream and holds station, swept only by a current faster than it.
- **The beat** (v10.8): an anim's swimming phase comes from a `swimClock(f0, f1)` (parts.js) — advanced by `(f0+f1*spd)*dt` each
  call — never from `t*f(spd)`, which is a phase whose rate is `f + t*f'*dspd/dt`: minutes into a session any change of speed
  spun the beat at hundreds of rad/s (the v10.7 "janky physics"). A pose that switches on a state (the jet) goes through an
  `easer(rate)`; one that switches on a speed blends over a band with `smooth`. `test/anim.js` measures the tail's angular
  speed and the arms' tip jerk through accelerate/cruise/turn/sprint/coast two minutes in and fails on a spin, a shiver or a fling.
- **Action states:** every anim takes `(t, spd, st)`; besides `st.jet`/`st.pulse`/`st.withdrawn` the new builders read `st.tell`
  (0..1, the hydraulic tell — limbs cock, eyestalks rise, the body swells) and `st.strike` (0..1). The bestiary drives them on a
  clock (tell over 0.6 s, the strike in 0.15 s, both let go over 0.7 s); the AI will drive the same two numbers when the mechanics
  pass comes (PLANET, Hooks: burst-and-coast, the tell before a strike).
- **The bestiary** (`zoo.js`): `#zoo` in the URL or `z` on the menu; every species in `ROSTER` (creatures_defs.js: clade, family,
  niche, `floor`, `new`) shown one at a time at the peak — the menu's site, so the game's own light, fog and water — floor species
  at the floor clearance, swimmers mid-water, the camera orbiting at twice a bounding radius, clamped under the surface and off
  the floor. Arms and tails simulated as in the menu. Caption: name; clade, family; niche; half-length; "built, not yet placed".
  Keys: left/right (a/d) step, up/down (w/x) cycle the coat (v11.8: the species rebuilt in a palette variant — `PAL_VARIANTS`,
  `palVariant`; the caption names it; eyes and pupils untouched; nothing in the world reads it), space or a click fires the action,
  s toggles a cruising speed, drag turns, wheel zooms, z or escape returns; touch: drag turns, a tap on an edge steps. The menu's
  column is hidden meanwhile and restored on return (`menuPage`, v11.47; the menu shows no creatures since then).
- **The start and continue (v11.189, analysis_loading.md; main.js `BOOT`, `bootTick`, `warmPrep`/`warmStep`, `bootSlot`, `bootFinish`; shell.html `#boot`,
  `#bootline`; save.js `slotWorld`/`slotPlayer`; menu.js `menuContinue`, `CONT_NEAR`; test/boot.js).** The page is black with the title in its menu place before
  the game's script runs (the build runs it after the first paint), the line under the title sliding while the scripts hold the page. Then, nothing drawn:
  `store` (the slots read; the camera note's slot — `tethys.cam` names it since v11.189 — has its world opened under the camera: clock, ledger, falls; the
  cells wait for it), `load` (the warm-up a program or two a frame, `BOOT.warmMs` 20; the cells and far regions streaming with `BOOT.budget` 24 ms a frame;
  the line their share done), `settle` (the world drawn behind the black — the first frame builds the pipelines — until a frame under 50 ms or 3 s; the
  line pulsing), then the black fades over 3 s with the title where it was and the column rises `MENU_RISE` 2.4 s later. Continue enters the slot whose
  world is shown, if its body is within 60 m of the camera: no fade, nothing reloaded (the same cells; test/boot.js); otherwise the latest slot through the
  fade, as `saves` (the list) does. Leaving the menu before the boot is through (a game, the bestiary, a test) finishes it at once. The world shadows'
  depth programs are warmed only with that switch on (46 programs at the boot's end, 72 before).
- **The menu and the saves (v11.47, `menu.js`, `save.js`, shell.html `#mlist` `#msaves`):** the world under the title screen's camera —
  v11.47.2: a table of shots, `MENU_SHOTS` (`sea`: 6 m over the water at (700, −700) looking (−0.55, 0, 0.835), the horizon mid-frame and the
  island's one cone on it, the start; `caldera`: the v11.13.1 shot over the peak, kept, unused), overridden after any play by the camera of the
  moment you last left, died or saved (`camNote` → localStorage `tethys.cam`, synchronous, at every autosave, esc, pointer release, page exit
  and death; `camRead` at boot; `menuCam` sets the camera, the shot and `player.pos`, which the cells stream round; `layoutMenu` restores the
  shot after the bestiary or the lab) — the title, and a column in the centre of the screen in a soft dark halo (the words sit on white sand;
  v11.47.1; near white since v11.47.2) that rises over 1.6 s a second after the fade clears (`MENU_RISE` 3200 ms from boot, `MENU_RISE_BACK` 1200 after play, `#mlist.up`),
  the whole menu fading away after `MENU_IDLE` 12 s without the mouse moving and back on the first move (since v11.202 the idle menu also draws at ~30 fps, `MENU_IDLE_IV`: the screen's rate for a screen nobody watches cost the CPU 3 ms a frame) (`#menu.idle`, `updateMenu`, the wall
  clock so a throttled loop still idles on time) — `new game` (`startNew`: the world cleared, `ecoReset`, `t=0`, the finback
  at the peak, a new slot `game N` written at once), `continue` (the slots newest first: name, clade, time played, when; click loads
  `startFrom`; `export` a .json; `delete` asks `sure?` once; `import a file`), `options` (the effects list), `creator` (the lab as the player's,
  once `PROFILE.creator` — opening the lab at all grants it, or `#creator`). Esc in play with the pointer free saves and returns (`toMenu`; with
  the pointer locked the browser keeps the first esc, so twice). A save record (`SAVE_V` 3 since v11.69 — the line and `over`; 2 since v11.68): the player (clade — the preset's id, spec — the whole spec its body is built from, pos, yaw, pitch; a version 1 record, or a spec that no longer compiles, loads as the preset its clade id names: `cladeOfRec`), `t`, and the ledger's
  `n/k/ke/cd/ow`, `done`, `last`, the tally — the loaded cells counted as `ecoTick` counts them (`popRows`), run-length coded since v11.58
  (`rle`/`unrle`: a run of k equal values is `[v,k]`; 0.30 MB and 28 ms for 14,400 cells, raw was 6.6 MB and 105 ms; an older raw record decodes as itself). Stored in IndexedDB
  (`tethys`/`kv`; localStorage, then memory, as fallbacks; callbacks not promises so the headless tests can drive it; `navigator.storage.persist`
  asked for). Written every `SAVE_EVERY` 30 s of play (`updateSave`), on esc to the menu, when the pointer lock is released (the first esc
  from locked play, v11.47.1), on `visibilitychange`/`pagehide` — and on `pagehide`/`beforeunload` a synchronous shadow copy to
  localStorage (`saveShadow`, `tethys.last`), since IndexedDB's put may not finish before the page goes; `saveRefresh` moves it into the
  store at the next boot. **The list reads summaries** (v11.195): every slot has a small record beside it, `sum:<id>` (`slotSum`: name, made,
  played, time played, clade, the spec's id, the generations, over, the dead and the last cause, where the body is), written in the same transaction
  as the slot (`slotPut`; delete takes both, `slotDel`); `saveRefresh` reads only those, by key range (`storeSums`, with the store's keys to find a
  slot without one — a slot from before, read whole once and given its summary). A slot is read whole (`slotGet`) only when it is continued,
  exported, or is the boot's last; a long-played slot is tens of MB of ledger, and the old list (`getAll`) read every one at boot and at every
  return to the menu — ~2 s each on the person's home machine (#141). **A save in play is in slices** (v11.196): the ledger is written as
  binary streams of runs (`SAVE_V` 4, `pop.bin`: a table's kinds end to end, `v` the values at r3's rounding as a Float32Array, `c` the run
  lengths as a Uint32Array; `popBin`), stored in IndexedDB as Blobs (`slotPack`, `slotUnpack`; a typed array the put copies on the main thread at
  ~2.6 ms a MB, a Blob it takes by reference); the autosave, the pointer's release, a clutch and a child save in slices (`saveSoon`: the record's
  header at once, the ledger walked `POP_SLICE` 2¹⁹ values a frame — `popJob`, `popStep` — `done` before the counts so a census landing mid-walk is
  saved undone and made again at the load, and from the start again if a patch's slot moved; ~47 frames). A death, a new game and the page leaving
  save at once (`saveNow`). To the menu (v11.204) the walk begins at the key (`saveLeave`: its header that moment's), the fade to black's 380 ms
  walks it, and `saveFinish` walks what is left at the fade's end, under the black, before the world is cleared — the key 75–270 ms → under 1. As text (the shadow, the localStorage store, an export) the streams are plain arrays (`slotJSON`).
  A record of v11.58–195's arrays of runs loads as it did. Loading: every cell
  out (`worldClear`), `popLoad` (a save from another roster starts fresh with a warning), `playerBody`, `cellsAround` (the 3×3, boot uses it too).
  The profile (`PROFILE`, one record): the creator's key; `seen` — species, clades, cores, part `kind:style` for anything drawn within `SEEN_R`
  30 m in play (`seeSpec`) and the player's own clade; the creator's saved creatures. Nothing is written before the stored profile is read
  (`profileLoaded`). Per person, not per save — open (HANDOFF). The creator's gate in the lab: `lab.player`, `labOk`, `labStyles`.
- **Previewing a builder without the game** (`test/preview.js`): `node test/preview.js sickle trap` renders contact sheets to
  `test/preview/<id>.png` — four views (three-quarter, side, front, top), idle and action — with real geometry (`test/geo.js`
  gives the stub's primitives — three's points since v11.120.2, random to v11.120.1 — the triangles three makes) and a software Lambert; the ground line in the side and
  front views is where the game clamps a floor species. Not the game's light or fog, but the shape, proportion, palette and pose
  are real; view the PNGs before asking the person to.

## The ecology

The world's population is a ledger (`src/ecology.js`, v11.26), not a spawn table: `creatures_defs.js SPAWN` gives every entry a
**capacity** per cell — `n` individuals at full tolerance, times the envelope's mean tolerance over the cell (`ecoCap`) — and the ledger
`POP.n[entry][cell]` holds the count that lives there now. A cell that loads spawns its count (`ecoTake`, rounded by its rng; the ledger
keeps what stood) through `chunks.js placeKind`, the one placement routine per kind; a cell that unloads writes its living back; a death
debits. Nothing respawns. The unloaded cells run the model; the loaded cells run the same ecology live.

**The tiers (v11.105, GLOBE §10.1 step 3; ecology.js `ECO_FB`, `ECO_PT`, `PATCH`, `ECO_R`, `ECO_SLOTS`).** The ledger keeps cells one by one inside
the fine box (`ECO_FB`, aligned to patches: the v11.65 square; while the world was that square, v11.105, all of it, with no patches). Since
v11.106 the patches tile the world from cell `GRID0` (`ecoPI`, `ecoPJ`, `ecoPOf`; 82², 5,824 coarse round the box), and the box is v11.105's
ledger to the float (40 days of the census, every kind: nothing crosses between the tiers). Past it the world is coarse: patches of `PATCH` 8×8 cells (1.72 km), each one ledger cell (`ECO_PT`: n, k, ke, cd per
entry). A patch's census (`ecoPatchCap`) samples a 16×16 grid, 2×2 a cell, caps each cell at the entry's `max` and sums the 64; for each hunter
entry it tabulates the response its cells would give (`P.rc`, `RC_S`: the mean over its cells, weighted by its capacity, of the type-III
response to the prey its reach meets with the prey laid as their capacities lie, against the patch's prey biomass over that reference) — the
response is not linear and a hunter that lives apart from its prey meets less than an even mix gives. The patches run the model at their scale
(`ecoPatchGen`: the hunt read off the table, `ecoPatchResp`; the take, the cap, the births, the deaths, the starving and the falls as a cell's;
the drift to the four neighbouring patches at `ECO.mig/PATCH`); nothing crosses between the tiers. Near the player a patch splits into its
cells (`ecoSplit`: one of `ECO_SLOTS` 64 blocks of 64 at the end of the fine tables, each cell censused on paper, the patch's count laid on them
by their capacities) — the nearest within `ECO_R[0]` 2.5 km each tick, and on demand when a cell loads in a coarse patch (`ecoCellOf`) — and
merges back past `ECO_R[1]` 4 km with none of its cells loaded (`ecoMerge`: the counts summed, not what they were owed — a fresh cell's owed
birth starts at a random phase and is not population). **v11.112:** the coarse patches are censused near the player — at boot those within
`ECO_PR` (40 km), nearest first (1,348 round ours with the box patched small; ~800 as built, against all 5,824 to v11.111), and as the player
travels `ECO_PN` (8) a tick (`ecoCensusNear`), each settled on its own (`ecoPatchSettle`: its hunters at 0.8 of what its prey allows, off its own
table); past it a patch waits uncensused and out of the model, its animals at their equilibrium until the player comes. Every lookup by cell goes through `ecoId(i, j)` and `ecoIJ(c)` (the old `i·NCELL + j`
inside the box); the model's neighbours inside the box are the old arithmetic. The save carries the patches and the slots when there are any, but
not the hunters' response tables: a load's pass of the paper census (`ecoGen(true)`) rebuilds them from the samples, the counts the save's, and a
patch waits for its table before the model runs it (`P.rt`; v11.106 — a v11.105 save with patches would have thrown); a save from before v11.106
(its tables 57,600 cells, no patches) keeps its cells and has its patches censused.
test/ledger.js, with the box patched to the middle 112² cells: the 704 coarse patches' capacities 0.999 of the same cells' fine census (every
kind within 1%), their counts after 40 days 1.026 of the fine model's — every kind within 10% but the deep hunters the abyssal (0.75) and the
sickle (0.57); split and merge conserve every entry; the bubble keeps within its slots; a cell loaded in a coarse patch splits it and spawns;
the save brings it all back. The model's step costs ~6% more for the lookups (the census's 6 days: 21.6 s against 20.3).

- **The model** (`ecoModelGen`, a piece a frame every `ECO_STEP` 3 s). Per game day: births `r·n·(1−n/K)` with `r = r0·mass^-¼`
  (`ECO.r0` 0.12), natural death `m = 0.1·r`; a hunter kind's need `q0·mass^¾` (`ECO.q0` 0.05: five percent of its mass a day at unit
  mass, less for the big), met times `A²/(A²+H²)` — A its prey's biomass (mass × `stock`) within its reach (`ecoReach`: the cell under
  a 60 m home, the 3×3 at half weight to 300, the 5×5 with the ring at a quarter beyond), H `ECO.H` 4 days of one hunter's food — the
  take spread over prey kinds and cells by weighted biomass and capped at `ECO.take` 0.35 of a kind in a cell a day; the kind's condition
  `cd` follows the fraction of its ask it got; it breeds by `cd` and starves under `ECO.starve` 0.35 at `0.35/cycle` a day scaled by the
  shortfall; **its capacity is the envelope's times `0.1 + 0.9·response`** (`POP.ke`) — predators are where prey is. Then a drift of
  `ECO.mig` 0.03 a day toward the four neighbours' free capacity, hunters ×(1+4(1−cd)). Immortal kinds (no `prey`, hp ≥ 1e8, not
  edible) sit at capacity. Loaded cells breed only, and since v11.31.2 into `POP.ow` — **the births a loaded cell is owed** — and not into
  `n`, which there is the living and is pinned to them by `ecoDebit` and `ecoWriteBack`; the logistic reads `n + ow`, the natural death
  `m` still comes off (nothing dies of age in a loaded cell, and nothing is born there either until the clutch), and `ow` survives an
  unload, which is what `n` never did. It starts at a random phase, `rng()·min(1,K)/Q.creatures` in `ecoCap` (a population is not
  everywhere at the same point in its cycle; every cell starting at zero was why the first clutch took two game days).
  `ecoSettle` starts the paper hunters at 0.8 of `ke`. v11.381: at the boot's census's end by `ecoSettleGen`, `ECO_PACE` pieces a frame in the model's place (`POP.due`).
- **Derived per kind** (`ecoOf`): mass = size³ (the unit is the metre), `stock` (def; the small forage: flicker 8, darter 8, rasp 8,
  scuttle 4, picker 3, grazer 3 — one drawn stands for that many, as the snow's points do), food = mass × stock, r, m, cycle
  `ECO.cyc·mass^¼` days (fed to starving), need, meal = need × cycle, prey (kinds), mortal, grow. A def may override `r`, `cycle`,
  `need`, `meal` (the stone: `cycle` 5, torpid; the abyssal 10).
- **The stations (v11.223; CLADES, The radiation; `creatures_defs.js STATION`, `stationW`, `gridRise`; `chunks.js stationPoint`).** Habitat's second
  scale: where in its cell an animal stands (the envelope is the first, the cells; the clock the third). A kind names its stations (`DEFS.station`), each a
  score 0..1 at a point off the ground round it, the kind's their product: **wall** — the rise to the highest neighbour over their distance, a smooth step
  `lo` 0.3 to `hi` 0.75 (an 11 m to 27 m face over 36 m; 0.45–0.9 to v11.223), and none where the face tops out under the body's `deepY` + `reach` 10 m; **lee** — still water,
  1 at `flow` 0.2 to 0 at 0.5. `ecoCap` multiplies each of its 36 points' tolerance by it (its 6×6 grid, 36 m apart; `ecoPatchCap` the same on its 107 m
  grid, where only a tall wall shows), so a cell with no wall holds no plumb; `placeKind` stands the animal at one of 64 jittered points over the cell drawn
  by its score squared (the rise to a neighbour 36 m off in eight directions, the wall's way kept as `c.wallD`), or places none — the ledger holds what
  stood. Within ~5 km of the centre 145 cells have room for plumbs (54 to v11.223); over the old square ~5% of wet cells have a 30 m face (test/plumb.js finds one at cell (118, 119): x −430…−215, z −215…0). **canopy** (v11.227, the quill) — the weed forest's stalks: the stipe flora's own envelope (`h` −54…−16, `sub`, `nut`, `flow`, `young`) by `envW` on the point's fields, so the quill stands where the stalks stand (`stationW` takes the fields, not the flow alone). A station kind with a `grp` is placed in
  groups round the station's point, each over its own floor (v11.227.1: the quills' stands of five). Four more are
  proposed (lip, edge, open, crevice); a kind names none and nothing changes for it.
- **A gas shell's floor (v11.223; `DERIVE_K.chamberY` −450, derive's `deepY`, `d.deepY`).** A body whose build is gas-chambered — the ringmouths' shells
  (coil, rasp, great, ortho, plumb) and the sailers' floats — is held above −450 every step (`updateCreatures`, after the floor's clamp; not while held:
  its holder takes it), and `reachable` keeps `findPrey` from anything more than 2 m under it. The person (23 Nov 2026): no exceptions for any animal.
  The ortho's envelope stays `h` −800…−100: that is the floor of the cells it lives over, and it was placed (`openY`) and wandered (`setWander`) above
  −420 there already; what it lost is the dive after a picker on the deep mud. **The player too** (v11.223.1, the person: "no rule skip"): the clade
  object carries derive's `deepY` (player.js `playerClade`), and `updatePlayer` slows a descent over its last `DEEP_SOFT` 12 m and stops it there.
- **Hunger, live** (`creatures_ai.js hungerTick`): `c.hunger` 0..1 over the cycle; hunts past `ECO.hungry` 0.4; the chase bursts
  (1.6× for 2 s, tired by 6) and gives up at `ECO_CHASE` 9 s on anything but the player; a kill takes `food/meal` off; `feed` state at
  a carcass; starving at 1, dead at `STARVE_T` 1.2 cycles past. Ambushers `findPrey(c, radius)` when hungry; traps past 0.16. **The player
  runs the same three functions on its line kind (v11.73, `eaterK`)** — see The player, The stomach.
- **The cast** (v11.31.2, `updateHunter`): the nearest animal a hunter eats sits 35–50 m off on the shelf against a `detect` of 9–17, so
  a hungry hunter's 0.4 s scan runs out to `HUNT_SEEK` 4 × detect; inside `detect` it chases, further out it steers its wander at the prey
  and swims at `HUNT_CAST` 0.8 of its speed instead of its cruise (0.45–0.5, which never closed on a school drifting at its own). Only at
  prey within `HUNT_HOME` 1.5 × `home` of its home, so a hunter stays its patch's resident and the chase that follows is inside the leash
  that drops one (1.9 × home). It costs nothing: the same one `findPrey` call, a wider radius. Over 60 s of shelf play it took kills from
  18 to 27, the hunter role's mean hunger from 0.47 to 0.43 and the share of it sitting at hunger 1.00 from 13% to 8%.
- **Carcasses**: `kill(c, by, whole)` — whole (the player's bite, prey under 0.35 of the killer's meal, a flicker) removes; else the body
  stays (`carcasses`), is limp, sinks at its build's speed and lies on its flank (v11.487, eating.js, EATING.md §3; to v11.481 1.6 m/s and a roll to `lieQ`), mass 1e6 for contact, `flesh` = mass decaying over `ECO.carc` 0.45 days,
  eaten at `eatAt` (a hunter min(mass/75, meal/20) a second; a scavenger mass/40); gone at flesh 0 or 1.5× carc. `def.scav` is a
  scavenger's smell radius (`scavenge` in the grazer's and the watcher's update: walk to the nearest, eat).
- **Eggs and juveniles**: `ecoTick` lays what the ledger owes a loaded cell (over the living and the unhatched) as a clutch
  (`layEggs`: up to a group, near an adult of its kind, on the floor, clear of solids; a mesh of seven spheres by clade, `MATT`, scale
  `0.12·size^0.6`) that hatches after `ECO.hatch` 0.25·mass^¼ days at the clutch (`placeKind` with `at`) as juveniles (`spawn` with
  `juv`: `juvDef` — a def chained to the adult's with size, speed, flee, reach, hp, dmg, radius, lunge, detect, clear, food scaled at
  `ECO.juv` 0.55; geometry cached as `kind~`) that `growUp` after `ECO.grow` 1·mass^¼ days when out of sight (dp > 90 or hidden). A
  clutch is a carcass to another kind's scavenger from half its smell; eaten down, `n` falls and the ledger is debited. Land and
  surface kinds walk in out of sight instead (`kindPoint` with `off`: > 110 m, or behind the camera past 30).
- **On paper**: `test/census.js [days]` — capacity, derived rates and the model with nothing loaded; fails on a collapse under a fifth.
  The equilibrium it prints is the world's population; tune `n`, `stock` and the envelopes from it, never by adding a place.
- **Where the player is**: `test/live.js` — the whole game booted headless, the ecology clock driven four game days with the cells round
  the peak loaded (clutches laid and hatched), then 60 s of real frames and a table of every hunter kind: mean hunger, the share of it at
  hunger 1.00, the share hunting, and how far the nearest animal it eats actually is against its `detect`. Fails if nothing is laid,
  nothing hatches, nothing is killed, nothing chases, or over a quarter of the hunter role is starving.
- **Costs**: the model 26 ms whole over the world's 57,600 cells (v11.93.3; 73 before; sandbox CPU), one of its ~2,000 pieces a frame, then again
  3 s after it ends; the paper census ~4.5 s over the first 1,800 frames (32 cells a frame); the readout's
  fourth line (`ecoLine`) sums the ledger for a few kinds every frame the readout is open, and `owed` over the loaded cells only.
- **The rate to expect**: a cell of 26 flickers owes about half a recruit a game day, so one entry in one cell lays roughly every two
  game days; over the ~25 cells loaded round the player that is a clutch every 10–30 real minutes, more as the owed builds. The readout's
  `owed` is the number to watch: it climbs between clutches and drops when one is laid.

**The fields in the table** (v11.66, the hingeshell variety pass): the hingeshells' `SPAWN` rows read `expo`, `rel`, `shel`, `flow`, `nut`, `young`,
`heat`, `turb` and `grp` where the mechanism says, not the depth alone (creatures_defs.js, the comment over the table); the raptor family's hood,
lash and ram spawn (the hood as an `ambush` at its own clearance to v11.83; a `hunter` of size 2, reach 4.6, since v11.83.1 — the person: "just another variant for a player-sized predator"), and five new kinds (sifter, cinder, wedge, plough, relict —
PLANET's roster). Envelopes are drawn against a per-region capacity table (K at 2×2 samples a cell, split ours / the giant / the sill / the basin):
the giant's shelf is ~30× ours, so a world K is mostly the giant's. **The 120-day census is the rule** (`node test/census.js 120`; `--test` runs
40 days, which never saw the abyssal collapsing 70 → 12 over the sill's flank and the far floor where no comb is within its reach — its band is the
rim now, h −560..−380 with `nut` ≥ 0.25). **v11.227: the abyssal fed.** By v11.226 the rule was broken and unseen: the abyssal fell 392 → 73 in
90 days. Its two prey, the comb and (since v11.227) the hoop, are slow-breeding giants; it took ~1.8% of their biomass in its patches a day, they make
at most ~0.5%, so it ate them down until its response failed and starvation (7 a day) outran its births (0.4). An apex is a generalist: the
ortho, which shares its water and which nothing hunted, is on its prey (the sperm whale and the giant squid). The census: the abyssal
2,017 → 1,654 at day 150 as it crops the orthos in its own patches, then settling near half its start (in the patches 1,014 at day 225, its
least ~970 at day 325, 995 at day 350 and rising) — the number its prey's production feeds; the ortho 21,280 → ~12,900, steady from day 150 (15,623 at day 120 with
nothing eating it). A soft (moulting) body is prey to any hunter big enough, live only: the paper model knows nothing of it.
The `mid` flag on a boid's def keeps its ribbons at their own depth (placeKind `openY` 10–50 m up, `updateSchools` ±12 m about home, 8 m off the floor).

**The index** (v11.65, ARCHIPELAGO step 4): the tables stay dense (five per entry over 57,600 cells) but every loop of the model, the settle and the
drift walks `POP.cells[ei]`, the cells the entry has any capacity or count in (`POP.kcells[kind]` the union for the take's cap). `ecoMark` adds a
cell when `ecoCap` first knows it or a later capacity is above zero; a cell never leaves; `ecoIndexAll` rebuilds the lists from the tables after
a save loads. The breeding loop is per entry over its list. The cost is the habitat's: the basin's 43,000 new cells add two or three floor kinds'
lists, not 37 entries' worth. The paper census (`ecoGen`, 32 cells a frame) takes ~30 s after boot over 57,600 cells.


### Carcass falls (v11.99, DEEP.md §4)

creatures_ai.js: `FALL` (`size` 5 m, `scav` 1–3 days by size, `rich` 10, `mat` [3, 40], `bury` [60 apron, 150 ooze], `max` 400, `anoxK` 0.05), `FALLS`
(records: kind, place, `m0` and `flesh` in the ledger's mass, `tF` its clock, `tB` the flesh's end, `yaw`, `seed`, `anox`, `apron`). `fallState` is a
fall at a day; `kill` makes one from a big carcass (the carcass's flesh then by the record's clock, `updateCarcass`); `fallDeath` from the
ledger's dead off-screen (ecology.js, behind `FALL_ON` so test/census.js runs without it); `fallsLoad`/`fallsUnload` with the cell
(chunks.js); `fallShow` the bones, mats and the draped patch (`fallPatch`) as a group in the cell; `fallsTick` each `ECO_STEP` buries and
rebuilds; the save's `falls`; `falls()` in the console.

## The player

**v11.309: the player is a species of the world, and the hingeshells' founder walks** (PLANET, No player species; the person, 10 Dec 2026: *"let the player begin as a land animal … right now I flop around on land"*). The roster's `soft`, `fin` and `coil` and `CLADE_PRESETS` are struck; each clade's founder is `FOUNDER_OF` (creatures_defs.js): the arrow, the needle, the scuttle — `CLADES` in that order, and the fallback `founderOf` gives a spec with no `founder`. The kind of body is `bodyKind` (player.js: a coiled ringmouth `coiled`, another ringmouth `arms`, anything else `other`) and `C.kind` is what `PLAYER_GRIP` and the crusher's `preyClade` read (and a line's `lineId`). A body with legs starts on the strand (`startSpot(C)`: ground within `START_LAND` 5.5–14 m, over spring high water and the swash) and walks there (v11.78's `WALK`); a swimmer still starts in the shallows. A save played as an old preset is deleted as the list is read (save.js `OLD_CLADES`). What follows (v11.75) names the presets as they were.

**v11.75: any species of the roster is a founder, and nothing about the player is a hand number.** `CLADE_PRESETS` (player.js) is three names — the roster's players, and the kind of body a spec is (`presetFor`: a coiled ringmouth, another ringmouth, anything else; combat.js `PLAYER_GRIP` and the crusher's `preyClade` read the id). The numbers: speed, accel and turn `derive`'s (v11.71: soft-arm 8.1 / 3.12 / 5.13, finback 6.2 / 2.01 / 3.08, coilshell 4.0 / 1.84 / 2.51); the contact mass the creatures' rule (size cubed); the third-person arm the body's length (`CAM_BODY` 1.04 + 1.79 × derive's `length`: soft-arm 6.5, finback 7.5, coilshell 6.3, a sickle 21); the jet's squeeze derive's `jetImp` (`DERIVE_K.jetImp` 1.235 × the top speed, × `jetShell` 1.417 chambered: soft-arm 10, coilshell 7, arrow 7.6); the sprint derive's `burst` by the propulsor (`DERIVE_K.burst` undulate 1.75, flap 1.6; none for a jet, a walker, a bell or a sail); a legged body's strand speed derive's `walk` (the legs' Froude speed whatever the mode); venom and immunity the founder species' `DEFS` row (creatures_defs.js `founderDef`: the spec carries `founder`, the id its line began from, and `DEFS.soft/fin/coil` are rows for the presets — the seam LINEAGE §8.2's derived DEFS replaces; the line's young run the same row on their own body, line.js `lineKind`); a founder whose row hunts nothing runs no hunger clock and its clutch costs nothing (the world's grazers have no stomach on the model). **An ability is a part's** (`ABILITIES`, the stand-in for the ganglion model of CREATOR.md; the first that fits is Q, none when nothing fits): ink the mantle core, stun a tail that swings, withdraw a coiled body with a shell at least its own radius wide, ram the `weapon:ram` blow (the world's `RAM` on the nearest body ahead: stunned, thrown, nothing through), shut the valves (Q held: still, sinking, the covering `shell` over every capsule — combat.js `coverAt` reads the player's state, a hold on it re-reads its covering every frame; not invulnerable, the edge decides). **The founder picker** (menu.js `founderList`, `founderClade`; shell.html `#mfound`): new game lists the roster's players and every species the profile has seen (`PROFILE.seen.sp`), drifters excluded, in the bestiary's order; a click starts the slot as that species. Nothing judges what can be played (CHANGELOG v11.75, Unseen 1). **Walking (v11.78, `WALK`):** a legged body with its feet on the ground, wet or dry, is a walker — held at the ground plus its kind's clearance (`C.clear`: the founder's `DEFS` clear, else 0.35 × size, the world's rule; a swimmer keeps 1.1), along its facing at derive's `landSpeed` (the legs' Froude speed, no sprint) at `WALK.acc` 8/s, back at `STEER.rev.legs` 0.5 where the legs are jointed pairs (`LEGS_BACK`), the turn about up at the full rate, the pitch the slope along the facing and the lean the slope across it (`groundGrad`, `rollBias` in fx.js `bodyPose` at `WALK.lean` 0.8), its feet kept down a step (`WALK.step` 0.6 × size; deeper is a ledge, it falls), out of the current, a hop on space (`WALK.hop` 2.5 m/s under water, the strand's jump in the air). Off the floor it swims by its build: a flapper with legs swims (`canSwim`: derive's mode is not `walk`); a legs-only body has no thrust in the water and sinks at `WALK.sink` 1.2 m/s to its feet. `test/steer.js`'s walking section (the picker, the scuttle, the ram on the west shelf's slope and the beach above) is the proof. Open (CHANGELOG v11.78): the camera pitching with the slope, the hop and the sink, which legs back, the lean.
`player.js`. Third person by default; `f` toggles first person (v11.18: the camera `F.nose`×scale + `FP_AHEAD` ahead of the nose, the body hidden, the surface-side rule kept). **The camera's field and arm (v11.48, `CAM_K` in scene.js):** `fov` 62° vertical in third person (~94° across at 16:9 — Subnautica's default, the number that made a 55 m reaper read as a shark your size on a flat screen: a wide field renders every animal at about half its true angular size and the screen reads as a window; in a headset the rendered angle is the real one), `fovFP` 62° in first person, `arm` 0 m added to the clade's `cam` (6.5–7.5) in third person. `applyCam` (player.js) sets the camera's field by mode, a compare when nothing changed. Live from the readout, `CAM_TUNE` (main.js): ←→ fov, pgdn-pgup fovFP, ↓↑ arm, Backspace resets with the fog's; the bestiary's arrows stand down while the readout is open. The choice is the person's (14 Sep 2026): 50–55 with the arm at +1.5–2 keeps the body's framing and grows a far animal by ~1.3×; a narrow field costs sight to the sides and can turn stomachs on a fast turn. Nothing is decided; the number in `CAM_K` is where it was. **The player is a spec (v11.68):** `player.clade` is `playerClade(spec, preset, j)` — speed, accel, turn, mass and `bite` from `statsOf(spec)`, `size` the spec's, `jet` and `legs` derive's, and since v11.75 the rest as above (the locks went in v11.71; the presets' hand numbers in v11.75 — `test/player.js` §1 checks the three still come out as v11.74 had them, off the build). j is a hatchling's scale. `CLADES` — soft-arm (ink: predators lose you), finback (tail-strike stun), coilshell
(withdraw: hold; invulnerable, sinks slowly, predators get bored). The jet (the ringmouths with a mantle: shift; v11.NNN, src/jet.js, below); a jet-style ring (the soft-arm's) is held through it as it closes (v11.93.2, `rig.hold` in [Contact](#contact): the keel arms had crumpled and snapped on the first squeeze). Faces its heading (v11.77, the steering below; to v11.76 its velocity, and its arc when airborne). Terrain: gentle slopes clamp you up, steep walls push you back horizontally (`solidPush`, then the floor clamp, then
the pads; bodies and arms in `creatures_ai.js` after the creatures have moved, then `finishPlayer`: pose, arms, camera). Death is seen first (v11.NNN, `dying.js`; COMBAT.md §5), then the fade to black; in a slot, you continue as a child (the line, below) or the save is over; without one (the tests, the lab) the respawn at the peak. The bite and the grab are [Combat](#combat) (v11.31): the bite gulps small forage (heals), eats
at a carcass, or wounds; the grab (right mouse, r) holds. The player's food is arrow squid, needles and scuttlers, and what it kills. Open question, never answered: should clades differ in *what they can reach* (crevices for soft-arm,
surface air for finback)? Any persistence, or is a clean cold start the point?

**The steering (v11.77; the person's decision, 21 Sep 2026: every animal must be playable without feeling strange — steering by heading, no strafing for
swimmers, backing up only where the body can; "if it's a problem I'll let you know, use your judgement").** The mouse sets the heading you want (`yaw`, `pitch` to
`PITCH_MAX` 1.54 rad); the body's own facing (`byaw`, `bpitch`) turns toward it at derive's turn rates by the world's rule (`turnPaceOf`: the rate at the top speed × the
pace's share, floored at `TURN_MIN` 0.35), eased within `STEER.ease` 0.3 rad and capped at the rate past it (`faceToward`; v11.264: left and right at `turnYaw`, up and down at `turnPitch`, each by the fins, a mixed turn at the two rates' ellipse along it; a walker on the floor pivots at `turn`; a creature's chase the same in `seekTurn`) — the finback 176°/s, the soft-arm 294, the
coilshell 144, the hose 147, the sickle 44. The orientation is composed from the facing (`faceQ`, Euler YXZ: yaw about world up, pitch about the body's x), so the body's up
tends to world up and nothing degenerates at vertical — no lookAt against UP anywhere in the player (to v11.76 the body faced its velocity with one: the spin at vertical,
the sideways strafe, the turn to a knock, the snap at the surface). w thrusts along the body's axis (`bodyFwd`); s backs at `STEER.rev` where the body can (a jetter 0.6 —
the funnel turned, the squeeze kicking the way the keys ask) and brakes one that cannot (the coast × `STEER.brake` 2.5); **w, a, d, space and c are together a direction in the camera's
frame and the body turns into it at its rate, swimming where it faces** (v11.77.1–2, the person, 22 Sep 2026: "c and space should function like before … left and right should
also move the animal", then "the animal just moves without changing direction" — v11.76's move vector, `dirK`, with the body turning into it by the composition: a alone a
right angle left and away, w with space a 39° climb, space alone straight up and never a flip; **s is the reverse** (v11.79, the person, 22 Sep 2026: "S needs to be a reverse. You need to be able to swim backwards and use the controls fully") — every body backs along its own facing without turning, at `STEER.rev` (jet 0.6, sculling 0.35, legs 0.5 × what the legs are) of its speed, and while it is still going forward that same thrust is the brake (`STEER.brake` 2.5 × accel); not every animal will back for ever — the person: "later on that can be a cognitive capacity"; v11.77's turn keys struck; space jumps or hops a walker); derive's buoyancy is a drift the pitch trims (v11.264: a sinker's flat fins carry it at speed — the drift × 1 − (v / `liftV`)², none past derive's `liftV`, `liftOf`; `BUOY_V` sinks −0.25, neutral 0,
floats 0.15 m/s).
In the air the facing follows the velocity at `STEER.air` 2 × the rate (a fish flopping on the strand too) and comes back to the heading at its rate: no snap; a knockback is
a push and a flinch. The camera (`finishPlayer`) is the mouse's — the heading's angles, as before v11.77 (v11.77.1: "moving the camera is useless, it just disorients"; the
lead of v11.77 struck) — and the heading is held within `HEAD_MAX` 1.6 rad (92°; 80 in v11.77.1, raised so a alone does not drag the camera) of the body's facing in yaw and pitch, so a flick round the back stops there and the mouse
drags the animal round at its rate: the camera never looks it in the face and never moves on its own; its up is its own angles' (`_m.lookAt` with that up); first person
looks along the heading from the nose. **Nothing about the animal enters the camera's orientation** (v11.80): the look is the heading's, dipped by the constant `dip` = atan(lift·(1−`CAM_AIM`)/(arm+3)) — 9.4° for the finback — with its up composed from that same dipped angle. Until then it was a `lookAt` at the *body* from a position that lags it, so a sidestep swung the view after the animal: `a` alone rolled the camera 3° off the heading with the mouse untouched, and rocking a and d rocked the picture (the person: "awkward jittery … it also rotates the camera … like a lack of antialiasing"). **It goes round the animal with the look, and only follows it at its ease** (v11.502, the effects list's `steady camera`): its place behind the body was eased as one, at 8/s, so a turn of the mouse moved the look at once and the camera an eighth of a second later, and the animal slid 20–27° off the middle of the screen in a brisk turn (180° in a second). **Glide** (`FX.glide`, `glideK`, player.js `GLIDE`; off until the person says): an animal nobody drives keeps its way longer, and s slows it instead of stopping it dead; the thrust's own rate is as it was, so setting off and turning are the same. The three effects that move the camera on their own — the hurt shake, the bite nudge, the fov kick — are the effects list's `camera shake` (`FX.camFx`). **The camera sits over the body, not on its axis** (v11.79, the person on v11.78: "the camera does seem to be a bit directly behind you … contributing to the racing game feeling"): `CAM_LIFT` 0.42 of the arm above the body's line (the finback 3.15 m at an arm of 7.5 — a share, so a 21 m sickle is looked down on as much as a 3 m finback, where 1.4 m flat put every camera on the body's own axis) and the look raised by `CAM_AIM` 0.45 of that lift, which tilts the view down 9° and leaves the animal about a sixth of the frame below centre with its back and its shape in view. **Free look** (v11.77.3, the effects list's `freeLook`, **the default since v11.79** — the person, 22 Sep 2026: "free look should be the default for sure … the game needed those simpler controls and a camera that isn't pulling you like it's a racing game"; `FX_V`/`FX_NEW` in effects.js carry a changed default past a browser that has already saved its choices): the heading unclamped and the body holding its facing until a movement key is down, then turning into the keys' direction; the thrust runs by the body's
alignment with where the keys point (`al`: full within a right angle, none facing away — facing the camera it pivots first, so the old tail-first swim toward the camera
cannot return), and a body thrusting into a turn turns at its full rate whatever its speed (the pace's share is for a body looking round at rest). `bodyPose`'s bank, the compass, the world map and the audio's swish read the
body's own yaw and `angV`. `test/steer.js` is the proof. Open (CHANGELOG v11.77, v11.77.1): the rate at rest, `HEAD_MAX`, the sidestep at full speed, the drift, the pitch limit.

**The editor at conception (v11.72, `line.js`; LINEAGE §13.4).** `x` no longer lays at once: `playerLay` checks the floor and the stomach (v11.73) and
`conceiveOpen` opens the lab as the creator on the parent's spec (`lab.conceive = {parent, gen, budget, at, price}`; the clade locked, `p` off).
`conceivePrice(parent, child)` prices the diff off the registry (`BUDGET`: `param` 1 per believable band, `extreme` ×2 outside it, `toggle` 0.25,
`list` 0.5, a part `add` 1 / `remove` 0.5 / `style` 0.75 × its registry cost, `core` 6, `size` 4 per doubling, `coat` 0.3) against
`conceiveBudget(gen)` = `base` 3 + `gen` 1.5 per generation behind the parent. `conceiveClose`: unchanged or declined lays a copy; changed within
the budget lays the child's spec and plays the sparkle on the clutch; over the budget it refuses and the lab stays. **The fuel (v11.73):** the
clutch is paid from the stomach — `clutchCost(child)` = `LINE.egg` 0.01 × `LINE.n` × the child's adult derived mass in tonnes, `clutchHunger` that over
the parent's meal (the finback's copy 71 kg, 0.49 of its 146 kg stomach; a child of twice the mass 0.97); the bill's `eggs` row shows it against
what the stomach holds, and a child it cannot hold is refused at the close (the lab stays, `lay` greyed, `decline` live — a copy was checked
affordable before the window opened). The cooldown of v11.72 (`LINE.cool`, `coolM`, `coolS`) is gone.
No hard cap on the distance from the parent: the budget is the cap (LINEAGE §12.22, for now). While the window is open the parent is out of
the world (v11.72.1, player.js `playerAway`: hidden, its hold and every creature's target on it dropped; `playerGone()` — dead or away — is what
creatures_ai.js and combat.js ask wherever they mean "is the player there").

**The stomach (v11.73, player.js; LINEAGE §6's fuel half, DIRECTION decision 3).** One rule for every animal (the person, 21 Sep 2026): `player.hunger`
is the clock every hunter runs, on the player's line kind's numbers (creatures_ai.js `eaterK` → `ecoOf(lineKind(spec))`: the finback's cycle 0.78 game
days, need 188 kg a day, meal 146 kg) through the same functions — `hungerTick` in `updatePlayer` (0 fed to 1 starving over the cycle, then `STARVE_T`
1.2 cycles to `die('starved')`, which is a death like any other: the handover or the save over), `kill` (a gulp or the placed act takes the prey's
`food` over the meal off — any prey on the finback's list fills it), `eatAt` (a bite at a carcass is `EAT.bite` 1 s of the world's rate, `min(mass/75,
meal/20)`: 7.3 kg and 0.05 of hunger, twenty bites from starving; a poisoned body sickens instead). Not ticked while the parent is away in the editor.
On the save as `hunger` and `starveT`, kept through a rebody, the child's own at a handover (a hatchling's full). Shown on the readout's `hunger` line
only (main.js, `hungerLine`): no bar by the text rule; how the body itself might show it is the person's (CHANGELOG v11.73, Unseen 1). **v11.85: a body with a sieve** (`derive.filter` > 0 on its line kind — the veil, the comb, the sifter, the ram, or a comb-built child) is a hunter of the swarms on the model (ecology.js `ecoOf`) and runs the same clock; its meal is a swarm passed through (creatures_ai.js `filterPlayer` from `updatePlayer`, `filterIntake`: the nearest swarm within 60 m every half second, the intake while inside its cloud), and the readout's line says the sieve's m², whether you are in a swarm and how much of it is left. A founder with neither prey nor sieve (a grazer) still has no stomach on the model.

**The modes (v11.74, `line.js` `BREED`; LINEAGE §3, §12.26–28).** Reproduction is read off the body (`breedOf`): a slowblood is `slowbloods` — 4 eggs at 0.01 of
the child's adult derived mass, again and again, no age; a ringmouth that floats on the calculator (the chambered shell) is `shelled`, the nautilus — 2 eggs at
0.008, again and again, no age; any other ringmouth is `soft`, the octopus — `once`: 30 eggs at 0.001 (67 kg, 0.66 of the soft-arm's stomach), one clutch a
life, grown, then the brood: it kills and is not fed (`feeds`; creatures_ai.js `kill`, `eatAt`), it wastes (`wasteOf`: the share of the way from `ECO.hungry` to
death by starvation on the stomach's clock, put on the live spec as `waste` and re-derived — `speedK`; the mantle rebuilt thinner at every tenth, `gaunt` 0.25 of
its radius at full), it guards the clutch within `guard` 12 m (no scavenger takes it — `findCarcass`, `scavenge` — and nothing is lost) or strays (the loaded
clutch loses at `survive` 0.5 a day by the clock and any scavenger takes it), and it dies at the hatch — `die('spent')` in `lineTick` once the clutch has
hatched, loaded or by the clock — the handover to a hatchling at the clutch. `hatchK` 1 is the brooded clutch's hatch as a multiple of the world's (0.36 days:
inside the starvation clock, 1.28–1.56 days from the laying, so the parent arrives hungry, wasted 0.1–0.3; 3 would bring it spent). `life` 4 × mass^¼ game
days is its span (5.69, 3.8 real hours): `die('old')` — a founder is an adult hatched a growth ago (`lineStart`), a child dates from its hatch; nothing else
ages. **A hingeshell (v11.76, `BREED.hingeshells`; LINEAGE §3: iteroparous, invested, K)** lays 3 eggs at 0.02 of the child's mass (the hose's 58 kg, 0.68 of
its stomach), again and again, no age, **at a den** (`den`: the `shel` field at 0.5 or more, or a solid within 2.5 m — `denAt`; `x` elsewhere says so),
guarded within `guard` 12 m as the soft-arm's brood is (now every unhatched clutch of a guarding mode: off the den the losses run at `survive` 0.9 a day
and the scavengers come), feeding meanwhile; the readout says `clutches 2: 1 guarded`. `survive` is every mode's unloaded rate (`broodCatchUp`). The
readout's hunger line carries the age and, brooding, the clutch, the hatch, guarded or strayed, the waste and the speed factor.

**The moult on the player (v11.76, `line.js`; LINEAGE §12.31: not a trip to the editor).** The world's `MOULT` rules by the clock: an adult moults every
`MOULT.every` 20 × mass^¼ game days (`moultAt`, `moultN` off the life's `born` and `grown`; the hose 27.1 days, the sickle 66.9) and is soft for
`MOULT.soft` 0.5 × mass^¼ after each (0.68 and 1.67 days) — the body rebuilt pale (`softBuild`: `coatChem` 'soft' on the coat), the valves clamped (the
anim's `soft`), skin to every edge (combat.js `coverAt`) and prey to any hunter big enough, listed or not (creatures_ai.js `findPrey`, `softPrey`), the cast
carapace dropped where it stood (`dropShed` on the line kind; `shedGeo` and `buildKind` read `specOfKind`). It moves as it likes (the world's soft body
hides by choice, not by a rule). Hardened at its time, rebuilt plain. A hatchling **grows through its moults**: `MOULT_P.juv` 3 from the hatch to grown, a
step of scale each (`lineScale`: 0.55, 0.70, 0.85, 1 — the last at `grown`), soft for `MOULT_P.juvSoft` 0.25 of the interval at most; the other clades grow
in one step as before. The life keeps `moults` and `hardAt` (on the record; a record from before gets its count by the clock); a founder starts with its
juvenile moults behind it, a child at a handover with none. The readout: `the moult in 27.11 d` / `soft, hard in 0.58 d`; the hints `the moult: soft`,
`the moult: a size bigger, and soft`, `hardened`. Knowing it is coming is not built (CHANGELOG v11.76, Unseen 1). `skip(days)` (main.js) moves the clock
from the console for looking at it.

**The line (v11.69, `line.js`; LINEAGE.md §13.1–2).** The slot carries `line`, a list of lives, the last the one played: `{spec, preset, born, grown, died,
cause, playT, parent, track, lay, broods}` — times on the world clock `t`, `track` a sample every `LINE.trackS` 5 s of play run-length coded (`[x,y,z]`,
`[x,y,z,k]` for k equal ones). **Laying** (`x`, `playerLay`): a body with a mode (v11.74), grown, on the floor under water (`LINE.near` 3 m, the floor below −4 m, clear of
solids), not hungry (`hunger` ≤ `ECO.hungry` 0.4, v11.73) and fed enough for a copy of itself (the clutch's price, above); the mode's eggs (`BREED.n`), the world's clutch mesh
(`eggGeo`, `MATT`) hatching after `ECO.hatch`·mass^¼ days (0.39 for the finback). **A brood** is a record on the life that laid it, `{cell, pos, n, born,
hatch, spec, hatched, at}`, and the truth about the clutch: loaded, it is an egg outside the ledger (`ent` −1, eaten down by scavengers like any clutch) or
its young — `ent` −1 creatures of a kind per spec (`lineKind`: `line:<hash>`, the player's numbers, a hunter of `LINE_PREY` arrow, needle, scuttle; hunted
by whatever has the player on its prey list, `preyOn`), juveniles at `ECO.juv` until `ECO.grow`·mass^¼ days — and n follows them (`broodLive`, every
second); unloaded, n falls by the mode's `survive` a game day (0.8; `broodCatchUp`, lazily) and the hatch goes by the clock — the stand-in for §8's sparse
ledger entries. `lineLoad`/`lineUnload` (chunks.js) put a brood back or count it. **Death** (`slotDeath` → `lineNext`): the nearest living child of the
life that died — a young in a loaded cell, a clutch, an unloaded brood with n ≥ ½; an unhatched clutch runs the world on to its hatch (`worldClear`, the
clock to `hatch`, the model catching up over its next ticks). `lineContinue`: the child's place and age (a juvenile body is `playerClade(spec, preset,
ECO.juv)`: size and mass and bite scaled as `scaledDef` scales, the body compiled at that scale; it grows up in one step at `grown`, `playerRebody`), a new
life with the parent's index, the save written. No child: `over` on the slot, the menu's note, `continue` refused. Only the life's own broods count (LINEAGE §4); the
earlier lives' still load as animals of the world. **The sparkle** (`updateSpark`, the canvas `#spark` over the fade): a four-point star (`starPath`, the
mark) with a 16-point trail comes down from high in the view onto the child over 1.2 s, flickers there and goes — 2.2 s, at the handover only (§7's rule).

### The jet (v11.NNN; src/jet.js)

The person, 2 January 2027: *"Jet propulsion could feel better"*. To v11.511 it was a clock: a push every half second while shift was held, each like the last, the body drawn by a second clock of its own, and nothing seen to leave. Now there is
**one thing, the mantle** (`Mantle`, `m` from 1 full to `JET.lo` 0.1), and it is both the push (what goes out of it in a step) and the look (the cups stand where it says, `creatures_spec.js`).

- **The first throw is the whole of it**, spread evenly over `JET.sq` 0.2 s: an arrow at rest is at 9.5 m/s in a sixth of a second and has gone 5.6 m when it is still again (3.2 and 1.9 before). The ones after it are `JET.cut` half a mantle
  each, as it fills (`JET.fill` 0.9 a second), so held it is a stroke each 0.68 s between 6.3 and 9.45 m/s, and its mean is the old one's: 8.0. Tapping is no faster than holding.
- **Then it glides**, the key held or not (`jetGlides`): it slows by `JET.glide` of its speed a second, `JET.still` with nothing asked of it. It is held across its length as it was and keeps `JET.carve` of what it slides sideways at, so a right
  angle takes 0.76 s (0.83) and slides 4.4 m (4.8). s ends the glide, and throws the other way.
- **The camera is left behind** by a throw, 0.7 m at the most (`JET.cam`; `camera shake` off, not at all), and comes back.
- **What is thrown is water** (`JETW`): the drift in it is carried off, and the silt under it near the ground. Four slugs are kept, in the places the disturbers had already.
- **Every jetter in a chase** has the same mantle (`jetPace`), its pace the same over a stroke: a hunting arrow goes as far in 4 s as it did.
- **`new jet`** in the effects list off is the jet of v11.511, whole.

### Flight (v11.371; `FLIGHT.md`)

`playerClade` gives a body with wings `C.flies` (`wingsOf`: area, span, mass, the stall's and the best glide's speeds, from derive's `wingS`, `wingB`, `wingM`). In the air `updatePlayer` hands the step to `flyStep` in place of the swim,
and takes the ground and the water back after it; in the water and on land `flyRest` draws the wings in. The state is `player.fl`, one shape. The body's roll is the flight's bank (fx.js `bodyPose`). `airAt` is read ten times a second.
A save made in the air resumes gliding (`flyStart`).

### Creative mode (v11.376; src/creative.js)

A switch in any game (`g`), which marks the save for good (`rec.creative`: null, or `{fly, unhurt, unseen}`). `CRV.mv` says who moves: `''` the animal, as ever; `'fly'` `crvStep` moves the body in place of the swim; `'cam'` `crvCam` moves the eye alone;
`'go'` `crvTravel` is on the way. Every hook in the rest of the game asks that one word, or `crvSafe()` (unhurt) or `crvGhost()` (nothing hunts it); off, each is a compare.
**The camera's trick:** the world streams round `player.pos`, so while the camera is out `player.pos` is the eye's and the animal's own place is `CRV.px, py, pz`; `crvPos(P)` gives the animal's, and is what the save writes. **The way** (`crvGo`) climbs over the higher end by a share of
the distance, goes over and comes down; from a quarter of the way the world under the end streams (`CRV_GO.load`), and it slows near the end until the nine cells there are in (`hold`), so nothing is cut to black.
A species put here has no ledger row (`ent: -1`): it goes with its cell and is in no save. Being another species rewrites the line's current life as one of it, grown (`crvBe`), or the next load would bring the old one back.
**The home screen's views** (`HOME`, `localStorage['tethys.home']`): a camera and an hour each. With none kept they are `HOME_OWN`'s five and, once there is a game to go back to, the place last left (v11.377). The boot opens on the next of them, at its hour, with no slot's world under it; continue is still the last slot's, through the fade (`menu.contOf`).

### The world from above (v11.379; src/above.js; the person, 22 Dec 2026)

*"World map being a realtime, low-poly zoomout of the actual gameworld … fast travel that zooms out to the same thing … view-only tool, where you can select which creature you'd like to begin inhabitting"*. `v` lifts the camera off the animal to 42 km (then the height it was last left at) over it, north up. It is the game itself: the horizon tier's land and sea, the clouds and the hour as they are. The `n` map stays (*"keep both maps yes"*).
`ABV.ph`: `'up'`, `'view'`, `'back'` (panned away: out until both places are in sight and over to the animal), `'down'`. The height is a power of the way's share, so a way looks the same speed throughout. Between `low` 2.3 and `top` 210 km the wheel zooms about the ground under the cursor and a drag holds it. In the view the main pass is left out (`abvFar`): nothing of it is within its far plane.
The world goes on under it and the animal floats; its keys are its own (`ABV.k`, never `keys`); a wound brings the eye down.
**A click**, in creative mode only, draws the way there (`abvLine`, the curve the trip will take), and enter, `go` or a click on its end sets off (v11.380). The person: *"I'm here, then I'm picked up and move over here"*; to v11.379 the eye went down to the place without the animal, and a dive straight from the view to the place, tried in v11.380 and not merged, lost the same thing. So the trip is `n`'s own (`crvGo`), from the animal. Before it, `CRV.go.from` holds the view's height and place over the trip's first eye, and `abvFrom` runs them out, each moment as far for how high it is as the last (v11.402; van Wijk and Nuij's zoom and pan at once): straight over the animal that is even shares of the height's logarithm, and a view farther off than 1.1 of its height (`ABV_G.rise`) climbs on its way back, to about 0.45 of how far off it is. No frame moves the eye more than about 10% of its height. The trip starts once that has come to rest. No card of animals: what you are is the panel's.
**The ground at the end:** the nine cells are ~0.3 s of work. The far regions are 2-5 s; until they stand `CRV.fill` is set, the horizon's land is drawn in to 230 m (`HZ_FILL`; right under the eye while it is high), and `crvFarMs` gives them more of a frame.

**What the horizon tier draws for it (horizon.js).** Three things in it were made for an eye under 5 km:
- *The sea's disc* ended at 250 km with its rings 60 km apart. Above 1.25 × `FAR` another is drawn (`hzSeaHi`), whose rim is 1.12 × the horizon's distance √(2Rh); the pass's near and far planes go out with it (`hzPlanes`). There the land under the tide is dropped by the pixel, so a shore is the tide's own line.
- *The water's maps* are a window of 52 km about the player, and past it their edges were smeared to the horizon. Past it the far sea reads the wide map (`WW`): 512 × 320 over the world, both maps in one texture, made from `sample()` over 4 ms a frame once the eye has been 400 m up; a sample a block of eight first, then every texel where the floor changes (71,616 of 163,840).
- *The sun's glint* is turned down to an eighth between 9 and 50 km (`uHzGl`): a sun's road 100 km wide hid the shelves.
**The clouds:** the march's step grows with the distance, and from 60 km up it was longer than the deck is deep. It is now at most an eighth of the ray's stretch through the deck (`VOL_HIGH`).
**The moon's disc** is not drawn below the horizon (scene.js `skyLiteA`), as the sun's was not: from above it was mirrored in the sea as a dark dot.

## The body's effects

**fx.js (v11.53, POLISH.md pass B).** The water answering a body and the body answering a hit, all from numbers the game already has.
- **The debris**: one pooled `Points` (`FX_N` 720, 320 low) in the snow's material patch (atmosphere.js `pm`: a size and an alpha per point, the
  player's light, squares), integrated the blood's way (the flow round bodies plus the current, `flowAt` + `CURV`). Kinds in `FXK`: **silt**
  (sinks 0.15 m/s, settles on `groundAt`, 3–4.5 s, the floor's colour from `terrainColor` through `sample()`), **bubbles** (rise 0.9 m/s with
  a wobble, grow, end at `waveH`, 6–9 s), **scraps** (sink 0.3, tumble as a size flicker, 2.5–3.5 s, the prey's vertex colour off its first
  coloured mesh). Emitters (`updateFXEmit`, within `FX_R` 70 of the camera): the player grounded and moving under water (an accumulator,
  3.5 points per metre), the flop (14), a jet within 2.6 m + 0.3·size of the floor (10 behind the body), a grounded creature moving, a trap
  striking (8 + 2·size); the seeps (`ch.seeps`, up to 8 tops a cell from placeFloraType, within `FX_SEEP_R` 110: one bubble every 0.35–0.8 s
  each). Nothing is emitted in the air. `debris` on the effects list. The blood stays combat.js's cloud, the breach's foam and bubbles player.js's.
- **The ring** (player.js `splash`): an annulus on the residue, out to 4.2× the patch over 3 s, opacity 0.5·(1−k)².
- **The secondary motion** (`bodyPose`, after a body's anim and before its rigs step; `POSE_K`): the compiled frame (`b.frame`) scaled
  (1−s/2, 1−s/2, 1+s) with s = clamp(0.02·acceleration, −0.1, 0.14) + 0.12 on a strike + 0.15 on the player's bite, eased at 9/s; rolled about
  +z by −0.09·yawRate·speed, capped 0.6 (0.35 rigged), eased at 4/s, plus the flinch's spin (`rollV`, damped 3/s); stunned, the roll goes to
  ±1.0 (half rigged) and creatures_ai.js sinks the body 0.3 m/s. A rigged body's chains have their rest positions (`restL`, rewritten by the
  anim each frame) turned by the roll for the rigs that ride the frame, so the skins meet the rolled hull. `worldShapes` reads g's scale, never
  the frame's: contact is untouched.
- **At a wound** (`hitFx` from combat.js `wound`, the kill too): the chain points shoved along the bite by clamp(0.25 + 0.02·dmg, 0.25, 0.8)
  scaled to the tip; a roll impulse ±2·clamp(0.06·dmg, 0.3, 1); the flush (`flushBody`: MAT and MATBIG meshes swapped to `MAT_HIT`, emissive
  0x262626, for `FLUSH_T` 0.15 s; `flush` on the list, off); silt within 2.2 m of the floor; 6 + 0.3·dmg scraps.
- **The player's bite** (combat.js `playerBite`, player.js): `snapT` 0.1 s of stretch; `nudgeD`/`nudgeT` 0.15 s of camera toward the
  bite (0.3 m at the start); on being hurt `fovKickT` 0.2 s of +2° (`applyCam`) and a roll impulse ±2.5.
- Not built: 22 (limp rigs, corpses that lie — a mechanic; ask first), 15 (the night, pass C), 17–18 (the surface pass), 27 (never).
- **The sparks (v11.160, PLANKTON §8, POLISH 15; fx.js `SPK`, world.js `FLASH`): STRUCK as a wake v11.162** (the person, 16 Nov 2026: "bin this idea of
  bioluminescence purely as a function of you moving with the intention of bringing it back in once we have other bioluminescent things" — it lit no fish,
  and its sparks read as the marine snow). Kept as a kit: `FLASH` and its pulse, `skBody`, `sparkBurst`; the pool, its soft look and a colour per glow
  (`skC`) are the carcasses' and the displays'. The breakers' glow, the wake's light and the lit body's being seen are gone. As built:
  *The stock* (`flashC`, `flashK`): a grazer of the gold (the person, 16 Nov 2026, my suggestion: Noctiluca's trade) — `FLASH.share` 1 of the lit crop at
  a point by the clock (`bloomC`), its gold part fed by a lagged storm pulse instead of the gold's own: the rain of the past 15 days through
  (τ/T)^n·e^{n(1−τ/T)}, T 120 h, n 3 (far.js `bloomTick`, `FLASH_P`; it follows the gold's pulse by 2.6 days, test/glow.js), × the surface layer (full
  to 0.2 of the mixed layer, gone by 0.9). Its light `F/(F+5)`: the gyre 0.02, island water 0.09, the fed flank's break 0.57, more four days after a
  stormy spell. *The gate*: the sun's altitude, not the light (a circadian rhythm; `SPK.night` 0.12 → −0.08). *The sources* (v11.160.1): the player and
  every moving creature within `SPK.R` 110 m of the camera (to v11.160 `FLOW`'s five nearest within 40 m: the night showed nothing but your own tail) at `SPK.rate` 250 a second per m² of flow radius (to `aMax` 3) × the light ×
  smooth(1, 6 m/s) of its speed, in a shell of 0.6–1.6 radii, 70% of it behind, spread along the path the frame covered, thrown with the flow
  there (`flowAt`); a wound (`hitFx` → `sparkBurst`, 40 at full light); the breaking water (64 of the snow's points probed a frame: a bubble in
  the top 2 m fires at 0.5 × the light — the breakers, the whitecaps, the rain); the current's own shear round the camera (`SPK.cur`: smooth(0.25, 1 m/s) of the stream, 90 a second at full
  light, no fatigue). *Fatigue*: a 4,096-slot hash of 1 m voxels in the water's frame
  (the current at the camera integrated); a spark spends 0.1 of its voxel, which rests over 75 s — a second pass at once gives ~two thirds.
  *Drawn*: a pool of `Q.sparks` (1,024; 384 low) as one additive `Points`, a spark rising in 0.05 s and fading over 0.6–1.4 s, the shafts' extinction
  only (no veil) × the eye; `col` (0.30, 0.80, 1.00) × `K` 0.35; since v11.160.1 soft (the person: "soft glows please") — a core exp(−9r²) and a halo
  0.3(1−r²)², 0 at the quad's edge, `uSize` 0.42, up to 48 px. *What it does* (v11.160.1): a body's `lit` (0..1, its sparks a second over `litRef` 150,
  eased) is seen — a hunter's scan, sighting and chase reach × (1 + `see` 1.5 · lit) (creatures_ai.js `litK`; the person, 16 Nov 2026: "light is light")
  — and the player's lights what is round it: `SK_LIGHT`, a source in the light pool (scene.js `lightSources`), 9 m, `lightK` 1.4 × lit. *The breakers*:
  the surface's foam glows by the floor map's crops and the clock (atmosphere.js `uSpk`: the gate × `surfK` 0.9, and the flashers' share of the gold),
  from above and below, to the horizon. Numbers on the fed flank at a new moon's midnight: a sprint at 8 m/s ~300 sparks a
  second, a school's pace ~50, 0.8 m/s none. `bioluminescence` on the effects list; the readout's `sparks` is the light at the player at night.
  Not yet: pens and whips flashing when brushed (`GLOW` is still kept for them).
- **The night's other lights (v11.161; fx.js `updateNightLights`, world.js `MILKY`; the person, 16 Nov 2026: yes to all three, no lanterns, no glowing
  plants).** *Glowing carcasses* (`BACT`): luminous gut bacteria, quorum-lit — `bactGlow` = smooth(0.15, 0.5 days since death) × √(flesh left); shown
  where the water is dark (`bactSee` on skyLw × daylight: 0.35 → 0.06), as soft glow points that hang on the body (30 a second per m of body, 1.6–3.2 s)
  and the nearest two holding a source in the light pool (`BACT.lightK` 1.1, 8 m + the body); a scavenger sees one from × (1 + 1.5 × glow) further
  (creatures_ai.js `findCarcass`, `c.glow` in spawn's literal). *The dusk displays* (`DSP`) — **struck v11.162.1** (the person: odd-looking — a straight
  line of round blue dots out of the ground in a square-featured game; to be rethought as a creature that glows, deep), `DSP.on` false, kept as a kit: Earth's sea fireflies' strings — the displayers tiny
  hingeshells by their trade (the person to confirm) — round the camera within 26 m where the floor is −25…−0.6 m (full −12…−1.5) and sheltered
  (× (1 − 0.7·expo)), in the sun's window −25° → −9° (~0.75–2 h after sunset) and only as dark as the moon allows (gone by 0.4 of a full moon's light);
  a string 6–14 pulses 0.18–0.32 m apart, 0.15–0.28 s apart, each glowing 1.6–2.6 s, three in four rising, the rest along the floor, 5 strings a second at
  full on a 7 s beat (the waves of entrainment); 24 at once. *Milky seas* (`MILKY`): the rain through (τ/T)^n·e^{n(1−τ/T)}, T 200 h, n 4, over 480 h
  (far.js `milkyPulse`; since v11.374 off one table of the rain each half hour, `rainPulse`, as the gold's and the flashers' pulses are: read 8 h apart it blinked), its strength smooth(0.31, 0.35) — about one a year, of 2 to 17 days (test/glow.js), 2.3 days after the flashers' bloom, × (1 − 0.9 of a high full moon);
  the water's own light in fogVeil (scene.js: by how much of the ray is in the layer, `milkW`; `MILKY.col` (0.62, 0.80, 0.88) × `uSkF.w` = `E` 0.12 × the strength × the night, over gold of 0.15–0.6 mg/m³ (the fed flank and its sides),
  in the top 10–25 m) and the far sea by the gold at each point as the surface takes it (horizon.js, v11.289; to v11.288 the camera's, `uHzSea.w`). The console: `milky()` and `dusk()` give the `skip()` to the next.
- **The pall's lights (v11.163; fx.js `PHO`, `updatePho`, world.js `lightPhys`; BIOLUM.md §8; PLANET as revised 17 Nov 2026).** Flat faces on its own arms,
  three along each web arm (*Stauroteuthis*: the net's lure) and one at each tip (the vampire squid's: lit on contact) — 32, read off the rig's chains at
  spawn and riding them, `inset` 0.25 m onto the oral side; one additive `InstancedMesh` of boxes for every pall (`max` 256), extinction × the eye, (0.30,
  0.62, 1.0). *The lure* eases (`up` 0.5, `down` 2) to `phoGate`: the planet's own light at its depth (`lightPhys`: the sun by altitude, twilight 0.35
  decades a degree, a full moon 1e-5, stars 1e-8, tenfold every 60 m) from 1e-8 (none) to 1e-10 (full) — at noon 0.09 at −500 and full by −600, full at
  night. *A flash*: the player within `touch` 1 m of its capsules or arm points — tips `K[3]` 1.6, web +`K[2]` 0.7, 0.6 s then 0.8 s down. *The cloud*
  (`PHO.cl`): held 0.5 s or bitten — six dodecahedra of 1.6–3.4 m at the tips' mean, grown over 4 s, drifting, fading over 40 s, the brightest a 12 m
  source in the light pool; dark for 90 s, 60 m away from the holder. `palls()` in the console. Not modelled: the lure's meal (BIOLUM §7.11).

## Performance and the quality tier

**v11.199 (21 Nov 2026): the tier follows the machine** (scene.js `TIER_K`, `TIER_SAVED`, `tierStep`, `tierFrame`, `tierOff`; test/tier.js; the
person's "option 2", analysis_project.md §4). To v11.198 the tier was `high` on any desktop and `low` only on a small touch screen; the work tower's
Intel UHD 730 drew high at 82 ms a frame, low at 25–33. A tier cannot change in a session — the context's antialias, the materials' lighting, the
pools and the flora's density are made at load — so each browser keeps a **verdict** (localStorage `tethys.tier`: the tier, the median that chose
it, from which tier, with or without the timer, when) and the start reads it: `#low`/`#high` first, then the verdict, then the touch screen's
low, then high (`Q.why`: hash, machine, touch, default). The evidence is the GPU's own time a frame (rec.js's timer, its junk dropped since v11.198;
`RG.last`), else, with no timer, a frame's interval while the CPU's work is under `TIER_K.cpu` 0.4 of it. **On the menu before any play**: 3 s
(`menuS`) of the high tier over `now` 40 ms (no timer: `nowIv` 60) is far too heavy — the verdict low and a **reload into it at once**, once in
`again` 600 s. **In play**: the median of the first `playS` 60 s over `down` 20 ms on high (no timer: `downIv` 36) is low from the next start; under
`up` 6 ms on a low the verdict chose (timer only — a 60 Hz screen hides the headroom) high from the next start; each said in a hint, and the start
after says it on the menu once. One verdict a session. None under automation (CI's boot, the site's cards, `npm run look`: `navigator.webdriver`)
or on a software renderer (SwiftShader, llvmpipe). The report says the tier's reason (`tierWhy`, `tierV`).

**v11.52 (15 Sep 2026): the draw count was the frame, and the flora is pooled per species.** Measured in the app's browser at the
person's forest spot (147, −3, −443), the loop driven by hand with a `gl.finish()` timed after each render, A/B interleaved: 434 draws, `render`
3.5 ms of a 5.4 ms frame (8 µs a draw here, 13 in their browser — their `render` 5.8 of 7.3), the GPU idle 0.5 ms after the last draw. All cell
flora −1.2 ms CPU and GPU (268 draws); 2.4M triangles of reef animals −0.3; a quarter of the pixels −0.4; the fragment terms (caustics, both
shadow maps, shafts, refraction) nothing. So: **one `InstancedMesh` per species across every loaded cell** (chunks.js "the flora pools", `POOLS`;
card and padded species and the glow clouds stay per cell) — 434 → 231 draws, 5.4 → 4.6 ms, the world shadow re-render 2.5–4.3 → 2.0–2.5. The
pool draws every loaded cell's instances (tris 4.7M → 8.8M; the GPU has it), a block per cell, the tail moved down on unload, `updateRange`
uploads. `test/pool.js` checks it; `pools` on the readout counts them. The draw census that remains: far layer 71, creatures 49, cell terrain 14.
*v11.52.1: the pool is partitioned by sight — the blocks of the cells cullChunks sees come first and `im.count` is their total (`poolCull`, `poolMove`), so the
GPU draws what it drew per cell (4.7M tris at the spot, not 8.8M); the person's vsync had risen on v11.52 (16 ms in the air) where the pane's
`gl.finish()` in a hidden tab, which never presents, had read the GPU as idle. The world's shadow pass draws every block.*
*v11.125: by flags, not moves (the person, 12 Nov 2026: a lag spike turning in the kelp). v11.52.1 kept the seen blocks first by moving a
block across the boundary whenever its cell entered or left the view — a memmove of the span between and its upload, in every pool — and a
turn sweeps the outer cells through the view. Now each instance has a flag, `aHide` (`AHIDE` 2 out of sight, 0 seen), written for the crossing
cell's own blocks only; every tinted material's vertex shader reads it first and a hidden instance leaves (`GONE`). A pool draws to the end
of its last seen block (`nDraw`); a pool whose flags have stood still for `POOL_CALM` (0.4 s) with more than an eighth of its draw hidden is
packed, seen blocks first (`poolPack`, one pool a frame). At `tp(430,50,8)` (56 pools, 40k instances), a 1.5 s revolution: 36–43 of 90 frames
re-sent pool data, up to 2.6 MB and 200 moves in a frame (three r128, headless); after, the worst frame 0.04 MB (0.09 in the stand at
(2042, −18382), from 3.6), at the price of ~10k hidden instances drawn a frame mid-turn (16k in the stand), each vertex a fetch and a branch,
packed a second after (CHANGELOG v11.125).*

*v11.212: the blocks are tiles — each cell's block in a pool cut into `POOL_TILE.k`² (3×3, 72 m), written in the rng's order and then put in tile order
(`poolTiles`), each with its sphere: its instances' extent and its plant's reach from the root by its scale (`P.R0`, the packed geometry's), and 2 m for the
sway. A tile is out of sight when its cell is, or when its sphere is wholly behind one of the view's planes, or its nearest instance is past the reach its
material's shader cuts at (`tileSeen`, `cutFarOf`); `tileView` takes each tile centre's distances to the six planes and to the camera once a frame for every
pool. The same flags and packing as the cells', so turning still writes only flags. Why: on the low tier at the work tower's places only 21–45% of the
plants' triangles sent were on screen and within reach — a cell was sent whole when any of it was. Settled, the triangles sent at test/gpu.js's places at
1600×900: the forest 3.84M → 2.55M, the atoll 4.62 → 3.25, the shore 4.87 → 3.39, the coast 3.66 → 2.71; a revolution at (430, 50) +6.5% bytes sent; poolCull
~0.1–0.2 ms a frame more. Invisible by construction (test/pool.js: no instance within reach is hidden by its tile; test/fill.js: the picture the same).*

*v11.300: a pool whose own mesh is cut near — its material's far edge at or under `POOL_TILE.fine` (250 m): the ground cover, the herbs, the seagrass, the
near trees — is tiled `kf`² (6×6, 36 m; the pool's `tk`, and `tileView`'s `ch.tvf` beside `ch.tv`). A tile is sent whole when its nearest instance is within
the cut, so a cut at d drew out to d + 50 m in 72 m tiles, and to d + 25 in 36. At report #286's densest wood (`tp(46393,-14051)`, 10 m over a cloud forest)
7.35M → 6.16M triangles, the whorl herb's 1.07M → 0.74M. The rest stay at 3: at 6 the atoll's kelp sent 7% less for 2.8× the blocks and 0.14 ms more a
frame to cull.*

**What a frame asks of the GPU, counted (v11.179, 18 Nov 2026; `test/gpu.js`, held to `test/gpu.json` in CI).** At 1600×900, the mean a frame of 12
once the place has loaded, the high tier: the forest (330, −12, 0) 298 draws, 6.07M triangles, 28 program changes, 1,375 uniforms, 2 passes, 327 KB to
buffers, 5.5 MB copied (the refraction's frame); the atoll's kelp stand (109800, −10, 4000) 264 draws, 7.91M triangles, 268 KB; open water (20000, −30,
40000) 39 draws, 0.22M; the giant's coast from the surface (−7700, 0.6, 6000) 151 draws, 5.23M, 90 KB, nothing copied. The boot: 60 programs, 24.9 MB to
buffers, 56.6 MB to textures. *v11.180 (the wood): a fifth place, inside the giant's forest (−10703, 144, 10914): 60 draws, 34.2k instances, 2.22M
triangles, 20 program changes (1.63M triangles and 59 draws before the wood); the boot 62 programs, 27.3 MB to buffers (the canopy's `aWood` on every terrain
mesh); the other four places unmoved. v11.181 (the sessile giants): the forest 6.96M triangles and 299 draws, the atoll 9.45M and 288, the coast 5.65M and
160 — the banks and knolls (3.5k and 2.9k triangles) where domes of 450–616 stood.* Not comparable with 13 Sep's 429 draws and 4.9M triangles (below): those were the readout's, the main render's alone, at the
person's spot and heading; these are every pass's, counted at WebGL, at the bench's. One program still compiles at the forest's first sight (CHANGELOG
v11.179). The counts are what the GPU is given, not what it spends: a shader's cost per pixel moves none of them.

**What the GPU spends, as a proxy, by what is drawn (v11.187, 19 Nov 2026; `test/fill.js`).** The person: plants lag the game under water and above it,
and at the shore and where they breach the surface badly. Every draw of a frame timed alone in headless Chromium's SwiftShader (a one-pixel read before and
after it), named by what it draws, at 1600×900 and at a tenth of each side — the small frame's time is the draw's vertices, the rest its pixels — and the
picture read whole, so two trees compare pixel for pixel. SwiftShader is a CPU drawing as a GPU: its absolute times are this machine's and its ratios not a
4060's (no texture units, no post-transform cache), but a share of its frame is a share a weak GPU feels. Two places added for it and test/gpu.js: **the
shore** (110, 0.6, −380), the tidewood north of ours from the water, and **the canopy** (80, −3, −360), 3 m down in the kelp beside it. Before this pass:

| at | the frame (SwiftShader ms) | the biggest |
|---|---|---|
| the forest, 12 m down | 3,247 | the sky 511 (under water!), the stipe 309, the terrain 309, the tidewood 277, the surface 188 |
| the shore, from the surface | 3,672 | the terrain 539, the sky 476, the tidewood 456, the surface 310, the stipe 223 |
| the canopy, 3 m down | 3,483 | the terrain 479, the sky 470, the tidewood 459 (in the air, behind the mirror), the stipe 319 |

After (CHANGELOG v11.187 has the tables): the shore ×0.88, the canopy ×0.77, the forest ×0.79 on SwiftShader; a frame's triangles and vertices
×0.52–0.58 at the forest, the atoll, the shore and the canopy (test/gpu.js); open water up ×1.34 in triangles (the occluder is a second surface).

- **The flora's vertices** (grow.js `VPULL`; scene.js `VPULL_GLSL`). A species' three variants were one geometry and every instance drew all three, two
  thrown away in the shader (`VAR_COLLAPSE`): two thirds of every plant's vertex work. A copy drawing each instance's own variant alone: the shore ×0.80, the
  strap ÷6, the grape ÷3.7, the reed ÷2. Now on WebGL2 a species draws n vertices (its largest variant's) that carry only their number, and the vertex
  shader fetches the instance's own variant from one float texture (`VPULL_TEX`, three texels a vertex: the attributes' own floats) in place of three's
  begin_vertex, beginnormal_vertex and color_vertex: the same picture, pixel for pixel, one draw a species. It needed a texture unit: the tinted materials
  were at WebGL's 16, so the caustic's ten tiles are one texture array (`CAU_ARR`) — 7 units now, the pulled ones 8.
  Since v11.242 a species whose variants are uneven (grow.js `VSPLIT`: the strap's beaded variant ~640 vertices, its blade tufts ~70) draws two pools,
  its light variants' instances at their own largest count (chunks.js `poolSplit`) — not one with a light copy on the tier (v11.241), whose far
  instances draw the copy.
- **The surface from below** (atmosphere.js `SURF_OCC`, `OCC`). Under water the underside outside the window is the mirror, opaque, and everything in the
  air behind it was shaded first and painted over. Now the surface is drawn first, as depth, where its facet's cosine to the eye is under `OCC.cv` 0.25
  (the window opens at WIN_LO 0.35; the margin is the refraction's reach), pushed back a few depth steps so the real one draws over it.
- **The card species pooled** (chunks.js): the stipe, the bladder and the tidewood kept a mesh per cell since v11.52 for their cards; since v11.125 a pool's
  block hides by the same rule, so they are pooled — a draw a species, not a draw a cell. The buttons keep theirs (their pads).
- **The fog at the water line** (scene.js `fogWaveH2`): within 3 m of the tide every pixel took the wave sum twice and the floor map twice; now once.
- **Left, the person's to decide** (CHANGELOG v11.187): the tidewood's own weight (690 triangles, 700 a cell, no draw distance of its own; its 37-triangle
  far copy exists), the sky's cloud march at full resolution above water, a resolution scale on the low tier.

**The low end (v11.188, 20 Nov 2026; the person's answers to v11.187's three calls).** The tidewood past `TREE_LOD.d` 120 m is its far copy (37 triangles
for ~690), drawn by a mirror of its pool (chunks.js `poolLod`: the copy's geometry over the pool's own instance buffers, one draw more). The cloud volume is
marched in a pass of its own at `Q.cloudRes` of the screen on a side (0.5; 0.35 on the low tier), premultiplied and read back by the dome (atmosphere.js
`CLDP`). The drawing buffer's scale holds 60 fps (scene.js `RES`): down 0.1 a step, to 0.5, while frames drop and the CPU has room; a step that does not
help is undone and not tried again for a minute or more; back up after four clean seconds, the wait doubling when that drops again. On the proxy against v11.187: the shore ×0.89, the coast ×0.86, the canopy
×0.91; the sky with its pass ×0.37–0.68; the tidewood with its copy ×0.75 at the shore (CHANGELOG v11.188).

**The flora's far copies (v11.194, 21 Nov 2026; off — `#lod`; analysis_project.md §4). Struck v11.201** (the person, 21 Nov 2026: keep them only
if they can only help — "if I'm wrong about that, axe them"; on, they cost a frame ×1.37–1.48 of renderFrame's CPU and 45 draws more on any
machine, and the proxy's GPU ×1.06–1.08): the code, test/lod.js and `#lod` gone; the uniform cut (`uCut`) stays, as it costs nothing. What follows is
the record of what was built. Every flora material's far cut is the uniform `uCut`
(near, far, fade; scene.js `farCut`, `cutUOf`), the material's own. With `LOD.on` a pulled species' pool draws a copy of itself — its recipe at
`LOD.k` 0.5 of every primitive's sides and segments (parts.js `GEO_K`), parts under `LOD.minPart` 5% left out (grow.js `lodParts`) — on its own
buffers with its material's twin from `LOD.dSea` 150 m in the water, `LOD.dAir` 120 m in the air (chunks.js `poolLodOwn`, `lodStep`). The plants'
shaded triangles ×0.71–0.75, the pictures all but the same; the proxy's GPU time ×1.06–1.08 *worse* and 45 draws more, every far instance still
running the whole plant's vertex shader to leave it. Off until a report on a real weak card says otherwise; the version without the waste is two
pools by cell (§4).

**The CPU's creep after the behaviour passes, and three invisible cuts (v11.238, 25 Nov 2026).** Measured v11.220 → v11.236 (`node test/perf.js --all
--ref 458d156`): the GPU's side better (triangles ×0.85–1.00, the proxy ×0.88–0.97 — the tidewood's stands, the fans), the creatures' work a frame ×1.20
in node and ×1.27 in Chromium, each pass within its noise and together a fifth. Three cuts, every result the same:
- **The scans by square** (creatures_ai.js `CG`, `cgBuild`, `cgMove`, `cgNear`): a school's look for a threat, a grazer's and a hunter's for prey each
  walked every creature (1,380 at the forest's shelf; 6,686 walks in 10 s). A flat hash of 32 m squares built at the step's start (`updateSchools`), a
  body re-filed after its own update, a newborn put in at spawn; a scan takes the live bodies within its reach (17 on the mean) in `creatures`' own
  order (`seq`) and tests them as before. test/scangrid.js holds the world to the bit with it and without, and every body's square at every scan.
- **The matrices of what is drawn** (creatures_ai.js `crMW`, `MW.hide`; horizon.js `renderFrame`): three's render recomposes every object's matrix,
  seen or not — 15,908 at the forest, 13,561 under something out of sight, nearly all of them creatures' parts. Through the main pass a creature's root
  recomposes its own (the sim reads `c.g.matrix`) and goes into only the parts drawn: the walk 3.7 → 0.5 ms, renderFrame's CPU side ×0.65–0.79 here.
- **The dark point lights skipped** (scene.js, after sun-by-depth): the own light and the pool's lights stay in the scene at 0 when unlit (a count that
  changed would recompile every program), so three worked all five through per vertex (Lambert) and per terrain and surface pixel (Phong). A light whose
  colour is black is skipped by a branch the same for a whole draw: the proxy's vertices ×0.81–0.89, its frame ×0.90–0.97 where nothing is lit.
- **Tried and not kept:** the opaque pass front to back (three sorts by program first) — the proxy ×0.94–1.05 within its noise, the CPU's side
  ×1.25–1.35 (program changes); a real GPU's early depth test is not measured here. The terrain's specular off — with a black specular r128's Schlick
  term still leaves a Fresnel sheen at grazing light, so it is a change to the picture, not a saving.

**The thin plants' draw distance (v11.239, 25 Nov 2026; scene.js `Q.reed`, `THIN_CUT`).** The work tower's worst place in #205 was a shallow flat from
the surface where the reed was 600k of the frame's 1.33M triangles, nearly all past 150 m and specks at its size; the seagrass (the strap) the same. The
person chose: the reed to 160 m on the low tier and 300 on the high "for now" (at 1600×900 a shore's reed bed at 160–250 m is clumps 15–20 px tall; 250
left one half-faded), the seagrass to 160 on both. Each on a material of its own (`MATRD`, `MATSG`: the family's program, its own `uCut`), so the pools'
tiles past it are not sent. The low tier there: triangles ×0.56, the proxy ×0.77; the high tier ×0.79–0.98 in triangles, its pictures the same.
**The sky under the water (v11.240, 26 Nov 2026; atmosphere.js `skyUnder`).** The work tower's F8 (#208) put the sky and the clouds at a quarter of a
15.8 ms GPU frame 10 m down. The dome reaches the screen from below only through the window (alpha 1 − winT unrefracted; winT × (1 − dk) refracted), so
it and its cloud pass are left out when the view points below the tide's plane where the dome meets it, or when that weight is under half a level (the
high tier from ~135 m). Measured, the low tier's window *is* the dome, faint to 800 m, so it stays; and shallow and level no exact bound on the window's
lower edge exists (the waves' facets tilt to 33°), so the cloud pass's march behind the mirror stays — both are the person's to trade (CHANGELOG v11.240).

**The flight recorder (v11.191, 20 Nov 2026; src/rec.js, test/report.js, analysis_project.md §1).** The person: "I could just play and you'd learn
what device I'm on … You could check the log and that would literally be it." Recorded in the browser that plays, always, sent only when the person
presses F9 (or calls `report()`): GitHub's new-issue page opens in a tab with a few lines for a person and one line, `tethys-rec:1:z…`, holding the
session as JSON, deflated (`CompressionStream('deflate-raw')`) and base64url; the person submits it, and `node test/report.js --search` reads every one.
The repository is public, so the report is (the person's choice, 20 Nov 2026).
- **What it holds.** The machine at the first frame: the GPU's unmasked name (`WEBGL_debug_renderer_info`), WebGL's version, the threads, the memory
  (Chrome caps it at 8), the screen and pixel ratio, the drawing buffer, the tier, the effects, the user agent and, where Chrome gives it, the OS's
  version. The boot: seconds from the navigation to the scripts, the first frame, the store's answer, the world streamed, the fade; whether this
  browser has a stored session of this version (a warm shader cache). The machine's name: four random characters made once per browser and kept
  (`localStorage['tethys.mid']`), or what `machine('home')` set — the person plays on several (20 Nov 2026), and test/report.js's table is by it. Every play frame (not the menu's, kept apart; not a hidden tab's gap): the
  interval, the CPU's work and its phases as main.js marks them — `gen` the streaming, `play` the menus and the player, `sim` the creatures and contact
  (the old `phys`), `fx` the wounds to the surface, `scene` culling, lights, the shadow maps' setup and the sound, `hud`, `render` renderer's submit —
  the draws, the triangles, the creatures and cells in sight, the resolution's scale, the medium. Histograms of 176 bins (0.5 ms to 50, 5 ms to 250, 50 ms to
  2 s) give the percentiles to half a millisecond where it matters and a stall's size where it does not.
- **The GPU's own time** where the browser has `EXT_disjoint_timer_query_webgl2` (desktop Chrome; Firefox hides it): a query round each pass —
  `recGpu(k)` before it, `recGpuEnd()` after — 0 the world (`renderer.render(scene)`, three's own shadow map inside it), 1 the horizon tier's far land and sea, 2 the
  cloud volume, 3 the world's static shadow map, 4 the sky in the air (v11.206: its one draw in the horizon tier bracketed by its own
  `onBeforeRender`/`onAfterRender`; to v11.205 it was inside 1, and under water it is in 0). Results come back a few frames late and are summed by frame; a disjoint throws the queries in flight
  away, and a result no GPU could give (not a number, negative, or `RG_MAX` 2 s and over: Windows resets a GPU that runs one frame's work longer) drops
  its frame's sample whole and is counted (`RG.junk`, the report's `gpu.junk`; v11.198 — the work tower's Intel under ANGLE/D3D11 answered 960,769 ms
  once with no disjoint, #148–149, and the session's mean and its place's took it). The readout shows it as `gpu` (an EMA): render ms is the submit
  plus any wait, this is the card's own time.
- **By place.** The frames are kept by the 215 m cell the body is in (600 cells, the rest pooled): seconds there, p50/p95/p99, the phases' means, the
  GPU's by pass, the draws and triangles mean and max, the worst frame's place and heading (test/report.js's `AT=x,y,z,yaw` line stands test/gpu.js
  and test/fill.js there: test/benchpage.js `PLACES.at`). The 40 worst frames (50 ms, or 33 of work) with what each did: `gen` (a cell or region
  over 4 ms), `compile×n` (programs linked that frame), `world-shadows` (the static map redrawn), `outside` (most of the interval outside the frame's
  work: the browser, a GC, the GPU's queue), `boot`, `gc` (the heap fell). A timeline row every 2 s of play (1,800 rows, then merged in pairs).
  Every `console.warn` and `console.error` (three's shader failures come through it), every uncaught error and rejection, a lost context: 40 kinds,
  counted, with where first. Chrome's long animation frames by entry point (for the game nearly always `loop`: the phases are the finer split).
- **The link.** GitHub refuses a new-issue address past about 8 KB, so `REC_K.url` (7,400): the session is cut a level at a time (`recShrink`: fewer
  places — the worst by p95 and the longest kept — fewer frames and errors, the timeline halved) until it fits, and then the whole is put on the
  clipboard for the person to paste below. test/rec.js: two hours over 900 places fit at level 3 in 6.1 KB. The tab is opened in the key's own gesture
  and sent there after the compression (a pop-up blocker allows only the gesture's call); blocked, the clipboard has it.
- **Kept.** The session is written to `localStorage['tethys.rec']` every minute and at `pagehide` once it has a minute of play; a shorter session never
  replaces a longer one. **F9 reports this visit first** (v11.220; the person, 23 Nov 2026, asked how F9 should behave under a minute: "This visit
  first"): its title, its time played (seconds under a minute), its boot; in a visit under a minute the session before rides below it, briefly — its
  frames, its GPU, its boot, its five worst places — labelled. From v11.191 to v11.219 such a visit sent the session before in its place, and its title
  said that session's minutes (#176, #178 said 9 minutes for a quick visit). The boot says what the visit took from the world cache (`wc`: maps cau plat sad, none, off) and
  how long its read took (`wcMs`).
- **What it cannot say:** a time per draw on the person's card (test/fill.js's proxy has that grain, not this), anything of the GPU in a browser
  without the timer, which function inside a phase took the time.
- **The probe (v11.208, src/probe.js; F8 in play, `probe()`)** is the per-part grain on the person's own card, on demand: each part of the frame skipped
  at three's `renderBufferDirect` in turn (`PROBE_PARTS`: terrain, flora, rocks and structures, far cards, creatures and the player, water, sky,
  horizon — by `probeCat`, which caches by object; a part's shadow casting goes through the same call), then each effect of `PROBE_FX` that is on
  switched off; the frame as it is between every two. A state is the median of `PROBE_K.frames` 10 timed frames after `settle` 3; a part's cost is the
  mean of the two beside it less it. 43 states, ~570 frames: 9.5 s at 60 Hz, 19 at 30. Kept in `REC.probe` (the last four) for the report. The
  resolution and the tier's sampling hold while it runs; leaving play, opening the effects list or hiding the tab stops it with nothing kept. Built
  because the work tower's main pass (22–35 ms of ~30 at 0.6 MP on the low tier, #152) could not be split on the software GPU, whose ratios are not
  an Intel UHD 730's.
  v11.211: a state settles 3 frames and 0.3 s (the world's shadow map redraws at most every 0.25 s, and one landing in the next state's frames made a
  cost of a switch: #167's first probe read the shadows at 2.93 ms, its second 0.14); a change of the window's size stops it; it reports its noise — the
  median move of the frame as it is between neighbouring measurements — and the reader prints a cost within it with ~, a negative one as negative. And one
  state more: **the off-screen exit** (scene.js `viewExit`, `cutFit`, uCut.w): an instance whose sphere is wholly outside the view leaves its vertex
  shader at the top, as one past its reach does — off in play, switched on for that state, what it saved reported. On the low tier at the tower's places
  only 21–45% of the plants' triangles sent are on screen and within reach (17–41% past it, 34–45% off screen in a cell partly in view); the software GPU
  ran the frame 7% slower with the exit on (it shades four vertices at a time, masked), so the tower's own GPU decides.

**Where the frame goes, measured on the 4060 at the weed forest (330, 0), 13 Sep 2026.** The readout's `work` pair is the
frame's own cost and the worst frame in the last quarter second (main.js, v11.32.1); `ms` and `fps` are the vsync interval and say
nothing about headroom on a capped display.

| | |
|---|---|
| frame work | 5.4–5.9 ms average, 7.9 ms worst, against an 8.3 ms budget at 120 Hz — no frame dropped |
| main render (submit) | 4.06–4.19 ms, 429 draws, 4.9M triangles — about 9.6 µs a draw, ordinary three.js overhead |
| physics | 1.2–1.5 ms with 57–105 near creatures |
| the world's shadow map | 2.9 ms a re-render, 105 draws, 2.23M triangles over the 4 cells its box overlaps |
| its refresh rate | 0.33/s standing still; ~0.8–1.1/s at 8.8–15.4 m/s. `shsN` in the readout is the count of re-renders since boot, not casters |

The re-render is what takes a frame from 65% to 95% of budget, roughly once a second, and never over it. **The draw count is the
thing that grows**: cell flora is the bulk of it at roughly one `InstancedMesh` per flora species per cell (118 of 196 draws with
nine cells up), so it scales as species × visible cells and the archipelago multiplies it directly. Creatures are 33 draws and 15k
triangles and are not a cost. The lever, when `work`'s max reaches 8.3, is batching a species across cells or dropping species by
distance — a designed pass, not a knob. `render` is CPU submission; the GPU runs behind it and is not measured here.

- Creature far-LOD; budgeted generator streaming (`Q.budgetMs` for cells, `Q.farMs` for regions — and since v11.12 the cells get
  what the last frame left of `Q.target`, 7.5 ms on high, at most `budgetMs`; the generators yield inside their big steps; cells unload
  one a frame); quads for kelp fronds and grass; a fixed light pool (`scene.js` `lightPool`, `assignLights`) so the light count never
  changes; every shader program compiled at the end of the first frame (main.js `warmShaders`: one tiny mesh per material, plain and
  instanced, through `renderer.compile`), so nothing compiles mid-play; manual per-cell frustum culling (`cullChunks`); creatures far
  away not updated; merged flat-shaded geometry everywhere; a kind's static geometry and far-LOD bake shared by every individual
  (`KIND_GEO`); arms simulated only at near LOD, contact only within 90 of the player.
- **The cost is measured on every change (v11.150; CLAUDE.md "Performance").** A change to a hot path runs test/bench.js, test/frames.js or
  test/bench_creatures.js against the sources from before, and its pull request says the numbers; `SHAPES=1 node test/frames.js` counts the
  hidden classes of every table read in a hot loop (open: the flora entries, 46).
- **The creatures' cost (v11.149, the creature performance pass; `node test/bench_creatures.js`).** Measured in headless Chromium on a clock of the
  bench's own (so the ledger, the streaming and every draw repeat) and in node against the stub. Two costs, both the creatures': a cell's
  generation, where a body is built per spawn (69 a cell on the forest's shelf), and the frame's update of the ~1,400 animals the cells round the
  player hold. Every body is the same to the bit as v11.148's (built and posed: the bench's fingerprint), and the simulation after hundreds of
  frames the same to the bit.
  - **The build's tape** (parts.js `GEO_TAPE`, creatures_ai.js `tapeBuild`, `BUILD_TAPE`; physics.js `makeRig`). A kind's body is a function of its
    spec, its scale and its palette, so its first build is recorded — every `merge()`'s output in order, each rig's whole skin as one entry — and
    every later build of that def and coat class replays it: no primitive made (`LAZY_G`), no part's transform, no merge. The builders still run, so a
    creature's own things (its rigs, its anim's clocks, the arms' random phases) are its own as before. A replay that does not match its
    recording warns and builds whole. Kept per def in a WeakMap; the lab's placed spec is never taped. Its memory: a copy of each variant's arrays, 125 KB on average — 47
    variants at the forest, ~6 MB; every kind of the ledger in every coat would be 50 MB (none is ever dropped). Every kind rebuilt: 48.8 → 5.0 ms for all 37 (×0.10); a cell on the forest's shelf 97 → 45 ms, an atoll's 59 → 27, the platform's 31 → 19
    (the time in `compile()` 74 → 16 ms a forest cell).
  - **One shape.** A creature took ~40 of its keys as it lived (the current it rides, its turn, its holds, the falls, the brood, the effects'
    clocks), each system adding its own as it reached it: 27 shapes among the forest's creatures. A def was its kind's row (26 literals) or a copy
    chained to it by `Object.create`; `st` took `turn`, `acc`, `soft` later. Past four shapes the engine drops a property read's fast path, and
    every `c.pos`, `c.def`, `d.size` in the frame was a lookup by name. Now every key is in spawn's literal (unset), `st`'s too, and every def is
    one generated literal of `DEF_KEYS` (creatures_defs.js `defFlat`; a def made key by key from a list is a dictionary — slow mode — however
    few its shapes). `test/live.js` fails on a creature, a state or a def off the spawn's keys.
  - **The collision's neighbours** (chunks.js `nb9`, `CHUNK_V`): `solidPush` read the 3×3 cells round a point by nine table lookups, three calls a
    creature a frame; the last cell's nine are kept, made again when a cell loads or unloads.
  The frame's creature work at the forest's shelf (1,477 creatures loaded): 3.57 → 2.07 ms a frame, the 95th percentile 7.3 → 3.2 (Chromium; node
  against the stub 3.5 → 2.1). What is left is the work itself — the grazers' and boids' steering, the collision against the
  cell's rock and structures (a quarter), the rigs near the player — spread flat. Not taken, the person's to weigh: the far animals' update rate
  (past `stepR`, 150 m, every other frame; 312 of the forest's are 200–360 m off), which changes the simulation, not only its cost.
- **The flora's draw distance (v11.12, `AUDIT.md`).** The frame is the GPU's and the GPU's is the flora's: at the forest, hiding the
  flora took 4 ms off a 6 ms frame and doubling the pixel ratio added 0.4, so vertices and draws, not fill. Two knobs in scene.js:
  `DIST_R` 90 — the sway shader's disturbance loop (twelve iterations a vertex) runs only for plants within it of the camera, since
  every disturber is within 70 (6.3 → 4.6 ms in the forest); `FLORA_FAR` 450 — the small materials collapse instances past it in the
  vertex shader, and a cell whose nearest edge is past it hides its instanced meshes and turns its far impostors on (`ch.near`, chunks.js
  cullChunks; far.js farApplyCell), so the stipe, bladder, raft, colony and tidal-tree silhouettes stay as cards and the rest goes into
  the fog it was lost in anyway (6.6% contrast at 450; 4.6 → 3.0 ms, draws 418 → 263 in the experiment). **A fade, not a cut (v11.155;
  the person, 16 Nov 2026, under water, a steady ring ahead: the rocks on the plateaus popping in "long after you see the slope they are on
  top of", the grass and the corals popping).** Over the last `FLORA_FADE` (90 m) an instance shrinks into its own origin — its root, a
  boulder's sunk centre (scene.js `farCut(far, fade)` opens a material's vertex code and declares `fadeK`, `FAR_FADE` closes it after the
  material's own displacement; instanced only, not in the depth pass). At 360 m the veil leaves ~7%, so the fade does not show: things grow
  out of the floor instead of appearing. To v11.154 the rocks (`MATROCK`: boulders, talus, ledges), the fans, limpets, chimneys and sheds
  (`MAT`) and the stipeling (`MATS`) had no cut at all, and a whole cell of them — a 215 m block — appeared at once when its nearest edge
  came within 450; now `MATROCK` takes the fade (since v11.157 the ledges only; the boulders are the far layer's, `MATROCKF` to 900 m), `MAT` takes it for its instances (`cutLambert`, program key `lamc`: the creatures are never
  instanced), and the stipeling has `MATSC` (the stipe's sway with the cut; the stipe keeps `MATS`, its cards taking over a cell at a time).
  A new small species wants a fading material; a new big one a card in `FAR_IMP` and no cut. Ideas floated, not built: shared flora vertex buffers with pooled per-cell
  instanced meshes (every cell still deep-copies every species' geometry and uploads it on its first draw); per-cell variants (struck:
  variety stays plant to plant); simpler crowns and lathes for the tidetree (8268 vertices an instance) and the sacs (1000–2400).
- **Quality tier `Q` (scene.js): numbers only, never code paths.** Auto: touch + screen < 900px → low. Force with
  `#low`/`#high` in the URL — the hash is a flag list since v11.31.4 (scene.js `HASH_FLAGS`/`HASH_TIER`, `&` or `,` between them),
  so `#low&lab=<spec>` and `#low&zoo` work and the lab writes the tier back into the hash it rewrites. Low: draw distance 1000, 45% flora, 60% creatures, 2 pool lights, Lambert terrain, no AA,
  96² surface, 36-unit far grid, 2 shadow casters, 4 light shafts, a three-ring caustic (v11.13: `casters`, `shafts`, `cau`; v11.37: the sea's long rings).
- The person tests on desktop and wants it "fantastically smooth"; mobile is secondary and may sacrifice things. The
  cadence agreed: content freely, a performance pass whenever the readout says frame time is creeping. Readings v5
  (thickest kelp, desktop, high): 120 fps, 8.3 ms, 130 draws, 416k tris. **Readings v8.3 (the arch canopy, desktop,
  high): 120 fps, 8.3 ms everywhere, draws 214–276, tris 915k–1499k, cells 13–19/34, far 4–12/16.** 8.3 ms is the
  120 Hz vsync, so the readout shows no headroom either way; tris are 2–3.6× v5 with the far layer, the massif and the
  canopy. **Readings v11.12 (measured on the person's RTX 4060 at 1600×900, high, the main thread with the pane hidden so no
  vsync; frame means):** the peak 3.0 ms (was 3.9, p99 24 → 3.7), the collapse fan 2.0, the weed forest at (330, 0) 3.2 (was 5.9
  with a p90 of 15.5: the GPU's ~6 ms frame surfacing as waits), draws 285–368, tris 2.2–4.2M; sprinting from the forest 4.0 median,
  p90 6–8, two frames in a hundred over 10 ms. Boot 507 ms synchronous, the first frame 353 ms with all 25 programs. Heap 173 MB at
  boot, 270–340 in play, no leak over a six-stop soak. The readout's `render` ms is the way to see the GPU: when it runs away from
  the rest of the frame, the GPU is the limit. Still unseen: the deep floor near the vents, and the island top looking across the atoll
  (the surface mesh is 74k tris on its own; hiding it was 0.6 ms).

## HUD, readout, compass, text

- **Text must be tasteful and minimal**, naturalistic, no goofy UI. Lowercase, letterspaced serif, appears only when
  needed: biome name on entry, hairline health bar only when hurt, the controls hint once. No middle-dot separators, no
  ALL CAPS labels. Styles live in `shell.html`.
- **Readout:** backquote, apostrophe or F3 (the person pressed apostrophe and got nothing, hence the aliases). Prints
  fps, ms, draws, tris, cells visible/loaded, far regions visible/built, creatures visible/total, light sources, tier,
  the frame's physics ms (`phys`: contact, arms, pads, the bend's list, the snow), medium (`sea` / `air` / `strand`),
  position; `draws` counts the shadow map's depth pass too (v11.23); `light` is the sky's, `air/water` under the water (`skyLw`). Second line: the sea fog's numbers, live-tunable while the readout is open
  (keys in Visibility, `FOG_TUNE` in main.js). Light text on a translucent dark backing (v8.4) so it reads in screenshots.
- **Compass:** `#compass` in the shell is a static strip of cardinal letters (three copies, 2.4 px/deg) behind a masked
  260 px window; JS only translates the strip (`updateCompass`). North is −z; heading = −yaw. Fades in while moving or
  turning, out after 3.5 s still. The dot under the letters is the bearing of the peak (respawn), shown beyond 150 units
  from it; clamped to the window edge and dimmed when behind you. Remove it by deleting the `dist>150` block.
- **The effects list (v11.23, `effects.js`, `#fx`):** the cosmetic systems switchable live — caustics (with a `brightness` slider under it, v11.38.1: `FX_SLIDERS`, a number in `FX_DEF` that persists with the switches), pixel light (v11.38: the caustic and the shadows in blocks, or smooth; off by default since v11.38.1), texels (v11.40–41, its own row since v11.41.1: every tinted surface in texels with a pattern per cell, PIXEL.md; off by default), banded light (v11.41.2: the light posterised with the texels' colour, or smooth; off), shadows, world shadows, ground shadows (v11.30), sharp shadows, light shafts,
  marine snow, rain, clouds, surface glow, vignette — in the lab panel's look, on the right. `options` on the menu (v11.47; the `effects` word
  at the bottom right is gone), or `e` on the menu and in play (the pointer is released while it is open, taken back on close; escape or a click on the canvas closes it).
  `free look` (v11.77.3), `steady camera` and `glide` (v11.502) are the rows that are not drawings: the camera model and how long an animal carries on (The player). Saved in localStorage (`tethys.fx`; the low tier's own, `tethys.fx.low`, v11.203: what the high tier switched on never follows a machine down). **The low tier's defaults** (v11.203, `FX_LOW_OFF`; the person, 21 Nov 2026: "turn off effects that kill performance. It's not low if you can't run it on a low device"): world shadows, ground shadows, sharp shadows and refraction off — a pass and its maps, or a copy of the whole frame under the water. Each system reads `FX.key` where it draws; a switch is a key in `FX_DEF`, a row in `FX_LIST`, a read.
- Controls (the hint, `menu.js`; v11.77.1): mouse steers, w a s d swim, space rise, c dive, shift burst, q ability, click bite, m mute, esc menu; mouse
  look by pointer lock from the first frame of play (`choose` asks for it in the menu word's click), Tab releases it and shows the cursor, Tab or a click
  takes it back; a click while locked is the bite; drag-to-look if the lock is blocked (e.g. inside an iframe). v11.13.1: the invisible
  menu's picks were taking every click below the title (`pointer-events:auto` on a child beats the parent's `none`); `#menu.gone .pick` is none now. Touch: left side drag to swim,
  right side drag to look, tap to bite, two fingers ability.

## Determinism

Noise perm seed 1337; landmarks seed 4242; per-cell rng seeded from (i,j) for the cliffs and the spawns; per-(cell,entry) rng
for every flora entry (v11.2, seeded by the cell and the entry's id: striking a species moves nothing else); per-(cell,type) rng
for structures and impostors; the world is the same on revisit. `Math.random` is used only for things that don't need to persist
(animation phases, particles).

A seeded rng is only half of it: whatever the placement *reads* must not depend on what happens to be loaded. Everything a cell
places reads the ground through the cell’s own grid (`hOut`, `sample()` past the edge) or through `sample()`, never `groundAt` — which
answers from a neighbour’s grid when that neighbour is loaded and from `sample()` when it is not. `placeCliffs` read `groundAt` until
v11.31.3 and so laid different ledges depending on the order the player arrived from; the check is in the CHANGELOG for that version
(load a cell alone and again with its four neighbours up, and compare). v11.52 found two more by
the same test (test/pool.js: a cell's pooled blocks alone, first and last): `clearOf` asked the 3×3 contact query, so a plant near a cell line stood or
not by whether the neighbour was loaded — it asks the cell's own hash alone now (`solidPush(…, own)`); and `placeBigSolids` registered a neighbour's
reaching structures only while that neighbour was unloaded — always now, so the own hash is complete. The rule: a cell's placement reads its own
grid, `sample()`, and its own solids, which hold its rock, its plants and every structure that reaches it; never a neighbour's load state.

## Hooks for things not built yet

- **The daylight shroud** (the "Subnautica 2" look): v8.2 built the first half — the sun term, the daylight at a bounded
  point along the ray, the split shares. Left: a veil that integrates daylight along the ray properly (closed form for an
  exponential daylight: `∫ L(y₀+s·dir.y)·c·e^{−cs} ds`); a `WATER` table for the deep biomes that is a tint of similar
  brightness with all the darkening from depth (would brighten the deep; needs eyes); the fog's sun direction and the
  underwater sun sprite disagreed — aligned in v11 (the sprite hangs in the luminary's direction); day/night — built v11 (The sky).
- **The boulder mountain**: a structure at the scale of "that side of the map" — a mountain of boulders smashed
  together, the way the crags are built, probably breaking the surface. Site: was the colossal spire, which is the neck since v10.2; it would want a site of its own. Breaching is solved
  (no ceiling, `waveH` is the surface, land is biome 13, `big` structures on ground > 0.5 are not scaled down), so it
  can simply rise through 0; an `OUTCROPS` entry is the precedent for terrain that breaks the surface.
- **Surface interest**, the topic the person named next (menu offered, not answered): flyers — launching gliders and/or
  a soaring boid flock; the boulder mountain; shore foam; clouds and a close moon; air sound (the ambience just opens
  its lowpass to 1600 Hz above water). Also: a legged clade (`legs:true` in `CLADES` — `landSpeed`, jump), more
  landmarks, a first-person toggle, sound beyond ambience + thumps, darter shoals as boids, fauna for the canopy.
- **Contact, not built:** arms against other arms (chains ignore chains); creature bodies against soft flora (they pass
  through kelp as the player does); the finback's tail, the grazer's fins and the scuttler's legs are still rigid
  animated parts (a tail is one `tailPose` chain away); creatures landing on pads flop by the sea-floor gradient, not the
  pad's; a held player could be dragged (the grab only slows).
- The person likes: big vertical structures, phosphorescent deep biomes, archways, a bone — present (the pit struck v11.95, the person: a holdover);
  more of that vein is welcome.
