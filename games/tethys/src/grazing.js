// grazing.js — what eats what grows or lies on the ground does it where you can see it (v11.497, EATING.md §4). The person, 31 December 2026: "Eating is unclear, like what the
// larger fatter fish are eating, it's needing some kind of visual or something".
// To v11.487 a grazer had no way of feeding at all: it swam from place to place at half its speed over what it eats, and nothing on the ground was any different for it. By the rules
// it still takes nothing (no number of a grazer's food is kept: how many of them a place holds is the ledger's, ecology.js), so all of this is what is seen and nobody's food changes.
// Near the player (GRAZ.see) it goes to a plant that is there, or to the sand or the rock; its head goes down till its mouth is at it; it works in bites or rasps, each at its own beat;
// bits and dust come off where the mouth is and settle; its head comes up and it swallows; it goes a length on and begins again. A bitten plant is shorter (CROPS), the bare rock paler and
// the sand furrowed (MARKS), for as long as you are near.
const GRAZ={see:90,far:105, // m from the player within which it begins, and past which it leaves off (it wanders, as before)
  seen:75, // m within which bits, dust and marks are made
  reach:9, // m, and its own length, within which it looks for the next plant
  apart:1.1, // × its length: how near another of its kind may be at its own meal
  steep:0.6, // the steepest ground it feeds on
  go:0.6, // × its speed: the way from one meal to the next
  arrive:0.12, // m short of its place at which it is there
  lost:7, // s without getting there before it tries another
  rest:[5,10], // s it goes about between one spell of feeding and the next, and
  spell:[8,14], // the meals in a spell
  rate:9,cap:1.5, // how fast its head goes down and comes up (/s, rad/s for a 2 m body; slower for a longer)
  near:0.2,late:2, // m from its food within which its mouth shuts on it, and s it is waited for with the mouth open (v11.506: to v11.497 it bit on its beat, and as much as 0.6 m short)
  tug:0.34, // m it jerks back with the leaves in its mouth
  dip:0.75, // rad: as far down as it goes
  out:5}; // m: at low water, a home no deeper under the tide than this has wet sand near enough to walk out to
// How each kind does it. eats: crop (the weeds, a bite at a time), film (what grows on the rock, scraped), pick (grains off the ground), furrow (sand through its mouth, walking), sweep (a row
// of combs through the mud, walking). t: s a bite; n: how many at one place; lift: how far its head comes up with it (rad); shake: how far it turns with it; on: how far it goes in one furrow (m) and sp how fast;
// w: half the width of the mark it leaves (m); low: how far under its mouth its tool reaches (m); bit: how big the pieces are (m); gulp: s it takes to swallow, its head up
const GRAZE={
  grazer:{eats:'crop',t:1.5,n:[3,5],lift:0.3,shake:0.1,on:0,sp:0,w:0.5,low:0,bit:0.13,leaf:1.8,gulp:1.8},
  rasp:{eats:'film',t:0.95,n:[9,15],lift:0.05,shake:0.05,on:0.5,sp:0.03,w:0.13,low:0,bit:0.02,gulp:0.6},
  wedge:{eats:'film',t:0.55,n:[7,12],lift:0.03,shake:0.05,on:0.3,sp:0.03,w:0.09,low:0.02,bit:0.018,gulp:0.6},
  cinder:{eats:'film',t:0.65,n:[6,10],lift:0.12,shake:0.06,on:0.35,sp:0.035,w:0.13,low:0.06,bit:0.025,gulp:0.7},
  scuttle:{eats:'pick',t:0.45,n:[5,9],lift:0.04,shake:0.03,on:0,sp:0,w:0.07,low:0.03,bit:0.02,gulp:0.5},
  picker:{eats:'pick',t:0.65,n:[3,6],lift:0.05,shake:0,on:0,sp:0,w:0,low:0,bit:0.022,gulp:0.6},
  gleaner:{eats:'pick',t:0.9,n:[4,7],lift:0.1,shake:0.04,on:0,sp:0,w:0,low:0.12,bit:0.03,gulp:0.9},
  plough:{eats:'furrow',t:0.8,n:[1,1],lift:0,shake:0.04,on:5,sp:0.3,w:0.21,low:0,bit:0.02,gulp:1},
  tread:{eats:'sweep',t:2.2,n:[1,1],lift:0,shake:0.03,on:13,sp:0.55,w:1.8,low:0.6,bit:0.07,gulp:2.6}};
const SQUAT={tread:0.93,plough:0.8,cinder:0.9}; // of its height off the ground while it feeds, walking: tilted alone, the tread's combs hung a hand over the sand and its hind legs stood half a metre off it, and the plough went down a slope on its nose (test/rest.js)
/** how high it stands at its food (×; updateCreatures' c.low, eased there) */
function feedLow(c){const G=c.gz,s=G!==null&&G.st===2&&G.f>=frameNo-2?SQUAT[c.kind]:undefined;return s===undefined?1:s;}
const CROP_ID=['turf','wisp','strap','paddle','tress','grape','coin','chain']; // what a cropper crops: the weeds and nothing else. The reef's animals, the crusts, the stalk forest and its young are not on it
/** what a grazer near the player carries (Creature.gz, null till it first feeds there): the place it is at or going to, and how far on it is */
class Meal{constructor(c){this.st=0;this.f=-9; // st: 0 none, 1 going to it, 2 at it, 3 swallowing; f: the step it was last at it
  this.s=(Math.floor(c.t0*1e5)^0x5bd1e995)>>>0; // its own draws: none are taken from the sim's (srnd), so what is near the player and what is not does not shift the rest
  this.x=0;this.y=0;this.z=0;this.top=0; // the place on the ground, and how high over it the mouth goes
  this.P=null;this.b=null;this.k=0;this.rec=-1; // the plant: its pool, its block, which of the block; its record in CROPS
  this.ph=0;this.late=0;this.n=0;this.beat=1;this.t=0;this.left=0;this.wait=0;this.d0=0; // through the bite; s it has waited for its mouth to be there; bites to go; its beat (× the kind's); a clock; meals left in the spell; s till it looks again; the distance it had to go
  this.hx=0;this.hz=1;this.done=0; // the way a furrow goes, and how much of it is behind
  this.part=0; // how far its bulk has left off pushing the weeds aside (feedPart)
  this.r=0;this.g=0;this.bl=0;this.sub=0;this.tone=new Float64Array(6); // the ground's colour there; how much of it is rock; as sand and as rock
  this.mk=-1;this.mx=0;this.mz=0;this.mdx=0;this.mdz=0;this.face=V3();}} // the mark it is making, and where a furrow's last piece ended and which way
