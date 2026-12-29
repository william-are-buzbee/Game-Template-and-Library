// grow.js — the flora grammar (FLORA.md): eight bauplans (axis, branch, blades, tuft, cup, disc, mound, float), the founder
// lines' detailing (polyp tips, crowns with an eye ring, plated cones), and the species packer: three variants of a species
// baked at load into ONE geometry with a per-vertex `vid`; the cell gives every instance an `aVar` and the vertex shader
// collapses the other two variants to the origin (degenerate triangles: one draw call, no fill). The species themselves
// are in flora.js. Sizes are metres; every builder takes the variant's rng so a species is the same on every visit.
const W=[1,1,1];
function hashStr(s){return WB.hashString(s);} // FNV-1a, @wb/core's since 6 Nov 2026 (the same function)
// pigment(h, line): a weed is the colour of the light it rejects (PLANET, the green gradient), and since TAXA (v11.15) the colour is the
// line's, not the depth's: three photosynthetic lines from three planktonic pigment-kinds, each shading within its own band and
// stopping — greens (green, sunscreen-bright in bright water, olive by −40 and no further), floaters (olive to gold-brown, never
// green), reds (pale pink where they lay lime in bright water, red-purple below, dark at the light's floor). Photosynthetic
// entries (`photo`) take their tint from the ground depth at placement through their `line`; where two lines meet the world reads it.
// A key here is a line's table, and one more: `greenAir`, the greens that stand in air (v11.190; only the tidewood so far — the reed is in air at low tide too).
const PIG={
  green:[[0,[0.36,0.60,0.20]],[15,[0.36,0.60,0.20]],[40,[0.48,0.50,0.18]],[150,[0.46,0.48,0.18]]],
  float:[[0,[0.50,0.50,0.20]],[15,[0.50,0.50,0.20]],[45,[0.56,0.46,0.17]],[80,[0.56,0.38,0.14]],[150,[0.50,0.34,0.14]]],
  red:[[0,[0.80,0.58,0.62]],[18,[0.80,0.58,0.62]],[50,[0.50,0.18,0.30]],[120,[0.40,0.13,0.24]],[150,[0.34,0.11,0.20]]],
  greenAir:[[0,[0.35,0.47,0.21]],[150,[0.35,0.47,0.21]]]}; // the greens standing in air (v11.190, the tidewood): no water over them, so not the water's table and none of its sunscreen boost (PIG_BOOST) — one colour, between the greens' shallow one and the wood's leaf (world.js WOOD_C.leaf, test/leaf.js). The person, 20 Nov 2026: the tidewood at the greens' 0–15 m ×1.22, [0.44, 0.73, 0.24], "too neon or bright" beside the wood; of six tried in the game, this midpoint of the two they liked
const PIG_BOOST={green:0.22,float:0.22,red:0.1,greenAir:0}; // the sunscreen brightening in bright water (over the top 8 m, gone by 25), by line
function pigment(h,line){const d=clamp(-h,0,150),T=PIG[line]||PIG.green;let c=T[T.length-1][1];
  for(let i=1;i<T.length;i++)if(d<=T[i][0]){const a=T[i-1],b=T[i],t=(d-a[0])/(b[0]-a[0]||1);c=[lerp(a[1][0],b[1][0],t),lerp(a[1][1],b[1][1],t),lerp(a[1][2],b[1][2],t)];break;}
  const v=1+(line in PIG_BOOST?PIG_BOOST[line]:0.22)*smooth(25,8,d);return [c[0]*v,c[1]*v,c[2]*v];}
