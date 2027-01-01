# ROCKS.md — what the ground is made of (26 December 2026)

Status: **step 1 of 4 built (v11.396).** Step 2, the pillars, was built three times and none of it was merged (below, "Tried"); the coasts under the sea came first (v11.398, below). The vision and the order are agreed with the person; steps 3 and 4 are not built. Above LAND.md, SEAFLOOR.md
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
| basalt columns | lava that pooled thick and cooled slowly | six-sided columns, the other cliffs' dark grey (v11.501) | one place, the column coast, not a band in a hillside ("Tried") | v11.501 |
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

## Tried: step 2, the pillars (26 and 27 December 2026; pull requests #422, #423 and #424, closed unmerged)

A flow that pools thick cools slowly and cracks into six-sided columns. Built on branches `claude/tethys-pillars`, `-columns-foot` and `-columns-cliff`: a fifth of the flows in every steep wall pooled, painted by the wall's shader at every distance and solid within 405 m; then a
jumbled cap over them and heaps under them; then the columns as the hill's own edge, with soil on a ledge above. Each was physically right and none looked right.

- The person, 27 Dec 2026: *"the basalt looks correct physically, its more so that it doesn't read well at all against the mountain and trying to blend the ground into it doesn't work"*; *"I think we have to do a much larger project to make it work. we might need to look at morrowind or other games
  that use that basalt style and take a while making it right. may be many passes."*
- **Why it did not read** (Claude's view, not yet tested): a band 30 m high of fine, busy detail across a big plain mountain has no outline, so from any distance it is a stripe. Making the columns truer (2.6 m across, then 1.5) made it worse. And basalt looks its best where it stops dead against
  something else, the sky, the sea or grass, so blending the ground into it was the wrong aim.
- **What to try:** columns as a *place* with an outline, each with a cause of its own: a volcano's neck left standing, a sea stack or a headland the waves cut, a causeway stepping down into the water, the wall a collapse opened. One formation built alone, in a few styles side by side; nothing goes on a mountain
  until the person has picked one. Pictures of Morrowind's and other games' first.
- **Worth keeping from it:** a real column is a few tenths of a metre to about 2.5 m across, set by how fast the lava cooled and not by the size of the hill (the Devils Postpile's about 1, the Devils Tower's about 2): a mountain has more flows, not bigger columns. The rule written twice, once for the shader and once for the
  solid ones, with a test that they agree (`src/pillars.js`, `test/pillars.js`, `test/pillars_page.js` on `claude/tethys-columns-cliff`). Drawing the front row first halved what they cost.

## Built: a growing volcano's coast under the sea (v11.398)

The person, 27 Dec 2026, of five places in the shallows off m168: the best was *"kind of a cradle or cul de sac of rock"* and *"all these big rocky pieces neatly containing sand. it isn't very believable though, and I wonder if we are keeping them for my taste over the believability of the game"*;
the worst *"a bundle of stones surrounding a pocket of elevation … it looks more like a world generation quirk"*. They were right: the ground there was the outline's noise folded over itself, and the rocks lay on it. Shown it: *"it's perfectly fine to change the generation because I see now that we are using
noise in such a way that looks good genuinely but is not believable. I would prefer the way you are suggesting we do it."*

What makes such a cradle in the world is a **slump**: a piece of a young volcano's edge lets go along a curved break and tilts back as it slides. It leaves an arc of cliff, a hollow, and a raised lip, and sand fills the hollow to a level. Kīlauea's flank has one of about 2,100 km²
(the Hilina slump; J. Volcanol. Geotherm. Res. 94, 1999). So the coast is written as its causes (world.js `slumpAt`, region.js `rgSlumps`):

- **flows** down the slope, a low ridge each, sand in the chutes between;
- **lava deltas**, where flows reached the sea and built the shore out: a bench near the surface with a steep front, coves between them, a few stacks off them;
- **slides** of three sizes (150 m to 2.6 km long), one to four blocks each, with sand behind every lip; they come in stretches, with quiet coast between;
- **their rubble**, loose blocks of 13 to 40 m thinning down the slope;
- **ages**: one slide in five is fresh and bare, the rest have grown over.

Only on a volcano that is still building and is big enough (`rgSlumpy`: m168 alone today). The old islands' shores are reef, and are as they were.

## Built: new lava in the sea (v11.492)

The person, 31 Dec 2026: *"I also think basalt underwater (especially to make the area where the lava flowed down more interesting, assuming that's where the basalt would be) is a great idea too."* It is where it would be: the big island's south arm (m168's), 17 km of shore whose lava is some 16 years old. Before, it was a low red shore with
a smooth slope under it.

**Four things, in the order lava does them** (region.js `NL`, the ground; lava.js `NLR`, what lies on it):

1. **It builds the shore out.** Each mouth of a tube makes a fan, a **delta** is three to five of them: a bench 5 to 9 m over the sea (a spring tide here is 4.5), black, its edge broken straight. Pieces of the edge have fallen in (Kīlauea's bench at East Laeʻapuki: 26 ha, of which 18 fell in one day in November 2005), or have sunk a step and stopped.
2. **What shatters lies in front**, as steep as loose rock can: the **front**, 35 to 40° (Moore and others 1973; ours 37). A fan stands no nearer a drop than its front needs to lie on.
3. **What comes out under the water runs on**, a **tongue**: 25 to 52 m wide, 5 to 8 thick, 117 to 342 long, round on the back and 70° at the nose. The ground itself leads it (`nlWalk`: the way down, a stride at a time), so it goes round a rise and into a hollow. More than half of a flow in 2018 ended under the water; so does ours.
4. **Between two, the old floor is left**, a trough, and the sand gathers there. That pale line is what gives a tongue its outline.

**What lies on them, cut, and large:** slabs of the top flows hanging out over the surf; blocks at the front's foot, up to 9 m; stacks and arches (9 to 25 m off Kona); and a **tube** in a few of the tongues, a trough in the ground with the crust put back over it in lengths, one of them fallen in, sand on the floor and dark
inside. A body 2.4 m across swims every one from end to end (`test/basalt.js`).

**Pillows are what says "lava stopped here".** The ground has no cut faces, so a tongue's front with nothing on it was a dark slope, from 25 m off no different from black sand. Pillows 2.4 to 5 m through are heaped at each nose (`nlPile`) and lie along both sides (`nlSide`): two to five together at the foot, two in five of them hung over the brink, then 9 to 40 m with none, or it is a hem. More and larger toward the nose: it is the last to stop. A little pale dust lies on a level back and not on the faces (`NL.dust`; it is in the ground's own paint, and costs nothing).

