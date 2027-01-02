// orthos.js — the ortho's mind (v11.493; BEHAVIOUR.md §3c): the look, the pack, the rise at dusk
// The person (31 Dec 2026): "Orthos need to be more exploratory, threatening and curious. Orthos should represent the threat class below ridges, that
// terrorize smaller creatures with their speed and potential for tiny outline despite larger size. Orthos could fight in packs to hunt you, but don't."
// To v11.486 an ortho was alone: it hovered, stood off a prey that watched it for a few seconds and chased. Here every ortho is one of a pack (a band: PACK is
// the arrows'), a record beside `schools`: up to BAND.size of the animals the ledger already has near by. Nothing is added to the world: each is still its own
// cell's, counted there and written back there (bandKeep). A band is in one of three minds:
//   rove  between hunts: legs along the slope at the depth of the hour (bandUp: the reefs' edge in the dark, BAND.day by day), round a big rock on the way
//   look  something new, and no hunger, or not sure: one goes to see it (lookStep), the others hang back (spearWait)
//   hunt  a ring about the quarry (ringStep), one strike at a time (bandHunt), the strike itself the chase every hunter has (creatures_ai.js updateHunter)
// The thin outline: what it weighs up it points at (c.face). Eight metres of shell seen end-on is a disc a hand or two across: it does not cross the view, it
// grows. So it is only ever side-on when it turns to go, or strikes past.
// How it is got away from (BAND.out): up into the light, over a floor too shallow for it, into the weed; by turning on the one that comes (it balks); by
// swimming at one that watches. Every draw is SIMR's, every scan twice a second
const BAND={size:3,max:4,join:700,near:200,apart:260, // a pack as a rule, at the most (a fourth only from this near, m); m within which an ortho joins one; m two packs keep between them
  range:480, // m a leg may end from its ground
  night:[-68,-46],day:[-190,-112],least:-40,over:[5,13], // m: the floors it goes along in the dark and by day (LAND's reef edge is 40–60); the shallowest floor it swims over; how high over the floor
  leg:[55,115],pace:0.4,stop:[2,6],round:0.35, // m a leg; the share of its speed it swims one at; s it stands at the end of one; the chance the next goes round a big rock
  back:7,side:7, // m behind and beside the first that the others swim
  scan:0.5,see:1.6, // s between looks round; × detect: how far it takes notice of you
  you:[1500,2700],new:[60,420],shun:170,off:75, // s no pack has to do with you after a look or a hunt, and one that has just come into your water; m from you its legs end in that time, and pass
  sat:[420,840],food:360,show:[25,95], // s between a pack's hunts of a school; m it goes to one from; m from you: of two schools it takes the one you might see it at (as if at half its distance)
  big:3,clear:75, // × its own mass: a hunter it keeps clear of (the ridge), and from how far (m)
  lone:0.04,bled:0.03, // × its own mass: what one by itself goes for, a school's fish and what weighs an arrow at the most; the share of your blood gone that makes you one of those
  thing:[40,14,50]}; // m off, a thing worth a look; s between looks at things, least and more
const LOOK={at:1.8,near:1.3,far:3.3,min:1,lit:15, // × its length: where it stops, and lit (m), the farthest that may be for a big one (1.8 of its own lengths is out of your light for one over 8 m from its middle to its end: in the dark your own light catches its shell at 13 to 16 m, up to a fifth brighter than the water; at 21 m it is as bright as the water and gone, past 28 a third darker); how near it comes while you look away; where it backs to; nearer than this it backs off whatever you do
  T:[26,30],Tthing:[12,14], // s a look lasts, least and more: at you; at anything else
  in:4.4,round:0.54,rush:1.5, // how fast it comes, in pulses, m/s; goes round, in its lengths a second; you, toward it, that sends it back, m/s
  hold:[4,9],arc:[0.6,1.45], // s it stands before it shifts, and by how far round (rad)
  back:2.2,shy:2, // s it goes back for; the times it is sent back before it goes for good
  weigh:9}; // s a hungry pack looks before it hunts
const RING={front:1.8,side:2.7,low:2.7,way:3.9,ready:0.62, // × its length: the one you see, the ones beside and under you; how far out they go round; from its station that will do
  az:[1.9,2.75],el:[-0.3,-0.75], // rad: how far round from the one you see, the second and the third; how far under you
  v:0.88,first:[5,8],gap:[2.6,4.6],soon:1.1, // of its lengths a second, round; s from the ring's closing to the first strike, between strikes, and when you have turned to the last
  view:0.26,balk:0.7,balkT:0.15,balkD:0.88, // cos: what is in your view (75°); the strike you have turned to (45°), for s, from more than this many of its lengths off, is broken off
  feint:0.62, // × its length, before your face, that the first run goes by
  heart:4,T:80, // misses and balks that send them away; s a hunt lasts at the most
  press:1.1, // m/s: how fast you must come at one for it to back off
  give:3.2, // s of being driven at that break the pack
  school:[1.6,3.2],schoolT:110,schoolR:1.9,catch:6}; // s between strikes at a school; s one is worked; × its length beside it; the fish that end it
// What it can take without being hurt (bandMeal: the read of a risk every hunter has, riskOf) it does not go about so: one close look, and the strikes are meant
// (the person, 31 Dec 2026: "I am a tiny unarmored creature it can just grab, so it should honestly just attack me on sight or after observing me closer. I am
// food to it. But if I were an ortho, I'd totally get the three backing off if I ran at them. Even if I was smaller than all three were individually")
const MEAL={risk:0.05,keen:0.6, // the most risk that is none; the share of the hunger it hunts at that is enough for what costs it nothing
  front:1.45,first:[1.6,2.8],gap:[1.6,2.8],heart:8, // the one before you stands this many of its lengths off; s from the ring's closing to the first strike, and between strikes; the misses that tire them
  at:[2.5,0.87,0.6], // what coming at one is: m/s toward it, the cos of the way you point to it (30°), for so long, s: to swim past is not
  run:[2.5,40,9], // m/s away from the nearest: you run, and are run down; from no farther than this, m; s it keeps after you
  shadow:62,pace:0.85, // m off, out of sight, while they get over it; the share of its speed they keep up at (and they come back at all of it: what a rush buys is the time to get to cover)
  give:[1,2.6,4.6],back:[[16,26],[8,13],[4,7]]}; // coming at them scatters them all the same — each time you do it takes more of it, and they are back sooner, s: they learn that nothing comes of it; past the last they do not go