// The weed on a reef (v11.444, CORAL.md "The colours"; the person, 29 Dec 2026: "Yes go ahead and change the weed"). Over the stands' muted colours (world.js reefHue) the greens' sunscreen green was the loudest thing in the bay. Where a reef does well the water is poor and a weed is short of nitrogen: it is pale
// and olive there, no bright green, and what grows on its blades is what grows round it. So on a reef a weed loses `sat` of its green, takes `hue` of its stand's colour at its own lightness, and is `dim` as light. line: how much of that each line has (the reds, limed, are the reef's own); top: over the lowest tides there is no reef to match, m. c itself where there is none, or the water is rich (world.js reefRound, v11.447)
const RW={sat:0.42,hue:0.34,dim:0.86,line:{green:1,float:0.7},top:[-2,-5]};
function reefWeed(c,x,z,h,line){const a=RW.line[line]||0,w=a>0?a*reefRound(x,z)*smooth(RW.top[0],RW.top[1],h):0;if(!(w>0))return c;const L=0.3*c[0]+0.59*c[1]+0.11*c[2],T=reefHue(x,z,true),k=L/(0.3*T[0]+0.59*T[1]+0.11*T[2]),s=w*RW.sat,q=w*RW.hue,d=1-w*(1-RW.dim);return [0,1,2].map(i=>lerp(lerp(c[i],L,s),T[i]*k,q)*d);}
// ---------- the ecotype by exposure (v11.67, SEAFLOOR §2) ----------
// The variant index was a free per-instance channel: species() packs three, the cell drew one at random and nothing drove it. An `eco`
// species draws it from the wave exposure at the instance instead — k 0 sheltered, 1 the middle, 2 exposed — and its builder reads k as the
// kelps do (Macrocystis, Ecklonia, Saccharina: a surf coast grows the same lineage short, thick, narrow-bladed and heavy at the holdfast;
// shelter grows it long, broad and thin, all blade). `expo` carries the wave base already (world.js: it fades out by −30), so below it a forest
// is sheltered whatever its coast and the coasts differ where they should, in the top 25 m — which is where the giant's coasts and ours differ
// in their fields. ECO_MIX jitters the thresholds so a coast is not a hard line; the draw is the one the cell made before, so no cell's stream
// moves. A species with no reason to read the waves (a vent mat, a sac) keeps the random pick. The three stay one geometry: the cost is nothing.
const ECO_LO=0.22,ECO_HI=0.5,ECO_MIX=0.24; // expo under ECO_LO sheltered, over ECO_HI exposed; each instance's thresholds wander ±ECO_MIX/2
function ecoK(expo,u){const e=expo+(u-0.5)*ECO_MIX;return e<ECO_LO?0:e<ECO_HI?1:2;}
// v11.116 (analysis_flora_diversity §5.3): the ecotype reads the water's motion, not the waves alone — the waves' or the current's, the more
// (placeFloraType: max(expo, ECO_FLOW × flow)). Below the wave base (expo 0 by −30) every forest was the sheltered form; there the current
// runs 0.27–0.51 (quartiles, hard fed ground at −30 to −80), and a current-swept kelp grows the surf's narrow blades as a wave-swept one does
const ECO_FLOW=0.8;
// ---------- storm clearings (v11.120, analysis_flora_diversity §5.7; the person, 12 Nov 2026: "YES ... the other two as well") ----------
// The reef top and the forest were each one even stand. On Earth a storm every decade or so clears patches of the exposed shallows — the
// polyps broken to rubble, the kelp torn out to its holdfast — and they grow back in an order: the turfs, the crusts and the lime chain at
// once, the kelp's young within a year or two, the canopy in a few, the reef's polyps over decades. So at any time the exposed shallows are a
// mosaic of patches of every age. DIST: the patches (fbm at `f`, ~60 m) cover a share of the ground by the waves' exposure (`expo`) and the
// storm's reach in depth (`h`); each patch's age is a second fbm, 0 just cleared, 1 grown back. A species' `succ` [lo, hi] is the age it
// needs (placeFloraType scales its chance by smooth(lo, hi, age)); the pioneers have none. Read at placement only, no state, no rng.
const DIST={f:0.018,share:0.5,expo:[0.3,0.85],h:[-35,-4]};
function distAge(x,z,expo,h){const w=DIST.share*smooth(DIST.expo[0],DIST.expo[1],expo)*smooth(DIST.h[0],DIST.h[1],h);if(w<=0)return 1;const t=0.25+0.5*w,v=fbm(x*DIST.f+151,z*DIST.f+313,2),inP=smooth(t+0.03,t-0.03,v);if(inP<=0)return 1;
  const a=clamp((fbm(x*DIST.f*1.7+517,z*DIST.f*1.7+91,1)-0.3)/0.4,0,1);return lerp(1,a,inP);}
// the clone (v11.116): a runner species' variant is its patch's — a meadow spreads from one plant, so it is one habit; the patches of
// `clone` frequency (~1/fq m) are thirds of the ground by fbm's terciles, the edges jittered by the draw the cell made anyway
function cloneK(x,z,fq,u){const n=fbm(x*fq+11,z*fq+97,2)+(u-0.5)*0.06;return n<0.45?0:n<0.55?1:2;}
// ---------- the tint by the place's chemistry (v11.67) ----------
// tintBy(h,f,photo): PLANET's shell-colour rule read by the sessile life — a stain laid over the instance's tint (the pigment's, or the list's
// pick) by the fields at its base: fresh basalt (`young`) puts dissolved iron in the water, so the animal forms go darker and rust (the
// hingeshells' `d` and `rust` coat classes, creatures_spec.js coatClassAt) and the weeds dull (iron stains a blade); the vents' heat (`heat`)
// whitens and yellows toward the sulfur mats; the surf's shallow rock where the lime rind lays its lime (h, sub, expo — the class `lime`)
// creams. Each stain is a colour and a cover (its knob × the field, smoothed in from the field's ordinary range); several lay in order and
// compose to one [r,g,b,cover] the cell mixes into the tint before the jitter. Where the fields are ordinary it returns null: the default look
// is untouched, and it costs nothing there. The rock keeps the terrain's colour (never stained); a surface float has no ground chemistry.
const TINT_CHEM={rust:[0.44,0.25,0.12],rustK:0.55,dull:[0.36,0.33,0.22],dullK:0.45,sulfur:[1.0,0.94,0.62],sulfurK:0.7,cream:[0.92,0.86,0.72],creamK:0.4}; // the stains and their cover at a field of 1
function tintBy(h,f,photo){const yg=smooth(0.15,0.6,f[FI.young]),ht=smooth(0.1,0.5,f[FI.heat]),lm=photo?0:smooth(-30,-22,h)*smooth(0.45,0.65,f[FI.sub])*smooth(0.25,0.45,f[FI.expo])*smooth(0.62,0.42,f[FI.nut]); // lime: the shells' rule, never a blade's, and only in clear poor water (the forest's fed water at (330,0), nut 0.59, is not it; the coat class lacks this term — seen 16 Sep 2026: the stipes went yellow)
  if(yg<0.02&&ht<0.02&&lm<0.02)return null;const T=TINT_CHEM;let r=0,g=0,b=0,keep=1;
  const lay=(c,a)=>{if(a<=0)return;r=r*(1-a)+c[0]*a;g=g*(1-a)+c[1]*a;b=b*(1-a)+c[2]*a;keep*=1-a;};
  lay(photo?T.dull:T.rust,yg*(photo?T.dullK:T.rustK));lay(T.sulfur,ht*T.sulfurK);lay(T.cream,lm*T.creamK);
  const t=1-keep;if(t<0.01)return null;return [r/t,g/t,b/t,t];}
