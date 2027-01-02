// player.js — the player as a spec (any species of the roster since v11.75), movement in water / air / on land, camera, bite, abilities, damage and death
// legs (derive's, off the spec) make it a walker on the ground, wet or dry (v11.78, WALK below: landSpeed, the calculator's Froude speed; the hop and the jump) instead of a swimmer that flops.
// The player is a spec (v11.68): the numbers come off the build (statsOf: derive with the spec's locks over it). v11.71: no preset carries a lock — speed,
// accel and turn are derive's for the player as for every animal (the person, 21 Sep 2026), the contact mass is every creature's rule (bodyMass: size
// cubed, floored), the bite's size the lab's rule. v11.75 (the person, 21 Sep 2026: the founder is any existing species of the chosen clade — the roster is
// the presets): the presets' hand numbers are gone. The camera's arm is the body's length (CAM_BODY), the jet's squeeze and the sprint are derive's own
// terms (DERIVE_K.jetImp, .burst), what is not physics — venom, immunity — is the founder species' DEFS row (creatures_defs.js founderDef, the seam
// LINEAGE §8.2's derived DEFS replaces), and an ability is a part's (ABILITIES below: the table stands in for the ganglion model the person described —
// a neuron cluster driving a motor cortex, a body with a long list of things it can do — CREATOR.md). size: the spec's half-length (disturbance, flow,
// contact); mass: for contact with creatures (size³ for them).
// v11.309 (PLANET, the roster's head; the person, 10 Dec 2026: no player species — "scrap things at 3–3.5 m"; "let the player begin as a land animal"):
// the soft-arm, the finback and the coilshell are gone, and with them the presets. A player is a species of the world, grown, or one made in the creator:
// its clade's id is its founder's (creatures_defs.js founderOf), and a new game offers each clade's founder (FOUNDER_OF: the arrow, the needle, the
// scuttle — a walker, which starts on the strand: startSpot) and every species seen up close. What the presets' id stood for besides — the kind of body,
// for combat.js PLAYER_GRIP and the crusher's preyClade — is bodyKind's.
const CAM_BODY={at:1.04,per:1.79,share:2.47,least:3}; // v11.75: the third-person arm, m, from the body's length (derive's trunk: nose to tail with the parts, less a head ahead of the trunk): at + per × L — fitted to the old presets' hands (6.5 at 3.06 m, 7.5 at 3.62); a sickle at 11.4 m is framed from 21. A body under a metre and a half fills the share of the screen that one of that length does (v11.506: share, arm over trunk, the arrow's to v11.497), but is seen from no nearer than `least`, and under 1.1 m as it was
// An ability is a part's (v11.75): each of the game's abilities tied to the part that makes it physically possible, in this order — the first that fits
// is Q, and a body with none of them has none. ink: the mantle, or the cups (the ink sac is an organ of the jet's cavity); stun: a tail that swings (the finback's blow);
// withdraw: a coiled soft body with a shell wide enough to pull into (the shell's aperture at least the body's radius); ram: the ram's blow (combat.js
// RAM, the world's rule for the striker); shut: the plates drawn down (the scuttle's valves; PLANET: clamped shut when threatened — the covering reads
// shell, combat.js coverAt, and the body is still; not invulnerable, the edge decides). The three roster players keep exactly the one they had
const ABILITIES=[
  {id:'ink',part:'the jet',fits:sp=>sp.core.kind==='mantle'||sp.core.kind==='cups'}, // v11.506: the cups are a pump with a cavity as the mantle is
  {id:'stun',part:'the tail',fits:sp=>sp.parts.some(p=>p.kind==='tail'&&p.style!=='stub')},
  {id:'withdraw',part:'the shell',fits:sp=>sp.core.kind==='keeled'||sp.core.kind==='coilbody'&&sp.parts.some(p=>p.kind==='shell'&&(p.style==='coil'?p.R1:p.style==='wound'?p.r0*(1-WOUND.thick):p.r0)>=(sp.core.R||0))},
  {id:'ram',part:'the ram',fits:sp=>sp.parts.some(p=>p.kind==='weapon'&&p.style==='ram')},
  {id:'shut',part:'the plates',fits:sp=>sp.core.kind==='plated'||sp.parts.some(p=>p.kind==='valves')} // v11.NNN: a plated body draws its limbs in under its plates and holds them down; nothing on it shuts but that
];
const LEGS_BACK=['placed','walk','hang','march','tread'],LEGS_AWK=0.55; // v11.78: the leg styles built to step backward — jointed pairs. v11.79 (the person, 22 Sep 2026: "any pair of legs should be able to back up as long as it makes sense … if your back legs don't work you can't use your front very well, but you could probably try"): a paddle row (rock, swim) and the raptors' rear pairs back too, awkwardly, at LEGS_AWK of a jointed pair's rate
function legsBackOf(spec){let sp;try{sp=fillSpec(spec);}catch(e){return 0;}let k=0;for(const p of sp.parts)if(p.kind==='legs')k=Math.max(k,LEGS_BACK.indexOf(p.style)>=0?1:LEGS_AWK);return k;} // the best backing any pair of its legs can manage, 0 if it has none
function abilitiesOf(spec){let sp;try{sp=fillSpec(spec);}catch(e){return [];}return ABILITIES.filter(a=>a.fits(sp)).map(a=>a.id);} // every ability the body has, in the table's order (fillSpec: the registry's defaults where the spec is silent)
function bodyKind(spec){return spec.clade==='ringmouths'?(spec.core&&spec.core.kind==='coilbody'?'coiled':'arms'):'other';} // the kind of body a spec is (v11.309; presetFor's to v11.308): a coiled ringmouth, another ringmouth, anything else — combat.js PLAYER_GRIP, the crusher's preyClade
function nameOf(id){const r=ROSTER.find(q=>q.id===id);return r&&r.name||id;}
function camBody(L){return Math.min(CAM_BODY.at+CAM_BODY.per*L,Math.max(CAM_BODY.share*L,CAM_BODY.least));}
function playerClade(spec,j){ // the player's clade object from a spec: what player.js, combat.js and the rest read as player.clade. j: a hatchling's scale (v11.69: ECO.juv until grown; v11.76 a hingeshell's steps at its moults), the numbers scaled as the world's juveniles' are (creatures_ai.js scaledDef)
  j=j||1;const st=statsOf(spec),fo=founderOf(spec),fd=founderDef(spec),ab=abilitiesOf(spec),sq=Math.sqrt(j);
  const wg=wingsOf(st,j); // v11.371 (flight.js): the wings' numbers, null on a body with none
  return {id:fo||spec.id,kind:bodyKind(spec),name:spec.id&&spec.id!==fo?spec.id:nameOf(fo||spec.id),spec:spec,build:j===1?()=>compile(spec):()=>compile(spec,j*(spec.s||1)),juv:j<1?j:0,
    speed:st.speed*sq,accel:st.accel,turn:st.turn,turnYaw:st.turnYaw,turnPitch:st.turnPitch,liftV:st.liftV*sq,mass:wg?+wg.m.toFixed(2):+(st.mass*1000*j*j*j).toFixed(1),bite:Math.round(st.mass*3+2)*j*j,size:spec.size*j,jet:!!st.jet,legs:!!st.legs,landSpeed:st.legs?st.walk*sq:wg?FLY.walk*sq:undefined,flies:wg, // bite for a spec without the lock: the lab's DEFS rule (specExport, dmg = mass × 3)
    sprint:st.burst>1?st.burst:undefined,jetImp:st.jet?st.jetImp*sq:undefined,jetJ:st.jet?JET.push*(st.speed+0.4*st.jetImp)*sq:undefined,buoy:wg?'floats':st.buoyancy,deepY:st.deepY,mode:st.mode,canSwim:st.mode!=='walk',legsBack:legsBackOf(spec),clear:fd&&fd.clear!==undefined?fd.clear*j:spec.size*j*0.35,cam:+camBody(Math.max(st.trunk*j,wg?0.85*wg.b:0)).toFixed(1),venom:fd?fd.venom:undefined,immune:!!(fd&&fd.immune),founder:founderOf(spec),abilities:ab,ability:ab[0]||null}; // v11.75: every number off the build or the founder's row; a hatchling's arm and kick with its scale. mass (v11.91): derive's, in kg — every body's (combat.js kgOfBody)
}
const CLADES=['ringmouths','slowbloods','hingeshells'].map(k=>playerClade(SPECS[FOUNDER_OF[k]])); // v11.309: each clade's founder as a new game offers it (the arrow, the needle, the scuttle), in that order — the tests' and the benches' choose(0), choose(1), choose(2)
// The stage (v11.280; TETHYS.md, the person, 4 Dec 2026: "the player should start in the shallows somewhere"): where the bestiary, the lab, the title
// screen's first shot, a respawn and every test's player stand — to v11.279 ours' lagoon at the origin (its floor −21.5). Now the generator's: the shallows
// nearest the origin (the plume track's first anchor, region.js RG_ANCHOR), found at load by rings STAGE.step apart from it — the first point inside the
// world whose ground lies within STAGE.h and whose eight neighbours STAGE.r away lie within STAGE.flat of it. A new game starts elsewhere: in shallows at
// random (startSpot, save.js startNew)
const STAGE={h:[-24,-18],r:16,flat:3,step:200,x:0,z:0};
function shallowAt(x,z,lo,hi){const h=sampleH(x,z);if(!(h>=lo&&h<=hi))return false;for(let k=0;k<8;k++){const a=k*TAU/8;if(Math.abs(sampleH(x+Math.cos(a)*STAGE.r,z+Math.sin(a)*STAGE.r)-h)>STAGE.flat)return false;}return true;}
{RF.on=false;let found=false;for(let r=0;r<80000&&!found;r+=STAGE.step){const n=Math.max(1,Math.round(TAU*r/STAGE.step));for(let k=0;k<n;k++){const a=k*TAU/n,x=Math.cos(a)*r,z=Math.sin(a)*r;if(inWorld(x,z,500)&&shallowAt(x,z,STAGE.h[0],STAGE.h[1])){STAGE.x=x;STAGE.z=z;found=true;break;}}}RF.on=true;RB.keep=[STAGE.x,STAGE.z,45];} // v11.447: found on the rock under the reef, where it was before the reef came to this shore; and no block of the reef stands on its floor, for the bestiary shows its animals there (RB.keep, m)
let floor0=-1e9;for(let a=0;a<TAU;a+=0.3)for(let r=0;r<=16;r+=4)floor0=Math.max(floor0,sampleH(STAGE.x+Math.cos(a)*r,STAGE.z+Math.sin(a)*r));
const dispY=floor0+4.5,spawnPos=V3(STAGE.x,floor0+3,STAGE.z);
// a start `somewhere at random` (every new game's to v11.392; now the picker's second word, pick.js pickAny): shallows anywhere in the world (the person, 4 Dec 2026: "any random shallows works because I can TP around"), the ground
// within START_H and level as the stage's; the stage if nothing is found. Math.random: a new game's place is chosen once, before the sim runs, and saved.
// v11.309 (the person, 10 Dec 2026: "let the player begin as a land animal … right now I flop around on land"): a body with legs (the scuttle) starts
// on the strand instead, the ground within START_LAND — over spring high water (world.js TIDE_A1, +4.5 m) and the swash, the strand cover's foot (flora.js STRAND_FOOT) — and set down on it
const START_H=[-16,-6],START_LAND=[5.5,14];
function startSpot(C){if(C&&C.flies){const p=startSpot(null);p.y=FLY_H;return p;} // v11.371: a flyer starts gliding (flight.js flyStart)
  const land=!!(C&&C.legs),h=land?START_LAND:START_H;for(let k=0;k<20000;k++){const x=WX0+2000+(WX1-WX0-4000)*Math.random(),z=WZ0+2000+(WZ1-WZ0-4000)*Math.random();if(shallowAt(x,z,h[0],h[1])&&!rbOn(()=>rbNear(x,z)))return V3(x,sampleH(x,z)+(land?(C.clear||0.3)+0.3:3),z);}return spawnPos.clone();}
