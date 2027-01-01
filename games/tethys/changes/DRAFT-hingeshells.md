## v11.NNN — the hingeshells in plates (1 January 2027)

**Now (stages 1 to 3 of 4):** all seventeen are drawn again: a shield for a head and a row of stiff arched plates, each lapping the next, and over the scuttle the two rings of leaves the person picked. They are the sickle, the lash and the tread; the six swimmers, the hood, the hose, the relict, the comb, the sifter and the ram; and the eight that walk or sit, the scuttle, the wedge, the plough, the cinder, the trap, the hook, the picker and the flicker. Most are shorter than they were, and nothing on them opens.

The person, 1 January: *"they are just these segmented insectoid like underwater creatures. They are more rigid and have closed circulation and such"*; *"I think the hingeshells need no gimmick … I'd rather it be an original design based on the Tethys art style. Except the scuttle is perfect"*; and on the second sheet: *"I enjoy A for everything except B for the tread. and the lash looks good with or without fins, aka A or B."* And of the six swimmers in the game: *"The slower hunting sounds perfect- I love love love how these new guys look. As long as the prey can't get away, we're good."*

| | the old body | now |
|---|---|---|
| sickle | 12.7 m over all, 30 t, 8.5 m/s, turns 0.7 rad/s | 8.3 m, 6.4 t, 8.6 m/s, 1.3 rad/s |
| lash | 11.4 m, 5.8 t, 7.7 m/s, 1.3 rad/s | 7.9 m, 0.68 t, 7.6 m/s, 2.0 rad/s |
| tread | 17.2 m, 137 t, 0.9 m/s | 17.1 m, 151 t, 0.9 m/s |
| hood | 6.5 m, 1.8 t, 7.1 m/s, 1.8 rad/s | 4.0 m, 1.2 t, 4.8 m/s, 2.3 rad/s |
| hose | 4.5 m, 0.96 t, 6.5 m/s, 2.4 rad/s | 2.4 m, 50 kg, 4.4 m/s, 4.0 rad/s |
| relict | 12.2 m, 8.8 t, 8.6 m/s, 1.1 rad/s | 7.9 m, 4.4 t, 3.8 m/s, 1.7 rad/s |
| comb | 17.9 m, 32 t, 1.8 m/s, 0.7 rad/s | 12.8 m, 4.0 t, 1.7 m/s, 0.9 rad/s |
| sifter | 0.60 m, 2.8 kg, 1.3 m/s | 0.57 m, 1.3 kg, 1.4 m/s |
| ram | 11.0 m, 37 t, 10 m/s, 0.9 rad/s | 6.4 m, 9.2 t, 6.9 m/s, 1.5 rad/s |
| scuttle | 2.0 m, 590 kg, 1.5 m/s about, 2.3 fleeing | 1.2 m, 100 kg, 1.0 and 1.5 m/s |
| wedge | 1.9 m, 610 kg, 1.0 and 1.8 m/s | 0.9 m, 47 kg, 0.6 and 1.1 m/s |
| plough | 3.1 m, 1.9 t, 1.4 and 2.4 m/s | 1.8 m, 230 kg, 1.1 and 1.9 m/s |
| cinder | 2.3 m, 630 kg, 1.6 and 2.8 m/s | 1.2 m, 100 kg, 1.2 and 2.1 m/s |
| trap | 4.8 m, 4.4 t | 3.0 m, 1.0 t |
| hook | 5.5 m leg to leg, 1.1 t, 5.6 m/s | 3.2 m, 220 kg, 4.1 m/s |
| picker | 3.5 m leg to leg, 35 kg, 2.4 and 3.9 m/s | 2.4 m, 20 kg, 2.6 and 4.2 m/s |
| flicker | 0.30 m, 0.24 kg, 0.9 and 1.8 m/s | 0.31 m, 0.33 kg, 0.9 and 1.8 m/s |

**One body for the clade, set by numbers** (`src/plated.js`; the `plated` core in `creatures_spec.js`): an outline, how many plates, how long the shield is, how much smaller each plate is than the last. The tread's is the same thing with fourteen narrow plates and a brow in place of the shield. Each plate is stiff, lies over the front of the next and turns a few degrees on it. That joint is the hinge in the clade's name now. The body bows with its turning, up to 18° from end to end, and its tail goes down a little as it gathers to strike.

**What each part is for.** The sickle's two blades hang folded, swing out flat as it speeds up, draw back and go out straight at what it strikes. It rests on the tips of its paddles with the blades folded under it. The lash trails two whips and flicks them. The tread's eyes are a row in the dark under its brow, and its feet stand still on the ground while they carry it.

**In a fight.** A lighter body has lighter jaws. The sickle takes a finback's tail off in six seconds, where it took half of one; it is a strike and a hold now, not shears. No plate is cut through by anything that hunts here, as before (`COVER_T.plate`). The lash's whips go round a body as thick as a hood's, one from each side (`WPN.whips.hook` 0.3 for 0.22): with shorter whips it swam round a finback without taking hold.