// ---------- the ground cover by its zone (v11.296, LAND.md "The ground cover") ----------
// The land's state a vertex (chunks.js TC_L, ch.lz): LZ's keys, LZN floats — the development (AGE_D), the rain index, the wood's cover, the cloud band's
// share, the share over the inversion, the bog's, the wind's load (v11.299) (world.js woodAt). A land species' `land` is the best of a list of envelopes over it (landEnv, at the
// species): each a plateau [lo, hi, e] a key, soft over e (default 15% of the range, as envW), times its k (default 1) — compiled to [k, key, lo, hi, e, …].
// Its `lc` is its line's colours: wet and dry by the rain (the turf's split), then the zones' shifts as the crowns take them (zoneTint).
const LZ={dv:0,r:1,wc:2,cl:3,hi:4,bog:5,wd:6},LZN=7; // wd (v11.299): the wind's load (world.js _wd.wind), the split ribbon's
function landEnv(E){return E.map(e=>{const a=[e.k===undefined?1:e.k];for(const k in e){if(k==='k')continue;const r=e[k];a.push(LZ[k],r[0],r[1],r[2]!==undefined?r[2]:(r[1]-r[0])*0.15);}return new Float64Array(a);});}
function lzAt(ch,x,z){return (clamp(Math.round((z-ch.z0)/STEP),0,CH_RES)*GR+clamp(Math.round((x-ch.x0)/STEP),0,CH_RES))*LZN;} // a try's nearest vertex, as the ground's colour reads it
function landW(L,E,o){let b=0;for(let j=0;j<E.length;j++){const e=E[j];let w=e[0];
    for(let i=1;i<e.length&&w>0;i+=4){const v=L[o+e[i]],lo=e[i+1],hi=e[i+2],d=e[i+3];if(v<lo)w*=clamp(1-(lo-v)/d,0,1);else if(v>hi)w*=clamp(1-(v-hi)/d,0,1);}
    if(w>b)b=w;}
  return b;}
function lcJit(u){const q=0.86+u*0.26;return [q,q,q];} // a ground plant's brightness (v11.296): one draw, its own stream's — poolAdd's three per channel turned a grey moss purple or teal
// zoneTint(C, L, o, out): a ground plant's colour (or the turf's: chunks.js terrainColor) — its dry colour to its wet by the rain (smooth(0.38, 0.6), the turf's
// hay to grass), a bog's colour where it has one (C.bog, by the bog's share), the cloud band's darker leaf and coat of mats (WOOD_Z leafK, moss, mossK, as
// the crowns), and the grey of hairs over the inversion (hairK, hairL) — on young ground too by C.hy of the crowns' young term (a fern has none; a moss's
// hair-points and a grass's felt do). C: {wet, dry, bog, hy}
function zoneTint(C,L,o,out){const Z=WOOD_Z,t=smooth(0.38,0.6,L[o+1]),cl=L[o+3],bg=C.bog?L[o+5]:0,P=Math.max(L[o+4],C.hy*Z.hairYK*smooth(Z.hairY[0],Z.hairY[1],L[o]))*Z.hairK;
  for(let i=0;i<3;i++){let v=lerp(C.dry[i],C.wet[i],t);if(bg>0)v=lerp(v,C.bog[i],bg);out[i]=lerp(v,v*Z.leafK*(1-Z.mossK)+Z.moss[i]*Z.mossK,cl);}
  const y=(0.2126*out[0]+0.7152*out[1]+0.0722*out[2])*Z.hairL;for(let i=0;i<3;i++)out[i]=lerp(out[i],y,P);
  return out;}
// flowYaw(x,z): tidal current runs along the contours; a `flow` entry turns its plane (local x-y, normal z) across it, so a slope of
// fans all facing the same way reads as current. Flat ground gets a slow noise field the whole flat agrees with.
function flowYaw(x,z){const gx=(sampleH(x+2,z)-sampleH(x-2,z))/4,gz=(sampleH(x,z+2)-sampleH(x,z-2))/4;
  if(Math.hypot(gx,gz)<0.06)return fbm(x*0.003+7,z*0.003+3,2)*TAU*2;return Math.atan2(-gz,gx);}
// ---------- bauplans: each pushes parts into P ----------
// axis: a segmented stem from the origin up. segs, len, r0 (base radius), r1 (top), wander, lean, bend (a constant drift: an elbow),
// rib (alternate flares), sides, open, col, x/y/z (where it starts). Returns its nodes {x,y,z,t,r,d} (t 0..1 along it; the last is the tip).
function axis(P,o,rg){const N=[],L=o.len/o.segs,wd=o.wander||0;let x=o.x||0,y=o.y||0,z=o.z||0,dx=(rg()-0.5)*(o.lean||0),dz=(rg()-0.5)*(o.lean||0);
  for(let k=0;k<o.segs;k++){const t=k/o.segs,r=lerp(o.r0,o.r1,t),r2=lerp(o.r0,o.r1,(k+1)/o.segs);dx+=(rg()-0.5)*wd+(o.bend||0);dz+=(rg()-0.5)*wd;
    const v=V3(dx,1,dz).normalize().multiplyScalar(L);N.push({x:x,y:y,z:z,t:t,r:r,d:v.clone().normalize()});
    P.push(part(G.cyl(r2*(o.rib?(k%2?1.14:0.9):1),r*(o.rib?(k%2?0.9:1.14):1),L*1.04,o.sides||5,!!o.open),x+v.x/2,y+v.y/2,z+v.z/2,o.col||W,{dir:v}));x+=v.x;y+=v.y;z+=v.z;}
  N.push({x:x,y:y,z:z,t:1,r:o.r1,d:V3(dx,1,dz).normalize()});return N;}
