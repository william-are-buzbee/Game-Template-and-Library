// world.js — the islands: their geology as a terrain function (records, v11.61; the land term, v11.62), the condition fields, the wave function, landmark placement
// ---------- world shape ----------
// A young oceanic shield volcano, almost drowned (PLANET.md, Geology), standing in a silled basin (v11.58, below). 120x120 cells,
// the island's own square the middle 16. The summit is a caldera whose rim is the
// last land; the shelf is the shield's upper flank; the slope ring carries drowned shorelines (terraces) as rings; one flank
// has collapsed (a scarp and a debris fan: the rockfall); the oldest flank has its radial dikes exhumed as ridges;
// two rift arms run from the summit, one with a hydrothermal fissure at its deep end (the pit crater on it struck v11.95, DEEP.md §8: an
// extinct rift keeps no open shaft — talus and sand fill it); beyond the apron
// the floor goes on down the seamount's flank toward the plate (v11.28; to v11.27 a cliff into a void at -810). There are no biomes: sample(x,z) returns the ground height and the physical CONDITIONS
// at a point (substrate, current, wave exposure, food, turbidity, the age of the rock, heat, shelter, relief), and every
// species — sessile or swimming — has a tolerance envelope over those (envW). Nothing downstream reads a label.
const CELL=215,NCELL=240,HALF=CELL*NCELL/2; // v11.65 (ARCHIPELAGO step 4): 240 cells, 51.6 km — the giant whole (its centre 15.4 km out, its foot to 29) and the sill's crest with 23 km of the ocean's flank beyond it; 120 (25.8 km) from v11.58, 16 (3.4 km) to v11.57. Must divide by 4 (far.js regions)
// v11.106 (GLOBE §10.1 step 4; the person, 11 Nov 2026: "±70 km first"): the world is GRIDN cells a side from cell GRID0 — 140 km, ±WHALF. The
// grid is the same: cell (0, 0) is still the v11.65 square's corner and HALF its anchor, so every cell's place (i·CELL − HALF), every seed by
// cell and every number of the old square is as it was; the new cells go round it, from −208 to 447. NCELL and HALF are the old square's (the
// fine ledger's box, the maps' anchor); the world's extent is WHALF (a dense table over the world's cells was indexed by gridIdx, v11.106–110).
// v11.112 (GLOBE §10.1, the province): the world is a rectangle — cells [WORLD.i0, WORLD.i1) by [WORLD.j0, WORLD.j1), x from WX0 to WX1 and
// z from WZ0 to WZ1 — since the province is not centred on ours (its old members trail 300 km east); to v11.111 a square, GRID0 −208, GRIDN
// 656, ±WHALF 70,520: the same today, so nothing moves. Each bound a multiple of 8 cells (the ledger's patches, the far regions' 4).
// v11.115 (GLOBE §10.1, the province grown): the rectangle round the region model's members' feet (x −69 … 300 km, z −93 … 121 km) —
// x −75.7 … 306.2 km, z −101.5 … 125.6 km, 1,776 × 1,056 cells (382 × 227 km). WORLD70 is v11.106–113's ±70.5 km square: region.js's second
// pass of records is its, so its 25 come out as they were, and world.js's flood keeps its lattice; a save's ledger patches without a world tile it.
// v11.136 (the person, 13 Nov 2026: "go ahead with widening the world's edge"): the rectangle round every member's reach (its foot 1.6 R + 3 km,
// x −80 … 284, z −87 … 111 km since the composites) and the whole platform (x 170 … 332, z −17 … 139: to v11.135 the box cut it east and south),
// with 30 km of open sea past the farthest, on the 8-cell grid — x −110.1 … 362.9 km, z −118.7 … 170.3 km, 2,200 × 1,344 cells (473 × 289 km;
// 1,776 × 1,056 to v11.135). Every cell keeps its place; the platform's grid grows from its old corner by whole nodes (region.js rgPlatform).
const WORLD={i0:-392,i1:1808,j0:-432,j1:912},WORLD70={i0:-208,i1:448,j0:-208,j1:448};
const WX0=WORLD.i0*CELL-HALF,WX1=WORLD.i1*CELL-HALF,WZ0=WORLD.j0*CELL-HALF,WZ1=WORLD.j1*CELL-HALF;
function gridIn(i,j){return i>=WORLD.i0&&j>=WORLD.j0&&i<WORLD.i1&&j<WORLD.j1;}
function inWorld(x,z,m){return x>WX0+m&&x<WX1-m&&z>WZ0+m&&z<WZ1-m;} // (x, z) at least m inside the world's edge
function worldX(x,m){return clamp(x,WX0+m,WX1-m);} // the clamp, m inside the edge
function worldZ(z,m){return clamp(z,WZ0+m,WZ1-m);}
// v11.111 (GLOBE §10.1, the cell hash): nothing is indexed by gridIdx any more — every table of cells is a Map keyed by chunks.js ckey(i, j),
// sized by what is in it, not by the world; gridIn is the world's bounds (the clamp) alone
// the geology's parameters: angles are radians from +x toward +z
const WIND_A=3.49,CUR_A=2.3; // the directions the wind (so the waves) and the ocean current travel toward: the waves strike every island's east-south-east flank (0.35), the current its north-east flank (5.44)
const WIND_C=Math.cos(WIND_A),WIND_S=Math.sin(WIND_A),CUR_C=Math.cos(CUR_A),CUR_S=Math.sin(CUR_A); // v11.148: their cosines and sines once (sample() and islandH took them every point: the same doubles)
// v11.280 (TETHYS.md, the person, 3–4 Dec 2026: nothing pinned, nothing placed by hand): ours' one-offs struck with ours — the rift arms and rim
// (RIFT_A, RIM_R), the lower flank (FLANK_*), the flank collapse (COLL), the dike swarm (DIKE), the fissure and its chimney (VENT), the seeps
// (SEEP) and the tuff cone (ISLE, CONE, coneK). Each comes back as a generator wherever its causes hold (TETHYS.md, the one-offs)
// ---------- the floor (v11.58; the model's since v11.102) ----------
// PLANET, The basin: the islands stand on the province's plateau, pelagic mud over abyssal hills of ±BASIN.hill, ~1.5 km across, and each
// flank meets it through a sediment apron (smax's knee: the toe filled to a rounded foot, as a seamount's is). To v11.101 the floor was a flat
// BASIN.h and a hand-built sill crossed the north-east corner (SILL: a ridge of drowned shields at -410 with a gap at -430 whose jet was the
// strongest current there was, and an outer flank to the plate at -3800). Since v11.102 (GLOBE §8 step 5) the floor is region.js's: the
// plateau, the plume's swell and every member's moat and arch (rgFloor, from the model at load; the plateau's top at REGION_K.top since v11.280,
// -1100 beside ours by the pin to v11.279); and what the sill stood for — older members of the same province up-current —
// is the model's own members, each a record in ISLANDS. BASIN.h is rgFloor's before the model's grid is built (the floor beside ours, the pin's, to v11.279).
// Nothing inside a record's `core` changes (its land or its flank's top, the smaller): the flank there is above the floor, and smax is exact past its knee.
const BASIN={h:-1100,hill:60,knee:200}; // rgFloor's before the grid; the hills' amplitude; the apron's blend band (v11.280: fade, ours' upwelling band by name, went with ours)
const APRON_L=[2000,1.3,11100]; // the floor's supply (v11.97/v11.102, apronR below): the apron's run-out past an island's foot — 2 km, and 1.3 m for every metre of land radius, at most the giant's 11.1 km
// v11.107 (DEEP §3, the person, 11 Nov 2026: the deep gardens onto the banks' and atolls' deep slopes, "sounds fantastic"): a reef's carbonate
// cap. An atoll or a bank is limestone over its volcano, hundreds of metres to over a kilometre of it (Enewetak's 1.4 km), and its slope below
// the reef is the cap's flank — spurs of cemented limestone, swept by the current and sediment-starved, with the reef's shed sand running down
// the chutes between them (the Bahamas' slopes, where the cold-water coral mounds stand at 500–800 m on the hardgrounds). From the terraces'
// foot down to `base` (smoothed), spurs every `sp` m round the record, `A` m from chute to crest (each spur's height by a noise, 0.6–1), hard on
// their crests: the cover there less `k` (islandH `o.carb`, sample's `cover`). The relief is on h alone, so a spur's crest reads as convex
// ground (`rel`) and its chute as a hollow. Atolls, banks and drowned banks (region.js rgRecord `R.carb`); ours, the giant, the seamounts and
// guyots none.
// v11.123 (analysis_archipelago §3.4; SEAFLOOR §4, GLOBE §4): a lagoon's floor is not flat. Patch reefs — knolls and pinnacles grown up from it
// toward the low water, over a tenth of it, ~250 m apart (Enewetak's lagoon has thousands); and the blue holes the lowstands' rain dissolved
// into it — a shaft 60–150 m across and 60–160 m deep in one 2.5 km cell of four (the Great Blue Hole is 318 m across and 124 m deep, Dean's
// 202 m). lagoonF(x, z, floor, top): the floor there, on h alone (the smooth surface keeps the flat, so the knolls read as relief and the holes
// as hollows); the model's atolls, banks and barriers and the plateau's platform take it, ours does not
// The patch reefs (v11.484, CORAL.md "The patch reefs"). Before that every rise in a lagoon was sand from its foot to its top, since a lagoon's floor is, and its top stood 2 m under the
// mean sea, dry at every low tide: so of a thousand reefs none had a reef on it. A reef grows from the floor to the low water. So what stands up out of the floor is reef rock (LGR[0], how much
// of the ground here is), its top the lowest tide's less the metre the living reef adds (reefLand); and it is many reefs grown into one, some of them behind the rest, with sand where none has grown.
// low: how high the rock comes; up: the metres a rise must stand over the floor to be a reef and not a heap; k: of its height, where the rubble of its foot begins, and the rock, and where all is rock; hard: the ground's kind on it (1 is bare rock);
// f: the noise that parts it, 1/m; edge: how far that moves the foot in and out; cut: where in that noise its hollows end and the rock begins, dig: how deep they lie under it; lag: from where to where in it a reef has come up to the low water, and how far down those are that have not
// back: the heads on the sand behind a rim's crest, where the waves that come over it bring them water (LGR[1], how near behind the crest): their noise, how much of it is reef just behind the crest and at the sand's far edge, and how soft
const PR={low:-5.9,up:[0.4,1.6],k:[0.04,0.16,0.42],hard:0.95,f:1/110,edge:0.5,cut:[0.39,0.52],dig:2.2,lag:[0.47,0.72,4.5],back:[1/150,0.5,0.8,0.1]};const LGR=new Float64Array(2);let PR_OLD=false; // PR_OLD: the ground as it was without all this, which the shore of the last ice age is cut in (osNode): the reefs grew after it
function reefUp(x,z,floor,top,k){const P=PR,t=Math.min(top,P.low);LGR[0]=0;if(PR_OLD)return k>0?lerp(floor,Math.max(floor,top),k):floor;if(!(k>0)||t<=floor)return floor;const n=fbm(x*P.f+61.7,z*P.f+17.3,3),e=k+(n-0.5)*P.edge*Math.min(1,k*8)*(1-smooth(0.5,1,k)),o=smooth(P.cut[0],P.cut[1],n);
  LGR[0]=smooth(P.up[0],P.up[1],t-floor)*(0.5*smooth(P.k[0],P.k[1],e)+0.5*smooth(P.k[1],P.k[2],e))*o;return lerp(floor,t-Math.min(1,(t-floor)/12)*(P.dig*(1-o)+P.lag[2]*(1-smooth(P.lag[0],P.lag[1],n))),k);}
const LAGF={f:0.0018,lo:0.7,hi:0.8,cl:0.08,cf:1/7000,dl:0.1,dd:[35,60],cell:2500,p:0.25,r0:60,r1:150,d0:60,d1:160}; // v11.145: the knolls clustered (lo ±cl over 1/cf m: Earth's lagoons' patch reefs come in fields, not sprinkled); v11.146: fewer and larger (f 0.004, lo 0.66 to v11.145), and fewer still in a deep lagoon's basins (lo +dl over dd m of water)
function lagoonF(x,z,floor,top){const L=LAGF,q=fbm(x*L.f+401,z*L.f+211,2),lo=L.lo+L.cl*(fbm(x*L.cf+57,z*L.cf+133,2)-0.5)*4+L.dl*smooth(L.dd[0],L.dd[1],top-floor);let h=floor;LGR[0]=0;if(q>lo)h=reefUp(x,z,floor,top-2,smooth(lo,lo+L.hi-L.lo,q));
  const ci=Math.floor(x/L.cell),cj=Math.floor(z/L.cell);if(hash(ci&255,cj&255)<L.p){const hx=(ci+0.2+0.6*hash((ci+101)&255,(cj+57)&255))*L.cell,hz=(cj+0.2+0.6*hash((ci+13)&255,(cj+211)&255))*L.cell,r=L.r0+(L.r1-L.r0)*hash((ci+7)&255,(cj+3)&255),d=Math.hypot(x-hx,z-hz);
    if(d<r){LGR[0]*=smooth(0.6*r,r,d);h=Math.min(h,floor)-(L.d0+(L.d1-L.d0)*hash((ci+29)&255,(cj+91)&255))*smooth(r,0.7*r,d);}}return h;}
// v11.154 (analysis_archipelago §10.12; the person, 15 Nov 2026: "Go with 1 and 2 together, measure first"): the ninth sheet found the chain by
// "a marbling effect inside the cyan" — measured (test/measures.js lagoons), our lagoons one depth (p10 −49 to −54 m, p50 −42 to −46) stippled by
// knolls of one size, Earth's shallows p50 −15 to −27, p90 −7 to −14, relief at 1–8 km as much as under 1 km. Two things Earth's have and ours did
// not. The back-reef sand apron (BACKREEF): the reef sheds sand lagoonward, most where the waves overtop it (to windward), into a flat a few metres
// under the reef's top that progrades over the floor and ends in a slope (Purdy & Gischler 2005: the lagoon margins' sand aprons, 0.3–2.5 km;
// Rangiroa's, Enewetak's) — `k` of the ring's radius wide within `w`, `ww` its share in the lee and to windward, `flat` m under the reef's top,
// its front from `in` of its width, the width by a noise over 1/nf m (its lobes). And the floor by several scales (lagoonM): basins over km
// (`bA` m, by the lagoon's depth over 40 m) and knolls whose field reaches from tens of metres to kilometres (`oct` octaves from `f`), with
// reticulate ridges (`ret`: the patch reefs grown into a network round the karst's hollows, the Maldives' faros and Chuuk's lagoon) — the
// model's records only; the platform keeps lagoonF
const BACKREEF={on:true,k:0.15,w:[300,3500],ww:[0.35,1.2],flat:[3,7],in:0.5,nf:1/2500};
const LAGM={f:0.0007,oct:4,lo:0.62,cl:0.08,cf:1/9000,ret:{f:1/3200,w:0.07,lo:0.35},bA:9,bf:1/5000,dl:0.08};
function apronF(fl,top,dIn,wA,x,z){LGR[1]=0;if(!BACKREEF.on||!(wA>0))return fl;const A=BACKREEF,n=fbm(x*A.nf+19.7,z*A.nf+3.1,2),w=wA*(0.55+0.9*n),at=top-A.flat[0]-(A.flat[1]-A.flat[0])*n;if(!(at>fl))return fl;LGR[1]=1-clamp(dIn/w,0,1);return lerp(at,fl,smooth(A.in*w,w,dIn));}
function apronW(r,e){return clamp(BACKREEF.k*r,BACKREEF.w[0],BACKREEF.w[1])*lerp(BACKREEF.ww[0],BACKREEF.ww[1],Math.max(0,e));}
function lagoonM(x,z,floor,top){const L=LAGM,d=top-floor,b=L.bA*clamp(d/40,0.3,1.2)*(fbm(x*L.bf+77.1,z*L.bf+31.9,3)-0.5)*2.4;floor-=b;
  const q=fbm(x*L.f+401,z*L.f+211,L.oct),lo=L.lo+L.cl*(fbm(x*L.cf+57,z*L.cf+133,2)-0.5)*4+L.dl*smooth(35,60,top-floor),rn=fbm(x*L.ret.f+13.3,z*L.ret.f+87.7,2),rt=1-Math.abs(2*rn-1); // rt 1 on the network's lines
  let k=smooth(lo,lo+0.12,q);const kr=smooth(1-L.ret.w,1-L.ret.w*0.3,rt)*smooth(L.ret.lo,L.ret.lo+0.15,q);if(kr>k)k=kr;const bk=LGR[1],P=PR.back;let t=top-2-6*(1-q);if(bk>0&&!PR_OLD){const lb=lerp(P[2],P[1],bk),kb=smooth(lb,lb+P[3],fbm(x*P[0]+9.1,z*P[0]+53.7,2));if(kb>k){k=kb;t=top;}}const h=reefUp(x,z,floor,t,k),up=LGR[0];
  const hole=floor-lagoonF(x,z,floor,-1e9);LGR[0]=hole>0?0:up;return hole>0?Math.min(h,floor)-hole:h;} // the blue holes lagoonF's (its knolls none with top −1e9)
const CARB={base:-1000,A:30,sp:320,k:0.75};
// A reef's islets (v11.503; the person, 1 Jan 2027, of the view from above: "the small land masses in the east while zoomed in, it looks really odd, like little white squares and such"). To v11.498 a rim at the sea's
// level was a noise of 50 m from 1 m under it to 6 over: crumbs of 20 to 60 m that stood a metre or two out of a tide of 4. Earth's are motus: the storms break the reef's outer edge and heap it up behind, on the side
// the waves strike, over the highest tide; a ridge along the sea and lower ground behind it, a kilometre or so long and a hundred metres or two across, narrow channels (hoa) between one and the next, and the bare flat
// before them, dry at low water. h: the ridge over the reef's top, the ground behind it, m (the tide's highest is TIDE_A1); rg: the ridge, from the edge in, and its half width, m; bch: the beaches' breadth, m; len: the noise
// along the rim that says where they are, m; on: the share of it bare in the wind and out of it; hoa: the channels' noise, m, and half width of it; sea, lag: the edges, shares of the rim's half width, and their wobble
const MOTU={h:[7.8,6.2],rg:[62,30],bch:64,len:1700,on:[0.40,0.62],hoa:[520,0.035],sea:[0.24,0.1],lag:[-0.42,0.28]};
// the height over the reef's top at a point of a rim, all in metres: px, pz the place on the crest's line beside it, so that what is asked there is the same across the rim; q how far outside that line it is; M the rim's half width; x, z the point;
// rn a noise of the flat (-1..1), wind -1 in the lee to 1, top the reef's top, ns the reef's seed. An island's (islandH) and a bank's (region.js rgPlat)
function motuH(px,pz,q,M,x,z,rn,wind,top,ns){const K=MOTU,up=smooth(-8,-1,top),flat=lerp(1.5,0.8,up)*rn;if(up<=0)return flat;
  const n=fbm(px/K.len+13+ns,pz/K.len+41,2),th=lerp(K.on[1],K.on[0],smooth(-0.2,0.9,wind)),on=(n-th)*9;if(on<=0)return flat;
  const w1=vnoise(px/190+7,pz/190+ns)-0.5,w2=vnoise(x/70+3,z/70+ns)-0.5,sea=(K.sea[0]+2*K.sea[1]*w1)*M+14*w2,lag=(K.lag[0]-K.lag[1]*Math.min(1,on))*M+30*w2,hoa=(Math.abs(vnoise(px/K.hoa[0]+71,pz/K.hoa[0]+ns)-0.5)-K.hoa[1])*K.hoa[0];
  const D=Math.min(sea-q,q-lag,on*220,hoa);if(D<=0)return flat;const a=(sea-q-K.rg[0])/K.rg[1],H=K.h[1]+0.6*rn+(K.h[0]-K.h[1])*Math.exp(-a*a/2);return lerp(flat,H,smooth(0,K.bch,D));}
function motuR(R,lx,lz,rw,rr,W,rn,wind,top){const s=R.sc,k=rr/Math.max(rw,1)*s;return motuH(lx*k,lz*k,(rw-rr)*s,W*s,lx*s,lz*s,rn,wind,top,R.ns);} // in a record's own frame: rw its warped radius, rr and W its ring's and half width
const REEF_LEE={D:50,F:120000}; // v11.128 (analysis_archipelago §3.3, §5 #9; v11.127's law): a reef's crest under the sea in its own lee by D·(1 − e^(−fetch/F)) m, the fetch the run of its own shallows upwind — Saya de Malha's west 50–55 m behind 230 km of bank, an atoll's lee a few metres; the platform's (region.js RG_PL_K.leeD, leeF) and the atolls' rims and the barriers alike
// the condition fields, by index in sample().f
const FI={sub:0,flow:1,expo:2,nut:3,turb:4,young:5,heat:6,shel:7,rel:8/* 0.5 flat, 1 a crest, 0 a gully; on land under 0 in a deep valley (REL, v11.477) */,age:9,lime:10,cut:11,pil:12,wth:13},NF=14; // age (v11.294, LAND.md "The ground's age"): log10 of the years the ground's surface has stood
// v11.396 (ROCKS.md), what the rock under it is, read by rockAt (below): lime, 0–1, a reef's limestone and not the volcano's basalt; cut, the metres of volcano that have gone from over it (the rain's wear, a valley, a slide);
// pil, 0–1, erupted under the sea (pillows and glass) and not in the air; wth, log10 of the years the rock itself has lain open to weather (a wall slips and is a fresh face of old rock: its age is young and its weathering old)
// ---------- the clock and the tide ----------
// Mean sea level is 0; the water stands TIDE above it now. One large close moon (PLANET, Moon): semidiurnal tides of 6–9 m on a
// 30 h day — the tide's period is half the lunar day (31.2 h: two a day, ~1.2 h later each day), the range swings from 6 m at
// neaps to 9 m at springs over half a lunar month (13 days). The clock runs at CLOCK_RATE game hours per real second: a day in
// eighty minutes (v11.399; the person, 27 Dec 2026: "it feels too fast … lets double the length of the day"; forty to v11.398), a tide in forty-two, the water at mid-tide on a spring moving ~1 cm a second. It starts at mid-flood on a spring
// (tideAt(0) = 0 and rising), so the first thing the world does is come in. Day and night will run on the same clock (PLANET).
// The intertidal band on the rocks (scene.js addTint) is the spring range, ±TIDE_A1; the wet line follows TIDE.
const DAY_H=30,LUNAR_H=31.2,TIDE_P=LUNAR_H/2,SPRING_D=13,TIDE_A0=3.0,TIDE_A1=4.5; // hours in a day; the moon's day; the tide's period; days spring to spring; neap and spring amplitudes
const DAY_MIN=80,CLOCK_RATE=DAY_H/(DAY_MIN*60); // real minutes in a game day; game hours per real second. A save says how long a day was when it was written (save.js slotDay): the clock and every stamp on it are in real seconds
let clockH=0,TIDE=0; // game hours since boot; the tide now (main.js sets both once a frame)
function tideAmp(h){return lerp(TIDE_A0,TIDE_A1,0.5+0.5*Math.cos(TAU*h/(DAY_H*SPRING_D)));}
function tideAt(h){return tideAmp(h)*Math.sin(TAU*h/TIDE_P);}
function tideRate(h){return tideAmp(h)/TIDE_A1*Math.cos(TAU*h/TIDE_P);} // the rise, as a fraction of a spring's fastest: +1 mid-flood, -1 mid-ebb, 0 at high and low water
// The tidal stream: the ocean's tide moves water as a rectilinear stream along TIDE_A, toward it on the flood and back on the ebb. To v11.279 ours
// deflected it as a cylinder the size of its slope (TIDE_R: twice the speed along the flanks square to the axis, half inside its rim): with ours gone
// the stream is the open ocean's everywhere, until it is bent round every island by rule (the flow's pass). tidalAt gives the stream at full flood
// (rate 1); chunks.js currentOf adds it to the steady current times tideRate.
const TIDE_A=CUR_A,TIDE_U=0.5; // the stream's axis; its speed at mid-tide on a spring, m/s
function tidalAt(x,z,out){out.set(Math.cos(TIDE_A)*TIDE_U,0,Math.sin(TIDE_A)*TIDE_U);return out;}
// ---------- the depth curve: one definition, for the JS and the GLSL (v11.32) ----------
// This was written six times between atmosphere.js, chunks.js and scene.js's shader strings, and had drifted.
// The daylight curve — how much of the surface's light is left at a depth, the number the fog's veil, the ambient, the sun's
// own scale and the shadows all read — measured depth from the tide in the JS and from sea level in the GLSL. The difference
// is the tide over DL_REF: at most 2.2% of the light at spring, nothing below -302 where the curve clamps, so this fixes a
// disagreement nobody could see rather than a look. The person's call (12 Sep): depth is from the water's surface, so the
// shader follows the JS. The shader reads TIDE as uFogW.x (scene.js; main.js writes it each frame with the other clock uniforms).
// The canopy fade (CAN_LO/CAN_HI, canopyFade) that sat here to v11.80 went with the canopy's paint (v11.81, PLANKTON.md §12).
const DL_REF=420,DL_MIN=0.28; // the depth the daylight curve would reach zero at, and its floor
// The deep by day (v11.170, BIOLUM §7.9; the person, 17 Nov 2026: "dark, eye adapts"). To v11.169 the daylight fell linearly to a floor of DL_MIN (0.28) by
// −300 m and stayed there: at −516 m at noon a navy murk, mean 25 of 255; Earth's −500 m in clear water has of the order of a millionth of the surface's light.
// Below `d0` the light now also falls by exp(−(depth − d0)/`L`) — 13% of the curve's at 300 m, 3% at 400, 1% at the pall ground (−540) — and the animal's eye opens
// for it as it does at night (atmosphere.js: the eye reads the light at its own depth too; NIGHT_EYE caps it at ×4 and drains the colour toward a rod's blue-grey),
// so the twilight zone is dim and grey, and the deep below it is dark but for its own lights (the lures, the carcasses, the own light, with their halo since v11.166).
// The water's own glow (the veil's 0.3 floor, the ambient's) fades with it: nothing lights the deep's water. `on` 0 is v11.169's deep; DEEP_U is the shaders' copy.
const DEEP={d0:120,L:90,on:1};
const DEEP_U=new Float32Array([DEEP.d0,1/DEEP.L,DEEP.on,0]);
// The light by depth and by direction (v11.173, WATER.md Part 5 items 4–5 and C; the person, 17 Nov 2026: "go with half for now"). The frame's level fell a quarter
// over the top 100 m and then by two and a half over the next hundred (the old curve: linear to DL_MIN, × the deep's fade below d0, against the eye), so the top
// hundred metres all looked like the surface; and a ray looking up read its daylight 104 m higher (0.4 of the veil's 260 m reach), three times brighter under
// the deep's fade than at the eye, which had opened for its own depth: from 250 m the view up was brighter than from 80 (frame means 128 and 80, seen). Now, with
// `on` (DEEP_U[3], `depth light` on the effects list): the daylight is one exponential, exp(−d/`L`) — with the eye (NIGHT_EYE, opening past ~0.5·L) the frame's
// level is 0.61 at 50 m, 0.45 at 100 (the person's half), 0.33 at 150, 0.25 at 200, 0.14 at 300, about 2% at 540 — floored at DL_MIN only with `dark deep` off;
// a ray's daylight is read `near` m along it (the light a ray gathers comes from within a few extinction lengths of the eye; the colour of the place keeps the
// 260 m); and the veil has a shape by direction, the sea's (the light looking up is one to two orders above the level, the level an order above the light looking
// down, the same shape at every depth: the asymptotic light field) compressed as an eye would — `up` straight up, `dn` straight down, 1 level, by the ray's slope.
const DLIGHT={L:101,near:20,up:1.6,dn:0.5};
function deepK(y){const d=TIDE-y-DEEP.d0;return d>0&&DEEP_U[2]>0?Math.exp(-d/DEEP.L):1;} // the deep's own fade at a height (1 above d0 or switched off)
function daylightAt(y){if(DEEP_U[3]>0){const e=Math.exp(-Math.max(TIDE-y,0)/DLIGHT.L);return DEEP_U[2]>0?e:Math.max(e,DL_MIN);}return clamp(1+Math.min(0,y-TIDE)/DL_REF,DL_MIN,1)*deepK(y);} // v11.173: one exponential with `depth light` on (DLIGHT)
function glowK(y,v){return 0.3*(DEEP_U[3]>0?daylightAt(y):deepK(y))+0.7*v;} // the water's own glow (the veil's and the ambient's 0.3 floor) beside v, the daylight × whatever scales it: the floor faded by the deep (v11.170), by the daylight's own curve with `depth light` (v11.173)
// The planet's own light at a height (v11.163; PLANET, Light, as revised 17 Nov 2026; BIOLUM.md §8), as a share of the noon sun at the surface: the
// physics, not the picture — daylightAt above keeps the game's readability floor (DL_MIN, a listed conflict in PLANET). Read by what decides whether a
// light is worth making (fx.js PHO). The sun by its altitude (sin): over the horizon its height, under it the twilight falling `twi` decades a degree
// from `dusk` at sunset (civil dusk ~3e-5, nautical ~1e-7, then the stars); a full moon `moon` (at half Earth's distance ~4× its moonlight: ~1 lux
// against ~1e5) by moonK, its share of a full moon's light; starlight `star`; through the water tenfold every `dec` m (the island's fed water, where blue
// ~480 nm has Kd ~0.04; ~90 m in the clearest open water). The star's own colour moves this by 4–7 m (PLANET), so it is not a term.
const LIGHT_P={dusk:4e-3,twi:0.35,moon:1e-5,star:1e-8,dec:60};
function lightPhys(sunAlt,moonK,y){const deg=Math.asin(clamp(sunAlt,-1,1))*57.29578,sun=deg>=0?Math.max(LIGHT_P.dusk,sunAlt):LIGHT_P.dusk*Math.pow(10,LIGHT_P.twi*Math.max(deg,-40));
  return (sun+LIGHT_P.moon*clamp(moonK,0,1)+LIGHT_P.star)*Math.pow(10,Math.min(0,y-TIDE)/LIGHT_P.dec);}
// The water's oxygen (v11.96, DEEP.md §2, §9; the person, 10 Nov 2026: the region model's basins decide where the dark is). To v11.95 this was
// CHEMO, a chemocline at -450 under the whole world; the model encloses nothing round ours, so round ours the water is oxic to the floor with
// an oxygen minimum under the island's food (Earth's tropical open oceans have one at 400-900 m without any wall), and a chemocline exists only
// where a basin's sill holds its water (chemoAt, at the end of this file). The table (as a share of the surface's oxygen):
const OXY={photic:-150,top:-450,core:[-500,-800],floor:-1100,min:[0.25,0.5],deep:0.5,G:400,anox:2.4}; // 1 to the light's base; falling to the core's minimum (0.25 where the food rains, the island's fed water; 0.5 in the open basin's) through -500..-800; back to 0.5 by the floor (deep water ventilated from far off). top: the minimum's upper edge — where the open water's life is squeezed up above it (the hunters work that edge: DEEP §2) and the bands the old -450 drew. G: the basins' flood grain (m). anox (v11.108): a silled basin goes anoxic when the food raining onto its sill outweighs the oxygen its inflow brings, by this factor (chemoD below)
// ---------- the sky's clock: the sun, the moon, the weather (v11) ----------
// Day and night run on the same clock as the tide (PLANET, Moon: a 30 h day, bright nights under the big moon). The island is
// tropical (a 26–28 °C mixed layer), so it sits at a low latitude LAT and the sun passes nearly overhead; no axial tilt has
// been decided, so there are no seasons and day and night are 15 h each. Boot is late morning (SOLAR_H0): sunset is 11.5 h
// (31 real minutes) in, and the moon — full at boot, since a spring tide is a full or a new moon and a full one is the better
// first night — rises with it. The moon's upper transit is at local midnight (MOON_T0); the tide's high water follows it by
// half an hour (a lunitidal interval). The moon itself: ~3× Earth's tidal force — 1.44× the Moon's diameter at the Moon's density
// (MOON_R, below; to v11.16 it was drawn at three times the Moon's), twice the Moon's light, drawn brighter as a look (MOONL) — one
// synodic month of 26 days (two springs, SPRING_D 13 apart). East is +x, north is -z (the compass), so the sun rises over the dikes and sets over the
// collapse. Everything here is a function of the hour, deterministic: skyDir gives a body's direction for an hour angle.
const LAT=0.2,SOLAR_H0=11,MOON_T0=19; // latitude (rad); local hour at boot; the moon's first upper transit (clockH)
// The year (v11.83, PLANKTON.md §6, PLANET "Decided 22 Sep 2026"): YEAR_D local days of DAY_H, derived from the star by Kepler (~0.63 Earth years);
// a modest tilt TILT — a big close moon holds the obliquity steady, and at 11.5° N with 15° the sun passes overhead twice a year: a tropical
// year with two mild peaks, not a summer. The sun's declination is TILT·sin(2π·phase), the equinox at phase 0 with the sun heading north;
// the moon and the wanderers keep declination 0 (the moon's orbit's tilt is the moon pass's). The season is the WIND, not the temperature:
// the trades blow harder and steadier while the sun is south (an 11.5° N island's winter, as Earth's north-east trades do) and slacken while
// it is north — seasonAt is +1 at the windy peak, −1 at the still one; weatherAt biases the calms and the showers by it, and the plankton
// (bloomC) deepens the mixed layer and feeds the gold in the windy half, sharpens the deep maximum in the still. Boot is YEAR_P0 of the
// year in: early in the windy half (the sun south of the equator, heading to its southern peak at 0.75). The ledger's capacity does not read the season (census untouched); the swarms of pass 4 will.
const YEAR_D=185,TILT=0.262,YEAR_P0=0.6; // local days in the year; the axial tilt (rad, 15°); the year's phase at boot
function yearPhase(h){const p=(h/(DAY_H*YEAR_D)+YEAR_P0)%1;return p<0?p+1:p;}
function sunDec(h){return TILT*Math.sin(TAU*yearPhase(h));}
function seasonAt(h){return -Math.sin(TAU*yearPhase(h));} // +1 the windy peak (the sun south), −1 the still
// The star and the orbit (v11.17). PLANET decides a late G / early K at ~5300 K and nothing else, so these are placeholders with the
// derivation shown, to be replaced when the planet is put in its place. A 5300 K dwarf has R ~0.85 R☉ and L = R²(T/5772)⁴ ~0.51 L☉; a
// 26–28 °C sea wants about Earth's insolation, so a = √L ~0.71 AU, and the disc is R/a = 1.2× the Sun's apparent size: SUN_R 0.0056
// rad (0.32°; the Sun is 0.27°). The year at that orbit is ~0.65 Earth years, unused: no year is decided, so the stars are the same
// every night and turn with the sun (uStarT). The moon (PLANET: one, ~3× the Moon's tidal force; the lunar day 31.2 h against the
// 30 h day gives an orbit of 26 days, so it sits at about the Moon's distance): tidal force goes as M/a³ and apparent size as R/a,
// so at the Moon's density 3× the force is 3^(1/3) = 1.44× the Moon's diameter whatever the split between mass and distance —
// MOON_R 0.0065 rad (0.37°). Until v11.17 it was drawn at 0.75° (three times the Moon's) as a look; the light MOONL stays the look it
// was (the renderer has no exposure; a moonlit night is drawn as the eye sees it). Not modelled: both bodies run at declination 0,
// so every full moon is exactly antisolar (an eclipse at midnight) and every new moon exactly solar — the moon's orbit wants a few
// degrees of tilt when it is decided (MOON_INC would go into skyDir). The moon still lights the disc from the sun's true direction.
const STAR={T:5300,R:0.85,L:0.51,a:0.71}; // K, R☉, L☉, AU — placeholders (see above)
const SUN_R=STAR.R*0.00465/STAR.a,MOON_R=0.0065,UMBRA_R=0.0122; // apparent radii (rad): 0.00465 is the Sun's from 1 AU; the planet's shadow at the moon (Earth's at the Moon, 0.7°, at the same size and distance)
// Eclipses (v11.17.1; the person kept declination 0): every full moon passes through the planet's shadow at midnight — partial for ~2.3 h
// each side, total for ~0.7 h (the moon moves 0.46°/h against the sun) — and every new moon crosses the sun at noon, total for a few
// minutes since the moon is the bigger disc. discOverlap gives the fraction of a disc of radius a covered by one of radius b at
// separation d (the lens area).
function discOverlap(d,a,b){if(d>=a+b)return 0;if(d<=Math.abs(a-b))return b>=a?1:b*b/(a*a);const x=(d*d+a*a-b*b)/(2*d),y=Math.sqrt(Math.max(0,a*a-x*x));const A=a*a*Math.acos(clamp(x/a,-1,1))+b*b*Math.acos(clamp((d-x)/b,-1,1))-d*y;return clamp(A/(Math.PI*a*a),0,1);}
// The wanderers (v11.17): the system's other planets, seen as steady bright points on the sun's path — with no axial tilt the
// ecliptic is the equator, so they sit on the sun's own track at a fixed elongation east (+) or west (−) of it, for now (a real
// orbit moves them along it over weeks). Non-specific placeholders until the system is designed: an inner one that is the evening
// star, a big outer one, a faint outer one. [elongation (deg, + east), colour, brightness]
/** @type {[number,number[],number][]} */const PLANETS=[[38,[1.0,0.96,0.88],1.0],[141,[0.98,0.92,0.80],0.7],[-73,[0.85,0.90,1.0],0.35]];
function skyDir(ha,out,dec){const c=Math.cos(ha),sl=Math.sin(LAT),cl=Math.cos(LAT),cd=dec?Math.cos(dec):1,sd=dec?Math.sin(dec):0;return out.set(-cd*Math.sin(ha),sl*sd+cl*cd*c,sl*cd*c-cl*sd);} // hour angle 0 at upper transit; declination dec (v11.83; 0 to v11.82: rises east, transits south of the zenith by LAT, sets west): the standard alt-az from latitude, +z south
function sunHA(h){return TAU*((h+SOLAR_H0)%DAY_H-DAY_H/2)/DAY_H;}
function moonHA(h){return TAU*(h-MOON_T0)/LUNAR_H;}
// (v11.33: moonIllum is gone — the lit fraction comes from the sun's and moon's own directions since v11, atmosphere.js updateSky.)
// The weather: trade-wind weather over a warm sea — fair-weather cloud most of the time (cover 0.15–0.6 on a slow noise over
// a few game hours), and now and then a shower cell passing through on the wind (rain 0..1 for half an hour to an hour of
// game time — a minute or so real — under a dark, thicker sky). One function of the hour so it is the same on every visit.
// v11.17.1 adds `wind` — the trades blow about three days in four (Hawaii's figure); the rest are calms, light and variable, on their
// own slow noise: the chop dies to the swell, the spray stops, the clouds hang, and a clear calm night can mist the lagoon at dawn.
// v11.17 adds `cirrus`: the high ice cloud's cover on its own slower noise — not the trades' cloud but the outflow of convection far
// away (the planet has a rain belt somewhere), so it comes and goes on its own and moves with the upper wind.
// v11.87 (CLOUDS.md §2) gives the weather its clocks. The day: over a tropical sea cloud and showers peak in the last hours of the night and at dawn
// (the cloud tops cool by radiation all night and the deck destabilises; the sea's own surface hardly warms by day) and thin by mid afternoon — a
// fifteen-hour night deepens that, so `day` is +1 at local 5 h (two and a half hours before sunrise) and −1 at 20 h. The waves: in the trades the
// weather comes in easterly waves every three to five days — a day or two of thicker deck and squalls, then suppressed clear days (`wave`, −1..1 on
// a noise with ~4-day features). The year: with the sun south the rain belt is far and the trades strong and steady (streets, brief showers, a
// clear upper sky); with the sun north the belt comes near 11.5° N — calms, deeper congestus, and cirrus as the outflow of that convection, so the
// cirrus is the still season's (to v11.86 it was a coin toss, 69% of hours), the congestus deeper (`deep`), the haze whiter with the humidity
// (`hazeK`). `spread`: a full deck without rain at the night's end and in the morning spreads its tops flat under the inversion (stratocumulus from
// cumulus, the morning look in the trades) — the deck's threshold rises less with height.
function weatherAt(h,out){const o=out||{};const s=seasonAt(h),lh=(h+SOLAR_H0)%DAY_H,di=Math.cos(TAU*(lh-5.0)/DAY_H),wv=clamp((fbm(h*0.011+3.3,8.8,2)-0.5)*3.2,-1,1); // the season; the local hour (noon 15, sunrise ~7.5); the day's cycle; the easterly waves
  const w=fbm(h*0.13+22.1,17.3,3),q=fbm(h*0.85+5.1,5.1,2),c=fbm(h*0.055+41.7,9.9,2); // seeds chosen so boot is fair (cover ~0.4) with the first shower a few hours in
  const rt=0.71-0.02*s-0.035*wv-0.025*di;o.rain=smooth(rt,rt+0.07,q); // v11.83: more showers in the windy half; v11.87: on a disturbed day and toward dawn; v11.88: the trigger only — an episode births a shower cell with a place (clouds.js updateCells), whose rain at the camera is the rain
  o.cover=clamp(0.15+1.4*(w-0.32)+0.10*wv+0.06*di,0.08,0.92);o.cirrus=clamp(2.4*(c-0.36)-0.22-0.35*s+0.15*wv,0,1);
  o.wind=Math.max(smooth(0.33-0.06*s,0.46-0.06*s,fbm(h*0.09+77.3,2.2,2)+0.05*wv),o.rain); // rain ~8% of the time; wind 1 the trades, 0 a calm (~25% of the time at the year's mean — v11.83: ~15% at the windy peak, ~40% at the still one, hours at a stretch; a shower is a gust front)
  o.deep=1+0.5*Math.max(0,-s)+0.3*Math.max(0,wv);o.spread=smooth(0.5,0.75,o.cover-0.5*o.rain)*(1-o.rain)*smooth(-0.3,0.6,di);o.hazeK=1+0.5*Math.max(0,-s);
  const st=o.storm=smooth(GALE.th,GALE.th+0.07,fbm(h*0.03+GALE.seed,31.7,2));if(st>0){o.wind=Math.max(o.wind,st);o.cover=Math.min(lerp(o.cover,0.92,st),0.92);o.deep+=0.4*st;}
  o.season=s;o.wave=wv;o.day=di;return o;}
// Gales (v11.383; the person, 22 Dec 2026: "a whirlpool/storms/waves overhaul"). A shower is a few kilometres of cloud for a few minutes: too small and too brief to raise a sea. What does is
// hours of wind over hundreds of kilometres: a surge of the trades, or a disturbance going by. `storm` 0..1 is that: about one in ten game days, half a day
// long (~40 real minutes), over the whole region at once. The wind goes from the trades' 7 m/s to `u` times as much, 20 (Beaufort 8), under a full sky with rain in squalls; the sea follows
// behind it (SKY.sea, atmosphere.js updateSky): `up` game hours to rise, `down` to go. on: cloud('gale') holds one up, for looking.
const GALE={th:0.685,seed:341.5,u:2.9,up:1.5,down:5,rain:[0.2,0.75],on:false};
// The wind (PLANET, Wind and current): one prevailing wind toward WIND_A at WIND_U m/s — the waves travel with it and so do the
// clouds and the rain; the wind blows harder under a shower. Real time, not game time: a cloud crossing the sky at 45× would be
// a film run fast, and the waves are already real-time.
// The upper wind (v11.17): above the trade inversion the wind backs and strengthens — Earth's anti-trades — so the cirrus streams the
// other way and faster; the two decks crossing is the look of a trade-wind sky.
const WIND_U=7.0,WIND_EASE=60,UPPER_A=WIND_A+2.6,UPPER_U=18.0; // WIND_U is the trades'; a calm (weatherAt().wind) brings it to 0.15 of that; WIND_EASE (s, v11.321): the sky's wind follows the weather's over about a minute
// ---------- the clouds and the fog above the water (v11.17) ----------
// What the climate gives (from PLANET, not a look): a small island in a steady trade wind over a 26–28 °C sea, no seasons, no
// continent, no cold current. That is the trade-wind sky — subsiding air with an inversion at ~2 km and under it a deck of small
// cumulus with flat bases at the lifting condensation level, CLOUD_H (~650 m over a warm sea: Hawaii's are 600–900), and tops
// CLOUD_T higher, capped by the inversion; a shower is one of them grown to congestus, its base lower and ragged scud (fractus)
// under it. Cirrus far above (CIRRUS_H), from elsewhere. The island (six hectares, +6 m) is too small to make its own cloud. And
// no sea fog: fog on the sea needs warm air over cold water (Peru, the Canaries, the Grand Banks — a cold current or a cold
// upwelling), or cold air over warm water (sea smoke: arctic outbreaks), or land cooling all night (radiation fog, which a
// six-hectare rim cannot make); warm trade air over a warmer sea, its dew point below the sea's temperature, never saturates —
// Hawaii, Réunion and the Marquesas have none at sea level. What there is instead is haze: sea salt lifted by a Beaufort-4 wind and
// the plankton's sulfate, swollen by the boundary layer's humidity, filling the layer from the water to the inversion (since v11.185, HAZE below:
// visibility ~39 km at the water in the trades, ~70 in a calm, ~10 under a shower; whiter in the lowest degrees of the sky, the layer seen edge-on), spray over the breakers on the windward shore (HAZE.spray, by
// the wave-exposure field at the camera), and under a shower rain and mist to a few km. The two things that could change this are
// not decided and are the person's: a fuming vent above water (vog — a sulfate haze downwind — and steam where hot water meets
// air) and a calm — the trades slackening — under which a clear night could put a dawn mist on the lagoon.
const CLOUD_H=650,CLOUD_T=900,CIRRUS_H=9500,CLD_SHADE=0.85; // the cumulus base and the deck's thickness (the inversion caps it), the cirrus height (m); how much of the beam a cloud takes (v11.87: the shadow at the player and in the shaders, clouds.js)
// CLD_DIFF (v11.292): how much of the light on a face a cloud takes — the beam it stops less what it scatters down through itself. A cumulus (optical
// depth ~25–30, asymmetry 0.85) lets ~1/(1 + 0.75·(1 − g)·τ) ≈ a quarter of the sunlight on its top out of its base as diffuse light, so a face in its
// shadow keeps the sky's light and a quarter of the sun's (the global light under a cumulus' shadow is ~0.2–0.4 of a clear sky's). To v11.291 a cloud
// took CLD_SHADE of everything, the shade lit by the sky alone: the person's dalmatian, 7 Dec 2026. Measured on screen, the same ground from 80 m over
// the stage at noon with and without the shade: 0.155 → 0.21 of the sunlit (the median, after the tone curve); the far island 0.33 → 0.37.
// The beam's share stays CLD_SHADE: the glitter, the caustics, the shafts and the sharp shadows are the beam's.
// v11.374 (the person, 22 Dec 2026: are the shadows under the clouds darker than they should be?): they were. The quarter is of the light, and these numbers are the screen's: the frame is
// written as computed (scene.js, no sRGB step), where a quarter of the light looks a half. Measured, the same dry ground from 130 m at noon in the sun and wholly in the shade: 0.45 of
// the sunlit on screen, which is 0.17 of the light; at 0.55 about 0.6, a third of the light, the middle of what is measured under a cumulus. The open sea hardly moves (0.87: most of
// what is seen of it is the sky).
const CLD_DIFF=0.55;
// SUN_DISC (v11.292): the sun's disc is ~10⁵ times the sky's brightness at noon, past any display, so it is drawn at the display's white in the
// beam's colour (SKYC's sunlight) after the tone curve, and overexposed: whitened by `white` while the haze along the ray (atmosphere.js, the dome:
// 1 − hm) lets more than `clear` of it through, which holds to ~4° up.
// v11.509 (the colour audit): and to the last minute it is the brightest thing in sight. 10⁵ is e^11.5, so the haze has to take that much before the sun is no brighter than the sky beside it; to v11.498 from ~4° down it
// was the beam's own orange on a sky of that orange, and nobody could see it. `low`: a low sun's own colour, a pale yellow, `lowK` of it against the beam's, and white only from `high` (its height's sine); `air` [a, b, c]: the haze along the ray, as an optical depth,
// at which that begins to go to the beam's deep orange (a), has gone (b), and the disc itself is lost in the haze (c). A clear evening's is ~7 at 1° and ~10 on the horizon, so only thick air dulls it; a cloud or a shower
// hides it, as before. `glare`: round it, close to it only, [strength, the cosine's power] twice, for a sun under `gone` (its height's sine; a higher one has its glare from the light itself).
const SUN_DISC={white:1.0,clear:0.3,high:[0.03,0.25],low:[1.0,0.95,0.76],lowK:0.75,air:[9,16,24],glare:[[0.8,3000],[0.3,300]],gone:[0.2,0.42]};
const SUN_GLARE='('+SUN_DISC.glare.map(g=>g[0].toFixed(2)+'*pow(max(cs,0.0),'+g[1].toFixed(1)+')').join('+')+')'; // the glare as the shaders have it (the dome, the far land), by the cosine `cs` from the sun
// v11.87: the deck itself is clouds.js — one field in the wind's frame (streets while the trades blow, the tops leaning downwind, a cap over the giant, whose
// summit at 900 m stands into a deck based at 650: the trades forced up its flank wear a cloud on it all day that swells through the afternoon), read by
// the dome, the sea, the land and the beam at the player alike. Our own island is still too small to make cloud.
let SEA_CHOP=1; // the short waves' amplitude now, 0.25 in a calm to 1 in the trades, to 2 in a gale (v11.383: what it is over 1 raises the long waves too, WAVES' g) (atmosphere.js updateHaze; read by waveH and the wave GLSL's uChop): the swell (L ≥ 20) is from weather far away and keeps running
// The fumarole and the vog (v11.17.1, the person's call of 10 Sep) are struck (v11.86, the person, 23 Sep 2026: the summit read as a "cute little
// volcano", a tutorial zone): the island is a tuff cone now (CONE, below) — a monogenetic vent that erupted once into shallow water and went cold,
// so it neither steams nor degasses. The steam plume (FUME) and the sulfate haze downwind (VOG) went with it; the dawn mist stays.
// A dawn mist on the lagoon (v11.17.1, the person's call): on a clear calm night the rim's flat and the shallow lagoon radiate and cool
// below the sea's mixed layer, and the lagoon's water, warmer than the air over it by dawn, steams — the same evaporation mist a
// tropical mangrove creek makes at first light. It needs all three (clear: cover low; calm: wind low; the sheltered water: the lagoon
// field at the camera), lies a few metres deep (MIST_DAWN.h) and burns off within the hour after sunrise.
const MIST_DAWN={dens:0.020,h:6,from:-3.0,peak:0.0,to:1.2}; // extinction at the water at full mist; its depth; the hours before sunrise it builds from, the peak, when it is gone
// The boundary layer's haze (v11.185, analysis_fog.md §3, §6; the person, 19 Nov 2026: "physical visibility"). The trades' air is mixed from the water to the
// cloud base (CLOUD_H) and continues, damper, between the cumulus to the inversion (CLOUD_H + CLOUD_T); salt and sulfate fill it evenly, and above it the
// air is dry and clean. So the haze is a slab, not a film: `dens` /m from the water to the cloud base, `cl` of it in the cumulus layer, nothing above,
// each edge eased over ±`soft` m — every ray integrates it in closed form (scene.js MIST_GLSL blF), the dome sees it edge-on (mistFar). To v11.184 it
// was 1.7e-4 /m over a scale height of 70 m (a layer every elevated ray passed over) under the radial fog's Gaussian (AIR): a third of the contrast gone by
// 2 km at any height, then clear air — the near too milky, the far too kind, nothing changing with height (analysis_fog §4). 0.9e-4 + the air's own
// Rayleigh is Koschmieder's 39 km at the water, an ordinary trade day. The weather moves it (atmosphere.js updateHaze): the salt is the whitecaps' —
// `calm` of it in a calm, × (1 + `season`·s) in the windy season, followed over `slow` game hours (the coarse salt settles in hours, it is not swept away
// at once); the humidity's `hazeK` (weatherAt); a shower's humidity, × (1 + `wet`·rain); its rain, `rain` /m at full rain (~6 km of sight with the haze), only
// below the shower's base (`rainH`, the deck's drop under a shower: atmosphere.js) and for at most `rainR` m of a ray (the shaft is a cell's, ~1.1–1.6
// km across, clouds.js SHWR — the world beyond it is seen through it, and the sky over it is the cell's base, not rain), the haze's light × (1 − `shade`·rain)
// under it (the cell's shade); and after a shower the air
// washed, × (1 − `wash`) fading over `washH` game hours.
const HAZE={dens:0.9e-4,cl:0.5,soft:60,calm:0.5,season:0.4,slow:6,wet:0.6,rain:5e-4,rainH:420,rainR:1500,shade:0.4,wash:0.4,washH:8,spray:0.0025,sprayH:4.0,glow:0.8,lift:0.3}; // the slab (above); the spray's extinction over the surf and its height; the forward glow toward the light; how far the haze's colour is lifted from the horizon's toward the light
// ---------- the sea surface ----------
// The surface is a sum of directional waves obeying deep-water dispersion (long waves travel faster) with crests sharpened by
// wsh(), on top of the tide. waveH(x,z) is the water level at a point now: the player and creature physics, the surface mesh
// (the wave sum in GLSL, see WAVE_GLSL in scene.js, plus uTide) and the rafts' bob all read it. [wavelength, amplitude, direction].
// The direction is where the wave *travels toward* (the phase is dot(p,dir)·k − ω·t): the swell runs with the wind (WIND_A) and the wind sea fans
// ±0.6 rad round it (v11.42, WATER.md item 1: to v11.41 the swell ran toward 0.35 — dead against the wind and the caustic's ripple trains — and the rest to every quarter).
// The long swell (v11.45, WATER.md G, the person's answer 14 Sep: "maximum compatibility and most believable"): 150 m, 0.30 m, period 9.8 s, from a far
// storm upwind in the trade belt (within 0.08 rad of WIND_A), so it strikes the flank the exposure field already gives surf, cones and spray to — a
// swell from another belt would put the surf on a shore the geology says is a lee. Last in the table so the caustic's carry (CAU_SWELL), the
// spray and the audio, which index the first entries, keep the 46 m as "the swell"; every sum reads the whole table. Drawn to ~1.4 km by the grid.
// v11.46: the 46 m swell is two trains at ±0.15 rad of 0.28 (the person on v11.45: the rows "could be a little less row-like"): a swell has a directional
// spread, so its crests are ~150 m long and the sea is a lattice of lozenges rather than rulings to the horizon; 0.56 where they meet, 0.4 rms — the same sea.
// The first CAU_SWELL entries carry the caustic's ripples (both 46 m trains, the 29 and the 15 now; the 8.5 dropped out of the carry, a centimetre of it).
// g (v11.383): how much more of a long wave a full gale raises. 20 m/s blowing for hours over an open sea: ~5.5 m from trough to crest at the significant height (WMO's "very rough"), most of it
// in waves of 100-150 m, 9-10 s apart. The table has them already, so a gale is the same seven waves, grown: the 150 m over four times, the 46 m over three, the 29 by half; the wind sea hardly
// (the trades have it as steep as it stands already; doubled, it drew a weave over the sea from 300 m up: seen). Each stays under the steepness it would break at. No wave more, and no uniform: everything that reads the chop has the gale.
const WAVES=[[46,0.28,WIND_A-0.15,1,1,2.3],[46,0.28,WIND_A+0.15,-1,-1,2.3],[29,0.32,WIND_A-0.19,-1,0,0.6],[15,0.18,WIND_A+0.36,0,0,0.6],[8.5,0.11,WIND_A-0.49,1,1,0.15],[6,0.06,WIND_A+0.56,-1,-1,0.1],[150,0.30,WIND_A+0.08,1,0,3.4]].map((w,i,W)=>{const k=TAU/w[0];return {L:w[0],A:w[1],dx:Math.cos(w[2]),dz:Math.sin(w[2]),k:k,w:Math.sqrt(9.8*k),ph:w[2]*7.3,sw:w[3]||0,set:w[4]||0,g:w[5]||0,ar:w[0]<20?-1:W.slice(0,i).filter(q=>q[0]>=20).length};}); // ar (v11.491): which of the long waves it is, for the maps of when they arrive (arrive.js); -1 a short one
const WAVE_AMP=WAVES.reduce((a,w)=>a+w.A,0),GALE_AMP=WAVES.reduce((a,w)=>a+w.A*w.g,0); // the crests' height with every wave at its top, in the trades; what a full gale adds
let SEA_TOP=WAVE_AMP; // that height now (updateHaze)
// The crests are sharpened, so a wave's mean lies WSH_MEAN (scene.js) of its height under the tide, and what is drawn far off is that mean. A gale's share is raised back by it (galeUp), or the
// sea would stand 0.6 m lower to the horizon in a storm, and the far sea with it.
const galeUp=(w,s)=>w.g?-WSH_MEAN*(1-1/(1+w.g*s)):0;
// The wind sea short-crested (v11.292, GLOBE §11.4 3). Each wave above is one sine, so its crests run straight to the horizon, and from height a crest that
// points at the eye is a line the light draws to 1.5 km: seaRough (scene.js) keeps a component in the light while its phase turns slowly a pixel, and along
// a crest it does not turn at all. The person's picture of 7 Dec, stripes running to a point on the horizon, is the 15 m wave's crests (WIND_A+0.36−π/2;
// found from 28 m at 19 h by their angle, and a warp of the ripples' tile, tried first, left them as they were). A wind sea has a directional spread of
// ~±30° and crests two or three wavelengths long; a swell's are long, and stay so. So the wind sea (L < 20) is read at a warped point, p + W(p): W two slow
// sines a component (SEA_WARP: [amplitude m, wavelength m, direction rad, phase]), its slope 0.13 rms and ~0.25 at most, so a wave's local heading and
// length wander by ±~8° and ±13% and its phase along a crest turns by π every ~3–4 wavelengths. Static: the crests run through it, forming and breaking.
// Every sum reads it (seaWarp here, scene.js swGLSL there), the slopes with its Jacobian.
const SEA_WARP=[[3,127,0.31,0.4],[3,173,2.49,2.2],[3,149,1.02,5.1],[3,193,2.87,3.3]].map(w=>({a:w[0],k:TAU/w[1],dx:Math.cos(w[2]),dz:Math.sin(w[2]),ph:w[3]})); // the first two move x, the last two z
// The long waves wander too (v11.375; the person, 22 Dec 2026: the sea "at different heights while flying, can look like tiling"). The four of 20 m and over were
// straight sines still, and the two 46 m trains ±0.15 rad apart are a lattice, 46 m by 154, to the horizon: from 400 m to 3 km up the sun's or the moon's
// glitter drew it as a basket's weave. Each is now read sw·δ(p) metres further along its own way: δ three slow sines (SWELL_WARP, as SEA_WARP's rows), its
// slope 0.12 rms, so a crest's heading wanders ±7° and its spacing ±12% over a few hundred metres; the two trains the opposite ways, so where they meet changes.
// The two shortest, 8.5 and 6 m, crossed in a plaid from 150 to 900 m up for the same reason (seen with each of the trains off in turn): SEA_WARP's turns are
// twenty of their lengths. CHOP_WARP is theirs, on top of it, slope 0.16 rms.
const SWELL_WARP=[[5.5,330,2.05,0.9],[9,570,0.62,3.7],[14,890,1.38,5.3]].map(w=>({a:w[0],k:TAU/w[1],dx:Math.cos(w[2]),dz:Math.sin(w[2]),ph:w[3]})),CHOP_WARP=[[1.1,43,0.85,1.7],[1.7,67,2.62,4.4]].map(w=>({a:w[0],k:TAU/w[1],dx:Math.cos(w[2]),dz:Math.sin(w[2]),ph:w[3]}));
function swellWarp(x,z,W){let d=0;for(let i=0;i<W.length;i++){const w=W[i];d+=w.a*Math.sin((x*w.dx+z*w.dz)*w.k+w.ph);}return d;}
// Sets (v11.375): bent alone, two trains still cross at one strength and show as a net. The wander moves their strength too, WARP_SET of the amplitude a metre of
// it: where one of a pair runs high the other runs low, so the sea goes in groups, as it does, and the sum of a pair's amplitudes stays what it was to 5 cm
// (the far sea lies under the deepest trough by it: horizon.js). The 29 and the 150 m have no pair and keep theirs.
const WARP_SET=[0.03,0.3];
const _swp=new Float64Array(2);
function seaWarp(x,z,o){const W=SEA_WARP,a=W[0],b=W[1],c=W[2],d=W[3];o[0]=x+a.a*Math.sin((x*a.dx+z*a.dz)*a.k+a.ph)+b.a*Math.sin((x*b.dx+z*b.dz)*b.k+b.ph);o[1]=z+c.a*Math.sin((x*c.dx+z*c.dz)*c.k+c.ph)+d.a*Math.sin((x*d.dx+z*d.dz)*d.k+d.ph);return o;}
const GRAV=9.8; // 1 g, 1 unit = 1 m (PLANET.md); what pulls a body back down once it is out of the water. Was 14 to v9.3.
function wsh(s){return 2*Math.pow((s+1)*0.5,1.7)-1;}
// Shoaling, breaking and shelter (v11.44, WATER.md D). Each wave's amplitude at a point is its deep-water amplitude × Green's law as the floor
// comes up (the energy flux held as the group slows: (L/2d)^¼ once the water is shallower than half the wavelength, capped at WAVE_SHOAL_MAX),
// × the place's wave energy (WF: the wind sea by it whole, the swell by half — the swell wraps the island, the chop does not; 1 on the struck
// flank, 0.35 in the lee, a quarter of that inside the lagoon; far.js wmFill from the expo and shel fields), and no more than WAVE_BRK × the
// water depth — the breaking limit H/d 0.78, past which the crest is white water (the surface's foam). The wavelength does not shorten: that is
// a phase integral along the wave's path, not a local factor, and a local k(d) would scramble the phase. The depth is the blurred floor map
// (far.js wmFloor, ~70 m) plus the tide, so the surf zone is a band along the shore where the map says the water is shallower than a wave or
// two; at the strand itself the amplitude goes to nothing and the water stands at the tide — no more puddles winking on the sand. Every wave
// sum reads waveFac: this, the GLSL (scene.js WAVE_GLSL, the surface, the kelp's fold, the rafts, the fog's level) and the caustic's carry.
const WAVE_BRK=0.39,WAVE_SHOAL_MAX=1.6; // the breaking limit as amplitude over depth (H/d 0.78); the most Green's law may raise a wave
// The place's wave energy (v11.46; far.js wmFill writes it into the floor map's green). v11.44 read it off the *expo* field, which is a shore field — zero
// wherever the water is deeper than 30 m — so the open sea had 35% of its chop and two thirds of its swell everywhere (measured 14 Sep: 0.35 at every
// azimuth at r 1000). The sea is full on the open water; what takes from it is the lagoon's shelter (shel). To v11.279 ours' wind shadow too (LEE: a
// band downwind of the origin), struck with ours (TETHYS.md): an island's lee on the open sea comes back for every island by rule, beside its shelter
// (shelterBuild), when the waves' pass is built.
function waveEnergy(x,z,s){return 1-0.75*s.f[FI.shel];}
const _wfac=new Float32Array(WAVES.length*2);
function waveFac(x,z,out){let d=Math.max(wmFloor(x,z)+TIDE,0.05);const rk=reachAt(x,z,_rch);if(rk>0)d=lerp(d,Math.min(d,Math.max(RCH.w*(TIDE-_rch[1]),RCH.wmin)),rk);const am=arrAt(x,z),wf=wmWave(x,z),cap=WAVE_BRK*d,gl=WARP_SET[0]*swellWarp(x,z,SWELL_WARP),gs=WARP_SET[1]*swellWarp(x,z,CHOP_WARP),gk=Math.max(SEA_CHOP-1,0);for(let i=0;i<WAVES.length;i++){const w=WAVES[i];const a=w.A*(1+w.set*(w.L<20?gs:gl))*(w.L<20?Math.min(SEA_CHOP,1)*wf:0.5+0.5*wf)*(1+w.g*gk)*Math.min(Math.max(Math.pow(w.L*0.5/d,0.25),1),WAVE_SHOAL_MAX)*(am>0?w.ar<0?ARC.s:ARQ[w.ar]:1);out[i]=Math.min(a,cap);out[WAVES.length+i]=Math.max(0,(a-cap)/cap);}return out;} // out: the amplitude now per wave, then the breaking excess per wave
function waveH(x,z){const f=waveFac(x,z,_wfac),am=ARR_C[3]?ARC.m:0,q=seaWarp(x,z,_swp),qx=q[0],qz=q[1],sd=swellWarp(x,z,SWELL_WARP),se=swellWarp(x,z,CHOP_WARP),gk=Math.max(SEA_CHOP-1,0);let h=TIDE;for(let i=0;i<WAVES.length;i++){const w=WAVES[i],px=w.L<20?qx:x,pz=w.L<20?qz:z;const p=(px*w.dx+pz*w.dz+w.sw*(w.L<20?se:sd))*w.k-w.w*t+w.ph;h+=f[i]*(wsh(am>0&&w.ar>=0?arrSin(p,w.ar,am):Math.sin(p))+galeUp(w,gk));} // v11.491: a long wave as it gets here (arrive.js)
  const rk=reachAt(x,z,_rch);if(rk>0){const S=waySea(x,z,_rch,rk);h+=S.up;if(!S.wet)return wayPool(_rch)?_rch[1]:Math.min(h,_rch[0]-0.5);} // v11.476 (reach.js): a wave's run up the shore; and where the sea has no way in, a pool at its lip or no water
  return WHIRL.on?h-whirlDip(x,z):h;} // the wind sea at the warped point (SEA_WARP), the long waves and the two shortest by theirs (SWELL_WARP, CHOP_WARP)
// What a wave does to a body in it (v11.383): the water goes round in circles under a passing crest, forward on it and back in the trough, less with the depth (e^-kd): in the trades a third of a
// metre a second at the face, in a gale two or three, still a metre at 30 m down. The long waves only (L >= 20: a body is not moved by a ripple), out in m/s; nothing at the floor's face, up or down.
const ORB_D=70,ORBV=new THREE.Vector3(),_orb=new Float64Array(WAVES.length*2);
function orbitAt(x,y,z,fl,out){out.set(0,0,0);if(TIDE-y>ORB_D)return out;const f=waveFac(x,z,_wfac),am=ARR_C[3]?ARC.m:0,sd=swellWarp(x,z,SWELL_WARP),n=WAVES.length,kb=smooth(0,4,y-fl);let h=TIDE;
  for(let i=0;i<n;i++){const w=WAVES[i];if(w.L<20)continue;const p=(x*w.dx+z*w.dz+w.sw*sd)*w.k-w.w*t+w.ph,s=arrSin(p,w.ar,am);_orb[i]=s;_orb[n+i]=arrCos(p,w.ar,am);h+=f[i]*wsh(s);}
  if(WHIRL.on)h-=whirlDip(x,z);const d=Math.max(h-y,0); // under the wave over it, not under the tide; and up and down as the sharpened face goes (wsh's slope), so what floats stays afloat
  let gx=0,gz=0;for(let i=0;i<n;i++){const w=WAVES[i];if(w.L<20||w.k*d>4)continue;const e=f[i]*Math.exp(-w.k*d),u=e*w.w,q=e*w.w*_orb[n+i]*1.7*Math.pow((_orb[i]+1)*0.5,0.7);let kx=w.k*w.dx,kz=w.k*w.dz,kl=w.k;if(am>0){const g=arrSlope(w.ar);kx+=am*g[0];kz+=am*g[1];kl=Math.hypot(kx,kz)||w.k;}out.x+=u*_orb[i]*kx/kl;out.z+=u*_orb[i]*kz/kl;out.y-=q;gx+=q/w.w*kx;gz+=q/w.w*kz;} // v11.491: along the way the wave goes here
  out.y=(out.y+out.x*gx+out.z*gz)*kb;return out;} // the last two: carried along the slope as well as lifted by it
// ---------- land ----------
// Ground above 0.5 is the strand at mean sea level; with the tide the water's edge walks ±3–4.5 m up and down it twice a day.
// 1 inside a sector of half-width hw around centre c (angles wrap), fading to 0 over the last `fade` radians
function sectorW(a,c,hw,fade){const x=a-c;let d=x<TAU&&x>-TAU?x:x%TAU;if(d<0)d+=TAU;if(d>Math.PI)d-=TAU;return smooth(hw,hw-fade,Math.abs(d));}
// ---------- the islands as records (v11.61) ----------
// The archipelago (the person, 15 Sep 2026: one chain south-west along the rift axis; since v11.102 the region model's members, region.js). An island is a
// record: where it stands, how it is turned, its radial scale, and every number its geology had as a constant to v11.60 — the shield's
// profile as steps, the terraces, the rim and the lagoon, the rift arms, the lower flank (to v11.279 ours' collapse, dikes, fissure and flank cone
// too). islandH() is the old sample() body in the island's own frame; sample() takes the smooth max of every island in reach over the
// basement (the model's floor since v11.102; the basin and the sill to v11.101), and the conditions from the island that stands highest there
// (v11.102: the seamount effect blended over every record in reach). Each record has its own noise offset (ns).
// v11.62 (ARCHIPELAGO step 2): the kit's last radii that were ours by constant are the record's now — riftR (the rift arms' radial extent), the
// shelf edge (read off the terraces' band), the upwelling's fade (fade, in rw) — and a record without a rim has no lagoon; `land` is the term the
// kit lacked, the subaerial shield (islandH, below).
// v11.102 (GLOBE §8 step 5): region.js pushes the model's members at load (rgBuild; to v11.279 after ours and the giant, written here), each with
// its state, a bound table (hi, hiS, quiet) and angular tables (an); `core` is the radius inside which the floor is not computed.
// v11.148 (the performance pass): every record one shape. A record is made by recNew — every key any record carries, in one order, none of them
// set — and filled from there (region.js rgRecord), so the engine sees one kind of object wherever a
// record is read. To v11.147 the fifteen records had seven shapes (each builder added its own keys in its own order), and past four the engine
// gives up on a read's fast path: every `R.x` in sample() and islandH was a lookup by name (sample() 30% slower near the islands for it). A key
// a record lacks reads undefined as before; a new key goes in this list (test/records.js fails on a record with a key outside it, or a key
// deleted: set it undefined instead)
/** @typedef {{id:any,x:any,z:any,rot:any,sc:any,ns:any,state:any,age:any,asq:any,sat:any,h0:any,prof:any,terr:any,rimR:any,rimW:any,rimH:any,lagH:any,patch:any,rifts:any,riftR:any,flank:any,fade:any,reach:any,core:any,land:any,barrier:any,isl:any,apr:any,carb:any,bare:any,knob:any,arm:any,lobe:any,lmax:any,lbR:any,lbG:any,bite:any,btR:any,rdg:any,cny:any,rdgR:any,rdgF:any,hi:any,hiS:any,quiet:any,an:any,rimM:any,sh:any,vly:any,coll:any,cfan:any,hops:any,rng:any,ws:any,dead:any,jt:any,shf:any,nl:any,slp:any,sls:any,sli:any,cone:any,_c:any,_s:any}} Rec — a record's every key (recNew), closed: the type checker flags a key misspelt or added later (v11.193, test/types.js) */
/** @returns {Rec} */function recNew(){return {id:undefined,x:undefined,z:undefined,rot:undefined,sc:undefined,ns:undefined,state:undefined,age:undefined,asq:undefined,sat:undefined,h0:undefined,prof:undefined,terr:undefined,rimR:undefined,rimW:undefined,rimH:undefined,lagH:undefined,patch:undefined,rifts:undefined,riftR:undefined,flank:undefined,fade:undefined,reach:undefined,core:undefined,land:undefined,barrier:undefined,isl:undefined,apr:undefined,carb:undefined,bare:undefined,knob:undefined,arm:undefined,lobe:undefined,lmax:undefined,lbR:undefined,lbG:undefined,bite:undefined,btR:undefined,rdg:undefined,cny:undefined,rdgR:undefined,rdgF:undefined,hi:undefined,hiS:undefined,quiet:undefined,an:undefined,rimM:undefined,sh:undefined,vly:undefined,coll:undefined,cfan:undefined,hops:undefined,rng:undefined,ws:undefined,dead:undefined,jt:undefined,shf:undefined,nl:undefined,slp:undefined,sls:undefined,sli:undefined,cone:undefined,_c:undefined,_s:undefined};}
// The records' own data on shapes of their own (v11.197; the person's GC pauses, analysis_project.md). V8 gives an object literal the shape of every
// object whose keys begin the same way — {n: …} is every counter in the game — and keeps a field of decimals unboxed; when one of them first holds a
// decimal where the others held integers, the field's storage changes and V8 retires the shape, and the objects made before keep the retired one. A
// read of such an object never misses (its handler is cached), so the object is never moved, while the optimiser takes no feedback from a retired
// shape: islandH was thrown out of optimised code 25 times in 200,000 samples and stayed in the baseline tier, where every decimal is a new heap
// object — 2 KB of garbage a sample() and twice the time (3.1 against 1.6 µs; L.gully.lee, the gullies on {n, lee}). So every plain object a record
// holds is rebuilt on RDATA's prototype, a tree of shapes no other object shares, each field first set undefined — which V8 stores as any value from
// the start, so no storage change is to come and no shape is retired (recNew does the same for the record). recSeal at the end of region.js's load.
const RDATA={};
function rdata(o){if(!o||typeof o!=='object')return o;if(Array.isArray(o)){for(let i=0;i<o.length;i++)o[i]=rdata(o[i]);return o;}
  if(Object.getPrototypeOf(o)!==Object.prototype)return o; // a typed array, a three.js object, one already rebuilt
  const c=Object.create(RDATA),K=Object.keys(o);for(const k of K)c[k]=undefined;for(const k of K)c[k]=rdata(o[k]);return c;}
function recSeal(R){for(const k in R){const v=R[k];if(v&&typeof v==='object')R[k]=rdata(v);}}
// v11.280 (TETHYS.md, the person, 3–4 Dec 2026): every record is the model's, pushed at load (region.js rgBuild). To v11.279 ours and the giant
// were written here by hand (September's numbers: ours a rim at the origin with its collapse, dikes, fissure and cone; the giant 18 km south-west)
// and the model was tuned to pass through them. Reach: past this radius (unwarped) a record is not computed — its flank 300 m or more under the
// floor's highest hill there, and smax exact past its knee
/** @type {Rec[]} */const ISLANDS=[];
// The ground's age (v11.294, LAND.md "The ground's age"): log10 of the years since the surface was made or bared — a flow, a slide's scar, a
// valley's wall — from the record. A shield's land carries its ages (region.js rgRecord, L.ag, from the state's row): the flanks a mosaic of flows
// by the comb of slots round it (each slot's age its own draw in b, older by off away from the rifts and by coast toward the shore: more flows
// cross the upper flanks near the rifts), the last flows (fl), the caldera's floor (cd), the rift arms (rf); an old shield's are its shield's end.
// Earth's: 90% of Kilauea's surface younger than 1.1 kyr, of Mauna Loa's than 4 kyr; Mauna Kea's last flow 4.5 kyr, Hualalai's 1801; Kaua'i's
// planezes ~4 Myr. A caldera's floor and its overflows to cdW of its wall's width past the rim (Kilauea's summit under its overflows and tephra).
// A valley's walls and floor are renewed by its slips and floods (vly by the cut's depth over vlyD m: a deep valley's floor); a slide's scar is the
// slide's age. The sea's floor away from the records: the crust's (sea; nothing reads it). woodAt reads the development from it (AGE_D, below).
// The flanks' mosaic (flowAge): the comb's slot coordinate fq warped by a kilometre's noise (wand slots across), so each flow field meanders and
// varies in width, and cut along its length into pieces (nb over the land's radius, each slot's own offset, the same noise) — a flow stops where it
// stops and the next one down is another's — each piece's age its own draw in b; older off the rifts (off × the rift sector's lack, fw), toward the
// coast (coast × u) and in kipuka along some seams between flows (edge, flowKip). Each seam stands at its own place in its slot (flowSeam: skew of
// the slot's width about its middle), so the flows run 0.3–1.7 slots wide — with every seam mid-slot the summit wore even stripes, the spokes v11.151
// struck — and wanders across the slope by lobe metres over ~1/lf (kq: slots a metre across at that radius), a flow's lobed margin; the kilometre's
// warp alone left them ruler-straight. Near the summit, where a slot is a few metres, the blend is the slot's half and the seam mid-slot (the
// caldera's floor and overflows lie over it). v11.294's first try was one age a slot from summit to shore: a sunburst.
// v11.295 (the person, 8 Dec 2026: "up close it just feels like a brown color palette swap"): a flow's margin is metres wide, not a quarter of a slot
// (a slot is hundreds of metres; v11.294 blended over 130 m and more, the radial pieces over kilometres) — every margin, seam and toe ew metres
// either side, about a cell's grid step (4.5 m), so the near draws it from one vertex to the next; the margins and toes wander by lobe metres at
// ~1/lf down to ~1/(lf·2^(lo−1)) (lo octaves: lobes and toes tens of metres across). Continuous still (a ramp over 2·ew, test/age.js); the near's
// wood reads its fields at the tree as the far's does (chunks.js), so a margin between two grid points no longer splits a tree from its far copy.
// The seams' older strips (edge) are kipuka of their own width now: em at most either side of a seam, half the seams none (to v11.294 every seam
// a sixth of a slot). Each piece also carries its thickness's draw (k) and its kind's (a: 'a'ā or pāhoehoe), the relief's (islandH, AGE.rl).
const _fp={p:0,k:0,a:0},_fa={p:0,k:0,aa:0,d:0,ln:0}; // flowPiece's piece (p its age's draw, k its thickness's, a its kind's) and flowAge's by-products for islandH's relief: the same, blended, the metres to the flow's nearest side margin (d) and the margins' lobe noise (ln, −1…1)
function flowSeam(i,ns,b){return clamp(0.5+AGE.skew*(hash((i+11)&255,86+ns)-0.5),b,1-b);}
function flowPiece(j,v,ns,b){const w=v+hash(j,85+ns)-0.5,k=Math.floor(w),a=(j+37*k)&255,t=smooth(0.5-b,0.5+b,w-k); // a blend's far side only where it weighs
  if(t<=0){_fp.p=hash(a,81+ns);_fp.k=hash(a,87+ns);_fp.a=hash(a,88+ns);return;}const a2=(a+37)&255;if(t>=1){_fp.p=hash(a2,81+ns);_fp.k=hash(a2,87+ns);_fp.a=hash(a2,88+ns);return;}
  _fp.p=lerp(hash(a,81+ns),hash(a2,81+ns),t);_fp.k=lerp(hash(a,87+ns),hash(a2,87+ns),t);_fp.a=lerp(hash(a,88+ns),hash(a2,88+ns),t);}
function flowKip(d,i,ns,kq,b){const w=Math.min(0.3,AGE.em*kq)*Math.max(0,2*hash((i+29)&255,89+ns)-1);return w>0?smooth(w+b,w-b,d):0;} // a seam's kipuka: older ground w either side of it (in slots), sharp-sided
function flowAge(G,fq,u,fw,lx,lz,ns,kq,LR,ew){const n=fbm(lx*AGE.wf+71+ns,lz*AGE.wf+29,2)-0.5,ln=(fbm(lx*AGE.lf+13+ns,lz*AGE.lf+57,AGE.lo)-0.5)*2,kv=AGE.nb/LR,
    q=fq+AGE.wand*n+AGE.lobe*kq*ln,v=u*AGE.nb+AGE.wand*n+AGE.lobe*kv*ln,c=q-0.5,i=Math.floor(c),x=c-i,b=Math.min(0.5,ew*kq),bv=Math.min(0.5,ew*kv),s=flowSeam(i,ns,b),tc=smooth(s-b,s+b,x);
  let p,k,a;if(tc<=0||tc>=1){flowPiece((tc<=0?i:i+1)&255,v,ns,bv);p=_fp.p;k=_fp.k;a=_fp.a;}else{flowPiece(i&255,v,ns,bv);const p0=_fp.p,k0=_fp.k,a0=_fp.a;flowPiece((i+1)&255,v,ns,bv);p=lerp(p0,_fp.p,tc);k=lerp(k0,_fp.k,tc);a=lerp(a0,_fp.a,tc);}
  const d0=Math.abs(x-s),d1=x+1-flowSeam(i-1,ns,b),d2=flowSeam(i+1,ns,b)+1-x,e=Math.max(flowKip(d0,i,ns,kq,b),flowKip(d1,i-1,ns,kq,b),flowKip(d2,i+1,ns,kq,b));
  _fa.p=p;_fa.k=k;_fa.aa=a;_fa.d=Math.min(d0,d1,d2)/kq;_fa.ln=ln;
  return lerp(G[0],G[1],p)+G[8]*(1-fw)+G[9]*u+AGE.edge*e;}
// The relief (v11.295, AGE.rl): a young flow stands on the ground it buried. Its thickness its own draw in t (Hawai'i's pahoehoe sheets 1–5 m once
// inflated, its 'a'a 2–10 m: Mauna Loa's 1984 flows 3–10 m), at its margins and toes a front over 2·ew (the angle of repose's ~35–45° for the
// thicker), falling with its age from all of it at y[0] to none at y[1], log-linearly — so at a margin the younger stands over the older by its
// thickness times their ages' difference over the window: a flow of years on ground of 8 kyr all of it, two flows of an age about level (Earth's
// stack: the younger on top). The ground of y[1] and older is the reference — the old shield's integrated surface, its own flows' margins mantled
// by ash, soil and the flows that lapped them (an estimate, not a measurement). Its surface by its kind ('a'a,
// a: its draw, aaU more of it downslope, as a pahoehoe flow turns 'a'a as it cools and speeds), as young as its own age says: 'a'a a rubble of
// clinker (aa m at ~1/aF: a cell's grid draws it as broken facets) with levees (lev m, 1–14 m in from its side margins: the channel's walls), pahoehoe
// low billows and tumuli (pa m at ~1/pF). None on a caldera's floor (a lake's flat crust), in a valley or a slide's scar, nor within cst m of the shore.
// A margin's half-width is ew or fr of the thickness that steps there, whichever is wider (a front ~40° on average, its steepest ~50°: in the
// record's own metres, so over its scale). The last flows (L.flows) are sharp-sided tongues lft of L.flows.h thick (3.5–8.5 m on a shield still
// building), on the relief of what they buried.
const AGE={act:{b:[2.3,3.4],off:0.6,coast:0.5,fl:[0.3,2.3],cd:[0.5,1.5],rf:[1,2.5]},post:{b:[4,5.2],off:0.3,coast:0.3,fl:[2.5,4],cd:[3,4],rf:[3,4.5]},vly:[3,4.5],vlyD:[10,250],cdW:4,edge:0.3,em:30,skew:0.7,lobe:40,lf:0.004,lo:4,wf:0.0011,wand:1.6,nb:3.2,ew:3,fr:0.6,lft:[0.35,0.85],sea:7.5,
  rl:{t:[2,7],y:[0.5,3.9],lev:1.5,aa:0.9,aF:0.25,pa:0.6,pF:0.07,aaU:0.35,cst:12}};
// Where a reef's fill meets the old volcano standing out of it (v11.400): a lagoon's sand lies to a level and thins to a feather edge, so its cover comes in over its first d m of depth, and the rock is the volcano's own until the reef over it is 4 to 12 d thick. To v11.398 all of it
// changed at once where the depth passed 0: a switch no grid follows, so the edge of each outcrop was a zig-zag from point to point, and its rock went from the reef's pale to basalt just inside it, a pale rim (the person, 28 Dec 2026, on m122's lagoon)
const LAG_FE={d:0.25};
const _islNew=()=>({isl:0.5,bare:0.5,carb:0.5,h:0.5,hs:0.5,rw:0.5,cw:0.5,young:0.5,age:0.5,heat:0.5,lag:0.5,rise:0.5,rimK:0.5,rimA:0.5,pass:0.5,shelfEdge:0.5,upW:0.5,expoW:0.5,lime:0.5,gone:0.5,ws:0.5,wth:0.5,sand:0.5,rock:0.5}),_islA=_islNew(),_islB=_islNew(),_islC=_islNew();let _wbl=false; // the islands' intermediates for the fields: the winner's and a spare, reused (nothing allocates per sample) — v11.148: both one shape from the start, every field a double (the 0.5s are never read: islandH or sample()'s open-water line writes each before it is; integers here made the engine re-type the fields mid-run, a tenth slower)
// ---------- a growing volcano's land: lava in steps, and its cones (v11.477, ARCHIPELAGO.md "A young coast's ground") ----------
// To v11.477 the land of a growing volcano was lumpy by a noise in the angle round it (islandH's aw): mounds ~26 m high and ~140 m across, 1.2 with 10 m of
// their own on every km² of the shore in the person's picture, where Earth's young islands have 0.03–0.18. What such ground really is: flows, one on another, each a
// tongue with a steep edge and a steep front, so the way down is in steps (Kona, El Golfo). lavaStep(a, r, sc, hs, sl, ns): that, in metres over the plain slope.
// Each set in LVS.k is a stack of sheets, one edge every dz m of fall, T m high (lo, hi, by a noise over ~1 km); its line is drawn out into tongues by a noise of the
// angle and the way down (n: how many of its cells go round the island, a multiple of 256 so it closes on itself; l its length down the slope, m; A how many edges'
// spacing it moves one, B the same of a noise four times finer). Between two edges the ground lies out as much as the edge took, so nothing is dammed: no closed
// hollow. An edge is as wide as its height asks (fr of it either way, ~44°) whatever way it runs, since the noise gives its slope too (vnoiseG); behind its lip a
// levee (lev of its height, up m from the edge to its top, to where it is gone). lo: the heights over the sea it comes in by, so the shore's own ground and all under it stay; old: what is left
// of it on ground the flows have not covered for 8,000 years; hill: how much of the old rolling noise it takes the place of. _lvs: the edge nearest the last point, for what will stand
// on it (ledges.js): T its height, d the metres from it (over 0 behind the lip); cut the valley's depth there, scar how far down a slide's side it is (0 the rim, 1 the floor), down the metres the slide took
const LVS={k:[{dz:32,T:[3,13],n:768,l:2000,A:1.15,B:0.24},{dz:11,T:[0.8,4.6],n:2048,l:520,A:1,B:0.2}],fr:0.52,lev:[0.2,1,4,15],lo:[5,16],old:0.85,hill:0.8,keep:[5,14],low:0.4,top:[60,150],sea:[0.97,0.84]},_lvs={T:0.5,d:0.5,cut:0.5,scar:0.5,down:0.5},_vnG={v:0.5,x:0.5,y:0.5};
function vnoiseG(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),X=xi&255,Y=yi&255,p0=perm[X]+Y,p1=perm[X+1]+Y,a=permF[p0],b=permF[p1],c=permF[p0+1],d=permF[p1+1],k=a-b-c+d; // vnoise, and its slope both ways
  _vnG.v=a+(b-a)*u+(c-a)*v+k*u*v;_vnG.x=6*xf*(1-xf)*(b-a+k*v);_vnG.y=6*yf*(1-yf)*(c-a+k*u);}
function lavaStep(a,r,sc,hs,sl,ns){let y=0,bT=0,bD=1e9;const R=Math.max(r,300)*sc,G=_vnG,ak=clamp(sl/0.09,0.4,1.2); // ak: the tongues as long as the slope lets them be, so the way down has no way up
  for(let i=0;i<LVS.k.length;i++){const K=LVS.k[i],A=K.A*ak,B=K.B*ak,f=K.n/TAU,U=a*f,V=R/K.l,T=lerp(K.T[0],K.T[1],smooth(0.22,0.85,vnoise(a*(256/TAU)+ns,V*K.l/1700+7*i)));
    vnoiseG(U+ns+31*i,V+11);let q=hs/K.dz+2*A*(G.v-0.5),gu=2*A*G.x*f/R,gv=-sl/K.dz+2*A*G.y/K.l;vnoiseG(4*U+57,2*V+ns);q+=2*B*(G.v-0.5);gu+=8*B*G.x*f/R;gv+=4*B*G.y/K.l;
    const g=Math.sqrt(gu*gu+gv*gv),p=q-Math.floor(q),e=Math.min(0.45,LVS.fr*T*g),d=(p-0.5)/Math.max(g,1e-6),L=LVS.lev;y+=T*(smooth(0.5-e,0.5+e,p)-p+(d>0?L[0]*smooth(L[1],L[2],d)*smooth(L[3],L[2]+1,d)*smooth(1,0.8,p):0));
    if(Math.abs(d)<Math.abs(bD)){bD=d;bT=T;}}
  _lvs.T=bT;_lvs.d=bD;return y;}
// the cones (region.js rgCones lists them: R.cone, CNE.n numbers each): x, z in the world, H the height, b the foot's radius, c the crater's, the way it is open (cos, sin) and how far (0 whole), its age
// (log₁₀ years), a seed. Straight sides at the angle loose cinder lies (~31°), a round lip, a crater a third as deep as the cone is high, the foot run out a little; most open where the lava
// left, down the slope (Wood 1980: a cone's height 0.18 of its width, its crater 0.4 of it)
const CNE={n:10},_cnA={age:0.5,young:0.5};
function coneAt(C,x,z){let y=0;for(let k=0;k<C.length;k+=CNE.n){const b=C[k+3],dx=x-C[k],dz=z-C[k+1],m=1.15*b;if(dx>m||dx<-m||dz>m||dz<-m)continue;
    const d0=hyp2(dx,dz),s=C[k+9],H=C[k+2],c=C[k+4],d=d0*(1+0.12*(vnoise(x*0.011+s,z*0.011+s)-0.5)+0.05*(vnoise(x*0.045+s,z*0.045)-0.5));if(d>=1.09*b)continue;
    const t=(b-d)/(b-c),q=t>0.12?t:(t+0.12)*(t+0.12)/0.48,op=C[k+7]*smooth(0.45,0.92,(dx*C[k+5]+dz*C[k+6])/Math.max(d0,1))*smooth(0,0.7*c,d),
      o=H*(t<-0.12?0:q)*(1-op),i=H*(1-0.34*(1-(d/c)*(d/c))),v=d<1.6*c?-smax(-o,-Math.max(i,0.2*H),0.09*H):o;
    if(v>y){y=v;_cnA.age=C[k+8];_cnA.young=C[k+8]<3?0.62:0.05;}}
  return y;}
// the island's ground in its own frame (lx,lz local, scaled) and the intermediates the conditions read, into `o`
// a record's angular noises as tables (v11.102): the model's records carry theirs (R.an, region.js), a sixth of islandH's cost each; ours and
// the giant compute theirs, so their doubles stay v11.101's. AN_K: islandH's six [frequency, seed] in the order anT's k reads them
const AN_N=1024,AN_K=[[1.6,11],[1.2,29],[2.2,150],[2.5,99],[3.0,131],[2.4,77],[4.0,211]]; // v11.138: the seventh the flank's canyons' wander
function anTables(ns){const T=new Float32Array(AN_K.length*(AN_N+1));for(let k=0;k<AN_K.length;k++)for(let i=0;i<=AN_N;i++)T[k*(AN_N+1)+i]=angNoise(i/AN_N*TAU,AN_K[k][0],AN_K[k][1]+ns);return T;}
function anT(T,k,a){let u=a*(AN_N/TAU);u-=Math.floor(u/AN_N)*AN_N;const i=Math.min(AN_N-1,Math.floor(u)),t=u-i,q=k*(AN_N+1)+i;return T[q]+(T[q+1]-T[q])*t;}
// The rain on a steep face (v11.395; the person, 25 Dec 2026, of a mountain's walls: "a big mountain but maybe 20% of the screen has rocks growing (and
// shrinking) as you move about"). In air a tall face is cut by the water that runs down it: sharp ridges with rounded grooves between them, the rim biting
// back into each groove's head, and at the foot the cones of what came down (the walls of the Nā Pali coast, Kaua'i, and the Ko'olau, O'ahu). Under the sea
// nothing runs, and a face keeps the blocks it broke in (chunks.js placeCliffs). So a wall's shape is the ground's own, the same at every distance.
// rainCut(S, x, L, ns): how far out the face stands at S m along it and x of the way down (0 the rim, 1 the foot's end), in spacings L: over 0 on a
// ridge, a little under 0 before a groove's mouth, its cone. Three sizes of ridge (k0 spacings apart, 1, and 1/k2; a0, a1, a2 how far each stands out),
// uneven and wandering down the face, the smallest gone by two thirds of the way; `most`, of the face's width, is the most L counts for.
// rainFace(x): the fall, 0 to 1: steep at the rim and lying out to nothing at the foot, 1 − (1 − x)^p, the rim rounded over r. w: the face's width to its
// depth and the scar's own (10: ww); wan: how far a scar's outline wanders, of its E. Where: h, the ground's height over the sea, from none to whole;
// age, Myr since the scar; dry, what the dry side has of it; wall, the relief a valley's side needs, m; L the spacing on a scar's wall, vL a valley's, m
const RAIN={L:300,k0:3.7,a0:2.6,a1:1.2,k2:3.3,a2:0.28,most:0.5,w:1.05,wan:0.8,p:2.1,r:0.11,h:[20,140],age:[0.02,0.2],dry:0.55,wall:[110,260],vL:260};
function rainCut(S,x,L,ns){const h=ns&127,wn=0.6*L*x*(vnoise(S/(1.7*L)+13+ns,x*1.6+5)-0.5),u=(S+wn)/L,
    f0=u/RAIN.k0+1.5*(vnoise(u*0.21+29+ns,3.5)-0.5),i0=Math.round(f0),r0=1-2*Math.abs(f0-i0), // r: 1 on a ridge, 0 in the middle of a groove
    f1=u+1.7*(vnoise(u*0.43+61+ns,7.5)-0.5),i1=Math.round(f1),r1=1-2*Math.abs(f1-i1),
    f2=u*RAIN.k2+0.9*(vnoise(u*1.3+17+ns,x*2.5+31)-0.5),i2=Math.round(f2),r2=1-2*Math.abs(f2-i2),
    m=0.55+0.9*vnoise(u*0.31+7+ns,x*0.8+19); // some of a wall cut deeper than the rest
  const c=RAIN.a0*r0*Math.sqrt(r0)*(0.3+0.7*hash(i0&255,11+h))+m*(RAIN.a1*Math.pow(r1,1.35)*(0.35+0.65*hash(i1&255,41+h))+RAIN.a2*Math.pow(r2,1.3)*(0.3+0.7*hash(i2&255,73+h))*Math.max(0,1-1.4*x));
  return c*(x<0.72?(0.5+2*x)*(1-x/0.72):Math.max(-0.22,1.94*(0.72-x)));}
// a scar's outline above the sea wanders along its own length (v11.395), so the face is one face from rim to foot, as steep all along; below the sea it
// wanders by the place, as it did to v11.394 (a face may fold back on itself there: a second step part-way down). S the metres along the outline; m either way of its curve
function scarWan(S,E,ns){return E*RAIN.wan*2*(vnoise(S*0.00033+ns,9.5)-0.5+0.35*(vnoise(S*0.00091+ns,31.5)-0.5));}
function rainFace(x){const r=RAIN.r;if(x<=0)return 0;x=x<2*r?x*x/(4*r):x-r;x/=1-r;return x>=1?1:1-Math.pow(1-x,RAIN.p);} // the face's fall, 0 at the rim to 1
// ---------- the valleys (v11.151) ----------
// analysis_archipelago §10.8 (the person, 15 Nov 2026: "Merge them, go ahead with the coast by its valleys"). The sixth blind sheet's tells were the
// halo — the shallows round a high island an even band echoing its coast — and the land's spokes; Earth's barrier islands are uneven by their
// valleys: cut while the island stood higher, drowned as it sank, so the coast runs into bays at their mouths and out on headlands between, the
// reef stays on the old shoreline, its passes where the big valleys' channels cross it (Mayotte, Raiatea–Taha'a, Moorea's Cook's and Ōpūnohu).
// A model record's land (region.js rgVly: R.vly) carries two sets of valleys round its own angle, each wandering (the angle warped by a noise over
// position, its reach and wavelength the island's: RG_VLY.wa, wl) — the masters, few, wide, their amphitheatre heads 12–45% of the way from the summit, and the valleys, one
// every ~1.3 km of coast, their heads part-way down, so none meet at the summit (the spokes: v11.62's gullies, one comb of slots from the
// summit). Each one's floor graded from its head (a wall under the old surface, hd of it) to its mouth dm under today's sea, concave (p),
// a delta's flat where it crosses the sea; its depth the rain's (the windward side's, L.gully.lee in the lee) times its own draw times the
// island's ripeness (the time since its shield, mat: none on a shield still building — Mauna Loa's flanks have no valleys, Kohala's deep
// ones came within a Myr). Past the coast the masters run on as channels: across the shelf (xs) or the lagoon to the reef. The valleys' cut
// at a point (tl the share of the land's radius in from the coast, negative past it; top the surface there over the record's base); _vy the
// nearest master's weight across it and its floor (the lagoon's channels and the reef's passes read them)
const _vy={m:0,mf:0};
function vlyCut(V,LR,tl,top,av,rw,wet,dB){let cut=0;const hd=V.hold;if(hd>0&&(tl<=0||top<=hd))return 0;const M=V.M,n0=V.n0,k0=Math.floor((av-V.mo)/TAU*n0)|0; // |0 (v11.200): an index, never −0 or a double — V8 threw this out 24 times in 400 frames for 'not int32'
  for(let j=-1;j<=1;j++){let k=((k0+j)%n0)|0;if(k<0)k+=n0;const o=k*7,tlh=M[o+1],mat=M[o+6]; /* |0 (v11.200): −9 % 9 is −0, an index V8 will not take as an int (24 throw-outs in 400 frames); the same element */if(tl>=tlh||mat<=0)continue;let d=av-M[o];d-=TAU*Math.round(d/TAU);
    const sv=tl>0?tl/tlh:0,hw=M[o+2]*(1-0.65*sv),lat=Math.abs(d)*rw;if(lat>=hw)continue;
    const dm=dB>0?dB*M[o+4]/V.dmM:M[o+4],dr=Math.min(1,wet*M[o+3])*mat;let flo=hd>0?hd+(M[o+5]-hd)*Math.pow(sv,V.p):tl>=0?-dm+(M[o+5]+dm)*Math.pow(sv,V.p):-dm+V.g*tl*LR;
    if(!(hd>0))flo-=0.65*(flo-1)*smooth(-8,-2,flo)*smooth(10,4,flo); // the delta's flat where the floor meets the sea
    const w=smooth(hw,0.2*hw,lat)*(tl>0?smooth(tlh,tlh-0.05,tl):1),dp=Math.max(0,top-flo)*mat*lerp(1,Math.min(1,wet*M[o+3]),sv);let wv=w;
    // v11.395: a tall side is a rain-cut face (RAIN), its grooves running down to the floor; a low one the smooth side it was
    if(tl>0&&dp>RAIN.wall[0]){const kw=smooth(RAIN.wall[0],RAIN.wall[1],dp)*smooth(tlh,tlh-0.05,tl),x=(hw-lat)/(0.8*hw),am=Math.min(RAIN.most,RAIN.vL/hw)*lerp(RAIN.dry,1,Math.min(1,wet));if(kw>0&&x<1.6)wv=lerp(w,rainFace(x-am*rainCut(tl*LR,clamp(x,0,1),RAIN.vL,2*k+(d<0?1:0))),kw);}
    const c=dp*wv;if(c>cut)cut=c;if(w*dr>_vy.m){_vy.m=w*dr;_vy.mf=flo;}} // the mouth at its floor whatever its rain (cut to the sea of its day), the rain how far up
  const out=tl<0?-tl*LR:0,cx=V.cx;if(out>=cx)return cut; // v11.498: past the coast a small valley runs on as its own drowned bed, falling as a master's does and closing in, until the shelf has sunk below it; to v11.480 it ended at the coast line, a wall across every bay
  const Q=V.S,n1=V.n1,k1=Math.floor((av-V.so)/TAU*n1)|0,cn=tl<0?1-V.cn*smooth(0,0.5*cx,out):1,cf=tl<0?smooth(cx,0.6*cx,out):1;
  for(let j=-1;j<=1;j++){let k=((k1+j)%n1)|0;if(k<0)k+=n1;const o=k*7,tlh=Q[o+1],mat=Q[o+6];if(tl>=tlh||mat<=0)continue;let d=av-Q[o];d-=TAU*Math.round(d/TAU);
    const sv=tl>0?tl/tlh:0,hw=Q[o+2]*(1-0.6*sv)*cn,lat=Math.abs(d)*rw;if(lat>=hw)continue;
    const dm=hd>0?-hd:Q[o+4];let flo=tl>=0?-dm+(Q[o+5]+dm)*Math.pow(sv,V.p):-dm-V.g*out;if(!(hd>0))flo-=0.65*(flo-1)*smooth(-8,-2,flo)*smooth(10,4,flo);
    const c=Math.max(0,top-flo)*mat*lerp(1,Math.min(1,wet*Q[o+3]),sv)*smooth(hw,0.25*hw,lat)*smooth(tlh,tlh-0.05,tl)*cf;if(c>cut)cut=c;}
  return cut;}
// a barrier's lagoon floor with its basins and channels (v11.151): deepest mid-way from the coast to the reef where the lagoon is wide (md m, in
// patches: Mayotte's to 60–80 m, its fringe and back-reef shallow), the masters' channels ic under it; lagoonF's knolls on that
function vlyLag(R,B,x,z,n1,rw,br,be){const V=R.vly,Lr=R.land.r,W=br-Lr,t=clamp((rw-Lr)/W,0,1),mk=Math.sin(Math.PI*t)*smooth(1500,6000,W),md=mk>0?V.md*mk*(0.25+0.75*smooth(0.28,0.72,fbm(x*0.00017+71,z*0.00017+13,3))):0; // the patches' noise only where a basin can be (none under the land, at the reef or in a narrow lagoon)
  return lagoonM(x,z,apronF(B.lag+1.5*n1-md-V.ic*_vy.m,B.top-2,br-B.w*0.4-rw,apronW(B.r,be),x,z),B.top);} // v11.154: the apron behind the barrier, and the floor by many scales
// ---------- a growing volcano's coast under the sea (v11.398, ROCKS.md) ----------
// To v11.397 every island's outline was one circle with its angle jittered by noise. On a small island that is a wavy edge; on m168, 23 km in radius, the
// same few degrees are 2 km, and the slope's contours folded over one another: ring-shaped mounds and pockets that nothing had made. On the volcano still
// building (region.js rgSlumpy: m168 alone) the jitter now dies out toward the shore (R.jt) and the slope is cut by what cuts one: flows down it with
// sand in the chutes between, lava deltas, and slides of three sizes whose blocks tilt back as they go and hold sand behind them, their rubble below.
// SLP: d the metres out from the old shore it reaches; n the numbers of a slide (region.js rgSlumps lists them); wv the outline's own wave (m, 1/m, twice);
// jt the wobble of every line along and down the slope; rib the flows' height, their spacing along the shore and their length; bk the rubble's three
// tiers (cell m, height m, how thick), st the sea stacks'
const SLP={d:[-500,9000],n:34,wv:[60,1/620,16,1/170],jt:[70,1/520,24,1/150,8,1/47],rib:[34,1/300,1/1900],bk:[[260,40,0.4],[130,26,0.6],[64,13,0.85]],st:[[150,30],0.07]};
function coastWave(x,z,ns){const w=SLP.wv;return w[0]*2*(vnoise(x*w[1]+ns,z*w[1]+17)-0.5)+w[2]*2*(vnoise(x*w[3]+5,z*w[3]+ns)-0.5);}
// the shelf (v11.401, ROCKS.md; a young lava coast by depth, Kona's, USGS SIR 2006-5256): a flat bench of lava under the surf, a small step, a second bench, then the edge and the drop to a sheet of sand at its foot. Done to the slope as a
// change of its depths, so the edge follows every headland and chute the flows made. R.shf has SHF.n numbers for each of its sectors (region.js rgShelf): how much of a shelf there is (none where the lava is new), then the slope's own depth and the shelf's at the first bench's
// end, the step, the edge, the foot; last the metres along the old shore to there. to: the depth it is over by; rg: the flows' small ridges, square to the shore (m of the slope's depth, 1/m along the shore and down it, twice): under a metre on the benches, buttresses and chutes on the drop
const SHF={n:9,to:88,rg:[1.9,1/23,1/52,0.8,1/9,1/21,9,1/37]},_sf=new Float64Array(9);
function shelfIn(V,a){const N=V.length/SHF.n-1;let q=a*(N/TAU);q-=Math.floor(q/N)*N;const b=Math.min(N-1,Math.floor(q)),t=q-b,o=b*SHF.n;for(let i=0;i<SHF.n;i++)_sf[i]=V[o+i]+(V[o+i+SHF.n]-V[o+i])*t;}
function shelfT(p){const F=_sf,s=0.25;return p<=0?p:p<F[1]?p*F[2]/F[1]:p<F[1]+s?F[2]+(p-F[1])*F[3]/s:p<F[4]?F[2]+F[3]+(p-F[1]-s)*(F[5]-F[2]-F[3])/(F[4]-F[1]-s):p<F[6]?F[5]+(p-F[4])*(F[7]-F[5])/(F[6]-F[4]):p<SHF.to?F[7]+(p-F[6])*(SHF.to-F[7])/(SHF.to-F[6]):p;}
const _sh={h:0.5,hs:0.5,k:0.5,sand:0.5,rock:0.5};
const shelfR=(V,d,x,z,ns)=>{const g=SHF.rg,S=_sf[8],s=S+g[6]*2*(vnoise(x*g[7]+5,z*g[7]+ns)-0.5);_sh.k=vnoise(s*g[1]+7,d*g[2]+ns);return smooth(0,150,Math.min(S,V[V.length-1]-S))*(g[0]*2*(_sh.k-0.5)+g[3]*2*(vnoise(s*g[4]+3,d*g[5]+ns)-0.5));}; // none where the count of metres begins and ends. // the ridges there, m of the slope's depth; _sh.k the wide ones' own 0–1
// the shelf at a point of the slope: h its height, h0 that without the flows (for hs, the smooth surface's own shift), w how much of it there is to be here
function shelfAt(R,d,x,z,h,h0,w){const k=_sf[0]*w;if(k<=0){_sh.k=0;return;}
  const r=shelfR(R.shf,d,x,z,R.ns),q=_sh.k,p=-h-smooth(0.2,3,-h)*smooth(SHF.to,SHF.to-20,-h)*r,u=smooth(0.3,1.5,p)*k,foot=smooth(_sf[6]-2,_sf[6]+2,p),low=smooth(0.42,0.24,q)*smooth(_sf[1]*0.6,_sf[1]+2,p)*smooth(_sf[4]+2,_sf[4]-2,p)*(1-smooth(_sf[1]-0.2,_sf[1]-0.05,p)*smooth(_sf[1]+0.45,_sf[1]+0.3,p)),s=Math.max(foot,low); // v11.453: none on the step's own face, which is steeper than sand lies
  _sh.h=h+k*(-shelfT(p)-h);_sh.hs=h0<0&&h0>-SHF.to?k*(-shelfT(-h0)-h0):0;_sh.k=u;_sh.sand=s;_sh.rock=u*(1-s)*0.86;}
const _cs={h:0.5,hs:0.5,sand:0.5,rock:0.5,rub:0.5,young:0.5,cut:0.5};
// one tier of loose blocks: at most one to a cell of c m, wholly inside it, so a point asks one cell; angular (an octagon), steep-sided, its top tilted
function slBlock(x,z,c,H,P,s){const cx=Math.floor(x/c),cz=Math.floor(z/c),q=hash(cx+s,cz+3*s);if(q>=P)return 0;const h1=hash(cx+s+31,cz+7),h2=hash(cx+11,cz+s+53),h3=hash(cx+s+97,cz+61),h4=hash(cx+71,cz+s+19);
  const rd=c*(0.17+0.13*h3),px=x-(cx+0.5+0.36*(h1-0.5))*c,pz=z-(cz+0.5+0.36*(h2-0.5))*c,co=Math.cos(h4*6.283),si=Math.sin(h4*6.283),X=Math.abs(px*co+pz*si)/rd,Z=Math.abs(pz*co-px*si)/(rd*(0.62+0.38*h1)),m=Math.max(X,Z,0.74*(X+Z));
  if(m>=1)return 0;return H*Math.min(1,(P-q)*6)*(0.35+0.65*h2)*Math.min(1,(1-m)/0.42)*(1+0.45*(px*co+pz*si)/rd);}
const slDk=(sv,id,b)=>0.35+1.1*smooth(0.2,0.8,vnoise(sv*1.9+id+b*7,id+9.1)); // a block's back goes down unevenly along it: pockets of sand, not a ribbon
// the slope at a point: a its angle, d the metres out from the old shore, h0 the plain slope's height; writes _cs (h, sand 0–1, rock 0–1, rub the
// rubble, young the fresh rock)
function slumpAt(R,a,d,x,z,h0){const S=R.slp,T=R.sls,I=R.sli,N=T.length-1,J=SLP.jt;let h=h0,sand=0,rock=0,rub=0,yg=0,yr=0,cut=0;
  let ai=a*(N/TAU);ai-=Math.floor(ai/N)*N;const b=Math.min(N-1,Math.floor(ai)),i0=T[b],i1=T[b+1];
  const jd=J[0]*2*(vnoise(x*J[1]+9,z*J[1]+4)-0.5)+J[2]*2*(vnoise(x*J[3]+3,z*J[3]+8)-0.5)+J[4]*2*(vnoise(x*J[5]+43,z*J[5]+18)-0.5),js=J[0]*2*(vnoise(x*J[1]+77,z*J[1]+51)-0.5)+J[2]*2*(vnoise(x*J[3]+61,z*J[3]+33)-0.5);
  // the slope as it was built: flows run down it, a ridge each, sand in the chutes between (v11.401: none where the angle wraps round: to v11.400 the ridges either side did not meet, a straight step up to 22 m high out to sea)
  const G=SLP.rib,gk=smooth(20,260,d)*smooth(SLP.d[1],0.4*SLP.d[1],d)*smooth(0,400,(Math.PI-Math.abs(a))*R.land.r*R.sc)*(R.nl===undefined?1:nlCalm(R.nl,a,d));if(gk>0){const sA=(a*R.land.r*R.sc+1.6*js+0.9*jd),q=vnoise(sA*G[1],d*G[2]+R.ns),w0=1-Math.abs(2*q-1),w=w0*w0*(3-2*w0),q2=vnoise(sA*G[1]*2.7+9,d*G[2]*2.2+R.ns);h+=gk*(G[0]*(1.5*w-0.75)+0.4*G[0]*2*(q2-0.5));sand=gk*smooth(0.4,0.15,w)*smooth(0.6,0.4,q2);}
  const hb=h0+0.3*(h-h0);let hs=0;
  shelfIn(R.shf,a);if(h<4&&h>-SHF.to-3){shelfAt(R,d,x,z,h,h0,1);const k=_sh.k;if(k>0){h=_sh.h;hs=_sh.hs;sand=lerp(sand,_sh.sand,k);rock=_sh.rock;}}
  // hb: the ground a slump took: the slope without most of its ridges, so the sand it holds lies where its level says
  for(let i=i0;i<i1;i++){const k=I[i]*SLP.n,n=S[k+6];if(n>0){const t0=d+jd-S[k+2];if(t0<=0||t0>=S[k+3]+S[k+7])continue;}let da=a-S[k];if(da>Math.PI)da-=TAU;else if(da<-Math.PI)da+=TAU;
    if(n===0){ // a lava delta: new land pushed out over the sea, its front steep; m out E, half-width W, its edge fingered
      if(R.nl!==undefined&&nlNear(R.nl,S[k]))continue; // v11.492: a new delta stands on it
      const W=S[k+4],v=da*S[k+1]+js,u=Math.abs(v)/W;if(u>=1.35||d<-260)continue;const fg=vnoise(v/85+S[k+5],S[k+5]*3+0.3)-0.5,fh=vnoise(v/34+S[k+5],7.7)-0.5,E=u<1?S[k+3]*Math.sqrt(1-u*u)*(1+0.75*fg+0.3*fh):-S[k+3]*(u-1)*2.5,t0=d+0.6*jd-E;let t=t0,y=S[k+2]-0.015*Math.max(0,d)-(t>0?S[k+7]*t:0);if(y>h-12&&y<-0.3){const g=shelfR(R.shf,d,x,z,R.ns+S[k+5])*smooth(0.3,2.5,-y);t-=3*g;y=S[k+2]-0.015*Math.max(0,d)-(t>0?S[k+7]*t:0)+0.35*g;} /* v11.401: the new land's own flows, so its top is no table and its front has buttresses */
      if(y>h-8){const f=smooth(-260,-60,d),y2=smax(h,y,5);const up=f*smooth(0,3,y2-h);yg=Math.max(yg,up*S[k+8]*(t>-10?1:0.6));sand*=1-up;rock=Math.max(rock,up*(t>0?0.68:0.92));h+=(y2-h)*f;}
      if(t>0){const drop=S[k+2]-h,w=smooth(1.1,0.9,u)*smooth(2.6*drop/S[k+7],1.1*drop/S[k+7],t)*0.5*smooth(8,25,drop);if(w>rub){rub=w;yr=S[k+8];}}
      continue;}
    const v=da*S[k+1]+js,t=d+jd-S[k+2],L=S[k+3],W=S[k+4],Ld=S[k+7];if(t<=0||t>=L+Ld)continue;const u=Math.abs(v)/W;if(u>=1.6)continue;
    if(u<1&&t<L){const th=0.45*L*u*u,t1=t-th;if(t1>0){const c=0.9*L*u/W,e=Math.min(t1/Math.sqrt(1+c*c),(1-u)*W),f=smooth(0,S[k+5],e),id=S[k]*50;
      const sv=v/(0.33*W),tq=t1/(L-th),q=clamp(tq*n+0.4*(vnoise(sv+id,id)-0.5)*smooth(0,0.3,tq)*smooth(1,0.75,tq),0,n),b0=Math.min(n-1,Math.floor(q)),p=q-b0,m=k+10+3*b0,PL=S[k+22+b0],D=S[m]*slDk(sv,id,b0),F=S[m+2],nl=vnoise(sv*1.3+id+b0*5,id+3.3),B=S[m+1]*(0.15+1.5*nl);
      // from its back, D down, up to its lip; past the lip its front, down to the next one's back. The lip never under the sand it holds
      const base=hb,F1=b0+1<n?S[m+5]:-1e9,lip=Math.max(base+B,F+2,F1+2);let y,s=0;
      if(p<PL){const r=p/PL;y=base-D+(D+lip-base)*r*(0.75+0.25*r);s=smooth(-3,4,F-y);y=smax(y,F,3);}
      else{const w=smooth(PL,1,p),y1=b0+1<n?base-S[m+3]*slDk(sv,id,b0+1):h;y=lip+(y1-lip)*w;if(b0+1<n){s=smooth(-3,4,F1-y);y=smax(y,F1,3);}} // the next one's sand laps on its foot
      h+=(y-h)*f;sand=sand*(1-f)+s*f;rock=rock*(1-f)+0.9*f*(1-s);cut+=f*Math.max(0,base-y);yg=Math.max(yg*(1-f),f*S[k+8]*(1-s));rub*=1-f;}}
    if(t>0.8*L){const w=smooth(0.8*L,1.05*L,t)*smooth(L+Ld,L+0.35*Ld,t)*smooth(1.15+0.35*(t-L)/Ld,0.7,u)*S[k+9];if(w>rub){rub=w;yr=S[k+8];}}}
  rub*=smooth(-800,-500,h);if(rub>0.02&&d>30){rub*=0.25+0.75*smooth(0.32,0.6,vnoise(x/160+31,z/160+7));const K=SLP.bk;let y=0;for(let i=0;i<K.length;i++)y=Math.max(y,slBlock(x+jd,z+js,K[i][0],K[i][1],rub*K[i][2],13+i*40));h+=y;sand*=smooth(4,1,y);rock=Math.max(rock,0.66*rub);yg=Math.max(yg,yr*smooth(0.1,0.5,rub));}
  // stacks: what the waves have left of a delta's or a headland's edge
  if(d>40&&d<700){const y=slBlock(x+0.4*jd,z+0.4*js,SLP.st[0][0],SLP.st[0][1],SLP.st[1],91);if(y>0){h+=y;sand*=smooth(4,1,y);rock=Math.max(rock,0.9*smooth(0,3,y));}}
  _cs.h=h;_cs.hs=hs;_cs.sand=sand;_cs.rock=rock;_cs.rub=0.9*smooth(0,0.6,rub);_cs.young=yg;_cs.cut=cut;}
// v11.148: plx, plz — the point in the record's own frame where the caller has it already (sample(): recLoc's _rlx, _rlz, the same doubles as the
// lines below make — the turn, the scale, the squeeze and the lobe are not done twice); without them, as before
// where a growing volcano's old ground is asked first (islandH, _wbl): by place alone, so a point is the same whatever was asked before it — LVS.sea[0] of the land's radius out, or [1] of it out within a slide's sides
function wblSea(R,r,lx,lz){const u0=r/R.land.r;if(u0<LVS.sea[1])return false;if(u0>LVS.sea[0])return true;const C=R.coll;if(C)for(let k=0;k<C.length;k+=RG_CL){const t=lx*C[k]+lz*C[k+1]-C[k+2];if(t>0&&Math.abs(lz*C[k]-lx*C[k+1])<C[k+4]*(1+C[k+5]*Math.max(0,t-C[k+3])))return true;}return false;}
function islCopy(a,o){o.isl=a.isl;o.bare=a.bare;o.carb=a.carb;o.h=a.h;o.hs=a.hs;o.rw=a.rw;o.cw=a.cw;o.young=a.young;o.age=a.age;o.heat=a.heat;o.lag=a.lag;o.rimK=a.rimK;o.rimA=a.rimA;o.pass=a.pass;o.shelfEdge=a.shelfEdge;o.upW=a.upW;o.expoW=a.expoW;o.lime=a.lime;o.gone=a.gone;o.ws=a.ws;o.wth=a.wth;o.sand=a.sand;o.rock=a.rock;}
function islandH(R,x,z,o,plx,plz){
  let lx=x-R.x,lz=z-R.z;if(plx!==undefined){lx=plx;lz=plz;}else{if(R.rot){const c=Math.cos(R.rot),s=Math.sin(R.rot),tx=lx*c+lz*s;lz=lz*c-lx*s;lx=tx;}if(R.sc!==1){lx/=R.sc;lz/=R.sc;}if(R.asq)lz*=R.asq;if(R.lobe){const f=lbF(R,Math.atan2(lz,lx),hyp2(lx,lz)*R.lmax);lx/=f;lz/=f;}} // v11.135: a lobed record (region.js rgLobe) scaled by its outline at its own angle, its sc the farthest lobe's; v11.129: an oval record (region.js RG_OVAL) squeezed across its axis, its sc the long axis's
  const ns=R.ns,r=hyp2(lx,lz),a=Math.atan2(lz,lx);
  const an=R.an,ca0=an?0:Math.cos(a),sa0=an?0:Math.sin(a),aS=a+0.32*(an?anT(an,0,a):angN(ca0,sa0,1.6,11+ns)),jk=R.jt===undefined?1:smooth(R.jt[1],R.jt[0],r*(1+0.16*anT(an,1,aS))),aw=jk>0&&(R.jt===undefined||_wbl)?aS+jk*0.22*(fbm(lx*0.0035+80+ns,lz*0.0035+20,3)-0.5)*2:aS; // warped angle: wavy sectors. v11.477: none on a growing volcano (R.jt), inland as under its shore since v11.398 — an angle's reach grows with the radius, and what is a ripple on a small island was a field of 26 m mounds here (_wbl: but for its drowned ground, at the end)
  let w1=NaN;if(jk>0&&R.jt!==undefined&&!_wbl&&wblSea(R,r,lx,lz)){_wbl=true;w1=islandH(R,x,z,_islC,plx,plz);_wbl=false;if(w1<LVS.keep[0]){islCopy(_islC,o);return w1;}} // v11.477: where the sea most likely stands, the old ground first: under the tide it is all there is to know (one look, not two)
  const caw=an?0:Math.cos(aw),saw=an?0:Math.sin(aw); // v11.148: a record without tables (ours, the giant) takes its angular noises from the angle's cosine and sine, once for the five or six that read it (angN: angNoise's own arithmetic, the same doubles; each took both anew)
  let rw=r*(1+0.16*(an?anT(an,1,aw):angN(caw,saw,1.2,29+ns)));const slW=jk<1?hyp2(x-R.x,z-R.z)/Math.max(r,1):1;if(jk<1)rw+=(1-jk)*coastWave(x,z,ns)/slW; // warped radius: wavy contours
  let awn=aw<TAU&&aw>-TAU?aw:aw%TAU;if(awn<0)awn+=TAU; // v11.148: under a turn the remainder is the number itself (as in sectorW): the division's loop not run
  const ag=R.asq?Math.atan2(z-R.z,x-R.x):R.rot?a+R.rot:a,ca=Math.cos(ag),sa=Math.sin(ag); // the wind and the current are the world's, so they read the unrotated angle (v11.62; rot 0 on both records, the same doubles); an oval's by its world bearing (v11.129)
  let expoW=0.5-0.5*(ca*WIND_C+sa*WIND_S); // 1 on the shore the waves strike (let since v11.86: the cone has its own aspect)
  const upW=0.5-0.5*(ca*CUR_C+sa*CUR_S); // 1 on the flank the current strikes (upwelling); 0 in its wake
  const shw=R.sh?shT(R.sh,0,ag):0,shc=R.sh?shT(R.sh,1,ag):0; // v11.117: what stands upwind and upstream shelters this face (shelterBuild) — the water's fields only, at the output below: the land's rain and its sea cliffs keep the record's own aspect
  // the shield's bare profile: the steps of R.prof (ours: the rim's outer slope to -20 at 330, the shelf to -60 at 700, the slope to -156 at
  // 1000 and -250 at 1200, the apron to -290 at 1600)
  const T=R.terr,tS=smooth(T.r0,T.r1,rw);
  let hb=R.h0;for(const s of R.prof)hb-=s[2]*smooth(s[0],s[1],rw);
  const hills=8*(fbm(lx*0.006+3+ns,lz*0.006+7,4)-0.5)*2+2.5*(fbm(lx*0.03+9+ns,lz*0.03+1,3)-0.5)*2;
  hb+=hills*(0.5+0.5*smooth(0,270,rw))*(R.jt===undefined||_wbl?1:1-LVS.hill*jk); // v11.477: a growing volcano's land has its flows' own unevenness (LVS), not this
  const tAll=T.n*T.step;let hSmooth=hb-tAll*tS;
  // the terraces: the slope between -60 and -156 cut where the sea stood longest over the island's own history, rings round the whole island,
  // sharper on the face the waves strike (v11.281, region.js rgBench: the windward and lee tables, a share of the band's width to a share of its
  // drop, blended by the exposure; to v11.280 eight 12 m steps, stamped). With no tables (no history, or none cut) the band is its ramp.
  let tStep=tAll*tS;if(T.tw){const u=tS*64,i=u<64?u|0:63,f=u-i,a=T.tw[i]+(T.tw[i+1]-T.tw[i])*f,b=T.tl[i]+(T.tl[i+1]-T.tl[i])*f;tStep=tAll*(b+(a-b)*expoW);}
  let h=hb-tStep;
  // the rift arms: low broad ridges of younger flows from the summit out (v11.280: ours' collapse, dikes, fissure and seeps struck with ours, TETHYS.md)
  let young=0,heat=0; // heat 0 here: a record has none of its own; a live volcano's is sample()'s (v11.511, region.js VT)
  const AG=R.land&&R.land.ag?R.land.ag:null;let age=AG?AG[0]:6+Math.log10(Math.max(R.age,1e-3)); // v11.294: the ground's age (AGE above): a land's base, or a record's own
  let gone=0,lime=0; // v11.396: the metres of volcano gone from over this ground; its limestone
  let fa=false,ageR=0,lfin=0,aaL=0,vcut=0,hsL=0,cK=0,cQ=0,uL=2; // v11.295, the relief's (AGE.rl, below): flowAge ran here (fa); the age of the flow under the last flows (ageR: the mosaic's, a rift's, an overflow's); the last flow's weight (lfin) and kind's draw (aaL); the valley's cut (vcut); the caldera's floor (cK) and a scar's (cQ) weights; the share of the land's radius (uL)
  // ---- land (v11.62, ARCHIPELAGO step 2): the subaerial shield inside R.land.r, the term the kit lacked ----
  // The shield's surface (PLANET, The shield: subaerial flows lie at 4-8°) rises from the shore to the summit at L.h as a mix of a cone and an
  // S-curve, so the coastal plain and the summit are the gentle parts (4° at both ends, 9° mid-flank; 7.3° mean at 900 over 7000). Where the
  // surf strikes (expoW) the coast is cut back to a cliff of L.cliff over the first 55 m inland (Molokai's, Kohala's, in small); in the lee a
  // plain runs down to the sand. The rain is the trades' and falls on the windward flank, so the gullies are there: L.gully.n valleys round the
  // island on their own angle (unevenly spaced, slowly bent), each cut from the interfluve surface toward a graded floor — L.h·tl^1.8, base level
  // at the coast (a bay through the cliff), meeting the surface below the summit (amphitheatre heads) — with a rounded floor and the shield's
  // old surface left flat between (the planezes of a dissected shield); how far each gets is the rain (1 windward, L.gully.lee in the lee) times
  // its own draw, so a few are master valleys to the floor and most are gulches. The last flows ran down the rift zones (R.rifts: the chain's
  // axis) and lie on the surface as ridges L.flows.h high — half the slots of a comb of L.flows.n round the island, within L.flows.hw of a rift,
  // from the caldera's rim over the shore onto the shelf — and are fresh rock (young). A summit caldera (L.cald, the shield's normal end: Mauna
  // Loa's, Kilauea's): a flat floor L.cald.d under the rim, its wall L.cald.w wide, the valley heads that reach the rim notched into it. The
  // gullies go on h alone; hSmooth carries the surface less a third of the cut, so a valley floor reads as relief 0 and a planeze as a crest.
  if(R.land){const L=R.land,LH=L.b?L.h-L.b:L.h,u=rw/L.r;_lvs.T=0;_lvs.down=0;if(u<1)gone=L.wear*(1-u); /* v11.131: LH the land's relief over h0 — a satellite's over its base (L.b), any other's L.h */
    if(R.vly){const V=R.vly,xm=u<1?0:R.barrier?R.barrier.r-L.r+2*R.barrier.w:V.xs;_vy.m=0;_vy.mf=0; // v11.151: the valleys (vlyCut); past the coast only within xm (to the reef, or across the shelf), where the masters' channels run
      const av=u<1||rw-L.r<xm?a+0.12*anT(an,2,a)+V.wa/Math.max(r,1500)*(fbm(lx*V.wf+31+ns,lz*V.wf+57,3)-0.5)*2:0,wet=lerp(L.gully.lee,1,smooth(0.25,0.85,expoW)),dB=R.barrier?R.barrier.top-R.barrier.lag+V.ic:0; // their wandering angle where they can be (most of a lagoon is past it: the noise not taken there); dB a barrier's masters' mouths at its lagoon's floor less their channel
      if(u<1){const tl=1-u,S=tl*tl*(3-2*tl),ridge=LH*(0.55*tl+0.45*S),cl=L.cliff*smooth(0.45,0.85,expoW)*smooth(0,0.008,tl);let fh=0;const FL=L.flows;uL=u;
        // the last flows (v11.151): from vents along the rift zones (st, of the way up from the coast) to where each stopped (en), on the valleys' wandering
        // angle and of uneven width — to v11.150 every one from the caldera's rim to the shore, a fan of spokes on every shield
        if(FL&&R.rifts){let fw=0;for(const ra of R.rifts){const w=sectorW(awn,ra,FL.hw,FL.hw*0.6);if(w>fw)fw=w;}
          const fq=av*FL.n/TAU,fi=Math.floor(fq),fj=fi&255,ft=1-Math.abs(2*(fq-fi)-1),kq=FL.n/(TAU*Math.max(r,50));age=flowAge(AG,fq,u,fw,lx,lz,ns,kq,L.r,Math.max(AGE.ew,AGE.fr*AGE.rl.t[1]/(R.sc||1)));ageR=age;fa=true; // v11.294 (flowAge)
          // v11.295: each a tongue of its own thickness (lft of FL.h) with sharp sides and toe (ew, or fr of its thickness where that is wider), not a dome
          // FL.h high over half its slot with ends blended over 5% of the radius
          if(fw>0&&hash(fj,77+ns)>0.45){const tk=FL.h*lerp(AGE.lft[0],AGE.lft[1],hash(fj,92+ns)),ew=Math.max(AGE.ew,AGE.fr*tk/(R.sc||1)),st=lerp(0.3,0.92,hash(fj,78+ns)),en=lerp(-0.02,0.55,hash(fj,79+ns))*st,eT=ew/L.r,tn=tl+0.5*AGE.lobe/L.r*_fa.ln,lf=smooth(st+eT,st-eT,tn)*smooth(en-eT,en+eT,tn);
            if(lf>0){const th=0.5+0.25*(fbm(lx*0.0016+43+ns,lz*0.0016+11,2)-0.5)*2+AGE.lobe*kq*_fa.ln,e=Math.min(0.25,2*kq*ew),inn=lf*smooth(th-e,th+e,ft);
              if(inn>0){fh=tk*inn*Math.sqrt(fw)*(0.7+0.3*fbm(lx*0.004+23+ns,lz*0.004+61,2));young=Math.max(young,0.6*inn);lfin=inn*smooth(0,0.3,fw);aaL=hash(fj,91+ns);age=lerp(age,lerp(AG[2],AG[3],hash(fj,82+ns)),lfin);}}}}
        const top=ridge+cl+fh,cv=_wbl?0:vlyCut(V,L.r,tl,top,av,rw,wet,dB);let lnd=top-cv,lndS=top-0.35*cv;vcut=cv;hsL=ridge;
        if(cv>AGE.vlyD[0]){const vq=smooth(AGE.vlyD[0],AGE.vlyD[1],cv);age=Math.min(age,lerp(age,lerp(AGE.vly[1],AGE.vly[0],vq),vq));} // v11.294: a valley's walls and floor renewed
        const K=L.cald;if(K){const ck=smooth(K.r+K.w,K.r-K.w,rw);if(ck>0){const tr=1-K.r/L.r,fl=LH*(0.55*tr+0.45*tr*tr*(3-2*tr))-K.d;lnd=lerp(lnd,fl,ck);lndS=lerp(lndS,fl,ck);young=Math.max(young,0.5*ck);cK=ck;}
          const rO=K.r+AGE.cdW*K.w*(fa?0.6+0.4*_fa.ln:1),ca=smooth(rO+AGE.ew,rO-AGE.ew,rw);if(ca>0){const a1=lerp(AG[4],AG[5],fa?_fa.p:hash(3,83+ns));age=lerp(age,lerp(a1,lerp(AG[4],AG[5],hash(3,83+ns)),ck),ca);ageR=lerp(ageR,a1,ca);}} // v11.294: the floor's age and its overflows' past the rim (cdW of the wall's width); v11.295 the overflows' edge sharp and lobed, each piece of them its own age (the floor one)
        h+=lnd;hSmooth+=lndS;}
      else{const x=rw-L.r;if(x<xm){const cv=vlyCut(V,L.r,-x/L.r,(h-R.h0)*smooth(0,V.cb,x),av,rw,wet,dB)*smooth(xm,0.8*xm,x);h-=cv;hSmooth-=0.35*cv;gone=cv;}}} // past the coast: the masters' channels (to the reef, or across the shelf) and the small valleys' beds (v11.498). The floor is reckoned from the land's plain flank at the coast, as inside it, and from the ground itself from V.cb out: the flank's own ups and downs there made a step of up to 6 m
    else if(u<1){const tl=1-u,S=tl*tl*(3-2*tl),ridge=LH*(0.55*tl+0.45*S),cl=L.cliff*smooth(0.45,0.85,expoW)*smooth(0,0.008,tl);
      let fh=0;const FL=L.flows;uL=u;
      if(FL&&R.rifts){let fw=0;for(const ra of R.rifts){const w=sectorW(awn,ra,FL.hw,FL.hw*0.6);if(w>fw)fw=w;}
        const fq=aw*FL.n/TAU,fi=Math.floor(fq),fj=fi&255,ft=1-Math.abs(2*(fq-fi)-1),kq=FL.n/(TAU*Math.max(r,50));age=flowAge(AG,fq,u,fw,lx,lz,ns,kq,L.r,Math.max(AGE.ew,AGE.fr*AGE.rl.t[1]/(R.sc||1)));ageR=age;fa=true; // v11.294 (flowAge)
        if(fw>0&&hash(fj,77+ns)>0.45){const tk=FL.h*lerp(AGE.lft[0],AGE.lft[1],hash(fj,92+ns)),th=0.55+AGE.lobe*kq*_fa.ln,e=Math.min(0.25,2*kq*Math.max(AGE.ew,AGE.fr*tk/(R.sc||1))),inn=smooth(th-e,th+e,ft); // v11.295: sharp-sided, as above
          if(inn>0){fh=tk*inn*Math.sqrt(fw)*(0.7+0.3*fbm(lx*0.004+23+ns,lz*0.004+61,2));young=Math.max(young,0.6*inn);lfin=inn*smooth(0,0.3,fw);aaL=hash(fj,91+ns);age=lerp(age,lerp(AG[2],AG[3],hash(fj,82+ns)),lfin);}}}
      const G=L.gully,av=a+0.12*(an?anT(an,2,a):angN(ca0,sa0,2.2,150+ns))+0.10*(fbm(lx*0.0012+31+ns,lz*0.0012+57,2)-0.5)*2,vq=av*G.n/TAU,vi=Math.floor(vq),tent=1-Math.abs(2*(vq-vi)-1);
      const vw=smooth(0.3,1,tent),wet=lerp(G.lee,1,smooth(0.25,0.85,expoW)),draw=Math.min(1,wet*(0.45+0.9*hash(vi&255,150+ns))),top=ridge+cl+fh,deep=Math.max(0,top-LH*Math.pow(tl,1.8))*draw;
      let lnd=top-vw*deep,lndS=top-0.35*deep;const cv=vw*deep;vcut=cv;if(cv>AGE.vlyD[0]){const vq=smooth(AGE.vlyD[0],AGE.vlyD[1],cv);age=Math.min(age,lerp(age,lerp(AGE.vly[1],AGE.vly[0],vq),vq));} // v11.294, as above
      const K=L.cald;if(K){const ck=smooth(K.r+K.w,K.r-K.w,rw);if(ck>0){const tr=1-K.r/L.r,fl=LH*(0.55*tr+0.45*tr*tr*(3-2*tr))-K.d;lnd=lerp(lnd,fl,ck);lndS=lerp(lndS,fl,ck);young=Math.max(young,0.5*ck);cK=ck;}
          const rO=K.r+AGE.cdW*K.w*(fa?0.6+0.4*_fa.ln:1),ca=smooth(rO+AGE.ew,rO-AGE.ew,rw);if(ca>0){const a1=lerp(AG[4],AG[5],fa?_fa.p:hash(3,83+ns));age=lerp(age,lerp(a1,lerp(AG[4],AG[5],hash(3,83+ns)),ck),ca);ageR=lerp(ageR,a1,ca);}} // v11.294: the floor's age and its overflows' past the rim (cdW of the wall's width); v11.295 the overflows' edge sharp and lobed, each piece of them its own age (the floor one)
      h+=lnd;hSmooth+=lndS;}}
  if(R.rifts){const RR=R.riftR;for(let k=0;k<R.rifts.length;k++){const rwk=sectorW(awn,R.rifts[k],0.13,0.09)*smooth(RR[0],RR[1],rw)*smooth(RR[2],RR[3],rw);h+=8*rwk;young=Math.max(young,0.7*rwk);
    if(fa){const e=Math.min(0.5,AGE.ew/(0.09*Math.max(r,50))),rs=smooth(0.5-e,0.5+e,rwk+0.25*_fa.ln),ra=lerp(AG[6],AG[7],_fa.p);if(rs>0){age=Math.min(age,lerp(age,ra,rs));ageR=Math.min(ageR,lerp(ageR,ra,rs));}} // v11.295: on the land the arm's young ground sharp-edged and lobed, each flow piece of it its own age in rf
    else if(AG)age=Math.min(age,lerp(age,lerp(AG[6],AG[7],hash(5+k,84+ns)),rwk));}} // the arms' radial extent is the record's (v11.62)
  // the lower flank beyond the apron (v11.28; PLANET, The shield). To v11.27 the floor fell 520 m in 90-250 m here —
  // a cliff into "the void" at -810, the world's rocky wrapping (the person, 10 Sep: "an artificial border to wrap the world up in rocky
  // bubble wrap"). A seamount whose summit reaches the surface stands 3-4 km off the plate on flanks of 10-20°; the apron of its own
  // debris is a local thickening on that flank, not its foot. So past the apron's toe (FLANK_R, wavy: gullies and slide scars) the
  // slope ramps with no crease from the apron's 5.7° to FLANK_S0 (16.7°) over FLANK_W, eases to FLANK_S1 (12.4°) between FLANK_A and
  // FLANK_B (the lower flank), and goes on down: -320 at the old square's edge on an axis, ~-580 at a corner, and (v11.58) into the
  // basin's floor at -1100 some 5.7 km out. To v11.57 it went on forever toward a plate 15 km out. Ribbed ±15% by sector.
  const F=R.flank,rf=rw-(F.r-60)>0?rw-(F.r+60*(an?anT(an,3,aw):angN(caw,saw,2.5,99+ns))):-1; // v11.148: inside the flank's nearest start (its wavy edge is within ±60 of F.r) rf is not positive whatever the noise, and nothing reads it but the test below: the noise not taken there (ours inside 1,500 m)
  if(rf>0){const t=Math.min(rf/F.w,1),d0=rf<F.w?F.w*(t*t*t-0.5*t*t*t*t):rf-0.5*F.w; // ∫smoothstep(0,W): the ramp's drop
    const u=clamp((rf-F.a)/(F.b-F.a),0,1),d1=rf<F.a?0:rf<F.b?(F.b-F.a)*(u*u*u-0.5*u*u*u*u):rf-0.5*(F.a+F.b); // ∫smoothstep(A,B): the easing's
    const fd=(F.s0*d0-(F.s0-F.s1)*d1)*(1+0.15*(an?anT(an,4,aw):angN(caw,saw,3.0,131+ns)));h-=fd;hSmooth-=fd;
    // v11.138 (analysis_archipelago §11 E): the flank's canyons — sharp radial troughs from the shelf's edge down to the deep (region.js rgRidges)
    if(R.cny&&an){const C=R.cny,q0=awn*C.n/TAU+0.8*anT(an,6,awn),q=q0-Math.floor(q0),t=Math.abs(2*q-1),f=smooth(0,700,rf)*smooth(-3200,-2200,hSmooth);if(f>0)h-=C.d*f*(0.5+0.5*anT(an,6,awn*3.0+1))*(1-smooth(0,0.28,t));}}
  // v11.138 (analysis_archipelago §11 A): the rift zones go on under the sea as ridges (Kīlauea's Puna Ridge, ~75 km) — along each arm a crest
  // falling from the shelf's edge at G.s (~4°, steepening to twice that by its end) with small cones on it, its half-width G.W where it leaves the
  // island tapering to a quarter at its tip, its edges and sides irregular (~11°), met with the flank by a smooth max: a tongue of the island's
  // ground. Its height is in the record's bound (rgBound) and its far end in its reach (rgBuild)
  if(R.rdg){const G=R.rdg;for(let k=0;k<G.c.length;k++){const d=lx*G.c[k]+lz*G.n[k]-G.r0;if(d<=-2*G.W||d>=G.L)continue;if(rdgEnv(G,d,Math.abs(lz*G.c[k]-lx*G.n[k]))<h-60)continue; // the most it can stand here (rdgEnv): most points leave here
    const dp=Math.max(0,d),u=dp/G.L,ph=1.7*k+G.ph,cr=G.h0-G.s*dp*(1+u)+40*Math.pow(Math.max(0,Math.sin(d*0.0017+ph)),6)-400*smooth(0.8,1,u);if(cr<h-60)continue;
    const hw=G.W*(1-0.75*u)*smooth(-2*G.W,0,d)*(1+0.25*Math.sin(d*0.0011+ph)+0.15*Math.sin(d*0.0029+2*ph)), /* v11.138: grown out of the island from 2 W inside the shelf's edge, not cut across there */ss=0.2*(1+0.3*Math.sin(d*0.0021+3*ph));
    const rg=cr-ss*Math.max(0,Math.abs(lz*G.c[k]-lx*G.n[k]-0.15*G.W*Math.sin(d*0.0004+ph))-hw);if(rg>h-60){h=smax(h,rg,60);hSmooth=smax(hSmooth,rg,60);}}}
  // v11.283 (region.js rgColl; the person, 5 Dec 2026): the flank collapses — each an amphitheatre lowered into the island in its own frame (u along its
  // axis from the centre, v across): its headwall from u0 curving out over Lh to its half-width Wh, its sides on down the flank widening by g to its toe
  // u1; the ground lowered by its depth there (rgClD: D0 at the head, Dt at the old coast, none at the toe) through walls ww m wide a metre of depth,
  // their line wandering by E over ~1.4 km (spurs and re-entrants); where two overlap, the deeper. Lowering only, so the bound tables hold; under the
  // sea its floor carries the debris' hummocks (never above the ground it was cut from); its floor's fresh rock (young) and rubble (cw) for the fields
  let cw=0,sand=0,rock=0;if(R.slp&&jk<1){const d=(rw-R.land.r)*slW;if(d>SLP.d[0]&&d<SLP.d[1]){slumpAt(R,a,d,x,z,h);h=_cs.h;hSmooth+=_cs.hs;sand=_cs.sand;rock=_cs.rock;cw=_cs.rub;young=Math.max(young,_cs.young);gone+=_cs.cut;}}
  if(R.coll){const C=R.coll;let lw=0,lq=0,lk=-1;
    for(let k=0;k<C.length;k+=RG_CL){const u=lx*C[k]+lz*C[k+1],t=u-C[k+2],E=RAIN.wan*1.35*C[k+13];if(t<=-E||u>=C[k+9])continue;const Lh=C[k+3],Wh=C[k+4],v=Math.abs(lz*C[k]-lx*C[k+1]);if(v>=Wh*(1+C[k+5]*Math.max(0,t-Lh))+E)continue;
      const D=rgClD(u,C[k+2],C[k+6],C[k+7],C[k+8],C[k+9]);if(D<=1)continue;const q=v/Wh,sq=2*Lh/Wh*q,kl=smooth(RAIN.h[0],RAIN.h[1],h),
        e0=Math.min((t-Lh*q*q)/Math.sqrt(1+sq*sq),Wh*(1+C[k+5]*(t-Lh))-v), /* v11.395: the distance to the curve (its value over its slope): to v11.394 along the axis alone, and by the square root W, whose slope at the scar's top is infinite — a sheer step of up to 59 m along the headwall's rim */
        S=kl>0?(lz*C[k]<lx*C[k+1]?-1:1)*(t<Lh?0.8*Wh*Math.atan2(v,Lh-t):0.8*Wh*HPI+t-Lh):0,wa=kl>0?scarWan(S,C[k+13],C[k+14]):0,
        e=e0+(kl<1?lerp(C[k+13]*clamp((fbm(lx*0.0007+C[k+14],lz*0.0007+C[k+15],2)-0.5)*2.5,-1,1),wa,kl):wa);if(e<=0)continue;
      const w=C[k+10]*D;let f=smooth(0,w,e);
      // v11.395: above the sea the rain has the face (RAIN): the ground there by how high it stands, how long the scar has been open and how wet its side is
      if(kl>0){const sl=hyp2(x-R.x,z-R.z)/Math.max(r,1),dw=(scarWan(S+30,C[k+13],C[k+14])-wa)/30*kl,sd=Math.sqrt(1+dw*dw),wr=RAIN.w*w/Math.min(sl,1.8)*sd; /* sl: the world's metres to one of the record's here (its lobe, its oval); sd: the outline's slant */
        if(e<1.6*wr){const rk=smooth(RAIN.h[0],RAIN.h[1],h-D*f)*smooth(RAIN.age[0],RAIN.age[1],Math.pow(10,C[k+19]-6));
          if(rk>0){const L=RAIN.L/sl,am=Math.min(RAIN.most,L/wr)*lerp(RAIN.dry,1,smooth(0.25,0.85,expoW)),x=e/wr;
            f=lerp(f,rainFace(x-am*rainCut(S+0.7*Math.min(e,wr)*dw/(sd*sd),clamp(x,0,1),L,ns+k)),rk);}}}
      if(D*f>lw){lw=D*f;lq=f;lk=k;}}
    if(lk>=0){_lvs.down=lw;const k=lk,u=lx*C[k]+lz*C[k+1],sea=smooth(C[k+8],C[k+8]+1500,u);if(vcut>0&&R.vly&&R.vly.hold>0){const v0=lerp(Math.min(vcut,lw),vcut,smooth(0.5,0.9,lq));h+=v0;hSmooth+=0.35*v0;vcut-=v0;} /* v11.477: the slide took the valley with the ground it was cut in, so the deeper of the two, not both, and on its floor the slide's alone: a valley cut before it ends in its wall */h-=lw;hSmooth-=lw;hsL-=lw;gone+=lw;cQ=lq;const wl=smooth(C[k+18]-RG_COLL.sh,C[k+18],h);young=Math.max(young,lerp(C[k+11],C[k+16],wl)*lq);age=Math.min(age,lerp(age,C[k+19],lq));cw=lerp(cw,lerp(C[k+12],C[k+17],wl),lq);sand*=1-lq;rock*=1-lq; /* above the deepest shore since (wl) the land's: soil, sand or reef within 0.15 Myr; below it the deep sea's */
      if(R.shf&&h<4&&h>-SHF.to-3&&sea<1){const d=(rw-R.land.r)*slW;shelfIn(R.shf,a);shelfAt(R,d,x,z,h,hSmooth,lq*(1-sea));if(_sh.k>0){h=_sh.h;hSmooth+=_sh.hs;sand=lerp(sand,_sh.sand,_sh.k);rock=Math.max(rock,_sh.rock);}} /* v11.401: the surf has cut its shelf into the scar's own shore too */
      if(sea>0)h+=0.4*lw*sea*smooth(0.5,0.68,fbm(lx*0.004+C[k+15],lz*0.004+C[k+14],3));}} // the hummocks: 40% of what was taken at most, beyond the old coast
  // v11.295: the young flows' relief (AGE.rl above): the buried flow's thickness by its own age, the surface's levees, rubble or billows by its own
  if(fa){const RL=AGE.rl,ys=clamp((RL.y[1]-ageR)/(RL.y[1]-RL.y[0]),0,1),yv=clamp((RL.y[1]-age)/(RL.y[1]-RL.y[0]),0,1);
    if(ys>0||yv>0){const kp=(1-cK)*(1-cQ)*(1-smooth(2,12,vcut))*smooth(0,RL.cst,(1-uL)*R.land.r);
      if(kp>0){const aa=smooth(0.4,0.6,lerp(_fa.aa,aaL,lfin)+RL.aaU*(uL-0.5)),dm=_fa.d;
        let rl=ys*lerp(RL.t[0],RL.t[1],_fa.k);if(yv>0)rl+=yv*(aa*(RL.lev*(1-lfin)*smooth(1,5,dm)*smooth(14,7,dm)+RL.aa*(vnoise(lx*RL.aF+17+ns,lz*RL.aF+5)-0.5)*2)+(1-aa)*RL.pa*(fbm(lx*RL.pF+7+ns,lz*RL.pF+3,2)-0.5)*2);
        rl*=kp;h+=rl;hSmooth+=rl;}}}
  if(R.jt!==undefined&&uL<1&&!_wbl){const yc=R.cone?coneAt(R.cone,x,z)*(1-cK)*(1-cQ):0; // v11.477: a growing volcano's land: its flows' steps (lavaStep), then the cones on its rifts (coneAt), which the flows go round. The flows run by the plain slope they came down (hsL), not by every bank and wall on it: where the ground they were told by was steep, an edge 13 m high was a metre wide
    const kp=(1-cK)*(1-smooth(2,12,vcut))*(1-smooth(0,0.06,cQ)*smooth(1,0.94,cQ))*smooth(LVS.lo[0],LVS.lo[1],h)*smooth(12,1,yc);
    if(kp>0){const tl=1-uL,sl=R.land.h/(R.land.r*R.sc)*(0.55+2.7*tl*(1-tl))+(cQ>0.5?0.05:0),w=kp*lerp(LVS.old,1,clamp((AGE.rl.y[1]-age)/(AGE.rl.y[1]-AGE.rl.y[0]),0,1)),y=w*lavaStep(aS,r,R.sc,hsL,sl,ns);_lvs.T*=w;h+=y;hSmooth+=0.5*y;}
    if(yc>0){h+=yc;hSmooth+=0.7*yc;const w=smooth(1,6,yc);age=lerp(age,_cnA.age,w);young=lerp(young,_cnA.young,w);}}
  // v11.102: the smooth surface goes down with the flank (to v11.101 it stayed at the apron's -290, so the relief read 0 on every lower flank and on the floor inside every record's reach)
  if(R.sat&&h<R.sat.b){h=R.sat.b+(h-R.sat.b)*R.sat.k;if(hSmooth<R.sat.b)hSmooth=R.sat.b+(hSmooth-R.sat.b)*R.sat.k;} // v11.131: a satellite (region.js rgRecord) ends at its base, its flank there a skirt onto its host
  // the carbonate cap's flank (v11.107, CARB above): spurs and chutes down the reef's slope, the crests hard
  let carb=0;if(R.carb){const capZ=smooth(T.r1+150,T.r1+450,rw)*smooth(CARB.base,CARB.base+150,hSmooth);
    if(capZ>0){const q0=awn*R.carb.n/TAU+0.35*(fbm(lx*0.0011+5+ns,lz*0.0011+9,2)-0.5)*2,q=((q0%1)+1)%1,s=smooth(0.2,0.9,1-Math.abs(2*q-1)),amp=0.6+0.4*fbm(lx*0.002+31+ns,lz*0.002+47,2);
      h+=CARB.A*capZ*amp*(s-0.4);carb=capZ*smooth(0.45,0.8,s);}}
  if(R.rimR!==undefined)lime=smooth(CARB.base,CARB.base+150,hSmooth); // v11.396: a reef's own record is limestone to its cap's foot
  // the caldera: a flat sandy floor at -22 inside a rim of land broken by passes (the passes run at -14: the lagoon's flushing)
  let lag=0,rise=0,rimA=0,rimK=0;
  // v11.128 (analysis_archipelago §3.3; the person, 13 Nov 2026: "the atolls' rims by the wind"): a model reef's rim by its side — windward (the shore the
  // waves strike, expoW) a broader flat at the reef's top, its passes fewer, the islets; in its own lee the crest under the sea by the chord of its lagoon
  // upwind (REEF_LEE), its islets gone with its depth and its passes more (Earth's atolls: the windward motu, the leeward reef flat submerged and cut by
  // passes). To v11.127 the islets and passes fell by the angular noise alone. No R.patch: ours' basalt rim, to v11.279 (no record now)
  const rwe=R.patch?2*expoW-1:0,rW=R.patch?R.rimW*(0.7+0.6*Math.max(0,rwe)):R.rimW,rdL=R.patch?Math.max(0,Math.min(REEF_LEE.D*(1-Math.exp(-2*R.rimR*Math.max(0,-rwe)/REEF_LEE.F)),R.rimH-R.lagH-15)):0;
  if(R.rimR!==undefined){lag=smooth(R.rimR-rW*0.4,R.rimR-rW*1.6,rw); // a record without a rim has no lagoon and no passes (v11.62: the giant)
    if(lag>0){const fl=R.lagH+1.5*(fbm(lx*0.02+5+ns,lz*0.02+3,2)-0.5)*2;h=lerp(h,R.patch?lagoonM(x,z,apronF(fl,R.rimH-rdL,R.rimR-rW*0.4-rw,apronW(R.rimR,rwe),x,z),R.rimH):fl,lag);if(R.patch)rise=LGR[0];} // v11.154: the apron and the floor by many scales // v11.123: the model's reefs' patch reefs and blue holes (R.patch); ours' floor as it was
    rimK=smooth(R.rimR-rW,R.rimR-rW*0.3,rw)*smooth(R.rimR+rW,R.rimR+rW*0.3,rw);
    const mm=R.rimM?rgAng(R.rimM,a):1;if(R.rimM)rimK*=mm;
    if(rimK>0)rimA=smooth(0.3-0.15*rwe,0.62-0.15*rwe,0.5+0.5*(an?anT(an,5,aw):angN(caw,saw,2.4,77+ns))); // v11.148: the passes' noise only on the rim's band — off it rimK is 0 and everything that reads rimA is multiplied by it (o.pass a zero either way; o.rimA itself, which nothing reads, is 0 off the band where it was the noise) // v11.123: the arc of the rim inside another's lagoon is none (region.js rgMargins)
    if(rimK>0){const rn=(fbm(lx*0.02+5+ns,lz*0.02+3,2)-0.5)*2,rc=R.patch?(R.rimH-rdL)+motuR(R,lx,lz,rw,R.rimR,rW,rn,rwe,R.rimH-rdL):(R.rimH||0)+2.5+3.5*rn;h=lerp(h,rc,rimK*rimA);h-=3*(1-rimA)*rimK;}
    if(mm<1)h=lerp(h,R.lagH,(1-mm)*smooth(R.rimR-rW*1.6,R.rimR-rW*0.4,rw)*smooth(R.rimR+rW*1.6,R.rimR+rW*0.4,rw));} // rimH (v11.102): the reef's top today, the model's (an atoll awash at 0, a drowned one under); ours none, so +2..+6
  // a high island's barrier reef (v11.121, region.js rgCap): a cap of reef over the ground by max — the lagoon inside the ring (the land stands above
  // it), the crest awash with islets where the noise is high and passes where it is low (an atoll's rim's), outside a wall and the fore-reef down
  // onto the flank. Ours and the records with a rim have none, so nothing here moves them
  if(R.barrier){const B=R.barrier,n1=(fbm(lx*0.02+5+ns,lz*0.02+3,2)-0.5)*2,be=2*expoW-1,bw=B.w*(0.7+0.6*Math.max(0,be)),bdL=Math.max(0,Math.min(REEF_LEE.D*(1-Math.exp(-2*B.r*Math.max(0,-be)/REEF_LEE.F)),B.top-B.lag-15)),bt=B.top-bdL, // v11.128: a barrier by its side too (Bora Bora's motu to windward, its pass to leeward)
    br=R.vly?R.land.r+(B.r-R.land.r)*(1-R.vly.kl*smooth(0.5,0,expoW)):B.r, // v11.151: the ring where it stands on this side — stepped back in the lee (region.js rgRingAt, RG_VLY.kl)
    inK=smooth(br-bw*0.4,br-bw*1.6,rw),crK=smooth(br-bw,br-bw*0.3,rw)*smooth(br+bw,br+bw*0.3,rw),ra=smooth(0.3-0.15*be,0.62-0.15*be,0.5+0.5*(an?anT(an,5,aw):angN(caw,saw,2.4,77+ns)));
    const bm=R.rimM?rgAng(R.rimM,a):1,ck=crK*bm,bl=(1-bm)*smooth(br-bw*1.6,br-bw*0.4,rw)*smooth(br+bw*1.6,br+bw*0.4,rw); // v11.123: one margin; the lagoon's features
    let rp=ra,dp=0;if(R.vly){const pw=smooth(0.2,0.6,_vy.m);rp=ra*(1-pw);dp=1.5*R.vly.ic*pw*ck;} // v11.151: a pass where a master's channel meets the reef (its depth the channel's), the lagoon's floor vlyLag's
    const c=lerp(lerp(rw<=br?lerp(bt-14,R.vly?vlyLag(R,B,x,z,n1,rw,br,be):lagoonM(x,z,apronF(B.lag+1.5*n1,bt,br-bw*0.4-rw,apronW(B.r,be),x,z),B.top),inK):bt-14-(rw-br)*B.s,bt+motuR(R,lx,lz,rw,br,bw,n1,be,bt),ck*rp)-3*(1-rp)*ck-dp,B.lag,bl);
    const lr=rw<=br&&inK>0?LGR[0]:0;if(c>hSmooth)hSmooth=c;if(c>h){const u=smooth(0,LAG_FE.d,c-h),v=Math.max(ck,smooth(LAG_FE.d*4,LAG_FE.d*12,c-h));h=c;lag=inK*u;rise=lr;rimK=ck*u;rimA=rp;lime=lerp(lime,1,v);gone*=1-v;}} // v11.400 (LAG_FE): the fill thins to nothing against the rock that stands out of it
  // a seamount's summit (v11.102; the sill's summits' rule of v11.58): swept bare by the current over its upper 200 m, the ooze lying only in
  // the hollows of a noise; R.bare is the summit's height
  // and knobbed (v11.102): pillow mounds and small cones R.knob high on the summit's upper 200 m, on h alone, so they read as relief (the gardens
  // and the mounds on them, DEEP §3: the sill's knobs did this to v11.101)
  let bare=0;if(R.bare!==undefined){const zone=smooth(R.bare-260,R.bare-140,h);bare=zone*smooth(0.3,0.5,fbm(lx*0.004+44+ns,lz*0.004+19,2));if(R.knob&&zone>0)h+=R.knob*zone*smooth(0.5,0.75,fbm(lx*0.008+17+ns,lz*0.008+63,3));}
  o.isl=smooth(R.fade[1],R.fade[0],rw); // the island's influence here (v11.102: sample blends every record's)
  o.bare=bare;o.carb=carb;o.h=h;o.hs=hSmooth;o.rw=rw;o.cw=cw;o.young=young;o.age=age;o.heat=heat;o.lag=lag;o.rise=rise;o.rimK=rimK;o.rimA=rimA;o.pass=(1-rimA)*rimK;o.shelfEdge=smooth(T.r0-50,T.r0+30,rw)*smooth(T.r1+150,T.r1-50,rw);o.upW=upW*(1-shc);o.expoW=expoW*(1-shw);
  o.sand=sand;o.rock=rock;o.lime=lime;o.gone=gone+vcut;o.ws=R.ws===undefined?0:R.ws;o.wth=Math.max(age,R.dead||0); /* v11.396: the rock (FI above) */
  // v11.477: the great slide let the sea in over ground the old noise had shaped: the pools, islets and shallows of the scar's shore, and the second of the first two bays among them, are its mounds drowned.
  // What lies under the highest tide there is as it was, to the bit; from LVS.keep[0] to [1] m over the sea the land's own shape takes over, and a mound that stood out of the water keeps LVS.low of its height (less what a
  // valley has cut there since). Both let go as the new ground rises from LVS.top[0] to [1], not at a height: a slide's side or a valley's stands beside old ground 20 to 100 m lower, and a limit there was a sheer tear (test/flows.js)
  if(R.jt!==undefined&&!_wbl&&h<LVS.top[1]&&(jk>0||h>=LVS.keep[0])){const T=_lvs.T,D=_lvs.down;let h1=w1;if(h1!==h1){_wbl=true;h1=islandH(R,x,z,_islC,plx,plz);_wbl=false;}const C=_islC,K=LVS.keep,b0=K[0]+LVS.low*(h1-K[0])-vcut;
    if(h1<K[1]||b0>h){const w=smooth(LVS.top[1],LVS.top[0],h),s=smooth(K[0],K[1],h1),b=Math.max(h,b0),q=lerp(h,lerp(h1,b,s),w);o.hs=lerp(hSmooth,lerp(C.hs,hSmooth+0.5*(b-h),s),w);o.h=q;
      _lvs.T=lerp(1,s,w)*T;_lvs.down=D;_lvs.cut=lerp(1,s,w)*vcut;_lvs.scar=cQ;if(w*(1-s)>0.5){o.rw=C.rw;o.cw=C.cw;o.young=C.young;o.age=C.age;o.sand=C.sand;o.rock=C.rock;o.gone=C.gone;o.wth=C.wth;}return q;}_lvs.T=T;_lvs.down=D;}
  if(R.land){_lvs.cut=vcut;_lvs.scar=cQ;}
  return h;
}
// sample(x,z) → {h, f}: the ground and the conditions. `out` may be passed to reuse the field array.
// Substrate f[sub] here leaves out steepness (the cell adds it from its grid; far.js from two extra samples: fixF).
// a record's influence at (x, z) without its ground (v11.102): the upwelling's fade by the warped radius and the current's aspect, as islandH has
// them — for a record sample() need not compute whole (under the ground there), whose share of the seamount effect still counts
const _iw={isl:0,upW:0};
// v11.135: a lobed record's outline at its own angle (region.js rgLobe: a table over the turn, its farthest lobe 1)
// v11.151: a uniform cubic B-spline through the table (to v11.150 straight lines between its 48 points: the slope of every lobed record's ground
// kinked along 48 rays from its centre, a faceted cone with creases to the summit — the sixth sheet's "shape of our islands in the generator").
// Its weights are never negative and sum to 1, so it never stands past the table's own greatest (lmax: sc still the farthest lobe)
function lbAt(T,a){const N=T.length-1;let u=a*(N/TAU);u-=Math.floor(u/N)*N;const i=Math.min(N-1,Math.floor(u)),t=u-i,t2=t*t,t3=t2*t,q=1-t;return (q*q*q*T[i>0?i-1:N-1]+(3*t3-6*t2+4)*T[i]+(3*(t2-t3+t)+1)*T[i+1]+t3*T[i+2<=N?i+2:1])/6;} // T[N] is T[0], so i+2 = N+1 is T[1]
// its scale at its own angle a and radius rb (unfolded): the lobe whole to 1.2 times its land's or rim's radius (lbR), fading to lbG of it two radii
// further out, as Earth's deep flanks are smoother than their coasts; over lmax, so never past 1 (sc carries the farthest lobe)
// a record's own radius at (dx, dz) from its centre: turned, scaled, squeezed and lobed as islandH reads it (its turn's cosine and sine kept on it)
let _rlx=0,_rlz=0; // v11.138: the last recLoc's point in the record's own frame, for its ridges' bound (rdgBound)
function recLoc(R,dx,dz){if(R._c===undefined){R._c=Math.cos(R.rot||0);R._s=Math.sin(R.rot||0);}let lx=dx*R._c+dz*R._s,lz=dz*R._c-dx*R._s;lx/=R.sc;lz/=R.sc;if(R.asq)lz*=R.asq;const u=hyp2(lx,lz);
  if(!R.lobe){_rlx=lx;_rlz=lz;return u;}const f=lbF(R,Math.atan2(lz,lx),u*R.lmax);_rlx=lx/f;_rlz=lz/f;return u/f;}
// v11.138: the most a record's submarine ridges can raise its ground at the last recLoc's point (region.js rgRidges; islandH's ridges): on an arm's
// crest its height from the shelf's edge less its fall, its cones and the knee (60); past the widest half-width and wander (1.6 W) down the
// gentlest side (0.14). sample() takes it with the bound table, which holds the island's profile alone — a bound by the point, not the radius
// v11.138: a ridge's envelope at d along its arm (from the shelf's edge) and lat across it: islandH's crest without its noise (the fall steepening
// to twice by its end, the tip sunk) and its cones (40) and the knee (15) on top, its widest half-width (1.4 W, tapering as islandH's) and wander
// (0.15 W), its gentlest side (0.14) — the most the ridge can stand there
function rdgEnv(G,d,lat){const dp=Math.max(0,d),u=dp/G.L;return G.h0-G.s*dp*(1+u)-400*smooth(0.8,1,u)+55-0.14*Math.max(0,lat-G.W*(1.4*(1-0.75*u)*smooth(-2*G.W,0,d)+0.15));}
// the same from the point before the lobe's step (turned, scaled, squeezed: no atan2) — the lobe only pushes a point outward along its own ray (its
// scale ≤ 1 over sc), so the point's d and lat are at least these and the envelope, falling with both, at most this: past an island's reach,
// sample() asks this first and turns a point to the record's own frame only near a ridge
function rdgNear(R,dx,dz){if(R._c===undefined){R._c=Math.cos(R.rot||0);R._s=Math.sin(R.rot||0);}let lx=(dx*R._c+dz*R._s)/R.sc,lz=(dz*R._c-dx*R._s)/R.sc;if(R.asq)lz*=R.asq;const G=R.rdg;let b=-1e9;
  for(let k=0;k<G.c.length;k++){const p=lx*G.c[k]+lz*G.n[k];if(p<=0||p-G.r0>=G.L)continue;const c=rdgEnv(G,Math.max(0,p-G.r0),Math.abs(lz*G.c[k]-lx*G.n[k]));if(c>b)b=c;}return b;}
// the most a record's submarine ridges can raise its ground at the last recLoc's point; sample() takes it with the bound table, which holds the
// island's profile alone — a bound by the point, not the radius
function rdgBound(R){const G=R.rdg;let b=-1e9;for(let k=0;k<G.c.length;k++){const d=_rlx*G.c[k]+_rlz*G.n[k]-G.r0;if(d<=-2*G.W||d>=G.L)continue;const c=rdgEnv(G,d,Math.abs(_rlz*G.c[k]-_rlx*G.n[k]));if(c>b)b=c;}return b;}
function lbF(R,a,rb){const l=lbAt(R.lobe,a),g=R.lbG+(1-R.lbG)*clamp(1-(rb-1.2*R.lbR)/(2*R.lbR),0,1);return R.bite?(1+(l-1)*g)/R.lmax*(1-g*(R.btR?smooth(0.5*R.lbR,R.btR,rb):1)*btAt(R.bite,a)):(1+(l-1)*g)/R.lmax;}
// v11.154 (analysis_archipelago §10.12, sheet 9's "circular" blobs): the margin's bites (region.js rgBite) — the depth a scar takes from the scale at
// its angle, read straight between the table's points (a scar's corners are sharp: its headlands), by the lobe's own fade outward; on a high island
// (R.btR) growing from half its land's radius to its reef's or shelf's, so the scar bites the shelf and the reef more than the old coast (the halo)
function btAt(T,a){const N=T.length-1;let u=a*(N/TAU);u-=Math.floor(u/N)*N;const i=Math.min(N-1,Math.floor(u));return T[i]+(T[i+1]-T[i])*(u-i);}
function islandW(R,x,z,plx,plz){let lx=x-R.x,lz=z-R.z;if(plx!==undefined){lx=plx;lz=plz;}else{if(R.rot){const c=Math.cos(R.rot),s=Math.sin(R.rot),tx=lx*c+lz*s;lz=lz*c-lx*s;lx=tx;}if(R.sc!==1){lx/=R.sc;lz/=R.sc;}if(R.asq)lz*=R.asq;if(R.lobe){const f=lbF(R,Math.atan2(lz,lx),hyp2(lx,lz)*R.lmax);lx/=f;lz/=f;}} /* v11.148: plx, plz as islandH's */
  const ns=R.ns,an=R.an,r=hyp2(lx,lz),a=Math.atan2(lz,lx),aS=a+0.32*(an?anT(an,0,a):angNoise(a,1.6,11+ns)),jk=R.jt===undefined?1:smooth(R.jt[1],R.jt[0],r*(1+0.16*anT(an,1,aS))),aw=R.jt===undefined?aS+0.22*(fbm(lx*0.0035+80+ns,lz*0.0035+20,3)-0.5)*2:aS;let rw=r*(1+0.16*(an?anT(an,1,aw):angNoise(aw,1.2,29+ns)));if(jk<1)rw+=(1-jk)*coastWave(x,z,ns)/(hyp2(x-R.x,z-R.z)/Math.max(r,1));
  const ag=R.asq?Math.atan2(z-R.z,x-R.x):R.rot?a+R.rot:a;_iw.isl=smooth(R.fade[1],R.fade[0],rw);_iw.upW=(0.5-0.5*(Math.cos(ag)*CUR_C+Math.sin(ag)*CUR_S))*(R.sh?1-shT(R.sh,1,ag):1);return _iw;}
// ---------- the islands' shelter of each other (v11.117; analysis_flora_diversity §5.4; the person, 12 Nov 2026: "YES to islands shielding each other") ----------
// A record's aspect to the wind and the current (expoW, upW in islandH) was its own alone: every atoll's windward face surf and its fed face a
// forest, whatever stood upwind — the review found atolls 1 and 30 Ma old with the same flora in the same proportions. An island or a reef at
// the surface upwind casts a wave shadow: the swell bent round it fills in and the trade sea grows back over its fetch (SHELTER.w: e-fold L,
// tops from lo to hi count, a reef awash fully). Anything that stands up into the current casts a wake: slower water past it, so less upwelling
// on the next flank and a slower current (flow reads upW) — e-fold a few times the obstacle's width (SHELTER.c). A shadow starts past the
// obstacle's own width (t − w), within its width plus `edge` across. Per record, at its coast, by the world angle: R.sh, SHELTER.n bins of
// each, built once at load (shelterBuild, region.js after rgBuild) from every other record's place, width and top; islandH and islandW scale
// expoW and upW by one less it. GLOBE §9 stage 5 names it: "where two members of one age stop being the same".
const SHELTER={n:32,edge:3000,w:{L:30000,cap:0.7,lo:-25,hi:-3},c:{L0:12000,k:1.5,cap:0.5,lo:-200,hi:-20}}; // the pins (ours, the giant) cast shelter and take none: their fields were set by hand against what stands round them (the drowned atoll up-current of ours, GLOBE §9)
function shWidth(R){return (R.land?R.land.r:R.rimR!==undefined?R.rimR+R.rimW:R.flank?R.flank.r:300)*(R.sc||1);}
// v11.129: an oval record's half-width along the unit world direction (ux, uz) — its support there; a round one's shWidth, the same doubles
function shSupport(R,ux,uz){const w=shWidth(R);if(!R.asq&&!R.lobe)return w;const c=Math.cos(R.rot||0),s=Math.sin(R.rot||0),p=ux*c+uz*s,q=(uz*c-ux*s)/(R.asq||1);return w*Math.sqrt(p*p+q*q)*(R.lobe?lbF(R,Math.atan2((uz*c-ux*s)*(R.asq||1),p),0):1);} // v11.135: and its lobe that way
// and its radius toward the unit world direction (ux, uz) — where its outline meets the ray from its centre
function shRadius(R,ux,uz){const w=shWidth(R);if(!R.asq&&!R.lobe)return w;const c=Math.cos(R.rot||0),s=Math.sin(R.rot||0),p=ux*c+uz*s,q=(uz*c-ux*s)*(R.asq||1);return w/Math.sqrt(p*p+q*q)*(R.lobe?lbF(R,Math.atan2(q,p),0):1);} // v11.135: and its lobe that way
function shTop(R){const v=R.land?R.land.h:R.rimR!==undefined?R.rimH:(R.h0||0)+(R.knob||0);return Number.isFinite(v)?v:-1e4;}
function shelterBuild(){const N=SHELTER.n,W=SHELTER.w,C=SHELTER.c,E=SHELTER.edge,wx=Math.cos(WIND_A),wz=Math.sin(WIND_A),cx=Math.cos(CUR_A),cz=Math.sin(CUR_A);
  const Q=ISLANDS.map(R=>({R:R,x:R.x,z:R.z,w:shWidth(R),ww:shSupport(R,-wz,wx),lw:shSupport(R,wx,wz),wc:shSupport(R,-cz,cx),lc:shSupport(R,cx,cz),bw:smooth(W.lo,W.hi,shTop(R)),bc:smooth(C.lo,C.hi,shTop(R))})); // v11.129: each one's half-width across the wind and the current and its half-length along them (an oval's by its axis; a round one's all w)
  for(const A of Q){if(!A.R.state)continue;const T=new Float32Array(2*(N+1)); /* a pin: no table */
    for(let i=0;i<=N;i++){const a=i/N*TAU,ra=A.R.asq||A.R.lobe?shRadius(A.R,Math.cos(a),Math.sin(a)):A.w,px=A.x+Math.cos(a)*ra,pz=A.z+Math.sin(a)*ra;let pw=1,pc=1;
      for(const B of Q){if(B===A)continue;const dx=px-B.x,dz=pz-B.z;
        if(B.bw>0){const t=dx*wx+dz*wz-B.lw,c=Math.abs(dx*wz-dz*wx);if(t>0&&t<4*W.L&&c<B.ww+E)pw*=1-B.bw*smooth(B.ww+E,B.ww,c)*Math.exp(-t/W.L);}
        if(B.bc>0){const L=Math.max(C.L0,C.k*B.wc),t=dx*cx+dz*cz-B.lc,c=Math.abs(dx*cz-dz*cx);if(t>0&&t<4*L&&c<B.wc+E)pc*=1-B.bc*smooth(B.wc+E,B.wc,c)*Math.exp(-t/L);}}
      T[i]=W.cap*(1-pw);T[N+1+i]=C.cap*(1-pc);}
    A.R.sh=T;}}
function shT(T,k,a){const N=SHELTER.n;let u=a*(N/TAU);u-=Math.floor(u/N)*N;const i=Math.min(N-1,Math.floor(u)),t=u-i,q=k*(N+1)+i;return T[q]+(T[q+1]-T[q])*t;} // a record's shelter at world angle a: k 0 the waves', 1 the current's
// ---------- the records' index (v11.103, GLOBE §10 step 1) ----------
// The lookups by place — sample(), and per vertex apronAt (and coneK to v11.279) — take the records near a point from a grid of RIX.B-metre buckets, each
// holding (in ISLANDS order, so every loop meets them as before) the records whose reach or apron's run-out, the larger, touches it. To v11.102
// each lookup tested every record: two dozen now, the province's 159 and more as the world grows (GLOBE §10). Built on first use: ISLANDS is
// fixed once region.js has pushed the model's records at load (rgBuild, which grows the pins' reach too). RIX.on false is the old loop over
// every record, which test/records.js holds the index to, to the bit.
const RIX={on:true,B:2000,n:-1,x0:0,z0:0,nx:0,nz:0,L:null,all:null,none:[]};
function rixRange(R){const foot=R.fade?R.fade[1]:6000;return Math.max(R.reach*R.sc,(R.rdgR||0)*R.sc,foot+Math.min(APRON_L[2],APRON_L[0]+(R.land?APRON_L[1]*R.land.r:0)));} // apronR's run-out, as it reads it
function rixBuild(){const B=RIX.B,N=ISLANDS.length,rg=ISLANDS.map(rixRange);let x0=1e18,x1=-1e18,z0=1e18,z1=-1e18;
  ISLANDS.forEach((R,i)=>{if(R.core&&R.core>R.reach*R.sc)throw new Error('the records\' index: '+R.id+'\'s core is past its reach');x0=Math.min(x0,R.x-rg[i]);x1=Math.max(x1,R.x+rg[i]);z0=Math.min(z0,R.z-rg[i]);z1=Math.max(z1,R.z+rg[i]);});
  x0=Math.floor(x0/B)*B;z0=Math.floor(z0/B)*B;const nx=Math.max(1,Math.ceil((x1-x0)/B)),nz=Math.max(1,Math.ceil((z1-z0)/B)),L=new Array(nx*nz);for(let k=0;k<L.length;k++)L[k]=[];
  ISLANDS.forEach((R,i)=>{const r=rg[i],i0=Math.max(0,Math.floor((R.x-r-x0)/B)),i1=Math.min(nx-1,Math.floor((R.x+r-x0)/B)),j0=Math.max(0,Math.floor((R.z-r-z0)/B)),j1=Math.min(nz-1,Math.floor((R.z+r-z0)/B));
    for(let j=j0;j<=j1;j++)for(let ii=i0;ii<=i1;ii++){const bx=x0+ii*B,bz=z0+j*B,dx=Math.max(bx-R.x,0,R.x-bx-B),dz=Math.max(bz-R.z,0,R.z-bz-B);if(dx*dx+dz*dz<=r*r)L[j*nx+ii].push(i);}}); // the bucket's nearest point to the centre within the range
  Object.assign(RIX,{n:N,x0,z0,nx,nz,L,all:ISLANDS.map((R,i)=>i)});}
// the indices of the records that can matter at (x, z), in ISLANDS order
function recsAt(x,z){if(RIX.n!==ISLANDS.length)rixBuild();if(!RIX.on)return RIX.all;const i=Math.floor((x-RIX.x0)/RIX.B),j=Math.floor((z-RIX.z0)/RIX.B);return i>=0&&j>=0&&i<RIX.nx&&j<RIX.nz?RIX.L[j*RIX.nx+i]:RIX.none;} // a NaN point is in no bucket: no records, and sample()'s ground is NaN as the loop over every record left it
// v11.114: where two records' grounds meet, smax's knee fills the corner by up to a quarter of it — the sediment apron in a saddle between two
// flanks (v11.58, BASIN.knee 200: up to 50 m). Near the sea the same fill made land: two banks' lagoons at −20 met at +30, three at up to +90,
// plateaus of hundreds of km² on coalesced banks that no member of the model has (m122's 126 km² by the old square, m109's 822 at 108 km east;
// seen on the province's map, 11 Nov 2026). The fill now stops at FILL_TOP, a bank's lagoon floor: the knee shrinks so the corner never rises
// past it (top + k/4 ≤ FILL_TOP), and above it the grounds meet at their plain max. A meeting deeper than FILL_TOP − 50 is as before.
// v11.123: −150 (−20 to v11.122). Merged reefs' lagoons (step 3's one margin) meet at 30–60 m, and the knee filled their overlap to the old
// −20 — a flat disc of 'sediment' standing in a lagoon where one floor runs on. The fill is a saddle's apron between two flanks: below the
// light, where lagoons and shelves never meet; above −150 two grounds meet at their plain max
const FILL_TOP=-150;
function fillK(a,b){return Math.min(BASIN.knee,Math.max(0,4*(FILL_TOP-Math.max(a,b))));}
const _isD=[],_isL=[],_isI=[],_isB=[],_isE=[],_isO=[],_isX=[],_isZ=[],_plO={lag:0,rimK:0,rimA:0,nx:0,nz:0,isl:0,carb:0,hs:0,sd:0};
let RG_GR=null,_grO={hill:0,s:0}; // v11.144: the floor's grain, region.js rgGrainBuild's (null until region.js has run)
let RG_SAD=null; // v11.143: the saddles between neighbours, region.js rgSaddles' (null until region.js has run)
let RG_PL=null; // v11.122: the plateau's platform, region.js rgPlatform's (null until region.js has run, so the chimney's sample() at load sees none) // the records' squared distances in this sample; those in reach, highest bound first, and their bounds (v11.102)
const _SH_F=new Float32Array(NF); // sampleH's fields, never read (v11.205)
function sampleH(x,z){return sample(x,z,_SH_F).h;} // the ground's height only (v11.205): sample() without a new Float32Array for fields no one reads — 25 callers made one a call
function sample(x,z,out){
  if(!NL_K&&NL_C!==null&&NL.on)nlChoose();const nlL=NL.on&&nlIn(x,z)?NL_OFF===0?nlHere(x,z):NL_OFF===2?NL_ONE:null:null; // v11.492: new lava in the sea (region.js NL); asked first, for a delta is made by asking the ground
  // the islands: the highest in reach wins the conditions; the rest raise the ground under it through smax (a volcano on another's flank)
  let o=_islA,spare=_islB,best=null,h=-1e9,hSmooth=-1e9,rNear=1e9,core=false,n=0;const LR=recsAt(x,z),N=LR.length; // the records near here (v11.103: the index's; rNear is theirs, read only where no record is in reach and nothing then uses it)
  for(let q0=0;q0<N;q0++){const i=LR[q0],R=ISLANDS[i],dx=x-R.x,dz=z-R.z,d2=dx*dx+dz*dz;_isD[i]=d2;if(d2<rNear)rNear=d2; // squared: Math.hypot is slow, and two dozen records a sample
    const rr=R.reach*R.sc;if(d2>rr*rr){ // past its island's farthest reach (sc the farthest stretch; its core is inside it): only its ridges can matter here
      if(!R.rdg)continue;const rq=R.rdgR*R.sc;if(d2>rq*rq||rdgNear(R,dx,dz)<R.rdgF)continue;} /* rdgF: the deepest floor under its ridges, less the hills and the knees (rgBuild) */
    // v11.135: the record's own radius (recLoc: an oval's or a lobed record's frame; the world distance for a round one, as before) for its core, its
    // reach, its bound, its quiet and its influence — to v11.134 the world distance over sc, loose by the farthest stretch, and the core and the
    // influence by the world distance alone, which across an oval's short axis (v11.129) or off a lobe is past them
    const own=R.sc!==1||R.rot||R.lobe,rl=own?recLoc(R,dx,dz):Math.sqrt(d2);_isL[i]=rl;_isO[i]=own?1:0;_isX[i]=_rlx;_isZ[i]=_rlz; /* v11.148: its point in its own frame kept (recLoc's), for islandH and islandW below */if(R.core&&rl<R.core)core=true;if(rl>R.reach&&!(R.rdg&&rl<=R.rdgR))continue;
    // a record with a bound table (region.js rgBound: the model's and the giant) by the most its ground can stand here; ours, with no table, first. The table is by
    // the record's own radius, which is never less than the world distance over its sc (v11.129: an oval's sc is its long axis's; every record's was 1 before)
    let b=rl>R.reach?-1e9:R.hi?R.hi[Math.min(R.hi.length-1,Math.floor(rl/R.hiS))]:Infinity;if(R.rdg){const c=rdgBound(R);if(c>b)b=c;} /* v11.138: its ridges' bound at this point; past its island's reach its ridges' alone */let k=n++;while(k>0&&_isB[k-1]<b){_isI[k]=_isI[k-1];_isB[k]=_isB[k-1];k--;}_isI[k]=i;_isB[k]=b;}
  rNear=Math.sqrt(rNear);
  const fl=core?0:rgFloor(x,z),flo=fl-BASIN.hill-2.5*BASIN.knee; // the model's floor (v11.102) and its lowest less 2.5 knees: a record under that is under the ground, smax exact
  // the seamount effect (v11.102): each record's influence (isl, its fade) and its current's aspect (upW), blended — the influences' union
  // 1-Π(1-isl), the aspect weighted by them — where to v11.101 the highest record's alone counted, and the halos of two neighbours met on a straight seam
  let iS=0,iU=0,iP=1,iN=0,iU1=0,iI1=0;
  for(let q=0;q<n;q++)_isE[q]=0; // v11.121: every record's mark cleared, not only those the loop reaches before its break — to v11.120 a record past the break kept the last sample's mark, and its influence (flow, nut) was left out or not by whatever was sampled before
  for(let q=0;q<n;q++){const i=_isI[q],R=ISLANDS[i],b=_isB[q];_isE[q]=0;
    // v11.102: a record that can neither raise the ground nor be the highest is not computed, nor are the rest (their bounds are lower); one under
    // the ground whose fields but its influence are open water's there (past `quiet`) is not either. Exact: the ground is as if they were
    if(best&&b<Math.min(o.h,o.hs)-BASIN.knee)break;if(!core&&b<flo){if(_isL[i]>R.quiet)continue;}
    let w;
    const own=_isO[i]===1,px=own?_isX[i]:undefined,pz=own?_isZ[i]:undefined;
    if(best){islandH(R,x,z,spare,px,pz);w=spare;if(spare.h>o.h){h=smax(spare.h,h,fillK(spare.h,h));hSmooth=smax(spare.hs,hSmooth,fillK(spare.hs,hSmooth));const t=o;o=spare;spare=t;best=R;}else{h=smax(h,spare.h,fillK(h,spare.h));hSmooth=smax(hSmooth,spare.hs,fillK(hSmooth,spare.hs));}}
    else{h=islandH(R,x,z,o,px,pz);hSmooth=o.hs;best=R;w=o;}
    _isE[q]=1;if(w.isl>0){iS+=w.isl;iU+=w.isl*w.upW;iP*=1-w.isl;iN++;iU1=w.upW;iI1=w.isl;}}
  for(let q=0;q<n;q++){if(_isE[q])continue;const i=_isI[q],R=ISLANDS[i];if(_isL[i]>R.fade[1]/0.84)continue; // the rest: their influence alone (v11.135: by their own radius)
    const own=_isO[i]===1,w=islandW(R,x,z,own?_isX[i]:undefined,own?_isZ[i]:undefined);if(w.isl>0){iS+=w.isl;iU+=w.isl*w.upW;iP*=1-w.isl;iN++;iU1=w.upW;iI1=w.isl;}}
  if(!best){o.rw=rNear;o.carb=0;o.cw=0;o.young=0;o.age=AGE.sea;o.heat=0;o.lag=0;o.rise=0;o.rimK=0;o.rimA=0;o.pass=0;o.shelfEdge=0;o.upW=0;o.expoW=0;o.bare=0;o.lime=0;o.gone=0;o.sand=0;o.rock=0;o.ws=1e4;o.wth=AGE.sea;} // open water: the floor's conditions alone
  let rw=o.rw,carb=o.carb,cw=o.cw,heat=o.heat,lag=o.lag,rise=o.rise,rimK=o.rimK,pass=o.pass,shelfEdge=o.shelfEdge,upW=iN===1?iU1:iN?iU/iS:0,expoW=o.expoW,bare=o.bare,young=o.young,age=o.age,lime=o.lime,gone=o.gone,ws=o.ws,wth=o.wth,fan=0; // let since v11.122: the platform below may take them // upW: the blend's (one record alone: its own, to the bit)
  // the floor (fl, above) with its hills under every record. Skipped inside a record's core (ours and the
  // giant's 2400: the warped radius is under 2900 there, the flank above -600, the floor under -1040, and smax is exact past its knee — the
  // island is untouched to the bit)
  let isl=1;
  let grH=0,flB=-1e9,fC=0;if(!core){let fd=0;if(RG_FL&&RG_FL.C){const g=rgFanG(x,z);fC=g.c;fd=g.d;} /* v11.284: a slide's fan (region.js rgFan): its ground below, its debris burying the grain */
    const gr=RG_GR?rgGrain(x,z,_grO,fd):BASIN.hill*(fbm(x*0.0007+23,z*0.0007+71,3)-0.5)*2,base=fl+gr;grH=RG_GR?_grO.hill:gr;flB=base; // v11.144: the floor's grain (region.js rgGrain: the abyssal hills, the old fracture zones, the seamounts; to v11.143 the hills of BASIN.hill)
    isl=iN===1?iI1:1-iP;h=smax(h,base,BASIN.knee);hSmooth=smax(hSmooth,RG_GR?fl+_grO.s:fl,BASIN.knee);} // the upwelling's fade is each island's (v11.62; ours' BASIN.fade by name to v11.279); the strongest here (v11.102); none in open water
  // the plateau's platform (v11.122, region.js rgPlat): where it stands above the records and the floor it is the ground, and the conditions
  // are its own — the lagoon's shelter and sand, the rim's rock and passes, the waves and the current by its margin's outward face, the wall's
  // spurs; outside it its influence joins the islands' (the seamount effect: a margin is a coast). Nothing here west of its box (ours, the old
  // square, the ±70.5 km world: it starts 120 km east)
  if(!core&&RG_PL){LGR[0]=0;const pg=rgPlat(x,z,_plO,flo);if(pg>-1e8){const P=_plO;isl=1-(1-isl)*(1-P.isl);
    if(pg>=h){h=pg;if(P.hs>hSmooth)hSmooth=P.hs;lag=P.lag;rise=LGR[0];rimK=P.rimK;pass=(1-P.rimA)*P.rimK;carb=P.carb;expoW=0.5-0.5*(P.nx*WIND_C+P.nz*WIND_S);upW=0.5-0.5*(P.nx*CUR_C+P.nz*CUR_S);
      bare=0;cw=0;young=0;age=AGE.sea;heat=0;lime=1;gone=0;wth=AGE.sea;shelfEdge=smooth(-200,-60,pg)*smooth(-20,-60,pg);rw=1e9;}}}
  if(!core&&RG_SAD){const sg=rgSad(x,z);if(sg>-1e8){const K=RG_SAD_K,sk=BASIN.knee,sS=smooth(-K.sh-K.b0,-K.sh-K.b0-300,sg),sH=(RG_GR?0.6:1)*grH; /* v11.280: to v11.279 both eased off within 4.5 km of the origin, round ours */
    if(!(h-sk-(sg+RG_STEP.up*RG_STEP.H+RG_STEP.cone.h1+Math.max(0,sH+K.rough)*sS*(RG_STEP.on?RG_STEP.hk:1))>0.001)){const sb=rgStep(sg,x,z),r=smax(h,sb+(sH+K.rough*(fbm(x*K.rS+61,z*K.rS+17,3)-0.5)*2)*sS*(RG_STEP.on?RG_STEP.hk:1),sk);if(r>h){h=Math.min(r,Math.max(h,FILL_TOP));hSmooth=Math.max(hSmooth,Math.min(sb,h));}}}} /* v11.152: the base stepped (region.js rgStep: flats and scarps), its skip by the most a step raises it */ /* v11.148: where the base with the most its hills and roll can add (the noise at its top) is still a knee under the ground, smax returns the ground itself and nothing here moves: the roll's noise is not taken there (the same doubles) */ // never above FILL_TOP: there the ground is the records' own (v11.114) // v11.143: the saddles' base between neighbours (region.js rgSad), the floor's hills on it and its own roll (rough m over 1/rS; none at its top), met with the ground by the floor's knee (a hard max within 3 km of ours, so its square is the same to the bit: the base is 125 m under it at the nearest) , never raising it past FILL_TOP
  // a slide's fan (v11.284, region.js rgFan): its fresh rubble where the floor is the ground (within 10–60 m of it)
  if(fC>0&&flB>-1e8){const wf=smooth(60,10,h-flB);if(wf>0){cw=Math.max(cw,fC*wf);young=Math.max(young,fC*wf);wth=lerp(wth,4,fC*wf);fan=fC*wf;}} /* v11.396: broken flank, grey, whatever sea it was built in */
  let nlK=false,nlN=0,nlS=0,nlU=0,nlB=0;if(NL.on&&NL_OFF===0&&LF_C!==null&&x>LF_B[0]&&x<LF_B[2]&&z>LF_B[1]&&z<LF_B[3]){const L=lfHere(x,z);if(L.length){const g=lfAt(L,x,z,h);if(g.k>0){nlK=true;nlN=g.n;nlU=0.94;nlB=1;hSmooth+=0.5*(g.h-h);h=g.h;young=lerp(young,0.8,g.n);age=lerp(age,1.2,Math.max(g.n,g.m));wth=lerp(wth,1.2,Math.max(g.n,g.m));}}} /* v11.492: the lava falls (region.js LF), and what ran on from them; a delta lies over its end */
  if(nlL!==null&&nlL.n>0){const g=nlAt(nlL,x,z,h);if(g.k>0){if(nlN<g.n||!nlK){nlN=g.n;nlU=g.sub;nlB=g.bare;}nlK=true;nlS=g.sand; /* taken out at once: the reef's place, below, may ask for the ground again */ hSmooth+=0.5*(g.h-h);h=g.h;young=lerp(young,0.8,g.n);age=lerp(age,g.age,g.n);wth=lerp(wth,g.age,g.n);}}
  let ccK=0;if(CC.on&&CC_OFF!==1&&x>CC_B[0]&&x<CC_B[2]&&z>CC_B[1]&&z<CC_B[3]){const g=ccAt(x,z,h);if(g>h){const k=smooth(0,4,g-h);hSmooth=lerp(hSmooth,g,k);h=g;ccK=1;young*=1-k;const o=lerp(CC.age,CC.soil,smooth(0,6,h));age=lerp(age,o,k);wth=lerp(wth,o,k);gone*=1-k;lime*=1-k;if(k>0.5)ws=-1e4;}} // v11.501: the column coast (region.js CC): the turf on it, and the mass inside it. It cooled on land, so it is no pillow lava, though the open sea's floor is where half of it stands
  let vtK=0;if(x>VT_B[0]&&x<VT_B[2]&&z>VT_B[1]&&z<VT_B[3]){heat=vtHeat(x,z)*smooth(2,-1,h);if(heat>0){vtK=smooth(VTR.bare[0],VTR.bare[1],heat);if(VT_M!==0)h+=VT.mound[0]*VT_M*smooth(-1,-3,h);young=lerp(young,0.7,vtK);lime=lerp(lime,-0.5,vtK);}} // v11.511: a live volcano's heat in the sea (region.js VT): bare new lava, for the sour water leaves no lime on it and no crumbs between, and a low mound at a mouth
  // ---- the conditions ----
  const f=out||new Float32Array(NF),light=smooth(-150,-10,h);
  const flow=clamp((lerp(0.4,0.2+0.6*upW,isl)*(0.55+0.45*shelfEdge)+0.8*pass)*(1-0.85*lag),0,1); // v11.58: the wake fades to the basin's steady 0.4 past the island (v11.102: the sill's gap and its jet, 0.95, went with the sill)
  const expo=clamp((0.25+0.75*expoW)*smooth(-30,-6,h)*(1-0.9*lag),0,1);SWELL[0]=(0.25+0.75*expoW)*(1-0.9*lag); // SWELL: how hard this coast is struck, whatever the depth (v11.445, for whoever asked)
  const nut=clamp((0.12+(0.10+0.45*upW)*isl+0.3*shelfEdge+0.5*heat)*(1-0.65*lag),0,1); // v11.58: the seamount effect is the island's; the open water's is sparse (0.12) (v11.102: the gap's +0.35 went with the sill)
  // sediment cover: mud with depth; sand where the waves don't strip it (the lee), in patches, and on the lagoon floor
  const shelfS=smooth(-75,-12,h);
  let cover=0.1+0.75*smooth(-90,-260,h)+(shelfS>0||!(expoW<=1)?shelfS*(0.65*Math.pow(1-expoW,1.3)+0.25*(fbm(x*0.008+41,z*0.008+23,3)-0.5)*2):0)+0.45*lag; // v11.148: the shelf's sand only where the shelf is — below −75 its weight is 0 and the term a zero added to 0.1 or more, so the power and the noise are not taken (most of the world; the same double. expoW past 1 would make the power NaN: left to the old line)
  if(carb>0)cover-=CARB.k*carb; // the cap's spurs: cemented limestone the current keeps clean (v11.107)
  let sub=clamp(1-cover,0,1);if(cw>0)sub=lerp(sub,0.66,cw);sub=lerp(sub,rise>0?lerp(0.33,PR.hard,rise):0.33,lag);LGR[0]=rise>0?rise*lag:0; // a collapse's floor and its fan are rubble (v11.283, v11.284; v11.279 ours' fan's); the lagoon floor is sand
  if(o.rock>0)sub=Math.max(sub,o.rock); // v11.398: the coast's fallen ground: rock where it broke, sand where it holds it
  if(o.sand>0)sub=lerp(sub,0.15,o.sand);
  sub=Math.max(sub,rimK); // bare rock: the rim band (v11.280: and to v11.279 ours' dikes' crests and the collapse's blocks)
  if(h>0.5)sub=Math.max(sub,0.3);
  if(nlK){const q=h<-2?nlN>0.3?1:0:nlN;sub=lerp(lerp(sub,0.12,nlS),nlU,q);lime=lerp(lerp(lime,NL.pale,nlS),-0.5-0.5*nlB,q); /* under water sand or black, nothing between: half of each is neither, and drew a brown line along the foot */} // v11.492: lime under 0 is new lava (FI)
  if(ccK&&h<0)sub=Math.max(sub,0.92);if(vtK>0)sub=lerp(sub,1,vtK);
  if(bare>0)sub=Math.max(sub,0.9*bare); // a seamount's summit is bare rock (the sill's summits', v11.58, are the model's seamounts' since v11.102)
  if(h<RF.top&&h>RF.land[3]){const w=reefPlace(x,z);if(w>0){const up=reefLand(x,z,h,sub,nut,young)*(nlK?w*(1-nlN):w)*(1-vtK);if(up>0){h+=up;if(!(lime<0))lime=Math.max(lime,RF.lime*smooth(0.15,0.8,up));sub=Math.max(sub,0.92*smooth(0.1,0.5,up));}}} // v11.404: the reef has built here since the sea came up to where it stands (v11.492: a lime under 0 is new lava, and stays it)
  let os=0;if(h<OS.band[0]&&h>OS.band[1]&&OS.on&&!OS_OFF&&NL_OFF===0){os=osPlace(x,z);if(os>0){const g=osLand(h,x,z,os);h=g.h;if(!(lime<0))lime=Math.max(lime,g.lime);sub=lerp(sub,g.sub,g.k);}} // v11.446: the shore of the last ice age: its cliff, its platform, its reef's lime
  if(RB.on&&!RB_OFF&&NL_OFF===0&&h<RF.top&&(os>0||h>-RB.d[1]-6&&reefPlace(x,z)>0)){const o=rbAt(x,z);if(o.up>0)h=Math.max(h,Math.min(h+o.up,RF.top-1));if(o.sand>0)sub=lerp(sub,0.33,o.sand);} // v11.438: the blocks' feet, and the sand round them
  const turb=clamp(expo*(1-sub)*0.7+0.4*nut*light+0.5*heat,0,1);
  const rel=clamp(0.5+(h-hSmooth)/REL.m,h>WOOD.spray[0]?-REL.deep:0,1); // v11.477: on land under 0 too, by a valley's depth (relCut, below WOOD)
  f[0]=sub;f[1]=flow;f[2]=expo;f[3]=nut;f[4]=turb;f[5]=Math.min(1,young);f[6]=heat;f[7]=lag;f[8]=rel;f[9]=age;f[10]=lime;f[11]=gone;f[12]=smooth(ws+40,ws-60,h)*(1-fan);f[13]=wth;
  return {h:h,f:f};
}
// ---------- the reef (v11.404, CORAL.md) ----------
// The person, 28 Dec 2026: "go with the reef is the ground, a test patch"; "Muted"; yes to the deep farmer of a red alga. A reef is ground that animals made, so it is here with the rest of the ground: how much of a spot is living coral and in which form (reefAt), and what the
// coral has built there since the sea came up to where it stands, some 7,000 years ago (reefLand; a few metres on a young volcano: Hawaii's calm slopes 2 mm a year, its surf's next to none). The skin of living pieces (coral.js) and the paint under them and past them (chunks.js terrainColor) both ask reefAt, so they agree.
// at: the places it is built, [x, z, radius, how wide its edge fades], m; the rule itself holds for any shore, and the list goes when the person has seen the first. Causes only: light, clear water (nut: where the water is rich, weed wins), hard ground, the waves, the age of the lava, the lowest tide (top: over it for three hours and a
// half at the worst, at dawn or dusk, as the Kimberley's stand). green: the depths of the farmers of a green alga (none, all, all, none), red: those of the farmers of a red, whose light goes deeper; surf: how much of the cover the breakers leave at the top, whole again by the second depth
const RF={on:true,sq:108,home:[[-18700,9470,270,70],[-26170,-2200,330,70]],top:-3.4,green:[3.4,5.4,18,56],red:[34,54,78,108],redK:0.5,surf:[0.3,4.5,9.5],nut:[0.76,0.55],rich:[0.68,0.61],hard:[0.45,0.72],young:[0.35,0.8,0.7],most:0.95,patch:[1/38,1/7,0.34,0.47,0.55],
  land:[4.2,9,18,-38],thick:1.1,lime:0.55,crust:[0.38,0.30,0.28,0.8],kn:{c:23,p:0.62,r:[2.6,5.6],h:[1.1,3.4]},
  // the forms, in the skin's order: cauliflower heads (the surf's), lobed mounds, finger thickets, plates in tiers, the red farmer's plates. Their colour as the eye sums a field of them (the paint), muted: brown, olive, a dull pink
  col:[[0.37,0.33,0.26],[0.36,0.37,0.23],[0.40,0.34,0.28],[0.33,0.29,0.19],[0.25,0.12,0.11]]};
const SWELL=new Float64Array(1);
const RF_O={c:0.5,pot:0.5,k:new Float64Array(5),old:0,hold:0.5}; // reefAt's answer: the share of the ground living coral covers, that with no patches in it, whoever has the place (how well a reef would do: what the big shapes ask), and the forms' shares of it (summing to 1); old: the share of the rest that is the reef's own old frame, crusted pink; hold: how much of the place is the coral's and not the weed's (weedHold), where pot is over 0
function reefPlace(x,z){return RF.on?1:0;} // v11.447: to v11.446 a reef stood on trial in two circles, and this was how much of one was here; now it is wherever the depth, the water and the ground are right (reefAt)
const reefHome=(x,z)=>{for(const p of RF.home)if((x-p[0])**2+(z-p[1])**2<p[2]*p[2])return true;return false;}; // the two bays it was made in: what stands there stays, whatever stands near it
// where a reef can be at all, by squares of RF.sq m (v11.447): under 0 where none of a square's sixteen places has the depth, the clear water and the hard ground for one, with some to spare; else how well one does at the best of them, 0 to 1, the light aside. Kept, for most of the sea has none and every cell, bed and square asks
const RF_SQ=new Map(),RF_SF=new Float32Array(NF);
function reefSq(i,j){const key=(i+524288)*1048576+(j+524288);let v=RF_SQ.get(key);if(v!==undefined)return v;v=-1;const B=RF.sq,s0=SWELL[0];rbBare(()=>{for(let k=0;k<16;k++){const f=RF_SF,h=sample((i+(k%4+0.5)/4)*B,(j+(Math.floor(k/4)+0.5)/4)*B,f).h;if(h<RF.top+4&&h>-RF.red[3]-6&&f[FI.nut]<RF.rich[0]+0.04&&f[FI.sub]>RF.hard[0]-0.15)v=Math.max(v,smooth(RF.rich[0],RF.rich[1],f[FI.nut])*smooth(RF.hard[0],0.6,f[FI.sub])*reefOld(f[FI.young]));}});SWELL[0]=s0;if(RF_SQ.size>65536)RF_SQ.clear();RF_SQ.set(key,v);return v;}
function reefRound(x,z){if(!RF.on)return 0;const u=x/RF.sq-0.5,v=z/RF.sq-0.5,i=Math.floor(u),j=Math.floor(v),q=(a,b)=>Math.max(0,reefSq(a,b));return lerp(lerp(q(i,j),q(i+1,j),u-i),lerp(q(i,j+1),q(i+1,j+1),u-i),v-j);} // how much of a reef's water a place is in: whole among them, gone a square away
// The bare ring (v11.484). What eats weed hides in a reef and will not go far from it, so round each one the grass is cropped to the sand, a pale ring that is seen from space on Earth (Madin and others), and then the grass begins. Outside a lagoon all weeds still go from a whole square of 108 m near a reef (young.js ygLeft): in a lagoon,
// where every reef stands in grass, that would be a square hole in it. g: the grid it is worked out on, m, n to a side of a tile (one of RF.sq's squares); w: how wide the ring is, by how much of the ground within r m is reef (by: from, to), for more reef hides more of them; soft: the grass thins in over so many metres; at: how good a reef has to be to hide anything
// paint: whether the ground's colour asks (chunks.js: the cells' does; far off the ring is too narrow to see, and each corner would ask for a tile of its own)
const GZ={g:9,n:12,w:[5,20],by:[0.05,0.45],r:45,soft:5,at:0.3,paint:false},GZ_R=new Map(),GZ_C=new Map(),GZ_F=new Float32Array(NF);
// how well a reef does at each place of a tile, or null where there is none
function gzRock(i,j){const key=rbKey(i,j);let T=GZ_R.get(key);if(T!==undefined)return T;T=null;if(reefSq(i,j)>0){const N=GZ.n,g=GZ.g,s0=SWELL[0];T=new Float32Array(N*N);let any=false;rbBare(()=>{for(let b=0;b<N;b++)for(let a=0;a<N;a++){const h=sample((i*N+a)*g,(j*N+b)*g,GZ_F).h,v=h<RF.top?reefEnv(GZ_F)*reefLit(-h,GZ_F):0;T[b*N+a]=v;if(v>0)any=true;}});SWELL[0]=s0;if(!any)T=null;}if(GZ_R.size>8192)GZ_R.clear();GZ_R.set(key,T);return T;}
const GZ_M=Math.ceil(GZ.r/GZ.g),GZ_W=GZ.n+2*GZ_M,GZ_O=(()=>{const L=[],m=GZ_M;for(let v=-m;v<=m;v++)for(let u=-m;u<=m;u++){const r=Math.hypot(u,v)*GZ.g;if(r<=GZ.r)L.push([v*GZ_W+u,r]);}return L.sort((a,b)=>a[1]-b[1]);})(),GZ_B=new Float32Array(GZ_W*GZ_W);
function gzTile(i,j){const key=rbKey(i,j);let C=GZ_C.get(key);if(C!==undefined)return C;C=null;const N=GZ.n,g=GZ.g,m=GZ_M,W=GZ_W,R=GZ_B,O=GZ_O,far=GZ.w[1]*1.3+GZ.soft+g/2;let some=false;R.fill(0);
  for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){const T=gzRock(i+p,j+q);if(!T)continue;some=true;for(let b=Math.max(0,-m-q*N);b<Math.min(N,N+m-q*N);b++)for(let a=Math.max(0,-m-p*N);a<Math.min(N,N+m-p*N);a++)R[(b+q*N+m)*W+a+p*N+m]=T[b*N+a];}
  if(some){C=new Float32Array(N*N);for(let b=0;b<N;b++)for(let a=0;a<N;a++){const at=(b+m)*W+a+m;let d=-1;for(let q=0;q<O.length&&O[q][1]<far;q++)if(R[at+O[q][0]]>GZ.at){d=O[q][1];break;}if(d<0)continue;let s=0;for(let q=0;q<O.length;q++)s+=R[at+O[q][0]];
      const w=lerp(GZ.w[0],GZ.w[1],smooth(GZ.by[0],GZ.by[1],s/O.length))*(0.7+0.6*vnoise((i*N+a)*g/23+3.7,(j*N+b)*g/23+8.1));C[b*N+a]=1-smooth(w,w+GZ.soft,d-g/2);}}
  if(GZ_C.size>8192)GZ_C.clear();GZ_C.set(key,C);return C;}
// how much of the grass is gone at a spot, 0 to 1
function gzCrop(x,z){const N=GZ.n,u=x/GZ.g,v=z/GZ.g,a=Math.floor(u),b=Math.floor(v),q=(a,b)=>{const i=Math.floor(a/N),j=Math.floor(b/N),C=gzTile(i,j);return C?C[(b-j*N)*N+a-i*N]:0;};return lerp(lerp(q(a,b),q(a+1,b),u-a),lerp(q(a,b+1),q(a+1,b+1),u-a),v-b);}
function reefNear(x0,z0,x1,z1){if(!RF.on)return false;const B=RF.sq;for(let j=Math.floor(z0/B);j*B<=z1;j++)for(let i=Math.floor(x0/B);i*B<=x1;i++)if(reefSq(i,j)>=0)return true;return false;} // whether any of a box may have one
// what heat does to the ground, from and to: bare: nothing that lives by light or eats it grows (and the water has eaten the lime and the sand's crumbs: bare lava); the crust over that is the ground's colour, vents.js VTG
const VTR={bare:[0.035,0.085]};
const coolK=ht=>ht>0?1-smooth(VTR.bare[0],VTR.bare[1],ht):1; // how much of what lives by light, or eats it, is left
const reefRaw=l=>l<0?smooth(-0.95,-0.6,l)/(1-RF.young[2]):1; // v11.492: new lava (FI.lime under 0): none where it is too steep, too loose or too raw; on a tongue's back as much as on old rock (over what its youth takes, reefOld)
const reefClear=nut=>smooth(RF.nut[0],RF.nut[1],nut)*smooth(RF.rich[0],RF.rich[1],nut),reefOld=yg=>1-RF.young[2]*smooth(RF.young[0],RF.young[1],yg);
const reefEnv=f=>coolK(f[FI.heat])*reefClear(f[FI.nut])*smooth(RF.hard[0],RF.hard[1],f[FI.sub])*reefOld(f[FI.young])*reefRaw(f[FI.lime]),reefLit=(d,f)=>{const G=RF.green,R=RF.red,S=RF.surf;return Math.max(smooth(G[0],G[1],d)*smooth(G[3],G[2],d)*(1-(1-S[0])*smooth(S[2],S[1],d)*smooth(0.2,0.75,f[FI.expo])),RF.redK*smooth(R[0],R[1],d)*smooth(R[3],R[2],d));}; // how well a reef does: by the water, the ground and its age; by the light and the waves
// who has the clear water (v11.449, CORAL.md "Kelp and coral share"; the person, 29 Dec 2026: "I agree with 3 on the clear water as well"). A weed eats what the water brings it, and clear water brings little: it can live there only where the current runs and comes up the slope from the rich deep, under the depth the reef does best at, as the kelps of Earth's clear tropical seas do. Down there the two are about even, and whoever has a stand keeps it: a forest shades the coral out, and a reef leaves a stalk no hold
// d: from the first depth a forest may have a place to the second, and back between the last two; size: a stand's, and its edge's, by the noise's frequency; at: from where in the noise to where it is the weed's; flow, nut: how far the current and the water's food move that
const KW={on:true,d:[19,29,55,62],size:[1/270,1/70],at:[0.53,0.59],flow:[0.36,0.9],nut:[0.48,0.35]};
function weedHold(x,z,h,f){const D=KW.d,d=-h;if(!KW.on||d<=D[0]||d>=D[3])return 0;const A=KW.at,n=0.82*vnoise(x*KW.size[0]+7,z*KW.size[0]+43)+0.18*vnoise(x*KW.size[1]+31,z*KW.size[1]+3)+KW.flow[1]*(f[FI.flow]-KW.flow[0])+KW.nut[1]*(f[FI.nut]-KW.nut[0]);if(n<=A[0])return 0;let w=smooth(A[0],A[1],n)*smooth(D[0],D[1],d)*smooth(D[3],D[2],d);
  if(w>0)for(const p of RF.home)w*=smooth(p[2],p[2]+60,Math.hypot(x-p[0],z-p[1]));return w;} // none in the two bays: what stands there stays
const reefWood=(h,f,x,z)=>!RF.on||h>=RF.top||h<=-RF.red[3]?1:Math.max(0,1-1.6*reefEnv(f)*reefLit(-h,f)*(1-(x===undefined?0:weedHold(x,z,h,f)))); // how much of a forest is left where a reef does this well: the stalks' placing, and the creatures that live among them (v11.447)
function reefAt(x,z,h,f){const o=RF_O,k=o.k;o.c=o.pot=o.old=0;if(h>=RF.top||h<=-RF.red[3])return o;const w=reefPlace(x,z);if(w<=0)return o;
  const d=-h,G=RF.green,R=RF.red,env=w*reefEnv(f);if(env<=0)return o;const hold=1-weedHold(x,z,h,f);
  const rd=RF.redK*smooth(R[0],R[1],d)*smooth(R[3],R[2],d);
  const P=RF.patch,n=fbm(x*P[0]+17,z*P[0]+61,2),n2=vnoise(x*P[1]+3,z*P[1]+29),q=smooth(P[2],P[3],n+0.12*(n2-0.5)); // the patches: a colony's young settle by it, and a storm clears a stand at a time
  o.pot=env*reefLit(d,f);o.hold=hold;o.old=(0.45+0.55*hold)*smooth(0.08,0.5,env*Math.max(smooth(G[0],G[1],d)*smooth(G[3],G[2],d),rd));o.c=Math.min(RF.most,o.pot*hold*(P[4]*0.35+(1-P[4]*0.35)*q));
  const e=f[FI.expo],m1=vnoise(x*0.052+9,z*0.052+77),m2=vnoise(x*0.061+45,z*0.061+13); // which form holds a stand: by the depth and the waves, and between neighbours who came first
  k[0]=smooth(11,5.5,d)*(0.35+smooth(0.25,0.7,e))+0.06*smooth(20,12,d);k[1]=smooth(4.5,8,d)*smooth(30,20,d)*(0.35+1.3*smooth(0.62,0.42,m1));
  k[2]=smooth(7.5,12,d)*smooth(38,27,d)*smooth(0.75,0.45,e)*1.9*smooth(0.4,0.6,m1);k[3]=smooth(10,22,d)*smooth(60,42,d)*(0.12+1.5*smooth(0.48,0.62,m2));k[4]=1.6*smooth(R[0],R[1],d);
  let s=0;for(let i=0;i<5;i++){k[i]*=k[i];s+=k[i];}if(s>0)for(let i=0;i<5;i++)k[i]/=s;else k[1]=1;return o;}
const reefOver=(x,z,h,f)=>h<RF.top&&(reefAt(x,z,h,f).old>0.35||rbKeep(x,z)); // whether a loose block here has long been grown over: it is what a knoll stands on, and is not drawn
// what it has built: a metre over the hard ground it likes best, so the sand lies in the pockets between; and knolls, where a boulder or a hump of the lava gave the first of it a start: steep sides, a rounded top. Never over the lowest tides: a top that got there has stopped, and is flat
function reefLand(x,z,h,sub,nut,yg){const L=RF.land,d=-h,g=reefClear(nut)*reefOld(yg)*smooth(RF.hard[0],0.8,sub)*smooth(L[0],L[1],d)*smooth(-L[3],L[2],d);if(g<=0)return 0;
  let up=RF.thick*g*(0.35+1.3*vnoise(x/9+31,z/9+7)*vnoise(x/21+5,z/21+83)*1.6);const K=RF.kn,cx=Math.floor(x/K.c),cz=Math.floor(z/K.c),q=hash(cx+401,cz+77);
  if(q<K.p){const a=hash(cx+13,cz+709),b=hash(cx+211,cz+31),e=hash(cx+97,cz+523),r=lerp(K.r[0],K.r[1],a),m=r/K.c+0.03,px=x-(cx+m+(1-2*m)*b)*K.c,pz=z-(cz+m+(1-2*m)*e)*K.c,wb=1+0.34*(vnoise(x/2.7+cx,z/2.7+cz)-0.5),u=Math.sqrt(px*px+pz*pz)/(r*wb);
    if(u<1){const v=1-u*u;up+=g*lerp(K.h[0],K.h[1],a*0.6+0.4*hash(cx+5,cz+5))*v*(1.6-0.6*v)*(0.86+0.28*vnoise(x/1.9+7,z/1.9+cz));}}
  return Math.max(0,Math.min(up,(-RF.land[0]+0.2-h)));}
// ---------- the reef's blocks (v11.438, CORAL.md "The big shapes") ----------
// The person, 29 Dec 2026: "we're landscaping, not populating … we do big bushes first". What a reef reads by is its masses and the shade under them, and the largest thing here was a piece three metres wide. A block is one mass of reef 4 to 20 m across that stands out of the ground on a trunk narrower than itself.
// One rule gives both shapes: a colony grows up to the lowest tide, where it dies back, and then only out. In shallow water it gets there: a flat top on a stalk (kind 1), every one of them cut off at the same level. Deeper it never does, and what it spreads for is the light: shelves, each where the ones over it leave it some (kind 0; block.js).
// They stand as a gardener would set them and as a reef sows itself: a bed to a square of RB.bed m, some left open, with one old block in it and its young round it, most of them down the current, where its broken pieces go. Round each a ring of bare sand, which is what the grazers that shelter in it leave of everything within reach (the halos of Earth's patch reefs).
// RB: d the depths a bed may have, m; slope the most the ground may rise under one; pot the least living cover the place could carry (reefAt); open the share of beds left bare; R a leader's half width, kin how many young, kr their size to its own; top the lowest tide they stop at, tall the most one has grown in 7,000 years; halo the sand ring's width past the edge; up the rise of the ground at its foot, of its R
const RB={on:true,keep:null,lagoon:0.25,bed:56,jit:0.2,d:[5.9,34],slope:0.42,pot:0.3,open:0.22,R:[5.6,10],kin:[1,4],kr:[0.3,0.62],top:-4.75,tall:12.5,halo:[3.5,7],up:0.11,shade:0.36,reach:27,
  // v11.445, the forms of calm and clear water, and the surf's (CORAL.md "Three more forms"). pil, pillars: sq how many beds across a field of them is, about, p the share of the calm flats they hold, calm the most a coast may be struck (expo with its depth taken out), d, slope as over, n how many clumps to a bed, R a clump's half width, tall the most a pillar has grown.
  // rose, stands of curled plates under the depth the shelves stop at: g their grid, d, slope, clear the richest water that lets light down there, sq how far across a stand is, p the share of the ground stands hold, n, R. cup: sq a square of beds, which has at most one group, d the depths it may stand in, surf the least a coast must be struck, out how far off the ground must have fallen how deep, for it is the reef's edge the swell meets, R, wall how thick, lie as a ring's, n how many
  pil:{sq:2.4,p:0.6,calm:0.7,d:[8.5,20],slope:0.24,n:[4,7],R:[2.4,6],tall:8},
  rose:{g:26,d:[27,62],slope:0.6,clear:0.28,sq:84,p:0.42,n:[4,7],R:[2,4]},
  cup:{sq:4,d:[9.4,13.6],surf:0.55,out:[44,-25],R:[9,15],wall:4.4,lie:4,n:[2,3]},
  hall:{sq:4,R:[13.5,17],room:[6.8,7.4],lie:4.2,n:[6,7],hole:[0.27,0.34],up:0.7},
  run:{sq:4,g:14,len:48,w:9.8,foot:2.5,bend:2.5,wave:46,back:[-15,-10.4],edge:[-21,-14],drop:5,lean:2.8,shade:0.3}}; // the old rings: at most one to a square of sq beds, R its half width, room the water it needs under the lowest tide and where it does best, for deeper is darker and slower, lie the most its ground may fall across it, n places for a leg (one is left empty), hole the open middle's radius, of R, up the rise at a leg's foot
const RB_M=new Map(),RB_F=new Float32Array(NF),RB_A={up:0,sand:0,shade:1,in:false,cup:false};let RB_OFF=true; // off: the ground is asked with no block on it. v11.447: that is what sample() answers to anyone but a cell being built (chunks.js genChunk, rbOn): a block's foot is a hand high and a few metres across, nothing far off can show it, and to find out where one stands costs a hundred times the ground itself
function* rbStep(g,off){for(;;){const was=RB_OFF;RB_OFF=off;let q;try{q=g.next();}finally{RB_OFF=was;}if(q.done)return q.value;yield q.value;}} // the same for a generator, its every step with the blocks off, or on
function rbOn(fn){const was=RB_OFF;RB_OFF=false;const v=fn();RB_OFF=was;return v;} // fn asked of the ground as a cell has it, blocks and all
function rbSpot(x,z,E){const D=E?E.d:RB.d,h=sample(x,z,RB_F).h,d=-h;if(d<D[0]||d>D[1]||RB_F[FI.sub]<0.5)return null;const pot=reefAt(x,z,h,RB_F).pot;if(pot<(E&&E.pot||RB.pot))return null; // the ground at a spot with no block on it: its height, how steep, and how well a reef does there
  const e=4,gx=(sampleH(x+e,z)-sampleH(x-e,z))/(2*e),gz=(sampleH(x,z+e)-sampleH(x,z-e))/(2*e),sl=Math.sqrt(gx*gx+gz*gz);return sl>(E&&E.slope||RB.slope)?null:{h:h,sl:sl,q:pot-sl,gx:gx,gz:gz};}
// a number, 0 to 1, that is one over a patch about Q across: the draw of the nearest of a square's points, so the patches have the shapes of ground won
function rbPatch(x,z,Q,key){const I=Math.floor(x/Q),J=Math.floor(z/Q);let bd=1e18,u=0;for(let v=J-1;v<=J+1;v++)for(let w=I-1;w<=I+1;w++){const d=(x-(w+0.15+0.7*shHash(w,v,key))*Q)**2+(z-(v+0.15+0.7*shHash(w,v,key+1))*Q)**2;if(d<bd){bd=d;u=shHash(w,v,key+2);}}return u;}
// kind 2, an old ring (v11.440): heads that met long ago and closed over into one roof on their legs. What has been dead longest is its middle, and that has fallen in: light comes down there, on the pieces. One stands where a square of beds has room and flat ground for it between the blocks that are there, the best of sixty places
const RB_H=new Map();
function rbBusy(x,z,r,but){const i=Math.floor(x/RB.bed),j=Math.floor(z/RB.bed);for(let v=j-1;v<=j+1;v++)for(let u=i-1;u<=i+1;u++)for(const b of rbBed(u,v))if(b.k!==but&&(b.x-x)**2+(b.z-z)**2<(b.R+r)**2)return true;return false;} // whether a block of a bed stands within r
function rbBare(fn){const o=RF_O,c0=o.c,p0=o.pot,d0=o.old,k0=Float64Array.from(o.k),was=RB_OFF;RB_OFF=true;const v=fn();RB_OFF=was;o.c=c0;o.pot=p0;o.old=d0;o.k.set(k0);return v;} // fn asked of the ground with no block on it. The reef's answer is one object: whoever asked for it last and then for the ground must find it as it was
// v11.447: what is looked for a square at a time (a ring, a canyon, the cups, and a lip in rim.js) is looked for in steps. Run through at once when something asks and it is not known (rbRun), or a step at a time ahead of a cell's build (rbWarm), so that no frame pays for the whole of one
const rbKey=(I,J)=>(I+524288)*1048576+(J+524288),rbDrain=g=>{let q;do q=g.next();while(!q.done);return q.value;},rbRun=g=>rbBare(()=>rbDrain(g));
function* rbGet(M,G,I,J){const b=M.get(rbKey(I,J));return b!==undefined?b:yield* G(I,J);}
function rbHave(M,key,b,most){const was=M.get(key);if(was!==undefined)return was;if(M.size>most)M.clear();M.set(key,b);return b;} // two may have looked at once: the first found stays
function* rbBeds(i0,j0,i1,j1){for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(!RB_M.has(rbKey(i,j))){rbBed(i,j);yield;}}
// v11.484: a ring or a canyon in a lagoon (lr: 1, and 2 on one of its patch reefs) gives way to one on the coast outside and never the other way, or the coasts would lose theirs to the lagoons behind them; and there are so many patch reefs that there would be one to most of them, so one in so many only (RB.lagoon). An island's landmark (stack.js SK.mark) stands wherever it is
function rbLag(b,u){sample(b.x,b.z,RB_F);b.lr=RB_F[FI.shel]>0.5&&!skAll(b)?1:0;for(let k=0;k<9&&b.lr===1;k++){const r=k?b.R:0;sample(b.x+r*Math.cos(k*0.7854),b.z+r*Math.sin(k*0.7854),RB_F);if(LGR[0]>0.1)b.lr=2;}return b.lr>1&&u>RB.lagoon;}
const rbOver=(k,b)=>k.lr===b.lr?k.q>b.q:k.lr<b.lr;
function rbHall(I,J){return rbHall0(I,J)&&rbRun(rbHallG(I,J));}
function* rbHallG(I,J){const b=yield* rbGet(RB_H,rbHallF,I,J);if(b)for(let v=-2;v<3;v++)for(let u=-2;u<3;u++)if(u||v){const k=yield* rbGet(RB_H,rbHallF,I+u,J+v);if(k&&rbOver(k,b))return null;}return b;} // v11.445: only where no better one stands in the squares round it, so about one to a bay (the spread, agreed 29 Dec 2026)
function rbHall0(I,J){const b=RB_H.get(rbKey(I,J));return b!==undefined?b:rbRun(rbHallF(I,J));}
function* rbHallF(I,J){let b=null;const E=RB.hall,B=RB.bed*E.sq,H=c=>shHash(I,J,1700+c);
  if(reefNear(I*B,J*B,(I+1)*B,(J+1)*B)){const R=lerp(E.R[0],E.R[1],H(0));let q=0;for(let t=0;t<60;t++){if(t%5===4)yield;const x=(I+H(1+t*2))*B,z=(J+H(2+t*2))*B,g=rbSpot(x,z);if(!g||-g.h+RB.top<E.room[0])continue;const bi=Math.floor(x/RB.bed),bj=Math.floor(z/RB.bed);yield* rbBeds(bi-1,bj-1,bi+1,bj+1);if(rbBusy(x,z,R+1.5))continue;let lo=g.h,hi=g.h;for(let a=0;a<8;a++){const h=sampleH(x+Math.cos(a*0.7854)*R*0.8,z+Math.sin(a*0.7854)*R*0.8);lo=Math.min(lo,h);hi=Math.max(hi,h);}
      if(hi-lo>E.lie)continue;const v=(reefHome(x,z)?5:0)+g.q+0.6*smooth(E.room[0]-0.6,E.room[1],RB.top-hi)-0.12*(hi-lo)-0.08*Math.max(0,RB.top-hi-E.room[1]);if(v>q){q=v;b={x:x,z:z,y:g.h,R:R,H:0,k:2,f:0,m:0,sl:g.sl,q:v,seed:(H(201)*4294967296)>>>0,st:[],hx:0,hz:0,hr:0,hy:0,lr:0};}}
    if(b){const n=E.n[0]+Math.floor(H(202)*(E.n[1]-E.n[0]+1)),a0=H(203)*TAU;b.H=RB.top-b.y;b.hr=R*lerp(E.hole[0],E.hole[1],H(204));b.hx=Math.cos(a0)*R*0.1;b.hz=Math.sin(a0)*R*0.1;b.hy=sampleH(b.x+b.hx,b.z+b.hz)-b.y;
    for(let i=1;i<n;i++){const a=a0+(i+(H(210+i)-0.5)*0.36)/n*TAU,d=R*(0.64+0.1*H(220+i)),x=Math.cos(a)*d,z=Math.sin(a)*d;b.st.push([x,z,R*(0.095+0.04*H(230+i)),sampleH(b.x+x,b.z+z)-b.y]);}}} // a leg: where, how thick, and how far its ground lies over the middle's
  if(b&&rbLag(b,H(290)))b=null;return rbHave(RB_H,rbKey(I,J),b,8192);}
// kind 4, a canyon: the way the bay's own sand goes out over its rim. Nothing grows where it runs, so the reef stands up on both sides of it in ridges, and their tops lean out into the light over it until in places they have met: a roof, with slits (Grand Cayman's and Jamaica's buttresses, which had the same seven thousand years). Three ridges, two ways between them, and one place where the middle ridge has broken through.
// RB.run: at most one to a square of sq beds; g the grid it is looked for on, m; len and w, how long and from ridge to ridge; foot a ridge's half width at the ground; bend and wave how far and how often it winds; back and edge the depths where it begins and where it goes out over the drop, drop the fall there (the further it falls, the better the place); lean how far the ground may rise or fall across it; shade the light left under a roof
const RB_C=new Map(),RB_G=new Map();
function rbGrid(i,j){const key=(i+524288)*1048576+(j+524288);let h=RB_G.get(key);if(h===undefined){const g=RB.run.g,x=i*g,z=j*g;h=reefNear(x,z,x,z)?rbBare(()=>sampleH(x,z)):99;if(RB_G.size>65536)RB_G.clear();RB_G.set(key,h);}return h;} // the bare ground on a coarse grid, 99 where there is no reef
function rbCoarse(x,z){const g=RB.run.g,u=x/g,v=z/g,i=Math.floor(u),j=Math.floor(v),a=rbGrid(i,j),b=rbGrid(i+1,j),c=rbGrid(i,j+1),d=rbGrid(i+1,j+1);if(a+b+c+d>40)return 99;return lerp(lerp(a,b,u-i),lerp(c,d,u-i),v-j);}
const rbBend=(b,s)=>b.bend*Math.sin(s*TAU/RB.run.wave+b.ph),rbGap=(b,c,s)=>{const G=b.G[c],u=clamp((s/b.len+0.5)*(G.length-1),0,G.length-1.001),i=Math.floor(u);return lerp(G[i],G[i+1],u-i);}; // how far to one side it has wound at s, m along it from its middle; how wide the slit over way c is there, under 0 where the tops have met
function rbCanyonIn(b,x,z,m){const dx=x-b.x,dz=z-b.z,s=dx*b.ax+dz*b.az;return Math.abs(s)<b.len/2+3+m&&Math.abs(dz*b.ax-dx*b.az-rbBend(b,s))<RB.run.w+5.5+m;}
function rbCanyon(I,J){return rbCanyon0(I,J)&&rbRun(rbCanyonG(I,J));}
function rbCanyon0(I,J){const b=RB_C.get(rbKey(I,J));return b!==undefined?b:rbRun(rbCanyonF(I,J));}
function* rbCanyonG(I,J){const b=yield* rbGet(RB_C,rbCanyonF,I,J);if(!b)return null;if(b.only===undefined){let o=true;for(let v=-2;v<3&&o;v++)for(let u=-2;u<3&&o;u++)if(u||v){const k=yield* rbGet(RB_C,rbCanyonF,I+u,J+v);if(k&&rbOver(k,b))o=false;}b.only=o;}return b.only?b:null;} // v11.447: as the rings, only where no better one is in the squares round it
function* rbCanyonF(I,J){let b=null;const E=RB.run,B=RB.bed*E.sq,H=c=>shHash(I,J,2600+c),x0=I*B,z0=J*B;
  if(reefNear(x0,z0,x0+B,z0+B)){let q=-1e9,near=null,n=0;
    for(let j=Math.ceil(z0/E.g);j*E.g<z0+B;j++)for(let i=Math.ceil(x0/E.g);i*E.g<x0+B;i++){if(++n%24===0)yield;if(rbGrid(i,j)>E.edge[1]+2||rbGrid(i,j)<E.edge[0]-2)continue;yield;
      for(let a=0;a<96;a++){const c=Math.cos(a/16*TAU),s=Math.sin(a/16*TAU),f=(Math.floor(a/16)-2.5)*2.33,x=i*E.g-s*f,z=j*E.g+c*f,h=rbCoarse(x,z);if(h>E.edge[1]||h<E.edge[0])continue;const at=(d,t)=>rbCoarse(x+c*d-s*t,z+s*d+c*t),fall=h-at(12,0),top=at(-E.len+4,0);if(fall<E.drop||fall>60||top<E.back[0]||top>E.back[1])continue;
        let p=h,bad=0;for(let d=-11;d>-E.len;d-=11){const y=at(d,0);if(y<p-0.6||y>p+4.6)bad=9;p=y;}for(const d of [-6,-24,-42])for(const t of [-13,13]){const y=Math.abs(at(d,t)-at(d,0));if(y>E.lean)bad=9;bad+=y*0.3;}if(bad>=9)continue;
        if(!near){near=[];for(let j=Math.floor((z0-60)/RB.bed);j<=Math.floor((z0+B+60)/RB.bed);j++)for(let i=Math.floor((x0-60)/RB.bed);i<=Math.floor((x0+B+60)/RB.bed);i++){yield* rbBeds(i,j,i,j);for(const k of rbBed(i,j))near.push(k);}for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const k=yield* rbHallG(I+u,J+v);if(k)near.push(k);}}
        const o={x:x-c*(E.len/2-3),z:z-s*(E.len/2-3),ax:c,az:s,len:E.len,bend:0,ph:0};if(near.some(k=>{const dx=k.x-o.x,dz=k.z-o.z,u=Math.max(0,Math.abs(dx*c+dz*s)-E.len/2),v=Math.max(0,Math.abs(dz*c-dx*s)-E.w-E.bend-2);return u*u+v*v<(k.R+0.6)**2;}))continue;
        const v=(reefHome(o.x,o.z)?50:0)+Math.min(h-at(26,0),30)*0.12-bad+H(i*31+j*17+a%16)*0.4;if(v>q){q=v;b=o;b.q=v;}}}
    if(b){const y=[];rbBare(()=>{let e=0;for(let d=-12;d<=12;d+=2)y.push(sampleH(b.x+b.ax*(b.len/2+d),b.z+b.az*(b.len/2+d)));for(let k=0;k<10;k++)if(y[k]-y[k+2]<3.2)e=k+1;const d=(e-6)*2+1;b.x+=b.ax*d;b.z+=b.az*d;b.y=sampleH(b.x,b.z);}); // its end, moved to where the drop begins
      const n=11;b.k=4;b.R=Math.hypot(b.len/2+3,E.w+6);b.H=0;b.m=0;b.f=0;b.sl=0;b.seed=(H(1)*4294967296)>>>0;b.bend=E.bend*(0.8+0.4*H(2));b.ph=H(3)*TAU;b.hole=(H(4)-0.5)*6-2;b.G=[0,1].map(c=>{const G=[];let left=0,shut=H(10+c)<0.5;for(let k=0;k<n;k++){if(left--<=0){shut=!shut;left=shut?1+Math.floor(H(20+k+c*40)*2):0;}const s=(k/(n-1)-0.5)*b.len;G.push(k===0?5:k===1?3:k===n-1?4:Math.abs(s-b.hole)<3.4?2.4:shut?-0.5-0.5*H(120+k+c*40):1.3+1.5*H(220+k+c*40));}return G;});}}
  if(b&&rbLag(b,H(1290)))b=null;return rbHave(RB_C,rbKey(I,J),b,8192);}
// what a canyon does at a spot, (dx, dz) from its middle: sand on its floor, dark under what has met, light under a slit and where the middle ridge is broken
function rbCanyonAt(b,dx,dz,o){const E=RB.run,s=dx*b.ax+dz*b.az,hl=b.len/2,e=Math.abs(s);if(e>hl+7)return;const t=dz*b.ax-dx*b.az-rbBend(b,s),a=Math.abs(t),w=E.w;if(a>w+9)return;const end=smooth(hl-3,hl+4,e);if(e<hl+2.5&&a<w+5)o.in=true;let sh;
  if(a<w){const c=t<0?0:1,g=rbGap(b,c,s),q=Math.abs(a-w/2);let lit=smooth(-0.3,2.2,g)*smooth(Math.max(0,g)/2+2.6,Math.max(0,g)/2,q);lit=Math.max(lit,smooth(5.5,2,Math.hypot(s-b.hole,t)));sh=lerp(E.shade,1,lit);o.sand=Math.max(o.sand,smooth(w/2-1.2,w/2-2.4,q)*smooth(hl+7,hl+1,e));}
  else{sh=lerp(0.42,1,smooth(w+2,w+6.5,a));o.sand=Math.max(o.sand,smooth(w+8,w+5,a)*smooth(w+2,w+3.4,a)*smooth(hl+5,hl,e));}
  o.shade=Math.min(o.shade,lerp(sh,1,end));}
function rbMake(x,z,g,R0,u,seed){const d=-g.h,room=d+RB.top;let k=u<smooth(20,11.5,d)?1:0;if(room<3.2)k=1;const r=mulberry(seed),R=k?clamp(R0*(room<3.2?0.62:1),room*0.55,Math.max(4.6,room*1.35)):Math.min(R0,room*1.1),H=k?Math.min(room-R*RB.up*0.8,RB.tall):Math.min(R*(0.8+0.32*r()),room-0.6);
  return {x:x,z:z,y:g.h,R:R,H:H,k:k,f:R*(k?0.44:0.4),m:R*RB.up,sl:g.sl,seed:seed};} // f: its foot's radius, m: how far the ground rises to it
// ---- three more forms (v11.445, CORAL.md "Three more forms") ----
// kind 7, pillars: columns close together, which only calm water leaves standing. Where a coast is sheltered they hold whole fields of the flats, and no shelf stands among them. The bed's clumps go on L; false where it is not theirs
function rbPillars(i,j,L){const B=RB.bed,E=RB.pil,x0=(i+0.5)*B,z0=(j+0.5)*B;if(!reefNear(x0-B,z0-B,x0+B,z0+B)||rbPatch(x0,z0,E.sq*B,3500)>=E.p)return false;const H=c=>shHash(i,j,3520+c);let ok=false;
  rbBare(()=>{let g=null,n=0,m=0;for(let t=0;t<9;t++){const h=-sample((i+(t%3+0.5)/3)*B,(j+(Math.floor(t/3)+0.5)/3)*B,RB_F).h;if(SWELL[0]>E.calm)return;if(h>E.d[0]&&h<E.d[1])m++;}if(m<5)return;ok=true;
    const N=E.n[0]+Math.floor(H(0)*(E.n[1]-E.n[0]+1));for(let t=0;t<60&&n<N;t++){const u=H(1+t*4),R=lerp(E.R[0],E.R[1],n?u*0.7:0.7+0.3*u),o=n?L[Math.floor(n*H(200+t))]:null,a=H(2+t*4)*TAU,D=o?(o.R+R)*(1.06+0.35*H(3+t*4)):0,x=o?o.x+Math.cos(a)*D:(i+0.2+0.6*H(2+t*4))*B,z=o?o.z+Math.sin(a)*D:(j+0.2+0.6*H(3+t*4))*B;if(x<i*B||x>(i+1)*B||z<j*B||z>(j+1)*B||L.some(e=>(e.x-x)**2+(e.z-z)**2<(e.R+R)**2*1.1))continue;g=rbSpot(x,z,E);if(!g)continue;
      const b={x:x,z:z,y:g.h,R:R,H:Math.min(E.tall*(0.62+0.38*Math.sqrt(R/E.R[1])),-g.h+RB.top),k:7,f:R*0.6,m:R*0.07,sl:g.sl,seed:(H(4+t*4)*4294967296)>>>0};if(L.length)b.led=L[0];L.push(b);n++;}});return ok;}
// kind 8, roses: under the depth the shelves stop at, in clear water, a colony has all the light there is by curling its plates round one another. They stand in broad stands down the slope, touching
const RB_R=new Map(),RB_U=new Map();
function rbRoses(I,J){const key=(I+524288)*1048576+(J+524288);let L=RB_R.get(key);if(L)return L;L=[];const E=RB.rose,g=E.g,x0=(I+0.5)*g,z0=(J+0.5)*g,H=c=>shHash(I,J,3700+c);
  if(reefNear(x0-g,z0-g,x0+g,z0+g)&&rbPatch(x0,z0,E.sq,3690)<E.p)rbBare(()=>{const N=E.n[0]+Math.floor(H(0)*(E.n[1]-E.n[0]+1));for(let t=0;t<34&&L.length<N;t++){const u=H(1+t*4),R=lerp(E.R[0],E.R[1],L.length?u*u:0.6+0.4*u),o=L.length&&t%4?L[Math.floor(L.length*H(300+t))]:null,a=H(2+t*4)*TAU,D=o?(o.R+R)*(0.84+0.2*H(3+t*4)):0,x=o?o.x+Math.cos(a)*D:(I+H(2+t*4))*g,z=o?o.z+Math.sin(a)*D:(J+H(3+t*4))*g;if(x<I*g||x>(I+1)*g||z<J*g||z>(J+1)*g||L.some(e=>(e.x-x)**2+(e.z-z)**2<((e.R+R)*0.82)**2))continue;const s=rbSpot(x,z,E);if(!s||RB_F[FI.nut]>E.clear)continue;
      const l=Math.max(1e-6,s.sl),b={x:x,z:z,y:s.h,R:R,H:R*(0.72+0.2*H(4+t*4)),k:8,f:R*0.4,m:0,sl:s.sl,ax:-s.gx/l,az:-s.gz/l,seed:(H(4+t*4)*4294967296)>>>0};if(L.length)b.led=L[0];L.push(b);}});
  if(RB_R.size>8192)RB_R.clear();RB_R.set(key,L);return L;}
// kind 6, a cup: where the swell first breaks, what builds is a crust of red alga and worm shells, and it grows fastest where the most water goes by it: at its edge. So its edge comes up to the lowest tide and leans out over both sides, and its middle, which has none, stays down. At most one group to a square of beds, on ground nothing else holds
function rbCups(I,J){return RB_U.get(rbKey(I,J))||rbRun(rbCupsF(I,J));}
function* rbCupsF(I,J){const L=[],E=RB.cup,B=RB.bed*E.sq,H=c=>shHash(I,J,3900+c);
  if(reefNear(I*B,J*B,(I+1)*B,(J+1)*B)){const N=E.n[0]+Math.floor(H(0)*(E.n[1]-E.n[0]+1));let near=null;
    for(let n=0;n<N;n++){let q=0,b=null;for(let t=0;t<(n?40:160);t++){if(t%5===4)yield;const u=n*200+t,R=lerp(E.R[0],E.R[1],n?H(1+u*3)*0.6:0.4+0.6*H(1+u*3)),a=H(2+u*3)*TAU,D=n?(L[0].R+R)*(1.02+0.3*H(3+u*3)):0,x=n?L[0].x+Math.cos(a)*D:(I+H(2+u*3))*B,z=n?L[0].z+Math.sin(a)*D:(J+H(3+u*3))*B;const g=rbSpot(x,z,E);if(!g||SWELL[0]<E.surf||L.some(k=>Math.hypot(k.x-x,k.z-z)<k.R+R))continue;
        let lo=g.h,hi=g.h;for(let a=0;a<8;a++){const h=sampleH(x+Math.cos(a*0.7854)*R*0.85,z+Math.sin(a*0.7854)*R*0.85);lo=Math.min(lo,h);hi=Math.max(hi,h);}if(hi-lo>E.lie||RB.top-hi<3.4)continue;let e=0;for(let a=0;a<8;a++)if(sampleH(x+Math.cos(a*0.7854)*E.out[0],z+Math.sin(a*0.7854)*E.out[0])<E.out[1])e++;if(!e)continue;const bi=Math.floor(x/RB.bed),bj=Math.floor(z/RB.bed);yield* rbBeds(bi-1,bj-1,bi+1,bj+1);if(rbBusy(x,z,R+1.5,7))continue;
        if(!near){near=[];for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const k=yield* rbHallG(I+u,J+v),c=yield* rbCanyonG(I+u,J+v);if(k)near.push(k);if(c)near.push(c);}}if(near.some(k=>Math.hypot(k.x-x,k.z-z)<k.R+R+1))continue;const v=1+g.q+0.3*Math.min(RB.top-g.h,9)+0.05*R-0.1*(hi-lo);if(v>q){q=v;b={x:x,z:z,y:g.h,R:R,H:RB.top-g.h,k:6,f:0,m:0,sl:g.sl,seed:(H(1000+u)*4294967296)>>>0};}}
      if(!b)break;if(L.length)b.led=L[0];L.push(b);}}
  return rbHave(RB_U,rbKey(I,J),L,2048);}
// a pillar, last of all, gives way to what stands where it would: a cup, a ring, a canyon
function rbCut(b){const B=RB.bed*RB.cup.sq,I=Math.floor(b.x/B),J=Math.floor(b.z/B);for(let v=J-1;v<=J+1;v++)for(let u=I-1;u<=I+1;u++)for(const k of rbCups(u,v))if(Math.hypot(k.x-b.x,k.z-b.z)<k.R+b.R+1)return true;return false;}
function rbBed(i,j){const key=(i+524288)*1048576+(j+524288);let L=RB_M.get(key);if(L)return L;L=[];const H=c=>shHash(i,j,900+c),B=RB.bed;
  if(!rbPillars(i,j,L)&&H(0)>=RB.open)rbBare(()=>{
    let b=null,bx=0,bz=0;for(let t=0;t<4;t++){const x=(i+0.5+(H(1+t)-0.5)*2*RB.jit)*B,z=(j+0.5+(H(5+t)-0.5)*2*RB.jit)*B,g=rbSpot(x,z);if(g&&(!b||g.q>b.q)){b=g;bx=x;bz=z;}}
    if(b){const s0=(H(9)*4294967296)>>>0,big=H(10),A=rbMake(bx,bz,b,lerp(RB.R[0],RB.R[1],big*big*0.6+big*0.4),H(11),s0);L.push(A);const n=RB.kin[0]+Math.floor(H(12)*(RB.kin[1]-RB.kin[0]+1));
      for(let q=0;q<n;q++){const h=c=>H(20+q*8+c),r=A.R*lerp(RB.kr[0],RB.kr[1],h(0)),a=CUR_A+(h(1)-0.5)*(q<2?2.6:TAU),D=(A.R+r)*(0.98+0.5*h(2)),x=bx+Math.cos(a)*D,z=bz+Math.sin(a)*D;if(L.some(e=>e!==A&&(e.x-x)**2+(e.z-z)**2<(e.R+r)**2*0.9))continue;const g=rbSpot(x,z);if(g){const K=rbMake(x,z,g,Math.max(1.9,r),h(3)*0.6+0.4*H(11),(h(4)*4294967296)>>>0);K.led=A;L.push(K);}}}});
  if(RB.keep){const k=RB.keep;L=L.filter(b=>(b.x-k[0])**2+(b.z-k[1])**2>(k[2]+b.R*1.6)**2);} // none on the stage's floor (player.js STAGE, v11.447)
  if(RB_M.size>8192)RB_M.clear();RB_M.set(key,L);return L;}
// a shelf, a mushroom, a pillar or a rose in the weed's stand (v11.449): not there. Asked last, so where every other shape stands does not turn on it, and a ring or a canyon keeps its place
const RB_WF=new Float32Array(NF);function rbWeed(b){return b.weed===undefined?b.weed=rbBare(()=>weedHold(b.x,b.z,sample(b.x,b.z,RB_WF).h,RB_WF)>0.5):b.weed;}
function rbEach(x0,z0,x1,z1,fn){if(!RB.on||RB_OFF)return;if(osNear(x0,z0,x1,z1))osEach(x0,z0,x1,z1,fn);if(!reefNear(x0,z0,x1,z1))return;const B=RB.bed,m=RB.reach;for(let j=Math.floor((z0-m)/B);j<=Math.floor((z1+m)/B);j++)for(let i=Math.floor((x0-m)/B);i<=Math.floor((x1+m)/B);i++)for(const b of rbBed(i,j)){if(b.k===7&&(b.cut===undefined?b.cut=rbCut(b):b.cut)||rbWeed(b))continue;fn(b);}
  const q=B*RB.hall.sq;for(let j=Math.floor((z0-m)/q);j<=Math.floor((z1+m)/q);j++)for(let i=Math.floor((x0-m)/q);i<=Math.floor((x1+m)/q);i++){const b=rbHall(i,j);if(b&&b.x>x0-m&&b.x<x1+m&&b.z>z0-m&&b.z<z1+m)fn(b);}
  const r=B*RB.run.sq,p=42;for(let j=Math.floor((z0-p)/r);j<=Math.floor((z1+p)/r);j++)for(let i=Math.floor((x0-p)/r);i<=Math.floor((x1+p)/r);i++){const b=rbCanyon(i,j);if(b&&b.x>x0-p&&b.x<x1+p&&b.z>z0-p&&b.z<z1+p)fn(b);}
  const in1=b=>{if(b.x>x0-m&&b.x<x1+m&&b.z>z0-m&&b.z<z1+m)fn(b);},g=RB.rose.g;for(let j=Math.floor((z0-m)/q);j<=Math.floor((z1+m)/q);j++)for(let i=Math.floor((x0-m)/q);i<=Math.floor((x1+m)/q);i++)for(const b of rbCups(i,j))in1(b);
  for(let j=Math.floor((z0-6)/g);j<=Math.floor((z1+6)/g);j++)for(let i=Math.floor((x0-6)/g);i<=Math.floor((x1+6)/g);i++)for(const b of rbRoses(i,j))if(!rbWeed(b))in1(b);} // every block that may reach a box
// the same found ahead of being asked for, a step at a time (bare ground, rbStep): what rbEach of a box, and the ground of it, will want
function* rbWarm(x0,z0,x1,z1){if(!RB.on)return;const over=function*(B,m,M,f){for(let j=Math.floor((z0-m)/B);j<=Math.floor((z1+m)/B);j++)for(let i=Math.floor((x0-m)/B);i<=Math.floor((x1+m)/B);i++)if(!M.has(rbKey(i,j))){f(i,j);yield;}},B=RB.bed,m=RB.reach,q=B*RB.hall.sq;
  if(osNear(x0,z0,x1,z1)){yield* over(OS.vis.sq,OS.vis.span,OS_V,osNotch);yield* over(B*0.75,m+B*0.75,OS_M,osBed);yield* over(OS.fan.sq,6,OS_S,osFans);}
  if(!reefNear(x0,z0,x1,z1))return;const all=function*(B,m,f){for(let j=Math.floor((z0-m)/B);j<=Math.floor((z1+m)/B);j++)for(let i=Math.floor((x0-m)/B);i<=Math.floor((x1+m)/B);i++)yield* f(i,j);};
  yield* all(B,m,function*(i,j){yield* rbBeds(i,j,i,j);for(const b of rbBed(i,j))if(b.k===7&&b.cut===undefined){const c=B*RB.cup.sq,I=Math.floor(b.x/c),J=Math.floor(b.z/c);for(let v=J-1;v<=J+1;v++)for(let u=I-1;u<=I+1;u++)yield* rbGet(RB_U,rbCupsF,u,v);}});
  yield* all(q,m,rbHallG);yield* all(B*RB.run.sq,42,rbCanyonG);yield* all(q,m,(i,j)=>rbGet(RB_U,rbCupsF,i,j));yield* over(RB.rose.g,6,RB_R,rbRoses);}
// ---------- the reef's colours (v11.443, CORAL.md "The colours") ----------
// The person, 29 Dec 2026: "finish color and then spread it all at once"; "Muted please". A stand is a few clones, so a cluster of blocks, the small things round it and the ground under them are one colour, and the next cluster may be another. The patches are made of the beds themselves: ground is the colour of the bed whose old block is nearest, so an edge
// runs between two clusters and never through one, and beds that lie together share theirs (RH.sq: how many beds across, about, the ground one clone won). What picks a colour is the light. A colony's own farmers are brown; in strong light it lays a sunscreen over them, violet or rose; where the light is going it needs none, and is its farmers' ochre and then their rust
// RH.key: which draw of the patches; col: [r, g, b, the depths it comes in over, goes out over, how common], m; edge how wide two run into each other on the ground; wave how far an edge wanders; ground, crust, small: how much of the stand's colour the living ground, the old frame and the small pieces take; dim: how much darker the ground is than a block's top
const RH={key:3424,sq:2.8,col:[[0.66,0.41,0.21,3,6,30,46,1],[0.69,0.31,0.34,3,5,22,34,0.9],[0.53,0.32,0.57,3,5,18,30,1],[0.52,0.26,0.17,14,24,70,100,1.3]],edge:7,wave:[1/19,9],ground:0.8,crust:0.65,small:0.8,dim:0.78};
const RH_M=new Map(),RH_O=[0,0,0];
function rhSite(i,j){const key=(i+524288)*1048576+(j+524288);let s=RH_M.get(key);if(s)return s;const B=RB.bed,H=c=>shHash(i,j,3300+c),b=rbBed(i,j)[0];s=rhPick(b?b.x:(i+0.5+(H(0)-0.5)*0.5)*B,b?b.z:(j+0.5+(H(1)-0.5)*0.5)*B);if(RH_M.size>8192)RH_M.clear();RH_M.set(key,s);return s;} // a bed: where its middle is, and which colour it has
function rhPick(x,z){let u=rbPatch(x,z,RH.sq*RB.bed,RH.key);const d=-rbBare(()=>sampleH(x,z)),W=RH.col.map(c=>c[7]*smooth(c[3],c[4],d)*smooth(c[6],c[5],d));let t=0,k=0;for(const w of W)t+=w;u*=t;while(k<W.length-1&&u>=W[k])u-=W[k++];if(!(t>0))k=0;return {x:x,z:z,c:RH.col[k],k:k};}
// the same from far off: a bed's middle without asking what stands there, so an edge between two stands may lie a few metres from where it is
const RH_F=new Map();
function rhFar(i,j){const key=(i+524288)*1048576+(j+524288);let s=RH_M.get(key)||RH_F.get(key);if(s)return s;const B=RB.bed,H=c=>shHash(i,j,3300+c);s=rhPick((i+0.5+(H(0)-0.5)*0.5)*B,(j+0.5+(H(1)-0.5)*0.5)*B);if(RH_F.size>16384)RH_F.clear();RH_F.set(key,s);return s;}
// the colour of the stand at a spot: the nearest bed's; wavy: as the ground has it, the edge wandering and the two run together over RH.edge
function reefHue(x,z,wavy){const B=RB.bed,o=RH_O,site=RB_OFF?rhFar:rhSite;if(wavy){const f=RH.wave[0],a=RH.wave[1]*2;const dx=(vnoise(x*f+11,z*f+53)-0.5)*a,dz=(vnoise(x*f+71,z*f+5)-0.5)*a;x+=dx;z+=dz;}const i=Math.floor(x/B),j=Math.floor(z/B);let p=null,q=null,pd=1e18,qd=1e18;
  for(let v=j-1;v<=j+1;v++)for(let u=i-1;u<=i+1;u++){const s=site(u,v),d=(s.x-x)**2+(s.z-z)**2;if(d<pd){if(p&&p.k!==s.k){q=p;qd=pd;}p=s;pd=d;}else if(d<qd&&s.k!==p.k){q=s;qd=d;}}
  const w=wavy&&q&&q.k!==p.k?0.5*smooth(RH.edge,0,Math.sqrt(qd)-Math.sqrt(pd)):0;for(let c=0;c<3;c++)o[c]=w>0?lerp(p.c[c],q.c[c],w):p.c[c];return o;}
// the blocks that do anything to the ground of the square (i, j), its neighbours' too, each with how far it reaches (w): a square's points ask for the same few, so the last square's are kept at hand
const RB_N=new Map(),RB_L={i:NaN,j:NaN,L:[]},rbWide=b=>b.k===9?b.R+3:b.k===10?b.R:b.k===8?b.R*1.1:b.k===7?b.R+RB.halo[1]*0.55:b.R+RB.halo[1]*1.3;
function rbHere(x,z){const B=RB.bed,i=Math.floor(x/B),j=Math.floor(z/B),K=RB_L;if(K.i===i&&K.j===j)return K.L;const key=(i+524288)*1048576+(j+524288);let L=RB_N.get(key);
  if(!L){L=[];rbEach(i*B,j*B,(i+1)*B,(j+1)*B,b=>{const w=rbWide(b),dx=Math.max(i*B-b.x,0,b.x-(i+1)*B),dz=Math.max(j*B-b.z,0,b.z-(j+1)*B);if(dx*dx+dz*dz<w*w)L.push(b);});if(RB_N.size>8192)RB_N.clear();RB_N.set(key,L);}
  K.i=i;K.j=j;K.L=L;return L;}
function rbNear(x,z){if(!RB.on||RB_OFF)return false;const L=rbHere(x,z);for(let n=0;n<L.length;n++){const b=L[n],w=rbWide(b),dx=x-b.x,dz=z-b.z;if(dx*dx+dz*dz<w*w&&b.k!==8&&b.k!==10&&(b.k!==4||rbCanyonIn(b,x,z,3))&&(b.k!==9||osUnder(b,x,z)>-6))return true;}return false;}
// ---------- the old shore (v11.446, CORAL.md "The old shore") ----------
// The person, 29 Dec 2026: "A dead drowned reef is fantastic, that provides such a unique reason to go deeper." Thirty thousand years ago the ice held a hundred and twenty eight metres of the sea (region.js rgSea), and for some twenty thousand it had stood within thirty five of that. Then it rose eighty metres in six thousand, faster than a reef grows, and what had been built there was left in the dark as it stood: a cliff the waves had cut, a notch along its foot, the platform before it, and the reef.
// home: the place it was made in (x, z, how far); g, sq, lie, young: the grid osPlace is on, how steep a coast has none of it and all of it, how young ground must be to have buried it; sea where the sea stood; band the depths of the bare ground it can change; line where the cliff stands, as the bare ground's height, how far that wanders and over how many metres; foot the platform at the cliff, end where the platform has come back to the bare ground; rise how far over its line the cliff's top is; steep half the cliff's width, in metres of the bare ground's height; shade the light left in the notch
// bed, open, pot: the reef's blocks, on RB's beds with the sea at its old level (osBed). vis: the notch, a square's stretch of it at a time: sq, step between stations, reach how far out what hangs over it stands, up how high its underside is over the platform, gone the share that has come down
const OS={on:true,home:[-19140,9920,360],g:36,sq:108,lie:[0.06,0.13],young:[0.35,0.8],sea:-128,band:[-92,-170],line:[-121,6,64],foot:-131.2,end:-153,rise:5,steep:0.9,shade:0.3,quiet:0.96,open:0.1,broke:0.62,d:[4.6,30],vis:{sq:40,step:5.5,half:7,reach:[4.6,8],up:[3,4.4],gone:0.2,span:30},fan:{sq:44,p:0.5,n:[7,13],R:[1.3,3.1]}};
let OS_OFF=false;const OS_O={h:0,lime:0,sub:0,k:0,out:0},OS_M=new Map(),OS_V=new Map(),OS_S=new Map();
// v11.447: how much of the old shore a place has, 0 to 1. A cliff is cut where the ground came up out of the sea steeply; over a flat bank the same waves ran out on a beach, and left nothing. And ground younger than that shore has lava over it. On a grid of OS.g m, from the bare ground's own fall over two of its squares
const OS_G=new Map(),OS_W=new Map(),OS_Q=new Map(),OS_F=new Float32Array(NF);
function osNode(i,j){const key=rbKey(i,j);let h=OS_G.get(key);if(h===undefined){const s=SWELL[0];PR_OLD=true;h=rbBare(()=>osBare(()=>sampleH(i*OS.g,j*OS.g)));PR_OLD=false;SWELL[0]=s;if(OS_G.size>65536)OS_G.clear();OS_G.set(key,h);}return h;}
function osWeight(i,j){const key=rbKey(i,j);let w=OS_W.get(key);if(w===undefined){const g=OS.g*2,sl=Math.hypot(osNode(i+1,j)-osNode(i-1,j),osNode(i,j+1)-osNode(i,j-1))/g;w=smooth(OS.lie[0],OS.lie[1],sl);if(w>0){const s=SWELL[0];rbBare(()=>osBare(()=>sample(i*OS.g,j*OS.g,OS_F)));SWELL[0]=s;w*=1-smooth(OS.young[0],OS.young[1],OS_F[FI.young]);}if(OS_W.size>65536)OS_W.clear();OS_W.set(key,w);}return w;}
function osPlace(x,z){const u=x/OS.g,v=z/OS.g,i=Math.floor(u),j=Math.floor(v);return lerp(lerp(osWeight(i,j),osWeight(i+1,j),u-i),lerp(osWeight(i,j+1),osWeight(i+1,j+1),u-i),v-j);}
function osSq(i,j){const key=rbKey(i,j);let v=OS_Q.get(key);if(v!==undefined)return v;v=false;const B=OS.sq;let lo=1e9,hi=-1e9;for(let b=0;b<4;b++)for(let a=0;a<4;a++){const h=osNode(Math.floor(i*B/OS.g)+a,Math.floor(j*B/OS.g)+b);lo=Math.min(lo,h);hi=Math.max(hi,h);}if(lo<OS.band[0]+6&&hi>OS.band[1]-6)for(let b=0;b<4;b++)for(let a=0;a<4;a++)if(osWeight(Math.floor(i*B/OS.g)+a,Math.floor(j*B/OS.g)+b)>0)v=true;if(OS_Q.size>65536)OS_Q.clear();OS_Q.set(key,v);return v;} // whether any of a square may have it: three of the grid's squares on a side
function osNear(x0,z0,x1,z1){if(!OS.on)return false;const B=OS.sq;for(let j=Math.floor(z0/B);j*B<=z1;j++)for(let i=Math.floor(x0/B);i*B<=x1;i++)if(osSq(i,j))return true;return false;}
const osLine=(x,z)=>OS.line[0]+OS.line[1]*(2*vnoise(x/OS.line[2]+17,z/OS.line[2]+5)-1)+1.6*(2*vnoise(x/19+3,z/19+41)-1); // the bare ground's height where the cliff stands: it goes in and out in coves
// the ground of it from the bare ground's height h, w how much of the place is here
function osLand(h,x,z,w){const o=OS_O,E=OS,c=osLine(x,z),u=h-c,s=E.steep,top=c+E.rise;let g=h;if(u>s&&u<E.rise+5)g=lerp(top,c+E.rise+5,(u-s)/(E.rise+5-s));else if(u>-s&&u<=s)g=lerp(E.foot,top,(u+s)/(2*s));else if(u<=-s&&h>E.end)g=lerp(E.foot,E.end,(c-s-h)/(c-s-E.end));
  o.h=lerp(h,g,w);o.k=w*smooth(E.band[0],E.band[0]-8,h)*smooth(E.band[1],E.band[1]+8,h);const face=smooth(s*2.6,s*1.4,Math.abs(u));o.lime=0.95*o.k;
  o.sub=u>0?0.86:lerp(0.86,0.34+0.5*smooth(0.52,0.66,fbm(x*0.045+9,z*0.045+77,2)),1-face);return o;} // sub: rock on the cliff and over it, lime sand on the platform with the old rock showing through it
function osBare(fn){const was=OS_OFF;OS_OFF=true;const v=fn();OS_OFF=was;return v;} // fn asked of the ground without the old shore. A survey whose points are further apart than the shore is wide (chemoGen, the zoomed-out map, the sea's colour from high up) asks so too: it could see nothing of it, and each point alone would find the slope round it out for itself, at four times the ground's price (v11.447)
const osRise=(x,z)=>sample(x,z,RB_F).h-osLine(x,z); // under osBare and rbBare: over 0 on the land's side of the cliff
function osSpot(x,z,far){if(osPlace(x,z)<0.6)return null;const h=sampleH(x,z),d=OS.sea-h;if(d<OS.d[0]||d>OS.d[1])return null;const e=4,gx=(sampleH(x+e,z)-sampleH(x-e,z))/(2*e),gz=(sampleH(x,z+e)-sampleH(x,z-e))/(2*e),sl=Math.sqrt(gx*gx+gz*gz);return sl>0.4?null:{h:h,sl:sl,q:smooth(26,9,d)-sl};}
// the reef's blocks: as rbBed's, by the old sea. Closest together where the water was shallow, thin on the deep side
function osBed(i,j){const key=(i+524288)*1048576+(j+524288);let L=OS_M.get(key);if(L)return L;L=[];const H=c=>shHash(i,j,4400+c),B=RB.bed*0.75;if(osNear(i*B,j*B,(i+1)*B,(j+1)*B)&&H(0)>=OS.open)rbBare(()=>{
    const add=(x,z,g,R,u,s,led)=>{const b=rbMake(x,z,{h:g.h-OS.sea,sl:g.sl},R,u,s);b.y=g.h;b.dead=true;if(led)b.led=led;L.push(b);return b;};let b=null,bx=0,bz=0;for(let t=0;t<5;t++){const x=(i+0.12+0.76*H(1+t))*B,z=(j+0.12+0.76*H(7+t))*B,g=osSpot(x,z);if(g&&(!b||g.q>b.q)){b=g;bx=x;bz=z;}}
    if(!b||H(13)>0.25+0.9*smooth(27,14,OS.sea-b.h))return;const big=H(14),A=add(bx,bz,b,lerp(RB.R[0],RB.R[1]*1.1,big*big*0.6+big*0.4),H(15),(H(16)*4294967296)>>>0),n=1+Math.floor(H(17)*4);
    for(let q=0;q<n;q++){const h=c=>H(20+q*8+c),r=A.R*lerp(RB.kr[0],RB.kr[1],h(0)),a=h(1)*TAU,D=(A.R+r)*(0.98+0.5*h(2)),x=bx+Math.cos(a)*D,z=bz+Math.sin(a)*D;if(L.some(e=>e!==A&&(e.x-x)**2+(e.z-z)**2<(e.R+r)**2*0.9))continue;const g=osSpot(x,z);if(g)add(x,z,g,Math.max(1.9,r),h(3)*0.6+0.4*H(15),(h(4)*4294967296)>>>0,A);}});
  if(OS_M.size>4096)OS_M.clear();OS_M.set(key,L);return L;}
// kind 9, what hangs over the notch: a square's stretch of the cliff, in stations along its line, each with the way out from it, how far it stands out there and how high its underside is. Those numbers are the place's and not the square's, so one stretch goes on where the last ended. Where it has come down the pieces lie at its foot
function osNotch(i,j){const key=(i+524288)*1048576+(j+524288);let L=OS_V.get(key);if(L)return L;L=[];const E=OS.vis,B=E.sq,H=c=>shHash(i,j,4600+c);
  if(osNear(i*B,j*B,(i+1)*B,(j+1)*B))rbBare(()=>osBare(()=>{const n=5,G=[],e=B/(n-1);for(let v=0;v<n;v++)for(let u=0;u<n;u++)G.push(osRise(i*B+u*e,j*B+v*e));const Q=[];
    for(let v=0;v<n;v++)for(let u=0;u<n;u++)for(const [a,c] of [[1,0],[0,1]]){if(u+a>=n||v+c>=n)continue;const p=G[v*n+u],r=G[(v+c)*n+u+a];if(p*r>0)continue;const t=p/(p-r),x=(i+(u+a*t)/(n-1))*B,z=(j+(v+c*t)/(n-1))*B,d=(x-(i+0.5)*B)**2+(z-(j+0.5)*B)**2;Q.push([x,z,d]);}
    if(!Q.length)return;Q.sort((a,c)=>a[2]-c[2]);const on=(x,z,was)=>{let gx=0,gz=0,l=0;for(let k=0;k<4;k++){const h=osRise(x,z),d=1.5;gx=(osRise(x+d,z)-osRise(x-d,z))/(2*d);gz=(osRise(x,z+d)-osRise(x,z-d))/(2*d);l=Math.hypot(gx,gz);if(l<0.08)return null;const m=clamp(h/l,-4,4);x-=gx/l*m;z-=gz/l*m;if(Math.abs(h)<0.05)break;}const o={x:x,z:z,nx:-gx/l,nz:-gz/l,sl:l};if(was&&o.nx*was.nx+o.nz*was.nz<0.3)return null;return o;}, // the line itself, near (x, z)
      inside=o=>o.x>i*B-1&&o.x<(i+1)*B+1&&o.z>j*B-1&&o.z<(j+1)*B+1;
    for(const s of Q){if(L.length>2)break;const a=on(s[0],s[1]);if(!a||osPlace(a.x,a.z)<0.5||!inside(a)||L.some(l=>l.S.some(o=>(o.x-a.x)**2+(o.z-a.z)**2<64)))continue;const S=[a]; // the line may cross a square more than once
    for(const w of [1,-1]){let c=a;for(let k=0;k<E.half+3;k++){let o=on(c.x-c.nz*w*E.step,c.z+c.nx*w*E.step,c);if(!o||o.nx*c.nx+o.nz*c.nz<0.6)o=on(c.x-c.nz*w*E.step*0.5,c.z+c.nx*w*E.step*0.5,c)||o;if(!o||osPlace(o.x,o.z)<0.5||(o.x-c.x)**2+(o.z-c.z)**2<2||L.some(l=>l.S.some(e=>(o.x-e.x)**2+(o.z-e.z)**2<9)))break;if(w>0)S.push(o);else S.unshift(o);c=o;if(!inside(o))break;}}
    if(S.length<3)continue;for(let q=0;q<2;q++){const N=S.map((o,k)=>{const p=S[Math.max(0,k-1)],r=S[Math.min(S.length-1,k+1)],x=p.nx+2*o.nx+r.nx,z=p.nz+2*o.nz+r.nz,l=Math.hypot(x,z);return [x/l,z/l];});S.forEach((o,k)=>{o.nx=N[k][0];o.nz=N[k][1];});}
    for(const o of S){const u=vnoise(o.x/23+5,o.z/23+61);o.top=osLine(o.x,o.z)+OS.rise;o.w=OS.steep/o.sl;o.D=lerp(E.reach[0],E.reach[1],u);o.up=lerp(E.up[0],E.up[1],vnoise(o.x/17+31,o.z/17+7));o.gone=rbPatch(o.x,o.z,21,4650)<E.gone;}
    for(let k=0;k<S.length-1;k++){const p=S[k],q=S[k+1],t=p.nx*q.nz-p.nz*q.nx;if(t>-0.02)continue;const lim=0.8*Math.hypot(q.x-p.x,q.z-p.z)/-t;for(const o of [p,q])o.D=Math.min(o.D,Math.max(1.4,lim-o.w));} // in a cove the ways out run together, and what hangs there stops short of where they would cross
    const m=S[S.length>>1],b={x:m.x,z:m.z,y:OS.foot,R:0,H:0,k:9,f:0,m:0,sl:0,dead:true,S:S,seed:(H(1+L.length)*4294967296)>>>0};for(const o of S)b.R=Math.max(b.R,Math.hypot(o.x-b.x,o.z-b.z)+o.D+o.w+2);L.push(b);}}));
  if(L.length)rbBare(()=>{for(const b of L)for(const o of b.S){const at=d=>sampleH(o.x+o.nx*d,o.z+o.nz*d);o.base=Math.max(at(o.w+1),at(o.w+o.D*0.4),at(o.w+o.D*0.75));o.top=clamp(at(-o.w-1.5),o.top-6,o.top+1);if(o.top-o.base-o.up<2.4)o.gone=true;}}); // base, top: the shaped ground's own, at its foot and over it: where the place fades the cliff is lower, and where little is left of it nothing hangs
  if(OS_V.size>4096)OS_V.clear();OS_V.set(key,L);return L;}
// how far in under a stretch of it a spot is, m, over 0 from its edge to the wall; -99 past its ends and where it has come down. OS_O.out: how far before the cliff's line it is, 1 at the wall's foot and -1 at its top
function osUnder(b,x,z){let v=-99;const S=b.S;for(let k=0;k<S.length-1;k++){const p=S[k],q=S[k+1];if(p.gone&&q.gone)continue;const ex=q.x-p.x,ez=q.z-p.z,u=((x-p.x)*ex+(z-p.z)*ez)/(ex*ex+ez*ez);if(u<-0.05||u>1.05)continue;const d=(x-p.x-ex*u)*lerp(p.nx,q.nx,u)+(z-p.z-ez*u)*lerp(p.nz,q.nz,u),w=lerp(p.w,q.w,u);if(d<-w-5)continue;const e=lerp(p.D,q.D,u)+w-d;if(e>v){v=e;OS_O.out=d/w;}}
  for(let k=1;k<S.length-1;k++){const p=S[k];if(p.gone||S[k-1].gone||S[k+1].gone)continue;const dx=x-p.x,dz=z-p.z,d=dx*p.nx+dz*p.nz;if(d<=0)continue;const e=p.D+p.w-Math.sqrt(dx*dx+dz*dz);if(e>v){v=e;OS_O.out=d/p.w;}}return v;} // the second pass: round the outside of a bend, between one length and the next
// kind 10, a stand of fans: one clone, all of them turned across the current, on an edge that has it to itself: the cliff's top, and the reef's side of the platform
function osFans(i,j){const key=(i+524288)*1048576+(j+524288);let b=OS_S.get(key);if(b!==undefined)return b;b=null;const E=OS.fan,B=E.sq,H=c=>shHash(i,j,4800+c);
  if(osNear(i*B,j*B,(i+1)*B,(j+1)*B)&&H(0)<E.p)rbBare(()=>{let q=0;for(let t=0;t<14;t++){const x=(i+H(1+t*2))*B,z=(j+H(2+t*2))*B;if(osPlace(x,z)<0.7)continue;const h=sampleH(x,z);if(h<-160||h>-104)continue;const c=Math.cos(CUR_A)*5,s=Math.sin(CUR_A)*5,up=h-(sampleH(x-c,z-s)+sampleH(x+c,z+s))/2,fall=h-Math.min(sampleH(x+5,z),sampleH(x-5,z),sampleH(x,z+5),sampleH(x,z-5)),v=up+0.3*Math.min(fall,3);if(v>q&&fall<4){q=v;b={x:x,z:z,y:h,R:4.6,H:0,k:10,f:0,m:0,sl:0,seed:(H(40)*4294967296)>>>0};}}
    if(q<0.7)b=null;});
  if(OS_S.size>4096)OS_S.clear();OS_S.set(key,b);return b;}
function osEach(x0,z0,x1,z1,fn){const over=(B,m,f)=>{for(let j=Math.floor((z0-m)/B);j<=Math.floor((z1+m)/B);j++)for(let i=Math.floor((x0-m)/B);i<=Math.floor((x1+m)/B);i++)f(i,j);},V=OS.vis,M=RB.reach;over(V.sq,V.span,(i,j)=>{for(const b of osNotch(i,j))if(b.x+b.R+3>x0&&b.x-b.R-3<x1&&b.z+b.R+3>z0&&b.z-b.R-3<z1)fn(b);});
  const clear=b=>{let ok=true;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){for(const n of osNotch(Math.floor(b.x/V.sq)+u,Math.floor(b.z/V.sq)+v))for(const o of n.S)if((o.x-b.x)**2+(o.z-b.z)**2<(o.D+b.R+2.5)**2)ok=false;}
    if(ok&&b.k<2){const B=RB.bed*0.75,I=Math.floor(b.x/B),J=Math.floor(b.z/B);for(let v=J-1;v<=J+1;v++)for(let u=I-1;u<=I+1;u++)for(const e of osBed(u,v))if(e!==b&&(e.R>b.R||e.R===b.R&&e.seed>b.seed)&&(e.x-b.x)**2+(e.z-b.z)**2<(e.R+b.R)**2*0.8)ok=false;}return ok;}; // a block gives way to the notch, and to a greater one it would stand in
  over(RB.bed*0.75,M,(i,j)=>{for(const b of osBed(i,j))if(b.cut===undefined?b.cut=clear(b):b.cut)if(b.x+M>x0&&b.x-M<x1&&b.z+M>z0&&b.z-M<z1)fn(b);});over(OS.fan.sq,6,(i,j)=>{const b=osFans(i,j);if(b&&b.x+6>x0&&b.x-6<x1&&b.z+6>z0&&b.z-6<z1)fn(b);});}
const rbKeep=(x,z)=>{const o=rbAt(x,z);return o.in||o.sand>0.2||nlHeld(x,z);}; // ground a block holds: no loose rock lies on it, and no old giant stands
// what the blocks do to the ground at a spot: how far it rises to a foot, how much of it is swept sand, how much light is left under the ledges, and whether it is under one
function rbAt(x,z){const o=RB_A;o.up=0;o.sand=0;o.shade=1;o.in=false;o.cup=false;if(!RB.on||RB_OFF)return o;const L=rbHere(x,z);
  for(let n=0;n<L.length;n++){const b=L[n],dx=x-b.x,dz=z-b.z,w=rbWide(b),d2=dx*dx+dz*dz;if(d2>=w*w)continue;if(b.k===4){rbCanyonAt(b,dx,dz,o);continue;}const d=Math.sqrt(d2);
    if(b.k===9){const e=osUnder(b,x,z);if(e>-3.5){o.in=true;if(OS_O.out>-0.9)o.shade=Math.min(o.shade,lerp(OS.shade,1,Math.max(smooth(1.5,-3,e),smooth(0,-0.9,OS_O.out))));}continue;} // the old notch: dark under what hangs over it
    if(b.k===10){if(d<b.R)o.in=true;continue;} // a stand of fans keeps its ground
    if(b.k===8){if(d<b.R*1.1){o.shade=Math.min(o.shade,lerp(0.45,1,smooth(b.R*0.4,b.R*1.1,d)));if(d<b.R*0.9)o.in=true;}continue;} // a rose only shades it
    if(b.k===6){const c=b.R-RB.cup.wall*0.6,q=Math.abs(d-c),e=b.R+4;o.sand=Math.max(o.sand,smooth(e+2,e,d)*smooth(0.42,0.24,b.sl));if(q<5.5){o.shade=Math.min(o.shade,lerp(RB.shade,1,smooth(1.6,5.5,q)));if(q<2.6)o.in=true;}if(d<c)o.cup=true;continue;} // a cup: sand in it and round it, dark under both its lips
    const u=b.k===2?1:d/(b.f*2.3);if(b.k===2)for(const [sx,sz,sr] of b.st){const q=((dx-sx)**2+(dz-sz)**2)/(sr*sr*9);if(q<1)o.up=Math.max(o.up,RB.hall.up*(1-q)*(1-q));}
    if(u<1){const v=1-u*u;o.up=Math.max(o.up,b.m*v*v);}
    const e=b.R+lerp(RB.halo[0],RB.halo[1],vnoise(x*0.13+b.seed%97,z*0.13+31))*(0.5+0.5*smooth(2,6,b.R))*(b.k===7?0.5:1);o.sand=Math.max(o.sand,smooth(e,e-2.2,d)*(b.k===2?1:smooth(b.f,b.f*1.5,d))*smooth(0.42,0.24,b.sl));
    if(d<b.R*1.15){o.shade=Math.min(o.shade,lerp(RB.shade,1,b.k===2?Math.max(smooth(b.R*0.74,b.R*1.12,d),smooth(b.hr*1.5,b.hr*0.45,Math.hypot(dx-b.hx,dz-b.hz))):smooth(b.R*0.42,b.R*1.15,d)));if(d<b.R)o.in=true;}}
  return o;}
// rbAt's in or cup, asked for those alone (v11.489): what grows asks it at some hundred thousand spots of a cell, and has no use for the sand and the shade
function rbIn(x,z){if(!RB.on||RB_OFF)return false;const L=rbHere(x,z);for(let n=0;n<L.length;n++){const b=L[n],dx=x-b.x,dz=z-b.z,w=rbWide(b),d2=dx*dx+dz*dz,k=b.k;if(d2>=w*w)continue;if(k===4){if(rbCanyonIn(b,x,z,-0.5))return true;}else if(k===9){if(osUnder(b,x,z)>-3.5)return true;}else{const r=k===8?b.R*0.9:k===6?b.R-RB.cup.wall*0.6+2.6:b.R;if(d2<r*r)return true;}}return false;}
// steepness into the substrate: a steep face is bare rock whatever lies around it (sl is |grad h|)
// ---------- the rock (v11.396, ROCKS.md) ----------
// What rock the ground at a spot is, from its height and its fields, and its bare colour. One rule for every rock drawn: terrainColor's cliffs, rubble and bare
// ground (so the cells', the far regions' and the horizon's), the boulders, the heaps and the ledges (rockTint). An ocean's volcano has one ingredient, basalt, so what a
// rock is is where it cooled and what has happened to it since: a shield's flows, grey (flow); under the sea black pillows and glass (glass), whose glass turns to ochre
// clay over glassA (log10 years; palagonite: Surtsey's within a few); on a volcano long dead in the rain, the iron in the rock rusted through (rot, over rotA of its weathering, the lee less by dry, and washed under the sea to sea[2] of it);
// the heart of a volcano, that its own hot water cooked green while it was alive, where coreC metres have gone from over it (core: chlorite and epidote, Ko'olau's caldera and
// Tahiti's valley heads); a reef's limestone (lime; grey in the deep, deep m). Nothing here reads a place's name. RK_W: the weights, in ROCK_N's order, each over the ones before it
const ROCK={lava:[0.135,0.135,0.148],flow:[0.30,0.31,0.33],glass:[0.14,0.15,0.17],pal:[0.31,0.27,0.20],rot:[0.46,0.29,0.19],core:[0.29,0.35,0.29],lime:[0.65,0.61,0.51],limeD:[0.48,0.47,0.42],
  glassA:[3,5],rotA:[5.2,6.8],rotK:0.85,dry:0.5,sea:[2,-25,0.35],coreC:[450,1300],coreK:0.8,deep:[-60,-500]};
const RK_C=[0,0,0],RK_W=[1,0,0,0,0,0,0],ROCK_N=['shield basalt','rusted basalt','the volcano\'s cooked core','black pillow lava','old pillow lava','reef limestone','new lava'];
function rockAt(h,f){const K=ROCK,C=RK_C,W=RK_W,P=f[FI.pil]>0.01?f[FI.pil]:0,L=f[FI.lime];let r=K.flow[0],g=K.flow[1],b=K.flow[2];W[1]=W[2]=W[3]=W[4]=0;W[5]=L;
  if(L<1){
    if(P<1){const w=K.rotK*smooth(K.rotA[0],K.rotA[1],f[FI.wth])*lerp(K.dry,1,clamp((f[FI.expo]-0.25)/0.6,0,1))*lerp(1,K.sea[2],smooth(K.sea[0],K.sea[1],h)),c=K.coreK*smooth(K.coreC[0],K.coreC[1],f[FI.cut]);W[1]=w;W[2]=c;
      if(w>0){r=lerp(r,K.rot[0],w);g=lerp(g,K.rot[1],w);b=lerp(b,K.rot[2],w);}if(c>0){r=lerp(r,K.core[0],c);g=lerp(g,K.core[1],c);b=lerp(b,K.core[2],c);}}
    if(P>0){const a=smooth(K.glassA[0],K.glassA[1],f[FI.age]);W[3]=P*(1-a);W[4]=P*a;r=lerp(r,lerp(K.glass[0],K.pal[0],a),P);g=lerp(g,lerp(K.glass[1],K.pal[1],a),P);b=lerp(b,lerp(K.glass[2],K.pal[2],a),P);}}
  if(L>0){const d=smooth(K.deep[0],K.deep[1],h);r=lerp(r,lerp(K.lime[0],K.limeD[0],d),L);g=lerp(g,lerp(K.lime[1],K.limeD[1],d),L);b=lerp(b,lerp(K.lime[2],K.limeD[2],d),L);}
  if(L<0){const w=smooth(-0.05,-0.35,L);W[6]=w;r=lerp(r,K.lava[0],w);g=lerp(g,K.lava[1],w);b=lerp(b,K.lava[2],w);}else W[6]=0; // v11.492: new lava, black glass and all
  C[0]=r;C[1]=g;C[2]=b;return C;}
// v11.509 (the person, 1 Jan 2027, of the orange blotches on the starting land: "keep the rust", and less of it, in hollows and on stones). Iron rusts where water stands on it and the soil is old. To here it was a noise, soft orange patches of 14 m on a quarter of the
// open ground, wherever they fell. Now: terrainColor says how far the ground is old enough for it and lies open (chunks.js RUST_K: none on fresh lava, under a crust, a bog, litter or the reef's sand, half of it under turf, none over `sl`), and the near ground (buildTerrain) lays it where the land is a hollow: lower by hol[0] (none) to hol[1] m (all)
// than what lies `ring` steps (18 m) round it. Its edge is cut, one brown (c), by the ground's shader (scene.js RUST_GLSL), which lets it go over `far` m, where a patch is a few pixels. A stone on land has it on some of its faces (face: of how many; far.js landRocks, by its cause: stone).
const RUST={c:[0.325,0.245,0.185],hol:[-0.3,-0.95],ring:4,sl:[0.6,0.3],far:[220,400],stone:{wash:0.75,flow:0.45,fall:0.3,surf:0},face:0.34};
function rockName(h,f){rockAt(h,f);const W=RK_W;return ROCK_N[W[6]>0.5?6:W[5]>0.5?5:W[3]>0.5?3:W[4]>0.5?4:W[2]>0.4?2:W[1]>0.4?1:0];} // the one it mostly is
// a loose rock's colour: the ground's rock where it lies, as light or dark as the entry's own pick of the greys (tc; flora.js ROCKT, their mean ROCKT_L)
const ROCK_T=[0,0,0],ROCKT_L=0.355,ROCK_LOOSE=1.12;
function rockTint(tc,h,f){const C=rockAt(h,f),k=ROCK_LOOSE*(tc[0]+tc[1]+tc[2])/(3*ROCKT_L);ROCK_T[0]=C[0]*k;ROCK_T[1]=C[1]*k;ROCK_T[2]=C[2]*k;return ROCK_T;}
function fixF(f,sl){f[0]=Math.max(f[0],smooth(0.35,0.8,sl));return f;}
// envW(env,h,sl,f): a species' tolerance, 0..1 — the product over its envelope's keys of a plateau [lo,hi] with a soft edge
// (r[2]; default 15% of the range, and for h at most 10 m — a band of 700 m must not bleed 100 m past its edge). Keys: h (ground
// height), slope, and the fields of FI. No key: 1.
function envW(env,h,sl,f){let w=1;
  for(const k in env){const r=env[k],v=k==='h'?h:k==='slope'?sl:k==='oxy'?oxyProf(h,f[FI.nut]):f[FI[k]],lo=r[0],hi=r[1],e=r[2]!==undefined?r[2]:k==='h'?Math.min(10,(hi-lo)*0.15):(hi-lo)*0.15;
    if(v<lo)w*=clamp(1-(lo-v)/e,0,1);else if(v>hi)w*=clamp(1-(v-hi)/e,0,1);if(w<=0)return 0;}
  return w;}
// The retention field (v11.81, PLANKTON.md §12; the canopy mask `canopyW` to v11.80): eddies in an island's wake — downstream of the current,
// where the lee retains what drifts into it (PLANET, the colony). What is retained is productive (the island mass effect), so the crop is higher
// here (plank, below), and the drifting colonies pile up in the convergence: the sailer fleets (placing.js spawnChunkCreatures) and the buttons'
// `leePer` (flora.js). Each eddy a core (1 inside 0.55 of its radius) with a halo thinning to 0 at its radius, its edge warped by noise; leeW(x,z)
// is 0..1. What the mask no longer does: tint the water green (WATER_CANOPY), shade the floor, thicken the snow's floc, act as a lid for the light,
// the shafts and the sound — a patch of green with nothing above it was exactly what the rule of 8 Sep forbids.
// v11.280 (TETHYS.md: nothing placed by hand): every island's, built at load (eddyBuild, region.js after rgBuild). To v11.279 three patches round
// ours, by hand: one straight down the current at 1440 m, 470 across, and two at ±0.95 rad of it, 300 across — so ours' obstacle at the surface
// (its ground above EDDY.top, out to r 450) cast them at EDDY.d of its radius, EDDY.R of it across. Now every record whose ground reaches above
// EDDY.top casts the same three at the same proportions of its own radius there (an oval by its mean, R.sc), the largest EDDY.cap in radius (a
// bigger island's obstacle counted as the one that casts that). Earth's
// island wakes scale so (the eddies of Gran Canaria and Hawaii a few island widths downstream, about an island across). Found through a grid of
// EDDY.B-metre buckets (leeW is read a texel at a time by the bloom map at load).
const EDDY={top:-30,d:3.2,a:0.95,R:[1.05,0.67],cap:8000,B:4000,L:[],G:[],x0:0,z0:0,nx:0,nz:0};
function eddyBuild(){const E=EDDY,L=[];
  for(const R of ISLANDS){let r1=-1;for(let r=0;r<=R.reach;r+=50)if(rgRadial(R,r)>E.top)r1=r;
    if(R.barrier&&R.barrier.top>E.top)r1=Math.max(r1,R.barrier.r);if(r1<=0)continue;const rw=Math.min(r1*R.sc,E.cap/E.R[0]); /* past the cap the obstacle's width counts as the cap's, so a big island's eddies stand as far off as they are wide */
    for(let k=0;k<3;k++){const a=CUR_A+(k===0?0:k===1?-E.a:E.a),d=E.d*rw,Rr=Math.min(E.cap,(k?E.R[1]:E.R[0])*rw);L.push({x:R.x+Math.cos(a)*d,z:R.z+Math.sin(a)*d,R:Rr});}}
  E.L=L;E.x0=WX0-E.cap*1.3;E.z0=WZ0-E.cap*1.3;E.nx=Math.ceil((WX1+E.cap*1.3-E.x0)/E.B);E.nz=Math.ceil((WZ1+E.cap*1.3-E.z0)/E.B);E.G=Array.from({length:E.nx*E.nz},()=>[]);
  for(let n=0;n<L.length;n++){const c=L[n],e=c.R*1.3,i0=Math.max(0,Math.floor((c.x-e-E.x0)/E.B)),i1=Math.min(E.nx-1,Math.floor((c.x+e-E.x0)/E.B)),j0=Math.max(0,Math.floor((c.z-e-E.z0)/E.B)),j1=Math.min(E.nz-1,Math.floor((c.z+e-E.z0)/E.B));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)E.G[j*E.nx+i].push(n);}
  return L.length;}
function leeW(x,z){const E=EDDY,i=Math.floor((x-E.x0)/E.B),j=Math.floor((z-E.z0)/E.B);if(i<0||j<0||i>=E.nx||j>=E.nz)return 0;
  const S=E.G[j*E.nx+i];let w=0;
  for(let k=0;k<S.length;k++){const c=E.L[S[k]],d=Math.hypot(x-c.x,z-c.z);if(d>c.R*1.3)continue;
    const dw=d*(1+0.28*(fbm(x*0.0045+120,z*0.0045+66,2)-0.5)*2),v=smooth(c.R,c.R*0.55,dw);if(v>w)w=v;}
  return w;
}
// The colour of the lit water column over a point, *before* depth darkens it: by the floor's depth (the approved v5-v7 shelf
// look at the shallow end, holding the deep blue below 250: the darkness of the deep is the light's, v11.28), toward a silty green-grey with turbidity,
// brown in a vent's plume. The plankton's green is not here since v11.81: it is the crop's, by kind, from the bloom map (plank, below; the veil
// applies it at the ray's own depth). To v11.80 this held a guess at it (nut × the floor's light × 0.3, greener) and the canopy's WATER_CANOPY.
/** @type {[number,number[]][]} */const WCOL=[[0,[0.09,0.445,0.60]],[20,[0.09,0.405,0.54]],[60,[0.08,0.325,0.425]],[150,[0.07,0.26,0.36]],[250,[0.05,0.20,0.32]]]; // v11.509: the shallows half as far toward what clear sea passes as the audit's picture went (the person, 1 Jan 2027: "the half version for the clear shallows"): bluer, less grey-green; 150 and deeper as they were, and where the sea is fed the plankton's own green lies over it. // v11.28: the table ends at the deep blue. It went on to (0.03,0.08,0.16) at 400 and (0.006,0.01,0.03) at 451 — "dark on purpose over the deep and the void" — a black water. Water is not black: the deep is dark because little light reaches it, and that is the daylight term (dl in the fog block and updateAtmosphere), not the colour. The person, 10 Sep: no deliberately black fog.
const WCOL_D=WCOL[WCOL.length-1][0];
// The table at a depth, a line between its entries — the maps' colour by the floor's depth (waterColor); the veil reads WOPEN's eased curve (below, v11.177)
function wcolAt(d){d=clamp(d,0,WCOL_D);let c=WCOL[WCOL.length-1][1];
  for(let i=1;i<WCOL.length;i++)if(d<=WCOL[i][0]){const a=WCOL[i-1],b=WCOL[i],t=(d-a[0])/(b[0]-a[0]);c=[lerp(a[1][0],b[1][0],t),lerp(a[1][1],b[1][1],t),lerp(a[1][2],b[1][2],t)];break;}
  return c;}
// The floor's say in the veil (v11.27). WCOL is indexed by the *floor's* depth, which made the veil's colour a map of the floor: over the
// void (h -800, the table's last entry, near black) and the pit (struck v11.95) the water read black in every direction from 260 units off, and the
// void's edge stood on the horizon as a dark band — "the edge of the world" (the person, 10 Sep). Now the veil at a point is the table
// at the point's own depth (never brighter than the table at OPEN_D: the sand's bounce is the floor's, not open water's) blended toward
// the floor's entry (with its turbidity, plankton and heat) by exp(-(height above the floor - FLOOR_FREE)/FLOOR_H): the floor's colour
// whole within FLOOR_FREE of it (the shelf from the surface as it was, within 4%), fading over FLOOR_H above that; over deep water the
// colour is the water's at that depth, whatever lies far below (the surface over the slope is ~13% brighter than it was: open water at
// the surface is not darker than open water at -120). The shader reads the floor from floorMap (scene.js; far.js fills it beside the
// water map); updateAtmosphere does the same on the CPU for the ambient. Not on the tuner: the readout's keys are all taken.
const FLOOR_H=80,FLOOR_FREE=30,OPEN_D=150;
// The open water's colour by depth, as the veil reads it (v11.177): the table at the depth but never shallower than OPEN_D, eased between its entries
// (smoothstep: the slope zero at each) instead of a line. The line's corners — at OPEN_D, where the clamp met the table, and at its end, 250 — were each a
// Mach band: the veil takes the colour 260 m along every ray, so a corner in depth is a corner in the veil at a fixed angle below the eye, a line just
// under the horizon from 140 m and rings looking down, moving with the eye's depth (the person, 18 Nov 2026: "lines in the distance", "rings sort of
// around you"). wopenAt is the JS (updateAtmosphere's ambient), WOPEN_GLSL the shader's `wopen`, the same curve.
/** @type {[number,number[]][]} */const WOPEN=[[OPEN_D,wcolAt(OPEN_D)]].concat(WCOL.filter(e=>e[0]>OPEN_D));
function wopenAt(d){const c=WOPEN[0][1].slice();for(let i=1;i<WOPEN.length;i++){const a=WOPEN[i-1],b=WOPEN[i],t=smooth(a[0],b[0],d);for(let k=0;k<3;k++)c[k]+=(b[1][k]-a[1][k])*t;}return c;}
// The veil's other corners, rounded by a smooth max's knee (util.js smax; the shader's smx, scene.js) — each was a line or a ring (v11.177, the same
// report): `floor` m, the knee of the floor's say at FLOOR_FREE (a ring on the floor where the sample point 260 m along the ray rises past FLOOR_FREE above it,
// and a line at the matching angle over a flat floor); `reach` m, the knee of the sample point's cap at SEA_FOG.reach (a ring on the floor at 260 m); `near` m,
// the knee of the daylight's read DLIGHT.near along the ray (a ring at 20 m). Exact past the knee on either side; at the corner itself the max takes k/4.
const VEIL_K={floor:24,reach:100,near:8};
const WOPEN_GLSL='vec3 wopen(float d){vec3 c=vec3('+WOPEN[0][1].map(v=>v.toFixed(4)).join(',')+');'+WOPEN.slice(1).map((e,i)=>'c+=vec3('+e[1].map((v,k)=>(v-WOPEN[i][1][k]).toFixed(4)).join(',')+')*smoothstep('+WOPEN[i][0].toFixed(1)+','+e[0].toFixed(1)+',d);').join('')+'return c;}';
function waterColor(s,out){const c=wcolAt(-s.h);
  const tb=s.f[FI.turb]*0.45,o=out||[0,0,0]; // v11.511: a hot spring's water is pale by what heat does to `turb`; to v11.511 it was browned here, a smoker's, and nothing was hot
  o[0]=lerp(c[0],0.16,tb);o[1]=lerp(c[1],0.40,tb);o[2]=lerp(c[2],0.36,tb);return o;}
// ---------- the plankton (v11.81, PLANKTON.md §3–4, §7; pass 1 of §13) ----------
// The water's own life as a field, never organisms: a standing stock C in mg/m³ of pigment, the product of where (the column, from the
// world's fields) and how deep (the vertical shape, from the light and the nutricline), in three pigment kinds (TAXA: the open ocean's
// plankton came in three, each keeping its slice of the spectrum, each the ancestor of a sessile line) — green (the greens': bright,
// shallow, fed), gold (the floaters': the opportunist that blooms on a nutrient pulse — stirred water, the flank, days after a storm) and
// red (the reds': the dim deep maximum under the mixed layer). The colour of the water is which kind is winning here.
//   the column (plank, static per place, written into the water and floor maps' free channels — far.js wmFill, scene.js floorMap):
//     C = c0·10^(cexp·nutP), nutP the food less the vents' share (chemosynthetic, not pigment): the basin's 0.12 → 0.06 (a gyre's 0.03–0.08),
//     the sides' 0.45 → 0.3 (island water 0.2–0.5), the fed flank's 0.67–0.97 → 0.9–3.8 (an upwelling flank 1–3); × (1 + shallow·(the floor
//     within the lit layer)·(1 + 0.6·shel)) — benthic regeneration: over a shallow floor the nutrients come back within the light (the shelf,
//     the lagoon); × (1 + lee·leeW) — the retention field. The lit layer's crop is split green/gold by the stirred share (the current and the
//     waves); the red is the column's under it, where the floor is deep enough to hold a maximum and the column is not mixed.
//   the front (the water map's alpha): X = log10(depth/u³), Simpson–Hunter's criterion with u the tidal stream at full flood on a spring (tidalAt).
//     Mixed top to bottom where X is small, stratified where it is large, and the front between them — the richest water of a shelf sea —
//     is a Gaussian on X about xc (2.1) of width xs: with the open stream's 0.5 m/s, ~16 m at springs (v11.280; to v11.279 ours' cylinder ran
//     its flanks at 1 m/s and put it at its break, ~125 m). The shader and
//     bloomC apply it by the clock: the stream scales with the tide's amplitude, so X shifts by 3·log10(amp/springAmp) and the ring moves
//     onto the shelf at neaps (h ∝ u³: 0.3× the depth) and out at springs — the 13-day breathing of §4. The stream is the same everywhere
//     now, so the ring is a whole depth contour round every island (under the cylinder u was ~0 on the current's axis and it broke at the
//     two stagnation points; the flow's pass brings that back by rule). The front feeds the lit layer (× (1 + front·fr)) and unmakes the deep maximum (× (1 − 0.7·fr)).
//   the pulse (uFogB.z, far.js bloomTick): the gold's crop × (1 + storm·pulse), pulse the rain of the past four days through a kernel that
//     rises over a day and decays over three (weatherAt; the shower is the storm's proxy — the wind that mixed the nutricline up came with
//     it), less the pulse a shower most days keeps (calm — the trades' climatology is not a storm). The bloom of §7: gold on the flank days after a storm, olive to brown at its peak.
//   the vertical (bloomC): green 1 to 45 m fading out by 85 (the mixed layer to the thermocline at 64), gold to 60 fading by 110 (it sinks),
//     red a Gaussian at 95 ± 35 — the deep chlorophyll maximum on the nutricline, gone by the 1% light level (~165 in clear water: TAXA's
//     deep rind stops there, so the flora and the water share one floor). The mixed layer's depth by season is pass 3.
//   the colour (bloomTint): a kind's crop at the point's depth saturates twice, w1 = C/(C+k1) for the kind's tint (pigment absorbs blue and
//     red and leaves green; the reds keep blue and red and leave a dimmer plum) and w2 = C/(C+k2) for the heavy stage (olive, brown) — each
//     a multiplier on the column's colour so depth's darkening stands. Every number is a start, to be tuned after a look (the person, 22 Sep:
//     "go with what is ecologically plausible … then see if it looks good").
// The maps hold the lit layer's two crops on a log scale (plankEnc: cmin → 0, cmax → 1) in the floor map's blue and alpha and X as (X−1)/5 in
// the water map's alpha (far.js wmFill/wmBlur, beside the colour and the floor: the fragment shaders were at WebGL's 16 texture units, so
// a third map could not be bound — seen, 22 Sep: every tinted material failed to compile and the world was the veil alone). The red is not
// stored: it is the lit crop's under the mixed layer, derived in bloomC from the two crops and the floor's depth, the floor map's red, the
// same way in the JS and the GLSL below, generated from these tables so the shader and bloomC cannot drift. plankAt(x,y,z) is the field
// exactly (from sample), for the snow (pass 2) and the tests.
const PLK={c0:0.035,cexp:2.1,shallow:1.5,lee:1.5,red:0.5,xc:2.1,xs:0.3,front:1.2,storm:4.0,calm:0.15,k1:1.5,k2:6.0,cmin:0.03,cmax:20}; // mg/m³ and log10 units; front, storm, shallow, lee are multipliers (+1); calm: the pulse the trades' own showers keep (a shower most days), below which the gold is not fed
const PIGK=[{m1:[1.05,1.06,0.62],m2:[1.15,0.92,0.70]},{m1:[1.35,1.06,0.58],m2:[1.20,0.88,0.60]},{m1:[0.90,0.70,0.83],m2:[1,1,1]}]; // green, gold, red: the tint at saturation, and the heavy stage
const PLK_ENC=Math.log2(PLK.cmax/PLK.cmin); // the log scale's span
function plankEnc(C){return clamp(Math.log2(Math.max(C,PLK.cmin)/PLK.cmin)/PLK_ENC,0,1);}
const _plkV=new THREE.Vector3();
// the column at a place: out = [green, gold (mg/m³, the lit layer's standing stock), X]; s = sample(x,z)
function plank(x,z,s,out){const f=s.f,h=s.h,o=out||[0,0,0];
  const nutP=clamp(f[FI.nut]-0.5*f[FI.heat],0,1),sh=smooth(-60,-8,h);
  const C=PLK.c0*Math.pow(10,PLK.cexp*nutP)*(1+PLK.shallow*sh*(1+0.6*f[FI.shel]))*(1+PLK.lee*leeW(x,z));
  const stir=clamp(0.9*f[FI.flow]+0.3*f[FI.expo],0,1),gold=stir*(1-0.5*sh);
  o[0]=C*(1-gold);o[1]=C*gold;
  tidalAt(x,z,_plkV);const u=Math.max(Math.sqrt(_plkV.x*_plkV.x+_plkV.z*_plkV.z),0.05);o[2]=h>-2?6:clamp(Math.log10(Math.max(-h,1)/(u*u*u)),1,6);
  return o;}
// the maps' texel for a place (0..1 ×3: the two crops encoded, X), as wmFill writes it
function plankTexel(x,z,s,out){const o=plank(x,z,s,out);o[0]=plankEnc(o[0]);o[1]=plankEnc(o[1]);o[2]=(o[2]-1)/5;return o;}
// the clock's part, shared by the shader (uFogB) and the JS: x = xc + 3·log10(amp/spring), y = 1/xs, z = storm·pulse, w = the season (v11.83:
// seasonAt — the mixed layer 64 m × (1 + 0.3·s), the green's floor and the gold's scaled with it, the deep maximum at its base + 31 and
// narrower in the still half; the gold × (1 + 0.35·s), the green × (1 + 0.15·s), the red × (1 − 0.3·s): the windy half high and shallow, the
// still half low at the surface with a sharp deep maximum — §6's table)
const FOG_B=new Float32Array([PLK.xc,1/PLK.xs,0,0]);
// the crops at a depth d (from the tide) over a floor fd deep, from a texel b (0..1 ×3, bilinear), by the clock: out = [green, gold, red] mg/m³.
// The red: the lit crop's share under the mixed layer — where the floor is deep enough to hold a maximum and the column is not stirred
// (the stirred share read back off the gold's share of the lit crop, the shallow term undone)
function bloomC(b,fd,d,out){const o=out||[0,0,0],X=b[2]*5+1,fx=(X-FOG_B[0])*FOG_B[1],fr=Math.exp(-fx*fx),lit=1+PLK.front*fr,s=FOG_B[3],ml=64*(1+0.3*s);
  const Cg=PLK.cmin*Math.pow(2,b[0]*PLK_ENC),Cf=PLK.cmin*Math.pow(2,b[1]*PLK_ENC),sh=smooth(60,8,fd),stir=clamp(Cf/(Cg+Cf)/(1-0.5*sh),0,1);
  o[0]=Cg*lit*(1+0.15*s)*(1-smooth(0.7*ml,1.33*ml,d));o[1]=Cf*lit*(1+FOG_B[2])*(1+0.35*s)*(1-smooth(0.94*ml,1.72*ml,d));
  const r=(d-ml-31)/(35*(1+0.2*s));o[2]=(Cg+Cf)*PLK.red*(1-0.3*s)*smooth(60,140,fd)*(1-0.6*stir)*(1-0.7*fr)*Math.exp(-r*r);return o;}
// the column's colour c tinted by the crops C (bloomC's), in place
function bloomTint(c,C){for(let k=0;k<3;k++){const P=PIGK[k],w1=C[k]/(C[k]+PLK.k1),w2=C[k]/(C[k]+PLK.k2);for(let i=0;i<3;i++)c[i]*=lerp(1,P.m1[i],w1)*lerp(1,P.m2[i],w2);}return c;}
const _plkT=[0,0,0];
// the lit layer's standing stock at a place (green + gold, mg/m³, before the clock): the swarms' capacity reads it (ecology.js ecoCap, v11.84)
function cropAt(x,z,s){const c=plank(x,z,s,_plkT);return c[0]+c[1];}
// the field at a point in the world, exactly (the snow and the tests): out = [green, gold, red] mg/m³ at that depth, now
function plankAt(x,y,z,out){const s=sample(x,z);return bloomC(plankTexel(x,z,s,_plkT),-s.h,TIDE-y,out);}
// ---------- the flashers (v11.160, PLANKTON.md §8, POLISH 15) ----------
// The light in the water: single-celled drifters that flash blue-green when the water round them is sheared — Earth's dinoflagellates, a ship's
// wake, a dolphin drawn in light. The burglar alarm: the flash makes whatever is eating the drifter visible to whatever eats that, so it fires only on
// a mechanical disturbance and costs nothing while nothing moves; at 28% oxygen the reaction is cheap. None of the field's three kinds is them: the
// person (16 Nov 2026) took my suggestion, a grazer of the gold, Noctiluca's trade on Earth — it eats the opportunist's bloom and peaks a few days
// after it. So the flashers' stock is a share of the lit crop at a point (they eat both kinds, so island water sparkles faintly and the gyre almost
// not at all) with the gold's part fed not by the gold's own storm pulse but by a later one: the rain of the past fifteen days through a kernel
// (τ/T)^n·e^{n(1−τ/T)} that peaks T after it (far.js bloomTick, FLASH_P) — the bright nights come four days after a stormy spell, on the flanks the
// storm fed. They float: the stock is the surface's, gone by the mixed layer's base. What it draws is fx.js's (the sparks); this is only the stock.
const FLASH={share:1.0,half:5.0,T:120,n:3,span:360}; // share: the stock as a share of the lit crop (mg/m³ of pigment, the cells' stand-in); half: the stock at half the full brightness (flashK); the lagged pulse's kernel: its peak T hours after the rain (4 days), its power n, sampled every step hours over span (15 days)
const FLASH_P=new Float32Array([0]); // the lagged storm's pulse now (far.js bloomTick: storm·max(0, the lagged rain − calm), as FOG_B[2] is the gold's own)
const _flC=[0,0,0];
// the stock at depth d (from the tide) over a floor fd deep, from a texel b (as bloomC): the green and the gold here by the clock, the gold's own pulse
// undone and the lagged one put in, times the surface layer (full to a fifth of the mixed layer, gone by nine tenths of it)
function flashC(b,fd,d){bloomC(b,fd,d,_flC);const ml=64*(1+0.3*FOG_B[3]);return FLASH.share*(_flC[0]+_flC[1]/(1+FOG_B[2])*(1+FLASH_P[0]))*(1-smooth(0.2*ml,0.9*ml,d));}
// how much of the full light a stock gives (0..1): a gyre ~0.03, island water ~0.1, a fed flank ~0.5, a flank days after a storm ~0.8
function flashK(F){return F>0?F/(F+FLASH.half):0;}
// the stock at a point in the world, exactly (the tests)
function flashAt(x,y,z){const s=sample(x,z);return flashC(plankTexel(x,z,s,_plkT),-s.h,TIDE-y);}
// ---------- milky seas (v11.161, PLANKTON §8; the person, 16 Nov 2026: "I also love the idea of milky seas") ----------
// Earth's milky seas: the surface layer glowing a steady pale blue-white over thousands of km² for nights on end — luminous bacteria (Vibrio
// harveyi on Earth) grown on a dying algal bloom, glowing all the time (a bacterium's light is on once its neighbours are dense: quorum
// sensing), not on a stir. A few are seen a decade on Earth. Here: the gold's bloom dies a week after the storm that fed it, so the trigger is the
// same rain through a kernel peaking MILKY.T later (far.js bloomTick, MILKY_P: storm → the gold a day later → the flashers in four → the milky sea in
// seven), with a high threshold — v11.374: ~1 spell a year, of 2 to 17 game days (3% of the time, test/glow.js); to v11.373 the pulse was read off showers sampled 8 h apart, and
// blinked — drowned by a full moon to a tenth (`moon`), and only over water whose gold is rich (the floor map's gold crop: the fed flanks). The water itself glows: scene.js fogVeil adds MILKY.col × the
// strength in the top MILKY.top metres (uSkF.w: E × MILKY_P × the night), so the far water under it is light and everything in it a silhouette;
// the far sea by the gold at each point as the surface takes it (horizon.js, v11.289). Gated by the dark only because by day nothing would see it.
const MILKY={T:200,n:4,span:480,on:[0.31,0.35],moon:0.9,top:[10,25],gold:[0.15,0.6],col:[0.62,0.80,0.88],E:0.12,under:1.5}; // v11.369, under: the light the cloud bases over it send back (atmosphere.js), so a base over nothing but milk shows about half as bright as the sea does // the kernel's peak (h), power and span; the pulse's ramp (rain × e: 0.23 a mean night, 0.34 the 98th percentile); the glowing layer's depth (m: full to, gone by); the gold crop (mg/m³) it needs; its colour and strength
const MILKY_P=new Float32Array([0,0]); // the strength now (0..1, far.js bloomTick) and the pulse it came from
const _v3=v=>'vec3('+v.map(n=>n.toFixed(3)).join(',')+')';
const BLOOM_GLSL='vec3 bloomC(vec3 b,float fd,float d){float fx=(b.z*5.0+1.0-uFogB.x)*uFogB.y;float fr=exp(-fx*fx);float lit=1.0+'+PLK.front.toFixed(2)+'*fr;float s=uFogB.w;float ml=64.0*(1.0+0.3*s);float r=(d-ml-31.0)/(35.0*(1.0+0.2*s));'+
  'vec2 C='+PLK.cmin.toFixed(3)+'*exp2(b.xy*'+PLK_ENC.toFixed(4)+');float sh=1.0-smoothstep(8.0,60.0,fd);float stir=clamp(C.y/(C.x+C.y)/(1.0-0.5*sh),0.0,1.0);'+
  'return vec3(C.x*lit*(1.0+0.15*s)*(1.0-smoothstep(0.7*ml,1.33*ml,d)),C.y*lit*(1.0+uFogB.z)*(1.0+0.35*s)*(1.0-smoothstep(0.94*ml,1.72*ml,d)),(C.x+C.y)*'+PLK.red.toFixed(2)+'*(1.0-0.3*s)*smoothstep(60.0,140.0,fd)*(1.0-0.6*stir)*(1.0-0.7*fr)*exp(-r*r));}\n'+
  'vec3 bloomTint(vec3 c,vec3 C){vec3 w1=C/(C+'+PLK.k1.toFixed(2)+'),w2=C/(C+'+PLK.k2.toFixed(2)+');'+
  PIGK.map((P,k)=>{const s='w1.'+'rgb'[k],t='w2.'+'rgb'[k];return 'c*=mix(vec3(1.0),'+_v3(P.m1)+','+s+')'+(P.m2.every(v=>v===1)?'':'*mix(vec3(1.0),'+_v3(P.m2)+','+t+')')+';';}).join('')+'return c;}\n'; // the same curves as bloomC and bloomTint above, from the same tables
// The water. One density everywhere (there is no per-biome fog: WATER is a colour that belongs to the place, not a veil you
// walk into). Transmittance with distance d is share*exp(-(dens*d)^2) + (1-share)*exp(-far*d): the near haze as it always was
// (share 1 is exactly the pre-v8 fog) plus a slow extinction that leaves a ghost of things far off, so the far layer reads
// as hazy terrain instead of ending at 300 units. Contrast (dens 0.0068, share 0.88, far 0.0015): 66% at 100 units, 22% at
// 200, 8.8% at 300, 6.6% at 400, 4.9% at 600, 3.6% at 800, 2.7% at 1000, 1.3% at 1500 — the near field is the old game's,
// the tail is a 12% ghost that is gone by ~1000. To see further: lower far. Closer to the old cut-off: share toward 1.
// `shareS` is the share for small things (flora, small creatures, impostors: MAT, MATFAR and the sway materials; big things
// — terrain, structures, landmarks, glow, the surface, big creatures — use `share`); it is equal to `share` by default and
// exists as a knob (v8.2 shipped 0.82/0.90 and the person could see the ground and the objects fogging differently).
// The veil's colour is the water's, read from the world map (WATER by floor biome, canopy weight in alpha): 1-placeMix of it at
// the camera and placeMix of it `reach` units along the ray (or at the fragment if nearer) — the light scattered into the eye
// comes from the water near it, so the void beyond the rim and a silty biome far off never paint the distance. Daylight is read
// at the same bounded point (dlAt 1 = there, 0 = at the camera), so the veil is darker looking down into the deep and lighter
// looking up; `sun` brightens it toward the sun (pow 6 of the cosine, scaled by daylight); `bright` scales the whole veil;
// `ground` is the upwelling ambient (hemisphere ground colour) as a fraction of the veil colour (the sky side is 1.8), so
// undersides and down-tilted faces are lit water-dark rather than black — 1.2 makes the light field top:side:bottom
// 1.8:1.5:1.2, a diffuse underwater light with the sun as a 2-3:1 key on top; at 0.8 the flanks of the big rocks read as
// black polygons the fog could not soften (v8.3 screenshots). Every number is live-tunable from the readout (main.js, `FOG_TUNE`).
const SEA_FOG={dens:0.0068,share:0.88,shareS:0.88,far:0.0015,dlAt:1.0,placeMix:0.4,reach:260,bright:1.0,sun:0.8,ground:1.2,cau:0.8,shd:0.55}; // cau, shd (v11.13): the caustics' and the bodies' shadows' strength (scene.js LIGHT_K; the readout's t-y and u-i)
// Colour lost by channel (v11.164, the person's ask of 17 Nov 2026 after the water research: "1 for the per channel color"). The veil above is one
// curve for all three channels: a red thing and a blue thing fade at the same rate, only toward a blue veil. Water takes red first: its absorption is
// ~0.22–0.34 /m in the red (600–650 nm), ~0.06 in the green (550), ~0.01 in the blue (450) (Pope & Fry 1997, pure water; the open sea's Kd is close
// to it in the red and a little over it in the blue), so a red animal is brown at 5 m and black at 15 while a yellow one still reads — the reason the
// deep's animals are red. Subnautica's water carries the same as a per-biome absorption vector (R 100 : G 18 : B 3.5). `k` is the extra loss of each
// channel over the blue's, per metre, taken on both paths the light runs in water: down from the surface to the lit point (`down`, × `slant`, the
// mean slope of the light in water — the refracted sun and the sky's diffuse, ~1/0.85) and from the point to the eye (`view`). The blue keeps the
// veil's curve exactly, so the distances the fog was tuned to stand; what is new is the hue: red and orange go first, then green, the blue last.
// Seen from the air the water's part of the ray is the refracted one, through the point's own depth (never more than 1.5× it): the shallows keep
// their sand. On the effects list as `per-channel colour`, its strength a slider (`specK`, 0–12; v11.164.1). The light of a point light (the own light, a vent,
// a lure) is not filtered on its way to the thing it lights — it is near — only on the way back to the eye.
// The numbers (v11.164.1). v11.164 took water's own rates, halved (k 0.10/0.008 on both paths from the surface down): seen headless it was the approved
// teal turned cyan, and the person on the preview (17 Nov 2026): "everything looks incredibly.... blue … going back to main made the game more visually
// appealing but also, I did enjoy some of the color changes." Two causes, both fixed: (1) the light down was counted from the surface, so everything near the
// eye was as red-starved as the floor — now from the eye's own depth (`adapt` 1: the eye's adaptation to the light where it is, as the night eye adapts to
// the dark; updateFogCamera puts the camera's depth in uSpec.z): what is at your depth keeps its colour, what is below you loses it; (2) the rates were
// real water's on a sea whose light is stretched ~10–30× deeper (the daylight keeps 87% at 55 m) — now on the game's own scale: `down` and `view` scale `k`
// per path, the red 0.0058/m down (×slant) and 0.008/m to the eye at strength 1. Grey sand shows a fifth of its red gone as cyan, so the gentle end is
// where it reads as depth and not a filter (seen: 0.03/m to the eye was already cyan over the forest's 20–40 m). The slider (`specK`, 0–12) runs from that
// to about v11.164's strength at 12, for the person to find the point.
const SPECTRAL={k:[0.10,0.004],view:0.08,down:0.05,slant:1.15,adapt:1.0}; // k: the red's and the green's (the blue's is 0 by definition: the veil's curve), × down on the sun's way down (× slant) and × view on the way to the eye
// The clear air (v11.185): Rayleigh's extinction at the water by channel (/m, red, green, blue: 650, 550, 440 nm, ∝ λ^-4.05), falling with the air's
// scale height (8 km) — ~330 km of sight in green alone, and on long paths above the haze the blue taken four times faster than the red: far ridges blue,
// far sunlit cloud a touch warm (scene.js fogAir, a transmittance by channel). It replaces the radial fog: v11.64–184 `dens` 0.0009, `share` 0.35, `far`
// 3e-5, a Gaussian near term (35% of the contrast by 2 km, at any height) over clear air; to v11.63 0.0024 / 0.6 / 0.0018, "a hazy coast" of ~1 km, the
// person's approved look of the day (WATER.md P6) — the numbers to go back to, with the 70 m layer (HAZE, above).
const AIR={fog:[0.72,0.80,0.86],ray:[0.63e-5,1.24e-5,2.8e-5],zenith:[0.34,0.55,0.78],hemiSky:0xc4dcea,hemiGround:0x6e6a58}; // the noon sky (the approved v6 look); v11 reads it as the day keyframe of SKYC
// The sky by the sun's height (v11, atmosphere.js updateSky): keyframes on sin(altitude) — night, deep twilight, the sun on the
// horizon, day — for the zenith, the horizon haze (which is the air fog's colour: the sea's far edge merges into it), the glow
// round the sun's azimuth near the horizon, and the sunlight itself. The star is a late G / early K at ~5300 K (PLANET): its
// light is a warm white at noon, and the Rayleigh sky is a touch less saturated than Earth's; low, it goes amber-orange
// quickly. Moonlight (MOONC) is drawn blue-grey — the eye's night vision, the convention every night scene uses, not a
// property of the moon — at MOONL of noon's light when full and high (a moon nine times the Moon's area: bright nights).
// Overcast pulls the sky toward grey (GREYC) by the cover, and a shower darkens it further.
const SKYC=[ // [sinAlt, zenith, horizon, glow, sunlight]
  [-0.30,[0.012,0.016,0.035],[0.030,0.036,0.058],[0,0,0],[0,0,0]],
  [-0.12,[0.045,0.062,0.135],[0.118,0.128,0.180],[0.62,0.30,0.08],[0,0,0]],
  [-0.03,[0.140,0.205,0.400],[0.410,0.400,0.435],[1.00,0.61,0.15],[1.0,0.40,0.16]],
  [0.06,[0.240,0.400,0.660],[0.680,0.645,0.640],[1.00,0.68,0.27],[1.0,0.74,0.38]], // v11.509 (the colour audit): the light of a sun 3.4° up was (1.0, 0.62, 0.32): the road on the sea hue 56 at 3° and 62 at 10°, where clear air under this star gives 72 and 83
  [0.35,AIR.zenith,AIR.fog,[0.30,0.24,0.14],[1.0,0.94,0.84]]];
// v11.374 (STUDY-LIGHT.md, beside photographs from the sea, 500 m and an airliner; the person, 22 Dec 2026): the dusk's horizon had green its lowest channel all round the sky, a
// purple; the pink is the twilight band's alone now (scene.js TWI), and the sun's side is SKY_GLOW's.
// The light after sunset (TWIL): to v11.373 the world's light was all dayK, which is nothing from 6.9° under, while the dome's colours go on to 17°: on a moonless evening it fell to a
// fifth in 46 s, then stopped, a black sea under a bright sky. `k` of noon's light, from the sky (the zenith's colour), falling as the power `p` of the way from sin `lo` to `hi`; it comes
// in as the daylight goes (under `day` of it), so the sunset is as it was. KEY: the one directional light is the sun's or the moon's, whichever gives more, and where they are near
// equal (their difference under `ease` of their sum) it fades out and in again, `fill` of what it gives up going to the sky's light: to v11.373 it swung across the sky in one frame.
const TWIL={k:0.12,lo:-0.30,hi:-0.05,p:2,day:0.22},KEY={ease:0.3,fill:0.4};
function twilAt(s,day){const u=clamp((s-TWIL.lo)/(TWIL.hi-TWIL.lo),0,1);return TWIL.k*Math.pow(u,TWIL.p)*Math.max(0,1-day/TWIL.day);}
function keyEase(a,b){return smooth(0,KEY.ease,Math.abs(a-b)/(a+b+1e-6));}
const MOONC=[0.72,0.80,0.96],MOONL=0.28,GREYC=[0.52,0.55,0.59],STARL=0.035;
// The air's light and the highlights (v11.175, WATER.md Part 5 item 7 and F; the person, 17 Nov 2026: "Above: yes please"). Above the water the frame was pale:
// the fill (the hemisphere's 0.85 × the pale AIR.hemiSky) gave shade two thirds of the sunlit side's light in a near-white, so shade was grey and the scene flat,
// and with no tone curve a sunlit face near you (about 1.9 on flat ground at noon) was cut channel by channel — the strand's yellow sand a cream. Shipped games with
// an above and a below keep their highlights coloured with a filmic curve and light the above warm against blue shade. ABOVE, with `warm sun` on: `fill` the
// hemisphere's strength in the air, `sky` its colour (the zenith's blue, lighter), `key` the sun's strength (its colour stays the star's, SKYC); TONE, with `soft
// highlights` on: past `T` the colour is scaled down by its largest channel onto a curve that nears 1 and never reaches it, so the hue is kept (scene.js toneC,
// at the end of the fog chunk and the horizon pass — the dome is left as it was, its clouds and sun their own). Under the water almost nothing reaches T.
const ABOVE={fill:0.55,sky:[0.60,0.76,0.95],key:1.6,shade:{p:1.1,lo:-0.035,hi:0.07}},TONE={T:0.7}; // shade (v11.509): at a low sun the fill falls only as far as the sky does, not as the sun does: by how much of the clear sky's light is left, to the power −p (the fill is that light to the power 0.85, so at 0.85 a shade keeps noon's; by what is over that it has more of it the lower the sun, a quarter at 5°, as an eye or a camera opens up toward evening: so the wall in the picture the person chose); from hi down to lo of the sun's height (its sine) it goes out again, so dusk and night are as they were, and over sin 0.4 the sky is whole and it is 1 (updateAtmosphere)
// Golden water (v11.176; the person, 18 Nov 2026, after v11.172–175: "I wanted to know if sunset colors could penetrate or somehow affect the color underwater"
// — "build both"). Two of the places a low sun's warm light really does reach under the water, the bulk staying the sky's blue (v11.172):
// - the beam's share under a low sun (atmosphere.js SUN_W[3]) by what the surface lets through, Fresnel's for unpolarised light into water (fresnelT, n 1.333:
//   20% at 2° of sun, 42% at 5°, 65% at 10°, 79% at 15°) in place of a smoothstep that let 0% through at 2°, 12% at 5° — the golden hour's shafts, caustics and
//   warm-lit shallows were cut at the very angles they are warmest. The veil's own tint (tintV) keeps the old gate: the scattered light round you stays the sky's.
// - the glow toward the luminary in the veil (scene.js fogVeil, the uFogS term) in the beam's colour near the surface: light scattered forward along a low sun's
//   beam is the sun's colour less what the water has taken — red first, gone over a few metres. (Tried round the *refracted* luminary, 42° up at sunset, where
//   the single-scatter lobe is: seen, it moved the glow onto the surface a few metres overhead, where the veil is a per cent of the picture, and took it off the
//   level water toward the sun's azimuth, which went darker and no warmer. Kept on the luminary's own direction — the multiply-scattered glow on the sun's side.) Its colour moves from the water's toward the sun's colour at the
//   water's luminance by `k` × exp(−depth/`d`) × how far the sun's colour is from noon's (1 − its blue relative to noon's), at most all of it: nothing at noon, whose look stays as it
//   was; at golden hour and sunset, looking toward the sun just under the surface, a gold-green haze (amber less its red). `golden water` on the effects list (both).
const GOLD={d:8,k:2.5,n:1.333};
function fresnelT(s){if(!(s>0))return 0;const n=GOLD.n,ci=s,si=Math.sqrt(Math.max(0,1-s*s)),st=si/n,ct=Math.sqrt(Math.max(0,1-st*st)),rs=(ci-n*ct)/(ci+n*ct),rp=(ct-n*ci)/(ct+n*ci);return (1-0.5*(rs*rs+rp*rp))/FRESNEL_0;} // the share of a beam at sin(altitude) s that the surface lets into the water, relative to the sun overhead's (so noon's light is as it was)
const FRESNEL_0=1-Math.pow((GOLD.n-1)/(GOLD.n+1),2);
const DUSK={lum:[0.25,0.62,0.13],clamp:[0.6,1.5]}; // v11.172 (atmosphere.js updateSky, tintS): the sky's colour relative to noon's at this luminance 1 — the eye's weights, as EYE_GLSL's — each channel held within clamp
// The eye (v11.159; an animal's since v11.162 — atmosphere.js eyeK, eyeStep, scene.js EYE_GLSL). The person (16 Nov 2026), on ×2.4: "nighttime is so dark you
// can't see anything as the finback … I wanted true dark because that's believable, but only if it meant that your eyes can adjust … animals in darkness like
// that every day evolve to handle it" — and "look into what an actual fish on earth tends to be able to see at night". What Earth's say: brown and brook
// trout forage down to ~0.005 lux (between starlight and a quarter moon); the nocturnal reef fish (squirrelfish) see with a deep-sea fish's banked rod
// retina; a cat needs a sixth of the light we do; and a fish's retina rebuilds itself for the night (rods out, cones in, the pigment drawn back) over an
// hour or so at dusk. So a night-adapted animal sees a moonless night about as we see moonlight — enough to swim and hunt by, its colour mostly gone —
// and a moonlit night about as we see dusk. Here, as display gains on the game's compressed light: eye = clamp((ref/L)^k, 1, max) — 1 by day, ~1.45 at
// sunset and at a full moon, ~1.9 at a quarter, ~3.1 on a moonless night (the forest at 15 m: means ~56, ~46, ~50 of 255 against noon's 153 and
// v11.159's 39, 24, 36); it opens over open s (a game hour, the retina's own) and closes over close s; and as it opens the colour drains toward a
// blue-grey (desat at the moonless night's gain): rods see no colour, which is what keeps a night you can see by a night.
const NIGHT_EYE={ref:0.6,k:0.4,max:4,open:80,close:5,desat:0.6}; // ref: the sky's light at or over which the eye is at 1; k: how much of a fall it makes up; max: the cap; open, close: its time constants (s, real); desat: the colour drained at a moonless night's gain // moonlight's colour and its strength at full; the overcast sky; a moonless night's floor (starlight, airglow)
// ---------- the wood (v11.180, TAXA "The wood"; DESIGN "The wood") ----------
// The person (18 Nov 2026): a canopy over the big islands' land, read from far off as part of the island, at next to no cost — "a loose
// silhouette" for now, density and canopy to explore later. The rain decides where it stands, and the trades decide the rain (PLANET; Hawai'i
// and every high island in a trade belt is the proof): the windward flank wet from the coast and wetter with height, most where the air is
// lifted through the cloud band (CLOUD_H, 650, to the inversion at CLOUD_H + CLOUD_T, ~1,550), dry above the inversion; the lee in the rain
// shadow, dry at the coast with a band of afternoon cloud on its middle slopes (Kona's). Woodland where the rain is short, open in patches (the
// stands' noise), never a closed canopy: to v11.292 because "in 28% oxygen the dry side burns easily and often", a holdover — oxygen is 21%
// (TETHYS) and fire is rare on an oceanic island, so the lee is Earth's dry forest, which comes with its own species (LAND.md, the dry lee). Then what keeps a tree off a wet
// place: the salt spray (the strand's scrub and tussock own it, farther in on the windward coast), a cliff, ground too young for soil (the age's
// development, AGE_D: v11.294; to v11.293 `young` over 0.12–0.4), the vents' heat — and nothing on ours, within its core: the remnant TAXA's stage 6 describes, its look v11.86's. The rain index is the share of a forest's rain, by eye against Earth's islands' maps;
// woodAt returns the cover 0..1 and writes, if asked, [cover, the canopy's height × cover with the crowns' relief (m), the crowns' light
// 0.82–1.18, the canopy's colour packed as three bytes (v11.293: the zones, WOOD_Z; to v11.292 the dry share 0..1)] at o[k], and
// the crown's colour unpacked in _wd.c for the trees (chunks.js woodPick). Read by the terrain at every tier (chunks.js terrainColor: the floor's colour and the shell, scene.js
// woodGLSL) and by the near trees' placement (FLORA `wood`). Not by sample(): the ground is the ground, the wood stands on it.
// v11.477: how deep the valley is that a spot lies in, m, off its relief, with no field of its own: the smooth surface the relief is told from (islandH hSmooth) goes down with all a slide or the wear took but only 0.35 of a valley's cut, so on land the rest of the cut is
// the relief under 0.5, 1/REL.m of it a metre. To here it stopped at 0, a cut of 31 m; everything else that reads it asks for a crest or a gully and is full by 0. Under REL.on m it is any hollow, and counts for none; whole by the second
const REL={m:40,cut:0.65,on:[31,60],deep:40},relCut=f=>{const v=f[FI.rel];if(v>=0)return 0;const c=(0.5-v)*REL.m/REL.cut;return c*smooth(REL.on[0],REL.on[1],c);};
const WOOD={base:0.42,oro:0.58,lift:350,lee:0.2,inv:0.35,r:[0.4,0.64],H:22,rough:0.3,spray:[4,10,28],slope:[2.4,1.3],heat:[0.25,0.08]}; // the rain index on any land (the trade showers); the windward flank's lift to the inversion and the height over which it comes in (m: the rain a slope lifts is the slope's — no field says how high the island behind a coast is, so a high island's windward coast is woodland and its forest begins ~100 m up, and a low island's coast stays dry, as Earth's low islands in the trades are); the lee's middle band; the drop above the inversion; the index over which the cover goes from none to closed; the canopy's height (m) in the wet; the crowns' relief (a share); the spray's reach (m: 4, and 10 + 28 on the windward face); the slope (gradient) over which a face is bare; the heat over which none grows (to v11.293 `young` too: the ground's age since, AGE_D)
// The colours (test/leaf.js, the person's question of 18 Nov 2026: the colour from the star). A pigment pair sits where the light at the ground
// changes fastest; the red pair at 677 nm under this star and Tethys's air against 678 under the Sun and Earth's — pinned by the falling edge into
// O₂'s B band and water's 720, which are the air's and not the star's — and the blue is the greens' own, set in the sea (TAXA; Earth's land plants
// kept the green algae's chlorophylls). So the leaf is Earth's green: an olive green, hue ~83°, under the game's white light (the star's warmth
// is its sun, ABOVE). The canopy is that many leaves deep with the shade between crowns: darker and a touch more saturated.
const WOOD_C={col:[0.254,0.314,0.156],dry:[0.30,0.31,0.18],leaf:[0.325,0.398,0.207],floor:[0.17,0.17,0.10],grass:[0.33,0.37,0.20],hay:[0.46,0.42,0.27],grassK:0.55,floorK:0.8}; // the canopy from far off (test/leaf.js, many leaves deep, 60% sunlit); a drier canopy (more carotenoid sunscreen, thicker leaves: paler and yellower — Earth's dry forests read olive-grey); one leaf (the near trees' plates); the floor under a canopy (litter and the seedlings of the shade); the open ground's turf where it rains (the tussock and the scrub as the eye sums them past their draw distance) and where it is dry; how much of the open ground the turf covers and how much of the floor the litter (the trunks' colours: flora.js WOOD_BARK)
// The zones' colours (v11.293, LAND.md "The zones' colours"; the person, 7 Dec 2026: the zones first). The roof and the trees take the colour the eye
// will sum from each zone's flora once its lines are built, as WOOD_C.grass is the tussock's and the scrub's: three of Earth's mechanisms over the wet
// forest's leaf. Dry (the dry share, as before): thicker leaves with more carotenoid, paler and yellower (WOOD_C.dry, the canopy's; dryL the crown's).
// Cloud (the windward flank from the cloud base to the inversion, CLOUD_H … CLOUD_H + CLOUD_T): smaller, thicker, darker leaves (leafK) on branches
// coated in mats (moss, mossK of the crown) — a cloud forest is a moss forest. Hairs (above the inversion, and on young ground at hairYK of it): a felt
// of hairs where water or nitrogen is short in strong light reflects and greys the leaf (Earth's proof: Hawai'i's dominant tree, woolly-leaved high up
// and on young flows) — the crown toward a grey hairL times its own luminance by hairK. The canopy is the crown times can (the many leaves' depth and
// shade, test/leaf.js: WOOD_C.col over WOOD_C.leaf). The moss's colour is an estimate (bryophytes against a leaf: yellower, a little darker, little blue).
const WOOD_Z={cloud:[150,100,150],leafK:0.9,moss:[0.29,0.33,0.14],mossK:0.3,hair:[50,450],hairY:[3.6,2.6],hairYK:0.5,hairK:0.4,hairL:1.2,can:WOOD_C.col.map((v,i)=>v/WOOD_C.leaf[i]),dryL:WOOD_C.dry.map((v,i)=>v*WOOD_C.leaf[i]/WOOD_C.col[i])}; // cloud: the band's soft edges (m: about the base, under and over the inversion); leafK, moss, mossK: the cloud forest's crown; hair: its band over the inversion (m), hairY: on the young ground (the development, AGE_D: v11.294; to v11.293 `young` 0.04–0.2), hairYK its share there; hairK, hairL: the grey's weight and brightness; can, dryL: derived
// The age sequence (v11.294, LAND.md "The ground's age"). The development is what has grown on the ground: the age (FI.age) a slope lets stand — its
// own slips keep a face's soil young, from slip[0] on the flat to slip[1] on a 45° face — plus the rain's term (rain over the rain index rainR: a
// closed forest on a 300-year flow under 4 m of rain, a 3,000-year flow sparse at 0.5 m; Hawai'i, Atkinson 1970, Kitayama et al. 1995; the lee's
// dry forest most of its cover by ~10 kyr, as Kona's on Hualālai's few-kyr flows: with rainR[0] at 0.25 the lee's coast, at 0.42, kept a seventh of its dry cover on 5 kyr ground). Over it:
// the turf of the open ground (brakes, ferns, the tussock: turf), the wood's cover (pioneers to a closed forest: wood), its height (hLo of WOOD.H
// at hUp[0] to all of it at hUp[1], 10–150 kyr where it rains: the tallest forest on middle-aged ground) and its decline where the soil is
// leached of phosphorus (old: to 1 − oldK, small hard leaves); bogs where it is old, flat and wet (bog, bogS the slope, bogR the rain), open
// (bogK of the cover). Earth's numbers: Vitousek 2004, Chadwick et al. 1999 (Hawai'i's chronosequence).
const AGE_D={slip:[6.5,3.5],slipS:[0.05,1],rain:[-1.3,1],rainR:[0.15,0.9],turf:[2.2,3.2],wood:[2.6,3.6],hLo:0.35,hUp:[3,4.6],old:[6.3,7.5],oldK:0.45,bog:[6.6,7.2],bogS:[0.15,0.05],bogR:[0.7,0.85],bogK:0.7};
// The ground's colours by it (chunks.js terrainColor): fresh lava (black: glassy pahoehoe and a'a, all of it to fresh[1] of development, none
// from fresh[0]); no soil under soil[1] (the bare rock, not the strand's tan, from soil[0] down); the crusts (the mats line, LAND.md; crust its
// window, crustK its weight) by the rain index: a dry flow's brown patina (rain under crustR[0]), the whitish lichen-like crust of a wet one's first
// decades (Hawai'i's young flows go grey under Stereocaulon), olive moss where it pours (over crustR[1]); red clay where the soil is old and leached
// (old); a bog's bronze mats (bog, bogK). Calibrated on Hawai'i's flows: under 4 m of rain ~10 yr mostly black, ~50 crusts and ferns, ~150 an open
// forest, ~400 a closed one; at 0.5 m ~750 yr still barren.
const AGE_C={lava:[0.085,0.085,0.095],fresh:[2.8,1.6],soil:[3,1.8],patina:[0.32,0.27,0.22],lichen:[0.50,0.51,0.47],moss:[0.27,0.30,0.16],crust:[1.4,2.2,2.8,3.6],crustR:[0.3,0.55,0.85],crustK:0.65,clay:[0.44,0.23,0.14],old:[6,7],bog:[0.37,0.31,0.16],bogK:0.85};
const WOOD_WIND={ridge:[0.55,0.75],back:[0.2,0.5,0.8,1]}; // v11.299 (LAND.md "The understory"), the wind's load (woodAt's _wd.wind, the split ribbon's land key wd): the windward face (ww) × the greater of a ridge (FI.rel over ridge, as WOOD_FORM's) and the spray belt's back (the spray's let-up over back[0..1], gone over back[2..3]: where the salt has eased enough for a plant and not yet for a tree)
const _wd={site:0,r:0,dev:0,bog:0,cl:0,hi:0,dry:0,cov:0,wind:0,c:new Float64Array(3)}; // woodAt's by-products: the site's share without the rain (the open ground's turf, chunks.js terrainColor), the rain index, the development and the bog (v11.294, AGE_D), the cloud band's share and the share over the inversion; the dryness the crown's colour reads and the cover (v11.298: woodForm reads both; dry only where o is asked and there is cover) (v11.296: WOOD_Z's bands, for every land point the ground cover reads, chunks.js landW), the crown's colour (v11.293, WOOD_Z: the trees')
function woodAt(x,z,h,sl,f,o,k){
  let c=0,r=0,g=0.5,n=0.5,ww=0,dv=f[FI.age];_wd.site=0;_wd.r=0;_wd.dev=dv;_wd.bog=0;_wd.cl=0;_wd.hi=0;_wd.dry=0;_wd.wind=0;
  const ccw=CC.on?ccWood(x,z):1; // v11.501: none on the column coast's rim, nor under its wall (columns.js)
  if(h>WOOD.spray[0]){ww=smooth(0.2,0.8,clamp((f[FI.expo]-0.25)/0.75,0,1)); // the windward face: sample()'s expo on land is 0.25 + 0.75 × the record's aspect to the wind
    // v11.477: the lift by the height the flank had before its valley was cut (relCut): the air climbs the flank, not the valley's floor, so a floor cut far into the wet side is as wet as the ridges over it (Waipi'o, Waimanu); the spray, the cloud and the inversion by the ground's own height
    {const W=WOOD_WIND,sp=smooth(WOOD.spray[0],WOOD.spray[1]+WOOD.spray[2]*ww,h);_wd.wind=ww*Math.max(smooth(W.ridge[0],W.ridge[1],f[FI.rel]),smooth(W.back[0],W.back[1],sp)*(1-smooth(W.back[2],W.back[3],sp)));} // v11.299: the wind's load — the windward face's ridges and the spray belt's back (sp: the spray's let-up, 0 at its reach's foot, 1 past it)
    const inv=CLOUD_H+CLOUD_T,D=AGE_D,Z=WOOD_Z;_wd.cl=ww*smooth(CLOUD_H-Z.cloud[0],CLOUD_H+Z.cloud[0],h)*(1-smooth(inv-Z.cloud[1],inv+Z.cloud[2],h));_wd.hi=smooth(inv+Z.hair[0],inv+Z.hair[1],h); // v11.296: the zones' bands wherever there is land, not only under a crown
    r=WOOD.base+WOOD.oro*ww*smooth(0,WOOD.lift,h+relCut(f))*(1-smooth(inv,inv+650,h))+WOOD.lee*(1-ww)*smooth(150,700,h)*(1-smooth(inv-350,inv+250,h))-WOOD.inv*smooth(inv+50,inv+750,h)+0.16*(fbm(x*0.0016+11,z*0.0016+37,2)-0.5)*(1-0.6*ww); // the stands at a kilometre's scale (to v11.292 "the lee's burns": LAND.md)
    _wd.r=r;dv=Math.min(dv,lerp(D.slip[0],D.slip[1],smooth(D.slipS[0],D.slipS[1],sl)))+lerp(D.rain[0],D.rain[1],smooth(D.rainR[0],D.rainR[1],r));_wd.dev=dv; // v11.294: the development (AGE_D); the rain index for every land point above the spray's reach since (to v11.293 only where the site took a tree)
    const bg=smooth(D.bog[0],D.bog[1],dv)*smooth(D.bogS[0],D.bogS[1],sl)*smooth(D.bogR[0],D.bogR[1],r);_wd.bog=bg;
    c=smooth(WOOD.spray[0],WOOD.spray[1]+WOOD.spray[2]*ww,h)*smooth(WOOD.slope[0],WOOD.slope[1],sl)*smooth(WOOD.heat[0],WOOD.heat[1],f[FI.heat]);
    _wd.site=c*smooth(D.turf[0],D.turf[1],dv);c*=ccw;if(c>0){
      g=fbm(x*0.013+5,z*0.013+71,2);c*=smooth(WOOD.r[0],WOOD.r[1],r+0.22*(g-0.5))*smooth(D.wood[0],D.wood[1],dv)*(1-D.bogK*bg);}} // the gaps at ~70 m: a closed canopy where it is wet, a mosaic where it is not; v11.294 the development's cover, and a bog's open ground
  if(o){if(c>0){n=fbm(x*0.07+3,z*0.07+9,2); // the crowns, ~14 m
      o[k]=c;const A=AGE_D;o[k+1]=WOOD.H*(0.45+0.55*smooth(0.45,0.85,r))*(1-0.45*smooth(1100,1900,h))*lerp(A.hLo,1,smooth(A.hUp[0],A.hUp[1],dv))*(1-A.oldK*smooth(A.old[0],A.old[1],dv))*c*(1+WOOD.rough*2*(n-0.5));o[k+2]=0.82+0.36*n; // shorter where it is dry and where the cloud forest is stunted; v11.294 on young ground and on old leached ground (AGE_D)
      const L=WOOD_C.leaf,Z=WOOD_Z,inv=CLOUD_H+CLOUD_T,D=clamp(1-smooth(0.5,0.85,r)+0.5*(g-0.5),0,1),K=_wd.cl,P=Math.max(_wd.hi,Z.hairYK*smooth(Z.hairY[0],Z.hairY[1],dv))*Z.hairK;_wd.dry=D; // the zones' shares (v11.293): dry, cloud, hairs
      let cr=lerp(L[0],Z.dryL[0],D),cg=lerp(L[1],Z.dryL[1],D),cb=lerp(L[2],Z.dryL[2],D);cr=lerp(cr,cr*Z.leafK*(1-Z.mossK)+Z.moss[0]*Z.mossK,K);cg=lerp(cg,cg*Z.leafK*(1-Z.mossK)+Z.moss[1]*Z.mossK,K);cb=lerp(cb,cb*Z.leafK*(1-Z.mossK)+Z.moss[2]*Z.mossK,K);
      const y=(0.2126*cr+0.7152*cg+0.0722*cb)*Z.hairL;cr=lerp(cr,y,P);cg=lerp(cg,y,P);cb=lerp(cb,y,P);_wd.c[0]=cr;_wd.c[1]=cg;_wd.c[2]=cb;
      o[k+3]=Math.round(clamp(cr*Z.can[0],0,1)*255)*65536+Math.round(clamp(cg*Z.can[1],0,1)*255)*256+Math.round(clamp(cb*Z.can[2],0,1)*255);} // the canopy's colour as three bytes in one float (exact to 2^24; scene.js WOOD_DEC)
    else{o[k]=0;o[k+1]=0;o[k+2]=1;o[k+3]=0;}}
  _wd.cov=c;return c;}
// ---------- the wood's forms (v11.298, LAND.md "The forms' places") ----------
// A tree's form is where its shape wins, read off woodAt's last call at the tree (its dryness, its cover, its share over the inversion) and the relief there
// (FI.rel: over 0.5 a ridge, under it a gully), drawn by two of its own hash's draws (u, w: chunks.js woodPick, the same near and far). The pagoda (form 0)
// where it is wet, fewer on ridges (ridgeK), none over the inversion; the candelabra (1) where it is dry, on ridges (the wind) and over the inversion (hiK).
// Within the pagoda: an emergent (k 2) in a gully (emer: its chance on the open slope and its rise into a gully, gul), a young tree (k 0) in a gap (gap: its
// chance and its rise as the cover opens, and in the cloud band, cloud: short there, LAND.md's table, and no emergent); within the candelabra a score of the dryness, the openness, the inversion and a ridge (candK) with a jitter
// (candJ): under cand[0] the tall upright one (k 0, where the lee meets the wet), under cand[1] the thick one (k 1), else the short wide one (k 2). The
// colonnade (2) is not a try's: woodSites. v11.304 (LAND.md decided 14): the emergent's place is the pale emergent's (form 3, flora.js fixerB) by the
// share fix.k of it where the ground is young — a fixer has the nitrogen that young ground lacks, so it wins there (none past the development fix.dv[1],
// all of fix.k under fix.dv[0]) — and none in the cloud band (stunted, no emergent: LAND.md; fewer from its share fix.cl[0], none past fix.cl[1]); else the pagoda's own emergent (k 2) as before. Its crown by
// its exposure: the parasol (k 0) where the wind loads it (woodAt's _wd.wind over fix.wind: the windward ridges, the spray belt's back), on a ridge, or
// where the forest is drier and so more open (the dryness over fix.dry: a flat crown sheds the wind and holds its leaves edge-on to a sun that a closed roof
// would shade; Earth's umbrella acacias), none in a gully; the billowed (k 1) in the wet, closed shelter (the wet forest's relief is mostly planar at the
// lattice's scale, so the wind alone left the parasol on 5 of 189 fixers); a share fix.young of them the young one (k 2) still racing up. No draw of its own: the emergent's w, scaled, picks the fixer and then its crown (w/e is even over
// the emergent's band), so the near and far.js's copies agree and nothing else moves
const WOOD_FORM={ridge:[0.55,0.75],ridgeK:0.7,hiK:1.2,gul:[0.5,0.35],emer:[0.12,0.25],gap:[0.2,0.25],cloud:0.6,cand:[0.75,1.3],candK:[0.5,0.8],candJ:0.35,fix:{k:0.6,dv:[4,5.5],young:0.25,wind:[0.15,0.5],dry:[0.1,0.45],cl:[0.3,0.8]}};
function woodForm(rel,u,w,T){const F=WOOD_FORM,dry=_wd.dry,hi=_wd.hi,cov=_wd.cov,rd=smooth(F.ridge[0],F.ridge[1],rel),P=(1-dry)*(1-hi)*(1-F.ridgeK*rd),C=dry+F.hiK*hi+F.ridgeK*rd;
  if(u*(P+C)<P){const gl=smooth(F.gul[0],F.gul[1],rel),e=F.emer[0]+F.emer[1]*gl*(1-_wd.cl),y=F.gap[0]+F.gap[1]*(1-cov)+F.cloud*_wd.cl;
    if(w<e){const X=F.fix,s=w/e,fk=X.k*(1-smooth(X.dv[0],X.dv[1],_wd.dev))*(1-smooth(X.cl[0],X.cl[1],_wd.cl));
      if(s<fk){const t=s/fk;T.form=3;T.v=t<X.young?2:(t-X.young)/(1-X.young)<Math.max(smooth(X.wind[0],X.wind[1],_wd.wind),rd,smooth(X.dry[0],X.dry[1],dry))*(1-gl)?0:1;}else{T.form=0;T.v=2;}}
    else{T.form=0;T.v=w<e+y?0:1;}}
  else{const s=dry+F.candK[0]*(1-cov)+hi+F.candK[1]*rd+(w-0.5)*2*F.candJ;T.form=1;T.v=s<F.cand[0]?0:s<F.cand[1]?1:2;}}
// The colonnades' sites (v11.298): a tree that stands on its own roots and spreads for centuries, one candidate a square of g (m) at its hash's point,
// p of them tried. Live where its shape wins: warm (h, m, and woodAt's cloud band under cl: under the band, which starts near 500 m — the lowland under
// 100 m is all but unwooded and dry in this world, so "lowland" is the wet forest's foot to the band), wet (woodAt's dryness under dry), wooded (its cover over cov), on ground centuries old (the
// development over dv, log₁₀ years), and level under its crown — at eight points round it at 0.7 of its reach none more than WOOD_J.sink under its
// centre (where its roots end) nor up (m) over it. Its reach grows with the ground's age (R, m, over age; with its hash's ±15%, 170 m across at the
// most), its variant with the reach (k: under k[0] young, under k[1] grown, else old; flora.js COL_K), scaled to it across (sc) and by sc^yk up (sy): it
// spreads for centuries and grows little taller (Earth's great banyans are 150–250 m across and 25 m tall), the person's "capable of getting quite huge". No other tree stands within clear of its reach
// (chunks.js placeFloraType, far.js woodImpGen: woodClear). A square is asked once (SITES, the world's: never stale); asking one calls woodAt.
const WOOD_SITE={g:180,p:0.55,h:[4,560],cl:0.25,dry:0.35,cov:0.4,dv:2.3,up:5,R:[16,75],age:[3.4,6.0],k:[24,40],yk:0.35,clear:1.0};
const SITE_F=new Float32Array(NF),SITE_W=new Float32Array(4),SITES=new Map();
function woodSite(gi,gj){const key=gi*1048576+gj;let S=SITES.get(key);if(S!==undefined)return S;
  const W=WOOD_SITE,G=W.g,x=(gi+0.15+0.7*shHash(gi,gj,78))*G,z=(gj+0.15+0.7*shHash(gi,gj,79))*G;S=null;
  if(shHash(gi,gj,77)<W.p){const s=sample(x,z,SITE_F),h=s.h;
    if(h>W.h[0]&&h<W.h[1]){const E=4,sl=Math.hypot((sampleH(x+E,z)-sampleH(x-E,z))/(2*E),(sampleH(x,z+E)-sampleH(x,z-E))/(2*E)),cv=woodAt(x,z,h,sl,SITE_F,SITE_W,0);
      if(cv>W.cov&&_wd.dry<W.dry&&_wd.dev>W.dv&&_wd.cl<W.cl){const R=lerp(W.R[0],W.R[1],smooth(W.age[0],W.age[1],_wd.dev))*(0.85+0.3*shHash(gi,gj,80)),c=[_wd.c[0],_wd.c[1],_wd.c[2]];let ok=true;
        for(let q=0;q<8&&ok;q++){const a=q/8*TAU,g=sampleH(x+Math.cos(a)*R*0.7,z+Math.sin(a)*R*0.7);if(g<h-WOOD_J.sink||g>h+W.up)ok=false;}
        if(ok){const k=R<W.k[0]?0:R<W.k[1]?1:2,j0=0.85+0.25*shHash(gi,gj,82),j=[j0,j0,j0]; // one shake, as woodPick's
          const sc=R/COL_K[k].R;S={x:x,z:z,h:h,R:R,k:k,sc:sc,sy:Math.pow(sc,W.yk),yaw:shHash(gi,gj,81)*TAU,c:c,j:j};}}}}
  SITES.set(key,S);return S;}
// the live sites whose reach (and clear) meets the box x0..x1, z0..z1, into out
function woodSitesIn(x0,z0,x1,z1,out){const W=WOOD_SITE,G=W.g,m=W.R[1]*1.15*W.clear;
  for(let gi=Math.floor((x0-m)/G);gi<=Math.floor((x1+m)/G);gi++)for(let gj=Math.floor((z0-m)/G);gj<=Math.floor((z1+m)/G);gj++){const S=woodSite(gi,gj);if(!S)continue;const r=S.R*W.clear;if(S.x+r>x0&&S.x-r<x1&&S.z+r>z0&&S.z-r<z1)out.push(S);}
  return out;}
function woodClear(L,x,z){for(const S of L){const dx=x-S.x,dz=z-S.z,r=S.R*WOOD_SITE.clear;if(dx*dx+dz*dz<r*r)return false;}return true;}
// ---------- landmarks ----------
// None since v11.280 (TETHYS.md: nothing placed by hand). To v11.279 the chimney stood on ours' fissure (VENT) and findSpot searched the terrain
// for the rest (seed 4242; nothing searched since the bones, v11.100). A landmark comes back as a generator's output wherever its causes hold.
// ---------- the water's oxygen and the basins' chemoclines (v11.96, DEEP.md §2, §9) ----------
// Where the dark is, the region model's way (GLOBE §9.1): the water each place exchanges with the open ocean through, by region.js's flood over the
// game's own ground at OXY.G m, the world's edge the open ocean (the province beyond encloses nothing round ours). A basin is silled — anoxic
// under its sill, its chemocline 20 m below it (PLANET, The basin) — by region.js's rule: its sill between -100 and OXY.floor (the inflow is the
// minimum's water), 150 m deep behind it, 10 km² or more.
// v11.106: over the world (±WHALF) on the old square's lattice. v11.108 (the person, 11 Nov 2026: "believability is the deciding factor"): a
// basin region.js finds silled holds still water, and that water goes anoxic only when the food raining into it uses up the oxygen its inflow
// brings (chemoD). Most of the food is eaten on the way down (Martin's curve: (z/100)^−0.86 of what leaves the surface reaches z — a seventh at
// 1000 m), so a deep sill under open water never does; a shallow sill under rich water does (Cariaco, sill 146 m; Santa Barbara, 475 m on the
// minimum's water). OXY.anox puts those two over the line and Santa Monica's (740 m, hypoxic) and San Clemente's (1800 m) under it. In the
// world today no basin is: the moat round ours and DEEP §5's west basin are one water behind −999 (0.09), the two small ones east behind −604
// and −616 under fed water the nearest (0.80, 0.70). Built on the first call, once (~0.3 s); region.js (after this file in order.txt) holds the flood.
let CHEMO_B=null,CHEMO_G=null;
function chemoD(sill,nut){return OXY.anox*nut*Math.pow(-sill/100,-0.86)/Math.max(0.01,oxyProf(sill,nut));} // a silled basin's food over its oxygen: anoxic at 1
function* chemoGen(){const G=OXY.G,ax=WORLD70.i0*CELL-HALF,az=WORLD70.j0*CELL-HALF,x0=ax-Math.ceil((ax-WX0)/G)*G,z0=az-Math.ceil((az-WZ0)/G)*G,nx=Math.ceil((WX1-x0)/G),nz=Math.ceil((WZ1-z0)/G),H=new Float32Array(nx*nz); // the world's ground from its corner (v11.106: ±WHALF; the old square to v11.105; v11.112 the rectangle; v11.115 on v11.106's lattice, a whole step past the province's corner)
  const Nu=new Float32Array(nx*nz),f9=new Float32Array(NF);for(let j=0;j<nz;j++){for(let i=0;i<nx;i++){const s=sample(x0+(i+0.5)*G,z0+(j+0.5)*G,f9);H[j*nx+i]=s.h;Nu[j*nx+i]=f9[FI.nut];}yield;} /* v11.148: one field array for all 855,000 samples (to v11.147 a new one each) */ /* a row a slice (v11.115; eight to v11.113) */
  const R=yield* rgBasinsGen(H,nx,G,1,nz),sn=new Float64Array(R.B.length);for(let k=0;k<nx*nz;k++){const l=R.lab[k];if(l>=0)sn[l]+=Nu[k];}
  for(const b of R.B){b.nut=sn[b.id]/b.cells;b.D=b.silled?chemoD(b.sill,b.nut):0;b.anox=b.silled&&b.D>=1;} // v11.108: the basin's food (its cells' mean nut) against its inflow
  CHEMO_B={nx,nz,x0,z0,G,lab:R.lab,ch:R.B.map(b=>b.anox?b.chemo:null),B:R.B};}
// v11.113 (the province): the flood's samples a slice a frame from the menu on (main.js loop: chemoStep), so at a province's size (~0.5 M
// samples, a second or more) nothing stalls; anything that asks before it is done finishes it at once (chemoInit), so the answer is never a
// partial one. In the tests nothing slices: the first chemoAt builds it whole, as before.
function chemoInit(){if(CHEMO_B)return;if(!CHEMO_G)CHEMO_G=rbStep(chemoGen(),true);while(!osBare(()=>CHEMO_G.next()).done){}CHEMO_G=null;}
function chemoStep(ms){if(CHEMO_B)return;if(!CHEMO_G)CHEMO_G=rbStep(chemoGen(),true);const t0=performance.now();do{if(osBare(()=>CHEMO_G.next()).done){CHEMO_G=null;return;}}while(performance.now()-t0<ms);}
function chemoAt(x,z){if(!CHEMO_B)chemoInit();const B=CHEMO_B,i=Math.floor((x-B.x0)/B.G),j=Math.floor((z-B.z0)/B.G);if(i<0||j<0||i>=B.nx||j>=B.nz)return null;const l=B.lab[j*B.nx+i];return l>=0?B.ch[l]:null;} // a basin's chemocline over (x,z), or null
function underChemo(x,y,z){const c=chemoAt(x,z);return c!==null&&y<c;} // in a basin's anoxic water
// oxygen at a point, as a share of the surface's: 0 under a chemocline; else the profile, its core lower where the food rains (nut: the fields'
// at x,z, read from sample() when not given)
function oxyAt(x,y,z,nut){if(underChemo(x,y,z))return 0;if(-y<=-OXY.photic)return 1;return oxyProf(y,nut===undefined?sample(x,z).f[FI.nut]:nut);}
function oxyProf(y,nut){const d=-y;if(d<=-OXY.photic)return 1;const k=clamp((nut-0.12)/0.4,0,1),m=OXY.min[1]-(OXY.min[1]-OXY.min[0])*k; // the open water's profile at a depth, its core by the food (nut); envW's oxy term (v11.98) reads it at the ground
  return 1-(1-m)*smooth(-OXY.photic,-OXY.core[0],d)+(OXY.deep-m)*smooth(-OXY.core[1],-OXY.floor,d);}
// ---------- the floor's supply (v11.97, DEEP.md §2) ----------
// How much of the floor at (x,z) is an island's apron — volcanic sand and silt shed off its flanks, laid faster than anything else can grow
// on it — 1 at the flank's foot (the record's fade[1]) fading over the supply's run-out: 2 km for any island, and 1.3 m for every metre of
// land radius on top (the rain on its land is the supply; ours, a rim with almost no land left, sheds little, and what it shed when it
// stood high is under 2-3 Myr of pelagic ooze; the giant's 7 km of rainy land reach ~11 km past its foot). Read by chunks.js terrainColor.
// v11.102: the run-out stops at the giant's — more land feeds a thicker apron, not a longer one: past ~11 km the turbidites pond in the
// shield's own moat, and the floor rises out of it (the awesome shield's 21 km of land would otherwise have laid its apron over the whole square).
// APRON_L (the apron's run-out: 2 km, 1.3 m a metre of land radius, at most 11.1 km) is declared with BASIN above: the records' index reads it
// on its first build, which the chimney's sample() at load makes
function apronR(R,d){const foot=R.fade?R.fade[1]:6000,L=Math.min(APRON_L[2],APRON_L[0]+(R.land?APRON_L[1]*R.land.r:0));return d<foot+L?smooth(foot+L,foot,d):0;}
function apronAt(x,z){let a=0;for(const i of recsAt(x,z)){const R=ISLANDS[i];const v=apronR(R,hyp2(x-R.x,z-R.z));if(v>a)a=v;}return a;}
