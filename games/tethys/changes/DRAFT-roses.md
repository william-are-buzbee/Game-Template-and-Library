## v11.NNN — The old roses (31 December 2026)

**Now:** the cabbage rose also grows large. A grown one is 1.6 to 3 m across; a rare old one is 5 to 8 m, with a second collar over the first, a dark heart, and a dark hollow under its leaves that a diver's head goes into all the way round. They stand where the light is going, from 10 m down, in the green water of every reef: in the first bay 9 old and 29 grown. An old one has its grown young about it and its buds at its feet, all of one colour, and the small roses stop in a ring round it. Nothing else that is large has moved. src/cabbage.js; CORAL.md "The old roses".

**Why.** The person, 31 Dec 2026, of v11.473: *"473, WOW i love the look of those. Fantastic change, maybe we should even make some that are larger than that. It's such a cool shape, I really enjoy it. Was not expecting it to look so good"*.

**The rule.** It asks how green the water is, how deep, how well a reef does there and how long it has stood, and how wide a gap there is; it does not ask where the first bay is. By area:

| reef | old, a km² | grown, a km² |
|---|---|---|
| the first bay | 46 | 148 |
| west (-20550, 7950) | 24 | 140 |
| east (-14850, 12150) | 32 | 201 |
| south (-15450, 24150) | 38 | 274 |
| two smaller ones, (-4050, 13650) and (-1650, 12150) | 14 and 16 | 66 and 64 |
| the second bay, and other clear water | 0 | 0 |

**The small ones are in the first bay alone as yet.** So on the other reefs an old one stands with its own young and buds and without a field of small roses round it. Tried on a merged copy with the branch that lets them out (claude/tethys-small-life-world, dce5cf58): the two fit, and `test/clip.js` finds nothing growing through a rose in the first bay or at the green island's barrier, the two of its five places that have any.

**The older rose, kind 8,** the one of thin plates curled round one another (v11.445), stays. It keeps to clear water and this one to green, so they are never seen together.

**Tried and left:** the small one made large as it is (rounded: a stump); low and wide with young cups on it; a tall cup in a small skirt; every leaf a piece of its own (gaps, like broken slabs; no longer the same animal); two collars under a tall plain cup (a pagoda).

**Thinning the small ones on the deep floor: tried and left out.** Under 18 m their patches were drawn together round the large roses, in the same colour, with ground between; nearly all that went stood below 24 m. A first try took a quarter of the bay's patches away and hardly showed from the deep floor; a stronger one took a third, and was counted, not looked at. The small-life branch now has a rule of its own for where the cover lies in patches, and two rules for one thing would be one too many.

**Found on the way.**

- `test/clip.js` lists the big shapes among what it holds against everything else, but the blocks were off when it asked, so it never had any. They are on now. The version before passes it so too. On the small-life branch, which looks at four more places, it then fails at one that has no roses, the great platform's flat: 106 of 1,050 young touch something there, and the limit is a tenth. That is for that branch to settle.
- The buds' feet were flat at first, and on a slope 21 of 316 had one side in the air, by up to 0.55 m. Each corner of a foot now goes down to its own ground, and the test looks at every bud.

**What gave way in the first bay** to make room, before and after: pieces of small roses 1,339 and 1,278, caps 1,750 and 1,702, plates of the skin 1,446 and 1,441, the young 783 and 760, the shelves on the walls 716 and 698, animals 340 and 339.

**What it cost.** A cell round the first bay takes as long to make as before (0.83 s of processor time, the middle of five runs each, by turns). East of it, where nothing was before, it takes 0.07 to 0.09 s more, about 13%; nearly all of that is finding the gaps, done ahead a square of 28 m at a time, and no single step is longer than before. An old rose is made in half a millisecond and a grown one in a quarter. What a frame asks of the GPU (`test/gpu.js`, the version before and this): at the person's spot 262 draws both, 1.26M triangles and 1.29M; at an old one in the west 446 draws both, 1.66M and 1.70M; as many shader switches as before, and nothing compiled at first sight. The load sends 64.6 MB of shapes where it sent 60.4.

**Checked:** new `test/cabbage.js`, on both tiers; the version before fails it. `coral`, `young`, `small`, `block`, `great`, `forms`, `hue`, `rim`, `stack`, `canyon` on both tiers, `clip`, `lint`, `types`. The big shapes' places are the same before and after (blocks, lips, stacks, half-grown, large animals). Looked at: the person's spot, an old one from 40 m, 10 m, above and under its leaves, two on slopes, two on the deep floor, and others outside the bay.

**Unseen, ask in this order:** the person's spot, `at(-18846,-9.7,9554,-0.21,-0.38,34)`, where an old one now stands by the sand; an old one close, `at(-18689.7,-11.9,9604.8,1.05,-0.28,34)`; two on slopes, `at(-18618.7,-16.7,9547.2,2.09,-0.28,34)` and `at(-18598.2,-26.3,9593.6,1.05,-0.35,34)`; one 8 m across in the west, `at(-20819.8,-26.2,7703.7,0.52,-0.31,34)`. Whether there are enough of them or too many, and whether any should be larger still.
