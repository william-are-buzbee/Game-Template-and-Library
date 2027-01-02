// creatures_spec.js — a species is a spec, a builder is a compiler (CREATOR.md, built v11.10). compile(spec, s, pal) turns a plain
// object — a core (the body) and a list of parts — into the same {g, anim, hit, rigs} every hand builder in creatures_builders.js
// returns, so nothing downstream (spawn, the AI, the zoo, the preview, the player) knows which way an animal was made. derive(spec)
// reads the numbers off the same object: mass, drag, thrust, speed, turn, hp, the movement mode, a cost in points, warnings.
// validate(spec) is the clade grammar: which cores and parts a clade may have, the parts it must have, and every parameter's
// range (a believable band, and a wider band the lab clamps at). SPECS holds every species of the roster (all of them since v11.25:
// the last eighteen hand builders became specs — CHANGELOG v11.25; the kit they compile from stays in creatures_builders.js).
// The coordinates in a spec are the hand builders' own: metres along +z at the authoring scale `s`, the nose forward.
const VALVE={still:0.3,lift:0.1,p:5}; // v11.232 (BEHAVIOUR §3f): a hingeshell's valves at rest (under still, the anim's speed) breathe — raised by up to lift rad over their resting lift and lowered again over p s (an absolute lift: some kinds' resting lift is 0.03, and a share of it would not show) (PLANET's hinge: raised swimming or walking, clamped shut when threatened)

// ---------- the clade grammar ----------
// cores: the body kinds a clade may build on. req: parts every animal of the clade carries (validate adds them if missing; the lab
// won't remove them). Ranges: a part parameter's range is {b:[lo,hi], x:[lo,hi]} — the believable band and the extreme band —
// in the units of its kind: 'len' and 'z' are multiplied by the core's reference length, 'n' counts, 'k' plain numbers.
const GRAMMAR = {
  ringmouths: {
    cores: ['mantle', 'coilbody', 'sac', 'cups', 'keeled'],
    req: ['eyes:collar', 'mouth', 'arms'],
    density: 1.02,
    shell: 2.6,
    eye: 'black, set in the skin: a collar, and a hunter\'s cluster forward'
  },
  slowbloods: {cores: ['lathe', 'chain', 'longback'], req: ['eyes:ring', 'mouth', 'tail'], density: 1.06, shell: 1.6, eye: 'black, set in the skin: six round the head, a hunter\'s pair forward'},
  hingeshells: {cores: ['plated', 'trunk', 'shield', 'bean', 'arches'], req: ['mouth'], density: 1.12, shell: 1.8, eye: 'black, in the shell\'s rim or the end of a stalk', moult: true}, // moult (v11.66, PLANET): the clade sheds its exoskeleton — a soft state and a shed carapace (creatures_ai.js MOULT)
  // the drifters (DRIFTERS.md, v11.16; in the lab since v11.25): the ring kept radial and hung with stinging arms, no eyes, no mouth
  // parts — the bell pulses, the float sails; translucent (spec.mat 'glass')
  drifters: {cores: ['bell', 'float'], req: ['arms'], density: 1.01, shell: 1, eye: 'none'}
};
const CLADE_LIMIT = {ringmouths: 16, slowbloods: 16, hingeshells: 8, drifters: 5}; // half-length in metres a spec may claim before the calculator objects (PLANET; the veil is a 16 m ringmouth)
// The creator's own ceiling (v11.67.2, CREATOR.md "The size ceiling"). Two numbers, and they have to agree: `size` is the half-length a
// spec *claims* (DEFS reads it; derive warns when the geometry disagrees) and `s` is the build scale the geometry is actually multiplied
// by. A core's own length is clamped by its extreme band (the longest is trunk L 20), so the longest body expressible is 20 × SPEC_SCALE_MAX
// — 240 m, whose half-length is SPEC_SIZE_MAX. They were 30 and 10 as bare numbers in lab.js, which capped the geometry at 200 m while the
// claim could not exceed 60, so a big animal always warned "longer than its size says". Past this the world cannot host the animal at all
// (the doc's list: a creature belongs to one 215 m cell, and the far plane is 1600)
const SPEC_SIZE_MAX = 120, SPEC_SCALE_MAX = 12;
// a palette with every key any part reads, for the dry builds the defaults, the grammar and the calculator do
const DRY_PAL = (() => {
  const o = {};
  for (const k in PAL) for (const key in PAL[k]) if (!o[key]) o[key] = PAL[k][key];
  return o;
})();
function palk(pal, ...keys) {
  for (const k of keys) {
    const c = pal[k];
    if (c) return c;
  }
  return [0.5, 0.5, 0.5];
}

// ---------- the cups (v11.506) ----------
// The person, 1 January 2027, of the ringmouths: "less like squids and more like a unique, adaptive underwater species", with no gladius but "another
// structure instead", and, of ten drawings of the arrow, this one: "H2 for sure". The trunk is a row of stiff cups, each standing a hand's breadth
// inside the one ahead of it, and the muscle is in between: drawn out it fills, pulled in it throws the water out behind. That is the skeleton and
// the pump at once, and needs no rod. The first cup is a collar with a rim at both ends; the head stands in it and cannot turn in it.
// At the collar radius R and the length L; what is along the body goes with L, what is across it with R. head: its rings back to front [z, half width, half height, middle y, lean (how far its top lies
// behind its bottom, of its height)]. rims: the cups' hinder rims, front to back [how far along L, radius over R, depth of its three waves over R]; each cup is turned a
// sixth from the last, so a wave lies over a hollow. front: the collar's fore rim [z, radius, wave], lip its thickness, in its inner wall [how deep,
// radius], cut and dent: at the two notches the arms leave by, how far the rim is set back and how far the collar is drawn in. gap: how far a cup stands off the
// one it is in; hide: how deep that one's rim turns in to it. fill: the share of its outline that is the animal, the rest the sea's own water, between the cups and in the last one, which is open behind. Tones: what the body's colour is multiplied by: warm along a rim, and a half-step darker than the body (a rim lighter in red alone is the body's own colour again by 5 m, where the water has taken the red), dark in a gap
const CUP = {
  R: 0.244, L: 1.15,
  head: [[0.14, 0.19, 0.184, -0.006, 0.3], [0.28, 0.203, 0.193, -0.014, 0.25], [0.38, 0.198, 0.19, -0.014, 0.18], [0.53, 0.152, 0.142, -0.034, 0.08], [0.66, 0.092, 0.084, -0.052, 0], [0.725, 0.054, 0.051, -0.055, 0]],
  rims: [[0.087, 1, 0.41], [0.435, 0.82, 0.45], [0.739, 0.607, 0.41], [1, 0.377, 0.533]],
  front: [0.335, 0.228, 0.05], lip: 0.016, in: [0.13, 0.176], cut: 0.07, dent: 0.2, gap: 0.022, hide: 0.035, fill: 0.55,
  warm: [0.97, 0.75, 0.63], dark: [0.24, 0.27, 0.28], deep: 0.08, tooth: [0.72, 0.69, 0.57], blade: [0.27, 0.25, 0.23]
};
const CUP_IN = -0.35; // how far in a hard squeeze pulls the cups, of their slide
// a ring of m corners from the top round, as G.skin takes it: half width w and half height h about (0, y), each corner's own way along (dz) and share of the radius (sh)
function cupRing(m, z, w, h, y, dz, sh, lean) {const q = []; for (let i = 0; i < m; i++) {const a = (i / m) * TAU, k = sh ? sh(i) : 1, v = Math.cos(a) * h * k; q.push([Math.sin(a) * w * k, v + y, z + (dz ? dz(i) : 0) - (lean || 0) * v]);} return q;}
// the three waves of cup n's rim, twelve corners round: back at a wave, forward between two
function cupWave(A, n) {return i => -A * [1, 0, -1, 0][(i + 2 * (n + 1)) % 4];}

// ---------- the cores ----------
// A core builds the body's static parts into ctx.P and returns the frame F: the extents (nose, tail), the reference length L, the
// radius/half-width/half-height along z, and the anchors the parts default to. anim(t,spd,st,B) is the body's own motion, hit the
// capsules, volume/area the calculator's inputs (at s=1; compile scales them).
const CORES = {
  // ringmouths, the jetters (buildJetter): a mantle L long and R round at the collar, tapering back into a tail knob, the collar sphere
  mantle: {
    clade: 'ringmouths',
    params: {L: {label: 'length', k: 'k', b: [0.6, 6], x: [0.3, 14], d: 2.5}, R: {label: 'mantle radius', k: 'k', b: [0.12, 1.6], x: [0.06, 4], d: 0.6}},
    build: (ctx, c) => {
      const P = ctx.P,
        pal = ctx.pal,
        L = c.L,
        R = c.R,
        M = mantleRings(c), // the spine (v11.246): the mantle's rings, back to front — null while it is the plain cone it always was
        yb = M ? M[0][2] : 0,
        fz = z => 0.2 + (z - 0.2) * R / 0.6; // a place on the head, before its middle (0.2): these were written for R 0.6 and stood still as R changed, so the arrow's (R 0.25) beak, eyes and arms stood 30 cm ahead of its nose (v11.478)
      if (!M) P.push(part(G.cyl(R * 0.92, R * 0.28, L, 8), 0, 0, -L / 2 + 0.1, palk(pal, 'mantle', 'top'), {r: [HPI, 0, 0], c2: pal.belly}));
      else {
        const kf = (c.kf === undefined ? 0.92 : c.kf) * R; // a small head's ball is not wide yet where the cone ends (the soarer's): there the cone goes on to its middle, or its front is an open rim (v11.478)
        P.push(part(G.loft(R * 0.38 < 0.1 ? M.concat([[kf, 0.2, 0, kf]]) : M, 8), 0, 0, 0, palk(pal, 'mantle', 'top'), {r: [HPI, 0, 0], c2: pal.belly})); // open at both ends: the knob and the collar close them
      }
      P.push(part(G.sph(R * 0.3, 6, 5), 0, yb, -L + 0.1, palk(pal, 'mantle', 'top')));
      P.push(part(G.sph(R * 1.06, 8, 6), 0, 0, 0.2, palk(pal, 'mantle', 'top'), {s: [1, 0.92, 0.72], c2: pal.belly}));
      const rM = M ? profR(M) : null,
        rAt = z =>
        z > 0.2 ? R * 1.06 * Math.max(0, 1 - Math.pow((z - 0.2) / (R * 1.06 * 0.72), 2)) : M ? rM(Math.min(z, 0.1)) : lerp(R * 0.28, R * 0.92, (z + L - 0.1) / L);
      let mvol = ((Math.PI * L) / 3) * (0.92 * 0.92 + 0.92 * 0.28 + 0.28 * 0.28) * R * R;
      if (M) {mvol = 0; for (let i = 1; i < M.length; i++) {const a = M[i - 1][0], b = M[i][0]; mvol += ((Math.PI * (a * a + a * b + b * b)) / 3) * (M[i][1] - M[i - 1][1]);}}
      return {
        L: L,
        nose: 0.2 + R * 0.76,
        tail: -L + 0.1,
        Rmax: R * 1.06,
        rAt: rAt,
        wAt: rAt,
        hAt: z => rAt(z) * 0.92,
        zAt: u => lerp(0.2 + R * 0.76, -L + 0.1, u),
        sway: false,
        round: true,
        ride: M && profBent(M) ? rideOf(profV(M, 2), 1) : null,
        anchors: {
          collar: {z: fz(0.42), R: R * 0.98, r: R * 0.05, sy: 0.82, y0: 0},
          cluster: {y: R * 0.62, z: fz(0.55), R: R * 0.42, r: R * 0.12},
          mouth: {y: -R * 0.08, z: fz(0.72), R: R * 0.3},
          ring: {z: fz(0.62), R: R * 0.62},
          skirt: {z: -L * 0.7, R: R, h: R * 1.3, len: L * 0.42},
          ridge: {w: R * 0.2, h: R * 0.26, len: L * 0.72, y: R * 0.86, z: -L * 0.44}
        },
        anim: (t, spd, st, B) => {
          const M = st.mant, e = M ? 1 - mantleAt(M, JET.lag) : 0, pu = (1 + 0.05 * Math.sin(t * 3) * (1 - e) + (st.pulse || 0) * 0.15) * (1 - 0.24 * e); // v11.NNN: as thick as it is full (jet.js)
          B.body.scale.set(pu, pu, (1 - (st.pulse || 0) * 0.1) * (1 + 0.06 * e));
        },
        hit: [{a: [0, 0, -L + 0.1], b: [0, 0, 0.6], r: R * 0.95}],
        volume: mvol + (4 / 3) * Math.PI * Math.pow(R * 1.06, 3) * 0.92 * 0.72,
        area: Math.PI * R * R * 1.06 * 0.97,
        cd: 0.55,
        jet: true
      };
    }
  },
  // ringmouths, the cups (v11.506; CUP, above): a collar with the head standing in it, and behind it cups that slide in and out of one another on the beat. L from
  // the axis's zero to the last rim, R the collar's radius, rims the cups (none: CUP.rims), slide how far each is drawn out full, a share of its length
  cups: {
    clade: 'ringmouths',
    light: true, // it has a light form for the far bake (compile's far)
    params: {
      L: {label: 'length', k: 'k', b: [0.6, 5], x: [0.3, 12], d: 1.15},
      R: {label: 'collar radius', k: 'k', b: [0.12, 1.2], x: [0.06, 3], d: 0.244},
      slide: {label: 'slide of the cups', k: 'k', b: [0, 0.25], x: [0, 0.4], d: 0.15},
      rims: {label: 'the cups', k: 'l', d: null}
    },
    build: (ctx, c) => {
      const pal = ctx.pal, R = c.R, L = c.L, far = !!ctx.far, m = 12, H = CUP.head, hz = z => (z * L) / CUP.L, hr = r => (r * R) / CUP.R, // CUP's numbers in this body: along it by L, across it by R (a starved one is thinner and no shorter: line.js gauntClade)
        
        C = (c.rims || CUP.rims).map(q => [-q[0] * L, q[1] * R, q[2] * R]), N = C.length, zf = hz(CUP.front[0]), rf = hr(CUP.front[1]),
        len = C.map((q, i) => (i ? C[i - 1][0] - q[0] : 0)), // each cup's own length, from rim to rim
        nose = hz(H[H.length - 1][0]), e = C[N - 1], tail = e[0]; // tail: the last rim; its three waves stand past it by e[2]
      // the outline [z, radius], back to front: each cup from its rim to where it goes into the one ahead
      const prof = [];
      for (let i = N - 1; i > 0; i--) prof.push([C[i][0], C[i][1] * 1.03], [C[i - 1][0] - 1e-4, C[i - 1][1] * 1.03 - hr(CUP.gap)]);
      prof.push([C[0][0], C[0][1] * 1.03], [zf, rf]);
      for (const h of H) if (hz(h[0]) > zf) prof.push([hz(h[0]), hr((h[1] + h[2]) / 2)]);
      let vol = 0;
      for (let i = 1; i < prof.length; i++) {const a = prof[i - 1][1], b = prof[i][1]; vol += ((Math.PI * (a * a + a * b + b * b)) / 3) * (prof[i][0] - prof[i - 1][0]);}
      const rAt = z => {if (z <= prof[0][0]) return z < tail - e[2] ? 0 : prof[0][1]; for (let i = 1; i < prof.length; i++) if (z <= prof[i][0]) {const a = prof[i - 1], b = prof[i]; return lerp(a[1], b[1], (z - a[0]) / (b[0] - a[0]));} return z > nose ? 0 : prof[prof.length - 1][1];};
      const cups = []; // the meshes of the cups that slide, front to back, how far each goes back full, and where it comes off
      if (ctx.bf && !ctx.fp) { // the calculator and the defaults want the numbers alone
        const col = palk(pal, 'mantle', 'top', 'flesh'), bel = pal.belly || col, P = ctx.P, sk = (S, o, x) => part(G.skin(S, o), 0, 0, 0, x ? x : col, {c2: x ? null : bel}),
          rim = (i, z, r, A, n) => cupRing(m, z, r, r * 0.965, 0, A ? cupWave(A, n) : null, null, 0),
          wall = i => { // cup i's outside: from inside the one ahead to its own rim, widening a little there
            const a = C[i - 1], b = C[i], rn = a[1] * 1.03 - hr(CUP.gap), zn = a[0] + hz(0.045) + len[i] * c.slide, flare = i < N - 1 ? 0.012 : 0.1, w = cupWave(1, i);
            return () => [rim(i, zn, rn, 0, 0)].concat(far ? [] : [rim(i, lerp(a[0], b[0], 0.66), b[1] * 0.965, b[2] * 0.45, i)], [cupRing(m, b[0], b[1] * 1.03, b[1] * 1.03 * 0.965, 0, cupWave(b[2], i), q => 1 - flare * w(q), 0)]);
          },
          ledge = i => () => {const b = C[i], ri = b[1] * 1.03 - hr(CUP.gap + 0.026); return [rim(i, b[0], b[1] * 1.03, b[2], i), rim(i, b[0] + hz(CUP.hide), ri, b[2] * 0.9, i)];}, // the rim turned in to the cup behind it: the dark line round the body
          tone = far ? [[0.985, 0.875, 0.815]] : [1, CUP.warm]; // far: the mean of the two
        // the head, its back in the collar
        P.push(sk(() => (far ? [1, 3, 5] : [0, 1, 2, 3, 4, 5]).map(j => cupRing(far ? 7 : 9, hz(H[j][0]), hr(H[j][1]), hr(H[j][2]), hr(H[j][3]), null, null, H[j][4])), {b: far, tone: (i, j) => (j || far ? 1 : 0.8)}));
        // the collar: its inner wall, the fore rim with its two notches, and back to the hinder rim, drawn in from the notches
        const F0 = CUP.front, notch = i => i === 4 || i === 8, fore = (z, r, cut, dent) => cupRing(m, z, r, r * 0.965, hr(-0.014), i => hz((notch(i) || i === 0 ? -F0[2] : i % 4 === 2 ? F0[2] : 0) - (notch(i) ? cut : 0)), i => (notch(i) ? 1 - dent : 1), 0),
          back = cupRing(m, C[0][0], C[0][1] * 1.03, C[0][1] * 1.03 * 0.965, 0, cupWave(C[0][2], 0), null, 0), mid = cupRing(m, lerp(zf, C[0][0], 0.5), C[0][1] * 1.005, C[0][1] * 1.005 * 0.965, 0, i => hz(notch(i) || i === 0 ? -0.02 : i % 4 === 2 ? 0.02 : 0), i => (notch(i) ? 0.85 : 1), 0),
          inner = cupRing(m, zf - hz(CUP.in[0]), hr(CUP.in[1]), hr(CUP.in[1]) * 0.965, hr(-0.014), null, null, 0);
        P.push(far ? sk(() => [inner, fore(zf, rf, CUP.cut, CUP.dent), back], {tone: (i, j) => (j ? 1 : CUP.dark)}) : sk(() => [inner, fore(zf - hz(0.004), rf - hr(CUP.lip), CUP.cut, CUP.dent), fore(zf, rf, CUP.cut, CUP.dent), mid, back], {tone: (i, j) => [CUP.dark, CUP.warm, 1.03, CUP.warm][j]}));
        P.push(sk(ledge(0), {flip: true, tone: () => CUP.dark}));
        let back0 = 0;
        for (let i = 1; i < N; i++) {
          const S = far ? P : [];
          S.push(sk(wall(i), {tone: (q, j) => tone[j]}));
          if (i < N - 1) S.push(sk(ledge(i), {flip: true, tone: () => CUP.dark}));
          else { // the jet: the last cup open behind, dark down it
            const q = C[i];
            S.push(sk(() => {const w = cupWave(1, i), S0 = cupRing(m, q[0], q[1] * 1.03, q[1] * 1.03 * 0.965, 0, cupWave(q[2], i), j => 1 - 0.1 * w(j), 0); return [S0, S0.map(v => [v[0] * 0.72, v[1] * 0.72, lerp(v[2], q[0] + hz(0.08), 0.8)])];}, {flip: true, b: true, bk: CUP.deep, tone: () => CUP.dark}));
          }
          back0 += len[i] * c.slide;
          if (far) continue;
          const o = new THREE.Mesh(merge(S), ctx.mat || MAT);
          o.userData.skin = true; // it is the body's own skin: what a part is seated on (seatRun)
          ctx.bf.add(o);
          const a = C[i - 1]; // the rim it comes out of: where a mouth has it off, and the hole it leaves (eating.js cupOff): how far in, its radius, its wave and its turn
          cups.push({o: o, d: back0, z: a[0], hole: [a[0] + hz(CUP.hide), a[1] * 1.03 - hr(CUP.gap + 0.02), a[2] * 0.9, i - 1]});
        }
      }
      let ck = null;
      const go = easer(2.5), puff = easer(5), hush = easer(9), beat = ctx.beat || (ctx.spec && ctx.spec.core.beat) || [1.8, 0.45];
      return {
        L: L,
        nose: nose,
        tail: tail,
        Rmax: R * 1.03,
        rAt: rAt,
        wAt: rAt,
        hAt: z => rAt(z) * 0.965,
        zAt: u => lerp(nose, tail, u),
        sway: false,
        round: true,
        ride: null,
        cups: cups,
        anchors: {
          collar: {z: hz(0.462), R: hr(0.172), r: hr(0.022), sy: 0.94, y0: 0},
          cluster: {y: hr(0.06), z: hz(0.56), R: hr(0.08), r: hr(0.024)},
          mouth: {y: hr(-0.055), z: nose, R: hr(0.052)},
          ring: {z: hz(0.37), R: hr(0.204)},
          skirt: {z: -L * 0.85, R: R * 0.7, h: R, len: L * 0.3},
          ridge: {w: R * 0.2, h: R * 0.26, len: (zf - C[0][0]) * 0.8, y: R * 0.95, z: (zf + C[0][0]) / 2} // on the collar: the cups behind it slide
        },
        // the pump: out as it fills, in as it throws. f: 0 the cups as they are drawn, 1 drawn right out, under 0 pulled in. At rest it breathes; swimming, and the more on the jet,
        // it goes the whole way on the beat, in over a fifth of it and out over the rest. A squeeze of the player's own (st.pulse, 1 as it is made and dying off) has it over the beat's
        anim: (t, spd, st) => {
          if (!ck) ck = swimClock(beat[0], beat[1]);
          const u = (ck(t, spd) / TAU) % 1, w = u < 0.2 ? 1 - smooth(0, 0.2, u) : smooth(0.2, 1, u), g = go(t, st.jet ? 1 : smooth(0.3, 2, spd)), pu = st.pulse || 0;
          let f = lerp(0.12 + 0.3 * w, CUP_IN + (1 - CUP_IN) * w, g);
          f = lerp(f, lerp(1, CUP_IN, Math.min(1, pu * 1.15)), puff(t, pu > 0.03 ? 1 : 0));
          const M = st.mant;
          if (M && (M.on || M.sq || M.m < 0.995)) { // v11.NNN: on the jet the cups stand by what is in them (jet.js), each a moment after the one before it; the beat has them again as they fill past it
            f = lerp(f, 1, hush(t, M.on || M.sq ? 1 : 0));
            let z = 0, d0 = 0;
            for (let i = 0; i < cups.length; i++) {const q = cups[i], full = (mantleAt(M, i * JET.lag) - JET.lo) / (JET.out - JET.lo); z += (q.d - d0) * Math.min(f, lerp(CUP_IN, 1, clamp(full, 0, 1))); d0 = q.d; q.o.position.z = -z;}
          } else {hush(t, 0); for (const q of cups) q.o.position.z = -q.d * f;}
        },
        hit: [{a: [0, 0, -L * 0.85], b: [0, 0, nose - R * 0.9], r: R * 0.9}],
        volume: vol * CUP.fill,
        face: nose - zf + hz(CUP.cut / 2), // what of its length is the head, ahead of the middle of the collar's rim (derive's trunk: the camera's arm)
        area: Math.PI * R * R * 1.02,
        cd: 0.8, // a step at every rim and a mouth open behind: more than the mantle's smooth 0.55
        jet: true
      };
    }
  },
  // ringmouths, the shelled (coilBody): the soft body under a shell — a flesh ellipsoid at z, the shell a required part (coil or cone)
  // (v11.25: also the crawlers — the lurker and the watcher are a mantle laid on the floor with no shell: y lifts it, breathe is the
  // lurker's slow swell; ws/hs the sphere's segments; shell is required only when the spec says it is a coilshell)
  coilbody: {
    clade: 'ringmouths',
    soft: true, // its body is in a group of its own, and draws back into the shell (compile)
    params: {
      R: {label: 'body radius', k: 'k', b: [0.15, 1.2], x: [0.08, 3], d: 0.46},
      z: {label: 'z (fore–aft)', k: 'k', b: [-1, 4], x: [-4, 8], d: 0.15},
      y: {label: 'y (up)', k: 'k', b: [-0.3, 1], x: [-2, 3], d: 0},
      sx: {label: 'width', k: 'k', b: [0.8, 1.4], x: [0.5, 2], d: 1.1},
      sy: {label: 'squash', k: 'k', b: [0.6, 1.2], x: [0.3, 2], d: 0.85},
      sz: {label: 'stretch', k: 'k', b: [0.7, 2], x: [0.4, 3], d: 1.5},
      ws: {label: 'segments round', k: 'n', b: [6, 10], x: [4, 16], d: 8},
      hs: {label: 'segments up', k: 'n', b: [4, 8], x: [3, 12], d: 6},
      breathe: {label: 'breathe', k: 'k', b: [0, 0.05], x: [0, 0.2], d: 0},
      bf: {label: 'breath rate', k: 'k', b: [0.5, 2], x: [0.1, 5], d: 1.3},
      // v11.511: a head in the mouth of a shell, in place of the ball: a plug as wide as the body behind its middle, drawing in ahead of it to a blunt end that the mouth is in. snout: that end's radius, of
      // the body's (0: the ball); dip: how far under the middle the mouth is, of the body's radius
      snout: {label: 'blunt end', k: 'k', b: [0, 0.6], x: [0, 0.9], d: 0},
      dip: {label: 'mouth low', k: 'k', b: [0, 0.25], x: [-0.5, 0.5], d: 0}
    },
    build: (ctx, c) => {
      const P = ctx.P,
        pal = ctx.pal,
        R = c.R,
        z = c.z,
        y = c.y || 0,
        fl = palk(pal, 'flesh', 'top'),
        uN = c.snout > 0 ? Math.sqrt(1 - c.snout * c.snout) : 1, low = u => -c.dip * R * (u > 0 ? (u / uN) * (u / uN) : 0);
      if (c.snout > 0) {
        const n = ctx.far ? 7 : 9, kn = (u, k, d) => (c.ek ? knotV(c.ek, u, k) : d);
        P.push(part(G.skin(() => (ctx.far ? [-0.7, 0.1, 0.62, uN] : [-0.7, 0, 0.42, 0.7, 0.86, uN]).map(u => {const r = R * Math.sqrt(1 - Math.max(0, u) * Math.max(0, u)); return cupRing(n, z + u * R * c.sz + kn(u, 'dz', 0), r * c.sx * kn(u, 'kw', 1), r * c.sy * kn(u, 'kh', 1), y + low(u) + kn(u, 'dy', 0), null, null, 0);}), {a: true, b: !!ctx.far}), 0, 0, 0, fl, {c2: pal.belly || fl}));
      } else P.push(part(c.ek ? G.ellK(R, c.ws, c.hs, c.ek, c.sy, c.sz) : G.sph(R, c.ws, c.hs), 0, y, z, fl, {s: [c.sx, c.sy, c.sz], c2: pal.belly || fl})); // the spine's knots (v11.246) bend and swell it
      const ek = c.ek,
        rAt = zz => {
        const u = (zz - z) / (R * c.sz);
        return R * Math.max(c.sx, c.sy) * Math.sqrt(Math.max(0, 1 - u * u)) * (ek ? Math.max(knotV(ek, u, 'kw'), knotV(ek, u, 'kh')) : 1);
      };
      const ell = (k, kk) => zz => {
        const u = (zz - z) / (R * c.sz);
        return R * k * Math.sqrt(Math.max(0, 1 - u * u)) * (ek ? knotV(ek, u, kk) : 1);
      };
      return {
        L: R * c.sz * 2,
        nose: z + R * c.sz * uN,
        tail: z - R * c.sz,
        Rmax: R * Math.max(c.sx, c.sy),
        rAt: rAt,
        wAt: ell(c.sx, 'kw'),
        hAt: ell(c.sy, 'kh'),
        zAt: u => lerp(z + R * c.sz * uN, z - R * c.sz, u),
        sway: false,
        round: true,
        cy: y,
        ride: ek ? ellRide(ek, z, R * c.sz, true) : null,
        anchors: {
          collar: {z: R * 0.95, R: R * 0.9, r: R * 0.05, sy: 0.8, y0: y},
          cluster: {y: y + R * 0.45, z: R * 0.8, R: R * 0.42, r: R * 0.1},
          mouth: c.snout > 0 ? {y: y + low(uN), z: z + R * c.sz * uN, R: R * c.snout * 1.05} : {y: y - R * 0.15, z: R * 1.05, R: R * 0.32},
          ring: {z: R * 1.0, R: R * 0.62},
          ridge: {w: R * 0.2, h: R * 0.2, len: R * c.sz * 1.4, y: y + R * c.sy * 0.95, z: z},
          head: {y: y + R * c.sy * 0.9, z: z + R * c.sz * 0.8, R: R * 0.7}
        },
        anim: c.breathe
          ? (t, spd, st, B) => {
              B.body.scale.y = 1 + c.breathe * Math.sin(t * c.bf);
            }
          : null,
        hit: [{a: [0, y, z - R * c.sz * 0.6], b: [0, y, z + R * c.sz * 0.6], r: R * 0.98}],
        volume: (4 / 3) * Math.PI * R * R * R * c.sx * c.sy * c.sz,
        area: Math.PI * R * R * c.sx * c.sy,
        cd: 0.7,
        jet: true
      };
    }
  },
  // ringmouths, the ribbed (v11.511; creatures_builders.js KEEL): a soft body, three-sided, between three ribs of bone (the shell's `keels`), with or without a rim round the back of the head
  keeled: {
    clade: 'ringmouths',
    light: true,
    soft: true, // it draws itself in: its body is in a group of its own (compile)
    params: {
      L: {label: 'length', k: 'k', b: [0.5, 4], x: [0.2, 10], d: 1.06},
      R: {label: 'radius at a corner', k: 'k', b: [0.08, 0.7], x: [0.03, 2], d: 0.172},
      three: {label: 'three-sided', k: 'k', b: [0.6, 1.2], x: [0, 1.4], d: 1},
      bands: {label: 'darker across', k: 'k', b: [0.6, 1], x: [0.3, 1.2], d: 1},
      give: {label: 'fills and squeezes', k: 'k', b: [0, 0.08], x: [0, 0.2], d: 0.04}
    },
    build: (ctx, c) => {
      const rim = !!(ctx.spec && (ctx.spec.parts || []).some(q => q.kind === 'shell' && q.style === 'keels' && q.rim > 0)), F = keelForm(c, rim), S = F.S, e = S[S.length - 1], a0 = S[0], n = KEEL.n;
      if (ctx.bf && !ctx.fp) keelSkin(ctx.P, ctx.pal, c, rim, !!ctx.far);
      const secA = z => {const q = F.ring(F.at(z), n); let A = 0; for (let i = 0; i < n; i++) {const v = q[i], w = q[(i + 1) % n]; A += v[1] * w[0] - v[0] * w[1];} return Math.abs(A) / 2;};
      let vol = 0, Rm = 0;
      for (let i = 0; i < 24; i++) vol += (secA(lerp(a0[0], e[0], (i + 0.5) / 24)) * (e[0] - a0[0])) / 24;
      for (const r of S) Rm = Math.max(Rm, r[1]);
      const rAt = z => (z < a0[0] || z > e[0] ? 0 : F.at(z)[1]), ez = 0.315 * F.kz, eq = F.at(ez);
      let ck = null;
      const br = easer(6), dr = easer(6);
      return {
        L: e[0] - a0[0],
        nose: e[0],
        tail: a0[0],
        Rmax: Rm,
        rAt: rAt,
        wAt: z => rAt(z) * 0.88,
        hAt: z => rAt(z) * 0.84,
        zAt: u => lerp(e[0], a0[0], u),
        sway: false,
        round: true,
        cy: 0,
        ride: null,
        anchors: {
          collar: {z: ez, R: eq[1], r: 0.013 * F.kr, sy: 1, y0: eq[3]},
          cluster: {y: eq[3] + eq[1] * 0.5, z: ez, R: eq[1] * 0.5, r: 0.012 * F.kr},
          mouth: {y: e[3], z: e[0], R: e[1] * 1.06},
          ring: {z: 0.312 * F.kz, R: 0.1 * F.kr},
          ridge: {w: Rm * 0.2, h: Rm * 0.2, len: F.kz, y: Rm, z: 0},
          head: {y: eq[3] + eq[1] * 0.7, z: ez, R: eq[1]}
        },
        // it fills slowly and squeezes quickly, between ribs that do not move: on the beat, more the faster it goes; drawn in (st.withdrawn, st.soft) it is a tenth smaller and hardly breathes
        anim: (t, spd, st, B) => {
          if (!ck) ck = swimClock((ctx.beat || [1.8])[0], (ctx.beat || [0, 0.8])[1]);
          const u = (ck(t, spd) / TAU) % 1, w = u < 0.25 ? 1 - smooth(0, 0.25, u) : smooth(0.25, 1, u), k = dr(t, st.withdrawn || st.soft ? 1 : 0), f = c.give * br(t, st.jet ? 1.6 : 0.35 + 0.65 * smooth(0.3, 2, spd)) * (w - 0.6) * (1 - 0.7 * k), q = lerp(1, 0.9, k) + f;
          B.body.scale.set(q, q, lerp(1, 0.95, k) - f * 0.5);
        },
        hit: [{a: [0, 0, a0[0] + Rm * 0.6], b: [0, 0, 0.1 * F.kz], r: Rm * 0.9}, {a: [0, 0, 0.1 * F.kz], b: [0, e[3] * 0.5, 0.3 * F.kz], r: Rm * 0.7}],
        volume: vol,
        area: secA(0.05 * F.kz),
        cd: 0.62, // smoother than a shell's step, rougher than a mantle: three ribs stand out of it
        jet: true
      };
    }
  },
  // slowbloods (buildFinback and the fish): a lathe of a profile [[r,z],...] from the tail to the nose, chevrons and eyes riding it
  lathe: {
    clade: 'slowbloods',
    params: {
      segs: {label: 'segments', k: 'n', b: [6, 10], x: [5, 14], d: 8},
      sz: {label: 'stretch', k: 'k', b: [0.45, 1.2], x: [0.3, 1.6], d: 1},
      y: {label: 'y (up)', k: 'k', b: [-0.2, 0.2], x: [-1, 1], d: 0},
      belly: {label: 'belly', k: 's', opts: ['belly', 'rust'], d: 'belly'}
    },
    build: (ctx, c) => {
      const P = ctx.P,
        pal = ctx.pal,
        prof = c.prof,
        o = {r: [HPI, 0, 0], c2: pal[c.belly] || pal.belly};
      if (c.sz !== 1) o.s = [1, 1, c.sz];
      P.push(part(G.loft(prof, c.segs), 0, c.y || 0, 0, pal.top, o)); // the spine (v11.246): a ring may be an ellipse off the axis, [r, z, y, h]; a plain profile is G.lathe's
      const lip = prof[prof.length - 1], hole = ((ctx.spec && ctx.spec.parts) || []).find(q => q.kind === 'mouth' && q.style === 'hole');
      const deep = hole && hole.r < lip[0] * 0.95 ? clamp((lip[1] - hole.z) * lip[0] / (lip[0] - hole.r), lip[0] * 0.9, lip[0] * 2.5) : lip[0] * 0.9; // deep enough to come down on the mouth's own rim where that lies back in it (the stone's, a metre in)
      if (lip[0] > 1e-3) P.push(part(G.pit(lip, deep, c.segs), 0, c.y || 0, 0, pal.mouth || pal.band || pal.belly, c.sz !== 1 ? {r: [HPI, 0, 0], s: [1, 1, c.sz]} : {r: [HPI, 0, 0]})); // the throat (v11.478): a profile that ends off the axis is an open tube, and a back face is not drawn — the water behind showed through the stone's mouth and round the darter's
      const rAt = profR(prof),
        nose = prof[prof.length - 1][1] * c.sz,
        tail = prof[0][1] * c.sz,
        bent = profBent(prof);
      let Rmax = 0,
        vol = 0,
        zr = 0;
      for (let i = 0; i < prof.length; i++) {
        Rmax = Math.max(Rmax, prof[i][0]);
        if (prof[i][0] === Rmax) zr = prof[i][1];
        if (i) {
          const a = prof[i - 1][0],
            b = prof[i][0],
            dz = prof[i][1] - prof[i - 1][1];
          if (bent) {const ha = ringH(prof[i - 1]), hb = ringH(prof[i]); vol += ((Math.PI * (a * ha + (a * hb + b * ha) / 2 + b * hb)) / 3) * dz;} // elliptical frustums
          else vol += ((Math.PI * (a * a + a * b + b * b)) / 3) * dz;
        }
      }
      return {
        L: nose - tail,
        nose: nose,
        tail: tail,
        Rmax: Rmax,
        rAt: bent ? (h => z => Math.max(rAt(z), h(z)))(profV(prof, 3)) : rAt,
        wAt: rAt,
        hAt: bent ? profV(prof, 3) : rAt,
        zAt: u => lerp(nose, tail, u),
        sway: true,
        round: true,
        cy: c.y || 0,
        ride: bent ? rideOf(profV(prof, 2), c.sz) : null, // the bend the parts ride (v11.246): a ring's y, drawn × sz as the lathe's height is
        anchors: {
          eyes: {z: lerp(zr, nose, 0.75), R: rAt(lerp(zr, nose, 0.75)) * 0.9},
          chevrons: {z0: lerp(zr, nose, 0.4), z1: tail + 0.05 * (nose - tail), ds: Rmax * 0.45, sz: Rmax * 0.25},
          mouth: {z: nose - 0.02 * (nose - tail), r: rAt(nose - 0.02 * (nose - tail)) * 0.9, len: Rmax, n: 6, w: Rmax * 0.2},
          fins: {z: zr, R: Rmax, h: Rmax * 1.1, len: Rmax * 1.2},
          tail: {
            z: tail + 0.03 * (nose - tail),
            len: (nose - tail) * 0.55,
            r0: rAt(tail + 0.1 * (nose - tail)) * 0.8,
            lobes: {h: Rmax * 1.7, len: Rmax}
          }
        },
        anim: null,
        hit: [{a: [0, 0, tail + Rmax * 0.2], b: [0, 0, nose + Rmax * 0.3], r: Rmax}],
        volume: vol * c.sz,
        area: Math.PI * Rmax * Rmax * c.sz,
        cd: 0.45,
        jet: false
      };
    }
  },
  // hingeshells (buildRaptor): a head box and a jointed trunk of n plates from z0 back for L, width w0→w1 and height h0→h1.
  // v11.25: z0 (the trunk's front; L*0.45 by default), y (the trunk's centreline), hy/hz (the head box off it), a tail box (tl > 0:
  // the trap's abdomen), a snout box (nl > 0: the comb's second head box). The frame carries the hingeshell fields every armour and
  // limb part reads (z0, z1, LT, w0, w1, h0, h1, H, zh, hy, ht, zf), so the other hingeshell cores can serve them too.
  trunk: {
    clade: 'hingeshells',
    params: {
      L: {label: 'length', k: 'k', b: [0.8, 12], x: [0.4, 20], d: 5.5},
      n: {label: 'plates', k: 'n', b: [3, 9], x: [3, 14], d: 7},
      z0: {label: 'first z', k: 'k', b: [-2, 8], x: [-6, 12], d: c => c.L * 0.45},
      y: {label: 'y (up)', k: 'k', b: [-0.6, 0.6], x: [-2, 2], d: 0},
      w0: {label: 'front width', k: 'k', b: [0.12, 3.2], x: [0.1, 6], d: 1.1},
      w1: {label: 'back width', k: 'k', b: [0.1, 1.4], x: [0.05, 4], d: 0.45},
      h0: {label: 'front height', k: 'k', b: [0.1, 2.2], x: [0.08, 5], d: 0.9},
      h1: {label: 'back height', k: 'k', b: [0.08, 1], x: [0.04, 3], d: 0.4},
      hw: {label: 'head width', k: 'k', b: [0.12, 3], x: [0.1, 6], d: 1.1},
      hh: {label: 'head height', k: 'k', b: [0.1, 2], x: [0.08, 5], d: 0.9},
      hl: {label: 'head length', k: 'k', b: [0.12, 2.4], x: [0.1, 5], d: 1.1},
      hy: {label: 'head y', k: 'k', b: [-0.6, 0.6], x: [-2, 2], d: c => c.y},
      hz: {label: 'head z', k: 'k', b: [-0.5, 0.5], x: [-3, 3], d: 0},
      tw: {label: 'tail width', k: 'k', b: [0.2, 2], x: [0.05, 5], d: 0.8},
      th: {label: 'tail height', k: 'k', b: [0.1, 1], x: [0.03, 3], d: 0.3},
      tl: {label: 'tail length', k: 'k', b: [0, 1.5], x: [0, 4], d: 0},
      ty: {label: 'tail y', k: 'k', b: [-0.6, 0.6], x: [-2, 2], d: c => c.y},
      tz: {label: 'tail z', k: 'k', b: [-0.5, 0.5], x: [-3, 3], d: 0},
      nw: {label: 'snout width', k: 'k', b: [0.2, 3], x: [0.05, 6], d: 1},
      nh: {label: 'snout height', k: 'k', b: [0.1, 2], x: [0.03, 5], d: 0.6},
      nl: {label: 'snout length', k: 'k', b: [0, 2], x: [0, 5], d: 0},
      ny: {label: 'snout y', k: 'k', b: [-0.6, 0.6], x: [-2, 2], d: c => c.y},
      nz: {label: 'snout z', k: 'k', b: [-0.5, 0.5], x: [-3, 3], d: 0}
    },
    build: (ctx, c) => {
      const P = ctx.P,
        pal = ctx.pal,
        L = c.L,
        n = c.n,
        z0 = c.z0,
        z1 = z0 - L,
        y = c.y || 0,
        H = {w: c.hw, h: c.hh, l: c.hl},
        zh = z0 + H.l * 0.5 + (c.hz || 0),
        ht = H.h * 0.5,
        hy = c.hy === undefined ? y : c.hy,
        zf = Math.max(zh + H.l * 0.5, c.nl > 0 ? zh + H.l * 0.5 + (c.nz || 0) + c.nl * 0.5 : -1e9);
      P.push(part(G.box(H.w, H.h, H.l), 0, hy, zh, pal.top, {c2: pal.belly}));
      if (c.nl > 0) P.push(part(G.box(c.nw, c.nh, c.nl), 0, c.ny === undefined ? y : c.ny, zh + H.l * 0.5 + (c.nz || 0) + c.nl * 0.5, pal.top, {c2: pal.belly}));
      if (c.tl > 0) P.push(part(G.box(c.tw, c.th, c.tl), 0, c.ty === undefined ? y : c.ty, z1 + (c.tz || 0) - c.tl * 0.5, pal.top, {c2: pal.belly}));
      // the spine (v11.246): the plates sample knots down the trunk, u 0 at its front and 1 at its back — two by default, the old w0 → w1 taper to the bit
      const K = taperKnots(c, y),
        bentT = K.some(k => k.y !== y),
        Kw = u => knotV(K, u, 'w'),
        Kh = u => knotV(K, u, 'h');
      trunk(
        P,
        pal,
        n,
        z0,
        z1,
        Kw,
        Kh,
        y || bentT ? u => knotV(K, u, 'y') : undefined,
        bentT ? u => Math.atan2(knotV(K, u + 0.5 / n, 'y') - knotV(K, u - 0.5 / n, 'y'), L / n) : undefined // a bent trunk's plates pitch with it
      );
      const head = {y: hy, z: zh, w: H.w, h: H.h, l: H.l}, plate = u => ({y: knotV(K, u, 'y'), z: z0 - u * L, w: Kw(u), h: Kh(u), l: L / n * 0.78}); // the plates have joints between them, the head box, the snout and the tail box had none (v11.478)
      neck(P, pal, head, plate(0.5 / n));
      if (c.nl > 0) neck(P, pal, {y: c.ny === undefined ? y : c.ny, z: zh + H.l * 0.5 + (c.nz || 0) + c.nl * 0.5, w: c.nw, h: c.nh, l: c.nl}, head);
      if (c.tl > 0) neck(P, pal, {y: c.ty === undefined ? y : c.ty, z: z1 + (c.tz || 0) - c.tl * 0.5, w: c.tw, h: c.th, l: c.tl}, plate(1 - 0.5 / n));
      const wAt = z => (z > z0 ? H.w * 0.5 : Kw((z0 - z) / L) * 0.5),
        hAt = z => (z > z0 ? ht : Kh((z0 - z) / L) * 0.5);
      let vol = 0;
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n;
        vol += (Kw(u) * Kh(u) * L) / n;
      }
      vol += H.w * H.h * H.l + (c.tl > 0 ? c.tw * c.th * c.tl : 0) + (c.nl > 0 ? c.nw * c.nh * c.nl : 0);
      const r = Math.max(c.w0, c.h0) * 0.5,
        zb = c.tl > 0 ? z1 + (c.tz || 0) - c.tl : z1;
      return {
        L: zf - zb,
        nose: zf,
        tail: zb,
        Rmax: Math.max(c.w0, c.h0) * 0.5,
        rAt: z => Math.max(wAt(z), hAt(z)),
        wAt: wAt,
        hAt: hAt,
        zAt: u => lerp(zf, zb, u),
        sway: false,
        round: false,
        cy: y,
        ride: bentT ? z => [z > z0 || z < z1 ? 0 : knotV(K, (z0 - z) / L, 'y') - y, 0] : null, // the plates' bend; the head and tail boxes are their own handles
        H: H,
        zh: zh,
        ht: ht,
        hy: hy,
        zf: zf,
        z0: z0,
        z1: z1,
        LT: L,
        w0: K[0].w,
        w1: K[K.length - 1].w,
        h0: K[0].h,
        h1: K[K.length - 1].h,
        anchors: {},
        anim: (t, spd, st, B) => {
          B.body.scale.set(1 + 0.06 * (st.tell || 0), 1 + 0.12 * (st.tell || 0), 1);
        },
        hit: [{a: [0, y, z1 + r], b: [0, y, zf - r * 0.5], r: r}],
        volume: vol,
        area: Math.max(c.w0 * c.h0, H.w * H.h),
        cd: 0.8,
        jet: false
      };
    }
  },
  // hingeshells (v11.511): a shield and n arched plates that lap, on a soft trunk (plated.js, which says what it is)
  plated: {
    clade: 'hingeshells',
    light: true, // a far body of its own, of few faces (farForm)
    params: {
      out: {label: 'outline', k: 'l', d: [[-2.9, 0.05, 0.05, 0.05, 0.04], [-1.5, 0.18, 0.16, 0.13, 0.02], [0, 0.25, 0.26, 0.19, 0], [1, 0.24, 0.25, 0.18, 0], [1.75, 0.06, 0.04, 0.03, -0.04]]}, // rows [z, half width, half height up and down from the middle, the middle's height], back to front
      form: {label: 'shield', k: 's', opts: ['shield', 'brow', 'ram', 'prow', 'small', 'bare'], d: 'shield'}, // brow: it stands out over the front; ram: one thick curve to hit with; prow: a wedge with hollow flanks; small: half the corners, one stiff piece; bare: no plates at all, what is over it is leaves (the scuttle)
      n: {label: 'plates', k: 'n', b: [3, 15], x: [3, 20], d: 9},
      z1: {label: 'shield back to', k: 'k', b: [-1, 4], x: [-6, 8], d: c => lerp(c.out[0][0], c.out[c.out.length - 1][0], 0.7)},
      z2: {label: 'plates back to', k: 'k', b: [-9, 0], x: [-20, 2], d: c => lerp(c.out[0][0], c.out[c.out.length - 1][0], 0.05)},
      edge: {label: 'edges and gaps', k: 'k', b: [0.05, 2.5], x: [0.02, 5], d: c => (c.out[c.out.length - 1][0] - c.out[0][0]) * 0.13},
      cl: {label: 'tail end', k: 'k', b: [0.02, 1], x: [0, 3], d: c => c.edge * 0.35},
      bend: {label: 'bows', unit: '°', k: 'k', b: [0, 35], x: [0, 60], d: 18}, // 0: all of it one stiff piece, and then nothing of it is moved by the processor
      lap: {label: 'how thick they lie', k: 'k', b: [0.6, 2], x: [0.2, 4], d: 1},
      under: {label: 'the body under them', k: 'k', b: [0.5, 1], x: [0.3, 1], d: 1}, // its width, a share of theirs
      flare: {label: 'hems stand out', k: 'k', b: [0, 0.4], x: [0, 1.5], d: 0},
      horn: {label: 'corners drawn back', k: 'k', b: [0, 3], x: [0, 8], d: 0},
      crust: {label: 'what has grown on them', k: 'n', b: [0, 5], x: [0, 8], d: 0} // low knobs on each plate (the cinder's)
    },
    build: (ctx, c) => platedCore(ctx, c)
  },
  // ---------- v11.25: the cores of the species that were hand builders ----------
  // ringmouths, the deep line (buildPall, buildVeil): a sac — a mantle ellipsoid (or a lathe profile) and a collar ellipsoid in front
  sac: {
    clade: 'ringmouths',
    params: {
      shape: {label: 'shape', k: 's', opts: ['sphere', 'lathe'], d: 'sphere'},
      R: {label: 'mantle radius', k: 'k', b: [0.3, 3.5], x: [0.1, 8], d: 1.0},
      sy: {label: 'squash', k: 'k', b: [0.6, 1.2], x: [0.3, 2], d: 0.95},
      sz: {label: 'stretch', k: 'k', b: [0.8, 3], x: [0.4, 5], d: 1.9},
      z: {label: 'z (fore–aft)', k: 'k', b: [-4, 1], x: [-10, 4], d: -1.1},
      ws: {label: 'segments round', k: 'n', b: [6, 12], x: [4, 16], d: 9},
      hs: {label: 'segments up', k: 'n', b: [4, 10], x: [3, 14], d: 7},
      segs: {label: 'segments', k: 'n', b: [6, 12], x: [5, 16], d: 10},
      cR: {label: 'collar radius', k: 'k', b: [0.3, 3.5], x: [0.1, 8], d: 1.05},
      cy: {label: 'collar y', k: 'k', b: [-0.5, 0.5], x: [-2, 2], d: -0.05},
      cz: {label: 'collar z', k: 'k', b: [0, 6], x: [-2, 12], d: 1.1},
      csy: {label: 'collar squash', k: 'k', b: [0.6, 1.2], x: [0.3, 2], d: 0.9},
      csz: {label: 'collar stretch', k: 'k', b: [0.4, 1.2], x: [0.2, 2], d: 0.75},
      cws: {label: 'collar segments', k: 'n', b: [6, 12], x: [4, 16], d: 8},
      chs: {label: 'collar rings', k: 'n', b: [4, 10], x: [3, 14], d: 6},
      prof: {label: 'profile', k: 'l', d: null}
    },
    build: (ctx, c) => {
      const P = ctx.P,
        pal = ctx.pal,
        lathe = c.shape === 'lathe' && c.prof,
        R = c.R,
        z = c.z;
      let rAt, tail, Rm, vol, ride = null;
      if (lathe) {
        const prof = c.prof;
        P.push(part(G.loft(prof, c.segs), 0, 0, 0, pal.top, {r: [HPI, 0, 0], c2: pal.belly, k2: pal.flank})); // the spine (v11.246): G.lathe's while no ring is bent
        rAt = profR(prof);
        if (profBent(prof)) ride = rideOf(profV(prof, 2), 1);
        tail = prof[0][1];
        Rm = 0;
        vol = 0;
        for (let i = 0; i < prof.length; i++) {
          Rm = Math.max(Rm, prof[i][0]);
          if (i) {
            const a = prof[i - 1][0],
              b = prof[i][0];
            vol += ((Math.PI * (a * a + a * b + b * b)) / 3) * (prof[i][1] - prof[i - 1][1]);
          }
        }
      } else {
        P.push(part(c.ek ? G.ellK(R, c.ws, c.hs, c.ek, c.sy, c.sz) : G.sph(R, c.ws, c.hs), 0, 0, z, pal.top, {s: [1, c.sy, c.sz], c2: pal.belly})); // the spine's knots (v11.246) bend and swell the sphere
        rAt = zz => {
          const u = (zz - z) / (R * c.sz);
          return R * Math.sqrt(Math.max(0, 1 - u * u));
        };
        if (c.ek) {const r0 = rAt; rAt = ellKnot(r0, c.ek, z, R * c.sz, 'kw'); ride = ellRide(c.ek, z, R * c.sz);}
        tail = z - R * c.sz;
        Rm = R;
        vol = (4 / 3) * Math.PI * R * R * R * c.sy * c.sz;
      }
      P.push(part(G.sph(c.cR, c.cws, c.chs), 0, c.cy, c.cz, pal.top, {s: [1, c.csy, c.csz], c2: pal.belly}));
      const cR = c.cR,
        cz = c.cz,
        nose = cz + cR * c.csz,
        collR = zz => {
          const u = (zz - cz) / (cR * c.csz);
          return cR * Math.sqrt(Math.max(0, 1 - u * u));
        },
        rr = zz => Math.max(rAt(zz), collR(zz)),
        L = nose - tail;
      return {
        L: L,
        nose: nose,
        tail: tail,
        Rmax: Math.max(Rm, cR),
        rAt: rr,
        wAt: rr,
        hAt: rr,
        zAt: u => lerp(nose, tail, u),
        sway: false,
        round: true,
        ride: ride,
        anchors: {
          collar: {z: cz + cR * c.csz * 0.3, R: cR * 0.9, r: cR * 0.05, sy: 0.9, y0: c.cy},
          cluster: {y: c.cy + cR * 0.45, z: cz + cR * c.csz * 0.5, R: cR * 0.4, r: cR * 0.1},
          mouth: {y: c.cy - cR * 0.1, z: cz + cR * c.csz * 0.65, R: cR * 0.3},
          ring: {z: cz + cR * c.csz * 0.9, R: cR * 0.5},
          skirt: {z: tail + L * 0.18, R: Rm, h: Rm * 1.2, len: L * 0.28},
          ridge: {w: Rm * 0.22, h: Rm * 0.22, len: L * 0.5, y: Rm * 0.95, z: lathe ? (tail + cz) * 0.5 : z}
        },
        anim: null,
        hit: [{a: [0, 0, tail + Rm * 0.4], b: [0, 0, nose - cR * 0.4], r: Math.max(Rm, cR) * 0.95}],
        volume: vol + (4 / 3) * Math.PI * cR * cR * cR * c.csy * c.csz,
        area: Math.PI * Math.max(Rm, cR) * Math.max(Rm, cR) * 0.9,
        cd: 0.65,
        jet: true,
        jetK: 0.0625 // of a mantle's jet (DERIVE_K.jet)
      };
    }
  },
  // slowbloods, the longbacks (buildEel): the body is one chain — the head is the root, n segments trail it; tailPose lays the swim
  // wave along it each frame and physics.js gives it lag, contact and the bend limit. The static parts (the eye ring, barbels) ride
  // the head segment: the core takes the body's part list for its root (finish), and the rig's mesh is the body.
  chain: {
    clade: 'slowbloods',
    provides: ['tail'],
    params: {
      n: {label: 'segments', k: 'n', b: [6, 14], x: [3, 24], d: 11},
      L: {label: 'length', k: 'k', b: [0.3, 1.2], x: [0.1, 3], d: 0.68},
      w0: {label: 'tail width', k: 'k', b: [0.05, 0.5], x: [0.02, 1.5], d: 0.16},
      w1: {label: 'head width', k: 'k', b: [0.2, 1.2], x: [0.05, 3], d: 0.5},
      hl: {label: 'head length', k: 'k', b: [0.3, 1.2], x: [0.1, 3], d: 0.7},
      fin: {label: 'dorsal fin', k: 'b', d: true},
      fh: {label: 'fin height', k: 'k', b: [0.3, 1.5], x: [0, 3], d: 0.8},
      lobes: {label: 'tail lobes', k: 'k', b: [1, 4], x: [0, 6], d: 2.6},
      ll: {label: 'lobe length', k: 'k', b: [0.2, 1.5], x: [0.05, 3], d: 0.7},
      amp: {label: 'amplitude', k: 'k', b: [0.15, 0.45], x: [0.02, 1], d: 0.3},
      sp0: {label: 'speed at rest', k: 'k', b: [0.1, 0.5], x: [0, 1], d: 0.25},
      spk: {label: 'speed gain', k: 'k', b: [0.1, 0.5], x: [0, 1], d: 0.3},
      kph: {label: 'wave pitch', k: 'k', b: [0.4, 1.2], x: [0.1, 2], d: 0.75},
      ks: {label: 'stiffness', k: 'k', b: [60, 200], x: [20, 400], d: 130},
      damp: {label: 'damping', k: 'k', b: [6, 16], x: [3, 30], d: 12},
      cosMax: {label: 'joint limit', k: 'k', b: [0.5, 0.9], x: [0.2, 1], d: 0.72}
    },
    build: (ctx, c) => {
      const P = ctx.P,
        pal = ctx.pal,
        n = c.n,
        L = c.L,
        segd = [],
        ch = makeChain(n, -1, 0, 1, 0, {ks: c.ks, damp: c.damp, cosMax: c.cosMax}),
        wAtI = c.knots ? i => knotV(c.knots, i / n, 'w') : i => c.w0 + c.w1 * (1 - i / n), // the spine (v11.246): a link's width off knots down the chain, u 0 the head and 1 past the last link
        fins = []; // its dorsal and lobes as plates, for derive (v11.262)
      let vol = 0;
      for (let i = 0; i < n; i++) {
        const w = wAtI(i),
          S = i ? [] : P;
        S.push(part(G.box(w, w * 1.35, L * 1.04), 0, 0, -L / 2, pal.top, {c2: pal.belly}));
        vol += w * w * 1.35 * L;
        if (i === 0) S.push(part(G.box(w * 1.05, w * 1.2, c.hl), 0, -0.02, c.hl * 0.5, pal.top, {c2: pal.belly}));
        else if (i < n - 1) {
          if (c.fin) {S.push(part(G.box(0.05, w * c.fh, L * 0.9), 0, w * 0.95, -L / 2, pal.fin || pal.top)); if (ctx.fp) fins.push(finPlate(0.05, w * c.fh, L * 0.9, [{p: [0, w * 0.95, -L / 2 - i * L]}]));}
        } else {tailTrio(S, pal, -L, w * c.lobes, c.ll, pal.fin || pal.top); if (ctx.fp) for (const q of tailTrioFins(-L, w * c.lobes, c.ll, [{p: [0, 0, -i * L]}])) fins.push(q);}
        segd.push({parts: S, chain: ch, k: i});
        ch.rl[i] = L;
        ch.rr[i] = w * 0.62;
      }
      const w0 = wAtI(0),
        nose = c.hl,
        tail = -n * L,
        beat = ctx.beat || (ctx.spec && ctx.spec.core.beat) || [2.2, 0.8],
        wAt = z => (z > 0 ? w0 * 0.525 : wAtI(Math.min(n - 1, Math.floor(-z / L))) * 0.5),
        hAt = z => (z > 0 ? w0 * 0.6 : wAtI(Math.min(n - 1, Math.floor(-z / L))) * 0.675);
      let ck = null;
      return {
        L: nose - tail,
        nose: nose,
        tail: tail,
        Rmax: w0 * 0.675,
        rAt: z => Math.max(wAt(z), hAt(z)),
        wAt: wAt,
        hAt: hAt,
        zAt: u => lerp(nose, tail, u),
        sway: false,
        round: false,
        anchors: {
          eyes: {z: c.hl * 0.71, R: w0 * 0.62},
          mouth: {z: c.hl, r: w0 * 0.42, len: w0 * 0.68, n: 6, w: w0 * 0.15},
          chevrons: {z0: -L * 0.5, z1: tail, ds: L, sz: w0 * 0.25}
        },
        // the body: the rig skinned over the chain, in place of the merged mesh (compile calls finish with the finished part list)
        finish: (Pf, mat) => {
          segd[0].parts = Pf;
          const rig = makeRig(segd, mat, [ch]);
          tailPose(ch, L, 0, 0, c.kph);
          rigRest(rig);
          rig.solid = true;
          return rig;
        },
        anim: (t, spd) => {
          if (!ck) ck = swimClock(beat[0], beat[1]);
          tailPose(ch, L, c.amp * Math.min(1, c.sp0 + spd * c.spk), ck(t, spd), c.kph);
        },
        thrust: n * L * (c.w0 + c.w1) * c.amp * 0.33 * Math.sqrt(beat[0] + beat[1]),
        mode: 'undulate',
        hit: [{a: [0, 0, 0], b: [0, 0, c.hl], r: w0 * 0.55}],
        volume: vol + w0 * w0 * 1.26 * c.hl,
        area: w0 * w0 * 1.35,
        cd: 0.5,
        jet: false,
        fins: fins
      };
    }
  },
  // slowbloods, longbacks: a long body in one skin behind a head drawn out to a point (v11.507, longback.js): the eel. Its tail is a part (the lashes)
  longback: {
    clade: 'slowbloods',
    params: {
      n: {label: 'links', k: 'n', b: [8, 18], x: [4, 24], d: 14},
      L: {label: 'link length', k: 'k', b: [0.2, 0.9], x: [0.05, 2], d: 0.445},
      lt: {label: 'last link', unit: '×first', k: 'k', b: [0.6, 1.1], x: [0.3, 1.5], d: 0.78},
      neck: {label: 'neck', k: 'k', b: [0.02, 0.3], x: [0, 1], d: 0.14},
      hl: {label: 'head length', k: 'k', b: [0.4, 1.4], x: [0.1, 3], d: 0.8},
      ridge: {label: 'head ridges', k: 'k', b: [0.05, 0.25], x: [0, 0.5], d: 0.14},
      prof: {label: 'profile', k: 'l', d: c => LONGB_PROF.map(q => [q[0] * c.L / 0.445, q[1] * c.L / 0.445])},
      plates: {label: 'plates round', k: 'n', b: [3, 5], x: [1, 8], d: 3},
      lap: {label: 'plate points', k: 'k', b: [0.05, 0.25], x: [0, 0.6], d: c => c.L * 0.35},
      lift: {label: 'plate edges', k: 'k', b: [0, 0.08], x: [0, 0.3], d: 0.035},
      vents: {label: 'vents', k: 'l', d: null}, // each its angle round the head (°, 0 the top), its z, half its width (°) and how deep a slit (m)
      amp: {label: 'amplitude', k: 'k', b: [0.15, 0.45], x: [0.02, 1], d: 0.3},
      sp0: {label: 'speed at rest', k: 'k', b: [0.1, 0.5], x: [0, 1], d: 0.25},
      spk: {label: 'speed gain', k: 'k', b: [0.1, 0.5], x: [0, 1], d: 0.3},
      kph: {label: 'wave pitch', k: 'k', b: [0.6, 1.8], x: [0.1, 4], d: 1.1},
      ks: {label: 'stiffness', k: 'k', b: [100, 400], x: [20, 700], d: 260},
      damp: {label: 'damping', k: 'k', b: [8, 24], x: [3, 40], d: 16},
      cosMax: {label: 'joint limit', k: 'k', b: [0.5, 0.9], x: [0.2, 1], d: 0.6}
    },
    build: (ctx, c) => lkBody(ctx, c)
  },
  // hingeshells, the walkers' low form (buildScuttler): a domed body under the valves with a head plate and a tail plate
  shield: {
    clade: 'hingeshells',
    params: {
      R: {label: 'body radius', k: 'k', b: [0.2, 3], x: [0.08, 8], d: 0.5},
      sx: {label: 'width', k: 'k', b: [0.7, 1.4], x: [0.4, 2.5], d: 1},
      sy: {label: 'squash', k: 'k', b: [0.25, 1], x: [0.1, 2], d: 0.45},
      sz: {label: 'stretch', k: 'k', b: [0.8, 2.2], x: [0.4, 4], d: 1.4},
      y: {label: 'y (up)', k: 'k', b: [-0.5, 1], x: [-2, 3], d: 0.22},
      z: {label: 'z (fore–aft)', k: 'k', b: [-1, 1], x: [-4, 4], d: 0.02},
      ws: {label: 'segments round', k: 'n', b: [6, 10], x: [4, 16], d: 7},
      hs: {label: 'segments up', k: 'n', b: [3, 8], x: [3, 12], d: 4},
      hw: {label: 'head width', k: 'k', b: [0.2, 3], x: [0.05, 6], d: 0.62},
      hh: {label: 'head height', k: 'k', b: [0.05, 1], x: [0.02, 3], d: 0.16},
      hl: {label: 'head length', k: 'k', b: [0.1, 2], x: [0.05, 5], d: 0.42},
      hy: {label: 'head y', k: 'k', b: [-0.5, 1], x: [-2, 3], d: 0.2},
      hz: {label: 'head z', k: 'k', b: [0, 3], x: [-2, 8], d: 0.68},
      tw: {label: 'tail width', k: 'k', b: [0.1, 2], x: [0.05, 5], d: 0.4},
      th: {label: 'tail height', k: 'k', b: [0.05, 1], x: [0.02, 3], d: 0.14},
      tl: {label: 'tail length', k: 'k', b: [0, 2], x: [0, 5], d: 0.3},
      ty: {label: 'tail y', k: 'k', b: [-0.5, 1], x: [-2, 3], d: 0.16},
      tz: {label: 'tail z', k: 'k', b: [-3, 0], x: [-8, 2], d: -0.8}
    },
    build: (ctx, c) => {
      const P = ctx.P,
        pal = ctx.pal,
        R = c.R,
        y = c.y,
        z = c.z,
        H = {w: c.hw, h: c.hh, l: c.hl};
      P.push(part(c.ek ? G.ellK(R, c.ws, c.hs, c.ek, c.sy, c.sz) : G.sph(R, c.ws, c.hs), 0, y, z, pal.top, {s: [c.sx, c.sy, c.sz], c2: pal.belly})); // the spine's knots (v11.246)
      P.push(part(G.box(H.w, H.h, H.l), 0, c.hy, c.hz, pal.top, {c2: pal.belly}));
      if (c.tl > 0) P.push(part(G.box(c.tw, c.th, c.tl), 0, c.ty, c.tz, pal.top, {c2: pal.belly}));
      const disc = {y: y, z: z, w: R * c.sx * 2, h: R * c.sy * 2, l: R * c.sz * 2, round: true};
      neck(P, pal, {y: c.hy, z: c.hz, w: H.w, h: H.h, l: H.l}, disc); // a narrower one's head stood clear of it (the scuttle's own sets, v11.478)
      if (c.tl > 0) neck(P, pal, {y: c.ty, z: c.tz, w: c.tw, h: c.th, l: c.tl}, disc);
      const nose = Math.max(c.hz + H.l * 0.5, z + R * c.sz),
        tail = Math.min(c.tl > 0 ? c.tz - c.tl * 0.5 : 1e9, z - R * c.sz),
        ell = (k, kk) => zz => {
          const u = (zz - z) / (R * c.sz);
          return R * k * Math.sqrt(Math.max(0, 1 - u * u)) * (c.ek ? knotV(c.ek, u, kk) : 1);
        },
        wAt = zz => Math.max(ell(c.sx, 'kw')(zz), zz > c.hz - H.l * 0.5 && zz < c.hz + H.l * 0.5 ? H.w * 0.5 : 0),
        hAt = ell(c.sy, 'kh');
      return {
        L: nose - tail,
        nose: nose,
        tail: tail,
        Rmax: R * Math.max(c.sx, c.sy),
        rAt: zz => Math.max(wAt(zz), hAt(zz)),
        wAt: wAt,
        hAt: hAt,
        zAt: u => lerp(nose, tail, u),
        sway: false,
        round: true,
        cy: y,
        ride: c.ek ? ellRide(c.ek, z, R * c.sz, false) : null,
        H: H,
        zh: c.hz,
        ht: H.h * 0.5,
        hy: c.hy,
        zf: nose,
        z0: z + R * c.sz * 0.75,
        z1: z - R * c.sz * 0.9,
        LT: R * c.sz * 1.65,
        w0: R * c.sx * 2,
        w1: R * c.sx * 1.2,
        h0: R * c.sy * 2,
        h1: R * c.sy * 1.2,
        anchors: {},
        anim: null,
        hit: [{a: [0, y, z - R * c.sz * 0.65], b: [0, y, z + R * c.sz * 0.45], r: R * Math.max(c.sy, c.sx * 0.6)}],
        volume: (4 / 3) * Math.PI * R * R * R * c.sx * c.sy * c.sz + H.w * H.h * H.l,
        area: Math.PI * R * R * c.sx * c.sy,
        cd: 0.75,
        jet: false
      };
    }
  },
  // hingeshells, the paddlers' small form (buildFlicker): the bean — an ellipsoid body that lives between its valves, a dark gut line
  bean: {
    clade: 'hingeshells',
    params: {
      R: {label: 'body radius', k: 'k', b: [0.05, 0.6], x: [0.02, 2], d: 0.12},
      sx: {label: 'width', k: 'k', b: [0.5, 1.2], x: [0.3, 2], d: 0.7},
      sy: {label: 'squash', k: 'k', b: [0.6, 1.2], x: [0.3, 2], d: 0.9},
      sz: {label: 'stretch', k: 'k', b: [1, 2.5], x: [0.5, 4], d: 1.5},
      y: {label: 'y (up)', k: 'k', b: [-0.1, 0.1], x: [-1, 1], d: -0.02},
      z: {label: 'z (fore–aft)', k: 'k', b: [-0.2, 0.2], x: [-2, 2], d: 0.05},
      ws: {label: 'segments round', k: 'n', b: [6, 10], x: [4, 16], d: 7},
      hs: {label: 'segments up', k: 'n', b: [4, 8], x: [3, 12], d: 5},
      gut: {label: 'gut line', k: 'b', d: true},
      gw: {label: 'gut width', k: 'k', b: [0.01, 0.06], x: [0.005, 0.3], d: 0.03},
      gl: {label: 'gut length', k: 'k', b: [0.1, 0.6], x: [0.02, 3], d: 0.34},
      gy: {label: 'gut y', k: 'k', b: [-0.1, 0.2], x: [-1, 1], d: 0.06}
    },
    build: (ctx, c) => {
      const P = ctx.P,
        pal = ctx.pal,
        R = c.R,
        z = c.z,
        y = c.y;
      P.push(part(c.ek ? G.ellK(R, c.ws, c.hs, c.ek, c.sy, c.sz) : G.sph(R, c.ws, c.hs), 0, y, z, pal.top, {s: [c.sx, c.sy, c.sz]})); // the spine's knots (v11.246)
      if (c.gut) P.push(part(G.box(c.gw, c.gw, c.gl), 0, c.ek ? c.gy + knotV(c.ek, -0.03 / (R * c.sz), 'dy') : c.gy, c.ek ? z - 0.03 + knotV(c.ek, -0.03 / (R * c.sz), 'dz') : z - 0.03, pal.gut || pal.joint || pal.top));
      const nose = z + R * c.sz,
        tail = z - R * c.sz,
        ell = (k, kk) => zz => {
          const u = (zz - z) / (R * c.sz);
          return R * k * Math.sqrt(Math.max(0, 1 - u * u)) * (c.ek ? knotV(c.ek, u, kk) : 1);
        },
        H = {w: R * c.sx * 2, h: R * c.sy * 2, l: R * c.sz};
      return {
        L: nose - tail,
        nose: nose,
        tail: tail,
        Rmax: R * Math.max(c.sx, c.sy),
        rAt: zz => Math.max(ell(c.sx, 'kw')(zz), ell(c.sy, 'kh')(zz)),
        wAt: ell(c.sx, 'kw'),
        hAt: ell(c.sy, 'kh'),
        zAt: u => lerp(nose, tail, u),
        sway: false,
        round: true,
        cy: y,
        ride: c.ek ? ellRide(c.ek, z, R * c.sz, true) : null,
        H: H,
        zh: z + R * c.sz * 0.5,
        ht: R * c.sy,
        hy: y,
        zf: nose,
        z0: nose,
        z1: tail,
        LT: R * c.sz * 2,
        w0: H.w,
        w1: H.w,
        h0: H.h,
        h1: H.h,
        anchors: {},
        anim: null,
        hit: [{a: [0, y, tail - R * 0.3], b: [0, y, nose - R * 0.5], r: R * c.sy * 1.1}],
        volume: (4 / 3) * Math.PI * R * R * R * c.sx * c.sy * c.sz,
        area: Math.PI * R * R * c.sx * c.sy,
        cd: 0.7,
        jet: false
      };
    }
  },
  // hingeshells, the sediment feeder (buildTread): n arched plates overlapping down a long low body — each an open cylinder over a belly
  // box, the colours alternating — with a head shield and a tail knob
  arches: {
    clade: 'hingeshells',
    params: {
      n: {label: 'arches', k: 'n', b: [5, 10], x: [3, 16], d: 8},
      z0: {label: 'first z', k: 'k', b: [1, 8], x: [0, 16], d: 5},
      L: {label: 'length', k: 'k', b: [0.6, 3], x: [0.2, 6], d: 1.7},
      w0: {label: 'front width', k: 'k', b: [1, 8], x: [0.3, 16], d: 5},
      w1: {label: 'back width', k: 'k', b: [0.5, 5], x: [0.2, 10], d: 2.4},
      h0: {label: 'front height', k: 'k', b: [0.4, 2.5], x: [0.1, 5], d: 1.35},
      h1: {label: 'back height', k: 'k', b: [0.2, 1.5], x: [0.05, 4], d: 0.75},
      y: {label: 'y (up)', k: 'k', b: [-1, 0.5], x: [-3, 2], d: -0.35},
      segs: {label: 'segments', k: 'n', b: [8, 16], x: [6, 24], d: 12},
      alt: {label: 'alternate colours', k: 'b', d: true},
      hR: {label: 'shield radius', k: 'k', b: [1, 5], x: [0.3, 10], d: 2.9},
      hsy: {label: 'shield squash', k: 'k', b: [0.2, 0.8], x: [0.1, 1.5], d: 0.42},
      hsz: {label: 'shield stretch', k: 'k', b: [0.4, 1.2], x: [0.2, 2], d: 0.75},
      hy: {label: 'head y', k: 'k', b: [-1, 0.5], x: [-3, 2], d: -0.15},
      hz: {label: 'head z', k: 'k', b: [1, 9], x: [0, 18], d: 5.4},
      tR: {label: 'tail knob', k: 'k', b: [0.3, 3], x: [0.1, 6], d: 1.2},
      tsy: {label: 'knob squash', k: 'k', b: [0.2, 1], x: [0.1, 2], d: 0.5},
      tsz: {label: 'knob stretch', k: 'k', b: [0.4, 1.5], x: [0.2, 3], d: 0.9},
      ty: {label: 'tail y', k: 'k', b: [-1.5, 0.5], x: [-4, 2], d: -0.6},
      tz: {label: 'tail z', k: 'k', b: [-16, -2], x: [-30, 0], d: -8.7}
    },
    build: (ctx, c) => {
      const P = ctx.P,
        pal = ctx.pal,
        n = c.n,
        L = c.L,
        y = c.y,
        K = taperKnots(c, y), // the spine (v11.246): knots down the arches, u 0 the first and 1 the last; two by default, the old taper to the bit
        bentA = K.some(k => k.y !== y),
        wU = u => knotV(K, u, 'w'),
        hU = u => knotV(K, u, 'h');
      let vol = 0;
      for (let k = 0; k < n; k++) {
        const u = k / (n - 1),
          w = wU(u),
          h = hU(u),
          z = c.z0 - k * L - L / 2,
          ya = bentA ? knotV(K, u, 'y') : y;
        P.push(part(G.cyl(w / 2, (w / 2) * 1.04, L * 1.1, c.segs, true), 0, ya, z, c.alt && k % 2 ? pal.top : pal.rim || pal.top, {r: [HPI, 0, 0], s: [1, 1, h / (w / 2)]}));
        P.push(part(G.cyl((w / 2) * 0.93, (w / 2) * 0.93, L * 1.3, c.segs, true), 0, ya, z, pal.leg || pal.joint, {r: [HPI, 0, 0], s: [1, 1, h / (w / 2)]}));
        P.push(part(G.pit([(w / 2) * 1.04, L * 0.55], L * 0.3, c.segs), 0, ya, z, c.alt && k % 2 ? pal.top : pal.rim || pal.top, {r: [-HPI, 0, 0], s: [1, 1, h / (w / 2)]})); // its back shut round the next one's front (v11.478): each is wider than the next, and from behind one saw into all eight
        P.push(part(G.box(w * 0.96, h, L * 1.3), 0, ya - h / 2, z, pal.belly));
        vol += w * h * L * 1.4;
      }
      P.push(part(G.sph(c.hR, 10, 6), 0, c.hy, c.hz, pal.rim || pal.top, {s: [1, c.hsy, c.hsz], c2: pal.belly}));
      P.push(part(G.sph(c.tR, 7, 5), 0, c.ty, c.tz, pal.top, {s: [1, c.tsy, c.tsz], c2: pal.belly}));
      const arch = u => {const h = hU(u), w = wU(u); return {y: (bentA ? knotV(K, u, 'y') : y) - h * 0.25, z: c.z0 - (u * (n - 1) + 0.5) * L, w: w * 0.9, h: h * 1.3, l: L};};
      neck(P, pal, arch(0), {y: c.hy, z: c.hz, w: c.hR * 2, h: c.hR * c.hsy * 2, l: c.hR * c.hsz * 2, round: true});
      neck(P, pal, arch(1), {y: c.ty, z: c.tz, w: c.tR * 2, h: c.tR * c.tsy * 2, l: c.tR * c.tsz * 2, round: true});
      const nose = c.hz + c.hR * c.hsz,
        tail = Math.min(c.tz - c.tR * c.tsz, c.z0 - n * L),
        z1 = c.z0 - n * L,
        uAt = z => clamp((c.z0 - z) / (n * L), 0, 1),
        wAt = z => (z > c.z0 ? c.hR * Math.sqrt(Math.max(0, 1 - Math.pow((z - c.hz) / (c.hR * c.hsz), 2))) : z < z1 ? c.tR * 0.8 : wU(uAt(z)) * 0.5),
        hAt = z => (z > c.z0 ? c.hR * c.hsy : z < z1 ? c.tR * c.tsy : hU(uAt(z))),
        H = {w: c.hR * 2, h: c.hR * c.hsy * 2, l: c.hR * c.hsz * 2};
      return {
        L: nose - tail,
        nose: nose,
        tail: tail,
        Rmax: Math.max(c.w0 * 0.5, c.hR),
        rAt: z => Math.max(wAt(z), hAt(z)),
        wAt: wAt,
        hAt: hAt,
        zAt: u => lerp(nose, tail, u),
        sway: false,
        round: true,
        cy: y,
        ride: bentA ? zz => [zz > c.z0 - L / 2 || zz < c.z0 - (n - 0.5) * L ? 0 : knotV(K, (c.z0 - L / 2 - zz) / ((n - 1) * L), 'y') - y, 0] : null,
        H: H,
        zh: c.hz,
        ht: c.hR * c.hsy,
        hy: c.hy,
        zf: nose,
        z0: c.z0,
        z1: z1,
        LT: n * L,
        w0: K[0].w,
        w1: K[K.length - 1].w,
        h0: K[0].h * 2,
        h1: K[K.length - 1].h * 2,
        anchors: {},
        anim: null,
        hit: [{a: [0, y, tail + c.tR], b: [0, y, nose - c.hR * 0.5], r: c.h0 * 1.6}],
        volume: vol + (4 / 3) * Math.PI * Math.pow(c.hR, 3) * c.hsy * c.hsz,
        area: c.w0 * c.h0 * 1.6,
        cd: 0.9,
        jet: false
      };
    }
  },
  // drifters, the bells (buildJelly): an eight-sided lathe that pulses over an inner lathe, a core hung inside; the arms are the part
  bell: {
    clade: 'drifters',
    params: {
      R: {label: 'bell radius', k: 'k', b: [0.3, 1.5], x: [0.1, 4], d: 0.72},
      H: {label: 'height', k: 'k', b: [0.3, 1.2], x: [0.1, 3], d: 0.56},
      segs: {label: 'segments', k: 'n', b: [6, 12], x: [5, 24], d: 8},
      inner: {label: 'inner bell', k: 'b', d: true},
      core: {label: 'core', k: 'b', d: true},
      pulse: {label: 'pulse', k: 'k', b: [0.04, 0.16], x: [0, 0.4], d: 0.1},
      sway: {label: 'sway', k: 'k', b: [0, 0.1], x: [0, 0.3], d: 0.06}
    },
    build: (ctx, c) => {
      const P = ctx.P,
        pal = ctx.pal,
        kr = c.R / 0.72,
        kh = c.H / 0.56,
        bc = palk(pal, 'bell', 'top'),
        cc = palk(pal, 'core', 'belly', 'top'),
        sc = (r, h) => [r * kr, h * kh];
      P.push(part(G.lathe(c.prof || bellProf(c), c.segs), 0, 0, 0, bc)); // the spine (v11.246): the bell's own rings once a hand has moved one, [r, y] apex last
      if (c.inner) P.push(part(G.lathe([sc(0.02, -0.02), sc(0.5, -0.02), sc(0.62, 0.1), sc(0.55, 0.28), sc(0.02, 0.36)], c.segs), 0, 0, 0, cc));
      if (c.core && ctx.bf) {
        const core = new THREE.Mesh(merge([part(G.sph(0.22 * kr, 8, 4), 0, 0.02 * kh, 0, cc, {s: [1, 0.8, 1]}), part(G.sph(0.09 * kr, 6, 3), 0, -0.12 * kh, 0, cc)]), ctx.mat || MAT);
        ctx.bf.add(core);
      }
      const R = c.R,
        beat = ctx.beat || (ctx.spec && ctx.spec.core.beat) || [1.6, 0];
      let ck = null;
      return {
        L: R * 2,
        nose: R,
        tail: -R,
        Rmax: R,
        rAt: () => R,
        wAt: () => R,
        hAt: () => c.H * 0.6,
        zAt: u => lerp(R, -R, u),
        sway: false,
        round: true,
        anchors: {ring: {z: 0, R: R * 0.58, y0: -0.06 * kh}},
        anim: (t, spd, st, B) => {
          if (!ck) ck = swimClock(beat[0], beat[1]);
          const ph = ck(t, spd),
            p = 1 - 0.06 + c.pulse * Math.sin(ph),
            w = 1 + c.sway * Math.sin(ph + 1);
          B.body.scale.set(w, p, w);
          B.ph = ph;
        },
        thrust: R * R * c.H * c.pulse * 12,
        mode: 'drift',
        hit: [{a: [0, 0, 0], b: [0, 0, 0], r: R * 0.86}],
        volume: (2 / 3) * Math.PI * R * R * c.H,
        area: Math.PI * R * R,
        cd: 0.9,
        jet: false
      };
    }
  },
  // drifters, the floats (buildSailer): a bell that filled with gas — a crested float on the water, the feeding bodies packed under it;
  // the lines are the arms part. Its axis is the way it sails (+z); the AI yaws it to the wind.
  float: {
    clade: 'drifters',
    params: {
      sx: {label: 'width', k: 'k', b: [0.4, 1], x: [0.2, 2], d: 0.62},
      sy: {label: 'squash', k: 'k', b: [0.3, 0.9], x: [0.15, 2], d: 0.5},
      sz: {label: 'stretch', k: 'k', b: [1, 3], x: [0.5, 6], d: 1.8},
      y: {label: 'y (up)', k: 'k', b: [-0.2, 0.3], x: [-1, 1], d: 0.05},
      crest: {label: 'crest', k: 'b', d: true},
      cn: {label: 'crest slabs', k: 'n', b: [5, 13], x: [3, 20], d: 9},
      ch: {label: 'crest height', k: 'k', b: [0.2, 1], x: [0, 2], d: 0.62},
      bodies: {label: 'feeding bodies', k: 'n', b: [8, 30], x: [0, 60], d: 18}
    },
    build: (ctx, c) => {
      const P = ctx.P,
        pal = ctx.pal,
        fc = palk(pal, 'float', 'top'),
        cc = palk(pal, 'crest', 'top'),
        bc = palk(pal, 'body', 'belly', 'top');
      P.push(part(c.ek ? G.ellK(1, 8, 6, c.ek, c.sy, c.sz) : G.sph(1, 8, 6), 0, c.y, 0, fc, {s: [c.sx, c.sy, c.sz]})); // the spine's knots (v11.246)
      if (c.crest)
        for (let k = 0; k < c.cn; k++) {
          const u = (k + 0.5) / c.cn,
            z = (-0.8 + u * 1.6) * c.sz,
            h = c.ch * Math.sin(u * Math.PI) + 0.1,
            y0 = c.sy * 0.94 * Math.sqrt(Math.max(0, 1 - Math.pow(z / c.sz, 2))),
            rd = c.ek ? [knotV(c.ek, z / c.sz, 'dy') + y0 * (knotV(c.ek, z / c.sz, 'kh') - 1), knotV(c.ek, z / c.sz, 'dz')] : null; // the crest rides the spine's knots (v11.246)
          P.push(part(G.box(0.035, h, 0.36), 0, rd ? y0 + rd[0] + h / 2 - 0.02 : y0 + h / 2 - 0.02, rd ? z + rd[1] : z, cc, {r: [0.18, 0, 0.06 * (k - (c.cn - 1) / 2)]}));
        }
      if (c.bodies > 0 && ctx.bf) {
        const B = [];
        for (let i = 0; i < c.bodies; i++) {
          const a = (i / 18) * TAU * 2.3,
            d = 0.15 + 0.35 * (i % 3),
            r = 0.11 + 0.05 * (i % 2),
            x = Math.cos(a) * d * 0.5 * (c.sx / 0.62),
            z = Math.sin(a) * d * 1.2 * (c.sz / 1.8), // under the float, whatever its width and length
            lo = -0.25 - 0.12 * (i % 4) - r,
            hi = c.y - c.sy * 0.85 * Math.sqrt(Math.max(0.1, 1 - Math.pow(x / c.sx, 2) - Math.pow(z / c.sz, 2))), // the float's underside over it, a little inside
            h = Math.max(r, (hi - lo) / 2); // each hangs from the float (v11.478: a ball in the water under it, the lowest 16 cm clear): as low as it was, drawn up to the skin
          B.push(part(G.sph(r, 5, 4), x, lo + h, z, bc, {s: [1, h / r, 1]}));
        }
        ctx.bf.add(new THREE.Mesh(merge(B), ctx.mat || MAT));
      }
      const R = c.sz,
        ell = (k, kk) => zz => k * Math.sqrt(Math.max(0, 1 - Math.pow(zz / c.sz, 2))) * (c.ek ? knotV(c.ek, zz / c.sz, kk) : 1);
      return {
        L: R * 2,
        nose: R,
        tail: -R,
        Rmax: Math.max(c.sx, c.sy),
        rAt: zz => Math.max(ell(c.sx, 'kw')(zz), ell(c.sy, 'kh')(zz)),
        wAt: ell(c.sx, 'kw'),
        hAt: ell(c.sy, 'kh'),
        zAt: u => lerp(R, -R, u),
        sway: false,
        round: true,
        cy: c.y,
        ride: c.ek ? ellRide(c.ek, 0, c.sz, true) : null,
        anchors: {ring: {z: 0, R: 0.32, y0: -0.45}},
        anim: null,
        thrust: c.sz * c.ch * 0.6,
        mode: 'sail',
        chambered: true,
        hit: [{a: [0, c.y, -c.sz * 0.67], b: [0, c.y, c.sz * 0.67], r: c.sy * 1.16}],
        volume: (4 / 3) * Math.PI * c.sx * c.sy * c.sz,
        area: Math.PI * c.sx * c.sy,
        cd: 0.5,
        jet: false
      };
    }
  }
};

// ---------- the spine (v11.246, CREATOR.md "Sixth round: the spine") ----------
// Every body is a chain of knots — Spore's vertebrae — that the creator moves and fattens by hand (lab.js). The knots live in each core's own
// numbers, so a body nobody has touched builds exactly as it always did (test/spine.js holds all of SPECS to the bit): a lathe's rings are its
// profile, [r, z, y, h] once a ring is bent off the axis or squashed (G.loft); a trunk's, the arches' and the eel's are knots down the body,
// {u, w, h, y}, two by default — the old w0 → w1 taper (knotV); a mantle's are its back and front rings and any between (mantleRings); an
// ellipsoid's (the coiled body, the bean, the shield, the float, a sac's mantle) are five factors along its length that bend and swell the sphere
// (G.ellK); a bell's are its rings, apex last. The head, snout and tail boxes, the collars, the shield and the knob are handles of their own.
// SPINE[kind] turns a filled core into handles — {z, y, w, h} in the body's metres at s 1, the half-width and half-height, ascending along the
// axis — and writes a handle list back (set), returning the keys it wrote; a value written back unchanged stays the very number it was (spKeep),
// so picking a knot up and putting it down changes nothing. A handle's move ('yz', 'y', 'z' or '') and size ('wh': across and up apart, 'r':
// together, or '') say what the hand may do to it; chain: it is ordered along the axis with its neighbours; del: it may be taken out.
// The parts ride the bend: a core whose knots moved off the straight gives its frame a ride(z) → [dy, dz] and compile moves every part's pieces
// and meshes by it at their place (spineRide) — the parts themselves are built against the straight body, so nothing else had to learn it.
const SPINE_EPS = 1e-9;
function spKeep(o, v) {return o !== undefined && Math.abs(v - o) <= SPINE_EPS * Math.max(1, Math.abs(o)) ? o : v;} // a value written back unchanged stays the very number it was
function profBent(prof) {for (const p of prof) if ((p[2] || 0) !== 0 || (p.length > 3 && p[3] !== p[0])) return true; return false;}
function ringH(p) {return p.length > 3 ? p[3] : p[0];}
// a profile's (ascending z) value j along it: 2 the ring's centre off the axis, 3 its half-height, else the entry; held past the ends
function profV(prof, j) {const v = p => (j === 3 ? ringH(p) : j === 2 ? p[2] || 0 : p[j]); return z => {const n = prof.length; if (z <= prof[0][1]) return v(prof[0]); for (let i = 1; i < n; i++) if (z <= prof[i][1]) {const a = prof[i - 1], b = prof[i]; return lerp(v(a), v(b), (z - a[1]) / (b[1] - a[1]));} return v(prof[n - 1]);};}
function rideOf(fy, k) {return z => [fy(z) * k, 0];}
// an ellipsoid's knots as the ride: past its ends held at the end knot (hold, a body with nothing in front of it) or nothing (a separate head or collar is its own handle)
function ellRide(K, z0, half, hold) {return z => {let u = (z - z0) / half; if (u < -1 || u > 1) {if (!hold) return [0, 0]; u = clamp(u, -1, 1);} return [knotV(K, u, 'dy'), knotV(K, u, 'dz')];};}
function ellKnot(r0, K, z0, half, key) {return z => r0(z) * knotV(K, (z - z0) / half, key);}
function taperKnots(c, y) {return c.knots || [{u: 0, w: c.w0, h: c.h0, y: y}, {u: 1, w: c.w1, h: c.h1, y: y}];}
// the mantle's rings back to front, [r, z, y, h] — null while it is the plain cone (no rings between, the back on the axis, the two radii the old 0.28 and 0.92 of R)
function mantleRings(c) {
  const kb = c.kb === undefined ? 0.28 : c.kb, kf = c.kf === undefined ? 0.92 : c.kf, rs = c.rings || [], yb = c.yb || 0;
  if (!rs.length && !yb && kb === 0.28 && kf === 0.92) return null;
  const R = c.R, zb = -c.L + 0.1, M = [[kb * R, zb, yb, kb * R]];
  for (const r of rs) M.push([r.k * R, lerp(zb, 0.1, r.u), r.y || 0, r.k * R]);
  M.push([kf * R, 0.1, 0, kf * R]);
  return M;
}
function bellProf(c) {const kr = c.R / 0.72, kh = c.H / 0.56, sc = (r, h) => [r * kr, h * kh]; return [sc(0.02, -0.05), sc(0.55, -0.05), sc(0.72, 0.12), sc(0.68, 0.32), sc(0.45, 0.5), sc(0.02, 0.56)];}
const ELL_U = [-1, -0.5, 0, 0.5, 1];
function ellDefault() {return ELL_U.map(u => ({u: u, kw: 1, kh: 1, dy: 0, dz: 0}));}
// the ellipsoid's frame for its handles: E {R, sx, sy, sz, y, z}; a knot's handle stands on the rest body, its width the section's there (never under 0.3 of the widest, or a tip could not be grabbed)
function ellBase(E, u) {return Math.max(0.3, Math.sqrt(Math.max(0, 1 - u * u)));}
function ellKnots(E, K) {return (K || ellDefault()).map((k, i, a) => ({z: E.z + k.u * E.R * E.sz + k.dz, y: E.y + k.dy, w: E.R * E.sx * ellBase(E, k.u) * k.kw, h: E.R * E.sy * ellBase(E, k.u) * k.kh, u: k.u, role: 'k', move: 'yz', size: 'wh', chain: true, del: i > 0 && i < a.length - 1, src: i}));}
function ellSet(E, K0, H) {
  const old = K0 || ellDefault(), out = [];
  for (const h of H) {
    if (h.role !== 'k') continue;
    const o = h.src !== undefined ? old[h.src] : null;
    if (!o) {const u = h.u; out.push({u: u, kw: knotV(old, u, 'kw'), kh: knotV(old, u, 'kh'), dy: knotV(old, u, 'dy'), dz: knotV(old, u, 'dz')}); continue;} // a knot put in changes nothing
    const b = ellBase(E, o.u);
    out.push({u: o.u, kw: spKeep(o.kw, h.w / (E.R * E.sx * b)), kh: spKeep(o.kh, h.h / (E.R * E.sy * b)), dy: spKeep(o.dy, h.y - E.y), dz: spKeep(o.dz, h.z - (E.z + o.u * E.R * E.sz))});
  }
  out.sort((a, b) => a.u - b.u);
  return out.length === ELL_U.length && out.every((k, i) => k.u === ELL_U[i] && k.kw === 1 && k.kh === 1 && k.dy === 0 && k.dz === 0) ? undefined : out; // nothing moved and none added: no knots at all, and the sphere is G.sph's
}
// a box (a head, a snout, a tail) or an ellipsoid piece as a handle of its own
function pieceH(role, z, y, w, h, size) {return {z: z, y: y, w: w, h: h, role: role, move: 'yz', size: size || 'wh', chain: false, del: false};}
function roleOf(H, r) {return H.find(h => h.role === r);}
// the knots down a trunk, the arches or a chain as handles: u 0 at the front (z zf) and 1 at the back (z zb)
function taperH(K, zf, zb, hk) {return K.map((k, i) => ({z: lerp(zf, zb, k.u), y: k.y, w: k.w / 2, h: (k.h === undefined ? k.w * hk : k.h) / 2, u: k.u, role: 'k', move: 'yz', size: 'wh', chain: true, del: i > 0 && i < K.length - 1, src: i})).reverse();}
function taperSet(K0, H, zf, zb) {
  const P = H.filter(h => h.role === 'k').sort((a, b) => b.z - a.z);
  return P.map(h => {const o = h.src !== undefined ? K0[h.src] : null, u = (zf - h.z) / (zf - zb);
    if (!o) return {u: u, w: knotV(K0, u, 'w'), h: knotV(K0, u, 'h'), y: knotV(K0, u, 'y')};
    return {u: P[0] === h ? 0 : P[P.length - 1] === h ? 1 : spKeep(o.u, u), w: spKeep(o.w, h.w * 2), h: spKeep(o.h, h.h * 2), y: spKeep(o.y, h.y)};});
}
const SPINE = {
  lathe: {
    knots: c => c.prof.map((p, i, a) => ({z: p[1], y: (c.y || 0) + (p[2] || 0) * c.sz, w: p[0], h: ringH(p) * c.sz, role: 'k', move: 'yz', size: 'wh', chain: true, del: a.length > 3, src: i})),
    set: (c, H) => {c.prof = ringsSet(c.prof, H, c.y || 0, c.sz); return ['prof'];}
  },
  sac: {
    knots: c => {
      const H = c.shape === 'lathe' && c.prof ? SPINE.lathe.knots({prof: c.prof, y: 0, sz: 1}) : ellKnots(sacE(c), c.ek);
      H.push(pieceH('collar', c.cz, c.cy, c.cR, c.cR * c.csy));
      return H;
    },
    set: (c, H) => {
      const cl = roleOf(H, 'collar');
      c.cz = spKeep(c.cz, cl.z); c.cy = spKeep(c.cy, cl.y); c.cR = spKeep(c.cR, cl.w); c.csy = spKeep(c.csy, cl.h / c.cR);
      if (c.shape === 'lathe' && c.prof) {c.prof = ringsSet(c.prof, H, 0, 1); return ['cz', 'cy', 'cR', 'csy', 'prof'];}
      c.ek = ellSet(sacE(c), c.ek, H);
      return ['cz', 'cy', 'cR', 'csy', 'ek'];
    }
  },
  mantle: {
    knots: c => {
      const R = c.R, zb = -c.L + 0.1, kb = c.kb === undefined ? 0.28 : c.kb, kf = c.kf === undefined ? 0.92 : c.kf, H = [];
      H.push({z: zb, y: c.yb || 0, w: kb * R, h: kb * R, role: 'back', move: 'yz', size: 'r', chain: true, del: false});
      (c.rings || []).forEach((r, i) => H.push({z: lerp(zb, 0.1, r.u), y: r.y || 0, w: r.k * R, h: r.k * R, u: r.u, role: 'k', move: 'yz', size: 'r', chain: true, del: true, src: i}));
      H.push({z: 0.1, y: 0, w: kf * R, h: kf * R, role: 'front', move: '', size: 'r', chain: true, del: false});
      H.push({z: 0.2, y: 0, w: R * 1.06, h: R * 1.06 * 0.92, role: 'collar', move: '', size: 'r', chain: false, del: false});
      return H;
    },
    set: (c, H) => {
      const cl = roleOf(H, 'collar'), bk = roleOf(H, 'back'), fr = roleOf(H, 'front'), kb0 = c.kb === undefined ? 0.28 : c.kb, kf0 = c.kf === undefined ? 0.92 : c.kf;
      c.R = spKeep(c.R, cl.w / 1.06);
      c.L = spKeep(c.L, Math.max(0.2, 0.1 - bk.z));
      const zb = -c.L + 0.1, kb = spKeep(kb0, bk.w / c.R), kf = spKeep(kf0, fr.w / c.R), yb = Math.abs(bk.y) < 1e-12 ? 0 : spKeep(c.yb || 0, bk.y), old = c.rings || [];
      const rs = H.filter(h => h.role === 'k').sort((a, b) => a.z - b.z).map(h => {const o = h.src !== undefined ? old[h.src] : null;
        return {u: o ? spKeep(o.u, (h.z - zb) / (0.1 - zb)) : (h.z - zb) / (0.1 - zb), k: o ? spKeep(o.k, h.w / c.R) : h.w / c.R, y: o ? spKeep(o.y || 0, h.y) : h.y};});
      c.kb = kb === 0.28 ? undefined : kb; c.kf = kf === 0.92 ? undefined : kf; c.yb = yb || undefined; c.rings = rs.length ? rs : undefined;
      return ['R', 'L', 'kb', 'kf', 'yb', 'rings'];
    }
  },
  // the cups (v11.506): each rim a knot, back to front; a knot put in is a cup more, and one taken out a cup less
  cups: {
    knots: c => {
      const Q = c.rims || CUP.rims, H = Q.map((q, i) => ({z: -q[0] * c.L, y: 0, w: q[1] * c.R, h: q[1] * c.R, role: 'k', move: i ? 'z' : '', size: i ? 'r' : '', chain: true, del: i > 0 && Q.length > 2, src: i})).reverse();
      H.push({z: (CUP.front[0] * c.L) / CUP.L, y: 0, w: c.R, h: c.R, role: 'collar', move: '', size: 'r', chain: false, del: false});
      return H;
    },
    set: (c, H) => {
      const Q = c.rims || CUP.rims, cl = roleOf(H, 'collar'), K = H.filter(h => h.role === 'k').sort((a, b) => b.z - a.z), R0 = c.R, L0 = c.L;
      c.R = spKeep(R0, cl.w);
      const k = c.R / R0; // the collar fattened: the cups with it
      c.L = spKeep(L0, Math.max(0.2, -K[K.length - 1].z));
      const rs = K.map((h, j) => {const o = h.src !== undefined ? Q[h.src] : null, w = h.w * k, u = -h.z / c.L;
        return [o ? spKeep(o[0], u) : u, o ? spKeep(o[1], w / c.R) : w / c.R, o ? o[2] : (Q[Math.max(0, j - 1)] || Q[0])[2]];});
      c.rims = !c.rims && rs.length === Q.length && rs.every((r, i) => r.every((v, j) => v === Q[i][j])) ? null : rs;
      return ['R', 'L', 'rims'];
    }
  },
  trunk: {
    knots: c => {
      const y = c.y || 0, z0 = c.z0, z1 = z0 - c.L, zh = z0 + c.hl * 0.5 + (c.hz || 0), H = [];
      if (c.tl > 0) H.push(pieceH('tail', z1 + (c.tz || 0) - c.tl * 0.5, c.ty === undefined ? y : c.ty, c.tw / 2, c.th / 2));
      for (const h of taperH(taperKnots(c, y), z0, z1, 1)) H.push(h);
      H.push(pieceH('head', zh, c.hy === undefined ? y : c.hy, c.hw / 2, c.hh / 2));
      if (c.nl > 0) H.push(pieceH('snout', zh + c.hl * 0.5 + (c.nz || 0) + c.nl * 0.5, c.ny === undefined ? y : c.ny, c.nw / 2, c.nh / 2));
      return H;
    },
    set: (c, H) => {
      const y = c.y || 0, K0 = taperKnots(c, y), P = H.filter(h => h.role === 'k').sort((a, b) => b.z - a.z), keys = ['z0', 'L', 'n', 'w0', 'w1', 'h0', 'h1', 'knots', 'hy', 'hz', 'hw', 'hh', 'pitch'];
      const z0 = spKeep(c.z0, P[0].z), L = spKeep(c.L, Math.max(0.1, z0 - P[P.length - 1].z)),
        pitch = c.pitch && Math.round(c.L / c.pitch) === c.n ? c.pitch : c.L / c.n; // the plate the trunk grows by: held from the first pull (a drag's steps would creep it), taken afresh when a slider moved the count or the length
      if (L !== c.L) {c.n = clamp(Math.round(L / pitch), 3, 14); c.pitch = pitch;} // pulled longer, it grows plates (Spore's spine): the plates keep their pitch
      const K = taperSet(K0, H, z0, z0 - L);
      c.z0 = z0; c.L = L;
      if (K.length === 2 && K[0].y === y && K[1].y === y) {c.w0 = K[0].w; c.w1 = K[1].w; c.h0 = K[0].h; c.h1 = K[1].h; c.knots = undefined;}
      else c.knots = K;
      const hd = roleOf(H, 'head'), zh = hd.z;
      c.hy = spKeep(c.hy === undefined ? y : c.hy, hd.y); c.hz = spKeep(c.hz || 0, zh - z0 - c.hl * 0.5); c.hw = spKeep(c.hw, hd.w * 2); c.hh = spKeep(c.hh, hd.h * 2);
      const tl = roleOf(H, 'tail'), sn = roleOf(H, 'snout');
      if (tl) {c.ty = spKeep(c.ty === undefined ? y : c.ty, tl.y); c.tz = spKeep(c.tz || 0, tl.z - (z0 - L) + c.tl * 0.5); c.tw = spKeep(c.tw, tl.w * 2); c.th = spKeep(c.th, tl.h * 2); keys.push('ty', 'tz', 'tw', 'th');}
      if (sn) {c.ny = spKeep(c.ny === undefined ? y : c.ny, sn.y); c.nz = spKeep(c.nz || 0, sn.z - zh - c.hl * 0.5 - c.nl * 0.5); c.nw = spKeep(c.nw, sn.w * 2); c.nh = spKeep(c.nh, sn.h * 2); keys.push('ny', 'nz', 'nw', 'nh');}
      return keys;
    }
  },
  // a hingeshell's plates (v11.511): its outline's own rows. The hind one pulled back grows plates at their pitch; what is before the plates' front is the shield, which carries the head's parts and is not bent
  plated: {
    free: 0.34, // its middle line is not straight as it stands (the head hangs, the tail is carried high; the plough's the most, its point on the sand): a rise of this share of its girth is its own, and costs nothing (spineForm)
    knots: c => c.out.map((r, i, a) => ({z: r[0], y: r[4] + (r[2] - r[3]) / 2, w: r[1], h: (r[2] + r[3]) / 2, role: 'k', move: r[0] > c.z1 ? 'z' : 'yz', size: 'wh', chain: true, del: i > 0 && i < a.length - 1 && a.length > 4, src: i})),
    set: (c, H) => {
      const old = c.out, out = H.filter(h => h.role === 'k').sort((a, b) => a.z - b.z).map(h => {
        const o = h.src !== undefined ? old[h.src] : null;
        if (!o) return pltRow(old, h.z); // a knot put in lies on the outline as it is
        const h0 = (o[2] + o[3]) / 2, y0 = o[4] + (o[2] - o[3]) / 2, k = spKeep(h0, h.h) === h0 ? 1 : h.h / h0, up = o[2] * k, dn = o[3] * k;
        return [spKeep(o[0], h.z), spKeep(o[1], h.w), up, dn, k === 1 && spKeep(y0, h.y) === y0 ? o[4] : h.y - (up - dn) / 2];
      });
      const dz = out[0][0] - old[0][0];
      if (dz) {const was = (c.z1 - c.z2) / c.n, pitch = c.pitch && Math.abs(c.pitch - was) < was * 0.5 ? c.pitch : was; c.z2 = Math.min(c.z1 - 0.2, c.z2 + dz); c.n = clamp(Math.round((c.z1 - c.z2) / pitch), 3, 20); c.pitch = pitch;}
      c.out = out;
      return dz ? ['out', 'z2', 'n', 'pitch'] : ['out'];
    }
  },
  arches: {
    knots: c => {
      const zf = c.z0 - c.L / 2, zb = c.z0 - (c.n - 0.5) * c.L, H = [pieceH('tail', c.tz, c.ty, c.tR, c.tR * c.tsy)];
      for (const h of taperH(taperKnots(c, c.y), zf, zb, 1)) H.push(h);
      H.push(pieceH('head', c.hz, c.hy, c.hR, c.hR * c.hsy));
      return H;
    },
    set: (c, H) => {
      const K0 = taperKnots(c, c.y), P = H.filter(h => h.role === 'k').sort((a, b) => b.z - a.z), zf0 = c.z0 - c.L / 2, span0 = (c.n - 1) * c.L;
      const zf = spKeep(zf0, P[0].z), span = spKeep(span0, Math.max(0.2, zf - P[P.length - 1].z)), pitch = c.pitch && Math.abs(c.pitch - c.L) < c.L * 0.5 ? c.pitch : c.L; // held from the first pull, as the trunk's
      if (span !== span0) {c.n = clamp(Math.round(span / pitch) + 1, 3, 16); c.L = span / (c.n - 1); c.pitch = pitch;} // pulled longer, it grows arches at their pitch
      c.z0 = spKeep(c.z0, zf + c.L / 2);
      const K = taperSet(K0, H, zf, zf - span);
      if (K.length === 2 && K[0].y === c.y && K[1].y === c.y) {c.w0 = K[0].w; c.w1 = K[1].w; c.h0 = K[0].h; c.h1 = K[1].h; c.knots = undefined;}
      else c.knots = K;
      const hd = roleOf(H, 'head'), tl = roleOf(H, 'tail');
      c.hz = spKeep(c.hz, hd.z); c.hy = spKeep(c.hy, hd.y); c.hR = spKeep(c.hR, hd.w); c.hsy = spKeep(c.hsy, hd.h / c.hR);
      c.tz = spKeep(c.tz, tl.z); c.ty = spKeep(c.ty, tl.y); c.tR = spKeep(c.tR, tl.w); c.tsy = spKeep(c.tsy, tl.h / c.tR);
      return ['z0', 'L', 'n', 'w0', 'w1', 'h0', 'h1', 'knots', 'hz', 'hy', 'hR', 'hsy', 'tz', 'ty', 'tR', 'tsy', 'pitch'];
    }
  },
  chain: {
    knots: c => {
      const K = c.knots || [{u: 0, w: c.w0 + c.w1}, {u: 1, w: c.w0}];
      return taperH(K.map(k => ({u: k.u, w: k.w, h: k.w * 1.35, y: 0})), 0, -c.n * c.L, 1.35).map(h => Object.assign(h, {move: h.u > 0 ? 'z' : '', size: 'r'}));
    },
    set: (c, H) => {
      const K0 = c.knots || [{u: 0, w: c.w0 + c.w1}, {u: 1, w: c.w0}], P = H.filter(h => h.role === 'k').sort((a, b) => b.z - a.z);
      c.L = spKeep(c.L, Math.max(0.05, -P[P.length - 1].z / c.n));
      const K = P.map(h => {const o = h.src !== undefined ? K0[h.src] : null, u = -h.z / (c.n * c.L); return o ? {u: P[0] === h ? 0 : P[P.length - 1] === h ? 1 : spKeep(o.u, u), w: spKeep(o.w, h.w * 2)} : {u: u, w: knotV(K0, u, 'w')};});
      if (K.length === 2) {c.w0 = spKeep(c.w0, K[1].w); c.w1 = spKeep(c.w1, K[0].w - K[1].w); c.knots = undefined;}
      else c.knots = K;
      return ['L', 'w0', 'w1', 'knots'];
    }
  },
  longback: {
    knots: c => c.prof.map((p, i, a) => ({z: p[1], y: 0, w: p[0], h: p[0], role: 'k', move: 'z', size: 'r', chain: true, del: a.length > 3, src: i})),
    set: (c, H) => {const e0 = -c.prof[0][1]; c.prof = ringsSet(c.prof, H, 0, 1); c.L = spKeep(c.L, c.L * (-c.prof[0][1] - c.neck) / (e0 - c.neck)); return ['prof', 'L'];} // pulled longer, its links are longer: as many of them, to the end of it
  },
  bell: {
    axis: 'y',
    knots: c => (c.prof || bellProf(c)).map((p, i, a) => ({z: 0, y: p[1], w: p[0], h: p[0], role: 'k', move: i > 0 ? 'y' : '', size: i < a.length - 1 ? 'r' : '', chain: true, del: i > 0 && i < a.length - 1 && a.length > 4, src: i})),
    set: (c, H) => {
      const old = c.prof || bellProf(c), def = bellProf(c);
      const pr = H.filter(h => h.role === 'k').sort((a, b) => a.y - b.y).map(h => {const o = h.src !== undefined ? old[h.src] : null; return [o ? spKeep(o[0], h.w) : h.w, o ? spKeep(o[1], h.y) : h.y];});
      c.prof = pr.length === def.length && pr.every((p, i) => p[0] === def[i][0] && p[1] === def[i][1]) ? undefined : pr;
      return ['prof'];
    }
  },
  // the ribbed: its length by the knot at the jet, its girth by the one at its widest, and between them by any put in (girth)
  keeled: {
    knots: c => [{z: KEEL.body[0][0] * c.L / KEEL.L, y: 0, w: c.R * 0.3, h: c.R * 0.3, role: 'back', move: 'z', size: '', chain: true, del: false}, {z: 0.07 * c.L / KEEL.L, y: 0, w: c.R, h: c.R, role: 'collar', move: '', size: 'r', chain: true, del: false}, {z: KEEL.body[8][0] * c.L / KEEL.L, y: 0, w: c.R * 0.3, h: c.R * 0.3, role: 'front', move: '', size: '', chain: true, del: false}]
      .concat((c.girth || []).map((q, i) => {const r = keelForm(c, false).at(q[0] * c.L)[1]; return {z: q[0] * c.L, y: 0, w: r, h: r, role: 'k', move: 'z', size: 'r', chain: true, del: true, src: i};})).sort((a, b) => a.z - b.z),
    set: (c, H) => {
      const o = Object.assign({}, c), Q = c.girth || [], K = H.filter(h => h.role === 'k').map(h => {const q = Q[h.src]; return q ? [spKeep(q[0], h.z / o.L), spKeep(q[1], q[1] * h.w / keelForm(o, false).at(q[0] * o.L)[1])] : [h.z / o.L, c.girth ? keelGirth(o, h.z) : 1];});
      c.L = spKeep(c.L, Math.max(0.2, roleOf(H, 'back').z * KEEL.L / KEEL.body[0][0])); c.R = spKeep(c.R, roleOf(H, 'collar').w); c.girth = K.length ? K : undefined;
      return ['L', 'R', 'girth'];
    }
  },
  coilbody: ellAdapter(c => ({R: c.R, sx: c.sx, sy: c.sy, sz: c.sz, y: c.y || 0, z: c.z})),
  bean: ellAdapter(c => ({R: c.R, sx: c.sx, sy: c.sy, sz: c.sz, y: c.y, z: c.z})),
  float: ellAdapter(c => ({R: 1, sx: c.sx, sy: c.sy, sz: c.sz, y: c.y, z: 0})),
  shield: {
    knots: c => {
      const H = ellKnots(shieldE(c), c.ek);
      if (c.tl > 0) H.unshift(pieceH('tail', c.tz, c.ty, c.tw / 2, c.th / 2));
      H.push(pieceH('head', c.hz, c.hy, c.hw / 2, c.hh / 2));
      return H;
    },
    set: (c, H) => {
      c.ek = ellSet(shieldE(c), c.ek, H);
      const hd = roleOf(H, 'head'), tl = roleOf(H, 'tail');
      c.hz = spKeep(c.hz, hd.z); c.hy = spKeep(c.hy, hd.y); c.hw = spKeep(c.hw, hd.w * 2); c.hh = spKeep(c.hh, hd.h * 2);
      if (tl) {c.tz = spKeep(c.tz, tl.z); c.ty = spKeep(c.ty, tl.y); c.tw = spKeep(c.tw, tl.w * 2); c.th = spKeep(c.th, tl.h * 2);}
      return ['ek', 'hz', 'hy', 'hw', 'hh', 'tz', 'ty', 'tw', 'th'];
    }
  }
};
function sacE(c) {return {R: c.R, sx: 1, sy: c.sy, sz: c.sz, y: 0, z: c.z};}
function shieldE(c) {return {R: c.R, sx: c.sx, sy: c.sy, sz: c.sz, y: c.y, z: c.z};}
function ellAdapter(E) {return {knots: c => ellKnots(E(c), c.ek), set: (c, H) => {c.ek = ellSet(E(c), c.ek, H); return ['ek'];}};}
// a lathe's rings back from handles (ascending z): [r, z] while a ring is round and on the axis, [r, z, y, h] once it is not
function ringsSet(prof, H, cy, sz) {
  return H.filter(h => h.role === 'k').sort((a, b) => a.z - b.z).map(h => {
    const o = h.src !== undefined ? prof[h.src] : null;
    let r = o ? spKeep(o[0], h.w) : h.w, z = o ? spKeep(o[1], h.z) : h.z, dy = (h.y - cy) / sz, hh = h.h / sz;
    if (o) {dy = spKeep(o[2] || 0, dy); hh = spKeep(ringH(o), hh);}
    if (Math.abs(dy) < 1e-12) dy = 0;
    if (Math.abs(hh - r) <= SPINE_EPS * Math.max(1, r)) hh = r;
    return dy === 0 && hh === r ? [r, z] : [r, z, dy, hh];
  });
}
const SPINE_KEYS = ['knots', 'ek', 'rings', 'kb', 'kf', 'yb', 'rims', 'girth']; // the core keys the spine writes that no registry parameter names (and a bell's prof: a lathe's and a sac's is one)
// How far a body may bend at a knot, by clade (v11.246.1; the person, 26 Nov 2026: "yes for sure" to a limit per clade): the angle in degrees
// between the two spans either side of a chained knot, the body's middle line. b: the believable band — past it the readout warns (derive's
// plausible); x: the extreme — the hand cannot drag past it (spineMove stops short). A hingeshell's plates are stiff (an exoskeleton bends only
// at its joints), a slowblood's back flexes (a fish's spine), a ringmouth's mantle is soft muscle, a drifter's float or bell little. Numbers
// chosen, not measured: the person's to tune.
const SPINE_BEND = {hingeshells: {b: 12, x: 25}, slowbloods: {b: 25, x: 50}, ringmouths: {b: 35, x: 70}, drifters: {b: 15, x: 30}};
// the sharpest bend along the chained handles, degrees (a bell's rings stack along y: no bend to read)
function spineBend(H, ax) {
  if (ax === 'y') return 0;
  const C = H.filter(h => h.chain);
  let m = 0;
  for (let j = 1; j < C.length - 1; j++) {
    const a = C[j - 1], b = C[j], c = C[j + 1], t0 = Math.atan2(b.y - a.y, b.z - a.z), t1 = Math.atan2(c.y - b.y, c.z - b.z);
    m = Math.max(m, Math.abs(t1 - t0) / DEG);
  }
  return m;
}
// The shape's drag (v11.247; analysis_creators.md, The Sapling's "Body Shape Drag"; the person, 26 Nov 2026: "Absolutely, go for that"): a
// swimmer pays for an outline that is not a swimmer's — the knots read as a side view, the girth at each sqrt(w × h). The Sapling's ideal is
// "straight, with their thickest part at the front, and their thinnest part at the back"; every species of the roster is that already (one rise
// and one fall, a straight middle line, thickest no further back than its middle — its fish are thickest at 0.41–0.56 of the way back), so
// each keeps its speed to the bit, and only what a hand makes is charged. form multiplies the core's drag coefficient:
//   lump   the girth's travel past one rise and one fall, over the widest girth — a bulge or a pinch (a 30% bulge on a fish: 0.6)
//   crook  the middle line's rise and fall over the widest girth's diameter — a bend (the tail cocked up one body's thickness: 1)
//   rear   how far behind rearFree of the way back the widest girth is, as a share of the length — a fat rear
// Speed goes as drag^-0.35 (DERIVE_K.tdExp): a form of 1.3 is ×0.91 of the speed. Numbers chosen, not measured: the person's to tune.
const SPINE_FORM = {lump: 0.5, crook: 0.5, rear: 1.5, rearFree: 0.6};
function spineForm(H, ax, free) { // free: the rise of its middle line that is the kind's own (SPINE.plated)
  const C = H.filter(h => h.chain).sort((a, b) => a[ax] - b[ax]), out = {form: 1, lump: 0, crook: 0, rear: 0};
  if (C.length < 2) return out;
  const g = C.map(h => Math.sqrt(Math.max(0, h.w) * Math.max(0, h.h)));
  let gm = 0, im = 0, tv = 0, ylo = Infinity, yhi = -Infinity;
  g.forEach((v, i) => {if (v >= gm) {gm = v; im = i;} if (i) tv += Math.abs(v - g[i - 1]);}); // a tie goes to the frontmost (an even trunk is not fat at the back)
  if (!(gm > 0)) return out;
  const lump = (tv - (2 * gm - g[0] - g[g.length - 1])) / gm;
  out.lump = lump > 1e-6 ? lump : 0;
  if (ax === 'z') {
    for (const h of C) {ylo = Math.min(ylo, h.y); yhi = Math.max(yhi, h.y);}
    const crook = (yhi - ylo) / (2 * gm) - (free || 0), span = C[C.length - 1].z - C[0].z, back = span > 0 ? (C[C.length - 1].z - C[im].z) / span : 0; // ascending z: the nose last
    out.crook = crook > 1e-6 ? crook : 0;
    out.rear = back > SPINE_FORM.rearFree + 1e-6 ? back - SPINE_FORM.rearFree : 0;
  }
  if (out.lump || out.crook || out.rear) out.form = 1 + SPINE_FORM.lump * out.lump + SPINE_FORM.crook * out.crook + SPINE_FORM.rear * out.rear;
  return out;
}
// the core's numbers its knots stand in for while it has them (the lab hides their sliders: a knot list is the taper)
function spineOver(c) {return c && c.knots ? (c.kind === 'chain' ? ['w0', 'w1'] : ['w0', 'w1', 'h0', 'h1']) : [];}
// ---- the hand's operations, on a spec (the lab calls these; test/spine.js too). Each returns the new handle list, or null when refused. ----
function spineOf(spec) {const sp = fillSpec(spec), A = SPINE[sp.core.kind]; return A ? {A: A, c: sp.core, H: A.knots(sp.core)} : null;}
// write a handle list into spec.core: the keys the adapter wrote, a key it cleared taken out (the spec keeps every other default as a default)
function spineWrite(spec, S, H) {
  const c = Object.assign({}, S.c), keys = S.A.set(c, H);
  for (const k of keys) {if (c[k] === undefined) delete spec.core[k]; else spec.core[k] = JSON.parse(JSON.stringify(c[k]));}
  return S.A.knots(fillSpec(spec).core);
}
function spineAxis(S) {return S.A.axis || 'z';}
// a handle moved to (y, z): what it may move; a chained one never passes its neighbours (it stops a tenth of the way short of where it was from either)
function spineMove(spec, i, y, z) {
  const S = spineOf(spec); if (!S || !S.H[i]) return null;
  const H = S.H, h = H[i], ax = spineAxis(S), v0 = h[ax], y0 = h.y, z0 = h.z;
  if (h.move.indexOf('y') >= 0) h.y = y;
  if (h.move.indexOf('z') >= 0) h.z = z;
  if (h.chain && h.move) {
    const C = H.filter(q => q.chain), j = C.indexOf(h), lo = C[j - 1], hi = C[j + 1];
    h[ax] = clamp(h[ax], lo ? lo[ax] + (v0 - lo[ax]) * 0.1 : -Infinity, hi ? hi[ax] - (hi[ax] - v0) * 0.1 : Infinity);
    // the clade's extreme bend (v11.246.1): a move that would fold the body past it stops where it reaches it (bisected along the move; a body
    // already past it — an old spec — may still be moved back toward straight)
    const lim = (SPINE_BEND[spec.clade] || SPINE_BEND.ringmouths).x, y1 = h.y, z1 = h.z, b0 = (h.y = y0, h.z = z0, spineBend(H, ax));
    h.y = y1; h.z = z1;
    if (spineBend(H, ax) > Math.max(lim, b0)) {
      let a = 0, b = 1;
      for (let k = 0; k < 24; k++) {const m = (a + b) / 2; h.y = lerp(y0, y1, m); h.z = lerp(z0, z1, m); if (spineBend(H, ax) > Math.max(lim, b0)) b = m; else a = m;}
      h.y = lerp(y0, y1, a); h.z = lerp(z0, z1, a);
    }
  }
  return spineWrite(spec, S, H);
}
// a handle fattened or thinned: kw across, kh up (a round one takes kw for both)
function spineSize(spec, i, kw, kh) {
  const S = spineOf(spec); if (!S || !S.H[i]) return null;
  const h = S.H[i];
  if (!h.size) return null;
  if (h.size === 'r') kh = kw;
  h.w = Math.max(0.005, h.w * kw); h.h = Math.max(0.005, h.h * kh);
  return spineWrite(spec, S, S.H);
}
// a knot put in at v along the axis between two chained knots: on the body where it was, so the body does not change until it is moved
function spineAdd(spec, v) {
  const S = spineOf(spec); if (!S) return null;
  const ax = spineAxis(S), C = S.H.filter(q => q.chain).sort((a, b) => a[ax] - b[ax]);
  for (let j = 1; j < C.length; j++) {
    const a = C[j - 1], b = C[j];
    if (v <= a[ax] || v >= b[ax]) continue;
    const t = (v - a[ax]) / (b[ax] - a[ax]), n = {z: lerp(a.z, b.z, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t), role: 'k', move: ax === 'y' ? 'y' : 'yz', size: a.size || b.size || 'wh', chain: true, del: true};
    if (a.u !== undefined && b.u !== undefined) n.u = lerp(a.u, b.u, t);
    if (S.A === SPINE.mantle) n.size = 'r';
    S.H.splice(S.H.indexOf(b), 0, n); // every adapter lists its handles ascending along the axis
    return spineWrite(spec, S, S.H);
  }
  return null;
}
function spineDel(spec, i) {
  const S = spineOf(spec); if (!S || !S.H[i] || !S.H[i].del) return null;
  S.H.splice(i, 1);
  return spineWrite(spec, S, S.H);
}
// compile's ride (v11.246): every part's pieces and meshes moved by the bend at their place, a piece pitched with it too
function spineRide(ride, P, n0, nodes, rigMeshes) {
  const m = new THREE.Matrix4(), q4 = new THREE.Quaternion(), eu = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), o = new THREE.Vector3();
  for (let q = n0; q < P.length; q++) {
    const p = P[q];
    if (!p.m) continue; // a replay of the build's tape: the recording has it
    const y = p.m.elements[13], z = p.m.elements[14], d = ride(z), d0 = ride(z - 0.05), d1 = ride(z + 0.05), a = -Math.atan2(d1[0] - d0[0], 0.1);
    if (Math.abs(a) > 1e-6) {const c = Math.cos(a), s = Math.sin(a); q4.setFromEuler(eu.set(a, 0, 0)); m.compose(o.set(0, y - (y * c - z * s), z - (y * s + z * c)), q4, one); p.m.premultiply(m);} // pitched with the bend about its own place
    const e = p.m.elements;
    e[13] += d[0]; e[14] += d[1];
  }
  for (const o of nodes) {
    if (rigMeshes.indexOf(o) >= 0) continue;
    const d = ride(o.position.z);
    o.position.y += d[0]; o.position.z += d[1];
  }
}
// ---------- the seat: every piece on the body (v11.251, CREATOR.md Ninth round) ----------
// The person, 28 Nov 2026: animals "that have strange eye parts or mouth parts that disconnect from the rest of the body (or were never remotely
// close to being touching). I want to be able to drag the parts and have 100% stick to where it should be". A part is built from its own numbers
// in the core's frame, so nothing held a piece to the skin: a ring of eyes wider than the head there, a tail fan's plates past the body's end, a
// dragged part in the water or inside the body. After the parts are built (and ride the bend), every piece — a part's primitives that touch,
// clustered, or a mesh of its own (a fin, a tail) — is checked against the body: one inside the core or within `eps` of its skin, or touching a
// piece already held, is held; one wholly inside is pushed out till its middle is on the skin (but a mouth's may sit inside: a beak in its ring, a cap); the rest, nearest first, are pulled
// straight to the nearest thing held (the skin, or a held piece: a chain of plates stays a chain) and sunk `embed` of their own least extent into
// it (at most twice eps). The decision reads the primitives' geometry, so it is made on a kind's
// first build and its mesh moves go on the build's tape (one entry a compile: {n: the mesh, tri: its triangles moved or null for all of it, d}); a replay applies them (parts.js GEO_TAPE).
// v11.478, joints (the person, December 2026: "the little blue guys with shells have legs attached to nothing, the arrow has nonsense geometry"): three things
// the seat did not know. (1) The rigs (arms, lines, tentacles) were left out because their hooks write every point of them anew each frame, so a
// move at the build was gone at the first pose: the rasp's arms stood 29 cm off a body of 62. Now each chain's root is found a place at the build —
// where it is, if that is in the body or on it, else the nearest skin — and seatRoots puts it there after every pose; the tape keeps it.
// An arm's root is then a place on the body: a ring's pose swung it round the ring's middle, off the skin and back. (2) What moves cannot hold what
// does not: the flicker's eyes hung on its valves, which open, the ridge's last spines on its tail (moves). (3) `eps` is a share of the length, so a long body's
// pieces "touched" from 10 cm away: it is at most `near` metres now.
const SEAT = {on: true, eps: 0.006, near: 0.02, embed: 0.15, inner: ['mouth']}; // on: false builds as before v11.251; eps: touching, of the body's length, near: and at most this, m; embed: a pulled piece sunk, of its least extent (at most 2 eps); inner: the kinds a piece of which may sit wholly inside
function seatTri(px, py, pz, T, o, out) { // the squared distance from a point to the triangle at T[o..o+9]; out: the nearest point
  const ax = T[o], ay = T[o + 1], az = T[o + 2], abx = T[o + 3] - ax, aby = T[o + 4] - ay, abz = T[o + 5] - az, acx = T[o + 6] - ax, acy = T[o + 7] - ay, acz = T[o + 8] - az;
  const apx = px - ax, apy = py - ay, apz = pz - az, d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz;
  let u = 0, v = 0;
  if (d1 <= 0 && d2 <= 0) {u = 0; v = 0;}
  else {
    const bpx = px - ax - abx, bpy = py - ay - aby, bpz = pz - az - abz, d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
    if (d3 >= 0 && d4 <= d3) {u = 1; v = 0;}
    else {
      const vc = d1 * d4 - d3 * d2;
      if (vc <= 0 && d1 >= 0 && d3 <= 0) {u = d1 / (d1 - d3); v = 0;}
      else {
        const cpx = px - ax - acx, cpy = py - ay - acy, cpz = pz - az - acz, d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
        if (d6 >= 0 && d5 <= d6) {u = 0; v = 1;}
        else {
          const vb = d5 * d2 - d1 * d6;
          if (vb <= 0 && d2 >= 0 && d6 <= 0) {u = 0; v = d2 / (d2 - d6);}
          else {
            const va = d3 * d6 - d5 * d4;
            if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {const w = (d4 - d3) / (d4 - d3 + (d5 - d6)); u = 1 - w; v = w;}
            else {const den = 1 / (va + vb + vc); u = vb * den; v = vc * den;}
          }
        }
      }
    }
  }
  const qx = ax + abx * u + acx * v, qy = ay + aby * u + acy * v, qz = az + abz * u + acz * v;
  if (out) {out[0] = qx; out[1] = qy; out[2] = qz;}
  return (px - qx) * (px - qx) + (py - qy) * (py - qy) + (pz - qz) * (pz - qz);
}
// a list of triangles (9 numbers each) and their boxes, filed in slices along z
function seatMesh(T) {
  const n = T.length / 9, B = new Float64Array(n * 6);
  let z0 = Infinity, z1 = -Infinity;
  for (let i = 0; i < n; i++) {
    const o = i * 9;
    for (let k = 0; k < 3; k++) {B[i * 6 + k] = Math.min(T[o + k], T[o + 3 + k], T[o + 6 + k]); B[i * 6 + 3 + k] = Math.max(T[o + k], T[o + 3 + k], T[o + 6 + k]);}
    z0 = Math.min(z0, B[i * 6 + 2]); z1 = Math.max(z1, B[i * 6 + 5]);
  }
  const ns = Math.max(1, Math.min(48, Math.ceil(n / 24))), dz = (z1 - z0) / ns || 1, S = [];
  for (let k = 0; k < ns; k++) S.push([]);
  for (let i = 0; i < n; i++) {const a = Math.max(0, Math.floor((B[i * 6 + 2] - z0) / dz)), b = Math.min(ns - 1, Math.floor((B[i * 6 + 5] - z0) / dz)); for (let k = a; k <= b; k++) S[k].push(i);}
  return {T: T, B: B, n: n, z0: z0, z1: z1, dz: dz, S: S, mark: new Int32Array(n), stamp: 0};
}
function seatSlices(M, za, zb, f) { // every triangle whose slice meets [za, zb], once (a stamp a query, no set)
  const a = Math.max(0, Math.floor((za - M.z0) / M.dz)), b = Math.min(M.S.length - 1, Math.floor((zb - M.z0) / M.dz));
  if (b < a) return;
  if (a === b) {const S = M.S[a]; for (let j = 0; j < S.length; j++) f(S[j]); return;}
  const st = ++M.stamp, mk = M.mark;
  for (let k = a; k <= b; k++) {const S = M.S[k]; for (let j = 0; j < S.length; j++) {const i = S[j]; if (mk[i] !== st) {mk[i] = st; f(i);}}}
}
// whether a point is inside the mesh: the crossings of a ray straight up and of one straight down both odd (a body open at its ends — a lathe
// whose profile starts off the axis — is crossed once from below its open nose, upward only), each from a point a hair aside (a ray along a
// seam, a lathe's vertices at x 0, meets two triangles at their shared edge, or none)
function seatInside(M, px, py, pz) {return seatOdd(M, px + 1.37e-6, py, pz + 2.91e-6, 1) && seatOdd(M, px - 2.23e-6, py, pz + 1.13e-6, -1);}
function seatOdd(M, px, py, pz, dir) {
  let c = 0;
  seatSlices(M, pz, pz, i => {
    const B = M.B, o = i * 6;
    if (px < B[o] || px > B[o + 3] || pz < B[o + 2] || pz > B[o + 5] || (dir > 0 ? py > B[o + 4] : py < B[o + 1])) return;
    const T = M.T, t = i * 9, ax = T[t], az = T[t + 2], bx = T[t + 3], bz = T[t + 5], cx = T[t + 6], cz = T[t + 8];
    const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(d) < 1e-14) return;
    const l1 = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / d, l2 = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / d, l3 = 1 - l1 - l2;
    if (l1 < 0 || l2 < 0 || l3 < 0) return;
    const y = l1 * T[t + 1] + l2 * T[t + 4] + l3 * T[t + 7];
    if (dir > 0 ? y > py : y < py) c++;
  });
  return (c & 1) === 1;
}
// the nearest point of the mesh to p within r (Infinity: anywhere); its squared distance, the point in out
function seatNear(M, px, py, pz, r, out) {
  let best = Infinity;
  const q = [0, 0, 0], f = i => {
    const B = M.B, o = i * 6;
    if (r < Infinity && (px < B[o] - r || px > B[o + 3] + r || py < B[o + 1] - r || py > B[o + 4] + r)) return;
    const d = seatTri(px, py, pz, M.T, i * 9, q);
    if (d < best) {best = d; if (out) {out[0] = q[0]; out[1] = q[1]; out[2] = q[2];}}
  };
  if (r < Infinity) seatSlices(M, pz - r, pz + r, f);
  else for (let i = 0; i < M.n; i++) f(i);
  return best;
}
// an object's place in the creature's frame (its root g's), from its own and its parents' position, turn and scale — not matrixWorld, which
// three brings up to date only when it draws (and the headless stub never)
function seatMat(o, root) {
  const q = new THREE.Quaternion(), e = o2 => {const r = o2.quaternion; return new THREE.Matrix4().compose(o2.position, r.x === 0 && r.y === 0 && r.z === 0 && r.w === 1 ? q.setFromEuler(o2.rotation) : r, o2.scale).elements.slice();};
  let m = e(o);
  for (let p = o.parent; p && p !== root; p = p.parent) {
    const a = e(p), b = m, c = new Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3];
    m = c;
  }
  return m;
}
// a move in the creature's frame as the object's own: the inverse of its place's turn and scale, applied to it
function seatLocal(e, dx, dy, dz) {
  const a = e[0], b = e[4], c = e[8], d = e[1], f = e[5], g = e[9], h = e[2], i = e[6], k = e[10];
  const A = f * k - g * i, B = -(d * k - g * h), C = d * i - f * h, det = a * A + b * B + c * C;
  if (Math.abs(det) < 1e-12) return [dx, dy, dz];
  const r = 1 / det;
  return [(A * dx + (c * i - b * k) * dy + (b * g - c * f) * dz) * r, (B * dx + (a * k - c * h) * dy + (c * d - a * g) * dz) * r, (C * dx + (b * h - a * i) * dy + (a * f - b * d) * dz) * r];
}
// a primitive's or a mesh's triangles, as the body's frame has them (m: a Matrix4 or its elements)
function seatTris(g, m, out) {
  const pa = g.attributes && g.attributes.position;
  if (!pa) return;
  const ix = g.index, n = ix ? ix.count : pa.count, e = m.elements || m;
  for (let i = 0; i + 2 < n; i += 3) for (let k = 0; k < 3; k++) {const j = ix ? ix.getX(i + k) : i + k, x = pa.getX(j), y = pa.getY(j), z = pa.getZ(j); out.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);}
}
function seatBox(T) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < T.length; i += 3) for (let k = 0; k < 3; k++) {lo[k] = Math.min(lo[k], T[i + k]); hi[k] = Math.max(hi[k], T[i + k]);}
  return {lo: lo, hi: hi};
}
function seatGap(a, b) { // the separation of two boxes, axis by axis (0 where they overlap), from a to b
  return [0, 1, 2].map(k => (b.lo[k] > a.hi[k] ? b.lo[k] - a.hi[k] : a.lo[k] > b.hi[k] ? b.hi[k] - a.lo[k] : 0));
}
// → where the rigs' roots are held: three numbers a chain, in the rigs' order (seatRoots), or null (the seat off). own: the meshes the core made
function seatParts(P, nCore, built, rigs, kinds, root, own) {
  const T = GEO_TAPE, rigMeshes = rigs.map(r => r.mesh);
  if (T !== null && T.play) { // a replay: the primitives' moves are in the merges; the meshes' are on the tape
    const r = T.list[T.i++];
    if (!r || !r.seat) throw new Error('the build tape: the seat ' + (T.i - 1) + ' does not match its recording');
    const nodes = seatNodes(built, rigMeshes);
    for (const m of r.seat) {
      const o = nodes[m.n];
      if (!o) continue;
      if (m.tri) seatShift(/** @type {import('three').Mesh} */ (o).geometry, m.tri, m.d[0], m.d[1], m.d[2]);
      else {o.position.x += m.d[0]; o.position.y += m.d[1]; o.position.z += m.d[2];}
    }
    return r.roots;
  }
  const rec = [], roots = SEAT.on ? seatRun(P, nCore, built, rigs, rigMeshes, rec, kinds, root, own) : null;
  if (T !== null) T.list.push({seat: rec, roots: roots});
  return roots;
}
// every rig's chains put back on their roots, after the hooks have posed them (compile's anim): a ring's or a line's root stands where the seat
// found it (A: a place), whatever the pose did with it; an appendage's (limb) and a mouth's petals, which open about the mouth's middle to bite,
// keep their pose and are moved by what the seat moved them (A: a move). zoff: the shelled body drawn into its shell, its arms with it
function seatRoots(rigs, A) {
  let i = 0;
  for (const rig of rigs) for (const c of rig.chains) {
    const R = c.restL, by = rig.limb || c.mouth, dx = by ? A[i] : A[i] - R[0], dy = by ? A[i + 1] : A[i + 1] - R[1], dz = by ? A[i + 2] : A[i + 2] + (rig.zoff || 0) - R[2];
    i += 3;
    if (dx !== 0 || dy !== 0 || dz !== 0) for (let k = 0, m = c.n * 3 + 3; k < m; k += 3) {R[k] += dx; R[k + 1] += dy; R[k + 2] += dz;}
  }
}
function seatShift(geo, tri, dx, dy, dz) { // a mesh's triangles moved (a piece of merged primitives)
  const a = geo.attributes.position.array;
  for (const i of tri) for (let k = 0; k < 3; k++) {const o = (i * 3 + k) * 3; a[o] += dx; a[o + 1] += dy; a[o + 2] += dz;}
  geo.attributes.position.needsUpdate = true;
  geo.boundingSphere = null;
  geo.boundingBox = null;
}
function seatNodes(built, rigMeshes) {const out = []; for (const r of built) if (r) for (const o of r.nodes) if (rigMeshes.indexOf(o) < 0) out.push(o); return out;}
// the distinct corners of a triangle list (a closed primitive's corner is in six triangles), by a number made of the corner rounded to 10 µm
// (two corners that share it by chance: one fewer point looked at)
function seatKey(x, y, z) {return Math.round(x * 1e5) * 73856093.1 + Math.round(y * 1e5) * 19349663.7 + Math.round(z * 1e5);}
function seatPts(T) {
  const seen = new Set(), out = [];
  for (let i = 0; i < T.length; i += 3) {
    const k = seatKey(T[i], T[i + 1], T[i + 2]);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(T[i], T[i + 1], T[i + 2]);
  }
  return out;
}
// the nearest point of a mesh, looked for within r and then twice as far until found
function seatNearest(M, px, py, pz, r0, out) {
  for (let r = r0; ; r *= 2) {
    const d = seatNear(M, px, py, pz, r, out);
    if (d <= r * r || r > 4 * (M.z1 - M.z0 + 1)) return d;
  }
}
function seatRun(P, nCore, built, rigs, rigMeshes, rec, kinds, root, own) {
  const CT = [], hull = []; // hull: the core's primitives one by one, and its own meshes: what an arm's root may stand on
  const solid = t => {if (t.length) hull.push({t: t, b: seatBox(t), M: null});};
  for (let q = 0; q < nCore; q++) if (P[q].m && P[q].g && !P[q].g.lazy) {const t = P[q].g.name === 'pit' && hull.length ? hull[hull.length - 1].t : []; seatTris(P[q].g, P[q].m, t); if (t.length && (!hull.length || hull[hull.length - 1].t !== t)) solid(t);}
  for (const o of hull) {o.b = seatBox(o.t); for (let i = 0; i < o.t.length; i++) CT.push(o.t[i]);}
  if (CT.length < 27) return null;
  for (const o of own || []) o.traverse(m0 => {const m = /** @type {import('three').Mesh} */ (m0); if (m.isMesh && m.geometry) {const t = []; seatTris(m.geometry, seatMat(m, root), t); solid(t); if (m.userData.skin) for (let i = 0; i < t.length; i++) CT.push(t[i]);}}); // skin (v11.506): a mesh that is the body's outside though it moves (the cups): a part is on the body when it is on that
  const M = seatMesh(CT), L = Math.max(1e-6, M.z1 - M.z0), eps = Math.min(SEAT.eps * L, SEAT.near / (root.scale.x || 1));
  const meshOf = pc => pc.M || (pc.M = seatMesh(pc.t));
  const inBox = (x, y, z, b, e) => x >= b.lo[0] - e && x <= b.hi[0] + e && y >= b.lo[1] - e && y <= b.hi[1] + e && z >= b.lo[2] - e && z <= b.hi[2] + e;
  // a piece touches another: a corner within eps of its faces, or inside it
  const touches = (a, b) => {
    const g = seatGap(a.b, b.b);
    if (Math.abs(g[0]) > eps || Math.abs(g[1]) > eps || Math.abs(g[2]) > eps) return false;
    for (const [x, y] of [[a, b], [b, a]]) {
      let My = null;
      for (let i = 0; i < x.u.length; i += 3) {
        const px = x.u[i], py = x.u[i + 1], pz = x.u[i + 2];
        if (!inBox(px, py, pz, y.b, eps)) continue;
        My = My || meshOf(y);
        if (seatNear(My, px, py, pz, eps, null) <= eps * eps || seatInside(My, px, py, pz)) return true;
      }
    }
    return false;
  };
  const atom = (mem, t) => ({mem: mem, t: t, u: seatPts(t), b: seatBox(t), M: null});
  const pcs = [], nodes = seatNodes(built, rigMeshes);
  built.forEach((r, pi) => {
    if (!r) return;
    // the part's atoms: each primitive; each mesh of its own split into the primitives merged in it (a side's legs, swung as one); a group whole
    const at = [];
    for (const o of r.nodes) if (o.userData.root) { // it turns about its root (a tail's stem, an abdomen, a proboscis; v11.478): the root itself on the skin, or the first swing lifts it off
      const e = seatMat(o, root), x = e[12], y = e[13], z = e[14], q = [0, 0, 0];
      if (hull.some(h => seatIn(h, x, y, z)) || seatNearest(M, x, y, z, eps, q) <= eps * eps) continue;
      const d = o.parent && o.parent !== root ? seatLocal(seatMat(o.parent, root), q[0] - x, q[1] - y, q[2] - z) : [q[0] - x, q[1] - y, q[2] - z];
      o.position.x += d[0]; o.position.y += d[1]; o.position.z += d[2];
      rec.push({n: nodes.indexOf(o), tri: null, d: d});
    }
    for (let q = r.P[0]; q < r.P[1]; q++) {
      const p = P[q];
      if (!p.m || !p.g || p.g.lazy || (p.g.name === 'eye' && !p.g.userData.cap)) continue; // an eye is set into the skin once all else is seated (eyesIn)
      const t = [];
      seatTris(p.g, p.m, t);
      if (t.length) at.push(atom([{q: q, node: null, tri: null}], t));
    }
    for (const o of r.nodes) {
      if (rigMeshes.indexOf(o) >= 0) continue;
      const om = /** @type {import('three').Mesh} */ (o), pa = om.isMesh && !o.children.length && om.geometry && !om.geometry.index && om.geometry.attributes && om.geometry.attributes.position;
      if (pa) {
        const E = seatMat(o, root);
        const n = pa.count / 3 | 0, par = new Int32Array(n), key = new Map(), f = i => {while (par[i] !== i) i = par[i] = par[par[i]]; return i;};
        for (let i = 0; i < n; i++) par[i] = i;
        for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {const w = i * 3 + k, kk = seatKey(pa.getX(w), pa.getY(w), pa.getZ(w)), j = key.get(kk); if (j === undefined) key.set(kk, i); else par[f(i)] = f(j);}
        const grp = new Map();
        for (let i = 0; i < n; i++) {const g = f(i); if (!grp.has(g)) grp.set(g, []); grp.get(g).push(i);}
        for (const tri of grp.values()) {
          const t = [];
          for (const i of tri) for (let k = 0; k < 3; k++) {const j = i * 3 + k, x = pa.getX(j), y = pa.getY(j), z = pa.getZ(j); t.push(E[0] * x + E[4] * y + E[8] * z + E[12], E[1] * x + E[5] * y + E[9] * z + E[13], E[2] * x + E[6] * y + E[10] * z + E[14]);}
          at.push(atom([{q: -1, node: o, tri: tri}], t));
        }
        continue;
      }
      const t = [];
      o.traverse(m0 => {const m = /** @type {import('three').Mesh} */ (m0); if (m.isMesh && m.geometry && rigMeshes.indexOf(m) < 0) seatTris(m.geometry, seatMat(m, root), t);});
      if (t.length) at.push(atom([{q: -1, node: o, tri: null}], t));
    }
    // one piece: the atoms that touch, whatever holds them (each pair once, joined through a union)
    const par = at.map((x, i) => i), f = i => {while (par[i] !== i) i = par[i] = par[par[i]]; return i;};
    // — but what a hook moves is one piece with nothing else (v11.478): the flaps of a side's three rows touch at rest and part on the beat
    const nodeOf = x => {const n = x.mem[0].node; return r.anim && n && !n.userData.still ? n : null;};
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (f(i) !== f(j) && nodeOf(at[i]) === nodeOf(at[j]) && touches(at[i], at[j])) par[f(j)] = f(i);
    const grp = new Map();
    at.forEach((x, i) => {const g = f(i); if (!grp.has(g)) grp.set(g, []); grp.get(g).push(x);});
    for (const xs of grp.values()) {
      const mem0 = [], t = [], u = [];
      for (const x of xs) {for (const m of x.mem) mem0.push(m); for (let i = 0; i < x.t.length; i++) t.push(x.t[i]); for (let i = 0; i < x.u.length; i++) u.push(x.u[i]);}
      // a mesh all of whose primitives are in this piece moves whole, by its place (its pivot with it: a fin, a side's legs)
      const mem = [], cnt = new Map();
      for (const m of mem0) if (m.tri) cnt.set(m.node, (cnt.get(m.node) || 0) + m.tri.length);
      for (const m of mem0) {
        if (!m.tri) {mem.push(m); continue;}
        const all = /** @type {import('three').Mesh} */ (m.node).geometry.attributes.position.count / 3 | 0, c = cnt.get(m.node);
        if (c === all) {mem.push({q: -1, node: m.node, tri: null}); cnt.set(m.node, -1);}
        else if (c !== -1) mem.push(m);
      }
      // moves: a mesh its part's hook turns or shifts (a tail, a valve, a row of legs): it holds nothing of another part, nor what of its own is still (v11.478)
      const moves = nodeOf(xs[0]);
      pcs.push({part: pi, kind: kinds[pi], mem: mem, t: t, u: u, b: seatBox(t), held: false, M: null, near: Infinity, nv: null, moves: moves});
    }
  });
  const move = (pc, dx, dy, dz) => {
    for (const A of [pc.t, pc.u]) for (let i = 0; i < A.length; i += 3) {A[i] += dx; A[i + 1] += dy; A[i + 2] += dz;}
    pc.M = null;
    for (let k = 0; k < 3; k++) {pc.b.lo[k] += [dx, dy, dz][k]; pc.b.hi[k] += [dx, dy, dz][k];}
    for (const m of pc.mem) {
      if (m.q >= 0) {const e = P[m.q].m.elements; e[12] += dx; e[13] += dy; e[14] += dz;}
      else if (m.tri) { // some of a mesh's vertices: the move in the mesh's own frame
        const o = /** @type {import('three').Mesh} */ (m.node), d = seatLocal(seatMat(o, root), dx, dy, dz);
        seatShift(o.geometry, m.tri, d[0], d[1], d[2]);
        rec.push({n: nodes.indexOf(o), tri: m.tri, d: d});
      } else { // its place: in its parent's frame (a fin's group turned round the body: the move turned back)
        const d = m.node.parent && m.node.parent !== root ? seatLocal(seatMat(m.node.parent, root), dx, dy, dz) : [dx, dy, dz];
        m.node.position.x += d[0]; m.node.position.y += d[1]; m.node.position.z += d[2];
        rec.push({n: nodes.indexOf(m.node), tri: null, d: d});
      }
    }
  };
  const least = pc => Math.max(1e-6, Math.min(pc.b.hi[0] - pc.b.lo[0], pc.b.hi[1] - pc.b.lo[1], pc.b.hi[2] - pc.b.lo[2]));
  // held by the body: a corner on its skin, or some inside it and some out (through it); wholly inside, pushed out till its middle is on the skin
  // (the darter's, the hoop's and the glim's eyes were sunk whole in the head) — but a mouth may sit inside (a beak in its ring, a cap)
  for (const pc of pcs) {
    let inN = 0, outN = 0;
    for (let i = 0; i < pc.u.length && !pc.held; i += 3) {
      if (seatInside(M, pc.u[i], pc.u[i + 1], pc.u[i + 2])) inN++;
      else if (seatNear(M, pc.u[i], pc.u[i + 1], pc.u[i + 2], eps, null) <= eps * eps) pc.held = true;
      else outN++;
      if (inN && outN) pc.held = true;
    }
    if (pc.held || !inN) continue;
    pc.held = true;
    if (SEAT.inner.indexOf(pc.kind) >= 0) continue;
    const c = [0, 1, 2].map(k => (pc.b.lo[k] + pc.b.hi[k]) / 2), q = [0, 0, 0];
    seatNearest(M, c[0], c[1], c[2], eps, q);
    move(pc, q[0] - c[0], q[1] - c[1], q[2] - c[2]);
  }
  // held by a held piece: one touches the other. A piece that moves holds none that does not go with it
  const may = (pc, o) => !o.moves || pc.moves === o.moves;
  for (let grew = true; grew; ) {
    grew = false;
    for (const pc of pcs) if (!pc.held && pcs.some(o => o.held && o !== pc && may(pc, o) && touches(pc, o))) {pc.held = true; grew = true;}
  }
  // the rest, nearest first: pulled to the nearest thing held and sunk into it. Each one's nearest is the skin's (found once: the body does not
  // move) or a held piece's, brought up to date as each piece comes to be held
  const q = [0, 0, 0];
  const nearTo = (pc, o) => { // pc's nearest approach to the held piece o, if nearer than pc's best so far
    if (!may(pc, o)) return;
    const g = seatGap(pc.b, o.b);
    if (g[0] * g[0] + g[1] * g[1] + g[2] * g[2] >= pc.near) return;
    const Mo = meshOf(o), Mp = meshOf(pc);
    for (let i = 0; i < pc.u.length; i += 3) { // only what is nearer than the best so far is looked for
      const d = seatNear(Mo, pc.u[i], pc.u[i + 1], pc.u[i + 2], Math.sqrt(pc.near), q);
      if (d < pc.near) {pc.near = d; pc.nv = [q[0] - pc.u[i], q[1] - pc.u[i + 1], q[2] - pc.u[i + 2]];}
    }
    for (let i = 0; i < o.u.length; i += 3) {
      const d = seatNear(Mp, o.u[i], o.u[i + 1], o.u[i + 2], Math.sqrt(pc.near), q);
      if (d < pc.near) {pc.near = d; pc.nv = [o.u[i] - q[0], o.u[i + 1] - q[1], o.u[i + 2] - q[2]];}
    }
  };
  const loose = pcs.filter(pc => !pc.held);
  for (const pc of loose) {
    for (let i = 0; i < pc.u.length; i += 3) {
      const d = pc.near < Infinity ? seatNear(M, pc.u[i], pc.u[i + 1], pc.u[i + 2], Math.sqrt(pc.near), q) : seatNearest(M, pc.u[i], pc.u[i + 1], pc.u[i + 2], eps, q);
      if (d < pc.near) {pc.near = d; pc.nv = [q[0] - pc.u[i], q[1] - pc.u[i + 1], q[2] - pc.u[i + 2]];}
    }
    for (const o of pcs) if (o.held) nearTo(pc, o);
  }
  for (;;) {
    let best = null;
    for (const pc of loose) if (!pc.held && pc.nv && (!best || pc.near < best.near)) best = pc;
    if (!best) break;
    const bv = best.nv, l = Math.sqrt(best.near), k = l > eps ? (l + Math.min(SEAT.embed * least(best), 2 * eps)) / l : 0; // within eps it touches already: held where it is
    if (k) move(best, bv[0] * k, bv[1] * k, bv[2] * k);
    best.held = true;
    for (const pc of loose) if (!pc.held) nearTo(pc, best);
  }
  // the eyes (v11.480): the skin is the body and what covers it still (a plate, a keel; what the surface, below, has parts sit on)
  const S = eyeSkin();
  for (let q = 0; q < nCore; q++) if (P[q].m && P[q].g && !P[q].g.lazy) eyeSkinAdd(S, P[q]);
  built.forEach((r, i) => {if (r && PARTS[kinds[i]].cover) for (let q = r.P[0]; q < r.P[1]; q++) if (P[q].m) eyeSkinAdd(S, P[q]);});
  eyesIn(P, S);
  // the arms' roots (v11.478): each chain's first point, as its builder's pose has it, on the hull or a piece that stays still
  let n = 0;
  for (const rig of rigs) n += rig.chains.length;
  if (!n) return null;
  const A = new Float32Array(n * 3), on = hull.concat(pcs.filter(pc => !pc.moves)), onA = hull.concat(pcs.filter(pc => !pc.moves && !built[pc.part].thin)); // onA (v11.511): an arm's, which has no place on a mouth's blades: one that began before the nose stood on the point of one
  let i = 0, was = null;
  for (const rig of rigs) for (const c of rig.chains) {
    const R = c.restL, x = R[0], y = R[1], z = R[2], by = rig.limb || c.mouth, at = by ? on : onA;
    if (rig.limb && was && was.x !== 0 && was.x === -x && was.y === y && was.z === z) {A[i] = -A[i - 3]; A[i + 1] = A[i - 2]; A[i + 2] = A[i - 1]; i += 3; was = null; continue;} // the other of a mirrored pair: the first's move mirrored, whatever the body has on that side
    was = {x: x, y: y, z: z};
    let best = at.some(o => seatIn(o, x, y, z)) ? 0 : Infinity, d = [0, 0, 0];
    if (best) for (const o of at) {
      let g = 0;
      for (let k = 0; k < 3; k++) {const v = R[k], a = Math.max(0, o.b.lo[k] - v, v - o.b.hi[k]); g += a * a;}
      if (g >= best) continue;
      const e = seatNear(meshOf(o), x, y, z, Infinity, q);
      if (e < best) {best = e; d = [q[0] - x, q[1] - y, q[2] - z];}
    }
    const l = Math.sqrt(best), k = l > (rig.limb ? eps : 1e-9) && l < Infinity ? (l + Math.min(SEAT.embed * c.rr[0] / 0.6, 2 * eps)) / l : 0; // off the body: onto it and in, as a loose piece is. An appendage the hand put on the skin (v11.256) is within eps of it and stays
    for (let j = 0; j < 3; j++) d[j] *= k;
    A[i++] = d[0] + (by ? 0 : x); A[i++] = d[1] + (by ? 0 : y); A[i++] = d[2] + (by ? 0 : z);
  }
  return A;
}
function seatIn(o, x, y, z) {return x >= o.b.lo[0] && x <= o.b.hi[0] && y >= o.b.lo[1] && y <= o.b.hi[1] && z >= o.b.lo[2] && z <= o.b.hi[2] && seatInside(o.M || (o.M = seatMesh(o.t)), x, y, z);} // a point inside one solid
// ---------- the eyes in the skin (v11.480; parts.js eye) ----------
// A builder puts an eye about where it means it and says which way it looks. Here it is set into the skin: on the outermost skin along that line, so
// nothing of the body is in front of it, turned as the skin is turned there, moved in from an edge it would hang over (a square head's), and made
// smaller if there is no room. The eel's ring of eyes stood round a circle on a square head; each goes to the side of the head it faces.
// The two of a pair are each other's mirror wherever the body is its own. Decided at a kind's first build; the merge has it after that.
const EYE_SET = {reach: 1.12, drop: 0.36, step: 0.3, tries: 10, least: 0.55}; // in eye radii: how far out the skin is felt, how far it may fall away there, a step in from an edge and how many; least: the smallest an eye is made to fit
const eyeSkin = () => ({T: [], by: []}); // the skin: its triangles, and whose colour each has
function eyeSkinAdd(S, p) {const n = S.T.length; seatTris(p.g, p.m, S.T); for (let i = n; i < S.T.length; i += 9) S.by.push(p);}
const triN = (T, o) => {const ux = T[o + 3] - T[o], uy = T[o + 4] - T[o + 1], uz = T[o + 5] - T[o + 2], vx = T[o + 6] - T[o], vy = T[o + 7] - T[o + 1], vz = T[o + 8] - T[o + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l];};
// the last triangle crossed on the way along d that faces that way, no further than lim: {t: how far along, i: which}. J: only these of them
function eyeRay(T, J, x, y, z, d, lim) {
  let best = -Infinity, at = -1;
  for (let j = 0, n = J ? J.length : T.length / 9; j < n; j++) {
    const i = J ? J[j] : j, o = i * 9, ux = T[o + 3] - T[o], uy = T[o + 4] - T[o + 1], uz = T[o + 5] - T[o + 2], vx = T[o + 6] - T[o], vy = T[o + 7] - T[o + 1], vz = T[o + 8] - T[o + 2];
    const px = d[1] * vz - d[2] * vy, py = d[2] * vx - d[0] * vz, pz = d[0] * vy - d[1] * vx, det = ux * px + uy * py + uz * pz;
    if (det > -1e-14) continue;
    const sx = x - T[o], sy = y - T[o + 1], sz = z - T[o + 2], u = (sx * px + sy * py + sz * pz) / det;
    if (u < -1e-6 || u > 1 + 1e-6) continue;
    const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = (d[0] * qx + d[1] * qy + d[2] * qz) / det;
    if (v < -1e-6 || u + v > 1 + 1e-6) continue;
    const t = (vx * qx + vy * qy + vz * qz) / det;
    if (t > best && t <= lim) {best = t; at = i;}
  }
  return at < 0 ? null : {t: best, i: at};
}
function eyesIn(P, S) { // every eye on the list P that is not a stalk's, set into the skin S
  const T = S.T, done = [];
  if (T.length < 27) return;
  for (const p of P) {
    if (!p.m || p.g.name !== 'eye' || p.g.userData.cap) continue;
    const e = p.m.elements, r = p.g.userData.r, x = e[12], y = e[13], z = e[14], dl = Math.hypot(e[4], e[5], e[6]) || 1, d = [e[4] / dl, e[5] / dl, e[6] / dl], mid = Math.abs(x) < 1e-9, same = (a, b) => Math.abs(a - b) < 1e-9, twin = mid ? null : done.find(q => same(q.x, -x) && same(q.y, y) && same(q.z, z));
    let c, n, k = 1, i;
    const flat = v => {if (mid) v[0] = 0; const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l];}; // one on the middle line stays on it
    if (twin) { // the other of a pair: the first's place mirrored, if the skin is there (a body of an odd number of sides is not its own mirror)
      c = [-twin.c[0], twin.c[1], twin.c[2]]; n = [-twin.n[0], twin.n[1], twin.n[2]];
      const t = eyeRay(T, null, c[0], c[1], c[2], n, Infinity);
      if (t && Math.abs(t.t + twin.up) < 0.05 * r) {k = twin.k; i = t.i;} else c = null;
    }
    let up = 0;
    if (!c) {
      const far = eyeRay(T, null, x, y, z, d, Infinity);
      if (far) {i = far.i; c = [mid ? 0 : x + d[0] * far.t, y + d[1] * far.t, z + d[2] * far.t];}
      else { // it looks past the body from there: the nearest skin
        const q = [0, 0, 0];
        let best = Infinity;
        for (let j = 0; j < T.length; j += 9) {const w = seatTri(x, y, z, T, j, q); if (w < best) {best = w; i = j / 9; c = q.slice();}}
      }
      n = flat(triN(T, i * 9));
      // felt all round: where the skin falls away, a step in from there; the way it faces is the mean of what is felt
      for (let a = 0; ; a++) {
        const R = r * k, near = [], f = R * EYE_SET.reach, u = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], b = triUnit(n, u), w = triUnit(n, b), m = [0, 0, 0], off = [0, 0, 0];
        for (let j = 0; j < T.length; j += 9) if ([0, 1, 2].every(h => Math.min(T[j + h], T[j + 3 + h], T[j + 6 + h]) < c[h] + 2 * R && Math.max(T[j + h], T[j + 3 + h], T[j + 6 + h]) > c[h] - 2 * R)) near.push(j / 9);
        let bad = 0;
        for (let h = 0; h < 8; h++) {
          const g = h * TAU / 8, v = [0, 1, 2].map(o => b[o] * Math.cos(g) + w[o] * Math.sin(g)), t = eyeRay(T, near, c[0] + v[0] * f, c[1] + v[1] * f, c[2] + v[2] * f, n, R);
          if (t && t.t > -EYE_SET.drop * R) {const q = triN(T, t.i * 9); for (let o = 0; o < 3; o++) m[o] += q[o] / 8;}
          else {bad++; for (let o = 0; o < 3; o++) off[o] -= v[o];}
        }
        if (!bad || (a >= EYE_SET.tries && k <= EYE_SET.least)) {
          n = flat([n[0] + m[0], n[1] + m[1], n[2] + m[2]]);
          // an edge of the skin runs under it: raised by what stands over the socket's floor, or it comes through the lens
          const b2 = triUnit(n, Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]), w2 = triUnit(n, b2);
          for (let h = 0; h < 16; h++) {const g = h * TAU / 8, f = R * (h < 8 ? 0.5 : 0.92), v = [0, 1, 2].map(o => (b2[o] * Math.cos(g) + w2[o] * Math.sin(g)) * f), t = eyeRay(T, near, c[0] + v[0], c[1] + v[1], c[2] + v[2], n, R); if (t) up = Math.max(up, t.t);}
          for (const j of near) for (let o = j * 9; o < j * 9 + 9; o += 3) {const v = [T[o] - c[0], T[o + 1] - c[1], T[o + 2] - c[2]], q = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; if (q > up && q < R && Math.hypot(v[0], v[1], v[2]) < 0.95 * R) up = q;}
          for (let o = 0; o < 3; o++) c[o] += n[o] * up;
          break;
        }
        if (mid) off[0] = 0;
        if (a >= EYE_SET.tries) {k = Math.max(EYE_SET.least, k * 0.85); continue;}
        const l = Math.hypot(off[0], off[1], off[2]);
        if (l < 0.3) {k = Math.max(EYE_SET.least, k * 0.85); if (k <= EYE_SET.least) a = EYE_SET.tries; continue;} // it falls away on every side: too big for the place
        const s = EYE_SET.step * R / l, t = eyeRay(T, near, c[0] + off[0] * s, c[1] + off[1] * s, c[2] + off[2] * s, n, R);
        if (!t) {a = EYE_SET.tries; continue;}
        c = [0, 1, 2].map(o => c[o] + off[o] * s + n[o] * t.t); i = t.i; n = flat(triN(T, i * 9));
      }
    }
    done.push({x: x, y: y, z: z, c: c, n: n, k: k, up: up});
    p.m.compose(V3(c[0], c[1], c[2]), new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(n[0], n[1], n[2])), V3(k, k, k));
    const by = S.by[i], h = smooth(-0.45, 0.45, triN(T, i * 9)[1]), top = by.lip || by.c, bot = by.lip || by.c2 || top; // the colour merge gives the skin there, or the one the piece says where its faces have their own (plated.js)
    eyeTint(p, [lerp(bot[0], top[0], h), lerp(bot[1], top[1], h), lerp(bot[2], top[2], h)], null);
  }
}
const triUnit = (a, b) => {const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0], l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l];};
// ---------- the surface: where a part sits ----------
// A part that snaps asks the body where its surface is at (x,z): the core's shape (an ellipse section for the round bodies, the
// box for a trunk) raised by whatever armour covers that spot — a part's `cover(F,core,p)` returns {top(x,z), bottom(x,z)} in
// absolute y, or null where it does not reach. Eyes on a hooded head sit on the hood, not through it (answer 5).
function bodySurf(F, x, z, sign) {
  const rx = F.wAt(z),
    ry = F.hAt(z);
  if (!(rx > 0) || Math.abs(x) > rx) return null;
  const y = F.round ? ry * Math.sqrt(Math.max(0, 1 - (x / rx) * (x / rx))) : ry;
  return sign * y + (F.cy || 0);
}
function surfaces(F, spec) {
  const cov = [];
  for (const p of spec.parts || []) {
    const def = PARTS[p.kind];
    if (def && def.cover) {
      const c = def.cover(F, spec.core, p);
      if (c) cov.push(c);
    }
  }
  const pick = (x, z, sign) => {
    let y = bodySurf(F, x, z, sign);
    for (const c of cov) {
      const f = sign > 0 ? c.top : c.bottom;
      if (!f) continue;
      const v = f(x, z);
      if (v === null || v === undefined) continue;
      if (y === null || (sign > 0 ? v > y : v < y)) y = v;
    }
    return y;
  };
  return {top: (x, z) => pick(x, z, 1), bottom: (x, z) => pick(x, z, -1)};
}
function prepCtx(ctx, F, spec) {
  ctx.F = F;
  const S = surfaces(F, spec);
  ctx.top = S.top;
  ctx.bottom = S.bottom;
  return ctx;
}
const DEG = Math.PI / 180;
const BREATH_RIDE = {on: true, rate: 3}; // v11.255: a rig's roots move with the body's breath (compile's anim) — on false they stand still beside a breathing body as to v11.254; rate, per s, the low-pass the body's scale goes through first (the breath passes, the jet's squeeze does not)
// which styles belong to which clade, and stand on which core: the registry's word (PARTS[kind].reg, v11.70; STYLE_CLADES to v11.69, which listed
// only eyes, mouth and arms and let every unlisted style through to every clade of its kind). The lab offers only these, validate corrects the
// rest (answer 1 of the second round). core: a core kind, where the asker has one — a style with `cores` stands only on those, and a kind the
// core provides itself (the chain body is its own tail) has no styles there. A style with `off` is kept in the kit and offered to no one
// (v11.70.1: arms:hold, worn by nothing; the person: disable, don't delete); `was` names the style it was split from, so a spec that
// wears the old name moves to it with its numbers (validate).
function styleClades(kind,style){const d=PARTS[kind],r=d&&d.reg[style];return r?r.clades:null;}
function stylesFor(kind,clade,core){const d=PARTS[kind];if(!d)return [];if(core&&CORES[core]&&(CORES[core].provides||[]).indexOf(kind)>=0)return [];
  return d.styles.filter(st=>{const r=d.reg[st];return !r.off&&r.clades.indexOf(clade)>=0&&(!core||!r.cores||r.cores.indexOf(core)>=0);});}
// the mouth parts of a hingeshell (answer 6): around a plate ring at (x0,y0,z0) that faces `down` or forward — mandibles (a pair of
// curved blades that close inward), palps (short jointed stubs, leg()), feelers (thin whiskers fanned out)
function feedParts(P, pal, y0, z0, R, down, kind, n, len) {
  const col = pal.claw || pal.joint;
  if (kind === 'mandibles')
    for (const sx of [1, -1]) {
      const segs = 3;
      let x = sx * R * 1.15,
        y = y0,
        z = z0 + (down ? 0 : R * 0.2);
      for (let i = 0; i < segs; i++) {
        const f = i / segs,
          d = down ? V3(-sx * (0.3 + f * 0.9), -1 + f * 0.6, 0.15).normalize() : V3(-sx * (0.25 + f * 0.9), -0.1, 1 - f * 0.55).normalize(),
          l = (len / segs) * (1 - 0.15 * i),
          w = R * 0.22 * (1 - 0.25 * i);
        P.push(part(G.cone(w, l, 4), x + (d.x * l) / 2, y + (d.y * l) / 2, z + (d.z * l) / 2, i ? col : pal.joint, {dir: d}));
        x += d.x * l;
        y += d.y * l;
        z += d.z * l;
      }
    }
  else if (kind === 'palps')
    for (let i = 0; i < n; i++) {
      const sx = i % 2 ? -1 : 1,
        u = Math.floor(i / 2) / Math.max(1, Math.ceil(n / 2) - 1 || 1),
        x = sx * R * (0.7 + 0.5 * u),
        zz = z0 + (down ? R * (0.5 - u) : R * 0.25),
        yy = down ? y0 : y0 - R * 0.5 * u;
      leg(
        P,
        pal,
        x,
        yy,
        zz,
        sx * len * 0.45,
        down ? -len * 0.35 : -len * 0.15,
        down ? 0 : len * 0.4,
        sx * len * 0.3,
        down ? -len * 0.85 : -len * 0.6,
        down ? len * 0.2 : len * 0.75,
        len * 0.16
      );
    }
  else if (kind === 'feelers')
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) - 0.5 : 0,
        a = u * 1.6,
        d = down ? V3(Math.sin(a), -0.55, Math.cos(a) * 0.8).normalize() : V3(Math.sin(a), -0.25, Math.cos(a)).normalize();
      P.push(part(G.cyl(R * 0.03, R * 0.08, len, 4), (d.x * len) / 2, y0 + (d.y * len) / 2, z0 + (d.z * len) / 2, col, {dir: d}));
    }
}
// the arm plans (CLADES: the ring differentiated): 242 the ringmouths' 2-4-2 (creatures_builders PLAN242); fan the lurker's forward
// fan in two tiers; crawl the rasp's six (the grasp pair forward, four oars); raise the watcher's four held up. An arm's phi: for a
// ring 0 is the top, for a flat ring 0 is forward; len/w multiply the ring's, sp offsets the pose's spread.
// ---------- fins as plates (v11.262; CREATOR.md Eighteenth round) ----------
// The person, 30 Nov 2026: fins placed on top, on the side, anywhere, "and have it actually affect the physics of movement without being arbitrary".
// A fin is a thin plate: its area S, span b (the in-plane side more across the flow), chord c, thickness t, its middle (x, y, z) and its normal
// (nx, ny, nz), in the body's frame before the build's scale. A part's fin is a box drawn under a chain of transforms (inner first: {p, r, o} — a
// part's place and turn, then its group's): the box's thinnest side is the normal. derive reads every fin by one rule (finForces); `own`: its drag is
// its part's own (the tail's lobes: lobeF, lobeI), the plate only steadies. Made only for derive (ctx.fp), never in play
function finPlate(w, h, l, chain, own) {
  const ax = [V3(1, 0, 0), V3(0, 1, 0), V3(0, 0, 1)], c = V3(0, 0, 0), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const T of chain) {
    if (T.r) {q.setFromEuler(e.set(T.r[0], T.r[1], T.r[2], T.o || 'XYZ')); for (const a of ax) a.applyQuaternion(q); c.applyQuaternion(q);}
    if (T.p) c.add(V3(T.p[0], T.p[1], T.p[2]));
  }
  const d = [w, h, l];
  let k = 0;
  if (d[1] < d[k]) k = 1;
  if (d[2] < d[k]) k = 2;
  const i = (k + 1) % 3, j = (k + 2) % 3, si = Math.abs(ax[i].z) <= Math.abs(ax[j].z) ? i : j, ci = si === i ? j : i;
  return {S: d[i] * d[j], b: d[si], c: d[ci], t: d[k], x: c.x, y: c.y, z: c.z, nx: ax[k].x, ny: ax[k].y, nz: ax[k].z, own: !!own};
}
// the three lobes of tailTrio (creatures_builders.js) as plates, under the chain `outer`
function tailTrioFins(z, hgt, len, outer, own) {
  const out = [];
  for (let i = 0; i < 3; i++) {const a = HPI + (i * TAU) / 3; out.push(finPlate(0.05, hgt, len, [{p: [Math.cos(a) * hgt * 0.5, Math.sin(a) * hgt * 0.5, z], r: [-0.55, 0, a - HPI], o: 'ZXY'}].concat(outer), own));}
  return out;
}
// a flap rows' flaps (flapRow, creatures_builders.js) as plates, at rest: three phases a side, every flap; the paddles' drag is their own (`area`)
function flapRowFins(np, p, hw) {
  const out = [];
  for (const sx of [1, -1]) for (let k0 = 0; k0 < 3; k0++) {
    const a = sx * p.rake;
    for (let k = k0; k < np; k += 3) {
      const u = (k + 0.5) / np, z = p.z0 + (p.z1 - p.z0) * u, L = p.len * (0.5 + 0.5 * Math.sin(u * Math.PI)), X = (sx * L) / 2, rx = sx * (hw(u) - p.px);
      const ch = /** @type {{p?: number[], r?: number[], o?: string}[]} */ ([{p: [rx + X * Math.cos(a), 0, z - X * Math.sin(a)], r: [0, a, 0]}, {p: [sx * p.px, p.py, 0]}]); // a transform chain: any of a place, a turn, its order
      if (p.style === 'vertical') ch.push({r: [0, 0, HPI]});
      out.push(finPlate(L + 0.2, p.th, p.w * (0.75 + 0.25 * Math.sin(u * Math.PI)), ch, true));
    }
  }
  return out;
}
// the arms' plan: the ring's own pieces (each, a mirror's twin after it) or the plan named (v11.261)
function armsPlan(p) {
  if (!Array.isArray(p.each) || !p.each.length) return PLANS[p.plan] || null;
  const out = [];
  for (const e of p.each) {
    const a = {}; for (const k in e) if (k !== 'mirror') a[k] = e[k];
    out.push(a);
    if (e.mirror && Math.abs(Math.sin(e.phi || 0)) > 1e-3) out.push(Object.assign({}, a, {phi: -(e.phi || 0)}));
  }
  return out;
}
const PLANS = {
  242: PLAN242,
  fan: [
    {phi: -0.32, len: 1.25, w: 0.9},
    {phi: 0.32, len: 1.25, w: 0.9},
    {phi: -0.8, len: 0.62, w: 1.3},
    {phi: 0.8, len: 0.62, w: 1.3},
    {phi: -1.25, len: 0.6, w: 1.3},
    {phi: 1.25, len: 0.6, w: 1.3},
    {phi: -1.7, len: 0.45, w: 1.2},
    {phi: 1.7, len: 0.45, w: 1.2}
  ],
  crawl: [
    {phi: -0.35, len: 1.3},
    {phi: 0.35, len: 1.3},
    {phi: -1.0, len: 0.75, w: 1.3},
    {phi: 1.0, len: 0.75, w: 1.3},
    {phi: -1.7, len: 0.7, w: 1.3},
    {phi: 1.7, len: 0.7, w: 1.3}
  ],
  raise: [
    {phi: -0.5, len: 1.3, w: 0.9},
    {phi: 0.5, len: 1.3, w: 0.9},
    {phi: -2.4, len: 0.7, w: 1.2},
    {phi: 2.4, len: 0.7, w: 1.2}
  ]
};
// ---------- the appendage (v11.255; v11.256 its own shape): one chain placed by hand ----------
// each style's job and its look: feed (swings open on the bite at its root and closes, a mouth chain), arm (swims, holds), feel (sways). h the box's
// height over its width, tip a pointed last segment, and the defaults the lab places it with (len and w shares of the body's widest half width)
const LIMB_JOB = {tentacle: 'arm', feeder: 'feed', finger: 'feed', petal: 'feed', feeler: 'feel', mandible: 'feed', palp: 'feed', antenna: 'feel'};
// the placeable fin's styles (v11.263): a slowblood's rayed fin swept back and tapering, a ringmouth's soft fold nearly as broad at its tip as at
// its root, a hingeshell's stiff blade; the colour each wears
const FIN_STYLE = {ray: {tip: 0.45, sweep: 30, th: 0.008, col: 'fin'}, fold: {tip: 0.85, sweep: 8, th: 0.014, col: 'mantle'}, blade: {tip: 0.7, sweep: 18, th: 0.01, col: 'flap'}}; // th: over the body's length
// where the lab puts a new fin: on the side a little ahead of the middle (a pectoral), on the skin, its size the body's, aimed out of the skin there and
// swept a quarter back
function finDef(F) {
  const nose = isFinite(F.nose) ? F.nose : 1, tail = isFinite(F.tail) ? F.tail : -1, z = nose - (nose - tail) * 0.35, rx = Math.max(1e-3, F.wAt(z) || 0), G0 = Math.max(F.Rmax || 0, rx, 0.05);
  const R = limbRoot(F, rx, F.cy || 0, z), a = -0.25 * HPI, ca = Math.cos(a), dx = R.nx * ca, dy = R.ny * ca, dz = Math.sin(a);
  return {x: R.x, y: R.y, z: z, yaw: Math.atan2(dx, dz) / DEG, pitch: Math.asin(clamp(dy, -1, 1)) / DEG, span: G0 * 0.9, chord: G0 * 0.8};
}
// a fin's frame: its span s (out along the aim), its chord c (back along the stream, square to the span, turned about it by twist), its normal n
function finFrame(yaw, pitch, twist) {
  const cp = Math.cos(pitch), sv = [cp * Math.sin(yaw), Math.sin(pitch), cp * Math.cos(yaw)];
  let c = [sv[0] * sv[2], sv[1] * sv[2], -1 + sv[2] * sv[2]], l = Math.hypot(c[0], c[1], c[2]); // −z less its part along the span
  if (l < 1e-5) {c = [0, -1, 0]; l = 1;} // a span straight along the stream: the chord down
  c = [c[0] / l, c[1] / l, c[2] / l];
  if (twist) {const ct = Math.cos(twist), st = Math.sin(twist), x = [sv[1] * c[2] - sv[2] * c[1], sv[2] * c[0] - sv[0] * c[2], sv[0] * c[1] - sv[1] * c[0]]; c = [c[0] * ct + x[0] * st, c[1] * ct + x[1] * st, c[2] * ct + x[2] * st];}
  return {s: sv, c: c, n: [sv[1] * c[2] - sv[2] * c[1], sv[2] * c[0] - sv[0] * c[2], sv[0] * c[1] - sv[1] * c[0]]};
}
const LIMB_STYLE = {
  tentacle: {segs: 5, taper: 0.8, fw: 0.7, curl: 0.15, gape: 0, amp: 0.25, col: 'arm', h: 1, tip: false, shade: true, len: 0.9, w: 0.35, at: 'ring'},
  feeder: {segs: 3, taper: 0.72, fw: 0.85, curl: 0.7, gape: 0.7, amp: 0, col: 'arm', h: 1, tip: false, shade: true, len: 0.35, w: 0.2, at: 'mouth'},
  finger: {segs: 2, taper: 0.66, fw: 0.95, curl: 0.5, gape: 0.6, amp: 0, col: 'arm', h: 0.9, tip: true, shade: false, len: 0.33, w: 0.14, at: 'mouth', taper1: true}, // v11.506: a short one of a mouth's own, smooth and tapering to its point (taper1: each segment from its width to the next's)
  petal: {segs: 2, taper: 0.68, fw: 0.9, curl: 0.6, gape: 0.7, amp: 0, col: 'top', h: 1, tip: false, shade: true, len: 0.3, w: 0.18, at: 'mouth'},
  feeler: {segs: 4, taper: 0.7, fw: 0.6, curl: -0.2, gape: 0, amp: 0.12, col: 'belly', h: 1, tip: true, shade: false, len: 0.5, w: 0.06, at: 'mouth'},
  mandible: {segs: 3, taper: 0.62, fw: 0.9, curl: 0.9, gape: 0.6, amp: 0, col: 'claw', h: 0.6, tip: true, shade: false, len: 0.45, w: 0.2, at: 'mouth'},
  palp: {segs: 3, taper: 0.75, fw: 0.6, curl: 0.5, gape: 0.4, amp: 0, col: 'joint', h: 1, tip: false, shade: false, len: 0.35, w: 0.1, at: 'mouth'},
  antenna: {segs: 6, taper: 0.82, fw: 0.85, curl: -0.25, gape: 0, amp: 0.1, col: 'claw', h: 1, tip: true, shade: false, len: 1.2, w: 0.05, at: 'nose'}
};
// where the lab puts a new one: at the mouth (or the ring, or the nose), on the side, on the skin, its size the body's
function limbDef(F, p) {
  const S = LIMB_STYLE[p.style] || LIMB_STYLE.tentacle, A = F.anchors || {}, nose = isFinite(F.nose) ? F.nose : 1;
  const z = S.at === 'ring' && A.ring ? A.ring.z : S.at === 'mouth' && A.mouth && isFinite(A.mouth.z) ? A.mouth.z : nose - 0.05 * (F.L || 1);
  const zz = clamp(z, isFinite(F.tail) ? F.tail : -1, nose), rx = Math.max(1e-3, F.wAt(zz) || 0), G0 = Math.max(F.Rmax || 0, rx, 0.05);
  const R = limbRoot(F, rx * 0.7, (F.cy || 0) + (F.hAt(zz) || 0) * 0.1, z);
  return {x: R.x, y: R.y, z: z, len: S.len * G0 * 2, w: S.w * G0 * 0.4};
}
// a point (x, y) at z taken onto the skin along the line from the body's axis — the ellipse of a round body, the box of a square one — and the
// surface's outward normal there (nx, ny); past the nose or the tail, where there is no section, as given and facing out. v11.256: only the lab's
// default place and its aim use it; a root the hand put down is where it was put (the hand's own hit on the mesh)
function limbRoot(F, x, y, z) {
  const tl = isFinite(F.tail) ? F.tail : -1, ns = isFinite(F.nose) ? F.nose : 1, zz = clamp(z, tl, ns), rx = F.wAt(zz) || 0, ry = F.hAt(zz) || 0, cy = F.cy || 0;
  if (!(rx > 1e-4) || !(ry > 1e-4)) {const l = Math.hypot(x, y - cy) || 1; return {x: x, y: y, z: z, nx: x / l, ny: (y - cy) / l || 1};}
  let u = x / rx, v = (y - cy) / ry;
  if (Math.abs(u) + Math.abs(v) < 1e-6) v = 1;
  const m = F.round === false ? Math.max(Math.abs(u), Math.abs(v)) : Math.hypot(u, v);
  u /= m;
  v /= m;
  let nx = u / rx, ny = v / ry;
  const nl = Math.hypot(nx, ny) || 1;
  return {x: u * rx, y: cy + v * ry, z: z, nx: nx / nl, ny: ny / nl};
}
// the aim an appendage is given where none was (the lab's default; a spec from v11.255): out along the skin's normal at its root, leaned forward
// by fw (−1 back … 1 forward); yaw from +z toward +x and pitch up, in degrees
function limbAim(F, p) {
  const R = limbRoot(F, p.x, p.y, p.z), a = clamp(isFinite(p.fw) ? p.fw : (LIMB_STYLE[p.style] || LIMB_STYLE.tentacle).fw, -1, 1) * HPI, ca = Math.cos(a);
  const dx = R.nx * ca, dy = R.ny * ca, dz = Math.sin(a);
  return {yaw: Math.atan2(dx, dz) / DEG, pitch: Math.asin(clamp(dy, -1, 1)) / DEG};
}
// the chain's shape before its copies, in out (n+1 points): from the root along the aim (yaw, pitch), swung open at the root by `open` away from
// the bend, curled by phi toward the bend over the length. The bend's way: toward the body's axis from the root (and a little ahead), square to
// the aim, turned about the aim by twist. Its up (the box's back) is away from the bend; written to up[0..2]
function limbShape(out, up, n, x, y, z, yaw, pitch, twist, phi, open, dz, cy) {
  const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  let dx = cp * syw, dy = sp, dzz = cp * cyw;
  const rl = Math.hypot(x, y - cy);
  let vx = rl > 1e-4 ? -x / rl : 0, vy = rl > 1e-4 ? (cy - y) / rl : -1, vz = 0.5;
  const vd = vx * dx + vy * dy + vz * dzz;
  let bx = vx - dx * vd, by = vy - dy * vd, bz = vz - dzz * vd, bl = Math.hypot(bx, by, bz);
  if (bl < 1e-5) {bx = 0; by = -dzz; bz = dy; bl = Math.hypot(by, bz) || 1; if (bl < 1e-5) {bx = 1; by = 0; bz = 0; bl = 1;}}
  bx /= bl; by /= bl; bz /= bl;
  if (twist) { // about the aim: b cos t + (d × b) sin t
    const ct = Math.cos(twist), st = Math.sin(twist), cx = dy * bz - dzz * by, cyy = dzz * bx - dx * bz, cz = dx * by - dy * bx;
    bx = bx * ct + cx * st; by = by * ct + cyy * st; bz = bz * ct + cz * st;
  }
  if (open) { // swung open at the root, away from the bend: the aim and the bend turn together
    const co = Math.cos(open), so = Math.sin(open), ndx = dx * co - bx * so, ndy = dy * co - by * so, ndz = dzz * co - bz * so;
    bx = bx * co + dx * so; by = by * co + dy * so; bz = bz * co + dzz * so;
    dx = ndx; dy = ndy; dzz = ndz;
  }
  up[0] = -bx; up[1] = -by; up[2] = -bz; // the back faces out of the curve, the belly (countershaded) into it, as the ring's petals have it
  out[0] = x; out[1] = y; out[2] = z;
  for (let k = 0; k < n; k++) {
    const f = (phi * (k + 0.5)) / n, cf = Math.cos(f), sf = Math.sin(f);
    x += (dx * cf + bx * sf) * dz;
    y += (dy * cf + by * sf) * dz;
    z += (dzz * cf + bz * sf) * dz;
    out[(k + 1) * 3] = x; out[(k + 1) * 3 + 1] = y; out[(k + 1) * 3 + 2] = z;
  }
}
// a ring blooming (v11.256): the chain turned by s in the plane of the body's axis and its root, about the axis at the root's z — the root slides
// back and in as the tip swings out, a flower opening, as the slowbloods' petals do (ringPose's spread; a single appendage or a pair hinges at its root)
function limbBloom(P, n, s, cy) {
  const rx = P[0], ry = P[1] - cy, rl = Math.hypot(rx, ry), ux = rl > 1e-6 ? rx / rl : 0, uy = rl > 1e-6 ? ry / rl : 1, z0 = P[2], c = Math.cos(s), sn = Math.sin(s);
  for (let k = 0; k <= n; k++) {
    const x = P[k * 3], y = P[k * 3 + 1] - cy, rho = x * ux + y * uy, qx = x - rho * ux, qy = y - rho * uy, ze = P[k * 3 + 2] - z0, r2 = rho * c + ze * sn, z2 = -rho * sn + ze * c;
    P[k * 3] = qx + r2 * ux; P[k * 3 + 1] = cy + qy + r2 * uy; P[k * 3 + 2] = z0 + z2;
  }
}
// copy j of an appendage: the mirror's x reflected (sx −1), or a ring's copy turned by th about the body's long axis through (0, cy)
function limbCopy(dst, src, n, sx, th, cy) {
  const c = Math.cos(th), s = Math.sin(th);
  for (let k = 0; k <= n; k++) {
    const x = src[k * 3] * sx, y = src[k * 3 + 1] - cy;
    dst[k * 3] = x * c - y * s; dst[k * 3 + 1] = cy + x * s + y * c; dst[k * 3 + 2] = src[k * 3 + 2];
  }
}
// ---------- the parts ----------
// A part: reg — the registry (v11.70): every style with the clades it belongs to, the cores it can stand on (`cores`; none listed: any of the
// clade's) and the params it reads (`params`; none listed: all); the first style is the default; `styles` and `clades` are read off it at
// load — params, each with its label (`by`: a style's own word where the key means another thing there), its unit (`unit`; a 'len' or a 'z'
// is metres), its believable band b and extreme band x and its default d next to each other, so a key means one thing per part (a default may
// be a function of the frame F: what the lab places when you add it), cost in points, req (cannot be removed once the clade requires it), mirror (a
// placed part that can be doubled across x: two for twice the cost; the required ones are symmetrical already) and build(ctx,p) →
// {anim?, rig?, hit?, thrust?, area?, mass?, turn?}: static geometry goes into ctx.P (one draw call with the body), moving parts add
// their own meshes to ctx.g and return an anim hook. ctx.clock(f0,f1) hands out swimClocks; ctx.beat is the core's [f0,f1].
const PARTS = {
  eyes: {
    reg:{
      collar:{clades:['ringmouths'],params:['n','z','R','r','sy','y0']},
      cluster:{clades:['ringmouths'],params:['n','y','z','R','r']},
      brow:{clades:['ringmouths'],params:['n','z','R','r','sy','y0','arc']}, // v11.511: a hunter's, in place of the cluster: a row of small ones alike over the mouth, in an arc half as wide as `arc`
      ring:{clades:['slowbloods'],params:['z','R','pred','size','size2','at']},
      stalks:{clades:['hingeshells'],params:['n','x','y','z','len','size','tilt','splay','thick','sc','rise','snap']},
      rim:{clades:['hingeshells'],params:['n','x','y','z','size','sweep','snap']},
      crown:{clades:['hingeshells'],params:['x','y','z','len','size','tilt','snap']},
      under:{clades:['hingeshells'],params:['n','x','y','z','size','snap']},
      valve:{clades:['hingeshells'],params:['vs','vs2','vx','vy','vf','vb']},
      arc:{clades:['hingeshells'],params:['n','x','r','y','z','arc','size','snap']},
      rows:{clades:['hingeshells'],params:['n','rows','x','y','z','dy','dz','size','size2','snap']},
      side:{clades:['hingeshells'],cores:['plated'],params:['n','z','dz','f','df','size','size2']}, // v11.511: in the shield's edge, n a side
      front:{clades:['hingeshells'],cores:['plated'],params:['n','x','r','y','z','arc','drop','size']} // a row across the front, under a brow
    },
    cost: 2,
    params: {
      n: {label: 'count', k: 'n', b: (F, p) => (p.style === 'stalks' ? [1, 3] : p.style === 'side' ? [1, 4] : p.style === 'rows' ? [2, 6] : [3, 12]), x: [1, 24], d: (F, p) => (p.style === 'stalks' ? 1 : p.style === 'rim' ? 5 : p.style === 'under' || p.style === 'rows' ? 4 : p.style === 'arc' ? 7 : 8)},
      z: {
        label: 'z (fore–aft)',
        k: 'z',
        b: [-1, 1],
        x: [-4, 4],
        d: (F, p) => {
          const a = F.anchors[p.style === 'cluster' ? 'cluster' : 'collar'] || F.anchors.eyes;
          return a ? a.z : p.style === 'rim' || p.style === 'rows' ? F.zf : p.style === 'under' ? F.zf - F.H.l * 0.1 : F.zh;
        }
      },
      R: {
        label: 'ring radius',
        k: 'len',
        b: [0.05, 1],
        x: [0.02, 2],
        d: (F, p) => {
          const a = F.anchors[p.style === 'cluster' ? 'cluster' : 'collar'] || F.anchors.eyes;
          return a ? a.R : F.Rmax;
        }
      },
      r: {
        label: 'radius',
        k: 'len',
        b: [0.004, 0.2],
        x: [0.002, 0.5],
        d: (F, p) => {
          if (p.style === 'arc') return F.H ? F.H.l * 0.35 : F.Rmax * 0.3;
          const a = F.anchors[p.style === 'cluster' ? 'cluster' : 'collar'];
          return a ? a.r : F.Rmax * 0.05;
        }
      },
      y: {
        label: 'y (up)',
        k: 'len',
        b: [-0.5, 0.8],
        x: [-1, 2],
        d: (F, p) =>
          F.anchors.cluster ? F.anchors.cluster.y : F.H ? (F.hy || 0) + (p.style === 'crown' ? -F.ht * 0.3 : p.style === 'under' ? -F.ht * 0.6 : F.ht) : 0
      },
      sy: {label: 'squash', k: 'k', b: [0.6, 1], x: [0.3, 1.4], d: F => (F.anchors.collar ? F.anchors.collar.sy : 1)},
      y0: {label: 'height', k: 'k', b: [-0.1, 1], x: [-1, 2], d: F => (F.anchors.collar ? F.anchors.collar.y0 : 0)},
      pred: {label: 'forward-facing', k: 'b', d: false},
      at: {label: 'the eyes, each', k: 'l', d: null}, // a ring's eyes put by hand (v11.507): each its angle round the head (°, 0 the top, + toward +x), its z and its size
      // the hingeshell styles (the head box): x the lateral spread (mirrored), len the stalk, size the eye, tilt forward and splay outward in degrees, sweep how far back the rim's outer eyes sit, snap: y follows the surface (armour included)
      x: {
        label: 'x (out)',
        k: 'len',
        b: [0, 0.3],
        x: [0, 1],
        d: (F, p) =>
          F.H ? (p.style === 'stalks' ? F.H.w * 0.34 : p.style === 'rim' ? F.H.w * 0.45 : p.style === 'crown' ? F.H.w * 0.52 : p.style === 'arc' ? F.H.w * 0.44 : F.H.w * 0.4) : 0
      },
      len: {label: 'length', k: 'len', b: [0.02, 0.3], x: [0.005, 1], d: (F, p) => (F.H ? F.H.h * (p.style === 'crown' ? 0.9 : 0.7) : 0.2)},
      size: {
        label: 'eye size', by: {ring: 'forward eyes\' size'},
        k: 'len',
        b: [0.002, 0.08],
        x: [0.002, 0.3],
        d: (F, p) => (p.style === 'ring' ? p.R * 0.13 : F.H ? F.H.h * (p.style === 'stalks' ? 0.13 : p.style === 'crown' ? 0.12 : 0.09) : 0.03) // half of what they were (v11.480)
      },
      tilt: {label: 'tilt forward', unit: '°', k: 'k', b: [-30, 80], x: [-90, 90], d: (F, p) => (p.style === 'crown' ? 11.3 : 8.5)},
      splay: {label: 'splay out', unit: '°', k: 'k', b: [0, 70], x: [-30, 90], d: 35},
      sweep: {label: 'sweep back', k: 'k', b: [0, 1], x: [-1, 2], d: 0.5},
      arc: {label: 'arc', unit: '°', k: 'k', b: [20, 90], x: [5, 180], d: 60},
      snap: {label: 'snap to the body', k: 'b', d: true},
      f: {label: 'round', unit: '°', k: 'k', b: [60, 110], x: [0, 180], d: 88}, // the plated body's (v11.511): degrees round from its back
      df: {label: 'step round', unit: '°', k: 'k', b: [-10, 20], x: [-60, 60], d: 4},
      drop: {label: 'drop at the ends', k: 'len', b: [0, 0.3], x: [-1, 1], d: F => (F.H ? F.H.h * 0.15 : 0)},
      // v11.25: stalks that rise on the tell (the trap: rise m, their own mesh), the stalk's thickness over the eye and its colour;
      // arc: n eyes on an arc round the head's rim (the scuttle, the tread) — x and r its half-axes, sweep the half-angle in degrees;
      // rows: rows of n across the face (the hook's eight in two rows, the picker's pair), dy/dz between rows, size2 the lower row's
      rise: {label: 'rise on the tell', k: 'len', b: [0, 0.2], x: [0, 1], d: 0},
      thick: {label: 'stalk thickness', k: 'k', b: [0.6, 1], x: [0.05, 1.5], d: 0.85}, // of the eye's: the eye is the stalk's end (v11.480; a ball twice as wide on it before)
      sc: {label: 'stalk colour', k: 's', opts: ['joint', 'top', 'eye'], d: 'joint'},
      rows: {label: 'rows', k: 'n', b: [1, 2], x: [1, 4], d: (F, p) => (p.style === 'rows' ? 2 : 1)},
      dy: {label: 'row drop', k: 'len', b: [-0.1, 0], x: [-0.5, 0.5], d: F => -(F.H ? F.H.h * 0.33 : 0.1)},
      dz: {label: 'spacing', k: 'len', b: [-0.05, 0.06], x: [-0.5, 0.5], d: 0},
      // valve (v11.70.1: it had no controls): two pairs on the valves' faces — vs/vs2 the front and back eye, vx out across the valve (of its width), vy up, vf/vb along it (of its length); the valves part builds them
      vs: {label: 'front eye size', k: 'len', b: [0.008, 0.04], x: [0.002, 0.1], d: F => F.h0 * 0.08},
      vs2: {label: 'back eye size', k: 'len', b: [0.006, 0.04], x: [0.002, 0.1], d: F => F.h0 * 0.06},
      vx: {label: 'out', unit: '×valve', k: 'k', b: [0.3, 0.5], x: [0, 0.6], d: 0.47},
      vy: {label: 'y (up)', k: 'len', b: [-0.02, 0.03], x: [-0.1, 0.1], d: F => F.h0 * 0.06},
      vf: {label: 'front eye', unit: '×valve', k: 'k', b: [0, 0.5], x: [-0.5, 0.5], d: 0.3},
      vb: {label: 'back eye', unit: '×valve', k: 'k', b: [0, 0.4], x: [-0.5, 0.5], d: 0.1},
      size2: {label: 'lower row size', by: {ring: 'ring eyes\' size'}, k: 'len', b: [0.002, 0.08], x: [0.001, 0.3], d: (F, p) => (p.style === 'ring' ? p.R * 0.05 : F.H ? F.H.h * 0.06 : 0.02)}
    },
    build: (ctx, p) => {
      const P = ctx.P,
        pal = ctx.pal,
        F = ctx.F,
        st = p.style;
      if (ctx.far) return {}; // too small to be seen from where the far bake is
      if (st === 'side' || st === 'front') {platedEyes(ctx, p); return {};}
      // every eye is parts.js eye(), put about where it belongs and set into the skin there once the body is whole (eyesIn, v11.480)
      const at = (x, y, z, dx, dy, dz, r, f) => eye(P, ctx, x, y, z, dx, dy, dz, r, f);
      if (st === 'collar') for (let i = 0; i < p.n; i++) {const a = ((i + 0.5) / p.n) * TAU, c = Math.cos(a), v = Math.sin(a); at(c * p.R, (p.y0 || 0) + v * p.R * (p.sy || 1), p.z, c, v * (p.sy || 1), 0.3, p.r);}
      else if (st === 'brow') for (let i = 0; i < p.n; i++) {const a = p.n > 1 ? lerp(-p.arc, p.arc, i / (p.n - 1)) * DEG : 0, c = Math.cos(a), v = Math.sin(a), q = Math.abs(p.n > 1 ? (2 * i) / (p.n - 1) - 1 : 0); at(v * p.R, (p.y0 || 0) + c * p.R * p.sy, p.z - q * p.R * 0.3, v, c * p.sy, 0.5, p.r * (1 - 0.1 * q));} // the outer ones further back and a little smaller
      else if (st === 'cluster') { // a predator's, over the mouth and forward: a pair, one above, two more between for five; in the mantle itself (on a knuckle of its own to v11.478)
        const R = p.R, y = p.y, z = p.z + R * 0.1;
        for (const sx of [1, -1]) at(sx * R * 1.1, y + R * 0.2, z, sx * 0.8, 0.3, 0.45, p.r, 'big');
        at(0, y + R * 0.7, z, 0, 0.8, 0.4, p.r * 0.6);
        if (p.n > 3) for (const sx of [1, -1]) at(sx * R * 0.6, y + R * 0.65, z, sx * 0.5, 0.7, 0.4, p.r * 0.5);
      } else if (st === 'ring' && p.at) for (const e of p.at) {const a = e[0] * DEG, R = F.rAt(e[1]); at(Math.sin(a) * R, Math.cos(a) * R, e[1], Math.sin(a), Math.cos(a), 0.1, e[2]);}
      else if (st === 'ring') { // six round the head; a hunter's pair ahead of them, on the sides and turned forward (on lobes of flesh to v11.478)
        for (let i = 0; i < 6; i++) {const a = ((i + 0.5) / 6) * TAU; at(Math.cos(a) * p.R, Math.sin(a) * p.R, p.z, Math.cos(a), Math.sin(a), 0.1, p.size2);}
        if (p.pred) for (const sx of [1, -1]) at(sx * p.R * 0.9, p.R * 0.18, Math.min(p.z + p.R * 0.32, F.nose - p.size * 1.5), sx, 0.2, 0.35, p.size, 'big');
      } else {
        // the hingeshell styles: placed at (x, y, z) on the body, snapped to its surface (the armour on top of it) unless told not to
        const H = F.H,
          z = p.z,
          sz = p.size,
          top = (x, zz) => {
            if (!p.snap || !ctx.top) return p.y;
            const y = ctx.top(x, zz);
            return y === null ? p.y : y;
          },
          bot = (x, zz) => {
            if (!p.snap || !ctx.bottom) return p.y;
            const y = ctx.bottom(x, zz);
            return y === null ? p.y : y;
          };
        if (st === 'stalks') {
          const n = Math.max(1, Math.round(p.n)),
            SP = p.rise > 0 ? [] : P, // rising stalks get their own mesh, lifted on the tell
            scol = p.sc === 'top' ? pal.top : p.sc === 'eye' ? pal.eye : pal.joint;
          for (let k = 0; k < n; k++) {
            const zz = z - k * p.len * 0.6;
            for (const sx of [1, -1])
              stalkEye(
                SP,
                ctx,
                sx * p.x,
                top(sx * p.x, zz),
                zz,
                V3(sx * Math.tan(p.splay * DEG), 1, Math.tan(p.tilt * DEG)),
                p.len * (1 - 0.12 * k),
                sz * p.thick,
                sz,
                scol
              );
          }
          if (p.rise > 0) {
            const m = new THREE.Mesh(merge(SP), ctx.mat);
            ctx.bf.add(m);
            ctx.eyeStyle = st;
            return {
              anim: (t, spd, st2) => {
                m.position.y = p.rise * (st2.tell || 0);
              }
            };
          }
        } else if (st === 'arc') {
          // an arc of n on the head's rim: half-axes x (across) and r (fore–aft) about z, from -sweep to +sweep, the middle one forward
          const n = Math.max(2, Math.round(p.n)),
            sw = p.arc * DEG;
          for (let i = 0; i < n; i++) {
            const a = -sw + (i * 2 * sw) / (n - 1),
              x = Math.sin(a) * p.x,
              zz = z + Math.cos(a) * p.r;
            at(x, H ? Math.min(top(x, zz), (F.hy || 0) + F.ht - sz * 1.6) : top(x, zz), zz, Math.sin(a), 0.1, Math.cos(a), sz); // on the head's face, under its upper edge
          }
        } else if (st === 'rows') {
          const n = Math.max(1, Math.round(p.n)),
            rows = Math.max(1, Math.round(p.rows));
          for (let r = 0; r < rows; r++)
            for (let i = 0; i < n; i++) {
              const u = n > 1 ? i / (n - 1) - 0.5 : 0,
                x = u * 2 * p.x,
                zz = z + r * p.dz,
                s = r ? p.size2 : sz;
              at(x, Math.min(p.snap ? top(x, zz) : p.y, H ? (F.hy || 0) + F.ht - s * 1.6 : Infinity) + r * p.dy, zz, u * 0.3, 0, 1, s); // on the face, under its upper edge
            }
        } else if (st === 'rim') {
          const n = Math.max(2, Math.round(p.n)),
            m = ctx.spec.parts.find(q => q.kind === 'mouth' && q.where === 'front'),
            full = m && m.y + m.R * 1.1 > (F.hy || 0) + F.ht - sz * 2.7; // a mouth that takes the face to its top (the ram's): the row is on the top then, along its edge
          for (let i = 0; i < n; i++) {
            const u = i / (n - 1) - 0.5,
              x = u * 2 * p.x,
              zz = z - Math.abs(u) * p.sweep * H.l;
            if (full) at(x, top(x, zz), zz - sz * 1.5, u * 0.5, 1, 0.2, sz);
            else at(x, top(x, zz) - sz * 1.6, zz, u * 1.2, 0, 1, sz);
          }
        } else if (st === 'crown') {
          stalkEye(P, ctx, 0, top(0, z), z, V3(0, 1, Math.tan(p.tilt * DEG)), p.len, sz * 0.8, sz, pal.joint);
          for (const sx of [1, -1]) at(sx * p.x, p.y, z + H.l * 0.2, sx, 0.15, 0.3, sz * 0.6);
        } else if (st === 'under') {
          const n = Math.max(2, Math.round(p.n));
          for (let i = 0; i < n; i++) {
            const u = i / (n - 1) - 0.5,
              x = u * 2 * p.x;
            at(x, bot(x, z), z, 0, -1, 0.15, sz);
          }
        }
        ctx.eyeStyle = st;
        ctx.eyeP = p;
      }
      return {};
    }
  },
  mouth: {
    reg:{
      beak:{clades:['ringmouths'],params:['z','y','R']},
      blades:{clades:['ringmouths'],params:['z','y','R']}, // v11.506: six blades round a small mouth in the snout's own end, their points nearly shut
      tentacles:{clades:['slowbloods'],params:['z','r','len','n','w','segs','idle','tell','kk','pulse','edge','sieve']},
      hole:{clades:['slowbloods'],params:['z','r','len','edge','sieve']}, // v11.256: the petals' cap and mouth alone — the petals then appendages (limb), placed one by one or in a ring; sieve (v11.257): the hoop's, held open by its petals
      wedges:{clades:['slowbloods'],cores:['longback'],params:['z','r','len','n','idle','tell','kk','pulse','edge']}, // v11.507 (longback.js): the head's own ridges drawn on to a point, shut without a line
      plates:{clades:['hingeshells'],params:['where','z','y','R','plen','dip','feed','fn','flen','snap']},
      rasp:{clades:['ringmouths'],params:['z','y','R','h']},
      peck:{clades:['hingeshells'],params:['z','y','len','r','dip','pk','wob']},
      slit:{clades:['hingeshells'],params:['z','y','R','h']}
    },
    cost: 3,
    params: {
      z: {label: 'z (fore–aft)', k: 'z', b: [-0.2, 1.2], x: [-4, 4], d: (F, p) => (F.anchors.mouth ? F.anchors.mouth.z : p.where === 'under' ? F.zh - F.H.l * 0.2 : F.zf)},
      // y, R (v11.70): a mouth anchor without them (the slowbloods': z, r, len, n, w) gives the axis and the ring's radius — a slit on a lathe built NaN
      y: {
        label: 'y (up)',
        k: 'len',
        b: [-0.5, 0.5],
        x: [-1, 1],
        d: (F, p) => (F.anchors.mouth ? F.anchors.mouth.y || 0 : (F.hy || 0) + (p.where === 'under' ? -F.ht * 1.05 : p.where === 'probe' ? -F.ht * 0.35 : -F.ht * 0.15))
      },
      R: {
        label: 'mouth radius',
        k: 'len',
        b: [0.01, 0.3],
        x: [0.005, 0.6],
        d: (F, p) => (F.anchors.mouth ? F.anchors.mouth.R || F.anchors.mouth.r : F.H.w * (p.where === 'under' ? 0.3 : p.where === 'probe' ? 0.16 : 0.26))
      },
      // v11.25 — rasp (the shelled grazer's disc under the front: R across, h thick); peck (the picker's proboscis: a rod from
      // (0,y,z) reaching len forward and dip down, pecking pk on the strike with a wob idle)
      h: {label: 'thickness', k: 'len', b: [0.02, 0.2], x: [0.005, 0.6], d: F => F.Rmax * 0.12},
      dip: {label: 'dip', k: 'k', b: [0, 1], x: [-1, 2], d: 0.45},
      pk: {label: 'peck', k: 'k', b: [0.3, 1.5], x: [0, 3], d: 0.9},
      wob: {label: 'wobble', k: 'k', b: [0, 0.15], x: [0, 0.5], d: 0.05},
      where: {label: 'faces', k: 's', opts: ['under', 'front', 'probe'], d: 'front'},
      // the hingeshell plate ring: where it faces, z along the body (snap: an under mouth sits on the belly, a front mouth on the face), plen the probe, and the mouth parts around it
      plen: {label: 'probe length', k: 'len', b: [0.02, 0.55], x: [0.01, 1], d: F => (F.H ? F.H.l * 0.55 : 0.3)},
      feed: {label: 'mouth parts', k: 's', opts: ['none', 'mandibles', 'palps', 'feelers'], d: 'none'},
      fn: {label: 'their count', k: 'n', b: [2, 6], x: [1, 10], d: 4},
      flen: {label: 'their length', k: 'len', b: [0.02, 0.3], x: [0.005, 1], d: F => (F.H ? F.H.l * 0.5 : 0.2)},
      snap: {label: 'snap to the body', k: 'b', d: true},
      // tentacles (mouthArms): r the ring, len the reach, n, w the width, segs; how they open: idle (a permanent gape), tell (the cock), k (the strike's share), pulse (the player's bite opens them)
      r: {label: 'radius', k: 'len', b: [0.02, 0.5], x: [0.01, 1.6], d: F => (F.anchors.mouth ? F.anchors.mouth.r : 0.2)},
      len: {label: 'length', k: 'len', b: [0.05, 1.2], x: [0.02, 3], d: F => (F.anchors.mouth ? F.anchors.mouth.len : 0.5)},
      n: {label: 'count', k: 'n', b: [4, 8], x: [3, 12], d: 6},
      w: {label: 'width', k: 'len', b: [0.01, 0.3], x: [0.005, 0.7], d: F => (F.anchors.mouth ? F.anchors.mouth.w : 0.1)},
      segs: {label: 'segments', k: 'n', b: [1, 3], x: [1, 5], d: 2},
      idle: {label: 'gape', k: 'k', b: [0, 0.3], x: [0, 0.7], d: 0},
      tell: {label: 'cock', k: 'k', b: [0, 0.3], x: [0, 1], d: 0},
      kk: {label: 'strike share', k: 'k', b: [0, 1], x: [0, 1.5], d: 1},
      pulse: {label: 'opens on the bite', k: 'b', d: false},
      sieve: {label: 'a sieve when open', k: 'b', d: false}, // v11.227 (CLADES, The radiation): the petals' plate rows grown into fringes — the ring held open is a hoop that sieves the water (the hoop; derive's filter)
      edge: {label: 'inner edge', k: 's', opts: ['hold', 'cut', 'point', 'crush'], d: 'hold'} // the petals' inner edges (COMBAT.md §2, v11.54): hold (a clamp that swallows or lets go), cut (tears a piece out with a thrash), point (a needle jaw: skewers), crush (the crusher's plate jaw: shell and plate)
    },
    build: (ctx, p) => {
      const P = ctx.P,
        pal = ctx.pal,
        F = ctx.F,
        st = p.style;
      if (st === 'beak') {
        ringMouth(P, pal, p.y, p.z, p.R);
        return {};
      }
      if (st === 'blades') {
        bladeMouth(P, pal, p.y, p.z, p.R, !!ctx.far);
        return {thin: true}; // thin: nothing stands on it (seatRun)
      }
      if (st === 'rasp') {
        P.push(part(G.cyl(p.R, p.R, p.h, 8), 0, p.y, p.z, pal.mouth || pal.band || pal.belly));
        return {};
      }
      if (st === 'slit') {
        // the smallest mouth: one dark box (the forage: a school of flickers cannot afford a plate ring each)
        P.push(part(G.box(p.R * 2, p.h, p.R), 0, p.y, p.z, pal.mouth || pal.gut || pal.joint || pal.top));
        return {};
      }
      if (st === 'peck') {
        if (F.plates) return platedPeck(ctx, p);
        const d = V3(0, -p.dip, 1).normalize(),
          L = p.len,
          m = new THREE.Mesh(
            merge([
              part(G.cyl(p.r * 0.55, p.r, L, 5), (d.x * L) / 2, (d.y * L) / 2, (d.z * L) / 2, pal.top, {dir: d}),
              part(G.sph(p.r * 0.73, 5, 4), d.x * L, d.y * L, d.z * L, pal.joint)
            ]),
            ctx.mat
          );
        m.position.set(0, p.y, p.z);
        m.userData.root = true;
        ctx.bf.add(m);
        return {
          anim: (t, spd, st2) => {
            m.rotation.x = p.pk * (st2.strike || 0) + p.wob * Math.sin(t * 0.7);
          },
          reach: L
        };
      }
      if (st === 'plates' && F.plates) return platedMouth(ctx, p);
      if (st === 'plates') {
        const H = F.H,
          R = p.R,
          down = p.where === 'under';
        let y = p.y,
          z = p.z;
        if (p.snap && ctx.bottom && down) {
          const b = ctx.bottom(0, z);
          if (b !== null) y = b - F.hAt(z) * 0.05;
        }
        if (p.snap && !down) z = F.nose;
        if (down) {
          mouthRing(P, pal, y, z, R);
          feedParts(P, pal, y, z, R, true, p.feed, p.fn, p.flen);
        } else if (p.where === 'front') {
          mouthRing(P, pal, y, z, R, true);
          feedParts(P, pal, y, z, R, false, p.feed, p.fn, p.flen);
        } else {
          const pl = p.plen;
          P.push(part(G.cyl(R * 0.75, R, pl, 6), 0, y, z + pl * 0.5, pal.top, {r: [HPI, 0, 0]}));
          mouthRing(P, pal, y, z + pl, R, true);
          feedParts(P, pal, y, z + pl, R, false, p.feed, p.fn, p.flen);
        }
        return {reach: p.where === 'probe' ? p.plen : 0};
      }
      if (st === 'wedges') return lkMouth(ctx, p);
      if (st === 'hole') {
        mouthCap(ctx.bf, pal, p.z, p.r, p.len);
        return {filter: p.sieve ? Math.PI * Math.pow(p.r + p.len * 0.8, 2) * 0.5 : 0}; // the petals' mass is theirs (the limb's); the hoop's sieve the mouth's, as the petals' ring had it
      }
      const snout = mouthArms(ctx.g, pal, p.z, p.r, p.len, p.n, p.w, p.segs, ctx.bf),
        idle = p.idle || 0,
        tk = p.tell || 0,
        kk = p.kk;
      snout.rig.ride = true;
      return {
        rig: snout.rig,
        anim: (t, spd, st) => {
          snout.open(idle + tk * (st.tell || 0) + kk * Math.max(st.strike || 0, p.pulse ? st.pulse || 0 : 0), t);
        },
        mass: p.n * p.len * p.w * p.w * 0.5,
        filter: p.sieve ? Math.PI * Math.pow(p.r + p.len * 0.8, 2) * 0.5 : 0 // v11.227: the hoop the ring opens to, its fringes half of it (a sieve's area, as the combs' and the net's)
      };
    }
  },
  // the ring of arms: the ringmouths' (jet, cone, withdraw, hold, and since v11.25 the crawlers' flat rings — crawl, raise — and
  // the deep line's webbed net) and the drifters' (hang: the bell's stinging ring; lines: the float's fishing lines). plan: the ring
  // differentiated (PLANS); phase in steps of 1/n round the ring (0.5 is a half step, armRing's own default). Flat rings (crawl,
  // raise) lie on the floor round y: z0 is where an arm starts along its axis, y0 its height, sw the sideways sweep of the pose.
  arms: {
    reg:{
      jet:{clades:['ringmouths'],params:['each','n','z','R','len','w','segs','curve','ks','damp','cosMax','plan','phase','taper','col','shade']},
      cone:{clades:['ringmouths'],params:['each','n','z','R','len','w','segs','curve','ks','damp','cosMax','plan','phase','taper','h','col','cut','hooks','shade','s0','s1','a0','a1','k0','k1']},
      withdraw:{clades:['ringmouths'],cores:['coilbody','keeled'],params:['each','n','z','R','len','w','segs','curve','ks','damp','cosMax','plan','phase','taper','h','col','cut','hooks','shade','s0','a0','draw']},
      hold:{clades:['ringmouths'],off:true,params:['n','z','R','len','w','segs','curve','ks','damp','cosMax','plan','phase','taper','col','shade','s0','a0']}, // off (v11.70.1, the person): worn by no species; kept, offered to no one
      crawl:{clades:['ringmouths'],params:['each','n','len','w','segs','ks','damp','cosMax','plan','phase','z0','y0','taper','h','col','shade','s0','s1','a0','a1','k0','k1','sw']},
      raise:{clades:['ringmouths'],params:['each','n','len','w','segs','ks','damp','cosMax','plan','phase','z0','y0','taper','h','col','shade','s0','a0','wob','wf','f0','sw']},
      net:{clades:['ringmouths'],params:['each','n','z','R','len','w','segs','curve','ks','damp','cosMax','plan','phase','taper','col','shade','soft','web','wsp','sieve','s0','s1','a0','wob','wf','f0','jet']},
      catch:{clades:['ringmouths'],params:['z','R','side','len','hand','w','ks','damp','cosMax','col']}, // v11.506: a pair with an elbow and a clasp (arms.js CATCH)
      hang:{clades:['drifters'],params:['n','R','len','w','segs','ks','damp','cosMax','phase','y0','taper','col','soft','a0','pm']},
      lines:{clades:['drifters'],params:['n','R','len','w','segs','ks','damp','cosMax','phase','y0','taper','col','soft','lean','toff']}
    },
    cost: 4,
    req: true,
    params: {
      n: {label: 'count', k: 'n', b: [4, 24], x: [2, 32], d: (F, p) => (p.style === 'crawl' ? 6 : p.style === 'raise' ? 4 : 8)},
      z: {label: 'z (fore–aft)', k: 'z', b: [-0.5, 1.5], x: [-4, 4], d: F => (F.anchors.ring ? F.anchors.ring.z : 0)},
      R: {label: 'ring radius', k: 'len', b: [0.05, 1], x: [0.02, 3], d: F => (F.anchors.ring ? F.anchors.ring.R : F.Rmax * 0.6)},
      len: {label: 'length', k: 'len', b: [0.3, 8], x: [0.1, 14], d: (F, p) => F.L * (p.style === 'lines' ? 7 : 0.8)},
      side: {label: 'where they leave it', unit: '°', k: 'k', b: [60, 150], x: [20, 175], d: 125}, // round from the top, the pair's two sides
      hand: {label: 'clasp', k: 'len', b: [0.05, 1], x: [0.02, 3], d: (F, p) => p.len * 0.24},
      w: {label: 'width', k: 'len', b: [0.005, 0.5], x: [0.002, 1], d: (F, p) => F.Rmax * (p.style === 'catch' ? 0.446 : 0.35)},
      segs: {label: 'segments', k: 'n', b: [2, 16], x: [2, 20], d: (F, p) => (p.style === 'lines' ? 14 : 4)},
      curve: {label: 'curve', k: 'k', b: [0, 0.25], x: [-0.1, 0.4], d: 0.02},
      ks: {label: 'stiffness', k: 'k', b: [8, 90], x: [3, 150], d: 55},
      damp: {label: 'damping', k: 'k', b: [4, 12], x: [2, 20], d: 9},
      cosMax: {label: 'joint limit', k: 'k', b: [0.2, 0.9], x: [0.05, 1], d: 0.55},
      // the arms as pieces (v11.261; CREATOR.md Seventeenth round): an entry an arm — {phi (round the ring; 0 the top, + toward −x), len and w (× the
      // ring's), sp (its spread past the pose's), R (× the ring's) and z (ahead of it: where that arm's root is, v11.511), pin (it swings about its own root), hand (how long the hand it ends in is, in place of a claw), bone (the shell's colour), work and shut ([sp, curl]: as it feeds, and drawn in), and its own segs, curve, ws (each segment's width, root first) where it has them; mirror: and
      // its twin at −phi}, in the ring's order. Where given it is the plan (n then its count, armsPlan); none: the plan by its name
      each: {label: 'the arms, each', k: 'l', d: null},
      plan: {label: 'plan', k: 's', opts: ['242', 'equal', 'fan', 'crawl', 'raise'], d: (F, p) => (p.style === 'crawl' ? 'crawl' : p.style === 'raise' ? 'raise' : F.anchors.collar ? '242' : 'equal')},
      phase: {label: 'phase (steps)', k: 'k', b: [0, 1], x: [-2, 2], d: 0.5},
      z0: {label: 'first z', k: 'len', b: [0, 0.6], x: [-1, 1], d: 0},
      y0: {label: 'lift', k: 'len', b: [-0.3, 0.3], x: [-2, 2], d: F => (F.anchors.ring && F.anchors.ring.y0 !== undefined ? F.anchors.ring.y0 : 0)},
      taper: {label: 'taper', k: 'k', b: [0.6, 0.98], x: [0.3, 1], d: (F, p) => (p.style === 'lines' ? 0.97 : p.style === 'hang' ? 0.9 : 0.76)},
      h: {label: 'box height', k: 'k', b: [0.5, 1.5], x: [0.2, 3], d: 1},
      col: {label: 'colour', k: 's', opts: ['arm', 'top', 'belly', 'flesh', 'web'], d: 'arm'},
      cut: {label: 'section', k: 's', opts: ['square', 'flat'], d: 'square'}, // v11.511: flat, an arm with muscle on it, flat on its inner face and ending in a claw (creatures_builders.js armPiece); an arm's own hooks in its entry
      hooks: {label: 'hooks an arm', k: 'n', b: [0, 5], x: [0, 9], d: 0}, // the flat ones': on the inner face, over the outer half
      draw: {label: 'draws back', k: 'len', b: [0, 1], x: [0, 3], d: 0.9}, // the withdraw's: how far the body goes back into its shell
      shade: {label: 'countershaded', k: 'b', d: false},
      soft: {label: 'soft (no contact)', k: 'b', d: (F, p) => p.style === 'net' || p.style === 'hang' || p.style === 'lines'},
      web: {label: 'webbed', k: 'b', d: (F, p) => p.style === 'net'},
      wsp: {label: 'web spread', k: 'k', b: [0.4, 0.9], x: [0, 1.5], d: 0.8},
      sieve: {label: 'the web sieves', k: 'b', d: false}, // v11.85 (PLANKTON §11): a webbed net held open as a funnel is a filter feeder's sieve (the veil); off it is a net for catching in the dark (the pall)
      sw: {label: 'sweep', k: 'k', b: [0, 0.4], x: [0, 1], d: 0.15},
      // the pose: jet (the jetters: spread by speed, closed on the jet), cone (great/ortho: closing from s0 to s1 over the speed band
      // k0..k1), withdraw (the coilshell: pulled in when st.withdrawn), hold (a fixed spread), crawl (flat: s0/a0 at rest to s1/a1 over
      // the band), raise (held up: s0 with a slow wob), net (s0 with a wob, s1 on the jet), hang (0 spread, a0 sway, half the bell's
      // beat), lines (streamed against the water: lean per m/s, toff a phase offset)
      s0: {label: 'spread', k: 'k', b: [-0.4, 0.9], x: [-0.6, 1.5], d: (F, p) => (p.style === 'raise' ? 0.8 : p.style === 'net' ? 0.8 : p.style === 'crawl' ? 0 : 0.3)},
      s1: {label: 'spread, fast', k: 'k', b: [-0.4, 0.9], x: [-0.6, 1.5], d: (F, p) => (p.style === 'net' ? 0.15 : p.style === 'crawl' ? 0.5 : 0.1)},
      a0: {label: 'curl', k: 'k', b: [0, 0.2], x: [0, 0.5], d: (F, p) => (p.style === 'raise' ? 0.2 : p.style === 'net' ? 0.05 : p.style === 'hang' ? 0.08 : p.style === 'crawl' ? 0.04 : 0.1)},
      a1: {label: 'curl, fast', k: 'k', b: [0, 0.2], x: [0, 0.5], d: (F, p) => (p.style === 'crawl' ? 0 : 0.1)},
      k0: {label: 'from speed', k: 'k', b: [0.4, 1.4], x: [0, 3], d: (F, p) => (p.style === 'crawl' ? 1.2 : 0.6)},
      k1: {label: 'to speed', k: 'k', b: [1, 2], x: [0, 4], d: (F, p) => (p.style === 'crawl' ? 1.8 : 1.4)},
      wob: {label: 'wobble', k: 'k', b: [0, 0.15], x: [0, 0.5], d: (F, p) => (p.style === 'raise' ? 0.1 : 0.06)},
      wf: {label: 'wobble rate', k: 'k', b: [0.2, 1.2], x: [0.05, 3], d: (F, p) => (p.style === 'raise' ? 0.9 : 0.5)},
      f0: {label: 'rate', k: 'k', b: [0.3, 1.2], x: [0.05, 3], d: (F, p) => (p.style === 'raise' ? 0.7 : 0.5)},
      pm: {label: 'beat share', k: 'k', b: [0.25, 1], x: [0.05, 2], d: 0.5},
      jet: {label: 'closes on the jet', k: 'b', d: true},
      lean: {label: 'lean per m/s', k: 'k', b: [1, 4], x: [0.2, 8], d: 2.6},
      toff: {label: 'phase offset', k: 'k', b: [0, 3], x: [0, 10], d: 0}
    },
    build: (ctx, p) => {
      if (p.style === 'catch') {
        const rig = catchArms(ctx.g, ctx.pal, palk(ctx.pal, p.col, 'arm', 'flesh', 'top'), {z: p.z, R: p.R, a: p.side * DEG, len: p.len, hand: p.hand, w: p.w, ks: p.ks, damp: p.damp, cosMax: p.cosMax, mat: ctx.mat, far: !!ctx.far}), jetK = easer(7), outK = easer(12), k = p.n === 1 ? 1 : 2; // k: a pair, or what it has left of one (combat.js armsLive writes it a count; no style of two has one to set)
        return {
          rig: rig,
          anim: (t, spd, st) => {catchPose(rig, Math.max(jetK(t, st.jet ? 1 : 0), smooth(1, 3.5, spd)), t * 0.9, outK(t, st.fed > 0 ? (st.fed--, 0) : Math.max(st.strike || 0, st.snap || 0, (st.tell || 0) * CATCH.cock)));},
          mass: k * (p.len * p.w * p.w * 0.55 + p.hand * p.hand * p.hand * 0.1),
          turn: 0.15 * k,
          thrust: k * p.len * p.w * 0.4,
          reach: p.len + p.hand
        };
      }
      const st0 = p.style,
        flat = st0 === 'crawl' || st0 === 'raise',
        down = st0 === 'hang' || st0 === 'lines',
        o = {ks: p.ks, damp: p.damp, cosMax: p.cosMax, mat: ctx.mat, taper: p.taper};
      const plan = armsPlan(p);
      if (plan) o.plan = plan;
      if (p.phase !== 0.5) o.phase = (p.phase * TAU) / Math.max(1, p.n);
      if (flat) o.flat = true;
      if (down) o.down = true;
      if (flat || down) {
        o.z0 = p.z0;
        o.y0 = p.y0;
      }
      if (p.h !== 1) o.h = p.h;
      if (p.shade) o.c2 = ctx.pal.belly;
      if (p.soft) o.soft = true;
      if (p.cut === 'flat') o.flatIn = {pal: ctx.pal, hooks: p.hooks, far: !!ctx.far};
      if (p.web) o.web = {c: palk(ctx.pal, 'web', 'belly', 'top'), spread: p.wsp};
      const col = palk(ctx.pal, p.col, 'arm', 'flesh', 'top'),
        rig = armRing(ctx.g, p.n, p.z, p.R, p.len, p.w, col, p.segs, p.curve, o),
        ck = ctx.clock(ctx.beat[0], ctx.beat[1]);
      if (st0 === 'lines') linePose(rig, 0, 0, 0, 0);
      else if (st0 !== 'jet') ringPose(rig, st0 === 'hang' ? 0 : p.s0, 0, 0, 0); // built as it is held when still: where its roots are then is where they stay (the seat, v11.478)
      let anim;
      if (st0 === 'jet') {
        const jetK = easer(7);
        anim = (t, spd, st) => {
          if (st.fly && (st.fly.on || st.fly.stand > 0.02)) {flyArms(rig, st.fly, t); return;} // v11.378: in the air or stood on the ground, not swimming
          const j = jetK(t, st.jet ? 1 : 0),
            k = Math.min(1, spd * 0.15);
          ringPose(rig, lerp(0.32 - 0.12 * k + 0.06 * Math.sin(t * 1.1), 0.05, j), lerp(0.09 + 0.11 * k, 0.06, j), ck(t, spd));
          rig.hold=j; // v11.93.2: closed on the jet, the ring is held — it goes with the body through the squeeze, as it closes (physics.js SIM.hold); open, it trails as before
        };
      } else if (st0 === 'cone')
        anim = (t, spd) => {
          const k = smooth(p.k0, p.k1, spd);
          ringPose(rig, lerp(p.s0, p.s1, k), lerp(p.a0, p.a1, k), ck(t, spd));
        };
      else if (st0 === 'withdraw' && plan && plan.some(e => e.shut)) { // v11.511: an arm with a place of its own when it is drawn in (at a threat too: st.soft) and one at its work
        const sh = easer(6), wk = easer(5), at = rig.chains.map((c, i) => {const e = plan[i] || {}, r = [c.sp0, c.curl]; return [r, e.work || r, e.shut || r];});
        anim = (t, spd, st, B) => {
          const k = sh(t, st.withdrawn || st.soft ? 1 : 0), w = wk(t, st.strike > 0.05 ? 1 : 0);
          B.soft.position.z = -p.draw * k;
          rig.zoff = B.soft.position.z;
          for (let i = 0; i < at.length; i++) {const a = at[i], c = rig.chains[i]; c.sp0 = lerp(lerp(a[0][0], a[1][0], w), a[2][0], k); c.curl = lerp(lerp(a[0][1], a[1][1], w), a[2][1], k);}
          ringPose(rig, p.s0, lerp(p.a0, 0.01, k), ck(t, spd));
        };
      } else if (st0 === 'withdraw')
        anim = (t, spd, st, B) => {
          const wd = !!st.withdrawn;
          B.soft.position.z = lerp(B.soft.position.z, wd ? -p.draw : 0, 0.12);
          rig.zoff = B.soft.position.z;
          ringPose(rig, wd ? -0.25 : p.s0, wd ? 0.02 : p.a0, ck(t, spd));
        };
      else if (st0 === 'crawl')
        anim = (t, spd) => {
          const k = smooth(p.k0, p.k1, spd);
          ringPose(rig, lerp(p.s0, p.s1, k), lerp(p.a0, p.a1, k), ck(t, spd), p.sw);
        };
      else if (st0 === 'raise') {
        const cw = ctx.clock(p.f0, 0);
        anim = t => {
          ringPose(rig, p.s0 + p.wob * Math.sin(t * p.wf), p.a0, cw(t, 0), p.sw);
        };
      } else if (st0 === 'net') {
        const cw = ctx.clock(p.f0, 0);
        anim = (t, spd, st) => {
          ringPose(rig, st.jet && p.jet ? p.s1 : p.s0 + p.wob * Math.sin(t * p.wf) - (p.s0 + 0.04) * (st.w0 || 0), p.a0, cw(t, 0)); // w0 (v11.497, straining.js): the net drawn shut, to be wiped at the beak
        };
      } else if (st0 === 'hang')
        anim = (t, spd, st, B) => {
          ringPose(rig, 0, p.a0, (B && B.ph !== undefined ? B.ph : ck(t, spd)) * p.pm);
        };
      else if (st0 === 'lines')
        anim = (t, spd, st) => {
          linePose(rig, st.lx || 0, st.lz || 0, p.lean / ctx.s, t + p.toff);
        };
      else
        anim = (t, spd) => {
          ringPose(rig, p.s0, p.a0, ck(t, spd));
        };
      const pl = plan,
        lk = pl ? pl.reduce((a, e) => a + (e.len || 1), 0) / pl.length : 1;
      return {
        rig: rig,
        anim: anim,
        mass: p.n * p.len * lk * p.w * p.w * (down ? 0.3 : 0.6),
        turn: down ? 0 : 0.3,
        thrust: down ? 0 : p.n * p.len * lk * p.w * (flat ? 0.6 : 0.4),
        legs: flat && st0 === 'crawl',
        reach: down ? 0 : p.len * lk,
        filter: p.web && p.sieve ? Math.PI * Math.pow(p.R + p.len * lk * p.wsp * 0.5, 2) : 0 // v11.85: the funnel's mouth — the ring's radius plus the arms' spread at the web's
      };
    }
  },
  shell: {
    reg:{
      coil:{clades:['ringmouths'],params:['n','R0','R1','cy','cz','k','carry','spines']},
      cone:{clades:['ringmouths'],params:['L','z0','y','r0','segs','turns']},
      wound:{clades:['ringmouths'],light:true,params:['L','z0','y','r0','r1','swell','segs','pitch','pitch1','ridge','lean','line','twist','cork','brow']}, // v11.511: a cone with one ridge wound round it (creatures_builders.js WOUND); light: it has a light form for the far bake
      keels:{clades:['ringmouths'],cores:['keeled'],light:true,params:['high','rim','bars']} // v11.511: three ribs of bone along the body, and a rim round the back of the head or none (creatures_builders.js KEEL)
    },
    cost: 5,
    params: {
      n: {label: 'chambers', k: 'n', b: [14, 30], x: [8, 48], d: 22},
      R0: {label: 'inner radius', k: 'len', b: [0.04, 0.2], x: [0.02, 0.5], d: 0.12},
      R1: {label: 'outer radius', k: 'len', b: [0.3, 1.4], x: [0.15, 3], d: 1.0},
      cy: {label: 'shell y', k: 'len', b: [0.2, 1], x: [-0.5, 2], d: 0.55},
      cz: {label: 'shell z', k: 'z', b: [-1.5, 0], x: [-4, 4], d: -1.0},
      k: {label: 'whorl', k: 'k', b: [0.3, 0.45], x: [0.2, 0.7], d: 0.36},
      carry: {label: 'carried', k: 's', opts: ['up', 'flat', 'vertical'], d: 'up'},
      spines: {label: 'spines', k: 'b', d: false},
      // cone (the ortho): L back from z0, r0 at the front, segs, helix turns
      L: {label: 'length', k: 'len', b: [3, 10], x: [1, 20], d: 7.5},
      z0: {label: 'first z', k: 'z', b: [1, 5], x: [-4, 8], d: 3.4},
      r0: {label: 'front radius', k: 'len', b: [0.3, 1], x: [0.1, 2], d: 0.62},
      segs: {label: 'segments', k: 'n', b: [5, 9], x: [3, 14], d: 7}, // wound: the corners of one turn
      // wound: the cone from r0 at its mouth to r1 at its point, swell how far its outline bulges behind the mouth and draws in before the point (0 straight); the ridge: how far it goes back in a
      // turn, at the mouth and at the point, how high it stands over the cone there (of the cone's radius), lean how much steeper it is behind than ahead (0 alike, 1 undercut), line how dark the seam under it
      // is; twist: how many corners the faces between two turns are wound; cork: how far the cone's own middle goes round with the ridge, of r0 (a horn's); brow: how far the rim stands forward at the top
      r1: {label: 'point radius', k: 'len', b: [0.01, 0.2], x: [0.005, 0.6], d: (F, p) => p.r0 * 0.1},
      swell: {label: 'swell', k: 'k', b: [0, 0.12], x: [-0.1, 0.2], d: 0.05},
      pitch: {label: 'turn length, at the mouth', k: 'len', b: [0.4, 2.5], x: [0.1, 6], d: (F, p) => p.L * 0.35},
      pitch1: {label: 'turn length, at the point', k: 'len', b: [0.15, 1.5], x: [0.05, 4], d: (F, p) => p.pitch * 0.42},
      ridge: {label: 'ridge height', k: 'k', b: [0.1, 0.5], x: [0, 0.9], d: 0.3},
      lean: {label: 'ridge lean', k: 'k', b: [0.4, 1], x: [0, 1], d: 0.95},
      line: {label: 'dark line', k: 'k', b: [0.4, 1], x: [0, 1], d: 1},
      twist: {label: 'faces twisted', k: 'n', b: [1, 4], x: [0, 8], d: 2},
      cork: {label: 'corkscrew', k: 'k', b: [0, 0.4], x: [0, 1], d: 0},
      brow: {label: 'rim forward at the top', k: 'len', b: [0, 0.2], x: [-0.5, 0.5], d: 0},
      high: {label: 'rib height', k: 'k', b: [0.7, 2], x: [0.3, 4], d: 1.15}, // keels
      rim: {label: 'rim', k: 'k', b: [0, 0.12], x: [0, 0.4], d: 0}, // keels: how far it stands out of the body, of the body's radius (0: none)
      bars: {label: 'barred', k: 'b', d: false},
      turns: {label: 'helix turns', k: 'k', b: [2, 5], x: [0, 12], d: 3.5},
      y: {label: 'y (up)', k: 'len', b: [-0.5, 1], x: [-3, 3], d: 0} // the cone's height off the body's axis (v11.254: on the ortho's axis it was; on another body it is dragged up onto the back)
    },
    build: (ctx, p) => {
      const pal = ctx.pal,
        S = [];
      if (p.style === 'coil') {
        const o = {n: p.n, R0: p.R0, R1: p.R1, cy: p.cy, cz: p.cz, k: p.k, spines: p.spines};
        if (p.carry === 'up') o.up = true;
        else if (p.carry === 'flat') o.flat = true;
        coilShell(S, pal, o);
        ctx.g.add(new THREE.Mesh(merge(S), MAT));
        let vol = 0;
        const b = Math.log(p.R1 / p.R0) / (1.75 * TAU);
        for (let i = 0; i <= p.n; i++) {
          const R = p.R0 * Math.exp((b * 1.75 * TAU * i) / p.n),
            rr = 0.08 * p.R1 + p.k * R;
          vol += (4 / 3) * Math.PI * rr * rr * rr * 0.55;
        }
        return {
          mass: vol * GRAMMAR.ringmouths.shell,
          area: p.R1 * p.R1 * 0.9,
          chambered: true,
          extent: [p.cz - p.R1 * 1.1, p.cz + p.R1 * 0.4],
          hit: [{a: [0, p.cy + 0.1, p.cz - 0.1], b: [0, p.cy + 0.55, p.cz - 0.1], r: p.R1 * 0.8}]
        };
      }
      if (p.style === 'keels') {
        const c = ctx.spec.core, K = KEEL, kz = c.L / K.L, kr = c.R / K.R;
        if (!ctx.fp) {keelBones(S, pal, p, c, !!ctx.far); ctx.g.add(new THREE.Mesh(merge(S), MAT));}
        let vol = p.rim > 0 ? TAU * c.R * 0.9 * c.R * p.rim * 0.05 * kz : 0;
        for (let i = 1; i < K.rib.length; i++) {const a = K.rib[i - 1], b = K.rib[i]; vol += 3 * (a[0] - b[0]) * kz * ((a[2] * a[3] + b[2] * b[3]) / 2) * kr * kr * 0.8;}
        return {mass: vol * GRAMMAR.ringmouths.shell, area: 3 * 0.022 * kr * p.high * 0.036 * kr, extent: [K.rib[K.rib.length - 1][0] * kz, K.rib[0][0] * kz]};
      }
      if (p.style === 'wound') {
        // a body that draws itself in leaves its shell where it is: the shell then is a mesh of its own (the coil's way); else it is the body's
        const own = ctx.spec && ctx.spec.parts.some(q => q.kind === 'arms' && q.style === 'withdraw');
        if (!ctx.fp) {
          woundShell(own ? S : ctx.P, pal, p, !!ctx.far);
          if (own) ctx.g.add(new THREE.Mesh(merge(S), MAT));
        }
        const W = woundForm(p), n = 16, at = u => p.z0 - p.L * u, cap = (a, b) => ({a: [0, p.y, at(b)], b: [0, p.y, at(a)], r: W.r(at((a + b) / 2)) * (1 + p.ridge * 0.5)});
        let vol = 0;
        for (let i = 0; i < n; i++) vol += Math.PI * Math.pow(W.r(at((i + 0.5) / n)), 2) * (p.L / n);
        return {
          mass: vol * 0.6 * GRAMMAR.ringmouths.shell,
          area: 0,
          chambered: true,
          streamline: 0.6,
          extent: [p.z0 - p.L, p.z0],
          hit: [cap(0, 0.45), cap(0.45, 0.95)]
        };
      }
      // the cone: cylinders tapering back from z0, the bands wound as a helix (buildOrtho)
      let z = p.z0,
        r = p.r0;
      const dz = p.L / p.segs,
        C = [];
      for (let i = 0; i < p.segs; i++) {
        const r2 = r * (1 - (i + 1) / p.segs) + 0.04;
        C.push(part(G.cyl(r, r2, dz, 8), 0, 0, z - dz / 2, [1, 1, 1], {r: [HPI, 0, 0]}));
        z -= dz;
        r = r2;
      }
      ctx.P.push(part(helix(merge(C), pal.shell, pal.band, p.z0 - p.L - 0.1, p.z0 + 0.1, p.turns), 0, p.y, 0, [1, 1, 1]));
      return {
        mass: ((Math.PI * p.r0 * p.r0 * p.L) / 3) * 0.6 * GRAMMAR.ringmouths.shell,
        area: 0,
        chambered: true,
        streamline: 0.6,
        extent: [p.z0 - p.L, p.z0],
        hit: [{a: [0, p.y, p.z0 - p.L], b: [0, p.y, p.z0], r: p.r0 * 0.8}]
      };
    }
  },
  ridge: {
    reg:{
      gladius:{clades:['ringmouths']}
    },
    cost: 1,
    params: {
      w: {label: 'width', k: 'len', b: [0.02, 0.15], x: [0.01, 0.6], d: F => (F.anchors.ridge ? F.anchors.ridge.w : F.Rmax * 0.2)},
      h: {label: 'height', k: 'len', b: [0.03, 0.3], x: [0.01, 0.8], d: F => (F.anchors.ridge ? F.anchors.ridge.h : F.Rmax * 0.25)},
      len: {label: 'length', k: 'len', b: [0.3, 1], x: [0.1, 1.2], d: F => (F.anchors.ridge ? F.anchors.ridge.len : F.L * 0.7)},
      y: {label: 'y (up)', k: 'len', b: [0.1, 0.6], x: [0, 2], d: F => (F.anchors.ridge ? F.anchors.ridge.y : F.Rmax * 0.9)},
      z: {label: 'z (fore–aft)', k: 'z', b: [-1, 0.2], x: [-4, 4], d: F => (F.anchors.ridge ? F.anchors.ridge.z : (F.nose + F.tail) / 2)}
    },
    build: (ctx, p) => {
      ctx.P.push(part(G.box(p.w, p.h, p.len), 0, p.y, p.z, palk(ctx.pal, 'ridge', 'web', 'top')));
      return {mass: p.w * p.h * p.len * 1.5, fins: ctx.fp ? [finPlate(p.w, p.h, p.len, [{p: [0, p.y, p.z]}])] : null}; // v11.262: a plate as any fin is
    }
  },
  skirt: {
    reg:{
      trio:{clades:['ringmouths']}
    },
    cost: 2,
    params: {
      z: {label: 'z (fore–aft)', k: 'z', b: [-1.2, -0.2], x: [-4, 4], d: F => (F.anchors.skirt ? F.anchors.skirt.z : F.tail + F.L * 0.3)},
      R: {label: 'ring radius', k: 'len', b: [0.1, 2], x: [0.05, 4], d: F => (F.anchors.skirt ? F.anchors.skirt.R : F.Rmax)},
      h: {label: 'height', k: 'len', b: [0.2, 2], x: [0.05, 4], d: F => (F.anchors.skirt ? F.anchors.skirt.h : F.Rmax * 1.3)},
      len: {label: 'length', k: 'len', b: [0.2, 2], x: [0.05, 4], d: F => (F.anchors.skirt ? F.anchors.skirt.len : F.L * 0.42)},
      f0: {label: 'rate', k: 'k', b: [0.5, 6], x: [0.2, 10], d: 4.5},
      f1: {label: 'rate gain', k: 'k', b: [0, 0.5], x: [0, 2], d: 0.15},
      amp: {label: 'amplitude', k: 'k', b: [0.1, 0.5], x: [0, 1], d: 0.35},
      k0: {label: 'from speed', k: 'k', b: [0.2, 1], x: [0, 1], d: 0.3},
      sk: {label: 'speed gain', k: 'k', b: [0, 0.4], x: [0, 1], d: 0.2}
    },
    build: (ctx, p) => {
      const lobes = skirtTrio(ctx.g, ctx.pal, p.z, p.R, p.h, p.len, ctx.F && ctx.F.rAt ? ctx.F.rAt(p.z) : 0),
        ckf = ctx.clock(p.f0, p.f1);
      return {
        anim: (t, spd) => {
          const fl = p.amp * Math.sin(ckf(t, spd)) * Math.min(1, p.k0 + spd * p.sk);
          for (let i = 0; i < 3; i++) lobes[i].rotation.x = fl * (i ? -0.6 : 1);
        },
        thrust: 3 * p.h * p.len * p.amp * Math.sqrt(p.f0 + p.f1) * 0.5,
        fins: ctx.fp ? [0, 1, 2].map(i => finPlate(p.R * 0.14, p.h, p.len, [{p: [0, p.R * 0.45 + p.h / 2, 0]}, {r: [0, 0, (i * TAU) / 3], p: [0, 0, p.z]}])) : null // v11.262: the lobes as plates (was turn 0.4 and their frontal area, by hand)
      };
    }
  },
  chevrons: {
    reg:{
      rows:{clades:['slowbloods']}
    },
    cost: 1,
    params: {
      z0: {label: 'first z', k: 'z', b: [0, 1], x: [-4, 4], d: F => F.anchors.chevrons.z0},
      z1: {label: 'last z', k: 'z', b: [-1.5, 0], x: [-4, 4], d: F => F.anchors.chevrons.z1},
      ds: {label: 'spacing', k: 'len', b: [0.05, 0.4], x: [0.02, 1.5], d: F => F.anchors.chevrons.ds},
      sz: {label: 'size', k: 'len', b: [0.01, 0.3], x: [0.005, 0.8], d: F => F.anchors.chevrons.sz}
    },
    build: (ctx, p) => {
      chevrons(ctx.P, ctx.pal, p.z0, p.z1, p.ds, ctx.F.rAt, p.sz);
      return {};
    }
  },
  spines: {
    reg:{
      row:{clades:['slowbloods']},
      thorns:{clades:['hingeshells'],was:'row'} // v11.70.1: a style is one clade's (the person, 21 Sep 2026: two clades' parts are genetically distinct however alike); the hingeshells' spines were the slowbloods' row, and still build as it for now — a first pass. was: a hingeshell spec that wears the old name keeps its numbers
    },
    cost: 2,
    params: {
      n: {label: 'count', k: 'n', b: [1, 9], x: [1, 16], d: 6},
      r: {label: 'radius', k: 'len', b: [0.01, 0.15], x: [0.005, 0.4], d: F => F.Rmax * 0.16},
      h: {label: 'height', k: 'len', b: [0.03, 0.9], x: [0.01, 2], d: F => F.Rmax * 0.9},
      z0: {label: 'first z', k: 'z', b: [0, 1.2], x: [-4, 4], d: F => (F.anchors.chevrons ? F.anchors.chevrons.z0 : F.z1 || F.tail)},
      dz: {label: 'spacing', k: 'len', b: [-0.5, 0.5], x: [-1.5, 1.5], d: F => F.Rmax * 0.6},
      y0: {label: 'base y', k: 'len', b: [-0.5, 1.2], x: [-3, 3], d: F => (F.hy || 0) + F.Rmax * 1.05},
      dy: {label: 'step up', k: 'k', b: [0, 0.05], x: [-0.2, 0.2], d: 0.02},
      x: {label: 'x (out)', k: 'len', b: [0, 0.4], x: [0, 1], d: 0},
      rx: {label: 'rake', unit: 'rad', k: 'k', b: [-1.6, 0], x: [-1.8, 0.5], d: -0.5},
      ry: {label: 'splay', unit: 'rad', k: 'k', b: [0, 0.4], x: [-1, 1], d: 0},
      col: {label: 'colour', k: 's', opts: ['top', 'joint', 'plate'], d: 'top'}
    },
    build: (ctx, p) => {
      const P = ctx.P,
        pal = ctx.pal,
        col = palk(pal, p.col, 'top');
      if (p.style !== 'thorns') // a row stands on the skin all the way down the back and grows smaller to the tail (v11.505: to v11.492 on a straight line from y0, the last of them out of the back or over it); y0 and dy only where there is no skin under it
        for (let i = 0; i < p.n; i++) {
          const z = p.z0 - i * p.dz, rb = ctx.F.rAt ? ctx.F.rAt(z) : 0, k = 1 - 0.45 * i / Math.max(1, p.n - 1), h = p.h * k, r2 = rb * rb - p.x * p.x;
          const y = (r2 > 4e-4 ? (ctx.F.cy || 0) + Math.sqrt(r2) * 0.96 : p.y0 - i * p.dy) + Math.cos(p.rx) * h * 0.34;
          for (const sx of p.x > 0 ? [1, -1] : [0]) P.push(part(G.cone(p.r * k, h, 4), sx * p.x, y, z + Math.sin(p.rx) * h * 0.34, col, {r: [p.rx, 0, sx * p.ry]}));
        }
      else if (p.x > 0)
        for (let i = 0; i < p.n; i++)
          for (const sx of [1, -1]) P.push(part(G.cone(p.r, p.h, 4), sx * p.x, p.y0 - i * p.dy, p.z0 - i * p.dz, col, {r: [p.rx, 0, sx * p.ry]}));
      else for (let i = 0; i < p.n; i++) P.push(part(G.cone(p.r, p.h, 4), 0, p.y0 - i * p.dy, p.z0 - i * p.dz, col, {r: [p.rx, 0, 0]}));
      return {};
    }
  },
  // one appendage (v11.255; CREATOR.md Thirteenth round): a single chain placed by hand on the skin, with its copies — the person, 29 Nov 2026:
  // "make each appendage a thing you can assemble into mouth parts. So each tentacle can be placed individually" (a mirrored pair; all three clades).
  // v11.256 (Fourteenth round; the person, 30 Nov 2026: "it needed each appendage to have its own characteristics … the thickness of each 'rung' …
  // how many … rotation … if it curves or not", and "it felt like I was placing them strangely on an orb"): the root is where the hand put it on
  // the mesh, not an ellipse's point; it aims by yaw and pitch, twists its bend by twist, curls by curl (0 straight), each segment its own width
  // (ws); its copies a mirror pair or a ring of n round the body's axis (ring, "Mirror and ring"). Its job is its style's (LIMB_JOB): feed — it
  // swings open at its root by gape on the bite and closes, drawn to the struck point in a hold (c.mouth), as the slowbloods' petals do; arm — it
  // swings with the beat and lies back on the jet, reaching and holding as the arms do; feel — a slow sway. In play every limb of a body is one rig
  // (one draw); in the lab one a part, so each is picked by itself.
  limb: {
    reg:{
      tentacle:{clades:['ringmouths']},
      feeder:{clades:['ringmouths']},
      finger:{clades:['ringmouths']},
      petal:{clades:['slowbloods']},
      feeler:{clades:['slowbloods']},
      mandible:{clades:['hingeshells']},
      palp:{clades:['hingeshells']},
      antenna:{clades:['hingeshells']}
    },
    cost: 1,
    params: {
      x: {label: 'x (out)', k: 'len', b: [-1, 1], x: [-4, 4], d: (F, p) => limbDef(F, p).x},
      y: {label: 'y (up)', k: 'len', b: [-1, 1], x: [-4, 4], d: (F, p) => limbDef(F, p).y},
      z: {label: 'z (fore–aft)', k: 'z', b: [-1, 1.5], x: [-6, 6], d: (F, p) => limbDef(F, p).z},
      fw: {label: 'lean forward', k: 'k', b: [-1, 1], x: [-1, 1], d: (F, p) => LIMB_STYLE[p.style].fw}, // the default aim's lean (v11.255's whole aim)
      yaw: {label: 'aim: yaw', unit: '°', k: 'k', b: [-180, 180], x: [-180, 180], d: (F, p) => limbAim(F, p).yaw}, // from +z toward +x
      pitch: {label: 'aim: pitch', unit: '°', k: 'k', b: [-90, 90], x: [-90, 90], d: (F, p) => limbAim(F, p).pitch}, // up
      twist: {label: 'twist', unit: '°', k: 'k', b: [-180, 180], x: [-180, 180], d: 0}, // the bend's way about the aim (0: toward the body's axis)
      len: {label: 'length', k: 'len', b: [0.05, 4], x: [0.02, 12], d: (F, p) => limbDef(F, p).len},
      segs: {label: 'segments', k: 'n', b: [1, 8], x: [1, 12], d: (F, p) => LIMB_STYLE[p.style].segs},
      w: {label: 'width', k: 'len', b: [0.005, 0.4], x: [0.002, 1], d: (F, p) => limbDef(F, p).w},
      taper: {label: 'taper', k: 'k', b: [0.5, 0.98], x: [0.3, 1.2], d: (F, p) => LIMB_STYLE[p.style].taper},
      ws: {label: 'segment widths', k: 'l', d: null}, // each segment's own width, root first (v11.256); none: w and the taper
      fill: {label: 'segment fill', k: 'k', b: [0.5, 1.2], x: [0.2, 1.5], d: 1.06}, // how much of its segment a box covers (the ring's petals: their run along the body over their length)
      curl: {label: 'curve', unit: 'rad', k: 'k', b: [-1, 2], x: [-3, 3], d: (F, p) => LIMB_STYLE[p.style].curl},
      gape: {label: 'opens on the bite', unit: 'rad', k: 'k', b: [0, 1.2], x: [0, 2.5], d: (F, p) => LIMB_STYLE[p.style].gape},
      rest: {label: 'open at rest', unit: 'rad', k: 'k', b: [0, 0.4], x: [0, 1.5], d: 0}, // a feeder held a little open (the hoop's petals; the mouth's idle)
      pulse: {label: 'opens on your bite', k: 'b', d: true}, // a feeder on the player's body opens as the player bites (the finback's petals, v11.257: the mouth's pulse)
      tell: {label: 'opens on the cock', unit: 'rad', k: 'k', b: [0, 0.4], x: [0, 1.5], d: 0}, // as the strike is wound up (the mouth's tell)
      amp: {label: 'swing', unit: 'rad', k: 'k', b: [0, 0.6], x: [0, 1.5], d: (F, p) => LIMB_STYLE[p.style].amp},
      mirror: {label: 'mirrored pair', k: 'b', d: true},
      ring: {label: 'ring of', k: 'n', b: [0, 8], x: [0, 16], d: 0}, // copies round the body's axis (2 or more: the mirror is not made)
      ringY: {label: 'ring: its axis up', k: 'len', b: [-1, 1], x: [-4, 4], d: F => F.cy || 0}, // the ring turns about the line along z at this height (the body's middle; a mouth's own centre where it is not)
      bloom: {label: 'opens about the axis', k: 'b', d: false}, // a feeder that opens about the axis at ringY as a ring's petals do, not at its own root (v11.257: a ring broken into its pieces keeps its bite)
      col: {label: 'colour', k: 's', opts: ['arm', 'top', 'belly', 'flesh', 'claw', 'joint'], d: (F, p) => LIMB_STYLE[p.style].col}
    },
    build: (ctx, p) => {
      const job = LIMB_JOB[p.style], S = LIMB_STYLE[p.style], bl = p.ring >= 2 || p.bloom, cy = bl && isFinite(p.ringY) ? p.ringY : ctx.F.cy || 0, /* the axis the bend aims at and a ring turns about */ n = Math.max(1, Math.round(p.segs)), dz = p.len / n, dl = p.fill === 1.06 ? dz : (dz * p.fill) / 1.06, /* dl: from joint to joint (the links' length, below) */
        ring = p.ring >= 2 ? Math.round(p.ring) : 0, two = !ring && p.mirror && Math.abs(p.x) > 1e-3, copies = ring || (two ? 2 : 1),
        col = palk(ctx.pal, p.col, 'arm', 'flesh', 'top'), segd = [], chains = [],
        ks = job === 'feed' ? 150 : job === 'feel' ? 40 : 55, damp = job === 'feed' ? 14 : 9, cosMax = job === 'feed' ? 0.85 : 0.55,
        yaw = p.yaw * DEG, pitch = p.pitch * DEG, twist = p.twist * DEG, base = new Float32Array((n + 1) * 3), up = [0, 1, 0], sxs = [];
      const shape = (phi, open) => {limbShape(base, up, n, p.x, p.y, p.z, yaw, pitch, twist, phi, bl ? 0 : open, dl, cy); if (bl && open) limbBloom(base, n, open, cy);}; // a ring (or a piece of one, bloom) blooms about its centre; one or a pair hinges at the root
      shape(p.curl, 0);
      for (let j = 0; j < copies; j++) {
        const sx = two && j === 1 ? -1 : 1, th = ring ? (j * TAU) / ring : 0, cu = Math.cos(th), su = Math.sin(th), ux = up[0] * sx;
        const c = makeChain(n, 1, ux * cu - up[1] * su, ux * su + up[1] * cu, up[2], {ks: ks, damp: damp, cosMax: cosMax});
        // the ring's own keys, in its order (armRing's): a chain is read every step, and a key set otherwise is a new shape (the shape rule;
        // test/frames.js's census `chains`). phi is the copy's angle, the mirror's side in sxs; the phase drawn from SIMR as the ring's arms draw
        // theirs, so a body's petals moved onto appendages leave the sim's draws as they were (v11.257)
        c.phi = th; c.ph = SIMR() * TAU; c.z = p.z; c.ringR = 0; c.curve = 0; c.z0 = 0; c.y0 = 0; c.kind = 3; c.dz = dz; c.i = j; c.sp0 = 0;
        c.feel = job === 'feel';
        if (job === 'feed') c.mouth = true; // drawn to the struck point inside the mouth's cone (physics.js), as the petals are
        sxs.push(sx);
        for (let k = 0; k < n; k++) {
          const ww = Array.isArray(p.ws) && isFinite(p.ws[k]) ? p.ws[k] : p.w * Math.pow(p.taper, k), tip = k === n - 1 && S.tip;
          if (S.taper1) { // four-sided, from this width to the next's, the last to its point
            const w1 = k === n - 1 ? ww * 0.3 : p.w * Math.pow(p.taper, k + 1), sq = (z, w) => [[0, 1], [1, 0], [0, -1], [-1, 0]].map(q => [q[0] * w * 0.5, q[1] * w * 0.5 * S.h, z]);
            segd.push({parts: [part(G.skin(() => [sq(k ? -ww * 0.12 : 0, ww), sq(dl * (k === n - 1 ? 1 : 1.03), w1)], {b: k === n - 1}), 0, 0, 0, col, {c2: S.shade ? ctx.pal.belly : undefined})], chain: c, k: k});
          } else segd.push({parts: [tip ? part(G.cone(ww * 0.6, dz * p.fill, 4), 0, 0, dl / 2, col, {r: [HPI, 0, 0]}) : part(G.box(ww, ww * S.h, dz * p.fill), 0, 0, dl / 2, col, {c2: S.shade ? ctx.pal.belly : undefined})], chain: c, k: k});
          c.rl[k] = dl; // a link as long as its box (v11.257: the petals' ring linked its points by their run along the body — the held petals of the ridge folded past their roots on the longer link, test/combat.js); v11.478: the pose at rest too, its boxes with it — a body too far off to be simulated showed water between a petal's root and its tip, 11 cm on the crusher
          c.rr[k] = ww * 0.6;
        }
        chains.push(c);
      }
      const pose = (phi, open) => {
        shape(phi, open);
        for (let j = 0; j < chains.length; j++) limbCopy(chains[j].restL, base, n, sxs[j], chains[j].phi, cy);
      };
      pose(p.curl, job === 'feed' ? p.rest : 0);
      const ck = ctx.clock(ctx.beat[0], ctx.beat[1]), jetK = easer(7), L = {segd: segd, chains: chains, rig: null}, ph0 = p.z * 3 + p.x;
      const anim = (t, spd, st) => {
        let phi = p.curl, open = 0;
        if (job === 'feed') open = p.rest + p.tell * (st.tell || 0) + p.gape * Math.max(st.strike || 0, p.pulse ? st.pulse || 0 : 0); // swung open on the bite (and the cock, and a little at rest); the hold's pull closes it on the prey
        else if (job === 'arm') {const j = jetK(t, st.jet ? 1 : 0); phi += p.amp * Math.sin(ck(t, spd)) * (1 - j) - 0.5 * j;} // swings with the beat; on the jet laid back along the body
        else phi += p.amp * Math.sin(t * 0.7 + ph0);
        pose(phi, open);
      };
      if (ctx.split) { // the lab: a rig of its own, so the part is picked by itself
        const rig = makeRig(segd, ctx.mat, chains);
        rig.limb = true;
        rig.ride = true;
        rigRest(rig);
        ctx.g.add(rig.mesh);
        L.rig = rig;
      } else if (ctx.limbs) ctx.limbs.push(L); // in play: one rig for every limb of the body (compile, after the parts); derive's dry build has none (v11.257: it threw there, and the petals weighed nothing)
      const m = chains.length;
      return {
        rig: L.rig || undefined,
        anim: anim,
        limb: chains, // the lab's handles (v11.256): the joints of the first chain
        mass: m * p.len * p.w * p.w * (job === 'feed' ? 0.5 : 0.6) * (p.fill / 1.06), // by the boxes drawn (v11.257: a feeder's as the petals' ring weighed, n × the run along the body × w² × 0.5)
        thrust: job === 'arm' ? m * p.len * p.w * 0.4 : 0,
        turn: job === 'arm' ? 0.1 * m : 0,
        reach: job === 'arm' ? p.len : 0
      };
    }
  },
  // a fin you place (v11.263; CREATOR.md Nineteenth round — the person, 30 Nov 2026: "place fins on top, on the side, etc. and have it actually
  // affect the physics of movement"): a flat plate whose root is where the hand put it on the skin, its span out along the aim (yaw, pitch, as an
  // appendage's), its chord turned about the span by twist (0: along the stream); its outline span, chord, tip (the tip's chord over the root's) and
  // sweep (the tip back of the root, degrees), its thickness th; a mirrored pair unless told not. Still, it is merged into the body (no draw of its
  // own); beating (beat: the flap's amplitude on the body's beat) it flaps about its root. What it does is its plate's (finForces, v11.262): drag by
  // its facing, steadying by its place, lift lying flat; beating, a tail lobe's thrust for its area (lobeT × amp × √beat) and the lobes' induced drag
  fin: {
    reg:{
      ray:{clades:['slowbloods']},
      fold:{clades:['ringmouths']},
      blade:{clades:['hingeshells']}
    },
    cost: 1,
    params: {
      x: {label: 'x (out)', k: 'len', b: [-1, 1], x: [-4, 4], d: F => finDef(F).x},
      y: {label: 'y (up)', k: 'len', b: [-1, 1], x: [-4, 4], d: F => finDef(F).y},
      z: {label: 'z (fore–aft)', k: 'z', b: [-1.5, 1.5], x: [-6, 6], d: F => finDef(F).z},
      yaw: {label: 'aim: yaw', unit: '°', k: 'k', b: [-180, 180], x: [-180, 180], d: F => finDef(F).yaw}, // the span's way, from +z toward +x
      pitch: {label: 'aim: pitch', unit: '°', k: 'k', b: [-90, 90], x: [-90, 90], d: F => finDef(F).pitch},
      twist: {label: 'twist', unit: '°', k: 'k', b: [-90, 90], x: [-180, 180], d: 0}, // the chord about the span: 0 along the stream, 90 square to it
      span: {label: 'span', k: 'len', b: [0.03, 2], x: [0.01, 6], d: F => finDef(F).span},
      chord: {label: 'chord', k: 'len', b: [0.03, 2], x: [0.01, 6], d: F => finDef(F).chord},
      tip: {label: 'tip over root', k: 'k', b: [0.2, 1], x: [0.05, 1.5], d: (F, p) => FIN_STYLE[p.style].tip},
      sweep: {label: 'sweep', unit: '°', k: 'k', b: [-20, 60], x: [-60, 75], d: (F, p) => FIN_STYLE[p.style].sweep},
      th: {label: 'thickness', k: 'len', b: [0.003, 0.08], x: [0.001, 0.3], d: (F, p) => FIN_STYLE[p.style].th * (F.L || 1)},
      mirror: {label: 'mirrored pair', k: 'b', d: true},
      beat: {label: 'beats', unit: 'rad', k: 'k', b: [0, 0.5], x: [0, 1.2], d: 0},
      col: {label: 'colour', k: 's', opts: ['fin', 'top', 'belly', 'mantle', 'flap', 'flesh'], d: (F, p) => FIN_STYLE[p.style].col}
    },
    build: (ctx, p) => {
      const Fr = finFrame(p.yaw * DEG, p.pitch * DEG, p.twist * DEG), sv = Fr.s, c = Fr.c, n = Fr.n, tw = Math.tan(clamp(p.sweep, -75, 75) * DEG) * p.span,
        col = palk(ctx.pal, p.col, 'fin', 'top', 'flesh'), two = p.mirror && Math.abs(p.x) > 1e-3, copies = two ? 2 : 1, beat = p.beat > 1e-4,
        h0 = p.chord / 2, h1 = (p.chord * p.tip) / 2, tc = [sv[0] * p.span + c[0] * tw, sv[1] * p.span + c[1] * tw, sv[2] * p.span + c[2] * tw],
        Q = [[-c[0] * h0, -c[1] * h0, -c[2] * h0], [c[0] * h0, c[1] * h0, c[2] * h0], [tc[0] + c[0] * h1, tc[1] + c[1] * h1, tc[2] + c[2] * h1], [tc[0] - c[0] * h1, tc[1] - c[1] * h1, tc[2] - c[2] * h1]], // root's leading and trailing edges, the tip's trailing and leading, from the root
        groups = [], fins = [], lam = p.tip, fr = (1 + 2 * lam) / (3 * (1 + lam)), S = (p.span * p.chord * (1 + lam)) / 2;
      for (let j = 0; j < copies; j++) {
        const sx = j ? -1 : 1, q = Q.map(v => [v[0] * sx, v[1], v[2]]);
        if (!beat) ctx.P.push(part(G.quad(...q.map(v => [v[0] + p.x * sx, v[1] + p.y, v[2] + p.z])), 0, 0, 0, col));
        else {const g = new THREE.Group(); g.position.set(p.x * sx, p.y, p.z); g.add(new THREE.Mesh(merge([part(G.quad(...q), 0, 0, 0, col)]), ctx.mat)); ctx.g.add(g); groups.push(g);}
        if (ctx.fp) fins.push({S: S, b: p.span, c: (p.chord * (1 + lam)) / 2, t: p.th, x: (p.x + sv[0] * p.span * fr + c[0] * tw * fr) * sx, y: p.y + sv[1] * p.span * fr + c[1] * tw * fr, z: p.z + sv[2] * p.span * fr + c[2] * tw * fr, nx: n[0] * sx, ny: n[1], nz: n[2], own: false});
      }
      const ck = beat ? ctx.clock(ctx.beat[0], ctx.beat[1]) : null, ax = new THREE.Vector3(c[0], c[1], c[2]), bx = new THREE.Vector3(-c[0], c[1], c[2]);
      return {
        anim: beat ? (t, spd) => {const a = p.beat * Math.sin(ck(t, spd)); groups[0].quaternion.setFromAxisAngle(ax, a); if (groups[1]) groups[1].quaternion.setFromAxisAngle(bx, -a);} : null, // flapping about its root's chord; the mirror the mirror image
        mass: copies * S * p.th,
        thrust: beat ? copies * S * DERIVE_K.lobeT * p.beat * Math.sqrt(ctx.beat[0] + ctx.beat[1]) : 0,
        area: beat ? copies * Math.pow((p.chord * (1 + lam)) / 2, 2) * p.beat * p.beat * DERIVE_K.lobeI : 0,
        fins: ctx.fp ? fins : null
      };
    }
  },
  barbels: {
    reg:{
      cone:{clades:['slowbloods'],params:['x','y','z','len','r','rx','ry']},
      whisker:{clades:['slowbloods'],params:['len','r','z','pairs']} // pairs (v11.70): the style reads it and never listed it, so only a spec that brought its own built — the lab's add threw
    },
    cost: 1,
    paired: true,
    params: {
      x: {label: 'x (out)', k: 'len', b: [0.05, 0.9], x: [0, 2], d: F => F.Rmax * 0.6},
      y: {label: 'y (up)', k: 'len', b: [-1, 0], x: [-2, 1], d: F => -F.Rmax * 0.5},
      z: {label: 'z (fore–aft)', k: 'z', b: [0.5, 1.4], x: [-4, 4], d: F => F.nose + 0.1},
      len: {label: 'length', k: 'len', b: [0.05, 1.5], x: [0.02, 4], d: F => F.Rmax * 0.7},
      r: {label: 'radius', k: 'len', b: [0.005, 0.08], x: [0.002, 0.3], d: 0.05},
      rx: {label: 'rake', unit: 'rad', k: 'k', b: [0.6, 1.6], x: [0, 3], d: HPI - 0.5},
      ry: {label: 'splay', unit: 'rad', k: 'k', b: [0, 0.8], x: [-1.5, 1.5], d: 0.5},
      pairs: {
        label: 'pairs',
        k: 'l',
        d: [
          [0.22, -0.15],
          [0.3, 0.12]
        ]
      }
    },
    build: (ctx, p) => {
      const P = ctx.P,
        pal = ctx.pal;
      if (p.style === 'whisker') {
        for (const e0 of p.pairs)
          for (const sx of [1, -1]) {
            const e = [sx * e0[0], e0[1]];
            P.push(part(G.cyl(p.r * 0.3, p.r * 0.7, p.len, 4), e[0] * 1.6, e[1], p.z, pal.band, {dir: V3(e[0], e[1] * 0.5, 1)}));
          }
        return {};
      }
      for (const sx of [1, -1]) P.push(part(G.cone(p.r, p.len, 4), sx * p.x, p.y, p.z, pal.belly, {r: [p.rx, 0, sx * p.ry]}));
      return {};
    }
  },
  plates: {
    reg:{
      rows:{clades:['slowbloods']}
    },
    cost: 3,
    cover: (F, c, p) => ({
      top: (x, z) => {
        if (z > p.z0 + p.l * 0.5 || z < p.z0 - (p.n - 1) * p.dz - p.l * 0.5) return null;
        const r = F.rAt(z),
          half = (p.rows - 1) / 2,
          xm = half * p.spread * r + p.w * 0.5;
        if (Math.abs(x) > xm) return null;
        return Math.sqrt(Math.max(0.05, r * r - x * x)) * p.yk + p.th * 0.5 + (F.cy || 0);
      }
    }),
    params: {
      rows: {label: 'rows', k: 'n', b: [1, 3], x: [1, 5], d: 3},
      n: {label: 'count', k: 'n', b: [3, 8], x: [1, 14], d: 6},
      z0: {label: 'first z', k: 'z', b: [0, 1.2], x: [-4, 4], d: F => F.anchors.chevrons.z0},
      dz: {label: 'spacing', k: 'len', b: [0.08, 0.8], x: [0.02, 2], d: F => F.Rmax * 0.6},
      w: {label: 'width', k: 'len', b: [0.05, 0.8], x: [0.02, 2], d: F => F.Rmax * 0.45},
      th: {label: 'thickness', k: 'len', b: [0.01, 0.2], x: [0.005, 0.5], d: 0.12},
      l: {label: 'plate length', k: 'len', b: [0.05, 0.8], x: [0.02, 2], d: F => F.Rmax * 0.4},
      spread: {label: 'spread', k: 'k', b: [0.3, 0.9], x: [0, 1.5], d: 0.62},
      yk: {label: 'height', k: 'k', b: [0.3, 1.1], x: [0.2, 1.5], d: 0.98},
      wk: {label: 'width over radius', k: 'k', b: [0, 0.6], x: [0, 1], d: 0},
      rr: {label: 'row radii', k: 'l', d: null}
    },
    build: (ctx, p) => {
      const P = ctx.P,
        pal = ctx.pal,
        F = ctx.F,
        cy = F.cy || 0,
        half = (p.rows - 1) / 2;
      for (let row = -half; row <= half; row++)
        for (let k = 0; k < p.n; k++) {
          const z = p.z0 - k * p.dz,
            r = p.rr ? p.rr[Math.min(k, p.rr.length - 1)] : F.rAt(z),
            x = row * p.spread * r,
            y = cy + Math.sqrt(Math.max(0.05, r * r - x * x)) * p.yk;
          P.push(part(G.box(p.wk > 0 ? p.wk * r : p.w, p.th, p.l), x, y, z, pal.plate || pal.band, {r: [0, 0, -row * 0.55]}));
        }
      return {mass: p.rows * p.n * p.w * p.th * p.l * 2, armour: 0.25};
    }
  },
  fins: {
    reg:{
      trio:{clades:['slowbloods'],cores:['lathe']} // the lathe's own (v11.70): the chain body has no fin anchor and carries its dorsal fin itself (chain.fin)
    },
    cost: 2,
    params: {
      z: {label: 'z (fore–aft)', k: 'z', b: [-0.5, 1], x: [-4, 4], d: F => F.anchors.fins.z},
      R: {label: 'ring radius', k: 'len', b: [0.05, 1.5], x: [0.02, 3], d: F => F.anchors.fins.R},
      h: {label: 'height', k: 'len', b: [0.05, 1.6], x: [0.02, 4], d: F => F.anchors.fins.h},
      len: {label: 'length', k: 'len', b: [0.1, 2], x: [0.02, 5], d: F => F.anchors.fins.len},
      amp: {label: 'amplitude', k: 'k', b: [0, 0.4], x: [0, 1], d: 0.25},
      fk: {label: 'beat ratio', k: 'k', b: [0.6, 1], x: [0.2, 2], d: 0.8},
      dorsal: {label: 'dorsal share', k: 'k', b: [0.1, 0.4], x: [0, 1], d: 0.3},
      col: {label: 'colour', k: 's', opts: ['top', 'rust'], d: 'top'}
    },
    build: (ctx, p) => {
      const fins = finTrio(ctx.bf, ctx.pal, p.z, p.R, p.h, p.len, p.col === 'rust' ? ctx.pal.rust : undefined),
        beat = ctx.beat,
        ck = ctx.clock(beat[0], beat[1]);
      return {
        anim: p.amp
          ? (t, spd) => {
              const f = p.amp * Math.sin(ck(t, spd) * p.fk);
              for (const m of fins) m.rotation.y = m.userData.i ? f * (m.userData.i === 1 ? 1 : -1) : p.dorsal * f;
            }
          : null,
        thrust: p.h * p.len * p.amp * 2,
        fins: ctx.fp ? [0, 1, 2].map(i => finPlate(p.R * 0.08, p.h, p.len, [{p: [0, p.R * 0.9 + p.h * 0.45, -p.len * 0.25], r: [0.35, 0, 0]}, {r: [0, 0, (i * TAU) / 3], p: [0, 0, p.z]}])) : null // v11.262: as plates (was turn h × len × 3 and area h × len × 0.1, by hand)
      };
    }
  },
  tail: {
    reg:{
      lathe:{clades:['slowbloods'],cores:['lathe'],params:['prof','z','lz','lh','ll','axis','amp','sp0','spk','full','body','col']},
      cyl:{clades:['slowbloods'],cores:['lathe'],params:['z','L','r0','r1','segs','lz','lh','ll','axis','amp','sp0','spk','full','body','col']},
      lobes:{clades:['slowbloods'],cores:['lathe'],params:['z','lz','lh','ll','axis','amp','sp0','spk','full','body','col']},
      lashes:{clades:['slowbloods'],cores:['longback'],params:['n','len','w','segs']}, // v11.507 (longback.js)
      stub:{clades:['slowbloods'],params:[]} // no tail at all (v11.70: it listed none, so it read all fifteen — fifteen sliders on a part that builds nothing)
    },
    cost: 3,
    req: true,
    params: {
      z: {label: 'z (fore–aft)', k: 'z', b: [-1.5, 0], x: [-4, 4], d: F => F.anchors.tail.z},
      L: {label: 'length', k: 'len', b: [0.15, 1.2], x: [0.05, 6], d: F => F.anchors.tail.len},
      n: {label: 'lashes', k: 'n', b: [1, 5], x: [1, 6], d: 3},
      len: {label: 'their length', k: 'len', b: [0.1, 0.6], x: [0.03, 1], d: F => F.L * 0.375},
      w: {label: 'their width', k: 'len', b: [0.005, 0.03], x: [0.002, 0.08], d: F => F.Rmax * 0.27},
      r0: {label: 'front radius', k: 'len', b: [0.02, 0.6], x: [0.01, 1.5], d: F => F.anchors.tail.r0},
      r1: {label: 'back radius', k: 'len', b: [0.005, 0.2], x: [0.002, 0.6], d: F => F.anchors.tail.r0 * 0.25},
      segs: {label: 'segments', k: 'n', b: (F, p) => (p.style === 'lashes' ? [4, 7] : [6, 9]), x: (F, p) => (p.style === 'lashes' ? [2, 9] : [4, 14]), d: (F, p) => (p.style === 'lashes' ? 5 : 8)},
      lz: {label: 'lobe z', k: 'len', b: [-2.5, -0.1], x: [-6, 0], d: F => -F.anchors.tail.len * 0.95},
      lh: {label: 'lobe height', k: 'len', b: [0.1, 2.5], x: [0.02, 6], d: F => F.anchors.tail.lobes.h},
      ll: {label: 'lobe length', k: 'len', b: [0.1, 1], x: [0.02, 3], d: F => F.anchors.tail.lobes.len},
      axis: {label: 'axis', k: 's', opts: ['y', 'x'], d: 'y'},
      amp: {label: 'amplitude', k: 'k', b: [0.25, 0.5], x: [0.05, 1.2], d: 0.45},
      sp0: {label: 'speed at rest', k: 'k', b: [0.2, 0.35], x: [0, 1], d: 0.25},
      spk: {label: 'speed gain', k: 'k', b: [0.15, 0.35], x: [0, 1], d: 0.2},
      full: {label: 'whole body', k: 'b', d: false},
      body: {label: 'body colour', k: 'k', b: [0, 0.06], x: [0, 0.2], d: 0.05},
      col: {label: 'colour', k: 's', opts: ['top', 'rust'], d: 'top'},
      prof: {label: 'profile', k: 'l', d: F => FIN_TPROF.map(q => [q[0] * F.anchors.tail.r0 / 0.34, q[1] * F.anchors.tail.len / 1.35])} // the lathe style's stem (v11.70: it had no default, so the style built only on a spec that brought one — the lab's cyl → lathe threw): the blank's, at the core's tail anchor
    },
    build: (ctx, p) => {
      const pal = ctx.pal,
        c = p.col === 'rust' ? pal.rust : undefined,
        T = [];
      if (p.style === 'lashes') return lkTail(ctx, p);
      if (p.style === 'stub') return {}; // the platebacks' floor sitter (the stone): no tail at all
      if (p.style === 'lathe') T.push(part(G.lathe(p.prof, 8), 0, 0, 0, pal.top, {r: [HPI, 0, 0], c2: c || pal.belly}));
      else if (p.style === 'cyl') T.push(part(G.cyl(p.r0, p.r1, p.L, p.segs), 0, 0, -p.L / 2, pal.top, {r: [HPI, 0, 0], c2: c || pal.belly}));
      tailTrio(T, pal, p.lz, p.lh, p.ll, c);
      let stem = 0;
      if (p.style === 'lathe')
        for (let i = 1; i < p.prof.length; i++) stem += (p.prof[i - 1][0] + p.prof[i][0]) * Math.abs(p.prof[i][1] - p.prof[i - 1][1]);
      else if (p.style === 'cyl') stem = (p.r0 + p.r1) * p.L; // the stem's side area over pi
      // v11.74: the muscle that drives the lobes is the stem's — its mean cross-section (π r̄², r̄ the stem's mean radius off the same side area: stem / 2L),
      // or the body's own tail end for lobes with no stem. The lobes' thrust is capped at DERIVE_K.stemM per m² of it: v11.73 found a tall lobe buying
      // +48% for 0.6 points because nothing said the stem had to swing it. At 40 no roster kind is capped (the darters at 39 are the nearest)
      const Ls = p.style === 'lathe' ? Math.abs(p.prof[p.prof.length - 1][1] - p.prof[0][1]) : p.style === 'cyl' ? p.L : 0,
        rbar = Ls > 0 ? stem / (2 * Ls) : ctx.F && ctx.F.anchors && ctx.F.anchors.tail ? ctx.F.anchors.tail.r0 : p.lh * 0.1,
        lobeRaw = p.lh * p.ll * DERIVE_K.lobeT,
        lobe = Math.min(lobeRaw, DERIVE_K.stemM * Math.PI * rbar * rbar);
      const tail = new THREE.Mesh(merge(T), MAT);
      tail.position.set(0, 0, p.style === 'lobes' && ctx.F ? Math.max(p.z, ctx.F.tail - p.lz - p.ll * 0.5 - 0.01) : p.z); // lobes with no stem swing on the body's own end: their hinge no further back than leaves them at it (v11.478)
      if (p.style !== 'lobes') tail.userData.root = true; // it turns about its stem's root (the seat, v11.478)
      ctx.bf.add(tail);
      const ck = ctx.clock(ctx.beat[0], ctx.beat[1]);
      ctx.tailClock = ck;
      return {
        anim: (t, spd, st, B) => {
          const ph = ck(t, spd),
            a = p.amp * Math.sin(ph) * (p.full ? 1 : Math.min(1, p.sp0 + spd * p.spk));
          if (p.axis === 'x') tail.rotation.x = a;
          else tail.rotation.y = a;
          if (p.body) B.frame.rotation.y = p.body * Math.sin(ph + 0.5); // the whole frame: hull, fins, tail hinge and mouth (v11.18)
        },
        thrust: (lobe + stem) * p.amp * Math.sqrt(ctx.beat[0] + ctx.beat[1]),
        capped: lobe < lobeRaw ? +(lobe / lobeRaw).toFixed(2) : 0, // v11.74: the share of the lobes' thrust the stem's muscle can drive, when it is less than all of it
        mass: stem * stem * 0.5 + p.lh * p.ll * 0.15, // v11.73: the three lobes are boxes 0.05 thick (tailTrio) — their volume, at the clade's density
        area: p.lh * p.ll * DERIVE_K.lobeF + p.ll * p.ll * p.amp * p.amp * DERIVE_K.lobeI, // v11.73: the lobes' skin friction (∝ their area) and their induced drag (∝ chord² × amp², the lift's cost — a tall narrow lobe pays less than a broad one for the same thrust; the beat stays out: it is the animation's number, and the size law is lenExp's). v11.72 found 0.45 points of tail buying +31% speed against no drag at all (0.05 of the lobe)
        extent: [p.z + p.lz - p.ll * 0.5, p.z],
        fins: ctx.fp ? tailTrioFins(p.lz, p.lh, p.ll, [{p: [0, 0, p.z]}], true) : null // v11.262: steadying as plates; their drag the tail's own (lobeF, lobeI)
      };
    }
  },
  // ---------- hingeshells (buildRaptor's choices) ----------
  // the web wings (v11.371, FLIGHT.md): the ringmouths' four oar arms as two wings (creatures_builders.js webWings). Their area and span go to derive
  // (wingS, wingB) and from there to the flight (flight.js); folded in the water they are no propulsor
  wings: {
    reg:{
      web:{clades:['ringmouths'],cores:['mantle']}
    },
    cost: 6,
    params: {
      span: {label: 'span', k: 'len', b: [3, 8], x: [1, 14], d: F => F.L * 6.5},
      chord: {label: 'chord at the root', k: 'len', b: [0.4, 1.4], x: [0.2, 3], d: F => F.L * 1.0},
      taper: {label: 'taper', k: 'k', b: [0.3, 0.8], x: [0, 0.95], d: 0.6},
      sweep: {label: 'sweep of the tips', k: 'k', b: [0.1, 0.5], x: [0, 0.8], d: 0.28},
      dih: {label: 'tilt up', k: 'k', b: [0, 0.2], x: [-0.2, 0.5], d: 0.05},
      x: {label: 'x (out)', k: 'len', b: [0, 0.4], x: [0, 1], d: F => F.Rmax * 0.6},
      y: {label: 'y (up)', k: 'len', b: [-0.1, 0.3], x: [-1, 1], d: F => F.Rmax * 0.45},
      z: {label: 'z (fore–aft)', k: 'z', b: [-0.3, 0.5], x: [-2, 2], d: F => (F.anchors.collar ? F.anchors.collar.z * 0.8 : 0)},
      tl: {label: 'tail length', k: 'len', b: [0.2, 0.8], x: [0, 2], d: F => F.L * 0.5},
      tw: {label: 'tail width', k: 'len', b: [0.2, 1], x: [0, 3], d: F => F.L * 0.6},
      w: {label: 'arm width', k: 'len', b: [0.02, 0.12], x: [0.01, 0.4], d: F => F.Rmax * 0.3},
      sx: {label: 'the wrist stood on, out', k: 'len', b: [0.2, 0.8], x: [0, 2], d: F => F.Rmax * 3.4},
      sy: {label: 'and down', k: 'len', b: [-0.8, -0.2], x: [-2, 0], d: F => -F.Rmax * 3.5},
      th: {label: 'web thickness', k: 'len', b: [0.003, 0.02], x: [0.002, 0.1], d: 0.005}
    },
    build: (ctx, p0) => {
      const p = Object.assign({}, p0, {tz: ctx.F.tail, ty: ctx.F.Rmax * 0.1}), S = wingArea(p), out = {wingS: S, wingB: p.span + 2 * p.x, mass: p.span * p.w * p.w * 1.6 + S * p.th};
      if (ctx.fp) return out; // the calculator's dry build: the numbers, no mesh
      const W = webWings(ctx.bf || ctx.g, ctx.pal, p, ctx.mat === MAT ? MATWEB : ctx.mat, ctx.F.rAt), show = wingQ(), ck = ctx.clock(4.5, 0.3);
      out.anim = (t, spd, st) => {
        if (st.fly) {W.pose(st.fly, t); return;} // the player's (flight.js flyLook)
        show.k = st.withdrawn ? 1 : 0; show.amp = 0.28; show.ph = ck(t, spd); W.pose(show, t); // the picker, the bestiary, the lab: spread and beating slowly
      };
      return out;
    }
  },
  comb: {
    reg:{
      rake:{clades:['hingeshells'],params:['n','y','z','w','len','snap','sieve']},
      teeth:{clades:['hingeshells'],params:['n','x','y','z','w','len','stag','rake','sieve']},
      hoes:{clades:['hingeshells'],cores:['plated'],params:['y','z','len']} // v11.511: two broad scrapers on short arms before the mouth (the scuttle's); len: their size
    },
    cost: 1,
    params: {
      n: {label: 'count', k: 'n', b: (F, p) => (p.style === 'teeth' ? [6, 20] : [3, 7]), x: [2, 24], d: (F, p) => (p.style === 'teeth' ? 14 : 5)},
      x: {label: 'x (out)', k: 'len', b: [0, 0.4], x: [0, 1], d: F => F.H.w * 0.3},
      y: {label: 'y (up)', k: 'len', b: [-0.2, 0.2], x: [-1, 1], d: (F, p) => (F.hy || 0) + (p.style === 'teeth' ? -F.ht * 1.2 : F.ht * 0.35)},
      z: {label: 'z (fore–aft)', k: 'z', b: [-1, 1.5], x: [-4, 4], d: (F, p) => (p.style === 'teeth' ? F.zh : F.zf)},
      w: {label: 'width', k: 'len', b: [0.005, 0.4], x: [0.002, 1], d: (F, p) => (p.style === 'teeth' ? F.H.w * 0.02 : F.H.w * 0.55)},
      len: {label: 'length', k: 'len', b: (F, p) => (p.style === 'hoes' ? [0.4, 1.2] : [0.02, 0.3]), x: [0.005, 1.5], d: (F, p) => (p.style === 'hoes' ? F.L * 0.57 : p.style === 'teeth' ? F.H.h * 0.6 : F.H.l * 0.35)},
      stag: {label: 'stagger', k: 'len', b: [0, 0.05], x: [0, 0.3], d: F => F.H.l * 0.03},
      rake: {label: 'rake', unit: '°', k: 'k', b: [0, 30], x: [-60, 60], d: 14},
      snap: {label: 'snap to the body', k: 'b', d: false},
      sieve: {label: 'sieves the water', k: 'b', d: false} // v11.85 (PLANKTON §11): a comb held into the current is a filter feeder's sieve (the ram); off, the hingeshells' mouth combs rake the floor or comb a wound (the tread, the cinder, the lash) and feed no stomach from a swarm
    },
    build: (ctx, p) => {
      if (ctx.F.plates) return platedComb(ctx, p);
      let y = p.y;
      if (p.snap && ctx.top) {
        const t = ctx.top(0, p.z);
        if (t !== null) y = t;
      }
      if (p.style === 'teeth') {
        // the tread's feeding combs: a row of n hanging plates across x, every other one a little forward
        const n = Math.max(2, Math.round(p.n));
        for (let i = 0; i < n; i++) ctx.P.push(part(G.box(p.w, p.len, p.w * 3.2), -p.x + (i * 2 * p.x) / (n - 1), y, p.z + (i % 2) * p.stag, ctx.pal.joint, {r: [p.rake * DEG, 0, 0]}));
        return {filter: p.sieve ? n * p.w * p.len : 0}; // v11.85 (PLANKTON §11): a sieve's area — n hanging plates of w × len
      }
      comb(ctx.P, ctx.pal, 0, y, p.z, p.n, p.w, p.len);
      return {filter: p.sieve ? p.w * p.len : 0}; // v11.85: a sieve's area — the rake's plane, w across by len long (the tines' count is the mesh, not the area)
    }
  },
  tailplate: {
    reg:{
      fan:{clades:['hingeshells'],params:['w','l','x','dx','y','dy','z','dz']},
      spine:{clades:['hingeshells'],params:['sl','sr','st','sy','sz']},
      plates:{clades:['hingeshells'],params:['pz','ph','pl']},
      abdomen:{clades:['hingeshells'],params:['n','w0','dw','seg','curl','y','z','amp','flick']}
    },
    cost: 2,
    params: {
      // v11.25: the fan's blades placed (w across, l along, at ±x stepping dx out, y stepping dy up, from z stepping dz back); the
      // abdomen (the flicker): n curling segments from (0,y,z), seg long, w0 wide shrinking dw, curl per segment, a fan of three at
      // the end; sways amp on the beat and snaps under by flick on the strike
      w: {label: 'width', k: 'len', b: [0.05, 1], x: [0.02, 3], d: F => F.w1 * 1.2},
      l: {label: 'plate length', k: 'len', b: [0.05, 0.5], x: [0.01, 2], d: F => F.w1 * 0.55},
      x: {label: 'x (out)', k: 'len', b: [0, 0.5], x: [0, 2], d: F => F.w1 * 0.7},
      dx: {label: 'step out', k: 'len', b: [0, 0.2], x: [0, 1], d: 0.2},
      y: {label: 'y (up)', k: 'len', b: [-0.3, 0.3], x: [-1, 1], d: F => (F.cy || 0) + 0.05},
      dy: {label: 'step up', k: 'len', b: [0, 0.1], x: [0, 0.5], d: 0.08},
      z: {label: 'z (fore–aft)', k: 'z', b: [-2, 0], x: [-6, 2], d: F => F.z1 - 0.3},
      dz: {label: 'spacing', k: 'len', b: [0, 0.3], x: [0, 1], d: 0.4},
      n: {label: 'segments', k: 'n', b: [2, 5], x: [1, 8], d: 3},
      w0: {label: 'root width', k: 'len', b: [0.05, 0.6], x: [0.01, 2], d: F => F.w1 * 0.5},
      dw: {label: 'narrowing', k: 'len', b: [0, 0.2], x: [0, 1], d: F => F.w1 * 0.1},
      seg: {label: 'segment', k: 'len', b: [0.02, 0.4], x: [0.01, 1], d: F => F.LT * 0.12},
      curl: {label: 'curl', k: 'k', b: [0, 0.3], x: [-0.5, 0.8], d: 0.12},
      amp: {label: 'amplitude', k: 'k', b: [0, 0.3], x: [0, 1], d: 0.1},
      flick: {label: 'flick', k: 'k', b: [0.5, 2], x: [0, 3], d: 1.4},
      // v11.70.1 (they had no controls): the spine — a cone sl long, radius st at the front and sr at the back, centred at (0, sy, sz); the plates — three lobes at pz, ph high, pl long
      sl: {label: 'length', k: 'len', b: [0.1, 0.5], x: [0.02, 1], d: F => F.LT * 0.35},
      sr: {label: 'back radius', k: 'len', b: [0.005, 0.05], x: [0.001, 0.15], d: F => F.w1 * 0.18},
      st: {label: 'front radius', k: 'len', b: [0.001, 0.03], x: [0.0002, 0.1], d: 0.03},
      sy: {label: 'y (up)', k: 'len', b: [-0.1, 0.1], x: [-0.5, 0.5], d: F => F.cy || 0},
      sz: {label: 'z (fore–aft)', k: 'z', b: [-2, 0], x: [-6, 2], d: F => F.z1 - F.LT * 0.17},
      pz: {label: 'z (fore–aft)', k: 'z', b: [-2, 0], x: [-6, 2], d: F => F.z1 - F.w1 * 0.4},
      ph: {label: 'plate height', k: 'len', b: [0.05, 0.3], x: [0.01, 0.8], d: F => F.h1 * 2.2},
      pl: {label: 'plate length', k: 'len', b: [0.02, 0.25], x: [0.005, 0.6], d: F => F.w1 * 0.9}
    },
    build: (ctx, p) => {
      if (ctx.F.plates) return p.style === 'abdomen' ? platedAbdomen(ctx, p) : platedTail(ctx, p);
      const P = ctx.P,
        pal = ctx.pal,
        F = ctx.F,
        z1 = F.z1;
      if (p.style === 'fan')
        for (const sx of [1, -1])
          for (let i = 0; i < 3; i++)
            P.push(
              part(G.box(p.w, 0.07, p.l), sx * (p.x + i * p.dx), p.y + i * p.dy, p.z - i * p.dz, pal.flap || pal.top, {
                r: [0, sx * 0.45, sx * 0.35],
                c2: pal.belly
              })
            );
      else if (p.style === 'spine') P.push(part(G.cyl(p.st, p.sr, p.sl, 5), 0, p.sy, p.sz, pal.top, {r: [HPI, 0, 0]}));
      else if (p.style === 'abdomen') {
        const A = [],
          n = Math.max(1, Math.round(p.n));
        let y = 0,
          z = 0,
          a = p.curl * 0.8;
        for (let k = 0; k < n; k++) {
          const w = p.w0 - k * p.dw;
          a += p.curl;
          z -= p.seg * 0.5 * Math.cos(a);
          y -= p.seg * 0.5 * Math.sin(a);
          A.push(part(G.box(w, w * 0.8, p.seg * 1.04), 0, y, z, pal.top, {r: [-a, 0, 0]}));
          z -= p.seg * 0.5 * Math.cos(a);
          y -= p.seg * 0.5 * Math.sin(a);
        }
        for (let i = -1; i <= 1; i++) A.push(part(G.box(p.w0 * 0.43, 0.01, p.seg), i * p.w0 * 0.29, y - 0.02, z - p.seg * 0.5, pal.top, {r: [-a, i * 0.3, 0]}));
        const abd = new THREE.Mesh(merge(A), ctx.mat);
        abd.position.set(0, p.y, p.z);
        const gap = F.tail - p.z; // from the body's end to the hinge (v11.478): a stem, still, as thick as the tail's first ring allows — the flicker's hung 15 cm of its 34 behind its body, on its shell; none, and the hinge itself is put on the skin
        if (gap > p.seg * 0.1) {const l = gap + p.w0 * 0.4, cy = F.cy || 0; P.push(part(G.box(p.w0 * 0.62, p.w0 * 0.5, Math.hypot(l, p.y - cy)), 0, (cy + p.y) / 2, p.z + l / 2 - p.w0 * 0.05, pal.top, {r: [Math.atan2(p.y - cy, l), 0, 0]}));}
        else abd.userData.root = true;
        ctx.bf.add(abd);
        const ck = ctx.clock(ctx.beat[0], ctx.beat[1]);
        return {
          anim: (t, spd, st) => {
            abd.rotation.x = p.amp * Math.sin(ck(t, spd)) - p.flick * (st.strike || 0);
          },
          thrust: p.w0 * p.seg * n * p.flick * 0.5,
          fins: ctx.fp ? [-1, 0, 1].map(i => finPlate(p.w0 * 0.43, 0.01, p.seg, [{p: [i * p.w0 * 0.29, y - 0.02, z - p.seg * 0.5], r: [-a, i * 0.3, 0]}, {p: [0, p.y, p.z]}])) : null, // v11.262: its fan as plates (was turn 0.3)
          extent: [p.z - p.seg * n, p.z]
        };
      } else tailTrio(P, pal, p.pz, p.ph, p.pl, pal.flap || pal.top);
      const fins = !ctx.fp ? null : p.style === 'fan' ? [] : p.style === 'plates' ? tailTrioFins(p.pz, p.ph, p.pl, []) : null; // v11.262: as plates (was turn 0.6 a fan, 0.3 else)
      if (fins && p.style === 'fan') for (const sx of [1, -1]) for (let i = 0; i < 3; i++) fins.push(finPlate(p.w, 0.07, p.l, [{p: [sx * (p.x + i * p.dx), p.y + i * p.dy, p.z - i * p.dz], r: [0, sx * 0.45, sx * 0.35]}]));
      return {thrust: p.style === 'spine' ? 0 : F.w1 * F.w1 * 2, fins: fins};
    }
  },
  // the legs: rear (the raptors' pairs off the trunk's tail), placed (jointed pairs at (±x, y, z) stepping dz, the knee at +(kx,ky,kz),
  // the foot at +(fx,fy,fz), with a hook: the trap), walk (the same, in two groups a side rocking in turn: the picker; fan spreads the
  // knees and feet fore and aft), hang (the hook's six: sweeping down and closing on the drop, kzk/fzk fanning by their z), rock (the
  // scuttle's paddle rows, two meshes rocking against each other), march (the tread's rows off the body's own width, a metachronal
  // wave with a lift), swim (the flicker's thin paddles, still). All v11.25 but rear.
  legs: {
    reg:{
      rear:{clades:['hingeshells'],params:['n','z','dz','len','w']},
      placed:{clades:['hingeshells'],params:['n','x','y','z','dz','kx','ky','kz','fx','fy','fz','kzk','fzk','wl','hook']},
      walk:{clades:['hingeshells'],params:['n','x','y','z','dz','kx','ky','kz','fx','fy','fz','fan','kf','ff','wl','hook','root','amp','k0','sk']},
      hang:{clades:['hingeshells'],params:['n','x','y','z','dz','kx','ky','kz','fx','fy','fz','kzk','fzk','wl','hook','wob','swing','drop']},
      rock:{clades:['hingeshells'],params:['n','x','y','z','dz','ll','wl','th','splay','yaw','amp','k0','sk']},
      march:{clades:['hingeshells'],params:['n','z','dz','kx','ky','fx','floor','inset','wl','amp','k0','sk','lift','step','side']},
      swim:{clades:['hingeshells'],params:['n','x','y','z','dz','ll','wl','th','splay']},
      tread:{clades:['hingeshells'],cores:['plated'],params:['n','z','dz','f','tuck','hy','kx','ky','fx','fan','floor','wl','stride','lift','duty','pace','step','side']}, // v11.511: a pair to a plate, thigh and shin, each foot on the ground while the body goes over it (plated.js)
      small:{clades:['hingeshells'],cores:['plated'],params:['n','z','dz','f','tuck','kx','ky','fx','fy','wl']}, // v11.511: a few short ones a swimmer holds in under its plates
      pace:{clades:['hingeshells'],cores:['plated'],params:['n','z','dz','f','tuck','hy','kx','ky','fx','fan','floor','wl','stride','lift','duty','pace']}, // v11.511: short ones under a low body, in two sets that stand and step in turn, each moved as one piece
      grip:{clades:['hingeshells'],cores:['plated'],params:['n','z','dz','f','tuck','hy','kx','ky','fx','fan','floor','up','wl','hook','wob']} // v11.511: the hook's: spread on the rock it lies against, hung up over it in the open, thrown forward to catch
    },
    cost: 3,
    paired: true,
    params: {
      n: {label: 'pairs', k: 'n', b: (F, p) => (p.style === 'tread' ? [4, 14] : [1, 8]), x: [1, 16], d: (F, p) => (p.style === 'march' ? 7 : p.style === 'pace' || p.style === 'walk' || p.style === 'swim' || p.style === 'placed' ? 4 : p.style === 'hang' || p.style === 'rock' || p.style === 'grip' ? 3 : 2)},
      z: {label: 'z (fore–aft)', k: 'z', b: [-1.2, 1], x: [-4, 4], d: (F, p) => (p.style === 'rear' ? F.z1 + 0.6 : F.z0 - F.LT * 0.15)},
      dz: {label: 'spacing', k: 'len', b: [-0.4, 0.4], x: [-2, 2], d: (F, p) => (p.style === 'rear' ? 0.8 : -F.LT * 0.2)},
      len: {label: 'length', k: 'k', b: [0.5, 2], x: [0.2, 4], d: 1},
      w: {label: 'width', k: 'k', b: [0.5, 2], x: [0.2, 4], d: 1},
      wl: {label: 'thickness', by: {rock: 'paddle width', swim: 'paddle width'}, k: 'len', b: [0.005, 0.1], x: [0.002, 0.5], d: F => F.w0 * 0.08},
      ll: {label: 'paddle length', k: 'len', b: [0.02, 0.5], x: [0.005, 2], d: F => F.w0 * 0.5},
      x: {label: 'x (out)', k: 'len', b: [0, 0.5], x: [0, 2], d: F => F.w0 * 0.45},
      y: {label: 'y (up)', k: 'len', b: [-0.5, 0.3], x: [-2, 2], d: F => (F.cy || 0) - F.h0 * 0.4},
      kx: {label: 'knee out', k: 'len', b: [-0.1, 1.5], x: [-2, 3], d: F => F.w0 * 0.5},
      ky: {label: 'knee up', k: 'len', b: [-0.3, 0.8], x: [-2, 3], d: F => F.h0 * 0.3},
      kz: {label: 'knee fore', k: 'len', b: [-0.3, 0.3], x: [-2, 2], d: 0},
      fx: {label: 'foot out', k: 'len', b: [0, 2], x: [-2, 4], d: F => F.w0 * 0.8},
      fy: {label: 'foot up', k: 'len', b: [-1, 0.6], x: [-4, 3], d: F => -F.h0 * 0.6},
      fz: {label: 'foot fore', k: 'len', b: [-0.3, 0.3], x: [-2, 2], d: 0},
      hook: {label: 'hook', k: 'len', b: [0, 0.2], x: [0, 1], d: 0},
      fan: {label: 'fan', k: 'len', b: [0, 1.4], x: [-2, 2], d: 0},
      kf: {label: 'knee fan', k: 'k', b: [0, 2], x: [-4, 4], d: 0},
      ff: {label: 'foot fan', k: 'k', b: [0, 3], x: [-6, 6], d: 0},
      kzk: {label: 'knee fan by z', k: 'k', b: [0, 0.2], x: [-1, 1], d: 0},
      fzk: {label: 'foot fan by z', k: 'k', b: [0, 0.2], x: [-1, 1], d: 0},
      root: {label: 'root bar', k: 'len', b: [0, 0.8], x: [0, 2], d: 0},
      amp: {label: 'amplitude', k: 'k', b: [0, 0.5], x: [0, 1.5], d: (F, p) => (p.style === 'rock' ? 0.3 : p.style === 'march' ? 0.26 : 0.22)},
      k0: {label: 'from speed', k: 'k', b: [0, 0.5], x: [0, 1], d: (F, p) => (p.style === 'rock' ? 0.2 : p.style === 'march' ? 0.15 : 0.1)},
      sk: {label: 'speed gain', k: 'k', b: [0.2, 1], x: [0, 3], d: (F, p) => (p.style === 'rock' ? 0.6 : p.style === 'march' ? 0.7 : 0.8)},
      lift: {label: 'lift', k: 'len', b: [0, 0.22], x: [0, 0.5], d: F => F.h0 * 0.07},
      step: {label: 'step phase', k: 'k', b: [0.3, 3.1], x: [0, 3.2], d: 0.9},
      side: {label: 'side phase', k: 'k', b: [0, 3.2], x: [0, 3.2], d: 0.45},
      inset: {label: 'inset', k: 'len', b: [0, 0.3], x: [-1, 1], d: F => F.w0 * 0.1},
      floor: {label: 'the floor', k: 'len', b: [-1.5, 0], x: [-4, 0], d: F => (F.cy || 0) - F.h0 * 1.4},
      th: {label: 'thickness', k: 'len', b: [0.005, 0.1], x: [0.002, 0.5], d: F => F.h0 * 0.06},
      splay: {label: 'splay out', unit: '°', k: 'k', b: [0, 60], x: [-90, 90], d: (F, p) => (p.style === 'swim' ? 23 : 31.5)},
      yaw: {label: 'yaw', unit: '°', k: 'k', b: [0, 30], x: [-60, 60], d: 8.6},
      swing: {label: 'swing on the tell', k: 'k', b: [0, 1], x: [0, 2], d: 0.35},
      drop: {label: 'drop on the strike', k: 'k', b: [0.5, 2.5], x: [0, 3.2], d: 1.7},
      wob: {label: 'wobble', k: 'k', b: [0, 0.2], x: [0, 0.5], d: 0.06},
      f: {label: 'round', unit: '°', k: 'k', b: [92, 125], x: [60, 170], d: 116},
      tuck: {label: 'tucked in', k: 'len', b: [0, 0.06], x: [0, 0.2], d: F => (F.plates ? F.plates.s * 0.14 : 0)},
      up: {label: 'foot up, hanging', k: 'len', b: [0.05, 0.6], x: [0, 3], d: F => F.h0 * 2},
      hy: {label: 'hip up', k: 'len', b: [-0.03, 0.05], x: [-0.3, 0.3], d: F => F.h0 * 0.04},
      stride: {label: 'stride', k: 'len', b: [0.02, 0.8], x: [0, 1], d: (F, p) => Math.abs(p.dz || 0.5) * 0.9},
      duty: {label: 'share of it down', k: 'k', b: [0.5, 0.8], x: [0.3, 0.95], d: 0.66},
      pace: {label: 'full steps from', unit: 'm/s', k: 'k', b: [0.1, 1], x: [0.01, 4], d: 0.5}
    },
    build: (ctx, p) => {
      if (p.style === 'tread') return platedLegs(ctx, p);
      if (p.style === 'small') return platedStubs(ctx, p);
      if (p.style === 'pace') return platedPace(ctx, p);
      if (p.style === 'grip') return platedGrip(ctx, p);
      if (p.style === 'swim' && ctx.F.plates) return platedSwim(ctx, p);
      const F = ctx.F,
        pal = ctx.pal,
        S = p.style,
        n = Math.max(1, Math.round(p.n));
      let hx = p.x; // the hips (v11.478): in the body's side where it is narrowest among them — given further out they hung beside it, one leg of a side touching for the rest (the hook's) — the knees and feet where they are asked for. The picker's stand on roots of their own across the body (root)
      if (!(p.root > 0) && (S === 'placed' || S === 'walk' || S === 'hang')) for (let k = 0; k < n; k++) {const w = F.wAt(p.z + k * p.dz) * 0.8; if (w > 0) hx = Math.min(hx, w);}
      const dx = p.x - hx;
      if (S === 'rear') {
        const l = p.len;
        for (const sx of [1, -1])
          for (let k = 0; k < n; k++)
            leg(
              ctx.P,
              pal,
              sx * F.w1 * 0.5,
              (F.cy || 0) - F.h1 * 0.4,
              p.z + k * p.dz,
              sx * F.w1 * 0.5 * l,
              -F.h1 * 0.3 * l,
              0,
              sx * F.w1 * 0.7 * l,
              -F.h1 * 1.5 * l,
              0.1 * l,
              F.w1 * 0.12 * p.w
            );
        return {legs: true, leg: F.h1 * 1.5 * l, thrust: n * F.w1 * F.h1 * 2};
      }
      if (S === 'placed') {
        for (const sx of [1, -1])
          for (let k = 0; k < n; k++) {
            const z = p.z + k * p.dz;
            leg(ctx.P, pal, sx * hx, p.y, z, sx * (p.kx + dx), p.ky, p.kz + z * p.kzk, sx * (p.fx + dx), p.fy, p.fz + z * p.fzk, p.wl, p.hook || undefined);
          }
        return {legs: true, leg: Math.hypot(p.fx, p.fy), thrust: n * 2 * p.wl * (p.kx + p.fx) * 3};
      }
      if (S === 'swim') {
        for (const sx of [1, -1]) for (let k = 0; k < n; k++) ctx.P.push(part(G.box(p.wl, p.ll, p.th), sx * p.x, p.y, p.z + k * p.dz, pal.top, {r: [0, 0, sx * p.splay * DEG]}));
        return {paddle: true, thrust: n * p.ll * p.wl * 4, area: n * p.ll * p.wl}; // paddle (v11.71): a row of swimming legs is a metachronal row, the flaps' mode
      }
      if (S === 'rock') {
        // two side meshes of n paddles each, pivoted at y, rocking against each other on the beat
        // (v11.478) about the middle of the row, each paddle run in to the body where that is narrower than they were asked to stand, and rocked no further than keeps its root in the body's side
        const meshes = [], zc = p.z + (n - 1) * p.dz / 2, cs = Math.cos(p.splay * DEG);
        let lim = p.amp;
        for (let k = 0; k < n; k++) {const z = p.z + k * p.dz, h = F.hAt(z); if (h > 0 && Math.abs(z - zc) > 1e-3) lim = Math.min(lim, h * 0.8 / Math.abs(z - zc));}
        for (const sg of [1, -1]) {
          const L = [];
          for (let k = 0; k < n; k++) {
            const z = p.z + k * p.dz, w = F.wAt(z) * 0.8, e = w > 0 ? Math.max(0, p.x - p.ll * cs / 2 - w) / cs : 0; // e: how much longer inward
            L.push(part(G.box(p.ll + e, p.th, p.wl), sg * (p.x - e * cs / 2), 0.02 + e * Math.sin(p.splay * DEG) / 2, z - zc, pal.leg || pal.top, {r: [0, sg * p.yaw * DEG * (k - (n - 1) / 2), -sg * p.splay * DEG]}));
          }
          const m = new THREE.Mesh(merge(L), ctx.mat);
          m.position.set(0, p.y, zc);
          ctx.bf.add(m);
          meshes.push(m);
        }
        const ck = ctx.clock(ctx.beat[0], ctx.beat[1]);
        return {
          anim: (t, spd) => {
            const a = lim * Math.min(1, p.k0 + spd * p.sk) * Math.sin(ck(t, spd));
            meshes[0].rotation.x = a;
            meshes[1].rotation.x = -a;
          },
          legs: true,
          leg: p.ll,
          thrust: n * p.ll * p.wl * 3
        };
      }
      const groups = [],
        mk = (sx, ks, ph) => {
          const L = [];
          const fan = p.fan || 0,
            kzk = p.kzk || 0,
            fzk = p.fzk || 0;
          for (const k of ks) {
            const z = p.z + k * p.dz,
              sp = ((n - 1) / 2 - k) * fan * (p.dz > 0 ? -1 : 1); // spread fore and aft in the order of the hips: k counts from the front when dz goes back, and to v11.478 the front leg's foot stood behind the hindmost's
            if (p.root > 0) ctx.P.push(part(G.box(p.root, p.wl * 2.2, p.wl * 2.2), 0, p.y, z, pal.top)); // the leg roots across the body (the picker)
            leg(L, pal, sx * hx, p.y, z, sx * (p.kx + dx), p.ky, p.kz + z * kzk + sp * (p.kf || 0) - (fan ? z : 0), sx * (p.fx + dx), p.fy, p.fz + z * fzk + sp * (p.ff || 0) - (fan ? z : 0), p.wl, p.hook || undefined);
          }
          const m = new THREE.Mesh(merge(L), ctx.mat);
          m.userData.sx = sx;
          m.userData.ph = ph;
          ctx.bf.add(m);
          groups.push(m);
          return m;
        };
      if (S === 'walk' || S === 'hang') {
        for (const sx of [1, -1])
          for (let grp = 0; grp < 2; grp++) {
            const ks = [];
            for (let k = grp; k < n; k += 2) ks.push(k);
            if (ks.length) mk(sx, ks, S === 'walk' ? grp * Math.PI + (sx > 0 ? 0 : HPI) : grp);
          }
        const ck = ctx.clock(ctx.beat[0], ctx.beat[1]);
        if (S === 'walk')
          return {
            anim: (t, spd) => {
              const k = Math.min(1, p.k0 + spd * p.sk),
                ph = ck(t, spd);
              for (const m of groups) legSwing(m, hx, p.y, 0, p.amp * k * Math.sin(ph + m.userData.ph));
            },
            legs: true,
            leg: Math.hypot(p.fx, p.fy),
            reach: p.fx,
            thrust: n * 2 * p.wl * (p.kx + p.fx) * 3
          };
        return {
          anim: (t, spd, st) => {
            const tell = st.tell || 0,
              strike = st.strike || 0;
            for (const m of groups) {
              const sx = m.userData.sx,
                ph = m.userData.ph;
              legSwing(m, hx, p.y, -sx * (p.wob * Math.sin(t * 0.9 + ph * 1.6) + p.swing * tell + p.drop * strike), 0.1 * Math.sin(t * 1.1 + ph * 2) * Math.min(1, spd));
            }
          },
          legs: true,
          leg: Math.hypot(p.fx, p.fy),
          reach: p.fx * 0.8,
          thrust: n * 2 * p.wl * (p.kx + p.fx) * 2
        };
      }
      // march: rows off the body's width and height, each leg its own mesh at its hip, a wave of `step` per leg and `side` between sides
      const legsM = [];
      for (const sx of [1, -1])
        for (let k = 0; k < n; k++) {
          const z = p.z + k * p.dz,
            w2 = F.wAt(z),
            h = F.hAt(z),
            hip = V3(sx * (w2 - p.inset), (F.cy || 0) - h * 0.9, z),
            LP = [];
          leg(LP, pal, 0, 0, 0, sx * p.kx, p.ky, 0, sx * p.fx, p.floor - hip.y, 0, p.wl);
          const m = new THREE.Mesh(merge(LP), ctx.mat);
          m.position.copy(hip);
          ctx.bf.add(m);
          legsM.push({m: m, ph: k * p.step + (sx > 0 ? 0 : p.side), y: hip.y});
        }
      const ck = ctx.clock(ctx.beat[0], ctx.beat[1]);
      return {
        anim: (t, spd) => {
          const k = Math.min(1, p.k0 + spd * p.sk),
            ph0 = ck(t, spd);
          for (const l of legsM) {
            const ph = ph0 + l.ph;
            l.m.rotation.x = p.amp * k * Math.sin(ph);
            l.m.position.y = l.y + p.lift * k * Math.max(0, Math.sin(ph + HPI));
          }
        },
        legs: true,
        leg: Math.hypot(p.fx, p.floor),
        thrust: n * 2 * p.wl * (p.kx + p.fx) * 3,
        mass: n * 2 * p.wl * p.wl * (p.kx + p.fx) * 2
      };
    }
  },
  keel: {
    reg:{
      ventral:{clades:['hingeshells']}
    },
    cost: 1,
    params: { // v11.70.1 (it had none): a blade w thick, h deep, l long, centred at (0, y, z)
      w: {label: 'thickness', k: 'len', b: [0.003, 0.02], x: [0.001, 0.06], d: 0.08},
      h: {label: 'depth', k: 'len', b: [0.05, 0.3], x: [0.01, 0.8], d: F => F.h0 * 0.7},
      l: {label: 'length', k: 'len', b: [0.1, 0.6], x: [0.02, 1], d: F => F.LT * 0.45},
      y: {label: 'y (up)', k: 'len', b: [-0.3, 0], x: [-0.8, 0.2], d: F => (F.cy || 0) - F.h0 * 0.75},
      z: {label: 'z (fore–aft)', k: 'z', b: [-1, 1], x: [-4, 4], d: F => F.z0 - F.LT * 0.35}
    },
    cover: (F, c, p) => ({bottom: (x, z) => (Math.abs(x) <= p.w / 2 && z <= p.z + p.l / 2 && z >= p.z - p.l / 2 ? p.y - p.h / 2 : null)}),
    build: (ctx, p) => {
      const F = ctx.F;
      ctx.P.push(part(G.box(p.w, p.h, p.l), 0, p.y, p.z, ctx.pal.top, {c2: ctx.pal.belly}));
      return {fins: ctx.fp ? [finPlate(p.w, p.h, p.l, [{p: [0, p.y, p.z]}])] : null}; // v11.262: a plate (was streamline 0.85 and turn −0.2, by hand)
    }
  },
  // the bivalved carapace (CLADES): back (the whole trunk), small (the front half), hood (the raptors' hooded head), and since v11.25
  // placed (z0, z1, w, y, th by hand — every walker's; the defaults are the trunk's) and clam (the flicker: two translucent ellipsoid
  // halves hinged along the top). How it opens: o0 at rest plus o1 with speed, closed by tc on the tell and sc on the strike, opened
  // by tk on the tell and sk on the strike.
  valves: {
    reg:{
      back:{clades:['hingeshells'],params:['fa','fb','fw','fy','ft','o0','o1','tc','sc','tk','sk']},
      small:{clades:['hingeshells'],params:['fa','fb','fw','fy','ft','o0','o1','tc','sc','tk','sk']},
      hood:{clades:['hingeshells'],params:['kw','kl','kh','lift','o0','o1','tc','sc','tk','sk']},
      placed:{clades:['hingeshells'],params:['z0','z1','w','y','th','o0','o1','tc','sc','tk','sk']},
      clam:{clades:['hingeshells'],params:['R','sx','sy','sz','y','ox','oy','o0','o1','tc','sc','tk','sk']},
      leaves:{clades:['hingeshells'],cores:['plated'],params:['n','R','z0','o0','o1','tc','sc','tk','sk']} // v11.511: the scuttle's (plated.js platedLeaves)
    },
    cost: 3,
    paired: true,
    params: {
      n: {label: 'leaves', k: 'n', b: [6, 12], x: [4, 16], d: 8}, // as many again, smaller, in their gaps
      // back and small (v11.70.1: they had only the opening): in fractions of the body, so they follow it when the core changes — placed is the
      // same pair in metres, and stays where it is put. fa the front edge back from the body's front, fb the back edge (back: forward from the
      // tail; small: back from the front), fw the width of the body's, fy the height and ft the thickness of its height. hood: kw, kl, kh the
      // plate's width, length and thickness of the head's, lift how far it lifts open
      fa: {label: 'front edge', unit: '×body', k: 'k', b: [0, 0.2], x: [-0.2, 0.5], d: 0.02},
      fb: {label: 'back edge', by: {small: 'length'}, unit: '×body', k: 'k', b: [0, 0.7], x: [-0.2, 1], d: (F, p) => (p.style === 'small' ? 0.45 : 0.12)},
      fw: {label: 'width', unit: '×body', k: 'k', b: [0.4, 1.2], x: [0.1, 2], d: (F, p) => (p.style === 'small' ? 0.6 : 0.95)},
      fy: {label: 'height', unit: '×body', k: 'k', b: [0.3, 0.7], x: [0, 1.5], d: 0.5},
      ft: {label: 'thickness', unit: '×body', k: 'k', b: [0.03, 0.2], x: [0.01, 0.5], d: 0.09},
      kw: {label: 'width', unit: '×head', k: 'k', b: [0.8, 1.8], x: [0.3, 3], d: 1.3},
      kl: {label: 'length', unit: '×head', k: 'k', b: [0.8, 2], x: [0.3, 3], d: 1.4},
      kh: {label: 'thickness', unit: '×head', k: 'k', b: [0.08, 0.3], x: [0.02, 0.6], d: 0.16},
      lift: {label: 'lift', k: 'k', b: [0, 0.6], x: [0, 1.5], d: 0.25},
      z0: {label: 'first z', k: 'z', b: [-1, 2], x: [-4, 6], d: F => F.z0 - F.LT * 0.02},
      z1: {label: 'last z', k: 'z', b: [-3, 0], x: [-8, 4], d: F => F.z1 + F.LT * 0.12},
      w: {label: 'width', k: 'len', b: [0.1, 1], x: [0.02, 3], d: F => F.w0 * 0.95},
      y: {label: 'y (up)', k: 'len', b: [-0.3, 0.6], x: [-1, 2], d: F => (F.cy || 0) + F.h0 * 0.5},
      th: {label: 'thickness', k: 'len', b: [0.005, 0.1], x: [0.002, 0.5], d: F => F.h0 * 0.09},
      R: {label: 'valve radius', k: 'len', b: [0.05, 0.6], x: [0.01, 2], d: F => F.Rmax * 1.7},
      sx: {label: 'width', k: 'k', b: [0.3, 0.8], x: [0.1, 1.5], d: 0.5},
      sy: {label: 'squash', k: 'k', b: [0.5, 1.2], x: [0.2, 2], d: 0.85},
      sz: {label: 'stretch', k: 'k', b: [1, 2], x: [0.5, 4], d: 1.5},
      ox: {label: 'valve out', k: 'len', b: [0, 0.5], x: [0, 1], d: F => F.Rmax * 0.7},
      oy: {label: 'valve down', k: 'len', b: [-1, 0], x: [-2, 1], d: F => -F.Rmax * 1.25},
      o0: {label: 'open at rest', k: 'k', b: (F, p) => (p.style === 'leaves' ? [0.8, 1] : [0, 0.6]), x: [0, 1.2], d: (F, p) => (p.style === 'leaves' ? 0.95 : p.style === 'clam' ? 0.16 : 0.15)},
      o1: {label: 'open by speed', k: 'k', b: [0, 0.5], x: [0, 1], d: (F, p) => (p.style === 'leaves' ? 0.05 : p.style === 'clam' ? 0 : 0.25)},
      tc: {label: 'shut on the tell', k: 'k', b: [0, 1], x: [0, 1], d: (F, p) => (p.style === 'clam' || p.style === 'leaves' ? 0 : 1)},
      sc: {label: 'shut on the strike', k: 'k', b: [0, 1], x: [0, 1], d: (F, p) => (p.style === 'clam' ? 1 : 0)},
      tk: {label: 'open on the tell', k: 'k', b: [0, 0.5], x: [0, 1], d: 0},
      sk: {label: 'open on the strike', k: 'k', b: [0, 0.5], x: [0, 1], d: 0}
    },
    cover: (F, c, p) => {
      if (p.style === 'hood') {
        const H = F.H,
          zc = F.zh - H.l * 0.05,
          hl = H.l * (p.kl * 0.5),
          y = (F.hy || 0) + F.ht * 0.9 + H.h * (0.1 + p.kh * 0.5);
        return {top: (x, z) => (Math.abs(x) <= H.w * (p.kw * 0.5) && z >= zc - hl && z <= zc + hl ? y : null)};
      }
      if (p.style === 'leaves') return {};
      if (p.style === 'clam') return {top: (x, z) => (Math.abs(x) <= p.R * p.sx * 2 && Math.abs(z) <= p.R * p.sz ? p.y : null)};
      const pl = p.style === 'placed',
        wv = pl ? p.w : F.w0 * p.fw,
        zv0 = pl ? p.z0 : F.z0 - F.LT * p.fa,
        zv1 = pl ? p.z1 : p.style === 'back' ? F.z1 + F.LT * p.fb : F.z0 - F.LT * p.fb,
        y = pl ? p.y + p.th * 0.5 : (F.cy || 0) + F.h0 * (p.fy + p.ft * 0.5);
      return {top: (x, z) => (Math.abs(x) <= wv / 2 && z >= zv1 && z <= zv0 ? y : null)};
    },
    build: (ctx, p) => {
      const g = ctx.g,
        pal = ctx.pal,
        F = ctx.F,
        H = F.H,
        zh = F.zh,
        ht = F.ht,
        z0 = F.z0,
        z1 = F.z1,
        L = F.LT,
        cy = F.cy || 0,
        V = p.style;
      let vv;
      if (V === 'leaves') {
        const ease = easer(4), q = platedLeaves(ctx, p); // drawn down and lifted over a quarter of a second
        vv = {set: (k, t, B) => q.set(ease(t, k), B && B.body)}; // and the soft body under them draws itself in
      } else if (V === 'hood') {
        const Hd = new THREE.Group();
        Hd.position.set(0, (F.hy || 0) + ht * 0.9, zh - H.l * 0.3);
        g.add(Hd);
        Hd.add(
          new THREE.Mesh(
            merge([part(G.box(H.w * p.kw, H.h * p.kh, H.l * p.kl), 0, H.h * 0.1, H.l * 0.25, pal.top, {r: [0.18, 0, 0], c2: pal.joint})]),
            ctx.mat
          )
        );
        vv = {
          set: k => {
            Hd.rotation.x = -p.lift * k;
          }
        };
      } else if (V === 'clam') {
        const vg = [];
        for (const sx of [1, -1]) {
          const Gi = new THREE.Group();
          Gi.position.set(0, p.y, 0);
          g.add(Gi);
          Gi.userData.sx = sx;
          Gi.add(new THREE.Mesh(merge([part(G.sph(p.R, 7, 5), sx * p.ox, p.oy, 0, pal.valve || pal.top, {s: [p.sx, p.sy, p.sz], c2: pal.top})]), ctx.mat));
          vg.push(Gi);
        }
        vv = {
          set: k => {
            for (const Gi of vg) Gi.rotation.z = Gi.userData.sx * k;
          }
        };
      } else {
        const pl = V === 'placed',
          wv = pl ? p.w : F.w0 * p.fw,
          zv0 = pl ? p.z0 : z0 - L * p.fa,
          zv1 = pl ? p.z1 : V === 'back' ? z1 + L * p.fb : z0 - L * p.fb,
          yv = pl ? p.y : cy + F.h0 * p.fy,
          th = pl ? p.th : F.h0 * p.ft;
        vv = valves(g, pal, zv0, zv1, wv, yv, th);
        if (ctx.eyeStyle === 'valve')
          for (const Gi of g.children.slice(-2)) {
            const sx = Gi.userData.sx;
            const E = [], S = eyeSkin(), q = ctx.eyeP, face = part(G.box(wv / 2, th, zv0 - zv1), sx * wv / 4, 0, 0, pal.valve || pal.top, {c2: pal.joint}); // the valve itself, as builders.js valves makes it: these two are set in its face, by the edge
            eye(E, ctx, sx * wv * q.vx, q.vy, (zv0 - zv1) * q.vf, sx * 0.2, 1, 0.1, q.vs);
            eye(E, ctx, sx * wv * q.vx, q.vy, -(zv0 - zv1) * q.vb, sx * 0.2, 1, 0.1, q.vs2);
            if (face.m) {eyeSkinAdd(S, face); eyesIn(E, S);}
            Gi.add(new THREE.Mesh(merge(E), ctx.mat));
          }
      }
      return {
        anim: (t, spd, st, B) => {
          const tell = st.tell || 0,
            strike = st.strike || 0;
          const br = spd < VALVE.still ? VALVE.lift * (0.5 + 0.5 * Math.sin(TAU * t / VALVE.p)) : 0; // v11.232: at rest the valves breathe — lifted and lowered over VALVE.p s (t is the creature's own clock, t0 on: out of step with its neighbours)
          vv.set(st.soft ? 0 : (p.o0 + br + p.o1 * Math.min(1, spd * 0.5)) * (1 - p.tc * tell - p.sc * strike) + p.tk * tell + p.sk * strike, t, B); // st.soft (v11.66): clamped shut through the moult — the soft body hides inside (PLANET); v11.232: at a threat (a freezer) and in the moult's last hour too
        },
        armour: V === 'small' ? 0.2 : V === 'clam' ? 0.1 : 0.4,
        mass: V === 'leaves' ? p.R * p.R * p.R * 0.16 : V === 'clam' ? p.R * p.R * p.R * 0.4 : F.w0 * F.h0 * 0.1 * (V === 'hood' ? H.l : V === 'placed' ? p.z0 - p.z1 : L) * 1.2,
        area: F.w0 * F.h0 * 0.2
      };
    }
  },
  // the swimming flaps (the paddlers): np a side in three phased rows, from z0 back to z1, pivoted at (±px, py), each `len` out at the
  // widest, `w` wide, `th` thick, raked back; the defaults are the trunk's own (v11.25: placed by hand for the comb)
  flaps: {
    reg:{
      sides:{clades:['hingeshells']},
      vertical:{clades:['hingeshells']},
      rear:{clades:['hingeshells']},
      oars:{clades:['hingeshells'],cores:['plated'],params:['np','z0','z1','f','tuck','ox','oy','oz','len','w','amp','lag','side','crest','cl','cw']} // v11.511: a row of hard paddles from under the plates' hems (plated.js)
    },
    cost: 4,
    paired: true,
    params: {
      f: {label: 'round', unit: '°', k: 'k', b: [100, 125], x: [60, 170], d: 112}, // oars: where the row is, degrees round from the back
      tuck: {label: 'tucked in', k: 'len', b: [0, 0.03], x: [0, 0.2], d: F => (F.plates ? F.plates.s * 0.1 : 0)},
      ox: {label: 'out', k: 'k', b: [0, 1], x: [-1, 1], d: 0.52},
      oy: {label: 'down', k: 'k', b: [0, 1], x: [-1, 1], d: 0.85},
      oz: {label: 'back', k: 'k', b: [0, 1], x: [-1, 2], d: 0.45},
      lag: {label: 'lag along it', unit: 'rad', k: 'k', b: [0.5, 1.5], x: [0, 3.2], d: 1.05},
      side: {label: 'lag of a side', unit: 'rad', k: 'k', b: [0, 1.6], x: [0, 3.2], d: 0},
      crest: {label: 'fins on the back', k: 'n', b: [0, 10], x: [0, 16], d: 0},
      cl: {label: 'their length', k: 'len', b: [0.03, 0.2], x: [0.01, 0.5], d: F => F.h0 * 0.5},
      cw: {label: 'their width', k: 'len', b: [0.01, 0.1], x: [0.005, 0.3], d: F => F.h0 * 0.24},
      np: {label: 'flaps a side', k: 'n', b: [4, 13], x: [3, 20], d: 9},
      z0: {label: 'first z', k: 'z', b: [-1, 2], x: [-4, 6], d: (F, p) => (p.style === 'rear' ? F.z0 - F.LT * 0.45 : F.z0 - F.LT * 0.05)},
      z1: {label: 'last z', k: 'z', b: [-3, 0], x: [-8, 4], d: F => F.z1 + F.LT * 0.05},
      px: {label: 'pivot out', k: 'len', b: [0, 0.3], x: [0, 2], d: (F, p) => (p.style === 'vertical' ? F.h0 : F.w0) * 0.35},
      py: {label: 'pivot up', k: 'len', b: [-0.3, 0.3], x: [-1, 1], d: (F, p) => (p.style === 'vertical' ? 0 : -F.h0 * 0.08) + (F.cy || 0)},
      len: {label: 'length', k: 'len', b: [0.03, 1], x: [0.01, 3], d: F => F.w0 * 0.85},
      w: {label: 'width', k: 'len', b: [0.01, 0.3], x: [0.005, 1.5], d: F => F.w0 * 0.32},
      th: {label: 'thickness', k: 'len', b: [0.001, 0.05], x: [0.0005, 0.3], d: 0.07},
      rake: {label: 'rake', unit: 'rad', k: 'k', b: [0, 0.6], x: [0, 1.2], d: 0.35}, // radians (flapRow turns by it as it is): to v11.69 it wore the comb's 'rake °' off the shared name table
      amp: {label: 'amplitude', k: 'k', b: [0.2, 0.7], x: [0, 1.2], d: 0.5}
    },
    build: (ctx, p) => {
      if (p.style === 'oars') return platedOars(ctx, p);
      const g = ctx.g,
        pal = ctx.pal,
        F = ctx.F,
        flaps = [],
        np = p.np;
      let fg = g;
      if (p.style === 'vertical') {
        fg = new THREE.Group();
        fg.rotation.z = HPI;
        g.add(fg);
      }
      const hw = p.style === 'vertical' ? u => lerp(F.h0, F.h1, u) * 0.5 : u => lerp(F.w0, F.w1, u) * 0.5;
      // on the body there is (v11.478): the row no longer than the trunk, each root at the trunk's own side, the hinge inside the narrowest of them
      const at = p.style === 'vertical' ? F.hAt : F.wAt, zf = isFinite(F.z0) ? F.z0 : F.nose, zb = isFinite(F.z1) ? F.z1 : F.tail, a0 = clamp(p.z0, zb + 0.02, zf - 0.01), a1 = clamp(p.z1, zb + 0.01, zf - 0.02);
      let px = p.px;
      const hz = (u, z) => {const h = at(z); return h > 0 ? Math.min(hw(u), h) : hw(u);};
      for (let k = 0; k < np; k++) {const u = (k + 0.5) / np; px = Math.min(px, hz(u, a0 + (a1 - a0) * u) * 0.8);}
      for (const sx of [1, -1]) for (let ph = 0; ph < 3; ph++) flaps.push(flapRow(fg, pal, np, ph, 3, sx, px, p.py, a0, a1, p.len, p.w, p.th, p.rake, hz));
      const ck = ctx.clock(ctx.beat[0], ctx.beat[1]);
      return {
        anim: (t, spd) => {
          flapWave(flaps, ck(t, spd), p.amp, spd);
        },
        thrust: np * 2 * (p.style === 'rear' ? 0.5 : 1) * p.len * p.w * Math.sqrt(ctx.beat[0] + ctx.beat[1]) * 0.5,
        area: np * p.w * p.th * 2,
        fins: ctx.fp ? flapRowFins(np, p, hw) : null // v11.262: every flap a plate that steadies (was turn 0.5 and streamline 0.9 upright, by hand); its drag the paddles' own, as a tail's lobes' is
      };
    }
  },
  weapon: {
    reg:{
      claws:{clades:['hingeshells'],params:['x','y','z','len','w','pitch','yaw','n','snap','blade','armLen','h']},
      spears:{clades:['hingeshells']},
      fold:{clades:['hingeshells'],params:['x','y','z','len','w','pitch','yaw','n','snap','blade','armLen','h']},
      whips:{clades:['hingeshells']},
      ram:{clades:['hingeshells'],params:[]}, // no geometry and no numbers: the blow is the head's, its strength combat.js RAM's (v11.70.1: left bare — a reach control moved the ram's derived reach 4.6 → 8.1)
      combs:{clades:['hingeshells'],params:['x','y','z','n','seg','teeth','tl','len','w']}
    },
    cost: 4,
    paired: true,
    // placed at (±x, y, z) — snap hangs it from the belly there — turned by pitch (down) and yaw (out) in degrees, len and w scaling the pieces, n the teeth on a claw
    // (combs, v11.25: the filter feeder's frontal appendages — n jointed segments of `seg` with `teeth` fine spines of tl each, swept slowly)
    params: {
      x: {label: 'x (out)', k: 'len', b: [0, 0.3], x: [0, 1], d: (F, p) => F.H.w * (p.style === 'spears' ? 0.42 : p.style === 'whips' ? 0.4 : p.style === 'combs' ? 0.25 : 0.3)},
      y: {label: 'y (up)', k: 'len', b: [-0.3, 0.15], x: [-1, 1], d: (F, p) => (F.hy || 0) - F.ht * (p.style === 'spears' ? 0.7 : p.style === 'fold' ? 0.55 : 0.5)},
      seg: {label: 'segment', k: 'len', b: [0.05, 0.3], x: [0.01, 1], d: F => F.H.l * 0.85},
      teeth: {label: 'teeth', k: 'n', b: [3, 12], x: [1, 20], d: 7},
      tl: {label: 'tooth length', k: 'len', b: [0.05, 0.3], x: [0.01, 1], d: F => F.H.h * 1.2},
      z: {
        label: 'z (fore–aft)',
        k: 'z',
        b: [-0.5, 1.2],
        x: [-4, 4],
        d: (F, p) => F.zf - F.H.l * (p.style === 'spears' ? 0.3 : p.style === 'whips' ? 0.2 : p.style === 'fold' ? 0.15 : 0.1)
      },
      len: {label: 'length', k: 'k', b: [0.4, 2.2], x: [0.1, 4], d: 1},
      w: {label: 'width scale', k: 'k', b: [0.4, 2], x: [0.1, 4], d: 1},
      pitch: {label: 'pitch', unit: '°', k: 'k', b: [-60, 60], x: [-180, 180], d: 0},
      yaw: {label: 'yaw', unit: '°', k: 'k', b: [-60, 60], x: [-180, 180], d: 0},
      n: {label: 'count', k: 'n', b: [3, 8], x: [1, 14], d: 5},
      snap: {label: 'snap to the body', k: 'b', d: false},
      // on a plated body (v11.511): the spears are two folding blades, each on two arms from (sx in, sy up, sz behind) its hinge, which is at x, y, z; h the arms' half width; the whips grow from a jointed limb (the same three) and are r thick at the root
      blade: {label: 'blade', k: 'len', b: [0.1, 0.4], x: [0.02, 0.8], d: F => F.LT * 0.36},
      armLen: {label: 'its arms', k: 'len', b: [0.08, 0.34], x: [0.02, 0.6], d: F => F.LT * 0.25},
      h: {label: 'their thickness', k: 'len', b: [0.005, 0.03], x: [0.002, 0.1], d: F => F.LT * 0.024},
      sx: {label: 'root in', k: 'len', b: [0, 0.1], x: [-0.5, 0.5], d: F => F.H.w * 0.2},
      sy: {label: 'root up', k: 'len', b: [-0.05, 0.05], x: [-0.3, 0.3], d: 0},
      sz: {label: 'root behind', k: 'len', b: [0, 0.25], x: [0, 0.6], d: F => F.LT * 0.19},
      r: {label: 'thick at the root', k: 'len', b: [0.004, 0.03], x: [0.001, 0.1], d: F => F.LT * 0.0125}
    },
    build: (ctx, p) => {
      const g = ctx.g,
        pal = ctx.pal,
        F = ctx.F,
        H = F.H,
        L = F.LT,
        W = p.style,
        arms = [],
        ln = p.len,
        wd = p.w;
      let whips = null,
        combs = null;
      let y = p.y;
      if (p.snap && ctx.bottom && W !== 'whips') {
        const b = ctx.bottom(p.x, p.z);
        if (b !== null) y = b;
      }
      const root = sx => {
        const R = new THREE.Group();
        R.position.set(sx * p.x, y, p.z);
        R.rotation.set(p.pitch * DEG, sx * p.yaw * DEG, 0);
        g.add(R);
        return R;
      };
      if (F.plates && (W === 'claws' || W === 'fold')) for (const sx of [1, -1]) {if (ctx.bf && !ctx.fp) arms.push(platedClaws(ctx, p, root(sx), sx));}
      else if (W === 'claws')
        for (const sx of [1, -1]) {
          const U = new THREE.Group();
          root(sx).add(U);
          const d = V3(sx * 0.2, -0.4, 1).normalize(),
            Lu = H.l * 0.9 * ln;
          U.add(
            new THREE.Mesh(
              merge([
                part(G.box(H.w * 0.15 * wd, Lu, H.w * 0.17 * wd), (d.x * Lu) / 2, (d.y * Lu) / 2, (d.z * Lu) / 2, pal.top, {dir: d, c2: pal.belly}),
                part(G.sph(H.w * 0.11 * wd, 5, 4), d.x * Lu, d.y * Lu, d.z * Lu, pal.joint)
              ]),
              MAT
            )
          );
          const Lw = new THREE.Group();
          Lw.position.set(d.x * Lu, d.y * Lu, d.z * Lu);
          U.add(Lw);
          const e = V3(-sx * 0.15, -0.8, 0.6).normalize(),
            Ll = H.l * 0.85 * ln,
            LP = [
              part(G.box(H.w * 0.11 * wd, Ll, H.w * 0.12 * wd), (e.x * Ll) / 2, (e.y * Ll) / 2, (e.z * Ll) / 2, pal.top, {dir: e, c2: pal.belly})
            ];
          const nt = Math.max(1, Math.round(p.n));
          for (let i = 0; i < nt; i++) {
            const f = (i + 0.5) / nt;
            LP.push(
              part(G.cone(H.w * 0.02 * wd, H.w * 0.2 * wd, 4), e.x * Ll * f, e.y * Ll * f + 0.03, e.z * Ll * f - 0.1, pal.joint, {
                r: [-HPI - 0.5, 0, 0]
              })
            );
          }
          Lw.add(new THREE.Mesh(merge(LP), MAT));
          arms.push({A: U, B: Lw, sx: sx, kind: 'claw'});
        }
      else if (W === 'spears' && F.plates) for (const sx of [1, -1]) {if (ctx.bf && !ctx.fp) arms.push(platedBlades(ctx, p, root(sx), sx));}
      else if (W === 'spears')
        for (const sx of [1, -1]) {
          const S = new THREE.Group();
          root(sx).add(S);
          const Ls = L * 0.45 * ln;
          S.add(
            new THREE.Mesh(
              merge([
                part(G.cyl(H.w * 0.03 * wd, H.w * 0.07 * wd, Ls, 5), 0, 0, Ls * 0.5, pal.joint, {r: [HPI, 0, 0]}),
                part(G.cone(H.w * 0.06 * wd, H.w * 0.3 * wd, 4), 0, 0, Ls + H.w * 0.12 * wd, pal.claw || pal.joint, {r: [HPI, 0, 0]})
              ]),
              MAT
            )
          );
          S.rotation.x = Math.PI * 0.92;
          arms.push({A: S, sx: sx, kind: 'spear'});
        }
      else if (W === 'fold')
        for (const sx of [1, -1]) {
          const A = new THREE.Group();
          root(sx).add(A);
          const d = V3(sx * 0.4, -0.12, 1).normalize(),
            Lm = H.l * 0.8 * ln;
          A.add(
            new THREE.Mesh(
              merge([
                part(G.box(H.w * 0.18 * wd, Lm, H.w * 0.2 * wd), (d.x * Lm) / 2, (d.y * Lm) / 2, (d.z * Lm) / 2, pal.top, {dir: d, c2: pal.belly}),
                part(G.sph(H.w * 0.12 * wd, 5, 4), d.x * Lm, d.y * Lm, d.z * Lm, pal.joint)
              ]),
              MAT
            )
          );
          const B = new THREE.Group();
          B.position.set(d.x * Lm, d.y * Lm, d.z * Lm);
          A.add(B);
          const e = V3(sx * 0.25, 0, -1).normalize(),
            Lp = H.l * 0.75 * ln;
          B.add(
            new THREE.Mesh(
              merge([
                part(G.box(H.w * 0.1 * wd, Lp, H.w * 0.12 * wd), (e.x * Lp) / 2, (e.y * Lp) / 2, (e.z * Lp) / 2, pal.top, {dir: e}),
                part(G.cone(H.w * 0.04 * wd, H.l * 0.5 * ln, 4), e.x * Lp, e.y * Lp, e.z * Lp + H.l * 0.2 * ln, pal.claw || pal.joint, {
                  r: [HPI, 0, 0]
                })
              ]),
              MAT
            )
          );
          arms.push({A: A, B: B, sx: sx, kind: 'fold'});
        }
      else if (W === 'combs' && F.plates) combs = ctx.bf && !ctx.fp ? platedCombs(ctx, p, y) : null;
      else if (W === 'combs') {
        combs = [];
        const ns = Math.max(1, Math.round(p.n)),
          nt = Math.max(1, Math.round(p.teeth));
        for (const sx of [1, -1]) {
          const C = new THREE.Group();
          C.position.set(sx * p.x, y, p.z);
          g.add(C);
          const CP = [];
          let q0 = V3(0, 0, 0),
            d = V3(sx * 0.4, -0.12, 1).normalize();
          for (let sg = 0; sg < ns; sg++) {
            const Ls = p.seg * ln,
              q = q0.clone().addScaledVector(d, Ls),
              w0 = p.w * H.w * 0.1 * (1 - 0.2 * sg);
            CP.push(part(G.box(w0, Ls, w0 * 1.17), (q0.x + q.x) / 2, (q0.y + q.y) / 2, (q0.z + q.z) / 2, pal.top, {dir: d}));
            CP.push(part(G.sph(w0 * 0.58, 5, 4), q.x, q.y, q.z, pal.joint));
            for (let i = 0; i < nt; i++) {
              const f = (i + 0.5) / nt,
                o = q0.clone().lerp(q, f);
              CP.push(part(G.box(0.05, p.tl, 0.05), o.x, o.y - p.tl * 0.46, o.z, pal.comb || pal.joint, {r: [0.15, 0, sx * 0.12]}));
            }
            q0 = q;
            d = V3(d.x * 0.7, d.y - 0.28, d.z * 0.85).normalize();
          }
          C.add(new THREE.Mesh(merge(CP), ctx.mat));
          combs.push({C: C, sx: sx});
        }
      } else if (W === 'whips' && F.plates) {
        const n = Math.max(3, Math.round(p.n)), R = Math.hypot(p.x, y), phi = Math.atan2(p.x, y), ws = Array.from({length: n}, (_, k) => 2 * p.r * Math.pow(1 - (k / n) * 0.97, 1.15));
        whips = armRing(g, 2, p.z, R, p.seg * n * ln, 2 * p.r, pal.flap, n, 0.02, {ks: 70, damp: 9, cosMax: 0.5, seg: (w0, w1, l, k) => {const e = ctx.far ? PLT.pixel / ctx.s : 0.004; return pltWhip(pal, Math.max(w0, e), k === n - 1 ? e : Math.max(w1, e), l, k, !!ctx.far);}, plan: [{phi: -phi, sp: 0.2, ws: ws}, {phi: phi, sp: 0.2, ws: ws}]});
        if (ctx.bf && !ctx.fp) for (const sx of [1, -1]) pltRoot(ctx, [sx * (p.x - p.sx), y + p.sy, p.z - p.sz], [sx * (p.x - p.sx * 0.2), y - p.r * 0.8, p.z - p.sz * 0.22], [sx * p.x, y, p.z], p.r * 1.2);
      } else if (W === 'whips')
        whips = armRing(g, 2, p.z, p.x, L * 0.7 * ln, H.w * 0.09 * wd, pal.top, 5, 0.02, {
          ks: 70,
          damp: 9,
          cosMax: 0.5,
          c2: pal.belly,
          plan: [
            {phi: -1.9, sp: 0.2},
            {phi: 1.9, sp: 0.2}
          ]
        });
      let lt = -1;
      const still = easer(1.5); // it lies on the ground, and its whips with it (v11.511)
      const anim = (t, spd, st) => {
        const tell = st.tell || 0,
          strike = st.strike || 0,
          go = lt < 0 ? 1 : 1 - Math.exp(-5 * clamp(t - lt, 0, 0.1));
        lt = t;
        if (!st.limb) for (const a of arms) { // limb: weapons.js has the limbs, and turns them itself
          if (a.kind === 'blade') platedCarry(a, go, spd, tell, strike, st.low > 0 || st.soft > 0);
          else if (a.kind === 'hand') pltHands(a, W, tell, strike);
          else if (a.kind === 'claw') {
            a.A.rotation.x = -0.6 * tell + 0.8 * strike;
            a.A.rotation.y = a.sx * (0.4 * tell - 0.25 * strike);
            a.B.rotation.x = -0.5 * tell + 1.1 * strike;
          } else if (a.kind === 'spear') a.A.rotation.x = Math.PI * 0.92 - 0.5 * tell - 2.5 * strike;
          else {
            a.A.rotation.y = a.sx * (0.3 * tell - 0.45 * strike);
            a.B.rotation.y = -a.sx * 2.6 * strike;
          }
        }
        if (whips) ringPose(whips, st.limb ? 0 : 0.35 - 0.2 * tell - 0.3 * strike, st.limb ? 0 : 0.08 * (1 - strike) * (1 - still(t, st.low || 0)), t * 0.9); // a whip in weapons.js's hands: its chain has its own spread and bend (wpnTurn)
        // the combs (v11.80.1, the person on a hingeshell curving: "the top part of the hingeshell comb does not sway with the hingeshell"): rigid
        // geometry in a group, so it cannot lag the way a chain does — it is swung at its root instead by the body's own turn and acceleration
        // (COMB_LAG, st.turn and st.acc from fx.js bodyPose, eased there), on top of the slow sweep it always had. A pair of long frontal appendages
        // in water trail the turn and fold back as the animal accelerates; nothing else about them changes.
        if (combs) {
          const tw = clamp((st.turn || 0) * COMB_LAG.yaw, -COMB_LAG.max, COMB_LAG.max),
            aw = clamp((st.acc || 0) * COMB_LAG.acc, -COMB_LAG.max, COMB_LAG.max);
          for (const c of combs) {
            c.C.rotation.x = -0.15 + 0.25 * Math.sin(t * 0.5) + aw + Math.max(1.75 * ((c.sx > 0 ? st.w0 : st.w1) || 0), 1.3 * (st.sv || 0)); // v11.497 (straining.js): folded back under the head to be wiped, and stowed there where there is nothing to strain
            c.C.rotation.y = c.sx * (0.1 + 0.15 * Math.sin(t * 0.5 + 1)) - tw;
          }
        }
      };
      return {
        anim: anim,
        limbs: arms.length ? {style: W, arms: arms, rest: !F.plates ? null : W === 'spears' ? [PLB.rest, 0, 0] : PLH[W].rest} : W === 'ram' ? {style: W, arms: arms, face: [H.w / 2, F.hy || 0, H.h, F.nose]} : whips ? {style: W, arms: arms, rig: whips} : null, // what weapons.js strikes with: the nodes that turn, and through them the drawn pieces; a ram's is the head's own front, half its width, its middle, its height and how far forward; a whip's is its chains
        rig: whips,
        reach: (F.plates && (W === 'claws' || W === 'fold') ? p.armLen + p.blade + p.z - F.nose : F.plates && W === 'spears' ? p.blade + p.z - F.nose : F.plates && W === 'whips' ? p.seg * Math.round(p.n) + p.z - F.nose : W === 'spears' ? L * 0.45 : W === 'whips' ? L * 0.7 : W === 'combs' ? p.seg * p.n * 0.8 : H.l * 1.6) * ln,
        area: W === 'ram' ? 0 : H.w * H.l * 0.1 * wd,
        filter: W === 'combs' ? 2 * Math.max(1, Math.round(p.n)) * p.seg * ln * p.tl : 0 // v11.85 (PLANKTON §11): the two combs' sieve — n segments of seg with teeth tl long, the plane each sweeps
      };
    }
  },
  // v11.25: the raised head of the ringmouth crawlers (the watcher): a sphere on the mantle carrying a forward pair of eyes and
  // three more (five in all), turning slowly to look about (swing/nod, at rates f/fn); the body's own collar of eyes stays below it
  head: {
    reg:{
      turret:{clades:['ringmouths']}
    },
    cost: 3,
    params: {
      y: {label: 'y (up)', k: 'len', b: [0.2, 1], x: [0, 3], d: F => (F.anchors.head ? F.anchors.head.y : F.Rmax * 1.1)},
      z: {label: 'z (fore–aft)', k: 'z', b: [-0.5, 1], x: [-4, 4], d: F => (F.anchors.head ? F.anchors.head.z : F.nose * 0.5)},
      R: {label: 'head radius', k: 'len', b: [0.15, 0.6], x: [0.05, 2], d: F => (F.anchors.head ? F.anchors.head.R : F.Rmax * 0.7)},
      sy: {label: 'squash', k: 'k', b: [0.7, 1.1], x: [0.4, 1.5], d: 0.9},
      n: {label: 'eyes', k: 'n', b: [3, 5], x: [2, 5], d: 5},
      er: {label: 'eye radius', k: 'len', b: [0.03, 0.5], x: [0.01, 1], d: F => (F.anchors.head ? F.anchors.head.R * 0.2 : F.Rmax * 0.14)},
      ex: {label: 'eyes out', k: 'k', b: [0.3, 0.8], x: [0, 1.2], d: 0.56},
      ey: {label: 'eyes up', k: 'k', b: [0, 0.5], x: [-0.5, 1], d: 0.24},
      ez: {label: 'eyes fore', k: 'k', b: [0.4, 1], x: [0, 1.5], d: 0.8},
      swing: {label: 'swing', k: 'k', b: [0, 0.8], x: [0, 1.5], d: 0.45},
      nod: {label: 'nod', k: 'k', b: [0, 0.3], x: [0, 0.8], d: 0.12},
      f: {label: 'swing rate', k: 'k', b: [0.2, 1], x: [0.05, 3], d: 0.45},
      fn: {label: 'nod rate', k: 'k', b: [0.1, 0.8], x: [0.05, 3], d: 0.3}
    },
    build: (ctx, p) => {
      const pal = ctx.pal,
        R = p.R,
        head = new THREE.Group();
      head.position.set(0, p.y, p.z);
      ctx.bf.add(head);
      const HP = [part(G.sph(R, 8, 6), 0, 0, 0, palk(pal, 'mantle', 'flesh', 'top'), {s: [1, p.sy, 1], c2: pal.belly})];
      const on = (x, y, z) => {const k = R / Math.max(1, Math.hypot(x, y / p.sy, z)); return [x * k, y * k, z * k];}; // a place given in head radii, brought in to the head's skin if it is off it (v11.478: the two at the back stood 4 cm clear)
      const look = (e, r) => {for (const sx of e[0] ? [1, -1] : [1]) eye(HP, ctx, sx * e[0], e[1], e[2], sx * e[0], e[1], e[2], r, 'big');};
      look(on(p.ex, p.ey, p.ez), p.er);
      look(on(0, 0.68, 0.72), p.er * 0.53);
      if (p.n > 3) look(on(0.84, 0.6, 0.48), p.er * 0.47);
      if (HP[0].m) {const S = eyeSkin(); eyeSkinAdd(S, HP[0]); eyesIn(HP, S);}
      head.add(new THREE.Mesh(merge(HP), ctx.mat));
      return {
        anim: t => {
          head.rotation.y = p.swing * Math.sin(t * p.f);
          head.rotation.x = p.nod * Math.sin(t * p.fn + 1);
        },
        mass: (4 / 3) * Math.PI * R * R * R * p.sy,
        area: Math.PI * R * R * p.sy * 0.5
      };
    }
  }
};

// the registry, read (v11.70). A part's styles and clades are its reg's (the first style is the default); which of a part's params a style
// reads is the style's `params` (the lab shows only these; none listed: all) — PSTYLE to v11.69.
for(const k in PARTS){const d=PARTS[k];d.styles=Object.keys(d.reg);d.clades=[];for(const st of d.styles)for(const c of d.reg[st].clades)if(d.clades.indexOf(c)<0)d.clades.push(c);}
function paramsFor(kind,style){const d=PARTS[kind];if(!d)return [];const r=d.reg[style];return (r&&r.params)||Object.keys(d.params);}
// A parameter as its readers want it — the lab's panel today; next the editor at conception, which prices a child's diff from these
// (LINEAGE.md §6), and direct manipulation, which hangs a handle on each: {key, label, unit, k, b, x, d, val, lo, hi, b0, b1} with the bands
// resolved against the frame and in the spec's units (a 'len' or a 'z' is multiplied by the core's reference length). owner: a part kind or a
// core kind; p: the part (or the core) the value is read off. k is the type: 'n' a count, 'k' a plain number, 'len' a length and 'z' a
// place along the body (metres), 'b' a switch, 's' one of opts, 'l' a list the panel edits elsewhere (a profile) or not at all.
function paramOf(owner,key,p,F){const d=PARTS[owner]||CORES[owner],q=d&&d.params[key];if(!q)return null;
  const o={key:key,label:(q.by&&p&&q.by[p.style])||q.label||key,unit:q.unit!==undefined?q.unit:q.k==='len'||q.k==='z'?'m':'',k:q.k,opts:q.opts,d:q.d,val:p?p[key]:undefined};
  if(q.x&&F){const qb=bandOf(q,F,p),mul=q.k==='len'||q.k==='z'?F.L:1;o.b=qb.b;o.x=qb.x;o.lo=qb.x[0]*mul;o.hi=qb.x[1]*mul;o.b0=qb.b[0]*mul;o.b1=qb.b[1]*mul;}
  return o;}
function paramsOf(owner,p,F){return (PARTS[owner]?paramsFor(owner,p.style):Object.keys(CORES[owner].params)).map(k=>paramOf(owner,k,p,F));}
// Where each part's faces lie in the body's one mesh, taken before its merge (v11.487; eating.js takes a body apart by it): the triangles before each piece, and how many pieces
// are the core's. On a playing tape the pieces have no faces to count (parts.js LAZY_G), so the count is recorded with the merges and handed back
function cutRanges(P,nCore){const T=GEO_TAPE;if(T!==null&&T.play){const r=T.list[T.i++];if(!r||!r.cut)throw new Error('the build tape: entry '+(T.i-1)+' is not a part count');return r.cut;}
  const off=new Int32Array(P.length+1);for(let i=0;i<P.length;i++){const g=P[i].g,n=g.index?g.index.count:g.attributes.position?g.attributes.position.count:0;off[i+1]=off[i]+Math.floor(n/3);}
  const cut={off:off,core:nCore};if(T!==null)T.list.push({cut:cut});return cut;}
// ---------- compile ----------
// spec → {g, anim, hit, rigs}: the same object every hand builder returns. s: the build scale (spec.s by default); pal: the palette
// (the spec's coat by default — a PAL key, or the palette itself). The static parts of the core and the parts merge into one body
// mesh; the moving parts add their own; each part's anim hook runs every frame after the core's, in the order of the spec.
function compile(spec, s, pal, opt) {
  spec = fillSpec(spec);
  s = s || spec.s || 1;
  pal = pal || (typeof spec.coat === 'string' ? PAL[spec.coat] : spec.coat) || PAL.softP;
  const g = new THREE.Group(),
    P = [],
    core = CORES[spec.core.kind],
    mat = spec.mat === 'glass' ? MATT : MAT, // glass: the translucent small things (the flicker, the drifters) — every mesh, the rigs too
    ctx = {
      g: g,
      P: P,
      pal: pal,
      spec: spec,
      core: spec.core,
      beat: spec.core.beat || [1.5, 0.9],
      s: s,
      mat: mat,
      far: !!(opt && opt.far), // the light form for the far bake (v11.506; below, far)
      clocks: [],
      clock: (f0, f1) => {
        const c = swimClock(f0, f1);
        ctx.clocks.push(c);
        return c;
      }
    };
  // the body frame (v11.18): a group that carries the hull and every part that rides it — fins, tail, the mouth's cap — so the
  // slowbloods' body sway (the tail part's `body`) moves all of it, not the merged hull alone; the rigs stay in g (they are skinned in
  // the creature's frame) and any rig flagged `ride` has its rest points yawed with the frame after the hooks have posed it
  const bf = new THREE.Group();
  g.add(bf);
  ctx.bf = bf;
  const F = core.build(ctx, spec.core);
  prepCtx(ctx, F, spec);
  ctx.split = !!(opt && opt.split) && !F.finish; // the lab's build (below): an appendage makes its own rig (v11.255)
  ctx.limbs = []; // in play the appendages' chains, made one rig after the parts
  const hooks = [],
    rigs = [],
    hit = F.hit.slice(),
    hitOwn = hit.map(h => h.own ? spec.parts.findIndex(p => p.kind === h.own) : -1), // which part each hit capsule belongs to (−1: the core); the covering is read off it (v11.54, COMBAT.md §2)
    soft = core.soft ? new THREE.Group() : null;
  // the shelled ringmouths carry the soft body in its own group so it can withdraw (buildCoil); the shell mesh is added first
  const built = [],
    nCore = P.length,
    own = g.children.concat(bf.children).filter(o => o !== bf); // the core's own meshes (the float's bodies, the bell's core)
  for (const p of spec.parts) {
    const def = PARTS[p.kind];
    if (!def) {
      built.push(null);
      continue;
    }
    const n0 = P.length,
      c0 = g.children.length,
      d0 = bf.children.length;
    const r = def.build(ctx, p) || {};
    r.P = [n0, P.length];
    r.C = [c0, g.children.length];
    r.D = [d0, bf.children.length];
    built.push(r);
    r.nodes = g.children.slice(c0).concat(bf.children.slice(d0)); // the objects this part added (v11.57: a lost part hides them; the references survive the reorder below)
    if (r.rig) rigs.push(r.rig);
    if (r.hit)
      for (const h of r.hit) {
        hit.push(h);
        hitOwn.push(spec.parts.indexOf(p));
      }
    if (r.anim) hooks.push(r.anim);
  }
  if (ctx.limbs.length) { // every appendage of the body one rig, one draw (v11.255): its chains posed by each part's own hook
    const rig = makeRig([].concat(...ctx.limbs.map(L => L.segd)), mat, [].concat(...ctx.limbs.map(L => L.chains)));
    rig.limb = true;
    rig.ride = true;
    rigRest(rig);
    g.add(rig.mesh);
    rigs.push(rig);
  }
  if (F.ride) spineRide(F.ride, P, nCore, [].concat(...built.map(r => (r ? r.nodes : []))), rigs.map(r => r.mesh)); // the spine bent (v11.246): the parts ride it
  g.scale.setScalar(s); // before the seat: it reads the scale (SEAT.near is metres)
  const held = rigs.slice(), roots = seatParts(P, nCore, built, rigs, spec.parts.map(p => p.kind), g, own); // every piece on the body (v11.251): the floating pulled in, the arms' roots found; a chain body's onto its head, which they ride (v11.478)
  if (roots) {seatRoots(held, roots); for (const rig of held) rigRest(rig);}
  const cut = cutRanges(P, nCore); // where each piece's faces will lie in the body's one mesh (v11.487, eating.js: a dead body is eaten part by part)
  const split = !!(opt && opt.split) && !F.finish; // the lab: every part's static geometry as its own mesh, so a part can be lit up under the cursor (not on a chain body: its parts ride the root segment)
  let body;
  if (F.finish) {
    // a chain body (the eel): the core skins the rig over the finished part list and the rig's mesh is the body
    const rig = F.finish(P, mat);
    rigs.unshift(rig);
    body = rig.mesh;
  } else body = new THREE.Mesh(merge(split ? P.slice(0, nCore) : P), mat);
  const onPlates = F.plates && !F.plates.stiff ? pltOf(split ? P.slice(0, nCore) : P, F.plates) : null; // a hingeshell's body is its plates, each stiff (v11.511, plated.js): which of them each corner goes with
  if (soft) {
    soft.add(body);
    bf.add(soft);
  } else bf.add(body);
  if (split)
    for (const r of built) {
      if (!r) continue;
      r.meshes = g.children.slice(r.C[0], r.C[1]).concat(bf.children.slice(r.D[0], r.D[1]));
      if (r.P[1] > r.P[0]) {
        const m = new THREE.Mesh(merge(P.slice(r.P[0], r.P[1])), mat);
        body.add(m); // v11.252: a child of the body, so it breathes with it (a mantle's pulse, a coil's breath) as the merged body does in play — beside it, the flesh swelled over it
        r.meshes.push(m);
      }
    }
  // draw order: the body before the parts that were added while building (fins, tails, skirts, rigs), as the hand builders had it
  bf.children.splice(bf.children.indexOf(soft || body), 1);
  bf.children.unshift(soft || body);
  const pat=patternOf(spec);g.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position)patternOn(o.geometry,pat);}); // the texel pattern on every mesh of the body, the rigs' too (v11.41; the far LOD gets it in creatures_ai.js spawn)
  const B = {body: body, soft: soft, frame: bf},
    ca = F.anim;
  const chainBody = F.finish ? rigs[0] : null; // the eel's chain is its body: it is not on a skin
  const brX = easer(BREATH_RIDE.rate), brY = easer(BREATH_RIDE.rate), brZ = easer(BREATH_RIDE.rate);
  const anim = (t, spd, st) => {
    st = st || {};
    if (BREATH_RIDE.on) for (const rig of rigs) for (const c of rig.chains) if (c.bdx !== 0 || c.bdy !== 0 || c.bdz !== 0) {const R = c.restL; for (let k = 0; k <= c.n; k++) {R[k * 3] -= c.bdx; R[k * 3 + 1] -= c.bdy; R[k * 3 + 2] -= c.bdz;} c.bdx = c.bdy = c.bdz = 0;} // last frame's breath off (a hook that poses anew overwrites it anyway)
    if (ca) ca(t, spd, st, B);
    for (const h of hooks) h(t, spd, st, B);
    if (roots) seatRoots(held, roots);
    // the rigs' roots ride the breath (v11.255, BREATH_RIDE): a mantle's pulse, a coil's breath scale the body's mesh and every part merged into
    // it (the eyes), but a rig is skinned beside it — the arms stood still while the flesh round their roots swelled and shrank. Each chain is
    // moved whole by what the body's scale does to its root, so the arm keeps its shape and its root keeps to the skin
    const bsx = brX(t, body.scale.x), bsy = brY(t, body.scale.y), bsz = brZ(t, body.scale.z); // the scale through a low-pass (BREATH_RIDE.rate): the breath (a 2 s beat) passes, the jet's squeeze (a jolt in a frame or two) does not — it folded the held ring (test/anim.js "nor by the jet")
    if (BREATH_RIDE.on && (Math.abs(bsx - 1) > 1e-6 || Math.abs(bsy - 1) > 1e-6 || Math.abs(bsz - 1) > 1e-6)) {
      const ox = body.position.x + (soft ? soft.position.x : 0), oy = body.position.y + (soft ? soft.position.y : 0), oz = body.position.z + (soft ? soft.position.z : 0);
      for (const rig of rigs) {
        if (rig === chainBody) continue;
        const k = 1 - (rig.hold || 0); // a ring held on the jet goes with the body whole (physics.js SIM.hold): it does not ride
        if (!(k > 0)) continue;
        for (const c of rig.chains) {
          const R = c.restL, dx = (R[0] - ox) * (bsx - 1) * k, dy = (R[1] - oy) * (bsy - 1) * k, dz = (R[2] - oz) * (bsz - 1) * k;
          for (let k = 0; k <= c.n; k++) {R[k * 3] += dx; R[k * 3 + 1] += dy; R[k * 3 + 2] += dz;}
          c.bdx = dx; c.bdy = dy; c.bdz = dz;
        }
      }
    }
    const yw = bf.rotation.y;
    if (yw !== 0) {
      const cs = Math.cos(yw),
        sn = Math.sin(yw);
      for (const rig of rigs) {
        if (!rig.ride) continue;
        for (const c of rig.chains) {
          const R = c.restL;
          for (let k = 0; k <= c.n; k++) {
            const x = R[k * 3],
              z = R[k * 3 + 2];
            R[k * 3] = cs * x + sn * z;
            R[k * 3 + 2] = cs * z - sn * x;
          }
        }
      }
    }
  };
  // the grip (v11.31, combat.js): where this body takes hold of another and how, read off its parts — a slowblood's jaws at the mouth,
  // a ringmouth's arms closing on what the beak is at, a hingeshell's claws (the weapon, else the plate mouth as a clamp). In the
  // authoring frame like the hit capsules; the group's scale carries it. No mouth, or a rasp, a slit or a peck: no grip — it stings or
  // it does not fight
  let grip = null;
  const cl = spec.clade;
  spec.parts.forEach((p, i) => {
    const r = built[i];
    if (!r) return;
    const y = isFinite(p.y) ? p.y : 0;
    if (p.kind === 'weapon' && (p.style === 'claws' || p.style === 'spears' || p.style === 'fold' || p.style === 'whips')) grip = {kind: 'claws', at: [0, y, p.z + (r.reach || 0) * 0.5]};
    else if (p.kind === 'mouth' && !grip && p.style !== 'rasp' && p.style !== 'slit' && p.style !== 'peck')
      grip = {kind: cl === 'slowbloods' ? 'jaw' : cl === 'hingeshells' ? 'claws' : 'arms', at: [0, y, p.z + (p.style === 'plates' && p.where === 'probe' ? p.plen : 0)]};
    if (F.plates && p.kind === 'mouth' && p.where === 'probe' && grip && grip.kind === 'claws' && grip.at[2] === p.z + p.plen) grip.at[1] = y - p.dip * p.plen; // at the hose's end, which hangs
  });
  if (grip && grip.kind === 'arms' && !rigs.length) grip.kind = 'jaw'; // a beak with no arms to hold with bites like a jaw
  // The edge and the coverings (v11.54, COMBAT.md §2 — pass 1 of injury as states): what this body cuts with, and what each of its hit
  // capsules is covered by, both read off the parts so a fight can ask whether the one gets through the other (combat.js EDGE). The edge is the
  // weapon's if it has one, else the mouth's: a beak, a rasp, the hingeshells' shredding mouthparts, or the slowbloods' petals by their `edge`
  // (hold, cut, point, crush). A covering is by clade — ringmouths skin, slowbloods hide (plate under `plates`), hingeshells plate (shell under
  // the big valves), drifters skin — and a shell part's own capsule is shell. gape: the mouth's radius at the world scale, what it can take whole.
  let edge = null, gape = 0;
  const hasPlates = spec.parts.some(p => p.kind === 'plates'), bigValves = spec.parts.some(p => p.kind === 'valves' && (p.style === 'back' || p.style === 'hood' || p.style === 'placed' || p.style === 'leaves'));
  for (const p of spec.parts) {
    if (p.kind === 'weapon') { if (p.style === 'spears') edge = 'point'; else if (p.style === 'claws' || p.style === 'fold' || p.style === 'whips') edge = 'claws'; else if (p.style === 'ram') edge = 'ram'; }
    else if (p.kind === 'mouth' && !edge) { if (p.style === 'beak' || p.style === 'blades') edge = p.style; else if (p.style === 'rasp') edge = 'rasp'; else if (p.style === 'plates') edge = 'shred'; else if (p.style === 'tentacles' || p.style === 'hole' || p.style === 'wedges') edge = p.edge || 'hold'; }
    if (p.kind === 'mouth' && !gape) gape = (p.style === 'tentacles' || p.style === 'hole' || p.style === 'wedges' ? p.r : p.style === 'peck' ? p.r : p.R) || 0;
  }
  const base = cl === 'slowbloods' ? (hasPlates ? 'plate' : 'hide') : cl === 'hingeshells' ? (bigValves ? 'shell' : 'plate') : 'skin';
  const shellIdx = spec.parts.findIndex(p => p.kind === 'shell');
  if (spec.hit) { hitOwn.length = 0; spec.hit.forEach((h, i) => hitOwn.push(h.own ? spec.parts.findIndex(p => p.kind === h.own) : i === 0 && shellIdx >= 0 ? shellIdx : -1)); } // a spec's own hit list: the shell's capsule first (coil, great, ortho); a tail's marked own: 'tail' (fin, ridge, abyssal, basker; v11.57)
  const coverOf = i => (i < 0 ? base : spec.parts[i].kind === 'shell' ? 'shell' : spec.parts[i].kind === 'tail' || spec.parts[i].kind === 'fins' ? 'skin' : base), // a fin or a tail is skin on any clade (COMBAT.md §2)
    cover = hitOwn.map(coverOf);
  // No capsule past the nose (v11.54). Measured against the real hulls (the CHANGELOG's table): every lathe's capsule, the cores' formulas and the
  // kept hand lists alike, ended 0.5–0.7 of a body unit past the frame's nose — 2 m of capsule in front of the ridge's mouth, 1.6 of the basker's — so
  // two bodies touched and pushed apart before a mouth reached the other, and a hold's rope, which stops closing at the contact, held the prey
  // that far off the jaws for good. The mouth sits at F.nose (its default z); a capsule's surface now ends there. The tail end is left alone.
  const hitF = (spec.hit || hit).map(h => {
    const o = {a: h.a.slice(), b: h.b.slice(), r: h.r, k0: h.k0 === undefined ? -1 : h.k0, k1: h.k1 === undefined ? -1 : h.k1}; // k0, k1: the links it rides (physics.js worldShapes)
    if (F.ride) for (const e of [o.a, o.b]) {const d = F.ride(e[2]); e[1] += d[0]; e[2] += d[1];} // a bent body's capsules ride it (v11.246)
    if (isFinite(F.nose)) { if (o.a[2] + o.r > F.nose) o.a[2] = F.nose - o.r; if (o.b[2] + o.r > F.nose) o.b[2] = F.nose - o.r; }
    return o;
  });
  if (onPlates) pltBody(F.plates, body, onPlates, hitF);
  return {g: g, anim: anim, rigs: rigs, hit: hitF, hitOwn: hitOwn, built: built, F: F, grip: grip, edge: edge, cover: cover, gape: gape * s, pat: pat, frame: bf, body: body, cut: cut, tall: null, far: core.light || spec.parts.some(p => PARTS[p.kind] && PARTS[p.kind].reg[p.style] && PARTS[p.kind].reg[p.style].light) ? () => farForm(spec, s, pal) : null}; // frame, body (v11.53): the secondary motion scales and rolls the frame (fx.js bodyPose)
}
// The far bake (creatures_ai.js spawn) of a body whose core has a light form (core.light; v11.506): the same animal at rest, built once for it with fewer
// faces — no eyes, no teeth, nothing of a hand's breadth (ctx.far: what each core and part leaves out is its own to say). Every other kind's bake is its near body whole.
// The sim's own draws (an arm's phase) are not taken for it
function farForm(spec, s, pal) {const keep = SIMR; SIMR = () => 0.5; try {const b = compile(spec, s, pal, {far: true}); b.anim(0, 0, {}); for (const r of b.rigs) rigRest(r); return b.g;} finally {SIMR = keep;}}
// A spec with every part's defaults filled and its styles resolved, without touching the given object.
function fillSpec(spec) {
  const out = Object.assign({}, spec),
    core = CORES[spec.core.kind];
  out.pattern=Object.assign({kind:PATTERN_BY_CLADE[spec.clade]||'none'},PATTERN_DEF,spec.pattern||{}); // the texel pattern (v11.41): by clade unless the spec says
  const c = Object.assign({}, spec.core);
  for (const k in core.params) if (c[k] === undefined && typeof core.params[k].d !== 'function') c[k] = core.params[k].d;
  for (const k in core.params) if (c[k] === undefined) c[k] = core.params[k].d(c); // a default read off the others (the trunk's z0 from L)
  out.core = c;
  // the frame the defaults are read from: a dry build against a throwaway list
  const dry = {P: [], g: new THREE.Group(), pal: DRY_PAL, spec: out, core: c, clock: swimClock},
    F = core.build(dry, c);
  out.parts = (spec.parts || []).map(p0 => {
    const def = PARTS[p0.kind];
    if (!def) return p0;
    const p = Object.assign({}, p0);
    if (!p.style || def.styles.indexOf(p.style) < 0) p.style = def.styles[0];
    for (const k of paramsFor(p.kind, p.style)) {
      if (p[k] !== undefined) continue;
      const d = def.params[k].d;
      p[k] = typeof d === 'function' ? d(F, p) : d;
    }
    return p;
  });
  return out;
}
// The grammar applied: the core must belong to the clade, every part must be allowed there, the required parts are added if missing,
// every ranged parameter is clamped to its extreme band and flagged if it left the believable one. Returns {spec, warnings}.
function validate(spec0) {
  const spec = fillSpec(spec0),
    W = [],
    gr = GRAMMAR[spec.clade],
    core = CORES[spec.core.kind];
  if (spec.coat && typeof spec.coat === 'object') {const c = spec.coat = Object.assign({}, spec.coat, {eye: EYE_C.slice()}); delete c.pupil;} // a coat kept from before v11.480 has a pale eye
  if (!gr) return {spec: spec, warnings: ['unknown clade ' + spec.clade]};
  if (gr.cores.indexOf(spec.core.kind) < 0) W.push('a ' + spec.core.kind + ' core is not a ' + spec.clade + ' body');
  const req = gr.req.filter(r => !(core.provides || []).some(k => k === r.split(':')[0])); // a core may carry a required part itself (the chain body is its own tail)
  if (core.req) for (const r of core.req) req.push(r);
  for (const r of req) {
    const [k, st] = r.split(':');
    if (!spec.parts.some(p => p.kind === k && (!st || p.style === st))) {
      const p = {kind: k},
        sf = stylesFor(k, spec.clade, spec.core.kind);
      p.style = st || sf[0];
      spec.parts.push(p);
      W.push('a ' + spec.clade.replace(/s$/, '') + ' has ' + (st ? st + ' ' : '') + k + ': added');
    }
  }
  for (const p of spec.parts) {
    const ok = stylesFor(p.kind, spec.clade, spec.core.kind); // by the core too (v11.70)
    if (!ok.length && PARTS[p.kind] && stylesFor(p.kind, spec.clade).length) W.push('a ' + spec.core.kind + ' cannot carry ' + p.kind + ((core.provides || []).indexOf(p.kind) >= 0 ? ': it is its own' : '')); // warned, not removed: the lab's part indices are the spec's (it removes them itself when the core changes)
    const heir = ok.find(st => PARTS[p.kind].reg[st].was === p.style); // a style split off per clade (v11.70.1): the numbers go with it
    if (heir) { p.style = heir; continue; }
    if (ok.length && ok.indexOf(p.style) < 0) {
      W.push(p.style + ' ' + p.kind + ' are not a ' + spec.clade.replace(/s$/, '') + "'s: " + ok[0]);
      p.style = ok[0];
      for (const k in p) if (k !== 'kind' && k !== 'style') delete p[k];
    }
  }
  spec.parts = fillSpec(spec).parts;
  const F = compileFrame(spec),
    ref = F.L;
  const clampP = (p, def, k) => {
    const q = def[k];
    if (!q || !q.x) return;
    const qb = bandOf(q, F, p),
      mul = q.k === 'len' || q.k === 'z' ? ref : 1,
      lo = qb.x[0] * mul,
      hi = qb.x[1] * mul;
    if (typeof p[k] !== 'number') return;
    if (q.k === 'z') {
      if (p[k] < lo || p[k] > hi) W.push(k + ' ' + p[k].toFixed(2) + ' is a long way from the body');
      return;
    } // a position is never clamped
    if (p[k] < lo || p[k] > hi) {
      W.push(k + ' ' + p[k].toFixed(2) + ' clamped to ' + clamp(p[k], lo, hi).toFixed(2));
      p[k] = clamp(p[k], lo, hi);
    } else if (p[k] < qb.b[0] * mul || p[k] > qb.b[1] * mul)
      W.push(k + ' ' + p[k].toFixed(2) + ' is past the believable band (' + (qb.b[0] * mul).toFixed(2) + '–' + (qb.b[1] * mul).toFixed(2) + ')');
  };
  for (const k in core.params) clampP(spec.core, core.params, k);
  for (const p of spec.parts) {
    const def = PARTS[p.kind];
    if (!def) {
      W.push('unknown part ' + p.kind);
      continue;
    }
    if (def.clades.indexOf(spec.clade) < 0) W.push(p.kind + ' is not a ' + spec.clade + ' part');
    for (const k of paramsFor(p.kind, p.style)) clampP(p, def.params, k);
  }
  if (spec.size > CLADE_LIMIT[spec.clade])
    W.push('a ' + spec.size + ' m ' + spec.clade.replace(/s$/, '') + " is past PLANET's limit (" + CLADE_LIMIT[spec.clade] + ')');
  return {spec: spec, warnings: W};
}
// a parameter's bands, which may be functions of the frame and the part (v11.25: the eye count's band is the style's)
function bandOf(q, F, p) {
  return {b: typeof q.b === 'function' ? q.b(F, p) : q.b, x: typeof q.x === 'function' ? q.x(F, p) : q.x};
}
function compileFrame(spec) {
  const dry = {P: [], g: new THREE.Group(), pal: DRY_PAL, spec: spec, core: spec.core, clock: swimClock};
  return CORES[spec.core.kind].build(dry, spec.core);
}

// ---------- derive: the numbers off the build ----------
// Closed form, no simulation (CREATOR.md, the calculator). Volume from the core's profile and the parts that carry mass; density by
// clade (shelled and armoured heavier, a gas chamber lifts); frontal area from the core and what stands out of it; thrust from the
// propulsors (a tail, fins, a skirt, flap rows, a jet from the mantle's volume), each a number the roster calibrates; the speed as
// sqrt(thrust/drag) scaled so the roster's finback reads its DEFS speed; turn against length and mass, plus what the fins add;
// no hp since v11.55 (COMBAT.md: injury is a state). mode is what the propulsors say, never a menu. Everything is at the world scale (spec.s applied).
// How far a rigid appendage in a group is swung at its root by the body's own motion (v11.80.1, the combs): rad per rad/s of the body's turn, rad
// per m/s² of its acceleration, and the stop on either. 0.22 puts a comb 15° behind through a 1.2 rad/s curve, about where the chains sit at that turn.
const COMB_LAG={yaw:0.22,acc:0.05,max:0.5};
const DERIVE_K = {
  speed: 3.16, // (3.15 to v11.261: ×1.003, the swimmers' geometric mean with the fins as plates)
  // m/s: the top speed of a 2 m body at thrust/drag 1 on a tail. v11.71: the roster's fit — the geometric mean of derived/hand over the ten tailed kinds that swim for their life or their meal (flee where a kind has one, else speed) was 1.21 at the old 3.8, spread ×1.21
  tdExp: 0.35, // speed against thrust/drag: a steady body's goes as the square root (drag ∝ v²); the beat slowing under load flattens it, and the roster's tails fit 0.35 from the darter to the abyssal
  lenExp: 0.4, // speed against length: stride per beat ∝ L, beat rate ∝ L^-0.6 (muscle strain rate; Bainbridge's fish sit near L^0.5)
  mode: {undulate: 1, flap: 1, jet: 0.95, drift: 0.4, sail: 0.25}, // the propulsor against a tail at the same thrust/drag: a metachronal row matches it (fit 0.97 over seven paddlers), a jet wastes a little more in its refill (fit 1.00 over four), a bell's pulse and a sail's windage are slow by kind
  jet: 4, // a jet's thrust per mantle volume^(2/3): the water per pulse goes as the volume and the pulse rate as 1/length. To v11.70 it was volume × 4, so thrust/drag grew with the body and the veil derived 11.7 m/s
  walk: 1.0, // a walker's Froude number: speed = walk × sqrt(g × leg). A leg is a pendulum; the five walkers that flee fit 0.59 of this at the old 0.6
  walkTD: 1.5, // a walker's grip on the ground, standing in for thrust/drag in its accel
  chamber: 0.8, // a gas-chambered shell: the drag of a wheel carried flat, and no hard jetting against a shell's own buoyancy
  chamberY: -450, // m: the deepest a gas-chambered shell can be pumped empty at (PLANET, Ringmouths: below it the chambers flood, and they implode by −800) — the body's own floor (defPhysics d.deepY, v11.223: the person, 23 Nov 2026, "no exceptions for any animal")
  flex: 1.8, // turn, a body that bends along its whole length (the chain core) against a stiff hull of the same length: the eel's hand turn was 1.9× derive's
  lobeT: 4.3, // a tail lobe's thrust per m² of lobe at amplitude 1 and beat 1 (the three lobes of tailTrio); 3 to v11.72 against no lobe drag — v11.73: refit with lobeF and lobeI so the nine tailed kinds' geometric mean of speed holds (1.002): the broad-lobed small boids −5%, the tall-lobed big bodies +6–7%
  lobeF: 0.1, // the lobes' skin friction as frontal-equivalent area per m² of lobe: six faces at Cf ~0.008 against a body cd ~0.45
  lobeI: 5, // the lobes' induced drag as frontal-equivalent area per (chord² × amp²): a lobe's lift coefficient goes with its amplitude, C_Di = C_L² / (π × aspect), aspect = lh/ll, so the cost per m² of lobe is ∝ ll/lh and the whole is ∝ ll²; the three lobes over a body cd ~0.45 at the roster's beats give 3 × 2.4/(π × 0.45)
  stemM: 40, // v11.74: a tail's stem as the muscle that swings its lobes — the lobes' thrust per m² of the stem's mean cross-section, a cap (the roster's most lobe-heavy body, the darter, runs 39 to its stem; the fin 15, the abyssal 17, the basker 22): at 40 nothing in the roster moves, and v11.73's tall lobe (lh 3.7 on the fin) is held to 0.60 of its lobes
  waste: 0.8, // v11.74: the share of a body's thrust gone at full wasting (spec.waste 1: the muscle burnt — a brooding ringmouth that has stopped feeding, line.js wasteOf; the same term could run for every starving body, not switched on). Speed goes as thrust^tdExp, so 0.8 is a top speed of 0.57 at the end
  ceilL: 60, // m: the length the speed ceiling bends at (CREATOR.md, The size ceiling, item 4). Power ∝ L³ against drag ∝ L²v³ has no ceiling, but a burst is an anaerobic store that lasts ~mass^0.25 while the time to reach speed grows faster (Hirt et al. 2017: the fastest animals are mid-sized) — past ceilL speed is flat in L
  ceilN: 4, // how sharply: the factor is (1+(L/ceilL)^n)^(-lenExp/n) — 0.999 at the abyssal's 19 m, 0.994 at 30 m, 0.93 at 60, and a 600 m body does what a 60 m one does
  accel: 1.4, // 1/s: the rate a body closes on the speed it wants, at thrust/drag 1 and 1 t (the three presets' hand numbers fit 0.97 of this)
  sac: 0.25, // v11.371: a flyer's mantle holds air for this share of its volume (birds' and pterosaurs' air sacs)
  accMass: 0.15, // accel against mass: falls with it, gently — no ceiling term: a 10⁶ t body is already at 0.12 of a 1 t one's
  turn: 8, // rad/s at 1 m long (the roster's fit over thirty kinds: 1.04, spread ×1.5 — a facing rate, the loosest of the three)
  turnExp: 0.85, // turn against length: 0.04 rad/s at 600 m needs no ceiling either
  turnMax: 8, // rad/s: a body under a metre turns as fast as it likes
  dragMin: 0.0002, // m²: no body has less (v11.505; 0.02 to then, the drag of a metre-long fish: a 30 cm one was held back like something ten times its size and derived 1–1.7 m/s, three lengths a second. Without it the small fish of v11.505 do 2.5–2.7, about eight: Bainbridge's trout and dace)
  burst: {undulate: 1.75, flap: 1.6}, // v11.75: the sprint — an anaerobic burst over the top speed, by the propulsor. A tail's is the finback's hand 1.75 (player.js to v11.74); a metachronal row's from the roster's strikers, whose strike speeds run 0.8–2.2 of their derived top (median 1.6: PLANET, hingeshells — burst and coast, the terror is the strike). A jet has none: the squeeze is its burst (jetImp); a walker's Froude speed is its ceiling; a bell and a sail have no muscle for it
  jetImp: 1.235, // v11.75: a jet's squeeze as a velocity kick, a share of the top speed (the soft-arm's hand 10 at 8.1 m/s: player.js JET_W delivers it over the first 0.18 s of each 0.5 s cycle)
  // v11.262, fins as plates (finForces; CREATOR.md Eighteenth round): each term a plate's physics, not a part's by hand
  finCf: 0.005, // a fin side's skin friction: a turbulent flat plate, 0.074 Re^-0.2, at Re ~ 6×10⁵ (0.5 m of chord at 1 m/s)
  finCn: 1.17, // a plate square to the flow (Hoerner): the drag of a fin turned across the stream goes as sin³ of its angle to it
  finEdge: 0.1, // a fin's rounded leading edge, on its thickness × its span
  finTurn: 0.1, // a turn rate's share lost per unit of steadiness margin (finForces: the fins' steadying over the body's volume, less its Munk moment), and gained per unit of instability: exp(−finTurn × margin)
  modeTurn: {jet: 1.364, flap: 0.933, undulate: 1.496}, // v11.262: a propulsor's own turning, refit with the fins as plates so each mode's roster keeps its geometric mean (the jet was 1.5, a row of paddles 0.7, a tail 1: the fins' old hand bonus, 1 + 0.15 × h × len × 3, gave the tails theirs)
  finLo: 0.6, // the most a steady body's turn is slowed (a margin past ~5: the hingeshells' paddles in pitch)
  finHi: 1.4, // the most an unstable body's is quickened
  liftA: 0.2, // rad: the angle a flat fin is held at for lift before it stalls (CL ≈ CLα × 0.2)
  jetShell: 1.417 // v11.75: × for a chambered body — its top speed is what the shell's drag and buoyancy leave (K.chamber), the squeeze is the muscle's (the coilshell's hand 7 at 4.0)
};
// Lamb's added-mass coefficients of a prolate spheroid (Hydrodynamics §373), k2 − k1 by its length over its width: what drives the Munk moment, the
// turn a body in a sideslip makes toward broadside — every streamlined body is unstable in yaw and pitch alone, and fins behind its middle steady it
const LAMB_K = [[1, 0], [1.5, 0.316], [2, 0.494], [3, 0.681], [4, 0.778], [6, 0.873], [8, 0.916], [10, 0.959], [100, 1]];
function lambK(lam) {for (let i = 1; i < LAMB_K.length; i++) if (lam <= LAMB_K[i][0]) {const a = LAMB_K[i - 1], b = LAMB_K[i]; return a[1] + ((b[1] - a[1]) * (Math.max(lam, 1) - a[0])) / (b[0] - a[0]);} return 1;}
// every fin of a body by one rule (v11.262): plates in the body's frame before the scale, the core's frame F, the body's volume V and length Lb (a
// shell's run with it: the ortho's cone). A fin is a low wing on a wall
// (its effective aspect 2b²/S, the body its mirror): its lift slope CLα = 2πA / (2 + √(A² + 4)) (Helmbold). Turned in a sideslip β (the flow from the
// side) it pushes along its normal by CLα S nx² β — about the body's middle (its volume's centroid, zc) a moment CLα S nx² (zc − z): behind the middle
// it turns the body back into the flow (steadying), ahead of it away. The body's own Munk moment 2 V (k2 − k1) turns it away. The margin is their sum
// over V: above 0 steady, below it unstable. Pitch the same with ny. Drag: both sides' friction, the edge, and a plate turned across the stream; lift:
// a flat fin (ny) held at liftA
function finForces(fins, F, V, Lb) {
  const N = 24, tl = isFinite(F.tail) ? F.tail : -1, ns = isFinite(F.nose) ? F.nose : 1;
  let wz = 0, w = 0, dmax = 0;
  for (let i = 0; i < N; i++) {const z = tl + ((ns - tl) * (i + 0.5)) / N, a = Math.max(0, F.wAt(z) || 0) * Math.max(0, F.hAt(z) || 0); wz += a * z; w += a; dmax = Math.max(dmax, 2 * Math.sqrt(a));}
  const zc = w > 0 ? wz / w : (ns + tl) / 2, lam = dmax > 0 ? (Lb || ns - tl) / dmax : 4, km = lambK(lam), K = DERIVE_K, out = {zc: zc, lam: lam, munk: 2 * V * km, drag: 0, yaw: 0, pitch: 0, dYaw: 0, dPitch: 0, lift: 0, n: 0};
  for (const q of fins) {
    if (!q || !(q.S > 0)) continue;
    const A = (2 * q.b * q.b) / q.S, cla = (TAU * A) / (2 + Math.sqrt(A * A + 4)), d = zc - q.z, sz = Math.abs(q.nz);
    out.yaw += cla * q.S * q.nx * q.nx * d;
    out.pitch += cla * q.S * q.ny * q.ny * d;
    out.dYaw += cla * q.S * q.nx * q.nx * d * d;
    out.dPitch += cla * q.S * q.ny * q.ny * d * d;
    out.lift += cla * q.S * q.ny * q.ny * K.liftA;
    if (!q.own) out.drag += q.S * 2 * K.finCf + q.t * q.b * K.finEdge * (1 - sz * sz) + q.S * K.finCn * sz * sz * sz;
    out.n++;
  }
  out.yawM = V > 0 ? (out.yaw - out.munk) / V : 0;
  out.pitchM = V > 0 ? (out.pitch - out.munk) / V : 0;
  return out;
}
// v11.309: derive builds the body to measure it, and the build draws (armRing's phases, a part's jitter): on the world's stream (util.js SIMR) that
// made the world's random future hang on how many bodies were measured — each DEFS row at load, each founder, every lab edit and new line kind in
// play (three presets struck took 32 draws off the load, and test/live.js's low tier lost its two hunts). It draws on a stream of its own now,
// seeded the same every call, so a spec derives the same numbers whenever it is asked and the world's stream is the world's
const DERIVE_SEED = 0xDE21;
function derive(spec0) {const keep = SIMR; SIMR = mulberry(DERIVE_SEED); try {return deriveBody(spec0);} finally {SIMR = keep;}}
function deriveBody(spec0) {
  const spec = fillSpec(spec0),
    s = spec.s || 1,
    gr = GRAMMAR[spec.clade] || GRAMMAR.ringmouths,
    dry = {
      P: [],
      g: new THREE.Group(),
      pal: DRY_PAL,
      spec: spec,
      core: spec.core,
      bf: new THREE.Group(),
      mat: MAT,
      clocks: [],
      clock: () => () => 0,
      fp: true, // the parts' fins as plates (v11.262)
      beat: spec.core.beat || [1.5, 0.9]
    };
  const core = CORES[spec.core.kind],
    F = core.build(dry, spec.core);
  prepCtx(dry, F, spec);
  let vol = F.volume,
    area = F.area,
    cd = F.cd,
    thrust = 0,
    turn = 0,
    armour = 0,
    chambered = false,
    legs = false,
    legLen = 0,
    reach = 0,
    cost = 1,
    jet = F.jet,
    tail = false,
    flaps = false,
    capped = 0,
    eyes = 0,
    filter = 0,
    wingS = 0,
    wingB = 0,
    zmin = F.tail,
    zmax = F.nose;
  const fins = F.fins ? F.fins.slice() : [];
  for (const p of spec.parts) {
    const def = PARTS[p.kind];
    if (!def) continue;
    let r;
    try {
      r = def.build(dry, p) || {};
    } catch (e) {
      r = {};
    }
    cost += def.cost * (def.paired || (p.kind === 'spines' && p.x > 0) || p.mirror ? 2 : 1);
    if (r.mass) vol += r.mass;
    if (r.area) area += r.area;
    if (r.thrust) thrust += r.thrust;
    if (r.turn) turn += r.turn;
    if (r.armour) armour += r.armour;
    if (r.chambered) chambered = true;
    if (r.legs) legs = true;
    if (r.leg) legLen = Math.max(legLen, r.leg);
    if (r.paddle) flaps = true;
    if (r.reach) reach = Math.max(reach, r.reach);
    if (r.fins) for (const q of r.fins) fins.push(q);
    if (r.wingS) {wingS += r.wingS; wingB = Math.max(wingB, r.wingB);} // v11.371: the wings (flight.js)
    if (r.filter) filter += r.filter; // v11.85: the sieve's area (the combs, a webbed net that sieves) — the filter feeder's intake is this × the water it passes (creatures_ai.js filterIntake)
    if (r.streamline) cd *= r.streamline;
    if (r.capped) capped = r.capped;
    if (r.extent) {
      zmin = Math.min(zmin, r.extent[0]);
      zmax = Math.max(zmax, r.extent[1]);
    }
    if (p.kind === 'tail' && p.style !== 'stub') tail = true;
    if (p.kind === 'flaps') flaps = true;
    if (p.kind === 'eyes') eyes += (p.n || 2) * (p.rows || 1);
    if (p.kind === 'head') eyes += p.n || 5;
  }
  // what the core does itself (v11.25): a chain body undulates, a bell pulses, a float sails and floats
  if (F.thrust) thrust += F.thrust;
  if (F.chambered) chambered = true;
  if (F.mode === 'undulate') tail = true;
  // to the world scale: volume with the cube, areas and thrust (a muscle's cross-section) with the square
  const FF = finForces(fins, F, vol, zmax - zmin); // v11.262: before the scale (its margins are ratios)
  const s3 = s * s * s,
    s2 = s * s,
    L = (zmax - zmin) * s;
  vol *= s3;
  area *= s2;
  filter *= s2;
  const dens = gr.density + armour * 0.6,
    mass = vol * dens;
  if (jet) thrust += Math.pow(F.volume, 2 / 3) * DERIVE_K.jet * (F.jetK || 1); // the jet: the mantle's volume per pulse, and the pulse rate falling as 1/length (a sac pulses feebly: jetK)
  thrust *= s2;
  if (spec.waste > 0) thrust *= 1 - DERIVE_K.waste * Math.min(1, spec.waste); // v11.74: a wasting body (spec.waste 0..1, a live spec's: line.js) has burnt that share of its muscle
  const SA = SPINE[spec.core.kind], fm = SA ? spineForm(SA.knots(spec.core), SA.axis || 'z', SA.free) : null; // v11.247: the shape's drag
  if (fm && fm.form !== 1) cd *= fm.form;
  const drag = Math.max(DERIVE_K.dragMin, area * cd + FF.drag * s2); // v11.262: the fins' own drag (finForces) beside the body's
  const mode = F.mode === 'sail' ? 'sail' : flaps ? 'flap' : tail ? 'undulate' : jet ? 'jet' : legs ? 'walk' : 'drift';
  // speed (v11.71, one calculator for every animal): a swimmer's top speed is K × efficiency(mode) × (thrust/drag)^tdExp × (L/2)^lenExp, under the
  // ceiling; a walker's is Froude's, sqrt(g × leg) — a leg is a pendulum, and drag is not what stops it. Everything is a named term in DERIVE_K.
  const K = DERIVE_K,
    Lc = Math.max(0.2, L),
    ceil = Math.pow(1 + Math.pow(Lc / K.ceilL, K.ceilN), -K.lenExp / K.ceilN), // neutral below ~30 m (0.994 at 30), and speed flat in L past ceilL
    td = Math.pow(thrust / drag, K.tdExp);
  let speed = mode === 'walk' ? K.walk * Math.sqrt(GRAV * Math.max(0.02, legLen * s)) : K.speed * K.mode[mode] * td * Math.pow(Lc / 2, K.lenExp) * ceil;
  if (chambered) speed *= K.chamber;
  const accel = ((K.accel * (mode === 'walk' ? K.walkTD : td)) / Math.pow(Math.max(0.3, mass), K.accMass)) * (mode === 'jet' ? 1.1 : mode === 'flap' ? 1.3 : 1);
  const swims = mode === 'undulate' || mode === 'flap' || mode === 'jet', // v11.262: the fins' margins steady a swimmer's turns, each axis by the fins acting on it; a walker pivots on its legs, a drifter does not steer
    fk = m => (swims ? clamp(Math.exp(-K.finTurn * m), K.finLo, K.finHi) : 1),
    fy = fk(FF.yawM),
    fp = fk(FF.pitchM),
    turn0 =
      (K.turn / Math.pow(Math.max(0.5, L), K.turnExp)) *
      (1 + 0.15 * turn) *
      (K.modeTurn[mode] || 1) *
      (chambered ? 0.5 : 1) *
      (F.mode === 'undulate' ? K.flex : 1),
    turnK = Math.min(K.turnMax, turn0 * Math.sqrt(fy * fp));
  const buoy = chambered ? 'floats' : mass > vol * 1.05 ? 'sinks' : 'neutral';
  const walk = legs ? K.walk * Math.sqrt(GRAV * Math.max(0.02, legLen * s)) : 0, // v11.75: the Froude speed of the legs whatever the mode (a hood swims on its flaps and walks on its legs; player.js landSpeed)
    burst = K.burst[mode] || 1, // v11.75: the sprint over the top speed (player.js sprint), by the propulsor
    jetImp = jet && !legs ? +(K.jetImp * speed * (chambered ? K.jetShell : 1)).toFixed(1) : 0; // v11.75: the squeeze's kick (player.js jetImp)
  const plausible = [];
  if (spec.size > CLADE_LIMIT[spec.clade]) plausible.push("past PLANET's size limit for the clade");
  if (spec.clade === 'hingeshells' && tail) plausible.push('a hingeshell cannot undulate');
  if (spec.clade === 'drifters' && eyes > 0) plausible.push('a drifter has no eyes');
  if (spec.clade === 'slowbloods' && !tail && !(spec.behaviour && spec.behaviour.floor)) plausible.push('a slowblood off the floor wants a tail');
  if (spec.clade === 'ringmouths' && chambered && spec.depth !== undefined && spec.depth < K.chamberY)
    plausible.push('a chambered shell cannot be pumped below ' + K.chamberY);
  if (spec.depth !== undefined && spec.depth < -200 && eyes > 8) plausible.push('many eyes below the light');
  if (thrust < 0.01) plausible.push('nothing propels it');
  if (capped) plausible.push('the lobes outrun the stem that swings them (' + Math.round(capped * 100) + '% driven)'); // v11.74: DERIVE_K.stemM
  {const A = SPINE[spec.core.kind], bl = (SPINE_BEND[spec.clade] || SPINE_BEND.ringmouths).b; // v11.246.1: bent past the clade's believable band
    if (A) {const bd = spineBend(A.knots(spec.core), A.axis || 'z'); if (bd > bl) plausible.push('bent ' + Math.round(bd) + '° at a knot, past a ' + spec.clade.replace(/s$/, '') + "'s " + bl + '°');}}
  if (L / 2 > spec.size * 1.6) plausible.push('longer than its size says (' + (L / 2).toFixed(1) + ' m half-length)');
  return {
    yawM: +FF.yawM.toFixed(2), // v11.262: the steadiness margins (finForces): the fins' steadying over the body's volume less its Munk moment, about the up axis and the side axis
    pitchM: +FF.pitchM.toFixed(2),
    liftV: buoy === 'sinks' && FF.lift > 0 ? +Math.sqrt((2 * (mass - vol) * GRAV) / (FF.lift * s2)).toFixed(2) : buoy === 'sinks' ? 999 : 0, // v11.262: m/s at which its flat fins (held at liftA) carry what it weighs in water; 999 a sinker with none, 0 a body that does not sink
    turnYaw: +Math.min(K.turnMax, turn0 * fy).toFixed(2), // v11.262: about the up axis (left and right) and the side axis (up and down), each by its fins; turn is their mean
    turnPitch: +Math.min(K.turnMax, turn0 * fp).toFixed(2),
    mass: mass < 0.05 ? +mass.toPrecision(3) : +mass.toFixed(2), // v11.505: under 50 kg to three figures; to two places a 0.2 kg flicker was 0 t, and weighed what a body with no weight is given (combat.js kgOfKind)
    volume: vol < 0.05 ? +vol.toPrecision(3) : +vol.toFixed(2),
    drag: +drag.toFixed(3),
    thrust: +thrust.toFixed(2),
    speed: +speed.toFixed(1),
    accel: +accel.toFixed(2),
    turn: +turnK.toFixed(2),
    mode: mode,
    buoyancy: buoy,
    deepY: chambered ? K.chamberY : undefined, // v11.223: the deepest the body may be (a gas-chambered one's: a shell, a float; none for any other)
    jet: jet && !legs,
    legs: legs,
    walk: +walk.toFixed(2),
    burst: burst,
    jetImp: jetImp,
    reach: +(reach * s + L * 0.5).toFixed(1),
    filter: +filter.toFixed(3), // m² of sieve (v11.85, PLANKTON §11): 0 on a body with none — the stomach then has no swarm in its model
    wingS: +(wingS * s2).toFixed(4), // m² of wing, both, and their span in m (v11.371): 0 on a body with none
    wingB: +(wingB * s).toFixed(3),
    wingM: wingS > 0 ? +((vol - DERIVE_K.sac * F.volume * s3) * dens * 1000).toFixed(2) : 0, // the flyer's mass in kg (`mass` is tonnes to the hundredth, ten kilos): the mantle's cavity, a sea ringmouth's jet, holds air (the lung), a quarter of the body
    cost: cost,
    length: +L.toFixed(2),
    trunk: +(L - (F.face || 0) * s).toFixed(2), // v11.506: the length without a head that stands out ahead of the trunk (the cups'): a squid's arms never counted in its length, and this head lies where they did
    form: fm ? +fm.form.toFixed(2) : 1, // v11.247: the shape's drag, × the core's cd (1: a swimmer's outline)
    formWhy: fm && fm.form !== 1 ? [fm.lump ? 'lumpy' : '', fm.crook ? 'bent' : '', fm.rear ? 'fat at the back' : ''].filter(x => x).join(', ') : '',
    plausible: plausible
  };
}
// The stats a species runs on: derive's. v11.71 (the person, 21 Sep 2026: one universal logic for every animal): a spec's locks (spec.stats: a hand
// value per key, CREATOR decision 2) are a tuning tool of the dev lab and nothing else — they are read only when the caller asks (locks), and only
// the dev lab's readout and its placed creature ask. Nothing that lives in the world, the player included, runs on a lock; no SPECS entry carries one.
function statsOf(spec, locks) {
  const d = derive(spec),
    o = Object.assign({}, d);
  if (locks && spec.stats) for (const k in spec.stats) if (spec.stats[k] !== undefined && spec.stats[k] !== null) o[k] = spec.stats[k];
  if (o.turn !== d.turn && d.turn > 0) {const k = o.turn / d.turn; o.turnYaw = +(d.turnYaw * k).toFixed(2); o.turnPitch = +(d.turnPitch * k).toFixed(2);} // v11.264: a locked turn moves both its rates, their ratio the fins'
  return o;
}

// ---------- the texel pattern (v11.41, PIXEL.md pass B) ----------
// In pixel mode (effects.js) a body's texels carry a pattern in body space (scene.js PIX_CLS_GLSL 'body'): stripes are bands along z, spots hashed
// clusters, plates a coarser grid with a seam, scales the same with every other row offset. By clade unless the spec's `pattern` says otherwise —
// the person's rule (PIXEL.md Decided 5): ringmouths spots, slowbloods stripes, hingeshells plates, drifters none. `scale` is cells per period,
// `tone` how much darker the mark is. It rides the geometry as a per-vertex attribute aPat (kind, scale, tone) so a shared material needs no
// per-mesh uniform; a geometry without it (an egg, a plant) reads zero and draws no pattern. The painter for a custom coat is pass D.
const PATTERNS=['none','stripes','spots','plates','scales'],PATTERN_BY_CLADE={ringmouths:'spots',slowbloods:'stripes',hingeshells:'plates',drifters:'none'},PATTERN_DEF={scale:3,tone:0.12};
function patternOf(spec){const p=spec.pattern||{};const k=PATTERNS.indexOf(p.kind||PATTERN_BY_CLADE[spec.clade]||'none');return [k<0?0:k,+(p.scale||PATTERN_DEF.scale),p.tone!==undefined?+p.tone:PATTERN_DEF.tone];}
function patternOn(geo,pat){const n=geo.attributes.position.count,old=geo.attributes.aPat;if(old&&old.count===n&&old.array[0]===pat[0]&&old.array[1]===pat[1]&&old.array[2]===pat[2])return;const a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=pat[0];a[i*3+1]=pat[1];a[i*3+2]=pat[2];}geo.setAttribute('aPat',new THREE.BufferAttribute(a,3));}
// ---------- the coat: colour by chemistry ----------
// What an animal here can be coloured with, and why (CREATOR.md, Colour). Three sources: its blood (copper: a grey-green to teal cast
// in the flesh; iron: rust and red-brown; vanadium: straw and yellow-green — PLANET), the pigments it makes itself (melanins: black,
// brown, rust — every clade; ommochromes from an amino acid: yellow through red-brown — the ringmouths' chromatophore family), and
// what it eats: carotenoids (yellow, orange, red) come only from the photosynthesisers, so they run out with the light and are absent
// entirely on the vent and chemocline food chains. Blue is a structure, not a pigment (no animal makes a blue pigment to speak of):
// rare, costly, and pointless below −20 where nothing sees it. Depth does the rest: red is free camouflage below −15 because red light
// is gone (a red animal is black there), the deep is red and black, the floor pale and cream where the bottom scatters, and the
// countershade (dark over pale) belongs to the lit water where something looks up at you. The pale keys (belly, joint, jaw) hold
// their lightness; eyes are the clade's and never move.
const COAT_BAND = [
  // by the water's depth: the tints a coat is drawn from, [hue, sat, light] with a weight; the picker mixes the band's tints
  {
    h: -15,
    name: 'the sunlit shallows',
    tints: [
      [170, 0.28, 0.42, 1],
      [95, 0.22, 0.4, 0.6],
      [40, 0.45, 0.48, 0.5],
      [20, 0.5, 0.4, 0.3],
      [200, 0.2, 0.3, 0.4]
    ],
    belly: 0.78,
    contrast: 0.55
  },
  {
    h: -60,
    name: 'the shelf',
    tints: [
      [175, 0.24, 0.36, 1],
      [110, 0.2, 0.34, 0.5],
      [30, 0.35, 0.36, 0.5],
      [15, 0.4, 0.32, 0.4],
      [200, 0.12, 0.26, 0.3]
    ],
    belly: 0.72,
    contrast: 0.5
  },
  {
    h: -200,
    name: 'the slope',
    tints: [
      [10, 0.45, 0.28, 1],
      [25, 0.3, 0.24, 0.6],
      [190, 0.12, 0.22, 0.4],
      [0, 0.02, 0.1, 0.6]
    ],
    belly: 0.5,
    contrast: 0.3
  },
  {
    h: -450,
    name: 'the dark rim',
    tints: [
      [5, 0.5, 0.2, 1],
      [0, 0.02, 0.07, 1],
      [30, 0.15, 0.15, 0.3]
    ],
    belly: 0.28,
    contrast: 0.15
  },
  {
    h: -800,
    name: 'the dark',
    tints: [
      [0, 0.02, 0.05, 1],
      [5, 0.4, 0.14, 0.6],
      [30, 0.05, 0.3, 0.3]
    ],
    belly: 0.16,
    contrast: 0.05
  }
];
const COAT_DIET = {
  // what the food adds: a carotenoid warmth needs the photosynthesisers; a vent or chemocline diet is pale
  browser: {hue: 35, sat: 0.12, note: 'a grazer of the lit water: carotenoids, a warm cast'},
  hunter: {hue: 0, sat: 0, note: 'a hunter: what its prey ate, faded'},
  filter: {hue: 45, sat: 0.06, note: 'a filter feeder: a little of everything'},
  vent: {hue: 0, sat: -0.15, note: 'a vent or chemocline diet: no carotenoids at all — pale, or iron-red'},
  floor: {hue: 25, sat: -0.05, note: 'a floor dweller: the colour of its floor, mottled'}
};
const COAT_BLOOD = {ringmouths: [172, 0.32], slowbloods: [14, 0.55], hingeshells: [58, 0.3], drifters: [200, 0.1]}; // the drifters: no blood pigment to speak of (translucent)
// ---------- a coat by its pigments (v11.267; v11.268 as tabs of whole palettes — CREATOR.md Twenty-first and Twenty-second rounds) ----------
// The person, 1 Dec 2026: "more color selection, while still being within the 'believable' range. Then … open it up to the non-believable range"; asked,
// by pigment, and a nonsense colour cosmetic and unmarked. Each pigment is one of the Colour section's sources (CREATOR.md): its ramp t (0..1) through
// its stops [hue, light], its richness r (0..1) the saturation between its bounds; `clades` who carry it (none: any), `why` its chemistry in a line.
// A ringmouth's shell and band take only the water's minerals (PLANET: a shell's colour is not the animal's choice); the blood is the clade's.
const COAT_PIGMENTS = {
  melanin: {stops: [[22, 0.05], [26, 0.2], [34, 0.48]], sat: [0.06, 0.4], clades: null, why: 'melanin: black, brown, tan. Every animal makes it, on any food'},
  carotenoid: {stops: [[2, 0.34], [22, 0.46], [48, 0.56]], sat: [0.45, 0.85], clades: null, why: 'carotenoid: red, orange, yellow. Only from food grown in the light; red reads black below 15 m'},
  ommochrome: {stops: [[8, 0.18], [22, 0.34], [42, 0.52]], sat: [0.35, 0.75], clades: ['ringmouths'], why: 'ommochrome: red-brown to yellow. The ringmouths\' own chromatophores, on any food'},
  blood: {stops: null, sat: null, clades: ['ringmouths', 'slowbloods', 'hingeshells'], why: 'its blood showing through: copper teal, iron rust, vanadium straw'},
  structure: {stops: [[215, 0.32], [195, 0.45], [168, 0.58]], sat: [0.25, 0.65], clades: null, why: 'structure: blue to green. Thin layers, not a pigment; rare, and blank below 20 m'},
  pale: {stops: [[38, 0.6], [44, 0.76], [50, 0.92]], sat: [0.02, 0.22], clades: null, why: 'pale: white to cream. Little or no pigment'},
  mineral: {stops: [[0, 0.07], [28, 0.2], [14, 0.33], [40, 0.74]], sat: [0.1, 0.55], clades: null, why: 'mineral: sulfide black, manganese, rust, lime. A shell is the water\'s chemistry'}
};
const COAT_MINERAL = {ringmouths: ['shell', 'band']}; // the keys only the water's minerals paint
// the pigments a slot (its first key) may take on a clade, in the table's order
function coatPigments(clade, key) {
  if ((COAT_MINERAL[clade] || []).indexOf(key) >= 0) return ['mineral'];
  return Object.keys(COAT_PIGMENTS).filter(id => id !== 'mineral' && (!COAT_PIGMENTS[id].clades || COAT_PIGMENTS[id].clades.indexOf(clade) >= 0));
}
// a pigment's colour at t along its ramp and r of its richness, for a clade (its blood's hue)
function pigmentRgb(id, t, r, clade) {
  const P = COAT_PIGMENTS[id], b = COAT_BLOOD[clade] || [0, 0.1];
  const st = P.stops || [[b[0], 0.2], [b[0], 0.45], [b[0], 0.72]], sa = P.sat || [b[1] * 0.4, Math.min(0.9, b[1] * 1.1)];
  const x = clamp(t, 0, 1) * (st.length - 1), i = Math.min(st.length - 2, Math.floor(x)), f = x - i;
  return hsl2rgb(lerp(st[i][0], st[i + 1][0], f), lerp(sa[0], sa[1], clamp(r, 0, 1)), lerp(st[i][1], st[i + 1][1], f));
}
// a whole coat from one colour (v11.268; the person, 1 Dec 2026: "when you pick a color, you should be picking a pallete for the entire creature by
// default"): the body that colour; the belly the countershade (paler, duller); the marks (ridge, plates, legs, rim, comb, lines, core) a darker step; a hingeshell's valves a half step;
// the soft parts (arms, web, fins, flaps, float, crest) a softer one. Every key the coat carries and the table does not name keeps its colour (eyes,
// mouths, claws, the pale joints and jaw — the blood's); a ringmouth's shell and band keep theirs, the water's, unless `all` (a nonsense colour paints
// every key the table names)
const COAT_ROLE = {top: 'body', mantle: 'body', flesh: 'body', body: 'body', bell: 'body', belly: 'belly', ridge: 'dark', plate: 'dark', leg: 'dark', comb: 'dark', rim: 'dark', line: 'dark', core: 'dark', arm: 'soft', web: 'soft', fin: 'soft', flap: 'soft', float: 'soft', crest: 'soft', valve: 'mid', shell: 'shell', band: 'shell'}; // valve: a hingeshell's valves, most of what is seen of it
function coatFromColour(clade, base, rgb, all) {
  const out = coatFill(base, clade), q = rgb2hsl(rgb), h = q[0], sa = q[1], l = q[2], keep = all ? [] : COAT_MINERAL[clade] || [];
  const by = {body: rgb, belly: hsl2rgb(h + 6, sa * 0.45, l < 0.82 ? lerp(l, 0.82, 0.6) : lerp(l, 0.97, 0.5)), /* a pale back's belly paler still */ dark: hsl2rgb(h - 6, Math.min(1, sa * 0.9), l * 0.6), soft: hsl2rgb(h + 3, sa * 0.85, Math.min(0.95, l * 0.92 + 0.03)), mid: hsl2rgb(h - 3, sa * 0.85, l * 0.8), shell: hsl2rgb(h, sa * 0.6, lerp(l, 0.75, 0.3))};
  for (const k in out) {const role = COAT_ROLE[k]; if (!role || !Array.isArray(out[k]) || keep.indexOf(k) >= 0 || (role === 'shell' && !all)) continue; out[k] = by[role].map(x => +clamp(x, 0, 1).toFixed(4));}
  return out;
}
// the palettes a tab offers: a pigment's ramp at four places and three richnesses; the nonsense tab every twelfth of the wheel
const COAT_GRID = {t: [0.08, 0.36, 0.64, 0.92], r: [0.35, 0.7, 1]};
function coatTab(clade, base, tab) {
  if (tab === 'free') {const out = []; for (let i = 0; i < 12; i++) out.push(coatFromColour(clade, base, hsl2rgb(i * 30, 0.75, i % 2 ? 0.42 : 0.56), true)); return out;}
  const out = [];
  for (const r of COAT_GRID.r) for (const t of COAT_GRID.t) out.push(coatFromColour(clade, base, pigmentRgb(tab, t, r, clade), false));
  return out;
}
// ---------- the coat by the place's chemistry (v11.66) ----------
// PLANET, Cross-clade rules: shell colour is water chemistry, read by place — rust where dissolved iron meets oxygen on the basalt (rock in
// the lit water), cream calcite on the reef (the lime rind's own ground: the shallows' rock where the surf strikes), black iron sulfide below
// the chemocline and at the vents, manganese-dark on the plain (the mud below the light); and darker where the rock is fresh (SEAFLOOR §2: reading
// `young` tints an island's life without an island id). A kind's PAL entry is its preset; the class shifts it. What shifts is by clade
// (COAT_CHEM_KEYS): a hingeshell's whole exoskeleton mineralises, so every plate key moves; the other clades' rows are empty until their own
// passes decide what their pigment does (a ringmouth's shell, a slowblood's plates are the candidates). Two more classes are states, not places:
// `soft` (the moult: the whole animal pale, the bleached coat of v11.8) and `shed` (the cast carapace: dull, drying). The pale keys (joint, belly,
// jaw) keep their lightness where the class darkens; eyes, mouths and claws never move (PAL_FIXED, as palVariant). coatClassAt reads the
// class off the ground's height, the water's depth and the fields; creatures_ai.js spawn caches a geometry per kind and class.
const COAT_CHEM_KEYS = {hingeshells: ['top', 'belly', 'flap', 'plate', 'leg', 'valve', 'rim', 'shell', 'comb', 'gut'], ringmouths: ['shell', 'band'], slowbloods: [], drifters: []}; // ringmouths (v11.225, VARIETY §5): the shell takes the water's chemistry (PLANET), the flesh is the blood's
const hueNear = (a, b) => a - b > 180 ? a - 360 : a; // v11.511: a hue as the one the short way round from b: a violet grey (the hook's, 288) blended straight to rust's 14 came out green
const COAT_CLASSES = {
  rust: (c, k) => [lerp(hueNear(c[0], 14), 14, 0.6), lerp(c[1], 0.55, 0.5), c[2] * 0.95],
  lime: (c, k) => [lerp(hueNear(c[0], 40), 40, 0.5), c[1] * 0.55, lerp(c[2], 0.72, 0.3)], // seen 15 Sep 2026 at 0.45/0.78/0.5: the hose in the forest read bleached, a soft one; toned to a cream cast
  sulfide: (c, k) => [c[0], c[1] * 0.5, PAL_PALE[k] ? c[2] * 0.75 : c[2] * 0.5],
  mn: (c, k) => [lerp(hueNear(c[0], 30), 30, 0.3), c[1] * 0.4, PAL_PALE[k] ? c[2] * 0.8 : c[2] * 0.6],
  d: (c, k) => [c[0], c[1] * 0.9, PAL_PALE[k] ? c[2] * 0.9 : c[2] * 0.78], // the young suffix: fresh basalt, darker
  soft: (c, k) => [c[0], c[1] * 0.35, lerp(c[2], 0.86, 0.7)],
  shed: (c, k) => [c[0], c[1] * 0.6, PAL_PALE[k] ? c[2] * 0.9 : lerp(c[2], 0.7, 0.35)]
};
// the class at a place: h the ground's height, y the animal's depth, f the fields there. '' is the preset — and '' for a clade whose key
// list is empty (nothing would move, and a class is a geometry in the cache)
function coatClassAt(h, y, f, clade, cz) { // cz: a basin's chemocline over the place (world.js chemoAt), or none
  if (clade && !(COAT_CHEM_KEYS[clade] || []).length) return '';
  const sulf = (cz !== undefined && cz !== null && y < cz) || f[FI.heat] > 0.3, // under a chemocline or at the vents (v11.96: the -450 to v11.95)
    lime = h > -26 && f[FI.sub] > 0.55 && f[FI.expo] > 0.35,
    rust = !lime && f[FI.sub] > 0.55 && h > -80,
    mn = !sulf && h < -250 && (f[FI.flow] > 0.6 || (f[FI.sub] > 0.55 && f[FI.young] < 0.3)); // v11.97 (DEEP §2): manganese where the floor is swept pavement or crusted old rock; the ooze and the apron leave the preset (to v11.96 any mud below -200)
  let cls = sulf ? 'sulfide' : lime ? 'lime' : rust ? 'rust' : mn ? 'mn' : '';
  if (f[FI.young] > 0.4 && !sulf) cls += 'd';
  return cls;
}
// the palette shifted by a class (a place's, or 'soft'/'shed'), for a clade; the same object back when nothing in it moves
function coatChem(pal, cls, clade) {
  if (!cls || !pal) return pal;
  const state = cls === 'soft' || cls === 'shed',
    keys = state ? Object.keys(pal) : COAT_CHEM_KEYS[clade] || [],
    place = state ? null : COAT_CLASSES[cls.replace(/d$/, '')],
    young = !state && /d$/.test(cls);
  if (!state && !place && !young) return pal;
  const out = Object.assign({}, pal);
  let moved = false;
  for (const k of keys) {
    const c = pal[k];
    if (!Array.isArray(c) || (PAL_FIXED[k] && cls !== 'shed')) continue; // a cast carapace's eyes are cuticle, pale as the rest (seen 15 Sep 2026: black beads on a shed trap read alive)
    let h = rgb2hsl(c);
    if (state) h = COAT_CLASSES[cls](h, k);
    else {
      if (place) h = place(h, k);
      if (young) h = COAT_CLASSES.d(h, k);
    }
    out[k] = hsl2rgb(h[0], clamp(h[1], 0, 1), clamp(h[2], 0.02, 0.97));
    moved = true;
  }
  return moved ? out : pal;
}
// A coat drawn for a clade at a depth on a diet: the palette keys the clade's builders read. rng: a seeded generator (mulberry(seed)).
// f (v11.66): the fields at the place — the chemistry class shifts the drawn coat as it shifts a preset (coatChem)
function coatFor(clade, depth, diet, rng, f) {
  rng = rng || Math.random;
  let band = COAT_BAND[0];
  for (const b of COAT_BAND) if (depth <= b.h) band = b;
  const blood = COAT_BLOOD[clade] || [0, 0],
    dt = COAT_DIET[diet] || COAT_DIET.hunter;
  // pick a tint by weight, pull it toward the blood a little, then the diet
  let W = 0;
  for (const t of band.tints) W += t[3];
  let x = rng() * W,
    tint = band.tints[0];
  for (const t of band.tints) {
    x -= t[3];
    if (x <= 0) {
      tint = t;
      break;
    }
  }
  let h = lerp(tint[0], blood[0], 0.35),
    sa = clamp(lerp(tint[1], blood[1], 0.3) + dt.sat, 0.02, 0.9),
    li = tint[2] * (0.85 + 0.3 * rng());
  if (dt.hue && dt.sat > 0) h = lerp(h, dt.hue, 0.25);
  const top = hsl2rgb(h, sa, li),
    belly = hsl2rgb(h + 8, sa * 0.5, lerp(li, band.belly, band.contrast + 0.35)),
    dark = hsl2rgb(h - 10, sa * 0.8, li * 0.6);
  const pale = hsl2rgb(blood[0], blood[1] * 0.6, 0.74),
    paleJ = hsl2rgb(blood[0], blood[1] * 0.7, 0.68);
  const pal = {
    top: top,
    belly: belly,
    mantle: top,
    flesh: top,
    arm: hsl2rgb(h + 4, sa * 0.9, li * 1.05),
    ridge: dark,
    web: hsl2rgb(h, sa * 0.7, li * 0.9),
    plate: dark,
    band: hsl2rgb(blood[0], blood[1], 0.28),
    rust: hsl2rgb(14, 0.55, 0.32),
    shell: hsl2rgb(40, 0.22, depth < -450 ? 0.12 : depth < -40 ? 0.4 : 0.78),
    flap: hsl2rgb(h, sa * 0.8, li * 0.9),
    joint: paleJ,
    jaw: pale,
    claw: hsl2rgb(h, sa * 0.6, 0.14),
    leg: dark,
    mouth: [0.05, 0.06, 0.07],
    eye: EYE_C.slice(), // every animal's (v11.480)
    // the drifters' keys (v11.25): a bell colourless in the light and dark red below it (DRIFTERS.md); a float blue-violet at the surface
    bell: depth < -200 ? hsl2rgb(355, 0.72, 0.12) : hsl2rgb(200, 0.3, 0.9),
    core: depth < -200 ? hsl2rgb(355, 0.7, 0.08) : hsl2rgb(205, 0.35, 0.85),
    float: hsl2rgb(235, 0.7, 0.76),
    crest: hsl2rgb(320, 0.55, 0.76),
    body: hsl2rgb(270, 0.3, 0.55),
    line: hsl2rgb(232, 0.75, 0.72)
  };
  pal.note = band.name + '; ' + dt.note;
  if (f) {
    const cls = coatClassAt(depth, depth, f);
    if (cls) {
      const q = coatChem(pal, cls, clade);
      q.note = pal.note + '; ' + cls;
      return q;
    }
  }
  return pal;
}

// ---------- the species that are specs ----------
// Each entry is the hand builder it replaced, parameter for parameter (v11.10: the tris and extents match to the bit; test/ident.js).
// s is the authoring scale DEFS/CLADES built at; size the roster's half-length; coat the PAL key; hit the builder's own capsules.
const FIN_PROF = [
    [0.02, -0.58],
    [0.36, -0.55],
    [0.5, -0.2],
    [0.52, 0.3],
    [0.42, 0.9],
    [0.3, 1.25],
    [0.26, 1.4]
  ],
  FIN_TPROF = [
    [0.02, 0.03],
    [0.34, 0.02],
    [0.34, 0],
    [0.28, -0.35],
    [0.16, -0.8],
    [0.08, -1.15],
    [0.02, -1.35]
  ];
const SPECS = {
  arrow: {
    id: 'arrow',
    clade: 'ringmouths',
    size: 0.9,
    s: 0.86, // 1.8 m over all, the arms folded: a big squid's length and weight (v11.506; the person, 1 Jan 2027: "a bit oversized itself for a small prey hunter"; 2.2 at the 1.06 it was drawn at)
    coat: 'arrow',
    core: {kind: 'cups', L: 1.15, R: 0.244, beat: [1.8, 0.45]},
    parts: [
      {kind: 'eyes', style: 'collar', n: 8},
      {kind: 'mouth', style: 'blades'},
      {kind: 'arms', style: 'catch', len: 0.92, hand: 0.22, w: 0.112},
      {kind: 'limb', style: 'finger', x: 0.074, y: -0.01, z: 0.63, yaw: 12, pitch: 8, len: 0.165, w: 0.044}, // four short arms about the mouth, in two pairs: they hold what it bites
      {kind: 'limb', style: 'finger', x: 0.072, y: -0.102, z: 0.63, yaw: 12, pitch: -9, len: 0.165, w: 0.044}
    ],
    behaviour: {role: 'hunter'}
  },
  // the soarer (v11.371; FLIGHT.md; a working name): the flying ringmouth of the far continents, the crosser's larger cousin (LANDLIFE.md). 3 m across, about 5 kg:
  // its four oar arms are its wings, the two grasp arms the spear it dives with, the two keel arms its legs, the fins at its mantle's end its tail
  soarer: {
    id: 'soarer',
    clade: 'ringmouths',
    size: 0.5,
    s: 0.4,
    coat: 'soarer',
    core: {kind: 'mantle', L: 1.12, R: 0.14, kb: 0.16, kf: 0.86, rings: [{u: 0.3, k: 0.6, y: 0}, {u: 0.62, k: 0.98, y: 0}, {u: 0.84, k: 1.04, y: 0}], beat: [1.4, 0.3]}, // v11.378: a drop, deepest at the shoulders
    parts: [
      {kind: 'ridge'},
      {kind: 'eyes', style: 'collar', n: 8, z: 0.27, r: 0.011},
      {kind: 'eyes', style: 'cluster', n: 3, r: 0.02},
      {kind: 'mouth', style: 'beak'},
      {kind: 'wings', style: 'web', span: 7.2, chord: 1.2, w: 0.05, x: 0.06},
      {kind: 'arms', style: 'jet', each: [{phi: -2.05, len: 0.95, w: 1.05, sp: 0.06, mirror: true}, {phi: -2.75, len: 1.35, w: 0.95, sp: -0.12, mirror: true}], n: 4, z: 0.44, len: 0.62, w: 0.054, segs: 4, taper: 0.84, col: 'belly', ks: 90, damp: 11}
    ],
    behaviour: {role: 'hunter'}
  },
  great: {
    id: 'great',
    clade: 'ringmouths',
    size: 6,
    s: 3.2,
    coat: 'great',
    core: {kind: 'coilbody', R: 0.58, z: 0.15, beat: [1.6, 0.8]},
    parts: [
      {kind: 'shell', style: 'coil', n: 28, R0: 0.09, R1: 1.05, cy: 0.62, cz: -1.05, k: 0.38, carry: 'up', spines: true},
      {kind: 'eyes', style: 'collar', n: 8, r: 0.017},
      {kind: 'eyes', style: 'cluster', n: 5, r: 0.0335},
      {kind: 'mouth', style: 'beak'},
      {kind: 'arms', style: 'cone', each: [{phi: -0.55, len: 1.35, w: 0.95, mirror: true}, {phi: -1.3, len: 0.5, w: 1.7, sp: 0.7, mirror: true}, {phi: -2.05, len: 0.5, w: 1.7, sp: 0.7, mirror: true}, {phi: -2.9, len: 0.5, w: 1.4, sp: -0.15, mirror: true}], n: 8, len: 1.15, w: 0.12, segs: 4, ks: 60, damp: 10, s0: 0.3, s1: 0.1, a0: 0.1, a1: 0.1, k0: 0.6, k1: 1.4}
    ],
    hit: [
      {a: [0, 0.7, -1.15], b: [0, 1.2, -1.15], r: 0.9},
      {a: [0, 0, -0.5], b: [0, 0, 0.06], r: 0.55} // v11.230: the body to its beak at the arm ring (z 0.61; b z 1.0 to v11.229, clamped at the nose — a capsule 1.3 m into the arms kept a prey's body 1.6–2.5 m off the beak at contact, test/combat.js); the arms before it are their own chains
    ],
    behaviour: {role: 'hunter'} // v11.230: the coil role struck (the great hunts)
  },
  // the ortho (v11.511, drawn again): a cone twisted like a horn, one ridge wound round it, and the head standing in its mouth. Two long arms and two strong short ones, all with hooks, make its spear
  // (orthos.js), and two small ones feed the mouth. 8.5 m over all, 3 t (11 m and 6.2 t to then)
  ortho: {
    id: 'ortho',
    clade: 'ringmouths',
    size: 6.3,
    s: 0.79,
    coat: 'ortho',
    core: {kind: 'coilbody', R: 0.55, z: 3.76, sx: 1, sy: 0.96, sz: 1.38, snout: 0.355, dip: 0.155, beat: [2, 1]},
    parts: [
      {kind: 'shell', style: 'wound', L: 7.75, z0: 3.42, r0: 0.605, r1: 0.06, swell: 0.03, segs: 9, pitch: 2.9, pitch1: 1.25, ridge: 0.38, lean: 0.96, line: 1, twist: 3, cork: 0.33, brow: 0.16},
      {kind: 'eyes', style: 'collar', n: 4, z: 3.9, R: 0.53, r: 0.042, sy: 0.96, y0: 0},
      {kind: 'eyes', style: 'brow', n: 5, arc: 40, z: 4.2, R: 0.46, r: 0.062, sy: 0.96, y0: 0},
      {kind: 'mouth', style: 'blades'},
      {
        kind: 'arms',
        style: 'cone',
        cut: 'flat',
        hooks: 4,
        each: [{phi: -1.05, len: 1, w: 1, sp: 0.3, curl: 0.8, mirror: true}, {phi: -1.99, len: 0.46, w: 1.15, R: 1.7, z: 0.5, segs: 2, sp: 0.85, curl: 1.75, hooks: 3, mirror: true}],
        n: 4,
        z: 3.9,
        R: 0.41,
        len: 2.75,
        w: 0.245,
        segs: 4,
        taper: 0.84,
        h: 0.95,
        curve: 0,
        ks: 60,
        damp: 9,
        s0: 0.2,
        s1: 0,
        a0: 0.1,
        a1: 0.05,
        k0: 0.9,
        k1: 1.5
      },
      {kind: 'limb', style: 'finger', x: 0.15, y: -0.25, z: 4.2, yaw: 24, pitch: -24, len: 0.42, w: 0.1, curl: 0.35}
    ],
    hit: [
      {a: [0, 0, 1.3], b: [0, 0, 3.1], r: 0.68}, // the shell in three, each near the last one's width: with two, a claw landed on the thick one where the thin one was nearer
      {a: [0, 0, -1.1], b: [0, 0, 1.3], r: 0.56, own: 'shell'},
      {a: [0, 0, -4], b: [0, 0, -1.1], r: 0.36, own: 'shell'}, // the twisted half: over the cone's own, for the corkscrew
      {a: [0, 0, 3.1], b: [0, 0, 4.1], r: 0.53}
    ],
    behaviour: {role: 'hunter'}
  },
  // the plumb (v11.223; CLADES, The radiation): the ortho's straightshell with no ballast in its chambers, so it hangs shell-up like a plumb line
  // (a Palaeozoic orthocone without cameral deposits floats vertical: the hydrostatic models). Longer and more slender than the ortho, the helix
  // tighter, the ring longer — a curtain under it (v11.223.1: its rest spread 0.42 to 0.22, so the arms hang rather than splay). Built in the frame every creature is (facing +z); the AI holds it nose-down (creatures_ai.js
  // updatePlumb)
  plumb: {
    id: 'plumb',
    clade: 'ringmouths',
    size: 7.15,
    s: 0.665,
    coat: 'plumb',
    core: {kind: 'coilbody', R: 0.69, z: 3.95, sx: 1, sy: 1, sz: 1.62, snout: 0.32, beat: [2, 1]},
    parts: [
      {kind: 'shell', style: 'wound', L: 12.3, z0: 3.67, r0: 0.76, r1: 0.06, swell: 0.07, segs: 7, pitch: 3, pitch1: 1.35, ridge: 0.25, lean: 0.92, line: 1, twist: 2},
      {kind: 'eyes', style: 'collar', n: 6, z: 4.38, R: 0.62, r: 0.072, sy: 1, y0: 0}, // it hangs nose-down and has no top: six alike, evenly round
      {kind: 'mouth', style: 'blades'},
      {
        kind: 'arms',
        style: 'cone',
        cut: 'flat',
        hooks: 4,
        each: [{phi: 3.1416, len: 1, sp: 0.1, curl: 0.42}, {phi: -1.05, len: 1, sp: 0.12, curl: 0.46, mirror: true}, {phi: 0, len: 0.16, w: 0.74, R: 0.82, z: 0.42, segs: 2, sp: 0.5, curl: 1.3, hooks: 0}, {phi: -2.09, len: 0.16, w: 0.74, R: 0.82, z: 0.42, segs: 2, sp: 0.5, curl: 1.3, hooks: 0, mirror: true}],
        n: 6,
        z: 4.3,
        R: 0.52,
        len: 6.3,
        w: 0.33,
        segs: 4,
        taper: 0.76,
        h: 0.9,
        curve: 0,
        ks: 55,
        damp: 9,
        s0: 0.1,
        s1: 0,
        a0: 0.08,
        a1: 0.05,
        k0: 0.6,
        k1: 1.5
      }
    ],
    hit: [
      {a: [0, 0, 0], b: [0, 0, 3.4], r: 0.77},
      {a: [0, 0, -3.5], b: [0, 0, 0], r: 0.54, own: 'shell'},
      {a: [0, 0, -8.2], b: [0, 0, -3.5], r: 0.27, own: 'shell'},
      {a: [0, 0, 3.4], b: [0, 0, 4.4], r: 0.66}
    ],
    behaviour: {role: 'ambush'}
  },
  // the gleaner (v11.511; the person, 1 Jan 2027: "I love the shell and the cousin … both the plain and rimmed cousins, I think they could both work as variants including ones WITH the spikey arm pieces"): the arrow's small
  // cousin, 1.4 m over all and 40 kg, a scavenger of the reefs: it lives on what others leave. A body between three ribs of bone; two arms that pick, two that hold on, folded back along it as it swims, and two small ones that
  // feed the mouth. Its forms are the kind's own (VARIETY, forms): plain; with a rim round the back of the head; and that one with the two lower ribs run on into long clawed arms
  gleaner: {
    id: 'gleaner',
    clade: 'ringmouths',
    size: 0.67,
    s: 0.95,
    coat: 'gleaner',
    core: {kind: 'keeled', L: 1.06, R: 0.172, three: 1, bands: 1, beat: [1.8, 0.8]},
    parts: [
      {kind: 'shell', style: 'keels', high: 1.15, rim: 0, bars: false},
      {kind: 'eyes', style: 'collar', n: 4, z: 0.315, R: 0.114, r: 0.013, sy: 1, y0: -0.03},
      {kind: 'eyes', style: 'brow', n: 4, arc: 64, z: 0.355, R: 0.094, r: 0.01, sy: 1, y0: -0.04},
      {kind: 'mouth', style: 'blades'},
      {
        kind: 'arms',
        style: 'withdraw',
        cut: 'flat',
        each: [
          {phi: -1.98, len: 1, w: 1, sp: 1.15, curl: 2.1, pin: true, hand: 0.095, work: [0.55, 2], shut: [1.75, -1.3], mirror: true},
          {phi: -2.58, len: 0.88, w: 0.92, R: 1.12, z: -0.027, segs: 3, sp: 1.9, curl: -1, pin: true, hand: 0.072, work: [0.9, 1.5], shut: [2, -1], mirror: true},
          {phi: -2.8, len: 0.28, w: 0.33, R: 0.9, z: 0.083, segs: 2, sp: 0.5, curl: 3.4, pin: true, work: [0.2, 3.8], shut: [-0.1, 3.6], mirror: true}
        ],
        n: 6,
        z: 0.312,
        R: 0.1,
        len: 0.32,
        w: 0.078,
        segs: 4,
        taper: 0.81,
        h: 0.88,
        curve: 0,
        ks: 60,
        damp: 9,
        cosMax: 0.2,
        s0: 0.3,
        a0: 0.07,
        draw: 0.08
      }
    ],
    hit: [
      {a: [0, 0, -0.5], b: [0, 0, 0.08], r: 0.15},
      {a: [0, 0, 0.08], b: [0, -0.02, 0.32], r: 0.12}
    ],
    behaviour: {role: 'graze'}
  },
  // the quill (v11.227; CLADES, The radiation — the person, 23–24 Nov 2026: a shallow plumb, "the smaller cone vertical ring mouth"): the plumb's line
  // grown small in the weed forest, hung head-down among the stalks it matches — a stalk among stalks (Earth: the shrimpfish and the trumpetfish,
  // vertical among spines and grass) — dropping on the darters and flickers that pass under it. The plumb's build at a fifth of its size, the cone
  // slimmer and the ring longer for its size
  quill: {
    id: 'quill',
    clade: 'ringmouths',
    size: 0.92,
    s: 0.155,
    coat: 'quill',
    core: {kind: 'coilbody', R: 0.53, z: 3.9, sx: 1, sy: 0.96, sz: 1.9, snout: 0.34, dip: 0.1, beat: [2, 1]},
    parts: [
      {kind: 'shell', style: 'wound', L: 10.4, z0: 3.6, r0: 0.61, r1: 0.05, swell: 0.08, segs: 6, pitch: 3.6, pitch1: 1.9, ridge: 0.17, lean: 0.95, line: 1, twist: 1},
      {kind: 'eyes', style: 'collar', n: 6, z: 4.24, R: 0.48, r: 0.06, sy: 0.96, y0: 0},
      {kind: 'mouth', style: 'blades'},
      {
        kind: 'arms',
        style: 'cone',
        cut: 'flat',
        each: [{phi: -1.2, len: 1, sp: 0.1, curl: 0.34, mirror: true}, {phi: -2.3, len: 0.36, w: 0.9, segs: 2, sp: 0.4, curl: 0.9, mirror: true}],
        n: 4,
        z: 4.25,
        R: 0.36,
        len: 4.2,
        w: 0.2,
        segs: 4,
        taper: 0.8,
        h: 0.9,
        curve: 0,
        ks: 55,
        damp: 9,
        s0: 0.1,
        s1: 0,
        a0: 0.1,
        a1: 0.06,
        k0: 0.6,
        k1: 1.5
      }
    ],
    hit: [
      {a: [0, 0, 0.1], b: [0, 0, 3.4], r: 0.6},
      {a: [0, 0, -2.9], b: [0, 0, 0.1], r: 0.42, own: 'shell'},
      {a: [0, 0, -6.4], b: [0, 0, -2.9], r: 0.2, own: 'shell'},
      {a: [0, 0, 3.4], b: [0, 0, 4.3], r: 0.5}
    ],
    behaviour: {role: 'ambush'}
  },
  ridge: {
    id: 'ridge',
    clade: 'slowbloods',
    size: 9,
    s: 3.1,
    coat: 'ridge',
    core: {kind: 'lathe', prof: [[0.02, -0.58], [0.36, -0.55], [0.5, -0.2], [0.52, 0.3], [0.42, 0.9], [0.261, 1.25], [0.1924, 1.4]], segs: 8, beat: [1.5, 0.9]},
    parts: [
      {kind: 'eyes', style: 'ring', z: 1.1, R: 0.346, pred: true, size: 0.0203, size2: 0.0084},
      {kind: 'chevrons', z0: 0.8, z1: -0.5, ds: 0.22, sz: 0.12},
      {kind: 'spines', n: 6, r: 0.088, h: 0.2475, z0: 0.5, dz: 0.1605, y0: 0.55, dy: 0.02, x: 0, rx: -0.95},
      {kind: 'mouth', style: 'hole', z: 1.38, r: 0.1628, len: 0.5, edge: 'cut'}, // v11.257: the petals as pieces below — v11.260 mirrored pairs, their ring turned until it is its own mirror (the mouth was tentacles: {z: 1.38, r: 0.22, len: 0.5, n: 6, w: 0.1, segs: 2, pulse: true, edge: 'cut'})
      {kind: 'limb', style: 'petal', x: -0.0814, y: 0.140989, z: 1.38, yaw: 9.24663, pitch: -15.55263, twist: 0, len: 0.525836, segs: 2, w: 0.074, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: true, ring: 0, ringY: 0, fill: 1.007918, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.1628, y: 0, z: 1.38, yaw: 18.03525, pitch: 0, twist: 0, len: 0.525836, segs: 2, w: 0.074, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: true, ring: 0, ringY: 0, fill: 1.007918, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.0814, y: -0.140989, z: 1.38, yaw: 9.24663, pitch: 15.55263, twist: 0, len: 0.525836, segs: 2, w: 0.074, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: true, ring: 0, ringY: 0, fill: 1.007918, mirror: true, col: 'top', bloom: true},
      {kind: 'fins', z: 0.35, R: 0.5, h: 0.55, len: 0.6, amp: 0.25, dorsal: 0.3},
      {kind: 'tail', style: 'lathe', prof: [[0.02, 0.097], [0.3869, 0.087], [0.3888, 0.077], [0.28, -0.35], [0.16, -0.8], [0.08, -1.15], [0.02, -1.35]], z: -0.55, lz: -1.25, lh: 0.85, ll: 0.5, amp: 0.45, sp0: 0.25, spk: 0.2, body: 0.05}
    ],
    hit: [
      {a: [0, 0, -0.45], b: [0, 0, 1.6], r: 0.5},
      {a: [0, 0, -1.8], b: [0, 0, -0.45], r: 0.24, own: 'tail'}
    ],
    behaviour: {role: 'hunter'}
  },
  // the hoop (v11.227; CLADES, The radiation — predators become filter feeders: Leedsichthys from the pachycormids, Aegirocassis, the basking shark):
  // the ridge's line grown into a filter giant of the fed, cold water. Its ring of mouth tentacles, which closes to a point on every slowblood, opens
  // into a hoop while it sieves a swarm (DEFS gape; creatures_ai.js filterSeek) — no Earth animal gapes radially — and shuts while it cruises. A deep
  // body and a blunt, wide front for the ring; an even ring of eyes (it hunts nothing that sees it); a gigantotherm, slow
  hoop: {
    id: 'hoop',
    clade: 'slowbloods',
    size: 8,
    s: 4.15,
    coat: 'hoop',
    depth: -200,
    core: {
      kind: 'lathe',
      prof: [
        [0.02, -0.8],
        [0.38, -0.72],
        [0.6, -0.25],
        [0.68, 0.35],
        [0.66, 0.95],
        [0.58, 1.3],
        [0.5, 1.45]
      ],
      segs: 9,
      beat: [1.1, 0.6]
    },
    parts: [
      {kind: 'eyes', style: 'ring', z: 1.2, R: 0.52, size2: 0.00899},
      {kind: 'chevrons', z0: 0.9, z1: -0.5, ds: 0.24, sz: 0.1},
      {kind: 'mouth', style: 'hole', z: 1.5, r: 0.42, len: 0.85, sieve: true}, // v11.257: the petals as pieces below — v11.260 mirrored pairs, their ring turned until it is its own mirror (the mouth was tentacles: {z: 1.5, r: 0.42, len: 0.85, n: 8, w: 0.1, segs: 3, kk: 1, sieve: true, edge: 'hold'})
      {kind: 'limb', style: 'petal', x: -0.160727, y: 0.38803, z: 1.5, yaw: 10.70767, pitch: -24.15893, twist: 0, len: 0.948103, segs: 3, w: 0.1, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.950318, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.38803, y: 0.160727, z: 1.5, yaw: 24.53694, pitch: -9.7602, twist: 0, len: 0.948103, segs: 3, w: 0.1, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.950318, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.38803, y: -0.160727, z: 1.5, yaw: 24.53695, pitch: 9.76019, twist: 0, len: 0.948103, segs: 3, w: 0.1, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.950318, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.160727, y: -0.38803, z: 1.5, yaw: 10.70768, pitch: 24.15893, twist: 0, len: 0.948103, segs: 3, w: 0.1, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.950318, mirror: true, col: 'top', bloom: true},
      {kind: 'fins', z: 0.4, R: 0.62, h: 0.75, len: 0.85, amp: 0.18, dorsal: 0.3},
      {kind: 'tail', style: 'lathe', prof: [[0.02, 0.1034], [0.4241, 0.0934], [0.4263, 0.0834], [0.28, -0.35], [0.16, -0.8], [0.08, -1.15], [0.02, -1.35]], z: -0.7, lz: -1.4, lh: 0.9, ll: 0.55, amp: 0.35, sp0: 0.25, spk: 0.2, body: 0.05}
    ],
    hit: [
      {a: [0, 0, -0.6], b: [0, 0, 1.6], r: 0.62},
      {a: [0, 0, -1.9], b: [0, 0, -0.6], r: 0.28, own: 'tail'}
    ],
    behaviour: {role: 'wander'}
  },
  abyssal: {
    id: 'abyssal',
    clade: 'slowbloods',
    size: 15,
    s: 5.0,
    coat: 'abyss',
    depth: -600,
    core: {
      kind: 'lathe',
      prof: [
        [0.02, -0.7],
        [0.4, -0.65],
        [0.62, -0.2],
        [0.66, 0.35],
        [0.55, 0.95],
        [0.324, 1.3],
        [0.24, 1.45]
      ],
      segs: 9,
      beat: [1.2, 0.7]
    },
    parts: [
      {kind: 'eyes', style: 'ring', z: 1.15, R: 0.399, pred: true, size: 0.01225, size2: 0.0063},
      {kind: 'chevrons', z0: 0.9, z1: -0.55, ds: 0.2, sz: 0.14},
      {kind: 'spines', n: 7, r: 0.077, h: 0.275, z0: 0.6, dz: 0.1596, y0: 0.62, dy: 0.03, x: 0.14, rx: -0.95, ry: 0.25},
      {
        kind: 'barbels',
        style: 'whisker',
        pairs: [
          [0.22, -0.15],
          [0.3, 0.12]
        ],
        len: 1.3,
        r: 0.05,
        z: 1.9
      },
      {kind: 'mouth', style: 'hole', z: 1.45, r: 0.216, len: 0.7, edge: 'cut'}, // v11.257: the petals as pieces below — v11.260 mirrored pairs, their ring turned until it is its own mirror (the mouth was tentacles: {z: 1.45, r: 0.27, len: 0.7, n: 8, w: 0.1, segs: 2, edge: 'cut'})
      {kind: 'limb', style: 'petal', x: -0.082659, y: 0.199558, z: 1.45, yaw: 6.73454, pitch: -15.80766, twist: 0, len: 0.732568, segs: 2, w: 0.08, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 1.012875, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.199558, y: 0.082659, z: 1.45, yaw: 15.91194, pitch: -6.47874, twist: 0, len: 0.732568, segs: 2, w: 0.08, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 1.012875, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.199558, y: -0.082659, z: 1.45, yaw: 15.91194, pitch: 6.47874, twist: 0, len: 0.732568, segs: 2, w: 0.08, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 1.012875, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.082659, y: -0.199558, z: 1.45, yaw: 6.73454, pitch: 15.80766, twist: 0, len: 0.732568, segs: 2, w: 0.08, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 1.012875, mirror: true, col: 'top', bloom: true},
      {kind: 'fins', z: 0.35, R: 0.62, h: 0.7, len: 0.9, amp: 0.2, dorsal: 0.3},
      {
        kind: 'tail',
        style: 'lathe',
        prof: [
          [0.02, 0.119],
          [0.4439, 0.109],
          [0.4462, 0.099],
          [0.32, -0.45],
          [0.18, -0.95],
          [0.08, -1.3],
          [0.02, -1.5]
        ],
        z: -0.65,
        lz: -1.4,
        lh: 1.1,
        ll: 0.6,
        amp: 0.4,
        sp0: 0.25,
        spk: 0.2,
        body: 0.04
      }
    ],
    hit: [
      {a: [0, 0, -0.55], b: [0, 0, 1.75], r: 0.62},
      {a: [0, 0, -2.1], b: [0, 0, -0.55], r: 0.3, own: 'tail'}
    ],
    behaviour: {role: 'hunter'}
  },
  grazer: {
    id: 'grazer',
    clade: 'slowbloods',
    size: 2.6,
    s: 1.5,
    coat: 'grazer',
    core: {
      kind: 'lathe',
      prof: [
        [0.02, -1.0],
        [0.3, -0.95],
        [0.62, -0.3],
        [0.68, 0.4],
        [0.58, 0.95],
        [0.3735, 1.25],
        [0.264, 1.35]
      ],
      segs: 8,
      beat: [1.6, 1]
    },
    parts: [
      {kind: 'eyes', style: 'ring', z: 1.05, R: 0.5033, pred: false, size2: 0.01426},
      {kind: 'chevrons', z0: 0.8, z1: -0.85, ds: 0.25, sz: 0.14},
      {kind: 'spines', n: 6, r: 0.077, h: 0.22, z0: 0.6, dz: 0.2245, y0: 0.6, dy: 0.02, x: 0, rx: -0.95}, // the grazer's spines (v11.55, COMBAT.md §3b): a herd animal that cannot outrun a holder is a bad thing to hold
      {kind: 'mouth', style: 'hole', z: 1.33, r: 0.2376, len: 0.3486}, // v11.257: the petals as pieces below — v11.260 mirrored pairs, their ring turned until it is its own mirror (the mouth was tentacles: {z: 1.33, r: 0.36, len: 0.42, n: 8, w: 0.12, segs: 2, idle: 0.15, kk: 0})
      {kind: 'limb', style: 'petal', x: -0.090926, y: 0.219514, z: 1.33, yaw: 14.61885, pitch: -31.35463, twist: 0, len: 0.421872, segs: 2, w: 0.0792, taper: 0.68, curl: 0, gape: 0, rest: 0.105, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.875897, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.219514, y: 0.090926, z: 1.33, yaw: 32.19869, pitch: -12.44662, twist: 0, len: 0.421872, segs: 2, w: 0.0792, taper: 0.68, curl: 0, gape: 0, rest: 0.105, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.875897, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.219514, y: -0.090926, z: 1.33, yaw: 32.19869, pitch: 12.44662, twist: 0, len: 0.421872, segs: 2, w: 0.0792, taper: 0.68, curl: 0, gape: 0, rest: 0.105, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.875897, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.090926, y: -0.219514, z: 1.33, yaw: 14.61885, pitch: 31.35463, twist: 0, len: 0.421872, segs: 2, w: 0.0792, taper: 0.68, curl: 0, gape: 0, rest: 0.105, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.875897, mirror: true, col: 'top', bloom: true},
      {kind: 'fins', z: 0.3, R: 0.66, h: 0.45, len: 0.6, amp: 0.35, dorsal: 0.2},
      {
        kind: 'tail',
        style: 'cyl',
        r0: 0.3704,
        r1: 0.08,
        L: 0.743,
        segs: 8,
        z: -0.807,
        lz: -0.843,
        lh: 0.7,
        ll: 0.45,
        axis: 'x',
        amp: 0.3,
        sp0: 0.3,
        spk: 0.3,
        body: 0
      }
    ],
    hit: [{a: [0, 0, -0.85], b: [0, 0, 1.2], r: 0.62}],
    behaviour: {role: 'graze'}
  },
  darter: {
    id: 'darter',
    clade: 'slowbloods',
    size: 0.214,
    s: 0.428,
    coat: 'darter',
    core: {
      kind: 'lathe',
      prof: [
        [0.01, -0.28],
        [0.08, -0.15],
        [0.11, 0.02],
        [0.09, 0.2],
        [0.07, 0.26]
      ],
      segs: 6,
      beat: [6, 2]
    },
    parts: [
      {kind: 'eyes', style: 'ring', z: 0.17, R: 0.085, pred: false, size2: 0.0075},
      {kind: 'mouth', style: 'hole', z: 0.25, r: 0.055, len: 0.1}, // v11.257: the petals as pieces below — v11.260 mirrored pairs, their ring turned until it is its own mirror (the mouth was tentacles: {z: 0.25, r: 0.055, len: 0.1, n: 4, w: 0.025, segs: 1, kk: 0})
      {kind: 'limb', style: 'petal', x: -0.038891, y: 0.038891, z: 0.25, yaw: 21.25161, pitch: -19.92355, twist: 0, len: 0.114127, segs: 1, w: 0.025, taper: 0.68, curl: 0, gape: 0, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.928789, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.038891, y: -0.038891, z: 0.25, yaw: 21.25138, pitch: 19.9238, twist: 0, len: 0.114127, segs: 1, w: 0.025, taper: 0.68, curl: 0, gape: 0, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.928789, mirror: true, col: 'top', bloom: true},
      {kind: 'fins', z: 0.02, R: 0.11, h: 0.11, len: 0.13, amp: 0},
      {kind: 'tail', style: 'lobes', z: -0.26, lz: -0.1, lh: 0.2, ll: 0.14, amp: 0.5, full: true, body: 0}
    ],
    hit: [{a: [0, 0, -0.25], b: [0, 0, 0.25], r: 0.1}],
    behaviour: {role: 'boid'}
  },
  needle: {
    id: 'needle',
    clade: 'slowbloods',
    size: 0.52,
    s: 0.434,
    coat: 'needle',
    core: {
      kind: 'lathe',
      prof: [
        [0.01, -0.75],
        [0.09, -0.65],
        [0.14, -0.1],
        [0.15, 0.4],
        [0.12, 0.85],
        [0.09, 1.05],
        [0.08, 1.12]
      ],
      segs: 7,
      beat: [4, 2]
    },
    parts: [
      {kind: 'eyes', style: 'ring', z: 0.92, R: 0.115, pred: true, size: 0.0168, size2: 0.00651},
      {kind: 'chevrons', z0: 0.7, z1: -0.5, ds: 0.2, sz: 0.05},
      {kind: 'mouth', style: 'hole', z: 1.1, r: 0.07, len: 0.65, edge: 'point'}, // v11.257: the petals as pieces below — v11.260 mirrored pairs, their ring turned until it is its own mirror (the mouth was tentacles: {z: 1.1, r: 0.07, len: 0.65, n: 4, w: 0.035, segs: 2, kk: 0.8, edge: 'point'})
      {kind: 'limb', style: 'petal', x: -0.049498, y: 0.049498, z: 1.1, yaw: 4.35466, pitch: -4.34215, twist: 0, len: 0.653758, segs: 2, w: 0.035, taper: 0.68, curl: 0, gape: 0.56, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 1.053906, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.049498, y: -0.049498, z: 1.1, yaw: 4.35467, pitch: 4.34214, twist: 0, len: 0.653758, segs: 2, w: 0.035, taper: 0.68, curl: 0, gape: 0.56, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 1.053906, mirror: true, col: 'top', bloom: true},
      {kind: 'fins', z: 0.35, R: 0.15, h: 0.16, len: 0.25, amp: 0},
      {kind: 'tail', style: 'cyl', r0: 0.101, r1: 0.03, L: 0.671, segs: 6, z: -0.529, lz: -0.771, lh: 0.36, ll: 0.2, amp: 0.45, sp0: 0.3, spk: 0.3, body: 0}
    ],
    hit: [{a: [0, 0, -1.1], b: [0, 0, 1.5], r: 0.15}],
    behaviour: {role: 'hunter'}
  },
  basker: {
    id: 'basker',
    clade: 'slowbloods',
    size: 5,
    s: 1.2,
    coat: 'basker',
    core: {
      kind: 'lathe',
      prof: [
        [0.02, -2.3],
        [0.55, -2.2],
        [1.15, -1.0],
        [1.42, 0.3],
        [1.38, 1.6],
        [1.1, 2.6],
        [0.664, 3.15],
        [0.462, 3.3]
      ],
      segs: 10,
      beat: [1.2, 0.8],
      belly: 'rust'
    },
    parts: [
      {kind: 'eyes', style: 'ring', z: 2.7, R: 0.915, pred: true, size: 0.0567, size2: 0.0252},
      {kind: 'chevrons', z0: 2.0, z1: -1.6, ds: 0.5, sz: 0.3},
      {kind: 'spines', n: 7, r: 0.132, h: 0.495, z0: 1.4, dz: 0.435, y0: 1.25, dy: 0.06, x: 0, rx: -0.95}, // the basker's spines (v11.55, COMBAT.md §3b): the slowbloods' defensive venom sits on them
      {kind: 'mouth', style: 'hole', z: 3.25, r: 0.4092, len: 1, edge: 'cut'}, // v11.257: the petals as pieces below — v11.260 mirrored pairs, their ring turned until it is its own mirror (the mouth was tentacles: {z: 3.25, r: 0.62, len: 1, n: 6, w: 0.24, segs: 2, edge: 'cut'})
      {kind: 'limb', style: 'petal', x: -0.2046, y: 0.354378, z: 3.25, yaw: 11.56313, pitch: -19.14627, twist: 0, len: 1.080484, segs: 2, w: 0.1584, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.981042, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.4092, y: 0, z: 3.25, yaw: 22.25438, pitch: 0, twist: 0, len: 1.080484, segs: 2, w: 0.1584, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.981042, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.2046, y: -0.354378, z: 3.25, yaw: 11.56313, pitch: 19.14627, twist: 0, len: 1.080484, segs: 2, w: 0.1584, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.981042, mirror: true, col: 'top', bloom: true},
      {kind: 'fins', z: 0.9, R: 1.4, h: 1.5, len: 2.0, amp: 0.15, fk: 0.7, dorsal: 0.3, col: 'rust'},
      {
        kind: 'tail',
        style: 'cyl',
        r0: 0.682,
        r1: 0.15,
        L: 2.264,
        segs: 9,
        z: -1.936,
        lz: -2.564,
        lh: 2.2,
        ll: 0.9,
        amp: 0.4,
        sp0: 0.25,
        spk: 0.25,
        body: 0,
        col: 'rust'
      }
    ],
    hit: [
      {a: [0, 0, -1.9], b: [0, 0, 3.6], r: 1.3},
      {a: [0, 0, -4.2], b: [0, 0, -1.9], r: 0.5, own: 'tail'}
    ],
    behaviour: {role: 'hunter'}
  },
  crusher: {
    id: 'crusher',
    clade: 'slowbloods',
    size: 4,
    s: 1.15,
    coat: 'crusher',
    core: {
      kind: 'lathe',
      prof: [
        [0.02, -1.6],
        [0.55, -1.5],
        [1.05, -0.6],
        [1.22, 0.5],
        [1.18, 1.6],
        [1.05, 2.5],
        [0.774, 3.1],
        [0.576, 3.3]
      ],
      segs: 9,
      beat: [1.4, 1]
    },
    parts: [
      {kind: 'eyes', style: 'ring', z: 2.8, R: 0.9114, pred: true, size: 0.0546, size2: 0.0245},
      {kind: 'barbels', style: 'cone', x: 0.7, y: -0.5, z: 3.4, len: 0.7, r: 0.05, rx: HPI - 0.5, ry: 0.5},
      {kind: 'plates', rows: 3, n: 5, z0: 2.4, dz: 0.75, w: 0.5225, th: 0.08, l: 0.65, spread: 0.62, yk: 0.9506, rr: [1.1327, 1.1327, 1.1327, 1.1327, 0.8865, 0.8865]},
      {kind: 'mouth', style: 'hole', z: 3.25, r: 0.504, len: 0.85, edge: 'crush'}, // v11.257: the petals as pieces below — v11.260 mirrored pairs, their ring turned until it is its own mirror (the mouth was tentacles: {z: 3.25, r: 0.7, len: 0.85, n: 6, w: 0.3, segs: 2, tell: 0.12, edge: 'crush'})
      {kind: 'limb', style: 'petal', x: -0.252, y: 0.436477, z: 3.25, yaw: 16.51354, pitch: -26.21203, twist: 0, len: 0.988188, segs: 2, w: 0.216, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0.084, pulse: false, ring: 0, ringY: 0, fill: 0.91177, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.504, y: 0, z: 3.25, yaw: 30.66545, pitch: 0, twist: 0, len: 0.988188, segs: 2, w: 0.216, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0.084, pulse: false, ring: 0, ringY: 0, fill: 0.91177, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.252, y: -0.436477, z: 3.25, yaw: 16.51354, pitch: 26.21203, twist: 0, len: 0.988188, segs: 2, w: 0.216, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0.084, pulse: false, ring: 0, ringY: 0, fill: 0.91177, mirror: true, col: 'top', bloom: true},
      {kind: 'fins', z: 1.0, R: 1.2, h: 0.9, len: 1.2, amp: 0.3, dorsal: 0.2},
      {kind: 'tail', style: 'cyl', r0: 0.66, r1: 0.12, L: 1.298, segs: 8, z: -1.302, lz: -1.448, lh: 1.5, ll: 0.8, amp: 0.35, sp0: 0.25, spk: 0.3, body: 0}
    ],
    hit: [{a: [0, 0, -1.4], b: [0, 0, 3.6], r: 1.1}],
    behaviour: {role: 'hunter'}
  },
  // the raptor family (v11.9.1): five looks of one hingeshell body
  // v11.511 (the person, 1 January 2027, of four ways of plating it: "I enjoy A for everything except B for the tread"): the same animal on plates of its own, 8.5 m over all with its blades (12.6 m of boxes before)
  sickle: {
    id: 'sickle',
    clade: 'hingeshells',
    size: 3.4,
    s: 1,
    coat: 'sickle',
    core: {kind: 'plated', form: 'shield', n: 9, z1: 1.72, z2: -3.3, edge: 1, cl: 0.35, bend: 18, beat: [1.6, 0.8], out: [[-3.4, 0.14, 0.15, 0.13, 0.13], [-2.7, 0.28, 0.29, 0.24, 0.11], [-1.9, 0.43, 0.44, 0.34, 0.08], [-0.9, 0.53, 0.62, 0.44, 0.05], [0.1, 0.64, 0.76, 0.52, 0.03], [1, 0.68, 0.82, 0.56, 0.02], [1.8, 0.66, 0.76, 0.52, 0.02], [2.5, 0.57, 0.58, 0.4, -0.01], [3.1, 0.36, 0.29, 0.22, -0.09], [3.45, 0.16, 0.1, 0.08, -0.12]]},
    parts: [
      {kind: 'eyes', style: 'side', n: 2, z: 2.98, dz: 0.26, f: 90, df: 5, size: 0.045, size2: 0.036},
      {kind: 'mouth', style: 'plates', where: 'under', y: -0.2, z: 3.02, R: 0.13, snap: false},
      {kind: 'comb', n: 3, y: -0.1, z: 3.42, w: 0.036, len: 0.34},
      {kind: 'tailplate', style: 'plates', pz: -3.12, ph: 0.36, pl: 1.15},
      {kind: 'flaps', style: 'oars', np: 9, z0: 1.45, z1: -2.55, f: 114, tuck: 0.17, ox: 0.52, oy: 0.85, oz: 0.45, len: 1.12, w: 0.5, amp: 0.34, crest: 8, cl: 0.86, cw: 0.4},
      {kind: 'weapon', style: 'spears', x: 0.5, y: -0.32, z: 3.5, blade: 1.75, armLen: 1.2, h: 0.115, sx: 0.26, sy: 0.02, sz: 0.9}
    ],
    behaviour: {role: 'hunter'}
  },
  // v11.511: 4 m over all with its spine (6.5 m before). The shield is the whole front of it, its corners drawn back, and the claws are folded up under it
  hood: {
    id: 'hood',
    clade: 'hingeshells',
    size: 1.25,
    s: 1,
    coat: 'hood',
    core: {kind: 'plated', form: 'shield', n: 7, z1: 0.24, z2: -1.1, edge: 0.3, cl: 0.12, bend: 26, horn: 2.2, beat: [1.6, 0.8], out: [[-1.15, 0.1, 0.095, 0.08, 0.05], [-0.8, 0.19, 0.155, 0.125, 0.04], [-0.35, 0.29, 0.225, 0.17, 0.03], [0.05, 0.37, 0.3, 0.215, 0.03], [0.22, 0.4, 0.33, 0.23, 0.038], [0.25, 0.86, 0.43, 0.19, -0.03], [0.6, 0.9, 0.455, 0.205, -0.015], [1, 0.82, 0.38, 0.17, -0.03], [1.3, 0.58, 0.215, 0.1, -0.06], [1.48, 0.28, 0.07, 0.04, -0.09]]},
    parts: [
      {kind: 'eyes', style: 'side', n: 2, z: 1, dz: 0.13, f: 62, df: 3, size: 0.02, size2: 0.016},
      {kind: 'mouth', style: 'plates', where: 'under', y: -0.155, z: 0.9, R: 0.06, snap: false},
      {kind: 'tailplate', style: 'spine', sz: -1.18, sl: 1.33, sr: 0.1},
      {kind: 'legs', style: 'small', n: 4, z: 0.7, dz: -0.2, f: 118, tuck: 0.03, kx: 0.2, ky: -0.06, fx: 0.26, fy: -0.24, wl: 0.022},
      {kind: 'flaps', style: 'oars', np: 7, z0: 0, z1: -1, f: 108, tuck: 0.03, ox: 0.9, oy: 0.35, oz: 0.6, len: 0.52, w: 0.27, amp: 0.38},
      {kind: 'weapon', style: 'claws', x: 0.17, y: -0.09, z: 1.18, armLen: 0.68, blade: 0.74, h: 0.05, n: 3}
    ],
    behaviour: {role: 'hunter'}
  },
  // v11.511: 2.4 m over all (4.5 m before): a narrow body behind the mouth on its hose, and a fan for a tail
  hose: {
    id: 'hose',
    clade: 'hingeshells',
    size: 0.8,
    s: 1,
    coat: 'hose',
    core: {kind: 'plated', form: 'shield', n: 8, z1: 0.14, z2: -0.72, edge: 0.14, cl: 0.05, bend: 30, beat: [1.6, 0.8], out: [[-0.76, 0.06, 0.05, 0.045, 0.03], [-0.55, 0.1, 0.08, 0.06, 0.025], [-0.2, 0.15, 0.115, 0.08, 0.015], [0.08, 0.17, 0.135, 0.09, 0.01], [0.26, 0.16, 0.125, 0.085, 0], [0.42, 0.11, 0.085, 0.06, -0.01], [0.54, 0.065, 0.045, 0.04, -0.015]]},
    parts: [
      {kind: 'eyes', style: 'side', n: 1, z: 0.4, dz: 0.06, f: 80, df: 3, size: 0.013, size2: 0.01},
      {kind: 'mouth', style: 'plates', where: 'probe', y: -0.02, z: 0.48, R: 0.045, plen: 0.68, dip: 0.5, snap: false},
      {kind: 'tailplate', style: 'fan', w: 0.16, l: 0.42, x: 0.02, dx: 0.05, y: 0.03, dy: 0.005, z: -0.74, dz: 0.015},
      {kind: 'flaps', style: 'oars', np: 9, z0: 0.06, z1: -0.64, f: 106, tuck: 0.015, ox: 0.9, oy: 0.45, oz: 0.6, len: 0.3, w: 0.13, amp: 0.4},
      {kind: 'weapon', style: 'fold', x: 0.085, y: -0.055, z: 0.42, armLen: 0.42, blade: 0.44, h: 0.026, n: 3}
    ],
    behaviour: {role: 'hunter'}
  },
  // v11.511: 8 m over all with its whips (11.4 m before); no fins on its back, and no eye on a stalk
  lash: {
    id: 'lash',
    clade: 'hingeshells',
    size: 2.1,
    s: 1,
    coat: 'lash',
    core: {kind: 'plated', form: 'shield', n: 11, z1: 1.05, z2: -2.85, edge: 0.42, cl: 0.25, bend: 30, beat: [1.6, 0.8], out: [[-2.9, 0.114, 0.116, 0.097, 0.043], [-2.425, 0.161, 0.161, 0.132, 0.036], [-1.882, 0.2, 0.198, 0.157, 0.026], [-1.203, 0.222, 0.235, 0.179, 0.017], [-0.524, 0.244, 0.261, 0.194, 0.01], [0.087, 0.252, 0.271, 0.202, 0.007], [0.63, 0.248, 0.261, 0.194, 0.007], [1.105, 0.225, 0.222, 0.165, -0.003], [1.5, 0.165, 0.13, 0.105, -0.035], [1.75, 0.085, 0.034, 0.03, -0.055]]},
    parts: [
      {kind: 'eyes', style: 'side', n: 2, z: 1.6, dz: 0.15, f: 86, df: 5, size: 0.022, size2: 0.018},
      {kind: 'mouth', style: 'plates', where: 'under', y: -0.115, z: 1.53, R: 0.052, snap: false},
      {kind: 'tailplate', style: 'spine', sz: -2.95, sl: 0.95, sr: 0.09},
      {kind: 'flaps', style: 'oars', np: 10, z0: 0.8, z1: -2.25, f: 106, tuck: 0.03, ox: 1, oy: 0.18, oz: 0.62, len: 0.66, w: 0.18, amp: 0.36},
      {kind: 'weapon', style: 'whips', n: 7, seg: 0.365, r: 0.05, x: 0.4, y: -0.2, z: 2.02, sx: 0.3, sy: 0.04, sz: 0.72}
    ],
    behaviour: {role: 'hunter'}
  },
  // v11.511: 6.5 m over all (11 m before). One thick curved front, closed round under the chin, and everything else behind it
  ram: {
    id: 'ram',
    clade: 'hingeshells',
    size: 2.4,
    s: 1,
    coat: 'ram',
    core: {kind: 'plated', form: 'ram', n: 7, z1: 0.95, z2: -2.5, edge: 0.7, cl: 0.25, bend: 16, lap: 1.2, beat: [1.6, 0.8], out: [[-2.6, 0.17, 0.16, 0.14, 0.12], [-2, 0.34, 0.3, 0.25, 0.1], [-1.1, 0.56, 0.5, 0.4, 0.06], [-0.1, 0.78, 0.72, 0.54, 0.03], [0.8, 0.95, 0.9, 0.66, 0], [1.6, 1.05, 1, 0.72, -0.02], [2.1, 1.07, 1, 0.76, -0.04], [2.42, 0.92, 0.84, 0.68, -0.06], [2.6, 0.7, 0.62, 0.52, -0.08], [2.7, 0.42, 0.38, 0.32, -0.09]]},
    parts: [
      {kind: 'eyes', style: 'side', n: 2, z: 1.9, dz: 0.2, f: 84, df: 4, size: 0.035, size2: 0.028},
      {kind: 'mouth', style: 'plates', where: 'under', y: -0.74, z: 2.4, R: 0.15, snap: false},
      {kind: 'comb', style: 'teeth', n: 10, x: 0.5, y: -0.7, z: 1.85, w: 0.035, len: 0.42, stag: 0.05, sieve: true},
      {kind: 'tailplate', style: 'plates', pz: -2.48, ph: 0.55, pl: 1.3},
      {kind: 'legs', style: 'small', n: 3, z: 0.6, dz: -0.5, f: 124, tuck: 0.08, kx: 0.3, ky: -0.12, fx: 0.36, fy: -0.5, wl: 0.045},
      {kind: 'flaps', style: 'oars', np: 7, z0: 0.6, z1: -2.1, f: 110, tuck: 0.1, ox: 0.75, oy: 0.65, oz: 0.5, len: 1.05, w: 0.5, amp: 0.34},
      {kind: 'weapon', style: 'ram'}
    ],
    behaviour: {role: 'hunter'}
  },
  // ---------- v11.25: the species that were hand builders (IDEAS #4: every creature in the creator) ----------
  // ringmouths, coilshells: the shelled floor grazer (buildRasp)
  rasp: {
    id: 'rasp',
    clade: 'ringmouths',
    size: 0.5,
    s: 1.0,
    coat: 'rasp',
    core: {kind: 'coilbody', R: 0.24, z: 0.28, y: 0.1, sx: 1, sy: 0.8, sz: 1.3, ws: 7, hs: 5, beat: [1.6, 1]},
    parts: [
      {kind: 'shell', style: 'coil', n: 16, R0: 0.06, R1: 0.4, cy: 0.3, cz: -0.38, k: 0.36, carry: 'up'},
      {kind: 'eyes', style: 'collar', n: 8, z: 0.3, R: 0.21, r: 0.015, sy: 0.8, y0: 0.1},
      {kind: 'mouth', style: 'rasp', y: -0.1, z: 0.44, R: 0.09, h: 0.06},
      {kind: 'arms', style: 'crawl', each: [{phi: -0.35, len: 1.3, mirror: true}, {phi: -1, len: 0.75, w: 1.3, mirror: true}, {phi: -1.7, len: 0.7, w: 1.3, mirror: true}], n: 6, len: 0.5, w: 0.06, segs: 3, ks: 60, damp: 9, cosMax: 0.45, plan: 'crawl', z0: 0.34, y0: -0.08, taper: 0.78, h: 0.8, col: 'flesh', s0: -0.15, s1: -0.15, a0: 0.06, a1: 0.06, sw: 0.3}
    ],
    hit: [
      {a: [0, 0.35, -0.42], b: [0, 0.55, -0.42], r: 0.38},
      {a: [0, 0.05, 0.0], b: [0, 0.05, 0.45], r: 0.2}
    ],
    behaviour: {role: 'graze', floor: true}
  },
  // ringmouths, crawlers: the floor ambush (buildLurker) — the arm fan forward in two tiers, the mantle tucked behind
  lurker: {
    id: 'lurker',
    clade: 'ringmouths',
    size: 2.4,
    s: 1.6,
    coat: 'lurker',
    core: {kind: 'coilbody', R: 1.0, z: -0.7, y: 0.6, sx: 1.15, sy: 0.8, sz: 1.3, breathe: 0.04, bf: 1.3, beat: [0.9, 0]},
    parts: [
      {kind: 'ridge', w: 0.2, h: 0.2, len: 1.8, y: 1.3, z: -0.8},
      {kind: 'eyes', style: 'collar', n: 8, z: 0.3, R: 0.95, r: 0.032, sy: 0.6, y0: 0.6},
      {kind: 'eyes', style: 'cluster', n: 3, y: 0.95, z: 0.35, R: 0.36, r: 0.072},
      {kind: 'mouth', style: 'beak', y: 0.2, z: 0.5, R: 0.28},
      {kind: 'arms', style: 'crawl', each: [{phi: -0.32, len: 1.25, w: 0.9, mirror: true}, {phi: -0.8, len: 0.62, w: 1.3, mirror: true}, {phi: -1.25, len: 0.6, w: 1.3, mirror: true}, {phi: -1.7, len: 0.45, w: 1.2, mirror: true}], n: 8, len: 4.0, w: 0.34, segs: 5, curve: 0, ks: 45, damp: 8, cosMax: 0.45, plan: 'fan', z0: 0.3, y0: 0.12, taper: 0.78, h: 0.8, col: 'top', shade: true, s0: 0, s1: 0.5, a0: 0.04, a1: 0, k0: 1.2, k1: 1.8, sw: 0.15}
    ],
    hit: [{a: [0, 0.6, -1.0], b: [0, 0.6, -0.3], r: 0.95}],
    behaviour: {role: 'ambush', floor: true}
  },
  // ringmouths, crawlers: the curious omnivore (buildWatcher) — walks on four arms, four held up, a raised head that looks about
  watcher: {
    id: 'watcher',
    clade: 'ringmouths',
    size: 1.8,
    s: 1.0,
    coat: 'watcher',
    core: {kind: 'coilbody', R: 0.72, z: -0.55, y: 0.35, sx: 1.0, sy: 0.85, sz: 1.55, beat: [1.3, 1]},
    parts: [
      {kind: 'ridge', w: 0.18, h: 0.16, len: 1.8, y: 0.95, z: -0.55},
      {kind: 'eyes', style: 'collar', n: 8, z: 0.4, R: 0.6, r: 0.034, sy: 0.85, y0: 0.35},
      {kind: 'head', style: 'turret', y: 0.85, z: 0.5, R: 0.5, sy: 0.9, n: 5, er: 0.1, ex: 0.56, ey: 0.24, ez: 0.8},
      {kind: 'mouth', style: 'beak', y: 0.1, z: 0.45, R: 0.14},
      {kind: 'arms', style: 'crawl', n: 4, len: 2.2, w: 0.2, segs: 5, ks: 45, damp: 8, cosMax: 0.45, plan: 'equal', phase: 0.5, z0: 0.35, y0: 0.1, taper: 0.8, h: 0.85, col: 'top', shade: true, s0: -0.32, s1: -0.32, a0: 0.06, a1: 0.06, sw: 0.25},
      {kind: 'arms', style: 'raise', each: [{phi: -0.5, len: 1.3, w: 0.9, mirror: true}, {phi: -2.4, len: 0.7, w: 1.2, mirror: true}], n: 4, len: 2.0, w: 0.16, segs: 5, ks: 40, damp: 8, cosMax: 0.45, plan: 'raise', z0: 0.35, y0: 0.45, taper: 0.78, h: 0.85, col: 'top', shade: true, s0: 0.8, a0: 0.2, wob: 0.1, wf: 0.9, f0: 0.7, sw: 0.15}
    ],
    hit: [{a: [0, 0.35, -1.2], b: [0, 0.6, 0.5], r: 0.65}],
    behaviour: {role: 'watch', floor: true}
  },
  // ringmouths, the deep line: the dark's resident (buildPall) — black, eight arms webbed into a net held open, twelve pale eyes
  pall: {
    id: 'pall',
    clade: 'ringmouths',
    size: 9,
    s: 1.8,
    coat: 'pall',
    core: {kind: 'sac', R: 1.0, sy: 0.95, sz: 1.9, z: -1.1, ws: 9, hs: 7, cR: 1.05, cy: -0.05, cz: 1.1, csy: 0.9, csz: 0.75, beat: [0.5, 0]},
    parts: [
      {kind: 'ridge', w: 0.22, h: 0.22, len: 2.6, y: 0.95, z: -1.0},
      {kind: 'eyes', style: 'collar', n: 12, z: 1.3, R: 0.95, r: 0.069, sy: 0.9, y0: 0},
      {kind: 'mouth', style: 'beak', y: -0.1, z: 1.6, R: 0.3},
      {kind: 'arms', style: 'net', n: 8, z: 1.8, R: 0.5, len: 5.0, w: 0.34, segs: 5, curve: 0.12, ks: 30, damp: 7, cosMax: 0.4, plan: 'equal', col: 'top', shade: true, soft: false, web: true, wsp: 0.8, s0: 0.8, s1: 0.15, a0: 0.05, wob: 0.06, wf: 0.5, f0: 0.5}
    ],
    hit: [{a: [0, 0, -3.0], b: [0, 0, 1.8], r: 1.0}],
    behaviour: {role: 'wander'}
  },
  // ringmouths, the deep line: the big filter feeder (buildVeil) — no forward eyes, a collar of twelve, twenty-two arms webbed into a funnel
  veil: {
    id: 'veil',
    clade: 'ringmouths',
    size: 16,
    s: 1.4,
    coat: 'veil',
    core: {
      kind: 'sac',
      shape: 'lathe',
      prof: [
        [0.02, -6.2],
        [1.5, -4.8],
        [2.7, -1.8],
        [3.0, 1.2],
        [2.7, 3.8],
        [2.3, 4.9],
        [0.02, 5.3]
      ],
      segs: 10,
      cR: 2.75,
      cy: 0,
      cz: 4.6,
      csy: 0.9,
      csz: 0.6,
      cws: 10,
      chs: 7,
      beat: [0.8, 0]
    },
    parts: [
      {kind: 'ridge', w: 0.5, h: 0.5, len: 7, y: 2.75, z: 0.4},
      {kind: 'eyes', style: 'collar', n: 12, z: 5.3, R: 2.45, r: 0.064, sy: 0.82, y0: 0},
      {kind: 'mouth', style: 'beak', y: -0.2, z: 5.5, R: 1.0},
      {kind: 'skirt', z: -4.2, R: 3.0, h: 3.6, len: 3.2, f0: 0.7, f1: 0, amp: 0.2, k0: 1, sk: 0},
      {kind: 'arms', style: 'net', n: 22, z: 5.6, R: 2.1, len: 7, w: 0.16, segs: 3, curve: 0.2, ks: 20, damp: 6, cosMax: 0.3, plan: 'equal', col: 'belly', soft: true, web: true, wsp: 0.55, sieve: true, s0: 0.55, s1: 0.55, jet: false, a0: 0.1, wob: 0.05, wf: 0.4, f0: 0.8}
    ],
    hit: [{a: [0, 0, -4.6], b: [0, 0, 4.6], r: 2.8}],
    behaviour: {role: 'wander'}
  },
  // slowbloods, longbacks: the structure hunter (buildEel) — the body is one chain, the head its root
  eel: {
    id: 'eel',
    clade: 'slowbloods',
    size: 3.1,
    s: 0.765, // 7.0 m over all, its mouth and its lashes in (the person picked the sizes, 1 January 2027: BODIES.md; the old one was 9.1)
    coat: 'eel',
    core: {kind: 'longback', n: 14, L: 0.445, lt: 0.78, neck: 0.14, hl: 0.8, ridge: 0.14, prof: LONGB_PROF.map(q => q.slice()), plates: 3, lap: 0.155, lift: 0.035, vents: [[0, 0.05, 9, 0.046], [62, 0.015, 11, 0.052], [121, 0.06, 11, 0.048], [180, 0.02, 9, 0.046]], amp: 0.3, sp0: 0.25, spk: 0.3, kph: 1.1, ks: 260, damp: 16, cosMax: 0.6, beat: [2.2, 0.8]},
    parts: [
      {kind: 'eyes', style: 'ring', at: [[88, 0.415, 0.04], [-88, 0.415, 0.04], [26, 0.315, 0.02], [-34, 0.185, 0.023], [146, 0.345, 0.021], [-150, 0.235, 0.019], [93, 0.195, 0.017], [-91, 0.265, 0.015]]}, // the chief pair, and six small ones no two alike, among marks of their size
      {kind: 'mouth', style: 'wedges', z: 0.8, r: 0.28, len: 0.335, n: 6, edge: 'cut', kk: 0.7, pulse: true},
      {kind: 'tail', style: 'lashes', n: 3, len: 2.45, w: 0.1, segs: 5}
    ],
    behaviour: {role: 'hunter'}
  },
  // slowbloods, platebacks: the torpid floor ambush (buildStone) — a plated lump the colour of its floor, eight thick mouth tentacles
  stone: {
    id: 'stone',
    clade: 'slowbloods',
    size: 3,
    s: 1.0,
    coat: 'stone',
    core: {
      kind: 'lathe',
      prof: [
        [0.02, -2.6],
        [0.9, -2.5],
        [1.65, -1.6],
        [2.0, -0.4],
        [1.95, 0.9],
        [1.75, 1.7],
        [1.5, 2.1],
        [1.3, 2.25]
      ],
      segs: 10,
      sz: 0.52,
      y: -0.05,
      beat: [1.5, 0.9]
    },
    parts: [
      {kind: 'plates', rows: 3, n: 5, z0: 1.7, dz: 0.9, th: 0.1, l: 0.75, spread: 0.4675, yk: 0.5, wk: 0.35, rr: [1.4754, 1.8554, 1.9486, 1.8, 1.3311]},
      {kind: 'eyes', style: 'ring', z: 1.0, R: 1.5, size2: 0.06},
      {kind: 'barbels', style: 'cone', x: 0.55, y: -0.85, z: 2.25, len: 0.45, r: 0.05, rx: 1.2708, ry: 0.4},
      {kind: 'mouth', style: 'hole', z: 1.15, r: 0.8, len: 0.75}, // v11.257: the petals as pieces below — v11.260 mirrored pairs, their ring turned until it is its own mirror (the mouth was tentacles: {z: 1.15, r: 0.8, len: 0.75, n: 8, w: 0.3, segs: 2, tell: 0.06})
      {kind: 'limb', style: 'petal', x: -0.306147, y: 0.739103, z: 1.15, yaw: 22.20509, pitch: -42.37688, twist: 0, len: 1.096586, segs: 2, w: 0.3, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0.042, pulse: false, ring: 0, ringY: 0, fill: 0.724978, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.739103, y: 0.306147, z: 1.15, yaw: 44.58076, pitch: -16.21136, twist: 0, len: 1.096586, segs: 2, w: 0.3, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0.042, pulse: false, ring: 0, ringY: 0, fill: 0.724978, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.739103, y: -0.306147, z: 1.15, yaw: 44.58075, pitch: 16.2114, twist: 0, len: 1.096586, segs: 2, w: 0.3, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0.042, pulse: false, ring: 0, ringY: 0, fill: 0.724978, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.306147, y: -0.739103, z: 1.15, yaw: 22.20505, pitch: 42.3769, twist: 0, len: 1.096586, segs: 2, w: 0.3, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0.042, pulse: false, ring: 0, ringY: 0, fill: 0.724978, mirror: true, col: 'top', bloom: true},
      {kind: 'tail', style: 'stub'}
    ],
    hit: [{a: [0, -0.1, -2.2], b: [0, -0.1, 2.2], r: 1.0}],
    behaviour: {role: 'trap', floor: true}
  },
  // hingeshells, walkers: the floor grazer that walks on land. v11.511: 1.2 m over all (2 m before), and the person's pick as it was drawn ("the scuttle is perfect", 1 January 2027): hard leaves round one collar on its back, lifted to walk and
  // pressed to the rock to hide; under them a small dark body on six legs, two broad scrapers before a small mouth. The one of the clade whose shell moves
  scuttle: {
    id: 'scuttle',
    clade: 'hingeshells',
    size: 0.42,
    s: 0.52,
    coat: 'scuttle',
    core: {kind: 'plated', form: 'bare', n: 4, z1: 0.4, z2: -0.9, edge: 1, cl: 0.1, bend: 0, beat: [4, 4], out: [[-1.08, 0.052, 0.048, 0.04, 0.245], [-0.85, 0.19, 0.12, 0.09, 0.275], [-0.55, 0.33, 0.19, 0.13, 0.305], [-0.2, 0.43, 0.25, 0.16, 0.325], [0.15, 0.456, 0.264, 0.16, 0.325], [0.45, 0.396, 0.216, 0.14, 0.315], [0.7, 0.258, 0.128, 0.1, 0.295], [0.86, 0.12, 0.056, 0.06, 0.275]]},
    parts: [
      {kind: 'eyes', style: 'side', n: 2, z: 0.845, dz: 0.08, f: 80, df: 5, size: 0.02, size2: 0.017},
      {kind: 'comb', style: 'hoes', y: 0, z: 1, len: 1},
      {kind: 'mouth', style: 'plates', where: 'front', y: 0.245, z: 0.835, R: 0.036, snap: false},
      {kind: 'valves', style: 'leaves', n: 8, R: 1, z0: 0.1},
      {kind: 'legs', style: 'pace', n: 3, z: 0.38, dz: -0.33, f: 110, tuck: 0, hy: 0, kx: 0.03, ky: -0.08, fx: 0.1, fan: 0.04, floor: -0.004, wl: 0.046, stride: 0.3, lift: 0.09, duty: 0.6, pace: 0.25}
    ],
    hit: [{a: [0, 0.28, -0.72], b: [0, 0.28, 0.6], r: 0.34}],
    behaviour: {role: 'graze', floor: true}
  },
  // hingeshells, walkers: the floor ambush. v11.511: 3 m over all (4.8 m before). It lies in the sand with its back level with it: what is to be seen is two small eyes on stalks and two folded arms the colour of the sand, rust red on the
  // side that shuts
  trap: {
    id: 'trap',
    clade: 'hingeshells',
    size: 1.26,
    s: 1.1,
    coat: 'trap',
    core: {kind: 'plated', form: 'shield', n: 7, z1: 0.1, z2: -1.2, edge: 0.55, cl: 0.3, bend: 0, beat: [1.6, 0.8], out: [[-1.3, 0.2, 0.07, 0.08, -0.3], [-1, 0.4, 0.13, 0.13, -0.27], [-0.6, 0.58, 0.19, 0.155, -0.26], [-0.1, 0.68, 0.22, 0.17, -0.26], [0.35, 0.7, 0.22, 0.165, -0.26], [0.7, 0.6, 0.19, 0.14, -0.25], [0.95, 0.4, 0.12, 0.08, -0.215], [1.08, 0.22, 0.07, 0.04, -0.19]]},
    parts: [
      {kind: 'legs', style: 'small', n: 4, z: 0.1, dz: -0.28, f: 112, tuck: 0.06, kx: 0.2, ky: -0.02, fx: 0.34, fy: -0.08, wl: 0.05},
      {kind: 'mouth', style: 'plates', where: 'front', y: -0.215, z: 1.06, R: 0.055, snap: false},
      {kind: 'eyes', style: 'stalks', n: 1, x: 0.2, y: -0.36, z: 0.8, len: 0.33, size: 0.032, tilt: 12, splay: 14, thick: 1, sc: 'top', rise: 0.16, snap: false},
      {kind: 'weapon', style: 'fold', x: 0.3, y: -0.09, z: 0.95, len: 1, w: 1, pitch: 0, yaw: 0}
    ],
    behaviour: {role: 'trap', floor: true}
  },
  // hingeshells, walkers: the structure hunter. v11.511: 3.2 m over all, leg to leg (5.3 m before). It lies head down against a rock, spread on six long hooked legs, its back to the water; it lets go and falls on what goes by under it
  hook: {
    id: 'hook',
    clade: 'hingeshells',
    size: 1.5,
    s: 1,
    coat: 'hook',
    core: {kind: 'plated', form: 'shield', n: 8, z1: 0.62, z2: -1.05, edge: 0.34, cl: 0.16, bend: 0, lap: 1.3, beat: [1.6, 0.8], out: [[-1.1, 0.06, 0.06, 0.05, 0.02], [-0.8, 0.12, 0.11, 0.09, 0.01], [-0.3, 0.17, 0.16, 0.12, 0], [0.2, 0.2, 0.19, 0.14, 0], [0.6, 0.21, 0.2, 0.14, 0], [0.9, 0.17, 0.16, 0.12, -0.01], [1.12, 0.1, 0.08, 0.07, -0.03], [1.2, 0.06, 0.04, 0.04, -0.04]]},
    parts: [
      {kind: 'eyes', style: 'side', n: 4, z: 1.04, dz: 0.085, f: 78, df: 3, size: 0.033, size2: 0.02},
      {kind: 'comb', n: 3, y: -0.02, z: 1.16, w: 0.012, len: 0.16},
      {kind: 'mouth', style: 'plates', where: 'front', y: -0.05, z: 1.19, R: 0.045, snap: false},
      {kind: 'legs', style: 'grip', n: 3, z: 0.5, dz: -0.5, f: 104, tuck: 0.04, hy: 0.03, kx: 0.72, ky: 0.24, fx: 1.42, fan: 0.62, floor: -0.3, up: 1.1, wl: 0.045, hook: 0.2, wob: 0.05},
      {kind: 'tailplate', style: 'spine', sz: -1.14, sl: 0.34, sr: 0.05}
    ],
    behaviour: {role: 'ambush'}
  },
  // hingeshells, walkers: the scavenger at the rim of the dark. v11.511: 2.4 m leg to leg (3.5 m before): eight legs, each four times as long as what they carry, a few small plates and a hose that pecks
  picker: {
    id: 'picker',
    clade: 'hingeshells',
    size: 1.02,
    s: 1.03,
    coat: 'picker',
    core: {kind: 'plated', form: 'small', n: 4, z1: 0.08, z2: -0.25, edge: 0.1, cl: 0.07, bend: 0, beat: [2, 1], out: [[-0.27, 0.03, 0.03, 0.025, 0.01], [-0.16, 0.062, 0.06, 0.04, 0], [-0.02, 0.085, 0.085, 0.05, -0.005], [0.1, 0.085, 0.08, 0.05, -0.005], [0.2, 0.06, 0.05, 0.035, -0.01], [0.27, 0.03, 0.02, 0.02, -0.015]]},
    parts: [
      {kind: 'eyes', style: 'side', n: 1, z: 0.19, dz: 0.03, f: 78, df: 4, size: 0.013, size2: 0.01},
      {kind: 'mouth', style: 'peck', y: -0.025, z: 0.25, len: 0.34, r: 0.021, dip: 0.45, pk: 0.9, wob: 0.05},
      {kind: 'tailplate', style: 'spine', sz: -0.28, sl: 0.2, sr: 0.026, st: 0.004},
      {kind: 'legs', style: 'tread', n: 4, z: 0.12, dz: -0.09, f: 104, tuck: 0.02, hy: 0.01, kx: 0.52, ky: 0.36, fx: 1.1, fan: 0.72, floor: -0.357, wl: 0.022, stride: 0.42, lift: 0.12, duty: 0.62, pace: 0.5, step: 3, side: 1.57}
    ],
    hit: [{a: [0, 0, -0.22], b: [0, 0, 0.2], r: 0.13}],
    behaviour: {role: 'graze', floor: true}
  },
  // hingeshells, paddlers: the small forage. v11.511: the same 0.3 m: three plates and a shield over a tail that hangs curled and is flung under it as it bolts. It is the one seen in hundreds: 150 faces and two small pieces that move
  flicker: {
    id: 'flicker',
    clade: 'hingeshells',
    size: 0.105,
    s: 0.1,
    coat: 'flicker',
    mat: 'glass',
    core: {kind: 'plated', form: 'small', n: 3, z1: 0.35, z2: -0.75, edge: 0.36, cl: 0.2, bend: 0, beat: [5, 0.3], out: [[-0.8, 0.18, 0.15, 0.12, 0.02], [-0.45, 0.24, 0.23, 0.175, 0.03], [0.1, 0.27, 0.285, 0.22, 0.02], [0.6, 0.23, 0.24, 0.195, -0.02], [1, 0.15, 0.14, 0.13, -0.07], [1.25, 0.06, 0.04, 0.05, -0.1]]},
    parts: [
      {kind: 'eyes', style: 'side', n: 1, z: 0.98, dz: 0.1, f: 82, df: 3, size: 0.05, size2: 0.04},
      {kind: 'mouth', style: 'slit', y: -0.24, z: 0.85, R: 0.05, h: 0.045},
      {kind: 'legs', style: 'swim', n: 3, x: 0.13, y: 0.04, z: 0.23, dz: -0.28, ll: 0.6, wl: 0.044, splay: 24},
      {kind: 'tailplate', style: 'abdomen', n: 2, w0: 0.165, dw: 0.04, seg: 0.42, curl: 0.3, y: 0.03, z: -0.82, amp: 0.12, flick: 1.4}
    ],
    behaviour: {role: 'boid'}
  },
  // hingeshells, walkers: the sediment-feeding giant. v11.511 (the person: "B for the tread"): many narrow heavy plates and one great brow, its eyes in the dark under it, the body hung below on twenty-six legs; a rake of spines before its mouth
  tread: {
    id: 'tread',
    clade: 'hingeshells',
    size: 7,
    s: 1.0,
    coat: 'tread',
    core: {kind: 'plated', form: 'brow', n: 15, z1: 3, z2: -9, edge: 2.1, cl: 0.7, bend: 14, beat: [1.4, 0.6], out: [[-9.2, 0.881, 0.674, 0.534, -0.19], [-7.25, 1.309, 0.985, 0.726, -0.21], [-4.568, 1.749, 1.318, 0.888, -0.25], [-1.642, 2.144, 1.629, 1.019, -0.29], [1.039, 2.407, 1.832, 1.1, -0.31], [3.234, 2.478, 1.88, 1.1, -0.31], [5.184, 2.407, 1.757, 1.019, -0.31], [6.769, 2.144, 1.407, 0.873, -0.31], [7.5, 1.727, 1.021, 0.743, -0.31]]},
    parts: [
      {kind: 'eyes', style: 'front', n: 10, x: 1.38, r: 0.8, y: 0, z: 6.13, arc: 64, drop: 0.9, size: 0.08},
      {kind: 'comb', style: 'teeth', n: 13, x: 1.5, y: -0.5, z: 6.1, w: 0.105, len: 1.86, stag: 0.16, rake: 12.7},
      {kind: 'mouth', style: 'plates', where: 'under', y: -1.36, z: 5.05, R: 0.24, snap: false},
      {kind: 'legs', style: 'tread', n: 13, z: 3, dz: -0.883, f: 118, tuck: 0.3, hy: 0.15, kx: 0.34, ky: 0, fx: 0.4, floor: -2.45, wl: 0.17, stride: 0.8, lift: 0.3, duty: 0.66, pace: 0.5, step: 0.9, side: 2.2}
    ],
    behaviour: {role: 'graze', floor: true}
  },
  // hingeshells, paddlers: the big filter feeder (buildComb) — frontal combs that sweep, a slow flap wave under raised valves, a tail fan
  // v11.511: 13 m over all with its combs (17.9 m before): a long light body with wide paddles behind the two combs
  comb: {
    id: 'comb',
    clade: 'hingeshells',
    size: 5,
    s: 1,
    coat: 'comb',
    core: {kind: 'plated', form: 'shield', n: 12, z1: 2.5, z2: -4.2, edge: 0.5, cl: 0.2, bend: 22, beat: [0.9, 0.5], out: [[-4.3, 0.12, 0.1, 0.08, 0.05], [-3.4, 0.26, 0.19, 0.14, 0.04], [-2, 0.42, 0.3, 0.21, 0.03], [-0.5, 0.54, 0.38, 0.26, 0.02], [1, 0.6, 0.43, 0.28, 0.01], [2.4, 0.6, 0.42, 0.28, 0], [3.3, 0.48, 0.31, 0.22, -0.04], [4, 0.3, 0.17, 0.14, -0.08], [4.4, 0.17, 0.08, 0.07, -0.1]]},
    parts: [
      {kind: 'eyes', style: 'side', n: 2, z: 3.9, dz: 0.2, f: 86, df: 4, size: 0.035, size2: 0.028},
      {kind: 'mouth', style: 'plates', where: 'under', y: -0.21, z: 3.6, R: 0.1, snap: false},
      {kind: 'tailplate', style: 'fan', w: 0.5, l: 1.5, x: 0.05, dx: 0.15, y: 0.05, dy: 0.02, z: -4.25, dz: 0.06},
      {kind: 'flaps', style: 'oars', np: 12, z0: 2.1, z1: -3.8, f: 102, tuck: 0.05, ox: 1, oy: 0.12, oz: 0.35, len: 1.75, w: 0.5, amp: 0.3, lag: 0.8},
      {kind: 'weapon', style: 'combs', x: 0.3, y: -0.2, z: 4.2, n: 3, seg: 1.25, teeth: 7, tl: 1.05, len: 1, w: 1.5}
    ],
    behaviour: {role: 'wander'}
  },
  // ---------- v11.66: the hingeshell variety pass — five forms by mechanism (PLANET roster; CLADES, the tells) ----------
  // Written as the lab exports them (dense, the person's rule for new code); every one validated and previewed headless (test/preview.js).
  // paddlers: the comb's small relative in the lit, fed water — a filter-feeding swarmer the size of a forearm, its frontal combs sweeping; tells: stalked eyes, flap rows
  // v11.511: the same length as before, 0.6 m: a short arched body, one stiff piece (bend 0), its two rows of paddles beating as one each
  sifter:{id:'sifter',clade:'hingeshells',size:0.193,s:0.1,coat:'sifter',core:{kind:'plated',form:'small',n:4,z1:0.55,z2:-1.45,edge:0.35,cl:0.32,bend:0,beat:[2.6,1.3],out:[[-1.5,0.16,0.14,0.1,-0.09],[-0.9,0.3,0.34,0.2,-0.02],[-0.2,0.42,0.53,0.31,0.03],[0.5,0.46,0.55,0.33,0.035],[1.1,0.34,0.4,0.23,0],[1.55,0.16,0.14,0.12,-0.06]]},parts:[{kind:'eyes',style:'side',n:1,z:1.15,dz:0.1,f:84,df:3,size:0.045,size2:0.035},{kind:'mouth',style:'plates',where:'under',y:-0.16,z:1.2,R:0.09,snap:false},{kind:'flaps',style:'oars',np:4,z0:0.5,z1:-1.1,f:106,tuck:0.09,ox:0.8,oy:0.5,oz:0.5,len:0.8,w:0.42,amp:0.5},{kind:'weapon',style:'combs',x:0.16,y:-0.14,z:1.35,n:3,seg:0.55,teeth:3,tl:0.7,len:1,w:1.3},{kind:'tailplate',style:'spine',sz:-1.5,sl:1.57,sr:0.12}],behaviour:{role:'boid'}},
  // hingeshells, walkers: the seep form — black by the sulfide it lives in, poison by its diet (combat.js POISON). v11.511: 1.2 m over all (2.3 m before): thick plates with the seep's pale crust grown on them, on eight short legs
  cinder: {
    id: 'cinder',
    clade: 'hingeshells',
    size: 0.62,
    s: 1,
    coat: 'cinder',
    core: {kind: 'plated', form: 'shield', n: 5, z1: 0.2, z2: -0.44, edge: 0.36, cl: 0.2, bend: 0, lap: 1.7, crust: 3, beat: [2, 1], out: [[-0.5, 0.07, 0.05, 0.05, 0.02], [-0.38, 0.14, 0.1, 0.08, 0.01], [-0.15, 0.22, 0.16, 0.11, 0], [0.1, 0.25, 0.19, 0.12, 0], [0.3, 0.23, 0.17, 0.11, 0], [0.46, 0.15, 0.1, 0.08, -0.02], [0.55, 0.08, 0.04, 0.05, -0.04]]},
    parts: [
      {kind: 'eyes', style: 'side', n: 2, z: 0.45, dz: 0.05, f: 84, df: 3, size: 0.012, size2: 0.01},
      {kind: 'mouth', style: 'plates', where: 'under', y: -0.1, z: 0.45, R: 0.035, snap: false},
      {kind: 'comb', n: 3, y: -0.03, z: 0.52, w: 0.009, len: 0.12},
      {kind: 'legs', style: 'pace', n: 4, z: 0.22, dz: -0.17, f: 106, tuck: 0.03, hy: 0, kx: 0.1, ky: 0, fx: 0.2, fan: 0.12, floor: -0.25, wl: 0.028, stride: 0.2, lift: 0.06, duty: 0.6, pace: 0.3}
    ],
    behaviour: {role: 'graze', floor: true}
  },
  // hingeshells, walkers: the surf-zone walker, on the rock the waves strike. v11.511: 0.9 m over all (1.9 m before), and flat: its hems come down to the rock all round, so that a wave goes over it
  wedge: {
    id: 'wedge',
    clade: 'hingeshells',
    size: 0.43,
    s: 0.97,
    coat: 'wedge',
    core: {kind: 'plated', form: 'shield', n: 6, z1: 0.13, z2: -0.36, edge: 0.28, cl: 0.14, bend: 0, flare: 0.06, beat: [3.5, 3], out: [[-0.46, 0.08, 0.03, 0.02, -0.075], [-0.34, 0.2, 0.07, 0.03, -0.07], [-0.15, 0.3, 0.105, 0.035, -0.066], [0.03, 0.335, 0.115, 0.035, -0.066], [0.18, 0.325, 0.105, 0.035, -0.068], [0.32, 0.24, 0.062, 0.03, -0.074], [0.42, 0.13, 0.02, 0.02, -0.082], [0.46, 0.06, 0.006, 0.012, -0.088]]},
    parts: [
      {kind: 'eyes', style: 'side', n: 2, z: 0.36, dz: 0.05, f: 82, df: 2, size: 0.011, size2: 0.009},
      {kind: 'mouth', style: 'plates', where: 'under', y: -0.085, z: 0.34, R: 0.03, snap: false},
      {kind: 'legs', style: 'pace', n: 4, z: 0.17, dz: -0.13, f: 96, tuck: 0.05, hy: -0.01, kx: -0.03, ky: -0.015, fx: 0, fan: 0.05, floor: -0.118, wl: 0.026, stride: 0.12, lift: 0.03, duty: 0.6, pace: 0.2}
    ],
    behaviour: {role: 'graze', floor: true}
  },
  // hingeshells, walkers: the flats' burrower that is not the trap — no weapon, the mouth under, on the sand the grazers pasture. v11.511: 1.8 m over all (3.1 m before): its front is a ploughshare, low at the point, hollow at the flanks, and turns the sand
  // to either side
  plough: {
    id: 'plough',
    clade: 'hingeshells',
    size: 0.93,
    s: 0.94,
    coat: 'plough',
    core: {kind: 'plated', form: 'prow', n: 6, z1: 0.12, z2: -0.76, edge: 0.46, cl: 0.26, bend: 0, horn: 0.7, beat: [1.5, 0.8], out: [[-0.84, 0.1, 0.07, 0.06, -0.05], [-0.62, 0.2, 0.15, 0.1, -0.06], [-0.25, 0.31, 0.23, 0.13, -0.07], [0.05, 0.36, 0.26, 0.14, -0.08], [0.12, 0.5, 0.27, 0.14, -0.08], [0.45, 0.34, 0.19, 0.11, -0.12], [0.75, 0.15, 0.09, 0.07, -0.18], [0.94, 0.025, 0.016, 0.02, -0.23]]},
    parts: [
      {kind: 'eyes', style: 'side', n: 2, z: 0.36, dz: 0.06, f: 86, df: 2, size: 0.013, size2: 0.011},
      {kind: 'mouth', style: 'plates', where: 'under', y: -0.24, z: 0.42, R: 0.05, snap: false},
      {kind: 'comb', style: 'teeth', n: 8, x: 0.13, y: -0.25, z: 0.44, w: 0.012, len: 0.1, stag: 0.03, rake: 15},
      {kind: 'legs', style: 'pace', n: 4, z: -0.1, dz: -0.17, f: 108, tuck: 0.05, hy: 0, kx: 0.05, ky: -0.02, fx: 0.14, fan: 0.08, floor: -0.31, wl: 0.034, stride: 0.22, lift: 0.06, duty: 0.6, pace: 0.3}
    ],
    behaviour: {role: 'graze', floor: true}
  },
  // paddlers: the sill relict (SEAFLOOR §3) — the hose's line stranded on the drowned summits as their island sank, larger, pale, its eyes small below the light and its comb large, the proboscis picking pickers off the rock; tells: stalked eyes, flap rows
  // v11.511: 8 m over all (12.2 m before): the hose's old pale relative, its plates thick and standing out at the hems, its hose short and stout
  relict:{id:'relict',clade:'hingeshells',size:2.6,s:1,coat:'relict',core:{kind:'plated',form:'shield',n:6,z1:1,z2:-2.3,edge:0.55,cl:0.25,bend:12,lap:2,under:0.66,flare:0.4,beat:[1,0.5],out:[[-2.4,0.2,0.17,0.12,0.08],[-1.8,0.42,0.33,0.2,0.06],[-1,0.66,0.5,0.27,0.03],[-0.1,0.82,0.62,0.31,0],[0.7,0.86,0.66,0.33,0],[1.3,0.8,0.6,0.3,-0.02],[1.9,0.58,0.4,0.22,-0.06],[2.4,0.3,0.19,0.13,-0.1]]},parts:[{kind:'eyes',style:'side',n:1,z:1.85,dz:0.2,f:84,df:4,size:0.03,size2:0.024},{kind:'mouth',style:'plates',where:'probe',y:-0.12,z:2.2,R:0.17,plen:1.3,dip:0.12,snap:false},{kind:'comb',n:4,y:-0.1,z:2.36,w:0.04,len:0.45},{kind:'flaps',style:'oars',np:9,z0:0.8,z1:-1.9,f:112,tuck:0.13,ox:0.7,oy:0.7,oz:0.5,len:0.7,w:0.28,amp:0.3},{kind:'tailplate',style:'spine',sz:-2.45,sl:1.95,sr:0.22}],behaviour:{role:'hunter'}},
  // drifters, bells: the pulser of the lit water (buildJelly) — colourless, eight arms hung loose that part round what swims through
  jelly: {
    id: 'jelly',
    clade: 'drifters',
    size: 1.4,
    s: 1.2,
    coat: 'jelly',
    mat: 'glass',
    core: {kind: 'bell', R: 0.72, H: 0.56, segs: 8, inner: true, core: true, pulse: 0.1, sway: 0.06, beat: [1.6, 0]},
    parts: [{kind: 'arms', style: 'hang', n: 8, R: 0.42, len: 2.4, w: 0.035, segs: 4, ks: 14, damp: 5, cosMax: 0.2, phase: 0, y0: -0.06, taper: 0.9, col: 'arm', soft: true, a0: 0.08, pm: 0.5}],
    hit: [{a: [0, 0, 0], b: [0, 0, 0], r: 0.62}],
    behaviour: {role: 'drift'}
  },
  // drifters, floats: sails the surface, fishes with lines (buildSailer) — a crested float, eight 25 m lines and eight short ones
  sailer: {
    id: 'sailer',
    clade: 'drifters',
    size: 1.8,
    s: 1,
    coat: 'sailer',
    mat: 'glass',
    core: {kind: 'float', sx: 0.62, sy: 0.5, sz: 1.8, y: 0.05, crest: true, cn: 9, ch: 0.62, bodies: 18, beat: [1, 0]},
    parts: [
      {kind: 'arms', style: 'lines', n: 8, R: 0.32, len: 25, w: 0.05, segs: 14, ks: 8, damp: 4, cosMax: 0.35, phase: 0.2546, y0: -0.45, taper: 0.97, col: 'arm', soft: true, lean: 2.6, toff: 0},
      {kind: 'arms', style: 'lines', n: 8, R: 0.5, len: 2.4, w: 0.04, segs: 3, ks: 12, damp: 5, cosMax: 0.3, phase: 0.7639, y0: -0.4, taper: 0.85, col: 'arm', soft: true, lean: 1.2, toff: 1}
    ],
    hit: [{a: [0, 0.05, -1.2], b: [0, 0.05, 1.2], r: 0.58}],
    behaviour: {role: 'sail'}
  }
};
// the scale variants (v11.25): the same spec at another size in another coat, so the bestiary's l and the lab's list have them
SPECS.deepbell = Object.assign({}, SPECS.jelly, {id: 'deepbell', size: 4.5, s: 3.8, coat: 'deepbell'});
SPECS.greatsailer = Object.assign({}, SPECS.sailer, {id: 'greatsailer', size: 4.5, s: 2.5});
SPECS.glim = Object.assign({}, SPECS.darter, {id: 'glim', size: 0.183, s: 0.367, coat: 'glim'});
// a blank of each clade, for the lab's "new" (the players' proportions, the required parts)
const SPEC_BLANK = {
  ringmouths: {
    id: 'new',
    clade: 'ringmouths',
    size: 1.6,
    s: 1,
    coat: 'softP',
    core: {kind: 'mantle', L: 2.5, R: 0.6, beat: [1.8, 0.45]},
    parts: [
      {kind: 'eyes', style: 'collar', n: 8},
      {kind: 'mouth', style: 'beak'},
      {kind: 'arms', style: 'jet', each: [{phi: -0.55, len: 1.35, w: 0.95, mirror: true}, {phi: -1.3, len: 0.5, w: 1.7, sp: 0.7, mirror: true}, {phi: -2.05, len: 0.5, w: 1.7, sp: 0.7, mirror: true}, {phi: -2.9, len: 0.5, w: 1.4, sp: -0.15, mirror: true}], n: 8, len: 2.1, w: 0.21, segs: 4}
    ]
  },
  slowbloods: {
    id: 'new',
    clade: 'slowbloods',
    size: 1.8,
    s: 1,
    coat: 'finP',
    core: {kind: 'lathe', prof: FIN_PROF, segs: 8, beat: [1.5, 0.9]},
    parts: [
      {kind: 'eyes', style: 'ring', z: 1.1, R: 0.37},
      {kind: 'mouth', style: 'hole', z: 1.38, r: 0.22, len: 0.5}, // v11.257: the petals as pieces below — v11.260 mirrored pairs, their ring turned until it is its own mirror (the mouth was tentacles: {z: 1.38, r: 0.22, len: 0.5, n: 6, w: 0.1, segs: 2})
      {kind: 'limb', style: 'petal', x: -0.11, y: 0.190526, z: 1.38, yaw: 12.40738, pitch: -20.41285, twist: 0, len: 0.54626, segs: 2, w: 0.1, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.970234, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.22, y: 0, z: 1.38, yaw: 23.74949, pitch: 0, twist: 0, len: 0.54626, segs: 2, w: 0.1, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.970234, mirror: true, col: 'top', bloom: true},
      {kind: 'limb', style: 'petal', x: -0.11, y: -0.190526, z: 1.38, yaw: 12.40746, pitch: 20.4128, twist: 0, len: 0.54626, segs: 2, w: 0.1, taper: 0.68, curl: 0, gape: 0.7, rest: 0, tell: 0, pulse: false, ring: 0, ringY: 0, fill: 0.970234, mirror: true, col: 'top', bloom: true},
      {kind: 'tail', style: 'lathe', prof: FIN_TPROF, z: -0.55, lz: -1.25, lh: 0.85, ll: 0.5}
    ]
  },
  hingeshells: {
    id: 'new',
    clade: 'hingeshells',
    size: 3,
    s: 1,
    coat: 'lash',
    core: {kind: 'trunk', L: 5.5, n: 8, w0: 1.1, w1: 0.45, h0: 0.9, h1: 0.4, hw: 1.1, hh: 0.9, hl: 1.1, beat: [1.6, 0.8]},
    parts: [
      {kind: 'eyes', style: 'rim'},
      {kind: 'mouth', style: 'plates', where: 'front'},
      {kind: 'flaps', style: 'sides', np: 9}
    ]
  },
  drifters: {
    id: 'new',
    clade: 'drifters',
    size: 1.4,
    s: 1.2,
    coat: 'jelly',
    mat: 'glass',
    core: {kind: 'bell', R: 0.72, H: 0.56, beat: [1.6, 0]},
    parts: [{kind: 'arms', style: 'hang', n: 8}]
  }
};
// ---------- save, load, export ----------
// A coat with every colour the clade's bodies read (v11.70). A palette is a species' own keys: the jetter's has no `top` and no `shell`, so
// in the lab a jetter's coat on a sac, or a shell added under it, threw in merge (a part with no colour) and the panel said "the build
// failed". The missing keys come from the clade's other coats — the blank's first, then the roster's in order (all: then any coat's, the lab's second try) — and the given ones are kept.
// Only the lab calls it, and only when a build has thrown: a key filled in ahead of need would cut short the `pal.mouth || pal.band` chains
// the kit chooses colours by, and move the roster's.
function coatFill(coat,clade,all){const pal=typeof coat==='string'?PAL[coat]:coat,out=Object.assign({},pal||{}),add=p=>{for(const k in p)if(out[k]===undefined&&Array.isArray(p[k]))out[k]=p[k].slice();};
  if(SPEC_BLANK[clade])add(PAL[SPEC_BLANK[clade].coat]);for(const id in SPECS)if(SPECS[id].clade===clade&&typeof SPECS[id].coat==='string')add(PAL[SPECS[id].coat]);if(all)add(DRY_PAL);delete out.note;return out;}
function specToJSON(spec) {
  return JSON.stringify(spec, (k, v) => (typeof v === 'number' ? +v.toFixed(4) : v));
}
function specFromJSON(txt) {
  const o = JSON.parse(txt);
  if (!o || !o.core || !o.clade) throw new Error('not a spec');
  return o;
}
function specToHash(spec) {
  return '#lab=' + btoa(unescape(encodeURIComponent(specToJSON(spec))));
}
function specFromHash(h) {
  const m = /lab=([A-Za-z0-9+/=]+)/.exec(h || '');
  return m ? specFromJSON(decodeURIComponent(escape(atob(m[1])))) : null;
}
// The three lines a species needs in creatures_defs.js (a PAL entry if the coat is inline, the DEFS entry with the stats, the ROSTER
// entry), plus the spec itself for SPECS. A placed species is still a SPAWN envelope written by hand.
function specExport(spec) {
  const st = statsOf(spec),
    id = spec.id || 'new',
    b = spec.behaviour || {},
    role = b.role === 'player' ? 'hunter' : b.role || 'wander';
  const coat = typeof spec.coat === 'string' ? spec.coat : id;
  const lines = [];
  if (typeof spec.coat !== 'string')
    lines.push('// PAL: ' + id + ':' + JSON.stringify(spec.coat, (k, v) => (typeof v === 'number' ? +v.toFixed(2) : v)));
  const d = {size: spec.size, hp: 100, role: role, cruiseF: 0.45, home: Math.round(20 + spec.size * 20)}; // v11.71: no speed, no turn — defPhysics reads them off the build
  if (role === 'hunter') {
    d.prey = ['darter'];
    d.detect = Math.round(10 + spec.size * 6);
    d.reach = st.reach;
    d.dmg = Math.round(st.mass * 3);
    d.biteCD = 1.2;
    d.cool = 3;
  }
  if (st.legs) d.legs = true;
  if (st.jet) d.jetter = true;
  lines.push('// DEFS: ' + id + ':{build:()=>compile(SPECS.' + id + ',undefined,PAL.' + coat + '),' + JSON.stringify(d).slice(1));
  lines.push("// ROSTER: {id:'" + id + "',clade:'" + spec.clade + "',family:'?',niche:'?',new:true}");
  lines.push('// SPECS: ' + id + ':' + specToJSON(spec));
  return lines.join('\n');
}