function gzRnd(G){G.s=(Math.imul(G.s,1664525)+1013904223)>>>0;return G.s/4294967296;}
// how far its head must go down for its mouth to be h over the ground (rad), and (GRZ_R) how far ahead of its middle the mouth is then
let GRZ_R=0;
function dipFor(c,h){const g=gripOf(c),s=c.g.scale.x,y=g?g.at[1]*s:0,z=g?Math.max(g.at[2]*s,0.05):c.def.size*0.45,R=len3(y,z,0),ph=Math.atan2(y,z),p=g?clamp(ph-Math.asin(clamp((h-bodyClear(c.def)*c.low)/R,-0.95,0.95)),0,GRAZ.dip):0;GRZ_R=R*Math.cos(ph-p);return p;}
// A body pushes the weeds aside (physics.js updateDisturbers), a grazer's by two metres and more all round its nose: it ate at a bare place, its food bent away from its mouth (the first pictures of this).
// 1 while it has its head down to a plant, or nearly at one; 0 as it swims. Once a frame, for the nearest six
function feedPart(c,dt){const G=c.gz,at=G.st>1||G.st===1&&G.P!==null&&G.d0<2.5?1:0;G.part+=(at-G.part)*Math.min(1,2.2*dt);if(Math.abs(at-G.part)<0.002)G.part=at;return G.part;}
// ---------- the plants ----------
// The blocks of a cell that hold a weed (chunks.js: a species' pool, a block a tile), found once a cell. A block stays the same object however its pool is packed, so a plant is a block and a number in it
const FODDER=new WeakMap();
function fodderOf(ch){let A=FODDER.get(ch);if(A&&A.n===ch.pooled.length)return A.b;const b=[];for(const P of ch.pooled){if(!P.f||CROP_ID.indexOf(P.f.id)<0||b.some(q=>q.P===P))continue;for(const q of P.blocks)if(q.ch===ch)b.push({P:P,b:q});}A={n:ch.pooled.length,b:b};FODDER.set(ch,A);return b;}
// three plants in ten are ever eaten, the same ones each time, by their number in their tile: a herd that stays in one spot leaves seven of every ten round it as they grew
function sweet(ch,k){let h=Math.imul(ch.i,73856093)^Math.imul(ch.j,19349663)^Math.imul(k+1,83492791);h=Math.imul(h^(h>>>15),2246822519);return ((h^(h>>>13))>>>0)<CROP.share*4294967296;}
// where the leaves are on one of a species' three shapes (grow.js: all three are in its mesh, and `vid` says which a vertex is of), found once a shape: LEAF_N places on it, x y z, and how big it looks. By its whole mesh
// a runner that lies on the ground was two metres high, and a mouth came down beside it
const LEAF_N=10,LEAVES=new WeakMap(),LEAF_P=V3();
function leavesOf(P,v){const g=P.im.geometry;let L=LEAVES.get(g);if(!L){L=[null,null,null];LEAVES.set(g,L);}v=clamp(Math.round(v),0,2);if(L[v])return L[v];const p=g.attributes.position.array,d=g.attributes.vid?g.attributes.vid.array:null,A=[];let top=0,w=0;
  for(let i=0;i<p.length/3;i++)if(!d||Math.abs(d[i]-v)<0.5){top=Math.max(top,p[i*3+1]);w=Math.max(w,Math.abs(p[i*3]),Math.abs(p[i*3+2]));}
  for(let i=0;i<p.length/3;i++)if((!d||Math.abs(d[i]-v)<0.5)&&p[i*3+1]>top*0.5)A.push(i);const at=new Float32Array(LEAF_N*3);for(let k=0;k<LEAF_N&&A.length;k++){const i=A[Math.floor((k+0.5)/LEAF_N*A.length)];at[k*3]=p[i*3]*0.92;at[k*3+1]=p[i*3+1];at[k*3+2]=p[i*3+2]*0.92;}
  return L[v]={top:top,big:Math.max(top,w*1.3),at:at};}
function varOf(P,n){const a=P.im.geometry.attributes.aVar;return a?a.array[n]:0;}
// is another of its kind at a meal within r of a place
function mealTaken(c,x,z,r){for(const o of c.chunk.creatures){const G=o.gz;if(o===c||o.kind!==c.kind||!G||G.f<frameNo-3||G.st===0)continue;const dx=G.x-x,dz=G.z-z;if(dx*dx+dz*dz<r*r)return true;}return false;}
// the best plant for it: near, ahead of it rather than behind, not one already bitten down, its neighbours apart. True if there is one (G.P, b, k, and the place)
function findPlant(c,G){const ch=chunkAt(c.pos.x,c.pos.z);if(!ch)return false;const d=c.def,R=GRAZ.reach+d.size,px=c.pos.x,pz=c.pos.z,ox=ORIGIN.x,oz=ORIGIN.z,q=c.g.quaternion,fx=2*(q.x*q.z+q.w*q.y),fz=1-2*(q.x*q.x+q.y*q.y),near=noseD(c)+0.3,hr=(d.home||30)+R;let best=1e9;
  for(const F of fodderOf(ch)){const b=F.b;if(px<b.x0-R||px>b.x1+R||pz<b.z0-R||pz>b.z1+R)continue;const M=F.P.im.instanceMatrix.array;
    for(let k=0;k<b.count;k++){const i=(b.start+k)*16,x=M[i+12]+ox,z=M[i+14]+oz,dx=x-px,dz=z-pz,d2=dx*dx+dz*dz;if(d2>R*R)continue;const dd=Math.sqrt(d2),ah=(dx*fx+dz*fz)/(dd||1);let w=Math.abs(dd-near)*(dd<near?2.5:1)-ah*3+gzRnd(G)*2.5+Math.max(0,1.5-leavesOf(F.P,varOf(F.P,b.start+k)).big*M[i+5])*4;if(w>=best)continue; // a big one rather than a tuft: what it eats is to be seen
     
      const y=M[i+13],h0=groundAt(x,z);if(h0>-1.2||Math.abs(y-h0)>0.5)continue;const hx=x-c.home.x,hz=z-c.home.z;if(hx*hx+hz*hz>hr*hr)continue;
      if(!sweet(b.ch,k)||cropped(b,k))continue;if(mealTaken(c,x,z,d.size*GRAZ.apart))continue;if(Math.abs(groundAt(x+0.8,z)-h0)+Math.abs(groundAt(x,z+0.8)-h0)>GRAZ.steep)continue;
      best=w;G.P=F.P;G.b=b;G.k=k;G.x=x;G.y=h0;G.z=z;}}
  if(best>=1e9){G.P=null;G.b=null;return false;}
  const n=G.b.start+G.k,i=n*16,M=G.P.im.instanceMatrix.array,L=leavesOf(G.P,varOf(G.P,n)).at,q3=Math.floor(gzRnd(G)*LEAF_N)*3,a=L[q3],h=L[q3+1],e=L[q3+2]; // one of its leaves
  G.x=M[i]*a+M[i+4]*h+M[i+8]*e+M[i+12]+ox;G.z=M[i+2]*a+M[i+6]*h+M[i+10]*e+M[i+14]+oz;G.y=groundAt(G.x,G.z);G.top=clamp(M[i+5]*h*0.7,0.05,0.42); /* in among its leaves, and low: the head comes down to its food however tall that is */ return true;}
