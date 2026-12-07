# HANDOFF — tethys

Where things stand: the latest versions, what to ask the person, what is open. Current state only — every version's whole story is its
CHANGELOG entry, and this file as it stood to v11.191 (220 versions back to v11.18, with the old dated notes) is `archive/HANDOFF-to-v11.191.md`.
Add the new version's paragraph at the top; take out what is no longer true; keep the five latest.

**v11.291 (7 Dec 2026): the sea's lines** (GLOBE.md §11.2.1; scene.js `seaRough`, `ripVar`, `upDn`, `seaUnder`; atmosphere.js the surface's
top; horizon.js `HZ_SEA_MAT`). The person on v11.289, with two pictures from a swimmer's eye: *"a line where it clearly changes and another white
looking line as well."* Three lines, three faults. The white line over the deep sea: the waves' roughness summed a² for (ak)², the far sea five
times too rough. A pale row by the sea line: the sky through the translucent surface where the water dome steps aside behind it. A lighter band
under the horizon and a darker line over it, over the shallows most: the Fresnel at grazing a calm's near the eye and a rough sea's past the drawn
waves; it now takes all the slopes, drawn or not. And the far column is the water there, not the open ocean's one colour. Each profile now runs
evenly to the horizon; toward a low sun the road narrows to the sun. From a swimmer's eye the near water is ~7% darker. Shaders only: at the 80 m view the far sea's draw is ×1.46 (13 ms of a frame that is the same), over open sea the frame ×0.88. **Ask:** the
lagoon and the deep sea from a swimmer's eye under cloud (are the lines gone?); the road toward a low sun; the near water from the surface (darker:
too dark?).

**v11.289 (7 Dec 2026): one sea** (GLOBE.md §11.2, the person's order 1–2–3; scene.js `SEA_RGH`, `seaRough`, `ripVar`, `seaGk`, `seaCol`;
atmosphere.js the surface's top; horizon.js `HZ_SEA_MAT`; test/horizon_page.js). The near water ended at the far plane in a square line, and past it
the sea was a flat mirror with no glitter and no cloud. Now the slopes too small to draw go on as roughness (the glint's lobe with Smith's masking,
the mirrored ray, the Fresnel), the surface's last stretch goes over to the far sea's column, and the far sea is the surface's rule by hand with each
point's cloud: one sea to the horizon, the road of glitter toward a low sun running to it. Over open sea the frame is ×1.14 in the software proxy
(the surface ×1.20); elsewhere nothing moved. **Ask:** the line on the water from the shore and a height; the road toward a low sun; the sea by
the horizon from a swimmer's eye (darker now); the frame rate over open sea. Next: 3 the trees in the middle distance (GLOBE.md §11).

**v11.288 (7 Dec 2026): one light for every distance** (GLOBE.md §11, the person's order 1–2–3; horizon.js `HZ_LIT`, `hzLight`; clouds.js
`cloudK`; scene.js `LIGHT_CLD_LIT`; test/horizon.js). The land past the far plane was lit by a copy of its own, tuned at noon, never clouded and
black under the moon. It now takes the world's key (the sun, or the moon at night) and fill each frame, and each point its own cloud; the clouds'
shadow on every direct light is one rule (`cloudK`: the point's beam over the player's), so from under a cloud the near land in a gap is in full
sun, and nothing over the deck (1,550 m) is shaded by it. The far land's light is ×1.67 its draw at the 80 m view in the software proxy, the frame ×1.10; under water nothing moved. **Ask:** a broken sky from a summit by day and by moonlight (is the far
plane's line gone?); the near land in a gap while you stand under a cloud; the frame rate where the far land fills the view.

**v11.287 (6 Dec 2026): the map coloured by height** (worldmap.js `WMAP_BANDS`, `WMAP_SUN`; test/mapdraw.js, test/map.js). The person
asked whether the pictures' colouring could be in the game: the map (`n`) now has their ramp (sand, green lowland, brown, pale summits; the sea
pale to dark blue) and their north-west light, so a shield reads as a mountain, not a brown slab. A map convention, not the land's cover.
Costs nothing in play. **Ask:** the map at a few zooms; the 3D land's colour is a separate question (vegetation), the person's.

**v11.286 (6 Dec 2026): m122 back as the model makes it** (TETHYS.md, Decided 6 Dec 3; region.js `REGION_K.strike` gone; test/places.js
rescanned). The person: *"add the island back as how the generator would've added it."* v11.244's strike by hand is gone with its knob: seed 32's
m122 is a high island of 1,029 m, 46 km east-south-east of the stage, its barrier 12.4 km out, no collapse drawn. Its load sinks the plate within ~120 km
(m168 29 m lower, 2,834 m; the east's summits within it 2–48 m), the saddle it shares with m168 lifts the floor between them, and six seamounts moved to it
from the world's edges. The stage moved to (2006, 1654), and every test place with it (each line says what it was); four tests' places or
bounds moved with the ground, each saying why (CHANGELOG). The bench places followed (the open water 17 km off m122, the shore and canopy at the
flats; test/frames.js reads the forest from test/places.js, where it had the old one's numbers). The code costs nothing; each tree at
its own places the cells, `sample()` and the creatures' frame are the same, and the stage from the surface asks 539 draws against 180 (a
stalk shallows, half the frame under water, 137 creatures in sight against 77). **Ask:** m122 and m109 as a pair on the map (TETHYS.md Open 2); a new game's start at the moved stage.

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
- **The person's open lists**, each in its doc: TETHYS.md's Open (first); analysis_loading.md §4 (the loading page's look, one wait or two, a cache in the browser);
  analysis_fog.md (its questions); BIOLUM.md §7; WATER.md Part 5 (light across the line, an audit, nothing built); DEEP.md §11 (the
  constructors' place); analysis_archipelago.md §8.4; DIRECTION.md's Open list; LINEAGE.md §11 and §7c.4; SEAFLOOR.md §6; PIXEL.md (ready to build).
