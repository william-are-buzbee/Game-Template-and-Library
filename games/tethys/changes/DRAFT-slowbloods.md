## v11.NNN — The slowbloods lose their boards, and small fish are small (1 January 2027)

### The slowbloods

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

### Small fish are small

**Now:** the darter is 35 cm long, the flicker and the glim 30, the sifter 60 and the needle 1.4 m. They were 1.0, 1.1, 0.9, 1.9 and 2.4. There are twice as many darters, flickers and sifters, in schools of up to 80 where it was 40, and a frightened fish is off at once.

The person, 1 January: *"are our animals just, too big? in general? are we making them huge for no reason?"*, then, on the sheet of every size, *"That proposed size change looks good to me."* The rest take their new size with their new body. These come first, because the arrow is going to 1.8 m and its food has to be its own size.

- **Why a small fish crawled.** `derive` gave no body less drag than 0.02 m², a metre-long fish's. At 35 cm a darter was held back like something ten times its size and came out at 1.7 m/s. Now (`DERIVE_K.dragMin`) it does 2.7, near eight lengths a second, which is what fish that long do in a burst. It touches nothing else in the sea but the soarer, which swims at 4.8 m/s for 3.1.
- **The food is the same weight.** One fish drawn has always stood for a shoal of them (`stock`). A third of the length is a twenty-second of the weight, so it stands for more: 88 darters, 200 flickers, 90 sifters, 5 needles. Over twenty days of the ledger every other animal ends within 2% of where it did; the needle 8% up. Small fish breed faster and are eaten down less.
- **A start.** Frightened, a fish is at speed in an eighth of a second (`SCHOOL.start`), where it took a third.
- **The glassy flicker draws in one piece too.** Far off, a school is drawn by one call, except that a see-through body was left out of it: every flicker was three or four draws however far away. Its far copy is made now like any other's (`bakeLOD`'s `glass`, schools only), and its program is made at load. At the forest, 224 draws a frame, where there were 259 before the small fish and 294 with them until this.
- **Cost: less where it is heaviest, a little more where the schools are.** The reef by the atoll draws 234 for 215 and 6.7% more triangles, because there are twice as many fish. A third of the length can be drawn in one piece, with its school, from 15 to 28 m off, where it was 46 to 49: the same size to the eye. Past 70 m a fish moves every other frame, and past where it is drawn at all every eighth. The creatures' work a frame at the forest: ×0.72 on the mean and ×0.62 at the worst twentieth, with 1,830 animals loaded for 1,134.
- **They weigh what they are.** A weight was kept to ten kilograms, so a 240 g flicker came out at nothing, and what weighed nothing was given ten. Now to three figures: a darter is 1.4 kg, a glim 0.9, a needle 9, and a soarer 7.
- **Dark above, pale below, further up.** A darter's pale belly reached halfway up its sides, and at 35 cm a school of them was the colour of the water. Now only what faces down is pale (`flank` in the kind's colours).
- **Folded claws shut.** At the end of their swing the tips of a hose's stood 36 cm apart and a trap's 72, which a metre of fish spanned and 35 cm swims through. They come together now, a hunter counts what is caught in that last part of the swing, and they are raised or lowered to what is before them: a hunter's to what it is after, as only a trap's were, yours to a small animal within half a radian of where you look. A hose takes six darters of six with one miss, where it took three with a dozen; a trap six of six.
- **A jelly takes what is short enough, by its length.** It went by a number that is not one, and a 1.4 m needle would have been let into a 1.4 m bell.
