// flora.js — the species (TAXA.md: three photosynthetic lines and four animal lines; FLORA.md: the eight bauplans from grow.js), the
// kept geometries, the rock kits, and the table: density and tolerance envelope per species
// There are no biomes (world.js): every entry has `per` (instances per cell at full tolerance) and `env`, a tolerance envelope over the
// conditions — h (ground height), slope, sub (0 mud .. 0.33 sand .. 0.66 rubble .. 1 rock), flow, expo (wave exposure), nut (food),
// young (fresh basalt), heat (vent), shel (the lagoon), rel (relief: 0.5 flat, 1 a crest) — each [lo,hi] with a soft edge (envW).
// A species is species(id, fields, build): build(rg,k) makes variant k (0..2) as parts, with its own colliders and pads; the three are
// packed into one geometry (grow.js). Weeds are `photo` with a `line` (green | float | red, TAXA): their vertex colours are near-white
// and the cell tints each instance by pigment(ground depth, line), so a line's colour is its signature and its band a consequence.
// Animals carry their line's colours in the geometry and a tint list.
// ---------- the greens: jointed axes, bright water, 0 to ~−40 (turf; the runners strap and grape; the mineral chain; the land forms below) ----------
// ---------- the floaters: a rope with floats, the fed flanks, ~−15 to ~−80 (wisp; the blades ribbon and ladder; the floats bladder and stipe) ----------
const WSTEM = [0.72, 0.62, 0.45],
  WFLOAT = [1.06, 1.02, 0.8],
  WHOLD = [0.55, 0.48, 0.38];
// the exposure ecotypes (v11.67, grow.js ecoK): an `eco` species' k is the wave exposure at the instance — 0 sheltered, 2 exposed — and its builder
// reads it as the kelps do: exposed short, thick, narrow, splayed and heavy at the holdfast; sheltered long, broad, thin, all blade. ex=k/2 below.
function turfB(rg,k){const P=[],ex=k/2;tuft(P,{n:4+k,len:lerp(0.42,0.24,ex),w:lerp(0.09,0.12,ex),spread:lerp(0.4,0.75,ex),jit:0.22},rg,0,0,0);return {P:P};} // a lawn: longer and looser in shelter, a dense short mat in the surf
function wispB(rg,k){const P=[],ex=k/2;tuft(P,{n:6+k,len:lerp(1.15,0.6,ex),w:lerp(0.05,0.08,ex),spread:lerp(0.6,1.0,ex),jit:0.25},rg,0,0,0);return {P:P};} // the floaters' founder: tall and loose in shelter, low and splayed where the waves reach
// strap: two-ranked blades from a runner along the sand — six wide short blades leaning out both ways, so a runner reads as a tuft
// of pasture and not (as the v9.5 four tall narrow blades did, seen from a body length away) as three dark lines from a point
// v11.116 (analysis_flora_diversity §5.3): a runner green spreads by its runners, so a meadow is one clone and clones differ — k is the
// meadow's (placeFloraType `clone`, grow.js cloneK), not the plant's: 0 the pasture (six wide short blades leaning out both ways, as to
// v11.115), 1 the upright fan (four long narrow blades standing nearly straight from one sheath: turtle grass's habit), 2 the paired ovals
// (small leaf pairs on short stalks at each node of a creeping runner: Halophila's, a low lace on the sand)
function strapB(rg,k){const P=[];
  if(k===1){P.push(part(G.box(0.07,0.12,0.07),0,0.06,0,WSTEM));for(let i=0;i<4;i++){const L=1.4+rg()*0.6,lean=(i-1.5)*0.16+(rg()-0.5)*0.1,pg=G.plane(0.16,L);pg.translate(0,L/2,0);P.push(part(pg,0,0.1,(rg()-0.5)*0.06,W,{r:[0.15*(rg()-0.5),(i-1.5)*0.55+0.3*(rg()-0.5),lean],order:'YXZ'}));}return {P:P};}
  if(k===2){P.push(part(G.box(0.03,0.02,1.3),0,0.01,0,WSTEM));for(let i=0;i<5;i++){const z=-0.55+i*0.27;for(const s of [-1,1]){const a=s*(0.7+rg()*0.4),L=0.1+rg()*0.05,dx=Math.sin(a)*L,dy=0.02+Math.cos(a)*L;
      P.push(part(G.box(0.012,L,0.012),dx/2,dy/2,z,WSTEM,{r:[0,0,-a]}));P.push(part(G.sph(0.09,4,2),dx,dy+0.01,z,W,{s:[1.1,0.18,1.8],r:[s*0.25,rg()*0.6,0]}));}}return {P:P};}
  P.push(part(G.box(0.05,0.03,1.2),0,0.015,0,WSTEM));
  for(let i=0;i<6;i++){const L=0.9+rg()*0.5,lean=(i%2?1:-1)*(0.45+rg()*0.35);P.push(part(G.plane(0.24,L),-Math.sin(lean)*L/2,Math.cos(lean)*L/2,-0.5+i*0.2,W,{r:[0.2*(rg()-0.5),0.4*(rg()-0.5),lean],order:'YXZ'}));}
  return {P:P};}
// paddle (v11.67, SEAFLOOR §2's turbidity form): the runner line's answer to stirred water — surf over sand, where the strap's thin blades are
// scoured and shaded and the floaters' ropes snap. A runner with a few broad, short, thick blades (a box, not a plane: a rind-thick cuticle
// that sheds sand and takes the scour) leaning downstream, low. Costs light per gram, so it holds only where `turb` is high in the light: a
// scrap of our windward shallows, five square kilometres of the giant's — the one sessile thing that tells the two islands apart at a glance.
function paddleB(rg,k){const P=[part(G.box(0.05,0.03,1.0),0,0.015,0,WSTEM)],ex=k/2,n=3+(k%2);
  for(let i=0;i<n;i++){const L=lerp(0.62,0.42,ex)*(0.85+rg()*0.3),w=lerp(0.34,0.28,ex),lean=(i%2?1:-1)*(0.55+rg()*0.35);
    P.push(part(G.box(w,L,0.035),-Math.sin(lean)*L/2,Math.cos(lean)*L/2+0.02,-0.4+i*(0.8/(n-1)),W,{r:[0.3*(rg()-0.5),0.4*(rg()-0.5),lean],order:'YXZ'}));}
  return {P:P};}
// chain: rigid runs of calcified discs, edge to edge (mineral where the rasps are). eco (v11.67): short stout runs of thick discs in the surf, longer runs of thinner ones in shelter
function chainB(rg,k){const P=[],ex=k/2,nd=4-k;
  for(let b=0;b<2;b++){const N=axis(P,{segs:2,len:lerp(0.5,0.3,ex),r0:lerp(0.03,0.04,ex),r1:lerp(0.02,0.03,ex),lean:0.9,wander:0.3,sides:4,open:true,col:WSTEM},rg),t=N[N.length-1];
    let p=V3(t.x,t.y,t.z),d=t.d.clone();const dr=lerp(0.1,0.13,ex),th=lerp(0.03,0.045,ex);
    for(let q=0;q<nd;q++){d.x+=(rg()-0.5)*0.6;d.z+=(rg()-0.5)*0.6;d.normalize();p.add(d.clone().multiplyScalar(dr));const n=d.clone().cross(UP);if(n.lengthSq()<0.01)n.set(1,0,0);
      P.push(part(G.cyl(dr*1.05,dr*0.95,th,4),p.x,p.y,p.z,W,{dir:n}));p.add(d.clone().multiplyScalar(dr*0.9));}}
  return {P:P};}
// tress (v11.118, analysis_flora_diversity §5.5; TAXA's greens, the runner): the strap's congener in the deep lagoons, −46 to −22, where
// the light is a third of the shallows' — the shade form: fewer, longer, narrower uprights (more blade for the light per gram of runner).
// k the clone's, as the strap's: 0 one ribbon at each node, 1 ribbon pairs, 2 the rush form (round leaves in tufts: Syringodium's)
function tressB(rg,k){const P=[part(G.box(0.035,0.025,1.4),0,0.012,0,WSTEM)],nn=k===2?3:4;
  for(let i=0;i<nn;i++){const z=-0.6+i*(1.2/(nn-1)),nb=k===0?1:k===1?2:4;
    for(let j=0;j<nb;j++){const L=(k===2?1.0:1.6)+rg()*0.7,lean=(rg()-0.5)*(k===2?0.6:0.35),yaw=rg()*TAU,g=k===2?G.box(0.018,L,0.018):G.plane(0.075,L);g.translate(0,L/2,0);P.push(part(g,0,0.02,z,W,{r:[lean*0.5,yaw,lean],order:'YXZ'}));}}
  return {P:P};}
// coin (v11.118, §5.5; TAXA's greens, the stiffened axis with mineral): the chain's lagoon form — on Earth Halimeda's sand species hold by a
// bulb of rhizoids and stand in calm lagoons, where the rock-and-surf chain cannot hold. A bulb in the sand, a short stalk, lime coins
// chained edge to edge: 0 one flat fan, 1 a bush of fans, 2 a low tuft
function coinB(rg,k){const P=[part(G.sph(0.06,5,3),0,-0.015,0,WHOLD,{s:[1,0.6,1]}),part(G.box(0.025,0.12,0.025),0,0.08,0,WSTEM)],nb=k===1?5:k===2?6:3,nd=k===2?2:4,dr=0.055,th=0.02;
  for(let b=0;b<nb;b++){const yaw=k===0?(rg()-0.5)*0.3:b/nb*TAU+rg()*0.4,tilt=k===0?(b-(nb-1)/2)*0.42+(rg()-0.5)*0.15:0.35+rg()*0.4,p=V3(0,0.14,0),d=V3(Math.sin(tilt)*Math.cos(yaw),Math.cos(tilt),Math.sin(tilt)*Math.sin(yaw));
    for(let q=0;q<nd;q++){d.x+=(rg()-0.5)*0.25;d.z+=(rg()-0.5)*0.25;d.normalize();p.add(d.clone().multiplyScalar(dr));const n=d.clone().cross(UP);if(n.lengthSq()<0.01)n.set(1,0,0);P.push(part(G.cyl(dr*1.05,dr*0.95,th,6),p.x,p.y,p.z,W,{dir:n}));p.add(d.clone().multiplyScalar(dr*0.9));}}
  return {P:P};}
// grape: a runner with a bunch of spheres piled at every node (a weed can be one giant cell and still do this). The bunch lies on the
// runner; v9.5 stood three beads on a half-metre stick at each node, which read as a row of tiny trees
// v11.116: k is the clone's as the strap's (a runner too): 0 the bunches (spheres piled at every node, as to v11.115), 1 the peltate discs
// (small flat discs on short stalks, a cluster at each node), 2 the feathers (upright fronds of paired pinnules from the runner) — the three
// habits Earth's one runner genus (Caulerpa) shows between its species
function grapeB(rg,k){const P=[];let x=0,z=0,a=rg()*TAU;
  for(let s=0;s<3;s++){const L=0.45,nx=x+Math.cos(a)*L,nz=z+Math.sin(a)*L;P.push(part(G.box(0.03,0.03,L),(x+nx)/2,0.03,(z+nz)/2,WSTEM,{r:[0,HPI-a,0]}));
    if(k===1){for(let j=0;j<4;j++){const b=rg()*TAU,d=j?0.05+rg()*0.06:0,hh=0.07+rg()*0.1,px=nx+Math.cos(b)*d,pz=nz+Math.sin(b)*d;P.push(part(G.box(0.012,hh,0.012),px,hh/2,pz,WSTEM));P.push(part(G.cyl(0.07,0.065,0.014,6),px,hh+0.007,pz,W,{r:[(rg()-0.5)*0.5,0,(rg()-0.5)*0.5]}));}}
    else if(k===2){for(let j=0;j<2;j++){const Lf=0.3+rg()*0.15,lean=(rg()-0.5)*0.5,yaw=rg()*TAU,c=Math.cos(yaw),sn=Math.sin(yaw);P.push(part(G.box(0.014,Lf,0.014),nx,Lf/2+0.02,nz,WSTEM,{r:[0,yaw,lean],order:'YXZ'}));
      for(let q=0;q<4;q++){const y=0.08+q*Lf*0.2,w=0.1*(1-q*0.15);for(const sd of [-1,1])P.push(part(G.plane(w,0.035),nx+c*sd*w/2,y+0.02,nz-sn*sd*w/2,W,{r:[0,yaw,sd*0.35],order:'YXZ'}));}}}
    else for(let j=0;j<4;j++){const b=rg()*TAU,d=j?0.07+rg()*0.06:0,r=0.075+rg()*0.035;P.push(part(G.sph(r,4,2),nx+Math.cos(b)*d,r*0.8+(j?0:0.06),nz+Math.sin(b)*d,W));}
    x=nx;z=nz;a+=(rg()-0.5)*1.4;}
  return {P:P};}
// stipe: the tower kelp rebuilt — unit height, stretched to the surface by `reach` like the bladder, so everything is built flat and
// thin (a float 0.03 thick here is 1 m at forty deep); a float at every other node, spiral blades, and at the top a whorl laid flat
// under the surface: the canopy you swim under, never a stalk in the air
// eco (v11.67): the height is the water's (`reach`), so the ecotype is in the rest — exposed: a thicker stipe on a wider holdfast, fewer nodes,
// shorter narrower blades, a smaller canopy whorl; sheltered: thin, eight nodes of long broad blades, a six-blade canopy
function stipeB(rg,k){const ex=k/2,P=[part(G.cyl(lerp(0.05,0.08,ex),lerp(0.13,0.19,ex),1,5,true),0,0.5,0,WSTEM),part(G.cone(lerp(0.35,0.55,ex),0.006,5),0,0.003,0,WHOLD)],nn=8-k,bl=lerp(1.9,1.1,ex),bw=lerp(0.5,0.3,ex);
  for(let i=0;i<nn;i++){const y=0.22+i*(0.72/nn),sp=i*2.4+rg()*0.6;
    if(i%2===k%2)P.push(part(G.sph(0.24,4,2),0,y+0.004,0,WFLOAT,{s:[1,0.03,1]}));
    for(let j=0;j<2;j++){const L=bl+rg()*0.6,pg=G.plane(L,bw);pg.rotateX(-HPI);pg.translate(L/2,0,0);P.push(part(pg,0,y,0,W,{r:[0,sp+j*Math.PI+(rg()-0.5)*0.5,0],order:'YXZ'}));}}
  P.push(part(G.sph(0.3,5,3),0,0.975,0,WFLOAT,{s:[1,0.04,1]}));
  const nc=6-k,cl=lerp(2.6,1.8,ex),cw=lerp(0.55,0.4,ex);
  for(let j=0;j<nc;j++){const L=cl+rg()*0.6,pg=G.plane(L,cw);pg.rotateX(-HPI);pg.translate(L/2,0,0);P.push(part(pg,0,0.985+j*0.002,0,W,{r:[0,j/nc*TAU+rg()*0.4,0],order:'YXZ'}));}
  return {P:P};}
// the young stipe (v11.116, analysis_flora_diversity §5.3): a forest has ages — under the canopy the recruits, a third to two-thirds of the
// water tall (`reach` [lo, hi]): the adult's stalk and spiral blades, fewer and smaller, no float up top and no canopy whorl (the whorl is the
// surface's; a young stipe's top is its growing blades — v11.116's first try shrank the adults, whorl and all, into ceiling fans). eco as the adult's
function stipelingB(rg,k){const ex=k/2,P=[part(G.cyl(lerp(0.035,0.055,ex),lerp(0.09,0.13,ex),1,5,true),0,0.5,0,WSTEM),part(G.cone(lerp(0.25,0.4,ex),0.006,5),0,0.003,0,WHOLD)],nn=6-k,bl=lerp(1.5,0.9,ex),bw=lerp(0.42,0.26,ex);
  for(let i=0;i<nn;i++){const y=0.2+i*(0.78/nn),sp=i*2.4+rg()*0.6;
    if(i%2===1&&i<nn-1)P.push(part(G.sph(0.18,4,2),0,y+0.004,0,WFLOAT,{s:[1,0.03,1]}));
    for(let j=0;j<2;j++){const L=bl*(i===nn-1?0.7:1)+rg()*0.4,pg=G.plane(L,bw);pg.rotateX(-HPI);pg.translate(L/2,0,0);P.push(part(pg,0,y,0,W,{r:[0,sp+j*Math.PI+(rg()-0.5)*0.5,0],order:'YXZ'}));}}
  return {P:P};}
// ladder: two-ranked blades in one plane — a wall from the side, nothing edge-on. eco (v11.67): 13 m of long broad blades on a thin axis in
// shelter, 8 m of short narrow ones on a thick axis and a wide holdfast in the surf
function ladderB(rg,k){const ex=k/2,P=[part(G.cyl(lerp(0.25,0.38,ex),lerp(0.32,0.46,ex),0.12,5),0,0.06,0,WHOLD)],
    N=axis(P,{segs:5,len:lerp(13,8,ex),r0:lerp(0.08,0.12,ex),r1:lerp(0.035,0.06,ex),wander:0.15,lean:0.25,col:WSTEM,open:true},rg);
  blades(P,N,{from:0.12,to:0.98,count:16,len:lerp(1.5,1.0,ex),w:lerp(0.44,0.28,ex),droop:0.5,spin:'two',twist:rg()*TAU,taper:0.7},rg);
  return {P:P};}
// ribbon: one wide blade on a stub, lifted by the float at its tip — it leaves the stub at ~60° and curves up to vertical under the
// float (bladeAt's default start is level, which is right for a frond off a stipe and was wrong here: the blade lay along the floor)
// eco (v11.67): a 12 m blade a metre and a third wide on a thin stub in shelter; 6 m, narrower, on a thick stub and a wide holdfast in the surf
function ribbonB(rg,k){const ex=k/2,P=[part(G.cyl(lerp(0.25,0.4,ex),lerp(0.32,0.5,ex),0.12,5),0,0.06,0,WHOLD)],
    N=axis(P,{segs:2,len:lerp(3,2,ex),r0:lerp(0.09,0.14,ex),r1:lerp(0.055,0.08,ex),lean:0.3,col:WSTEM,open:true},rg),t=N[N.length-1];
  const e=bladeAt(P,t.x,t.y,t.z,lerp(12.5,6,ex),lerp(1.35,0.85,ex),rg()*TAU,-0.4,5,W,1.0+rg()*0.15);
  P.push(part(G.sph(0.4,5,3),e.x,e.y+0.2,e.z,WFLOAT));
  return {P:P};}
// ---------- the drifters' floats (DRIFTERS.md): the button — a jelly that grew a pad to farm light ----------
// A low disc float, a green-blue centre (the farmed green in its skin), a violet rim (sunscreen at the surface), a fringe of eight
// short arms hanging beneath and eight shorter; in fleets where the eddies keep drifters. A disc of jelly takes no weight.
// (The float colonies it replaces — `colony`, `colony2` — clipped, were white, spawned into each other; the fishing float is the
// sailer now, a creature: creatures_builders.js buildSailer.)
const BDISC = [0.72, 1.0, 0.86],
  BRIM = [0.74, 0.6, 1.0],
  BARM = [0.7, 0.72, 1.0];
// stranded: a sailer's float on the sand, deflating — the windward strand after a fleet has come in (Earth: the beach after an onshore wind)
function strandedB(rg, k) {
  const P = [part(G.sph(1, 7, 5), 0, 0.22, 0, [0.9, 0.9, 1.0], {s: [0.5 + k * 0.05, 0.28, 1.3 + k * 0.15]})];
  for (let i = 0; i < 5; i++) {
    const h = 0.18 * Math.sin(((i + 0.5) / 5) * Math.PI) + 0.04;
    P.push(part(G.box(0.03, h, 0.3), 0, 0.45 + h / 2, -0.9 + i * 0.45, [1, 0.7, 0.9], {r: [0.5 + rg() * 0.3, 0, 0]}));
  }
  for (let i = 0; i < 6; i++) {
    const a = rg() * TAU,
      L = 1.2 + rg() * 1.4;
    P.push(part(G.box(0.03, 0.02, L), Math.cos(a) * (0.4 + L / 2), 0.02, Math.sin(a) * (0.4 + L / 2), [0.6, 0.6, 0.85], {r: [0, HPI - a, 0]}));
  }
  return {P: P};
}
function buttonB(rg, k) {
  const P = [],
    r = 0.8 + k * 0.25;
  P.push(part(G.cyl(r, r * 0.86, 0.22, 8), 0, 0, 0, BDISC));
  P.push(part(G.cyl(r * 0.55, r * 0.5, 0.14, 8), 0, 0.16, 0, BDISC)); // the float's dome
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2;
    P.push(part(G.sph(r * 0.2, 5, 3), Math.cos(a) * r * 0.95, 0.02, Math.sin(a) * r * 0.95, BRIM, {s: [1, 0.55, 1]}));
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + rg() * 0.3,
      d = r * (i % 2 ? 0.8 : 0.5),
      L = (i % 2 ? 1.4 : 0.9) * (0.8 + rg() * 0.5) + k * 0.3;
    line(P, Math.cos(a) * d, Math.sin(a) * d, L, 0, rg, 3, 0.03 + rg() * 0.015, BARM, BRIM, 0.4);
  }
  return {P: P};
}
// table: a stalk and one or two tiered plates — a plate shades every rival under it and sheds sand
function tableB(rg, k) {
  const P = [],
    col = [],
    N = axis(P, {segs: 2, len: 0.9 + k * 0.3, r0: 0.18, r1: 0.13, lean: 0.3, wander: 0.2, sides: 5}, rg),
    t = N[N.length - 1],
    r = 1.2 + k * 0.4;
  disc(P, {r: r, th: 0.12, sides: 8, studs: 7, col2: PTIP}, rg, t.x, t.y, t.z);
  col.push({a: [0, 0, 0], b: [t.x, t.y, t.z], r: 0.2}, {e: [t.x, t.y, t.z, r, 0.14, r]});
  if (k === 2) {
    const N2 = axis(P, {x: t.x, y: t.y, z: t.z, segs: 1, len: 0.7, r0: 0.12, r1: 0.09, lean: 2.0, sides: 5}, rg),
      t2 = N2[N2.length - 1];
    disc(P, {r: 0.75, th: 0.1, sides: 7, studs: 4, col2: PTIP}, rg, t2.x, t2.y, t2.z);
    col.push({e: [t2.x, t2.y, t2.z, 0.75, 0.12, 0.75]});
  }
  return {P: P, col: col};
}
// horn: fast brittle antlers; the same builder with rust tints is the rockfall's iron-skeleton form
// v11.116: the variants are growth forms, not sizes (analysis_flora_diversity §5.3): 0 the bushy antler (as to v11.115), 1 the tall sparse
// horns of calm water (two forks, upright), 2 the fan (branching in one plane, broadside to the water) — the forms one branching lime
// polyp takes on Earth by its place on the reef; the rust horn and the deep thicket are the same builder and take them too
function hornB(rg,k){const P=[],col=[],o=k===1?{levels:2,kids:[3,2],angle:0.4,ratio:0.8,planar:0.2,taper:0.72,sides:4,tip:polypTip,colLevels:1}:k===2?{levels:3,kids:[3,2,2],angle:0.6,ratio:0.68,planar:0.92,taper:0.72,sides:4,tip:polypTip,colLevels:1}:{levels:2,kids:[3,3],angle:0.55,ratio:0.72,planar:0.25,taper:0.72,sides:4,tip:polypTip,colLevels:1};
  branch(P,o,rg,V3(0,0,0),V3(0,1,0),k===1?1.05:k===2?0.55:0.7,k===0?0.14:0.12,0,col);return {P:P,col:col};}
// dome: a massive banded mound, living rock (the "big polygonal rocks", alive)
// v11.116: 0 the banded mound (as to v11.115), 1 the lobate colony (a cluster of smaller mounds grown together), 2 the plate-edged mound
// (low, with a thin shelf of plate growing out round its foot) — the massive lime polyp's forms by light and sediment on Earth's reefs
function domeB(rg,k){const P=[];
  if(k===1){const col=[];mound(P,{r:0.7,sq:0.7,bands:2,col:W},rg,0,0,0);col.push({e:[0,0.04,0,0.7,0.49,0.7]});const a0=rg()*TAU;
    for(let i=0;i<3;i++){const a=a0+i*TAU/3+(rg()-0.5)*0.6,d=0.55+rg()*0.15,r=0.42+rg()*0.14,x=Math.cos(a)*d,z=Math.sin(a)*d;mound(P,{r:r,sq:0.66,bands:2,col:W},rg,x,0,z);col.push({e:[x,0.03,z,r,r*0.66,r]});}
    return {P:P,col:col};}
  if(k===2){mound(P,{r:1.0,sq:0.42,bands:2,col:W},rg,0,0,0);P.push(part(G.cyl(1.4,1.3,0.07,7),0,0.08,0,W,{r:[(rg()-0.5)*0.12,rg()*TAU,(rg()-0.5)*0.12],s:[1,1,0.8+rg()*0.2]}));return {P:P,col:[{e:[0,0.03,0,1.0,0.42,1.0]},{e:[0,0.08,0,1.4,0.06,1.4]}]};}
  const r=0.9;mound(P,{r:r,sq:0.62,bands:3,col:W},rg,0,0,0);return {P:P,col:[{e:[0,r*0.05,0,r,r*0.62,r]}]};}