/** @typedef {{clade:any,pos:any,vel:any,camO:any,camF:any,yaw:any,pitch:any,byaw:any,bpitch:any,angV:any,g:any,b:any,anim:any,inkT:any,withdrawn:any,cd:any,jetT:any,hurtT:any,lastHurt:any,dead:any,pulse:any,jt:any,spd:any,biteCD:any,sub:any,wet:any,grounded:any,flopT:any,camAbove:any,camFlipT:any,fp:any,mass:any,bound:any,reach:any,shapesW:any,chainW:any,grab:any,grabT:any,heldT:any,heldK:any,holding:any,armT:any,touchF:any,armG:any,armS:any,armF:any,hold:any,held:any,grabKey:any,grabCD:any,bleed:any,blood:any,wounds:any,paraT:any,stungT:any,sickT:any,hunger:any,starveT:any,waste:any,soft:any,shut:any,armsLost:any,regrow:any,cause:any,speedK:any,turnK:any,live:any,lost:any,cWith:any,onPad:any,def:any,hitRk:any,hitFl:any,landV:any,wasGrounded:any,away:any,sprint:any,eaten:any,oxyD:any,chokeT:any,hopT:any,snapT:any,fovKickT:any,nudgeT:any,nudgeD:any,sw:any,swT:any,ro:any,fl:any,rollV:any,rollBias:any,turnV:any,accV:any,fxAcc:any,fxJet:any,fxFlop:any,wpn:any}} Player — every key the player carries, closed: the literal below in the same order; a key added to it goes here too (v11.193, test/types.js: its last twenty keys — fovKickT, eaten, away… — were set only as play went; they are declared in the literal now, unset, so the player is one shape) */
const player=/** @type {Player} */({clade:null,pos:V3(STAGE.x,dispY,STAGE.z),vel:V3(0,0,0),camO:V3(0,0,0),camF:false,yaw:0,pitch:0,byaw:0,bpitch:0,angV:0,g:null,b:null,anim:null,inkT:0,withdrawn:false,cd:0,jetT:0,hurtT:0,lastHurt:-100,dead:true,pulse:0,jt:new Mantle(),spd:0,biteCD:0,sub:1,wet:true,grounded:false,flopT:0,camAbove:false,camFlipT:0,fp:false,
  mass:6,bound:0,reach:0,shapesW:null,chainW:null,grab:null,grabT:0,heldT:0,heldK:1,holding:0,armT:0,touchF:-1,armG:0,armS:0,armF:false,hold:null,held:0,grabKey:false,grabCD:0,bleed:0,blood:0,wounds:null,paraT:0,stungT:0,sickT:0,hunger:0,starveT:0,waste:0,soft:false,shut:false,armsLost:0,regrow:null,cause:'',speedK:1,turnK:1,live:null,lost:null,cWith:null,onPad:null,def:{size:1.6},hitRk:0,hitFl:0,landV:0,wasGrounded:false,away:undefined,sprint:undefined,eaten:undefined,oxyD:undefined,chokeT:undefined,hopT:undefined,snapT:undefined,fovKickT:undefined,nudgeT:undefined,nudgeD:undefined,sw:undefined,swT:undefined,ro:undefined,fl:flyState(),rollV:undefined,rollBias:undefined,turnV:undefined,accV:undefined,fxAcc:undefined,fxJet:undefined,fxFlop:undefined,wpn:null}); // hitRk/hitFl: this frame's push was against rock / a plant; landV: the speed of the last landing on the floor (audio.js consumes both) // def.size: creatures read it when the player is their target
// Out of the world (v11.72.1, the person, 21 Sep 2026: "the game should teleport the player out of existence temporarily or make them invis/invuln while
// they edit"): while the editor at conception is open (line.js conceiveOpen) the body is hidden and nothing in the world can see, smell, chase, hold,
// sting or flee it — every read of the player as a thing to react to in creatures_ai.js and combat.js asks playerGone(), which death answers too.
function playerGone(){return player.dead||!!player.away||crvGhost();} // crvGhost (v11.376, creative.js): unseen, flying by hand, or the camera out
// The stomach (v11.73, LINEAGE §6's fuel half; DIRECTION decision 3). One rule for every animal (the person, 21 Sep 2026): player.hunger is the
// clock every hunter runs — 0 fed, 1 starving, over its kind's cycle (ecology.js ecoOf on the line kind: the finback's 0.78 game days), fed by a
// gulp or a kill by the prey's food over the kind's meal (creatures_ai.js kill), by a mouthful at a carcass at the world's rate (eatAt: a
// hunter's min(mass/75, meal/20) a second — a click is EAT.bite seconds of it), and dead STARVE_T cycles after it reaches 1 (hungerTick).
// A clutch is paid from it (line.js clutchHunger). Shown on the readout only: the text rule has no bar, and how the body itself might show it is
// the person's to decide (CHANGELOG v11.73, Unseen).
const EAT={bite:1}; // s of the world's feeding rate one bite (click) at a carcass is worth — the player's jaw is deliberate: 20 bites fill a stomach from starving
let hlSpec=null,hlCost=0;
// ---------- the oxygen debt (v11.101, DEEP.md §9; the person, 10 Nov 2026: the oxygen minimum survivable) ----------
// Below the light the water holds less oxygen (world.js oxyAt: ~0.25 of the surface's in the minimum's core over the island's fed water).
// Under the body's tolerance a debt builds — slowly, by how far under — and clears again above it: the sprint goes first, then the body's
// ability, then its speed; in the minimum it never kills. Under a basin's chemocline (no oxygen at all) it fills fast and, full, kills.
// The tolerance is the body's: a slowblood (low metabolism, PLANET) asks less; the deep line's residents (the pall's row, `deep`) almost none.
const OXYD={tol:{other:0.5,slow:0.3,deep:0.12},fill:100,rec:25,sprint:0.35,ability:0.6,slow:0.85,slowK:0.7,drain:35,choke:20}; // tolerances (share of the surface's); s to fill at one tolerance-width under (0.25 against 0.5 fills in 200 s); s to clear from full; the debt at which the sprint, the ability and then speed go; the speed left at full debt; s to fill under a chemocline; s full there before death
const oxyEl=document.getElementById('oxy');let oxyShown=-1;
function oxyTol(P){const sp=P.clade.spec,D=DEFS[lineKind(sp)];return D&&D.deep?OXYD.tol.deep:sp.clade==='slowbloods'?OXYD.tol.slow:OXYD.tol.other;}
function oxyTick(P,dt){if(P.sub<0.3)return false; // in the air the gills are not the question
  const o=oxyAt(P.pos.x,P.pos.y,P.pos.z),an=o<=0&&underChemo(P.pos.x,P.pos.y,P.pos.z),tol=oxyTol(P);let D=P.oxyD||0;
  if(an)D+=dt/OXYD.drain;else if(o<tol)D+=(tol-o)/tol*dt/OXYD.fill;else D-=dt/OXYD.rec;
  P.oxyD=D=clamp(D,0,1);
  if(an&&D>=1){P.chokeT=(P.chokeT||0)+dt;if(P.chokeT>OXYD.choke){P.oxyD=0;P.chokeT=0;oxyView(0);die('suffocated under the chemocline');return true;}}else P.chokeT=0;
  oxyView(D);return false;}
