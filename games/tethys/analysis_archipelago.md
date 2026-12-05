# analysis_archipelago.md — how believable the province is (12 Nov 2026, v11.115)

Status: **a review; §6's build done in v11.121–123** (the members' shape and clock, the plateau's platform, the margins and lagoons); §8 (13 Nov
2026) reviews v11.122's platform against Earth's, nothing of it built. A believability pass over the region model's province as it stands at v11.115: its size, its scope and
its shape, each finding ranked **plausible**, **stretch** or **wrong**, with numbers, an Earth comparison and the knob or code that sets it;
then a ranked list of changes for the person to choose from (§5). Read GLOBE.md §9–10 first; this doc judges what they built.

How it was measured: `node test/region.js` (the province's table); `node test/map.js`, whole and zoomed (`SPAN=70000 CX=205000 CZ=0`,
`SPAN=70000 CX=105000 CZ=-10000`); scratch scripts over `regionModel()`'s members and over `sample()` — every member's numbers, radial
profiles of 27 records along 16 directions, the depth bands over the world on a 400 m grid, every pair of reef rings, the plateau's history
on a 2 km grid, the model under nine knob variants; and the real build in headless Chromium at five places (§7).

## 0. The province in numbers

The world is 382 × 227 km (86,800 km²). 159 members were born over 30 Myr; 122 are records (the two pins and 120 members), 37 are struck.

| state | n | age, Ma | volume, km³ (median) | today | ring radius, km |
|---|---|---|---|---|---|
| active shield | 1 | 0.65 | 2,558 | +2,533 m, 1,337 km² of land | — |
| high island | 4 | 0.39–3.14 | 28–528 (188) | +243 … +900 m | (computed 2.6–15.7, not built: §2.5) |
| rim and lagoon | 1 (ours) | 3.0 | 82 | +4 | 5.9 (model) |
| low island | 1 | 1.03 | 17 | +50 | — |
| atoll | 67 | 0.97–30 | 2–51 (9) | reef top 0 … −46 | 0.8–5.9 (3.1) |
| carbonate bank | 36 | 5.3–29.7 | 7–3,000 (37) | reef top 0, flat at −20 | 6.2–25.2 (7.6) |
| guyot | 28 | 3.3–29.5 | 1–71 (10) | −370 … −1,415 (−1,066) | — |
| seamount | 18 | 1.0–14.7 | 1–30 (4) | −330 … −1,434 | — |
| drowned bank, young | 1, 2 | 0.04–0.19 | 9–13 | −118 (reef), −451 … −626 | — |

From `sample()` at 400 m: land 1,990 km²; water 0 to −60 m **12,480 km²** (10,073 of it east of x = 70 km); −60 to −150 only 657.
Median distance to the nearest member 7 km. 132 of 159 members (83%) stood above the sea at some time.

**In three lines.** The west (ours, the giant, the awesome shield, the 820 m and 308 m islands) is a believable young cluster: heights, ages,
shelves and flanks all have Earth twins. The east is the problem: a carpet of circles — 100 reef caps, 57 pairs of rims crossing, banks
flat at −20 — that is wrong in shape, and that comes from three causes in region.js: a land disc wider than the volcano under it (§1.2),
reefs on every cone but none on the plateau they stand on (§2.3), and rims that do not know about each other (§3.1).

## 1. Size

**1.1 High islands' heights and land — plausible.** The giant 900 m at 1.31 Ma (Lanai: 1,026 m at 1.3 Ma); m154 820 m at 0.53 Ma;
m155 243 m at 0.39 Ma (Kahoolawe: 450 m at 1 Ma); the awesome shield 2,533 m and 1,337 km² at 0.65 Ma (Tahiti 2,241 m, 1,045 km²;
La Palma 2,426 m, 708 km²; Tenerife 3,715 m, 2,034 km²). m153 is wide for its height, which is §1.2.

**1.2 The land disc is wider than the volcano that holds the volume — wrong.** The model sizes each member as a 12° cone holding its V
(`rgShape`), then draws its land as a 7° cone from the summit (`m.shore = rtop + s/RG_SA`, region.js 136) and sets the reef ring at that
shore when the reef takes hold (`m.ring`, line 120). A 7° subaerial cone on top of the 12° pedestal under it holds 2–2.6 × V:

| member | V | land disc + the pedestal under it | 12° waterline at its peak | ring |
|---|---|---|---|---|
| m153 (shield) | 2,558 km³ | 5,988 km³ | 11.9 km | (shore 20.6 km) |
| m138 | 528 | 1,391 | 8.8 | 15.7 |
| m109 (bank) | 3,000 | 7,584 | 14.5 | 25.2 |
| m122 (bank) | 522 | 1,405 | 9.2 | 16.0 |

So **56 of 95 reef rings lie outside their own volcano's foot** (m109's ring 25.2 km round a cone whose foot is 23.8 km), 78 outside
three quarters of it. Earth's slopes are right — 4–8° subaerial over 10–20° submarine (PLANET) — but then the volume must hold the
shape. Either the land and rings shrink to the waterline of the shape that holds V (radius × ~0.58, area × ~0.33), or V grows to hold
the land (× 2–2.6, the moats with it). The inflation is why so many rings pass 6 km and become "banks" (§1.4).

**1.3 The rings' sizes — plausible, for the wrong reason.** 1.6–50 km across, median ~8 km for atolls and banks together. Earth's run
from ~2 km to Rangiroa's 80 × 32 km and Kwajalein's 2,174 km² lagoon; the Great Chagos Bank is 12,642 km². With §1.2 fixed by shrinking,
the rings fall to a median ~5 km across, under Earth's usual: Earth's atolls stand on 10³–10⁴ km³ edifices, the model's on 2–51 km³ (median 9).

**1.4 Lagoon depth runs backwards — wrong.** `rgRecord` (line 241) and `regionGrid` (line 154): a ring up to 6 km gets a lagoon 18 m deep plus
6 m a km of ring (23–40 m, capped at 40); a wider one is a "bank", flat at −20. So the biggest structures have the shallowest lagoons. On Earth the
depth grows with the atoll: a lagoon is mostly limestone dissolved by rain while the lowstands left it dry, so a bigger catchment digs
deeper (Purdy & Winterer 2001; Gischler et al. 2014 in the Maldives: depth with area and with rainfall); the large lagoons run 40–80 m. Saya
de Malha's rim is itself submerged, 8 m at its shallowest and ~40 m on average, its lagoons 40–100 and 100–200 m (Betzler et al. 2021). A
50 km ring with its rim at the sea and a 20 m flat inside is neither an atoll nor a bank of Earth's.

**1.5 The reef top at mean sea level under 6–9 m tides — stretch.** Rims stand at the reef's top, 0, with islets to +6 (`rimH = rt`).
A reef flat grows up to about low water and no higher (above it, it dries and dies), so here it would top out ~4 m under mean sea and
stand 3–4 m out at low springs. Montgomery Reef (the Kimberley, a 10–11 m range) does exactly that: up to 4 m out at low tide, ~300 km²
exposed, the sea pouring off its edge in waterfalls. The game's rims instead stand up to 10 m out at low springs. Ours is basalt and exempt.

**1.6 Guyots and seamounts — plausible.** Guyot flats at −370 to −1,415 (median −1,066) after 3–30 Myr; a member's total sinking here is
at most ~1.6 km (the plate's cooling ~1 km, the swell's 600 m), so the order is right (Earth's Cretaceous guyots are 1–2 km down after
50–100 Myr on faster, older plates). Their flats are small (≤ 3.3 km radius) because their volcanoes are (1–71 km³). Seamounts' summits
−330 to −1,434, flanks 20–25° easing to 12°: Earth's 10–20° with steeper young tops.

**1.7 Shelves — plausible, narrow.** From the shore to −60: m154 (0.5 Ma) 75 m, the giant 350, m138 (3.1 Ma) 525; to −150: 0.4–1.7 km.
Older shelves wider, as on Earth; Hawaii's are a little wider (1–3 km to −100).

**1.8 The plate's stiffness and the swell — stretch, small.** `Te` 6 km is a ridge's or a plume-heated plate's (Iceland, Galápagos); loads
on a plate 15–35 Myr old when loaded give 10–20 km on Earth (the depth of the 300–600 °C isotherm). `swellW` 110 km is a quarter of an
Earth swell's (Hawaii's ~1,000 km across, 1–1.5 km high), so members fall off it in ~10 Myr. Both move the subsidence by hundreds of metres,
not the picture: `Te` 15 gives 127 surfaced, a 32 km ring, 2,645 km² of land; `swellW` 400 changes almost nothing.

## 2. Scope

**2.1 Members and spacing — plausible.** 159 births in 30 Myr over a 40 km footprint, 7 km apart: a seamount province's density
(the Galápagos platform, the Canaries' seamount province).

**2.2 What surfaced — stretch, and robust.** 83% of members once stood above the sea. On Earth most seamounts never surface (the Canaries:
seven islands and over a hundred seamounts and guyots, GLOBE §3; its own "six above, a dozen below"). The model's reason: the old east
was born on a young, shallow plate (15–25 Myr old then), on the swell, at −120 m at 20 Ma and +270 m at 30 Ma, so every cone there surfaced. That is a Kerguelen-type plateau
and real enough. It barely moves with the knobs, because the plateau's level is solved for the −1100 beside ours: surfaced 105–144 of
159 under `plateAge` 80–200, `swell` 200–300, `vol` 12, `Te` 15, `erode` 0.15–0.25 (and 40 of 41 with fewer, bigger births: `vol` 20,
`rate` 3).

**2.3 The plateau never gets a reef — wrong, and the biggest.** Over a 2 km grid, ~21,800 km² of the plateau east of x ≈ 150 km stood
within 25 m of the sea between 24 and 30 Ma (18,600 km² above it), sinking ~0.05–0.1 mm/yr after. By the model's own rule (a reef that
takes hold keeps up at this subsidence; only fed water stops it, which would take its up-current edge as it takes the guyots) the rest is
a carbonate platform today — Saya de Malha, 40,808 km² on the Réunion track, the largest of the Mascarene Plateau's banks (the world's second largest isolated carbonate platform).
The model reefs the cones only (`run` steps members, not the floor), so between them the plateau lies bare at −1,100 to −1,550. Two
coherent answers: **(A)** give the plateau's floor grid the members' reef history: the east becomes one platform with margins, atolls on
its edges and inner basins where the moats sank it (the Maldives on the Chagos–Laccadive ridge, Saya de Malha); §3.1 and §1.4 then follow
from it. **(B)** deepen the head so it never reached the light; the −1100 pin fights this (2.2), and the east becomes a seamount and guyot
field with fewer, larger atolls. The person's call.

