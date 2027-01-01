## v11.NNN — The camera goes round with you (1 January 2027)

**Now:** the mouse turns the view and the camera's place behind the animal together, so the animal stays in the middle of the screen in a turn. The camera's following, when the animal swims off, is eased as before. Two more on the effects list (`e`): **glide**, off until the person says, and a **mouse speed** under free look. player.js `camFrame`, `GLIDE`; effects.js `steady`, `glide`, `glideK`, `lookK`; input.js `look`.

**Why.** The person, 1 Jan 2027: *"Discuss control improvements in general and how that can be made better when it's hard to articulate what is wrong with the controls."* So it was measured instead: five animals, the real frame loop, the mouse and keys scripted.

| | arrow, 1.5 m | grazer, 4.8 m | sickle, 11.4 m |
|---|---|---|---|
| the mouse swept 180° in a second: how far the animal slides off the middle | 21° | 20° | 20° |
| the same while swimming | 27° | 24° | 23° |
| let go at full speed: half of it gone after | 0.5 of its length, 0.17 s | 0.5, 0.63 s | 0.3, 0.48 s |
| s at full speed: stopped in | 0.1 of its length, 0.08 s | 0.2, 0.40 s | 0.1, 0.30 s |

**The slide** had a cause. The look turned at once (v11.80) and the camera's place was eased after it at 8/s, an eighth of a second behind. In a turn that is a camera pointing past the animal until it arrives. Nothing else about the camera is changed: it never turns on its own, and the animal never turns it.

**Nothing has weight** is the other half. An animal let go of stopped inside its own length, whatever it weighed. With `glide` on it carries on, and s slows it. How an animal sets off and turns is not touched, nor are the creatures, nor a walker on its legs, nor a flyer in the air.

| after | arrow | grazer | sickle |
|---|---|---|---|
| the sweep, at rest | 1° | under 1° | under 1° |
| the sweep, swimming | 9° | 4° | 3° |
| glide at 0.6: half of it gone after | 1.7 of its lengths, 0.6 s | 1.7, 2.2 s | 0.9, 1.7 s |
| glide full | 4.0, 1.3 s | 3.9, 5.2 s | 2.1, 3.9 s |
| s at full speed, glide at 0.6: stopped in | 0.2 of its length, 0.15 s | 0.3, 0.70 s | 0.2, 0.53 s |

What is left while swimming is the camera's following, which is eased on purpose: an animal that darts off pulls a little ahead.

**Left, and worth a talk:** nothing shows where the mouth or the claws point, and since v11.500 a weapon hits only where it is drawn; a click between two bites does nothing and says nothing.
