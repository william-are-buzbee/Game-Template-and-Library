## v11.NNN — The view from above starts close (1 January 2027)

**Now:** `v` rises to 60 m over the animal and stops there, with the animal, the reef and everything else near it still drawn. The wheel goes from 12 to 600 m; one turn more and the eye goes on up to the map, as high as it was last left. Coming in, the map stops at its least (2.3 km), and one turn more over the animal comes down to the close level. A rule at the right edge says which of the two it is and how high; a click on it goes to the other. above.js `ABV_K.near`, `over`, `abvOpen`, `abvTie`, `abvZoom`, `abvScale`.

**Why.** The person, 1 Jan 2027: *"Implement the world map overhaul -Add a higher resolution layer so that when you press V, your character and the world in general is still rendered -Only upon wheeling up after that do you go to the higher level zoom -There could be a small visual that shows if youre in zoomed out mode or not, but it would let you see things clearer."*

**What it was.** `v` went straight to 42 km and never came under 2.3 km. The fine ground stands only round the animal, so the near world was left out from there altogether.

**How.**
- Close, the eye's height is over the animal, in the water or the air, and no longer over the land. The view goes with it as it drifts, and can be pulled off it by 0.6 of the height and 15 m (`tie`), since the near world is built round the animal alone.
- Over an animal deeper than 20 m the view opens under the surface, no more than 40 m over it: from the air there is only sea to see.
- A hard turn of the wheel stops at the end of a level. Only once the eye has come there does another go on.
- In first person the body is hidden; from above it is drawn (`abvGhost`).
- The ring that marks the animal fades where the animal itself is large enough to see (`ring`).

- The far ground's shore (horizon.js, v11.373's fine quads) is halved along whichever line is nearer level. Halved all one way, a beach that ran the other way was saw-toothed on the map.

**What it costs.** In the first bay, a frame: in play 196 draws and 1.26 M triangles; close, at 60 m, 182 and 1.42 M; at 600 m 437 and 1.87 M, which is what a flyer there has. The map as before, 25 draws.

**Not done here.** The white squares in the shallows of the east are real land, drawn right: an atoll's islets, 20 to 60 m across, that stand a metre or two out of a tide of 4. world.js set them at +2 to +6 m when the tides were smaller. They want to be what a real atoll has, long wooded islets heaped up by storms above the highest tide: a change of its own.
