// test/live.js — the ecology where the player is (v11.31.2, analysis_review 12 and 13). The paper model has its own test
// (test/census.js); this one boots the whole game against the stub, lets the cells round the player load, and asks the two questions
// the person's readout raised: does a loaded cell ever lay a clutch, and do its hunters ever hunt?
//   1. the clutch: the ecology clock is driven forward a game day at a time (ecoTick with the model drained each step, updateEggs on
//      the matching real seconds) and the run fails if nothing is laid or nothing hatches. Before v11.31.2 this printed laid 0 for
//      ever: the loaded cell's growth went into POP.n, which ecoDebit and ecoWriteBack pinned back to the living.
//   2. the hunt: real frames, and a table of every hunter kind — its mean hunger, how much of the time it sits at hunger 1.00, how
//      much of it it spends chasing, and how far the nearest animal it eats actually is against its own `detect`. That last number is
//      the whole of finding 13: the nearest prey is 35-50 m off against a detect of 9-17.
//   3. one shape (v11.149): every creature with its spawn's keys in its spawn's order, its state's and its def's the same — a key a creature or its
//      state takes later and its spawn does not declare would be a shape of its own, and every read of every creature a lookup by name again.
//      And every chain of every rig with makeChain's keys in its order (v11.258).
// `node test/live.js` (TIER=low for the low tier). Math.random is seeded (v11.168.1), so a run is the same run every time. It says nothing about rendering or sound.
const fs=require('fs'),path=require('path');
require('v8').setFlagsFromString('--allow-natives-syntax'); // V8's natives for the bundle compiled below (%HaveSameMap, part 3a; v11.259): it draws nothing more and moves nothing
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
// the ecology clock, driven without waiting out 40 real minutes a game day: a slice of game hours, the model drained, the eggs aged
js+='\nglobal.__peak=()=>{player.pos.set(STAGE.x,dispY,STAGE.z);cellsAround();};';
js+='\nglobal.__day=(hours,step)=>{for(let h=0;h<hours;h+=step){clockH+=step;POP.acc=ECO_STEP;ecoTick(ECO_STEP);let g=0;while(POP.model&&g++<5000)ecoTick(0);updateEggs(step/CLOCK_RATE);}};';
js+='\nglobal.__eggs=()=>{let ow=0,nan=0;for(let ei=0;ei<SPAWN.length;ei++){const W=POP.ow[ei];for(let c=0;c<ECO_CELLS;c++){if(W[c]!==W[c])nan++;ow+=W[c];}}'
  +'return {day:+(clockH/DAY_H).toFixed(2),laid:POP.laid,hatched:POP.hatched,eggs:eggs.length,recruits:POP.recruits,owed:+ow.toFixed(1),nan,cells:chunks.size,creatures:creatures.length};};';
// one sample of every hunter-role animal (v11.85: and every filter feeder — a swarm is a meal to it): hunger, state, and the distance to the nearest thing on its prey list
js+='\nglobal.__H={n:0,k:{}};global.__samp=()=>{for(const c of creatures){if(!c.alive||c.dead)continue;const d=c.def;if(d.role!==\'hunter\'&&d.role!==\'ambush\'&&d.role!==\'trap\'&&!(d.filter>0))continue;'
  +'let bd=1e9;for(const o of creatures){if(!o.alive||o.dead||o===c)continue;if((d.prey||[]).indexOf(o.kind)<0&&!(d.filter>0&&o.def.role===\'swarm\'))continue;const dd=c.pos.distanceTo(o.pos);if(dd<bd)bd=dd;}'
  +'const r=__H.k[c.kind]||(__H.k[c.kind]={n:0,hun:0,hi:0,ch:0,near:0,nn:0,det:d.detect||d.radius||0,role:d.role});__H.n++;'
  +'r.n++;r.hun+=c.hunger;if(c.hunger>0.9)r.hi++;if(c.state===\'chase\'||c.state===\'inspect\'||c.state===\'strike\'||c.state===\'lunge\'||c.state===\'feed\'||c.state===\'filter\')r.ch++;if(bd<1e8){r.near+=bd;r.nn++;}}};';
js+='\nglobal.__starve=()=>{let n=0;for(const c of creatures)if(c.alive&&!c.dead&&(c.def.role===\'hunter\'||c.def.role===\'ambush\')){c.hunger=0.95;c.cool=0;n++;}return n;};';
js+='\nglobal.__hunt=()=>({kills:POP.kills,chases:POP.chases,stung:POP.stung,starved:+POP.starved.toFixed(1),carcasses:carcasses.length,rows:Object.keys(__H.k).map(k=>{const r=__H.k[k];'
  +'return {kind:k,role:r.role,n:r.n,hunger:r.hun/r.n,hi:100*r.hi/r.n,ch:100*r.ch/r.n,near:r.nn?r.near/r.nn:-1,det:r.det};}).sort((a,b)=>b.hi-a.hi)});';
