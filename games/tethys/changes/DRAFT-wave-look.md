## v11.NNN — Looking through a wave (30 December 2026)

**Now:** from the trough of a wave the water is water all the way: no pale slab across the wave, no dark band over the horizon, no sharp dark dashes at the foot of the shore. `waterDome` (atmosphere.js), `hzLevel` (horizon.js), `LOW_EYE` and `LOW_FAR` (scene.js, the fog). From any higher eye nothing is changed. WATER.md Part 9.

**Why.** The person, 30 Dec 2026: *"F9 has a bug when you're looking through a wave and see visual bugs"* (report #464), and again in a storm, *"effect is more pronounced"* (#465).

**What it was.** In both the camera is in a trough: in air, but under the tide's level, by half a metre and by nine tenths. Three rules took the tide's level for the water's:

- **The pale slab with torn stripes:** a hole. The water past the last floor steps aside where the line of sight meets the tide over land; from under the tide that point is behind you, so the shoal at your back opened a hole in the sea in front, and the frame's blank colour showed. In the storm's view 3,825 pixels of 921,600 were blank; now none.
- **The flat dark band over the horizon:** the far sea is a disc at the tide's level, and from under it that is a ceiling. It now lies under the eye.
- **The sharp dark slabs and dashes by the shore:** a shallow floor keeps its sand from above, however far off. Through a wave's face it should not, and now goes into the water's colour as the deep floor does.

**Tried and taken out.** The trough's view as clear as the view from under the water: it left a ruler's line across the wave at eye height.

**What it cost.** Nothing in what a frame asks of the GPU: at the storm's spot 189 draws, 1.32M triangles and 52 program changes a frame before and after (`test/gpu.js`), 65 programs as before, none compiled at first sight. Each fogged pixel does about a dozen more sums, no more reads of a texture and no branch; that is too small to count this way and its time was not measured.

**Checked:** `test/horizon.js` has three new checks, each failing with its fix taken out; `sea`, `seahue`, `flatten_unit` on both tiers, `horizon.js` on the high (on the low it has four older failures, the same without this change), `flatten`, `block`, `types`, `lint`, and `horizon_page` at eyes of 0.8 and 1.0 m. Two ordinary views, 3.5 and 5.5 m up, are the same to the pixel before and after. The pictures looked at: both reports' spots over a wave's passing, and each in first person another way.

**Left as it was.** When a wave goes over the eye, the far floor comes clear at once: hidden by the broken surface from the air, seen from below. The large pale facets close to the eye are the sea's own triangles.

**Unseen, ask in this order:** the storm's spot in motion, `at(-19439,-0.3,8748,-2.9,-0.11,64.107)`, and whether anything still flashes in the waves as they pass; the calm one, `at(-19628,-1.1,8568,-1.82,0.04,38.52)`, along the foot of the shore; the jump as the water goes over the eye, and whether it is too much.
