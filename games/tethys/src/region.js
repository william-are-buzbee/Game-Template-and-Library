// region.js — the region as a plume's history (v11.94, GLOBE.md §9): the province's members are not placed but fall out of a plume run under the
// plate. The head's plateau; the tail's volcanoes born by the plume's pulse, scattered over its footprint and drawn onto old fracture zones; each
// member's rise and fall (the swell it rides off, the plate's cooling, flexure under every load, erosion and the waves' planing); the reef against
// Earth's sea level deciding its state; and, on a grid, the basins the ridges enclose with each one's sill. Pure data: no THREE, no page. Ours and
// the giant were pinned to v11.279 (ISLANDS[0], [1], written by hand); since v11.280 (TETHYS.md) every island is a member, the track passes under
// two anchors (RG_ANCHOR) at their ages, and the plateau's top is K.top (the level solved to v11.279 for the floor beside ours). The game reads the flood (v11.96: world.js chemoInit, the basins'
// chemoclines) and, since v11.102 (GLOBE §8 step 5, the end of this file), its members as records in ISLANDS and its floor (rgFloor);
// region.html draws the rest, test/region.js checks it. Frame: x east, z south, metres; ages in Ma (millions of years before now), t counting back.
// ---------- the knobs ----------
const REGION_K={
  seed:32,        // the history's seed: the pulses, the births, their scatter, the fracture zones' phase (32: the person's picture of 25 Sep — one awesome, two great, two fine, the barely ones; region.html surveys the rest)
  span:30,        // Myr of the tail's history; the head arrived then (the province's age — not young: the person, 10 Nov 2026)
  ageOurs:3,      // Ma: our island's birth (DIRECTION Open 1, closed 10 Nov 2026: the age with the most variety; 3 gives the giant 1.3 at 1.06 cm/yr)
  v:1.06,         // cm/yr: the plate over the plume (GLOBE §2: 1–2, slow, so a cluster); with ageOurs it sets the giant's age
  turn:3,         // degrees per Myr the plate's heading turns (a small plate rotates; 0 is a straight track, 6 a horseshoe over 30 Myr)
  foot:40,        // km: the plume's footprint — twice the σ of the births' scatter about its centre
  rate:10,        // births per Myr at unit flux
  vol:6,          // km³: the smallest birth at unit flux (the giant's edifice comes out ~320, ours ~70); a pulse then makes ~6 over 30, ~2 over 100
  beta:0.75,      // the size law: N(>V) ∝ V^−β (seamount populations run 0.7–1): most births are small and never surface
  vMax:3000,      // km³: the largest birth
  base:0.3,       // the flux between pulses (a pulse peaks near 1 over it)
  period:3.5,     // Myr between pulses, ± half
  young:0.6,      // the pulse waxing now (at 0.25 Ma), as a share of the giant's: ARCHIPELAGO's accepted plan has an active young shield; 0 for none
  pulseW:0.6,     // Myr: a pulse's 1/e half-width
  fracSp:26,      // km between the old fracture zones the births align on (Galápagos's lineaments)
  fracA:0.6,      // rad: the zones' heading, from +x toward +z (the old ridge's spreading direction)
  fracPull:0.45,  // the share of births drawn onto the nearest zone
  Te:15,          // km: the plate's elastic thickness (flexure: a moat round each load, an arch beyond). v11.121: 15, Earth's for loads on a plate 15–35 Myr old when loaded (analysis_archipelago §1.8; to v11.120 6, a ridge's) — at 6 a shield with Earth's slopes sinks under its own weight past ~1,500 m, so the awesome shield could not stand at its 2,533 m (K.tune)
  swell:600,      // m: the plume's swell at its centre
  swellW:110,     // km: the swell's 1/e radius
  plateAge:45,    // Myr: the plate's age today (its cooling, d ≈ 2500 + 350·√age: PLANET, the plate)
  reef:7,         // mm/yr: the lime polyps' fastest upward growth, at the surface (this planet's, unknown: Earth's corals 1–10)
  light:15,       // m: the growth's e-folding depth (it is the light's: a reef behind the sea grows slower the deeper it is left)
  photic:50,      // m: a reef left deeper than this gives up (drowns); it takes hold again only where rock or reef comes back into the shallows
  fedL:90,        // km: how far upstream (against world.js CUR_A) another member shelters one from the open ocean's water
  fedK:0,         // the reef's growth on a fed member, as a share of K.reef (PLANET: the lime polyps win only in clear, bright water; the weed takes fed shallows)
  erode:0.15,     // per Myr: subaerial erosion (the land's height over the sea lost at this rate: 0.07 mm/yr at 450 m). v11.121 (analysis_archipelago §6; the person, 12 Nov 2026: "let's say 10"): high islands that last ~10 Myr, as a slow plate's do (Mauritius 828 m at ~8 Ma, Gran Canaria 1,956 m at 14.5); to v11.120 0.45, a fast plate's clock run on a slow one
  tune:{},        // members held to a summit today, by id: their volume solved for it (the pins were, to v11.279). v11.121–279 (the person, 12 Nov 2026, answer (c)) m153, seed 32's awesome shield, at its 2,533 m; struck v11.280 (TETHYS.md: nothing pinned) — un-pinned, the young end's vents build one composite (m168, 2,979 m) that takes it, and the id names another vent
  plane:0.3,      // mm/yr: the waves' planing of rock in the surf band, wave base to +30
  wb:10,          // m: wave base
  platW:70,       // km: the plateau's half-width about the track (the tail's aprons); it falls to the plate over the next 40
  headR:160,      // km: the head's plateau about the track's old end
  comp:{C:40,tau:2.5}, // v11.134 (analysis_archipelago §9): composites — a vent within C km of a volcano with a vent in the last tau Myr builds onto it
  relief:{C:350,nh:4,Hh:900,Rh:55,Hp:900,Rp:40,tmin:19,t0:19,gap:15,grow:0.5,B:150,L:40,sad:0.7,swept:0.03,diss:0.05}, // v11.126 (analysis_archipelago §8; the person, 13 Nov 2026: "a chain of banks", "drowned saddles"): the old end's relief and its necks. C m: the head's plateau that much under platW's flat top past track age t0 (tapered over the 3 Myr before), ±B m of noise at L km on it; nh volcanic centres where the head arrived, scattered over the plume's footprint as the births are (Hh m × 0.7–1, Rh km), and one at each pulse from tmin on (Hp m × the pulse's strength, Rp km; none within gap km of a stronger one), each grown over `grow` Myr from its pulse, cut off at 3 radii, overlapping ones by a 4-norm. sad: where the lesser of the two centres a point lies between has this share of the greater's shape or more (±0.2 of noise), the bank lies between its centres — a neck — and the currents and the 6–9 m tides that cross the ridge run over it; swept, its reef grows at `swept` of the rate. diss: mm/yr, what the rain dissolves from a reef top the sea has left. The necks keep up through the Pliocene's small swings of the sea and give up under the Pleistocene's 70–120 m (swept 0.025 drowns them by 25 Ma, 1 km deep; 0.04 leaves them at −64)
  hill:60,        // m: the abyssal hills over the floor (PLANET; the grid only)
  plate:-3800,    // m: the plate off the plateau
  top:-1398,      // m: the plateau's flat top under the swell and the loads (v11.280: the level v11.121–279 solved so the floor 6 km east of ours stood at the basin's −1100, PLANET — with ours gone that point is no one's, and a solve there would lift the whole plateau under the young end's load; so its answer, and the east stands where it stood)
};
const RG_ANCHOR=[{x:0,z:0},{x:-15400,z:9200}]; // v11.280: the two points the plume's track passes under — the first at K.ageOurs, the second at the age the speed and the turn give (rgTrack). To v11.279 ours' and the giant's places, pinned records with their summits held (+5, 900) and no birth within their feet (7 and 15 km); now the track's anchors alone, so the province's place is as it was
const RG_S=Math.tan(12*Math.PI/180),RG_SA=Math.tan(7*Math.PI/180),RG_DT=0.002,RG_R=6371000*7/6; // an edifice's mean submarine slope (PLANET: 10–20°, easing low); the subaerial (4–8°); the history's step in Myr (a deglaciation's 10 kyr is five); the planet's radius with the air's refraction, for the horizon
const RG_STATE={shield:'an active shield',young:'a growing seamount',high:'a high island',rim:'a rim and lagoon',low:'a low island',atoll:'an atoll',bank:'a carbonate bank',raised:'a raised atoll',drowned:'a drowned bank',guyot:'a guyot',seamount:'a seamount'}; // the states, as the page names them
// ---------- the pieces ----------
// The sea by age (v11.281): Tethys's own curve (TETHYS.md; the person, 4 Dec 2026: "Yes go right ahead with the curve using those defaults": Earth's
// last million years — some 120 m between high and low, cycles near 100 kyr that fall slowly and rise fast, today at a highstand, seeded per world).
// The far continents' ice is a volume V, in metres of the sea, that grows g m/kyr less c times the high summers' sun F: it falls in steps, fast while
// the summers are cool, pausing or giving a little back while they are warm (the interstadials, where the shorelines are cut). When V + k·F passes θ
// — a big ice sheet under a warm summer — it collapses (a threshold model: Paillard and Parrenin's), V relaxing over τ kyr to its interglacial's floor,
// today's less a draw of that interglacial's own (h: some stood over today's sea, as Earth's 5e and 11 did), and grows again when the summers turn
// cool. F is the orbit's: the precession (23 and 19 kyr) scaled by the eccentricity (95, 124 and 405 kyr), and the obliquity (41 kyr) — Earth's
// periods, each at a phase of the seed's. The eras are Earth's (GLOBE §4): since ~1 Ma θ is high and only every fourth or fifth warm summer ends a
// glaciation (~100 kyr, ~120 m); to 2.7 Ma most do (~41 kyr, ~70 m); before, the Antarctic's ice alone — blended across the Mid-Pleistocene
// Transition and the north's first ice. Run once a seed at load from RG_SEA_K.from Ma with a lead each side (rgSeaSet; a table RG_SEA_K.dt apart,
// rgSea reads it): today is put RG_SEA_K.keep after the floor of the interglacial nearest the run's middle, whose own draw is none, so its floor is 0.
// To v11.280 a fixed sawtooth (rgSeaDeep): a straight fall over nine tenths of a cycle, which never pauses, so cuts no terrace (TETHYS.md, the chain).
// Older than the north's ice (past RG_SEA_K.deep, blended over its last 0.4 Myr) the sea is still that sawtooth, Earth's Antarctic cycles: what it
// shapes is the east's old banks, kept (TETHYS.md). Those on the necks grow at RL.swept of a reef's rate and only just keep up with their sinking, so
// their tops hang on the curve's mean: a first try of this curve 15 m too shallow on the mean since 2.7 Ma kept four drowned ones alive at −49 (to
// −74), and run over the whole span made them guyots; as tuned (the means −60 m since the MPT, −33 before, Earth's −60 and −35) every member's state
// holds and the east's ground moves 1 m on the mean (v11.281). Running it over the whole span is open (TETHYS.md).
// Not derived (TETHYS.md, Open): the close moon would quicken the axis's precession to ~5 kyr (Earth's 26) and steady its tilt, blurring the steps;
// built with Earth's periods, by the person's word.
const RG_SEA_K={dt:0.0005,from:3.3,lead:0.4,deep:[2.5,2.9],keep:0.007,pre:[0.0234,0.019],obl:0.041,ecc:[0.0955,0.124,0.405],e:[0.028,0.014,0.008,0.012],fp:1,fo:0.5,h:[-10,8],vmax:150,
  era:[[1.6,1.8,145,30,5,1],[3,2,85,25,4,0.6],[0.9,1.2,25,15,3,0.3]],mpt:[0.75,1.25],nhg:[2.5,2.9]}; // dt Myr a step; from Ma the run's start (its table ends a lead short of it); deep Ma the blend into rgSeaDeep; keep Myr from the floor to today; pre, obl, ecc the periods (Myr); e the eccentricity's mean and its three terms; fp, fo F's weights; h m over today's sea, a highstand's draw; vmax m the most ice (the growth tapers to it as the cube of the share: the ice's own weight, its coast's reach); an era [g, c (m/kyr), θ, k (m), τ (kyr), the draw's scale]: since the MPT, the 41 kyr world, before the north's ice; mpt, nhg Ma, the blends
const RG_SEA={seed:NaN,tab:null,lo:0,hi:0,n:0};
function rgSeaSet(K){if(RG_SEA.tab&&RG_SEA.seed===K.seed)return RG_SEA;const S=RG_SEA_K,r=mulberry(WB.hashString('sea:'+K.seed)),ph=[];for(let i=0;i<6;i++)ph.push(r()*TAU);
  const A0=S.from+S.lead,N=Math.round((A0+S.lead)/S.dt),dk=S.dt*1000,f=new Float32Array(N+1),ea=new Float32Array(N+1),eb=new Float32Array(N+1),hs=new Float32Array(1024);for(let j=0;j<hs.length;j++)hs[j]=S.h[0]+(S.h[1]-S.h[0])*r();
  const P=[S.ecc[0],S.ecc[1],S.ecc[2],S.pre[0],S.pre[1],S.obl],C=new Float64Array(6),Sn=new Float64Array(6),dC=new Float64Array(6),dS=new Float64Array(6); /* each rhythm a phasor turned a step at a time (no sine a step) */
  for(let q=0;q<6;q++){C[q]=Math.cos(TAU*A0/P[q]+ph[q]);Sn[q]=Math.sin(TAU*A0/P[q]+ph[q]);dC[q]=Math.cos(TAU*S.dt/P[q]);dS[q]=-Math.sin(TAU*S.dt/P[q]);}
  for(let i=0;i<=N;i++){const t=A0-i*S.dt,e=Math.max(0.002,S.e[0]+S.e[1]*Sn[0]+S.e[2]*Sn[1]+S.e[3]*Sn[2]);
    f[i]=S.fp*e/S.e[0]*(Sn[3]+0.4*Sn[4])/1.4+S.fo*Sn[5];ea[i]=smooth(S.mpt[0],S.mpt[1],t);eb[i]=smooth(S.nhg[0],S.nhg[1],t);
    for(let q=0;q<6;q++){const c=C[q]*dC[q]-Sn[q]*dS[q];Sn[q]=Sn[q]*dC[q]+C[q]*dS[q];C[q]=c;}}
  const E0=S.era[0],E1=S.era[1],E2=S.era[2],par=(i,q)=>E0[q]+(E1[q]-E0[q])*ea[i]+(E2[q]-E1[q])*eb[i];
  const run=fix=>{const V=new Float32Array(N+1),st=new Uint8Array(N+1),J=new Int32Array(N+1),fl0=new Int32Array(hs.length).fill(-1);let v=0,s=0,j=-1,fl=0; // s: 0 growing, 1 melting, 2 the interglacial
    for(let i=0;i<=N;i++){const F=f[i];
      if(s===0){const u=v/S.vmax;v=Math.min(S.vmax,Math.max(fl,v+(par(i,0)*Math.max(0,1-u*u*u)-par(i,1)*F)*dk));if(v+par(i,3)*F>par(i,2)){s=1;j++;fl=j===fix?0:-hs[j%hs.length]*par(i,5);}}
      else{v+=(fl-v)*Math.min(1,dk/par(i,4));if(s===1&&Math.abs(v-fl)<1){s=2;if(j<fl0.length)fl0[j]=i;}if(s===2&&F<0)s=0;}
      V[i]=v;st[i]=s;J[i]=j;}
    return {V,st,J,fl0};};
  const k0=Math.round(S.keep/S.dt),i0=Math.round(S.from/S.dt),mid=Math.round(A0/S.dt); /* today lies within a lead of the run's age 0 */
  const now=R=>{let best=-1,bj=-1;for(let j=0;j<R.fl0.length;j++){const i=R.fl0[j]<0?-1:R.fl0[j]+k0;if(i<i0||i>N||R.st[i]!==2||R.J[i]!==j)continue;if(best<0||Math.abs(i-mid)<Math.abs(best-mid)){best=i;bj=j;}}return {i:best,j:bj};};
  let R=run(-1),w=now(R);if(w.j>=0){R=run(w.j);const i=R.fl0[w.j]+k0;w={i:i<=N&&R.st[i]===2?i:w.i,j:w.j};}if(w.i<0){w.i=i0;for(let i=i0;i<=N;i++)if(R.V[i]<R.V[w.i])w.i=i;} /* the second run differs from the first only from today's interglacial on; with none fit to be today, the least ice in reach */
  const n=Math.round((S.from-S.lead)/S.dt),tab=new Float32Array(n+1),v0=R.V[w.i];let lo=0,hi=0;for(let k=1;k<=n;k++){const s=v0-R.V[w.i-k];tab[k]=s;if(s<lo)lo=s;if(s>hi)hi=s;}
  RG_SEA.seed=K.seed;RG_SEA.tab=tab;RG_SEA.lo=lo;RG_SEA.hi=hi;RG_SEA.n=w.j+1;return RG_SEA;}
// v11.281 (TETHYS.md, the terraces and the curve): each high island's shorelines, cut from its own history instead of stamped (to v11.280 eight 12 m
// steps from −60 to −156, the same on every island and bearing). Over the last RG_TERR.win Myr since its shield was built, the sea stood at
// rgSea(t) on rock that has since moved with the member's base (the history's, m.bh: its own sinking, the swell, its neighbours' moat or arch), so
// that shoreline lies today at d = rgSea(t) − (B(t) − B(0)). Each step the waves work the surf band about it — from wave base (K.wb) under the sea
// to RG_TERR.up over it, the most at the line — and the work is summed by today's depth, older work buried by e-folds of RG_TERR.bury Myr (the
// slope's sediment, the reef growing over it). A bench is a peak of that sum, its strength the root of its prominence (how far it stands over the
// saddle to anything higher, as a share of the band's most: a shoulder on a broad hump is no bench). In the terrace band
// (the profile's T.r0–T.r1, its depth from the profile) the drop is shared out by a run density: 1 a metre on the risers, and a bench adds
// RG_TERR.amp × its strength over RG_TERR.sig m of its depth — a ramp, not a tread (the tide's 6–9 m: TETHYS.md, the moon). Two tables, the windward
// (benches × ww) and the lee (× wl, ls × as smeared: buried), blended by the face's exposure in islandH. With no bench in the band (an island that
// never stood at the sea there) the band is the ramp it always was under its steps.
const RG_TERR={win:3,n:1500,dt:0.0005,lo:-260,hi:30,up:3,bury:0.3,sm:2,min:0.05,sig:3,amp:12,ww:1.4,wl:0.5,ls:2,N:64}; // win Myr of history kept (n of RG_DT steps); dt Myr the cut's step; lo, hi m today's depths summed; up m the surf over the line; bury Myr; sm m the sum's smoothing; min a bench's least prominence; sig m a bench's depth; amp its run (a riser's metres); ww, wl the windward's and the lee's; ls the lee's smear; N the tables' steps (world.js islandH reads 64)
function rgBench(m,T,D0){const B=m.bh,K=RG_TERR;if(!B||!(T.n*T.step>0))return null;const nb=K.hi-K.lo,H=new Float64Array(nb+1),wb=REGION_K.wb,t1=Math.min(K.win,m.age-m.Ts)-RG_DT;
  for(let t=K.dt*0.5;t<t1;t+=K.dt){const u=t/RG_DT,i=u|0,b=B[i]+(B[i+1]-B[i])*(u-i),d=rgSea(t)-(b-B[0]),w=Math.exp(-t/K.bury);
    for(let y=Math.ceil(d-wb);y<=d+K.up;y++){const q=y-K.lo;if(q<0||q>nb)continue;const z=y-d;H[q]+=w*(z<0?1+z/wb:1-z/K.up);}}
  const G=new Float64Array(nb+1);for(let q=0;q<=nb;q++){let a=0,c=0;for(let e=-3*K.sm;e<=3*K.sm;e++){const p=q+e;if(p<0||p>nb)continue;const g=Math.exp(-e*e/(2*K.sm*K.sm));a+=g*H[p];c+=g;}G[q]=a/c;} /* smoothed a few metres */
  const drop=T.n*T.step,top=D0-K.lo,bot=D0-drop-K.lo;let mx=0;for(let q=Math.max(0,Math.floor(bot));q<=Math.min(nb,Math.ceil(top));q++)mx=Math.max(mx,G[q]);
  const bk=[];if(mx>0)for(let q=Math.max(1,Math.ceil(bot));q<=Math.min(nb-1,Math.floor(top));q++){if(!(G[q]>=G[q-1]&&G[q]>G[q+1]))continue;
    let a=G[q],b=G[q];for(let p=q-1;p>=0&&G[p]<=G[q];p--)a=Math.min(a,G[p]);for(let p=q+1;p<=nb&&G[p]<=G[q];p++)b=Math.min(b,G[p]);const pr=(G[q]-Math.max(a,b))/mx;if(pr>=K.min)bk.push(K.lo+q,Math.sqrt(pr));} /* the benches: depth today, strength (the peak's prominence: how far it stands over the lower of the saddles to anything higher) */
  const tab=(a,sg)=>{const n=400,cum=new Float64Array(n+1);for(let i=1;i<=n;i++){const y=(i-0.5)*drop/n;let r=1;for(let k=0;k<bk.length;k+=2){const e=(D0-bk[k]-y)/(K.sig*sg);r+=K.amp*a*bk[k+1]*Math.exp(-e*e);}cum[i]=cum[i-1]+r;}
    const o=new Float32Array(K.N+1);let i=0;for(let k=0;k<=K.N;k++){const v=k/K.N*cum[n];while(i<n&&cum[i+1]<v)i++;const f=cum[i+1]>cum[i]?(v-cum[i])/(cum[i+1]-cum[i]):0;o[k]=Math.min(1,(i+f)/n);}o[0]=0;o[K.N]=1;return o;}; /* a share of the band's width → a share of its drop */
  return {bk:Float32Array.from(bk),tw:tab(K.ww,1),tl:tab(K.wl,K.ls),H:G};} // H the summed work (for the tests and the tools)
function rgSeaDeep(t){const P=t<1?0.1:0.041,A=t<1?120:t<2.7?70:30,ph=((t<1?t:t-1)/P)%1;return ph<0.1?-A*ph/0.1:-A*(1-(ph-0.1)/0.9);} // Earth's by age as a sawtooth (GLOBE §4), the sea to v11.280: 120 m every 100 kyr since 1 Ma, 70 every 41 kyr to 2.7, 30 every 41 kyr before (the Antarctic's alone)
function rgSea(t){const T=RG_SEA.tab||rgSeaSet(REGION_K).tab,D=RG_SEA_K.deep;if(!(t>0))return 0;if(t>=D[1])return rgSeaDeep(t);const u=t/RG_SEA_K.dt,i=u|0,s=T[i]+(T[i+1]-T[i])*(u-i);return t>D[0]?s+(rgSeaDeep(t)-s)*smooth(D[0],D[1],t):s;}
let KEI_T=null; // kei(x)/kei(0) on 0..8 by 0.01 (A&S 9.9.12's series): a point load's deflection of a thin plate on a fluid, 1 at the load, through 0 near 3.9, a small arch beyond
function rgKei(x){if(!KEI_T){KEI_T=new Float64Array(802);for(let i=0;i<802;i++){const q=(i*0.01)*(i*0.01)/4;let ber=0,bei=0,s=0,f0=1,f1=1,qa=1,psi=-0.5772156649015329+1;
    for(let k=0;k<30;k++){const sg=k&1?-1:1;if(k>0){f0*=(2*k-1)*(2*k);f1=f0*(2*k+1);}else f1=1;const q2=qa,q3=qa*q;ber+=sg*q2/(f0*f0);bei+=sg*q3/(f1*f1);s+=sg*psi*q3/(f1*f1);psi+=1/(2*k+2)+1/(2*k+3);qa*=q*q;}
    KEI_T[i]=i?(-Math.log(i*0.005)*bei-Math.PI/4*ber+s)/(-Math.PI/4):1;}}
  if(x>=8)return 0;const u=x*100,i=u|0,f=u-i;return KEI_T[i]+(KEI_T[i+1]-KEI_T[i])*f;}
// the plume's centre on the plate at age t, through ours at ageOurs and the giant at the age the speed and the turn give; older is north-east
function rgTrack(K,a,b){const dx=a.x-b.x,dz=a.z-b.z,ch=Math.hypot(dx,dz),thc=Math.atan2(dz,dx),v=K.v*1e4,w=K.turn*Math.PI/180,ta=K.ageOurs; // v in m/Myr
  const straight=Math.abs(w)<1e-6,dt=straight?ch/v:2*Math.asin(clamp(ch*w/(2*v),-1,1))/w,tm=ta-dt/2,th=t=>thc+w*(t-tm),s0=Math.sin(th(ta)),c0=Math.cos(th(ta));
  const P=(t,o)=>{o=o||{x:0,z:0};if(straight){o.x=a.x+v*(t-ta)*Math.cos(thc);o.z=a.z+v*(t-ta)*Math.sin(thc);}else{const T=th(t);o.x=a.x+v/w*(Math.sin(T)-s0);o.z=a.z-v/w*(Math.cos(T)-c0);}return o;};
  return {P,tg:ta-dt,v,w,th};}
// v11.153 (analysis_archipelago §10.10–10.11; the person, 15 Nov 2026: "Go with 1, measure first then grade the islands"): the coast moves with the
// island's sinking and the sea's planation of a top at its level, not with the rain's wearing of its summit. To v11.152 every member's coast was where
// a cone planed of all its erosion met the sea (rtop + s/RG_SA, rtop the flat of E/RG_S): the rain's 65–75% of an old island's lowering since its
// reef took hold moved its coast inward along a 7° flank, and its lagoon was that much wider (m109's 10.8 km, 3/4 of it rain) — every old island of
// the middle an almost-atoll, a small island on a flat lagoon on a wall (sheet 8: "islands with stuff around them"). The rain lowers the interior and
// cuts its valleys (world.js vlyCut); the planezes reach the coast where sinking put it. Now the coast and the ring when the reef took hold are where
// the flank less the sea's planation (m.E − m.Ef) meets the sea
const RG_COAST={on:true};
const rgGauss=r=>{const u=Math.max(1e-12,r()),v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v);};
function rgShape(m){m.H=Math.cbrt(3*m.V*RG_S*RG_S/Math.PI);m.R=m.H/RG_S;m.H12=m.H;m.Ts=Math.max(m.Tspan||0,clamp(0.35*Math.cbrt(m.V/1e11),0.15,1.2));} /* v11.134: a composite's from its first vent to its last one's shield done (Tspan) */ // a cone of the mean slope holding V: its height over its base, its foot, its shield's duration (Myr)
// v11.121 (analysis_archipelago §1.2, §6; the person, 12 Nov 2026: "shrink the land", answer (c)): the edifice that holds V, by where its base lay
// below the sea when it was born (b, m): under the sea its flank is the submarine 12° (RG_S), above it the subaerial 7° (RG_SA) — the slope breaks at
// the shoreline it grew to, as a shield's does. To v11.120 every member was the 12° cone and its land a 7° cone from its summit drawn on top,
// 2–2.6 V in all: the land and the reef rings 1.7× the volcano's waterline, 56 of 95 rings outside their own volcano's foot. H over the base and
// the foot R; a base above the sea (the plateau's head stood at +270 at 30 Ma) makes a 7° cone, a cone that never reaches it the 12°
function rgShape2(m,b){m.b0=b;const V=m.V,c12=Math.cbrt(3*V*RG_S*RG_S/Math.PI);if(b<=0){m.H=Math.cbrt(3*V*RG_SA*RG_SA/Math.PI);m.R=m.H/RG_SA;return;}
  if(c12<=b){m.H=c12;m.R=c12/RG_S;return;}const vol=s=>{const rs=s/RG_SA,rf=rs+b/RG_S;return Math.PI/3*(rs*rs*s+b*(rs*rs+rs*rf+rf*rf));};let lo=0,hi=c12-b;
  for(let k=0;k<44;k++){const s=0.5*(lo+hi);if(vol(s)>V)hi=s;else lo=s;}const s=0.5*(lo+hi);m.H=b+s;m.R=s/RG_SA+b/RG_S;}
// ---------- the model ----------
function regionModel(Kin){
  const K=Object.assign({},REGION_K,Kin||{}),rng=mulberry(K.seed*7919+11);
  rgSeaSet(K); // v11.281: the seed's sea (rgSea reads it here and in rgPlatform)
  const tr=rgTrack(K,RG_ANCHOR[0],RG_ANCHOR[1]),tg=tr.tg,T=tr.P;
  // the pulses: one at the giant's birth (the biggest is the one that has just finished its shield: ARCHIPELAGO), the rest spaced both ways
  const pulses=[{t:tg,a:1}];for(let t=tg+K.period*(0.5+rng());t<K.span+K.period;t+=K.period*(0.5+rng()))pulses.push({t,a:0.4+0.6*rng()});if(K.young>0)pulses.push({t:0.25,a:K.young});else for(let t=tg-K.period*(0.5+rng());t>-K.period;t-=K.period*(0.5+rng()))pulses.push({t,a:0.4+0.6*rng()});
  const flux=t=>{let f=K.base;for(const p of pulses){const u=(t-p.t)/K.pulseW;f+=p.a*Math.exp(-u*u);}return f;};
  // the births: a Poisson count every 10 kyr by the flux, each scattered about the plume's centre, some drawn onto a fracture zone, its volume by
// the size law and the flux. Births inside the game's world are kept and marked (inSq; region.html rings them): since v11.102 each is a
// record there unless another buries it (rgBuild). The world is ±WHALF since v11.106 (the square ±HALF to v11.105), a rectangle since v11.112
  const sq=typeof WX0==='number'?[WX0,WX1,WZ0,WZ1]:[-70520,70520,-70520,70520],M=[],nfx=-Math.sin(K.fracA),nfz=Math.cos(K.fracA),sp=K.fracSp*1000,ph0=rng()*sp,sg=K.foot*500,o={x:0,z:0};
  for(let k=Math.round(K.span/0.01);k>0;k--){const t=k*0.01,lam=K.rate*flux(t)*0.01,L=Math.exp(-lam);let n=-1,p=1;do{n++;p*=rng();}while(p>L);
    for(let b=0;b<n;b++){T(t,o);let x=o.x+sg*rgGauss(rng),z=o.z+sg*rgGauss(rng);const V=Math.min(K.vMax,K.vol*Math.pow(flux(t),1.3)*Math.pow(Math.max(1e-9,rng()),-1/K.beta))*1e9,pull=rng()<K.fracPull;
      if(pull){const s=nfx*x+nfz*z,c=ph0+sp*Math.round((s-ph0)/sp);x-=(s-c)*nfx;z-=(s-c)*nfz;}
      const m={id:'m'+(M.length+2),x,z,age:t+0.01*rng(),V,frac:pull};rgShape(m); /* +2 (v11.280): numbered as when ours and the giant were the first two members, so every id, and the noise and the tuning that read it, holds */
      m.inSq=x>sq[0]&&x<sq[1]&&z>sq[2]&&z<sq[3];M.push(m);}}
  // v11.134 (analysis_archipelago §9; the person, 13 Nov 2026: "Let's go with a"): composites. Each birth above is a vent; oldest first, a vent within
  // K.comp.C km of a volcano that had a vent in the last K.comp.tau Myr builds onto it (its volume added, the centre the vents' volume-weighted mean),
  // else it starts one. A volcano is a member: the id its largest vent's, its age its first vent's, its shield done when its last vent's is (Tspan),
  // long along its vents' spread (asp, rot: the record an oval so, rgRecord). On Earth vents this close build one edifice (the Big Island five volcanoes, each Canary several shields, Tahiti two); drawn as a
  // cone each, seed 32's 159 stood 10 km apart and 5 km across, where Earth's chains keep 40–90 km and 9–46 km (analysis_archipelago §9)
  if(K.comp){const C=K.comp.C*1000,tau=K.comp.tau,E=[];
    for(const v of M.slice().sort((a,b)=>b.age-a.age)){let best=null,bd=C;for(const e of E){if(e.last-v.age>tau)continue;const d=Math.hypot(v.x-e.x,v.z-e.z);if(d<bd){bd=d;best=e;}}
      if(!best){E.push({x:v.x,z:v.z,last:v.age,vents:[v]});continue;}
      best.vents.push(v);best.last=Math.min(best.last,v.age);let w=0,x=0,z=0;for(const q of best.vents){w+=q.V;x+=q.x*q.V;z+=q.z*q.V;}best.x=x/w;best.z=z/w;}
    const keep=[];for(const e of E){const vs=e.vents,big=vs.reduce((a,b)=>b.V>a.V?b:a),first=vs.reduce((a,b)=>b.age>a.age?b:a);
      let V=0,cxx=0,czz=0,cxz=0,s2=0;for(const q of vs){V+=q.V;const dx=q.x-e.x,dz=q.z-e.z;cxx+=q.V*dx*dx;czz+=q.V*dz*dz;cxz+=q.V*dx*dz;s2+=q.V*q.R*q.R/4;} /* s2: each vent's own cone, a disc's second moment */
      const hold=vs.find(q=>K.tune&&K.tune[q.id]!==undefined),c=hold||e; /* a tuned vent holds its volcano's id and place */
      const m={id:(hold||big).id,x:c.x,z:c.z,age:first.age,V,frac:big.frac,nv:vs.length,vents:vs.map(q=>({id:q.id,x:q.x,z:q.z,age:q.age,V:q.V}))};rgShape(m);
      if(vs.length>1){const a=(cxx+s2)/V,c=(czz+s2)/V,b=cxz/V,tr=a+c,dt=Math.sqrt((a-c)*(a-c)/4+b*b);m.asp=Math.min(RG_OVAL.a1,Math.sqrt((tr/2+dt)/(tr/2-dt)));m.rot=0.5*Math.atan2(2*b,a-c);
        m.Tspan=first.age-Math.min(...vs.map(q=>q.age-q.Ts));}
      m.inSq=m.x>sq[0]&&m.x<sq[1]&&m.z>sq[2]&&m.z<sq[3];keep.push(m);}
    M.length=0;for(const m of keep)M.push(m);}
  M.forEach(rgShape);
  for(const id in K.tune||{}){const m=M.find(q=>q.id===id);if(m){m.target=K.tune[id];m.tuned=true;}} // v11.121: members held to a summit (K.tune)
  // the plateau: a band about the track and the head's disc at its old end, the plate beyond, its top at K.top
  const TP=[];for(let t=0;t<=K.span+1e-9;t+=0.25)TP.push(T(t));const head=T(K.span);
  // v11.148 (the performance pass): the track's nearest point, once for its distance (dTrack) and its age there (tAge). To v11.147 each was its own
  // loop over the track's 120 segments, and a floor node took two or three of them (platW, then rlAt's tAge and platW again): a third of the load.
  // trk keeps the last point's answer, and looks only at the segments that can be the nearest: the segments in blocks of TB with a disc round each
  // (TC: centre, radius), a block left out when the point is farther from its disc than a distance already found (dU: the best of the block whose
  // disc is nearest; a metre to spare for the rounding). The segments it does look at are read in the track's order with the same arithmetic, so
  // the least distance and the first segment to reach it are the old loops', to the bit
  const TN=TP.length-1,TS5=new Float64Array(TN*5),TB=8,TNB=Math.ceil(TN/TB),TC=new Float64Array(TNB*3),TL=new Float64Array(TNB);
  for(let i=1;i<=TN;i++){const a=TP[i-1],b=TP[i],ex=b.x-a.x,ez=b.z-a.z,o5=5*(i-1);TS5[o5]=a.x;TS5[o5+1]=a.z;TS5[o5+2]=ex;TS5[o5+3]=ez;TS5[o5+4]=ex*ex+ez*ez;}
  for(let b=0;b<TNB;b++){const p0=b*TB,p1=Math.min(TN,p0+TB);let x0=1e18,x1=-1e18,z0=1e18,z1=-1e18;for(let i=p0;i<=p1;i++){x0=Math.min(x0,TP[i].x);x1=Math.max(x1,TP[i].x);z0=Math.min(z0,TP[i].z);z1=Math.max(z1,TP[i].z);}
    const cx=(x0+x1)/2,cz=(z0+z1)/2;let r=0;for(let i=p0;i<=p1;i++)r=Math.max(r,Math.hypot(TP[i].x-cx,TP[i].z-cz));TC[3*b]=cx;TC[3*b+1]=cz;TC[3*b+2]=r;}
  let tkX=NaN,tkZ=NaN,tkD=0,tkT=0;
  const trk=(x,z)=>{if(x===tkX&&z===tkZ)return;let nb=0,nl=1e300;for(let b=0;b<TNB;b++){const dx=x-TC[3*b],dz=z-TC[3*b+1],lb=Math.sqrt(dx*dx+dz*dz)-TC[3*b+2]-1;TL[b]=lb;if(lb<nl){nl=lb;nb=b;}}
    let dU=1e18;for(let s=nb*TB,e=Math.min(TN,s+TB);s<e;s++){const o5=5*s,ax=TS5[o5],az=TS5[o5+1],ex=TS5[o5+2],ez=TS5[o5+3],l=TS5[o5+4],u=l>0?clamp(((x-ax)*ex+(z-az)*ez)/l,0,1):0,qx=ax+ex*u-x,qz=az+ez*u-z,q=qx*qx+qz*qz;if(q<dU)dU=q;}
    let d=1e18,ta=0;for(let b=0;b<TNB;b++){const lb=TL[b];if(lb>0&&lb*lb>dU)continue;
      for(let s=b*TB,e=Math.min(TN,s+TB);s<e;s++){const o5=5*s,ax=TS5[o5],az=TS5[o5+1],ex=TS5[o5+2],ez=TS5[o5+3],l=TS5[o5+4],u=l>0?clamp(((x-ax)*ex+(z-az)*ez)/l,0,1):0,qx=ax+ex*u-x,qz=az+ez*u-z,q=qx*qx+qz*qz;if(q<d){d=q;ta=(s+u)*0.25;}}}
    tkX=x;tkZ=z;tkD=Math.sqrt(d);tkT=ta;};
  const dTrack=(x,z)=>{trk(x,z);return tkD;};
  const platW=(x,z)=>Math.max(1-smooth(K.platW*1000,(K.platW+40)*1000,dTrack(x,z)),1-smooth(K.headR*600,K.headR*1000,hyp2(x-head.x,z-head.z)));
  // v11.126 (K.relief; analysis_archipelago §8): the old end is not platW's flat disc but a lower plateau with a volcanic centre where the head arrived and at
  // each later pulse — the thickened crust a pulse builds under the track (the Mascarene Plateau's banks each stand on one). rlAt(x, z): the point's static
  // relief and its share of each centre (0 past 3 radii and west of the old end, so the young province is the same to the bit); rlT(a, t): its relief at
  // age t, each centre grown over RL.grow Myr from its pulse
  const RL=K.relief||null,cen=[];if(RL){const q={x:0,z:0},hr=mulberry(K.seed*31+7);T(K.span,q);for(let i=0;i<RL.nh;i++)cen.push({x:q.x+sg*rgGauss(hr),z:q.z+sg*rgGauss(hr),R:RL.Rh*1000,H:RL.Hh*(0.7+0.3*hr()),t:K.span}); // the head's centres scattered over the plume's footprint as the births are, by an rng of their own (the births' draws untouched)
    for(const p of pulses.filter(p=>p.t>=RL.tmin&&p.t<K.span).sort((a,b)=>b.a-a.a)){T(p.t,q);if(cen.every(c=>Math.hypot(c.x-q.x,c.z-q.z)>=RL.gap*1000))cen.push({x:q.x,z:q.z,R:RL.Rp*1000,H:RL.Hp*p.a,t:p.t});}}
  const tAge=(x,z)=>{trk(x,z);return tkT;};
  const RL0=new Float64Array(cen.length+1); // v11.148: no relief — one array of zeros for every point west of the old end (never written; to v11.147 a new one for each of the floor's and the platform's nodes)
  const rlAt=(x,z)=>{if(!RL)return RL0;const on=smooth(RL.t0-3,RL.t0,tAge(x,z));if(on<=0)return RL0;const a=new Float64Array(cen.length+1);a[0]=on*smooth(0,0.25,platW(x,z))*(-RL.C+RL.B*(fbm(x/(RL.L*1000)+17.3,z/(RL.L*1000)+4.1,3)-0.5)*2); /* v11.136: the plateau's lowering where the plateau stands (its weight's last quarter the fade): to v11.135 the open plate too, past track age t0 − 3 — far from the curving track that age sweeps by in 2–4 km, a 350 m step across the floor */
    cen.forEach((c,i)=>{const d2=((x-c.x)*(x-c.x)+(z-c.z)*(z-c.z))/(c.R*c.R);if(d2<9)a[i+1]=on*c.H*Math.exp(-d2);});return a;}; // all of it by the old end's weight: nothing west of track age t0 − 3
  const rlNeck=(a,x,z)=>{let p=-1,q=-1;for(let i=0;i<cen.length;i++){const v=a[i+1]/cen[i].H;if(!v)continue;if(p<0||v>a[p+1]/cen[p].H){q=p;p=i;}else if(q<0||v>a[q+1]/cen[q].H)q=i;}return q>=0&&a[q+1]/cen[q].H>=(RL.sad+0.2*(fbm(x*0.00008+3.7,z*0.00008+8.1,2)-0.5)*2)*a[p+1]/cen[p].H;}; // a neck: the lesser of the two centres a point lies between has RL.sad of the greater's shape or more, the threshold wandering ±0.2 over ~12 km so a neck bends and pinches
  const rlT=(a,t)=>{let s=0;for(let i=0;i<cen.length;i++)if(a[i+1]){const h=a[i+1]*clamp((cen[i].t-t)/RL.grow,0,1);s+=h*h*h*h;}return s?a[0]+Math.sqrt(Math.sqrt(s)):a[0];}; // overlapping centres by a 4-norm, not a sum: a cluster stands about as high as its tallest, its lavas burying the others' flanks
  // v11.148: rlT in two halves for a caller with many points at one age (rgPlatform's steps: every candidate, every step) — rlG the centres' growth at
  // age t, the same for every point; rlTg a point's relief from it. rlTg(a, rlG(t, g)) is rlT(a, t), the same arithmetic (test/region.js holds them together)
  const rlG=(t,g)=>{for(let i=0;i<cen.length;i++)g[i]=clamp((cen[i].t-t)/RL.grow,0,1);return g;};
  const rlTg=(a,g)=>{let s=0;for(let i=0;i<g.length;i++)if(a[i+1]){const h=a[i+1]*g[i];s+=h*h*h*h;}return s?a[0]+Math.sqrt(Math.sqrt(s)):a[0];};
  // flexure: a point load P = Δρ g V on a plate of rigidity D bends it by P α²/8D × kei(r/α)/kei(0) (Turcotte & Schubert §3.18); α the flexural parameter
  const D=7e10*Math.pow(K.Te*1000,3)/(12*(1-0.0625)),al=Math.pow(D/(2270*9.8),0.25),cf=1770*9.8*al*al/(8*D),n=M.length,Kf=new Float64Array(n*n);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)Kf[i*n+j]=cf*rgKei(Math.hypot(M[i].x-M[j].x,M[i].z-M[j].z)/al);
  M.forEach(m=>{m.pw=platW(m.x,m.z);m.rl=rlAt(m.x,m.z);m.rl0=rlT(m.rl,0);m.sw=RL?rlNeck(m.rl,m.x,m.z):false;}); // v11.126: each member's share of the old end's relief, and whether it stands on a neck (swept as the platform's reef there is)
  const ref={x:RG_ANCHOR[0].x+6000,z:RG_ANCHOR[0].z},refW=platW(ref.x,ref.z),refK=M.map(m=>cf*rgKei(Math.hypot(m.x-ref.x,m.z-ref.z)/al));
  const swellAt=(x,z,t)=>{T(t,o);const d=Math.hypot(x-o.x,z-o.z)/(K.swellW*1000);return K.swell*Math.exp(-d*d);};
  const A=Math.max(K.plateAge,K.span+1),cool=t=>350*(Math.sqrt(A)-Math.sqrt(A-t)); // how much shallower the plate stood at age t than now
  let top=K.top;
  // the fed face: the current brings the open ocean's nutrient in across the province's upstream edge (to v11.101 the game's own was the gap in its sill).
  // A member with no other's top able to reach the shallows upstream of it — across its own foot, within K.fedL — sits in that water, where the
  // weed takes the shallows from the lime polyps: little or no reef, so planed, it sinks — a drowned bank, a guyot. (To
  // v11.279 the pins were never fed: their reefs were their records'.) v11.130 (analysis_archipelago §2.6, §5 #11; the person, 13 Nov
  // 2026: "do 3a"): by its time. To v11.129 a member was fed once for all its history unless one upstream could ever stand above −300 m, whenever it
  // was born — a shelter born 10 Myr after it sank still counted. Now each member's upstream ones (m.up: the same geometry) shelter it only while one
  // of them stands in the light (its top within K.photic of the sea, litNow) — a step behind; m.fed is today's
  const ca=typeof CUR_A==='number'?CUR_A:2.3,ux=-Math.cos(ca),uz=-Math.sin(ca);
  // v11.131 (analysis_archipelago §2.7, §5 #8; the person, 13 Nov 2026: "do 2"): a birth's base is the ground already there. Its host: the older member whose foot
  // it is born inside, its shield already built, and whose cone stands highest there (by their 12° shapes); at its birth its base is raised to the host's surface there (m.off), and it
  // rides that surface as the host sinks and wears — a satellite cone, or on an old island the rejuvenated stage (Diamond Head and Punchbowl on Oahu). To v11.130 every member stood
  // on the plateau, and one whose top stayed under an older neighbour's flank was struck
  M.forEach((m,j)=>{m.host=-1;m.hd=0;let best=0;M.forEach((q,i)=>{if(i===j||q.age-m.age<q.Ts||q.V<=m.V)return;const d=Math.hypot(q.x-m.x,q.z-m.z);if(d>=q.R-0.5*m.R)return; /* bigger, its shield built before this one's birth (a vent on a shield still growing is its flank, buried as before), and it stands mostly on it */const s=q.H*(1-d/q.R);if(s>best){best=s;m.host=i;m.hd=d;m.hostId=q.id;}});});
  M.forEach((m,j)=>{m.up=M.map((q,i)=>i).filter(i=>{if(i===j)return false;const q=M[i],rx=q.x-m.x,rz=q.z-m.z,al2=rx*ux+rz*uz,la=Math.abs(rx*uz-rz*ux);return al2>0&&al2<K.fedL*1000&&la<0.7*m.R+0.5*q.R;});m.fed=false;});
  // a member that cannot come within 200 m of the lowest sea even at its birth, on the swell, unloaded, is a seamount whatever happens: not stepped
  const deep=M.map(m=>m.host<0&&K.plate+(K.top-K.plate)*m.pw+Math.max(m.rl0,m.rl[0])+cool(m.age)+K.swell+m.H<-120-K.photic-200);
  const ord=M.map((m,i)=>i).sort((a,b)=>M[b].age-M[a].age); // oldest first: the loads are born in this order
  const run=mask=>{const Fl=new Float64Array(n),Ld=new Float64Array(n),S=[],grow=[];let ob=0;for(let j=0;j<n;j++)if(mask[j])S.push(j);
    M.forEach(m=>{m.plat=K.plate+(top-K.plate)*m.pw;m.off=0;m.born=false;m.E=0;m.Ef=0;m.peak=-1e9;m.reef=false;m.alive=false;m.rt=0;m.ring=0;m.lit=null;m.surf=null;m.src=-1;m.srcD=0;m.exp=0;m.died=null;m.lastB=null;m.litNow=false;m.zv=-1e9;m.bh=null;m.bs=null;});
    const litPrev=new Uint8Array(n);
    for(let k=Math.round(K.span/RG_DT);k>=0;k--){const t=k*RG_DT,sea=rgSea(t),C=cool(t);T(t,o);const px=o.x,pz=o.z;
      while(ob<n&&M[ord[ob]].age>t)grow.push(ord[ob++]);
      for(let g=grow.length-1;g>=0;g--){const i=grow[g],m=M[i],l=m.V*Math.min(1,(m.age-t)/m.Ts),dl=l-Ld[i];if(dl>0){for(const j of S)Fl[j]+=Kf[i*n+j]*dl;Ld[i]=l;}if(l>=m.V)grow.splice(g,1);}
      for(const j of S){const m=M[j];if(t>=m.age)continue;const dx=(m.x-px)/(K.swellW*1000),dz=(m.z-pz)/(K.swellW*1000);
        const base0=m.plat+(m.rl0||m.rl[0]?rlT(m.rl,t):0)+C+K.swell*Math.exp(-dx*dx-dz*dz)-Fl[j];if(m.host>=0){const Hq=M[m.host];if(Hq.born&&Hq.lastB!==null)m.off=Math.max(0,Hq.lastB+(Hq.zv-Hq.lastB)*Math.max(0,1-m.hd/Hq.R)-base0);} // v11.131: on its host's surface, which sinks and wears as the host does
        const base=base0+m.off,gr=Math.min(1,(m.age-t)/m.Ts),dB=m.lastB===null?0:base-m.lastB;m.lastB=base;if(k<=RG_TERR.n){if(!m.bh)m.bh=new Float32Array(RG_TERR.n+1);m.bh[k]=base;} /* v11.281: its base over the last RG_TERR.win Myr, for its shorelines (rgBench) */
        if(!m.born){m.born=true;rgShape2(m,sea-base);} // v11.121: the edifice by where its base lies now, at its birth
        let zv=base+m.H*Math.cbrt(gr)-m.E;
        if(gr>=1){if(m.bs===null)m.bs=base;if(zv>sea){const de=K.erode*(zv-sea)*RG_DT;m.E+=de;m.Ef+=de;} /* v11.153: the rain's share kept (m.Ef), apart from the sea's planation below */if(zv>sea-K.wb&&zv<sea+30&&!(m.alive&&m.rt>=zv-1))m.E+=K.plane*1000*RG_DT;zv=base+m.H-m.E;}
        if(zv>m.peak)m.peak=zv;m.zv=zv;
        // the reef: it takes hold once the shield is done on rock in the shallows — a fringe at the shore, or a cap on a summit just under — and keeps
        // to the sea at K.reef while the sea is over it; left deeper than K.photic it drowns, and takes hold again only if rock comes back into the shallows
        if(m.reef){m.rt+=dB;if(m.sw&&m.rt>sea)m.rt-=RL.diss*1000*RG_DT;} // v11.126: a swept reef top the sea has left dissolves (stepped only on the necks: a full-rate reef regrows its ~1 m a cycle, and the young province stays the same to the bit)
        const fed=m.up.length>0&&!m.up.some(i=>litPrev[i]);m.fed=fed; // v11.130: fed now, by what stands in the light upstream now
        if(gr>=1&&!m.alive&&(!fed||K.fedK>0)&&Math.max(zv,m.reef?m.rt:-1e9)>sea-K.photic*0.5){const rtop=Math.min(0.75*m.R,m.E/RG_S);if(!m.reef)m.ring=RG_COAST.on?Math.max(800,Math.min(0.75*m.R,(m.E-m.Ef)/RG_S)+Math.max(0,zv+m.Ef-sea)/RG_SA):Math.max(800,rtop+Math.max(0,zv-sea)/RG_SA);m.reef=true;m.alive=true;m.rt=Math.min(sea,Math.max(zv,m.rt));m.died=null;}
        if(m.alive){if(m.rt<sea)m.rt+=Math.min(K.reef*(fed?K.fedK:1)*(m.sw?RL.swept:1)*1000*RG_DT*Math.exp(-(sea-m.rt)/K.light),sea-m.rt);else m.exp+=RG_DT;if(m.rt<sea-K.photic&&zv<sea-K.photic){m.alive=false;m.died=t;}}
        const topv=Math.max(zv,m.reef?m.rt:-1e9);m.litNow=topv>sea-K.photic;
        if(m.litNow&&m.lit===null){m.lit=t;let bd=1e18;for(let i=0;i<n;i++)if(i!==j&&litPrev[i]){const d=Math.hypot(M[i].x-m.x,M[i].z-m.z);if(d<bd){bd=d;m.src=i;m.srcD=d;}}}
        if(zv>sea&&m.surf===null)m.surf=t;}
      for(const j of S)litPrev[j]=M[j].litNow?1:0;}
    for(let j=0;j<n;j++){let f=0;for(let i=0;i<n;i++)f+=Kf[i*n+j]*Ld[i];M[j].fl=f;} // today's loads on every member, stepped or not
    let fr=0;for(let i=0;i<n;i++)fr+=refK[i]*M[i].V;return K.plate+(top-K.plate)*refW+swellAt(ref.x,ref.z,0)-fr;}; // the floor at ref now (6 km east of the first anchor: to v11.279 beside ours, and solved for)
  // the tuned (K.tune): Newton then secant on each held volume (log) for its summit today (to v11.279 the pins' too, and the plateau's level for the floor beside ours)
  const pm=M.map(m=>!!m.tuned),all=M.map((m,i)=>!deep[i]),prev=M.map(()=>null);let it=0,err=0;
  if(pm.some(Boolean))for(err=1e9;it<40;it++){run(pm);err=0;
    for(let q=0;q<M.length;q++){const m=M[q];if(!m.tuned)continue;const e=m.zv-m.target,lv=Math.log(m.V),p=prev[q];err=Math.max(err,Math.abs(e));
      let d=p&&Math.abs(e-p.e)>1e-6?-e*(lv-p.lv)/(e-p.e):-e/Math.max(50,m.H/3*0.6);d=clamp(d,-1,1);prev[q]={lv,e};m.V=Math.exp(lv+d);rgShape(m);}
    if(err<1)break;}
  run(all);M.forEach((m,i)=>{if(deep[i]){m.zv=m.plat+m.rl0+swellAt(m.x,m.z,0)+m.H-m.fl;m.peak=m.zv;}}); // the unstepped: today's summit on today's swell, under today's loads
  // today: each member's state, its flat top, its shore, and what the history says of its life
  for(const m of M){const s=m.zv,building=m.age<m.Ts;m.rtop=Math.min(0.75*m.R,m.E/RG_S);m.shore=s>0?(RG_COAST.on?Math.min(0.75*m.R,(m.E-m.Ef)/RG_S)+(s+m.Ef)/RG_SA:m.rtop+s/RG_SA):m.reef&&m.rt>0?m.ring:0; /* v11.153: a member's coast where its flank, as the rain left it, meets the sea (RG_COAST) */m.top=Math.max(s,m.reef?m.rt:-1e9);
    m.state=building?(s>0?'shield':'young'):s>150?'high':s>0?(m.alive?'rim':'low'):m.reef&&m.rt>5?'raised':m.alive&&m.rt>-K.photic?(m.ring>6000?'bank':'atoll'):m.reef?(m.rt>-150?'drowned':'guyot'):m.E>0?'guyot':'seamount';
    m.land=m.shore>0?Math.PI*m.shore*m.shore/1e6:0;} // km², the disc's
  return {fz:{nx:nfx,nz:nfz,sp,ph0},K,M,pulses,flux,track:T,tg,top,al,cf,err,iter:it,head,platW,swellAt,ref,cen,rlAt,rlT,rlG,rlTg,rlNeck,tAge,
    floorAt:(x,z)=>{let f=K.plate+(top-K.plate)*platW(x,z)+swellAt(x,z,0);if(RL)f+=rlT(rlAt(x,z),0);for(const m of M)f-=cf*rgKei(hyp2(m.x-x,m.z-z)/al)*m.V;return f;}};
}
// the members whose land stands over the sea's horizon from the surface at (x, z): a summit h at d clears the curve's drop d²/2R'; `haze` is the
// ordinary day's 30 km (horizon.js's air), the clear day's 110 (ARCHIPELAGO)
function regionSeen(R,x,z){const out=[];for(const m of R.M){if(m.top<=0)continue;const d=Math.hypot(m.x-x,m.z-z),drop=d*d/(2*RG_R);if(d>1000&&m.top>drop)out.push({m,d,clear:d<110000,haze:d<30000});}return out.sort((a,b)=>a.d-b.d);}
// the province today as heights on an n² grid of `span` metres whose corner is (x0, z0), at cell centres: the floor (the plateau, the swell, the moats
// and arches, the hills) under every member's cone, flat top, reef ring and lagoon; `inner(x,z)` (optional) is the game's own ground, which takes over
// inside its square of half-side `half` past a 3 km blend (so the picture and the basins carry the records as the game has them)
function regionGrid(R,x0,z0,span,n,inner,half){const HB=typeof half==='number'?[-half,half,-half,half]:half; // the game's ground inside ±half, or a rectangle [x0, x1, z0, z1] (v11.112)
  const H=new Float32Array(n*n),c=span/n,K=R.K,M=R.M,st=4,nc=Math.ceil(n/st)+2,C=new Float32Array(nc*nc);
  for(let j=0;j<nc;j++)for(let i=0;i<nc;i++)C[j*nc+i]=R.floorAt(x0+(i*st+0.5)*c,z0+(j*st+0.5)*c); // the plateau, the swell and the flexure are smooth over km: every 4th cell, then bilinear
  for(let j=0;j<n;j++){const z=z0+(j+0.5)*c,fj=j/st,j0=fj|0,v=fj-j0;for(let i=0;i<n;i++){const x=x0+(i+0.5)*c,fi=i/st,i0=fi|0,u=fi-i0,k=j0*nc+i0;
    H[j*n+i]=(C[k]*(1-u)+C[k+1]*u)*(1-v)+(C[k+nc]*(1-u)+C[k+nc+1]*u)*v+(typeof fbm==='function'?(fbm(x*0.00012+7,z*0.00012+3,3)-0.5)*2*K.hill:0);}}
  for(const m of M){const s=m.zv,rt=m.rtop,reach=m.R*1.6+3000,i0=Math.max(0,Math.floor((m.x-reach-x0)/c)),i1=Math.min(n-1,Math.ceil((m.x+reach-x0)/c)),j0=Math.max(0,Math.floor((m.z-reach-z0)/c)),j1=Math.min(n-1,Math.ceil((m.z+reach-z0)/c));
    const ring=m.reef&&(m.state!=='high'&&m.state!=='shield'||m.alive&&m.rt>-K.photic&&m.ring>m.shore+400),lag=rgLagD(m.ring); // v11.121: a high island's barrier too; v11.123 the lagoon by rgLagD
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=x0+(i+0.5)*c-m.x,dz=z0+(j+0.5)*c-m.z,r=Math.sqrt(dx*dx+dz*dz);if(r>reach)continue;
      let g=s>0?(r<rt+s/RG_SA?s-Math.max(0,r-rt)*RG_SA:-(r-rt-s/RG_SA)*RG_S):s-Math.max(0,r-rt)*RG_S;
      if(ring)g=Math.max(g,r<=m.ring?m.rt-Math.min(lag,Math.max(0,m.ring-400-r)*0.05):m.rt-(r-m.ring)*0.9); // v11.123: the fore-reef 42° (31° to v11.122); the crest 400 m wide at the ring, the lagoon (a bank's flat) inside, the fore-reef's talus outside
      const q=j*n+i;if(g>H[q])H[q]=g;}}
  if(inner)for(let j=0;j<n;j++){const z=z0+(j+0.5)*c;for(let i=0;i<n;i++){const x=x0+(i+0.5)*c,e=Math.min(x-HB[0],HB[1]-x,z-HB[2],HB[3]-z);if(e>0){const w=smooth(0,3000,e),q=j*n+i;H[q]+=(inner(x,z)-H[q])*w;}}}
  return H;}
// the water each cell exchanges with the open ocean through: the shallowest point on its deepest way to the grid's edge (a priority flood from the
// edge, lowest first). A cell whose floor lies under that (by th, 30 m unless given; world.js chemoInit passes 1, so a basin's walls are its) is
// enclosed; the enclosed cells in one piece are a basin with that sill. A basin is silled as ours was (PLANET, the basin: anoxic under the sill,
// its chemocline 20 m below it) when the water coming in over its sill is the oxygen minimum's, not the ventilated deep's — the sill above
// OXY.floor (-1100; Santa Barbara Basin goes anoxic behind a 475 m sill on the minimum's water) and below -100 (a lagoon the tide flushes) — when
// its floor lies 150 m or more under the sill, and when it is 10 km² or more (v11.96: a hollow smaller is stirred clean; the outer flank's
// ribbing made 0.5-1.6 km² "basins" at -2500 to -3500)
// v11.115 (the province): the flood a generator, yielding every 16k cells, so world.js chemoGen can spread it over frames (a 955 × 568 grid is
// ~0.25 s at once); regionBasins runs it whole, the same answer
function regionBasins(H,n,cell,th,nz){const g=rgBasinsGen(H,n,cell,th,nz);for(;;){const r=g.next();if(r.done)return r.value;}}
const RG_N4X=[1,-1,0,0],RG_N4Y=[0,0,1,-1]; // v11.148: a cell's four neighbours, in the flood's order (to v11.147 a list of four pairs made anew at every cell: four million small arrays a flood)
function* rgBasinsGen(H,n,cell,th,nz){if(th===undefined)th=30;if(nz===undefined)nz=n;const N=n*nz,F=new Float32Array(N).fill(Infinity),hp=new Int32Array(N),lab=new Int32Array(N).fill(-1);let hn=0,yc=0;
  const up=k=>{const v=hp[k];while(k>0){const p=(k-1)>>1;if(F[hp[p]]<=F[v])break;hp[k]=hp[p];k=p;}hp[k]=v;},
    down=()=>{const v=hp[--hn];let k=0;for(;;){let c=2*k+1;if(c>=hn)break;if(c+1<hn&&F[hp[c+1]]<F[hp[c]])c++;if(F[hp[c]]>=F[v])break;hp[k]=hp[c];k=c;}hp[k]=v;};
  const push=i=>{hp[hn]=i;up(hn++);};
  const seed=k=>{if(F[k]===Infinity){F[k]=H[k];push(k);}}; // the edge: the open ocean (v11.112: an n × nz grid; a square's order as before)
  for(let i=0;i<Math.max(n,nz);i++){if(i<n){seed(i);seed((nz-1)*n+i);}if(i<nz){seed(i*n);seed(i*n+n-1);}}
  while(hn){if((++yc&16383)===0)yield;const k=hp[0];if(hn>1)down();else hn=0;const x=k%n,y=(k/n)|0,f=F[k];
    for(let d=0;d<4;d++){const xx=x+RG_N4X[d],yy=y+RG_N4Y[d];if(xx<0||yy<0||xx>=n||yy>=nz)continue;const q=yy*n+xx;if(F[q]!==Infinity)continue;F[q]=Math.max(H[q],f);push(q);}}
  const B=[];for(let k=0;k<N;k++){if((k&65535)===65535)yield;if(lab[k]>=0||F[k]-H[k]<th||F[k]>=0)continue;const b={id:B.length,sill:F[k],floor:H[k],cells:0,sx:0,sz:0},st=[k];lab[k]=b.id;
    while(st.length){const q=st.pop(),x=q%n,y=(q/n)|0;b.cells++;b.sx+=x;b.sz+=y;if(H[q]<b.floor)b.floor=H[q];
      for(let d=0;d<4;d++){const xx=x+RG_N4X[d],yy=y+RG_N4Y[d];if(xx<0||yy<0||xx>=n||yy>=nz)continue;const r=yy*n+xx;if(lab[r]>=0||F[r]-H[r]<th||Math.abs(F[r]-b.sill)>1)continue;lab[r]=b.id;st.push(r);}}
    // silled: still water behind its sill; anoxic only if world.js chemoD says its food outruns its inflow (v11.108) — b.chemo is where the line would be
    b.area=b.cells*cell*cell/1e6;b.cx=b.sx/b.cells;b.cz=b.sz/b.cells;b.silled=b.sill<-100&&b.sill>(typeof OXY==='object'?OXY.floor:-1100)&&b.sill-b.floor>=150&&b.area>=10;b.chemo=b.silled?b.sill-20:null;B.push(b);}
  return {F,lab,B};}
// ---------- the region in the game (v11.102, GLOBE §8 step 5) ----------
// The square rebuilt from the model. Every member whose ground reaches the world (the square and the far layer's 2 km past it) is a record in
// ISLANDS, its shape its state's from islandH's kit and its numbers the history's — where it stands, its summit or its reef's top today, the
// reef's ring, the shore — and the floor under them all is the model's (the plateau, the plume's swell, every load's moat and arch), where to
// v11.101 it was a flat −1100 and a hand-built sill. Run at load from the seed and the knobs (the recipe: the repository's rule 3); to v11.279
// ours and the giant were their own records (the pins), only their reach grown where the model's floor lay deeper than their flanks were cut for.
// The shapes, by state:
//   high, shield — land: the kit's shield surface from the shore (the model's) to the summit (its height today), gullies by the rain, a caldera
//     and flows down two rift zones on an active shield or one under 1 Myr (the zones on the province's fracture grain, K.fracA, as the births
//     are); offshore a shelf cut by the waves for as long as it has stood (the giant's at its 1.3 Myr, narrower when younger, wider when older;
//     an active shield has none: its lava reaches the sea), cut into the land (the coast retreats; the flank stays where the model's 12° cone
//     puts it, its toe at −290 1.4 km past the model's shore), the eight terraces at its edge, the flank at 12°.
//   atoll, bank, drowned — the reef: ours scaled to the ring — the rim at the reef's top (awash, islets to +6, or under), broken by passes; the
//     lagoon inside, deeper on a wider ring (a bank's flat at 20 under); outside, ours fore-reef, shelf and terraces, the flank at 17° easing to 12°.
//   seamount, guyot, young — a cone: a low dome on the summit (a guyot's planed flat), the flank from 20° easing to 12°, the upper 200 m swept
//     bare (R.bare) and knobbed with pillow mounds 30 m high (R.knob). A growing seamount is given no heat yet: seed 32's lies inside an older member and is not built.
// A member whose summit lies under another's ground at its centre is not built: the model draws every cone from the plateau, and a birth on an
// older member's flank there is a cone inside it (seed 32: three — the 0.99 and 2.62 Ma seamounts on the 308 m island's land, the 40 kyr one
// inside the drowned atoll at the west edge — and a guyot under the awesome shield's flank).
const RG_FLG=1000; // the floor's grid (m): the moats and the swell are smooth over tens of km; a Catmull-Rom patch reads it with no crease at a line
let RG_FL=null;
// v11.106: the lattice is fixed by its origin (ox, oz: v11.102's, the old square's members' extent less a node) and may start mi, mj nodes
// before it, so a node the old grid had is the same double, and a read in the old square the same arithmetic, to the bit
function rgFloorInit(R,ox,oz,mi,mj,x1,z1){const G=RG_FLG,nx=mi+Math.ceil((x1-ox)/G)+2,nz=mj+Math.ceil((z1-oz)/G)+2,H=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)H[j*nx+i]=R.floorAt(ox+(i-mi)*G,oz+(j-mj)*G);RG_FL={G,x0:ox,z0:oz,mi,mj,nx,nz,H};}
function rgCR(a,b,c,d,t){return b+0.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));}
// the model's floor at (x, z) (world.js sample's basement): the grid's patch, its edge held beyond it
function rgFloor(x,z){const F=RG_FL;if(!F)return BASIN.h;const u=clamp((x-F.x0)/F.G,1-F.mi,F.nx-F.mi-2.000001),v=clamp((z-F.z0)/F.G,1-F.mj,F.nz-F.mj-2.000001),i=Math.floor(u),j=Math.floor(v),tu=u-i,tv=v-j,H=F.H,n=F.nx;
  let k=(j+F.mj-1)*n+i+F.mi;const a=rgCR(H[k-1],H[k],H[k+1],H[k+2],tu);k+=n;const b=rgCR(H[k-1],H[k],H[k+1],H[k+2],tu);k+=n;const c=rgCR(H[k-1],H[k],H[k+1],H[k+2],tu);k+=n;
  return rgCR(a,b,c,rgCR(H[k-1],H[k],H[k+1],H[k+2],tu),tv);}
// a record's ground along a radius with no noise and no warp: islandH's profile, terraces, land, rim and lagoon, and lower flank (the foot, the reach, the burial)
// a flank's drop rf m past its start: s0 eased in over w, easing to s1 between a and b (rgRadial's; v11.127 the platform's walls too)
function rgFlank(rf,F){const t=Math.min(rf/F.w,1),d0=rf<F.w?F.w*(t*t*t-0.5*t*t*t*t):rf-0.5*F.w,u=clamp((rf-F.a)/(F.b-F.a),0,1),d1=rf<F.a?0:rf<F.b?(F.b-F.a)*(u*u*u-0.5*u*u*u*u):rf-0.5*(F.a+F.b);return F.s0*d0-(F.s0-F.s1)*d1;}
// v11.142 (analysis_archipelago §11.4): a carbonate margin's fall rf m past its edge — the slopes F.s[0], F.s[1], … each eased into the next over
// F.t's [a, b] m (the first eased in over F.w): its wall, its slope, its apron (rgPlat)
function rgRamp(rf,a,b){if(rf<=a)return 0;if(rf>=b)return rf-0.5*(a+b);const u=(rf-a)/(b-a);return (b-a)*(u*u*u-0.5*u*u*u*u);}
function rgSlope(rf,F){const s=F.s,t=F.t;let h=s[0]*rgRamp(rf,0,F.w);for(let i=0;i<t.length;i++)h-=(s[i]-s[i+1])*rgRamp(rf,t[i][0],t[i][1]);return h;}
function rgRadial(R,r){let h=R.h0;for(const s of R.prof)h-=s[2]*smooth(s[0],s[1],r);const T=R.terr;h-=T.n*T.step*smooth(T.r0,T.r1,r);
  if(R.land&&r<R.land.r){const tl=1-r/R.land.r,S=tl*tl*(3-2*tl);h+=(R.land.b?R.land.h-R.land.b:R.land.h)*(0.55*tl+0.45*S);}
  const F=R.flank,rf=r-F.r;if(rf>0)h-=rgFlank(rf,F);
  if(R.rimR!==undefined){h=lerp(h,R.lagH,smooth(R.rimR-R.rimW*0.4,R.rimR-R.rimW*1.6,r));h=lerp(h,(R.rimH||0)+2.5,smooth(R.rimR-R.rimW,R.rimR-R.rimW*0.3,r)*smooth(R.rimR+R.rimW,R.rimR+R.rimW*0.3,r));}
  if(R.barrier){const c=rgCap(R.barrier,r);if(c>h)h=c;}
  return h;}
// v11.121 (analysis_archipelago §2.5, §6; the person, 12 Nov 2026): a high island's barrier reef — R.barrier: its ring r, the crest's half-width w,
// its top today, the lagoon's floor lag, the fore-reef's slope s. A cap of reef over the island's own ground, by max (the land stands above it):
// the lagoon from the coast to the ring, the crest awash or under, outside a wall and the fore-reef at s down onto the island's flank. The
// model gave four high islands a living ring off their coast that no record drew (Bora Bora's, Mayotte's stage). rgCap is it with no noise
// (the radial profile, the bounds); world.js islandH's adds the crest's islets and its passes
function rgCap(B,r){const c=r<=B.r?lerp(B.top-14,B.lag,smooth(B.r-B.w*0.4,B.r-B.w*1.6,r)):B.top-14-(r-B.r)*B.s;return lerp(c,B.top+2.5,smooth(B.r-B.w,B.r-B.w*0.3,r)*smooth(B.r+B.w,B.r+B.w*0.3,r));}
// v11.398: the slides and the lava deltas of a growing volcano's coast (world.js slumpAt draws them, and says why). R.slp holds SLP.n numbers for each:
// 0 its angle, 1 the metres a radian there, 2 its head, m out from the old shore, 3 its length, 4 its half-width, 5 its walls' width, 6 its blocks, 7 how
// far its rubble runs, 8 how fresh (0–1), 9 how thick the rubble; then three for each of four blocks: how far its back has gone down, how far its lip
// stands up, the level the sand has filled behind it to; from 22 the share of each block that is its tread. A delta has no blocks: 2 its top's level, 3 how
// far it reaches out, 4 its half-width, 5 its seed, 7 its front's slope, 8 how fresh. R.sls, R.sli: which of them touch each of `bins` sectors.
// RG_SLP: min the least land radius; jt where the old jitter dies out, m inside the shore; fresh the share of slides still bare; kinds, by sp their mean
// spacing along the shore: the deltas (E reach, W half-width, T top, s front), then the slides (L length, W half-width, n blocks, d0 head, Ld rubble's run,
// bd sand behind a lip, B the lip, p the rubble)
const RG_SLP={on:true,min:2500,jt:[1700,50],bins:1024,fresh:0.18,kinds:[
  {dl:1,sp:620,E:[60,330],W:[110,430],T:[-6,4],s:[0.5,0.85]},
  {sp:5200,L:[1300,2600],W:[800,1700],n:[2,4],d0:[200,1200],Ld:[1500,3500],bd:[14,34],B:[12,34],p:0.9},
  {sp:1500,L:[260,900],W:[170,520],n:[1,2],d0:[10,900],Ld:[350,1200],bd:[8,24],B:[8,30],p:0.85,sh:1},
  {sp:300,L:[150,430],W:[90,300],n:[1,1],d0:[-40,520],Ld:[160,500],bd:[6,15],B:[4,16],p:0.7,sh:1}]};
const rgSlumpy=R=>RG_SLP.on&&!!R.land&&!R.land.b&&!R.sat&&R.state==='shield'&&R.land.r>RG_SLP.min; // a volcano still building, big enough
// v11.401: the shelf's numbers for each sector of the coast (world.js SHF says what each is). By what made it: none where the lava is new (nw: the rift arms' capes, and the stretches a flow has reached since), the surf's side cut wider and deeper than the lee's, and each number wandering along the shore
const RG_SHF={sq:0.5,bins:1024,sl:[1/5200,0.44,0.56,118],arm:[0.10,0.12],fl:[1/2300,0.66,0.74,32],lee:[11,4.2,1.8,29,17,43,56],surf:[17,8.5,3,34,22,48,63],vary:[0.35,0.25,0.6,0.16,0.18,0.08,0.09]};
const rgShore=(R,a,o)=>rgAt(R,R.land.r/(1+0.16*anT(R.an,1,a+0.32*anT(R.an,0,a))),a,o),_rsP={x:0,z:0}; // the old shore at the record's angle a, in the world
const rgWay=(R,a,l,s)=>{rgShore(R,a,_rsP);return vnoise(_rsP.x*l+s,_rsP.z*l+31);}; // a noise along it, by the world's metres
function rgNew(R,a){let w=0;for(const r of R.rifts||[]){let d=a-r;d-=TAU*Math.round(d/TAU);w=Math.max(w,smooth(RG_SHF.arm[0]+RG_SHF.arm[1],RG_SHF.arm[0],Math.abs(d)));}const F=RG_SHF.fl;return Math.max(w,smooth(F[1],F[2],rgWay(R,a,F[0],F[3])));}
const rgWhole=(R,a)=>{const S=RG_SHF.sl;return smooth(S[1],S[2],rgWay(R,a,S[0],S[3]));}; // 1 where the coast stands whole, 0 where it has slid
function rgShelf(R){const C=RG_SHF,N=C.bins,V=new Float64Array((N+1)*SHF.n),P={x:0,z:0},Q={x:0,z:0};let s=0;
  for(let i=0;i<=N;i++){const a=(i%N)/N*TAU;rgShore(R,a,P);if(i)s+=Math.hypot(P.x-Q.x,P.z-Q.z);Q.x=P.x;Q.z=P.z;const dx=P.x-R.x,dz=P.z-R.z,ex=smooth(0.35,0.75,0.5-0.5*(dx*WIND_C+dz*WIND_S)/Math.hypot(dx,dz)),v=[1-rgNew(R,a)];
    for(let k=0;k<7;k++)v.push(lerp(C.lee[k],C.surf[k],ex)*(1+C.vary[k]*2*(rgWay(R,a,1/1700,k*17+5)-0.5)));
    v.push(s);V.set(v.map(q=>Math.round(q*1000)/1000),i*SHF.n);}
  R.shf=V;}
// how squarely the old shore faces straight out from the middle at the angle a, 1 to 0; the least over w radians either side. Where it runs nearly outward (the notches between the lobes) the metres out from it go by up to nine times too fast, and a slide there was a step 36 m high (to v11.400): none under RG_SHF.sq
function rgSquare(R,a,w){let m=1;for(let k=w?-4:0;k<=(w?4:0);k++){const q=a+k/4*w;rgShore(R,q-0.003,_rsP);const x=_rsP.x,z=_rsP.z;rgShore(R,q+0.003,_rsP);const tx=_rsP.x-x,tz=_rsP.z-z,mx=(_rsP.x+x)/2-R.x,mz=(_rsP.z+z)/2-R.z;m=Math.min(m,Math.abs(mx*tz-mz*tx)/(Math.hypot(tx,tz)*Math.hypot(mx,mz)));}return m;}
function rgSlumps(R,m){const C=RG_SLP,L=R.land;if(!rgSlumpy(R))return;const P={},Q={},out=[];
  R.jt=[L.r-C.jt[0]/R.sc,L.r-C.jt[1]/R.sc];
  const at=a=>{const aS=a+0.32*anT(R.an,0,a),r=L.r/(1+0.16*anT(R.an,1,aS));rgAt(R,r,a-0.004,P);rgAt(R,r,a+0.004,Q);const mA=Math.round(Math.hypot(P.x-Q.x,P.z-Q.z)/0.008);rgAt(R,r,a,P);return {mA,sl:+(Math.hypot(P.x-R.x,P.z-R.z)/r).toFixed(6)};};
  // Each kind has its slots round the coast and each slot draws from a generator of its own, and what comes of the geometry is rounded: the browser's
  // and node's last bits differ, and a chain of draws made of that another coast
  C.kinds.forEach((F,fi)=>{const N=Math.ceil(TAU*L.r*R.sc/(0.4*F.sp));for(let i=0;i<N;i++){const h=mulberry(WB.hashString('slump:'+m.id+':'+fi+':'+i)),rd=q=>q[0]+(q[1]-q[0])*h(),a=(i+0.1+0.8*h())/N*TAU,g=at(a);
    const nw=F.dl?rgNew(R,a):0;if(h()>=lerp(1,0,nw)*TAU*g.mA/N/F.sp*2*smooth(0.15,0.65,vnoise(a*L.r*R.sc/3800+R.ns,F.sp))*(F.sh?1-F.sh*rgWhole(R,a):1)+nw*0.9)continue; // they come in stretches; the smaller ones hardly at all where the coast stands whole (v11.401: to v11.400 they left no shelf anywhere)
    if(F.dl){const v=[a,g.mA,rd(F.T),rd(F.E),rd(F.W),h()*200,0,rd(F.s),Math.max(0.85*nw,h()<2*C.fresh?0.8:0.33+0.09*h())];while(v.length<SLP.n)v.push(0);if(rgSquare(R,a,v[4]/g.mA)>=RG_SHF.sq)out.push(v);continue;}
    const Ls=rd(F.L),W=rd(F.W),n=F.n[0]+Math.floor((F.n[1]-F.n[0]+1)*h()),d0=rd(F.d0),B=d=>Math.round(20*rgRadial(R,L.r+d/g.sl))/20,v=[a,g.mA,d0,Ls,W,0,n,rd(F.Ld),h()<C.fresh?0.95:0.33+0.09*h(),F.p*(0.6+0.4*h())];
    let D1=0;for(let k=0;k<4;k++){if(k>=n){v.push(0,0,0);continue;}const th=0.22*Ls,lv=B(d0+th+(k+0.7)/n*(Ls-th))-5,bd=rd(F.bd),D=B(d0+k/n*Ls)-lv+bd,b=rd(F.B);if(!k)D1=D;v.push(D,b,lv);}
    v[5]=Math.max(20,D1/1.35);for(let k=0;k<4;k++){const Hf=k<n?v[11+3*k]+(k+1<n?v[13+3*k]:0.2*Ls/n):0;v.push(1-clamp(Hf*n/(1.25*Ls),0.25,0.6));} // each block's front as wide as its height asks
    while(v.length<SLP.n)v.push(0);if(rgSquare(R,a,1.4*W/g.mA)>=RG_SHF.sq)out.push(v);}});
  rgShelf(R);nlPlan(R,m.id);
  const nb=C.bins,bin=Array.from({length:nb},()=>[]);out.forEach((v,i)=>{const hw=(1.65*v[4]+90)/v[1],b0=Math.floor((v[0]-hw)/TAU*nb),b1=Math.floor((v[0]+hw)/TAU*nb);for(let b=b0;b<=b1;b++)bin[((b%nb)+nb)%nb].push(i);});
  R.slp=new Float64Array(out.length*SLP.n);out.forEach((v,i)=>R.slp.set(v,i*SLP.n));R.sls=new Int32Array(nb+1);const ids=[];bin.forEach((q,b)=>{R.sls[b]=ids.length;ids.push(...q);});R.sls[nb]=ids.length;R.sli=Int16Array.from(ids);}
// the most a record's ground (h or the smooth hs) can stand at a distance d from its centre, on a table of RG_HIS steps (world.js sample skips a
// record that cannot raise the ground or give the conditions): its radius warped ±16% (islandH's rw), its flank's toe ±60 and the drop ribbed
// +15%, and what the radial profile leaves out — the hills (10.5), the rift ridges (8), a terrace's step (12), the rim's noise (3.5), a
// seamount's knobs, a reef's spurs (v11.107: 0.6·CARB.A over the smooth flank), the land's cliff and flows — with 5 to spare. `quiet`: past it every field the record gives but its influence is open water's (its shelf edge, rim, land,
// rift arms); the influence sample() takes from islandW alone (world.js).
const RG_HIS=50;
function rgBound(R){const F=R.flank,L=R.land,ex=10.5+8+12+4+5+(rgSlumpy(R)?90:0)+(R.knob||0)+(R.carb?0.6*CARB.A:0)+(L?L.cliff+(L.flows?L.flows.h:0)+(L.flows&&L.ag?AGE.rl.t[1]+AGE.rl.lev+AGE.rl.aa+AGE.rl.pa:0):0),n=Math.ceil(R.reach/RG_HIS)+1,hi=new Float32Array(n),Q=Object.assign({},R,{flank:Object.assign({},F,{r:1e9})}); /* v11.148: the record without its flank, once (to v11.147 copied anew at each of the table's radii) */
  const at=r=>{const rf=r-(F.r+60);let d=0;if(rf>0){const t=Math.min(rf/F.w,1),d0=rf<F.w?F.w*(t*t*t-0.5*t*t*t*t):rf-0.5*F.w,u=clamp((rf-F.a)/(F.b-F.a),0,1),d1=rf<F.a?0:rf<F.b?(F.b-F.a)*(u*u*u-0.5*u*u*u*u):rf-0.5*(F.a+F.b);d=F.s0*d0-(F.s0-F.s1)*d1;}
    return Math.max(rgRadial(Q,r)-0.85*d,R.barrier?rgCap(R.barrier,r):-1e9,R.barrier&&R.vly&&r>=R.land.r+(R.barrier.r-R.land.r)*(1-R.vly.kl)-R.barrier.w&&r<=R.barrier.r+R.barrier.w?R.barrier.top+2.5:-1e9);}; /* v11.151: a ring that steps back in its lee (rgRingAt) has its crest anywhere from there out */
  for(let k=0;k<n;k++){const a=0.84*k*RG_HIS,b=1.16*(k+1)*RG_HIS;let m=-1e9;for(let q=0;q<=8;q++){const v=at(a+(b-a)*q/8);if(v>m)m=v;}hi[k]=m+ex;}
  // v11.138: a ridge's crest at this ring (its own radius from 0.84 of the ring's, less its widest half-width: the nearest it can stand), and margin
  // v11.138: the ridges' bound is not here but by the point (world.js rdgBound, which sample() takes with this): by the radius it held all round
  for(let k=n-2;k>=0;k--)if(hi[k]<hi[k+1])hi[k]=hi[k+1]; // never rising outward: a bump between the table's points is covered by the next
  R.hi=hi;R.hiS=RG_HIS;R.quiet=Math.max(R.terr.r1+150,R.riftR?R.riftR[2]:0,L?L.r:0,R.rimR!==undefined?R.rimR+R.rimW:0,R.barrier?R.barrier.r+R.barrier.w:0)/0.84+100;}
// v11.123 (analysis_archipelago §1.4, §6 step 3): a lagoon's depth below its reef's top by its ring — a lagoon is mostly limestone the lowstands'
// rain dissolved, so a wider catchment digs deeper (Purdy & Winterer 2001; Gischler et al. 2014, the Maldives: depth with area): 18 m on a
// 1 km ring, ~31 on 4, ~40 on 9, ~50 on 21, at most 60. To v11.122 18 + 6 a km to 40, and a ring past 6 km (a 'bank') flat at 20: the widest the shallowest
function rgLagD(rr){return clamp(10+13*Math.log(1+rr/1000),18,60);}
// v11.121: a barrier at ring rr whose reef's top is rt today — the lagoon as an atoll's of that ring (rgRecord's reef branch), the crest as wide, the fore-reef 31°
function rgBarrier(rr,rt){return {r:rr,w:Math.round(clamp(0.06*rr,40,300)),top:Math.round(rt),lag:Math.round(rt-rgLagD(rr)),s:0.9};} // v11.123: the lagoon by rgLagD, the fore-reef 42° (31° to v11.122)
// v11.123 (analysis_archipelago §3.1, §6 step 3): one margin per reef. Every record drew its whole rim, so where two reefs met their rims ran on
// across each other's lagoons (57 pairs crossing, 23 nested, three concentric to v11.120). A reef grows where it meets open water: an arc of a
// rim that lies in another's lagoon (or the platform's) is that lagoon's floor, and coalesced reefs meet as one margin round their union
// (Kwajalein's, Huvadhu's); a small reef (ring up to 2.5 km) wholly inside a wide lagoon keeps its rim, a faro (the Maldives'). R.rimM: the
// rim's weight by the angle from its centre (RG_RM bins), 1 open, 0 inside another's lagoon; islandH scales the crest by it and fills the
// crest's band toward the lagoon. Ours keeps its own
const RG_RM=48;
function rgMargins(L){const ring=R=>R.rimR!==undefined?[R.rimR,R.rimW]:R.barrier?[R.barrier.r,R.barrier.w]:null,Q=L.filter(R=>ring(R));
  const P_={x:0,z:0},faro=(A,B)=>{const [rA]=ring(A),[rB,wB]=ring(B);if(rA>2500)return false;if(!A.asq&&!B.asq&&!A.lobe&&!B.lobe)return Math.hypot(A.x-B.x,A.z-B.z)+rA<rB-1.6*wB; /* two round ones: as to v11.128, the same doubles */for(let k=0;k<8;k++){rgAt(A,rA,k/8*TAU,P_);if(rgLoc(B,P_.x,P_.z)>=rB-1.6*wB)return false;}return true;}; // v11.129: A wholly inside B's lagoon, by both frames
  const meet=(A,B,slack)=>{const [rA]=ring(A),[rB]=ring(B),d=Math.hypot(A.x-B.x,A.z-B.z);if(!A.asq&&!B.asq&&!A.lobe&&!B.lobe)return d<rA+rB-slack;if(d<1)return true;const ux=(B.x-A.x)/d,uz=(B.z-A.z)/d;return d<rgAlong(A,rA,ux,uz)+rgAlong(B,rB,-ux,-uz)-slack;};
  for(const A of Q){const [rA]=ring(A),T=new Float32Array(RG_RM+1);let any=false;
    for(let k=0;k<=RG_RM;k++){const a=k/RG_RM*TAU;rgAt(A,rA,a,P_);if(A.vly&&A.barrier)rgAt(A,rgRingAt(A,Math.atan2(P_.z-A.z,P_.x-A.x)),a,P_);const px=P_.x,pz=P_.z;let m=1; // the rim's table by its own angle, as islandH reads it (an oval's local, a round one's the world's); v11.151 the ring where it stands at that bearing
      for(const B of Q){if(B===A)continue;const [rB0,wB]=ring(B),rB=B.vly&&B.barrier?rgRingAt(B,Math.atan2(pz-B.z,px-B.x)):rB0;if(!meet(A,B,0))continue;if(faro(A,B))continue; // a faro
        m*=1-smooth(rB-wB*0.4,rB-wB*1.6,rgLoc(B,px,pz));}
      const sd=rgPlatSd(px,pz);if(sd>-1e8)m*=1-smooth(RG_PL_K.crest*0.4,RG_PL_K.crest*1.6,sd);T[k]=m;if(m<0.999)any=true;}
    if(any)A.rimM=T;else A.rimM=undefined;} /* v11.148: unset, not deleted — a delete changes the record's shape (world.js recNew) */
  // one floor: reefs that met share their deepest lagoon (the union is the wider lagoon, rgLagD's), so no member's floor stands as a disc inside
  // another's; one that met the platform takes its lagoon's depth; a faro keeps its own shallow lagoon
  const lagOf=R=>R.rimR!==undefined?R.lagH:R.barrier.lag,setLag=(R,v)=>{if(R.rimR!==undefined)R.lagH=v;else R.barrier.lag=v;},top=R=>R.rimR!==undefined?R.rimH:R.barrier.top;
  const up=Q.map((R,i)=>i),find=i=>up[i]===i?i:(up[i]=find(up[i]));
  for(let i=0;i<Q.length;i++)for(let j=i+1;j<Q.length;j++){const A=Q[i],B=Q[j],[,wA]=ring(A),[,wB]=ring(B);
    if(!meet(A,B,Math.min(wA,wB))||faro(A,B)||faro(B,A))continue;up[find(i)]=find(j);}
  const deep=new Map();Q.forEach((R,i)=>{const g=find(i),v=Math.min(lagOf(R),R.rimM&&rgPlatSd(R.x,R.z)>-ring(R)[0]-RG_PL_K.crest*2?top(R)-RG_PL_K.lag:Infinity);deep.set(g,Math.min(deep.has(g)?deep.get(g):Infinity,v));});
  Q.forEach((R,i)=>{const v=Math.round(deep.get(find(i)));if(v<lagOf(R))setLag(R,v);});}
// v11.129: a world point's radius in a record's own frame (islandH's turn, scale and squeeze, before its warps), the world point at a radius and angle in
// it, and the record's world radius at a local radius toward a unit world direction
function rgLoc(R,x,z){let lx=x-R.x,lz=z-R.z;if(R.rot){const c=Math.cos(R.rot),s=Math.sin(R.rot),tx=lx*c+lz*s;lz=lz*c-lx*s;lx=tx;}if(R.sc!==1){lx/=R.sc;lz/=R.sc;}if(R.asq)lz*=R.asq;const u=Math.hypot(lx,lz);return R.lobe?u/lbF(R,Math.atan2(lz,lx),u*R.lmax):u;}
function rgAt(R,r,a,o){const L=R.lobe?rgLbFix(R,a,r):1;let lx=r*L*Math.cos(a),lz=r*L*Math.sin(a);if(R.asq)lz/=R.asq;lx*=R.sc;lz*=R.sc;if(R.rot){const c=Math.cos(R.rot),s=Math.sin(R.rot);o.x=R.x+lx*c-lz*s;o.z=R.z+lx*s+lz*c;}else{o.x=R.x+lx;o.z=R.z+lz;}return o;}
function rgAlong(R,r,ux,uz){if(!R.asq&&R.sc===1&&!R.rot&&!R.lobe)return r;const c=Math.cos(R.rot||0),s=Math.sin(R.rot||0),p=(ux*c+uz*s)/R.sc,q=(uz*c-ux*s)/R.sc*(R.asq||1);return r/Math.hypot(p,q)*(R.lobe?rgLbFix(R,Math.atan2(q,p),r):1);}
// v11.135: a lobed record's scale for its own radius r at its angle a — world.js lbF reads the fade at the unlobed radius, which is r times the scale, so
// the scale its own fixed point (the map is monotone, so it is one; iterated to 1e-12)
function rgLbFix(R,a,r){let f=lbF(R,a,r);for(let i=0;i<80;i++){const g=lbF(R,a,r*f*R.lmax);if(Math.abs(g-f)<1e-12)return g;f=g;}return f;}
function rgAng(T,a){let u=a*(RG_RM/TAU);u-=Math.floor(u/RG_RM)*RG_RM;const i=Math.min(RG_RM-1,Math.floor(u)),t=u-i;return T[i]+(T[i+1]-T[i])*t;} // a rim table at world angle a
// a member's record by its state (above). v11.132 (the person, 13 Nov 2026: "make the noise seed follow the member's id"): its noise seed (ns) and its
// rifts' draws by its own id, so a change to one member reshapes no other record (to v11.131 ns was its place among the built and the rifts drew
// from the pass's one rng: a record in or out reseeded every record after it)
// v11.129 (analysis_archipelago §3.3, §5; the person, 13 Nov 2026: "let's do 1"): a volcano born on an old fracture zone (m.frac, the births regionModel
// draws onto them) is an oval along it — its record turned to the zones' heading (K.fracA, ±jit), squeezed across by its aspect (a0–a1, by a draw of its own
// id) and stretched along by its root, so its area and its volume are the round one's (Rangiroa 80 × 32 km, long on its volcano's line; Hawaii's and the
// Canaries' rift zones). A tuned member (the awesome shield) stays round; land: whether a member with land today takes it too.
// Which members are records stays decided by the round footprint of the same area (the burials since v11.131 by the burier's own frame)
const RG_SAT_K=3; // v11.131: a satellite's flank below its base falls this many times steeper — the skirt where its own cone meets its host's slope
const RG_OVAL={on:true,land:true,a0:1.3,a1:2.4,jit:0.2};
function rgRecord(m,K,M){const ns=1000+37*Number(m.id.slice(1)),rng=mulberry(WB.hashString('rifts:'+m.id)),R=Object.assign(recNew(),{id:m.id,x:m.x,z:m.z,rot:0,sc:1,ns,state:m.state,age:m.age,ws:m.surf===null?1e4:m.bs===null?0:Math.round(Math.min(0,m.lastB-m.bs)),dead:m.age-m.Ts<1?0:6+Math.log10(m.age-m.Ts)}); /* v11.396 (world.js FI): ws, where the shore the volcano was built to stands now, for it has sunk since (none, 1e4, on one that never reached the air); dead, log10 of the years since it stopped building, from a million up */ /* v11.148: every record one shape (world.js recNew) */
  if(m.asp>1.05){R.rot=m.rot;R.sc=Math.sqrt(m.asp);R.asq=m.asp;} /* v11.134: a composite long along its vents' spread */
  else if(RG_OVAL.on&&m.frac&&!m.tuned&&(RG_OVAL.land||!(m.state==='high'||m.state==='shield'||m.state==='rim'||m.state==='low'))){const h=mulberry(WB.hashString('oval:'+m.id)),asp=RG_OVAL.a0+(RG_OVAL.a1-RG_OVAL.a0)*h();R.rot=K.fracA+RG_OVAL.jit*(h()-0.5)*2;R.sc=Math.sqrt(asp);R.asq=asp;}
  if(m.off>0)R.sat={b:Math.round(m.lastB),k:RG_SAT_K,host:m.hostId}; // v11.131: a satellite's base today (its host's surface at its birth, sunk since): its own flank ends there in a skirt
  const arms=()=>{const a=K.fracA+0.3*(rng()-0.5)*2;return [a,(a+Math.PI+0.3*(rng()-0.5)*2)%TAU];};
  if(m.state==='high'||m.state==='shield'||m.state==='rim'){const sb=m.off>0&&m.lastB>0?m.lastB:0,sh=Math.round(sb>0?Math.min(m.shore,m.rtop+(m.zv-sb)/RG_SA):m.shore),act=m.state==='shield',yg=act||m.age<1,q=act?0:clamp(m.age/1.3,0.3,1.5),L={r:sh,h:Math.round(m.zv), /* v11.131: a satellite on land (its base above the sea, sb) a cone on its pedestal — its land from its summit (h, as every island's) down to its base (b), h0 its base */cliff:act?15:yg?20:30,gully:{n:Math.round(clamp(sh/600,8,act?14:36)),lee:act?0.15:0.25},wear:Math.round(m.Ef)};
    if(sb>0)L.b=Math.round(sb);if(yg){L.cald={r:clamp(0.07*sh,150,1800),d:clamp(0.05*m.zv,20,150),w:clamp(0.004*sh,25,80)};L.flows={n:Math.round(clamp(sh/250,20,90)),h:act?10:5,hw:0.45};R.rifts=arms();R.riftR=[L.cald.r,L.cald.r+500,sh+(act?5000:800),sh+(act?2500:300)];}
    {const A=act?AGE.act:AGE.post,b=Math.log10(Math.max(m.age-m.Ts,0.01)*1e6);L.ag=yg?[A.b[0],A.b[1],A.fl[0],A.fl[1],A.cd[0],A.cd[1],A.rf[0],A.rf[1],A.off,A.coast]:[b,b,b,b,b,b,b,b,0,0];} // v11.294: the land's ages (world.js AGE; islandH): the state's row, or the shield's end on an old one
    if(act){R.h0=Math.round(sb);R.prof=[[sh,sh+200,25],[sh+200,sh+900,150]];R.terr={r0:sh+200,r1:sh+900,n:0,step:0,tw:null,tl:null,bk:null};R.flank={r:sh+900,w:300,s0:0.27,s1:0.21,a:800,b:4000};}
    else{const w=v=>Math.round(v*q),c=Math.round(Math.min(sh,Math.max(0.5*sh,sh+1380-w(2800))));L.r=c;R.h0=Math.round(sb);R.prof=[[c,c+w(300),8],[c+w(300),c+w(1000),52],[c+w(1800),c+w(2300),94],[c+w(2300),c+w(2800),40]];R.terr={r0:c+w(1000),r1:c+w(1800),n:sb>0?0:8,step:12,tw:null,tl:null,bk:null}; /* no wave-cut terraces where it never met the sea */let D0=R.h0;for(const s of R.prof)if(s[1]<=R.terr.r0)D0-=s[2];const tb=rgBench(m,R.terr,D0);if(tb){R.terr.tw=tb.tw;R.terr.tl=tb.tl;R.terr.bk=tb.bk;} /* v11.281: cut from its own history (rgBench) */R.flank={r:c+w(2800),w:250,s0:0.21,s1:0.21,a:600,b:2600};}
    if(RG_ISL.on&&!act)rgInsular(R,L.r); /* v11.141: the insular slope, before the flank — none on an active shield: its benches and drowned reefs come with its sinking (the Big Island's flanks plunge) */
    R.land=L;R.fade=[R.flank.r,R.flank.r+3000];R.core=Math.round(Math.min(L.r,R.fade[0]/1.2));if(RG_VLY.on&&!L.b)R.vly=rgVly(m,L); /* v11.151: its valleys (none on a satellite on land, which keeps v11.62's gullies) */
    if(m.reef&&m.alive&&m.rt>-K.photic&&m.ring>L.r+400){const rr=Math.round(m.ring);R.barrier=rgBarrier(rr,m.rt);R.fade=[Math.max(R.fade[0],rr+1500),Math.max(R.fade[1],rr+4500)];}} // v11.121: a living ring off the coast (to v11.120 a rim island was drawn as an atoll, its land left out)
  else if(m.reef&&m.state!=='guyot'){const rr=Math.round(m.ring),rt=Math.round(m.rt),W=clamp(0.06*rr,40,300);R.h0=rt-14;R.rimR=rr;R.rimW=W;R.rimH=rt;R.lagH=rt-Math.round(rgLagD(rr));R.patch=1;
    // v11.123 (analysis_archipelago §3.5–3.6): the outer slope a reef's, not a volcano's — the reef flat's edge to −20, the spur-and-groove terrace to −32,
    // a wall to −122, the slow plate's one bench there (the last Myr's ten lowstands cut one shoreline over and over: ~5 m of sinking a cycle),
    // the wall again to −580 and the talus at 35° easing to 17° onto the volcano (Enewetak's margin: under 10° on the reef plate, a slope from −16
    // steepening to ~55° and easing to 35°, debris below). To v11.122 ours' basalt profile scaled (eight 12 m terraces, the flank 17° easing to 12°)
    R.prof=[...(90-0.3*W>13?[[rr+0.3*W,rr+90,6]]:rgRubProf(rr+0.3*W,6,R.sc)),[rr+80,rr+210,12],[rr+190,rr+310,90],[rr+390,rr+640,160],[rr+560,rr+1040,300]]; /* v11.483: on a ring over ~5 km the first fall had 0.3 W to 90 m to lie in and 0.3 W is 90: a sheer step round every bank. Where rubble could not lie so steep it is a bank of rubble now, outward from the same brink */R.terr={r0:rr+310,r1:rr+390,n:0,step:0,tw:null,tl:null,bk:null};R.flank={r:rr+950,w:200,s0:0.70,s1:0.30,a:900,b:3200};R.fade=[rr+2800,rr+5800];if(RG_ISL.on)rgApron(R,rr); /* v11.141: the reef's apron below its wall */R.carb={n:Math.max(24,Math.round(TAU*(rr+1500)/CARB.sp))};} // carb (v11.107): the cap's spurs round it, every CARB.sp m at the slope's top
  else{const rS=m.state==='guyot'?Math.max(200,m.rtop):clamp(0.05*m.R,120,300);R.h0=Math.round(m.zv);R.prof=m.state==='guyot'?[]:[[0,2*rS,20]];R.terr={r0:rS,r1:rS+400,n:0,step:0,tw:null,tl:null,bk:null};R.flank={r:rS,w:300,s0:0.36,s1:0.22,a:600,b:2000};R.bare=R.h0;R.knob=30;R.fade=[rS+1500,rS+4000];}
  if(RG_LOBE.on)rgLobe(R,m,K);
  if(RG_RDG.on)rgRidges(R,m);
  rgColl(R,m,K,M); // v11.283: its flank collapses
  return R;}
// v11.138 (analysis_archipelago §11 A, E; the person, 13 Nov 2026: "I would love to start on 1 right now"): the flanks sculpted. The blind test's
// first tell was the islands as "perfect round cakes" — concentric rings of even width on a smooth floor — where Earth's carry their rift zones on
// under the sea as long ridges (Kīlauea's Puna Ridge ~75 km to −5,500 m; the Canaries', Réunion's) and are fluted by canyons. A ridge per rift arm
// (rgLobe's, in the record's own frame): its crest from the shelf's edge (r0, the profile's height there h0) falling at `s` until it meets the
// floor (sample()'s smax takes the floor there) and fading by L (1.2 R of the volcano, 8–40 km), its half-width W tapering to its tip; the canyons `n` round the
// flank at ~`sp` apart, `d` deep (world.js islandH)
// v11.141 (analysis_archipelago §11.3; the person, 14 Nov 2026: "go with 1, drop landslides and build the insular slope"): the second blind sheet's
// tell was the thin medium blues (§10.4: 2% of the islands' surroundings between −150 and −450 m, Earth's plume archipelagos 6–26%). Earth's islands
// do not fall from the shelf's edge straight down their flank: between them lies the insular slope — a bench at the shelf's edge, a gentle slope
// to the drowned reefs near −400 (Hawaii's at −150 and −400: the lowstands and the island's sinking), a bench there, and a short slope on before the
// steep flank. In the land records' own profile (rgRadial: every point already computes it, rgBound reads it), its width by the land's radius
// (k of it, u0–u1 m), none on an active shield; the flank and its fade moved out by it
const RG_ISL={on:true,k:0.35,u:[1500,6000],b1:-400,d2:160};
function rgInsular(R,lr){const E=R.flank.r,e=rgRadial(Object.assign({},R,{flank:Object.assign({},R.flank,{r:1e9})}),E),u=clamp(RG_ISL.k*lr,RG_ISL.u[0],RG_ISL.u[1]);
  R.prof=R.prof.concat([[E+0.35*u,E+1.15*u,Math.max(0,e-RG_ISL.b1)],[E+1.45*u,E+2.05*u,RG_ISL.d2]]);R.flank=Object.assign({},R.flank,{r:Math.round(E+2.05*u)});R.isl={E:Math.round(E),u:Math.round(u)};}
// v11.151 (analysis_archipelago §10.8; the person, 15 Nov 2026: "go ahead with the coast by its valleys"): a high island's valleys (world.js vlyCut,
// which reads them; the giant keeps v11.62's gullies). n0 masters (a few, more on a bigger island), their centres jittered off an even comb, their
// heads m (the share of the land's radius in from the coast), their mouths' half-width mw (of the radius, clamped), their mouths dm under the sea
// (a barrier's: at its lagoon's floor, its channel ic under that); n1 valleys, one every sp of coast, heads s, half-width sw of their spacing,
// mouths ds under. Each one's draw (the rain the valley gets, of its side's), its floor's head hd under the old surface, the floors concave (p).
// wa: the wander, the angle's warp by a noise over position — its reach that share of the land's radius (wa0–wa1 m), its wavelength wl of it (a
// valley meanders by the slope it drains: on a 40 km island a fixed 450 m left nine straight trenches to the centre, the spokes again); ripe Myr: the time after its shield by which an island's
// valleys are whole (mat); g: a master's channel's fall past the coast, across the shelf to xs m; md m: a barrier lagoon's basins at their deepest.
// kl: a barrier's lee step back — its reef on the lee half that share nearer the coast (world.js islandH, rgRingAt): a windward reef keeps up with the
// sea's rises and holds the old shoreline, a lee one falls behind and takes hold again further in (Bora Bora's lagoon wide to windward, narrow to the
// pass in its lee); the model's own lee reefs already stand under the sea (REEF_LEE). A barrier's masters drown to its lagoon's floor less ic,
// each by its own share of the mean (dm over its middle)
const RG_VLY={on:true,wa:[0.15,400,3000],wl:0.4,sp:2000,p:1.7,hd:0.3,ic:15,md:24,g:0.01,xs:1500,ripe:1.2,kl:0.35,m:[0.5,0.85],mw:[0.16,700,3000],dm:[30,60],s:[0.1,0.45],sw:0.28,ds:[3,12],cx:2200,cn:0.55,cb:150};
function rgVly(m,L){const K=RG_VLY,h=mulberry(WB.hashString('vly:'+m.id)),LH=L.b?L.h-L.b:L.h,top=t=>LH*(0.55*t+0.45*t*t*(3-2*t)),n0=clamp(Math.round(L.r/2500+3*h()),3,9),n1=clamp(Math.round(TAU*L.r/K.sp),10,64);
  const M=new Float64Array(n0*7),Q=new Float64Array(n1*7),mt=clamp((m.age-m.Ts)/K.ripe,0,1),mo=TAU*h(),so=TAU*h(); // each: its centre's angle, its head, its mouth's half-width, its draw, its mouth's depth, its floor at its head
  for(let k=0;k<n0;k++){const o=k*7,t=lerp(K.m[0],K.m[1],h());M[o+6]=mt;M[o]=mo+(k+0.5+0.85*(h()-0.5))*TAU/n0;M[o+1]=t;M[o+2]=clamp(K.mw[0]*L.r,K.mw[1],K.mw[2])*(0.5+0.9*h());M[o+3]=0.55+0.7*h();M[o+4]=lerp(K.dm[0],K.dm[1],h());M[o+5]=top(t)*(1-K.hd);}
  for(let k=0;k<n1;k++){const o=k*7,t=lerp(K.s[0],K.s[1],h());Q[o+6]=mt;Q[o]=so+(k+0.5+0.5*(h()-0.5))*TAU/n1;Q[o+1]=t;Q[o+2]=K.sw*TAU*L.r/n1*(0.6+0.6*h());Q[o+3]=0.3+0.9*h();Q[o+4]=lerp(K.ds[0],K.ds[1],h());Q[o+5]=top(t)*(1-K.hd);}
  return {n0,mo,M,n1,so,S:Q,mat:mt,hold:0,wa:clamp(K.wa[0]*L.r,K.wa[1],K.wa[2]),wf:1/(K.wl*L.r),p:K.p,g:K.g,xs:K.xs,cx:K.cx,cn:K.cn,cb:K.cb,ic:K.ic,md:K.md,kl:K.kl,dmM:(K.dm[0]+K.dm[1])/2};}
// v11.477: a growing volcano's valleys, each by the time its own ground has had (rgSlumpy: m168). A volcano of many vents counted as unfinished until its last one's shield was
// done, so m168, whose great southern and eastern shields ended 0.7, 2.4 and 2.5 Myr ago, was cut nowhere. Each spot's ground is that of the vent whose own cone stands highest
// there (a cone of its volume at the shield's slope); a valley keeps to ground whose building ended more than VNT.t0 Myr ago (before it, lava drinks the rain: Mauna Loa has no
// valleys, Mauna Kea gullies, Kohala's 0.3–0.4 Myr old ones are 700 m deep) and is as ripe as the time since, over RG_VLY.ripe. Its head stops where younger ground
// begins, and none runs where the rift arms' flows still come (arm: whole past the first, none within the second, radians). Its floor comes down to `hold` m over the sea and
// goes no lower: the coast, and all under the tide, is the surf's and the slides' (R.slp) and stays. Its width in the world's metres (over R.sc), and never so narrow that its plain side passes `wall` (rise over run: 58°; the rain's face on a tall one, RAIN, is steeper in places, as everywhere). gul: the small valleys, one every sp m of coast (world metres; an old island's stand 2 km of its record's apart), their heads s, half-widths w of sp, their walls hd of the ground's height at the head: Hāmākua's gulches between Kohala's great valleys
const VNT={V:4e10,t0:0.2,arm:[0.5,0.22],hold:8,wall:1.6,gul:{sp:1300,s:[0.12,0.62],w:0.24,hd:[0.12,0.3]}};
function rgVentEnd(R,m,x,z){let b=-1e9,t=0;for(const v of m.vents){if(v.V<VNT.V)continue;const H=Math.cbrt(3*v.V*RG_S*RG_S/Math.PI),h=H-RG_S*Math.hypot(x-v.x,z-v.z);if(h>b){b=h;t=v.age-clamp(0.35*Math.cbrt(v.V/1e11),0.15,1.2);}}return b>-1e9?t:0;} // Myr since the building of the ground at (x, z) ended (under 0: it goes on)
function rgValleys(R,m){const V=R.vly;if(!V||!rgSlumpy(R)||!m.vents)return;V.hold=VNT.hold;const P={x:0,z:0},K=RG_VLY,G=VNT.gul,h=mulberry(WB.hashString('gul:'+m.id)),LH=R.land.h,top=t=>LH*(0.55*t+0.45*t*t*(3-2*t)),n=Math.round(TAU*R.land.r*R.sc/G.sp),Q=new Float64Array(n*7);
  for(let k=0;k<n;k++){const o=k*7,t=lerp(G.s[0],G.s[1],h()*h());Q[o]=V.so+(k+0.5+0.6*(h()-0.5))*TAU/n;Q[o+1]=t;Q[o+2]=G.w*G.sp*(0.5+h());Q[o+3]=0.3+0.9*h();Q[o+5]=top(t)*(1-lerp(G.hd[0],G.hd[1],h()));}V.n1=n;V.S=Q; // its small valleys by the world's metres
  const ripe=(T,n,nw)=>{for(let k=0;k<n;k++){const o=k*7;let d=1e9;for(const r of R.rifts){let q=T[o]-r;q-=TAU*Math.round(q/TAU);d=Math.min(d,Math.abs(q));}const am=smooth(VNT.arm[1],VNT.arm[0],d);let s=0,c=0,tl=0.04;
    for(;tl<T[o+1];tl+=0.04){rgAt(R,R.land.r*(1-tl),T[o],P);const t=(rgVentEnd(R,m,P.x,P.z)-VNT.t0)/K.ripe;if(t<=0.05)break;s+=Math.min(1,t);c++;}
    T[o+6]=c>1?am*s/c:0;T[o+1]=Math.min(T[o+1],tl);let dm=0;for(let i=1;i<20;i++)dm=Math.max(dm,(top(T[o+1]*i/20)-VNT.hold-(T[o+5]-VNT.hold)*Math.pow(i/20,V.p))*T[o+6]/(1-nw*i/20));T[o+2]=Math.max(T[o+2],1.9*dm/VNT.wall)/R.sc;}}; // as wide as its depth asks (nw: how much it narrows to its head, vlyCut), its walls no steeper than `wall`
  ripe(V.M,V.n0,0.65);ripe(V.S,V.n1,0.6);}
// v11.477: the cones on a growing volcano's rift arms (world.js coneAt, CNE says what each number is; ARCHIPELAGO.md "A young coast's ground"): one about every sp m along each arm, from past the
// caldera to the shore, off its line by up to `off` m, H m high (most of them low), as wide as Wood's (1980) figures have a fresh one; its age by its own draw (log₁₀ years: the old ones grassed over among
// black flows). None in a slide's scar or a valley, none on another, none under `low` m
const RG_CNE={on:true,sp:2600,off:700,H:[45,150],age:[2,4.1],op:0.6,low:25};
function rgCones(R,m){const K=RG_CNE;if(!K.on||!rgSlumpy(R)||!R.rifts)return;const h=mulberry(WB.hashString('cone:'+m.id)),P={x:0,z:0},Q={x:0,z:0},O=_islNew(),L=R.land,out=[];let top=0;
  for(const ra of R.rifts){let a=ra;for(let i=0;i<40;i++)a=ra-0.32*anT(R.an,0,a);const r0=L.cald.r*1.6;rgAt(R,L.r,a,P);rgAt(R,r0,a,Q);const n=Math.round(Math.hypot(P.x-Q.x,P.z-Q.z)/K.sp);
    for(let i=0;i<n;i++){const u=(i+h())/n,r=lerp(r0,L.r,u),of=K.off*(h()+h()-1),H=Math.round(lerp(K.H[0],K.H[1],Math.pow(h(),1.7))),b=H/0.36*(0.9+0.25*h()),c=b*(0.36+0.1*h()),op=h()<K.op?0.4+0.5*h():0,ag=lerp(K.age[0],K.age[1],h()),sd=h()*200,j=0.8*(h()-0.5);
      rgAt(R,r,a,P);rgAt(R,r+20,a,Q);const g=Math.hypot(Q.x-P.x,Q.z-P.z),ux=(Q.x-P.x)/g,uz=(Q.z-P.z)/g,x=Math.round(P.x-uz*of),z=Math.round(P.z+ux*of);islandH(R,x,z,O);if(O.h<K.low||O.gone>20||out.some(q=>Math.hypot(q[0]-x,q[1]-z)<0.8*(q[3]+b)))continue;
      out.push([x,z,H,Math.round(b),Math.round(c),ux*Math.cos(j)-uz*Math.sin(j),uz*Math.cos(j)+ux*Math.sin(j),op,ag,sd]);top=Math.max(top,H);}}
  if(!out.length)return;R.cone=new Float64Array(out.length*CNE.n);out.forEach((v,i)=>R.cone.set(v,i*CNE.n));const k1=Math.min(R.hi.length-1,Math.ceil(L.r/0.84/R.hiS));for(let k=0;k<=k1;k++)R.hi[k]+=top;}
// a barrier's ring toward a world bearing b from its record's centre, in its own frame (v11.151: the lee's step back, kl; islandH's, by the same
// exposure); any other ring's own radius
function rgRingAt(R,b){const B=R.barrier;if(!B||!R.vly)return B?B.r:R.rimR;const e=0.5-0.5*(Math.cos(b)*WIND_C+Math.sin(b)*WIND_S);return R.land.r+(B.r-R.land.r)*(1-R.vly.kl*smooth(0.5,0,e));}
// and a reef record's (an atoll's, a bank's): below its wall, before its talus, the sediment apron its reef sheds — a slope of a few degrees falling
// `ad` m over `ak` of its ring (au0–au1 m), the in-between depths of Earth's banks and atolls (Chagos 20% of their surroundings between −150 and −800)
Object.assign(RG_ISL,{ad:220,ak:0.45,au:[900,3500]});
function rgApron(R,rr){const E=R.flank.r,u=clamp(RG_ISL.ak*rr,RG_ISL.au[0],RG_ISL.au[1]),w=Math.round(1.3*u);R.prof=R.prof.concat([[E+0.2*u,E+1.2*u,RG_ISL.ad]]);R.flank=Object.assign({},R.flank,{r:E+w});R.fade=[R.fade[0]+w,R.fade[1]+w];R.apr={E,u:Math.round(u)};}
const RG_RDG={on:true,s:0.07,L:[1.2,8000,40000],w:[0.15,800,4000],cy:{d:60,sp:2200}}; // w: the crest's half-width where it leaves the island, 0.15 of the shelf's radius (0.8–4 km)
function rgRidges(R,m){if(!R.arm||!R.flank)return;const F=R.flank,r0=F.r,L=clamp(RG_RDG.L[0]*m.R,RG_RDG.L[1],RG_RDG.L[2]),w0=clamp(RG_RDG.w[0]*r0,RG_RDG.w[1],RG_RDG.w[2]);
  R.rdg={r0,h0:rgRadial(R,r0),s:RG_RDG.s,L,W:w0,ph:(R.ns%97)*0.37,c:R.arm.map(Math.cos),n:R.arm.map(Math.sin)};
  R.cny={n:Math.max(12,Math.round(TAU*(r0+3000)/RG_RDG.cy.sp)),d:RG_RDG.cy.d};}
// v11.135 (analysis_archipelago §9.6; the person, 13 Nov 2026: "The lobed is a solid idea"): a volcano's outline lobed — Earth's are, by their
// vents and their rift zones (the Big Island three-armed, El Hierro and Tenerife stars, an atoll's reef on the volcano it caps), where to v11.134
// every record was a circle or a smooth ellipse (test/earth.js: the hull's roundness 0.91 against Earth's 0.68–0.87). In the record's own frame
// (after its turn and squeeze), the outline the union of its vents' cones (each a disc of its own foot at its place; the largest at the centre),
// as far as `cap` times the centre's, smoothed over ±`sm` steps, and drawn out along its rift zones (the record's rifts where it has them, else 2 or
// 3 arms by its id, on the fracture grain), their reach `armA` and width `armW` (rad). Kept to the area (its mean square 1); the table holds it over
// its farthest (lmax), which multiplies sc, so every bound read by sc stays a bound (sample() then reads its own radius, world.js recLoc). Whole to its land's or rim's
// radius (lbR), `far` of it on the deep flank (world.js lbF): Earth's deep flanks are smoother than their coasts, and a barrier as lobed as its island's
// coast was a starfish
const RG_LOBE={on:true,cap:1.8,sm:2,armA:[0.12,0.3],armW:0.35,far:0.35};
function rgLobe(R,m,K){const N=RG_RM,s=new Float64Array(N),h=mulberry(WB.hashString('lobe:'+m.id)),c=Math.cos(R.rot||0),sn=Math.sin(R.rot||0);
  const loc=(x,z)=>{let lx=x-R.x,lz=z-R.z;const tx=lx*c+lz*sn;lz=lz*c-lx*sn;lx=tx;lx/=R.sc;lz/=R.sc;if(R.asq)lz*=R.asq;return [lx,lz];};
  const D=[];if(m.vents&&m.vents.length>1){const big=m.vents.reduce((a,b)=>b.V>a.V?b:a);for(const v of m.vents){const q={V:v.V};rgShape(q);const [px,pz]=loc(v.x,v.z);D.push({x:v===big?0:px,z:v===big?0:pz,r:q.R/R.sc});}}
  const r0=D.length?Math.max(...D.filter(d=>d.x===0&&d.z===0).map(d=>d.r)):1;
  for(let k=0;k<N;k++){const a=k/N*TAU,ca=Math.cos(a),sa=Math.sin(a);let t=r0;for(const d of D){const along=d.x*ca+d.z*sa,off=d.z*ca-d.x*sa;if(Math.abs(off)<d.r){const e=along+Math.sqrt(d.r*d.r-off*off);if(e>t)t=e;}}s[k]=Math.min(RG_LOBE.cap*r0,t)/r0;}
  const sm=new Float64Array(N);for(let k=0;k<N;k++){let a=0;for(let j=-RG_LOBE.sm;j<=RG_LOBE.sm;j++)a+=s[(k+j+N)%N];sm[k]=a/(2*RG_LOBE.sm+1);}
  // the rift zones' arms, in the record's own frame
  const wa=R.rifts?R.rifts.slice():(()=>{const n=h()<0.5?2:3,a0=K.fracA+0.3*(h()-0.5)*2;return Array.from({length:n},(_,i)=>a0+i*TAU/n+0.25*(h()-0.5)*2);})();
  const arms=wa.map(a=>{const ux=Math.cos(a),uz=Math.sin(a),p=(ux*c+uz*sn),q=(uz*c-ux*sn)*(R.asq||1);return {a:Math.atan2(q,p),A:(RG_LOBE.armA[0]+(RG_LOBE.armA[1]-RG_LOBE.armA[0])*h())/(R.asq||1)};}); // an arm the less where the record is long already
  R.arm=arms.map(g=>g.a); // v11.138: the arms' angles in its own frame, for its submarine ridges (rgRidges)
  let ms=0;for(let k=0;k<N;k++){const a=k/N*TAU;let f=1;for(const g of arms){let d=a-g.a;d-=TAU*Math.round(d/TAU);f+=g.A*Math.exp(-(d/RG_LOBE.armW)*(d/RG_LOBE.armW));}sm[k]*=f;ms+=sm[k]*sm[k];}
  const nr=Math.sqrt(ms/N);let lmax=0,lmin=1e9;for(let k=0;k<N;k++){sm[k]/=nr;lmax=Math.max(lmax,sm[k]);lmin=Math.min(lmin,sm[k]);}
  const T=new Float32Array(N+1);for(let k=0;k<N;k++)T[k]=sm[k];T[N]=T[0];R.lobe=T;R.lmax=lmax;R.sc*=lmax;
  R.lbR=R.land?R.land.r:R.rimR!==undefined?R.rimR:R.flank?R.flank.r:1000;R.lbG=RG_LOBE.far;if(RG_BITE.on)rgBite(R,m);}
// v11.154 (analysis_archipelago §10.12; sheet 9: our banks and atolls "circular", Earth's "uniformly kraggy"): the margin's bites. Measured (test/measures.js
// outline): above −150 m the area a 3 km closing adds — the bays — 0.2–0.3% of ours, Earth's 0.4–1.8%; the outline's length over its smoothed 1.06–1.07,
// Earth's to 1.17. An edifice's margin fails in landslides (the carbonate caps' as their volcanoes' — Mururoa's, Rangiroa's and the Maldives' scalloped
// rims, the Bahamas' margins, Hawaii's and the Canaries' great scars), each an amphitheatre bitten into it, the reef growing on round its headwall.
// One every `sp` m of its margin's length (by its own draws), `w` m across (log-uniform: many small, a few large), as deep as `d` of its width
// (at most `D` of its radius) — a table of the scale it takes at each angle (world.js btAt, lbF): the record's everything at that angle drawn in, so
// the bound (which never rises outward) holds and every reader of the lobe (rgLoc, rgAt, the shelter) sees it
const RG_BITE={on:true,N:720,sp:8500,w:[1500,9000],d:[0.25,0.6],D:0.3,DL:0.25,sh:1.35}; // DL: at most on a high island, whose bite grows outward (the map r → r·scale kept monotone); sh: its shelf's edge over its coast where it has no reef
function rgBite(R,m){const K=RG_BITE,h=mulberry(WB.hashString('bite:'+m.id)),r0=(R.barrier?R.barrier.r:R.rimR!==undefined?R.rimR:R.land?R.land.r:R.flank.r)*R.sc/R.lmax,n=Math.round(TAU*r0/K.sp*(0.6+0.8*h()));if(n<1||r0<500)return;
  if(R.land)R.btR=R.barrier?R.barrier.r:K.sh*R.land.r;const T=new Float32Array(K.N+1);for(let i=0;i<n;i++){const a=h()*TAU,w=K.w[0]*Math.pow(K.w[1]/K.w[0],h()),hw=0.5*w/r0,D=Math.min(R.land?K.DL:K.D,w*(K.d[0]+(K.d[1]-K.d[0])*h())/r0);
    for(let k=0;k<K.N;k++){let d=k/K.N*TAU-a;d-=TAU*Math.round(d/TAU);if(Math.abs(d)<hw){const v=D*Math.sqrt(1-(d/hw)*(d/hw));if(v>T[k])T[k]=v;}}}
  T[K.N]=T[0];R.bite=T;}
// v11.283 (TETHYS.md; the person, 5 Dec 2026: "let's get started on your suggestion for the collapse generator"; 4 Dec: "we will for sure go for a
// collapse and other formation generator"): the giant flank collapses. A shield fails while it is tall and growing — its rift zones' dikes push
// the flanks between them out until a sector slides (Tenerife's Icod, Orotava and Güímar in the last Myr, El Hierro's El Golfo, La Palma's Cumbre
// Nueva, Hawaii's Nu'uanu): an amphitheatre 10–20 km across with a headwall up to ~1 km, a chute down the submarine flank, and a debris avalanche
// spread tens of km over the floor. The lava that comes after fills the scar (Teide stands in Icod's), so an active shield shows its last few
// and an old island its last ones, worn down with the island; the fans stay whatever covers their scars. Per member, by draws of its own id:
// while its cone stands more than Hc above its base (H·∛(growth): from age − Ts·(Hc/H)³) to `post` Myr after its shield, a Poisson count at
// `rate` a Myr per km of height over Hc; each on a flank between two of its rift arms (R.arm, rgLobe's), the free one likelier (a neighbour's cone
// under it buttresses it: `but`), jittered by `jit` of the gap; its half-width w, its head's top u0 (both of the land's radius), its depth at the
// head d of the land's surface there today (so an old island's scar is worn as the island is), at the coast dt of that (60–300 m); refilled by
// `ref` times the height the shield grew after it. Kept as a scar (R.coll, world.js islandH) when `min` m or more is left and no later one cut it
// away (newest first, `keep` at most); every one's debris on the floor (R.cfan, rgFan) — its volume the scar's at the island's size then, bulked
// by `bulk`, run out L[0]·(V/10 km³)^0.4 m (L[1]–L[2]), spreading by `sp` to its end, its hummocks hk of its thickness (fading over hkT Myr under
// the ooze) and nb blocks br m in radius, bh m tall
const RG_CL=20,RG_COLL={on:true,Hc:2500,rate:3,post:0.8,keep:3,ref:2.5,but:0.8,jit:0.4,w:[0.25,0.45],u0:[0.15,0.4],d:[0.35,0.55],dt:[0.3,60,300],g:0.25,lh:0.6,ww:[0.9,2.2,2.5],e:0.08,min:60,sh:40,
  fan:{bulk:1.2,L:[20000,8000,80000],sp:2.5,p:0.7,back:0.12,hk:0.45,hkT:4,f:1/2500,nb:[2,5],br:[1200,3000],bh:[80,300],
    gd:[5,30],gt:[1,0.5],rub:[0.3,0.8],top:-250,ts:100,bur:[60,200]}};
// a fan's shape's integral over its length and width (rgFan's (1 − t)^p, its spread and its cross-section), its thickness at the toe its volume over this, L and w
const RG_FAN_I=(()=>{const F=RG_COLL.fan,n=400;let a=0,b=0;for(let i=0;i<n;i++){const t=(i+0.5)/n;a+=Math.pow(1-t,F.p)*(1+F.sp*t)/n;b+=Math.pow(1-t*t,0.6)/n;}return 2*a*b;})();
// a collapse's depth at u along its axis (world.js islandH's): D0 at the head's top u0, Dt at the coast Lr, none at the toe u1
function rgClD(u,u0,D0,Dt,Lr,u1){return u<Lr?D0+(Dt-D0)*(u-u0)/(Lr-u0):Dt*smooth(u1,Lr,u);}
// R.coll (a scar every RG_CL numbers): 0–1 its axis's cosine and sine in the record's own frame, 2 u0, 3 Lh (the head's curve), 4 Wh (its half-width
// there), 5 g (its widening a metre on), 6 D0, 7 Dt, 8 Lr, 9 u1, 10 ww (its walls' width a metre of depth), 11–12 its floor's fresh rock and rubble under
// the deep sea (bare for a Myr and more), 13 E (its walls' wander), 14–15 its noise's offsets, 16–17 its fresh rock and rubble on land (soil in 0.15
// Myr; the lava that refilled it fresh a while longer), 18 the deepest its shore has stood since, in today's depths (the sea's curve less the island's
// sinking, as rgBench's): above that and sh m under it the surf, the reef and the sand have had the scar's floor, so it is the land's (v11.283), 19 its
// age, log10 years (v11.294: the scar's ground for world.js's age field)
function rgColl(R,m,K,M){const C=RG_COLL,L=R.land;if(!C.on||!L||L.b||R.sat||!R.arm||!(m.H>C.Hc))return;
  const h=mulberry(WB.hashString('coll:'+m.id)),Ts=m.Ts,tA=m.age-Ts*Math.pow(C.Hc/m.H,3),tB=Math.max(0,m.age-Ts-C.post);if(!(tA>tB))return;
  const Ht=t=>m.H*Math.cbrt(clamp((m.age-t)/Ts,0,1)),hx=Ht(tB)-C.Hc;let n=0;{const e=Math.exp(-C.rate*hx/1000*(tA-tB));let p=h();while(p>e){n++;p*=h();}}if(!n)return; // the count at the most height it reached, each kept by its height then (thinned)
  const Lr=L.r,LH=L.h,surf=u=>{const tl=1-u/Lr;return LH*(0.55*tl+0.45*tl*tl*(3-2*tl));},P={},Q={};
  const A=R.arm.map(a=>((a%TAU)+TAU)%TAU).sort((a,b)=>a-b),cand=A.map((a,i)=>{const b=i+1<A.length?A[i+1]:A[0]+TAU,g=b-a;rgAt(R,1.3*Lr,a+g/2,P);let bt=0;
    if(M)for(const q of M){if(q.id===m.id||q.V<0.05*m.V)continue;bt=Math.max(bt,smooth(q.R,0.3*q.R,Math.hypot(P.x-q.x,P.z-q.z)));}return {a:a+g/2,g,w:1-C.but*bt};});
  const ev=[];for(let i=0;i<n;i++){const t=tB+(tA-tB)*h();if(h()*hx>Ht(t)-C.Hc)continue;let s=h()*cand.reduce((a,c)=>a+c.w,0),c=cand[0];for(const q of cand){c=q;s-=q.w;if(s<=0)break;}
    ev.push({t,a:c.a+(h()-0.5)*c.g*C.jit,w:C.w[0]+(C.w[1]-C.w[0])*h(),u0:C.u0[0]+(C.u0[1]-C.u0[0])*h(),d:C.d[0]+(C.d[1]-C.d[0])*h(),o1:h()*200,o2:h()*200});}
  ev.sort((a,b)=>a.t-b.t); // newest first
  const sc=[],fan=[],fo=m.peak>m.zv&&m.zv>0?m.peak/m.zv:1,F=C.fan;
  for(const E of ev){const ca=Math.cos(E.a),sa=Math.sin(E.a),u0=E.u0*Lr,Wh=E.w*Lr,Lh=C.lh*Wh,g=C.g/Lr,D0r=E.d*surf(u0),Dtr=clamp(C.dt[0]*D0r,C.dt[1],C.dt[2]),ae=m.age-E.t,
      ref=ae<Ts?C.ref*m.H*(Math.cbrt(Math.min(1,m.age/Ts))-Math.cbrt(Math.max(0,ae)/Ts)):0,ww=C.ww[0]+(C.ww[1]-C.ww[0])*clamp(E.t/C.ww[2],0,1);
    let u1=Lr;for(;u1<Lr+60000;u1+=250){rgAt(R,u1,E.a,P);if(rgRadial(R,u1)<rgFloor(P.x,P.z)+100)break;}u1+=1000; // the toe: where its flank meets the floor
    const W=u=>{const t=u-u0;return t<Lh?Wh*Math.sqrt(Math.max(0,t)/Lh):Wh*(1+g*(t-Lh));},hw=Math.atan2(Wh,Lr);
    const cut=sc.some(q=>{let d=E.a-q.a;d-=TAU*Math.round(d/TAU);return Math.abs(d)<0.6*(hw+q.hw);});
    const keep=!cut&&sc.length<C.keep&&D0r-ref>=C.min;let lo=0;if(keep){const B=m.bh;for(let t=0.001;t<=E.t;t+=0.002){let d=rgSea(t);if(B){const u=Math.min(t/RG_DT,B.length-1.001),i=u|0;d-=B[i]+(B[i+1]-B[i])*(u-i)-B[0];}lo=Math.min(lo,d);}}
    if(keep)sc.push({a:E.a,hw,v:[ca,sa,u0,Lh,Wh,g,D0r-ref,Dtr-ref,Lr,u1,ww,clamp(1-0.25*Math.max(0,E.t-0.4),0,1),clamp(1-0.3*Math.max(0,E.t-0.5),0,1),C.e*Wh,E.o1,E.o2,Math.max(ref>0?0.5*clamp(1-E.t/0.6,0,1):0,clamp(1-E.t/0.15,0,1)),clamp(1-E.t/0.15,0,1),lo,Math.log10(Math.max(E.t,1e-4)*1e6)]});
    // its fan: the scar's volume at the island's size then (fo: the island's peak over today's), in the world by the frame's scale at the toe
    const D0o=D0r*fo,Dto=clamp(C.dt[0]*D0o,C.dt[1],C.dt[2]);let V=0;for(let u=u0;u<u1;u+=100){const D=rgClD(u,u0,D0o,Dto,Lr,u1);if(D>0)V+=100*D*2*Math.max(0,W(u)-0.5*ww*D);}
    rgAt(R,u1,E.a,P);rgAt(R,u1-1500,E.a,Q);const su=Math.hypot(P.x-Q.x,P.z-Q.z)/1500,dx=(P.x-Q.x)/(su*1500),dz=(P.z-Q.z)/(su*1500);rgAt(R,u1,E.a+0.01,Q);const sv=Math.hypot(P.x-Q.x,P.z-Q.z)/(u1*0.01);
    V*=su*sv;const Lf=clamp(F.L[0]*Math.pow(V/1e10,0.4),F.L[1],F.L[2]),w0=W(u1)*sv,T0=F.bulk*V/(RG_FAN_I*Lf*w0),ag=Math.exp(-E.t/F.hkT),hb=h;
    const nb=F.nb[0]+Math.floor((F.nb[1]-F.nb[0]+1)*hb()),blk=[];for(let i=0;i<nb;i++){const tt=0.05+0.4*hb(),hw2=w0*(1+F.sp*tt),v=0.6*hw2*(hb()-0.5)*2;blk.push({x:P.x+dx*tt*Lf-dz*v,z:P.z+dz*tt*Lf+dx*v,r:F.br[0]+(F.br[1]-F.br[0])*hb(),h:Math.min(0.8*T0,(F.bh[0]+(F.bh[1]-F.bh[0])*hb())*Math.exp(-E.t/6))});}
    fan.push({t:Math.round(E.t*1000)/1000,x:P.x,z:P.z,dx,dz,L:Lf,w:w0,T:T0,V,hk:F.hk*ag,ox:E.o1,oz:E.o2,blk,vis:keep});}
  if(sc.length){const T=new Float64Array(sc.length*RG_CL);sc.forEach((q,i)=>T.set(q.v,i*RG_CL));R.coll=T;}R.cfan=fan;}
// a fan's debris into the floor's grid (rgBuild, after every record): its thickness T at its toe falling to its end L m on as (1 − t)^p, w m to a
// side spreading by sp, across as (1 − ℓ²)^0.6, eased in over `back` of L behind the toe (onto the flank), hummocky by hk of it over 1/f m, its blocks on it
// v11.284, its ground (F.C beside F.H, and the debris' thickness F.D; rgFanG reads them): where its debris lies 5–30 m thick or more over the
// blocky half by its toe, and under its blocks, fresh rubble, bare to 0.3 Myr and buried by the drape by 0.8 (Earth's hemipelagic 1–2 cm a kyr
// near the islands: 3–16 m over boulders and blocks of 1–14 m; the hummocks and big blocks stay as relief, hkT); the most of every fan's at a node
function rgFan(Fn){const F=RG_FL,K=RG_COLL.fan;if(!F)return;const G=F.G,dx=Fn.dx,dz=Fn.dz,B=Fn.blk,ec=smooth(K.rub[1],K.rub[0],Fn.t);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,b0=1e9,b1=-1e9;
  if(!F.C){F.C=new Float32Array(F.H.length);F.D=new Float32Array(F.H.length);}
  for(const [t,s] of [[-K.back,-1],[-K.back,1],[1,-1],[1,1]]){const hw=Fn.w*(1+K.sp*Math.max(0,t)),x=Fn.x+dx*t*Fn.L-dz*s*hw,z=Fn.z+dz*t*Fn.L+dx*s*hw;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);} // its corners
  for(const b of B){const t=((b.x-Fn.x)*dx+(b.z-Fn.z)*dz)/Fn.L;b0=Math.min(b0,t-b.r/Fn.L);b1=Math.max(b1,t+b.r/Fn.L);x0=Math.min(x0,b.x-b.r);x1=Math.max(x1,b.x+b.r);z0=Math.min(z0,b.z-b.r);z1=Math.max(z1,b.z+b.r);} // the blocks' span along it
  const i0=Math.max(0,Math.floor((x0-F.x0)/G)+F.mi),i1=Math.min(F.nx-1,Math.ceil((x1-F.x0)/G)+F.mi),j0=Math.max(0,Math.floor((z0-F.z0)/G)+F.mj),j1=Math.min(F.nz-1,Math.ceil((z1-F.z0)/G)+F.mj);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=F.x0+(i-F.mi)*G,z=F.z0+(j-F.mj)*G,px=x-Fn.x,pz=z-Fn.z,t=(px*dx+pz*dz)/Fn.L,bk=t>=b0&&t<=b1;if((t<=-K.back||t>=1)&&!bk)continue;
    const hw=Fn.w*(1+K.sp*Math.max(0,t)),l=(pz*dx-px*dz)/hw;let d=0,g=0;
    if(Math.abs(l)<1&&t>-K.back&&t<1){d=Fn.T*Math.pow(1-Math.max(0,t),K.p)*Math.pow(1-l*l,0.6)*smooth(-K.back,0,t)*(1+Fn.hk*(fbm(x*K.f+Fn.ox,z*K.f+Fn.oz,2)-0.5)*4);g=smooth(K.gd[0],K.gd[1],d)*smooth(K.gt[0],K.gt[1],t);}
    if(bk)for(const b of B){const ex=x-b.x,ez=z-b.z,q2=(ex*ex+ez*ez)/(b.r*b.r);if(q2<1){d=Math.max(d,b.h*Math.pow(1-q2,1.5)+0.5*d);g=Math.max(g,smooth(1,0.5,q2));}} /* q², not Math.hypot (0.75M calls were 40 ms of the load), and only in the blocks' span */
    const k=j*F.nx+i;if(d>0){const h0=F.H[k],y=h0+d,c=K.top-K.ts;F.H[k]=y<=c?y:Math.max(h0,K.top-K.ts*Math.exp(-(y-c)/K.ts));F.D[k]+=F.H[k]-h0;} /* v11.284: never up past top, easing in over ts: debris that would pile into the shallows spreads and the waves rework it, and the shallows stay the islands' (five fans off m168's west flank put a −622 m floor at −104) */if(g>0){F.C[k]=Math.max(F.C[k],g*ec);if(F.D[k]===0)F.D[k]=1e-3;}}} /* D marks every node a fan touched, for rgFanG's test */
// the fans' ground at x, z (v11.284; sample()'s): rgFan's fresh rubble on the floor's grid and the debris' thickness, bilinear (RG_FG.c, .d), 0 where
// no fan lies
const RG_FG={c:0,d:0};
function rgFanG(x,z){const F=RG_FL,o=RG_FG;o.c=0;o.d=0;if(!F||!F.C)return o;const u=(x-F.x0)/F.G+F.mi,v=(z-F.z0)/F.G+F.mj,i=Math.floor(u),j=Math.floor(v);if(!(i>=0&&j>=0&&i<F.nx-1&&j<F.nz-1))return o;
  const n=F.nx,k=j*n+i,C=F.C,D=F.D;if(D[k]===0&&D[k+1]===0&&D[k+n]===0&&D[k+n+1]===0)return o;const a=u-i,b=v-j,a1=1-a,b1=1-b;
  o.c=(C[k]*a1+C[k+1]*a)*b1+(C[k+n]*a1+C[k+n+1]*a)*b;o.d=(D[k]*a1+D[k+1]*a)*b1+(D[k+n]*a1+D[k+n+1]*a)*b;return o;}
// ---------- new lava where it ran into the sea (v11.492, ROCKS.md "Built: new lava in the sea"): the ground's own part of it. What lies on that ground, cut, is lava.js's
// The person, 31 Dec 2026: "I also think basalt underwater (especially to make the area where the lava flowed down more interesting, assuming that's where the basalt would be) is a great idea too." A flow that reaches the sea does four things, and this writes them in the order they happen:
//   1. It builds the shore out: a **delta**, flat and black, its edge a cliff the surf keeps breaking. Each tube's mouth makes a fan of its own (NL.fan), a delta is two to four of them, and pieces of its edge have fallen in (bite), whole or half way (tier).
//   2. What breaks off and what shatters in the water falls in front of it, and lies as steep as loose rock can: the **front**, 35 to 40 degrees (Moore and others 1973), down to the old sea floor.
//   3. Lava that comes out under the water goes on down over the old floor as **tongues**: thick, round-backed, steep at the nose. Each is walked down the slope by the ground itself (nlWalk), so it goes round a rise and into a hollow, as lava does.
//   4. Between two of them the old floor is left, a trough, and what the sea sheds gathers there: sand.
// A place, then, has its causes and no picture: NL.coasts says which shores have had lava lately (a volcano's record, and the angles of its shore), and the rest is drawn from each one's own number. **To give another young coast the same, add it to that list.**
// It is asked by sample() (world.js), after the islands' own ground and before the ground's conditions. The old deltas of those shores (region.js rgSlumps, `dl`) are not made there. Everything is in world metres, in a frame of each delta's own: the record's angle and radius run together where a coast turns in, as it does all round this arm's bay.
const NL={on:true,coasts:/** @type {any[]} */([['m168',0.44,0.535],['m168',0.262,0.44],['m168',0.535,0.7]]),
  slot:[880,0.3,0.4],      // one delta to so many metres of shore, set in it from this share on and over that one
  calm:[-46,150],          // no delta where the old floor is deeper than this so far out: the lava ran on down
  fan:{n:[3,5],r:[58,120],foot:[-9,-25],wide:[170,340],root:0.55}, // how many fans, how wide each, how deep the old floor is at its edge, how far to either side of the middle they spread, and how much of that already at the shore
  top:[6.4,10],lean:0.013,  // the bench: how high its edge stands, m (a spring tide reaches 4.5), and its fall toward the sea
  bite:{n:[3,7],r:[15,44]},tier:{w:[16,34],d:[1.4,3.4],p:0.5}, // what has fallen in; what has only sunk: how wide a strip behind the edge, how far, along how much of it
  cliff:[2.2,-2.2,1.6],    // the edge's face: over how many metres, to what level, and how that varies
  run:120,front:[0.7,0.84],toe:2.4,rib:[2.6,1/17,1/60], // how far out from the edge the rubble is looked for; its slope, rise over run; how it meets the floor; its ribs and chutes
  rag:[4.6,1/13,9,1/41],   // how the edge wanders: straight pieces some 13 m long, and slower
  tongue:{n:[4,7],w:[12,26],T:[4.4,8.5],L:[110,400],deep:-85,old:0.5,top:-1.4,step:9,turn:0.55}, // how many to a delta, half as wide, how thick, how long, no deeper; the share laid down some centuries earlier; planed by the surf there; the walk's stride, and how far it may turn at one
  tube:{T:5.4,w:15,L:[45,104],r:[3.1,4.1],from:20,pit:9,step:8.5,gap:[0.42,0.62],fill:0.5,crust:1.5,bend:0.75}, // a tube the lava ran out of: in a tongue at least so thick and so wide, so long, half as wide, from so far down the tongue; its upper end fallen in for so far, its roof in lengths of a stride, one fallen at about the middle; what lies on its floor, how thick its roof, and how sharply it may turn in two strides of the walk
  dust:[0.3,0.3,0.275,0.6], // what has settled out of the water on a level back: its colour and how much of it shows; the faces have none
  sand:[20,5],pale:0.25,   // the sand between tongues: from how far off one to how near; how much of it is the reef's crumbs and shells, not black
  calm2:[0.75,300,520,360,560], // the old ridges of the shore (SLP.rib) are lower round a delta near the land, by so much, the troughs between them filled since: whole to so far out, none past there; and whole so far along the shore to either side, none past there
  reef:{pot:0.3,most:0.3,meet:0.12,seed:26,into:110,least:70}}; // where a reef does this well its big shapes stand (RB.pot): no delta where that is more than so much of what it would cover, but for this share of them; a tongue ends where it comes to such ground (into: a delta's of that share so far in among it), and one shorter than `least` never was
const NL_O={h:0,n:0,bare:0,sub:0,sand:0,age:0,k:0},NL_Q=new Map(),NL_0={d:[],t:[],n:0},NL_L={i:NaN,j:NaN,L:NL_0},NL_SQ=48;
let NL_K=false,NL_TB=true,NL_C=null,NL_OFF=0,NL_B=[1e9,1e9,-1e9,-1e9],NL_BF=[1e9,1e9,-1e9,-1e9]; // NL_C: every delta's place; NL_K: whether it has been settled which hold (nlChoose); NL_OFF: 1 the ground with no lava on it, 3 as it was before any came, 2 with a delta's own fans and no tongues (neither with the old shore or the reef's blocks, which keep what they are told of the ground: osNode, rbGrid); NL_B the box they are all in
// the deltas' places along a record's young shores, as the region is made (region.js rgSlumps): only where the old shore runs is asked, nothing of the ground
const nlCalm=(V,a,d)=>{if(!NL_K||NL_OFF===3||!NL.on)return 1;let k=0;const C=NL.calm2;for(const D of NL_C)if(D.on&&D.id===V)k=Math.max(k,smooth(C[4]*D.q,C[3]*D.q,Math.abs(a-D.a)));return k>0?1-C[0]*k*smooth(C[2],C[1],d):1;};
const nlNear=(V,a)=>{if(!NL_K||NL_OFF===3||!NL.on)return false;for(const D of NL_C)if(D.on&&D.id===V&&Math.abs(a-D.a)<NL.calm2[4]*D.q)return true;return false;}; // whether an old delta (SLP `dl`) at the angle a lies under a new one
// whether a reef's big shapes would stand at a place with no lava on it (the ground as NL_OFF has it)
const nlRich=(x,z)=>{const q=sample(x,z,NL_F);return q.h<-4&&reefAt(x,z,q.h,q.f).pot>=NL.reef.pot;};
// which of the places lava came down to: the ground is asked as it was, and where a reef does well over more than so much of what a delta would cover, it came down somewhere else, but for one in so many
function nlChoose(){const K=NL.reef,was=NL_OFF;NL_K=true;NL_OFF=3;lfAll();for(const D of NL_C){if(D.fall)continue;let n=0,r=0;for(let u=-30;u<=300;u+=26)for(let v=-260;v<=260;v+=26){const x=D.x+D.nx*u-D.nz*v,z=D.z+D.nz*u+D.nx*v,h=sampleH(x,z);if(h>-4||h<-34)continue;n++;if(nlRich(x,z))r++;}D.rich=n?r/n:0;D.meet=hash((WB.hashString(D.seed)>>>3)&255,K.seed)<K.meet;D.on=(D.rich<=K.most||D.meet)&&sampleH(D.x+D.nx*NL.calm[1],D.z+D.nz*NL.calm[1])>NL.calm[0];}NL_OFF=was;}
function nlPlan(R,id){if(!NL.on)return;for(const c of NL.coasts){if(c[0]!==id)continue;R.nl=id;const n=Math.ceil((c[2]-c[1])/0.0004),X=[],Z=[],P={x:0,z:0},S=[0];for(let i=0;i<=n;i++){rgShore(R,lerp(c[1],c[2],i/n),P);X.push(P.x);Z.push(P.z);if(i)S.push(S[i-1]+Math.hypot(X[i]-X[i-1],Z[i]-Z[i-1]));}
    const at=s=>{let lo=0,hi=n;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m]<=s)lo=m;else hi=m;}const t=clamp((s-S[lo])/Math.max(1e-6,S[hi]-S[lo]),0,1);return [lerp(X[lo],X[hi],t),lerp(Z[lo],Z[hi],t),lerp(c[1],c[2],(lo+t)/n)];},len=S[n],K=NL.slot,rd=v=>Math.round(v*10)/10;
    for(let i=0;(i+1)*K[0]<=len+K[0]*0.5;i++){const h=mulberry(WB.hashString('lava:'+id+':'+c[1]+':'+i)),s=(i+K[1]+K[2]*h())*K[0];if(s>len)break;const p=at(s),a=at(Math.max(0,s-170)),b=at(Math.min(len,s+170)),l=Math.hypot(b[0]-a[0],b[1]-a[1]);let nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if((p[0]-R.x)*nx+(p[1]-R.z)*nz<0){nx=-nx;nz=-nz;}
      if(!NL_C)NL_C=[];const D={id:id,x:rd(p[0]),z:rd(p[1]),nx:Math.round(nx*1e4)/1e4,nz:Math.round(nz*1e4)/1e4,seed:'lava:'+id+':'+NL_C.length,a:p[2],q:(b[2]-a[2])/(Math.min(len,s+170)-Math.max(0,s-170)),on:true,meet:false,rich:0,f:null,g:null};NL_C.push(D);NL_B=[Math.min(NL_B[0],D.x-900),Math.min(NL_B[1],D.z-900),Math.max(NL_B[2],D.x+900),Math.max(NL_B[3],D.z+900)];}}}
// a delta: its fans, what has fallen from its edge, and its tongues; made once, the first time any ground near it is asked
function nlFans(D){if(D.f)return D.f;const h=mulberry(WB.hashString(D.seed+':d')),rd=q=>q[0]+(q[1]-q[0])*h(),r1=v=>Math.round(v*10)/10,was=NL_OFF,G=D.f={ok:false,h:h,c:[],b:[],t:[],x:D.x,z:D.z,nx:D.nx,nz:D.nz,T:rd(NL.top),s:rd(NL.front),e:h()*200,R:0,lt:D.fall?LF.dark*1.15:0};NL_OFF=1;
  const at=(u,v)=>[D.x+D.nx*u-D.nz*v,D.z+D.nz*u+D.nx*v],y=(u,v)=>{const p=at(u,v);return sampleH(p[0],p[1]);};
  const F=D.fan||NL.fan,W=rd(F.wide),n=F.hands?F.hands.length:Math.round(rd(F.n));if(D.on&&y(NL.calm[1],0)>NL.calm[0])for(let i=0;i<n;i++){const o=F.hands&&F.hands[i],v=o?o[0]*W+(h()-0.5)*20:n>1?(-1+2*(i+0.15+0.7*h())/n)*W*0.75:0,r=o?o[1]*(0.9+0.2*h()):rd(F.r),foot=o?o[2]:rd(F.foot);let u=20;while(u<330&&y(u,v)>foot)u+=6;if(u>=330&&y(u,v)>foot)u=200+90*h();
      const falls=()=>{for(const q of [0.6,0.8,1.04])for(const a of [-1.3,-0.85,-0.4,0,0.4,0.85,1.3]){const R=r+NL.run*q;if(y(u-r+R*Math.cos(a),v+R*Math.sin(a))<-2.2-G.s*NL.run*q+6)return true;}return false;};while(u>-r*0.4&&falls())u-=8; /* a fan stands no nearer a drop than its front needs to lie on: what was built farther out has gone down it */ const p=at(Math.max(u-r,-r*1.2),v),b=at(-70,o?o[3]*W:v*F.root);G.c.push([r1(p[0]),r1(p[1]),r1(r),r1(b[0]),r1(b[1])]);G.R=Math.max(G.R,Math.hypot(u,v)+r+60);}
  G.ok=G.c.length>0;
  if(G.ok){const B=NL.bite,edge=(k,a)=>{const c=G.c[k];return [c[0]+Math.cos(a)*c[2],c[1]+Math.sin(a)*c[2]];},out=Math.atan2(D.nz,D.nx),free=(p,m)=>G.c.every(c=>nlFan(c,p[0],p[1])>-m);
    for(let i=0,m=Math.round(rd(B.n));i<m;i++){const r=rd(B.r),p=edge(Math.floor(h()*n),out+(h()-0.5)*2.4);if(free(p,2))G.b.push([r1(p[0]+D.nx*r*0.55),r1(p[1]+D.nz*r*0.55),r1(r)]);}
  }NL_OFF=was;return G;}
// and its tongues, walked down the ground with those on it
function nlMake(D){if(D.g)return D.g;const G=D.g=nlFans(D),h=G.h,rd=q=>q[0]+(q[1]-q[0])*h(),was=NL_OFF,n=G.c.length;
  if(G.ok){const edge=(k,a)=>{const c=G.c[k];return [c[0]+Math.cos(a)*c[2],c[1]+Math.sin(a)*c[2]];},out=Math.atan2(D.nz,D.nx),free=(p,m)=>G.c.every(c=>nlFan(c,p[0],p[1])>-m);
    NL_OFF=2;NL_ONE.d[0]=G;const K=NL.tongue,m=Math.round(rd(K.n));for(let i=0;i<m*4&&G.t.length<m;i++){const k=Math.floor(h()*n),a=out+(h()-0.5)*2,p=edge(k,a),q=[h(),h(),h(),h(),h()];if(!free(p,5)||G.t.some(t=>Math.hypot(t.p[0]-p[0],t.p[1]-p[1])<58))continue;const go=L=>nlWalk(p[0]+Math.cos(a)*9,p[1]+Math.sin(a)*9,Math.cos(a),Math.sin(a),L,lerp(K.w[0],K.w[1],q[1]),lerp(K.T[0],K.T[1],q[2]*0.6+q[1]*0.4),q[3]*200);let T=go(lerp(K.L[0],K.L[1],q[0]));
      { /* the reef it comes to: the ground asked without the lava */ NL_OFF=1;let k=1;for(;k<T.n;k++){const P=T.p,ux=P[k*3]-P[k*3-3],uz=P[k*3+1]-P[k*3-2],l=Math.hypot(ux,uz)||1,w=T.w*0.8/l;if(nlRich(P[k*3],P[k*3+1])||nlRich(P[k*3]-uz*w,P[k*3+1]+ux*w)||nlRich(P[k*3]+uz*w,P[k*3+1]-ux*w))break;}NL_OFF=2;if(k<T.n){const L=Math.min(T.L,T.p[k*3+2]+(D.meet?D.into||NL.reef.into:-6));if(L<NL.reef.least)continue;T=go(L);}}
      T.old=q[4]<K.old?1:0;G.t.push(T);}}
  nlTube(G,h);NL_OFF=was;return G;}
// the tube of a delta: in the young tongue whose roof would lie shallowest, of those thick, wide and long enough. A trough in the ground, open above; lava.js puts the crust back over it
function nlTube(G,h){const K=NL.tube,r=lerp(K.r[0],K.r[1],h()),g=h(),e=h();let B=null,by=-46;for(const t of G.t){if(t.T<K.T||t.w<K.w||t.L<K.from+K.L[0])continue;const s1=Math.min(t.L+1,K.from+lerp(K.L[0],K.L[1],e)),k=Math.min(t.n-1,Math.round(s1/NL.tongue.step)),y=sampleH(t.p[k*3],t.p[k*3+1]);let c=0;for(let i=2;i+2<=k;i++){const P=t.p,ax=P[i*3]-P[i*3-6],az=P[i*3+1]-P[i*3-5],bx=P[i*3+6]-P[i*3],bz=P[i*3+7]-P[i*3+1];c=Math.max(c,Math.acos(clamp((ax*bx+az*bz)/Math.hypot(ax,az)/Math.hypot(bx,bz),-1,1)));}
    for(let i=2;i<=k;i++)if(sampleH(t.p[i*3],t.p[i*3+1])>-1.5-t.T)c=9; /* its back whole, not planed by the surf */ if(c<K.bend&&y>by&&!NL_C.some(E=>{if(Math.abs(E.x-G.x)>1100||Math.abs(E.z-G.z)>1100)return false;const F=nlFans(E);if(F===G||!F.ok)return false;for(let i=0;i<=k;i+=2)if(nlOut(F,t.p[i*3],t.p[i*3+1])<50)return true;return false;})){by=y;B=[t,s1];}}
  if(!B)return;const t=B[0],n=Math.floor((B[1]-K.from-K.pit)/K.step),s1=K.from+K.pit+n*K.step;t.old=0;t.tube={s0:K.from,s1:s1,end:s1>t.L-10,r:r,n:n,gap:n>5?Math.floor(n*lerp(K.gap[0],K.gap[1],g)):-1};G.tube=t;t.lobe=t.lobe.filter(c=>{let m=1e9;for(let k=0;k<t.n;k++)if(t.p[k*3+2]<s1+20)m=Math.min(m,Math.hypot(t.p[k*3]-c[0],t.p[k*3+1]-c[1]));return m>c[2]+6;});}
// how much light is left on the floor of one at (x, z): whole under a fallen roof and at its ends
const nlIn=(x,z)=>NL_C!==null&&(x>NL_B[0]&&x<NL_B[2]&&z>NL_B[1]&&z<NL_B[3]||x>NL_BF[0]&&x<NL_BF[2]&&z>NL_BF[1]&&z<NL_BF[3]); // whether (x, z) is in the box the coasts' deltas are in, or in that of the lava falls' own (lavafalls.js)
function nlShade(x,z){if(!nlIn(x,z))return 1;let o=1;const L=nlHere(x,z);for(const [T,a,b] of L.t){const U=T.tube;if(!U)continue;nlOn(T,a,b,x,z);if(NL_S.d>U.r+2.6)continue;const s=(NL_S.s-NL.tube.from-NL.tube.pit)/NL.tube.step,m=Math.min(s,U.n-s,U.gap<0?99:Math.max(U.gap-s,s-U.gap-1));if(m>-0.6)o=Math.min(o,lerp(1,0.45,smooth(-0.6,1.3,m)));}return o;}
function nlHeld(x,z){if(!nlIn(x,z))return false;for(const [T,a,b] of nlHere(x,z).t)if(T.tube){nlOn(T,a,b,x,z);if(NL_S.d<T.tube.r+4&&NL_S.s>T.tube.s0-3&&NL_S.s<T.tube.s1+12)return true;}return false;} // no loose rock from up the slope lies in a tube or on its roof
// where (x, z) is along a tongue and how far from its line
const NL_S={s:0,d:0};
function nlOn(T,a,b,x,z){const P=T.p;let m=1e9;for(let k=a;k<=b;k++){const ax=P[k*3],az=P[k*3+1],ux=P[k*3+3]-ax,uz=P[k*3+4]-az,t=clamp(((x-ax)*ux+(z-az)*uz)/(ux*ux+uz*uz),k===T.n-2?0:0,k===T.n-2?3:1),d=(x-ax-ux*t)**2+(z-az-uz*t)**2;if(d<m){m=d;NL_S.s=P[k*3+2]+t*NL.tongue.step;}}NL_S.d=Math.sqrt(m);}
const NL_F=new Float32Array(NF),NL_ONE={d:[null],t:[],n:1}; // the ground with one delta's fans on it: what its tongues are walked down
// a tongue walked down the ground from (x, z), headed (dx, dz): p its line, [x, z, metres from its start]
function nlWalk(x,z,dx,dz,L,w,T,e){const K=NL.tongue,p=[x,z,0],g=11;let s=0;while(s<L){const gx=sampleH(x+g,z)-sampleH(x-g,z),gz=sampleH(x,z+g)-sampleH(x,z-g),l=Math.hypot(gx,gz);if(l>0.01){const f=K.turn*Math.min(1,l/(0.25*2*g));dx=lerp(dx,-gx/l,f);dz=lerp(dz,-gz/l,f);}const b=0.5*(vnoise(s/47+e,e*1.7)-0.5),q=Math.hypot(dx,dz)||1,c=Math.cos(b),n=Math.sin(b),ux=dx/q,uz=dz/q;dx=ux*c-uz*n;dz=uz*c+ux*n;x+=dx*K.step;z+=dz*K.step;s+=K.step;x=Math.round(x*100)/100;z=Math.round(z*100)/100;p.push(x,z,s);if(sampleH(x,z)<K.deep)break;}
  const lobe=[];const n=p.length/3;for(let i=0,m=Math.floor(s/75);i<m;i++){const k=Math.min(n-2,2+Math.floor(hash(i+31,Math.floor(e)+7)*(n-3))),sd=hash(i+77,Math.floor(e)+3)<0.5?-1:1,X=p[k*3+3]-p[k*3],Z=p[k*3+4]-p[k*3+1],l=Math.hypot(X,Z)||1,r=w*(0.55+0.3*hash(i+5,Math.floor(e)));lobe.push([p[k*3]-Z/l*sd*w*0.85+X/l*4,p[k*3+1]+X/l*sd*w*0.85+Z/l*4,r]);} // where it broke out at its side
  return {p:p,n:n,L:s,w:w,T:T,e:e,lobe:lobe,old:0};}
// what may touch the ground of a square of NL_SQ m
function nlHere(x,z){const K=NL_L,i=Math.floor(x/NL_SQ),j=Math.floor(z/NL_SQ);if(K.i===i&&K.j===j)return K.L;const key=(i+524288)*1048576+(j+524288);let L=NL_Q.get(key);
  if(!L){L=NL_0;const cx=(i+0.5)*NL_SQ,cz=(j+0.5)*NL_SQ,m=NL_SQ*0.71;for(const D of NL_C){if(Math.abs(D.x-cx)>820||Math.abs(D.z-cz)>820)continue;const G=D.g||nlMake(D);if(!G.ok)continue;let d=1e9;for(const c of G.c)d=Math.min(d,nlFan(c,cx,cz));if(d<m+NL.run+8){if(L===NL_0)L={d:[],t:[],n:1};L.d.push(G);}
      for(const T of G.t){let a=-1,b=-1;const q=m+T.w*1.5+NL.sand[0]+4;for(let k=0;k<T.n;k++)if(Math.hypot(T.p[k*3]-cx,T.p[k*3+1]-cz)<q+NL.tongue.step){if(a<0)a=k;b=k;}if(a>=0||T.lobe.some(c=>Math.hypot(c[0]-cx,c[1]-cz)<m+c[2]+NL.sand[0])){if(L===NL_0)L={d:[],t:[],n:1};L.t.push([T,Math.max(0,a-1),b<0?-1:Math.min(T.n-2,b)]);}}}
    if(NL_Q.size>16384)NL_Q.clear();NL_Q.set(key,L);}
  K.i=i;K.j=j;K.L=L;return L;}
// how far (x, z) is out from a delta's edge, m, under 0 on it: its fans run together, less what has fallen from them, the line broken
const nlRag=(x,z,e)=>{const g=NL.rag,a=x*g[1]+e,b=z*g[1]+7,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,q=(p,o)=>hash((i+p)&255,(j+o)&255);return g[0]*2*(lerp(lerp(q(0,0),q(1,0),u),lerp(q(0,1),q(1,1),u),v)-0.5)+g[2]*(vnoise(x*g[3]+e,z*g[3]+31)-0.5);};
// (how far out from a fan: a finger from the shore, its end round)
const nlFan=(c,x,z)=>{const ux=c[3]-c[0],uz=c[4]-c[1],px=x-c[0],pz=z-c[1],t=clamp((px*ux+pz*uz)/(ux*ux+uz*uz),0,1),a=px-ux*t,b=pz-uz*t;return Math.sqrt(a*a+b*b)-c[2]*(1-0.2*t);};
function nlOut(G,x,z){let d=1e9;for(const c of G.c){const q=nlFan(c,x,z);d=d>1e8?q:-smax(-d,-q,16);}if(d>NL.run+8)return d;for(const b of G.b)d=smax(d,b[2]-Math.hypot(x-b[0],z-b[1]),3);return d+nlRag(x,z,G.e);}
// the lava at a point, over the ground h: NL_O.h the ground, n how much of it is new lava, bare how much of that is too steep, too loose or too raw for anything to have settled, sub its substrate, sand the sand in the troughs beside it, age log10 of its years, k over 0 where any of this is
function nlAt(L,x,z,h){const o=NL_O;o.h=h;o.n=o.bare=o.sub=o.sand=o.k=0;o.age=1.2;let y=h;
  for(let q=0;q<L.d.length;q++){const G=L.d[q],d=nlOut(G,x,z);if(d>NL.run)continue;const C=NL.cliff,v=x*-G.nz+z*G.nx,rb=NL.rib,f0=C[1]+C[2]*2*(vnoise(v/29+G.e,G.e)-0.5);let t;
    if(d<=C[0]){const K=NL.tier,w=lerp(K.w[0],K.w[1],vnoise(v/90+G.e,3)),s=smooth(0.56,0.6,vnoise(v/75+31,G.e+x*0.003))*smooth(w+1.2,w-1.2,-d),top=G.T+NL.lean*Math.max(0,-d)+0.9*(vnoise(x/31+G.e,z/31)-0.5)-s*lerp(K.d[0],K.d[1],vnoise(v/60,G.e+9));t=d<=0?top:lerp(top,f0,d/C[0]);}
    else{const e=d-C[0],r=smooth(1,14,e);t=f0-G.s*e-(e>55?(e-55)*(e-55)/28:0)+r*rb[0]*2*(vnoise(v*rb[1]+G.e,e*rb[2])-0.5);}
    const g=smax(y,t,NL.toe),up=Math.max(smooth(0.15,1.2,g-y),d>6?smooth(4.5,1.5,h-t):0);if(g>y){y=g;}if(up>0){o.n=Math.max(o.n,up);o.bare=Math.max(o.bare,up);o.sub=lerp(o.sub,d>C[0]?0.8:0.96,up);o.k=1;}
    if(d>6&&y===h||up<1&&d>6)o.sand=Math.max(o.sand,smooth(26,4,h-t)*0.9);}
  let e0=-1e9,rise=0,old=0,side=0,cut=0;for(let q=0;q<L.t.length;q++){const [T,a,b]=L.t[q],P=T.p;let e=-1e9,w=T.w;for(let k=a;k<=b;k++){const ax=P[k*3],az=P[k*3+1],ux=P[k*3+3]-ax,uz=P[k*3+4]-az,l2=ux*ux+uz*uz,t=clamp(((x-ax)*ux+(z-az)*uz)/l2,0,1),dx=x-ax-ux*t,dz=z-az-uz*t,s=P[k*3+2]+t*NL.tongue.step,wd=T.w*(0.82+0.36*vnoise(s/33+T.e,T.e)+0.22*smooth(T.L-3.2*T.w,T.L-T.w,s)),r=wd-Math.sqrt(dx*dx+dz*dz);if(r>e){e=r;w=wd;}}
    for(const c of T.lobe){const r=c[2]-Math.hypot(x-c[0],z-c[1]);if(r>e){e=r;w=c[2];}}
    e+=1.5*(vnoise(x/7+T.e,z/7)-0.5);if(e>e0)e0=e;if(e<=0)continue;const k=T.T*0.8,u=Math.min(1,e/k),up=T.T*(0.86*Math.sqrt(1-(1-u)*(1-u))+0.14*(1-Math.pow(1-Math.min(1,e/w),2)))*(w<T.w*0.8?0.75:1);if(up>rise){rise=up;old=T.old;side=smooth(0.3,0.62,e/w);}}
  if(NL_TB&&rise>0)for(let q=0;q<L.t.length;q++){const T=L.t[q][0],U=T.tube;if(!U)continue;nlOn(T,L.t[q][1],L.t[q][2],x,z);const s=NL_S.s;if(s<U.s0-2||s>U.s1+(U.end?20:9))continue;const c=smooth(U.r+2.6,U.r+1.4,NL_S.d)*smooth(U.s0-2,U.s0+5,s)*(U.end?1:smooth(U.s1+9,U.s1+2,s));if(c>cut){cut=c;}}
  if(cut>0)rise=lerp(rise,Math.min(rise,NL.tube.fill),cut);
  if(e0>-NL.sand[0]&&e0<=0)o.sand=Math.max(o.sand,smooth(-NL.sand[0],-NL.sand[1],e0));
  if(rise>0){const c=NL.tongue.top,g=y+rise,up=smooth(0.1,1,rise);y=g>c?Math.max(y,c-0.25*Math.exp(c-g)):g;o.n=Math.max(o.n,up);o.bare=lerp(o.bare,old?1-side:1,up);o.sub=lerp(o.sub,0.97,up);if(old)o.age=lerp(1.2,2.6,up);o.sand*=1-up;if(cut>0){const c=smooth(0.8,1,cut);o.n*=1-c;o.bare*=1-c;o.sand=Math.max(o.sand,c);}o.k=1;}
  if(e0>-3.4&&cut<=0&&y<-1){const u=smooth(-3.4,-1,e0)*(1-o.n);o.n+=u;o.bare=lerp(o.bare,1,u);o.sub=lerp(o.sub,0.85,u);o.sand*=1-u;o.k=1;} // what has broken off its side lies along the foot, so the black ends on level ground and not half way up
  if(o.sand>0){o.sand*=smooth(-3.5,-6.5,y);if(o.sand>0)o.k=1;}
  o.h=y;return o;}
// ---------- the lava falls (v11.492, ROCKS.md "Built: the lava falls") ----------
// Flows that came over the great cliff of the big island and stopped, black on the old wall. The person, 31 Dec 2026, offered it as a landmark: "And I like your idea about the mountain with black lava, and I look forward to it."
// What such a fall is, from Kīlauea's scarps (Pūlama Pali, Hōlei Pali): one channel comes to the lip, narrow. On the face it parts round islands of the old green ground (kīpuka), each long down the slope, and the strands run together again at the foot in a fan. From there it goes on over the plain
// by the ground's own fall, and where that is the sea it builds a delta (NL). Some of it never got down: a finger that stopped on the face.
// The places are chosen (LF.falls). What the lava does at each is its own ground's: the line is walked up and down the fall of the land (lfLine), and everything else is told along that line, by metres run from the lip, down the face as on the flat (s), and to its side (v).
// Here is the ground of it, raised and black (lfAt, asked by sample()), so plants, bodies, the map and the far land have the lava too, and the cone the great one came out of. The crust cut on it is lavafalls.js's.
const LF={on:true,id:'m168',falls:[
    {id:'great',at:[-20420,100],w:190,T:18,isl:4,drip:2,lobe:4,up:1500,sea:true,cone:{s:-640,h:165,r:118,sl:0.62,n:15,gap:[0.42,0.58],lean:[0.26,1.7],T:2.5},vault:[-30,60,215,56,8,76]}, // where it came over the rim; its measure, m (the skirt, below, is in these); how thick; how many islands stand in it, strands stopped on the face, tongues lie over it; from how far up; whether it got to the sea; the drained part of its crust: from where, at its full height by where, to its mouth where, how high over the wall it stands, how thick it is, half its width
    {id:'second',at:[-20620,-880],w:74,T:11,isl:2,drip:2,lobe:2,up:1100,run:820},
    {id:'far',at:[-21048,-4331],w:70,T:10,isl:2,drip:1,lobe:1,up:900,run:560}],
  g:45,step:10,turn:0.35,back:110,near:120,  // the walk: over how many metres it feels the fall, its stride, how far it may turn at one, how far back from the lip it is already headed over it, and how much farther off a second length of it may be and still be asked
  lip:1.4,foot:0.55,       // the slope that is the face, and the one that is its foot
  skirt:[0.15,0.38,0.85,1.2,1.4,2,2.85,3.05,1.4,1.5], // half its width, in w: at its source, 0.6 of the way up, 160 m over the lip, at the lip, 0.3 and 0.7 down the face, at the foot, 110 and 460 m on, and at its end
  isle:{at:[0.1,0.46],to:[0.72,1.06],g:[0.1,0.17],over:14}, // an island of the old ground: where down the face it begins and ends, half its width as a part of the skirt's; how far two strands lap where there is none
  shell:{arc:[50,86],lev:0.42,q:[-1.03,-0.9,-0.5,0.02,0.48,0.88,1.03],k:1,sky:1.6,in:[0.400,0.240,0.170]}, // the crust: how many metres down the face one ring of it is from the next, how much higher a strand's sides stand; where across it its points are; its tone in parts of the arm's blocks', and how much more sky a face takes as it leans back, and the colour a hollow has inside: the gas that ran out through it burnt its iron red-brown
  old:{rust:[0.56,0.41,0.29],moss:[0.4,0.44,0.26],to:[1.5,6.4],led:92,k:0.92}, // the old wall about a fall: rust where it is dry, moss where it is wet; from how many of the fall's widths it thins out and to how many it goes; how high one ledge of the wall is over the next; how much of the wall's grey it covers
  dark:0.6,               // how light the ground is that is this lava, beside the arm's, which has had longer in the sun
  delta:{fan:{wide:[400,420],hands:[[-0.7,56,-15,-0.5],[-0.48,68,-22,-0.3],[-0.27,54,-17,-0.15],[0.04,36,-8,0.08],[0.13,42,-6,0.3],[0.68,40,-2.5,0.56]]},into:75}, // its delta: three hands of it, one much the largest, the next grown together with it for part of its way, the last a stub, as each had its lava for longer or shorter. A finger: how far to the side of its middle (in wide), its radius, how deep the old floor is at its end, and where at the shore it sprang; how far in among a good reef its tongues go
  under:0.4};              // how much of its thickness is the ground's own on the face, the crust lying over that
const LF_0=[],LF_SQ=64,LF_Q=new Map(),LF_L={i:NaN,j:NaN,L:LF_0},LF_O={h:0,n:0,k:0,m:0},LF_P={x:0,z:0,dx:0,dz:0};
let LF_C=null,LF_B=[1e9,1e9,-1e9,-1e9];
// a value along the line by its knots [s, v, s, v, ...], eased between two
function lfKnot(K,s){if(s<=K[0])return K[1];for(let i=2;i<K.length;i+=2)if(s<=K[i])return lerp(K[i-1],K[i+1],smooth(K[i-2],K[i],s));return K[K.length-1];}
// the line: up from the lip by the steepest way for F.up m, straight down the face, and on by the fall of the land to the sea or to where it stopped; p [x, z, s, h], s the metres it has run from the lip, measured on the ground and not on the map
function lfLine(F){const K=LF,D=K.step,H=sampleH,go=(sg,len,x,z,dx,dz)=>{let s=0;const P=[],set=dx===undefined;while(s<len){const g=K.g,gx=H(x+g,z)-H(x-g,z),gz=H(x,z+g)-H(x,z-g),l=Math.hypot(gx,gz)||1,f=s||!set?K.turn:1;dx=lerp(dx||0,-sg*gx/l,f);dz=lerp(dz||0,-sg*gz/l,f);const q=Math.hypot(dx,dz)||1;dx/=q;dz/=q;x+=dx*D;z+=dz*D;s+=D;const h=H(x,z);P.push([x,z,0,h]);if(h<0.5&&sg>0)break;}return P;};
  // the lip: from where forty metres on fall more than so steeply, and not the edge of an old flow; the foot: the last place that falls half so fast. Across the face the lava falls straight
  const Q=go(-1,300,F.at[0],F.at[1]).reverse().concat(go(1,900,F.at[0],F.at[1])),m=Q.length,fall=i=>(Q[i][3]-Q[Math.min(m-1,i+4)][3])/(4*D);let a=0;while(a<m-6&&!(fall(a)>K.lip&&fall(a+2)>K.lip))a++;let b=a;for(let i=a;i<Math.min(m-4,a+50);i++)if(fall(i)>K.foot)b=i+3;
  let ux=Q[b][0]-Q[a][0],uz=Q[b][1]-Q[a][1];const L=Math.hypot(ux,uz);ux/=L;uz/=L;const X=[],back=K.back,x0=Q[a][0],z0=Q[a][1];for(let u=-back;u<=L+30;u+=D)X.push([x0+ux*u,z0+uz*u,0,H(x0+ux*u,z0+uz*u)]);const e=X[X.length-1],U=go(-1,F.up,X[0][0],X[0][1],-ux,-uz).reverse(),P=U.concat(X,go(1,F.sea?6000:F.run,e[0],e[1],ux,uz)),n=P.length,la=U.length+Math.round(back/D),lb=Math.min(n-1,la+Math.round(L/D)),p=new Float64Array(n*4);
  for(let i=0;i<n;i++){p[i*4]=P[i][0];p[i*4+1]=P[i][1];p[i*4+2]=i?p[i*4-2]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][3]-P[i-1][3]):0;p[i*4+3]=P[i][3];}const s0=p[la*4+2];for(let i=0;i<n;i++)p[i*4+2]-=s0;
  return {p:p,n:n,top:p[la*4+3],low:p[lb*4+3],foot:p[lb*4+2],end:p[n*4-2],k:[la,lb]};}
// how far down the face a height is: a wall's edge is not straight, so on the face a place is told by how far it is down it, and only on the level by how far it is along
function lfDown(G,h){const p=G.p;let i=G.k[0],m=G.k[1];if(h>=p[i*4+3])return 0;if(h<=p[m*4+3])return G.foot;while(m-i>1){const k=(i+m)>>1;if(p[k*4+3]>h)i=k;else m=k;}return lerp(p[i*4+2],p[m*4+2],clamp((p[i*4+3]-h)/(p[i*4+3]-p[m*4+3]||1),0,1));}
// where s, v is in the world, and the way the line runs there (its corners eased)
function lfPos(G,s,v){const at=q=>{const p=G.p;let i=0,m=G.n-1;while(m-i>1){const k=(i+m)>>1;if(p[k*4+2]<=q)i=k;else m=k;}const t=clamp((q-p[i*4+2])/(p[i*4+6]-p[i*4+2]),0,1);return [lerp(p[i*4],p[i*4+4],t),lerp(p[i*4+1],p[i*4+5],t)];},p=at(s),a=at(s-25),b=at(s+25),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,o=LF_P;o.dx=(b[0]-a[0])/l;o.dz=(b[1]-a[1])/l;o.x=p[0]-o.dz*v;o.z=p[1]+o.dx*v;return o;}
// how wide a fall is: half of it at s, to either side of its middle, which wanders
function lfHalf(G,s){return lfKnot(G.skirt,s);}
const lfMid=(G,s)=>G.F.w*0.7*(vnoise(s/330+G.e,G.e*1.3)-0.5)*smooth(0,240,s);
// half the width of an island at s: pointed where the lava parted over it, round where it met again
function lfGap(I,G,s){const u=(s-I.a)/(I.b-I.a);return u<=0||u>=1?0:I.g*lfHalf(G,s)*Math.pow(Math.sin(Math.PI*Math.pow(u,0.82)),0.8);}
// a strand's two sides at s: LF_E.o its middle, .w half its width. One of the face runs from one island to the next; one that stopped there narrows to its end
const LF_E={o:0,w:0,l:1,r:1}; // .l and .r how free each side is: 0 where the next strand laps it
function lfSides(G,t,s){const E=LF_E;E.l=E.r=1;if(t.k==='drip'){E.o=lfKnot(t.o,s)+t.m*2*(vnoise(s/90+t.e,t.e*1.3)-0.5)*smooth(-10,70,s);E.w=lfKnot(t.w,s)*(0.88+0.24*vnoise(s/60+t.e,3.1));return;}
  const H=lfHalf(G,s),c=lfMid(G,s),n=(k,a)=>a*2*(vnoise(s/78+k*7.7,G.e+k)-0.5),K=LF.isle;let L=-H*G.al+n(1,H*0.1),R=H*G.ar+n(2,H*0.1);if(t.k==='face'){if(t.i>0){const I=G.isl[t.i-1],g=lfGap(I,G,s);L=I.p*H+(g>0?g+n(3+t.i,g*0.3):0)-K.over*smooth(K.over,0,g);E.l=smooth(0,16,g);}if(t.i<G.isl.length){const I=G.isl[t.i],g=lfGap(I,G,s);R=I.p*H-(g>0?g+n(9+t.i,g*0.3):0)+K.over*smooth(K.over,0,g);E.r=smooth(0,16,g);}}
  E.o=c+(L+R)/2;E.w=(R-L)/2;}
const lfO=(G,t,s)=>{lfSides(G,t,s);return LF_E.o;},lfW=(G,t,s)=>{lfSides(G,t,s);return LF_E.w;};
// the cone it came out of (F.cone: how far back from the lip, its height, its crater's radius, its slope, how many sides, half the angle of the breach to either hand, how much higher it is on one side and on which, how thick its crust). Puʻu ʻŌʻō on Kīlauea is what it is after: cinders as steep as they lie, higher where the wind laid them, broken open where the lava ran out, the rim ragged there.
// It is cut: q seven points to each of its spokes, floor to foot, and flat between them; the ground of it lies T under that, and lavafalls.js draws the crust on just these points
function lfCone(G,h){const K=G.F.cone,q=lfPos(G,K.s,0),C={x:q.x,z:q.z,dx:q.dx,dz:q.dz,y:sampleH(q.x,q.z),fl:0,R:0,r:K.r,T:K.T,p:/** @type {{a:number,q:number[][]}[]} */([])},rd=(a,b)=>a+(b-a)*h(),g0=rd(K.gap[0],K.gap[1]),g1=rd(K.gap[0],K.gap[1]),W=[0];C.fl=C.y+G.F.T*0.8;for(let i=0;i<K.n;i++)W.push(W[i]+rd(0.7,1.3));
  const at=(a,d,y)=>{const c=Math.cos(a),s=Math.sin(a),x=C.x+(C.dx*c-C.dz*s)*d,z=C.z+(C.dz*c+C.dx*s)*d;return [x,z,y===undefined?sampleH(x,z):y];},spoke=(a,q)=>C.p.push({a:a,q:q.map(p=>[p[0],p[2],p[1]])});
  for(let i=0;i<=K.n;i++){const a=g0+(TAU-g0-g1)*W[i]/W[K.n],e=Math.min(i,K.n-i),o=Math.cos(a-K.lean[1]),f=(1+K.lean[0]*Math.sign(o)*Math.sqrt(Math.abs(o))+rd(-0.06,0.06))*(e===0?rd(0.42,0.56):e===1?rd(0.74,0.9):1),r=K.r*rd(0.88,1.12),Y=C.y+K.h*f,r1=r*1.12+2;let d=r1+20;while(d<420&&Y-(d-r1)*K.sl>at(a,d)[2])d+=6;const L=d-r1,m=rd(0.3,0.4),n=rd(0.62,0.74),
      q=[at(a,r*0.42,C.fl-1),at(a,r*rd(0.66,0.76),lerp(C.fl,Y,rd(0.45,0.65))),at(a,r*0.96,Y),at(a,r1,Y-rd(1,5)),at(a,r1+L*m,Y-L*m*K.sl+rd(-8,5)),at(a,r1+L*n,Y-L*n*K.sl+rd(-8,5)),at(a,d+5)];q[6][2]-=6;C.R=Math.max(C.R,d+6);
    const low=b=>q.map((p,k)=>{const o=at(b,Math.hypot(p[0]-C.x,p[1]-C.z));o[2]=k<4?C.fl-6:o[2]-6;return o;});if(i===0)spoke(a-0.16,low(a-0.16));spoke(a,q);if(i===K.n)spoke(a+0.16,low(a+0.16));}
  return C;}
function lfConeY(C,x,z){const ux=x-C.x,uz=z-C.z,d=ux*ux+uz*uz;if(d>C.R*C.R)return -1e9;let a=Math.atan2(uz*C.dx-ux*C.dz,ux*C.dx+uz*C.dz);if(a<0)a+=TAU;const P=C.p;if(a<P[0].a||a>=P[P.length-1].a){const q=Math.sqrt(d);return q<C.r*1.6?C.fl-14*smooth(C.r*0.7,C.r*1.6,q):-1e9;} /* in the breach the crater's floor runs out level under the flow */let i=0;while(a>P[i+1].a)i++;const A=P[i].q,B=P[i+1].q,f=(p,q,r)=>{const w=(q[0]-p[0])*(r[2]-p[2])-(r[0]-p[0])*(q[2]-p[2]),s=((x-p[0])*(r[2]-p[2])-(r[0]-p[0])*(z-p[2]))/w,t=((q[0]-p[0])*(z-p[2])-(x-p[0])*(q[2]-p[2]))/w;return s<-1e-6||t<-1e-6||s+t>1+1e-6?NaN:p[1]+s*(q[1]-p[1])+t*(r[1]-p[1]);};
  for(let k=0;k<6;k++){const o=(i+k)%2,y=o?f(A[k],A[k+1],B[k+1]):f(A[k],A[k+1],B[k]);if(y===y)return Math.max(y-C.T,k<2?C.fl:-1e9);const w=o?f(A[k],B[k+1],B[k]):f(A[k+1],B[k+1],B[k]);if(w===w)return Math.max(w-C.T,k<2?C.fl:-1e9);}return d<C.R*C.R*0.05?C.fl:-1e9;}
// a fall: its line and its strands, made once
function lfMake(F){if(F.g)return F.g;const was=NL_OFF;NL_OFF=1;const G=F.g=Object.assign(lfLine(F),{F:F,t:[],isl:[],kz:null}),h=mulberry(WB.hashString('fall:'+F.id)),rd=(a,b)=>a+(b-a)*h(),W=F.w,B=G.foot,E=G.end,up=F.cone?18-F.cone.s:F.up,Y=LF.skirt.map(v=>v*W);G.e=rd(0,200);G.al=rd(0.86,1);G.ar=rd(1,1.14);
  G.kz=new Float64Array(G.n);for(let i=0;i<G.n;i++){let q=0,m=0;for(let j=Math.max(1,i-2);j<=Math.min(G.n-2,i+2);j++){q+=(G.p[j*4-1]-G.p[j*4+7])/Math.hypot(G.p[j*4+4]-G.p[j*4-4],G.p[j*4+5]-G.p[j*4-3]);m++;}q=m?q/m:0;G.kz[i]=Math.min(3.4,Math.sqrt(1+q*q));}
  G.skirt=[-up,Y[0],-up*0.6,Y[1],-160,Y[2],0,Y[3],B*0.3,Y[4],B*0.7,Y[5],B,Y[6],B+110,Y[7],B+460,Y[8],Math.max(E,B+500),Y[9]];
  if(F.cone){G.skirt[1]=F.cone.r*0.5;G.skirt[3]=F.cone.r;} // it fills the breach it ran out by
  // one dark sheet from the source to its end, and on the face islands of the old ground in it: uneven, pointed at the top
  const K=LF.isle,n=F.isl;for(let i=0;i<n;i++){const p=-0.74+1.48*(i+0.5+0.5*(h()-0.5))/n,a=B*rd(K.at[0],K.at[1]);G.isl.push({p:p,a:F.vault&&Math.abs(p)*lfHalf(G,F.vault[2])<F.vault[5]*1.35?Math.max(a,F.vault[2]+18):a, /* none under the hollow: lava came out of it */ b:B*rd(K.to[0],K.to[1]),g:rd(K.g[0],K.g[1])*4/(n+2)});}
  const T=(k,a,b,x)=>G.t.push(Object.assign({k:k,a:a,b:b,T:F.T,e:rd(0,200),i:0,o:null,w:null,m:0},x));T('road',-up,B*0.09,{});for(let i=0;i<=n;i++)T('face',-34,B+70+95*vnoise(i*7.3+G.e,2.2),{i:i});T('road',B-20,F.sea?E+150:E,{});
  // and what never got down: it came over beside the rest and thinned out on the wall
  const sd=h()<0.5?-1:1;for(let k=0;k<F.drip;k++){const c=k%2?-sd:sd,w=W*rd(0.2,0.34),o=c*W*(k<2?rd(1.95,2.3):rd(2.75,3.1)),b=B*[0.62,0.36,0.24][k]*rd(0.85,1.15);T('drip',-rd(300,460),b,{T:F.T*0.72,m:W*0.12,o:[-460,0,-300,o*0.3,-60,o*0.95,B*0.6,o*rd(1.0,1.2)],w:[-300,w*1.3,-40,w*1.35,b*0.3,w,b*0.62,w*0.72,b,w*0.16]});}
  G.cn=F.cone?lfCone(G,mulberry(WB.hashString('cone:'+F.id))):null;if(G.cn){const c=G.cn;LF_B[0]=Math.min(LF_B[0],c.x-c.R);LF_B[1]=Math.min(LF_B[1],c.z-c.R);LF_B[2]=Math.max(LF_B[2],c.x+c.R);LF_B[3]=Math.max(LF_B[3],c.z+c.R);}
  for(let s=-up;s<=E;s+=20){const m=lfHalf(G,s)*1.3+40;for(const c of [-1,1]){const q=lfPos(G,s,c*m);LF_B[0]=Math.min(LF_B[0],q.x);LF_B[1]=Math.min(LF_B[1],q.z);LF_B[2]=Math.max(LF_B[2],q.x);LF_B[3]=Math.max(LF_B[3],q.z);}}
  for(const k of G.k){const x=G.p[k*4],z=G.p[k*4+1],m=W*LF.old.to[0]+40;LF_B[0]=Math.min(LF_B[0],x-m);LF_B[1]=Math.min(LF_B[1],z-m);LF_B[2]=Math.max(LF_B[2],x+m);LF_B[3]=Math.max(LF_B[3],z+m);}
  NL_OFF=was;return G;}
// all of them, the first time any ground is asked (region.js nlChoose, before the deltas, for one of these makes one)
function lfAll(){if(!LF.on||LF_C)return;LF_C=[];LF_Q.clear();LF_L.i=NaN;LF_B=[1e9,1e9,-1e9,-1e9];for(const F of LF.falls){F.g=null;LF_C.push(lfMake(F));}
  for(const G of LF_C){if(!G.F.sea)continue;const q=lfPos(G,G.end,0),r=v=>Math.round(v*10)/10;NL_C.push({id:'falls',fall:G.F.id,x:r(q.x),z:r(q.z),nx:Math.round(q.dx*1e4)/1e4,nz:Math.round(q.dz*1e4)/1e4,seed:'lava:fall:'+G.F.id,a:1e6,q:1,on:true,meet:true,into:LF.delta.into,fan:LF.delta.fan,rich:0,f:null,g:null});NL_BF=[q.x-900,q.z-900,q.x+900,q.z+900];}}
// what of them may touch a square of the ground
function lfHere(x,z){const K=LF_L,i=Math.floor(x/LF_SQ),j=Math.floor(z/LF_SQ);if(K.i===i&&K.j===j)return K.L;const key=(i+524288)*1048576+(j+524288);let L=LF_Q.get(key);if(!L){L=LF_0;const cx=(i+0.5)*LF_SQ,cz=(j+0.5)*LF_SQ,m=LF_SQ*0.71+LF.step;for(const G of LF_C){let a=-1,b=-1,n=1e9;const p=G.p,far=k=>Math.hypot(p[k*4]-cx,p[k*4+1]-cz);for(let k=0;k<G.n;k++)if(p[k*4+2]>=-G.F.up-40)n=Math.min(n,far(k));if(n<m+G.F.w*7.4)for(let k=0;k<G.n;k++)if(p[k*4+2]>=-G.F.up-40&&far(k)<=n+LF_SQ*1.5+LF.step*2+LF.near){if(a<0)a=k;b=k;} /* only what of the line may be near some point of the square */if(a>=0){if(L===LF_0)L=[];L.push([G,Math.max(0,a-1),Math.min(G.n-2,b)]);}}if(LF_Q.size>8192)LF_Q.clear();LF_Q.set(key,L);}K.i=i;K.j=j;K.L=L;return L;}
// where a point of the ground at a height is along a fall: LF_S.s, .v, and .i the length of its line it is beside. On the inner side of a bend other lengths of the line are near too: LF_N has them all, LF_S.n of them, the nearest the .o-th; the lava there is the highest of theirs, or its surface breaks along the middle of the bend
const LF_S={s:0,v:0,i:0,n:0,o:0},LF_N=new Float64Array(5*24); // LF_N: the near places of the line, in its order: how far, s, side, the length it is on, and how far off the line got since the one before, which then becomes how much a place of its own it is (0 where it runs together with the nearest)
function lfOn(G,a,b,x,z,h){const p=G.p;let n=0,was=1e12,top=0,fall=false,cd=0,cs=0,cv=0,ck=a;const N=LF_N,put=()=>{if(n<24){N[n*5]=Math.sqrt(cd);N[n*5+1]=cs;N[n*5+2]=cv;N[n*5+3]=ck;N[n*5+4]=Math.sqrt(top);n++;}top=0;fall=false;};
  for(let k=a;k<=b;k++){const ax=p[k*4],az=p[k*4+1],ux=p[k*4+4]-ax,uz=p[k*4+5]-az,t=clamp(((x-ax)*ux+(z-az)*uz)/(ux*ux+uz*uz),0,1),dx=x-ax-ux*t,dz=z-az-uz*t,d=dx*dx+dz*dz;if(d<was){fall=true;cd=d;cs=lerp(p[k*4+2],p[k*4+6],t);cv=(ux*dz-uz*dx)>0?1:-1;ck=k;}else{if(fall&&d>was)put();top=Math.max(top,d);}was=d;}if(fall)put();
  let o=0;for(let k=1;k<n;k++)if(N[k*5]<N[o*5])o=k;const m=N[o*5],v=N[o*5+2],i=N[o*5+3];let s=N[o*5+1];LF_S.n=n;LF_S.o=o;
  if(n>1){const own=(k,g)=>{const u=N[k*5+1],q=N[k*5];return (h>G.top-9?(s<0?smooth(0,-25,u):0):s>G.foot+60?smooth(G.foot+60,G.foot+90,u):0)*smooth(0,5,g-q)*smooth(LF.near,LF.near*0.6,q-m);};let g=0;for(let k=o+1;k<n;k++){g=Math.max(g,N[k*5+4]);N[k*5+4]=own(k,g);}g=N[o*5+4];for(let k=o-1;k>=0;k--){const t=N[k*5+4];N[k*5+4]=own(k,g);g=Math.max(g,t);}}
  if(s>-LF.back&&s<G.foot+60){if(h>G.top-9)s=Math.min(s,0);else if(h>G.top-26)s=lerp(Math.min(s,0),lfDown(G,h),smooth(G.top-9,G.top-26,h)); /* over the brink from the one to the other, with no step */ else s=lerp(s,lfDown(G,h),smooth(G.low+4,G.low+22,h));}LF_S.s=s;LF_S.v=v*m;LF_S.i=i;}
// the old wall about the falls (chunks.js terrainColor): how much of a cliff's grey is under rust and moss here; LF_OLD its colour
const LF_OLD=[0,0,0];
function lfOld(x,z,h){if(LF_C===null||NL_OFF!==0||x<LF_B[0]||x>LF_B[2]||z<LF_B[1]||z>LF_B[3])return 0;const K=LF.old;let o=0,m=0;for(const [G,a,b] of lfHere(x,z)){lfOn(G,a,b,x,z,h);const S=LF_S.s,V=LF_S.v,W=G.F.w,q=Math.abs(V)/W;if(S<-60||S>G.foot+140||q>K.to[1])continue;
    // the wall is old flows, one on another. Water comes out along the top of one and stains it on its way down, so every ledge has streaks of its own, broad under its brow and thinning; near the fall nearly all of it is stained, farther off less and paler
    const y=(h+44*vnoise(V/230+G.e,3.3))/K.led,l=Math.floor(y),f=y-l,g=smooth(K.to[0],K.to[1],q),big=vnoise(V/410+G.e*2,h/300)-0.5,on=k=>0.66*vnoise(V/118+k*7.31+G.e,k*2.7)+0.34*vnoise(V/43+k*3.1,h/75+k),n=lerp(on(l-1),on(l),smooth(0,0.14,f)),t=lerp(0.12,0.62,Math.sqrt(g))-0.3*big+0.2*(1-f)*(0.35+g),w=smooth(t,t+0.2,n)*(1-0.55*g)*(1-smooth(0.8,1,g))*smooth(-60,0,S)*smooth(G.foot+140,G.foot+20,S);
    if(w>o){o=w;m=smooth(0.47,0.64,0.62*vnoise(V/134+l*5.7+3,l*1.9)+0.38*vnoise(V/52+9,h/130)+0.16*smooth(120,420,S)-0.06);}}
  if(o<=0)return 0;for(let i=0;i<3;i++)LF_OLD[i]=lerp(K.rust[i],K.moss[i],m);return o*K.k;}
// how light the lava is that lies here, over the arm's: the falls' own, down to its delta, is younger and blacker
function lfDark(x,z){return LF_C!==null&&(x>LF_B[0]&&x<LF_B[2]&&z>LF_B[1]&&z<LF_B[3]||x>NL_BF[0]&&x<NL_BF[2]&&z>NL_BF[1]&&z<NL_BF[3])?LF.dark:1;}
// the lava at a point over the ground h: h the ground with it, n how much of it is lava, k over 0 where there is any
function lfAt(L,x,z,h){const o=LF_O;o.h=h;o.n=o.k=o.m=0;for(const [G,a,b] of L){lfOn(G,a,b,x,z,h);for(let c=0,cn=LF_S.n,co=LF_S.o;c<cn;c++){const own=c===co,cw=own?1:LF_N[c*5+4];if(cw<=0)continue;const s=own?LF_S.s:LF_N[c*5+1],v=own?LF_S.v:LF_N[c*5]*LF_N[c*5+2],i=own?LF_S.i:LF_N[c*5+3],j=5*(vnoise(x/31+7,z/31)-0.5)+2.4*(vnoise(x/9,z/9+5)-0.5),kz=G.kz[i],face=smooth(-60,-10,s)*smooth(G.foot+560,G.foot+130,s);let up=0,d0=-1e9;const on=s<-LF.back?smooth(G.top-22,G.top-9,h):G.F.sea&&s>G.foot+130?smooth(-0.6,2.4,h):1;if(on<=0)continue; /* above the lip it lies on the land, and not down the wall beside it; at the sea it stops at the water, and what went on is the delta */ for(const t of G.t){if(s<t.a||s>t.b+t.T)continue;lfSides(G,t,Math.min(s,t.b));const w=LF_E.w,o2=LF_E.o,e0=t.b-s,end=t.k==='drip'||t.k==='road'&&t.a>0,dd=Math.min(w-Math.abs(v-o2),end?(e0+t.T)*(e0<w?1:9):1e6)+j-face*Math.min(5,w*0.1),d=dd>0?dd*cw:dd;if(end&&e0<w){const q=Math.max(0,w-e0),r=w-Math.hypot(q,v-o2)+j;if(r<=0)continue;}if(d>d0)d0=d;if(d>-24&&t.k==='road'&&t.a>0){o.m=Math.max(o.m,smooth(-24,-19,d));o.k=1;}if(d<=0)continue;const u=Math.min(1,d/(t.T*0.75)),lv=0.3*smooth(Math.min(60,w*0.55),Math.min(22,w*0.2),d),r=t.T*(Math.sqrt(1-(1-u)*(1-u))*(0.8+lv)+0.12*(vnoise(x/23,z/23+t.e)-0.5))*(s<0?lerp(0.45,1,smooth(t.k==='drip'?-20:t.a,0,s)):1);if(r>up)up=r;}
    if(d0<=0)continue;const n=smooth(0,1.6,d0)*on,y=h+on*up*lerp(1,LF.under,face)*lerp(1,kz,smooth(20,130,s));if(y>o.h)o.h=y;if(n>o.n)o.n=n;o.k=1;}}
  for(const [G] of L)if(G.cn){const y=lfConeY(G.cn,x,z);if(y>h){o.k=1;o.n=Math.max(o.n,smooth(0,1.6,y-h));if(y>o.h)o.h=y;}}return o;}
// ---------- the column coast (v11.501, ROCKS.md "Built: the column coast") ----------
// One place, from grass to seabed. The person, 31 Dec 2026, with photographs of Staffa, Ulva, Carsaig and others: "whatever makes the most sense plausibly and believably. After that, we would do something that visually reads well and that grass to seabed sounds cool. Thicker columns work just fine."
// Its cause: a river cut a valley, and cut it on down while the sea stood 120 m lower; the drowned gully off the valley's mouth is the rest of it. A late, thick flow came down, ponded between the walls and filled the gully. So much lava takes decades to cool, and cracks into columns, here as thick as a hut. The river found a way down the flow's south side; the old rock on both sides wore back faster than the fill;
// the sea rose. So the valley's filling stands now as a flat-topped bench that leaves the grass land at (1300, 1340) and walks out over the water, its sides a bank of grass, then a step or two of columns, then columns bare to the sea bed.
// It breaks along its joints, and so in groups: big ones first (`big`: a buttress or a bay each), then steps of a few columns (`step`), then single ones. So a column's top is its groups' and hardly its own, and an outline is made of upright edges as wide as a house.
// All of it is told in a frame of its own: u metres out to sea along `dir` from `at`, v to its left (over 0 the north-east). Every height is a pure rule of its place, made in tiles of 8 × 8 cells when first asked for, so it is the same whoever asks first (test/columns.js). Here is the plan, one list of cells, and the ground under them (ccAt, asked by sample()): the turf on its level top, and elsewhere a plain mass well inside the columns. columns.js draws it and stops bodies at it.
const CC={on:true,places:[{id:'coast',isle:'m168',at:[1775,1560],dir:[0.7350334,0.6780308],
    top:[48.4,-0.010,0.5],   // its level top: m over the sea at u 0, its fall outward, and how much it swells
    rim:[[-60,58],[-14,78],[50,90],[94,82],[118,44],[138,16],[184,16],[204,50],[232,84],[270,88],[318,74],[352,48],[372,-4],[350,-44],[300,-64],[238,-86],[202,-72],[180,-46],[140,-44],[118,-72],[78,-92],[24,-86],[-20,-76],
      [-60,-68],[-155,-84],[-250,-112],[-342,-148],[-425,-171],[-505,-199],[-536,-176],[-505,-135],[-425,-101],[-342,-70],[-250,-25],[-155,21]], // the edge of what is left of it, u v: the head round by the north-east, then the tongue back up the valley and down again
    end:-300,fade:[-400,-545], // inland of `end` no rock shows, it is all ground; over `fade` its top comes down to the land's own
    face:[[80,72],[20,36],[-40,18],[-130,12],[-210,8],[-270,3.5],[-305,0]],bank:0.5, // how much of its side stands bare over the bank, by u; how steep the bank is
    sad:[82,142,178,238,19], // the waist: the crust has gone from it, a dip in the top as deep as this
    corner:[208,40,[27,14.5]], // the north-east corner has fallen, as one, to two great steps: from which u, from which v, how high
    stair:{p:[[288,-44],[338,-104],[402,-158],[468,-206]],w:[38,34,28,15],way:7,h:[[30,50],[17,58],[8.2,60],[5.4,44],[2,30],[-1.5,30]]}, // where it goes down into the sea: its line, half its width; how far to each side of the line its low steps can be climbed; the great steps, how high and how long
    fan:[{u:[-20,106],v:[24,60],m:[-19,0]},{u:[218,336],v:[16,56],m:[18,-3]}],bow:[4,46], // the north-east side, where they bend: from which u to which, from which v in to the wall, and how far along the wall one's foot is from its head; and how far under the line of the upper third it begins, and is done
    cave:{p:[[370,3],[350,2],[332,-4]],w:[[0,4.8],[-20,4],[-42,3.3]],lo:[[0,-10],[-15,-8.6],[-26,-6],[-34,-2.8],[-39,1.6]],hi:[[0,11.5],[-16,9.6],[-30,7.4],[-42,6]],arch:3.6,side:[0.45,5.5]}, // the sea has got in at the water's edge: from its mouth along a line; by how far along (under 0, or the table would run the other way) half its width, the tops of the stumps that are its floor and the ends of those that hang over it; how much lower they hang at its sides; how many of its side stumps stand higher, and by how much
    stacks:[[400,92,14,39],[342,138,11,28],[374,126,6,12],[428,74,5,7]], // what stands off it by itself: u, v, how wide (half), how high
    }],
  p:3.6,jit:0.3,             // from one column's middle to the next, and how far off the lattice one may be, in parts of that
  big:25,step:11,            // how wide a big group and a small one are
  soil:3.6,                  // and of its turf's soil: the valley's own, or the top is another colour than the land it runs out into
  age:4.2,                   // log10 of its years: it came while the sea was low
  deep:-31,foot:[-27.5,0.6], // columns go down so far; what fell from them lies against them so high, and so steep
  ent_:{d:15.5,wave:2.2,out:0.8,lean:1.9,len:30,split:0.34}, // the upper third: how deep it comes down from the top, how far that line wanders; how far it hangs over; how far its columns lean, over what length; how far each is split into two
  ent0:[-62,-36],            // inland of this the bare rock is all upper third, and too low to show two
  sq:6,pad:[1.2,4],          // how far apart the places are at which it is kept how high the columns round there stand, for a body half as wide as the one, or as the other (ccHigh)
  in:[6.5,27],k:20,under:1.7,far:38}; // how far inside the last column the ground stays, near and far off (its points are 18 m apart there), how fast it comes up behind that, and how far under a broken top; and how far inside the edge a column no longer matters
let CC_L=null,CC_OFF=0; // the places; and how the ground is asked: 1 without them, 2 as the far land has it, whose points are 18 m apart, so its ground stays farther inside, 3 as its level top is over all of it, for what the turf on it is
const ccSpan=F=>{const U=[1e9,-1e9],V=[1e9,-1e9];for(const [u,v] of F.rim.concat(F.stair.p,F.stacks)){U[0]=Math.min(U[0],u-60);U[1]=Math.max(U[1],u+60);V[0]=Math.min(V[0],v-60);V[1]=Math.max(V[1],v+60);}const X=[1e9,-1e9],Z=[1e9,-1e9];for(const u of U)for(const v of V){const x=F.at[0]+F.dir[0]*u+F.dir[1]*v,z=F.at[1]+F.dir[1]*u-F.dir[0]*v;X[0]=Math.min(X[0],x);X[1]=Math.max(X[1],x);Z[0]=Math.min(Z[0],z);Z[1]=Math.max(Z[1],z);}return {U:U,V:V,X:X,Z:Z};};
const CC_B=CC.places.map(ccSpan).reduce((b,s)=>[Math.min(b[0],s.X[0]),Math.min(b[1],s.Z[0]),Math.max(b[2],s.X[1]),Math.max(b[3],s.Z[1])],[1e9,1e9,-1e9,-1e9]); // the box they are in, known before any is made
// a number in [0, 1) from two whole numbers and a stream
function ccH(a,b,s){let h=Math.imul(a,0x27d4eb2d)^Math.imul(b,0x165667b1)^Math.imul(s,0x9e3779b1);h=Math.imul(h^(h>>>15),0x85ebca6b);h=Math.imul(h^(h>>>13),0xc2b2ae35);return ((h^(h>>>16))>>>0)/4294967296;}
// how far inside a ring of corners a point is, m; under 0 outside
function ccInside(P,u,v){let d=1e18,c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[j],b=P[i],ex=b[0]-a[0],ey=b[1]-a[1],t=clamp(((u-a[0])*ex+(v-a[1])*ey)/(ex*ex+ey*ey),0,1),x=u-a[0]-ex*t,y=v-a[1]-ey*t;d=Math.min(d,x*x+y*y);if(a[1]>v!==b[1]>v&&u<(b[0]-a[0])*(v-a[1])/(b[1]-a[1])+a[0])c=!c;}return c?Math.sqrt(d):-Math.sqrt(d);}
// the group of so many metres a point is in: a lattice of middles, each off its place, the nearest one's; CC_G its numbers and its middle
const CC_G={i:0,j:0,u:0,v:0};
function ccGroup(w,s,u,v){const i0=Math.round(u/w),j0=Math.round(v/w);let q=1e9;for(let j=j0-1;j<=j0+1;j++)for(let i=i0-1;i<=i0+1;i++){const x=(i+0.8*(ccH(i,j,s)-0.5))*w,y=(j+0.8*(ccH(i,j,s+1)-0.5))*w,d=(x-u)*(x-u)+(y-v)*(y-v);if(d<q){q=d;CC_G.i=i;CC_G.j=j;CC_G.u=x;CC_G.v=y;}}return CC_G;}
const ccTop=(F,u,v)=>{const S=F.sad;return F.top[0]+F.top[1]*u+F.top[2]*2*(vnoise(u/70+3.3,v/70+9.1)-0.5)-(u>S[0]&&u<S[3]?S[4]*smooth(S[0],S[1],u)*(1-smooth(S[2],S[3],u)):0);}; // the flow's own top: level, with low swells in it, and the waist
const ccTab=(P,u)=>{if(u>=P[0][0])return P[0][1];for(let k=1;k<P.length;k++)if(u>=P[k][0])return lerp(P[k][1],P[k-1][1],(u-P[k][0])/(P[k-1][0]-P[k][0]));return P[P.length-1][1];};
// how much of the side is bare over the bank at a place: whole lengths of it are buried and others stand clear
const ccFace=(F,u,v)=>{const f=ccTab(F.face,u);if(u>30)return f;const b=f*clamp(0.15+1.7*vnoise(u/34+7,v/60+2),0.1,1.45);return b*smooth(2.2,4.6,b);}; // and what would stand out by no more than a man's height does not: a row of single teeth in the grass
const ccPush1=(F,u)=>22*lerp(1,0.35,smooth(0,-110,u)); // how far a big group stands forward of the next, m
function ccStair(F,u,v){const P=F.stair.p,W=F.stair.w;let q=1e9,l=0;for(let k=0;k+1<P.length;k++){const x=P[k],z=P[k+1],ex=z[0]-x[0],ey=z[1]-x[1],n=Math.hypot(ex,ey),t=clamp(((u-x[0])*ex+(v-x[1])*ey)/(n*n),0,1),r=Math.hypot(u-x[0]-ex*t,v-x[1]-ey*t);if(r<q){q=r;CC_S[1]=lerp(W[k],W[k+1],t);CC_S[2]=l+n*t;}l+=n;}CC_S[0]=q;return q-CC_S[1];}
const CC_S=[0,1,0]; // how far from the way down a point is, half its width there, how far along it
// a big group's own numbers, the last few kept: its cells ask one after another
const CC_M=new Array(64).fill(null);
function ccBig(F,g){const n=(g.i&7)*8+(g.j&7),B=CC_M[n];if(B&&B.i===g.i&&B.j===g.j&&B.F===F)return B;return CC_M[n]={F:F,i:g.i,j:g.j,u:g.u,v:g.v,a:ccH(g.i,g.j,21),b:ccH(g.i,g.j,22),c:ccH(g.i,g.j,23),e:ccH(g.i,g.j,24),d:ccInside(F.rim,g.u,g.v)};}
// how high a column stands at (u, v), by its causes; -1e3 where there is none. CC_K says which it was: 3 ground and no column, 2 whole, to the flow's top; 1 broken. CC_T the flow's top there
let CC_K=0,CC_T=0;
function ccCol(F,u,v,i,j){CC_K=0;const T=CC_T=ccTop(F,u,v),d0=ccInside(F.rim,u,v);
  if(u<F.end){if(d0>0){CC_K=3;return T;}return -1e3;}if(d0>CC.far){CC_K=2;return T;}
  let h=-1e3,up=false;const inl=smooth(40,-40,u);
  if(d0>-48){const g=ccGroup(CC.big,11,u,v),B=ccBig(F,g),gu=B.u,gv=B.v,a=B.a,b=B.b,c=B.c,e=B.e,gd=B.d,off=(a-0.5)*ccPush1(F,u)*smooth(36,14,gd),d=d0+off,s=ccGroup(CC.step,31,u,v),k1=ccH(s.i,s.j,41),k2=ccH(s.i,s.j,42);
    if(d>0){CC_K=2;h=T; // a big group stands whole, or has broken off as one, to one level; its edge gives way a small group at a time, and then by metres
      const fell=gu>F.corner[0]&&gv>F.corner[1];
      if(fell){CC_K=1;h=F.corner[2][d0+(k1-0.5)*9<21?1:0]+(k2<0.16?-3.4:0);}
      else if(gd<17&&b>0.7){CC_K=1;h=inl>0.5?T-ccFace(F,gu,gv)*(0.3+0.4*c):c<0.5?lerp(T,9,0.36):lerp(T,9,0.7);if(d<9&&k1<0.4)h-=4.5;}
      else if(d<8&&k1<0.2){CC_K=1;h=T-(k2<0.5?4:9)*(1-0.6*inl);}}
    // at its foot some of what broke off still stands, in steps down and outward
    else if(inl<0.5){const w=e<0.45?0:lerp(10,26,c),out=-d;if(out<w){CC_K=1;h=out<w*0.4?(b<0.5?11:6.5):out<w*0.7?1.8:-6;if(k1<0.25)h-=3.5;}else if(out<w+14&&k1<0.5){CC_K=1;h=k2<0.5?-11:-17-out*0.2;}}
    // inland it is the bank a second step comes out of, one level to a group, a small group of it at a time, and no more than 6 m of it bare; none where the side runs out into the turf, or it is loose teeth in the grass
    else if(d0<-9&&d0>-19){const x=s.u,z=s.v,d1=ccInside(F.rim,x,z),Q=ccBig(F,ccGroup(CC.big,11,x,z));if(Q.e<0.5&&Q.u<-50&&x>-140&&d1<-9&&d1>-17){CC_K=1;h=Math.min(ccBank(F,Q.u,Q.v,T,-9)+0.8,ccBank(F,x,z,T,-9)+2)+(k1<0.3?-1.6:0);if(h>ccBank(F,u,v,T,d0)+6){CC_K=0;h=-1e3;}}}}
  // the way down into the sea: great steps, each many columns wide and long, their edges a small group's
  if(ccStair(F,u,v)<CC.step){const way=CC_S[0]<F.stair.way,sl=CC_S[2],D=ccGroup(CC.step,61,u,v);if(ccStair(F,D.u,D.v)<0){const t1=ccH(D.i,D.j,62),t2=ccH(D.i,D.j,63),H=F.stair.h;let m=CC_S[2]+(t1-0.5)*10+(CC_S[0]>CC_S[1]*0.74?26:0),k=0;while(k<H.length-1&&m>H[k][1]){m-=H[k][1];k++;}let e=H[k][0];if(e<7&&t2<0.4)e-=7;else if(t2>0.86)e-=Math.min(2.6,e*0.3);
    if(way){let q=sl,n=0;while(n<H.length-1&&q>H[n][1]){q-=H[n][1];n++;}if(n>1&&n<H.length-1){const r=H[n][0]-H[n+1][0],c=Math.ceil(r/1.1),s=Math.floor((H[n][1]-q)/4.2);up=true;e=s<c-1?H[n+1][0]+(s+1)*r/c:H[n][0];}} // up the middle of the low ones a body can climb: their edges are broken into small rises there
    if(e<T&&(e>h||h<=-999)){h=e;CC_K=1;}}}
  for(const S of F.stacks){const r=Math.hypot(u-S[0],v-S[1])/S[2]*(0.86+0.3*vnoise(u/7+S[0],v/7));if(r<1.5){const s=ccGroup(CC.step*0.8,71,u,v),k1=ccH(s.i,s.j,72),e=r<1?S[3]*(r>0.55&&k1<0.4?0.62:1):k1<0.5?-7-9*(r-1):-1e3;if(e>h){h=e;CC_K=1;}}}
  if(CC_K===1){const one=ccH(i,j,51);if(!up)h-=one<0.05?1.5:one<0.16?0.45:0;if(h<CC.deep+3){CC_K=0;return -1e3;}} // and the single ones: most stand level with the next
  return h;}
// the bank under the bare side: at d m inside the edge (under 0 outside)
const ccBank=(F,u,v,T,d)=>{const o=Math.max(0,-d);return T-ccFace(F,u,v)-F.bank*(Math.sqrt(o*o+36)-6);};
// the tiles of a box made one at a time, before the ground of it is asked for: a tile is about a millisecond, and a row of points can want a dozen
// how far in from the nearest break a point of the level top is: its edge, or the fallen corner, which reaches in under it
const ccIn=(F,u,v,d)=>Math.min(d,Math.hypot(Math.max(0,F.corner[0]-12-u),Math.max(0,F.corner[1]-8-v)));
function* ccWarm(x0,z0,x1,z1){if(!CC.on||x1<CC_B[0]||x0>CC_B[2]||z1<CC_B[1]||z0>CC_B[3])return;if(CC_L===null)ccAll();const m=34;for(const G of CC_L){const F=G.F,w=CC.p*8,d=w*0.866;for(let tj=0;tj<G.nz/8;tj++)for(let ti=0;ti<G.tx;ti++){if(G.t[tj*G.tx+ti])continue;const u=(G.i0+ti*8+4)*CC.p,v=(G.j0+tj*8+4)*CC.p*0.866,x=F.at[0]+F.dir[0]*u+F.dir[1]*v,z=F.at[1]+F.dir[1]*u-F.dir[0]*v;if(x<x0-m||x>x1+m||z<z0-m||z>z1+m||u<F.end-w||ccInside(F.rim,u,v)>CC.far+60)continue;ccTile(G,ti,tj);yield;}}}
function ccAll(){CC_L=[];if(CC.on)for(const F of CC.places){const p=CC.p,q=p*0.866,{U,V}=ccSpan(F),i0=Math.floor(U[0]/p),j0=Math.floor(V[0]/q),nx=Math.ceil((U[1]/p-i0)/8),nz=Math.ceil((V[1]/q-j0)/8);CC_L.push({F:F,U:U,V:V,i0:i0,j0:j0,nx:nx*8,nz:nz*8,tx:nx,t:new Array(nx*nz).fill(null),lay:null,dm:null,rl:null,qx:Math.ceil((U[1]-U[0])/CC.sq)+1,q:new Float32Array(2*(Math.ceil((U[1]-U[0])/CC.sq)+1)*(Math.ceil((V[1]-V[0])/CC.sq)+1)).fill(NaN)});}}
// a tile: 8 × 8 cells, their middles, their tops, the flow's top there and which they are
// a whole column at the brow with fewer than three whole ones round it is a sliver of a big group whose rest has gone: it has gone too, to the highest of the broken ones beside it. By what each of them is by itself, so it is the same whoever asks first
const CC_N=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function ccLone(F,a,b,h){const T=CC_T,p=CC.p,u0=(a+(b&1)*0.5)*p,v0=b*p*0.866;let n=0,m=-1e3;for(const [i,j] of CC_N){const A=a+i,B=b+j;if(j!==0&&Math.abs((A+(B&1)*0.5)*p-u0)>p)continue;const u=(A+(B&1)*0.5+CC.jit*2*(ccH(A,B,1)-0.5))*p,v=B*p*0.866+CC.jit*2*(ccH(A,B,2)-0.5)*p,t=ccCol(F,u,v,A,B);if(CC_K>1)n++;else if(CC_K===1&&t>m)m=t;}
  CC_T=T;CC_K=2;if(n>2||m<-999)return h;CC_K=1;return m;}
// is the column at (u, v) one the sea has cut through: CC_V its stump's top, the end of what hangs over that, how far in it is and how far to the side, in parts of the half width
const CC_V=[0,0,0,0];
function ccCave(F,u,v,i,j){const Q=F.cave;if(!Q||u>Q.p[0][0]+30||u<Q.p[Q.p.length-1][0]-30)return false;let q=1e9,l=0,m=0;for(let k=0;k+1<Q.p.length;k++){const a=Q.p[k],b=Q.p[k+1],ex=b[0]-a[0],ey=b[1]-a[1],n=Math.hypot(ex,ey),t=clamp(((u-a[0])*ex+(v-a[1])*ey)/(n*n),0,1),r=Math.hypot(u-a[0]-ex*t,v-a[1]-ey*t);if(r<q){q=r;m=l+n*t;}l+=n;}
  CC_V[2]=m;const x=CC_V[3]=q/ccTab(Q.w,-m);if(x>=1)return false;const s=ccGroup(6,91,u,v),side=x>0.5&&ccH(s.i,s.j,93)<Q.side[0];CC_V[0]=ccTab(Q.lo,-m)+(side?Q.side[1]*(0.6+0.4*ccH(s.i,s.j,94)):0)+1.1*(ccH(i,j,95)-0.5);CC_V[1]=ccTab(Q.hi,-m)-Q.arch*x*x+2.6*(ccH(i,j,96)-0.5);return true;}
function ccTile(G,ti,tj){const n=tj*G.tx+ti;let t=G.t[n];if(t)return t;t=G.t[n]={cu:new Float64Array(64),cv:new Float64Array(64),top:new Float32Array(64),lv:new Float32Array(64),k:new Uint8Array(64),lo:null,hi:null,P:null};const p=CC.p;for(let e=0;e<64;e++){const a=ti*8+(e&7)+G.i0,b=tj*8+(e>>3)+G.j0,u=(a+(b&1)*0.5+CC.jit*2*(ccH(a,b,1)-0.5))*p,v=b*p*0.866+CC.jit*2*(ccH(a,b,2)-0.5)*p;t.cu[e]=u;t.cv[e]=v;let h=ccCol(G.F,u,v,a,b);if(CC_K===2&&ccInside(G.F.rim,u,v)<12)h=ccLone(G.F,a,b,h);t.top[e]=h;t.lv[e]=CC_T;const k=t.k[e]=CC_K;if((k===1||k===2)&&ccCave(G.F,u,v,a,b)&&h>CC_V[1]+3){if(!t.lo){t.lo=new Float32Array(64);t.hi=new Float32Array(64);}t.lo[e]=CC_V[0];t.hi[e]=CC_V[1];}}return t;}
const ccHole=(t,e)=>t.lo!==null&&t.hi[e]>t.lo[e]; // the sea has cut through this one: it is a stump to t.lo and hangs from its top down to t.hi
// the cell a point is in: CC_A its tile and its number there, and its number in the place; null off the lattice
const CC_A={t:null,e:0,n:0};
function ccCell(G,u,v){const p=CC.p,q=p*0.866,b=Math.round(v/q);let d=1e9;CC_A.t=null;for(let j=b-1;j<=b+1;j++){const a=Math.round(u/p-(j&1)*0.5);for(let i=a-1;i<=a+1;i++){const x=i-G.i0,z=j-G.j0;if(x<0||z<0||x>=G.nx||z>=G.nz)continue;const t=ccTile(G,x>>3,z>>3),n=(z&7)*8+(x&7),e=(t.cu[n]-u)*(t.cu[n]-u)+(t.cv[n]-v)*(t.cv[n]-v);if(e<d){d=e;CC_A.t=t;CC_A.e=n;CC_A.n=z*G.nx+x;}}}return CC_A.t;}
// how the upper third bends: what is moved at (u, v), a share q of the way up it (0 its foot, 1 the top): out over the edge, and along it this way or that, most half way up. CC_O the answer
const CC_O=[0,0];
function ccBend(F,u,v,q){const E=CC.ent_,e=2,d=ccInside(F.rim,u,v);let x=ccInside(F.rim,u+e,v)-d,y=ccInside(F.rim,u,v+e)-d;const l=Math.hypot(x,y)||1;x/=l;y/=l;const s=E.lean*2*(vnoise(u/E.len+11,v/E.len+4)-0.5)*4*q*(1-q)*1.6;const w=smooth(CC.ent0[0],CC.ent0[1],u);const o=E.out*smooth(0,0.4,q)*(1-smooth(5,12,d));CC_O[0]=u-(x*o+y*s)*w;CC_O[1]=v-(y*o-x*s)*w;return CC_O;}
// The river found the cooling flow again where the waist is, and ran over it, and the cold went into the rock from there to both sides: so on the north-east the thick columns turn away from the waist as they go down (F.fan), a fan as wide as the bay and both its shoulders. CC_D how far along a point at (u, v, y) has gone; false where none do
const CC_D=[0,0],CC_BOW=7; // straight between one height and the next that many m over it, so that a face with a corner between them still lies along the next one's
function ccFan(F,u,v,y){if(v<16||u>340)return false;for(const A of F.fan){if(u<=A.u[0]||u>=A.u[1]||v<=A.v[0])continue;const t=(u-A.u[0])/(A.u[1]-A.u[0]),e=ccEnt(F,u,v,ccTop(F,u,v)),k=Math.floor(y/CC_BOW),s=Math.sin(Math.PI*t),w=s*s*smooth(A.v[0],A.v[1],v)*lerp(smooth(F.bow[0],F.bow[1],e-k*CC_BOW),smooth(F.bow[0],F.bow[1],e-(k+1)*CC_BOW),y/CC_BOW-k);if(w<=0)return false;CC_D[0]=A.m[0]*w;CC_D[1]=A.m[1]*w;return true;}return false;}
// no point near (u, v) has gone farther than this, m
function ccFanBy(F,u,v){let m=0;for(const A of F.fan){if(u<A.u[0]-20||u>A.u[1]+20||v<A.v[0]-4)continue;const c=(A.u[0]+A.u[1])/2,q=u<c?Math.min(c,u+14):Math.max(c,u-14),s=Math.sin(Math.PI*clamp((q-A.u[0])/(A.u[1]-A.u[0]),0,1));m=Math.max(m,Math.abs(A.m[0])*s*s*smooth(A.v[0]-4,A.v[1]-4,v));}return m;}
// where what is at (u, v, y) would be if its column stood upright: CC_O
function ccUp(F,u,v,y){let a=u,b=v;if(v>12&&ccFanBy(F,u,v)>0)for(let k=0;k<12;k++){if(!ccFan(F,a,b,y)){if(k===0)break;CC_D[0]=CC_D[1]=0;}const x=u-CC_D[0],z=v-CC_D[1],e=Math.abs(x-a)+Math.abs(z-b);a=x;b=z;if(e<0.02)break;}
  const T=ccTop(F,a,b),e=ccEnt(F,a,b,T);if(y>e&&y<T+2){const q=clamp((y-e)/(T-e),0,1),a0=a,b0=b;for(let k=0;k<3;k++){ccBend(F,a,b,q);a+=a0-CC_O[0];b+=b0-CC_O[1];}}CC_O[0]=a;CC_O[1]=b;return CC_O;}
const ccEnt=(F,u,v,T)=>u<CC.ent0[0]?1e3:T-CC.ent_.d+CC.ent_.wave*2*(vnoise(u/52+1,v/52+6)-0.5); // the line under it
const ccIn2=(x,z)=>CC.on&&x>CC_B[0]&&x<CC_B[2]&&z>CC_B[1]&&z<CC_B[3];
// how much of the wood may stand at (x, z) (world.js woodAt, so near and far alike): none at the rim, where the wind has it, nor right under the wall
function ccWood(x,z){if(!ccIn2(x,z))return 1;if(CC_L===null)ccAll();for(const G of CC_L){const F=G.F,X=x-F.at[0],Z=z-F.at[1],u=X*F.dir[0]+Z*F.dir[1],v=X*F.dir[1]-Z*F.dir[0];if(u<F.end||u>G.U[1]||v<G.V[0]||v>G.V[1])continue;const d=ccInside(F.rim,u,v);return d>0?smooth(13,24,d):smooth(6,16,-d);}return 1;}
// the ground at (x, z), h without the columns: the turf on whole ones, a mass kept behind the faces and under the broken tops, the bank and what fell to the foot. The horizon's points are too far apart to have any of it (CC_OFF 1): out there columns.js's own skin is what is seen
function ccAt(x,z,h){if(CC_L===null)ccAll();for(const G of CC_L){const F=G.F,X=x-F.at[0],Z=z-F.at[1],u=X*F.dir[0]+Z*F.dir[1],v=X*F.dir[1]-Z*F.dir[0];if(u<G.U[0]||u>G.U[1]||v<G.V[0]||v>G.V[1])continue;
    const d=ccInside(F.rim,u,v),T=ccTop(F,u,v);if(CC_OFF===3)return d>-30&&u>F.end-20?Math.max(h,T):h;let y=-1e3;
    if(u<F.end){const w=smooth(F.end,F.end-60,u);y=ccBank(F,u,v,T,d+w*14*(vnoise(u/46+3,v/46)-0.5)+w*2);}
    else{const di=ccIn(F,u,v,d),top=T-0.3+0.75*smooth(F.end+34,F.end+10,u);if(di>CC.far+(CC_OFF===2?32:12))y=top;else if(ccCell(G,u,v)&&CC_A.t.k[CC_A.e]){ // under the turf that lies on the columns, and over it where that ends inland; and the lowest of what the columns round it allow
        const r0=CC.in[CC_OFF===2?1:0]+(v>12?ccFanBy(F,u,v):0),R=r0+(T-CC.deep)/CC.k,p=CC.p,q=p*0.866;y=top;const j0=Math.max(0,Math.ceil((v-R)/q-0.35)-G.j0),j1=Math.min(G.nz-1,Math.floor((v+R)/q+0.35)-G.j0),i0=Math.max(0,Math.ceil((u-R)/p-0.8)-G.i0),i1=Math.min(G.nx-1,Math.floor((u+R)/p+0.3)-G.i0);
        for(let tj=j0>>3;tj<=j1>>3;tj++)for(let ti=i0>>3;ti<=i1>>3;ti++){const t=ccTile(G,ti,tj),a0=Math.max(i0,ti*8)&7,a1=Math.min(i1,ti*8+7)&7,b1=Math.min(j1,tj*8+7)&7;for(let b=Math.max(j0,tj*8)&7;b<=b1;b++)for(let e=b*8+a0;e<=b*8+a1;e++){const k=t.k[e],w=t.lo!==null&&t.hi[e]>t.lo[e];if(k>1&&!w)continue;const c=w?t.lo[e]-CC.under:k?t.top[e]-CC.under:-1e3;if(c>=y)continue;const m=Math.sqrt((t.cu[e]-u)*(t.cu[e]-u)+(t.cv[e]-v)*(t.cv[e]-v));if(m<R)y=Math.min(y,c+CC.k*Math.max(0,m-r0));}}}
      if(u<60)y=Math.max(y,ccBank(F,u,v,T,d));}
    if(u>-60){let o=-d-8;if(u>200){o=Math.min(o,ccStair(F,u,v)-4);for(const S of F.stacks)o=Math.min(o,Math.hypot(u-S[0],v-S[1])-S[2]);}
      if(o<60){const n=0.7+0.6*vnoise(x/17,z/17),a=o<14?(h>0?3.2*smooth(0,5,h):1.4*smooth(-1,-6,h))*n*smooth(9*n,-2,o)*smooth(-60,-10,u):0;h=Math.max(d>6?h:h+a,CC.foot[0]-CC.foot[1]*Math.max(0,o-3)*(0.8+0.4*vnoise(x/19,z/19)));}} // what fell from them, first: they stand in it
    if(u<60){if(y>h-3){const f=1-smooth(F.fade[0],F.fade[1],u);h=smax(h,y>h?h+(y-h)*f:y,3*f+1e-4);}}else if(y>h)h=y; // it runs out into the land's own ground with no edge at all
  }
  return h;}
// The highest top a body as wide as `pad` could meet at (u, v), by squares of CC.sq, each kept once asked: most that swim near the coast are far enough from every column, or over them, to be let go by this alone
function ccHigh(G,u,v,pad){if(pad>CC.pad[1])return 1e9;const s=CC.sq,i=Math.floor((u-G.U[0])/s),j=Math.floor((v-G.V[0])/s),n=2*(j*G.qx+i),h=G.q[n+(pad>CC.pad[0]?1:0)];if(h===h)return h;
  const F=G.F,mu=G.U[0]+(i+0.5)*s,mv=G.V[0]+(j+0.5)*s,p=CC.p,q=p*0.866,r=s*0.71+p*0.75+2.6+Math.max(ccFanBy(F,mu-s/2,mv+s/2),ccFanBy(F,mu+s/2,mv+s/2)),R=r+CC.pad[1],r0=r+CC.pad[0];let a=-1e3,b=-1e3;
  for(let z=Math.max(0,Math.floor((mv-R)/q)-G.j0-1),z1=Math.min(G.nz-1,Math.ceil((mv+R)/q)-G.j0+1);z<=z1;z++)for(let x=Math.max(0,Math.floor((mu-R)/p)-G.i0-1),x1=Math.min(G.nx-1,Math.ceil((mu+R)/p)-G.i0+1);x<=x1;x++){const t=ccTile(G,x>>3,z>>3),e=(z&7)*8+(x&7),k=t.k[e];if(!k)continue;const d=Math.hypot(t.cu[e]-mu,t.cv[e]-mv);if(d>R)continue;const y=k===1?t.top[e]:t.lv[e]+1.5;if(y>b)b=y;if(d<=r0&&y>a)a=y;}
  G.q[n]=a;G.q[n+1]=b;return pad>CC.pad[0]?b:a;}
// the top a body can stand on at (x, z): the column's there, -1e3 where there is none; at height y, if that is given, in the cave its stump's
// Where they lean it is asked at a height: from the flow's top, or from y, down to the top of the column that is there, and at that height again
function ccFloor(x,z,y){if(CC_L===null)ccAll();for(const G of CC_L){const F=G.F,X=x-F.at[0],Z=z-F.at[1],u=X*F.dir[0]+Z*F.dir[1],v=X*F.dir[1]-Z*F.dir[0];if(u<F.end||u<G.U[0]||u>G.U[1]||v<G.V[0]||v>G.V[1])continue;
    if(ccHigh(G,u,v,0)<-999)continue;const T=ccTop(F,u,v),E=ccEnt(F,u,v,T),lean=v>12&&ccFanBy(F,u,v)>0;if((y===undefined||y>T-2)&&ccInside(F.rim,u,v)>14&&ccCell(G,u,v)&&CC_A.t.k[CC_A.e]>1)return T+0.12;
    let at=y===undefined?T:Math.min(y,T),was=-1e3,wu=u,wv=v,from=1e3;for(let k=0;k<9;k++){ccUp(F,u,v,at);const t=ccCell(G,CC_O[0],CC_O[1]),e=CC_A.e,h=t===null||!t.k[e]?-1e3:y!==undefined&&ccHole(t,e)&&y<t.hi[e]?t.lo[e]:t.k[e]===1?t.top[e]:T+0.12;if(h<-999){was=h;if(at>E)at=E-0.1;else if(!lean||at<-24)break;else at-=8;continue;}if(was>-999&&h>was){if(h<from)was=h;else ccCell(G,wu,wv);break;}was=was<-999&&k&&h>at&&at<E-1?at:h;wu=CC_O[0];wv=CC_O[1];if(h>=at-0.05)break;from=at;at=h;} // from under it a leaning one's side is met, and not its top
    return was;}return -1e3;}
// ---------- a live volcano's heat in the sea (v11.NNN; ROCKS.md "Built: the hot springs") ----------
// The person, 1 Jan 2027, of underwater vents: "hot springs make the most sense I agree for visibility". The field `heat` (FI.heat), 0 from v11.280 until something in the world made it, is made here, by rule. Hot water comes up in the sea where three things meet:
// magma near, which a building volcano has under its middle (near: m from it, e-folding as a square); a way up, which is the crack its last eruption came by, down a rift arm (the lava that ran out there tells how long ago: fresh, log10 of the years, whole under the second, none past the first);
// and sea water over it, no deeper than lets the gas come out of it (deep). One place has all three today, the south-west arm of m171, whose lava is some 25 years old at the shore: the big island's arms are as fresh and 24 km from its magma, m165's last flow is 160 years old.
// From there: cracks side by side, each turned a little from the arm as the ground over a dike breaks (en echelon), the arm's own the longest (main), the rest shorter and off along the shore to either side (side: how far along, how long, how much turned, how hot); and on them the mouths, a few metres to twenty apart (gap), hottest at a crack's middle and nothing at its ends. great: how many
// of the mouths send a column to the surface that is seen from far off, how far apart they are at the least, and how hot each is; the rest no hotter than `small`
// The field is the most of: the mouths (r m across, by their heat), the cracks between them (w m, k), and the warm ground (ring m, its k), all of them ragged by a noise (rag: how much, its frequency). What reads it: VTR, below
const VT={on:true,near:3000,fresh:[2.1,1.5],deep:[-4,-30],main:[8,120],side:[[-76,62,0.2,0.8],[-36,44,-0.16,0.7],[47,66,0.24,0.85],[88,40,-0.1,0.55]],gap:[8,19],great:{n:3,far:48,k:[1,0.9,0.82],deep:[-7,-21]},small:0.62,r:[2.6,3.2],w:5.5,k:0.46,ring:19,rk:0.19,rag:[0.5,0.11],mound:[0.55,3.3],dome:0.5};
/** @type {any[]} */let VT_L=[];let VT_B=[1e9,1e9,-1e9,-1e9]; // the springs, and the box they are all in
// one volcano's: where a rift arm goes into the sea over its last lava, or null
function vtArm(R,ra){const P={x:0,z:0},Q={x:0,z:0},L=R.land,F=new Float32Array(NF);let a=ra;for(let i=0;i<40;i++)a=ra-0.32*anT(R.an,0,a);let s=0;for(let r=L.r*0.5;r<L.r*1.9;r+=4){rgAt(R,r,a,P);if(sampleH(P.x,P.z)<VT.deep[0]){s=r;break;}}if(!s)return null;
  const hot=Math.exp(-((P.x-R.x)**2+(P.z-R.z)**2)/(VT.near*VT.near))*smooth(VT.fresh[0],VT.fresh[1],sample(P.x,P.z,F).f[FI.age]);if(hot<0.3)return null;rgAt(R,s+80,a,Q);const l=Math.hypot(Q.x-P.x,Q.z-P.z),e=30,gx=sampleH(P.x+e,P.z)-sampleH(P.x-e,P.z),gz=sampleH(P.x,P.z+e)-sampleH(P.x,P.z-e),g=Math.hypot(gx,gz)||1;
  return {x:Math.round(P.x),z:Math.round(P.z),dx:(Q.x-P.x)/l,dz:(Q.z-P.z)/l,nx:-gx/g,nz:-gz/g,hot:hot};}
function vtMake(R,A){const h=mulberry(WB.hashString('spring:'+R.id)),j=m=>m*(h()+h()-1),tx=-A.nz,tz=A.nx,C=[],V=[],deep=(x,z)=>{const y=sampleH(x,z);return y<VT.deep[0]&&y>VT.deep[1];};
  const line=(x,z,dx,dz,L,k)=>{let i=0,n=0;const st=4;while(i*st<L&&!deep(x+dx*i*st,z+dz*i*st))i++;while((i+n)*st<L&&deep(x+dx*(i+n)*st,z+dz*(i+n)*st))n++;if(n*st<18)return;const x0=x+dx*i*st,z0=z+dz*i*st,l=n*st;C.push([x0,z0,dx,dz,l,k]);
    let s=3+4*h();while(s<l){const u=s/l,w=j(1.6),q=k*Math.pow(Math.max(0,4*u*(1-u)),0.6)*(0.45+0.75*h());V.push({x:x0+dx*s-dz*w,z:z0+dz*s+dx*w,k:q,great:false});s+=lerp(VT.gap[0],VT.gap[1],h());}};
  line(A.x+A.dx*VT.main[0],A.z+A.dz*VT.main[0],A.dx,A.dz,VT.main[1],1);for(const q of VT.side){const a=q[2],c=Math.cos(a),s=Math.sin(a),o=q[0]+j(7);let x=A.x+tx*o-A.nx*40,z=A.z+tz*o-A.nz*40;for(let i=0;i<60&&sampleH(x,z)>-6.5;i++){x+=A.nx*2;z+=A.nz*2;}line(x,z,A.dx*c-A.dz*s,A.dz*c+A.dx*s,q[1],q[3]);}
  const G=VT.great,O=V.slice().sort((a,b)=>b.k-a.k),T=[];for(const v of O){if(T.length>=G.n)break;const y=sampleH(v.x,v.z);if(y>G.deep[0]||y<G.deep[1]||T.some(q=>Math.hypot(q.x-v.x,q.z-v.z)<G.far))continue;v.great=true;v.k=G.k[T.length];T.push(v);}for(const v of V)if(!v.great)v.k=Math.min(VT.small,v.k*0.8);
  const m=VT.ring*2.4,B=[1e9,1e9,-1e9,-1e9];for(const c of C)for(const u of [0,c[4]]){const x=c[0]+c[2]*u,z=c[1]+c[3]*u;B[0]=Math.min(B[0],x-m);B[1]=Math.min(B[1],z-m);B[2]=Math.max(B[2],x+m);B[3]=Math.max(B[3],z+m);}
  const S={id:R.id,x:0,z:0,nx:A.nx,nz:A.nz,dx:A.dx,dz:A.dz,B:B,c:Float64Array.from(C.flat()),nc:C.length,v:new Float64Array(V.length*4),nv:V.length,V:V};let w=0;V.forEach((v,i)=>{S.v.set([v.x,v.z,v.k*A.hot>1?1:v.k,1/Math.pow(VT.r[0]+VT.r[1]*v.k,2)],i*4);S.x+=v.x*v.k;S.z+=v.z*v.k;w+=v.k;});S.x/=w;S.z/=w;return S;}
// the heat at a point, and how much the crust has built up there (VT_M)
let VT_M=0;
function vtHeat(x,z){VT_M=0;let o=0;for(let q=0;q<VT_L.length;q++){const S=VT_L[q],B=S.B;if(x<B[0]||x>B[2]||z<B[1]||z>B[3])continue;if(S.rust){o=Math.max(o,rvHeat(S,x,z));if(S.G)o=Math.max(o,Math.min(OG.cap,ogHeat(S,x,z)));continue;}const c=S.c,v=S.v,rg=1+VT.rag[0]*2*(fbm(x*VT.rag[1]+17,z*VT.rag[1]+5,2)-0.5),r2=rg*rg,wi=1/(VT.w*VT.w),gi=1/(VT.ring*VT.ring);
    for(let i=0;i<S.nc*6;i+=6){const dx=x-c[i],dz=z-c[i+1],s=dx*c[i+2]+dz*c[i+3],l=c[i+4],e=s<0?-s:s>l?s-l:0,t=dx*c[i+3]-dz*c[i+2]+2.2*Math.sin(s*0.13+i),d2=(t*t+e*e)*r2,u=clamp(s/l,0,1),k=c[i+5]*(0.35+0.65*Math.sqrt(4*u*(1-u)));if(d2*gi>6)continue;o=Math.max(o,k*VT.k*Math.exp(-d2*wi),VT.rk*(0.6+0.4*c[i+5])*Math.exp(-d2*gi));}
    for(let i=0;i<S.nv*4;i+=4){const dx=x-v[i],dz=z-v[i+1],d2=dx*dx+dz*dz,a=d2*r2*v[i+3];if(a<9)o=Math.max(o,Math.min(1,0.25+v[i+2])*Math.exp(-a));const m=d2/(VT.mound[1]*VT.mound[1]*(0.35+v[i+2]));if(m<8)VT_M=Math.max(VT_M,v[i+2]*Math.exp(-m));}}
  if(LU_S&&x>LU_S.B[0]&&x<LU_S.B[2]&&z>LU_S.B[1]&&z<LU_S.B[3])o=Math.max(o,luHeat(x,z));return o<0.004?0:o;}
// ---------- the same crack, deeper: the rust chimneys (v11.NNN; ROCKS.md "Built: the rust chimneys") ----------
// The person, 1 Jan 2027: "Rust chimneys and gardens down sound awesome". One crack, and how deep its water comes out decides what it makes. Above some 30 m the sea is light enough to let the gas out of the water: it boils up, and its sulphur falls as milk (VT, the springs). Under some 60 m the sea's weight holds the gas in
// (8 atmospheres at 75 m), so nothing lifts the water. It seeps, takes in cold sea on its way through the rock and leaves its sulphur there as ore; what is still in it when it comes out is iron, and iron that meets the sea's oxygen rusts, and sets where it meets it: a chimney. It is hot and not boiling (k: the most of the field it has, under the 0.3
// that what lives on sulphur asks for, so nothing of that comes), and so much less heat is enough that the magma under the volcano's middle need not be near: the arm's own young dikes will do (fresh: the lava there under so many years, log10; every live volcano's arms are). Deeper, and older, the same water has less iron and less heat in it, and makes a crust
// and no chimney: the rust gardens, by the same question (vtSeep) at another depth
// y: how deep a group's middle is, m; steep: no group where the ground falls more than so much in a metre, 40 degrees: to there a heap stands, and from 45 on it is a tongue down a wall and its hole a slot; stands: a group's, each [how far along the slope's contour, m, how far down it, m, its tallest mouth's height, m]: one leader, which is what is seen from 40 m, two lower ones within 6 to 10 m of it, and one that fell (a height under 0); turn: the crack's own way, off the way down the slope; w, ck: how wide the warmth along the crack is and how much; r, k: a stand's, its width a share of its height and so much more, m, and its most; run: how much of the way downhill is not counted, for what falls out of the water goes that way; mound: how high the ground rises under a stand, m; ring, rk: the bare ground's; at: the volcanoes that have one yet, and on which arm
const RV={on:true,at:[['m171',0]],y:-74,fresh:2.5,steep:0.84,turn:0.95,stands:[[0,0,4.1],[-5.0,4.6,2.7],[2.6,-5.6,2.3],[0.8,6.4,-2.5]],w:3.2,ck:0.105,r:[0.88,1.05],run:0.62,k:0.28,ring:11,rk:0.1,rag:[0.55,0.16],mound:0.35};
// where a rift arm's crack lies under y m of sea: the place, the way down the slope (nx, nz) and its steepness, and how long ago lava ran there (log10 of the years); null where it never does
function vtSeep(R,ra,y){const P={x:0,z:0},L=R.land,F=new Float32Array(NF);let a=ra,s=0;for(let i=0;i<40;i++)a=ra-0.32*anT(R.an,0,a);const st=Math.max(4,L.r*0.01);for(let r=L.r*0.8;r<L.r*1.5+2500;r+=st){rgAt(R,r,a,P);if(sampleH(P.x,P.z)<y){s=r;break;}}if(!s)return null;
  for(let r=s-st;r<=s;r+=2){rgAt(R,r,a,P);if(sampleH(P.x,P.z)<y)break;}const e=12,gx=(sampleH(P.x+e,P.z)-sampleH(P.x-e,P.z))/(2*e),gz=(sampleH(P.x,P.z+e)-sampleH(P.x,P.z-e))/(2*e),g=Math.hypot(gx,gz)||1;return {x:P.x,z:P.z,nx:-gx/g,nz:-gz/g,sl:g,age:sample(P.x,P.z,F).f[FI.age]};}
// The rust gardens, down the slope from the chimneys (v11.NNN; ROCKS.md "Built: the rust gardens"). The same crack goes on down the flank, and the water that has come so far through the cold rock is only warm and comes out nowhere in particular: it oozes, its iron rusts where it is, and what lives on the iron builds it into a soft crust. In a rift the ground does not tear in one line but in short ones,
// each beginning beside the last (en echelon). The crust is thickest in the tear and in the hollow along it, and hangs down the slope from there in tongues, since what falls out of slow water falls downhill
// at: the groups that have one yet, by volcano and arm; cr: the tears, each from [how far along the contour from the group's middle, m, how far down the slope, m], its length, m, its strength and its turn; k: the most of heat there is in it, by which its own pieces are laid (garden.js), and cap: what of that the rest of the world sees, for the chimneys' mats begin at 0.17 and are not wanted under a crust; up: how far uphill of a tear the crust goes, m; run: how far downhill, at the least and at the most, and how wide a tongue, m; heap: where it has heaped up, each on a tear, so far along it, a share, and how wide, m; steps: where it has crept into a step, each in a heap, so far along the contour and down the slope from its middle, and how wide, shares of the heap's width; step: how far a step reaches down the slope and how high its front is, to its width, over how long the front comes down, m; end: past a tear's end, m; ring: the bare ground's heat and how far below and beside it goes, m;
// dent: how deep the hollow along a tear is, m, and how wide; swell: how much higher the ground is for the crust on it, m, how high its cushions are over the creases between them, m, and how wide, m; fine: the heat from which the ground is asked every 1.1 m
const OG={on:true,at:[['m171',0]],cr:[[-1,11,17,1,0],[-13,12.5,18,0.94,0.1],[5,19.5,12,0.9,-0.12]],heap:[[0,0.28,6.4],[0,0.86,4.2],[1,0.34,5.8],[1,0.88,3.8],[2,0.5,5.2]],steps:[[0,-0.10,-0.02,1.45],[0,0.20,0.82,1.20],[2,0.04,0.34,1.55],[4,0.06,0.30,1.60]],step:[0.30,0.075,1],k:0.2,cap:0.105,up:1.2,run:[2.8,11.5,6.5],end:1.6,ring:[0.076,17,9],dent:[0.45,1.5],swell:[0.10,0.62,3.3],fine:0.085};
function ogMake(S){const C=[],P=[],c0=S.dx*S.nz-S.dz*S.nx,w0=S.dx*S.nx+S.dz*S.nz;let a=1e9,b=1e9,c=-1e9,d=-1e9;OG.cr.forEach((q,i)=>{const t=q[4],cu=c0*Math.cos(t)-w0*Math.sin(t),cw=w0*Math.cos(t)+c0*Math.sin(t),x=S.x+S.nz*q[0]+S.nx*q[1],z=S.z-S.nx*q[0]+S.nz*q[1];C.push({x:x,z:z,cu:cu,cw:cw,l:q[2],k:q[3],i:i});for(const s of [0,q[2]]){const X=x+(S.nz*cu+S.nx*cw)*s,Z=z+(-S.nx*cu+S.nz*cw)*s;a=Math.min(a,X);b=Math.min(b,Z);c=Math.max(c,X);d=Math.max(d,Z);}});
  const h=mulberry(WB.hashString('ochre:'+S.id));OG.heap.forEach((q,i)=>{const e=C[q[0]],s=q[1]*e.l,r=q[2],X=e.x+(S.nz*e.cu+S.nx*e.cw)*s,Z=e.z+(-S.nx*e.cu+S.nz*e.cw)*s,T=OG.steps.filter(v=>v[0]===i).map(v=>{const a=v[1]*r,b=v[2]*r,w=v[3]*r*(0.94+0.12*h()),t=(h()-0.5)*0.4,c=Math.cos(t),s=Math.sin(t);return {x:X+S.nz*a+S.nx*b,z:Z-S.nx*a+S.nz*b,dx:S.nx*c-S.nz*s,dz:S.nz*c+S.nx*s,w:w,l:w*OG.step[0]*(0.92+0.2*h()),t:w*OG.step[1]*(0.9+0.2*h()),k:(h()-0.5)*0.7};});h();P.push({x:X,z:Z,r:r,T:T});});return {C:C,P:P,B:[a-38,b-38,c+38,d+38]};}
// a step of the crust: at so far across it (a, from -1 to 1) how far down the slope its front is, and how high it stands there; and the ground's rise to it at a point, and down its front
const ogFront=(q,a)=>q.l*Math.sqrt(1-Math.pow(Math.abs(a),2.3))*(1+q.k*a*(1-a*a)),ogTall=(q,a)=>q.t*Math.pow(1-a*a,1.3)*(1+q.k*a);
function ogRise(P,x,z){let o=0;for(const q of P.T){const X=x-q.x,Z=z-q.z,a=(X*q.dz-Z*q.dx)*2/q.w;if(a<=-1||a>=1)continue;const u=X*q.dx+Z*q.dz,f=ogFront(q,a);if(u>f||u<-q.l*1.3)continue;o=Math.max(o,ogTall(q,a)*smooth(-q.l*1.3,f-1.15,u)*smooth(f-0.05,f-OG.step[2],u));}return o;}
// the heat of a garden at a point, and the hollow along its tears (VT_M, under 0): each tear by the line of the slope's fall through the point: how far below the tear it is on that line (d), and how far past its end (e); and where it has heaped up, a round of it that hangs downhill
function ogHeat(S,x,z){const G=S.G,B=G.B,rg=OG.ring;if(x<B[0]||x>B[2]||z<B[1]||z>B[3])return 0;let o=0,dn=0,up=0,st=0;for(const c of G.C){const X=x-c.x,Z=z-c.z,w=X*S.nx+Z*S.nz,u=X*S.nz-Z*S.nx,s=u/c.cu,q=clamp(s,0,c.l),e=(s-q)*c.cu,d=w-c.cw*q,r=Math.exp(-(d-4)*(d-4)/(rg[1]*rg[1])-e*e/(rg[2]*rg[2]));if(r<0.03)continue;
    const n=smooth(0.34,0.66,fbm((u+1.1*Math.sin(w*0.33+c.i))/OG.run[2]+9*c.i+3,w*0.012,2)),t=q/c.l,L=d<0?OG.up:lerp(OG.run[0],OG.run[1],n),h=c.k*OG.k*(0.62+0.38*Math.sqrt(4*t*(1-t)))*(0.84+0.16*n)*Math.exp(-Math.pow(Math.abs(d)/L,d<0?2:1.7)-e*e/(OG.end*OG.end));o=Math.max(o,rg[0]*Math.min(1,1.7*r),h);
    const g=(d+0.2)/OG.dent[1],m=g*g+e*e/4;if(m<6)dn=Math.min(dn,-OG.dent[0]*c.k*Math.exp(-m)*(0.5+0.5*Math.sqrt(4*t*(1-t))));}
  if(o>0)for(const p of G.P){const X=x-p.x,Z=z-p.z,w=X*S.nx+Z*S.nz-0.45*p.r,u=X*S.nz-Z*S.nx,f=w>0?0.62:1.15,q=(u*u+w*w*f*f)/(p.r*p.r);if(q<5){const g=Math.exp(-Math.pow(q,1.4)*0.75);o=Math.max(o,OG.k*g);up=Math.max(up,g*(OG.swell[0]+OG.swell[1]*Math.sqrt(Math.min(1,Math.abs(vnoise(u/OG.swell[2]+p.x,w/(OG.swell[2]*1.35)+p.z)-0.5)*3.2+0.01))));if(p.T.length)st=Math.max(st,ogRise(p,x,z));}}
  VT_M+=(dn*(1-0.5*smooth(0,0.3,up))+up+st)/VT.mound[0];return o;}
function ogFine(x,z){if(luNear(x,z))return true;for(const S of VT_L)if(S.G&&ogHeat(S,x,z)>OG.fine)return true;return false;}
// ---------- lava under the sea (v11.NNN; ROCKS.md "Built: lava under the sea") ----------
// The fourth kind of vent, one place. A rift arm is fed by a dike, a wall of melt that stands in the crack under it, and most of what comes up in it never reaches the arm's top: it breaks out of the side, where there is least rock to hold it. So: from where the arm's crack lies under so much sea (vtSeep at y) along the flank to either side,
// no nearer than the other vents reach and no farther than such a dike leans (go), to where the flank falls away steepest (luPlace), if a heap can stand there at all (steep: the least and the most, metres in a metre). There it has piled up its own heap, a tongue of it down the slope (len, wide, m, and how much higher the ground is for it, lift)
// and the sea round it is too warm and too sour for anything to have settled: bare black ground (k, in the field's own scale, under what the springs' sheets and the chimneys' mats begin at; ring: how far, across and down). What it does to the water close by is not the field's, for nothing grows by it: luWarm, read by the water's temperature alone (creatures_ai.js tempAt), hot: the most of it, and how wide
const LU={on:true,at:[['m171',0]],y:-44,go:[110,420],steep:[0.55,0.84],len:24,wide:11,lift:3.3,k:0.1,ring:[25,33],rag:[0.5,0.10],hot:[0.55,7]};
/** @type {any} */let LU_S=null;
function luPlace(R,ra){const A=vtSeep(R,ra,LU.y);if(!A)return null;const e=12,gr=(x,z)=>{const gx=(sampleH(x+e,z)-sampleH(x-e,z))/(2*e),gz=(sampleH(x,z+e)-sampleH(x,z-e))/(2*e),g=Math.hypot(gx,gz)||1e-6;return {nx:-gx/g,nz:-gz/g,sl:g};};let B=null;
  for(const sd of [-1,1]){let x=A.x,z=A.z;let G=gr(x,z);for(let s=12;s<LU.go[1];s+=12){x+=-G.nz*sd*12;z+=G.nx*sd*12;for(let i=0;i<2;i++){G=gr(x,z);const d=clamp((sampleH(x,z)-LU.y)/Math.max(G.sl,0.15),-12,12);x+=G.nx*d;z+=G.nz*d;}if(Math.abs(sampleH(x,z)-LU.y)>3)break;if(s<LU.go[0])continue;
      const lo=gr(x+G.nx*14,z+G.nz*14),m=(G.sl+lo.sl)/2;if(m>LU.steep[1]||m<LU.steep[0]||lo.sl>LU.steep[1]*1.15)continue;if(!B||m>B.sl)B={x:x,z:z,nx:G.nx+lo.nx,nz:G.nz+lo.nz,sl:m};}}
  if(!B)return null;const l=Math.hypot(B.nx,B.nz);B.nx/=l;B.nz/=l;return B;}
function luSite(R,ra,i){const B=luPlace(R,ra);if(!B)return null;const m=LU.len+LU.ring[1]*2.3;return {id:R.id+':'+i,x:B.x,z:B.z,nx:B.nx,nz:B.nz,sl:B.sl,way:-1,B:[B.x-m,B.z-m,B.x+m,B.z+m]};}
// the bare ground round it, and the heap under its pillows (VT_M): a tongue, highest past its middle, its end round and steep
function luHeat(x,z){const S=LU_S,V=LU,X=x-S.x,Z=z-S.z,u=X*S.nz-Z*S.nx,w=X*S.nx+Z*S.nz,a=u/V.ring[0],b=(w-V.len*0.5)/V.ring[1],rg=1+V.rag[0]*2*(fbm(x*V.rag[1]+17,z*V.rag[1]+5,2)-0.5),d=(a*a+b*b)*rg*rg;if(d>7)return 0;const f=clamp(w/V.len,0,1),h=V.wide*(0.55+0.55*Math.sin(Math.PI*clamp(0.15+0.75*f,0,1))),q=u/h;
  if(q*q<1)VT_M+=V.lift/VT.mound[0]*Math.pow(1-q*q,0.8)*smooth(-4,V.len*0.45,w)*smooth(V.len*1.12,V.len*0.72,w);const o=V.k*Math.min(1,1.9*Math.exp(-d*0.8));return o<0.004?0:o;}
// the heat the ground's skins are drawn by (chunks.js: the sheets, the sulphur, the chimneys' mats): none by the lava, where nothing has had the time
function vtSkin(x,z){const o=vtHeat(x,z),S=LU_S;return S&&o<=LU.k&&x>S.B[0]&&x<S.B[2]&&z>S.B[1]&&z<S.B[3]?0:o;}
const luNear=(x,z)=>{const S=LU_S;if(!S)return false;const X=x-S.x,Z=z-S.z,u=X*S.nz-Z*S.nx,w=X*S.nx+Z*S.nz;return Math.abs(u)<LU.wide*1.5&&w>-5&&w<LU.len*1.35;}; // the heap itself: the ground is asked every 1.1 m there, and nothing else lies on it
function luWarm(x,z){const S=LU_S;if(!S)return 0;const X=x-S.x-S.nx*LU.len*0.45,Z=z-S.z-S.nz*LU.len*0.45,d=(X*X+Z*Z)/(LU.hot[1]*LU.hot[1]);return d>7?0:LU.hot[0]*Math.exp(-d);}
function rvMay(A){return !!A&&A.age<RV.fresh&&A.sl<RV.steep;} // whether a group stands at such a place
function rvMake(R,A,i){const h=mulberry(WB.hashString('rust:'+R.id+':'+i)),j=m=>m*(h()+h()-1),c=Math.cos(RV.turn),s=Math.sin(RV.turn),dx=A.nx*c-A.nz*s,dz=A.nz*c+A.nx*s,V=[];let a=1e9,b=-1e9;
  for(const q of RV.stands){const u=q[0]+j(0.4),w=q[1]+j(0.4),ox=A.nz*u+A.nx*w,oz=-A.nx*u+A.nz*w,l=ox*dx+oz*dz,t=Math.abs(q[2]);a=Math.min(a,l);b=Math.max(b,l);V.push({x:A.x+ox,z:A.z+oz,k:RV.k,r:RV.r[0]*t+RV.r[1],t:t,fell:q[2]<0,seed:1+Math.floor(h()*0x7ffffffe)});}
  const m=RV.ring*2.4,x0=A.x+dx*a,z0=A.z+dz*a,x1=A.x+dx*b,z1=A.z+dz*b,S={id:R.id+':'+i,rust:true,x:A.x,z:A.z,nx:A.nx,nz:A.nz,dx:dx,dz:dz,x0:x0,z0:z0,l:b-a,V:V,B:[Math.min(x0,x1)-m,Math.min(z0,z1)-m,Math.max(x0,x1)+m,Math.max(z0,z1)+m]};return S;}
function rvHeat(S,x,z){const rg=1+RV.rag[0]*2*(fbm(x*RV.rag[1]+17,z*RV.rag[1]+5,2)-0.5),r2=rg*rg,dx=x-S.x0,dz=z-S.z0,s=dx*S.dx+dz*S.dz,e=s<0?-s:s>S.l?s-S.l:0,t=dx*S.dz-dz*S.dx,d2=(t*t+e*e)*r2;let o=Math.max(RV.ck*Math.exp(-d2/(RV.w*RV.w)),RV.rk*Math.exp(-d2/(RV.ring*RV.ring)));if(o<0.004)return 0;
  for(const v of S.V){const ax=x-v.x,az=z-v.z,q=ax*ax+az*az,dn=Math.max(0,ax*S.nx+az*S.nz);o=Math.max(o,v.k*Math.exp(-(q-dn*dn*RV.run)*r2/(v.r*v.r)));const m=q/(v.r*v.r*0.4);if(m<8)VT_M=Math.max(VT_M,RV.mound*Math.exp(-m));}return o;}
function vtAll(){VT_L=[];LU_S=null;VT_B=[1e9,1e9,-1e9,-1e9];if(!VT.on)return;const N=[];let U=null;for(const R of ISLANDS){if(R.state!=='shield'||!R.rifts||!R.land)continue;for(const a of R.rifts){const A=vtArm(R,a);if(A)N.push(vtMake(R,A));}}
  if(RV.on)for(const R of ISLANDS){if(R.state!=='shield'||!R.rifts||!R.land)continue;const at=RV.at.find(q=>q[0]===R.id);if(at)R.rifts.forEach((a,i)=>{if(i!==at[1])return;const A=vtSeep(R,a,RV.y);if(!rvMay(A))return;const S=rvMake(R,A,i);if(OG.on&&OG.at.some(q=>q[0]===R.id&&q[1]===i)){S.G=ogMake(S);const B=S.G.B;S.B=[Math.min(S.B[0],B[0]),Math.min(S.B[1],B[1]),Math.max(S.B[2],B[2]),Math.max(S.B[3],B[3])];}N.push(S);});}
  if(LU.on)for(const q of LU.at){const R=ISLANDS.find(r=>r.id===q[0]);if(R&&R.state==='shield'&&R.rifts&&R.land)U=luSite(R,R.rifts[q[1]],q[1]);}
  VT_L=N;LU_S=U;for(const S of U?N.concat([U]):N){VT_B[0]=Math.min(VT_B[0],S.B[0]);VT_B[1]=Math.min(VT_B[1],S.B[1]);VT_B[2]=Math.max(VT_B[2],S.B[2]);VT_B[3]=Math.max(VT_B[3],S.B[3]);}}
// the records: shaped, the buried struck, the rest kept if their foot reaches the world; the floor's grid over the world and every kept record's land.
// v11.106 (GLOBE §10.1 step 4, the world to ±WHALF): in two passes, so the old square's records are v11.102's to the bit — first the members
// that reach the old square (HALF + 2 km, as v11.102–105 built them: the same list, order, rng and noise seeds), then the rest that reach the
// world, by their own rng, their seeds after; the floor's grid is v11.102's lattice grown by whole nodes, so every node it had is the same node
// v11.115 (GLOBE §10.1, the province grown): a third pass, the members that reach the province's rectangle and not v11.106's ±70.5 km
// (WORLD70), by a third rng — 75 more, 122 records with the pins (37 members struck, buried under a neighbour's flank). None reaches ±70.5 km, so
// the ground there is v11.114's to the bit; the floor's grid grows to the province by whole nodes again.
// v11.132: the passes' rngs gone — each record's seed and rifts by its member's id (rgRecord), whatever list or pass it falls in.
function rgBuild(Rg){const K=Rg.K;NL_C=null;NL_K=false;LF_C=null;NL_B=[1e9,1e9,-1e9,-1e9];NL_BF=[1e9,1e9,-1e9,-1e9];NL_Q.clear();NL_L.i=NaN;rgSeaSet(K); /* v11.281: its world's sea for the terraces (rgRecord, rgBench) */const W0=[-HALF-2000,HALF+2000,-HALF-2000,HALF+2000],W=[WORLD70.i0*CELL-HALF-2000,WORLD70.i1*CELL-HALF+2000,WORLD70.j0*CELL-HALF-2000,WORLD70.j1*CELL-HALF+2000],W2=[WX0-2000,WX1+2000,WZ0-2000,WZ1+2000],box=(x,z,r,w)=>x+r>w[0]&&x-r<w[1]&&z+r>w[2]&&z-r<w[3]; // the boxes as rectangles (v11.112; a square's test the same decisions)
  const cand=w=>Rg.M.filter(m=>box(m.x,m.z,m.R*1.6+3000,w)).sort((a,b)=>b.top-a.top),c0=cand(W0),c1=cand(W),c2=cand(W2);
  const ext=(L,w)=>{let x0=w[0]-5000,x1=w[1]+5000,z0=w[2]-5000,z1=w[3]+5000;for(const m of L){const r=Math.max(m.shore,m.ring,m.R)+6000;x0=Math.min(x0,m.x-r);x1=Math.max(x1,m.x+r);z0=Math.min(z0,m.z-r);z1=Math.max(z1,m.z+r);}return [x0,z0,x1,z1];};
  const e0=ext(c0,W0),e1=ext(c2,W2),G=RG_FLG,ox=e0[0]-G,oz=e0[1]-G; // v11.102's origin: its x0 less a node
  rgFloorInit(Rg,ox,oz,Math.ceil(Math.max(0,e0[0]-e1[0])/G),Math.ceil(Math.max(0,e0[1]-e1[1])/G),Math.max(e1[2],e0[2]),Math.max(e1[3],e0[3]));
  const foot=R=>{const f0=rgFloor(R.x,R.z)-BASIN.knee-200;let r=0;while(r<80000&&rgRadial(R,r)>f0)r+=50;return r;};
  const kept=ISLANDS.slice(),out=[],struck=[],later=new Set(c1.filter(m=>!c0.includes(m))),later2=new Set(c2.filter(m=>!c1.includes(m)));
  const pass=(L,w)=>{for(const m of L){const R=rgRecord(m,K,Rg.M),top=R.land?R.land.h:R.rimR!==undefined?R.rimH:R.h0;
    if(m.off>0&&m.lastB>0&&m.zv-m.lastB<20){struck.push({id:m.id,by:m.hostId});continue;} // v11.131: a satellite on land worn to its base is its host's ground now
    if(!R.land&&rgPlatSd(m.x,m.z)>-(R.rimR!==undefined?0.5*R.rimR:0)){struck.push({id:m.id,by:'platform'});continue;} // v11.122: a member the platform grew over (its centre on it, a reef's within half its ring) is buried by it; land stands above it
    // v11.131: a satellite never buries its own host; the burier read in its own frame (an oval's: v11.129 kept the round distance so the list would not move)
    const by=kept.find(B=>!(B.sat&&B.sat.host===m.id)&&rgRadial(B,rgLoc(B,R.x,R.z))>top-20);if(by){struck.push({id:m.id,by:by.id});continue;}
    const f=foot(R);R.reach=Math.round(Math.max(1.2*f,R.fade[1])+500);if(R.rdg){R.rdgR=Math.round(R.rdg.r0+R.rdg.L+1.6*R.rdg.W+500); /* v11.138: its ridges' far end (its reach the island's own: past it sample() asks the ridges alone, world.js rdgNear) */
      let fm=1e9;const P_={};for(const a of R.arm)for(let q=0;q<=12;q++)for(const off of [-1,0,1]){rgAt(R,R.rdg.r0+R.rdg.L*q/12,a+off*0.25*(1-q/14),P_);fm=Math.min(fm,rgFloor(P_.x,P_.z));}R.rdgF=fm-BASIN.hill-2.5*BASIN.knee-200;} /* the deepest floor along and beside its ridges, with 200 to spare */if(!box(R.x,R.z,R.reach,w)){(w===W0?later:later2).add(m);continue;}rgBound(R);R.an=anTables(R.ns);rgSlumps(R,m);rgValleys(R,m);rgCones(R,m);kept.push(R);out.push(R);}};
  pass(c0,W0);const n0=out.length;pass(c1.filter(m=>later.has(m)),W);const n1=out.length;pass(c2.filter(m=>later2.has(m)),W2); // the old square's, then the world's (a member of the first list kept by the world alone is shaped again: v11.132 the same shape)
  rgMargins(kept); // v11.123: one margin per reef, once every record stands
  for(const R of out)if(R.cfan)for(const F of R.cfan)rgFan(F); // v11.283: the collapses' debris on the floor, once every record's reach is found on the floor without it (a reach the larger for it: exact)
  return {recs:out,struck,n0,n1};}
// ---------- the plateau's platform (v11.122; analysis_archipelago §2.3, §6 step 2; the person, 12 Nov 2026: "one carbonate platform") ----------
// The model stepped a reef on every member and none on the plateau they stand on, though the plateau's old end — the head, on a plate 15–25 Myr
// old then, on the swell — stood within 25 m of the sea or above it at 24–30 Ma over some 29,000 km², sinking ~0.05–0.1 mm/yr after: by the
// members' own rule (a reef that takes hold keeps up at that rate) a carbonate platform today, as the Mascarene Plateau's banks are on the
// Réunion track (Saya de Malha 40,808 km²). rgPlatform runs that rule on a grid of the plateau's own surface (RG_PLG): the plateau's level, the
// plate's cooling, the swell and every load's moat (loads growing over their shield's time, refreshed every RG_PL_K.rf Myr between which they
// are interpolated), erosion and the waves' planing while it stands above the sea, the reef taking hold within photic/2 of the sea and keeping
// to it at K.reef by the light, drowned past K.photic — steps of RG_PL_K.dt (the members' 2 kyr resolve the deglaciations' 10 kyr rises; the
// platform's reef stands near a highstand's level when each rise comes, so 20 kyr changes nothing it decides: 0.25 s, not 1.8). The fed rule is not
// applied: it decides which single member the open ocean's water reaches first, and on a platform that is its own up-current margin, behind
// which the platform shelters itself (the rule's own wording: "no other's top able to reach the shallows upstream"). Its load is not counted
// (the members' reef caps are not either). What it keeps: where the reef lives today, its top; around them a signed distance (RG_PL.sd: + inside,
// − outside, metres) that rgPlat reads with a warped margin — the rim at the reef's top (awash, islets, passes), the lagoon behind it to
// RG_PL_K.lag deep over RG_PL_K.lagW (a wide lagoon is a deep one, Purdy & Winterer's karst), outside its slope onto the plateau (v11.142: Earth's
// banks' margins, RG_PL_K.mw … dl; to v11.141 a wall).
// Members whose centre lies on it are buried by it (rgBuild strikes them, by 'platform'), those that stand above it as land keep their land.
// v11.483: a bank of reef rubble, where one piece of a reef's ground stands sheer over the next. Broken coral comes to rest at 25 to 35 degrees and its
// foot runs out flat: k of the fall lies within w m of the brink (for the 6 m it is used for, 24 to 30 degrees with what else falls there), the rest by
// toe m. rgRubble(s): how much of the fall still stands s m out from the brink; rgRubProf(a, d, k): the same as two steps of a record's profile, a fall of
// d m from the radius a; k its stretch (R.sc: an oval's own metres are k to one of the world's across it, 1/k along)
const RG_RUB={w:14,k:0.7,toe:80,at:6};
function rgRubble(s){const B=RG_RUB;return 1-B.k*smooth(0,B.w,s)-(1-B.k)*smooth(B.at,B.toe,s);}
function rgRubProf(a,d,k){const B=RG_RUB;return [[a,a+B.w*k,B.k*d],[a+B.at*k,a+B.toe*k,(1-B.k)*d]];}
const RG_PLG=3000,RG_PL_K={dt:0.02,tf:3,dtf:0.005,rf:0.05,crest:400,lag:50,karst:6,lagW:6000,warp:1500,warp2:300,isl:4000,leeD:REEF_LEE.D,leeF:REEF_LEE.F}; // grid m (3 km: 0.2 s at load, the margin warped finer); Myr, from tf Ma on dtf Myr (v11.126: the 41 and 100 kyr cycles resolved, for the necks' karst and regrowth), Myr; the rim's half-width; the lagoon's depth at lagW in, its roll (±m), and lagW (m); the margin's warps (m); its influence outside (m); v11.127 (analysis_archipelago §8.5 step 2) the margin by its side: a lee crest under the sea by up to leeD m, leeD·(1 − e^(−fetch/leeF)) (Saya de Malha's west flat 50–55 m behind 230 km of bank, its windward east 30–35), the windward wall the atolls' to their bench at −122 m, the lee a prograding slope (v11.142: below, the slopes, mw … dl)
// v11.142 (analysis_archipelago §11.4): the margins' slopes, Earth's banks' (Chagos, the Maldives, Saya de Malha: −330 m 2 km out from the 100 m
// line, −650 at 5, −1,100 at 10 — 8°, not v11.141's 22°). mw: the windward wall past its bench (−122 m) on down; ml: the lee's sand from its crest;
// dw, dl: the drowned flat's (v11.126's plane at 42° to v11.141); q: the slopes' steepness along the margin, e^(±mq[0]) by a noise of the margin's
// foot (mq[1] /m, so it holds down the slope: spurs and embayments, not rings), clamped to mq[2]; reach: how far out the margins are drawn (m),
// eased onto the floor over the last fade m; far: where the slopes leave the grid's distance (8-neighbour: octagons) for the exact one, and the
// margin's warps fade (the reef's jags are not the deep contours'); deep: the drowned flat's floor (m)
Object.assign(RG_PL_K,{nMin:0.5,rub:RG_RUB,mw:{w:60,s:[0.6,0.12,0.06],t:[[60,350],[4000,10000]]},ml:{w:300,s:[0.27,0.05,0.12,0.05],t:[[200,700],[2000,4000],[7000,12000]]},dw:{w:40,s:[0.9,0.12,0.06],t:[[40,250],[3000,9000]]},dl:{w:60,s:[0.5,0.08,0.05],t:[[60,400],[5000,12000]]},mq:[1.5,0.00005,[0.6,1.6]],far:[1500,4000],reach:16000,fade:6000,deep:300,karst2:3,kf2:1/4000,lb:{lf:[0.45,18,32],lw:1500,bf:1/14000,bf2:1/3000,br:0.1,bt:0.55,be:0.05,bd:50,bv:25},shoal:{on:true,b:20,A1:160,f1:1/40000,A2:25,f2:1/9000,cD:30,cf:1/22000,cw:0.08,top:22,k:15}});
function rgPlatform(Rg){const K=Rg.K,M=Rg.M,G=RG_PLG,P=RG_PL_K,A=Math.max(K.plateAge,K.span+1),cool=t=>350*(Math.sqrt(A)-Math.sqrt(A-t));rgSeaSet(K); /* v11.281: its world's sea, whatever was built since */
  // v11.136: the grid anchored at v11.115–135's corner (its world's less 4 km) and grown from it by whole nodes, so a node it had is the same node
  const ax=-79680,az=-105480,x0=ax-G*Math.ceil(Math.max(0,ax-(WX0-4000))/G),z0=az-G*Math.ceil(Math.max(0,az-(WZ0-4000))/G),RA=new Map(),nx=Math.ceil((WX1+4000-x0)/G)+1,nz=Math.ceil((WZ1+4000-z0)/G)+1,N=nx*nz,plat=new Float64Array(N),cand=[];
  const sw2=1/((K.swellW*1000)*(K.swellW*1000)),o={x:0,z:0},TQ=[];for(let t=0;t<=K.span+1e-9;t+=0.25){Rg.track(t,o);TQ.push([o.x,o.z,cool(t)]);} // the swell by the plume's place, computed once a time
  const hiAt=(i,j)=>{const k=j*nx+i,x=x0+i*G,z=z0+j*G;plat[k]=K.plate+(Rg.top-K.plate)*Rg.platW(x,z);const ra=Rg.rlAt?Rg.rlAt(x,z):null,hi=ra&&ra.some(v=>v)?(RA.set(k,ra),Math.max(ra[0],Rg.rlT(ra,0))):0;let mx=-1e9;for(const q of TQ){const dx=x-q[0],dz=z-q[1],b=plat[k]+hi+q[2]+K.swell*Math.exp(-(dx*dx+dz*dz)*sw2);if(b>mx)mx=b;}return mx;};
  const reach=-120-K.photic*0.5,cs=3,near=new Uint8Array(N); // unloaded it stands highest: a node that cannot come within reach so is never stepped. Every 3rd node first, 300 m to spare (the swell and the plateau vary over tens of km), then every node by a coarse one that came within it
  for(let j=0;j<nz;j+=cs)for(let i=0;i<nx;i+=cs)if(hiAt(i,j)>reach-300)for(let jj=Math.max(0,j-cs);jj<=Math.min(nz-1,j+cs);jj++)for(let ii=Math.max(0,i-cs);ii<=Math.min(nx-1,i+cs);ii++)near[jj*nx+ii]=1;
  for(let k=0;k<N;k++)if(near[k]&&hiAt(k%nx,Math.floor(k/nx))>reach)cand.push(k);
  const nc=cand.length,nm=M.length,cx=new Float64Array(nc),cz=new Float64Array(nc),kf=new Float32Array(nc*nm);
  for(let c=0;c<nc;c++){cx[c]=x0+(cand[c]%nx)*G;cz[c]=z0+Math.floor(cand[c]/nx)*G;for(let i=0;i<nm;i++)kf[c*nm+i]=Rg.cf*rgKei(Math.hypot(M[i].x-cx[c],M[i].z-cz[c])/Rg.al);}
  const ord=M.map((m,i)=>i).sort((a,b)=>M[b].age-M[a].age),Ff=new Float64Array(nc),F0=new Float64Array(nc),F1=new Float64Array(nc),S0=new Float64Array(nc),S1=new Float64Array(nc);
  let done=0;const grow=[]; // the loads: whole ones summed once into Ff as they finish, the growing ones added at each refresh
  const flexAt=(t,F)=>{while(done<nm&&M[ord[done]].age>t){grow.push(ord[done]);done++;}
    for(let g=grow.length-1;g>=0;g--){const i=grow[g],m=M[i];if(t<=m.age-m.Ts){for(let c=0;c<nc;c++)Ff[c]+=kf[c*nm+i]*m.V;grow.splice(g,1);}}
    F.set(Ff);for(const i of grow){const m=M[i],w=m.V*Math.min(1,(m.age-t)/m.Ts);for(let c=0;c<nc;c++)F[c]+=kf[c*nm+i]*w;}};
  const swAt=(t,S)=>{Rg.track(t,o);for(let c=0;c<nc;c++){const dx=cx[c]-o.x,dz=cz[c]-o.z;S[c]=K.swell*Math.exp(-(dx*dx+dz*dz)*sw2);}};
  const E=new Float64Array(nc),rt=new Float64Array(nc),lastB=new Float64Array(nc),reef=new Uint8Array(nc),alive=new Uint8Array(nc),pc=new Float64Array(nc),B0=new Float64Array(nc),B1=new Float64Array(nc);let first=true;
  for(let c=0;c<nc;c++)pc[c]=plat[cand[c]];const pk=K.photic*0.5,il=1/K.light,RLK=K.relief,RC=new Array(nc).fill(null),sw=new Uint8Array(nc),gT=new Float64Array(Rg.cen?Rg.cen.length:0); // gT (v11.148): the centres' growth at a step's age, once a step (regionModel's rlG)
  // v11.126: each candidate's relief, and whether it lies on a neck
  for(let c=0;c<nc;c++){const ra=RA.get(cand[c]);if(!ra)continue;RC[c]=ra;if(Rg.rlNeck(ra,cx[c],cz[c]))sw[c]=1;} // regionModel's rlNeck, as the members' necks are
  const TS=[],n1=Math.round((K.span-P.tf)/P.dt),n2=Math.round(P.tf/P.dtf);for(let k=0;k<n1;k++)TS.push(K.span-k*P.dt);for(let k=n2;k>=0;k--)TS.push(k*P.dtf); // the steps' ages
  let tA=K.span;flexAt(tA,F0);swAt(tA,S0);let tB=Math.max(0,tA-P.rf);flexAt(tB,F1);swAt(tB,S1);
  const setB=()=>{for(let c=0;c<nc;c++){B0[c]=S0[c]-F0[c];B1[c]=S1[c]-F1[c]-B0[c];}};setB();
  for(let si=0;si<TS.length;si++){const t=TS[si],dt=si?TS[si-1]-t:P.dt,er=K.erode*dt,pl=K.plane*1000*dt,gr=K.reef*1000*dt,kd=RLK?RLK.diss*1000*dt:0;if(t<tB-1e-9){tA=tB;F0.set(F1);S0.set(S1);tB=Math.max(0,tA-P.rf);flexAt(tB,F1);swAt(tB,S1);setB();}
    const u=tA>tB?(tA-t)/(tA-tB):0,sea=rgSea(t),C=cool(t),lo=sea-pk,dr=sea-K.photic,wb=sea-K.wb,sf=sea+30;if(RLK)Rg.rlG(t,gT);
    for(let c=0;c<nc;c++){const base=pc[c]+(RC[c]?Rg.rlTg(RC[c],gT):0)+C+B0[c]+B1[c]*u,dB=first?0:base-lastB[c];lastB[c]=base;let e=E[c],zv=base-e;
      if(zv>sea)e+=er*(zv-sea);const al=alive[c];let r=rt[c];if(zv>wb&&zv<sf&&!(al&&r>=zv-1))e+=pl;E[c]=e;zv=base-e;
      if(reef[c]){r+=dB;if(r>sea)r-=kd;} // v11.126: a reef top the sea has left dissolves (karst)
      if(!al){if((reef[c]?Math.max(zv,r):zv)>lo){r=Math.min(sea,reef[c]?Math.max(zv,r):zv);reef[c]=1;alive[c]=1;}}
      if(alive[c]){if(r<sea)r+=Math.min(gr*(sw[c]?RLK.swept:1)*Math.exp((r-sea)*il),sea-r);if(r<dr&&zv<dr)alive[c]=0;}rt[c]=r;}
    first=false;}
  // the platform today: the nodes whose reef lives; the signed distance to its margin (a chamfer, both ways), the reef's top carried outward
  const inn=new Uint8Array(N),top=new Float32Array(N),d1=new Float64Array(N),d2=new Float64Array(N),INF=1e12,D=G*Math.SQRT2;let n=0,bb=[1e18,-1e18,1e18,-1e18];
  for(let c=0;c<nc;c++)if(alive[c]&&rt[c]>-K.photic){const k=cand[c];inn[k]=1;top[k]=rt[c];n++;bb=[Math.min(bb[0],cx[c]),Math.max(bb[1],cx[c]),Math.min(bb[2],cz[c]),Math.max(bb[3],cz[c])];}
  if(!n)return null;
  for(let k=0;k<N;k++){d1[k]=inn[k]?INF:0;d2[k]=inn[k]?0:INF;}
  const pass=(d,T,T2)=>{for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i;for(const [di,dj,w] of [[-1,0,G],[0,-1,G],[-1,-1,D],[1,-1,D]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=nx)continue;const q=jj*nx+ii;if(d[q]+w<d[k]){d[k]=d[q]+w;if(T)T[k]=T[q];if(T2)T2[k]=T2[q];}}}
    for(let j=nz-1;j>=0;j--)for(let i=nx-1;i>=0;i--){const k=j*nx+i;for(const [di,dj,w] of [[1,0,G],[0,1,G],[1,1,D],[-1,1,D]]){const ii=i+di,jj=j+dj;if(ii>=nx||jj>=nz||ii<0)continue;const q=jj*nx+ii;if(d[q]+w<d[k]){d[k]=d[q]+w;if(T)T[k]=T[q];if(T2)T2[k]=T2[q];}}}};
  // v11.127 (analysis_archipelago §8.5 step 2): each bank's lagoon by its size — rgLagD of the disc of its area (Purdy & Winterer's: a wider catchment
  // dissolved deeper), carried outward with the top
  const lg=new Float32Array(N),lab=new Int32Array(N).fill(-1);for(let k=0;k<N;k++){if(!inn[k]||lab[k]>=0)continue;const st=[k],mem=[];lab[k]=k;
    while(st.length){const q=st.pop();mem.push(q);const i=q%nx,j=(q-i)/nx;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=nx||jj>=nz)continue;const w=jj*nx+ii;if(inn[w]&&lab[w]<0){lab[w]=k;st.push(w);}}}
    const L=rgLagD(Math.sqrt(mem.length*G*G/Math.PI));for(const q of mem)lg[q]=L;}
  pass(d1,null);pass(d2,top,lg);
  // and every node's fetch: the run of a bank's shallows upwind of it (against WIND_A, the trade swell's way), past at most two nodes of its wall — 0 on a
  // windward margin, the bank's breadth on a leeward one
  const fe=new Float32Array(N),wa=typeof WIND_A==='number'?WIND_A:3.49,ux=-Math.cos(wa),uz=-Math.sin(wa);
  for(let k=0;k<N;k++){const i=k%nx,j=(k-i)/nx;let run=0,skip=0,inR=false;for(let s=1;s<=300;s++){const ii=Math.round(i+ux*s),jj=Math.round(j+uz*s);if(ii<0||jj<0||ii>=nx||jj>=nz)break;if(inn[jj*nx+ii]){inR=true;run++;}else if(inR||++skip>2)break;}fe[k]=run*G;}
  const sd=new Float32Array(N);for(let k=0;k<N;k++)sd[k]=inn[k]?d1[k]-G/2:-(d2[k]-G/2);
  // v11.126: the drowned carbonate — every node a reef held that lives no more — its margin and its top today (sd2, top2), so a drowned neck is a flat under
  // the light between its banks' walls, walled itself where it meets the plateau; null when nothing drowned (as to v11.125). (v11.127: the drowned alone —
  // with the living in it, its wall from their top at the sea overrode a lee margin's lower crest and gentler slope)
  let sd2=null,top2=null,nd=0;const dr=c=>reef[c]&&!inn[cand[c]]&&rt[c]>-P.deep;for(let c=0;c<nc;c++)if(dr(c))nd++; // v11.142: a reef drowned past deep m is the floor's, under the younger flat's slope (to v11.141 a cliff of 1,200 m where it met the flat)
  if(nd){const cb=new Uint8Array(N);top2=new Float32Array(N);for(let c=0;c<nc;c++)if(dr(c)){const k=cand[c];cb[k]=1;top2[k]=Math.min(0,rt[c]);bb=[Math.min(bb[0],cx[c]),Math.max(bb[1],cx[c]),Math.min(bb[2],cz[c]),Math.max(bb[3],cz[c])];}
    for(let k=0;k<N;k++){d1[k]=cb[k]?INF:0;d2[k]=cb[k]?0:INF;}pass(d1,null);pass(d2,top2);sd2=new Float32Array(N);for(let k=0;k<N;k++)sd2[k]=cb[k]?d1[k]-G/2:-(d2[k]-G/2);}
  // v11.142: each node's margin side (wl: 0 windward, 1 lee), slopes' steepness (mq, rgMq at its foot) and outward normal (nX, nZ), by the distance's gradient there — read
  // bilinearly, so the far slopes are continuous across the grid's cells (the cell's own gradient jumps at its edges)
  const side=S=>{if(!S)return [null,null,null,null];const wl=new Float32Array(N),mq=new Float32Array(N),nX=new Float32Array(N),nZ=new Float32Array(N),cw=Math.cos(wa),sw=Math.sin(wa);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,
      gx=(S[j*nx+Math.min(i+1,nx-1)]-S[j*nx+Math.max(i-1,0)])/((Math.min(i+1,nx-1)-Math.max(i-1,0))*G),gz=(S[Math.min(j+1,nz-1)*nx+i]-S[Math.max(j-1,0)*nx+i])/((Math.min(j+1,nz-1)-Math.max(j-1,0))*G),gl=Math.hypot(gx,gz)||1,ox=-gx/gl,oz=-gz/gl;
      wl[k]=smooth(-0.1,0.5,ox*cw+oz*sw);nX[k]=ox;nZ[k]=oz;const d=Math.min(S[k],0);mq[k]=rgMq(x0+i*G+ox*d,z0+j*G+oz*d);}return [wl,mq,nX,nZ];};
  const [wl,mq,nX,nZ]=side(sd),[wl2,mq2,nX2,nZ2]=side(sd2);
  // v11.142: the exact distance outside (so, so2: as sd, to the nearest node inside less G/2), for the far slopes; only within their reach
  const reachN=(P.reach*1.1+P.warp+P.warp2+2*G)/G,exo=S=>{if(!S)return null;const seeds=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i;if(S[k]<=0)continue;
      if((i>0&&S[k-1]<0)||(i<nx-1&&S[k+1]<0)||(j>0&&S[k-nx]<0)||(j<nz-1&&S[k+nx]<0))seeds.push(i,j);}
    const o=Float32Array.from(S);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i;if(S[k]>0||S[k]<-reachN*G)continue;let m=1e18;for(let q=0;q<seeds.length;q+=2){const di=seeds[q]-i,dj=seeds[q+1]-j,r=di*di+dj*dj;if(r<m)m=r;}o[k]=-(Math.sqrt(m)*G-G/2);}return o;};
  const so=exo(sd),so2=exo(sd2);
  const pad=P.warp+P.warp2+Math.max(P.isl,1.1*P.reach)+G;return rgPlatMake({G,x0,z0,nx,nz,sd,top,lg,fe,sd2,top2,wl,mq,nX,nZ,wl2,mq2,nX2,nZ2,so,so2,n,nd,area:n*G*G/1e6,drowned:nd*G*G/1e6,bb:[bb[0]-pad,bb[1]+pad,bb[2]-pad,bb[3]+pad]});}
// v11.216: the platform made in one place, built or from the world cache (wcache.js wcProduct), so RG_PL has one shape either way; a key rgPlatform adds goes here too
function rgPlatMake(o){const b=o.bb;return {G:o.G,x0:o.x0,z0:o.z0,nx:o.nx,nz:o.nz,sd:o.sd,top:o.top,lg:o.lg,fe:o.fe,sd2:o.sd2,top2:o.top2,wl:o.wl,mq:o.mq,nX:o.nX,nZ:o.nZ,wl2:o.wl2,mq2:o.mq2,nX2:o.nX2,nZ2:o.nZ2,so:o.so,so2:o.so2,n:o.n,nd:o.nd,area:o.area,drowned:o.drowned,bb:[b[0],b[1],b[2],b[3]]};}
// the platform's signed distance at a point, unwarped (rgBuild's burial test); −1e9 off it. carb (v11.126): the carbonate's, living or drowned — the greater of
// the living's and the drowned's (chunks.js chRange)
function rgPlatSd(x,z,carb){const P=RG_PL;if(!P||x<P.bb[0]||x>P.bb[1]||z<P.bb[2]||z>P.bb[3])return -1e9;const u=(x-P.x0)/P.G,v=(z-P.z0)/P.G,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=P.nx-1||j>=P.nz-1)return -1e9;
  const tu=u-i,tv=v-j,k=j*P.nx+i,at=S=>(S[k]*(1-tu)+S[k+1]*tu)*(1-tv)+(S[k+P.nx]*(1-tu)+S[k+P.nx+1]*tu)*tv;return carb&&P.sd2?Math.max(at(P.sd),at(P.sd2)):at(P.sd);}
// v11.142: the margins' steepness at a margin's foot (fx, fz) (rgPlatform's nodes'), and the drowned flat's fall d m past its edge by its side wl
function rgMq(fx,fz){const Q=RG_PL_K.mq;return clamp(Math.exp(Q[0]*(fbm(fx*Q[1]+17.3,fz*Q[1]+5.9,2)-0.5)*2),Q[2][0],Q[2][1]);}
// v11.145 (analysis_archipelago §11.7; the third blind sheet's tell, "the uniformity"): the drowned flat's relief — a drowned bank sinks unevenly
// (parts drowned at different times, the lowstands' karst, channels cut across it): Saya de Malha's spans 20 to 140 m where ours was 53% in one
// 20 m band. Swells and basins A1 m over 1/f1, A2 m over 1/f2, and channels cD m deep along a noise's middle contour (1/cf, half-width cw of its
// range), the whole b m deeper (Saya de Malha's spread is to the deep side); the flat never above −top m (a smooth min over k). And the living
// lagoons' floors roll more: karst ±32 m (20 to v11.144) and karst2 ±8 m over 1/kf2
function rgShoal(t2,x,z){const S=RG_PL_K.shoal;if(!S.on)return t2;let r=-S.b+S.A1*(fbm(x*S.f1+5.7,z*S.f1+9.1,3)-0.5)*2+S.A2*(fbm(x*S.f2+2.3,z*S.f2+4.9,2)-0.5)*2;
  const c=Math.abs(fbm(x*S.cf+17.9,z*S.cf+3.3,2)-0.5)/S.cw;if(c<1)r-=S.cD*(1-c)*(1-c);return -smax(-(t2+r),S.top,S.k);}
// v11.146 (analysis_archipelago §11.8; the fourth blind sheet: Chagos's bank against ours): a living bank's lagoon floor, as Chagos's — a flat
// (lf[0] of the bank's lagoon depth, clamped to lf[1..2] m, rolling ±karst m over 10–15 km and ±karst2 over 1/kf2) reached from the rim's 18 m
// over lw m, and in it basins with crisp, irregular edges (a noise over 1/bf with br of its roll over 1/bf2, past bt over be of its
// range: ~bc of the floor) down to the bank's full depth (lgB, at least bd m under the flat, ±bv): Chagos's tops 70% at 10–30 m and a thin tail
// to 100 m, where ours (to v11.145: a fade from the rim to lgB over lagW) spread evenly from 10 to 70 m
// v11.148 (the performance pass): the same doubles for less — the basins' noises only where the basins can be (bI: past the rim's flat; then
// the basins' depth only inside one, a fifth of the floor), the floor's own roll only past the rim (to v11.147 all five noises at every point)
function rgLagFloor(x,z,sd,W,lgB){const K=RG_PL_K,L=K.lb,fS=smooth(W,W+L.lw,sd);if(!(fS>0))return 18; /* at the rim: lerp(18, fl, 0), no basins */
  const fl=clamp(L.lf[0]*lgB,L.lf[1],L.lf[2])+K.karst*(fbm(x*0.00008+71,z*0.00008+29,3)-0.5)*2+K.karst2*(fbm(x*K.kf2+37,z*K.kf2+83,2)-0.5)*2,bI=smooth(W+L.lw,W+3*L.lw,sd);
  if(!(bI>0))return Math.max(6,lerp(18,fl,fS)); /* the basins' weight 0: their depth × 0 is a zero added to the floor */
  const n=(1-L.br)*fbm(x*L.bf+61.7,z*L.bf+19.3,3)+L.br*fbm(x*L.bf2+7.9,z*L.bf2+41.1,2),bm=smooth(L.bt,L.bt+L.be,n)*bI;if(!(bm>0))return Math.max(6,lerp(18,fl,fS));
  const db=Math.max(L.bd,lgB-fl)+L.bv*(fbm(x*L.bf+3.3,z*L.bf+87.1,2)-0.5)*2;
  return Math.max(6,lerp(18,fl,fS)+db*bm);}
function rgDrown(d,wl){const K=RG_PL_K;return lerp(rgSlope(d,K.dw),rgSlope(d,K.dl),wl);}
// the platform's ground at (x, z), and into o its fields (world.js sample takes them where it is the ground): the lagoon's weight, the rim's
// band and its passes, the margin's outward normal (for the waves' and the current's aspect), its influence, the wall's hard spurs, the smooth
// surface; −1e9 where it is not. The margin is warped at two scales so it is never the grid's

function rgPlat(x,z,o,flo){const P=RG_PL;if(!P||x<P.bb[0]||x>P.bb[1]||z<P.bb[2]||z>P.bb[3])return -1e9;const u=(x-P.x0)/P.G,v=(z-P.z0)/P.G,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=P.nx-1||j>=P.nz-1)return -1e9;
  const K=RG_PL_K,tu=u-i,tv=v-j,k=j*P.nx+i,S=P.sd,T=P.top,nx=P.nx,S2=P.sd2;let sd=(S[k]*(1-tu)+S[k+1]*tu)*(1-tv)+(S[k+nx]*(1-tu)+S[k+nx+1]*tu)*tv,sd2=S2?(S2[k]*(1-tu)+S2[k+1]*tu)*(1-tv)+(S2[k+nx]*(1-tu)+S2[k+nx+1]*tu)*tv:-1e9;
  if(Math.max(sd,sd2)<-(Math.max(K.isl,1.1*K.reach)+K.warp+K.warp2+P.G))return -1e9;
  if(sd<K.lagW+K.warp+K.warp2){const a=(fbm(x*0.0004+311,z*0.0004+97,3)-0.5)*2,b=(fbm(x*0.003+51,z*0.003+13,2)-0.5)*2,f=smooth(-K.far[0],-K.far[1],sd),f2=S2?smooth(-K.far[0],-K.far[1],sd2):0,bi=A=>(A[k]*(1-tu)+A[k+1]*tu)*(1-tv)+(A[k+nx]*(1-tu)+A[k+nx+1]*tu)*tv;if(f>0)sd=lerp(sd,bi(P.so),f);if(f2>0)sd2=lerp(sd2,bi(P.so2),f2);sd+=K.warp*a*(1-0.6*f)+K.warp2*b*(1-f);sd2+=K.warp*a*(1-0.6*f2)+K.warp2*b*(1-f2);} // v11.126: the carbonate's margin warped with the banks' (read only where the banks' is near); v11.142: far out the exact distance, the warps fading
  const bl=A=>(A[k]*(1-tu)+A[k+1]*tu)*(1-tv)+(A[k+nx]*(1-tu)+A[k+nx+1]*tu)*tv,top=bl(T),n1=(fbm(x*0.02+5,z*0.02+3,2)-0.5)*2,lgB=P.lg?bl(P.lg):K.lag,feB=P.fe?bl(P.fe):0;
  // v11.127: the margin by its side. e: how squarely it faces the trade swell (1 windward, −1 lee, by its outward normal); the windward crest at the
  // reef's top, its flat broader (W) and fewer passes; the lee crest under the sea by the bank's shallows upwind (dL, never below the lagoon's floor + 15),
  // its islets gone with its depth
  // v11.483: the way out (onx, onz) is the nodes' (P.nX, P.nZ) blended between the four, so nothing told by it jumps. To v11.476 it was the slope of the
  // distance in this square of the grid alone, another on the far side of every line 3 km apart: 114 km of straight wall in the light, forests that stopped dead on it
  const vx=bl(P.nX),vz=bl(P.nZ),vl=Math.max(hyp2(vx,vz),K.nMin),onx=vx/vl,onz=vz/vl,e=-(onx*WIND_C+onz*WIND_S),wl=smooth(-0.1,0.5,-e),W=K.crest*(0.7+0.6*Math.max(0,e)),dL=Math.max(0,Math.min(K.leeD*(1-Math.exp(-feB/K.leeF)),lgB-15)),ct=top-dL;
  const lagK=smooth(W*0.4,W*1.6,sd),crK=smooth(-W,-W*0.3,sd)*smooth(W,W*0.3,sd),ra=smooth(0.3-0.15*e,0.62-0.15*e,fbm(x*0.0012+11,z*0.0012+7,2)),lagD=sd>=0&&lagK>0?rgLagFloor(x,z,sd,W,lgB):0; /* v11.148: the lagoon's floor only where it is read — inside the margin, past the crest's inner edge (lagK > 0); outside it was computed (five noises) and dropped */ // the lagoon deepening inward, its floor rolling ±karst over 10–15 km (the lowstands' dissolution; its patch reefs and holes are the next step's)
  const mq=bl(P.mq),wlS=bl(P.wl);
  const cb=sd>=0?ct-14+(wlS>0&&sd<K.rub.toe+12?6*wlS*rgRubble(sd-6-6*n1):0):0; /* v11.483: behind a lee crest the sand outside stands 6 m over the floor inside: a bank of rubble leans on it (to v11.476 a sheer step along the whole lee) */
  let gS;if(sd>=0)gS=lerp(cb,top-lagD,lagK);else{const d=-sd-0.3*W,hW=ct-14-6*smooth(0,90,d)-12*smooth(80,210,d)-90*smooth(190,310,d)-(d>390?rgSlope((d-390)*mq,K.mw):0),hL=ct-8-(d>0?rgSlope(d*mq,K.ml):0);gS=lerp(hW,hL,wlS);} // v11.127: outside, the windward wall the atolls' (v11.123: the reef flat's edge, the terrace, a wall to −122, the bench), the lee a slope of the sand it sheds; v11.142: below them the slopes of Earth's banks (rgSlope; to v11.141 the wall to −580 and the talus, the lee's 15° easing to 7°)
  let g=sd>=0?lerp(cb,lagK>0?lagoonF(x,z,top-lagD+1.5*n1,top):top-lagD,lagK):gS;g=lerp(g,ct+motuH(x+onx*sd,z+onz*sd,-sd,W,x,z,n1,e,ct,0),crK*ra)-3*(1-ra)*crK; // v11.123: the lagoon's patch reefs and blue holes (world.js lagoonF)
  o.lag=lagK;o.rimK=crK;o.rimA=ra;o.nx=onx;o.nz=onz;o.isl=smooth(-K.isl,0,sd);o.carb=smooth(-W*0.5,-W*1.5,sd)*smooth(-1000,-850,g)*(1-wl);o.hs=lerp(gS,ct+2.5,crK);o.sd=sd;
  if(S2&&sd<120){const T2=P.top2,wu=clamp(u+(fbm(x*0.0005+7.1,z*0.0005+2.3,2)-0.5)*1.2,0,P.nx-1.001),wv=clamp(v+(fbm(x*0.0005+1.9,z*0.0005+6.7,2)-0.5)*1.2,0,P.nz-1.001),wi=Math.floor(wu),wj=Math.floor(wv),su=wu-wi,sv=wv-wj,wk=wj*nx+wi,t2=(T2[wk]*(1-su)+T2[wk+1]*su)*(1-sv)+(T2[wk+nx]*(1-su)+T2[wk+nx+1]*su)*sv,t2r=rgShoal(t2,x,z)-(sd>0?0.5*sd:0),gD=sd2>=0?t2r+4*n1*smooth(0,60,sd2):t2r-rgDrown(-sd2*bl(P.mq2),bl(P.wl2)); /* v11.483: a flat that stands over the bank's own edge runs on in over it and down at 27 degrees; to v11.476 it stopped at the edge */ // v11.126: the drowned flat (its floor rolling ±4 m; v11.483: less and less to its edge, where to v11.476 the roll stopped short, up to 3 m of step), walled where it ends; a bank's wall stops on it
    {const w=smooth(-60,60,gD-g)*smooth(800,0,sd2);if(w>0){o.nx=lerp(o.nx,bl(P.nX2),w);o.nz=lerp(o.nz,bl(P.nZ2),w);}} /* v11.483: and over the flat's last 800 m, not all at once at its edge */ // v11.142: the drowned flat's slope its own aspect, blended across the crease where it meets the bank's (a channel's floor faces neither way)
    if(gD>g){const w=smooth(0,6,gD-g);g=gD;o.rimK*=1-w;o.rimA=lerp(o.rimA,1,w);o.carb=lerp(o.carb,sd2>=0?0.3:Math.max(0.3*smooth(-W*0.5,0,sd2),smooth(-W*0.5,-W*1.5,sd2)*smooth(-1000,-850,g)),w);o.hs=lerp(o.hs,sd2>=0?t2r:gD,w);}} /* v11.483: over the first 6 m it stands above the bank's slope, not at once */
  if(flo!==undefined){const dd=-Math.max(sd,sd2);if(dd>K.reach-K.fade){const w=smooth(K.reach,K.reach-K.fade,dd);g=flo+(g-flo)*w;o.hs=flo+(o.hs-flo)*w;}} // v11.142: the margins' far aprons onto the floor (flo, sample()'s: under it is under the ground) by reach
  return g;}
// ---------- the islands' lineages (v11.119, analysis_flora_diversity §5.6; SEAFLOOR §6, the range term; the person, 12 Nov 2026) ----------
// The model knows each member's first light (lit) and the lit member nearest it then (src): the province was settled from its oldest, in the
// far east, down the chain in hops of ~11 km (the median; 54 km the longest) over 30 Myr. A poor disperser — a brooder: the sacs, the crowns,
// the cones the brooding hingeshells became — crosses a gap rarely, so its populations along the chain drift apart with the hops between them
// (isolation by distance). RANGE cuts the chain by hops from the founder into three: the old east (≤ east), the middle (≤ mid) and the young
// west, the rest. v11.134: the cuts are thirds of ours' own hops (ours 9 since the composites; 21 to v11.133, cut at 7 and 14); v11.280, with ours a
// member like any other, thirds of the chain's: the most hops any record has. R.hops, R.rng (0 east, 1 middle, 2 west) on every record; a member never lit takes its nearest
// lit record's. A brooding line has a sister species by range (flora.js `range`, chunks.js chRange); every other line has larvae or spores
// and is one species over the province.
const RANGE={east:1/3,mid:2/3}; // of the chain's most hops (v11.280; v11.134–279 of ours', to v11.133 the hops themselves, 7 and 14)
function rangeBuild(Rg){const M=Rg.M,hop=new Array(M.length).fill(-1),by=new Map(M.map((m,i)=>[m.id,i]));
  const depth=i=>{if(hop[i]!==-1)return hop[i];hop[i]=-3;const m=M[i];let d=-2;if(m.lit!==null){if(m.src<0)d=0;else{const p=depth(m.src);d=p>=0?p+1:-2;}}hop[i]=d;return d;};
  for(const R of ISLANDS){const i=by.get(R.id);R.hops=i===undefined?-2:depth(i);}
  for(const R of ISLANDS){if(R.hops>=0)continue;let bd=1e18,b=null;for(const Q of ISLANDS){if(Q.hops<0)continue;const d=Math.hypot(Q.x-R.x,Q.z-R.z);if(d<bd){bd=d;b=Q;}}R.hops=b?b.hops:99;}
  let ho=0;for(const R of ISLANDS)if(R.hops<99&&R.hops>ho)ho=R.hops;const e=Math.round(ho*RANGE.east),md=Math.round(ho*RANGE.mid);for(const R of ISLANDS)R.rng=R.hops<=e?0:R.hops<=md?1:2;}
// ---------- the saddles (v11.143, analysis_archipelago §11.5; the person, 14 Nov 2026: "Go right ahead onto the channels between the banks at middle depth") ----------
// Earth's plume archipelagos stand on a shared base: neighbouring shallows are joined by passes at −110 to −230 m 5–10 km apart, −160 to −500 at
// 10–20 km, −260 to −900 at 20–40 (Chagos, the Maldives, the Mascarene banks, Galápagos, the Azores, Cape Verde; measured in test/earth.js's grids),
// where ours fell to the floor between (−800 to −1,550). Built at load once every record and the platform stand, on a grid of G m: the ground
// (sample(), before any saddle); its shallows (above −sh, each piece of at least minA km² a region); each region's exact distance (D); the pairs
// that are somewhere each other's nearest (Voronoi neighbours) no more than gap m apart. A pair's base: from the nearer shallows down at s m/m
// (×e^±sv by the pair's own draw) — so its pass, midway, at −sh − s·gap/2, Earth's at every gap — and off the line between them down by k
// (×e^±kv) times how far the way round through the point is longer than the gap (Da + Db − gap: a lens, widest midway, shaped by the shallows'
// own outlines); the base the highest of its pairs', never above −sh, its pits filled fill of the way to their rims. sample() reads it by Catmull-Rom (rgSad), with the floor's hills on it, met
// with the ground by the floor's knee
const RG_SAD_K={on:true,G:1000,sh:100,b0:60,minA:2,gap:40000,s:0.03,sv:0.45,k:0.10,kv:0.4,kd:2000,rough:150,rS:0.000125,fill:0.75};
function rgEdt(f,nx,nz){const INF=1e20,n=Math.max(nx,nz),v=new Int32Array(n),zz=new Float64Array(n+1),fi=new Float64Array(n),d=new Float64Array(n),o=new Float64Array(nx*nz);
  const one=(len)=>{let k=0;v[0]=0;zz[0]=-INF;zz[1]=INF;for(let q=1;q<len;q++){let s=((fi[q]+q*q)-(fi[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);while(s<=zz[k]){k--;s=((fi[q]+q*q)-(fi[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);}k++;v[k]=q;zz[k]=s;zz[k+1]=INF;}
    k=0;for(let q=0;q<len;q++){while(zz[k+1]<q)k++;d[q]=(q-v[k])*(q-v[k])+fi[v[k]];}};
  for(let i=0;i<nx;i++){for(let j=0;j<nz;j++)fi[j]=f[j*nx+i]?0:INF;one(nz);for(let j=0;j<nz;j++)o[j*nx+i]=d[j];}
  for(let j=0;j<nz;j++){for(let i=0;i<nx;i++)fi[i]=o[j*nx+i];one(nx);for(let i=0;i<nx;i++)o[j*nx+i]=Math.sqrt(d[i]);}return o;} // in nodes
function rgSaddles(){const K=RG_SAD_K;if(!K.on)return null;const T0=Date.now();const G=K.G,x0=WX0-2*G,z0=WZ0-2*G,nx=Math.ceil((WX1+2*G-x0)/G)+1,nz=Math.ceil((WZ1+2*G-z0)/G)+1,N=nx*nz;
  // the shallows: each record's where its own profile (rgRadial at rgLoc's radius, before its warps) stands above −sh, and the platform's carbonate —
  // not sample() (0.2 s at load for the same outline within a node)
  const sh=new Uint8Array(N),box=(x,z,e,f)=>{const i0=Math.max(0,Math.floor((x-e-x0)/G)),i1=Math.min(nx-1,Math.ceil((x+e-x0)/G)),j0=Math.max(0,Math.floor((z-e-z0)/G)),j1=Math.min(nz-1,Math.ceil((z+e-z0)/G));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(!sh[j*nx+i]&&f(x0+i*G,z0+j*G))sh[j*nx+i]=1;};
  for(const R of ISLANDS){let r1=-1;for(let r=0;r<=(R.reach||40000);r+=100)if(rgRadial(R,r)>-K.sh)r1=r;if(r1<0)continue;box(R.x,R.z,r1*R.sc*1.2+G,(x,z)=>rgLoc(R,x,z)<r1);}
  if(RG_PL){const P=RG_PL;box((P.bb[0]+P.bb[1])/2,(P.bb[2]+P.bb[3])/2,Math.max(P.bb[1]-P.bb[0],P.bb[3]-P.bb[2])/2,(x,z)=>rgPlatSd(x,z,true)>0);}
  const lab=new Int32Array(N).fill(-1),regs=[];for(let k=0;k<N;k++){if(!sh[k]||lab[k]>=0)continue;const st=[k],mem=[];lab[k]=-2;while(st.length){const q=st.pop();mem.push(q);const i=q%nx,j=(q-i)/nx;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=nx||jj>=nz)continue;const w=jj*nx+ii;if(sh[w]&&lab[w]===-1){lab[w]=-2;st.push(w);}}}
    if(mem.length*G*G/1e6<K.minA){for(const q of mem)lab[q]=-3;continue;} /* (to v11.279 ours' shallows too: it stood on whatever base its neighbours' made) */
    const r=regs.length;for(const q of mem)lab[q]=r;
    let name=null;if(RG_PL)for(const q of mem)if(rgPlatSd(x0+(q%nx)*G,z0+Math.floor(q/nx)*G,true)>0){name='platform';break;}
    if(!name){let bd=1e18;for(const R of ISLANDS){const q=mem[0];let d=1e18;for(const m of mem){const dx=x0+(m%nx)*G-R.x,dz=z0+Math.floor(m/nx)*G-R.z,e=dx*dx+dz*dz;if(e<d)d=e;}if(d<bd){bd=d;name=R.id;}}}regs.push({name,n:mem.length});}
  // each region's exact distance, within its box and gap beyond it (1e9 past)
  const bx=regs.map(()=>[1e9,-1e9,1e9,-1e9]);for(let k=0;k<N;k++){const r=lab[k];if(r<0)continue;const i=k%nx,j=(k-i)/nx,b=bx[r];if(i<b[0])b[0]=i;if(i>b[1])b[1]=i;if(j<b[2])b[2]=j;if(j>b[3])b[3]=j;}
  const D=regs.map((_,r)=>{const m0=Math.ceil(K.gap/G)+2,i0=Math.max(0,bx[r][0]-m0),i1=Math.min(nx-1,bx[r][1]+m0),j0=Math.max(0,bx[r][2]-m0),j1=Math.min(nz-1,bx[r][3]+m0),cw=i1-i0+1,ch=j1-j0+1,m=new Uint8Array(cw*ch);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)m[(j-j0)*cw+i-i0]=lab[j*nx+i]===r?1:0;const e=rgEdt(m,cw,ch),o=new Float32Array(N).fill(1e9);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)o[j*nx+i]=Math.max(0,e[(j-j0)*cw+i-i0]*G-G/2);return o;});
  
  // the pairs: Voronoi neighbours, by each node's nearest region
  const near=new Int32Array(N).fill(-1),nb=new Float32Array(N).fill(1e18);for(let r=0;r<regs.length;r++){const Dr=D[r];for(let k=0;k<N;k++)if(Dr[k]<nb[k]){nb[k]=Dr[k];near[k]=r;}}
  const PM=new Map();for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i;for(const q of [i<nx-1?k+1:-1,j<nz-1?k+nx:-1]){if(q<0)continue;const a=near[k],b=near[q];if(a<0||b<0||a===b)continue;const key=Math.min(a,b)+','+Math.max(a,b);if(!PM.has(key))PM.set(key,[Math.min(a,b),Math.max(a,b)]);}}
  const pairs=[];for(const [a,b] of PM.values()){const A=bx[a],Bb=bx[b];if(Math.hypot(Math.max(0,A[0]-Bb[1],Bb[0]-A[1]),Math.max(0,A[2]-Bb[3],Bb[2]-A[3]))*G-G>K.gap)continue;let g=1e18,ka=0;const Da=D[a],Db=D[b];for(let k=0;k<N;k++){const v=Da[k]+Db[k];if(v<g){g=v;ka=k;}}if(g>K.gap||g<=0)continue;
    const nm=[regs[a].name,regs[b].name].sort(),rng=mulberry(WB.hashString('saddle:'+nm[0]+':'+nm[1])),s=K.s*Math.exp(K.sv*(2*rng()-1)),kk=K.k*Math.exp(K.kv*(2*rng()-1));
    pairs.push({a,b,na:nm[0],nb:nm[1],gap:g,s,k:kk,pass:-K.sh-K.b0-s*g/2,x:x0+(ka%nx)*G,z:z0+Math.floor(ka/nx)*G});} // x, z: where they come nearest, the pass
  const B=new Float32Array(N).fill(-4000);for(const p of pairs){const Da=D[p.a],Db=D[p.b];for(let k=0;k<N;k++){const da=Da[k],db=Db[k],e=da+db-p.gap,d1=-smax(-da,-db,K.kd),v=-K.sh-K.b0-p.s*d1-p.k*e;if(v>B[k])B[k]=v;}}for(let k=0;k<N;k++)if(B[k]>-K.sh-K.b0)B[k]=-K.sh-K.b0; // everywhere, so the cubic never meets a step
  // its pits — the ground between three or more islands, which no pair's lens reaches — filled fill of the way to the level they spill at (a priority
  // flood from the grid's edge): ponded basins, as on Earth's shared platforms, not holes to the floor
  {const W=new Float32Array(N).fill(Infinity),hk=new Float64Array(4*N+8),hi=new Int32Array(4*N+8);let hn=0;
    const push=(k,w)=>{W[k]=w;let c=hn++;while(c>0){const p=(c-1)>>1;if(hk[p]<=w)break;hk[c]=hk[p];hi[c]=hi[p];c=p;}hk[c]=w;hi[c]=k;};
    const pop=()=>{const k=hi[0];hn--;const w=hk[hn],q=hi[hn];let c=0;for(;;){let m=2*c+1;if(m>=hn)break;if(m+1<hn&&hk[m+1]<hk[m])m++;if(hk[m]>=w)break;hk[c]=hk[m];hi[c]=hi[m];c=m;}hk[c]=w;hi[c]=q;return k;};
    for(let i=0;i<nx;i++){push(i,B[i]);push((nz-1)*nx+i,B[(nz-1)*nx+i]);}for(let j=1;j<nz-1;j++){push(j*nx,B[j*nx]);push(j*nx+nx-1,B[j*nx+nx-1]);}
    const dn=new Uint8Array(N);while(hn){const k=pop();if(dn[k])continue;dn[k]=1;const w=W[k],i=k%nx,j=(k-i)/nx;
      if(i>0){const q=k-1,v=B[q]>w?B[q]:w;if(v<W[q])push(q,v);}if(i<nx-1){const q=k+1,v=B[q]>w?B[q]:w;if(v<W[q])push(q,v);}
      if(j>0){const q=k-nx,v=B[q]>w?B[q]:w;if(v<W[q])push(q,v);}if(j<nz-1){const q=k+nx,v=B[q]>w?B[q]:w;if(v<W[q])push(q,v);}}
    for(let k=0;k<N;k++)if(W[k]>B[k])B[k]+=K.fill*(W[k]-B[k]);}
  return rgSadMake({G,x0,z0,nx,nz,B,regs,pairs,ms:Date.now()-T0});}
function rgSadMake(o){return {G:o.G,x0:o.x0,z0:o.z0,nx:o.nx,nz:o.nz,B:o.B,regs:o.regs,pairs:o.pairs,ms:o.ms};} // v11.216: as rgPlatMake
// v11.216 (the world cache, part two): a product of region.js's load from the cache (wcache.js wcProduct) or built; map.html, region.html and the tests that
// load region.js alone have no cache and build
function rgCache(k,make,build){return typeof wcProduct==='function'?wcProduct(k,make,build):build();}
// the saddles' base at (x, z), Catmull-Rom on the grid (−1e9 off it or far under any)
function rgSad(x,z){const S=RG_SAD,u=(x-S.x0)/S.G,v=(z-S.z0)/S.G,i=Math.floor(u),j=Math.floor(v);if(i<1||j<1||i>=S.nx-2||j>=S.nz-2)return -1e9;const B=S.B,nx=S.nx,k=j*nx+i;
  if(B[k]<-3000&&B[k+1]<-3000&&B[k+nx]<-3000&&B[k+nx+1]<-3000)return -1e9;const tu=u-i,tv=v-j,row=q=>rgCR(B[q-1],B[q],B[q+1],B[q+2],tu);
  return rgCR(row(k-nx),row(k),row(k+nx),row(k+2*nx),tv);}
// ---------- the saddles' flats and scarps (v11.152) ----------
// analysis_archipelago §10.7, §10.9 (the person, 15 Nov 2026: "Let's go ahead with your thoughts on the saddles and the scarping"). Sheets 5 and 7 found
// the chain by its saddles — "like a blur tool", "such distinct saddle patterns that you just don't see on Earth": the base between neighbours one
// smooth ramp, 73–80% of the in-between (150–1,100 m within 25 km of the shallows) at 3–20% slope, where Earth's shared platforms are flats broken by
// scarps (Galápagos 40% under 3% and 14% over 20%, the Azores 37% over 20%). A plume's shared base is built of flows that pond and spread as sheets
// and stop at lobate fronts, and of the stillstands its sinking drowned as benches: so the base steps — in every H m of depth a flat over most of it
// and a riser over the rest (w of it, by a noise over 1/fw m: narrow risers are scarps, wide ones leave a ramp), the levels shifted by a noise of
// ph·H over 1/f m so the fronts are lobate and the flats' depths differ from place to place; the mean kept (the flats at the middle of their step),
// never above the base's own top. A step raises the base by at most up·H (sample()'s skip reads it). hk: the floor's hills and the base's roll kept
// on it (v11.143–144 laid them whole on the base; a platform's lava plains bury the old floor's abyssal hills, and a flat under a 150 m roll is no flat)
// cone: the base's own eruptive centres (Galápagos's platform carries hundreds of small submarine cones and fissure ridges): in a cell of `cell` m one
// with chance p, h0–h1 m tall, r0–r1 m in radius, long along the province's fracture grain (REGION_K.fracA) by up to asp, never past the base's top;
// its height is in sample()'s skip (h1)
const RG_STEP={on:true,H:350,w:[0.06,0.4],ph:1.0,f:1/22000,fo:5,fw:1/30000,up:0.48,hk:0.35,cone:{cell:6000,p:0.45,h0:80,h1:260,r0:700,r1:1700,asp:2.5}};
function rgStep(b,x,z){const K=RG_STEP;if(!K.on)return b;const w=K.w[0]+(K.w[1]-K.w[0])*vnoise(x*K.fw+3.3,z*K.fw+7.7),p=K.H*K.ph*(fbm(x*K.f+11.9,z*K.f+5.3,K.fo)-0.5)*2,t=(b+p)/K.H,f=Math.floor(t);
  let o=(f+smooth(1-w,1,t-f)+0.5*(1-w))*K.H-p;const C=K.cone,ci=Math.floor(x/C.cell),cj=Math.floor(z/C.cell),ii=ci&255,jj=cj&255;
  if(hash(ii,jj+19)<C.p){const cx=(ci+0.3+0.4*hash((ii+11)&255,jj+7))*C.cell,cz=(cj+0.3+0.4*hash((ii+5)&255,jj+113))*C.cell,q=hash((ii+3)&255,jj+59),r=lerp(C.r0,C.r1,q),a=1+(C.asp-1)*hash((ii+71)&255,jj+31),
    ca=Math.cos(REGION_K.fracA),sa=Math.sin(REGION_K.fracA),dx=x-cx,dz=z-cz,u=(dx*ca+dz*sa)/a,v=dz*ca-dx*sa,d=hyp2(u,v);if(d<r){const e=1-d/r;o+=lerp(C.h0,C.h1,hash((ii+97)&255,jj+3))*e*Math.sqrt(e);}}
  return Math.min(-RG_SAD_K.sh-RG_SAD_K.b0,o);}
// ---------- the floor's grain (v11.144, analysis_archipelago §11.6; §11 G; the person, 14 Nov 2026: "Then the floor texture") ----------
// Earth's deep floor (test/earth.js's grids, 25 km and more from water under 500 m): relief 5–34 m (std) at 0.5–2 km, 20–113 at 2–8 km, and
// 0–44 seamounts 200 m proud per 10,000 km² (Chagos 8, Galápagos 12, the Azores 44); ours 5, 24 and none. Three things, one function added to the
// floor (and 0.6 of the hills to the saddles' base): the abyssal hills, the old ridge's fault blocks — a noise stretched ani times along the ridge
// (across K.fracA's spreading), A m, its octaves from 1/fu m down, patchy over 1/patch m, and fA m of fine roughness over 1/ff m; the old fracture zones, on the model's own lines (where
// it draws births onto them, K.fracSp apart) — keep of them a trough D m deep (varying along it), w m wide, a transverse ridge on one side, its
// line wobbling ±wob m; and the seamounts — the vents that built no volcano: n of them, denser near the islands (p0 of the far rate, rising within ~near m) (to v11.279 none within 12 km of
// ours), H = h0 + an exponential of mean hm (to hmax, its top never above −top m with hm2 m of hills under it: none reaches the light), flanks at slope 0.22–0.35, lobed. The grain never under −lo m (sample() skips records under fl − hill − 2.5 knees). All drawn from the model's seed by name
const RG_GR_K={on:true,hill:{A:320,fu:1/5000,ani:2,oct:3,patch:1/30000,fA:60,ff:1/1200},fz:{D:[80,220],w:2500,ridge:0.35,wob:1500,keep:0.5},sm:{n:280,p0:0.45,top:250,hm2:350,h0:120,hm:240,hmax:1100,sl:[0.22,0.35],near:40000},cell:8000,lo:500};
function rgGrainBuild(Rg){const K=RG_GR_K;if(!K.on)return null;const F=Rg.fz,rng=mulberry(WB.hashString('grain:'+Rg.K.seed)),cu=F.nz,su=-F.nx; // u: along the spreading (cos, sin fracA); v: along the old ridge (F.nx, F.nz)
  // the fracture zones: per line its strength and, along it (u, 1 km steps over the world), its depth's roll and its wobble
  const U=[WX0,WX1,WZ0,WZ1],uc=[U[0]*cu+U[2]*su,U[1]*cu+U[2]*su,U[0]*cu+U[3]*su,U[1]*cu+U[3]*su],vc=[U[0]*F.nx+U[2]*F.nz,U[1]*F.nx+U[2]*F.nz,U[0]*F.nx+U[3]*F.nz,U[1]*F.nx+U[3]*F.nz],
    u0=Math.min(...uc)-20000,u1=Math.max(...uc)+20000,n0=Math.floor((Math.min(...vc)-20000-F.ph0)/F.sp),n1=Math.ceil((Math.max(...vc)+20000-F.ph0)/F.sp),nu=Math.ceil((u1-u0)/1000)+2,lines=new Map();
  for(let n=n0;n<=n1;n++){const r=mulberry(WB.hashString('fz:'+Rg.K.seed+':'+n));if(r()>K.fz.keep)continue;const D=K.fz.D[0]+(K.fz.D[1]-K.fz.D[0])*r(),side=r()<0.5?-1:1,p1=r()*TAU,p2=r()*TAU,p3=r()*TAU,p4=r()*TAU,dep=new Float32Array(nu),wob=new Float32Array(nu);
    for(let i=0;i<nu;i++){const t=(u0+i*1000)/1000;dep[i]=D*(0.35+0.65*(0.5+0.5*(0.6*Math.sin(t/37+p1)+0.4*Math.sin(t/13+p2))));wob[i]=K.fz.wob*(0.6*Math.sin(t/23+p3)+0.4*Math.sin(t/9+p4));}lines.set(n,{dep,wob,side});}
  // the seamounts
  const C=K.cell,gx0=WX0-C,gz0=WZ0-C,gnx=Math.ceil((WX1-gx0)/C)+2,gnz=Math.ceil((WZ1-gz0)/C)+2,cells=Array.from({length:gnx*gnz},()=>[]),sm=[];
  for(let tries=0;sm.length<K.sm.n&&tries<K.sm.n*40;tries++){const x=WX0+(WX1-WX0)*rng(),z=WZ0+(WZ1-WZ0)*rng(),acc=rng();let dn=1e18;for(const R of ISLANDS)dn=Math.min(dn,Math.hypot(x-R.x,z-R.z));
    if(acc>K.sm.p0+(1-K.sm.p0)*Math.exp(-dn/K.sm.near))continue; /* (to v11.279 none within sm.excl of ours) */
    const H=Math.min(K.sm.hmax,-K.sm.top-K.sm.hm2-rgFloor(x,z),K.sm.h0-K.sm.hm*Math.log(Math.max(1e-6,rng()))),sl=K.sm.sl[0]+(K.sm.sl[1]-K.sm.sl[0])*rng(),R=1.6*H/sl,a2=0.15*rng(),a3=0.12*rng(),p2=rng()*TAU,p3=rng()*TAU;
    if(H<K.sm.h0*0.5)continue;const q={x,z,H,R,c2:a2*Math.cos(p2),s2:a2*Math.sin(p2),c3:a3*Math.cos(p3),s3:a3*Math.sin(p3)},e=R*1.3;sm.push(q);
    for(let j=Math.max(0,Math.floor((z-e-gz0)/C));j<=Math.min(gnz-1,Math.floor((z+e-gz0)/C));j++)for(let i=Math.max(0,Math.floor((x-e-gx0)/C));i<=Math.min(gnx-1,Math.floor((x+e-gx0)/C));i++)cells[j*gnx+i].push(q);}
  const la=[];for(let n=n0;n<=n1;n++)la.push(lines.get(n)||null); /* v11.148: the lines by n − n0 (rgGrain's read; a Map's lookup at every point was a tenth of the grain) */
  return {F,cu,su,u0,nu,lines,la,n0,n1,sm,cells,gx0,gz0,gnx,gnz,C};}
// the grain at (x, z): returns all of it; into o.hill the abyssal hills alone and o.s its smooth part (the zones and the seamounts' bodies). Under d m of
// a slide's debris (v11.284, rgFanG's) the hills and the zones are buried, their hollows first (RG_COLL.fan.bur: e-folding under 60 m, the crests
// under 200): a fan is a smooth apron, its own hummocks and blocks on it (rgFan); the seamounts, placed on the floor the fans raised, stand out of it
function rgGrain(x,z,o,d){const G=RG_GR,K=RG_GR_K,F=G.F,u=x*G.cu+z*G.su,v=x*F.nx+z*F.nz,Hk=K.hill;
  let hill=Hk.A*clamp(0.6+2*(fbm(u*Hk.patch+3.1,v*Hk.patch+8.3,1)-0.5),0.2,1.2)*(fbm(u*Hk.fu+13.1,v*Hk.fu/Hk.ani+7.7,Hk.oct)-0.5)*2+Hk.fA*(fbm(x*Hk.ff+23,z*Hk.ff+71,1)-0.5)*2;
  let g=0;const n=Math.round((v-F.ph0)/F.sp),L=n>=G.n0&&n<=G.n1?G.la[n-G.n0]:null;if(L){const t=(u-G.u0)/1000,i=Math.max(0,Math.min(G.nu-2,Math.floor(t))),f=Math.min(1,Math.max(0,t-i)),D=L.dep[i]+(L.dep[i+1]-L.dep[i])*f,wb=L.wob[i]+(L.wob[i+1]-L.wob[i])*f,
    e=(v+wb-(F.ph0+F.sp*n))/K.fz.w*L.side;g=-D*Math.exp(-e*e)+K.fz.ridge*D*Math.exp(-(e-1.8)*(e-1.8));}
  if(d>0){const b=RG_COLL.fan.bur;hill*=Math.exp(-d/(hill<0?b[0]:b[1]));g*=Math.exp(-d/(g<0?b[0]:b[1]));} // v11.284: under a fan
  const ci=Math.floor((x-G.gx0)/G.C),cj=Math.floor((z-G.gz0)/G.C);if(ci>=0&&cj>=0&&ci<G.gnx&&cj<G.gnz){const S=G.cells[cj*G.gnx+ci];for(let k=0;k<S.length;k++){const q=S[k],dx=x-q.x,dz=z-q.z,r2=dx*dx+dz*dz,e=q.R*1.3;if(r2>=e*e)continue;
    const r=Math.sqrt(r2)||1e-6,c=dx/r,sn=dz/r,c2=c*c-sn*sn,s2=2*c*sn,c3=c*(4*c*c-3),s3=sn*(3-4*sn*sn),Rl=q.R*(1+q.c2*c2+q.s2*s2+q.c3*c3+q.s3*s3),t=1-r/Rl;if(t>0)g=Math.max(g,q.H*Math.pow(t,1.6));}}
  o.hill=hill;o.s=g;return Math.max(-K.lo,hill+g);}
const REGION=regionModel();RG_PL=rgCache('plat',rgPlatMake,()=>rgPlatform(REGION));const RG_BUILT=rgBuild(REGION);for(const R of RG_BUILT.recs)ISLANDS.push(R);shelterBuild();eddyBuild();rangeBuild(REGION);RG_SAD=rgCache('sad',rgSadMake,rgSaddles);RG_GR=rgGrainBuild(REGION);for(const R of ISLANDS)recSeal(R);vtAll(); // v11.197: every record whole, its data on shapes V8 never retires (world.js rdata) // v11.143: the saddles; v11.144: the floor's grain, last // v11.117: the records' shelter of each other, once every record stands; v11.119 their lineages