// v11.259: the hidden classes themselves, as test/frames.js's census counts them — keys in one order are not one map (spawn's literal of 172 keys gave 11)
js+='\nglobal.__maps=()=>{const M=L=>{const G=[];let dict=0;for(const o of L){if(!%HasFastProperties(o))dict++;if(!G.some(g=>%HaveSameMap(g,o)))G.push(o);}return {n:L.length,maps:G.length,dict};};return {c:M(creatures),s:M(creatures.map(c=>c.st)),r:M(SPAWN)};};';
// v11.149 (the creature performance pass): every creature one shape, every def one, every state one — the keys in one order on all of them
js+='\nglobal.__shape=()=>{const K=o=>Object.keys(o).join(),c0=creatures[0];if(!c0)return null;const k=K(c0),s=K(c0.st),d=K(c0.def),out={n:creatures.length,c:[],s:[],d:[]};for(const c of creatures){if(K(c)!==k)out.c.push(c.kind+": "+Object.keys(c).filter(x=>!(x in c0)).join(" "));if(K(c.st)!==s)out.s.push(c.kind+": "+K(c.st));if(!c.def.line&&K(c.def)!==d)out.d.push(c.kind);}'
  +'const ck=K(makeChain(1,1,0,1,0));out.ch=[];out.chn=0;for(const c of creatures)if(c.b&&c.b.rigs)for(const r of c.b.rigs)for(const q of r.chains){out.chn++;if(K(q)!==ck)out.ch.push(c.kind+": "+Object.keys(q).filter(x=>ck.split(",").indexOf(x)<0).join(" "));}return out;};'; // v11.258: every chain makeChain's keys in its order
const tmp=path.join(require('os').tmpdir(),'tethys_live_'+process.pid+'.js'); // v11.168.1: one file a process, as test/frames.js — build.js runs both tiers side by side, and one run could read the other's half-written bundle (a SyntaxError, seen)
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='1';
require('./stub.js');
let seed=1234;Math.random=()=>{seed=(seed+0x6D2B79F5)>>>0;let t=seed;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;}; // v11.168.1: mulberry32, as test/frames.js — the same run every time (unseeded, 'no hunter chased anything' failed one run in a few under load on 17 Nov 2026)
require(tmp);fs.unlinkSync(tmp);
let bad=[];
__peak();__step(600); // the player at the stage (the peak to v11.279) and its cells loaded (v11.48: the title screen opens over the sea since v11.47.2, and this test never starts a game — it measures the menu's world), then the cells round it load and spawn
console.log('boot          '+JSON.stringify(__eggs()));
// ---- 1. the clutch ----
let first=0;
for(let k=0;k<6;k++){__day(20,0.05);const e=__eggs();if(!first&&e.laid)first=e.day;console.log('  +20 hours   '+JSON.stringify(e));}
const E=__eggs();
if(E.nan)bad.push('NaN in POP.ow');
if(!E.laid)bad.push('no clutch was laid in four game days with '+E.cells+' cells loaded (analysis_review 12)');
else if(!E.hatched)bad.push(E.laid+' clutches laid and none hatched');
else console.log('  first clutch at game day '+first.toFixed(2)+', '+E.laid+' laid and '+E.hatched+' hatched by day '+E.day);
// ---- 2. the hunt ----
const H0=__hunt(),k0=H0.kills,c0=H0.chases,s0=H0.stung;__step(600); // v11.184: the kills are counted from here, the cells' settle after the clock's jump included — most of a run's hunting is in its first 20 s, while the loaded hunters are hungry (13 or 14 kills a run under four seeds, 8–10 of them before this line), and the minute after holds the tail (0–3). v11.184's strike, missing less, fed them a little sooner: the same 13–14 a run, but at seed 1234 none left for the minute (main 2), so the check moved to the 70 s since the egg days (4 and 3 kills against main's 5 and 4 at seeds 1234 and 4)
const HUNT_S=process.env.TIER==='low'?180:60; // v11.72: the low tier loads so few hunters that 60 s held one kill at v11.70.1 and none or one since (a coin flip, and the check below is 'any'); 180 s holds two. The high tier's 60 s held 4-9 then; 2 by v11.183
for(let k=0;k<HUNT_S/2;k++){__step(120);__samp();} // HUNT_S of play, sampled every 2 s
const H=__hunt();
console.log('\n  the hunters over '+HUNT_S+' s of play (hunts begun '+(H.chases-c0)+', kills since the egg days '+(H.kills-k0)+', held by the drifters '+(H.stung-s0)+', starved '+H.starved+', carcasses '+H.carcasses+'):');
console.log('  kind          role      seen   hunger   at 1.00   hunting   nearest prey   detect');
for(const r of H.rows)console.log('  '+r.kind.padEnd(13)+r.role.padEnd(9)+String(r.n).padStart(5)+r.hunger.toFixed(2).padStart(9)
  +(r.hi.toFixed(0)+'%').padStart(10)+(r.ch.toFixed(0)+'%').padStart(10)+(r.near<0?'-':r.near.toFixed(0)+' m').padStart(15)+r.det.toFixed(0).padStart(9));