// a place on the ground for one that scrapes it or sifts it: hard for a scraper, loose for a sifter. A few tries a look
function findGround(c,G,K){const d=c.def,q=c.g.quaternion,a0=Math.atan2(2*(q.x*q.z+q.w*q.y),1-2*(q.x*q.x+q.y*q.y)),walk=K.eats==='furrow'||K.eats==='sweep',L=walk?K.on:d.size*(0.3+gzRnd(G)*0.8)+0.2,hx0=c.pos.x-c.home.x,hz0=c.pos.z-c.home.z,back=hx0*hx0+hz0*hz0>(d.home||30)*(d.home||30);
  for(let k=0;k<5;k++){const a=(back&&k===0?Math.atan2(-hx0,-hz0):a0)+(gzRnd(G)-0.5)*(walk?0.9:1.6)*(1+k*0.6),sx=Math.sin(a),cz=Math.cos(a),r=L+(walk?0:noseD(c)||d.size*0.45),x=c.pos.x+sx*r,z=c.pos.z+cz*r,h=groundAt(x,z);
    if(h>TIDE-0.4||Math.abs(h-groundAt(c.pos.x,c.pos.z))>GRAZ.steep*r||Math.abs(groundAt(x+0.7,z)-h)+Math.abs(groundAt(x,z+0.7)-h)>GRAZ.steep)continue;
    const ch=chunkAt(x,z);if(!ch)continue;const s=ch.f(x,z)[FI.sub];if(walk?s>0.5:K.eats==='film'&&d.role==='graze'&&c.kind!=='cinder'&&s<0.45)continue;if(mealTaken(c,x,z,d.size*GRAZ.apart))continue;
    G.P=null;G.b=null;G.x=x;G.y=h;G.z=z;G.hx=sx;G.hz=cz;G.top=0;return true;}
  return false;}