const OUT={light:-15,floor:-32,school:-26,weed:0.6,t:5,far:58,farT:6}; // where a quarry is safe: over this (m), over a floor above this (a school, at the reefs' edge, over a floor above that), in weed this thick, for t s; or m off for s
/** @typedef {{members:Creature[],pos:any,home:any,goal:any,yaw:number,mode:string,t:number,scanT:number,q:any,qs:any,lead:any,gap:number,miss:number,got:number,press:number,back:number,you:number,sat:number,eye:any,eyeT:number,was:any,stop:number,rx:number,rz:number,rr:number,ra:number,rn:number,safe:number,grip:boolean,ring:boolean,farT:number,mergeT:number,legT:number,strikes:number,wait:number,feint:boolean,feinter:any,mark:any,why:string,meal:boolean,bluff:number}} Band */
const BANDS=/** @type {Band[]} */([]),OV1=V3(),OV2=V3(),OV3=V3();
let bandHi=false,bandHiT=0,bandYou=0; // up the slope; s to the next look at the sun; s that no pack will have to do with you, after one has
function bandMake(p){const b=/** @type {Band} */({members:[],pos:p.clone(),home:p.clone(),goal:p.clone(),yaw:SIMR()*TAU,mode:'rove',t:0,scanT:SIMR()*BAND.scan,q:null,qs:null,lead:null,gap:0,miss:0,got:0,press:0,back:0,you:bandYou,sat:srnd(60,300),eye:null,eyeT:srnd(BAND.thing[1],BAND.thing[2]),was:null,stop:0,rx:0,rz:0,rr:0,ra:0,rn:0,safe:0,grip:false,ring:false,farT:0,mergeT:srnd(2,8),legT:0,strikes:0,wait:0,feint:false,feinter:null,mark:null,why:'',meal:false,bluff:0});BANDS.push(b);return b;}
// the hour's ground: up the slope from sunset till first light (the dark comes, the water over the reefs' edge is theirs), down again before the day
function bandHour(dt){bandHiT-=dt;if(bandHiT>0)return;bandHiT=1;const s=CK.sun,r=skyDir(sunHA(clockH+0.1),OV3,sunDec(clockH+0.1)).y>s;bandHi=r?s<-0.1:s<0.08;}
function bandNear(p,R,kind){let best=null,bd=R;for(const b of BANDS){const n=b.members.length;if(!n||n>=BAND.max||b.members[0].kind!==kind)continue;const d=b.pos.distanceTo(p);if(d<bd&&(n<BAND.size||d<BAND.near)){bd=d;best=b;}}return best;}
function bandJoin(c){const b=bandNear(c.pos,BAND.join,c.kind)||bandMake(c.pos);b.members.push(c);c.band=b;c.ph=0;c.az=SIMR()*TAU;return b;}
// an ortho as its cell loads (placing.js placeKind): with the pack that is near, if no one sees it put there; the first of a pack on the ground of the hour
// (true: it is the first of one)
function bandPut(c){const b0=bandNear(c.pos,BAND.join,c.kind),b=bandJoin(c);if(!b0)b.you=Math.max(bandYou,srnd(BAND.new[0],BAND.new[1]));if(!unseenAt(c.pos))return !b0;
  if(b0){const a=SIMR()*TAU,r=srnd(8,16);OV1.set(b.pos.x+Math.cos(a)*r,0,b.pos.z+Math.sin(a)*r);const h=groundAt(OV1.x,OV1.z);OV1.y=clamp(b.pos.y,h+4,-14);if(h<BAND.least&&unseenAt(OV1)){c.pos.copy(OV1);c.home.copy(OV1);c.wander.copy(OV1);}return false;}
  bandHiT=0;bandHour(0);if(!bandHi)return true;let x=c.pos.x,z=c.pos.z,h=groundAt(x,z);
  for(let k=0;k<7&&h<BAND.night[0];k++){let bx=x,bz=z,bh=h;for(let q=0;q<8;q++){const X=x+Math.cos(q*TAU/8)*70,Z=z+Math.sin(q*TAU/8)*70,H=groundAt(X,Z);if(H>bh&&H<BAND.night[1]){bh=H;bx=X;bz=Z;}}if(bh===h)break;x=bx;z=bz;h=bh;}
  OV1.set(x,Math.min(h+srnd(BAND.over[0],BAND.over[1]),-14),z);if(h<BAND.least&&unseenAt(OV1)){c.pos.copy(OV1);c.wander.copy(OV1);b.pos.copy(OV1);b.goal.copy(OV1);b.home.copy(OV1);}return true;}
// The rest of a pack. The slope has an ortho to about eight of its cells and a player's water is twenty-five, so what loads round you is one, or none. The first
// of a pack calls the others in from the cells no one is in (bandGather): their shares of an animal, taken in proportion, make one or two or three whole ones
// here — the ledger's total the same to the last digit — and when their cell unloads they are shared out again where there is room (bandScatter)
const GATHER={R:9,all:0.9,n:[0.15,0.85]}; // cells round; the most of a cell's share it gives; the chances: one other (a pair) under the first, two up to the second, three past it
function bandSites(){const E=[];for(let e=0;e<SPAWN.length;e++)if(DEFS[SPAWN[e].kind].spear)E.push(e);return c=>{let s=0;for(const e of E)s+=POP.n[e][c]||POP.k[e][c]||0;return s;};} // how many orthos the ledger has for a cell (the console's pack())
function gatherCells(ch,ei,f){const L=[],R=GATHER.R;for(let i=ch.i-R;i<=ch.i+R;i++)for(let j=ch.j-R;j<=ch.j+R;j++){if((i===ch.i&&j===ch.j)||chunkIJ(i,j))continue;const c=ecoId(i,j);if(c<0||!POP.done[c])continue;const w=f(c);if(w>0)L.push([c,w]);}return L;}
function bandGather(ch,ei){if(ei<0)return 0;const F=ch.creatures[ch.creatures.length-1];for(const b of BANDS)if(b.members.length>1&&F&&F.band!==b&&b.pos.distanceTo(F.pos)<BAND.join*1.7)return 0; // there is a pack here: this one is by itself
  const N=POP.n[ei],L=gatherCells(ch,ei,c=>N[c]*GATHER.all);let s=0;for(const q of L)s+=q[1];const r=SIMR(),n=Math.min(r<GATHER.n[0]?1:r<GATHER.n[1]?2:3,Math.floor(s*Q.creatures+1e-4));if(n<1)return 0;const k=n/Q.creatures/s;for(const q of L)N[q[0]]-=q[1]*k;return n;}
function bandScatter(ch){const a=ecoId(ch.i,ch.j);if(a<0)return;for(let ei=0;ei<SPAWN.length;ei++){if(!DEFS[SPAWN[ei].kind].spear)continue;const N=POP.n[ei],K=POP.k[ei],x=N[a]-1/Q.creatures;if(!(x>1e-3))continue;const L=gatherCells(ch,ei,c=>Math.max(0,K[c]-N[c])+0.02*K[c]);let s=0;for(const q of L)s+=q[1];if(!(s>0))continue;for(const q of L)N[q[0]]+=x*q[1]/s;N[a]-=x;}}
// a cell that unloads while one of its orthos swims near you hands it to the cell it is in, its place in the ledger with it: the total is the same, and
// nothing goes out like a lamp (a pack roves past its cells' edges; chunks.js unloadChunk)
function bandKeep(ch){const L=ch.creatures;for(let i=L.length-1;i>=0;i--){const c=L[i];if(!c.band||!c.alive||c.pos.distanceTo(player.pos)>c.lodFar)continue;const to=chunkAt(c.pos.x,c.pos.z);if(!to||to===ch)continue;
    if(c.ent>=0){const a=ecoId(ch.i,ch.j),b=ecoId(to.i,to.j);if(a<0||b<0)continue;POP.n[c.ent][a]=Math.max(0,POP.n[c.ent][a]-1/Q.creatures);POP.n[c.ent][b]+=1/Q.creatures;}
    L.splice(i,1);to.creatures.push(c);c.chunk=to;}}

// ---------- once a step ----------
function bandsTick(dt){if(bandYou>0)bandYou-=dt;if(!BANDS.length)return;bandHour(dt);
  for(let i=BANDS.length-1;i>=0;i--){const b=BANDS[i],M=b.members;for(let k=M.length-1;k>=0;k--){const c=M[k];if(!c.alive||c.gone||c.band!==b)M.splice(k,1);}
    if(!M.length){BANDS.splice(i,1);continue;}
    OV1.set(0,0,0);for(const c of M)OV1.add(c.pos);b.pos.copy(OV1.multiplyScalar(1/M.length));
    b.t+=dt;b.you-=dt;b.sat-=dt;b.eyeT-=dt;b.gap-=dt;b.scanT-=dt;b.mergeT-=dt;
    bandFar(b,dt);
    if(b.mergeT<=0){b.mergeT=8;if(b.mode==='rove')for(const a of BANDS)if(a!==b&&a.mode==='rove'&&a.members.length>=M.length&&a.members[0].kind===M[0].kind){const n=a.members.length+M.length,d=a.pos.distanceTo(b.pos);if(d<BAND.join&&(n<=BAND.size||(n<=BAND.max&&d<BAND.near))){for(const c of M){c.band=a;a.members.push(c);}M.length=0;break;}}}
    if(!M.length){BANDS.splice(i,1);continue;}
    if(b.scanT<=0){b.scanT=BAND.scan;if(b.pos.distanceTo(player.pos)<700)bandScan(b);}
    if(b.mode==='hunt')bandHunt(b,dt);else if(b.mode==='look'&&(!b.lead||!b.lead.alive||b.lead.band!==b||b.lead.state!=='inspect'))bandRove(b);}}
