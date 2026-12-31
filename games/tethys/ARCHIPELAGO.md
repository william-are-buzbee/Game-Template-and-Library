# ARCHIPELAGO.md — the chain (15 Sep 2026)

Status: **steps 1–4 built** (v11.61 the islands as records; v11.62 the giant's record and the land term; v11.64 the horizon tier and a trade-wind air; v11.65 the world at 240 cells with the ledger's index); step 5 designed nowhere yet. **A young coast's ground (v11.477)** and the places for big rock: below. The person's decisions are at the end. **Revised 25 Sep 2026 (GLOBE.md):** the "one chain" below is one lobe of a hotspot *cluster* on a slow plate with a seamount province round it; the built members stay where they are, and the region is drawn from the planet before any more are placed.
Read PLANET.md first (the basin, the shield's rules) and DESIGN.md World shape; the maps are `map.html` and `node test/map.js`.

## What it is

One hotspot chain. The plate slides over a fixed plume, so age rises in one direction and only the volcano over the plume builds.
Our island is the eroded, drowning member (a rim awash, terraces recording its sinking, one to two million years old — 3 Ma since GLOBE §9.1,
and its terraces a stamp to be derived, TETHYS.md); the sill ridge
north-east is the drowned oldest end; the chain runs **south-west along the rift axis** (2.6 rad) from us, younger with distance.
Sizes are a hump, not a slope: the newest is a seamount, the active one is still building, the biggest is the one that has just finished
its shield, and after that they only lose (erosion, subsidence at millimetres a year, reef, atoll, guyot). Feet overlap into one ridge
with saddles; "open water between islands" is the saddles.

## The chain as proposed

Distances from our peak; x east, z south; the map's json is the same numbers. The person may move any of it on map.html.

| km | id | x, z | across (land) | summit | slope | what it is |
|---|---|---|---|---|---|---|
| 18 | the giant | −15400, 9200 | 14 km (land r 7000) | 900 m | 12° | mature, one step behind the hotspot: a shield to a summit, gullies, rivers, a shelf, reefs, cloud on the top, a dry lee |
| 36 | the young shield | −30800, 18400 | 7 km (land r 3500) | 500 m | 14° | active: a plume, black flows to the sea, cinder cones on the rift, almost no shelf |
| 50 | the seamount | −42800, 25600 | none | −200 | 14° | the next one, under water: vents, fresh pillow lava on its summit; horizon-only until the world grows again |

A foot on the basin floor is the land's edge plus 1100 m of flank at the slope (5.2 km at 12°). The giant's foot (r ≈ 12 km) reaches
ours (r ≈ 5.7 km): a saddle at about −1000 between them, 4–5 km of it. Clusters of islets go where the geology makes them: cones on the
young shield's rift, stacks and a drowned rim on the giant's old side, slide blocks under its scarp (see CHANGELOG v11.60's discussion).

Seen from our surface: the giant's summit stands ~2.6° above the horizon at 18 km after the curvature's drop of 25 m; visible to ~110
km in clear air, the haze allows 15–30, so it comes and goes with the weather. From the giant's shore our rim is under the horizon; only
the flank cone's ring shows (a tuff ring since v11.86, its downwind rim 49 m).

## The build, in order

1. **The islands as records** — built v11.61. `ISLANDS` in world.js; `islandH(R,x,z,o)` is the geology in the island's frame (place,
   turn, radial scale `sc`, noise offset `ns`, the profile as steps, terraces, rim, collapse, dikes, rifts, vent, pit, cone, flank, reach);
   `sample()` takes the smooth max of every island in reach over the basement and the highest island's conditions. Ours was `ISLANDS[0]`
   to v11.279 (since v11.280 no record is pinned, TETHYS.md), and had to stay bit-identical: check any change to `islandH`/`sample` against the last commit's world.js over the old square
   (185,761 samples, ground and all nine fields; the scratch script of 15 Sep did `git show HEAD:src/world.js` into a stub and compared).
2. **The giant's record and the land term** — built v11.62: `land` in the record (world.js `islandH`: the shield's surface, the windward cliff,
   the rain gullies to graded floors, the rift-zone flows, the caldera); the giant is `ISLANDS[1]` at the table's position, in metres with `sc` 1 —
   the record carries its own radii, so the scaling below was not needed and the noise keeps our grain; a 1 km shelf puts its foot at ~13.8 km,
   not 12, and the saddle at −927, 4.5 km from our centre; ours proved bit-identical; the centre is 2.5 km past the edge until step 4. As
   designed: the kit had no land above a few metres. Add to the record a `land` block and to `islandH` a
   subaerial term inside the rim's radius: the shield rising at 5–8° to the summit (PLANET: pillow lava and hyaloclastite pile at 10–20°
   under water, subaerial flows at 4–8°), a caldera at the top if wanted, gullies cut by the rain on the windward side (the wind is `WIND_A`;
   the lee is dry), a shore that is basalt and its sand by the existing rules (chunks.js `terrainColor`, DESIGN Land), flows as low
   ridges down the flank (the rifts' kit, scaled). Radii scale by `sc` (the giant is ~3× ours at the rim), heights by the record's own
   numbers, the terraces stay 12 m (eustatic). The conditions: `expo` and `nut` read the global wind and current as now; the lagoon and
   the passes follow the record. The giant's own noise offset `ns` so its pattern is not ours scaled. Land already exists in the game
   (the rim, the isle's hill, a player that flops onto it — player.js): the giant's slopes are the same medium, larger.
3. **The horizon tier** — built v11.64 (horizon.js: a second pass under the main one rather than a raised far plane; the world's own air fog,
   made a trade-wind day since the 1 km haze could show nothing — the boundary-layer mist is the physics, and "AIR.dens 15–30 km" below was
   wrong about what AIR was; the sea disc meets the surface mesh's far end a shade lighter). As designed (so the giant shows from the surface): One coarse mesh of the whole chain at ~200 m grid from `sample()`, built
   once, drawn only when the camera is above the water, past the far plane (`Q.far` 1600/1000 — raise the far plane above water, or a
   second pass; the horizon mesh stands alone out there so depth precision is not a problem); the planet's curvature as a vertex-shader
   drop of d²/2R (R Earth's, 6371 km — PLANET says 1 g and nothing else); the air's haze (`AIR.dens`, 15–30 km) fades it; the sea
   surface must reach the horizon (the audit of 14 Sep, WATER.md Part 3, has the edge it meets). Under water nothing changes: the fog
   reaches 260 m, the next island is a thing you cross open water toward.
4. **The world grown to hold it** — built v11.65: `NCELL` 240 (51.6 km) holds the giant whole; the young shield's centre at 30.8 km is 5 km past
   the edge (the arithmetic below was off), so it is a record for the horizon tier to show, not a place to reach; the ledger's tables stay dense
   and its loops walk per-entry lists (ecology.js `POP.cells`); the sill's outer flank goes to the plate (`SILL.plate`). As designed: `NCELL` 240
   (51.6 km; must divide by 4) holds the giant and the young shield, not the seamount.
   The ledger's arrays (`ECO_CELLS`) and the save scale linearly (57,600 cells: ~40 MB of Float32 tables — make them sparse, most cells
   have no capacity for most kinds); the census and the model are already in pieces; the far layer already streams; the water map is
   `NCELL·6` texels (1440² — fine, or window it); float32 on the GPU is 4 mm at 50 km, the ceiling before camera-relative rendering.
5. **Life on the way.** The saddles and the giant's shelf: envelopes place what fits by the fields; the crossing (18 km, 43 real
   minutes at 7 m/s) wants the drifters, the cruisers and the current (DIRECTION: the road). Not designed here.

Tools: `map.html` (the plan; "built" rings are `ISLANDS`, yellow rings the plan; json in and out), `node test/map.js` (`PLAN=` for the
same rings to a png), `tp(x,z,y)` in the game's console to go and look, `test/preview.js` for creatures.

## A young coast's ground (v11.477)

**What was wrong.** Every line round an island was wavy by a noise added to its *angle* (world.js `islandH`, `aw`). An angle's reach grows with the radius: a ripple on a small island, a field of mounds 26 m high and 140 m
across on m168. On the shore of the person's second picture there were 1.2 tops of 10 m or more on every km²; Earth's young islands have 0.03 to 0.18, and those are cinder cones. The slope under the sea lost the same
noise in v11.398. Seen by a study of 30 Dec 2026: ours from the waterline beside fourteen real islands through the same lens at the same distance.

**What is there now**, on a volcano still building (region.js `rgSlumpy`: m168 alone):

| what | how | knobs |
|---|---|---|
| flows in steps | the way down is a stack of sheets, each edge drawn out into tongues down the plain slope of the land (not down a cove's or a valley's wall), a levee behind its lip; nothing is dammed, so there is no closed hollow; they go round a cone | `LVS`, `lavaStep` |
| cinder cones | thirteen, on the two rift arms and nowhere else: 44–141 m high, sides at 31°, a crater, most open down the slope; the old ones grassed over, the young ones red and black | region.js `RG_CNE`, `rgCones`; `coneAt` |
| valleys | each spot by the time since *its own* vent stopped building: the southern and eastern shields (0.7, 2.3 and 2.5 Myr) have great valleys and gulches, each as wide as its depth asks, the north-west that still grows has none. Their floors on the wet side are as wet as the ridges over them (`relCut`), as Waipi'o's are | region.js `VNT`, `rgVentEnd`, `rgValleys` |
| the scar | 194,000 years is too short for a valley on the dry side: its floor is whole. A valley that was there before it now ends in the air, in its headwall | `islandH`, the scars |

**What stays as it was.** Everything under the highest tide. The pools, islets and shallows on the scar's shore, the second of the first two bays among them, *are* the old mounds, drowned: that ground is computed as before, to the bit
(`_wbl`), and the land's own shape takes over between 5 and 14 m up (`LVS.keep`), or sooner where it stands far over the old (`LVS.top`: a slide's side beside a drowned mound; a limit by the old ground alone was a sheer wall 20 to 100 m high).

**The old islands** keep their smooth domes. Their ridges have to come down between the valleys, which moves their coasts and lagoon mouths: the next piece, on its own.

The person, 30 Dec 2026, of the study: *"1-3, yes completely. I agree. I would also assume that we are going to work hard on making some actually "3d" rocks, in the sense that we will be landscaping the surface as same we did for the
coral reef. So we might end up sticking huge slabs of basalt in the right spots or other rocks, so keep that in mind for the discussion. because we will 100% do that and some of those island images represent that well, it's not all
smooth. some of it is just rocks and trees looking. we have tons of smoothness and beaches, which look good but are probably not realistic."* (1 the mounds, 2 the big island's valleys, 3 the old islands' ridges.)

### Where rock will stand

Not built. The places are, and how code asks for them (src/ledges.js):

| kind | where | `T`, its size | what belongs there |
|---|---|---|---|
| `front` | a flow's edge or front, on m168's land | the step, 2.5–13 m | broken slabs on the lip, clinker blocks at its foot |
| `gully` | a valley's side over 31°, on every high island | the valley's depth there | beds of flows standing out as ledges |
| `scar` | a great slide's headwall and sides | how far the ground went down | the biggest faces there are |
| `head` | a headland: under 45 m, the sea on more than half of the ring 90 m round it | its height | outcrops the surf has cleaned |

- `ledgeAt(x, z)` gives one spot: `k` its kind (`''` for none), `h` the ground, `sl` the slope, `nx, nz` the way down (so what stands there faces that way), `T`, and `age` (log₁₀ years: under about 4 the rock is still bare).
- `ledgeSites(x0, z0, x1, z1, k)` gives all of a box, or one kind: at most one to a 48 m square, each with `q`, a number of its own from 0 to 1. To use a third of them, take those with `q` under 0.33.
- It is the same whatever is asked first, so a cell asks for its own box while it is built. No list is kept.
- In 4 km²: about 180 fronts and 220 valley sides by the eastern valleys, 380 on the great headwall. Far more than wanted: `q`, `T` and `sl` are for choosing.

## The person's answers (15 Sep 2026)

- The silled basin over the plate, as long as it is real — it is (PLANET, The basin). Built v11.58.
- One chain, south-west; "gigantic" is 12–15 km across; a cluster of islets is fine where the geology makes one.
- The next island must be visible from the surface (the horizon tier is in scope).
- Reachable, not seen-only: the world grows to hold it.
- Performance is theirs to troubleshoot in another chat; build first.
- Open: the exact layout (map.html json, if it differs from the table); the giant's character in detail (caldera or not, how much
  reef, a river or two); whether the crossing gets its road in the same pass.