// ---------- a step of it ----------
// True while it is at it (updateGrazer: before it would wander)
function browse(c,dt){const K=GRAZE[c.kind];if(!K)return false;let G=c.gz;const on=G!==null&&G.st!==0,dp=c.pos.distanceTo(player.pos);if(dp>(on?GRAZ.far:GRAZ.see)||c.sub<0.9||c.hold||c.held>0){if(on)mealEnd(c);return false;}
  if(G===null){G=c.gz=new Meal(c);G.beat=0.82+0.36*gzRnd(G);G.wait=gzRnd(G)*2.5;G.left=2+Math.floor(gzRnd(G)*8);}
  if(G.st===0){if(c.def.tidal&&(c.wander.y>TIDE||CK.hi<TIDEW.lo&&groundAt(c.home.x,c.home.z)>TIDE-GRAZ.out))return false; /* a scuttle on its way out to the sand the tide has left (TIDEW), or with that sand near its home and yet to find a way, does not stop under water to eat */G.wait-=dt;if(G.wait>0)return false;if(G.left<=0){G.left=Math.round(lerp(GRAZ.spell[0],GRAZ.spell[1],gzRnd(G)));G.wait=lerp(GRAZ.rest[0],GRAZ.rest[1],gzRnd(G));return false;} // a spell of it, then a way on: wander's
    if(K.eats==='crop'?!findPlant(c,G)&&!(gzRnd(G)<0.5&&findGround(c,G,K)):!findGround(c,G,K)){G.wait=1+gzRnd(G);return false;}
    G.st=1;G.t=0;G.d0=1e9;G.rec=-1;G.mk=-1;}
  G.f=frameNo;const p=c.pos,v=c.vel,d=c.def,walk=K.eats==='furrow'||K.eats==='sweep',sl=Math.pow(2/Math.max(d.size,0.5),0.4),want=dipFor(c,G.top+K.low),R=GRZ_R;
  const settle=()=>{v.y-=(v.y+0.5)*Math.min(1,4*dt);};
  if(G.st===1){const dx=G.x-p.x,dz=G.z-p.z,far=Math.sqrt(dx*dx+dz*dz);G.t+=dt;c.dip+=(0-c.dip)*Math.min(1,3*dt);
    if(walk){mealBegin(c,G,K);G.hx=dx/(far||1);G.hz=dz/(far||1);return true;} // it begins where it stands
    const go=far-R;if(go>GRAZ.arrive){if(go<G.d0-0.15){G.d0=go;G.t=0;}if(G.t>GRAZ.lost){mealEnd(c);return false;}
      const k=(far-R)/(far||1),sp=Math.min(d.speed*GRAZ.go,0.22+go*0.8);BP.set(p.x+dx*k,groundAt(p.x+dx*k,p.z+dz*k)+bodyClear(d)*(d.legs?c.low:1),p.z+dz*k);if(go>3&&!d.legs)BP.y+=Math.min(0.6,(go-3)*0.15);seek(c,BP,sp,dt,go<1?3:1.6);if(d.legs)settle();if(go<1.2){G.face.set(G.x,G.y,G.z);c.face=G.face;}else if(c.face===G.face)c.face=null;return true;}
    {const q=c.g.quaternion,fx=2*(q.x*q.z+q.w*q.y),fz=1-2*(q.x*q.x+q.y*q.y),l=Math.sqrt(fx*fx+fz*fz)||1;if(((fx*dx+fz*dz)/(l*(far||1))<0.94||p.y>groundAt(p.x,p.z)+bodyClear(d)*c.low+0.12)&&G.t<GRAZ.lost){G.face.set(G.x,G.y,G.z);c.face=G.face;const e=clamp((far-R)*1.4,-0.24,0.24)/(far||1),kv=Math.min(1,4*dt);v.x+=(dx*e-v.x)*kv;v.z+=(dz*e-v.z)*kv;settle();return true;}} // its belly is down and its face to it before it bites
    mealBegin(c,G,K);}
  G.t+=dt;
  if(G.st===2){const T=K.t*G.beat,p0=G.ph;G.ph+=dt/T;
    if(walk){const s=smooth(0,0.8,G.t)*(0.75+0.25*Math.sin(G.ph*TAU)),sp=K.sp*G.beat*s,ex=p.x+G.hx*6,ez=p.z+G.hz*6;BP.set(ex,p.y,ez);v.x+=(G.hx*sp-v.x)*Math.min(1,2.5*dt);v.z+=(G.hz*sp-v.z)*Math.min(1,2.5*dt);settle();G.face.copy(BP);c.face=G.face;G.done+=sp*dt;
      mealDip(c,want,sl,dt);c.st.strike=Math.max(c.st.strike,0.35+0.25*Math.sin(G.ph*TAU));if(G.ph>=1)G.ph-=1;c.shakeYaw=K.shake*Math.sin(G.ph*TAU)*smooth(0,0.8,G.t); /* v11.506: come into, not begun part of the way over */
      if(K.w>1)mealSweeps(c,G,K,p0,R);else mealWalks(c,G,K,p0,R);
      if(G.done>K.on||Math.abs(groundAt(p.x+G.hx*(R+0.6),p.z+G.hz*(R+0.6))-groundAt(p.x,p.z))>GRAZ.steep*(R+0.6)||(G.t>2&&(frameNo+c.par)%16===0&&mealBlocked(c,G,K))){G.st=3;G.t=0;c.shakeYaw=0;}
      return true;}
    // standing at it: kept at arm's length from the place, its face to it
    if(p0<0.35&&G.ph>=0.35&&G.late<GRAZ.late){const q=c.g.quaternion,fx=2*(q.x*q.z+q.w*q.y),fz=1-2*(q.x*q.x+q.y*q.y),l=R/(Math.sqrt(fx*fx+fz*fz)||1);if(hyp2(p.x+fx*l-G.x,p.z+fz*l-G.z)>GRAZ.near){G.ph=p0;G.late+=dt;}} // its mouth is not there yet
    const dx=G.x-p.x,dz=G.z-p.z,far=Math.sqrt(dx*dx+dz*dz)||1,tg=K.eats==='crop'?smooth(0.43,0.5,G.ph)*(1-smooth(0.66,0.94,G.ph)):0,e=clamp((far-R-GRAZ.tug*tg)*(tg>0?5:1.4),tg>0?-0.9:-0.24,0.3),kv=Math.min(1,(tg>0?11:4)*dt);v.x+=(dx/far*e-v.x)*kv; /* tg: it has hold of it and pulls back */v.z+=(dz/far*e-v.z)*kv;settle();G.face.set(G.x,G.y,G.z);c.face=G.face;if(far>R+1.6){mealEnd(c);return false;} // pushed off it
    const ph=G.ph,dn=smooth(0,0.3,ph)*(1-smooth(0.5,0.72,ph)),up=smooth(0.5,0.7,ph)*(1-smooth(0.76,0.94,ph));mealDip(c,want+0.05*dn-K.lift*up,sl,dt);
    c.st.strike=Math.max(c.st.strike,ph<0.36?smooth(0.02,0.24,ph):ph<0.46?1-smooth(0.36,0.46,ph):0.08);
    c.shakeYaw=ph>0.42&&ph<0.8?K.shake*Math.sin((ph-0.42)/0.38*TAU*(K.eats==='crop'?1.5:1))*smooth(0.42,0.5,ph)*(1-smooth(0.72,0.8,ph)):0;
    if(p0<0.42&&ph>=0.42){G.late=0;G.n--;mealBite(c,G,K);}
    if(ph>=1){G.ph=0;if(K.eats==='crop'&&!G.P){const q=0.34/far;G.x+=dx*q;G.z+=dz*q;G.y=groundAt(G.x,G.z);} /* no weed here: it scrapes the green off the ground, on and on, a track as wide as its mouth */ else if(K.on>0&&K.sp>0){const q=T*K.sp*(0.6+gzRnd(G)*0.8),a=(gzRnd(G)-0.5)*1.2;G.x+=(dx*Math.cos(a)-dz*Math.sin(a))/far*q;G.z+=(dz*Math.cos(a)+dx*Math.sin(a))/far*q;G.y=groundAt(G.x,G.z);} // it creeps on over the rock
      if(G.n<=0){G.st=3;G.t=0;c.shakeYaw=0;}}
    return true;}
  // its head comes up, and it swallows
  const T=K.gulp*G.beat,u=G.t/T,kv=Math.min(1,3*dt);v.x-=v.x*kv;v.z-=v.z*kv;settle();mealDip(c,want*0.35*(walk?0.5:1),sl,dt);c.st.strike=Math.max(c.st.strike,0.5*Math.max(0,Math.sin(u*Math.PI*3))*(1-u*0.5));if(G.t-dt<T*0.12&&G.t>=T*0.12)mealGulp(c,G,K);
  if(u>=1){G.left--;c.face=null;G.st=0;G.wait=0.1+gzRnd(G)*0.8;if(G.left>0)G.wait*=0.4;}
  return true;}
