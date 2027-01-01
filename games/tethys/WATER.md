# WATER.md — the sea surface from both sides: audit and proposals (14 Sep 2026)

Status: **Part 10 (31 Dec 2026): the first of three maps for the shore, where the sea can get to — built as v11.476. Part 11 (31 Dec 2026): the second, when a wave gets there and from which way — on trial on one stretch of coast as v11.491; the third (the water's edge) is next.** **Part 8 (30 Dec 2026): one water, one colour, from both sides — built as v11.461.** **Part 5 (17 Nov 2026): light across the line, both ways — an audit with frames and numbers, what other games do, proposals A–F; the person's answers at its end; A and B built as v11.172, C as v11.173, D and E as v11.174, F as v11.175.** Part 4 (17 Nov 2026): what other games do, and the person's answers — item 1 built as v11.164 (the colour lost by channel), item 3 as v11.165 (light through the crests), item 2's halo as v11.166 (the sun's lobe not built), item 6 as v11.167 (murk by the plankton), item 5 as v11.168 (schools), item 4 as v11.169 (the shore's foam). Item 2's sun lobe and 7 (ripples, chromatic caustics) are left; lens effects declined.** Part 1–2 the 14 Sep audit (A, B, C, D and H built as v11.42–v11.44); Part 3 (14 Sep, later) the line from above — built as v11.45 and v11.46; nothing in this file is left unbuilt; E (the whitecaps by steepness) was struck in v11.50.2 — sparkles from below, and the person asked for them gone from above as well; the surf's foam stays. The person asked for scrutiny of how the game looks through the water from below and at it from
above, then a brainstorm of believable additions. Read with DESIGN *The surface*, *Visibility*, *The medium*, and POLISH's
"What not to build". Files: atmosphere.js (the surface block, `updateAtmosphere`), scene.js (the fog chunk, `WAVE_GLSL`, `addTint`),
world.js (`WAVES`, `waveH`, `WCOL`, `SEA_FOG`, `AIR`), player.js (`camAbove`, `CAM_CLEAR`, `splash`), far.js (the water and floor maps).

The person's four screenshots (14 Sep): two from just under the surface over the shelf's forest, two from above it (one at the
surface, one from ~15 m up). What they show is used as evidence below.

## Part 1 — what is wrong, confused or thin

Ordered by how much it matters, not by how hard it is.

**1. The swell runs against the wind (a bug).** `WIND_A` 3.49 is the direction the wind *travels toward*; PLANET (Wind and
current) says the waves strike the flank at 0.35, i.e. they travel toward 3.49. `WAVES[0]` — the 46 m, 0.5 m swell, the biggest
component — has direction 0.35: the phase is `dot(p,dir)·k − ω·t`, which travels toward `+dir`, so the swell runs dead upwind
(180° off) and strikes the lee shore, the flats. The others fan: 29 m at −128°, 15 m at −51°, 8.5 m at +46°, 6 m at +115°. Meanwhile
the caustic's ripple trains (`CAU_RINGS`, spread ±1.2 rad round `WIND_A`) go *with* the wind, as does the fume's plume, the spray field
(`expoW`) and the sand of the flats. So from below the light net on the floor marches one way and the bands of the surface overhead
march the other; from above the whitecaps' sea and the swell disagree. A wind sea's short waves should sit within ~±35° of the wind
and the swell within ~±15° of it (or of one far storm). Fix: the five directions in `WAVES`, nothing else. Zero cost, zero risk;
the physics and both shaders read the same table.

**2. From above, submerged things are fogged as air.** The fog is the *camera's* medium (`FOG_P[3]`, `applyFog`): with the camera in
air a kelp stalk 300 m off at 4 m depth takes the air haze (53% toward the sky's horizon colour) and a depth tint of 18%
(`1−exp(−0.05·4)`), and is otherwise drawn crisp. Through water the same ray would be 91% gone into the water's colour. The tint
knows only the vertical depth under the tide (`uTint.x − vWy`), never how far the ray ran *in* the water, and it mixes toward one
constant (`TINT_COL`), not the water map's colour of the place. Screenshot 3 is this: the forest is readable to the horizon through
the sea, a diorama under glass. Screenshot 4 from 15 m up: the seabed 60 m off as sharp as the seabed under the camera. This is the
single largest believability gap from above: real water gives you 20–40 m into it and then its own colour, and the loss of the far
seabed is what says "deep".

**3. The water column is painted twice from above, and neither painting knows the depth of the floor.** The topside surface draws a
dark diffuse body colour (`0x123a4c`, lit by the sun, opacity 0.66) *and* every fragment beneath is tinted toward `TINT_COL` by its
depth. A 0.5 m sand flat and a 30 m shelf both wear the surface's 66% teal, so the shallows cannot read sand-coloured and the lagoon
cannot read glassy; the tint underneath, which does know depth, is mostly hidden behind the surface's own colour. In screenshot 3 the
water is one blue over the beach at right and over the forest. Physically the surface contributes a reflection (Fresnel) and foam;
the colour of the water is the column's, which is the tint's job (and item 2's).

**4. Foam is by height, not steepness.** `fm = smoothstep(0.62,0.98, vH/uAmp)`: a facet goes 85% white wherever the 46 m and 29 m
swells add past 0.73 m. Those swells have steepness `ak` 0.07 — they never break. So a gentle sea grows slabs of white several metres
across, in whole flat triangles, in the swell's rhythm; the wind sea (the three short components, which *are* the ones that whitecap)
has no say, though `SEA_CHOP` already kills the spray in a calm on exactly that argument. The pale slab with hard triangular edges at
the bottom right of screenshots 3 and 4 is either this or item 5 — to confirm in play by dropping `fm` to 0; both are per-facet.

**5. The specular is per facet.** Blinn-Phong shininess 90 on a flat-shaded facet 1–10 m across saturates the whole triangle when the
half-vector aligns, so the sun on the water is a scatter of white triangles, not glitter. The rest of the low-poly look survives flat
facets; the glitter path does not, because glitter is sub-facet by nature (ripple slopes of a few degrees over centimetres).

**6. Snell's window is a constant colour.** *v11.43 built the refracted sky; v11.49 the clouds through it and the sun once, not per facet; v11.50 the window a switch, off — the underside translucent over the dome by default, the person's call; v11.51 the frame refracted through each facet (the differential only, no cone) with the window's band 0.35–0.8, the person on v11.50: "it can't be a completely straight view through".* Inside the window the underside is `(0.22,0.46,0.56)·snell` diffuse plus a fixed emissive
`× uWin`; the sky sphere is hidden under water (`sky.visible = above`). The physical window — the whole sky compressed into a 97° cone,
the horizon's bright band at the rim, the sun's disc smeared by each facet, clouds and a sunset if there is one — is not there; the sun's
presence is stood in for by a 90 m additive sprite 1.5 m over the surface (`sunMesh`, `SHIM_A`) and a `pow(…,40)` glint. At dusk the
window is the day's teal times a warm tint. The window is also widened from the physical 48.6° to a soft 49–75° band
(`smoothstep(0.25,0.65,cv)`), which is a look the person chose (v11.7) and should stay a knob.

**7. The total-internal-reflection mirror reflects the camera's veil.** Outside the window the emissive is `fogColor·0.9` — the
lagged CPU sample at the camera. A mirror shows the water in the *reflected* direction: looking up at 60° from vertical you see the water
60° down — darker than the horizon veil over deep water, the floor's colour over a shallow floor, and dark in the sun's azimuth (the
reflected ray points away from the sun). The fog chunk already computes the veil for an arbitrary ray (`fc`: `wcol` at the sample
depth, the floor map, daylight, the sun term); the mirror is that function on the reflected ray.

**8. Night is counted twice in the window.** Emissive `(0.16,0.34,0.42)·uWin·(0.35+0.65·uDf)`: `uWin = tint·skyL` and
`uDf = dfD·skyLw`, so the sky's light enters as a product. Moonless (`skyL` 0.035): 0.035·(0.35+0.65·0.035) ≈ 0.013, a third of
what one count gives. And the surface fragment is also fogged by its distance under water, so depth dims it a third time. Probably a
look; if the window is too dark at night, this is why.

**9. Deep-water waves everywhere.** `ω = √(gk)` with no depth term; the same 1.17 m sea passes over a 0.3 m sand flat, inside the
lagoon (the `shel` field) and over the 450 m deep as over the open shelf. No shoaling (waves rising and shortening as the floor comes
up), no refraction toward the shore, no breaking, no lee, no surf line — though PLANET's exposed flank has "surf, cones, stirred sand"
and the spray haze (`HAZE.spray · expo²`) already assumes surf there. On the strand, puddles appear and vanish with the wave sum instead of
a swash running up the sand. This is the biggest gap in the water's own behaviour, and it is where the sea would tell the geology.

**10. The sea is short.** The longest wave is 46 m: period 5.4 s. A trade-wind ocean swell is 8–12 s (100–220 m). Past ~260 m the sea
is drawn flat (the grid's fade), so the far sea never moves; from below, the surface has chop and no heave. The grid could carry a
150 m wave to ~700 m (7 samples at 21 m spacing). Screenshots 1–2: the far surface is a flat quilt.

**11. The breach leaves nothing.** `splash` throws 28 white points for 1.1 s; no foam patch on the surface, no bubble cloud under it,
seen from either side. A 3 m animal through the surface leaves both for several seconds.

**12. Smaller things.**
- DESIGN *Waves* says the crest sharpening puts the mean "at about −0.3"; it is `WSH_MEAN` −0.195 (checked: −0.1951).
- `uSkyR` = 0.85·horizon + 0.2·zenith: weights sum 1.05, the reflected sky 5% brighter than the sky. And it is one colour for every
  view direction: from a height looking steeply down the reflection should be the darker zenith, at grazing the pale horizon — that is why
  water is deep blue from a cliff and pale from a beach.
- The refracted glint uses eta 1.25 (`refract(-V,-normal,1.25)`) where `cauFocus` and `SUN_W` use 1.33. A knob, documented, but the
  glint's window rim and the caustic's refracted sun disagree by a few degrees.
- Rain is topside only (`uRain` rings); from below a shower should matte the window and speckle it, and it is loud.
- Low tier: `SSTEP` 1.3 m under the camera resolves the 6 m chop for only the nearest ~5 m; the chop is effectively absent on low. Not a
  bug; a note for what the phone sees.
- The far surface under the water dome: dome at 0.95·FAR, surface to 1.05·FAR, both past `FOG_CUT1` — pure veil, fine. Depth is written by the
  surface; where a near-flat beach meets the surface at a grazing angle the intersection may z-fight as the wave passes. Unverified; look at the
  strand at mid-tide.
- `wasAbove = null` snaps the first frame; `applyFog` runs every frame above (rain) and once per crossing below. Correct.
- The camera model (`camAbove`, `CAM_DWELL`, `CAM_CLEAR`) is sound: hysteresis, the camera held clear of the wave at its own x,z, above the near
  plane's half-height (0.14 at 0.2). No fault found.
- The window branch's `normal = −normal` and the refract's `−normal` are consistent (flat normals face the viewer in r128); the diffuse inside the
  window is then sun-lit from above, as intended.

## Part 2 — proposals, by believability per millisecond

Every one of these keeps the rule: nothing that is not the physics of water, air and light. Cost notes assume AUDIT's finding that fill is
nearly free and vertices are the frame.

**A. Two-segment fog: the water's share of the ray, from above.** *Built v11.42–v11.42.3; the water's part is fogged over the whole ray from above (v11.42.1), and the chop's scatter at grazing (`SCAT`) was added.* In `addTint`'s block, when `uTint.y > 0.5` and `vWy < uTint.x`: the ray
from the camera `uFogC` to `vFogPos` crosses `y = TIDE` at `s = (uFogC.y − TIDE)/(uFogC.y − vFogPos.y)`; the water path is `d·(1−s)`. Apply
the sea's extinction over that path and mix toward the veil for the water part (the fog chunk's `fc`: `wcol` at the fragment's depth, the water
map's colour of the place, daylight at that depth), then the air fog over the air part as now. Refraction shortens the water path by up to ~25%
at grazing; fold it in as a scale or ignore it. **Then** cut the surface's topside body colour to nothing and let its alpha be Fresnel + foam.
Result: the shallows clear over sand, the shelf blue, the lagoon glassy, the far seabed dissolved into the water's colour, and the lagoon and the
open shelf differing from above as they do from below. Fixes 2 and 3 together. Cost: ~12 ALU per tinted fragment, above water only. The
biggest change to the sea's look from above; needs the person's eye at the shore, over the forest, from the cone.

**B. The real Snell's window: refract the eye and read the sky.** *Built v11.43.* In `SURF_MAT`'s underside branch: `T = refract(−V, N_down, 1/1.33)` in view
space, to world by the fog's `uFogR` (already a uniform), then a *reduced* sky function of `T`: the zenith–horizon gradient (`uZen`, `uHor` by
`T.y`), the sun's glow (`uGlow` toward `uSun`), the luminary's disc, the cover darkening it (`uCover`) — no cloud noise. Past the critical angle
`refract` returns zero: that is the mirror (item C). This gives the rim's bright compressed horizon, the sun's disc wobbling per facet (retire the
shimmer sprite — `SHIM_A`, `sunMesh` — which is a stand-in for exactly this), a sunset or a moon through the window, and the per-facet flip the
person likes comes free, since each facet bends the sky differently. Keep the widened band as a knob on the window's edge softness. Cost:
~30 ALU on the surface's fragments only.

**C. The mirror as the reflected veil.** *Built v11.42.3.* Outside the window: `R = reflect(ray, N)`, a sample point along `R` at `min(reach, distance to the floor
from floorMap)`, the veil `fc` there. Darker over the deep, floor-coloured over a shelf, no glow away from the sun. Fixes 7. Cost: one more `fc`
evaluation on the surface's underside fragments.

**D. Shoaling, breaking and the lee.** *Built v11.44 (no wavelength shortening; the map's blur sets the surf band's width).* The floor's depth is on the GPU (`floorMap.r`, 4 m steps, blurred over ~70 m) and on the CPU (`wmFloor`).
Per component, with `d` the local depth: amplitude by Green's law `(d0/d)^¼` (capped), wavenumber from `ω² = gk·tanh(kd)` (shorter, steeper
inshore — a two-term approximation is enough), and breaking where `H > 0.78·d`: foam and a lowered crest. Shelter: the lagoon's `shel` and the
wind exposure `expo` are fields of `sample()`; write one of them into a free channel of `floorMap` (g or b) at `wmFill` and scale the wind sea by
it (the lagoon 0.3×, the lee 0.6×, the struck flank 1×); the swell wraps and keeps most of its height. The JS `waveH` must read the same factors
(one `wmFloor` sample, cheap) so `sub`, the strand and the splashes agree with the picture. For the last metres at the beach the map is too coarse:
the inner ring of the surface grid (~40×40 vertices within 30 m) can carry an `aFloor` attribute from the loaded cell's 49×49 height grid,
refreshed every few frames. Gives: a surf line on the exposed flank with a moving white strip, a calm lagoon, swash on the strand, waves that slow
and bunch as the floor rises — the sea telling the shield's shape. The caustic's swell carry (`cauFocus`) reads `WAVES` and would follow. Medium
cost; touches physics, two shaders and the maps. The biggest believability step available in the water itself.

**E. Foam by steepness, with streaks.** Foam from the *short* components' local curvature (the second derivative of the chop's sum is analytic in
the vertex shader) × `SEA_CHOP`², broken up by a world-space hash, with a short streak downwind and a slow decay so a whitecap outlives its crest;
seen from below as a pale grey patch in the window. Thin lines at crests, not slabs. Fixes 4. Small cost.

**F. Sub-facet glitter.** Perturb the normal in the fragment for the *specular term only* by the baked ripple field the caustic already uses
(`CAU_TEX`, world-space, wind-aligned — "the ripple layer that lives only in the light", PLANET 14 Sep); diffuse, window and Fresnel stay per facet.
Gives a glitter path toward a low sun and a broken, sparkling highlight at noon instead of white triangles. Fixes 5. The surface mesh still holds
no ripples; it is lit by them, which is the PLANET rule as written. Small cost.

**G. A long swell.** One more component, ~150 m and 0.3–0.35 m (period 9.8 s), in the wind's direction or a far storm's within ±0.3 rad of it.
Drawn to ~700 m, so the far sea heaves and the surface from below has the slow rise and fall that reads as ocean. Fixes 10. Cost: one more term in
every wave sum — the physics per creature (cheap), the surface, and the sway shader's `cap` and the rafts' bob (`WAVE_GLSL` per vertex; check the
weed forest's 3.2 ms on the 4060 before and after).

**H. Wave directions.** *Built v11.42.* Item 1's fix: swell within ±0.2 rad of `WIND_A`, the wind sea within ±0.6, and the phases re-rolled. Do this first; it is
five numbers.

**I. Breach residue.** A foam disc on the surface where a body crossed (a small sprite in the surface's render order, growing and fading over
~6 s, drawn on the topside look and as a grey patch on the underside) and a bubble puff below it (the snow already has a rising kind; spawn a burst
of it at the crossing). Fixes 11. Small cost; the same hook serves creatures within 160 m.

**J. The topside reflection by direction.** Replace the constant `uSkyR` with the reduced sky function of `reflect(V, N)` from B: zenith-blue
looking down from a height, horizon-pale at grazing, the sun's glow spot smeared into a path by the facets (and by F's ripple normals). The
island itself is not reflected — screen-space reflections are out by POLISH, and at this fog the loss is small. Fixes the second bullet of 12.

**K. Rain from below.** `uRain` in the underside branch: the window's specular matted, a fine speckle of impact rings seen through it. Small.

**L. Questions raised, not answered here.**
- POLISH struck the half-in-half-out camera as "a near-plane slab or a pass". With A built, the medium is decided per fragment by the ray's
  crossing, not per camera, and the split becomes a plane test: the camera could sit on the line. The person struck it on cost; the cost
  changes with A. Their call, later.
- The sea is a wind sea plus swell "from far away" (`SEA_CHOP` keeps the swell in a calm). Whose storm? A swell direction that is not the trades'
  is legitimate and would give two crossing wave systems, which real coasts have. PLANET's call.

## What to ask the person to look at, in order

1. **H** (the directions) — no risk; confirm from below that the surface's bands and the floor's light net now travel together.
2. **A** with the surface's body colour removed — the shore from the water's edge, the forest from 15 m up (screenshots 3 and 4 again),
   the lagoon from the rim at noon and at dusk. This is the sea from above, rebuilt; everything else from above sits on it.
3. **B + C** — from 2 m under at noon (the sun's disc through the window), at sunset, under the moon; whether the shimmer sprite is missed.
4. **D** — the exposed flank at high spring, the lagoon in a wind, the strand at mid-tide.
5. **E, F, G, I, J, K** as polish, one at a time.

## Part 3 — the line from above (14 Sep 2026, second audit; P1, P2, P4, P6 and G built as v11.45; P3, P5 and E, I, K as v11.46 — everything in this file is built)

The person's ask, after v11.44: the water line seen from above — good when something stands in the distance (the kelp's tops, a shore:
"like Wind Waker"), odd for depth perception over open water. Measured in the app's browser at 1280×720 with the loop stepped by hand
(CLAUDE.md, Look at it), the player held at (1500, h, 0) over deep water at 11 h (cover 0.44, the sun at 41° in the east), looking north
(80° off the sun), east (into it) and west; the frames are `test/render/hz_*.png`. Read with DESIGN *The surface*, *The sky*, *Visibility*.

**What the line is made of.** Down the screen's centre column at h = 15, looking north:

| where | rows (of 720) | colour | what draws it |
|---|---|---|---|
| sky 4° up | 316 | 165,183,199 | the dome: `mix(hor,zen,k)·(0.92+0.10cs²)`, the haze band 15% |
| sky at the line | 364 | 180,196,208 | the same, the haze band 62% toward `MIST_C` |
| the sea's edge | 378 | **183,201,216** | the surface at the far cut: `uFogAC` = `K.hor` exactly |
| sea 1° under the line | 388 | 159,190,210 | the surface, the air fog 93% |
| sea 3° under | 412 | 128,166,190 | the surface, Fresnel + the constant `uSkyR` + fog |
| sea at the bottom | 712 | 28,62,83 | the seen-through column, `UPWELL` |

Three things follow. **(1) The sea's edge is the brightest row of the lower half.** Every fragment in air converges to the one constant
`uFogAC` (the horizon keyframe) by `FOG_CUT1`; the dome never shows that colour — its horizon is the keyframe darkened by the Rayleigh factor
and the zenith mix, then lifted part-way by the haze band, and only toward the sun lifted past it by the glow. So away from the sun the sea's
far edge is a pale rim under a darker sky, and toward the sun the same edge is dark under a glowing sky: the line inverts with the azimuth.
Under water this was fixed in v11.27 — past the cut every fragment is the veil *in that direction* — and in air it was not: the air's far colour
is a constant, the dome is a function. In nature the sea at the horizon is always a little darker than the sky touching it (it reflects the sky
a few degrees up, at R < 1, over dark upwelling water). **(2) The pale rim is the far-cut band, 992–1440 m, and it is fixed in world distance,
so its angular width grows with height:** a thread from 1 m, a 1° rim from 15 m, a 2–3° band from 40 m — at 40 m (`hz_40n.png`) there is no
line at all, the sea dissolves into a white haze with the sky. A real horizon from 40 m is 23 km off and still a line. The rim's width is what
the eye reads as a height and a distance, and both are wrong. **(3) Between ~100 m and the rim nothing varies but the fog.** The reflection
`uSkyR` is one colour for every direction (Part 1, item 12); the Fresnel weight is judged against the mean normal (v11.7), and the dark
diffuse is scaled away by it, so a facet's tilt changes nothing of the topside away from the sun — the flat-shaded sea has no facets from
above; and every wave the grid cannot carry is faded to its mean by 260 m. The two cues a sea gives for distance — the rows of crests
converging, and the reflection going from the zenith's dark near the feet to the horizon's pale far off — are both absent; only aerial
perspective is there, and `AIR.dens` 0.003 saturates it by ~500 m, so two thirds of the sea's screen span is one flat colour ending in a rim.
Toward the sun (`hz_15_yawM.png`) the per-facet specular is five grey bars (item 5). With the kelp's tops or a shore in view
(`hz_forest_w.png`, the person's second still) the line reads, because the crossing things give the eye the scale the sea does not.

**Also seen.** From a camera at 0.5 m in a trough (`hz_1n_down.png`) the near crest's back face fills the bottom of the view as a flat dark
opaque slab with a hard straight edge (the v11.5 water-body branch, `!gl_FrontFacing&&uUnder<0.5`). It is the water column seen through the
crest and should be the column's colour — the veil along the refracted ray, as the two-segment fog paints the seabed — not black plus a constant.

**Proposals, in the order to build.** All physical; none adds vertices.

- **P2 — the reflection by direction (item J).** Replace `uSkyR` with `skyLite(reflect(rd, N_facet))`: the reduced sky is already in
  `SURF_MAT`'s fragment for the window, and the underside already builds the world-space facet normal. Near the feet the sea reflects the
  zenith (dark blue), far off the horizon (pale): the reflection gradient. Per facet the reflected ray swings by twice the slope — the swell's
  4° puts a front and a back slope 8° apart in the sky, which near the horizon (where the gradient is steep) is a visible tone step and near the
  camera is not: facets that strengthen with distance, rows converging to the horizon out to the wave fade, at zero vertex cost, and the
  low-poly sea from above at last. Keep the Fresnel *weight* on the mean normal (`vNup`, the v11.7 rule: the wedges were the weight swinging,
  not the direction); a knob blending the facet normal toward the mean at grazing if the steps are too hard. And the line: at grazing the sea
  reflects the sky 2–8° up, which is darker than the horizon's haze band — a dark sea line under the pale sky, as it is everywhere on Earth,
  deeper in a wind sea and vanishing in a flat calm. Cost: one `skyLite` on the topside's fragments (the underside pays it now).
- **P1 — the air's far colour is the sky's, by direction.** The rule the veil has had since v11.27, for air: `fogAir` mixes toward
  `skyLite(rd)` plus `mistFar` in that direction instead of `uFogAC`. The far sea, the far kelp cards, the far shore and the apron all end in
  the sky behind them — the rim goes at every height, the seam's inversion goes, the far sea toward the sun takes the glow. Needs the sky's
  nine uniforms shared through `ShaderLib` like the mist's and `skyLite` moved to the fog chunk (the surface then takes it from there).
  Cost: ~25 ALU per fragment in air, no noise. Fixes (1) and (2); P2 gives the line its dark side, P1 makes the rim invisible — build P2
  first to see the sea, P1 second to see it end.
- **P3 — rows to the horizon.** The far sea is flat past 260 m. Either G (a long swell, drawn to ~700 m) or the swell's *slope* kept in the
  light past the mesh's fade: the wave sum's derivative is analytic, so a facet can tilt its reflection by the swell it no longer carries in
  height (PLANET's "the ripple layer lives only in the light", for distance), faded by the phase's screen-space rate (`fwidth`) so it never
  aliases — the 46 m swell is half a pixel a wavelength by 1 km from 15 m. Second.
- **P5 — sub-facet glitter (F)** for the sun's side; and **P4 — the near slab**: the back face from air as the column's veil. Small, later.
- **P6 — the air** (made in v11.64 for the horizon tier: `AIR` is a trade-wind day, dens 0.0009 / share 0.35 / far 0.00003, the far cut lifted in air; the hazy coast's numbers are kept by name in world.js and the look is the person's to judge — CHANGELOG v11.64). `AIR.dens` 0.003 (63% at 333 m) is "a hazy coast" chosen so the world's edge merged into the sky. With P1 the sea ends in
  the sky whatever the density, so the day could be clearer (0.0012–0.0015: visibility ~1 km, the far kelp readable at 800 m) without
  exposing an edge; the island's far terrain at the far plane would then show its cut against the sky and needs the same P1 convergence,
  which it gets. The person's call — the haze is part of the look. *Superseded v11.185 (analysis_fog.md; the person, 19 Nov 2026: "physical visibility"): the air is the boundary layer's slab and Rayleigh, no radial fog; the old numbers are in world.js's comment at `AIR`.*

**To ask the person.** (a) A darker sea than the sky at the line — the natural look, P2 — or keep the pale edge? (b) Facets from above:
P2 makes the swell's rows visible away from the sun, tone-stepped, strongest far off; is that the sea they want, or should the topside stay
smooth? (c) The air: keep the hazy coast or a clearer day once P1 lets the sea end in the sky? (d) A long swell, G, and whose storm (Part 2, L).

## Part 4 — what other games do with water, and what Tethys takes from them (17 Nov 2026)

The person's ask: research Subnautica and the other games known for their water, the tricks, tools and techniques behind them, and discuss
what Tethys could use. Sources were search results; the session's network refused the primary pages (the Sea of Thieves SIGGRAPH paper,
80.lv's account of the Abzu talk, Crest's documentation, gamedeveloper.com), so what is below is from their summaries and is marked where it
is from memory.

**What Tethys already has of the usual kit.** Snell's window with the sky refracted through it, the mirror outside it, caustics focused by the
surface's curvature (the Jacobian, which is what Evan Wallace's WebGL caustics compute by triangle area), shafts driven by that focusing, the
two-segment fog from above, shoaling and surf, sub-facet glitter, rain rings from below, breach residue, the refraction of the frame from under the
surface. That is most of what is written about Crest, Sea of Thieves and the stylised water tutorials. FFT seas (Tessendorf, Sea of Thieves),
ray-marched volumes and screen-space reflections stay out on POLISH's grounds: the surface is vertex-bound, its physics must match the shader,
and five analytic trains are what this game can afford.

**What it does not have, by effect per millisecond.**

1. **Colour lost by channel.** Subnautica's per-biome water (its modding API's defaults) carries an absorption vector, red 100 : green 18 :
   blue 3.5, besides a scattering strength, a murkiness and a distance the fog starts at; Unreal's Single Layer Water takes absorption and
   scattering coefficients per channel. Tethys's veil is one curve for every channel toward a coloured veil: a red animal and a blue one fade alike.
   Real water takes red in metres (Pope & Fry: ~0.22–0.34 /m in the red, ~0.06 green, ~0.01 blue, from memory). **Built as v11.164.** **The person on the preview (17 Nov 2026):** "everything looks incredibly.... blue? … going back to main made the game more visually appealing but also, I did enjoy some of the color changes." v11.164.1: the light's loss counted from the eye's depth, on the game's own depth scale, gentle by default, the slider (0–12) reaching v11.164's strength.