function nodeAt(N,t){return N[Math.min(N.length-1,Math.max(0,Math.round(t*(N.length-1))))];}
// one blade: a strip of `segs` quads from (x,y,z), drooping along its length. Euler YXZ: droop first, then spin (the kelp frond's order).
// a0: the angle above horizontal it leaves at (default -droop/2, so a frond off a stipe starts level); a blade a float lifts starts near vertical
function bladeAt(P,x,y,z,len,w,yaw,droop,segs,col,a0){const L=len/segs,cy=Math.cos(yaw),sy=Math.sin(yaw);let bx=0,by=0,a=a0===undefined?-droop*0.5:a0;
  for(let k=0;k<segs;k++){const pg=G.plane(L,w*(1-0.45*k/segs));pg.rotateX(-HPI);pg.translate(L/2,0,0);
    P.push(part(pg,x+cy*bx,y+by,z-sy*bx,col,{r:[0,yaw,a],order:'YXZ'}));bx+=Math.cos(a)*L;by+=Math.sin(a)*L;a-=droop/segs;}
  return V3(x+cy*bx,y+by,z-sy*bx);} // where it ends (a float goes there)
// blades along an axis: from,to (t range), count, len, w, droop, segs, spin 'spiral'|'two'|'whorl' (+whorl n), twist, taper (shorter up top), col
function blades(P,N,o,rg){for(let i=0;i<o.count;i++){const t=lerp(o.from,o.to,o.count>1?i/(o.count-1):0),n=nodeAt(N,t),g=o.taper?lerp(1,o.taper,t):1;
    const yaw=o.spin==='two'?(i%2)*Math.PI+(o.twist||0)+(rg()-0.5)*0.3:o.spin==='whorl'?(i%o.whorl)/o.whorl*TAU+Math.floor(i/o.whorl)*0.7:i*2.4+rg()*0.5;
    bladeAt(P,n.x,n.y,n.z,o.len*g*(0.85+rg()*0.3),o.w*g,yaw,o.droop||0,o.segs||1,o.col||W);}}
// branch: recursive. levels, kids (per level), angle, ratio, planar (0 a bush .. 1 a fan in the x-y plane), taper, sides, col, col2 (the
// last level's, the outer twigs: v11.235, the fan's pale polyps), tip(P,at,r,rg) on the last level, colLevels (capsules pushed to `out` for levels up to it)
function branch(P,o,rg,base,dir,len,r,level,out){const v=dir.clone().multiplyScalar(len),tip=base.clone().add(v);
  P.push(part(G.cyl(r*(o.taper||0.7),r,len*1.04,o.sides||5,true),base.x+v.x/2,base.y+v.y/2,base.z+v.z/2,level>=o.levels&&o.col2||o.col||W,{dir:v}));
  if(out&&level<=(o.colLevels===undefined?1:o.colLevels))out.push({a:[base.x,base.y,base.z],b:[tip.x,tip.y,tip.z],r:r*1.4});
  if(level>=o.levels){if(o.tip)o.tip(P,tip,r,rg);return;}
  const k=o.kids[Math.min(level,o.kids.length-1)],e1=V3(0,0,1).cross(dir).normalize(),e2=dir.clone().cross(e1).normalize();
  for(let i=0;i<k;i++){const ph=lerp(rg()*TAU,(i%2?0:Math.PI)+(rg()-0.5)*0.5,o.planar||0),an=o.angle*(0.7+rg()*0.6);
    const nd=dir.clone().multiplyScalar(Math.cos(an)).add(e1.clone().multiplyScalar(Math.cos(ph)*Math.sin(an))).add(e2.clone().multiplyScalar(Math.sin(ph)*Math.sin(an))).normalize();
    branch(P,o,rg,tip,nd,len*o.ratio*(0.8+rg()*0.4),r*(o.taper||0.7),level+1,out);}}
// tuft: n blades (vertical planes, the grass way) or rods (thin boxes) from a point. n, len, w, spread (lean), curl (rods kink), jit, col
function tuft(P,o,rg,x0,y0,z0){for(let i=0;i<o.n;i++){const a=rg()*TAU,lean=rg()*o.spread,len=o.len*(0.7+rg()*0.6),x=x0+(rg()-0.5)*(o.jit||0),z=z0+(rg()-0.5)*(o.jit||0);
    if(o.rod){const v=V3(Math.sin(lean)*Math.cos(a),Math.cos(lean),Math.sin(lean)*Math.sin(a)).multiplyScalar(len);P.push(part(G.box(o.w,len,o.w),x+v.x/2,y0+v.y/2,z+v.z/2,o.col||W,{dir:v}));
      if(o.curl){const v2=V3(v.x*0.5+Math.cos(a+1.6)*len*0.5,v.y*0.35,v.z*0.5+Math.sin(a+1.6)*len*0.5).normalize().multiplyScalar(len*0.6);P.push(part(G.box(o.w*0.8,len*0.6,o.w*0.8),x+v.x+v2.x/2,y0+v.y+v2.y/2,z+v.z+v2.z/2,o.col||W,{dir:v2}));}}
    else P.push(part(G.plane(o.w,len),x,y0+Math.cos(lean)*len/2,z,o.col||W,{r:[Math.sin(a)*lean,a,Math.cos(a)*lean]}));}}
