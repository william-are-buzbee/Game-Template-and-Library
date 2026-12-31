## v11.NNN — The eastern shallows lose their walls (31 December 2026)

**Now:** the shallow sea 150 to 350 km east has no straight walls along the lines of the game's own grid, and no kerb round its banks. Where one piece of a reef stands higher than the next a slope of coral rubble joins them, 80 m from brink to foot. Food and current change gradually there, so forests and coral no longer stop dead on a line. The west is as it was to the last bit, but for a strip round one bank, m91, 114 km east. region.js `rgPlat`, `rgRubble`, `rgRubProf`, `RG_RUB`; DESIGN.md "No wall of the grid's".

**Why.** The person, 31 Dec 2026, of the finds of two surveys, one for odd shapes and one of the map: *"yes please start on the step 1 fixes you mentioned, keep going on that list until you encounter a question. anything you feel you are unsure about, let me know. Good finds."* These were the first three.

**What was wrong**

- **Walls ruled every 3 km.** The great platform is kept on a grid of 3 km squares, and which way its shore faces was worked out once in each. Hung on that are the breadth of the crest, the place of the wall outside, the lagoon's depth near it, the food and the current, so all of them jumped at each line. On the 12,200 km of those lines in water under 400 m deep the ground stepped by over 0.8 m along 243 km, 135 of them in the top 60 m; the highest stood 71 m. Food jumped along 821 km, the current along 283, and forests, deep kelp, table coral and pasture stopped dead along 67 km between them.
- **A kerb round the banks.** The first fall outside a reef's rim runs from the edge of the reef flat to 90 m out from the ring. On a ring of over 5 km the flat is itself 90 m wide, so that fall had no width at all: 6 m, straight down, along 113 km of open rim round seven banks (m31, m54, m60, m91 and the drowned m4, m8, m24).
- **A kerb along the platform's sheltered side.** The sand outside a sheltered crest stands 6 m over the floor inside it, and the two met at a line: a step along 444 km of 1,017, 4 m on average and 7.5 at the most.
- **Squares in the lagoons**, 3 km apart, of richer and poorer water: the first fault again, seen from above.

**What is there now**

- **The way out from the shore** is kept at the grid's corners and blended between the four, as the distance to the shore is. In the middle of a bank or a narrow channel, where the corners point against each other, the blend is short and is left short: that ground is neither windward nor sheltered (`RG_PL_K.nMin`).
- **A bank of rubble** (`RG_RUB`): seven tenths of the fall within 14 m of the brink, at 24 to 30 degrees, and the rest running out flat by 80 m. It leans on the inside of the platform's sheltered crest, whose brink wanders 12 m so that it is no ruled line, and lies outside the rims of those seven banks from the same brink as before. The smaller atolls' first fall had 26 to 53 m to lie in and is untouched; so are m88 and m117. Measured on the ground, where a rim stands clear of other land, the steepest two metres of that fall are 25 to 32 degrees at the middle bearing of each bank (they were 70 to 72; m24, half under its own sand, 11); at one bearing in ten they are over 36 to 55, where the reef's outline is itself pinched.
- **Where a drowned flat meets a living bank** its roll, its way out and its cover came in all at once at the edge. They come in over a distance now.

**Before and after**, one script on both:

| | before | after |
|---|---|---|
| the grid's lines, ground stepping over 0.8 m, water under 400 m | 243 km | 0.08 km, a cliff of the old shore's |
| of them in the top 60 m | 135 km | 0 |
| the same lines, food / current / sand jumping | 821 / 283 / 218 km | 0 / 0 / 0.05 km |
| the same lines, something that grows stopping dead | 67 km | 0 |
| the seven banks' kerb, over 0.6 m | 113 km | 0.2 km (m31 0.1 at 1.9 m, m24 0.1 at 0.6) |
| the platform's edge | 444 km, to 7.5 m | 0, the most 3 cm |

**What moved**

