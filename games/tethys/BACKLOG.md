# BACKLOG.md — the person's list, sorted

The person's list of 22 Dec 2026 (A to E), their two of 31 Dec 2026 (F, G) and their ranked one of 1 Jan 2027 (I, which comes first), in their words (*italic*), with what the code says about each and the order proposed. Nothing here is built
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

## F. The list of 31 Dec 2026: the map, storms, animals

**Decided 31 Dec 2026.** Animals first: *"1. Yes please. go ahead with 1 and 2."* (sleepers lie level and strikes are clean; then somewhere to go: herds graze and move on, homes move with the tide and the dusk). The eyes: *"2. Yes that works because black makes more sense evolutionarily
and makes them less immediately empathetic."* One black, set-in eye for every animal.

1. **Under way: movement.** The sleepers and the strikes, then somewhere to go.
2. **Built, v11.478: the joints.** Nothing hung on nothing.
3. **Under way: the eyes.**
4. **Asked, not answered: slimmer giants.** The largest animals are thicker than anything that long needs to be.
5. **Next after movement: bubbles** trailing a body that splashes or swims hard, and **the map**: a closer level that still shows kelp and coral, and an edge that is weather, a wall of storm cloud.
6. **After the shoreline's waves: true storms**, well off the shores, where the wind has the room to raise them.
7. **Said yes to, on v11.473: large cabbage roses.** *"maybe we should even make some that are larger than that. It's such a cool shape"*. Rare, one standing over a patch of small ones.

In full:

> General Ideas:
> - For the world map, keep what we have completely except add a second level of functionality. Instead of immediately zooming out past the point your player character spawns out of view, we could keep the camera high enough to still see into shallower water, like for kelp or coral. Currently it's too zoomed out to notice that kind of thing in the east. This way you could see more of the immediate area.
> - The map would benefit greatly from some kind of visual border for when you're at the edge of the map. zooming out too far looks odd. Open to your ideas on this one.
> - Particles as you move through water, so when you splash into water it actually creates bubbles or trails of particles
> - Actual storms that crash and roll over, not just high rolling hills but true storms- is this plausible on tethys, the kind of storms that can destroy ships on Earth? If so, how do we build it, and where does this occur? Wouldn't it have to be decently away from shores?
> Animal Thoughts:
> - Go through each of the animals and find the ones with nonsensical geometry- the little blue guys with shells have legs attached to nothing, the arrow has nonsense geometry
> - Animal eyes should not have white sclera, that is a human and dog specific thing.
> - We should go through the look of Tethys animals and then try to scale the animals into believability now. The animals before were a mix of what looked good, what was accurate and what was from a prior version. Some animals could use a believability touch up. Some might need more than that
>   - Things like the eel and ridge's eyes being these big bulbs on the sides of their heads, it looks a little odd and feels innacurate.
>   - The circle of eyes doesn't read right on the eel, because it's a square most likely
>   - Partly, if the animals were made more believable (adaptive, correctly sized body parts mostly) they might feel more like Tethys animals. the bug eyes feel like they're from earth. A more serious tone for the animals is in. Low poly still, but constructed more... realistic?
> - Animals feel awfully inactive, only predators occasionally feel threatening or active
>   - The huge squids with the shells that float are the worst example, they never seem to move fast or threateningly, they provide zero challenge and it's a wonder they catch anything at all
>   - Most animals seem to be sitting there floating around, or laying face down in the dirt on the ground. Maybe that's a sleeping animation? Or a bug?
>   - Predators that hunt you are the best part, even though it's visually quite buggy with the mouth parts/tentacles.
>   - Animals need to MOVE. No animals migrate, no animals are out on a mission, no animals are reading info or following something from the environment. It's a bunch of NPCs that sometimes roam and chase the player in a fun sequence, while others are essentially highly believable props.
>   - It might be believable in the sense that activity is generally this low in nature, but sitting around doesn't exactly provide the excitement after a while, it stays the same. How can we make nature more exciting? Open to your thoughts.

## G. The list of 31 Dec 2026: the world's generation

**Decided 31 Dec 2026: the order waits for the surveys.** *"Animals that move first, but I also think basalt underwater (especially to make the area where the lava flowed down more interesting, assuming that's where the basalt would be) is a great idea too. At one point basalt was made and it looked good
but we benched it. I'm confident basalt will be a cool part of the game. Then grass, sure. But mostly I want our decision made once we have surveyed everything and taken our pictures and compared to the best of our abilities. Especially on the regional areas."*

