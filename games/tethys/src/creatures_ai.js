// creatures_ai.js — registry, spawning (with far-LOD bake), behaviours, per-frame update
const creatures=/** @type {Creature[]} */([]),schools=[],carcasses=[],eggs=[]; // Creature: spawn's closed shape (v11.193, test/types.js) // carcasses (v11.26): the dead, lying where they fell until eaten or gone; eggs: the clutches
// ---------- the scans' grid (v11.238) ----------
// A school's look for a threat, a grazer's and a hunter's for prey each walked every creature (1,380 at the forest's shelf), a dozen times a step:
// a fifth of the creatures' work, and most of what the behaviour passes v11.221–236 added to it. CG holds the live creatures by a CG.s-metre square
// of x,z for the step: built when the step's schools are read (updateSchools), a body moved to its new square right after its own update
// (updateCreatures), one born in the step put in at spawn. A scan takes the squares its reach covers (cgNear) in `creatures`' own order (seq: spawn
// order, which every splice keeps) and tests them as the walk over all did — the same bodies in the same order, every other one already out of reach
// at its first distance test — so every choice is the same to the bit (test/frames.js's hash; test/scangrid.js holds each scan to the walk). It
// holds because inside the step's loop a body moves only in its own update (the holds and the contact move bodies after the loop, and CG is off by
// then); a body killed or removed in the step stays in its square and is skipped as the walk skipped it (`alive` is every scan's first test). Off
// (CG.on false: outside the step, or a reach over CG.maxC squares) a scan walks every creature, as before.
let CSEQ=0;
// a flat hash of the squares (v11.238's first cut was a Map of arrays by key: its upkeep was a third of what it saved): CG.list the step's creatures,
// CG.key each one's square, CG.next its chain in CG.head's bucket. A square's key packs its two indices, each mod 16384 — the world is under 16384
// squares across, so no two of it share one; a bucket shared by two squares is told apart by the key.
const CG={on:false,s:32,maxC:144,n:0,head:new Int32Array(4096),key:new Int32Array(2048),next:new Int32Array(2048),list:/** @type {Creature[]} */([])},CG_OUT=/** @type {Creature[]} */([]);
function cgK(x,z){return (Math.floor(x/CG.s)&16383)<<14|(Math.floor(z/CG.s)&16383);}
function cgH(k){return Math.imul(k,0x9E3779B1)>>>20;} // 0..4095: CG.head's bucket
function cgLink(i,k){const h=cgH(k);CG.key[i]=k;CG.next[i]=CG.head[h];CG.head[h]=i;}
function cgPut(c){const i=CG.n++;if(i>=CG.key.length){const K=new Int32Array(i*2),N=new Int32Array(i*2);K.set(CG.key);N.set(CG.next);CG.key=K;CG.next=N;}
  CG.list[i]=c;c.cgI=i;cgLink(i,cgK(c.pos.x,c.pos.z));}
function cgBuild(){CG.head.fill(-1);CG.n=0;CG.list.length=0;for(const c of creatures){if(c.alive)cgPut(c);else c.cgI=-1;}CG.on=true;}
function cgMove(c){const i=c.cgI;if(i<0){cgPut(c);return;}const k=cgK(c.pos.x,c.pos.z),k0=CG.key[i];if(k===k0)return;
  const h=cgH(k0),N=CG.next;let p=CG.head[h];if(p===i)CG.head[h]=N[i];else{while(p>=0&&N[p]!==i)p=N[p];if(p>=0)N[p]=N[i];} // out of its old chain
  cgLink(i,k);}
const cgBySeq=(/** @type {Creature} */a,/** @type {Creature} */b)=>a.seq-b.seq;
// every live creature within R of x,z on the ground plane, and some past it, in `creatures`' order; null when off or the reach is too wide (walk them all).
// R+1: a body at exactly the reach's edge in x or z is never lost to rounding. The array is shared: a scan reads it before anything else asks
function cgNear(x,z,R){if(!CG.on)return null;R+=1;const s=CG.s,i0=Math.floor((x-R)/s),i1=Math.floor((x+R)/s),j0=Math.floor((z-R)/s),j1=Math.floor((z+R)/s);if(!((i1-i0+1)*(j1-j0+1)<=CG.maxC))return null;
  const out=CG_OUT,H=CG.head,N=CG.next,K=CG.key,L=CG.list;out.length=0;
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=(i&16383)<<14|(j&16383);for(let q=H[cgH(k)];q>=0;q=N[q])if(K[q]===k)out.push(L[q]);}
  if(out.length>1)out.sort(cgBySeq);return out;}
// The eggs (v11.26): a birth the ledger owes a loaded cell is laid as a clutch on the floor near an adult of its kind — a knot of
// translucent spheres the clade's colour, sized to the animal — and hatches after ECO.hatch days (by mass^¼: a flicker's in five
// minutes, a ridge's in a day and a half) into juveniles at the clutch. A clutch is a carcass to the scavengers (findCarcass): eaten
// down, it hatches fewer. The ledger counts the unhatched as living; a clutch eaten is a debit
const EGG_GEO={},EGG_COL={ringmouths:[0.60,0.70,0.62],slowbloods:[0.74,0.64,0.50],hingeshells:[0.84,0.82,0.72],drifters:[0.8,0.8,0.8]};
function eggGeo(clade){let g=EGG_GEO[clade];if(g)return g;const col=EGG_COL[clade]||EGG_COL.hingeshells,rng=mulberry(77),P=[];
  for(let i=0;i<7;i++){const a=rng()*TAU,r=i?0.9+rng()*0.6:0;P.push(part(G.sph(0.85+rng()*0.3,6,5),Math.cos(a)*r,0.3+(i?rng()*0.5:0.6),Math.sin(a)*r,col));}
  return EGG_GEO[clade]=merge(P);}
function layEggs(ch,e,ei,n,rng){
  const kind=e.kind,D=DEFS[kind],EK=ecoOf(kind);let at=null;const adults=[];for(const o of ch.creatures)if(o.alive&&o.ent===ei&&!o.def.juv)adults.push(o);
  if(adults.length){const a=adults[Math.floor(rng()*adults.length)];at=V3(a.pos.x+(rng()-0.5)*8,0,a.pos.z+(rng()-0.5)*8);}
  else{at=chunkPoint(ch,rng,e.env,!!e.land);if(!at)return 0;}
  const h=ch.h(at.x,at.z);if(!e.land&&h>-4)return 0;at.y=h+ogUp(at.x,at.z);if(solidPush(at,0.6,null,ch))return 0;
  const sz=0.12*Math.pow(D.size,0.6),m=new THREE.Mesh(eggGeo(specOfKind(kind)?specOfKind(kind).clade:'hingeshells'),MATT);m.position.copy(at);m.scale.setScalar(sz);m.rotation.y=rng()*TAU;scene.add(m);
  const egg={mesh:m,pos:at,ent:ei,e:e,kind:kind,chunk:ch,n:n,n0:n,t:ECO.hatch*Math.pow(EK.mass,0.25)*DAY_S*(0.8+0.4*rng()),flesh:n*sz*sz*sz*40,flesh0:n*sz*sz*sz*40,gone:false,def:{size:sz*2},egg:true};
  eggs.push(egg);ch.eggs.push(egg);POP.laid+=n;return n;
}
function removeEgg(g){g.gone=true;if(g.brood&&g.brood._egg===g)g.brood._egg=null;scene.remove(g.mesh);let k=eggs.indexOf(g);if(k>=0)eggs.splice(k,1);k=g.chunk.eggs.indexOf(g);if(k>=0)g.chunk.eggs.splice(k,1);}
function updateEggs(dt){
  for(let i=eggs.length-1;i>=0;i--){const g=eggs[i];
    if(g.flesh<g.flesh0){const left=Math.ceil(g.n0*Math.max(0,g.flesh)/g.flesh0);if(left<g.n){if(g.ent>=0){const c=ecoId(g.chunk.i,g.chunk.j);if(c>=0)POP.n[g.ent][c]=Math.max(0,POP.n[g.ent][c]-(g.n-left)/Q.creatures);}POP.eaten+=g.n-left;g.n=left;if(g.brood)g.brood.n=left;} // a brood's clutch (line.js, v11.69) is outside the ledger: its record is debited instead
      if(g.n<=0){removeEgg(g);continue;}}
    g.t-=dt;if(g.t<=0&&g.brood){broodHatch(g);removeEgg(g);continue;}if(g.t<=0){const r=placeKind(g.chunk,g.e,g.n,mulberry((g.pos.x*131+g.pos.z*7)|0),{ent:g.ent,juv:true,at:g.pos});let q=r.next();while(!q.done)q=r.next();POP.hatched+=q.value||0;removeEgg(g);}}
}
let visibleCreatures=0;

// The static geometry of a kind is shared by every individual (v11.12): a build merges the same body for every creature of a kind
// (the rest pose, the kind's palette) and its far-LOD bake is a second full copy — 1100 resident creatures carried 1100 of each, a
// 455 MB heap at boot. The first spawn of a kind donates its meshes' geometries and its bake; the rest point at them and drop their
// own. The rigs (skinned every frame) stay per creature; the lab's placed species ('lab', a changing spec) is never cached. The
// build itself ran per spawn to v11.148: only the copies and the uploads were saved. Since v11.149 it is replayed from the kind's first (tapeBuild, below).
const KIND_GEO={},SHARED_GEO=new Set();
// A juvenile (v11.26): a recruit is born at ECO.juv of its kind's scale and grows up off screen (growUp). Its def is its kind's with the
// size-dependent numbers scaled, every other number the adult's (a flat copy since v11.149, creatures_defs.js defFlat); its geometry is cached apart (KIND_GEO 'kind~')
const JUV_DEF={};
// a kind's spec: the roster's, or the def's own (v11.69: the young of the player's line, a kind per spec — line.js lineKind)
function specOfKind(k){return SPECS[k]||(DEFS[k]&&DEFS[k].spec)||null;}
function juvDef(kind){let j=JUV_DEF[kind];if(j)return j;const d=DEFS[kind],s=ECO.juv,sp=specOfKind(kind);j=JUV_DEF[kind]=scaledDef(d,s);j.juv=true;j.build=()=>compile(sp,s*(sp.s||1));return j;}
// ---------- the individual (v11.66, the hingeshell variety pass — the infrastructure is every clade's) ----------
// Two of a kind were identical to v11.65: one geometry per kind, one palette, the juvenile the only variation. Now every animal the ledger places
// draws three things at its spawn, from the cell's own rng so a cell comes back the same: a size within VARY.spread of its kind's (an instance
// scale on the group over the shared geometry — nothing is rebuilt; the hit capsules, the contact and the calculator's numbers follow through
// scaledDef and the group's scale); a coat class from the place's chemistry (creatures_spec.js coatClassAt: rust, lime, sulfide, manganese, the
// young rock's dark — PLANET's shell-colour rule), which is a geometry per kind and class in KIND_GEO since the palette is baked into the vertex
// colours (buildKind: ~0.5 ms and a few thousand vertices a class, only the classes a kind is met in); and, for a clade that moults
// (GRAMMAR.moult), whether it is in the soft state — pale, its valves clamped, laid against the nearest solid, still, and covered by skin instead
// of plate so anything with an edge can open it (PLANET: the only time a hingeshell is edible; a hunter takes a soft body of any kind down to
// MOULT.prey of its own mass, findPrey). A soft one hardens after MOULT.soft days × mass^¼ (a fresh adult in its place, out of sight, as a
// juvenile grows up); a hard one carries a clock to its next moult (MOULT.every days × mass^¼) and, out of sight, is replaced by its soft twin with
// its cast carapace left on the floor beside it (a mesh per shed, gone after MOULT.shedT days). Older sheds lie about as debris: a flora entry per
// moulting kind (shedFlora: the body flattened in the shed coat, MAT, placed by the kind's own envelopes through chunks.js placeFloraType `envs`,
// clearOf like any small flora, one pool draw per kind). The boids skip the soft state (a soft one in a swarm is eaten at once, and a ribbon's mean
// would drag on it). Anything outside the ledger (ent −1: the lab's placed spec, the fleets, the tests' bodies) is built plain.
const VARY={spread:0.15}; // ±: the adult size band as a fraction of the kind's size
const MOULT={frac:0.05,soft:1,cue:1,every:20,hide:6,prey:0.5,shedT:4,shedPer:0.5,keep:0.85}; // frac: the share of a moulting clade's placed adults that start soft; soft: game days soft at unit mass (× mass^¼; 0.5 to v11.231 — LINEAGE §12.34, v11.232: a decapod's twentieth of its intermoult); cue: the game hours before a moult its valves stay down and it rests (premoult, v11.232); every: game days between moults at unit mass (× mass^¼); hide: m a soft one looks about for a solid to lie against; prey: a hunter takes a soft body of any kind while its own mass is at least this share of the body's; shedT: game days a cast carapace dropped in play lasts; shedPer: sheds placed per cell per unit of the kind's capacity; keep: a shed's scale against the animal's (it grew at the moult)
function moults(kind){const sp=specOfKind(kind),g=sp&&GRAMMAR[sp.clade];return !!(g&&g.moult);}
// the kind built in a coat class (and, v11.225, an individual's variant: its morph and its age's marks): its PAL preset swapped for the shifted twin
// for the build and put back (the zoo's own trick for the variants). d is the variant's def when there is one, so its tape is its own
function buildKind(d,kind,cls,vx){const sp=specOfKind(kind),pk=sp&&typeof sp.coat==='string'?sp.coat:null,mo=!!vx&&(vx.m!=='type'||vx.o);if((!cls&&!mo)||!pk||!PAL[pk])return tapeBuild(d,kind,cls);const p0=PAL[pk];let p=p0;
  if(vx&&MORPHS[vx.m])p=palMorph(p,MORPHS[vx.m]);if(vx&&vx.o&&vx.op&&MORPHS[vx.op])p=palMorph(p,MORPHS[vx.op]);PAL[pk]=cls?coatChem(p,cls,sp.clade):p;try{return tapeBuild(d,kind,cls);}finally{PAL[pk]=p0;}}
// a palette through a morph's or a mark's transform (creatures_defs.js MORPHS), the eyes, mouth and claws left as they are
function palMorph(pal,fn){const out={};for(const key in pal){const c=pal[key];if(PAL_FIXED[key]||!Array.isArray(c)){out[key]=c;continue;}const c0=rgb2hsl(c),h=fn(c0,key);out[key]=h===c0?c:hsl2rgb(h[0],clamp(h[1],0,1),clamp(h[2],0.02,0.97));}return out;} // a key the transform hands back untouched is the palette's own colour, not its round trip through hsl
// ---------- the individual's variants (v11.225; creatures_defs.js VARIETY, VARIETY.md §4) ----------
// indiv(kind, seed): the animal a seed gives — its morph m (an index into the row's morphs, by frequency), its proportion set b, whether it is old o
// (its age rank past the row's old), its size k (the growth law at its age, times its own share of the range) — or null for a kind with no row.
// variantOf(kind, ind): the variant it is built as, shared: its key (morph.set, 'o' if old), its def (derive's numbers for its own spec, a flat copy
// of the kind's: test/live.js's one shape) and its morph for buildKind. A kind builds at most its budget (max) of them; past it an animal takes the
// nearest one built — the type's set, then the common morph, then the type — so a common kind fills its budget and a rare one never does.
const VAR_KINDS={},KIND_LOD={}; // KIND_LOD (v11.226): the far bakes an individual's variants share, by kind, morph, age and class (spawn)
function varKind(kind){let V=VAR_KINDS[kind];if(V!==undefined)return V;const R=VARIETY[kind],sp=SPECS[kind];if(!R||!sp)return VAR_KINDS[kind]=null;const C=VARIETY_CLADE[sp.clade]||VARIETY_CLADE.ringmouths;
  return VAR_KINDS[kind]={row:R,max:R.max||C.max,sets:R.sets||C.sets,range:R.range!==undefined?R.range:C.range,grow:R.grow||C.grow,oldPal:R.oldPal!==undefined?R.oldPal:C.oldPal,vary:R.vary||autoVary(sp),keys:new Map()};}
// the proportions a species varies when its row lists none (v11.226): VARY_AUTO's by each of its parts' kinds and its core's
function autoVary(sp){const out=[],seen={};for(const p of sp.parts){const L=VARY_AUTO[p.kind];if(!L||seen[p.kind])continue;seen[p.kind]=1;for(const v of L)out.push([p.kind,v[0],v[1]]);}
  const C=VARY_AUTO.core[sp.core.kind];if(C)for(const v of C)out.push(['core',v[0],v[1]]);return out;}
function indivSeed(ch,ent,nth){return ((ch.i*73856093)^(ch.j*19349663)^Math.imul(ent+1,83492791)^Math.imul(nth+1,0x9E3779B1))>>>0;} // the cell, the entry, its place among them: the same animal each visit while the counts hold
function nthOf(ch,ent){let n=0;for(const c of ch.creatures)if(c.ent===ent)n++;return n;}
// a morph's favour at a place (v11.226.1; creatures_defs.js FAVOUR): its frequency's multiplier, 1 with no place or no term
function favourOf(mo,P){const t=mo.length>2?mo[2]:MORPH_FAVOUR[mo[0]];if(!P||!t||t==='none')return 1;const v=P[t];return v===undefined?1:lerp(FAVOUR.k[0],FAVOUR.k[1],v*v);}
// the place an animal is drawn at, as the favour's terms (v11.226.1): one literal, every key at once
function placeOf(ch,pos){const x=pos.x,z=pos.z,y=pos.y,h=ch.h(x,z),f=ch.f(x,z),cls=coatClassAt(h,y,f,null,chemoAt(x,z)),young=/d$/.test(cls),gt=Math.min(1,(GROUND_TONE[young?cls.slice(0,-1):cls]||0)+(young?0.35:0)),near=smooth(60,5,y-h);
  return {dark:Math.max(smooth(-15,-250,y),gt*near,0.85*smooth(-80,-450,h)),lit:smooth(-60,-8,y),rock:f[FI.sub]*near,sand:(1-f[FI.sub])*near,floor:near,vent:f[FI.heat],nut:f[FI.nut]};}
function indiv(kind,seed,P){const V=varKind(kind);if(!V)return null;const R=V.row,r=mulberry(seed);let W=0;for(let i=0;i<R.morphs.length;i++)W+=R.morphs[i][1]*favourOf(R.morphs[i],P);
  let u=r()*W,m=R.morphs.length-1;for(let i=0;i<R.morphs.length;i++){u-=R.morphs[i][1]*favourOf(R.morphs[i],P);if(u<=0){m=i;break;}} // P: the place (placeOf), or null — the frequencies as written
  const q=r(),b=V.sets>1?Math.floor(r()*V.sets):0,k=GROW[V.grow](q,R.size,P?P.nut:undefined)*(1+V.range*(2*r()-1));return {m:m,b:b,o:q>=R.old,k:k};} // the place's food for a law that reads it (the drifters')
// a param's registry entry: a part kind's (PARTS) or, for 'core', the core kind's (CORES)
function regParam(target,sp,param){const R=target==='core'?CORES[sp.core.kind]:PARTS[target];return R&&R.params?R.params[param]:undefined;}
// a param moved within its believable band (the registry's b), widened to hold the type's own value
function bandClamp(P,v,t){const b=P&&P.b;return b?clamp(v,Math.min(b[0],t),Math.max(b[1],t)):v;}
// the spec of proportion set b, old or not: set 0 is the type's; the others move each of the row's params by up to its fraction, drawn from the kind's
// own seed so a set is the same in every session; old, the shell takes the row's oldShell (a straightshell's tip shed: the shell's hit capsule follows)
function variantSpec(kind,m,b,o){const V=varKind(kind),R=V.row,sp=JSON.parse(JSON.stringify(SPECS[kind])),r=mulberry((hashStr(kind)^Math.imul(b+1,0x85EBCA6B))>>>0),mp=MORPH_PAT[R.morphs[m][0]];
  const fm=R.forms&&R.forms[R.morphs[m][0]];if(fm)for(const k in fm){const o2=k==='core'?sp.core:sp.parts.find(q=>q.kind===k);if(o2)Object.assign(o2,JSON.parse(JSON.stringify(fm[k])));} // a form (v11.511; the row's `forms`): the morph's own numbers for a part, before the draws
  if(mp)sp.pattern=Object.assign({},mp); // a pattern morph (v11.226): its own pattern in place of the clade's
  if(b>0)for(const v of V.vary){const f=v[2]*(2*r()-1),o2=v[0]==='core'?sp.core:sp.parts.find(q=>q.kind===v[0]);if(!o2)continue; // a draw for every entry, used or not, so a set is the same whatever the spec omits
    if(v[1]==='prof'){if(Array.isArray(o2.prof))o2.prof=o2.prof.map(e=>[e[0]*(1+f),e[1]]);continue;} // the lathe's girth: every radius of its profile
    const P=regParam(v[0],sp,v[1]),t=typeof o2[v[1]]==='number'?o2[v[1]]:P&&typeof P.d==='number'?P.d:undefined;if(t===undefined)continue;o2[v[1]]=bandClamp(P,t*(1+f),t);}
  if(o&&R.oldShell){const p=sp.parts.find(q=>q.kind==='shell');if(p){const L0=p.L;for(const k in R.oldShell)if(typeof p[k]==='number')p[k]*=R.oldShell[k];
    if(L0&&p.L!==L0&&sp.hit&&p.z0!==undefined)sp.hit.forEach((h,i)=>{if(i===0||h.own==='shell')for(const e of [h.a,h.b])if(e[2]<p.z0)e[2]=p.z0-(p.z0-e[2])*p.L/L0;});}} // every capsule of the shell's (v11.511: a wound one has two)
  return sp;}
function variantDef(kind,sp){const d=defFlat(DEFS[kind]);defPhysics(d,sp);d.build=()=>compile(sp);return d;} // the kind's def with its own build and derive's numbers for it
function variantOf(kind,ind){const V=varKind(kind),ok=ind.o?'o':'',key=ind.m+'.'+ind.b+ok;let x=V.keys.get(key);if(x)return x;
  if(V.keys.size>=V.max)for(const k2 of [ind.m+'.0'+ok,'0.'+ind.b+ok,'0.0'+ok,'0.0']){x=V.keys.get(k2);if(x)return x;}
  x={key:key,m:V.row.morphs[ind.m][0],o:ind.o,op:V.oldPal,def:variantDef(kind,variantSpec(kind,ind.m,ind.b,ind.o))};V.keys.set(key,x);return x;} // op: the clade's (or the row's) palette for the old
// v11.149 (the creature performance pass; parts.js GEO_TAPE): a kind's body built once per def and coat class, then replayed — its first build's
// merges recorded, every later build of it handed them back, its primitives not made. A def is a kind's (DEFS, a juvenile's JUV_DEF, a line's
// kind per spec), so the tape is kept on it (a WeakMap: a def that goes, goes with it); the lab's placed spec is built whole, as it changes. A
// replay that does not match its recording (a builder made non-deterministic) is a fault: it warns, drops the tape and builds whole.
// BUILD_TAPE.on false builds whole every time, as to v11.148 (test/bench_creatures.js, the comparison)
const BUILD_TAPE={on:true,map:new WeakMap()};
function tapeBuild(d,kind,cls){if(!BUILD_TAPE.on||kind==='lab'||GEO_TAPE!==null)return d.build();let M=BUILD_TAPE.map.get(d);if(!M)BUILD_TAPE.map.set(d,M=new Map());const key=cls||'',L=M.get(key);
  if(L){let b=null,err=null;GEO_TAPE=new GeoTape(true,L);try{b=d.build();if(GEO_TAPE.i!==L.length)throw new Error('the build tape: '+GEO_TAPE.i+' of '+L.length+' merges replayed');}catch(e){err=e;}finally{GEO_TAPE=null;}
    if(!err)return b;console.warn('tapeBuild: '+kind+(key?' @'+key:'')+' built whole: '+err.message);M.delete(key);return d.build();}
  const T=new GeoTape(false,[]);GEO_TAPE=T;let b;try{b=d.build();}finally{GEO_TAPE=null;}M.set(key,T.list);return b;}
// a def with the size-dependent numbers scaled by k (a juvenile at ECO.juv, an adult's band at VARY): a flat copy of the kind's (v11.149: creatures_defs.js defFlat — to v11.148 chained to it by Object.create, 26 shapes), every other number as the kind's
function scaledDef(d,k){const j=defFlat(d),sq=Math.sqrt(k);j.size=d.size*k;if(d.speed)j.speed=d.speed*sq;if(d.top)j.top=d.top*sq;if(d.flee)j.flee=d.flee*sq;if(d.reach)j.reach=d.reach*k;if(d.dmg)j.dmg=d.dmg*k*k;if(d.radius)j.radius=d.radius*k;if(d.lunge)j.lunge=d.lunge*sq;if(d.detect)j.detect=d.detect*k;if(d.clear!==undefined)j.clear=d.clear*k;if(d.food)j.food=Math.max(1,Math.round(d.food*k));if(d.filter)j.filter=d.filter*k*k;return j;} // filter (v11.85): an area, with the square
// a soft body's place: on the floor within MOULT.hide of p, clear of solids at its own radius but with one within 2 m (a rock, a stalk, a structure's foot); failing that, the floor where it is
function hideSpot(ch,p,rng,d){const r=d.size*0.5,cl=(d.clear!==undefined?d.clear:d.size*0.35)+0.05;
  for(let k=0;k<12;k++){const a=rng()*TAU,dd=1+rng()*MOULT.hide,x=p.x+Math.cos(a)*dd,z=p.z+Math.sin(a)*dd,h=groundAt(x,z);if(h>-3)continue;
    T1.set(x,h+cl,z);if(solidPush(T1,r,null,ch,true))continue;T2.set(x,h+cl,z);if(!solidPush(T2,r+2,null,ch,true))continue;p.set(x,h+cl,z);return true;}
  p.y=groundAt(p.x,p.z)+cl;return false;}
function softPrey(c,o){return kgOf(c)>=MOULT.prey*kgOf(o);} // whether c, a hunter, takes o, a soft body (findPrey)
// the soft state's clock: hardened out of sight (a new adult in its place); true when c is gone
function updateSoft(c,dt,dp){c.softT-=dt;if(c.softT>0)return false;if(dp>90||!c.g.visible){harden(c);return true;}c.softT=20;return false;}
function harden(c){const a=spawn(c.chunk,c.kind,c.pos,SIMR,{ent:c.ent,soft:false,seed:c.seed});a.home.copy(c.home);perchPass(c,a);removeCreature(c);return a;}
// the moult itself, out of sight: the soft twin where the animal was, its cast carapace on the floor beside it
function moult(c){const s=spawn(c.chunk,c.kind,c.pos,SIMR,{ent:c.ent,soft:true,seed:c.seed});s.home.copy(c.home);perchPass(c,s);dropShed(c.chunk,c.kind,c.pos,c.g.quaternion,c.b.g.scale.x);removeCreature(c);return s;}
const sheds=[]; // the cast carapaces dropped in play (a mesh each, MOULT.shedT days); the old ones are flora (shedFlora)
function dropShed(ch,kind,pos,q,s){const geo=shedGeo(kind);if(!geo)return null;const m=new THREE.Mesh(geo,MAT);m.position.set(pos.x,groundAt(pos.x,pos.z),pos.z);T4.set(0,0,1).applyQuaternion(q);m.rotation.y=Math.atan2(T4.x,T4.z);m.scale.setScalar(s*MOULT.keep);scene.add(m);
  const sh={mesh:m,chunk:ch,t:MOULT.shedT*DAY_S*(0.7+0.6*SIMR())};sheds.push(sh);ch.sheds.push(sh);return sh;}
function removeShed(sh){scene.remove(sh.mesh);let k=sheds.indexOf(sh);if(k>=0)sheds.splice(k,1);k=sh.chunk.sheds.indexOf(sh);if(k>=0)sh.chunk.sheds.splice(k,1);}
function updateSheds(dt){for(let i=sheds.length-1;i>=0;i--){const s=sheds[i];s.t-=dt;if(s.t<=0)removeShed(s);}}
// the cast carapace of a kind: the body built in the shed coat with its valves clamped (st.soft) and flattened to one geometry, the rigs (whips,
// lines: soft parts, not cuticle) left out, lifted so its underside sits at y 0 like any flora; null for a kind that does not moult or is glass
const SHED_GEO={};
function shedGeo(kind){if(kind in SHED_GEO)return SHED_GEO[kind];const sp=specOfKind(kind),d=DEFS[kind];if(!sp||!d||sp.mat==='glass'||!moults(kind))return SHED_GEO[kind]=null; // specOfKind (v11.76): the player's line kind sheds too
  const b=buildKind(d,kind,'shed');b.anim(0,0,{soft:1});const rigM=new Set();if(b.rigs)for(const r of b.rigs)rigM.add(r.mesh);
  b.g.updateMatrixWorld(true);const pos=[],nor=[],col=[],v=new THREE.Vector3(),nm=new THREE.Matrix3(),lift=d.clear!==undefined?d.clear:d.size*0.35;
  b.g.traverse(o=>{if(!o.isMesh||rigM.has(o)||!o.geometry.attributes.color||o.material.transparent||o.visible===false)return;nm.getNormalMatrix(o.matrixWorld);const pa=o.geometry.attributes.position,na=o.geometry.attributes.normal,ca=o.geometry.attributes.color;
    for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(o.matrixWorld);pos.push(v.x,v.y+lift,v.z);v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);col.push(ca.getX(i),ca.getY(i),ca.getZ(i));}});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));patternOn(geo,b.pat);
  b.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});return SHED_GEO[kind]=geo;}
// the old sheds as debris: one flora entry per moulting kind that the ledger places (not the strand's, which the surf would take), its density the
// kind's capacity × MOULT.shedPer (under one a cell: one try at that chance, `rare`), placed by every envelope the kind spawns by (`envs`)
function shedFlora(){const byKind={};SPAWN.forEach(e=>{if(e.land||!moults(e.kind)||DEFS[e.kind].role==='boid')return;const k=byKind[e.kind]||(byKind[e.kind]={n:0,envs:[]});k.n+=e.n;k.envs.push(e.env);});
  for(const kind in byKind){const geo=shedGeo(kind);if(!geo)continue;const d=DEFS[kind],K=byKind[kind],dens=K.n*MOULT.shedPer;
    const f={id:'shed_'+kind,shed:kind,geo:geo,mat:MAT,tints:[[1,1,1],[0.94,0.92,0.88],[0.9,0.9,0.86]],s:[MOULT.keep*0.9,MOULT.keep*1.05],sink:0.08,tilt:true,per:Math.max(1,Math.round(dens)),rare:Math.min(1,dens),envs:K.envs,top:d.size*0.6,maxSlope:1.0};
    FLORA.push(f);FLORA_BY_ID[f.id]=f;}}
