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
// its own collision planes: only the face centres move, and only in. 60 tris against the plain dodecahedron's 36 (the small
// boulders, 330-420 a cell, kept the plain one to v11.268). DODEC: the figure's vertices and its faces as five vertex indices each,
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
// arches use lvl 2, the ledges (up to ~120 a cell on the massif) lvl 1, and the small boulders kept the plain 36-tri figure (to v11.268: since,
// silted, BOULDER_G; the surf's worn at level 1, BOULDER_R).
// Midpoints are cached by edge (shared by two faces) and by spoke (shared by two facets of a face), so the facets meet without cracks.
// The colour attribute is 1±jit grey, multiplied into the part's colour by merge().
function rockGeo(r, rg, dent, jit, lvl, wear, bed) {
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
    for (let i = 0; i < 5; i++) {
      const ia = f[i],
        ib = f[(i + 1) % 5],
        a = DODEC.v[ia].map(x => x * r),
        b = DODEC.v[ib].map(x => x * r),
        sh = () => fs * (1 + (rg() - 0.5) * 2 * jit);
      if (lvl < 2) {
        tri(a, b, c, sh());
        continue;
      }
      const mab = midOf(ia < ib ? ia + '-' + ib : ib + '-' + ia, a, b),
        mbc = midOf(k + ':' + ib, b, c),
        mca = midOf(k + ':' + ia, c, a);
      tri(a, mab, mca, sh());
      tri(mab, b, mbc, sh());
      tri(mca, mbc, c, sh());
      tri(mab, mbc, mca, sh());
    }
  }
  if (wear) rockWear(pos, r, rg, wear, bed);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
// rockWear(pos, r, rg, wear, bed) (v11.269): a block worn — the surf's (BOULDER_R, ROCK_WEAR_SURF) and the pillows' (PILLOW_WEAR); every rock
// for a day (ROCK_WEAR 0.28, the person's pick of a mock-up), which in the game read as pellets, so ROCK_WEAR is 0. Every vertex is pulled toward
// the figure's insphere by `wear` of the way and in by up to ROCK_NOISE more: the corners and edges round off, the face centres hardly move. Only ever inward, so
// the lump stays inside its twelve collision planes (physics.js addRock): the collider is unchanged, the rock shows up to ~5% inside it at
// the corners. bed: the figure's bottom pressed flat toward local y = bed·r (a single block lies on its broadest side; null for a kit's
// lumps, which turn every way). A vertex shared by facets is moved once (keyed by its place), so they meet without cracks.
function rockWear(pos, r, rg, wear, bed) {
  const moved = new Map(), inn = DINR * r * ROCK_WORN;
  for (let i = 0; i < pos.length; i += 3) {
    const key = Math.round(pos[i] * 4096) + ',' + Math.round(pos[i + 1] * 4096) + ',' + Math.round(pos[i + 2] * 4096);
    let q = moved.get(key);
    if (!q) {
      const x = pos[i], y = pos[i + 1], z = pos[i + 2], l = Math.hypot(x, y, z);
      let m = 0;
      for (const n of DN) m = Math.max(m, (x * n[0] + y * n[1] + z * n[2]) / l);
      const rd = (DINR * r) / m, t = rd + (inn - rd) * wear, k = (Math.min(l, t) * (1 - ROCK_NOISE * rg())) / l;
      q = [x * k, y * k, z * k];
      if (bed !== null && bed !== undefined && q[1] < bed * r) q[1] = bed * r + (q[1] - bed * r) * 0.2;
      moved.set(key, q);
    }
    pos[i] = q[0]; pos[i + 1] = q[1]; pos[i + 2] = q[2];
  }
}
// rockSilt(g) (v11.269): what faces up holds the silt that settles on it, what faces down is in its own shade — the light comes from above, and
// so does the sediment. The facets' colours (each triangle's own) × ROCK_SILT toward its colour by how much the facet faces up (a cosine
// from 0.35 to 0.85, × ROCK_SILT_K), × (1 − ROCK_UNDER) toward the underside. Baked into a kit's or a block's geometry in its own frame:
// placed, its up is the ground's, near enough (chunks.js settleOn lays it on). The colour multiplies the instance's tint, so the silt on
// basalt [0.34,0.37,0.41] comes out [0.52,0.55,0.53]; the floor's own colour reaches only the foot (scene.js ROCK_FOOT, the boulders).
function rockSilt(g) {
  const p = g.attributes.position.array, c = g.attributes.color.array;
  for (let i = 0; i < p.length; i += 9) {
    const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, ln = Math.hypot(nx, ny, nz) || 1, up = ny / ln;
    const t = smooth(0.35, 0.85, up) * ROCK_SILT_K, u = 1 - ROCK_UNDER * smooth(0, 0.8, -up);
    for (let v = 0; v < 9; v += 3) for (let k = 0; k < 3; k++) c[i + v + k] *= lerp(1, ROCK_SILT[k], t) * u;
  }
  g.attributes.color.needsUpdate = true;
  return g;
}
const ROCK_DENT = 0.035,
  ROCK_JIT = 0.07,
  ROCK_LVL = Q.rockLvl, // a 30-radius lump's face centres sit at most one unit inside its collider; the shade spread that shows the facets
  ROCK_WEAR = 0, // v11.269 (rockWear): how far toward round — 0 the old block, 1 its insphere. 0.28 (the person's pick of a mock-up, 1 Dec 2026) read in
  // the game as "rabbit droppings, little pellets everywhere" (the person, the same day): fresh basalt breaks angular and stays so; only the surf rounds it
  ROCK_WEAR_SURF = 0.55, // the surf's blocks (BOULDER_R): a boulder beach's, tumbled round
  ROCK_WORN = 1.02, // the insphere the wear heads for, × the inradius (a hair past it: the face centres stay put)
  ROCK_NOISE = 0.07, // the most a worn vertex is pulled in on top (a share of its radius): no two blocks alike
  ROCK_SILT = [1.55, 1.5, 1.3], // rockSilt: the colour × on a facet facing straight up (the tint's basalt grey → a pale warm silt)
  ROCK_SILT_K = 0.7, // how much of the way an upward facet goes to it
  ROCK_UNDER = 0.4; // the darkening of a facet facing straight down
