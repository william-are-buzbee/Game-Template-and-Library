## v11.NNN — the hingeshells in plates (1 January 2027)

**Now (stage 1 of 4):** the sickle, the lash and the tread are drawn again: a shield for a head and a row of stiff arched plates, each lapping the next. The sickle is 8.5 m long over all, the lash 8 and the tread 17. Nothing on them opens. The other fourteen still have the board on the back and come next.

The person, 1 January: *"they are just these segmented insectoid like underwater creatures. They are more rigid and have closed circulation and such"*; *"I think the hingeshells need no gimmick … I'd rather it be an original design based on the Tethys art style. Except the scuttle is perfect"*; and on the second sheet: *"I enjoy A for everything except B for the tread. and the lash looks good with or without fins, aka A or B."*

| | the old body | now |
|---|---|---|
| sickle | 12.7 m over all, 30 t, 8.5 m/s, turns 0.7 rad/s | 8.3 m, 6.4 t, 8.6 m/s, 1.3 rad/s |
| lash | 11.4 m, 5.8 t, 7.7 m/s, 1.3 rad/s | 7.9 m, 0.68 t, 7.6 m/s, 2.0 rad/s |
| tread | 17.2 m, 137 t, 0.9 m/s | 17.1 m, 151 t, 0.9 m/s |

**One body for the clade, set by numbers** (`src/plated.js`; the `plated` core in `creatures_spec.js`): an outline, how many plates, how long the shield is, how much smaller each plate is than the last. The tread's is the same thing with fourteen narrow plates and a brow in place of the shield. Each plate is stiff, lies over the front of the next and turns a few degrees on it. That joint is the hinge in the clade's name now. The body bows with its turning, up to 18° from end to end, and its tail goes down a little as it gathers to strike.

**What each part is for.** The sickle's two blades hang folded, swing out flat as it speeds up, draw back and go out straight at what it strikes. It rests on the tips of its paddles with the blades folded under it. The lash trails two whips and flicks them. The tread's eyes are a row in the dark under its brow, and its feet stand still on the ground while they carry it.

**In a fight.** A lighter body has lighter jaws. The sickle takes a finback's tail off in six seconds, where it took half of one; it is a strike and a hold now, not shears. No plate is cut through by anything that hunts here, as before (`COVER_T.plate`). The lash's whips go round a body as thick as a hood's, one from each side (`WPN.whips.hook` 0.3 for 0.22): with shorter whips it swam round a finback without taking hold.

**A place to lie.** A hingeshell that a rock stopped on its way to its den lay down short of it, uncovered (one in 25, the old bodies too). The place it comes to is its den now, if something stands beside it (taken from the eel's branch, `restStep`). And one that is held off the ground between two rocks for four seconds goes and lies somewhere else; it hung there until it slid off (`LIE.hang`). Of 96 put down beside a rock, all 96 lie in their dens.

**The tread's mouth** is under its belly behind the comb, where the old one's was, so that it need not tip its tail into the air to eat.
