# ROCK.md — the rock as kits

**Archived (3 Dec 2026, v11.277).** The person: the island is no longer fixed (its generation is being rebuilt in another chat), so the
terraces' plates and the wall are scrapped, with the diorama; *"I enjoy the blend effect and think the volume is an interesting direction we
could utilize. So let's leave those effects intact, but not implemented or accessible in-game."* Both are in `parked/` (its README). What
was learned stays below: flat stones set in the sand read; big blocks *can* work, where the generation makes a believable underwater face.
Nothing of this file is in the game but what main had before v11.270.

**Status (3 Dec 2026): the plan, its first tool, the terraces' rock, and two answers to the contact.** Built: the diorama (`#dio`,
src/diorama.js, v11.270); the terraces' risers remade from the terrain up, their plates laid in the face (v11.273, "The terraces' risers": the
slope rule's first use; the rule world-wide is planned, "The slope rule"); the contact blend (v11.274, "The contact"). Parked, its code kept:
the wall's flows and columns (v11.271–v11.272, `WALL.flows` off since v11.276, "Parked"). An experiment, the diorama's only: the volume (v11.275,
"The volume"), the ground and the rock as one surface. Not built: the outcrops, the talus, the fan's field. The rest of the rock in the game is
still DESIGN.md's "The rock (v10.5; v11.19)": four forms and the ledges (except under the risers' plates), one placement rule. Read DESIGN.md's Structures section
for what exists; this file is where it is going and why.

## The problem (the person, 1–2 Dec 2026)

> "in the constant way you see it often times looks like wafers or frisbees of rock that can stick out of mounds of sand"

> "I did not articulate how huge the problem is for a game like Tethys."

The ground is a heightfield: one height a point on a 4.5 m grid (the cells) or coarser (the far layer). A heightfield cannot hold a cliff,
an overhang or an outcrop; every rock is a separate object set on it. So a rock is always a sticker on a smooth surface, and alone on gentle
ground a flat one reads as a frisbee. What works today is where rock *is* the surface: the ledges packed on a face (the person: the old rocks
"cover the sides of the walls more so it appears as though there is a real wall of stone"), the fan's heaps. The diorama's rock switch (r)
shows the ground under them: smooth swells, and a headwall of a few huge flat triangles.

**Tried and struck (v11.269 on the closed pull request #250, 1 Dec 2026):** every rock worn toward round ("rabbit droppings, little pellets"),
blocks a third buried, sheets replaced by thick blocks, columns on every steep face and then in rare bands (the terrain cut through the first;
the person: "really, really cool", but "it all looks worse than the blockier style from before"). The lesson, the person's: *"trying to change
their shape/other characteristics in a vacuum is going to lead to just, it looking odd 15 different ways."*

## What other games do

Subnautica 2 (Unknown Worlds, Unreal Engine 5) is hand-built: an environment artist's "Tufa Kit" of interlocking rock pieces (ZBrush,
Substance Designer) set over the terrain, blended where they meet it (MeshBlend); the first Subnautica's terrain was voxels, dual-contoured
and sculpted. Either way the rock is *pieces made to fit each other and the ground*, covering it where it is rocky, not objects scattered on it.

## The decision (the person, 2 Dec 2026)

**Generated kits, placed by rule.** Of: generated kits placed by the geology; the same placed by hand in sections of our island; a lab
where the person composes them. Kept to the island's rule (CLAUDE.md: no place has a name, nothing reads a place) and the repository's
(recipes, not cakes: no large meshes in git), and every island gets them, not ours alone.

- **Pieces are recipes.** Generated as basalt forms: a volume sliced along joint planes (the fracture), the flows' strata kept — the large
  flat faces the old rocks had, and blocks that fit against each other, so a wall reads as one wall.
- **A piece per setting:** a wall piece for a face (it *is* the face over its footprint, not something in front of it), an outcrop for a
  crest, talus at a face's foot, a field of blocks for the slide's fan. Nothing stands alone on sand unless the geology put it there.
- **Placed by the geology**, as the forms are now (the envelopes, `settleOn`), on every island.
- **Judged in the diorama first**, against the real terrain, fog and light; nothing in the game changes until the person has liked it on a
  preview.

The diorama's first places, the person's pick (2 Dec 2026): **the scarp and the fan** (the collapse's headwall, its slide's field and its
edge). Since v11.273 a terrace's riser (`#dio=terrace`). Open: more places as the kits reach them (the rise by the start, a dike ridge were offered).

## The diorama (v11.270)

