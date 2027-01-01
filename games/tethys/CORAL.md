# CORAL — how the reef is made, and why it is shaped so

28 Dec 2026. The person: *"Lets do coral. How about we take pictures, then do a serious ecology pass and consider how this coral evolved on tethys using earth as a reference for how long forms of coral take to evolve, their utility in an
ecology, their shape due to physics, etc. then we will discuss the best implementations and then we will go for it."* Downstream of `TETHYS.md`, `PLANET.md`, `TAXA.md` (the polyp line's farmers, the reds' lime rind) and `ROCKS.md` (the ground
it grows on); beside `REEF.md` (the single giants) and `SEAFLOOR.md`. **Built as one test patch in v11.404; its first pass seen 28 Dec, and cut to the game's style in the same version, as were its crust and its changes of copy.**

## The person's answers (28 Dec 2026)

1. **How it is built:** *"Yes go with the 'the reef is the ground' test patch."* One place first, its cost measured, then the rest.
2. **Colour:** *"Muted please."* Brown, olive, a dull pink; a brighter stand is rare.
3. **A deep farmer of a red alga, to about 100 m:** *"Yes please, makes the most sense."*
4. **The style, on seeing the first pass, which was smooth** ("I am super impressed at the wall"): *"The coral looks actually much better from afar, being a lower poly at that point, than it does up close … it has to really be more like Tethys style of art."* Then,
   shown a cut one beside it: *"yeah the low poly looks better"*; the crust of the wall, *"smooth"*; the heads, still *"a little odd"* at that point; the plates, *"the stalked caps looks great"*.
5. **On swimming through the cut one:** *"Wow, much better … Still needs work, especially on pop in and the fact that it vanishes within your view and has noticeable pop in when you get close. The microbial mats underneath the lower poly structures have a texture to them that is richer than the low poly above and ought to have
   the same art style. Otherwise they look much better. great work. go ahead and apply it to the whole world."* The mats are the pink crust. So answer 4's smooth crust is over, and `RF.at` can go (it went in v11.447).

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

## Built: the test patch (v11.404)

One bay on m168's south-east shore, 540 m across: **(−18700, 9470)**, `tp(-18720,9560)`. I had named the lee bench at (−31090, −38839) first. That is the richest water round the island, where by the world's own rule weed wins, so the patch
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
- **It is solid** (`reefPush`): a body slides over a mound and not through it. The thin red plates and the crust are not.

The knobs: `RF.patch` (how patchy), `RF.nut`, `RF.surf`, `RF.kn` (the knolls), `RC.g` (how close the pieces), `RC.big` (how many are half as big again), `RC_TINT`, `RC_BRIGHT`, `RC_RARE` (the colours).

**What this patch cannot show:** the red farmer's lower half. The bay's rock ends in sand at about 56 m.

## The big shapes (v11.438)