// past the distance a body is stepped at (updateCreatures) a pack still goes its way, as points: or one met at 500 m would stand there all night
function bandFar(b,dt){b.farT-=dt;if(b.farT>0)return;b.farT=1;const L=b.members[0];
  for(let k=0;k<b.members.length;k++){const c=b.members[k],dp=c.pos.distanceTo(player.pos);if(dp<=c.lodFar||dp<=360||c.hold||c.held)continue;if(c.state==='rest'){if(bandHi)restEnd(c);continue;}if(c.state!=='wander'){if(c.state!=='feed')dropTarget(c);continue;}
    const p=k?L.pos:b.goal;if(k&&c.pos.distanceTo(p)<14)continue;OV1.copy(p).sub(c.pos);const l=OV1.length();if(!k&&l<6){bandLeg(b);continue;}c.pos.addScaledVector(OV1,Math.min(1,c.def.speed*BAND.pace*1/(l||1)));const h=groundAt(c.pos.x,c.pos.z)+4;if(c.pos.y<h)c.pos.y=h;c.g.position.copy(c.pos);}}
function bandNeed(b){let h=0;for(const c of b.members)h+=c.hunger;const c=b.members[0];return clamp((h/b.members.length-huntAt(c))/(1-huntAt(c)),0,1);} // a pack is as hungry as its mean
// a hunter too big for them, near: the ridge above all
function bandBigger(b){const c=b.members[0],m=kgOf(c)*BAND.big,d=c.def;let best=null,bd=BAND.clear;for(const o of cgNear(b.pos.x,b.pos.z,BAND.clear)||creatures){if(!o.alive||o.def.role!=='hunter'||o.kind===c.kind||kgOf(o)<m)continue;const e=o.pos.distanceTo(b.pos);if(e<bd&&notices(d,b.pos.y,o,e,BAND.clear*1.2)){bd=e;best=o;}}return best;}
function bandScan(b){const M=b.members,play=mode==='play'&&!playerGone();
  const o=bandBigger(b);if(o){if(b.mode!=='rove'){bandBreak(b,o.pos,'ridge',false);return;}if(b.legT>1.5||b.stop>0){b.qs=null;bandAway(b,o.pos,90);b.legT=0;for(const c of M)if(c.state==='rest')restEnd(c);}return;}
  if(b.mode==='hunt'){spearScare(b);return;}
  for(const c of M)if(c.blood>BLOOD.weak*0.6||c.held>0){if(b.mode==='look'||c.held>0)bandBreak(b,b.eye===player||!b.eye?player.pos:b.eye.pos,'hurt',false);return;}
  if(b.you>0&&!(b.bluff>0)&&b.mode==='rove'&&play&&b.pos.distanceTo(player.pos)<BAND.off&&b.legT>3){b.qs=null;bandAway(b,player.pos,90);}
  const n=bandNeed(b);
  if(b.mode==='look'){const m=b.eye===player&&bandMeal(b,player);if(b.eye===player&&b.t>LOOK.weigh*(m?0.5:1)&&(m?bandKeen(b,n):n>0)&&!spearSafe(player.pos,true)&&bandDares(b,player,n)&&b.lead.ph<3)bandHuntOn(b,player,null);return;}
  if(b.bluff>0&&b.mode==='rove'){const D=b.pos.distanceTo(player.pos);if(!play||D>190||(b.you<=0&&spearSafe(player.pos,true))){bandHadEnough(b,true);return;} // driven off a meal: they keep level with it out of its sight, and are back, unless it has got to cover
    b.rr=0;b.stop=0;b.legT=0;if(b.you<=0)b.goal.copy(player.pos);else{const k=MEAL.shadow/(D||1);b.goal.set(player.pos.x+(b.pos.x-player.pos.x)*k,0,player.pos.z+(b.pos.z-player.pos.z)*k);const h=groundAt(b.goal.x,b.goal.z);b.goal.y=clamp(player.pos.y-6,h+5,-16);}}
  let awake=false;for(const c of M)if(c.state!=='rest')awake=true;
  if(awake)spearScare(b);
  if(play&&b.you<=0){let best=null,bd=1e9;for(const c of M){if(c.state!=='wander'&&c.state!=='rest')continue;const R=c.def.detect*BAND.see*(c.state==='rest'?0.7:1),d=c.pos.distanceTo(player.pos);if(d<R&&d<bd&&notices(c.def,c.pos.y,player,d,R)){bd=d;best=c;}}
    if(best&&!spearSafe(player.pos,true)){b.qs=null;if((n>0||(bandMeal(b,player)&&bandKeen(b,n)))&&bandDares(b,player,n))bandHuntOn(b,player,null);else bandLook(b,best,player);return;}}
  if(!awake)return;
  if(b.qs){if(schoolLive(b.qs)<4||b.qs.pos.distanceTo(b.pos)>BAND.food*1.3||schoolSafe(b.qs))b.qs=null;else{if(b.pos.distanceTo(b.qs.pos)<42)bandHuntOn(b,null,b.qs);return;}}
  if(b.sat<=0&&(bandHi||n>0)){b.sat=20;const s=bandSchool(b);if(s){b.qs=s;b.rr=0;b.stop=0;return;}}
  if(n>0)for(const c of M){if(c.state!=='wander'||c.cool>0)continue;const tg=spearSingle(c,n);if(tg){c.cool=srnd(50,120);if(kgOf(tg)>kgOf(c)*BAND.lone){bandHuntOn(b,tg,null);return;} /* a grazer: the whole pack's */c.target=tg;c.bored=0;c.chaseT=0;c.sink=1;c.missN=0;c.state='chase';c.face=null;POP.chases++;return;}} // a mouthful by itself: one goes for it, as it did alone
  if(b.eyeT<=0){b.eyeT=srnd(BAND.thing[1],BAND.thing[2]);const e=bandThing(b);if(e){let best=null,bd=1e9;for(const c of M){const d=c.pos.distanceTo(e.pos);if(c.state==='wander'&&d<bd){bd=d;best=c;}}if(best)bandLook(b,best,e);}}}
// nothing to fear from it: a body too small to hurt one, by the read every hunter has. A pack has no need of its numbers for that, nor of much hunger
function bandMeal(b,o){return !!o&&!o.school&&riskOf(b.members[0],o)<=MEAL.risk;}
function bandKeen(b,n){if(n>0)return true;let h=0;for(const c of b.members)h+=c.hunger;return h/b.members.length>huntAt(b.members[0])*MEAL.keen;}
// one by itself (its pack dead or scattered, or never more than one here) looks at you as a pack does and goes no further, unless you are bleeding, or a meal
function bandLone(b,o){return b.members.length<2&&(o===player?!(bandMeal(b,o)||player.bleed>0||player.blood>BAND.bled):kgOf(o)>kgOf(b.members[0])*BAND.lone);}
function bandDares(b,o,n){return !bandLone(b,o)&&(bandMeal(b,o)||dares(n,riskOf(b.members[0],o)/Math.min(3,b.members.length)));} // each other's courage; a meal asks for none, whatever it weighs: MEAL.risk is up to a fifth of one of them, and the hunger for it is bandKeen's
// one small thing on its own within its eyes' reach
function spearSingle(c,n){const d=c.def,R=d.detect;let best=null,bd=R;for(const o of cgNear(c.pos.x,c.pos.z,R)||creatures){if(!o.alive||o===c||o.school||o.kind===c.kind||!(preyOn(d,o)||(o.soft&&softPrey(c,o))))continue;const dd=c.pos.distanceTo(o.pos);if(dd>=bd||spearSafe(o.pos,false)||!notices(d,c.pos.y,o,dd,R)||!(bandLone(c.band,o)?false:kgOf(o)>kgOf(c)*BAND.lone?bandDares(c.band,o,n):dares(n,riskOf(c,o))))continue;bd=dd;best=o;}return best;}
// the school worth going to: near, big enough, over water deep enough for a spear
function schoolSafe(s){return s.pos.y>OUT.light||groundAt(s.pos.x,s.pos.z)>OUT.school;}
function bandSchool(b){const d=b.members[0].def;let best=null,bd=BAND.food;for(const s of schools){if(!s.members.length||d.prey.indexOf(s.members[0].kind)<0||schoolLive(s)<6)continue;const y=s.pos.distanceTo(player.pos),e=s.pos.distanceTo(b.pos)*(y>BAND.show[0]&&y<BAND.show[1]?0.5:1);if(e<bd&&!schoolSafe(s)&&s.pos.distanceTo(b.home)<BAND.range*1.3){bd=e;best=s;}}return best;}
// something new to look at: a carcass, a big animal that eats no one, a school drawn up; never the last thing twice
function bandThing(b){const R=BAND.thing[0];let best=null,bd=R;for(const f of carcasses){if(f===b.was||f.gone)continue;const e=f.pos.distanceTo(b.pos);if(e<bd&&!spearSafe(f.pos,false)){bd=e;best=f;}}
  for(const o of cgNear(b.pos.x,b.pos.z,R)||creatures){if(!o.alive||o===b.was||o.def.size<4||o.def.ghost||o.def.role==='hunter'||o.def.role==='ambush'||o.def.role==='trap')continue;const e=o.pos.distanceTo(b.pos);if(e<bd&&!spearSafe(o.pos,false)){bd=e;best=o;}}
  for(const s of schools){if(s===b.was||s.members.length<14)continue;const e=s.pos.distanceTo(b.pos)+6;if(e<bd&&!spearSafe(s.pos,false)){bd=e;best=s;}}return best;}