`dev.html#dio` (or `tethys.html#dio`, or `#dio=scarp`, `#dio=fan`, `#dio=edge`, `#dio=terrace`): the game skips the menu, the body is put at the place and
hidden (held there, so the cells and the far layer stream round it), and the camera orbits the place. Drag to turn, the wheel to come nearer,
**1–4** the places, **r** every rock on or off (the bare ground), **n** the light held at noon or the clock left to run, **h** the help.
No save, no sound, no pointer lock. The places are `DIO.places` in src/diorama.js: a centre, its height over the ground, the bearing, pitch
and distance the camera starts at.

## The wall (v11.271)

The person's pick for the first kit (2 Dec 2026): the scarp's wall. A steep face is laid in blocks, block by block, the way the flows of a shield
stand in its cliffs (far.js `wallsGen`, `wallFlow`, `WALL`; flora.js `blockGeo`, `WALL_G`; chunks.js `placeWallSolids`; physics.js `BOXP`):

- **Where:** a world lattice every 3.2 m; a point is on a face where the slope is over 0.95 and the ground rises 10 m within 14 m along it (a
  face, not a bump), under water (`WALL.top` −2). Every steep face under water on every island, by that rule alone: the scarp, the terraces'
  risers, the rim, the hummocks' flanks. The land's cliffs keep the ledges (on the giant's the wall was 142,000 blocks in sight; open).
- **The flows are level** across the island: a boundary every 4.6 m on average, each moved by its own hash up to ±28% of that, all drifting
  ±2.3 m over ~500 m and swelling and pinching ±0.9 m over ~50 m (`wallFlow`). So a face's blocks line up into strata, and every face cuts the
  same flows at the same depths.
- **A block** is the flow the ground there is in, laid only from the lower part of its outcrop (`WALL.low` 0.72): its front where the ground meets
  the flow's base, 0.2–1.6 m proud; its foot 0.8 m under the ground there; its top the flow's top ± 0.55 m; its back far enough into the hill that
  the ground there is above its top. So the ground cannot cut it and nothing of it stands on air. 0.9–2.3 lattice steps wide, turned ±0.15 rad,
  tilted ±0.06. One geometry (`blockGeo`: a box broken only inward, its front four facets round a centre pushed in, its front's top
  corners spalled back; no back, no bottom; 10 triangles; the tread silted, `rockSilt`), its collider the box (`BOXP`).
- **Drawn by the far layer** (a mesh a region, `MATROCKB`, only within `WALL.far` 1050 m: `cullFar`), as the boulders are; the cell registers
  the collision (no shadow proxies), and the ledges stand aside wherever a block is (`wallNear`). On the tuff cone the wall is tuff, as the ledges were.

Seen in the diorama: the scarp's headwall from its foot is stacked strata of blocks; from above, the strata run round the amphitheatre as
layers. The first look was too regular (bricks): widths, relief, turn, tilt and the boundaries' swell were widened then; four geometries became
one (a draw a region). What it costs: CHANGELOG v11.271.

## The wall's kinds (v11.272; the plan, the person's yes, 2 Dec 2026)

The stacked flows are one of the ways rock makes a wall on a young volcanic island; each comes from a process, and the person liked the list
(2 Dec 2026: "I enjoy those ideas, the 1-6"). Each is a rule of the wall's, not a new system:

| | the wall | from | where (by the geology, never a place) | status |
|---|---|---|---|---|
| 0 | stacked flows | flows piled on flows, cut by a face | every steep face under water | built, v11.271 |
| 0a | a drowned shoreline's riser | the island sank in steps; at each stillstand the waves cut a cliff into the flows and a platform at its foot | a short face (5–22 m in ±20 m), its foot above −175 m (`wallBand`): since v11.273 a band of plates laid in the face over a sand apron ("The terraces' risers"; v11.272's rows and lip struck); the talus at its foot a boulder beach rolled round (`BOULDER_R`) | built, v11.272; remade v11.273 |
| 1 | columns | a flow that ponded thick cooled slowly and cracked into prisms | a band: one flow in seven, at least 4.2 m thick, in patches (`WALL.pond`): its outcrop a row of hexagonal columns in front of its blocks | built, v11.272 |
| 2 | a dike | one sheet of magma that cooled from its walls: columns lying across it | the dike ridges' flanks (the cell's `dk`, as v11.269 tried) | not built |
| 3 | pillows | lava that erupted under water piles its loaves into steep fronts | the rift arms and the flows under the surf (`young` 0.5–0.85) | not built |
| 4 | rubble and breccia | shattered rock and glass cemented, no layering | the collapse's debris, the slide's hummocks | not built |
| 5 | tuff | ash beds, soft, finely layered, sculpted by the waves, tan | the tuff cone (`coneK`) | the wall tinted tuff there (v11.271); its beds not built |
| 6 | reef | the wall's top grown over by reef in lit shallow water; an atoll's outer wall | the light and the lime (`CARB`) | not built |

