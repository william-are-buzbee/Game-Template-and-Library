## v11.NNN — the sea comes only by a way in (31 December 2026)

**Now:** water stands on the shore only where it could have got to. For every point round you the game knows the lowest way in from the open sea, and the tide and the waves wet a place only over that. Hollows the sea has left keep their water, still, as tide pools, and are part of the sea again when the tide is over their lip. src/reach.js; WATER.md Part 10; test/reach.js.

**Why.** The person, 30 Dec 2026, with report #467: *"how to deal with waves interacting with the "shore"? The game currently just allows the water to clip through the land at whatever elevation it's at … any level of complexity (or a pocket of isolated area that goes around the water line will have water just spontaneous clip up from the floor and then disappear. It's obvious that we need some sort of system for creating a shoreline that has the correct direction and such."* Of the three maps put to them they said: *"Yes, hollows should stay full the way the real tide pools do. And go right ahead on the first map now."* This is the first. The second (when a wave gets there, and from which way) and the third (how it runs up a beach and breaks on a rock) come next, on this one stretch of coast before the world.

- **The way in.** 25 cells round the player, a point every 2.2 m: the ground, the lowest lip between it and the open sea, and how high the water has to be to run there. Found once when a cell comes or goes, a slice a frame; no tide or wave changes it.
- **Pools** stand at their lip, with no waves and no foam on them.
- **Waves** are held to the water that stands over the lip, so they fade out toward the edge, and a trough never bares ground the tide covers.
- **The run-up** is a stand-in till the third map: the edge goes up the shore with the long swell and back, and dies out over a flat.
- **The edge itself** is a finer sheet of water of its own. The sea's sheet has its points 6 m apart at 30 m from the eye, and cut through the sand in blocks.
- **One answer for all:** the body, the animals, the water drawn, the fog on what stands in it, the rafts and the canopies.

**What it cost.** COSTGPU The map is found again when a cell comes or goes: 19 ms in all, over 19 frames, the dearest slice about 3 ms, on a busy machine; the near map it takes the place of was 4.7 ms in one frame. With nothing to do it is under a thousandth of a millisecond a frame. Asking the water's height at a point (`waveH`: bodies, animals) is about 15% dearer, 1.42–1.47 → 1.65–1.73 µs. The texture is 1.85 MB where the near map's was 0.23.

**Checked.** test/reach.js, new, on both tiers: whatever is wet is wet all the way back to the sea, at every tide tried; a pool stands at its lip; every square of the map is drawn by one sheet or the other, and by both only within the overlap. Beside it, on this code: RAN. Looked at: the person's own view at low tide and at four moments of the tide coming in over the spit, at dusk's place by day, and from under the water at high tide.

**Unseen, ask in this order:** the seam between the two sheets while the waves move, which stills do not show; whether the edge going up and down the sand reads as water or as a sheet sliding; whether a pool joining the sea jumps; frame time on the person's own machine.
