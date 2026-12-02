# ROCK.md — the rock as kits

**Status (2 Dec 2026): the plan, and its first tool.** Built: the diorama (`#dio`, src/diorama.js, v11.270). Not built: the kits. The rock in
the game is still DESIGN.md's "The rock (v10.5; v11.19)": four forms and the ledges, one placement rule. Read DESIGN.md's Structures section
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

## Open, for the person

1. The first kit to make: the scarp's wall (where the strata read best today), or the fan's field of blocks.
2. More places for the diorama, and when.