The reds' crust (v11.272): a block in the reds' depths (−150 to −24, FLORA rind's) takes up to 45% of their crust's colour at random — the walls
covered the rock the crusts grew on.

## The terraces' risers (v11.273; the person, 2 Dec 2026)

The person, of v11.272's risers laid in rows of blocks: *"it just looks almost like... hadrians wall? But modern day. It was something you could
jump on"*, and the bare slope before it *"looked more normal"*; then asked how believable a rock wall is on a terrace a few metres high, and at what
size rock becomes a necessity. What decides it is the slope, not the height: loose sand stands at its angle of repose, ~30–35°, and no steeper; a
face steeper than that sheds what lands on it and stays bare rock, at any height; a gentler one is buried, given the sediment, and on a shield's
flank there is plenty (the waves' sand, the rubble the cliff sheds). A drowned sea cliff weathers into three parts: its foot buried in its own
apron of sand and rubble, a band of bare rock above too steep to hold anything, its crest rounded; the platform above it slopes gently seaward.
v11.272's risers were 50–70° from foot to crest, so all rock — but laid as level rows with flat tops, a staircase no cliff is. The person's pick
(2 Dec 2026), of three: **reshape the riser in the terrain itself, and rock only on its steep band, as one rough face** (the other two: the
smooth slope as it was, no rock; and the same rule world-wide, for later — below).

- **The terrain** (world.js `terrRise`, `TERR_P`): a step's drop across its width, t 0 (its tread) → 1 (the tread below): the tread takes 5%
  sloping seaward; the band 43% across t 0.34–0.46 (a smoothstep: the crest rounded, ~60° at its steepest on ours' middle steps, where a step is
  ~25 m wide); the apron 47% across t 0.42–0.80, concave (~37° at its top to ~22° at its foot); the tread below 5%. Every record with terraces
  takes it (ours and the giant: on the giant's 100 m steps the band is ~33° and no plate is laid). `ISLANDS[0]` is no longer bit-identical over
  the terraces, by this decision.
- **The rock** (far.js `wallsGen`'s band, `wallBand`, `WALL.band`): a lattice point on a riser (slope ≥ 0.95, the ground rising 5–22 m between
  20 m below and 20 m above, its foot above −175) is a plate laid in the face — pitched back to the face's own angle (±0.16 rad), so it has no top
  to stand on; 2–5 m across, 2.5–6 m up the face, 1.6–3 m into the hill, 0.05–0.9 m proud; slid up or down the face but its upper end 0.3 m under
  the crest; turned ±0.23, rolled ±0.16; 12% of the points left to the sand. Its own random stream, so the flows' blocks elsewhere are as they
  were. The coarse look that skips a cell's flat quads is finer: a 9 m quad at a slope of 0.52 (an 18 m quad at 0.57 before: a band 5 m tall in 4 m is a third of that).
- **Seen** (the diorama, `#dio=terrace`, the fifth step down on ours' south flank): bare, the treads and risers are smooth sand ramps; with the
  rock, each riser a strip of faceted plates along the contour, the sand below and above it, nothing to stand on but the crest.

## The contact (v11.274; the person, 3 Dec 2026)

The person, of v11.273: the terraces' plates read ("like a patio"); the large blocks only from inside the rocky west, and they ruin the
opening area; *"the rocks that are flat and embedded into the sand do not look bad at all. That's a useful thing to hold onto"*; and the real
complaint — the world is *"a plane + elevation, and then objects to stick onto it"*, the seam between them *"unnoticeable at best, blatant
clipping at worst"*: is there a transition logic, rather than hiding it with shadow and art direction? Two answers, run side by side: **the
contact blend** (this), and a volume lab (one surface for sand and rock, an SDF; its own section when it reports).

- **The ground map** (scene.js `GM`, chunks.js `gmPut`): the loaded cells' terrain grid as it is drawn — the 49×49 heights and vertex colours
  of each cell, the same triangles — in a float texture of 8×8 cells, a cell's block by its index mod 8, written when its terrain is built and
  cleared when it unloads (one `texSubImage2D` of 49×49 texels). A rock asks it under each of its points: the drawn ground's height, normal
  and colour there. Not `sampleH`: the mesh is 4.5 m quads, and a rock placed by `sampleH` meets the mesh up to a metre off.
- **The blend** (scene.js `groundBlend`, on MATROCK, MATROCKF, MATROCKB): a rock's vertices within ~1 m of the drawn ground take its normal (up
  to 70%: the floor's light), and its pixels within ~0.9 m its colour (up to 85%, the line wobbled ±0.35 m by a noise): the sediment banked
  over its foot. Both scale with how far the rock stands above the ground (its top over the ground at its centre; 2.5 m and up the full band,
  less for a smaller one), and **none at all below ~1 m proud**: the flat stones set in the sand keep their colour and light — the first try
  turned them into floor. A face turned up keeps them too: the sand banks against a rock's sides, a slab's top stays rock.
- **Where not:** past the 8×8 cells round the camera (the far layer's rock, as before), and on WebGL1 (a vertex texture, and its sixteen
  units are full). On r187 (`?r187`) Lambert lights by the pixel, so there only the colour blends.
- **Seen** (the diorama, the blend on and off, key b): on the fan the big boulders sit in a skirt of the floor's colour instead of on a line;
  the stones on the path and the slabs in the sand unchanged; the terraces' plates unchanged.

## The slope rule (the plan; the person, 2 Dec 2026: "plan for 3 eventually once we're happy with 2")

The same rule for every face, not only the risers: **the slope decides** — over the repose angle, rock; under it, sediment where the sediment
reaches. So every steep face gets the riser's anatomy at its own scale: an apron at its foot (the talus, sand), the bare band, the crest; the
scarp's headwall rebuilt that way (its stacked flows as the band, a talus apron at its foot instead of the fan meeting the wall); the dike
ridges' flanks; the hummocks; and on land the cliffs (the ledges' successor). The terrain is the first half — a face's foot buried in what it
sheds needs the terrain to carry the apron, as `terrRise` does for the risers — and the rock the second. Not started: once the person is happy
with the risers.

## The volume (v11.275, an experiment)

The person, 3 Dec 2026: "there ought to be some way for us to not be so stuck with the tools we have. A plane + elevation, and then objects to stick
onto it." The way that has no contact line to hide: the ground and the rock as one signed distance field, meshed as one surface — what the first
Subnautica's voxel terrain was. In the diorama only (src/diorama.js `VOL`, key v): over the cell under the place, the ground's distance, every wall
block and broken block a rounded box from its matrix, a beach's boulder an ellipsoid, a structure its lumps; the rocks by min, rock and ground by a
smooth min (`VOL.k` 1.2 m, or `VOL.kr` 0.6 of a rock's least half-size), surface nets on a 1 m lattice in a band round the ground and the rocks;
the ground's colour and the rock's by the blend's share, silt on a rock's upward faces, a crease darkened by the field along the normal.

Seen (v11.275's CHANGELOG): no contact line inside the patch; the scarp's strata with sediment on their ledges read best; the fan's blocks become
half-buried mounds; the terrace's thin plates melt into the sand. It costs ×4–8 the triangles of what it replaces (240,426 for 56,406 at the scarp),
and ~1 s a cell to build. As the game's ground near the player it would need an adaptive mesh (fine only near rock), a worker, the collision from
the same field, a seam with the far layer, and a kit made for it. The person's call whether to go on.

## Parked: the wall's flows (v11.276; the person, 3 Dec 2026)

The person, of the stack to v11.275: *"I don't feel quite comfortable putting the new blocky and plate rocks onto main"*; then, choosing: the
terraces' new shape stays, and their plates — *"arguably more believable than what we had before and doesn't look worse"* — but **the big blocks
come out**. What was learned stays: some kinds of rock work now (flat stones set in the sand, the risers' plates), and *"huge blocky rocks CAN
work, but we have to be sure that our generation makes believable looking underwater areas"*. So `WALL.flows` (far.js) is false: `wallsGen`
lays only the risers' band; the flows' blocks on the scarp and every steep face (v11.271) and the ponded flows' columns (v11.272) are not laid,
and the ledges stand where they stood before the wall. The code stays, for the work that picks it up: where a face of big blocks is believable
under water (the scarp's headwall from inside the rocky west, as the person saw it), and where it is not (the opening area). The round talus at
the risers' feet (v11.272, `rd`) and the reds' crust on the plates stay.

## Open, for the person

1. The contact (v11.274): whether the boulders' sandy feet read as sitting in the floor, or as dirty (`#dio=fan`, b to compare).
2. The volume (v11.275): one surface, worth taking toward the game's ground near the player — the person (3 Dec 2026): both directions to keep going in.
3. The wall's flows and columns, parked (v11.276, `WALL.flows`): what generation makes a believable underwater face of big blocks, and where.
4. The land's cliffs: the wall too, or the ledges as now.
5. The next kit: the wall's kinds 2–6 above, the fan's field, the outcrops, the talus.
6. More places for the diorama, and when.