1. ~~**Two surveys**~~ (looking only; done 31 Dec 2026). The map holds up beside ten real archipelagos; what is missing is the middle size, 5 to 500 m: lava tongues, sand bars, drowned valleys, pits, reef heads. Depth and "inside a ring or not" name the ground right 97% of the time, the island's age hardly speaks. And some 700 km of wall in the shallows that no rule meant.
2. **Basalt**, land and sea. The benched columns are in ROCKS.md ("Tried"), and what to try instead.
3. **Grass as one system**: lone blades, tufts, turf, a brim over a rock's edge, one dial through all of them; moss by the same.
4. **Plants on land**: not stickers, not Earth's trees, the biggest first, room for the flyers; and cheaper.
5. **Marks on walls**: cracks and weathering. Proposed: drawn by the wall itself and cut where deep, not laid on as stickers.
6. **Animals by region**: proposed by the age of the islands, which the world already knows.
7. **Wonders**: proposed from the world's own extremes, pushed further where their cause is, not put down by hand.
8. **The empty east.**

In full:

> World Generation Changes:
> -Look over the world map itself and compare it to similar geographic stretches like chagos, hawaii, seychelles, any archipelago you like. Find out if and where it looks different
> -Do the same thing but for different geographic areas- not just east west, but say, the saddles between islands, the shallow areas in the east, the vast sandy desert looking regions in the east, the thick kelp forests, etc.
>   -After comparing, find the biggest world changes you could make to improve the game's generation and then go geographic region by region
> -A secondary approach in parallel would be surveying the world for absurd, strange, repetitive or geometrically odd structures and asking what generated them/what should go instead.
>
> -The large open and empty areas of the east are a great example of comparison between an Earth location like Chagos and Tethys
>   -Look through all the archipelagos and decide what we are missing- large kelp pockets? changes in elevation? large stony areas? huge vents? what?
>   -Consider what could make multiple KM of similar biome exciting and unique beyond animal encounters or surface conditions (microbes, storms, day/night, etc)
>   -Are these archipelagos just tons of reef and then tons of sand and tons of kelp? like, it's all elevation based? Or are there truly "biomes" as an exception?
>
> -Fauna as location
>   -Although we understandably have the same predators everywhere for the most part (the large squids are in "rocky" areas that don't exist anymore really, but are not threatening at all so their territoriality feels lame), there is no area with unique predators or prey
>   -It would be interesting if different regions had physical reasons (migration is a good one, and others reasons for travel like mating) for different predators
>   -Burrowing predators in sandy environments, predators tailor made for specific coloration/shapes in specific environments
>   -Might be best to look at what environments have been around long enough that animals evolved along side it, vs new environments that have a mess of creatures
>
> -Another consideration are the "wonders of the world" in the sense that, perhaps Tethys itself contains one or a few
>   -Considering large geographic areas, zones, monuments or other landmarks would be huge for the game
>   -Lava vents are a big one, but any special region that is considered like, "THAT reef" or "that one place where there are like 20,000 barnacles?? etc
>   -Doesn't have to be crazy or even yosemite level I mean (not the subnautica 2 world tree or the aurora, nothing like that), just some areas that have distinction and character and real landmark status
>
> -What works
>   -The boundary between sand and stone looks good with our smoothing underwater (stone as in, the same ground as the sand, just textured differently)
>   -Coral looks unbelievably good
>   -Whirlpools and underwater effects are fantastic like that
>   -Kelp looks pretty good, as do most small sea grasses that are individually in sand (kelp could maybe use some love)
>
> -What we could use and work on
>   -Could use some better tools for Tethy's style grasses (this would be handy underwater, especially for areas where sand would become a grassland + sand)
>     -We need to be able to say "top this thing off with grass brim that is a layer on top" but also "just place a thicket of grass inside this sand right here" if that makes sense
>     -Being able to create a tasteful gradient from individual strands of grass poking out of the sand, to progressively thicker until we're at 3d "grass" objects that take over
>     -This will allow us to create gradations in grass texture, quality, height, thickness, and have it sway with the current better as it would be more full
>     -The use of the grass brim is in-case we decide there are multiple types of grass, or places where grass grows so thick that it's crowded for space and is practically pushing itself off rocks
>     -Moss might benefit from a similar system, although placement would be different
>
>   -Could use real Basalt
>     -Tons of morrowind style pictures and just Basalt island pictures online which are truly stunning and will look awesome in-game
>
>   -Could use better trees or foliage on land
>     -Right now the art style is getting cleaner but still needs some work on land, that was our first pass and now it feels like trees are "stickers" on the land instead of pieces of structure
>     -Trees need some unique looking characteristics instead of aping earth too much
>     -Trees need to be less performance intense and also somehow convey a sense of density, space and thickness that isn't conveyed right now
>     -Instead of thinking in terms of "land means trees" we should consider the alien, Tethys like nature of the plants and how they'd grow in unique ways
>     -Perhaps a more shared thicket, or a system where larger trees are built first, then smaller, then larger plants, then smaller, etc.
>     -Doing this will make it easier to house the flyers and figure out where they are going to land, nest, etc.
>
>   -Could maybe use some trick textures (made up term)
>     -on the side of sandy walls, perhaps certain cracks or lines could be drawn to make it look aged or weathered or... etc.
>     -Perhaps texture stickers could be used to add character to certain areas, like a cracked wall or even 3d decals that provides a random touch to the world

## H. Basalt (the person, 31 Dec 2026)

1. **Built, v11.501: the column coast** (ROCKS.md "Built: the column coast"). *"Can we discuss making basalt on land and also underwater? These images are a good showcase. I would also look into other games that use basalt pillars like this. Open to your thoughts."* Offered: one place, from grass to seabed, in a valley that lava filled and the sea has cut open. Asked: one place or two, and whether columns 3 to 4 m thick, fatter than Earth's, would do.
   **Answered 31 Dec 2026:** *"As a response to the basalt questions, its whatever makes the most sense plausibly and believably. After that, we would do something that visually reads well and that grass to seabed sounds cool. Thicker columns work just fine."* So one place; the cause first, then how it reads; thick columns.
   **On its twenty pictures, 1 Jan 2027:** *"so would these basalt structures be common? Would they trace down just where the lava cooled, or would it be in many places? I would imagine it would be in quite a few places both above and underwater. Open to your thoughts on that, impressive first pass. Clearly it can be done, great work."*
   Answered: many places, each with its cause. Columns are where lava stood deep and cooled slowly (a filled valley, an old crater, a lava lake); a thin flow is rough rock. So they show where the sea or a river has since cut into such a pool: sea cliffs, valley walls, and drowned ones from when the sea was lower. A great one like this is rare; small outcrops are common.
   Next: the person walks this one; then it is spread by that rule, with the kinds it gives (a wall in a valley's side, a small outcrop, a drowned wall, a hillside of bent columns, an arch). `CC.places` puts down copies of one plan and is not enough for it.
## I. The ranked list of 1 Jan 2027

In the person's order. What each means in full is in their words below the line; where one has become its own document, that is named.

1. **The arrow: not an Earth squid.** *"change arms to be better at whatever 'job' they have, change spine/bone/structural component from gladius to something unique to Tethys, but adaptive and viable"*. Two sheets of
   options, then picked: the closed-backed one with a recessed face (*"H2 for sure"*). 1.8 m long (*"it seems a bit oversized itself for a small prey hunter"*).
2. **The eel.** *"make it look less like a complete earth rip-off"*; it swims and turns with its whole body (v11.496). Body picked: the slate one.
3. **Every animal believable**, which became every animal drawn again (*"we should do a redesign for every creature in the game"*; *"Redo anything you see"*). BODIES.md has the picks and the sizes (*"That proposed size change looks good to me"*).
   The order: arrow and eel; the shelled ones and the reef's cousin of the arrow; the hingeshells (*"no gimmick"*, nothing that opens); the big ringmouths; the big grazers; the drifters; then the empty niches, the watcher first
   (*"I have a feeling the watcher might be useful then"*). Built: the arrow, the eel, the shelled ones with the gleaner, and all seventeen hingeshells (v11.NNN). Next: the big ringmouths. Mouths need a cutting edge in some clades, filter feeders none; no cartoon; each beside a person and a real animal.
4. **The game's colours, looked over as one.** *"Objects, are they all a correct coherent color pallete? … does the game look coherent relative to Earth given Tethys' conditions? … Do any areas visually stand out … decide if our oceans are too green,
   if our sunsets are too orange"*. Known already: dusk is too orange on the basalt wall; the undersides of roofs go olive.
5. **Vents.** Agreed 1 Jan (*"hot springs make the most sense I agree for visibility. Rust chimneys and gardens down sound awesome. Go right ahead with 1-4"*): hot springs by the shore, rust chimneys, rust gardens, one place of lava under water. No black smokers.
6. **The world map.** *"when you press V, your character and the world in general is still rendered … Only upon wheeling up after that do you go to the higher level zoom"*; something small that says which; the small islands of the east, *"like little white squares"*.
7. **Controls.** *"how that can be made better when it's hard to articulate what is wrong"*: talk first. F9 and one word, at the moment it annoys, is the evidence. The camera that lagged behind every turn was it (v11.502, `steady camera`): *"Wow, controls are a million times better"* (1 Jan), so it stays on. Open: `glide` on for good or not, a mark for where the mouth and the claws point, a click between two bites.
8. **A clock, and the world it tells the time of.** *"a small window into the most upstream factors that we have ignored until now"*: where Tethys is on its planet, its year, its seasons, then the clock on the creative map. PLANET.md and GLOBE.md have a start.

**Ecology asked for with it:** some animals keep out of reefs (the ridge); reef animals in reef colours; a cousin of the arrow *"that can hang out in the reefs scavenging"*.

## J. Vents (the person, 1 Jan 2027)

*"As for the vents discussion, hot springs make the most sense I agree for visibility. Rust chimneys and gardens down sound awesome. Go right ahead with 1-4."*

1. **Built, v11.NNN. Hot springs by the shore** (ROCKS.md, "Built: the hot springs"): one shore, and the rule gives no other.
2. **Built, v11.NNN, one group of five. Rust chimneys** (ROCKS.md, "Built: the rust chimneys"). The other four wait for the person to say go, once they have seen the first; nobody has looked at their ground yet. To spread them is to name them in region.js `RV.at` (volcano, arm), or to drop that list; the rule stands them, by the crack's depth, its age and a slope under 40 degrees:

| | `RV.at` | where | slope |
|---|---|---|---|
| m171, south-south-west: **built** | `['m171',0]` | -15965, 23787 | 33° |
| m171, north-north-east | `['m171',1]` | -14734, 21696 | 20° |
| m165, north-north-east | `['m165',0]` | -54087, 2571 | 12° |
| m165, south-south-west | `['m165',1]` | -55386, 5740 | 15° |
| m168 (the big island), south-south-east | `['m168',0]` | -14390, 10275 | 24° |

3. **Built, v11.NNN, one of them. Rust gardens** (ROCKS.md, "Built: the rust gardens"), down the slope from the first chimneys. Each of the other four groups could have one: name it in region.js `OG.at`. They wait with the chimneys, for the person to say go.
4. **Built, v11.NNN, one of it. Lava under the sea** (ROCKS.md, "Built: lava under the sea"), one place, on m171's west flank. Another is a line in region.js `LU.at`, and the code for a second at once (`LU_S` is one).

## K. Caves, all over the game (the person, 2 January 2027; not begun)

*"we are going to do a cave overhaul at some point that will add caves believably all over the game. So when we do that, we will have a lot of work to do on an underground ecology (that will largely not be explored), starting with the most visible critters like that."*

1. Caves by rule, from what makes them: a tube a lava flow ran out of, a notch the surf cut, limestone the rain dissolved while the sea was lower, the gaps in a fallen reef front. On land and under water.
2. What lives in them, the most visible first. Most of it will never be seen by most players, so it is made in that order and no further than it shows.
3. **The hollow**, a lurker that is a false cave in a reef's wall: small animals look for shelter and it offers some. Its tells: nothing lives round its rim, and no light comes through from behind. Not drawn before the caves are: *"for now I'd rather not do a mockup of that halfway there"*.

## Already in hand (HANDOFF.md)

~~The flyer's body and animation~~ (FLIGHT.md; v11.378); ~~the storms, waves and whirlpools~~ (the waves and the gale v11.383, the lightning v11.384, the whirlpools and the spout that throws v11.385); ~~the rain, *"a perfect circle in the map"*~~ (v11.382).

## The order (agreed 22 Dec 2026)

1. ~~A1 and A2, one version~~ (v11.373). Beside it, both studies (D), built as v11.374.
2. ~~A3 and A4~~ (v11.375).
3. ~~B, with the free camera and the home screen's shots~~ (v11.376); the title turns through five of its own (decided 23 Dec 2026, *"It should indeed rotate"*; v11.377).
4. ~~The flyer's body.~~ (v11.378)
5. C, then the weather.

**From 31 Dec 2026:** F1 to F3 first. Then G, in the order agreed the same day once both surveys were in (the person: *"yes please start on the step 1 fixes you mentioned, keep going on that list until you encounter a question. anything you feel you are unsure about, let me know. Good finds. And I like your idea about the mountain with black lava, and I look forward to it."*):

1. The mistakes: the walls no rule meant (the platform's 3 km lines, the banks' edges, the drowned valleys shut at the mouth), and the lagoons' patch reefs, which one rule paints as sand.
2. Basalt under the water, on the big island's south arm (20 km of lava 16 years old), the best of it in the top 40 m, where there is light to see black rock by.
3. Basalt that stands up: the two headlands' beds, black lava falls down the great cliff (-21048, -4331), columns in one valley a flow has filled.
4. The valleys carried on under the sea to the old low shore. It moves the shore where the game starts: pictures first, then the person's word.
5. Grass as one system, then the sand sorted by the tide.
6. The drowned flat of the east: pits, old shorelines, fields of red nodules.

Trees come in anywhere after the grass; animals by region go by depth and age, the strangest deep and east. Landmarks: the cliff with its lava falls (in 3), and the fastest channel (187795, 36195) with banded stone mounds built by microbes.