// where a spear will not go after it: the light, a floor too near the surface, thick weed (the player's own cover)
function spearSafe(p,you){return p.y>OUT.light||groundAt(p.x,p.z)>OUT.floor||(you&&coverOf(player)>OUT.weed);}

// ---------- roving ----------
function bandRove(b){b.mode='rove';b.t=0;b.q=null;b.qs=null;b.lead=null;b.grip=false;b.ring=false;b.eye=null;b.stop=0;for(const c of b.members){if(c.hold||c.state==='feed'||c.state==='flee')continue;if(c.state==='pass')continue;if(c.state!=='wander'&&c.state!=='rest')dropTarget(c);c.face=null;c.target=null;}bandLeg(b);}
// the next leg: of ten points round, the one over the floor of the hour, onward, in its range, off you while it has had enough of you
function bandLeg(b){const L=b.members[0],p=L.pos,W=bandHi?BAND.night:BAND.day;let best=1e9,bx=p.x,bz=p.z,bh=0;b.legT=0;b.rr=0;
  for(let k=0;k<10;k++){const a=b.yaw+(k?(k&1?1:-1)*(0.35+0.3*((k-1)>>1)):0)*1.15+srnd(-0.2,0.2),r=srnd(BAND.leg[0],BAND.leg[1]),x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r,h=groundAt(x,z);if(h>BAND.least)continue;
    let s=(h<W[0]?W[0]-h:h>W[1]?h-W[1]:0)/18+Math.abs(wrapA(a-b.yaw))*0.4;const hx=x-b.home.x,hz=z-b.home.z,R=Math.sqrt(hx*hx+hz*hz);if(R>BAND.range)s+=(R-BAND.range)/50;
    if(b.you>0){const e=Math.hypot(x-player.pos.x,z-player.pos.z);if(e<BAND.shun)s+=2.5*(1-e/BAND.shun)+1;const dx=(x-p.x)/r,dz=(z-p.z)/r,u=clamp((player.pos.x-p.x)*dx+(player.pos.z-p.z)*dz,0,r);if(Math.hypot(p.x+dx*u-player.pos.x,p.z+dz*u-player.pos.z)<BAND.off)s+=3;}
    for(const a of BANDS)if(a!==b){const e=Math.hypot(x-a.pos.x,z-a.pos.z);if(e<BAND.apart)s+=2*(1-e/BAND.apart);}
    if(s<best){best=s;bx=x;bz=z;bh=h;}}
  if(best===1e9){bandAway(b,OV1.set(2*p.x-b.home.x,p.y,2*p.z-b.home.z),60);return;} // shoal all round: home
  b.goal.set(bx,clamp(bh+srnd(BAND.over[0],BAND.over[1])*(bandHi?1:1.6),bh+4,-16),bz);
  if(SIMR()<BAND.round)bandRound(b);}
function bandAway(b,from,r){const p=b.members[0].pos;let best=-1e9;for(let k=0;k<8;k++){const a=k*TAU/8+srnd(-0.3,0.3),x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r,h=groundAt(x,z);if(h>BAND.least)continue;const s=Math.hypot(x-from.x,z-from.z)-Math.max(0,h-BAND.night[1]);if(s>best){best=s;b.goal.set(x,clamp(p.y,h+5,-16),z);}}b.rr=0;b.stop=0;b.legT=0;}
// a big rock near the leg's end: round it, a third of a turn to most of one, before going on
function bandRound(b){const ch=chunkAt(b.goal.x,b.goal.z);if(!ch)return;let best=null,bd=60;for(const s of ch.solids){const r=s.t===0||s.t===1?s.r:s.br||0;if(!(r>=4&&r<22)||s.y+r<b.goal.y-3)continue;const d=Math.hypot(s.x-b.goal.x,s.z-b.goal.z);if(d<bd&&groundAt(s.x,s.z)<BAND.least){bd=d;best=s;}}
  if(!best)return;const p=b.members[0].pos;b.rx=best.x;b.rz=best.z;b.rr=(best.r||best.br)+9;b.ra=Math.atan2(p.z-best.z,p.x-best.x);b.rn=(SIMR()<0.5?-1:1)*srnd(2,5);}
// the first of a pack swims the leg; the others keep behind and beside it, loosely, each with its own drift
function offYou(c,p){if(!(c.band.you>0)||playerGone())return 0;const dx=c.pos.x-player.pos.x,dz=c.pos.z-player.pos.z,D=Math.sqrt(dx*dx+dz*dz)||1;if(D<BAND.off*0.8){const k=22*(1-D/BAND.off)/D;p.x+=dx*k;p.z+=dz*k;}return D<16?1:0;} // its way bent round you, while it has had enough of you
function roveStep(c,dt){const b=c.band,M=b.members,d=c.def,p=c.wander;let k=M.indexOf(c),L=M[0];c.face=null;
  if(k>0&&(L.state==='feed'||L.state==='flee'||L.state==='chase')){k=0;} // its first is busy: it holds to the leg itself
  if(k<=0){b.legT+=dt;
    if(b.stop>0){b.stop-=dt;const q=1-Math.min(1,1.4*dt);c.vel.multiplyScalar(q);if(b.stop<=0)bandLeg(b);return;}
    if(b.qs)p.copy(b.qs.pos);
    else if(b.rr>0){const a=Math.atan2(c.pos.z-b.rz,c.pos.x-b.rx),s=b.rn>0?1:-1,near=Math.hypot(c.pos.x-b.rx,c.pos.z-b.rz)<b.rr+14;if(near){b.rn-=s*Math.abs(wrapA(a-b.ra));b.ra=a;if(b.rn*s<=0){b.rr=0;bandLeg(b);}}
      const q=a+s*0.7;p.set(b.rx+Math.cos(q)*b.rr,b.goal.y,b.rz+Math.sin(q)*b.rr);}
    else p.copy(b.goal);
    const D=c.pos.distanceTo(p);if(!b.qs&&b.rr<=0&&(D<7||b.legT>70)){b.stop=srnd(BAND.stop[0],BAND.stop[1]);return;}
    const h=groundAt(c.pos.x+c.vel.x*2,c.pos.z+c.vel.z*2)+5;if(p.y<h)p.y=h;
    const q=offYou(c,p);if(c.vel.lengthSq()>0.3)b.yaw=Math.atan2(c.vel.z,c.vel.x);
    if(q){seekAway(c,player.pos,d.speed,dt);return;}seekTurn(c,p,d.speed*(b.bluff>0?(b.you>0?MEAL.pace:1):(b.qs?0.62:BAND.pace)*(0.8+0.2*Math.sin(t*0.5+c.t0))),dt,1.1,0.75);return;}
  const s=k&1?1:-1,bk=BAND.back*(0.6+0.55*k)+2.5*Math.sin(t*0.11+c.t0),sd=s*(BAND.side+2.5*Math.sin(t*0.083+c.t0*2)),cy=Math.cos(b.yaw),sy=Math.sin(b.yaw);
  p.set(L.pos.x-cy*bk-sy*sd,L.pos.y+2.5*Math.sin(t*0.07+c.t0*3),L.pos.z-sy*bk+cy*sd);const h=groundAt(p.x,p.z)+4;if(p.y<h)p.y=h;if(p.y>-12)p.y=-12;if(offYou(c,p)){seekAway(c,player.pos,d.speed,dt);return;}
  const D=c.pos.distanceTo(p);if(D<3&&b.stop>0){c.vel.multiplyScalar(1-Math.min(1,1.2*dt));return;}
  seekTurn(c,p,d.speed*clamp(D*0.055,0.12,b.bluff>0?1:D>40?0.85:0.62),dt,1.1);}
