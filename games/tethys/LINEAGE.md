# LINEAGE.md — the line across generations: a full life, the brood it leaves, the mutation, and the magic that is admitted

**Status: §13.1–6 built (21 Sep 2026): the line on the slot with its track, the clutch by the body's own mode (v11.69 the finback; v11.74 the
ringmouths' one spawning, brood and scheduled death; v11.76 the hingeshells' den and the moult on the player), broods as records that survive an
unload, the handover at death to the nearest living child, the save ended with none, the sparkle, the player as a spec (v11.68) and any species of
the roster as the founder (v11.75), the editor at conception with its budget (v11.72) paid from the stomach (v11.73). Not built: the crude shrine
page, §8's sparse entries (a survival knob stands in), §6b's materials, and §12.33's zoom-and-fade into the editor — §13.4 ships as a jump cut.
Design otherwise, 20 Sep 2026. The person's answers are in §12 (32–38 added 22 Sep 2026; 39–46 on 23 Nov 2026 with §7c, the sparkle as a parallel ecosystem: a rough
draft, nothing built) and are folded through the body of this doc.** Written
at the head of the creator pass (the person, 20 Sep: the creator becomes the default start of the game, and the game becomes "a genetic
lineage game where you can trace your ancestry, lives and activity levels"). Upstream: `PLANET.md` (the clades and their limits),
`CLADES.md` (the three signatures), `COMBAT.md` (death, and `slotDeath` as built), `CREATOR.md` (the spec, the compiler, the lab as it
stands), `DIRECTION.md` (the loop; its "not a lineage" line is struck as of today). Downstream: the creator's registry pass, the
segmented body, and `save.js` / `menu.js` / `creatures_ai.js` / `ecology.js` when it is built. Nothing here is built; nothing here has a
name in the world.

## 1. The frame: a believable world with one admitted wrench in it

The 12 Sep decision against a lineage (`DIRECTION.md`, The game) is **struck, 20 Sep 2026**. Its reason — the world would have to change
with the generations — is answered by the person's framing, which is the more interesting position and the one this whole doc rests on:

> "the player is this almost magical realism wrench thrown in, given the ability to update and modify and evolve in rapid time, screwing
> with not only their own biology but the structure of the ecosystem."

So Tethys is not a game about evolution. **Tethys is a believable simulation with exactly one thing in it that does not obey the rules,
and that thing is you.** You mutate in a generation what a lineage would take a hundred thousand years to do. The duration is not meant
to be accurate and no in-world explanation is owed. What is owed is **honesty about which moments are the magic** — see §7, the sparkle.

*Amended 23 Nov 2026 (§7c, §12.43): you are not the only thing outside the rules. The sparkle is a substance that runs through a parallel
ecosystem of its own, and you are "just another sparkle creature". What follows holds for everything without the mark.*

Everything else in the world keeps its rules. The ecology stays the steady state `test/census.js` measures; the geology does not move;
no species gets an exemption. The wrench is a single object in the simulation, and the simulation's job is to **absorb it**: to take
whatever animals the player looses into it and let them succeed or fail on the same terms as everything else.

## 2. What a lineage is, in the parts that already exist

| the word | what it is in the code |
|---|---|
| a **world** | a slot: `curSave` plus the ledger's five tables and the clock (save.js, `SAVE_V`) |
| a **line** | the slot's `deaths[]` plus, new, the specs those animals wore, where each one went, and the brood records of §8 |
| a **life** | one animal: `player`, a `clade`, a spec, injuries (`arms`, `regrow`, `lost`) |
| a **death** | `slotDeath(cause)` — writes `{cause, day, playT}` to the slot, returns to the menu with the cause as its note |
| a **brood** | `layEggs` — a knot on the floor, hatching after `ECO.hatch × mass^¼` days, eaten down by scavengers, counted by the ledger |
| a **variant** | a spec the player made, loosed into the world, competing as an ordinary species (§8) |
| a **body** | a spec (`SPECS[id]`-shaped) → `compile` → the animal, and → `derive` → the numbers |

The line is a short list on the slot: `{spec, born, died, cause, playT, parent, track}`. That is the whole record, and the shrine (§9)
is a read of it.

## 3. The three starts: r and K, and what your death finds waiting

Reproduction is a clade fact, not a game setting (the person, 20 Sep: "that works"). The three modes fall out of the clades as already
written, and — now that a life only ends in a death (§4) — they set two things at once: **how many clutches a life gets to leave**, and **how
well those young do without you**, which together are the odds that your death finds anything alive to continue as.

### Ringmouths — spawn once and die (semelparous, extreme r)
*Amended 21 Sep 2026 (the person): this is the **soft** ringmouth's fate — the octopus. A shelled ringmouth has a skeleton, so the reason below does not
hold for it: the coilshell breeds like the finback (the nautilus, not the octopus). And a semelparous ringmouth ages — it dies of old age at a lifespan
derived from its mass the way every other rate is, so a soft-arm that never spawns still ends; nothing else ages yet. Built v11.74: line.js `BREED`, the mode
read off the body (a shell that floats on the calculator is the nautilus); the brood (no feeding, the wasting by the calculator, guarding as a choice), the
death at the hatch, the age. The person's numbers to tune are the table's.*

The cephalopod fate, honest for a soft fast-growing animal with no skeleton: grow hard, breed once, senesce, die.

- One clutch, many small eggs, at the end of the life. **The spawning and the death are the same event**, so the handover is forced and
  the timing is not yours: you breed and you go. *(v11.74: the event has a length — after the spawning the animal broods, feeding no more and
  weakening, and the death is at the hatch; the handover is to a hatchling at the clutch. Guarding the clutch is a choice with a payoff, not a leash.)*
- Unclaimed young: many, cheap, mostly eaten. A ringmouth variant establishes by numbers or not at all.
- The feeling: a run. You build toward one spawning, and dying before it ends the line outright.
- The person's "adults die deliberately once they lose control" is this, and it needs no cognition system: it is the clade's biology.

### Slowbloods — breed again and again (iteroparous, indifferent)
Iron blood, a skeleton, a long slow life. Several clutches, little invested in each, no interest in the young.

- **Several clutches over a life**, so several separate insurances against a bad day — the clade where breeding is a running decision
  rather than a finale.
- Unclaimed young: the shark answer. The adult does not know them and may eat them. Middling odds.
- The feeling: a career. Death is the loss of everything you grew, if nothing of yours is left alive.

### Hingeshells — brood, and moult (iteroparous, invested, K)
*Built v11.76 (line.js `BREED.hingeshells`, the moult section): few large eggs at a den — the sheltered water or against a solid — again and again,
guarded as the soft-arm's brood is, the parent feeding meanwhile; the moult on the player by the world's `MOULT` clocks (soft, pale, skin to every edge,
prey to the big, the cast left), the hatchling growing through its moults. The person's numbers to tune are the table's and `MOULT.every`.*

Vanadium blood, an exoskeleton, `MOULT` already in the game (soft after a moult, hardening over `MOULT.soft` days × mass^¼).

- Few large eggs, guarded at a den; a brooding parent is pinned to a place and vulnerable.
- **Few clutches, but the young actually survive.** This is the clade whose loosed variants seed the world best, and the only clade
  where staying with the young is honest — and where a death is most likely to find a grown child waiting.
- The feeling: a siege. You choose the den and defend it, and the moult is the recurring danger inside one life.

### Drifters — later (the person, 20 Sep: "maybe later")
Not playable in the first cut. If they come, the alternation of generations (polyp and medusa — *a different animal per generation*) is
the obvious and the strange loop, and it would need its own pass.

## 4. The loop: one full life at a time

**A life ends in a death, always** (the person, 20 Sep, deciding §11.1): you do not step out of a healthy body. You breed, you shape
what you breed, you go on living, and when the animal dies you continue as one of its children — if it left any. *"A full life is a good
place to start for each creature."* Swapping while alive may come later; it is not the first version, and nothing below depends on it.

1. **You breed as you play**, and **the editor opens at conception, not at the hatch**. Mating *is* the trip to the creature editor: the
   egg is fertilised, the genetic future of that animal is fixed at that instant, and that is the only honest moment to be choosing its
   DNA. Whether the thing is sentient or alive yet is a separate question and not this one's.
2. **You may decline.** Opening the editor and changing nothing is a legitimate move — you bred, the generation counter goes up, the
   child is a copy. The editor is the *opportunity* at conception, not a toll on it.
3. **The clutch runs its hatch clock** whether you are there or not, carrying whatever DNA you gave it. What becomes of it is decided the
   way every other species' fate is decided — by the off-screen model, over days, as time passes normally (ecology.js, `ECO_STEP`).
4. **Your children live their own lives in front of you.** They hatch, they grow, some follow you (§5), most die; the ones that last are
   ordinary animals of the world that happen to carry your work. You are not managing them and cannot become them while you live.
5. **You die**, and the game looks for your living children. Find one and you continue as it, **where and as it is** — which may be a
   juvenile at the clutch if you died young, or a grown animal halfway across the world if you died old. Find none and **the save is
   over** (the person: "There is no grace. No clutch, the save is over.")
6. **What you never see again is everything else.** The other children, the den, the body you just lost: outside the line from that
   moment. One child carries it on.

**Your own children, and only them** (the person, 20 Sep — grandchildren struck, misread on the first pass): the eligible set is what
the body you are wearing produced itself. **Not siblings, not parents, not grandchildren.** A child you never claimed will breed out
there and its young are ordinary animals of the world — they carry your work, they are not your line. The rule keeps the whole thing to
one step, which is also what keeps it cheap (§8).

Two things fall out of that, and both are the point:

- **Every life must breed for itself.** "You must produce your own genetic line with each selection." Inheriting a good body buys you
  nothing if you do not use it; a life that never mates is the end of the save whatever the rest of the line achieved.
- **Breeding is insurance, and the premium is real.** With no switch while alive, a clutch is the only thing standing between a bad
  fight and the end of the save — but mating costs the materials the child is built from (§6) and the time you spend getting to it. An
  animal that breeds early is safe and poor; one that breeds late is rich and one mistake from nothing.

The consequence is worth stating plainly, because it is the game: **your survival at death depends on whether the animals you designed
and set loose were good enough to live without you.** That is the simulation grading your creature work, in its own currency, with no
appeal. Nothing else in this project has that property.

**And the loop now has a shape the first draft did not**: each body is a whole life with a beginning, a middle and an end, and the
creator is something you visit *during* a life rather than between them. The generations are episodes, not respawns.

**New open questions this raises (§11): which child you get when several are alive, and what happens if the only thing you leave is a
clutch that has not hatched yet.**

## 5. The animals you do not become — your children, your old bodies, the founders

**Editing is not occupying** (the person, 20 Sep). The editor at conception belongs to the *parent*, so you may shape a child and then
let it go: *"You have a kid, and you mutate them to look a little different and behave a little different — but then decide to let them
be, rather than control them."* Three consequences, and they are what turn this from a respawn mechanic into a game:

- **You can make a set.** Several matings, several children, each edited differently from the same build, none of them occupied. The
  constraint is the budget of §6 and the rule that a child may not vary too far from its parent — so what you get is a *radiation*, not
  a zoo: one body plan pushed a few ways at once, loose in the world, being tested by it.
- **Some of them follow you.** *"If they have the disposition to follow, they can and will — which can look like a follower system."*
  The disposition is a thing you built into them, not a mode you switch on: a child made sociable follows, a child made solitary does
  not, and you find out which you made by watching. That is the honest version of a party, and it is earned at conception.
- **They breed, and their young are ordinary.** Your children's children are not mutated and are not yours (§4). The wildness stops one
  generation down unless you are the one mating.

**Your old body is just an animal.** No kin flag, no special case, no retired-ancestor bookkeeping. The person's framing, which is the
better one: *"Your own self would play the game the way you would if you found your own character naturally generated, or generated
naturally but originating from someone else's game — just out and about, using the game's AI to detect what it did in its life and
based on what the player did. It might ignore you or attack you or something else entirely."* So the body you leave behind runs the
ordinary AI over its own history, and what it does about you is whatever that history says. If you were a hunter, you left a hunter
behind. This is free — it is already what a creature is — and it is a better answer than any kin system would have been.

It also means **a creature that arrives from someone else's game needs nothing special** (§10): it is a spec and a place, driven by the
same AI, indistinguishable in kind from a creature of your own line.

**Presets and founders.** A new game goes into the creator, and there are **many preset bodies and a randomiser** — designing from
nothing is an option, not a toll. Later, the founder may be "a preset, mutated": you start from a known animal and may move only so far
from it, the freedom growing over generations. **A hatchling never changes clade**; whether a *new founder* in the same slot may be
another clade is still open (§11). *Built v11.75 (§12.29): the founder is any existing species of the chosen clade — the roster is the presets,
offered as the creator is gated (what the profile has seen), drifters excluded; the randomiser is later. What is not physics comes down the line from the
founder's `DEFS` row (§8.2's seam: creatures_defs.js `founderDef`).*