// bommie and tower: tiers with polyp spines. H the height, tiers the count — the bommie 3.6–4.6 in the passes, the tower 4.5–6 in the calm (v11.20)
// v11.116 (o, the bommie's variants): w the base radius over H (0.22 to v11.115, the tower's), flare the top tier spreading out over the
// rest (a head that has reached the light and grows sideways: a mushroom's cap) — the bommie 0 as before, 1 squat and broad, 2 tall and capped
function bommieB(rg,k,H,tiers,o){const P=[],col=[],rr=H*(o&&o.w||0.22),fl=!!(o&&o.flare);let y=0;
  for(let i=0;i<tiers;i++){const f=1-(i/tiers)*0.65,h=H/tiers,r0=rr*f,r1=fl&&i===tiers-1?rr*0.66:rr*(1-((i+1)/tiers)*0.65);P.push(part(G.cyl(r1*1.05,r0,h*1.02,6),0,y+h/2,0,W));
    for(let j=0;j<4;j++){const a=(j/4)*TAU+i*0.9+rg()*0.4,v=V3(Math.cos(a),0.25,Math.sin(a)).normalize(),L=r0*0.9;P.push(part(G.cone(r0*0.12,L,4),v.x*(r0*0.9+L/2),y+h*0.7,v.z*(r0*0.9+L/2),PTIP,{dir:v}));}
    if(i%2===0)col.push({a:[0,y,0],b:[0,Math.min(H,y+2*h),0],r:Math.max(r0,fl&&i>=tiers-2?rr*0.66:0)*1.05});y+=h;}
  return {P:P,col:col};}
// pen: a polyp pen in the sand — a stalk with a feathered blade (the whip, its stiff cousin, was struck 9 Sep 2026: "way too earth like")
function penB(rg, k) {
  const P = [],
    N = axis(P, {segs: 3, len: 1.4 + k * 0.5, r0: 0.05, r1: 0.03, wander: 0.08, lean: 0.2, sides: 4, open: true, col: [0.85, 0.8, 0.8]}, rg);
  blades(P, N, {from: 0.3, to: 0.98, count: 12 + k * 2, len: 0.35, w: 0.09, droop: 0.3, spin: 'two', twist: rg() * TAU, taper: 0.6}, rg);
  return {P: P};
}
// fan (v11.235): the polyp line's horny fan — the branch bauplan at planarity 1, forking in one plane broadside to the current (flow-faced:
// the plane is x-y), a net that strains the water and costs nothing to hold, on a short dark stalk; the outer twigs carry the polyps, pale
// (FLORA's polyp line: the jelly's tints, pale). 0 the broad fan (two primaries, four forks), 1 the tall narrow one, 2 the low wide one (four
// primaries, three forks): 176–188 triangles. The collider one flat ellipsoid round the variant's own extent (seg: every twig, for its bounds).
// To v11.233 a kept geometry, fanGeo: a cone squashed to 0.16 deep, so a solid triangle point-up, pink, orange, violet or gold, 200 tries a cell
// on any rock in some current — the person, 25 Nov 2026: "the multicolored triangles are a bit too ubiquitous and look kind of strange"
const FAXIS=[0.8,0.74,0.72],FSTALK=[0.5,0.42,0.4];
function fanB(rg,k){const P=[],seg=[],n=k===2?4:2,sp=k===1?0.2:k===2?0.9:0.5,L=k===1?0.6:k===2?0.42:0.5,top=V3(0,0.18,0);
  const o={levels:k===2?3:4,kids:[2,2,2,2],angle:k===1?0.22:0.32,ratio:0.76,planar:1,taper:0.8,sides:3,col:FAXIS,col2:PTIP,colLevels:9};
  P.push(part(G.cyl(0.032,0.055,0.2,4,true),0,0.09,0,FSTALK));
  for(let i=0;i<n;i++){const a=lerp(-sp,sp,i/(n-1))+(rg()-0.5)*0.12;branch(P,o,rg,top,V3(Math.sin(a),Math.cos(a),0),L*(0.85+rg()*0.3),0.036,1,seg);}
  let x0=0,x1=0,y1=0;for(const c of seg){x0=Math.min(x0,c.b[0]);x1=Math.max(x1,c.b[0]);y1=Math.max(y1,c.b[1]);}
  return {P:P,col:[{e:[(x0+x1)/2,y1*0.55,0,(x1-x0)/2,y1*0.45,0.12]}]};}
// ---------- crowns (sessile ringmouths: a ring of arms round a mouth on a stalk or in a tube, an eye ring on the rim, copper flesh) ----------
const CFLESH = [0.5, 0.66, 0.6],
  CSTALK = [0.36, 0.44, 0.42];
// lily: a crown on a jointed stalk, opened as a fan across the flow (flow-faced: the plane is x-y)
function lilyB(rg, k) {
  const P = [],
    N = axis(P, {segs: 4, len: 0.9 + k * 0.4, r0: 0.06, r1: 0.045, wander: 0.12, lean: 0.3, sides: 5, open: true, col: CSTALK, rib: true}, rg),
    t = N[N.length - 1];
  crown(P, V3(t.x, t.y, t.z), {n: 6, len: 0.7 + k * 0.2, w: 0.06, spread: 1.1, plane: true, rim: 0.09, col: CFLESH}, rg);
  return {P: P, col: [{a: [0, 0, 0], b: [t.x, t.y, t.z], r: 0.09}]};
}
// the lily's sisters (v11.119, the range term: region.js rangeBuild; analysis_flora_diversity §5.6). A crown broods, so the chain's three
// stretches grew their own: tier (the middle's) two arm rings up one stalk, the lower smaller — two nets in the current at two heights;
// rosette (the old east's) no stalk at all, a crown on a low fleshy base with longer, more arms laid out over the rock
function tierB(rg,k){const P=[],N=axis(P,{segs:5,len:1.1+k*0.35,r0:0.065,r1:0.045,wander:0.1,lean:0.25,sides:5,open:true,col:CSTALK,rib:true},rg),m=N[Math.floor(N.length*0.55)],t=N[N.length-1];
  crown(P,V3(m.x,m.y,m.z),{n:5,len:0.4+k*0.1,w:0.05,spread:1.0,plane:true,rim:0.07,col:CFLESH},rg);crown(P,V3(t.x,t.y,t.z),{n:6,len:0.7+k*0.2,w:0.06,spread:1.1,plane:true,rim:0.09,col:CFLESH},rg);
  return {P:P,col:[{a:[0,0,0],b:[t.x,t.y,t.z],r:0.09}]};}
function rosetteB(rg,k){const P=[];mound(P,{r:0.22,sq:0.5,bands:1,col:CSTALK},rg,0,0,0);crown(P,V3(0,0.1,0),{n:9+k,len:0.9+k*0.25,w:0.07,spread:1.25,rim:0.12,col:CFLESH},rg);return {P:P,col:[{e:[0,0.05,0,0.25,0.12,0.25]}]};}
// tulip: a crown in a bulb with a slit mouth on a stalk, the eye ring round the neck
function tulipB(rg, k) {
  const P = [],
    N = axis(P, {segs: 3, len: 0.6 + k * 0.3, r0: 0.05, r1: 0.04, wander: 0.15, lean: 0.4, sides: 5, open: true, col: CSTALK}, rg),
    t = N[N.length - 1],
    h = 0.4 + k * 0.1;
  cup(P, {h: h, rm: 0.16, rw: 0.2, rb: 0.08, sides: 6, closed: true, col: CFLESH}, rg, t.x, t.y, t.z);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    P.push(
      part(G.cone(0.025, 0.03, 3), t.x + Math.cos(a) * 0.16, t.y + h * 0.9, t.z + Math.sin(a) * 0.16, EYE, {dir: V3(Math.cos(a), 0.6, Math.sin(a))})
    );
  }
  return {P: P, col: [{s: [t.x, t.y + h * 0.55, t.z, 0.24]}]};
}
// loop: a knobbly tube that rises and curves over (a bent mouth faces across the flow whichever way it grew); a crown lives in it
function loopB(rg, k) {
  const P = [],
    N = axis(P, {segs: 6, len: 1.2 + k * 0.4, r0: 0.1, r1: 0.09, bend: 0.32, wander: 0.1, lean: 0.1, sides: 6, open: true, rib: true}, rg),
    t = N[N.length - 1];
  P.push(part(G.cyl(0.12, 0.1, 0.06, 6, true), t.x, t.y, t.z, W, {dir: t.d}));
  crown(P, V3(t.x, t.y, t.z).add(t.d.clone().multiplyScalar(0.05)), {n: 5, len: 0.3, w: 0.035, spread: 0, rim: 0.07, col: CFLESH}, rg);
  return {
    P: P,
    col: [
      {a: [N[0].x, N[0].y, N[0].z], b: [N[3].x, N[3].y, N[3].z], r: 0.13},
      {a: [N[3].x, N[3].y, N[3].z], b: [t.x, t.y, t.z], r: 0.12}
    ]
  };
}
// plume: the crowns' bacterial-farm branch (TAXA, stage 0 — the oldest sessile animals on the mountain): bunches of white tubes with red
// crowns crowding every warm crack. The crown is red because blood that carries sulfide and oxygen both is iron blood; the tubes grow a
// metre a year. No arms to speak of — the crown is a plume of short rods round the mouth, the eye ring kept
const PTUBE = [0.94, 0.92, 0.88],
  PRED = [0.78, 0.16, 0.14];
function plumeCrown(P, at, dir, r, n, len, col, rg) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rg() * 0.4,
      el = 0.55 + rg() * 0.5,
      v = V3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)).multiplyScalar(len * (0.7 + rg() * 0.5));
    P.push(part(G.cyl(r * 0.25, r * 0.5, v.length() * 1.04, 3, true), at.x + v.x / 2, at.y + v.y / 2, at.z + v.z / 2, col, {dir: v}));
  }
  const ne = 6;
  for (let i = 0; i < ne; i++) {
    const a = (i / ne) * TAU;
    P.push(part(G.cone(r * 0.28, r * 0.3, 3), at.x + Math.cos(a) * r * 0.9, at.y - r * 0.1, at.z + Math.sin(a) * r * 0.9, EYE, {dir: V3(Math.cos(a), 0.6, Math.sin(a))}));
  }
}
function plumeB(rg, k) {
  const P = [],
    col = [],
    n = 4 + k * 2;
  for (let i = 0; i < n; i++) {
    const a = rg() * TAU,
      d = i ? 0.1 + rg() * 0.35 : 0,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d,
      H = 0.9 + rg() * 0.9 + k * 0.5,
      r = 0.05 + rg() * 0.03;
    const N = axis(P, {segs: 3, len: H, r0: r, r1: r * 0.85, wander: 0.08, lean: 0.35, sides: 5, open: true, col: PTUBE, x: x, z: z, rib: true}, rg),
      t = N[N.length - 1];
    plumeCrown(P, V3(t.x, t.y, t.z), t.d, r * 2.2, 9, r * 4.5, PRED, rg);
    if (i < 2) col.push({a: [x, 0, z], b: [t.x, t.y, t.z], r: r * 1.6});
  }
  return {P: P, col: col};
}
// seep: the same branch at the rim — tubes rooted below the chemocline where the sulfide is, crowns above it where the oxygen is; black
// iron-sulfide tubes (PLANET, shell colour below −450), the crown dark. Tall, sparse: a straddler draws a line round the whole world
function seepB(rg, k) {
  const P = [],
    col = [],
    n = 2 + (k % 2);
  for (let i = 0; i < n; i++) {
    const a = rg() * TAU,
      d = i ? 0.3 + rg() * 0.5 : 0,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d,
      H = 3.5 + rg() * 1.5 + k * 1.2,
      r = 0.09 + rg() * 0.04;
    const N = axis(P, {segs: 5, len: H, r0: r, r1: r * 0.8, wander: 0.1, lean: 0.25, sides: 5, open: true, col: [0.2, 0.19, 0.2], x: x, z: z, rib: true}, rg),
      t = N[N.length - 1];
    plumeCrown(P, V3(t.x, t.y, t.z), t.d, r * 2.4, 11, r * 5, [0.5, 0.12, 0.12], rg);
    col.push({a: [x, 0, z], b: [t.x, t.y, t.z], r: r * 1.6});
  }
  return {P: P, col: col};
}
// stilt: the propped shell — a fixed straightshell. A cone shell cannot filter lying in the silt, so it props on two struts from its lip
// and puts its arms out over it, the eye ring on the crown (Earth spat out the same struts once, hyoliths, and dropped them)
const SHELLC = [0.9, 0.86, 0.78],
  SHELLB = [0.78, 0.72, 0.62];
function stiltB(rg, k) {
  const P = [],
    L = 0.5 + k * 0.2,
    r = 0.09 + k * 0.03,
    tilt = 0.55 + rg() * 0.25;
  // the shell: a closed lathe of banded rings, apex on the ground behind, mouth raised on the struts
  const d = V3(0, Math.sin(tilt), Math.cos(tilt)),
    apex = V3(0, r * 0.3, -L * 0.15),
    mouth = apex.clone().add(d.clone().multiplyScalar(L));
  const segs = 5;
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs,
      t1 = (i + 1) / segs,
      p0 = apex.clone().add(d.clone().multiplyScalar(L * t0)),
      p1 = apex.clone().add(d.clone().multiplyScalar(L * t1)),
      v = p1.clone().sub(p0);
    P.push(part(G.cyl(r * (0.15 + 0.85 * t1), r * (0.15 + 0.85 * t0), v.length() * 1.04, 6), p0.x + v.x / 2, p0.y + v.y / 2, p0.z + v.z / 2, i % 2 ? SHELLB : SHELLC, {dir: v}));
  }
  // two struts from the lip to the ground, forward and out
  for (const sg of [1, -1]) {
    const foot = V3(sg * (r * 2.2 + L * 0.25), -0.02, mouth.z + L * 0.35),
      top = mouth.clone().add(V3(sg * r * 0.7, -r * 0.3, 0)),
      v = foot.clone().sub(top);
    P.push(part(G.cyl(r * 0.12, r * 0.2, v.length() * 1.02, 4, true), top.x + v.x / 2, top.y + v.y / 2, top.z + v.z / 2, SHELLB, {dir: v}));
  }
  // the crown out over the lip, opened across the flow (the mouth faces local +z; plane arms fan in x-y)
  crown(P, mouth.clone().add(d.clone().multiplyScalar(r * 0.3)), {n: 6, len: r * 3.2, w: r * 0.45, spread: 1.0, plane: true, rim: r * 0.75, col: CFLESH}, rg);
  return {P: P, col: [{s: [(apex.x + mouth.x) / 2, (apex.y + mouth.y) / 2, (apex.z + mouth.z) / 2, L * 0.5]}]};
}
// ---------- cones (sessile hingeshells: plated cones cemented to rock where the water moves most, comb legs out of the top) ----------
const CPLATE = [0.62, 0.6, 0.55],
  CJOINT = [0.82, 0.82, 0.74],
  CLEG = [0.7, 0.72, 0.5];
function coneB(rg, k) {
  const P = [],
    n = 4 + k;
  for (let i = 0; i < n; i++) {
    const a = rg() * TAU,
      d = rg() * 0.45,
      r = 0.09 + rg() * 0.1;
    coneShell(P, {r: r, h: r * 2.2, plates: 2, legs: 2, col: CPLATE, col2: CJOINT, col3: CLEG}, rg, Math.cos(a) * d, 0, Math.sin(a) * d);
  }
  return {P: P};
}
// the cone's sisters (v11.119, the range term): the hingeshells brood, and so did the cones they became — column (the middle's) tall
// plated columns packed close, the clump of the crowded rock; cap (the old east's) low wide caps, plates spread flat, the limpet's answer to
// the surf
function columnB(rg,k){const P=[],n=3+k;for(let i=0;i<n;i++){const a=rg()*TAU,d=rg()*0.22,r=0.07+rg()*0.05;coneShell(P,{r:r,h:r*4.2,plates:3,legs:2,col:CPLATE,col2:CJOINT,col3:CLEG},rg,Math.cos(a)*d,0,Math.sin(a)*d);}return {P:P};}
function capB(rg,k){const P=[],n=3+k;for(let i=0;i<n;i++){const a=rg()*TAU,d=rg()*0.5,r=0.15+rg()*0.1;coneShell(P,{r:r,h:r*0.75,plates:2,legs:2,col:CPLATE,col2:CJOINT,col3:CLEG},rg,Math.cos(a)*d,0,Math.sin(a)*d);}return {P:P};}
// nod: the stalked cone — a hingeshell that sat down in the current and grew a flexible stalk to hold its comb up in it (the plates the
// same; the moult still happens inside them)
function nodB(rg, k) {
  const P = [],
    N = axis(P, {segs: 4, len: 0.35 + k * 0.15, r0: 0.03, r1: 0.025, wander: 0.15, lean: 0.6, sides: 4, open: true, col: [0.5, 0.48, 0.42]}, rg),
    t = N[N.length - 1],
    r = 0.06 + k * 0.015;
  coneShell(P, {r: r, h: r * 2.4, plates: 3, legs: 5, col: CPLATE, col2: CJOINT, col3: CLEG}, rg, t.x, t.y, t.z);
  return {P: P};
}
// ---------- gapers (v11.181, analysis_sessile.md: sessile hingeshells that kept the hinge) ----------
// The clade's own thing is the hinged carapace (PLANET, Hingeshells). One that sat down on a valve and cemented it kept the other as a lid:
// the body inside both, the combs kicked out of the gape (Earth's proof that an arthropod can live inside a clam's two valves: the ostracods and
// the clam shrimps; that one can cement itself and comb the water: the barnacles). The moult happens inside the valves, as the cones' does inside
// their plates. Its larvae drift and settle where their kind already stands — no range term, they spread on the current — so it piles: singles
// and clumps on rock in fed current here, the banks of many generations in reef.js. Earth's oysters and mussels by the same rule, not the animal.
const GVAL=[0.56,0.53,0.48],GVAL2=[0.68,0.64,0.57],GFLESH=[0.8,0.82,0.52]; // the valves' growth bands; the mantle in the gape (vanadium: pale yellow-green)
// one gaper at the origin: the cemented valve on y=0, the lid hinged at local −z and open by `a` radians, the gape toward +z. r its half-width
// (its length 2.5r), legs the combs out of the gape (planes, as the cones'), eyes the row along the lid's free edge (PLANET: rows on a shield's rim)
// lite: one closed five-sided valve and no mantle showing, the lid five-sided — 40 triangles to the full one's 76 (v11.181's bank coat; unused since
// v11.183, kept for reference)
function gaperGeo(r,a,legs,eyes,rg,lite){const P=[],L=r*1.25,H=r*0.5,t=r*0.16,sa=Math.sin(a),ca=Math.cos(a),sd=lite?5:6;
  if(lite)P.push(part(G.cyl(r,r*0.66,H,5,false),0,H*0.5,0,GVAL,{s:[1,1,1.25],c2:GVAL2}));
  else{P.push(part(G.cyl(r*0.86,r*0.62,H*0.55,6,true),0,H*0.275,0,GVAL,{s:[1,1,1.25]}));P.push(part(G.cyl(r,r*0.86,H*0.45,6,false),0,H*0.775,0,GVAL2,{s:[1,1,1.25]}));
    P.push(part(G.cyl(r*0.84,r*0.84,t*0.5,6,false),0,H+t*0.25,0,GFLESH,{s:[1,1,1.25]}));} // the mantle filling the gape
  P.push(part(G.cyl(r*0.98,r*0.9,t,sd,false),0,H+t*0.5+L*sa,-L+L*ca,GVAL2,{r:[-a,0,0],s:[1,1,1.25],c2:GFLESH})); // the lid, about its hinge
  for(let i=0;i<legs;i++){const ph=(legs>1?i/(legs-1)-0.5:0)*1.5,v=V3(Math.sin(ph)*0.55,0.75,0.75).normalize(),len=r*(0.9+rg()*0.4);
    P.push(part(G.plane(r*0.2,len),Math.sin(ph)*r*0.55+v.x*len/2,H+t+v.y*len/2,L*0.55+v.z*len/2,CLEG,{dir:v}));}
  for(let i=0;i<eyes;i++){const x=((i+0.5)/eyes-0.5)*r*1.3;P.push(part(G.cone(r*0.05,r*0.09,3),x,H+t+2*L*sa*0.97,-L+2*L*ca*0.97,EYE,{dir:V3(0,0.6,1)}));}
  return merge(P);}
// a gaper placed: yawed about its own axis, then stood on `n` (a clump's settlers lie on their elders), its colour × k (a dead valve greys)
const _gq=new THREE.Quaternion(),_ge=new THREE.Euler(),_gm=new THREE.Matrix4(),_g0=new THREE.Vector3(0,0,0),_g1=new THREE.Vector3(1,1,1);
function yawGeo(g,yaw){_ge.set(0,yaw,0);_gq.setFromEuler(_ge);return g.applyMatrix4(_gm.compose(_g0,_gq,_g1));} // a merged geometry turned about its own y (the stub has no rotateY)
function gaperAt(P,x,y,z,n,r,a,legs,eyes,k,rg,lite){P.push(part(yawGeo(gaperGeo(r,a,legs,eyes,rg,lite),rg()*TAU),x,y,z,[k,k,k],{dir:n}));}
// a gaper standing on its hinge (v11.183): crowded, a hingeshell settles on its elders' shells and grows up off them, the gape into the water over
// it (Earth's reef oysters and bed mussels stand the same way when packed). (x, y, z) the hinge's foot; h the way the cemented valve faces (level);
// lean how far the gape tips toward h. lookAt's basis: local z (hinge to gape) up and out, local y (out of the bowl) h made square to it
const _gu=new THREE.Matrix4(),_gu0=new THREE.Vector3(0,0,0);
function gaperUp(P,x,y,z,h,lean,r,a,legs,eyes,k,rg){const Z=V3(h.x*lean,1,h.z*lean).normalize(),L=r*1.25*0.82;_gu.lookAt(_gu0,Z.clone().multiplyScalar(-1),h);
  P.push(part(gaperGeo(r,a,legs,eyes,rg,false).applyMatrix4(_gu),x+Z.x*L,y+Z.y*L,z+Z.z*L,[k,k,k]));}
// gaper: a big one alone (0), three apart (1), four standing back to back (2) — the bank's first course. v11.183 (the person, 19 Nov 2026: "the
// complexity stands out given the geometric simplicity of the game"): to v11.181 the three overlapped and the six lay in a heap with the young on the
// old, combs and eye rows every way; now nothing overlaps and only the big one has its eyes
function gaperB(rg,k){const P=[],up=V3(0,1,0);
  if(k===0){gaperAt(P,0,0,0,up,0.2,0.42,4,4,1,rg);return {P:P,col:[{s:[0,0.1,0,0.22]}]};}
  if(k===1){for(let i=0;i<3;i++){const a=i/3*TAU+rg()*0.5,d=0.38+rg()*0.06;gaperAt(P,Math.cos(a)*d,0,Math.sin(a)*d,V3((rg()-0.5)*0.3,1,(rg()-0.5)*0.3),0.12+rg()*0.03,0.3+rg()*0.25,3,0,1,rg);}return {P:P,col:[{s:[0,0.08,0,0.55]}]};}
  for(let i=0;i<4;i++){const a=i/4*TAU+rg()*0.6,h=V3(Math.cos(a),0,Math.sin(a));gaperUp(P,h.x*0.07,0,h.z*0.07,h,0.3,0.1+rg()*0.025,i===3?0.04:0.3+rg()*0.3,i===3?0:2,0,i===3?0.82:1,rg);}
  return {P:P,col:[{s:[0,0.12,0,0.26]}]};}