2. **The light scattered into the eye from a point light**, in closed form (Sun et al., SIGGRAPH 2005, which names underwater among its cases):
   a halo round the own light, a lure, a glowing carcass, without bloom or a pass — BIOLUM §1's "a light that reads here is … a volume". And the
   sun's forward lobe as a Henyey–Greenstein phase (g ≈ 0.85) in place of `pow(cos, 6)`: a tight bright disc in a wide glow. **The halo built as v11.166**; the sun's lobe not (the veil's glow toward the sun reads already, and v11.165 uses the lobe where it earns its keep).
3. **Light through the crests.** Sea of Thieves colours its water by view angle, sun direction and a mask of the wave peaks; Crest has a
   sun-falloff knob for the same. A thin crest with the sun behind it glows green-teal; on flat facets, a stained-glass row toward a low sun. **Built as v11.165** — at a strength past the physical estimate, which on this gentle swell is invisible (CHANGELOG).
4. **Foam lines at the shore** (Wind Waker: no reflection, flat shading, white lines that follow the coast and travel in), from a distance to the
   shore finer than the floor map — the loaded cell's 49×49 heights — moving in with each wave and running up the sand. **Built as v11.169** (the person, 17 Nov 2026: "let's do the shore foam lines next"). And round the rocks that
   stand in it as v11.471, which the ground's height does not know of (DESIGN.md "The water round a rock").
5. **Schools at a tenth of the cost** (Abzu: swimming done in the vertex shader on instanced bodies, credited in its GDC talk with ten times the
   fish on screen). Much of why Abzu's water reads as big is life and parallax, not the surface. **The person (17 Nov 2026), asked:** ribbons of 20–40; the small ones juveniles of the schoolers (no new species); a shared simple body far off and the full animal near; the ledger rebalanced to hold its totals. **Built as v11.168.**
6. **Murk by place.** Subnautica's density changes by biome; Tethys has one per medium. **Built as v11.167** — by the plankton's crop, relative to the forest's.
7. Smaller: a ripple field round the player (wakes, porpoising) for the surface's lighting only; caustics fringed by wavelength in the shallows;
   Crest's meniscus and drops on a lens after surfacing.

**The person (17 Nov 2026):** "Yes, 1 for the per channel color. I'm excited for that one." Murk: "I think that works and we can tweak if we
need" — the density may change by place (6), revising DESIGN *Visibility*'s "one density per medium". Lens effects: "we can do without lense
effects for now" (7's last). Schools: "we can make school animals that are real animals in the ledger, just make more and make some of them
small … they can be both" — every member a real animal of the ledger, more of them and some small, drawn cheaply (5). Order: 1, then 3, then 2
(each behind a switch, measured), then murk and schools.

## Part 5 — light across the line, both ways (17 Nov 2026)

The person's ask: how light crosses the surface in each direction. Looking down into the water feels seamless; looking up there is "the small
circle window" — believable, but at times "an unrealistically large ceiling" above you. And: (a) a very orange sunset seemed to change nothing under
the water; (b) deep down, looking up is brighter, but it is unclear at what depth the surface, the light or its source should come into view, and the
swim from the deep to the surface feels odd, even near the top; (c) above and below seem to have different palettes — above "more white", below more
saturated blue-green — though the shores look good from the water's edge with no work on them. Compare games that have both (Subnautica 2, Sea of
Thieves, Raft) and what they use the above for. Nothing is built here; this is the audit, the comparison and the proposals.

