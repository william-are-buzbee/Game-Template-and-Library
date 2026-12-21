// test/probe.js — the GPU probe (v11.208, probe.js; F8): the game booted against the stub and a new game played a little; then a probe run with the GPU's
// times made up from what each state leaves out (a cost for every part and every effect that is on, the results arriving two frames late as the timer's do),
// and the probe must give each cost back. Also: what each object counts as (probeCat), that a skipped part's draws never reach three while the rest do, that
// every effect is as it was afterwards, that the result is kept for the report, and that leaving play stops a probe with nothing kept. In --test (build.js SIDE).
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
const js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n')+
  '\nglobal.__P={probe,probeStep,probeGot,probeCat,probeFloraTop,PROBE_K,PROBE_PARTS,PROBE_FX,get PROBE(){return PROBE;},get VIEW_EXIT(){return VIEW_EXIT;},REC,RG,FX,fxApply,renderer,sky,surface,waterDome,SURF_OCC,POOLS,chunks,creatures,player,startNew,CLADES,BOOT,recFull,get mode(){return mode;},set mode(v){mode=v;}};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-probe-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);
const P=global.__P;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
for(let i=0;i<3000&&!P.BOOT.done;i++)__step(1);
P.startNew(P.CLADES[1]);for(let i=0;i<120;i++)__step(1);
ok(P.mode==='play','in play');
ok(/timer/.test(P.probe()),'no GPU timer: the probe says so and does not start');
P.RG.on=true; // the stub's browser has no timer; the results are fed by hand below
P.PROBE_K.settleMs=0; // the stub's clock stands still between the frames fed by hand here: the settle in frames alone (v11.212)
const drawn=[];P.renderer.renderBufferDirect=function(c,s,g,m,o){drawn.push(o);if(GL.cut)GL.under.push(GL.on?GL.box.join(','):'off');}; // three's call, as the stub has none: what reaches it, and (v11.363) the scissor it met
// a context's scissor, as the stub has none (v11.363: the flora's pixels state cuts the flora to one pixel and puts three's scissor back)
const GL={SCISSOR_TEST:3089,SCISSOR_BOX:3088,on:true,box:[0,0,640,360],cut:false,under:[],isEnabled(k){return k===this.SCISSOR_TEST&&this.on;},getParameter(k){return k===this.SCISSOR_BOX?Int32Array.from(this.box):null;},
  enable(k){if(k===this.SCISSOR_TEST)this.on=true;},disable(k){if(k===this.SCISSOR_TEST)this.on=false;},scissor(x,y,w,h){this.box=[x,y,w,h];}};P.renderer.getContext=()=>GL;
const COST={terrain:8,flora:5,rocks:2,far:1,creatures:3,water:4,sky:1.5,horizon:0.25},FXC={caustics:2,texelLight:0.7,shadows:1.2,statics:0.9,shafts:0.6,snow:0.4,rain:0.1,clouds:1.1,refract:1.6,crest:0.3,halo:0.2,murk:0.5,mirror:0.15,cloudLight:0.35,ground:0.8,sharp:0.45};
const was=Object.assign({},P.FX),BASE=10;
const top=P.probeFloraTop(),SP=new Map(top.map(([Q],i)=>[Q,0.9-0.2*i])),PIX=2.2; // v11.363: each top pool's made-up cost (inside the flora's 5), and the flora's pixels'
const EXIT_SAVE=1.7,gpuNow=()=>{let g=BASE;if(P.VIEW_EXIT)g-=EXIT_SAVE;for(const k in COST)if(!(P.PROBE&&P.PROBE.skip===k))g+=COST[k];
  if(P.PROBE&&P.PROBE.objs)for(const [Q,c] of SP)if(P.PROBE.objs.has(Q.im))g-=c;if(P.PROBE&&P.PROBE.pix)g-=PIX;for(const k of P.PROBE_FX)if(P.FX[k]===true)g+=FXC[k];return g;};
