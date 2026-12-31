## v11.NNN — one eye (31 December 2026)

**Now:** every animal has the same eye, black, a low lens in a socket in the skin; no white, iris, pupil or lobe, and none over 30 cm across. `eye()` in parts.js makes it, `eyesIn` in creatures_spec.js sets it in; `test/eyes.js` holds it on both tiers. Where the eyes are, how many and how big is still the clade's and the animal's own. Next: the shapes that need rebuilding (the rasp's shell, the stone, the watcher).

The person, 31 December 2026, on a mock-up: *"Yes that works because black makes more sense evolutionarily and makes them less immediately empathetic."* Earlier in the month: *"Animal eyes should not have white sclera, that is a human and dog specific thing"*; *"Things like the eel and ridge's eyes being these big bulbs on the sides of their heads, it looks a little odd and feels innacurate. The circle of eyes doesn't read right on the eel, because it's a square most likely"*; *"the bug eyes feel like they're from earth. A more serious tone for the animals is in."*

**What there was.** Eight places made eyes: balls with a pale iris and a black pupil on a knuckle (ringmouths), a ring of balls and a big pair on lobes of flesh (slowbloods), beads on stalks and rows of beads (hingeshells). Each stood where its own formula put it, on or off the skin. The abyssal's pair was a metre across, and each of the veil's twelve 78 cm.

**One maker.** `eye(P, ctx, x, y, z, dx, dy, dz, r)` makes a lens with a rim that goes down into the skin; `stalkEye` ends a stalk in the same lens. `EYE_FORM` is its two sections: one of 49 triangles for a chief eye, one of 15 for a small one. A chief eye has one face a little less black than the rest, which is the wet glint flat faces can give.

**Into the skin, whatever the skin is.** A builder says where an eye looks from and which way. When the body is whole, `eyesIn` finds the outermost skin along that look, steps in from an edge, makes the eye smaller if the place has no room for it, and tips it to the skin's own slope. The socket takes the skin's colour at that spot, darker; so nothing round an eye is paler than the animal. The two of a pair are each other's mirror. That is why the eel's six are on the square head it has, and why a creature bred or built in the creator gets the same.

**Size by what it does.** Large in a hunter of the dim, small in what grazes or filters in the light: the lurker's 21 cm, the great's 19, the plumb's 17, the eel's 14; the grazer's 7, the stone's 11, the tread's 13 on a body of 17 m, the sifter's 6. None is over 30 cm across on the largest of its kind (`VARIETY`), nor on anything the creator builds (`EYES.max`).

**What a look does now, without a white to show it.** An eye never moved in its socket; the pupils were part of the body's mesh. What turns is what turned before: the watcher's head, a hunter's whole body, a trap's stalks rising before it strikes. What an animal sees is a number of its species (`DEFS.eye`) and has not changed.

**The coats.** `eye` is black in every palette and `pupil` is gone. An older creation with a pale eye saved in it is read with the black one.

**It overrules** the lobes the person chose on 9 September 2026 (v11.8.6–7), and v11.8's pale iris and silver-grey eye. CLADES.md, "One eye", has both quotes and what is struck out.

**What it cost.** @@COST@@

**Checked.** @@CHECKED@@

**Unseen, ask in this order.**
1. Can you still tell a hunter's front from its back at a distance? The pale eyes did some of that.
2. The veil, the pall and the watcher have eyes on dark skin, and they all but vanish. Is that too far?
3. The arrow at night, by a lamp: does the glint read as wet, or as a hole?