**It goes where a reef does not do well.** The first run along the arm laid 14 deltas and took 271 of the 667 big reef shapes there, 41%. Lava does bury reefs, but these are the best thing on that shore. So a place is asked, as it was before the lava, how well a reef does over the ground the delta would cover (`reefAt`'s own answer, where the reef's blocks would stand: `NL.reef.pot`). Over more than 30% of it, the lava came down somewhere else (`nlChoose`), and a tongue stops 6 m short of such ground (`nlMake`). **One place in eight is let be** (`reef.meet`): its tongues run on up to 110 m in among the reef and stop there. That leaves 8 deltas and 34 tongues, none of them west of x −14,200, where the reef is best. It took 54 of the 667 shapes, 8.1%: 22 at the place that is meant to (3.3%), 32 everywhere else (4.8%). 174 others stand where none did, on the older tongues' backs and on slopes the lava left gentler: the arm has 786 now.

**Why it is bare, and where it is not.** Coral takes new lava within decades. So the front is bare because it still moves, the tongue's side because it is steep, the bench because the surf scours it. About half the tongues were laid down some centuries before the rest (`tongue.old`), and coral stands on *their* backs, 44% of them covered between 8 and 22 m, with the raw black beside it.

**Why it reads where the pillars did not.** Each piece ends against something else: the bench against the sea, the tongue against sand, the stack against the sky. Nothing is a band across a hill, and there are few pieces, each big. The black is `ROCK.lava`, a blue-grey at 0.14: under that the faces stop showing.

**A delta is made from ground that knows nothing of it** (`NL_OFF`): what keeps its answers, the old shore's grid and the reef's, is left out while one is being made, or it would hold the shore with the lava in one player's world and without it in another's, by which of the two swam there first. The far land showed it, by one triangle.

**To give another young coast the same,** add it to `NL.coasts`: the island, and from which angle of its record to which. The north arm (angle 3.5 to 4.0) is the next one; the person's word first. `NL.on=false` is the ground without any.

**Tried and dropped.** Pillows in a row round a nose: a necklace. A bench 2 to 8 m high: drowned at a spring tide. Blocks all of one size at the foot: gravel.

**Not done.** The arm's crest is still drawn as mud from about 250 m down, 16 years old or not: that is the rule for how deep mud lies, asked everywhere, and not part of this. Fields of flat rope lava on the bench, ledges inside a tube, and steam: none tried.

## Built: the lava falls (v11.492)

The person, 31 Dec 2026, on being offered the great cliff with black lava down it as a landmark: *"And I like your idea about the mountain with black lava, and I look forward to it."* The cliff is the big island's west wall (m168's), 490 m high where the great fall comes over it and 650 at the far one.

**Where it is from.** Kīlauea's scarps, Pūlama Pali and Hōlei Pali, from four of the USGS's pictures (public domain):

| picture | what it gave |
|---|---|
| Pūlama Pali, 4 October 2012, from the air | the outline: narrow at the lip, islands of green with a point at the top, the strands one again at the foot |
| the same, 6 March 2012 | a strand's sides stand higher than its middle; it opens into a fan |
| the same, 4 November 2016 | a few long lobes over the sheet, each stopped at another height, and the hard edge of black on green |
| the same, 5 April 2012 | a row of islands (kīpuka) in one flow, no two alike |

**It is one black shape from the crater to the sea.** That is what makes it known from 4 km. Four things carry it:

1. **Width, not number.** The great fall is a skirt: 230 m to a side at the lip, 540 at the foot. The islands are cut out of it. (The first build was a few strands of 30 m each laid on the wall: from 3 km, hairs.)
2. **The same lava goes on.** From the foot it crosses the plain, 1.7 km, over the older red-brown flow, and builds a delta where it meets the sea: one large hand, a smaller one grown together with it for part of its way, and a stub, the coves between of different depths, and tongues below. It is `NL`'s delta, given its own fingers (`LF.delta`, `hands`). Three of one length at even angles were a bird's foot.
3. **The wall behind it is lighter.** Black on a dark grey cliff has no edge at 4 km: the haze gives the two the same grey (measured: 87 against 91 of 255). So the old wall about each fall is rust where it is dry and moss down its seeps (`LF.old`), and less of it the farther from the fall. The wall is old flows, one on another, and water comes out along the top of one and stains it on its way down: so each ledge has streaks of its own, broad under its brow and thinning. Streaks that ran from the rim to the foot were stripes of paint. The ground's lava is a fifth as light as the darkest of them. From 3 km out the haze sets how dark the lava looks, and its own tone hardly counts; what counts is how light the wall is.
4. **The cone it came out of stands black against the sky** (`cone`, `lfCone`). At 4.6 km at noon the lava measured 93, 101, 110 and the bare cliff 91, 100, 112; a perfect black would be 85. So neither blacker lava nor more width can part them there, and the only thing truly lighter is the sky.

**The cone** is after Puʻu ʻŌʻō on Kīlauea: cinders as steep as they lie (32 degrees), higher on the side the wind laid them (194 m over its crater, 98 on the other), broken open where the lava ran out, the rim ragged there. It stands 640 m behind the lip. It is cut into fifteen sides, and its ground is flat between the same points its crust is drawn on, two and a half metres under, so the two never cross. The lava starts in its crater; before it had a cone it came from nowhere. `cone:null` takes it away, and the flow then comes from 1.5 km inland.

**By hand, and by rule.** The three places are chosen (`LF.falls`). The rest follows from the ground: the line is walked up from the lip and down from the foot by the fall of the land (`lfLine`), and all else is told along that line, in metres run and metres to the side. A fourth fall is one line of the table.

**Two parts, as with all rock here.** The ground is raised and black (region.js `LF`, `lfAt`), so plants, bodies, the map and the far land have it. Where the line bends, a place on the inner side is near more than one length of it, and the lava there is the highest of theirs (`lfOn`, `LF_N`); by the nearest alone the flow tore along the middle of the bend, by up to 14 m. On the face lies the crust, cut (lavafalls.js):

- **Long faces.** A ring of points every 50 to 86 m down the face, seven across. Every face is one colour, lighter the more it leans back, for a glassy skin takes the sky; on the level, in the full light, it is as dark as the flow it lies on. Its black is the arm's: at half of that a wall in shade was a hole.
- **Sides raised, where they are free.** Where two strands lap there is no lip, or the seam is a spike.
- **Tongues,** four on the great fall, which stopped at different heights, round at the end and dark under it. They come out of the skin over 150 m: sooner, and each begins with a bright bar across the strand.
- **Fingers that never got down,** thinning to a point on the bare wall.
- **Feet that end round,** each strand's where it stopped, 70 to 165 m out on the plain, over the flow that went on. All ending on one line, they were the hem of a cloth.
- **The flow's edge on the plain** is a low wall of its own crust, 36 m of it, laid over where the black ground ends (`lfEdge`). Colour is told at the ground's points, 18 m apart in the far regions, so an edge that is only colour is a staircase there; this one runs clean at every distance. Nothing grows on the strip it covers.
- **The crust begins where the wall is steep.** A cliff's edge may step down first; over the step there is only the flow.

