## v11.NNN — the wound shell, and the gleaner (1 January 2027)

**Now:** the ortho, the plumb and the quill carry a shell with one ridge wound round it, and are drawn again under it. The ortho is 8.5 m long, the plumb 13 and the quill 2.4. A new ringmouth lives on the reefs: the gleaner, 1.4 m and 43 kg, which eats what is left and what has died, in three forms.

The person, 1 January, on the sheet of the arrows: *"the shell looks just insanely good. we need something like that"*; on the shells' own sheet: *"I love the shell and the cousin and I especially love everything that isn't the old ortho and old stuff. I really really enjoy both the plain and rimmed cousins, I think they could both work as variants including ones WITH the spikey arm pieces. I dont even need to see it, I'm sold"*. On the sizes: *"That proposed size change looks good to me."*

| | the old body | now |
|---|---|---|
| ortho | 10.8 m, 6.2 t, 8.9 m/s, mouth 40 cm | 8.5 m, 3.25 t, 9.4 m/s, mouth 32 cm |
| plumb | 20.1 m, 17.3 t, 11.5 m/s, mouth 54 cm | 13 m, 5.1 t, 11.5 m/s, mouth 31 cm |
| quill | 4.7 m, 170 kg, 6.5 m/s, mouth 12 cm | 2.4 m, 33 kg, 5.9 m/s, mouth 6 cm |
| gleaner | | 1.4 m, 43 kg, 3.5 m/s, 5.9 in fright, mouth 7 cm |

**The shell** is one style of the spec's shell part, `wound`, made by its numbers and by no animal's name: how long, how wide at the mouth and the tip, how many turns, how high the ridge and how far it leans, how far the whole tube corkscrews. Under the ridge runs the dark line. The ortho's is a twisted horn, the plumb's nearly straight, the quill's slim. The gleaner's is not wound: three ribs of bone along a soft body (`keels`), with a rim round the back of the head in two of its forms.

**What each part is for.** The ridge stiffens the tube, as a corrugated sheet is stiffer than a flat one, so the shell can be thin and light. The ortho's two long arms shut together are its spear, and how you tell what it means to do (`BEHAVIOUR.md` §3c); the two short thick ones hold what is caught at the mouth, and two fingers turn it. The gleaner picks with two arms and holds on with two, and two small ones feed the mouth; its soft body draws in between the ribs, and the rim stands over the gaps. In the spiked form the two lower ribs run on into long clawed arms.

**The gleaner** (`creatures_defs.js`, the last row of `SPAWN`, so that old saves keep their counts). By day it lies among the rock. From dusk it swims a hand over the ground, and it smells a carcass from 90 m and comes to it. When a hunter is near it stops and draws in, and goes when the hunter is close. Eels, lurkers and crushers eat it. Half are plain, three in ten rimmed, two in ten spiked. Its word: one who goes over the field after the reapers and takes what they left.

**What they eat, gone over again with the small fish at their new weights.** A ringmouth takes whole what is under 0.12 of its own weight.
- An ortho takes needles, darters and pickers whole and tears at grazers. At 3.25 t it takes an arrow whole too. What a pack hunts goes by its share of an ortho's weight (`MEAL.risk`), not by its kind, so an arrow is food to them at any size.
- A plumb takes darters, needles, flickers, sifters and arrows whole, and tears at hoses, eels, watchers and grazers, as before.
- A quill takes flickers and darters whole, and tears at needles. A needle is 28% of its weight, which is what it was of the old quill's before either was drawn again.

**How the orthos hunt** did not change, but their distances did: where a pack closes its ring, where a feint shuts its arms and how fast it goes round you are in an ortho's own lengths now. In metres, the shorter animal closed early and struck 2 to 5 seconds sooner.

**Where they can be hit.** A capsule could not follow a taper, so there are three along each shell for two, and the head's own. A quill was seen caught where two parts meet and held by the farther one. That hold was right: a claw had shut on each of the two at once, and the check read the pair as one. It asks each claw now, and each is on what it holds.

**The arms** stand no farther than 52° out from straight ahead on any of the three as it turns on prey beside it. `test/arms.js` asks that as an angle, and not only as so much past where they lie at rest, so a later body cannot loosen it by lying flat.

**Plumbs stand by lower walls.** A shorter one needs less water over it, so there are walls it can hang at that the old one could not.

**A stand of quills is not put inside a basalt column.** A cell knew its ground and not the columns on it, and by the column coast five quills hung in the rock. Such a spot is passed over (`ccOn`).

