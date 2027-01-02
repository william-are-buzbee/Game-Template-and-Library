// test/browsers.js — the browser tests (`npm run smoke`), all of them one after another, or one part of them for CI. Each run is a real build in
// headless Chromium under software WebGL: test/gpu.js --check a place at a time (its ten places since v11.338, each in a browser of its own already),
// test/sound.js --check a group or a mix at a time (v11.249), then test/boot.js, test/wcache_page.js, test/three187.js, test/depth_page.js (v11.326; 600 s: CI took 587 s on 14 Dec 2026, and a slow runner passed 1080 s, the kill at the old guess of 360) and test/horizon_page.js. On one CI machine they took 31 minutes in a row (27 Nov 2026: gpu.js
// 20.5, horizon_page 4.3, boot 2, wcache_page 2, three187 1.5) against a 45-minute limit, so a slow runner cancelled a good pull request; package.json's
// "smokeShards" splits them across that many CI jobs (tools/lib/jobs.ts: tethys-browser-1 … -n), each given SHARD=k/n, as "shards" splits the suite.
//   node test/browsers.js            every run, in order (what `npm run smoke` is locally)
//   SHARD=k/n node test/browsers.js  the k-th of n parts: the runs dealt longest first to the part with the least, by their seconds below
//   DRY=1 …                         the runs it would make, and their seconds, without making them
//   SMOKE_SKIP=sky …                without the runs of that group (below: a run's fourth, `in`). CI sets it on a pull request that changed none of the files the group watches
//                                   (package.json's "smokeGroups", tools/lib/jobs.ts; docs/decisions.md, 36); on main nothing is left out. v11.511
// Every run in the part runs even when one fails; exit 1 if any did.
// test/horizon_page.js goes first on its machine, a view a machine: twice in a row on main (28 Nov 2026) its part's machine was lost under it (once "the runner
// has received a shutdown signal" mid-run, once no log at all after 55 minutes), the other parts green, and it was memory. To 31 Dec 2026 each view had its
// machine to itself, so three of the ten parts stood empty after 5 minutes while the other seven took 33; a view peaks at 1.5 GB now, and what runs after it
// starts when its browser is gone. While each run goes the machine's free memory and load are printed every 15 s, and the least free beside its result, so the next loss says whether memory went first. A run that
// hangs is killed and run once more (below).
'use strict';
const {spawn}=require('child_process'),path=require('path');
const {PLACES}=require('./benchpage.js');
const ROOT=path.join(__dirname,'..');
// [the script and its arguments, its environment, its seconds on a CI machine, for the dealing: the most of four CI runs of 31 Dec 2026 (pull requests 478, 480, 486 and 487). The same code takes up to twice as long on one
// machine as on another, and November's figures (motion's high ring 600 s, 1,143 to 1,687 now) had put two of the longest in one part: v11.396's sixth was cancelled at the 45-minute limit, nothing failed]
// test/sound.js (v11.249): its one-shots, noise and beds in one run (41 s here), then each mix alone — the bench places and the vent (about a minute each
// here, JOBS 1, once its race's timer was cleared: it held every run open 240 s). Their CI seconds are guesses until a CI run says (gpu.js and
// horizon_page ran ×4 here's there, boot ×1.6): 200 a mix
const MIXES=Object.keys(PLACES).filter(n=>n!=='at').concat(['vent']);
const GPU_S={forest:241,atoll:276,open:302,coast:324,wood:219,shore:341,canopy:310,high:343,glide:229,peak:372};
const RUNS=Object.keys(PLACES).map(p=>[['test/gpu.js','--check'],{ONLY:p},GPU_S[p]||300])
  .concat([[['test/sound.js','--check'],{ONLY:'shots,noise,beds'},79]],MIXES.map(p=>[['test/sound.js','--check'],{ONLY:'mix',PLACES:p,JOBS:'1'},p==='vent'?1:85]))
  .concat(['high','low'].flatMap(t=>[[['test/motion.js','--check'],{TIER:t,ONLY:'ring'},t==='high'?1153:377].concat(t==='high'?[{in:'sky'}]:[]),...(t==='high'?[['deck',1324],['horizon',234],['body',1175],['bars,rise',411]]:[['deck,horizon,body',579],['bars,rise',146]]).map(([o,sec])=>[['test/motion.js','--check'],{TIER:t,ONLY:o},sec].concat(t==='high'&&(o==='deck'||o==='body')?[{in:'sky'}]:[]))])) // v11.356 (REGRESSIONS.md): the bugs that come back, flown on both tiers; 200 and 250 s here, CI's guessed ×2.5 until a CI run says; v11.359 the body with the deck and the horizon (+110 s here); v11.368 high's three apart: together 1,992 s on CI at v11.367, 38 minutes for their part of 45; v11.392 `rise` with the bars
  .concat([[['test/flatten.js','--check'],{},220]]) // v11.361 (test/flatten.js): no if that Windows runs both ways but the known ones; a boot a tier, the streaming undrawn as test/gpu.js's (66 s in a session; 90 frames drawn while it streamed passed CI's 450 s)
  .concat([[['test/boot.js'],{},292],[['test/wcache_page.js'],{},187],[['test/layers_page.js'],{},1],[['test/three187.js'],{},387],[['test/depth_page.js'],{ONLY:'wood'},623],[['test/depth_page.js'],{ONLY:'canopy'},326],[['test/depth_page.js'],{ONLY:'deck,far,sheet'},491]],[0,1,2].map(k=>[['test/horizon_page.js'],{HZ:String(k)},280,{first:true}])); // three187: 211 s on CI on 23 Dec 2026, not November's 93, whose kill at 300 s a slow machine passed twice; horizon_page a view a browser and a machine each (29 Nov 2026: three in one ran a CI machine out of memory)
