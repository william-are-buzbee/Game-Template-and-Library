# REGRESSIONS — tethys: the bugs that come back

The person, 19 Dec 2026: *"we've had a few passes through the same sort of bug fixes multiple times … I wonder if we truly are fixing these bugs
or just on one version of the game … Help me help you."* This file lists each class of bug that has come back, what caused it each time,
the rule those causes break, and the test that now holds it. **Read it before any change to a hand-over, a level of detail, the clouds, the
sea's edge or a tier's constants**, and add a row when the class comes back. Each version's full story is its CHANGELOG entry.

How to stand where the person saw it: their photo's readout and their F9 report give `at(x,y,z,yaw,pitch,clock)` (v11.355), which the console's
`at()` takes as it is; `node test/report.js --search` gives the report's `AT=` line for the benches, and `--path` the 10 s flown before it.

## What every class has in common

- **Checked held still, seen in motion.** v11.317, 321, 324→350, 328, 330, 346 and 351 each closed on still frames and came back in a video, a
  filmstrip or mid-jump. A still proves the picture, not the frame after it. → test/motion.js flies.
- **Checked on one tier.** The low tier is not a quality knob but another world: FAR 1000 against 1600, 28 cloud steps against 80, the clouds'
  target 0.35 of the buffer against 0.5, no multisampling, its own distances for every copy (`Q`, scene.js). Every hand-over sits elsewhere on it,
  and a constant tuned on one tier is a different fix on the other (v11.343, v11.353). The person may be on low without knowing (v11.340).
  → test/motion.js runs both.
- **Judged with the clouds off.** The woods were judged with the deck cleared (v11.345, v11.346); the person flies in it.
- **Each fix added a hand-over.** v11.290 → v11.354 added the middle copy, the far copy, the regions' copy, the crowns, the field, the far shrubs,
  the shell's rise, the ground's fade: each a band with its own constants a tier, each a new place for a line.

## 1. The ring of detail round the player

*"a ring of rendering around the player … generating things below you in higher fidelity even if you're 2000 meters in the air"* (19 Dec 2026);
*"Im at 2000 meters … I look down and see this empty circle below me"* (v11.319); *"a line there that is essentially the rendering of higher
res or fidelity ground"* (v11.323); *"they grow out of the ground in a circle around you"* (v11.342); *"if you turn your angle the line … moves"*
(v11.346); *"Watch as I do nothing but rotate my camera, and you can see the line move"* (v11.350).