// ---------- wormshells (v11.181, analysis_sessile.md: the coil cemented) ----------
// A coiled ringmouth that settled on its apex and cemented it (TAXA, the crowns' split "the cement"): the first whorls stay a tight flat coil on
// the rock and from there the shell grows on as a tube, no longer coiled — nothing to balance in a body that never swims again — wandering up off
// the rock with the arm ring out of its mouth, netting what the wash brings (Earth's proof: the worm-snails, vermetids, did exactly this). Their
// larvae settle on the adults' tubes, so they tangle into knolls in the surf (reef.js). The shell is the clade's one mineral; the flesh copper.
const WSHELL=[0.86,0.82,0.72],WSHELL2=[0.72,0.67,0.58];
// one: the coil on the rock round (x, z), the tube from its end `len` long and r thick, the aperture's lip, and the crown when `crowned`
function wormTube(P,x,z,len,r,yaw,rg,crowned){const cr=r*2.2,y=r*0.8,at=(i)=>{const a=yaw+i*1.5,k=cr*(1-i*0.13);return V3(x+Math.cos(a)*k,y,z+Math.sin(a)*k);};
  for(let i=0;i<4;i++){const p0=at(i),v=at(i+1).sub(p0);P.push(part(G.cyl(r*(0.55+i*0.12),r*(0.45+i*0.12),v.length()*1.15,5,true),p0.x+v.x/2,p0.y+v.y/2,p0.z+v.z/2,i%2?WSHELL2:WSHELL,{dir:v}));}
  const e=at(4),N=axis(P,{x:e.x,y:y,z:e.z,segs:6,len:len,r0:r,r1:r*1.12,wander:0.75,lean:1.4,sides:5,open:true,col:WSHELL,rib:true},rg),t=N[N.length-1];
  P.push(part(G.cyl(r*1.4,r*1.15,r*0.5,5,true),t.x,t.y,t.z,WSHELL2,{dir:t.d}));
  if(crowned)crown(P,V3(t.x,t.y,t.z).add(t.d.clone().multiplyScalar(r*0.3)),{n:5,len:r*4.5,w:r*0.45,spread:0,rim:r*1.1,col:CFLESH},rg);
  return t;}
// wormshell: one tall (0), three (1), a tangle of six short ones, the young on the old (2)
function wormB(rg,k){const P=[];
  if(k===0){wormTube(P,0,0,0.42,0.035,rg()*TAU,rg,true);return {P:P};}
  const n=k===1?3:6;for(let i=0;i<n;i++){const a=rg()*TAU,d=(k===1?0.1:0.05)+rg()*(k===1?0.12:0.1);wormTube(P,Math.cos(a)*d,Math.sin(a)*d,(k===1?0.28:0.16)+rg()*0.14,k===1?0.03:0.026,rg()*TAU,rg,i<2);}
  return {P:P};}
// ---------- mats: bacteria, not a lineage — a colour and a fuzz. Sulfur where there is seepage or heat; grey below the chemocline ----------
function matB(col) {
  return function (rg) {
    const P = [];
    tuft(P, {n: 9, len: 0.08, w: 0.025, spread: 1.3, rod: true, jit: 0.5, col: col}, rg, 0, 0, 0);
    return {P: P};
  };
}
// ---------- sacs (the simplest founder: a bag with an in-hole and an out-hole; lathes; ivory, dun, grey) ----------
// tube: clusters of tubes; variant 0 ribbed, 1 with an elbow, 2 double-walled
function tubeB(rg, k) {
  const P = [],
    col = [],
    n = 2 + k;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rg() * 0.8,
      d = i ? 0.3 + rg() * 0.25 : 0,
      h = 1.1 + rg() * 1.3,
      r = 0.15 + rg() * 0.06,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d;
    if (k === 1 && i === 0) {
      const N = axis(P, {x: x, z: z, segs: 5, len: h, r0: r * 1.15, r1: r, bend: 0.22, wander: 0.05, sides: 6, open: true}, rg),
        t = N[N.length - 1];
      P.push(part(G.cyl(r * 1.2, r, 0.08, 6, true), t.x, t.y, t.z, W, {dir: t.d}));
    } else {
      const N = axis(P, {x: x, z: z, segs: 2, len: h, r0: r * 1.2, r1: r, wander: 0.06, lean: 0.2, sides: 6, open: true, rib: k === 0}, rg),
        t = N[N.length - 1];
      P.push(part(G.cyl(r * 1.25, r * 1.05, 0.08, 6, true), t.x, t.y, t.z, [0.85, 0.85, 0.85], {dir: t.d}));
      if (k === 2) P.push(part(G.cyl(r * 0.6, r * 0.5, h * 0.5, 6, true), t.x, t.y - h * 0.2, t.z, [0.7, 0.7, 0.7]));
    }
    col.push({a: [x, 0, z], b: [x, h, z], r: r * 1.2});
  }
  return {P: P, col: col};
}
function cupB(rg, k) {
  const P = [],
    col = [],
    n = 1 + (k % 2);
  for (let i = 0; i < n; i++) {
    const x = i * 0.5,
      h = 0.7 + k * 0.25 + rg() * 0.3,
      rm = 0.26 + rg() * 0.1;
    cup(P, {h: h, rm: rm, rw: rm * 0.7, rb: rm * 0.45, lip: 0.08, sides: 7}, rg, x, 0, 0);
    col.push({s: [x, h * 0.55, 0, rm * 1.05]});
  }
  return {P: P, col: col};
}
// burr: a sac in a coat of star spines. star: a sac that lay down, spines from the rim
function burrB(rg, k) {
  const P = [],
    r = 0.28 + k * 0.08;
  mound(P, {r: r, sq: 1.15, bands: 1, spines: 12 + k * 2, col: W, col2: [0.85, 0.8, 0.75], sw: 6, sh: 4}, rg, 0, r * 0.9, 0);
  return {P: P, col: [{s: [0, r * 0.9, 0, r * 1.1]}]};
}
function starB(rg, k) {
  const P = [part(G.sph(0.3 + k * 0.08, 6, 3), 0, 0.02, 0, W, {s: [1, 0.25, 1]})],
    r = 0.3 + k * 0.08,
    n = 9 + k * 2;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rg() * 0.3,
      v = V3(Math.cos(a), 0.15 + rg() * 0.2, Math.sin(a)).normalize(),
      L = r * (0.8 + rg() * 0.5);
    P.push(part(G.cone(r * 0.08, L, 4), v.x * (r * 0.9 + L / 2), 0.04 + (v.y * L) / 2, v.z * (r * 0.9 + L / 2), [0.85, 0.8, 0.75], {dir: v}));
  }
  return {P: P};
}
// vase: the sac line's tall vase — the kept `sponge` (a cylinder with a black lid and a stub, 230 a cell on the terraces: "vases stapled
// to the floor") re-read through the grammar: a lathe with a waist, a flared lip and a hollow (an inner wall in a dark shade) so the mouth
// reads as a hole. Variant 0 tall, 1 paired (a half-height bud fused to its side), 2 a squat wide urn. Field-clustered: gardens, not a sprinkle
// flask (v11.118, analysis_flora_diversity §5.5; TAXA's sacs, mass in calm water): the sacs' sand form — a bottle sunk to its shoulders in
// the lagoon's sand, its neck up into the water to clear the silt it pumps (Earth's sand-dwelling sponges and ascidians stand so). 0 one
// flask, 1 a pair from one root, 2 a squat jar
// the tube's sisters (v11.119, the range term): a sac broods, so its tubes went their own ways down the chain — pipe (the middle's) organ
// pipes, many thin tubes fused at the base; urn (the old east's) one or two fat waisted tubes with a wide flared lip
function pipeB(rg,k){const P=[],col=[],n=5+k;mound(P,{r:0.2,sq:0.4,bands:1,col:W},rg,0,0,0);
  for(let i=0;i<n;i++){const a=i/n*TAU+rg()*0.6,d=i?0.07+rg()*0.13:0,h=0.7+rg()*0.8,r=0.06+rg()*0.035,x=Math.cos(a)*d,z=Math.sin(a)*d,N=axis(P,{x:x,z:z,segs:2,len:h,r0:r*1.1,r1:r,wander:0.04,lean:0.12,sides:5,open:true},rg),t=N[N.length-1];
    P.push(part(G.cyl(r*1.2,r,0.05,5,true),t.x,t.y,t.z,[0.85,0.85,0.85],{dir:t.d}));}
  col.push({a:[0,0,0],b:[0,1.1,0],r:0.25});return {P:P,col:col};}
function urnB(rg,k){const P=[],col=[],n=k===2?2:1;
  for(let i=0;i<n;i++){const x=i?0.42:0,z=i?0.1:0,h=0.65+rg()*0.4+k*0.1,rw=0.3+rg()*0.06;cup(P,{h:h,rm:rw*0.9,rw:rw,rb:0.14,lip:0.35,sides:7,col:W},rg,x,0,z);col.push({a:[x,0,z],b:[x,h,z],r:rw});}
  return {P:P,col:col};}
function flaskB(rg,k){const P=[],col=[],one=(x,z,h,r,nr,lean)=>{const y=r*0.05,L=h-r;P.push(part(G.sph(r,6,4),x,y,z,W,{s:[1,0.9,1]}));P.push(part(G.cyl(nr*0.9,nr,L,6,true),x+Math.sin(lean)*L*0.5,y+r*0.8+L/2,z,W,{r:[0,0,-lean]}));col.push({e:[x,y,z,r,r*0.9,r]});};
  if(k===1){one(-0.12,0,0.55,0.15,0.05,-0.15);one(0.13,0.05,0.7,0.17,0.055,0.12);}else if(k===2)one(0,0,0.45,0.24,0.1,0);else one(0,0,0.75,0.2,0.06,(rg()-0.5)*0.2);
  return {P:P,col:col};}
function vaseB(rg, k) {
  const P = [],
    col = [];
  const one = (x, z, h, rm, sq) => {
    cup(P, {h: h, rm: rm, rw: rm * (sq ? 1.3 : 0.78), rb: rm * 0.5, lip: 0.14, sides: 7, inner: true, col2: [0.24, 0.22, 0.22]}, rg, x, 0, z);
    col.push({a: [x, 0, z], b: [x, h, z], r: rm * 1.12});
  };
  if (k === 0) one(0, 0, 2.4 + rg() * 0.8, 0.42 + rg() * 0.1, false);
  else if (k === 1) {
    const h = 2.0 + rg() * 0.6,
      rm = 0.4 + rg() * 0.08,
      a = rg() * TAU,
      d = rm * 1.35;
    one(0, 0, h, rm, false);
    one(Math.cos(a) * d, Math.sin(a) * d, h * (0.5 + rg() * 0.2), rm * 0.7, false);
  } else one(0, 0, 1.3 + rg() * 0.4, 0.6 + rg() * 0.12, true);
  return {P: P, col: col};
}
// glass: a cup sac on a long stalk rooted in the mud by a tuft — at 3 °C things grow for millennia and stand up to clear the silt
function glassB(rg, k) {
  const P = [];
  tuft(P, {n: 5, len: 0.25, w: 0.03, spread: 1.2, rod: true, jit: 0.15, col: [0.75, 0.75, 0.72]}, rg, 0, 0, 0);
  const N = axis(P, {segs: 4, len: 1.6 + k * 0.6, r0: 0.035, r1: 0.03, wander: 0.06, lean: 0.25, sides: 4, open: true, col: [0.82, 0.84, 0.86]}, rg),
    t = N[N.length - 1],
    h = 0.42 + k * 0.08;
  cup(P, {h: h, rm: 0.2, rw: 0.17, rb: 0.05, lip: 0.1, sides: 6, col: [0.9, 0.92, 0.94]}, rg, t.x, t.y, t.z);
  return {P: P, col: [{a: [0, 0, 0], b: [t.x, t.y, t.z], r: 0.06}, {s: [t.x, t.y + h * 0.5, t.z, 0.22]}]};
}
// frond: a quilted blade on a holdfast, no mouth and no light — a sac that gave up its holes and absorbs what dissolves: the deep's cheapest animal
function frondB(rg, k) {
  const P = [part(G.cyl(0.12, 0.16, 0.08, 5), 0, 0.04, 0, [0.5, 0.48, 0.46])],
    n = 1 + k;
  for (let i = 0; i < n; i++)
    bladeAt(
      P,
      (rg() - 0.5) * 0.2,
      0.06,
      (rg() - 0.5) * 0.2,
      1.1 + rg() * 0.7 + k * 0.3,
      0.42 + rg() * 0.2,
      rg() * TAU,
      -0.25,
      4,
      [0.72, 0.66, 0.62],
      1.1 + rg() * 0.3
    );
  return {P: P};
}
// barrel: a giant sac a century old, hollow from above
function barrelB(rg, k) {
  const P = [],
    h = 1.3 + k * 0.4,
    rm = 0.5 + k * 0.12;
  cup(P, {h: h, rm: rm, rw: rm * 1.15, rb: rm * 0.7, lip: 0.05, sides: 8, inner: true, col2: [0.7, 0.68, 0.66]}, rg, 0, 0, 0);
  return {P: P, col: [{a: [0, 0, 0], b: [0, h, 0], r: rm * 1.1}]};
}
// ---------- mats (bacteria: rust where iron meets oxygen on fresh basalt) ----------
// beard: tufts of twisted rust stalks — what "boring into rock" amounts to. iron: a low banded dome the mat laid down over centuries
function beardB(rg, k) {
  const P = [];
  tuft(P, {n: 2 + k, len: 0.35, w: 0.025, spread: 0.9, rod: true, curl: true, jit: 0.25}, rg, 0, 0, 0);
  tuft(P, {n: 3, len: 0.3, w: 0.02, spread: 1.0, rod: true, jit: 0.25}, rg, 0, 0, 0);
  return {P: P};
}
function ironB(rg, k) {
  const P = [],
    r = 0.8 + k * 0.4;
  mound(P, {r: r, sq: 0.45, bands: 4, col: W, sw: 7, sh: 4}, rg, 0, 0, 0);
  return {P: P, col: [{e: [0, 0, 0, r, r * 0.45, r]}]};
}
// ---------- kept geometries (one variant each) ----------
// (vid0, the zero `vid` for a kept geometry on a variant-aware material, went with the bladder's builder, v11.67: nothing kept is drawn that way now)

function boulderGeo() {
  return smooth3(merge([part(rockGeo(1, mulberry(11), 0.02, 0.05, ROCK_LVL), 0, 0, 0, W)])); // v11.400: worn and smooth, 240 triangles (the low tier 60; 36, the bare solid, to v11.398)
}
// its light copy past BIG_LOD (ROCK_LITE): the middles of the near one's twelve faces, which are an icosahedron's corners, 20 triangles; 7% wider, since what is flat between them was round
function boulderLite(near) {
  const p = near.attributes.position.array,
    h = (1 + Math.sqrt(5)) / 2,
    C = [[-1, h, 0], [1, h, 0], [-1, -h, 0], [1, -h, 0], [0, -1, h], [0, 1, h], [0, -1, -h], [0, 1, -h], [h, 0, -1], [h, 0, 1], [-h, 0, -1], [-h, 0, 1]],
    F = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1],
    pos = [],
    col = [];
  for (const c of C) {
    let best = -1,
      r = 1;
    for (let k = 0; k < p.length; k += 3) {
      const l = Math.hypot(p[k], p[k + 1], p[k + 2]),
        d = (c[0] * p[k] + c[1] * p[k + 1] + c[2] * p[k + 2]) / l;
      if (d > best + 1e-6) {
        best = d;
        r = l;
      }
    }
    const k = (1.07 * r) / Math.hypot(1, h);
    for (let m = 0; m < 3; m++) c[m] *= k;
  }
  for (const f of F) {
    pos.push(C[f][0], C[f][1], C[f][2]);
    col.push(1, 1, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return smooth3(merge([part(g, 0, 0, 0, W)]));
}
function chimneyGeo() {
  return merge([
    part(G.cyl(0.9, 1.7, 4, 7), 0, 2, 0, [0.22, 0.16, 0.12]),
    part(G.cyl(0.5, 0.9, 4, 7), 0, 6, 0, [0.26, 0.18, 0.12]),
    part(G.cyl(0.28, 0.5, 3, 6), 0, 9.5, 0, [0.3, 0.2, 0.1]),
    part(G.cyl(0.32, 0.32, 0.4, 6), 0, 11, 0, [0.08, 0.04, 0.03])
  ]);
}
function limpetGeo() {
  return merge([part(G.cone(0.25, 0.32, 5), 0, 0.16, 0, W)]);
}
// the bladder: a unit-height stalk; instance y-scale stretches it from the floor to the surface, so parts that must stay thin are built nearly
// flat. A species since v11.67 (it was the last kept one-variant weed, `bladderGeo` with vid0) so it can carry the exposure ecotype: exposed a
// thick stalk with three floats and short blades, sheltered a thin one with five floats and long ones. Its own vertex colours, under the pigment
function bladderB(rg,k){const ex=k/2,P=[part(G.cyl(lerp(0.10,0.17,ex),lerp(0.2,0.32,ex),1,6),0,0.5,0,[0.4,0.42,0.2])],nf=5-k,bl=lerp(3.0,1.7,ex),bw=lerp(0.55,0.42,ex);
  for(let i=0;i<nf;i++){const y=0.6+i*(0.4/nf)+rg()*0.02,a=i*1.3+rg()*0.4;
    P.push(part(G.sph(0.5,6,5),0,y,0,[0.68,0.72,0.36],{s:[1,0.014,1]}));
    P.push(part(G.box(bl,0.002,bw),bl*0.42,y-0.04,0,[0.45,0.55,0.25],{r:[0,a,0]}));
    P.push(part(G.box(bl,0.002,bw),-bl*0.42,y-0.06,0,[0.42,0.52,0.24],{r:[0,a+1.6,0]}));}
  return {P:P};}
// ---------- rock ----------
// Every rock here is a dodecahedron (three's DodecahedronGeometry(1,0) figure, circumradius 1) because physics.js addRock
// makes its exact twelve-plane collider. rockGeo draws that same figure with each pentagon split into five facets from a
// centre pushed a little *inward* (a spalled, chiselled read — the person saw the big single lumps as "only a few faces",
// low-poly against the boulder-covered ground) and a shade per facet, so a lump shows sixty facets and still stays inside
// its own collision planes: only the face centres move, and only in. 60 tris against the plain dodecahedron's 36; the small
// boulders (330-420 a cell) keep the plain one. DODEC: the figure's vertices and its faces as five vertex indices each,
// ordered round physics.js DN[k] so the triangles wind outward.
const DODEC = (function () {
  const t = (1 + Math.sqrt(5)) / 2,
    r = 1 / t,
    V = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) V.push([a, b, c]);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      V.push([0, a * r, b * t]);
      V.push([a * r, b * t, 0]);
      V.push([b * t, 0, a * r]);
    }
  const vs = V.map(v => {
    const l = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / l, v[1] / l, v[2] / l];
  });
  const faces = DN.map(n => {
    const on = [];
    for (let i = 0; i < 20; i++) {
      const v = vs[i];
      if (v[0] * n[0] + v[1] * n[1] + v[2] * n[2] > 0.7) on.push(i);
    }
    const ax = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    let u = [n[1] * ax[2] - n[2] * ax[1], n[2] * ax[0] - n[0] * ax[2], n[0] * ax[1] - n[1] * ax[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    const ang = i => {
      const v = vs[i];
      return Math.atan2(v[0] * w[0] + v[1] * w[1] + v[2] * w[2], v[0] * u[0] + v[1] * u[1] + v[2] * u[2]);
    };
    on.sort((i, j) => ang(i) - ang(j));
    return on;
  });
  return {v: vs, f: faces};
})();
// r circumradius; rg the kit's rng; dent the deepest face centre as a fraction of the inradius (each face 0.4-1 of it); jit the shade
// spread; lvl the facet level. lvl 1: each pentagon as five facets from its dented centre (60 tris). lvl 2 (since v9.6): each of those
// split in four at its edge midpoints, every midpoint pulled a little toward the figure's centre — the figure is convex about it, so
// the lump still stays inside its twelve collision planes (an edge midpoint drawn in makes a crease along the block's edge) — with a
// shade per facet on top of a shade per face: the coarse planes of a fractured block with fine spall on them (240 tris). The person
// saw a big single lump as "fewer polygons" beside the boulder-covered ground and wanted the higher-polygon look; the kits and the
// arches use lvl 2, the ledges (up to ~120 a cell on the massif) lvl 1, and the small boulders keep the plain 36-tri figure.
// Midpoints are cached by edge (shared by two faces) and by spoke (shared by two facets of a face), so the facets meet without cracks.
// The colour attribute is 1±jit grey, multiplied into the part's colour by merge().
// lite (v11.285): the same rock a level coarser, for the far layer past BIG_LOD (far.js) — every draw of lvl's taken in lvl's order, so the
// faces, their centres and shades are the whole rock's; lvl 2 drawn as lvl 1's five facets a face (each the mean of its four shades, its edges
// straight where the whole one's midpoints are drawn in by 0.4–2%), lvl 1 as each face's flat pentagon (the mean of its five; 36 tris a lump)
function rockGeo(r, rg, dent, jit, lvl, lite) {
  const pos = [],
    col = [],
    mid = {};
  lvl = lvl || 1;
  const midOf = (key, a, b) => {
    let m = mid[key];
    if (!m) {
      const s = 1 - dent * (0.1 + 0.5 * rg());
      m = [((a[0] + b[0]) / 2) * s, ((a[1] + b[1]) / 2) * s, ((a[2] + b[2]) / 2) * s];
      mid[key] = m;
    }
    return m;
  };
  const tri = (a, b, c, sh) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    for (let m = 0; m < 3; m++) col.push(sh, sh, sh);
  };
  for (let k = 0; k < 12; k++) {
    const f = DODEC.f[k],
      n = DN[k],
      d = DINR * r * (1 - dent * (0.4 + 0.6 * rg())),
      c = [n[0] * d, n[1] * d, n[2] * d],
      fs = 1 + (rg() - 0.5) * jit;
    let ps = 0; // lite at lvl 1: the face's five shades, for its pentagon
    for (let i = 0; i < 5; i++) {
      const ia = f[i],
        ib = f[(i + 1) % 5],
        a = DODEC.v[ia].map(x => x * r),
        b = DODEC.v[ib].map(x => x * r),
        sh = () => fs * (1 + (rg() - 0.5) * 2 * jit);
      if (lvl < 2) {
        if (lite) ps += sh();
        else tri(a, b, c, sh());
        continue;
      }
      const mab = midOf(ia < ib ? ia + '-' + ib : ib + '-' + ia, a, b),
        mbc = midOf(k + ':' + ib, b, c),
        mca = midOf(k + ':' + ia, c, a);
      if (lite) {
        tri(a, b, c, (sh() + sh() + sh() + sh()) / 4);
        continue;
      }
      tri(a, mab, mca, sh());
      tri(mab, b, mbc, sh());
      tri(mca, mbc, c, sh());
      tri(mab, mbc, mca, sh());
    }
    if (lite && lvl < 2) {
      const v = f.map(ia => DODEC.v[ia].map(x => x * r));
      for (let i = 1; i < 4; i++) tri(v[0], v[i], v[i + 1], ps / 5);
    }
  }
  // worn (v11.400): the solid's corners drawn in and its faces filled out toward a round, and the round made uneven, so it is a boulder and not a die. The collider is the solid still: the skin lies within WORN.off of it either way
  const w = WORN,
    s = rg() * 512,
    m = w.at * r;
  for (let i = 0; i < pos.length; i += 3) {
    const q = Math.sqrt(pos[i] * pos[i] + pos[i + 1] * pos[i + 1] + pos[i + 2] * pos[i + 2]),
      a = w.f / q,
      u = (vnoise(pos[i] * a + s, pos[i + 1] * a + 7) + vnoise(pos[i + 2] * a + s, pos[i] * a + 31) + vnoise(pos[i + 1] * a + s, pos[i + 2] * a + 53)) / 1.5 - 1,
      k = ((q + (m - q) * w.k) * (1 + w.n * u)) / q;
    pos[i] *= k;
    pos[i + 1] *= k;
    pos[i + 2] *= k;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const WORN = {k: 0.45, at: 0.9, f: 1.5, n: 0.16}; // k: how far toward the round (0 the solid, 1 a ball); at: the round's radius against the solid's corners; f, n: the unevenness, its size and depth
// smooth (v11.400; the person, 27 Dec 2026: "stacking polygons to make rocks underwater is going to look odd without smoothing"): a rock's faces meet with one normal and one shade at every point they share, so the light runs round it as it does over
// the ground under it. merge() gives each face its own, which is right for a body and a stem
function smooth3(geo) {
  const p = geo.attributes.position.array,
    n = geo.attributes.normal.array,
    c = geo.attributes.color.array,
    at = new Map(),
    key = i => Math.round(p[i] * 4096) + ',' + Math.round(p[i + 1] * 4096) + ',' + Math.round(p[i + 2] * 4096);
  for (let t = 0; t < p.length; t += 9) {
    const ax = p[t + 3] - p[t], ay = p[t + 4] - p[t + 1], az = p[t + 5] - p[t + 2], bx = p[t + 6] - p[t], by = p[t + 7] - p[t + 1], bz = p[t + 8] - p[t + 2],
      nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    for (let v = 0; v < 9; v += 3) {
      const k = key(t + v);
      let e = at.get(k);
      if (!e) at.set(k, (e = [0, 0, 0, 0, 0, 0, 0]));
      e[0] += nx; e[1] += ny; e[2] += nz; e[3] += c[t + v]; e[4] += c[t + v + 1]; e[5] += c[t + v + 2]; e[6]++;
    }
  }
  for (let i = 0; i < p.length; i += 3) {
    const e = at.get(key(i)), l = Math.hypot(e[0], e[1], e[2]) || 1;
    for (let k = 0; k < 3; k++) { n[i + k] = e[k] / l; c[i + k] = e[3 + k] / e[6]; }
  }
  return geo;
}
const ROCK_DENT = 0.035,
  ROCK_JIT = 0.07,
  ROCK_LVL = Q.rockLvl; // a 30-radius lump's face centres sit at most one unit inside its collider; the shade spread that shows the facets
// A rock kit: a cluster of lumps with per-lump shade. Returns the geometry and its collision lumps (local units: each
// lump's centre, circumradius, stretch and tilt — physics.js addLumps makes a twelve-plane rock of each). The facets get their own
// rng seeded by one draw of the kit's, so the facet level doesn't move the lumps (v9.3-v9.5 drew the facets from the kit's stream:
// this build's kits are laid out a little differently from theirs, once).
function rockLump(P, lumps, r, x, y, z, sx, sy, sz, rot, shade, rg, lvl, lite) {
  const g = rg ? rockGeo(r, mulberry((rg() * 4294967296) >>> 0), ROCK_DENT, ROCK_JIT, lvl || ROCK_LVL, lite) : new THREE.DodecahedronGeometry(r, 0);
  P.push(part(g, x, y, z, [shade, shade * 1.03, shade * 1.08], {r: rot, s: [sx, sy, sz]}));
  lumps.push({x: x, y: y, z: z, r: r, s: [sx, sy, sz], rot: rot});
}
// the highest point of a kit's lumps in local units (for `top` on the FLORA entry): the figure's vertices through each lump's transform
const _lm = new THREE.Matrix4(),
  _lq = new THREE.Quaternion(),
  _le = new THREE.Euler(),
  _lv = new THREE.Vector3(),
  _lp = new THREE.Vector3(),
  _ls = new THREE.Vector3();
function lumpsTop(lumps) {
  let top = -1e9;
  for (const l of lumps) {
    _le.set(l.rot[0], l.rot[1], l.rot[2]);
    _lq.setFromEuler(_le);
    _lp.set(l.x, l.y, l.z);
    _ls.set(l.s[0] * l.r, l.s[1] * l.r, l.s[2] * l.r);
    _lm.compose(_lp, _lq, _ls);
    for (const v of DODEC.v) {
      _lv.set(v[0], v[1], v[2]).applyMatrix4(_lm);
      if (_lv.y > top) top = _lv.y;
    }
  }
  return top;
}
// lumpsFoot: how far a kit reaches from its origin in x-z, local units (the footprint a placer measures the ground's tilt over)
function lumpsFoot(lumps) {
  let f = 0;
  for (const l of lumps) f = Math.max(f, Math.hypot(l.x, l.z) + l.r * Math.max(l.s[0], l.s[2]));
  return f;
}
function kit(P, lumps) {
  return {geo: merge(P), lumps: lumps, top: lumpsTop(lumps), foot: lumpsFoot(lumps)};
}
function rockKit(P, lumps) { // loose rock (the reef's kits are living things, and faceted as they were)
  const k = kit(P, lumps);
  smooth3(k.geo);
  return k;
}
// ---- the four rock forms (v10.5). Every rock in the world is one of these, at some size, set on the ground by one rule
// (chunks.js settleOn). There are no place-specific rocks: the fields say where each form is common (young = the collapse's
// fan, where the rock is broken; sub = bare rock anywhere) and nothing reads a place.
// block: one lump (boulderGeo, above): talus, a boulder field on the fan, the odd erratic on sand
// heap: a hummock's carapace — fifteen blocks of much the same size piled two courses high, wide and low (v11.19; to v11.18 one
// big lump with four satellites: the person saw it as a videogame rock). A debris-avalanche hummock is a heap of shattered blocks
// with a size set by the fall, so the blocks are alike; nine on the ground (a ring and a centre), four on their shoulders, two on
// top. Height ~1.2, width ~3: at scale 16 a 48 m pile of 14 m blocks. Level-2 facets, 3600 tris. The base course is centred at y ~0.08:
// with sink 0.25 its blocks show their top third and the second course stands clear — a dome of blocks, its feet in the ground.
function heapGeo(seed, lite) {
  const rg = mulberry(seed),
    P = [],
    lumps = [],
    R3 = () => [rg() * TAU, rg() * TAU, rg() * TAU];
  const blk = (r, d, a, y, sh) => rockLump(P, lumps, r, Math.cos(a) * d, y, Math.sin(a) * d, 0.9 + rg() * 0.3, 0.72 + rg() * 0.25, 0.9 + rg() * 0.3, R3(), sh + rg() * 0.22, rg, undefined, lite);
  blk(0.4 + rg() * 0.1, 0, 0, 0.04, 0.84);
  for (let i = 0; i < 8; i++) blk(0.36 + rg() * 0.14, 0.62 + rg() * 0.4, (i / 8) * TAU + rg() * 0.5, 0.02 + rg() * 0.12, 0.84);
  for (let i = 0; i < 4; i++) blk(0.36 + rg() * 0.12, 0.28 + rg() * 0.26, (i / 4) * TAU + 0.4 + rg() * 0.6, 0.44 + rg() * 0.1, 0.88);
  for (let i = 0; i < 2; i++) blk(0.34 + rg() * 0.12, rg() * 0.22, rg() * TAU, 0.8 + rg() * 0.08, 0.9);
  return rockKit(P, lumps); // lite: the light copy (ROCK_LITE takes its geo)
}
// sheet: seven wide flat lumps, shingled — the slide's coherent blocks lying in the fan (Earth's proof: the toreva blocks of
// every big flank slump). What the person liked in the rockfall: rock "completely covering the ground, flat and wide". Flat-lying
// (tilts ±0.03/±0.06 rad) and thin (0.3): a tilted plate this wide floats at its edge
function sheetGeo(seed, lite) {
  const rg = mulberry(seed),
    P = [],
    lumps = [];
  rockLump(P, lumps, 1, 0, 0, 0, 1.35, 0.3, 1.1, [(rg() - 0.5) * 0.06, rg() * TAU, (rg() - 0.5) * 0.06], 0.95 + rg() * 0.1, rg, undefined, lite);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + rg() * 0.8,
      d = 0.85 + rg() * 0.55,
      r = 0.5 + rg() * 0.4;
    rockLump(
      P,
      lumps,
      r,
      Math.cos(a) * d,
      -0.02 + rg() * 0.14,
      Math.sin(a) * d,
      1.1 + rg() * 0.45,
      0.24 + rg() * 0.12,
      0.9 + rg() * 0.4,
      [(rg() - 0.5) * 0.12, rg() * TAU, (rg() - 0.5) * 0.12],
      0.85 + rg() * 0.25,
      rg,
      undefined,
      lite
    );
  }
  return rockKit(P, lumps);
}
// ledge: three flat lumps in a row with a chunk under them — strata on a steep face, laid along the contour (chunks.js placeCliffs)
function ledgeGeo(seed) {
  const rg = mulberry(seed),
    P = [],
    lumps = [],
    e = () => [rg() * TAU, rg() * TAU, rg() * TAU]; // a fallen block: one broken piece in two lumps, and two chips of it at its foot
  rockLump(P, lumps, 0.9, -0.18, 0.1, 0.05, 1.3, 0.62, 0.95, [0.2, rg() * TAU, 0.16], 0.95, rg, 2);
  rockLump(P, lumps, 0.7, 0.42, 0.2, -0.12, 1.05, 0.8, 0.9, [-0.3, rg() * TAU, 0.35], 0.99, rg, 1);
  rockLump(P, lumps, 0.42, -0.75, 0.05, -0.42, 1.3, 0.8, 0.9, [0.4, rg() * TAU, -0.3], 0.92, rg, 1);
  rockLump(P, lumps, 0.24, 1.2, -0.12, 0.4, 1.3, 0.8, 1, e(), 0.9, rg, 1);
  return rockKit(P, lumps);
}
const HEAP_A = heapGeo(7),
  HEAP_B = heapGeo(19),
  SHEET_A = sheetGeo(41),
  SHEET_B = sheetGeo(53),
  LEDGE = ledgeGeo(23);