const SH=/^(\d+)\/(\d+)$/.exec(process.env.SHARD||'');
if(process.env.SHARD&&!(SH&&+SH[1]>=1&&+SH[1]<=+SH[2])){console.error('SHARD is k/n with 1 <= k <= n, not '+process.env.SHARD);process.exit(1);}
const is=(r,k)=>r[3]&&r[3][k],name=r=>r[0].join(' ')+(r[1].TIER?' (TIER='+r[1].TIER+')':'')+(r[1].ONLY?' (ONLY='+r[1].ONLY+(r[1].PLACES?' PLACES='+r[1].PLACES:'')+')':'')+(r[1].HZ!==undefined?' (HZ='+r[1].HZ+')':'');
// what each run takes on CI, the most of five runs there (test/seconds.json, v11.511); the number beside a run is only for one not in it yet
const SEC=require('./seconds.json').browser;for(const r of RUNS)r[2]=SEC[name(r)]||r[2];
const SKIP=(process.env.SMOKE_SKIP||'').split(',').filter(Boolean);for(const g of SKIP)if(!RUNS.some(r=>is(r,'in')===g)){console.error('SMOKE_SKIP: no run is in '+g);process.exit(1);}
const left=RUNS.filter(r=>SKIP.includes(is(r,'in'))),DUE=RUNS.filter(r=>!left.includes(r));
let mine=DUE;
if(SH){const n=+SH[2],load=new Array(n).fill(0),part=new Map(),first=DUE.filter(r=>is(r,'first'));
  first.forEach((r,i)=>{part.set(r,i%n+1);load[i%n]+=r[2];}); // a part each, and the first thing it runs
  for(const r of DUE.slice().sort((a,b)=>b[2]-a[2])){if(part.has(r))continue;let k=0;for(let i=1;i<n;i++)if(load[i]<load[k])k=i;load[k]+=r[2];part.set(r,k+1);}
  mine=DUE.filter(r=>part.get(r)===+SH[1]);mine=mine.filter(r=>is(r,'first')).concat(mine.filter(r=>!is(r,'first')));}
