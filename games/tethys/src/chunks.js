// chunks.js — the world is built cell by cell around the player and thrown away behind them.
// A cell: a 48x48 grid of heights and condition fields (world.js), one terrain mesh, one instanced mesh per flora type, creatures (and the landmarks, to v11.279).
const CH_RES=48,STEP=CELL/CH_RES,GR=CH_RES+1,LOAD_R=2;
// The fine ground (v11.400; the person, 27 Dec 2026: "we can't be having these triangles about"). The grid above is 4.5 m a square, and the ground between its points is not flat: on a young volcano's coast it stood up to 5 m from the
// square's own surface, and a wall that ran across the squares was a row of even ribs. So every square is asked at its middle and the middles of its sides too, unless the ground runs straight past them (it turns by less than FINE.turn m at the points either side), and one that bends there by more than FINE.bend m, or has a turn sharper than FINE.sharp beside it (a wall's lip or foot, which can cut a corner between the points), is asked four times as finely
// (1.1 m). The cell keeps the whole as one grid, ch.hf (between unasked points, the straight line), and that is the ground: what is drawn, what the animals and the player touch and what everything stands on (ch.h). The conditions (ch.fg)
// and the slope the species are placed by stay on the 4.5 m grid. A side is asked by what its own points say, so two squares, and two cells, always agree along it
const FM=4,FN=CH_RES*FM,FG1=FN+1,FSTP=STEP/FM,FINE={bend:0.3,sharp:4,turn:0.4,even:0.25,flat:0.02,sub:0.08}; // flat, m, sub, of the substrate: a side or a middle straighter than both adds no point to the mesh
const chunks=new Map(); // the loaded cells by ckey (v11.111: the one table; chunkGrid, a dense array over the world's cells for the 3×3 lookups, is gone)
function ckey(i,j){return (i+524288)*1048576+(j+524288);} // a cell's key (v11.111: a number for any cell within ±524,288 of the anchor, 112,000 km; to v11.110 the string 'i,j')
function chunkIJ(i,j){return chunks.get(ckey(i,j));} // the loaded cell (i, j), or undefined
// v11.149 (the creature performance pass): the 3×3 round a cell, kept for the last cell asked (physics.js solidPush: three calls a creature a frame,
// nine table lookups each, a creature's three in one cell and the creatures in their cells' order). CHUNK_V moves whenever a cell is added to the
// table or taken out of it, and the kept list is made again: the same cells, in the same order, as nine lookups give
let CHUNK_V=0;const NB9={k:NaN,v:-1,a:new Array(9)};
function nb9(ci,cj){const k=ckey(ci,cj);if(NB9.k!==k||NB9.v!==CHUNK_V){const a=NB9.a;for(let n=0;n<9;n++)a[n]=chunkIJ(ci+(n%3)-1,cj+((n/3)|0)-1);NB9.k=k;NB9.v=CHUNK_V;}return NB9.a;}
function cellOf(v){return Math.floor((v+HALF)/CELL);}
// the cell at a point, off the grid rather than through a built string key and a Map (v11.33): this is the per-frame ground
// lookup — every creature, every chain point outside its own cell, the player five times, the audio rays, the snow — and it
// allocated a string on each call. The range check is not optional: i=1,j=-1 would alias onto cell (0,15) in a flat array.
function chunkAt(x,z){return chunks.get(ckey(cellOf(x),cellOf(z)));} // the loaded cell under (x, z), or undefined (only loaded cells are in the table: no bounds to test)
function groundAt(x,z){const ch=chunkAt(x,z),h=ch?ch.h(x,z):sampleH(x,z);return CC.on&&x>CC_B[0]&&x<CC_B[2]&&z>CC_B[1]&&z<CC_B[3]?Math.max(h,ccFloor(x,z)):h;} // v11.NNN: a column's top is ground (region.js ccFloor)
// the ground under a body at height y: a column's top only when it is no more than a step over its middle. Over that the column is a wall, which solidPush keeps it out of (columns.js ccBody), and a body that brushed one would else be set on the cliff's top
function floorAt(x,z,y){const ch=chunkAt(x,z);return ccStand(x,z,y,ch?ch.h(x,z):sampleH(x,z));}
function ccStand(x,z,y,h){if(!CC.on||x<CC_B[0]||x>CC_B[2]||z<CC_B[1]||z>CC_B[3])return h;const t=ccFloor(x,z,y);return t>h&&t<=y+CC_STEP?t:h;}
// hOut(ch,x,z): the ground for *placing* a thing from a cell being built — the cell's own grid inside it, sample() beyond its
// edge. ch.h clamps at the grid edge, so a probe that reaches past a cell line reads the edge vertex again and every settleOn
// face/fit/drop test in a band as wide as its radius sees a plateau (v11.31.3: talus lost 2.2% of its tries in a 14 m band on
// every cell line, one-sided — the face above the point never registered). Deterministic where groundAt is not: it never asks
// whether a neighbour happens to be loaded. The same rule buildTerrain's hAt1 uses for the cavity term.
function hOut(ch,x,z){return x<ch.x0||x>ch.x0+CELL||z<ch.z0||z>ch.z0+CELL?sampleH(x,z):ch.h(x,z);}
// underCanopy (v11.13–v11.80: the water's look, the light, the shafts and the sound under the canopy mask) went with the canopy's paint (v11.81, PLANKTON.md §12).

function makeChunk(i,j){
  const x0=i*CELL-HALF,z0=j*CELL-HALF,hf=new Float32Array(FG1*FG1),hg=new Float32Array(GR*GR),fg=new Float32Array(GR*GR*NF),[ox,oz]=originOf(x0,z0),group=new THREE.Group();group.position.set(ox,0,oz); // v11.110: the group at the cell's corner, everything in it local to that (ox, oz)
  return {i:i,j:j,k:ckey(i,j),x0:x0,z0:z0,ox:ox,oz:oz,cx:x0+CELL/2,cz:z0+CELL/2,hg:hg,hf:hf,fg:fg,lz:null,landN:0,minH:0,maxH:-1e9,tv:null,tvf:null,group:group,creatures:[],schools:[],eggs:[],meshes:[],plumes:[],lightSrc:[],solids:[],slim:[],seeps:[],hash:makeHash(),solidR:0,sphere:null,terrain:null,shBig:[],rf:reefNear(x0,z0,x0+CELL,z0+CELL)||osNear(x0,z0,x0+CELL,z0+CELL),os:osNear(x0,z0,x0+CELL,z0+CELL),reef:null, // rf, reef (v11.404): whether any reef can be here, and its pieces (coral.js)
    // terrain, shBig (v11.30): the ground's mesh and the structures' shadow proxies, casters into the world's map (scene.js updateShadowS)
    pooled:[],flora:[],near:true,ac:new Float32Array(16),sheds:[], // sheds (v11.66): the cast carapaces dropped in this cell in play (creatures_ai.js dropShed) // pooled (v11.52): the species pools this cell has written a block into (poolAdd); taken out on unload // ac: the swaying flora's height summed in a 4×4 grid of the cell — the forest's sound (audio.js) // flora: the instanced meshes hidden once the cell is past FLORA_FAR (v11.12, cullChunks); near: whether they are drawn now
    h:function(x,z){const fx=clamp((x-x0)/FSTP,0,FN-0.001),fz=clamp((z-z0)/FSTP,0,FN-0.001),ix=Math.floor(fx),iz=Math.floor(fz),tx=fx-ix,tz=fz-iz,n=iz*FG1+ix,a=hf[n],b=hf[n+1],c=hf[n+FG1],d=hf[n+FG1+1];return a+(b-a)*tx+(c-a)*tz+(a-b-c+d)*tx*tz;},
    f:function(x,z){const ix=clamp(Math.round((x-x0)/STEP),0,CH_RES),iz=clamp(Math.round((z-z0)/STEP),0,CH_RES);return fg.subarray((iz*GR+ix)*NF,(iz*GR+ix+1)*NF);}, // the conditions at the nearest vertex
    w:function(env,x,z){return envW(env,this.h(x,z),this.slope(x,z),this.f(x,z));}, // a species' tolerance here
    // the slope at the nearest vertex, a central difference over the cell's own grid. far.js takes a forward difference from two
    // extra sample() calls instead (v11.32: not unified, deliberately — a central difference there would be four samples a point on
    // the far layer's budget, and the two agree to first order; they differ only on ground that curves inside one STEP, where the
    // far layer's envelope reads a slope a little high on a convex vertex and low on a concave one)
    slope:function(x,z){const ix=clamp(Math.round((x-x0)/STEP),1,CH_RES-1),iz=clamp(Math.round((z-z0)/STEP),1,CH_RES-1);return Math.hypot((hg[iz*GR+ix+1]-hg[iz*GR+ix-1])/(2*STEP),(hg[(iz+1)*GR+ix]-hg[(iz-1)*GR+ix])/(2*STEP));}
  };
}
function sampleRow(ch,jj){
  for(let ii=0;ii<GR;ii++){const x=(ch.i*CH_RES+ii)*STEP-HALF,z=(ch.j*CH_RES+jj)*STEP-HALF;const n=jj*GR+ii,s=sample(x,z,ch.fg.subarray(n*NF,(n+1)*NF));ch.hg[n]=s.h;if(s.h>0.5)ch.landN++;if(s.h<ch.minH)ch.minH=s.h;if(s.h>ch.maxH)ch.maxH=s.h;}
}
// The fine grid filled (FINE), a generator: ch.hf, and for the mesh (buildTerrain) S, how much of each point is rock (FI.sub), which the line between sand and rock is drawn by; FQ_, the squares asked finely; FH_, FV_, the sides, along x and along z
const FF_=new Float32Array(NF);
function* fineGrid(ch){const hf=ch.hf,S=new Float32Array(FG1*FG1),FQ_=new Uint8Array(CH_RES*CH_RES),FH_=new Uint8Array(CH_RES*GR),FV_=new Uint8Array(GR*CH_RES),W=FG1,N=CH_RES,x0=ch.i*FN,z0=ch.j*FN,
    ask=(a,b)=>{const n=b*W+a;hf[n]=sample((x0+a)*FSTP-HALF,(z0+b)*FSTP-HALF,FF_).h;S[n]=FF_[FI.sub];},mid=(n,p,q)=>{hf[n]=(hf[p]+hf[q])/2;S[n]=(S[p]+S[q])/2;},bent=(n,p,q)=>Math.abs(hf[n]-(hf[p]+hf[q])/2)>FINE.bend?1:0,
    turn=(n,e,k)=>k<1||k>N-1?0:Math.abs(hf[n-e]-2*hf[n]+hf[n+e]), // how far the ground turns at a point of the 4.5 m grid along a line of it (none is known at the line's ends: its own points alone say, so the cell across says the same)
    near=ch.rf?(a,b)=>rbNear((x0+a)*FSTP-HALF,(z0+b)*FSTP-HALF)||rlNear((x0+a)*FSTP-HALF,(z0+b)*FSTP-HALF):()=>false, // v11.438: round a block the ground is asked finely, for its foot, the sand's edge and the shade
    straight=(n,e,k)=>turn(n,e,k)<FINE.turn&&turn(n+e,e,k+1)<FINE.turn&&Math.abs(S[n+e]-S[n])<FINE.even; // a side whose line is straight before it and after it is not asked: most of the open floor
  for(let j=0;j<GR;j++)for(let i=0;i<GR;i++){const n=j*FM*W+i*FM;hf[n]=ch.hg[j*GR+i];S[n]=ch.fg[(j*GR+i)*NF+FI.sub];}
  for(let j=0;j<GR;j++){for(let i=0;i<N;i++){const n=j*4*W+i*4;const w=near(i*4+2,j*4);if(!w&&straight(n,4,i)){mid(n+2,n,n+4);FH_[j*N+i]=2;}else{ask(i*4+2,j*4);FH_[j*N+i]=(w?1:0)|bent(n+2,n,n+4)|(turn(n,4,i)>FINE.sharp||turn(n+4,4,i+1)>FINE.sharp?1:0);}}if(j%4===3)yield;}
  for(let j=0;j<N;j++){for(let i=0;i<GR;i++){const n=j*4*W+i*4;const w=near(i*4,j*4+2);if(!w&&straight(n,4*W,j)){mid(n+2*W,n,n+4*W);FV_[j*GR+i]=2;}else{ask(i*4,j*4+2);FV_[j*GR+i]=(w?1:0)|bent(n+2*W,n,n+4*W)|(turn(n,4*W,j)>FINE.sharp||turn(n+4*W,4*W,j+1)>FINE.sharp?1:0);}}if(j%4===3)yield;}
  for(let j=0;j<N;j++){for(let i=0;i<N;i++){const n=(j*4+2)*W+i*4+2,p=FH_[j*N+i],q=FH_[(j+1)*N+i],r=FV_[j*GR+i],s=FV_[j*GR+i+1];
    if(p&q&r&s&2){for(const T of [hf,S])T[n]=(T[n-2]+T[n+2]+T[n-2*W]+T[n+2*W])/2-(T[n-2*W-2]+T[n-2*W+2]+T[n+2*W-2]+T[n+2*W+2])/4;continue;} // the four sides carried in
    ask(i*4+2,j*4+2);FQ_[j*N+i]=(p|q|r|s)&1|bent(n,n-2,n+2)|bent(n,n-2*W,n+2*W);}if(j%4===3)yield;}
  for(let k=0;k<FH_.length;k++)FH_[k]&=1;for(let k=0;k<FV_.length;k++)FV_[k]&=1;
  for(let j=0;j<GR;j++){for(let i=0;i<CH_RES;i++){const a=i*4,b=j*4,n=b*W+a;if(FH_[j*CH_RES+i]){ask(a+1,b);ask(a+3,b);}else{mid(n+1,n,n+2);mid(n+3,n+2,n+4);}}if(j%8===7)yield;}yield;
  for(let j=0;j<CH_RES;j++){for(let i=0;i<GR;i++){const a=i*4,b=j*4,n=b*W+a;if(FV_[j*GR+i]){ask(a,b+1);ask(a,b+3);}else{mid(n+W,n,n+2*W);mid(n+3*W,n+2*W,n+4*W);}}if(j%8===7)yield;}
  for(let j=0;j<CH_RES;j++){for(let i=0;i<CH_RES;i++){const a=i*4,b=j*4,n=b*W+a;
    if(FQ_[j*CH_RES+i]){ask(a+1,b+1);ask(a+2,b+1);ask(a+3,b+1);ask(a+1,b+2);ask(a+3,b+2);ask(a+1,b+3);ask(a+2,b+3);ask(a+3,b+3);}
    else{const c=n+2*W+2;mid(c-1,c-2,c);mid(c+1,c,c+2);mid(c-W,c-2*W,c);mid(c+W,c,c+2*W);for(let v=0;v<2;v++)for(let u=0;u<2;u++){const m=n+(v*2+1)*W+u*2+1;hf[m]=(hf[m-1]+hf[m+1])/2;S[m]=(S[m-1]+S[m+1])/2;}}}if(j%4===3)yield;}
  return {S:S,Q:FQ_,H:FH_,V:FV_};}
function finishGrid(ch){
  for(let jj=0;jj<GR;jj++)for(let ii=0;ii<GR;ii++){const n=jj*GR+ii;fixF(ch.fg.subarray(n*NF,(n+1)*NF),ch.slope((ch.i*CH_RES+ii)*STEP-HALF,(ch.j*CH_RES+jj)*STEP-HALF));} // steep faces are rock
  const top=Math.max(ch.maxH,0);
  ch.sphere=new THREE.Sphere(new THREE.Vector3(ch.cx,(ch.minH+top)/2,ch.cz),Math.hypot(CELL*0.71,(top-ch.minH)/2+12));
}
// Solids (colliders) live in physics.js: addSolid/addCapsule/addPad/addLumps register into the cell's hash, solidPush queries it.
// The floor's colour at a vertex, from the conditions: mud, sand, rubble and rock by the substrate (the rock basalt; the strand's
// sand by the shore's age, SHORE_SAND, v11.305), fresh basalt darker with rust where a mat has it, lime-pink patches on rock in clear bright water (the
// polyps' crusts), sulfur and white around a vent, the shore by height and bare rock on steep ground. Shared by the cell
// terrain and the far terrain (far.js), which pass it the same conditions, so the colour matches where they meet (the slope they
// hand it is measured differently — see ch.slope — so a face's rock tint can differ by a shade across the seam). Writes rgb into tc at n.
const SUB_COL=[[0.20,0.23,0.26],[0.70,0.66,0.48],[0,0,0],[0,0,0]],SAND_T=[0,0,0]; // mud; the reef's sand; rubble and rock, written by the vertex (v11.396: world.js rockAt; to v11.395 one grey basalt everywhere, on a reef too)
const RUBBLE=[1.2,1.25,1.24],SAND_K={off:[0.3,0.95],sub:[0.75,0.42],h:[-4,-16]}; // v11.396: rubble against its rock, paler; the lime in a young volcano's sand once it is off the shore (none at the strand, all of off by h[1]), from its reefs' crumbs and shells: little where the waves keep the ground to rock and rubble, most where sand lies deep, which is the lee (Kona's white pockets off flows a few thousand years old); sub: from which substrate to which; none on a rift's young ground
const SHORE_SAND={black:[0.25,0.24,0.23],reef:[0.80,0.75,0.60],age:[4.6,5.6],ageN:0.8,wet:[0.62,0.68],dry:[1.12,1.06],top:[3.5,7],steep:[0.15,9]};/* v11.477: top, the metres over the tide where the land takes over from the sand the waves throw up (none of it above; to v11.477 from 6 to 18 m and never wholly, so an old island had cream to 20 m all the way round and a pale cast to its summit); steep: past this slope sooner, by so many metres of height a unit of it, for sand does not lie there */ // v11.305 (terrainColor's shore): basalt sand (Kaimu's, albedo ~0.1 as the eye takes it under this light) and the reef's carbonate (paler than the floor's SUB_COL sand, washed and dried); the surface's age (log₁₀ years) over which the reef's takes over, and the noise's say in it (the boundary wanders a few hundred metres); wet and dry against them
const FLOOR_COL={apron:[0.30,0.28,0.24],ooze:[0.56,0.55,0.50],pave:[0.11,0.10,0.09],crust:[0.12,0.10,0.09]}; // v11.97 (DEEP §2): the islands' volcanic apron, dark grey-brown with olivine; the open floor's foraminiferal ooze, pale grey-cream (above the carbonate compensation depth, as all of this floor is); iron-manganese pavement and nodules where the current keeps the floor bare; the crust on old rock
// The seagrass beds on the floor (v11.156; the person, 16 Nov 2026: the grass popping in under water while the plateau it stands on is seen from far
// off). A runner's meadow (strap, tress: FLORA `meadow`) is drawn as plants only to FLORA_FAR, and at 0.03 plants a square metre they cover a few
// percent of the sand, so a bed was bare sand until its shoots came in. The floor under a bed is its own: the rhizome mat and the shoots too small to
// draw, the detritus they hold — dark olive against the pale sand. meadowCover is where the plants can be (the species' envelope, its meadow's
// mask and its clumping: placeFloraType's terms through meadowM and fieldK, so the paint and the plants agree), and terrainColor lays MEADOW_C ×
// the green line's pigment over the sand by it × MEADOW_K — on the cells' terrain and the far terrain alike, so a bed reads to the fog's end and
// its shoots grow out of it at FLORA_FAR. No tier term: the bed is the bed; the low tier's fewer plants stand on the same floor.
const MEADOW_SP=FLORA.filter(f=>f.meadow),MEADOW_K=0.5,MEADOW_C=0.6; // the beds' species; the paint's strength at full cover; the bed's colour on the pigment
function meadowCover(x,z,h,sl,f){if(h>3||h<-60||f[FI.sub]>0.55)return 0; // past every meadow species' envelope (strap −42…−3, tress −46…−22, on sand: their edges reach ~3 m and ~6 m further)
  let c=0;for(const s of MEADOW_SP){const w=envW(s.env,h,sl,f);if(w<=0)continue;const m=meadowM(s,x,z);if(m<=0)continue;c=1-(1-c)*(1-w*m*(s.field?Math.min(1,fieldK(s.field,x,z)):1));}
  return c;}