- **West of 120 km:** of 701,204 points 696,603 are the same to the bit in the ground and all fourteen of its fields. The other 4,601 are all on m91's own strip, by up to 5.9 m.
- **The ground in the east** within a kilometre either side of the platform's edge: a quarter to a half of it by over 0.1 m, and by tens of metres where a wall outside stood on the wrong side of a line (48 m at the most down, 53 up). Past that little: on the slopes down to 16 km out one part in twenty or so by over 0.1 m, never over 5 m past 2 km. The shallows inside, by up to 9 m on their way to the lagoon's floor within 4 km. Banks' rims, passes and blue holes are where they were.
- **What grows:** as much of it, in other outlines: forest 335 to 331 km², table coral 183 to 187, deep kelp and pasture the same to a km².
- **Blocks,** which are strewn by the ground they stand on: in 24 windows on the platform's edge 4,626 of 13,343 went and 4,921 came, nearly all of them within a kilometre; in 21 round the banks 648 of 7,405 went and 709 came, all within 500 m and most within 60.
- **Whirlpools:** of the east's 5,913 places 5,705 are the same, 111 moved (by some 200 m), 97 went and 113 came.
- **A landmark** (an arch, a stack and a stump together, stack.js `SK.mark`): m8's canyon moved 270 m and had no more room for the three. The one with the most room on that bank has them now, at (251508, 131997), 43 km from the old. The other ten stand where they stood.
- None of the places the tests stand at (test/places.js).

**What it cost.** Nothing that could be told from the noise of a busy machine. A sample of the world, both versions in one process turn and turn about, twice: 1.6 to 2.4 µs in the east before, 1.6 to 2.1 after (the platform's margins ×0.84 and ×0.97, one slope less to work out); in the west, where the code run is the same, ×1.02 and ×1.11, which is the size of the noise. A cell's load in processor time, nine cells at each of twelve places by turns: 105.9 ms a cell before and 107.6 after in the east, 94.6 and 95.9 in the west, where they load the very same things. Where more grows now a cell takes as much longer: 6,012 things to 7,471 and 51 ms to 63 at (217278, 103437).

**Checked:** `region`, with three new lines that v11.476's ground fails: the ground, the way out, the food and the current the same on both sides of the grid's lines at 70,000 places on them; no step at the platform's edge nor in 300 walks of a kilometre about the margins; no rim's first fall steeper than rubble lies, and its foot at least 60 m out. On both tiers `region`, `spread`, `coral`, `clip`, `small`, `young`, `cells`, `steer`; and `stack`, `block`, `rim`, `canyon`, `whirl`, `sea`, `census` (40 days), `ledger`, `ground`, `rock`, `shelf`, `strata`, `oldshore`, `ringmouths`, `wcache`, `maps`, `horizon`, `great`, `flowers`, `forms`, `grove`, `variety`, `hue`, `lint`, `types`. The map and the far water read the same ground (`maps`, `horizon`). In four places of the west the nine cells round each hold the same plants and small animals to the bit. No test's number was changed; one entry of `SK.mark` was, above. Looked at before and after: twenty views, on the grid's lines, at the platform's edge, round m31, m54, m60 and m91, and the two blue holes. The rest is the pull request's to list.

**Left as it was,** seen on the way and not the grid's: where the platform and a drowned bank of its own cross and one takes over from the other as the ground, the food, the current and the sand still change at once, about once in 9 km of any line across the eastern shallows, for example at (218136, 43387); a knoll beside a blue hole is cut off sheer by the hole's circle, 16 m at (218162, 43499).

**Unseen, ask in this order:** whether the rubble reads as a slope of rubble or only as a smooth swell of sand (it has rubble's shape, and no stones or ground of its own): outside m31's rim, `at(226380,-17,1110,-1.95,-0.05,34)`, and m91's, `at(120279,-18.8,-56939,1.18,-0.06,34)`; the coral and the forest that met on a ruled line, `at(288000,57.9,110519,-1.57,-0.5,34)`; where a wall of 16 m stood on such a line, `at(217278,-39.2,103437,-1.91,0.01,34)`; the platform's own edge, `at(245395,-24.6,120144,2.53,-0.16,34)`.