## 6. The mutation budget is physics, not points

*Status (21 Sep 2026): the fuel half is built — v11.73, the player's hunger as the ledger's own model on the line kind, and a clutch paid from the
stomach at `LINE.egg` of the child's mass per egg (one rule for every animal, §12.25). The materials half is proposed at the end of this section, not
built. The budget's points (v11.72, `BUDGET`) still price the diff; §6's claim that they should be materials stands as the direction.*

The person, 20 Sep: *"The budget is purely physics, the demands of the body + the materials needed. You create a small animal with that
genetic script and it will consume the resources it needs to produce that body plan."* So it is not an abstract allowance:

- **A body plan is a bill of materials.** Mass first (the calculator has it: `derive` already computes mass from the build, and
  `GRAMMAR`'s per-clade `density`). Then the specific stuff: the mineral for a shell or plates, the pigment for a coat, the nerve and
  eye tissue for the senses.
- **The bill is paid by eating** — which is `DIRECTION`'s "the keys are eaten, where the chemistry says", and which the game already does
  once, in `coatFor`: carotenoid colour exists only if the diet reaches the lit shallows; a vent or chemocline diet is melanin-grey. That
  is the precedent and the model. `CREATOR.md`'s parked "mass budget and the mineral/pigment gates at growth stages" is this item.
- **So a mutation is affordable or it is not**, by what the line has eaten and where it has been. A line that fed deep buys what a
  shallow grazer cannot. No points, no tiers, no unlock tree.
- **The budget grows with the generation** (the person, 20 Sep): *"a 20 generation animal will have more budget for more parts and
  complexity and size and cognitive ability. On top of the obvious mass constraint — you have to fuel that stuff."* So there are two
  terms and they pull against each other: **generations buy licence, and the body still has to be paid for.** A deep line may attempt a
  large, complex, clever animal; it will starve if it cannot feed what it built. That is the progression — the generation count is the
  tech tree, and the ecology is the bill — and it is also what makes a twenty-generation line *look* like a twenty-generation line.
- **This is where the giant comes from, eventually.** Size is one of the things generations buy, so the creator has to be able to
  express an animal far past the roster (CREATOR.md, "The size ceiling", 20 Sep) long before the world can host one.
- **The numbers are playtest numbers** (the person: "playtested a lot"). This doc sets no constants; the pass that builds it should put
  them in one table with a comment per key, the usual way, and expect to move them.
- **A lost part is not inherited.** `lost[]` (v11.57) tracks what was torn off; the child is built from the parent's *spec*, not its
  corpse. Lamarck is not on the menu, and it is written here so it is never accidentally built.

### 6b. The materials (proposed 21 Sep 2026 with v11.73, not built — the person decides)

The fuel is built: the stomach pays for the eggs by mass. The other half is *what* was eaten, *where* — `coatFor` and `COAT_CHEM` are the
precedent: a coat's carotenoid exists only if the diet reached the lit shallows, and a hingeshell's plates take the mineral of the water they grew
in (rust, lime, sulfide, manganese; creatures_spec.js `coatClassAt`). The proposal is three stores on the life, in kilograms, credited at every
gulp, kill and carcass bite by what the prey was and where it lived, and debited at conception by what the child's parts are made of:

| store | the source (what the player eats) | credited | what it buys in the child | the finback would have to eat |
|---|---|---|---|---|
| **lime** (calcite) | a hingeshell that grew on the reef or the lit rock (`coatClassAt` lime or rust: scuttle, wedge, sifter, picker) | its plate mass: the exoskeleton's share of `bioMass`, ~0.1 | a coiled shell (`shell` part), plates, valves — the part's volume × `GRAMMAR.shell` 1.6 | a coilshell child's shell is ~0.5 t of lime: ~15 scuttles of the reef (34 kg each), or two pickers |
| **iron** (sulfide) | a hingeshell fed below the chemocline or in the vents' heat (`coatClassAt` sulfide: cinder, the basker's field) | the same plate mass | black iron plates (PLANET: "black iron plates mean feeding in the basker's field"); the `armour` term at a higher density | the same tonnage from cinders — which are poison unless the line is `immune` (v11.56): the door is the poison, as DIRECTION says |
| **pigment** (carotenoid) | a browser of the lit water (`COAT_DIET` browser: grazer, rasp, picker, darter), faded through a hunter (arrow, needle: a quarter) | ~1 g per tonne of browser, the coat's `sat` in the creator's `coat` item | a coat moved toward warmth or saturation (`BUDGET.coat` 0.3 → grams), the chromatophores of a later pass | one grazer for a coat's full range; a vent-line child stays melanin-grey with nothing to eat |