shedFlora();
/** @typedef {{kind:any,def:any,g:any,anim:any,pos:any,vel:any,home:any,hp:any,state:any,t0:any,lastSpd:any,lastYaw:any,roll:any,rollV:any,sq:any,stunSide:any,target:any,biteT:any,wanderT:any,wander:any,alive:any,gone:any,stun:any,bored:any,cool:any,scanT:any,alarm:any,fleeT:any,lungeT:any,ramT:any,school:any,off:any,offT:any,chunk:any,lod:any,parts:any,lodMeshes:any,sub:any,wet:any,grounded:any,flopT:any,b:any,mass:any,mass0:any,bound:any,reach:any,shapesW:any,chainW:any,grab:any,holding:any,armT:any,touchF:any,armG:any,armS:any,armF:any,hold:any,held:any,bleed:any,blood:any,wounds:any,paraT:any,stungT:any,armsLost:any,regrow:any,sickT:any,poison:any,poisT:any,commitT:any,coastT:any,missN:any,speedK:any,turnK:any,live:any,lost:any,cWith:any,d6:any,par:any,st:any,tellT:any,strikeT:any,recoverT:any,burstT:any,face:any,bit:any,accT:any,threat:any,ent:any,hunger:any,starveT:any,hunt:any,feedT:any,feedAt:any,dead:any,flesh:any,deadT:any,scav:any,scavT:any,glow:any,lumL:any,lumF:any,lumD:any,lumH:any,juv:any,k:any,cls:any,soft:any,softT:any,moultT:any,shM:any,cast:any,lodNear:any,lodFar:any,nearR:any,stepR:any,carried:any,cur:any,curT:any,turnedF:any,turnV:any,accV:any,shapeF:any,rigV:any,rigO:any,hitN:any,hitB:any,hitL:any,chaseT:any,lungeP:any,strikeP:any,gapMin:any,pivotT:any,sw:any,swT:any,filtT:any,q:any,pig:any,hand:any,fall:any,brood:any,fxStruck:any,fxAcc:any,stam:any,shook:any,shakeYaw:any,shakeP:any,pointD:any,lenM:any,lastHurt:any,eaten:any,liveMass:any,fullMass:any,wallD:any,seed:any,vk:any,awake:any,sink:any,inspT:any,deter:any,dread:any,crypt:any,cov:any,covT:any,goal:any,waitT:any,inkT:any,post:any,roamD:any,pel:any,bodyT:any,therm:any,thmT:any,den:any,seq:any,cgI:any,low:any,lay:any,layX:any,layZ:any,corpse:any,chew:any,chewF:any,chewP:any,eatB:any,eatF:any,band:any,ph:any,phT:any,az:any,el:any,rad:any,shy:any,wpn:any,clasp:any,gz:any,dip:any,door:any,dside:any,coil:any,long:any,perch:any,jt:any}} Creature — every key a creature carries, closed: Cr's constructor below (spawn's literal to v11.257) in the same order (CLAUDE.md, "one shape"); a key added to the literal goes here too, and the type checker flags one misspelt or set that is not here (v11.193, test/types.js) */
// A creature is made by a constructor, not a literal (v11.259; CLAUDE.md "the shape rule"). Its 172 keys are past V8's 128 for a literal's shared map
// (the native context's map cache): such a literal is made a dictionary and then a fast object with a map of its own, and until spawn has its feedback
// vector (its first ten calls or so) no literal site holds a boilerplate to share — so the first school spawned at a load kept a map each, and the census
// read 11 shapes for 1381 creatures (the ten flickers first in creatures, read by every scan). A class's instances share its initial map from the first call,
// and its constructor's stores make one transition chain (all in the object, not a backing store). Its body is the literal it was, key for key in the same
// order, so every draw from rng is where it was; a key added here goes in the Creature typedef above too
class Cr{constructor(ch,kind,pos,rng,D,d,b,EK,ent,juv,vary,k,cls,soft,seed,vx,crypt){
  this.kind=kind;this.def=d;this.g=b.g;this.anim=b.anim;this.pos=pos.clone();this.vel=V3(0,0,0);this.home=pos.clone();this.hp=d.hp;this.state='wander';this.t0=rng()*100;this.lastSpd=0;this.lastYaw=0;this.roll=0;this.rollV=0;this.sq=0;this.stunSide=rng()<0.5?-1:1;this.target=null;this.biteT=0;this.wanderT=0;this.wander=pos.clone();this.alive=true;this.gone=false;this.stun=0;this.bored=0;this.cool=rng()*3;this.scanT=rng()*0.5;this.alarm=0;this.fleeT=0;this.lungeT=0;this.ramT=0;this.school=null;this.off=null;this.offT=0;this.chunk=ch;this.lod=-1;this.parts=null;this.lodMeshes=null;this.sub=1;this.wet=true;this.grounded=false;this.flopT=0;
    this.b=b;this.mass=0;this.mass0=0;this.bound=0;this.reach=0;this.shapesW=null;this.chainW=null;this.grab=null;this.holding=0;this.armT=0;this.touchF=-1;this.armG=0;this.armS=0;this.armF=false;this.hold=null;this.held=0;this.bleed=0;this.blood=0;this.wounds=null;this.paraT=0;this.stungT=0;this.armsLost=0;this.regrow=null;this.sickT=0;this.poison=0;this.poisT=rng()*2;this.commitT=0;this.coastT=0;this.missN=0;this.speedK=1;this.turnK=1;this.live=null;this.lost=null;this.cWith=null;this.d6=0;this.par=creatures.length&7; // hold: the hold it has on something, held: how many have hold of it, bleed: the rate its wounds drain at, blood: the share of its blood lost (combat.js, v11.91); mass: kg (combat.js kgOfBody; 1e6 while it sits), mass0 its own
    this.st={tell:0,strike:0,jet:false,soft:undefined,lx:undefined,lz:undefined,turn:undefined,acc:undefined,limb:false,w0:0,w1:0,sv:0,low:0,dist:0,fed:0,mant:null};this.tellT=0; /* st: every key it takes later declared, unset (v11.149: one shape, as the creature's) */this.strikeT=0;this.recoverT=0;this.burstT=rng()*2;this.face=null;this.bit=false;this.accT=0;this.threat=null;
    this.ent=ent;this.hunger=EK.hunter?rng():0;this.starveT=0;this.hunt=0;this.feedT=0;this.feedAt=null;this.dead=false;this.flesh=0;this.deadT=0;this.scav=null;this.scavT=rng()*0.5;this.glow=0;this.lumL=0;this.lumF=0;this.lumD=0;this.lumH=0;this.juv=juv?EK.grow*DAY_S*(0.8+0.4*rng()):0; // ent: the ledger entry; hunger 0 fed..1 starving (ecology.js); juv: seconds until it grows up // st: what the anim reads (creatures_builders.js); the tell and the strike as clocks
    this.k=k;this.cls=cls;this.soft=soft;this.softT=soft?MOULT.soft*Math.pow(EK.mass,0.25)*DAY_S*(0.7+0.6*rng()):0;this.moultT=vary&&!soft&&!juv&&moults(kind)&&D.role!=='boid'?MOULT.every*Math.pow(EK.mass,0.25)*DAY_S*(0.5+rng()):0;
    this.shM=null;this.cast=false;this.lodNear=0;this.lodFar=0;this.nearR=0;this.stepR=0; // set below, in this order
    this.carried=undefined;this.cur=undefined;this.curT=undefined;this.turnedF=undefined;this.turnV=undefined;this.accV=undefined;this.shapeF=undefined;this.rigV=undefined;this.rigO=undefined;this.hitN=undefined;this.hitB=undefined;this.hitL=undefined;this.chaseT=undefined;this.lungeP=undefined;this.strikeP=undefined;this.gapMin=undefined;this.pivotT=undefined;
    this.sw=undefined;this.swT=undefined;this.filtT=undefined;this.q=undefined;this.pig=undefined;this.hand=undefined;this.fall=undefined;this.brood=undefined;this.fxStruck=undefined;this.fxAcc=undefined;this.stam=undefined;this.shook=undefined;this.shakeYaw=undefined;this.shakeP=undefined;this.pointD=undefined;
    this.lenM=undefined;this.lastHurt=undefined;this.eaten=undefined;this.liveMass=undefined;this.fullMass=undefined;this.wallD=undefined;this.seed=seed;this.vk=vx?vx.key:undefined;this.awake=1;this.sink=1;this.inspT=0;this.deter=0;this.dread=null;this.crypt=crypt;this.cov=0;this.covT=-1;this.goal=null;this.waitT=0;this.inkT=0;this.post=null;this.roamD=0;this.pel=false;this.bodyT=-99;this.therm=1;this.thmT=0;this.den=null;this.seq=++CSEQ;this.cgI=-1;this.low=1;this.lay=0;this.layX=0;this.layZ=0;
    this.corpse=null;this.chew=0;this.chewF=-1;this.chewP=null;this.eatB=null;this.eatF=-9;
    this.band=null;this.ph=0;this.phT=0;this.az=0;this.el=0;this.rad=0;this.shy=0;this.wpn=null;this.clasp=false;
    this.gz=null;this.dip=0;this.door=0;this.dside=1;this.coil=0;this.long=!!(b.F&&b.F.lk);this.perch=null;this.jt=d.jetter===true?new Mantle():null;if(this.jt!==null)this.st.mant=this.jt;}} // door, dside, coil, long (v11.507, longback.js LKH): the way a long body's hole faces (rad), the side of its face its ring lies to, how far it is in going to rest there; whether it is one // perch (v11.511, HOOK): the way the rock looks that a hook lies against at its post, or null // gz, dip (v11.497, grazing.js): the meal it is at on the ground, and how far its head is down for it (rad) // band, ph, phT, az, el, rad, shy (v11.493, orthos.js): an ortho's pack; what it is about in a look or a ring and for how long yet; the bearing, the height (rad) and the distance (m) it keeps from what it is at; how often it has been sent back // corpse (v11.487, eating.js): what it carries once it is dead: its turning, the way it lies; chew, chewF, chewP: how far through a mouthful it is (0..1), the step it last ate at a body, where on the body its mouth is; eatB, eatF: the body it is at a mouthful of, and the step it last was (dine) // low, lay (v11.481, LIE): the share of its clearance it keeps, eased; how it lies on the ground (0 not, 1 settling, 2 settled); layX, layZ (v11.511): where it was laid // seq, cgI (v11.238): its place in `creatures` (spawn order, which every splice keeps) and its entry in the scans' grid (CG.list) // den (v11.232): a hingeshell's kept den (DEN) // bodyT, therm, thmT (v11.231): a slowblood's body's warmth (°C; -99 unread), the activity it allows (THERM), when it is next read // post, pel (v11.230.1): a hanger's post, round which its station roams (a stand's one, shared); placed in the water column (a SPAWN row's mid), it keeps to its depth there // wallD (v11.223): the way to the wall from a station (placing.js stationPoint), a unit vector; seed, vk (v11.225): the individual's seed and its variant's key // the individual (v11.66): its size factor, its coat class, the soft state and its clocks // awake, sink, inspT, deter, dread (v11.228, BEHAVIOUR.md): how much it is about (awakeOf, at its last scan), its clearance's share (a buried rest), the look's clock and how far it has been stood up to (RISK), what it flees; crypt, cov, covT (v11.229): how well it matches its ground (SENSE), the weed's cover where it is and when that was read; goal, waitT, inkT (v11.230): where it makes for (a plumb foraging), how long it has waited (a plumb, a lurker) or a quill hides, how long until it inks again (an arrow)
function spawn(ch,kind,pos,rng,opt){
  const juv=!!(opt&&opt.juv),D0=juv?juvDef(kind):DEFS[kind],EK=ecoOf(kind),ent=opt&&opt.ent!==undefined?opt.ent:-1,vary=ent>=0&&kind!=='lab';
  // the individual (v11.66, above): the size band, the coat class of the place, the soft state; plain outside the ledger. v11.225: a kind with a
  // VARIETY row is an individual of its seed (indiv: its morph, its age's size and marks, its proportion set) built as its shared variant, its def that
  // variant's; the seed its cell's, entry's and place's (or what it was: a juvenile grown up, a moult, keeps its seed). The VARY draw is still taken
  // from the cell's rng for every kind, so the draws after it in the cell are as they were
  const seed=vary&&VARIETY[kind]?(opt&&opt.seed!==undefined?opt.seed:ch?indivSeed(ch,ent,nthOf(ch,ent)):0):undefined,P0=vary&&!juv&&seed!==undefined&&ch?placeOf(ch,pos):null,ind=vary&&!juv&&seed!==undefined?indiv(kind,seed,P0):null,vx=ind?variantOf(kind,ind):null,D=vx?vx.def:D0;
  let crypt=SENSE.cType;if(ind&&P0){const mo=VARIETY[kind].morphs[ind.m],tm=mo.length>2?mo[2]:MORPH_FAVOUR[mo[0]];if(tm&&tm!=='none'&&P0[tm]!==undefined)crypt=Math.min(1,crypt+SENSE.cMorph*P0[tm]);} // v11.229 (the senses): how well it matches its ground — its morph's favour at its place, the hunters' eyes' reason for it
  const kv=vary?1+VARY.spread*(2*rng()-1):1,k=opt&&opt.k?opt.k:ind?ind.k:kv,d=k!==1?scaledDef(D,k):D;
  const soft=vary&&!juv&&moults(kind)&&D.role!=='boid'&&(opt&&opt.soft!==undefined?!!opt.soft:rng()<MOULT.frac);
  const f=vary&&ch?ch.f(pos.x,pos.z):null,cls=soft?'soft':f&&SPECS[kind]?coatClassAt(ch.h(pos.x,pos.z),pos.y,f,SPECS[kind].clade,chemoAt(pos.x,pos.z)):'';
  const b=buildKind(D,kind,cls,vx);if(k!==1){b.g.scale.multiplyScalar(k);b.gape*=k;}
  const c=/** @type {Creature} */(new Cr(ch,kind,pos,rng,D,d,b,EK,ent,juv,vary,k,cls,soft,seed,vx,crypt)); // the creature (Cr, above: one shape from the first spawn on, v11.259)
  // v11.149 (the creature performance pass): every creature one shape. The keys above from shM on were added to a creature as it lived — the current
  // it is carried by, its turn, its holds, the falls, the brood, the effects' clocks — each by whichever system reached it first, in that order: the
  // forest's 1,400 creatures had 27 shapes, and past four an engine gives up a property read's fast path, so every c.pos, c.def, c.vel in the frame was
  // a lookup by name. Here from its spawn, unset (undefined reads as a missing key did; nothing copies or lists a creature's keys). A new key a creature
  // takes later goes in this list (Cr, above, since v11.259): test/live.js fails on a creature, a state or a def off its spawn's keys after four game days and a minute of play
  c.mass=c.mass0=kgOfBody(kind,D,b); // one mass (v11.91, COMBAT.md §10.2): derive's, in kg, at this body's scale
  if(soft){c.b.cover=b.cover.map(()=>'skin');c.st.soft=1;c.state='sit';hideSpot(ch,c.pos,rng,d);c.home.copy(c.pos);}
  b.g.position.copy(c.pos);scene.add(b.g);b.g.updateMatrixWorld=crMW; // the main pass walks only what it draws of it (crMW)
  // far LOD: the whole creature flattened into one mesh per material, hidden until needed
  c.parts=b.g.children.slice();
  // the far pose (v11.18): the rigs posed by the creature's own idle anim and skinned at rest before the bake, so a far lurker's arms
  // lie as they will when simulated and a far sailer's lines hang straight — they held the build pose (armRing's 0.3 rad spread:
  // arms raised, lines splayed) until the near LOD switched them on, which read as floating and then falling
  if(b.anim)b.anim(0,0,c.st);if(b.rigs)for(const r of b.rigs)rigRest(r);
  if(PHO_K[kind])phoSpawn(c); // v11.163 (fx.js PHO): a kind with lights reads them off its chains here, at rest in its own frame; lumL, lumF, lumD, lumH in the literal above are their state (the lure, a flash, dark after a cloud, held)
  const gk=kind+(juv?'~':'')+(vx?'#'+vx.key:'')+(cls?'@'+cls:''),K=kind==='lab'?null:(KIND_GEO[gk]||(KIND_GEO[gk]={geos:[],lod:null})); // a geometry per kind, age and coat class (v11.66)
  if(K){const rigMeshes=new Set();if(b.rigs)for(const r of b.rigs)rigMeshes.add(r.mesh);let n=0;
    b.g.traverse(o=>{if(!o.isMesh||rigMeshes.has(o)||o.userData.own)return;const g=K.geos[n++];if(g){if(o.geometry!==g){o.geometry.dispose();o.geometry=g;}}else{K.geos[n-1]=o.geometry;SHARED_GEO.add(o.geometry);}});}
  // the far bake (v11.226): an individual's is shared by every proportion set of its morph, age and class (KIND_LOD) — a tenth of a limb's length is
  // not seen at the far LOD's distance, and a set's own bake was a third of a variant's first build
  const LK=vx?(KIND_LOD[kind+(juv?'~':'')+'#'+vx.m+(vx.o?'o':'')+(cls?'@'+cls:'')]||(KIND_LOD[kind+(juv?'~':'')+'#'+vx.m+(vx.o?'o':'')+(cls?'@'+cls:'')]={geos:[],lod:null})):K;
  if(LK&&LK.lod)c.lodMeshes=LK.lod.map(e=>{const m=new THREE.Mesh(e.geo,e.mat);m.visible=false;return m;});
  else{c.lodMeshes=bakeLOD(b.far?b.far():b.g,d.role==='boid');if(LK)LK.lod=c.lodMeshes.map(m=>{SHARED_GEO.add(m.geometry);return {geo:m.geometry,mat:m.material};});}
  for(const m of c.lodMeshes){if(d.size>=6&&m.material===MAT)m.material=MATBIG;patternOn(m.geometry,b.pat);b.g.add(m);} // a big animal's far LOD keeps the far ghost (scene.js, addTint)
  c.shM=[];b.g.traverse(o=>{if(o.isMesh)c.shM.push(o);});c.cast=false; // the meshes that cast into the shadow map when this body is among the nearest (scene.js updateShadow)
  c.lodNear=(d.lodNear||45+d.size*4)*Q.lodNear;c.lodFar=Math.min(FAR*0.7,120+d.size*40); // lodNear on the def (v11.18): the long-appendaged are simulated from further off; a veil is drawn to 760, an abyssal to 720
  c.nearR=Math.max(90,d.size*5);c.stepR=d.role==='boid'?SCHOOL.step:Math.max(150,d.size*8); // the two radii the loop's fixed 90 and 150 were (v11.67.2, CREATOR.md the size ceiling): a body to push against and to change out of sight; the distance past which it steps every other frame. Both floor at the old number, so nothing under 18 m moves — the whole roster today. A 300 m animal is pushed against and animated at full rate out to where it is still drawn
  creatures.push(c);ch.creatures.push(c);if(CG.on)cgPut(c);return c; // CG.on: born mid-step (a juvenile grown, a moult), in the grid for the scans after it
}
function setLOD(c,level){ // 0 near (the parts), 1 far (the bake), 2 drawn by its school's instanced bake (v11.168, SCHOOL_INST: the creature's own meshes all hidden)
  if(c.lod===level)return;c.lod=level;
  const near=level===0;
  for(const p of c.parts)p.visible=near;
  for(const m of c.lodMeshes)m.visible=level===1&&c.lodMeshes.length>0;if(level===1&&c.long)lkFar(c); // v11.507: a long body in its hole (longback.js)
  if(!near&&c.lodMeshes.length===0)for(const p of c.parts)p.visible=true; // no bakeable parts: keep the real thing, just stop animating
}
// A school is a loose ribbon (the boid role): its members flock among themselves and follow the school's wandering target;
// the school's pos is the members' mean. sp: the spread they start in, in units of the member's size.
function* makeSchool(ch,kind,p,n,rng,opt){ // a generator (v11.12): one member a step of the cell's build
  const s={pos:p.clone(),home:p.clone(),target:p.clone(),t:0,chunk:ch,members:[],threat:null,scanT:0,awake:1,rest:false,by:null};schools.push(s);ch.schools.push(s);
  const sz=DEFS[kind].size*3;
  for(let i=0;i<n;i++){const c=spawn(ch,kind,p.clone().add(V3((rng()-0.5)*sz,(rng()-0.5)*sz*0.4,(rng()-0.5)*sz)),rng,schoolOpt(opt,rng));c.school=s;s.members.push(c);c.vel.set((rng()-0.5)*2,0,(rng()-0.5)*2);yield;}
}
// ---------- the schools' size (v11.168, WATER.md Part 4 item 5; the person, 17 Nov 2026: ribbons of 20–40, the small ones juveniles, the ledger's totals held) ----------
// To v11.167 a school was one cell's worth of a kind (grp 8–10): measured on the low tier at the forest, 371 boids in 68 schools, five a school. The ledger is
// untouched: every animal is still its own cell's. What changes is where a cell puts them — at a spot shared by its `block`×`block` of cells (schoolSpot, the
// same seeded point for every cell of the block and kind), joining a ribbon of its kind with room within `join` m (schoolNear) before starting one — and ribbons
// of a kind that meet within `merge` m become one, up to `max` (schoolMerge, every `mergeT` s). A cell's school placed at load is `juv` juveniles (the recruits'
// own body, ECO.juv of the kind's scale, grown up off screen as any recruit is): the small ones in the ribbon. `grp` on the SPAWN rows is the most one cell puts down at
// once; a school is any size up to `max` (80 since v11.505, for fish a third as long; 40 to then). `step` m: past it a fish moves every other frame, as everything does past 150 (v11.505: twice the fish at a
// third of the length); `far`: and past where it is drawn every eighth (a mask on the frame's number), all the time since its last step in one. A school holding members of a cell that unloads keeps the rest (chunks.js unloadChunk).
const SCHOOL={step:70,far:7,start:8,max:80,block:2,join:45,merge:25,mergeT:1.0,juv:0.3,tries:6};
function schoolOpt(o,rng){return o.juv||!(rng()<SCHOOL.juv)?o:{ent:o.ent,juv:true};} // a juvenile among the placed (the recruits come as juveniles already)
// the block's spot for a kind: one seeded point near the middle of the block, in the water and in the row's depth band; null if none is found
function schoolSpot(ch,e){const B=SCHOOL.block,bi=Math.floor(ch.i/B),bj=Math.floor(ch.j/B),r=mulberry(((bi*73856093)^(bj*19349663)^hashStr(e.kind))>>>0),cx=ch.x0+(bi*B-ch.i+B/2)*CELL,cz=ch.z0+(bj*B-ch.j+B/2)*CELL,hb=e.env&&e.env.h;
  for(let k=0;k<SCHOOL.tries;k++){const x=cx+(r()-0.5)*CELL*0.8,z=cz+(r()-0.5)*CELL*0.8,h=groundAt(x,z);if(h>=-5||(hb&&(h<hb[0]||h>hb[1])))continue;return V3(x,h,z);}return null;}
// the nearest living school of a kind within R of p with room for more
function schoolNear(kind,p,R){let best=null,bd=R;for(const s of schools){if(!s.members.length||s.members[0].kind!==kind)continue;let n=0;for(const m of s.members)if(m.alive)n++;if(n>=SCHOOL.max||!n)continue;const d=s.pos.distanceTo(p);if(d<bd){bd=d;best=s;}}return best;}
function schoolLive(s){let n=0;for(const m of s.members)if(m.alive)n++;return n;}
let schoolMT=0;
// The far ribbon in one draw (v11.168; the person, 17 Nov 2026: a shared simple body far off, the full animal near — Abzu's schools, credited in its GDC talk
// with ten times the fish). Past its lodNear (where it would switch to its far bake anyway: ~47 m for a flicker) a schooler that holds nothing and is held by
// nothing is drawn as one instance of its kind's far bake (KIND_GEO's lod: per kind, age and coat), in one InstancedMesh per baked geometry and material; its
// own meshes are hidden (setLOD level 2) and its group stays visible, so nothing that reads c.g.visible changes. The bake was already static far off: the
// picture is the same, the draws are one per kind and coat instead of one per fish. `cap` instances per mesh (past it the rest draw as before).
const SCHOOL_INST={on:true,cap:512},SI_MAP=new Map(),SI_LIST=[];
function siPush(c){const e=c.lodMeshes[0];if(!e)return false;let r=SI_MAP.get(e.geometry);if(!r){const m=new THREE.InstancedMesh(e.geometry,e.material,SCHOOL_INST.cap);cutFit(e.material,e.geometry);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(SCHOOL_INST.cap*3).fill(1),3);m.frustumCulled=false;m.castShadow=false;m.count=0;m.visible=false;scene.add(m);r={m:m,n:0};SI_MAP.set(e.geometry,r);SI_LIST.push(r);}
  if(r.n>=SCHOOL_INST.cap||c.lodMeshes.length>1)return false;c.g.updateMatrix();r.m.instanceMatrix.array.set(c.g.matrix.elements,r.n*16);r.n++;return true;}
function siEnd(){for(const r of SI_LIST){r.m.count=r.n;r.m.visible=r.n>0;if(r.n)r.m.instanceMatrix.needsUpdate=true;r.n=0;}}
function siFrame(){ // v11.210 (step.js): the far schools' instances written again once a frame from their bodies as drawn — set between the last two steps by lerpApply — so they move at the screen's rate; which fish are instanced stays the step's (siPush, setLOD 2)
  if(!SCHOOL_INST.on)return;for(const r of SI_LIST)r.n=0;
  for(const c of creatures){if(c.lod!==2||!c.alive||!c.g.visible)continue;const e=c.lodMeshes[0],r=e?SI_MAP.get(e.geometry):undefined;if(r===undefined||r.n>=SCHOOL_INST.cap)continue;c.g.updateMatrix();r.m.instanceMatrix.array.set(c.g.matrix.elements,r.n*16);r.n++;}
  siEnd();}
// ribbons of a kind that meet become one (the smaller into the larger), up to SCHOOL.max; the dead are dropped from the lists on the way
function schoolMerge(dt){schoolMT-=dt;if(schoolMT>0)return;schoolMT=SCHOOL.mergeT;const M2=SCHOOL.merge*SCHOOL.merge;
  for(let i=schools.length-1;i>=0;i--){const b=schools[i];if(!b.members.length)continue;const kb=b.members[0].kind,nb=schoolLive(b);if(!nb)continue;
    for(let j=0;j<schools.length;j++){const a=schools[j];if(a===b||!a.members.length||a.members[0].kind!==kb||(a.pos.x-b.pos.x)*(a.pos.x-b.pos.x)+(a.pos.y-b.pos.y)*(a.pos.y-b.pos.y)+(a.pos.z-b.pos.z)*(a.pos.z-b.pos.z)>M2)continue;const na=schoolLive(a);if(na<nb||na+nb>SCHOOL.max)continue;
      for(const m of b.members)if(m.alive){m.school=a;a.members.push(m);}b.members.length=0;const k=b.chunk.schools.indexOf(b);if(k>=0)b.chunk.schools.splice(k,1);schools.splice(i,1);break;}}}