// the kits' light copies (v11.285; rockGeo `lite`): drawn by the far layer past BIG_LOD (far.js farLod), by geometry. The heaps 3,600 triangles
// → 900 (the low tier 900 → 540), the sheets 1,680 → 420 (420 → 252); the reef's kits are under 1,200 and the shallows', left whole
const ROCK_LITE = new Map([
  [HEAP_A.geo, heapGeo(7, true).geo],
  [HEAP_B.geo, heapGeo(19, true).geo],
  [SHEET_A.geo, sheetGeo(41, true).geo],
  [SHEET_B.geo, sheetGeo(53, true).geo]
]);
const ROCKT = [
  [0.34, 0.37, 0.41],
  [0.3, 0.32, 0.34],
  [0.4, 0.39, 0.37]
]; // basalt, three greys
// a rock entry: a kit (geo, lumps, top, foot) or a single block (BOULDER_G with its {d:1} collider), the rock material, the palette. The blocks share
// one geometry (v11.157): the far layer draws them all as one instanced mesh a region
const REST_SLOPE = 0.85; // 40°: the steepest ground loose rock lies on (v11.400; to v11.398 the boulders sat on walls of 50 and 62°)
const BOULDER_G = boulderGeo();
ROCK_LITE.set(BOULDER_G, boulderLite(BOULDER_G));
function rock(id, k, o) {
  return Object.assign(
    k ? {id: id, geo: k.geo, lumps: k.lumps, top: k.top, foot: k.foot} : {id: id, geo: BOULDER_G, col: [{d: 1}]},
    {mat: MATROCK, tints: ROCKT, sx: [0.7, 1.3]},
    o
  );
}
// the tidal forest (v11; FLORA, the strand): the 6-9 m tide band is the one place a rigid trunk reaching for light is the winning form —
// in air, where buoyancy is no help and drag is the wind's. A weed of the bladder line that stood up: a stem thick enough to stand in
// air, propped on splayed struts (the water takes the base twice a day; on sand a holdfast has nothing to hold, so it stands on legs),
// a crown of flat blade-heads above the reach of the springs. The strand's scrub is its dwarf. Three sizes (7, 10.5, 14 m); the trunk
// and the props collide, the crown is soft. It lines the lagoon side of the rim and the lee shores, where the surf can't reach it.
// ---------- the greens in air (TAXA): jointed axes carried onto the tide band and the land ----------
// The greens' signature is the jointed axis — segments, nodes, stiff rounded parts — and the line that stood up in air kept it: the
// tidewood is a jointed trunk with a whorl of short branches at every node and a brush at the top (the first things to stand in air
// on Earth were leafless jointed axes; a trunk with whorls came before a leaf), never a bark-and-canopy tree. Green by the land's
// light (pigment's `greenAir`, v11.190: between the greens' shallow green and the wood's leaf; to v11.189 the shallow green ×1.22, neon), the trunk paler than the whorls. The base stands in water twice a day, on sand: props, not a holdfast.
const JOINT = [0.9, 0.86, 0.66], // the trunk: tinted with the rest, paler
  NODE = [0.62, 0.56, 0.42]; // the node's dark ring
// a whorl of `n` short rods at a node, tilted `up` radians above level, tapering; kink: a second shorter rod off each tip
function whorl(P, x, y, z, n, len, w, up, rg, kink, col) {
  const c = col || W;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rg() * 0.5,
      el = up + (rg() - 0.5) * 0.35,
      L = len * (0.75 + rg() * 0.5),
      v = V3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)).multiplyScalar(L);
    P.push(part(G.cyl(w * 0.45, w, L * 1.04, 4, true), x + v.x / 2, y + v.y / 2, z + v.z / 2, c, {dir: v}));
    if (kink) {
      const v2 = V3(v.x * 0.7, Math.abs(v.y) * 0.4 + L * 0.35, v.z * 0.7).normalize().multiplyScalar(L * 0.55);
      P.push(part(G.cyl(w * 0.25, w * 0.45, L * 0.57, 3, true), x + v.x + v2.x / 2, y + v.y + v2.y / 2, z + v.z + v2.z / 2, c, {dir: v2}));
    }
  }
}
// a jointed axis: `axis` with rib (the alternate flares are the joints), a dark ring at every node. Returns the nodes.
function jointed(P, o, rg) {
  const N = axis(P, Object.assign({rib: true, col: JOINT}, o), rg);
  for (let k = 1; k < N.length - 1; k++) P.push(part(G.cyl(N[k].r * 1.12, N[k].r * 1.12, N[k].r * 0.5, o.sides || 6, true), N[k].x, N[k].y, N[k].z, NODE, {dir: N[k].d}));
  return N;
}
function tidewoodB(rg, k) {
  const P = [],
    col = [],
    H = 6 + k * 3,
    segs = 5 + k,
    r0 = 0.22 + k * 0.05;
  const N = jointed(P, {segs: segs, len: H, r0: r0, r1: r0 * 0.4, wander: 0.1, lean: 0.12, sides: 6}, rg),
    tip = N[N.length - 1];
  col.push({a: [0, 0, 0], b: [tip.x, tip.y, tip.z], r: r0 * 1.4});
  // props: the base is under water twice a day, on sand
  const np = 4 + Math.floor(rg() * 3);
  for (let i = 0; i < np; i++) {
    const a = (i / np) * TAU + rg() * 0.6,
      h1 = 1.0 + rg() * 1.4,
      d = 0.8 + rg() * 1.2 + h1 * 0.35,
      n = nodeAt(N, h1 / H);
    const b = V3(Math.cos(a) * d, -0.3, Math.sin(a) * d),
      tp = V3(n.x, h1, n.z),
      v = b.clone().sub(tp);
    P.push(part(G.cyl(0.05, 0.11, v.length() * 1.02, 4, true), tp.x + v.x / 2, tp.y + v.y / 2, tp.z + v.z / 2, JOINT, {dir: v}));
    col.push({a: [tp.x, tp.y, tp.z], b: [b.x, b.y, b.z], r: 0.11});
  }
  // whorls from the third node up, longer toward the top; a brush of upright rods at the tip
  for (let j = 2; j < N.length - 1; j++) {
    const t = j / (N.length - 1),
      n = N[j];
    if (n.y < 3.2) continue; // the springs reach 4.5: nothing tender below the water's top
    whorl(P, n.x, n.y, n.z, 6 + (j % 3), 0.9 + 1.7 * t, 0.09, 0.3 + 0.45 * t, rg, true);
  }
  whorl(P, tip.x, tip.y, tip.z, 8, 1.5, 0.07, 1.0, rg, true);
  P.push(part(G.cone(0.1, 0.9, 4), tip.x, tip.y + 0.45, tip.z, W));
  return {P: P, col: col};
}
// the reed: the tidewood's dwarf on the sheltered tide band — jointed leafless uprights in a clump, a whorl or two near the top;
// under water at high tide (the swamp you swim through), standing out of it at low
function reedB(rg, k) {
  const P = [],
    n = 3 + k;
  for (let i = 0; i < n; i++) {
    const a = rg() * TAU,
      d = i ? 0.12 + rg() * 0.25 : 0,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d,
      H = 1.4 + rg() * 1.2 + k * 0.4;
    const N = jointed(P, {segs: 4, len: H, r0: 0.035, r1: 0.014, wander: 0.05, lean: 0.35, sides: 4, x: x, z: z, open: true}, rg);
    whorl(P, N[3].x, N[3].y, N[3].z, 3, 0.28, 0.02, 0.6, rg, false);
    whorl(P, N[2].x, N[2].y, N[2].z, 3, 0.22, 0.02, 0.5, rg, false);
  }
  return {P: P};
}
// the scrub: the dwarf on rain above the tide — a few jointed stems with dense short whorls, dark and dry
function scrubB(rg, k) {
  const P = [],
    DRY = [0.82, 0.78, 0.6],
    n = 2 + k;
  for (let i = 0; i < n; i++) {
    const a = rg() * TAU,
      d = i ? 0.15 + rg() * 0.3 : 0,
      H = 0.6 + rg() * 0.5 + k * 0.15;
    const N = axis(P, {segs: 3, len: H, r0: 0.05, r1: 0.025, wander: 0.2, lean: 0.5, sides: 4, rib: true, col: NODE, x: Math.cos(a) * d, z: Math.sin(a) * d, open: true}, rg);
    for (let j = 1; j < N.length; j++) whorl(P, N[j].x, N[j].y, N[j].z, 5, 0.22 + 0.1 * j, 0.03, 0.1, rg, false, DRY);
  }
  return {P: P};
}
// the tussock: a tuft of small jointed shoots, the greens' turf on rain
function tussockB(rg) {
  const P = [];
  for (let i = 0; i < 5; i++) {
    const a = rg() * TAU,
      lean = 0.15 + rg() * 0.45,
      L = 0.5 + rg() * 0.6,
      v = V3(Math.sin(lean) * Math.cos(a), Math.cos(lean), Math.sin(lean) * Math.sin(a)).multiplyScalar(L),
      x = (rg() - 0.5) * 0.2,
      z = (rg() - 0.5) * 0.2;
    P.push(part(G.cyl(0.008, 0.022, L * 0.55, 3, true), x + v.x * 0.27, v.y * 0.27, z + v.z * 0.27, [0.9, 0.86, 0.66], {dir: v}));
    P.push(part(G.cyl(0.004, 0.018, L * 0.5, 3, true), x + v.x * 0.8, v.y * 0.8, z + v.z * 0.8, W, {dir: v}));
  }
  return {P: P};
}
// the fan brake (v11.299; the brake's places, v11.296; LAND.md the fronds line, decided 10, "The understory"): the line's blade as a forked fan webbed
// between its forks, unfolding pleated — no fiddlehead, so less Earth's fern (Open 6) — on a stalk; every fourth a young one still folded upright. k 0 a young
// flow's small clump, k 1 a thicket's — tall stalks under fans held near level, so a thicket's fans make one layer, its old ones brown beneath — k 2 a big
// clump. The grove's gvFanB at game weight: 7-rib fans (6 triangles), 12 triangles a frond, at most 132 (the brake's fronds were 290–400)
const FAN={plate:{span:2.0,ribs:7,droop:0.35,pleat:0.07,lob:0.7},young:{span:0.55,ribs:4,droop:0.05,pleat:0.09,lob:0.9},dead:[1.3,0.75,0.72],old:[0.9,0.92,0.95],yc:[1.08,1.1,0.96]}; // the open fan, the folded one; the old fans' brown, the older and the young's shades (over the zone's tint)
function fanBrakeB(rg,k){const P=[],F=FAN,n=[7,8,11][k],S=[0.75,1.1,1.3][k];
  for(let i=0;i<n;i++){const yaw=i/n*TAU+(rg()-0.5)*0.5,y=i%4===0,dead=k===1&&i>=n-2,el=dead?0.35+rg()*0.2:k===1?1.15+rg()*0.2:0.85+rg()*0.45,L=(dead?0.3:k===1?0.65+rg()*0.4:0.3+rg()*0.35)*S,a=V3(0,0.02,0),b=a.clone().add(jDir(yaw,el).multiplyScalar(L));
    jSeg(P,a,b,0.016*S,0.011*S,3,[0.85,0.8,0.7]);
    if(y&&!dead)plateAt(P,b,yaw,1.25,0.26*S,F.yc,rg,F.young);
    else plateAt(P,b,yaw,dead?-0.35:k===1?-0.05+rg()*0.2:0.2+rg()*0.45,(0.3+rg()*0.22)*S,dead?F.dead:wShade(F.old[1]+rg()*0.25,rg),rg,F.plate);}
  return {P:P};}
// the whorl herb (v11.299, LAND.md "The understory"): the jointed line's own herb, the tree's form at a knee's height — a few ribbed, jointed stalks with a
// whorl of small plates at the upper nodes (the tree's leaf, small), shade-tolerant tiers on the wet forest's floor. Three stalks in every variant, k
// short to tall (0.75, 1, 1.2): a pulled species draws each plant at its heaviest variant's count, so variants of three, four and five stalks drew every
// one at five's. The grove's gvWhorlB at game weight (three-sided stalks of three segments, whorls of four and six): 132 triangles in the browser
// (its VPULL stride, the count drawn; test/stub.js makes a primitive's points, not its triangles, and its 102 were those over three)
const WHORL={st:[1.0,0.92,0.75],lo:{span:1.5,ribs:3,droop:0.4,pleat:0.02,lob:0.85},hi:{span:1.6,ribs:4,droop:0.4,pleat:0.02,lob:0.85}}; // the stalk's shade; the lower whorl's plate, the top's
function whorlB(rg,k){const P=[],W=WHORL,n=3,S=[0.75,1,1.2][k];
  for(let i=0;i<n;i++){const a=rg()*TAU,d=i?(0.06+rg()*0.14)*S:0,H=(0.55+rg()*0.55)*S,N=axis(P,{x:Math.cos(a)*d,z:Math.sin(a)*d,segs:3,len:H,r0:0.02*S,r1:0.011*S,wander:0.1,lean:0.3,sides:3,rib:true,open:true,col:W.st},rg);
    for(let j=2;j<N.length;j++){const q=N[j],top=j===N.length-1,m=top?6:4,R=(top?0.17:0.13)*S*(0.85+rg()*0.3),c=top?wShade(1.08,rg):wShade(0.88+rg()*0.12,rg),ph=rg()*TAU;
      for(let w=0;w<m;w++)plateAt(P,V3(q.x,q.y,q.z),ph+w/m*TAU,top?0.3:-0.15,R,c,rg,top?W.hi:W.lo);}}
  return {P:P};}
// the split ribbon (v11.299, LAND.md "The understory"): straps of the fronds line that fork twice as they grow (the dichotomy of the first land plants,
// kept) — a strap that splits sheds the wind's load, as Earth's banana leaf shreds itself — on the windward ridges and the spray belt's back, short and
// combed: its straps fan within ±63° of its local +x, which the placing turns downwind (flora entry comb, chunks.js). Seven straps in every variant, k
// short to tall (as the whorl herb's, for the pulled draw). The grove's gvRibbonB at game weight (one segment past the first fork): 112 triangles (the stub's
// points gave 75). Its id `splitribbon`: `ribbon` is the float's (two species of one id share FLORA_BY_ID's slot and a cell's random stream; test/age.js)
const RIBBON={dead:[1.3,0.75,0.72],up:0.25}; // the dead straps' brown; the share standing up
function splitRibbonB(rg,k){const P=[],R=RIBBON,n=7,S=[0.8,1,1.15][k];
  const fork=(x,y,z,yaw,a0,len,w,lev,col)=>{const e=bladeAt(P,x,y,z,len,w,yaw,0.4,lev===2?2:1,col,a0);if(lev===0)return;for(const sd of [-1,1])fork(e.x,e.y,e.z,yaw+sd*(0.3+rg()*0.2),a0-0.5,len*(0.72+rg()*0.15),w*0.75,lev-1,col);};
  for(let i=0;i<n;i++){const up=rg()<R.up,yaw=up?rg()*TAU:(rg()-0.5)*2.2;fork(0,0.02,0,yaw,up?1.3+rg()*0.2:0.85+rg()*0.3,(0.22+rg()*0.12)*S,0.065*S,2,rg()<0.15?R.dead:wShade(0.9+rg()*0.2,rg));}
  return {P:P};}
