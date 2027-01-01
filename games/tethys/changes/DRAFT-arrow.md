## v11.NNN — The arrow is a row of cups (1 January 2027)

**Now:** the arrow has a body of its own. Behind a collar stand three stiff cups, each a few centimetres inside the one ahead of it, and they slide in and out of one another: drawn out the trunk fills, pulled in it throws the water out behind. That is its skeleton and its pump at once, and there is no rod in it. The head stands in the collar with eight black eyes round it and a small mouth of six blades in the snout's own end. It has two arms with an elbow, folded under the collar, each ending in a clasp of two toothed leaves, and four short arms about the mouth. creatures_spec.js `CUP`, core `cups`; mouth `blades`, arms `catch`, limb `finger`; arms.js `CATCH`; physics.js `elbow`, `clasp`.

**Why.** The person, 31 Dec 2026: *"Make ringmouths look less like squids and more like a unique, adaptive underwater species"*, *"Ringmouths will have no gladius- another structure instead"*, *"mouth parts that don't cover their eyes"*, *"The fins will not look too much like Earth fins"*. Ten drawings in three rounds; of the last: *"H2 for sure"* (1 Jan 2027).

**What it was.** A squid: a pointed tube with a rod, eight arms in a ring about a beak, three square fins at its tail.

**How it moves.** The cups go on the body's own beat, in over a fifth of it and out over the rest: hardly at rest, the whole way at a swim, at once on the player's squeeze. Each is a mesh of its own that is moved and never rebuilt; the gap between two is painted dark and keeps its width, since a cup only slides along the one it is in. The arms' links keep their length and the elbow bends one way. Folded, they go with the body and its turning. After a prey they go out, each from its own side with the clasp open, shut on it, and fold out to the sides as it is brought to the mouth, where the short arms hold it.

**How big.** 1.8 m over all with its arms folded and 80 kg; the squid was 1.8 m long and 210 kg, and the new body's first size 2.2 m. The person, 1 Jan 2027: *"I would be open to the new arrow being smaller- it seems a bit oversized itself for a small prey hunter."*

**From afar** it is built once more with fewer faces (`far`): no eyes, no teeth, fewer rings. Every other animal's far body is its near one whole, as it was.

| | the squid | now |
|---|---|---|
| faces near / far | 753 / 753 | 1,000 / 589 |
| draws | 5 | 6 |
| mass | 210 kg | 80 kg |
| speed, acceleration, turn | 6.3, 4.3, 7.5 | 5.4, 3.6, 8.0 |
| the squeeze's kick | 7.8 | 6.6 |
| reach | 1.4 m | 1.8 m |
| `DEFS` size, reach, detect, food | 1.0, 0.9, 14, 24 | 0.9, 1.05, 12, 12 |
| the camera behind the player's | 3.8 m | 3.1 m |

**The catch.** Its arms go out as much sooner as the prey comes on faster (`CATCH.ahead`). Two of them are a hold, and one is enough on what it can swallow whole (combat.js `LAND`); the other shuts on it too as it is drawn in. What it has a prey by is its clasps, or its very nose: by reach alone the prey died short of two open arms. **A small fish is brought to the mouth and eaten there**, about half a second later, once both clasps are on it, yours too: a click sends both arms out for it, and a second click has it at once. What you hold no longer stops you: its tail, at your mouth, had you dead in the water (creatures_ai.js). And it keeps the way it lay when it was taken, as in a drawn weapon: awake, it turned end for end in the clasps and was drawn into the head, and the hands came home over the brow. At 35 cm a darter was past the head before an arm was out, and was swallowed from beside it while the arms struck out at nothing. Now both clasps are on 120 of 120. After a meal the hands fold home from where they are. It hunts the darter, the flicker, the sifter and a young scuttle; the grown scuttle is 590 kg, seven times its weight, and off the list (`young`). Of sixteen hunts each, on fish of their new sizes, it gets sixteen, as the squid did, in about 1.9 s for 1.3.

**The bite.** Six hard blades round the throat, driven as a beak is and as sharp, and their points take out 1.3 times the ring they stand in, where a beak takes out its own (combat.js, the edge `blades`). One of its own kind, held, it still kills in a second; with a beak's edge it took 23.4. What it has lost is force, with its weight: a little over half the squid's on a large body. The squid's bite got through a ridge's hide and a basker's, just; this one does not (0.75 and 0.93 of what it takes, for 1.42 and 1.77).