- Asked 15 Sep 2026 with v11.62 in hand, open: the caldera (built, r 700, 110 m — keep, fill it as a post-shield volcano does, or strike);
  rivers in the master valleys (nothing carries water on land); the reef's amount (by envelope: what the lime polyps' rule gives a 1 km shelf);
  the greens above `h` 60 (tussock and scrub stop there by their envelopes, so the giant's slopes are bare rock above it; the rain says the
  windward flank should be green to the cloud base at 650) — answered 18 Nov 2026 by the person's ask for a wood, built v11.180 (TAXA "The wood"); whether the windward cliff's face wants a rock colour of its own (the strand's
  colours run to 18 m by height, so it reads as a bluff); the road; the layout against the map's json.
- 26 Nov 2026: "there shouldn't really be two sunken islands in one spot … pick one and kill it" — the two in the map's middle, m122 (799 m,
  9.2 Ma) and m109 (470 m, 14.3 Ma), 54 km apart, each a high island in its own drowned ring with a barrier reef. Claude struck m122 (v11.244,
  region.js `REGION_K.strike`): m109 stands alone; struck the other way, the saddles ring a deep pit where m109 stood. The person, on seeing m93 go
  first (v11.243, the two nearest the world's numeric centre, a misreading): "I was under the impression there shouldn't be a ton of sunken islands
  like this, just one visible or something." m93 restored.
- 6 Dec 2026: "for 4 we can definately add the island back as how the generator would've added it" — the strike lifted (v11.286, its knob gone):
  m122 stands 1,029 m (9.2 Ma, 1,334 km³; 799 m when struck, before the sea's curve and the terraces), its barrier 12.4 km out, beside m109
  (451 m). Its load sinks the plate round it (m168 29 m, m109 20 m) and the saddle it shares with m168 lifts the floor between them.
