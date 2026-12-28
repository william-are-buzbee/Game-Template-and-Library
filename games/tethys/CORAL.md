# CORAL — how the reef is made, and why it is shaped so

28 Dec 2026. The person: *"Lets do coral. How about we take pictures, then do a serious ecology pass and consider how this coral evolved on tethys using earth as a reference for how long forms of coral take to evolve, their utility in an
ecology, their shape due to physics, etc. then we will discuss the best implementations and then we will go for it."* Downstream of `TETHYS.md`, `PLANET.md`, `TAXA.md` (the polyp line's farmers, the reds' lime rind) and `ROCKS.md` (the ground
it grows on); beside `REEF.md` (the single giants) and `SEAFLOOR.md`. **Built as one test patch in v11.404, seen by the person on 28 Dec and cut to the game's style; in the whole world since v11.436.**

## The person's answers (28 Dec 2026)

1. **How it is built:** *"Yes go with the 'the reef is the ground' test patch."* One place first, its cost measured, then the rest.
2. **Colour:** *"Muted please."* Brown, olive, a dull pink; a brighter stand is rare.
3. **A deep farmer of a red alga, to about 100 m:** *"Yes please, makes the most sense."*
4. **The style, on seeing the first pass, which was smooth** ("I am super impressed at the wall"): *"The coral looks actually much better from afar, being a lower poly at that point, than it does up close … it has to really be more like Tethys style of art."* Then,
   shown a cut one beside it: *"yeah the low poly looks better"*; the crust of the wall, *"smooth"*; the heads, still *"a little odd"* at that point; the plates, *"the stalked caps looks great"*.
5. **On swimming through the cut one:** *"Wow, much better … Still needs work, especially on pop in and the fact that it vanishes within your view and has noticeable pop in when you get close. The microbial mats underneath the lower poly structures have a texture to them that is richer than the low poly above and ought to have
   the same art style. Otherwise they look much better. great work. go ahead and apply it to the whole world."* The mats are the pink crust. So answer 4's smooth crust is over, and the patch's bounds (`RF.at`) went in v11.436.

**So the line is: the ground is smooth, and what lives on it is cut.** All 110 of the plants' shapes are flat-faced, their faces 0.4 m wide in the middle; the coral was the only living thing that was not. The crust is a living skin on dead frame, so it is cut too, with no grain.

## What was wrong

The farmers stood apart on bare floor like ornaments, and covered 0.9% of it at the best spot in the world and 0.4% on the young volcano's surf side. On Earth living coral covers a quarter to a half of such a floor and crust and old reef
the rest. Nothing in the world ever touched anything else.

## Earth, by the cause