**2.4 The states by age — stretch.** Shield 0.65 Ma; high 0.4–1.3 (m138 at 3.1); ours a rim at 3.0; atolls from 1 Ma (on shoals) and
everywhere past 3; banks past 5.3; guyots 3.3–29.5. That is a fast plate's clock — Bora Bora 727 m at ~3.4 Ma, atolls past ~4.5 Ma in the
Societies — run on a Canary-speed plate. On Earth the fast plates' islands sink out of sight; the slow plates' stay high: Mauritius 828 m
at ~8 Ma; Mayotte 660 m with a 1,100–1,500 km² double-barrier lagoon (volcanic phases 15–0.5 Ma); Gran Canaria 1,956 m at 14.5 Ma;
Fuerteventura 807 m at ~20 Ma. The model gets atolls in Society time by eroding at `erode` 0.45/Myr (0.45 mm/yr at 1,000 m, a tenth of a
summit left after 5 Myr; Kauai keeps 1,598 m and pieces of its shield's surface at 5 Ma). At `erode` 0.15: high islands 7, rims 5, banks
27, land 3,046 km², ours' tuned V 82 → 39 km³.

**2.5 Barrier reefs computed, not built — wrong (and cheap).** The model gives four high islands a living reef ring well off their coast:
the giant's at 12.0 km (top −11 m) round a model coast of 9.4 (its record's land is 7.0); m138's at 15.7 km (−46) round 8.3 (record 5.4);
m154's at 7.4 (−45) round 6.9; m155's at 2.6 (−19) round 2.1. `rgRecord`'s high branch builds land and a shelf and no rim, and `regionGrid`
draws no ring for a high island. That drops the stage between high island and atoll — Bora Bora, Mayotte, Chuuk, Aitutaki — the one
that tells the story of the sequence. (m138's ring at 15.7 km lies past its record's flank: §1.2 again; the waterline's ring is ~9 km.)

**2.6 The guyots by the fed rule — stretch.** All 28 guyots are "fed": no high member upstream within 90 km (`fedL`), so the weed took
their shallows (`fedK` 0). Drowning by nutrients is real (Hallock & Schlager 1986; Saya de Malha is a platform drowning now). Its geometry is
not: islands enrich their own and their downstream water (the island mass effect: Doty & Oguri 1956, Gove et al. 2016), and PLANET says
productivity here is the flanks' upwelling, so a lee is the less clear water, not the more. And `high` is today's geometry: a shelter born
10 Myr later still counts. The model already drowns reefs the Earth way too — m149 −42, m148 −46 in a young load's moat; m156 at −118, a
lowstand reef outrun by a deglaciation (Hawaii's −150 m reef). `fedK` has been open with the person since 10 Nov.

**2.7 Struck members — stretch.** 37: 15 of 18 seamounts, 17 of 28 guyots, 3 banks, an atoll, a young cone. The model draws every cone
from the plateau, so a birth on an older member's flank is a cone inside a cone and `rgBuild` deletes it (line 260). On Earth it erupts onto
the flank: a satellite cone, or on an old island the rejuvenated stage (Diamond Head and Punchbowl on 2.6–3.7 Ma Oahu; Mauritius's younger
series; ours' own seeps and tuff cone). m151 (0.99 Ma, 11 km³) on m138 would be a young cone on a 3 Ma island.
*Built v11.131 (the person, 13 Nov 2026: "do 2"):* a member born on an older one's finished shield stands on its surface and rides it down. 16
satellites, 14 records; m151 a 714 m cone on m138. A vent on a shield still growing stays its flank, buried.

**2.8 Land — plausible, low.** 1,990 km²: the Society Islands' (~1,600), under GLOBE §3's own 5,000–20,000. It moves with §1.2 and §2.4.

**2.9 What shows from the sea — plausible.** East of ours the rims stand +2 to +6, seen from the water to ~10 km; with no land plants the
east is open sea over a flat weed floor (§7). Earth's atolls show at 15–20 km by their palms; land life is deferred, so this is correct.

## 3. Shape

**3.1 Rims through each other's lagoons — wrong, the most visible.** Of 100 reef records, 57 pairs of rims cross, 23 nest, and 3 are
concentric: m32, m34, m36 within 200 m of one centre, rims at 2.7, 4.2 and 4.9 km (map at x 206.5, z −0.8). In m109's 25 km lagoon the
rims of m87, m73, m90 and m62 run as sea-level arcs across a −20 flat; 66 of 100 reef records touch another. A reef grows where the
platform meets open water: coalesced platforms have one margin round their union (Kwajalein's and Huvadhu's irregular rims), and what
stands inside is patch reefs and faros (the Maldives), never whole rings at the sea crossing each other. The cause: `sample()` takes the
smooth max of every record (world.js 463), each `islandH` rim unaware of the others; `rgBuild` strikes only by the centre.

**3.2 Banks fused at −20 — plausible.** Since v11.114 two banks meet at no higher than `FILL_TOP`, so neighbours fuse into one flat:
27 km of −20 from m27 into m31. That is the Bahamas' and Saya de Malha's look and agrees with §2.3 (A); only the arcs inside are wrong.

**3.3 Circles — stretch.** Each ring is a circle warped ±16%. Earth's atolls are polygons and crescents (Rangiroa 80 × 32 km), long
along their volcanoes' line; their windward rims are broad reef flats with islets, their leeward rims submerged and cut by passes.
Here islets and passes fall by angular noise (`rimA`), not by the wind (`expoW`) or the fracture grain (`K.fracA`).

**3.4 Lagoon floors flat — stretch.** ±1.5 m of noise at −20 or −40 (a 12 km transect across m6: −40 ± 1 wall to wall). Earth's lagoons
are studded with patch reefs and pinnacles, and the lowstands' karst leaves sinkholes and blue holes (the Great Blue Hole, 124 m deep and
318 m across; Dean's, 202 m). GLOBE §4 and SEAFLOOR §4 already call blue holes "the cheapest surprises for a swimmer".

**3.5 Reef margins as gentle as a volcano — wrong.** Atolls' and banks' outer slopes average 12–16° from −100 to −800 (steepest 100 m runs
30–40°, at the terraces and the `CARB` spurs): `rgRecord`'s reef flank is ours' basalt profile, 0.30 (16.7°) easing to 0.22 (12.4°).
A carbonate margin is the steepest thing in the sea: Enewetak's north-west margin is under 10° across the reef plate, then a slope from
−16 to −275 m steepening to ~55° and easing to 35°, then debris under 35°; the Bahamas' walls are vertical. The drop-off is a reef's
best-known shape, and the province has none.

**3.6 Eight equal terraces on every record — stretch.** −60 to −156 in eight 12 m steps (`R.terr`): ours' staircase, a sinking island's.
At ~0.05 mm/yr a 100 kyr cycle moves a member ~5 m, so the last Myr's ten lowstands cut one shoreline over and over: a slow plate's
reefs should carry one strong break near −120 to −130 and weaker ones at the older cycles' −30 and −70 (GLOBE §4 says as much).
*(v11.281: the high islands' cut from each one's own history on Tethys's curve, region.js `rgBench`: seed 32's m109 at −124, −101, −75 and −65,
the strongest at −101; the reefs' −122 bench is still the profile's. TETHYS.md.)*

**3.7 High islands, seamounts, guyots — plausible.** High islands' submarine flanks average 8.5–12° (−100 to −800), steeper near the
shore; seamounts 20–25° easing to 12°, their tops knobbed; guyots planed flat. Earth's 10–20°.

**3.8 The floor — plausible in kind, stretch in scale.** Moats where they should be (−735 m under the awesome shield; m109's ring of
deep water to −1,560 against the plateau's −1,321), arches 1.4% of their moats (metres), eleven silled basins, none anoxic.
The scale is §1.8's.

## 4. Ours against the model (a note, not a proposal)

The model's ours is a 82 km³ volcano planed to a 2 km-wide top with a living reef ring 5.9 km out (an atoll 12 km across, its top −12);
the record ours is a basalt rim at r ≈ 245 m round a 500 m lagoon, its shelf to 700 m. They differ ~20× in the reef's radius. Ours is
pinned and bit-identical by rule, so nothing here proposes changing it; but every comparison between ours and the model's atolls carries
it, and the person may want to know.

## 5. Changes, ranked (value for cost)

| # | change | where | cost | what it moves |
|---|---|---|---|---|
| 1 | Build the barrier reefs the model already computes: a rim at `m.ring` and a lagoon round the high islands | `rgRecord` high branch; `regionGrid`'s ring test | small | m138, m154, m155 gain Mayotte-like lagoons; the giant only if the person opens its record (its own pass) |
| 2 | One margin per platform: a rim inside another reef record's lagoon sinks to the lagoon (or survives as a faro if small); concentric members merge | world.js `sample`/`islandH` rim, or `rgBuild` | moderate | the east's look; 57 crossings and 23 nestings go; ours untouched (no reef overlaps it) |
| 3 | Lagoon depth by size (or by time dry at lowstands × rain); banks' rims under the sea, as Saya de Malha's | `rgRecord` `lagH`, `rimH`; `regionGrid` `lag` | small | every lagoon's depth and its weed and grazers; banks become real banks |
| 4 | Reef margins as walls: steep to ~−300, 35° talus below | `rgRecord` reef `prof`, `flank` | small | the drop-off everywhere east; `CARB`'s spurs and the deep gardens' ground; the bound tables |
| 5 | Land and volume consistent: shore and ring from the shape that holds V — or V grown to hold the land | region.js 120, 136 (`RG_SA`) | small code, wide ripple | every ring and state; the banks' count; m153–m155 and m138's land; the pins re-tune; the ±70 km world no longer v11.114's to the bit |
| 6 | The plateau's own reef (§2.3 A), or a deeper head (B) | `regionModel` (a reef history on the floor grid), `rgFloor`, `sample` | large | the whole east: one platform, its margins and inner basins; best done before or with 2–5 |
| 7 | Slower erosion toward slow-plate Earth (`erode` ~0.15) | `REGION_K` | one knob, wide ripple | more high islands with barrier reefs, ~3,000 km² of land, fewer banks; the pins re-tune |
| 8 | Rejuvenated cones instead of strikes: a birth's base is the ground already there | `regionModel` births, `rgBuild` | moderate | up to 37 more members, young cones on old islands, more seamounts |
| 9 | Rims by the wind (islets and broad flats windward, passes leeward) and long along the grain; patch reefs and blue holes in lagoons | `islandH` (`rimA` by `expoW`), a lagoon term | small–moderate | the atolls' variety; SEAFLOOR §4's blue holes |
| 10 | Slow-plate terraces (one −120 bench) and the reef top at low water (Montgomery Reef's low tide) | `rgRecord` `terr`, `rimH` | small | every reef's upper slope; a low-tide spectacle |
| 11 | The fed rule in time, or replaced by the moats' and the deglaciations' drowning | `regionModel` `fed` | moderate | which members are guyots (open with the person since 10 Nov) |
| 12 | `Te` and `swellW` toward Earth's | `REGION_K` | one knob each | moats and subsidence by hundreds of metres; little in the picture |

**My recommendation:** 1 and 2 first (cheap, and they fix the stage that is missing and the shape that is most wrong), 3 and 4 with them
(numbers), then decide 5–7 together, since each re-runs the province: 6 (A) is the biggest gain in believability and makes 2 and 3 fall
out of the model instead of being patched onto the records.

**The person's to decide** (answered 12 Nov 2026, §6):
- The east: one carbonate platform (6 A), a seamount and guyot field (6 B), or circles as now with 2–4 patched in?
- Land and volume (5): shrink the land and rings to the volumes, or grow the volumes to the land?
- Erosion (7): a slow plate's long-lived high islands, or the Society-speed clock as now?
- The giant's barrier reef (1): now, or with the giant's own pass?

## 6. The person's answers (12 Nov 2026), and the build they set

- **The east: one carbonate platform** (6 A).
- **Land and volume: shrink the land** (5).
- **Erosion: "let's say 10, though I am not sure"** — high islands that last about 10 Myr (7). In numbers: `erode` 0.15/Myr. With the
  land shrunk, the big members then keep more than 150 m to ~9–10 Ma (the oldest high island 9.3 Ma, m109); the plateau's own sinking
  (1–1.6 km over 30 Myr) drowns them after that at any rate (0.10 gives 9.5 Ma), so ~10 Myr is about the most this plate allows. With
  0.15 the province has 7 high islands and 5 inside a living reef ring (the Bora Bora and Mayotte stage, none today but ours), banks fall
  from 36 to 7 and atolls rise from 67 to 87, land ~1,500 km²; the pins re-tune (ours' model volume 82 → 39 km³, the giant's 297 → 192).
  A knob: easy to move once seen.
- **The giant's barrier reef: with this work** (1).
- Not answered, so taken as recommended (§5): one margin per platform (2), lagoon depth by size (3), reef walls (4).

**The shape that holds the volume — answered (c), 12 Nov 2026: Earth's slopes, with the awesome shield pinned at 2,533 m.** Both ways of shrinking give nearly the same land; they differ in height:

| member | now | (a) summits kept, land at the 12° waterline | (b) Earth's slopes (7° land on 12° flanks), summits lower |
|---|---|---|---|
| the awesome shield m153 | 2,533 m, r 20.6 km | 2,533 m, r 11.9 km (446 km²) | ~1,530 m, r 12.4 km (486 km²) |
| m138 at its peak | 1,878 m, r 15.3 km | 1,878 m, r 8.8 km | ~1,160 m, r 9.5 km |
| m154 | 820 m, r 7.3 km | 820 m, r 4.2 km | ~540 m, r 4.4 km |
| the giant (pinned 900 m) | model r 11.6 km | r 6.7 km | r 7.1 km — its hand record's 7.0 already |

(a) is two lines, but its land stands at 12° on average, where Earth's subaerial shields run 4–8° (Lanai ~5°, Tahiti ~7°). (b) is the
believable shape, but needs the member's height worked out at its birth from how deep its base lay, and every summit not pinned
drops by ~40%. A third way: (b) with the awesome shield pinned at 2,533 m, as ours and the giant are — its volume grows to ~6,000 km³
and its moat with it, and the person's "one awesome" stays.

**The build, one version and one pull request each:**
1. **The members' shape and clock** — the land and rings volume-true (by the answer above), `erode` 0.15, and a high island's reef: a
   barrier reef and lagoon round the land (`rgRecord`'s high branch; `islandH`'s lagoon only where the ground lies under it, so ours is
   untouched), the rim state built with its land, the giant's record given its reef (the model's ring at −11 m). Everything in the
   ±70 km world near a member moves — m138, the atolls, the basins — so the tests that pin the province's numbers are re-pinned.
2. **The plateau's platform** — the members' reef rule run on the floor grid: where the plateau reached the light it keeps a carbonate
   top; its margin where it never did; its up-current edge drowned by the fed rule; the banks' fused flats replaced by it.
3. **Margins and lagoons** — one margin per platform (rims inside another's lagoon become faros or patch reefs), lagoon depth by size
   and time dry, reef walls, the slow plate's −120 bench — what step 2 does not already make.
4. Later, unasked: the shapes long along the grain (asked and built v11.129, 13 Nov 2026: the fracture zones' members as ovals), rims by the wind (asked and built v11.128, 13 Nov 2026), blue holes (v11.123), rejuvenated cones (built v11.131, 13 Nov 2026: §2.7), the fed rule in time (built v11.130, 13 Nov 2026: the timing; the direction, 3b, and `fedK` still the person's), `Te` and the swell.

## 7. What was looked at, and what was not

Seen: the province's map whole and two zooms (the east at x 205 km, the middle at x 105 km); in the build (headless Chromium, software
WebGL, by `tp()`): the surface over m6's lagoon (−40) and over m27's bank (−20), the 308 m island's summit, m6's outer slope at −70, the
open water past m109's southern edge. From the water the east is open sea over a flat weed floor to every horizon, the rims a line a
kilometre off: believable for a bank's interior, empty as a place. m6's outer slope at −70 to −120 is a smooth sediment hill with scattered
blocks — §3.5 seen: no reef front, no wall. The summit view is the known brown land.
Not seen: the person's GPU and frame rate (the software renderer drew ~0.5 frames a second), the far east in a long swim, sound.
Sources for the Earth numbers: GLOBE.md §3's own, Betzler et al. 2021 (Saya de Malha), the USGS and Enewetak margin surveys, Gischler et
al. 2014 and Purdy & Winterer 2001 (lagoon depth), and the standard figures for the islands named.

## 8. The plateau's platform against Earth's (13 Nov 2026, v11.125)

Status: **a review, nothing built.** v11.122's platform (`rgPlatform`, `rgPlat`) judged for its size and shape against Earth's isolated
carbonate platforms; the person's answers (§8.3) and what they set (§8.5). Measured with `node test/map.js` (whole, `SPAN=40000 CX=150000
CZ=-20000`, `SPAN=120000 CX=175000 CZ=-10000`), scratch scripts over `RG_PL` and `sample()`, `rgPlatform` re-run with its box widened 250 km
past the world's (the whole platform the model makes), and the build's `map.html`.

**8.1 The numbers.** Earth's from Betzler et al. 2021 (*Geology*) and 2023 (*Sedimentology*), Coopen et al. 2021, New et al. 2005, Sheppard
et al. 2012, Naseer & Hatcher 2004, IODP 359, Gischler et al. 2014, Grammer & Ginsburg 1992, Eberli & Ginsburg 1987, Harris & Purkis 2014–16,
read as search extracts (the papers' hosts were outside the session's network); the soft ones are marked.

| | area, km² | size, km | rim | interior | land |
|---|---|---|---|---|---|
| the platform, the model's whole | 37,540 | 205 × 176, a disc (4πA/P² 0.84) | at the sea all round: islets on 53% of the margin, awash 32%, under 3 m 15% | −26 … −57 (median −48) | ~40 km² in the world |
| the platform, in the world | 27,540 (29,259 with the 4 km past the edge) | a quarter-disc, cut by the box on the south and east | | | |
| Saya de Malha | 40,808 (the South Bank ~35,000) | South Bank 230 × 290 | a horseshoe on the north and east, open to the south, never at the sea (≥8 m); the west flat 50–55 m, the east 30–35 | 70–150 m, depressions to 455 and 980 (Russian surveys) | 0 |
| Great Chagos Bank | 12,642 (or ~13,500) | ~150 × 100 | mostly 5.5–15 m down; islands on the west and north rim, <5% of it | mean 75, max ~90 | 4.5 |
| Maldives | 21,373 of atolls and lagoons | 900 × 100–125, a double chain round the Inner Sea | cut by many channels | 35–90 (Huvadhu 80–90) | 298 |
| Great Bahama Bank | ~100,000 | irregular, cut by the Tongue of the Ocean (30 × 240) and Exuma Sound | islands ~8% of the platform, mostly windward, to 63 m (Cat Island's dunes) | 60% under 5 m | ~8% |

**8.2 Findings, ranked.**
- **Size — plausible.** Saya de Malha's area; 102 km from its middle to the nearest margin (Saya de Malha's South Bank is 230 km across).
  Thickness 1.0–1.5 km in 30 Myr (0.03–0.05 mm/yr; the Maldives ~3 km since the Eocene); the plateau round it at −1,300 to −1,450; atolls in
  kilometre-deep water off its margin, as Chagos's are. But the size is a knob's: see the next.
- **A circle — wrong, at the map's scale.** The platform is the head plateau's flat top: `platW` is 1 inside 0.6 × `headR` (96 km) and falls to
  the plate by `headR`, so the head stood level at +270–390 m at 30 Ma and the margin lies where that disc's edge fell through the reef's reach
  — within a few km of the 96 km circle — plus a lobe north-west along the track (the swell's, founded 22–25 Ma). On 90% of it the reef took
  hold at the history's first step (30.0 Ma), so the margin is the head's day-one edge, kept 30 Myr. Earth's platforms follow their basement's
  grain, come in segments and move their margins (the Great Bahama Bank's leeward one has built out 25 km since the late middle Miocene). From
  the water a 96 km radius reads straight; on the map (`n`, `map.html`) it is a round head.
- **No breaks — wrong.** No enclosed basin, no channel. All four of Earth's have them: the Tongue of the Ocean (1,100–2,000 m) and Exuma Sound
  (2,042); the Inner Sea (to ~550 m, drowned since the late middle Miocene); Saya de Malha's depressions and its 1,100 m channel to Nazareth
  (8–10 km wide, a ~400 m sill); Chagos's banks in 1–2 km of water.
- **The world's box cuts it — stretch, accepted (§8.3).** 73% of the model's platform is in the world; its south and east sides are the box
  (165 and 123 km of straight edge on its grid) and the whole windward margin (the wind from the east-south-east, `WIND_A`) lies outside.
  The only margins in reach are the west (leeward, down-current) and the north (where the current comes on, `CUR_A`).
- **One margin all round — stretch.** The rim's height, islets and passes by noise; the wall the same on every side. Earth's differ by side:
  Saya de Malha's rim stands on its north and east only, steep on the windward east and gentler to the west; the Bahamas' islands are windward
  and their leeward margins prograde. The margin a player can reach is the leeward one, which should be the drowned, sandier, gentler one.
- **Alive everywhere — stretch.** The reef's top is 0 at every node. Earth's platforms of this size are partly drowned — Saya de Malha by the
  current and the sea level (Betzler et al. 2021), the Maldives' Inner Sea — and their rims are mostly under the sea. v11.122 left the fed rule
  off the platform (`fedK` open since 10 Nov).
- **The wall — plausible steepness, not the atolls'.** One plane at `RG_PL_K.wall` (42°) steepened by the margin's warps: the steepest 100 m of
  each profile a median 66°, crest to toe 39°, the toe at −1,050 about 1.3 km out. Earth's: near-vertical to 100–150 m, then 30–50° (the Tongue
  of the Ocean 35–45°; Chub Cay vertical to 140 m, then ~50°; the Maldives' outer slopes 20–30° to ~2,000 m). The atolls beside it have had
  Enewetak's profile since v11.123 (the −122 bench, the talus easing to 17°); the platform has not.
- **The lagoon — stretch, shallow.** Median −48 (p10 −57, p90 −26), patch reefs above −15 on 7.4%, blue holes 0.17%. `RG_PL_K.lag` 50, where
  v11.123's own law (`rgLagD`) gives 60 for any ring past ~21 km: the province's widest lagoon is shallower than its widest atolls'. Chagos 75–90,
  Huvadhu 80–90, Saya de Malha 70–150.

**8.3 The person's answers (13 Nov 2026).**
- **The east: a chain of banks** (not one platform with channels and basins).
- **The rim: Earth's pattern for this size.**
- **The box: OK for now** — "eventually we expand".
- **The way to a chain (§8.4): (a), drowned saddles.**

**8.4 What a chain can be on this plate (a prototype, scratch only).** The plateau given relief before the reef sees it, `rgPlatform` re-run
(its box widened, the members and the floor as built):

| relief | the platform |
|---|---|
| none (as built) | 37,540 km², one disc |
| noise ±800 m at 60–110 km, along the fracture grain, about the head's level | 33,400 km², one bank (relief about the level percolates) |
| the same, the head lowered 150 / 250 / 330 / 450 m | 22,600 (one bank and two small) / 16,200 (one, elongate, embayed) / 10,800 (one) / 4,400 km² (two) — a sharp threshold |
| the plume's flux along the whole track band | stripes across the track, 5,700 km² — wrong in kind |
| a centre at each pulse on the track (29.3, 25.0, 22.3, 19.9 Ma), 45–55 km, on a head lowered 600–700 m | 10,400–16,100 km², **one ridge-bank along the track**, ~165 × 147 km, wholly in the world |
| the same, centres 24–30 km, from 15 Ma | 5,600–8,400 km², one ribbon ~150 km long |

The reason is the plate: at 1.06 cm/yr the pulses near the old end built their centres 22–46 km apart along the track (Earth's Mascarene banks
lie along ~2,000 km of track built since ~64 Ma), so any centre big enough to carry a bank overlaps its neighbours, and a reef keeps up on
whatever stood within its reach. Volcanism alone makes **one ridge-bank along the track**, its windward margin in the world; separate banks of
Saya de Malha's scale need something more:
- **(a) drowned saddles:** the ridge-bank cut where its centres meet, by the current — the saddles are its lows, where the flow across a bank
  runs fastest (Saya de Malha's and the Maldives' drowning, Betzler et al.); a chain of banks over mesophotic saddles 50–200 m deep;
- **(b) one ridge-bank, the chain the atolls west of it** (Great Chagos and the Chagos atolls round it);
- **(c) smaller centres** (12–15 km): banks of a few hundred km², which is what the members' atolls already are;
- **(d) a faster plate** (`v`): every member's age and place, the pins re-tuned — a province of its own.

**Answered (13 Nov 2026): (a), drowned saddles** (recommended: Earth's own way of breaking platforms this size, and answer 2's partial
drowning too). The person: "I am happy to test new world generation however it comes out, but the goal is clear".

**8.5 The build these set** (after §8.4's answer; one version and one pull request each). Step 1 **built v11.126** (13 Nov 2026): the head as four
centres scattered over the plume's footprint and the pulses' three, on a head 350 m lower; the necks (where a point lies between two centres) swept
by the currents and the tides, their reef at 3% of the rate and dissolving while exposed, so they gave up under the Pleistocene's swings — 8,298 km²
of banks (four over 300 km²) on 12,087 km² of drowned carbonate, most at −72 m, two early necks at −430 and ~−1,000 (CHANGELOG v11.126). Not as
planned: the head's centres overlap, so "between two centres" is its whole middle, not only narrow necks — it drowned too, as Saya de Malha's
interior did, and the banks stand round it. Step 2 **built v11.127** (13 Nov 2026): the margins by their side — windward at the sea with the islets
and the atolls' wall, lee under the sea by the bank upwind (−12 m behind 15 km, −25 behind 40+) with a slope of shed sand — and each bank's lagoon by
rgLagD of its area (41–57 m). Not done: the 70–150 m drowning-bank lagoon (the banks here are living ones, an atoll's by their size).
1. **The head's relief** — `platW`'s flat disc replaced by a lowered head with volcanic centres at the plume's pulses along the track
   (`regionModel`; the floor beside ours re-solved, the pins re-tuned); the platform the ridge-bank that comes of it; the members it buries
   with it. By §8.4's choice, the drowned saddles with it.
2. **The margin by its side and its size** — the windward margin's rim near the sea with islets where wide, the leeward and the up-current
   margins under the sea (20–55 m), the share of rim at the sea falling with the bank's size (Maldives' atolls → Chagos <5% → Saya de Malha 0);
   the wall the atolls' (Enewetak's) on the windward side, a prograding gentler slope leeward; the lagoon by `rgLagD` or deeper (70–150) with a
   few deep depressions.
3. Later: the box, when the world expands (the person: "eventually").

**8.6 What was looked at, and what was not.** Seen: the maps above, the model's whole platform against the world's box, `dist/map.html` (the
same square-cut quarter-disc). Not seen: the platform in play — headless Chromium (software WebGL, three r128 from npm since cdnjs was blocked)
ran out of memory on the first frame drawn after a game started, at ours too, so the session's renderer and not the platform; the real bundle
in Node loads the platform's cells in 0.3 s at ~100 MB. v11.122's unseen list stands: `tp(230000,20000,-1)`, `tp(146500,-14000,-1)`,
`tp(144000,-14000,-150)`.

## 9. The province beside Earth's archipelagos (13 Nov 2026, v11.133)

The person, 13 Nov 2026: "I enjoy how it looks ingame but I want it to be like, accurate to the point that it's undeniably 'real'", and on the
proposal to set the province beside real archipelagos at the same scale: "yes go ahead with those six" (the Society Islands, the western
Tuamotus, the Marshall Islands' Ralik chain, the Maldives, Chagos, Hawaii's Big Island and Maui); "crowded middle is a good point". The six grew
on fast plates, the province's on a slow one (1.06 cm/yr), so the Canaries and Cape Verde, the slow plates' archipelagos, are beside them too.

**9.1 How.** `test/earth.js`: each window 384 km a side, north up, real seafloor from GMRT (Lamont-Doherty's Global Multi-Resolution Topography:
ship multibeam where surveyed, GEBCO's 15" grid, ~450 m, elsewhere) on a local flat projection, the province by `sample()`; all drawn by
test/mapdraw.js, map.js's own bands, light and contours, so the only difference is the planet. The same numbers on each, at 274 m a pixel: an
*edifice* is whatever stands above −80 m in one piece (a high island with its shelf, an atoll with its lagoon, a bank), counted from 2 km across
(Earth's grid resolves no less). The sheet is `test/preview/earth.png`.

```
window                        n  land    D km  Dmax km  elong  long solid round NN km gap km <-60 km²
-----------------------------------------------------------------------------------------------------
Tethys                       57    33     5.2      146   1.08   30%  0.93  0.95  10.2    2.8  11619
Society Islands               9     9    12.1       40   1.32   44%  0.88  0.87  50.0   21.8   2333
Tuamotus                     21    20    16.9       49   1.79   58%  0.88  0.81  39.6   20.4   7893
Marshall Islands              7     7    22.7       59   2.50   83%  0.82  0.68  90.9   58.3   5014
Maldives                     15    13    26.9       59   1.68   69%  0.88  0.82  48.7   15.0  14170
Chagos                       21    12     9.0      133   1.85   67%  0.87  0.84  18.8    4.4  17740
Hawaii                        4     3    46.4      117   1.66   50%  0.86  0.77  72.4   31.0  15057
Canary Islands                9     6    26.6       56   1.25   25%  0.92  0.93  77.4   46.1   7278
Cape Verde                   10     9    27.1       51   1.80   80%  0.90  0.81  43.5   17.9   6387
```
D the median width (a disc of the same area); elong the long axis over the short (long: the share 1.5 or more); solid the area over its convex hull's; round 4πA/P² of the
hull (1 a circle, 0.785 a square, 0.60 a triangle); NN centre to centre, gap edge to edge as discs; the last the water shallower than 60 m and land.

**9.2 What it says.**
1. **The middle is four to nine times too crowded.** Edifices 10 km apart, centre to centre (gaps 3 km), where Earth's chains keep 40–90 km (gaps
   15–58), the Maldives — the densest atolls on Earth — 49, and the slow plates 44–77. Only Chagos's broken bank comes near (19 km, gaps 4), and
   those are pieces of one drowned platform, not separate volcanoes. The ±70.5 km world holds 47 records (30 of them atolls); at Earth's spacing
   it would hold 3–10 edifices.
2. **The pieces are too small and too many.** Median 5 km across, against 9–46 on Earth and 17–27 for the atoll fields: the same shallow water
   cut into five to ten times as many pieces.
3. **Too round.** Elongation 1.08 (30% of edifices long) against 1.25–2.5 (the atoll fields 1.7–2.5 and 58–83% long, along their chain:
   Tuamotus, Marshalls, Maldives); the hull's roundness 0.95 against 0.68–0.87. The Canaries are as round (0.93, 25% long): compact high islands
   are real on a slow plate; long atolls are what is missing. v11.129's ovals are 44 of the 107 records above −80 m (aspect 1.83), so they are the
   30%; the other 63 are round.
4. **The lagoons are not the problem I told the person they were** (13 Nov, before this was drawn): at this scale and in these colours Earth's atolls read as filled shallow discs
   too. Tethys's are speckled with patch reefs that GEBCO's grid is too coarse to show (the Maldives', from ship surveys, are speckled as well).
5. **The east holds up.** Chagos in the same colours: one big bank broken into pieces round a drowned centre, at the same scale.
6. **The awesome shield's size is right, its shape not:** the Big Island is 117 km across and three-armed by its rift zones; the shield a circle.

**9.3 Why.** 159 volcanoes born over 30 Myr along 265 km of track, each drawn as a cone of its own scattered round it. On Earth vents that close
build one edifice: the Big Island is five volcanoes, each Canary a pile of several shields, Tahiti two. A composite is bigger, longer along its
rift zones and its chain, and irregular — so one cause sits under items 1–3 and 6. v11.131 made the first piece of this (a young cone on an old
island); the rest is the same idea at scale.

**9.4 Options (the person's).**
- **(a) Composites:** a birth near a young edifice builds onto it (its volume added, its centre and rift zones shifting along the track) rather
  than standing alone. Fewer, bigger, longer edifices; the middle's ~80 atolls perhaps 15–25. The realistic answer; a rebuild of the births.
- **(b) Fewer, bigger births:** the rate down, the volumes up. Simple; spaces them out but leaves them round and separate.
- **(c) Keep the middle dense,** as a game's licence: more to swim to.
Either (a) or (b) means far fewer islands within reach of ours; the world would feel emptier, as the real Pacific is. My recommendation: (a), with
the world's box grown when it lands, so the swim to the next island stays a journey rather than a gap.

**Answered (13 Nov 2026): (a), composites** — the person: "Let's go with a". Built v11.134 (§9.6); the world's box is a step of its own after it.

**9.5 Not looked at.** The in-game view; the windows are mine (chosen as analogues); GEBCO's ~450 m hides atolls under 2 km and every reef rim,
so rims and lagoons are compared by eye only; the −80 m threshold joins edifices whose shelves touch (both sides alike).

**9.6 Built v11.134 (13 Nov 2026): composite volcanoes.** The births are vents; oldest first, a vent within 40 km of a volcano that had a vent
in the last 2.5 Myr builds onto it (`K.comp`): 40 km because the Big Island's volcanoes stand 33–40 km apart and build one island, 2.5 Myr because a
slow plate holds an island over the plume longer (Tenerife's shields span several Myr). A volcano is one member, long along its vents' spread. Seed
32: 159 cones → 17 volcanoes, 136 records → 15. The same numbers (test/earth.js):

```
window                        n  land    D km  Dmax km  elong  long solid round NN km gap km <-60 km²
Tethys v11.133               57    33     5.2      146   1.08   30%  0.93  0.95  10.2    2.8  11619
Tethys v11.134               13    12    15.5      139   1.61   58%  0.96  0.91  33.9   15.9  10310
Earth (the eight)          4–21   3–20  9–46     40–133  1.25–2.5 25–83% 0.82–0.92 0.68–0.93 19–91 4–58 2333–17740
```
Size, length and the gaps now within Earth's range; the spacing (34 km) under Earth's chains (40–90) and over Chagos's broken bank (19). Still
off: the outlines — each volcano a smooth ellipse (round 0.91; Earth's 0.68–0.87 but the Canaries' 0.93), where Earth's are lobed by their vents and
rift zones. That is the next step (a record of several centres), and then the world's box (the person: "eventually").

**9.7 Built v11.135 (13 Nov 2026): lobed outlines** (the person: "The lobed is a solid idea, the smoothness of each island is indeed a bit off").
Every volcano but the pins is lobed in its own frame: the union of its vents' cones (each a disc of its own foot) and its rift zones' arms,
kept to its area, whole to its land or rim and a third of it on the deep flank, where Earth's are smoother than their coasts (a first cut lobed
every contour alike, and m122's barrier 14 km out was a starfish). The same numbers:

```
window                        n  land    D km  Dmax km  elong  long solid round NN km gap km <-60 km²
Tethys v11.134               13    12    15.5      139   1.61   58%  0.96  0.91  33.9   15.9  10310
Tethys v11.135               13    12    15.6      139   1.76   67%  0.91  0.84  36.4   14.4  10159
Earth (the eight)          4–21   3–20  9–46     40–133  1.25–2.5 25–83% 0.82–0.92 0.68–0.93 19–91 4–58 2333–17740
```
Every shape number now within Earth's range; the spacing (36 km) still a little under Earth's chains' 40–90. Left: the world's box.

**9.8 The world's box (v11.136, 13 Nov 2026; the person: "go ahead with widening the world's edge").** The world now holds every member's reach and
the whole platform with 30 km of open sea round them (473 × 289 km); the platform is no longer cut at the box (GLOBE §10.1).
The same numbers after it (the 384 km window about the world's middle, as Earth's: it leaves the platform's last 14 km east and 44 km of the
west's open sea outside):

```
window                        n  land    D km  Dmax km  elong  long solid round NN km gap km <-60 km²
Tethys v11.135               13    12    15.6      139   1.76   67%  0.91  0.84  36.4   14.4  10159
Tethys v11.136               15    12    15.5      146   1.76   64%  0.90  0.84  33.6   10.5  10953
```
The chain the same; two more pieces of the platform where the box cut it (its outer banks, close to its body: the spacing's and the gaps' medians
fall with them), and the platform's own extent (Dmax) 146 km.

## 10. The yardstick and the blind test; the floor's depth (13 Nov 2026, v11.137)

The person, 13 Nov 2026: "I go off vibes when playing but ultimately want a 100% believable looking archipelago. When i see tethys in the upper
left, it looks like it belongs, but I can tell. I want to not be able to tell." And the variety is wanted: "I really like the view of a vertical
island that has a peak … But I also love those fast fields that we have in the east" (the platform's flats). Answered: "lets do the yardstick and blind testing first".

**10.1 The yardstick.** `test/earth.js` gains the windows of the province's own kind — Réunion and Mauritius (the young end of the track Tethys
most resembles: a 3 km volcano, then Mauritius, then the Mascarene banks), the Mascarene banks (Saya de Malha), and three plume plateaus: Kerguelen,
the Azores, Galápagos. The province is drawn at Earth's detail (sampled on GEBCO's 15" grid, ~463 m, and interpolated as the Earth windows are; to
v11.136 at 274 m, so its patch reefs and islets were sharper than any Earth window could show). Three more numbers: the floor's texture, the
shallows' texture, the shallow water round the land.

```
window                        n  land    D km  Dmax km  elong  long solid round NN km gap km <-60 km² floor m shoal m  shelf
----------------------------------------------------------------------------------------------------------------------------
Tethys                       12    10    16.4      146   1.68   64%  0.92  0.84  36.6   13.9    11005      14     1.3    1.5
Society Islands               9     9    12.1       40   1.32   44%  0.88  0.87  50.0   21.8     2333      24    31.3    1.3
Tuamotus                     21    20    16.9       49   1.79   58%  0.88  0.81  39.6   20.4     7893      27     1.0    2.7
Marshall Islands              7     7    22.7       59   2.50   83%  0.82  0.68  90.9   58.3     5014      14     3.0    5.7
Maldives                     15    13    26.9       59   1.68   69%  0.88  0.82  48.7   15.0    14170      10     4.0   21.7
Chagos                       21    12     9.0      133   1.85   67%  0.87  0.84  18.8    4.4    17740      30     1.3   14.0
Hawaii                        4     3    46.4      117   1.66   50%  0.86  0.77  72.4   31.0    15057      31     3.9    1.2
Canary Islands                9     6    26.6       56   1.25   25%  0.92  0.93  77.4   46.1     7278      10     4.2    1.5
Cape Verde                   10     9    27.1       51   1.80   80%  0.90  0.81  43.5   17.9     6387      13     3.4    1.2
Reunion and Mauritius         2     2    60.0       60   1.59   50%  0.88  0.85 237.4  177.4     5497      20     6.5    1.2
Mascarene banks              18     6     6.9      158   1.89   71%  0.87  0.80  26.0    8.1    17105      18     0.6  223.0
Kerguelen                    12     3     5.4      122   1.48   50%  0.90  0.84  20.7    8.1     9765       7     1.5    1.7
Azores                        6     6    19.7       26   1.63   80%  0.90  0.87  39.5   20.1     1711      36    12.5    1.3
Galapagos                    24    16     6.6       86   1.49   50%  0.89  0.86  15.0    3.8    10023      22     5.3    1.4
```
(Kerguelen and the Azores came at GMRT's coarser 0.0044°, ~490 m.) At Earth's detail the province is inside Earth's range on every number, the
three new ones too: its floor's texture 14 m (Earth 7–36), its shallows' 1.3 (0.6–31), the shallow water round its islands 1.5 times their land
(1.2–2.7 for high islands). Two of the tells named in §9's discussion do not show at this detail: lagoons and bank tops read flat on Earth too
(GEBCO cannot see their knolls), and the wide barrier lagoons are two islands, not the median.

**10.2 The blind test.** `BLIND=<seed> node test/earth.js`: tiles 128 km a side that do not overlap, from every place by one rule (a twentieth
or more above −200 m), four of the province's and one each from twelve of Earth's windows, shuffled, numbered, nothing else; the key apart
(`test/preview/earth-blind-key.txt`). `PSEED=<n>` draws the province's tiles from another seed of the same model (none within reach of ours or the
giant, which every seed shares), so a blind test need not be the map the person knows.

**The first sheet (seed 20261113, 13 Nov 2026): 4 of 4 found** — 3, 5, 9, 12 (the key: 1 Chagos, 2 Cape Verde, 4 the Azores, 6 the Canaries,
7 the Mascarene banks, 8 Galápagos, 10 Kerguelen, 11 the Maldives, 13 Réunion and Mauritius, 14 the Tuamotus, 15 Hawaii, 16 the Society
Islands). The person: "This is cheating because I can remember the map" — hence PSEED. Their notes, the useful part:
- "Comparing 2 and 3 is huge. One is like perfect round cakes and the other looks how I'd imagine the elevation of an island to look."
- "Without a doubt, 10 is my favorite. Keep staring at it. I would love anything that looks like that in Tethys. Zero clue on believability"
- "11 looks special in the sense that you can see the elevation and such"
- "7, 6, 8 and 13 look awesome in a similar way, like subtle texture under the water vs our kindof pimples (which to be fair is how many islands
  look and kindof what they are on some level)."
Read: the province's islands are concentric rings of even width (land, shelf, slope) standing alone on a smooth floor; Earth's stand in
sculpted ground — Cape Verde's island trailing a submarine ridge, the Canaries' landslide fields and canyons, Galápagos' shared platform, shelves
of uneven width, saddles between neighbours. Tile 10 is Kerguelen, its coast cut by glaciers at 49°S — not the province's climate; its tropical
cousin is the drowned valley (old wet high islands carved by streams, the mouths drowned by subsidence and the 120 m rise since the last glacial
into bays: Moorea's Cook's and Ōpūnohu, the Marquesas, Raiatea and Taha'a inside their reef), for m122 and m109. Tile 11 is the Maldives mapped
by ship: lagoon basins, faros, channels, passes. Nothing said of the plateau's lighter floor: the shapes told, not the depth.
**Proposed, in this order (the person's to choose):** (1) sculpted flanks and shared platforms — rift ridges, uneven shelves, saddles, canyons
and landslide fields, drowned terraces; (2) drowned valleys on the old high islands; (3) lagoon and bank interiors. Each its own version, each
against Earth and a fresh blind sheet from an unseen seed.

**10.3 The floor's depth (the person, 13 Nov 2026):** "I don't care if we stop at 1000, I more so want to make sure we aren't going to stick
with 1000m if that isn't plausible … I can see that routinely being a thing 'ah, well it should go down, but he really likes the sea floor'".
**The rule, from the person: believability decides the floor's depth; liking it is not a reason to keep it.** And the condition on Earth as
evidence: it is ours only while the planet is Earth-like in the conditions that matter — no difference invented to excuse a look.

What the model has (seed 32): not a floor at −1,100 everywhere but a plume-built ridge — its crest −960 at the plume, −1,090 beside ours,
−1,600 at 15 Ma, −870 at the old end's head; 150–200 km wide, falling to the open plate at −3,500 to −3,800 120 km off the track. Earth's: a
whole ocean ~1 km deep is not Earth-like (a fraction of the water, far more land); a plume plateau or ridge this deep is — Kerguelen 1–2 km
down, the Iceland–Faroe Ridge ~0.5 km, the Ninetyeast Ridge ~2 km. The province's crest is at the shallow end of that, inside it.
**The weak link is the cause, not the depth:** Earth's shallow plume ridges were built where the plume met a spreading ridge (Iceland, the
Azores, Galápagos, Kerguelen in part) or where a plume head arrived; a plume under a 45 Myr plate (REGION_K.plateAge) builds Hawaii's picture —
islands on 4–5 km of floor with a ~1 km swell, no ridge. Two further strains: the open plate's −3,800 is ~1 km over a 45 Myr plate's −4,850
(defensible only as the plume's broad swell), and the old end stands shallower than the middle (the head's thick crust; Earth's plateaus also
subside with age). **Decided 4 Dec 2026 (the person: "The near ridge plume sounds good"; TETHYS.md): the first.** **Proposed, the person's to decide:** keep the depth and give it its cause — the plume near a spreading ridge, a younger
plate under the young end and its crust thickened by the extra melt; the fracture zones the model has already are that ridge's, and the floor
gains its grain (ridge-parallel hills, fracture-zone troughs). Or, if not, the depth follows the cause: an intraplate plume's floor, 3–4 km,
and the deep layers rebuilt on it. My recommendation's basis, said plainly: keeping the depth was first the cost (the basin, the oxygen
minimum, the chemocline, the deep's life rest on it); checked, the depth is believable for a plume ridge, and the near-ridge story makes its
cause true too. The blind test will show whether the plateau's look gives the province away.

## 11. The flanks: the plan (13 Nov 2026; the person: "I would love to start on 1 right now")

The blind test's first tell (§10.2): the province's islands are "perfect round cakes" and "pimples" — concentric rings of even width (land,
shelf, slope) standing alone on a smooth floor — where Earth's stand in sculpted ground ("subtle texture under the water"). Built in steps, one
version and one pull request each, each measured (`node test/earth.js`) and blind-tested on an unseen seed (`PSEED=<n> BLIND=<seed>`).

**11.1 What Earth's flanks carry, and the model for each** (all on non-pin records; ours and the giant as they are, ours' square to the bit).
- **(A) Submarine rift ridges** (v11.138). Every shield's rift zones run on under the sea as narrow ridges: Kīlauea's Puna Ridge ~75 km to
  −5,500 m, Haleakalā's Hāna Ridge, the Canaries' and Réunion's. In islandH, per arm (the record's rift arms — `rgLobe`'s, already in its own
  frame): along `d` and across `ℓ` the arm, the crest falls from the shelf break at a gentle slope (~3–5°, against the flank's 12°) until it meets
  the floor, its width growing from ~1.5 to ~5 km; the ground raised by `bump(ℓ/w)·max(0, crest(d) − h)`. On the −1,100 m plateau a ridge runs
  ~15–25 km past the shelf; length and height scale with the volcano (m.R).
- **(E) Flank canyons** (v11.138). Radial gullies cut into the submarine flank between the shelf break and the foot (on Earth every flank is
  fluted by them): a sharp, narrow angular noise subtracted, ~30–80 m deep, fading at both ends.
- **(D) Landslides** (v11.139). The big shields fail: an amphitheatre scar in a sector of the flank (Hawaii's Nu'uanu, the Canaries' El Golfo)
  and a hummocky debris fan on the floor beyond the foot, tens of km long, blocks 50–300 m. 0–2 per record by its id, the old and big likelier.
- **(C) Saddles and shared platforms** (v11.140). Neighbours closer than about two radii share a base: the ground between them a saddle at the
  lower flank's level, not each cone falling to the floor (Galápagos' platform, Maui Nui). In sample(), across records: a field along the line
  between such pairs; plus shelves of uneven width round each island (wider on the exposed side, where the waves cut).
- **(G) The floor's grain** (v11.141). The plate's own fabric: abyssal hills lineated along the old ridge (across `K.fracA`), fracture-zone troughs
  every `fracSp`, and a scatter of small seamounts — the vents that built no volcano. With the near-ridge plume (§10.3), all one cause.

**Built v11.138 (14 Nov 2026): (A) ridges and (E) canyons.** Two lessons for the next steps: a feature's bound must be by the point, not the
radius (a ridge's height bound all round its radius made sample() compute the island almost everywhere within 60 km: islandH 0.73 calls a sample
against 0.38); and the bound must be the feature's exact envelope less its noise, not a loose slope. CHANGELOG v11.138 has the numbers.

**11.3 (D) Landslides: the design (14 Nov 2026, before the build; judged by §10.4's share between −150 and −800 m).** Big shields fail in
two ways: slumps (deep, slow: benches on the flank, Hawaii's Hilina) and debris avalanches (fast: an amphitheatre scar and a hummocky fan tens
of km long on the floor, Hawaii's Nu'uanu, the Canaries' El Golfo). On the −1,100 m plateau a fan 200–600 m thick at the flank's toe stands at
−900 to −500: the in-between depths the province lacks.
- **Per record** (region.js, by its id so stable; not the pins): 0–3 slides, more for the big and old (high, shield, the larger atolls): its
  sector (angle `a` in the record's own frame, half-angle 0.25–0.5 rad, widening down the fan), the fan's run-out `L` past the flank's toe (15–40 km
  local), its thickness at the toe `T` (200–600 m), the scar's depth (100–300 m), and the floor at the centre `R.sfl` (rgFloor) the fan sits on.
- **islandH:** in the sector past the toe, the fan's top `R.sfl + T·(1 − t)^1.5`, tapered across the sector, hummocky (a cheap 1–2 km noise at
  ~0.3 of its thickness), met with the flank by a smooth max — a gentle lower flank, an apron; on the flank in the sector, the scar: the ground
  lowered in a concave amphitheatre from the shelf's edge down (lowering only: no bound to raise).
- **The bound by the point, as the ridges'** (world.js): the fan's envelope (its top without the noise, plus the hummocks' most and the knee) by
  a sector test with dot products (no atan2) at sample()'s recLoc point; a pre-lobe test past the island's reach; the records' far reach the larger
  of the ridges' and the fans'. Measure: the share between −150 and −800 (§10.4), sample()'s cost, ours' square, the bound check.

**Decided (the person, 14 Nov 2026): "go with 1, drop landslides and build the insular slope".** The landslides stay on their branch
(claude/tethys-landslides), not merged. *(Built otherwise at v11.283, TETHYS.md the collapses: the scar lowering only in islandH, which
needs no bound; the fan stamped into the floor's 1 km grid at load, which sample() already reads — none of this design's per-point cost.)* **Built v11.141:** the land islands' insular slope (a bench at the shelf's edge, a gentle slope to the
drowned reefs at −400, a bench, a slope on to ~−560, before the flank; none on an active shield, whose benches come with its sinking — and so
ours' square stays the same to the bit, the awesome shield's flank not pushed out toward it) and the reef records' apron (a few degrees, ~220 m,
below their wall, before their talus). The islands' surroundings between −150 and −800 m: 4% → 6% (Earth's plume archipelagos 10–35%); sample()
+0–15%. **What is left of the gap is the platform's:** most of the province's shallows are its banks and drowned carbonate, whose margins still
fall straight to the floor (Earth's banks: Chagos 20%, the Mascarene banks 16% between −150 and −800). Next: the platform's margins given the
same treatment (rgPlat), then saddles (C) and the floor's grain (G).

**11.4 The platform's margins (14 Nov 2026; the person: "Go ahead with the eastern platform's margins"). Built v11.142.** Measured first in
test/earth.js's own grids: depth against distance from water shallower than 100 m (the median of every point at that distance), Earth's banks
beside the platform's margins (only the points whose nearest shallows are the platform's):

```
km out            0.5     1   1.5     2     3     4     5   7.5    10    15    25   | below -100 within 25 km: 100-150 150-450 450-800 800-1100 >1100
Mascarene        -103  -114  -124  -136  -161  -195  -233  -473  -828 -1151 -1741   |  27% 18%  7%  9% 39%
Chagos           -120  -180  -249  -327  -445  -601  -740  -936 -1194 -1471 -1779   |   3% 13% 15% 13% 56%
Maldives         -130  -202  -265  -324  -392  -455  -525  -638  -866 -1435 -2275   |   2% 36% 12%  4% 46%
Galapagos        -118  -161  -201  -237  -287  -382  -496  -600  -750 -1096 -1787   |   6% 21% 18%  9% 45%
platform v11.141 -196  -466  -737 -1006 -1323 -1365 -1386 -1417 -1465 -1512 -1602   |   1%  3%  3%  3% 89%
platform v11.142 -158  -238  -281  -327  -397  -484  -605  -795 -1019 -1477 -1600   |   1% 12% 14% 12% 61%
```
Earth's banks fall at ~8° on average from the 100 m line to 5 km out, then ease; ours fell at ~22°, and the drowned flat (61% of the
platform's carbonate, and most of its outer edge) by v11.126's plane at 42°. **Built:** every margin a run of slopes eased one into the next
(`rgSlope`: a wall, the slope, its apron), by its side (windward steeper, the lee's shed sand with a shoulder), the drowned flat's by its own side;
the slopes' steepness ×0.6–1.6 along the margin by a noise of its foot (spurs and embayments 20 km across, not rings); the far slope by the exact
distance and the margin's warps fading with depth (the first cut showed the grid's octagons and the reef's jags copied onto every deep contour);
the side and steepness worked out at the grid's nodes and read bilinearly (the first cut's cell-wise gradient stepped at every 3 km cell edge); the
aprons eased onto the floor 10–16 km out. And a find: 24 nodes of drowned reef at −1,100 to −1,300 stood in the drowned flat at −74 with a cliff
of 1,200 m between — a reef drowned past −300 m is now the floor's, under the younger flat's slope. **Result:** at 2 km out −327, Chagos's
exactly; the province's islands' surroundings between −150 and −800 m 6% → 10%, its in-between 14% → 20% (Earth's plume archipelagos 10–35%).
Seen on the map: the platform's halo of medium blues, smooth and varying in width, as Chagos's; not seen from the water. **Left:** the channels
between the banks and the reef chain at intermediate depths (Chagos's saddles: C), the plateau's own relief (G), the gullies on the slopes
(Earth's are below GEBCO's grain; the diver would see them).

**11.5 The saddles (14 Nov 2026; the person: "Go right ahead onto the channels between the banks at middle depth. Then the floor texture").
Built v11.143.** Measured first (scratch `pass.js`, on test/earth.js's grids): for each pair of neighbouring shallows (above −100 m, 2 km² or
more), the pass — the highest point on the line dividing them — by the gap between them (median, m; n in brackets):

```
gap               5-10 km      10-20 km      20-40 km
Chagos           -228 (5)     -496 (10)     -804 (16)
Maldives         -211 (4)     -373 (8)      -358 (13)
Mascarene        -110 (1)     -162 (11)     -769 (9)
Galapagos        -119 (9)     -160 (16)     -260 (17)
Azores              -         -310 (1)      -893 (3)
Cape Verde       -121 (1)     -694 (3)      -911 (4)
Tuamotus        -1208 (1)    -1124 (7)     -1225 (9)    (4 km floors: a fast plate's atolls, apart)
Tethys v11.142   -807 (2)    -1056 (8)     -1230 (8)
Tethys v11.143   -243 (2)     -303 (8)      -466 (8)
```
The plume archipelagos' islands share a base; ours each fell to the floor. **The first cut** — a ridge along each pair's line, its crest
falling ~2° from each shelf edge — gave Earth's passes and, on the map, a net of narrow straight tubes wiring the islands together: rejected on
sight. **Built:** the base as a field. Each pair of neighbouring regions (somewhere each other's nearest) has a lens: down from −160 m at the
nearer shallows at ~1.7°, and down off the line between them by how far the way round through the point is longer than the gap — widest
midway, shaped by the shallows' own outlines. The base is the highest lens; its pits (the middle of three or more islands) filled three quarters
to their rims, as ponded basins. Measured: the passes in range at every gap; the province's −150 to −800 share 10% → 20%, its in-between 20% →
31% (Chagos 29, the Azores 30, Galápagos 37). Seen on the map: one sculpted platform under the chain, as Galápagos's, faint ridges between
neighbours, two small pits left. **Left:** the base is smooth but for the floor's hills and its roll — the floor's grain (G) is next, and the
base should carry it too.

**11.6 The floor's grain (14 Nov 2026; the person: "Then the floor texture"). Built v11.144.** Measured first (scratch `floortex.js`, on
test/earth.js's grids): the deep floor 25 km and more from water under 500 m — its relief (std of the band-passed height) at three scales, the mid
band's lineation (the structure tensor's √ eigenvalue ratio: 1 none), and the seamounts 200 m proud of the 8 km mean per 10,000 km²:

```
window          0.5-2 km  2-8 km  8-30 km  lineation  seamounts
Chagos               14      74      206      1.43        8.4
Maldives              7      39      100      1.10        2.5
Mascarene            10      40      104      1.07        2.9
Galapagos            15      40      108      1.29       11.8
Azores               18      90      182      1.05       43.8
Hawaii               34     113      278      1.06       39.2
Society              25      80      148      1.29       37.0
Tuamotus             25      72      206      1.13       31.1
Kerguelen             5      20       90      1.40        0.0
Tethys v11.143        5      24      158      1.19        0.0
Tethys v11.144       13      49      161      1.19       15.0
```
The coarse band was the plateau's own (the swell, the flexure: in range already); the rest was missing. **Built:** abyssal hills along the old
ridge (2:1, ~70 m std, patchy), fine roughness, the old fracture zones on the model's own lines (half of them, troughs 80–220 m), 280 seamounts
denser near the islands. Tuned by the table: the hills' amplitude first came out at a third of what was asked (a 3-octave fbm's spread is ±0.26 of
its range), a 3:1 stretch read 1.63 (past Earth's most lineated), and the first seamounts on the shallow western plateau reached the surface.
Seen at Earth's scale: the floor mottled as Earth's are, small seamounts scattered; the fracture zones faint. **Left:** a third blind sheet on an
unseen seed — every step of §11 but the landslides is now built.

**10.5 The third blind sheet (seed 67's province, unseen; 14 Nov 2026): 3 of 3 found** — 3, 8, 13 (seed 3091). The person: "Though this one I
actually had some thinking for a minute, it wasn't as obvious as last time. I think we are moving in the right direction. 2 vs 3 is the biggest
one. The Tethys one is clearly very uniform. The uniformity for sure. Also 8 does not look bad or anything. But I'd say it does look different
somehow." And: "Actually, maybe 1 is Tethys. Can't tell" — 1 is the Azores: the first Earth tile taken for ours. Liked: 11 (Kerguelen, again),
12 (Cape Verde: "looks awesome actually"), 10 (the Marshalls), 15 (the Tuamotus), 4 (the Maldives). The tell, measured (scratch `shoaltex.js`,
the water 0–150 m deep by 20 m band):

```
window        km²    0-20  20-40  40-60  60-80 80-100 100-120 120-140 140-150
Mascarene   43704      4%    24%    11%    16%    15%     15%     12%      3%
Chagos      20885     29%    44%     9%     7%     5%      3%      2%      1%
Maldives    15998     55%    21%    12%     4%     2%      2%      2%      1%
Kerguelen   16714      2%     3%     6%     9%    17%     22%     25%     16%
Galapagos    5328     14%     9%     9%    11%    13%     16%     20%      9%
platform    19001      8%    11%    18%    59%     3%      0%      1%      0%   (v11.144)
platform    18287      9%    15%    22%    18%    15%     11%      8%      3%   (v11.145)
```
The drowned flat sat at −74 m ±4 over 11,000 km²: no drowned bank on Earth is that level.

**11.7 The shallows' relief (14 Nov 2026; the person: "That's perfect. Great analysis and please go ahead"). Built v11.145.** The drowned flat
swells and sinks (`rgShoal`: ±160 m over 40 km by a noise's spread, ±25 over 9 km, 20 m deeper overall, channels 30 m deep along a noise's middle
contour, never above −22 m), its margin starting from the relieved top; the living lagoons roll more (karst ±32 m, and ±8 m over 4 km); the
lagoons' knolls come in fields. Tuned by the table above to Saya de Malha's spread (the first amplitudes gave a third of the spread asked, as the
hills' had: a fbm's spread is ±0.26 of its range). Seen at Earth's scale: the flat mottled with swells, basins and channels as tile 2 is; the
platform now 21 pieces above −80 m, as Chagos's 21. **Next:** the fourth blind sheet.

**10.6 The fourth blind sheet (seed 73's province, unseen; 14 Nov 2026)** — Tethys 9, 12, 15 (seed 4157). The person: "15, 12 and 1? Or maybe
12, 15 and 9" — two sure, the third a toss between ours (9) and Saya de Malha (1): the drowned flat (v11.145) passed for the real one. "Harder to
tell again this time, though I still picked Tethys. I'd say it 10 vs 15 is an interesting point, like how the gradient of color looks quite
unique. 11 is also unique, those atolls seem a little different than 1 or 15." And: "Looks better in game as well, though I do believe that
working to make the maps believable is a worthy project that will inevitably make the underwater exploration better." Looked at side by side:
Chagos's bank (10) an even light flat with crisp darker basins, a few big knolls; ours (15) a soft fade and a stipple of knolls. The slopes'
spread matched Chagos's (15/30/26/13/8/9% from flat to steep against 14/29/27/19/9/2); the stipple was partly the sheet's own: our tiles were
point samples every 463 m, Earth's cell means, so the 100–300 m knolls aliased. The tops' depths (10 m bands, cell means) told the rest:

```
window          km²     0-10 10-20 20-30 30-40 40-50 50-60 60-70 70-80 80-90 90-100
Chagos        17815      5%   28%   42%    8%    5%    4%    3%    3%    2%    1%
Maldives      12760     40%   23%   13%   10%    8%    4%    2%    1%    0%    0%
Tuamotus       5138     23%   23%   22%   13%    9%    3%    2%    2%    2%    1%
Mascarene     29477      1%    5%   28%    7%    7%    9%   11%   12%   11%   10%
ours v11.145   6626      0%   13%   18%   18%   21%   17%   11%    2%    0%    0%
ours v11.146   6626      2%   18%   57%    4%    3%    3%    6%    5%    2%    1%
```

**11.8 The banks' lagoons (14 Nov 2026; the person: "Go right ahead with your 1-3 order. Good catch on the sampling of the cells"). Built
v11.146.** (1) test/earth.js's lattice as cell means. (2) A living bank's lagoon a flat with crisp-edged basins (`rgLagFloor`), its knolls fewer
and larger. (3) The fifth blind sheet next.

**10.7 The fifth blind sheet (seed 89's province, unseen, at cell means; 14 Nov 2026)** — Tethys 10, 11, 12 (seed 5233). The person: "6, 11 and
12, but it was yet again harder to tell. I'm not sure about my picks this time entirely." 11 and 12 found; 6 is Kerguelen; 10 (the platform:
the drowned flat and its banks) not picked — the first sheet where an Earth tile made the answer and a tile of ours passed. The five sheets:

```
sheet  province seed  shuffle  ours            picked                    the tell
1      32 (seen)      —        4               4 of 4                    round cakes, pimples
2      41             1114     3, 5, 15        3 of 3                    the thin medium blues (no in-between depths)
3      67             3091     3, 8, 13        3 of 3, the Azores doubted "the uniformity" (the drowned flat at one depth)
4      73             4157     9, 12, 15       2 sure, a toss with Saya de Malha   Chagos's bank against ours (a fade, a stipple)
5      89             5233     10, 11, 12      11, 12 and Kerguelen (6)  "harder to tell"; no tell named
```
Seeds 32, 41, 67, 73 and 89 are seen: a sixth sheet takes another. `node test/measures.js` prints every measure the steps were judged by.
**Sheet 5's tell** (the person, after the key): "What I think made 11 and 12 stand out is how the saddles look like a blur tool used on paint or
something, making these connections between islands that I don't see as cleanly on other images. Otherwise though clearly this is working
well." Measured (scratch, the in-between 150–1,100 m within 25 km of the shallows, cell means; the share of its area by slope):

```
window        km²   <1%  1-3%  3-6%  6-10%  10-20%  >20%   relief 1-4 km (m)
Galapagos   17321   11%   29%   20%   12%    14%    14%    51
Hawaii      10365    9%   22%   23%   15%    15%    15%    60
Maldives    20201   26%   29%   15%    8%    10%    12%    54
Chagos      17399    2%   11%   19%   20%    30%    17%    57
Azores       4706    1%    7%   14%   15%    26%    37%   114
Canaries     5491    0%    4%   11%   15%    25%    45%    88
Cape Verde   7123    1%    6%    9%   11%    31%    42%    92
Tethys      17827    4%   11%   23%   30%    24%     7%    46
```
Ours is one smooth ramp: 77% of the in-between at 3–20%, where Earth's shared platforms are flats broken by escarpments (Galápagos 40% under 3%
and 14% over 20%; the volcanic Atlantic ones 37–45% over 20%). The next believability step: the saddles' base (and the margins' aprons) as flats
and scarps — benches at a few levels with steep risers, an escarpment where the base meets the floor, volcanic ridges on it — judged by this
table (`ONLY=between node test/measures.js`).

**10.8 The sixth round: the chain (15 Nov 2026).** The person: "the right side of the map looks better than the middle portion of the map- more
believable, while the center is too circular … let's do another pass over using the same system as before" — blind sheets with Earth's archipelagos
("galapagos, chagos, seychelles, hawaii, etc") "once I struggle, we move on", then the implementation, after discussion. test/earth.js (v11.151):
six more windows (the Seychelles, Lakshadweep, the Comoros, the Australs, the Gambiers, Chuuk — the chain's analogues, and the person's Seychelles);
the tiles placed at random (a 128 km lattice fell across the platform's edge in every seed: the chain was never a tile of its own), Earth's crops
anywhere in their window, the province's from several seeds and kept by `PART`. **The sixth sheet:** `PSEED=101,113,139 PART=chain BLIND=20261115`
— four tiles of the chain, twelve of Earth's from the twenty. Seed 127 is
broken (the whole world one land mass): not a seed for a sheet, and a fault of the model's to look at.

**The sixth sheet: 4 of 4 found, sure** — 3, 4, 13, 15 (3 seed 101 and 4 seed 139, the middle; 13 seed 101, the west; 15 seed 113, the
middle). The person: "3, because that shape of the bright neon part, concentrated so neatly and uniformly around, whereas 2 clearly does not show
this on the left side. 4 is the same thing, I can see on the left that island with a specific cyan border and just kinda know, whereas 5 does not
give that off at all. 13 because I know the shape of our islands in the generator and I've seen that sortof noise pattern before on our world seed.
15 because I can see a third island with a cyan circle around it. I am not entirely sure but pretty sure." Three tells:
- **The halo** (3, 4, 15): the shallow water round a high island an even band echoing its coast. Measured (`ONLY=halo node test/measures.js`,
  new): at every coast cell the distance to water deeper than 60 m, per island its spread round the coast —

  ```
  window          n  width km     CV  p90/p10   bare     (medians over the high islands, 2 km² of land or more)
  Earth's ten   2–54   0.7–1.8  0.37–0.61  2.6–5.7  3–40%   (Society, Hawaii, Canaries, Cape Verde, Azores, Galapagos, Comoros, Australs, Gambiers, Chuuk)
  Tethys 32       5       2.0   0.29      2.0     0%
  Tethys 101      5       4.2   0.26      2.0     0%
  Tethys 113      4       1.3   0.30      2.0    12%
  Tethys 139      4       5.5   0.17      1.6     0%
  ```
  Every seed under every Earth window. The cause: a record is one radial profile in its own frame (region.js rgRecord) — the coast (`L.r`),
  the insular shelf (`rgInsular`, k × the land's radius at every angle) and the barrier (`rgBarrier`, one radius, `m.ring`) all radii in it, so
  every contour off the coast is a scaled copy of the coast, lobes and all. Seen up close (a scratch picture, 60 km a side: ours beside
  Mayotte, Raiatea–Taha'a, Chuuk): Earth's coasts indented by drowned valleys into bays; the lagoon 1–10 km round one island, the island off its
  lagoon's centre; the reef a broken line with exposed flats and passes; the lagoon floor with basins; two islands in one lagoon. Ours: a smooth
  convex coast in an even band, a crisp unbroken rim, the floor a pale stipple.
- **The land's spokes** (13): the gullies and flows straight lines from the summit (`L.gully`, `L.flows`), "the shape of our islands in the
  generator"; Earth's valleys branch, wander and are deeper on the wet side.
- **The west plateau's speckle** (13): the −1,000 m contour crossing the floor's hills everywhere over the west's plateau — its crest within
  ~100 m of that depth over tens of km. Not measured yet; the suspicion is a plateau too level, not the contour.

**Proposed** (each its own version, judged by `halo` and a fresh sheet): (1) the lagoon by its side — the shelf and the barrier by angle (the
island tilted by its neighbours' loads, so off its lagoon's centre; bare coasts where young lava or a landslide took the shelf; basins in the
lagoon; close neighbours in one reef); (2) drowned valleys (branching valleys, deeper on the wet side, their mouths drowned into bays; the reef's
passes at them); (3) the west plateau's speckle, measured first. **Answered (15 Nov 2026):** "Go after your recommendations, that sounds good. 1,
then sheet 7, then 2. Yes, that's okay to shrink the lagoons" — ours' median 2–5.5 km off the coast, Earth's 0.7–1.8.
**Revised (15 Nov 2026), before any code:** the tilt computed from the model's own history (each ring's subsidence since its reef took hold, from the
plume's swell and every younger load's flexure) is ±4% round every barrier in four seeds — a slow plate's islands barely tilt. Earth's lagoons are
uneven mostly by their drowned valleys: the reef on the old shoreline, the coast indented into bays at the valley mouths and headlands between, the
passes at the mouths. So (1) and (2) merged: **the coast by its valleys** — valleys that branch and wander (no spokes), their mouths drowned into
bays, deltas at the bay heads, passes at the mouths, basins mid-lagoon, the lee reef's small step back. The person: "Merge them, go ahead with the
coast by its valleys".

**Built v11.151 (15 Nov 2026; DESIGN "The coast by its valleys").** Master valleys and valleys on every model high island, wandering, their heads
part-way up; the mouths drowned into bays with deltas at their heads; the masters' channels across the shelf or lagoon, passes where they meet the
reef; basins mid-lagoon; a barrier's reef stepped back on its lee half by 0.35; the flows from vents along the rift zones. Found on the way: the
lobes' table read in straight lines between 48 points made every lobed record a faceted cone with creases to its summit — the spokes as much as the
gullies; now a cubic B-spline. Measured (`ONLY=halo`): the barrier islands' shallows off the coast 4.2–6.0 km → 1.6–2.4 (Earth's 0.7–1.8); their
spread round the coast median 0.29 → 0.28 (0.25–0.40; Earth's windows 0.37–0.61) — the measure partly blind here (basins mid-lagoon on a wide side
and a narrow lee even out the distance to −60 m), partly right (between its bays the coast is still its record's lobed outline, the reef the same
further out). sample() up to 6% dearer; ours and the giant the same to the bit. **Next:** the seventh sheet.

**10.9 The seventh blind sheet (v11.151; 15 Nov 2026):** `PSEED=151,163,179,191 PART=chain BLIND=7151 node test/earth.js` — four tiles of the
chain from seeds never shown (checked sane first: seed 127, the whole world one land mass, is not one), twelve of Earth's twenty.

**The seventh sheet: 3 of 4 found** — 5, 13, 16 (13 seed 151 and 16 seed 179, the middle; 5 seed 163, the west); 11 (seed 191, the west) passed;
6 (Saya de Malha) taken for ours, the second time it has been (§10.6). The person: "5, 6, 13, 16. Pretty sure. Guaranteed about 16 and 13, less
certain about 6. could be 8 maybe. def not 12. I think 9 is chagos [the Seychelles]. 14 almost looks like us, but the lack of the distinct saddle
you can see on 13 gives away that it's earth. Like, 16 has such distinct saddle patterns that you just don't see on Earth." The halo not named:
the tell is the saddles again (sheet 5's, §10.7, "like a blur tool"). Measured (`ONLY=between`, the 150–1,100 m within 25 km of the shallows, the
share by slope):

```
window        <1%  1-3%  3-6%  6-10%  10-20%  >20%   relief 1-4 km (m)
Galapagos     11%   29%   20%   12%    14%    14%    51
Chagos         2%   11%   19%   20%    30%    17%    57
Azores         1%    7%   14%   15%    26%    37%   114
Tethys 32      4%   11%   23%   30%    24%     7%    46
Tethys 151     9%   12%   22%   27%    24%     7%    44
Tethys 179     5%   10%   22%   30%    27%     6%    43
```
Still one smooth ramp (73–80% at 3–20%): §10.7's step, the saddles' base as flats and scarps, is the next one. **Answered (15 Nov 2026):** "Completely
agree. Let's go ahead with your thoughts on the saddles and the scarping."

**Built v11.152 (15 Nov 2026; DESIGN "The saddles' flats and scarps").** The base stepped at sample time — a flat and a riser in every 350 m of depth,
the levels shifted by a noise so the fronts are lobate and the flats' depths differ (a first cut at 110 m read as rings round every island: the
base's own contours, stepped); small cones on it along the fracture grain; the floor's hills and the base's roll a third of what they were. The
in-between (three seeds): flats under 3% 15–21% → 26–29%, the 3–20% ramp 73–79% → 57–61%, scarps over 20% 6–7% → 10–13% (Earth's seven 4–55%,
33–69%, 12–45%), relief 43–46 → 47–53 m (51–114); on the base alone flats 18% → 47% and scarps 2% → 14%. The passes still in Earth's ranges. Left: the
base's outline (each pair's lens) and its edge onto the floor, smoother than Earth's; the islands' lower flanks, a ramp still.

**10.10 The eighth blind sheet (v11.152; 15 Nov 2026):** `PSEED=199,211,223,239 PART=chain BLIND=8152 node test/earth.js` — four tiles of the
chain from seeds never shown (all four checked sane), twelve of Earth's twenty.

**The eighth sheet: 4 of 4 found** — 4 (seed 211, the west), 6 (223), 9 (239), 16 (199), all three of the middle's. The person: "4 is obvious ours
because of how the land mass looks and that distinctive noise pattern which seems to show up in every seed. 6 is clearly ours because of the
island on the left, which looks exactly like the islands on 9 on the left and the islands on 16. Those islands are ours, because they are a single
island with a extended radius 1.5-3x or so for the atoll around it. If you look at other islands like 14, there are these sortof layered or
textured pattens. It might be fast, but there is a gradient every time, like the northmost island on 14 being a "slow" version of that gradient
from low elevation to land. Our islands on the right are staggeringly quick to jump out of the ground, underground there are typically these huge
rock walls that build up to an elevation that then holds a normal looking island. Seems more like the other islands are gradients. 3 [Galápagos]
is a great example of how the galapagos shows that gradient in a greater way … 3 vs 16 and 3 vs 6 are perfect examples of the difference. It
doesn't feel like land masses covered in water (and sometimes they go over the waterline), it feels like islands with stuff around them. Even 10
[the Society Islands] has a different looking ratio that I think is easier on the eyes." The saddles not named. Three tells:
- **The pedestal and its wall** (6, 9, 16): every high island of the middle a small island on a flat lagoon pedestal 1.5–3 times its radius, the
  pedestal standing on a steep wall (the fore-reef, 42°, onto the sunk flank) — "islands with stuff around them", where Earth's rise from the deep
  as one graded slope ("land masses covered in water"), and their lagoons, where they have them, narrow (the Society Islands'). The cause in the
  model: every middle island is old, sunk and reefed early, so each is an almost-atoll (its ring the shoreline when its reef took hold, v11.121),
  and the barrier's cap (region.js rgCap, world.js islandH) is a flat lagoon and a wall whatever the island under it; Earth's almost-atolls (the
  Gambiers, Chuuk) are few among their archipelagos' islands.
- **The west's noise** (4; sheet 6's 13): the floor's grain on the west plateau, which lies at the −1,000 m contour's own depth, so the contour
  wanders through every hill — "that distinctive noise pattern which seems to show up in every seed". Not measured yet.
- **The shields' land** (4): seed 211's active shield a smooth elongated dome (no valleys while it builds; v11.151's flows faint).
**Proposed** (the person's to choose; "we just have more iterations to do"): (1) the islands as land masses covered in water — measure first (the
depth by distance from the coast, Earth's graded slope against our pedestal and wall; the edifice over its land, test/earth.js's `shelf`), then
the barrier's cap graded onto its island (the fore-reef's talus, the lagoon filling from the land as its plains build out) and the share of
almost-atolls checked against the model's own history; (2) the west plateau's relief, so the −1,000 m contour runs as lines, not speckle;
(3) the active shields' shape (their rift ridges and lava deltas).

**10.11 Built v11.153 (15 Nov 2026; the person: "Go with 1, measure first then grade the islands").** Measured (`ONLY=profile`, new): seeds 199
and 223 at −50 to −60 m out to 5 km from their coasts, Chuuk's profile. Not backstepping (no reef in them ever drowned); the rain: 65–75% of each
old island's lowering since its reef took hold, which the model let move its coast inward along a 7° flank (an eroded island a cone planed of all it
lost). The coast now where the flank, as the rain left it, meets the sea (`RG_COAST`, `m.Ef`): lagoons by age 0.6–6.7 km (were 0.7–11), the old
islands broad and low. The profile measure did not move as the pictures did (it counts the stepped base past the reefs too). Next: the ninth sheet.

**10.12 The ninth blind sheet (v11.153; 15 Nov 2026):** `PSEED=251,263,271,283 PART=chain BLIND=9153 node test/earth.js` — four tiles of the
chain from seeds never shown (all four checked sane; seed 307 found broken as 127 is, the whole world one land mass), twelve of Earth's twenty.

**The ninth sheet: 4 of 4 found** — 4 (seed 283), 5 (251), 6 (263), 16 (271), all four of the middle (43–49% of the way east). The person: "I
noticed 4 even though it looks decently plausible because of the same reason as 5. Its the islands, they tend to have a unique pattern of blue
atoll around them, even in 16, if you look and compare to something like the cyans of 12 or 7 (being chagos for 7 at least) then there is a
unique sortof like, marbling effect inside of the cyan portions. Like the islands on 16 vs 7 are clear. 10 vs 16. 5 has the obvious saddles where
everything connects like they're magnetic. I'm not sure if that's just the feature of this planet or if it's plausible but it does stand out on
the map. 16 and 6 show the same thing that even when the islands are absent (ones above the water line I mean) you can still see this uniform
blob that looks more circular and stretches as opposed to the kindof uniformly kraggy shapes of the other atolls." (7 is the Maldives, 12 Chuuk,
10 the Tuamotus.) v11.153's pedestal not named. Three tells:
- **The shallows' marbling** (4, 16; against 7, 10, 12): seen up close, our shallows are one flat at one depth stippled evenly with patch reefs of
  one size, and round a high island the lagoon's contours concentric with its coast (4: the halo, sheet 6's). Earth's are structured at every
  scale — basins tens of metres deeper, reef lines joined into networks, flats and cays along the rim, patches from tens of metres to kilometres.
  Measured: the shoal texture (`test/earth.js`, the relief a 2 km mean does not hold between −5 and −80 m) 1.6 m on seed 271, Earth's chain and
  atoll windows 1.0–31 (Chuuk 3.3, the Maldives 4.0, Lakshadweep 3.9, the Gambiers 8.8, the Tuamotus 1.0); the halo (`ONLY=halo`), spread round
  the coast CV 0.18–0.29 and p90/p10 1.4–2.4 on the four seeds, bare coast 0%, against Earth's eleven 0.37–0.89, 2.6–19, 3–40% — every seed still
  outside every window, as on sheet 6; the width 1.6–2.3 km (0.7–1.8).
- **The magnetic saddles** (5): the islands joined by necks at shelf depth. Measured (`test/earth.js`, the depths within 25 km of the shallows,
  seed 271): 60–150 m 12% of that area, Earth's 1–6% (the Maldives 3%, Chagos 6%); deeper than 1,100 m 31%, the chain's analogues 72–86% (the
  Society Islands, Lakshadweep, the Gambiers, Chuuk), the platforms 33–37%; the edifices' gap edge to edge 5.9 km, the chain analogues' 21–36.
  Part of it is the plateau (its crest at −0.9 to −1.6 km, §10.3, believable for a plume ridge — the Azores and Galápagos have it), part the
  saddles reaching shelf depth. The in-between by slope (`ONLY=between`, four seeds) 5–9% flats, 10–13% scarps, relief 51–53 m: v11.152's, unmoved.
- **The banks' outlines** (6, 16): the drowned banks and atolls with no land smooth convex ovals, "circular and stretches", where Earth's are
  "uniformly kraggy" — bitten by landslide scars and scalloped at 1–10 km (sheet 8's open list: the atolls and banks still smooth ovals; v11.151's
  B-spline lobes made every outline smoother still). `test/earth.js`'s solidity (0.90) and hull roundness (0.87) do not see it: they are convex-hull
  measures, Earth's 0.83–0.90 and 0.79–0.88. Not measured yet: the outline's roughness at 0.5–5 km.

The profile (`ONLY=profile`, four seeds): −6 to −17 m at 0.5 km, −53 to −181 at 2 km, −64 to −359 at 3 km — inside Earth's (−31 to −479 at 2 km);
past 8 km −290 to −861 against −388 to −1,773, the plateau. v11.153's pedestal is gone from the numbers as from the sheet.

**Proposed** (the person's to choose): (1) **the shallows by many scales** — measure first (the shoal texture per seed, at 0.5, 2 and 5 km), then
the lagoons' and banks' floors with basins and reticulate reef lines at several sizes, patch reefs by a power law and clustered (more to
windward), the reef flat and its cays along the rim, and a high island's lagoon by its side, not its coast (the halo, open since sheet 6);
(2) **the banks' and atolls' outlines** — measure the outline's roughness first, then landslide scallops bitten into their margins (Earth's
atolls' are 1–10 km across) and the rim's outline noise at several scales in place of one spline; (3) **the saddles' necks** — measure what share
of the 60–150 m is necks and what is drowned banks, then the necks no shallower than the flanks' own reach (most below −400 m, the shelf-depth
ones only between genuine twins). (1) and (2) are one recipe (a reef's shape) and could be one version.
**Answered (15 Nov 2026):** "Go with 1 and 2 together, measure first".

**10.13 Built v11.154 (16 Nov 2026; DESIGN "The reefs' shapes by many scales").** Measured first, two new measures (`test/measures.js`):
`lagoons` (inside the shallows, 5–60 m and 1 km from deep water: the depth's spread and its relief under 1 km, at 1–3 and at 3–8 km over the
shallows alone) and `outline` (each piece above −60 m, and above −150 m, of 10 km² or more: the bays a closing of 1 and 3 km fills, the spurs an
opening of 1 km takes, the outline's length over its 3 km-smoothed one's). Built: the margins' bites (landslide scars bitten into every model
record's margin, the reef on round the headwall; on a high island growing from its land out to its reef) and the lagoons by many scales (the
back-reef sand apron, basins over km, knolls of every size in fields, reticulate ridges). The four seeds of sheet 9, before → after (Earth's):

```
                     lagoons: p50     p90     relief <1 km  1-3 km   3-8 km   basins | outline −60: bays3  rough | −150: bays3  rough   | halo CV
v11.153            −42 to −46  −21 to −31    3.9–5.5   1.6–3.6  2.2–3.6    1–8% |           0.7–1.4 1.13–1.23 |    0.2–0.4 1.05–1.09 | 0.18–0.29
v11.154            −39 to −43  −11 to −22    5.7–7.2   3.3–4.3  3.0–3.9   7–10% |           1.4–2.2 1.16–1.29 |    0.9–1.3 1.09–1.13 | 0.18–0.27
Earth's nine       −15 to −27   −7 to −14    1.3–7.7   2.2–5.3  2.5–4.4   0–18% |           0.9–2.5 1.08–1.41 |    0.4–1.8 1.06–1.17 | 0.37–0.89 (eleven)
```
The outlines now inside Earth's ranges at both depths, on every seed; the relief by scale too, the stipple's single scale gone (under 1 km at the
top of Earth's range). Not moved: **the lagoons' median depth** — ours follow the depth law (rgLagD, 18–60 m by the ring), as Earth's big atolls'
lagoons are (Kwajalein's, Enewetak's and the Maldives' 40–60 m); GMRT's median of −20 is partly its interpolation over lagoons no ship surveyed, so
chasing it would be chasing the grid. **The halo's spread** (CV 0.18–0.27, Earth's 0.37–0.89): the bites reach too few high islands to move a
median, and a high island's ring is still its coast's shape (§10.8). **Seen** (sheet 9's tiles re-made, 128 km): the banks and lagoons mottled at
several scales with sand flats along their rims, the banks' edges bitten; the round high island's even ring (tile 5) unchanged.

**11.2 What must hold** (learned building v11.129–137; HANDOFF's working notes):
- **The bounds.** sample() skips a record where its bound table `R.hi` (region.js `rgBound`: the radial profile plus fixed margins) says it
  cannot matter. Anything that raises the ground at some angles — a ridge, a debris fan — must raise `hi` at those radii (its largest height
  there, added to the profile's) and `R.reach` to its far end; the region test's bound check must be extended to sample the real ground
  (islandH) against `hi` round every record.
- **The frame.** Features live in the record's own frame (after the turn, the squeeze and the lobe: islandH's `lx, lz`), so ovals and lobes
  carry them; `R.sc` carries the farthest lobe; sample() reads `recLoc`.
- **The cost.** islandH is the hot path: per arm a few multiplies and one exp; tables, not noise calls, where a noise is per angle (`anTables`).
  Measure sample() before and after (best of five, as v11.135 did); the suite's run times too.
- **The pins** stay as they are; **ours' square** the same to the bit (compare against the version before at ±2 km).

**10.4 The second blind sheet (seed 41's province, unseen; 14 Nov 2026): 3 of 3 found** — 3, 5, 15. The person: "What gives them away is the
low amount of darker/medium blue on the screen (13 is 100% "blue"). 15 is the least obvious even though I knew right away." The cakes were no
longer named: the tell is the depths between. Measured (`test/earth.js` v11.139: the area within 25 km of water shallower than 60 m, by map.js's
bands):

```
the depths within 25 km of the shallows (% of that area, by map.js's bands; mid: 150 to 1,100 m, the in-between)
window                         land      <60   60-150  150-450  450-800 800-1100    >1100      mid
Tethys                           4%      17%      21%       2%       2%       7%      47%      11%
Society Islands                  7%       2%       1%       1%       2%       3%      85%       6%
Tuamotus                         4%      10%       2%       3%       3%       6%      73%      11%
Marshall Islands                 2%      13%       1%       2%       2%       1%      80%       5%
Maldives                         1%      25%       3%      26%       9%       3%      33%      37%
Chagos                           1%      28%       6%       9%      11%       9%      37%      29%
Hawaii                          32%       4%       6%      10%      10%       7%      32%      27%
Canary Islands                  14%       5%       5%       5%       5%       5%      61%      15%
Cape Verde                      10%       5%       4%       6%       5%       6%      64%      17%
Reunion and Mauritius           23%       4%       2%       4%       9%       5%      53%      18%
Mascarene banks                  0%      23%      29%      11%       5%       5%      26%      21%
Kerguelen                       19%       8%      46%      23%       2%       1%       0%      27%
Azores                           7%       2%       3%       6%      11%      13%      58%      30%
Galapagos                       16%       3%       7%      17%      14%       7%      36%      37%
```
The province holds 4% of its islands' surroundings between −150 and −800 m (2 and 2), where the plume archipelagos hold 10–35% (Galápagos 31,
Kerguelen 25, Hawaii 20, Chagos 20, the Azores 17) and even the deep-floor chains 2–6 — its flanks fall from the shelf to the floor in one steep
step, as the Society Islands' do from 4 km, but it is a plateau archipelago. The measure for the next steps (§11): raise that share toward
10–30% — landslide debris aprons (D), saddles and benches (C), the plateau's own relief (G).

## Working notes (moved from HANDOFF.md, 20 Nov 2026)

The believability steps' working notes as HANDOFF carried them (v11.126–154; HANDOFF was cut to current state in v11.192 and its whole old text is
`archive/HANDOFF-to-v11.191.md`). Each is as it was written on its date: read them before touching region.js or `islandH`, and trust the code
and the CHANGELOG over them where they differ.

**READ FIRST — the archipelago's believability work, where it stands (14 Nov 2026, v11.126–147).** The person's aim: a province "100%
believable", that cannot be told from Earth's archipelagos, keeping its variety (the peaked islands, the eastern platform's "fast fields"); in
their words, "making the maps believable is a worthy project that will inevitably make the underwater exploration better".
- **The method** (keep it): measure Earth first in `test/earth.js`'s own grids (GMRT, cached in test/preview/earth/ by `node test/earth.js`;
  www.gmrt.org is allowed in the repository's cloud environment), build the step, judge it by the same measure (`node test/measures.js`: the
  margins, the passes, the floor's grain, the shallows by depth, the banks' tops, the slopes), look at the map (`W=1400 CX= CZ= SPAN= node
  test/map.js`) and at Earth's scale (`FETCH=0 node test/earth.js` → test/preview/earth-tethys.png), then a blind sheet on an unseen seed
  (`PSEED=<n> BLIND=<shuffle> FETCH=0 node test/earth.js` → test/preview/earth-blind.png; the key in earth-blind-key.txt — never read before the
  person's guesses). Ours' square the same to the bit at every step: `mkdir b && cp -r src vendor b/` before, `BASE=b node test/bench.js` after — the
  `ours` window's hash, and the cost of the step beside it (v11.148).
- **The sheets:** 4 of 4, 3 of 3, 3 of 3, 2 sure of 3, then (sheet 5) 2 of 3 with an Earth tile chosen and the platform's tile passed. Seeds
  used: 32, 41, 67, 73, 89 (analysis_archipelago §10.7 has them all). Each sheet's tell was measured and built away: the cakes (lobes,
  composites), the missing in-between depths (the insular slope, the platform's margins, the saddles), the uniformity (the drowned flat's
  relief, the banks' flats and basins); the floor's grain gave the deep water Earth's texture. Every measure now sits inside Earth's range.
- **Never seen from the water** (no GPU in a session; the person's to check): the platform's east margin `tp(327000,40000)` (a slope from
  −531 m up to the bank), the giant–m153 saddle `tp(-12080,-6680)` (a pass at −251 m, 14 km west-north-west of ours), a seamount
  `tp(18216,2990)` (its top at −933 m, 256 m over the floor), the drowned flat `tp(240000,60000)` (a basin at −101 m rising east to −53).
- **The cost** (v11.148 took it up; `node test/bench.js`, µs a sample, v11.137 → v11.147 → v11.148): the whole world 0.57 → 1.11 → 0.75, the
  ±70.5 km world 0.89 → 1.49 → 0.89, ours ±2 km 1.88 → 2.37 → 1.20, the platform 0.82 → 1.73 → 1.15; the load 1.24 → 1.43 → 1.14 s. What is left is
  the steps' own work (the grain, the margins, the saddles at every point), flat in the profile. Measure each new step with `BASE=`.
- **Left, when believability is taken up again:** first, sheet 5's tell — the saddles "look like a blur tool used on paint": measured, 77% of
  the in-between at moderate slopes (3–20%) where Earth's platforms are flats and scarps (Galápagos 40% under 3%, 14% over 20%; ours 15% and 7%;
  analysis_archipelago §10.7 has the table): give the saddles' base benches, risers and an edge escarpment. Then a sixth sheet (another seed); the atolls' rims and their islets (the
  person on sheet 4: the Maldives' "atolls seem a little different"); the near-ridge plume as the plateau's cause (§10.3; decided 4 Dec 2026);
  the landslides (built, dropped: claude/tethys-landslides, §11.3).

**Working notes for the archipelago (13 Nov 2026, from v11.126–137; read before touching region.js or islandH).**
- **The plan in progress:** analysis_archipelago §11 — the flanks, (A) rift ridges and (E) canyons first (v11.138), then landslides, saddles and
  shelves, the floor's grain. The person's open questions: §10.3 (the near-ridge plume as the plateau's cause; decided 4 Dec 2026, TETHYS.md).
- **Look and measure every change:** `W=1400 OUT=x.png node test/map.js` (or `SPAN`, `CX`, `CZ` for a window); `node test/earth.js` (the
  province beside fourteen Earth windows, the numbers in test/preview/earth.txt; needs www.gmrt.org, allowed in this repository's cloud
  environment "Game-Template-and-Library"); `PSEED=<n> BLIND=<seed> node test/earth.js` the blind sheet from an unseen seed, its key in
  test/preview/earth-blind-key.txt — never shown before the person's guesses.
- **Ours' square to the bit:** `BASE=<a copy of src/ and vendor/ from before> node test/bench.js` (v11.148): the windows' and every piece's hash beside
  the old ones, and what the change cost.
- **The traps that cost time:** a key added to some records and not to `recNew`'s list, or a `delete` on one (v11.148: every record one shape, or `sample()` is
  a third slower near the islands and only the bench shows it); a `//` comment inserted mid-line swallows the rest of the line (use `/* */`); a feature that raises the ground at
  some angles breaks sample()'s bounds unless `rgBound`'s `hi` and `R.reach` take it (§11.2); `R.sc` carries the farthest lobe (divide by
  `R.lmax` for the oval's own); `rgAt`/`rgLoc` invert each other only through `rgLbFix`; a record's noise seed and rifts follow its id (v11.132),
  so a list change reseeds nothing; the composites (`K.comp`) make the member list — `K.comp:null` gives v11.133's 159 cones for a comparison.
- **Delivery:** one version per pull request, stacked on the open ones (the base main, the description says the stack); `npm run check` and
  `npm run build` before every push (the full suite runs inside check, ~8–12 min); the person merges.

**13 Nov 2026: the platform reviewed** (analysis_archipelago §8; nothing built). v11.122's platform is Saya de Malha's size (37,540 km² in
the model, 27,540 in the world) but a disc — the head plateau's flat top — with no channels or basins, one margin all round, alive everywhere,
and the world's box cutting its south and east. The person (13 Nov): a chain of banks; Earth's rims for the size; the box OK for now. On this
slow plate volcanism alone makes one ridge-bank along the track (§8.4); the person chose its saddles drowned (13 Nov, (a)) — built v11.126.

**12 Nov 2026, after v11.115 merged:** the constructors' place waits (DEEP §11: "later once we have the islands down a bit more"). Next, in
another chat: a believability pass over the archipelago as it now stands — size, scope, shape.