const DEEP_SOFT=12; // m: over the last of these above a gas shell's floor the player's descent is slowed to nothing (v11.223.1)
function oxySlow(P){const D=P.oxyD||0;return D>OXYD.slow?lerp(1,OXYD.slowK,smooth(OXYD.slow,1,D)):1;}
function oxyView(D){const v=0.8*smooth(0.15,1,D);if(Math.abs(v-oxyShown)>0.01&&oxyEl){oxyEl.style.opacity=v.toFixed(2);oxyShown=v;}} // the view closes in, dark, as the debt grows
function hungerLine(){const P=player,C=P.clade;if(!C||mode!=='play')return '';if((P.oxyD||0)>0.005)return hungerLine0()+'  oxygen debt '+P.oxyD.toFixed(2)+(P.chokeT>0?' choking '+P.chokeT.toFixed(0)+'s':'');return hungerLine0();}
function hungerLine0(){const P=player,C=P.clade;const K=eaterK(P);if(hlSpec!==C.spec){hlSpec=C.spec;hlCost=clutchHunger(C.spec);}
  const left=P.hunger>=1?'starving '+(P.starveT/(K.cycle*DAY_S*STARVE_T)).toFixed(2):'starving in '+((1-P.hunger)*K.cycle).toFixed(2)+' d';
  const L=lineCur(),m=lifeBreed(L),b=lineBrooding();let ex=''; // v11.74: the age, and the brood
  if(L)ex+='  age '+((t-L.born)/DAY_S).toFixed(2)+' d'+(m&&m.life?' of '+(lifeS(L)/DAY_S).toFixed(2):'');
  if(b)ex+='  brooding '+Math.round(b.n)+' eggs, the hatch in '+(Math.max(0,b.hatch-t)/DAY_S).toFixed(2)+' d, '+(broodGuarded(b)?'guarded':'strayed')+', wasted '+(P.waste||0).toFixed(2)+' speed ×'+(P.speedK||1).toFixed(2);
  else if(L&&m&&m.guard){const cl=L.broods.filter(q=>!q.hatched&&q._egg);if(cl.length)ex+='  clutches '+cl.length+': '+cl.filter(q=>broodGuarded(q)).length+' guarded';} // v11.76: the hingeshell's dens
  if(L&&moulting(L))ex+=lineSoft(L)?'  soft, hard in '+((L.hardAt-t)/DAY_S).toFixed(2)+' d':'  the moult in '+((moultAt(L,(L.moults||0)+1)-t)/DAY_S).toFixed(2)+' d'; // v11.76
  ex+='  q: '+(C.abilities&&C.abilities.length?C.abilities.join(', '):'nothing'); // v11.75: the abilities the body has (the first is Q)
  if(!K.hunter)return 'no stomach on the model (the founder hunts nothing)  a clutch of '+(m?m.n:0)+' as you: '+hlCost.toFixed(2)+ex; // v11.75
  if(K.filter>0){const sw=P.sw&&P.sw.alive?P.sw:null,dd=sw?P.pos.distanceTo(sw.pos):0;ex+='  sieve '+K.filter.toFixed(1)+' m²'+(sw?dd<swarmR(sw)?' in a swarm, '+Math.round(swarmShare(sw)*100)+'% left':' a swarm '+dd.toFixed(0)+' m off':' no swarm within '+FILTER.see);} // v11.85: the filter feeder's line
  return 'hunger '+P.hunger.toFixed(2)+(P.hunger>ECO.hungry?' hungry':'')+'  '+left+'  stomach '+(K.meal*1000).toFixed(0)+' kg  cycle '+K.cycle.toFixed(2)+' d  a clutch of '+(m?m.n:0)+' as you: '+hlCost.toFixed(2)+' of it'+ex;}
function playerAway(on){const P=player;P.away=!!on;if(P.g)P.g.visible=!on;if(on){P.hold=null;P.vel.set(0,0,0);for(const c of creatures)if(c.target===P)dropTarget(c);}}
const keys={};let locked=false,drag=null,touchL=null,touchAbility=false;
const JET_W=0.18; // s of thrust per 0.5 s jet cycle
const CAM_DWELL=0.5,CAM_FLIP=0.4; // v11.42: CAM_CLEAR (0.35, the camera held clear of the wave) is gone — the camera may rest on the line, half in and half out (WATER.md L; the fog is per fragment, scene.js); camAbove flips CAM_FLIP past the wave, for the light, the sound and the water's things only
// First person (v11.18, the person's ask): f toggles it in play. The camera sits a little ahead of the nose (the spec's frame gives it,
// or the clade's size) looking along the view; the body wears the ghost material (scene.js MATGHOST: it draws nothing, but it is still
// there for the shadow map — v11.23, so your own shadow is under you in first person; before, the body was hidden and three's depth
// pass skips a hidden object) and its wake and arms still act on the world.
const FP_AHEAD=0.35;
const CAM_LIFT=0.42,CAM_AIM=0.45; // v11.79 (the person on v11.78: "the camera does seem to be a bit directly behind you … contributing to the racing game feeling"): the third-person camera sits CAM_LIFT of its arm above the body's line and looks at a point CAM_AIM of that lift above it — the animal seen from a little over it, its back and its shape read, instead of end-on down its own axis
// The animal steers itself (v11.77; the person, 21 Sep 2026: every animal must be playable without feeling strange — steering by heading, no strafing
// for a swimmer, backing up only where the body can). The mouse sets the heading you want (yaw, pitch); the body's own facing (byaw, bpitch) turns
// toward it at derive's turn rate by the world's rule (creatures_ai.js: the rate at the top speed, an ambling body at its pace's share, floored at
// TURN_MIN), eased within STEER.ease of the heading and capped at the rate past it — so a big body comes round like a barge and a small one darts, with
// no per-species code. The orientation is composed from the facing (faceQ: yaw about world up, pitch about the body's own x), so the body's up tends to
// world up of itself and nothing degenerates at vertical: no lookAt against UP anywhere in the player. To v11.76 the body turned to face its velocity
// with a lookAt — parallel to up it spun, a strafe turned it sideways, a knock turned it to the knock, and touching the water snapped it back.
// The keys (v11.77.1–2, the person, 22 Sep 2026: "pressing c and space should function like before … left and right should also move the animal left or
// right … nothing was really broken about how it worked before, except the whole turn around thing"; then "the animal just moves without changing
// direction when going down, up, left or right"): w, a, d, space and c together are a direction in the camera's frame; the body turns into it at its
// own rate and swims where it faces — v11.76's keys with the body turning into them by the composition, so straight up is a body pointing up and never
// a flip. s alone backs at STEER.rev without turning the body (v11.79: every body reverses; while it is still going forward that same thrust is the brake). Space is the jump on the strand and the hop off the floor for a legged body.
// Derive's buoyancy is a drift the pitch trims (BUOY_V). In the air the body follows its arc and comes back to the heading at its rate, without a snap. The camera is the mouse's, as before v11.77 ("moving the camera is useless, it just disorients"), held within HEAD_MAX of the body's
// facing so it never looks the animal in the face: a flick past it stops there and the body comes round under it.
const PITCH_MAX=1.54; // rad (88°): the heading's pitch limit — nearly straight up or down; a loop is not a heading
const HEAD_MAX=1.6; // rad (92°): how far the heading (the mouse, the camera) may run ahead of the body's facing in yaw and in pitch; the body turns toward it at its rate and the mouse drags it round. Past a right angle, so a alone (the body a right angle off the camera) does not drag the camera with it (v11.77.2)
const STEER={ease:0.3,air:2,rev:{jet:0.6,legs:0.5,swim:0.35},brake:2.5,min:TURN_MIN}; // ease: within this angle (rad) of the heading the turn eases in exponentially (a radian left a slow body settling for seconds, test/steer.js); air: the body follows its arc at this × its turn rate; rev: backing as a share of the top speed where the body can — a jetter turns its funnel, a legged body steps back on the floor (v11.78), a fish cannot; brake: s on a body that cannot back is the coast's decay × this (the fins flared); min: the turn's floor at rest, the world's (TURN_MIN)
const BUOY_V={sinks:-0.25,neutral:0,floats:0.15};
function liftOf(C,v){if(C.buoy!=='sinks'||!(C.liftV>0))return 1;const r=v/C.liftV;return r>=1?0:1-r*r;} // v11.264: the share of a sinker's drift its flat fins leave at speed v — lift goes as v², so at derive's liftV (the speed at which they carry what it weighs in water) none; a body with no flat fins (liftV 999) sinks as before
// Walking on the floor (v11.78, CHANGELOG v11.75's scope on v11.77's model): a legged body on the ground, wet or dry, is a walker — held at the ground
// plus its kind's clearance (C.clear: the founder's DEFS clear, else 0.35 × size, the world's rule for its own walkers), w and s along its facing at
// derive's walk speed (the legs' Froude speed), back at STEER.rev.legs by what its legs are (LEGS_BACK, LEGS_AWK), the turn about up only at the full
// rate (legs pivot at any pace), the pitch and the lean the ground's slope under it (groundGrad), its feet kept down a step (WALK.step × size: a deeper
// drop is a ledge, and it falls), space a hop off the floor (WALK.hop; the strand's jump in the air). Off the floor it swims by what its build says: a
// flapper with legs (the hood, the ram) swims as any flapper; a body whose only propulsion is its legs (derive's mode 'walk': canSwim false) has no
// thrust in the water and sinks at WALK.sink until its feet find the ground again.
const GLIDE={coast:0.12,brake:0.7}; // v11.502 (effects.js glide): what is left, with the slider full, of the rate at which an animal nobody drives loses its way, and of its thrust's rate when s slows it. At 1 it came to half its speed in half its own length and s stopped it in a tenth: a thing with no weight
const WALK={acc:8,step:0.6,hop:2.5,sink:1.2,lean:0.8}; // acc: the walk's velocity rate (1/s); step: the height (× size) a walker steps down without leaving the ground; hop: m/s off the floor under water; sink: m/s a legs-only body sinks off the floor; lean: the share of the side slope the body rolls into
const GG={x:0,z:0};
function groundGrad(x,z,out){out.x=(groundAt(x+1,z)-groundAt(x-1,z))*0.5;out.z=(groundAt(x,z+1)-groundAt(x,z-1))*0.5;return out;} // the ground's slope (dh/dx, dh/dz) over 2 m // m/s: derive's buoyancy as a drift the body trims with its pitch — a dense body settles, a chambered one rises, unless it swims against it
const _E=new THREE.Euler();
function wrapA(a){return ((a+Math.PI)%TAU+TAU)%TAU-Math.PI;} // an angle to (−π, π]
function turnPaceOf(P){const C=P.clade;return (P.turnK||1)*clamp(P.vel.length()/Math.max(0.1,C.speed),STEER.min,1);} // the share of its turn rates a body has at its pace: the world's rule for the body's turn (creatures_ai.js, v11.71)
function faceToward(P,ty,tp,ry,rp,dt){ // the facing toward a yaw and a pitch at its rates (v11.264: about the up axis ry, the side axis rp, each derive's by its fins): eased within STEER.ease (the angular distance, the yaw's share by the pitch's cosine), capped at the rate past it — the rate along the way it turns, the two rates' ellipse (a turn half yaw and half pitch takes as long as each would alone); angV is this frame's angular speed (audio.js, test/steer.js)
  const dy=wrapA(ty-P.byaw),dp=tp-P.bpitch,cs=Math.max(0.2,Math.cos(P.bpitch)),d=Math.hypot(dy*cs,dp);if(d<1e-7||!(dt>0)){P.angV=0;return;}
  const rate=(ry===rp?ry:d/Math.hypot(dy*cs/ry,dp/rp))*(P.wpn?P.wpn.load:1),step=Math.min(d,d*(1-Math.exp(-rate*dt/STEER.ease)),rate*dt),k=step/d;P.byaw=wrapA(P.byaw+dy*k);P.bpitch+=dp*k;P.angV=step/dt;}
