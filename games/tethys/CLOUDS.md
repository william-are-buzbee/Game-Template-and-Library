# CLOUDS.md — the sky's clouds and the weather's clocks

*v11.186 (19 Nov 2026, analysis_fog.md): the cloud is fog to every material in air — the caps (`CLD_CAPS`) and the deck at the camera as closed-form stand-ins in the fog chunk (clouds.js `CFOG`, `capFog`), and radiation fog in the calderas on calm clear nights (`poolFog`); DESIGN "The cloud as fog".*

Status: **passes A, B and C built as v11.87 (24 Sep 2026), with the low-poly exploration (§5) behind the `near clouds` switch; pass D (§6,
showers with a place) built as v11.88 the same day; the deck as a ray-marched volume (§8) built as v11.89 the same day — the person, on the
stills of v11.87–88: two systems, one clearly 3D and one "a paper you fully color in", that "in combination look worse"; the analysis in §8
and the build, on their full confidence. v11.90 (the same day, the person on v11.89: "this is definitely the system we are going with", "we 100% can
remove the old cloud system"): the slice deck and the lumps (§5) are struck, the clouds are the volume alone on both tiers; the clouds smaller, the
bases lighter and rounded; and `Q.vol` renamed `Q.march` — it had shadowed the master volume's key, the "hilariously bass boosted" audio.** **v11.178 (18 Nov 2026, §9): the clouds lit by the light that reaches them — grey bases, dark at night — the bands eased, the lagoon glow, the airglow and the twilight's far side.** Storms proper
(§6's last paragraph) are the next sky pass. Written from the discussion of
23–24 Sep 2026: the person asked whether the sky's several cloud kinds were designed or accreted, what this planet's sky should be and how
it should change by the day, the week and the year, for as much variety as is believable and no more, and how the clouds meet the rest of
the sky. §7 has the person's answers.

## 1. What was there, and what was wrong with it

Three layers, all designed in one pass (v11.17, 10 Sep) and reused since: **cirrus** at 9.5 km on the upper wind with its own slow weather
noise (the stringy ones); the **cumulus deck** at 650–1550 m, five marched slices of one 2D noise lit in three flat steps (the big ones with
dark patches); **scud** under a shower. Not accretion. But two of the things the eye caught were artefacts:

- **The dark patches were contour lines.** Every slice sampled the same noise and thresholded it a little higher, and the "core" darkening was
  a third threshold on the same field: nested thresholds of one map draw a topographic map. v11.17's own second unseen item, never answered.
- **The cirrus was a field of dashes.** One threshold on the fine cross-noise, so half cover gave many short dashes rather than fewer long
  streaks; after sunset the unlit cirrus was drawn lighter than the twilight, a scatter of grey ticks over the stars.

And the weather had one mode. Over the first 185 days: cover 0.1–0.7 for 85% of hours, over 0.8 only under showers (6%), cirrus present 69%
of hours; nothing read the hour of the day, the week or the year but the wind and the shower odds. A shower lifted the whole sky's cover by
0.5 within 40 real seconds, everywhere at once: you never saw one coming.

## 2. What this planet's sky is

The inputs are decided (PLANET.md): 1 g, Earth's radius, ~21% oxygen, a 5300 K star at Earth's insolation, a 27 °C sea, 11.5° N with 15° of
tilt, a 30 h day, a 185-day year, a spin 0.8× Earth's. Earth's cloud physics, so no invented cloud kinds; what differs is the rhythm.

- **The trade-wind sky is the mode.** Subsiding air under an inversion at ~2 km; small cumulus with flat bases at the lifting condensation
  level (~650 m over a warm sea) and tops under the inversion; showers from the odd one grown to congestus. Built in v11.17; this pass makes it
  read (§3).
- **Cloud streets.** A trade wind over a warm sea rolls the boundary layer into counter-rotating tubes along the wind, and the cumulus form in
  rows along it, a few kilometres apart. Built: the field stretched along `WIND_A` (by a fixed 1.25 since v11.321), rows `CLD.rowL` 4200 m apart; a calm
  dissolves them (a street needs a wind).
- **The day is long, so its cycle is strong.** Over a tropical ocean cloud and showers peak in the last hours of the night and at dawn — the
  cloud tops cool by radiation all night and the layer destabilises; the sea's own surface hardly warms by day — and thin by mid afternoon.
  Fifteen hours of night deepens that. Built: `weatherAt().day`, +1 at local 5 h, −1 at 20 h, on the cover and the shower odds.
- **Weather comes in waves.** In the trades disturbances pass every three to five days — a day or two of thicker deck and squalls, then
  suppressed clear days. Built: `wave`, −1..1 on a noise with ~4-day features, on the cover, the showers, the wind and the congestus depth.
- **The season is the rain belt's distance.** With the sun south the convergence zone is far and the trades strong and steady: streets, brief
  showers, a clear upper sky. With the sun north the belt comes near 11.5° N: calms, deeper congestus, evening storms over the giant, and
  cirrus as the outflow of that convection. Built: the cirrus is the still season's (present 75% of its hours against 38% of the windy's, mean
  0.40 against 0.12), the congestus deeper (`deep`), the haze whiter with the humidity (`hazeK`). The year is 185 days, so a season is ~46
  days — thirty-one real hours of play; the line's generations see it (LINEAGE.md), one animal sees a few days of it.
- **The giant makes cloud.** Its summit is 900 m, above the 650 m base, in a 7 m/s wind under an inversion: the trades forced up its windward
  flank wear a cap on it all day, swelling through the afternoon as the land heats (Hawaii's windward sides). ARCHIPELAGO.md said "cloud on the
  top"; nothing drew it. Built: a term in the field over the summit, downwind, `CLD_S.cap` 0.22 at night to 0.42 by late afternoon, needing
  the trades; and fixed lumps in front of the summit (§5).
- **The tops spread.** A full deck without rain at the night's end and in the morning spreads its tops flat under the inversion — stratocumulus
  from cumulus, the morning look in the trades. Built: `spread`, the threshold rising less with height.
- **Nothing else belongs.** No sea fog (reasoned at `HAZE`: warm trade air over a warmer sea never saturates), no stratus, no aurora at 11.5°,
  no lenticulars worth drawing at 18 km, no lunar weather (even at 8× tidal force the atmospheric tide is a millibar). Cumulonimbus with
  anvils, lightning and thunder are a still-season event and a pass of their own after D.

## 3. The deck as built (pass A; clouds.js, atmosphere.js `CLOUD_GLSL`)

One field, `cldN(w, f, fz)`, written twice — GLSL for the dome, the sea's topside and the land in air; JavaScript for the beam at the player
and the lumps — from a hash exact in float32 (Ashima's permute: integer products under 2^24), so the GPU and the CPU agree to the pixel. The
field: value noise in three dimensions, the first octave plain (a cloud's outline is a blob), three finer octaves billowed (1−|2n−1|: the
cauliflower inside it), gains 0.5/0.225/0.10/0.045, in the wind's frame (`WA`/`WP`), stretched along the wind by `CLD.stretch` 1.25 (v11.321:
fixed — it followed the trades, and a stretch that moves slides the whole field along the wind), rows `CLD.rowA` 0.07 across it, the tops leaning downwind `CLD.lean` 0.16 per unit height, the vertical scale `CLD.zk` 0.55 (a top is
related to its base, not a copy), plus the caps. The threshold is the field's own quantile of the cover, calibrated at load (`CLD_TH`: 21
quantiles of 6000 samples), so cover 0.4 is four tenths of the sky (`test/sky.js`: 0.149 / 0.469 / 0.749 for 0.15 / 0.45 / 0.75). The
march is as before (`Q.cloud` slices, the threshold rising `CLD.rise` 0.30·fz²), but each slice is its own shape; the thickness darkening is
smooth (`thick`, in place of the contour `core`); the lighting samples the field 180 m toward the luminary (gain 12, doubled as the sun
lowers); a high sun lights the tops, a low one the bases and the sides toward it; the lit colour is the deck's own sunlight `uDeckC`
(the sunlight keyframe at the sun's altitude plus the deck's 0.8° of depression, dimmed 45% at the horizon) while the deck is sunlit
(`uDeckL`, to 0.8° under the horizon) — the undersides amber at sunset, when to v11.86 they went blue-grey as the beam weakened; a silver
lining where thin cloud stands within ~20° of the sun (`fw`, forward scatter); the deck fades out within `CLD.near` 1400–2600 m by `uLump`
where the lumps stand. The cirrus: thresholded on a coarse field (sheets ~20 km along the upper wind, `0.70−0.30·cirrus` over 0.16) for
where it is, a fine one (`0.50–0.76`) for its fibres; unlit it is darker than the twilight (`nt`), under an overcast the grey sky's own colour.

## 4. The sky touches the world (pass C)

- **The beam at the player** (`cloudAt`, atmosphere.js `updateSky`): the deck's base along the luminary from the player, eased over ~0.7 s,
  is `K.cloudHere`; `sunL` and the moon's beam read it (×(1−`CLD_SHADE` 0.85·cloudHere)) in place of cover^1.5 — full sun in a gap, shade as a
  cloud drifts over at the wind's speed; the caustics, the shafts and the shadows follow since they hang off `sunL`. The sky's diffuse light
  still reads the cover. To v11.86 the beam was never full under any cloud in the sky and never shaded.
- **The shadows on the sea and the land** (`cloudSh`, in the fog chunk for every fogged material; `Q.cldSh` 1 desktop / 0 low): the base's
  density along the luminary at the fragment, relative to the shade over the player — the surface multiplies its direct light (the glitter
  and the little diffuse) by the ratio, so the sea under a cloud goes dark and the sea in a gap stays bright while the player stands in shade;
  the land (scene.js `LIGHT_GLSL`, in air) darkens by the beam's share where it stands under more cloud than the player and is left alone
  under less. One 3D noise per fragment in air. **v11.288 (GLOBE §11, one light for every distance):** one rule for all of it, `cloudK` — the
  point's beam over the player's, which the key light already carries — on the direct light: the surface's, the land's and everything else lit in
  air (scene.js `LIGHT_CLD_LIT`, at three's `lights_fragment_end`; the old after-light rule, `LIGHT_CLD_POST`, only for a material without that
  chunk), and the horizon's land past the far plane (horizon.js), which to v11.287 had no shadows at all. A face under less cloud than the player
  is brighter, to the whole beam (the surface's cap was 4, the land's 1); with the shadows off (the luminary under 0.05) it is 1. And a point
  over the deck's top (`CLOUD_H` + `CLOUD_T`, 1,550 m) is in the sun, one inside the deck under the share of it above: to v11.287 the field was
  read below any point over the base, so the giant's upper slopes took the shadows of a deck they stand above. **v11.292 (GLOBE §11.4, the
  person's dalmatian):** a cloud's shadow is lit by the light it scatters down through itself. `cloudC` is the cloud along the luminary at a point
  (0–1), `cloudKs` its two shares over the player's: the diffuse light 1 − `CLD_DIFF` 0.75·c (a cumulus of τ ~25–30 lets out ~a quarter of the
  sun on its top), the beam and the glints 1 − `CLD_SHADE` 0.85·c, as before. The shade on screen 0.155 → 0.21 of the sunlit ground from 80 m
  over the stage at noon; **v11.374: `CLD_DIFF` 0.55** — the quarter is of the light and the frame is the screen's (no sRGB step), where a quarter looks a half; dry ground at noon 0.45 → 0.60 of the sunlit on screen, a third of the light; `cloudSh` (the beam's) stays for what reads only the beam.