// the cushion (v11.296, LAND.md the mats line): a moss's dome of short shoots packed against the wind and the dry, in a hummock of several. k 0 a
// young flow's few small ones, 1 a hummock (the cloud forest's floor), 2 a spread of low domes (a bog's)
function cushionB(rg, k) {
  const P = [],
    n = [3, 5, 7][k];
  for (let i = 0; i < n; i++) {
    const a = rg() * TAU,
      d = i ? (0.14 + rg() * 0.3) * (1 + k * 0.45) : 0,
      r = (i ? 0.11 + rg() * 0.15 : 0.22) * (k === 2 ? 1.2 : 1),
      h = r * (k === 2 ? 0.45 : 0.75) * (0.8 + rg() * 0.4);
    P.push(part(G.lathe([[r, -0.05], [r * 0.82, h * 0.6], [0.001, h]], 6), Math.cos(a) * d, 0, Math.sin(a) * d, i % 2 ? [0.9, 0.92, 0.86] : W));
  }
  return {P: P};
}
// ---------- the platewood's forms (v11.298; LAND.md decided 9 and 10, "The forms' places") ----------
// The jointed line grown into trees, one colonist's radiation (as one daisy became Hawaii's silverswords): every form keeps the line's signature, a ribbed
// trunk ringed at its nodes and the plate for a leaf (a whorl's twigs flattened and webbed, the land line's invention; Earth's broad leaves came the same
// way). Three forms, each where its shape wins (world.js woodForm, woodSites): the pagoda the wet windward's canopy, the candelabra the dry lee's open
// woodland, its ridges and above the inversion, the colonnade the flat wet lowland. The grove's (v11.297, src/grove.js) at game weight: those were 2,700 to
// 15,000 triangles a tree, these 300 to 1,500 (the colonnade 1,000 to 4,000, and rare) — a plate one face (MATWD draws both) and unbent, a limb three-sided,
// the rings on the trunk and the forks. Under the instance's leaf tint (WOOD_C.leaf): the bark WOOD_C.trunk, a node WOOD_J.node, a shed limb's stub
// WOOD_J.shed. Height 1 is WOOD.H (22 m) on a pagoda's k 1; the cell scales each tree to the canopy's height where it stands (chunks.js, FLORA `wood`).
const WOOD_J={node:[0.24,0.21,0.15],shed:[0.40,0.31,0.22],ring:[1.12,0.32],plate:{span:2.4,ribs:5,droop:0.5,pleat:0.03,lob:0.8},sink:2}; // node, shed: colours; ring [the swelling over the stem, its height over the stem's radius] (the grove's 1.16–1.36 and 0.5–0.6; the person, 8 Dec 2026: "the bands get too thick"); plate: its shape (grow.js plateAt); sink: m a colonnade's roots run on into the ground below its trunk's foot, so a root meets the ground wherever it falls within that of the foot (woodSites keeps a site's ground within it)
const WOODT=[WOOD_C.leaf,[0.3,0.39,0.19],[0.35,0.39,0.21]]; // the wood's leaf tints (a pick by the tree's hash, scaled to the zone's crown: chunks.js woodPick)
function woodCols(){const L=WOOD_C.leaf,u=c=>c.map((v,i)=>v/L[i]);return {bark:u(WOOD_C.trunk),node:u(WOOD_J.node),shed:u(WOOD_J.shed)};} // under the leaf tint
function wShade(k,rg){const j=1+(rg()-0.5)*0.08;return [k*j,k*j,k*j];} // a plate's light: the top tier sunlit, the lower shaded and older
// a limb: two segments, the second bent down by its weight; at the tip a fan of o.fan plates, at the bend a pair when o.bend (the long lower limbs)
function jLimb(P,p,yaw,L,el,r,droop,u,rg,C,o){const d1=jDir(yaw,el),m=p.clone().add(d1.clone().multiplyScalar(L*0.55)),d2=jDir(yaw+(rg()-0.5)*0.3,el-droop),e=m.clone().add(d2.clone().multiplyScalar(L*0.45));
  if(JMID.on)jSeg(P,p,e,r,r*0.35,3,C.bark);else{jSeg(P,p,m,r,r*0.7,3,C.bark);jSeg(P,m,e,r*0.7,r*0.35,3,C.bark);} /* v11.335: the middle copy's limb one segment */
  const R=o.R||(0.26*L+0.8),lc=wShade(0.84+0.24*u,rg),pt=-0.08+(rg()-0.5)*0.12,nf=o.fan||3;
  for(let k=0;k<nf;k++){const s=nf>1?k/(nf-1)*2-1:0;plateAt(P,e,yaw+s*(nf>3?1.0:0.7)+(rg()-0.5)*0.2,pt+(s?-0.05:0.04),R*(s?0.85:1),lc,rg,WOOD_J.plate);}
  if(o.bend)for(const s of [-1,1])plateAt(P,m,yaw+s*(1.25+(rg()-0.5)*0.3),pt-0.04,R*0.7,wShade(0.8+0.24*u,rg),rg,WOOD_J.plate);
  return e;}
// the pagoda: one leader racing up in a crowd, tiers of limbs in whorls at its nodes, the lower shed as the crown shades them (Hallé–Oldeman's tiered
// models); a tropical crown (the sun near overhead: Horn's monolayer, not a high latitude's cone) — a clear bole, then shelves widening up into a
// flat-topped parasol, so a stand's crowns close into a roof. k 0 a young tree in a gap (0.65 of the height, two tiers), k 1 the canopy, k 2 an emergent
// (1.25, the sheltered gulches' — woodForm)
function pagodaB(rg,k){const P=[],C=woodCols(),H=WOOD.H*[0.65,1,1.25][k],r0=0.028*H,t0=k?0.5:0.55;
  const N=axis(P,{segs:Math.max(4,Math.round(H/3)),len:H*0.97,r0:r0,r1:r0*0.28,wander:0.022,lean:0.05,sides:5,rib:true,open:true,col:C.bark},rg);
  for(let i=1;i<N.length-1;i++)if(N[i].t>0.28)jRing(P,N[i],N[i].d,N[i].r,5,WOOD_J.ring[0],WOOD_J.ring[1],C.node);
  P.push(part(G.cyl(r0,r0*1.35,Math.min(2,H*0.06),5,true),0,Math.min(1,H*0.03),0,C.bark)); // the swollen first joint
  const reach=u=>H*(0.15+0.19*smooth(0,0.75,u))*(1-0.18*smooth(0.85,1,u)),elev=u=>lerp(0.5,0.18,u),dr=u=>lerp(0.35,0.2,u),ph=rg()*TAU;let tier=0;
  for(let i=1;i<N.length;i++){const n=N[i];
    if(n.t<t0){if(n.t>0.25&&rg()<0.6){const a=V3(n.x,n.y,n.z);jSeg(P,a,a.clone().add(jDir(rg()*TAU,-0.2).multiplyScalar(0.5+rg()*0.6)),n.r*0.35,n.r*0.2,3,C.shed);}continue;} // the shed limbs' stubs
    const u=(n.t-t0)/(1-t0),nb=(k===2?5:4)+(tier%2);
    for(let b=0;b<nb;b++)jLimb(P,V3(n.x,n.y,n.z),ph+tier*0.63+(b/nb)*TAU+(rg()-0.5)*0.25,reach(u)*(0.85+rg()*0.3),elev(u),Math.max(0.05,n.r*0.45),dr(u),u,rg,C,{fan:3,bend:u<0.5});
    tier++;}
  const top=N[N.length-1];for(let i=0;i<5;i++)plateAt(P,V3(top.x,top.y,top.z),i/5*TAU+rg(),0.08,1.2+0.04*H,wShade(1.08,rg),rg,WOOD_J.plate); // the leader's own shelf
  return {P:P,col:[{a:[0,0,0],b:[top.x*0.6,H*0.6,top.z*0.6],r:r0*1.1}]};}
// the candelabra: a short thick bole swollen at its nodes (water stored: Earth's dragon trees and baobabs), then each fork turning up into new leaders
// (sympodial forking, Leeuwenberg's model): few limbs, so little leaf to lose water by, and a crown open to the light from all round. The grove's grid
// (8 Dec 2026) read as three: k 0 tall and upright on a middling trunk (where the lee meets the wet), k 1 thick with the middle spread, k 2 thick, short
// and wide (the driest, the most open, the ridges, above the inversion). Never the thin trunk with the wide spread (the person: "the tall skinny ones with
// long arms can go"; a long limb on a thin trunk is a lever it cannot hold), and a long limb has shoots off it ("longer branches are fine as long as you
// have little ones coming off"). h the height over WOOD.H, rk the trunk's radius over the height, h0 the bole's share, n the leaders off the bole, el their
// rise from level [lo, hi] (rad), nf the branches at the next two forks, a their angle off the parent, up their lift (each kept at least 10° over level: a
// fork turns to the light), L1 the first fork's length over the height, ring the nodes' swelling
const CAND_K=[{h:1,rk:0.065,h0:0.4,n:3,el:[0.68,0.92],nf:[3,2],a:0.55,up:0.1,L1:0.25,ring:1.1},{h:0.9,rk:0.085,h0:0.36,n:3,el:[0.5,0.75],nf:[3,2],a:0.65,up:0.06,L1:0.27,ring:1.14},{h:0.75,rk:0.1,h0:0.34,n:3,el:[0.3,0.52],nf:[2,2],a:0.78,up:0.01,L1:0.3,ring:1.18}];
function jFork(P,p,d,L,r,lev,R,rg,C,o){const b=p.clone().add(d.clone().multiplyScalar(L)),[u,v]=jPerp(d);
  if(lev===0){jSeg(P,p,b,r,r*0.76,4,C.bark);const ph=rg()*TAU,lc=wShade(1+(rg()-0.5)*0.1,rg);for(let i=0;i<4;i++)plateAt(P,b,ph+i/4*TAU,-0.12+(rg()-0.5)*0.15,R*(0.85+rg()*0.3),lc,rg,WOOD_J.plate);plateAt(P,b,rg()*TAU,1.1,R*0.6,wShade(1.1,rg),rg,WOOD_J.plate);return;} // a tip: a rosette of plates and one upright
  const m=p.clone().add(d.clone().multiplyScalar(L*0.5));if(JMID.on)jSeg(P,p,b,r,r*0.76,4,C.bark);else{jSeg(P,p,m,r,r*0.88,4,C.bark);jSeg(P,m,b,r*0.93,r*0.76,4,C.bark);} /* v11.335: the middle copy's fork one segment */jRing(P,b,d,r*0.78,5,o.ring,WOOD_J.ring[1],C.node);
  if(L>2.2)for(let s=0;s<(L>4?2:1);s++){const f=rg()*TAU,q=p.clone().add(d.clone().multiplyScalar(L*(0.35+0.3*rg()))),c=d.clone().multiplyScalar(0.5).add(u.clone().multiplyScalar(Math.cos(f))).add(v.clone().multiplyScalar(Math.sin(f)));c.y=Math.max(c.y,0)+0.5;c.normalize();
    const e=q.clone().add(c.multiplyScalar(L*0.28)),lc=wShade(0.92+(rg()-0.5)*0.1,rg),ph=rg()*TAU;jSeg(P,q,e,r*0.3,r*0.18,3,C.bark);for(let i=0;i<3;i++)plateAt(P,e,ph+i/3*TAU,-0.1,R*0.55,lc,rg,WOOD_J.plate);} // a shoot off a long limb
  const n=o.nf[lev===2?0:1],ph=rg()*TAU;
  for(let i=0;i<n;i++){const f=ph+i/n*TAU+(rg()-0.5)*0.4,s=o.a+(rg()-0.5)*0.15,c=d.clone().multiplyScalar(Math.cos(s)).add(u.clone().multiplyScalar(Math.cos(f)*Math.sin(s))).add(v.clone().multiplyScalar(Math.sin(f)*Math.sin(s)));c.y=Math.max(c.y+o.up,0.17);c.normalize();
    jFork(P,b,c,L*(0.72+rg()*0.12),r*0.68,lev-1,R,rg,C,o);}}
function candelabraB(rg,k){const o=CAND_K[k],P=[],C=woodCols(),H=WOOD.H*o.h,r0=o.rk*H;
  const N=axis(P,{segs:3,len:H*o.h0,r0:r0,r1:r0*0.8,wander:0.022,lean:0.05,sides:6,rib:true,open:true,col:C.bark},rg);
  for(let i=1;i<N.length-1;i++)jRing(P,N[i],N[i].d,N[i].r,6,o.ring,WOOD_J.ring[1],C.node);
  P.push(part(G.cyl(r0,r0*1.35,Math.min(2,H*0.06),6,true),0,Math.min(1,H*0.03),0,C.bark));
  const top=N[N.length-1],ph=rg()*TAU,R=1.2+0.06*H;
  for(let i=0;i<o.n;i++)jFork(P,V3(top.x,top.y,top.z),jDir(ph+i/o.n*TAU+(rg()-0.5)*0.3,lerp(o.el[0],o.el[1],rg())),H*o.L1*(0.9+rg()*0.2),top.r*0.85,2,R,rg,C,o);
  return {P:P,col:[{a:[0,0,0],b:[top.x,top.y,top.z],r:r0*1.05}]};}
// the colonnade: limbs out level, and from their nodes roots down that thicken into trunks (Earth's banyan; the jointed line roots at its nodes, as Earth's
// horsetails do), so the crown stands on its own columns and spreads for centuries with no lever to hold. The person (8 Dec 2026): "it should be bigger
// and capable of getting quite huge. The roots could indeed wander more." k by the ground's age under it (woodSites): 0 young (one tier of limbs, the outer
// roots still hanging), 1 grown (two tiers), 2 old (two tiers, wider, its roots trunks to the tips). R its limbs' reach from the trunk (m, at WOOD.H); the
// site scales it to its own. Every root leans and kinks at every joint, and runs WOOD_J.sink under the trunk's foot into the ground.
const COL_LAT={R:2,up:0.7,min:1.5,step:3.8,pR:[1.8,0.06]}; // v11.298.1, the colonnade's laterals (colonnadeB): R m a plate's reach, short of the gap's middle; up the upper tier's share; min m the shortest lateral grown; step m between its shoots; pR a shoot's plate, m + a share of the height (to v11.298 1.2 + 0.04: 2.1 m at 22 m, now 3.1) (the person, 8 Dec 2026: "too few leaves" — from overhead the leaves covered 15–19% of the crown's disc, the pagodas' 29–41%)
const COL_K=[{R:16,tiers:[[0.5,1]],nb:5,segs:3},{R:24,tiers:[[0.46,1],[0.62,0.72]],nb:5,segs:4},{R:34,tiers:[[0.44,1],[0.6,0.74]],nb:6,segs:5}];
function colonnadeB(rg,k){const o=COL_K[k],P=[],col=[],C=woodCols(),H=WOOD.H,r0=0.05*H,g=-WOOD_J.sink;
  const N=axis(P,{segs:Math.max(4,Math.round(H/3)),len:H,r0:r0,r1:r0*0.28,wander:0.022,lean:0.05,sides:6,rib:true,open:true,col:C.bark},rg);
  for(let i=1;i<N.length-1;i++)jRing(P,N[i],N[i].d,N[i].r,6,WOOD_J.ring[0],WOOD_J.ring[1],C.node);
  P.push(part(G.cyl(r0,r0*1.35,Math.min(2,H*0.06),6,true),0,Math.min(1,H*0.03),0,C.bark));col.push({a:[0,0,0],b:[0,H*0.5,0],r:r0*1.1});
  let tk=0;
  for(const [tt,sk] of o.tiers){const ph=rg()*TAU+tk*0.6,A=N[Math.round(tt*(N.length-1))];
    for(let i=0;i<o.nb;i++){const yaw=ph+i/o.nb*TAU+(rg()-0.5)*0.2,Ls=o.R*sk*(0.85+rg()*0.3),rr=Math.max(0.12,A.r*0.62);let p=V3(A.x,A.y,A.z),el=0.16;
      for(let s=0;s<o.segs;s++){const d=jDir(yaw+(rg()-0.5)*0.12,el),q=p.clone().add(d.clone().multiplyScalar(Ls/o.segs)),r=rr*(1-0.55*s/o.segs),u=(s+1)/o.segs;el-=0.07;
        jSeg(P,p,q,r,r*0.86,4,C.bark);jRing(P,q,d,r*0.86,4,WOOD_J.ring[0],WOOD_J.ring[1],C.node);
        for(let c=0;c<2;c++)jLimb(P,q,yaw+(c?1:-1)*(0.6+rg()*0.6),H*(0.13+0.05*rg()),0.75+rg()*0.3,r*0.45,0.55,0.6+0.4*u,rg,C,{fan:4,R:COL_LAT.pR[0]+COL_LAT.pR[1]*H}); // two upturned shoots at every node, the grove's (v11.297): the crown's dome — one every other node left a spider of bare limbs from above
        const Ll=(Math.PI*Math.hypot(q.x,q.z)/o.nb-COL_LAT.R)*(tk?COL_LAT.up:1); // v11.298.1: a lateral each side, half the gap to the next limb at this radius less a plate (the upper tier's shorter: the lower's limbs run under its gaps)
        if(Ll>COL_LAT.min)for(let c=0;c<2;c++){const ly=yaw+(c?1:-1)*(1.15+rg()*0.35),n=Math.ceil(Ll/COL_LAT.step);let a=q,lr=r*0.5,el=0.1+rg()*0.08;
          for(let m=0;m<n;m++){const b=a.clone().add(jDir(ly+(rg()-0.5)*0.25,el).multiplyScalar(Ll/n));jSeg(P,a,b,lr,lr*0.78,3,C.bark);lr*=0.78;el-=0.05;
            jLimb(P,b,ly+(m%2?1:-1)*(0.4+rg()*0.5),H*(0.09+0.05*rg()),0.8+rg()*0.3,Math.max(0.04,lr*0.7),0.5,0.6+0.4*u,rg,C,{fan:4,R:COL_LAT.pR[0]+COL_LAT.pR[1]*H});a=b;}} // a shoot at each of its stations, to either side in turn (the person, 8 Dec 2026: long arms look odd "without lots of branches to cover it")
        const full=s<o.segs-1||k===2,age=1-s/o.segs,Rr=(full?0.07+0.3*age*age*(tk?0.6:1)*(k===2?1.25:1):0.035)*(H/20),drop=full?q.y-g:(q.y-g)*(0.3+rg()*0.35),lx=(rg()-0.5)*0.5,lz=(rg()-0.5)*0.5; // the oldest root, nearest the trunk, thickest — a trunk of its own; the outermost still hanging (but an old tree's)
        let a=q.clone();for(let j=1;j<=3;j++){const b=V3(q.x+lx*drop*j/3+(rg()-0.5)*1.2,q.y-drop*j/3,q.z+lz*drop*j/3+(rg()-0.5)*1.2);jSeg(P,a,b,Rr*(0.6+0.4*(j-1)/3),Rr*(0.6+0.4*j/3),4,C.bark);if(Rr>0.1&&j<3)jRing(P,b,b.clone().sub(a).normalize(),Rr*(0.6+0.4*j/3),4,WOOD_J.ring[0],WOOD_J.ring[1],C.node);a=b;} // the root's lean (lx, lz: a share of its drop) and its kinks (1.2 m at each joint)
        if(full&&Rr>0.14){const t=(0.35-q.y)/(a.y-q.y);P.push(part(G.cyl(Rr,Rr*1.7,0.9,5,true),q.x+(a.x-q.x)*t,0.35,q.z+(a.z-q.z)*t,C.bark));if(Rr>0.2)col.push({a:[q.x+(a.x-q.x)*t,0,q.z+(a.z-q.z)*t],b:[q.x+(a.x-q.x)*0.5,q.y*0.5,q.z+(a.z-q.z)*0.5],r:Rr*1.1});} // a column's foot where it meets the ground at the trunk's level
        p=q;}}
    tk++;}
  const t1=o.tiers[o.tiers.length-1][0];for(let i=1;i<N.length-1;i++)if(N[i].t>t1+0.05)for(let b=0;b<3;b++)jLimb(P,V3(N[i].x,N[i].y,N[i].z),i*2.1+b/3*TAU+rg()*0.6,H*(0.16+0.06*rg()),0.45+rg()*0.25,N[i].r*0.5,0.4,1,rg,C,{fan:4,R:COL_LAT.pR[0]+COL_LAT.pR[1]*H}); // v11.298.1: the dome over the trunk, three shoots at each node between the last tier and the top (from under it the sky showed straight up)
  const top=N[N.length-1];for(let i=0;i<7;i++)jLimb(P,V3(top.x,top.y,top.z),i/7*TAU+rg(),H*0.2,0.35,top.r*0.6,0.3,1,rg,C,{fan:5,R:1.4+0.05*H});for(let i=0;i<5;i++)plateAt(P,V3(top.x,top.y+0.3,top.z),i/5*TAU+rg(),0.08,COL_LAT.pR[0]+COL_LAT.pR[1]*H,wShade(1.08,rg),rg,WOOD_J.plate); // v11.298.1: the leader's own shelf, as the pagoda's (the crown's middle was open from overhead)
  return {P:P,col:col};}
// ---------- the wet forest's strata in the world (v11.304; LAND.md decided 14, "The wet forest's strata") ----------
// The trial's chosen forms (v11.301, src/grove.js strata(): 830k triangles round the player) at game weight, each where its physics puts it: the trunked
// fan under the wet roof (FLORA `fantree`), the pale emergent a fourth form of the wood's stream (WOOD_FORMS, world.js woodForm), and what rides the pagodas
// (chunks.js woodRiders): the coat, thick in the cloud band, with the fronds' nests in it, and one climber or none. The rosette tree is held out (decided
// 14: its line's ground is the cliffs, build order 7). Shared: a strip of one face (the sway materials draw both; grove.js's strips wind both for MATBIG),
// a leaf along it, a colour shaded, and a pagoda read as a host (its trunk and limbs, for what rides on it).
function cShade(c,k,rg){const j=1+(rg()-0.5)*0.08;return [c[0]*k*j,c[1]*k*j,c[2]*k*j];}
function stripG(P,C,W,col){const A=[];for(let i=0;i<C.length-1;i++){const a=C[i].clone().sub(W[i]),b=C[i].clone().add(W[i]),c=C[i+1].clone().sub(W[i+1]),d=C[i+1].clone().add(W[i+1]);A.push(a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z,a.x,a.y,a.z,d.x,d.y,d.z,c.x,c.y,c.z);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));P.push(part(g,0,0,0,col));}
// a leaf from p, turned yaw, leaving a0 above level and bending down by droop over its length L; w its half-width at its widest (0.4 of the way), pointed;
// edge: turned on its edge (a leaf hung edge-on to the sun), else flat. Where it ends
function leafG(P,p,yaw,a0,droop,L,w,col,segs,edge){if(JMID.on&&(JMID.n++)%JMID.leaf)return p; /* v11.335: the middle copy's, every other leaf (its arguments drawn as ever) */const C=[],W=[],cy=Math.cos(yaw),sy=Math.sin(yaw);let x=0,y=0,a=a0;
  for(let k=0;k<=segs;k++){const t=k/segs,ww=w*(t<0.4?lerp(0.35,1,t/0.4):Math.sqrt(Math.max(0,(1-t)/0.6)));C.push(V3(p.x+cy*x,p.y+y,p.z-sy*x));
    W.push(edge?V3(-Math.sin(a)*cy,Math.cos(a),Math.sin(a)*sy).multiplyScalar(ww):V3(sy,0,cy).multiplyScalar(ww));x+=Math.cos(a)*L/segs;y+=Math.sin(a)*L/segs;a-=droop/segs;}
  stripG(P,C,W,col);return C[segs];}
// a part as a member: its foot and its top on its axis (the extremes of its own y, placed by its transform and m) and its radius at each
function segOf(p,m){const A=p.g.attributes.position.array;let y0=1e9,y1=-1e9;for(let i=1;i<A.length;i+=3){if(A[i]<y0)y0=A[i];if(A[i]>y1)y1=A[i];}
  let r0=0,r1=0;for(let i=0;i<A.length;i+=3){const r=Math.hypot(A[i],A[i+2]);if(A[i+1]<y0+1e-4&&r>r0)r0=r;if(A[i+1]>y1-1e-4&&r>r1)r1=r;}
  const a=V3(0,y0,0).applyMatrix4(p.m),b=V3(0,y1,0).applyMatrix4(p.m);let k=1;if(m){a.applyMatrix4(m);b.applyMatrix4(m);const e=m.elements;k=len3(e[0],e[1],e[2]);}
  return {a:a,b:b,r0:r0*k,r1:r1*k};}
// a pagoda of the wood's (pagodaB, variant v) as its pool draws it, placed by m (as built without): its trunk from the foot up [{p, r}] and its limbs'
// bark members [{a, b, r0, r1}]; S the trunk's own members, F the swollen first joint's (the foot's flare). The trunk is the axis's run of bark parts that
// begins the list (pagodaB grows it first). v11.304: from grove.js (gvTreeOf)
function pagodaHost(v,m){const P=pagodaB(mulberry(hashStr('platewood')+v*7919),v).P,BK=woodCols().bark,bark=p=>p.c[0]===BK[0]&&p.c[1]===BK[1]&&p.c[2]===BK[2];
  const T=[],B=[],S=[];let i=0,F=null;for(;i<P.length&&bark(P[i]);i++){const s=segOf(P[i],m);S.push(s);if(!T.length)T.push({p:s.a,r:s.r0});T.push({p:s.b,r:s.r1});}
  for(;i<P.length;i++)if(bark(P[i])){const s=segOf(P[i],m);if(s.b.y-s.a.y<s.a.distanceTo(s.b)*0.9)B.push(s);else if(!F&&s.r0>s.r1&&s.a.y-S[0].a.y<0.5)F=s;} // the limbs (the foot's flare and the shed stubs' are steep or short: left out)
  for(const p of P)p.g.dispose();return {T:T,B:B,S:S,F:F};}
