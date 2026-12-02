# ROCK.md — the rock as kits

**Status (2 Dec 2026): the plan, its first tool and its first kit.** Built: the diorama (`#dio`, src/diorama.js, v11.270); the wall
(v11.271, below: the person's pick of the first kit, 2 Dec), its risers and column bands (v11.272, "The wall's kinds"). Not built: the outcrops, the talus, the fan's field. The rest of the rock in the game
is still DESIGN.md's "The rock (v10.5; v11.19)": four forms and the ledges (now only where the wall is not), one placement rule. Read DESIGN.md's Structures section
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
edge). Open: more places as the kits reach them (the rise by the start, a terrace riser, a dike ridge were offered).

## The diorama (v11.270)

`dev.html#dio` (or `tethys.html#dio`, or `#dio=scarp`, `#dio=fan`, `#dio=edge`): the game skips the menu, the body is put at the place and
hidden (held there, so the cells and the far layer stream round it), and the camera orbits the place. Drag to turn, the wheel to come nearer,
**1 2 3** the places, **r** every rock on or off (the bare ground), **n** the light held at noon or the clock left to run, **h** the help.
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
| 0a | a drowned shoreline's riser | the island sank in steps; at each stillstand the waves cut a cliff into the flows and a platform at its foot | a short face (under 22 m in ±20 m) over a flat platform, its foot above −175 m (`wallRiser`): the row above the foot juts 1.8 m as the wave notch's lip; the talus at its foot is a boulder beach rolled round (`BOULDER_R`) | built, v11.272 |
| 1 | columns | a flow that ponded thick cooled slowly and cracked into prisms | a band: one flow in seven, at least 4.2 m thick, in patches (`WALL.pond`): its outcrop a row of hexagonal columns in front of its blocks | built, v11.272 |
| 2 | a dike | one sheet of magma that cooled from its walls: columns lying across it | the dike ridges' flanks (the cell's `dk`, as v11.269 tried) | not built |
| 3 | pillows | lava that erupted under water piles its loaves into steep fronts | the rift arms and the flows under the surf (`young` 0.5–0.85) | not built |
| 4 | rubble and breccia | shattered rock and glass cemented, no layering | the collapse's debris, the slide's hummocks | not built |
| 5 | tuff | ash beds, soft, finely layered, sculpted by the waves, tan | the tuff cone (`coneK`) | the wall tinted tuff there (v11.271); its beds not built |
| 6 | reef | the wall's top grown over by reef in lit shallow water; an atoll's outer wall | the light and the lime (`CARB`) | not built |

The reds' crust (v11.272): a block in the reds' depths (−150 to −24, FLORA rind's) takes up to 45% of their crust's colour at random — the walls
covered the rock the crusts grew on.

## Open, for the person

1. The wall: whether it reads as a cliff of stacked flows, or as terraces; the risers' lip and beach; the column bands (how often: `WALL.pond`).
2. The land's cliffs: the wall too, or the ledges as now.
3. The next kit: the wall's kinds 2–6 above, the fan's field, the outcrops, the talus.
4. More places for the diorama, and when.