function mealDip(c,a,sl,dt){const e=(a-c.dip)*(1-Math.exp(-GRAZ.rate*sl*dt)),m=GRAZ.cap*sl*dt;c.dip+=clamp(e,-m,m);}
function mealBegin(c,G,K){G.st=2;G.t=0;G.ph=gzRnd(G)*0.3;G.n=Math.round(lerp(K.n[0],K.n[1],gzRnd(G)));G.done=0;G.mk=-1;if(c.pos.distanceTo(player.pos)<GRAZ.seen)groundTone(G,G.x,G.z);}
// a step it was not at it: a fright, a rest, a body to eat, the player gone (updateCreatures, each living animal each step)
function mealEnd(c){const G=c.gz;G.st=0;G.wait=1+gzRnd(G)*2;G.P=null;G.b=null;c.shakeYaw=0;if(c.face===G.face)c.face=null;}
function mealTick(c,dt){if(c.gz.st!==0&&c.gz.f<frameNo-3)mealEnd(c);if(c.gz.st===0&&c.dip!==0){c.dip-=c.dip*Math.min(1,4*dt);if(Math.abs(c.dip)<0.002)c.dip=0;}}
function mealBlocked(c,G,K){const v=c.vel;if(v.x*G.hx+v.z*G.hz<K.sp*0.2)return true;const f=c.chunk&&chunkAt(c.pos.x,c.pos.z);if(!f)return true;const x=c.pos.x+G.hx*c.def.size*0.6,z=c.pos.z+G.hz*c.def.size*0.6;return f.f(clamp(x,f.x0,f.x0+CELL),clamp(z,f.z0,f.z0+CELL))[FI.sub]>0.55;}
// ---------- what is seen of it ----------
function groundTone(G,x,z){const s=sample(x,z,FX_S);G.sub=s.f[FI.sub];terrainColor(x,z,s.h,fixF(s.f,0),0,FX_TC,0);const c=FX_TC;G.r=c[0];G.g=c[1];G.bl=c[2];for(let i=0;i<6;i++)G.tone[i]=TC_G[i];}
const GRZ_C=[0,0,0],GRZ_D=[0,0,0],GRZ_P=V3();
function mealColor(G,K,k){if(G.P&&G.b){const C=G.P.im.instanceColor.array,i=(G.b.start+G.k)*3;GRZ_C[0]=(C[i]*1.08+0.03)*k;GRZ_C[1]=(C[i+1]*1.05+0.02)*k;GRZ_C[2]=(C[i+2]*1.08+0.02)*k;}else if(K.eats==='film'){GRZ_C[0]=G.r*0.7*k;GRZ_C[1]=(G.g*0.75+0.06)*k;GRZ_C[2]=G.bl*0.6*k;}else{GRZ_C[0]=G.r*k;GRZ_C[1]=G.g*k;GRZ_C[2]=G.bl*k;}return GRZ_C;}
function mealDust(G,x,y,z,n,sp){GRZ_D[0]=G.r*1.15+0.05;GRZ_D[1]=G.g*1.15+0.05;GRZ_D[2]=G.bl*1.1+0.05;fxEmit(0,x,y,z,n,sp,GRZ_D);}
// a bite lands: the plant is shorter, the rock paler; a few pieces, a little of the ground's own dust
function mealBite(c,G,K){const near=c.pos.distanceTo(player.pos)<GRAZ.seen&&c.g.visible;if(G.P)cropBite(G,c.pos.x,c.pos.z);if(!near)return;c.g.position.copy(c.pos);mouthOf(c,GRZ_P);const x=(GRZ_P.x+G.x)/2,z=(GRZ_P.z+G.z)/2,y=Math.max(G.y+0.05,Math.min(GRZ_P.y,G.y+G.top+0.1)),s=c.def.size,col=mealColor(G,K,1);
  if(K.eats==='crop'){const f=gapeOf(c)*0.9,bx=x+BM.x*f,bz=z+BM.z*f,T=K.t*G.beat;fxEmit(2,bx,y,bz,G.P?6:4,0.5,col);for(let i=0;i<(G.P?3:1);i++){const e=(i-1)*f*1.1;leafDrop(bx+BM.z*e,y+0.1,bz-BM.x*e,K.leaf*(0.3+Math.random()*0.2),col,0.5);}mealDust(G,x,G.y+0.12,z,G.P?0:5,0.35);
    if(G.P){const n=G.n>0?1.12:1.7;for(let i=0;i<3;i++)bitHang(c,K.leaf*(0.75+Math.random()*0.5),T*n*(0.85+Math.random()*0.3),mealColor(G,K,1.08),(i-1)*0.75+(Math.random()-0.5)*0.4);}else bitTo(x,y,z,K.bit*1.7,col,c);} // the leaves stand out of its mouth till the next bite
  else{if(K.eats==='film'||G.sub<0.6)mealDust(G,x,G.y+0.04,z,s>1?2:1,0.18);if(Math.random()<0.6)bitGreen(x,G.y+0.05,z,K.bit*(0.7+Math.random()*0.6),col,0.25);if(K.eats==='pick')bitTo(x,G.y+0.04,z,K.bit*1.3,col,c);}
  if(K.w>0&&(K.eats!=='crop'||!G.P||G.n===0)){if(G.mk<0||MARKS[G.mk].own!==c||K.eats==='crop'&&!G.P||K.on>0&&Math.random()<0.45)G.mk=markScrape(c,G,G.x,G.z,K.w*(0.75+Math.random()*0.5));else markMore(G.mk,1.12);}}
// a walker's: a piece of the furrow each length of it, sand out behind at each beat
function mealWalks(c,G,K,p0,R){if(c.pos.distanceTo(player.pos)>GRAZ.seen||!c.g.visible)return;const x=c.pos.x+G.hx*R,z=c.pos.z+G.hz*R,L=0.5;if(G.mk<0){G.mk=0;G.mx=x;G.mz=z;G.mdx=G.hx;G.mdz=G.hz;}
  const dx=x-G.mx,dz=z-G.mz,l=Math.sqrt(dx*dx+dz*dz);if(l>L){markFurrow(c,G,x,z,dx/l,dz/l,K.w*(0.9+Math.random()*0.2),l>L*3?0:1);G.mx=x;G.mz=z;G.mdx=dx/l;G.mdz=dz/l;if((frameNo&3)===0)groundTone(G,x,z);}
  if(Math.floor(p0*3)!==Math.floor(G.ph*3)){const o=(Math.random()-0.5)*2*K.w,b=c.def.size*0.16,y=groundAt(x,z)+0.1,e=c.def.size*0.75,tx=c.pos.x-G.hx*e+G.hz*o*0.6,tz=c.pos.z-G.hz*e-G.hx*o*0.6;GRZ_D[0]=G.r*0.78;GRZ_D[1]=G.g*0.8;GRZ_D[2]=G.bl*0.74;
    for(let i=-1;i<2;i+=2){const a=o*0.4+i*K.w*0.8;fxRoll(x-G.hx*b+G.hz*a,y+0.1,z-G.hz*b-G.hx*a,1,0.12,GRZ_D,G.hz*i*0.35,-G.hx*i*0.35);mealDust(G,x-G.hx*b+G.hz*a,y+Math.random()*0.15,z-G.hz*b-G.hx*a,4,0.5);}
    mealDust(G,tx,groundAt(tx,tz)+0.25,tz,4,0.35); /* what it has sifted goes out behind */ if(Math.random()<0.5)bitGreen(x+G.hz*o,y,z-G.hx*o,K.bit*(0.7+Math.random()*0.6),mealColor(G,K,1.1),0.4);if(Math.random()<0.4)bitTo(x+G.hz*o*0.6,y,z-G.hx*o*0.6,K.bit*1.4,mealColor(G,K,0.8),c);}}