// The land's state at terrainColor's last vertex (v11.296; v11.295 the development alone, TC_DV): what the ground cover is placed by — the development,
// the rain index, the wood's cover, the cloud band's share, the share over the inversion, the bog's and the wind's load (v11.299) (world.js woodAt; below the spray's reach the
// age alone, the rest 0). buildTerrain keeps it a cell, LZN floats a vertex (ch.lz), and placeFloraType reads it at a try's nearest vertex (landW), as the
// ground's colour does: the plants and the paint under them agree.
const TC_G=new Float64Array(6),TC_L=new Float64Array(LZN),TC_T=[0,0,0],TURF_C={wet:WOOD_C.grass,dry:WOOD_C.hay,bog:null,hy:0}; // LZ's keys (grow.js); the turf's colour (zoneTint's out); the turf's colours: no young term (its young ground is the paint's as v11.294 set it)
const CINDER={c:[0.195,0.112,0.092],y:[0.5,0.68],f:0.004,n:[0.44,0.68],k:0.85}; // v11.396 (ROCKS.md): along a rift's vents, on land, the fountains' cinder, its iron burnt red by the air it fell through (Haleakala's and Mauna Kea's cones): c, over y of FI.young (an arm's crest), in patches of the noise f over n
// The ground of a hot spring by its heat (v11.NNN; world.js VTR, region.js VT), from the cold in: bare black lava, where nothing that lives by light can stand the water; the grey-white threads of what lives on the sulphur, in felted patches; then the sulphur and the silica themselves, cream and a dull yellow,
// thick and pale at the mouth. The colours are low ones: what is thrown down under water is half mud. Returns the colour and how much of it shows; paint: for the ground itself, under the flakes that lie on it (vents.js vtCell), so the mean of it
const VT_HUE=[0,0,0,0],VTC={bare:[0.115,0.112,0.108],mat:[0.57,0.54,0.50],crust:[[0.62,0.49,0.37],[0.74,0.65,0.57]]};
function ventHue(x,z,ht,paint){const o=VT_HUE,V=VTR,C=VTC,b=smooth(V.bare[0],V.bare[1],ht),n=vnoise(x*0.55+13,z*0.55+71),n2=vnoise(x*1.35+37,z*1.35+5),m=smooth(V.mat[0],V.mat[1],ht+0.16*(n-0.5))*smooth(0.30,0.62,0.6*n+0.4*n2+0.5*(ht-V.mat[1])),c=smooth(V.crust[0],V.crust[1],ht+0.20*(n2-0.5)),w=clamp(0.25+1.3*(ht-0.62)+0.9*(n-0.5),0,1);
  for(let i=0;i<3;i++)o[i]=lerp(lerp(C.bare[i],C.mat[i],(paint?0.42:0.8)*m),lerp(C.crust[0][i],C.crust[1][i],w),(paint?0.62:0.94)*c);o[3]=0.92*b;return o;}
function terrainColor(x,z,h,f,sl,tc,n,wo){ // wo (v11.180): the wood's shell for this vertex, four floats at n·4 (world.js woodAt; scene.js woodGLSL), when the caller draws one
    TC_L.fill(0);TC_L[0]=f[FI.age];let fr=0; // fr (v11.295): fresh lava's weight here, which no slope greys
    const m=fbm(x*0.07+5,z*0.07+9,3),k=0.78+0.45*m,sub=f[FI.sub],light=smooth(-150,-10,h),L0=Math.max(0,f[FI.lime]),lv=f[FI.lime]<0?smooth(-0.05,-0.35,f[FI.lime]):0,bare=sub>1/3||sl>0.9||h>-4||f[FI.young]>0.3,rock=bare?rockAt(h,f):RK_C,B0=SHORE_SAND.black,A0=SHORE_SAND.age,U=SUB_COL,
      sq=smooth(A0[0],A0[1],f[FI.age]+SHORE_SAND.ageN*(m-0.5)),sL=Math.max(L0,sq,smooth(0,0.3,f[FI.shel]),h<SAND_K.h[0]?lerp(SAND_K.off[0],SAND_K.off[1],smooth(SAND_K.sub[0],SAND_K.sub[1],sub))*smooth(SAND_K.h[0],SAND_K.h[1],h)*(1-smooth(0.3,0.7,f[FI.young])):0); // v11.396: sq the reef's share of the strand's sand, sL of the sand here: a young volcano's is its own lava, under water as on the beach (to v11.395 the reef's cream under every sea, to a line at the black strand)
    SAND_T[0]=lerp(B0[0],U[1][0],sL);SAND_T[1]=lerp(B0[1],U[1][1],sL);SAND_T[2]=lerp(B0[2],U[1][2],sL);if(bare){const R2=U[2],R3=U[3];R2[0]=rock[0]*RUBBLE[0];R2[1]=rock[1]*RUBBLE[1];R2[2]=rock[2]*RUBBLE[2];R3[0]=rock[0];R3[1]=rock[1];R3[2]=rock[2];} // bare: some rock shows here, else it is not asked
    const sv=clamp(sub*3,0,2.999),si=Math.floor(sv),st=sv-si,c0=si===1?SAND_T:U[si],c1=si===0?SAND_T:U[si+1];
    let r=lerp(c0[0],c1[0],st)*k,g=lerp(c0[1],c1[1],st)*k,bl=lerp(c0[2],c1[2],st)*k;const r0=r,g0=g,b0=bl;let a2=1; // a2 (v11.400): how much of that colour the rest leaves, for the line between sand and rock (SRL, at the end)
    if(sub<0.5&&h<-90){r*=0.9;g*=0.95;} // the deep's mud, bluer
    // the floor below the light (v11.97, DEEP §2; to v11.96 the mud darkened to "manganese-black" from -600, which no floor at this depth is:
    // manganese dissolves without oxygen, and with it a floor this shallow is carbonate ooze unless something keeps it bare)
    if(h<-150&&sub<0.5){const mud=smooth(0.45,0.2,sub),dp=smooth(-150,-350,h),ap=apronAt(x,z),sw=smooth(0.6,0.85,f[FI.flow]),F=FLOOR_COL;
      const oz=dp*mud*(1-ap)*(1-sw),aq=dp*mud*ap*(1-sw)*0.8; // the ooze where the islands' supply fades; their apron near them
      r=lerp(r,F.ooze[0]*k,oz);g=lerp(g,F.ooze[1]*k,oz);bl=lerp(bl,F.ooze[2]*k,oz);a2*=(1-oz)*(1-aq);r=lerp(r,F.apron[0]*k,aq);g=lerp(g,F.apron[1]*k,aq);bl=lerp(bl,F.apron[2]*k,aq);
      if(sw>0){const pq=dp*sw*(0.7+0.3*smooth(0.5,0.7,fbm(x*0.9+3,z*0.9+7,2)));r=lerp(r,F.pave[0]*k,pq);g=lerp(g,F.pave[1]*k,pq);bl=lerp(bl,F.pave[2]*k,pq);a2*=1-pq;}} // the pavement: the sill's gap, where the inflow sweeps the floor bare (Blake Plateau's, under the Gulf Stream at ~800 m), nodules speckling it
    if(sub>0.6&&light>0.7&&f[FI.nut]<0.5&&m>0.6&&lv===0){const q=(m-0.6)*4*light;r=lerp(r,0.85,q);g=lerp(g,0.42,q);bl=lerp(bl,0.5,q);a2*=1-q;} // lime on clear bright rock
    if(lv>0&&h<-3){const D=NL.dust,q=lv*D[3]*smooth(0.45,0.15,sl)*smooth(-3,-7,h);r=lerp(r,D[0]*k,q);g=lerp(g,D[1]*k,q);bl=lerp(bl,D[2]*k,q);} // v11.492: a tongue's level back is dusted, so it parts from its faces
    const yg=f[FI.young];if(yg>0.3){const q=smooth(0.3,0.8,yg);r=lerp(r,rock[0]*0.8*k,q*0.5);g=lerp(g,rock[1]*0.8*k,q*0.5);bl=lerp(bl,rock[2]*0.8*k,q*0.5);a2*=1-q*0.5;if(m>0.62&&lv<1){const rq=(m-0.62)*3*q*(1-lv);r=lerp(r,0.55,rq);g=lerp(g,0.28,rq);bl=lerp(bl,0.1,rq);a2*=1-rq;}} // young basalt, rust where the mat is
    const ht=f[FI.heat];if(ht>0){const c=ventHue(x,z,ht,true),q=c[3];if(q>0){r=lerp(r,c[0]*k,q);g=lerp(g,c[1]*k,q);bl=lerp(bl,c[2]*k,q);a2*=1-q;}} // v11.NNN: a hot spring's ground (ventHue, below); to v11.NNN a bright yellow in patches, from when there was a fissure
    if(h<RF.top&&h>-RF.red[3]){const o=reefAt(x,z,h,f);if(o.old>0){const cq=RF.crust[3]*o.old*(1-o.c),q=0.94*o.c,K=RF.col,w=o.k,T=reefHue(x,z,true),kc=RH.crust,kg=RH.ground,D=RH.dim;r=lerp(r,lerp(RF.crust[0],T[0]*D,kc)*k,cq);g=lerp(g,lerp(RF.crust[1],T[1]*D,kc)*k,cq);bl=lerp(bl,lerp(RF.crust[2],T[2]*D,kc)*k,cq);a2*=1-cq; // v11.404: the reef: the pink crust that cements it, and the living skin in the colour the eye sums it to, under the pieces and past them (coral.js)
      if(q>0){let cr=0,cg=0,cb=0;for(let i=0;i<5;i++){cr+=w[i]*K[i][0];cg+=w[i]*K[i][1];cb+=w[i]*K[i][2];}r=lerp(r,lerp(cr,T[0]*D,kg)*k,q);g=lerp(g,lerp(cg,T[1]*D,kg)*k,q);bl=lerp(bl,lerp(cb,T[2]*D,kg)*k,q);a2*=1-q;}}} // v11.443: in the colour of the stand that holds it (world.js reefHue)
    let mc=meadowCover(x,z,h,sl,f);if(mc>0&&GZ.paint&&f[FI.shel]>0)mc*=1-f[FI.shel]*gzCrop(x,z);if(mc>0){const pg=reefWeed(pigment(h,'green'),x,z,h,'green'),q=mc*MEADOW_K;r=lerp(r,pg[0]*MEADOW_C*k,q);g=lerp(g,pg[1]*MEADOW_C*k,q);bl=lerp(bl,pg[2]*MEADOW_C*k,q);a2*=1-q;} // the seagrass beds (v11.156, meadowCover below)
    // the shore (v11, PLANET Geology): the strand's sand from a little below the waterline, dark and wet at it; above the tide the dry strand, then bare
    // basalt: dark grey, and where it has weathered the iron in it has rusted (a lit red-brown that comes and goes with the noise). The rock's olive
    // film and spray bleach come from the band (scene.js), not from here. v11.305 (LAND.md "The strand"): the sand by what the shore is made of — to
    // v11.304 olivine green everywhere, Earth's exception (Papakolea's, a cinder cone's olivine), and with the band's olive film over it the strand read
    // as turf to the water. A young coast's sand is its own basalt, black (lava shattered in the surf, Kaimu's and Punalu'u's); an old one's the
    // reef's (the fringing reef the centuries grow sheds carbonate sand: Earth's older high islands' beaches are pale). By the surface's age (FI.age,
    // log₁₀ years): SHORE_SAND.age, black under its first, the reef's over its second
    if(h>-4){const S=SHORE_SAND,q=Math.max(L0,sq),L1=1-L0; // v11.396: the bare land is its own rock (rockAt), a little darker for its film; to v11.395 one grey
      const ks=smooth(-4,-1.5,h);r=lerp(r,lerp(S.black[0],S.reef[0],q)*k,ks);g=lerp(g,lerp(S.black[1],S.reef[1],q)*k,ks);bl=lerp(bl,lerp(S.black[2],S.reef[2],q)*k,ks);a2*=1-ks;
      const kw=smooth(-1.6,-0.6,h)*smooth(1.2,0.3,h),wk=lerp(S.wet[0],S.wet[1],q);r=lerp(r,r*wk,kw);g=lerp(g,g*wk,kw);bl=lerp(bl,bl*wk,kw); // wet: darker by the water it holds
      const kd=smooth(1.5,4,h),dk=lerp(S.dry[0],S.dry[1],q);r=lerp(r,r*dk,kd);g=lerp(g,g*dk,kd);bl=lerp(bl,bl*dk,kd); // dry: paler
      // v11.294 (LAND.md "The ground's age"; world.js AGE_C): the rock by what has grown on it — fresh lava black to the shore and no soil on young ground, the crusts' brown, grey or olive by the rain,
      // the weathered basalt and its rust as before, red clay where the soil is old and leached — the development woodAt reads (the age alone below
      // the spray's reach, where it reads none). The wood's call comes first for it; it writes only the shell (wo) and _wd
      const wl=h>WOOD.spray[0],wc=wl?woodAt(x,z,h,sl,f,wo,n*4):0,dv=wl?_wd.dev:f[FI.age],A=AGE_C,qf=smooth(A.fresh[0],A.fresh[1],dv),qc=A.crustK*smooth(A.crust[0],A.crust[1],dv)*smooth(A.crust[3],A.crust[2],dv),qo=smooth(A.old[0],A.old[1],dv);
      const kl=Math.max(smooth(SHORE_SAND.top[0],SHORE_SAND.top[1],h+SHORE_SAND.steep[1]*Math.max(0,sl-SHORE_SAND.steep[0])), /* v11.477: the strand has a top (SHORE_SAND.top) */smooth(A.soil[0],A.soil[1],dv)*smooth(1.5,4,h)),kr=smooth(0.55,0.8,fbm(x*0.05+21,z*0.05+8,2))*0.7;
      let lr=lerp(rock[0]*0.9,0.44,kr*L1),lg=lerp(rock[1]*0.85,0.28,kr*L1),lb=lerp(rock[2]*0.77,0.18,kr*L1); // rust, the noise's
      if(qc>0){const rn=wl?_wd.r:0,c1=smooth(A.crustR[0],A.crustR[1],rn),c2=smooth(A.crustR[1],A.crustR[2],rn),cr=lerp(lerp(A.patina[0],A.lichen[0],c1),A.moss[0],c2),cg=lerp(lerp(A.patina[1],A.lichen[1],c1),A.moss[1],c2),cb=lerp(lerp(A.patina[2],A.lichen[2],c1),A.moss[2],c2);
        lr=lerp(lr,cr,qc);lg=lerp(lg,cg,qc);lb=lerp(lb,cb,qc);}
      if(qo*L1>0){const qo1=qo*L1;lr=lerp(lr,A.clay[0],qo1);lg=lerp(lg,A.clay[1],qo1);lb=lerp(lb,A.clay[2],qo1);}
      if(qf>0){lr=lerp(lr,A.lava[0],qf);lg=lerp(lg,A.lava[1],qf);lb=lerp(lb,A.lava[2],qf);}
      if(yg>CINDER.y[0]&&L0<0.5){const cn=CINDER.k*smooth(CINDER.y[0],CINDER.y[1],yg)*smooth(CINDER.n[0],CINDER.n[1],fbm(x*CINDER.f+71,z*CINDER.f+13,3));if(cn>0){lr=lerp(lr,CINDER.c[0],cn);lg=lerp(lg,CINDER.c[1],cn);lb=lerp(lb,CINDER.c[2],cn);}} // v11.396: cinder
      TC_L[0]=dv;if(wl){TC_L[1]=_wd.r;TC_L[2]=wc;TC_L[3]=_wd.cl;TC_L[4]=_wd.hi;TC_L[5]=_wd.bog;TC_L[6]=_wd.wind;}fr=qf*kl;
      r=lerp(r,lr*k,kl);g=lerp(g,lg*k,kl);bl=lerp(bl,lb*k,kl);a2*=1-kl;
      // the wood (v11.180, world.js woodAt): under a canopy the floor is its litter; on open ground the rain's turf — the tussock and the scrub as the eye
      // sums them past their draw distance, green where it rains and hay where it does not — as the seagrass beds are painted under theirs (v11.156);
      // v11.294 the turf as far as the ground's development has brought it (_wd.site), and a bog's mats over it
      if(wl){const C=WOOD_C,gk=_wd.site*(1-wc)*C.grassK,fk=wc*C.floorK,bq=_wd.bog*A.bogK*(1-wc);
        if(gk>0){const T=zoneTint(TURF_C,TC_L,0,TC_T);r=lerp(r,T[0]*k,gk);g=lerp(g,T[1]*k,gk);bl=lerp(bl,T[2]*k,gk);} // v11.296: the zones' shifts as the ground cover takes them (grow.js zoneTint): darker and mossed in the cloud band, grey over the inversion
        if(bq>0){r=lerp(r,A.bog[0]*k,bq);g=lerp(g,A.bog[1]*k,bq);bl=lerp(bl,A.bog[2]*k,bq);}
        if(fk>0){r=lerp(r,C.floor[0]*k,fk);g=lerp(g,C.floor[1]*k,fk);bl=lerp(bl,C.floor[2]*k,fk);}}
      else if(wo){wo[n*4]=0;wo[n*4+1]=0;wo[n*4+2]=1;wo[n*4+3]=0;}
      if(lv>0){const ld=k*lfDark(x,z);r=lerp(r,rock[0]*ld,lv);g=lerp(g,rock[1]*ld,lv);bl=lerp(bl,rock[2]*ld,lv);a2*=1-lv;}} // v11.492: new lava is its own black, wet or dry, under every other rule of the shore (region.js NL)
    else if(wo){wo[n*4]=0;wo[n*4+1]=0;wo[n*4+2]=1;wo[n*4+3]=0;}
    const q=smooth(0.9,1.9,sl)*(1-fr); // v11.295: a young flow's front is its own black rock, not the grey of a cliff
    {const rk=lv>0?k*lerp(1,lfDark(x,z),lv):k;r=lerp(r,rock[0]*rk,q);g=lerp(g,rock[1]*rk,q);bl=lerp(bl,rock[2]*rk,q);a2*=1-q;}
    if(h>4&&sl>0.7){const w=lfOld(x,z,h)*(1-Math.max(fr,lv))*smooth(0.7,1.4,sl);if(w>0){r=lerp(r,LF_OLD[0]*k,w);g=lerp(g,LF_OLD[1]*k,w);bl=lerp(bl,LF_OLD[2]*k,w);a2*=1-w;}} // v11.492: the old wall the lava fell down (lavafalls.js)
    // the crust (v11.97, DEEP §2): iron-manganese grows on rock left bare in oxic water, 1-5 mm a million years, thickest in the crust zone
    // just under the oxygen minimum — so old rock below the light darkens with depth; fresh flows (young) carry none. Ours is 3 Ma: a stain
    const cq=smooth(0.4,0.05,f[FI.young])*smooth(-250,-900,h)*Math.max(smooth(0.55,0.8,sub),q)*0.6;
    if(cq>0){r=lerp(r,FLOOR_COL.crust[0]*k,cq);g=lerp(g,FLOOR_COL.crust[1]*k,cq);bl=lerp(bl,FLOOR_COL.crust[2]*k,cq);a2*=1-cq;}
    tc[n*3]=r;tc[n*3+1]=g;tc[n*3+2]=bl;
    // v11.400: the same spot's colour were it all sand, and were it all rock (TC_G): the ground's shader draws the one or the other, with a line between (scene.js SRL)
    const G=TC_G;G[0]=r;G[1]=g;G[2]=bl;G[3]=r;G[4]=g;G[5]=bl;if(a2>0){if(sub>1/3){G[0]+=(SAND_T[0]*k-r0)*a2;G[1]+=(SAND_T[1]*k-g0)*a2;G[2]+=(SAND_T[2]*k-b0)*a2;}
      if(sub<SRL.rub){const R2=bare?U[2]:rockAt(h,f),j=bare?1:RUBBLE[1];G[3]+=(R2[0]*j*k-r0)*a2;G[4]+=(R2[1]*j*k-g0)*a2;G[5]+=(R2[2]*j*k-b0)*a2;}}
}
// The far terrain's twin of a cell (v11.323; the person, 12 Dec 2026, from 500 m: "you can see a line there that is essentially the rendering of higher
// res or fidelity ground"). far.js's region mesh is every FS-th vertex of this grid, coloured with the slope over its own step (FSTEP), so small steep
// faces the cell reads as rock (fixF) are sand there, and its relief is the coarse triangles'. From high up the loaded block was a square of mottled,
// greyer ground with an edge. Here, for every vertex of the cell, what the far mesh is at that point — its height, colour and normal, interpolated over
// its own triangles (a, c, b and b, c, d: the diagonal from (i+1, j) to (i, j+1)) from samples taken as far.js takes them — so the terrain's shader can
// hand the cell over to it before the block's edge (scene.js FAR_TWIN): at the edge the two are the same surface. Normals by central differences
// (three's are the triangles' area-weighted mean: the light differs by a hair at the edge, never the shape or the colour).
const FT_F=new Float32Array(NF),FT_C=new Float32Array(3);
function farTwin(ch){const fq=CH_RES/FS,M=fq+1,hh=new Float32Array((M+2)*(M+2)),fc=new Float32Array(M*M*3),fn=new Float32Array(M*M*3);
  const gx=a=>(ch.i*CH_RES+a*FS)*STEP-HALF,gz=b=>(ch.j*CH_RES+b*FS)*STEP-HALF;
  const cc=CC.on&&ch.x0<CC_B[2]&&ch.x0+CELL>CC_B[0]&&ch.z0<CC_B[3]&&ch.z0+CELL>CC_B[1];if(cc)CC_OFF=2; // v11.NNN: on the column coast the far land's ground is its own (region.js ccAt)
  for(let b=-1;b<=M;b++)for(let a=-1;a<=M;a++)hh[(b+1)*(M+2)+a+1]=!cc&&a>=0&&a<M&&b>=0&&b<M?ch.hg[b*FS*GR+a*FS]:sampleH(gx(a),gz(b));
  for(let b=0;b<M;b++)for(let a=0;a<M;a++){const k=(b+1)*(M+2)+a+1,n=b*M+a,x=gx(a),z=gz(b),dx=(hh[k+1]-hh[k-1])/(2*FSTEP),dz=(hh[k+M+2]-hh[k-M-2])/(2*FSTEP),sl=Math.hypot(dx,dz);
    sample(x,z,FT_F);GZ.paint=true;terrainColor(x,z,hh[k],fixF(FT_F,sl),sl,FT_C,0,null);GZ.paint=false;fc[n*3]=FT_C[0];fc[n*3+1]=FT_C[1];fc[n*3+2]=FT_C[2];
    const l=Math.sqrt(dx*dx+1+dz*dz);fn[n*3]=-dx/l;fn[n*3+1]=1/l;fn[n*3+2]=-dz/l;}CC_OFF=0;
  const H=(a,b)=>hh[(b+1)*(M+2)+a+1],K=FS*FM;
  return (ii,jj,f,nn,n)=>{const a=Math.min((ii/K)|0,fq-1),b=Math.min((jj/K)|0,fq-1),u=ii/K-a,v=jj/K-b; // (ii, jj): a point of the fine grid (v11.400; the 4.5 m one's to v11.398), its numbers put in f and nn at n
    let p,q,r,wp,wq,wr;if(u+v<=1){p=b*M+a;q=b*M+a+1;r=(b+1)*M+a;wp=1-u-v;wq=u;wr=v;}else{p=(b+1)*M+a+1;q=(b+1)*M+a;r=b*M+a+1;wp=u+v-1;wq=1-u;wr=1-v;}
    const hp=H(p%M,(p/M)|0),hq=H(q%M,(q/M)|0),hr=H(r%M,(r/M)|0);f[n*4]=hp*wp+hq*wq+hr*wr;
    for(let c=0;c<3;c++){f[n*4+1+c]=fc[p*3+c]*wp+fc[q*3+c]*wq+fc[r*3+c]*wr;nn[n*3+c]=fn[p*3+c]*wp+fn[q*3+c]*wq+fn[r*3+c]*wr;}};}
