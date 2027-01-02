## v11.NNN — the hingeshells in closed plates (1 January 2027)

**Now:** all seventeen hingeshells are drawn again. Each is a smooth shield for a head and a row of stiff arched plates behind it, every plate lying over the front of the next with a dark line under its edge. Nothing on them opens. The scuttle is the umbrella the person picked: two rings of eight leaves on a stalk over a soft body, which come down when it is frightened. Most are shorter and lighter. They hunt more slowly, and what they hunt still does not get away.

| | the old body | now | |
|---|---|---|---|
| sickle | 12.7 m, 30 t, 8.5 m/s | 8.3 m, 6.4 t, 8.6 | two long blades, folded |
| lash | 11.4 m, 5.8 t, 7.7 | 7.9 m, 0.68 t, 7.6 | trails two whips |
| tread | 17.2 m, 137 t, 0.9 | 17.1 m, 151 t, 0.9 | a row of eyes under its brow |
| hood | 6.5 m, 1.8 t, 7.1 | 4.0 m, 1.2 t, 4.8 | a shield with two horns behind |
| hose | 4.5 m, 0.96 t, 6.5 | 2.4 m, 50 kg, 4.4 | its mouth on a ringed hose |
| relict | 12.2 m, 8.8 t, 8.6 | 7.9 m, 4.4 t, 3.8 | the hose's pale relative, no arms |
| comb | 17.9 m, 32 t, 1.8 | 12.8 m, 4.0 t, 1.7 | two combs held out, long paddles |
| sifter | 0.60 m, 2.8 kg, 1.3 | 0.57 m, 1.3 kg, 1.4 | the same in one piece |
| ram | 11.0 m, 37 t, 10 | 6.4 m, 9.2 t, 6.9 | one thick curved front |
| scuttle | 2.0 m, 590 kg, 2.3 | 1.2 m, 100 kg, 1.5 | the umbrella |
| wedge | 1.9 m, 610 kg, 1.8 | 0.9 m, 47 kg, 1.1 | low, flat to the surf's rock |
| plough | 3.1 m, 1.9 t, 2.4 | 1.8 m, 230 kg, 1.9 | a wedge that turns the sand |
| cinder | 2.3 m, 630 kg, 2.8 | 1.2 m, 100 kg, 2.1 | scabbed by the vents |
| trap | 4.8 m, 4.4 t | 3.0 m, 1.0 t | in the sand, eyes and claws out |
| hook | 5.5 m, 1.1 t, 5.6 | 3.2 m, 220 kg, 4.1 | head down on a face of rock |
| picker | 3.5 m, 35 kg, 3.9 | 2.4 m, 20 kg, 4.2 | eight legs, half a metre of body |
| flicker | 0.30 m, 0.24 kg, 1.8 | 0.31 m, 0.33 kg, 1.8 | a clear pip with a tail |

Lengths are over all, the hook's and the picker's from leg to leg; the speed is the fastest.

The person, 1 January: *"they are just these segmented insectoid like underwater creatures"*; *"I think the hingeshells need no gimmick … Except the scuttle is perfect"*; *"I enjoy A for everything except B for the tread"*; and of the first six in the game, *"The slower hunting sounds perfect- I love love love how these new guys look. As long as the prey can't get away, we're good."*

**One body for the clade** (`src/plated.js`), set by numbers: an outline, the plates, the shield's length. Each plate turns a few degrees on the next, 18° from end to end: that joint is the hinge in the clade's name now.

**What they hunt does not get away.** Sixteen starts each, a minute to each: every hunter has each of its own prey in 15 or 16. Four did not at first, and no mend is a faster hunter.
- The hose gave up after eight seconds while it was gaining. They count from when it last came a metre nearer now (`HINGE.gain`).
- The lash's whips went just over what they were swung at; and past 53 m from you (37 on the low tier) they never moved, in the old body too: 5 flickers of 16. There they go by a table now (`whipsFar`), and it has 16.
- The relict's rush ended half a metre short. It lasts 0.75 s, for 0.4.
- The sickle hung motionless with half its grazers, its blade in beside all that matters; the old one did with 5 of 16. One blade holds now and the other goes in at the nape once the grazer has stopped struggling (`biteOn`): 16 of 16.

**The two that wait.** Fish kept five metres from the old trap, buried or not. Sitting still, it and the hook are as hard to see as anything else that hides (`inPlace`). The trap comes up out of its sand a metre at the most, and sinks back (`LEAP`); the hook lies on a real face of rock where there is one (`perchSpot`). Of 96 passing needles the trap has 96 (88 before) and the hook 69 (43); of 96 bands of flickers the trap takes one from 61, where fish never came near the old one.

**What hunts them** still does: the same before and after within one. Among boulders a ridge wedges itself between two stones and has a picker in 19 of 48 (27); on open sand in 32 of 32, as before.

**A stomach by its weight.** A meal went by the cube of the length, and these are light for their length: a hose's stomach was a quarter of it. It is 8.8% of the weight for all, as the old hose's was (`STOMACH`), and a strainer's takes at least twelve seconds to fill (`FILTER.fill`).

**Put right on the way.** A hingeshell stopped by a rock on the way to its den slept beside it, uncovered (`LIE.hang`, `tallOf`). The hook's violet grey turned green on rusty rock, where most of them live: a coat's hue goes to its water's the short way round now (`hueNear`). No other coat moves by it.

**Old games** keep their hingeshells, each in its kind's new form (`OLD_BODY`).

**What it cost**, processor time, this beside the branch under it. All the creatures' work in a frame (`test/frames.js`, two runs each): 2.50 ms in the weed, was 2.87; 1.85 in the first bay, was 2.08. (By the wall clock the bay read ×1.34, then ×0.79: a busy machine.) A swimmer's pose is dearer, 4 to 12 µs a step where it was 1 (the tread 24; the lash 113, its whips', as before). To build one: 1 to 7 ms, was 1 to 4; the first of all seventeen 110 ms together, was 84.

What a frame asks of the GPU (`test/gpu.js`, ten places): the same or less at every one, no program made in play.
- The atoll: 7 draws and 4.8% of the triangles fewer, for it is full of small swimmers (a sifter is 262 faces, was 1,302; a flicker 212, was 498). The shore 2.6% of the triangles; the forest, the canopy, the coast and the wood 1 to 3 draws and up to 1.5%. The open water: nothing.
- Out of the water (the coast, the shore, the high view, the glide, the peak) 5 KB fewer to buffers a frame, and the wood 17: your own arms, for a limb no point of which has moved is not sent again (`RIG_STILL`).

**Checks.** 55 of the tests were run with everything joined, green, 33 of them again after the last change to the source (`biteOn`); the rest is CI's. `player`, `weapons`, `combat`, `arrow`, `creator`, `rest`, `steer` and `hold` ask the same things of other animals or other sizes. `hingeshells` gained what they hunt, what they hunt from their place, and that no coat turns a colour that is neither its own nor its water's.

**Unseen, ask in this order.** The hook, plain at five metres and faint at nine: too well hidden? The lash, with its fins: should some go without? Then how they all move in real play, and a frame's time on a graphics card.