**The hollow.** The head of the great fall is a crust whose core ran out from under it: 170 m long, some 120 wide, 30 to 45 m from the wall to the roof. In at the arch, out at the hole where its roof fell in. Red-brown inside, as such tubes are: the gas that ran through burnt the iron. A body 8 m across goes in and out with three metres to spare (`test/lavafalls.js`).

**One crust for every distance.** The horizon draws the near crust's own triangles (`lfHz`), so nothing changes shape as it comes near. It is made in slices, as the horizon's land is: whole, it was a stall of a fifth of a second the first time the island came in range.

**Tried and dropped.** Strands built of short lengths with a lip under each: a caterpillar. Strands that stop on the wall with a square foot: they look cut. Hulls whose planes were taken from three corners of a long twisted face (`nlBox`): wedges with no end, up to 10 km of rock nobody saw; `lfBox` goes by the face's own plane. A delta of seven fingers side by side: a lid on the sea. A cone with a small crater: a tent. A thread of glowing lava and steam: not built, it is cold.

**Not done.** Columns; the headlands; rope lava and small forms on the crust. At 10 m it is large plain faces and an edge.

## Built: the column coast (v11.501)

The person, 31 Dec 2026, with eight photographs (Staffa and its cave, the Carsaig Arches, Los Órganos, Stuðlagil and others): *"Can we discuss making basalt on land and also underwater? These images are a good showcase. I would also look into other games that use basalt pillars like this"*, and named Skywind. Asked whether it should be one place from grass to seabed, and whether columns 3 to 4 m thick would do: *"As a response to the basalt questions, its whatever makes the most sense plausibly and believably. After that, we would do something that visually reads well and that grass to seabed sounds cool. Thicker columns work just fine."* So: a cause first, then a shape that reads. One place, and only one: it is rare or it is wallpaper.

**Where.** (1820, 1530), the big island's south-east coast (m168's), where a valley comes down to a sea that is 1, 10, 30 and 48 m deep at 120, 240, 400 and 600 m out. No good reef stood there: nine big reef shapes within 500 m before, nine after.

**Why there is a wall of columns there.** A river cut the valley, and cut it on down while the sea stood 120 m lower. A late, thick flow came down it, ponded between its walls and filled the drowned gully off its mouth. So much lava takes decades to cool. It shrinks, and cracks run in from its cold sides, square to them: columns. Then the sea rose. The old rock on both sides had been rotting far longer and wore back faster than the hard fill, so the filling of the valley now stands out as a headland: a ridge where the valley was. The surf undercuts it, and it falls along its own cracks. That is why it breaks in groups and steps, and not one column at a time. What is under water now was made in the air, so the columns go on down to the sand at 27 m, and nothing there is a pillow.

**Thicker than Earth's, on purpose.** Real columns are 0.3 to 2.5 m across. These are 3.6 m from one's middle to the next. A thicker, slower flow makes thicker columns, and this one is meant to be very thick and very slow; but no flow on Earth is known to have made them so large. It was chosen for how it reads: two tries at the true size did not ("Tried", above), and Skywind's own critics called theirs "too thin". The person's word: *"Thicker columns work just fine."*

**What carries it, in the order it is decided:**

1. **The outline.** A flat-topped head some 250 m long and 170 wide, 45 m over the sea, on a waist two columns' lengths lower, on a tongue of turf that runs back up the valley; a stair of great steps going down into the sea at one corner; three stacks off it. It stands against sea and sky, and is known from 1.5 km (region.js `CC`, one table).
2. **Groups.** Every break belongs to a big group of columns (25 m), then to a small one (11 m), then, seldom, to a column. A height of its own for every column was a bar chart. Skywind's critics again: cuts across "too frequent and too clean, as if they were the building blocks of a fort wall"; so no cut goes round the whole wall at one height.
3. **The upper third is another rock.** Rain and the river cooled the flow from above, unevenly: thinner columns that lean this way and that, a little browner, hanging a little over the thick upright ones, with a line of shadow under them. It keeps the wall from being one comb.
4. **The fan.** On the north-east side the thick columns bend, too. The river found the cooling flow again where the waist is and ran over it, and the cold went into the rock from there to both sides; so the columns turn away from the waist as they go down, by up to 19 m between head and foot. Straight on both sides, that side was a fence.
5. **The tides.** A pale band of barnacles, over it the dark of what the spray keeps wet, each at its own height from one group to the next (straight across the whole wall it was a painted stripe).

**Its colour (v11.501; the person, 1 January 2027: "Definately make the steps gray like the basalt").** All of it is `ROCK.flow`, the basalt of every other cliff, times a little (columns.js `CCR`, `ccGrey`): the thick sides 1.2, which by what each sees of the sky (`sky`, 0.42 to 1.03) is about 1 on the mean, the upper third a little browner, the broken tops 1.0. Its first drawing was twice as light, pale grey sides and cream tops, and stood on a dark coast like chalk. What tells one column from the next is the light on its faces, how much sky it sees and the dark line under the upper third, as before; a face that sees no sky is a little less black than it was.

**The cave.** In the front, where the wall is seen from the sea and from under it: 33 m deep, 7.6 wide on the whole and 6 at its narrowest, half of it under water. Its floor is stumps that rise toward the back, its roof the ends of columns at many heights. Light dies away inside, but the stumps' tops keep some, and lead the eye in. A body 2.4 m across swims in and out.

**Under water** the same wall goes down to the sand. Lengths of column lie where they fell, in heaps under some of the groups and nothing under others, half sunk, a third lying across two (`ccDrum`). The tops of the ledges look paler than the sides, for the light there comes from above.

**What grows there is the game's own rules' choice.** While a cell's plants and young corals are placed, a column's top is ground to them (`ccLedge`), so a ledge at 15 m takes what a floor at 15 m would. Three things those rules do not know are added (`ccBare`, `ccWood`): the surf scours what stands less than 6 m down, and the spray what is under 10 m over it, so both are bare; no tree within 13 m of the rim, for the wind has it; no tall stalk within 9 m of the wall, and fewer than elsewhere for 50.

**One plan, asked by everyone.** A list of cells, a lattice with each point off its place, each with a top (region.js `ccCol`); in the cave a stump and a hanging length. The ground (`ccAt`, part of `sample()`) is the turf on the level top and otherwise a plain mass well inside the columns, so the map, the far land, plants and bodies have it. columns.js draws what of the columns is free and nothing else: 58,000 triangles of rock and 13,000 of turf for all of it. A body is kept out by the cells themselves (`ccBody`), not by a list of boxes, so what stops it is what is drawn.

**Far off, runs of columns and not columns.** Past some 1.7 km (1 km on the low tier) a column is under two pixels wide and its faces only glittered, and all of them were a seventh more triangles than the view had. There the coast is its masses: columns that stand together at one height are one block, with one top and one face for each straight stretch of its side (`ccMass`, 6,300 triangles). The outline, the line under the upper third and the wet band are where they were.