// cup: a lathe. h, rm (mouth), rw (waist), rb (base), lip, sides, closed (a bulb with a slit), inner (a second wall inside), col, col2
function cup(P,o,rg,x,y,z){const pts=[[o.rb*0.6,0],[o.rb,o.h*0.08],[o.rw,o.h*0.45],[o.rm*0.92,o.h*0.85],[o.rm*(1+(o.lip||0)),o.h]];
  if(o.closed)pts.push([o.rm*0.55,o.h*1.1],[0.02,o.h*1.16]);else pts.push([o.rm*0.8,o.h*0.97],[o.rm*0.55,o.h*0.9]);
  P.push(part(G.lathe(pts,o.sides||7),x,y,z,o.col||W));
  if(o.inner)P.push(part(G.lathe([[o.rm*0.4,o.h*0.45],[o.rm*0.72,o.h*0.92],[o.rm*0.62,o.h*0.99]],o.sides||7),x,y,z,o.col2||o.col||W));}
// disc: a plate. r, th, sides, studs (polyp studs on top), col, col2
function disc(P,o,rg,x,y,z){P.push(part(G.cyl(o.r,o.r*0.9,o.th,o.sides||8),x,y,z,o.col||W));
  if(o.studs)for(let i=0;i<o.studs;i++){const a=i/o.studs*TAU+rg()*0.5,d=o.r*(0.25+rg()*0.65);P.push(part(G.cone(o.th*0.9,o.th*1.8,4),x+Math.cos(a)*d,y+o.th*1.3,z+Math.sin(a)*d,o.col2||o.col||W));}}
// mound: a squashed sphere in growth bands (each band a slightly smaller, lifted sphere in its own shade). r, sq (height over r), bands, spines, col, col2
function mound(P,o,rg,x,y,z){const nb=o.bands||1;
  for(let k=0;k<nb;k++){const f=1-k/nb*0.5,sh=k%2?0.9:1.06;P.push(part(G.sph(o.r*f,o.sw||7,o.sh||5),x+(rg()-0.5)*o.r*0.15,y+o.r*o.sq*k/nb*0.75,z+(rg()-0.5)*o.r*0.15,[o.col[0]*sh,o.col[1]*sh,o.col[2]*sh],{s:[1,o.sq,1]}));}
  if(o.spines)for(let i=0;i<o.spines;i++){const a=rg()*TAU,el=rg()*1.3,v=V3(Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el)),L=o.r*(0.7+rg()*0.7);
    P.push(part(G.cone(o.r*0.1,L,4),x+v.x*(o.r*0.9+L/2),y+v.y*(o.r*o.sq*0.9+L/2),z+v.z*(o.r*0.9+L/2),o.col2||o.col,{dir:v}));}}
// a hanging line from (x,0,z): segments so the sway bends it. kind 0 a rod, 1 knotted, 2 bulb-tipped, 3 forked (the colonies' fishing
// lines). drift: how far the line trails along local +z per unit of depth — a line in a current streams downstream (the instance is
// yawed by flowYaw so local +z is the current's direction: chunks.js currentAt uses the same convention)
function line(P,x,z,L,kind,rg,segs,w,col,knob,drift){let sx=x,sy=0,sz=z,dx=(rg()-0.5)*0.35,dz=(drift||0)*(0.8+rg()*0.4)+(rg()-0.5)*0.2;const len=L/segs;
  for(let k=0;k<segs;k++){dx+=(rg()-0.5)*0.25;dz+=(rg()-0.5)*0.25;const v=V3(dx,-1,dz).normalize().multiplyScalar(len),ww=w*(1-0.5*k/segs);
    P.push(part(G.box(ww,len*1.03,ww),sx+v.x/2,sy+v.y/2,sz+v.z/2,col,{dir:v}));sx+=v.x;sy+=v.y;sz+=v.z;
    if(kind===1&&k<segs-1)P.push(part(G.sph(ww*1.9,5,4),sx,sy,sz,knob));
    if(kind===3&&k===Math.floor(segs*0.55))for(const sg of [1,-1]){const bv=V3(dx+sg*0.7,-1,dz-sg*0.4).normalize().multiplyScalar(len*1.4);P.push(part(G.box(ww*0.8,len*1.4,ww*0.8),sx+bv.x/2,sy+bv.y/2,sz+bv.z/2,col,{dir:bv}));}}
  if(kind===2)P.push(part(G.sph(w*3.2,6,5),sx,sy-w*2,sz,knob,{s:[1,1.3,1]}));}
