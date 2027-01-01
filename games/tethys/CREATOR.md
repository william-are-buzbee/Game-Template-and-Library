# CREATOR — the creature lab: one body-plan system for every animal, a tool first, the player's creator later

**Status: built — the compiler, the calculator and the lab v11.10–11.11, every species a spec v11.25, the creator on the menu v11.47, the
player as a spec v11.68, the registry pass v11.70 ("Fifth round" below), the spine and direct manipulation v11.246 ("Sixth round" below;
analysis_creators.md). Not built: the creator as the start of a game, the studio.** (The editor at conception: v11.72, LINEAGE.md.) Designed 9 Sep 2026, written at the end of the clade passes (CLADES.md, v11.8–11.9.1) so the next session can
build the first cut in one go. Downstream of `PLANET.md` (the planet and the stalemate rule) and `CLADES.md` (the three signatures and
the kit); upstream of a new `src/lab.js` and, eventually, a rewrite of the builders. Questions for the person are at the end and are
not to be decided by Claude.

## What the person asked for (9 Sep 2026)

1. **Eventually a Spore-like creature creator** for the player's own animal — entered at character creation and again as you play. That
   needs a modular body and parts that attach. Their intuition: build that modular system for *our own* internals first, so every
   animal in the game is made the same way and a creature can be made by hand from parts.
2. **Split by clade.** No crossbreeding; a ringmouth builds from ringmouth parts. The intricate things (a mouth, a shell) can stay as
   larger fixed pieces for now and become customisable later. For the player the scale is "design and go crazy"; for us it is "a
   believable range within evolutionary plausibility".
3. **It will integrate with movement, combat and physics.** If bodies are free-form, movement can't be a fixed animation per species:
   it must be intuited from the build or from a chosen plan, and mass must change how a body moves. So the system needs a calculator
   that says how well a build moves and in what ways, from the day it exists.
4. **For now: a tool for the person to make unique creatures with.** The player-facing creator is later.

Their intuition in (1) is right, and half of it exists already: `buildRaptor` (v11.9.1) is a spec-in, creature-out builder — a plain
object of choices (`RAPTORS.keel`) becomes a whole animal with its animation, hit capsules and rigs. This document generalises that one
function into the framework, and puts a lab on top of it.

## The principle: a species is a spec, a builder is a compiler

Today `creatures_builders.js` has ~30 hand builders, each a hundred lines placing primitives. Since v11.8 they all draw on one kit
(below), and `buildRaptor` shows the end state: **a body plan is data**, and one function turns data into `{g, anim, hit, rigs}`, the
same object every hand builder returns. Nothing downstream — `spawn()`, the AI, LOD baking, the zoo, `test/preview.js`, the player —
knows or cares whether a creature came from a hand builder or from a spec. That is what lets this be done incrementally: the compiler
is *another builder*, the hand builders keep working, and species migrate one at a time when it is worth it.

```
spec (JSON)  ──►  compile(spec, s, pal)  ──►  {g, anim, hit, rigs}   ──►  DEFS / CLADES / zoo / lab / preview
                        │
                        └──►  derive(spec)  ──►  {mass, drag, thrust, speed, accel, turn, mode, plausible[]}
```

Two outputs from one input: the look and the numbers. The numbers are what (3) asks for and what will make the player's creature
honest: a heavy shell is slow because the calculator says so, not because a designer typed a speed.

## The kit as it stands (what the compiler is made of)

All in `parts.js` and `creatures_builders.js`; `part(g,x,y,z,c,o)` + `merge(parts)` is the vertex-coloured flat-shaded language
under everything. Every part below already handles countershading (`c2`) and the clade's colour keys.

| kind | function | clade | notes |
|---|---|---|---|
| core | `G.lathe(prof)` (a profile `[[r,z]...]`), `profR(prof)` | slowbloods | the fish body; `chevrons` rides it |
| core | mantle cyl + collar sphere (in `buildJetter`), `coilBody` | ringmouths | headless mantle into the ring |
| core | `trunk(P,pal,n,z0,z1,w(u),h(u),y(u))` | hingeshells | plates with pale joints |
| shell | `coilShell` (vertical / flat / up); the cone + `helix`; `wound` (v11.NNN: a tube with one ridge round it, by its numbers; the ortho, the plumb, the quill); `keels` (v11.NNN: three ribs of bone along a soft body, with a rim or none; the gleaner) | ringmouths | |
| carapace | `valves(g,pal,z0,z1,w,y,th)` → `set(k)` | hingeshells | the hinge; hood variant in `buildRaptor` |
| arms | `armRing(parent,n,z,ringR,len,w,col,segs,curve,o)` with `plan` (per-arm phi/len/w/sp), `ringPose` | all | the chain rig: simulated, collides, grabs |
| mouth | `ringMouth` (dark ring + beak), `mouthArms` (short stiff tentacles → `open(k)`), `mouthRing` (plates, under or `front`) | ringmouths / slowbloods / hingeshells | |
| eyes | `eye` (parts.js; every one, v11.480), `stalkEye`; set into the skin by `eyesIn` (creatures_spec.js) | ringmouths / slowbloods / hingeshells | the clade eye rules of CLADES |
| propulsion | `skirtTrio`, jet pulse / `finTrio`, `tailTrio`, tail lathe / `flapRow`+`flapWave`, `leg`, tail flick | | |
| weapons | grasp arms (plan) / the bite (`mouthArms.open`) / claws, spears, whips, fold (`buildRaptor`) | | |
| ornament | gladius ridge, spines (cones), `chevrons`, `comb` | | |
| chains | `makeChain`, `makeRig`, `rigRest`, `tailPose` (the eel), `trunkPose` (a proboscis) | | physics.js |
| time | `swimClock(f0,f1)`, `easer(rate)` | | the beat rule: never `t*f(spd)` |

Missing from the kit and needed by the compiler: a **slot** notion (where on the core a part attaches, in body coordinates), a
**part registry** with parameter ranges and clade whitelists, and a **stats derivation**. That is the whole of the new work.

## The spec

One schema, three grammars. A spec is a plain JSON object; `RAPTORS.keel` is already one in miniature. The shape:

```js
{
  id:'keel', clade:'hingeshells', size:5,             // size: half-length in metres, as DEFS uses it
  core:{kind:'trunk', L:9.5, n:8, w:[1.5,0.6], h:[2.0,0.8]}, // or {kind:'lathe', prof:[[r,z],...]} or {kind:'mantle', L, R}
  head:{w:1.8,h:1.8,l:1.9},                             // optional; hingeshells and the ortho have one, slowbloods and ringmouths do not
  parts:[                                               // each: a kind from the registry, a slot, and its parameters
    {kind:'eyes', style:'rim', n:5, at:{u:0.02}},       // u: 0 at the nose, 1 at the tail; a: angle round the body (0 top); r: radial offset
    {kind:'mouth', style:'plates', where:'front', R:0.45},
    {kind:'weapon', style:'spears', n:2, len:4.2},
    {kind:'flaps', orient:'vertical', pairs:9, at:{u:[0.05,0.95]}},
    {kind:'carapace', style:'small'},
    {kind:'tail', style:'plates'},
    {kind:'keel', h:1.4}, {kind:'comb', n:5}
  ],
  coat:{top:[..],belly:[..],joint:[..],eye:[..]},       // the palette, constrained to the clade's blood family (CLADES: copper / iron / vanadium)
  behaviour:{role:'hunter', prey:[...], burst:{on:0.7,off:1.5}} // optional; the lab fills DEFS defaults from the derived stats
}
```