// while one looks, or before it is its turn: off behind the one that went, its spear on the same thing
function spearWait(c,dt){const b=c.band,L=b.lead,e=b.eye,tp=e===player?player.pos:e.pos,k=b.members.indexOf(c),s=(k&1?1:-1)*(k>1?1.6:1);OV2.copy(L.pos).sub(tp);OV2.y*=0.3;const l=OV2.length()||1;OV2.multiplyScalar(1/l);
  const bk=11+4*k+2*Math.sin(t*0.13+c.t0),sd=s*(10+3*Math.sin(t*0.09+c.t0*2));c.wander.set(L.pos.x+OV2.x*bk-OV2.z*sd,L.pos.y+3*Math.sin(t*0.07+c.t0),L.pos.z+OV2.z*bk+OV2.x*sd);
  const h=groundAt(c.wander.x,c.wander.z)+4;if(c.wander.y<h)c.wander.y=h;if(c.wander.y>-13)c.wander.y=-13;const D=c.pos.distanceTo(c.wander);
  const far=c.pos.distanceTo(tp);if(e===player&&far<17){OV1.copy(c.pos).sub(tp).multiplyScalar(26/(far||1)).add(tp);const fh=groundAt(OV1.x,OV1.z)+4;if(OV1.y<fh)OV1.y=fh;c.face=tp;seek(c,OV1,c.def.speed,dt,4);return;} // you have come through to it: back
  if(D>22)c.ph=1;else if(D<7)c.ph=0;if(c.ph===1&&far>30){c.face=null;seekTurn(c,c.wander,c.def.speed*0.55,dt,1.2);}else{c.face=tp;seek(c,c.wander,Math.min(3.2,D*0.35),dt,1.1);}}

// ---------- the look ----------
// About a thing at p, moving at pv: brought to the bearing az and the height el round it (at vt m/s at most) and to R from it (vin, vout), its spear on it.
// What is left of the way round, rad
function spearHold(c,p,pv,az,el,R,vt,vin,vout,dt,acc,swim){const dx=c.pos.x-p.x,dy=c.pos.y-p.y,dz=c.pos.z-p.z,h=Math.sqrt(dx*dx+dz*dz),D=Math.sqrt(h*h+dy*dy)||1,a=Math.atan2(dz,dx),e=Math.atan2(dy,h),ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e);
  const da=wrapA(az-a)*ce,de=el-e,w=Math.sqrt(da*da+de*de),v=w>1e-3?Math.min(vt,w*D*0.75)/w:0,vr=clamp((R-D)*0.55,-vin,vout),va=da*v,ve=de*v;
  let X=ca*ce*vr-sa*va-ca*se*ve,Y=se*vr+ce*ve,Z=sa*ce*vr+ca*va-sa*se*ve;if(pv){X+=pv.x*0.9;Y+=pv.y*0.9;Z+=pv.z*0.9;}
  const s=Math.sqrt(X*X+Y*Y+Z*Z);OV1.set(c.pos.x+X,c.pos.y+Y,c.pos.z+Z);const fh=groundAt(OV1.x,OV1.z)+bodyClear(c.def)+1.2;if(OV1.y<fh)OV1.y=fh;if(OV1.y>-13)OV1.y=Math.min(OV1.y,Math.max(-13,c.pos.y-1));
  if(swim){c.face=null;seekTurn(c,OV1,Math.min(s,c.def.speed*1.2),dt,1.8);}else{c.face=p;if(s>0.02)seek(c,OV1,s,dt,acc);}
  return w;}
// k of its lengths off, and never out of your light
function standAt(c,k){return Math.min(k*c.def.size,LOOK.lit);}
function bandLook(b,c,e){b.mode='look';b.t=0;b.eye=e;b.was=e;b.lead=c;b.stop=0;b.qs=null;const T=e===player?LOOK.T:LOOK.Tthing;for(const o of b.members)if(o.state==='rest')restEnd(o);
  c.state='inspect';c.target=e===player?player:null;c.inspT=T[0]+SIMR()*T[1];c.deter=0;c.shy=0;c.ph=0;c.phT=0;c.rad=standAt(c,LOOK.at)*srnd(0.9,1.15);c.az=Math.atan2(c.pos.z-e.pos.z,c.pos.x-e.pos.x);c.el=0;c.chaseT=0;}
function lookGo(c,tp){c.ph=4;c.phT=9;c.face=null;const g=c.goal||(c.goal=V3()),a=Math.atan2(c.pos.z-tp.z,c.pos.x-tp.x)+srnd(-1.1,1.1);g.set(c.pos.x+Math.cos(a)*60,0,c.pos.z+Math.sin(a)*60);const h=groundAt(g.x,g.z);g.y=clamp(c.pos.y,h+5,-16);}
function lookStep(c,dt){const b=c.band,e=b.eye,you=e===player,tp=e.pos,L=c.def.size;c.phT-=dt;
  if(c.ph===4){seekTurn(c,c.goal,c.def.speed*0.7,dt,1.5);if(c.phT<=0||c.pos.distanceTo(tp)>48){bandHadEnough(b,you);bandRove(b);}return;} // it has seen enough: it turns, and is eight metres long
  const pv=you?player.vel:e.vel||null,D=c.pos.distanceTo(tp),dx=c.pos.x-tp.x,dy=c.pos.y-tp.y,dz=c.pos.z-tp.z,near=pv?(pv.x*dx+pv.y*dy+pv.z*dz)/(D||1):0,w=you&&watches(player,c);
  if(you&&(playerGone()||player.inkT>0)||spearSafe(tp,you)||e.gone||D>c.def.detect*1.9){c.shy=9;lookGo(c,tp);return;}
  if(c.ph<3&&((near>LOOK.rush&&w&&D<LOOK.far*L*0.95)||D<LOOK.min*L)){c.ph=3;c.phT=LOOK.back+(near>4?0.6:0);c.shy++;c.az=Math.atan2(dz,dx)+srnd(-0.35,0.35);c.el=clamp(Math.atan2(dy,Math.hypot(dx,dz)),-0.4,0.3);c.rad=(LOOK.far+0.7*c.shy)*L;}
  if(c.ph===3){spearHold(c,tp,null,c.az,c.el,c.rad,2,1,c.def.speed*1.05,dt,4.5,false);if(c.phT<=0){if(c.shy>=LOOK.shy)lookGo(c,tp);else{c.ph=1;c.phT=srnd(3,5);c.rad=standAt(c,LOOK.at)*1.25;c.deter=0;}}return;} // back, shell first, its eyes still on you
  if(c.ph===0){const k=smooth(-0.35,0.55,Math.sin(t*1.25+c.t0)),v=(0.5+LOOK.in*k)*(D>LOOK.at*L*1.6?1.25:1);spearHold(c,tp,pv,c.az,c.el,c.rad,1,v,2,dt,1.6,false);if(D<c.rad+2.5){c.ph=1;c.phT=srnd(LOOK.hold[0],LOOK.hold[1]);}else if(b.t>25)c.inspT-=dt*2;if(c.inspT<=0)lookGo(c,tp);return;} // it comes on, stops, comes on
  c.inspT-=dt;if(c.inspT<=0){lookGo(c,tp);return;}
  if(w)c.deter+=dt;else c.deter=Math.max(0,c.deter-2*dt);
  const at=standAt(c,LOOK.at),lo=Math.min(LOOK.near*L,at*0.9);if(!w)c.rad=Math.max(lo,c.rad-1.5*dt);else if(c.deter>2.2&&c.rad<at)c.rad=Math.min(at,c.rad+1.3*dt); // nearer behind your back; caught at it, it stands, then gives a little
  const left=spearHold(c,tp,pv,c.az,c.el+0.05*Math.sin(t*0.8+c.t0),c.rad,c.ph===2?LOOK.round*L:0.8,near<-1?6:3,3.5,dt,c.ph===2?2.4:1.6,false);
  if(c.ph===2){if(left<0.14||c.phT<=0){c.ph=1;c.phT=srnd(LOOK.hold[0],LOOK.hold[1]);}}
  else if(c.phT<=0){c.ph=2;c.phT=7;c.az=Math.atan2(dz,dx)+(SIMR()<0.5?-1:1)*srnd(LOOK.arc[0],LOOK.arc[1]);c.el=srnd(-0.5,0.3);}} // it shifts to another side of you