**How it was looked at.** Headless Chromium, the dev build, low tier, 640×360, first person with the body hidden, the clock held: over deep water at
(1800, 0) (floor −326) at noon at 4, 30, 80, 150 and 250 m, looking up and obliquely; at 1° of sun (22.25 h) from 4 m under and 2.5 m over; the forest
at (330, 0) at 8 m, noon and sunset; the shore at (430, −350) from 4 m over and 2.5 m under. Numbers are 0–255 means of the frame or of a 9×9 box. The shaders'
light terms were also evaluated on their own in node (the veil by direction; daylight × the eye). The frames stayed in the session.

### How the light crosses now

- **Down, from the air** (why it is seamless): the two-segment fog (v11.42). A fragment under the water seen from the air takes the water's veil over
  its part of the ray and the air's over the rest, darkened downward by `UPWELL` (the light coming up out of the sea is dimmer and bluer than the level
  veil). One function draws the water from either side, so a view down from the beach and a view across from under the water agree.
- **Up, from the water**: the surface's underside is three things (atmosphere.js `SURF_MAT`). The frame seen *through* each facet — translucent by the
  facet's angle to the eye, full within ~37° and gone by ~70° (`WIN_LO`/`WIN_HI`), × the water's transmittance to the facet, the frame refracted by the
  facet's tilt (`REFR_*`) — the person's "through a shader" of v11.50–51, after the physical Snell window was struck ("it looks bad", v11.52). Outside
  that, the mirror: the veil along the reflected ray (`fogVeil`). And a dim diffuse, lit by the sun from above.
