## v11.NNN — what eats plants, sand and plankton is seen to (31 December 2026)

**Now:** a grazer goes down to a weed, bites it, and leaves of it hang from its mouth; the ones that walk the sand roll it out in clouds and leave furrows; the plankton feeders catch the specks they eat and bring them to the mouth. EATING.md §4 and §5; `src/grazing.js`, `src/straining.js`; test/grazing.js.

**Why.** The person, 31 Dec 2026: *"Eating is unclear, like what the larger fatter fish are eating, it's needing some kind of visual or something"*; *"This includes filter feeders, no clouds of food can disappear, they must actually get the plankton the way they can and put it in their mouths visually."* The larger fatter fish is the grazer. It drifted about over its food and never touched it.

- **The grazer** picks a weed large enough to see, swims to it and lays its belly down. Its mouth shuts on the leaves, it jerks back with them, the plant leans after it and gives. Leaves of the plant's own colour stand out of its mouth and are drawn in by the next bite; cut ones sink. Three to five bites, a swallow, and on to the next. Each animal keeps its own beat, so a herd looks like a herd eating. Where no weed is near it scrapes the green off the ground and leaves a paler track.
- **On the sand** the tread walks crouched, its row of combs in the mud. Sand rolls out from under its head on both sides and hangs behind it, to be seen from 25 m, and its combs leave their lines side by side for about two minutes. The plough does the same, smaller, with one furrow.
- **On rock** the rasp, the wedge and the cinder scrape, and leave a paler patch. The scuttle and the picker pick at the ground.
- **A bitten weed is shorter**, never under half its height. Weeds, furrows and scrapes stay while you are near and are gone when you have been 75 to 85 m away.
- **Nothing strips a reef.** Only weeds and turf are eaten, never a coral, a crust or the tall forest, and of those about three plants in ten, always the same ones, never below half their height. Twenty grazers kept in one spot for eight minutes bit 2,700 times and swallowed 670 (about 20,000 and 5,000 in an hour). They left 29 of the 77 weeds around them shorter, all within the first three minutes, and it went no further.
- **Plankton feeders.** The food is the cloud that was drawn already. A speck near the net, the combs or the ring is drawn in, caught there, carried to the mouth and gone inside it. A row builds up on the comb's teeth; then that comb folds slowly in to the mouth, comes out clean and starts again, while the other goes on straining. The veil fills its net, shuts it, and opens it empty. The hoop shuts its ring on what has gathered. The cloud thins behind the animal, not all through, and there is always some ahead of it. With no cloud about, the comb keeps its combs folded away.
- **The specks** of a cloud that is being fed in are smaller and many more: it had 75 (41 on the low setting) and has up to 1,100 (370) for as long as somebody near you feeds in it.
- **Small schools** (darter, glim, flicker) snap single specks out of the water.
- **Only near you**: plants and ground within 90 m, plankton within 80 m of the eye. Further off it is numbers, as it was.
- **Nobody's food changes.** The grazers and sand eaters have no food in the rules and still have none. The cloud loses to the last figure what it lost before.

**Put right on the way.**
- Dust thrown up from the ground was black; it is the ground's own colour now.
- A strand of drifting snow could take the first speck of a cloud with it, and that speck jumped tens of metres. It happened every three seconds or so.
- On the low setting two of every three specks of a cloud were not in it: 82 of 250 were, now all are.
- A grazer pushed the weeds aside as it came, as every body does, and so bent its own food away from its mouth.

**What it costs.** Measured before and after on this shared machine, three runs of each, the fastest tenth; processor time.

| | before | now |
|---|---|---|
| a step of the open world, 1,130 animals | 2.3 to 2.8 ms | 2.3 to 2.9 ms, no difference to be told |
| a step with twenty grazers feeding beside you | 0.65 to 0.80 ms | 0.73 to 0.95 ms, about 0.1 ms more |
| the drifting snow and plankton, a frame, nothing feeding | 0.13 to 0.17 ms | 0.14 to 0.16 ms, the same |
| the same, a veil feeding in a cloud beside you | 0.14 to 0.17 ms | 0.29 to 0.38 ms, about 0.2 ms more |

Of the graphics card, a frame beside the twenty grazers asks 433 draws where it asked 424, and 0.2% more triangles; beside the veil the same draws and a thousand more points. No shader is new and nothing is compiled while you play. What the card itself takes cannot be measured from here.

**Checked.** test/grazing.js is new, on both tiers: 30 of its checks fail on the version before. Passing with it: eating, live and snow's light and food on both tiers; step (the same world at 30, 60 and 144 frames a second), rest, combat, hold, senses, simrand, ledger, census, drifters, glow, falls, plankton, arms, joints, lint and types. test/gpu.js --check finds every count at its ten places within 10% of what is kept. Two checks against the clock fail on this busy machine, and fail on the version before as well: snow's "under 0.6 ms a frame" (0.66 ms now, 0.72 before) and physics' "20 rigged creatures under 4 ms". CI has to say. Looked at: strips of four moments, before and after, of a grazer, a tread, a comb, a veil and twenty grazers, near and from 25 m.

**Not in it.** The mouths' shapes: these are the ones the animals have. The basker is a hunter by the rules, whatever its name says, and does not strain.

**Seen and not put right.** A single grazer at 25 m is small, and its tail in the air says more than the leaf in its mouth. The sand clouds are soft squares when looked at closely, as all the game's dust is, and a speck of plankton that drifts right up to the eye is still a square of up to some 20 dots across. By day the plough, the scuttle and the rasp mostly rest, so they are seldom seen feeding before dusk. What the ram catches is little for its size. The petals round the ridge's mouth still leave dark gaps at the neck when it opens: they bend out from their roots, and that belongs to the mouths' shapes.

**Unseen, ask in this order.** Whether a grazer reads as eating from where you would swim. Whether some three weeds in ten, half to two thirds as tall, is too much or too little of a mark. Whether the veil in a cloud is worth stopping for.
