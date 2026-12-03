# parked/ — code kept, not in the game

Nothing here is loaded, built or type-checked: `src/order.txt` and `tsconfig.json` know only `src/`. Each file is code that worked and that the
person chose to keep for later without it in the game, whole, as it stood when it was parked. To bring one back, wire it as below, and
measure it (`perf` skill) — each was measured where it stood, not in the world that will take it.

The person (3 Dec 2026), as the island stopped being fixed and its generation moved to another chat: *"I enjoy the blend effect and think the
volume is an interesting direction we could utilize. So let's leave those effects intact, but not implemented or accessible in-game."*
The rock work they came from (the wall, the terraces' plates, the diorama) was scrapped: its story is CHANGELOG v11.270–v11.277 and
`archive/ROCK.md`.

## blend.js — the contact blend (v11.274)

Near the ground, a rock takes the drawn ground's colour (per pixel) and normal (per vertex), so it sits in a skirt of the floor rather than on a
seam. The loaded cells' terrain as drawn (each cell's 49×49 heights and vertex colours) goes into a 392×392 float texture, 8×8 cells, a cell's
block at its index mod 8. Only rocks standing ~1 m proud or more, and not on their up-turned faces (the flat stones set in the sand keep their
own look: the person liked those). WebGL2 only. `archive/ROCK.md` "The contact".

**Wiring** (as it was in v11.274–v11.276):
- the file's body goes in `src/scene.js` after `MATROCKF` (it calls `groundBlend` on MATROCK, MATROCKF, MATROCKB; it needs `GL2`, `addTint`'s
  `customProgramCacheKey`, and the fog chunk's `vFogPos`);
- `src/chunks.js` `genChunk`: `finishGrid(ch);yield* buildTerrain(ch);gmPut(ch,false);yield;` — and `unloadChunk` starts with `gmPut(ch,true);`;
- `GBU.value` 0/1 turns it off and on (the diorama's b key).

**Cost, measured then** (software WebGL, a proxy; v11.274 against v11.273): the rock's own draws ×1.13–1.38, the whole frame ×0.99–1.01; 2.4 MB of
texture; a 49×49 upload a cell load. A first version that read the map at every pixel cost the frame ×1.12.

## volume.js — the volume (v11.275)

The ground and the rock over one cell as one surface: a signed distance field (the ground's, each rock a rounded box or an ellipsoid from its own
matrix, a structure its collision lumps), joined by a smooth min so the sand banks against a rock in a fillet, meshed by surface nets at 1 m,
coloured by how much of each the min took. Built over frames (12 ms a frame), it hid what it replaced. `archive/ROCK.md` "The volume".

**Wiring** (as it was): it lived in the rock diorama (`src/diorama.js`, struck in v11.277) — `volOn` read the diorama's centre `DIO_T`, `volStep`
ran in `dioFrame`, the v key called `volOn`/`volOff`, and `dioPlace` called `volOff`. It reads `wallsGen` (far.js, struck with the terraces' plates),
`rocksGen` and `bigsGen`. Drawn only: the collision stayed the game's.

**Cost, measured then:** ×4–8 the triangles of what it replaced (240,426 for 56,406 at the scarp), ~1 s a cell on one thread. As the game's ground
near the player it would need a mesh fine only near rock, a worker, the collision from the same field, a seam with the far layer, and a rock kit
made for it.
