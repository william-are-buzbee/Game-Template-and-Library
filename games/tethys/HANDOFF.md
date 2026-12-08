# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.294 (7 Dec 2026): the ground's age** (LAND.md "The ground's age", its step 2; world.js `FI.age`, `AGE`, `flowAge`, `AGE_D`, `AGE_C`,
`woodAt`; region.js `L.ag`; chunks.js `terrainColor`; far.js `woodImpGen`; test/age.js). sample()'s tenth field is log₁₀ of the years the surface has
stood: an active shield a mosaic of flows (m168: 12% of its land under 100 yr, 61% 1–10 kyr, 23% 10–100 kyr, near Hawai'i Island's), its caldera and
rift arms decades, a post-shield's flanks 10–160 kyr, an old island's planezes Myr and its valleys and slide scars younger. Development (the age a
slope holds + the rain's term) lays Earth's sequence on it: black lava, crusts (patina, lichen, moss by the rain), turf, the forest's cover and height,
red clay and stunted canopies on leached ground, bogs on old flat wet ground. The flows' seams are uneven and lobed (the summit drew a sunburst,
then even spokes, before). Cost: `sample()` ×1.14–1.20 on the land-heavy window, the cells, the load and the frame within noise. A carcass fall's
array was nine wide (fixed). `hover()` in the console holds the player in the air. **Ask:** the windward's last flows black through the forest (`tp(-8995,6204,200)`); the summit's flows, spokes or not
(`tp(-17000,-16500,80)`); crusts underfoot; the old islands' stunted planezes and tall valleys; the lee coast's fewer trees.

**v11.293 (7 Dec 2026): the land's plants, and the forest's zones** (LAND.md, new; world.js `WOOD_Z`, `woodAt`; scene.js `WOOD_DEC`; horizon.js;
chunks.js `woodPick`; test/zones.js). Discussed with the person: Earth's record of plants on land, and what Tethys's continents and the 3 Dec rule
make of it. Their answers (TETHYS.md, LAND.md): **flyers exist** (from the continents; flying hingeshells and ringmouths their leanings); **the land's
plants are colonists** from ~470 Myr of land life on the continents, radiated through the archipelago, each saying of the continent only its grade
and how it crossed, so a continent designed later contradicts none; the order Claude's, the zones first. LAND.md replaces TAXA's stages 5–6 and holds
eight proposed lines, a land grammar, the zones and the build order (next: the ground's age as a field, and the sequence on it). Built: the roof
and the trees take each zone's colour — dry, the cloud forest's moss, the hairs over the inversion — the canopy as three bytes in `aWood.w`; the
lee's fire in 28% oxygen found to be a holdover (the lee's cover waits for the dry forest's species). **Ask:** the cloud band and the grey over the
inversion from the air over m168; LAND.md's Open list (names, the platewood's and the tidewood's rebuilds).

**v11.292 (7 Dec 2026): the shade, the sun, the calm, the stripes** (GLOBE.md §11.4, the person's four; world.js `CLD_DIFF`, `SUN_DISC`,
`SEA_WARP`, `seaWarp`; clouds.js `cloudC`, `cloudKs`; scene.js `swGLSL`, `skyRefl`, `MIST_L`; atmosphere.js the dome). A cloud's shadow is lit by
the light the cloud scatters through itself (the diffuse keeps 1 − 0.75·c, the beam 1 − 0.85·c): on screen 0.155 → 0.21 of the sunlit ground. The sun's
disc goes on after the tone curve, white by day and the beam's orange in the last degree, in a golden aureole. A calm's mirror carries the haze along
the reflected ray. The stripes from height were the 15 m wave's infinite crests: the wind sea is short-crested now (read at a slowly warped point,
the physics' `waveH` too). The person's standing word: *"always physical option"* (CLAUDE.md). `waveH` ×1.11 a call; the GPU proxy ×0.94–0.99; the CPU's side of drawing over
open water read ×1.06–1.58 in four runs (unsynced, both ways elsewhere: unconfirmed). **Ask:** the sea from a height in the evening (stripes?);
a sunset from the water; cloud shadows on an island from afar (still a dalmatian?); a calm toward a low sun.

**v11.291 (7 Dec 2026): the sea's lines** (GLOBE.md §11.2.1; scene.js `seaRough`, `ripVar`, `upDn`, `seaUnder`; atmosphere.js the surface's
top; horizon.js `HZ_SEA_MAT`). The person on v11.289, with two pictures from a swimmer's eye: *"a line where it clearly changes and another white
looking line as well."* Three lines, three faults. The white line over the deep sea: the waves' roughness summed a² for (ak)², the far sea five
times too rough. A pale row by the sea line: the sky through the translucent surface where the water dome steps aside behind it. A lighter band
under the horizon and a darker line over it, over the shallows most: the Fresnel at grazing a calm's near the eye and a rough sea's past the drawn
waves; it now takes all the slopes, drawn or not. And the far column is the water there, not the open ocean's one colour. Each profile now runs
evenly to the horizon; toward a low sun the road narrows to the sun. From a swimmer's eye the near water is ~7% darker. Shaders only: at the 80 m view the far sea's draw is ×1.46 (13 ms of a frame that is the same), over open sea the frame ×0.88. **Ask:** the
lagoon and the deep sea from a swimmer's eye under cloud (are the lines gone?); the road toward a low sun; the near water from the surface (darker:
too dark?).

