## v11.NNN — the water round a rock (30 December 2026)

**Now:** a rock that stands in the water has the shore's foam round it: a torn white line on its own waterline that goes up and down the rock with the swell, wide where the waves strike and thin behind, streaks down the waves from it, and the breaker broken in its lee where it used to be drawn straight through (rockfoam.js). DESIGN "The water round a rock"; test/rockfoam.js.

The person, 30 December, with four pictures: *"When an object like a rock (4th pic) has water around it, there is no foam or reaction or anything. it just goes around it, which looks odd when foam is the norm everywhere else."*

- **Why there was none.** The shore's foam is made from the height of the ground, and a boulder is not ground. Sea stacks are, so they had it.
- **What has it now.** Every boulder and every piece of the big rock kits that the water cuts, out to 360 m, fading over the last 100. Which they are changes with the tide, and the foam with them. Where the rocks are is as it was.
- **It is on the rock's face.** The line is worked from each rock's drawn shape cut at the water's level, in the trough, at the tide and at the crest.
- **The water decides how much.** All of it goes by the height of the waves there: on the open shore, on the side the waves strike, about 0.5 m in a calm, 1.4 in the trades, and a broad torn 1.9 m in a full gale. As each line of surf gets to a rock the foam swells and is thrown back off it. A top the wave has gone over is broken white and not a disc.
- **Spray.** When a crest tops out at a rock near you that stands clear of it, a few small drops go up that side and fall back. In the foam's own white, small and few.
- `shore foam` on the effects list turns it off and on with the shore's, and its strength is the same slider.

**What it cost.** Beside eight boulders at the waterline, each draw timed alone in software WebGL (test/fill.js, the least of 8 frames, on a busy machine), v11.463 against this: the sea's surface 518 → 588 ms, a tenth or so more, where draws this did not touch moved by −7 to +6%; the whole frame 1,975 → 2,086. Away from rocks it is one texture read a pixel, and past 360 m not that. What a frame asks of the GPU at the shore (test/gpu.js) is the same to the draw, triangle and byte: 262 draws, 1.54M triangles, 65 programs linked at the load; 0.3 MB more of textures at the load. The spray is one more draw while any is in the air. The texture is made again in a millisecond or two (measured on a busy machine) and sent, 0.3 MB, about every 18 s as the tide moves at its fastest and every 24 m of swimming. The surface's shader now reads 12 textures; the least any card allows is 16.

**Checked.** Before and after at the same moment from four places on the young shore, in the trades; a calm, a gale, and high tide, when the same rocks are under and have none. test/rockfoam.js, new, on both tiers: every boulder the tide cuts is there and none it does not reach, at three tides; the line is on the drawn rock within a quarter of a metre at more than 99 places in 100, trough to crest; the waves come up the floor; the spray goes up and comes down. From under the water it is in the shader and could not be looked at: the rocks that stand out here stand in two metres or less.

**Unseen, ask in this order:** the motion, which stills do not show: whether the foam breathes or flickers as the waves go by; whether the spray reads as spray or as specks; frame time on the person's own machine.
