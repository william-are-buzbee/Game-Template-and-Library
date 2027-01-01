# BACKLOG.md — the person's list, sorted

The person's list of 22 Dec 2026, in their words (*italic*), with what the code says about each and the order proposed. Nothing here is built
until its version says so in CHANGELOG.md; strike an item when it ships. Older: `IDEAS.txt`; what waits on the person: HANDOFF.md's Open.

**How it is worked:** one stream of versions, batched by area; a change that can cost frames alone in its pull request. Studies (looking, comparing, no
code) can run beside a build.

## A. Bugs and seams seen from the air

1. **Shipped, v11.373. Broken small islands.** *"Small island pieces show visual bugs at the furthest level of detail … seems like the islands are smaller than the smallest
   unit of the furthest LOD … you see some weird combo of missing land, water and the reflection from the sun … important to have relatively clear
   looking land if we're playing as flying animals"*. The reading was right: 80 of 110 pieces of land under 300 m across had no point on dry ground. The far land (horizon.js) is one height sample every `Q.hz` metres,
   100 on high and 200 on low, joined by triangles. An islet narrower than that falls between samples, or keeps one corner above the sea.
2. **Shipped, v11.373** (the shore finer and its bands and the ground's grain by the pixel; the soft edges between two grounds are left). **The far land's look.** *"Furthest land LOD looks eerily similar to google maps … Things like the tide lines might be useful as their own LOD … We might also just
   have to increase the polygon count"*. The same cause as 1, so the same version. Proposed: finer triangles only where they show (the shoreline and small islands, near before far), and
   the shore's line drawn per pixel from a height map, not from the triangles' edges. Not a finer grid everywhere: halving the step is four times the triangles and the samples at load.
3. **Shipped, v11.375. Bands over the clouds.** *"passing through somewhere from 500 to 1000m shows a band or two that passes over the clouds and changes their shape subtly, but it is
   clear to see"*. Outside a cloud it was the march's long steps on the rays near level: a strip at the eye's own height with the lumps lost, going up the clouds as the eye did. Inside one, the mist's sheets came round again every 120 m of height.
4. **Shipped, v11.375. The sea's texture tiles.** *"looks fantastic at night close up, but at different heights while flying, can look like tiling."* It was the swell, straight waves crossing in a net, from 400 m to 3 km.
5. ~~**The sun's glare has a dull middle**~~ (v11.386).
- ~~**A6. A flat blue disc ahead of the camera in the dark water**~~ (v11.391): the player's own light.
- ~~**A7. One long frame a game**~~ (v11.381).
- ~~**A8. A circle round you, and flicker, zoomed out in the world from above**~~ (v11.392; 25 Dec 2026): the clouds' kept last frame.

## B. Creative mode (built, v11.376: src/creative.js)

*"Consider F12 console commands as real, in-game toggle buttons"*; *"Fly button to let you press space/c to move around"*; *"Teleport button opens the map and lets you TP … otherwise
map does not TP you at all"*; *"hit bottom, water line, clouds … or type in a metric value"*; *"Spawn button, so you click it and a list comes up (could use the headshots from the creature creator)"*;
*"Allows you to change your character through a similar method"*; *"a fully functional debug AND player friendly mode for goofing off"*.
Most of the parts exist as console commands (`tp`, `hover`, `at`, `skip`) or screens (the map, the founder's pick); this is a panel over them, plus spawning by hand. To v11.375 a click on the map always teleported.
**Decided 22 Dec 2026:** a switch in any game, not a mode chosen at the start (*"Creative as switch yes"*); it marks the save as creative for good.

## C. The world from above (built, v11.379: src/above.js)

*"world map being a realtime, low-poly zoomout of the actual gameworld"*; *"fast travel that zooms out to the same thing"*; *"view-only tool, where you can select which creature you'd like to begin inhabitting"*;
*"tool for better camera shots, as in, tethys home screen might be underwater, might be in a forest, might be a sunset, might be a 500m or a 3000m view"*.
**Decided 22 Dec 2026:** the `n` map stays beside the live view (*"keep both maps yes"*). Fast travel *"is creative version of tp. And it should move you across the world so you don't get a black screen and maintain immersion"*:
the camera crosses the world, no cut to black.

One camera, four uses: the live map, the way to travel, choosing the animal (creative mode), and the home screen's shots (with B, v11.377).
**Decided 23 Dec 2026** (v11.380): `v` is the real map, *"clicking always moves your guy to where you're going (by default)"*, by a way drawn and then `go`, the animal picked up from where it is, and no card asking which animal to be; new games start as they did (*"for now our player starts remain the same"*); it is of use in creative mode only.

## D. Studies: look, compare with Earth, discuss; nothing built before the person answers

1. **Sunsets and the twilight band.** From sea level, 500 m and 2500 m, with the band and without, beside photographs; then the ideas, the cheap ones first.
2. **The milky sea at night, and brightness through the day and night.** *"Check for any quick or sudden changes in brightness"*: measured over a whole day, above and below the water. The milky sea against
   what is known of Earth's, from above and under it; then the ideas.

**Done 22 Dec 2026: STUDY-LIGHT.md**, and built the same day (v11.374; the person: *"Go right ahead and build the milky sea/dusk sunset"*). Left there as ideas: black wakes in the milk, light from below, the far mountains' last light, rays opposite the sun.
3. **Shipped, v11.374. The clouds' shadows.** *"At times I wonder if the shadows under the clouds aren't being rendered darker than they should."* They were: 0.45 of the sunlit on screen, a sixth of the light; now 0.60, a third (world.js `CLD_DIFF`).

## E. Loading, the title and the picker (the person, 24 Dec 2026)

*"making the game as easy to run as possible"*; *"I think we could be smarter about how much we throw that around"* (the renderings of the world).

1. **Built, v11.388:** the hole in the first frames; the title where you last were or died; the tilde bar.
2. **Built, v11.390: the picker.** One real place: the swimmers under water, up through the surface for the flyer, a real islet for the walker (24 Dec 2026: *"it stays in the same general shot or area, you just move up for the bird and drop back down for
   sea animals"*). v11.389's animals in empty water came first (*"yes that's a great idea for the character select. Go for it"*), and what it built behind them stays.
   **Decided 25 Dec 2026, built as v11.393: every new game starts there** (*"completely agree about making it all one place"*), with no cut; a random start is a word beside begin. And the swimmers are by the islet too, not 3 km off (*"the whole idea of the fish teleporting to that place has gotta go … move the camera a bit, or turn it"*).
3. **Low by default?** The person's picture says `low`, the GPU at 12 ms: a report (F9) would say why.

## F. Basalt (the person, 31 Dec 2026)

1. **Built, v11.NNN: the column coast** (ROCKS.md "Built: the column coast"). *"Can we discuss making basalt on land and also underwater? These images are a good showcase. I would also look into other games that use basalt pillars like this. Open to your thoughts."* Offered: one place, from grass to seabed, in a valley that lava filled and the sea has cut open. Asked: one place or two, and whether columns 3 to 4 m thick, fatter than Earth's, would do.
   **Answered 31 Dec 2026:** *"As a response to the basalt questions, its whatever makes the most sense plausibly and believably. After that, we would do something that visually reads well and that grass to seabed sounds cool. Thicker columns work just fine."* So one place; the cause first, then how it reads; thick columns.
   **On its twenty pictures, 1 Jan 2027:** *"so would these basalt structures be common? Would they trace down just where the lava cooled, or would it be in many places? I would imagine it would be in quite a few places both above and underwater. Open to your thoughts on that, impressive first pass. Clearly it can be done, great work."*
   Answered: many places, each with its cause. Columns are where lava stood deep and cooled slowly (a filled valley, an old crater, a lava lake); a thin flow is rough rock. So they show where the sea or a river has since cut into such a pool: sea cliffs, valley walls, and drowned ones from when the sea was lower. A great one like this is rare; small outcrops are common.
   Next: the person walks this one; then it is spread by that rule, with the kinds it gives (a wall in a valley's side, a small outcrop, a drowned wall, a hillside of bent columns, an arch). `CC.places` puts down copies of one plan and is not enough for it.

## Already in hand (HANDOFF.md)

~~The flyer's body and animation~~ (FLIGHT.md; v11.378); ~~the storms, waves and whirlpools~~ (the waves and the gale v11.383, the lightning v11.384, the whirlpools and the spout that throws v11.385); ~~the rain, *"a perfect circle in the map"*~~ (v11.382).

## The order (agreed 22 Dec 2026)

1. ~~A1 and A2, one version~~ (v11.373). Beside it, both studies (D), built as v11.374.
2. ~~A3 and A4~~ (v11.375).
3. ~~B, with the free camera and the home screen's shots~~ (v11.376); the title turns through five of its own (decided 23 Dec 2026, *"It should indeed rotate"*; v11.377).
4. ~~The flyer's body.~~ (v11.378)
5. C, then the weather.