// a host's trunk T read at l metres along it (Lc: the lengths to each point): the point, its radius, its direction
function alongT(T,Lc,l){let i=0;while(i<T.length-2&&Lc[i+1]<l)i++;const u=clamp((l-Lc[i])/Math.max(1e-6,Lc[i+1]-Lc[i]),0,1);return {p:T[i].p.clone().lerp(T[i+1].p,u),r:lerp(T[i].r,T[i+1].r,u),d:T[i+1].p.clone().sub(T[i].p).normalize()};}
function trunkLens(T){const L=[0];for(let i=1;i<T.length;i++)L.push(L[i-1]+T[i].p.distanceTo(T[i-1].p));return L;}
// The trunked fan (the fronds line: a spore plant has no cambium, so no wood to thicken a stem with — it stands on one stem sheathed in a mantle of its
// own roots, thickest at the foot, a shuttlecock of the line's fans at the top and last year's hung dead below; Earth's tree ferns, twice). One stem
// (decided 14: the forks struck). k 3.5, 5.5 and 7.5 m, every variant the same count (a pulled species draws each at its heaviest's): a five-sided stem
// in four, the stubs of old stalks, eight open fans of nine ribs and two still folded, four dead in the skirt. Under its zone's tint (LANDC.fantree): the
// open fan 1, the rest its shades. ~300 triangles (the trial's 1,500–2,000)
const FANT={h:[3.5,5.5,7.5],per:200,mantle:[0.82,0.45,0.82],stub:[1.15,0.66,1.12],stalk:[1.03,0.86,1.06],young:[1.42,1.27,1.18],dead:[1.36,0.77,1.2],
  open:{span:2.6,ribs:9,droop:0.45,pleat:0.08,lob:0.62},fold:{span:0.5,ribs:5,droop:0.04,pleat:0.12,lob:0.85},skirt:{span:1.2,ribs:7,droop:0.2,pleat:0.06,lob:0.5}}; // per: tries a cell at full tolerance (~45 a hectare where the envelope is whole)
function fanTreeB(rg,k){const P=[],F=FANT,H=F.h[k],S=0.75+0.07*H,r0=0.15+0.012*H,r1=0.09+0.006*H,n=4,dd=V3((rg()-0.5)*0.12,1,(rg()-0.5)*0.12).normalize();let a=V3(0,0,0);
  for(let i=1;i<=n;i++){dd.x+=(rg()-0.5)*0.08;dd.z+=(rg()-0.5)*0.08;dd.normalize();const b=a.clone().add(dd.clone().multiplyScalar(H/n));jSeg(P,a,b,lerp(r0,r1,(i-1)/n),lerp(r0,r1,i/n),5,cShade(F.mantle,0.9+rg()*0.2,rg));a=b;}
  for(let i=0;i<5;i++){const q=V3(0,0,0).lerp(a,0.6+0.38*i/5);jSeg(P,q,q.clone().add(jDir(i*2.39996+rg(),0.3).multiplyScalar(r1*1.6+0.08)),r1*0.32,r1*0.2,3,F.stub);} // old stalks' bases above the mantle
  const T=a,ph=rg()*TAU;
  for(let i=0;i<10;i++){const young=i<2,yaw=ph+i*2.39996+(rg()-0.5)*0.3,el=young?1.4:lerp(0.5,1.05,rg()),L=S*(young?0.9:1.4+rg()*0.6),e=T.clone().add(jDir(yaw,el).multiplyScalar(L*0.5)).add(jDir(yaw,el-(young?0.05:0.45)).multiplyScalar(L*0.5));
    jSeg(P,T,e,0.035*S,0.018*S,3,F.stalk);
    if(young)plateAt(P,e,yaw,1.3,0.45*S,F.young,rg,F.fold); // still folded
    else plateAt(P,e,yaw,lerp(-0.2,0.2,rg()),(0.95+rg()*0.4)*S,cShade([1,1,1],0.85+rg()*0.3,rg),rg,F.open);}
  for(let i=0;i<4;i++){const yaw=ph+1.2+i/4*TAU+(rg()-0.5)*0.6,b=T.clone().add(V3(0,-0.15,0)),e=b.clone().add(jDir(yaw,-1.25+(rg()-0.5)*0.3).multiplyScalar(S*(0.7+rg()*0.4)));
    jSeg(P,b,e,0.025*S,0.015*S,3,F.dead);plateAt(P,e,yaw,-1.35+(rg()-0.5)*0.2,0.8*S,cShade(F.dead,0.85+rg()*0.25,rg),rg,F.skirt);} // the skirt
  P.push(part(G.cyl(r0,r0*2.1,0.8,6,true),0,0.38,0,F.mantle)); // the mantle's foot
  for(let i=0;i<4;i++){const o=jDir(ph+i/4*TAU+rg()*0.8,0);jSeg(P,o.clone().multiplyScalar(r0*0.9).add(V3(0,0.5+rg()*0.6,0)),o.clone().multiplyScalar(r0+0.3+rg()*0.25).add(V3(0,-0.1,0)),0.035,0.025,3,F.mantle);} // roots down from it
  return {P:P,col:[{a:[0,0,0],b:[T.x*0.9,T.y*0.9,T.z*0.9],r:r0}]};}
// What rides the pagodas (LAND.md decided 14; chunks.js woodRiders places them): each built on its host variant's own trunk and limbs (pagodaHost), so the
// pool draws it on the tree's own matrix — the coat's variant k rides the pagoda's k. top: how far up a climber goes (the crown's first tier, pagodaB's
// t0); coat: the rain index over which a pagoda is coated [none, all] (Earth's wet forests: every trunk carries epiphytes); thick: the cloud band's
// share over which its coat is the thick one [none, all]; th: the coat's thickness, the wet forest's and the cloud band's (Earth's montane cloud forests
// carry the most moss of any forest), and moss the skin's at 0 and 1 of it (coatB): e its thickness (m) [wet, cloud], cov the share of a face covered at
// the foot, reach the share of the way to the crown where none is, foot the ring's height on the flare; j: the root-climber's chance [most, over the rain index lo … hi], more in shade (the cover) and the cloud band — a
// spore plant, its sperm swims, so the wettest, shadiest trunks; r: the rosette climber's [most, lo, hi], more at gaps (the cover open, a young tree:
// woodForm's k 0) and less in the cloud band — a seed plant whose rosettes want light; wet: where both could, the wetness decides — the rosette climber's
// chance cut by wet[2] over the rain index wet[0] … wet[1], the root-climber's ground. The hash picks one or none
const RIDE={top:[0.55,0.5,0.5],coat:[0.6,0.88],thick:[0.25,0.6],th:[0.6,1],moss:{e:[0.015,0.05],cov:1.15,reach:[0.3,0.85],foot:[0.45,1]},j:[0.16,0.72,0.95],r:[0.12,0.5,0.75],wet:[0.85,1,0.6],salt:9101,
  mat:[1,1,1],matB:[1.28,0.97,1.14],matT:[1.38,1.26,1.36],beard:[1.72,1.44,2.36],litter:[1.03,0.65,1.0],nest:[1.14,1.29,1.21],nestY:[1.62,1.65,1.43], // the coat's, under LANDC.coat's tint (its mat 1)
  jstem:[1.17,1,1.59],rstem:[1.9,1.03,1.54],rleafO:[1.85,1.25,1.23],cone:[2.1,1.16,1.6], // the climbers', under LANDC.climbj's and climbr's
  plate:{span:1.6,ribs:4,droop:0.35,pleat:0.03,lob:0.85},nfan:{span:0.55,ribs:5,droop:0.35,pleat:0.04,lob:0.95}};
// a moss sleeve on a member's bark: the faces F [[face, y0, y1], …] (y as shares of its length L from its foot) of a frustum of s sides as G.cyl makes it (rb at
// the foot, rt at the top, its first face from the angle 0), set out from it by f of the radius and e metres — the bark's own faces moved out, so it lies on them
function mossG(rb,rt,L,s,F,f,e){const A=[],dt=TAU/s;
  for(const q of F){const t0=q[0]*dt,t1=t0+dt,r0=lerp(rb,rt,q[1])*f+e,r1=lerp(rb,rt,q[2])*f+e,y0=(q[1]-0.5)*L,y1=(q[2]-0.5)*L,s0=Math.sin(t0),c0=Math.cos(t0),s1=Math.sin(t1),c1=Math.cos(t1);
    A.push(r0*s0,y0,r0*c0,r0*s1,y0,r0*c1,r1*s1,y1,r1*c1,r0*s0,y0,r0*c0,r1*s1,y1,r1*c1,r1*s0,y1,r1*c0);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));return g;}
// the coat (the mats line on a host — no tubes, it lives on the water it catches from the air): a skin on the bark, the trunk's own faces moved out by its
// thickness (RIDE.moss: e metres, the wet forest's to the cloud band's) and torn at its edges, one shade a patch. All round (a tree that turns with its
// instance cannot keep a rain side, and in a wet forest the drip and the stemflow wet every face); a ring at the foot, where the stemflow gathers, then
// patches thinning up the bole to the crown (cov: the share of a face covered at the foot, falling to none at reach of the way to the crown — the cloud
// band's higher: Earth's montane cloud forests carry the most moss of any forest, to the crowns); on the limbs' upper faces, where rain stands and the bark
// is oldest (the inner members; every member under the thick coat); beards hung from them; now and then a nest (the fronds line on a branch: an epiphyte
// has no soil, so it makes one — its fans held up in a basket catch the falling litter, which rots in it; Earth's bird's-nest fern). th its thickness.
// v11.304: the trial's cushions read as gems on the bark (the first shots), so the skin
function coatB(rg,k,th){const P=[],H=pagodaHost(k),S=H.S,Fl=H.F,R=RIDE,M=R.moss,e=lerp(M.e[0],M.e[1],th),s=geoLk(5,3),mc=()=>cShade(rg()<0.45?R.mat:rg()<0.7?R.matB:R.matT,0.85+rg()*0.3,rg);
  const fj=j=>Math.floor(j*s/5),one=j=>s===5||j===0||fj(j)!==fj(j-1); // the light copy's trunk has fewer faces: one patch a face there
  const cov=u=>Math.min(1,M.cov*th)*(1-smooth(-0.1,lerp(M.reach[0],M.reach[1],th),u)),NB=3,n=S.length,top=R.top[k],q=new THREE.Quaternion(),Y=V3(0,1,0);
  for(let j=0;j<5;j++){const y1=lerp(M.foot[0],M.foot[1],th)*(0.6+0.4*rg()),c=mc();if(Fl&&one(j))P.push(part(mossG(Fl.r0,Fl.r1,Fl.b.y-Fl.a.y,s,[[fj(j),0,y1]],1.02,e),(Fl.a.x+Fl.b.x)/2,(Fl.a.y+Fl.b.y)/2,(Fl.a.z+Fl.b.z)/2,c));} // the ring at the foot, on the flare
  const fy=Fl?Fl.b.y:0,band=g=>{const i=Math.floor(g/NB),sg=S[i];return {i:i,b:g-i*NB,u:(g+0.5)/NB/n,low:sg.a.y+(sg.b.y-sg.a.y)*(g-i*NB+1)/NB<fy};};
  for(let j=0;j<5;j++){let g=0;const G0=Math.floor(top*n*NB);
    while(g<G0){const B0=band(g);if(B0.low||!(rg()<cov(B0.u))){g++;continue;}let g1=g;while(g1+1<G0&&rg()<cov(band(g1+1).u))g1++; // a run of covered bands up face j
      const c=mc(),ys=rg()*0.55,ye=1-rg()*0.55;
      for(let i=Math.floor(g/NB);i<=Math.floor(g1/NB);i++){const sg=S[i],y0=i===Math.floor(g/NB)?(g-i*NB+ys)/NB:0,y1=i===Math.floor(g1/NB)?(g1-i*NB+ye)/NB:1,L=sg.a.distanceTo(sg.b); // split at the joints
        if(one(j))P.push(part(mossG(sg.r0,sg.r1,L,s,[[fj(j),0.0192+0.9615*y0,0.0192+0.9615*y1]],1.02,e),(sg.a.x+sg.b.x)/2,(sg.a.y+sg.b.y)/2,(sg.a.z+sg.b.z)/2,c,{dir:sg.b.clone().sub(sg.a)}));} // the member's own length, without its overlap
      g=g1+2;}}
  for(const sb of H.B){const inner=Math.hypot(sb.a.x,sb.a.z)<=1.2;if(!inner&&th<0.9)continue;const v=sb.b.clone().sub(sb.a),L=v.length(),d=v.clone().multiplyScalar(1/L),r=(sb.r0+sb.r1)/2;if(r<0.03)continue;
    q.setFromUnitVectors(Y,d);
    for(let j=0;j<3;j++){const tc=(j+0.5)*TAU/3,up=V3(Math.sin(tc),0,Math.cos(tc)).applyQuaternion(q).y,y0=0.03+rg()*0.3,y1=Math.min(0.97,y0+(0.25+0.6*rg())*(0.4+0.6*th)),c=mc(); // its upper faces, from near the joint out
      if(up>0.15)P.push(part(mossG(sb.r0,sb.r1,L,3,[[j,y0,y1]],1.02,e*0.7),(sb.a.x+sb.b.x)/2,(sb.a.y+sb.b.y)/2,(sb.a.z+sb.b.z)/2,c,{dir:d}));}
    if(!inner)continue;
    if(rg()<0.7*th)for(let i=0,nb=2+Math.floor(rg()*2);i<nb;i++){const p=sb.a.clone().add(v.clone().multiplyScalar(0.2+0.75*rg())),h=0.4+rg()*2*th,C=[],W=[],yw=rg()*TAU,wv=V3(Math.cos(yw),0,Math.sin(yw)).multiplyScalar(0.05+rg()*0.04);
      for(let jj=0;jj<=3;jj++){C.push(p.clone().add(V3((rg()-0.5)*0.06,-h*jj/3-r*0.6,(rg()-0.5)*0.06)));W.push(wv.clone().multiplyScalar(1-0.6*jj/3));}stripG(P,C,W,cShade(R.beard,0.85+rg()*0.3,rg));} // a beard
    if(r>0.09&&rg()<0.12*th){const p=sb.a.clone().add(d.clone().multiplyScalar(Math.min(0.6,L*0.3))).add(V3(0,r*0.8,0)),S2=0.9+rg()*0.5,ph=rg()*TAU;P.push(part(G.sph(0.22*S2,5,3),p.x,p.y+0.05*S2,p.z,R.litter,{s:[1,0.6,1]})); // a nest: its litter mound
      for(let i=0;i<7;i++){const yaw=ph+i/7*TAU+(rg()-0.5)*0.3;plateAt(P,p.clone().add(jDir(yaw,0).multiplyScalar(0.12*S2)),yaw,0.75+rg()*0.45,(0.55+rg()*0.3)*S2,cShade(i%3?R.nest:R.nestY,0.9+rg()*0.25,rg),rg,R.nfan);}}}
  return {P:P};}
// the root-climber (the jointed line's: it roots at its nodes, as the colonnade does from its limbs, but into a host's bark): two jointed strands
// spiralling up the trunk to the crown's first tier, a node every half metre with a half-whorl of small plates out from it, and strings hung from the top
function climbJB(rg,k){const P=[],T=pagodaHost(k).T,Lc=trunkLens(T),R=RIDE,LT=Lc[Lc.length-1]*R.top[k],pitch=4+rg()*3;
  for(let st=0;st<2;st++){const ph0=rg()*TAU;let prev=null;
    for(let l=0.25+st*0.7;l<=LT*(st?0.8:1);l+=0.5){const A=alongT(T,Lc,l),[u,v]=jPerp(A.d),th=ph0+TAU*l/pitch,o=u.clone().multiplyScalar(Math.cos(th)).add(v.clone().multiplyScalar(Math.sin(th))),q=A.p.clone().add(o.clone().multiplyScalar(A.r*1.06+0.04));
      if(prev)jSeg(P,prev,q,0.04,0.037,3,R.jstem);
      const yaw=Math.atan2(-o.z,o.x);for(let w=0;w<3;w++)plateAt(P,q,yaw+(w-1)*0.8+(rg()-0.5)*0.3,0.15+(rg()-0.5)*0.35,0.28+rg()*0.14,cShade([1,1,1],0.8+rg()*0.35,rg),rg,R.plate); // a half-whorl out from the bark
      prev=q;}
    if(prev)for(let s=0;s<2;s++){let a=prev;const yaw=rg()*TAU,L2=1.5+rg()*2.5;
      for(let j=1;j<=4;j++){const b=j<=1?a.clone().add(jDir(yaw,0.1).multiplyScalar(0.6)):a.clone().add(V3((rg()-0.5)*0.12,-L2/3,(rg()-0.5)*0.12));jSeg(P,a,b,0.03,0.026,3,R.jstem);
        for(let w=0;w<2;w++)plateAt(P,b,rg()*TAU,-0.3,0.22+rg()*0.1,cShade([1,1,1],0.8+rg()*0.35,rg),rg,R.plate);a=b;}}} // strings hung from the first tier
  return {P:P};}
// the rosette climber (the rosettes line's: a stem that climbs by roots clasped round its host; Earth's climbing screw-pine, one of Hawaii's few native
// climbers): a steeper spiral, a ring of roots every third step, a rosette of straps every third, some with a small cone in their hearts (no flowers:
// LANDLIFE), and at the top a spray of branches into the light
function climbRB(rg,k){const P=[],T=pagodaHost(k).T,Lc=trunkLens(T),R=RIDE,LT=Lc[Lc.length-1]*R.top[k],ph0=rg()*TAU,pitch=2.5+rg()*1.5;let prev=null,s=0;
  const ros=(p,n,S)=>{const ph=rg()*TAU;for(let i=0;i<n;i++){const u=i/(n-1);leafG(P,p,ph+i*2.39996,lerp(-0.3,1.2,u),lerp(1.2,0.4,u),S*(0.55+rg()*0.2),0.05*S,cShade(u<0.3?R.rleafO:[1,1,1],0.9+rg()*0.25,rg),2,false);}
    if(rg()<0.35){const d=jDir(rg()*TAU,1.2);P.push(part(G.cyl(0.035*S,0.045*S,0.15*S,4),p.x+d.x*0.08,p.y+0.08*S,p.z+d.z*0.08,R.cone,{dir:d}));}}; // a cone in the heart
  for(let l=0.3;l<=LT;l+=0.4,s++){const A=alongT(T,Lc,l),[u,v]=jPerp(A.d),th=ph0+TAU*l/pitch,o=u.clone().multiplyScalar(Math.cos(th)).add(v.clone().multiplyScalar(Math.sin(th))),q=A.p.clone().add(o.clone().multiplyScalar(A.r*1.08+0.04));
    if(prev)jSeg(P,prev,q,0.045,0.042,3,R.rstem);
    if(s%3===1)P.push(part(G.cyl(A.r*1.1+0.04,A.r*1.1+0.04,0.05,6,true),A.p.x,A.p.y,A.p.z,R.rstem,{dir:A.d})); // clasping roots
    if(s%3===0){const e=q.clone().add(o.clone().multiplyScalar(0.3+rg()*0.3)).add(V3(0,0.25,0));jSeg(P,q,e,0.035,0.028,3,R.rstem);ros(e,8,1.35);}
    prev=q;}
  if(prev)for(let b=0;b<3;b++){const e=prev.clone().add(jDir(rg()*TAU,0.35).multiplyScalar(0.8+rg()*0.8));jSeg(P,prev,e,0.04,0.03,3,R.rstem);ros(e,10,1.5);}
  return {P:P};}
// The pale emergent (the fixers, LAND.md: a seed line with nitrogen fixed by partners in its roots, so it wins on ground too young to hold nitrogen): it
// rises through the jointed roof into full sun and wind; its bark pale (a trunk in the sun); buttresses at the foot (a 30 m lever on wet, shallow
// ground); a clear bole, then a few great limbs forking in threes; its leaves flattened stalks hung edge-on (a crown in full sun turns its leaves' edges
// to it: less heat taken, less water lost; Earth's acacias), grey-green and lit through; a few small woody cones (v11.303: no pods). The wood's fourth
// form (world.js woodForm: the emergent's place where the ground is young), under the tree's leaf tint as the others (WOOD_C.leaf: its colours over it).
// k 0 the parasol (limbs out wide and low, a flat crown: the wind's, on spurs and ridges), 1 the billowed (steeper limbs, the leaves in clouds: the
// sheltered gulches'), 2 the young one still racing up (1.12 of the roof, three limbs). h its height over WOOD.H (the cell scales it with the canopy, so
// 1.45 is ~32 m over a 22 m roof; the trial's 1.45–1.6), hb the bole's share, nl the great limbs, el their rise [lo, hi] (rad), L their length over the
// height, a the forks' angle off the parent, lift the forks' least rise (and whether they are lifted 0.1 first), nf the leaves at each tip, ys and yb
// their spread up and its centre (a flat spray or a cloud). The trial's 40–66k triangles, these 1.5–2.8k
const FIXC={pale:[2.09,1.63,2.75],paleD:[1.66,1.33,2.37],sickle:[1.29,1.21,1.4],sickleY:[1.6,1.31,1.5],cone:[1.42,1.0,1.5]}; // ST_C's pale, sickle and woody cone over WOOD_C.leaf
const FIX_K=[{h:1.45,hb:0.58,nl:4,el:[0.55,0.75],L:0.24,a:0.6,lift:0.12,up:false,nf:10,ys:0.8,yb:0.15},{h:1.45,hb:0.58,nl:5,el:[0.8,1.05],L:0.2,a:0.5,lift:0.25,up:true,nf:9,ys:1.8,yb:0.3},{h:1.12,hb:0.6,nl:3,el:[0.75,0.95],L:0.18,a:0.5,lift:0.25,up:true,nf:9,ys:1.4,yb:0.3}];
function fixerB(rg,k){const o=FIX_K[k],P=[],C=FIXC,H=WOOD.H*o.h,r0=0.02*H,hb=H*o.hb,tips=[],sp=H/30;
  const N=axis(P,{segs:4,len:hb,r0:r0,r1:r0*0.72,wander:0.03,lean:0.06,sides:6,open:true,col:C.pale},rg);
  const ph=rg()*TAU;for(let i=0;i<5;i++){const d=jDir(ph+i/5*TAU+(rg()-0.5)*0.4,0),R=r0*(2.4+rg()*1.2),hB=r0*(3+rg()*2),Cs=[],W=[];
    for(let j=0;j<=3;j++){const t=j/3,y=hB*(1-t)*(1-t);Cs.push(d.clone().multiplyScalar(lerp(r0*0.8,R,t)).add(V3(0,y/2,0)));W.push(V3(0,y/2+0.03,0));}stripG(P,Cs,W,cShade(C.pale,0.92,rg));} // the buttresses
  const limb=(p,d,L,r,lev)=>{const b=p.clone().add(d.clone().multiplyScalar(L));
    if(lev===2){const m=p.clone().lerp(b,0.5).add(V3(0,L*0.04,0));jSeg(P,p,m,r,r*0.85,5,C.pale);jSeg(P,m,b,r*0.85,r*0.7,5,C.pale);}else jSeg(P,p,b,r,r*0.7,lev?4:3,C.pale);
    if(lev===0){tips.push(b);return;}if(lev===1)tips.push(p.clone().lerp(b,0.6));const [u,v]=jPerp(d),f0=rg()*TAU;
    for(let i=0;i<3;i++){const f=f0+i/3*TAU,c=d.clone().multiplyScalar(Math.cos(o.a)).add(u.clone().multiplyScalar(Math.cos(f)*Math.sin(o.a))).add(v.clone().multiplyScalar(Math.sin(f)*Math.sin(o.a)));c.y=Math.max(o.up?c.y+0.1:c.y,o.lift);c.normalize();limb(b,c,L*0.68,r*0.65,lev-1);}};
  const top=N[N.length-1],T0=V3(top.x,top.y,top.z);for(let i=0;i<o.nl;i++)limb(T0,jDir(ph+i/o.nl*TAU+(rg()-0.5)*0.4,lerp(o.el[0],o.el[1],rg())),H*o.L,top.r*0.75,2);
  let nc=0;for(const b of tips){for(let i=0;i<o.nf;i++){const yaw=rg()*TAU;leafG(P,b.clone().add(jDir(yaw,0).multiplyScalar((0.2+rg()*1.1)*sp)).add(V3(0,(rg()-o.yb)*o.ys*sp,0)),yaw,lerp(-0.1,-0.9,rg()),0.8,(0.8+rg()*0.5)*sp,0.1*sp,cShade(rg()<0.2?C.sickleY:C.sickle,0.85+rg()*0.3,rg),2,true);}
    if(nc<6&&rg()<0.12){nc++;P.push(part(G.cone(0.06*sp,0.16*sp,4),b.x,b.y-0.2*sp,b.z,C.cone,{r:[Math.PI,0,0]}));}} // a woody cone hanging
  return {P:P,col:[{a:[0,0,0],b:[top.x*0.5,hb*0.8,top.z*0.5],r:r0*1.25}]};}