- **The water's own light**: the veil `fc` is the water's colour × the daylight at a point 0.4 of the way to 260 m along the ray (`placeMix`, `reach`)
  × the sky's light under water (`skyLw`) × the sky's tint (`SKY.tint`) in the top 40 m; the sun's key by depth (`SUNK_V`, `SPEC_DOWN`); since v11.170
  the eye's gain from the light at the camera's own depth.

### What is wrong, ranked

**1. The ceiling is lit.** From 4 m looking 26° up at noon the mirror is (36, 107, 120); the water just under the line of the horizon is (18, 62, 65):
the surface is 1.8× brighter than the level water, runs at that brightness to the horizon, and meets the water there in a hard line. That is the large
ceiling. The mirror reflects the veil *as seen from the surface* plus the underside's sunlit diffuse — and nothing darkens the reflected ray, though it
points down. In the sea it is the other way: total internal reflection shows the light coming *up* from below at the mirrored angle, the dimmest light
in the sea (a few per cent of what comes down), so outside the window the surface is a dim silver that fades into the level blue with distance, and
the one bright thing overhead is the window. The game has the right physics for this already, one way only: from the air a downward ray is darkened by
`UPWELL`; from the water, the same downward ray in the mirror is not.

**2. The window shows the sky straight through, so it never shows the horizon.** What shows through is the sky within ~40–60° of the zenith, as
through glass. A real window holds the whole sky squeezed into a 97° cone: the horizon at its rim (48.6° from the vertical), with the sun's disc
flattened there when it is low. At 1° of sun: above, a pink-orange sky; from 4 m under looking west 29° up — the rim in the frame — a dark blue-grey
(mean 28, 50, 70) with three faint warm smudges; straight up a flat blue (60, 91, 144). The glow, the sun and the lit clouds are all within 10° of the
horizon: the part of the sky a straight-through window cannot show. **This is most of (a).**

