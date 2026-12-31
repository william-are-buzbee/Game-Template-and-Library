## v11.NNN — every part belongs to a body (31 December 2026)

**Now:** no animal has a part hung on nothing: arms, tails, legs, eyes, beaks and necks are on the body, still and moving, and no body is an open tube. `creatures_spec.js` `seatParts` and the new `seatRoots`, `neck`, `G.pit`; the scuttle, the wedge and the lurker stand on the ground (`clear`). `test/joints.js` holds it on both tiers. Sizes, masses, speeds and colours are as they were. Next: one eye for every animal.

The person, December 2026: *"Go through each of the animals and find the ones with nonsensical geometry- the little blue guys with shells have legs attached to nothing, the arrow has nonsense geometry."*

**Measured first.** `test/joints.js` builds every kind as the game does and asks, in triangles, whether each piece touches the body or something that touches it. On v11.471's tree it finds 170 of 314 bodies at fault: the rasp's arms start 29 cm off a body 62 cm long, the lurker stands 53 cm over the ground.

**The causes, not the cases.**
- **The seat left the arms out, and had a reason.** v11.251's seat pulls loose parts on to the body when it is built. An arm's hook writes every point of it anew each frame, so a move at the build was gone at the first pose. Now the build finds each arm's root a place, and `seatRoots` puts it there after every pose. A ring's root used to swing round the ring's middle, off the skin and back; it is a place on the body now.
- **What moves cannot hold what does not.** The flicker's eyes hung on its shell, which opens. The ridge's last spines hung on its tail.
- **"Touching" was a share of the length**: on a 17 m body, 10 cm. It is at most 2 cm (`SEAT.near`).
- **The ringmouths' head was placed for one size.** The beak, eyes and arms of a mantle stood at fixed distances ahead, right for a head of 0.6; the arrow's is 0.25. They go by the head's radius.
- **Solids side by side.** A trunk's plates have joints between them, its head, snout and tail had none: `neck` puts one where two do not meet. The same for a shield and for the tread's arches.
- **Open tubes.** A body turned from a profile that ends off its axis has no front, and a back face is not drawn: the water showed through the stone, the hoop, the darter and the glim. `G.pit` is the throat. The mouths' rings of plates and the beaks are cups for the same cause. From behind one saw into all eight of the tread's arches.
- **A petal in two pieces.** At rest a slowblood's petals were posed at their full length and drawn at the shorter one the simulation holds them to, so a far one had 11 cm of water in each. Both are the shorter one now, which is what was seen near.
- **Legs turned about the body's middle** went in and out of its side. A walker's legs swing at their hips (`legSwing`). The picker's fan was the wrong way round: its front leg's foot stood behind the hindmost's, and all eight crossed.
- **The ground.** The scuttle, the wedge and the lurker stood 22, 24 and 53 cm over it, at 0.35 × their size like an animal with legs that long.

**An appendage put down off the body** (its numbers written, or bred) goes to the nearest of it, its aim as given. One the hand puts on the skin stays to the micrometre, as since v11.256. `test/creator.js` said an appendage stands wherever its numbers say, 5 m up included; it now says that of one on the body.

**What it cost.** Nothing that shows. Triangles, all 43 kinds together: 51,436 to 51,798 (the tread 96 more, a trunk 12, most none); draws the same. Building every kind again from its tape: ×1.01. A frame at the forest's shelf with 1,122 creatures: 1.512 to 1.509 ms (test/bench_creatures.js, three rounds, a shared machine). What a frame asks of the GPU at the ten places of test/gpu.js: every count within 10% of the record, 91 of 120 the same.

**Checked.** test/joints.js on both tiers, and it fails on main. Every number `derive` gives (mass, speed, acceleration, turn, reach) is the same for every kind. Green: creator, seat, registry, spine, fins, young, combat, hold, hingeshells, ringmouths, slowbloods, plumb, drifters, great, measures, variety, clip, hoop, senses, anim, simrand, farlod, types, lint, block. Looked at: twelve of them in the bestiary, before and after, and twenty close.

**Unseen, ask in this order.**
1. The stone's front is a red-brown maw with its mouth at the bottom. The colour is its own mouth's, but it was not seen before.
2. The scuttle and the wedge walk lower. Do they sink in where the ground is rough?
3. The scuttle in the sand by day: it goes to 0.3 of its height over the ground, which is now 2 cm, so it lies on the sand more than in it. It hovered 5 cm over it before. (`REST.bury`, creatures_ai.js.)