**A second place is one line of the table** (`CC.places`), and the person's word first. `CC.on=false` is the coast without it.

**Tried and dropped.** An outline cut from noise: a crumbled biscuit. A level cut round the head at each step: a wedding cake. The whole wall upright: a fence. Loose teeth of rock along the inland end, where the side runs out into the turf: from the air, a row of pale spines; now it is one low broken edge that goes under the grass.

**Not done.** The other places on the photographs that this is not: a hillside of bent columns, an arch, a cobble beach at the foot. Nothing nests on the ledges. No spray where a sea breaks on it beyond what every rock has. The game casts no shadow of one column on the next at a low sun, so at dusk a side that turns to it is lit though its neighbour stands in the way.

## Built: the hot springs (v11.NNN)

The person, 1 Jan 2027, of four kinds of vent under water: *"As for the vents discussion, hot springs make the most sense I agree for visibility. Rust chimneys and gardens down sound awesome. Go right ahead with 1-4."* This is the first of the four: hot springs by the shore. The other three (chimneys of rust at 70 to 80 m, gardens of rust down the flank, one place where the lava itself comes out under water) are to read the same field.

**Where.** (-15883, 23646), the south-west shore of m171, the youngest live volcano (0.97 million years, 150 m high), 210 m of it along the shore, 8 to 28 m down. Nobody placed it; the rule below did.

**Why there.** Three things have to meet (region.js `VT`, `vtArm`):

1. **Magma near.** A volcano that is still building has it under its middle. Its heat is taken to fall off with the distance from there as a bell curve, 3 km wide.
2. **A way up.** The crack its last eruption came by, which runs down one of its two rift arms. How fresh it is the lava on top of it tells: whole for lava under 30 years old, nothing past 125.
3. **Sea water over it,** and not too deep: 4 to 30 m, or the gas stays in the water and there is no white water to see.

Of the three live volcanoes one has all three, on one arm of its two. The big island's arms are as fresh, and 24 km from its magma. m165's are near enough, and their last flow is 160 years old. The same table will find another wherever the same things meet in another world.

**What the field is** (`vtHeat`, into `FI.heat`, 0 to 1; 0 everywhere since v11.280). Cracks first: one in line with the rift arm, 120 m long, and four short ones beside it along the shore, each turned a little from it, as the ground over a dike breaks. On the cracks the mouths, 8 to 19 m apart, strongest at a crack's middle and nothing at its ends. Three of them are great and stand 48 m apart or more; the rest are a fifth to two thirds of them. The field at a point is the most of three: a mouth's, a few metres across; its crack's, 5 m; and the warm ground's round both, 19 m.

**What the heat does to the ground,** from the cold in. Under 0.04 nothing. From there to 0.09 the reef and the weed stop (world.js `VTR`), and what is left is bare black lava, with no lime on it, for the water is sour. From about 0.25 the crust (vents.js `VTG`): smooth sheets of the white threads that live on sulphur, with a soft ragged edge and bare ground between, as at Milos and Panarea; from 0.44, near the mouths, dull yellow, and rust in it.