function faceQ(P){P.g.quaternion.setFromEuler(_E.set(-P.bpitch,P.byaw+Math.PI,0,'YXZ'));} // the body's orientation from its facing: forward (−sin byaw·cos bpitch, sin bpitch, −cos byaw·cos bpitch), as the heading's fwd is from yaw and pitch
function bodyFwd(P,out){const cp=Math.cos(P.bpitch);return out.set(-Math.sin(P.byaw)*cp,Math.sin(P.bpitch),-Math.cos(P.byaw)*cp);}
function applyCam(){const f=(mode==='play'&&player.fp?CAM_K.fovFP:CAM_K.fov)+(player.fovKickT>0&&FX.camFx?2*player.fovKickT/0.2:0);if(camera.fov===f)return;camera.fov=f;camera.updateProjectionMatrix();if(mode==='menu')layoutMenu();} // v11.48: the field by mode (CAM_K, scene.js); cheap when nothing changed, so every frame may ask
function toggleFP(){const P=player;if(CRV.mv==='cam'||CRV.mv==='go')return;P.fp=!P.fp;if(P.g)ghostBody(P.g,P.fp);applyCam();hintEl.textContent=P.fp?'first person':'third person';hintEl.style.opacity=1;setTimeout(()=>{hintEl.style.opacity=0;},1500);} // the camera's clearance from the water on its side (> the near plane), and the least time between its side changing