**A place to lie.** A hingeshell that a rock stopped on its way to its den lay down short of it, uncovered (one in 25, the old bodies too). The place it comes to is its den now, if something stands beside it (taken from the eel's branch, `restStep`). And one that is held off the ground between two rocks for four seconds goes and lies somewhere else; it hung there until it slid off (`LIE.hang`). Of 96 put down beside a rock, all 96 lie in their dens.

**The tread's mouth** is under its belly behind the comb, where the old one's was, so that it need not tip its tail into the air to eat.

**The six swimmers, each by what it is for** (stage 2). The hood's shield is the whole of its front, drawn out into two horns behind, and its two claws lie folded under it. The hose carries its mouth on a hose of lapping rings, with a folded arm on each side of it; lying down it holds the hose up, out of the sand. The relict is the hose's old pale relative: a shorter, thicker hose, plates twice as broad that flare over its paddles, no arms, and slower. The comb and the sifter hold two combs out before a light body; the comb rows along with long paddles, and the sifter, no longer than an arm, is one stiff piece. The ram is one thick curved front on a deep body: it has no arms, and it strikes with that. As plain black shapes at 30 m, from the side and from above, no two are alike; the hose and the relict come nearest, as kin should.

**What they kill** is what they killed, more slowly, for they are lighter and slower. At first two let their prey go: a hose lost two darters in eight in a minute, and a hood one rasp. The hose gave up a hunt after eight seconds with no strike begun, though it was coming up on the darter all the time; the eight seconds are counted now from when it last came a metre nearer (`HINGE.gain`). And it swam in strokes and glided between them, which a frightened darter does not: a hose that has gained nothing for a second leaves out the glide (`HINGE.press`). Neither is any faster. The lash's whips were swung a hand's breadth over what they were swung at. Sixteen starts of each now, a minute to each: the hose has the darter and the flicker in 16 of 16, the hood the darter and the scuttle in 16 and the rasp in 15 or 16, the lash the darter, the flicker and the needle in 16, the sickle the needle in 16, the ram the darter and the flicker in 16, the relict the picker in 16. `test/hingeshells.js` asks it from now on.

**Two strikes put right.** The relict's rush lasts 0.75 s, for 0.4, and it turns its face onto what it rushes at while it comes (it passed beside five pickers in six): its front is two metres nearer its middle than it was, and the rush ended half a metre short of its prey. The lash's whips are given as long to come round as they take (`Wpn.K`): since stage 1 they were told to be across in two thirds of that, and the lash caught no flicker and no sifter at all. It catches them all now, in 5.3 and 2.6 s.

**What a body sends.** The joints of a plated body are moved by the processor, and what has moved is sent to the graphics card. A body whose joints have turned by less than a pixel sends nothing; one further off than 15 m is looked at every other frame, one past 40 m every third. A lash asleep sent 19 KB a frame and sends none. A tread sends 104 KB a frame at 8 m (124), 48 at 25 m (121) and 31 at 50 m (124); a lash 14 at 50 m (60). The sifter sends none ever. The far lash's whips end 6 cm thick, a pixel at 40 m, so that they no longer break up. The six swimmers' old boxes turned whole on the graphics card and sent nothing, but each was nine to fifteen pieces to draw. Now each is two to six, and the five that bend send 19 to 26 KB a frame at 8 m, 6 to 13 at 25 m and under 5 at 50 m, and a hood or a hose asleep nothing.

**The eight that walk or sit, each by what it is for** (stage 3). The scuttle is the one the person called perfect: eight broad leaves over eight more, held up on a stalk over a soft body, two scrapers before its mouth and six short legs; frightened, it pulls its body and its legs up under the leaves and the leaves come down. The wedge is low and smooth and clamps flat to the surf's rock. The plough's front is one wedge-shaped shield that turns the sand. The cinder's plates are thick and scabbed with what the vents leave on them. The trap lies in the sand with its back level with it; two small eyes on stalks are over it and two folded claws lie before it, the colour of the sand but for the edge that shuts, which is rust red (the whole of the old one was). The hook lies head down against a face of rock, spread on six long hooked legs, as grey as the rock. The picker is 2.4 m of legs with half a metre of body in the middle of them. The flicker is a glass-clear pip with a tail that flicks: 212 faces near and 111 far, in three pieces, and it sends nothing.

**From its place.** Fish saw the old trap from five metres off, in its sand or not, and kept away from it. Sitting still it is as hard to see now as anything else that is buried, and so is the hook against its rock, until it strikes (`inPlace`). The trap springs: it comes up out of its sand at what passes over it, a metre at the most, shuts, and sinks back into the same hole (`SPRING`). The hook lies on a real face of rock where there is one to lie on, and only hung in the water before (`perchSpot`). Sixteen starts each, what they eat going to and fro past them for a minute: the trap has the needle in 16 (15 the old one) and one of six flickers in 7 (none); the hook has the needle in 11 (3). A darter that has seen either is as good as gone, and was.

**A stomach by its weight.** What a hingeshell eats at a meal went by the cube of its length, and what its eggs cost by its weight, and the plated ones are a good deal lighter for their length: a hose's stomach was a quarter of its weight, a hood's too small ever to lay. It is 8.8% of its weight now, which is what the old hose had (`STOMACH`).

**Buried** is by its own height, feet to back, and no longer by the capsule it is struck on, which for a flat body is not the same thing (`tallOf`).

**Old games** keep their hingeshells: a body saved in an old game takes the new form of its kind (`OLD_BODY` in `src/save.js`).