**3. The sky's tint is grey at sunset (a defect).** `SKY.tint` — the light's colour relative to noon, by which the veil (top 40 m), the ambient
under water *and the ambient in the air* are multiplied — weights the moon's blue-grey by `1 − dayK` whether the moon is up or not. At the sun's
setting `dayK` is 0.22, so the moon gets three quarters: (0.78, 0.73, 0.80), a faint violet grey, where the sunlight itself is (1.00, 0.50, 0.25) of
noon's. Even at 6° of sun it is (0.83, 0.76, 0.77). But the physics does *not* say the water should go orange: a sun near the horizon mostly
reflects off the surface (Fresnel), so the light in the water at dusk is the sky's diffuse light, mostly the zenith's blue, and the water goes dimmer and
a little bluer (UCSB's twilight measurements: relatively bluer as the sun sinks). The warm goes to three places: the beam on shallow floors and in
the shafts and caustics (losing its red in metres — `SPECTRAL`), the window's rim (2), and the crests from above (v11.165). So "zero effect" is half
right: the bulk's response (dimmer: the forest at 8 m went from a mean of 106 at noon to 27) is right in kind but grey where it should be blue, and the
places the sunset should show are the ones the window and the tint leave out.

**4. Light comes from every direction the same.** `fogVeil`'s light term, up against level: 1.00 at 10 m, 1.04 at 50, 1.08 at 100; down against
level 0.82, 0.56, 0.31. In the sea the light looking up is one to two orders above the level light and the level an order above the light looking
down, and the shape holds as you go deeper (the asymptotic light field). Here, in the top hundred metres, only the window itself is brighter overhead;
the water round it is the walls' colour.

**5. The depth's light is flat, then a cliff — and looking up from the deep is too bright.** Daylight × the eye, the frame's level: 1.00 at 2 m,
0.88 at 50, 0.76 at 100, 0.51 at 150, 0.32 at 200, 0.12 at 300. The sea: a tenth by 50 m, a hundredth by 100 (clear ocean). An adapted eye compresses
that but keeps it steady — every so many metres the same step darker. Here the top hundred metres change by a quarter (they all look like the surface),
the next hundred by two and a half. And the frame looking up at noon: 80 m — mean 80, 150 m — 84, 250 m — **128**, 8% of it clipped, the top
(116, 230, 255). The eye opens for the light at its own depth (×2.19 at 250 m), but a ray looking up samples the daylight 104 m higher (0.4 of 260 m),
three times brighter under the deep's fade. The light a ray gathers comes from within a few extinction lengths of the eye — 10–30 m — not a hundred.
So coming up from 250 m the view overhead *darkens* to ~150 m, holds to ~80, and only brightens near the top. **This is most of (b)'s "odd".**

**6. The sky's detail lasts too deep.** Through the window the clouds' edges are sharp at 30 m and readable at 80; the frame there is only dimmed by
the water's transmittance (0.98 at 30 m, 0.76 at 80). In water, forward scattering blurs a picture long before it dims it: brightness outlives detail
by several times. A diver sees clouds through the window only in the top ten or twenty metres; by 30–50 m the window is a soft bright disc with the sun a
blurred spot; by 100 m a glow overhead without an edge. **With 4 and 5, this is the rest of (b)**: the game shows the surface's detail where it should
show only light, and shows no light where it should.

**7. Above the water: pale by the light's balance, and white where it clips.** At the shore at noon (430, −350), from 4 m over the water
looking at the beach: mean saturation 0.28, the near sea (109, 144, 151), the haze to the horizon a white, the clouds 3% clipped; from 2.5 m under at
the same spot, 0.42 (its upper half 0.63). The sand and the cliffs themselves keep their colour (the beach 200 m off is (208, 178, 115)); what
whitens the frame is what covers most of it — the sea reflecting a pale sky at a grazing angle, the haze, the sky — and the light on what is near:
- **The fill is strong and pale.** The hemisphere's 0.85 × (0.77, 0.86, 0.92) against the sun's 1.35 × (1.00, 0.94, 0.84): the shaded side of
  anything gets two thirds of the sunlit side's light, in a near-white, so shade is grey rather than blue and the scene is flat.
- **No tone curve.** A colour over 1 is cut at 1, channel by channel. On flat ground at noon the light is about 1.9: the strand's sand (0.58, 0.62,
  0.40) comes to (1.08, 1.16, 0.72) — red and green cut, the blue not — a cream where the albedo is a yellow sand; a green lit enough loses its green
  the same way. Each cut channel takes hue with it, so the nearer and the more sunlit, the whiter. Under the water the light on a face sums to well under
  1 and nothing is cut.
- **The sky is pale on purpose**: PLANET's 5300 K star gives "a Rayleigh sky a touch less saturated than Earth's" (world.js `SKYC`), and the sea from
  above reflects it.
So the two halves differ for reasons none of which is a decision about the above. That the shores look good anyway is the scene — the shapes, the
far island — and the sand's own colour at a distance.

### What other games do

