## v11.NNN — The horizon through a wave, in a gale (31 December 2026)

**Now:** a wave that stands to your eye's height hides what is behind it, whatever your height over the tide: no pale line across it at the horizon's height, no dark strip of shore under that line, one colour above it and below. One rule in the sea's surface, `WFACE` (atmosphere.js). It also does what v11.468 did in the fog for #464 and #465, so that part is gone from scene.js. WATER.md Part 9.

**Why.** The person, 31 Dec 2026, having played v11.468: *"it looks like it's fixed- just a small issue with the white horizon showing through during a gale"* (report #469).

**What it was.**

- **The pale line.** The surface lets through what is behind it. Above the horizon's height it was already opaque; under it one saw past the wave, and what is there is palest just at the horizon: the haze at the far shore's foot, the far water. So the wave had a pale edge ruled across it, another shade above than below.
- **The dark strip at the left** was the shore's own shoal, seen through the wave.
- **Why v11.468 missed it.** It asked whether the eye was under the tide's level. In a gale the eye can be a metre over the tide and still under the crests. The rule now asks how far up toward the eye the water stands where the line of sight goes in.

**Not a hole: the pale grey patches along the crest's top.** That is the gale's foam, lit by an overcast sky and so nearly the sky's colour. With the foam switched off they go, and the crest is whole. Left as it is; if these are what the person meant by the white horizon, the foam's colour is the next thing to change.

**What it cost.** Nothing in what a frame asks of the GPU: at the report's spot 244 draws, 1.74M triangles and 58 program changes a frame before and after (`test/gpu.js`), 65 programs, none compiled at first sight. By the pixel: v11.468's dozen sums come off everything in fog, and about as many go on the sea's surface alone; where a wave's face stands at level the surface also works out the water's colour, four texture reads, which it did before only from the horizon up and far off. Its time was not measured.

**Checked:** `test/horizon.js` has two new checks, by the shader's own line; both fail on v11.468 and pass now. `sea` and `seahue` on both tiers, `block`, `types`, `lint`, `flatten --check`, `check:quick`, the build; `horizon` on the low tier has the four older failures it had before v11.468. Looked at: the report's spot with the rule in and out, one frame, clouds and rain on, and with the foam off; #464's and #465's spots, two ways each. From higher eyes one frame with the rule in and out differs in 0.2% of the pixels (3.5 m up, the trades), 1% (5.5 m, the storm) and 0.03% (18 m, the gale), by 34 of 255 at most: crests that do stand toward the eye.

**Left as it was.** When a wave goes over the eye the far floor comes clear at once, as before. Over a flat sea, from a metre or two up, the shoal at a shore's foot still stands dark past bluer water.

**Unseen, ask in this order:** the gale in motion at `at(-18667,2.3,9664,-1.94,-0.13,64.9)`, waiting for a crest that stands over the horizon: is the line gone; are the grey patches on the crests foam to the eye, or do they still read as sky; then the first two spots again, `at(-19439,-0.3,8748,-2.9,-0.11,64.107)` and `at(-19628,-1.1,8568,-1.82,0.04,38.52)`.