- **The cap** as above.

## 5. The low-poly exploration: the lumps (struck v11.90 — the record of what was tried; the volume of §8 replaced them)

The person's ask of 24 Sep: the deck is the one thing in the frame that is not low-poly; explore the near clouds as flat-shaded lumps with
real parallax. Built: a pool of `LUMP_N` 24 meshes, each a heap of 14–21 dodecahedra of the kit (detail 1), flattened, packed, their
undersides pressed to one flat base (the condensation level is a plane), countershaded by `merge` (white tops, a grey base), the normals each
puff's own ellipsoid so the deck's three steps band across a puff rather than flashing per facet (the silhouette keeps its facets). Placed at
the field's maxima: every `LUMP_T` 0.5 s the field is scanned on `LUMP_CELL` 300 m cells in its own frame within `LUMP_R` 2400 of the camera
(0.6 ms); a cell above its eight neighbours and `LUMP_MIN` over the threshold is a cloud, keyed by its cell so a lump keeps its cloud as the
world drifts under the field, measured by a walk along and across the wind (`lumpMeasure`, ≥220 m), grown in and out by scale over a few
seconds. Drawn in the horizon pass (the far plane is 1600 m; a cloud a kilometre off at 650 m would clip), lit by the deck's own colours
(`uLmpL`/`uLmpS`, the low sun lighting the bases by `uLmpK.x`), fogged by the air. The giant's cap is five fixed lumps over its summit,
downwind, scaled by the cap's strength, hidden when the camera is within the scan's reach (the scan finds the cap itself then); they stand in
front of the summit, which the dome's deck, drawn behind the land, cannot. Under water the deck draws in full (`uLump` 0). The switch off
restores the deck to the near sky. What it costs: ~2900 triangles a lump, up to 29 lumps.

Seen (24 Sep, the loop driven by hand, `test/render/v87c_*.png`, `v87d_*.png`): at boot (cover 0.53, the trades) streets of cumulus to the
horizon, a low-poly cumulus with banded shading overhead and a long street-ribbon with a grey base; at cover 0.62 a broken deck with lit
tops; at cover 0.08 a few small clouds and blue; the sunset from the sea with the undersides pink and the sea's glow; the cirrus streaking
along the upper wind, sparser than before; from 40 m up the sea darker under a cloud's shadow. Not seen: the cap on the giant from our island
(at 18 km it is under the haze's 7% contrast, as the giant is), the lumps at the crossing of the surface, the deck from under the water, the
lumps in motion on the person's screen, the cost on the 4060.

The judgement, for the person: the lumps read as low-poly clouds when they are the size of a cumulus and shaded in bands; as faceted grey
slabs when a single cloud fills the sky from below (the first cut: 6–9 puffs, flat facets). Whether the near sky should be lumps at all, and
whether the whole deck should some day be lumps (a far field of small ones, instanced), is theirs to say after a look.

## 6. Pass D, built (v11.88): showers with a place

A shower is a cell with a place (clouds.js `SHWR`, `CELLS`, `updateCells`). The weather's rain (`weatherAt().rain`, ~8% of hours, before dawn and
on a disturbed day) is only the trigger now: an episode (rain after a dry quarter hour, counted as the clock passes since v11.337 — the walk back
from the clock it replaced birthed a cell every 20 real seconds of rain) births one cell `SHWR.ahead` 6 km
upwind of the player, on a track across the wind hashed from the episode (±`SHWR.band` 4.5 km: most pass beside you, about a quarter over you),
radius 2.2–3.2 km. It is steered along the wind at `SHWR.u` 2.2 × the trades — the flow at 1–3 km that carries a congestus outruns the surface
wind and the deck's drift, so a shower visibly overtakes the cumulus round it — and lives `SHWR.life` 800 real seconds (the deck drifts in
real time; a shower crossing at the game clock's 45× would be a film run fast), growing over 120 s and dying over 220 s; two at once at most (an
episode every ~7 game hours, a cell alive 13 real minutes). Its congestus is a Gaussian bump in the cloud field at its anchor (`cellK`, `CLD.bump`
0.5: the deck thickens there, `T` up to 3× under it, the lumps grow to 3× their height — a tower — and the sea goes dark under it through
`cloudSh`). Its rain at the camera is the cell's profile at the camera's distance (`SHWR.shaft` 0.5 of the radius: the rain shaft is narrower
than the cloud), and the dome draws the shaft as a curtain from the base to the sea (`SKY_FS` `curtain`: the ray's path through a vertical
cylinder, denser toward the axis, fogged to its own distance, the far haze cut behind it; `SHWR.vis` 2500 m hides half; since v11.382 leaning cores, §25). Everything that read
the weather's rain reads the cell's here: the rain and its rings, the patter, the haze, the gust (`windK`), the base's drop, the scud, the sky's
darkening. The bow needs a cell in reach (`cellNear`, within three radii) and stands only on the curtain along the ray or in the rain here. The
cover lifts a quarter near a cell (the weather's own +0.5·rain lift is gone). The lumps stand down as the cover closes (`CLD_S.lump` × smooth
0.82→0.5 of the cover): a broad plateau of cloud gets one lump at its maximum, so under an overcast the near sky was a bare hole — the deck
draws it. A save loaded mid-episode gets no cell (the shower passed).

Seen (`test/render/v88c_*.png`, `v88d_*.png`, a cell placed by hand on the clearest day): from the sea a cell 4 km upwind is a towering lump
over a thickened deck with a grey shaft under its base to the horizon; at 1.8 km the tower fills the sky; over the camera rain, rings on the
sea, a dark ceiling, the beam gone (`sunL` 0.05); passed 2.5 km downwind the sun back, the tower behind; with a low sun and the cell opposite
it the bow arcs over the cell. Not seen: a cell born by the trigger in play and crossing at its own pace (13 real minutes), the curtain at
night, the sound of a shower passing beside you (the patter is the rain here only).

After D — the next sky pass: cumulonimbus in the still season — an anvil spreading downwind at the tropopause (the cirrus), lightning as a light
event, thunder by the distance, a squall line; and a distant shower's hush.

## 7. The person's answers

- **23 Sep 2026:** the four asks — is the layering deliberate; what belongs on this planet by the day, week and year; as much variety as is
  believable and no more; the clouds against the rest of the sky; rain and storms only if they fit.
- **24 Sep 2026:** "Let's explore that direction [the near clouds as low-poly lumps] and let's put D off for the next pass. Go right ahead."
- **24 Sep 2026, on v11.87:** "Wow. Looks awesome. Go ahead on D if you're ready."
- **24 Sep 2026, on the stills of v11.87–88:** the two cloud systems "are not cohesive and in combination look worse"; asked what is believable (one morphing layer that gets visually split, §1–2), whether one could replace the other (§8: the volume replaces the slices; the lumps stand down), and whether a foundational change had been avoided for the low-poly vibe ("quantize the shit out of it until it looks compressed enough" — built as the banded light); "go ahead and implement this", with full confidence.
- **18 Nov 2026 (v11.178, §9):** the clouds' dark undersides "resemble the night sky in a way that is hard to distinguish", and "not being sure where
  is sky until you see stars can be off-putting"; "make the sky and the clouds part of the palette". All four proposals yes (the clouds lit by light, the
  airglow, the twilight's far side, the lagoon glow); a moonless night "believably dark" ("we might add the readability back"); §8's three bands: "soften them a touch".
- **15 Dec 2026, on v11.331 (stage 4's close detail):** "Looks great". Of the wisps offered — strands in the clouds themselves (wind-combed, along
  their edges, seen from anywhere near) or particles past the camera while flying through cloud — "yes do both. in that order."
- **15 Dec 2026, on #325 (v11.333 as first written: motes, flecks of cloud streaming past the eye in cloud):** "it 100% looks like snow and I can't
  really think of any effect like this that wouldn't look like snow … we might have to remove this effect for now"; and "I couldn't really notice any
  movement when I passed through a cloud". #325 closed unmerged (the code is on the branch `claude/tethys-clouds-motes`). Offered instead: the in-cloud
  fog varying along the line of sight (thicker and thinner sheets passing as you fly): "That sounds physical. How about after the far layer we do
  that." So: the far layer, then the in-cloud fog's sheets.