function hurtPlayer(dmg,from){
  const P=player;if(P.dead||mode!=='play'||crvSafe())return;if(P.withdrawn)return;
  P.hurtT=0.7;P.lastHurt=t;P.fovKickT=0.2;P.rollV=(P.rollV||0)+srnd(-1,1)*2.5;hurtEl.style.opacity=1;setTimeout(()=>{hurtEl.style.opacity=0;},240);thump(0.6,80,30,from,0.5,0.1);
  if(from){T4.copy(P.pos).sub(from).normalize();P.vel.addScaledVector(T4,7);}
}
function die(cause,by,act){ // v11.55: a placed act (combat.js killBy) — swallowed, opened, skewered, crushed, the nerve cord; the slot's animal is dead (the person, 15 Sep 2026): its world kept, the menu, a new animal on continue
  const P=player;if(P.dead)return;if(crvSafe()){if(cause!=='old'&&cause!=='spent'){releaseAll(P);P.hold=null;P.held=0;for(const c of creatures)if(c.target===P)dropTarget(c,20);}return;} /* v11.376: unhurt, nothing ends it */crvStop();camNote();P.dead=true;P.cause=cause||'';P.bleed=0;P.blood=0;P.eaten=0;P.wounds=null;P.paraT=0;P.stungT=0;releaseAll(P);if(!dyeBegin(by,act))fadeEl.style.opacity=1;const slot=curSave; /* v11.NNN: the death is seen first (dying.js), and the dark falls at its end */ // camNote (save.js, v11.47.2): the title screen opens from the spot you died in
  dyeWait(()=>{if(slot&&curSave!==slot)return;if(curSave&&mode==='play'){slotDeath(P.cause);return;} // v11.74: a death is the slot's it happened in — a new game started inside the fade (seen driving the look by hand) must not be ended by it // a slot: the death is written and the menu comes back (save.js); without one (the tests, the lab) the respawn as before
    P.pos.copy(spawnPos);P.vel.set(0,0,0);P.inkT=0;P.bleed=0;P.blood=0;P.wounds=null;P.hold=null;P.held=0;P.camAbove=false;P.camFlipT=0;snapMed=true;P.wet=true;P.sub=1;for(const c of creatures){if(c.target===player)dropTarget(c);}camera.position.copy(P.pos).add(V3(0,2,8));setTimeout(()=>{fadeEl.style.opacity=0;P.dead=false;},500);});
}
function bite(){if(CRV.mv)return;playerBite();} // v11.31: combat.js — a gulp, a mouthful of a carcass, or a wound (a tear on what you hold)
function ability(){
  const P=player,C=P.clade;if(CRV.mv||mode!=='play'||P.dead||!C||P.cd>0||P.paraT>0||collapsed(P)||(P.oxyD||0)>OXYD.ability)return; // paralysed, nothing answers (v11.55); collapsed by blood loss, nothing either (v11.91); deep in the oxygen debt, nothing (v11.101)
  if(C.ability==='ink'){spawnInk(P.pos);P.inkT=6;P.cd=12;for(const c of creatures){if(c.target===player)dropTarget(c,6);}} // v11.31.1: dropTarget lets go of the arms too, not only the target
  else if(C.ability==='stun'){let hit=false;for(const c of creatures){if(!c.alive)continue;const r=c.def.role;if(!(r==='hunter'||r==='ambush'))continue;if(c.pos.distanceTo(P.pos)<6+c.def.size*0.3){c.stun=2.5;T1.copy(c.pos).sub(P.pos).normalize();c.vel.addScaledVector(T1,9);dropTarget(c,5);hit=true;}}P.cd=hit?9:1.5;P.pulse=1;thump(0.7,60,25,null,0.25,0.12);}
  else if(C.ability==='ram'){const tg=playerTarget(false);P.pulse=1;P.snapT=0.1; // v11.75: the ram's blow, the world's rule on the striker (combat.js combatBite, RAM): a knock on what is ahead in reach — stunned, thrown, nothing through
    if(tg&&tg.alive){T1.set(0,0,1).applyQuaternion(P.g.quaternion);tg.stun=Math.max(tg.stun||0,RAM.stun);tg.vel.addScaledVector(T1,9);if(tg.target===P)dropTarget(tg,RAM.cool);blow(tg,P);P.cd=RAM.cool;thump(0.7,70,30,null,0.3,0.1);}else{P.cd=1.5;thump(0.3,130,50,null,1.2,0.04);}}
  // shut and withdraw are held, not fired (updatePlayer reads the key)
}
// ink clouds (soft-arm ability)
const inks=[],INKG=new THREE.SphereGeometry(1,7,5);
function spawnInk(pos){const m=new THREE.MeshLambertMaterial({color:0x06080a,transparent:true,opacity:0.9});const gr=new THREE.Group();for(let i=0;i<9;i++){const s=new THREE.Mesh(INKG,m);s.position.set(rnd(-1,1),rnd(-1,1),rnd(-1,1));s.userData.r=rnd(0.6,1.3);gr.add(s);}gr.position.copy(pos);scene.add(gr);inks.push({g:gr,m:m,t:0});}
function updateInks(dt){for(let i=inks.length-1;i>=0;i--){const k=inks[i];k.t+=dt;const f=k.t/7;for(const s of k.g.children){s.scale.setScalar(s.userData.r*(0.5+2.5*Math.min(1,k.t/2.5)));s.position.y+=0.05*dt;}k.m.opacity=0.9*(1-smooth(0.5,1,f));if(f>=1){scene.remove(k.g);k.m.dispose();inks.splice(i,1);}}}
// splashes: a burst of white points thrown up where something crosses the surface at speed
const splashes=[];
function splash(pos,v){
  const n=28,arr=new Float32Array(n*3),vel=new Float32Array(n*3),y0=waveH(pos.x,pos.z);
  for(let i=0;i<n;i++){arr[i*3]=rnd(-0.6,0.6);arr[i*3+1]=y0;arr[i*3+2]=rnd(-0.6,0.6); // local to the splash's place, the points placed there (v11.113)
    vel[i*3]=rnd(-1,1)*v*0.35;vel[i*3+1]=rnd(0.4,1)*v*0.55;vel[i*3+2]=rnd(-1,1)*v*0.35;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(arr,3));
  const pts=new THREE.Points(g,new THREE.PointsMaterial({color:0xe8f4f8,size:0.22,transparent:true,opacity:0.9,depthWrite:false}));pts.frustumCulled=false;pts.renderOrder=2;pts.position.set(pos.x,0,pos.z);scene.add(pts); // over the surface: the spray is thrown above it
  splashes.push({g:g,pts:pts,vel:vel,t:0,n:n,life:1.1,grav:1});
  // The residue (v11.46, WATER.md I): a foam patch on the water where the body crossed — an irregular ten-gon, growing over RES_T and fading, riding the
  // wave: white in the sky's light from above (RES_UP over the surface, drawn after it; hidden from below by the opaque underside's depth) and a grey patch
  // from below (RES_DN under it, drawn before the surface from above so the body tints it, after it from below so it shows through the window) — and a puff of
  // bubbles rising under it at 0.2–0.35 m/s for four seconds, capped at the water. Both fogged by the medium they sit in. RES_N patches at once; a creature's
  // crossing within 160 m makes one too (creatures_ai). No radial gradient: a flat polygon, the low-poly foam.
  const r0=0.35+0.18*Math.sqrt(v),K=SKY,lit=K.skyL; // 0.86 m at v 8, grown to 1.7: a patch 3–4 m across for a 3 m animal (the first cut at twice this read as a raft, seen)
  const mk=(dy,cr,cg,cb,ro)=>{const m=10,pa=new Float32Array((m+2)*3),idx=[],rr=[];for(let i=0;i<m;i++)rr.push(rnd(0.7,1.15));for(let i=0;i<=m;i++){const a=i/m*TAU,q=rr[i%m];pa[(i+1)*3]=Math.cos(a)*q;pa[(i+1)*3+1]=0;pa[(i+1)*3+2]=Math.sin(a)*q;if(i<m)idx.push(0,i+2,i+1);}
    const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pa,3));gg.setIndex(idx);const mm=new THREE.Mesh(gg,oneP(new THREE.MeshBasicMaterial({color:new THREE.Color(cr*K.tint[0]*lit,cg*K.tint[1]*lit,cb*K.tint[2]*lit),transparent:true,opacity:0.8,depthWrite:false,side:THREE.DoubleSide})));
    mm.renderOrder=ro;mm.frustumCulled=false;mm.position.set(pos.x,y0+dy,pos.z);mm.scale.set(r0,1,r0);scene.add(mm);return mm;};
  const ring=(()=>{const m=12,pa=new Float32Array(m*2*3),idx=[];for(let i=0;i<m;i++){const a=i/m*TAU,q=rnd(0.9,1.08);pa[i*6]=Math.cos(a)*q;pa[i*6+2]=Math.sin(a)*q;pa[i*6+3]=Math.cos(a)*q*0.8;pa[i*6+5]=Math.sin(a)*q*0.8;const j=(i+1)%m;idx.push(i*2,j*2,i*2+1,j*2,j*2+1,i*2+1);} // the ring (v11.53, POLISH 16): an annulus that runs out from the patch and fades
    const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pa,3));gg.setIndex(idx);const mm=new THREE.Mesh(gg,oneP(new THREE.MeshBasicMaterial({color:new THREE.Color(0.92*K.tint[0]*lit,0.95*K.tint[1]*lit,0.95*K.tint[2]*lit),transparent:true,opacity:0.5,depthWrite:false,side:THREE.DoubleSide})));mm.renderOrder=1.5;mm.frustumCulled=false;mm.position.set(pos.x,y0+RES_UP+0.02,pos.z);mm.scale.set(r0,1,r0);scene.add(mm);return mm;})();
  residues.push({up:mk(RES_UP,0.90,0.93,0.93,1.5),dn:mk(-RES_DN,0.70,0.74,0.74,-0.5),ring:ring,x:pos.x,z:pos.z,r0:r0,t:0});
  if(residues.length>RES_N)dropRes(residues.shift());
  const nb=20,ba=new Float32Array(nb*3),bv=new Float32Array(nb*3);for(let i=0;i<nb;i++){ba[i*3]=rnd(-0.5,0.5);ba[i*3+1]=y0-rnd(0.3,1.8);ba[i*3+2]=rnd(-0.5,0.5);bv[i*3]=rnd(-0.15,0.15);bv[i*3+1]=rnd(0.2,0.35);bv[i*3+2]=rnd(-0.15,0.15);}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(ba,3));const bp=new THREE.Points(bg,new THREE.PointsMaterial({color:0xdde8ec,size:0.07,transparent:true,opacity:0.5,depthWrite:false}));bp.frustumCulled=false;bp.renderOrder=0;bp.position.set(pos.x,0,pos.z);scene.add(bp);
  splashes.push({g:bg,pts:bp,vel:bv,t:0,n:nb,life:4.0,grav:0,cap:y0-0.05});
}
const residues=[],RES_N=16,RES_T=6.0,RES_UP=0.06,RES_DN=0.10; // the patches alive at once; a patch's life (s); the foam's height over the wave and the grey patch's depth under it (clear of the surface's depth either side)
function dropRes(r){for(const m of [r.up,r.dn,r.ring]){if(!m)continue;scene.remove(m);m.geometry.dispose();m.material.dispose();}}
function updateSplashes(dt){
  for(let i=splashes.length-1;i>=0;i--){const s=splashes[i];s.t+=dt;const a=s.g.attributes.position.array,life=s.life||1.1;
    for(let k=0;k<s.n;k++){if(s.grav)s.vel[k*3+1]-=GRAV*dt;a[k*3]+=s.vel[k*3]*dt;a[k*3+1]+=s.vel[k*3+1]*dt;a[k*3+2]+=s.vel[k*3+2]*dt;if(s.cap!==undefined&&a[k*3+1]>s.cap)a[k*3+1]=s.cap;} // the bubbles (grav 0) rise and stop at the water
    s.g.attributes.position.needsUpdate=true;s.pts.material.opacity=(s.grav?0.9:0.7)*(1-s.t/life);
    if(s.t>life){scene.remove(s.pts);s.g.dispose();s.pts.material.dispose();splashes.splice(i,1);}}
  for(let i=residues.length-1;i>=0;i--){const r=residues[i];r.t+=dt;const k=r.t/RES_T;if(k>=1){dropRes(r);residues.splice(i,1);continue;}
    const y=waveH(r.x,r.z),sc=r.r0*(1+1.0*(1-Math.exp(-r.t/1.5))),op=0.6*(1-k)*(1-k);r.up.position.y=y+RES_UP;r.dn.position.y=y-RES_DN;r.up.scale.set(sc,1,sc);r.dn.scale.set(sc*1.2,1,sc*1.2);r.up.material.opacity=op;r.dn.material.opacity=op*0.7;if(r.ring){const rk=Math.min(1,r.t/3),rs=r.r0*(1+3.2*rk);r.ring.position.y=y+RES_UP+0.02;r.ring.scale.set(rs,1,rs);r.ring.material.opacity=0.5*(1-rk)*(1-rk);}} // the ring runs out to four times the patch over three seconds // the patch doubles over ~4 s and fades by the square, riding the wave
}
function updatePlayer(dt){
  const P=player,C=P.clade;if(dyeing())return; // v11.NNN: what is dead is a body in the water (dying.js dyeStep)
  P.cd=Math.max(0,P.cd-dt);P.biteCD=Math.max(0,P.biteCD-dt);P.inkT=Math.max(0,P.inkT-dt);P.hurtT=Math.max(0,P.hurtT-dt);
  if(crvSafe())crvKeep(P);if(CRV.mv&&!P.dead){crvStep(dt);return;} // v11.376 (creative.js)
  if(!P.dead&&!P.away&&C&&eaterK(P).hunter&&hungerTick(P,dt))return; // the stomach (v11.73): the ledger's clock on the player's line kind, and starvation is a death like any other. v11.75: a body whose founder hunts nothing (a grazer) feeds off the model as the world's grazers do — no clock, as they have none. v11.85: a body with a sieve is a hunter of the swarms (ecoOf) and runs the clock
  if(!P.dead&&!P.away&&C&&oxyTick(P,dt))return; // v11.101 (DEEP §9): the oxygen debt — survivable in the minimum, a death only under a chemocline
  if(!P.dead&&!P.away&&C)filterPlayer(dt); // v11.85 (PLANKTON §11): the sieve, if the body has one, fills the stomach from a swarm it is inside (creatures_ai.js)
  let mx=0,mz=0,my=0,sprint=false;
  if(!P.dead){
    mx=(keys.KeyD?1:0)-(keys.KeyA?1:0);mz=(keys.KeyW?1:0)-(keys.KeyS?1:0);my=(keys.Space?1:0)-(keys.KeyC?1:0); // v11.77.1: w/s along the body, a/d across it, space/c up and down — thrusts, the facing the mouse's
    if(touchL){mx+=touchL.mx;mz+=touchL.mz;if(touchL.sprint)sprint=true;}
    if(keys.ShiftLeft||keys.ShiftRight)sprint=true;
    P.withdrawn=C.ability==='withdraw'&&(!!keys.KeyQ||touchAbility)&&!(P.paraT>0);
    P.shut=C.ability==='shut'&&(!!keys.KeyQ||touchAbility)&&!(P.paraT>0); // v11.75: the valves clamped while Q is held — still, sinking, shell to every edge (combat.js coverAt); not the withdraw's invulnerability
    if(P.withdrawn||P.shut)sprint=false;
    if((P.oxyD||0)>OXYD.sprint)sprint=false; // the debt takes the sprint first (v11.101)
    P.sprint=sprint;
  }else{P.withdrawn=false;P.shut=false;P.sprint=false;}
  // The medium. sub is how much of the body is under the local water level: 1 swimming, 0 in the air or on the strand.
  // Thrust and water drag scale with it; gravity with what is left. Nothing stops you leaving the water except gravity.
  const wl=waveH(P.pos.x,P.pos.z),R=C.flies?0.35:0.9,sub=clamp((wl-(P.pos.y-R))/(2*R),0,1);P.sub=sub;
  const still=P.withdrawn||P.shut||P.paraT>0||P.fl.down>0; // withdrawn, shut, or paralysed (COMBAT.md §3b): the body does nothing you ask of it
  const airborne=sub<0.5&&!P.grounded,strand=sub<0.5&&P.grounded,walker=(C.legs||(C.flies&&sub<0.5))&&P.grounded&&!P.dead; // v11.78: a legged body on the ground, wet or dry, walks
  P.hopT=Math.max(0,(P.hopT||0)-dt);
  // v11.371 (flight.js): a winged body in the air flies; space launches it off the ground, or off the water it floats in
  let flying=false;if(C.flies){const f=P.fl;f.down=Math.max(0,f.down-dt);f.cd=Math.max(0,f.cd-dt);f.out=Math.max(0,f.out-dt);if(my>0&&!still&&!P.dead&&f.cd<=0&&!airborne&&(strand||(sub>0.15&&sub<0.97)))flyLaunch(P,C,!strand);flying=!P.dead&&(airborne||f.out>0);if(!flying)flyRest(P,dt);}
  if(flying)flyStep(P,C,dt,mx,mz,my,sprint,still);else{
  // the heading (v11.77): the mouse's, held within HEAD_MAX of the body's facing (v11.77.1) — the camera looks along it
  const fz=mz>0?1:0,dirK=!still&&!P.dead&&(fz||mx||(my&&!walker)); // a direction key is down (the keys' direction, below)
  let rk=turnPaceOf(P);if(walker||dirK)rk=P.turnK||1; // legs pivot at any pace; and a body thrusting into a turn turns at its full rate whatever its speed (v11.77.3: the sickle at rest turned at 15°/s and a free-look pivot took twelve seconds) — the pace's share is for a body looking round at rest
  const free=!!FX.freeLook; // v11.77.3 (the person, 22 Sep 2026: "an option to change the camera back to the old version, where you can spin the camera around completely without moving the player at all; only once you hit w you begin to move towards the camera"): the effects list's switch — the heading unclamped, the body holding until a key is down
  if(free)P.pitch=clamp(P.pitch,-PITCH_MAX,PITCH_MAX);else{P.yaw=P.byaw+clamp(wrapA(P.yaw-P.byaw),-HEAD_MAX,HEAD_MAX);P.pitch=clamp(P.bpitch+clamp(P.pitch-P.bpitch,-HEAD_MAX,HEAD_MAX),-PITCH_MAX,PITCH_MAX);}
  // the facing: toward the heading in the water; a walker's yaw to the heading, its pitch and lean the ground's slope under it (v11.78); in the air (and a fish flopping on the strand) along the arc; held while still or lying
  let ty=P.yaw,tp=P.pitch;P.rollBias=0;
  // the keys' direction (v11.77.2, the person: the animal changes direction when it goes left, right, up or down): w, a, d, space and c together are a
  // direction in the heading's frame — the camera's — and the body turns into it at its own rate and swims where it faces. a alone turns it a right
  // angle left and away, w with space is a 39° climb, space alone straight up. s alone is the brake or the back, never a turn. Off the floor only (a walker's pitch is the slope's, its hop the key's)
  if(dirK){const cp=Math.cos(P.pitch),hx=-Math.sin(P.yaw)*cp*fz+Math.cos(P.yaw)*mx,hy=Math.sin(P.pitch)*fz+(walker?0:my*0.8),hz=-Math.cos(P.yaw)*cp*fz-Math.sin(P.yaw)*mx,hl=len3(hx,hy,hz); // the heading's forward × w, its right (cos yaw, 0, −sin yaw) × a/d, up × space/c
    if(hl>1e-6){tp=Math.asin(clamp(hy/hl,-1,1));ty=hx*hx+hz*hz>1e-8?Math.atan2(-hx,-hz):P.byaw;}}
  else if(free&&!airborne&&!strand){ty=P.byaw;tp=P.bpitch;} // free look: no key, the body holds while the camera goes round it
  if(walker){const hx=-Math.sin(P.byaw),hz=-Math.cos(P.byaw),g=groundGrad(P.pos.x,P.pos.z,GG);tp=Math.atan(g.x*hx+g.z*hz);P.rollBias=Math.atan(g.x*-Math.cos(P.byaw)+g.z*Math.sin(P.byaw))*WALK.lean;} // the slope along the facing, and across it (the body's local +x — its left, facing +z — is (−cos byaw, 0, sin byaw); a positive roll lifts it)
  else if(airborne||strand){const v=P.vel.length();if(v>1.2){ty=Math.atan2(-P.vel.x,-P.vel.z);tp=Math.asin(clamp(P.vel.y/v,-1,1));rk*=STEER.air;}else{ty=P.byaw;tp=P.bpitch;}}
  if(still||P.dead){ty=P.byaw;tp=P.bpitch;}
  faceToward(P,ty,tp,(walker?C.turn:C.turnYaw||C.turn)*rk,(walker?C.turn:C.turnPitch||C.turn)*rk,dt);faceQ(P); // a walker pivots on its legs at the build's turn, its fins in the air
  const bf=bodyFwd(P,T3); // the body's own axis: what the thrust runs along (v11.77.2: the keys turn the body, above; the thrust follows the body)
  const rev=walker?STEER.rev.legs*(C.legsBack||0):C.jet?STEER.rev.jet:STEER.rev.swim,swims=walker||C.canSwim||sub<0.5; // s: every body backs now (v11.79, the person: "S needs to be a reverse. You need to be able to swim backwards and use the controls fully … Later on that can be a cognitive capacity — not all animals can swim in reverse") — a jetter's funnel fastest, a sculling body at STEER.rev.swim, legs by what they are (LEGS_AWK); a legs-only body off the floor under water has no thrust
  const al=dirK?clamp(1+Math.cos(P.bpitch)*Math.cos(tp)*Math.cos(wrapA(ty-P.byaw))+Math.sin(P.bpitch)*Math.sin(tp),0,1):1; // the thrust by the body's alignment with where the keys point: full within a right angle, none facing away — facing the camera, it pivots first (v11.77.3: never the old backwards swim toward the camera)
  const th=still||!swims?0:dirK?al:mz<0?-rev:0,brake=!still&&mz<0&&!walker&&!dirK&&P.vel.dot(bf)>0; // any direction key drives it forward along the body it is turning; s alone backs — and while the body is still going forward that thrust is a brake, so it stops at STEER.brake and then swims backwards (v11.79)
  const move=T1.copy(bf).multiplyScalar(th);
  const moving=th!==0;
  let spd=walker?(C.landSpeed||4):C.speed;if(!walker&&C.sprint&&sprint&&!collapsed(P))spd*=C.sprint;spd*=oxySlow(P); // v11.101: the debt's last stage slows the body // a walker's Froude speed is its ceiling (v11.75); collapsed by blood loss there is no burst (v11.91)
  P.heldT=Math.max(0,P.heldT-dt);if(P.heldT>0)spd*=0.8; // brushed by something's arms
  spd*=P.heldK||1; // held (combat.js updateHolds sets it): in jaws or claws you thrash, in arms you barely swim
  spd*=slowOf(P); // bleeding, or stung (combat.js, v11.55)
  P.grabT=Math.max(0,P.grabT-dt);if(P.grabT<=0||(P.grab&&!P.grab.alive))P.grab=null;
  if(still)sprint=false;
  T2.copy(move).multiplyScalar(spd);if(!walker)T2.y+=((BUOY_V[C.buoy]||0)*liftOf(C,P.vel.length())-(C.canSwim?0:WALK.sink))*sub; // the thrust along the body, and derive's buoyancy as a drift (a sinking body swims a little nose-up to hold its depth); a legs-only body off the floor sinks
  const jetting=!!C.jet&&FX.jet&&!still&&!P.dead&&!walker&&sub>=0.5&&(sprint||P.jt.sq||P.jt.ask>0||jetGlides(P,bf,spd,moving,brake));
  const gl=FX.glide&&!walker&&sub>=0.5&&!still?FX.glideK:0,ak=C.accel*(brake?lerp(STEER.brake,GLIDE.brake,gl):moving?1:Math.pow(GLIDE.coast,gl)); // v11.502: let go of, it glides
  if(walker){const k=1-Math.exp(-WALK.acc*dt);P.vel.x=lerp(P.vel.x,T2.x,k);P.vel.z=lerp(P.vel.z,T2.z,k);if(sub>=0.5)P.vel.y=lerp(P.vel.y,T2.y,k);else P.vel.y-=GRAV*(1-sub)*dt; // along the slope; on the strand gravity holds it down
    if(my>0&&!still&&P.vel.y<=0.1){P.vel.y=sub>=0.5?WALK.hop:(C.jump||5);P.hopT=0.3;}} // the hop off the floor, the jump on the strand
  else if(jetting)jetSwim(P,C,bf,th,spd/C.speed*(dirK?al:1),rev,T2.y-move.y*spd,sub,dt); // v11.NNN (jet.js): under the jet it is thrown and glides, and the fins are still
  else if(sub>=0.999)P.vel.lerp(T2,1-Math.exp(-ak*dt));
  else{
    P.vel.lerp(T2,1-Math.exp(-ak*sub*dt));P.vel.y-=GRAV*(1-sub)*dt;P.vel.multiplyScalar(1-0.12*(1-sub)*dt);
    if(strand&&!P.dead){ // a fish out of water: it lies where it lands, and flops the way it lies when you push
      const hx=-Math.sin(P.byaw),hz=-Math.cos(P.byaw);P.vel.x*=Math.exp(-6*dt);P.vel.z*=Math.exp(-6*dt);P.flopT-=dt;
      if(mz&&!still&&P.flopT<=0){P.flopT=0.7;const s=mz>0?1:-1;P.vel.x+=hx*s*4.2;P.vel.z+=hz*s*4.2;P.vel.y=4.8;P.pulse=1;thump(0.25,150,60,null,0.8,0.06);}
    }
  }
  // the jet: every 0.5 s a squeeze, its impulse (jetImp) delivered as a thrust over the first JET_W of the cycle — the same
  // push, but a velocity that ramps over ten frames rather than jumps, so the body and the arms behind it aren't whipped. Along the body's axis (v11.77), back at the funnel's share with s
  if(C.jet&&FX.jet){if(!jetting){jetRest(P,dt);P.jt.back*=Math.exp(-JET.camBack*dt);P.jetT=Math.min(P.jetT,0.1);}}
  else if(C.jet&&sprint&&!still&&!P.dead&&sub>0.3){P.jetT-=dt;if(P.jetT<=0){P.jetT=0.5;P.pulse=1;}
    const w=P.jetT-(0.5-JET_W);if(w>-dt){const f=Math.min(dt,w+dt)/JET_W;P.vel.addScaledVector(bf,C.jetImp*sub*f*(th<0?-rev:1));}} // the squeeze along the body, back at the funnel's share with s
  else P.jetT=Math.min(P.jetT,0.1);
  if(P.withdrawn||P.shut){P.vel.y-=0.6*dt;P.vel.multiplyScalar(1-1.5*dt);}
  const vmax=C.speed*(C.sprint||1)*(jetting?JET.top:1.7);
  if(sub>=0.5){if(P.vel.length()>vmax&&!C.flies)P.vel.setLength(vmax);} // v11.371: a diver goes in at its dive's speed and the water slows it (the thrust's rate, above)
  else{const hv=Math.hypot(P.vel.x,P.vel.z);if(hv>vmax){P.vel.x*=vmax/hv;P.vel.z*=vmax/hv;}if(P.vel.y<-30)P.vel.y=-30;}
  }
  if(SPOUTS.length&&!flying)spoutThrow(P.pos,P.vel,P.mass,sub,dt); // v11.385
  P.pos.addScaledVector(P.vel,dt);
  if(sub>0&&!walker){currentAt(P.pos.x,P.pos.z,P.pos.y,CURV);P.pos.addScaledVector(CURV,dt*sub);if(P.pos.y>TIDE-ORB_D&&!P.dead)P.pos.addScaledVector(orbitAt(P.pos.x,P.pos.y,P.pos.z,groundAt(P.pos.x,P.pos.z)+1.1,CURV),dt*sub);} // v11.383: and by the waves (world.js orbitAt)
  // // carried by the current (chunks.js); not a walker with its feet on the ground (v11.78, as the world's floor creatures hold on)
  const hx0=P.vel.x,hy0=P.vel.y,hz0=P.vel.z,wx0=P.pos.x,wy0=P.pos.y,wz0=P.pos.z;contactK=0;const pad=bodyPush(P.pos,P.vel,P.g.quaternion,C.size*0.7,0.9,0.5);P.hitFl=contactK&1;P.hitRk=contactK&2; // rock and pads first (centre, nose and tail), then the floor has the last word
  // floor: gentle slopes clamp you up, steep walls push you back
  const clr=C.legs||C.flies?C.clear:1.1;let fh=floorAt(P.pos.x,P.pos.z,P.pos.y)+clr;P.grounded=false;const vy0=P.vel.y; // v11.78: a legged body stands at its kind's clearance
  if(P.pos.y<fh){
    const y0=P.pos.y,gx=(floorAt(P.pos.x+1,P.pos.z,y0)-floorAt(P.pos.x-1,P.pos.z,y0))*0.5,gz=(floorAt(P.pos.x,P.pos.z+1,y0)-floorAt(P.pos.x,P.pos.z-1,y0))*0.5,gl=Math.hypot(gx,gz);
    if(gl>1.2){const pen=fh-P.pos.y,k=pen/(gl*gl);P.pos.x-=gx*k;P.pos.z-=gz*k;const vn=(P.vel.x*gx+P.vel.z*gz)/gl;if(vn>0){P.vel.x-=gx/gl*vn;P.vel.z-=gz/gl*vn;}fh=floorAt(P.pos.x,P.pos.z,P.pos.y)+clr;if(P.pos.y<fh){P.pos.y=fh;P.grounded=true;}}
    else{P.pos.y=fh;if(P.vel.y<0)P.vel.y*=-0.2;P.grounded=true;}
  }
  else if((C.legs||(C.flies&&sub<0.5))&&!flying&&P.wasGrounded&&!(P.hopT>0)&&!P.dead&&P.pos.y-fh<WALK.step*Math.max(0.8,C.size)){P.pos.y=fh;if(P.vel.y<0)P.vel.y=0;P.grounded=true;} // v11.78: a walker keeps its feet down a step; a deeper drop is a ledge and it falls
  if(flying&&sub<0.5&&(contactK||P.grounded)){ // v11.372: how hard a flyer hit: a rock or a tree by the speed it lost, the ground by its speed into the slope
    let dv=contactK?len3(P.vel.x-hx0,P.vel.y-hy0,P.vel.z-hz0):0;if(P.grounded){const g=groundGrad(P.pos.x,P.pos.z,GG);dv=Math.max(dv,(g.x*hx0+g.z*hz0-hy0)/Math.sqrt(1+g.x*g.x+g.z*g.z));}flyHit(P,dv);}
  // a gas shell's floor (v11.223.1; the person, 23 Nov 2026: the coilshell too, "no rule skip"): a chambered body (derive's deepY, −450) is
  // held above the depth its chambers flood at, as every one in the world is (creatures_ai.js) — the descent slows over its last DEEP_SOFT m and stops
  if(C.deepY!==undefined&&P.pos.y<C.deepY+DEEP_SOFT&&!P.held){if(P.vel.y<0)P.vel.y*=clamp((P.pos.y-C.deepY)/DEEP_SOFT,0,1);if(P.pos.y<C.deepY){P.pos.y=C.deepY;if(P.vel.y<0)P.vel.y=0;}}
  if(WHIRL.on&&sub>0)whirlKnock(P,wx0,wy0,wz0,dt); // v11.385: thrown on the rock by a whirlpool
  if(P.grounded&&!P.wasGrounded&&vy0<0)P.landV=-vy0;P.wasGrounded=P.grounded; // the landing's speed, for its thud (audio.js)
  // on a lily pad: it takes your weight (dips more the smaller it is) and you are ashore on it
  P.onPad=pad;if(pad){P.grounded=true;loadPad(pad,clamp(0.6/pad.r,0.03,0.45));}
  // crossing the surface at speed throws spray
  const wet=sub>0.5;if(wet!==P.wet){P.wet=wet;const v=Math.abs(P.vel.y)+P.spd*0.3;if(v>2.5&&!P.dead){splash(P.pos,v);thump(clamp(v/14,0.15,0.6),260,40,null,2.5,0.3);}} // the spray's hiss over the slap
  P.pos.x=worldX(P.pos.x,25);P.pos.z=worldZ(P.pos.z,25); // the world's edge (±WHALF since v11.106, a rectangle since v11.112)
  P.g.position.copy(P.pos);P.g.updateMatrix();worldShapes(P); // the orientation was set above (faceQ), before the thrust read the body's axis
  playerGrab(!P.dead&&!P.withdrawn&&!!(keys.KeyR||mouseGrab||touchGrab),dt); // the grab (combat.js): held while the key is; last, with the shapes fresh (it uses the temps)
}
// After the creatures have moved and bodies have pushed apart (creatures_ai.js): the body where it ended up, the pose, the
// arms simulated against the creatures around it. The camera is camFrame's, once a frame (v11.210).
function finishPlayer(dt,near){
  const P=player,C=P.clade;if(dyeing())return;
  if(CRV.mv!=='go')P.g.position.copy(crvPos(P));P.spd=P.vel.length();
  {const ro=P.sub>0.95?1:0;if(P.ro!==ro){P.ro=ro;P.g.traverse(o=>{if(o.isMesh)o.renderOrder=ro;});}} // the body's place in the opaque pass (v11.51, atmosphere.js refrMark): under water it draws after the refraction's copy of the frame, so the surface never samples it and smears its edge into the sky; in the air, or crossing, it is in the copy and seen through the surface refracted like the land
  P.anim(t,P.spd,{fly:C.flies?P.fl:undefined,jet:(C.jet&&(P.sprint||FX.jet&&P.jt.sq))||(!!C.flies&&P.fl.on),withdrawn:P.withdrawn,pulse:P.pulse,mant:C.jet&&FX.jet?P.jt:null,strike:P.hold?1:0,snap:P.biteCD>0.2?1:0,soft:(P.soft||P.shut)?1:0,turn:P.turnV||0,acc:P.accV||0,limb:!!P.wpn&&P.wpn.ph>0}); // snap (v11.506): it has just bitten, and arms with an elbow go out with the bite (the catchers); strike: the mouth stays open on what is held (the finback's ring blooms); soft (v11.75–76): the valves clamped — shut by Q, or through the moult
  bodyPose(P,dt,P.byaw); // v11.53 (fx.js): squash and stretch, banking, the bite's snap — after the anim, before the rigs step. v11.77: the bank from the body's own turn, not the heading's
  stepRigs(P,near,dt);
  P.pulse=Math.max(0,P.pulse-dt*2);P.snapT=Math.max(0,(P.snapT||0)-dt);P.nudgeT=Math.max(0,(P.nudgeT||0)-dt);P.fovKickT=Math.max(0,(P.fovKickT||0)-dt); // v11.53 (fx.js): the bite's snap, the camera's nudge toward it, the hurt's fov kick; squash and stretch and banking
}
const CAM_FLY=0.105; // s of a flyer's own speed the camera is carried ahead, of the 0.125 it lags: what is left lets a dive pull away by under a metre
function camSide(P,p,dt){const cw=waveH(p.x,p.z);P.camFlipT=Math.max(0,(P.camFlipT||0)-dt); // which side of the surface the camera is on (camFrame)
  if(P.camAbove){if(p.y<cw-CAM_FLIP&&P.camFlipT<=0){P.camAbove=false;P.camFlipT=CAM_DWELL;}}
  else{if(p.y>cw+CAM_FLIP&&P.camFlipT<=0){P.camAbove=true;P.camFlipT=CAM_DWELL;}}}
