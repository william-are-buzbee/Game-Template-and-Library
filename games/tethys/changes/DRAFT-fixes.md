## v11.NNN — eaten and seen to be, a jet that throws, hooks on the rock (2 January 2027)

**Now:** your death is seen: a body of your own goes limp, bleeds and sinks, or goes down the throat in gulps, and the camera is nobody's while it does (`src/dying.js`, `DYING`). The jet is one throw of a whole mantle and a glide (`src/jet.js`, `JET`; `new jet` in the effects list). A hook lies on a face of rock as long as itself, or there is none (`HOOK.lies`). Blood is a cloud (`BLPT`). Where an animal is put is in `src/placing.js`.

**Why.** The person, 2 January 2027: *"Hanging hingeshells are still floating in the middle of nowhere"*; *"Allow player to actually be visually gulped down when eaten"*; *"Fix player camera during death, where you are visibly still alive after and the fish swims off after biting you"*; *"Jet propulsion could feel better"*.

**The death.**
- **To v11.511** the screen went black over an animal that was still swimming. Its stroke, its eyes and the mouse's hand on the camera went on; what had killed it lost interest in what was no longer prey, and left; the menu came 2.8 s later.
- **Now what is dead is a body** like any other's. One of the player's own build takes its place in the pose and at the speed it had, and the world's own rule kills it: limp from that step, it bleeds, turns over, sinks, and is eaten by what killed it and by what smells it. Nothing new moves it or eats it.
- **Swallowed whole,** it is turned to lie along the throat and goes in end first, in two to four gulps, the mouth opening for each. The dark comes as the mouth shuts and lifts outside: the animal swims on, and its throat works once.
- **The camera** starts from where it was, looks where it looked, comes round to the side of the body and what is at it, and draws slowly back, out of the ground, the rock and the animals. It moves no more than 20 cm and 3.4° a frame. In first person the eyes close first (0.3 s) and open outside.
- **It lasts 7.6 s at the most,** 3.4 after the last of it is eaten, 4 after the mouth has shut. Space, enter or a tap ends it after 0.7. Then the menu or the young, as before.
- **Killed in the moult** the body is as pale and as soft as it was.
- **The save.** The record is the moment of the death. A tab closed or put out of sight while it is being seen has the death in its slot; one closed in the 2.8 s of the old black came back alive.

**The blood.** A point of it grew to a metre and a half across and kept its dark, which nobody saw while the screen went black on a death. Seen from a few paces it hung slabs in the water. A point is now a third of a metre at the most, goes its own slow way, and thins as it goes. As many points as before, in the same colours.

**The jet.** It was a clock: a push each half second, every one like the last. It is one thing now, how full the mantle is, and that is both the push and the look.

| the arrow | before | now |
|---|---|---|
| a tap from rest | 3.2 m/s, 1.9 m | 9.5 m/s, 5.6 m |
| a tap while swimming gives | 1.3 m | 2.2 m |
| held: the mean | 8.05 m/s | 8.01 |
| held: from and to | 6.6 to 9.2 | 6.3 to 9.45 |
| a stroke each | 0.50 s | 0.68 s |
| let go, it glides | 1.1 m | 2.3 m |
| a right angle takes, and slides | 0.83 s, 4.8 m | 0.76 s, 4.4 m |
| tapped twice a second | 6.45 m/s | 7.97, no faster than held |
| a hunting arrow in 4 s | 20.8 m | 20.8 m |

The cups close one after the other from the head down as it goes out, the camera is left up to 0.7 m behind by a throw, and what is thrown is water: the drift in it goes with it, and the silt under it. It costs no more breath than it did.

**The hooks.** v11.511 laid them on faces of rock, but where a cell had none they hung as before, and most of the others lay on a thing smaller than themselves. Now there must be rock behind six places of a hook, from its head to its tail and out to its legs, and where there is no such face there is no hook. One that is off its post goes by the ground: it sinks to the floor, walks to the foot of a face and climbs it.