function disposeCreature(c){if(c.fall&&c.fall.c===c)c.fall.c=null;if(c.corpse&&c.corpse.F)c.corpse.F.bare=null;c.alive=false;c.gone=true;releaseAll(c);scene.remove(c.g);c.g.traverse(o=>{if(o.geometry&&!SHARED_GEO.has(o.geometry))o.geometry.dispose();});} // a kind's shared body and bake stay (spawn)
// ---------- the matrices a frame walks (v11.238) ----------
// three's render recomposes the matrix of every object in the scene before it draws (Object3D.updateMatrixWorld), seen or not: at the forest's shelf
// 15,900 objects, 15,500 of them creatures' parts, 13,600 under a body out of sight — 4.8–6.7 ms of the render's 15.6 here, the largest piece of the
// readout's `render` (submit). Through the main pass (MW.hide, horizon.js renderFrame) a creature's root still recomposes its own matrix, as three does —
// the sim reads c.g.matrix (combat.js localToWorld, the strikes, the holds) — but goes into only the parts that are drawn. A part out of sight keeps the
// matrix of the last frame it was drawn in, and is recomposed the frame it shows again, before it is drawn, from its own position as before: nothing
// drawn changes, and nothing in the sim reads a part's matrix (the bakes update their own, at build). Every other walk (an explicit call, the static
// shadow map's pass, the stub) is three's own.
const MW={hide:false};
/** @this {any} @param {boolean} force */
function crMW(force){if(!MW.hide){THREE.Object3D.prototype.updateMatrixWorld.call(this,force);return;}
  if(this.matrixAutoUpdate)this.updateMatrix();
  if(this.matrixWorldNeedsUpdate||force){const p=this.parent;if(this.matrixWorldAutoUpdate!==false){if(p===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(p.matrixWorld,this.matrix);}this.matrixWorldNeedsUpdate=false;force=true;}
  if(!this.visible)return;const ch=this.children;for(let i=0;i<ch.length;i++){const o=ch[i];if(o.visible)o.updateMatrixWorld(force);}}
// a creature leaving the world mid-life (eaten away, grown up): disposed and struck from every list it is on
function removeCreature(c){disposeCreature(c);let k=creatures.indexOf(c);if(k>=0)creatures.splice(k,1);if(c.chunk){k=c.chunk.creatures.indexOf(c);if(k>=0)c.chunk.creatures.splice(k,1);}
  if(c.school){k=c.school.members.indexOf(c);if(k>=0)c.school.members.splice(k,1);}k=carcasses.indexOf(c);if(k>=0)carcasses.splice(k,1);}
// a juvenile grows up: the adult is spawned in its place with its ledger entry, school and state, and the small one goes
function growUp(c){const ch=c.chunk,a=spawn(ch,c.kind,c.pos,SIMR,{ent:c.ent,seed:c.seed});a.vel.copy(c.vel);a.home.copy(c.home);a.g.quaternion.copy(c.g.quaternion);a.hunger=c.hunger;a.brood=c.brood;perchPass(c,a); // a brood's young stays its brood's (line.js)
  
  if(c.school){a.school=c.school;c.school.members.push(a);}if(c.state==='sit'){a.state='sit';}removeCreature(c);return a;}

// ---------- steering ----------
const TURN_MIN=0.35; // the least share of its turn rate a slow body keeps (the veil at a fifth of its speed turns at 0.41 rad/s; its hand number was 0.35)
const ACC_REF=2; // 1/s: the accel the behaviours' urgencies were tuned at (the roster's median derived accel; v11.71) — seek's rate is the behaviour's urgency × the body's accel over this, so the abyssal (0.8) answers at 0.4 of what the needle (3.6) does at 1.8
function seek(c,target,speed,dt,accel,fight){const k=slowOf(c);speed*=k;accel*=(c.def.accel||ACC_REF)/ACC_REF;T1.copy(target).sub(c.pos);const L=T1.length();if(L<0.001)return;T1.multiplyScalar(speed/L);curComp(c,T1,fight===undefined?speed:Math.max(speed,fight*k));c.vel.lerp(T1,1-Math.exp(-accel*dt));} // fight (v11.278, m/s): the speed it may work at against the current when that is more than the way it goes (the hover's: HOVER)
// the chase's steering (v11.92, COMBAT.md §10.3): a swimmer turns, it does not flip — its heading (the velocity's, or the body's when still) comes round toward
// the way it wants at its turn rate (rad/s, derive's; × turnK in the committed lunge), so its turning radius is its speed over that rate (the ridge 7.7 m at
// 9.5 m/s) and an overshoot is a circle back, nose first. seek's lerp let a hunter reverse in place and wobble on a prey beside its own trunk (the orbit)
function seekTurn(c,target,speed,dt,accel,turnK){speed*=slowOf(c);const d=c.def,rate=(d.turn||2)*(c.turnK||1)*(turnK||1)*c.therm;T1.copy(target).sub(c.pos);const L=T1.length();if(L<0.001)return;T1.multiplyScalar(1/L);
  const v=c.vel.length();if(v<0.3)T2.set(0,0,1).applyQuaternion(c.g.quaternion);else T2.copy(c.vel).multiplyScalar(1/v);
  const cs=clamp(T2.dot(T1),-1,1),ang=Math.acos(cs),sp2=d.turn&&d.turnYaw!==d.turnPitch&&d.turnYaw>0&&d.turnPitch>0;let mx=rate*dt;
  if(ang>(sp2?0:mx)){const s=Math.sin(ang);if(s>0.03)T3.copy(T1).addScaledVector(T2,-cs).multiplyScalar(1/s);else{T3.crossVectors(T2,UP);if(T3.lengthSq()<1e-6)T3.set(1,0,0);T3.normalize();} // the unit perpendicular toward the target; dead astern there is none, so any (the body picks a side)
    if(ang>2.3){T4.crossVectors(T2,UP);if(T4.lengthSq()>1e-6){T4.normalize();if(T4.dot(T1)<0)T4.multiplyScalar(-1);T3.add(T4).normalize();}} // turning right round, a swimmer yaws: the turn goes mostly sideways, to the side the target is on — a target astern and a little below is not a dive the floor undoes
    if(sp2){const h=1-T2.y*T2.y,ps=h>1e-6?Math.min(1,Math.abs(T3.y)/Math.sqrt(h)):1,ys=Math.sqrt(Math.max(0,1-ps*ps));mx/=d.turn*Math.hypot(ys/d.turnYaw,ps/d.turnPitch);} // v11.264: its yaw and pitch at their own rates (derive's, by its fins) — the turn's pitch share is its way's part in the vertical plane through the heading, and the rate along it the two rates' ellipse (d.turn their mean, so a body with them equal turns as before)
    if(ang>mx){T3.multiplyScalar(Math.sin(mx));T2.multiplyScalar(Math.cos(mx)).add(T3);}else T2.copy(T1);}else T2.copy(T1);
  if(ang>0.5)speed*=clamp(1-TURN_BRAKE*ang/Math.PI,0.3,1); // a tight turn is taken slower (a C-start: the body brakes and comes round) — the circle shrinks with the speed, or a prey inside it is never reached
  const sp=lerp(v,speed,1-Math.exp(-accel*(d.accel||ACC_REF)/ACC_REF*dt));T2.multiplyScalar(sp);c.vel.copy(T2);c.turnedF=frameNo;} // no curComp here: it subtracts the current from an incrementally turned heading every frame and cancels the turn (seen 24 Sep 2026) — the current carries the body by its position drift instead // turnedF: steered by the rate this frame — the facing may follow the velocity fast (updateCreatures)
const TURN_BRAKE=0.9,TURN_FACE=5,TURN_STRIKE=6,TURN_CAP=1.5; // TURN_CAP (v11.481): the most it turns by, × the turn rate: always faster than the way it goes can turn (turnTo); half TURN_STRIKE in a strike // TURN_FACE: how much faster than its turn rate a steered body's facing follows its velocity; TURN_STRIKE: the facing's rate toward the strike's point, × the turn rate // the share of the speed given up at a full reversal in seekTurn (linear in the angle past 0.5 rad)
// q turned toward to: eased at r (a rate × the step), by no more than m rad (v11.481; the player's own law, faceToward, ease then cap). To v11.480 it was the ease alone, whose
// first frame is a share of the whole angle: a body that set off the other way whipped its head round, a lash 14–16° in the frame its strike ended
function turnTo(q,to,r,m){const w=Math.abs(q.x*to.x+q.y*to.y+q.z*to.z+q.w*to.w),k=1-Math.exp(-r),x=m/(2*k);q.slerp(to,w<1-x*x/2?m/(2*Math.acos(w)):k);}
// is the prey ahead of the hunter, within cos `k` of its axis
function ahead(c,tpos,k){T3.set(0,0,1).applyQuaternion(c.g.quaternion);T2.copy(tpos).sub(c.pos);const l=T2.length()||1;return T2.dot(T3)/l>=k;}
// the way through the water that gives the wanted way over the ground in this current, no faster than CUR_FIGHT times the speed asked
const CUR_FIGHT=1.2;
function curComp(c,v,speed){if(!c.carried||!c.cur)return;v.sub(c.cur);const l=v.length(),m=speed*CUR_FIGHT;if(l>m)v.multiplyScalar(m/l);}
function seekAway(c,from,speed,dt){speed*=slowOf(c);T1.copy(c.pos).sub(from);T1.y*=0.3;const L=T1.length()||1;T1.multiplyScalar(speed/L);c.vel.lerp(T1,1-Math.exp(-2*(c.def.accel||ACC_REF)/ACC_REF*dt));}
function setWander(c){
  const d=c.def,R=d.home||30;let p,fh;
  if(d.tidal&&CK.hi<TIDEW.lo&&tideFlat(c,c.wander)){c.wanderT=srnd(6,14);return;} // v11.232: out onto the flats at low water (TIDEW)
  for(let k=0;k<6;k++){ // swimmers steer for wet ground only; a legged creature goes where it likes
    p=c.home.clone().add(V3(srnd(-R,R),0,srnd(-R,R)));p.x=worldX(p.x,30);p.z=worldZ(p.z,30);
    fh=groundAt(p.x,p.z);if(d.legs||fh<-3-d.size*0.6)break;
  }
  if(d.floor)p.y=fh+srnd(0.5,2.5)+d.size*0.4;
  else if(d.deep)p.y=clamp(c.home.y+srnd(-60,60),Math.max(fh+8,OXY.core[1]),OXY.core[0]); // the pall: in the oxygen minimum's core, off the mud (v11.96, DEEP §2)
  else if(c.pel)p.y=clamp(c.home.y+srnd(-20,20),fh+8,-6); // v11.230.1: a pelagic pack keeps to its depth in the column, not the floor's
  else if(fh<OXY.top)p.y=d.foray&&SIMR()<FORAY.p?clamp(c.home.y-srnd(FORAY.dy[0],FORAY.dy[1]),Math.max(fh+FORAY.off,FORAY.deep),-30):clamp(c.home.y+srnd(-80,80),-420,-30); // over the deep: above the minimum; v11.231: the abyssal's foray below it (FORAY)
  else p.y=clamp(fh+srnd(4,d.cruise||30),fh+3,-4-d.size*0.4);
  c.wander.copy(p);c.wanderT=srnd(6,14);
}
function wander(c,dt){if(filterSeek(c,dt))return;c.wanderT-=dt;if(c.wanderT<=0||c.pos.distanceTo(c.wander)<3)setWander(c);const k=burstK(c,dt);seek(c,c.wander,c.def.speed*(c.def.cruiseF||0.45)*k,dt,0.8*k);} // v11.85: a hungry filter feeder goes to the swarm instead (the veil, the comb; the ram between hunts)
// o is on d's prey list: by its kind, as a young one of a kind whose grown are too much for it (v11.506: `young`), or (v11.69) a young of the player's line to whatever hunts the player (line.js lineKind; the crusher's preyClade by the line's kind of body, player.js bodyKind)
function preyOn(d,o){if(d.prey.indexOf(o.kind)>=0||o.juv>0&&d.young!==undefined&&d.young.indexOf(o.kind)>=0)return true;return !!(o.def.line&&d.prey.indexOf('player')>=0&&(!d.preyClade||o.def.lineId===d.preyClade));}
// whether a hunter can go for a thing at p, dist away (v11.223): never below the depth its body is held above (deepY — a gas shell's); and for a body
// that strikes only downward, only what is under it by d.below of the distance (the plumb's 0.5: 30° or more below level)
function reachable(c,d,p,dist){if(d.deepY!==undefined&&p.y<d.deepY-2)return false;if(c.perch!==null&&c.state==='sit'){const n=c.perch,y=p.y-c.pos.y;return (p.x-c.pos.x)*n.x+y*n.y+(p.z-c.pos.z)*n.z>HOOK.out*dist&&y<HOOK.up*dist;} /* v11.511: off a rock, what is before the face it lies on, and not much above it */ if(d.below!==undefined&&c.pos.y-p.y<d.below*dist)return false;return true;}
// v11.229 (the senses): only prey it notices — seen in the light there is, or felt moving (notices); v11.228 (RISK): only prey it dares at its need (thr: the hunger it hunts past — huntAt, the trap's reflex, a resting hunter's ECO.hungry), the nearest by
// distance × (1 + risk); the player weighed as any body is (to v11.227 at 0.7 of its distance)
function findPrey(c,R,thr){
  const d=c.def;let best=null,bd=1e9;if(R===undefined)R=d.detect;R*=c.therm;const n=needOf(c,thr===undefined?huntAt(c):thr);
  if(!playerGone()&&player.inkT<=0&&((d.prey.indexOf('player')>=0&&(!d.preyClade||(player.clade&&player.clade.kind===d.preyClade)))||(player.soft&&softPrey(c,player)))){const dp=c.pos.distanceTo(player.pos);if(dp<R&&reachable(c,d,player.pos,dp)&&notices(d,c.pos.y,player,dp,R)){const r=riskOf(c,player);if(dares(n,r)){best=player;bd=dp*(1+r);}}} // v11.76: the player through its moult is a soft body like any other — prey to whatever is big enough (MOULT.prey), listed or not
  for(const o of cgNear(c.pos.x,c.pos.z,R)||creatures){if(!o.alive||o===c)continue;if(!preyOn(d,o)&&!(o.soft&&softPrey(c,o)))continue;const dd=c.pos.distanceTo(o.pos);if(dd>=R||dd>=bd||!reachable(c,d,o.pos,dd)||!notices(d,c.pos.y,o,dd,R))continue;const r=riskOf(c,o),e=dd*(1+r);if(e<bd&&dares(n,r)){bd=e;best=o;}} // a soft body of any kind is prey to a hunter big enough (v11.66, MOULT)
  return best;
}
// The kill (v11.26): the ledger is debited and nothing comes back. Eaten whole (the player's bite, a small prey in a big mouth) the
// body goes; otherwise it is a carcass — it stays in the scene, goes limp and sinks as a body (eating.js), and is eaten away (updateCarcass) by what
// killed it, by the scavengers it draws and by the water, ECO.carc days untouched. `by` is what killed it: it feeds
function kill(c,by,whole){if(!c.alive)return;c.alive=false;c.target=null;c.grab=null;c.threat=null;c.scav=null;c.bleed=0;c.wounds=null;c.paraT=0;releaseAll(c);ecoDebit(c);POP.kills++;
  const mass=bioMass(c.def);
  if(by){const K=eaterK(by),food=ecoOf(c.kind).food;if(c.poison>POISON.min&&!by.def.immune)sicken(by);else if(feeds(by)&&(whole||c!==DYE.c)){by.hunger=Math.max(0,by.hunger-food/K.meal);by.starveT=0;}if(mass<=K.meal*0.35&&c!==DYE.c)whole=true;} // a body fed at the seeps is no meal: the eater is sick (combat.js POISON, v11.56). v11.73: the player's stomach is fed by the same line — its kind's meal, the prey's food. v11.74: a brooding ringmouth kills and is not fed (line.js feeds)
  if(whole||c.def.role==='boid'&&c.def.size<0.5){if(dyeTake(c,by))return;gulpShow(c,by);removeCreature(c);return;} // v11.487: out of the world here, and seen into the mouth (eating.js)
  c.dead=true;c.flesh=mass;c.deadT=0;carcasses.push(c); // v11.487: it keeps the way it was going (to v11.481 a third of it)
  if(c.def.size>=FALL.size){c.fall=fallAdd(c.kind,c.pos.x,c.pos.y,c.pos.z,mass,c.def.size,Math.atan2(c.vel.x,c.vel.z)||0,(POP.kills*7919)>>>0);c.fall.c=c;} // a fall (v11.99, DEEP §4): its record outlives the cell
  corpseMake(c,mass,c.fall?c.fall.seed:(POP.kills*7919)>>>0); // v11.487: limp from here (eating.js); to v11.481 it was turned a quarter over about its own length and its limbs snapped to their rest
  if(by&&by!==player){by.state='feed';by.feedAt=c;by.feedT=12+mass*0.4*(1+SIMR());by.target=null;by.grab=null;}
}
// a carcass: a limp body in the water (eating.js corpseMove), decays; a scavenger or its killer at it eats it faster (c.flesh)
function updateCarcass(c,dt,dp){
  c.deadT+=dt;const vis=dp<c.lodFar,C=c.corpse;c.g.visible=vis;if(vis){visibleCreatures++;setLOD(c,dp<c.lodNear||C.stage>0?0:1);if(dp<c.nearR)nearList.push(c);} // a body to push against (c.nearR: 90, or size×5 for a giant — v11.67.2)
  if(C.bare){bareStep(c,dt,dp);return;} // v11.487: its shell or its bones, after the flesh
  corpseMove(c,dt,dp);waterTakes(c,vis,dt);
  const mass=bioMass(c.def),F=c.fall;
  if(F){const t=nowD(),fl=fallFleshNow(F,t);if(fl<c.flesh)c.flesh=fl;if(c.grounded){const q=c.g.quaternion;F.x=c.pos.x;F.y=c.pos.y;F.z=c.pos.z;F.yaw=Math.atan2(2*(q.x*q.z+q.w*q.y),1-2*(q.x*q.x+q.y*q.y));}F.flesh=Math.max(0,c.flesh);F.tF=t; // the clock is the record's (it ran on while the cell was away or the camera far); what ate at it since is in c.flesh
    if(c.flesh<=0){F.flesh=0;F.tB=t;POP.eaten+=1;if(corpseBare(c))return;F.c=null;const ch=c.chunk;removeCreature(c);if(ch&&chunks.get(ch.k)===ch)fallShow(F,ch);return;}}
  else c.flesh-=mass*dt/(ECO.carc*DAY_S);
  if(!F&&(c.flesh<=0||c.deadT>ECO.carc*DAY_S*1.5)){POP.eaten+=1;if(!corpseBare(c))removeCreature(c);}
}
// eating at a carcass: a mouthful a second scaled to the eater; the eater's hunger falls with it
function eatAt(o,c,dt){if(!feeds(o))return;if(c.poison>POISON.min&&!o.def.immune){if(!(o.sickT>0))sicken(o);return;} // a poisoned carcass sickens its scavenger (v11.56); a brooding ringmouth has stopped feeding (line.js, v11.74)
  const om=bioMass(o.def),K=eaterK(o),bite=(K.hunter?Math.min(om/75,K.meal/20):om/40)*dt;c.flesh-=bite;if(o.hunger>0){o.hunger=Math.max(0,o.hunger-bite/K.meal);o.starveT=0;}if(c.corpse)eatSeen(o,c,dt);} // o may be the player (v11.73: a mouthful is EAT.bite seconds of this)
// the eater's numbers in the ledger's terms (v11.73): a creature's kind, or the player's line kind — the player's stomach is the model every creature runs (the person, 21 Sep 2026: one rule, not a special case)
function eaterK(o){return ecoOf(o===player?lineKind(o.clade.spec):o.kind);}
// a carcass's glow, the sim's own (v11.228): fx.js sets c.glow once a frame for the drawing and zeroes it with the effects list's switch, so the scavengers
// read the same law here — what a scavenger finds never turns on the frame's rate or a cosmetic switch
function carcGlow(c){const F=c.fall,m0=F?F.m0:bioMass(c.def);return bactGlow(F?nowD()-F.t0:c.deadT/DAY_S,c.flesh/m0);}
// the nearest carcass within R of o, still worth eating
function findCarcass(o,R){let best=null,bd=R;scentFrom(o);for(const c of carcasses){if(c.gone||c.flesh<=0||c.fall&&c.fall.anox)continue; // a fall under a chemocline draws nothing (DEEP §4: the graveyard)
    const dist=o.pos.distanceTo(c.pos),d=dist/((1+SPK.see*carcGlow(c))*plumeK(o,c.pos,dist));if(d<bd){bd=d;best=c;}} // a glowing carcass is seen from further (v11.161, fx.js BACT: what its bacteria are for); v11.229: smelt down the current (plumeK)
  for(const g of eggs){if(g.gone||g.flesh<=0||g.kind===o.kind||(g.brood&&broodGuarded(g.brood)))continue;const d=o.pos.distanceTo(g.pos);if(d<bd*0.5){bd=d;best=g;}}return best;} // a clutch too (not its own kind's), from half the distance; never one its parent is brooding over (line.js broodGuarded, v11.74)
// ---------- carcass falls (v11.99, DEEP.md §4) ----------
// A big body that dies and is not eaten whole sinks and is a fall: on an oxic floor it goes through Earth's whale-fall stages on the game's
// clock (the person, 10 Nov 2026) — the scavengers strip it (1-3 game days by its size), the sediment round it is enriched (~10 days), bacterial
// mats live on the sulfide from the bones' fats (from day 3 to ~40), and the bones lie until the floor buries them (fast on an island's apron,
// slow on the ooze). Under a basin's chemocline nothing scavenges and the flesh barely goes (the graveyard). A fall is a record (FALLS: plain
// data, in the save) that outlives its cell: while a cell holds it, its flesh is a carcass the scavengers and the player eat at, its bones a mesh.
// They come from deaths in sight (kill) and from the ledger's off-screen deaths of the big mortal kinds (ecology.js: natural and starved).
const FALL={size:5,scav:[1,3],rich:10,mat:[3,40],bury:[60,150],max:400,anoxK:0.05}; // the smallest body (m) that falls; the scavengers' days, smallest to largest (the abyssal's 15 m); the enriched patch's days after the flesh; the mats' window after it; days the bones lie on an apron / on ooze; records kept (v11.106: the farthest from the player go first — the world is ±70 km, ~40 falls a game day off-screen, and the oldest-first rule of v11.99–105 would have thinned the falls round the player sevenfold; kept so, they are the world's own density out to ~25 km); the graveyard's flesh rate as a share
const FALLS=[],FALL_ACC=[],FALL_RNG=mulberry(7171);let FALL_E=null; // the records; the ledger's dead owed a fall, per entry; the off-screen falls' places; which entries fall
function nowD(){return clockH/DAY_H;} // game days
function fallScavDays(F){return clamp(FALL.scav[0]+(FALL.scav[1]-FALL.scav[0])*(F.size-FALL.size)/(15-FALL.size),FALL.scav[0],FALL.scav[1]);}
function fallRate(F){return F.m0/fallScavDays(F)*(F.anox?FALL.anoxK:1);} // flesh a day
function fallFleshNow(F,t){return F.flesh>0?Math.max(0,F.flesh-fallRate(F)*(t-F.tF)):0;}
function fallBoneT(F){return F.flesh>0?F.tF+F.flesh/fallRate(F):F.tB;} // when the flesh is (or will be) gone
// what a fall is at day t: flesh left, or its bones' stages as 0..1 (the enriched patch, the mats) and whether the floor has buried it
function fallState(F,t){const fl=fallFleshNow(F,t);if(fl>0)return {flesh:fl,rich:0,mat:0,gone:false};const a=t-fallBoneT(F);
  return {flesh:0,age:a,rich:smooth(0,1,a)*(1-smooth(FALL.rich*0.5,FALL.rich,a)),mat:F.anox?0:smooth(FALL.mat[0],FALL.mat[0]+4,a)*(1-smooth(FALL.mat[1]-10,FALL.mat[1],a)),gone:a>(F.apron?FALL.bury[0]:FALL.bury[1])};}
function fallAdd(kind,x,y,z,m0,size,yaw,seed){const t=nowD(),F={kind,x,y,z,m0,size,yaw,seed:seed>>>0,flesh:m0,tF:t,t0:t,tB:0,anox:underChemo(x,y+1,z),apron:apronAt(x,z)>0.5,c:null,mesh:null,ch:null,bare:null};
  FALLS.push(F);if(FALLS.length>FALL.max){const px=player.pos.x,pz=player.pos.z;let k=-1,bd=-1;for(let i=0;i<FALLS.length;i++){const G=FALLS[i];if(G.c||G.mesh)continue;const d=(G.x-px)*(G.x-px)+(G.z-pz)*(G.z-pz);if(d>bd){bd=d;k=i;}}if(k>=0)fallRemove(FALLS[k]);}
  return F;}
function fallRemove(F){const k=FALLS.indexOf(F);if(k>=0)FALLS.splice(k,1);fallHide(F);}
// the ledger's dead (ecology.js, off-screen cells): n of a big mortal entry died in cell c; each whole one is a fall at a place in the cell
function fallDeath(ei,c,n){ecoIJ(c);fallDeathIJ(ei,ECO_IJ[0],ECO_IJ[1],1,n);} // v11.105: the cell by the ledger's lookup; a coarse patch's dead are fallDeathIJ's with its side
function fallDeathIJ(ei,i,j,span,n){if(!FALL_E)FALL_E=SPAWN.map(e=>{const d=DEFS[e.kind];return !!d&&d.size>=FALL.size&&d.role!=='swarm'&&!d.ghost&&ecoOf(e.kind).mortal;}); // a body: not the plankton's swarms (no body to fall)
  if(!FALL_E[ei]||!(n>0))return;
  FALL_ACC[ei]=(FALL_ACC[ei]||0)+n;while(FALL_ACC[ei]>=1){FALL_ACC[ei]-=1;const kind=SPAWN[ei].kind,x=(i+FALL_RNG()*span)*CELL-HALF,z=(j+FALL_RNG()*span)*CELL-HALF,h=sampleH(x,z);
    if(h>-6)continue;fallAdd(kind,x,h+DEFS[kind].size*0.3,z,bioMass(DEFS[kind]),DEFS[kind].size,FALL_RNG()*TAU,(FALL_RNG()*4294967296)>>>0);}}
// the falls a cell holds, as it loads: the flesh as a carcass (outside the ledger), the bones as a mesh
function fallsLoad(ch){const t=nowD();for(const F of FALLS){if(F.c||F.mesh||cellOf(F.x)!==ch.i||cellOf(F.z)!==ch.j)continue;const st=fallState(F,t);if(st.gone)continue;
  if(st.flesh>0){const c=spawn(ch,F.kind,V3(F.x,F.y,F.z),mulberry(F.seed),{ent:-1});c.alive=false;c.dead=true;c.flesh=st.flesh;c.deadT=0;c.vel.set(0,0,0);c.fall=F;F.c=c;carcasses.push(c);
    c.g.quaternion.setFromAxisAngle(UP,F.yaw);corpseMake(c,F.m0,F.seed);corpseSettle(c);} // v11.487: it lies as it lay (its seed's side), down on the ground from the first frame
  else fallShow(F,ch);}}
function fallsUnload(ch){for(const F of FALLS)if(F.ch===ch){F.mesh=null;F.ch=null;}} // the mesh went with the cell's group
// the bones as a mesh in the cell: a spine, ribs on its middle, a skull; the mats as pale tufts on and round them by the mats' stage; the
// enriched patch a dark ring of sediment draped on the ground under them, by its stage. Built when shown (a cell's load, the flesh's end)
const FALL_BONE=[0.85,0.82,0.72],FALL_RICH=[0.13,0.11,0.09],FALL_MATS=[[0.92,0.92,0.9],[0.8,0.8,0.8],[0.62,0.62,0.64]];
function fallShow(F,ch){if(F.mesh)return;const st=fallState(F,nowD());if(st.gone||st.flesh>0)return;const rg=mulberry(F.seed^0x5f3759df),L=F.size,P=[],yw=F.yaw+HPI,cy=Math.cos(yw),sy=Math.sin(yw); // yw (v11.487): along the body as it lay, the skull at its head (to v11.481 across it)
  const at=(u,v)=>[F.x+u*cy+v*sy,F.z-u*sy+v*cy];
  if(!F.bare){for(let i=0;i<10;i++){const u=(i/9-0.5)*L*0.9,v=L*0.04*Math.sin(i*0.7+F.seed%7),[x,z]=at(u,v);P.push(part(G.sph(L*0.035*(1-0.3*Math.abs(i/9-0.4)),5,4),x,groundAt(x,z)+L*0.03,z,FALL_BONE));
    if(i>=2&&i<=6){const r=L*(0.13-0.012*Math.abs(i-4));P.push(part(new THREE.TorusGeometry(r,L*0.012,4,10,Math.PI*0.9),x,groundAt(x,z)+L*0.02,z,FALL_BONE,{r:[HPI,yw+(i&1?0.08:-0.08),HPI*0.9]}));}}
  {const [x,z]=at(-L*0.5,0);P.push(part(G.box(L*0.16,L*0.08,L*0.1),x,groundAt(x,z)+L*0.04,z,FALL_BONE,{r:[0,yw,0.1]}));}} // v11.487: while its own bones lie there (F.bare, eating.js corpseBare) the mesh is what grows round them
  const nm=Math.round(28*st.mat);for(let k=0;k<nm;k++){const u=(rg()-0.5)*L,v=(rg()-0.5)*L*0.35,[x,z]=at(u,v),s=L*(0.02+0.03*rg());P.push(part(G.cone(s,s*1.6,4),x,groundAt(x,z)+s*0.6,z,FALL_MATS[k%3]));}
  const grp=new THREE.Group();if(P.length){const geo=merge(P);{const q=geo.attributes.position.array;for(let k=0;k<q.length;k+=3){q[k]-=ch.ox;q[k+2]-=ch.oz;}}geo.computeBoundingSphere();const m=new THREE.Mesh(geo,MATLM);grp.add(m);ch.meshes.push(m);} // the cell's frame (v11.110; from the merged floats: a few mm baked in at most, never a swim)
  if(st.rich>0.02){const pm=new THREE.Mesh(fallPatch(F,st.rich,at,ch.ox,ch.oz),MATLM);grp.add(pm);ch.meshes.push(pm);}
  ch.group.add(grp);F.mesh=grp;F.ch=ch;F.shownT=nowD();}
// the enriched patch: one mesh draped on the ground (an ellipse 1.8 × 1.1 of the body's length), its colour the floor's own (terrainColor)
// darkened toward the rotting fat's by the stage, fading out to the floor at its edge — a stain in the mud, not a mat laid on it
const FALL_FT=new Float32Array(NF),FALL_TC=new Float32Array(3);
function fallPatch(F,k,at,ox,oz){const n=9,R=F.size*0.9,pos=[],col=[],idx=[];
  for(let b=0;b<=n;b++)for(let a=0;a<=n;a++){const u=(a/n-0.5)*2*R,v=(b/n-0.5)*2*R*0.6,[x,z]=at(u,v),s=sample(x,z,FALL_FT),e=u*u/(R*R)+v*v/(R*R*0.36),w=k*clamp(1-e,0,1)*(0.75+0.25*fbm(x*0.3,z*0.3,2));
    terrainColor(x,z,s.h,FALL_FT,0,FALL_TC,0);pos.push(x-ox,groundAt(x,z)+0.12,z-oz);col.push(lerp(FALL_TC[0],FALL_RICH[0],w),lerp(FALL_TC[1],FALL_RICH[1],w),lerp(FALL_TC[2],FALL_RICH[2],w));}
  for(let b=0;b<n;b++)for(let a=0;a<n;a++){const i=b*(n+1)+a;idx.push(i,i+n+1,i+1,i+1,i+n+1,i+n+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(col),3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;}
// once a game hour or so (ecology.js ecoTick): the buried go; a shown fall whose stage moved on is rebuilt
function fallsTick(){const t=nowD();for(let i=FALLS.length-1;i>=0;i--){const F=FALLS[i],st=fallState(F,t);if(st.gone&&!F.c){fallRemove(F);continue;}
    if(F.mesh&&F.ch&&t-(F.shownT||0)>1){const ch=F.ch;fallHide(F);fallShow(F,ch);}}} // the stages move over days: a day's change is worth a rebuild
function fallHide(F){if(F.mesh&&F.ch){F.ch.group.remove(F.mesh);for(const m of F.mesh.children){m.geometry.dispose();const i=F.ch.meshes.indexOf(m);if(i>=0)F.ch.meshes.splice(i,1);}}F.mesh=null;F.ch=null;}
// the save (save.js): the records as plain data, and back
function fallsOut(){const r=v=>Math.round(v*1000)/1000;return FALLS.map(F=>({kind:F.kind,x:r(F.x),y:r(F.y),z:r(F.z),m0:r(F.m0),size:r(F.size),yaw:r(F.yaw),seed:F.seed,flesh:r(F.flesh),tF:r(F.tF),t0:r(F.t0),tB:r(F.tB),anox:!!F.anox,apron:!!F.apron}));}
function fallsIn(a){FALLS.length=0;FALL_ACC.length=0;if(!Array.isArray(a))return;for(const o of a){if(!o||!DEFS[o.kind])continue;const F={kind:o.kind,c:null,mesh:null,ch:null,bare:null};
  for(const k of ['x','y','z','m0','size','yaw','flesh','tF','t0','tB']){const v=+o[k];if(!Number.isFinite(v)){F.bad=true;break;}F[k]=v;}if(F.bad)continue;F.seed=(+o.seed)>>>0;F.anox=!!o.anox;F.apron=!!o.apron;FALLS.push(F);if(FALLS.length>=FALL.max)break;}}

// ---------- the clock (v11.228; BEHAVIOUR.md §2; creatures_defs.js BEHAVE) ----------
// The sim's own sky: the sun's height from the clock, read once a step. SKY is the drawing's (atmosphere.js updateSky, once a frame), and a step reads
// nothing the drawing sets (step.js); the plumb's layer and the swarms still read SKY (BEHAVIOUR.md §6, open). day, night and dusk sum to one: the
// day from the sun on the horizon to full at ~11° up, the night full ~14° under it and gone ~3° under, dusk the changeover between them (~2.6 game
// hours, seven real minutes, at each end of the day). hi: the tide's height, 0 at its low water to 1 at its high.
const CLK={day:[0,0.2],night:[-0.25,-0.05]}; // the sun's height (the sine of its altitude) where the day begins and is full; where the night is full and ends
// v11.229 (BEHAVIOUR §4, pass 1): the rest of the sky the step reads, as atmosphere.js updateSky makes it for the drawing — the moon's height and phase,
// the eclipses (a total eclipse of the sun is an evening: day goes, the night has not come, so it is dusk), dayK (the swarms' and the plumb's layer)
// and moonL, and lg0: the planet's light at the surface, log10 of noon's (world.js lightPhys: the sun, the moon, the stars), which the eyes read
const CK={sun:0,day:1,night:0,dusk:0,hi:0.5,dayK:1,moonL:0,moonK:0,lg0:0},CK_V=V3(),CK_M=V3();
function clockTick(){skyDir(sunHA(clockH),CK_V,sunDec(clockH));skyDir(moonHA(clockH),CK_M);const s=CK_V.y,A=tideAmp(clockH),cs=clamp(CK_V.dot(CK_M),-1,1),il=0.5*(1-cs),eS=discOverlap(Math.acos(cs),SUN_R,MOON_R),eL=discOverlap(Math.acos(-cs),MOON_R,UMBRA_R);
  CK.sun=s;CK.day=smooth(CLK.day[0],CLK.day[1],s)*(1-0.97*eS);CK.night=1-smooth(CLK.night[0],CLK.night[1],s);CK.dusk=Math.max(0,1-CK.day-CK.night);CK.hi=A>0?clamp(0.5+0.5*TIDE/A,0,1):0.5;
  CK.dayK=(smooth(-0.12,0.05,s)*0.28+smooth(0,0.4,s)*0.72)*(1-0.97*eS);CK.moonL=MOONL*smooth(-0.05,0.25,CK_M.y)*Math.pow(il,1.8)*(1-0.97*eL);CK.moonK=CK.moonL/MOONL;
  const deg=Math.asin(s)*57.29578,sun=(deg>=0?Math.max(LIGHT_P.dusk,s):LIGHT_P.dusk*Math.pow(10,LIGHT_P.twi*Math.max(deg,-40)))*(1-0.97*eS);CK.lg0=Math.log10(sun+LIGHT_P.moon*CK.moonK+LIGHT_P.star);}
// how much a kind is about now, 0..1: its act's blend of the day's parts, and the tide's term (+ about at high water, − at low); 1 for a kind with no hours
function awakeOf(d){const a=d.act;if(!a)return 1;let k=a[0]*CK.day+a[1]*CK.night+a[2]*CK.dusk;if(a.length>3){const w=a[3];k*=1-Math.abs(w)*(1-(w>0?CK.hi:1-CK.hi));}return clamp(k,0,1);}
// Rest. Outside its hours an animal is hungrier before it hunts (huntAt: ECO.hungry + REST.k × how far it is from awake) — hunger gets it up, so a
// starving night hunter hunts at noon — and it goes to its rest (DEFS.rest) when it is not. A resting hunter still takes an easy meal that comes within
// REST.see of its detect (the moray bites the hand put in its hole)
const REST={k:0.45, // the hunger a resting animal hunts at, above ECO.hungry, at none of its hours (0.85)
  on:0.35,off:0.5, // the activity under which it goes to rest, and over which it gets up (between them it keeps what it is doing)
  see:0.35, // the share of its detect (an ambusher's radius) it reacts within when out of its hours
  go:0.35, // the share of its speed it goes to its rest at
  r:24, // m round it a 'cover' rest is looked for in (coverSpot: twelve tries); the open floor where it is when there is none
  arrive:1.5, // m from its rest at which it is there
  bury:0.48, // the share of its own height a buried body shows over the sand: its back, and its head with the eyes on it — at 0.4 a scuttle's head was under and its eyes stood in the sand by themselves (v11.481; to v11.480 a share of its clearance, 0.3, which left it standing in the open)
  lift:2, // m over the floor, plus its size, that a 'hover' rest holds at the least
  slow:0.45, // the share of its cruise a 'slow' rest keeps up
  school:0.45}; // the share of its speed a settled school's member keeps
function huntAt(c){return ECO.hungry+REST.k*(1-c.awake);}
function needOf(c,thr){return thr>=1?0:clamp((c.hunger-thr)/(1-thr),0,1);} // the hunger past the threshold, as a share of the way on to starving
function bodyClear(d){return d.clear!==undefined?d.clear:d.size*0.35;} // how high its origin sits over the floor (updateCreatures)
// ---------- the water's warmth and a slowblood's (v11.231; PLANET Hooks: "a temperature model temp(x,z,y): warm above ~−60, cold below, a hot
// bubble at the vents; slowbloods scale speed, turn and detect by it, gigantotherms and mixotherms with a floor. One function, one multiplier in the
// hunters"; DIRECTION decision 2, "a physiology model … Yes"; BEHAVIOUR §4, the slowbloods' pass) ----------
// The water: TEMP.top °C in the mixed layer down to TEMP.mix (the shelf's base), falling through the thermocline to TEMP.deep with an e-fold of TEMP.L m
// (PLANET: 26–28 °C to ~−60, ~3 °C on the deep floor; Earth's tropical ocean: ~15 °C at 200 m, ~6 at 500), and over a vent (world.js's heat field)
// TEMP.vent °C more at full heat on the floor, falling off with height by TEMP.ventH. Above the mixed layer's base nothing is read: the sea there is TEMP.top whatever comes up in it (v11.511: the hot springs by the shore are that high, and warm nobody yet: ROCKS.md "Built: the hot springs"), but for the one place where lava comes out (region.js luWarm), at 43 m and down
const TEMP={top:27,deep:3,mix:-60,L:200,vent:40,ventH:60};
function waterT(y,floor,heat){const w=y>TEMP.mix?TEMP.top:TEMP.deep+(TEMP.top-TEMP.deep)*Math.exp((y-TEMP.mix)/TEMP.L);return heat>0?w+TEMP.vent*heat*Math.exp(-Math.max(0,y-floor)/TEMP.ventH):w;}
function tempAt(x,y,z){const lu=luWarm(x,z);if(y>TEMP.mix&&lu===0)return TEMP.top;const ch=chunkAt(x,z);if(!ch)return waterT(y,-1e4,0);return waterT(y,ch.h(x,z),y>TEMP.mix?lu:Math.max(ch.f(x,z)[FI.heat],lu));}
// The body (THERM): a slowblood's warmth follows the water's with a time constant of THERM.tau s a metre of its length (a big body holds its heat:
// the gigantotherm's floor is also its bulk's lag, and a basker that leaves the vents cools over minutes, not at once), read every THERM.every s;
// its activity (c.therm) is THERM.q10 to the tenth of its degrees under THERM.opt (a fish's Q10 of about 2), never under its kind's floor (DEFS.thermF:
// creatures_defs.js THERM_F) nor over 1 — and it scales its speed (combat.js slowOf), its turn (seekTurn), its reach of notice (findPrey, the grazers'
// threats) and its hunger's clock (hungerTick: a cold body starves slower — the torpor PLANET gives the stones)
const THERM={q10:2,opt:27,tau:20,every:1};
function thermTick(c){const d=c.def,w=tempAt(c.pos.x,c.pos.y,c.pos.z);c.thmT=t+THERM.every;if(c.bodyT<-50)c.bodyT=w;else c.bodyT+=(w-c.bodyT)*(1-Math.exp(-THERM.every/(THERM.tau*d.size)));
  c.therm=clamp(Math.pow(THERM.q10,(c.bodyT-THERM.opt)/10),d.thermF,1);}
// The basker (BASK; PLANET: "the vent field is the deep exception where the big active ones bask between hunts"): cooled under BASK.go it leaves
// what it is doing and goes back to its vents — its home, over the floor where the bubble is hottest — and lies there until BASK.warm; a chase that
// has cooled it to BASK.go × BASK.quit it gives up. Basking, it takes what comes within its resting reach, as a resting hunter does
const BASK={go:0.55,warm:0.92,quit:0.8,near:4};
function baskStep(c,dt){const d=c.def,p=c.wander;p.set(c.home.x,groundAt(c.home.x,c.home.z)+d.size*0.6+1,c.home.z);
  if(c.therm>=BASK.warm){c.state='wander';setWander(c);return;}
  c.scanT-=dt;c.cool-=dt;if(c.scanT<=0){c.scanT=0.4;if(c.cool<=0&&c.hunger>ECO.hungry){const tg=findPrey(c,d.detect*REST.see,ECO.hungry);if(tg){takeOn(c,tg,needOf(c,ECO.hungry));if(c.state!=='bask')return;}}}
  if(c.pos.distanceTo(p)>BASK.near)seek(c,p,d.speed*(d.cruiseF||0.45),dt,1);else c.vel.multiplyScalar(1-1.5*dt);}
// The herd (HERD; Earth: a grazing herd's alarm runs through it faster than any one animal sees the threat): a grazer that notices a threat flees it
// and calls its herd within HERD.r m, which flee the same threat for HERD.hold s; each that flees on another's call calls on in turn, its own hold
// HERD.step s shorter, so the alarm runs through the herd as a wave and dies out when the threat is gone
const HERD={r:12,hold:3,step:0.5};
function herdCall(c){if(!c.chunk)return;const h=c.fleeT-HERD.step;if(h<=0)return;for(const o of c.chunk.creatures){if(o===c||o.kind!==c.kind||!o.alive||o.fleeT>=h)continue;if(o.pos.distanceTo(c.pos)<HERD.r){o.fleeT=h;o.dread=c.dread;}}}
// The abyssal's forays (FORAY; PLANET's roster: "the rim, forays below"): a wander's point is, at FORAY.p, FORAY.dy m below its home's depth — past
// the oxygen minimum's top, which the open water's hunters keep above (setWander) — to FORAY.deep at the most and FORAY.off over the floor: its bulk
// keeps it warm enough (THERM_F.giga) where its prey, the ortho, goes down to −800
const FORAY={p:0.25,dy:[120,320],deep:-900,off:20};
// The chase paid from stamina (CHASE; COMBAT §11 pass 4, the person 19 Nov 2026: "Hunters may outrun you in a short burst … Yeah that's totally
// fine"): a hunter chasing sprints at 1 + its clade's CHASE share over its speed while its stamina lasts (combat.js STAMINA: full, then fading to
// the clade's floor — a slowblood's 6 s and 6 more, a ringmouth's 12 and 10), the chase draining it as a struggle in a hold does, and gives up a
// chase it has not closed when it is spent (CHASE.give). To v11.230 a hunter ran at its speed after the player for as long as it could see it, and
// at a burst that fell off by 6 s after anything else
const CHASE={slowbloods:0.6,ringmouths:0.5,hingeshells:0,drifters:0,give:0.03}; // hingeshells 0.25 to v11.231: v11.232 (HINGE), none of them sprints
function chaseStam(c,dt){const S=STAMINA[cladeOf(c)]||STAMINA.slowbloods;c.stam=clamp(stamOf(c)-dt*(1/(S.full+S.fade)+1/S.rest),0,1);} // the rest's refill (combat.js stamTick) runs on top: this is the net drain
// ---------- the hingeshells (v11.232; BEHAVIOUR §3f; PLANET, Hingeshells) ----------
// The strike as the only hunt (HINGE; PLANET: "they cannot undulate … burst and coast, poor turning, explosive grabs. None of them wins a chase; the
// terror is the strike"): a hingeshell hunter (DEFS.hinge: it strikes) has no sprint (CHASE), and gives up a hunt in which it has begun no strike for
// HINGE.chase s, or that HINGE.misses strikes have missed — it closes and strikes, or lets the prey go
// v11.511: the eight seconds are since it last gained HINGE.gain m on its prey. At the speeds of their new bodies a hose comes up on a darter by 0.6 m/s and has 7 to 9 m to make up: it was let go
// with two metres to go, in 3 of 16 starts (the person, 1 January 2027: "The slower hunting sounds perfect … As long as the prey can't get away, we're good")
// press: when it has gained no metre for so many seconds it leaves out the glide between its strokes until it has (burstK). A darter in fright goes at 3.1 m/s and a hose, stroke and glide, at 3.2: it followed one for twenty seconds and sixty metres
const HINGE={chase:8,misses:2,gain:1,press:1};
// The den (DEN; PLANET: "dens in the rock"; Earth: the lobster's and the crayfish's den, kept for weeks and run to): a hingeshell that rests in cover
// (DEFS.dens) keeps the first cover it finds as its den and goes back to it to rest while it is within DEN.r m (past that, the next cover it finds); a
// grazer with a den bolts for it at a threat it cannot freeze out when the den is within DEN.flee m and not toward the threat, and clamps in it; in its
// den (within DEN.at m) it is covered as the weed covers (coverOf)
const DEN={r:60,flee:18,at:1.5};
function denSpot(c,p){if(c.den&&c.den.distanceTo(c.pos)<DEN.r){p.copy(c.den);return true;}if(!coverSpot(c,p))return false;if(c.def.dens)(c.den||(c.den=V3())).copy(p);return true;}
function inDen(c){return !!c.den&&c.pos.distanceTo(c.den)<DEN.at;}
function toDen(c,th){const dn=c.den;if(!dn)return false;const ax=dn.x-c.pos.x,az=dn.z-c.pos.z,bx=th.x-c.pos.x,bz=th.z-c.pos.z,a=Math.sqrt(ax*ax+az*az);if(a>DEN.flee)return false;if(a<DEN.at)return true;const b=Math.sqrt(bx*bx+bz*bz)||1;return (ax*bx+az*bz)/(a*b)<0.3;} // not toward the threat
// The moult's cue (LINEAGE §12.34, the person 22 Sep 2026: "the valves stop raising, the coat dulls, a hint in the last hour"): in its last MOULT.cue
// game hours before a moult a hingeshell's valves stay down (the anim's st.soft) and it is out of its hours (awakeC: it rests — in its den, if it keeps
// one — and hunts only starving). The moult itself waits for no one to be looking, as before
function premoult(c){return c.moultT>0&&c.moultT<MOULT.cue*DAY_S/DAY_H;}
function awakeC(c){return premoult(c)?0:awakeOf(c.def);}
// The hook (HOOK; PLANET's roster: "structure hunter, climbs"): it hangs in the structure and drops on what passes under it (DEFS.below), climbs back
// to its post at HOOK.climb m/s after, and — hungry in its hours, HOOK.give s at a post with nothing taken — climbs to another HOOK.step m off (hangSpot)
// v11.511: its post is the face of a rock or a steep slope, and it lies flat to it, head down, its legs spread over it (perchSpot; `c.perch`, the way that face looks). To v11.499 it hung by nothing in the
// open water, 5 to 14 m over the ground, most of them with no rock within three metres: that was all there was to see of a thing that hunts by not being seen
// v11.NNN: and where no face will do there is no hook (to v11.511 it hung there as before; the person, 2 January 2027: "Hanging hingeshells are still floating in the middle of nowhere"): a cell that has no face for one has none (placing.js placeKind), and one that is off its post goes back to it, or to another, on the
// ground: it drops to the floor, walks to the foot of the face and climbs it (hookWay). One that can find no face lies on the floor till it does
const HOOK={climb:1,give:120,step:[6,20],
  tries:6, // places in a cell asked about for each one owed, before the cell goes without
  fall:2,foot:1.2, // m/s it sinks to the floor at when it is off its post; m off the post, across, at which it starts to climb
  lost:[25,60], // s on the way after which it goes straight for its post, and after which it gives it up
  face:[2.2,4.5], // m over the ground at which it looks round for a face
  far:16,by:0.5, // m off as far as it looks, and by how much at a time
  lean:0.78, // the most a face may look up (the up part of its normal): one that is less steep is a floor, and nothing passes under it there
  off:0.3, // m its middle lies off the rock: its belly nearly on it (the legs' `floor`, creatures_spec.js)
  out:0.15,up:0.7, // what it will spring at from there: how far out from the rock, and how far up, as shares of the way to it
  lies:[[1.4,0],[-1.6,0],[0,1.4],[0,-1.4],[0.7,0],[-0.8,0]]}; // v11.NNN: m down and across from its middle at which there must be rock, 0.45 m behind it at the most: one of the larger is 3.2 m long and 3.9 over its legs, and a plant, a ledge or a pillar smaller than it is will not do
const PER_F=V3(),PER_E=V3(),PER_Q=V3(),PER_W=V3(),PER_O=V3(),PER_E2=V3();
// a face near (x, z) for it to lie on: where its middle goes into p, the way the face looks into n. Only the cell's own solids are asked, and nothing is drawn
function* perchLook(ch,x,z,p,n){const K=HOOK,f=PER_F,e=PER_E,q=PER_Q,w=PER_W,N=V3(),g=groundAt(x,z);let best=1e9; // in parts, a few ways looked each: among a reef's solids the whole of it is some milliseconds. What it has found is its own (N, p), for a hook of the sim may look between two of them
  const meets=(o,r)=>{const u=groundAt(o.x,o.z)+r;if(o.y<u){n.set(groundAt(o.x-0.4,o.z)-groundAt(o.x+0.4,o.z),0.8,groundAt(o.x,o.z-0.4)-groundAt(o.x,o.z+0.4)).normalize();return true;}w.copy(o);if(!solidPush(w,r,null,ch,true,true))return false;n.copy(w).sub(o);const l=n.length();if(l<1e-4)return false;n.multiplyScalar(1/l);return true;};
  for(const h of K.face){if(g+h>-3)continue;q.set(x,g+h,z);if(meets(q,0.6))continue;
    for(let a=0;a<12;a++){if(a%3===0)yield;const cx=Math.cos(a*TAU/12),cz=Math.sin(a*TAU/12);for(let d=K.by;d<K.far&&d<best;d+=K.by){q.set(x+cx*d,g+h,z+cz*d);if(q.x<ch.x0+1||q.x>ch.x0+CELL-1||q.z<ch.z0+1||q.z>ch.z0+CELL-1)break;if(!meets(q,K.by*0.6))continue;
      for(let b=0;b<4;b++){q.addScaledVector(n,-0.1);if(meets(q,0.06))break;}PER_O.copy(n);for(let b=0;b<4&&meets(q,0.02);b++)q.addScaledVector(PER_O,0.04);n.copy(PER_O); // on the face, or as good as: down to it, and out of it again
      if(n.y>K.lean||n.y<-0.9)break;f.set(0,-1,0).addScaledVector(n,n.y).normalize();e.crossVectors(n,f);PER_E.copy(e);const nx=n.x,ny=n.y,nz=n.z;let on=0;
      for(let s=0;s<K.lies.length;s++,on++){const l=K.lies[s];PER_O.copy(q).addScaledVector(f,l[0]).addScaledVector(e,l[1]);n.set(nx,ny,nz);PER_O.addScaledVector(n,-0.35);if(!meets(PER_O,0.12))break;n.set(nx,ny,nz);PER_O.addScaledVector(n,1);if(meets(PER_O,0.35))break;n.set(nx,ny,nz);} // the whole of it asked: rock behind it there, and none standing out in front
      n.set(nx,ny,nz);if(on<K.lies.length)break;PER_O.copy(q).addScaledVector(n,K.off+0.6);const shut=meets(PER_O,0.35);n.set(nx,ny,nz);if(shut)break; // room for its back
      best=d;p.copy(q).addScaledVector(n,K.off);N.copy(n);break;}}
    if(best<1e9){n.copy(N);return true;}}
  return false;}
function perchSpot(ch,x,z,p,n){const g=perchLook(ch,x,z,p,n);for(;;){const r=g.next();if(r.done)return !!r.value;}} // all of it at once
// a face for a hook near (x, z), and with none there, near a place 14 m off or 28, in its own cell (one place asked about at a time): whether there is one, its place into p and the way it looks into n
function* perchFind(ch,x,z,p,n){for(let r=0;r<3;r++)for(let k=0;k<(r?6:1);k++){const a=(k+r*0.5)*TAU/6,X=x+Math.cos(a)*14*r,Z=z+Math.sin(a)*14*r;if(X<ch.x0||X>ch.x0+CELL||Z<ch.z0||Z>ch.z0+CELL)continue;
  if(yield* perchLook(ch,X,Z,p,n))return true;yield;}return false;}
function perchOn(c,p,n){c.state='sit';if(c.soft)return;c.pos.copy(p);c.home.copy(p);(c.perch||(c.perch=V3())).copy(n);perchPose(c,1);c.g.position.copy(p);} // put at it, as its cell loads; a soft one is hidden on the floor (hideSpot)
const perched=c=>c.perch!==null&&c.state==='sit'&&!c.soft; // whether it is on a face now
function perchPass(c,a){if(c.perch===null)return;a.perch=c.perch;if(c.state==='sit'&&!c.soft&&!a.soft)a.state='sit';} // what it grows or moults into has its post
// it lies along the face, head down, its back to the water: as much nearer to that as k
function perchPose(c,k){const n=c.perch;T3.set(0,-1,0).addScaledVector(n,n.y).normalize();_m.lookAt(T3,O3,n);_q.setFromRotationMatrix(_m);c.g.quaternion.slerp(_q,k);}
const PER_G=V3();
// another post: one place HOOK.step m off asked about, the post into p if there is a face by it
function hangSpot(c,p){const ch=c.chunk;if(!ch)return false;const a=SIMR()*TAU,r=srnd(HOOK.step[0],HOOK.step[1]),x=c.pos.x+Math.cos(a)*r,z=c.pos.z+Math.sin(a)*r;if(x<ch.x0||x>ch.x0+CELL||z<ch.z0||z>ch.z0+CELL||groundAt(x,z)>-8||!perchSpot(ch,x,z,PER_E2,PER_G))return false;
  p.copy(PER_E2);(c.perch||(c.perch=V3())).copy(PER_G);return true;}
// the way to its post (c.home), a step of it
function hookWay(c,dt){const h=c.home,d=c.def,K=HOOK,dx=h.x-c.pos.x,dz=h.z-c.pos.z,l=Math.sqrt(dx*dx+dz*dz),g=floorAt(c.pos.x,c.pos.z,c.pos.y)+bodyClear(d);c.waitT+=dt;
  if(c.waitT>K.lost[1]){c.perch=null;h.set(c.pos.x,g,c.pos.z);c.waitT=0;}
  if(c.perch===null||c.pos.distanceTo(h)<K.foot||l<K.foot||c.waitT>K.lost[0]){seek(c,h,c.perch===null?K.fall:K.climb,dt,2);return;}
  const off=c.pos.y-g,k=K.climb/l;T2.set(dx*k,0,dz*k);if(off>0.5){T2.multiplyScalar(0.4);T2.y=-Math.min(K.fall,off*2);}else T2.y=(floorAt(c.pos.x+dx/l,c.pos.z+dz/l,c.pos.y+1)+bodyClear(d)-c.pos.y)*0.8;
  c.vel.lerp(T2,1-Math.exp(-3*dt));}
// The scuttles on the flats (TIDEW; Earth: the fiddler crabs out on the sand the ebb leaves): a tidal walker in its hours, the tide under TIDEW.lo, makes
// for the wet sand just above the waterline (TIDEW.band m over it) within TIDEW.r m of home — the water's scuttles up out of it, the strand's down to
// it — and back with the flood. Out of the water no fish follows it (updateHunter's ashore)
const TIDEW={lo:0.35,r:60,band:[0.2,2.5]};
function tideFlat(c,p){const d=c.def;for(let k=0;k<10;k++){const a=SIMR()*TAU,r=SIMR()*TIDEW.r,x=c.home.x+Math.cos(a)*r,z=c.home.z+Math.sin(a)*r,h=groundAt(x,z);if(h<TIDE+TIDEW.band[0]||h>TIDE+TIDEW.band[1])continue;p.set(x,h+0.5+d.size*0.4,z);return true;}return false;}
// a rest against a solid near it: on the floor, clear of solids at its own radius with one within 2 m of it — a rock, a stalk, a structure's foot (MOULT's hideSpot's test); false if none
function coverSpot(c,p){const d=c.def,ch=c.chunk;if(!ch)return false;const r=d.size*0.5,cl=bodyClear(d)+0.05;
  for(let k=0;k<12;k++){const a=SIMR()*TAU,dd=2+SIMR()*REST.r,x=c.pos.x+Math.cos(a)*dd,z=c.pos.z+Math.sin(a)*dd,h=groundAt(x,z);if(h>-3&&!d.legs)continue;
    T1.set(x,h+cl,z);if(solidPush(T1,r,null,ch,true))continue;T2.set(x,h+cl,z);if(!solidPush(T2,r+2,null,ch,true))continue;p.set(x,h+cl,z);return true;}
  return false;}
// to rest: the place (c.wander holds it — a resting animal does not wander) by its kind's rest
function restBegin(c){const d=c.def,m=d.rest,p=c.wander;c.state='rest';c.face=null;c.hunt=0;c.wanderT=0;
  if(m==='slow'){setWander(c);return;}
  if(m==='hover'){const fh=groundAt(c.pos.x,c.pos.z);p.set(c.pos.x,clamp(c.pos.y,fh+REST.lift+d.size,-4-d.size*0.4),c.pos.z);c.wanderT=srnd(HOVER.every[0],HOVER.every[1]);return;} // v11.245: its spot shifts every so often (HOVER)
  if(m==='cover'&&c.long){lkRestBegin(c);return;} // v11.507: a long body folds (LKH)
  if(!(m==='cover'&&denSpot(c,p)))p.set(c.pos.x,0,c.pos.z); // v11.232: a hingeshell's kept den (DEN)
  p.y=groundAt(p.x,p.z)+lieAt(c);} // v11.481: on its belly (LIE)
function restEnd(c){if(c.def.tuck)c.st.soft=undefined;c.state='wander';c.sink=1;setWander(c);}
// The hover (v11.245; the person, 26 Nov 2026: the ortho "frozen" — v11.228's hover held its point and damped its speed to nothing, an ortho or an arrow
// by day and a great or a needle by night at 0.02–0.03 m/s, 4° of turn a minute, ~45% of every game day): a body resting in the water keeps station as a
// squid or a nautilus does. It drifts round its spot on two slow periods and bobs (HOVER.drift, HOVER.bob: a share of its length, at least a floor in m),
// faces the way it drifts — into the current where it holds against one (seek's curComp) — and every HOVER.every s shifts its spot HOVER.step body
// lengths within its home range (hoverShift), at no more than HOVER.go of its speed. Still a rest: it takes only what comes to it, and gets up at its hours
const HOVER={drift:[0.3,1.5,37,53], // the drift's reach (× its length, at least m) and its two periods (s)
  bob:[0.08,0.4,9], // the bob's reach (× its length, at least m) and its period (s)
  every:[20,40], // s between shifts of its spot
  step:[0.8,2,3], // a shift in body lengths, and at least m
  go:0.1}; // the share of its speed it hovers at, at most (the ortho 0.9 m/s, the arrow 0.5) — over the ground: against the current it works at up to its cruise
// (v11.278; to v11.277 the hover's 0.1 was its effort against the current too, so a needle, 0.65 m/s of it, slipped off its spot in a 0.7 m/s current all its rest)
const HOVER_P=V3();
function hoverShift(c){const d=c.def,p=c.wander,R=d.home||30,hx=c.pos.x-c.home.x,hz=c.pos.z-c.home.z,h0=Math.sqrt(hx*hx+hz*hz);c.wanderT=srnd(HOVER.every[0],HOVER.every[1]);
  for(let k=0;k<6;k++){const a=SIMR()*TAU,r=Math.max(HOVER.step[2],srnd(HOVER.step[0],HOVER.step[1])*d.size),x=worldX(c.pos.x+Math.cos(a)*r,30),z=worldZ(c.pos.z+Math.sin(a)*r,30),fh=groundAt(x,z);
    if(fh>=-3-d.size*0.6)continue;const ex=x-c.home.x,ez=z-c.home.z,e=Math.sqrt(ex*ex+ez*ez);if(e>R&&e>h0)continue; // wet, and within its home range (or no farther out than it is)
    let y=clamp(p.y,fh+REST.lift+d.size,-4-d.size*0.4);if(d.deepY!==undefined)y=Math.max(y,d.deepY);p.set(x,y,z);return;}}
// a step of rest: to its place at REST.go of its speed, then still (a buried one in the sand to REST.bury of its height: lieAt; c.sink under 1 says it is buried); a 'slow' one cruises on; a 'hover' keeps station (HOVER)
function restStep(c,dt){const d=c.def,m=d.rest,p=c.wander;if(c.coil>0){lkRest(c,dt);return;}
  if(m==='slow'){c.wanderT-=dt;if(c.wanderT<=0||c.pos.distanceTo(p)<3)setWander(c);seek(c,p,d.speed*(d.cruiseF||0.45)*REST.slow,dt,0.6);return;}
  if(m==='hover'){c.wanderT-=dt;if(c.wanderT<=0)hoverShift(c);const L=d.size,A=Math.max(HOVER.drift[1],HOVER.drift[0]*L),B=Math.max(HOVER.bob[1],HOVER.bob[0]*L),ph=c.t0,q=HOVER_P;
    q.set(p.x+A*Math.sin(TAU*t/HOVER.drift[2]+ph),p.y+B*Math.sin(TAU*t/HOVER.bob[2]+ph*2.3),p.z+A*Math.cos(TAU*t/HOVER.drift[3]+ph*1.7));c.sink=1;
    seek(c,q,Math.min(d.speed*HOVER.go,0.3+c.pos.distanceTo(q)*0.5),dt,1.2,d.speed*(d.cruiseF||0.45));return;} // v11.278: against the current at up to its cruise (HOVER)
  const dx=p.x-c.pos.x,dz=p.z-c.pos.z,far=Math.sqrt(dx*dx+dz*dz);
  if(far>REST.arrive){c.sink=1;const w=Math.min(d.speed*REST.go,0.4+far*0.5);c.wanderT=(c.vel.x*dx+c.vel.z*dz)/far<w*slowOf(c)*0.25?c.wanderT+dt:0;
    if(c.wanderT>LIE.stuck){c.wanderT=0;p.set(c.pos.x,groundAt(c.pos.x,c.pos.z)+lieAt(c),c.pos.z);if(d.dens&&c.den&&!inDen(c)){T2.copy(p);if(solidPush(T2,d.size*0.5+2,null,c.chunk,true))c.den.copy(p);else c.den=null;}} // v11.481: stopped on its way (to v11.480 one with a rock between it and its cover leant on the rock, off the ground, all its rest): it lies down where it is // v11.506: and if something stands beside it there, that is its den from now on, or it has none and finds another: it kept the one it could not get to, and lay short of it uncovered
    seek(c,p,w,dt,1.2);return;}
  if(m==='cover'){if(c.pos.y-p.y>LIE.hang&&c.vel.y>-LIE.down*0.2){c.wanderT+=dt;if(c.wanderT>LIE.stuck){c.den=null;restBegin(c);return;}}else c.wanderT=0;} // v11.511: held off the ground by the rocks it lies between, it goes and lies somewhere else
  c.sink=m==='bury'?REST.bury:1;const k=Math.min(1,2*dt);c.vel.x-=c.vel.x*k;c.vel.z-=c.vel.z*k;c.vel.y+=(Math.max(-LIE.down,(p.y-c.pos.y)*0.8)-c.vel.y)*k;}
// ---------- the lie (v11.481; the person, 31 Dec 2026: animals "laying face down in the dirt on the ground … a sleeping animation? Or a bug?") ----------
// A bug: a body's facing follows its velocity, and one that stops on the floor has only the last of its sinking left to follow — straight down — so every
// kind that rests there stood on its nose, 40–90° down and up to 2.7 m of it under the sand, for the whole of its rest (v11.228 to v11.480). A body at rest
// on the ground, or on its feet, lies (lies) instead: its heading kept, its belly along the slope — read over its own length and width, so a long body lies
// across a dip a short one follows — and eased onto it (layDown). The hoverers and the hangers are in the water, a carcass has its own way to lie (eating.js), and
// one that holds or is held is the hold's
const LIE={rate:2.5,cap:0.8, // the ease onto it (1/s), and the most it turns by (rad/s)
  rise:0.6, // m/s the height it keeps goes from the one it stands at to the one it lies at (lieAt), and back
  near:0.3, // m over its clearance within which a body is on the ground
  down:0.25, // m/s it settles at, at most: one that freezes as it settles still counts as still (test/senses.js)
  slow:0.3, // m/s over the ground under which one that swims is standing on it
  wide:0.35, // half the width its roll is read over, × size
  moved:0.01, // m it may be pushed along from where it was laid before its lie is asked for again
  ends:0.06, // m its nose and its tail are kept over the ground, in a hollow it lies across (lieOver); less for one whose whole lie is lower
  hang:0.5, // m over where it should lie, and sinking no more, at which something holds it up
  stuck:4}; // s it gets no nearer its resting place before it lies down where it is, or hangs before it looks for another
const _n=V3(),O3=V3();
// a body's lowest and highest built point, arms left out, in its own measure: read off its meshes the first time something asks. v11.511: to v11.499 it was the trunk's capsule, which is not the height of a flat body with plates over it
// (a scuttle's stood under its feet and short of its back)
function tallOf(b){if(b.tall)return b.tall;const arms=b.rigs||[];let lo=1e9,hi=-1e9;const walk=(o,y)=>{const g=o.geometry,p=g&&g.attributes&&g.attributes.position;if(p&&!arms.some(r=>r.mesh===o)){const a=p.array;for(let i=1;i<a.length;i+=3){const v=y+a[i];if(v<lo)lo=v;if(v>hi)hi=v;}}for(const c of o.children)walk(c,y+c.position.y);};walk(b.g,0);return b.tall=hi>lo?[lo,hi]:[0,0];}
// how high over the ground its middle lies (m): a buried one by its own height — what is built of it, feet to back (tallOf), REST.bury of it out of the sand — and any other
// with its belly on the ground (DEFS.lie, a share of its size) or, with none given, where it stands. Never over its clearance: that is where its feet are
function lieAt(c){const d=c.def,k=bodyClear(d);
  if(d.rest==='bury'&&c.b&&c.b.g){const h=tallOf(c.b);return Math.min(k,c.g.scale.x*(REST.bury*(h[1]-h[0])-h[1]));}
  return d.lie!==undefined?Math.min(k,d.lie*d.size):k;}
// where its middle comes to rest (y), lying along (hx, gf, hz) (v11.511): its lie over the ground under it, and over a hollow as much more as its nose and its tail ask for. Read where it will have
// stopped: restStep takes 2/s off its way. To v11.497 the height was its resting place's, and it is there 1.5 m off (REST.arrive): on a slope one lay as much as 1.5 m over the ground
function lieOver(c,hx,gf,hz){const F=c.b.F,s=c.g.scale.x,h=lieAt(c),x=c.pos.x+c.vel.x*0.5,z=c.pos.z+c.vel.z*0.5,y=floorAt(x,z,c.pos.y)+h;if(!F)return y;const n=s/Math.sqrt(1+gf*gf),m=Math.min(LIE.ends,h);let up=0;
  for(let i=0;i<2;i++){const a=(i===0?F.nose:F.tail)*n;up=Math.max(up,m+floorAt(x+hx*a,z+hz*a,y)-y-gf*a);}return y+up;}
// is c lying on the ground, or standing on it, this step (fh the floor its clearance keeps it at)
function lies(c,fh){const d=c.def;if(c.hold||c.held||c.paraT>0||c.stun>0||c.sub<0.5&&!d.legs)return false;
  if(c.state==='rest'){const m=d.rest;if(m==='hover'||m==='slow'||c.coil===1||c.coil===2)return false;const dx=c.wander.x-c.pos.x,dz=c.wander.z-c.pos.z;if(dx*dx+dz*dz<=REST.arrive*REST.arrive)return true;}
  if(d.role==='trap'||(d.role==='ambush'&&!d.upright&&!d.hang))return c.state==='sit'&&!c.face&&c.pos.y<fh+LIE.near;
  if(c.pos.y>fh+LIE.near)return false;if(c.soft||d.legs)return true;
  const v=c.vel,s=v.x*v.x+v.z*v.z<LIE.slow*LIE.slow;return s&&(d.role==='graze'||(c.grounded&&!c.face));}
// a step of it: the body turned onto the ground under it, its heading its own — or, walking, the way it goes; eating, its food's. Settled and still, nothing is read
function layDown(c,dt){const d=c.def,v=c.vel,v2=v.lengthSq(),p=c.pos;if(c.lay===2&&v2<0.0025&&!c.face&&c.dip===0&&(p.x-c.layX)*(p.x-c.layX)+(p.z-c.layZ)*(p.z-c.layZ)<LIE.moved*LIE.moved)return;const q=c.g.quaternion;c.lay=1; // v11.511: or pushed off where it was laid: a rock puts a body out of itself and gives it no speed (physics.js bodyPush)
  let hx=v.x,hz=v.z;const walk=hx*hx+hz*hz>LIE.slow*LIE.slow&&c.state!=='rest';
  if(!walk&&c.face){hx=c.face.x-c.pos.x;hz=c.face.z-c.pos.z;}
  if(!walk&&(!c.face||hx*hx+hz*hz<0.01)){T3.set(0,0,1).applyQuaternion(q);T4.set(0,1,0).applyQuaternion(q);hx=T4.y*T3.x-T3.y*T4.x;hz=T4.y*T3.z-T3.y*T4.z;} // the heading of a pitched body: right way up or on its nose
  const l=Math.sqrt(hx*hx+hz*hz);if(l<1e-4){hx=0;hz=1;}else{hx/=l;hz/=l;}
  let gf=0,gs=0;if(!walk||c.lod===0){const x=c.pos.x,z=c.pos.z,F=c.b.F,s=c.g.scale.x,a=Math.max(0.5,F?F.nose*s:d.size),e=Math.max(0.5,F?-F.tail*s:d.size),b=Math.max(0.4,d.size*LIE.wide); // the slope from its tail to its nose and across it; a walker's only where its legs are drawn
    const y=c.pos.y;gf=(floorAt(x+hx*a,z+hz*a,y)-floorAt(x-hx*e,z-hz*e,y))/(a+e);gs=(floorAt(x+hz*b,z-hx*b,y)-floorAt(x-hz*b,z+hx*b,y))/(2*b);}
  T3.set(hx,c.dip===0?gf:Math.tan(Math.atan(gf)-c.dip),hz);_n.set(-gf*hx-gs*hz,1,-gf*hz+gs*hx);_m.lookAt(T3,O3,_n);_q.setFromRotationMatrix(_m);
  if(walk){const r=(d.turn||2)*(c.turnK||1)*dt,st=c.turnedF===frameNo,s=d.top?clamp(Math.sqrt(v2)/d.top,TURN_MIN,1):1;turnTo(q,_q,r*(st?TURN_FACE:s),r*(st?TURN_CAP:s));return;}
  if(c.state==='rest'&&d.rest!=='bury'&&c.coil===0&&hyp2(c.wander.x-p.x,c.wander.z-p.z)<=REST.arrive)c.wander.y=lieOver(c,hx,gf,hz); // not of a long body folded in its hole (longback.js), which has its height from there: read as a straight one it was lifted off what it lay in, and came out with its joints bent past 60°; nor of one still on its way: the height is its own ground's, and its place may lie far under it
  const ang=2*Math.acos(Math.min(1,Math.abs(q.x*_q.x+q.y*_q.y+q.z*_q.z+q.w*_q.w))),fed=c.dip!==0;q.slerp(_q,Math.min(1-Math.exp(-(fed?12:LIE.rate)*dt),ang>0?(fed?1.6:LIE.cap)*dt/ang:1)); // v11.497: its head going down to feed is eased where it is asked for (grazing.js mealDip)
  if(ang<0.005&&v2<0.0025){c.lay=2;c.layX=p.x;c.layZ=p.z;}}
// ---------- the risk, and the approach (v11.228; BEHAVIOUR.md §3) ----------
// A hunter no longer takes whatever it eats once hungry. Each prey is weighed (riskOf): a body near its own mass can fight (a share for one with no bite),
// venom stings whatever clamps it, a hunter already bleeding is warier, and a body already failing — bleeding, soft, stunned, paralysed, young or held — is
// worth the try. It goes for prey only while its need (the hunger past its threshold) is at least RISK.k × the risk (dares), and among what it dares it
// takes the nearest by distance × (1 + risk). The player is weighed as any body is: to v11.227 findPrey took the player at 0.7 of its distance, which
// PLANET's rule forbids ("hunt the player because the player is prey-sized, not because it is the player"; the person, 24 Nov 2026: "remove the bias").
// The approach (the person, 24 Nov 2026, asked whether some predators should inspect before they commit so the player can see it coming: "yes
// absolutely"): prey that is watching the hunter — the player facing it, a school or a grazer whose threat it is — is not taken head on by a hunter that
// reads it (DEFS.insp). A slowblood circles it, the ring tightening; a ringmouth holds off at its standoff facing it, sliding round. It commits when the
// prey runs (the chase — bolting is what a chase is for), turns its back (the opening), weakens, or when the hunter's need passes RISK.reckless; it
// is driven off by prey that comes at it while watching it (standing up to it, RISK.deter), and at the end of its look it goes in only if its need is
// RISK.commit or more. A hingeshell never reads this way: no pursuit, and nothing to read between its strikes (PLANET)
const RISK={m:[0.08,1], // the prey's mass as a share of the hunter's at which the risk of the fight begins and is whole
  unarmed:0.6, // the share of that for a body with no bite (a grazer's bulk, a filter giant's)
  sting:0.3, // added for a body with venom (its spines sting what clamps it; a paralysing beak)
  hurt:2, // the hunter's own blood lost, over BLOOD.weak, multiplies the risk by 1 + this × it
  weak:0.7, // the share taken off for a failing body (bleeding, soft, stunned, paralysed); half of it for a young one or one held
  k:0.9,cap:0.95, // the need a risk of 1 asks for; no risk asks more than cap (a starving animal takes anything it eats)
  tiny:0.002, // a prey under this share of the hunter's mass is a mouthful: never looked at first
  reckless:0.85, // the need past which a hunter goes straight in
  insp:[4,10], // s it looks: the least, and more by how little it needs (4–14 s; v11.228's first [3, 7] was a quarter of the ridge's circle, read as a pass)
  commit:0.5, // the need at which it goes in at the end of its look; under it, it leaves
  face:0.5, // cos: the prey is watching it (its heading within 60° of the hunter)
  run:2.5, // m/s away from the hunter: the prey is running
  close:0.6, // m/s toward it, watching: the prey is standing up to it
  deter:3, // s of being stood up to, × (0.5 + need), that drive it off (a watch alone counts a quarter)
  back:0.7, // s of the prey's back turned: the opening
  cool:20, // s a hunter driven off leaves prey alone
  away:40, // m it swims off when driven off
  orbit:[2.4,1.3,2,1], // the circle's radius: × size + m, at the look's start and at its end (a hungrier hunter starts closer)
  stand:[1.8,1.15,2,1], // the standoff's, the same way
  pace:0.65, // the share of its speed it circles or slides at
  lead:0.5}; // rad: how far round the circle ahead of itself it steers
function weakOf(o){if(o===player)return player.soft||bleeding(player)?1:0;if(o.soft||o.bleed>1e-5||o.stun>0||o.paraT>0)return 1;return o.def.juv||o.held>0?0.5:0;}
function riskOf(c,o){const kr=kgOf(o)/Math.max(1,kgOf(c)),pl=o===player,od=pl?null:o.def;
  let r=smooth(RISK.m[0],RISK.m[1],kr)*(pl||od.dmg>0||!!od.prey?1:RISK.unarmed);
  if(pl?!!(player.clade&&player.clade.venom):!!od.venom)r+=RISK.sting;
  if(c.blood>0)r*=1+RISK.hurt*c.blood/BLOOD.weak;
  const w=weakOf(o);if(w>0)r*=1-RISK.weak*w;return Math.min(1,r);}
function dares(n,r){return n>=Math.min(RISK.cap,RISK.k*r);}
// is tg watching c: the player facing it; a school or a grazer whose threat it is
function watches(tg,c){if(tg===player){if(!player.g)return false;T3.set(0,0,1).applyQuaternion(player.g.quaternion);T4.copy(c.pos).sub(player.pos);const l=T4.length()||1;return T3.dot(T4)/l>=RISK.face;}
  return (tg.school?tg.school.threat:tg.threat)===c.pos;}
function inspects(c,tg,n){return !!c.def.insp&&n<RISK.reckless&&kgOf(tg)/Math.max(1,kgOf(c))>=RISK.tiny&&weakOf(tg)<1&&watches(tg,c);}
// a target taken: the look first when the prey watches a hunter that reads it, else the chase
function takeOn(c,tg,n){c.target=tg;c.bored=0;c.chaseT=0;c.sink=1;POP.chases++; /* v11.229: the hunts begun (test/live.js), as POP.kills the ones that ended in a meal */if(inspects(c,tg,n)){c.state='inspect';c.inspT=RISK.insp[0]+RISK.insp[1]*(1-n);c.deter=0;}else c.state='chase';if(c.def.pack)packCall(c,tg);}
// ---------- the pack, the ink (v11.230; BEHAVIOUR §4, the ringmouths' pass; PLANET: the ringmouths "fast, clever … packs"; the jetters ink) ----------
// To v11.229 the arrows were placed in fives and hunted alone. Now when one takes on prey its idle packmates within PACK.r join it on the same prey
// (packCall: wandering or resting ones not too fed), and in the chase each comes in from its own side (flankPt: half the pack swings left of the line
// to the prey, half right, by up to PACK.flank m, straight in from PACK.close m) — a school pressed from two sides has nowhere to turn. An arrow inks
// (inkEscape, once in INK.cool s) when a hunter chasing it closes within INK.near m, or when it is taken hold of and lives (a jaw's first bite takes a
// small one outright): its cloud hides it from every eye for INK.hide s (sightOf), its chaser loses it with a chance of INK.slip (the holder its grip)
// and leaves it alone for INK.lose s, and the arrow jets off from it. The soft-arm player's ink is the same act (player.js)
const PACK={r:30,flank:9,close:6,join:0.2}; // m the packmates join within; m the flank's widest; m within which it closes straight; the hunger a mate joins past
const INK={cool:25,hide:6,slip:0.6,lose:4,run:4,near:5}; // s between clouds; s it hides the inker; the chance the chaser or holder loses it in it; s it then leaves it; s the inker flees; m a chaser closes within before the cloud
function packCall(c,tg){for(const o of creatures){if(o===c||!o.alive||o.kind!==c.kind||o.soft||o.hold||o.held>0||o.paraT>0||o.stun>0||(o.state!=='wander'&&o.state!=='rest')||o.hunger<PACK.join||o.pos.distanceTo(c.pos)>PACK.r)continue;
  o.target=tg;o.state='chase';o.bored=0;o.chaseT=0;o.sink=1;o.cool=0;o.hunt=0;POP.chases++;}}
function flankPt(c,p,dist){T3.copy(p).sub(c.pos);T3.y=0;const l=T3.length();if(l<1e-3)return;const h=c.t0>50?1:-1,o=Math.min(PACK.flank,(dist-PACK.close)*0.5);p.x+=-T3.z/l*h*o;p.z+=T3.x/l*h*o;}
function inkEscape(c,by){c.inkT=INK.cool;spawnInk(c.pos);if(by){c.dread=by;if(by!==player&&SIMR()<INK.slip)dropTarget(by,INK.lose);}
  for(let i=holds.length-1;i>=0;i--){const h=holds[i];if(h.b!==c)continue;const a=h.a;c.dread=a;if(SIMR()<INK.slip){releaseHold(h);if(a!==player)dropTarget(a,INK.lose);}}
  if(!(c.held>0)){if(c.hold)releaseHold(c.hold);c.target=null;c.grab=null;c.state='flee';c.fleeT=INK.run;}}
function driveOff(c,tp){dropTarget(c,RISK.cool);T2.copy(c.pos).sub(tp);T2.y=0;const l=T2.length()||1;c.wander.set(c.pos.x+T2.x*RISK.away/l,c.pos.y,c.pos.z+T2.z*RISK.away/l);c.wanderT=srnd(8,12);}
// a step of the look: the prey's answer read, then the circle or the standoff
function inspectStep(c,dt){const d=c.def,tg=c.target,tp=tg===player?player.pos:tg.pos,tv=tg===player?player.vel:tg.vel;
  T1.copy(tp).sub(c.pos);const dist=T1.length()||1,away=tv.dot(T1)/dist; // its speed away from the hunter
  c.inspT-=dt;if(watches(tg,c))c.deter+=dt*(away<-RISK.close?1:0.25);else c.deter=Math.min(c.deter,0)-dt;
  const n=needOf(c,huntAt(c));
  if(away>RISK.run||c.deter<-RISK.back||n>=RISK.reckless||weakOf(tg)>=1||(c.inspT<=0&&n>=RISK.commit)){c.state='chase';c.chaseT=0;c.face=null;return;} // it runs, turns its back, weakens, or the hunter will wait no longer: the chase
  if(c.deter>RISK.deter*(0.5+n)||c.inspT<=0){driveOff(c,tp);return;}
  const hand=c.t0>50?1:-1,k=clamp(c.inspT/(RISK.insp[0]+RISK.insp[1]),0,1);
  if(d.insp==='circle'){const O=RISK.orbit,R=lerp(d.size*O[1]+O[3],d.size*O[0]+O[2],k),a=Math.atan2(c.pos.z-tp.z,c.pos.x-tp.x)+hand*RISK.lead; // round it, the ring closing as the look runs on
    T2.set(tp.x+Math.cos(a)*R,tp.y-d.size*0.15,tp.z+Math.sin(a)*R);const fh=groundAt(T2.x,T2.z)+bodyClear(d)+1;if(T2.y<fh)T2.y=fh;c.face=null;seekTurn(c,T2,d.speed*RISK.pace,dt,1.6);}
  else{const S=RISK.stand,R=Math.max(lerp(d.size*S[1]+S[3],d.size*S[0]+S[2],k),noseD(c)+1);T2.copy(c.pos).sub(tp);T2.y*=0.5;T2.normalize();T3.crossVectors(T2,UP).multiplyScalar(hand*0.35);T2.add(T3).normalize().multiplyScalar(R).add(tp); // held off, sliding round, facing it
    c.face=tp;seek(c,T2,Math.min(d.speed*RISK.pace,0.3+dist*0.4),dt,1.5);}}

// ---------- the senses (v11.229; BEHAVIOUR.md §4, pass 1; creatures_defs.js EYE_K, LAT_CLADE) ----------
// To v11.228 an animal knew of another within a sphere, the same in every direction, at noon and at midnight, at 10 m and at 500. Now it notices one
// (notices) by its eyes or its lateral line, and smells blood and carrion down the current. Sight (sightOf, 0..1 of the reach asked): the light at the
// body seen (CK.lg0, the step's surface light, falling tenfold every LIGHT_P.dec m: world.js lightPhys) through the eye's two numbers (DEFS.eye) —
// above the eye, the body is a silhouette against the light from above, as if the water were SENSE.sil decades brighter × the sine of its height over
// it (the light looking up is one to two orders above the level: world.js DLIGHT); a still body is seen at SENSE.still of the reach and SENSE.big more a
// metre of its size (every clade's eyes see motion first: the ringmouths' ring, the hingeshells' stalks, a fish's too — but a big body's form shows
// still), a moving one at all of it from SENSE.move m/s; a body that matches its
// ground (c.crypt, its morph's favour at its place at its spawn: VARIETY's selection by the hunters is now what it was for) or is buried takes
// SENSE.crypt of that off, and one in the weed (coverOf: the stalks' envelope, the canopy station's, where the kelp stands to the surface)
// SENSE.cover. The lateral line (hearOf, a reach in m): DEFS.lat × the hearer's size for a body moving at SENSE.lat[1] or more, nothing under
// SENSE.lat[0] — the dark does not touch it and a still body is silent (DIRECTION: "a lateral line makes a still hunter invisible and a moving one
// loud"). The player is a body like any other to both; what it does is what decides: holding still in the weed at night is hiding.
const SENSE={sil:1.5, // decades of light a body straight over the eye is seen against (× the sine of its height over it)
  still:0.35,move:1.5, // the share of the reach a body at rest is seen at; m/s at which a moving one is seen at all of it
  big:0.08, // what a still body's size adds to that, a metre of its half-length: motion gives the small away, a big one's form shows (an 18 m ridge still is seen whole)
  crypt:0.6, // the share of the reach a body that wholly matches its ground takes off (c.crypt 1, or buried)
  cType:0.25,cMorph:0.5, // c.crypt: the countershaded type's, and what a morph adds by its favour at its place (placeOf's term, 0..1)
  cover:0.5, // the share of the reach the weed's cover takes off, at its whole envelope
  lat:[0.2,1.5], // m/s: the lateral line feels nothing under the first and its whole reach over the second
  latSize:[0.4,1.6]}; // the lateral line's reach × the felt body's size over the hearer's, its square root, within these: a bigger wake carries further
// the weed's cover at a body (0..1): the stalks' envelope where it is (STATION.canopy, the stipe's own), read once a second a body (c.cov, c.covT; the
// player's in PL_COV) — the kelp stands from the floor to the surface, so inside its envelope the whole column is in it
const PL_COV={v:0,t:-1};
function weedAt(x,z){const ch=chunkAt(x,z);if(!ch)return 0;const h=ch.h(x,z),f=ch.f(x,z);return envW(STATION.canopy.env,h,0,f)*reefWood(h,f,x,z);} // v11.447: and no stalks stand where a reef does well
function coverOf(o){if(o===player){if(t-PL_COV.t>1){PL_COV.t=t;PL_COV.v=weedAt(player.pos.x,player.pos.z);}return PL_COV.v;}
  if(!(t-o.covT<=1)){o.covT=t;o.cov=o.den&&inDen(o)?1:weedAt(o.pos.x,o.pos.z);}return o.cov;} // v11.232: in its den, covered (DEN)
// v11.511: the trap in its sand and the hook flat to its rock are as hard to make out as any buried thing, until they strike. To v11.499 fish saw a trap that had not moved from five metres and kept off it, half a
// metre further than it looked for them: of sixteen darters sent to and fro over one for a minute none was ever struck at
function inPlace(o){return o.state==='sit'&&(o.def.role==='trap'||o.perch!==null);}
function sightOf(d,vy,o,dist){const E=d.eye;if(!E)return 0;if(o!==player&&o.inkT>INK.cool-INK.hide)return 0; /* v11.230: in its own ink cloud (INK) */const ty=o.pos.y;let lg=CK.lg0+Math.min(0,ty-TIDE)/LIGHT_P.dec;const el=(ty-vy)/(dist||1);if(el>0)lg+=SENSE.sil*el;
  let k=smooth(E[0],E[1],lg);if(k<=0)return 0;k*=lerp(Math.min(1,SENSE.still+SENSE.big*(o===player?(player.clade?player.clade.size:1.8):o.def.size)),1,smooth(0,SENSE.move,o.vel.length()));
  k*=1-SENSE.crypt*(o===player?0:o.sink<1||inPlace(o)?1:o.crypt);k*=1-SENSE.cover*coverOf(o);return k;}
function hearOf(d,o){const k=d.lat;if(!k)return 0;const v=o.vel.length();if(v<=SENSE.lat[0])return 0;const os=o===player?(player.clade?player.clade.size:1.8):o.def.size;
  return k*d.size*smooth(SENSE.lat[0],SENSE.lat[1],v)*clamp(Math.sqrt(os/d.size),SENSE.latSize[0],SENSE.latSize[1]);}
// does an animal of def d at height vy notice o, dist away, within a reach R its eyes are asked for: seen, or felt
function notices(d,vy,o,dist,R){return dist<hearOf(d,o)||dist<R*sightOf(d,vy,o,dist);}
// Scent down the current (COMBAT §10.6: "downcurrent is the true direction of a scent"; DIRECTION: "scent runs downstream"): blood (combat.js findBleeding)
// and carrion (findCarcass) are read from SCENT.down × their reach by a nose downstream of them, SCENT.up × upstream, as the current runs to SCENT.v m/s;
// in still water as before. scentFrom reads the current at the nose once (chunks.js currentAt), plumeK weighs a source by where it lies along it
const SCENT={down:1.6,up:0.2,v:0.25};
const SC_CUR=V3();let SC_W=0;
function scentFrom(c){if(c!==player&&c.carried&&c.cur)SC_CUR.copy(c.cur);else currentAt(c.pos.x,c.pos.z,c.pos.y,SC_CUR);SC_W=SC_CUR.length();} // v11.230: a swimmer's own current (c.cur, read twice a second while it is carried) rather than a fresh read — the plume's reads were a third of findCarcass's and most of findBleeding's time
function plumeK(c,s,dist){if(SC_W<1e-4)return 1;const al=((c.pos.x-s.x)*SC_CUR.x+(c.pos.y-s.y)*SC_CUR.y+(c.pos.z-s.z)*SC_CUR.z)/((dist||1)*SC_W);return lerp(1,al>0?lerp(1,SCENT.down,al):lerp(1,SCENT.up,-al),smooth(0,SCENT.v,SC_W));}
// a cryptic grazer at a threat (DEFS.freeze): still beyond FREEZE.bolt + its size, bolting within it; a hingeshell clamps its valves (st.soft, the anim's)
const FREEZE={bolt:3};

// ---------- behaviours ----------
// Burst and coast (PLANET, hingeshells: paddles in a metachronal wave; nothing they do is a steady swim): a hunter or wanderer
// with d.burst {on, off} runs its speed and accel on a duty cycle — full for `on` seconds, then a coast for `off` where it only
// holds a third of the speed with little steering. The anim sees the speed pulse, so the flaps beat and rest with it.
function burstK(c,dt){const b=c.def.burst;if(!b||c.def.hinge&&c.state==='chase'&&c.chaseT>HINGE.press)return 1;c.burstT-=dt;if(c.burstT<=-b.off)c.burstT=b.on;return c.burstT>0?1:0.3;}
// Reach against contact (v11.31.1, analysis_review 2). `reach` in DEFS is centre-to-centre, and the comment there has always said it
// must exceed the contact distance of the two bodies — but it did not: measured off the hit capsules, 44 of the 52 predator/prey
// pairs had a reach shorter than the distance the two shapes force (basker 4.6 against 8.1 of body to the player, abyssal 10
// against 14, arrow 0.9 against 1.3 of a darter). resolveBodies keeps the capsules apart, so near the player every hunt was a
// shove that never became a bite; off screen, where nothing pushes bodies apart, the same bite landed at once. The numbers in DEFS
// stay what they are — an animal's own reach, what it can bite past its nose — and the test asks for the larger of that and what
// the two bodies actually measure. Measured once per body from the same capsules physics.js uses; a juvenile is built smaller, so
// it is cached on the creature, not the kind.
const BITE_M=0.3; // m past the two bodies' contact: the margin the jaws close over
function bodyExt(o){
  if(o.hitN!==undefined)return o;
  const hit=(o.b&&o.b.hit)||[],s=(o.b&&o.b.g?o.b.g.scale.x:1)||1;let n=0,b=0;
  let l=0;for(const h of hit)for(const p of [h.a,h.b]){const d=(len3(p[0],p[1],p[2])+h.r)*s;if(d>l)l=d;if(h.k0>=0)continue;const f=(p[2]+h.r)*s;if(f>n)n=f;if(d>b)b=d;} // hitL: how far any of it can be from its middle, its links too (physics.js worldShapes); the other two are of what the bodies push with
  const sz=(o.def?o.def.size:1)*0.6;o.hitN=n||sz;o.hitB=b||sz;o.hitL=l||sz;return o;
}
// the centre-to-centre distance at which c's bite lands on tg: its own reach, never less than where the two bodies touch
function reachOf(c,tg){return Math.max(c.def.reach||0,bodyExt(c).hitN+bodyExt(tg).hitB+BITE_M);}
// the arms reaching for prey: as wide as it was (reach × k plus the prey's half-length), floored by the same contact; a pair of catchers by as much sooner as it comes on faster (v11.506, arms.js CATCH.ahead)
function armReach(c,tg,k){return Math.max((c.def.reach||0)*k,reachOf(c,tg))+(tg.def?tg.def.size:1)*0.5+(armPair(armsOf(c))?Math.min(CATCH.ahead[1],closing(c,tg)*CATCH.ahead[0]):0);}
// how fast the two come together, m/s
function closing(c,tg){const q=tg===player?player:tg,x=q.pos.x-c.pos.x,y=q.pos.y-c.pos.y,z=q.pos.z-c.pos.z,l=len3(x,y,z)||1;return Math.max(0,((c.vel.x-q.vel.x)*x+(c.vel.y-q.vel.y)*y+(c.vel.z-q.vel.z)*z)/l);}
// One place to let go of what a creature wants (v11.31.1, analysis_review 5): the ink, the stun, the player's death, a lost chase and
// a kill each cleared a different subset and left c.grab pointing at the old target, so a rigged hunter's arms went on reaching for
// the player out of wander. Everything that ends a pursuit goes through here.
function dropTarget(c,cool){
  c.target=null;c.grab=null;c.bored=0;c.tellT=0;c.strikeT=0;c.face=null;c.chaseT=0;c.commitT=0;c.coastT=0;c.pivotT=0;c.sink=1;c.missN=0; // missN (v11.232): a hunt's misses (HINGE)
  if(c.hold)releaseHold(c.hold);
  if(cool!==undefined)c.cool=cool;
  if(c.state!=='feed'&&c.state!=='sit'){c.state=c.def.role==='ambush'?'return':'wander';if(c.state==='wander')setWander(c);}
}
// The bite that lands (v11.31: combat.js): forage dies at the touch; anything that can fight is taken hold of, and the hold bites
function landBite(c,tg,hit){if(!tg)return;if(c.def.ram&&c.def.role==='hunter'&&edgeOf(c)!=='ram')blow(tg,c);combatBite(c,tg,hit);} // v11.230: the great's ram opens its bite (the blow stuns, then the beak; a ram-edged hunter's blow is its whole strike, combatBite) // the guard is here and not at the four call sites: dropTarget can null a target mid-strike (v11.33)
// Hunger (v11.26): a hunter's clock runs from fed (0) to starving (1) over its kind's cycle (ecology.js) and it hunts only past
// ECO.hungry — a fed ridge cruises past the player; a kill sets it back by the prey's mass over its meal; at 1 it starves, and
// past a cycle and a fifth of that it dies (a carcass). The feed state: it stays at a carcass it made and eats
const ECO_CHASE=9; // seconds a hunter keeps after prey that is not the player
// Casting for prey (v11.31.2, analysis_review 13): the nearest animal a hunter eats sits 40-48 m off on the shelf against a detect of
// 9-17, so a wandering hunter only ever met prey by accident — a tenth of them sat at hunger 1.00 with a school two cells away and
// starved 0 all session. The eyes are the ring's (PLANET: 360 degrees, motion); past them a hunter has the water itself — scent and the
// pressure a shoal makes — so past ECO.hungry the scan already running goes out to HUNT_SEEK times detect and, when what it finds is too
// far to chase, steers the wander at it instead of at a random point. The same one findPrey call: the wider radius costs nothing. The cast
// runs at HUNT_CAST of the animal's speed and not at its cruise: a stern chase at the cruise (0.45-0.5 of speed) never closed on a school
// drifting at its own — the first build of this cast held 44 m for a minute and a half — and a hunt is worth the energy. It casts only at
// prey within HUNT_HOME of its own home, so a hunter stays the resident of its patch, the shelf's predators do not all drain toward
// whatever school the player is swimming in, and the chase that follows is inside the leash that drops one (1.9 of home, below): a cast
// that ended outside it was dropped in the same frame it began.
const HUNT_SEEK=4,HUNT_HOME=1.5,HUNT_CAST=0.8;
function hungerTick(c,dt){const K=eaterK(c);c.hunger=Math.min(1,c.hunger+dt*(c===player?1:c.therm)/(K.cycle*DAY_S)); /* v11.231: a cold slowblood's clock runs slow (THERM) */if(c.hunger>=1){c.starveT+=dt;if(c.starveT>K.cycle*DAY_S*STARVE_T){if(c===player)die('starved');else{POP.starved+=1;kill(c,null);}return true;}}return false;} // the player too (v11.73): the same clock, the same end
const STARVE_T=1.2; // cycles past hunger 1 before the body dies of it (the 1.2 of v11.26, named)
// The pivot (v11.184, COMBAT.md §11 pass 1; the person, 19 Nov 2026: the pivot at low speed for everything, the pass only for prey moving fast). A swimmer
// turns at its rate, so a prey within about a turning radius of it and beside it sits at the centre of its circle: the chase lapped it for ever (headless, a
// finback holding still 6 m beside: the ortho 6.7 laps in 40 s and no strike, the sickle 4.9), and the jaws' run-up, decided afresh every frame, swam out and in
// and never got the prey in front (the ridge, every ~7 s). A fish at a prey beside it stops and turns. Here a hunter with a slow prey off its nose, within
// PIVOT.k turning radii (its cruise over its turn rate) past its mouth, brakes to a crawl (PIVOT.crawl of its speed) at a station a mouth's distance and
// PIVOT.stand m off the prey — on its own side, so a prey alongside its trunk is backed off from — and its head comes round at PIVOT.rate × its turn rate
// (updateCreatures); with the prey ahead the chase goes on and commits as before. A prey faster than PIVOT.fast of the hunter's speed leaves the circle by
// itself and is chased; past PIVOT.max s of turning (a prey circling it) it swims out on its heading for PIVOT.out s, the pass, and comes again
const PIVOT={k:1.5,fast:0.5,crawl:0.2,stand:2,rate:3,max:4,out:1.2};
// A point has to be brought to bear (v11.500, weapons.js wpnBears): with one it goes on turning until the line is right and there is room in front of it for the rush, and backs off for that room
function pivots(c,tg,tpos,dist,dt){const d=c.def,W=d.strike?wpnWired(c):null,pt=!!W&&W.side>0;
  if(c.pivotT<0){c.pivotT=Math.min(0,c.pivotT+dt);c.face=null;T3.set(0,0,1).applyQuaternion(c.g.quaternion);T2.copy(c.pos).addScaledVector(T3,20);seekTurn(c,T2,d.speed,dt,2.2);return true;} // the pass: out on its heading
  const tv=tg===player?player.vel:tg.vel,R=d.speed/((d.turnYaw||d.turn||2)*(c.turnK||1)); /* v11.264: the circle it would swim round the prey is a yaw */
  if(tv.length()>PIVOT.fast*d.speed||dist>PIVOT.k*R+noseD(c)+(pt&&c.pivotT>0?PIVOT.stand:0)||(pt?wpnBears(c,W,tg,c.pivotT>0):mouthAhead(c,tpos,STRIKE.face))){if(c.pivotT>0)c.face=null;c.pivotT=0;return false;}
  c.pivotT=(c.pivotT||0)+dt;if(c.pivotT>PIVOT.max){c.pivotT=-PIVOT.out;c.face=null;return true;}
  c.face=pt?c.strikeP:tpos;const sd=noseD(c)+PIVOT.stand;T2.copy(c.pos).sub(tpos);const l=T2.length()||1;T2.multiplyScalar(sd/l).add(tpos);seek(c,T2,d.speed*PIVOT.crawl,dt,3);return true;}
// the commit (v11.92; v11.184): the lunge locked on the point aimed, its least gap to the skin reset; a lunge from a hover (the pivot) starts where the nose points
function commit(c,tg){const d=c.def;c.commitT=STRIKE.dur;c.gapMin=1e9;c.chaseT=0;c.pivotT=0;aimAt(c,tg,c.lungeP||(c.lungeP=V3()),true);c.st.strike=1;
  const v=c.vel.length();if(v<d.speed*0.5){T3.set(0,0,1).applyQuaternion(c.g.quaternion);c.vel.copy(T3).multiplyScalar(v);}}
// is it in front of the mouth, not under the head or beside it (v11.511)
function atFront(c,p){const g=gripOf(c);if(!g)return true;const m=localToWorld(c,g.at,T4),f=T3.set(0,0,1).applyQuaternion(c.g.quaternion);return (p.x-m.x)*f.x+(p.y-m.y)*f.y+(p.z-m.z)*f.z>0;}
function updateHunter(c,dt){
  const d=c.def;
  if(hungerTick(c,dt))return;
  if(c.inkT>0)c.inkT=Math.max(0,c.inkT-dt);else if(d.ink&&c.held>0)inkEscape(c); // v11.230: an arrow taken hold of inks (INK) // the stun is every role's now, before the roles (updateCreatures, v11.66)
  if(c.state==='feed'){const f=c.feedAt;c.feedT-=dt;if(!f||f.gone||f.flesh<=0||c.feedT<=0||c.hunger<=0){c.state='wander';c.feedAt=null;c.face=null;c.cool=d.cool||4;setWander(c);return;}
    dine(c,f,dt,reachOf(c,f)*0.9,d.speed*0.35);return;} // v11.487: its mouth on the body (eating.js dine)
  if(c.state==='flee'){c.grab=null;c.fleeT-=dt;if(c.fleeT<=0){c.state='wander';c.dread=null;}if(c.goal&&c.dread&&c.dread.band){if(c.pos.distanceTo(c.goal)>1.5)seek(c,c.goal,d.speed,dt,2.4);else c.vel.multiplyScalar(1-Math.min(1,3*dt));return;} /* v11.493: to cover, and still in it, from an ortho (orthos.js spearScare) */seekAway(c,c.dread&&c.dread!==player?c.dread.pos:player.pos,d.speed,dt);return;} // v11.228: away from what hurt it (c.dread, combat.js), not from the player whatever did
  c.scanT-=dt;c.cool-=dt;
  if(c.state==='inspect'){const tg=c.target,tp=tg===player?player.pos:tg?tg.pos:c.pos; // the look (v11.228, RISK): lost as a chase is, else inspectStep
    if(!tg||(tg!==player&&!tg.alive)||(tg===player&&(playerGone()||player.inkT>0))||c.pos.distanceTo(tp)>d.detect*1.6||c.pos.distanceTo(c.home)>(d.home||30)*1.9)dropTarget(c,d.cool||4);else inspectStep(c,dt);return;}
  if(c.state==='chase'){
    const tg=c.target;const tpos=tg===player?player.pos:tg.pos;const dist=c.pos.distanceTo(tpos);
    if(tg&&tg!==player&&tg.def.ink&&tg.alive&&tg.inkT<=0&&dist<INK.near&&!tg.paraT&&!(tg.stun>0)){inkEscape(tg,c);if(c.state!=='chase')return;} // v11.230: it closes on an arrow, and the arrow inks (INK)
    const ashore=tg&&tg.grounded&&tg.sub<0.5&&!d.legs; // prey on the strand is out of reach: the sea ends here
    // the chase (v11.26): a burst — the hunter runs at chaseK times its speed for the first seconds and tires to a cruise — and it gives up a
    // pursuit that has run ECO_CHASE seconds without a bite (a real pursuit is short; prey with a flee speed at its hunter's cruise outran
    // every hunter for good before this, and no hunt in the game ever ended in a meal). The clock stops while it has hold of the prey (v11.31)
    if(!c.hold){c.chaseT=(c.chaseT||0)+dt;chaseStam(c,dt);if(d.hinge&&(c.chaseT<=dt*1.5||!(dist>c.gapMin-HINGE.gain))){c.gapMin=dist;c.chaseT=Math.min(c.chaseT,dt);}}const chaseK=(1+(CHASE[cladeOf(c)]||0))*stamK(c); // v11.231 (CHASE): the sprint while its stamina lasts, the player's chase too — to v11.230 1 after the player, 1 + 0.6 × smooth(6, 2, chaseT) after the rest
    const lost=!tg||(tg!==player&&!tg.alive)||ashore||dist>(bleeding(tg)?Math.max(d.detect*1.6,SMELL_R*1.2):d.detect*1.6)||(tg===player&&(playerGone()||(player.inkT>0&&dist>3.5)))||c.bored>2||c.pos.distanceTo(c.home)>(d.home||30)*1.9||(tg!==player&&c.chaseT>ECO_CHASE)||(!c.hold&&stamOf(c)<=CHASE.give&&dist>reachOf(c,tg)*2)||(!!d.bask&&c.therm<BASK.go*BASK.quit)||(!!d.hinge&&!c.hold&&(c.chaseT>HINGE.chase||c.missN>=HINGE.misses))||c.coil>2&&lkTied(c,tg); // v11.231: spent (CHASE.give), or a basker cooled (BASK); v11.232: a hingeshell's strike not begun, or missed (HINGE)
    if(lost){dropTarget(c,d.cool||4);}
    else if(c.hold){c.vel.multiplyScalar(1-1.5*dt);c.biteT-=dt;c.grab=c.b.rigs?tg:null;c.commitT=0;c.coastT=0;c.strikeT=0;c.tellT=0;} // holding (v11.92, COMBAT.md §10.4): the pair drifts as one and the holder does not seek into a body it already has (that was the orbit); the bites, the shake, the roll and the claws' pull are the hold's (combat.js updateHolds, holderWork, v11.93)
    else if(d.strike){
      // the strike (PLANET, hingeshells; the platebacks' bite): in range, the tell first — it slows, cocks and turns to the prey —
      // then a burst at the prey with the strike pose on, the bite landing once if it gets within reach; then the cooldown
      const S=d.strike,W=wpnWired(c);c.biteT-=dt; // W (v11.500, weapons.js): its weapon as it is drawn — it strikes with that, and what is below for the rest is not asked
      if(W&&c.strikeT>0){c.st.strike=1;if(W.ph!==3||c.strikeT>dt)c.strikeT-=dt;c.face=c.strikeP;if(W.style==='plates'&&!c.bit){if(c.strikeT>S.dur*0.4+WPN.rush)wpnAim(c,W,tg,S.speed,c.strikeP);if(headOn(c,tpos)&&mouthGap(c,tg)<c.vel.length()*STRIKE.home*1.5)c.face=tpos;} /* v11.511: a small mouth and nothing else to strike with (the relict's): it is kept on the prey for the first of the rush, as a point is, and turned onto it as it comes, as a lunge's */seekTurn(c,c.strikeP,S.speed,dt,4,STRIKE.steer);if(c.strikeT<=0){c.face=null;if(!c.bit)missed(c,tg);else c.biteT=d.biteCD||1.5;}} // the rush runs until the claws have shut (weaponsStep): on the prey (c.bit) or on water
      else if(c.strikeT>0){c.strikeT-=dt;c.st.strike=1;c.face=c.strikeP;seekTurn(c,c.strikeP,S.speed,dt,4,STRIKE.steer);if(!c.bit&&landsOn(c,tg)){c.bit=true;c.face=null;landBite(c,tg);}if(c.strikeT<=0){c.face=null;if(!c.bit)missed(c,tg);else c.biteT=d.biteCD||1.5;c.grab=null;}} // the strike is the commit (v11.92): a burst at the point aimed, the steering low (updateCreatures, STRIKE.steer), the bite on contact (landsOn); none by its end is a miss
      else if(c.tellT>0){c.tellT-=dt;c.st.tell=Math.min(1,c.st.tell+dt/S.tell*1.5);c.vel.multiplyScalar(1-3*dt);c.face=W&&W.side>0?wpnLine(c,W,tg,S.speed,dt):tpos;if(c.tellT<=0){c.strikeT=S.dur+(W?WPN.rush:0);c.bit=false;c.face=null;if(W){wpnAim(c,W,tg,S.speed,c.strikeP||(c.strikeP=V3()));const v=c.vel.length();if(v<d.speed*0.5){T3.set(0,0,1).applyQuaternion(c.g.quaternion);c.vel.copy(T3).multiplyScalar(v);} /* as a lunge does (commit): from a hover it starts where the nose points, not backwards */}else aimAt(c,tg,c.strikeP||(c.strikeP=V3()));}}
      else if(pivots(c,tg,tpos,dist,dt))c.grab=null; // a slow prey beside it: it stops and turns (v11.184, PIVOT)
      else{const k=burstK(c,dt)*chaseK*jetPace(c,dt),near=dist<reachOf(c,tg)*(S.range||1.6)&&(!W||wpnRuns(c,W,tg,S)&&wpnRoom(c,W,tg,S)),pt=W&&W.side>0&&near?wpnAim(c,W,tg,S.speed,c.strikeP||(c.strikeP=V3()),S.tell):null;if(!pt)aimAt(c,tg,T2);seekTurn(c,pt||T2,d.speed*k,dt,2.2*k);c.grab=null; // pt: a point is brought to bear before it is cocked
        if(near&&W&&W.head&&!atFront(c,tpos))c.pivotT=-PIVOT.out; /* v11.511: behind its mouth, where no rush brings that to it: out on its heading, and round */
        else if(near&&c.biteT<=0&&ahead(c,pt||tpos,pt?WPN.line:STRIKE.face)){c.tellT=S.tell;c.st.tell=0;c.chaseT=0;if(W)wpnBegin(c,S.tell);}}
      if(c.strikeT>0)c.grab=(c.b.rigs&&dist<armReach(c,tg,1.3))?tg:null;
    }
    else{
      c.biteT-=dt;const k=burstK(c,dt)*chaseK*jetPace(c,dt);
      c.grab=(c.b.rigs&&dist<armReach(c,tg,1.3))?tg:null; // the arms reach for prey in range and close on it (physics.js)
      // the strike (v11.92, COMBAT.md §10.3): the chase aims where the prey will be (aimAt); in strike range (strikeRange) it commits — the heading locked on
      // that point, a burst at the sprint with the steering low (updateCreatures, STRIKE.steer), the mouth open (the tell) — and the bite is the contact
      // (landsOn: a jaw's mouth on a capsule, arms and claws at their reach). None by the lunge's end is a miss: it coasts past on its momentum (STRIKE.coast)
      // and comes round on its own turning radius. The escape is geometry: turn across it late
      // v11.184 (COMBAT.md §11): the lunge runs until the mouth has passed the prey (gone past it along its path, its gap to the skin STRIKE.pass past the least, after
      // STRIKE.min s) or STRIKE.dur — a prey fleeing ahead is lunged at to the end;
      // in its last STRIKE.home s the head turns onto the prey, no further than STRIKE.homeCone off the path; a slow prey beside it is the pivot's; a jaw commits on its mouth's gap
      if(c.commitT>0){c.commitT-=dt;c.st.strike=1;const gap=mouthGap(c,tg);if(gap<c.gapMin)c.gapMin=gap;c.face=gap<c.vel.length()*STRIKE.home&&headOn(c,tpos)?tpos:c.lungeP;seekTurn(c,c.lungeP,d.top*(d.sprint||1.3),dt,4,STRIKE.steer); // the body faces the point it lunges at (the head dips to a prey under it; the centre rides the floor's clearance)
        if(landsOn(c,tg)){c.commitT=0;c.face=null;landBite(c,tg);}else if(c.commitT<=0||(STRIKE.dur-c.commitT>STRIKE.min&&gap>c.gapMin+STRIKE.pass&&mouthPast(c,tpos))){c.commitT=0;c.face=null;missed(c,tg);c.coastT=STRIKE.coast;}}
      else if(c.coastT>0)c.coastT-=dt;
      else if(!(c.band&&c.band.mode==='hunt')&&pivots(c,tg,tpos,dist,dt)){} // v11.493: an ortho of a pack goes on past and round, it does not stop beside its prey (orthos.js)
      else{aimAt(c,tg,T2);if(!(c.band&&c.band.mode==='hunt'))approachPt(c,T2,T2);if(d.pack&&dist>PACK.close)flankPt(c,T2,dist);seekTurn(c,T2,d.speed*k,dt,2.2*k);const jaw=gripOf(c)&&gripOf(c).kind==='jaw';if(c.biteT<=0&&dist<strikeRange(c,tg)&&mouthAhead(c,tpos,STRIKE.face)&&(!jaw||mouthGap(c,tg)<strikeReach(c)))commit(c,tg);} // the pursuit's clock restarts at a strike (ECO_CHASE counts the run-up, not a hunter at its prey) // v11.230: a packmate from its side (flankPt)
    }
  }else{
    if(d.bask&&c.state!=='bask'&&c.therm<BASK.go){c.state='bask';c.hunt=0;c.face=null;if(c.scav){c.scav=null;}} // v11.231: cooled, back to the vents (BASK)
    if(c.state==='bask'){baskStep(c,dt);return;}
    // v11.228 (the clock, RISK): it hunts past huntAt (higher out of its hours), weighs what it finds (findPrey), and takes it on (takeOn: the look or the
    // chase); out of its hours it rests (DEFS.rest), taking only an easy meal that comes to it; hunger gets it up
    if(c.scanT<=0){c.scanT=0.4;c.hunt=0;c.awake=awakeC(c);const thr=huntAt(c),rest=c.state==='rest';
      if(c.cool<=0&&c.hunger>thr){const tb=findBleeding(c,SMELL_R);if(tb){c.state='chase';c.target=tb;c.bored=0;c.chaseT=0;c.sink=1;POP.chases++;}else{const tg=findPrey(c,d.detect*HUNT_SEEK,thr); // the blood first (combat.js, v11.56): a bleeding body it eats within SMELL_R is the chase, past its eyes
        if(tg){const tp=tg===player?player.pos:tg.pos,dd=c.pos.distanceTo(tp);
          if(dd<d.detect)takeOn(c,tg,needOf(c,thr)); // seen: the look or the chase
          else if(tp.distanceTo(c.home)<(d.home||30)*HUNT_HOME){if(rest){c.state='wander';c.sink=1;}c.wander.copy(tp);c.wanderT=srnd(4,8);c.hunt=1;}}}} // sensed: swim that way and look again
      else if(rest&&c.cool<=0&&c.hunger>ECO.hungry){const tg=findPrey(c,d.detect*REST.see,ECO.hungry);if(tg&&(c.coil<3||c.coil>3&&lkReaches(c,tg)))takeOn(c,tg,c.coil<3?needOf(c,ECO.hungry):1);} // at rest: what comes to it // v11.507: and out of its hole, when it is back in it, what passes its door, with no looking first
      if(c.state==='rest'){if(c.awake>REST.off||c.hunger>thr)restEnd(c);}
      else if(c.state==='wander'&&!c.hunt&&d.rest&&c.awake<REST.on&&c.hunger<=thr)restBegin(c);}
    if(c.state==='rest')restStep(c,dt);
    else if(c.hunt){const k=burstK(c,dt);seek(c,c.wander,d.speed*HUNT_CAST*k,dt,1.2*k);}
    else{const was=!!c.scav;if(!(d.scav&&c.hunger>ECO.hungry&&scavenge(c,dt))){if(was||c.scav){c.scav=null;c.face=null;}wander(c,dt);}} // v11.228: a hunter with a nose for carrion (the crusher's scav, dead to now: scavenge was the grazers' and the watcher's alone) eats at a carcass between hunts
  }
}
// Sit and strike (the trap, the stone): buried or lying on its floor, it never moves. Prey within `radius` starts the tell — the
// eyestalks rise, it swivels to face the prey — then the strike: the arms unfold or the jaw drops, and anything within reach
// takes the bite. Then it settles for `cool` seconds. A sitting one is as heavy as a rock for contact (updateCreatures).
// It waits for what will come within its claws (v11.511): the nearest that the prey, going as it goes now, will be to it while it can stay cocked. It began on anything within `detect`, and with a reach of two metres
// where it had three it shut on water nine times in ten, and lay there for three seconds after with its back out of the sand
function comesIn(c,tg,T){const p=tg===player?player.pos:tg.pos,v=tg===player?player.vel:tg.vel,x=p.x-c.pos.x,y=p.y-c.pos.y,z=p.z-c.pos.z,vv=v.x*v.x+v.y*v.y+v.z*v.z,k=vv>1e-4?clamp(-(x*v.x+y*v.y+z*v.z)/vv,0,T):0;return len3(x+v.x*k,y+v.y*k,z+v.z*k)<reachOf(c,tg)+(c.def.spring||0)*LEAP.hope;}
// v11.511: a trap with folded claws is smaller than it was and comes up out of the sand at what it is after (`spring`: no further than that from its place, and no nearer than its claws want), then goes back down into the same
// hole. A stargazer's and a mantis shrimp's way. vel is the whole of it: the step moves it and the ground stops it
const LEAP={v:5,near:0.7,back:0.8,hope:0.5}; // hope: it tries for what would pass within its reach and that much of its leap
function springAt(c,tg){const p=tg===player?player.pos:tg.pos,x=p.x-c.pos.x,y=p.y-c.pos.y,z=p.z-c.pos.z,D=len3(x,y,z)||1,g=D-reachOf(c,tg)*LEAP.near;if(g>0&&c.pos.distanceTo(c.home)<c.def.spring)c.vel.set(x,Math.max(y,0),z).multiplyScalar(LEAP.v*Math.min(1,g*4)/D);}
function sinkBack(c){const D=c.pos.distanceTo(c.home);if(D>0.02)c.vel.copy(c.home).sub(c.pos).multiplyScalar(Math.min(LEAP.back,D*6)/D);}
function updateTrap(c,dt){
  const d=c.def,S=d.strike,W=wpnWired(c);if(!(d.spring&&c.strikeT>0&&W&&W.ph===3))c.vel.set(0,0,0); /* on its way as they shut, as they were timed by (meetsNow) */if(d.spring&&c.cool>0&&!(c.tellT>0||c.strikeT>0))sinkBack(c);c.cool-=dt;
  if(W&&c.strikeT>0){c.st.strike=1;const tg=c.target;if(W.ph!==3||c.strikeT>dt)c.strikeT-=dt;if(tg&&W.ph<3){c.face=tg===player?player.pos:tg.pos;if(d.spring)springAt(c,tg);}if(c.bit||c.strikeT<=0){if(!c.bit&&tg)missed(c,tg);c.strikeT=0;c.cool=d.cool||2;c.face=null;if(!c.hold)c.target=null;c.state='sit';}return;} // v11.500 (weapons.js): cocked until what it is after is in the way of its claws, and then they shut
  if(c.strikeT>0){c.strikeT-=dt;c.st.strike=1;const tg=c.target;if(tg&&!c.bit){const tpos=tg===player?player.pos:tg.pos;if((tg===player||tg.alive)&&landsOn(c,tg)){c.bit=true;landBite(c,tg);}}if(c.strikeT<=0){if(!c.bit&&tg)missed(c,tg);c.cool=d.cool||2;c.face=null;if(!c.hold)c.target=null;c.state='sit';}return;} // v11.31: the target stays while it is held
  if(c.tellT>0){c.tellT-=dt;c.st.tell=Math.min(1,c.st.tell+dt/S.tell*1.5);const tg=c.target;if(tg)c.face=tg===player?player.pos:tg.pos;if(c.tellT<=0){c.strikeT=W?S.dur+WPN.fold.wait:S.dur;c.bit=false;}return;}
  c.scanT-=dt;if(hungerTick(c,dt))return;if(c.scanT<=0){c.scanT=0.25;c.awake=awakeC(c);const thr=ECO.hungry*0.4+0.5*REST.k*(1-c.awake);if(c.cool<=0&&c.hunger>thr){const tg=findPrey(c,undefined,thr);if(tg&&comesIn(c,tg,S.tell+S.dur+(W?WPN.fold.wait:0))){c.target=tg;c.tellT=S.tell;c.st.tell=0;c.state='strike';if(d.spring)c.home.copy(c.pos);if(W)wpnBegin(c,S.tell);POP.chases++;}}} // a trap strikes at most things (a reflex), but not on a full stomach; v11.228: readier in its hours (half a hunter's rise out of them), and at what it dares
}
// The watcher (PLANET: a curious omnivore that never attacks and never flees far): wanders the floor; within `detect` of the
// player it walks up to a standoff of `stand` and holds there facing the player, following if they move, backing off if they
// come closer than half the standoff, and drifting back to its wander when they leave.
function updateWatcher(c,dt){
  const d=c.def,dp=playerGone()?1e9:c.pos.distanceTo(player.pos),stand=d.stand||6;
  c.scanT-=dt;if(c.scanT<=0){c.scanT=0.5;c.awake=awakeC(c);if(c.state==='rest'){if(c.awake>REST.off||(dp<d.detect*REST.see&&mode==='play'))restEnd(c);}else if(c.state!=='curious'&&d.rest&&c.awake<REST.on)restBegin(c);} // v11.228: in a crevice out of its hours, woken by the player close
  if(c.state==='rest'){restStep(c,dt);return;}
  if(c.state!=='curious'){if(dp<d.detect&&mode==='play'&&notices(d,c.pos.y,player,dp,d.detect)){c.state='curious';}else{c.face=null;if(!scavenge(c,dt))wander(c,dt);return;}} // v11.229: when it notices the player
  if(dp>d.detect*1.4||playerGone()){c.state='wander';c.face=null;setWander(c);return;}
  T1.copy(c.pos).sub(player.pos);T1.y=0;const L=T1.length()||1;T1.multiplyScalar((dp<stand*0.55?stand*1.5:stand)/L).add(player.pos);
  T1.y=groundAt(T1.x,T1.z)+d.size*0.35+0.4;
  const far=c.pos.distanceTo(T1);if(far>1.5)seek(c,T1,Math.min(d.speed,far*0.8),dt,1.6);else c.vel.multiplyScalar(1-3*dt);
  c.face=far<4?player.pos:null;
}
// A boid (the flicker, the darter): steers toward the school's target, aligns with and gathers to the members near it, keeps
// apart from the close ones, and flees the player and anything that eats its kind. Only its own school's members count, so a
// ribbon of seven costs forty-two distances. v4's fixed offsets from a school centre read as a block; this is the ribbon.
function updateBoid(c,dt){
  const s=c.school,d=c.def,R=d.size*14,R2=R*R,Rs=d.size*4.5;let ax=0,ay=0,az=0,cx=0,cy=0,cz=0,sx=0,sy=0,sz=0,n=0;
  if(d.filter>0){if(hungerTick(c,dt))return;c.sw=s.sw||null;filterIntake(c,dt);} // v11.85: the sifter's stomach, fed through the swarm its school has moved into (updateSchools)
  for(const o of s.members){if(o===c||!o.alive)continue;const dx=o.pos.x-c.pos.x,dy=o.pos.y-c.pos.y,dz=o.pos.z-c.pos.z,d2=dx*dx+dy*dy+dz*dz;if(d2>R2)continue;n++;ax+=o.vel.x;ay+=o.vel.y;az+=o.vel.z;cx+=dx;cy+=dy;cz+=dz;
    if(d2<Rs*Rs){const dd=Math.sqrt(d2)||0.01,f=(Rs-dd)/(dd*Rs);sx-=dx*f;sy-=dy*f;sz-=dz*f;}}
  T3.copy(s.target).sub(c.pos);const L=T3.length()||0.01;T3.multiplyScalar(Math.min(1,L/6)/L);
  if(n){const iv=0.5/(n*d.speed),ic=0.3/(n*R);T3.x+=ax*iv+cx*ic+sx*1.0;T3.y+=ay*iv+cy*ic+sy*1.0;T3.z+=az*iv+cz*ic+sz*1.0;}
  T3.x+=0.35*Math.sin(t*1.1+c.t0);T3.y+=0.15*Math.sin(t*0.9+c.t0*1.7);T3.z+=0.35*Math.cos(t*1.3+c.t0*0.6); // its own wander, so the ribbon frays and re-forms
  let fl=0;if(!playerGone()){const dd=c.pos.distanceTo(player.pos);if(dd<6){T2.copy(c.pos).sub(player.pos).normalize().multiplyScalar(2);T3.add(T2);fl=1;}}
  if(s.by){if(spearFlash(c,s.by))fl=1;} // v11.493: out of a spear's line to both sides, and closed behind it
  else if(s.threat){const dd=c.pos.distanceTo(s.threat);if(dd<8){T2.copy(c.pos).sub(s.threat).normalize().multiplyScalar(2);T3.add(T2);fl=1;}} // the school scans for hunters; a member only reads the answer
  T3.y*=0.5;const M=T3.length()||0.01,sp=fl?d.flee:d.speed*Math.min(1,0.35+M)*(s.rest?REST.school:1);T3.multiplyScalar(sp/M);curComp(c,T3,sp);
  c.vel.lerp(T3,1-Math.exp(-(fl?SCHOOL.start:3.5)*dt)); // v11.505: frightened, it is at speed in an eighth of a second (a fish's fast start, a bend and a kick; 30 cm ones do it in less), where it took the third of one it swims about with
}
// The schools: a wandering target near home (fleeing threats), and the school's position as its members' mean.
function updateSchools(dt){schoolMerge(dt);cgBuild(); // the scans' grid for the step (CG): the schools read it first
  for(const s of schools){
    let n=0;T1.set(0,0,0);for(const c of s.members)if(c.alive){n++;T1.add(c.pos);}if(n)s.pos.copy(T1.multiplyScalar(1/n));
    s.t-=dt;if(t-snackT<EATEN.fryT)snackFor(s); // v11.487: a meal near it (eating.js)
    if(s.t<=0||s.pos.distanceTo(s.target)<3){if(s.sw&&s.sw.alive){const R=swarmR(s.sw);s.t=srnd(3,6);s.target.set(s.sw.pos.x+(SIMR()-0.5)*R,s.sw.pos.y+(SIMR()-0.5)*R*0.4,s.sw.pos.z+(SIMR()-0.5)*R);} // v11.85: a hungry school of filter feeders moves through the swarm it found
      else{s.t=srnd(5,12);const W=s.rest?12:30,p=s.home.clone().add(V3(srnd(-W,W),0,srnd(-W,W)));const fh=groundAt(p.x,p.z),mid=s.members.length&&s.members[0].def.mid;p.y=fh<OXY.top?clamp(s.home.y+srnd(-30,30),-400,-20):mid?clamp(s.home.y+srnd(-12,12),fh+8,-8):s.rest?clamp(fh+srnd(0.8,2.5),fh+0.8,-3):clamp(fh+srnd(1.5,8),fh+1.5,-3);s.target.copy(p);}} // mid (v11.66): a swarm of the water column keeps its own depth; s.rest (v11.228): a school out of its hours settles close over the floor, near home
    // threats: the player, and any hunter of the members' kind, scanned four times a second (every member reading every creature
    // was a thousand by a thousand a frame)
    s.scanT=(s.scanT||0)-dt;if(s.scanT<=0){s.scanT=0.25;let th=null,td=14;const kind=s.members.length?s.members[0].kind:'';
      if(kind){s.awake=awakeOf(s.members[0].def);const was=s.rest;s.rest=was?s.awake<REST.off:s.awake<REST.on;if(s.rest!==was)s.t=0;} // v11.228: the school's hours (BEHAVE), with the hunters' hysteresis; a change of shift takes a new target at once
      const md=s.members.length?s.members[0].def:null; // v11.229: the school's eyes and lines are its members' (notices): a threat it notices, not one that is there
      if(md&&!playerGone()){const d=s.pos.distanceTo(player.pos);if(d<td&&notices(md,s.pos.y,player,d,14)){th=player.pos;td=d;}}
      if(md)for(const c of cgNear(s.pos.x,s.pos.z,td)||creatures){if(!c.alive||!c.def.prey||c.def.prey.indexOf(kind)<0)continue;const d=s.pos.distanceTo(c.pos);if(d<td&&notices(md,s.pos.y,c,d,14)){th=c.pos;td=d;}}
      s.by=md&&BANDS.length?spearBy(s,md):null;if(s.by&&!th)th=s.by.pos; // v11.493 (orthos.js): an ortho made out further off, whose line its fish open before (updateBoid)
      s.threat=th;
      if(kind&&DEFS[kind].filter>0){let hn=0,hs=0;for(const m of s.members)if(m.alive){hn++;hs+=m.hunger;}if(!hn||hs/hn<=(s.sw?FILTER.full:ECO.hungry))s.sw=null;else if(!s.sw||!s.sw.alive||s.sw.pos.distanceTo(s.pos)>seeOf(DEFS[kind])*1.5)s.sw=swarmNear(s.pos,seeOf(DEFS[kind]));if(s.sw&&s.sw.alive&&s.pos.distanceTo(s.sw.pos)<swarmR(s.sw))s.home.copy(s.sw.pos);}} // v11.85: the school's swarm — sought when its members are hungry on the mean, kept until they are fed; a school feeding in a swarm makes it home, so the ribbons follow the layer's day
    const th=s.threat;
    if(th){T2.copy(s.pos).sub(th);T2.y*=0.2;T2.normalize().multiplyScalar(12);s.target.copy(s.pos).add(T2);const fh=groundAt(s.target.x,s.target.z);s.target.y=clamp(s.target.y,fh+1.5,-3);s.t=Math.min(s.t,2);}
  }
}
function updateGrazer(c,dt){
  const d=c.def;
  if(d.calm){if(!browse(c,dt))wander(c,dt);return;} // the tread: nothing hunts it, so nothing moves it
  // threats, scanned three times a second (a hundred grazers reading a thousand creatures a frame was the frame's biggest cost)
  c.scanT-=dt;if(c.scanT<=0){c.scanT=0.3;let threat=null,by=null;const k=c.therm; // v11.231: a cold slowblood notices late (THERM)
    if(!playerGone()){const dp=c.pos.distanceTo(player.pos);if(dp<8*k&&notices(d,c.pos.y,player,dp,8*k)){threat=player.pos;by=player;}} // v11.229: what it notices (the senses), not what is there
    if(!threat)for(const o of cgNear(c.pos.x,c.pos.z,18*k)||creatures){if(!o.alive||!o.def.prey)continue;const big=o.def.size>=6;if(!big&&!preyOn(o.def,c))continue;const R=(big?18:7)*k,dd=c.pos.distanceTo(o.pos);if(dd<R&&notices(d,c.pos.y,o,dd,R)){threat=o.pos;by=o;break;}}
    if(d.herd){c.fleeT=Math.max(0,c.fleeT-0.3);if(by){c.fleeT=HERD.hold;c.dread=by;}else if(c.fleeT>0&&c.dread&&(c.dread===player?!playerGone():c.dread.alive))threat=c.dread===player?player.pos:c.dread.pos;else c.dread=null;if(threat)herdCall(c);} // v11.231: the herd's alarm (HERD): its own fright, or a neighbour's
    c.threat=threat;c.awake=awakeC(c);const hold=!!threat&&!!d.freeze&&c.pos.distanceTo(threat)>FREEZE.bolt+d.size; // a cryptic one stays put (buried, clamped, still) at a threat not yet close
    if(c.state==='rest'){if((threat&&!hold)||c.awake>REST.off)restEnd(c);}else if(!threat&&c.alarm<=0&&d.rest&&c.awake<REST.on)restBegin(c);} // v11.228: out of its hours it rests (DEFS.rest: the herd lies down, the rasp clamps to its rock, the plough and the scuttle go under); a threat gets it up
  const threat=c.threat;
  if(threat){const still=!!d.freeze&&c.pos.distanceTo(threat)>FREEZE.bolt+d.size;c.alarm=2.5;c.scav=null;c.st.soft=still?1:undefined; // v11.229 (FREEZE): the cryptic hold still — a hingeshell's valves clamped (the anim's st.soft) — and bolt only when it is close
    if(!still&&d.dens&&toDen(c,threat)){if(inDen(c)){c.st.soft=1;const k=Math.min(1,6*dt);c.vel.x-=c.vel.x*k;c.vel.z-=c.vel.z*k;}else seek(c,c.den,d.flee,dt,2);} // v11.232: for its den, and clamped in it (DEN)
    else if(!still)seekAway(c,threat,d.flee,dt);else if(c.state==='rest')restStep(c,dt);else{const k=Math.min(1,6*dt);c.vel.x-=c.vel.x*k;c.vel.z-=c.vel.z*k;c.vel.y-=c.vel.y*k;}}
  else if(c.alarm>0){c.alarm-=dt;c.vel.multiplyScalar(1-0.8*dt);if(c.alarm<=0)c.st.soft=undefined;}
  else if(c.state==='rest'){const eats=scavenge(c,dt,d.scav*REST.see);if(!eats)restStep(c,dt);if(d.tuck)c.st.soft=!eats&&c.vel.lengthSq()<0.01?1:undefined;} /* tuck (v11.511): asleep, it is drawn in as it is at a threat */ // a resting scavenger takes what comes close, as a resting hunter does (REST.see of its range), and goes back to its rest
  else if(!scavenge(c,dt)&&!browse(c,dt))wander(c,dt); // v11.497 (grazing.js): near the player it feeds where you can see it
}
// A scavenger (def.scav: the distance it smells a carcass from — the picker 90, the watcher 50, the crusher 40, the scuttle 30, the
// rasp 12) walks to the nearest carcass in range and eats at it until it is gone; true while it is at that
function scavenge(c,dt,R){const d=c.def;if(!d.scav)return false; // R (v11.228): how far it smells, d.scav unless less (a resting one's REST.see of it)
  c.scavT-=dt;if(c.scavT<=0){c.scavT=0.6;if(c.scav&&c.scav.brood&&broodGuarded(c.scav.brood))c.scav=null;if(!c.scav||c.scav.gone||c.scav.flesh<=0)c.scav=findCarcass(c,R===undefined?d.scav:R);} // a clutch whose parent has come back over it is left (v11.74)
  const f=c.scav;if(!f)return false;const dist=c.pos.distanceTo(f.pos),at=(d.size*0.9+f.def.size*0.7)*(c.face!==null&&(c.face===f.pos||c.face===c.chewP)?1.25:1); // eating, it keeps its place
  dine(c,f,dt,at,d.speed*0.7);return true;} // v11.481: a bottom feeder eats with its feet on the ground (LIE) — to v11.480 it stopped where it came in reach, up to a metre over it
// (v11.230: updateCoil, the 'coil' role — the great's ram at the player and nothing else — struck: the great is a hunter, its ram its bite's opening blow)
// the ambushers (the lurker, the hook) lunge at their prey (v11.26: a prey list, not only the player), when hungry. v11.230 (BEHAVIOUR §4, the
// ringmouths' pass): the lurker gives up a post that does not pay — hungry in its hours, LURK.give s at it with nothing taken — and crawls to another
// among the rock within REST.r (coverSpot), the giving-up time of Earth's sit-and-wait hunters (the marginal value theorem); the hook keeps its place up
// in the structure
const LURK={give:90}; // s at a post, hungry in its hours, with nothing taken, before it moves
function updateLurker(c,dt){
  const d=c.def;if(hungerTick(c,dt))return;
  if(c.state==='sit'){c.vel.set(0,0,0);if(d.hang&&c.perch===null)c.home.y=Math.max(floorAt(c.home.x,c.home.z,c.home.y)+bodyClear(d),c.home.y-HOOK.fall*dt);if(c.pos.distanceTo(c.home)>0.01)c.pos.lerp(c.home,1-Math.exp(-3*dt));c.cool-=dt;c.scanT-=dt;if(c.scanT<=0){c.scanT=0.25;c.awake=awakeC(c);const thr=huntAt(c); /* v11.481: it settles onto its post (to v11.480 it was put there, up to 0.8 m in a step) */if(c.cool<=0&&c.hunger>thr){const tg=findPrey(c,d.radius*lerp(REST.see,1,c.awake),thr);if(tg){c.state='lunge';c.target=tg;c.lungeT=1.3;c.waitT=0;POP.chases++;}}
      if(d.hang&&c.perch===null&&c.state==='sit'&&c.pos.y-c.home.y>0.5&&c.home.y<floorAt(c.home.x,c.home.z,c.home.y)+bodyClear(d)+0.05){const a=SIMR()*TAU;c.home.x+=Math.cos(a)*1.2;c.home.z+=Math.sin(a)*1.2;} // what it came down on stands between it and the floor: off it, one side or another
      if(c.state==='sit'){if(d.hang&&c.perch===null||c.hunger>thr&&c.awake>=REST.on){c.waitT+=0.25;if(c.waitT>(d.hang?c.perch===null?0:HOOK.give:LURK.give)&&c.chunk){const g=c.goal||(c.goal=V3()),to=d.hang?hangSpot(c,g):coverSpot(c,g);if(to){c.home.copy(g);c.state='return';}if(to||!d.hang)c.waitT=0;else c.waitT-=3;}}else c.waitT=0;}}} /* v11.NNN: a hook asks about one place every three seconds, till one has a face */ // v11.232: the hook climbs to another post in the structure (HOOK) // v11.228: out of its hours it waits hungrier and strikes only what comes close; v11.230 (LURK): a post where nothing passes is given up
  else if(c.state==='lunge'){const tg=c.target,tp=tg===player?player.pos:tg?tg.pos:c.home,dist=c.pos.distanceTo(tp);c.lungeT-=dt;c.biteT-=dt;c.grab=c.b.rigs&&tg&&dist<armReach(c,tg,1.6)?tg:null;if(d.hang||d.strikeOnLunge)c.st.strike=1;if(d.hang)c.st.tell=c.hold||(tg&&dist<d.reach)?1:0; /* v11.511: its hooks are thrown wide as it falls, and shut on what comes within its reach (plated.js platedGrip) */ // strikeOnLunge (v11.66): the hood's claws open on the way up
    if(c.hold)c.vel.multiplyScalar(1-1.5*dt); // holding: the pair drifts (v11.92)
    else{if(d.hang&&tg){aimAt(c,tg,T2);T3.set(0,0,1).applyQuaternion(c.g.quaternion);T2.addScaledVector(T3,-noseD(c));seek(c,T2,Math.min(d.lunge,3+c.pos.distanceTo(T2)*6),dt,6);c.face=tp;} /* v11.500: the hook brings its mouth to it, two metres before its middle; to v11.493 its middle, and it bit what was beside it */else seek(c,tp,d.lunge,dt,6);if(tg&&c.biteT<=0&&landsOn(c,tg)){c.biteT=1;landBite(c,tg);if(!c.hold&&tg!==player&&!tg.alive)c.state='feed';}} // the lunge is the commit: the bite on contact (v11.92)
    if(c.state==='lunge'&&((c.lungeT<=0&&!c.hold)||!tg||(tg!==player&&!tg.alive)||(tg===player&&playerGone()))){if(!c.hold&&c.lungeT<=0&&tg&&!c.bit)missed(c,tg);c.state='return';}if(d.hang&&(c.hold||c.state!=='lunge'))c.face=null;}
  else if(c.state==='feed'){const f=c.feedAt;c.feedT-=dt;if(!f||f.gone||f.flesh<=0||c.feedT<=0){c.state='return';c.feedAt=null;c.face=null;return;}dine(c,f,dt,reachOf(c,f)*0.8,3);}
  else{c.grab=null;if(!c.hold)c.target=null;if(d.hang)hookWay(c,dt);else seek(c,c.home,4,dt,2);if(c.pos.distanceTo(c.home)<0.8){c.state='sit';c.cool=3;c.waitT=0;}} // v11.31: what it has hold of comes home with it; v11.232: the hook climbs (HOOK.climb)
  if(c.state==='flee'){c.state='return';c.dread=null;}
}
// ---------- the plumb (v11.223; CLADES, The radiation) ----------
// A straightshell with no ballast in its chambers: the gas holds it shell-up, so it hangs nose-down at its station — beside a wall, in still water
// (placing.js stationPoint) — at the depth of the swarm's daily layer over its floor (swarmDepth: deep by day, near the surface by night, as what it
// eats follows the layer), climbed and sunk by buoyancy at HANG.rise m/s, never under its arms' reach of the floor (clear) or its shell's floor (deepY),
// never closer to the surface than its shell is long (HANG.above × size) and HANG.surf more. It strikes only at what passes under it (DEFS.below;
// findPrey's reachable): it tips toward the prey at its own slow turn and drops, the ring closing on the way down (the cone pose) and blooming on the
// catch — what rises above it is let go, a shell held up by its gas cannot turn over — then rises back to its station shell-first. Hanging, its face is a point HANG.face m under it and HANG.tip of that out from the wall, so it
// leans off the rock and its eyes look into the open water; c.wander holds the point (a plumb never wanders).
const HANG={rise:1.2,back:2,above:0.82,surf:3,tip:0.08,face:10,scan:0.25,
  gap:0.7, // v11.223.1 (the person: "it doesn't float or suspend itself off the ground really"): its arms' tips this × size over the floor at the least, so it hangs and never stands
  bob:[0.6,7], // m, s: the slow rise and fall of a body held by its own gas — never quite at rest
  sway:[0.11,23,31], // the tilt's reach (of the face's 10 m, so ~6°) and its two periods (s): a pendulum's wander, which turns it slowly as it goes
  drift:[2.2,47,61], // m, s, s: the wander of its station round where it was placed — still water, not a fixed post
  head:1, // v11.245: the share of its jet it makes good over the ground at the least, against the current (hangGo: it jets harder into one — the tide runs 0.3–0.8 m/s at the walls, and at half its jet a roam into it crawled at 0.3 m/s)
  pull:0.15,hold:0.45}; // 1/s and m/s: how hard it keeps its station against a push or the current (it is carried by the water, v11.223.1); a push moves it and it drifts back
function plumbY(d,floor,c){let lo=floor+(d.clear||0)+d.size*HANG.gap;if(d.deepY!==undefined)lo=Math.max(lo,d.deepY);const top=-(d.size*HANG.above+HANG.surf);
  if(d.canopy)return Math.min(lo+lerp(d.canopy[0],d.canopy[1],c?(c.t0%1):0.5),top); // the quill (v11.227): among the stalks, at its own height in the canopy's band over the floor — no layer to follow in the lit weed
  const day=swarmDepth(floor,1,0,0.5),night=top-PLUMB.surf*(c?(c.t0*3.71)%1:0.5),k=c?trimOf(c):1,y=lerp(day,night,(1-CK.dayK)*k); // v11.230 (PLUMB.trim): an old giant keeps to its day depth. v11.230.1: by night up past the layer to just under the surface (PLUMB.surf), each at its own depth there
  return Math.min(Math.max(y,lo),top);} // v11.229: the step's sky (CK), not the drawing's
// The trim (v11.230; CLADES, The hanger: "pump bore ∝ L², gas ∝ L³ … past a few tens of metres it can no longer follow the swarm … a giant stays at one
// depth"): the share of the layer's climb a plumb follows by its size factor (c.k, its age's: VARIETY), 1 to PLUMB.trim[0], none from PLUMB.trim[1] —
// the young and the typical rise every night, the oldest few (30 m and more) hang at their day depth; and its buoyant rate is HANG.rise over its size
function trimOf(c){return 1-smooth(PLUMB.trim[0],PLUMB.trim[1],c.k||1);}
// a stand's phase (v11.230): the quills of a stand (placed within 3 m of their station's point, placing.js placeKind) sway and drift as one — their phase
// the stand's square of STAND m, not each animal's own t0 (shrimpfish move together); a plumb's its own
const STAND=6;
function phaseOf(c){if(!c.def.canopy)return c.t0;const o=c.post||c.home;return ((Math.imul(Math.floor(o.x/STAND),73856093)^Math.imul(Math.floor(o.z/STAND),19349663))>>>0)%997/9.97;} // v11.230.1: the stand's post (one, shared), so a stand that roams keeps its phase
// the face point under it; snap: turn the body there at once (at its placing)
function plumbPose(c,snap){const w=c.wallD,k=HANG.face*HANG.tip,S=HANG.sway,a=HANG.face*S[0]*(c.waitT>0&&c.def.canopy?0.2:1),p=phaseOf(c);c.wander.set(c.pos.x-(w?w.x*k:0)+a*Math.sin(TAU*t/S[1]+p),c.pos.y-HANG.face,c.pos.z-(w?w.z*k:k)+a*Math.cos(TAU*t/S[2]+p));c.face=c.wander; // leaning off the wall, swaying (v11.223.1)
  if(snap){_m.lookAt(c.wander,c.pos,UP);c.g.quaternion.setFromRotationMatrix(_m);c.g.position.copy(c.pos);}}
// ---------- the plumb's night, the quill's stand (v11.230; BEHAVIOUR §4, the ringmouths' pass) ----------
// The person (24 Nov 2026), the overhaul's first ask: "Have creatures like the new hovering plumb actually move, have a schedule, do things." The
// nautilus is the reference (Earth: it rests deep on the reef's slope by day, climbs the wall at night to forage — mostly by smell, for carrion — and
// sinks back at dawn). A plumb now: hangs at its wall station and ambushes there (as v11.223), climbing with the layer at dusk; hungry at night, after
// PLUMB.wait s of nothing passing under it, it leaves the wall to forage ('forage': a slow jet at PLUMB.jet m/s to points within PLUMB.range of its
// station, at the layer's depth there, leaning into its way, dropping on what passes under it as at its post); it smells carrion down the current from
// DEFS.scav m (findCarcass, the plume) and goes up the scent to it, over a fall on the floor or a carcass, to eat ('feed'; its arms reach down
// PLUMB.reach past its clearance) — never under its shell's floor (deepY); at the dawn it goes home to its wall ('return'). The old
// giants (trimOf) hang at their day depth and forage there. A quill keeps to its stand: they sway and drift as one (phaseOf), and when something big
// or the player comes near (QUILL.alarm, noticed) the stand slips down into the stalks, under its band (its arms' reach and gap over the floor), and holds
// still for QUILL.hide s, hunting nothing.
// v11.230.1 (the person, 24 Nov 2026: "seeing them go up is less clear than I thought, they would be easier to tell if they roamed at like -10 to -20
// feet below the surface … without movement laterally the verticality change doesn't read right"): every plumb leaves its station at dusk, hungry or
// not (after its own wait, plumbWait), and roams the night with its shell's top 3–6 m under the surface (plumbY, PLUMB.surf), climbing by its gas
// as it jets across (hangGo) — a slant out from the wall; hungry, it drops on what passes under and smells carrion as before; after a strike or a
// meal it roams on, and it goes home at the dawn. By day the hangers roam too (ROAM)
const PLUMB={wait:15, // s it waits at its post, hungry at night, before it forages
  range:90, // m from its station it forages within
  leg:[18,36], // s between the points it makes for
  jet:0.8, // m/s: the slow jet (a nautilus cruises at 0.2–0.5; the plumb is four times its length)
  surf:3, // v11.230.1: m of the band its shell's top keeps to by night, from HANG.surf under the surface down (3–6 m: the person, 24 Nov 2026, "-10 to -20 feet")
  trim:[1.2,1.45], // its size factor (c.k) from which it follows less of the layer, and at which none (trimOf)
  sniff:2, // s between its scent's reads
  reach:3}; // m its arms reach down past its clearance over a carcass on the floor
const QUILL={alarm:8,big:12,hide:20,stand:4}; // m it notices the player within, m a hunter of 4 m or more; s it stays down in the stalks after; m within which its standmates take fright with it
// The day's roam (v11.230.1; the person, 24 Nov 2026, on v11.230: the plumbs "would benefit from some roaming or even just a small radius with a small
// wander chance"; the quills "should roam like any other animal in the game … This goes for the plumbs as well"). By day, sitting, a hanger moves its
// station now and then — a chance a scan, every s on average — step m off, never past leash m from its post (where it was placed: a wall's foot, a
// stand's point), in still water (STATION.lee; a quill of the weed among the stalks), jetting there at jet m/s and leaning into its way. A stand goes
// together: one moves, its mates on the same post come with it, each keeping its place in the stand. By night the plumb roams farther (PLUMB)
// v11.245 (the person, 26 Nov 2026: the plumbs "barely moving … almost stationary", and "go ahead with those numbers"): the hang's roam every 45 s, not
// 90, at 0.6 m/s, not 0.35 — which was under the current where the plumbs hang (0.3–0.56 m/s measured at noon), so a roam stalled short of its station
// for minutes, its nose in its jet — and more often against a solid: a plumb hangs beside a wall, among the wall's colliders, which pushed its nose
// back each step. It now jets harder into a current (HANG.head), its new station is settled where its body can hang (hangSettle), and a roam that has
// made no ROAM.gain m toward its station in ROAM.stall[1] s (ROAM.stall[0] at its start, to turn into its way) is given up where it is (c.roamD: the
// nearest it has come): its station now
const ROAM={hang:{every:45,step:[10,30],leash:50,jet:0.6},stand:{every:25,step:[5,15],leash:40,jet:0.5},stall:[10,5],gain:1};
function roamBegin(c,x,z){const dx=x-c.pos.x,dz=z-c.pos.z;c.roamD=Math.sqrt(dx*dx+dz*dz);c.wanderT=ROAM.stall[0];} // the roam's headway clock (v11.245)
function roamOf(d){return d.canopy?ROAM.stand:ROAM.hang;}
function hangFloor(d){return -(d.size*HANG.above+HANG.surf)-(d.clear||0)-d.size*HANG.gap;} // the shallowest floor a hanger can hang over at its highest: its arms' reach and gap under a shell at the surface's limit (v11.230.1: over less the floor pushed a night's plumb out of the water)
// whether the floor between two points stays under a hanger at y (the higher end of its way) by its arms' reach and gap, at five points on the line
// v11.245: a hanger's new station settled where its body can hang — its middle, nose and tail pushed out of every solid as updateCreatures' bodyPush
// pushes them each step (the body as it hangs now). A plumb hangs beside a wall, and the wall's colliders are there: a day's roam toward a station
// its nose could not reach had it pressed against them for the rest of the day (pushed back each step: 0.05 m/s over the ground, 9 m short). The
// quill's is not settled: a small body slides round the stalks it hangs among
function hangSettle(c,g){const d=c.def;for(let k=0;k<3;k++)bodyPush(g,null,c.g.quaternion,d.size*0.75,d.size*0.35,d.size*0.28);}
function hangPath(d,x0,z0,x1,z1,y){const m=y-(d.clear||0)-d.size*HANG.gap;for(let k=1;k<=5;k++){const u=k/5;if(groundAt(x0+(x1-x0)*u,z0+(z1-z0)*u)>m)return false;}return true;}
function plumbWait(c){return PLUMB.wait*(0.5+(c.t0*7.13)%1);} // its own wait at dusk, so a wall's plumbs leave one by one
// a new station near its post for the day's roam, into c.goal: false when none of four tries will do
function plumbRoam(c){const d=c.def,R=roamOf(d),o=c.post||c.home,g=c.goal||(c.goal=V3()),wo=!!d.canopy&&weedAt(o.x,o.z)>0.2;
  for(let k=0;k<4;k++){const a=SIMR()*TAU,r=srnd(R.step[0],R.step[1]),x=c.home.x+Math.cos(a)*r,z=c.home.z+Math.sin(a)*r,ex=x-o.x,ez=z-o.z;if(ex*ex+ez*ez>R.leash*R.leash)continue;
    const ch=chunkAt(x,z);if(!ch)continue;const fl=ch.h(x,z);if(fl>hangFloor(d))continue;
    if(wo){if(weedAt(x,z)<0.2)continue;}else if(ch.f(x,z)[FI.flow]>STATION.lee.hi)continue; // a quill of the weed keeps to the stalks; else still water (a hung body is a mast in a current)
    const y=plumbY(d,fl,c);if(!hangPath(d,c.home.x,c.home.z,x,z,Math.max(y,c.home.y)))continue; // no shoal on the way
    g.set(x,y,z);if(!d.canopy){hangSettle(c,g);const sx=g.x-o.x,sz=g.z-o.z,hx=g.x-c.home.x,hz=g.z-c.home.z;const h2=hx*hx+hz*hz;if(sx*sx+sz*sz>R.leash*R.leash||h2<R.step[0]*R.step[0]||h2>R.step[1]*R.step[1]||groundAt(g.x,g.z)>hangFloor(d))continue;g.y=y;} // v11.245: where its body can hang (hangSettle), still a step off and within its leash, over deep enough water
    roamBegin(c,g.x,g.z);return true;}
  return false;}
// a stand's mates (its post's) come along, each keeping its place
function standFollow(c){if(!c.chunk||!c.post)return;const g=c.goal;for(const o of c.chunk.creatures){if(o===c||o.post!==c.post||!o.alive||o.state!=='sit'||o.waitT>0)continue;const og=o.goal||(o.goal=V3());og.set(g.x+o.home.x-c.home.x,0,g.z+o.home.z-c.home.z);og.y=plumbY(o.def,groundAt(og.x,og.z),o);roamBegin(o,og.x,og.z);o.state='roam';}}
// the quill hides: down into the stalks for QUILL.hide s, and its standmates within QUILL.stand with it — any roaming stop where they are
function quillHide(c){c.waitT=QUILL.hide;if(c.state==='roam'){c.home.set(c.pos.x,c.home.y,c.pos.z);c.state='sit';}if(!c.chunk)return;for(const o of c.chunk.creatures)if(o!==c&&o.kind===c.kind&&o.alive&&o.pos.distanceTo(c.pos)<QUILL.stand){o.waitT=QUILL.hide;if(o.state==='roam'){o.home.set(o.pos.x,o.home.y,o.pos.z);o.state='sit';}}}
// a hanger's way through the water: across at up to sp m/s (slowed by its wounds, against the current), up and down by its gas at HANG.rise over its size factor
function hangGo(c,g,sp,dt){sp*=slowOf(c);T1.set(g.x-c.pos.x,0,g.z-c.pos.z);const h=T1.length(),rr=HANG.rise/Math.max(1,c.k||1),vy=clamp((g.y-c.pos.y)*0.5,-rr,rr),cu=c.cur?Math.sqrt(c.cur.x*c.cur.x+c.cur.z*c.cur.z):0;if(h>0.01)T1.multiplyScalar(Math.min(sp,h*0.4)/h);curComp(c,T1,Math.max(sp,(cu+sp*HANG.head)/CUR_FIGHT));T1.y=vy;c.vel.lerp(T1,1-Math.exp(-0.8*dt));c.vel.y=vy;} // v11.245: through the water up to the current and HANG.head of its jet, so it makes headway in any current (to v11.244 at most CUR_FIGHT × its jet: a day's roam at 0.35 stalled in a 0.4 current)
function plumbFeedR(c,f){return Math.max(reachOf(c,f)*0.8,(c.def.clear||0)+f.def.size*0.5+PLUMB.reach);}
// carrion it smells (findCarcass: the current's plume) and can reach: never under its shell's floor
function plumbCarrion(c){const d=c.def,f=findCarcass(c,d.scav);if(!f)return null;if(d.deepY!==undefined&&f.pos.y<d.deepY-2)return null;return f;}
// a point to forage toward: round its station, out to PLUMB.range, at the layer's depth over its floor there
function plumbGoal(c){const d=c.def,g=c.goal||(c.goal=V3()),o=c.post||c.home;for(let k=0;k<6;k++){const a=SIMR()*TAU,r=srnd(PLUMB.range*0.25,PLUMB.range),x=o.x+Math.cos(a)*r,z=o.z+Math.sin(a)*r,fl=groundAt(x,z);if(fl>hangFloor(d))continue;const y=plumbY(d,fl,c);if(!hangPath(d,c.pos.x,c.pos.z,x,z,Math.max(y,c.pos.y)))continue;g.set(x,y,z);c.wanderT=Math.max(srnd(PLUMB.leg[0],PLUMB.leg[1]),r/PLUMB.jet+5);return;} // long enough to get there: a leg, not a random walk
  g.copy(c.home);c.wanderT=PLUMB.leg[0];}
function plumbLean(c){c.wander.set(c.pos.x+c.vel.x*3,c.pos.y-HANG.face,c.pos.z+c.vel.z*3);c.face=c.wander;} // foraging: its face point under it, ahead of its way — it leans into the jet
// the quill's alarm: the player or a big hunter it notices close
function quillAlarm(c){const d=c.def;if(!playerGone()){const dp=c.pos.distanceTo(player.pos);if(dp<QUILL.alarm&&notices(d,c.pos.y,player,dp,QUILL.alarm))return true;}
  for(const o of c.chunk.creatures){if(!o.alive||o===c||!o.def.prey||o.def.size<4)continue;const dd=c.pos.distanceTo(o.pos);if(dd<QUILL.big&&notices(d,c.pos.y,o,dd,QUILL.big))return true;}return false;}
function updatePlumb(c,dt){
  const d=c.def;if(hungerTick(c,dt))return;
  if(c.state==='sit'){c.scanT-=dt;c.cool-=dt;
    if(c.scanT<=0){c.scanT=HANG.scan;c.home.y=plumbY(d,groundAt(c.home.x,c.home.z),c); // the layer moves with the sky: the station's depth read four times a second
      c.awake=awakeC(c);const thr=huntAt(c);
      if(d.canopy){if(c.chunk&&quillAlarm(c))quillHide(c);else c.waitT=Math.max(0,c.waitT-HANG.scan);} // v11.230: the stand slips into the stalks — all of it, when one takes fright (QUILL.stand)
      if(c.cool<=0&&c.hunger>thr&&!(d.canopy&&c.waitT>0)){const tg=findPrey(c,d.radius*lerp(REST.see,1,c.awake),thr);if(tg){c.state='lunge';c.target=tg;c.lungeT=2;c.bit=false;POP.chases++;}} // v11.228: readier at night, when its layer has come up to it
      if(c.state==='sit'&&!d.canopy&&d.scav){if(c.cool<=0&&c.awake>REST.off){c.waitT+=HANG.scan;if(c.waitT>plumbWait(c)){c.state='forage';c.waitT=0;c.wanderT=0;c.scavT=0;}}else c.waitT=0;} // v11.230: nothing under it for a while, hungry, at night: it forages. v11.230.1: every night, hungry or not — it roams the dark just under the surface
      if(c.state==='sit'&&CK.dayK>0.5&&!(d.canopy&&c.waitT>0)&&SIMR()<HANG.scan/roamOf(d).every&&plumbRoam(c)){c.state='roam';if(d.canopy)standFollow(c);}} // v11.230.1: the day's roam (ROAM)
    if(c.state==='sit'){const D=HANG.drift,B=HANG.bob,p=phaseOf(c),hid=d.canopy&&c.waitT>0,sk=Math.min(1,d.size/11)*(hid?0.2:1),hy=hid?groundAt(c.home.x,c.home.z)+(d.clear||0)+d.size*HANG.gap:c.home.y,tx=c.home.x+sk*D[0]*Math.sin(TAU*t/D[1]+p)-c.pos.x,tz=c.home.z+sk*D[0]*Math.cos(TAU*t/D[2]+p*1.7)-c.pos.z,ty=hy+sk*B[0]*Math.sin(TAU*t/B[1]+p*2.3)-c.pos.y,rr=HANG.rise/Math.max(1,c.k||1); // sk (v11.227): the drift and the bob in proportion to a body smaller than the plumb's 11; v11.230: a stand's phase (phaseOf), down and still when it hides, the climb slower for a bigger body (the trim)
      let vx=tx*HANG.pull*4,vz=tz*HANG.pull*4;const hv=Math.hypot(vx,vz);if(hv>HANG.hold){vx*=HANG.hold/hv;vz*=HANG.hold/hv;}
      c.vel.set(vx,clamp(ty*0.5,-rr,rr),vz);plumbPose(c,false);}} // v11.223.1: held by its gas and the water, not fixed — carried by the current, pushed by bodies, drifting back
  if(c.state==='roam'){const g=c.goal;c.scanT-=dt;c.cool-=dt;
    if(c.scanT<=0){c.scanT=HANG.scan;c.awake=awakeC(c);const thr=huntAt(c);
      if(d.canopy&&c.chunk&&quillAlarm(c)){quillHide(c);return;} // it stops where it is and drops into the stalks
      if(c.cool<=0&&c.hunger>thr){const tg=findPrey(c,d.radius*lerp(REST.see,1,c.awake),thr);if(tg){c.state='lunge';c.target=tg;c.lungeT=2;c.bit=false;POP.chases++;return;}} // what passes under it on the way
      g.y=plumbY(d,groundAt(g.x,g.z),c);}
    const ex=g.x-c.pos.x,ez=g.z-c.pos.z,e=Math.sqrt(ex*ex+ez*ez);if(e<1.5){c.home.set(g.x,c.home.y,g.z);c.state='sit';c.scanT=0;return;} // there: its station now
    if(e<c.roamD-ROAM.gain){c.roamD=e;c.wanderT=ROAM.stall[1];}else{c.wanderT-=dt;if(c.wanderT<=0){c.home.set(c.pos.x,c.home.y,c.pos.z);c.state='sit';c.scanT=0;return;}} // v11.245: no headway for ROAM.stall s (a solid in the way, a kick off one): it stops where it is, its station now
    hangGo(c,g,roamOf(d).jet,dt);plumbLean(c);return;}
  if(c.state==='forage'){c.scanT-=dt;c.wanderT-=dt;c.cool-=dt;
    if(c.scanT<=0){c.scanT=HANG.scan;c.awake=awakeC(c);const thr=huntAt(c),hungry=c.hunger>thr;
      if(c.awake<REST.off){c.state='return';c.feedAt=null;return;} // the dawn: home to its station (v11.230.1: fed, it roams on — v11.230 went home; and REST.off, as it left: the plumb's day is 0.4, over REST.on, so a hungry one that found nothing foraged on through the day)
      if(c.cool<=0&&hungry){const tg=findPrey(c,d.radius,thr);if(tg){c.state='lunge';c.target=tg;c.lungeT=2;c.bit=false;POP.chases++;return;}}
      if(!hungry)c.feedAt=null;else{c.scavT-=HANG.scan;if(c.scavT<=0){c.scavT=PLUMB.sniff;const f=plumbCarrion(c);if(f){c.feedAt=f;const g=c.goal||(c.goal=V3());g.copy(f.pos);g.y=Math.max(f.pos.y+(d.clear||0)+PLUMB.reach*0.5,d.deepY!==undefined?d.deepY:-1e9);}}}
      if(!c.feedAt&&c.goal)c.goal.y=plumbY(d,groundAt(c.goal.x,c.goal.z),c);}
    const f=c.feedAt;if(f&&(f.gone||f.flesh<=0)){c.feedAt=null;c.wanderT=0;}
    if(c.feedAt){if(c.pos.distanceTo(f.pos)<plumbFeedR(c,f)){c.state='feed';c.feedT=40+bioMass(d)*0.02;return;}}
    else if(!c.goal||c.wanderT<=0||c.pos.distanceTo(c.goal)<4)plumbGoal(c);
    hangGo(c,c.goal,PLUMB.jet,dt);plumbLean(c);return;} // v11.230.1: across by its jet, up and down by its gas — so the dusk's climb is a slant out from the wall, not a lift
  if(c.state==='lunge'){const tg=c.target,tp=tg===player?player.pos:tg?tg.pos:c.home,dist=c.pos.distanceTo(tp);c.lungeT-=dt;c.biteT-=dt;c.face=tp;c.grab=c.b.rigs&&tg&&dist<armReach(c,tg,1.6)?tg:null;
    if(c.hold)c.vel.multiplyScalar(1-1.5*dt); // holding: the pair drifts
    else{seek(c,tp,d.lunge,dt,4);if(tg&&c.biteT<=0&&landsOn(c,tg)){c.biteT=1;c.bit=true;landBite(c,tg);if(!c.hold&&tg!==player&&!tg.alive)c.state='feed';}}
    if(c.state==='lunge'&&((c.lungeT<=0&&!c.hold)||!tg||(!c.hold&&tp.y>c.pos.y+1)||(tg!==player&&!tg.alive)||(tg===player&&playerGone()))){if(!c.hold&&c.lungeT<=0&&tg&&!c.bit)missed(c,tg);c.state='return';c.cool=4;}}
  else if(c.state==='feed'){const f=c.feedAt;c.feedT-=dt;if(!f||f.gone||f.flesh<=0||c.feedT<=0||c.hunger<=0){c.state='return';c.feedAt=null;return;}const dist=c.pos.distanceTo(f.pos);c.face=f.pos;if(dist>plumbFeedR(c,f))seek(c,f.pos,2,dt,2);else{c.vel.multiplyScalar(1-3*dt);eatAt(c,f,dt);}} // v11.230: over a carcass on the floor its arms reach down to it (plumbFeedR); full, it goes
  else if(c.state!=='sit'){c.grab=null;if(!c.hold)c.target=null;c.scanT-=dt;if(c.scanT<=0){c.scanT=HANG.scan;c.home.y=plumbY(d,groundAt(c.home.x,c.home.z),c);c.awake=awakeC(c);if(!d.canopy&&d.scav&&!c.hold&&c.awake>REST.off){c.state='forage';c.wanderT=0;c.scavT=0;return;}}plumbPose(c,false);seek(c,c.home,HANG.back,dt,1.5);if(c.pos.distanceTo(c.home)<1){c.state='sit';c.scanT=0;c.waitT=0;}} // back to its station shell-first, by its buoyancy (v11.230: the station's depth kept up on the way)
}
// The swarm's day (v11.84, PLANKTON.md §5, §10): the largest daily movement of animals on the planet, ours included. swarmDepth is the
// height the cloud wants — the night layer SW_NIGHT under the surface, the day layer SW_DAY (or SW_FLOOR over the floor where the floor comes
// first: on the shelf the grazers hide near the bottom by day), the moon holding the night layer deeper by SW_MOON at full (Tethys' moon is nine
// times the Moon's area and gives 0.28 of noon's light: a full-moon night is a noticeably emptier one) — mixed by the sky's day fraction, so the
// transit rides the dusk and the dawn. The cloud drifts with the current (carried), wanders within home at SW_WANDER, and climbs or sinks toward
// its depth at SW_RISE (real m/s: a 300 m transit in ~80 real seconds, half a game hour). q: the swarm's own draw, so the layer has thickness.
const SW_NIGHT=-28,SW_DAY=-380,SW_FLOOR=6,SW_MOON=45,SW_RISE=4,SW_WANDER=0.35;
function swarmDepth(floor,dayK,moonL,q){const night=SW_NIGHT-14*q-SW_MOON*clamp(moonL/MOONL,0,1),day=Math.max(SW_DAY-60*q,floor+SW_FLOOR+3*q);return Math.max(floor+SW_FLOOR,lerp(night,day,dayK));}
// the pigment kind winning at a point, for the swarm's colour (0 green, 1 gold, 2 red)
const _swC=[0,0,0];
function swarmPig(x,y,z){plankAt(x,y,z,_swC);return _swC[1]>_swC[0]&&_swC[1]>=_swC[2]?1:_swC[2]>_swC[0]?2:0;}
function updateSwarm(c,dt){
  const d=c.def,q=c.q||0.5,floor=groundAt(c.pos.x,c.pos.z),ty=swarmDepth(floor,CK.dayK,CK.moonL,q); // v11.229: the step's sky (CK)
  c.wanderT-=dt;if(c.wanderT<=0){c.wanderT=srnd(6,14);const a=SIMR()*TAU,r=SIMR()*(d.home||90);c.wander.set(c.home.x+Math.cos(a)*r,0,c.home.z+Math.sin(a)*r);}
  const dx=c.wander.x-c.pos.x,dz=c.wander.z-c.pos.z,dl=Math.hypot(dx,dz)||1,sp=Math.min(SW_WANDER,dl*0.2);
  c.vel.x+=(dx/dl*sp-c.vel.x)*Math.min(1,dt);c.vel.z+=(dz/dl*sp-c.vel.z)*Math.min(1,dt);
  const dy=ty-c.pos.y;c.vel.y+=(clamp(dy*0.5,-SW_RISE,SW_RISE)-c.vel.y)*Math.min(1,2*dt);
  if(c.pos.y>TIDE-8&&c.vel.y>0)c.vel.y=0;
}
// ---------- filter feeding (v11.85, PLANKTON.md §11, pass 5) ----------
// The mean is never enough: a body with a sieve (derive's filter, m² — the combs, a webbed funnel that sieves; DEFS.filter off the build, the
// player's on its line kind) fills its stomach from the swarms it passes through, not from a bite — a swarm has no capsule to hold. The intake
// a second is the sieve's area × the water through it (the body's speed, or the combs' own sweep FILTER.sweep when it hangs still) × the swarm's
// density (its flesh over the cloud's volume as drawn) × FILTER.eff, taken off the stomach over the kind's meal as a kill's is (ecology.js ecoOf)
// and off the swarm's flesh — never more than the stomach has room for. A swarm eaten down to FILTER.spent of its biomass disperses (swarmSpent:
// the ledger debited, the snow's points parked). Open water returns nothing: the swarm is the meal (the veil's 100 m² funnel at its sweep takes a
// meal in ~45 s of a full 216 t swarm, 75 of the wider 167 t one seen; the comb's 13 m² in ~25, the ram's 1.2 m² in ~50; a sifter's 0.08 m² fills in seconds). A hungry filter feeder (past ECO.hungry, like every hunter) steers for the
// nearest swarm within FILTER.see — a cloud tens of metres across is seen further than a fish is — and circles inside it until fed to FILTER.full
// or the swarm is spent (filterSeek: the wanderers, and the ram's idle between hunts); a school of sifters moves as one (updateSchools). The player
// runs the same intake (filterPlayer, from updatePlayer) on the same clock (hungerTick): a comb-built body is slow, safe from nothing, always going somewhere.
const FILTER={eff:0.35,sweep:1.0,see:120,full:0.06,spent:0.08,scan:0.5,fill:12/* s an empty stomach takes to fill at the least, however thick the cloud: what the sieve holds has to be folded in and swallowed (v11.511; the comb's, when its stomach was eight times what it weighs now) */}; // the sieve's efficiency; the combs' sweep, m/s (the least water through them); m a swarm is sought within, plus the kind's home (seeOf: a cloud tens of metres across is found from further than a fish is, and a body that ranges 200 m finds it from 320); the hunger a feeder leaves at; the share of a swarm's biomass at which it disperses; s between scans
const SW_R=[8,14]; // the cloud's radius by the swarm's draw q (atmosphere.js swBlock seeds its points in it; here the volume the flesh is spread over)
function swarmR(c){return lerp(SW_R[0],SW_R[1],c.q||0.5);}
function seeOf(d){return FILTER.see+(d.home||30);} // m a filter feeder of this kind seeks a swarm within: the veil 320, the comb and the ram 300, a sifter school 150
function swarmVol(c){const R=swarmR(c);return 4/3*Math.PI*R*R*R*0.45;} // flattened 0.45 in y, as drawn
function swarmShare(c){const m=bioMass(c.def);return m>0?clamp(c.flesh/m,0,1):0;} // what is left of it, 0..1 (the snow draws that share of its points; the ledger counts it so)
function swarmNear(pos,R){let best=null,bd=R;for(const o of creatures){if(!o.alive||o.def.role!=='swarm')continue;const dd=o.pos.distanceTo(pos);if(dd<bd){bd=dd;best=o;}}return best;}
function swarmSpent(c){if(!c.alive)return;c.alive=false;ecoDebit(c);POP.eaten+=1;removeCreature(c);}
function filterIntake(o,dt){const K=eaterK(o),area=o===player?K.filter:(o.def.filter||0),sw=o.sw;if(!(area>0)||!sw||!sw.alive)return false;
  if(o.pos.distanceTo(sw.pos)>swarmR(sw))return false;if(!feeds(o))return false; // a brooding ringmouth has stopped feeding (line.js)
  const v=Math.max(FILTER.sweep,o.vel.length()),dens=sw.flesh/swarmVol(sw),take=Math.min(FILTER.eff*area*v*dens*dt,o.hunger*K.meal,K.meal*dt/FILTER.fill,sw.flesh);
  o.hunger=Math.max(0,o.hunger-take/K.meal);o.starveT=0;sw.flesh-=take;o.filtT=0.5;if(sw.flesh<FILTER.spent*bioMass(sw.def))swarmSpent(sw);return take>0;}
function filterSeek(c,dt){const d=c.def;if(!(d.filter>0))return false;
  c.swT=(c.swT||0)-dt;if(c.swT<=0){c.swT=FILTER.scan;if(c.hunger>ECO.hungry||(c.state==='filter'&&c.hunger>FILTER.full)){if(!c.sw||!c.sw.alive||c.sw.pos.distanceTo(c.pos)>seeOf(d)*1.5)c.sw=swarmNear(c.pos,seeOf(d));}else c.sw=null;}
  const sw=c.sw;if(!sw||!sw.alive){if(c.state==='filter'){c.state='wander';setWander(c);}return false;}
  const R=swarmR(sw),dist=c.pos.distanceTo(sw.pos),k=burstK(c,dt),sp=d.speed*(d.cruiseF||0.45)*k;if(c.state!=='filter'){c.state='filter';c.wanderT=0;}
  if(dist>R*0.7)seek(c,sw.pos,sp,dt,0.8*k);
  else{c.wanderT-=dt;if(c.wanderT<=0||c.pos.distanceTo(c.wander)<2){c.wanderT=srnd(3,7);c.wander.set(sw.pos.x+(SIMR()-0.5)*R*1.2,sw.pos.y+(SIMR()-0.5)*R*0.6,sw.pos.z+(SIMR()-0.5)*R*1.2);}seek(c,c.wander,sp*0.7,dt,0.8*k);} // inside: circling through the cloud
  if(d.gape&&dist<R)c.st.strike=1; // the hoop (v11.227): its mouth's ring held open while it is in the cloud, shut as it leaves (the strike's decay)
  filterIntake(c,dt);return true;}
function filterPlayer(dt){const P=player;P.swT=(P.swT||0)-dt;if(P.swT<=0){P.swT=FILTER.scan;P.sw=eaterK(P).filter>0?swarmNear(P.pos,FILTER.see):null;}filterIntake(P,dt);} // the player's nearest swarm within FILTER.see, for the readout and the intake
// ---------- the drifters eat what they sting (v11.233; BEHAVIOUR §3g; DRIFTERS.md: "small swimmers and plankton stung on contact and hauled to a
// mouth") ----------
// No eyes, no intent: a drifter takes what touches it. A body small enough to haul (no longer than DRIFT.take × its size; by its own length since v11.505,
// where it was by the number in DEFS, which put a 1.4 m needle under a 1.4 m bell's half) that touches the bell (its reach and the
// body's half size) or a sailer's line (def.lines of a simulated line point) is held at a chance of DRIFT.p a scan (DRIFT.scan s; a fish brushes a jelly
// and gets away more often than not): paralysed and drawn to its mouth under the bell or the float for DRIFT.haul s, then eaten whole; DRIFT.full s it
// digests before it holds another. The hauled body is the drifter's feedAt and the haul's clock its feedT, its digestion its cool (the hunters' keys,
// which a drifter does not otherwise use). The player is stung, not hauled (stingPlayer). POP.stung counts the held
const DRIFT={take:0.5,p:0.35,scan:0.25,haul:5,full:90,reach:40,
  arms:1.7, // the depth its arms hang under a bell, × its size: a bell's touch is a column, not a ball (the jelly's 2.4 m under a 1.4 m bell)
  rise:0.1, // m/s: a jelly's climb and sink with the plankton's layer (BEHAVE.layer; Earth's moon jellies and sea nettles follow the zooplankton up at dusk)
  read:2}; // s between its reads of the layer's depth
function driftTakes(c,o){const od=o.def;return o.alive&&!o.dead&&o!==c&&!o.soft&&od.role!=='swarm'&&od.role!=='drift'&&od.role!=='sail'&&bodyExt(o).hitB*2<=c.def.size*DRIFT.take&&!(o.held>0)&&!(o.paraT>0);}
function driftTouch(c){if(!c.chunk)return;const d=c.def,lines=d.role==='sail';let rigs=null;if(lines){if(c.lod!==0||!c.b.rigs)return;rigs=c.b.rigs;}
  for(const o of c.chunk.creatures){if(!driftTakes(c,o))continue;const dd=c.pos.distanceTo(o.pos);
    if(!lines){const r=(d.reach||d.size)+o.def.size*0.5,dx=o.pos.x-c.pos.x,dz=o.pos.z-c.pos.z,dy=o.pos.y-c.pos.y;if(dx*dx+dz*dz>r*r||dy>r||dy<-d.size*DRIFT.arms-r*0.5)continue;} // the bell and the arms under it
    else{if(dd>DRIFT.reach)continue;const R=d.lines+o.def.size*0.5,R2=R*R;let hit=false;for(const rig of rigs){for(const ch of rig.chains){const P=ch.pts;for(let k=1;k<=ch.n;k++){const dx=P[k*3]-o.pos.x,dy=P[k*3+1]-o.pos.y,dz=P[k*3+2]-o.pos.z;if(dx*dx+dy*dy+dz*dz<R2){hit=true;break;}}if(hit)break;}if(hit)break;}if(!hit)continue;}
    if(SIMR()<DRIFT.p){c.feedAt=o;c.feedT=DRIFT.haul;o.paraT=DRIFT.haul+1;o.target=null;POP.stung++;return;}}}
// a step of the haul: the held body drawn to the mouth, still; eaten at the haul's end
function driftHaul(c,dt){const o=c.feedAt;if(!o.alive||o.gone){c.feedAt=null;return;}const d=c.def,my=c.pos.y-(d.role==='sail'?1.2:d.size*0.35);
  const k=1-Math.exp(-1.5*dt);o.pos.x+=(c.pos.x-o.pos.x)*k;o.pos.y+=(my-o.pos.y)*k;o.pos.z+=(c.pos.z-o.pos.z)*k;o.vel.set(0,0,0);o.paraT=Math.max(o.paraT,1);
  c.feedT-=dt;if(c.feedT<=0){c.feedAt=null;c.cool=DRIFT.full;kill(o,c,true);}}
function driftEat(c,dt){if(c.feedAt){driftHaul(c,dt);return;}c.cool-=dt;if(c.cool>0)return;c.scanT-=dt;if(c.scanT>0)return;c.scanT=DRIFT.scan;driftTouch(c);}
function updateJelly(c,dt){
  const d=c.def,k=d.size>3?0.5:1;c.vel.set(0.3*k*Math.sin(t*0.3*k+c.t0),0.15*k*Math.sin(t*0.5*k+c.t0),0.3*k*Math.cos(t*0.27*k+c.t0));
  if(d.layer){c.wanderT-=dt;if(c.wanderT<=0){c.wanderT=DRIFT.read;c.wander.y=swarmDepth(groundAt(c.pos.x,c.pos.z),CK.dayK,CK.moonL,(c.t0*0.37)%1);}c.vel.y+=clamp((c.wander.y-c.pos.y)*0.05,-DRIFT.rise,DRIFT.rise);} // v11.233: with the plankton's layer (DRIFT.rise)
  c.biteT-=dt;if(c.def.dmg>0&&!playerGone()&&c.biteT<=0&&c.pos.distanceTo(player.pos)<Math.max((c.def.reach||0)+1,reachOf(c,player))){c.biteT=0.6;stingPlayer();}
  driftEat(c,dt); // v11.233 (DRIFT)
}
// The sailer (DRIFTERS.md): rides the wave (the surface rule below), carried by the current like everything, and sails at ~5% of the
// wind at 40° off downwind — left- or right-handed by the animal, so one wind sorts a fleet two ways. The whole animal is yawed to its
// heading (the float's axis is +z); the lines are posed to stream against its way through the water (the current carries both, so only
// the sail's push counts), in the animal's frame. The lines sting: within def.lines of any simulated line point the player takes dmg.
function updateSailer(c,dt){
  const d=c.def,W=SKY.wind,wl=Math.hypot(W[0],W[1]);if(!c.hand)c.hand=c.t0>50?1:-1;
  const a=Math.atan2(W[1],W[0])+c.hand*0.7,sp=wl*0.05*(0.8+0.2*Math.sin(t*0.11+c.t0));
  c.vel.set(Math.cos(a)*sp,0,Math.sin(a)*sp);
  const th=HPI-a;_q.setFromAxisAngle(UP,th);c.g.quaternion.slerp(_q,1-Math.exp(-0.5*dt));
  const cs=Math.cos(th),sn=Math.sin(th),wx=-c.vel.x,wz=-c.vel.z;c.st.lx=wx*cs-wz*sn;c.st.lz=wx*sn+wz*cs;
  c.biteT-=dt;if(c.biteT<=0&&!playerGone()&&c.lod===0&&c.b.rigs){const R=d.lines*d.lines;
    sting:for(const rig of c.b.rigs)for(const ch of rig.chains){const P=ch.pts;for(let k=1;k<=ch.n;k++){const dx=P[k*3]-player.pos.x,dy=P[k*3+1]-player.pos.y,dz=P[k*3+2]-player.pos.z;
      if(dx*dx+dy*dy+dz*dz<R){c.biteT=0.7;stingPlayer();break sting;}}}}
  driftEat(c,dt); // v11.233 (DRIFT): its lines take what touches them
  if(d.strand){c.thmT-=dt;if(c.thmT<=0){c.thmT=STRAND.every;if(groundAt(c.pos.x,c.pos.z)>TIDE-STRAND.depth){if(c.feedAt){c.feedAt.paraT=0;c.feedAt=null;}kill(c,null);}}} // v11.233 (STRAND): aground — thmT, a slowblood's warmth's clock, is the sailer's stranding's (a sailer has no warmth to read)
}
// The stranding (STRAND; DRIFTERS.md: "a fleet strands on one shore"; Earth: the man o' war's beachings after an onshore wind): a sailer whose float
// has less than STRAND.depth m of water under it — driven onto a shoal or the strand by the wind, or left there by the ebb — grounds and dies; its body
// lies on the sand as carrion (kill: a carcass, the scuttles' and the strand's scavengers' meal). Read every STRAND.every s. The old ones are flora
// (strandFlora): the wrack line of dead floats on the windward strands
const STRAND={depth:0.4,every:1};

// ---------- per frame ----------
const nearList=[],simList=[],bodies=[]; // this frame's creatures within 90 of the player; those at near LOD (arms simulated); near plus the player
let frameNo=0;
function updateCreatures(dt0){
  clockTick();bandsTick(dt0); /* v11.493: the orthos' packs, before their members (orthos.js) */ // v11.228: the sim's sun and tide for the step's hours (the schools, updated before this, read the step before's)
  visibleCreatures=0;nearList.length=0;simList.length=0;const near=nearList;frameNo++;if(cropLive>0&&frameNo%30===0)cropsTick(); /* v11.497 (grazing.js) */
  for(const c of creatures){
    const d=c.def,dp=c.pos.distanceTo(player.pos);
    if(!c.alive){if(c.dead&&!c.gone&&dp<400)updateCarcass(c,dt0,dp);continue;}
    if(c.juv>0){c.juv-=dt0;if(c.juv<=0){if(dp>c.nearR||!c.g.visible){growUp(c);continue;}c.juv=0.001;}} // grows up out of sight
    if(c.soft){if(updateSoft(c,dt0,dp))continue;}else if(c.moultT>0){c.moultT-=dt0;if(c.moultT<=0){if((dp>c.nearR||!c.g.visible)&&!c.hold&&!c.held&&c.state!=='feed'){moult(c);continue;}c.moultT=30;}} // the moult (v11.66): hardens, or sheds, out of sight
    if(dp>360&&dp>c.lodFar){c.g.visible=false;continue;} // the big ones keep swimming as far as they are drawn
    // past c.stepR (the old fixed 150: past the near LOD of anything under 25 m) a creature moves every other frame with the two
    // frames' time: the roster tripled the population (v10.7) and most of it is small things far off in the fog
    let dt=dt0;if(dp>c.stepR){c.accT+=dt0;if((frameNo+c.par)&(dp>c.lodFar&&d.role==='boid'?SCHOOL.far:1))continue;dt=c.accT;c.accT=0;} // SCHOOL.far (v11.505): a fish too far off to be drawn, every eighth frame
    // the medium, as for the player: sub is the submerged fraction. Steering only works in the water.
    const R=d.size*0.4,sub=c.pos.y+R<TIDE-TIDE_A1-WAVE_AMP*2?1:clamp((waveH(c.pos.x,c.pos.z)-(c.pos.y-R))/(2*R),0,1),vx0=c.vel.x,vy0=c.vel.y,vz0=c.vel.z;c.sub=sub; // the wave is only read near the surface: a thousand creatures a frame
    if(d.thermF!==undefined&&t>=c.thmT)thermTick(c); // v11.231: a slowblood's warmth, once a second (THERM)
    if(c.paraT>0){c.vel.multiplyScalar(1-3*dt);c.pos.y-=0.2*dt;c.grab=null;} // paralysed (combat.js envenom, COMBAT.md §3b): no steering, sinking a little
    else if(c.stun>0){c.stun-=dt;c.vel.multiplyScalar(1-2*dt);c.pos.y-=0.3*dt;c.grab=null;} // stunned (the finback's blow, the ram's — combat.js RAM, v11.66): every role, not the hunters' alone
    else if(c.soft){c.vel.multiplyScalar(1-4*dt);} // soft (v11.66, MOULT): it lies where it hid and does nothing
    else switch(d.role){
      case 'boid':updateBoid(c,dt);break;
      case 'trap':updateTrap(c,dt);break;
      case 'watch':updateWatcher(c,dt);break;
      case 'hunter':if(d.spear)updateSpear(c,dt);else updateHunter(c,dt);break; // spear (v11.493): the ortho, orthos.js
      case 'graze':updateGrazer(c,dt);break;
      case 'wander':if(d.filter>0&&hungerTick(c,dt))break;wander(c,dt);break; // v11.85: a filter feeder runs the stomach's clock (the veil, the comb); a wanderer with no sieve has no stomach on the model
      case 'ambush':if(d.upright)updatePlumb(c,dt);else updateLurker(c,dt);break; // upright (v11.223): the plumb
      case 'drift':updateJelly(c,dt);break;
      case 'sail':updateSailer(c,dt);break;
      case 'swarm':updateSwarm(c,dt);break;
    }
    if(c.gz!==null)mealTick(c,dt);if(c.chewF>=0)chewEnd(c); // v11.487 (eating.js): it has left off eating
    if(c.coil>0)lkKeep(c,dt); // v11.507: a long body partly in its hole
    if(c.moultT>0&&premoult(c))c.st.soft=1; // v11.232: the moult's cue — the valves stay down (after the role, whose fright lets them up)
    if(sub<1&&!d.legs){const k=1-sub;c.vel.x=lerp(c.vel.x,vx0,k);c.vel.y=lerp(c.vel.y,vy0,k);c.vel.z=lerp(c.vel.z,vz0,k);}
    if(sub<1){c.vel.y-=GRAV*(1-sub)*dt;c.vel.multiplyScalar(1-0.12*(1-sub)*dt);}
    if(SPOUTS.length&&dp<500&&!d.floor)spoutThrow(c.pos,c.vel,kgOf(c),sub,dt); // v11.385 (spout.js): a waterspout throws them
    c.pos.addScaledVector(c.vel,dt);
    // the current (v11.18): a body in the water is carried by it (re-read twice a second) unless it holds on — sitting, on the ground,
    // or a floor crawler; a swimmer's steering (seek, the boids) subtracts the current from the way it wants to go, so it crabs upstream,
    // holds station facing into the flow with its tail beating, and is swept only when the current outruns it
    c.carried=sub>0&&!c.grounded&&(c.state!=='sit'||d.upright===true)&&d.role!=='trap'&&!d.floor&&!(c.state==='rest'&&(d.rest==='cover'||d.rest==='floor'||d.rest==='bury')); // v11.228: an animal resting on the floor holds on, as one sitting does // upright (v11.223.1): a hanging plumb is in the water, not on anything — the current carries it and it drifts back
    if(dp<200&&c.carried){if(!c.cur){c.cur=V3(0,0,0);c.curT=0;}c.curT-=dt;if(c.curT<=0){c.curT=WHIRL.on&&Math.abs(c.pos.x-WHIRL.x)+Math.abs(c.pos.z-WHIRL.z)<WHIRL.rc*6?0.08:0.4+SIMR()*0.2;currentAt(c.pos.x,c.pos.z,c.pos.y,c.cur);}c.pos.addScaledVector(c.cur,dt*sub);if(dp<120&&c.pos.y>TIDE-ORB_D&&!d.surface)c.pos.addScaledVector(orbitAt(c.pos.x,c.pos.y,c.pos.z,groundAt(c.pos.x,c.pos.z)+d.size*0.5,ORBV),dt*sub);} // v11.383: the waves move it as they move the player
    let pad=null;if(dp<200&&!d.ghost&&!perched(c))pad=c.long?bodyPush(c.pos,c.vel,c.g.quaternion,c.g.scale.x*0.6,c.g.scale.x*0.42,c.g.scale.x*0.3):bodyPush(c.pos,c.vel,c.g.quaternion,d.size*0.75,d.size*0.35,d.size*0.28); // v11.507: a long body is pushed by its head, and its links find their own way (physics.js); by the whole of its length it stood a metre off every rock and could not lie in a gap
    {const lw=(c.sink<1||(c.state==='rest'&&c.lay>0))?lieAt(c)/bodyClear(d):c.gz===null?1:feedLow(c);if(c.low!==lw){const s=LIE.rise*dt/bodyClear(d);c.low=lw>c.low?Math.min(lw,c.low+s):Math.max(lw,c.low-s);}} // v11.481 (LIE): to v11.480 the clearance was c.sink's at once, and a buried body stood up out of the sand in one step
    const fh=floorAt(c.pos.x,c.pos.z,c.pos.y)+(d.clear!==undefined?d.clear:d.size*0.35)*c.low;c.grounded=false;if(c.pos.y<fh){c.pos.y=fh;if(c.vel.y<0)c.vel.y*=-0.15;c.grounded=true;}if(d.deepY!==undefined&&c.pos.y<d.deepY&&!c.held){c.pos.y=d.deepY;if(c.vel.y<0)c.vel.y=0;} /* deepY (v11.223): a gas-chambered body is held above the depth its chambers flood at (derive; the person, 23 Nov 2026: no exceptions) — a held one goes where its holder takes it */ // clear: how high the origin sits over the floor (a buried trap sits low). v11.92 tried the body's own radius (a ridge hangs 3 m up on 0.35 × size, its mouth over a floor prey's head) and wedged it in the floor's rocks: the lunge pitches down instead
    if(d.surface){c.pos.y=waveH(c.pos.x,c.pos.z)+(d.ys||0);c.vel.y=0;c.grounded=false;} // a float: on the wave, always (the sailers)
    if(pad){c.grounded=true;loadPad(pad,clamp(d.size*0.3/pad.r,0.02,0.5));} // a fish that lands on a lily pad lies on it (and flops off)
    // beached: a swimmer lies still, then flops downhill for the sea
    if(c.grounded&&sub<0.5&&!d.legs){c.vel.x*=Math.exp(-5*dt);c.vel.z*=Math.exp(-5*dt);c.flopT-=dt;
      if(c.flopT<=0){c.flopT=srnd(0.7,1.3);const gx=groundAt(c.pos.x+1,c.pos.z)-groundAt(c.pos.x-1,c.pos.z),gz=groundAt(c.pos.x,c.pos.z+1)-groundAt(c.pos.x,c.pos.z-1),gl=Math.hypot(gx,gz)||1;
        c.vel.x+=-gx/gl*3.4+srnd(-0.5,0.5);c.vel.z+=-gz/gl*3.4+srnd(-0.5,0.5);c.vel.y=3.6+d.size*0.25;}}
    const wet=sub>0.5;if(wet!==c.wet){if(dp<160&&Math.abs(c.vel.y)>2.5)splash(c.pos,Math.abs(c.vel.y)*(0.5+d.size*0.12));c.wet=wet;}
    c.pos.x=worldX(c.pos.x,12);c.pos.z=worldZ(c.pos.z,12);
    if(!d.noOrient){const sh=c.shook||0;if(sh){_q.setFromAxisAngle(UP,-sh);c.g.quaternion.multiply(_q);c.shook=0;} // the shake (v11.93, combat.js holderWork): last frame's head yaw taken off before the facing is steered, and this frame's put on after — a yaw about the body's own up, composed on the facing, never fought by it
      if(perched(c)){c.lay=0;perchPose(c,1-Math.exp(-3*dt));}else if(lies(c,fh))layDown(c,dt);
      else if((c.lay=0,c.face)&&!(c.commitT>0||c.strikeT>0&&!(d.role==='trap'&&c.wpn!==null&&c.wpn.ph<3))){ /* v11.511: cocked, a trap goes on turning to what is coming to it; it kept the way it had at the end of its tell, and what passed over was behind its claws as they shut */ _m.lookAt(c.face,c.pos,UP);_q.setFromRotationMatrix(_m);const r=(d.turn||2)*(c.turnK||1)*dt;turnTo(c.g.quaternion,_q,r*(c.pivotT>0?PIVOT.rate:2),r*TURN_CAP);}
      else if(c.face&&(c.face.x-c.pos.x)*c.vel.x+(c.face.y-c.pos.y)*c.vel.y+(c.face.z-c.pos.z)*c.vel.z>0){_m.lookAt(c.face,c.pos,UP);_q.setFromRotationMatrix(_m);const r=(d.turn||2)*(c.turnK||1)*TURN_STRIKE*dt;turnTo(c.g.quaternion,_q,r,r*0.5);} // in a strike the head snaps to the point (TURN_STRIKE, v11.92): the mouth dips to a prey under it — until the body is past it (v11.481: to v11.480 the head swung back after the point it had missed, a lash's right round, and whipped forward again when the strike was over) // turning to a thing (the tell, the watcher's stare)
      else if(c.vel.lengthSq()>0.02&&!c.clasp&&!(c.stun>0)&&!(c.hold&&T2.set(0,0,1).applyQuaternion(c.g.quaternion).dot(c.vel)<0)){T2.copy(c.pos).add(c.vel);_m.lookAt(T2,c.pos,UP);_q.setFromRotationMatrix(_m);const r=(d.turn||2)*(c.turnK||1)*(c.hold?kgOf(c)/(kgOf(c)+kgOf(c.hold.b)):1)*dt,st=c.turnedF===frameNo,s=d.top?clamp(c.vel.length()/d.top,TURN_MIN,1):1;turnTo(c.g.quaternion,_q,r*(st?TURN_FACE:s),r*(st?TURN_CAP:s));} // v11.92: a body steered by seekTurn already turns its velocity at its rate, so its facing follows the velocity TURN_FACE times faster (it points where it goes; the lunge's low steering is seekTurn's); holding, the pair turns by the holder's share of its mass // v11.92: in the committed lunge the steering is STRIKE.steer of the rate (it overshoots a dodge); holding, the pair turns by the holder's share of its mass; and one that hauls what it holds backwards keeps its face to it (v11.486: it would come about to look where it went); and one knocked senseless goes the way it lay (v11.500: thrown by a blow, it came about in a quarter of a second to look where it was going) // v11.71: d.turn is the rate at the top speed (derive); a turn is speed over a radius that goes as the length, so an ambling body comes round at its pace's share of it, floored at TURN_MIN
      const sy=c.shakeYaw||(Math.abs(sh)>0.004?sh*Math.exp(-3*dt):0);if(sy){_q.setFromAxisAngle(UP,sy);c.g.quaternion.multiply(_q);c.shook=sy;}} // v11.481: what is left of the shake when it lets go dies away (it was dropped in a frame)
    c.g.position.copy(c.pos);if(CG.on)cgMove(c); // its square in the scans' grid, now that it has moved (CG)
    // the action state the anim reads: the tell and the strike are set by the behaviours above and let go here
    const st=c.st;if(c.tellT<=0&&c.strikeT<=0){st.tell*=Math.exp(-4*dt);st.strike*=Math.exp(-7*dt);if(d.role==='ambush'&&c.state!=='lunge')st.strike*=Math.exp(-7*dt);}st.jet=c.state==='chase'&&d.jetter===true;if(c.jt!==null){st.mant=FX.jet?c.jt:null;if(!st.jet)jetRest(c,dt);}st.turn=c.turnV||0;st.acc=c.accV||0;st.low=c.lay>0||perched(c)?1:0;st.dist=dp;st.limb=c.wpn!==null&&c.wpn.on;
    const vis=dp<c.lodFar;c.g.visible=vis;
    if(vis){visibleCreatures++;if(dp<SEEN_R&&mode==='play')seeSpec(c.kind);if(dp>=c.lodNear&&SCHOOL_INST.on&&d.role==='boid'&&!c.hold&&!c.held&&siPush(c))setLOD(c,2);else if(dp<c.lodNear){setLOD(c,0);if(d.filter>0)st.sv+=((c.state==='filter'?0:1)-st.sv)*Math.min(1,0.8*dt);if(c.anim)c.anim(t+c.t0,Math.min(4,c.vel.length()/(d.size*0.5)),st);T4.set(0,0,1).applyQuaternion(c.g.quaternion);bodyPose(c,dt,Math.atan2(T4.x,T4.z));}else setLOD(c,1);} // bodyPose (fx.js, v11.53): squash and stretch, banking, the stun's list // seen within SEEN_R (save.js, v11.47): the creator's parts
    if(vis&&dp<c.lodNear&&c.lod===0)simList.push(c);
    if(vis&&dp<c.nearR)near.push(c);
  }
  CG.on=false; // the contact and the holds move bodies from here: the grid is the loop's (CG)
  // contact: bodies near the player push apart by their actual shapes (the player among them), the player is kept out
  // of every arm and tail near it, then the arms and tails of everything at near LOD are simulated against the bodies.
  for(const c of near){c.g.updateMatrix();worldShapes(c);c.shapeF=frameNo;if((c.def.role==='ambush'&&c.state==='sit'&&!c.def.upright)||c.def.role==='trap'||(c.dead&&c.corpse.rest))c.mass=1e6;else c.mass=c.mass0;}
  const P=player,live=mode==='play'&&!P.dead&&CRV.mv==='';let heldBy=0;bodies.length=0;for(const c of near)bodies.push(c);if(live)bodies.push(P);
  resolveBodies(bodies);
  weaponsStep(dt0); // v11.500 (weapons.js): the drawn weapons where they are now, and what they met on the way
  updateHolds(dt0); // the holds' ropes (combat.js, v11.31): after the bodies have pushed apart, before the arms are simulated
  if(live)for(const c of near){if(c.chainW&&c.chainW.length&&c.pos.distanceTo(P.pos)<c.reach+2&&c.target!==P&&(c.alive||c.dead)&&!(P.hold&&P.hold.b===c))sphereOutOf(P.pos,0.75,P.vel,c.chainW);} // not out of the tail of what you hold or have swallowed this step (v11.506: a fish brought to the mouth stopped an arrow dead), nor of the arms that hold you (v11.92: the joint keeps you at the beak), nor (v11.184) out of the limbs of a hunter reaching for you — they are pushed off your body (simChain) and their touch is the bite or the grab (combat.js landsOn); to v11.183 the reaching petals and arms shoved you clear first
  for(const c of near){c.g.position.copy(c.pos);}
  for(const c of simList){if(near.indexOf(c)<0){c.g.updateMatrix();worldShapes(c);c.shapeF=frameNo;}stepRigs(c,bodies,dt0);if(c.grab===P&&c.holding)heldBy++;}
  if(heldBy)P.heldT=0.2;
  phoStep(dt0); // v11.229 (fx.js): the lit animals' hold, cloud, dark and flee in the step, whatever the effects list says
  siEnd(); // the schools' instanced bakes (v11.168): this frame's count
}
