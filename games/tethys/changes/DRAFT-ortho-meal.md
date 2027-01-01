## v11.NNN — an arrow is food to an ortho (31 December 2026)

**Now:** a pack that meets something too small to hurt it does not weigh it up. One of them comes close with its arms shut, as before, and then they mean it: no feint, and turning to face one does not stop it. Swim straight at them and all three still scatter, but only out of your sight; they are back in under half a minute, sooner the second time, and by the third they stand. What a rush buys is the time to get to cover. One by itself takes you too. src/orthos.js (`MEAL`).

**Why.** The person, 31 Dec 2026, on v11.493, played as an arrow: *"it was really cool but I think the question is more in it's level of confidence. I am a tiny unarmored creature it can just grab, so it should honestly just attack me on sight or after observing me closer. I am food to it. But if I were an ortho, I'd totally get the three backing off if I ran at them. Even if I was smaller than all three were individually."* The mistake was v11.493's: every hunter reads the risk in what it meets (`riskOf`), which calls an arrow's 210 kg against 6 tonnes no risk at all, and the pack never asked. It was as careful of an arrow as of a nine-tonne grazer.

**From the first moment one could be seen to the first bite**, a pack of three, hungry (0.7), an arrow in 50 m of water after dark, before and after:

| the arrow | v11.493 | now |
|---|---|---|
| does nothing | 24 to 27 s | 15 to 16 s |
| turns to face each as it comes | never, in 6 of 6 | 15 to 16 s |
| swims away at 4 m/s, the pack behind it | 23 to 25 s | 6 s |
| swims away at its best, 6.3 m/s | 29 to 32 s | 7 s |
| swims at them again and again at 4 m/s | never: they leave for good | about 70 s: they scatter twice, 2 s after they come, and are back after 25 to 30 s, then 12 to 15 |
| swims through them and on at its best | 27 to 28 s | about 50 s: that is a rush |
| meets one by itself, does nothing | never: it only looks | 9 to 10 s |
| goes up into the light once they come | free | free, 4 of 4 |

A bite is a hold, not the end: ink still frees an arrow.

**What has not changed.** What could hurt them is hunted as in v11.493, look, feint, nerve and all, and so is a player of half an ortho's weight. The light, the shallows and thick weed save an arrow as before. One meeting a night. They do not hunt an arrow when they are fed; hungry at a third is enough.

**The test's swimmer was too fast.** test/orthos.js moved the player by hand and let the sim move it as well, so "4 m/s" went at 7.4, faster than any arrow. Put right, for v11.493's checks too, all of which still hold; every figure above is at the true speed.

**MINDS.md** is new: a plan, to be marked up, for how all the animals think. One architecture of seven dials, where each clade starts, and how far and why each species has moved from it (the person: *"not all hingeshells are dumb, not all slowbloods are reactionless, not all ringmouths are intelligent or aware"*). Nothing of it is built but this.

**What it cost.** nothing that shows. Three hungry orthos about a body half their weight, the middle of the steps' times, old and new by turns, three runs each: 0.21, 0.21, 0.21 ms before, 0.21, 0.21, 0.22 after. Nothing new is drawn.

**Checked.** test/orthos.js on both tiers, with eight new checks for an arrow; arms, rest (both tiers), simrand, step, senses, live, census, combat, eating, types and lint. One hunt of an arrow that does nothing was filmed in the page and looked at from its own eyes: a dark disc that grows for twelve seconds to 12 m off, then another comes in from the side, 1.5 s from its start to the hold.

**Unseen.** Whether 15 s is long enough to be afraid in and short enough to believe. Whether seven seconds from behind, with no look first, is fair: it is what a pack that comes on an arrow already swimming away does. Whether a player finds out that a rush is for getting to cover.
