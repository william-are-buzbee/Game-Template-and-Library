#!/usr/bin/env node
// build.js — the build in Node (a port of build.py, so one runtime builds and tests; the outputs are byte-identical).
//
//   node build.js          tethys.html (single file, everything inlined), dev.html (loads src/*.js separately), src/INDEX.md
//   node build.js --test   the same, then node test/lint.js, node test/physics.js, node test/anim.js, node test/steer.js, node test/fly.js, node test/creative.js, node test/above.js, node test/audio.js, node test/snow.js, node test/sky.js, node test/plankton.js, node test/records.js, node test/maps.js, node test/ledger.js, node test/combat.js, node test/plumb.js, node test/hoop.js, node test/clock.js, node test/senses.js, node test/ringmouths.js, node test/slowbloods.js, node test/hingeshells.js, node test/drifters.js, node test/variety.js, node test/pool.js, node test/registry.js, node test/census.js 40, node test/player.js, node test/live.js and node test/smoke.js (steer, player, live and smoke on both tiers): the four that time themselves first, alone, the rest side by side (JOBS at a time, default the cores, eight at most); SHARD=k/n runs the k-th of n parts; exit 1 on any failure
//
// Build order comes from src/order.txt. src/INDEX.md is generated: every top-level name, its file and line. Do not edit
// INDEX.md by hand; it is rewritten on every build. build.py is kept for the sandbox sessions; keep the two in step.
'use strict';
const fs=require('fs'),path=require('path');
const ROOT=__dirname;
// three.js (v11.215, three.js-ready): its module build, as every release after r160 ships only that. tethys.html imports it in loader.js beside the world
// cache's read; dev.html with a module script, which runs in order with the src files' deferred scripts, before the page's load event
const THREE_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.min.js';
const THREE_DEV='<script type="module">import * as T from "'+THREE_URL+'";window.THREE=Object.assign({},T);</script>\n';
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const write=(p,s)=>fs.writeFileSync(path.join(ROOT,p),s,'utf8');