**What takes it.** At 80 kg the hose and the hook can swallow it whole too, which they could not at 210. Of 48 chases each, a hose has it dead in 5.8 s for 7.7 and an eel in 2.4 for 2.8; the ridge, the hood, the lash and the plumb are as they were. The player gulps what is under 20 kg; it was 52. Of everything in the sea that takes one animal off its plate, the picker: 35 kg in a shell, which the squid took whole and this one can hold and not hurt. At the size it is to have (9.4 kg, BODIES.md) it goes down whole again.

**An arm lost.** It leaves one of the two when it is about to be subdued and never the other; it hunts with one meanwhile, and the other is back in five days, the upper arm first. **Saving and loading gave such an arm back at once**: save.js kept two arms of any body. It counts by the body now.

**Limp, and eaten.** Dead, the arms hang open and the cups slide out. What feeds on it takes the last cup first, then the next, the head last, and each cut is closed.

**The mouth's short arms at great speed.** A body still gaining speed at 200 m/s left them behind it and they were drawn out by 18%. A mouth's own arms take the body's whole change now, above 24 m/s; that goes for every mouth's petals.

**The camera** goes by the body's trunk where it is under 1.54 m (player.js `camBody`), so that a smaller animal fills as much of the picture. First person sits clear of the snout.

**Old saves.** A founder saved as the squid opens as the squid: its body is in the save.

**What did not change.** The other 42 kinds are the same face for face in two poses, and by the calculator.

**Taken from the eel's branch**, whose note has them: a grazer shuts its mouth when it is at its food, and an animal stopped short of its den has its den where it lies. On the low tier `test/grazing.js` passed in three draws of ten without the first, here and in the version before.

**Tests.** `test/arrow.js`, new: the body and its cups, the squeeze, the arms at rest and at a prey (links that keep their length, an elbow that bends one way, both clasps on the skin), one arm lost, saved, loaded and grown back, and a save from before. Changed to ask the same of the new body:

- `eyes.js`: an eye is 0.032 of the body's length at least; the arrow's are 0.028, for it alone and with the reason beside it: eight of them, drawn so, and picked so.
- `arms.js`: each scene where one animal takes another has random numbers of its own, so that what one does cannot move the next; the limits for arms wound round the arrow go by its girth, 0.19 m for 0.26; and they are looked at six steps later on so thin a prey. How fast an arm goes is counted less what the body's turning takes it along by, which is what it is held to.
- `weapons.js`: the arrow on a barb that is not thrown off by a hard turn is the old one of 210 kg, kept in `test/oldarrow.js`. It was never the turn: the old body was thrown because the test's stand-in hull had no faces, and the water stopped it at once. With its real hull neither is thrown.
- `player.js`: what has been seen is forgotten in both the places it is kept before the founders' list is asked for; whether a hose had swum by before was the draw's.
- `player.js`, `plumb.js`, `ringmouths.js`: the new numbers. The dive is driven for six seconds for four, which also has the coilshell come to the line it is asked to stop at (it had not); the pack's prey stands three metres past what an arrow takes on at sight.
- `eating.js`, `hingeshells.js`: two checks that went by what had been drawn before them. The surf's wave has a time and a stream of its own and five animals for one. The scuttle that walks out onto the sand is asked six times for once, and half of them at the least: it is out within 90 s in six draws of ten, in the version before too.
- `creator.js`: the arms as single pieces are asked of the squid as well, which is a save's body still.

**Cost**, against the version before, on a crowded machine:

| | before | now | |
|---|---|---|---|
| eight arrows near and swimming, ms of CPU a frame, the mean of eight runs' best (against the small fish's version) | 0.66 | 0.79 | ×1.21 (×1.14 by the runs' quarter; 0.02 ms an arrow) |
| the same eight at a school of darters (against the same) | 0.53 | 0.62 | ×1.17 |
| creatures' work a frame at the forest, ms | 1.484 | 1.430 | ×0.96 |
| every kind's build, again, ms | 5.8 | 6.1 | ×1.05 (the arrow 0.11 to 0.17) |
| a cell at the forest, the atoll, the platform, ms | 164, 130, 72 | 172, 136, 74 | ×1.05, ×1.05, ×1.03 |
| what the GPU is asked at ten places (from here, against the small fish's version): draws, triangles | 224, 1.70M at the forest | 226, 1.71M | within 7% at all ten |
| sent to its buffers a frame, no other animals counted | 57 to 119 KB | 66 to 128 KB | ×1.07 to ×1.15 |

The first two and the last are worse by more than a tenth. The last is 8.8 KB a frame for an arrow close by, yours included, whose two jointed arms and four short ones have 1,230 corners to send where eight plain arms had 864. `test/gpu.json` is counted again for it.