const full=gpuNow();
const said=P.probe();ok(/^started: \d+ states/.test(said),said);
const fxOn=P.PROBE_FX.filter(k=>was[k]===true),nSt=1+2*(P.PROBE_PARTS.length+top.length+1+fxOn.length+1);
ok(top.length===3&&top.every(([Q],i)=>i===0||top[i-1][1]>=top[i][1]),'the three pools drawing the most: '+top.map(([Q,v])=>Q.f.id+' '+v).join(', '));
ok(P.PROBE.st.length===nSt,'its states: the frame as it is, then each part, the three pools and the flora\'s pixels (v11.363), each effect that is on ('+fxOn.join(' ')+') and the off-screen exit switched on, the frame as it is between every two — '+P.PROBE.st.length);
// what each thing counts as, and the skip at three's call
const ch=[...P.chunks.values()].find(c=>c.terrain),pool=[...P.POOLS.values()].find(p=>p.im),cr=P.creatures.find(c=>c.alive&&c.g);let crMesh=null;if(cr)cr.g.traverse(o=>{if(!crMesh&&o.isMesh)crMesh=o;});
let sp=0,pixSeen=false,pixOk=false;
{let hit=0;const cat={};const lag=[];let frames=0;
  while(P.PROBE&&frames<3000){P.probeStep();if(!P.PROBE)break;const S=P.PROBE.st[P.PROBE.i]; // past the last state: the wait for the timer's last results
    if(S&&S.k==='part'&&S.objs&&!cat[S.name]){cat[S.name]=1;const n0=drawn.length,Q=top.find(([q])=>S.objs.has(q.im))[0],other=[...P.POOLS.values()].find(q=>q.im&&q!==Q);
      P.renderer.renderBufferDirect(null,null,Q.im.geometry,Q.im.material,Q.im,null);P.renderer.renderBufferDirect(null,null,other.im.geometry,other.im.material,other.im,null);P.renderer.renderBufferDirect(null,null,P.sky.geometry,P.sky.material,P.sky,null);
      if(drawn.length-n0===2&&drawn.indexOf(Q.im,n0)<0)sp++;}
    if(S&&S.k==='pix'&&!pixSeen){pixSeen=true;GL.cut=true;GL.under=[];const n0=drawn.length;
      P.renderer.renderBufferDirect(null,null,pool.im.geometry,pool.im.material,pool.im,null);P.renderer.renderBufferDirect(null,null,P.sky.geometry,P.sky.material,P.sky,null);GL.cut=false;
      pixOk=drawn.length-n0===2&&GL.under[0]==='0,0,1,1'&&GL.under[1]==='0,0,640,360'&&GL.on&&GL.box.join(',')==='0,0,640,360';}
    if(S&&S.k==='part'&&!S.objs&&!cat[S.name]){cat[S.name]=1;const n0=drawn.length;
      const objs=[[P.sky,P.sky.material],[P.surface,P.surface.material],[ch.terrain,ch.terrain.material],[pool.im,pool.im.material],[crMesh,crMesh&&crMesh.material]];
      for(const [o,m] of objs)if(o)P.renderer.renderBufferDirect(null,null,o.geometry,m,o,null);
      const want=objs.filter(([o,m])=>o&&P.probeCat(o,m)!==S.name).length;if(drawn.length-n0===want)hit++;}
    lag.push([P.REC.frame,gpuNow()]);if(lag.length>2){const [fr,g]=lag.shift();P.probeGot(fr,g);} // the timer's results two frames late
    P.REC.frame++;frames++;}
  ok(!P.PROBE&&frames<3000,'it ran to its end in '+frames+' frames ('+Math.round(frames/60)+' s at 60 Hz)');
  ok(hit===P.PROBE_PARTS.length,'each part skipped at three\'s call while it is measured, the rest drawn ('+hit+' of '+P.PROBE_PARTS.length+')');
  ok(sp===top.length,'each of the three pools skipped alone, another pool and the sky drawn ('+sp+' of '+top.length+')');
  ok(pixOk,'the flora\'s pixels: a plant drawn under a one-pixel scissor, the sky under three\'s own, and three\'s scissor as it was after');}