// ---------- the jointed line on land (v11.298, LAND.md "The forms' places"; v11.297's grove first) ----------
// yaw turns +x toward -z (bladeAt's convention), el up from level
function jDir(yaw,el){return V3(Math.cos(el)*Math.cos(yaw),Math.sin(el),-Math.cos(el)*Math.sin(yaw));}
// a rod from a to b, its radius r0 at a and r1 at b, s sides, open
// The wood's middle copy (v11.335, the person 15 Dec 2026, LAND.md "The far trees" 3; grow.js midVariants): while JMID.on the jointed kit builds the
// same tree with less — a limb under minR m of radius not at all (0.4 m across: about a pixel past the real tree's cut, ~0.3 m at 220 m), no node bands,
// a plate's fan of five ribs as one triangle over its first and last (rib) for four, and every third leaf (leaf); 0.12, 2 and 2 were twice the vertices
// and showed nothing more at 300 m. Nothing here draws from the
// builder's stream, so the tree is the same tree, limb for limb, with fewer facets. Off everywhere else
const JMID={on:false,minR:0.2,rib:4,leaf:3,n:0};
function jSeg(P,a,b,r0,r1,s,col){if(JMID.on&&Math.max(r0,r1)<JMID.minR)return;const v=b.clone().sub(a),L=v.length();if(L<1e-4)return;P.push(part(G.cyl(r1,r0,L*1.03,s,true),(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,col,{dir:v}));}
// a node's ring: k its swelling over the stem, hk its height over the stem's radius (the person, 8 Dec 2026, of the grove's thickest: "the bands get too thick")
function jRing(P,p,d,r,s,k,hk,col){if(JMID.on)return;const t=Math.min(1,J_BAND.r/r);P.push(part(G.cyl(r*(1+(k-1)*t),r*(1+(k-1)*t),Math.max(0.03,Math.min(r*hk,J_BAND.h)),s,true),p.x,p.y,p.z,col,{dir:d}));} // v11.298: a thick member's band no taller than J_BAND.h and its swell eased past J_BAND.r
const J_BAND={h:0.09,r:0.25}; // m: the node band's most height, and the radius past which its swelling eases (the person, 8 Dec 2026, of the thick candelabras: "the bands get too thick and it looks weird on those")
// a plate (the line's leaf, LAND.md): a fan of `ribs` over `span` radians, the odd ribs `lob` shorter and lifted or dropped by `pleat` (a folded fan's
// pleats), the rim `droop` below the stalk. mid: a ring at half the reach, so the droop bends (the grove's; three times the triangles); two: both faces
// wound, for a material that draws one (the wood's, MATWD, draws both)
function plateGeo(R,span,ribs,droop,pleat,lob,rg,mid,two){const M=[],T=[],O=[0,0,0],A=[];
  for(let i=0;i<ribs;i++){const a=-span/2+span*i/(ribs-1)+(rg()-0.5)*0.06,c=Math.cos(a),s=Math.sin(a),L=R*(0.88+rg()*0.24)*(i%2?lob:1),pl=(i%2?1:-1)*pleat*L;
    M.push([c*L*0.5,-droop*0.12*L+pl*0.5,-s*L*0.5]);T.push([c*L,-droop*0.45*L+pl,-s*L]);}
  const t=(p,q,r)=>{A.push(p[0],p[1],p[2],q[0],q[1],q[2],r[0],r[1],r[2]);if(two)A.push(r[0],r[1],r[2],q[0],q[1],q[2],p[0],p[1],p[2]);};
  const st=JMID.on&&!mid?JMID.rib:1; // v11.335: the middle copy's plate, its ribs every st-th
  for(let i=0;i<ribs-1;i+=st){const j=Math.min(ribs-1,i+st);if(mid){t(O,M[i],M[j]);t(M[i],T[i],T[j]);t(M[i],T[j],M[j]);}else t(O,T[i],T[j]);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));return g;}
// a plate at p, turned yaw and pitched; o: span, ribs, droop, pleat, lob, mid, two (plateGeo)
function plateAt(P,p,yaw,pitch,R,col,rg,o){P.push(part(plateGeo(R,o.span||2.4,o.ribs||5,o.droop===undefined?0.5:o.droop,o.pleat||0.03,o.lob||0.8,rg,!!o.mid,!!o.two),p.x,p.y,p.z,col,{r:[0,yaw,pitch],order:'YXZ'}));}
// a point along a trunk's nodes (axis) at t, 0..1, and its radius there
function jAt(N,t){const f=t*(N.length-1),i=Math.min(N.length-2,Math.floor(f)),u=f-i;return {p:V3(lerp(N[i].x,N[i+1].x,u),lerp(N[i].y,N[i+1].y,u),lerp(N[i].z,N[i+1].z,u)),r:lerp(N[i].r,N[i+1].r,u)};}
// two unit vectors square to d and to each other
function jPerp(d){const a=Math.abs(d.y)<0.9?V3(0,1,0):V3(1,0,0),u=a.clone().cross(d).normalize(),v=d.clone().cross(u).normalize();return [u,v];}
// ---------- the lines' detailing ----------
const PTIP=[1.18,1.18,1.12],EYE=[0.06,0.06,0.09];
// polyps: a cup on every twig
function polypTip(P,at,r){P.push(part(G.cyl(r*1.6,r*0.6,r*1.6,5,true),at.x,at.y+r*0.5,at.z,PTIP));}
// crowns (sessile ringmouths): n arms as two-segment chains of tapering boxes opening up and out, an eye ring round the rim.
// plane: the arms fan in the x-y plane (a crown across the flow); else radial. n, len, w, spread (radians, half-angle for a fan), rim, col;
// lite (v11.182, a knoll's twenty crowns, reef.js): each arm two three-sided prisms and no eye ring — 60 triangles to the full crown's 162
function crown(P,at,o,rg){for(let i=0;i<o.n;i++){const ph=o.plane?lerp(-1,1,o.n>1?i/(o.n-1):0.5)*o.spread:i/o.n*TAU+rg()*0.3,el=0.4+rg()*0.5;
    const dirAt=k=>(o.plane?V3(Math.sin(ph*(1+0.5*k)),Math.cos(ph*(1+0.5*k)),0):V3(Math.cos(ph)*Math.cos(el-0.5*k),Math.sin(el-0.5*k)+0.2,Math.sin(ph)*Math.cos(el-0.5*k))).normalize();
    let p=at.clone(),w=o.w;const L=o.len/2;
    for(let k=0;k<2;k++){const v=dirAt(k).multiplyScalar(L);P.push(part(o.lite?G.cyl(w*0.5,w*0.62,L*1.05,3,true):G.box(w,L*1.05,w),p.x+v.x/2,p.y+v.y/2,p.z+v.z/2,o.col,{dir:v}));p.add(v);w*=0.62;}}
  if(o.lite)return;const ne=o.n+2;for(let i=0;i<ne;i++){const a=i/ne*TAU,v=V3(Math.cos(a),0.7,Math.sin(a));P.push(part(G.cone(o.w*0.5,o.w*0.55,3),at.x+Math.cos(a)*o.rim,at.y+o.w*0.15,at.z+Math.sin(a)*o.rim,EYE,{dir:v}));}}