function camArm(C){return (C.flies?C.cam*(1-0.55*player.fl.near):C.cam)+CAM_K.arm;} // the third-person arm; a flyer's is its span's, and comes in as its wings do (v11.378)
function camDip(C){const arm=camArm(C);return Math.atan2(arm*CAM_LIFT*(1-CAM_AIM),arm+3);} // the angle the third-person look is dipped by
// the third-person camera kept out of the animals (v11.481): CAM_SHY m off the capsules of any body near it, after its ease — it had the solids to go round and not the bodies, and a lash
// that came at the finback over its shoulder was seen from inside for up to 0.6 s of its strike. The body slides it aside as it comes, so it is never moved in a jump
const CAM_SHY=0.5;
function camClear(p){for(const c of nearList)if(c.alive&&c.shapesW&&c.pos.distanceTo(p)<c.bound+CAM_SHY)sphereOutOf(p,CAM_SHY,null,c.shapesW);}
function camFrame(dt){ // the camera, once a frame (v11.210, step.js): not stepped — from the body as drawn (P.g.position, set between the last two steps by lerpApply) and the heading as the mouse left it, so the look has no step's lag and the body does not slide in the frame while the camera orbits. Nothing the sim reads is the camera's
  const P=player,C=P.clade,cf=P.camF;P.camF=false;if(!C)return;if(ABV.on){abvCam(dt);return;}if(CRV.mv==='cam'){crvCam(dt);return;}if(CRV.mv==='go'){crvTravel(dt);return;}if(dyeing()){dyeCam(dt);return;}const bp=P.g.position;
  if(CRV.mv==='fly'){if(CRV.lx===CRV.lx){const c=camera.position;c.x+=bp.x-CRV.lx;c.y+=bp.y-CRV.ly;c.z+=bp.z-CRV.lz;}CRV.lx=bp.x;CRV.ly=bp.y;CRV.lz=bp.z;} // v11.376: at 500 m/s the eased camera would trail 60 m behind: it rides with the body, and only its turn is eased
  // the camera's angles are the heading's — the mouse's, as before v11.77 (v11.77.1, the person: a camera that moves on its own disorients); the heading
  // is held within HEAD_MAX of the body's facing (updatePlayer), so the camera never looks the animal in the face. Its up is composed from the same
  // angles, so the look never degenerates however steep the pitch
  const cyaw=P.yaw,cpit=P.pitch;
  const cp=Math.cos(cpit),sp=Math.sin(cpit),cy=Math.cos(cyaw),sy=Math.sin(cyaw);
  const fwd=T3.set(-sy*cp,sp,-cy*cp); // the heading's direction: where the camera's arm runs back from, and (dipped) where it looks — its up is composed at the look, below
  const arm=camArm(C),lift=arm*CAM_LIFT; // the third-person arm and how far above the body's line it sits — a share of the arm, so a 21 m sickle is looked down on as much as a 3 m finback (v11.79: 1.4 m flat put the camera on the body's own axis, "positioned exactly behind … like I was driving a racecar")
  if(P.fp){const nose=(P.b&&P.b.F?P.b.F.nose*P.g.scale.x:C.size)+FP_AHEAD;T2.copy(bp).addScaledVector(bodyFwd(P,T1),nose);} // at the nose, along the body
  else{T2.copy(bp).addScaledVector(fwd,-arm).addScaledVector(UP,lift);if(FX.jet&&FX.camFx&&P.jt.back>0.001)T2.addScaledVector(bodyFwd(P,T1),-P.jt.back); /* v11.NNN: left behind by a throw, and catching up (jet.js) */if(P.fl.on)T2.addScaledVector(P.vel,CAM_FLY); /* v11.371: the camera eases after the body at 8/s, an eighth of a second behind: at a dive's 40 m/s the body left the frame */ // v11.48: CAM_K.arm from the readout's tuner
  const ch=floorAt(T2.x,T2.z,T2.y)+1.0;if(T2.y<ch)T2.y=ch;}
  // camAbove is which side the camera's natural spot is on, with hysteresis: it flips CAM_FLIP past the wave and never within CAM_DWELL of
  // the last flip (a wave passing the spot is not a reason to change the light). Since v11.42 it drives only the light's crossfade, the sound
  // and the water's own things (updateAtmosphere): the fog and the surface's look are decided per fragment, so the camera itself is no longer
  // nudged or held clear of the water — it goes where the player takes it, and at the line the view is half air, half water.
  camSide(P,T2,dt);
  applyCam();if(P.fp)camera.position.copy(T2);else{const o=P.camO;if(FX.steady&&cf)camera.position.addScaledVector(o.sub(fwd),arm);o.copy(fwd);P.camF=true; /* v11.502 (steady): by how much the look has turned the camera about the body since the last frame (camO: the heading then), all of it at once; what is eased is the following, and a longer or shorter arm. Eased both ways, a brisk turn (180 degrees in a second) slid the animal 20 to 27 degrees off the middle of the screen */solidPush(T2,0.6,null,null,true);camera.position.lerp(T2,1-Math.exp(-8*dt));camClear(camera.position);if(P.nudgeT>0&&P.nudgeD&&FX.camFx)camera.position.addScaledVector(P.nudgeD,P.nudgeT*2.0);}
  if(P.hurtT>0&&FX.camFx){camera.position.x+=rnd(-1,1)*P.hurtT*0.3;camera.position.y+=rnd(-1,1)*P.hurtT*0.3;} // v11.80: the effects list's `camera shake` covers the three camera effects (the shake, the nudge, the fov kick)
  // The look is the heading's, dipped by a constant (v11.80). Until here it was a lookAt at the *body*, from a camera position that lags it: any
  // sideways move of the animal swung the camera after it — a alone rolled the view 3° off the heading with the mouse untouched, and rocking a and d
  // rocked the picture (the person, 22 Sep 2026: "the screen does some awkward jittery … it's the turning or rotating of the animal … it also rotates
  // the camera"). Now nothing about the animal enters the camera's orientation: it looks exactly where the mouse points, dipped by `dip` — the angle
  // the lift and CAM_AIM imply over the arm — so the body sits low in the frame by construction and drifts within it as it sidesteps, which is what a
  // free camera means. Its up is that same dipped angle's, so the look never degenerates and never rolls.
  const dip=P.fp?0:camDip(C),lp=cpit-dip,lcp=Math.cos(lp),lsp=Math.sin(lp);
  T1.set(-sy*lcp,lsp,-cy*lcp);T4.set(lsp*sy,lcp,lsp*cy);
  T2.copy(camera.position).add(T1);
  _m.lookAt(camera.position,T2,T4);camera.quaternion.setFromRotationMatrix(_m); // the look with the camera's own up (v11.77): never a lookAt against UP
  plight.position.copy(bp).add(V3(0,1,0));
  camNearSet(camNearFor(P,T1));
}
// The near plane follows what is near (v11.360). At 0.2 m always, the depth buffer's step at distance z is z²/(near·2²³) (the world has half of 24
// bits, WD.split): 0.15 m at 500 m, 0.6 m at 1 km, about what a shallow flat stands above or below the tide, so the sea and the sand fought along
// every coast in view from the air (the person, 20 Dec 2026: "flickering along the coastline that is rendering nearer to you"). The step is in
// inverse proportion to the near plane, so it is pushed out as far as the nearest thing allows and no further: half the body's nearest depth (its
// meshes' bounding spheres, so a bent tail is covered), half the clearance to any other animal or carcass, and a quarter of the height above the
// highest ground or water within CAM_NEAR.r, less CAM_NEAR.plant for whatever grows there when that ground is not under the sea. First person,
// under water, low, by a cliff, among trees or beside another animal it is 0.2 as before; from the air over a small body's shoulder, 1.35 m: the
// step a seventh of what it was. Nothing but the projection reads it (atmosphere.js passes camera.near to wdZ each frame).
const CAM_NEAR={min:0.2,max:4,body:0.5,other:0.5,gnd:0.25,plant:60,r:8,down:0.85,steps:4};
let _cnZ=1e9,_cnL=T1;
function _cnMesh(o){ // a mesh's bounding sphere in the world, by its matrix: its nearest depth along the look
  if(!o.isMesh||!o.geometry||!o.visible)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const S=g.boundingSphere;if(!S)return;
  const e=o.matrixWorld.elements,x=S.center.x,y=S.center.y,z=S.center.z,c=camera.position,L=_cnL;
  const r=S.radius*Math.sqrt(Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10]));
  const d=(e[0]*x+e[4]*y+e[8]*z+e[12]-c.x)*L.x+(e[1]*x+e[5]*y+e[9]*z+e[13]-c.y)*L.y+(e[2]*x+e[6]*y+e[10]*z+e[14]-c.z)*L.z-r;if(d<_cnZ)_cnZ=d;}