| what | the number | where |
|---|---|---|
| cover on a young volcano | 23% in the mean off Kona, under 3 to over 50 by the place | [USGS SIR 2006-5256](https://pubs.usgs.gov/sir/2006/5256/) |
| cover by the island's age | one group of islands: 5% on the high island, 56% on the atoll, pink crust 26 to 30% on both | [Pitcairn group](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0100142) |
| a reef nobody has touched | living coral and crust 71% together | [Kingman](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0001548) |
| far from everything | over half the floor living down to 30 m, from very few kinds | [Easter Island](https://muse.jhu.edu/article/207790) |
| big tides | corals stand in air for 3.5 hours under tides of 8 m | [the Kimberley](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0117791) |
| the last of the light | plates, 60 to 125 m | [the northern Great Barrier Reef and the Coral Sea](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0170336) |
| how fast it builds | in the calm about 2 mm a year, on an open coast next to nothing | [Grigg 1998](https://dx.doi.org/10.1007/s003380050127) |
| how long it takes to be coral | the partnership with an alga some 280 million years, and won 22 times over since; colonies 14 times | [Campoy 2020](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00461/full) |
| why branching thickets rule Earth now | they grow fast, and the sea has gone up and down for 1.8 million years | [Renema 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4846430) |

**So on Tethys.** The shape is the place's, not the kind's: the waves break what is thin, the light spreads what is deep, the sand buries what is low. Far islands have few kinds, so one kind takes many shapes and the reef changes by where
you are on it and not by who is there. The sea has stood where it is some 7,000 years, so a young volcano's reef is a skin a metre or a few thick, and an atoll's is the island.

## The bands

| depth | what | why |
|---|---|---|
| over 3.4 m | none | the lowest tides leave it dry over 3½ hours; they fall near sunrise and sunset, so it is the drying and not the sun |
| 3.4 to 8 | heads: tight tufts of short stout boughs on pink crust | the surf breaks anything longer; the crust cements what is left |
| 5 to 25 | lobed mounds, grown into each other | light to spare, waves too seldom to matter; slow and very old |
| 8 to 35 | thickets of long thin forked boughs | the calm: nothing breaks them, so they reach; a stand is one clone |
| 12 to 60, and every steep face | plates in tiers | the light is going, or comes from one side: what is widest wins |
| 34 to 108 | the red farmer's plates, flat to the slope, dark red | its alga is a red one and takes the blue and green light that gets there; nothing green can follow |
| between them all | the old frame under its pink crust | what dead colonies left; the crust is a third of any reef |

And there is none where the water is rich (weed wins: `nut` over 0.76), on sand, on lava younger than the first settlers, or on what stands on end.

## Built (v11.404, the whole world in v11.436)

The patch the person swam through was one bay on m168's south-east shore, 540 m across: **(−18700, 9470)**, `tp(-18720,9560)`. I had named the lee bench at (−31090, −38839) first. That is the richest water round the island, where by the world's own rule weed wins, so the patch
is on the clear side.

- **The rule** (world.js `RF`, `reefAt`): how much of a spot is living, in which form, and how much of the rest is old frame, from the depth, the waves, the clear water, the hard ground and the age of the lava. Everything else asks it.
- **The ground** (`reefLand`): what has been built since the sea stood here, about a metre over the rock, and knolls 1 to 3 m high where a fallen block gave it a start. Nothing over the lowest tide.
- **The skin** (src/coral.js): pieces 2 to 3 m across, each a handful of colonies, laid 1.9 m apart on the slope. Five living forms and the crusted frame, three makes of each.
- **Nothing pops** (the person's 5). A piece is built once, each corner with its place in all three copies (whole, to 27 m; plain, to 80; plainest). On the way to the next copy the corners slide to where it has them, the spare boughs into the ones that stay and the ones that stay thicker, so at the change the two are one shape. Before, 9.6% of
  the picture jumped at once; now 0.1% does, if every change in the view came in the same frame. Past 72 m the pieces thin out one by one, those that stay growing wider to cover for them, and they go on to 240 m, where the water has taken all but a tenth of the contrast (to 112 before, where it had taken under half). The crust sinks into the ground by 80 m, which is painted its colour.
- **What was missing at the edges of the view:** the pieces were chosen for the way the eye looked, and not chosen again when the view rolled or the lens changed. They are now, and with a margin as wide as the eye can turn before the next choice.
- **How each is cut** (`rcCut`: a face one normal, one colour, no grain). Mounds are three or four domes of six or seven sides; plates are slabs of six to eight sides with a pale rim, on a stalk; thickets are bushes of square boughs, most of them forked; heads are the same bough, short and stout, on one solid foot.
  The crust is a low lumpy pad of nine sides, its edge under its neighbours'. What did not work: the smooth shapes with their faces hardened (too many small faces: a disco ball); fingers of five sides with a point (quartz) or square and fat (cubes); heads of wide-ended stubs (cut gems, then a football). A bough has to be square, long for its width, and blunt.
- **The paint** (chunks.js `terrainColor`): the same rule in the ground's own colour, under the pieces and on past them.
- **What gives way:** nothing of the floor's old plants stands where living coral does, no forest over a good reef, and the loose blocks are under it (`reefOver`).
- **It is solid** (`reefPush`): a body slides over a mound and not through it. The thin red plates and the crust are not. To a body on legs it is the ground: it stands on it and climbs it (`reefOverAt`, `reefStep`, v11.436).
- **It moves nothing.** What is found once by the shape of the ground (the stage, a new game's start, the whirlpools) is found on the rock under it (world.js `rockH`).

The knobs: `RF.patch` (how patchy), `RF.nut`, `RF.surf`, `RF.kn` (the knolls), `RC.g` (how close the pieces), `RC.big` (how many are half as big again), `RC_TINT`, `RC_BRIGHT`, `RC_RARE` (the colours).

**What the bay cannot show:** the red farmer's lower half. Its rock ends in sand at about 56 m.

### The whole world (v11.436)

The rule had no island in it, so taking the bounds away was most of the work: domes on the atolls, tiers of plates down m171's steep young flank, thickets in the calm, heads in the surf. Three things it did not know:

- **An old reef is closed over.** An atoll had 1.5 times the young volcano's living cover, and Earth says well over that. The patchiness is the scars and the new lava, so a reef's own limestone (`FI.lime`) leaves 0.3 of it (`RF.close`). Living share of the rock at 8 to 17 m: the atolls 81%, the young volcano 50% (38 to 58 by the depth), the old
  high islands' rims 63 to 73.
- **Its open front is combed** (`reefSpur`, `RF.spur`). Spurs run down the slope into the swell with grooves between them, 16 m from one to the next and 3 to 5 m deep, the grooves floored with sand, from 4.4 to 24 m, on limestone, where the waves come and the ground is hard. How many is the island's (counted round its middle), so they go down and out. None on lava: nothing has had the time. They show from the air.
- **A wall is a reef too.** What stands steeper than two in one was left bare, and the old islands' outer walls are all that. Plates to a slope of six in one now, up to five more to a place (`RC.more`), standing out from the wall and not lying on it, and the rock behind them under the crust's paint (`ck` in `terrainColor`), not bare lime.

**Where there is none, on purpose:** the rich-water sides (weed), the lagoons' floors and the old high islands' wide shelves (sand: a seventh to a quarter of m109's shallows are rock).

**Less of it (the person, 28 Dec 2026).** Too busy, and the thickets and the heads read as whiffle balls; the shelves and what has a stalk read well. `RC.amt` is how much of each form there is (heads and thickets 0, the rest 0.6), taken out by whole patches (`rcKeep`); the effects list has a slider for each until it is settled, and then it goes into the forms' own shares and the sliders go.

**The mats are one skin (v11.437; the person, the same day).** The pink crust and the red ground of the deep were pads, with seams between them, and they came in at 80 m. Both are the ground's skin now (skin.js; DESIGN.md "The ground's skin"): one cut surface over all of the old frame (`reefAt`'s `old`), there as far as the ground is. The sixth form went with them. The red shelves still stand on it.

## Open

- **The person's:** muted enough, or too dull; the knolls, more or fewer; the spurs, deeper or shallower.
- **Pinnacles in the lagoons:** an atoll's lagoon has heads standing on its sand, and ours has none of this kind.
- **The old ornaments** (tables, horns, domes: `REEF.md`, reef.js): which are still wanted as the few giants on top.
- What lives in it. A reef this full has holes, and nothing uses them yet.