| 225 cells, over the world's regions | v11.507 | v11.511 | now |
|---|---|---|---|
| hooks met, and how many were more than half a metre from any rock: high | 578, 500 | 578, 136 | 343, 7 |
| the same: low | 544, 496 | 544, 180 | 315, 7 |
| more than 0.6 m off somewhere along its length: high, low | | 337, 319 | 27, 21 |
| how far off, the middle one: high, low | 5.0 m, 5.8 m | 0.21, 0.24 | 0.22, 0.23 |

There are about a third fewer of them. That is what the rock has room for, and it was left so.

**Where an animal is put** (`placeKind` and what serves it) went out of `chunks.js` into `src/placing.js`, word for word. GitHub flies through the clouds for every change to the file that builds the ground, and where a fish stands has nothing to do with that.

**What it costs.** The creatures' frame at the forest, ms of processor time a frame, 400 frames in Node, the mean of two to five runs each taken in turns:

| the draw | before | now |
|---|---|---|
| 11 | 2.30 | 2.35 |
| 22 | 2.30 | 2.31 |
| 33 | 2.27 | 2.34 |
| 44 | 2.77 | 2.60 |

One version's own runs differ by up to 0.6, so that is no difference. Both had the same animals about, for which the hooks were left out of both: finding a hook its place draws from its cell's numbers, and every animal put there after it is another one. Left in, the bench read ×1.43 at its usual draw, with 19 arrows near where there had been 17 and other animals awake; the hooks' rule alone, put on and taken off, read ×0.82, 1.02 and 0.97 at three other draws. With the hooks out, the two simulations are the same to the bit.

- **Finding a hook its face** takes about 3 ms, spread over the cell's loading in steps of 0.01 ms, 0.1 at one in a hundred.
- **A death** builds one body: 6 to 22 ms, once, the first time it is that kind.
- **What a frame asks of the GPU:** nothing more. At the ten places of test/gpu.js every count is within 10% of the record and 104 of 120 are the same; the forest is 222 draws for 225, the coast 271 for 277, by the hooks that are not there. No shader is compiled in play.

**Put right on the way.** The scraps that fly at a bite took the colour of one corner of the body at random, and where that was the dark inside of a plate all of them were black; they take the mean of eight. One that goes down whole is "swallowed by" what ate it in the menu's words, whichever bite it was that killed it.

**Tests changed.** test/hingeshells.js: a hook's climb to another post is asked at a place that has faces as long as it is, which the stage has not; its post is rock; and one that is put in open water goes down and does not hang there. test/player.js: the body seen is as soft as the player was; the page closed on a death; whole from an eel and in pieces from an ortho, and the menu's words for each. test/combat.js: how large a square of blood gets, and how fast it thins. test/stub.js lets a test send the page an event. test/perf.js knows the new files.

**Checked.** On both settings: player, eating, combat, hingeshells, seat, steer, arrow, arms, rest, hold, live, creative, orthos, smoke. On high alone: plumb, slots, rec, census, ledger, ringmouths, simrand, step, anim, weapons, grazing, registry, lint; the types hold their baseline. test/physics.js fails one check, "20 rigged creatures under 4 ms a frame", which is by the wall clock on a machine with a load of 13 to 17; v11.511 fails it there too. The rest is CI's. Looked at in strips: an eel's swallow and a ridge's, an ortho and a great in pieces, a death in the moult, starving, first person, the jet from behind, ten hooks (the five furthest from their rock and five others). Not looked at: a flyer's death in the air. Not to be had from a session: the sound, the feel at a real frame rate, a phone.

**Seen and not put right.** The eel's head is narrower than the arrow it swallows, for a second: its lips spread, the skin of its throat is one piece and does not.

**Unseen, ask in this order.** Whether the swallow is as the person wanted it, from an eel (whole) and from a great (in pieces). Whether 7.6 s is too long to look at one's own body. Whether the jet's throw is too much for hunting small fish. Whether a flat face with a hook on it is found at all: they are meant to be missed.