The person, 28 and 29 Dec 2026, of the reef in the whole world and the ground cover on it (#436, merged by accident on 29 Dec and taken out again by #439; #437, held): *"I have jumped too far ahead too quickly … The coral looks strange because it doesn't read as the busy and complex coral that we see in real life. Yet, doing that typically tips the low poly aesthetic into
something higher res or too polygonal … we have to find that line first and walk it well."* And, on the tools laid out by size: *"we're landscaping, not populating. No flowers filling 50% of the backyard, we do big bushes first."*

**What was wrong.** Earth's share of a reef that is alive (up to 80%) was filled with pieces two and three metres wide. On a real reef most of that is a skin over far bigger masses, and there were none: nothing here stood between the 3 m of a piece and the 100 m of a bench, and the ground is one sheet, which cannot hang over itself. So there was no silhouette and no shade.

**The line.** A big thing has bigger faces, not more of them. What is busy is one shape behind another, not the work on any one. A block has about 400 faces.

**The order, agreed on 29 Dec, all of it in the one bay:** (1) one block, by its pictures; (2) a few, with sand and bare rock between; (3) colour, in broad patches; (4) the small things, few, and only near. v11.438 is the first two.

**The rule** (world.js `RB`, `rbMake`). One cause gives both shapes the person picked (*"the stacked shelves, and the flat topped mushroom"*): a colony grows up to the lowest tide, dies back there, and goes on outward. Where it gets there it is a **flat top** on a stalk, and every one in the bay is cut off at the same 4.75 m, as microatolls and patch
reefs are; two or three that met are one top on as many stalks, and there is an arch to swim under. Deeper it never gets there, and what it spreads for is light: **shelves**, each reaching out where the ones over it leave it some, so they go round the trunk. Both shapes to about 20 m of water, the shelves alone below.

**How they are set** (`rbBed`). A square of 56 m is a bed; about a fifth are left open. A bed has one old block, 11 to 20 m across, and one to four of its young, a third to six tenths its size, most of them down the current, where its broken pieces go and take.

**What they do to the ground** (`rbAt`). It rises to the foot, up to a metre, so a block comes out of the ground and is not put on it: the pinnacles of September read as *"a piece of art displayed deliberately"* (REEF.md). Round it is a ring of bare sand 3 to 7 m wide, which on Earth is what the fish and urchins that hide in a patch reef leave of everything within
reach by night. It is dark under the ledges: the world's own shadows are off by default, so the shade is painted, on the block's colours and on the ground (chunks.js). No loose rock, old giant or plant stands there.

**How they are built** (src/block.js). Each by its own seed, never one of a set of copies: the old domes were *"pasted everywhere"*. The faces are flat, one colour each: the top that has the light, the pale rim that is growing, the dark underside. A cell's blocks are one draw. A body stands on a ledge and swims under it.

**On the bench** (*"Benching is good"*): the heads, the thickets, and the pads of crust, whose seams showed. Of the shelves a fifth is left on open floor and most of it on the walls, of the domes less. Every one of them has its slider under "the reef" in the effects list (`e`).

**Held:** the reef past this bay (#436, whose branch is `claude/tethys-coral-world`; its spurs and its laying on steep walls are wanted from it) until this one is right, and the ground cover (#437; its finished fixes are on `claude/tethys-groundcover-parked`), which is a project of its own on land: softer edges, grass that sits on raised ground and holds the soil there against the rain, a plant of Tethys's own.

## Places to swim through (v11.440, v11.441)

The person, 29 Dec 2026, on the blocks: *"I am just, so unbelievably in love with these. these are SO fitting and transformative for the game"*, *"underwater feels so so different now"*. Then: *"the middle of the bay could use 1 more larger structure. but other than that I'd like to look into other ways to create overhangs, structures and anything swimmable we can go through."*
Four ways were laid out, each with the cause that would make it on Earth: (1) a rim that grows out over its drop; (2) the slabs that break off it; (3) spurs whose tops meet over the sand between them; (4) lava tubes. The answer: *"right ahead with the rim and slabs. we can always talk about trying to make caves or other such ideas later on."* The third is v11.441's canyon. The fourth needs real holes in the ground, which is one sheet, and is a project of its own.

**The old ring** (world.js `rbHall`, block.js `rbRingBuild`; *"love it"*). Heads that met long ago and closed over into one roof, 27 m across, on five legs that stood apart once. The oldest part, the middle, has fallen in, and light comes down there. At most one to a square of 224 m, where there is flat ground and room for it between the blocks.

**The rims** (src/rim.js `RL`, `rlFind`). Where flat ground breaks off, the reef on its edge has light over it and open water in front, so it grows out over the drop: a lip, 3 to 13 m, further the deeper the drop, with a dark place under it. Fourteen in the bay, along the outer rim (17 m down, with fifty more under it) and along the steps inside. None is higher than 5 m under the sea's mean, so no tide bares one.

**What fell** (`rlPile`). A lip carries its own weight until it does not. Two in three of the long ones have a piece out of them, and where there is a floor within 30 m the piece lies on it, straight under the gap. A great slab leans on the wall it came from, its top edge under the gap and its low edge out on the sand, and the way along the foot of the wall goes on behind it.
Under a wall too low for that, one half stands on its edge and the longer one leans over it. Under the outer rim there is no floor, and the pieces are gone. The first ones lay flat, with slots under them that a small body could just get into: a slab you can swim behind has to be as large as the wall is high. test/rim.js looks for a way through each for a body 1.6 m across, in at one end and out at the other with a roof over it.

**The canyon** (v11.441; world.js `RB.run`, `rbCanyon`; src/canyon.js). The bay's sand has to get out, and it goes over the outer rim in the same lanes for as long as the reef is old. Nothing grows where sand runs, so the reef on both sides of a lane only grows up, and then over the lane towards the light. Three ridges, two lanes, and in places the tops have met.
48 m long, from the bay's floor at 12 m out to a drop, 5 m wide on the sand, a third of it roofed. It is dark where the tops have met and light lies on the sand under the slits. The middle ridge is broken once, and one can cross there. This is what divers know from Grand Cayman and Jamaica as spur and groove, roofed over. test/canyon.js takes a body 2.4 m across through the whole of both lanes.
From outside it has to belong with the blocks: the ridges end at different places, no two side by side, and carry the same shelves on their outer sides and ends. The first had three square ends in a row, and the second three ramps like a paw.

**The sizes are right** (the person, 29 Dec 2026, on v11.440): the way behind a slab is wide enough; under the outer rim is dark enough; one large thing in the middle of the bay is enough for now. *"I just love the new environments like this. they are so so so great for the setting and just completely changes how you see the game."* So the canyon has the slabs' width and the rim's dark, and stays out of the middle.

**Few.** Six places in the bay to go through, besides the arches. One that is on every side is not a find.

## The sea cliff (v11.442)

The person, 29 Dec 2026, on v11.441's canyon, asked whether colour or more shapes came next: *"Please make some more shapes first, these are excellent."* The bay has six ways through and would only be crowded by more. What it had none of was anything tall, and the canyon opened on fifty metres of bare slope.

**The cause.** The reef's outer wall was a sea cliff. In each ice age our sea has stood 120 to 150 m lower (TETHYS.md, the ice ages), and going down it had its waves at the foot of this drop. Waves do one thing to a headland, in three steps: they cut it through (an arch), the roof falls (a stack), and the stack falls (a stump). Then the sea came back over all three. In the seven thousand years since, the reef has grown on whatever reaches the light.
On Earth: the Azure Window on Gozo, which fell in 2017, for the arch; the Old Man of Hoy, still standing off Orkney in its beds, for the stack.

**The three** (src/stack.js `SK`; one set to a canyon, where the drop is deep enough). **The arch** comes out of the reef's edge 9 m down, goes 35 m out over the water and down into its leg, 54 m deep: a hole 24 to 30 m wide between the leg and the cliff. **The stack** stands free of the wall in 63 m, its table 6 m under the surface, with ten metres of open water behind it. **The stump** is broken off at 45 m, and its head lies against it in one piece, its beds on end, with a way through underneath.

**A core is lava, and lava comes in beds.** The first ones were smooth posts. Each flow is hard above and rotten at its foot, so the waves left it standing out over the one below, and a shelf starts on each ledge: two to a ledge near the top, one lower, none under 46 m, where the light gives out. Over the foot is the waist the waves cut. The rock is bare and dark in the deep.

## The colours (v11.443)

Step three of the order: colour, in broad patches. The person, 29 Dec 2026: *"finish color and then spread it all at once"*, and earlier *"Muted please"*.

**What was wrong.** Every block drew its own colour from a list, so a cluster was five browns, the ground under it a sixth, and none of it said where one stand ended. Far off it was all the water's green.

**The rule** (world.js `RH`, `reefHue`). A stand is a few clones that won a piece of ground, so a cluster, the small things round it and the ground between are one colour, and the next stand may be another. The patches are made of the blocks' own beds: ground takes the colour of the bed whose old block is nearest, so an edge runs between two clusters and never through one.
Beds that lie together mostly share a colour (about three pairs in four), so a patch is 60 to 200 m across. On the ground two stands run into each other over 7 m, and the edge wanders.

**What picks a colour is the light.** A colony's farmers are brown. In strong light it lays a sunscreen over them, and those are the violets and roses of Earth's reef flats. Deeper it needs none and shows its farmers: amber, and past 25 m a dark rust, which is all there is below 48 m.

| colour | from | to |
|---|---|---|
| amber | the shallows | about 40 m |
| rose | the shallows | about 28 m |
| violet | the shallows | about 24 m |
| rust | about 20 m | the end of the reef |

**Mixed stronger than they are meant to look.** The water mutes everything between it and the eye. On a card held 4 m away every colour came out soft by itself; at 30 m the same rose was grey. Straw was tried and dropped: through this water it is the sand's own green. Amber turns lemon in the shallows if it has much yellow in it.

**The blocks carry it, the ground whispers it.** At full strength the ground was a violet carpet and the blocks sank into it. It has now two thirds to four fifths of the stand's colour, darkened, and the sand round the blocks stays sand. A shape has one colour: a pale rim, a little sand on a dead flat top, a dark trunk of its own hue. The cliff's bare rock has none.

**How the bay's draw was picked** (`RH.key`). The rule deals the colours. Which of its deals the world has is one number, and it was picked for this bay: a rose canyon in front of the rust cliff, a violet ring in the middle.

The person, 29 Dec 2026, on all of it: *"Colors look great for now, I feel no urge to change them."*

**The weed (v11.444).** With the stands muted, the weed was the loudest thing in the bay: a bright sunscreen green, and the paint of its meadows with it. Asked whether it should be toned down and take something of the patch it grows in, the person, 29 Dec 2026: *"Yes go ahead and change the weed. I agree."*
A reef does well where the water is poor, and a weed there is short of nitrogen: pale and olive. So on the reef the greens (turf, paddle, strap, chain, grape) lose 42% of their colour, take a third of their stand's hue at their own lightness and are a little darker; the brown floaters (stipe, wisp, ribbon, ladder) seven tenths as much (grow.js `RW`, `reefWeed`). It stays greener than its stand everywhere, so it reads as a plant. The meadow's paint on the ground changes with the plants, and the far copies with the near ones.
The reds are as they were, being the reef's own colours already, and so is the tidewood, which stands in air. It fades out over the reef's edge, and past it nothing changed.

## The second bay, and three more forms (v11.445)

The person, 29 Dec 2026, before the spread: *"can we find another bay to create another set of variants so we have a good amount of variety?"* and *"Are there any other forms of coral? That have a totally different structure but are a large size?"* Shown one bay and three forms: *"Yes, perfect"* and *"I want all three."* On it built: *"I absolutely love 445. The second bay is distinct and beautiful, I just adore it."*

**Variety comes from a cause.** The same rules in a like bay make the same bay. So the second is a different place on the same island: **(-26170, -2200)**, 660 m across, 14 km up the coast. The first is struck by the swell (0.77 of the most) in water rich enough to be green (`nut` 0.30 to 0.59). The second is half in the lee (0.63) and clear (0.24), and more of its floor lies between 14 and 60 m.

**Pillars** (kind 7; world.js `RB.pil`, `rbPillars`). Columns that stand close only stay standing in calm water, which is where Earth's pillar coral has its fields. On a sheltered coast they take whole beds of the flats, 8 to 20 m down, and no shelf stands among them. Four to seven clumps to a bed, each grown on from another, to 8 m tall; a few towers in each, the rest its broken walls, and one that fell beside it.
The first had round heads and were fingers. Cut aslant, wide at the foot and grown into one another, they are a ruin.

**Roses** (kind 8; `RB.rose`, `rbRoses`). Under the depth the shelves stop at, a colony has all the light there is by curling its plates round one another: the reef off Tahiti found in 2021, 3 km of it, 30 to 65 m down. Here from 27 m to the rock's end, only where the water is clear, in stands 60 to 100 m across with bare slope between. Each is five to seven plates, 4 to 8 m across (Earth's are 2). The edge is what grows and is pale, and at 40 m the pale edge is what is seen.

**Cups** (kind 6; `RB.cup`, `rbCups`). Bermuda's boilers: where the swell first breaks, what builds is a crust of red alga and worm shells, fastest where the most water goes by it, which is its edge. So the edge comes up to the lowest tide and leans out over both sides, and the middle stays down. At most one group of two or three to a square of 224 m, at the reef's own edge, on ground nothing else holds. One swims in over the sill of its gate or under its wall, and up out of the middle.
At 12 m tall and 22 across they were mugs, and from the side bunkers. A boiler is three times as wide as it is tall, so they stand in 9 to 14 m only.

**What the rules did by themselves.** The two cups came out side by side on the bay's outer ridge, as boilers stand on Earth. The first bay has none of the three: too rough for pillars, too green for roses, and no room at its edge for a cup. So it is as the person left it, to the bit.

**The rings are rare now** (`rbHall`): one stands only where no better place lies within two squares, so one to a bay (the spread, below). The second bay had five before.

## The old shore (v11.446)

The person, 29 Dec 2026, asked what stands deeper than the reef: *"What goes there now? From a believability perspective?"* Offered the shore of the last ice age: *"A dead drowned reef is fantastic, that provides such a unique reason to go deeper. I love it. It's believable, and from what I know, no plant life can really grow down there beyond red light absorbers right?"* And: *"the old shoreline which will be so cool to see."* On it built: *"I love the drowned reef so much."* So the spread (v11.447, below) took it to every coast steep enough to have been cut.

**The cause is the world's own.** Its history of the sea (region.js `rgSea`) has it at -128 m 32 thousand years ago, within 35 m of that for some twenty thousand years, and 84 m higher six thousand years after. That is fourteen metres in a thousand years, and few reefs have ever kept up with ten, so what had been built at that shore was left in the dark as it stood. Earth's old shore of the same age lies at about the same depth, 120 to 135 m.

**Where.** To v11.446 one place, `OS.home`: 720 m across, seaward of the first bay, from about 105 to 165 m down. The slope between, 70 to 105 m, is nearly bare sand and stays so: the emptiness makes the shelf a find.

**The ground** (`osLand`). The bare slope had no cliff in it, only a bench. Where its height crosses a line that wanders six metres either way, it is folded into a cliff of 9 to 19 m, with its foot at -131, three metres under that sea; then the platform the waves planed, running out to meet the old bench at -153. A line that wanders in height wanders far on a slope, so the cliff goes in and out in coves.

**The notch** (kind 9; `osNotch`, `osUnder`; oldshore.js `osNotchBuild`). The ground is one sheet and cannot hang over itself, so the cliff's face is a thing of its own, standing 5 to 8 m out over the platform and 3 to 4 m above it: 460 m of dark passage with the pale floor beside it. Stations go along the line a square at a time, and how far it stands out and how high are the place's numbers and not the square's, so one stretch goes on where the last ended. A fifth of it has come down and lies at its foot.

It is rock, and the rock is old reef. Its hard top standing proud of the face is the person's choice (29 Dec 2026): a second cliff, one skin with no cap and with broken rock where this one has gaps (commit 0be0fbf), was built and taken back. *"I actually like the older looking cliff more."*

**The reef** (`osBed`). Block.js's own shelves and mushrooms, by the same rules with the sea at its old level, so the highest top is at -132.3, about that sea's lowest tide. They are lime, pale, under a grey film. Six in ten of the ledges have lost a piece, broken off along a line (`osBreak`), and the piece lies below or stands on its edge against the foot. Close together near the cliff and thin on the deep side.

**What lives there** (kind 10; `osFans`). Twelve stands of fans, each one clone, all turned across the current, to nearly 4 m tall, on the edges: red, wine, rose, bone. The first were amber as well, but through this much water amber comes out olive and was taken for a plant. The rest of the scatter is gone (`OS.quiet`): 3,229 small things on the shelf are 131.

**Plants.** The person is nearly right. The deepest known is a crust of red alga at 268 m off the Bahamas (Littler and others, 1985), and the deepest are always such crusts: red because they take up the blue-green light that is left. So what faces up wears a thin dark red crust, and nothing has a leaf.

**The light.** There is about a hundredth of the day at 130 m, so patches of colour do nothing. What reads is a pale edge with the dark under it, and shapes against the water.

## The spread (agreed 29 Dec 2026, built in v11.447)

The person asked whether all this goes into the world generation or is placed by hand. It is all generation. To v11.446 two circles kept the reef to its bays (and one the old shore); they are gone, and the rules stand wherever their causes do. *"Yes finish color and then spread it all at once. One full set sounds cool."*

Let loose as they were, the rules would have spoiled what is good in them: within 2.5 km of the first bay stood 13 rings and 16 canyons, nine with all three of the sea cliff's shapes, and the second one found makes the first ordinary. So each is rare, for a reason:

- **Blocks and rims:** wherever the reef does well. They are the landscape.
- **Rings and canyons:** one only where no better place for one lies within two squares (some 200 m each way), so about one to a good bay. A canyon wants a bay with enough sand in it to need a way out.
- **An arch, a stack or a stump:** off four canyons' mouths in five that have the room, one alone, and which is the waves' doing: an arch where the coast is calm (`SWELL` under 0.42), a stump where it is open (over 0.6), a stack between.
- **All three together:** once to an island, a landmark (`SK.mark`), at the canyon with the longest drop of those with room for all three. Eleven of them, and the two bays. Two islands have none, m165 and m117: nowhere on them is there the room. These are the one list in it; the world made the places and the list only says which one keeps its set.

**Clear water only** (`RF.rich`). With the circles gone the reef came up on green, rich coasts too (m122's north), where by the world's own rule weed wins, and it looked wrong there. It now ends where the water is rich, and the weed there keeps its green (`reefRound`). Both bays are well inside the clear side and are unchanged.

**The old shore, wherever the sea cut one** (`osPlace`). A cliff wants a slope to be cut in, so its cause is how steep the bare ground is at that depth: whole at one in eight and none under one in seventeen, where the sea had a beach. Young lava has buried it. So the volcanoes' flanks have it and the old islands' flat drowned banks do not.

**No forest over a good reef** (`reefWood`; a rule since v11.404, that only counted in the bays till now). Kelp's water and coral's overlap, and where they do coral wins: the world's kelp goes from 569 km² to 306, m168's from 6.7 to 5.9. The forests that are left are the rich coasts'. Since v11.449 they share the deeper half of it ("Kelp and coral share", below).

### Kelp and coral share (agreed 29 Dec 2026, built in v11.449)

With the spread (v11.447) coral took every place in clear water the two could both live in, and half the world's kelp went. Asked whether they should share it, stand by stand: *"I agree with 3 on the clear water as well. Anything believable and physical like that, yes."*

**The cause.** A weed eats what the water brings it, and clear water brings little. So in clear water it can live only where the current runs and where water comes up the slope from the rich deep: under the reef's best depth, not over it. Earth's clear tropical seas have their kelps there too, in forests under the reefs that were not found until people looked for them (Graham and others, 2007). Down there the two do about equally well, and whoever has a stand keeps it: a forest shades the coral out, a reef leaves a stalk no hold.

**The rule** (world.js `weedHold`, `KW`). Down to 19 m the clear water is the coral's, everywhere. From there to 29 m the weed comes in, and it is out of light by 62. A stand is some hundreds of metres across, its edge a few tens; where the current is stronger or the water a little richer, more of them are the weed's (`flow`, `nut`). It has none in the two bays: what stands there stays. A third of the hard ground in clear water under 29 m is the weed's by it, and the world's kelp, 569 km² before the spread and 306 after, is 394; m168's 6.7, 5.9 and 6.1.

**What changes with a stand, and what does not.** The coral's skin goes and the stalks come (`reefAt` c, `reefWood`), and with them the animals that live among stalks (`stationW`). The ground stays as the reef built it, and so do the big shapes, for they took centuries and a stand changes hands in decades: every ring, canyon, rim and cliff is where it was. Only the deep shelves and the roses are not in a weed's stand (`rbWeed`), and that is asked last of all, after every shape has its place, so nothing moves up into the room. (The first way took the reef's own number down, and the rarity rule then gave each lost ring to the next best place: one stood beside the title's stage.)

### And the rest

**The two bays are the same**, shape for shape (502 of them), but no longer end at a circle.

**What it cost to find.** A block's feet are worked out from its neighbours', some hundred times the price of bare ground, so the ground now answers bare to everyone but a cell being built (`RB_OFF`; world.js), and a cell finds its shapes a little at a time before it is built (`reefWarm`).

## The flowers (agreed 29 Dec 2026, tried in v11.448, parked in v11.450)

**Parked** (`FL.on`), until the smaller coral stands and the person asks for them: *"Leave the fans and flowers out until we decide to bring back."* What they said of the trial, 29 December 2026: *"I actually really enjoy them. They are too bright and should be more muted … are essentially tiny stickers attached to otherwise clean, smooth structures. The fans read more natural than the literal flowers but I'm not opposed to flower like things in structure."* So when they return: the fans first; then flowers in muted colours that grow out of something, a knobbly base of short tubes each ending in a bloom, and not set on a bare face.

A mockup: the first bay only (flowers.js `FL.at`), for the person to judge before they go over the world.

**The person's answers, 29 December 2026.** Asked whether they may be bright in a muted reef, whether the crowns should shut when one comes close, and whether kelp and coral should share the clear water stand by stand: *"Yes to all. Go right ahead with the flowers. I agree with 3 on the clear water as well. Anything believable and physical like that, yes."* (The third is a change of its own, after this one.)

**The cause.** The brown farmers on top live by the light. Under a ledge there is none, and nothing that needs it grows there; what does is small animals that take their food out of the moving water. So a flower here is an animal, and it is where a plant cannot be: under the ledges and in the ways through. The tops stay calm, no floor has any, and the colour comes when one swims in under something. Earth's do the same (cup corals and sea fans under overhangs, in caves and along walls).

| | what | where | how many |
|---|---|---|---|
| cups | a short tube and two rounds of petals, 0.2 to 0.4 m | hanging under a ledge | 8 to 16 to a cluster |
| fans | blades with slits of water between, 0.6 to 1.25 m, all of them across the current (`CUR_A`), as the old shore's | hanging under a ledge, or on a wall the current runs along | 3 to 6 |
| crowns | a tube with eyes and two rounds of arms, 0.55 to 0.9 m | on a wall with a roof over it | 4 to 8 |

**The crowns are ringmouths** that sat down and kept their ring of eyes (`FLORA.md`, "Eye-ringed crowns that fold"), so they shut because they see a body: each at its own distance, 4 to 5.8 m, in 0.14 s, and they open again some four to seven seconds after it has gone. They mind the player only, for now.

**A cluster is one clone**: one kind and one colour, a block's clusters of a kind all the same colour. By the block's kind (`FL.per`, `FL.most`): the ring up to 8 and the canyon up to 14, looking first for the faces with a wall across from them; a shelf or a mushroom at most two, and most have none.

**Why they are bright.** Deep water leaves only blue-green light, and amber in it goes olive. These take that light in and give it back as their own colour, as the pigments of Earth's corals do (`FL.glow`). It is no light of their own: they begin at a certain light and come up with it, so by night one across the ring falls to a third of its day (the floor to two fifths), and one close by comes up in the swimmer's own light, as Earth's do in a diver's. (The first way, straight by the light, left them shining at midnight: the game's night is lifted so that one can see, and they had the lift in full.)

**Nothing pops in.** The rock under a cluster has a tint of its colour at any distance (`FL.patch`), and the animals grow out of it between 52 and 30 m, opening on the way (`FL.cut`).

**Built** as one pooled mesh to a kind, chosen afresh when the eye has gone 4 m. Each has two places for every corner, open and shut (`aFold`), and the shader goes between by the crown's own clock (`aShy`), so a crown that shuts sends a few numbers and no shape. test/flowers.js.

## The middle sizes (agreed 29 Dec 2026, tried in v11.450, over the world since v11.455)

They were tried in the first bay (v11.450 to v11.454). The person, 30 December 2026: *"Spread it to the world! Looks fantastic"*. What the rest of the world asked of them that the bay had not is under "Over the world" below.

**The person, 29 December 2026:** *"The improvement from baren to large structures was enormous, and now we need to go down a size … it would behoove us to add the biggest -> smallest coral in that order, not jump from big to flowers."* And of the pieces that were there before the reef was: *"some are just out of place now … like a small piece of coral that isn't a part of something. that's more generation than it is the object."* To the proposal below: *"I completely agree with your thoughts, go right ahead and clear the old pieces, add the larger then smaller coral."*

**What was there.** Counted on 42 hectares of good reef: 32 old kinds, 97 pieces to a hectare, two in three of them green weed, each put down by its own throw of the dice. Among the big shapes nothing stood upright under four metres but a few mushrooms. So between a shelf ten metres wide and a tuft of turf there was nothing, and the tuft was beside nothing.

**What stands there now.** Five forms, each two to four metres and again at half a metre to one and a half:

| | who holds a group | made of |
|---|---|---|
| young shelf | everywhere, most where the light is getting low | one slab on a thick stalk |
| thicket | calm water | square boughs forking from one foot, their growing ends pale |
| dome | where the waves come | two to four low domes grown into one another |
| tubes | where the current runs | a few standing tubes, open and dark within |
| vase | where the current runs, below the brightest water | one flaring cup |

**A young one is no copy of an old one.** An old shelf at a tenth of its size would make the big one look like a toy. A young one is simpler: one slab for the old one's five, a thicker stalk for its size, and the smaller the fewer faces (55 to 330 a large one, 30 to 135 a small).

**They come in groups, for one cause:** bits break off a big shape, roll to its foot and take there. So most groups are at a foot and few are out on the open floor (`YG.near`), a group is mostly one form (`YG.like`), its small ones stand round its large ones and thin outward, and between the groups the floor is open. Nothing stands under a roof or in a way through, so the lanes stay clear. A large one is solid.

**The half-grown, four and a half to eight metres** (v11.451, `YG.half`). The person, 30 December 2026, having swum the trial: *"they are perfect, we just have a 100-70 (being our larger structures) and now you added a 40-10 range. It's perfect. We just need some 30-70 range sized items, or maybe a larger proportion of them."* The count says the same: of the bay's 42 big shapes 7 were between four metres across and ten. Now there are 63 more:

- **The same five forms**, with a slab or two more than the young have, and larger faces and not more of them (126 to 378). A dome of that size stands on a narrower foot, scoured by the sand, so its edge hangs. A vase is ribbed, and open: a swimmer fits into it, about a metre and a half down.
- **Where:** near the big ones and a little further out than the young (`half.at`, `half.near`), at most one to a square of twelve metres, and never two in one another. Clear of the ring all round and of the canyon and both its mouths by three metres and more, so no way through is shut (`ygWay`).
- **In the shallows they are low.** Coral that has come up to the lowest tide grows out and not up, so there the forms that can be squat are, and the tall ones are not there (`half.low`).
- **The young stand at their feet too**, though not so often as at an old one's (`half.skirt`), and take after them. So it goes down in steps: a big one, a half-grown one, young ones, small ones, and more of each the smaller it is.
- **Set down by the foot.** Each piece, of any size, is let into the ground until the whole of its foot is in it.

**The bald spots** (v11.453). The person, 30 December 2026, from the foot of a step in the lava: *"can we do a pass over these reefs where we look for any bald spots on the reef?"* and *"Any ideas for the bald spots? Open to your thoughts"*. The whole bay was gone over, a place every three metres, for ground with nothing standing within eight. It is bald for five causes, and two of them are right: sand, and what dries out at low tide or lies too deep. The other three, and the person's answer (*"Start on the open floor and the walls and then the microatoll, that sounds fascinating"*):

- **The open floor.** Hard, bright, clear ground that was painted as living coral and had none on it, since nearly everything stood near a big shape. A larva is carried by the water and takes wherever the ground is good, so now a half-grown one stands out there too, as likely as the ground is good for it, and the young round it (`half.near`, `near`, their last numbers). Of the good floor under 6.6 m, 11% had nothing within 8 m, and now 4%.
- **The walls.** Nothing that stands can stand on ground so steep; but what spreads for the light can grow out of it. So there is a sixth form, for the walls alone (`ygBracket`): a shelf with its back in the rock and its front hanging over the drop, tipped a little to the light. They stand in groups (`YG.wall`, `ygWalls`), a half-grown one high up and the rest along the wall and down it, no two so near that nothing passes between, and one metre at least under the front of a wide one, mostly three. In bright water most of a wall has them; the deeper, the more bare rock between.
- **The shallow flat** (v11.454). Too shallow for any of the five to stand up, so two thirds of it had nothing within five metres. What grows there on Earth is the microatoll: a round colony that reaches the lowest tide, dies on top, where the air gets at it, and goes on outward, so it ends as a low wide disc with a living rim and a dead middle a little sunken. That is the block's own rule (`RB`) with no room for a stalk. So a seventh form (`ygAtoll`), by three makes: a round one; two that have grown together; and one just come up, most of its top alive yet (of the wide ones, a lobed one). **Every one's top is at the same lowest tide** (`RB.top`), so the deeper the floor the taller it stands, and where the floor comes up to the tide there are none: that ground dries. A narrow colony on a deep floor has not come up yet, so it is still a plain round head (`ygBud`), and so are the small ones round a wide one. They stand in groups (`YG.flat`, `ygFlats`), in stands with bare ground between. Of the flat a reef could hold, 65% had nothing within five metres, now 18%.
  **The dead middle is a part of its own** (`YG_DM`), for a species' faces all take its stand's colour and the dead have none: old rock, the same in a yellow stand and a pink one.
  Three makes went wrong first. With tall sides, a thin rim and a deep hole it was a flowerpot. Low, but with the middle in the rim's colour and every one the same ring, a field of them was tubs. And a plain grey middle takes the water's green, so each held a pool of mint; the ground's warm brown reads as rock.

**What stays bare:** the sand, the rings of it round the big shapes, and the ways through. The full places are seen by the empty ones beside them.

**The colour is its stand's, a shade off** (`YG.tone`; the half-grown less so than the young; the person: *"Sure, shade off"*): young shelves and domes a little darker, thickets, tubes and vases lighter.

**The old pieces**, in the split the person agreed to (*"No, this is fine"*):

- **Grown into the middle sizes:** table, horn, rusthorn, tube, cup, dome, rustdome.
- **To come back small, and attached to something:** cone, burr, star, wormshell, gaper, tulip, stilt; under ledges and at the feet of shapes, with the small things. Until then they are gone from the reefs.
- **Off the reef:** the weeds, and the rest.

**Weed is one rule for the whole world, growth against grazing** (`ygLeft`). Asked whether the weeds go everywhere or only from reefs: *"Whatever is most physically believable."* What eats weed hides in a reef by day and feeds round it, so near a reef the floor is cropped to a film, the green on the ground. On a rich coast weed outgrows what eats it, and there is no reef there to hide in: both come from the one number that says how rich the water is (`reefRound`), so kelp coasts keep all of theirs. The tall stipes go by their own rule (`reefWood`), which says the same.

**Over the world** (v11.455). The rules needed no place of their own: they ask how well a reef does here, which is asked everywhere. Taking the circle off was a line. The first bay is the same to the piece. What it has none of had to be settled:

- **Forests that share a reef** (`weedHold`, "Kelp and coral share"). Where the weed has the place no coral stands, of any size: every form asks how much of the place is the coral's (`RF_O.hold`). And what grows among the stalks stays (`ygLeft`): it is there because it outgrows what eats it. The stage by the title has such a wood beside it.
- **Cups.** Nothing stands inside one or in its gate: it is open sand to swim down to (`rbAt` `cup`, `ygIn`, `ygWay`).
- **Sand banks.** The side of an old lagoon's bank can be as steep as a wall, and the first try had shelves growing out of dunes, hundreds of them. A cell calls all that is steep rock, for its colour, so the shelves now ask the ground itself for rock within a dozen metres (`ygRock`).
- **Uneven flats.** Let into a rough floor by its foot, a microatoll could end well under its neighbours, and their one level is the point of them. Such a one is not there.
- **Rich coasts** keep every weed, and have none of these: no reef does well in that water.

Nothing was needed for the rest. At nine landmarks none stood on the feet of an arch, a stack or a stump. In three pillar beds they take a fifth of the open water, and 98% of what is left still joins up in stretches one can swim. The drowned shore lies far under the depth they stop at.

**Next**: the small life (below); then the fans; then flowers, when the person says so.

## The small life (agreed 30 Dec 2026, tried in v11.460 in the first bay, over the world since v11.489)

src/small.js; test/small.js. The first bay came first, and what was learned there is told first; what the rest of the world asked is under "The small life over the world". The person: *"go ahead and start on the small animals in the first bay. That sounds like a good place to go, but I will say that we might want to consider adding more ground objects/cover (like those small stalked circles that come in patches) to areas that are small bald spots. This is mostly in reference to bald spots on flat ground, not on the sides of cliffs or walls, but I suppose that as well. Mostly its when you're deep in a reef and you can see significant patches of dry spot beneath you. More structures wouldn't be a great answer, but more groundcover I think could work"*.

**The ground cover** (`CV`, `cvPatch`). What buds goes on budding until it meets something it cannot grow under. So a patch stands in a gap, is as wide as the gap, and stops at its neighbours' feet. It is one clone: one colour, one form.

- **Two forms** (coral.js `rcForm` 6 and 7), drawn as pieces of the reef's skin, whose distances and copies they share: **caps** on stalks in the light, and **cabbage roses** where it is going (13 to 24 m).
- **A rose is a mass, and the leaves are cut into it** (v11.473; `rcRose`, `rcCollar`, `rcCup`). It was two open rings of thin leaves, and the person, 31 Dec 2026, liked all of the bay "with the exception of the flowery looking cabbage item, it just reads poorly compared to the others which have more of a shadow or presence"; "it reads different where the other's feel like 3d it feels like 2d petals". A leaf was a sheet 2 cm thick with no edge to see, all of them faced up at much one angle and so were of much one brightness, the ground showed through the middle, and it had no shade. Now: a collar of five thick leaves run together, whose edge slopes out so that its thickness shows from above, dark beneath; in it a stout cup; the young a cup alone. One in four, the oldest, has opened on a dark heart: with all of them open a field of them was a field of holes.
- **Its shade is a stand-in's** (`RC_SH`, `rcCast`). None of the skin is in the world's shadow map, and the map leaves out whatever is nearer than 0.3 m along the light (`SHM_BIAS`), which is most of the shade of a thing half a metre high. So each old rose has a disc that only the map sees, facing down and hung 0.3 m over its collar, six triangles.
- **Wide gaps always, narrow ones seldom** (`CV.p`). At first every gap had the same chance, and one spot in ten on the reef's ground was still 2 m and more from anything.
- **Six muted colours**, and seldom the colour of what stands round it, or it would not be seen (`CV.col`).
- **On steep faces** less than half as much (`CV.wall`): the ask was the floor.
- **What stays bare, and is meant to:** the sand round the big shapes, which what feeds there keeps scoured; the ways through; cups; and the microatolls' fields (`cvTide`). With caps to the horizon the microatolls were lost, and some grew up through their rims.

**The small animals** (`SM`, `smCell`). The seven old kinds that were to come back small: cones, a wormshell, tulips, a gaper, a burr, a star, a stilt. Each is drawn again as the big shapes are, in 30 to 150 cut faces and muted colours, and put where such a thing lives.

- **Where:** stuck down under a cap or at a foot, out of what grazes the open floor; some at the feet of the half-grown, few by a large young one. Cones and wormshells where the water moves, on rock; tulips deeper; gapers, burrs and stars mostly in the shade; the stilt out on the sand.
- **Few:** some 240 in the bay. One finds them near, and from afar there is nothing of them to see.
- **One cannot swim through** a gaper or a burr. The rest are soft or small.

**The ringed one** (v11.463, `smRinged`). What stood here first was a star: an Earth starfish of six arms. The person, 30 Dec 2026: *"I'd like to make sure these are tethyfied animals and not earth clones exactly. Would the star always have 6 limbs, it evolves from the same ancestor as the other animals … 6 limbs? Or like 12? or 4? or 3? or a mix?"* So it is what CLADES.md says all three clades came from, living yet; of that: *"I really enjoy the living-fossil idea, let's try that"*.

- **Its mouth looks up,** a dark well that plates shut over, and an eye sits in every gap between two arms. It has no front.
- **Its arms are of two kinds, turn about:** long ones held up that feel for food, one of them bringing it in, and short ones bent like a stool's legs that it stands and creeps on.
- **How many is no fixed number.** A body that goes one way needs so many limbs and no more; one with no front has nothing to ask for a number. Six when young, and a new pair comes in as it grows, side by side and short yet: ten, then fourteen.
- **The others mind their descent too:** the wormshell has its eight arms out and eyes between them, the oldest tulip a ring of eyes where the arms leave the cup, the gaper a row of combs in the gape and eyes along its lips.

**Grown large** (v11.463, src/great.js `GT`; test/great.js). *"I would enjoy if some of these had larger variants, as large as would be believable."* How large goes by how it feeds:

| | how large | why no larger |
|---|---|---|
| burr | 3 to 4 m | it pumps its own water, so only its age stops it; the one to swim into (FLORA.md, "the cistern") is another |
| tulip | 3 to 5 m high | a stalk in moving water |
| heap of cones | 2 to 3 m, each cone under a metre | a larger net only drags, so the heap grows and not the cone |
| gaper | 2 to 3 m along the lip | light and drift for one body |
| ringed one | 1.4 to 3 m | what it can carry |

Few, some 50 in the bay, each in a gap that has the room, by what it needs, with its own young at its foot; the ground cover gives them room. Larger faces, not more of them.

**On rock and wall** (v11.463, `OW`). *"The burrs also look fantastic as barnacles, and I think those belong on rocks as well. Cones are in the same category as burrs … and would really make walls look much better."* A cone combs what the water brings, so cones are thick on the surf's boulders as far up as the tide wets, and on trunks and walls in the light. A burr pumps its own and cannot stand being grazed or silted, so burrs are on undersides and in the shade, and deeper. They sit in patches, each next one up against one that is there, on bare rock between the reef's skin, square to the face they are on; never on a big shape's top, which is the reef's.

**The budding tulip** (v11.463). *"Fractals are more common right? Due to how easy that mutation is to make. So we would see plants that have their own copies on themselves sometimes right?"* It buds from its own stalk, and each bud from its own again: one rule at half the size, three times over. It stops there, for the next would be too small to feed; and it stands in calm water, for surf would have the lot off.

**The old roses** (v11.485, src/cabbage.js `CAB`; test/cabbage.js). The person, 31 Dec 2026, of the small ones once they were a mass: *"WOW i love the look of those … maybe we should even make some that are larger than that. It's such a cool shape, I really enjoy it. Was not expecting it to look so good"*.

- **The same animal with years behind it.** A collar of thick leaves run together, dark beneath, a stout cup, a dark heart: that is a **grown** one, 1.6 to 3 m across. An **old** one, 5 to 8 m, has put a second collar over the first and stands on a stout foot, with a hollow under its leaves that a diver's head goes into all the way round. A leaf is a few flat faces at any age, so the faces grow with the animal and there are never more of them.
- **Where** (`cbSpots`, `cbOld`, `cbFind`). Where the light is going (from 10 m, all of it by 17, gone by 47), where a reef does well and has stood long. An old one wants a gap as wide as itself, and stands in the widest of those round about, never two close together: it is rare because it is old. Its own young stand round it, grown, and its buds at its feet, all one clone and so one colour. In the first bay there are 9 old and 29 grown.
- **It is asked last.** It fits itself to the big shapes, the lips, the half-grown and the large animals, and none of those has moved. A grown one stands where it would shade out no large young thing, an old one where it shades out fewest. What gives way is what lives under it: no skin, no cover, no plant and none of the small young grow under one, so the small roses stop in a ring round it.
- **On every reef, by the same causes,** with nothing about the first bay in the rule: 24 old and 140 grown to a km² in the west, 32 and 201 in the east, 38 and 274 in the south. The small ones are in the first bay alone as yet, so out there an old one stands with its own young and buds and no field of small roses round it. With the small ones let out over the world the two fit (tried once, with `CV.at` null: of 52 roses one grazes a young shelf).
- **It has the green water, and the thin-leaved rose** (kind 8, "Three more forms") **has the clear** (`CAB.green`). Two ways of taking the last of the light: a heavy one that also feeds on what the green water carries, and thin plates that live by light alone. So the second bay has none of these, the first none of those, and they are never seen together.

**Not yet:** they do nothing. A gaper that shuts when something large comes over, and tulips that open at night, are ideas and no more.

### The small life over the world (v11.489, 31 Dec 2026)

src/small.js `smWater`; test/small.js section 4, test/great.js section 4, test/clip.js. The person: *"Can we make those updated reef plants and animals a part of the world everywhere? I love how that area turned out"*.

The four rules (the ground cover, the small animals, the large ones, the cones and burrs on rock) ask how well a reef does at a spot, so they work anywhere. Three things had to be settled.

**The bay they love stays as it is.** Inside its 250 m (`SM_BAY`) the rules are the ones it was made by, to the piece. All that follows is for the rest of the world.

**One mix everywhere would have made every reef that bay again.** With the circle only taken off, burrs and tulips were half of what stood on every reef there is. So the place has more of a say, by five numbers the world already has (`smWater`):

| what the place has | who comes |
|---|---|
| **what goes by to be eaten** (the current times what is in it) | cones and heaps of cones where there is much, as on a bank the tide runs over; burrs, which pump their own, where there is little, as in a clear bay |
| **calm** | tulips, the budding tulip, the great burr; in the surf a wormshell |
| **clear or green water** | gapers in the green |
| **how long the ground has lain** | the ringed one, the oldest of them, on old calm ground |
| **how deep it is by its light** (clear water lets it further down) | caps in the light and roses below it: in clear water caps go down to 25 m, in green water roses begin at 12 |

The cover's colour goes by water and light as well (`CV.by`): pink and violet, a screen against the sun, where it is clear and bright; ochre and brown, more farmers, in green water; rust where the light is going, and slate where that is clear. It still keeps off the colour of what stands round it, so half the cover is violet in the second bay, half ochre and brown on the banks, and two thirds rust and slate on the great platform's flat.

**A wide flat reef was one carpet.** In the bay the great shapes and the middle sizes break the floor up, and the cover fills what is left. A reef that is flat for a kilometre has gaps from end to end, and with every one full there was nothing else to see, and it cost half as much again as the bay. So past the bay the cover lies in stands with fewer patches between (`CV.lie`), and where the light is going there are only the stands. What is bare between them is sand and old rock, as it is round the shapes.

**The large ones** went the same way: the bay's surf had kept most of their gaps empty, and in calm water every gap had its giant. Under half are taken (`GT.many`).

**On rock, reef or none** (`owLay`). Cones and burrs ask for rock, water that moves and some light, and no reef. So they are on the surf's boulders and the steep rock of every coast, and on the boulders of the sand banks. A coast that is nothing but cliff has them thinner (`OW.most`), or it alone would have had twice the bay's. They keep off sand however steep it is (`ygRock`), off the great roses, which are living leaf all over, and off the cover beside them: the rule asked what stops a body, and a cap or a cabbage rose stops none. On the first bay's own walls some 300 of 4,300 still touch a rose, since that bay is to stay as it is.

**The old kinds** that these replace were still wherever no reef is: on sand, on the rich coasts and down past the light. They stay there by their own rules, as thin as they were, for a burr or a gaper is no reef animal only. But one animal should not be two things on either side of a reef's edge, so they have the new bodies; and the Earth starfish that lay on the sands is gone, a ringed one in its place.

## Room for each (v11.466, 30 Dec 2026)

coral.js `rcFit`, `rcClash`, `rcLay`; young.js `apart`; test/clip.js. The person, with five pictures: *"found a few clipping incidents. It's mostly from this cabbage rose looking one, which is not bad necessarily, but it clips a lot. Would be interesting to see if the base of those structures is not properly seated, as they appear to be clipping through the ground a bit … these look great otherwise"*; and with two more, of small roses well apart that run on beneath a wall's shelves: *"These are examples of how it can look really good."*

Every drawn thing in the bay was held against every other, face by face. Two causes, and the person had named both.

**What was laid did not know what stood.** The skin and the ground cover were laid before the young, the walls' shelves and the animals, and knew only the big shapes. So they are laid after all of those, and each piece is made to fit: another make of it, another turn, a step aside, then a smaller one, and only if nothing does is there none.

- **The rule is "under what is above you", not "away from it".** A piece asks for each of its heads by itself, at the height that head is held, so a low one passes under a shelf. That is what an animal does that must have light and will take what is left; and it is the person's good example.
- **The caps of a piece keep clear of one another** too: side by side, or one held well over the next. The roses' leaves still touched; since v11.473 they are one mass each, and the roses of a piece stand side by side.
- **The young keep clear of other groups',** which they never asked about: one that would stand in another is moved off it, by no more than its own half width, before it is left out. Domes grow into one another, as they do.

**A foot was only as deep as its plant was flat.** On a slope a plant was sunk until the last corner of its foot was in the ground, which took a thicket down to its forks, and its boughs came out one by one. A thicket now has one foot, a knob, and that and the slabs' go on down into the slope; the plant stays where it grew.

## The patch reefs (v11.484, 31 Dec 2026)

world.js `PR`, `reefUp`, the bare ring `GZ`; young.js `ygStill`; test/patch.js. A survey of the map found that the great banks of the east, the atolls and the green islands' lagoons have a rise every half kilometre or so, a hundred metres to half a kilometre across, built as the patch reefs of a lagoon, and all of them sand. The person: *"yes please start on the step 1 fixes you mentioned … Good finds."*

**Two faults, not one.** A lagoon's floor is sand, by one line of the ground's rule, and that line took in whatever stood up out of the floor. And most of the banks' rises ended in a flat 2 m under the mean sea, which every low tide lays dry (the lowest is at −4.75 m): half their ground was bare for that reason alone, and would have been as rock. The water was never the trouble: it is still in there but clear, and clear is what coral asks.

**The rule** (`reefUp`). A reef grows from the floor to the low water and no further.

- **What stands up out of the floor is rock:** by its height over the floor and by how much of that height it has where it is asked. Rubble round its foot, then rock.
- **Its top is the low water's,** less the metre the living reef adds (`reefLand`). Where it is lowest, shelves and domes; where it has come all the way up, the microatolls' flat.
- **It is many reefs run together.** A noise of about a hundred metres parts it: where it is high the reef has come up, where it is middling it is behind by a few metres, and where it is low none grew and there is sand, some two metres under the rock round it. So a rise is a chain or a horseshoe of reefs round a court of sand, and no two are alike. As one solid lump it was a loaf.
- **Behind a rim's crest** the waves come over and bring food, and there are heads on the sand there, thick behind the crest and none at the sand's far edge (`PR.back`). They are for the wide sand of the windward sides; the rises and ridges behind the green islands' rings follow the rule above.
- **Still water brings little,** so the half-grown and the young come up in stands with open ground between (`ygStill`). Without it the slopes were studded with slabs from foot to top.

**The new reef came by itself.** It has stood wherever the ground is hard and the water clear since the spread (v11.447, v11.455), and the only thing these places lacked was hard ground. The big shapes, the half-grown, the young, the walls' shelves and the microatolls are all there. Not there: the ground cover and the small animals, which stand in the first bay alone until the person says otherwise.

**The rings and canyons** (`rbLag`, `rbOver`; "one only where no better place lies within two squares", above) came too, and too many of them: there are so many reefs in a lagoon that most would have one. One in four is kept there, and where two are too close together the one on the coast outside stands, never the lagoon's. Three of the islands' landmarks (stack.js `SK.mark`) had been set on the sides of these rises while they were sand, and have moved to the best canyon there is on the same islands now.

**The bare ring** (`gzCrop`). What eats weed hides in the reef by day and feeds near it by night, so round each reef in a lagoon the grass is cropped to the sand and then begins: 5 m out from a small head, 20 from a large reef, by how much of the ground within 45 m is reef that does well. Grass and weeds only, the plants and the paint of the beds alike; the animals of the sand go by the old rule. Outside a lagoon nothing changes: there weeds go from round a reef by whole squares of a hundred metres (`ygLeft`), which would have cut square holes in a meadow.

**How much of it there is.** On a bank two thirds of a rise is rock, on an atoll half, behind a green island's ring a quarter to a third, and on a bank's rises coral stands on four fifths of what lies over 12 m and on less than a third of what lies deeper. A rise of 10 to 15 ha carries a hundred big shapes or more, half as many again of the half-grown and three to four hundred young. A hectare of good reef has more big shapes than the first bay's (8 or 9 against 5 or 6), as many half-grown and half as many young and small ones. From anywhere on the sand the next reef is some 250 to 400 m off, twice as far as one sees. A rise costs a frame less than the first bay does.

**What does not move.** Outside every rim the ground is the same to the bit. The shore of the last ice age is worked out from slopes that reach inside the rims, so it is asked of the ground as it was before (`PR_OLD`), which is also the order it happened in.

## Open

- **The small life:** on every reef since v11.489 (the person, 31 Dec 2026: *"I love how that area turned out"*). The ground cover "looks right" and the sand round the big shapes stays bare for now (30 Dec 2026). Whether the other reefs have too much of it or too little, and whether they differ enough, is theirs to say once they have swum there. Of v11.463's: whether there are too many or too few on the walls, and whether the large ones are large enough. After it: a true fractal plant for the calm, and caves with burrs in them.
- **The middle sizes:** the person likes them (30 Dec 2026); and the half-grown (*"It looks SO much better … Much busier in a really great way"*); and the walls, the open floor and the microatolls (*"Spread it to the world! Looks fantastic"*). Whether there is too much of it on the other islands is theirs to say once they have swum there.
- **The flowers:** parked (above); when they return, whether the crowns should mind the larger animals as well.
- **The blocks:** how many to a bay, how tall, whether the flat tops want something on them.
- **The colours:** settled for now.
- **The sea cliff:** how much life the bare rock under 46 m should have; the person has not seen it by night.
- **The rims and the canyon:** what lives there. On Earth the underside of a ledge is where the fish are by day.

- **The old shore:** how dark it is on the person's own screen; how much of the cliff should have fallen; whether the bare slope over it wants anything; and under it, from 166 m, the black lava (the person, 27 Dec 2026, of NOAA's Samoa pictures: *"use that 100% for when we start going into the depths"*).
- **The person's:** the knolls, more or fewer.
- **After the spread:** the atolls should have about twice the volcano's cover, and the old islands' shallows are a fifth as uneven as m168's and want their spurs and grooves; neither is done. Whether there is too much of it, or too little, is the person's to say once they have swum other coasts.
- **The patch reefs** (v11.484): whether there are too many or too few, whether their tops should come nearer to the surface, and how wide the bare ring should be.
- What lives in it. A reef this full has holes, and nothing uses them yet.