// a generator (v11.12): the colouring is 2401 vertices with three or four fbm each, ~10 ms in one step against a 6 ms budget; eight rows a step
const FAN_=new Int32Array(9); // a square's rim
function* buildTerrain(ch,fine){const {S:FS_,Q:FQ_,H:FH_,V:FV_}=fine;
  const N2=GR*GR,tc=new Float32Array(N2*3),tw=ch.landN?new Float32Array(N2*4):null,g2=new Float32Array(N2*6); // tw (v11.180): the wood's shell, only on a cell with land; g2 (v11.400): each point's colour as sand and as rock (TC_G)
  const hg=ch.hg,ring=new Map(),hAt1=(ii,jj)=>{if(ii>=0&&ii<GR&&jj>=0&&jj<GR)return hg[jj*GR+ii];const k=(jj+1)*64+ii+1;let h=ring.get(k);if(h===undefined){h=sampleH((ch.i*CH_RES+ii)*STEP-HALF,(ch.j*CH_RES+jj)*STEP-HALF);ring.set(k,h);}return h;}; // the ground at a point of the grid, or one past the cell's edge (196 of them, asked once)
  ch.lz=ch.landN?new Float32Array(N2*LZN):null; // v11.296: the land's state a vertex (TC_L), for the ground cover (v11.295: the development alone, ch.dv)
  for(let jj=0;jj<GR;jj++){for(let ii=0;ii<GR;ii++){
    const n=jj*GR+ii,x=(ch.i*CH_RES+ii)*STEP-HALF,z=(ch.j*CH_RES+jj)*STEP-HALF;
    const f=ch.fg.subarray(n*NF,(n+1)*NF),s0=f[FI.sub],sl=Math.hypot((hAt1(ii+1,jj)-hAt1(ii-1,jj))/(2*STEP),(hAt1(ii,jj+1)-hAt1(ii,jj-1))/(2*STEP));f[FI.sub]=FS_[jj*FM*FG1+ii*FM];GZ.paint=true;terrainColor(x,z,ch.hg[n],fixF(f,sl),sl,tc,n,tw);GZ.paint=false;f[FI.sub]=s0;g2.set(TC_G,n*6);if(ch.lz)ch.lz.set(TC_L,n*LZN); // v11.400: by the slope there, the next cell's ground asked past the edge, so the two sides are one colour; ch.slope, which the species are placed by, stops a point short of it
  }if(jj%8===7)yield;}
  // ambient occlusion by the shape of the ground (v11.13): a vertex lower than the mean of its four neighbours at one and two grid steps
  // (4.5 and 9 m) is in a gully or at the foot of a wall and darkens by up to 30%; one higher (a ridge, a crest) lightens by half as much.
  // The cell's own grid; the one-step term reads sample() for the neighbour beyond the edge so both sides of a boundary compute the
  // same number (196 samples a cell, ~7 ms, spread through the yields); the two-step term carries the slope on past the grid (its weight is small).
  // The far terrain has no cavity term: at the loaded boundary the fog leaves 4% of it.
  const G1=GR-1,hAt2=(ii,jj)=>ii<0?2*hg[jj*GR]-hg[jj*GR-ii]:ii>G1?2*hg[jj*GR+G1]-hg[jj*GR+2*G1-ii]:jj<0?2*hg[ii]-hg[-jj*GR+ii]:jj>G1?2*hg[G1*GR+ii]-hg[(2*G1-jj)*GR+ii]:hg[jj*GR+ii]; // v11.395: past the edge the slope runs on, so both sides of a boundary say the same; to v11.394 the edge's own height, and on a steep face a cell's rim was darker or lighter by up to a tenth: a line down the wall
  for(let jj=0;jj<GR;jj++){for(let ii=0;ii<GR;ii++){const n=jj*GR+ii,h=hg[n];
    const c1=h-(hAt1(ii-1,jj)+hAt1(ii+1,jj)+hAt1(ii,jj-1)+hAt1(ii,jj+1))*0.25,c2=h-(hAt2(ii-2,jj)+hAt2(ii+2,jj)+hAt2(ii,jj-2)+hAt2(ii,jj+2))*0.25,cav=c1*0.7+c2*0.15;
    const ao=cav<0?1-Math.min(0.3,-cav*0.14):1+Math.min(0.12,cav*0.06);for(let c=0;c<6;c++)g2[n*6+c]*=ao;}if(jj%8===7)yield;}
  const far=farTwin(ch);yield; // v11.323: the far terrain's own height, colour and normal under each vertex, for the hand-over at the loaded block's edge (scene.js FAR_TWIN)
  // The mesh (v11.400): a flat square two triangles, one that bends a fan round its middle, one asked finely the whole fine grid, its rim drawn with the points its sides have. A side's own points alone say which it has, so no gap opens between
  // two squares; on a cell's edge the middle is always there, for the neighbour cell cannot be asked
  const hf=ch.hf,W=FG1,IX=new Int32Array(W*W).fill(-1),VL=[],idx=[],at=n=>{let k=IX[n];if(k<0){k=IX[n]=VL.length;VL.push(n);}return k;},tri=(p,q,r)=>{idx.push(at(p),at(q),at(r));},kink=(n,p,q)=>Math.abs(hf[n]-(hf[p]+hf[q])/2)>FINE.flat||Math.abs(FS_[n]-(FS_[p]+FS_[q])/2)>FINE.sub,Q1=(i,j)=>i>=0&&j>=0&&i<CH_RES&&j<CH_RES&&FQ_[j*CH_RES+i]===1;
  const side=(i,j,v)=>{if(v?FV_[j*GR+i]:FH_[j*CH_RES+i])return 2;if(v?i===0||i===CH_RES:j===0||j===CH_RES)return 1;const n=j*4*W+i*4,d=v?W:1;return Q1(i,j)||(v?Q1(i-1,j):Q1(i,j-1))||kink(n+2*d,n,n+4*d)?1:0;}; // a side's points between its ends: 3, the middle, none
  for(let j=0;j<CH_RES;j++){for(let i=0;i<CH_RES;i++){const n=j*4*W+i*4,s0=side(i,j,0),s1=side(i+1,j,1),s2=side(i,j+1,0),s3=side(i,j,1),c=n+2*W+2,A=n,B=n+4,C=n+4*W,D=C+4;
    if(!Q1(i,j)){if(s0+s1+s2+s3===0&&!kink(c,A,D)&&!kink(c,B,C)){tri(A,C,B);tri(B,C,D);continue;} // the diagonal the far mesh has
      const F=FAN_;let m=0;F[m++]=A;if(s3)F[m++]=n+2*W;F[m++]=C;if(s2)F[m++]=C+2;F[m++]=D;if(s1)F[m++]=B+2*W;F[m++]=B;if(s0)F[m++]=n+2;for(let k=0;k<m;k++)tri(c,F[k],F[(k+1)%m]);continue;}
    for(let v=1;v<3;v++)for(let u=1;u<3;u++){const p=n+v*W+u;if(u===v){tri(p,p+W,p+W+1);tri(p,p+W+1,p+1);}else{tri(p,p+W,p+1);tri(p+1,p+W,p+W+1);}} // the inner four, their diagonals to the middle
    const rim=(o,e,q,s)=>{const i1=o+e+q,i2=i1+e,i3=i2+e,o2=o+2*e,o4=o+4*e;if(s===2){tri(o,i1,o+e);tri(o+e,i1,o2);tri(o2,i3,o+3*e);tri(o+3*e,i3,o4);}else{tri(o,i1,o2);tri(o2,i3,o4);}tri(o2,i1,i2);tri(o2,i2,i3);}; // from o along e, the inside at q: wound for a side whose inside is to the left
    rim(n,1,W,s0);rim(B,W,-1,s1);rim(D,-1,-W,s2);rim(C,-W,1,s3);}if(j%8===7)yield;}
  const nv=VL.length,pos=new Float32Array(nv*3),nor=new Int16Array(nv*4),fh=new Float32Array(nv),fc=new Uint8Array(nv*4),fnn=new Int16Array(nv*4),FT=new Float32Array(4),FTN=new Float32Array(3),wv=tw?new Float32Array(nv*4):null,gs=new Uint8Array(nv*4),gr=new Uint8Array(nv*4),
    wH=(a,b)=>sampleH((ch.i*FN+a)*FSTP-HALF,(ch.j*FN+b)*FSTP-HALF),GD=new Float32Array(W*W*2).fill(NaN),GR2=[0,0],grad=(a,b)=>{const n=b*W+a;if(GD[n*2]===GD[n*2]){GR2[0]=GD[n*2];GR2[1]=GD[n*2+1];return;} // the ground's rise at a point, along x and z, by the points 1.1 m either way at the finest and 2.2 at the rest. Across the cell's own edge the world is asked and not the grid, whose unasked points the cell on the other side does not have: the two agree
      const d=(a|b)&1?1:2,k=1/(2*d*FSTP);GR2[0]=GD[n*2]=(a===0||a===FN?wH(a+d,b)-wH(a-d,b):hf[n+d]-hf[n-d])*k;GR2[1]=GD[n*2+1]=(b===0||b===FN?wH(a,b+d)-wH(a,b-d):hf[n+d*W]-hf[n-d*W])*k;},
    soft=(a,b)=>{const n=b*W+a,x=a>0&&a<FN,z=b>0&&b<FN,S=FS_,u=W*2,c=S[n];return x&&z?(4*c+2*(S[n-2]+S[n+2]+S[n-u]+S[n+u])+S[n-u-2]+S[n-u+2]+S[n+u-2]+S[n+u+2])/16:x?(2*c+S[n-2]+S[n+2])/4:z?(2*c+S[n-u]+S[n+u])/4:c;}, // the substrate eased over the points 2.2 m round it: one that turned from sand to rock between two points gave a line that went by the grid, a saw's teeth. On the cell's edge by the edge's own points, which the cell across has too
    RK=new Float32Array(W*W).fill(-1),r2=(a,b)=>{const n=b*W+a;if(RK[n]<0){grad(a,b);RK[n]=Math.max(soft(a,b),smooth(0.35,0.8,Math.hypot(GR2[0],GR2[1])));}return RK[n];},
    rk=(a,b)=>{const u=a&1,v=b&1;return u&&v?(r2(a-1,b-1)+r2(a+1,b-1)+r2(a-1,b+1)+r2(a+1,b+1))/4:u?(r2(a-1,b)+r2(a+1,b))/2:v?(r2(a,b-1)+r2(a,b+1))/2:r2(a,b);}; // how much of a point is rock, by the points 2.2 m apart and the straight line between them: read at 1.1 m the line between sand and rock had a tooth to every square
  // v11.400: where there is a margin for a line (SRL.edge): the ground turning from sand to rock over a few metres, or a slope steep enough to be bare. Where it idles between the two, half of each over a hundred metres of floor, there is none to draw, and the line's own
  // unevenness cut puddles out of it (the person, 28 Dec 2026). Past the cell's edge the world is asked, so the cell across has the same
  const GE=new Float32Array(GR*GR).fill(0.5),so=(i,j)=>{if(i>=0&&j>=0&&i<GR&&j<GR)return FS_[j*FM*W+i*FM];sample((ch.i*CH_RES+i)*STEP-HALF,(ch.j*CH_RES+j)*STEP-HALF,FF_);return Math.fround(FF_[FI.sub]);};
  for(let j=0;j<GR;j++)for(let i=0;i<GR;i++){const n=j*GR+i,s=so(i,j);if(ch.hg[n]>-1.5){GE[n]=0;continue;}const e=Math.hypot(so(i+1,j)-so(i-1,j),so(i,j+1)-so(i,j-1))/(2*STEP);let g=1;if(s>=0.2&&s<=0.8){grad(i*FM,j*FM);g=Math.max(smooth(SRL.steep[0],SRL.steep[1],Math.hypot(GR2[0],GR2[1])),smooth(SRL.edge[0],SRL.edge[1],e));}GE[n]=g*(0.5+0.5*smooth(SRL.hard[0],SRL.hard[1],e));}yield; // v11.401: above a half, how quickly the one gives way to the other there, for how ragged the line is (SRL.rag)
  for(let k=0;k<nv;k++){const n=VL[k],a=n%W,b=(n/W)|0;grad(a,b);const nx=-GR2[0],nz=-GR2[1],l=1/Math.sqrt(nx*nx+nz*nz+1);
    pos[k*3]=(ch.i*FN+a)*FSTP-HALF-ch.ox;pos[k*3+1]=hf[n];pos[k*3+2]=(ch.j*FN+b)*FSTP-HALF-ch.oz;nor[k*4]=32767*nx*l;nor[k*4+1]=32767*l;nor[k*4+2]=32767*nz*l;
    const i=Math.min(a>>2,CH_RES-1),j=Math.min(b>>2,CH_RES-1),u=a/4-i,v=b/4-j,p=j*GR+i,w0=(1-u)*(1-v),w1=u*(1-v),w2=(1-u)*v,w3=u*v,mix=(T,s,c)=>T[p*s+c]*w0+T[(p+1)*s+c]*w1+T[(p+GR)*s+c]*w2+T[(p+GR+1)*s+c]*w3; // the colours between the 4.5 m points, as a triangle would have them
    const sh=ch.rf?255*Math.min(rbAt((ch.i*FN+a)*FSTP-HALF,(ch.j*FN+b)*FSTP-HALF).shade,rlAt((ch.i*FN+a)*FSTP-HALF,(ch.j*FN+b)*FSTP-HALF).shade,cbAt((ch.i*FN+a)*FSTP-HALF,(ch.j*FN+b)*FSTP-HALF).shade,nlShade((ch.i*FN+a)*FSTP-HALF,(ch.j*FN+b)*FSTP-HALF)):255;for(let c=0;c<3;c++){gs[k*4+c]=clamp(mix(g2,6,c)*sh/SRL.max,0,255);gr[k*4+c]=clamp(mix(g2,6,c+3)*sh/SRL.max,0,255);} // sh (v11.438): the light left under a block's ledges
    gs[k*4+3]=255*rk(a,b);gr[k*4+3]=128+127*mix(GE,1,0);if(wv){const q=w0>=w1&&w0>=w2&&w0>=w3?p:w1>=w2&&w1>=w3?p+1:w2>=w3?p+GR:p+GR+1;for(let c=0;c<3;c++)wv[k*4+c]=mix(tw,4,c);wv[k*4+3]=tw[q*4+3];} // the canopy's colour is three bytes in a number (world.js woodAt): the nearest point's
    far(a,b,FT,FTN,0);fh[k]=FT[0];for(let c=0;c<3;c++){fc[k*4+c]=clamp(FT[c+1]*255/SRL.max,0,255);fnn[k*4+c]=32767*FTN[c];}if(k%1500===1499)yield;}
  const tg=new THREE.BufferGeometry(),set=(n,a,s)=>tg.setAttribute(n,new THREE.BufferAttribute(a,s,!(a instanceof Float32Array)));
  tg.setIndex(new THREE.BufferAttribute(nv>65535?new Uint32Array(idx):new Uint16Array(idx),1));set('position',pos,3);set('normal',nor,4);set('aFarH',fh,1);set('aFarC',fc,4);set('aFarN',fnn,4);set('aSand',gs,4);set('aRock',gr,4);if(wv)set('aWood',wv,4);tg.computeBoundingSphere();
  const m=shadowCaster(new THREE.Mesh(tg,TERRAIN_MAT),TERRAIN_MAT);ch.group.add(m);ch.meshes.push(m);ch.terrain=m;ch.gix=IX;ch.loose=[];ch.ground=null; // gix, loose (v11.472): which point of the fine grid is which of the mesh's, and what lies loose on it, for the banks (sanded.js), which take both and leave neither; a caster into the world's map when FX.ground (v11.30)
}
function makeInstanced(ch,rng,geo,mat,tints,list,dip,vars,f){
  if(f&&f.gp&&geo===f.geo){geo=f.gp;mat=f.mp;} // the species' variants pulled (v11.187, VPULL below): its pool and a padded species' cell mesh alike
  if(f&&!dip&&mat!==GLOW){if(f.split&&geo===f.gp)poolSplit(ch,rng,tints,list,f,geo,mat,vars);else poolAdd(poolFor(f,geo,mat,vars,!!mat.sway),ch,rng,tints,list,mat);return null;} // v11.52: one mesh per species across the loaded cells (the pools, below); since v11.187 the card species too (far.js FAR_IMP: their blocks hide by the cell's sight and FLORA_FAR edge, as their cell meshes did); a padded one (aDip, physics.js) and the glow clouds keep a mesh per cell
  const cur=!!mat.sway; // a sway material reads aCur: the current at every instance's base (scene.js LEAN)
  if(dip||vars||cur)geo=geo.clone(); // per-cell instance attributes need the cell's own copy (disposed with the cell)
  if(dip)geo.setAttribute('aDip',new THREE.InstancedBufferAttribute(new Float32Array(list.length),1)); // rafts: a per-instance dip the pads sink by under a body (physics.js updatePads)
  if(vars)geo.setAttribute('aVar',new THREE.InstancedBufferAttribute(Float32Array.from(list.map(p=>p.v)),1)); // which of the species' three variants this instance shows (grow.js)
  if(cur){const a=new Float32Array(list.length*2),b=new Float32Array(list.length*2);
    for(let i=0;i<list.length;i++){const p=list[i];if(p.y>0.5||mat.land)continue;steadyOf(ch,p.x,p.z,p.y+8,CURV);a[i*2]=CURV.x;a[i*2+1]=CURV.z;tidalAt(p.x,p.z,CURV);b[i*2]=CURV.x;b[i*2+1]=CURV.z;} // nothing on land (the tussock) leans to the water
    geo.setAttribute('aCur',new THREE.InstancedBufferAttribute(a,2));geo.setAttribute('aTide',new THREE.InstancedBufferAttribute(b,2));} // the steady current and the tidal stream at full flood (world.js): the shader sums them with the tide's rate
  const im=new THREE.InstancedMesh(geo,mat,list.length);im.frustumCulled=false;cutFit(mat,f&&f.geo||geo);const col=new THREE.Color(); // cutFit (v11.211, scene.js): the material's reach for the off-screen exit — the packed geometry's, a pulled one's own carries no places
  for(let i=0;i<list.length;i++){im.setMatrixAt(i,list[i].m);const e=list[i].m.elements,a=im.instanceMatrix.array;a[i*16+12]=e[12]-ch.ox;a[i*16+14]=e[14]-ch.oz;let tc=list[i].tint||tints[Math.floor(rng()*tints.length)];if(tints===ROCKT)tc=rockTint(tc,ch.h(e[12],e[14]),ch.f(e[12],e[14]));const q=list[i].chem;if(q)tc=[lerp(tc[0],q[0],q[3]),lerp(tc[1],q[1],q[3]),lerp(tc[2],q[2],q[3])];const ja=0.85+rng()*0.25,jb=0.85+rng()*0.25,jc=0.85+rng()*0.25,gr=mat===MATROCK;col.setRGB(tc[0]*ja,tc[1]*(gr?ja:jb),tc[2]*(gr?ja:jc));im.setColorAt(i,col);} /* v11.395: basalt varies in how dark it is, not in hue (gr): a jitter for each channel apart made the slabs pink, green and blue */ // chem (v11.67): the place's stain over the pick (grow.js tintBy), before the jitter
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;ch.group.add(im);ch.meshes.push(im);if(mat!==GLOW){ch.flora.push(im);shadowCaster(im,mat,ch.sphere);}return im; // the glow clouds stay lit at any range (and cast nothing); everything else hides past FLORA_FAR (cullChunks) and casts into the world's map (v11.30)
}
// ---------- the flora pools (v11.52): one instanced mesh per species across every loaded cell ----------
// Measured 15 Sep 2026 in the app's browser at the forest's edge (147,-3,-443), the loop driven by hand with a gl.finish after each render: of 430
// draws 268 were cell flora at one InstancedMesh per species per cell, the frame was the CPU submitting them (8 µs a draw here, 13 in the
// person's browser: their render 5.8 ms of a 7.3 ms frame) and the GPU idled half a millisecond after the last one; hiding 2.4M triangles of
// reef animals saved 0.3 ms, a quarter of the pixels 0.4, the caustics, the shadows' taps, the shafts and the refraction nothing. So the draw
// count is the frame, and it scales as species × visible cells (DESIGN Performance, 13 Sep). Now a species without a card or a pad draws
// once for all loaded cells: a cell writes its instances into the species' pool as one block (the same rng, the same matrices, tints and
// per-instance attributes as the per-cell mesh had) and takes them out on unload by moving the tail down; only the written range is
// uploaded (updateRange). A cell out of view or past FLORA_FAR is hidden by its block's flags (aHide, v11.125, poolCull below); inside it each
// instance fades out over FLORA_FADE and is gone past FLORA_FAR (scene.js farCut) — the rock, the fans and the stipeling too since v11.155 (to
// v11.154 they had no cut, and a whole cell of them appeared at once when its nearest edge came within FLORA_FAR).
// The card species (FAR_IMP: the stipe, bladder, tidetree; `f.card`) kept a mesh per cell to v11.186 because their cards take over per cell — since v11.125
// a pool hides a cell's block by the same rule a cell mesh followed (seen, and its nearest edge within FLORA_FAR), so since v11.187 they are pooled: at the
// shore 26 draws were theirs, now 3. The buttons and rafts keep aDip per cell (physics.js updatePads), the glow clouds their GLOW mesh. A pool grows by doubling into a fresh geometry
// clone (the old one disposed, so no GL buffer is left behind); it casts into the world's shadow map whole (scene.js updateShadowS) with a
// bounds sphere that covers the island and never camS's box 500 km up.
// ---------- local origins (v11.110, GLOBE §10.1: the engine before the province) ----------
// The GPU works in float32: a vertex written at x = 70,000 m holds it to 8 mm, at 300 km to 3 cm, and the model-view product cancels the
// camera's large translation against it there, so the error shows as the ground swimming a few millimetres or centimetres as the camera moves.
// three composes an object's model-view matrix in doubles, so an object placed at a large position with small vertices loses nothing. So every
// mesh that held world coordinates holds them local to its own corner and is placed there: a cell's group at the cell's corner (its terrain,
// its own flora, its structures' shadow proxies, its plumes, its falls), a far region's at the region's (its terrain and apron, structures and
// cards), each horizon member at a lattice point by it (horizon.js); and the flora pools, which span the loaded cells, relative to a render
// origin (ORIGIN.x, z) that re-snaps to the camera's ORIGIN.grid square once it is ORIGIN.snap away (every pooled instance's translation
// shifted once, poolSnap). Each local number is taken from the double the world one was, not from the stored float. The shaders need nothing:
// the fog's world position is the camera's plus the view-space offset (scene.js fog_vertex), the texels' and the sway's go through modelMatrix.
// ORIGIN.on false writes world coordinates as before (test/origins.js compares the two).
const ORIGIN={on:true,x:0,z:0,snap:4000,grid:1000};
// the variants pulled (v11.187, grow.js VPULL, scene.js VPULL_GLSL): once FLORA is whole (reef.js appends to it), every species' variants into one
// float texture and each species its pulled geometry (f.gp) and material (f.mp), which makeInstanced draws in place of f.geo and f.mat. WebGL2 only.
// And a species whose variants are uneven (v11.242, grow.js VSPLIT) its light pool's geometry, f.split.geo: the light variants' largest count, the same stride
// — not one with a light copy on this tier (v11.241): its far instances draw the copy, and the near few would buy two draws more for ×0.9–1.0.
const VPULL_N=(function(){if(!VPULL.on||!GL2||!THREE.FloatType)return 0;const LE=FLORA.filter(f=>f.geoL).map(f=>({geo:f.geoL,lodOf:f,midOf:null})).concat(FLORA.filter(f=>f.geoM).map(f=>({geo:f.geoM,lodOf:null,midOf:f}))),pk=vpullPack(FLORA.concat(LE,CORAL)); // v11.241: the light copies' variants in the same texture, each its own entry
  const t=new THREE.DataTexture(pk.data,VPULL.row*3,pk.rows,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;t.clone=function(){return this;};VPULL_TEX=t;
  for(const [f,a] of pk.at){const o=/** @type {any} */(f).lodOf,om=/** @type {any} */(f).midOf;if(om){om.gpM=vpullGeo(a);}else if(o){o.gpL=vpullGeo(a);o.mpL=plodMat(o.mat);}else{f.gp=vpullGeo(a);if(f.ix)f.gp.setIndex(f.ix);f.mp=vpullMat(f.mat);if(f.geoL)plodMat(f.mat);const s=f.geoL?null:vsplitOf(a);if(s)f.split={geo:vpullGeo(a,s.n),heavy:s.heavy,key:{id:f.id+' (light)'}};}}return pk.at.size;})(); // the species pulled; a copy's material made beside its twin (v11.241): r128 sorts these draws by the material's id, so the two draw together, one program
const POOLS=new Map(),poolGroup=new THREE.Group();scene.add(poolGroup); // entry → pool (the group at the render origin, v11.110)
function poolSnap(px,pz){if(!ORIGIN.on||(Math.abs(px-ORIGIN.x)<ORIGIN.snap&&Math.abs(pz-ORIGIN.z)<ORIGIN.snap))return false; // the render origin to the camera's square; every pooled instance moved by the change
  const nx=Math.round(px/ORIGIN.grid)*ORIGIN.grid,nz=Math.round(pz/ORIGIN.grid)*ORIGIN.grid,dx=nx-ORIGIN.x,dz=nz-ORIGIN.z;
  for(const P of POOLS.values()){const M=P.im.instanceMatrix.array;for(let k=0;k<P.n;k++){M[k*16+12]-=dx;M[k*16+14]-=dz;}if(P.n)poolTouch(P,0,P.n);}
  ORIGIN.x=nx;ORIGIN.z=nz;poolGroup.position.set(nx,0,nz);poolGroup.updateMatrixWorld(true);return true;}
// a cell's or a region's group at its corner (ORIGIN.on), and an instanced mesh's translations made local from the doubles they came from
function originOf(x0,z0){return ORIGIN.on?[x0,z0]:[0,0];}
function instLocal(im,list,ox,oz,get){const a=im.instanceMatrix.array;for(let i=0;i<list.length;i++){const e=get(list[i]).elements;a[i*16+12]=e[12]-ox;a[i*16+14]=e[14]-oz;}}
const POOL_SPHERE=new THREE.Sphere(new THREE.Vector3(0,0,0),2*Math.max(-WX0,WX1,-WZ0,WZ1)+2000);
function poolFor(f,geo,mat,vars,cur,key){const K=key||f;let P=POOLS.get(K);if(P)return P;P={f:f,src:geo,mat:mat,vars:!!vars,cur:cur,cap:0,n:0,nVis:0,nDraw:0,calm:0,blocks:[],geo:null,im:null,R0:poolReach(f,geo),nFar:0,nNear:0,lod:null,plod:null,mid:null,nFx:0,nMid:0,tk:cutFarOf(mat)<=POOL_TILE.fine?POOL_TILE.kf:POOL_TILE.k};poolAlloc(P,Math.max(64,Math.round((f.per||60)*Q.flora*12)));POOLS.set(K,P);return P;} // key (v11.242): a split species' light pool's (f.split.key); mid, nFx, nMid (v11.335): the wood's middle copy, its seen instances past it, the end of its last block before them; nFar, nNear, plod (v11.241): the seen instances its light copy draws, the end of its last near block, the copy's mesh; tk (v11.300): its tiles a side (POOL_TILE)
function poolAlloc(P,cap){ // the pool's mesh at capacity cap, what is written carried over; the old geometry disposed
  const old=P.im,g=P.src.clone();
  if(P.vars)g.setAttribute('aVar',new THREE.InstancedBufferAttribute(new Float32Array(cap),1));
  if(P.cur){g.setAttribute('aCur',new THREE.InstancedBufferAttribute(new Float32Array(cap*2),2));g.setAttribute('aTide',new THREE.InstancedBufferAttribute(new Float32Array(cap*2),2));}
  g.setAttribute('aHide',new THREE.InstancedBufferAttribute(new Float32Array(cap).fill(AHIDE),1)); // v11.125: AHIDE an instance out of sight (poolCull), read first by every tinted material's vertex shader (scene.js HIDE_GLSL)
  const im=new THREE.InstancedMesh(g,P.mat,cap);im.frustumCulled=false;cutFit(P.mat,P.f&&P.f.geo||P.src);im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);
  if(old){const n=P.n;im.instanceMatrix.array.set(old.instanceMatrix.array.subarray(0,n*16));im.instanceColor.array.set(old.instanceColor.array.subarray(0,n*3));
    if(P.vars)g.attributes.aVar.array.set(old.geometry.attributes.aVar.array.subarray(0,n));if(P.cur){g.attributes.aCur.array.set(old.geometry.attributes.aCur.array.subarray(0,n*2));g.attributes.aTide.array.set(old.geometry.attributes.aTide.array.subarray(0,n*2));}g.attributes.aHide.array.set(old.geometry.attributes.aHide.array.subarray(0,n));
    poolGroup.remove(old);old.geometry.dispose();old.dispose();}
  P.geo=g;P.im=im;P.cap=cap;im.count=poolCount(P);shadowCaster(im,P.mat,POOL_SPHERE);poolGroup.add(im);poolLod(P);poolPlod(P);poolMid(P);
}
// The far copy's mirror (v11.188, scene.js TREE_LOD): a card species whose FAR_IMP entry has a `lod` material draws its far copy on the pool's own instance
// buffers — the matrices, the tints, the variant, the sight flags shared, not copied, so whatever the pool writes, moves, packs or hides the mirror follows,
// and its count is the pool's at each draw. One draw more, no bookkeeping; made again with the pool's mesh (its shared buffers are the new ones). No shadow.
// (v11.194–200 drew a far copy of every other pulled species the same way, off unless #lod; struck v11.201 — it cost more than it saved: analysis_project.md §4)
function poolLod(P){const sp=P.f.card?FAR_IMP.find(s=>s.f===P.f&&s.lod):null;if(!sp)return; // (at play: far.js, after this file, has loaded)
  if(P.lod){poolGroup.remove(P.lod);P.lod.geometry.dispose();} // its own position, normal, colour; the shared ones went with the pool's old mesh
  const G=sp.lodGeo||sp.geo,g=G.clone();g.setAttribute('aHide',P.geo.attributes.aHide);if(P.vars)g.setAttribute('aVar',P.geo.attributes.aVar); // lodGeo (v11.290): the wood's pool draws its fuller copy, its regions the lighter
  const m=new THREE.InstancedMesh(g,sp.lod,P.cap);cutFit(sp.lod,G);P.R0=Math.max(P.R0,poolReach(null,G)); /* a tile's sphere covers the copy too (v11.212) */m.instanceMatrix=P.im.instanceMatrix;m.instanceColor=P.im.instanceColor;m.frustumCulled=false;m.count=P.nDraw;m.onBeforeRender=function(){this.count=P.nDraw;};P.lod=m;poolGroup.add(m);} // v11.298: the copy draws every seen block, the tree only to the last near one (poolCount; tileFar by the tree's own cut)