**The crust is ground.** The first try laid it as flakes and loose blocks, and from 12 m it was a heap of stones and from 60 m broken glass that glowed. It is a skin, so it is the ground's own colour and nothing on it, a pixel at a time in the ground's own shader, as the line between sand and rock is. Every point of the ground carries its heat (`aFarC`'s fourth number, which was spare), and the ground is asked every 1.1 m where it is warm. Its paint is dark and red, for 15 m of water lays green on it: on paper dirty, down there chalk. The column is to be the brightest thing in sight and the crust the second.

**What is seen of it** (vents.js), in the order it was made:

1. **From over the sea:** pale milk on dark water, three places with a bright head each and a trail that thins down the current for 60 to 150 m. There is no edge to it, and it is not foam: it is part of the water's own colour, under its shine. Over a mouth the face is domed a little, by its slope alone.
2. **Under the sea:** a column of milk from each great mouth up to the face, widening as it climbs, billowing; the milk lying under the face, with the light in it; short pale columns over the middling mouths that give out on the way; and strings of bubbles over all of them.
3. **At the mouths, and only there, something cut** (`vtBuild`): a low cone round a dark throat, a step under it, and shelves that lap outward and down, each grown out from under the last, 9 to 12 pieces at a great mouth and 1 to 3 at another, none over a metre high. What the water carries sets where it meets the cold, so it builds from the mouth outward. Every side leans out as it goes down and ends half a metre under the ground, so none has an underside to show.

4. **On the land** where the same crack comes ashore: thin steam, leaning far over with the wind, gone in twenty metres, and half as tall again on a still day. From low over the sea the milk itself cannot be seen past a few hundred metres (at 500 m and 3 m up it lies at less than half a degree, a line thinner than the picture's own), so the steam is what tells a boat where to go.

**One flow moves all of it** (`ventFlow`): the steady current along the shore, the tide's stream, and the wind's drag on the top. So the columns lean the way the trails go, and both turn with the tide.

**In the milk you see milk:** the water's clearness falls to a seventh in the heart of it (`ventHaze`). What lights the milk has come through water, so a low sun's orange leaves it pale and not yellow (`vtL`).

**What the heat does by itself to what lives there** (nothing new was made to live there, and nothing is hurt yet). The cinder comes, three of them, since its row asks for a heat of 0.06 and up. The picker could be there a third of the time; the ortho's row for vents comes to three in a thousand. The basker would have had a tenth of an animal at 24 m down, which was wrong, and its row is now the deep's. No body is warmed: above 60 m the sea's temperature is one number (`TEMP.top`, 27 degrees) and the heat is read only under that (`tempAt`), so an arrow over a mouth is as warm as one off it.

**Not done.** No harm from the heat or the sour water, which is the person's to ask for. No name, no sign on the map. The bare ring has smooth ground with nothing on it, as the bare ground has everywhere.

## Built: the ground drawn as ground (v11.400)

The person, 27 Dec 2026, shown their own five places without slabs and without grain: *"I actually really enjoy the smoothed out and new looking underwater areas"*; *"it's going to feel like a scuba diving game now"*. On grain: *"the grain is simply looking odd for this game, so we best just leave it off for now."*
On what was left: *"they could blend that image so that the sortof sections remain distinct- the sandy bottom and the elevated portion with plants- while keeping a more high res boundary between the two … either way we can't be having these triangles about."*

So: no slabs on walls, smooth ground, a clean line where sand meets rock, fallen blocks at a wall's foot, and every loose rock worn round (and smooth, to v11.403: below). How it is made is DESIGN.md ("The fine ground", "Sand and rock", "Cliffs under water"). **It is the ground itself that is finer, not its picture**, because the coral comes next
(*"plan around the idea of building the proper ground shape, so that when we add coral on top, it will be physically correct"*): what is seen, stood on and grown on is one surface, 1.1 m fine where it bends.

## Built: loose rock cut again (v11.435)

The person, 28 Dec 2026: *"the rocks having angular points (not being smooth) makes sense given the game is low poly"*; asked whether loose boulders should go back to hard edges and cliffs stay smooth: *"This is a great idea. yes, go back to hard edges on loose boulders."*

**The rule: the ground is smooth, and what lies or lives on it is cut.** So bedrock, cliffs, sand and the reef's old crust are smooth; boulders, talus, heaps, sheets, fallen blocks, plants, corals and animals are flat planes. It is also how a player can tell, at a glance, what is a thing and what is the place.
A boulder keeps v11.400's worn outline, so it is not the twelve-sided die it was before that.

## Built: loose rock on land (v11.470)

The person, 30 Dec 2026, on black blocks strewn over yellow hills: *"is it normal for there to be these black rocks everywhere, even though it's a volcanic island? Where do they concentrate and how do you distribute them properly? It's starting to look like deer poop on these rolling mountains"*; of a young dark shore with grey boulders: *"how the rocks can look really good, when they match the soil below them and feel like they belong"*; and: *"should basalt rocks above ground be smooth like underwater?"*

**The answer in one line: no, it is not normal, and the rule above already said why.** Loose rock on a volcanic island lies where something put it, and an old slope's rock has rotted to soil. Ours was placed on land by the sea floor's rule.

**What was there** (260 cells of the three high islands, blocks a hectare; `boulder`, `boulder2`, `boulder3` and `talus`, flora.js, one list for near and far, far.js `rocksGen`):

| | to v11.463 | now |
|---|---|---|
| land over 6 m | 13.1 | 2.3 |
| its slopes of 24 to 40° | 64.1 | 4.2 |
| under a real wall (over 45°; 1 ha of 614) | 89.6 | 66.2 |
| ground under 1,000 years old | 17.2 | 16.5 |
| ground over 100,000 years old | 10.4 | 1.0 |
| the hills in the person's picture | 22.0 | 3.4 |
| their backs, their hollows | 15.4, 33.0 | 0.2, 9.0 |
| the sea floor to 30 m, to 150 m | 3.4, 4.4 | the same blocks |

Four causes, all of the land being read as if it were sea floor. (1) `sub`, how bare the ground is, is the sea's sediment: on land it is noise. (2) The talus' "face" was any ground that rises 6 m in 14, which is a 23° grass hill, so 98 in 100 of them had no cliff over them and lay all over the slope. (3) Sizes even from 1 to 4 m, so all looked alike.
(4) The colour was the bare rock's, whatever ground it lay on: near-black on hay.

**What those hills are:** the floor of m168's great collapse scar, 4,000 to 16,000 years bare. The round hills, 40 to 190 m high, are the slide's own hummocks and the long cliff behind them is its headwall. Earth has them: Mount Shasta's fill a valley for 45 km, and USGS's picture shows grass and scrub, dark on the hills' own rock, with no strewn boulders one can make out from that far (https://www.usgs.gov/volcanoes/mount-shasta/hummocks-indicate-large-eruption-shasta).

(v11.477: those hills are gone, and they were not hummocks. They were a noise in the angle round the island, the same on every shore of m168, slide or not: ARCHIPELAGO.md, "A young coast's ground". The floor goes down in the steps of its flows now, and the blocks lie at the steps' feet.)

**What Earth does.** From sources:

- **Old ground has almost none.** On Kauaʻi the basalt has rotted to soil and saprolite, commonly 60 feet deep. The sound rock left inside is rounded boulders, "abundant at depth, but decrease in number upward and are rare at the surface, except in scattered areas of incompletely weathered young flows" (USGS Professional Paper 656, pages 8 and 9, https://pubs.usgs.gov/pp/0656/report.pdf).
- **Stream beds have them,** "from fine sand to large boulders … chiefly of stream-rounded fragments of basalt" (the same paper).
- **Under a cliff they stop at a known line.** In Yosemite the talus ends and a few larger boulders go on, to a line that drops 26.1° from the talus' top in the mean, 21.6° at the farthest (25 boulders; USGS Open-File Report 98-467, https://pubs.usgs.gov/of/1998/ofr-98-0467/). Granite, but it is friction, not chemistry.

From my own knowledge, not looked up here: aʻā is rubble from the day it stops; bombs lie within a few hundred metres of a vent; ash and cinder cones have hardly any blocks; storm waves throw boulders some metres above the tide; broken pieces are few large and many small; a fresh face is black to grey, then dust, lichen and its own rust take it toward the soil's colour.

**The rule** (far.js `LROCK`, `landRocks`; over 3 m above the sea): a block has one of four causes, and where there is none there is no block.

| cause | where | its look |
|---|---|---|
| it **fell** | from ground steeper than 43°, down the steepest way until friction holds it: 26° for the largest, 38° for the small. Under walls, in cones below their grooves, the big ones farthest out | 0.7 to 4.2 m in radius; a third of the way to the ground's colour |
| it was **washed out** | gullies, stream beds, the foot of a slope; in runs and gaps; never on a crest | 0.45 to 2.2 m; half way |
| its **flow** is too young for soil | in clumps, thinning out as the ground grows over (rain is faster than drought) | 0.9 to 4.5 m, coarser; half way |
| the **surf** threw it up | 3 to 8.5 m up, on coasts the waves strike | 0.7 to 3 m; half way |

The sea floor's blocks are, block for block, what they were. Bombs near a vent wait for the vents ("Next", 3).

**Smooth above ground?** No: the rule of v11.435 stands, the ground smooth and loose rock cut, and it is the same above and below the water; the blocks were never smooth down there, only the ground is, and the water softens the edges. It is also right: rock that broke off a wall or a flow is angular, on land above all. What Earth does round is a stream's boulders and the surf's (and an old soil's cores, which seldom show).
A second, rounder block for `washed` and `surfrock` would say that; it is one more shape to draw, and the person's to choose.

## Built: the bank (v11.472)

The person, 30 Dec 2026: *"Seeing a perfectly clean divide between the rocks and the ground looks a little odd, but the rocks placement is great"*; under water they *"lack the kind of 'sanded' look on the ground that you'd expect."*

**The rock stays where it is, and the ground comes up to it** (src/sanded.js, `SND`). What sand does round a stone, from photographs of the sea floor (NOAA's dives off American Samoa among them), written as its causes:

- **It lies up against it** in a smooth bank, unevenly: to half of what shows of the rock, and rarely over a metre. The foot is found from the rock's own faces and the ground, so it follows the rock's real outline.
- **The current shapes it** (`steadyOf`): a trough at the front with a low lip round it, a longer, higher tail in the lee.
- **A slope feeds it** from above. On land that is nearly all there is: soil creeps down and gathers on the upper side. Only ground old enough to have a soil has it (log age 2.8 to 3.6).
- **The breakers take it away,** by depth and exposure.
- **Silt settles on what is level:** a face of the rock flat enough to hold it takes some of the sand's colour, the whole face and one colour, less where the water runs. Under water only.
- **Grit gathers at the foot:** a few cut stones of the rock's own colour, in two trains and not a ring. Under water only.

It stands only on loose ground (`FI.sub`): none on bare lava, on a wall or on the living reef. The bank is ground, so it is smooth and the ground's own colour; grit and silted faces are the rock's, so they are cut.

**What does not know of it:** `ch.h`, which bodies stand on. A small animal at a rock's very foot wades in it. Beyond the loaded cells (some 430 m) there is none.

**To give it to something else** that lies on sand: put `{geo, m, col}` on `ch.loose` before `sndCell` runs (genCell, after the rocks). `col` is the thing's colour as drawn, and brings silt and grit; null brings the bank alone.

## Built: the shelf, the step and the drop (v11.401)

The person, 28 Dec 2026: *"we are ready for the shape of Kona work"*. What it was built from is the next section; what stood there before was an even slope of 8 to 9° from the waterline to 75 m, with none of those parts.

**The shelf is something done to the slope, not laid on it** (world.js `SHF`, `shelfT`, `shelfAt`): a change of its depths, so the bench, the step and the edge follow every headland and chute the flows made. **And the shore comes in stretches, each with its cause** (region.js `RG_SHF`, `rgShelf`; 163 km of it):

| stretch | why | share | what is there |
|---|---|---|---|
| whole, the surf's side | the waves have cut it | 24% | a bench 140 m wide down to 8 m, a step of about 3 m, a second bench to 22 m, a drop of about 29° to 63 m, sand |
| whole, the lee | built by lava, little cut | 10% | the same parts, shallower: 85 m wide down to 5 m, a step of about 2 m, the edge at 17 m, a drop of about 33° to 56 m, sand |
| slid | it let go (v11.398) | 42% | the coves, as they were; what is left between them has its shelf |
| new lava | where the rifts meet the sea, and where a flow has come since | 25% | no shelf: fresh fronts, black and rust, straight down from the waterline (Tinakula) |

To v11.400 the small slides stood shoulder to shoulder round the whole island (one every 300 m), so there was no coast left whole. The scars of the great collapses have a shelf at their own shore too. On the benches the flows' ridges stand under a metre, square to the shore, sand in the lowest troughs, but none on the step's own face, which is steeper than sand lies (v11.453); on the drop the same ridges are its
buttresses and chutes. m168 alone, as the slides are.

**Seen** (28 Dec 2026, the person). The three places: *"they look so damn good"*. The step on the surf's side, which the changelog asked about as perhaps too neat: *"i really like the surf side step. as long as it's meant to literally look like a step, then it's perfect."* It is meant to: it stays a clean step, and the coral
is not to round it off.

**For the coral:** Kona's own follows these parts (the breakers' bench, the second bench, the top of the drop, then none on the sand), and each part is now rock or sand as it is there (`FI.sub`), at its own depth and slope. Nothing about the coral was changed; what grows on rock (the kelp among it) already comes with the new rock.

## What Earth's coasts say about the shape

Agreed 27 Dec 2026 (*"As for 1 and 2, yes. I agree"*): the shelf, the small cliff and the drop, in the ground itself, and not the same all round an island. Images were matched age to age (*"no apple to oranges"*). NOAA's Samoa pictures are for the depths (*"use that 100% for when we start going into the depths"*).

**A young lava coast by depth** (USGS SIR 2006-5256, Kona, Hawaiʻi; https://pubs.usgs.gov/sir/2006/5256/):

1. 0 to about 6 m: a nearly flat bench of lava, 50 to 700 m wide, its ridges and troughs under a metre.
2. A near-vertical cliff 1 to 3 m high, sometimes in steps.
3. To about 20 m: a gentler bench (under 12°, 25 to 250 m wide), with boulders 1 to 2 m across.
4. The escarpment: 20 to 45°, bare rock and small rubble, to 60 or 75 m.
5. Its foot: a gently sloping sheet of sand with large angular and rounded boulders. Here and there at 9 to 25 m: pinnacles, ridges square to the shore, arches.

**A volcano still building** (Tinakula; https://www.livingoceansfoundation.org/diving-on-an-active-volcano/): black sand slopes, big boulders in the shallows, outcrops with chutes of gravel between them; bare by the newest flows, thick with coral away from them.
**Which island is like which:** m168 is 5.24 million years old in our model and still erupts, because our plate is slow, so its matches are Réunion (over 2 Myr and erupting; its flows of 1977, 2004 and 2007 surveyed under water, https://pmc.ncbi.nlm.nih.gov/articles/PMC7705710/) and the Canaries
(La Palma's flows of under 1, 73 and 473 years, https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0357447), not an old Hawaiian island. The eastern atolls: the Chagos. m122 (9 Myr, dead, fringed by reef): no picture matched yet. Moloka'i's reef has spurs about 1.5 m high with 2 m sand grooves between (USGS SIR 2007-5101): for the coral.

## Next

1. **The coral,** on that shape (the person: *"big changes to the coral and other sessile structures"*).
2. ~~**Pillars.**~~ The column coast (v11.501). A second place only on the person's word.
3. **Late lava, obsidian, tuff.** `cut` already says where an old volcano's cap can be left: m122 has lost 273 m from its top, m109 1,713.
4. **The ridge, its vents, and copper.** Moves the region's age (`REGION_K.plateAge`), so it is a version of its own size.

## Open

- Limestone in air is all new sand and rubble: no atoll stands high enough today to have caves and pits.
- Green sand (Papakōlea's) needs a cone at the shore: with step 3's vents.
- The coats of the animals (`coatClassAt`) read their own classes, not this rule. To bring together when play reads the ground.

## Built: the rust chimneys (v11.NNN, the first group)

The second of the four kinds of vent (the person's words are above). One group at (-15964, 23786), 70 to 80 m down, where the reef's foot ends on m171's black lava: a leader 4.3 m to its highest horn, heap and all, two lower stands 6 and 7 m from it, 2.5 and 2.9 m, and one that fell, 6 m off. Nobody placed it: it is on the same crack as the hot springs, 160 m from their middle and 50 m below them.

**Why there, in one rule.** It is the springs' crack; **how deep it opens decides what comes out of it** (region.js `RV`, `vtSeep`). Above some 30 m the gas leaves the water, and that is the milk. Under some 60 m the weight of the sea holds the gas in, so there is nothing white and no smoke: the water has come a long way through the rock, has left its sulphur in it, seeps out hot and not boiling (36 degrees against the sea's 25), and carries iron. Iron water rusts where it meets the sea, and sets at once. So each mouth builds a tube round itself, and it grows. The further down the crack, and the older the crack, the weaker the seep: that is the rust gardens, and they are to ask the same question of the same crack.

**The same field** (`rvHeat`, into `FI.heat`): 0.28 at most, at a stand's foot, and so under the 0.3 from which everything that lives on sulphur begins; a faint warmth along the crack; and 11 m round all of it enough (0.1) to stop the reef. So from the outside in: reef, a bare black ring, a little mat, chimneys.

**A stand is one thing** (rust.js `rvBuild`, block record k 14), as they are off Panarea at the same depth: a heap, wider than it is tall, of a few round lumps run into one dark skin (`rvLump`); on each lump a spire, four to six of them, short and thick, at different heights and leans, every other one with a pointed horn to its lip, and none near the middle one's height; and knobs on its sides, most of them on the low side. The spires grew in stages, so they thicken to each lip they once ended in and come out of it narrower. Seven sides to a spire, twelve to the heap; 1,119 faces to the leader, 626 and 571 to the lesser two, 598 to the fallen one. The heap spreads downhill, and its foot goes half a metre into the ground at every corner. The first try was nine tapered posts in five stands down the slope, each alone: they read as stumps, or as teeth. The second had spires half as tall again and two thirds as thick, over an upright hole with an even rim in every heap: two small castles.

**The hole** is where the water first came out, and the leader alone has one: low, lopsided, wider than it is tall, two of the heap's columns wide and one of its bands high. It has no rim. Its brow is a lump of the heap itself, pushed out over it, with the rust running off that in two tips; inside, one end is shallow and the other goes in under the brow, out of sight.

**Most mouths have grown shut** (`shut`), a blunt rusted tip where the rim was: two or three to a stand are open. With all of them open, any two of a size side by side were a pair of eyes, and the 2.3 m stand from above, with the heap's corners outside them, an owl. So of two mouths that can be seen together and are within half as wide again of each other (`RVB.like`), the later one is shut. test/vents.js looks for eyes from 217 ways round each stand: 52 pairs before, none now. The warm water and the flakes come from the open ones only.

**Turned together.** A band of a skin is turned to face outward as one (`side`), and no corner of a spire stands behind the ones under it. Turned face by face, a sliver in a fold showed its back, and the water could be seen through some of the necks; test/vents.js looks at each from all round for that.

**An outline first.** There is little light at 75 m. From the slope beside them they stand black against the open water, and the leader is what is seen from 40 m.

**The one that fell:** a low heap with the stump of it, a small spire grown since, and from it down the slope the three lengths it broke in, sunk to their middles, their broken ends open.

**The rust drapes.** It starts at a lip and runs down in tongues like wax (`band`): so many whole bands of faces to a tongue, and then the one triangle that hangs from the edge above, so that each ends at the edges of faces and no line goes round. The one that runs down the low side is broken, its upper part in one column of the heap and its lower in the next, for whole it was two flat faces. Brightest at the lip, duller the further down, and black rock between. On the heap it runs from the foot of a spire and from under a knob. It is not lit to save it. Red is weaker at 75 m and not gone in this sea: the daylight that gets there has kept about 0.65 of its red against its blue (the sea's own table, atmosphere.js `SPECTRAL`), and 10 m more of water to the eye takes 8 in a hundred. Paint of four parts red to one and a half of green is therefore a dull orange from 10 m, and from 40 m only its dark is left. After dark the lips are a pale brown, which is what blue light makes of rust.

**The mats** are the ground's own colour, as the springs' crust is (`rvGround`, asked by vents.js `vtGround` under 46 m), with the same soft ragged edge, and about a third of a lip's light: no lighter than the bare rock, and told from it by their hue. They gather at each heap's foot and run a little way down the slope, where what falls out of the water goes. What makes their edge ragged is held under what the crack alone is warm by, so there is never a spot of them anywhere else. They are what lives on the iron itself.

**The water over them** is warm and clear. It is seen by what it bends (`RV_WARM`): the picture behind it, a few pixels off, and a little light and dark in thin wisps going up. Nothing else is drawn of it, and on the low setting, which keeps no copy of the picture to bend, nothing at all. In it a few flakes of rust that did not stay, rising, carried down the current, sinking (`RV_FLK`). Both are made within 95 m of the eye and under water, and moved wholly in the vertex shader.

**What lives there:** the mats. By its own row the cinder may come (from 0.06), and the place is so small that it is 0.07 of an animal; nothing else answers to 0.28. The white and yellow tufts of the sulphur mats (flora.js `mat`) began at 0.18 and would have grown here; they begin at 0.3 now.

**The old chimney is out** (flora.js's `chimney`, 11 m, and its plume of grey points and its light, chunks.js `addPlume`): it was a black smoker, and there are to be none. It had grown nowhere since v11.280.

**The rest of them, not built.** One group only, until it has been seen (`RV.at` names it: the rule itself has no list). Asked of every arm of the three live volcanoes, the same question finds the crack 74 m down in six places, two to a volcano, and lets a group stand in five:

| volcano, side | where | slope | lava, years | nearest land |
|---|---|---|---|---|
| m171, south-south-west: built | -15965, 23787 | 33° | 37 | 210 m |
| m171, north-north-east | -14734, 21696 | 20° | 200 | 280 m |
| m165, north-north-east | -54087, 2571 | 12° | 144 | 500 m |
| m165, south-south-west | -55386, 5740 | 15° | 156 | 630 m |
| m168, south-south-east | -14390, 10275 | 24° | 17 | 260 m |
| m168, north-north-west: none | -25705, -39481 | 71°: a wall | 48 | 100 m |

The limit is 40 degrees (`RV.steep`, `rvMay`). Built on even slopes to see: to 42 a heap stands as a heap; at 46 it is a tongue down a wall and its hole a slot. The four that are not built have not been looked at. They are listed in BACKLOG.md, for when the person says so.

## Built: the rust gardens (v11.NNN, the first one)

The third of the four kinds of vent. One garden at (-15984, 23792), 81 to 98 m down, just below m171's rust chimneys: some 400 m² of soft rust in five ragged patches, 35 m across and 22 down the slope.

**The cause is the chimneys' own** (region.js `OG`, `ogMake`, `ogHeat`, into the same `FI.heat`). The crack goes on down the flank, and the water that has come that far through cold rock is only warm and builds no mouth: it oozes, and its iron rusts where it is. Ground that is pulled apart tears in short lines, each beginning beside the last, so there are three tears (`cr`) and not one line. The crust lies thickest in the hollow along a tear, and hangs downhill from there in tongues of 3 to 11 m, for what settles out of slow water settles down the slope. 0.2 of heat at most: less than a chimney's foot (0.28), and under the 0.3 from which anything lives on sulphur. Round all of it is the bare black ground that the chimneys have.

**The ground under it is soft, and what one sees of it is cut.** The ground itself is raised, in low cushions with creases between (`swell`) and four steps where the crust has crept downhill (`steps`, `ogRise`): 1.2 m at the most, where the two come together. On that lies a sheet of flat pieces (garden.js `ogSkin`, `OGS`), each one colour out of five (`OGP`: a dark film, rust, two ochres, a dull yellow), about 0.7 by 0.9 m, and four for one toward the edge. Whether there is a piece, and which colour, is asked once, at its middle (`ogOn`: the heat, ragged by a noise that runs down the slope), so the crust ends in a broken line of pieces with a few lying off by themselves, and no colour fades into another.

**The wet look is in the shapes.** The pieces belong to lobes (`ogLobe`), 1.6 to 2.9 m wide and 3 to 5 long, each begun at a place of its own, thickest toward its round low end, lapping over the one below it, as wax does that ran and set. Inside a lobe the pieces share their corners and make one sheet. Where a lobe ends a darker face stands, 0.08 to 0.45 m high, and those are all the lines there are: two lobes that meet at nearly one height are made one there (`hair`), for a lower lip is a line thinner than a pixel. A corner near a lobe's edge is moved on to it, and a long side there has a corner more, or the edge is a saw or straight; of a lobe that the others have all but covered nothing is shown, or a splinter looks out. Up to four pieces that have no crust of their own with crust all round them are covered with the rest (`ogIs`): a black hole in the thick of it is a nick, and no edge.

**It was paint first, and that was wrong.** The first one was the ground's own colour, fading over half a metre and more, with folds drawn in the shader. It had no edge at any distance: a photograph of something blurred, on a screen where everything else is sharp. Before that, cut, these failed: cushions in chains (potatoes), ledges (claws), round pads (pancakes), lips along the steps (driftwood), clumps like moss (nuggets), and after it pieces that did not share their corners (roof slates). One sheet is what worked, as it did for the mats.

**Its knobs** (`ogBuild`): nine clumps of one to three, 0.24 to 1.25 m, in the thick of the rust, where a chimney began and never grew; the lowest only just break through it. 66 faces each. Sheet and knobs are block records (k 15) in the cell's one mesh of rock, the sheet in tiles of four pieces by three so that none takes long to cut: some 10,300 faces in all. Each tile cuts only its own; what it shares with the next, a corner or a lobe, whichever comes first works out and keeps.

**What one sees is what one stands on.** The sheet lies up to 0.6 m over the ground. As the pieces are cut they write their own height into a net of 0.2 m (`ogNet`), and everything that asks where the ground is adds it (`ogUp`: chunks.js `groundAt`, `floorAt`; physics.js `chainGround`). The crust lies on the ground as it is drawn, straight between the points it was asked at, and not on the ground as it is, which is under its own mesh in every hollow (`ogGr`): the black came through it where the slope was round.

The ground's shader has nothing of the garden in it: the heat a garden gives the world is held under what the chimneys' mats begin at (`cap`).

**Its colour is stronger in the code than on the screen.** At 85 m the sea has taken most of the red, and an ochre with more than half as much green as red turns olive there. So the pieces are nearly pure orange, and what stands in its own shade, the lobes' ends and the knobs, has less green yet.

**Nothing has fallen on it**: no loose stone and no fallen block is put where the crust is (chunks.js, far.js; `ogFine`).

## Built: lava under the sea (v11.NNN, one place)

The fourth kind of vent. At (-16086, 23436) on m171, mouth at 43 m, a heap 24 m long and 22 across down a flank of 39 degrees, 370 m round the volcano from the rust chimneys.

**Where and why** (region.js `LU`, `luPlace`). From where the arm's crack lies under 44 m of sea, along the flank to either side at that depth, no nearer than 110 m and no farther than 420, to where it falls away steepest and a heap can still stand (0.55 to 0.84 metres in a metre). The ground is a tongue of its own, 3.3 m up at the most (`luHeat`), and round it is bare black ground. Nothing of the springs' white and yellow or the chimneys' rust lies there, for nothing has had the time (`vtSkin`).

**The heap is still** (pillows.js `luLay`, `luPillow`; block k 12, v 8). 459 pillows, 0.3 to 1.4 m across, 13,723 faces. Most are in 26 long strings: each comes out of the end of the one before it through a narrow neck, and lies on what is there already, sunk into it, for both were soft. One string in three stops half way. Out of one in five a small one broke through its side. What failed first: rows of them (potatoes), strings that stood on each other's backs (logs), and, at the picture stage, 250 of up to 3 m, which were boulders. A pillow has nothing on its under side, and what came to lie under all the rest is taken away, so the small ones cost little more than the large did. Under half of those over 0.7 m have a dead crack along the back: drawn in from both sides, dark down to where it closed.

**What moves** is nine strings of five more, on top (`luStrings`), and all of a pillow is its place in one round of nine minutes (`luAt`): nothing is kept and nothing starts in front of anybody. Three strings are at work at a time, on the low setting two, for each needs one of the pool's lights. A pillow comes out bare and glowing, has gone dark red by the time there is a skin on it, and then the skin splits. It is 13 s in growing, a new one comes out of it after 12, and its cracks are dark 10 s after. A minute after its last one a string goes down into the heap, 5 cm a second, as what is under it gives; then its turn comes again. They are solid (`luPush`, called by physics.js `solidPush`): a round bar each, as long and as thick as it is now. Never for a cell that is being planted.

**The line.** A pillow that moves is two meshes: the skin, in three plates that do not quite meet, and inside it the same shape, lit by nothing but itself. The plates have an edge as thick as the skin is, and the cracks run out at the root and on the side toward the slope, or one sees past a plate through the back of the next. What one sees between the plates is the heat. Cold, it is as dark as any cleft. Never yellow and never white. From some 20 m on a crack is thinner than a pixel, and the screen shows it or not, by chance. So there it is a line of its own (`luLine`), 1.25 pixels wide and as much darker as it is wider than the crack: the same light in all, near and far. The most of it at 60 m is a red spot.

**The glow** is the pool's own lights, one for each string at work, and the halo they have in water, the same from wherever it is seen. When a string is done its light goes out before the next one's comes on.

**The water** is one low bank of milk (`luBank`), 2 m deep over the pillows, thinning upwards and to all sides, and going with the current. It is the springs' material with one more case in it (vents.js `vtColumn`), worked out along the ray, so there is no surface for anything to cut an edge in. What it costs: a fish between the eye and the bank, when the eye is in the bank itself, is as milky as what is behind it. Upright columns, as the springs have, were a curtain here. The shimmer is the chimneys'.

**The heat** is the water's (`luWarm`), read by `tempAt` and by nothing else. `tempAt` read nothing above 60 m until now, so it has a case for this one place. It hurts nobody, and as the sea is 27 degrees there and no animal is quicker for more, it changes nothing either.