if(left.length)console.log('left out, as nothing they watch changed ('+SKIP.join(', ')+'; they run on main): '+left.map(name).join('; '));
console.log('browser tests'+(SH?' (part '+SH[1]+' of '+SH[2]+', SHARD)':'')+': '+mine.map(name).join('; '));
if(process.env.DRY){console.log('  (DRY: the list only; ~'+mine.reduce((a,r)=>a+r[2],0)+' s on CI)');process.exit(0);}
// A run that hangs (28–29 Nov 2026: horizon_page three times on main, its part's machine lost under it or still running at 55 minutes, green on
// every re-run and every pull request) is killed — its whole process group, the browser too — at LIMIT× its seconds (at least LIMIT_MIN), and run
// once more; a second hang fails it. A run that fails outright is not run again.
const os=require('os'),GB=b=>(b/1073741824).toFixed(1);
const LIMIT=3,LIMIT_MIN=300,LIMIT_S=+(process.env.LIMIT_S||0); // LIMIT_S: every run's limit in seconds, to try the kill
// And one that leaves the machine less than MEM_FLOOR of its memory (1 GB, or 8% if more) is killed the same way and run once more: the machine
// is kept alive, and its log says what the memory was (a machine that runs out goes silent: twice its log was never written).
const MEM_FLOOR=process.env.MEM_FLOOR_GB?+process.env.MEM_FLOOR_GB*1073741824:Math.max(1073741824,0.08*os.totalmem()); // MEM_FLOOR_GB: another floor, to try it
// every process under pid, then pid: the browser playwright starts is in a process group of its own (29 Nov 2026: killed by group, CI's
// cleanup found its chrome-headless-shell still there, holding the memory the run after it needed)
function killTree(pid){let kids=[];try{const t=require('child_process').execSync('ps -A -o pid=,ppid=',{encoding:'utf8'}).trim().split('\n').map(l=>l.trim().split(/\s+/).map(Number));
    const all=[pid];for(let i=0;i<all.length;i++)for(const [p,pp] of t)if(pp===all[i]&&all.indexOf(p)<0)all.push(p);kids=all.slice(1);}catch(e){}
  for(const p of kids.reverse())try{process.kill(p,'SIGKILL');}catch(e){}
  try{process.kill(-pid,'SIGKILL');}catch(e){try{process.kill(pid,'SIGKILL');}catch(e2){}}}
// before a run goes again: the memory back (half the machine free, or 60 s)
const recover=()=>new Promise(res=>{const t=Date.now(),k=setInterval(()=>{if(os.freemem()>os.totalmem()*0.5||Date.now()-t>60000){clearInterval(k);console.log('  [machine] '+GB(os.freemem())+' GB free after '+Math.round((Date.now()-t)/1000)+' s');res();}},1000);});
const runOnce=(r,limit)=>new Promise(res=>{let done=false;
  const c=spawn(process.execPath,r[0],{cwd:ROOT,stdio:'inherit',detached:true,env:Object.assign({},process.env,{SHARD:''},r[1])}); // SHARD is this runner's: the scripts below never see it
  const stop=(why,msg)=>{if(done)return;done=true;clearTimeout(kill);clearInterval(mem);console.log('  [machine] '+name(r)+': '+msg+', killed');killTree(c.pid);res(why);};
  const kill=setTimeout(()=>stop('hung','no end after '+limit+' s'),limit*1000);
  const mem=setInterval(()=>{const f=os.freemem();if(f<MEM_FLOOR)stop('starved','free memory '+GB(f)+' of '+GB(os.totalmem())+' GB');},2000);
  c.on('exit',code=>{if(done)return;done=true;clearTimeout(kill);clearInterval(mem);res(code);});c.on('error',()=>{if(done)return;done=true;clearTimeout(kill);clearInterval(mem);res(1);});});
const failed=[],t0=Date.now();
(async()=>{
  for(const r of mine){const t=Date.now(),limit=LIMIT_S||Math.max(LIMIT_MIN,Math.round(LIMIT*r[2]));let least=os.freemem();
    const watch=setInterval(()=>{const f=os.freemem();least=Math.min(least,f);console.log('  [machine] '+Math.round((Date.now()-t)/1000)+' s: '+GB(f)+' of '+GB(os.totalmem())+' GB free, load '+os.loadavg()[0].toFixed(1)+' on '+os.cpus().length+' cores');},15000);
    let status=await runOnce(r,limit);
    if(status==='hung'||status==='starved'){const first=status;console.log('  [machine] '+name(r)+': once more, when the memory is back');await recover();status=await runOnce(r,limit);if(typeof status==='string')status=first+', then '+status;}
    clearInterval(watch);least=Math.min(least,os.freemem());
    const s=Math.round((Date.now()-t)/1000);console.log((status===0?'ok':'FAILED'+(typeof status==='string'?' ('+status+')':''))+'  '+s+' s  '+name(r)+'  (free memory at least '+GB(least)+' GB)');if(status!==0)failed.push(name(r));}
  console.log('\n'+(failed.length?'BROWSER TESTS FAILED: '+failed.join('; '):'browser tests: all ok')+' ('+Math.round((Date.now()-t0)/1000)+' s)');
  process.exit(failed.length?1:0);})();