// ---------- the reds (TAXA): a rind — flat, tough, thin; paint on rock, sheets, balls ----------
// crust: two or three flat plates a hand thick stuck to the rock, overlapping; the founder form of the reds and the light's floor.
// Pink where it lays lime in bright water (the reef's crest: limerind), red-purple down the slope (rind) — one builder, the pigment
function crustB(rg, k) {
  const P = [],
    n = 2 + (k % 2);
  for (let i = 0; i < n; i++) {
    const r = 0.3 + rg() * 0.3,
      d = i ? 0.2 + rg() * 0.25 : 0,
      a = rg() * TAU;
    P.push(part(G.cyl(r, r * (0.8 + rg() * 0.15), 0.05 + i * 0.02, 7), Math.cos(a) * d, 0.025 + i * 0.02, Math.sin(a) * d, i % 2 ? W : [0.92, 0.9, 0.9], {r: [0, rg() * TAU, 0]}));
  }
  return {P: P};
}
// sandball: a lime rind that let go and rolls — a knobbly ball on the sand, alive on every side
function sandballB(rg, k) {
  const P = [],
    r = 0.12 + k * 0.04;
  P.push(part(G.sph(r, 6, 4), 0, r * 0.85, 0, W));
  for (let i = 0; i < 6; i++) {
    const a = rg() * TAU,
      el = rg() * 1.4,
      v = V3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el));
    P.push(part(G.cone(r * 0.28, r * 0.5, 4), v.x * r * 0.95, r * 0.85 + v.y * r * 0.95, v.z * r * 0.95, [0.92, 0.9, 0.9], {dir: v}));
  }
  return {P: P};
}
// redblade: the reds' sheet — one thin translucent blade on a stub, the last blade before the dark
function redbladeB(rg, k) {
  const P = [part(G.cyl(0.03, 0.05, 0.12, 4), 0, 0.06, 0, NODE)];
  const nb = 1 + (k % 2);
  for (let i = 0; i < nb; i++) bladeAt(P, 0, 0.1, 0, 0.7 + rg() * 0.5 + k * 0.2, 0.28 + rg() * 0.1, rg() * TAU, 0.9, 3, W, 1.2);
  return {P: P};
}
// darkrind (v11.67, SEAFLOOR §2–3's sill relict among the weeds): the reds' crust at the light's floor. The floor of the light is the water's,
// not a number: the island's flanks lie under fed water (plankton, `nut` ~0.5) and their reds stop at −150; the sill's summits stand in the
// basin's sparse water (`nut` 0.12, the clearest in the world) and reach exactly −150, so a rind that pays there pays a little deeper — one or
// two wide plates a finger thick, dark (all pigment for no light) with a pale growing edge, on bare rock swept clean. The one photosynthesis
// that touches the drowned shields. Nothing on ours or the giant lies in water clear enough: the pool draws nowhere but the sill
// (v11.102: the sill gone, 4 ha in the square — every bare rock that high lies in some island's fed water now; GLOBE §9.2, open for the person)
function darkrindB(rg,k){const P=[],n=1+(k%2);
  for(let i=0;i<n;i++){const r=0.42+rg()*0.28,d=i?0.3+rg()*0.25:0,a=rg()*TAU,x=Math.cos(a)*d,z=Math.sin(a)*d;
    P.push(part(G.cyl(r*1.1,r*1.02,0.016,8),x,0.008+i*0.012,z,[1.7,1.45,1.5],{r:[0,rg()*TAU,0]})); // the growing edge: a wider thinner disc under the plate, paler, showing as a rim
    P.push(part(G.cyl(r*0.96,r*(0.82+rg()*0.12),0.028,8),x,0.03+i*0.012,z,W,{r:[0,rg()*TAU,0]}));}
  return {P:P};}
// per: instances per cell at full tolerance, times env's tolerance per try. y: 'floor' (default) | 'surface' | 'mid'.
// eco (v11.67): the variant is the exposure ecotype (grow.js ecoK; the builder reads k 0 sheltered .. 2 exposed) instead of a random pick.
// chem: false opts an entry out of the place's stain (grow.js tintBy) — the rock and the surface floats never take it.
// photo: a weed — tinted by pigment(ground depth) per instance (grow.js). flow: turned across the current by flowYaw. band: [lo,hi] of
// ground height the species stands in. vars: from species() — each variant's own col/pads; top: the tallest variant's highest
// point, and anything that would stand into the air is shortened in y or skipped (rigid things, ladder, ribbon).
// field: noise scale that modulates density (thick and thin forests). chemo: [lo,hi] of ground height about a basin's chemocline (world.js
// chemoAt, v11.96): the species stands only there, so nowhere a basin does not hold its water.
// maxSlope: steepest ground an instance may stand on (default 0.9; rocks 1.9; structures unlimited, they sink on slopes).
// leePer: density where the retention field (world.js leeW) is 1 (v11.81; canopyPer to v11.80). ys: y for surface flora (default -0.45).
// pocket: noise scale; the base density applies fully only inside pockets of that noise (~15% of area) and at 10% elsewhere.
// stand: [frequency, lo, hi, drop] (v11.234, the tidewood): a colony's stands — none at all where a low noise is under lo, the island's catchment lowering
// both thresholds by up to drop (chunks.js standK, isleK).
// minH: lowest ground an instance may stand on (land plants stay above the wet sand).
const STRAND_FOOT=5.5; // v11.305 (LAND.md "The strand"): the ground cover's foot — over spring high water (world.js TIDE_A1, +4.5 m) and the swash a storm runs up past it, the drift line's; to v11.304 the tussock stood from 1.2 m, the scrub from 2 and the cushion from 4, where the sea covers them twice a day
// col: colliders per instance in local units: {s:[x,y,z,r]} a sphere, {a:[..],b:[..],r} a capsule, {e:[cx,cy,cz,ax,ay,az]} an
// ellipsoid (fans), {d:r} a dodecahedron of circumradius r (boulders: the rock's own twelve faces through the
// instance's stretch and tilt) (physics.js addFloraSolids).
// Flora without col or lumps is soft: the sway shader bends it away. (Pads — discs a body could stand on — went with the lily pads, v10.1.)
// lumps: a rock kit's lumps (local: centre, circumradius, stretch, tilt), each registered as a twelve-plane rock solid by the cell
// (from the far layer's list for a structure). A thing with lumps lies on the ground's tilt over its footprint `foot` (chunks.js settleOn).
// big: a structure. Kept clear of landmarks, scaled down so `top` (local height of its highest point) stays under the surface.
// tilt: a random attitude (single lumps: boulders; the sessile animals that stand askew). sink: how far into the ground, in units of scale.
// face: [R, rise] — only where the ground within R rises at least `rise` above the point (talus lies under a face). fit: a kit lies only
// where the ground over its footprint departs from the plane it lies on by at most `fit` × scale (v11.19; chunks.js settleOn).
// the old dome: the polyp line's farmers' massive colony, a structure — a banded mound grown over centuries (FLORA.md, giants). To v11.178
// 14–26 (in fact 21–40 m across: the mound is 1.52 of the scale) on the fed flanks to −150; v11.181 (reef.js, analysis_sessile.md) 3–9 m in
// the light. One lump collider (its sphere sits inside the dodecahedron's inradius, so nothing sinks in)
function olddomeGeo(seed) {
  const rg = mulberry(seed),
    P = [];
  mound(P, {r: 0.76, sq: 0.55, bands: 5, col: [0.9, 0.9, 0.9], sw: 9, sh: 6}, rg, 0, 0, 0);
  return kit(P, [{x: 0, y: 0, z: 0, r: 1, s: [1, 0.62, 1], rot: [0, 0, 0]}]);
}
const OLDDOME = olddomeGeo(89);
// tint lists: the animals' lines (the weeds are painted by pigment(h) at placement; their list only colours the far impostors)
const VIVID = [
    [0.9, 0.5, 0.6],
    [0.7, 0.5, 0.9],
    [0.55, 0.85, 0.5],
    [0.95, 0.7, 0.35],
    [0.5, 0.75, 0.9]
  ],
  VIVID2 = [
    [0.7, 0.55, 0.45],
    [0.55, 0.7, 0.5],
    [0.65, 0.5, 0.7],
    [0.8, 0.65, 0.4]
  ],
  RUSTS = [
    [0.66, 0.34, 0.14],
    [0.6, 0.3, 0.12],
    [0.72, 0.42, 0.2]
  ],
  DULL = [
    [0.75, 0.7, 0.6],
    [0.6, 0.6, 0.62],
    [0.65, 0.55, 0.45]
  ],
  CROWNT = [
    [1, 1, 1],
    [0.95, 0.92, 1],
    [0.9, 1, 0.95]
  ],
  SACT = [
    [0.82, 0.74, 0.62],
    [0.7, 0.62, 0.55],
    [0.6, 0.6, 0.63]
  ],
  RUSTB = [
    [0.75, 0.35, 0.12],
    [0.65, 0.3, 0.1],
    [0.8, 0.45, 0.2]
  ],
  GREENT = [[0.42, 0.56, 0.2]],
  // the ground cover's colours by its line (v11.296, grow.js zoneTint): wet and dry by the rain, a bog's, and the share of the crowns' young-ground hairs.
  // Jointed (the tussock, the scrub): the greens in air (pigment's greenAir, the tidewood's; to v11.295 the shallow water's green ×1.22, the neon the
  // person struck from the tidewood on 20 Nov 2026), straw when dry. Fronds (the brake): a young frond's yellow-green, yellower and browner when dry.
  // Mats (the cushion): olive, olive-grey when dry (Earth's woolly fringe-moss on young lava, its hair-points greyer), bronze in a bog
  LANDC = {
    tussock: {wet: [0.35, 0.47, 0.21], dry: [0.52, 0.47, 0.3], bog: null, hy: 0.5},
    scrub: {wet: [0.32, 0.42, 0.19], dry: [0.44, 0.41, 0.25], bog: null, hy: 1},
    brake: {wet: [0.42, 0.53, 0.17], dry: [0.5, 0.45, 0.2], bog: null, hy: 0},
    cushion: {wet: [0.33, 0.38, 0.15], dry: [0.43, 0.44, 0.32], bog: [0.46, 0.33, 0.15], hy: 1},
    whorl: {wet: [0.31, 0.43, 0.19], dry: [0.45, 0.44, 0.28], bog: null, hy: 0.5}, // v11.299: the jointed line's greens in air, a shade plant's deeper
    splitribbon: {wet: [0.38, 0.48, 0.18], dry: [0.48, 0.45, 0.22], bog: null, hy: 0}, // v11.299: the fronds' green, a little darker than the fan brake's young yellow-green
    fantree: {wet: [0.33, 0.44, 0.17], dry: [0.45, 0.43, 0.22], bog: null, hy: 0}, // v11.304: the fronds' green grown big and shaded under the roof (the trial's open fan)
    coat: {wet: [0.29, 0.34, 0.14], dry: [0.4, 0.42, 0.3], bog: null, hy: 1}, // v11.304: the mats' olive on a host (the cushion's), greyer where it is drier
    climbj: {wet: [0.36, 0.47, 0.17], dry: [0.44, 0.46, 0.25], bog: null, hy: 0.5}, // v11.304: the jointed line's greens in air (the whorl herb's, lit)
    climbr: {wet: [0.2, 0.32, 0.13], dry: [0.33, 0.36, 0.17], bog: null, hy: 0} // v11.304: the rosettes' dark straps
  },
  FLOATT = [[0.52, 0.46, 0.18]],
  REDT = [[0.5, 0.2, 0.3]]; // the weeds' lists colour only the far impostors; pigment(h, line) paints the instances