const ORDER=read('src/order.txt').split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#'));
const parts={};for(const n of ORDER)parts[n]=read('src/'+n+'.js');
// the build's version (v11.191): the highest number in changes/ (one file a version, named for its pull request: changes/README.md), or the CHANGELOG's last
// heading where that is higher; for the flight recorder's reports (src/rec.js REC.v). 'dev' where nothing says (the tests, the benches)
const verCmp=(a,b)=>{const A=a.slice(1).split('.').map(Number),B=b.slice(1).split('.').map(Number);for(let i=0;i<3;i++){const d=(A[i]||0)-(B[i]||0);if(d)return d;}return 0;};
const CHANGES=fs.existsSync(path.join(ROOT,'changes'))?fs.readdirSync(path.join(ROOT,'changes')).map(f=>/^(v[0-9]+(?:\.[0-9]+)+)\.md$/.exec(f)).filter(Boolean).map(m=>m[1]):[];
for(const v of CHANGES)if(!read('changes/'+v+'.md').startsWith('## '+v+' '))throw new Error('changes/'+v+'.md does not start with "## '+v+' — title (date)"');
const VERSION=CHANGES.concat((read('CHANGELOG.md').match(/^## v[0-9][0-9.]*/gm)||[]).slice(-1).map(h=>h.slice(3))).sort(verCmp).pop()||'dev';
const STAMP='<script>window.TETHYS_BUILD={v:"'+VERSION+'"};</script>\n';
// the world cache's key (v11.214, loader.js, src/wcache.js): the game's code and three.js's address hashed, so any change to either — a version, a preview's
// next commit, a new three.js — is a new world
const GAME=ORDER.map(n=>parts[n]).join('\n'),WH=require('crypto').createHash('sha256').update(THREE_URL+'\n'+GAME,'utf8').digest('hex').slice(0,16);
const STAMP_T='<script>window.TETHYS_BUILD={v:"'+VERSION+'",wh:"'+WH+'"};</script>\n',LOADER='<script>\n'+read('loader.js')+'</script>\n';

// ---------- the two html files ----------
const shell=read('shell.html');
const bundle=STAMP_T+LOADER+'<script>\nfunction tethysMain(){\n"use strict";\n'+GAME+'\n}\ntethysStart("'+THREE_URL+'",tethysMain);\n</script>'; // v11.189: the game runs after the page's first paint — the loading page (shell.html #boot, the title, its line) is on screen while it loads
write('tethys.html',shell.replace('<!--SCRIPTS-->',()=>bundle)); // a function: the bundle may contain $-patterns a string replacement would expand
const dev=STAMP+THREE_DEV+ORDER.map(n=>'<script defer src="src/'+n+'.js"></script>\n').join('');
write('dev.html',shell.replace('<!--SCRIPTS-->',()=>dev));

// ---------- the name index ----------
// A small tokenizer: comments and string literals are dropped (the code has no template literals), then top-level declarations
// are the const/let/var/function/class keywords seen at bracket depth 0. Who uses a name is a grep away (`grep -n name src/*.js`).
const TOKEN=/\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|[A-Za-z_$][\w$]*|\d[\w.]*|\S/g;
const KEYWORDS=new Set(['const','let','var','function','class']);
function countNL(s,a,b){let n=0;for(let i=a;i<b;i++)if(s.charCodeAt(i)===10)n++;return n;}
function tokens(src){ // [token, line] pairs with comments and strings removed (a string becomes the placeholder '""')
  const out=[];let line=1,pos=0,m;TOKEN.lastIndex=0;
  while((m=TOKEN.exec(src))!==null){const tok=m[0];line+=countNL(src,pos,m.index);pos=m.index+tok.length;
    if(tok.startsWith('//')||tok.startsWith('/*')){}
    else if(tok[0]==="'"||tok[0]==='"')out.push(['""',line]);
    else out.push([tok,line]);
    line+=countNL(tok,0,tok.length);}
  return out;
}
function topLevel(toks){ // {name: line} for every declaration at depth 0
  const names={};let depth=0,i=0;
  while(i<toks.length){const tok=toks[i][0];
    if('([{'.includes(tok))depth++;
    else if(')]}'.includes(tok))depth--;
    else if(depth===0&&KEYWORDS.has(tok)){
      if(tok==='function'||tok==='class'){const j=(i+1<toks.length&&toks[i+1][0]==='*')?i+2:i+1;if(j<toks.length&&/^[A-Za-z_$]/.test(toks[j][0]))names[toks[j][0]]=toks[j][1];}
      else{let j=i+1,d=0,expect=true; // const a=..., b=...;  declarators are the identifiers after the keyword or after a depth-0 comma
        while(j<toks.length){const t=toks[j][0];
          if(d===0&&t===';')break;
          if('([{'.includes(t))d++;
          else if(')]}'.includes(t)){if(d===0)break;d--;}
          else if(d===0&&t===',')expect=true;
          else if(expect&&/^[A-Za-z_$]/.test(t)){names[t]=toks[j][1];expect=false;}
          else if(expect&&t==='=')expect=false;
          j++;}}
    }
    i++;}
  return names;
}
const defs={};for(const n of ORDER)defs[n]=topLevel(tokens(parts[n]));
const home={};for(const n of ORDER)for(const name of Object.keys(defs[n]))if(!(name in home))home[name]=n;
const escapeRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const lines=['# src/INDEX.md — every top-level name and the line it is declared on',
  '',
  'Generated by `python3 build.py`; do not edit. One shared scope: any file may use any name declared in any file',
  '(order only matters for statements that run at load; see `src/order.txt`). To see who uses a name:',
  '`grep -n name src/*.js`. To see which names are unused or undeclared: `node test/lint.js`.',
  ''];
for(const n of ORDER){
  let head=parts[n].split('\n',1)[0];
  head=head.startsWith('//')?head.replace(new RegExp('^//\\s*'+escapeRe(n)+'\\.js\\s*[—-]*\\s*'),'').trim():'';
  lines.push('## '+n+'.js'+(head?' — '+head:''));
  const entries=Object.entries(defs[n]).sort((a,b)=>a[1]-b[1]).filter(([name])=>home[name]===n).map(([name,line])=>'`'+name+'` '+line);
  lines.push(entries.length?entries.join('  '):'(no top-level names)');
  lines.push('');
}
write('src/INDEX.md',lines.join('\n'));
console.log('built tethys.html, dev.html, src/INDEX.md ('+ORDER.length+' files, '+Object.keys(home).length+' top-level names)');

// ---------- tests ----------
// v11.93.3: side by side. The four runs that time themselves and fail on it (physics.js: 20 rigged creatures under 4 ms a frame; audio.js:
// updateAudio under 0.3 ms; snow.js: updatePlankton under 0.6 ms; sky.js: cloudAt under 20 µs) go first, one at a time with nothing else
// running; then the rest, JOBS at a time (default: the machine's cores, eight at most), longest first. Nothing else in a run reads the wall clock (the
// stub's performance.now is the frames'), so sharing the machine changes no other result. Each run gets a temp folder of its own (TMPDIR,
// TMP, TEMP): every test writes its bundle into the OS's temp folder under one fixed name, and two tiers of one test side by side would
// overwrite each other's. A run's output is printed whole when it ends, then a table of every run's time. JOBS=1 is one at a time.
if(process.argv.includes('--test')){
  const os=require('os'),{spawn}=require('child_process');
  const ALONE=[[['test/physics.js'],{},4],[['test/audio.js'],{},20],[['test/snow.js'],{},47],[['test/sky.js'],{},2],[['test/glow.js'],{},10]]; // the third number: its seconds one at a time on a sandbox CPU (v11.93.3), for the shards
  const SIDE=[[['test/res.js'],{},4],[['test/flatten_unit.js'],{},1],[['test/tilereach.js'],{},6],[['test/sea.js'],{},6],[['test/reach.js'],{},14],[['test/bolt.js'],{},5],[['test/hold.js'],{},25],[['test/whirl.js'],{},50],[['test/plumb.js'],{},9],[['test/variety.js'],{},5],[['test/hoop.js'],{},6],[['test/clock.js'],{},6],[['test/senses.js'],{},6],[['test/ringmouths.js'],{},12],[['test/slowbloods.js'],{},8],[['test/hingeshells.js'],{},7],[['test/drifters.js'],{},8],[['test/smoke.js'],{PICKS:'0,2'},60],[['test/smoke.js'],{PICKS:'1'},60],[['test/smoke.js'],{PICKS:'3,4,5'},60],[['test/smoke.js'],{TIER:'low'},108],[['test/live.js'],{},100],[['test/live.js'],{TIER:'low'},98],[['test/player.js'],{},56],[['test/probe.js'],{},12],[['test/simrand.js'],{},30],[['test/step.js'],{},40],[['test/scangrid.js'],{},31],[['test/wcache.js'],{},14],[['test/census.js','40'],{},61],[['test/ledger.js'],{},135],[['test/falls.js'],{},59],[['test/maps.js'],{},20],[['test/player.js'],{TIER:'low'},41],[['test/creative.js'],{PART:'1'},45],[['test/creative.js'],{PART:'2'},60],[['test/creative.js'],{TIER:'low',PART:'1'},40],[['test/creative.js'],{TIER:'low',PART:'2'},55],[['test/above.js'],{PART:'1'},22],[['test/above.js'],{PART:'2'},36],[['test/above.js'],{TIER:'low',PART:'1'},20],[['test/above.js'],{TIER:'low',PART:'2'},32],[['test/fly.js'],{},26],[['test/fly.js'],{TIER:'low'},22],[['test/steer.js'],{},25],[['test/steer.js'],{TIER:'low'},18],[['test/anim.js'],{},17],[['test/farlod.js'],{},16],[['test/woodfar.js'],{},12],[['test/shrubfar.js'],{},8],[['test/woodform.js'],{},20],[['test/strata.js'],{},19],[['test/age.js'],{},4],[['test/ground.js'],{},9],[['test/sanded.js'],{},14],[['test/shelf.js'],{},8],[['test/coral.js'],{},7],[['test/block.js'],{},5],[['test/rim.js'],{},7],[['test/canyon.js'],{},8],[['test/stack.js'],{},11],[['test/hue.js'],{},4],[['test/forms.js'],{},10],[['test/oldshore.js'],{},9],[['test/spread.js'],{},12],[['test/flowers.js'],{},10],[['test/young.js'],{},10],[['test/small.js'],{},10],[['test/great.js'],{},12],[['test/cabbage.js'],{},12],[['test/arrive.js'],{},16],[['test/clip.js'],{},14],[['test/rock.js'],{},4],[['test/landrock.js'],{},9],[['test/grove.js'],{},5],[['test/zones.js'],{},2],[['test/combat.js'],{},10],[['test/registry.js'],{},5],[['test/spine.js'],{},5],[['test/creator.js'],{},6],[['test/fins.js'],{},2],[['test/seat.js'],{},4],[['test/pool.js'],{},4],[['test/plankton.js'],{},2],[['test/origins.js'],{},22],[['test/cells.js'],{},13],[['test/horizon.js'],{},13],[['test/records.js'],{},2],[['test/rec.js'],{},2],[['test/slots.js'],{},1],[['test/opt.js'],{},3],[['test/tier.js'],{},11],[['test/idle.js'],{},12],[['test/region.js'],{},1],[['test/plod.js'],{},6],[['test/vsplit.js'],{},8],[['test/skyunder.js'],{},2],[['test/lint.js'],{},1]]; // longest first
  // v11.93.4: SHARD=k/n (CI: package.json's "shards", one machine a part) runs the k-th of n parts. The runs are dealt longest first to the part
  // with the fewest seconds so far, ties to the lower part, and one that runs alone counts four times, as the machine's four cores wait for it (v11.511); build.py deals them by its own numbers. Each part runs its own timed runs first and alone.
  const SH=/^(\d+)\/(\d+)$/.exec(process.env.SHARD||'');
  if(process.env.SHARD&&!(SH&&+SH[1]>=1&&+SH[1]<=+SH[2])){console.error('SHARD is k/n with 1 <= k <= n, not '+process.env.SHARD);process.exit(1);}
  SIDE.push([['test/rockfoam.js'],{},7]);
  SIDE.push([['test/rest.js'],{},35],[['test/rest.js'],{TIER:'low'},30]);
  SIDE.push([['test/patch.js'],{},9]);
  SIDE.push([['test/arms.js'],{},22],[['test/arms.js'],{TIER:'low'},22]);
  SIDE.push([['test/orthos.js'],{},70],[['test/orthos.js'],{TIER:'low'},70]);
  SIDE.push([['test/eating.js'],{},75],[['test/eating.js'],{TIER:'low'},65]);
  SIDE.push([['test/weapons.js'],{},28],[['test/weapons.js'],{TIER:'low'},28]);
  SIDE.push([['test/grazing.js'],{},60],[['test/grazing.js'],{TIER:'low'},55]);
  SIDE.push([['test/colours.js'],{},16]); // v11.509
  SIDE.push([['test/seahue.js'],{},5]); // a line of its own (v11.461): SIDE is one line, so two branches that each add a test to it cannot both merge
  SIDE.push([['test/joints.js'],{},16]);SIDE.push([['test/joints.js'],{TIER:'low'},16]);SIDE.push([['test/eyes.js'],{},6]);SIDE.push([['test/eyes.js'],{TIER:'low'},6]);
  SIDE.push([['test/flows.js'],{},12]); // v11.477
  SIDE.push([['test/bend.js'],{},5]); // v11.496
  SIDE.push([['test/basalt.js'],{},9]); // v11.492
  SIDE.push([['test/lavafalls.js'],{},9]); // v11.492
  SIDE.push([['test/arrow.js'],{},20],[['test/arrow.js'],{TIER:'low'},20]); // v11.506
  SIDE.push([['test/columns.js'],{},9]); // v11.501
  SIDE.push([['test/vents.js'],{},14]); // v11.511: the hot springs, and the rust chimneys
  SIDE.push([['test/pillows.js'],{},12],[['test/pillows.js'],{TIER:'low'},12]); // v11.511: lava under the sea
  const name=([args,env])=>Object.entries(env).map(([k,v])=>k+'='+v+' ').join('')+'node '+args.join(' ');
  const SEC=require('./test/seconds.json').test;for(const r of ALONE.concat(SIDE))r[2]=SEC[name(r)]||r[2]; // v11.511: what each takes on CI, the most of five runs there; the number beside a run is only for one not in it yet
  const part=new Map();if(SH){const load=new Array(+SH[2]).fill(0);const cost=r=>r[2]*(ALONE.includes(r)?4:1);for(const r of ALONE.concat(SIDE).sort((a,b)=>cost(b)-cost(a))){let k=0;for(let i=1;i<load.length;i++)if(load[i]<load[k])k=i;load[k]+=cost(r);part.set(r,k+1);}}
  const mine=r=>!SH||part.get(r)===+SH[1],alone=ALONE.filter(mine),side=SIDE.filter(mine).sort((a,b)=>b[2]-a[2]);
  if(process.env.DRY){const q=alone.concat(side);console.log(q.length+' test runs, ~'+q.reduce((a,r)=>a+r[2],0)+' s on CI one after another: '+q.map(r=>name(r)+' '+r[2]).join('; '));process.exit(0);} // DRY=1: the runs of this part, without making them (v11.511)
  const JOBS=Math.max(1,+process.env.JOBS||Math.min(8,os.availableParallelism())),T0=Date.now(),res=[]; // eight at most by default: smoke.js alone (~3 min) is the floor past five or six, and all fifteen at once peak near 9 GB
  const run=r=>new Promise(done=>{const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'tethys-test-')),t0=Date.now(),out=[];let end=false;
    const fin=(code,err)=>{if(end)return;end=true;const s=(Date.now()-t0)/1000;fs.rmSync(tmp,{recursive:true,force:true});if(err)out.push(Buffer.from(String(err)+'\n'));
      process.stdout.write('\n$ '+name(r)+'\n'+Buffer.concat(out).toString()+(code===0?'':'exit '+code+'\n')+'('+s.toFixed(0)+' s)\n');res.push([name(r),code===0,s]);done();};
    const p=spawn(process.execPath,r[0],{cwd:ROOT,env:Object.assign({},process.env,r[1],{TMPDIR:tmp,TMP:tmp,TEMP:tmp})});
    p.stdout.on('data',d=>out.push(d));p.stderr.on('data',d=>out.push(d));p.on('error',e=>fin(-1,e));p.on('close',(code,sig)=>fin(code===null?sig:code));});
  (async()=>{
    console.log('\n'+(alone.length+side.length)+' test runs'+(SH?' (part '+SH[1]+' of '+SH[2]+', SHARD)':'')+': '+alone.length+' that time themselves first, one at a time; then '+side.length+', '+JOBS+' at a time');
    for(const r of alone)await run(r);
    const q=side.slice();await Promise.all(Array.from({length:Math.min(JOBS,q.length)},async()=>{while(q.length)await run(q.shift());}));
    const bad=res.filter(r=>!r[1]);
    console.log('\n'+res.map(([n,ok,s])=>(ok?'ok    ':'FAILED')+s.toFixed(0).padStart(5)+' s  '+n).join('\n'));
    console.log((bad.length?'\nFAILED: '+bad.map(r=>r[0]).join(', '):'\nALL OK')+' ('+((Date.now()-T0)/1000).toFixed(0)+' s, '+JOBS+' at a time'+(SH?', part '+SH[1]+' of '+SH[2]:'')+')');
    process.exitCode=bad.length?1:0; // not process.exit: on Windows a piped stdout is written asynchronously, and exit would cut it
  })();
}