function bandWise(b){return b.meal&&b.bluff>=MEAL.give.length;} // you have come at them so often, and nothing came of it, that they stand
function bandHadEnough(b,you){if(!you)return;b.bluff=0;b.you=bandYou=srnd(BAND.you[0],BAND.you[1]);for(const a of BANDS)if(a.you<bandYou)a.you=bandYou;} // and no other pack either: one a night, not one every few minutes

// ---------- the hunt ----------
function bandQP(b){return b.q===player?player.pos:b.q?b.q.pos:b.qs.pos;}
function bandHuntOn(b,q,qs){b.mode='hunt';b.t=0;b.q=q;b.qs=qs;b.eye=q||qs;b.lead=null;b.miss=0;b.got=0;b.press=0;b.safe=0;b.grip=false;b.ring=false;b.stop=0;b.strikes=0;b.wait=0;b.meal=q===player&&bandMeal(b,q);b.feint=q===player&&!b.meal;b.gap=qs?srnd(1,2.5):1e9;POP.chases++;
  const p=bandQP(b),M=b.members;let f=null,fd=-9;
  for(const c of M){if(c.state==='rest')restEnd(c);let k;if(q===player){watches(player,c);k=T3.dot(T4)/(T4.length()||1)*20-c.pos.distanceTo(p)*0.3;}else k=-c.pos.distanceTo(p);if(k>fd||!f){fd=k;f=c;}}
  const a0=Math.atan2(f.pos.z-p.z,f.pos.x-p.x);let i=0,s=1;
  for(const c of M){if(c.state==='feed'||c.state==='flee'||c.hold)continue;c.state='ring';c.target=q;c.face=null;c.chaseT=0;c.phT=0;c.shy=0;if(b.meal)c.deter=0;
    if(qs){c.ph=1;c.az=a0+i*TAU/M.length;c.el=i&1?-0.35:0.1;c.rad=RING.schoolR*c.def.size+3;i++;continue;}
    if(c===f){c.ph=0;c.az=a0;c.el=0.05;c.rad=standAt(c,b.meal?MEAL.front:RING.front);continue;}
    if(i===0){const r=Math.atan2(c.pos.z-p.z,c.pos.x-p.x);s=wrapA(r-a0)<0?-1:1;}
    const j=Math.min(i,1);c.ph=1+j;c.az=a0+s*RING.az[j]*srnd(0.9,1.08);c.el=RING.el[j];c.rad=(j?RING.low:RING.side)*c.def.size;s=-s;i++;}}
function spearSees(c){if(c.band.q!==player)return false;watches(player,c);return T3.dot(T4)/(T4.length()||1)>RING.view;} // in your view
// what every one of a hunt does between strikes: to its station, round and out of sight, then still, its spear on the quarry
function ringStep(c,dt){const b=c.band,q=b.q,you=q===player,p=bandQP(b),pv=you?player.vel:q?q.vel:null,L=c.def.size,D=c.pos.distanceTo(p),a=Math.atan2(c.pos.z-p.z,c.pos.x-p.x),e=c.el+0.04*Math.sin(t*0.9+c.t0);
  c.biteT-=dt;const da=Math.abs(wrapA(c.az-a)),w=you&&watches(player,c);let R=c.rad;
  if(c.ph===5){c.phT-=dt;spearHold(c,p,null,a,Math.atan2(c.pos.y-p.y,Math.hypot(c.pos.x-p.x,c.pos.z-p.z)),RING.way*1.15*L,1,1,c.def.speed*1.1,dt,4.5,false);if(c.phT<=0){c.ph=1;c.az=a;}return;} // driven at: straight back, shell first
  if(you&&w&&D<2.6*L){const v=(pv.x*(c.pos.x-p.x)+pv.y*(c.pos.y-p.y)+pv.z*(c.pos.z-p.z))/(D||1);if(b.meal)c.deter=v>MEAL.at[0]&&T3.dot(T4)/(T4.length()||1)>MEAL.at[1]?c.deter+dt:Math.max(0,c.deter-2*dt);if(b.meal?c.deter>MEAL.at[2]&&!bandWise(b):v>RING.press){c.deter=0;b.press+=1.1;c.ph=5;c.phT=1.9;return;}}
  if(b.grip)R*=0.8;else if(c.ph===0&&you&&!b.meal){if(w)c.deter=Math.min(4,c.deter+dt);else c.deter=Math.max(-3,c.deter-dt);R*=c.deter>2?1.12:c.deter<-1?0.82:1;} // the one you see gives when you stare and comes on when you look away
  const far=da>0.55&&!b.qs;if(far)R=Math.max(R,RING.way*L);
  const pulse=c.ph===0&&D>R+3?0.35+0.65*smooth(-0.35,0.55,Math.sin(t*1.25+c.t0)):1;
  spearHold(c,p,pv,c.az,e,R,far?RING.v*L:3,(c.ph===0?5:7)*pulse,4,dt,c.ph===0?1.7:2.2,far&&D>3.4*L);}
// it goes off the way it points: a jet along its own length, whatever way it was drifting
function spearOff(c){const v=c.vel.length();if(v<4){OV2.set(0,0,1).applyQuaternion(c.g.quaternion);c.vel.copy(OV2).multiplyScalar(Math.max(0.6,v));}}
function strikeOn(c,tg){const b=c.band;spearOff(c);b.lead=c;b.mark=tg;b.strikes++;c.state='chase';c.target=tg;c.bored=0;c.chaseT=0;c.sink=1;c.missN=0;c.biteT=0;c.commitT=0;c.coastT=0;c.pivotT=0;c.face=null;c.phT=0;c.home.copy(c.pos);b.grip=false;}
// the first run at you is a feint: across before your face at arm's length, whole speed and nothing taken — it sees how you move, and you know what you have to do with
function feintOn(c,p){spearOff(c);c.band.feinter=c;const g=c.goal||(c.goal=V3());OV2.set(0,0,1).applyQuaternion(player.g.quaternion);const F=RING.feint*c.def.size;g.set(p.x+OV2.x*F,p.y+OV2.y*F*0.5+0.4,p.z+OV2.z*F);OV1.copy(g).sub(c.pos);const l=OV1.length()||1;OV1.multiplyScalar(1/l);g.set(g.x+OV1.x*40,g.y+OV1.y*12,g.z+OV1.z*40);
  c.state='pass';c.phT=l/(c.def.speed*1.15)+1.9;c.target=null;c.face=null;}