// The light copy (v11.241, grow.js PLOD): a species with one (f.gpL, pulled) on the tier that asks (Q.lod) draws it on the pool's own buffers for the blocks
// poolCull marks far — the whole plant (P.im) draws only to the end of the last near block (P.nNear), the copy to the end of the last seen (P.nDraw), each
// leaving the others' instances at the top of its vertex shader by aHide (scene.js HIDE_NEAR, HIDE_FAR). Not for a species with a far copy of its own.
function poolPlod(P){const f=P.f;if(!(Q.lod>0)||!f||!f.gpL||P.lod)return;
  if(P.plod){poolGroup.remove(P.plod);P.plod.geometry.dispose();}
  const g=f.gpL.clone();for(const k of ['aHide','aVar','aCur','aTide'])if(P.geo.attributes[k])g.setAttribute(k,P.geo.attributes[k]);
  const m=new THREE.InstancedMesh(g,f.mpL,P.cap);cutFit(f.mpL,f.geo);m.instanceMatrix=P.im.instanceMatrix;m.instanceColor=P.im.instanceColor;m.frustumCulled=false;
  m.count=P.nDraw;m.onBeforeRender=function(){this.count=P.nDraw;};P.plod=m;poolGroup.add(m);}
// The wood's middle copy (v11.335, scene.js WOOD_MID, grow.js midVariants): on the pool's own buffers as the far copy is, drawn to the end of the last block
// before the tiles past its own end (nMid), showing near and middle tiles (HIDE_MID) and cutting each instance to WOOD_LOD.d … WOOD_MID.d by its own
// distance; pulled when the tree's pool is (f.gpM), else the packed variants (f.geoM). The far copy then begins at WOOD_MID.d (lodMaterial)
function poolMid(P){const f=P.f;if(!WOOD_MID.on||!f||!f.geoM||!P.lod)return;
  if(P.mid){poolGroup.remove(P.mid);P.mid.geometry.dispose();}
  const pulled=!!f.mp&&P.mat===f.mp,g=(pulled?f.gpM:f.geoM).clone(),mt=midMat(P.mat);for(const k of ['aHide','aVar'])if(P.geo.attributes[k])g.setAttribute(k,P.geo.attributes[k]);
  const m=new THREE.InstancedMesh(g,mt,P.cap);cutFit(mt,f.geoM);m.instanceMatrix=P.im.instanceMatrix;m.instanceColor=P.im.instanceColor;m.frustumCulled=false;
  m.count=P.nMid;m.onBeforeRender=function(){this.count=P.nMid;};P.mid=m;poolGroup.add(m);}
function poolCount(P){return P.plod||P.lod?P.nNear:P.nDraw;} // what the whole plant's mesh draws (v11.298: with a far copy too)
// v11.339: a tile's nearest instance is bounded by the camera's distance to the box of its instances' roots (x0…z1, world), what the shaders cut by.
// To v11.338 it was the tile's centre at its *cell's* height (tileView, ch.sphere) less the reach to its instances (re): on a slope the two heights
// part by tens of metres and the bound fell by as much, so tiles far past a cut counted as inside it. At the person's highland (tp(-33003,-21003),
// F9 reports #330–332) 2,453 candelabras were drawn whole for 657 within the tree's 220 m — 3.1M of the frame's 8.8M triangles, three quarters
// of them collapsed in the vertex shader. The box's distance is never more than any instance's, so nothing drawn changes: only what is sent.
function tileD(b){const c=camera.position,x=c.x,y=c.y,z=c.z,dx=b.x0>x?b.x0-x:x>b.x1?x-b.x1:0,dy=b.y0>y?b.y0-y:y>b.y1?y-b.y1:0,dz=b.z0>z?b.z0-z:z>b.z1?z-b.z1:0;return Math.sqrt(dx*dx+dy*dy+dz*dz);}
function tileFar(b,was,P,d){const v=b.k===POOL_TILE.k?b.ch.tv:b.ch.tvf;if(v===null)return false;if(P.lod){const c=cutFarOf(P.mat);return d>(was?c:c+PLOD_HYS);}return was?d>Q.lod-PLOD_HYS:d>Q.lod+PLOD_HYS;} // its nearest instance past Q.lod (a few metres' hysteresis); v11.298, a pool with a far copy (poolLod): past the tree's own cut, the hysteresis only beyond it (the copy is cut inside it, so a far tile never comes nearer than the cut)
// v11.298: to v11.297 a pool with a far copy drew the whole tree on every seen tile to the copy's end (FLORA_FAR), the shader cutting it at WOOD_LOD.d —
// 66 triangles a platewood; the forms' 900–1,300 made it 2.6M triangles at the wood
const PLOD_HYS=4; // m
function tileFx(b,was,d){const v=b.k===POOL_TILE.k?b.ch.tv:b.ch.tvf;if(v===null)return false;return d>(was?WOOD_MID.d:WOOD_MID.d+PLOD_HYS);} // v11.335: a tile past the middle copy's end, as tileFar (its nearest instance, the hysteresis beyond the end only)
function poolUp(a,s,c,sz){if(!a.updateRange){const R=a.updateRanges;if(R.length){const q=R[0],lo=Math.min(q.start,s*sz),hi=Math.max(q.start+q.count,(s+c)*sz);q.start=lo;q.count=hi-lo;}else a.addUpdateRange(s*sz,c*sz);a.needsUpdate=true;return;} /* v11.215 (three.js-ready): a later three keeps a list of ranges, updateRanges (r159+); r128 one, updateRange */const r=a.updateRange;if(r.count>0){const lo=Math.min(r.offset,s*sz),hi=Math.max(r.offset+r.count,(s+c)*sz);r.offset=lo;r.count=hi-lo;}else{r.offset=s*sz;r.count=c*sz;}a.needsUpdate=true;} // one attribute's range [s,s+c) uploaded at the next draw, joined to a range still pending
function poolTouch(P,s,c){ // every attribute's range [s,s+c)
  poolUp(P.im.instanceMatrix,s,c,16);poolUp(P.im.instanceColor,s,c,3);if(P.vars)poolUp(P.geo.attributes.aVar,s,c,1);if(P.cur){poolUp(P.geo.attributes.aCur,s,c,2);poolUp(P.geo.attributes.aTide,s,c,2);}poolUp(P.geo.attributes.aHide,s,c,1);
}
function poolAdd(P,ch,rng,tints,list,mat){ // the cell's instances as one block at the pool's end (the rng in makeInstanced's order: the tint's pick, then three jitters)
  if(P.n+list.length>P.cap)poolAlloc(P,Math.max(P.cap*2,P.n+list.length));
  const s=P.n,M=P.im.instanceMatrix.array,C=P.im.instanceColor.array;P.geo.attributes.aHide.array.fill(AHIDE,s,s+list.length);const V=P.vars?P.geo.attributes.aVar.array:null,A=P.cur?P.geo.attributes.aCur.array:null,B=P.cur?P.geo.attributes.aTide.array:null;
  for(let i=0;i<list.length;i++){const p=list[i],k=s+i;M.set(p.m.elements,k*16);M[k*16+12]=p.m.elements[12]-ORIGIN.x;M[k*16+14]=p.m.elements[14]-ORIGIN.z;let tc=p.tint||tints[Math.floor(rng()*tints.length)];const q=p.chem,J=p.jit;if(q)tc=[lerp(tc[0],q[0],q[3]),lerp(tc[1],q[1],q[3]),lerp(tc[2],q[2],q[3])];C[k*3]=tc[0]*(J?J[0]:0.85+rng()*0.25);C[k*3+1]=tc[1]*(J?J[1]:0.85+rng()*0.25);C[k*3+2]=tc[2]*(J?J[2]:0.85+rng()*0.25);if(V)V[k]=p.v; // jit (v11.290): the wood's own (woodPick), no draw // chem (v11.67): the place's stain over the pick (grow.js tintBy), before the jitter
    if(A){if(p.y>0.5||mat.land){A[k*2]=A[k*2+1]=B[k*2]=B[k*2+1]=0;continue;}steadyOf(ch,p.x,p.z,p.y+8,CURV);A[k*2]=CURV.x;A[k*2+1]=CURV.z;tidalAt(p.x,p.z,CURV);B[k*2]=CURV.x;B[k*2+1]=CURV.z;}} // nothing on land (the tussock) leans to the water
  P.n+=list.length;poolTiles(P,ch,s,list.length);ch.pooled.push(P);poolTouch(P,s,list.length); // hidden (aHide AHIDE, past nDraw) until poolCull sees its tiles (this frame: cullChunks runs after the streaming); written in the rng's order, then put in tile order (poolTiles)
}
// A split species' cell (v11.242, grow.js VSPLIT): its light variants' instances to its light pool, the rest to its whole one, each in the list's order.
// poolAdd draws the rng per instance (the tint's pick unless the place gave one, then three jitters); here every instance's draws are taken first, in
// the list's order, so the cell's rng ends where it did and each instance keeps its own tint, then handed to each pool in the order it reads them.
const SPLIT_R={a:[],i:0},SPLIT_Q={a:[],i:0}; // the light pool's draws and the heavy's
function poolSplit(ch,rng,tints,list,f,geo,mat,vars){const S=f.split,L=[],H=[],cur=!!mat.sway;SPLIT_R.a.length=0;SPLIT_Q.a.length=0;SPLIT_R.i=SPLIT_Q.i=0;
  for(const p of list){const h=(S.heavy>>p.v)&1,R=h?SPLIT_Q.a:SPLIT_R.a;(h?H:L).push(p);if(!p.tint)R.push(rng());if(!p.jit)R.push(rng(),rng(),rng());}
  if(L.length)poolAdd(poolFor(f,S.geo,mat,vars,cur,S.key),ch,splitR,tints,L,mat);
  if(H.length)poolAdd(poolFor(f,geo,mat,vars,cur),ch,splitQ,tints,H,mat);}