function camNearFor(P,look){ // the ground first: under water, low or among trees it is the least, and the animals are not counted
  const K=CAM_NEAR,c=camera.position;if(P.fp||!P.g)return K.min;
  let g=groundAt(c.x,c.z);for(let k=0;k<4;k++){const a=k*Math.PI/2;g=Math.max(g,groundAt(c.x+K.r*Math.cos(a),c.z+K.r*Math.sin(a)));}
  const w=waveH(c.x,c.z);let n=K.gnd*(c.y-Math.max(g,w)-(g>w-2?K.plant:0));if(n<=K.min)return K.min; // over open water nothing grows above the waves
  _cnZ=1e9;_cnL=look;if(CRV.mv==='cam'){n=Math.min(n,K.body*Math.max(0,P.g.position.distanceTo(c)-3*P.clade.size));}else{P.g.updateMatrixWorld();P.g.traverse(_cnMesh);n=Math.min(n,K.body*_cnZ);}if(n<=K.min)return K.min;
  for(const L of [creatures,carcasses])for(let i=0;i<L.length;i++){const o=L[i];if(o===P||!o.pos||!o.g)continue;const s=o.def&&o.def.size?o.def.size:1,d=o.pos.distanceTo(c)-Math.max(2*s*o.g.scale.x,2);if(d*K.other<n)n=d*K.other;}
  return n;}
let camNearK=0; // the plane's step now: CAM_NEAR.min·2^(k/steps)
function camNearSet(n){ // to a quarter-octave step above CAM_NEAR.min, never past the ask: down at once when the ask falls under the plane, up only to a step with CAM_NEAR.down's room to spare under the ask, so an ask that wanders a little never moves it
  const K=CAM_NEAR;n=Math.min(n,K.max);const kn=n>K.min?Math.floor(K.steps*Math.log2(n/K.min)):0;let k=camNearK;
  if(kn<k)k=kn;else if(kn>k){k=n*K.down>=K.min*Math.pow(2,kn/K.steps)?kn:Math.max(k,kn-1);}
  if(k===camNearK&&camera.near===K.min*Math.pow(2,k/K.steps))return;
  camNearK=k;camera.near=K.min*Math.pow(2,k/K.steps);camera.updateProjectionMatrix();}