- **15 Dec 2026, on #326 (v11.333, the far layer), from 2.5 km up with the sun at 61°:** "looks beautiful, I just do see a horizon line. but it
  looks amazing". The line is the cloud tops' own horizon (~50 km), and only more air softens it; offered the far layer as it was (2.5e-5 per metre)
  or a hazier air (6e-5: the edge over ~10 rows, not 3; the far deck greyer from 6 km): "326 with hazier air please."
- **22 Dec 2026, on the clouds from above (§19):** "I really am a fan of that new look for the clouds. Go right ahead with 1-6"; "Smooth light please"
  (§8's bands gone); clouds lift flyers, "and should thus grow and die" (§20); ringmouths do not see polarised light, "for now at least".

## 8. The volume (v11.89): one cloud system, marched

**The seam, named.** After v11.88 the sky had two cloud systems drawn two ways: the near lumps, lit as forms, and the far deck, a stack of five
slices of a flat map shaded by its density thresholds. The first read as objects, the second as paper, and the join between them fell at the
wrong distance — a real cumulus changes its look with its angle (a flat grey base overhead, its sides and bumpy top from 5° to 30° up, a
painted band at the horizon), and five slices cannot show a side. The person (24 Sep): is there a foundational change we have been avoiding
for the low-poly vibe — real clouds, quantised until they look compressed enough? Yes: the project already derives everything physically and
shows it stylised (the caustic, the fog, the pigments); the clouds were the one place the rule broke, since they started from a fake, flat
density. The fix is the density.

**Built.** The same field (§3), read as a true 3D density and ray-marched by the dome (atmosphere.js `cloudVol`, `VOL_*`):
- **The noise tiles** (clouds.js `CLD_NOISE_GLSL`, the JavaScript twin): the cell's hash folded into a period per octave (`CLD_ATLAS.per` 16
  base cells, doubling with each octave, a lacunarity of exactly 2), so the field repeats every 20 km and an atlas holds one tile; the
  shadows and the beam at the player use the same tiled noise procedurally (their materials are at WebGL's 16 texture units).
- **The atlas** (`cldBake`, once when the renderer is up): the GPU runs the noise over 32 slices of 256² (8 by 4 in a 2048×1024 half-float
  target, bytes where half float cannot be rendered), the slices from z 0 to 0.6 noise units (the deck's height × `CLD.zk`); read back it
  matches the JavaScript noise to three decimals. `cldFT` reads it with the tile inset a texel from the slice's edge and the height mixed
  between two slices.
- **The density** (`cldDensT`): the field's coordinate at a world point — the wind's frame, the streets' stretch, the lean, the height in the
  *local* deck (`uVolT.x` × (1 + 2·cellK): a shower cell's is deeper), the caps and the cells as in `cldN`, the threshold rising with the
  height — so towers, the giant's cap and a shower's congestus are the volume's own shapes.
- **The march**: the ray's entry and exit of the slab (base to the deepest top; a camera inside it starts at itself — fogged in on the
  giant's summit), up to `Q.vol` 80 steps growing with the distance (`VOL_DT`: the greater of 30 m and 1.8% of the distance) from an
  ordered 4×4 dither of the start (the sky's own dither hides it; a hashed jitter was speckle, a small one bands), to `VOL_FAR` 16 km. The
  transmittance by `VOL_SIG` 1/120 per metre of full density (a 300 m path is 92% opaque). At every step with cloud two samples toward the
  luminary (`VOL_L1` 120, `VOL_L2` 300 m) give the light that reaches it (`VOL_SIGL`).
- **The light, banded after the cloud**: the sun's share is the mean over the ray's cloud, quantised to three steps — terminator lines on a
  form, not contours of a map; the ambient by the mean height in the deck (the base darker, `amb` 0.85–1.15 of a shade that is the sky's
  blue-grey pulled a third toward grey); a low sun lights the bases and the sunward sides on its own, since the light samples from a base
  leave the cloud sideways into clear air; the silver lining stays (forward scatter for thin cloud); the whole fogged toward the horizon by
  the mean distance of what was seen. The old `cloudDeck` stays as the fallback: `Q.vol` 0 (the low tier), no atlas, or the `cloud
  volume` switch off — live, so the two can be compared.
- **The lumps stand down** (`near clouds` off by default; the stored record's version bumped so an old 'on' does not survive): they were
  the second system. The code stays behind the switch.
- The noise's scale went to 1/1000 m (from 1/1250): at half cover one cloud filled the sky overhead; trade cumulus are smaller and more.

**Seen** (`test/render/v89d_*.png`, `v89e_*.png`, the loop driven by hand): boot (cover 0.53, the trades) — cumulus in three tones, white
tops, grey sides, blue-grey bases, forms to the horizon; overhead a cel-shaded volume; the broken deck at 0.62 with lit patches; the sunset
toward the sun as backlit silhouettes with silver rims, away from it as pink-lit faces; the clearest day as small fair-weather cumulus; a
shower cell as a dark plateau with the rain shaft under it; the giant's cap as a bank over its outline from 300 m up; a moonless night as dark
shapes over the stars. The first cut was a solid grey ceiling — a comment swallowed the line that writes the field's uniforms, so the
threshold was 0 — then speckle from a hashed jitter, then stripes from a small one. Cost in the app's pane: within the noise of the frame at
1536×1152 (10.7 against 10.2 ms with the slices); the 4060 at 1600×900 is the number to ask for.

**Open, for the person**: the three bands (`floor(q·3+0.5)/3`) against a smoother light; the clouds' size (`CLD.sc`); whether the low tier
should march at fewer steps or keep the slices; the horizon band (the march ends at 16 km, the old deck faded at 3° — the lowest degrees are
empty of cloud); the cirrus is still the 2D field of v11.87 (a thin layer at 9.5 km needs no volume).

**v11.90, the person's look at v11.89** (24 Sep): "WOW … much more inside the world, it has a real sense of scale that is incredibly helpful for
context against the vastness of the ocean." Their points, and what was done: **too large?** — trade cumulus are 0.5–1.5 km across and wider than
tall, so `CLD.sc` went from 1/1000 to 1/750 (the threshold recalibrates itself); at other sizes they would also look right, and the knob is theirs.
**Too dark, and a clear line where the clouds stop** — the ambient by height is 0.95–1.2 of a shade pulled half way to a light grey (0.62),
and the base is rounded: the threshold rises again under `CLD.base` 0.12 of the deck's height (a cumulus base is flat, the condensation
level is a plane, but it is not a cut). **The old system** — struck: `cloudDeck` (the slices), the scud slice, the lumps, the `near clouds`
and `cloud volume` switches, `Q.cloud`; the low tier marches too (`Q.march` 28, unmeasured there). **The audio** — `Q.vol` was the master
volume's key since v11.14; v11.89's `vol:80` for the march's steps shadowed it in the same object literal, and the game played at 80× gain
through the compressor. Renamed `Q.march`.

## 9. The sky in the world's palette (v11.178, 18 Nov 2026)

**What was wrong.** The volume's light (§8) was mixed from the sky's own colours: its shaded side zen·0.9 + hor·0.2 by night and half of that pulled
to grey by day, its lit side by night zen·1.6 + hor·0.6. So at night the core of a cloud was the night sky to the level — told apart only by the stars it hid
— and on a moonless night the clouds were a little *lighter* than the sky; by day the bases were a darker sky-blue, the deck overhead a slate ceiling whose
cores read as holes. And the night sky's horizon was the dark sea's colour: no line between them.

**What a cloud is.** White droplets: its colour is the light that reaches it — the whole sky's (bright at the horizon, so less blue than the zenith), the
sea's from below (dark, a few per cent), and the luminary's. Over an open sea at night an unlit cloud hides the sky's own glow and is lit by almost nothing:
a dark starless shape. By moonlight its moon side is silver and its core dark.

**Built** (atmosphere.js `CL_LIT`, `LAGOON`, `AIRGLOW`, `TWI`; DESIGN The sky; effects `cloud light`, `lagoon glow`, `airglow`, `twilight bands`):
- **The clouds lit by light.** The dome's light on a cloud is the sky's mean (zen·0.55 + hor·0.45) with 70% of its colour gone (`sat` 0.30); the shade
  is `shD` 0.92 of it by day and `shN` 0.45 by night (below the sky behind it); the lit side at night `litN` 0.8 of it plus the moon's light ×0.30; under
  rain 0.55. The three bands stay, their edges eased over ±`soft` 0.12 of a band.
- **The lagoon glow.** The pale floor under the mean point of what the ray saw (v11.NNN: `lagMap`, far.js `lagGlow`; to v11.498 any floor under 3–40 m of water) tints the base turquoise (`tint` × `k`), the
  most at the base and on the shaded side, none over land or under rain: the light on a cloud's underside the Pacific's navigators read for an atoll beyond
  the horizon.
- **The airglow.** The upper air's own light, most of a moonless sky's: brighter toward the horizon by the layer's slant (van Rhijn, a layer at 90 km,
  held to 4×), dimmed in the last degrees; × (1 − dayK). The sky over the sea is lighter than the sea, so the line shows, and the clouds stand dark on it.
- **The twilight's far side.** Opposite a sun near the horizon the planet's shadow rises as a blue-grey band, its edge at 0.01 + 0.85 × the sun's
  depression (sines), with the pink of the anti-twilight arch over it; after the haze, which is in the shadow too.
- **The tone curve on the dome** with `soft highlights` (v11.175 left the dome out): the sky, the sun and the clouds' tops roll off as the land and the far
  sea do.

**Open, for the person:** the moonless night's readability (`shN`, `AIRGLOW.col`: the person may want it back); the lagoon glow's strength (`LAGOON.k`);
the belt's and the shadow's (`TWI.bK`, `shK`). The sea's own reflection (`skyLite`) and the horizon pass's far sky do not carry the airglow or the
twilight bands: the sea under them is the sky without them, which reads as the line between them.


## 10. Rain that reads from anywhere (the design, 11 Dec 2026)

The person (11 Dec 2026): *"Rain looks hard to read, despite the game actually reading super clearly at 5000 meters in the air … we need to figure
out how to make rain read really clearly from anywhere, even above the rain cloud. I don't know how high some animals fly but I think the cloud
level will be crossed for sure."*

### What rain is today, and where each part can be seen

A shower is a cell (§6): a bump in the cloud field 2.2–3.2 km across that grows to a tower 3× the deck's thickness, and a rain shaft half its
radius wide. What shows it:

| part | what draws it | seen from |
|---|---|---|
| the tower | the cloud march (`cloudVol`) | below the deck, looking up; from above since v11.314 (the lid) |
| the curtain (the shaft from base to sea) | the dome (`SKY_FS` `curtain`), rising rays only | the sea and low ground, looking toward it; never looking down |
| the dark under it | the clouds' shadow (`cloudSh`) | anywhere, but it is a cloud's shadow, not rain's: any thick cloud casts it |
| streaks, rings, patter, haze | the camera's rain (`SKY.rain`: the shaft over the camera) | only inside the shaft, rings within 34 m |

So from beside a shower at sea level it reads (the curtain and the tower); from a height it does not. The curtain is never drawn on a ray that
falls, so over the deck's base it is gone. The sea under a shaft is the sea anywhere else, since the rings are the camera's and reach 34 m. From
over the deck there is a whiter bump in the cloud, and nothing that says rain.

### How Earth shows rain from a height

- **From over the clouds: the tower.** A shower cloud is the tallest thing in the sky. A trade cumulus stops at the inversion (~2 km); a
  shower's congestus pushes through it to 3–5 km, and a cumulonimbus to the tropopause, spreading into an anvil. From an aircraft, rain is where
  the towers are: hard white cauliflower tops on the sun's side, their own shadow across the deck on the other, and at night lightning
  lighting them from inside.
- **From beside it, under the deck: the shaft.** A grey veil from the base to the sea, darker toward its core, ragged at its edges where it
  evaporates (virga). This is the classic look from a ship, a beach or a low aircraft.
- **From straight over it: the footprint.** Where rain falls on the sea there is no sun glint (the drops roughen the surface past the glint's
  scale), the water is darker and matt, and its edge is a line. On land the ground darkens, wet.
- **From inside it: the streaks**, slanting with the wind and lengthening with your speed, and the grey all round.

### The options, each something to say yes or no to

1. **The tower that reads as weather from above** (clouds.js `cellK`, the march's top). The cell's tower goes on through the inversion: to
   3–5 km, its top lit hard on the sun's side and shadowed on the other, casting its shadow across the deck. Optional: an anvil, a flat
   spreading top downwind (the cumulonimbus of CLOUDS.md §6's "after D"). Cost: only the rays near a cell march further (the top bound is the
   tallest cell's; the march steps through empty air fast).
2. **The curtain on every ray** (the cloud pass). The same shaft drawn for falling rays, from the base to the sea, so from a height beside a
   shower, or through a gap in the deck, the grey column stands under its cloud. Cost: an analytic cylinder a pixel in the low-resolution
   cloud target, as the dome's is.
3. **The footprint** (the sea's surface, the terrain). Under a shaft the sea loses its glint and darkens a little, with the rings' texture at a
   scale that reads from far (a grain, not rings), and the land darkens wet. A clear edge where the shaft ends. Cost: one distance to each of
   the two cells a fragment (the cells are already uniforms).
4. **Flying through it**: the streaks at any height under the base, slanting with the wind plus your speed, longer the faster you go; inside the
   cloud, the grey of the fog. For when flyers come.
5. **Lightning**: a tower's inside lit for a moment (from above, from the side, at night most of all), and thunder by the distance. Its own pass,
   with sound.

**Recommended:** 2 and 3 first (they make the rain itself visible from any height under or beside the deck, and the sea under a shower readable
from the air), then 1 (what makes a shower read from over the clouds), then 4 with the first flyer, and 5 as its own pass.

**Decided** (the person, 11 Dec 2026): *"For rain, 2 sounds great. 3 also sounds good. 1 sounds physically correct and lightning will be down the
line."* 2 and 3 are v11.318 (clouds.js `rainAir`: the shaft's chord on every fogged ray and the footprint under it); 1 next; 5 later; 4 with
the flyers. Seen with v11.318: from 300 m a shower 2.5 km off is a darker wall over the sea with the sea under it darkened, where it was nothing;
one 5 km off is a band at the horizon, its true size (650 m of shaft under the deck); from over the deck the shaft is under its own cell's
cloud, which is why 1 is the one that reads from there.

## 11. The clouds marched to the world (the rewrite, 13 Dec 2026)

**Why.** Since v11.314 the volume has been laid over the world by pieces that guess where the world is: the dome behind it, a disc on the deck's top
(v11.314), a shell round the eye inside the deck (v11.325), a 200 m ground texture to stop the march (v11.325), a fixed distance inside a cloud
(v11.325). None of them knows what the world drew at a pixel, so each fix leaked somewhere else. The person, 13 Dec 2026, on #312's preview: the
cloud "just exist on top" of the trees, "spots where the clouds just come out and exist in front of you rather than there being fog", a hard line where
the 200 m ground and the real hill disagree — and the storm's fog, worked out on each surface, "looked great". And: *"We are ultimately going to add
flying animals who go above the cloudline and pass through clouds during gameplay. So we have to get this right in a way that allows for real
physical clouds that feel good, particle effects, trailing wisps of clouds, rendering far out into the distance."*

**The plan** (proposed 13 Dec 2026): the world drawn first into a target that keeps its depth; the cloud marched for each pixel of its low-resolution
pass from the eye to the world's surface there (or the volume's far side); laid over the world. Below, inside, above and through the deck are one
path, and the disc, the shell, the ground texture and the in-cloud fog band go. In stages, each its own pull request with its cost measured:
1. the world into its own target, its depth kept (nothing seen changes; what it costs) — v11.326;
2. the march reads the depth (on WebGL2 the disc, the shell and the ground texture are no longer used; they stay as WebGL1's path, below);
3. the cloud's edges against thin things (leaves, branches) when the half-size march is laid at full size;
4. for flight: the cloud's detail up close (a 3D noise), wisps and particles in it, the far layer past the march.

**Decided** (the person, 13 Dec 2026): *"go ahead and go with our current version of tethys"* — three.js r128, not the r187 upgrade first; *"I don't
mind everything being on WebGL1, if that's what everyone has … We can always make an upgraded version eventually"*; *"Go for your stages and order."*
The new path is WebGL2's — nearly every browser in use has it, and the cloud volume's pass (CLDP) has been WebGL2-only since v11.188 — and a WebGL1
browser keeps the clouds as they are, which is what everyone gets where WebGL2 is missing.
And (14 Dec 2026), told that WebGL2 is what nearly everyone has: *"Yes, webGL2, thats perfect. Clearly the correct choice and we can make new
clouds for webgl1 later. As long as we note that, we're good to just keep moving forward."* **Noted for later:** WebGL1 browsers keep the v11.325
clouds (the dome's march, the disc, the shell, the ground texture) until a WebGL1 version of the new clouds is made.

**Stage 2 done** (v11.327). The horizon pass and the world share one depth buffer (the back and front halves of the depth range), the depth is resolved
mid-frame, the march (CLDP) runs from the eye to each pixel's depth, and the overlay (`CLD_OVR`) lays it over what was drawn by depth-weighted
upsampling; the dome takes the rest. Inside the deck the cloud fog's density at the eye is added to the march's first 500 m, so the in-cloud fog is as
thick as v11.325's — stopped at the world like the rest. Above the water on WebGL2 the disc, the shell, the ground texture and the fog's deck and caps
are no longer used. Left for stage 3: a fringe on thin things (leaves, a cloud's lower edge on the grass) where the half-size march meets them.

**Stage 3 done** (v11.328). Three faults, each seen in a shot before it was fixed. (1) The dome read the march bilinearly, so a sky pixel beside a
leaf or a branch took a share of the march pixel that ran to the leaf and stopped there: a rim of clear sky round everything against a cloud. The
overlay's depth-weighted upsample is now one function (`cldUp`) and the dome's too, for the sky (depth 1e9). (2) The march is kept over frames, its
history clamped to the 3×3 of march pixels around it; with a leaf's and the sky's in the same 3×3, moving, a pixel kept the other's — the rim again and
flecks of cloud on the leaves. The clamp now takes only the neighbours at the pixel's own depth (`CLDT.dz`). (3) The world's far plane (1600 m) is
stored as the depth split, which a 24-bit depth rounds a step past; `wdZ` read it as the horizon pass's near plane, 20 m, and the land at the world's
edge took no cloud — a dotted line along a cloud's lower edge on the giant's flank. Tried and dropped: a wider ring of four march pixels for a sky gap
thinner than a march pixel (no measurable change in the views tried). Left: a twig a pixel wide inside the deck can be a little darker than the fog
round it (its fallback has only the eye's fog, not the march's cloud, to its depth); the history is still found by direction, not by the eye's move —
near cloud smears in flight, which is stage 4's.

**After stage 3** (v11.329). From the deck's height a near cloud read half transparent — the horizon through it, near and passing through — because a
ray's steps there were 600 m all along and a cloud a step wide was hit or missed by the jitter. The steps now start at 30 m and grow to that, on top of
the old budget (`VOL_DECK.k`, `.n`).

**Stage 4, first part** (v11.330). The person (14 Dec 2026), on v11.329: falling past the cloud base the clouds "warp or change shape just a
touch … like a line is being dragged down that is cutting them". A filmstrip of the fall (1 m a frame, 666 to 635 m, the base at 650) showed two
switches at the base, not the history: the eye's fog ended at a plane at the base (a hard line across the clouds seen from just inside it), and
under the base the overlay laid the whole haze over the cloud at once while the march's own haze (`dk`) went out over 200 m — at 649 m the clouds
went milky in one frame. Both are continuous now (`VOL_DECK.soft`, `uLid.z`). The history is found by the eye's move too (the march's second output,
the cloud's distance): measured on the fall, it took 11% off the pixels that differ between the frame on arrival and the settled one, so the
history's lag was a small part. Still to do in stage 4: close-range detail, wisps, the far layer.

**Stage 4, close detail** (v11.331, clouds.js `CLD_DET`, `cldDetData`). The field is a baked atlas at 750 m a cell, smoothed by its 0.05 edge: from
a few hundred metres a cloud's side was a smooth wall with flat shadow planes on it. Within 1200 m of the eye (all of it to 300 m, none past 1200)
the march adds a billowed noise to the field's value before the edge: a 32³ tile of inverted cell noise, three octaves, 240 m a side, made at load
(about 20 ms), carried with the field by the wind and rising through it at 0.6 m/s. The edge breaks into lumps and a cloud's fringe throws small
fragments; the light march sees the same lumps. The tile is centred on its mean, so the detail moves the edge out as much as in: a cloud is the same
size near as far, and nothing grows or shrinks as the eye comes to it. Amplitude 0.25 of the field's value (the edge is 0.05 wide); 0.07 was tried
first and could hardly be seen. The tile is read only where it can move the edge (within amp·`CLD_DET.dev` of it), so deep inside a cloud and
in clear air it costs nothing; at the deck's height, where the near field is mostly edge, it costs 9–15% of a software frame. The light march sees
the detail too: without it (tried) the lumps had no shaded undersides and read flat. The tile is mipmapped and read at the march's step (`vDetL`, at
most a level down): read whole at the near steps (30 m) its finest octave (15 m) aliased into the jitter's 4×4 grid inside the deck until the
history settled; read coarser at a distance, the lumps washed out. WebGL2 only (a 3D texture); WebGL1's clouds are as before.
Still to do in stage 4: wisps, the far layer.

**Stage 4, wisps in the clouds** (v11.332, clouds.js `CLD_WISP`). The person (15 Dec 2026) chose both kinds, these first, then particles past the
camera. Toward a cloud's top (`fz` 0.40 to 0.55 and above), where the wind shears it, the close detail's tile is read stretched along the wind (1400 m
a tile against 260 across and 160 up), leaning 400 m downwind over the cloud's depth and sliding along it 3 m/s faster than the field, at a larger
amplitude (0.50 against the sides' 0.25): the tops' edges comb out into strands trailing downwind; the sides stay lumpy. One read per sample where the
edge can move, two in the band where the two kinds mix. Tried first and dropped: a separate faint density in a band outside the edge (strands round
the clouds). At the march's resolution its strands blurred, and along a ray they summed into a milky veil over the near view, and the tile's repeat up
(every 160 m) stacked into stripes — the combed tile is read on a skew (`wsk`) for that. And the two reads as one, at the mix of the two places: they
are hundreds of tiles apart, so the mix ran through the tile in metres of height (fine stripes).

**Stage 4, the far layer** (v11.333, atmosphere.js `VOL_AIR`, `vFarE`). From over the deck the march has reached the deck's own horizon since v11.319;
what hid it was the clouds' haze, 9 km of air at any height (99% at 40 km), where the world's own haze is the boundary layer and the cloud layer, clear
above. From the deck or over it a cloud is now hazed by the air on its ray: the world's (`mistRay`) and a thin air thinning with height (6e-5 per
metre at the sea, a scale height of 8 km; 2.5e-5 left a line where the deck met the sky, below). Unhazed, the far steps (1–2 km) showed streaks and speckles — a 1 km cloud hit or missed by the jitter —
so a sample's edge is softened by its step and the far steps read the light once. The 2D far layer (a baked, mipmapped cover map past ~20 km) was
the plan had that not been enough; it was. Under the deck nothing changes. Next (the person, 15 Dec 2026): the in-cloud fog varying along the line
of sight — the stage 2 fog inside the deck is one density, the eye's, all the way to the world, so flying through a cloud nothing passes.

**Stage 4, the fog's sheets** (v11.336, clouds.js `CLD_SHEET`, `cldSheet`). The person (15 Dec 2026) chose it over the motes. Inside the deck the near
fog was the eye's density added to every sample to 500 m; now each near sample takes the field's own density there × `CFOG.deck`, varied by the
close detail's tile read flattened (340 m along, 120 m up: sheets ~30 m thick), carried by the wind and boiling, mean about 1, at the step's
mip level less one (level 0's finest octave showed the jitter's grid; the step's own level flattened the sheets). Seen first unshaded: grey before
grey, nothing passed but where the world showed through; so each sample is shaded by the sheet's slope toward the light (a sheet's sunward side
lit, its far side in its shade). Near the eye in cloud the steps are 12 m (30 m was a sheet's thickness; 8 m looked the same at twice the cost),
and the light is read again only past 20 m. The world now shows where the cloud thins, where the eye's fog ran 500 m past its edge. WebGL2 only;
out of cloud, and on WebGL1, as it was. No cost measurable in software in a cloud's base.
**Have they faded?** (v11.432, 28 Dec 2026.) No. In the same solid cloud (the field forced to 1, the same twelve places and second) they spread the light 3.31 levels in
v11.336 and v11.366, 2.97 in v11.367, whose cloud is darker inside (`CL_LIT`), and 3.56 in v11.394: 2.42, 2.42, 2.40 and 2.75% of the cloud's brightness. Without
them 0.8 to 0.9. The code of the sheet is v11.336's but for `turn` (v11.375), which lays the same sheets elsewhere. How plain they are goes by where they lie: 1.0 to 7.6
over 138 eyes in one cloud, 2.7 the mean, so one reading of one place says nothing about a fade; v11.336's 7.4 was a plain place.

## 12. The variety (v11.348, 17 Dec 2026)

The person (17 Dec 2026): "making the clouds more varied and less uniform and of different sizes? Or working on cirrus clouds in 3d." Variety
first, the 3D cirrus its own change after.

**What was there.** One noise (`cldF`, four octaves on a 16-unit tile) at one size (`CLD.sc`, 1/750 per metre) cut by one threshold for the
whole sky: every cloud a sibling, the cover the same everywhere (only the streets and the shower cells lifted it), and the tile's repeat
(20 km along the wind) readable from the air as a lattice of like clouds.

**What it is now** (clouds.js `CLD_VAR`, `cldVar`, `cldMix`; GLSL `cldVarGLSL`, `cldMixGLSL`). Two slow fields over the field, both at the
field's point (so they drift with the wind, as the clouds do):

- **The size.** A value noise of cells 18 km across the wind and 22 along, through smoothstep(0.42, 0.58): regions where the field is the noise as
  it was, regions where it is the same noise read at half the frequency (`big`, at its own place in the tile, `off`) — clouds twice as wide and,
  the height read as slowly, deeper — and narrow bands where it is a mix (27% of the sky reads both, the only place the noise is read twice). A
  mix of two noises is flatter than either, so it is rescaled about the noise's mean by 1/√((1−w)² + w²).
- **The cover.** A second value noise, cells 10–13 km, × 0.3 added to the field: a region of more cloud and one of less. The threshold table
  (`CLD_TH`) is the mixed field's quantiles over 400 km, so the weather's cover is still the cover over all: asked 0.35, measured 0.33–0.38 (test/sky.js and a 60 km map),
  from under 0.04 to over 0.8 in 2 km squares (the tenth to the ninetieth).

**Not a size that varies smoothly.** The obvious way — a scale that changes with place — is the v11.321 trap: the field's point carries the
wind's drift (tens of kilometres and growing), so a scale that changes with place slides every cloud along by that drift times the change ("Everything just ZOOMED across the screen").
Two fixed sizes blended by a slow field never do: each is a plain read of the field's point.

**Where it is read.** All three twins: the shadows' procedural field (`CLD_FIELD`, every world material, both slow fields at each fragment), the
march's atlas field (`cldDensT` reads `vCv`), the JavaScript (`cldN`: the fog at the eye, `cloudAt`, the world map). In the march the slow
fields change over kilometres, so atmosphere.js takes them every `CLD_VAR.step` (300 m) along the ray and between by a line, and the light
samples take the step's; the first version, read at every sample with a two-octave cover, cost the cloud pass ×1.44 in a cloud's base.

**What was tried and taken out.** The big clouds' rise eased (taller towers): their tops flattened against the deck's ceiling.

**Unseen.** The person's GPU and eye: whether the size regions read as weather (a field of big cumulus beside one of small) or as a seam where
they meet (the band is a few kilometres wide), and whether the clear regions are too clear at low cover.

## 13. The cirrus with a depth (v11.349, 17 Dec 2026)

**The person's choice** (17 Dec 2026), of three: a cirrus that *looks* 3D now (a thickness, a light, a fall, cheap), the true volume (a march you can
fly into) later — "Looks 3D now, volume later". The flat field of v11.87 (§3) was one plane at 9.5 km: it moved with the eye as a whole, every
fibre the same white, nothing under it.

**What it is now** (atmosphere.js `CIRR`, `cirrusA`, `cirrP`, `cirrN2`, `vCirL`). Where the cirrus is: the coarse field once, at `CIRRUS_H`, as before;
nothing more where it is clear. Then:

- **A thickness.** Two sheets of the same fibres 120 m under and over `CIRRUS_H`, each read at its own place in the sky, so as the eye moves or
  turns they slide over each other; slid along the upper wind by its shear (1.5 m a metre up, so the fibres lean); each 0.26 at its densest.
- **A light.** Each fibre lit by the slope of its own density toward the sun (read 900 m sunward on its first two octaves): its sunward edge ×1.30,
  its lee side ×0.82, and its thickest cores ×0.82 (the light that came through more ice). None at night or under an overcast (`uCover` 0.55–0.85).
  The first cut (cores ×0.55, lee ×0.70) read as smoke; the cut before it (no core term) as two layers, not one thick one.
- **A fall.** Two faint sheets 500 and 1,000 m under, of the fibres read soft and broad, where the heads were: falling ice meets the slower wind
  below and trails behind its head (1.2 m upwind a metre down), so each head hangs a softer tail toward the horizon. 0.16 and 0.10 at their densest.

At its densest the cirrus now covers 0.59 of what is behind it, where the flat field did 0.45. From over the layer (the eye within 1,050 m
of it, or above it) nothing is drawn, as before — the true volume is that case.

**What it costs.** Four full noise reads a pixel where the cirrus is, and four of two octaves (the flat field: three full). test/fill.js
(SwiftShader) with the cirrus forced to full cover in both builds: the sky's pass ×1.35–1.43, the frame ×0.99–1.02. With no cirrus, nothing.

**Next: the volume** (the person's "later"). A thin march through 9.5 ± 0.3 km when the eye is within a few kilometres of the layer, in the
cloud pass at its resolution, the same fibres as density; from below past that, this. Wanted only once flying near 9.5 km matters.

**Unseen.** The person's eye and GPU: whether the sheets read as one thick layer when moving, whether the tails read as tails, and the sky's
cost under a full cirrus at 1600×900 on the 4060.


## 14. The dots and the line at the sea (v11.351, 18 Dec 2026)

The person, 18 Dec 2026, on the live build at night on a highland in the deck (−31912, 1301, −18854 and −31472, 1367, −18274), with
screenshots: a grid of dots over everything mid-jump, and *"the old flickering on the horizon"*: thin broken lines across the far clouds. Both
were the march's resolve (§11, atmosphere.js `CLDP`), not the march.

- **The dots.** The march's start is dithered on a 4×4 (VOL_GLSL `jit`) and the resolve averages it over ~10 frames, taking each pixel's
  history from where its cloud was (v11.330: the cloud's distance, `cldZ`, and the eye's move). But that distance comes out of the same dithered
  march, so in a cloud's inside it ran 1.7 to 4.7 m from pixel to pixel on the dither's pattern, and with the eye moving each pixel took its history
  from its own place: the pattern printed into the history instead of averaging out. Mid-jump the dither's strength was ×4.25 a still frame's
  (its 4- and 8-pixel frequencies against the picture's own). Now the history is taken by the distance over the 4×4 (every offset once), averaged as
  1/z, the parallax's own measure (`ZB`); and as the history moves (0.25 to 2 march pixels, `CLDT.mv`) this frame's part is its neighbours' mean, the
  dither averaged across where a moving history cannot average it over time. Mid-jump ×1.17, a still frame ×1.14 (as before).
- **The line.** Seen from inside the deck the far sea is 40 km off and the sky beside it has no depth (1e9). The matching by depth (`cldUp`, and the
  history's clamp to the neighbours at the pixel's depth, v11.328) took the two for different things, a leaf against the sky, and along the sea's
  horizon each pixel picked one march pixel or the other: a row of bright and dark dashes, crawling as the eye moved. Past `CLD_OVER.zs` (30 km,
  beyond the march's reach under the deck) every depth now counts as the sky's in the matching; the march still stops at the world.

Not seen from here: whether this is the blur the person met flying through clouds (likely the same history taken from the wrong places, at speed).


## 15. What the clouds cost (v11.352, 18 Dec 2026)

The person, 18 Dec 2026 (report #354, v11.345, 3600×2025 on the 4060): the clouds *"a horrendous FPS drop"*; wanted as core — *"there is land,
there is ocean, there is the sky"* — and cheap enough to play with rather than a feature to turn off. The probe (F8) at two places in the air: the
GPU 15.0 and 17.5 ms a frame, the clouds 6.9 and ~6.5 of it; without them the frame is ~8 ms, the 121 Hz the screen runs at. Over 80 minutes of
play the clouds' own pass took 0.86 ms at the median: the cost is where they fill the view.

**Where it goes** (test/fill.js, SwiftShader, a proxy; the clouds' three passes named apart since v11.352). From over the deck (`high`) at
2400×1350: the march 803 ms, its resolve 76, the lay over the world 78, the dome 124. In the deck's base (`peak`): the march 886. The march runs
at most Q.cloudPx pixels (0.8M on the high tier) whatever the window, so it is the same at the person's 3600×2025; the dome there is 483 (its
own shading 430 of it: the matching of the clouds by depth, `cldUp`, 26%; the cirrus 17%), the lay over the world 33.

Inside the march (each part taken out alone, the march's picture compared):

| taken out | high | peak |
|---|---|---|
| the light (two density reads toward the sun at each step in cloud) | −26% | −22% |
| the field's second read where the cloud types blend (v11.348) | −25% (most of the cloud there: w ≈ 1) | 0 |
| the close detail (v11.331) | −5% | −30% |
| the shower cells' two exps (cellK), as a constant 0 | −13% | 0 |
| the islands' caps (four exps) | −1% | −2% |
| half the steps | −2% | −1% |

None of it is free: each changes the picture, except the shower cells when no shower is in the sky — and skipping a cell of no strength by a
branch measured nothing (the −13% was the compiler folding a constant through the whole function; tried and dropped). Half the steps saves
little because the rays stop where the cloud goes opaque. So the march costs what it marches: its pixels.

On a GPU the proportions differ: a full-screen pass of a few hundred instructions (the dome, the lay over the world) is cheap beside the march's
0.8M rays of up to 116 steps with three density reads each in cloud, and the proxy weighs per-pixel work far more than a GPU does.

**The choices** (the person's, asked 18 Dec 2026):

- **The march's pixels** (Q.cloudPx). 0.45M is 44% less of the march, 0.2M 75%. Shot at 3600×2025: from over the deck 0.2M is barely softer;
  in the base, the far crowns that show through the cloud as dark flecks (as they do at 0.8M, smaller) grow coarser. `cloudPx(m)` in the
  console (main.js) sets it in play, F8 measuring it on the person's own GPU.
- **A budget by the GPU's own clock** (rec.js already times the clouds' pass): the march at 0.8M where it is cheap, down toward a floor where it
  is not, with a margin so it does not hunt (a change of size starts the history again: a frame of the dither).
- **A quarter of the march's pixels a frame**, the rest from the history (the usual temporal way): 75% less at full size in a still view, but smear
  in motion — the history is what gave the dots and the blur before (§14). Not recommended.

## 16. The fog inside the deck made exact: tried and dropped (v11.357, 19 Dec 2026)

**Proposed** (19 Dec 2026, with the regression register, REGRESSIONS.md class 2): inside the deck, the fog near the eye computed exactly at every
pixel (the eye's density × the ray's length in the deck's band, to 500 m or the world), not stepped, dithered and kept over frames by the march.
The person: *"And 4, yes that sounds great."*

**Built and seen** (unpushed): at the motion test's place in the deck (the eye's density 0.94), the view went to a flat grey wall. The prototype's
flicker, dots and smear were zero only because nothing was left to see. The exact fog can know only the density at the eye; the marched fog
(v11.336's sheets, §11) takes the field's density at each point along the ray. Where the cloud thins 100 m ahead, the land shows through, and that
is most of what the person sees in a cloud. The proposal's premise, that inside the deck there is only fog, was wrong. On low it took the dots
from 0.85 to 0.52 by the old measure, and smear and blur grew.

**Decided** (the person, 19 Dec 2026): *"Yes please for the clouds, go with A"* — the exact fog dropped; the faults measured and fixed where they
are. **Measured**, at the same moment and pose on both tiers (scratch harness; test/motion.js since v11.357):
- **The dots.** Read in the clouds' own target (the resolved opacity's mean |laplacian| between march pixels, ×1000), the history leaves the
  same small residue on both tiers when still (1.4 low, 1.1 high; 7.2–7.4 without the history). Low's "six times high's" was the test's own error:
  its measure grouped the screen's pixels by the dither's 16 phases, and at low's 0.35 scale (two or three pixels a march pixel) that reads the
  picture itself — 0.63 with the clouds off.
- **The smear.** The frame on arriving against the same pose held a second later was mostly the clouds' drift in that second. Against the same
  moment held, the history settled: 1–3 of 255 at 30 m/s, 3–5 at 180 m/s (the near sheets, reprojected by the cloud's mean distance), under 1 in a
  turn of 0.03 rad a frame.
- **The resolution.** Low's march at 0.35, 0.5 and the whole buffer, same moment: in a cloud the three can hardly be told apart. The fog is soft
  because fog is; the march's size is not what blurs it there.
- **The specks** in low's shot are the trees on the land below, seen through the fog — the same marks with the cloud's upsampling made plain
  bilinear (1,766 against 1,820 outliers).

Left: the moving residue on low (2.0 against high's 1.1, at different places in the deck); scaling the history's move threshold to low's march
size took it to 1.8, within the run's noise, so not kept. The next evidence is an F9 from the person at the moment the blur shows: since v11.355
it carries the pose, the camera's angles and the path, and the motion test can fly it.

## 17. The body's hole in the history (v11.359, 20 Dec 2026)

The person, on the live site (v11.357): *"The blurring did NOT occur at all once inside the cloud. Seemed perfect. BUT, when 100 meters in the
air, i noticed hard blurring when I looked quickly past the screen. You can see my tail outline on it."* Two photos at
`at(-1697,762.8,-6223,-1.4,0.38,24.66,-3.14)`, high, night: a dark print of the tail beside it on the cloud, and dotted vertical columns.

- **The print.** The march stops at what was drawn (WD), so the body's pixels hold almost no cloud: a hole the body's shape. In a fast turn the
  history at a pixel beside the body is fetched from where the turn puts that cloud's direction in the last frame, and there the body was. The
  clamp to this frame's 3×3 at the pixel's depth (v11.328) did not stop it: the 3×3 is the dither's own spread, and in a cloud's flank that spread
  holds the hole's value. So the hole was blended in at 88% and faded over ~10 frames, trailing the turn. With the camera snapped each frame
  (as the motion test flew) the clamp caught it; with the game's own eased camera it did not.
- **The columns.** A pixel with no history (the edge a turn uncovers, and the strip the body leaves) took this frame's 3×3 mean, which holds
  part of the 4×4 Bayer: the dither in columns.

Fixed: the resolve keeps the world's depth it saw (P.pz, 1/z at the march's size; half floats only) and reads the history by hand: of the four
texels its bilinear read blends, only those whose depth then was within 25% of this pixel's now (CLDT.dis) are kept, reweighted, so a pixel at a
silhouette keeps its own past while still and the body's is dropped; with under 5% of the weight left, no history, and the pixel takes the 4×4
box round it at its own depth. (First tried: no history at all if any of the four differed. That refused the past at every silhouette even held
still — 945 pixels along the skyline at the bench's shore took the box for good.) Inside a cloud there is nothing behind the body to print, which is why it never showed there.
→ test/motion.js `body`.

## 18. What Windows ran (v11.361, 21 Dec 2026)

The person's probes on both their machines (#363, the tower, low; #366, the 4060, high) put the dome's one draw at a third to over half of the GPU's
frame — 8.1 of 23 ms in the air on the tower, 21.8 of 38 under water on the 4060 — where the software proxy put it at a twentieth. The dome's
shader still held the march (§8) in the arm of an if it has not taken since v11.188, and Chrome on Windows draws through ANGLE's Direct3D 11, which
flattens an if holding a loop with a gradient (an implicit-level texture read or a derivative) — both arms run. So the dome marched every pixel at
full size, and §15's "the clouds cost 6.9 ms" on the 4060 was mostly that: the march's own pass was 0.86 ms at the median over the same 80 minutes.
The dome and the lid now carry no march where the pass exists (`CLD_SEP`), and the march's ground halvings and the resolve's history and box read
by `textureLod` (`cldUpTx`): test/flatten.js lists the flattened ifs in every shader the game compiles — five before, none after — and fails on a
new one. A loop with texture reads inside an if, in any shader, is the thing to avoid; a texture without mipmaps reads the same through
`textureLod(…,0.0)`.

§15's choices (the march's pixels, a budget by the GPU's clock) wait for the person's probes on this version: what is left of the clouds' cost
once the dome no longer marches.

## 19. From above, as a flyer sees it (v11.367, 22 Dec 2026)

The person: *"Take images of the clouds above the cloudline, compare … to how it looks on earth"*, for *"something an animal would really see
flying that high, or a human in an airplane"* — here, a flying ringmouth. Compared (stills of the live game at 2.2–10.5 km beside what is known of
Earth's and one airliner photograph at sunset): from 8–10 km ours already read right; from under 5 km they were smooth as dunes. The faults, and
the answers (*"These are fantastic ideas … Go right ahead with 1-6"*):

1. **The lumps** (clouds.js `CLD_MID`). A cumulus is read by heads 60–300 m across. The field's octaves stop near 90 m and give those 2% of
   its height; the close detail (v11.331) is finer and near only. The same tile is read once more at 1,150 m, to 14 km.
2. **Smooth light, the shade deeper and bluer** (atmosphere.js `CL_LIT`, `cldShade`). The person: *"Smooth light please"* — §8's three bands are
   gone. The hollows between lumps are darker and their crowns lighter (`vCav`); the light through a cloud has a fast part and a slow one; under a low sun
   the second sample stands further out. The photograph's shaded sides are 0.42 as bright as its lit ones, and blue; ours were 0.70, and grey.
   The eye's fog in a cloud (`FOG_CAPC`) takes the same function, where it had a copy of the formula (REGRESSIONS.md §4).
3. **Tops that close** (`CLD_TOP`). A shower's tower was a table and a full overcast a blank sheet, both cut by the layer's ceiling. The threshold now
   rises over any value the field has before the ceiling, and a tower's own field bulges in heads 700, 350 and 170 m across.
4. **The sky by the eye's height** (`skyAir`, `FOG_SKG`). At 10 km two thirds of the air is below: the zenith there is 0.30 of the sea's, and the
   pale band over the horizon narrower. The dome and the far colour of the fog (`skyFar`) read one array. What the sea mirrors is unchanged.
5. **One air for cloud and land** (`FOG_A`, `uAirX`). From above, the clouds had a grey haze and the land did not, so an island stood sharp and
   blue among faded clouds. Both now fade by the clear air by channel, and from the deck up a grey part. For the clouds their sum in green is
   the 6e-5 /m the person chose on 15 Dec 2026 ("326 with hazier air please"). The ground takes 0.35 of the grey (`VOL_AIR.land`): it is already seen
   through the haze layer the clouds stand over, and with the whole of it the sea from 6 km was milk and the deck lost its contrast (test/depth_page.js).
   From the sea nothing changed.
6. **The glory and the cloudbow** (`GLORY`): rings of colour round the point opposite the sun, and a pale arc at 39°. The glory's rings are wider
   where the droplets are smaller, which varies from cloud to cloud.

**The person's answers (22 Dec 2026).** Smooth light, not bands. Clouds lift a flyer *"if that is physically believable and accurate to physics and
evolution"*, and *"should thus grow and die"*: the next version's. Ringmouths do **not** see polarised light, *"for now at least"*, so the cloudbow is as faint
to them as to us.

**What it cost.** The lumps are one more read of a 3D texture at the samples near a cloud's edge, and first took the march to ×1.8. Three things brought it
to ×1.2–1.3: the read only where it can move the edge; one level of the texture, picked by the march's own dither, not two blended; and the
light deep in a cloud read every 150 m.

**Offered then** (the page of 22 Dec 2026): new formations. Six are built, §21; waterspouts are §22; a cap over a tower, steam off a wet forest and vortex streets are not built.

## 20. Clouds that grow and die, and lift (v11.368, 22 Dec 2026)

The person, asked whether clouds should lift a flyer: *"yes if that is physically believable and accurate to physics and evolution, then yes clouds should
lift flyers. and should thus grow and die."*

**Is it?** Yes to both. A cumulus is the top of a rising parcel: 1–3 m/s in a trade cumulus's core, 5 and more in a big one, with slow sinking round it
and through it once it dies, after ten to forty minutes. And an animal does use it: great frigatebirds over the Indian Ocean circle up under cumulus and
climb on inside them to over 4,000 m, at 4–5 m/s and hardly flapping, then glide for tens of kilometres (Weimerskirch and others, Science, 2016). The
crosser is a soarer short of oxygen (LANDLIFE.md), so it has more to gain than a bird has.

**What was there.** One frozen shape carried by the wind: no cloud was ever born, and none died.

**What is there now** (clouds.js `CLD_LIFE`, `cldLife`): a third slow term in the regional cover (§12), over cells of about 1.2 × 1.5 km. Each swings between
growing and dying once in about 25 minutes, at its own moment and its own pace. The crown follows the base by about four minutes: a young cloud is
low and flat-based with its top still climbing, and an old one is a top whose base has gone. The shadows, the map and the eye's fog read the same term, so they
follow. Of the sky under cloud at one moment, two thirds is still under it ten minutes later, and half at mid-depth. The cover over all stays the weather's.

**Tried and dropped:** one pace for every cell (the whole sky came back the same every turn); a stronger swing, 0.75 (quicker lives, but the field spread 1.41
of the noise's, and the heights and the caps are set in those units; test/sky.js holds it under 1.25).

**The lift, for when something flies** (nothing does yet, so no code). `cldLife` returns the swing's cosine and sine at a place, so its rate of growth is there
for nothing: the lift is −(the second number)/`CLD_LIFE.a`, −1 to 1, times about 3 m/s where the field is cloud, ten in a shower's tower (`cellK`), from ~300 m under the
base to the top; sinking of 0.5–1 m/s between. So a flyer that knows its clouds goes to the low, crisp, growing ones and leaves the tall ragged ones, and
an eye can learn the same.

## 21. Formations (v11.369, 22 Dec 2026)

The person: *"continue on new formations. I tested 286 and the large clouds were fantastic"* (#386, v11.368). Six from the page's list, each the air doing something
the sky did not show before. Four are one term in the field (clouds.js `cldForm`), so the clouds, their shadows, the map and the fog in a cloud take them alike; two are light.

1. **The ring a shower leaves** (`CLD_FNT`, `updateFronts`). Rain cools the air under a shower; the cold air falls, spreads over the sea and shoulders the warm
   air up at its edge. As a shower starts to die its front runs out from it, 9 m/s at first and under 3 at the end, to 5 km in 15 minutes: a broken ring of cumulus,
   clear sky inside, a little less cloud just outside. A gust as it passes the player (`SKY.gust`). Two at once at most. The first was an even ring 0.42 strong: a white table with a hole (seen).
2. **The dawn roll** (`CLD_ROLL`). The same front, very large. On a still night cold air drains off the giant's slopes and runs out over the sea; about dawn its
   edge is one low bank tens of kilometres long, 10 m/s, clear behind (Earth's is the Morning Glory of the Gulf of Carpentaria). About eleven mornings a year of 185 days, 11–45 km from the giant.
3. **The giant's wake** (`CLD_LEE.wk`). Trades of 7 m/s in air as stable as theirs can climb some 600 m, so they part round 3.8 km of giant: a lane without cloud for 26–40 km downwind, a line of
   cloud down each side. From the sea it points at the giant.
4. **Ripples** (`CLD_LEE.rp`) behind the 1.1 km island, which some of the air does climb: bars of cloud across the wind, 2π·U/N = 3.7 km apart, swept back at the sides, fading over 16 km. The bars stand still and
   the cloud drifts through them.
5. **The halo and the sun dogs** (atmosphere.js `ICE`, `iceAt`, `iceU`). Ice turns light by 22° at the least: a ring round the sun or a bright moon, red inside. Flat crystals give a bright patch
   each side at the sun's height, further out the higher it is, none past 60°. On about one day in four, and with it a thin veil of ice over the sky: our cirrus is all streaks, and a halo in streaks alone was scraps (seen).
6. **A milky sea lights the clouds** (world.js `MILKY.under`): on a milky night the bases over the rich water glow faintly, softly, by the sea a kilometre round.

**To see them without the wait**, in the game's console: `cloud('ring')`, `cloud('roll')`, `cloud('wake')`, `cloud('ripples')`; `milky()` as before.

**What it cost.** The field's term, by turns in one page: the march −3 to +5% at four places, the shadows' function +6% (0 at the lowest), 3% more with a front up. The caps' exponentials
were taken at every sample in the world; an island is now left out where it adds nothing, which paid for the rest.

**Built v11.371** (flight.js `airAt`; FLIGHT.md): the clouds', the showers' and the fronts' rising air; not the ripples' nor the wake's. **For flyers later** (§20): a front's edge is rising air all the way round, and a ripple's upwind side too; a wake is sinking.

**Not built, and why.** A cap over a rising tower: our towers rise once, over two minutes, so there is nothing to cap for long. The waterspout, left out here because it wants a funnel of its own
and not a cloud field, is §22. Steam off a wet forest: with the caldera fog's machinery, next to the plants. Vortex streets: seen only from far over anything that flies here.

## 22. Waterspouts (v11.370, 22 Dec 2026)

The person, of §21: *"Looks beautiful. Fantastic job. Continue on with water spouts, I think these look awesome."* (src/spout.js.)

**What one is.** The fair-weather kind, not a tornado at sea. The air under the flank of a shower still growing turns a little; the updraught stretches it and it spins up, a thread of low pressure from the base to the
sea. In it damp air cools enough to condense, so the funnel is itself a cloud; at its foot the wind tears water off the sea.

**When** (`updateSpouts`). A shower born into light wind (`SPT.calm`: a strong one shears a spout apart) lets one down `SPT.at` seconds into its life, outside its rain (`off`), if there is sea under it. One in seven showers is, and near the
coast some of those find land: 18 to 23 in 40 game days at three places, about one an hour of play. One at a time. It travels with its shower, its foot lagging the top. Come to the shallows, it is gone in 25 s; it ends too as the shower's cold air gets under it, which is when §21's ring sets out.

**How it goes** (`spoutStage`), about seven minutes: a dark spot on the water with a spiral of slicks round it; the ring of spray; the funnel, from the cloud down; whole for four minutes; then a thin leaning rope that lets go of the sea.

**How it is drawn** (`SPT_PASS`). One draw after the clouds and the dome, a box round the funnel and its mark, over the frame, cut by the world's depth, so an island stands in front of it. Nothing at all while there is none. The funnel is a bent axis
with a radius by the height: each ray's nearest approach is found in four steps, its path through the wall in closed form, a shell, so the edges are denser than the middle. The spray is 16 samples of a ring; ten left a nick in the middle (seen). The mark is read where the ray meets
the sea. Lit as the clouds are, behind the rain where the rain is nearer, under the clouds from over them; on a milky night the spray over rich water glows. Its shader is compiled at the boot, so the first one seen does not stall the frame.

**What it does.** Its wind is felt within 260 m of the foot (`SKY.gust`: the sea, the plants, the sound). It does not move anything it touches: the person's call.

**Not there:** from under the water, and with the clouds switched off, it is not drawn. It has no reflection and no shadow of its own.

**Found on the way.** With the eye in a shower's cloud under 650 m, its rain stood through the fog as a dark bar from the level up: the dome's curtain was cut at the sky's base, not the shower's own, lower one. It now goes as the eye reaches that base (atmosphere.js `curtain`).

`cloud('spout')` in the console, facing open sea, puts one 1.3 km ahead.

## 23. One shape from any height (v11.375, 23 Dec 2026)

The person: *"passing through somewhere from 500 to 1000m shows a band or two that passes over the clouds and changes their shape subtly, but it is clear to see"*.

**The strip.** From 200 m under the base the march must reach across 48 km of cloud, so a near-level ray takes steps of up to 600 m where from the sea it takes 0.018 of the distance. The lumps' and the close detail's tiles were read at the level of the step, and a cloud was met up to a step too
deep. Only the rays near level go so far, so it was a strip at the eye's own height, and it went up the clouds as the eye climbed. Now the detail goes by the distance alone (`dL`), and a long step crosses clear air only: one that lands in cloud goes back to the last clear sample and on by the distance's own
steps (`fn`, `tc`, `VOL_DECK.back`). Held to the same picture marched finely all the way, the worst error went from 54 of 255 to 24, and what is left is specks, not a strip.

**The repeat.** The mist's sheets (§11) are a tile 120 m tall, so in a cloud 760, 880 and 1,000 m were one picture. Each time round it is now read further along and across (`CLD_SHEET.turn`), and no height comes back.

**Left:** between 450 and 650 m the far deck still comes out of the haze along the horizon as the eye rises, a fade in place.

## 24. From very high (v11.379, 23 Dec 2026)

The world from above (above.js) takes the eye to 210 km. The march's step grows with the distance, so from 60 km up one step was longer than the deck is deep: a cloud was met by one ray in two, then in five, and the deck faded off over its own shadows. No step is now longer than an eighth of the
ray's stretch through the deck (`VOL_HIGH.n`), and what is read of the clouds is blurred to about two pixels (`VOL_HIGH.px`). `u` in the view raises the field's threshold (`ABV.ck`), so clouds and their shadows go together.

## 25. The rain (v11.382, 23 Dec 2026)

The person, 22 Dec 2026: *"the rain itself is rudimentary and looks like a perfect circle in the map and stands out visually, where in real life rain showers do not stand out so much."* It was a circle: a shaft was one
upright cylinder of half the cell's radius (§6), so a disc on the sea from above and a grey box under the cloud from beside, darker than the cloud it fell from.

What a shower is on Earth. The rain falls from a few cores a few hundred metres to a kilometre wide, each alive for minutes, new ones rising as the old rain out, so its foot is a ragged patch that changes. The cloud
is steered faster than the air under it, so its rain trails behind it and slants. From some kilometres off it is a soft grey veil in sheets, the cloud's own grey, with no top edge: it hangs out of the base.

Built (clouds.js `RAINC`, `rainCores`, `RAIN_SH_GLSL`): five cores a cell, each 0.11–0.23 of its radius, within a third of it of the middle, coming up and going over 140–260 s, each turn drawn anew by the cell's seed. They lean
0.6 m back upwind for each metre fallen, less in a calm. A core is a Gaussian across the ground; a straight ray through a leaning Gaussian column is itself a Gaussian along the ray, so the rain on a ray is a sum of error
functions: exact, soft at every edge, no march. Its sheets are one noise, by how far to the side the ray passes the cell's middle (85 m) and at what height (800 m), falling at 9 m/s. The sheets melt into the cloud
from 0.3 of the base's height up, and take the grey of the cloud's underside (`RAINC.lit`). One function for the sky's curtain, the air before land and sea, and the waterspout, so they meet. The foot is darker by up to
0.2 (it was 0.32), broken by a noise. The CPU's twin (`rainAt`) is the rain at the player: gusts of it as the cores pass, and dry gaps.

The drops round the eye are the vertex shader's now (DESIGN.md, Rain). `cloud('rain')`, and creative's `rain`, puts a shower 2.4 km ahead.

Not done: the sea under a far shower keeps its glitter; the cloud's base over a shower is no darker than its neighbours'; no lightning.

## 26. Lightning (v11.384, 23 Dec 2026)

The person, 23 Dec 2026: *"Go right ahead with the storms, whirlpools and waves."* The second of three (WATER.md Part 6 is the first): the storm's sky. §12 had left lightning "a pass of its own".

On Earth a cloud charges itself when hail falls through ice crystals, so it takes a tower deep enough to freeze. The trades' small showers have none. A gale's squalls do, and so do the towers of a still, warm season. Most strokes stay in the
cloud; a third or so come down. One flash is several strokes down one channel, a few hundredths to a few tenths of a second apart. The channel is an inch wide and as bright as anything is; what the eye sees far off is the cloud lit from inside.

Built (src/bolt.js `BOLT`). In a full gale a flash every 14 s, 0.9 to 13 km off; in the still season one shower in three, a flash every 20 s, inside it. Three parts of light. The sky: one swell a flash, half gone in a sixth of a second, on
everything the sky lights, the water too (`K.flash`). The cloud: a pass over the marched clouds, by how near the ray goes to the stroke, how much cloud it met and how light that cloud was, so its lumps show. It is not in the march, whose history would hold
it for frames; and the march's history is cut short while the sky is lit, for the same reason. The channel: made by halving, up to seven branches, ribbons at least a pixel and a half wide. The distance reddens nothing yet; haze takes it.

Eyes a strobe can harm: at most three strokes in any second, never two flashes within 1.4 s, and the whole sky swells once a flash. test/bolt.js holds it.

Thunder (audio.js `thunder`): at 343 m/s, so three seconds a kilometre; a rumble in rolls, longer and duller with the distance, a crack on top within 2.4 km, silent past 16. A fifth of it gets through the surface.

A gale's cloud now lies under a higher sheet, so the gaps no longer show noon's white edges.

**Not there:** a strike does nothing to what it hits; no anvil; the flash has no reflection of its own on the sea; with the clouds switched off, only the sky swells. `cloud('lightning')`, or creative's `lightning`: one stroke 2.6 km ahead.