Rules the compiler enforces, from CLADES (the person's decisions):

- **Clade grammar.** A core kind belongs to a clade (`mantle`/`coilbody` → ringmouths, `lathe` → slowbloods, `trunk` → hingeshells);
  every part kind has a clade whitelist; a spec that mixes is rejected with a reason. Ringmouths: no head, the collar of eyes always,
  eight arms in a plan (the deep line's equal ring is the exception); slowbloods: six-eye ring, predators' forward pair,
  the tentacle mouth, fins in threes; hingeshells: stalks that never track, valves on all but the giant, a comb, no antennae,
  no undulation (the core cannot be a chain).
- **Symmetry** is the default (a part with `n` is mirrored across x); a part may be `mirror:false` (the hose's mismatched pair).
- **Ranges**, not free values: each parameter has a clade-scaled range (a tentacle mouth's tentacles 4–8, a flap row 5–13 pairs, a
  spear at most 0.5 of the body). The lab shows a range as a slider; a spec outside it is clamped and flagged.
- **Every spec compiles to the four things**: `g` (meshes), `anim(t,spd,st)` (composed from the parts' hooks, one `swimClock` for the
  beat), `hit` (capsules from the core; the compiler knows the core's extent), `rigs` (from every arm-based part).

## The compiler — `compile(spec, s, pal)`

`src/creatures_spec.js` (new; order.txt after `creatures_builders`). Roughly two hundred lines, most of it `buildRaptor` refactored:

1. **The core** builds its meshes and exposes a *frame*: `rAt(u)` (the body's radius along it), `zAt(u)`, `top(u)`, `bottom(u)`, the
   nose and tail z, and whether it sways (a lathe body yaws with the tail; a trunk does not). This is what slots are resolved
   against: a part's `at:{u,a,r}` becomes an (x,y,z) on the surface.
2. **Parts** are functions `partKind(ctx, params) → {parts?, meshes?, rig?, anim?(t,spd,st), hit?}` where `ctx` carries the frame,
   the palette, the group and the clade. Static parts push into the core's merge list (one draw call); moving parts add their own
   meshes and an anim hook. The registry is a table `PARTS = {eyes:{clades:[...], build, ranges}, ...}`.
3. **Composition.** The compiler runs the parts, merges the static ones into the body mesh, collects anim hooks, rigs and hit
   capsules, and returns the builder object. The beat: one `swimClock` per creature passed to every hook; the states `tell`,
   `strike`, `jet`, `pulse`, `withdrawn` passed through unchanged.
4. **The old builders become specs when convenient.** `buildRaptor` first (it *is* the compiler for one core kind). Then the slowblood
   fish (one lathe core + the kit; ten species differ only in parameters) and the jetters. The coils, the pall, the veil, the tread
   and the eel keep their hand builders as long as they like — a hand builder is a valid "core kind" too.

## The calculator — `derive(spec)`

What (3) asks for, and the thing that makes a free-form body honest. First version, all closed-form, no simulation:

| quantity | from | note |
|---|---|---|
| **volume, mass** | the core's profile integrated (a lathe: πΣr²dz; a trunk: Σw·h·dz; a mantle: the cylinder), plus shells and carapaces at a higher density, plus arms | density by clade: shelled and armoured heavier; gas chambers subtract (the coil floats) |
| **frontal area, drag** | the core's max cross-section plus raised valves, spread arms, a hood; a streamlining factor from the profile's slope at the nose | a flat-carried wheel was slow for this reason; a knife swimmer is fast |
| **thrust** | by propulsor: tail (fin area × beat amplitude × beat rate), fins (area), flap rows (pairs × area × wave rate), jet (mantle volume × pulse rate), legs (walking only), tail flick (a burst impulse) | one number each, summed; the clade caps the rate (slowbloods by temperature later, hingeshells burst-and-coast) |
| **speed** | thrust / drag, scaled to the roster's numbers (v11.71: fitted to the whole roster per mode, not to the finback; `DERIVE_K`) | `cruiseF`, `accel` from thrust / mass |
| **turn** | inversely with length and mass; fins and oars add | the tread turns at 0.5, a darter at 7 |
| **mode** | the propulsors decide, never a menu: a tail + lathe = undulate; a mantle + siphon = jet; flap rows = metachronal; legs = walk; a tail flick = burst | this answers "movement is free-form and undecided": the build says how it moves |
| **buoyancy** | gas chambers vs mass | a coil sinks slowly when withdrawn (exists); a lab creature with no chambers and a heavy shell sinks |
| **plausible[]** | the clade rules plus PLANET's limits (a 15 m hingeshell, a hingeshell that undulates, a shelled ringmouth below −450, eyes below the light) | warnings in the tool; for the player later, a soft meter |

Output is the DEFS/CLADES fields (`speed, accel, turn, mass, hp, size, cruiseF`) so a lab creature can be dropped into `DEFS` or
`CLADES` and moves correctly the moment it exists. The bestiary and the lab show the numbers beside the animal.

## The lab — `#lab`

The dev tool, built on the zoo (same camera, light, water, action keys, coats). `src/lab.js`, a panel in `shell.html`.

- **Enter** with `#lab` or `l` on the menu (the zoo is `z`). Start from any roster species that has a spec, or a clade's blank.
- **Panels** (the game's text style breaks here by necessity — an editor has controls; keep it dark, lowercase, sparse): the core
  (kind, length, width/height profile as a few draggable points), the parts list (add / remove / duplicate, a part per row with its
  sliders), the coat (hue/value within the clade family, the coats as presets), and the readout (the derived stats, the plausibility
  warnings, tris and draw calls).
- **Live rebuild** on every change (a build is milliseconds; the rigs re-rest). The action key fires the tell/strike as in the zoo so a
  weapon can be seen working; `s` cruises so the propulsors beat.
- **Save / load**: the spec as JSON — copy to the clipboard, paste back, and the URL hash (`#lab=<base64 spec>`) so a creature is a
  link. (localStorage as a convenience, not the store of record.)
- **Export as a species**: a button that emits the three lines a species needs (`PAL` entry, `DEFS` entry with the derived stats and
  default behaviour, `ROSTER` entry) to paste into `creatures_defs.js`, plus the spec into a `SPECS` table. A placed species is still a
  `SPAWN` envelope the person writes by hand.
- **Drop into the world**: from the lab, `p` places one of the current build in front of the player at the peak for a look in motion
  (a temporary creature, not saved). This is the cheapest way to test the calculator's numbers.
- **Headless**: `node test/preview.js --spec path.json` renders the sheet; `test/smoke.js` builds every `SPECS` entry.

## The player's creator (later — what changes, so nothing built now blocks it)

- The same spec, the same compiler, the same calculator. The player's creature is a `CLADES` entry built from a spec.
- **Clade lock** at creation; parts unlock by play or are all open (the person's call). Ranges shown as the clade's "believable"
  band with the extremes greyed, not forbidden — "design and go crazy" within it.
- **Re-entering the editor**: the natural moment is the hingeshell moult (PLANET: the soft state) and, for the other clades, growth
  stages — `size` grows with food, and at a stage you may change parts. Nothing here needs building now, only that `size` stays a
  spec field and the compiler is deterministic. *Struck 21 Sep 2026 (the person, LINEAGE §12.31): the moult is not a trip to the editor — the editor
  opens at conception only, as for everyone (built v11.72); the moult itself is v11.76's, a clock on the body.*
- **Mirror by default, asymmetry as a choice** (the hose precedent).
- The derived stats bind (**built v11.68**: `playerClade`, the presets' old numbers as `stats` locks; the save stores the spec): the player's speed, turn, mass, hp come from the calculator, and the *mode* (jet, undulate, flap, walk)
  from the propulsors — `player.js` already switches behaviour on `jet` and `legs`; the calculator sets those flags.
- Plausibility is a meter, not a wall, for the player; a wall for the world's own species.

## What one session should build ("smoke it in one shot")

1. `creatures_spec.js`: the registry, the three cores (trunk from `buildRaptor`; lathe from `buildFinback`; mantle from `buildJetter`),
   the parts already in the kit wrapped as registry entries, `compile`. `RAPTORS` become `SPECS.keel` etc. and `buildRaptor` becomes
   `compile`. The finback and the soft-arm as specs (the two players; the coilshell keeps its hand builder for now).
2. `derive` v1 with the table above; the bestiary caption shows the derived numbers next to DEFS's so the scale can be tuned.
3. `lab.js` + the panel: core, parts, coat, readout, JSON copy/paste/hash, export, `p` to drop into the world.
4. Tests: a spec round trip (compile → JSON → compile, same tris), every `SPECS` entry compiles in the smoke test, lint, the anim test
   on the spec-built players (the beat rule).
5. DESIGN gets a "Creatures, the spec" section; HANDOFF points here; this file records what was decided.

Not in the first cut: converting every hand builder; the player-facing UI; unlocks; growth; the temperature and moult mechanics
(PLANET Hooks) — though the calculator should leave a `temp` multiplier slot for the slowbloods.

## Questions (asked 9 Sep 2026; not to be decided by Claude)

1. **Where does a saved creature live?** A link (the URL hash), the clipboard (JSON), localStorage, or all three with one as the record?
2. **Do the derived stats bind in the dev tool**, or are they advisory with a hand override? (Binding makes the tool honest; an override
   makes tuning faster. Both is possible: derived by default, a lock icon per stat.)
3. **What may the player choose within a clade** — any core in the clade (a ringmouth player could be a jetter, a coil or a crawler), or
   is the family fixed and only the parts free?
4. **Asymmetry**: mirrored by default with an unmirror per part, or always mirrored for the player and free for you?
5. **When does the player re-enter the editor**: at moults / growth stages only, at will, or once at creation for now?
6. **Are the intricate pieces** (the coiled shell, the tentacle mouth, the raptor weapons) whole parts with a size slider, or do you want
   their internals (turns of the coil, tentacle count, spine count) open from the start?
7. **Should the lab place creatures in the world** as temporary animals (the `p` above), or only show them at the peak like the zoo?
8. **The coat**: free colour within the clade's blood family, the eight coats as presets, or both?
9. **Plausibility beyond the clade rules**: should the tool *refuse* an implausible build (PLANET's limits: a 15 m hingeshell, a shelled
   ringmouth in the dark) or only warn — for you, and separately for the player later?
10. **Migration**: convert the existing builders to specs progressively as touched (my recommendation), all at once, or only build new
    creatures with the tool and leave the hand builders as they are?
11. **The lab's text**: the game's rule is minimal lowercase serif and text only when needed; an editor needs labels and sliders. Same
    style, or is the lab allowed to be a plain tool?

## Decisions (answered 9 Sep 2026) and what was built (v11.10)

1. Saved creatures live in the URL hash (`#lab=<base64 json>`) and on the clipboard as JSON. **No localStorage.**
2. Derived by default, a lock per stat (`spec.stats`); a locked value overrides the calculator and is what export emits.
   **Replaced 21 Sep 2026 (the person) for anything that lives in the world:** "The child's speed should be derived from the animal's body map
   like any other. Not its parent's, but there should just be a universal logic of how fast an animal moves based on its size and mass and
   such." Built v11.71: `derive` is the one source of speed, accel and turn for every `DEFS` kind and the player; no species ships with a lock;
   the lock survives as a tuning tool in the dev lab only (`statsOf(spec, locks)`), and the creator does not show it.
3. Any core in the clade: a ringmouth may be a jetter (`mantle`) or a shelled coil (`coilbody`). Every existing species must be
   expressible and look identical — verified for 18 species by `test/ident.js` (tris, bounds, checksum, idle and action pose).
4. Required parts are symmetrical. A placed part may be **mirrored** for twice the points. No cap; the cost is a count.
5. The editor is entered once, at creation, for now.
6. Internals open: turns of the coil, tentacle count, spine count, flap pairs, comb teeth, leg pairs.
7. `p` drops the creature into the world as a temporary species (`DEFS.lab`), near the peak or ahead of the player.
8. Colour is free for the player; the **defaults come from chemistry** (`coatFor`, below). The roster palettes stay as presets.
9. Push far but not crazy: every parameter has a believable band (warns beyond it) and an extreme band (clamps at it). Positions
   warn, never clamp.
10. Migrate as touched. Migrated: soft, arrow, coil, great, ortho, fin, ridge, abyssal, grazer, darter, needle, basker, crusher, and the
    five raptor looks (sickle, hose, hood, lash, ram). Hand builders still: rasp, veil, lurker, watcher, pall, eel, stone, the non-raptor
    hingeshells. `buildRaptor` became the `trunk` core plus parts.
11. Same style, with a dark halo behind every caption and a panel the text can be read against; the small text a point larger.

What exists: `src/creatures_spec.js` (grammar, cores, part registry, `compile`, `validate`, `derive`, `statsOf`, `coatFor`, `SPECS`,
`SPEC_BLANK`, the JSON/hash/export functions) and `src/lab.js` (the tool). `zoo.js` shows the derived numbers beside DEFS's on any
spec species; `l` opens it in the lab. `test/preview.js` takes `SPEC=file.json`.

## Colour — what the chemistry says the defaults are (`coatFor(clade, depth, diet)`)

Pigment on Earth is a short list, and the reasons for it transfer: this is what a coat *can* be made of, not a style.

- **Melanins** — made by everything from tyrosine; brown to black; the default dark. Free on any diet.
- **Ommochromes** — the ringmouths' chromatophore pigment (as in cephalopods): yellow, orange, red, brown; made from tryptophan, so
  again free of diet. They are why a ringmouth's coat can shift and a slowblood's can't.
- **Carotenoids** — the oranges and reds animals cannot make; they come *only* from photosynthesisers up the food chain. A coat has
  them if its diet reaches the lit shallows; a vent or chemocline diet (sulfur, iron) has none, so those animals are melanin-grey,
  blood-tinted, or white.
- **Blue** is almost never a pigment; it is structure (iridophores, thin films), and it is pointless below −20 m where the water has
  taken the blue out of the light. Green is the same story.
- **Red is free camouflage** below about −15 m: red light is gone, so a red animal is black. Deep coats are red or black.
- **Countershading** only where there is light to shade against: darker above, paler below, from the surface to the light limit.
- **The floor** is pale: cream, sand, rust on the iron strands, so a bottom animal matches its ground.
- **Blood tint** shows through thin parts and at the mouth and eyes: copper (ringmouths) teal-green, iron (slowbloods) rust, vanadium
  (hingeshells) straw-yellow to apple-green.
- **Shell colour** is the water's chemistry (PLANET: the mineral, the iron), not the animal's choice.

`coatFor` draws a palette from those rules with the clade's blood, a depth band (surface / lit / twilight / dark / floor) and a diet
(grazer / hunter / vent / chemocline / filter), and returns `.note` saying why. The player may then paint over it.

## Second round (9 Sep 2026, after building with it) — done in v11.11
1. Only the clade's styles are offered (`STYLE_CLADES`, `stylesFor`); validate corrects the rest. Ring eyes (slowblood) and rim eyes
   (hingeshell) stay separate kinds even while they look alike.
2. The drag works (the menu overlay was eating it); r spins and stops.
3. l in play opens the lab beside the player.
4. Weapons have position, orientation, size and a tooth count.
5. Snapping: the surface model (`bodySurf`, the parts' `cover`, `ctx.top/bottom`); a placed part's `snap` puts it on the body and on
   whatever armour covers that spot.
6. Eye stalks, eye rows, weapon placement and the plate mouth all parameterised; mouth parts (mandibles, palps, feelers) on a mouth that
   faces forward, down or sits on a probe.
7. The panel: a nav, folds per part, the part under the cursor lit on the creature, readable slider names.

## Third round (10 Sep 2026, v11.25): every creature in the creator (IDEAS #4)
The eighteen hand builders left after v11.10 are specs; the drifters are the fourth clade of the grammar (bell and float cores, arms
only, no eyes). Seven cores and some thirty part styles were added for what those builders did (CHANGELOG v11.25 lists them). The one
migration rule kept: a spec is the builder parameter for parameter, proved by `test/ident.js` where it could be and by the preview sheets
side by side where a part was generalised (the trap's arm is the raptors' `fold`; three species carry the mouth their clade requires).
Not done, still: the player's creator, unlocks, growth, the moult; converting the flora.

## Fourth round (14 Sep 2026, v11.47): the creator on the menu, gated
The lab is reachable from the menu's `creator` word (menu.js) once it has been opened at all (or `#creator`), as the player's: only the
species, clades, cores and part styles the profile has seen — any species drawn within 30 m in play, and the player's own clade — are offered
(lab.js `lab.player`, `labOk`, `labStyles`; save.js `PROFILE.seen`). **Off since v11.250.1** (the person, 28 Nov 2026: every part unlocked; `LAB_GATE`). A `saved creatures` list in the lab's save section keeps the player's
specs by name, with a file out and in. Still not done: the creator as the start of a new game (the finback starts it for now), the mass budget
and the mineral/pigment gates at growth stages, the moult.

## Fifth round (21 Sep 2026, v11.70): the registry pass
The person, 20 Sep: the parts "show up as either duplicates, or as blank, or as parts from another animal type". `test/registry.js` walks
everything the lab offers through the real panel; on v11.69 it found 62 offers of 505 that did not build, 105 with a blank control, 32 with
two controls under one name, and none offered across clades (the `stylesFor` fall-through was latent). The causes were a coat without the
colours a core or a part reads (the sac, every shell), defaults reading a frame the core has not (fins and tails on a chain, a slit on a
slowblood, `withdraw` off the shelled body), lists with no default (`pairs`, `prof`), a name table a file away from the ranges it named
(raw keys; "tooth length" on a trunk's tail), and a core change that kept the last core's parts. Built: one registry — `PARTS[kind].reg`
(a style's clades, cores and params) and a label, unit, bands and default on every parameter's own line, read through `paramOf` (DESIGN,
Creatures, The registry). **The person's answers (21 Sep 2026), built v11.70.1:**
1. `mouth:slit`: the hingeshells' only, for now (unsure).
2. `arms:hold`: disabled, not deleted (`off`).
3. **A style is one clade's.** "Each clade is genetically distinct, but it's possible two clades may have a similar adaptation given
   similar ancestry and convergent evolution. But they necessarily have to be different. Two parts that look similar must be genetically
   distinct if they are on different clades … they should be separate pieces always. Any actual reusing of parts is just a first pass —
   every clade's parts are related to that clade." (`spines` split into the slowbloods' `row` and the hingeshells' `thorns`; the test enforces it.)
4. `valves:back` and `valves:placed`: "probably two, but only if that makes sense" — two: back follows the body in fractions, placed is in metres.
5. A second mouth: allowed.
6. "All pieces should have control." Every piece has controls but the two that build nothing (`tail:stub`, `weapon:ram`).

## Sixth round (26 Nov 2026, v11.246): the spine — Spore's and The Sapling's editor

The person, 26 Nov 2026: a Spore or Sapling style creator over the sliders — *"serious reworking of the creature logic so that they can be
segmented … they have to look identical but we can do the 'drag' feature to allow bodies to be shaped intuitively and not using numbers on a
dial."* The investigation of Spore, The Sapling, Thrive, Planetary Life, Ecosystem and others is `analysis_creators.md`; what was built is
DESIGN.md, Creatures, "The spine". In short:

- **Every body is a chain of knots**, kept in each core's own numbers so that a body nobody touched is built by the very same arithmetic: a
  lathe's rings (now `[r, z, y, h]`: off the axis, squashed), a trunk's and the arches' and the eel's knots down the body (two by default — the
  old taper), a mantle's rings, an ellipsoid's five factors, a bell's rings. The boxes and collars at the ends are handles of their own.
  `test/spine.js` holds all of SPECS to the bit, and every handle picked up and put down, and every knot put in and taken out, the same.
- **The lab is the editor:** the knots stand on the body as beads with their sections; drag one to move or bend, the wheel to fatten (shift
  height, alt width), double-click to add or take out a knot, a trunk pulled longer grows plates; a part under the cursor drags along the body and
  scales by the wheel; ctrl+z undoes. The parts ride a bend. The sliders stay under it.
- **Not a metaball skin** (Spore's): the skin is the core's own low-poly geometry bent and swollen — the look, the build's tape, and the person's
  rule that every animal looks as it did.
- The person's answers (26 Nov 2026, built v11.246.1): the knots only on hover; only the hingeshells grow plates; the creator without the core's
  sliders; a bend limit per clade (`SPINE_BEND`). The Sapling's drag from the outline: built v11.247 (a lump, a bend, a fat rear cost drag; the roster is untouched). The rest: analysis_creators.md, "Next".

## Seventh round (27 Nov 2026, v11.248): the creator as a picture — words taken away

The person, 27 Nov 2026, on "hide the sliders": *"what I meant to say was that we should have our menu resemble spores in the sense that it should be
largely visual how it works. Like, we should be able to remove 95% of the text on the left side of the screen and have a perfectly functional
creature creator … I want a tasteful, minimalist thing my dad can use to make a creature. So focus on the UI being cleaner and showing as little as
possible, then I will give you some images after that and we can hone in on the style of the UI as well as the 'stage' it's set on."*

Built (`src/creator.js`; the creator only — `lab.player`, the menu's word and the conception's window; the dev lab keeps its panel):

- **The parts are pictures** in a column at the left, a group a kind: each style the lab would offer drawn from its own geometry on the creature's own
  core (`crtIcon`: the meshes' facets projected flat from the lab's side and painted far to near on a 2D canvas, a few a frame, kept by key). Drag one
  onto the body and it is put there; drag a part off the body and let go, and it goes (a part the clade must have stays).
- **The body is shaped on itself** (v11.246–247): the knots on hover, drag, wheel, double-click.
- **A few icons at the bottom**: undo, redo, turn, swim, the action, start from another (a grid of the bodies as pictures: the kept creatures, the
  seen species), keep it, done — at conception, lay (✓) and decline (✕). **Colours** as swatches at the bottom right (the clade's coats) and a die
  (a coat by chemistry). **The name** at the top, and under it three thin bars — speed, agility, mass — and at conception the budget's bar.
- **Words:** only the name. Every other word is a tooltip (`test/creator.js` fails on another). The bottom hint and the game's title are hidden.
- Next: the style and the stage, from the person's images. (v11.250: one tile a part, the clade's — Eighth round.)

## Eighth round (28 Nov 2026, v11.250): one kit a clade, one tile a part

The person, 28 Nov 2026: *"Every animal of the same clade should have an identical set of tools, parts, etc. If I switch from a slowblood to a ridge
in the creator, I should see zero changing on the sides … none of them go away or come back unless you pick an entirely new clade … even the eel vs
the finback have distinct parts and I don't want that."* And: *"There should, for now, not be any 'variations' of the mouth parts, eyes, etc. under
the part picker … one part gets one spot on the left side list"* — a part's configs later (*"I could make the ortho and the soft-arm mouth parts the
same 'part' but have two separate configs"*), by a drop-down or a template per part. And the next pass is **clarity**: parts that float off the body
or were never touching it, and a drag that sticks to where it should.

Built (`src/creator.js`):
- **The column is the clade's**, not the body's: every kind any of the clade's cores takes, in the registry's order, one tile each — ringmouths 7
  (eyes, mouth, arms, shell, ridge, skirt, head), slowbloods 8 (eyes, mouth, chevrons, spines, barbels, plates, fins, tail), hingeshells 10 (eyes,
  mouth, spines, comb, tailplate, legs, keel, valves, flaps, weapon), drifters 1 (arms). Before, it was each style the creature's own core took, so
  the eel (a chain: its own tail and dorsal fin) lost two groups and the coil gained `withdraw`.
- **A tile drops its clade's standard style** (`CRT_STD`): the commonest the roster wears, or the clade's own blank's where that says the clade
  (the soft-arm's jet arms): ringmouths collar eyes, beak, jet arms, coil shell, gladius, trio skirt, turret; slowbloods ring eyes, tentacles,
  rows of chevrons, a row of spines, cone barbels, rows of plates, trio fins, lathe tail; hingeshells stalked eyes, plates, thorns, rake, spine
  tailplate, walking legs, ventral keel, placed valves, side flaps, claws; drifters hanging arms. The other styles are still what the roster wears and
  what the dev lab offers; a body keeps whatever it has.
- **The pictures are the clade's**: each drawn on the clade's blank in its coat (filled from the clade's, so a shell has its colours on a soft body),
  so switching body within a clade changes nothing in the column, not even a redraw (`CRT.icons` keyed by clade and part).
- **A part the core carries itself** keeps its tile: on a `chain`, fins turn its own dorsal fin on and a tail its lobes (`CRT_ON_CORE`; the eel was one until v11.NNN, and its tail is a part now); a part a core
  cannot take at all would do nothing (none today).
- **Seen** (round four's gate) is now by the kind: a part's tile shows once any of its styles has been seen. So a tile can appear over a game, but
  never on a switch of body.

**For the clarity pass** — `node test/gaps.js` (v11.250) measures every part of every species against the rest of its body at rest: the nearest of
its vertices to any triangle of the core or another part, over the body's length. On v11.250, 36 of 228 parts are 1% or more off, the worst: the
veil's skirt 9.3%, the crusher's tail 7.6% (the cylinder's lobes behind a thin stalk), the flicker's comb and eye stalks 5.2% (the stalks stand in
front of the clam's valves on nothing), the hose's tail fan 5.0%, the darter's and the glim's tail lobes 4.9%, the rasp's crawling arms 4.3%. It
measures a part as a whole: a ring of eyes one of which touches reads as attached. The drag's own clipping is the bigger half: a part is placed by its
numbers in the core's frame (x, y, z), so the drop sets only z and the rest are the style's defaults, and a body reshaped under a part leaves it where
it was (only `spineRide`'s bend moves it). The fix proposed for that pass: a part anchored to the skin — where along the spine and round it, and how
far out — resolved from the knots at build, the drop and the drag a ray onto the body.

**The person's answers (28 Nov 2026), built v11.250.1:**
1. The standard styles: *"we can just try our best on that and if it comes out looking weird, no problem, we just fix it when I test ingame."*
   `CRT_STD` stands as it is until a play-test says otherwise.
2. Unlocking: *"all parts unlock by default. So right now, regardless of how the mechanics work in-game, I mostly want to just see the creator working
   functionally and fully."* The creator's gate (round four) is off (lab.js `LAB_GATE` false): every species to start from, every coat of the clade,
   every part of the clade, on any profile. The founder's list on a new game keeps its own (menu.js `founderList`).
3. Configs per part, later: a placed part clicked opens its configs — templates, as pictures beside it (*"you should eventually be able to click, get a
   dropdown and then find templates per part … good idea"*).

## Ninth round (28 Nov 2026, v11.251): clarity — every piece on its body

The person, 28 Nov 2026: *"go ahead with the clarity pass"* — after *"there are still plenty of animals that have strange eye parts or mouth parts
that disconnect from the rest of the body (or were never remotely close to being touching). I want to be able to drag the parts and have 100%
stick to where it should be, it's still incredibly easy to make a clipping animal that has impossible geometry."*

**What was wrong**, measured per piece (`node test/gaps.js`, rewritten: a part's meshes cut into their primitives, each joined to the body through
touching ones): 70 clusters of the roster's primitives off their bodies by 1% of the length or more. The hose's tail fan trailed behind it in loose
plates (30%), the flicker's eye stalks stood in front of its valves on nothing (25%), the arrow's beak and eyes hung between its mantle and its arms
(21%), the picker's, the cinder's and the plough's legs hung beside their bodies, the watcher's and the lurker's collar eyes off their heads, the
crusher's barbels, a stone's eyes. And three species had no eyes to see: the darter's, the hoop's and the glim's rings of eyes were sunk whole in
their heads. The cause is one: a part is built from its numbers in the core's frame, and nothing held a piece to the skin.

**Built: the seat** (creatures_spec.js `seatParts`, `seatRun`, `SEAT`). After the parts are built and ride the bend, every piece — a part's
primitives that touch, a mesh of its own (a fin's group, a tail), or the primitives merged inside one (a side's legs, swung as one: moved by their
vertices) — is checked against the core's own triangles:
- one with a corner on the skin (within `eps`, 0.6% of the body's length), or through it, or touching a piece already held, is **held** where it is;
- one wholly inside is **pushed out** till its middle is on the skin (the sunk eyes) — but a mouth may sit inside (`SEAT.inner`: a beak in its ring,
  the slowbloods' cap behind their tentacles);
- the rest, nearest first, are **pulled** straight to the nearest thing held — the skin, or a held piece, so a chain of plates stays a chain — and
  sunk `embed` of their least extent into it (at most twice eps).
The rigs (arms, lines, tentacles) are not moved and hold nothing: their skins are posed each frame (the arrow's arms stand a little ahead of its
mantle still) — to v11.478, which seats their roots (DESIGN.md "The seat"). It reads the primitives' geometry, so it is decided on a kind's first build and its meshes' moves go on the build's tape (one entry a
compile); a replay applies them (`test/registry.js`: 440 bodies replayed to the bit). `SEAT.on` false builds as before.

**What it did:** 70 clusters past 1% → 6, the largest 2.7% (the arrow's beak, in its mantle's open front, which a mouth may be); the darter, the
hoop and the glim have their eyes. **The drag:** nothing new in the hand — a part dragged or dropped anywhere is seated when the body is built
again, so it slides on the skin and does not float or sink (`test/seat.js` throws every part of a body of each core a body's length up, half of it
aside and past the nose, 87 parts, and finds each back on its body). Letting go of a part off the body still takes it off (round seven).

**Not done:** the rigs (an arm crown ahead of its mantle stays there: done, v11.478); a piece through another part (a leg through a fin) is held, not parted; the
seat holds a piece where it touches, not where it would look best (a ring of eyes pulled in sits where its nearest corner met the skin).

## Tenth round (29 Nov 2026, v11.252): the hand, the breath, the stage

The person, 29 Nov 2026, after playing with v11.251: *"the attempted fix helped me reveal the issues with the creator."*
1. *"If you change from one type to another, you need to get the new type's parts … If I start out as a plumb and then move to finback I don't
   think I get access to new parts."* Not reproduced: "start from another" from the plumb to the finback gives the slowbloods' eight parts (headless
   Chromium, the menu's creator). Asked which way the switch was made. Open.
2. *"Some parts get deleted because you move them and then happen to drop them with your mouse off the animal's body … make it so you have to drag
   it far enough away that it deletes, but otherwise snaps back."* Built (lab.js `labFar`, `LAB_FAR` {px 90, k 0.35}): a part goes only when let go
   past the body's box on the screen by 90 px, or 0.35 of the box's larger side if more; out there it is gone from sight (it comes back when the hand
   does). Let go anywhere nearer it stays where it was last on the body (the seat holds it to the skin).
3. *"It's the breathing. It causes the flesh to never sit right as it's always expanding … the player needs to be able to place eyes without them
   getting swamped by the inhaling/exhaling … allow for that kind of animated living feeling while also leaving the attachments not clipped
   through."* The cause was the lab's alone: in play a body's parts are merged into its mesh and breathe with it (a mantle's pulse, a coil's breath,
   a hingeshell's tell are the body mesh's scale), but the lab builds each part as a mesh of its own beside the body, so the flesh swelled over the
   eyes and shrank from them. Built (creatures_spec.js, compile's split): each part's mesh hangs from the body's, so it breathes as in play. The
   parts with meshes of their own in play too (fins, skirts, tails, legs, the rigs) do not ride the breath; on a pulsing mantle that is ±5% of its
   girth at their roots. If it shows, the next step is to move their roots with the breath (their place scaled as the body is), not their shape.
4. *"As for the background, the current one is awesome. I would rather see one where you're out in open ocean for now. Just to see what it's
   like."* Built (lab.js `LAB_STAGE` {open, x 20000, y −12, z 40000}): the lab and the creator from the menu stand in open water over the deep floor,
   12 m down (at 20–30 m the water closed in green and dim); `p` places beside it. `open` false puts it back at the peak. The conception's window
   stays where the parent is.

**The person's answers (29 Nov 2026):** the creator's light — *"Do the pin"*: built v11.253 (lab.js `LAB_STAGE.noon`, `labClock`, `labNoonH`):
on the stage the hour the picture is drawn at is the day's local noon, the world's own clock and tide running on underneath (a slot's world and
its ledger keep their time). Item 1 likely found (v11.253): at conception the "start from another" grid offered the player's saved bodies of every
clade, and taking one of another clade was refused without a word ("a child never changes clade", a message the creator hides); it now offers the
parent's clade's only.

## Eleventh round (29 Nov 2026, v11.253): a part's configs

The person, 29 Nov 2026: *"create the dropdown menu for each part when you click on it."* (The Eighth round's configs: *"the ortho and the soft-arm
mouth parts the same 'part' but have two separate configs … by maybe clicking a drop down menu or just being able to select a 'template' or
'config' per part."*)

Built (creator.js `crtConfigs`, `crtCfgUsable`, `crtCfgApply`, `crtCfgHtml`; lab.js the click; shell.html `#crt-cfg`):
- **A click on a part** (a press and a release that did not move it; a drag still drags) opens its configs beside the parts' column, at the click's
  height, off the body: a panel of pictures, the part as it is first and lit.
- **The configs** are the shapes the clade's species wear of that kind on this core — two that differ only in their lengths and their place are one
  (a size is the wheel's: the soft-arm's beak and the ortho's are one beak, its tooltip naming every species that wears it) — then each style no
  species wears, at its defaults. Only those that build on this body (a valve's eyes need its valves), drawn on this very body (the part alone).
  The hingeshells' eyes have 17, the ringmouths' mouths 2 (beak, rasp); every kind of every clade has one at least.
- **A picture takes the part over**: its style and its numbers, the lengths scaled from that species' body to this one by their girths (a body's
  widest half width or height: F.L is not one measure across cores), the place (x, y, z) kept; the seat puts it on the skin. The panel stays open to
  try another; ctrl+z undoes each; a click on the water or the part's own picture, or Esc, closes it.
- **Words:** none; each picture's name is its tooltip.

Next, if wanted: configs the player makes (keep a part as you shaped it, offered with the rest), and configs across clades (the person's call).

## Twelfth round (29 Nov 2026, v11.254): the parts in tabs, and every part moves

The person, 29 Nov 2026, with a picture of Spore's creature editor: *"there are tabs for the types of parts, then the variants below. That way you
don't have to click."* And: *"When placing parts like a shell, right now it's extremely buggy and I basically can't put it anywhere. I should be
able to add a large cone to whatever ringmouth I'm building. Right now it feels stuck when trying to drag it anywhere."*

Built (creator.js `crtPanel`, `crtTab`, `crtUsable`, `crtAddCfg`, `crtSelect`, `crtDrop`; lab.js `labPlaceKeys`, `labPartAt`, `labPartMove`;
creatures_spec.js the cone's `y`; shell.html `#crt-tabs`, `#crt-vars`):
- **The panel.** The column of one tile a kind became a panel on the left: a row of tabs, one a kind the clade has (the same for every body of the
  clade, each its standard style's picture), and under the open tab every variant of that kind — the Eleventh round's configs, now always in view:
  each shape the clade's species wear (sizes aside), then each style none wears. A variant that does not build on this body (eyes made for valves on
  a body with none) is dimmed. Each is pictured as the part alone on the species that wears it (cached for the session; v11.253 drew each again on the
  open body after every edit); one with no mesh of its own (the hose's eyes, drawn into its valves) as its species whole.
- **The hand.** A variant dragged onto the body is added there, its numbers scaled to this body by the girths, put by its own place where it was let
  go — an eye's middle, an arm crown's ring, a tail's root, a cone's open front, so a long cone runs back from the hand as the ortho wears it — and
  then picked. A variant clicked gives the part picked its shape (its place kept), or with none of that kind picked is added where its species wears
  it. A click on a part on the body picks it: its tab opens and its variant is lit. Delete takes the part picked out, as dragging it off does; Esc lets
  go of it. v11.253's list beside the column is gone into the panel.
- **Every part moves.** The drag moved a part's `z` and `y` only, and many parts keep their place in other numbers: a coiled shell's `cz` and `cy`, the
  cone's `z0` (and no height at all), the chevrons' and the valves' `z0`–`z1`, the plates' and the spines' `z0`, the crawling and hanging crowns'
  `y0`. Those stood still under the hand — the shell's "stuck". `labPlaceKeys` reads a part's place from its style: fore–aft `z`, or else every number
  that is a place along the body (moved together); up `y`, or else `cy` or `y0`. The cone has a height of its own now (`y`, default 0: every body
  wearing one builds to the bit), so it can sit on a soft-arm's back.
- **A shell on any ringmouth.** It always built (the lab fills a coat that lacks a shell's colours from the clade's); v11.253's check of what builds
  did not fill it, so it would have offered no shell on the soft-arm. Every shell variant is offered on every ringmouth core that takes one.

Not built: the panel does not move the camera (at a narrow window it covers the body's left); a part is not turned (Spore's rotate); the variant on
its way is a picture, not the part on the body; the part picked is not marked on the body (its tab and variant are).

## Thirteenth round (29 Nov 2026, v11.255): one appendage at a time, and a body that holds still

The person, 29 Nov 2026, after playing v11.254: *"We need to focus on making the mouths and eye area more careful and easily manipulatable. It's
pretty much impossible for you to make it perfect without my eyes on it since the arms move and the eyes expand while the arms don't. So sight
lines are complex and it can look odd trying to figure out how the mouth parts would look — I think we move back to basics and just make each
appendage a thing you can assemble into mouth parts. So each tentacle can be placed individually, but it would have that classic kind of inverted
position when placing."*

**The person's answers (29 Nov 2026):** placing — *a mirror pair* (place one, its mirror on the other side; a lone one on the midline);
scope — *all three clades* in the first pass; the roster — *kept as it is* (every species builds as before, the old rings and petals stay; the
roster may move over later, one species at a time); the creator — *still while editing* (the rest pose; motion only on the swim and action icons).

Built (creatures_spec.js `PARTS.limb`, `LIMB_JOB`, `LIMB_STYLE`, `limbDef`, `limbRoot`, `limbPose`, compile's `ctx.limbs`, `BREATH_RIDE`;
lab.js `updateLab`'s still; creator.js the tab and the drop's side; combat.js `armsOf`; physics.js the chain's `bd`):
- **An appendage is a part** (`limb`): one chain of segments placed by hand, its mirror across the midline (`mirror`, on; a root on the midline
  is one chain). Its root is (x, y, z) taken onto the skin along the line from the body's axis (`limbRoot`: the ellipse of a round body, the box of a
  square one), so a drag slides it over the body and the drop puts it on the side it was let go on. It points out from the skin, leaned forward by
  `fw` and curled toward a point ahead on the axis by `curl` over its length (`limbPose`); `len`, `w`, `segs`, `taper` its size and make.
- **Its job is its style's** (`LIMB_JOB`): **feed** — it blooms open on the bite by `gape` and closes after, and in a hold it is drawn to the
  struck point as the petals are (`c.mouth`); **arm** — it swings with the beat by `amp`, lies back on the jet, reaches and holds as the arms do
  (thrust, reach); **feel** — a slow sway. The styles: ringmouths `tentacle` (arm), `feeder` (feed); slowbloods `petal` (feed), `feeler` (feel);
  hingeshells `mandible`, `palp` (feed), `antenna` (feel). Upper and lower petal pairs round a small mouth make a jaw that opens on the bite.
- **One draw however many**: in play every appendage of a body is one rig (compile, after the parts); in the lab each its own, so it is picked
  alone. Combat's arm ring (`armsOf`) never takes the appendages' rig for the ring.
- **The creator holds the body still** (lab.js `updateLab`): no breath, the arms at rest, while it neither swims nor acts; when it stops it is
  built again at rest (a clock keeps its phase).
- **The arms' roots ride the breath in play** (`BREATH_RIDE` {on, rate 3}): a mantle's pulse scaled the body and the eyes merged into it, while
  the rigs stood beside it. Each chain now moves whole by what the body's scale does to its root, the scale taken through a low-pass first, so the
  breath (a 2 s beat) passes and the jet's squeeze (a jolt) does not — ridden whole, it folded the soft-arm's held ring (test/anim.js "nor by the
  jet": 3.31 m/s at a tip against 1.27). A ring held on the jet does not ride.

Not built: the roster's mouths made of appendages (the person: later, one species at a time, if wanted); an appendage's own capsule (a hold on it,
its loss and regrowth: the ring's arms have them); a camera that turns the face to you for placing mouthparts; the hingeshells' plate mouth's
`feed` parts are still its own (an appendage beside them is a second set).

## Fourteenth round (30 Nov 2026, v11.256): an appendage of its own shape, put on the skin under the hand

The person, 30 Nov 2026, after building with v11.255's appendages: *"It was quite hard getting them to drop on and place correctly, it felt like I was
placing them strangely on an orb. I made a mockup of mouth parts, but it needed each appendage to have its own characteristics. as in, the thickness
of each 'rung' or segment or whatnot, then how many, then rotation (for all parts, really). Then also if it curves or not. So once we can make some
fine tuned mouth pieces, we can recreate the ingame mouths accurately to how they are now while also allowing unlimited creative options."*

**The orb, found:** the root was taken onto an ellipse round the body's axis (the section's width and height at its z, not the mesh: not the head,
the face, the armour), and the hand moved only its y and z — its x held, so a drag slid it round a cylinder.

**The person's answers (30 Nov 2026):** controls — *handles on the part* (Spore's way, no words); rotation — *appendages now, every other part
next*; copies — *mirror and ring* (a ring of n round the mouth beside the mirrored pair).

Built (creatures_spec.js `PARTS.limb` anew, `limbShape`, `limbBloom`, `limbCopy`, `limbAim`, the mouth's `hole`; creatures_builders.js
`mouthCap`; lab.js `labSkinRay`, `labSkinHit`, `labSkinAt`, `labAimFrom`, `labLimbSlide`, `LAB_LH` and `labLimb*`; creator.js `crtLimbStrip`,
`crtLimbPlace`, the drop; shell.html `#crt-limb`):
- **On the skin under the hand.** The drop puts the root on the mesh's own point under the cursor and aims it off the skin there (the face's
  normal, leaned forward by the style's `fw`); a drag slides it over the mesh, the aim turning as the normal turns. A root is where it was put; only
  the lab's default place is still found on the ellipse. (v11.478: where it was put if that is on the body; off it, by numbers written or bred, it is on
  the nearest of it, its aim as given.)
- **Its own shape.** `yaw` and `pitch` (degrees) aim it; `twist` turns the way it bends about its aim; `curl` is its curve (0 straight); `segs`
  its count; `ws` each segment's own width, root first (none: `w` and the `taper`); `fill` how much of its segment a box covers.
- **Copies:** `mirror` (the pair) or `ring` (n round the body's long axis at `ringY`, every copy alike). A feeding ring blooms about its centre on
  the bite — the roots slide back as the tips swing out, as the in-game petals do (`limbBloom`); one or a pair hinges at its root. `rest` and `tell`
  open it a little at rest and on the cock.
- **The handles** (on the appendage picked, `LAB_LH`): a ball at each segment's middle, as wide as it — the wheel over it that segment's width, a
  drag the curve; a ball at the tip — a drag aims it and sets its length, the wheel its length. **The strip** beside it (icons, no words): fewer and
  more segments, the twist either way (15°), the curve off and back, the mirror, a ring smaller and larger.
- **The in-game mouths rebuilt.** The slowbloods' mouth `hole` is the petals' cap and dark mouth alone (`mouthCap`, the very mesh), so a mouth is a
  hole and a ring of `petal` appendages. Every one of the twelve species with petals, so rebuilt, has every chain point where the original's is —
  at rest, cocked, biting — to a micrometre (test/creator.js); the finback's picture side by side reads the same. The one difference left: the
  boxes' length, which `fill` sets to the originals' (their run along the body over the petal's length).

Not built: rotation for every other part (the person: next); the roster moved onto appendages (the person's call, one species at a time); the
ringmouths' arm rings rebuilt the same way (their plans differ arm by arm: a ring of copies alike is the slowbloods' petals, not the 2-4-2).

## Fifteenth round (30 Nov 2026, v11.257): the slowbloods' mouths as pieces

The person, 30 Nov 2026, after v11.256: *"Controls feel well, lets move onto making the mouth parts that exist now but implement them as individual
pieces. Lets do the ringmouths first, or slowbloods, whichever you think."* The slowbloods first: their petal rings were already shown to rebuild
from appendages to a micrometre (Fourteenth round); the ringmouths' arm rings differ arm by arm (the 2-4-2 plan), which wants per-arm pieces.

Built (creatures_spec.js the roster's twelve mouths, `GRAMMAR.slowbloods.req`, the mouth's `hole` sieve, the limb's `pulse`, `bloom`, its mass, its
draws; lab.js `labLimbAct('split')`; creator.js the strip's split):
- **The roster's mouths are pieces.** Every slowblood with petals (fin, ridge, hoop, abyssal, grazer, darter and the glim with it, needle, basker,
  crusher, eel, stone) and the slowbloods' blank wear a `hole` and, right after it, one `petal` appendage in a ring of the petals' count — its root,
  aim, length, segments, widths, opening (`gape`, `rest`, `tell` the mouth's kk, idle and tell × 0.7), `pulse`, `ringY` 0 and `fill` the old ring's.
  Each source line keeps the old mouth beside it in a comment. The grammar's required mouth is any mouth (`mouth`, was `mouth:tentacles`: a
  `hole` alone would have had the petals added back by validate).
- **The game unchanged.** Built back into the petals' ring it was, each species has every chain point where the ring's is (to 10 µm; the numbers
  are written to six places), at rest, cocked, biting and on the player's bite, and the same grip, edge, gape, mass, speed, turn and filter. To keep
  it so: a feeder weighs as the boxes drawn (`fill`: the petals' ring weighed n × its run along the body × w² × 0.5); derive's dry build no longer
  throws on an appendage (it did, and they weighed nothing); an appendage's chain draws its phase from `SIMR` as the ring's arms do, and the
  appendage sits where the mouth did in the part list, so the sim's draws come in the same order; the hoop's sieve is the `hole`'s.
- **Pieces of their own** (the strip's last icon, on a ring or a pair): the copies become appendages of their own, each where its copy was — a
  ring's turned about its axis and marked `bloom` (it opens about the ring's centre, as the ring did), a pair's mirrored (its twist flipped). Split,
  the finback's six petals and a palp pair are where the whole was, at rest and biting, to a micrometre; one undo puts the whole back.

Not done: the ringmouths' arm rings and beaks as pieces (the next pass); the hingeshells' plate mouths with their mandibles, palps and feelers;
an individual's variety for an appendage (`VARY_AUTO` has none: the petals keep their length while the cap's moves ±12%, so every other draw of an
individual's variety stays as it was).

## Sixteenth round (30 Nov 2026, v11.260): the petals as mirrored pairs

Asked after v11.257: should the roster keep its petals as rings (one edit shapes all six) or wear them split? The person, 30 Nov 2026: *"I think
separate appendages is the right call, but still inverted on each side (aka 2 when you drag and drop them)."* And the ringmouths' arm rings and beaks
as pieces after this: *"After the separate appendages part, yeah."*

Built (creatures_spec.js the twelve petal mouths and the blank; lab.js `labLimbAct('split')`; creator.js the split's tooltip; test/creator.js):
- **The roster's petals are mirrored pairs.** Each ring of n petals is n/2 `petal` appendages, each `mirror` and `bloom` (it opens about the
  ring's centre), one line a pair. A pair is two exact mirrors, so a ring can be pairs only when it is its own mirror: every ring was laid from
  0.5 rad off the top, which no even ring is, so each is turned to the nearest angle that is — six petals by 1.35°, eight by −6.15°, four (the
  darter's, the glim's, the needle's) by 16.35°, from a + to an ×. Nothing else moved: every chain point is where that turned ring's is, to 10 µm.
- **The split makes pairs.** On a ring that is its own mirror (every copy off the midline has one across it, the same but for the side, twist
  included), the strip's split gives its pairs (one on the midline stays a single piece); on any other ring the singles it gave before.
- **One variant a shape.** The appendage tab's variants are one for each shape the clade wears; an appendage's aim (yaw, pitch) is now its place,
  as x, y, z are (`crtShape`), so a finback's three pairs are one variant, not three — the tab would have held 40.

Not done: the ringmouths' arm rings and beaks as pieces (next, the person's yes); a ring the strip grows (`ringp`) is laid from where the piece is,
so it is its own mirror only by chance — its split then gives singles.

## Seventeenth round (30 Nov 2026, v11.261): the ringmouths' arms as pieces

The person, 30 Nov 2026, after v11.260: *"go ahead with the ringmouths."* (Asked before: the ringmouths' arm rings and beaks as pieces, after the
petals — *"After the separate appendages part, yeah."*)

**Decided here, to be checked with the person:** the ringmouths' arms are pieces *of their ring*, not appendages (`limb`). A ringmouth's ring does
what the petals never did — it swims (the jet's spread and close, the cone's speed band), walks (the crawl), withdraws under the shell, grabs and holds
two arms to a prey (`landsOn`, the grip), drops an arm and grows it back (autotomy, `RIG_STUMP`) — all of it reading the ring whole. Moved onto
appendages, every one of those would have to be rebuilt round a body's loose limbs, and the game would play differently. As pieces of the ring each
arm is shaped and placed by itself, a pair by default, and every behaviour holds.

Built (creatures_spec.js `PARTS.arms` `each`, `armsPlan`; parts.js `armRing` (an arm's own segs, ws, curl), `ringPose`/`ringCurl`; physics.js the
chain's `curl`; lab.js `labArmSel`, `labArmWrite`, `labArmAt`, `labArmMove`, `labArmAct`; creator.js `CRT.arm`, the arm's strip, `crtArmAdd`):
- **The arms as entries.** The arms part takes `each`: an entry an arm — `phi` round the ring, `len` and `w` (× the ring's), `sp` (its spread past
  the pose's), and its own `segs`, `ws` (each segment's width) and `curl` (a bend along it, in toward the axis: the grasp), `mirror` (and its twin
  at −phi). It is the ring's plan where given (`armsPlan`); the ring's count follows it.
- **The roster.** The soft-arm, arrow, coilshell, great, ortho, plumb, quill (the 2-4-2), the rasp (crawl), the lurker (fan), the watcher's raised
  four and the ringmouths' blank carry their plan written out as pairs: built as before to the bit (the same draws, every point, every vertex, every
  derived number). Rings of copies alike (the pall's, the veil's, the watcher's crawling four) keep their count until their first edit, when they are
  written out as pairs.
- **In the creator.** A click on an arm picks it (the rest of the ring stays; a click elsewhere on the ring picks another). Its handles are the
  appendage's: the tip dragged turns the arm round the ring, swings it out or in and lengthens it; a segment dragged bends it; the wheel thickens a
  segment or lengthens the arm. The strip: fewer or more segments, curved or straight, the mirrored pair (off: two arms of their own; on: joined
  with an arm across from it), another arm beside it, this arm off (Delete). Its twin follows mirrored. The arms tab's first tile is one arm pair:
  dropped on the body it goes on the ring at the angle where it was let go (on the midline, one arm).

Not done: the beak as pieces (it is one part already, `mouth:beak`, placed by itself); the ring's own radius and place per arm (each arm's root is on
the ring); the drifters' hanging rings (theirs hang, `kind` 2: no pieces).

## Eighteenth round (30 Nov 2026, v11.262): fins that do what their place says

The person, 30 Nov 2026, after v11.261: *"No change for the ring yet or anything."* (The ringmouths' arms stay pieces of their ring; no beak as pieces.)
And: *"I want to be able to place fins on top, on the side, etc. and have it actually affect the physics of movement without being arbitrary (well you
used the arm fin as a top fin and that reduced drag by 20% instead of 30%, etc). Open to your thoughts on this."* Proposed: one physical model for every
fin — a plate whose size, place and facing set its drag, how it steadies or unsteadies each axis, and its lift — then the fin placeable, then the turn
split and lift in play. Answered (30 Nov 2026): **convert all** (every fin through the model, the roster refit to stay close); **split the turn** into
yaw and pitch; **lift**, yes; **all three clades** get the placeable fin.

Built in this round (v11.262: the model; DESIGN, Creatures): every fin a part draws is a plate (`finPlate`: the fin trio, the skirt's lobes, the
keel, the gladius ridge, every flap of a paddle row, the tail's lobes, the tail plates and fan, the chain body's dorsal and lobes), and derive reads them
by one rule (`finForces`): drag by friction, edge and facing; steadiness about the body's middle on each axis against the body's Munk moment; lift.
The hand numbers went: the keel's streamline 0.85 and turn −0.2, the vertical paddles' 0.9, the fins' turn h × len × 3, the skirt's 0.4, the paddles'
0.5, the tail plates' 0.6 and 0.3. Derive now gives `turnYaw`, `turnPitch` (`turn` their mean, as play still reads one), `yawM`, `pitchM` and
`liftV`, for the next two versions: the placeable fin (v11.263) and the two axes and lift in play (v11.264).

## Nineteenth round (30 Nov 2026, v11.263): a fin you place

The person, 30 Nov 2026, on v11.262 (fins as plates): *"i tried 242 and it felt right"* — and *"go ahead with the fins"*.

Built (creatures_spec.js `PARTS.fin`, `FIN_STYLE`, `finDef`, `finFrame`; lab.js `labFinSel`, `labFinMid`, the handles' and strip's fin branches,
`LAB_SIZE.fin`; creator.js `CRT_STD` fin, its strip, the drop):
- **The part.** `fin` in every swimming clade's tab — a slowblood's `ray` (swept, tapering), a ringmouth's `fold` (nearly as broad at its tip), a
  hingeshell's `blade`. A flat plate: its root on the skin, its span out along the aim (yaw, pitch), its chord turned about the span by twist (0: along
  the stream); its outline span, chord, tip (over the root) and sweep; its thickness th (a share of the body's length); a mirrored pair unless on the
  midline; still (merged into the body: no draw of its own) or beating (`beat`: flapping about its root on the body's beat, a mesh of its own).
- **What it does** is its plate's (v11.262's rule): drag by its facing, steadying by where it is, lift lying flat; beating, a tail lobe's thrust for its
  area and the lobes' induced drag. On the finback: a dorsal behind the middle slows its left–right turn and leaves up–down alone; ahead of the middle
  it quickens it; a flat pair on the sides holds it up at a lower speed; beating, it swims faster.
- **In the creator.** Dropped from the tab it goes on the skin under the hand, aimed out of it and swept a quarter back — on the midline (within 6%
  of the body's radius) one fin, upright there. It slides over the skin when dragged. Its handles: the tip (drag: aim and span; wheel: span) and its
  middle (drag: sweep; wheel: chord). Its strip: twist either way, a narrower or broader tip, the mirrored pair, beating or still.

Next (v11.264): play steers each axis at its own rate, and a sinker's flat fins hold it up at speed.

## Twentieth round (30 Nov 2026, v11.264): the two turns and lift in play

The person, 30 Nov 2026, on v11.263: *"I do want the bar split into those two directions"* and *"I also do want your start on 11.264"*.

Built (player.js `faceToward`, `turnPaceOf`, `liftOf`; creatures_ai.js `seekTurn`; creatures_defs.js `defPhysics`; creator.js `crtBars`):
- **Two turns.** A body turns left and right at its yaw rate and up and down at its pitch rate, each its fins' (derive's `turnYaw`, `turnPitch`); a
  turn that is some of each goes at the two rates' ellipse along it. The player, and a creature in its chase. On the roster it shows in the
  hingeshells (the hose 186°/s left–right, 101°/s up–down; the sickle the other way, 33 and 53) and the eel; the slowbloods' fin trios steady both
  axes alike, the ringmouths have no fins to speak of, and a walker pivots on its legs.
- **Lift.** A sinker's flat fins carry it at speed: its sink drift is the share 1 − (v / liftV)² of what it was, none past liftV — the finback holds
  its depth swimming at anything over 1.6 m/s and settles at rest.
- **The bars.** Agility is two half bars side by side: left–right, then up–down.

## Twenty-first round (1 Dec 2026): sets as conveniences, the stat sheet, colour

The person, 1 Dec 2026, on v11.264: *"Makes a huge difference, I love it … It feels right too."* Then three asks, and a fourth:
- *"When the mouth pieces are given to you, you can click on them and mess with each in a great way. But the placement of the mouth parts is not
  adjustable if you don't place them all yourself. I would prefer being able to manipulate all the limbs of a mouth 'set,' those are just a
  convenience as opposed to a bundle you must move together. Perhaps shift allows you to click and bundle items and move them together."*
- *"We need some way to communicate what the bars mean below the name. Might be better to put something in the upper right hand corner, like a
  stat sheet or something from a bestiary. but Tethys style."*
- *"We need some way to allow for more color selection, while still being within the 'believable' range. Then we need to open it up to the
  non-believable range, so you can deliberately pick a nonsense color if you feel but can still choose a color and enjoy that process without
  breaking believability."*
- *"When you click on a limb, it selects the entire mouth piece, but shows the correct orbs/nodes for each limb part. When you rotate however, it
  immediately loses and you have to re-click. It should be more sticky."*

Asked, the person's answers (1 Dec 2026):
1. **An arm dragged goes round its mouth** (not anywhere on the body: an arm away from the mouth can't feed it); shift-click bundles pieces, and a
   drag of any of them moves them together.
2. **The stat sheet is labelled bars**: a small card, a word and a bar each, the number on hover; the bars under the name go.
3. **Believable colour is chosen by pigment**: each colour slot picks a pigment the clade can make or eat, then a shade within it.
4. **A nonsense colour is cosmetic and unmarked**: a switch opens the whole wheel; nothing else changes.

Built in v11.265 (lab.js `labArmAng`, `labArmDrag`, `labBundleTake`, `labBundleMove`, `labBundleSet`, `labSkinPolar`, `labHi`; creator.js
`CRT.multi`, `crtBundle`, `crtMultiOk`):
- **An arm by itself.** Taking up an arm of a ring (the ringmouths' arms, the soft-arm's to the pall's) takes up that arm: it slides round the rim
  under the hand (its entry's phi; its twin mirrored), and stays picked. The tip's handle still swings and lengthens it.
- **Bundles.** Shift-click puts an appendage, a fin or an arm into the bundle, or takes it out (the one picked joins first; one alone is a pick).
  The bundle is lit. Dragging any member moves them all by the same turn about the body's axis and, for the pieces on the skin, the same step
  along it — each set down on the skin where it lands, its aim turned with it; an arm in a bundle goes round its ring. A plain click lets it go.
- **Sticky.** A drag on the water turns the view and keeps what is picked; only a click on the water lets it go (shift-click on the water keeps it).
- Not yet: the ring is one mesh, so a picked arm's ring lights whole; its handles are the arm's.

Built in v11.266 (creator.js `crtStatRows`, `crtBars`; shell.html `#crt-stats`): **the stat sheet** — a card in the upper right, like the parts
panel: speed, turn left · right, turn up · down, acceleration, mass, length, a word and a bar each, the number in its place when the row is under the
hand (m/s; degrees a second; to speed in so many seconds; t or kg; m). The bars under the name are gone (the conception's budget stays there).

Built in v11.267 (creatures_spec.js `COAT_PIGMENTS`, `COAT_MINERAL`, `COAT_BACK`, `coatPigments`, `pigmentRgb`, `coatSlots`; creator.js `CRT.paint`,
`crtPaint`, `crtPadDraw`, `crtPadAt`, `crtPaintSet`; shell.html `#crt-paint`): **the painter**, the palette button beside the coats.
- **Slots**: the colours the body's coat carries, each a swatch of its colour now (the body's own colour one slot, by whichever names its builders
  read; eyes, mouths, claws and the gut never — they are the clade's). The name on hover.
- **Pigments** (the Colour section above, as a table): melanin (black, brown, tan — anyone, any food), carotenoid (red, orange, yellow — food grown in
  the light), ommochrome (red-brown to yellow — ringmouths only), the blood showing through (the clade's: copper teal, iron rust, vanadium straw; not a
  drifter), structure (blue to green — thin layers), pale (white to cream). A ringmouth's shell and its band take only the minerals (sulfide black,
  manganese, rust, lime): a shell is the water's chemistry. Each pigment a chip showing its range; its chemistry on hover.
- **The pad**: across, the pigment's ramp; up, its richness. A pigment's colours are the only ones the pad can give.
- **Free** (the rainbow chip, last): the pad becomes every hue across and light up — any colour; cosmetic, unmarked, nothing else changes.
- The first stroke makes the coat the body's own (a copy of the one it wore, filled from the clade's); the coats beside it still put a preset back.

The person, 1 Dec 2026, on v11.265–267: *"right now when you hover over the mouth, you should by default be hovering over it and not seeing the
entire thing in yellow. you should be seeing outlines on the individual tentacles/mouth parts and not the entire one. right now the 'hold' on the
particular limb is perfect. it just needs the yellow outline when you're hovering over them. we can ignore the whole 'bundle' idea outside of the
already implemented shift idea which is great."* Built in v11.267.1 (lab.js `MAT_HI_ARM`, `LAB_AHI`, `labArmOverlay`, `labArmLight`): the arm under
the hand lights alone — its triangles drawn again over themselves in the lit colour, on the ring's own moving buffers — and the bundle's arms the same;
every other part lights whole as before. Bundles stay the shift-click; nothing more is built on them. Asked whether the arm's mirror twin (which
moves with it) should light with it: *"Yes. Smart thinking"* (1 Dec 2026) — it does.

## Twenty-second round (1 Dec 2026): colour as tabs of whole palettes

The person, 1 Dec 2026, on v11.267 (the painter): *"the color pallete idea is very confusing to work with. I think it would be better if right now,
there were tabs for different colors based on plausibility. so just, some red tones for x material, some blue tones for y, etc. and when you pick a
color, you should be picking a pallete for the entire creature by default. then later we can add things like texture or things like counter shading for
some and not for others. Or counter shading degree, etc. Open to your thinking."*

Built in v11.268 (creatures_spec.js `COAT_ROLE`, `coatFromColour`, `COAT_GRID`, `coatTab`; creator.js `crtCoats`, `crtCoatTabs`, `crtCoatSw`; shell.html
`#crt-coat`), the v11.267 painter (slots, pad) struck:
- **Tabs by where the colour comes from**: the coats its kind wears (the game's own), then each pigment its clade can make or eat — melanin,
  carotenoid, ommochrome (ringmouths), the blood, structure, pale — and the nonsense tab last (a rainbow). The chemistry on hover.
- **Each tab twelve whole-creature palettes** (a pigment's ramp at four places, three richnesses; the nonsense every twelfth of the wheel). One click
  colours the whole animal: the body that colour, the belly its countershade (paler, duller), the marks (ridge, plates, legs, rim, comb, lines) a
  darker step, a hingeshell's valves a half step, the soft parts (arms, web, fins, flaps, float, crest) a softer one. Eyes, mouths, claws, the gut and
  the pale joints and jaw stay the clade's; a ringmouth's shell and band stay the water's, except under the nonsense tab.
- **Later** (the person's): countershading on, off or by degree; texture; per-part colour as a detail step.

## The ganglion (21 Sep 2026) — a design note for later, the person's

Abilities are to come from a **universal ganglion model**: a neuron cluster that drives a motor cortex, which contracts muscles — or communicates —
and a body will have **a long list of things it can do**, read off what it is made of rather than a key bound to a clade. Not this pass. What
stands in (v11.75, player.js `ABILITIES`): each of the game's abilities tied to the one part that makes it physically possible — ink the mantle
core, the stun a tail that swings, withdraw a coiled body with a shell wide enough to pull into, the ram's blow `weapon:ram`, shut the valves —
the first that fits on Q, none when nothing fits, and the three roster players exactly as they were. What the model would change: the list per
body instead of one key; the numbers of a blow from the muscle that delivers it (the finback's stun does not scale with the tail today — a darter's
is the same blow); communication (a call, a display) as an act of the same cluster; and disposition (LINEAGE §5's followers, §11.6) as what the
cluster does when nothing is asked of it. The ledger's `DEFS` for a custom body (LINEAGE §8.2) is the same gap from the other side: the model that
says what a body can do is the one that says what it eats and how it behaves.

## The size ceiling (20 Sep 2026) — what a monstrous animal costs

The person, 20 Sep, planning the sparkle's home as endgame (LINEAGE.md §7): *"The creature creator must be made with large creatures in
mind — think Sin from FFX."* This section is the audit that asked for. The short answer: **expressing one is nearly free and is done;
hosting one in the world is a real pass, and it is not needed yet.** Nothing here is a blocker for the creator work that comes first.

### Done in v11.67.2 (the cheap guards, no behaviour change at today's sizes)

- **`SPEC_SIZE_MAX` = 120 and `SPEC_SCALE_MAX` = 12 (creatures_spec.js).** Two numbers decide how big a body can be *expressed*, and
  they were bare literals in a markup string in lab.js: `size`, the half-length a spec **claims** (capped at 30), and `s`, the build
  **scale** the geometry is actually multiplied by (capped at 10). They did not agree — the geometry could reach 200 m while the claim
  could not exceed 60, so any large animal permanently warned *"longer than its size says"*. Now they are named knobs that match: the
  longest core (trunk `L`, extreme band 20 m) × 12 is 240 m, whose half-length is 120. **Found by looking**: setting the size field to
  60 in the lab changed nothing about the body, because `derive` reads `s`, not `size` — the size field is a claim checked against the
  geometry, and the scale field is the lever. Worth knowing before anyone builds the creator's size control.
- The rest of the chain needed no change: `validate` only *warns* past `CLADE_LIMIT` (it clamps part parameters, never size), and
  `compile`, `derive` and the part registry are all written in terms of `s`.
- **`c.nearR` and `c.stepR` (creatures_ai.js).** The update loop had two bare distances: 90 m (a body to push against; and the radius
  past which a juvenile may grow up or a hingeshell moult "out of sight") and 150 m (past which a creature steps every other frame).
  Both are now `Math.max(old, size × k)`. Every species in the roster is under 18 m, so **every number in the game today is unchanged**;
  a 300 m animal is pushed against, and animated at full rate, out to where it is actually still drawn. The old constants would have had
  a giant flickering to half-rate animation while filling the screen, and — worse — never growing up or moulting, because `!c.g.visible`
  is false for something that large at any distance.

### Already right, and why (no change needed)

- **LOD distances scale with size**: `lodNear = (45 + size×4) × Q.lodNear`, `lodFar = min(FAR×0.7, 120 + size×40)`.
- **`derive` is scale-invariant where it should be.** `thrust` and `area` both go as `s²`, so `thrust/drag` is constant under scaling and
  only the length term moves: `speed ∝ L^0.4`. Turn collapses correctly — `min(8, 8/L^0.85)` is 0.04 rad/s at 600 m long, about 2°/s,
  which is the right feel for something that size. Mass is `volume × density` with no clamp, so 10⁶ tonnes is just a number.
- **Hit capsules, holds, the gape and the edge** (COMBAT) are all relative to the bodies involved, and `compile` clamps capsules at the
  nose at any scale.
- **A big body already takes the far fog**: `spawn` swaps `MAT` for `MATBIG` on the far LOD at `size ≥ 6`, so a giant does not vanish at
  300 units the way a structure built with `MAT` does.

### Known and deliberately left (what hosting one actually needs)

Ranked by what would bite first. None of this is worth building before there is a reason to.

1. **A creature belongs to one cell.** `c.chunk`, `ch.creatures`, spawning, and unloading all assume the animal is *in* a cell of 215 m.
   Anything longer than a cell is in several, and unloading its home cell deletes it. The fix is the shape far.js already uses for big
   structures: an oversize list owned by the world rather than by a cell, with the cell keeping only a reference. **This is the one real
   architectural change**, and it is also the honest gate on raising `SPEC_SIZE_MAX` past a couple of hundred metres.
2. **The ledger prices per cell.** `SPAWN.n` is a capacity per 215 m cell; one animal spanning twenty cells is not expressible in it.
   This is the same mechanism `SEAFLOOR.md` §6 leaves open as "the range term" — a species whose individual occupies a range rather than
   a cell. One design serves both, and the giant is the clearer motivation.
3. **The far plane is 1600 m** (`Q.far`, 1000 on low), and under water it is the end of the world — `lodFar` clamps to `FAR × 0.7`, so a
   240 m animal disappears at 1.1 km while still subtending a large angle. Above water horizon.js already draws past the far plane; a
   giant wants the same treatment, which means a coarse bake in the horizon tier rather than a creature draw.
4. *(Built v11.71: `DERIVE_K.ceilL` 60 m, `ceilN` 4 — neutral under 30 m, flat past 60; and `DEFS` speeds are derive's now.)* **`derive`'s speed has no upper term.** `speed ∝ L^0.4` with a scale-invariant thrust/drag gives a 600 m body roughly six times a 6 m
   body's speed — tens of metres a second, which water does not allow. A wave-drag or power-limited term would bind at giant scale;
   any such term must be neutral below 30 m or it moves the whole roster, and `DEFS` speeds are hand-set anyway, so this is a calculator
   honesty problem rather than a gameplay one.
5. **Rig buffers cap at 39 chain points and 160 segments.** Not a blocker — a giant's appendage wants *longer* segments, not more, and
   `len` is already a multiple of the core's reference length — but a kilometre-long tentacle at believable segment length would exceed it.
6. **The lab shows the animal in the world**, and clamps it between the ground and the tide (`lab.o.y`): a 240 m animal does not fit in
   the water column at the peak. **And the lab's camera frames by `size` — the claim — not by the built geometry** (`multiplyScalar(5 +
   size × 2.5)`), so a big body is framed by a number that need not describe it: at `s` 12 the view is inside the animal (seen, 20 Sep).
   The studio the person wants (a neutral room, a turntable) solves both, and should land before anyone seriously builds a monster;
   whatever frames it should read the compiled bounds.
7. **Physics**: the per-cell collider hash and `solidPush`'s 3×3 query assume a body far smaller than a cell.