function splitR(){return SPLIT_R.a[SPLIT_R.i++];}
function splitQ(){return SPLIT_Q.a[SPLIT_Q.i++];}
function poolRemove(P,ch){ // the cell's blocks out (v11.212: its tiles, wherever packing put them): the blocks after the first of them moved down over them in one sweep, re-based
  const B=P.blocks;let first=-1;for(let i=0;i<B.length;i++)if(B[i].ch===ch){first=i;break;}if(first<0)return;
  const s0=B[first].start,keep=[];let gone=0,goneV=0;for(const b of B){if(b.ch===ch){gone+=b.count;if(b.vis)goneV+=b.count;}else keep.push(b);}
  for(const [a,sz] of poolArrays(P)){let s=s0;for(let i=first;i<B.length;i++){const b=B[i];if(b.ch===ch)continue;if(b.start!==s)a.copyWithin(s*sz,b.start*sz,(b.start+b.count)*sz);s+=b.count;}}
  {let s=s0;for(let i=first;i<B.length;i++){const b=B[i];if(b.ch===ch)continue;b.start=s;s+=b.count;}}
  let goneF=0,goneX=0;for(const b of B)if(b.ch===ch&&b.vis){if(b.far)goneF+=b.count;if(b.fx)goneX+=b.count;}
  P.blocks=keep;P.n-=gone;P.nVis-=goneV;P.nFar-=goneF;P.nFx-=goneX;P.nDraw=poolEnd(P);P.nNear=poolEndNear(P);P.nMid=poolEndMid(P);P.im.count=poolCount(P);if(s0<P.n)poolTouch(P,s0,P.n-s0);
}
// v11.52.1: the pools partitioned by sight. The person's readouts on v11.52: the CPU halved and the vsync interval rose (9.3 ms in the forest
// against 8.7, 16 in the air over it) — a pool drew every loaded cell's instances, behind the camera and all (tris 4.7M → 9.6M), and their GPU
// had no room for them at their resolution (the pane's gl.finish had said it did: a hidden tab never presents, so it under-reads the GPU;
// the person's vsync is the truth). So the blocks of the cells in view came first in the arrays and im.count was their total, a block moved to
// the boundary whenever its cell came into or out of view — a memmove of the whole span between and its upload — and the world's shadow pass
// draws every block (scene.js updateShadowS sets count to n and back).
// v11.125: by sight without moving a byte (the person, 12 Nov 2026: "turning your head inside a kelp forest gives a significant lag spike").
// Turning sweeps the outer cells through the view, and each crossing was that memmove and upload in every pool: in the shelf's forest at
// (430, 50) — 56 pools, 40k pooled instances — with three r128 in headless Chromium, 36–43 of the 90 frames of a 1.5 s revolution re-sent
// pool data, up to 2.6 MB, ~200 block moves (a fresh typed array per attribute each) and 3.2 ms of poolCull in one frame; the denser stand at (2042, −18382)
// 3.6 MB on the headless model. Now a cell crossing the view writes one number per instance of its own
// blocks, `aHide` (4 bytes, and only that range is uploaded); every tinted material's vertex shader reads it first and a hidden instance
// leaves at once, drawing nothing (scene.js HIDE_GLSL; the shadow pass ignores it). A pool draws to the end of its last seen block (nDraw), so
// hidden blocks before it cost their vertices' fetch and a branch; once a pool's flags have stood still for POOL_CALM and more than an eighth
// of what it draws is hidden, its seen blocks are packed to the front (poolPack, the loosest such pool, one a frame) — after a turn, not during
// one. (Packing the small pools mid-turn under a byte cap was tried: the hidden instances drawn fell 6%, the bytes sent rose 25-fold — the
// turf, wisp and rind are most of them, 0.6–1.2 MB a pack.)
const POOL_CALM=0.4; // s
function poolArrays(P){const A=[[P.im.instanceMatrix.array,16],[P.im.instanceColor.array,3]];if(P.vars)A.push([P.geo.attributes.aVar.array,1]);if(P.cur){A.push([P.geo.attributes.aCur.array,2]);A.push([P.geo.attributes.aTide.array,2]);}A.push([P.geo.attributes.aHide.array,1]);return A;}
function poolEnd(P){const B=P.blocks;for(let i=B.length-1;i>=0;i--)if(B[i].vis)return B[i].start+B[i].count;return 0;} // the end of the last seen block: what the pool draws
function poolEndNear(P){const B=P.blocks;for(let i=B.length-1;i>=0;i--)if(B[i].vis&&!B[i].far)return B[i].start+B[i].count;return 0;} // v11.241: the end of the last near one — what the whole plant draws when the pool has a copy
function poolEndMid(P){const B=P.blocks;for(let i=B.length-1;i>=0;i--)if(B[i].vis&&!B[i].fx)return B[i].start+B[i].count;return 0;} // v11.335: the end of the last seen block before the tiles past the middle copy — what it draws
let packTmp=new Float32Array(0);const packRuns=[];
function poolPack(P){ // the seen blocks first — the near, then the far (v11.241) — each side in its old order: one pass from the first block out of place through a scratch copy, one ranged upload
  const B=P.blocks,O=[];for(const b of B)if(b.vis&&!b.far)O.push(b);for(const b of B)if(b.vis&&b.far&&!b.fx)O.push(b);for(const b of B)if(b.vis&&b.fx)O.push(b);for(const b of B)if(!b.vis)O.push(b); // v11.335: the middle copy's before the tiles past it
  let i=0;while(i<B.length&&O[i]===B[i])i++;if(i===B.length)return;
  const s0=B[i].start,n=P.n;
  const R=packRuns;R.length=0;for(let k=i;k<O.length;){const a=O[k].start;let e=a+O[k].count;k++;while(k<O.length&&O[k].start===e){e+=O[k].count;k++;}R.push(a,e);} // v11.310: the blocks that were neighbours and stay so, one copy a run (a tree's pool is ~1,700 tiles, most of them neighbours)
  for(const [a,sz] of poolArrays(P)){const len=(n-s0)*sz;if(packTmp.length<len)packTmp=new Float32Array(len);packTmp.set(a.subarray(s0*sz,n*sz));let s=s0;
    for(let r=0;r<R.length;r+=2){const c=(R[r+1]-R[r])*sz,o=(R[r]-s0)*sz,d=s*sz;if(c<=48)for(let q=0;q<c;q++)a[d+q]=packTmp[o+q];else a.set(packTmp.subarray(o,o+c),d);s+=R[r+1]-R[r];}}
  let s=s0;for(let k=i;k<O.length;k++){O[k].start=s;s+=O[k].count;}P.blocks=O;
  poolTouch(P,s0,n-s0);P.nDraw=P.nVis;P.nNear=P.nVis-P.nFar;P.nMid=P.nVis-P.nFx;
}
// v11.212: a cell's block in each pool is cut into POOL_TILE.k × k tiles, each a block of its own with its sphere, hidden like a cell when it is wholly
// out of view or past the pool's reach — the same flags (aHide) and the same packing once still (POOL_CALM) as v11.125's cells, so turning writes only
// flags. The census on the low tier at the work tower's places (the person's reports #149–152): of the plants' triangles sent, only 21–45% were on screen
// and within reach, a cell being drawn whole when any of it was; a simulation of tiles over the same pools kept 75–96% of what was sent with whole cells,
// 44–59% at 3×3, 40–55% at 4×4. Invisible by construction: a tile is hidden only when its sphere — every instance's place and its plant's reach from
// the root, by its scale, and 2 m for the sway — is out of the view, or its nearest instance past the reach the shader cuts at; the shadow passes draw
// every block as before (scene.js updateShadowS), and the order within a tile is the rng's.
// v11.300: a pool whose own mesh is cut near (its material's far edge under `fine`: the ground cover, the herbs, the seagrass, the near trees) in kf × kf
// (36 m): a 72 m tile is sent whole when its nearest instance is within the cut, so a cut at d drew out to d + 50 m or so, and the nearer the cut the
// more of it that was — at the worst wood of report #286 (tp(46393,-14051), 10 m over a cloud forest) 7.35M → 6.16M triangles, the whorl herb's 1.07M →
// 0.74M. The rest stay at k: at 6 the atoll's kelp (FLORA_FAR's reach) sent 7% less for 11,730 blocks against 4,244 and 0.14 ms more a frame to cull.
const POOL_TILE={on:true,k:3,kf:6,fine:250}; // k tiles a side (72 m at 3), kf a fine pool's (36 m), fine the cut (m) a pool's is at or under to be one
let tvOn=false;
function tileView(){ // once a frame, for every loaded cell's tiles: each centre's signed distance to the view's six planes and to the camera (ch.tv, 7 a tile) — a pool's block then compares
  const pl=frustum.planes,c=camera.position;tvOn=!!pl; // (the stub's frustum has no planes: the reach alone)
  for(const ch of chunks.values()){if(!ch.sphere)continue;if(!ch.tv){ch.tv=new Float64Array(POOL_TILE.k*POOL_TILE.k*7);ch.tvf=new Float64Array(POOL_TILE.kf*POOL_TILE.kf*7);}const y=ch.sphere.center.y;
    for(let w=0;w<2;w++){const K=w?POOL_TILE.kf:POOL_TILE.k,v=w?ch.tvf:ch.tv; // the coarse tiles and the fine (v11.300)
      for(let tj=0;tj<K;tj++)for(let ti=0;ti<K;ti++){const o=(tj*K+ti)*7,x=ch.x0+(ti+0.5)*CELL/K,z=ch.z0+(tj+0.5)*CELL/K;
        if(tvOn)for(let i=0;i<6;i++){const p=pl[i];v[o+i]=p.normal.x*x+p.normal.y*y+p.normal.z*z+p.constant;}
        v[o+6]=0;}}}} // [6], the tile's distance at its cell's height, unread since v11.339 (tileD: its own box's)
function poolFar(P){return P.lod?Math.max(cutFarOf(P.mat),cutFarOf(P.lod.material)):cutFarOf(P.mat);} // what any mesh on the pool's buffers draws to: its own material's cut, or its far copy's
function cutFarOf(m){return m.cutU?m.cutU.value.y:m.cutAt===undefined?1e9:m.cutAt?m.cutAt[0]:FLORA_FAR;} // the far edge the material's shader cuts at (scene.js farCut): none, FLORA_FAR's, or its own. A pool with a far copy (poolLod: the tidewood's) reaches as far as the copy — the copy shares the pool's flags, and the near tree's cut is where the copy begins
function tileSeen(b,reach,d){const v=b.k===POOL_TILE.k?b.ch.tv:b.ch.tvf;if(v===null)return true;const o=b.t*7;if(d>reach)return false; // past the reach: its nearest instance farther than the shader cuts at (v11.339: by its box, tileD)
  if(tvOn){const r=-b.rr;if(v[o]<r||v[o+1]<r||v[o+2]<r||v[o+3]<r||v[o+4]<r||v[o+5]<r)return false;}return true;} // wholly behind one of the view's planes
function poolReach(f,geo){const g=f&&f.geo||geo;if(!g||!g.attributes||!g.attributes.position)return 10;if(!g.boundingSphere&&g.computeBoundingSphere)g.computeBoundingSphere();const b=g.boundingSphere;return b&&b.center?b.center.length()+b.radius:10;} // a plant's reach from its root (the packed geometry's: a pulled one carries no places)
let tileTmp=new Float32Array(0);const TILE_N=new Int32Array(64),TILE_AT=new Int32Array(64);let tileOf=new Uint8Array(0);
function poolTiles(P,ch,s,n){ // the block [s, s+n) just written: put in tile order (stable: the rng's order within a tile), a block a tile with its sphere
  const K=P.tk,M=P.im.instanceMatrix.array,ox=ORIGIN.x,oz=ORIGIN.z;if(tileOf.length<n)tileOf=new Uint8Array(n*2);TILE_N.fill(0,0,K*K);
  for(let i=0;i<n;i++){const k=s+i,ti=Math.min(K-1,Math.max(0,Math.floor((M[k*16+12]+ox-ch.x0)/CELL*K))),tj=Math.min(K-1,Math.max(0,Math.floor((M[k*16+14]+oz-ch.z0)/CELL*K))),t=tj*K+ti;tileOf[i]=t;TILE_N[t]++;}
  let a=0;for(let t=0;t<K*K;t++){TILE_AT[t]=a;a+=TILE_N[t];}
  let sorted=true;for(let i=1;i<n;i++)if(tileOf[i]<tileOf[i-1]){sorted=false;break;}
  if(!sorted)for(const [A,sz] of poolArrays(P)){const len=n*sz;if(tileTmp.length<len)tileTmp=new Float32Array(len*2);tileTmp.set(A.subarray(s*sz,(s+n)*sz));const at=TILE_AT.slice(0,K*K);
    for(let i=0;i<n;i++){const d=at[tileOf[i]]++;A.set(tileTmp.subarray(i*sz,(i+1)*sz),(s+d)*sz);}}
  for(let t=0;t<K*K;t++){const c=TILE_N[t];if(!c)continue;const s0=s+TILE_AT[t];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9,sc=0;
    for(let k=s0;k<s0+c;k++){const x=M[k*16+12]+ox,y=M[k*16+13],z=M[k*16+14]+oz;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;const q=Math.max(len3(M[k*16],M[k*16+1],M[k*16+2]),len3(M[k*16+4],M[k*16+5],M[k*16+6]),len3(M[k*16+8],M[k*16+9],M[k*16+10]));if(q>sc)sc=q;}
    const e=0.5*len3(x1-x0,y1-y0,z1-z0),bx=(x0+x1)/2,by=(y0+y1)/2,bz=(z0+z1)/2,ti=t%K,tj=(t-ti)/K,off=len3(bx-(ch.x0+(ti+0.5)*CELL/K),by-(ch.sphere?ch.sphere.center.y:by),bz-(ch.z0+(tj+0.5)*CELL/K)),r=e+P.R0*sc+2;
    P.blocks.push({ch:ch,start:s0,count:c,vis:false,far:false,fx:false,t:t,k:K,x:bx,y:by,z:bz,e:e,r:r,rr:off+r,re:off+e,x0:x0,x1:x1,y0:y0,y1:y1,z0:z0,z1:z1});}} // rr, re: its sphere's and its extent's reach about the tile's centre (tileView's point)
function poolCull(dt){ // after cullChunks has set every cell's visible and near (and `frustum`): each block's flags to its cell's and its tile's sight — and, with a light copy (v11.241), near or far — the counts to the last seen and the last near block; the loosest pool packed
  let best=null,bl=0;tileView();
  for(const P of POOLS.values()){const B=P.blocks,H=P.geo.attributes.aHide,L=P.plod!==null||P.lod!==null;let moved=false;
    const reach=poolFar(P);for(let i=0;i<B.length;i++){const b=B[i],ch=b.ch,on=ch.group.visible&&ch.near,d=on?tileD(b):0,v=on&&(!POOL_TILE.on||tileSeen(b,reach,d)),fr=v&&L&&tileFar(b,b.far,P,d),fx=fr&&P.mid!==null&&tileFx(b,b.fx,d); /* d: its box's distance, once (v11.339) */if(v===b.vis&&fr===b.far&&fx===b.fx)continue;
      if(b.vis&&b.far)P.nFar-=b.count;if(fr)P.nFar+=b.count;if(b.vis&&b.fx)P.nFx-=b.count;if(fx)P.nFx+=b.count;if(v!==b.vis)P.nVis+=v?b.count:-b.count;b.vis=v;b.far=fr;b.fx=fx;
      H.array.fill(v?(fx?AFAR:fr?1:0):AHIDE,b.start,b.start+b.count);poolUp(H,b.start,b.count,1);moved=true;}
    if(moved){P.calm=0;P.nDraw=poolEnd(P);P.nNear=L?poolEndNear(P):P.nDraw;if(P.mid)P.nMid=poolEndMid(P);}else P.calm+=dt||0;
    const loose=P.nDraw-P.nVis+(L?P.nNear-(P.nVis-P.nFar):0)+(P.mid?P.nMid-(P.nVis-P.nFx):0); // hidden instances drawn, and (a copy's pool) far ones the whole plant's draw passes over
    if(P.calm>=POOL_CALM&&loose*8>P.nDraw&&loose>bl){best=P;bl=loose;}
    else if(POOL_BUSY.on&&P.calm<POOL_CALM&&loose*8>P.nDraw){const w=loose*poolVerts(P);if(w>=POOL_BUSY.min)poolBusyQ.push(P,w);}
    P.im.count=poolCount(P);}
  if(!best&&poolBusyQ.length)best=poolBusy();poolBusyQ.length=0;
  if(best){poolPack(best);best.im.count=poolCount(best);}
}
// v11.310: packing in motion. Flying over the highland of report #297 (tp(−15576, 1967), 20 m/s and turning) the plants drew 11.8M triangles a frame
// for the 5.2M of the instances in sight: the pools never stood still for POOL_CALM, so the instances hidden by a turn stayed in the draw, each running
// its whole plant's vertices to the top of the shader (a candelabra 3,800). The v11.125 trial packed the small pools mid-turn by a byte cap and saved 6%
// of the hidden *instances* for 25 times the bytes; reckoned by the hidden *vertices* the tall pools are the opposite case, a few thousand instances
// each worth a thousand vertices. So while a pool's flags move, it may still be packed when its hidden instances' vertices are at least `min` and the
// pack moves at most `cap` bytes: the most vertices saved a byte first, one pack a frame (a still pool's, as before, first).
const POOL_BUSY={on:true,min:3e5,cap:1<<20};
const poolBusyQ=[]; // the pools in motion worth a pack this frame: pool, hidden vertices, …
function poolVerts(P){const g=P.im.geometry;return g.index?g.index.count:g.attributes.position.count;} // a whole plant's vertices drawn an instance (pulled: its stride)
function poolBusy(){let best=null,bw=0;
  for(let i=0;i<poolBusyQ.length;i+=2){const P=poolBusyQ[i],by=poolPackBytes(P);if(by>0&&by<=POOL_BUSY.cap&&poolBusyQ[i+1]/by>bw){best=P;bw=poolBusyQ[i+1]/by;}}
  return best;}
function poolPackBytes(P){ // what poolPack(P) would move: every attribute from the first block out of place to the end
  const B=P.blocks,cat=b=>b.vis?(b.fx?2:b.far?1:0):3;let lo=3,first=-1;
  for(let i=B.length-1;i>=0;i--){const c=cat(B[i]);if(c>lo)first=i;else lo=c;} // a block is out of place when one after it sorts before it
  if(first<0)return 0;let fl=0;for(const [,sz] of poolArrays(P))fl+=sz;return (P.n-B[first].start)*fl*4;}
function poolStats(){let draws=0,inst=0,hid=0;for(const P of POOLS.values()){if(P.n>0)draws++;inst+=P.n;hid+=P.nDraw-P.nVis;}return {pools:POOLS.size,draws:draws,inst:inst,hid:hid};} // the readout (main.js); hid (v11.125): instances drawn hidden, not yet packed
function cellLee(ch){return Math.max(leeW(ch.cx,ch.cz),leeW(ch.x0,ch.z0),leeW(ch.x0+CELL,ch.z0),leeW(ch.x0,ch.z0+CELL),leeW(ch.x0+CELL,ch.z0+CELL));} // the retention field over the cell (v11.81; cellCanopy to v11.80)
// a generator (v11.12): turf is 1200 tries a cell and the strap 2400, an envW and an fbm each; a yield every 200 keeps a step under the budget (the rng is untouched by a yield)
// the cell's lineage range (v11.119, region.js rangeBuild): the record whose ground the cell's middle is most inside — its coast nearest
function chRange(ch){if(ch.rng!==undefined)return ch.rng;if(rgPlatSd(ch.cx,ch.cz,true)>0)return ch.rng=0; // v11.122: the platform is the old east's (v11.126: its carbonate, the drowned with the living) — the head, lit first, where the founder was (its members buried in it)
  let best=null,bd=1e18;for(const i of recsAt(ch.cx,ch.cz)){const R=ISLANDS[i],d=Math.hypot(ch.cx-R.x,ch.cz-R.z)-shWidth(R);if(d<bd){bd=d;best=R;}}return ch.rng=best&&best.rng!==undefined?best.rng:2;}