// cones (sessile hingeshells): a plated cone — stacked six-sided rings in alternate shades so the seams show — open at the top, comb legs out of it. r, h, plates, legs, col, col2, col3
function coneShell(P,o,rg,x,y,z){let yy=y,r=o.r;const hp=o.h/o.plates;
  for(let k=0;k<o.plates;k++){P.push(part(G.cyl(r*0.76,r*1.04,hp*1.06,6,true),x,yy+hp/2,z,k%2?o.col2:o.col));yy+=hp;r*=0.76;}
  tuft(P,{n:o.legs,len:o.h*0.9,w:o.r*0.55,spread:0.9,col:o.col3},rg,x,yy,z);}
// ---------- the packer ----------
function packVariants(geos){const pos=[],nor=[],col=[],vid=[];
  geos.forEach((g,k)=>{const p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color.array;for(let i=0;i<p.length;i++){pos.push(p[i]);nor.push(n[i]);col.push(c[i]);}for(let i=0;i<p.length/3;i++)vid.push(k);g.dispose();});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('vid',new THREE.Float32BufferAttribute(vid,1));return g;}
// ---------- the variants pulled (v11.187, DESIGN "The flora's vertices") ----------
// The packed geometry draws every instance's three variants and throws two away in the vertex shader (scene.js VAR_COLLAPSE): two thirds of every
// plant's vertex work, at every distance, under every pool. So on WebGL2 a species draws a geometry of n vertices — its largest variant's count, each
// vertex carrying only its number (aPull: the species' first vertex + i, and n) — and the vertex shader fetches vertex i of the instance's own variant
// (aVar) from one float texture that holds every species' variants (scene.js VPULL_TEX, VPULL_GLSL): three texels a vertex — position, normal, colour,
// the attributes' own floats, so the same triangles and the same pixels at a third of the vertices, one draw a species as before. A variant shorter than
// n is padded with vertices whose position's w is 1 (they leave at once, as a collapsed one did). WebGL1, or VPULL.on false: the packed geometry as before.
const VPULL={on:true,row:680}; // row: vertices a texture row (three texels each: 2040 wide, inside the 2048 every WebGL2 allows)
function vpullPack(F){ // every entry of F with a packed geometry (a `vid` attribute) → {data (RGBA floats, three texels a vertex), rows, at: Map(entry → {b: its first vertex, n: its stride, c: the variants' counts})}
  const at=new Map();let tot=0;
  for(const f of F){const g=f.geo;if(!g||!g.attributes||!g.attributes.vid||at.has(f))continue;const v=g.attributes.vid.array,c=[0,0,0];for(let i=0;i<v.length;i++)c[v[i]]++;const n=Math.max(c[0],c[1],c[2]);at.set(f,{b:tot,n:n,c:c});tot+=3*n;}
  const rows=Math.max(1,Math.ceil(tot/VPULL.row)),data=new Float32Array(VPULL.row*rows*12);
  for(const [f,a] of at){const A=f.geo.attributes,P=A.position.array,N=A.normal.array,C=A.color.array,v=A.vid.array,X=A.next?A.next.array:null,s=[0,0,0];
    for(let i=0;i<v.length;i++){const k=v[i],o=(a.b+k*a.n+(s[k]++))*12;data[o]=P[i*3];data[o+1]=P[i*3+1];data[o+2]=P[i*3+2];data[o+4]=N[i*3];data[o+5]=N[i*3+1];data[o+6]=N[i*3+2];data[o+8]=C[i*3];data[o+9]=C[i*3+1];data[o+10]=C[i*3+2];if(X){data[o+7]=X[i*2];data[o+11]=X[i*2+1];}}
    for(let k=0;k<3;k++)for(let i=a.c[k];i<a.n;i++)data[(a.b+k*a.n+i)*12+3]=1;} // the padding: gone
  return {data:data,rows:rows,at:at};}
// The split (v11.242): a pulled species still runs every instance at its largest variant's count, the rest of the vertices padding that leaves at once —
// the strap's beaded variant is ~640 vertices and its two blade tufts ~70, so two thirds of its instances pay nine times their own work. Where the
// variants are that uneven, the species draws two pools: its light variants' instances at their own largest count (f.split.geo), the rest at the whole
// n. The same instances, matrices, tints and pixels; one draw more (and its shadow's). `min`: the share of the species' vertex work the split must save,
// reckoned with its three variants equally common (where they are not, chunks.js poolSplit's census in the test says what it saved).
const VSPLIT={on:true,min:0.3};
function vsplitOf(a){if(!VSPLIT.on)return null;const c=a.c,o=[0,1,2].sort((x,y)=>c[x]-c[y]);let best=null; // the light set: the smallest variant, or the two smallest
  for(let m=1;m<3;m++){const nl=c[o[m-1]],save=m/3*(1-nl/a.n);if(save>=VSPLIT.min&&(!best||save>best.save)){let h=0;for(let j=m;j<3;j++)h|=1<<o[j];best={n:nl,heavy:h,save:save};}}
  return best;} // {n: the light pool's count, heavy: the heavy variants' bits, save} or null