// what it has its spear on, for its arms (arms.js armAim): shut together before it while it looks, waits or feints — they open in the last length of a strike that
// is meant, so arms that open are the sign
function spearAim(c){return c.face||(c.state==='pass'&&c.band.feinter===c?c.goal:null);}
// past it and on: it does not stop, and it does not go round it
function passOn(c,veer){const v=c.vel,g=c.goal||(c.goal=V3());OV1.copy(v);if(OV1.lengthSq()<1)OV1.set(0,0,1).applyQuaternion(c.g.quaternion);OV1.y*=0.6;OV1.normalize();const s=Math.sin(veer),k=Math.cos(veer),x=OV1.x*k-OV1.z*s,z=OV1.x*s+OV1.z*k;g.set(c.pos.x+x*60,c.pos.y+OV1.y*30,c.pos.z+z*60);const h=groundAt(g.x,g.z)+5;g.y=clamp(g.y,h,Math.max(h,-15));
  c.band.feinter=null;c.state='pass';c.phT=srnd(1.7,2.5);c.target=null;c.grab=null;c.face=null;c.commitT=0;c.coastT=0;c.strikeT=0;if(c.hold)releaseHold(c.hold);}
function passStep(c,dt){const b=c.band;c.phT-=dt;c.biteT-=dt;const h=groundAt(c.pos.x+c.vel.x,c.pos.z+c.vel.z)+4;if(c.goal.y<h)c.goal.y=h;seekTurn(c,c.goal,c.def.speed*1.15,dt,1.4);if(c.phT>0)return;
  if(b.mode!=='hunt'){c.state='wander';return;}b.feinter=null;const p=bandQP(b);c.state='ring';c.ph=1;c.target=b.q;c.az=Math.atan2(c.pos.z-p.z,c.pos.x-p.x);c.el=clamp(Math.atan2(c.pos.y-p.y,Math.hypot(c.pos.x-p.x,c.pos.z-p.z)),-0.8,0.1);c.rad=(b.qs?RING.schoolR:RING.side)*c.def.size+(b.qs?3:0);
  for(const o of b.members)if(o!==c&&o.state==='ring'&&Math.abs(wrapA(o.az-c.az))<0.8)c.az=o.az+(wrapA(c.az-o.az)<0?-1:1)*1.2;} // not where another stands
function bandHunt(b,dt){const you=b.q===player,qs=b.qs,M=b.members;
  if(you?playerGone():qs?schoolLive(qs)<3:!b.q.alive){if(b.q&&!you&&b.q.dead)for(const c of M)if(c.state!=='feed'&&!c.hold){c.state='feed';c.feedAt=b.q;c.feedT=srnd(12,24);c.target=null;c.face=null;}bandHadEnough(b,you);b.back=0;b.sat=srnd(BAND.sat[0],BAND.sat[1]);bandRove(b);return;} // it is over: what is left is shared
  const p=bandQP(b);let s=null,n=0,at=0,md=1e9;
  for(const c of M){const D=c.pos.distanceTo(p);if(D<md)md=D;if(c.state==='chase'||c.state==='pass')s=c.state==='chase'?c:s;if(c.state==='wander'&&c===b.lead){if(b.mark&&b.mark!==player&&!b.mark.alive)b.got++;strikeOver(b,c,0,0);return;} // it has swallowed it in passing (combat.js combatBite)
    if(c.state==='wander'){c.state='ring';c.ph=1;c.az=Math.atan2(c.pos.z-p.z,c.pos.x-p.x);c.rad=RING.side*c.def.size;c.target=b.q;}
    if(c.state==='ring'){n++;if(D<c.rad+RING.ready*c.def.size&&Math.abs(wrapA(c.az-Math.atan2(c.pos.z-p.z,c.pos.x-p.x)))<0.6)at++;}
    if(c.blood>BLOOD.weak*0.6||c.state==='flee'){bandBreak(b,p,'hurt',true);return;}}
  if(!qs){ // got away from
    if(spearSafe(p,you))b.safe+=dt;else b.safe=Math.max(0,b.safe-0.5*dt);
    if(b.safe>(you?OUT.t:OUT.t*0.3)){bandHadEnough(b,you);b.why='out';bandCalm(b,p);return;}
    if(md>OUT.far){b.press+=dt*RING.give/OUT.farT;}else b.press=Math.max(0,b.press-0.12*dt);
    if(b.press>(b.meal&&md<=OUT.far&&!bandWise(b)?MEAL.give[b.bluff]:RING.give)){bandBreak(b,p,md>OUT.far?'lost':'driven',true);return;}
    if(bandLone(b,b.q)){bandBreak(b,p,'alone',false);return;} // the last of them
    if(b.miss>=(b.meal?MEAL.heart:RING.heart)||b.t>RING.T){bandBreak(b,p,'heart',false);return;}
    if(you&&player.inkT>0&&!s)b.gap=Math.max(b.gap,3);
    if(!b.ring&&(at>=Math.min(2,M.length)||b.t>18)){b.ring=true;const G=b.meal?MEAL.first:RING.first;b.gap=srnd(G[0],G[1]);}}
  else if(b.got>=RING.catch||b.t>RING.schoolT||schoolSafe(qs)){bandCalm(b,p);return;}
  if(s){spearStrike(b,s,dt);return;}
  if(b.meal&&you&&n&&b.t>1.5&&b.safe<=0.4){let f=null,fd=MEAL.run[1];for(const c of M){if(c.state!=='ring'||c.biteT>0||c.ph===5)continue;const D=c.pos.distanceTo(p);if(D<fd){fd=D;f=c;}}
    if(f){const v=player.vel,u=((p.x-f.pos.x)*v.x+(p.y-f.pos.y)*v.y+(p.z-f.pos.z)*v.z)/(fd||1);b.wait=u>MEAL.run[0]?b.wait+dt:0;if(b.wait>0.8){b.wait=0;b.ring=true;strikeOn(f,player);return;}}} // it runs: the nearest goes after it, and the ring closes on the way
  if(b.gap>0||!n||(!qs&&b.safe>0.4))return;
  // whose turn: one you do not see, at its station; of a school, the one with the most of it before its spear
  let best=null,bs=-1e9;for(const c of M){if(c.state!=='ring'||c.biteT>0||c.ph===5)continue;const D=c.pos.distanceTo(p);if(D>c.rad+RING.ready*c.def.size+4)continue;const sees=you&&spearSees(c);if(sees&&!b.meal)continue;const k=(sees?-12:0)+(qs?-D+SIMR()*8:(c.ph===0?-6:0)-Math.abs(D-c.rad)+SIMR()*4);if(k>bs){bs=k;best=c;}}
  if(!best){b.gap=0.3;if(you&&(b.wait+=0.3)>1.8)bandRoundYou(b,p);return;}
  b.wait=0;
  if(b.feint){b.feint=false;feintOn(best,p);b.gap=srnd(5,7);return;}
  const tg=qs?schoolMark(best,qs):b.q;if(tg)strikeOn(best,tg);else b.gap=0.5;}
// you have them all before you: the one furthest to the side goes round, out and under, to come from where you do not look
function bandRoundYou(b,p){let g=null,gd=2;b.wait=0;for(const c of b.members){if(c.state!=='ring'||c.ph===5)continue;watches(player,c);const k=T3.dot(T4)/(T4.length()||1);if(k<gd){gd=k;g=c;}}if(!g)return;
  watches(player,g);const f=Math.atan2(T3.z,T3.x),a=Math.atan2(g.pos.z-p.z,g.pos.x-p.x),s=wrapA(a-f)<0?-1:1;g.ph=2;g.az=f+s*srnd(1.9,2.7);g.el=RING.el[1]*srnd(0.6,1);g.rad=RING.side*g.def.size;}