The research had search summaries only (the primary pages — 80.lv, the Ocean Optics Book, GDC Vault — were refused by the session's network). What it
found:

- **No shipped game is known to grade above and below with separate looks**, beyond a water post-process: under water a volume that adds coloured
  fog, cuts red and some saturation (Maneater removes the red channel; Far Cry 3 runs two post stacks masked at the wave line; Subnautica 2 has a
  waterline post-process with a night variant — patch 1.1 fixed it "failing to activate at night"; Crest switches its underwater pass off above).
  Above water each runs its engine's ordinary filmic tone curve and auto-exposure. **That tone curve is what Tethys lacks** (item 7): it is why a
  bright scene in those games stays coloured in its highlights.
- **Sea of Thieves**: separate lighting set-ups for morning, noon and night, varying the light's intensity, colour and warmth; the water's colour from
  the view angle, the sun's direction and a mask of the wave peaks (built here as v11.165); photoreal first, stylised on top. **Abzu**: how near the fog
  comes is the main lever on the player's feeling. **Black Flag (Resynced)** pushed its turquoise past reality to match memory. **Subnautica 1**
  separated the sun's dimming with depth from the light's loss on its way to the eye — the split items 4–5 ask for.
- **What the above is for.** Subnautica: air, safety and orientation — the lifepod, the wreck and the islands as landmarks, breaking the surface as the
  relief after the dark below. Raft and Stranded Deep: the base and the crafting are above, a dive is a short risk. Sea of Thieves: above is the game,
  below is danger and loot. Abzu: the breach as punctuation, joy. Maneater: above is where the people are. The common thread: **the above is the
  bright, warm, open half — relief, orientation, a place to look out from — and the below the cool, enclosing one.** The two differ on purpose, and
  both are saturated.
- **In Tethys the above already has that job by rule**: land is a refuge (hunters drop a target ashore — DESIGN *The medium*), the islands are the
  map's landmarks (the horizon tier), the sky is the clock and the weather, the breach is the one jump in the game. The palette should say so — warm,
  bright, coloured — and not white.

### Proposals, by effect per millisecond

Each behind a switch on the effects list, measured, looked at both ways across the line.

- **A. The tint, mended and split (3).** The moon's colour weighted by its light, not by the sun's absence. Then two tints where there is one: the
  beam's (the sunlight relative to noon — the key, the caustics, the shafts, the crests) and the sky's (the zenith relative to noon — the veil, the
  ambient below). At golden hour and sunset the water goes a deeper blue and dimmer; the sunlit shallows go gold where the beam still reaches, red gone by
  a few metres. Above, the fill takes the sky's colour and the key the sun's: the ambient stops going grey at dusk. Cost: nothing on the GPU.
- **B. The mirror as what it reflects (1).** The reflected ray darkened as the fog chunk darkens a downward ray from the air (`UPWELL`, by the ray's
  slope), the underside's sunlit diffuse dropped. The ceiling goes a dim silver, darker than the level water and fading into it with distance; the
  window becomes the bright thing overhead and the line at the horizon goes. Cost: none.
- **C. The light by direction and the light by depth, together (4, 5).** A radiance shape on the veil — brighter up, darker down, the same shape at
  every depth (say up ×1.8, down ×0.5: the sea's thirty-to-one compressed as the eye would) — and the daylight of a ray read 15–25 m along it, not 104
  (the colour of the place may keep its 260 m). Then the depth's curve as one steady exponential for the frame's level, e.g. exp(−d/125): 0.67 at 50 m,
  0.45 at 100, 0.30 at 150, 0.20 at 200, 0.09 at 300, 0.013 at 540 (v11.170's end point), the eye inside it rather than against it. Cost: a few ALU per
  fogged fragment.
- **D. The horizon in the window's rim (2).** Keep the through-the-surface look; add the squeezed sky only in the rim's band (where `winT` fades): the
  sky read along the eye refracted through the facet (`skyLite` of Snell's direction — v11.43–49 paid exactly this), so the rim carries the horizon's
  band — pale at noon, orange and pink at sunset, the low sun's flattened disc. No hard circle and no pale wall (the snowglobe the person saw): the rim
  is soft, and outside it is B's dim mirror. Cost: one `skyLite` on the rim's fragments.
- **E. The window's detail by the water between (6).** The frame through the window blurred and mixed toward the sky's mean colour by the water
  between the eye and the facet: clouds gone by ~25–40 m, a soft bright disc and the sun's spot to ~80 m, then a glow without an edge that C's up-light
  carries on. The taps exist (`REFR_BLUR`); the mean is one `skyLite`. Cost: small, on the underside only.
- **F. The above's palette (7).** (1) The air's light rebalanced as those games light it: a warmer, stronger key against a lower fill in the sky's
  blue (`AIR.hemiSky` and the 0.85 → ~0.5), so lit faces are warm and coloured and shadows blue — the biggest change for the least. (2) A soft shoulder
  at the end of the fog chunk, where the eye's gain is applied (every fogged material, the dome and the horizon pass take it): the identity under ~0.6,
  a smooth roll-off above that keeps the hue, so sunlit sand and grass near you stay coloured. Under the water almost nothing reaches it. (3) The sky's
  saturation and the haze are PLANET's and the person's (Part 3 P6), left alone unless asked. (1) and (2) are numbers and a few ALU; this is "the
  approved v6 look", so it goes in beside the old one, to compare.

### To ask the person

1. Sunset: the physical answer — A (a bluer, dimmer water; gold on the shallow floor) and D (the orange at the window's rim) — or the water itself
   warming at dusk, as a look?
2. The ceiling: B, the window the only bright thing overhead and the rest a dim silver that fades out?
3. Depth: how dark should 100 m look against the surface at noon — about half (C's 0.45)? And from the deep, a soft glow overhead (C) that becomes a
   disc and then a window as you rise (E)?
4. Above: a tone shoulder and a warmer key against a bluer fill, behind a switch, to compare with today's?

Suggested order: A and B (cheap and clear), then C (the depth, one piece), then D and E (the window), then F.

**The person (17 Nov 2026):** "Sunset — physical version first." "Ceiling: sounds about right." "Depth: go with half for now." "Above: yes please." So A and D
(a bluer, dimmer water at dusk, the gold in the beam and the orange at the window's rim), B (the dim mirror), C with the frame's level at 100 m about half of
the surface's at noon, E with it, and F behind switches beside today's look. Built in the suggested order: A and B as v11.172, C as v11.173, D and E as v11.174, F as v11.175.

**The person (18 Nov 2026), after v11.172–175 were merged:** "I can't see the sunset from underwater, only sunset clouds … I wanted to know if sunset colors could
penetrate or somehow affect the color underwater." The answer given: the bulk of the water does not go orange (a low sun mostly reflects; what enters is the sky's
light, blue overhead at sunset); the warm light reaches the top few metres by the direct beam — shafts, caustics, lit sand and bodies, strongest at golden hour
(5–15°), gone at the sunset itself — and as the glow toward the sun just under the surface. Found: the game cut the beam harder than the surface does (0% at 2° of
sun where Fresnel lets 20% through, 12% at 5° against 42%), and its glow toward the sun was the water's teal. "Yes, build both" — v11.176.


## Part 6 — the sea the wind raises (v11.383, 23 Dec 2026)

The person, 22 Dec 2026: *"we will also do a whirlpool/storms/waves overhaul"*, and on 23 Dec: *"Go right ahead with the storms, whirlpools and waves."* Three steps: the sea and the gale (this); the storm's sky, with lightning; the whirlpools,
with the waterspout that throws things.

Before: seven waves of fixed height. The wind took the short ones down in a calm and nothing raised any of them, so no weather had a sea.

On Earth. A shower is too small and too brief to raise a sea: waves want hours of wind over a long reach. 20 m/s (Beaufort 8) for half a day gives 4 to 6 m at the significant height, most of it in waves
100 to 150 m long, 9 to 10 s apart. The short waves hardly grow, for the trades have them as steep as they can stand already. The crests break and leave white patches, the wind draws the foam out in lines, and about a twelfth of the sea is white.

Built. `weatherAt().storm` (world.js `GALE`): one in about nine game days, some 50 real minutes long, the first ~170 minutes into a new game (v11.399, the day twice as long; 25 and 85 before); the whole region at once. The wind goes from 7 to 20 m/s under a full sky, with rain in squalls. The sea
(`SKY.sea`) follows it by game hours and goes down slower than it rose. The same seven waves, each with a gain of its own (`WAVES`' g): the 150 m over four times as high, the 46 m over three. The gale is carried in the chop,
which goes from 1 to 2, so nothing that reads the waves needed a new uniform. The crests are sharpened and so their mean is low; the gale's share of that is put back (`galeUp`), so the sea's level and its far end stay where they were.
The 150 m wave is let go by the mesh at ~800 m where it was 1,400 (`wfd`), for the trough of a gale's must not reach the sea's far end (horizon.js `HZ_DIP`).

What it does to a body: the water goes round under a wave, forward on the crest and back in the trough, less with depth (`orbitAt`). To v11.382 only the snow knew it. The player and what swims near are carried by it now, in the trades by a third
of a metre a second and in a gale by two or three, and still felt at 30 m down. A walker on the floor holds on.

The foam (`GFOAM`): the whitecaps were taken out in v11.50.2 at the person's word, and the trades' sea has none still. Only a gale has them, and only from above.

Not done: spray torn off the crests as something seen (it is a haze low over the water); kelp and sails do not feel the gale more than the trades; nothing in the world dives deeper to be out of it.

## Part 7 — the whirlpools (v11.385, 24 Dec 2026)

The third step. The person, 24 Dec 2026, asked whether one may kill: *"Absolutely if it's believable. but if that lands weird- like by killing you with an invisible hitbox- then no. just let it pull you down."*

**Where.** Real ones stand where a tidal stream goes over or round something and drops into deep water: Corryvreckan's behind a pinnacle, Moskstraumen's and Naruto's at a strait's jet. The world has the stream (`TIDE_A`) and the floor, so
the places are read off them (`whirlSite`): 24 to 85 m of water, at least three times as deep as a sill 60 to 220 m up the stream, with room for the funnel. One set for the flood, one for the ebb. The same for everyone, and nothing saved.

**When.** With the tide's rate (`WHL.on`): nothing at slack water, whole by half of it. The strength follows the hour, so a pass can be learnt.

**Which** (v11.403). One runs at a time: the nearest for the tide, within 900 m. The nine 600 m cells round the player are looked at one a step; when another turns out nearer by more than 60 m (`WHL.over`), the one running spins down over its 8 s and that one starts from nothing. The sites are 150 m apart or
more, so by that margin none is ever let go while you are in its water, and halfway between two it does not go back and forth. To v11.401 the first one found was kept until it was 1.1 km off, and at two spots in three near a whirlpool that was another one.

**The water.** Vatistas' vortex: a core that turns whole, 1/r outside it. In at the top, down in the core, out along the floor. The dip of the face is that spin's own pressure, V²/g·atan(1/q²), in the sim and in the shader alike. No more than 42% of
the way down.

**What is not true to life.** The world's stream is half a metre a second and a real pass's four or five: a strait quickens it, and the world has no field for that, so the vortex's speed is its own (by the drop, 7.5 to 10.5 m/s, where the
strongest measured are about 8 to 10). A real one wanders and breaks up in minutes; ours stands for the tide.

**What hurts.** The pool: nothing. Rock, by the speed the body was stopped at (`whirlKnock`): a daze over 4.2 m/s, a wound over 6. The weed is laid flat where the water goes fast (`WHL_LEAN`), so its stems' solids are skipped there (`whirlLaid`): nothing
stops you that you cannot see. If it still lands wrong, `WHL.hit` and `WHL.cut` set high make it only pull you down.

**Not done.** The far copies of the kelp (past about 90 m) stand up straight in it. Animals do not know to keep away. Rafts ride down into it but are not carried round. One at a time near the eye.

## Part 8 — one water, one colour, from both sides (v11.461, 30 Dec 2026)

The person, 30 Dec 2026, with two pictures of one spot, from just over the water and just under it: *"it seems like there is some disconnect between the water color. that seems not green enough from above or too green from below. I also know the camera not
being submerged is a factor but even then I wonder."* The spot is a kelp bed in a bloom, `at(-14915,-0.2,21775,-2.11,-0.02,38.37)`. In the pictures the water is hue 159 to 166° and saturation 0.33 to 0.42 from above, 114 to 122° and 0.59 to 0.64 from below, and
just as bright. (Hue: 120° is green, 180° cyan, 210° the open sea's blue.)

**Which side.** From above. The terms were switched off one at a time in the running game, at that spot and hour, and the picture read in the same four places, near to far:

| from above, what is drawn | hue | saturation |
|---|---|---|
| the water alone, the surface hidden | 105, 112, 114, 118° | 0.36 to 0.61 |
| and the surface's own body, as it was | 139, 161, 137, 140° | 0.42 to 0.59 |
| and the sky it mirrors: the picture | 163, 178, 171, 178° | 0.33 to 0.40 |
| *the picture now, with both changes below* | 125, 128, 144, 157° | 0.34 to 0.42 |
| *from below, for comparison* | 114 to 122° | 0.56 to 0.60 |

The water itself agrees on the two sides; all that differs is the surface's. A real sea's colour from above is two things: the light that comes up out of the water, which is the water's colour from below and about half as bright, and the sky it mirrors. The body is
neither. It is what v11.42 left of the old painted surface (Part 1, item 3), 22% of the pixel in one dark teal, made for the open sea and drawn over every sea. v11.82.1 met the same fault in the darkening downward ("green water from above looked the blue") and gave
that the plankton's tint; the body was missed.

**Built.** The body takes the same tint (scene.js `cropT`, atmosphere.js `SURF_BODY`; the far sea's the same, horizon.js). At the spot the water and its body are now 107 to 117°, and the picture with the sky 139 to 166°. The tint is 1 in poor water, so the open sea
moves by under 1 of 255. The first bay, at 3 mg/m³ of crop, had the same fault and is 9 to 12° greener. Taking the body away altogether would have done as much for the hue, and darkened the blue sea by 6 to 13 of 255 for nothing. Nothing is changed from below.

**Built with it, a change to every sea seen from above: how much of the sky it mirrors.** The surface took the sky at 0.85·(1 − cos θ)³, a guess of v11's. Water has a law for it, Fresnel's: 2% straight down, nearly all of it at the horizon, and little in
between. Averaged over the slopes of a trades sea (mean square 0.04, Cox and Munk's) as the eye meets them:

| the eye looks down by | 0.5° | 10° | 20° | 30° | 50° | 90° |
|---|---|---|---|---|---|---|
| Fresnel's law | 0.40 | 0.25 | 0.13 | 0.07 | 0.03 | 0.02 |
| as it was | 0.47 | 0.38 | 0.24 | 0.11 | 0.01 | 0 |
| now (scene.js `seaFr`) | 0.39 | 0.27 | 0.14 | 0.05 | 0.02 | 0.02 |

So in the ten metres in front of a swimmer's eye the water wore one and a half times the sky it should, up to nearly twice, and beyond that a fifth to a third more. At the spot the picture goes to hue 125, 128, 144 and 157°. The open sea by day keeps its hue and is deeper: saturation 0.46 → 0.53 near and 0.57 → 0.61 farther, 4 to 14
of 255 darker. At dusk the near water is a quarter darker and the mirrored sky toward the horizon a tenth to a fifth; at night 1 to 2 of 255. The glow through the crests (`CREST`) still goes by the old cube, since its strength was set by eye with it.
It is one line in one place, and a commit of its own.

**Left, because it is right.** The sky in the picture. It grows toward the horizon, takes the water toward blue, and thins its colour; under the water there is none. So the two pictures do not match and should not.

**Left, not looked into.** Two things.
- What stands in the water is lit by the medium the *camera* is in: from the air the player and the kelp near the top have the sky's blue-grey light, and from a metre lower the sea's green, and brighter. Just under the surface the light is still nearly the
  sky's, so here below may be the side that is wrong. The person likes how it looks from under water; it is their call.
- Straight down on a bloom from a height the water is olive (hue 101° from 40 m). The darkening downward multiplies the tint into a veil that has it already. v11.82.1 chose that and a dense bloom does look so from the air.

test/seahue.js holds both: the water's hue from the air, before the sky, against its hue from below, in three places; and the mirrored share against Fresnel's exact law over a rough sea's slopes, in the trades and in a calm.

## Part 9 — through a wave, from its trough (v11.468, 30 Dec 2026; v11.475, 31 Dec)

The person, 30 Dec 2026: *"F9 has a bug when you're looking through a wave and see visual bugs"*, and in a storm: *"effect is more pronounced"*. Reports #464 (`at(-19628,-1.1,8568,-1.82,0.04,38.53)`) and #465 (`at(-19439,-0.3,8748,-2.9,-0.11,64.11)`; the
camera's own height there is 1.7 m). And on 31 Dec, of the first fix: *"it looks like it's fixed- just a small issue with the white horizon showing through during a gale"*, report #469 (`at(-18667,3,9664,-1.94,-0.13,64.9)`).

**What they share.** A wave stands to the camera's height or over it, and the camera looks level into its face. In the first two the camera is down in a trough, in air but *under the tide's level*, by 0.5 m and 0.9 m. In the gale it is about a metre *over* the tide, and the
crests are higher still. Half the sea's rules take the tide's level for where the water is:

| what was seen | why |
|---|---|
| a pale slab with torn stripes, right across the wave (#465) | The water dome (the water past the last floor) steps aside where the ray meets the tide over land. From under the tide a ray down meets that plane *behind* the eye, so the map was read at the player's back; where that was shoal the dome went, and the frame's clear colour stood in the wave |
| a flat dark band of sea over it, above the horizon (#465) | The horizon pass's sea is a disc at the tide's level: from under it, a ceiling |
| dark slabs and dashes at the foot of the shore, sharp, past water already gone to its own colour (all three) | The surface lets through what is behind it, and what is behind a wave at the horizon's height is the far shore's foot. A shallow floor keeps its sand from the air, however far (`SCAT_D`, v11.320: right from over the water), and shoal left bare between two far waves has no water on it at all |
| a thin pale line straight across the wave at the horizon's height, and the water another shade above it than below (#469) | Above the horizon's height the surface was already opaque, in the water's colour (v11.291), but read at the wave, 25 m on. Under it one sees what is behind, the fog's colour read 260 m on, and palest just there: the haze at the far shore's foot, the far water |

**Built.** For the first two (v11.468): the dome's land test is asked only from over the tide, its wave test only from over the waves' mean (atmosphere.js `waterDome`), and the disc lies at the tide or `HZ_LOW`, 0.1 m, under the eye, whichever is lower (horizon.js
`hzLevel`). For the others (v11.475) one rule in the surface (atmosphere.js `WFACE`): a level ray that goes in by a wave's face meets the water's own colour, whole, and nothing behind it. How much of a face a point is goes by how far up it stands from the waves' mean toward the
eye's level (none by a quarter, whole by six tenths), so a flat sea has none, nor has any sea from a height; from an eye within 0.4 m × the chop of the mean, or under it, all of it is. It holds down to `SCAT`'s first angle under level, 3.4° in the trades and 5° in the gale,
where the chop has scrambled everything already, and is gone by twice that. The colour is read as far on as the fog reads it, and level at the most, so it is one above the line and below.

**What v11.468 had wrong.** It mended the dark slabs in the fog, for an eye under the tide alone, and so did nothing in a gale, where the waves stand over an eye that is over the tide. That part is gone; the fog is as it was in v11.463.

**Not a hole: the pale grey patches along the crest's top.** They are the gale's foam (v11.383), lit by an overcast sky and so nearly its colour. With the foam switched off they go and the crest under them is whole.

**Tried and taken out.** Making the view from the trough the view from under the water, clear to the far shoals, so that nothing would jump as the wave goes over the eye. The far floor then ended in a ruler's line across the wave at the height of the eye, with the wave's
own blue over it: a worse thing than the one it mended.

**Left.** That jump. As a wave goes over the eye the far floor, hidden by the scatter from the air, is there from below. It has been so since v11.42.1; how much of it is right is the person's to say. And over a flat sea, from a metre or two up, the shoal at a shore's foot
still stands dark past bluer water: there it is seen from above, down through what little water it has, as v11.320 made it.

## Part 10 — a way in: where the sea can get to (v11.476, 31 Dec 2026)

The person, 30 Dec 2026, with report #467 (`at(-39880,19.6,-14438,0.25,-0.24,184.13,0.45)`): *"a larger issue- how to deal with waves interacting with the "shore"? The game currently just allows the water to clip through the land at whatever elevation it's at, and then the
game politely and artistically renders a foam ring around that area. Sometimes it might accidentally resemble a shoreline, but any level of complexity (or a pocket of isolated area that goes around the water line will have water just spontaneous clip up from the floor and then
disappear. It's obvious that we need some sort of system for creating a shoreline that has the correct direction and such."*

**What was wrong is three things.** The sea was one sheet, up and down with the tide and the waves, and any ground under it was wet: no way in was asked for. The waves do not know the coast: the swell goes one way over the whole world, and its height near land is by the floor map,
36 m to a texel. And the foam is drawn round whatever edge there happens to be. Three maps were put to the person: **1**, where the sea can get to; **2**, when a wave gets there (slowed and turned by the shallows, so it comes in square to the beach and is weak behind a headland);
**3**, the water's edge itself (a tongue up the sand and back, a burst on a rock). Their answer: *"Yes, hollows should stay full the way the real tide pools do. And go right ahead on the first map now."* This is the first. 2 and 3 are to be tried on this one stretch of coast before the world.

**Built** (src/reach.js, whose head says how; drawn by atmosphere.js; test/reach.js). Over the 25 cells round the player, 2.2 m to a point, three heights: the ground; the *lip*, the least over every way from the open sea of the highest ground on it; and the *head* a running wave needs,
the same with 2 cm lost to every metre of the way. The sea is where the tide is over the lip, or the tide and a wave's run over the head. Both only rise along a way in, so whatever is wet is wet all the way back to the sea. The lips are the ground's own and no tide or wave changes them,
so they are found once, a few thousand points a frame, when a cell comes or goes.

- **The waves are held to the water over the lip**, so they can not bare what the tide covers, die out at the water's edge, and hardly reach the water behind a shallow bar.
- **A run** goes up the shore with the long swell, 0.26 m of head in the trades and more in a gale, early here and late there. It dies on a flat in 13 m. It is the stand-in for map 3.
- **The pools.** A hollow the sea has left keeps its water, still, at its lip. Counted on four shores: 8 to 120 hollows in the map's square, a kilometre a side, the deepest 1.4 m, the widest 3,300 m²; none is a lake left hanging. A pool has no foam and no waves; the sea goes over it again when the tide does.
- **The water's edge has a sheet of its own**, on the map's points. The sea's sheet has its points 6 m apart at 30 m from the eye and cut through the sand in blocks. The squares are sorted by their lips, so the edge at any tide is one stretch of the same index.
- **Everything reads the one answer**: the body and the animals (`waveH`), the sheets, the fog's level on what stands in the water, the rafts and the canopies.

**Tried and changed.** The run with no loss along the way: at its height a flat shelf was wet all at once, the same fault again more slowly. And the seam between the two sheets, four times. With all the waves the map has, the edge's sheet met the sea's in a line of cracks, for
30 m off the sea's own has given up the short ones. Laid a square over each other as they were, the water was drawn twice there, in teal patches. With the edge's outer points on the sea's own surface (worked out from its three points round each, `SHEET_GLSL`) and no overlap, slits and
pinholes were left where a side 2.2 m long cut the corner of a wave. Now they do both: the points lie on the sea's surface, the sheets overlap by one square, and on that square the edge's is drawn first and counts as 15 cm nearer the eye (`EDGE_LIFT`), so the other is hidden behind it and shows only where there would have been a slit.

**Not done.** Past the map (over half a kilometre off) the sea is as it was. A rock standing in the shallows is not in the map: it is not ground (its foam is v11.471's, and reads this map's ground). The foam is the old foam, now on the right line. A pool's animals and its colour are for later.

## Part 11 — when a wave gets here, and from which way (v11.491, 31 Dec 2026)

The second of the three maps of Part 10, for the person's *"some sort of system for creating a shoreline that has the correct direction and such"*. On trial within 900 m of their spot (`ARR.at`, -39880, -14438); everywhere else the sea is v11.476's to the bit. `ARR.at: null` is the whole world.

**What was wrong.** Every wave was one plane wave over the whole world. It ran through an island as if the island were not there, and came to a beach at whatever angle the wind had: on this coast 33° to 90° off. So the foam could only be laid round the water's edge, all of it at once, by one clock.

**The idea.** A wave slows as the floor comes up, so the end of a crest over the shallows falls behind and the crest turns: in square to the beach, round a headland, weak behind it. All of it is one question at every point, *when does the wave get here*, and its answer is the least time over all the ways. Two numbers are kept
for each of the four long waves (20 m and over): the **offset**, how much later it is here than the plane wave was, in radians; and the **strength**, its height over the plane wave's, by the energy held between its ways. The offset is added inside the sine that was there. With no land in the way it is 0 and nothing changes.

**Built** (src/arrive.js, whose head says how; test/arrive.js).

- **Two maps.** The coarse one is the floor map's points, 241² at 36 m, 8.7 km: it gives a lee shore what comes round the ends of its island. The fine one is 241² at 4.5 m on Part 10's ground, its edge taken from the coarse one.
- **Solved by sweeps** (fast sweeping, each corner in turn, till nothing moves), the energy the same way. No sort, no queue, so a sweep is a slice: two a frame.
- **The tide.** The fine map is solved at levels 0.3 m apart, and what is shown lies between the two about the tide. So the sea is a thing of place and tide only. The next level is found before the tide is there. When the map moves on, what is shown goes over to the new one in 5 s.
- **Shelter.** The strength is held from 0.4 to 1.5: a real sea has swell from other quarters, and 0.16 of the energy gets in behind anything. The wind's short waves need open water to grow, and go down to 0.2 where no long wave comes straight in.
- **One answer for all:** the body and the animals (`waveH`, and `orbitAt`, whose push now goes the way the wave goes), the sheets, the fog on what stands in the water, the light on the surface, the rocks' foam and spray, the run up the beach.
- **The foam** is on the crests that are drawn, and not on a line of depth. The white ring round the whole shore is gone here. It goes by the seconds since the crest was at a point (`ARR.foam`, `arrLeadGLSL`): whole and hard-edged for the first metre; then left lying on the water, holes opening in it till it is lace; then the lace drawn out into streaks the way the wave
went; the water's own colour coming through all the while, and nothing left at 3 s. Where a crest breaks less its front is thin, with gaps, and what it leaves is gone in half the time. The gale has the same rule. The rocks' collar (rockfoam.js) has not: one white with a hard edge, and beside this it shows.

**In to the beach on a lee coast too** (1 Jan 2027). The person, with reports #494 and #495 from the preview: *"how the shore seems to be coming in at an odd angle against the shore line"*. They were right, and the sums were too. This beach lies behind the island. By the least time from the open sea its waves came round the island's end and then ran along it, and over a flat shelf
they had nothing left to turn in: 31° to 49° off straight up the beach at the reports' hour, by the wave and how far out, and the crests stood out from it like the comb's teeth of before. What was wrong is the sea: a real lee shore is not reached by the trades' swell alone, but by the long swell of other storms, which comes from the open side. So by land the waves now start from a line 450 m off the shore (`ARR.home`), with a fifth of their own way left in them
(`ARR.slant`), and the time is counted again from there. They come in square on any coast, and bend round a bar. Their strength is still what gets here by the open sea's own way, so a lee stays a lee. At the reports' beach and hour, high water, the four waves now run at 14° to 21° to straight up it; at low water, where the edge is ragged, at 26° to 34° (29° to 57° before); on the test's coasts at 8° to 10°.

- *The time from the shore alone, without a line,* was tried first: it is square to within 3°, and it closed on a sandbar from all sides at once, a white ring drawing in. A bar has to be met from one side, so the line is only from land of some size (`ARR.isle`).
- *Crests and distance.* The line was eight crests off at first. Over the flat shelf that was 180 m, inside the bar the person stood on; it is in metres now.
- *Behind a bar* the waves that come round its ends run along it. A wave that runs along a shore loses to it what it has, so within 90 m of land its strength goes by its angle to it (`ARR.graze`), and a wave that is next to nothing carries no foam.
- *The gale's streaks* (found beside it, in the same view a day later). A gale's streaks of foam (v11.383) lie along the wind, which here blows off the beach: a second comb. They need a rough sea to come from, as the short waves do, and go by the same share behind land now.
- Past the line, and past 420 m from the player, the sea goes over to the plane waves as before. In a sound or a bay that fills the map there is no line, and the waves come from the map's edge as they did.

**This coast is a lee.** The trades' swell goes to about 200°, and the land lies up-wave. So with the map on, the sea at the person's spot is much calmer: the long waves at 0.40 of what they were, the short at 0.20. That is a change of the place, not only of its look.

**Tried and changed.** *The light.* At first the wave's place was moved and its slope was not: the water came in to the beach and shone as if it did not, and from above it was a net of lozenges. The offsets' slopes are in the map now, and the test holds the light to the drawn water's own slope. *The coarse map read in straight pieces* at the fine one's
edge sent a crease down the wave's path every 36 m; it is read by a curve. *A 32-bit texture* needs its own reading between points; half floats with the whole 32s kept apart do as well, and the card reads them. *Two sines a wave*, the plane sea's and the turned one's, blended where the map ends: every shader paid for both everywhere, map or no map. A share of each is one sine of another height and place, worked out once a point. *Every sum reading the maps for itself.* It was safe, and it stood fifteen times in the surface's vertices: a program pays for what is written in it where a renderer runs both sides of an if, map or no map. The program reads now, once, at the point it is about to ask the sea of (`ARR_AT`, scene.js); a new asker of `waveH`, `seaReach` or `seaRough` in a shader near the player has to do the same, or it gets the plane sea. *The foam one white from front to back* read as cut paper: the surface makes anything over `FOAM_COV[1]` whole. *A sine hash 42 km out:* the shore's noise (`shNoise`) numbers its cells from the world's middle, and at half a metre a cell the sine is asked of tens of millions, whose turn a card's single floats know to a quarter: the streaks came out as a few dots on a grid. The foam's own noise counts its cells round in 128s, and the test runs it in single floats at that place. *The least depth for the longest wave* is 2 m: slower than that its run up the beach came late faster than the beach rises, and cut off wet places.

**The net seen from above** (asked 31 Dec 2026: two trains crossing, or the short waves with their way lost?). Neither. At five points 80 to 270 m off the person's ledge the four long waves have all wrapped to the same way: the 46 m pair from 191° and 209° to within a degree of each other (242° to 251°), the 29 m with them, the 150 m within 12°. They make lines, not a net. The net is the short waves among themselves:
15, 8.5 and 6 m, going to 221°, 172° and 232°, about the wind's 200° as they always were, at slopes near enough equal (0.015, 0.016, 0.013). With the short waves off it is gone. The open sea has the same three; there it shows as streaks and here as cells, probably because at a fifth of the slope the light takes their sum where it took the steepest alone (not tried). Fewer ways among the short waves in a lee would be a change of the wind sea.

**Not done.** Over 420 m from the player the waves are plane and at full strength, on a lee coast too: from a height the calm water is a disc about the player. The caustics' focus and the plankton's surge go with the plane waves. Waves do not bounce back off a cliff, and where two ways meet behind an island only the first is kept. WebGL1 has no texture to spare and keeps the plane sea.
Seen here and older than this: the gust tile of the ripples (v11.39) has a seam in each octave, straight lines on the calmer water from 500 m up.
