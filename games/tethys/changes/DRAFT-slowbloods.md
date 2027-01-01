## v11.NNN — the slowbloods lose their boards (1 January 2027)

**Now:** every slowblood with fins has webbed ones: skin on three rays, swept back, thin at the edge, slack between the rays. The ridge, the grazer, the basker, the crusher and the abyssal have smaller mouths and narrower snouts; those five, the needle and the hoop have smaller eyes. Spikes stand on the skin all along the back and get smaller to the tail, the crusher's plates lie down on it, and the tail grows out of the body with no step.

The person, 1 January, asked for *"a change to the believability of all animals. this includes mouth sizes, things like proportions against earth's animals, etc."*, no fins like boards, *"tapering, smaller mouths"*, and *"Let's do this by tweaking what we have slightly, until nothing stands out, then we re-assess"*. Ours were drawn at true scale among twelve real animals; the square fins stood out more than anything else, then the spikes and plates set on them like blocks, and real animals' eyes and mouths can hardly be seen at all. Of two fins drawn they took the webbed.

| | eyes | mouth |
|---|---|---|
| ridge | × 0.70 | × 0.74 |
| basker | × 0.70 | × 0.66 |
| crusher | × 0.70 | × 0.72 |
| abyssal | × 0.70 | × 0.80 |
| needle | × 0.70 | as it was |
| grazer | × 0.62 | × 0.66 |
| hoop | × 0.62 | as it was: it strains with it |

Hunters keep more of their eyes: for its length a hunter in the dim sees with larger ones than what it hunts (test/eyes.js). Their petals keep their length on the narrower mouth, so they reach as far and the snout is a point.

- `finWeb` (creatures_builders.js) is the fin, 40 faces where the box had 12; the three fins and the three tail lobes are built of it, and so the darter, the glim and the rest have them too.
- **They swim and fight as they did**: weight, speed and turning move by 3% at most. The fins' push and drag are still reckoned on the old boards' area. The skin of the new ones is a quarter to a half less.
- **A narrower mouth cuts less at a bite.** The ridge's edge is 0.40 m for 0.55, so what it cannot swallow takes longer: a soft sickle 100 s for 41. What it kills in one bite it still does.
- An animal saved before this keeps the numbers it was saved with: the new fins, the old eyes and mouth.