// the big one's: sand rolls out from under its head on both sides and hangs behind it, and its combs leave their lines (LANES of them, side by side)
const K_SWEEP=c=>GRAZE[c.kind]!==undefined&&GRAZE[c.kind].eats==='sweep';
const LANES=Q.tier==='low'?3:5,LANE_L=1.8,ROLL_N=Q.tier==='low'?0.5:1;
function mealSweeps(c,G,K,p0,R){if(c.pos.distanceTo(player.pos)>GRAZ.seen||!c.g.visible)return;const x=c.pos.x+G.hx*R,z=c.pos.z+G.hz*R,sx=G.hz,sz=-G.hx;if(G.mk<0){G.mk=0;G.mx=x;G.mz=z;G.mdx=G.hx;G.mdz=G.hz;}
  const dx=x-G.mx,dz=z-G.mz,l=Math.sqrt(dx*dx+dz*dz);if(l>LANE_L){const ux=dx/l,uz=dz/l,ox=G.mx,oz=G.mz;for(let i=0;i<LANES;i++){const o=(i/(LANES-1)*2-1)*K.w*0.86;G.mx=ox+G.mdz*o;G.mz=oz-G.mdx*o;markFurrow(c,G,x+uz*o,z-ux*o,ux,uz,K.w/LANES*0.8,l>LANE_L*2.5?0:1);}G.mx=x;G.mz=z;G.mdx=ux;G.mdz=uz;groundTone(G,x,z);}
  if(Math.floor(p0*6)===Math.floor(G.ph*6))return;GRZ_D[0]=G.r*0.76;GRZ_D[1]=G.g*0.8;GRZ_D[2]=G.bl*0.74; /* what is under the sand is darker than its lit skin, or the cloud is not to be seen over it */ const y=groundAt(x,z)+0.3;
  for(let i=-1;i<2;i+=2){const o=K.w*(0.55+Math.random()*0.35)*i,b=Math.random()*0.8;fxRoll(x+sx*o-G.hx*b,y,z+sz*o-G.hz*b,8*ROLL_N,0.25,GRZ_D,sx*i*(1.2+Math.random()*1.3)-G.hx*0.35,sz*i*(1.2+Math.random()*1.3)-G.hz*0.35);} // out to each side
  {const e=c.def.size*(0.3+Math.random()*1.05),o=(Math.random()*2-1)*K.w*1.1,tx=c.pos.x-G.hx*e+sx*o,tz=c.pos.z-G.hz*e+sz*o;fxRoll(tx,groundAt(tx,tz)+0.35,tz,8*ROLL_N,0.3,GRZ_D,-G.hx*0.3,-G.hz*0.3);} // and what has gone through it, out behind
  mealDust(G,x+sx*(Math.random()*2-1)*K.w,y-0.1,z+sz*(Math.random()*2-1)*K.w,4,0.5);if(Math.random()<0.4){const o=(Math.random()-0.5)*K.w;bitGreen(x+sx*o,y,z+sz*o,K.bit*(0.7+Math.random()*0.6),mealColor(G,K,1.1),0.4);bitTo(x+sx*o*0.6,y,z+sz*o*0.6,K.bit*1.4,mealColor(G,K,0.8),c);}}
function mealGulp(c,G,K){if(c.pos.distanceTo(player.pos)>GRAZ.seen||!c.g.visible)return;c.g.position.copy(c.pos);mouthOf(c,GRZ_P);const col=mealColor(G,K,1);bitTo(GRZ_P.x,GRZ_P.y,GRZ_P.z,K.bit*(K.eats==='crop'?2:1.6),col,c);if(K.eats!=='film')fxEmit(K.eats==='crop'?2:0,GRZ_P.x,GRZ_P.y,GRZ_P.z,2,0.2,col);}
// a piece of a leaf cut loose: long and flat, it sinks slowly and turns over
function leafDrop(x,y,z,s,c,sp){if(bitLive>BIT_N*0.7)return;const b=bitDrop(x,y,z,s,c,sp);if(b){b.f=0.12;b.wd=0.42;b.life=3+Math.random()*4;}}
// a loose piece of what it is eating: out of the same bits a body's come from (eating.js), never more than leaves room for those, and soon down and gone
function bitGreen(x,y,z,s,c,sp){if(bitLive>BIT_N*0.7)return;const i=bitI;bitDrop(x,y,z,s,c,sp);for(let k=0;k<BIT_N;k++){const b=BITS[(i+k)%BIT_N];if(b.on===1&&b.age===0&&b.s===s){b.life=2+Math.random()*4;return;}}}
// ---------- a bitten plant ----------
// It is the plant itself that is shorter: its own instance in its species' pool, drawn as it was and no draw more. It grows back when you are away (CROP.back), or when its cell is let go, and
// is whole when you come again. How many may be short at once is fixed (CROP_N), of any stand no more than a share, and none is ever bitten below `min` of its height: a herd cannot strip a place
const CROP={min:0.5,step:0.16,share:0.3,ease:7,back:75,grow:1/90,lean:0.42,hold:0.28},CROP_N=Q.tier==='low'?80:220;
const CROPS=[];for(let i=0;i<CROP_N;i++)CROPS.push({P:null,b:null,k:0,x:0,y:0,z:0,wx:0,wz:0,f:1,to:1,lx:0,lz:0,px:0,pz:0,pull:0,t:0,own:null,grow:false,tg:0,away:false}); // tg: when it began to grow again; away: you are far off; px, pz, pull: how far over it is drawn while a mouth has hold of it, and for how much longer (s); x, y, z: its height as it stood; f: the share of it that stands, to: what that is coming to; lx, lz: how far it leans to the mouth
let cropLive=0,cropI=0;const CROP_AT=[];for(let i=0;i<6;i++)CROP_AT.push({P:null,k:0});
const CROP_SEEN={n:0}; // how many have been bitten, for the count (test/grazing.js, EATING.md §4)
function cropped(b,k){if(cropLive)for(const r of CROPS)if(r.b===b&&r.k===k)return true;return false;}
function cropBite(G,px,pz){let r=G.rec>=0?CROPS[G.rec]:null;if(r&&(r.b!==G.b||r.k!==G.k))r=null;
  if(!r){if(G.rec===-2)return;let j=-1;for(let i=0;i<CROP_N;i++)if(!CROPS[i].b){j=i;break;}
    if(j<0){let old=null;for(const q of CROPS)if(!q.grow&&(!old||q.t<old.t))old=q;if(old){old.grow=true;old.tg=t;}G.rec=-2;return;} // all in use: this one is nibbled and no more, and the first bitten begins to grow again
    r=CROPS[j];G.rec=j;const M=G.P.im.instanceMatrix.array,i=(G.b.start+G.k)*16;r.P=G.P;r.b=G.b;r.k=G.k;r.x=M[i+4];r.y=M[i+5];r.z=M[i+6];r.wx=G.x;r.wz=G.z;r.f=1;r.to=1;r.lx=r.lz=0;r.grow=r.away=false;cropLive++;CROP_SEEN.n++;}
  r.t=t;const dx=px-G.x,dz=pz-G.z,d=Math.sqrt(dx*dx+dz*dz)||1,h=len3(r.x,r.y,r.z)*r.f;r.px=dx/d*h*CROP.lean;r.pz=dz/d*h*CROP.lean;r.pull=CROP.hold;}