function vpullGeo(a,m){const k=m||a.n,g=new THREE.BufferGeometry(),q=new Float32Array(k*2);for(let i=0;i<k;i++){q[i*2]=a.b+i;q[i*2+1]=a.n;} // position: k zeros, only for three's count (the shader never reads it); k the stride n, or fewer for a split species' light pool (v11.242, VSPLIT)
  g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(k*3),3));g.setAttribute('aPull',new THREE.Float32BufferAttribute(q,2));return g;}
// species(id, fields, build): three variants of one species (build(rg,k) → {P, col, pads}), packed. `top` is the tallest variant's
// highest point (the surface cap in placeFloraType); `vars[k]` carries the variant's own colliders and pads; `pads:true` on the entry
// says the cell must give the instances a dip attribute.
function species(id,f,build){const vars=[],geos=[];let top=0,hasPads=false;
  for(let k=0;k<3;k++){const rg=mulberry(hashStr(id)+k*7919),v=build(rg,k),g=merge(v.P),pa=g.attributes.position.array;let t=0;for(let i=1;i<pa.length;i+=3)if(pa[i]>t)t=pa[i];
    vars.push({col:v.col||null,pads:v.pads||null});geos.push(g);if(t>top)top=t;if(v.pads)hasPads=true;}
  const e=Object.assign({id:id,geo:packVariants(geos),vars:vars,top:top},f);if(hasPads)e.pads=true;
  if(Q.lod>0&&GL2&&VPULL.on&&!hasPads){const L=plodVariants(id,build,e.geo);if(L)e.geoL=L;} // the light copy (v11.241), the tier's, drawn pulled (WebGL2) only
  if(f.wood&&WOOD_MID.on)e.geoM=midVariants(id,build); // the wood's middle copy (v11.335, JMID), past WOOD_LOD.d to WOOD_MID.d (chunks.js poolMid)
  return e;}
// ---------- the plants' light copies (v11.241) ----------
// The person (25 Nov 2026), on the work tower's F8 (#208: the plants 6.35 ms of a 15.8 ms GPU frame, under water at 10 m on the low tier): "YES we want to
// make lighter copies and do whatever we have to do to reduce the lag. I love the look of the underwater grasses and kelp but we will simply need to do
// what we must for these lower end cards … try to preserve them, but ultimately, 40% is 40%." v11.194 drew such copies over every instance and was struck
// (v11.201): each far plant still ran the whole plant's vertex shader to leave it. Here a pool keeps its near tiles and its far ones apart (chunks.js
// poolCull, poolPack), the whole plant drawn only to its last near tile and the copy only for the far ones, so nothing is shaded twice.
// A copy is the species' own builder run again on the same seeds with every primitive at PLOD.k of its sides and segments (parts.js GEO_LK), and the parts
// under PLOD.minPart of the plant's reach left out; kept only if it has at most PLOD.gain of the whole plant's vertices (the pulled draw's: its largest
// variant's). Flat blades and boxes have no segments to lose: a grass keeps its blades.
const PLOD={k:0.5,minPart:0.06,gain:0.8};
function plodVariants(id,build,full){const fv=full.attributes.vid.array,fc=[0,0,0];for(let i=0;i<fv.length;i++)fc[fv[i]]++;const fn=Math.max(fc[0],fc[1],fc[2]);
  const geos=[];GEO_LK=PLOD.k;
  try{for(let k=0;k<3;k++){const rg=mulberry(hashStr(id)+k*7919),v=build(rg,k),P=v.P;let R=0;const r=[];
      for(const p of P){const a=p.g.attributes.position.array,e=p.m?p.m.elements:null;let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9; // a part's size: half its box's diagonal, from its own vertices placed by its transform
        for(let i=0;i<a.length;i+=3){let x=a[i],y=a[i+1],z=a[i+2];if(e){const X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14];x=X;y=Y;z=Z;}
          if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;const l=Math.sqrt(x*x+y*y+z*z);if(l>R)R=l;}
        r.push(a.length?0.5*Math.sqrt((x1-x0)*(x1-x0)+(y1-y0)*(y1-y0)+(z1-z0)*(z1-z0)):0);}
      let K=P.filter((p,i)=>r[i]>=PLOD.minPart*R);if(!K.length)K=P;for(const p of P)if(K.indexOf(p)<0)p.g.dispose();
      geos.push(merge(K));}}
  finally{GEO_LK=1;}
  const n=Math.max(...geos.map(g=>g.attributes.position.count));if(n>PLOD.gain*fn){for(const g of geos)g.dispose();return null;}
  return packVariants(geos);}
// the wood's middle copy (v11.335): the species' builder run again on its own seeds with JMID on and every primitive at half its sides (GEO_LK)
function midVariants(id,build){const geos=[];GEO_LK=0.5;JMID.on=true;JMID.n=0;try{for(let k=0;k<3;k++)geos.push(merge(build(mulberry(hashStr(id)+k*7919),k).P));}finally{GEO_LK=1;JMID.on=false;}return packVariants(geos);}
