## v11.NNN — the hingeshells in plates (1 January 2027)

**Now (stages 1 and 2 of 4):** nine of the seventeen are drawn again: a shield for a head and a row of stiff arched plates, each lapping the next. They are the sickle, the lash and the tread, and the six swimmers: the hood, the hose, the relict, the comb, the sifter and the ram. Most are shorter than they were, and nothing on them opens. The other eight still have the board on the back and come next.

The person, 1 January: *"they are just these segmented insectoid like underwater creatures. They are more rigid and have closed circulation and such"*; *"I think the hingeshells need no gimmick … I'd rather it be an original design based on the Tethys art style. Except the scuttle is perfect"*; and on the second sheet: *"I enjoy A for everything except B for the tread. and the lash looks good with or without fins, aka A or B."*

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

**One body for the clade, set by numbers** (`src/plated.js`; the `plated` core in `creatures_spec.js`): an outline, how many plates, how long the shield is, how much smaller each plate is than the last. The tread's is the same thing with fourteen narrow plates and a brow in place of the shield. Each plate is stiff, lies over the front of the next and turns a few degrees on it. That joint is the hinge in the clade's name now. The body bows with its turning, up to 18° from end to end, and its tail goes down a little as it gathers to strike.

**What each part is for.** The sickle's two blades hang folded, swing out flat as it speeds up, draw back and go out straight at what it strikes. It rests on the tips of its paddles with the blades folded under it. The lash trails two whips and flicks them. The tread's eyes are a row in the dark under its brow, and its feet stand still on the ground while they carry it.

**In a fight.** A lighter body has lighter jaws. The sickle takes a finback's tail off in six seconds, where it took half of one; it is a strike and a hold now, not shears. No plate is cut through by anything that hunts here, as before (`COVER_T.plate`). The lash's whips go round a body as thick as a hood's, one from each side (`WPN.whips.hook` 0.3 for 0.22): with shorter whips it swam round a finback without taking hold.

**A place to lie.** A hingeshell that a rock stopped on its way to its den lay down short of it, uncovered (one in 25, the old bodies too). The place it comes to is its den now, if something stands beside it (taken from the eel's branch, `restStep`). And one that is held off the ground between two rocks for four seconds goes and lies somewhere else; it hung there until it slid off (`LIE.hang`). Of 96 put down beside a rock, all 96 lie in their dens.

**The tread's mouth** is under its belly behind the comb, where the old one's was, so that it need not tip its tail into the air to eat.

**The six swimmers, each by what it is for** (stage 2). The hood's shield is the whole of its front, drawn out into two horns behind, and its two claws lie folded under it. The hose carries its mouth on a hose of lapping rings, with a folded arm on each side of it; lying down it holds the hose up, out of the sand. The relict is the hose's old pale relative: a shorter, thicker hose, plates twice as broad that flare over its paddles, no arms, and slower. The comb and the sifter hold two combs out before a light body; the comb rows along with long paddles, and the sifter, no longer than an arm, is one stiff piece. The ram is one thick curved front on a deep body: it has no arms, and it strikes with that. As plain black shapes at 30 m, from the side and from above, no two are alike; the hose and the relict come nearest, as kin should.

**What they kill** is what they killed, a little less quickly, for they are lighter and slower: eight starts each, the prey 10 to 15 m off, sixty seconds. The middle one of a hood's flickers takes 4.2 s (2.6), its arrows 9.2 (2.6), its darters 6.7 (19, the old claws passed over them); a hose's flickers 6.6 (3.3) and its darters 13 (4.3, and two in eight get away); a ram's prey 2.4 to 3.8 (1.1); a relict's pickers 3.5 (1.3). Nothing they could not hurt before can they hurt now.

**Two strikes put right.** The relict's rush lasts 0.6 s, for 0.4: its front is two metres nearer its middle than it was, and the rush ended half a metre short of its prey. The lash's whips are given as long to come round as they take (`Wpn.K`): since stage 1 they were told to be across in two thirds of that, and the lash caught no flicker and no sifter at all. It catches them all now, in 5.3 and 2.6 s.

**What a body sends.** The joints of a plated body are moved by the processor, and what has moved is sent to the graphics card. A body whose joints have turned by less than a pixel sends nothing; one further off than 15 m is looked at every other frame, one past 40 m every third. A lash asleep sent 19 KB a frame and sends none. A tread sends 104 KB a frame at 8 m (124), 48 at 25 m (121) and 31 at 50 m (124); a lash 14 at 50 m (60). The sifter sends none ever. The far lash's whips end 6 cm thick, a pixel at 40 m, so that they no longer break up. The six swimmers' old boxes turned whole on the graphics card and sent nothing, but each was nine to fifteen pieces to draw. Now each is two to six, and the five that bend send 19 to 26 KB a frame at 8 m, 6 to 13 at 25 m and under 5 at 50 m, and a hood or a hose asleep nothing.