function cropWrite(r){const n=r.b.start+r.k,M=r.P.im.instanceMatrix.array,i=n*16;M[i+4]=r.x*r.f+r.lx;M[i+5]=r.y*r.f;M[i+6]=r.z*r.f+r.lz;poolUp(r.P.im.instanceMatrix,n,1,16);}
// Which are bitten is known to the grazers (cropped), so it is the step's to say when one is whole again, not the frame's: it was, and a world came out different at 144 Hz (test/step.js). Twice a second, from
// updateCreatures; by then what is seen of it has long grown back (updateCrops)
function cropsTick(){for(const r of CROPS){if(!r.b)continue;if(chunks.get(r.b.ch.k)!==r.b.ch){cropFree(r);continue;} /* its cell is gone, and it with it */
    const dx=r.wx-player.pos.x,dz=r.wz-player.pos.z;r.away=dx*dx+dz*dz>CROP.back*CROP.back;if(r.away&&!r.grow){r.grow=true;r.tg=t;}
    if(r.grow&&t-r.tg>(r.away?4:(1-CROP.min)/CROP.grow+6)){if(r.f!==1||r.lx!==0||r.lz!==0){r.f=1;r.lx=r.lz=0;cropWrite(r);}cropFree(r);}}}
function cropFree(r){r.P=null;r.b=null;r.own=null;r.f=r.to=1;r.pull=0;cropLive--;}
// once a frame: each that is moving is moved a little. What a frame sends the GPU is a range of its pool from the first to the last written, so in one pool only those near the first are
// written and the rest wait their turn (a herd stands in one tile, and a tile's plants are neighbours)
function updateCrops(dt){if(!cropLive)return;for(const a of CROP_AT)a.P=null;const ke=1-Math.exp(-CROP.ease*dt);cropI=(cropI+7)%CROP_N;
  for(let q=0;q<CROP_N;q++){const r=CROPS[(cropI+q)%CROP_N];if(!r.b||chunks.get(r.b.ch.k)!==r.b.ch)continue;
    if(r.grow){if(r.away||!r.b.vis){r.to=1;}else r.to=Math.min(1,r.to+CROP.grow*dt);}
    if(r.pull>0){r.pull-=dt;if(r.pull<=0)r.to=Math.max(CROP.min,r.to-CROP.step);} // drawn over by the leaves, and then they give: it springs back, shorter
    const moves=r.pull>0||Math.abs(r.to-r.f)>0.002||r.lx*r.lx+r.lz*r.lz>1e-6;if(!moves)continue;
    const n=r.b.start+r.k;let at=null;for(const a of CROP_AT){if(a.P===r.P){at=Math.abs(a.k-n)<400?a:undefined;break;}if(!a.P){a.P=r.P;a.k=n;at=a;break;}}if(!at)continue;
    r.f+=(r.to-r.f)*ke;if(r.pull>0){r.lx+=(r.px-r.lx)*ke*1.6;r.lz+=(r.pz-r.lz)*ke*1.6;}else{r.lx-=r.lx*ke*0.8;r.lz-=r.lz*ke*0.8;}if(Math.abs(r.to-r.f)<0.004)r.f=r.to;if(r.lx*r.lx+r.lz*r.lz<1e-5)r.lx=r.lz=0;cropWrite(r);}}
// ---------- a mark on the ground ----------
// A pale scrape where the rock was rasped, a furrow with its two banks where the sand was ploughed: a few triangles laid on the ground, in the ground's own material and its colour at that
// place, so the light, the caustics and the grain are the ground's. One mesh and one draw for all of them. A mark grows as it is made; when its place in the pool is wanted, or you have gone, it
// sinks into the ground it lies on. There was no pool of marks to use: nothing had left one
const MK_N=Q.tier==='low'?72:208,MK_V=15,MK_I=63,MK={up:0.022,under:-0.03,grow:1.6,sink:5,far:85,pale:[1.34,0.035],sand:1.14,berm:0.055,trough:0.78};
const MARKS=[];for(let i=0;i<MK_N;i++)MARKS.push({on:0,k:0,x:0,z:0,r:0,to:0,h:0,t:0,own:null,x1:0,z1:0,ax:0,az:0,bx:0,bz:0,rk:0,sh:new Float32Array(8)}); // on: 0 not, 1 there, 2 going; r, to: its size and what that is coming to; h: how far it has come up (0..1)
let mkI=0,mkLive=0,mkMesh=null;
function markMesh(){const g=new THREE.BufferGeometry(),N=MK_N*MK_V,at=(n,a,s,q)=>{const b=new THREE.BufferAttribute(a,s,q);g.setAttribute(n,b);};at('position',new Float32Array(N*3),3,false);at('normal',new Float32Array(N*3),3,false);at('aSand',new Uint8Array(N*4),4,true);at('aRock',new Uint8Array(N*4),4,true);
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(MK_N*MK_I),1));mkMesh=new THREE.Mesh(g,TERRAIN_MAT);mkMesh.frustumCulled=false;mkMesh.castShadow=false;mkMesh.visible=false;scene.add(mkMesh);}
function markTake(){if(!mkMesh)markMesh();const cx=camera.position.x,cz=camera.position.z;let b=-1,bw=-1;for(let k=0;k<MK_N;k++){const i=(mkI+k)%MK_N,m=MARKS[i];if(!m.on){mkI=(i+1)%MK_N;return i;}if(m.on===2&&m.h>0.15)continue;const dx=m.x-cx,dz=m.z-cz,w=(m.on===2?1e5:0)+(t-m.t)+Math.sqrt(dx*dx+dz*dz)*3;if(w>bw){bw=w;b=i;}}
  if(b>=0&&MARKS[b].on===1){MARKS[b].on=2;return -1;}return b;} // none to spare: the oldest and furthest begins to go, and this one is not made
// the ones that are oldest make room before they are wanted
function markRoom(){let live=0,old=null;for(const m of MARKS)if(m.on===1){live++;if(!old||m.t<old.t)old=m;}if(live>MK_N*0.85&&old)old.on=2;}
function markTone(i,G,s,n,c,d){const A=mkMesh.geometry.attributes,S=A.aSand.array,R=A.aRock.array,v=(i*MK_V+n)*4,T=G.tone,q=255/SRL.max;for(let k=0;k<3;k++){S[v+k]=clamp((T[k]*c+d)*q,0,255);R[v+k]=clamp((T[k+3]*c+d)*q,0,255);}S[v+3]=255*clamp(s,0,1);R[v+3]=128;}
function upR(a,i,n){const s=a.itemSize;poolUp(a,i,n,s);}
function markScrape(c,G,x,z,r){const i=markTake();if(i<0)return -1;const m=MARKS[i],I=mkMesh.geometry.index;markRoom();m.on=1;m.k=0;m.x=x;m.z=z;m.r=r*0.25;m.to=r;m.h=0;m.t=t;m.own=c;m.rk=Math.random()*TAU;for(let k=0;k<7;k++)m.sh[k]=0.72+Math.random()*0.5;
  const o=i*MK_V;let q=i*MK_I;for(let k=0;k<7;k++){const a=o+1+k,b=o+1+(k+1)%7,e=o+8+k,f=o+8+(k+1)%7;I.array[q++]=o;I.array[q++]=b;I.array[q++]=a;I.array[q++]=a;I.array[q++]=b;I.array[q++]=e;I.array[q++]=b;I.array[q++]=f;I.array[q++]=e;}upR(I,i*MK_I,MK_I);
  const crop=GRAZE[c.kind]&&GRAZE[c.kind].eats==='crop',hard=crop?1:smooth(0.3,0.6,G.sub),p=lerp(MK.sand,MK.pale[0],hard),d=MK.pale[1]*hard;markTone(i,G,G.sub,0,p,d);for(let k=0;k<7;k++){markTone(i,G,G.sub,1+k,lerp(p,1,Math.random()*0.35),d*0.8);markTone(i,G,G.sub,8+k,1,0);}upR(mkMesh.geometry.attributes.aSand,i*MK_V,MK_V);upR(mkMesh.geometry.attributes.aRock,i*MK_V,MK_V);markWrite(i);return i;}
