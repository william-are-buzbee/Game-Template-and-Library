## v11.NNN — the waves come in to the beach (31 December 2026)

**Now, on one stretch of coast (within 900 m of -39880, -14438):** a wave slows over the shallows and turns, so it comes in to the beach, bends round a point, and is weak behind the land. The foam rides in on the crests one sees, white at the front and torn to lace and streaks behind, and the white line round the whole shore is gone. Everywhere else the sea is as it was. src/arrive.js; WATER.md Part 11; test/arrive.js.

**Why.** The person, 30 Dec 2026, with report #467: *"It's obvious that we need some sort of system for creating a shoreline that has the correct direction and such."* The first map (v11.476) said where the sea can get to. This is the second: when a wave gets there, and from which way. It is on trial here before the world, as they agreed; one constant (`ARR.at: null`) puts it everywhere.

- **When.** Each long wave's least time to every point, over a coarse map of the island's surroundings and a fine one of the shore round the player.
- **How strong.** The energy between a wave's ways is held: weaker where they spread behind a point, stronger where they close on one.
- **The tide** moves it, smoothly: what is shown lies between two solved levels, and the next is ready before the tide is there.
- **This coast is a lee.** The swell comes from behind the land, so the long waves here are 0.40 of what they were and the short ones 0.20. The place is calmer, not only the picture.
- **The foam behind a crest** goes by the seconds since it: whole for the first metre, then holes, then streaks with the water showing through, then nothing at 3 s. In a gale too.
- **One answer for all:** the body and the animals, and the push of a wave on them, the water drawn, the light on it, the fog, the rocks' foam and spray, the run up the beach.

**What it cost.** Against v11.476. What a frame asks of the GPU (test/gpu.js), at the person's spot: the same draws (283), triangles (1.53M), programs and bytes; 3% more uniforms. What a frame costs the graphics process in CPU seconds (software WebGL at 960×540, both trees open and taking turns, eight times three frames, so that the machine's other work does not count): at the person's spot 1.29 s to 1.44, ×1.12, with the foam in it; at the bench's shore, away from the trial, 0.87 to 0.86, no difference found. 

In the browser CI has, a title frame under water, where no map is in use, first went from 20.5 s to 26, and it was the sea's own program: each sum of the waves read the maps for itself, fifteen times over in the vertices and eight in the fragments, and a renderer that runs both sides of an if pays for each. A program reads them once a point now (`ARR_AT`), and v11.476's own shoreline, which stood five times in the vertices, stands once; the fog on the surface no longer asks how high the waves are, for its ray is never cut there and the answer was thrown away. CPU seconds a title frame there, main before v11.476, v11.476, and this:

| view | before v11.476 | v11.476 | this |
|---|---|---|---|
| 0, under water | 17.3–20.1 | 19.7–22.1 | 19.7–20.0 |
| 0, the sea's surface alone | 2.6 | 3.2 | 2.6 |
| 1 | 1.8–2.0 | 1.9–2.0 | 1.8 |
| 2 | 26.4–29.1 | 26.7–39.7 | 28.6–31.8 |
| 3 | 3.8–4.4 | 3.9–4.4 | 3.9 |
| 4, dusk | 3.9–4.3 | 5.0–5.2 | 4.4 |

In view 0 the three were also run one after another: 19.5–20.1, 20.5–20.7, 19.7–20.0. View 2 tells nothing either way: two runs of the same build are up to 13 s apart there with the machine's load. Views 1, 3 and 4 are one frame each for this. The picture is the same to the pixel in five looks (the person's spot from three heights, under water too, and the bench's shore from two) with the sea's old programs and its new ones on one frozen frame, on the low tier; on the high, the vertices' heights and the foam's and the light's sums are the same numbers when both texts are run at 15,000 and 5,000 points of the test's made coast. A real card's gain was not measured. The sea now has nine texture reads a pixel, and the fog's text in every material is a fifth longer (24.1k to 28.6k characters). The maps are found in slices, two a frame, the dearest about 1.4 ms; a whole new sea is about 340 of them, 150 to 175 ms in all, and one more level of the tide about 90, each half minute at the tide's fastest. Asking the water's height at a point (`waveH`) goes from 1.60 µs to 1.7 off the trial and 2.0 on it. The texture is 4.2 MB, sent only where there is a map.

**Checked.** test/arrive.js, new, on both tiers: the solver against Snell's law on a plane beach; on a made coast with a cape, the four long waves at 13° to straight up the beach where they were at 33°, and 0.71 of the open sea's height behind the cape against 0.95 on the side they come to; no jump as the tide goes through eleven levels, as it turns, or as the player walks on to the next map; no wet place cut off by a run; the light on the water's own slope; the shaders' sums the physics'; the foam thinner and less white by its age, run in single floats at the coast itself. Broken on purpose five ways, it says so each time. Beside it, on this code and both tiers: reach, rockfoam, sea, seahue, physics, steer, fly, block, cells, types, lint; ledger and census; and before the last change to the sums (two sines made one) whirl and creative. test/horizon.js passes on the high tier and has v11.476's four failures on the low. No if in a shader that Windows would run both ways (test/flatten.js). Looked at: the person's own view before and after at two tides, eight frames of it a second apart, from 260 and 500 m, from a metre over the water at the edge, and the foam close to in the trades and in a gale.

**Unseen, ask in this order:** whether the crests read as waves coming in while they move, which eight stills a second apart suggest and do not prove; whether the calm is right for this coast or too much; from a height, the calm water as a disc 420 m round the player with the old sea past it; frame time on the person's own machine.