// the fish of a school nearest the line through its middle
function schoolMark(c,s){OV1.copy(s.pos).sub(c.pos).normalize();let best=null,bd=1e9;for(const o of s.members){if(!o.alive)continue;OV2.copy(o.pos).sub(c.pos);const a=OV2.dot(OV1);if(a<3)continue;const e=OV2.addScaledVector(OV1,-a).length()+Math.abs(a-c.pos.distanceTo(s.pos))*0.3;if(e<bd){bd=e;best=o;}}return best;}
// a strike in hand: broken off if you turn to it in time; past and on when it has missed or let go
function spearStrike(b,c,dt){const you=b.q===player,p=bandQP(b);if(c.hold){b.grip=true;return;}
  if(b.grip){b.grip=false;if(b.qs&&b.mark&&!b.mark.alive)b.got++;strikeOver(b,c,0,0);return;}
  if(you&&c.commitT<=0&&c.pos.distanceTo(p)>RING.balkD*c.def.size){watches(player,c);if(T3.dot(T4)/(T4.length()||1)>RING.balk&&(!b.meal||(!bandWise(b)&&T4.dot(player.vel)/(T4.length()||1)>RING.press)))c.phT+=dt;if(c.phT>RING.balkT){strikeOver(b,c,1,(c.t0>50?1:-1)*srnd(0.5,0.9));return;}} // you have turned to it: it goes by, wide
  if(c.missN>0||c.chaseT>(b.meal?MEAL.run[2]:4.5))strikeOver(b,c,1,0);}
function strikeOver(b,c,miss,veer){b.miss+=miss;passOn(c,veer);b.lead=null;const G=b.qs?RING.school:b.meal?MEAL.gap:RING.gap;b.gap=srnd(G[0],G[1]);if(b.q===player&&spearSees(c))b.gap=Math.min(b.gap,RING.soon);} // you follow it with your eyes: the next is behind you
// a hunt let go: they turn and swim off, together
function bandCalm(b,p){if(b.q!==player)for(const c of b.members)c.cool=srnd(150,300);if(b.qs)b.sat=srnd(BAND.sat[0],BAND.sat[1]);b.back=0;for(const c of b.members)if(c.state==='chase'&&!c.hold)passOn(c,0);bandRove(b);bandAway(b,p,100);}
// broken: each its own way at its best speed, and once, if they are hungry still, back
function bandBreak(b,from,why,again){const you=b.eye===player||b.q===player;b.why=why;if(!you){b.sat=Math.max(b.sat,srnd(60,120));b.eyeT=Math.max(b.eyeT,srnd(20,40));}if(b.q&&!you)for(const c of b.members)c.cool=srnd(150,300);b.qs=null;for(const c of b.members){if(c.state==='feed'&&why!=='ridge')continue;if(c.state==='flee')continue;dropTarget(c);const a=Math.atan2(c.pos.z-from.z,c.pos.x-from.x)+srnd(-0.5,0.5),g=c.goal||(c.goal=V3());g.set(c.pos.x+Math.cos(a)*70,0,c.pos.z+Math.sin(a)*70);g.y=clamp(c.pos.y-4,groundAt(g.x,g.z)+5,-16);c.state='pass';c.phT=srnd(4,6.5);}
  if(you){if(again&&why==='driven'&&b.meal){const w=MEAL.back[Math.min(b.bluff,MEAL.back.length-1)];b.bluff++;b.you=srnd(w[0],w[1]);}else if(again&&b.back<1&&bandNeed(b)>0.15){b.back++;b.you=srnd(30,60);}else{b.back=0;bandHadEnough(b,true);}}
  b.mode='rove';b.t=0;b.q=null;b.lead=null;b.eye=null;b.grip=false;b.ring=false;bandAway(b,from,b.bluff>0?45:110);b.legT=-20;}

// ---------- one ortho's step ----------
function updateSpear(c,dt){const s0=c.state,b=c.band;
  if(s0==='feed'||s0==='flee'||s0==='chase'){updateHunter(c,dt);return;}
  if(hungerTick(c,dt))return;c.cool-=dt;
  if(!b){bandJoin(c);return;}
  c.scanT-=dt;if(c.scanT<=0){c.scanT=0.4;c.awake=awakeC(c);const up=c.awake>REST.off||bandNeed(b)>0;if(c.state==='rest'){if(up||(bandHi&&b.pos.y<BAND.night[0]))restEnd(c);}else if(c.state==='wander'&&b.mode==='rove'&&!bandHi&&c.awake<REST.on&&!(bandNeed(b)>0)&&groundAt(c.pos.x,c.pos.z)<BAND.day[1]+8&&!b.qs){c.home.copy(c.pos);restBegin(c);}}
  switch(c.state){
    case 'rest':if(c.pos.distanceTo(b.pos)>34){c.home.copy(b.pos);c.wander.copy(b.pos);}restStep(c,dt);break;
    case 'inspect':if(b.mode==='look'&&b.lead===c)lookStep(c,dt);else dropTarget(c);break;
    case 'ring':if(b.mode==='hunt')ringStep(c,dt);else dropTarget(c);break;
    case 'pass':passStep(c,dt);break;
    default:if(b.mode==='look'&&b.lead&&b.lead!==c&&b.eye)spearWait(c,dt);else roveStep(c,dt);}}

// ---------- what fears them ----------
// a small hunter by itself (the needle) that makes one out goes for cover among the rock and stays there a while; the grazers have their own fright, dens and
// herd (updateGrazer), the schools theirs (below)
function spearScare(b){const e=b.members[0].def;for(const o of cgNear(b.pos.x,b.pos.z,24)||creatures){if(!o.alive||o.def.role!=='hunter'||o.def.size>2||e.prey.indexOf(o.kind)<0||o.state==='flee'||o.hold||o.held>0||o.soft)continue;let c=null,cd=22;for(const m of b.members){if(m.state==='rest')continue;const d=m.pos.distanceTo(o.pos);if(d<cd){cd=d;c=m;}}if(!c||!notices(o.def,o.pos.y,c,cd,22))continue;
    dropTarget(o,8);o.state='flee';o.fleeT=srnd(6,10);o.dread=c;const g=o.goal||(o.goal=V3());if(!coverSpot(o,g)||(g.x-o.pos.x)*(c.pos.x-o.pos.x)+(g.z-o.pos.z)*(c.pos.z-o.pos.z)>0)o.goal=null;}}
// the one of a pack a school makes out coming, within SPEAR_FLASH[0] m (creatures_ai.js updateSchools, four times a second)
const SPEAR_FLASH=[24,15,2.2]; // m a school knows one from; m its fish break from one; m past its middle that they close in behind it
function spearBy(s,md){let best=null,bd=SPEAR_FLASH[0];for(const b of BANDS)for(const c of b.members){if(c.state==='rest'||!c.alive)continue;const d=c.pos.distanceTo(s.pos);if(d<bd&&notices(md,s.pos.y,c,d,SPEAR_FLASH[0])){bd=d;best=c;}}return best;}
// a fish of it (updateBoid): out of the spear's line to either side, and closed again once it is through — the fountain of Earth's schools. Into T3; 1 if it flees
function spearFlash(c,o){const dx=c.pos.x-o.pos.x,dy=c.pos.y-o.pos.y,dz=c.pos.z-o.pos.z,D=Math.sqrt(dx*dx+dy*dy+dz*dz)||0.01,v=o.vel,V=v.length();if(D>SPEAR_FLASH[1])return 0;
  if(V<3){if(D>9)return 0;T3.x+=dx/D*1.6;T3.y+=dy/D*1.6;T3.z+=dz/D*1.6;return 1;}
  const a=(dx*v.x+dy*v.y+dz*v.z)/V;if(a<-SPEAR_FLASH[2])return 0;let px=dx-v.x/V*a,py=dy-v.y/V*a,pz=dz-v.z/V*a,p=Math.sqrt(px*px+py*py+pz*pz);if(p<0.2){const s=c.t0>50?1:-1;px=-v.z/V*s;py=0.3;pz=v.x/V*s;p=1;}
  const k=2.6/p;T3.x+=px*k+v.x/V*0.7;T3.y+=py*k*1.6;T3.z+=pz*k+v.z/V*0.7;return 1;}