// A rock kit: a cluster of lumps with per-lump shade. Returns the geometry and its collision lumps (local units: each
// lump's centre, circumradius, stretch and tilt — physics.js addLumps makes a twelve-plane rock of each). The facets get their own
// rng seeded by one draw of the kit's, so the facet level doesn't move the lumps (v9.3-v9.5 drew the facets from the kit's stream:
// this build's kits are laid out a little differently from theirs, once).
function rockLump(P, lumps, r, x, y, z, sx, sy, sz, rot, shade, rg, lvl, wear) {
  const g = rg ? rockGeo(r, mulberry((rg() * 4294967296) >>> 0), ROCK_DENT, ROCK_JIT, lvl || ROCK_LVL, wear === undefined ? ROCK_WEAR : wear, null) : new THREE.DodecahedronGeometry(r, 0);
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
  return {geo: rockSilt(merge(P)), lumps: lumps, top: lumpsTop(lumps), foot: lumpsFoot(lumps)};
}
// ---- the rock forms (v10.5; v11.269: the sheet is the blocks, the ledge the columns, and the pillows new). Every rock in the world is one of these, at some size, set on the ground by one rule
// (chunks.js settleOn). There are no place-specific rocks: the fields say where each form is common (young = the collapse's
// fan, where the rock is broken; sub = bare rock anywhere) and nothing reads a place.
// block: one lump (BOULDER_G, below; the surf's BOULDER_R): talus, a boulder field on the fan, the odd erratic on sand, a boulder beach
// heap: a hummock's carapace — fifteen blocks of much the same size piled two courses high, wide and low (v11.19; to v11.18 one
// big lump with four satellites: the person saw it as a videogame rock). A debris-avalanche hummock is a heap of shattered blocks
// with a size set by the fall, so the blocks are alike; nine on the ground (a ring and a centre), four on their shoulders, two on
// top. Height ~1.2, width ~3: at scale 16 a 48 m pile of 14 m blocks. Level-2 facets, 3600 tris. The base course is centred at y ~0.08:
// with sink 0.25 its blocks show their top third and the second course stands clear — a dome of blocks, its feet in the ground.
function heapGeo(seed) {
  const rg = mulberry(seed),
    P = [],
    lumps = [],
    R3 = () => [rg() * TAU, rg() * TAU, rg() * TAU];
  const blk = (r, d, a, y, sh) => rockLump(P, lumps, r, Math.cos(a) * d, y, Math.sin(a) * d, 0.9 + rg() * 0.3, 0.72 + rg() * 0.25, 0.9 + rg() * 0.3, R3(), sh + rg() * 0.22, rg);
  blk(0.4 + rg() * 0.1, 0, 0, 0.04, 0.84);
  for (let i = 0; i < 8; i++) blk(0.36 + rg() * 0.14, 0.62 + rg() * 0.4, (i / 8) * TAU + rg() * 0.5, 0.02 + rg() * 0.12, 0.84);
  for (let i = 0; i < 4; i++) blk(0.36 + rg() * 0.12, 0.28 + rg() * 0.26, (i / 4) * TAU + 0.4 + rg() * 0.6, 0.44 + rg() * 0.1, 0.88);
  for (let i = 0; i < 2; i++) blk(0.34 + rg() * 0.12, rg() * 0.22, rg() * TAU, 0.8 + rg() * 0.08, 0.9);
  return kit(P, lumps);
}
// blocks (v11.269; the sheet to v11.268): the slide's coherent blocks lying in the fan (Earth's proof: the toreva blocks of every big flank
// slump) — a field of thick jointed blocks. To v11.268 seven wide plates 0.24–0.36 as thick as they were wide, "what the person liked in the
// rockfall: flat and wide" (v9.3); the person, 1 Dec 2026, of the wafers they made: "change that completely". A block that slid is a piece of
// the flow it was, as thick as the flow: here 0.6–0.85 of its width, eight on a jittered three-by-three with gaps between (the joints), each
// leaning a little (±0.14 rad) as the slide dropped it
function blocksGeo(seed) {
  const rg = mulberry(seed), P = [], lumps = [];
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const skip = rg() < 0.12, r = 0.42 + rg() * 0.14, x = a * 0.78 + (rg() - 0.5) * 0.18, z = b * 0.74 + (rg() - 0.5) * 0.18, sx = 1.05 + rg() * 0.25, sy = 0.6 + rg() * 0.25, sz = 0.95 + rg() * 0.25;
    const rot = [(rg() - 0.5) * 0.28, rg() * TAU, (rg() - 0.5) * 0.28], sh = 0.86 + rg() * 0.2;
    if (skip && lumps.length < 8) continue; // a block missing from the field: the slide's gaps
    rockLump(P, lumps, r, x, -0.04 + rg() * 0.12, z, sx, sy, sz, rot, sh, rg);
  }
  return kit(P, lumps);
}
// pillows (v11.269): what basalt does when it erupts under water — the crust freezes at once and the lava inside buds through it as a
// loaf, a pillow, then another from that one, a heap of them down the slope (Earth's proof: every mid-ocean ridge, and Hawaii's lava
// entering the sea builds them today). Ours is a young shield whose rift arms and flows run on under the water, so they are pillowed there.
// Ten to twelve loaves, 1.3 × 0.74–0.86 × 0.95 of their size, worn nearly round (PILLOW_WEAR: their crust was never broken, only cracked),
// piled in three courses (a ring, three on its shoulders, one on top) along one direction with ±0.5 rad between them — the way the lobe
// flowed; the kit's own yaw is the place's
function pillowGeo(seed) {
  const rg = mulberry(seed), P = [], lumps = [], n = 10 + Math.floor(rg() * 3);
  for (let i = 0; i < n; i++) {
    const k = i < n - 4 ? 0 : i < n - 1 ? 1 : 2, a = (i / n) * TAU * 2.3 + rg() * 0.7, d = [0.5 + rg() * 0.3, 0.2 + rg() * 0.15, rg() * 0.1][k], r = 0.36 + rg() * 0.12;
    const rot = [(rg() - 0.5) * 0.24, (rg() - 0.5) * 1.0, (rg() - 0.5) * 0.24], sh = 0.86 + rg() * 0.2;
    rockLump(P, lumps, r, Math.cos(a) * d * 1.15, [0.04, 0.36, 0.64][k] + rg() * 0.08, Math.sin(a) * d * 0.85, 1.3, 0.74 + rg() * 0.12, 0.95, rot, sh, rg, 0, PILLOW_WEAR);
  }
  return kit(P, lumps);
}
const PILLOW_WEAR = 0.85; // pillowGeo: a pillow's crust is whole: near the insphere, its faces only shadows of the dodecahedron
// strata (v11.269; the ledge to v11.268, its lip pitched up 0.06–0.3 rad out of the face: the person's frisbees): three slabs in a row along local x
// (the contour, chunks.js placeCliffs), long, deep and level — the flows a shield is built of, one on another, cut by the face. placeCliffs sets
// them back into the face (STRATA_IN), so a slab's edge shows as a band a little proud of it, not a shelf
function strataGeo(seed) {
  const rg = mulberry(seed), P = [], lumps = [];
  for (let i = -1; i <= 1; i++) rockLump(P, lumps, 0.95, i * 0.9 + (rg() - 0.5) * 0.15, (rg() - 0.5) * 0.1, (rg() - 0.5) * 0.15, 1.15 + rg() * 0.2, 0.4 + rg() * 0.12, 1.05 + rg() * 0.15, [(rg() - 0.5) * 0.06, (rg() - 0.5) * 0.3, (rg() - 0.5) * 0.06], 0.88 + rg() * 0.2, rg, 1);
  return kit(P, lumps);
}
// a column (v11.269): a cliff cut through a flow that ponded thick shows its columnar jointing — the flow shrank as it cooled and cracked into
// prisms, six-sided most often (Earth's proof: the Giant's Causeway, Svartifoss, Los Órganos). A shield is mostly thin flows (the strata);
// only where one ponded thick — a band now and then in the scarp, a caldera's lava lake — does it stand in columns, and a dike, cooling from
// its walls, cracks into columns lying across it (chunks.js placeCliffs: the bands and the dikes). Each column is an instance of one
// hexagonal prism (corner radius 1, from y −1 to its canted top near 1; no bottom: it is in the ground), placed where it stands on the
// ground: the ground cannot cut it (v11.269's first columns were a kit stood in front of the face, and the terrain sliced through them).
// Its collider is the prism's own planes (physics.js HEXP). COLUMN_G silted on its top cap (a vertical column), COLUMN_S not (a dike's lie
// on their sides: their ends face out)
function hexColumnGeo(rg, cant) {
  const pos = [], col = [], ca = rg() * TAU, top = k => 1 - cant * (1 + Math.cos((k * TAU) / 6 - ca)), sh = 1 + (rg() - 0.5) * 0.14;
  const C = k => [Math.cos((k * TAU) / 6), 0, Math.sin((k * TAU) / 6)];
  const tri = (a, b, c, s) => { pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); for (let m = 0; m < 3; m++) col.push(s, s, s); };
  for (let k = 0; k < 6; k++) {
    const a = C(k), b = C((k + 1) % 6), s = sh * (1 + (rg() - 0.5) * 0.12);
    const a0 = [a[0], -1, a[2]], b0 = [b[0], -1, b[2]], a1 = [a[0], top(k), a[2]], b1 = [b[0], top((k + 1) % 6), b[2]];
    tri(a0, a1, b1, s); tri(a0, b1, b0, s);
  }
  for (let k = 1; k < 5; k++) { const a = C(0), b = C(k + 1), c = C(k); tri([a[0], top(0), a[2]], [b[0], top(k + 1), b[2]], [c[0], top(k), c[2]], sh * 1.04); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const HEAP_A = heapGeo(7),
  HEAP_B = heapGeo(19),
  BLOCKS_A = blocksGeo(41),
  BLOCKS_B = blocksGeo(53),
  PILLOW_A = pillowGeo(61),
  PILLOW_B = pillowGeo(67),
  STRATA = strataGeo(23),
  COLUMN_G = rockSilt(merge([part(hexColumnGeo(mulberry(31), 0.04), 0, 0, 0, [0.92, 0.95, 1])])),
  COLUMN_S = merge([part(hexColumnGeo(mulberry(37), 0.03), 0, 0, 0, [0.92, 0.95, 1])]);
const ROCKT = [
  [0.34, 0.37, 0.41],
  [0.3, 0.32, 0.34],
  [0.4, 0.39, 0.37]
]; // basalt, three greys
const PILLOWT = [[0.17, 0.18, 0.2], [0.2, 0.2, 0.21], [0.2, 0.19, 0.18]]; // fresh pillow basalt: its glassy rind near black, one a little brown where the glass has begun to alter (palagonite)
// a rock entry: a kit (geo, lumps, top, foot) or a single block (BOULDER_G with its {d:1} collider), the rock material, the palette. The blocks share
// one geometry (v11.157): the far layer draws them all as one instanced mesh a region (two since v11.269: the surf's, BOULDER_R, worn round with its
// bed flat at BOULDER_BED). v11.269: silted on top (rockSilt); `lie` (settleOn): it lies that share of the way onto the ground's tilt instead of
// any way up — a block on a slope rests on it, not level with its downhill edge in the air
const BOULDER_BED = -0.45,
  BOULDER_G = rockSilt(merge([part(new THREE.DodecahedronGeometry(1, 0), 0, 0, 0, W)])), // the old block (to v11.268, and again after a day worn: the person's pellets), silted: 36 triangles
  BOULDER_R = rockSilt(merge([part(rockGeo(1, mulberry(2718), ROCK_DENT, ROCK_JIT, 1, ROCK_WEAR_SURF, BOULDER_BED), 0, 0, 0, W, {s: [1, 0.85, 1]})])); // the surf's (far.js rocksGen `rd`): worn round, a little flat, its bed flat; 60 triangles
function rock(id, k, o) {
  return Object.assign(
    k ? {id: id, geo: k.geo, lumps: k.lumps, top: k.top, foot: k.foot} : {id: id, geo: BOULDER_G, col: [{d: 1}], lie: 0.75},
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
// the platewood (v11.180, TAXA "The wood"): the greens' canopy on the high islands' rain. The scrub's line, where the rain lets it, grown tall: a
// jointed trunk (the line's signature) that drops its lower whorls as the canopy shades them, and at its top tiers of plates — each a whorl's
// branchlets flattened and webbed into one green sheet, the leaf the land line invented (Earth's broad leaves came the same way, a branch system
// flattened and webbed). The plates lie flat to the sun, the top tier widest, so a crown is a parasol and a stand's crowns meet in a roof. Three
// variants: k 0 a young tree in a gap (two tiers, 0.65 of the height), k 1 the canopy (three tiers), k 2 an emergent (1.2, the top tier wider).
// Height 1 is WOOD.H (22 m) on k 1; the cell scales each to the canopy's height where it stands (chunks.js, FLORA `wood`), so the trees meet the
// shell (scene.js woodGLSL) where they fade. Trunk in WOOD_C.trunk, the plates in white under the instance's leaf tint; 52–66 triangles.
function platewoodB(rg, k) {
  const P = [],
    col = [],
    H = WOOD.H * [0.65, 1, 1.2][k],
    tint = WOOD_C.leaf,
    TR = WOOD_C.trunk.map((v, i) => v / tint[i]), // the trunk's colour under the leaf tint
    r0 = 0.42 * (H / WOOD.H);
  const N = axis(P, {segs: 3, len: H * 0.97, r0: r0, r1: r0 * 0.4, wander: 0.04, lean: 0.07, sides: 4, rib: true, open: true, col: TR}, rg),
    top = N[N.length - 1];
  col.push({a: [0, 0, 0], b: [top.x * 0.6, H * 0.6, top.z * 0.6], r: r0 * 1.1});
  const tiers = k ? [[0.66, 0.24], [0.81, 0.3], [0.96, k === 2 ? 0.42 : 0.36]] : [[0.78, 0.26], [0.96, 0.34]]; // [height, radius] as shares of H
  for (let t = 0; t < tiers.length; t++) {
    const y = tiers[t][0] * H,
      R = tiers[t][1] * H * (0.9 + rg() * 0.2),
      n = 7,
      ph = rg() * TAU,
      c = t === tiers.length - 1 ? [1.06, 1.06, 1.0] : [0.86, 0.88, 0.9], // the top tier the sunlit one, the lower shaded and older
      q = y / H,
      cx = top.x * q,
      cz = top.z * q; // on the trunk's lean
    for (let i = 0; i < n; i++) bladeAt(P, cx, y, cz, R, ((TAU * R) / n) * 0.8, ph + (i / n) * TAU + (rg() - 0.5) * 0.3, 0.16, 1, c, 0.06);
  }
  return {P: P, col: col};
}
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
  // which is where the risers, the scarp, the dike flanks and the rim shed to. sink (v11.269): where the ground meets the block, in its own
  // radii from its centre: about half of it buried (the person's choice, 1 Dec 2026) — to v11.268 0.35–0.45, two thirds under, a flat cap
  // showing; for a day −0.1 to −0.5, a third under, which with the worn block made pellets. Bare rock a little less (−0.1), sand a little more
  // (0.05). The foot's colour reads the same number (scene.js ROCK_FOOT, far.js rocksGen `fl`)
  rock('boulder', null, {farRock: true, s: [1, 4.5], sink: 0, tilt: true, maxSlope: 1.9, per: 330, env: {sub: [0.55, 0.78], young: [0.4, 1]}}), // the fan's boulder field (and a ring round the pit)
  rock('boulder2', null, {farRock: true, s: [1, 4], sink: -0.1, tilt: true, maxSlope: 1.2, per: 60, env: {sub: [0.72, 1]}}), // the odd block on bare rock
  rock('boulder3', null, {farRock: true, s: [1, 3.5], sink: 0.05, tilt: true, maxSlope: 1.9, per: 12, env: {sub: [0.05, 0.5]}}), // the odd one on sand and mud
  rock('talus', null, {farRock: true, s: [0.8, 3.2], sink: 0, tilt: true, maxSlope: 1.2, per: 420, env: {sub: [0.2, 1], young: [0, 0.5]}, face: [14, 6]}), // at the foot of every face: the terraces' risers, the scarp, the dikes, the rim (the fan and the arms have their own rubble)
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
  species('tussock', {mat: MATGL, photo: true, line: 'green', tints: GREENT, s: [0.5, 1.3], per: 1500, env: {h: [1.2, 60]}, field: 0.02, minH: 1.2}, tussockB),
  species('scrub', {mat: MATGL, photo: true, line: 'green', tints: GREENT, s: [0.7, 1.8], tilt: true, per: 110, env: {h: [2, 60], expo: [0, 0.65]}, minH: 2}, scrubB), // v11.86: not on the shore the waves strike — salt-blasted; on the tuff cone that is its windward rim (the cone has its own exposure, world.js CONE)
  species('platewood', {mat: MATWD, tints: [WOOD_C.leaf, [0.3, 0.39, 0.19], [0.35, 0.39, 0.21]], wood: true, air: true, s: [0.85, 1.15], per: 300, minH: 4, maxSlope: 1.3}, platewoodB), // the wood (v11.180): placed by world.js woodAt's cover and scaled to its canopy's height (chunks.js placeFloraType); no env, no card — past FLORA_FAR the terrain's shell is the wood (scene.js woodGLSL)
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
  rock('crag2', HEAP_B, {s: [6, 14], sink: 0.25, per: 18, env: {h: [-300, -150], young: [0.8, 1], heat: [0, 0.05], sub: [0.5, 0.85]}, field: 0.009, fit: [0.35, 0.5], big: true}), // the same, out toward the apron
  rock('crag3', HEAP_B, {s: [4, 10], sink: 0.25, per: 1.5, env: {h: [-300, 3], sub: [0.6, 1]}, face: [16, 8], fit: [0.4, 0.5], big: true}), // a rockfall cone at the foot of a face: the dikes, the risers, the rim
  rock('slab', BLOCKS_A, {s: [6, 14], sink: 0.2, per: 12, env: {h: [-170, -60], young: [0.8, 1], heat: [0, 0.05], sub: [0.5, 0.85]}, field: 0.009, fit: [0.3, 0.55], big: true}), // the slide's coherent blocks, near the scarp
  rock('slab2', BLOCKS_B, {s: [5, 12], sink: 0.2, per: 10, env: {h: [-230, -100], young: [0.8, 1], heat: [0, 0.05], sub: [0.5, 0.85]}, field: 0.009, fit: [0.3, 0.55], big: true}),
  // the pillows (v11.269, pillowGeo): the rift arms and the flows where they ran on under the water (young 0.5–0.85: the arms are 0.7, a flow
  // 0.6 × its share; the fan's broken rock, 0.8 and over, is the slide's), below the surf that would have shattered them into glass sand
  // instead (−20), on hard ground; heaps clustered along the arm as a flow's lobes are. The far layer draws them (big), the rock's material
  rock('pillow', PILLOW_A, {tints: PILLOWT, s: [3, 7], sink: 0.12, per: 8, env: {h: [-700, -20], young: [0.5, 0.85], heat: [0, 0.1], sub: [0.4, 1]}, field: 0.012, fit: [0.35, 0.5], big: true}),
  rock('pillow2', PILLOW_B, {tints: PILLOWT, s: [2.5, 6], sink: 0.12, per: 6, env: {h: [-700, -20], young: [0.5, 0.85], heat: [0, 0.1], sub: [0.4, 1]}, field: 0.012, fit: [0.35, 0.5], big: true}),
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
  rock('ledge', STRATA, {s: [5, 26], per: 0}), // never by density: chunks.js placeCliffs lays it on steep faces (strata since v11.269; the id kept, so its stream is)
  {id: 'column', geo: COLUMN_G, mat: MATROCK, tints: ROCKT, per: 0}, // a ponded flow's column, standing (v11.269): placeCliffs places each one
  {id: 'columnside', geo: COLUMN_S, mat: MATROCK, tints: ROCKT, per: 0} // a dike's, lying across it
];
const FLORA_BY_ID = {};
FLORA.forEach(f => {
  FLORA_BY_ID[f.id] = f;
});
