# FLIGHT — the flyers: what they are, and how flight works in the game

**Status (23 Dec 2026, v11.378):** the flyer flies (v11.371; its climb, stall and crash v11.372) and has its body and motion (v11.378) (`src/flight.js`; the body `SPECS.soarer`, its wings the part `wings`,
creatures_builders.js `webWings`). Its name, *soarer*, is a working name. Under `TETHYS.md` and beside `LANDLIFE.md`, which says how the ringmouths came to fly and what the
common small flyer (the crosser) carries to the islands. The numbers are held by `test/fly.js`.

## Decided (22 Dec 2026)

The person: *"I want to be able to soar through the clouds and such and begin experiencing that in testing"*; *"these animals likely came from a continent far away, so they are the
first animal that originated somewhere else. This means they can have their own distinct sort of biology"*; *"we will eventually need to speciate it on an island to island basis if any
of these flyers lose their wings and become fully terrestrial"*; and, of the plan below, *"let's build the first flyable version as one that can dive"*.

1. **The player's flyer is a soaring ringmouth about 3 m across that dives.** The tern-sized crosser (LANDLIFE decided 5) stays the common small one; this is its larger cousin. It
   corrects a line of LANDLIFE's: poor oxygen keeps a *flapping* flyer small. A soaring one is held up by the air it finds, and Earth's largest flyers all soared.
2. **It is the first animal here from somewhere else**, and its biology is the continental line's, not the sea's (below).
3. **The order:** (1) a rough body with real gliding, lifted by clouds, gust fronts and slopes (this version); (2) the body and its motion done properly; (3) feeding from the air,
   colonies, other flyers; (4) the islands' own species, the flightless ones among them.
4. **Rising air from clouds** was decided the same day (CLOUDS.md §20): *"yes clouds should lift flyers. and should thus grow and die."*
5. **A hard crash only tumbles it,** no wound (the person, asked: *"Only tumble"*).

## What it is modelled on

| Earth | what is taken | what is not |
|---|---|---|
| bats | a wing of skin between long limbs, and a body that flies with it | bones: these arms are muscle and shorten instead of folding |
| the frigatebird | climbs in trade cumulus for days, nests on islands | it cannot wet itself; ours dives |
| gannets, tropicbirds | the plunge, wings drawn in | |
| Quetzalcoatlus | the launch off all four limbs at once, which lets a heavy flyer leave flat ground | its size |
| the bar-headed goose (the person's *"that bird that goes to like, 7000m elevation"*) | blood that grips oxygen hard, for thin air: copper blood's version | the flapping that takes it there |
| flying squid | they leave the water by the funnel's jet, at 9–11 m/s | the way flight began: they never got past gliding (LANDLIFE) |

**Its biology, the continental line's** (none of it in the game yet but the body, the lung and the launch): the mantle's cavity, a sea ringmouth's jet, is a lung and makes the body light;
a dry, velvety skin; eggs in lime shells, laid on land; a long life with few young, where the sea's ringmouths breed once and die. Long-lived, wide-ranging and few-young is
the life that on Earth goes with a good memory, so it is a fair candidate for the clever one: it would show as others seeing you circle, and coming to share the lift.

**On the islands:** a line that finds its food on land stops flying, as rails, pigeons and ducks did over and over, and differently on each island; one that finds it in the sea gives up the air for the water, as
the penguins did. That would be the islands' first large land animals, and the plants would then need defences.

## The body

0.55 m of mantle, 1.05 m with its arms, 3 m across, 6.5 kg (derived: the build's volume less a quarter of the mantle for the lung, `DERIVE_K.sac`). The eight arms: the four oar arms are the wings, two a side, the
first the leading edge past a wrist to the tip, the second through the web to the trailing edge; the web runs back along the mantle; two grasp arms forward under the ring, two keel arms its legs. The squid's fins at
the mantle's end lie flat, a forked tail. Dark above, pale below, as birds that fish in clear water are. An arm has no bones, so the wing is not folded at joints: it is **shortened**, and lies along the body.

**How it moves** (v11.378; creatures_builders.js `webWings`, parts.js `flyArms`, `FARM`). A wing is a mix of three: spread; drawn in, a cloak round the mantle; stood on, its wrist on the ground. It draws in from the tip, the wrist forward (a gannet's M), and a little on
each upstroke. The two wings twist against each other to roll. On land it stands on its wrists and its two keel arms, as pterosaurs stood on their hands. In the air the grasp arms are held together ahead, straight for a dive, and the keel arms folded under the body until it brakes or lands.
The web passes 0.45 of the light on its far side (`MATWEB`), blue-green from its copper blood; its darker lines are the arms' side fingers (cirri).

## The flight

Lift, drag, weight and the beat, on a real wing in Earth's air (`FLY`). Nothing is scripted. At 6.5 kg on 0.85 m² it stalls at 9 m/s, glides best at 11–12 (15 to 1), sinks 0.7 m/s, and circles in 15 m.

- **The beat.** The nose comes up at once and it climbs: steady, 1.3 m/s for about two minutes; hard, 5 m/s, spent in about 10 s, back after 30 s of gliding. That is a big bird's sprint, not its day's work
  (a bar-headed goose over the Himalaya climbs at a third of the steady beat): raised in v11.372 for play, still inside what muscle gives.
- **Up is paid for** (v11.372; the person: *"to even attempt and fail, like an airplane"*, *"you have to have some skill to fly properly, like knowing to go down sometimes into an obstacle to gain enough velocity to clear it"*).
  It goes where you look, can afford it or not. Pulled up from a glide it wins about 3 m, runs out of speed and **stalls**: it shudders, a wing drops, and it falls some 10 m before it flies again. Looked steeply down for 2.5 s first, the same pull clears 34 m.
- **Down is loose:** looking down pushes it over and draws the wings in. Nothing levels it before the ground. Into the ground or a tree at 7 m/s or more it **tumbles**: down for a second or two, unhurt.
- **The dive.** Folded, 35–45 m/s; the plunge goes some 10 m deep. A pull out of it is held to 4 g.
- **Out of the water** by one gulp through the funnel; **off the ground** by every arm at once. Both need the surface, or the floor, and a second between.
- **What it does by itself,** hands off or looking near the horizon: keeps its speed over the stall by lowering its nose, draws its wings in as it speeds up, spreads them to pull.

**The air** (`airAt`, `UPDR`), read ten times a second where the body is:

| | m/s | |
|---|---|---|
| a growing cloud | up to 4.5 | in its core, from its base to its top; a third of that far below it (CLOUDS.md §20) |
| a dying one | down to −1.6 | |
| between clouds | −0.35 | |
| a shower's tower | up to 8 more | while it grows; under it, once it pours, 4 down |
| a gust front's edge | up to 2.8 | the ring a dying shower leaves, all the way round (CLOUDS.md §21) |
| a slope the wind climbs | up to 5 | the wind times the slope, gone by some 400 m over it; its lee sinks |
| the wind near the sea | slower | a log profile, so a low flyer in a strong wind meets less of it |

Not in it: turbulence, the waves' own lift, lift over warm ground by day.

## Not built

Breath under water (it can stay down as long as it likes). Wounds from flying into the ground: it tumbles, and gets up. Laying (the line's `x` says *not yet: it nests on land*). Feeding from the air: it can bite and grab as any body can, but nothing is made for the snatch.
Others of its kind: none lives in the world. Colonies, the crosser, the flightless ones.

## Open — the person's

1. **Its name.**
2. Should it know where the lift is — a sign the animal would feel — or should you read the clouds?