**A body lies on the ground it stopped on.** How high an animal rests was read where its resting place was, and it counts as there from a metre and a half away. So on a slope one in three of them slept over the ground and not on it, most by a few centimetres and a wedge or a watcher by more than half a metre. In a hollow the other thing went wrong, and a lash's nose or tail was up to 0.7 m in the ground. The height is read where the body comes to rest now, and over a hollow it lies as much higher as keeps its nose and its tail 6 cm out (`lieOver`, creatures_ai.js). Of some 330 put down on slopes, 118 hung over the ground by 2 cm or more and 2 do; 15 had an end in it and 3 do. The two lean on a rock, and the three are lashes under one, which holds them down: a lash looks for cover by its girth and not by its length. On flat ground nothing lies higher than it did. A body at rest keeps still, 0.05 mm a step at most over 30 s. One that is pushed as it sleeps is laid again once it is a centimetre from where it lay; to v11.497 it kept the lie of the place it was pushed from, up to 12° off the ground and its nose 0.3 m in it. It is asked while a body settles, 0.3 µs a step, and never of a still one. `test/rest.js` asks for it, and of both ends of a body now (of the nose alone to then, and of a small body half a metre out before it, where it has no nose).

**In the creator** the gleaner's body takes a knot like any other: put one in on its back, and fatten or thin it there (`girth`). The ribs follow.

**What it cost**, processor time, this beside the branch under it, the middle of three runs:

| | before | now |
|---|---|---|
| one body's pose and arms, a step: ortho, plumb, quill | 239, 285, 290 µs | 142, 158, 102 µs |
| the same, a gleaner | | 160 µs |
| a whole step with five orthos about you | 0.46 ms | 0.40 ms |
| a whole step with twenty gleaners at one carcass | | 1.5 ms (twenty scuttles: 0.3) |
| building one: ortho, plumb, quill | 1.7, 2.5, 1.8 ms | 4.1, 4.0, 3.0 ms |
| the same, a gleaner | | 3.4 ms |
| the first of each in a game | 2 to 3 ms | 11, 11, 6, 12 ms |

Fewer arms, so a step is cheaper. A build is dearer because each is built twice, near and far, and the shell has more faces. Twenty gleaners are more than should ever meet: a cell of reef holds two or three. What a frame asks of the GPU (`test/gpu.js`, ten places, against the small fish's tree): draws from 15 fewer (the canopy) to 12 more (the coast), triangles within 0.6 % but for the high view's 4 % more, which was not traced. 8.8 KB more go to buffers a frame at nine of the ten, and that is the arrow's new arms, whose first body this branch stands on and which are in these counts; the forest's 36 KB more were not traced. The load: 40 draws and 0.6 MB of buffers more. All the creatures' work in a frame (`BASE=… node test/frames.js`, best of three, on a busy machine): ×1.04 in the weed and ×1.04 on the reef, with 17 and 15 more animals there.

**From afar** each is built a second time with a third of the faces, as the arrow is.

| | ortho | plumb | quill | gleaner |
|---|---|---|---|---|
| faces near / far | 1,183 / 431 | 1,359 / 549 | 933 / 388 | 1,264 / 398 |

**Old saves.** An ortho, plumb or quill saved in a line or the creator keeps the body it was saved with, old shell and eight arms and all (`test/oldshells.js`). Wild ones are the new kind.

**Tests changed, and why.** None asks less.
- `orthos.js`: what was written in metres for an animal of 8 or 11 m is in its own lengths, the same numbers for the old one.
- `plumb.js`: a body more than 360 m from the player is only moved as far as it is drawn, and the check at 420 m was of that. It is at 300 m.
- `arms.js`: the absolute angle above, added. An ortho's six arms round an arrow stand 0.56 m apart where eight on a longer body stood farther.
- `weapons.js`: a hold is measured for each claw. Of twenty rams, each of another seed, one stays on, before and after: five are asked, and four must throw it.
- `creator.js`: the old rings of eight are asked of the old specs, and the new ones of the new.
- `player.js`: gleaners are edible, and the eel it watches took one of them first: they are moved out of its way like its other food. And the list of species seen is asked with what the run has met set aside: a hose that had swum by was not seen a second time.
- `clock.js`: a resting body's shifts are asked each for itself, a whole step from where the body is. It was how far its spot had gone from the minute's first, which luck could leave short.
- `ringmouths.js`, `spine.js`: the gleaner's row, and the new lengths.