// a meadow's mask at a point, 0 bare sand to 1 the bed (v11.116's term, a function since v11.156 so the floor's paint reads the same numbers), and a
// species' clumping by its `field` frequency (0.1 to 1.6)
function meadowM(f,x,z){const M=f.meadow,o=M[3]||0;return smooth(M[1],M[2],fbm(x*M[0]+71+o,z*M[0]+43+o,2));}
function fieldK(fr,x,z){return clamp(0.1+4*Math.pow(fbm(x*fr+31,z*fr+17,2),2.5),0,1.6);}
// A stand's mask (v11.234, the tidewood; the person, 25 Nov 2026: "greatly reduce the odds … sparse and completely absent from many above-waterline
// land areas … most commonly on the larger islands"). A tidal forest is a colony that has taken a stretch of coast and holds it: its seeds drift, so
// a coast they never reached has none and one they did has a stand kilometres long (Earth's mangroves); and it thrives on the fresh water and silt
// a big island's rain brings down to its shore, which an atoll, a bank, the carbonate platform's porous cays and ours have none of — no land above
// the reef, no catchment. `stand` [frequency, lo, hi, drop]: 0 where a low-frequency noise is under lo, 1 over hi, both lowered by drop × isleK,
// the catchment of the land whose coast is nearest. The same function near (placeFloraType) and far (far.js impostorsGen), so the far copies
// stand where the near trees do. The noise's 0.9 quantile is ~0.71, its 0.7 ~0.59, its median 0.5.
const STAND_LAND=[1500,7000,2000,5000]; // an island's land radius (m, world) over which its catchment goes from none to full (the giant's 7000 is full), and the distance off its coast (m) over which that fades
function isleK(x,z){let k=0;for(const i of recsAt(x,z)){const R=ISLANDS[i];if(!R.land)continue;const q=smooth(STAND_LAND[0],STAND_LAND[1],R.land.r*R.sc)*(1-smooth(STAND_LAND[2],STAND_LAND[3],(rgLoc(R,x,z)-R.land.r)*R.sc));if(q>k)k=q;}return k;} // 0..1: only records with land (a high or shield island) — ours, the atolls, the banks and the platform have none
function standK(S,x,z){const n=fbm(x*S[0]+211,z*S[0]+97,2);if(n<=S[1]-S[3])return 0;const b=S[3]*isleK(x,z);return smooth(S[1]-b,S[2]-b,n);}
const WOOD_P=new Float32Array(4),WOOD_F=new Float32Array(NF); // woodAt's output at a try (v11.180); the fields at the tree (v11.295)
// The wood's trees, one rule near and far (v11.290, GLOBE §11.3). A tree's place is its cell's stream, as every species' is: each try draws its x, its z
// and its chance, three draws whatever comes of it. All else about an accepted tree — its size, turn, variant, its tint's pick and jitter — is its
// try's own hash (woodPick), never the stream: so far.js impostorsGen walks the same stream and stands its copies where the near trees stand, as they
// stand, tree for tree, and the swap at a cell's FLORA_FAR edge moves nothing. To v11.289 those came from the stream after the try, so a tree the near's
// clearOf took out (rock, a trunk) moved every tree after it, and the far side cannot ask clearOf.
const WOOD_T={s:1,yaw:0,v:0,form:0,c:[0,0,0],j:[0,0,0]};
// v11.298: rel, the relief at the tree (FI.rel); the form and the variant are world.js woodForm's, by the place (woodAt's last call, at this try) and two of the hash's draws
function woodPick(f,i,j,n,zc,rel){const T=WOOD_T,a=i^hashStr(f.id),k=n*8,r=m=>shHash(a,j,k+m);T.s=f.s?f.s[0]+r(0)*(f.s[1]-f.s[0]):1;T.yaw=r(1)*TAU;woodForm(rel===undefined?0.5:rel,r(7),r(2),T);
  const t=f.tints[Math.min(f.tints.length-1,Math.floor(r(3)*f.tints.length))];const L=WOOD_C.leaf;T.c[0]=t[0]*zc[0]/L[0];T.c[1]=t[1]*zc[1]/L[1];T.c[2]=t[2]*zc[2]/L[2]; // v11.293: the pick scaled to the zone's crown (zc: woodAt's _wd.c at this try, world.js WOOD_Z), so a tree is the roof's colour where it stands
 T.j[0]=0.85+r(4)*0.25;T.j[1]=0.85+r(5)*0.25;T.j[2]=0.85+r(6)*0.25;
  const mx=Math.max(zc[0],zc[1],zc[2]),sk=Math.min(1,(mx-Math.min(zc[0],zc[1],zc[2]))/mx/WOOD_JS),jm=(T.j[0]+T.j[1]+T.j[2])/3;if(sk<1){T.j[0]=jm+(T.j[0]-jm)*sk;T.j[1]=jm+(T.j[1]-jm)*sk;T.j[2]=jm+(T.j[2]-jm)*sk;}return T;} // v11.293: the jitter's hue in proportion to the crown's saturation — a tree differs from its neighbour in its pigments, so a greyed crown (hairs, WOOD_Z) varies in brightness, not toward lilac
const WOOD_JS=(WOOD_C.leaf[1]-WOOD_C.leaf[2])/WOOD_C.leaf[1]; // the leaf's own saturation (0.48): at it or over, the jitter as it was
// The place's stain on a plant (grow.js tintBy, v11.67): the water's chemistry — iron off fresh basalt, a vent's sulfur, the shallow rock's lime — so none
// on a plant that stands in air (v11.299: the wood and the ground cover; to v11.298 the lime's band, open above -22 m, washed the trees of 64% of the
// wood 40% toward cream and the rust browned them on young ground — the person's "pinkish tree colors", 8 Dec 2026, LAND.md Open 8), on the rock
// (the terrain's colour) or on a surface float
function floraChem(f,h,fx,rock){return rock||f.y==='surface'||f.chem===false||f.wood||f.land?null:tintBy(h,fx,!!f.photo);}
function* placeFloraType(ch,rng,f){
  if(f.big)return; // structures are placed and drawn once for the whole world (far.js); placeBigSolids adds their collision
  if(f.range&&f.range.indexOf(chRange(ch))<0)return; // a brooding line's species keeps to its range (v11.119)
  if(f.land&&!ch.lz)return; // v11.296: the ground cover where the cell has land (its own stream: nothing else moves)
  const rock=f.mat===MATROCK; // the rock is placed first (genChunk) and never asks; everything after it does
  let maxN=f.per||0; // the density at full tolerance (per cell); the envelope scales it per try
  const cw=f.leePer?cellLee(ch):0;if(cw>0.03)maxN=Math.max(maxN,f.leePer);
  if(!maxN)return;
  const tries=Math.round(maxN*Q.flora),list=[],d=new THREE.Object3D(),maxSlope=f.maxSlope!==undefined?f.maxSlope:(f.big?9:0.9);
  const cc=CC.on&&ch.x0<CC_B[2]&&ch.x0+CELL>CC_B[0]&&ch.z0<CC_B[3]&&ch.z0+CELL>CC_B[1]; // v11.NNN: the column coast is in it (columns.js ccBare)
  const vh=ch.x0<VT_B[2]&&ch.x0+CELL>VT_B[0]&&ch.z0<VT_B[3]&&ch.z0+CELL>VT_B[1],rng0=(x,z)=>hash(Math.floor(x*3.1)&255,Math.floor(z*3.1)&255); // v11.NNN: a hot spring is in it: nothing but what lives by the heat grows on its warm ground (world.js VTR)
  const WS=f===WOOD_FORMS[0]?woodSitesIn(ch.x0,ch.z0,ch.x0+CELL,ch.z0+CELL,[]):null,lists=WS?[list,[],[],[]]:null; // v11.298: the wood's stream — the colonnades' sites over the cell (asked before the tries: they call woodAt), a list a form
  const rf=ch.rf&&f.y!=='surface'&&f.y!=='mid'&&!f.land&&!(f.minH>=0); // v11.404
  const hAt=(x,z)=>hOut(ch,x,z); // settleOn's probes reach past the cell line (v11.31.3); ch.h alone clamps there
  for(let n=0;n<tries;n++){
    if(n%200===199)yield;
    const x=ch.x0+rng()*CELL,z=ch.z0+rng()*CELL;
    let wh=0,p=(f.per||0)/maxN*(f.envs?envsW(ch,f.envs,x,z):f.env?ch.w(f.env,x,z):1);if(f.rare)p*=f.rare; // envs, rare (v11.66): the best of several envelopes (a shed lies where its kind lives), and a chance under one for a thing rarer than one try a cell
    if(f.pocket)p*=0.1+smooth(0.6,0.72,fbm(x*f.pocket+53,z*f.pocket+29,2));
    if(f.meadow)p*=0.06+0.94*meadowM(f,x,z); // v11.116: meadows [frequency, lo, hi] — a runner's patches with bare sand between and a few shoots in it
    if(cw>0.03)p=Math.max(p,leeW(x,z)*f.leePer/maxN);
    if(f.field)p*=fieldK(f.field,x,z);
    if(f.stand&&p>0)p*=standK(f.stand,x,z); // v11.234: the tidewood's stands — whole coasts bare, the big islands' shores most often held
    if(ch.os&&rf&&!rock&&p>0){const y=ch.h(x,z);if(y<OS.band[0]&&y>OS.band[1])p*=1-OS.quiet*osPlace(x,z);} // v11.446: a drowned reef is a quiet place
    if(rf&&p>0){const o=reefAt(x,z,ch.h(x,z),ch.f(x,z));p*=rbAt(x,z).in||rlAt(x,z).in||cbAt(x,z).in?0:f.reach?reefWood(ch.h(x,z),ch.f(x,z),x,z):(1-o.c)*(1-o.c);if(p>0&&!rock&&!f.reach&&!f.shed){const G=ch.f(x,z),L=ygLeft(x,z,ch.h(x,z),G),s=f.photo?G[FI.shel]:0;p*=s>0?lerp(L,1-gzCrop(x,z),s):L;} /* v11.484: in a lagoon what grows by light goes by the bare ring (world.js GZ) */} // v11.404: nothing else stands where living coral covers the ground, and where coral does well there is no forest over it
    if(f.succ&&p>0)p*=smooth(f.succ[0],f.succ[1],distAge(x,z,ch.f(x,z)[FI.expo],ch.h(x,z))); // v11.120: the age of the storm's clearing here (grow.js distAge)
    if(f.wood&&p>0){if(ch.h(x,z)<f.minH)p=0;else{const s=sample(x,z,WOOD_F);wh=s.h;p*=woodAt(x,z,s.h,ch.slope(x,z),WOOD_F,WOOD_P,0);}} // v11.180: the wood's cover (world.js woodAt), its canopy's height in WOOD_P for the scale below. v11.295: its fields and height at the tree, as far.js's copy reads them (to v11.294 the nearest vertex's: a flow's margin between two vertices split a tree from its copy); none under minH (the test below), no sample taken
    if(WS&&p>0&&WS.length&&!woodClear(WS,x,z))p=0; // v11.298: none within a colonnade's reach (world.js woodSites)
    if(f.land&&p>0)p*=ch.lz?landW(ch.lz,f.land,lzAt(ch,x,z)):0; // v11.296: the ground cover by its zone, the land's state at the nearest vertex (landW; v11.295 `turf`, the development alone): none where the cell has no land
    if(rng()>=p)continue;
    if(cc&&!f.wood&&!rock&&ccBare(x,z,f))continue;
    if(vh&&(!f.env||!f.env.heat)&&rng0(x,z)>=coolK(ch.f(x,z)[FI.heat]))continue;
    const h=ch.h(x,z);
    if(f.y!=='surface'){const cz=chemoAt(x,z);if(f.chemo?cz===null||h<cz+f.chemo[0]||h>cz+f.chemo[1]:cz!==null&&h<cz)continue;} // nothing sessile under a basin's chemocline but what straddles or mats it (f.chemo: a band about the chemocline, so none where there is none: v11.96, DEEP §2 — to v11.95 the -450 under the whole world)
    if(f.y==='surface'&&h>-4)continue; // rafts don't ground
    if(f.minH!==undefined&&h<f.minH)continue; // land plants keep off the wet sand
    if(f.band&&(h<f.band[0]||h>f.band[1]))continue; // a depth band on the ground (the cones' tide band, the straddlers at the rim)
    if(f.y!=='surface'&&f.y!=='mid'&&ch.slope(x,z)>maxSlope)continue; // nothing grows on a cliff face
    const W=f.wood?woodPick(f,ch.i,ch.j,n,_wd.c,WOOD_F[FI.rel]):null,F=W?WOOD_FORMS[W.form]:f; // v11.290: a tree's own hash, not the stream; v11.293 the zone's crown from the woodAt above (no yield between)
    let y=h,sc=W?W.s:f.s?f.s[0]+rng()*(f.s[1]-f.s[0]):1,sy=sc;
    if(f.wood){sc*=WOOD_P[1]/Math.max(WOOD_P[0],0.05)/WOOD.H;sy=sc;} // a tree as tall as the canopy here, crowns and all, so it meets the shell where it fades
    if(f.reach){if(h>-14)continue;sy=-h-0.6;sc=1;if(f.reach.length)sy*=f.reach[0]+rng()*(f.reach[1]-f.reach[0]);} // reach [lo, hi] (v11.116): that share of the water column, the forest's young (stipeling)
    else if(f.y==='surface'){y=f.ys!==undefined?f.ys:-0.45;}
    else if(f.y==='mid'){if(h>-30)continue;y=h<OXY.top?-40-rng()*300:clamp(h+12+rng()*70,h+10,-14);} // over the deep, above the oxygen minimum (OXY.top; the chemocline's -450 to v11.95)
    // v11.31.4: the rule fired on land too, where the room to the surface is negative, so every land species was skipped at every try — tussock, scrub and stranded had never once been placed anywhere on the island. A plant whose minH is above 0 is not growing up through the water.
    else if(f.top&&!f.air&&!(f.minH>=0)&&f.top*sc>-1.4-h){const room=(-1.4-h)/f.top;if(room<sc*0.5)continue;sy=room;} // nothing stands into the air (bar the tidal forest, `air`, and a plant rooted above the tide line, minH>=0): shorten in y or skip
    const yaw=W?W.yaw:f.comb?-WIND_A+(rng()-0.5)*f.comb:f.flow?flowYaw(x,z)+(rng()-0.5)*0.5:rng()*TAU; // flow-faced things turn across the current; combed ones (v11.299, the split ribbon) lean downwind, their local +x to WIND_A, within ±comb/2 (one draw, as the turn's)
    if(f.y==='surface'||f.y==='mid'||f.reach){d.position.set(x,y,z);d.rotation.set(f.tilt?(rng()-0.5)*0.3:0,yaw,f.tilt?(rng()-0.5)*0.3:0,'XYZ');}
    else{if(!settleOn(d,F,x,z,W?wh:h,sc,yaw,hAt,rng))continue;y=d.position.y;} // on the floor: the one ground rule (a place it can't lie draws nothing); a tree at the height sampled at it, as its far copy (v11.400; the cell's mesh is within 0.2 m of it on land, and a trunk goes 2 m down)
    if(!rock&&f.y!=='surface'&&f.y!=='mid'&&!clearOf(ch,x,y,z,F,sc,sy))continue; // v11.22: nothing stands inside rock (or inside an earlier rigid plant) — the collision hash is asked first
    const sx=f.sx?f.sx[0]+rng()*(f.sx[1]-f.sx[0]):1,sz=f.sx?f.sx[0]+rng()*(f.sx[1]-f.sx[0]):1;
    d.scale.set(sc*sx,sy,sc*sz);d.updateMatrix();
    const fx=ch.f(x,z); // the conditions at the instance (v11.67): an `eco` species' variant is its exposure ecotype (grow.js ecoK — the same one draw the random pick made, so no cell's stream moves), and the place's chemistry stains the tint (tintBy; not the rock, not a surface float, not an entry with chem:false)
    (lists?lists[W.form]:list).push({m:d.matrix.clone(),x:x,y:y,z:z,sc:sy,v:W?W.v:f.vars?(f.eco?ecoK(Math.max(fx[FI.expo],ECO_FLOW*fx[FI.flow]),rng()):f.clone?cloneK(x,z,f.clone,rng()):Math.floor(rng()*f.vars.length)):0,tint:W?W.c.slice():f.lc&&ch.lz?zoneTint(f.lc,ch.lz,lzAt(ch,x,z),[0,0,0]):f.photo?rf?reefWeed(pigment(h,f.line),x,z,h,f.line):pigment(f.y==='surface'?0:h,f.line):null,jit:W?W.j.slice():f.lc?lcJit(rng()):null,chem:floraChem(f,h,fx,rock)});
  }
  if(WS){woodPlace(ch,rng,lists,WS);return;}
  if(!list.length)return;
  const im=makeInstanced(ch,rng,f.geo,f.mat,f.tints,list,!!f.pads,!!f.vars,f),soft=!!(f.mat&&f.mat.sway&&!f.mat.land);
  if(soft&&f.y!=='surface'){const ac=ch.ac,H=f.top||3;for(const p of list){if(p.y>0.5)continue;ac[clamp(Math.floor((p.z-ch.z0)*4/CELL),0,3)*4+clamp(Math.floor((p.x-ch.x0)*4/CELL),0,3)]+=H*p.sc;}} // the forest's sound: its height, by bucket (audio.js)
  if(f.col||f.pads||f.vars)for(let i=0;i<list.length;i++){const p=list[i],fv=f.vars?f.vars[p.v]:f;if(fv.col||fv.pads)addFloraSolids(ch,fv,p.m,p.x,p.y,p.z,fv.pads?{im:im,idx:i,dip:0,dv:0,load:0,live:false}:null,soft);}
  else if(f.lumps)for(const p of list)addLumps(ch,f.lumps,p.m,1); // a kit as per-cell flora: every lump its own twelve-plane rock
  if(f.glow)makeInstanced(ch,rng,f.glow.geo,GLOW,f.glow.tints,list);
  if(f.id==='seep')for(const p of list){if(ch.seeps.length>=8)break;ch.seeps.push(V3(p.x,p.y+(f.top||2)*p.sc*0.9,p.z));} // the seeps' tops: bubbles (fx.js, v11.53)
  if(f.vent){list.sort((a,b)=>b.sc-a.sc);const tops=list.slice(0,4).map(p=>V3(p.x,p.y+11*p.sc,p.z));if(tops.length){addPlume(ch,tops,300);addLight(ch,tops[0].x,tops[0].y+2,tops[0].z,0xff6a22,1.6,70);}}
}
// v11.298: the wood's cell — its colonnades (each live site whose centre is in the cell: world.js woodSites, the far's the same) and each form's trees to its
// own pool, with their solids (the trunks, a colonnade's columns)
const WOOD_D=new THREE.Object3D();
function woodPlace(ch,rng,lists,WS){
  for(const S of WS){if(S.x<ch.x0||S.x>=ch.x0+CELL||S.z<ch.z0||S.z>=ch.z0+CELL)continue;WOOD_D.position.set(S.x,S.h,S.z);WOOD_D.rotation.set(0,S.yaw,0,'XYZ');WOOD_D.scale.set(S.sc,S.sy,S.sc);WOOD_D.updateMatrix();
    lists[2].push({m:WOOD_D.matrix.clone(),x:S.x,y:S.h,z:S.z,sc:S.sc,v:S.k,tint:S.c.slice(),jit:S.j.slice(),chem:null});}
  for(let k=0;k<WOOD_FORMS.length;k++){const L=lists[k],F=WOOD_FORMS[k];if(!L.length)continue;makeInstanced(ch,rng,F.geo,F.mat,F.tints,L,false,true,F); // v11.304: four forms (the pale emergent, world.js woodForm)
    for(const p of L){const fv=F.vars[p.v];if(fv.col)addFloraSolids(ch,fv,p.m,p.x,p.y,p.z,null,false);}}
  woodRiders(ch,rng,lists[0]);}
// v11.304 (LAND.md decided 14; flora.js RIDE): what rides the pagodas — the coat (the thick one by the cloud band's share) and one climber or none — each
// tree's by its own hash (its place, to a sixteenth of a metre) and the land's state at it (ch.lz, as the ground cover reads it), drawn on the tree's own
// matrix (their variants are built on its variant's trunk and limbs: flora.js pagodaHost), tinted by their zone (zoneTint) with their own brightness. No
// draw from the cell's stream (the pool takes none for an instance with its tint and jitter), so the forms' trees and their far copies stand as they did; no solids (a coat is soft, a climber hugs its trunk's)
const RIDE_T=[0,0,0];
function woodRiders(ch,rng,L){if(!ch.lz||!L.length)return;const R=RIDE,Z=ch.lz,out=[[],[],[],[]];
  for(const p of L){const o=lzAt(ch,p.x,p.z),r=Z[o+LZ.r],cl=Z[o+LZ.cl],wc=Z[o+LZ.wc],xi=Math.round(p.x*16)|0,zi=Math.round(p.z*16)|0,h=m=>shHash(xi,zi,R.salt+m);
    const ride=(k,u)=>{const f=RIDE_F[k];out[k].push({m:p.m,x:p.x,y:p.y,z:p.z,sc:p.sc,v:p.v,tint:zoneTint(f.lc,Z,o,RIDE_T).slice(),jit:lcJit(u),chem:null});};
    if(h(0)<smooth(R.coat[0],R.coat[1],r))ride(h(1)<smooth(R.thick[0],R.thick[1],cl)?1:0,h(2)); // the coat, the thick one in the cloud band
    const pj=R.j[0]*smooth(R.j[1],R.j[2],r)*(0.5+0.5*wc)*(1+cl),pr=R.r[0]*smooth(R.r[1],R.r[2],r)*(1-R.wet[2]*smooth(R.wet[0],R.wet[1],r))*(1-0.6*cl)*(1+1.5*(1-wc))*(p.v===0?1.5:1),u=h(3); // the root-climber: the wettest, the shadiest, the cloud band most; the rosette climber: the light (gaps, a young tree's), less in the cloud
    if(u<pj)ride(2,h(4));else if(u<pj+pr)ride(3,h(4));}
  for(let k=0;k<4;k++){const f=RIDE_F[k];if(out[k].length)makeInstanced(ch,rng,f.geo,f.mat,f.tints,out[k],false,true,f);}}