ok(P.probeCat(P.sky,P.sky.material)==='sky'&&P.probeCat(P.surface,P.surface.material)==='water'&&P.probeCat(P.waterDome,P.waterDome.material)==='water'&&P.probeCat(P.SURF_OCC,P.SURF_OCC.material)==='water','the sky, the surface, the dome and the occluder');
ok(P.probeCat(ch.terrain,ch.terrain.material)==='terrain'&&P.probeCat(pool.im,pool.im.material)==='flora','a cell\'s terrain, a species\' pool');
ok(crMesh&&P.probeCat(crMesh,crMesh.material)==='creatures','a creature\'s mesh (it was one while its part was measured)');
const R=P.REC.probe[0];
ok(R&&R.noise===0,'its noise: '+(R&&R.noise)+' ms (the frame as it is never moved here)');
ok(P.REC.probe.length===1&&R&&Math.abs(R.gpu-full)<1e-6,'kept for the report: the frame as it is '+(R&&R.gpu)+' ms (made up: '+full+')');
ok(R&&Array.isArray(R.pose)&&R.pose.length===7&&R.pose.every(v=>typeof v==='number'&&isFinite(v)),'with the pose it was taken from, as at() takes it (v11.355): '+(R&&R.pose));
{const want=Object.assign({},COST,{'flora pixels':PIX});for(const [Q,c] of SP)want['flora '+Q.f.id+(Q.f.split&&P.POOLS.get(Q.f)!==Q?' light':'')]=c;
  const bad=R.parts.filter(x=>!(x[0] in want)||Math.abs(x[1]-want[x[0]])>0.011);ok(R.parts.length===P.PROBE_PARTS.length+top.length+1&&!bad.length,'every part\'s cost given back: '+R.parts.map(x=>x[0]+' '+x[1]).join(', ')+(bad.length?' — wrong: '+bad.map(x=>x[0]).join(' '):''));}
{const bad=R.fx.filter(x=>Math.abs(x[1]-FXC[x[0]])>0.011);ok(R.fx.length===fxOn.length&&!bad.length,'every effect that was on: '+R.fx.map(x=>x[0]+' '+x[1]).join(', '));}
ok(R&&Math.abs(R.exit-EXIT_SAVE)<0.011&&P.VIEW_EXIT===false,'the off-screen exit (v11.211): '+(R&&R.exit)+' ms saved (made up: '+EXIT_SAVE+'), and off again after');
ok(R.parts[0][0]==='terrain'&&R.parts[R.parts.length-1][0]==='horizon','the dearest first');
ok(Object.keys(was).every(k=>P.FX[k]===was[k]),'every effect as it was before');
ok(Array.isArray(P.recFull().probe)&&P.recFull().probe.length===1,'in the report (recFull)');
// the window changing size stops one (v11.212), nothing kept, the effects as they were
{P.probe();const gb=P.renderer.getDrawingBufferSize;let n=0;while(P.PROBE&&n<200){P.probeStep();P.REC.frame++;n++;if(n===40)P.renderer.getDrawingBufferSize=v=>{v.x=800;v.y=600;return v;};}P.renderer.getDrawingBufferSize=gb;
  ok(!P.PROBE&&n<60&&P.REC.probe.length===1&&Object.keys(was).every(k=>P.FX[k]===was[k]),'the window changing size stops a probe at once: nothing kept, every effect as it was');}
// leaving play stops one, nothing kept, the effects as they were
{P.probe();let n=0;while(P.PROBE&&n<200){P.probeStep();P.REC.frame++;n++;if(n===60)P.mode='menu';}
  ok(!P.PROBE&&P.REC.probe.length===1&&Object.keys(was).every(k=>P.FX[k]===was[k]),'leaving play stops a probe: nothing kept, every effect as it was');P.mode='play';}
log(fails?fails+' FAILED':'probe: ok');process.exit(fails?1:0);