const FLORA = [
  // weed
  // turf is the ground layer of the reef and, since v9.6, of the two forests (the strap there stood alone and read as dark sticks)
  // eco (v11.67): the ground layer and the forest read the waves (grow.js ecoK). young ≤ 0.45 on the forest and the canopy (v11.67, SEAFLOOR §2's
  // progression rule): a flow decades old carries crusts, turfs and rust, not a forest — kelp settles new lava within years but a tall canopy takes
  // longer than the rift arms, the fan's fresh blocks and the giant's flows have had; the turfs, the rinds and the rust forms keep their range
  species('turf', {mat: MATG, photo: true, line: 'green', tints: GREENT, s: [0.7, 1.5], per: 1200, env: {h: [-42, -1], sub: [0.5, 1]}, field: 0.02, eco: true}, turfB), // the greens' founder form and the reef's lawn; olive at its deep edge, then the floaters' wisp takes the ground
  species('wisp', {mat: MATG, photo: true, line: 'float', tints: FLOATT, s: [0.4, 1.6], per: 420, env: {h: [-82, -16], sub: [0.3, 1], nut: [0.3, 1]}, field: 0.02, eco: true}, wispB), // nut (v11.116): the floaters' line is the fed flanks' (TAXA) — to v11.115 the founder stood on every poor lagoon floor (nut 0.17–0.21) // the floaters' founder form, small and large: the forests' ground layer and their middle
  species('strap', {mat: MATSG, photo: true, line: 'green', tints: GREENT, s: [0.6, 1.4], per: 1400, env: {h: [-42, -3], sub: [0.05, 0.45]}, field: 0.02, meadow: [0.012, 0.42, 0.55], clone: 0.006}, strapB), // the flats' pasture; drawn to THIN_CUT (v11.239, scene.js MATSG), not FLORA_FAR. v11.116 (analysis_flora_diversity §5.1): meadows with bare sand between (`meadow`, about half the sand) and each meadow a clone (`clone`: its variant), not one lawn at 2400 tries a cell — 91% of every lagoon floor's view to v11.115
  species('paddle', {mat: MATG, photo: true, line: 'green', tints: GREENT, s: [0.7, 1.4], per: 600, env: {h: [-26, -3], turb: [0.3, 1], sub: [0.05, 0.62]}, field: 0.02, eco: true}, paddleB), // the turbidity form (v11.67): surf over sand — a scrap of our windward shallows, the giant's whole windward shelf
  species(
    'chain',
    {mat: MATV, photo: true, line: 'green', tints: GREENT, s: [0.7, 1.6], tilt: true, per: 120, env: {h: [-28, -1], sub: [0.5, 1], expo: [0.3, 1]}, eco: true, succ: [0.05, 0.2]},
    chainB
  ),
  species('grape', {mat: MATV, photo: true, line: 'green', tints: GREENT, s: [0.7, 1.6], per: 140, env: {h: [-40, -6], sub: [0.15, 0.6]}, field: 0.02, clone: 0.006}, grapeB), // clone (v11.116): a runner too, its patches one habit each
  // the second sand flora (v11.118, analysis_flora_diversity §5.5; the person, 12 Nov 2026: "YES to ... another sand flora"): sand was the
  // commonest lit ground and had the fewest species of its own (strap, sandball, pen, glass)
  species('tress', {mat: MATG, photo: true, line: 'green', tints: GREENT, s: [0.7, 1.3], per: 600, env: {h: [-46, -22], sub: [0.05, 0.45]}, field: 0.02, meadow: [0.012, 0.42, 0.55, 200], clone: 0.0053}, tressB), // the deep lagoons' runner: its own meadows (meadow[3] the noise's offset) among the strap's
  species('coin', {mat: MATV, photo: true, line: 'green', tints: GREENT, s: [0.7, 1.5], tilt: true, per: 110, env: {h: [-40, -4], sub: [0.1, 0.45], expo: [0, 0.35]}, field: 0.02}, coinB), // the chain's lagoon form, calm sand
  species(
    'stipe',
    {
      mat: MATS,
      photo: true,
      line: 'float',
      tints: FLOATT,
      reach: true,
      per: 700, // v11.116: 900 to v11.115 — 300 of them are the young now (stipeling)
      env: {h: [-54, -16], sub: [0.55, 1], nut: [0.45, 1], flow: [0.15, 0.85], young: [0, 0.45]},
      field: 0.012,
      eco: true,
      succ: [0.3, 0.6] // v11.120: the canopy back a few years after a storm
    },
    stipeB
  ),
  species('stipeling', {mat: MATSC, photo: true, line: 'float', tints: FLOATT, reach: [0.3, 0.7], per: 300, env: {h: [-54, -16], sub: [0.55, 1], nut: [0.45, 1], flow: [0.15, 0.85], young: [0, 0.45]}, field: 0.012, eco: true, succ: [0.08, 0.25]}, stipelingB), // v11.116 (analysis_flora_diversity §5.3): the forest's young, under the canopy
  species(
    'ladder',
    {mat: MATM, photo: true, line: 'float', tints: FLOATT, s: [0.7, 1.3], tilt: true, per: 130, env: {h: [-66, -16], sub: [0.5, 1], nut: [0.4, 1], young: [0, 0.45]}, field: 0.014, eco: true},
    ladderB
  ),
  species(
    'ribbon',
    {mat: MATM, photo: true, line: 'float', tints: FLOATT, s: [0.7, 1.3], per: 70, env: {h: [-78, -16], sub: [0.45, 1], nut: [0.35, 1], young: [0, 0.45]}, field: 0.014, eco: true},
    ribbonB
  ),
  species(
    'bladder',
    {
      mat: MATB,
      photo: true,
      line: 'float',
      tints: [
        [0.62, 0.6, 0.3],
        [0.66, 0.56, 0.28]
      ],
      reach: true,
      per: 95,
      env: {h: [-80, -30], sub: [0.45, 1], nut: [0.3, 1], young: [0, 0.45]},
      eco: true
    },
    bladderB
  ), // a species since v11.67 (three variants: the ecotype); its card is far.js FAR_IMP's, as before
  // (the raft, the floater that let go, was struck 9 Sep 2026: "looks terrible"; the surface's weed is gone — TAXA)
  species('stranded', {mat: MATVD, tints: [[0.72, 0.7, 0.9], [0.8, 0.7, 0.86], [0.66, 0.66, 0.78]], s: [0.8, 1.6], tilt: true, per: 26, env: {h: [0.4, 2.6], expo: [0.5, 1]}, minH: 0.4, field: 0.03}, strandedB), // a dead sailer on the windward strand (DRIFTERS: fleets strand where the wind drives them)
  // the drifters' floats: the button, in fleets (the sailers are creatures)
  species(
    'button',
    {
      mat: MATR,
      tints: [
        [0.62, 0.86, 0.78],
        [0.56, 0.8, 0.86],
        [0.66, 0.88, 0.7]
      ],
      s: [0.8, 1.5],
      y: 'surface',
      ys: -0.08,
      per: 4,
      env: {h: [-800, -30], shel: [0, 0.1]},
      pocket: 0.006,
      leePer: 60
    },
    buttonB
  ),
  // polyps
  species('table', {mat: MATV, tints: VIVID, s: [0.6, 1.6], tilt: true, per: 55, env: {h: [-24, -6], sub: [0.6, 1], nut: [0, 0.55]}, succ: [0.55, 0.9]}, tableB), // succ (v11.120): the reef's polyps grow back last after a storm
  species('horn', {mat: MATV, tints: VIVID, s: [0.6, 1.6], tilt: true, per: 90, env: {h: [-24, -6], sub: [0.6, 1], nut: [0, 0.55]}, succ: [0.5, 0.85]}, hornB),
  species('rusthorn', {mat: MATV, tints: RUSTS, s: [0.6, 1.5], tilt: true, per: 36, env: {h: [-150, -4], young: [0.4, 1], sub: [0.5, 1]}}, hornB),
  // the deep gardens (v11.98, DEEP.md §3): the horn's line without its green partner — the lime polyps' fixed stage on plankton alone, as
  // Earth's cold-water corals (Lophelia, 200-1000 m, 4-12 °C) — white to pale ochre; on hard ground where the water quickens over an edge: the
  // relief stands for it below the light, where the flow field (surface- and tide-driven) is the deep's flat 0.22 and knows no internal tide
  // (terrace lips, dike walls, a drowned summit's rim: rel), above it the flow itself; thinning in the oxygen minimum's core (oxy)
  // v11.107: and the reefs' carbonate cap — the atolls' and banks' spur crests below the terraces (world.js CARB), 116 km² in the old square
  species('thicket', {mat: MATV, tints: [[0.93, 0.91, 0.85], [0.9, 0.82, 0.64], [0.96, 0.94, 0.9]], s: [0.9, 2.2], tilt: true, per: 160, env: {h: [-1100, -150], sub: [0.55, 1], rel: [0.6, 1], flow: [0.2, 1], oxy: [0.32, 1]}, maxSlope: 1.4, field: 0.012}, hornB),
  species(
    'dome',
    {mat: MATV, tints: VIVID2, s: [0.6, 1.8], tilt: true, sx: [0.8, 1.25], per: 26, env: {h: [-24, -6], sub: [0.6, 1], nut: [0, 0.55]}, succ: [0.65, 0.95]},
    domeB
  ),
  species(
    'rustdome',
    {mat: MATV, tints: RUSTS, s: [0.7, 2.0], tilt: true, sx: [0.8, 1.25], per: 18, env: {h: [-150, -4], young: [0.4, 1], sub: [0.5, 1]}},
    domeB
  ),
  species('bommie', {mat: MATV, tints: VIVID, s: [0.8, 1.5], per: 14, env: {h: [-24, -6], flow: [0.6, 1], sub: [0.5, 1]}, succ: [0.65, 0.95]}, (rg,k)=>k===1?bommieB(rg,k,2.9,3,{w:0.3}):k===2?bommieB(rg,k,4.6,5,{flare:true}):bommieB(rg,k,3.6,4)), // v11.116: squat and broad, or tall and capped (bommieB's o)
  species(
    'tower',
    {mat: MATV, tints: DULL, s: [0.7, 1.2], tilt: true, per: 16, env: {h: [-150, -60], flow: [0, 0.4], sub: [0.5, 1], slope: [0, 0.5]}},
    (rg, k) => bommieB(rg, k, 4.5 + k * 0.8, 4) // 4.5–6 m (v11.20; was 11–14 × 1.4): a single fisher colony stood up out of the terrace's silt layer — nothing keeps a dead base defended for the centuries a taller one would take (REEF.md, The sizes)
  ),
  species('fan', {mat: MATV, tints: [[0.96, 0.9, 0.86], [0.9, 0.86, 0.92], [0.94, 0.92, 0.84]], s: [0.7, 1.4], flow: true, per: 40, env: {h: [-150, -12], flow: [0.6, 1], sub: [0.5, 1]}, field: 0.02}, fanB), // v11.235 (FLORA, the person 25 Nov 2026): pale and branching, only where the current is strong and in patches (field), below the reef top the horn's fan form keeps — a ninth of the old count; to v11.233 MAT's one-variant plate, per 200, flow from 0.45, -150..-6, four vivid tints
  species(
    'pen',
    {
      mat: MATW,
      tints: [
        [0.85, 0.78, 0.78],
        [0.75, 0.7, 0.78]
      ],
      s: [0.7, 1.6],
      flow: true,
      per: 110,
      env: {h: [-1100, -18], flow: [0.2, 1], sub: [0, 0.4], nut: [0.18, 1, 0.04], oxy: [0.3, 1]} // v11.98 (DEEP §3): sea pens on soft ground down to the floor where the water moves, thin in the minimum's core (-450 and flow ≥ 0.3 to v11.97)
    },
    penB
  ),
  // crowns
  species(
    'lily',
    {mat: MATV, tints: CROWNT, s: [0.7, 1.6], flow: true, per: 140, env: {h: [-300, -50], flow: [0.4, 1], sub: [0.5, 1], slope: [0, 0.4]}, range: [2]},
    lilyB
  ),
  // v11.119: the brooding lines' sisters by the chain's stretch (region.js rangeBuild; the base forms keep the young west, ours' 40 records)
  species('tier', {mat: MATV, tints: [[0.92, 0.95, 1], [0.86, 0.9, 1]], s: [0.7, 1.6], flow: true, per: 140, env: {h: [-300, -50], flow: [0.4, 1], sub: [0.5, 1], slope: [0, 0.4]}, range: [1]}, tierB),
  species('rosette', {mat: MATV, tints: [[1, 0.9, 0.86], [1, 0.95, 0.9]], s: [0.7, 1.5], per: 120, env: {h: [-300, -50], flow: [0.3, 1], sub: [0.5, 1], slope: [0, 0.6]}, range: [0]}, rosetteB),
  species('tulip', {mat: MATV, tints: CROWNT, s: [0.7, 1.5], per: 45, env: {h: [-150, -15], sub: [0.3, 0.9]}}, tulipB),
  species(
    'loop',
    {
      mat: MATV,
      tints: [
        [0.5, 0.62, 0.3],
        [0.55, 0.55, 0.32],
        [0.6, 0.5, 0.35]
      ],
      s: [0.7, 1.6],
      tilt: true,
      per: 45,
      env: {h: [-60, -6], sub: [0.5, 1]}
    },
    loopB
  ),
  species('plume', {mat: MATV, tints: [[1, 1, 1], [0.96, 0.94, 0.92]], s: [0.7, 1.6], per: 110, env: {heat: [0.3, 1]}, field: 0.03, maxSlope: 1.4, chem: false}, plumeB), // the vents; chem:false (v11.67): the sulfur stain would wash the crown's iron-blood red, the thing to see
  species(
    'seep',
    {mat: MATV, tints: [[1, 1, 1], [0.9, 0.9, 0.92]], s: [0.8, 1.5], per: 70, env: {sub: [0.3, 1]}, chemo: [-14, 6], field: 0.02, maxSlope: 1.4},
    seepB
  ), // the straddlers: a line round a basin's walls at its chemocline (chemo: the band about chemoAt) — v11.96, DEEP §5: none round ours, where there is none; to v11.95 a line round the world at -450
  species(
    'stilt',
    {mat: MATV, tints: [[1, 1, 1], [0.95, 0.9, 0.84], [0.82, 0.62, 0.5]], s: [0.7, 1.6], flow: true, per: 40, env: {h: [-150, -5], sub: [0.3, 0.85], flow: [0.25, 1]}, field: 0.02},
    stiltB
  ), // the propped shell: rubble and silt in a current, the rockfall above all
  // cones: the tide band and the surf, in crowds; on the arch's legs and the skerries where the current runs
  species(
    'cone',
    {
      mat: MATV,
      tints: [
        [1, 1, 1],
        [0.95, 0.9, 0.85]
      ],
      s: [1, 2.5],
      per: 180,
      env: {h: [-7, 2.6, 3], sub: [0.55, 1], expo: [0.5, 1]},
      maxSlope: 1.6,
      range: [2]
    },
    coneB
  ),
  species('column', {mat: MATV, tints: [[0.96, 0.94, 0.9], [0.9, 0.88, 0.84]], s: [1, 2.2], per: 160, env: {h: [-7, 2.6, 3], sub: [0.55, 1], expo: [0.5, 1]}, maxSlope: 1.6, range: [1]}, columnB), // v11.119: the cone's sisters by the chain's stretch
  species('cap', {mat: MATV, tints: [[0.9, 0.88, 0.95], [0.85, 0.84, 0.9]], s: [1, 2.2], per: 160, env: {h: [-7, 2.6, 3], sub: [0.55, 1], expo: [0.5, 1]}, maxSlope: 1.6, range: [0]}, capB),
  species('nod', {mat: MATW, tints: [[1, 1, 1], [0.95, 0.92, 0.85]], s: [0.7, 1.5], flow: true, per: 90, env: {h: [-150, -8], flow: [0.55, 1], sub: [0.6, 1]}, field: 0.02}, nodB), // the stalked cone, in the jet
  species('gaper',{mat:MATV,tints:[[1,1,1],[0.96,0.94,0.88],[0.9,0.9,0.86]],s:[0.7,1.5],per:35,env:{h:[-90,-4],sub:[0.5,1],flow:[0.3,1],nut:[0.35,1]},field:0.015},gaperB), // v11.183: per 90 → 35 (the person: "probably too numerous"). v11.181: the hinge kept, cemented in fed current; its banks are reef.js's
  species('wormshell',{mat:MATV,tints:[[1,1,1],[0.97,0.93,0.86]],s:[0.8,1.6],per:120,env:{h:[-18,-1],sub:[0.55,1],expo:[0.3,1]},field:0.02},wormB), // v11.181: the coil cemented, in the wash; its knolls are reef.js's
  // sacs
  species('tube', {mat: MATV, tints: SACT, s: [0.5, 1.4], per: 120, env: {h: [-150, -6], sub: [0.5, 1], flow: [0.3, 1]}, range: [2]}, tubeB),
  species('pipe', {mat: MATV, tints: [[0.78, 0.72, 0.8], [0.7, 0.66, 0.74]], s: [0.6, 1.4], per: 110, env: {h: [-150, -6], sub: [0.5, 1], flow: [0.3, 1]}, range: [1]}, pipeB), // v11.119: the tube's sisters by the chain's stretch
  species('urn', {mat: MATV, tints: [[0.84, 0.66, 0.5], [0.76, 0.6, 0.48]], s: [0.6, 1.4], per: 90, env: {h: [-150, -6], sub: [0.5, 1], flow: [0.25, 1]}, range: [0]}, urnB),
  species('cup', {mat: MATV, tints: SACT, s: [0.6, 1.6], per: 110, env: {h: [-150, -6], sub: [0.4, 1]}}, cupB),
  species('burr', {mat: MATV, tints: SACT, s: [0.6, 1.6], per: 55, env: {h: [-150, -6], sub: [0.4, 1]}}, burrB),
  species('star', {mat: MATV, tints: SACT, s: [0.6, 1.5], per: 50, env: {h: [-150, -6], sub: [0.2, 0.7]}}, starB),
  species('vase', {mat: MATV, tints: SACT, s: [0.7, 1.5], per: 60, env: {h: [-300, -40], sub: [0.5, 1], flow: [0.1, 0.7]}, field: 0.02}, vaseB), // was `sponge` at 7:230
  species('flask', {mat: MATV, tints: SACT, s: [0.7, 1.4], per: 45, env: {h: [-45, -5], sub: [0.05, 0.45], flow: [0.05, 0.6]}, field: 0.02}, flaskB), // v11.118: the sacs' sand form, the lagoons'
  species(
    'glass',
    {
      mat: MATV,
      tints: [
        [1, 1, 1],
        [0.95, 0.97, 1]
      ],
      s: [0.8, 1.8],
      per: 40,
      env: {h: [-1100, -140], sub: [0, 0.5], heat: [0, 0.2], nut: [0.18, 1, 0.04], oxy: [0.3, 1]} // v11.98 (DEEP §3): down to the floor over the fed water, thin in the minimum's core (-450 to v11.97, the chemocline)
    },
    glassB
  ),
  species(
    'frond',
    {
      mat: MATM,
      tints: [
        [1, 1, 1],
        [0.9, 0.95, 0.9]
      ],
      s: [0.7, 1.6],
      per: 60,
      env: {h: [-1100, -140], sub: [0, 0.6], heat: [0, 0.2], nut: [0.18, 1, 0.04], oxy: [0.3, 1]} // v11.98 (DEEP §3): as the glass
    },
    frondB
  ),
  species('barrel', {mat: MATV, tints: SACT, s: [0.7, 1.6], per: 24, env: {h: [-300, -60], flow: [0, 0.5], sub: [0.4, 1]}}, barrelB),
  // mats
  species('beard', {mat: MATV, tints: RUSTB, s: [0.7, 1.8], per: 200, env: {h: [-150, -3], young: [0.5, 1], sub: [0.55, 1]}, maxSlope: 1.6}, beardB),
  species('iron', {mat: MATV, tints: RUSTB, s: [0.7, 1.8], tilt: true, sx: [0.8, 1.3], per: 22, env: {h: [-150, -10], young: [0.5, 1]}}, ironB),
  species('mat', {mat: MATV, tints: [[1, 1, 0.95], [1, 0.95, 0.55], [0.95, 0.9, 0.75]], s: [0.8, 1.6], per: 260, env: {heat: [0.18, 1]}, field: 0.03, maxSlope: 1.6}, matB([0.95, 0.94, 0.8])), // sulfur: white and yellow round the vents
  species('greymat', {mat: MATV, tints: [[0.6, 0.6, 0.62], [0.5, 0.5, 0.5], [0.42, 0.4, 0.42]], s: [0.8, 1.6], per: 220, chemo: [-400, -2], field: 0.03, maxSlope: 1.6}, matB([0.8, 0.8, 0.82])), // under a basin's chemocline: grey and black, and nothing else (v11.96: none round ours; the vents' and the carcass falls' mats are DEEP §4's; to v11.95 under the -450 everywhere)
  // the reds (TAXA): a rind, the light's floor and the reef's glue. rind paints the slope's rock red-purple from the greens' edge to −150;
  // limerind is the same crust laying lime in the bright pounded water of the crest and the skerries (pink; a real reef's crest is this,
  // not polyps); sandball is a lime rind that let go; redblade the reds' one sheet
  species('rind', {mat: MATV, photo: true, line: 'red', tints: REDT, s: [0.6, 1.6], tilt: true, sx: [0.8, 1.3], per: 380, env: {h: [-150, -24], sub: [0.55, 1]}, field: 0.02, maxSlope: 1.6}, crustB),
  species('limerind', {mat: MATV, photo: true, line: 'red', tints: [[0.8, 0.6, 0.62]], s: [0.7, 1.8], tilt: true, sx: [0.8, 1.3], per: 260, env: {h: [-26, 2.6], sub: [0.55, 1], expo: [0.35, 1]}, maxSlope: 1.6}, crustB),
  species('sandball', {mat: MATV, photo: true, line: 'red', tints: REDT, s: [0.7, 1.5], tilt: true, per: 90, env: {h: [-60, -8], sub: [0.05, 0.45]}, field: 0.02}, sandballB),
  species('redblade', {mat: MATM, photo: true, line: 'red', tints: REDT, s: [0.8, 1.6], per: 100, env: {h: [-150, -48], sub: [0.5, 1]}, field: 0.02}, redbladeB),
  species('darkrind', {mat: MATV, photo: true, line: 'red', tints: REDT, s: [0.8, 2.0], tilt: true, sx: [0.8, 1.4], per: 220, env: {h: [-172, -142, 6], sub: [0.6, 1], nut: [0, 0.2], young: [0, 0.3]}, field: 0.02, maxSlope: 1.6}, darkrindB), // the reds at the light's floor in the clearest water (v11.67): the sill's summits, −150 and the twenty metres under it; nut ≤ 0.2 is the basin's water, and no island flank has it
  // rock (the four forms above; one placement rule, chunks.js settleOn; DESIGN Structures, "Where rock goes" — v11.19). The block:
  // the fan's boulder field and the rift arms' rubble (young), a scatter on bare rock that a block can rest on (sub; maxSlope 1.2:
  // nothing sits on a face), a few on sand and mud, and talus — blocks at the foot of a face (`face`: the ground rises 6 within 14),
  // which is where the risers, the scarp, the dike flanks and the rim shed to
  rock('boulder', null, {farRock: true, s: [1, 4.5], sink: 0.35, tilt: true, maxSlope: REST_SLOPE, rest: REST_SLOPE, per: 110, env: {sub: [0.55, 0.78], young: [0.6, 1]}}), // a slide's boulder field, its chute and its fan's, one every ~16 m (v11.284: per 330 and young from 0.4 to v11.283, ours' fan's and the pit's — a fan's blocky half is hundreds of km², and at 330 a place on it asked 2M triangles of the GPU for its boulders alone; the drape buries the small first)
  rock('boulder2', null, {farRock: true, s: [1, 4], sink: 0.35, tilt: true, maxSlope: REST_SLOPE, rest: REST_SLOPE, per: 60, env: {sub: [0.72, 1]}}), // the odd block on bare rock
  rock('boulder3', null, {farRock: true, s: [1, 3.5], sink: 0.45, tilt: true, maxSlope: REST_SLOPE, rest: REST_SLOPE, per: 12, env: {sub: [0.05, 0.5]}}), // the odd one on sand and mud
  rock('talus', null, {farRock: true, s: [0.8, 3.2], sink: 0.4, tilt: true, maxSlope: REST_SLOPE, rest: REST_SLOPE, per: 420, env: {sub: [0.2, 1], young: [0, 0.5]}, face: [14, 6]}), // at the foot of every face: the terraces' risers, the scarp, the dikes, the rim (the fan and the arms have their own rubble)
  // the greens in air (TAXA): the tidal forest, the reed margin, the rain scrub — one line, jointed, relicts of a bigger island
  species(
    'tidetree',
    {mat: MATTR, photo: true, line: 'greenAir', tints: GREENT, s: [0.8, 1.3], air: true, per: 150, env: {h: [-3.5, 2.8], expo: [0, 0.75], young: [0, 0.45]}, field: 0.02, stand: [0.0003, 0.72, 0.78, 0.15], minH: -3.6, maxSlope: 0.5},
    tidewoodB
  ), // the tidewood: the tide band, out of the surf, and off the last flows (young, v11.67: a wood is decades; the reed and the tussock keep the flows). v11.234 (the person, 25 Nov 2026: "an eye sore … should be sparse"): per 700 → 150, and in stands (chunks.js standK): a quarter to a third of a big island's tide band that held it, a tenth or none of a small one's
  species(
    'reed',
    {mat: MATRD, photo: true, line: 'green', tints: GREENT, s: [0.7, 1.4], air: true, per: 900, env: {h: [-5.5, 1.6], expo: [0, 0.4]}, field: 0.02, maxSlope: 0.6},
    reedB
  ), // the reed-bed: the sheltered tide band (the rim's inner slope, the island's flat) — under water at high tide, a swamp of stems; drawn to Q.reed (v11.239, scene.js: 160 m low, 300 high), not FLORA_FAR
  species('tussock', {mat: MATGT, photo: true, line: 'green', tints: GREENT, s: [0.5, 1.3], per: 1500, field: 0.02, minH: STRAND_FOOT, land: landEnv([{dv: [3.2, 99, 1], wc: [0, 0.3, 0.5], k: 0.45}, {dv: [3.2, 99, 1], wc: [0, 0.3, 0.5], r: [-9, 0.45, 0.15]}, {dv: [3.2, 99, 1], wc: [0, 0.3, 0.5], hi: [0.5, 1, 0.4]}]), lc: LANDC.tussock}, tussockB), // land (v11.296, grow.js landW): the turf's development, open ground, full where it is dry (and on the strand, which reads no rain) or over the inversion, under half on the wet's open ground, where the brake has it; to v11.295 `env: {h: [1.2, 60]}`, a holdover that kept it off two thirds of the land, and the development alone (`turf`) // turf (v11.295): as far as the ground's development has brought the turf (chunks.js placeFloraType, world.js AGE_D.turf): none on fresh lava
  species('scrub', {mat: MATGL, photo: true, line: 'green', tints: GREENT, s: [0.7, 1.8], tilt: true, per: 110, env: {expo: [0, 0.65]}, minH: STRAND_FOOT, land: landEnv([{dv: [3.2, 99, 1], wc: [0, 0.4, 0.4]}]), lc: LANDC.scrub}, scrubB), // v11.296: every height (to v11.295 h 2–60 m)
  species('brake', {mat: MATGT, photo: true, line: 'green', tints: GREENT, s: [0.8, 1.6], per: 1200, field: 0.03, minH: 6, maxSlope: 1.3, land: landEnv([{dv: [2.8, 99, 0.6], r: [0.55, 9, 0.1], wc: [0, 0.4, 0.35], hi: [-1, 0.2, 0.3], bog: [-1, 0.1, 0.2], wd: [-1, 0.45, 0.3]}]), lc: LANDC.brake}, fanBrakeB), // v11.299: the fan brake (fanBrakeB; to v11.298 brakeB, a fern's fronds), yielding the wind's places to the split ribbon (wd). v11.296 (LAND.md the fronds): the wet's open ground from the turf's coming (young flows, fresh slips — a face's development is its slips', AGE_D — and the forest's gaps) to the oldest, under the inversion
  species('cushion', {mat: MATGM, photo: true, line: 'green', tints: GREENT, s: [0.7, 1.7], per: 2000, field: 0.04, minH: STRAND_FOOT, maxSlope: 1.2, land: landEnv([{dv: [1.8, 3.4, 0.5], r: [0.75, 9, 0.15]}, {dv: [2.2, 99, 0.5], cl: [0.4, 1, 0.3]}, {bog: [0.3, 1, 0.25]}, {dv: [1.8, 99, 0.5], hi: [0.5, 1, 0.4], k: 0.6}]), lc: LANDC.cushion}, cushionB), // v11.296 (LAND.md the mats): the first plants on a wet young flow (the crusts' moss, AGE_C), the cloud forest's floor under its trees too, a bog's, and over the inversion // v11.86: not on the shore the waves strike — salt-blasted; on the tuff cone that is its windward rim (the cone has its own exposure, world.js CONE)
  species('whorl', {mat: MATGH, photo: true, line: 'green', tints: GREENT, s: [0.8, 1.4], per: 2000, field: 0.03, minH: 6, maxSlope: 1.2, land: landEnv([{dv: [3, 99, 0.5], wc: [0.45, 1, 0.25], r: [0.7, 9, 0.2], hi: [-1, 0.3, 0.3]}, {dv: [2.6, 99, 0.5], bog: [0.15, 0.6, 0.15], r: [0.55, 9, 0.15], k: 0.6}]), lc: LANDC.whorl}, whorlB), // v11.299 (LAND.md "The understory"): the wet forest's floor under its canopy (the cover over 0.45), thickest where wettest (the rain index over 0.7, from none at 0.5), the cloud forest's under its stunted trees, and a bog's wet margins; never over the inversion
  species('splitribbon', {mat: MATGH, photo: true, line: 'green', tints: GREENT, s: [0.7, 1.2], per: 2400, field: 0.03, minH: 6, maxSlope: 1.5, comb: 0.6, land: landEnv([{wd: [0.45, 1, 0.25], r: [0.45, 9, 0.15], wc: [-1, 0.5, 0.3], dv: [2.6, 99, 0.6], hi: [-1, 0.3, 0.3]}]), lc: LANDC.splitribbon}, splitRibbonB), // v11.299: the split ribbon where the wind loads the ground (wd: world.js WOOD_WIND, the windward ridges and the spray belt's back), open and wet enough, combed downwind (comb, chunks.js)
  species('platewood', {mat: MATWD, tints: WOODT, wood: true, air: true, s: [0.85, 1.15], per: 300, minH: 4, maxSlope: 1.3}, pagodaB), // the wood (v11.180): placed by world.js woodAt's cover and scaled to its canopy's height (chunks.js placeFloraType); no env. Since v11.290 a card (far.js FAR_IMP): its far copy past scene.js WOOD_LOD.d and to the far plane, the same trees (chunks.js woodPick), over the shell's fill; past that the shell is the wood (woodGLSL). v11.298: the stream of every tree and the pagoda's own pool — a try's form (world.js woodForm) sends a candelabra to its pool (WOOD_FORMS), and none stands in a colonnade's reach (woodSites)
  species('candelabra', {mat: MATWD, tints: WOODT, wood: true, air: true, s: [0.85, 1.15], per: 0, minH: 4, maxSlope: 1.3}, candelabraB), // v11.298: none of its own (per 0): the platewood's tries where woodForm makes them candelabras
  species('colonnade', {mat: MATWD, tints: WOODT, wood: true, air: true, s: [1, 1], per: 0, minH: 4, maxSlope: 1.3}, colonnadeB), // v11.298: one at each live site (world.js woodSites), placed by the platewood's cell
  species('fixer', {mat: MATWD, tints: WOODT, wood: true, air: true, s: [0.85, 1.15], per: 0, minH: 4, maxSlope: 1.3}, fixerB), // v11.304 (LAND.md decided 14): the pale emergent, none of its own (per 0): the platewood's tries where woodForm makes the emergent a fixer (form 3)
  species('fantree', {mat: MATFT, photo: true, line: 'green', tints: GREENT, s: [0.85, 1.15], per: FANT.per, field: 0.02, minH: 8, maxSlope: 1.1, land: landEnv([{wc: [0.45, 1, 0.25], r: [0.72, 9, 0.15], dv: [3.3, 99, 0.5], hi: [-1, 0.3, 0.3]}]), lc: LANDC.fantree}, fanTreeB), // v11.304 (LAND.md decided 14): the trunked fan under the wet roof — the cover closing (a spore plant's frond wants the shade and the still, wet air under it), the rain index over 0.72, on ground the forest has held (the development over 3.3), the cloud band's too, never over the inversion; after the wood, so its trunks clear it (clearOf), and its stem clears what comes after
  species('coat', {mat: MATRI, tints: GREENT, per: 0, lc: LANDC.coat}, (rg, k) => coatB(rg, k, RIDE.th[0])), // v11.304: riders (chunks.js woodRiders), none of their own: the wet forest's coat on a pagoda of each variant,
  species('coatt', {mat: MATRI, tints: GREENT, per: 0, lc: LANDC.coat}, (rg, k) => coatB(rg, k, RIDE.th[1])), // the cloud band's thick one,
  species('climbj', {mat: MATRI, tints: GREENT, per: 0, lc: LANDC.climbj}, climbJB), // the root-climber
  species('climbr', {mat: MATRI, tints: GREENT, per: 0, lc: LANDC.climbr}, climbRB), // and the rosette climber
  {
    id: 'chimney',
    geo: chimneyGeo(),
    mat: MAT,
    col: [
      {a: [0, 0, 0], b: [0, 4, 0], r: 1.3},
      {a: [0, 4, 0], b: [0, 11, 0], r: 0.6}
    ],
    tints: [
      [1, 1, 1],
      [1.1, 0.9, 0.8]
    ],
    s: [0.8, 3],
    tilt: true,
    per: 44,
    env: {heat: [0.45, 1]},
    vent: true,
    chem: false // v11.67: a chimney is black sulfide, not the mats' sulfur
  },
  {
    id: 'limpet',
    geo: limpetGeo(),
    mat: MAT,
    tints: [
      [0.55, 0.2, 0.1],
      [0.65, 0.3, 0.12]
    ],
    s: [0.7, 1.8],
    per: 260,
    env: {heat: [0.3, 1]},
    chem: false // v11.67: a vent grazer's shell is black sulfide (PLANET), never the mats' yellow
  },
  // structures (big: drawn by the far layer for the whole world, placed by far.js bigsFor; a cell registers only their collision)
  // heaps and sheets are the slide's (v11.19): young ≥ 0.8 is the fan where its debris is thick — the rift arms (0.7) and the fan's
  // thinning edges are out, and heat keeps them off the fissure. The biggest nearest the scarp (the fan is -85 there), smaller with
  // depth; every one must fit the ground over its footprint (`fit`: the ground's departure from the plane it lies on, in scales)
  rock('crag', HEAP_A, {s: [8, 20], sink: 0.25, per: 20, env: {h: [-180, -60], young: [0.8, 1], heat: [0, 0.05], sub: [0.5, 0.85]}, field: 0.009, fit: [0.35, 0.5], big: true}), // the fan's hummocks, near the scarp
  rock('crag2', HEAP_B, {s: [6, 14], sink: 0.25, per: 2, env: {h: [-6000, -150], young: [0.4, 1], heat: [0, 0.05], sub: [0.5, 0.85]}, field: 0.009, fit: [0.35, 0.5], big: true}), // the same deeper: a slide's chute and its fan at any depth, standing out of the drape longest, one every ~110 m (v11.284; to v11.283 −300 to −150, young from 0.8 and per 18, ours' fan's: 3,600 triangles each and no lighter copy far off, 2,100 in sight on a fan were 7.6M a frame; since v11.285 a copy of 900 past 150 m, far.js farLod)
  rock('crag3', HEAP_B, {s: [4, 10], sink: 0.25, per: 1.5, env: {h: [-300, 3], sub: [0.6, 1]}, face: [16, 8], fit: [0.4, 0.5], big: true}), // a rockfall cone at the foot of a face: the dikes, the risers, the rim
  rock('slab', SHEET_A, {s: [6, 14], sink: 0.16, per: 12, env: {h: [-170, -60], young: [0.8, 1], heat: [0, 0.05], sub: [0.5, 0.85]}, field: 0.009, fit: [0.3, 0.55], big: true}), // the slide's coherent blocks, near the scarp
  rock('slab2', SHEET_B, {s: [5, 12], sink: 0.16, per: 1.5, env: {h: [-6000, -100], young: [0.4, 1], heat: [0, 0.05], sub: [0.5, 0.85]}, field: 0.009, fit: [0.3, 0.55], big: true}), // v11.284: as crag2 (per 10 to v11.283)
  // the mounds (v11.98, DEEP §3): the deep reef former's own rubble — dead branches bound by the living, piling where it has had time; a
  // structure with collision, on old (young low), convex hard ground below the light, out of the minimum's core: the drowned summits' rims
  rock('mound', HEAP_B, {tints: [[0.82, 0.8, 0.74], [0.78, 0.72, 0.6], [0.86, 0.84, 0.8]], s: [6, 14], sink: 0.3, per: 2, env: {h: [-900, -200], sub: [0.55, 1], rel: [0.85, 1, 0.05], young: [0, 0.2], oxy: [0.35, 1]}, field: 0.01, fit: [0.35, 0.5], big: true}),
  {
    id: 'olddome',
    geo: OLDDOME.geo,
    lumps: OLDDOME.lumps,
    top: OLDDOME.top,
    foot: OLDDOME.foot,
    mat: MAT,
    tints: [
      [0.55, 0.5, 0.42],
      [0.6, 0.55, 0.4],
      [0.5, 0.55, 0.45]
    ],
    s: [2, 6],
    sink: 0.1,
    sx: [0.9, 1.2],
    per: 1,
    env: {h: [-30, -5], sub: [0.5, 1], nut: [0, 0.5], young: [0, 0.4]},
    field: 0.009,
    clear: 4.5,
    big: true
  }, // the first flora giant: a structure like the rock. v11.181: a farmer in the light (reef.js, the colonies), 3–9 m, its top at the lowest tide
  rock('ledge', LEDGE, {s: [5, 26], per: 0}) // never by density: chunks.js placeCliffs lays it on steep faces
];
const FLORA_BY_ID = {};
FLORA.forEach(f => {
  FLORA_BY_ID[f.id] = f;
});
const WOOD_FORMS = [FLORA_BY_ID.platewood, FLORA_BY_ID.candelabra, FLORA_BY_ID.colonnade, FLORA_BY_ID.fixer]; // v11.298: the wood's forms by woodForm's index (the pagoda, the candelabra) and the colonnade's sites; v11.304 the pale emergent (woodForm's form 3)
const RIDE_F = [FLORA_BY_ID.coat, FLORA_BY_ID.coatt, FLORA_BY_ID.climbj, FLORA_BY_ID.climbr]; // v11.304: what rides the pagodas, by chunks.js woodRiders's index (the coat, the thick coat, the root-climber, the rosette climber)
