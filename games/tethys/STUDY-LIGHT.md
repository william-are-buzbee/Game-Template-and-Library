<!-- BACKLOG.md section D, 22 Dec 2026. A study: nothing here is built until CHANGELOG.md says so. -->
# Sunsets and the twilight band; milky seas and brightness through the day

**Built in v11.374:** sunsets 1–7; the milky sea and brightness 1–5. **Not built:** the far mountains' last light, the far side's rays, black wakes, light from below, a greener milk (tried: greyer beside the one the person liked). The belt is redder now, not brighter.

Tethys v11.372, frozen copy. No game code was changed. Marks: **[M]** measured here, **[C]** read in the code, **[J]** judgement.
Colours are screen values 0–255 (R, G, B). Line numbers are those of v11.372.

How: the real game page in headless Chromium, menu mode, camera placed directly, 960×540, 62° vertical view, camera 11° up.
Clear weather forced (cover 0.1) for the sunsets, on a moonless evening; the eye given 300 s of its own history before every shot.
Sea level was shot at 3 m, 151 km from land; 500 m and 2500 m near an island. The brightness scans used the game's own weather.
Photographs are uncalibrated (cameras, white balance, editing), so only their *order* of colours and rough ratios are used.

The sheets were shown to the person and are not kept here (the photographs are others'): `sheet1_sunset_toward_sun.png`, `sheet2_far_side.png`, `sheet3_band_on_off.png`, `sheet4_milky_sea.png`, `sheet5_brightness.png`.

---

# Study 1: sunsets and the twilight band

## What is right
- The run of brightness, a warm sky on the sun's side, a blue zenith, and clouds that keep their light after the sea has lost it. [J]
- The far side has the right parts in the right order: a blue-grey shadow, a pink belt over it, both rising as the sun sinks, gone by −9°. With the band off
  the far side is a flat brownish mauve at every hour (at −2°, 3° up: 116,91,96), and nothing says where the sun went. **The band earns its place.** [M, sheet 3]
- The belt's hue is right: red over green 1.34 at its strongest (sun −2°, 500 m: 186,137,149) against 1.3–1.5 in the Fir0002 photograph. [M]
- From 2500 m the sky over the haze is a deeper blue than from the sea, as it is. [M]

## What is wrong, by how much it shows

**1. The sun's side is salmon where Earth's is gold, and mauve where Earth's is pale blue.** [M]
Up the sky, 14° to one side of the sun (game) and beside the glow (photos):

| | at the horizon | low | middle | above | high |
|---|---|---|---|---|---|
| game, 2500 m, −2° | 250,145,112 | 243,148,123 | 199,133,131 | 127,95,112 | 41,49,87 |
| game, 3 m, −2° | 200,124,106 | 216,137,121 | 200,133,127 | 154,112,124 | 97,83,95 |
| photo, ~30,000 ft (leehasacamera) | 255,208,74 | 255,235,131 | 255,228,180 | 181,185,212 | 59,81,128 |
| photo, airliner, later (mailer_diablo) | 231,90,11 | 217,122,43 | 120,106,103 | 55,59,90 | 20,19,30 |

Two separate faults. At the horizon the game's blue is far too high (B/R 0.45–0.53; photos 0.05–0.3), so it is never orange or gold. In the
middle its **green is the lowest channel** (purple); on Earth the glow passes from gold through a pale, nearly white band into blue, and green is never lowest
there. (A purple light is real, but it is a late, faint, high patch: see Lüderitz.)
Cause [C]: `world.js:1016` SKYC's horizon colour at −1.7° is (0.50, 0.40, 0.42), green lowest, and it is one colour *all round* the horizon;
the only thing the sun's side adds is one broad lobe, `uGlow·cos³(azimuth)·(1−up)⁴` (`atmosphere.js:488`). One lobe cannot give four colours.

**2. The glow does not narrow.** On Earth it shrinks to a thin bright line on the horizon by −9°, under deep blue (Dusk-A330). In the game it is as tall at −9° as at −2°:
from 2500 m at −9° the sky 12° up still has over half the horizon's red (111 of 206). [M] Same cause: (1−up)⁴ is fixed.

**3. The belt is a glowing stripe.** In the game it is *brighter* than the sky on both sides (−2°, 3 m: 88,78,98 below; 187,135,145; 127,103,113 above). In the photographs it is only *redder*:
Fir0002's belt (153,103,104) lies under a brighter sky (163,139,136); Brocken Inaglory's and George7378's the same. [M] Its lower edge is right (sharp); its upper should fade over
~5–10°, not 3°. Cause [C]: `atmosphere.js:523` *adds* a symmetric Gaussian of pink.

**4. The shadow ends at the horizon.** At 500 m and 2500 m the blue-grey band stops in a hard line, with a paler, pinker haze under it; at 3 m a thin warm line is left between the shadow and the sea. [M, sheet 2]
On Earth the shadow is darkest at the horizon and lies over the haze below it too (photo from 42,000 ft).
Cause [C]: `TWI.foot` fades the shadow out toward up = 0, and nothing under the horizon (the haze, the far sea) knows of it.

**5. Stars come out too early.** Several dozen at −5° and one or two at −2°. At −5° on Earth only planets and a few of the brightest stars show; a full sky needs about −12° or lower. [M for the game, J for Earth]
Cause [C]: `atmosphere.js:270` K.night runs from −1.1° to −8°.

**6. The sun glitters on the water after it has set.** Orange sparks at −2° and still at −5°. [M, sheet 1] The disc is gone, so there can be none; only the broad glow reflects.
Cause [C]: `uGlint` = lumC·lumL (`atmosphere.js:1122`), and lumL is dayK, which lasts to −6.9°.

**7. The green wave.** At +6° the swell in front of the sun lights up emerald, the most saturated thing in the frame. Light through a crest is real, but under an orange sun it is a dull olive-green, only near thin crests. [J] `CREST` (`atmosphere.js:67`).

**8. The band starts early.** At +2° it is already about 70% on (`TWI.b` from sine 0.06). On Earth it is barely there before sunset. Small. [M, sheet 3]

A note on scale: a real tropical sunset takes ~24 minutes from 0 to −6°; here 40 seconds. That is the clock's choice, not a fault, but it makes any step in this span matter (Study 2).

## Ideas, by look gained per cost

| | idea | gain | cost |
|---|---|---|---|
| 1 | **A second, low glow.** Beside uGlow, a thin gold lobe hugging the horizon: gold at 0–4°, its height shrinking with the sun's depression, and uGlow itself turned from orange-pink to pale. Gives the gold → pale → blue order and the thin late line | large | ~6 shader instructions in the dome, 1 uniform |
| 2 | **Take the purple out of the horizon keyframes** at −7° and −2°: green up to between red and blue; the pink is then the belt's job alone | large | numbers in SKYC; none per frame. Touches fog, water and clouds too: look at them all |
| 3 | **Belt by tint, not by light**: mix the sky toward pink at its own brightness, sharp below, long tail above | medium | the same instructions, rearranged |
| 4 | **The shadow over the haze**: drop `foot`, and let the far-side haze take the shadow's tint | medium, large from the air | dome: none; haze: a few instructions |
| 5 | **The shadow as an arc**: its height × cos(azimuth from the point opposite the sun), so it sinks to the horizon at the sides, as the round planet's does | small, but it is what makes it read as a *shadow of the planet* | 1 multiply |
| 6 | **Stars by magnitude**: the bright ones from −4°, the rest by −12° | medium | 1 threshold in the star's shader |
| 7 | **No glint from a set sun**: × smooth(−0.005, 0.005, sun's sine) when the key is the sun | small, plainly right | uniform only |
| 8 | **The far mountains' last light**: from the air, peaks and cloud tops still in the sun while the sea below is in the shadow, the line climbing them in seconds. Clouds do this already; land could, by the same dip-of-the-horizon formula with the point's own height | large for a flyer | ~3 instructions in the land's light |
| 9 | **Rays on the far side**: cloud shadows crossing the sky and meeting opposite the sun (they are in the Uthandi photograph) | medium, rare | ~10 instructions with a cheap noise by azimuth |

1 + 2 + 3 + 7 in one pass would do most of it. [J]

---

# Study 2: brightness through the day, and the milky sea

## (a) Sudden changes
Real clock (1 game hour = 80 real seconds), the eye on its own clock (never snapped): the light's terms each second for 180 h; frames of a whole day.
Mean of the frame, by day → at night (full moon): **6 m above** 115–124 → 20–27; **5 m under** 50–54 → 16–18; **40 m under** up to 41 → 12–18. (The two scans under water stop at 27.5 h, an hour after sunrise.) Day and night are otherwise smooth. The steps faster than their neighbours, in order:

**1. The milky sea blinks. A bug.** [M]
Its strength goes from nothing to full and back in 8–15 real seconds, several times a night. In a 40-minute day above the water it is the biggest step of the night: the frame's mean fell **27 → 17 in 8 s** (h 12.23–12.33) and 32 → 20 in 8 s (h 13.78–13.88). **Under water it is worse**: at 5 m 13 → 32 in 12 s (h 12.0–12.13), where full noon is only 54; at 40 m 11 → 24.
Cause: `far.js:47` milkyPulse sums the rain of the past 20 days, but looks at it only every 8 hours (`world.js:952`, `step:8`). Showers are shorter than that, so as the clock moves, the samples slide over single showers. Computed over 180 h: as played the pulse swings 0.11–0.65 and
crosses its half-way mark **211 times**, nearly repeating every 8 h; sampled every half hour it is a smooth line, 0.35–0.40, and crosses **0** times (sheet 5).
**And with it sampled properly there are no milky seas at all**: over 4000 h the true pulse peaks at 0.385, under the 0.42 threshold. Every one seen so far was the sampling's.
Fix: step 0.5 (kept as a running table, so no cost) and `on` near [0.30, 0.34]. That gives two spells, of 12 and 4 game days, in 4000 h (133 game days). Real ones last weeks to months and come two or three times a year, so this is both the fix and the physical option.
**The same fault is in two more places** [M]: the flashers (`FLASH`, step 6: strength as played 0–2.3, true 0.8–1.1) and the gold bloom (bmPulse, step 2: 0–1.4, true 0.3–0.9), which colours the water by day.

**2. The last light goes too fast, and all at once.** [M]
On a moonless evening the light on the world falls ×5 in the 46 s after sunset, and then stops dead at −6.9°. Fastest: −38% in 10 s, between −4° and −5.5°.
On screen, looking down at the sea from 6 m, the mean goes 29 → 8 in 47 s; 5 m under water, 15.5 → 2.9, then creeps *up* to 4.5 over four minutes as the eye opens: a small hole, only under water, and only seen in a dark room. Above the water there is no hole:
the dome hides it. What shows there is black water under a still-bright mauve sky (sheet 1, −5° and −9°).
Cause: the world's daylight, K.dayK (`atmosphere.js:231`), is exactly zero from −6.9°, while the dome's colours go on fading until −17°. The eye opens over 80 s (`world.js:1053`) and cannot follow. On Earth twilight goes on falling, evenly, until −18°.
Fix: give skyL and skyLw a twilight tail (about 0.05 at −6° fading to 0 at −17°; to be tuned by eye). One line, uniforms only, and the night eye, which the person asked to leave alone, stays as it is.

**3. The key light jumps from sun to moon.** [M, C]
`atmosphere.js:259` gives the one light to whichever is stronger. At the switch the strengths match, but the direction and the colour change in one frame: orange from the west, then blue-grey from the east. On the full-moon evening it flicked sun → moon → sun → moon within 3 s, as a cloud passed (h 11.55–11.59).
At dawn with a half moon high (h 116.65) it swings from 42° up to the horizon at strength 0.21.
**The frame's mean does not move** at the dusk switch (62.7 → 61.8 over 0.5 s, the slope it already had), so this is a jump of shading and shadow, not of brightness. The dawn one was not caught in the rendered scan (different cloud), so its look is unmeasured.
Fix: around the switch, dim the key by how close the two are (strength × smooth(0, 0.3, |sun − moon| / (sun + moon))) and give what is lost to the sky's fill. Shadows then fade out and in again instead of jumping. Uniforms only. With hysteresis against the flicking.

**4. Clouds over the sun.** The direct light changes by up to ×0.35 within 1 s as a cloud's edge passes; under a full moon this moves the picture at 40 m by 10–20% in 6 s. Real, and good. Leave it. [M, J]

**5. The eye's 5 s closing at dawn** shows nothing: the light rises slowly enough that the eye never lags. [M]

## (b) The milky sea
Shot over the richest gold water found near the start, at local midnight, no moon; the pulse forced on or off for the same place. Sheet 4.

**What matches**
- **Brightness.** On screen (linear light) the sea at 3 m is 0.099, the low sky 0.010, ordinary water 0.0024: **10 × the sky, 42 × plain water**. [M] From orbit the Java event was about 2.5 × the background where the yacht *Ganesha* crossed it and 5–12 × in its bright core (background ~4·10⁻¹¹, track ~10⁻¹⁰, core 2–5·10⁻¹⁰ W cm⁻² sr⁻¹; Miller et al. 2022, Fig. 1B, read off the plot). The game's is a bright core. Right.
- **A steady, even glow up to the horizon**, brighter than the sky, with land and boats black against it: "like sailing on snow". [J]
- From 700 m its edge and its bays read as the satellite's picture does. It is the best view of it. [J]

**What does not**
1. **It blinks** (above).
2. **From 30 m down it is cut by a ruler.** Everything above eye level glows, brightest *at* the level, and everything below is black, with a hard line between (0.063 against 0.0014). [M] From under a glowing ceiling the light should be strongest overhead, fade toward the level, and spill down into the water below.
   Cause [C]: `scene.js:411` weighs the layer by the two ends of the ray only, not by the length of the ray inside it.
3. **A full moon does not drown it.** Under a full moon the milk is still 5 × the moonlit water beside it. [M] Moonlight is 2–3 orders of magnitude brighter than bioluminescence, and satellites lose milky seas in it (Miller et al. 2021). Cause [C]: `fx.js:226` scales it by the sun's absence only; the moon is not in it.
4. **Its colour is steel grey-blue** (76,90,103). The crew compared it to glow-in-the-dark stickers; their rendering of what they saw is a soft sage green, a phone saw teal. A dark-adapted eye sees little colour, so pale is right, but it should lean green, not blue. The eye's desaturation (`scene.js:248`) turns it blue. [M, J]
5. **It is alone.** It does not light what is in or above it, except cloud bases. *Ganesha*'s sail was lit from below, her bow wave was **black**, and stirring darkened the water. [C, J]

## Ideas, by look gained per cost

| | idea | gain | cost |
|---|---|---|---|
| 1 | **Sample the pulses finely** and set the threshold anew: the milky sea stays for days, and finding one is an event | largest here | none (a running sum) |
| 2 | **The twilight tail** in skyL and skyLw: the sea keeps some light while the sky does | medium | uniforms only |
| 3 | **Soften the key's change** from sun to moon | medium | uniforms only |
| 4 | **Moonlight drowns it**: × (1 − 0.9·moon's strength) | medium; makes new-moon nights special | uniforms only |
| 5 | **The layer by path length** in fogVeil: how much of the ray is within the top 10–25 m; plus a faint downwelling glow under it | large under water | ~6 instructions, only while a milky sea is on |
| 6 | **Black wakes**: the player, big animals and breaking crests leave dark trails in the milk. The opposite of the dinoflagellates' lit wakes, and documented | large, unique | the lit wake's own mask, subtracted: a few instructions |
| 7 | **Silhouettes from below, light from below**: the hemisphere light's ground colour takes the milk's, so a flyer's belly, cliffs and boats of weed are lit from under | medium | uniforms only |
| 8 | **Greener**: (0.66, 0.86, 0.78), and let the milk skip part of the eye's desaturation | small | a number, 1 instruction |

1 to 4 are one small change to the clock's code, and would remove every sudden step found except the clouds'. [J]

---

# Not checked
- The person's screen, its brightness, and sound. Software rendering, small frames (320×180) for the scans.
- Real sky luminances were not measured; Earth's side is from uncalibrated photographs and the papers below.
- Stars against Earth by count; other latitudes, seasons and overcast sunsets (three cloudy ones were shot: `s2/cld_*.png`, no new faults seen).

# Sources
Photographs, Wikimedia Commons (`https://commons.wikimedia.org/wiki/File:` + name):
- Twilight at Sea.jpg: Born Isopod, CC BY-SA 4.0
- Belt of Venus, Harbour Lüderitz (Namibia).jpg: Olga Ernst & Hp.Baumeler, CC BY-SA 4.0
- Leehasacamera - Sunset over the clouds (by).jpg: leehasacamera, CC BY 2.0
- Dusk-A330.JPG: mailer_diablo, CC BY-SA 3.0 / GFDL
- 8 North Atlantic from MV Pollux 260918.jpg: NAC, CC BY-SA 4.0
- Moon and red blue haze.jpg: Fir0002/Flagstaffotos, CC BY-NC / GFDL 1.2 (non-commercial: do not put it in the game or on the site)
- Earth's shadow and Belt of Venus.jpg: Brocken Inaglory, CC BY-SA 3.0
- Earth's-Shadow-seen-at-Uthandi-Beach.jpg: Mohan Babu V, CC BY-SA 4.0
- Belt of venus from plane.jpg: George7378, CC BY-SA 3.0

Papers: Miller 2022, *PNAS*, "Boat encounter with the 2019 Java bioluminescent milky sea" (PMC9303900, CC BY 4.0); Miller et al. 2021, *Scientific Reports* (PMC8322353, CC BY 4.0).
Lee 2015, *Applied Optics* 54, B194, measured the belt; only its abstract was available.
