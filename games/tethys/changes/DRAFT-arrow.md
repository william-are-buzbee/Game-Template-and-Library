## v11.NNN — The arrow is a row of cups (1 January 2027)

**Now:** the arrow has a body of its own. Behind a collar stand three stiff cups, each a few centimetres inside the one ahead of it, and they slide in and out of one another: drawn out the trunk fills, pulled in it throws the water out behind. That is its skeleton and its pump at once, and there is no rod in it. The head stands in the collar with eight black eyes round it and a small mouth of six blades in the snout's own end. It has two arms with an elbow, folded under the collar, each ending in a clasp of two toothed leaves, and four short arms about the mouth. creatures_spec.js `CUP`, core `cups`; mouth `blades`, arms `catch`, limb `finger`; arms.js `CATCH`; physics.js `elbow`, `clasp`.

**Why.** The person, 31 Dec 2026: *"Make ringmouths look less like squids and more like a unique, adaptive underwater species"*, *"Ringmouths will have no gladius- another structure instead"*, *"mouth parts that don't cover their eyes"*, *"The fins will not look too much like Earth fins"*. Ten drawings in three rounds; of the last: *"H2 for sure"* (1 Jan 2027).

**What it was.** A squid: a pointed tube with a rod, eight arms in a ring about a beak, three square fins at its tail.

**How it moves.** The cups go on the body's own beat, in over a fifth of it and out over the rest: hardly at rest, the whole way at a swim, at once on the player's squeeze. Each is a mesh of its own that is moved and never rebuilt; the gap between two is painted dark and keeps its width, since a cup only slides along the one it is in. The arms' links keep their length and the elbow bends one way. Folded, they go with the body and its turning. After a prey they go out, each from its own side with the clasp open, shut on it, and fold out to the sides as it is brought to the mouth, where the short arms hold it.

**How big.** 1.8 m over all with its arms folded and 80 kg, a big Humboldt squid's; the squid was 1.8 m long and 210 kg, and the new body's first size 2.2 m. The person, 1 Jan 2027: *"I would be open to the new arrow being smaller- it seems a bit oversized itself for a small prey hunter."*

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

**The catch.** Two arms are a hold, and one is enough on what it can swallow whole (combat.js `LAND`). While its arms are being drawn it has a prey by its clasps or at its very nose: by reach alone the prey died short of two open arms. It hunts the darter, the flicker, the sifter and a young scuttle; the grown scuttle is twice its weight now and off the list (`young`). Of sixteen hunts each it gets sixteen, as the squid did, in about 1.7 s for 1.3.

**What takes it.** At 80 kg the hose and the hook can swallow it whole too, which they could not at 210. The player gulps what is under 20 kg; it was 52.

**An arm lost.** It leaves one of the two when it is about to be subdued and never the other; it hunts with one meanwhile, and the other is back in five days, the upper arm first. **Saving and loading gave such an arm back at once**: save.js kept two arms of any body. It counts by the body now.

**Limp, and eaten.** Dead, the arms hang open and the cups slide out. What feeds on it takes the last cup first, then the next, the head last, and each cut is closed.

**The mouth's short arms at great speed.** A body still gaining speed at 200 m/s left them behind it and they were drawn out by 18%. A mouth's own arms take the body's whole change now, above 24 m/s; that goes for every mouth's petals.

**The camera** goes by the body's trunk where it is under 1.54 m (player.js `camBody`), so that a smaller animal fills as much of the picture. First person sits clear of the snout.

**Old saves.** A founder saved as the squid opens as the squid: its body is in the save.

**What did not change.** The other 42 kinds are the same face for face in two poses, and by the calculator.

**Tests.** `test/arrow.js`, new: the body and its cups, the squeeze, the arms at rest and at a prey (links that keep their length, an elbow that bends one way, both clasps on the skin), one arm lost, saved, loaded and grown back, and a save from before. Changed to ask the same of the new body: TESTS

COST