| version | cause | fix |
|---|---|---|
| v11.155, 157 | a hard cut at a plant's reach; rocks drawn only as far as cells load (430 m) | a fade into the plant's own origin; boulders to the far layer |
| v11.289 | the near sea's grid cut by the far plane, the far disc a flat mirror | a blend by distance (round) |
| v11.290 | trees stopped at the cells' edge (450 m), a smooth shell behind | far copies to the roof; the same tree near and far (`woodPick`) |
| v11.319 (#304) | the horizon sea's hole under the eye assumed the main pass filled it; from 1.6 km up it did not | the hole held inside what the main pass reaches |
| v11.322 | the veil over a drawn floor differed from an undrawn one (3, 4, −2 of 255) | the veil eased to the whole ray's |
| v11.323 | cells and the far mesh each coloured the ground by their own slope: a square of greyer ground under the player | `FAR_TWIN` by 3D distance |
| v11.324 | the ground's fade at 0.82–0.97 of FAR **by view depth** | (became v11.350's line) |
| v11.342 | past 450 m the regions' copy over a bright fill sheet | the fill in shade |
| v11.346 (#349) | near cells' crowns skipped while their pool copies ended at the same swap: neither drew | the near cells' crowns packed |
| v11.350 (#355) | the ground's fade and the crowns' hand-over by view depth: a plane square to the view, sweeping with each turn | both by distance from the eye |
| v11.353 (#358) | the field's crowns sized and lit unlike the regions' (high tier only fixed) | the radius by spacing, the normal lifted |
| v11.358 | the ground's fade at 0.82–0.97 of FAR fell onto the water dome's sea colour over land: *"a perfect blue circle surrounding the player"* (20 Dec 2026) | the dome cut in air where its ray crosses the tide over land (the floor map) |
| v11.395 | the slabs on steep faces, up to 95 m wide, ended at 450 m on a wall seen from 30 km: *"20% of the screen has rocks growing (and shrinking) as you move about"* (25 Dec 2026) | none in air: the wall's grooves are the ground's own shape and its layers a colour by height, one function in all three meshes |

**The rule.** A hand-over is invisible only if (a) it is measured as **3D distance from the eye**: view depth sweeps with the head (v11.324 →
v11.350), distance along the ground leaves a disc under you at height; (b) **both sides draw the same thing**: the same tree, light, cover; (c)
**nothing is in neither** (v11.319's hole, v11.346's gap). Open (19 Dec 2026): the cells stream round the player's place on the ground (chunks.js,
the 5×5 round `player.pos.x/z`) whatever the height, while the cuts are by 3D distance: from 2 km up the cells under you are made in full and
cut away by distance, the regions round them not — a disc under you by construction. → test/motion.js `ring`.

## 2. Flicker, dots, streaks and blur in the clouds

*"Flickering through clouds, especially on the horizon"* (19 Dec 2026); *"the old flickering on the horizon"*, a grid of dots mid-jump (v11.351);
*"clouds are incredibly blurry"* (v11.317); the blur inside the deck in the 19 Dec photo, `at(-32457,1275,-19490,…)`, low tier.

| version | cause | fix |
|---|---|---|
| v11.314 | from above, a ray crosses the deck in a few long steps; the upsampled 4×4 dither read as hatching | a 4×4 box; a magic-square dither |
| v11.317 | the box 10–16 px wide at a halved buffer; low's 28 steps ran out short of the deck | the dither turned each frame and a history (CLDT) |
| v11.327 | a level ray's least step ~600 m, its first sample anywhere in it: a checkered band | fine steps near the fog |
| v11.328 (#317) | the history clamped across leaf and sky: flecks while moving | the clamp by depth |
| v11.329 | steps of 600 m from inside the deck: a cloud a step wide hit or missed by the jitter, its opacity the share of frames | steps from 30 m |
| v11.330 | the history found by direction only: a line dragged down while falling | the history by the eye's move |
| v11.331, 333, 336 | a noise octave finer than a step aliased into the jitter's grid: speckle, streaks | read at the step's mip |
| v11.351 (#355) | the history taken by a distance the dithered march writes: the pattern printed when moving (×4.25); far sea against sky by depth: dashes | the distance over the 4×4; past 30 km all sky |
| v11.359 | the history taken where the body stood the frame before (the march stops at it: a hole), carried across the cloud behind in a fast turn — *"You can see my tail outline on it"* (20 Dec 2026); a pixel with no history showed the 4×4 dither in columns | no history where last frame's depth there differs; such a pixel the 4×4 box |
| v11.392 | from above 60 km the cloud's distance is past what a half float holds, so the history was found as if the eye had not moved: spokes and a ring round the point under it as you zoom — *"a circle is created around you … Lots of flickering"* (25 Dec 2026); clouds smaller than a pixel blinked | the distance kept over the eye's height; from up there the rays moved about their pixel and the history longer |

**The rule.** The march is undersampled three ways at once (a part-resolution target, a 4×4 dithered start, steps up to 600 m–2 km) and leans on
a history to hide it. **Anything computed per pixel from the dithered march prints the dither** (dots, a grid, hatching, streaks) unless averaged
over the 4×4; **anything averaged over time breaks in motion** (smear, flecks, blur); fixed steps give **rings by distance**; and the horizon
collects all three, its rays the longest. The seesaw: less history shows the steps and the dither, more history smears in motion. Tried and
dropped (v11.357, CLOUDS.md §16): the fog inside the deck made exact — it can know only the eye's density, and the land showing through where the
cloud thins ahead is what the march's steps buy. **The history is only as good as the test of whether the past pixel was the same thing**
(v11.328 the clamp by depth, v11.359 the depth itself kept): the motion test flew first person with the body hidden, so the body's hole was
never in view (v11.359). → test/motion.js `deck`, `horizon`, `body`, `rise`.

## 3. Low and high

*"there is also low and high settings … I wonder if we truly are fixing these bugs or just on one version of the game"* (19 Dec 2026); *"not sure
why I'm on low at all"* (v11.340).

| version | what |
|---|---|
| v11.207 | a `//` swallowed the tier's sampling: no verdicts for five versions |
| v11.317 | low's 28 steps ran out after 0.8 km (2.4 km high): the work tower's blur |
| v11.322–324 | measured and seen on the low tier only |
| v11.340 | the person on low: the verdict timed under a browser zoom (v11.338's pixel ratio) |
| v11.343 | the crowns' swap made low's nearest crowns flat saucers |
| v11.353 | the field fixed on high; on low still 19% dark at the highland |

**The rule.** Every change to a distance, a step count, a budget or a hand-over is looked at **on both tiers** (`TIER=low` on any bench;
`npm run look -- games/tethys --query "#low"`), and its pull request says both. A report's tier and buffer are part of the bug. → test/motion.js
runs every path at both.

## 4. A colour or light step at a hand-over

*"Trees might be a little neon green"*, *"the bright line between the lighter trees and the darker ones"* (v11.345); *"it's the painted ones vs
the ones loading in with more color and detail"* (v11.353); *"still read as the same plants"* (v11.354).

**The rule.** Two drawings of one thing (near and far copy, main pass and horizon pass, dome, lid and overlay) each carrying **their own copy**
of a light, tone, haze, gain, tint or cover rule drift apart (v11.288, 319, 321, 327, 345, 354). What held was one shared function or number
(`FAR_THIN`, `cldUp`, `woodPick`/`fieldPick`), pinned by test/horizon.js. "It's the light" was the first guess and wrong twice (v11.346: missing
trees; v11.353: cover and normals): measure each side alone over the same pixels, by distance band, first.
v11.366: one cloud across the sea's horizon cut by a straight line (#377, *"clouds that are stable and actually cover what they should"*):
the dome toned its cloud, the overlay (CLD_OVR) and the lid did not from over the deck (`uLid.w`). The march was the same on both sides; read the
march's own target first (half floats: `gl.HALF_FLOAT` into a Uint16Array), then the final pixel.
v11.373: the far land (horizon.js) had neither the tide's bands nor the ground's grain, so yellow sand turned pink and the ground went smooth ~1.5 km out, and its 100 m coast stood
as a pale ghost round the near one: the bands are now the near ground's own function (`BAND_GLSL`), the grain set by drawing both over the same ground.
v11.374: the dusk's glow was written in the dome and again in `skyLiteA`, its far side in the dome alone, so from the air the planet's shadow stopped at a hard line on the horizon and the far clouds and sea under it stayed lit. One function each now
(scene.js `skyGl`, `twiSide`) for the dome, the haze, the clouds' air and the reflection. Put on twice (a cloud's air and then the dome over it) it was a dark line: it goes on each thing once, before the clouds are laid.
v11.375: *"a band or two that passes over the clouds and changes their shape"*: the clouds' detail was read by the march's step, and the step by the ray's length through the deck, so by the eye's height. What a thing looks like may go by its distance and by nothing else of the eye's.
To find such a one: hold the eye still, move the one number that hands over (a uniform), and look at the difference × 10.
**A share of the light is not a share of the screen** (v11.292's shade, v11.374): the frame is written as computed, with no sRGB step, so a physical quarter must be ~0.53 here.

## 5. The rest that came back three times or more

- **The sea's edge** (v11.237, 289, 291, 319, 322, 351, 358): three drawings of the sea (the grid, the dome, the disc) set for an eye at the surface;
  each new eye height finds another line. Check at many heights (v11.237: eight heights, three headings), and at both tides (v11.358: a test of
  land by the tide alone held at the ebb and failed at high water, ±4.5 m). Whatever a fade falls onto is a drawing too (v11.358: the dome).
- **An angle is not a distance** (v11.398, found in v11.401): a noise read by the angle round an island has a seam at ±π, and on a lobed or oval island a metre of shore, or a metre out from it, is another number of radians or of the record's radius from place to place (1 to 9). Count metres along the
  shore (`R.shf`'s last column), fade what is read by the angle where it wraps, and look where the outline runs outward. → test/shelf.js.
- **The shore drawn by three grids** (v11.169, 316, 387): the ground's mesh, the near field (2.2 m; 4.5 to v11.398) and the floor map (36 m) each have a shoreline. Whatever one draws where another
  says dry or deep is a slab or a wedge, and it shows from the air, where the ground wears the far land's shape. → test/motion.js `bars`.
- **A `//` mid-line swallowing code** (v11.89, 207, 219): test/lint.js fails on it; a unit test calling the function directly does not prove the
  loop calls it (v11.207).
- **Float precision far from the origin** (v11.110, 113, 308): anything read per pixel is camera-relative; invisible near the stage where the tests
  stand.
- **The screen's size and pixel ratio taken as constant** (v11.317, 338, 340, 341): re-read on resize, capped; a report carries `dprNow` and the
  buffer.
- **Rings and bands in smooth gradients** (v11.29, 177, 291): a gradient smooth in its slope, dithered after every overlay.

## The motion tests (test/motion.js, v11.356)

The classes above, flown in the bench's page on both tiers (its clock, its seeded randomness; first person, the body hidden), each number a
fault's size, held per tier in test/motion.json. CI runs `--check` (test/browsers.js, a tier and a path a run): a number grown past ×1.3 and its
kind's floor over the held one fails. A change that makes one smaller commits `node test/motion.js --update` with it, and the number is held
there from then on — the way a fix stops coming back. `SHOTS=1` writes what it measured to test/render/motion_*.png.

| path | what it flies | numbers | the class |
|---|---|---|---|
| ring | over the coast wood at 300, 1,000 and 2,000 m, the clouds cleared, looking straight down, flying east 10 m a frame: the frames' mean, in which the ground blurs and whatever is fixed to the eye stays sharp | `fixed` (the steepest 1% of the mean's gradient along the flight) | 1 |
| deck | inside the deck by the peak, looking 14° down at the land through it; held still, then flown 30 frames and the arriving frame against the same pose at the same moment held | `flick`, `flick8`, `dots`, `dotsMoving`, `smear`, `blur` | 2 |
| horizon | 2.2 km over the coast wood, level, facing the sea over the deck; held still, then turning 0.02 rad a frame | `flick`, `flick8`, `turnFlick`, `turnFlick8` | 2 |
| bars | 318 m over the low sands of the east, looking down 31°, held: ten frames a third of a second apart | `white` (solid white, 5×5 pixels of it), `flip` (what jumps by over 25 of 255) | 5 |
| rise | the world from above (`v`), out from 110 km, 2% a frame, over the clouds; read in the clouds' own target | `star` (how much less they change outward from the middle than round it), `boil` (a frame against the last, the zoom taken out) | 2 |

What it found on its first flight (v11.356): on the high tier at 1,000 m, a disc of other ground ~0.9 km out, its rim
bluish, fixed round the eye while the land scrolls (`fixed` 3.74, against 1.23 at 300 m; on low 1.32: no disc) — the person's ring, centred
behind the flight; at 2,000 m on both tiers, a pale patch of sea with a stepped edge where the coast comes into view, fixed to the eye the same
way (2.54 high, 2.60 low). Inside the deck, v11.356 read a smear of 6.6
(high) and 7.4 (low) of 255 and low's dither six times high's: both were the test. The held frame was a second later, so the smear was the
clouds' drift; the dots were the screen grouped by the dither's phases, which at low's 0.35 scale reads the picture (0.63 with the clouds off).
Measured right (v11.357: the dither left in the clouds' own target, the arriving frame against the same moment held): dots 1.0 high and 1.3 low
still, 1.1 and 2.0 arriving; the history's lag 1.8 and 2.4 of 255 (CLOUDS.md §16). The disc and the sea are not diagnosed yet: found, held, and
the next fixes' measure.

**A measure can be the bug.** Check a new number against the thing switched off (the clouds off, the history off, the same moment) before
believing it; v11.356's two cloud numbers were each mostly something else.
