# BEHAVIOUR.md — what the animals do

**Status (24 Nov 2026): pass 0 built (v11.228): the clock, the risk and the look; the player's bias struck; the bugs §6 lists fixed. Pass 1 built
(v11.229): the senses (§3b); the sky and the pall's lights in the step. The ringmouths' pass built (v11.230, §3c): the plumb's night, the quill's
stand, the arrows' pack and ink, the lurker's giving-up, the great a hunter; v11.230.1 the hangers' roam, the plumb's night under the surface, the
wider ranges (§3d). The slowbloods' pass built (v11.231, §3e): the water's warmth and the body's, the basker's basking, the herd's alarm, the
abyssal's forays, the chase paid from stamina. The hingeshells' pass built (v11.232, §3f): the strike as the only hunt, the valves, the dens, the
moult's cue, the hook's drop and climb, the scuttles on the flats. The drifters' pass built (v11.233, §3g): eating what they sting, the jelly with the
plankton's layer, the sailers' stranding. v11.245 (26 Nov 2026): the hover keeps station, never still (§2); the plumb's day roam twice as often and
faster, through the current and past the walls' colliders (§3d).** The person on v11.228: *"I play tested and enjoyed it, go ahead with pass 1."*
On v11.229 (24 Nov 2026): *"go ahead with the ringmouths pass and the plumb."* Next, the slowbloods (§4). Downstream of `PLANET.md` (each clade's deep decision is where its behaviour comes from), `CLADES.md`
(habitat at three scales: the range, the station, the clock), `COMBAT.md` (what a hold means; pass D is the person's predator pass) and `DIRECTION.md`
(the loop). The numbers live in `creatures_defs.js` (`BEHAVE`, `EYE_K`, `LAT_CLADE`) and `creatures_ai.js` (`CLK`, `REST`, `RISK`, `SENSE`, `SCENT`, `FREEZE`);
`DESIGN.md`, Creatures, has them.

## 1. The ask, and the person's answers

The person (24 Nov 2026): *"a widespread animal behavior overhaul, going clade by clade, role by role… Have creatures like the new hovering plumb
actually move, have a schedule, do things… Have animals that are predatory be more complex than simply aggroing when hungry (which works, but makes me
wonder if there are other mechanisms)… Make animals within the ecology distinct based on behavior."*

What there was (v11.227): eleven roles, dispatched in `updateCreatures`. Fifteen kinds shared the `hunter` role and differed only in numbers: past
`ECO.hungry` (0.4) it cast at 4× `detect` for prey, chased within `detect`, struck. Senses were one sphere, the same in every direction, regardless of
light (blood at 90 m and a glowing carcass the exceptions). Only the schools and the grazers had fear; an arrow, a needle, a hose or an eel is prey and
fled nothing. Only the swarm and the plumb's depth read the time of day; nothing rested. `findPrey` took the player at 0.7 of its distance.

The plan proposed and the person's answers (24 Nov 2026):

1. **The order: the parts every animal shares first, then a clade at a time.** — *"That's a fine order. Clock and risk first."*
2. **The player bias** (`findPrey`'s 0.7; PLANET: *"hunt the player because the player is prey-sized, not because it is the player"*). — *"Let's remove
   the bias for now."*
3. **Sight by light, for the creatures too** (BIOLUM §7.6). — *"Yes."* (Pass 1.)
4. **Readable predators**: some circle and inspect before they commit, so the player can see it coming and facing them or bolting decides it. —
   *"Yes absolutely."*

The rule over all of it is CLADES Open 1's (23 Nov 2026): *"If we do it right, it will all work just based off believable logic and physics."* Every
behaviour names its physical or biological reason; Earth is the reference for what works, never the template.

## 2. The clock (built v11.228)

The sim's own sun (`clockTick`, once a step from `clockH`; never `SKY`, which the drawing sets once a frame): `CK.day`, `CK.night` and `CK.dusk` sum to
one — the day from the sun on the horizon to full at ~11° up, the night full ~14° under it and gone ~3° under, dusk the changeover between (~2.6 game
hours, about three and a half real minutes, at each end of the day). `CK.hi` is the tide's height, low water 0 to high 1.

A kind's hours are `BEHAVE[kind].act`: `[day, night, dusk]` weights, blended by `CK`, and an optional fourth, the tide (+1 about only at high water, −1
only at low). A kind with none is about at every hour: below the light (the abyssal, the basker at its dark vents, the pall, the picker, the relict),
following its food (the filter feeders, the ram on the sifters, the sifters and the swarms), or with no brain to keep hours (the drifters).

| | the day | the night | dusk | rest | Earth's reference |
|---|---|---|---|---|---|
| arrow | 0.15 | 0.9 | 1 | hover | hover by day, hunt at dusk and through the night |
| ortho | 0.3 | 0.8 | 1 | hover | the slope's spear, about at dusk and in the dark; its pack comes up the slope with the dark (§3c, `BAND`) |
| great | 0.8 | 0.3 | 0.6 | hover | |
| plumb | 0.4 | 1 | 1 | its post | the layer it eats comes up to it at night (the nautilus's commute) |
| quill | 1 | 0.3 | 0.6 | its post | the shrimpfish feeds by day among the spines |
| gleaner | 0.15 | 1 | 0.8 | cover | the reef's night shift (v11.511): among the rock by day, out at dusk up the scent of whatever has died (90 m); near a hunter it stops and draws in, and goes only when it is close |
| lurker | 0.3 | 1 | 0.8 | its post | the octopus |
| watcher | 1 | 0.15 | 0.6 | cover | |
| rasp | 0.3 | 1 | 0.7 | cover | the limpet, the chiton: grazes the rock at night, clamped to it by day |
| darter | 1 | 0.1 | 0.5 | the school settles | a planktivore's school |
| needle | 0.6 | 0.1 | 1 | hover | the trumpetfish: dawn and dusk |
| grazer | 1 | 0.1 | 0.4 | floor | the herbivores' day shift; the herd lies down at night |
| ridge | 0.35 | 0.6 | 1 | slow | the jack, the grouper: the changeover's hunter; a mixotherm that never stops |
| eel | 0.15 | 1 | 0.8 | cover | the moray |
| crusher | 1 | 0.15 | 0.6 | cover | the triggerfish, the wrasse |
| scuttle | 0.2 | 1 | 0.6 | bury | the ghost crab |
| trap, hook | 0.4 | 1 | 0.8 | their posts | |
| flicker | 0.2 | 1 | 0.7 | the school settles | the demersal plankton that rises out of the weed at night |
| hose | 0.2 | 1 | 0.8 | cover | after the flickers |
| sickle | 0.3 | 0.7 | 1 | cover | |
| hood | 1 | 0.2 | 0.6 | floor | |
| lash | 0.3 | 1 | 0.8 | cover | |
| wedge | tide: +1 | | | cover | the surf zone's walker: about with the water over it, clamped at low tide |
| plough | 0.3 | 1 | 0.6 | bury | |

What the hours do (`awakeOf` → `c.awake`, read at each scan):

- **The hunt's threshold.** A hunter hunts past `huntAt(c)` = `ECO.hungry` + `REST.k` × (1 − awake): 0.4 in its hours, 0.85 at none of them. Hunger
  gets it up, so a starving night hunter hunts at noon. A trap's reflex threshold rises by half as much; an ambusher out of its hours looks only
  `REST.see` (0.35) of its radius.
- **Rest** (`restBegin`, `restStep`), under `REST.on` (0.35), up again over `REST.off` (0.5): *cover* — against a rock, a stalk or a structure's foot
  within `REST.r` (24 m; `coverSpot`, the moult's `hideSpot` test), the open floor where there is none; *floor* — lying where it is; *bury* — sunk into
  the sand to its back and eyes (`REST.bury`, `c.sink`; how the three of them lie is §2b); *hover* — in the water at `REST.lift` + its size over the floor,
  keeping station as a squid or a nautilus does (v11.245, `HOVER`, `hoverShift`: to v11.244 it held a point with its speed damped to nothing, and the
  person found the ortho "frozen" — 0.03 m/s, 0.1 m and 5° in a minute, ~45% of every game day): it drifts round its spot on periods of 37 and 53 s
  and bobs on 9 s (`HOVER.drift` 0.3 of its length, at least 1.5 m; `HOVER.bob` 0.08, at least 0.4 m), faces the way it drifts — into the current
  where it holds against one — and every 20–40 s (`HOVER.every`) shifts its spot 0.8–2 body lengths (at least 3 m, `HOVER.step`) within its home
  range, at no more than `HOVER.go` (0.1) of its speed over the ground — against the current it works at up to its cruise (v11.278: to v11.277 the 0.1
  was its effort against the current too, and a needle, 0.65 m/s of it, slipped downstream off its spot all its rest in a 0.7 m/s current): the ortho at
  noon 0.47 m/s, 12 m net and 287° in a minute, never still;
  *slow* — cruising on at `REST.slow` (0.45) of its cruise. One lying on the floor holds against the current, as one sitting does. A resting hunter takes
  only an easy meal that comes within `REST.see` of its detect (the moray bites the hand put in its hole); a resting grazer still flees.
- **The schools** settle out of their hours: their marks 0.8–2.5 m over the floor within 12 m of home, the members at `REST.school` (0.45) of their speed.

Not yet: the tide's other uses (the lee swinging round a pinnacle twice a day, CLADES; low tide stranding prey for the walkers, DIRECTION), the year (the
filter giant with the bloom, PLANKTON §6), the moon (a bright night is an emptier one for the visual hunters: pass 1), the temperature model that should
move the slowbloods' hours (PLANET Hooks; decided 12 Sep 2026).

## 2b. How a body lies (v11.481)

The person, 31 Dec 2026: *"Most animals seem to be sitting there floating around, or laying face down in the dirt on the ground. Maybe that's a sleeping
animation? Or a bug?"* — a bug, and on the plan to level the sleepers and clean up the strikes, then give them somewhere to go: *"Yes please. go ahead with 1
and 2."* This is the first.

**The rule: a body on the ground lies along it.** Asleep, waiting, eating or walking, its belly follows the slope under it — read from its own tail to its own
nose and a third of its length to each side, so a long one lies across a dip a short one follows — and its heading is the one it came with, its walk's, or its
food's (`lies`, `layDown`, `LIE`; creatures_ai.js). It settles at `LIE.down` (0.25 m/s) at most, turns onto the ground at `LIE.cap` (0.8 rad/s) at most, sinks and
gets up at `LIE.rise` (0.6 m/s). A body in the water, a hanger, a carcass, and one that holds or is held are none of its business.

**The cause.** A creature's facing follows its velocity. One that stopped over the floor had only the last of its sinking left to follow, which is straight
down, and then no velocity at all: it stayed as it was, on its nose. Since v11.228 every kind that rests on the floor stood so for the whole of its rest, 40
to 90° down, up to 2.7 m of a crusher under the sand. Two smaller ones beside it: a sleeper with a rock between it and its cover leant on the rock, off the
ground, all its rest (it lies down where it is after `LIE.stuck`, 4 s), and a scavenger ate up to a metre over its meal.

**On its own ground** (v11.511, `lieOver`). How high it lies is read where the body comes to rest. To v11.497 it was read at its resting place, which it is at from `REST.arrive`, 1.5 m: on a
slope one in three slept over the ground, most by a few centimetres and some by more than half a metre. Across a hollow it lies as much higher as keeps its nose and its tail `LIE.ends` (6 cm) out of the ground. A body
wedged under a rock is the exception: the rock holds it down (`coverSpot` looks for a gap by half its size, and a lash is longer).
A sleeper that is pushed along is laid again once it is `LIE.moved` (1 cm) from where it was laid (`layX`, `layZ`): a rock shifts a body without giving it any speed, so its speed alone did not say so.

**How deep** (`lieAt`). *bury* goes by the body's own height: `REST.bury` (0.48) of it, back to belly on its trunk's capsule, is out of the sand, so its back,
its head and its eyes show whatever its legs or its clearance are. (It was a share of the clearance, which is how high a body stands: it left a scuttle in the open.) The
others rest with the belly on the ground: `BEHAVE` `lie`, × the size, for the four whose clearance carries them over it (eel 0.12, wedge 0.1, hose 0.17, lash
0.28), and never higher than they stand. `c.low` is the share of its clearance it is at, eased; `c.lay` how it lies (0 not, 1 settling, 2 settled, and then
nothing is read). `c.sink` under 1 is what the senses read for buried.

**The eel's hole** (v11.507, longback.js `LKH`). The world has no holes of its own: its ground is a height field and its rocks are solid. What it has is gaps, so at
its hours of rest the eel looks at `LKH.tries` places within `REST.r` (then as many again, half as far again and on twice the slope) and takes the one most shut in
that its ring has room in: under water at the lowest tide, with a way out a quarter of the way round or more, and nothing solid between it and there. It comes to
the door (`c.coil` 1), goes out before it (2), backs in tail first (3) and lies in a ring with its face out and its lashes spread (4); `c.den`, `c.door` and `c.dside`
keep the place. Resting, it takes what passes within `LKH.tether` of its door and before its face (`lkReaches`), its tail still in, and draws in what it holds
(`LKH.haul`). At dusk it leaves by its door along its own folds (5). With nothing beside it, it lies in its ring in the open; on ground too steep for that, stretched
out where it is, like the others.

test/rest.js holds it: every kind, day and night, flat and slope, both tiers; the hole, with eels put where the ledger had them.

## 3. The risk and the look (built v11.228)

**The risk** (`riskOf`, 0..1): the prey's mass as a share of the hunter's, from `RISK.m` 0.08 (nothing) to 1 (whole) — `RISK.unarmed` (0.6) of it for a
body with no bite; `RISK.sting` (0.3) more for one with venom; × (1 + `RISK.hurt` × its own blood lost over `BLOOD.weak`) for a hunter already bleeding;
`RISK.weak` (0.7) of it off for a failing body (bleeding, soft, stunned, paralysed), half that for a young one or one held. **The need** (`needOf`) is the
hunger past the threshold as a share of the way on to starving. A hunter goes for prey only while need ≥ `RISK.k` (0.9) × risk, never asking more than
`RISK.cap` (0.95) — a starving animal takes anything it eats — and among what it dares takes the nearest by distance × (1 + risk). So a hook (1.1 t)
leaves a finback (1.8 t) until it is nearly starving and takes darters meanwhile; an ortho leaves a grazer (its bulk, its sting) until it is hungry; a
ridge (45 t) weighs a finback at nothing.

**The look** (the person's "readable predators"): prey that is watching the hunter — the player facing it (within 60°), a school or a grazer whose
threat it is — is not taken head on by a hunter that reads it (`BEHAVE.insp`), unless it is a mouthful (under `RISK.tiny` of the hunter's mass), failing,
or the hunter's need is past `RISK.reckless` (0.85). Instead:

- **a slowblood circles** (`'circle'`: the ridge, the needle, the crusher, the basker, the abyssal) — the shark at the seal: round it at `RISK.pace` of its
  speed, the ring closing from 2.4 × size + 2 m to 1.3 × size + 1 m as the look runs on (a hungrier one starts closer), a little under it;
- **a ringmouth holds off facing it** (`'stand'`: the arrow; the ortho has a look of its own since v11.493, §3c; the eel, which watches from its post rather than circling) — at its standoff
  (1.8 → 1.15 × size), sliding round, the ring's eyes on it, as the watcher stands;
- **a hingeshell never looks** — no pursuit, and nothing to read between its strikes (PLANET). Nor do the ambushers.

The prey's answer decides it (`inspectStep`). **Running** (moving away at `RISK.run`, 2.5 m/s) is chased — bolting is what a chase is for. **A back
turned** for `RISK.back` (0.7 s) is the opening. **Coming at it while watching it** (`RISK.close`, 0.6 m/s) drives it off after `RISK.deter` (3 s) ×
(0.5 + need) — a watch alone counts a quarter — and it leaves for `RISK.cool` (20 s), swimming `RISK.away` (40 m) off. The look lasts `RISK.insp`
(4 s, and up to 10 s more the less it needs); at its end it goes in if its need is `RISK.commit` (0.5) or more, else it leaves. The player's lesson:
face it, and back off toward cover; never bolt from what is circling unless the cover is close.

## 3b. The senses (built v11.229)

An animal notices another (`notices`) by its eyes or its lateral line, and smells blood and carrion down the current. The player is a body like any
other to all three: what it does decides — swimming in the open at noon is seen from a predator's whole reach, holding still in the weed at night is
hiding, bleeding upstream of a hunter is safer than bleeding downstream of it.

- **The sky in the step** (`clockTick`): the moon's height and phase, the eclipses (a total eclipse of the sun is an evening: the day goes, the night
  has not come — dusk), `CK.dayK` and `CK.moonL` (the swarms' layer and the plumb's station read them now, not the drawing's `SKY`), and `CK.lg0`: the
  surface's light, log10 of noon's, by world.js `LIGHT_P` (the sun, the twilight falling 0.35 decades a degree, a full moon 1e-5, starlight 1e-8).
- **Sight** (`sightOf`, 0..1 of the reach asked): the light at the body looked at — `CK.lg0` falling tenfold every 60 m (`LIGHT_P.dec`, the island's fed
  water) — through the eye's two numbers (`DEFS.eye`, `EYE_K`: where it sees nothing, where it sees all it can, log10 of the light):

  | eye | nothing | all | whose | |
  |---|---|---|---|---|
  | `ring` | −10.5 | −5.5 | the ringmouths | a ring of simple eyes, a predator's forward cluster: a cephalopod's eyes are among the best in the dim |
  | `two` | −10 | −6 | the slowbloods | two good eyes, a fish's |
  | `stalk` | −9 | −5 | the hingeshells | stalked compound eyes, duller in the dim |
  | `night` | −11 | −7 | the eel, the lurker, the arrow, the hose, the lash, the trap, the hook | wide pupils and a tapetum (PLANET's eyeshine is its reflection) |
  | `deep` | −12 | −8 | the abyssal, the basker, the relict, the picker, the pall, the veil | tuned to the deep's own lights |

  PLANET's numbers fall out: noon's light reaches −6 at −360 m and −10 at −600 (big eyes see daylight to ~−600 in fed water), a full moon −6 at −60;
  starlight at −55 gives a fish's eyes 0.45 of their reach. Above the eye a body is a silhouette (`SENSE.sil` 1.5 decades × the sine of its height over
  it); a still body is seen at `SENSE.still` 0.35 of the reach plus `SENSE.big` 0.08 a metre of its size (motion gives the small away; an 18 m ridge
  still is seen whole), a moving one at all of it from `SENSE.move` 1.5 m/s; a body that matches its ground (`c.crypt`: 0.25 for the countershaded
  type, + 0.5 × its morph's favour at its place, read at its spawn — VARIETY's selection by the hunters now does what it was for) or is buried takes
  `SENSE.crypt` 0.6 of that off; one in the weed (`coverOf`: the canopy station's envelope, where the kelp stands from the floor to the surface) 0.5.
  The drifters have no eyes.
- **The lateral line** (`hearOf`, m): `DEFS.lat` × the hearer's size (`LAT_CLADE`: the slowbloods' canals 2.0, the hingeshells' comb 1.6, the
  ringmouths' epidermal lines 1.3; the eel 2.6) for a body moving at `SENSE.lat` 1.5 m/s or more, nothing under 0.2, × the square root of the felt
  body's size over the hearer's (0.4–1.6). Light-blind; a still body is silent (DIRECTION: *"a lateral line makes a still hunter invisible and a moving
  one loud"*). In the dark at −55 a ridge feels a swimming finback within 8 m and sees it within 21.
- **Scent down the current** (`scentFrom`, `plumeK`; COMBAT §10.6, *"downcurrent is the true direction of a scent"*): blood (combat.js `findBleeding`)
  and carrion (`findCarcass`) are smelt from `SCENT.down` 1.6 × their reach by a nose downstream of them and `SCENT.up` 0.2 × upstream, as the current
  runs to `SCENT.v` 0.25 m/s; in still water as before. A clutch is smelt as it was (from half the distance, the current aside).
- **Prey** notice with the same senses: a school's threat is a hunter of its kind it notices within 14 m (its members' eyes and lines), a grazer's the
  player within 8, a big predator within 18, its own within 7. At night a school sees its hunter late; a resting one feels it only when it moves close.
- **Freezing** (`DEFS.freeze`, `FREEZE.bolt` 3 m): the cryptic grazers — the rasp, the scuttle, the wedge, the plough, the cinder — hold still at a
  threat they notice beyond 3 m and their size (buried ones stay under; a hingeshell clamps its valves: the anim's `st.soft`, PLANET's *"clamped shut
  when threatened"*), and bolt when it comes closer. Still, they are seen late.
- **The watcher** is curious about the player it notices. Benched since v11.482 (the person, 31 December 2026: *"it just stares at you. so odd"*): none in the world until it comes back as an animal that explores the reef.

Not built (left for the clade passes): the player's own crypsis (its coat against the ground: `c.crypt` is the world's animals'); a lit body seen further
(a lure's draw on prey: BIOLUM §7.11); prey seeking cover as it flees; a flight distance by kind beyond the three ranges; hearing.

## 3c. The ringmouths (built v11.230)

PLANET's ringmouths are *"fast, clever, short-lived … packs … intelligence and manipulation"*, a ring of eyes for motion, the jetters' ink. The pass:

- **The plumb's night** (`updatePlumb`, `PLUMB`; the person's first ask, 24 Nov 2026: *"have creatures like the new hovering plumb actually move, have a
  schedule, do things"*). The nautilus is the reference: it rests deep on the reef's slope by day, climbs the wall at night to forage — mostly by smell, for
  carrion — and sinks back at dawn. A plumb hangs at its wall station and ambushes there (v11.223), climbing with the layer at dusk; hungry at night,
  after `PLUMB.wait` 15 s with nothing under it, it leaves the wall to forage (`'forage'`): legs at `PLUMB.jet` 0.8 m/s to points within `PLUMB.range`
  90 m of its station, at the layer's depth over the floor there, leaning into its way, dropping on what passes under it as at its post. It smells
  carrion down the current from `DEFS.scav` 150 m (`findCarcass`'s plume, §3b) and goes up the scent to eat at it (`'feed'`: its arms reach
  `PLUMB.reach` 3 m down past its clearance, `plumbFeedR`) — never under its shell's floor. Fed (`PLUMB.full` 0.15) or at the dawn it goes home to its
  wall. **The trim** (CLADES, The hanger: *"pump bore ∝ L², gas ∝ L³ … a giant stays at one depth"*): a plumb follows the layer's climb by its size
  factor (`trimOf`: all of it to `PLUMB.trim` 1.2, none from 1.45), and climbs at `HANG.rise` over that factor — the young and the typical rise every
  night, the oldest few (30 m and more) hang at their day depth. Not built: neighbours spacing on a wall, the tide swinging them round a pinnacle.
- **The quill's stand** (`phaseOf`, `QUILL`): a stand sways and drifts as one (its phase the stand's `STAND` 6 m square's, not each animal's); when
  one notices the player within `QUILL.alarm` 8 m or a hunter of 4 m or more within 12, it and its standmates within `QUILL.stand` 4 m slip down into
  the stalks, under their band, and hold still, hunting nothing, for `QUILL.hide` 20 s. Among the stalks the player is covered: a quill sees it there
  within about 4 m (§3b).
- **The arrows' pack** (`packCall`, `flankPt`, `PACK`): when one takes on prey, its idle packmates within `PACK.r` 30 m (past hunger `PACK.join` 0.2)
  join it on the same prey, and in the chase each comes in from its own side — half the pack left of the line to the prey, half right, by up to
  `PACK.flank` 9 m, straight in from `PACK.close` 6 m: a school pressed from two sides has nowhere to turn. **The ink** (`inkEscape`, `INK`): an arrow
  inks when a hunter chasing it closes within `INK.near` 5 m, or when it is taken hold of and lives (a jaw's first bite takes a small one outright),
  once in `INK.cool` 25 s: its cloud hides it from every eye for `INK.hide` 6 s, its chaser loses it with a chance of `INK.slip` 0.6 and leaves it for
  `INK.lose` 4 s, and it jets off from what came at it.
- **The lurker gives up a post that does not pay** (`LURK`): hungry in its hours, `LURK.give` 90 s at its post with nothing taken, it crawls to another
  among the rock within 24 m (`coverSpot`) — Earth's sit-and-wait hunters' giving-up time (the marginal value theorem). The hook keeps its place up in the
  structure.
- **The great hunts** (`DEFS.great`: role `hunter`, prey the player, the grazer, the eel, the plough — the shelf's bodies of a tonne and more, not the
  lurker, which it cut by a third on the ledger; a ringmouth's look, `insp` `stand`): its ram is its bite's opening blow (`landBite`: the prey stunned, then the beak). To v11.229 it was a
  `coil` that rammed the player and ate nothing; the role is struck. Its forward capsule ended 1.3 m into its arms, so a prey's body was held 1.6–2.5 m
  off its beak at contact; it ends at the beak now (`SPECS.great`), the arms before it their own chains. The crusher is not its prey: its plates kept
  the beak a metre off even so.
- **The orthos' packs** (v11.493, src/orthos.js; the person, 31 Dec 2026: *"Orthos need to be more exploratory, threatening and curious. Orthos should represent
  the threat class below ridges, that terrorize smaller creatures with their speed and potential for tiny outline despite larger size. Orthos could fight in
  packs to hunt you, but don't."*). To v11.486 an ortho was alone, hovered, and chased you down 3 to 6 s after you could have seen it. Now each is one of a
  pack, a record beside `schools` (`BANDS`):
  - *Who.* `BAND.size` 3 as a rule, two to four. The world has no more of them. The slope holds an ortho to about eight cells, so the first to load
    calls in whole animals out of the shares of the cells no one is in (`bandGather`, `GATHER`): the ledger's total is the same, and when their cell
    unloads what is over is shared out again where there is room (`bandScatter`). One that roves past its cell's edge while you are near is handed to
    the next (`bandKeep`).
  - *Where* (`bandHour`, `bandLeg`): from sunset to first light over floors of 46 to 68 m, the reefs' edge; by day over 112 m and more, where they rest
    as they did, in a hover, unless hungry. Their legs never go over a floor above 40 m, and a school is worked over 26 m of floor at the least
    (`OUT.school`), so never in a bay's middle. They go in legs of 55 to 115 m, stop a little, and now and then go round a big rock.
  - *The look* (`LOOK`, `lookStep`). A pack that is fed, or not sure, sends one. It comes on in pulses with its spear on you: seen end-on, 8.5 m of shell
    is a disc 1.3 m across that does not cross the view but grows. It stands 1.8 of its lengths off, 15 m at the most for a big one (`standAt`; in
    the dark your own light catches its shell there, up to a fifth brighter than the water; at 21 m it is as bright as the water and
    gone, past 28 a dark disc again), shifts to another side of you, comes nearer behind your back, backs off shell first when you rush it, and the
    second time goes for good. It lasts half a minute or so. The others hang back. They look at a carcass, a big harmless animal or a big school in the
    same way.
  - *The arms are the sign* (arms.js `armAim`): shut together before it for as long as its spear is on what it weighs up, a twentieth of its length to a
    side, where they stand an eighth of it out as it swims. They open in the last body's length of a strike that is meant.
  - *The hunt* (`RING`, `ringStep`, `bandHunt`). One stays before you, end-on. The others go round out of reach to your side and below. The first run at
    you is a feint, across before your face at full speed with its arms shut. Then one strikes at a time, always one you are not looking at; the next
    goes as you turn to the last. A miss goes on past you and round, it does not stop beside you.
  - *Got away from* (`OUT`, `RING`): above 15 m, over a floor above 32 m or in thick weed for 5 s; by turning to each as it comes, which it does not
    finish (it goes by wide; four misses and they lose heart); by swimming at them, which breaks the pack for half a minute to a minute and then it may
    come back once; and they give up if one of them is badly hurt. After a look or a hunt no pack has to do with you for 25 to 45 min (`BAND.you`), and
    it keeps off you.
  - *One by itself* (`bandLone`) looks as a pack does, and hunts only what weighs no more than an arrow, or you once you bleed, or you when you are a meal.
  - *A meal* (v11.499, `MEAL`, `bandMeal`; the person, 31 Dec 2026, having played an arrow among them: *"I am a tiny unarmored creature it can just grab, so it should honestly just attack me on sight or after observing me
    closer. I am food to it. But if I were an ortho, I'd totally get the three backing off if I ran at them. Even if I was smaller than all three were individually"*). All of the above is for what could hurt one. To v11.493 it was
    for an arrow too: 210 kg (80 since v11.506) to its 6 tonnes, which the read every hunter has (§3) calls no risk at all, and the pack never asked it. Now what the read calls none (`MEAL.risk`) is food. They go for it at 0.6 of the hunger they need for
    others; one comes close before it, as ever with its arms shut; no feint; the first strike is meant, a strike is not broken off because it turns to them, and one by itself does the same. If it runs, the nearest runs it down
    (`MEAL.run`). **Coming at them** still scatters all three: pointed at one, at 2.5 m/s or more, for 0.6 s. But they go no farther than out of its sight, keep level with it there (`MEAL.shadow`), and come back at their full speed, which is more than an arrow's: a rush buys the time to get to cover, no more. The second time they are back sooner than the
    first; each time it takes more to move them, and past the third they stand. They have learnt that nothing comes of it, for as long as this meeting lasts. The light, the shallows and the weed save it as before. The first use of
    `MINDS.md`'s read, and of a ringmouth that learns.
  - *Distances are in its own lengths* (v11.511): how far off it stands, comes round and runs a feint from, and how fast it goes round you, since it is 8.5 m long and not 11 (the wound shell). Only the light's reach stays in metres.
    And a meal asks for no courage: a pack hunts at a hunger of 0.3 whatever weighs under about a fifth of one of them (`MEAL.risk`), by share and not by kind, so an arrow is food to them at any size it is given.
  - *Below the ridge* (`bandBigger`): a hunter of three times its mass that they notice within 75 m ends any look or hunt, and they go the other way.
  - *What fears them.* A school opens to both sides of a spear and closes behind it (`spearFlash`), and a pack works one for up to two minutes, a fish
    at a time, `RING.catch` 6 at the most. A needle that sees one goes for cover in the rock (`spearScare`).

Not built in the pass: reputation (DIRECTION: *"some species remember"*); the watcher watching other animals; the pall's lure's meal (BIOLUM §7.11, the
person's); the ortho's spear as a jet; the plumb's demigods (LINEAGE §7c.6).

## 3d. The hangers roam; the ranges by survival (v11.230.1)

The person on v11.230 (24 Nov 2026): *"For the ringmouth plumbs, it would make more sense if they moved somewhat, as opposed to being a direct earth
copy that just floats there … some roaming or even just a small radius with a small wander chance"*; the quills *"should roam like any other animal in
the game … This goes for the plumbs as well"*, and *"they can spawn as one, but don't have to"*; on the plumb's rise, *"they would be easier to tell if
they roamed at like -10 to -20 feet below the surface … without movement laterally the verticality change doesn't read right"*; and on range: *"can
this animal go here and survive? is a big open area lethal for them? Where can they make it? Then put them there to expand their range … why can't
there be squids out in the shallows, or in the open ocean the way there are a billion slowbloods?"*

- **The day's roam** (`ROAM`, `plumbRoam`, `standFollow`; the state `'roam'`): by day, sitting, a hanger moves its station now and then — a chance a scan
  that comes every `ROAM.hang.every` 90 s on the mean for a plumb, `ROAM.stand.every` 25 s for a quill — `step` (10–30 m; 5–15) off, never past `leash`
  (50; 40 m) from its **post** (`c.post`: where it was placed, a wall's foot or a stand's point), in still water (`STATION.lee`), a quill of the weed
  among the stalks; it jets there at `jet` (0.35; 0.5 m/s) leaning into its way, takes what passes under it on the way, and sits: its station now. v11.245
  (the person, 26 Nov 2026: the plumbs "barely moving … almost stationary"): every 45 s at 0.6 m/s for a plumb, its jet made good over the ground in any
  current (`HANG.head` 1: the tide runs 0.3–0.8 m/s at the walls, over the old jet's 0.42 through the water, and a roam stalled for minutes), its new
  station settled where its body can hang (`hangSettle`: out of the walls' colliders, still a step off), and a roam that makes no `ROAM.gain` (1 m) in
  `ROAM.stall` (10 s at its start, then 5) — a solid in the way, a kick off one as it climbs — stops where it is (`c.roamD`, the nearest it came). A
  stand goes together — one moves and its mates on the same post come, each keeping its place — and holds its phase (the post's square, `phaseOf`).
  A quill that takes fright on the way stops and drops into the stalks where it is (`quillHide`).
- **The plumb's night under the surface** (`plumbY`, `PLUMB.surf`, `plumbWait`, `hangGo`): every plumb leaves its station at dusk, hungry or not, after
  its own wait (`PLUMB.wait` × 0.5–1.5), and roams the night with its shell's top 3–6 m under the surface (`HANG.surf` and `PLUMB.surf` 3 more) — past
  the layer, which stays at 35–80 m: the dark hides a shell near the surface, and what the layer feeds comes up under it. It goes across by its jet and
  up by its gas at once (`hangGo`), so the dusk's climb is a slant out from the wall. Hungry, it drops on what passes under and smells carrion as v11.230;
  fed, it roams on; after a strike or a meal it roams on; at the dawn it goes home. The trim holds: the old giants roam at their day depth. Its legs keep
  off shoals: the floor at the goal and along the way stays under it by its arms' reach and gap (`hangFloor`, `hangPath`), or the floor clamp lifted its
  shell out of the water over a reef top.
- **Fixed**: a hungry plumb that found nothing at night foraged on through the day (its day's activity 0.4 is over `REST.on` 0.35, the exit v11.230
  used; it now leaves at `REST.off`, as it came).
- **The wider ranges** (creatures_defs.js `SPAWN`'s last rows; a row's own stations `st`, `stOf`; `mid`, the creature's `pel`). The plumb's wall is
  cover, not a need: a hung body needs still water (a mast in a current), so plumbs hang off the walls too, over the slopes and the flank (`st` `lee`,
  floor −600 to −40, 0.4 a cell against the wall row's 12, which is where they are thick). Quills alone in the weed (1 a cell), and alone past it in the
  shallows' still water — turf, rock, sand — where their prey is (0.4; out of the stalks they have no cover). An arrow pack in the open water over the
  upwelling with the sifters it hunts (1.2; `mid`: placed in the column, and its wander keeps to its depth there, not the floor's — most squid on Earth
  are oceanic). The numbers were cut from the first draw (the open plumbs 1.5 and the quills 1.2 put 7× and 3× their kinds on paper). The question as a
  whole — every kind's range by where it can live — is the person's, for another session (§8).

## 3e. The slowbloods (v11.231)

The person (24 Nov 2026): *"go ahead with the slowbloods pass."* PLANET's slowbloods are ectotherms: *"activity is a function of water temperature,
so the shelf is home, the vent field is the deep exception where the big active ones bask between hunts, and the cold deep belongs to gigantotherms
(big enough to hold heat: the abyssal) and the torpid"*; the ridge a mixotherm. PLANET's Hooks asked for *"a temperature model `temp(x,z,y)` … one
function, one multiplier in the hunters"*, and DIRECTION's decision 2 said yes to it.

- **The water** (creatures_ai.js `TEMP`, `waterT`, `tempAt`): `TEMP.top` 27 °C in the mixed layer down to `TEMP.mix` −60 (the shelf's base), falling
  through the thermocline to `TEMP.deep` 3 °C with an e-fold of `TEMP.L` 200 m — 14.9 °C at −200, 5.7 at −500, 3.2 at −1000 (Earth's tropical ocean:
  ~15, ~6, ~4) — and over a vent (world.js's `heat` field) `TEMP.vent` 40 °C more at full heat on its floor, falling off with height by `TEMP.ventH` 60 m.
- **The body** (`THERM`, `thermTick`; creatures_defs.js `THERM_F`, `BEHAVE.therm`): a slowblood's warmth (`c.bodyT`) follows the water's, read once a
  second, with a time constant of `THERM.tau` 20 s a metre of its length — a big body holds its heat, so the abyssal's floor is its bulk's lag as well,
  and a basker that leaves its vents cools over minutes. Its activity (`c.therm`) is `THERM.q10` 2 to the tenth of its degrees under `THERM.opt` 27, never
  under its kind's floor: an ectotherm's 0.25, the ridge's warm muscles' 0.8, the abyssal's and the hoop's bulk's 0.85, the torpid stone's 0.75 (it does
  little enough that the cold takes less from it). It scales the body's speed (combat.js `slowOf`), its turn (`seekTurn`), its reach of notice
  (`findPrey`, the grazers' threats) and its hunger's clock (`hungerTick`: a cold body starves slower — PLANET's torpor). On the shelf it is 1: the pass
  changes the slope and the deep. A grazer on the terraces at −150 is at 0.55, an eel at −250 at 0.36. The schools are not in it (their motion is
  the school's), nor the ringmouths, the hingeshells or the drifters; nor the player — see §8.8.
- **The basker basks** (`BASK`, `baskStep`, the state `'bask'`): cooled under `BASK.go` 0.55 it leaves what it is doing for its vents (its home, over
  the floor where the bubble is hottest) and lies there until `BASK.warm` 0.92, taking what comes within its resting reach; a chase that cools it to
  `BASK.go` × `BASK.quit` 0.8 it gives up.
- **The herd's alarm** (`HERD`, `herdCall`): a grazer that notices a threat flees it and calls its herd within `HERD.r` 12 m, which flee the same threat
  for `HERD.hold` 3 s; each that flees on another's call calls on in turn, `HERD.step` 0.5 s shorter, so the alarm runs through the herd as a wave
  faster than any one sees the threat, and dies out when the threat is gone.
- **The abyssal's forays** (`FORAY`; PLANET's roster: *"the rim, forays below"*): a quarter of its wanders over the deep go `FORAY.dy` 120–320 m below its
  home's depth — past the oxygen minimum's top, which the open water's other hunters keep above — to −900 at the most and 20 m over the floor, after the
  ortho (to −800); its bulk keeps it at 0.85 there.
- **The chase paid from stamina** (`CHASE`, `chaseStam`; COMBAT §11 pass 4 — the person, 19 Nov 2026: *"Hunters may outrun you in a short burst …
  Yeah that's totally fine"*): a hunter chasing sprints at 1 + its clade's share over its speed (`CHASE` 0.6 a slowblood, 0.5 a ringmouth, 0.25 a
  hingeshell) while its stamina lasts (combat.js `STAMINA`: full, then fading to the clade's floor — a slowblood's 6 s and 6 more), the chase draining
  it as a struggle in a hold does, and gives up a chase it has not closed when it is spent (`CHASE.give`); its breath comes back at rest. To v11.230 a
  hunter ran at its speed after the player for as long as it could see it (and at 1.6 falling to 1 by 6 s after anything else). The escape is now the
  hard turn as it commits, or outlasting its sprint: a ridge kept 16 m off is spent and gives up at ~12 s.

Not built in the pass: the player's cold (§8.8); the schools' (their motion is the school's); the seasons in the mixed layer; the stone's own strike in
the cold (its notice and hunger only).

## 3f. The hingeshells (v11.232)

The person (25 Nov 2026), on v11.231: *"go ahead with the hingeshells pass. tested and merged. looks good, being hunted seems OK."* PLANET's
hingeshells: *"an exoskeleton that must be shed … shed carapaces on the floor, dens in the rock, and a soft state after each moult"*; *"they cannot
undulate … burst and coast, poor turning, explosive grabs. None of them wins a chase; the terror is the strike"*; the hinge *"raised when swimming or
walking, clamped shut when threatened and through the moult"*.

**Since v11.511 they are in closed plates** (CLADES.md, "the hinge"): what is said of valves below is the scuttle's leaves only; the others hold still at a threat and lie low in the moult. And `HINGE.chase`'s
8 s are counted from when it last came a metre nearer (`gain`), a hunter that gains nothing leaves out its glide (`press`), the hook lies on a face of rock (`perchSpot`) and the trap comes up out of its sand at
what passes over it and sinks back (`LEAP`).

- **The strike as the only hunt** (creatures_ai.js `HINGE`; `DEFS.hinge`: a hingeshell hunter that strikes — the hose, the sickle, the hood, the lash,
  the ram, the relict): no sprint (`CHASE.hingeshells` 0; it was 0.25 in v11.231), and a hunt with no strike begun for `HINGE.chase` 8 s, or whose
  strikes have missed `HINGE.misses` 2 times, it gives up. It closes on its burst and coast and strikes, or lets the prey go. Its strike is unchanged:
  the sickle's lunge is 17 m/s against its 9.4 cruise.
- **The valves** (creatures_spec.js `VALVE`; on the creature's own clock, its `t0` in it): at rest (under `VALVE.still` 0.3 of the anim's speed) they breathe —
  raised by up to `VALVE.lift` 0.1 rad over their resting lift and lowered again over `VALVE.p` 5 s, each animal out of step with its neighbours; walking or swimming they are up
  as before; clamped at a threat (the freezers, v11.229) and through the moult they are shut.
- **The dens** (`DEN`, `denSpot`, `toDen`, `inDen`; `DEFS.dens`: the hingeshells that rest in cover — the wedge, the lash, the hose, the sickle; the
  creature's `den`): the first cover it rests in is its den, and it goes back to it to rest while within `DEN.r` 60 m. A grazer with a den (the wedge)
  bolts for it at a threat it cannot freeze out, when it is within `DEN.flee` 18 m and not toward the threat, and clamps in it. In its den (within
  `DEN.at` 1.5 m) it is covered as the weed covers (`coverOf`: seen at half the reach).
- **The moult's cue** (`premoult`, `awakeC`, `MOULT.cue` 1; LINEAGE §12.34, agreed 22 Sep 2026: *"the valves stop raising, the coat dulls, a hint in
  the last hour"*): in its last game hour before a moult a hingeshell's valves stay down and it is out of its hours — it goes to its rest (its den, if it
  keeps one) and hunts only starving. The moult still waits for no one to be looking. **The soft window** (§12.34: *"whatever is believable in nature
  for animals of that size that moult"* — a decapod is soft for a twentieth to a tenth of its intermoult): `MOULT.soft` 0.5 → 1 game day at unit mass,
  5% of `MOULT.every` 20 (it was 2.5%), the start's soft share (`MOULT.frac` 0.05) the same now. **It is the player's too** (line.js runs the world's
  `MOULT`): a hose player is soft 1.36 game days after a moult, 54 real minutes (27 before) — §8.9.
- **The hook** (`HOOK`, `hangSpot`; `DEFS.hook.below` 0.3): it takes only what passes under it (a third of the distance down at the least) and drops
  on it; it climbs back to its post at `HOOK.climb` 1 m/s (4 before); hungry in its hours with nothing taken for `HOOK.give` 120 s it climbs to another
  post `HOOK.step` 6–20 m off. (To v11.231 it never moved.) **Its post is a face of rock or a steep slope as long as it is** (`perchSpot`, v11.511; `HOOK.lies`, v11.NNN): there is rock behind six places of it, head, tail, sides and
  between, and nothing stands out of the face before it. **Where no face will do there is no hook** (v11.NNN): a cell is asked at six places for each one it is owed and then goes without, and one that is off its post goes by
  the ground: down to the floor at `HOOK.fall` 2 m/s, across it to the foot of a face, and up (`hookWay`). One that finds no face lies on the floor till it does.
- **The scuttles on the flats** (`TIDEW`, `tideFlat`; `BEHAVE.scuttle`: `tidal`, and a fourth `act`, −0.5, less about at high water): in its hours at
  low water (the tide under `TIDEW.lo` 0.35) a scuttle's wanders go to the wet sand just above the waterline (`TIDEW.band` 0.2–2.5 m over it) within
  `TIDEW.r` 60 m of home — the water's scuttles walk up out of it, the strand's down to it — and back with the flood. No fish follows it out.

Not built in the pass: the coat's dulling before a moult (the coat is the kind's shared geometry; a creature's own tint would be a new channel); the
cue on the player's own moult; the dens of the buriers (their bury is anywhere); the clamp as armour (a clamped valve as the covering a bite meets).

## 3g. The drifters (v11.233)

The person (25 Nov 2026), on v11.232: *"Let's do the drifters while I test this out."* DRIFTERS.md: *"No eyes, no brain, no intent — a drifter cannot
hunt, only sting what touches it"*; *"what they eat: small swimmers and plankton stung on contact and hauled to a mouth"*; and its open list — the
sailers' stranding, what eats them.

- **They eat what they sting** (creatures_ai.js `DRIFT`, `driftTouch`, `driftHaul`, `driftEat`): a body small enough to haul (`DRIFT.take` 0.5 × the
  drifter's size: a jelly takes a darter, not a needle) that touches the bell and the column of arms under it (`DRIFT.arms` 1.7 × its size down) — or,
  for a sailer, any of its simulated lines (`DEFS.lines` of a line point) — is held at a chance of `DRIFT.p` 0.35 a `DRIFT.scan` 0.25 s scan: paralysed,
  drawn to the mouth under the bell or the float over `DRIFT.haul` 5 s and eaten whole; the drifter digests `DRIFT.full` 90 s before it holds another.
  The player is stung, never held. `POP.stung` counts them; test/live.js holds them under 6 a minute round the player.
- **The jelly goes with the plankton** (`DRIFT.rise`, `BEHAVE.jelly.layer`): it climbs and sinks with the swarms' daily layer (`swarmDepth`) at 0.1 m/s,
  as Earth's lit-water jellies follow the zooplankton up at dusk — so it is where the plankton and the fish that eat it are. The deepbell keeps below
  the light.
- **How often**: rarely. Over five minutes at each of three places on the shelf (330, 0; 900, 0; −200, 300), with five drifters and some 500 small fish
  loaded round the player at the first, no fish touched a drifter (the closest pairs 6–11 m in the samples), and test/live.js's runs held none: about one
  drifter a cell, in a sea. A ribbon swung through a jelly loses one in seconds (test/drifters.js). A jelly with a fish in it is a find, not a sight.
- **The stranding** (`STRAND`, `BEHAVE.sailer.strand`): a sailer with under `STRAND.depth` 0.4 m of water under its float — the wind's work on the
  windward shore, or the ebb's on the flats — grounds and dies; its body lies on the sand as carrion, and the strand's scavengers (the scuttles) come to it.
  The old ones were already flora (flora.js `stranded`, v11.16: dead sailers on the windward strand); DRIFTERS.md's open note was stale. The great sailer,
  the landmark, does not strand.

Not built in the pass: what eats a live drifter (§8.10, the person's); the buttons' fleets drifting as a fleet (flora instances moved per frame — a cost
for a look); a fish's shelter under a jelly (Earth's juvenile jacks and butterfish).

## 4. The plan (the passes)

0. **The clock and the risk** — built v11.228 (§2, §3, §6).
1. **The senses** — built v11.229 (§3b), but for what §3b leaves (the bucketing was not needed: §7). As planned: (PLANET Hooks "detection modes"; DIRECTION "senses per clade"; BIOLUM §7.6, answered yes): sight by the light at the animal's depth
   and hour (`lightPhys`, the moon), by the target's motion and by its contrast against its ground (the morphs' place: a dark one on dark rock is seen
   late — VARIETY's favour then has a gameplay reason); the lateral line, short and light-blind, loud for a moving body and silent for a still one;
   scent carried downstream (`currentAt`), for blood and carrion (COMBAT §10.6, pass D). Prey with the same senses: a flight distance per kind, freezing
   for the cryptic, cover. The pall's lights moved into the step (§6). A cell's creatures bucketed for the scans (§7, the cost).
2. **Ringmouths** — built v11.230 (§3c), but for what §3c leaves. As planned: the plumb's night (off its wall into the risen layer to hunt, scavenging by smell up a carcass's scent, back to the wall at dawn; the
   old giants too heavy to follow the layer — CLADES' trim physics — so age changes what a plumb does; neighbours spacing on a wall; the tide swinging
   them round a pinnacle); the arrows as a pack (flanking a school, inking when held); the quill's stand moving as one and slipping into the stalks; the
   great a hunter; the lurker leaving an ambush that does not pay. Reputation as part of intelligence (DIRECTION, decided 12 Sep 2026: "some species
   remember"), if wanted, as a wariness a cell's kind keeps — VARIETY forbids the ledger remembering an individual.
3. **Slowbloods** — built v11.231 (§3e), but for what §3e leaves. As planned: the temperature model (the basker basking, sluggish if it strays; the stone torpid; the ridge's mixothermy); the grazers a herd whose
   alarm spreads; the abyssal's forays below the light; the chase paid from stamina (COMBAT §11 pass 4: *"hunters may outrun you in a short burst"*).
4. **Hingeshells** — built v11.232 (§3f), but for what §3f leaves. As planned: the valves clamped at a threat and breathing at rest; the dens; the moult's cue (LINEAGE §12.34); the hook climbing and dropping from
   above; the scuttles on the strand at low tide; the strike as the clade's only hunt.
5. **Drifters** — built v11.233 (§3g), but for what §3g leaves. As planned: eating what they sting; stranding; what eats them (DRIFTERS' open list).
6. **Between kinds**, where Earth backs it: needles shadowing the ram for the shoal it stuns (the jacks with the moray); scavengers queuing at a carcass
   by size; bite-and-wait on dangerous prey and "the return" (COMBAT pass D, the person's).

## 5. What the docs ask for that is not built (the sweep of 24 Nov 2026)

Behaviour the docs propose, defer or leave as a hook, checked against the code (beyond §4's): the lip, edge, open and crevice stations (CLADES; three of
seven built); the hingeshells' dens and brood guarding by the world's animals (`broodGuarded` is the player's line's alone); the den as a base
(DIRECTION); world animals' courtship and their clutches (the ledger lays them where births are owed); the jetters' pupils tracking `face` (CLADES);
the lurker's and hook's `below` (the hook should drop from above); "juveniles are soft" (PLANET); the drifters eating and dying (outside the ledger);
the deep scavenger of the falls (DIRECTION's Bathynomus niche); the comb's migration and a migration term in the ledger (PLANKTON §14); events by
physics (a moult season, low tide stranding prey, storms beaching sailer fleets); creature voices (AUDIO: the `voice` hook unused); COMBAT §11 passes 2–4
(the petals' timing, latching, the chase from stamina); the derived DEFS (LINEAGE §8.2: role, prey and diet off the build). The sparkle's gods and
demigods (LINEAGE §7c) wait for more passes over the ordinary ecology (the person: *"we will probably do another pass over the regular ecology a few
times before building this"*).

## 6. Fixed in pass 0

- **The player's bias** struck (§1, 2).
- **The crusher's carrion**: its `scav` 40 was dead — `scavenge` ran in the graze and watch roles only. A hunter with `scav` eats at a carcass between
  hunts when past `ECO.hungry`.
- **The arrow's jet pose**: `jetter` was the player's line's alone; the arrow row carries it (mantle-first in the chase, PLANET).
- **A wounded hunter fled the player** whatever hurt it; it flees what wounded it (`c.dread`: the biter at a lost part, `lastWounder` at the blood).
- **A carcass's glow** for the scavengers was the drawing's (`c.glow`, set once a frame and zeroed by the effects list's switch); `findCarcass` reads
  the sim's own (`carcGlow`, the same law).

Fixed in pass 1 (v11.229): **the pall's lights ran in the drawing** (fx.js `updatePho`, on the frame's `dt`, and `phoCloud` returned when the effects
list had bioluminescence off — a cosmetic switch took away the pall's flee): the hold, the cloud, the dark and the flee are the step's now (`phoStep`),
the drawing makes the cloud's blobs for each the step queues (`PHO_Q`). **The plumb's layer and the swarms read `SKY`**, the drawing's sky: they read
`CK.dayK` and `CK.moonL`.

## 7. Rules a behaviour change keeps

- The fixed step: every choice and timer from `SIMR`; nothing the drawing sets is read by a step (test/step.js, test/simrand.js).
- One shape: a key a creature takes is in spawn's literal and the `Creature` typedef (v11.228: `awake`, `sink`, `inspT`, `deter`, `dread`; v11.229:
  `crypt`, `cov`, `covT`; v11.230: `goal`, `waitT`, `inkT`; v11.481: `low`, `lay`; v11.493: `band`, `ph`, `phT`, `az`, `el`, `rad`, `shy`); a `DEFS` key in `DEF_KEYS` (`act`, `rest`, `insp`, and v11.229's `eye`, `lat`, `freeze`, come from `BEHAVE`, `EYE_K` and
  `LAT_CLADE` before it is made; v11.230's `scav` from `BEHAVE`, `pack`, `ink`; v11.481's `lie`; v11.493's `spear`); a school's keys in `makeSchool`'s literal (`awake`, `rest`, v11.493's `by`).
- `dropTarget` is the one way out of a pursuit; `kill()`, `removeCreature`, `placeKind` with `ent` for the ledger.
- The paper model (ecology.js) knows nothing of hours, rest, risk or the look: the ledger's rates and the census are unchanged, and only what is seen in
  the loaded cells moves. A pass that changes how often things eat on screen checks `test/live.js`'s starving share.
- The cost (`docs/decisions.md` 26): every scan is throttled (0.25–0.5 s) and allocation-free; `findPrey` walks every creature per scan (about 1,400 at
  the forest). Pass 1's senses ask more of each candidate within the reach and the frame held (v11.229: ×1.00 at the forest), so the creatures are not
  bucketed by cell yet; the next scan that asks more of every creature measures first. `node test/perf.js` before and after.

## 8. Open (the person's)

1. The hours in §2's table are first choices from Earth's reef shifts: any kind whose hours or rest are wrong for it.
2. Whether the shelf by day is now too quiet (most of its hunters keep the night or the dusk), or as it should be.
3. Whether the look reads — the ridge's circle, the ortho's standoff — and whether facing it down is too easy or too hard (`RISK.deter`, `RISK.commit`).
   The person on v11.228 (24 Nov 2026): *"I play tested and enjoyed it."*
4. Whether the night is now the hiding it should be (holding still in the weed; a hunter feeling you only when you move close), or too safe; whether
   the eyes' numbers (§3b) want moving.
5. Whether the player's own colour against its ground should hide it as the world's animals' does (§3b, not built).
6. **Answered (24 Nov 2026), on v11.230**: the great's bite is wanted — *"I want these things to actually be threatening, they used to be almost entirely
   non threatening."* The plumb's rise did not read: *"Seeing them go up is less clear than I thought … without movement laterally the verticality change
   doesn't read right"* — v11.230.1 (§3d). The quills: *"They fall if you bite them for sure."* The arrows' pack and ink: not seen yet.
7. **Ranges by survival** (the person, 24 Nov 2026: *"perhaps more thoroughly in another chat"*): every kind's envelope asked again — can it live
   there, is a big open area lethal for it, where can it make it — rather than where its Earth reference is found. v11.230.1 opened the plumb, the quill
   and the arrow (§3d); the rest is open.
8. **The player's cold** (DIRECTION decision 2: the temperature *"read by the creatures … and by the player (the loop's cold and depth doors)"*): v11.231
   gives it to the world's slowbloods only. Played as a finback, should the thermocline slow you as it slows them (a finback at −200 at 0.43 of its
   speed and turn, warming again in the shallows or at the vents) — and how strongly, since it changes where a finback can go? The ringmouths and the
   coilshell would be untouched (PLANET: their clade is not cold-limited).
9. **The soft window on the player** (§3f): v11.232 doubles the world's `MOULT.soft` to nature's lower end (LINEAGE §12.34's answer), and line.js
   gives the player the world's rule — a hose player soft 54 real minutes after a moult, not 27. If that is too long to play, the player's window can be
   its own number.
10. **What eats a live drifter** (DRIFTERS.md's open list; BEHAVIOUR §3g): the drifters are immortal on the ledger and nothing hunts them. Earth's
   eaters of jellies are the sunfish, the leatherback, the butterfish and the filefish, the blue sea slug that eats the man o' war, and the crabs on the
   strand (v11.233 gives the strand's scavengers the stranded sailers). In the roster nothing has the mouth for it: a plated slowblood (the crusher's
   family — the cells cannot get through plates) could, or a new kind could. Wanted, and if so which?
11. **The orthos' packs** (v11.493, §3c): how often (one meeting a night on the outer slope, `BAND.you`), how long the look goes on before a hungry pack
   makes up its mind (`LOOK.weigh`, `RING.first`), and whether turning to each and swimming at them is enough, or too much, to get away with (`RING.balk`, `RING.give`).
   **Answered in part (31 Dec 2026)**: *"it was really cool but I think the question is more in it's level of confidence"* — an arrow is food to them (v11.499, `MEAL`, §3c). How each clade thinks, in general: `MINDS.md`, a plan to be marked up.
12. **Whether a pack should ever come into a bay** — by a night with no moon, say, or after blood. It does not: its legs keep over floors of 40 m
    and more, and the nearest in it works a school is over 26 m of floor, the outer reefs.