function envsW(ch,E,x,z){let w=0;for(const e of E){const v=ch.w(e,x,z);if(v>w)w=v;}return w;} // the best tolerance among several envelopes (v11.66)
function* placeBigSolids(ch){
  const byGeo=new Map();
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)if(gridIn(ch.i+di,ch.j+dj))yield* bigsGen(ch.i+di,ch.j+dj); // v11.447: the lists it is about to read, a few tries a step
  for(const s of bigsFor(ch.i,ch.j)){addLumps(ch,s.f.lumps,s.m,s.rs);ch.loose.push({geo:s.f.geo,m:s.m,col:s.f.mat===MATROCK?s.col:null});let L=byGeo.get(s.f.geo);if(!L){L=[];byGeo.set(s.f.geo,L);}L.push(s);}
  // the structures' shadow proxies (v11.30): the cell's own structures again as instanced meshes on layer 1 only — never drawn by the
  // camera (the far layer draws them), only into the world's shadow map when the cell is in its box (scene.js updateShadowS). The
  // region's mesh holds a whole region's structures and would submit them all; this submits the cell's
  const c=new THREE.Color();byGeo.forEach((L,g)=>{const im=new THREE.InstancedMesh(g,MATROCKB,L.length);im.layers.set(1);shadowCaster(im,MATROCKB,ch.sphere);
    for(let i=0;i<L.length;i++){im.setMatrixAt(i,L[i].m);c.setRGB(L[i].col[0],L[i].col[1],L[i].col[2]);im.setColorAt(i,c);}instLocal(im,L,ch.ox,ch.oz,q=>q.m); // the colour is never seen; it keeps the depth program the warm-up compiled (instancingColor is in its key)
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;ch.group.add(im);ch.meshes.push(im);ch.shBig.push(im);});
  // v11.22: the neighbours' structures that reach into this cell, registered here too, so the clearance test sees them (a structure may
  // reach a cell past its owner). A lump ends up in two hashes near a cell line; a push from two copies of one rock is the push from one.
  // v11.52: registered whether or not the neighbour is loaded — it was skipped for a loaded one and left to the 3×3 contact query, so what a
  // cell's placement saw depended on arrival order (test/pool.js: a tube placed in a structure's foot on a revisit); clearOf reads the
  // cell's own hash alone now (solidPush own), and this makes that hash complete
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const i=ch.i+di,j=ch.j+dj;if(!gridIn(i,j))continue;
    for(const s of bigsFor(i,j)){const e=s.m.elements,sc=len3(e[4],e[5],e[6]),R=(s.f.foot||1)*sc*1.3;
      if(e[12]+R<ch.x0||e[12]-R>ch.x0+CELL||e[14]+R<ch.z0||e[14]-R>ch.z0+CELL)continue;addLumps(ch,s.f.lumps,s.m,s.rs);}}
}
// The boulders' collision (v11.157; far.js rocksGen: the far layer places and draws them): the cell's own blocks and its neighbours' that reach
// over its line, into its hash — complete whatever is loaded, as placeBigSolids makes it for the structures, so clearOf sees the same rock on every
// visit — and the cell's own as a shadow proxy on layer 1 (never drawn by the camera: the region draws them). A generator: a cell's list not
// yet cached (its region not built) is a few thousand sample() calls
function* placeRockSolids(ch){
  const own=[];
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const i=ch.i+di,j=ch.j+dj;if(!gridIn(i,j))continue;const L=yield* rocksGen(i,j);
    for(const s of L){if(!di&&!dj){own.push(s);ch.loose.push({geo:BOULDER_G,m:s.m,col:s.col});addFloraSolids(ch,s.f,s.m,s.x,s.y,s.z,null,false);continue;}
      if(s.x+s.r<ch.x0||s.x-s.r>ch.x0+CELL||s.z+s.r<ch.z0||s.z-s.r>ch.z0+CELL)continue;addFloraSolids(ch,s.f,s.m,s.x,s.y,s.z,null,false);}}
  if(own.length){const c=new THREE.Color(),im=new THREE.InstancedMesh(BOULDER_G,MATROCKB,own.length);im.layers.set(1);shadowCaster(im,MATROCKB,ch.sphere);
    for(let i=0;i<own.length;i++){im.setMatrixAt(i,own[i].m);c.setRGB(own[i].col[0],own[i].col[1],own[i].col[2]);im.setColorAt(i,c);}instLocal(im,own,ch.ox,ch.oz,q=>q.m);
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;ch.group.add(im);ch.meshes.push(im);ch.shBig.push(im);}
}
// clearOf(ch, x,y,z, f, sc, sy): may a plant stand here? Its base (a pad the size of its footprint) and, for a tall one, its middle are
// asked of the collision hash — this cell's solids so far (the rock went first, then the rigid plants before it in FLORA) and the loaded
// neighbours'. The same hash the player is pushed by: whatever a body cannot pass through, nothing grows through. ~0.5 µs a query
const CLR_V=new THREE.Vector3();
function clearOf(ch,x,y,z,f,sc,sy){
  const H=(f.top||1)*sy,pad=clamp(0.25+0.12*H,0.3,1.4);
  CLR_V.set(x,y+pad,z);if(solidPush(CLR_V,pad,null,ch,true,true))return false; // the cell's own hash only (v11.52): a plant 2 cm from the cell line was placed or not by whether the neighbour was loaded
  if(H>3){CLR_V.set(x,y+H*0.5,z);if(solidPush(CLR_V,pad*0.8,null,ch,true,true))return false;}
  return true;
}
// ---------- the ground rule ----------
// settleOn(d,f,x,z,h,sc,yaw,hAt,rng): the one rule for setting a thing on the ground, near (this file, from the cell's grid) and far
// (far.js bigPlace, from sample()). A kit — anything with `lumps`: a heap, a sheet, a stack, the old dome — lies on the ground's
// tilt measured over its own footprint (`foot` × scale each way; a sheet follows the hummock it lies on, not the grid cell under
// its centre) and sinks by `sink` of its size plus half of how far the ground falls away round it, so it is *in* the slope it sits
// on. A single lump (a boulder: `tilt`) or a plant sits any way up, sunk by `sink` and a little more on a slope. Before v10.4
// everything lay level with a random tilt: a 90 m sheet on a 20% slope floated 9 m clear at its downhill edge (the person's
// screenshots, 8 Sep). Sets d's position and rotation; the caller sets the scale and reads the y back. Returns false where the
// thing cannot lie (v11.19) and the caller draws nothing: `face` — only under a face (the ground within R rises `rise` above the
// point: talus, a rockfall cone); `fit` — a kit only where the ground over its footprint (eight points on the foot circle) departs
// under the plane it lies on by at most fit[0] × scale (its edge would float) and above it by at most fit[1] × scale (it would be
// buried): a sheet cannot lie across a hummock, a pile cannot hang over a drop. The plane is the least-squares fit through the eight,
// which is also the tilt it lies at (before v11.19: four points on the axes). Before
// this a 157 m sheet lay on 60 m hummocks and clipped through them (the person, 10 Sep).
function settleOn(d,f,x,z,h,sc,yaw,hAt,rng){
  let y=h-(f.sink||0)*sc;
  if(f.face){const R=f.face[0];let up=-1e9;for(let k=0;k<8;k++){const q=hAt(x+FACE_C[k]*R,z+FACE_S[k]*R);if(q>up)up=q;}if(up-h<f.face[1])return false;}
  if(f.drop){const R=f.drop[0];let low=1e9;for(let k=0;k<8;k++){const q=hAt(x+FACE_C[k]*R,z+FACE_S[k]*R);if(q<low)low=q;}if(h-low<f.drop[1])return false;} // only on a lip: the ground within R falls `fall` below the point (a drowned reef on a terrace's edge, reef.js)
  if(f.lumps){const R=Math.max(2,sc*(f.foot||1));let m=0,gx=0,gz=0;
    for(let k=0;k<8;k++){const q=hAt(x+FACE_C[k]*R,z+FACE_S[k]*R);FACE_H[k]=q;m+=q;gx+=q*FACE_C[k];gz+=q*FACE_S[k];}
    m/=8;gx/=4*R;gz/=4*R; // the least-squares plane through the eight (Σcos² = 4)
    if(f.fit){const gap=f.fit[0]*sc,bury=f.fit[1]*sc;let lo=0,hi=Math.max(0,h-m);
      for(let k=0;k<8;k++){const dv=FACE_H[k]-(m+gx*FACE_C[k]*R+gz*FACE_S[k]*R);if(dv<lo)lo=dv;else if(dv>hi)hi=dv;}
      if(-lo>gap||hi>bury)return false;}
    lieOn(d,gx,gz,yaw);y-=Math.max(0,h-m)*0.5;}
  else{if(f.sink){const R=f.rest?Math.max(2,sc):2,gx=(hAt(x+R,z)-hAt(x-R,z))/(2*R),gz=(hAt(x,z+R)-hAt(x,z-R))/(2*R),g=Math.hypot(gx,gz);if(f.rest&&g>f.rest)return false;y-=Math.min(1.2,g)*sc*0.25;} // rest (v11.400): a loose block only where the ground under the whole of it is no steeper; a slope read to one side of a wall's lip was the top's, and the block hung off it
    d.rotation.set(f.tilt?(rng()-0.5)*0.3:0,yaw,f.tilt?(rng()-0.5)*0.3:0,'XYZ');}
  d.position.set(x,y,z);return true;}
const FACE_C=[],FACE_S=[],FACE_H=new Float64Array(8);for(let k=0;k<8;k++){FACE_C.push(Math.cos(k*TAU/8));FACE_S.push(Math.sin(k*TAU/8));} // the eight bearings settleOn reads the ground on
// lieOn(d,gx,gz,yaw): local up = the ground normal, yaw kept. Euler YXZ: yaw first, then the pitch and roll that raise local x and
// z by the slope along each (gx,gz = dh/dx, dh/dz).
function lieOn(d,gx,gz,yaw){const c=Math.cos(yaw),sn=Math.sin(yaw),sx=gx*c-gz*sn,sz=gx*sn+gz*c;d.rotation.set(-Math.atan(sz),yaw,Math.atan(sx),'YXZ');}
// Fallen blocks (v11.400; the person, 27 Dec 2026, of the slabs that lay on every steep face: "If the larger rocks aren't as believable … let them go", and of rock without them: "it's going to feel like a scuba diving game now"). A wall is its own
// ground and carries nothing; what has come off it lies at its foot, on ground that can hold it, most of it small and near and the odd big one further out, in falls and not evenly (ROCKS.md: the foot of Kona's escarpment and of Samoa's walls).
// To v11.398 sheets of rock were laid on the face itself, to hide a grid too coarse for it.
// TAL: up, how far up the hill a wall is looked for, m; g, drop: how steep it must be there and how high; slope: the steepest ground a block rests on; p: how many are tried; s: how big, m; sink: how deep it has settled, of its size
const TAL={up:[6,14,24],g:0.8,drop:5,slope:0.75,p:0.9,s:[0.9,7.5],sink:0.28};
function placeCliffs(ch,rng){
  {let lo=0;for(let n=0;n<ch.hg.length;n++)if(ch.hg[n]<lo)lo=ch.hg[n];if(lo>-7)return;} // land and its shallows
  const f=FLORA_BY_ID.ledge,list=[],put=[],d=new THREE.Object3D(),M=3,K=CH_RES/2+1+2*M,L=new Float32Array(K*K),T=new Float32Array(K*K),X=new Float32Array(K*K),s=2*STEP;
  for(let b=0;b<K;b++)for(let a=0;a<K;a++){const i=(a-M)*2,j=(b-M)*2;L[b*K+a]=i>=0&&j>=0&&i<GR&&j<GR?ch.hg[j*GR+i]:sampleH(ch.x0+i*STEP,ch.z0+j*STEP);} // the ground at 9 m, 27 m past the cell's edge: walls are looked for in it, not in the world point by point
  for(let b=0;b<K;b++)for(let a=0;a<K;a++){let m=-1e9;for(let k=Math.max(0,a-M);k<=Math.min(K-1,a+M);k++)m=Math.max(m,L[b*K+k]);T[b*K+a]=m;}
  for(let b=0;b<K;b++)for(let a=0;a<K;a++){let m=-1e9;for(let k=Math.max(0,b-M);k<=Math.min(K-1,b+M);k++)m=Math.max(m,T[k*K+a]);X[b*K+a]=m;} // the highest within reach of each point: most of the sea floor has no wall near and asks no more
  const at=(x,z)=>{const u=clamp((x-ch.x0)/s+M,0,K-1.001),v=clamp((z-ch.z0)/s+M,0,K-1.001),i=Math.floor(u),j=Math.floor(v),p=u-i,q=v-j,n=j*K+i;return (L[n]*(1-p)+L[n+1]*p)*(1-q)+(L[n+K]*(1-p)+L[n+K+1]*p)*q;};
  for(let jj=1;jj<GR-1;jj++)for(let ii=1;ii<GR-1;ii++){
    const n=jj*GR+ii,r0=rng(),r1=rng(),r2=rng(),r3=rng(),r4=rng();if(r0>TAL.p)continue;
    const h=ch.hg[n];if(h>-7||X[(jj>>1)*K+M*K+(ii>>1)+M]-h<TAL.drop)continue;
    const gx=(ch.hg[n+1]-ch.hg[n-1])/(2*STEP),gz=(ch.hg[n+GR]-ch.hg[n-GR])/(2*STEP);if(gx*gx+gz*gz>TAL.slope*TAL.slope)continue; // it rests, or it is not there
    const x=ch.x0+(ii+r1-0.5)*STEP,z=ch.z0+(jj+r2-0.5)*STEP;
    let near=0,drop=0;for(const u of TAL.up){for(let k=0;k<8;k++){const e=at(x+FACE_C[k]*u,z+FACE_S[k]*u)-h;if(e>TAL.drop&&e/u>TAL.g&&!near){near=u;}if(e>drop)drop=e;}if(near)break;}
    if(!near||reefOver(x,z,h,ch.f(x,z))||CC.on&&ccBy(x,z,26))continue; // v11.NNN: what falls from columns is lengths of column (columns.js ccDrums)
    const patch=fbm(x/38+2.1,z/38+7.7,2);if(r3>smooth(0.3,0.56,patch)*(near<8?1:near<16?0.5:0.22))continue; // they come down in falls, not evenly, and thin away from the wall
    const sc=Math.min(TAL.s[0]+(TAL.s[1]-TAL.s[0])*Math.pow(r4,3.2)*(near<8?0.8:1.1),drop*0.45,(-h-TIDE_A1)*0.5); // most small, a few big, and the big ones roll furthest
    let ok=true;for(const p of put)if(Math.hypot(p[0]-x,p[1]-z)<(p[2]+sc)*0.75){ok=false;break;}if(!ok)continue;
    let lo=h;for(let k=0;k<8;k+=2)lo=Math.min(lo,hOut(ch,x+FACE_C[k]*sc*0.6,z+FACE_S[k]*sc*0.6));if(h-lo>sc*0.55)continue; // on its lowest edge: nothing stands clear of the ground, nor hangs off a step
    d.position.set(x,Math.max(lo,h-sc*0.45)+sc*(0.32-TAL.sink),z);lieOn(d,gx,gz,rng()*TAU);
    d.scale.set(sc*(0.85+rng()*0.4),sc*(0.7+rng()*0.45),sc*(0.8+rng()*0.4));d.updateMatrix();
    const j=0.85+rng()*0.25;addLumps(ch,f.lumps,d.matrix,sc*0.9);put.push([x,z,sc]);list.push({m:d.matrix.clone(),x:x,y:h,z:z,tint:rockTint(f.tints[Math.floor(rng()*f.tints.length)],h,ch.f(x,z)).slice(),jit:[j,j,j]});ch.loose.push({geo:f.geo,m:d.matrix.clone(),col:list[list.length-1].tint.map(v=>v*j)}); // the rock of the place (world.js rockAt), lighter or darker and never another hue
  }
  if(list.length)makeInstanced(ch,rng,f.geo,f.mat,f.tints,list,false,false,f);
}
function addLight(ch,x,y,z,color,intensity,distance){const s={x:x,y:y,z:z,color:color,intensity:intensity,distance:distance,d:0};ch.lightSrc.push(s);lightSources.push(s);}
function addPlume(ch,tops,n,size){
  const vp=new Float32Array(n*3);
  tops=tops.map(p=>V3(p.x-ch.ox,p.y,p.z-ch.oz)); // the cell's own frame (v11.110)
  for(let i=0;i<n;i++){const tp=tops[i%tops.length];vp[i*3]=tp.x+rnd(-1,1);vp[i*3+1]=tp.y+rnd(0,25);vp[i*3+2]=tp.z+rnd(-1,1);}
  const vg=new THREE.BufferGeometry();vg.setAttribute('position',new THREE.BufferAttribute(vp,3));
  const pts=new THREE.Points(vg,new THREE.PointsMaterial({color:0x8a8a90,size:size||0.7,transparent:true,opacity:0.35,depthWrite:false}));pts.frustumCulled=false;
  pts.tick=function(dt){for(let i=0;i<n;i++){const tp=tops[i%tops.length];vp[i*3+1]+=2.2*dt;vp[i*3]+=0.3*dt*Math.sin(t+i);if(vp[i*3+1]>tp.y+26+(size||0)*8){vp[i*3+1]=tp.y;vp[i*3]=tp.x+rnd(-1,1);vp[i*3+2]=tp.z+rnd(-1,1);}}vg.attributes.position.needsUpdate=true;};
  ch.group.add(pts);ch.meshes.push(pts);ch.plumes.push(pts);
}
// ---------- the current ----------
// currentAt(x,z,y,out): the water's velocity at a point, from the loaded cell's grid (no sample() calls: the player, every near
// creature and the snow read it each frame): the steady ocean current plus the tidal stream. The steady part runs along the
// contour, in the sense flowYaw gives the fixed flora (their local +z; the colonies' lines trail that way); on flat ground the
// same slow noise angle; speed CUR_MAX at full `flow`. The tidal stream (world.js tidalAt) is the ocean's tide going past the
// island, times its rate now (v10.3: it turns twice a day; on the axis — the fed flank, the wake — it is nothing). Both weaker
// in the bottom boundary layer, and nothing with no cell loaded. The current is the first thing the world does to a body.
const CUR_MAX=1.2;
function currentAt(x,z,y,out){const ch=chunkAt(x,z);if(!ch){out.set(0,0,0);return out;}currentOf(ch,x,z,y,out);return WHIRL.on?whirlAt(x,y,z,ch.h(x,z),out):out;}
// steadyOf(ch,...): the steady current from a given cell (the cell being built gives every sway instance its aCur before it is registered)
function steadyOf(ch,x,z,y,out){
  const fl=ch.f(x,z)[FI.flow],h=ch.h(x,z),gx=(ch.h(x+4,z)-ch.h(x-4,z))/8,gz=(ch.h(x,z+4)-ch.h(x,z-4))/8,gl=Math.hypot(gx,gz);
  let dx,dz;if(gl<0.06){const a=fbm(x*0.003+7,z*0.003+3,2)*TAU*2;dx=Math.sin(a);dz=Math.cos(a);}else{dx=-gz/gl;dz=gx/gl;}
  const sp=CUR_MAX*fl*(0.45+0.55*smooth(0,8,y-h));out.set(dx*sp,0,dz*sp);return out;}
const CURV=V3(0,0,0),CURT=V3(0,0,0);
function currentOf(ch,x,z,y,out){steadyOf(ch,x,z,y,out);const r=tideRate(clockH);if(r!==0){tidalAt(x,z,CURT);const bl=r*(0.45+0.55*smooth(0,8,y-ch.h(x,z)));out.x+=CURT.x*bl;out.z+=CURT.z*bl;}return out;}
// ---------- creatures per cell ----------
// a point in the cell where the envelope holds (weighted rejection); swimmers get proper water (floor under -5), not the surf
function chunkPoint(ch,rng,env,land){for(let k=0;k<40;k++){const x=ch.x0+rng()*CELL,z=ch.z0+rng()*CELL,h=ch.h(x,z);if(land?h<=0.5:h>=-5)continue;if(env&&rng()>=ch.w(env,x,z))continue;return V3(x,h,z);}return null;}
// the cell's mean tolerance for an envelope, over a 6x6 grid of points
// (v11.33: cellW is gone — ecology.js ecoCap does the same 6x6 mean over a cell and is the one the ledger uses.)
function openY(ch,p,rng,lo,hi){if(p.y<OXY.top)return -60-rng()*260; // over the deep the open water's hunters keep above the oxygen minimum (DEEP §2; the chemocline's -450 to v11.95)
  return clamp(p.y+lo+rng()*(hi-lo),p.y+4,-8);}