**v11.290 (7 Dec 2026): the trees to the roof** (GLOBE.md §11.3, the person's order 1–2–3, the last; far.js `farPlatewoodGeo`, `woodImpGen`,
`woodPack`; chunks.js `woodPick`; scene.js `woodK`, `WOOD_FILL`, `WOOD_RISE`, `WOOD_LOD`, `MATWDF`; test/woodfar.js, new). The platewood stopped at
the near cells' edge, 450 m, where the shell rose to a smooth green roof. Now the real tree to 220 m, a 21-triangle copy on its pool to 450, the far
regions' 13-triangle copies to ~1.3 km, where they sink into the roof; the shell rises to 0.6 of the canopy over 300–450 m (the crowns' mass, hiding
the copies' trunks), the rest at 0.65–0.85 of the far plane. A tree's size, turn, variant and tint are its try's hash, so the copies are the trees
(4,841 of 4,842): every platewood moved once (the same forest, other trees). Inside the wood ×2.7 the trees in sight and ×1.30 the triangles, the
frame ×1.09 in the software proxy; elsewhere within ×1.05. **Ask:** from a height over the wood, is the 450 m line gone, and does the roof at ~1.3 km
read as the forest's top; walking, any pop at 220 m or 450 m; the frame rate in the wood.

## Open

- **The plan** (analysis_project.md, the person's order, 20 Nov 2026): 1 the recorder (v11.191), 2 the docs (v11.192) and 3 the type checker (v11.193)
  done; 4 the flora's far copies built (v11.194) and struck (v11.201), and the tier that follows the machine (v11.199, the person's call); 7 a fixed step and seeded sim done
  (v11.209, v11.210); 6 three.js: the spike scoped it (4–6 days, analysis_project.md §6), v11.215 did the loading and the fixes that work on both
  versions, the rest after the tower's F8 (the person, 22 Nov); 5 the cells in workers: judged low value against the world cache (v11.214), not
  started; one door and its key end to end at any point.
- **Reports** (`node test/report.js --search`): #137 and #138, a work tower `20e1` (Intel UHD 730): high tier 82 ms a frame, the GPU 84 ms (main
  pass 75), 3.9M triangles; `#low` 33 ms, the GPU 35, 1.6M triangles — the GPU fell with the triangles (×0.41 against ×0.40), not the pixels (×0.81).
  They are step 4's before. The desktop tier is `high` on that chip; the boot under `#low` had a 7.4 s menu frame the recorder does not itemise.
  #141–#144, the home machine `kasd` (Brave hides the card), v11.194: 120 fps, the GPU 7.8–8.8 ms of 8.3; its freezes were the save store's read
  (v11.195) and write (v11.196), and the collector (200–325 ms every minute or two; the heap 1.5 GB in play, 2.9 GB at the list's reads — the old
  list held every slot whole). #144 is `#lod` at another place and size than #143, so no pair yet: one more without `#lod` at tp(-8479,5431,-11)
  in the same window settles it on that card (the work tower's pair still decides).
- **The person's open lists**, each in its doc: TETHYS.md's Open (first); LAND.md's Open (the lines' names, the platewood's and the tidewood's rebuilds, the flyers' bodies, fruit colours); analysis_loading.md §4 (the loading page's look, one wait or two, a cache in the browser);
  analysis_fog.md (its questions); BIOLUM.md §7; WATER.md Part 5 (light across the line, an audit, nothing built); DEEP.md §11 (the
  constructors' place); analysis_archipelago.md §8.4; DIRECTION.md's Open list; LINEAGE.md §11 and §7c.4; SEAFLOOR.md §6; PIXEL.md (ready to build).
