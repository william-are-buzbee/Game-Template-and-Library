## v11.NNN — The cabbage rose is a mass (31 December 2026)

**Now:** the small ground cover of the dimmer water, the cabbage rose, is a solid thing: a collar of five thick leaves run together over a dark underside, a stout cup in the middle of it, its young as cups alone, and one in four opened on a dark heart. It has a shade on the ground. Same patches, same places, darker and a little further from grey. CORAL.md "The ground cover"; coral.js `rcRose`, `rcCollar`, `rcCup`, `rcCast`; small.js `CV.leaf`.

**Why.** The person, 31 Dec 2026, of the bay as it was in v11.466: *"I looked through the newest PR and decided that it looks awesome with the exception of the flowery looking cabbage item, it just reads poorly compared to the others which have more of a shadow or presence"*; and *"it reads different where the other's feel like 3d it feels like 2d petals"*.

**What it lacked.** Beside a small cap and a burr:

- **An edge.** A leaf was a sheet 2 cm thick, its upper and lower skin and nothing between them.
- **A light side and a dark one.** Every leaf faced up at much the same angle, so all of it was of about one brightness; and it was pale grey-violet on a grey-brown floor.
- **A middle.** Two open rings, and the ground showed through them.
- **A shade.** None of the reef's skin is in the world's shadow map. Nor would it have helped: the map leaves out whatever is nearer than 0.3 m along the light, and that is most of the shade of a thing half a metre high. The caps and the burrs have none either, but they have black undersides and holes to be seen by.

**Tried and left:** leaves in stepped tiers, a cushion cut into lobes, bowls, a head wrapped in leaves (gaps), a folded bud (sharp and busy), a ring with a knob in it (an eye). And of this form, all of them open (a field of holes) and the rest quite shut (cut gems).

**The shade** is a stand-in's: a disc for each old rose that only the shadow map sees, hung 0.3 m over its collar so that the map takes it. It shows where the world's shadows are on.

**What it cost.** A rose piece is 276 triangles near, 160 past 27 m and 52 past 80 m; it was 288, 176 and 96. At the person's spot a frame is 259 draws and 1.25M triangles, before and after. With the world's shadows on, each redrawing of their map there (when the eye has moved or the sun has, not every frame) is 165 draws and 3.84M triangles, of which the roses' stand-ins are 3 and 16 thousand. The stand-ins of the richest cell are made once, as it loads: 2,006 of them in 1.6 ms the first time and 0.5 ms after, on a busy machine.

**Checked:** `coral` (new there: from straight above no ground shows through a rose, its heart is darker than its rim, each old one has its stand-in; the version before fails it), `clip`, `young`, `small` on both tiers; `lint`, `types`, `block`. Looked at before and after: the person's spot, from 40 m, level with a patch at 5 m, the deep wall, the deep floor. The rest is the pull request's to list.

**Unseen, ask in this order:** the person's own spot, `at(-18846,-9.7,9554,-0.21,-0.38,39.88,1.37)`: whether the roses now stand with the rest; the deep floor, `at(-18618,-30.5,9590,0.58,-0.35,34)`, where there are hundreds: whether they are too many or too much alike now that each is plain to see; their colours.