// v11.26: a cell spawns what the ledger holds for it (ecology.js ecoTake), placed by kind through placeKind — the same routine the
// ledger's recruits use (ecoTick), with off:true (out of the player's sight) and juv:true (born small). The sailers' fleets are the
// lee's and outside the ledger: drifters die of nothing.
function* spawnChunkCreatures(ch,rng){
  const c=ecoCellOf(ch);if(c<0)return;ecoCap(c,ch); // the ledger's cell (v11.105: its patch split if it was coarse)
  // the sailers' fleets: where the eddies keep drifters (the retention field, world.js leeW), on the water, over deep ground; one great sailer in three cells
  const cw=cellLee(ch);if(cw>0.3){const n=Math.round((1+3*cw)*Q.creatures);let g=rng()<0.35;
    for(let k=0;k<n+(g?1:0);k++){let p=null;for(let tr=0;tr<12&&!p;tr++){const x=ch.x0+rng()*CELL,z=ch.z0+rng()*CELL;if(leeW(x,z)>0.3&&ch.h(x,z)<-40)p=V3(x,0,z);}if(!p)break;
      const kind=g&&k===n?'greatsailer':'sailer',c=spawn(ch,kind,p,rng);c.g.rotation.y=rng()*TAU;yield;}}
  for(let ei=0;ei<SPAWN.length;ei++){const e=SPAWN[ei];if(POP.k[ei][c]<0.02)continue;const n=ecoTake(ei,c,rng);if(n>0){const placed=yield* placeKind(ch,e,n,rng,{ent:ei});POP.n[ei][c]=placed/Q.creatures;}} // the ledger holds what stood (a hook with no structure to hang in is not owed)
}
// a point for a kind in the cell, off the player's screen if asked (further than 110 m, or behind the camera and past 30): the
// recruits are never seen appearing
function kindPoint(ch,rng,e,off){for(let tr=0;tr<(off?8:1);tr++){const p=chunkPoint(ch,rng,e.env,!!e.land);if(!p)return null;if(!off||mode!=='play')return p;
  const dx=p.x-player.pos.x,dz=p.z-player.pos.z,d2=dx*dx+dz*dz;if(d2>110*110)return p;if(d2>30*30){T1.set(dx,0,dz);T2.set(0,0,-1).applyQuaternion(camera.quaternion);T2.y=0;if(T1.dot(T2)<0)return p;}}return null;}
// the best of a cell's points for a kind's stations (v11.223, creatures_defs.js STATION): an 8×8 grid jittered over the cell, each scored by the kind's
// envelope and its stations off the cell's own heights (the rise to a neighbour STATION_RUN m off in eight directions — the ledger's 6×6 points are as
// far apart), one drawn by its score squared. Writes the point (on the ground) into p and the wall's way (toward the higher ground) into dir; false
// when the cell has none
const STATION_RUN=CELL/6,ST_DIR=[[1,0],[-1,0],[0,1],[0,-1],[0.7071,0.7071],[0.7071,-0.7071],[-0.7071,0.7071],[-0.7071,-0.7071]],ST_W=new Float32Array(64),ST_X=new Float32Array(64),ST_Z=new Float32Array(64),ST_D=new Int8Array(64);
function stationPoint(ch,e,D,rng,p,dir,st){let tot=0; // st: the row's stations (stOf, v11.230.1)
  for(let n=0;n<64;n++){const x=ch.x0+((n&7)+0.2+0.6*rng())/8*CELL,z=ch.z0+((n>>3)+0.2+0.6*rng())/8*CELL,h=ch.h(x,z);let rise=0,k=0;
    for(let q=0;q<8;q++){const r=ch.h(x+ST_DIR[q][0]*STATION_RUN,z+ST_DIR[q][1]*STATION_RUN)-h;if(r>rise){rise=r;k=q;}}
    const f=ch.f(x,z);let w=envW(e.env,h,ch.slope(x,z),f);if(w>0)w*=stationW(st,h,rise,STATION_RUN,f,D.deepY,x,z);w*=w;ST_W[n]=w;ST_X[n]=x;ST_Z[n]=z;ST_D[n]=k;tot+=w;}
  if(tot<1e-6)return false;let u=rng()*tot;
  for(let n=0;n<64;n++){u-=ST_W[n];if(u<=0||n===63){p.set(ST_X[n],ch.h(ST_X[n],ST_Z[n]),ST_Z[n]);dir.set(ST_DIR[ST_D[n]][0],0,ST_DIR[ST_D[n]][1]);return true;}}
  return false;}
// whether p is out of the player's sight for a recruit (kindPoint's rule: past 110 m, or behind the camera and past 30)
function unseenAt(p){if(mode!=='play')return true;const dx=p.x-player.pos.x,dz=p.z-player.pos.z,d2=dx*dx+dz*dz;if(d2>110*110)return true;if(d2>30*30){T1.set(dx,0,dz);T2.set(0,0,-1).applyQuaternion(camera.quaternion);T2.y=0;if(T1.dot(T2)<0)return true;}return false;}
// place `count` of an entry's kind in the cell in its groups (e.grp), each the way its kind lives: a school for the boids, a pack or
// herd or three spread round a point, a trap or stone lying on its floor, a hook hung in the structure, a lurker among rock, the
// pall in the dark, a floor kind on the floor, the big swimmers in open water. Yields after every member (a build is 1–5 ms);
// returns how many it placed
function* placeKind(ch,e,count,rng,opt){
  const kind=e.kind,D=DEFS[kind],ent=opt.ent!==undefined?opt.ent:-1,o={ent:ent,juv:!!opt.juv},st=stOf(e);let placed=0;
  while(count>0){const g=e.grp?Math.min(e.grp,count):1;count-=g;
    const p=opt.at?opt.at.clone():kindPoint(ch,rng,e,opt.off);if(!p)break;if(opt.at)p.y=ch.h(p.x,p.z); // at: a hatch, at the clutch
    if(e.land){p.y+=0.5;spawn(ch,kind,p,rng,o);placed++;yield;continue;}
    if(D.role==='boid'){if(!opt.juv&&!opt.at){const q=schoolSpot(ch,e);if(q)p.copy(q);} // v11.168: the block's spot for the kind, so the cells round it put their ribbons together
      p.y=D.mid?openY(ch,p,rng,10,50):clamp(p.y+1.5+rng()*5,p.y+1,-4); // mid (v11.66): a swarm of the water column
      let s=schoolNear(kind,p,opt.juv?60:SCHOOL.join),left=g; // v11.168: a recruit, or a cell's school at its block's spot, joins a ribbon of its kind with room
      if(s){const k=Math.min(left,SCHOOL.max-schoolLive(s));for(let i=0;i<k;i++){const q=s.pos.clone().add(V3((rng()-0.5)*4,(rng()-0.5)*2,(rng()-0.5)*4));q.y=clamp(q.y,groundAt(q.x,q.z)+1,-4);const m=spawn(ch,kind,q,rng,schoolOpt(o,rng));m.school=s;s.members.push(m);placed++;yield;}left-=k;}
      if(left>0){yield* makeSchool(ch,kind,p,left,rng,o);placed+=left;}}
    else if(D.role==='swarm'){p.y=openY(ch,p,rng,10,40);const c=spawn(ch,kind,p,rng,o);c.pig=swarmPig(p.x,p.y,p.z);c.q=rng();c.home.copy(p);c.flesh=bioMass(c.def);placed++;yield;} // v11.84: a swarm in the open water over its place, its pigment kind read off the crop there; v11.85: its biomass, which the filter feeders eat through (creatures_ai.js filterIntake)
    else if(st){const dir=V3(0,0,0);if(!stationPoint(ch,e,D,rng,p,dir,st)||(opt.off&&!unseenAt(p)))break; // a kind with stations (v11.223): at the best of the cell's, or not at all — the ledger holds what stood
      const p0=p.clone(),post=p0.clone(),wall=st.indexOf('wall')>=0;for(let i=0;i<g;i++){const q=i===0?p0:p0.clone().add(V3((rng()-0.5)*6,0,(rng()-0.5)*6)),fl=i===0?p0.y:ch.h(q.x,q.z); // v11.227.1: a group (e.grp) stands round the station's point, each at its own floor — the quills' stand, as shrimpfish hang together
        q.y=fl+(D.clear!==undefined?D.clear:D.size*0.35);const c=spawn(ch,kind,q,rng,o);c.wallD=wall?dir:undefined;c.post=post;c.state='sit';if(D.upright){c.pos.y=c.home.y=plumbY(c.def,fl,c);plumbPose(c,true);}else c.home.copy(c.pos);placed++;if(i<g-1)yield;}}
    else if(e.grp){const sp=kind==='grazer'?16:kind==='arrow'?8:5;for(let i=0;i<g;i++){const q=p.clone().add(V3((rng()-0.5)*sp,0,(rng()-0.5)*sp)),h=ch.h(q.x,q.z);if(e.mid){q.y=h;q.y=openY(ch,q,rng,10,50);}else q.y=D.floor?h+1.5+rng()*1.5:clamp(h+1+rng()*4,h+1,-5);const c=spawn(ch,kind,q,rng,o);if(e.mid)c.pel=true;placed++;yield;}} // mid (v11.230.1): a pack in the water column, which keeps to its depth (setWander)
    else if(D.role==='trap'){p.y+=(D.clear!==undefined?D.clear:D.size*0.35)+0.05;if(solidPush(p,1.5,null,ch))continue;const c=spawn(ch,kind,p,rng,o);c.state='sit';c.g.rotation.y=rng()*TAU;placed++;} // the trap, the stone: lying on its floor, any way round (by role since v11.66)
    else if(D.role==='ambush'&&D.hang){let ok=false;for(let tr=0;tr<6&&!ok;tr++){const q=chunkPoint(ch,rng,e.env);if(!q)break;p.copy(q);p.y=clamp(p.y+5+rng()*9,p.y+4,-6);ok=!solidPush(p,2.5,null,ch);}if(!ok)continue;const c=spawn(ch,kind,p,rng,o);c.state='sit';c.g.rotation.y=rng()*TAU;placed++;} // the hook: hung up in the structure
    else if(D.role==='ambush'){let ok=false;for(let tr=0;tr<6&&!ok;tr++){const q=chunkPoint(ch,rng,e.env);if(!q)break;p.copy(q);p.y+=(D.clear!==undefined?D.clear:D.size*0.35)+0.1;ok=!solidPush(p,2,null,ch);}if(!ok)continue;const c=spawn(ch,kind,p,rng,o);c.state='sit';c.g.rotation.y=rng()*TAU;placed++;} // the lurker among rock, the hood under the sand (v11.66: by role, at its own clearance)
    else if(kind==='pall'){if(p.y>OXY.core[0]+20)continue;p.y=Math.max(p.y+10,OXY.core[0]-rng()*(OXY.core[0]-OXY.core[1]));spawn(ch,'pall',p,rng,o);placed++;} // in the oxygen minimum's core, -500..-800, off the mud (v11.96, DEEP §2; below the chemocline to v11.95)
    else if(D.floor){p.y+=D.size*0.35+0.3;spawn(ch,kind,p,rng,o);placed++;} // rasp, watcher, tread, picker, scuttle: on the floor
    else if(kind==='veil'){p.y=openY(ch,p,rng,30,110);spawn(ch,'veil',p,rng,o);placed++;}
    else if(kind==='ridge'||kind==='ortho'||kind==='abyssal'){p.y=openY(ch,p,rng,15,80);const c=spawn(ch,kind,p,rng,o);placed++;if(D.spear&&!opt.off&&bandPut(c)&&!opt.juv)for(let q=bandGather(ch,ent);q>0;q--){yield;bandPut(spawn(ch,kind,p,mulberry((ch.i*7919^ch.j*104729^q*31)>>>0),o));placed++;}} // v11.493: an ortho with the pack that is near (orthos.js)
    else if(kind==='great'){p.y=openY(ch,p,rng,4,12);spawn(ch,'great',p,rng,o);placed++;}
    else if(kind==='eel'){p.y=openY(ch,p,rng,2,12);spawn(ch,'eel',p,rng,o);placed++;}
    else{p.y=openY(ch,p,rng,6,60);spawn(ch,kind,p,rng,o);placed++;}
    yield;
  }
  return placed;
}
// ---------- streaming ----------
// Generation is a generator so it can be spread over frames under a time budget.
// v11.447: a cell is the one thing built with the reef's blocks on its ground (world.js RB_OFF), so they are on from step to step here and off between
function* genChunk(i,j){yield* rbStep(genCell(i,j),false);}
function* genCell(i,j){
  const rng=mulberry(((i*73856093)^(j*19349663)^0x5bd1e995)>>>0);
  const ch=makeChunk(i,j);yield* ccWarm(ch.x0,ch.z0,ch.x0+CELL,ch.z0+CELL);yield* ccRods(ch.x0,ch.z0,ch.x0+CELL,ch.z0+CELL);yield* reefFind(ch);
  for(let jj=0;jj<GR;jj++){sampleRow(ch,jj);if(jj%2===1)yield;} // two rows a step (v11.12): 98 samples at ~35 µs is 3.4 ms; six rows was 10 against a 6 ms budget
  const fine=yield* fineGrid(ch);finishGrid(ch);yield* buildTerrain(ch,fine);yield;
  // v11.22, the order: rock first (the structures' collision, the cliffs' ledges, the cell's blocks), then everything that grows, each
  // asking the hash before it stands (clearOf). One rng stream per entry (v11.2), so the order moves nothing
  yield* placeBigSolids(ch);yield;yield* rbCell(ch);yield;yield* vtCell(ch);yield;
  const h0=ch.h,cc=CC.on&&ch.x0<CC_B[2]&&ch.x0+CELL>CC_B[0]&&ch.z0<CC_B[3]&&ch.z0+CELL>CC_B[1],h1=cc?(x,z)=>ccLedge(x,z,h0(x,z)):h0; // v11.NNN: to what grows, a column's top is ground (columns.js ccLedge)
  ch.h=h1;yield* ygCell(ch);yield;const sm=yield* smCell(ch);ch.h=h0;yield;yield* coralCell(ch);yield;yield* owLay(ch,sm);yield; // v11.450: the reef's middle sizes stand before anything small asks for a place; and before the skin is laid (v11.466), which fits itself round all of them and under them; what sits on rock keeps off the skin, so it is last
  
  yield* placeRockSolids(ch);yield;
  placeCliffs(ch,rng);yield;
  for(const f of FLORA){if(f.mat!==MATROCK||f.farRock)continue;yield* placeFloraType(ch,mulberry((((i*73856093)^(j*19349663)^hashStr(f.id))>>>0)),f);yield;}
  yield* sndCell(ch,ch.loose);ch.loose=null;yield; // v11.472: the sand against all of it
  ch.h=h1;for(const f of FLORA){if(f.mat===MATROCK)continue;yield* placeFloraType(ch,mulberry((((i*73856093)^(j*19349663)^hashStr(f.id))>>>0)),f);yield;}
  ch.h=h0;yield* spawnChunkCreatures(ch,rng);lineLoad(ch);fallsLoad(ch);bodiesLoad(ch); // the player's broods that lie in it (line.js, v11.69); the falls in it (v11.99); the bodies it held (v11.487)
  scene.add(ch.group);chunks.set(ch.k,ch);CHUNK_V++;farCellChanged(i,j);shadowDirty(ch);
}
function loadChunkNow(i,j){if(chunks.has(ckey(i,j)))return;const g=genChunk(i,j);while(!g.next().done){}}
function unloadChunk(ch){
  scene.remove(ch.group);for(const P of ch.pooled)poolRemove(P,ch);ch.pooled.length=0; // the cell's blocks out of the species pools (v11.52)
  for(const m of ch.meshes){if(m.geometry&&!FLORA.some(f=>f.geo===m.geometry||(f.glow&&f.glow.geo===m.geometry)))m.geometry.dispose();if(m.isInstancedMesh)m.dispose();if(m.isPoints&&m.material)m.material.dispose();}
  for(const s of ch.lightSrc){const k=lightSources.indexOf(s);if(k>=0)lightSources.splice(k,1);}
  bandKeep(ch);lineUnload(ch);ecoWriteBack(ch);bandScatter(ch);fallsUnload(ch);bodiesUnload(ch); // the player's broods counted (line.js, v11.69); the living go back into the ledger (v11.26); the dead stay dead
  for(let i=ch.eggs.length-1;i>=0;i--)removeEgg(ch.eggs[i]); // the clutches go with the cell; the ledger keeps their count
  for(let i=ch.sheds.length-1;i>=0;i--)removeShed(ch.sheds[i]); // and the sheds dropped in it (v11.66)
  for(const c of ch.creatures)disposeCreature(c);
  for(let i=creatures.length-1;i>=0;i--)if(creatures[i].gone)creatures.splice(i,1);
  for(let i=carcasses.length-1;i>=0;i--)if(carcasses[i].gone)carcasses.splice(i,1);
  for(let i=schools.length-1;i>=0;i--){const s=schools[i];if(s.chunk!==ch&&!s.members.some(m=>m.chunk===ch))continue;s.members=s.members.filter(m=>m.chunk!==ch&&m.alive); // v11.168: a school of several cells keeps the members of the others
    if(s.chunk===ch){const m=s.members[0];if(m&&m.chunk&&m.chunk!==ch){s.chunk=m.chunk;m.chunk.schools.push(s);}else schools.splice(i,1);}}
  chunks.delete(ch.k);CHUNK_V++;farCellChanged(ch.i,ch.j);shadowDirty(ch);
}
let activeGen=null,activeKey=null;
function manageChunks(budgetMs){
  const t0=performance.now();if(pick.on)poolSnap(PICK.isle[0],PICK.isle[1]);else poolSnap(camera.position.x,camera.position.z); // the render origin follows the camera (v11.110; v11.113 the camera, not the player: the GPU's numbers matter round the eye)
  const ci=cellOf(player.pos.x),cj=cellOf(player.pos.z);
  if(!pick.on)for(const ch of chunks.values())if(Math.max(Math.abs(ch.i-ci),Math.abs(ch.j-cj))>LOAD_R+1){unloadChunk(ch);break;} // one a frame (v11.12): crossing a cell line used to drop a whole column at once — forty creatures and two dozen geometries each
  if(!activeGen){
    let best=null,bd=1e9;
    for(let dj=-LOAD_R;dj<=LOAD_R;dj++)for(let di=-LOAD_R;di<=LOAD_R;di++){const i=ci+di,j=cj+dj;if(!gridIn(i,j))continue;if(chunks.has(ckey(i,j)))continue;const d=di*di+dj*dj;if(d<bd){bd=d;best=[i,j];}}
    if(!best)return;
    activeGen=genChunk(best[0],best[1]);activeKey=ckey(best[0],best[1]);
  }
  while(performance.now()-t0<budgetMs){const r=activeGen.next();if(r.done){activeGen=null;activeKey=null;break;}}
}
function cellsPending(){const ci=cellOf(player.pos.x),cj=cellOf(player.pos.z);let n=activeGen?1:0;for(let dj=-LOAD_R;dj<=LOAD_R;dj++)for(let di=-LOAD_R;di<=LOAD_R;di++){const i=ci+di,j=cj+dj;if(gridIn(i,j)&&!chunks.has(ckey(i,j)))n++;}return n;} // the cells manageChunks still owes round the streaming centre, one mid-build counted (v11.189: the boot waits for none)
const frustum=new THREE.Frustum(),_pm=new THREE.Matrix4();
let visibleChunks=0;
function cullChunks(dt){
  _pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(_pm);visibleChunks=0;
  const cx=camera.position.x,cz=camera.position.z;
  for(const ch of chunks.values()){const d=Math.hypot(ch.cx-cx,ch.cz-cz);const v=d<FAR+CELL&&frustum.intersectsSphere(ch.sphere);ch.group.visible=v;if(v){visibleChunks++;for(const p of ch.plumes)p.tick(dt);}
    // the flora's draw distance (v11.12, scene.js FLORA_FAR): a cell whose nearest edge is past it draws no instanced flora (the shader has
    // already collapsed the small things one by one on the way out) and its far impostors come on in their place (far.js farApplyCell)
    const ex=Math.max(ch.x0-cx,cx-ch.x0-CELL,0),ez=Math.max(ch.z0-cz,cz-ch.z0-CELL,0),near=ex*ex+ez*ez<FLORA_FAR*FLORA_FAR;
    if(near!==ch.near){ch.near=near;for(const m of ch.flora)m.visible=near;farCellDrawn(ch.i,ch.j);}}
  reefDraw(); // the reef's skin (v11.404, coral.js)
  flDraw(); // the animals in its shade (v11.448, flowers.js)
  poolCull(dt); // the species pools follow the cells' visibility (v11.52.1; v11.125 by flags)
}
