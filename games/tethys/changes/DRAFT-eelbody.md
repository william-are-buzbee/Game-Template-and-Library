## v11.NNN — the eel is a new animal (1 January 2027)

**Now:** the eel is a chain of bony links in one skin, slate with pale edges, with a face drawn out to a point, eyes you hardly find, and three lashes for a tail. It swims with the whole of its body and turns about its own middle. By day it lies folded in a gap among the rocks with its face at the door, takes what swims past, and goes back in backward. `src/longback.js`; test/bend.js, test/rest.js.

**Why.** The person, on the list of 31 Dec 2026: *"make it look less like a complete earth rip-off and consider that it needs to have unguiliform swimming … in order to be effective at turning in that environment"*. Of the three mock-ups: *"the links is good but … I'd rather they all have a similar face to the corkscrew … the almost invisible eyes and pointy rather than meaty head is so creepy"*. Of the second sheet: *"The eels look incredibly gross and I really love seeing how the burrow and how they turn"*. And of its size: *"That proposed size change looks good to me."*

- **The body.** Fourteen links, each a ring of three plates whose hind edge rides over the next. One skin runs under them from face to tail, so that no bend opens a gap. The mouth opens out of the point.
- **Its size.** 7.0 m and 0.78 t, where it was 9.1 m and 2.65 t. The oldest are 10.5 m. By the game's rule for a smaller one of a kind it sees 13 m (17) and its bite does 9 (16).
- **It swims** at 6.8 m/s, where the longer one made 7.6, and turns at 4.57 rad/s (3.18). Its body follows the way its head went, so that in a turn it lies along the curve; it can lie in a ring 1.1 m across the middle.
- **It can be hit all along its body**, not only at the head: eight capsules follow the links.
- **The hole.** At its hours of rest it looks within 24 m, and then within 36 m, for a gap: among boulders, between a rock and a bank, under a ledge or a reef's plate, on ground that is near enough level and stays under water at the lowest tide. It comes to the door, goes out past it, and backs in, tail first, in a ring with its face out and its three lashes spread on the ground. If nothing stands near it lies in its ring on the open floor, and where the ground is too steep for that it lies stretched out where it is, as it used to.
- **From there it hunts.** What passes within about 3 m of its door it lunges at, its tail still in, and goes no further out than its lashes let it. What it has hold of it draws in backward. Small prey dies at the touch, so what you will see drawn in is the larger kind, and you.
- **At dusk** it comes out straight by its door and its body follows along its own folds.
- **Your old eel** in a save becomes the new one, whole, with its years, its line and its name. One whose body you had changed yourself stays as you made it.

**What the size moves.** It is a third of the animal it was: 30 units of food where it was 64, it needs a little over half as much in a day, and it breeds and grows a little faster. The great and the plumb eat it as they did, the plumb now without risk. The carcass of the largest no longer lasts as a fall. What it eats, where it lives and how many a place will hold have not been changed, and nothing new hunts it. In the ledger's model (test/census.js) there are as many eels as before, within 1 in 100 over its first 18 days, and about 2 in 100 fewer of the great and the plumb, which get less from each.

**What it costs.**

| | before | now |
|---|---|---|
| faces, near | 748 | 1,151 |
| faces, far | 748 | 121 |
| twenty eels near you, swimming: all animals' step, ms | 2.53 | 2.65 |
| the same by day, the eels at rest | 1.96 | 1.94 |
| the first eel of a look built, ms | 12 | 23 |
| each one after it | 0.15 | 0.28 |

The steps are processor time in Node, the median of three runs of each, taken in turns on a busy machine; the runs of one version differ by more than the two versions do. Looking for a hole takes 0.3 ms, once a day for each eel, 2 ms for one in ten, and 9 ms at the worst of 76. An eel first seen asleep far off costs 1.4 ms once for its look.

What a frame asks of the GPU, counted again at the ten kept places (test/gpu.json), is as it was: the same at five of them, one draw more at the canopy, 5 to 21 fewer at the other four, by which animals happen to be near; the triangles within a tenth of a percent.

**Put right on the way.** A body of this kind laid against a rock was thrown about by its own joints, its tail at up to 40 m/s; no part of it now goes faster than 8 m/s past the way it swims. Two more were not the eel's, and its coming only moved the draws that showed them. An animal stopped on the way to its den by a rock lay down short of it (v11.481) and kept the den it could not get to, so it slept uncovered: where it lies with something beside it is its den from now on. And a plough at its furrow began to sway its head part of the way over, 1.5° in one step (v11.497): it comes into it.

**Tests changed.** test/rest.js: the straight strike is the mean of five; the plough on a slope the mean of five ploughs, each its own draw, with the dip of its feeding taken off (0.2° off the slope); the hole is new. test/weapons.js asks its "one heavier than the striker" of an ortho, the eel being lighter than it was. test/bend.js lays the body in its ring and lets it out. test/player.js reads an old save with an eel in it. test/clock.js puts the darter it should take before its face, where it was beside it: it takes what passes its door. test/eyes.js lets eyes that are placed singly go without a mirror, and no longer lists the eel among the dim's hunters with large ones. test/arms.js asks a spread of 0.2 m of the mouth's arms (0.3): they are 0.6 as long. test/combat.js has the eel's own mass and bite: it gets through a finback's hide only with the shake, and bleeds it out in 22 s (14). test/creator.js counts 11 mouths as pieces (12). test/hingeshells.js asks for the den the lash has lain down in, not the first it thought of.

**Checked.** Passing with it, on both tiers where the suite has both: bend, rest, clock, weapons, combat, arms, player, eating, orthos, joints, eyes, steer, live, smoke, grazing, fly; and on the high tier hold, creative, creator, registry, slowbloods, ringmouths, senses, plumb, great, young, variety, small, farlod, spine, reach, pool, opt, res, simrand, step, census, ledger, records, rec, tier, idle, frames, fins, seat, slots, age, anim, glow, drifters, hoop, plod, cells, probe, origins, whirl, lint and types. Two of them load the world's count by a list of files of their own, and had to be told of `longback.js`: test/census.js and test/ledger.js. One check against the clock fails on this busy machine and failed on the version before: physics' "20 rigged creatures under 4 ms a frame". CI has to say. test/hingeshells.js was run from 8 draws, and the lying down and getting up of test/rest.js from 10. The hole was also run from 7 draws of the world on the low tier and 6 on the high, and held in all of them. Looked at, in the game's page: it at rest among the boulders of the reef and beside a tube sponge with a man of 1.75 m next to it, hunting and biting an arrow, from its own eyes and from behind, in the bestiary and in the lab; no page errors. Left to CI: creative on the low tier, test/above.js, the browser tests, and every test of the land, the sky and the sea.

**Not in it.** The whip and the corkscrew, which are to be other animals of the same kind of body. A true hole: the ground is a surface with no caves in it, so a gap between things that stand on it is the nearest there is.

**Seen and not put right.** In a lunge its tail slides round the ring where a real one would hold still. On ground that rises steeply beside it the end of a swimming tail is pushed up by the bank and can bend sharply there for a moment. It takes 10 to 25 seconds from the hour it tires to lying down.

**Unseen, ask in this order.** Whether you find one by day: look beside a boulder in the lagoon for a ring with a point in the middle. Whether its face frightens as much in the water as on the sheet. Whether the lunge out of the hole is fair, or too quick to see coming.