function markMore(i,k){const m=MARKS[i];if(m.on===1){m.to*=k;m.t=t;}}
function markFurrow(c,G,x,z,dx,dz,w,join){const i=markTake();if(i<0)return;const m=MARKS[i],I=mkMesh.geometry.index;markRoom();m.on=1;m.k=1;m.x=G.mx;m.z=G.mz;m.x1=x;m.z1=z;m.ax=join?G.mdx:dx;m.az=join?G.mdz:dz;m.bx=dx;m.bz=dz;m.r=w;m.to=w;m.h=0;m.t=t;m.own=c;for(let k=0;k<6;k++)m.sh[k]=0.65+Math.random()*0.7;
  const o=i*MK_V;let q=i*MK_I;for(let r=0;r<2;r++)for(let k=0;k<4;k++){const a=o+r*5+k,b=a+1,e=a+5,f=e+1;I.array[q++]=a;I.array[q++]=e;I.array[q++]=b;I.array[q++]=b;I.array[q++]=e;I.array[q++]=f;}while(q<(i+1)*MK_I)I.array[q++]=o;upR(I,i*MK_I,MK_I);
  for(let r=0;r<3;r++)for(let k=0;k<5;k++)markTone(i,G,Math.min(G.sub,0.3),r*5+k,k===2?(w<0.5&&K_SWEEP(c)?0.62:MK.trough):k===1||k===3?MK.sand:1,0);upR(mkMesh.geometry.attributes.aSand,i*MK_V,MK_V);upR(mkMesh.geometry.attributes.aRock,i*MK_V,MK_V);markWrite(i);}
function markWrite(i){const m=MARKS[i],A=mkMesh.geometry.attributes,P=A.position.array,N=A.normal.array,o=i*MK_V*3,ox=ORIGIN.x,oz=ORIGIN.z,h=m.h,lift=lerp(MK.under,MK.up,h);
  const put=(n,x,z,up,nx,nz)=>{const j=o+n*3;P[j]=x-MK_O.x;P[j+1]=groundAt(x,z)+up;P[j+2]=z-MK_O.z;const l=1/Math.sqrt(nx*nx+nz*nz+1);N[j]=nx*l;N[j+1]=l;N[j+2]=nz*l;};
  const e=0.6,gx=-(groundAt(m.x+e,m.z)-groundAt(m.x-e,m.z))/(2*e),gz=-(groundAt(m.x,m.z+e)-groundAt(m.x,m.z-e))/(2*e);
  if(m.k===0){put(0,m.x,m.z,lift,gx,gz);for(let k=0;k<7;k++){const a=m.rk+k/7*TAU,s=Math.sin(a),c=Math.cos(a),r=m.r*m.sh[k];put(1+k,m.x+c*r*0.62,m.z+s*r*0.62,lift,gx,gz);put(8+k,m.x+c*r,m.z+s*r,MK.under*0.4,gx+c*0.12,gz+s*0.12);}}
  else{const b=MK.berm*Math.min(1.5,0.6+m.r*0.7);for(let r=0;r<3;r++){const u=r/2,x=lerp(m.x,m.x1,u),z=lerp(m.z,m.z1,u);let dx=lerp(m.ax,m.bx,u),dz=lerp(m.az,m.bz,u);const l=Math.sqrt(dx*dx+dz*dz)||1;dx/=l;dz/=l;const sx=dz,sz=-dx,w=m.r;
      const jl=r===2?1:m.sh[r],jr=r===2?1:m.sh[r+2];put(r*5,x-sx*w,z-sz*w,MK.under*0.5,gx-sx*0.35,gz-sz*0.35);put(r*5+1,x-sx*w*0.55,z-sz*w*0.55,lerp(MK.under,b*jl,h),gx,gz);put(r*5+2,x,z,lerp(MK.under,0.012,h),gx,gz);put(r*5+3,x+sx*w*0.55,z+sz*w*0.55,lerp(MK.under,b*jr,h),gx,gz);put(r*5+4,x+sx*w,z+sz*w,MK.under*0.5,gx+sx*0.35,gz+sz*0.35);}}
  upR(A.position,i*MK_V,MK_V);upR(A.normal,i*MK_V,MK_V);}
const MK_O={x:0,z:0}; // the place its points are measured from (chunks.js, local origins)
function updateMarks(dt){if(!mkMesh)return;const cx=camera.position.x,cz=camera.position.z;let n=0,re=false;if(Math.abs(cx-MK_O.x)+Math.abs(cz-MK_O.z)>600){MK_O.x=Math.round(cx/64)*64;MK_O.z=Math.round(cz/64)*64;mkMesh.position.set(MK_O.x,0,MK_O.z);mkMesh.updateMatrixWorld();re=true;}
  for(let i=0;i<MK_N;i++){const m=MARKS[i];if(!m.on)continue;const dx=m.x-cx,dz=m.z-cz,h0=m.h,r0=m.r;if(m.on===1&&dx*dx+dz*dz>MK.far*MK.far)m.on=2;
    if(m.on===1){m.h=Math.min(1,m.h+dt/MK.grow);m.r+=(m.to-m.r)*Math.min(1,2.5*dt);if(m.to-m.r<0.002)m.r=m.to;}
    else{m.h-=dt/MK.sink;if(m.h<=0){m.on=0;m.own=null;const I=mkMesh.geometry.index;I.array.fill(i*MK_V,i*MK_I,(i+1)*MK_I);upR(I,i*MK_I,MK_I);continue;}}
    n=i+1;if(re||m.h!==h0||m.r!==r0)markWrite(i);}
  mkLive=n;mkMesh.geometry.setDrawRange(0,n*MK_I);mkMesh.visible=n>0;}
function updateGrazed(dt){updateCrops(dt);updateMarks(dt);}