Rules that fall out: the stores are the *life's*, not the line's (each life must eat for its own clutch, as §4 says of breeding); a store
is spent only by the parts that need it, so a line that never builds a shell never needs lime; the lookup is the place the prey lived
(its cached coat class at spawn) — nothing new is sampled; and the numbers are playtest numbers in one table (`MAT`, a comment per key).
Open: whether the ledger's own model should carry the stores for the world's animals (a shelled species starving for lime would be a new
term in `ecoModel`), or whether they are the player's alone — the one admitted wrench (§1). The cost of not building it: a shell is
priced only in points and mass today, and the chemistry the person asked for ("you eat the parts directly") is still the coat's.

## 7. The sparkle: the magic, admitted but not explained

The person's answer to "how does any of this work" is **"it's magic"** — with the sharp qualifier that the game should *"accept and
subtly acknowledge it without being weirdos."* The mechanism for that is a single visual object, and it is the most precise piece of
direction in this doc, so it is recorded close to their words:

> "there is a sparkle. A visual effect, like a star or light flickering from a candle. It's clean and visible but also leaves a trail as
> it moves — it's not always part of the world, but can also be part of the screen."

**Where it appears** (the person's list, which is also the complete list — see the rule below):

- on the founder, and on the screen while you are creating a character;
- when you occupy a child and become it;
- when you successfully close the mutation window;
- trailing the cursor, at certain moments, in the creator;
- as the icon the game saves with.

**The rule that makes it work: the sparkle appears only at the magic, and never anywhere else.** Not on an ordinary creature, not as
ambience, not as a prettiness on a good frame. It is the game's tell for "this part is gamey; the rest is the simulation", and the
person's intent is that the player never has it explained and comes to feel it anyway. One appearance in the wrong place costs the whole
signal. That is the sort of rule that has to be in the doc, because it is invisible in the code.

**What it costs, technically.** Nearly nothing, and it is already half-built. The screen-space one is an overlay on the HUD layer
(atmosphere.js) with a short trail — a handful of quads with a fading tail. The world-space one is a pooled point emitter of the kind
fx.js already runs for silt, bubbles and scraps (v11.53, POLISH pass B); it wants an additive material and a lifetime, and nothing else.
The save icon means **the silhouette must read at 16 px**, which argues for a four-point star rather than anything soft, and it should be
drawn once as a shape both uses so the icon and the effect are literally the same mark. It belongs in POLISH's pass C or beside it.

### 7b. The home of the sparkle (the person, 20 Sep — the far end, and the reason the rest can stay strict)

*Superseded 23 Nov 2026 by §7c (§12.39): not an island of wackiness but a parallel ecosystem over the whole world. Kept as the 20 Sep
record; whether the wisp and the home survive in another form is §7c.4, question 5.*

The sparkle eventually becomes a place to follow. *"The player can follow the 'sparkle' in-game. To 'home' or 'back' or some vague, far
away, mystical place. It would follow on a current, leading you in the direction. Sometimes it would travel like a wisp ball, faster than
any creature could follow, leaving a long trail of particulate behind."* And at the end of it: **an island of creatures that sparkle the
way you do — animals capable of the same rapid, wild mutation.**

This is endgame content and nothing about it is urgent, but it is recorded now because of what it does for everything upstream:

- **It is a box for the fantastical.** The person's reason, in their words: it *"allows me to channel my urges for larger than life
  creatures into a box without compromising the validity of the ecosystem around it."* The home island is where the impossible animals
  are allowed to live, and the price of admission is that they sparkle — the same tell that marks the player, meaning the same thing.
  Everything outside it stays under the 8 Sep rule, unbudged.
- **It grows with the creator.** As the creator's technical limits expand, so do the creatures there; the home is the natural first
  consumer of anything the creator learns to build, and the natural place to put a thing the roster has no room for. That is a real
  development benefit: it means an ambitious creator feature never has to argue with PLANET to justify itself.
- **The guide is a mechanic, not a cutscene.** A wisp on a current, outrunning anything that could follow, with a trail you can read
  after it has gone — that is a *door* in DIRECTION's sense (a current you must be built to ride), and it is the only navigation aid the
  game would have. It wants the same mark and the same emitter as everything else in §7.
- **The one rule it must not break**: the sparkle still means the magic. An animal that sparkles is an animal outside the simulation's
  rules, and the player learns that by meeting the home's inhabitants — which is exactly the lesson the tell was for.

### 7c. The sparkle as a substance: a parallel ecosystem (the person, 23 Nov 2026 — a rough draft, nothing built)

**A rough draft, not gospel** (the person, 23 Nov 2026: *"we don't want to be looking back on these docs and treating it like gospel"*).
The aim is one thing: **the sparkle as a fun, interesting mechanic that motivates the player.** Everything below serves that aim and is
rewritten the moment it doesn't — the answers included. Where the game needs the sparkle to excuse physics or size, it may.

*Supersedes §7b's box. §7's rule stands: whatever carries the sparkle shows the mark, and nothing else does.*

The person, 23 Nov 2026: *"the idea is no longer for an island of wackyness, but a world where the sparkle has created its own parallel
ecosystem on top of the world and also interacting with it."* The picture that started it: something magical over here — a behemoth
jelly with its offspring round it, some of which try to zap you for your sparkle — and later the real behemoth, so large that the first
was only its child, and whose own children are your size. Lines of sparkle animals, each a god's family stepping down in size and up in
number, the god's shape carried down (a tall, thin god has a tall, thin line), and round them the plants and reefs their sparkle has made
staggeringly large.

So §1's thesis moves: Tethys is a believable simulation with **one substance** in it that does not obey the rules, and the player is **one
of the animals it runs through** — *"just another sparkle creature."* Perhaps later the implication that you came from a particular line;
not now.

#### 7c.1 The person's answers so far (23 Nov 2026; §12.39–46)

1. **A parallel ecosystem, not a box**: over the whole world and interacting with it. The sparkle reaches our island too (how: §7c.4).
2. **The gods are placed by hand, and designed in order**: the gods first — what each is and does — then their lines, then the ecologies
   their sparkle makes: the overgrown plants, the staggeringly large reefs.
3. **The generation count stays** as the licence (§6 unchanged): how far a child may move from its parent.
4. **The sparkle is released when you lay eggs, and drains slowly while you are not eating.**
5. **The player is just another sparkle creature.**
6. **Sparkle hunters come for the player** ("of course").

#### 7c.2 A model (proposed 23 Nov 2026, with answer 4 folded in — a starting point, not a rule set)

The person's instinct is the magic built on a believable foundation. Its precise form is **a substance the simulation already knows how
to move** — mercury, with growth where the poison would be. Nothing in it needs a system the game lacks: it rides the bites, kills,
carcasses and clutches that already move food.

1. **Sources.** It enters the world at a few places, never explained. Its rules must be learnable, because the player acts on them; its
   origin need not be (§7: admitted, not explained).
2. **It moves only by eating, and living does not use it up** — so it concentrates up the food web and in the long-lived
   (biomagnification). The biggest hold the most because they have eaten the most.
3. **A threshold.** Below it the sparkle is inert and unseen; above it the animal shows the mark and the sparkle acts. This keeps §7's
   rule — the trace in a grazer near a source shows nothing — and gives the player a first moment: feed near a source long enough and one
   day you flicker.
4. **It drains while the stomach is short** (answer 4), and that drain is the whole of its upkeep. What it buys is a body past what its
   food can pay for, so a sparkle animal that eats well barely drains, and a god — a body its food never fills — drains always and must
   keep taking sparkle to stay what it is. That is the engine: without a sink nothing would compete. It is the one hunger every animal
   runs (§12.25): the sparkle burns before the body wastes (§12.35). A god that cannot keep up shrinks back toward the size its food
   supports (marine iguanas shrink in a famine).
5. **Laying releases it** (answer 4) **into the clutch, split among the eggs** (that part proposed; the other reading is out into the
   world, a sink — §7c.4). Into the clutch is what makes the tiers: a god's children enormous, its grandchildren huge, its
   great-grandchildren large, and below the threshold the line is an ordinary species of the world. §5's "the wildness stops one
   generation down", generalised: it stops where the dose does. (Orca mothers offload much of their PCB load into their first calf.)
6. **Death returns it.** A sparkled carcass seeds the place it falls, and what grows on it grows staggering — a whale fall's garden,
   mutated. With the sources, this is where the overgrown plants and the giant reefs come from, and how the sparkle reaches places no god
   lives.
7. **By default it pays for size and form, not habitat.** A god placed by hand (answer 2) sits where its founder's envelope holds: the
   sparkle lets a jelly be sixty metres, not live where a jelly cannot. That keeps the parallel ecosystem on top of the believable one
   rather than instead of it — a default, broken whenever a god is more fun for it (the head note).
8. **Sparkle hunters weigh their prey by its dose** — one term in prey choice. Where two lines' ranges overlap their young take each
   other's; no war is simulated, and the border makes its own skirmishes. Peaceful or hostile is what the founder eats: a filter-feeding
   god's line grazes its source's dosed plankton and stings poachers; a hunter's line hunts the dosed, the player among them (answer 6).

What falls out for the player: **carry or spend** — carrying makes you flicker and brings the dosed hunters; laying spends it into a
clutch that is bigger and stranger for it. And **the gradient** — bigger and brighter toward a god or a source, a family resemblance at
every step, so "this one is still a child" is found by walking upstream. The fog does the rest: under water a sixty-metre animal is never
seen whole; you meet a flank, then a shadow.

#### 7c.3 What it needs (none of it next)

- **§8.2's derived `DEFS`**: every mutated child of a god is a body with no hand-written row.
- **§8's sparse ledger entries**: a line's lower tiers are variants in the ledger, as the player's are.
- **Hosting a giant** (CREATOR.md, The size ceiling): a body to 240 m can be expressed; the world cannot host one yet (collision, LOD,
  the far layer).
- **The gods as records, not ledger entries**: individuals placed by hand and saved with the slot; their lines join the ledger once under
  the threshold.
- **The substance itself is cheap**: a number on a body and on a ledger entry, moved where food already moves (`kill`, `eatAt`, the
  bite's piece, the clutch) and drained in `hungerTick`.

#### 7c.4 Open (the person's)

1. **Where laying releases it**: into the clutch (proposed: it makes the tiers, and makes your own young sparkle creatures) or out into
   the world?
2. **What the sparkle buys the player**, now that the generations keep the licence. Proposed: the generation says how far a child may
   differ, the dose it is given how far past its food's support it may be built.
3. **What happens at none.** Can a line with no sparkle still edit at conception? Either editing within physics stays (the generations'
   licence) and only the past-physics needs sparkle, or a line that lets it run out becomes ordinary animals — an ending beside death.
4. **How it reaches our island**: a fall on the island's slope, a current carrying dosed plankton or larvae from a source up-current, a
   god's line's range, or a weak source of its own.
5. **Does §7b survive in another form** — the wisp on a current as the way to a source, the home as the largest one?
6. **The gods**: who they are and what they do — candidates in §7c.5. The person's design, and first in the order (§7c.1, 2).

#### 7c.5 Candidate gods (a rough draft, 23 Nov 2026)

Picked by what each gives the player to do, not by the animal: nine gods that are nine boss fights are one god nine times. Each founder
is an existing species; the names are ours, never the game's. ★ the person's favourites (23 Nov 2026). **Not before the ordinary ecology
has had more passes** (the person: *"we will probably do another pass over the regular ecology a few times before building this"*); the
list will change in a later conversation.

| god | founder | what it is | its line, and its sparkle's ecology | the player's verb |
|---|---|---|---|---|
| **the Bell** ★ | jelly | 60 m, tall and thin, in lit water up-current of the nursery; its curtain reaches the floor | young drift on the current, the widest scatter (the first sparkle met is likely a great-grandchild) and sting for sparkle; under it, pens and whips tree-tall | follow the gradient upstream; the first god |
| **the Reef** | polyps | one animal kilometres long | spawns on the eclipse night, the one dark night every ten days: the water full of dosed larvae, every line feeding; satellite reefs down-current | keep the appointment: read the moon, load up, lay |
| **the Walking Reef** | plough | a terminal moult long ago, so a sparkled reef grew on its back | walks a circuit over the flats over game-months; the flats bloom behind it | live on it: den, garden, ride |
| **the Mother** ★ | arrow (the soft-arm's family) | too big to jet; never leaves a lava tube | packs of her young hunt the dosed — you — and bring it home; her midden a hoard | the heist: the midden while the packs are out |
| **the Drowned Shell** ★ | great (coilshell) | too heavy to rise, settled and cracked on the rim; lives in its last chamber | young hatch inside and leave by the cracks | the dungeon: sized holes, and growing shuts you out |
| **the Wanderer** | abyssal | the one that moves; hunts the other lines | leaves dosed carcasses behind it | the jackal: shadow it, eat its leavings |
| **the Iron Walker** | cinder | iron plates, poison by its diet | the richest sparkle, behind poison; vent chimneys grown to towers | come back with immunity (suggested cut: the Shell's verb again) |
| **the Raft** ★ | greatsailer | a floating forest a field across | its young sail the surface; a storm beaches it | the strand after the storm |
| **the Watcher** | watcher | intelligent; watches, does not attack | its young shadow you; it remembers how its line was treated | the relationship: its garden, or its line's hunt |
| **the Plumb** ★ | plumb (v11.223) | added by the person (23 Nov 2026), §7c.6: a straightshell hundreds of metres long, too big to migrate, hanging in one column of water for ever | its demigods — each plainly its child and each its own animal — and a water column hung with its line at every depth | (to design) |

Between them: the Wanderer eats the Bell's and the Walking Reef's lines; the Mother's packs raid the Walking Reef's back; the eclipse
spawning is where every line meets; nothing eats the Iron Walker's line. Suggested first: the Bell, the Reef, the Mother.


#### 7c.6 The Plumb, and demigods (the person, 23 Nov 2026 — nothing built)

The person, on seeing the plumb (v11.223): *"I think it should be one of the 10 gods. Or, there should be a god, with a handful of 'demigods' that
are distinct from their parent but still obviously a child. Either way, a sea full of these things is a very appealing image."* So the tenth god,
and a new word for §7c.2's line: **demigods**, the god's first children — few, each with a body of its own, each read at once as its parent's.
**Every god has demigods** (the person, 23 Nov 2026): §7c.5's "its line" column is each god's demigods to come.

**How big, by physics and past it** (the person asked):
- *Pressure limits depth, not size.* A gas chamber's wall holds the water by its thickness against its radius (a thin shell's t/r = P/σ), so a big
  shell is as heavy for its lift as a small one at the same depth: −450 holds at any size.
- *Hanging is the shape that scales.* A level Endoceras is a beam that must not snap (and its ballast is more weight to carry); a plumb is held up at
  the top by its gas and hangs its body below — the shell is pulled along its length, never bent. Earth's straight shells stopped near 6 m lying level.
- *What does limit it:* growth (one chamber at a time — a giant is old, and the ringmouths are short-lived but for the deep line); trim (its pump's
  bore grows as L², the gas it moves as L³, so a big one changes depth slowly: past a few tens of metres it can no longer follow the swarm up and down
  in a night, and a giant stays at one depth — built v11.230, creatures_ai.js `trimOf`: BEHAVIOUR §3c); and food (a sit-and-wait body's need ∝ mass^¾).
- *Within the rule:* PLANET lets a ringmouth claim 16 m of half-length (`CLADE_LIMIT`), so a plumb 30 m long is believable today; v11.223's is ~20 m.
- *With the sparkle:* §7c excuses size. A Plumb of 150–300 m is within what the game already carries (CREATOR, the size ceiling: a 300 m body is
  pushed and animated out to where it is drawn). Under water it is never seen whole: a column of shell rising into the murk, its ring a forest round
  your head — a pillar before it is an animal.

**Candidate demigods** (a starting point; each keeps the cone, the helix and the hanging ring, and changes one thing):
- **the cut one** — its old chambers shed and sealed (Sphooceras): short, blunt, the one that still migrates, so the one you meet everywhere.
- **the fringe** — its arms grown into a sieve hung for metres: the line's filter feeder on the swarm's daily layer (the whale idea, upside down).
- **the post** — trimmed so light its tip stands out of the sea: shells like posts in the water, seen from the surface.
- **the crozier** — the tip of its cone curled back on itself: a hook that it hangs from rock by, under an overhang.
- **the colony** — the young never leave: a stand of them round the parent's column, the sea full of them.

Open (the person's): ~~demigods for every god, or the Plumb's alone~~ — **answered 23 Nov 2026: demigods for every god** — the way of it: *"the
idea is that we find out what each god is and then allow some variants"*, so a god is designed first and its demigods are its variants. ~~Whether the
Plumb is a god~~ — *"I am not sure if the plumb should be a god or a demigod… so maybe the plumb is a god"*: a god, provisionally. ~~The ordinary
plumb at 30 m~~ — *"I think we should let 30 m be a reasonable new size for it"*, and the generator decides who is 30 (VARIETY.md §3: the old ones).
Still open: which demigods; where the Plumb hangs (a caldera's wall, the island's drowned flank, the giant's shelf edge).

**One demigod proposed (31 Dec 2026):** an ortho grown to about 40 m, the one of the Plumb's children that hunts. The person, having met the orthos as an arrow (v11.493): *"GOD those orthos are so fucking creepy as an
arrow, jesus christ. and they aren't even as big as it could get and thats with 0% magic mutation juice. horrifying, great stuff."* The same thin disc in the dark, several times as wide. Not before the ordinary ecology has had more
passes (§7c.5).

## 8. The ledger: absorbing what the player looses

The person, 20 Sep: *"the game needs to just find a way to absorb whatever 'added animals' the player throws into the game"* — and the
picture at the end of it: *"you may find dozens of your own species variation across Tethys, floating about as though they belong, just
on your save file."* That is `§8.1`'s third and dearest answer from the first draft: **the player's variants become real entries in the
ledger, with envelopes, and compete like everything else.** Founder-oddity and ghost-record are struck.

This is the one place where the doc's ambition meets the engine's arithmetic, so the facts, plainly:

- **A `SPAWN` entry is not free.** `POP` holds five `Float32Array`s of `ECO_CELLS` (240 × 240 = 57,600) per entry — about 1.15 MB, plus
  a `mark` byte array. Forty variants in a long line is roughly 48 MB of tables for animals that occupy a handful of cells each.
- **So player variants want a sparse representation**: a cell→count map per variant, walked through `POP.cells[ei]` exactly as the dense
  entries are walked today. The ledger's loops already go over those lists rather than over `ECO_CELLS` (v11.65), so the loops need not
  know the difference. This is the main piece of engineering the vision demands, and it is tractable.
- **Entries are built once at `ecoInit`.** Adding one mid-game means growing `POP`'s tables and `SPAWN` at runtime; the save format
  (`popRows`, run-length coded) already handles arbitrary entries, but `ents` becomes a list of specs rather than a list of kind names.
- **Each variant needs an envelope and a `DEFS`** — see §8.2, which is now unavoidable rather than deferrable.
- **Descent is carried by broods, not individuals, and only one step** — which is what the children-only rule of §4 buys. The ledger
  counts; it does not know who begat whom, so per-individual parentage is not affordable. It does not have to be: a brood you lay is a
  **record** (`{cell, n, born, spec}`) whose count the model grows and kills like anything else, and eligibility is "one of *my* brood
  records still has `n ≥ 1`" — a walk of a handful of entries. Had grandchildren counted, this would have had to become a tree of nodes
  spawning child nodes; they do not, so it stays a flat list per life. The same records are what the shrine's marketshare (§9) reads.
- **The off-screen model is what makes it honest**: whether a loosed brood establishes is decided over days, in cells you are not in, by
  the same code that decides it for every other species — no bookkeeping shortcut, no special case for the player's animals.

### 8.2 Where a custom animal's `DEFS` comes from (the load-bearing gap)
`derive` gives mass, speed, turn — the physics. It does not give **role, prey, reach, diet, capacity envelope, or what hunters make of
you**, which is what the AI dispatches on and what the ecology prices. A freeform animal needs these inferred from the build: diet from
the mouth style and the gape, reach from the grips `compile` already reads, role from the propulsion and the eyes, the envelope from the
tolerances the body implies. Without it a variant cannot be a ledger entry, the AI cannot treat it consistently, and the creator cannot
be the default start — lineage or no lineage. **It is the single most load-bearing missing piece in the creator plan.**

## 9. The shrine: the run, after the run

The person, 20 Sep: not an in-game screen. **After you die or finish a run** (or from a menu — achievements or the like), an interactive
map, out of the world, that makes a shrine out of the playthrough:

- **the forms** you created and occupied, each in its own colour;
- **where each one physically went** — the track, in coordinates, drawn over the world;
- **close calls, diet, kilometres swum, iterations** — the life's numbers;
- **zoomed out**, the whole line as colour over the world;
- **an offspring or ecology tab**: what share of the population in a given area is yours — "marketshare" per variant per region;
- and out of all that, the story.

What it needs the game to record, and the cost of each: a **track log** per life (sample the position every few seconds and run-length
code it — kilobytes), a **diet tally** (already nearly there: kills go through `kill()`), **close calls** (a hold escaped, a bleed
survived — combat.js knows), and the **ledger's counts for the line's entries by region** (free once §8 is built). None of it is
expensive; all of it must be recorded from the first version or the early runs have no shrine.

The map itself is mostly built: `worldmap.js` (v11.63) already draws the whole world from `sample()` with the bands, hillshade, contours
and the islands' rings, and `test/map.js` renders the same thing headlessly. The shrine is that renderer with tracks and shares over it.

## 10. The far end: sharing a place, not just a creature

The person's sketch, recorded because it changes what the early data should look like: sharing not a creature but **a creature and its
distribution** — where that player brooded it, where it survived, how far they swam, how many iterations — so another player meets that
animal *in the place it earned*, or, for fun, everywhere.

The reason this is not idle: **the world is a function.** `sample(x, z)` is deterministic and the island records are shared, so a
coordinate means the same thing in every save, on every machine. A distribution is therefore portable in a way it would not be in a
world built from a random seed per save. What it would need, none of it soon: a server and an upload format; a spec that still compiles
in a later version (the specs are versioned data, which helps, but part styles move); and the acceptance that any change to `islandH` or
`sample` — which `CLAUDE.md` already guards — invalidates every placement ever shared. Far future, but the early record should keep
coordinates and days in a form that could be exported.

## 11. Open (20 Sep 2026)

1. *(Answered 21 Sep 2026 — §12.18: the nearest.)* **Which child do you get** when several are alive at your death — your choice from a list, the nearest, the oldest, or the one the
   world has treated best? (A choice is the obvious answer and makes the shrine's map mean more; the nearest is the one that needs no
   interface at all.)
2. *(Answered 21 Sep 2026 — §12.19: it counts; the world runs on to the hatch.)* **What if the only thing you leave is a clutch that has not hatched?** It counts as a living child by §4, but you cannot be a body
   that does not exist yet. Either the world runs on to the hatch — which is not the switch-time skip that was struck, but it is a
   skip — or an unhatched clutch does not count and the save ends. This is the one hole the death-only loop leaves.
3. **May a new founder** in the same slot be another clade? (A hatchling may not — decided.)
4. **How far may a "preset, mutated" founder move** from its preset, and how fast does that loosen over generations (§5)?
5. **How far may a child vary from its parent** (§5's "not allowed to vary too far") — a hard cap on the diff, or just what the budget
   affords? *(v11.72 builds the default — no hard cap, the budget is the cap. Answered for now, 21 Sep 2026 — §12.22: "works fine for now".)*
6. **How is disposition expressed in the creator** (§5's followers)? It is the first thing in the editor that is behaviour rather than
   body, and `DEFS` has no term for it — the same gap as §8.2.
7. **Drifters** (§3): later, or never?
8. **The budget's constants** — playtest, so: what is the first guess, and does the pass that builds it ship a readout tuner for them?
9. **The sparkle's questions** are §7c.4 (23 Nov 2026).

## 12. Decisions (answered 20 Sep 2026, the person)

1. **Lineage is in**, and `DIRECTION.md`'s "not a lineage across generations" is struck with today's date. Rapid evolution is the
   player's alone, is not meant to be an accurate duration, and needs no in-world justification beyond §7.
2. **The three clade modes** as §3 has them.
3. **No grace**: no living descendant, the save is over.
4. **Drifters**: maybe later.
5. **The brood model** of §4 — you breed as you play, the young live their own lives, and the world decides their fate in its own time.
   **No time skip** at a handover, and (20 Sep, second pass) **no handover while alive**: see 16.
6. **The budget is physics**: the body plan's mass and materials, paid for by eating; the numbers are playtest numbers.
7. **The magic is admitted, not explained**, and marked by the sparkle (§7).
8. **No clade change** for a hatchling.
9. **The shrine** is out-of-world, after the run (§9).
10. **Many presets and a randomiser** at the founder.
11. **Only your own children** are eligible for a swap — not siblings, not parents, **not grandchildren** (struck 20 Sep: misread on the
    first pass). Each life must breed for itself.
12. **The editor opens at conception**, not at the hatch: mating is the trip to the creature editor, and declining to change anything is
    a legitimate move (§4).
13. **Editing is not occupying** (§5): you may shape a child and let it go, make several variants from one build, and the ones built
    sociable will follow you. Your old body is an ordinary animal running the ordinary AI over its own history — it may ignore you or
    attack you, and there is no kin system.
14. **The budget grows with the generation** (§6), against the mass and materials the body still has to be fuelled with.
15. **The home of the sparkle** (§7b): an island of creatures that mutate as the player does, reached by following the wisp on a
    current. Endgame, and the box the larger-than-life animals go in so the rest of the world stays strict.
    *Superseded 23 Nov 2026 by 39: not a box.*
16. **You only take a child when the current body dies** (§4, answering the first pass's open question; the person, 20 Sep: *"a full
    life is a good place to start for each creature"*). There is no hatch moment and no stepping out of a healthy animal. **Swapping
    while alive is left open for later** — it would be an addition to this loop, not a change to it, so nothing built against §4 has to
    be undone if it arrives.
17. **The player breeds alone** (21 Sep 2026) — no mate, for this pass: laying is the parent's act, as the ledger's own clutches are.
18. **At death you continue as the nearest living child** (21 Sep 2026, §11.1) — no list, no interface; distance from where you died.
19. **An unhatched clutch counts as a living child** (21 Sep 2026, §11.2): at death the world runs on to its hatch, and you are one of what hatches
    — if the run-on leaves one alive. Built (v11.69) as every cell out, the clock to the hatch, and the ledger's model catching up the gap.
20. **A child's speed is derived from its body, like any animal's** (21 Sep 2026): "The child's speed should be derived from the animal's body
    map like any other. Not its parent's, but there should just be a universal logic of how fast an animal moves based on its size and mass
    and such." Built v11.71: `derive` is the one calculator for every `DEFS` kind and the player; nothing in the world runs on a lock.
21. **The sparkle at the closed mutation window is in** (21 Sep 2026, on v11.72): "It's in, no worries."
22. **The budget is the only cap on how far a child may move from its parent, for now** (21 Sep 2026, §11.5): "Works fine for now."
23. **The budget's first numbers stand for now** (21 Sep 2026, §11.8): 3 points at generation 2 "seems OK for now, not a huge issue".
24. **You are out of the world while you edit** (21 Sep 2026): "the game should teleport the player out of existence temporarily or make them
    invis/invuln while they edit." Built v11.72.1: hidden, and nothing can see, chase, hold or hurt the parent while the window is open.
25. **The player's hunger is the model every creature runs — one rule, not a special case** (21 Sep 2026: "a universal logic"). Built v11.73:
    `ecoOf` on the player's line kind through the same `hungerTick`, `kill` and `eatAt`; starvation a death like any other; a clutch paid
    from the stomach.
26. **The soft-arm is semelparous** (21 Sep 2026): it may spawn once, grown. After spawning it broods — it stops feeding and weakens — and it dies
    when the clutch hatches, so its handover is at the hatch, to a hatchling at the clutch. Built v11.74 (`BREED.soft`, `once`; the weakening is the
    calculator's own speed off a live spec that is wasting, not a special case; the clutch's losses fall while the parent guards it and rise when it
    strays — a choice with a payoff, not a leash).
27. **A semelparous ringmouth ages** (21 Sep 2026): it dies of old age at a lifespan derived from its mass the way every other rate is (a named
    knob, the person to tune — `BREED.life`, days × mass^¼), so a soft-arm that never spawns still ends. Nothing else ages yet. Built v11.74.
28. **The coilshell breeds like the finback** (21 Sep 2026): the nautilus, not the octopus — §3's reason (soft, no skeleton) is not true of a shelled
    animal. §3 amended; built v11.74 (`BREED.shelled`, read off the body: a shell that floats on the calculator).
29. **The founder is any existing species of the chosen clade** (21 Sep 2026) — the roster is the presets; the randomiser is later. Built v11.75: the
    founder picker on new game (what the profile has seen, as the creator is gated; drifters excluded), the presets' hand numbers retired, the founder's
    `DEFS` row carried down the line until §8.2's derived DEFS replaces it (creatures_defs.js `founderDef`).
30. **Abilities will come from a universal ganglion model** (21 Sep 2026) — a neuron cluster driving a motor cortex that contracts muscles, or
    communicates — and a body will have a long list of things it can do. Not this pass: v11.75 ties each existing ability to the part that makes it
    physically possible (player.js `ABILITIES`) as the stand-in; CREATOR.md keeps the design note.
31. **The player moults, and the moult is not a trip to the editor** (21 Sep 2026): the editor opens at conception only, as for everyone. Built v11.76:
    the world's own `MOULT` rules on the player by the clock, the hatchling growing through its moults.
32. **Reproduction keeps the founder's feel until you evolve away from it** (22 Sep 2026): "your reproduction should FEEL the same as the starting
    clade, sparkles aside. Down the line you can evolve into whatever you want and may reproduce in a different way." So the mode is the body's, as
    `breedOf` already reads it — and a line that edits its way into another mode changes how it breeds, which is the reward, not a setting. The whole
    offspring system wants a believability pass of its own later: "make it believable for the world and then let the player kinda fudge the rules a
    little bit."
33. **The conception editor becomes a moment, not a jump cut** (22 Sep 2026, the person's own design — §13.4 is built as a jump cut and this replaces
    it). You lay the eggs and swim off; the camera leaves the body, zooms in on the clutch over a few seconds and fades to black; the editor fades in
    as **a pedestal in a simulated backdrop of the world you are actually in** — Spore's creature creator, explicitly; when you commit, it fades back
    to the player, who is where it was, beside the eggs. What this fixes: today the editor opens on the spot and the world spins round the clutch
    (the person laid beside a rock and "the creature creator kinda circled the ground and I saw nothing really"). It also gives `playerAway`
    (v11.72.1) a reason to exist on screen instead of a gap.
34. **The moult's numbers follow the animals, not the game** (22 Sep 2026): "probably whatever is believable in nature for animals of that size that
    moult." A real decapod is soft for roughly a twentieth to a tenth of its intermoult; `MOULT` runs 0.5 / 20 = 2.5% today, so the soft window is
    short by half at least. The cue that a moult is coming is agreed (the valves stop raising, the coat dulls, a hint in the last hour).
    *Built v11.232 (BEHAVIOUR §3f): `MOULT.soft` 1 (5% of the intermoult, nature's lower end; the player's too, BEHAVIOUR §8.9); the world's cue —
    the valves down and to its rest in the last hour. The coat's dulling and the player's own cue are not built.*
35. **Everything that can starve, wastes** (22 Sep 2026): "yes, everyone is capable of starving so it should apply to everyone." v11.74's wasting is
    the brooder's only; it becomes the rule for any starving body, the one switch v11.73 left (CHANGELOG v11.73, candidate b).
36. **The body's state is shown on a key, and knowing it is itself a trait** (22 Sep 2026): "we should have a button that shows UI elements that are
    normally hidden … an icon that is darker the hungrier you are, or a classic set of bars — health, hunger, and eventually stamina. Self awareness
    will become its own genetic thing, whether you want info on things or not." So the readout of the body is a held key, and later a part of the
    build: an animal that knows how hungry it is has paid for the nerve that tells it.
37. **Abilities need a chooser before the list gets long** (22 Sep 2026): "down the line we will have more complicated behaviors, like an MMO where
    you can use 30 skills or abilities. You can make a complex creature so down the line we will need a system for selecting different actions."
    `Q` firing the first ability the body has (v11.75) is the stand-in until then; §12.30's ganglion model is where it lands.
38. **The founder list stays wide open for now** (22 Sep 2026): the traps, the hood, the forage and the giants are all still offered — "I need to be
    able to quickly occupy any animal and test them out." Narrowing it is a decision for when the game is being balanced, not while it is being built.
39. **The sparkle is a parallel ecosystem, not a box** (23 Nov 2026; §7c): *"the idea is no longer for an island of wackyness, but a world
    where the sparkle has created its own parallel ecosystem on top of the world and also interacting with it."* It reaches our island too.
    Supersedes 15.
40. **The gods are placed by hand, and designed in order** (23 Nov 2026): the gods (what they are and do), then their lines, then the
    ecologies their sparkle makes — overgrown plants, staggeringly large reefs.
41. **The generation count stays** as the licence (23 Nov 2026): the sparkle does not replace it.
42. **The sparkle is released when you lay eggs, and drains slowly while you are not eating** (23 Nov 2026).
43. **The player is just another sparkle creature** (23 Nov 2026): perhaps later implied to come from a particular line, but "for now
    you're just you". §1's "that thing is you" amended.
44. **Sparkle hunters come for the player** (23 Nov 2026): "Of course."
45. **§7c is a rough draft, not gospel** (23 Nov 2026): the aim is the sparkle as a fun, interesting mechanic that motivates the player;
    if the sparkle is needed to justify ignoring physics and size, it may. 39–44 stand as today's answers, not as law.
46. **Candidate gods** (23 Nov 2026; §7c.5): a rough draft to iterate on. The person's favourites: the Bell (a jelly), the Raft (a floating
    forest), the Drowned Shell (a cave system), the Mother (packs of ringmouths). The regular ecology gets more passes before any is built.

## 13. Build order

Each step is playable and tells the person something; the expensive answers (§8) are forced as late as the loop allows.

1. **The line on the slot, and the track log.** `{spec, born, died, cause, playT, parent, track}`, recorded from the first version,
   because the shrine cannot be retrofitted onto runs that were not logged. A crude shrine page on top of `worldmap.js` to prove it.
   *(Built v11.69 without the page: line.js, a sample every 5 s of play, run-length coded.)*
2. **Player reproduction, one clade** (the slowblood — the current default start): a real clutch with your spec on it, surviving an
   unload as a record on the line, hatching into ordinary young. **Death continues as one of them**, with the parent's spec unchanged.
   The smallest complete loop, and it needs no creator work at all — the death-only rule makes it smaller than the first draft's.
   *(Built v11.69: `x` lays on the floor, a cooldown for the cost; the brood records of step 3 came with it, with `BROOD_SURVIVE` for the model.)*
3. **The brood records and death's search** — the records of §8, the model growing and killing them, and the question "is a child of
   mine alive, and where". This is the point at which the sparse-entry work has to be real, and the first version where an unclaimed
   brood can outlive you.
4. **The editor at conception**: the parent's spec loaded, the diff priced as materials (§6), declining allowed, the child let go into
   the world. Needs the creator's registry pass to have landed first, or the bill prices nonsense.
   *(The registry pass landed v11.70: a parameter is `paramOf(owner, key, part, frame)` — label, unit, type, bands, default, value — creatures_spec.js.)*
   *(Built v11.72, the finback: `x` opens the lab as the creator on the parent's spec, the clade locked; closing unchanged lays a copy, closing
   changed within the budget lays the child and plays the sparkle, over the budget the lab will not commit. line.js `BUDGET` prices the diff off
   the registry and grows with the generation; the fuel half of §6 was a cooldown by the child's derived mass until the player had hunger.)*
   *(Built v11.73: the player's hunger on the ledger's own model, and the clutch paid from the stomach at `LINE.egg` of the child's mass per egg;
   the cooldown is gone. The materials are §6b, proposed.)*
5. **The sparkle** (§7) — small, and it should arrive with the first handover so the tell exists from the beginning. *(Built v11.69 for the
   handover; v11.72 for the closed mutation window, on the clutch: a screen-space four-point star, `starPath`, with a short trail.)*
6. **The other two modes**: the ringmouth's one spawning and scheduled death; the hingeshell's brood and den. *(The ringmouth half built v11.74: the
   soft-arm's one clutch, the brood — no feeding, the wasting, the guarding — the death at the hatch, and the age; the coilshell as the finback's mode. The
   hingeshell's den built v11.76: the den — the shel field or a solid — the guard on every clutch, the moult on the player and the growth through it.)*
7. **§8.2's derived `DEFS`**, and with it variants as real ledger entries, marketshare, and the shrine's ecology tab.