const hunters=H.rows.filter(r=>r.role==='hunter'),hi=hunters.reduce((a,b)=>a+b.hi*b.n,0)/Math.max(1,hunters.reduce((a,b)=>a+b.n,0));
console.log('  '+hi.toFixed(0)+'% of the hunter role sat at hunger 1.00 (the cast, HUNT_SEEK/HUNT_CAST, took this from 13% to 9% on the shelf)');
// v11.383: the hungry minute. To v11.382 the check was any kill and any chase in the stretch above, and the low tier's 180 s held one of each at v11.382 (seeds and trees: 0 to 2 in 180 to
// 360 s): a coin the least change to anything that moves tosses again. Now every hunter loaded is made hungry and must do both; the stretch above is told, not judged
const nh=__starve(),h1=__hunt();let k2=0,c2=0;for(let k=0;k<30;k++){__step(120);if(k===9||k===29){const h=__hunt();k2=h.kills-h1.kills;c2=h.chases-h1.chases;if(k2>0&&c2>0){console.log('  made hungry, the '+nh+' hunters loaded began '+c2+' hunts and killed '+k2+' in '+(2*k+2)+' s');break;}}}
if(!k2)bad.push('nothing was killed in a minute by '+nh+' hungry hunters');if(!c2)bad.push('no hungry hunter of '+nh+' began a hunt in a minute');
if((H.stung-s0)/HUNT_S*60>6)bad.push('the drifters held '+(H.stung-s0)+' in '+HUNT_S+' s: more than 6 a minute round the player would empty the ribbons (v11.233, DRIFT)');
if(hi>25)bad.push(hi.toFixed(0)+'% of hunters are starving and not eating (was 13% at v11.31.1)');
// ---- 3a. one map (v11.259) ----
// Every creature on one hidden class and every SPAWN row on one, as the census reads them: a creature is made by a constructor (creatures_ai.js Cr), since
// a literal of more than 128 keys has no shared map and the first ten spawned kept one each (ten maps the frame's every read of c.pos, c.def saw); a row
// by spawnRow (creatures_defs.js). The states are held to the census's rule, four (tell and strike start at 0, a small integer, and hold decimals later:
// one state never written since is on the map from before)
{const M=__maps(),say=(w,o)=>w+' '+o.n+' objects on '+o.maps+' map'+(o.maps>1?'s':'')+(o.dict?', '+o.dict+' in dictionary mode':'');
  console.log('\n  one map: '+say('creatures',M.c)+'; '+say('their states',M.s)+'; '+say('spawn rows',M.r));
  if(M.c.maps!==1||M.c.dict)bad.push(say('creatures',M.c)+', not one (creatures_ai.js Cr: a creature made any other way than new Cr is a map of its own)');
  if(M.s.maps>4||M.s.dict)bad.push(say('creatures\' states',M.s)+', past the census\'s four');
  if(M.r.maps!==1||M.r.dict)bad.push(say('spawn rows',M.r)+', not one (creatures_defs.js spawnRow: a row key not in its literal)');}
// ---- 3. one shape (v11.149) ----
{const S=__shape();if(S){const say=L=>[...new Set(L)].slice(0,6).join('; ');
  console.log('\n  one shape: '+S.n+' creatures after four game days and '+HUNT_S+' s of play — '+(S.c.length+S.s.length+S.d.length?S.c.length+' creatures, '+S.s.length+' states and '+S.d.length+' defs off the spawn\'s keys':'every creature, its state and its def with the spawn\'s keys in the spawn\'s order'));
  if(S.c.length)bad.push(S.c.length+' creatures took keys their spawn did not declare ('+say(S.c)+'): add them to spawn\'s literal (creatures_ai.js)');
  if(S.s.length)bad.push(S.s.length+' states off the spawn\'s keys ('+say(S.s)+'): add them to st in spawn');
  if(S.d.length)bad.push(S.d.length+' defs off DEF_KEYS ('+say(S.d)+'): creatures_defs.js defFlat');
  console.log('  one shape: '+S.chn+' chains in their rigs — '+(S.ch.length?S.ch.length+' off makeChain\'s keys':'every one with makeChain\'s keys in its order'));
  if(S.ch.length)bad.push(S.ch.length+' chains took keys makeChain does not declare ('+say(S.ch)+'): add them to its literal (physics.js), the builder assigning them');}}
if(bad.length){console.error('live: FAILED — '+bad.join('; '));process.exit(1);}
console.log('live: ok');
