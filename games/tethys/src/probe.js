// probe.js — what each part of the frame costs this GPU, here (v11.208): F8 in play, or probe() in the console
// The recorder times the GPU by pass (rec.js recGpu), not by what a pass draws, and the software GPU's proxy (test/fill.js) cannot stand for a weak card's
// ratios: the work tower's main pass is 22–35 ms of its ~30 ms frame at 0.6 MP on the low tier (#152), under water as much as in the air, and nothing here
// can say which part of it. So the frame is measured on the person's own GPU. Each part's draws are skipped at the renderer in turn (probeCat: the terrain,
// the flora, the rocks and structures, the far cards, the creatures and the player, the water, the sky, the horizon's land and sea — each with its shadow
// casting, which goes through the same call), then each heavy effect that is on is switched off (fxApply, as the list does); between every two, the frame as
// it is. Each state's frames are timed by the GPU's own timer (rec.js recGpuFlush → probeGot), the median of PROBE_K.frames after PROBE_K.settle (the timer's
// results come back a few frames late, and a switched effect may compile). A part's cost is the frame as it is (the mean of the two beside it) less the frame
// without it. The result is shown, logged, and kept for the next report (REC.probe; test/report.js prints it). The world goes on meanwhile: hold still. The
// resolution and the tier's sampling hold while it runs (main.js).
const PROBE_K={settle:3,settleMs:300,frames:10,keep:4}; // frames, and ms (v11.212), after a switch before its results count — both: the world's shadow map redraws at most every 0.25 s (scene.js SHS_GAP), and a switch's redraw landing in the next state's frames made a cost of it (the home machine's first probe, #167: shadows 2.93 ms there, 0.14 in the second); frames a state is measured; the probes a report keeps
const PROBE_V=new THREE.Vector2(); // the drawing buffer's size, each frame: a probe stops if the window changes size (v11.212 — #167's two probes were at 1990×1027 and 3600×2025)
const PROBE_PARTS=['terrain','flora','rocks','far','creatures','water','sky','horizon'];
// v11.363: the flora apart (#371, the 4060 under water: the flora 4.5 ms of 13.9 once the dome's march had gone, and test/fill.js's ratios are not a GPU's).
// The PROBE_FLORA pools drawing the most (their seen instances × their indices, at the probe's start) each skipped alone, as 'flora <species>' (' light':
// a split species' light pool, grow.js VSPLIT); and 'flora pixels', the flora drawn with the scissor at one pixel — every vertex still run, almost no pixel
// shaded: its cost is the flora's pixels, the flora's less it its vertices. (Nothing behind a plant is shaded more for it, as when a part is skipped: the
// plants write no depth either way.)
const PROBE_FLORA=3;
const PROBE_FX=['caustics','texelLight','shadows','statics','ground','sharp','shafts','snow','rain','clouds','refract','crest','halo','murk','mirror','cloudLight']; // the effects with a pass, a copy or a per-pixel term of their own; those on are measured
let PROBE=null; // a probe under way: {st — the states, i — the current one, skip — the part whose draws are skipped (or null), objs — a pool's meshes skipped instead (v11.363), pix — the flora drawn to one pixel (v11.363), roots — the creatures' and the player's groups, end — the frame the last state ended (−1 before), at, buf, tier, above}
const probeCatW=new WeakMap();let probeHooked=false,probeFm=null;
function probeState(k,name,objs){return {k:k,name:name,F:0,T:0,W:-1,ms:[],n:0,objs:objs||null};} // one shape: k 'base' | 'part' | 'fx' | 'exit' | 'pix' (v11.363; objs: a species' meshes, a part that is one pool); F the frame it began, T its time (ms); W the first frame measured, once settled (−1 before); ms its frames' GPU times; n the draws it skipped a frame (the last)
function probeSay(s){if(typeof hintEl==='undefined')return;hintEl.textContent=s;hintEl.style.opacity='1';const k=s;setTimeout(()=>{if(hintEl.textContent===k)hintEl.style.opacity='0';},12000);}
function probeHook(){if(probeHooked)return;probeHooked=true;const rbd=renderer.renderBufferDirect;if(typeof rbd!=='function')return; // installed at the first probe only: play before it draws through three's own call
  renderer.renderBufferDirect=function(cam,sc,g,m,o,gr){const P=PROBE;if(P!==null){
      if(P.objs!==null?P.objs.has(o):P.skip!==null&&probeCat(o,m)===P.skip){P.st[P.i].n++;return;}
      if(P.pix&&probeCat(o,m)==='flora'){const gl=renderer.getContext?renderer.getContext():null;if(gl&&gl.scissor){ // v11.363: one pixel of it shaded, three's scissor put back as it left it
        const on=gl.isEnabled(gl.SCISSOR_TEST),b=on?gl.getParameter(gl.SCISSOR_BOX):null;gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,1,1);P.st[P.i].n++;
        try{return rbd.apply(this,arguments);}finally{if(on)gl.scissor(b[0],b[1],b[2],b[3]);else gl.disable(gl.SCISSOR_TEST);}}}}
    return rbd.apply(this,arguments);};}
function probeCat(o,m){let c=probeCatW.get(o);if(c!==undefined)return c;c=probeCatOf(o,m);if(c!=='other')probeCatW.set(o,c);return c;} // 'other' asked again: a creature spawned after the roots were taken is one at the next state
function probeCatOf(o,m){
  if(o===sky)return 'sky';
  if(o===surface||o===waterDome||o===SURF_OCC)return 'water';
  if(m===TERRAIN_MAT)return 'terrain';
  if(m===MATROCKF||m===MATROCKB)return 'rocks';
  if(m===MATFAR)return 'far';
  if(probeFm===null){probeFm=new Set();for(const f of FLORA){if(f.mat)probeFm.add(f.mat);if(f.mp)probeFm.add(f.mp);}}
  let top=o;for(let p=o;p;p=p.parent){if(p===poolGroup)return 'flora';if(PROBE!==null&&PROBE.roots!==null&&PROBE.roots.has(p))return 'creatures';top=p;}
  if(top===hzScene)return 'horizon';
  if(probeFm.has(m))return 'flora';
  return 'other';}
function probe(){ // start one; what it says is for the console
  if(PROBE!==null)return 'a probe is under way';
  if(mode!=='play'){probeSay('the probe runs in play');return 'in play only';}
  if(!RG.on){probeSay('no GPU timer in this browser: the probe needs one (desktop Chrome has it)');return 'no GPU timer here';}
  probeHook();const st=[probeState('base','')];
  for(const p of PROBE_PARTS){st.push(probeState('part',p));st.push(probeState('base',''));}
  for(const [Q] of probeFloraTop()){st.push(probeState('part',probeFloraName(Q),new Set([Q.im,Q.lod,Q.plod,Q.mid].filter(x=>!!x))));st.push(probeState('base',''));} // v11.363
  st.push(probeState('pix','flora pixels'));st.push(probeState('base',''));
  for(const k of PROBE_FX)if(FX[k]===true){st.push(probeState('fx',k));st.push(probeState('base',''));}
  if(!VIEW_EXIT){st.push(probeState('exit','off-screen exit'));st.push(probeState('base',''));} // v11.211 (scene.js viewExit): the plants off screen leaving their vertex shader at its top, switched ON for one state — what it saves, on this GPU
  const v=renderer.getDrawingBufferSize(new THREE.Vector2());
  PROBE={st:st,i:-1,skip:null,objs:null,pix:false,roots:null,end:-1,at:[Math.round(camera.position.x),+camera.position.y.toFixed(1),Math.round(camera.position.z),+(player.yaw||0).toFixed(2)],buf:[v.x|0,v.y|0],tier:Q.tier,above:wasAbove===true?1:0,pose:recPose()}; // pose (v11.355, rec.js): the player's place and the camera's angles, as at() takes them (at is the camera's own)
  probeNext();const s0=Math.round(st.length*(PROBE_K.settleMs/1000+PROBE_K.frames/120)),s1=Math.round(st.length*(PROBE_K.settleMs/1000+PROBE_K.frames/30));
  probeSay('measuring what each part costs the GPU here: hold still, and leave the window as it is (about '+s0+'–'+s1+' s)');return 'started: '+st.length+' states';}
function probeNext(){const P=PROBE,o=P.i>=0?P.st[P.i]:null; // the current state undone, the next one set
  if(o!==null&&o.k==='fx'){FX[o.name]=true;fxApply();}else if(o!==null&&o.k==='exit')viewExit(false);
  P.i++;P.skip=null;P.objs=null;P.pix=false;if(P.i>=P.st.length){P.end=REC.frame;return;}
  const S=P.st[P.i];S.F=REC.frame;S.T=performance.now();S.W=-1;
  if(S.k==='part'&&S.objs!==null)P.objs=S.objs;else if(S.k==='pix')P.pix=true;
  else if(S.k==='part'){P.skip=S.name;P.roots=new Set();for(const c of creatures)if(c.g)P.roots.add(c.g);if(player.g)P.roots.add(player.g);}
  else if(S.k==='fx'){FX[S.name]=false;fxApply();}
  else if(S.k==='exit')viewExit(true);}
function probeFloraTop(){const a=[];for(const Q of POOLS.values()){if(!Q.im||!(Q.nVis>0))continue;const g=Q.im.geometry;a.push([Q,(g.index?g.index.count:g.attributes.position.count)*Q.nVis]);}
  return a.sort((x,y)=>y[1]-x[1]).slice(0,PROBE_FLORA);} // v11.363: the pools drawing the most here, by their seen instances' indices
function probeFloraName(Q){return 'flora '+Q.f.id+(Q.f.split&&POOLS.get(Q.f)!==Q?' light':'');}
function probeStep(){const P=PROBE;if(P===null)return; // main.js, every frame before the render
  if(mode!=='play'||fxOpen||(typeof document!=='undefined'&&document.hidden)){probeEnd(true);return;} // fxOpen: a switch flipped in the list would save the probe's
  {const v=renderer.getDrawingBufferSize(PROBE_V);if((v.x|0)!==P.buf[0]||(v.y|0)!==P.buf[1]){probeEnd(true,'the window changed size');return;}} // a different number of pixels: the states before and after would not compare
  if(P.end>=0){if(REC.frame>P.end+8)probeEnd(false);return;} // the last results back from the timer
  {const S=P.st[P.i];if(S.W<0){if(REC.frame>=S.F+PROBE_K.settle&&performance.now()-S.T>=PROBE_K.settleMs)S.W=REC.frame;}else if(REC.frame>=S.W+PROBE_K.frames)probeNext();}
  if(P.end<0)P.st[P.i].n=0;} // the draws skipped counted afresh each frame: a state's count is its last frame's
function probeGot(fr,ms){const P=PROBE;if(P===null)return; // rec.js recGpuFlush: a whole frame's GPU time, by its frame
  for(const S of P.st)if(S.W>=0&&fr>=S.W&&fr<S.W+PROBE_K.frames&&S.ms.length<PROBE_K.frames){S.ms.push(ms);return;}}
function probeMed(a){if(a.length<3)return -1;const s=a.slice().sort((x,y)=>x-y);return s[s.length>>1];}
function probeEnd(cut,why){const P=PROBE;if(P===null)return;
  if(P.i<P.st.length){const S=P.st[P.i];if(S.k==='fx'){FX[S.name]=true;fxApply();}else if(S.k==='exit')viewExit(false);}
  P.skip=null;P.objs=null;P.pix=false;PROBE=null;
  if(cut){probeSay('the probe stopped: '+(why||'left play, the effects list opened, or the tab hidden')+' — nothing kept');return;}
  const f=v=>+v.toFixed(2),med=P.st.map(S=>probeMed(S.ms)),parts=[],fx=[],bases=[];let exitS=null; // exitS: what the off-screen exit saved (the frame as it is less the frame with it on)
  for(let j=0;j<P.st.length;j++){const S=P.st[j];if(S.k==='base'){if(med[j]>=0)bases.push(med[j]);continue;}
    const a=med[j-1],b=med[j+1],v=med[j];const c=a>=0&&b>=0&&v>=0?f((a+b)/2-v):null; // null: too few frames timed (a disjoint, the timer's junk)
    if(S.k==='part'||S.k==='pix')parts.push([S.name,c,S.n]);else if(S.k==='exit')exitS=c;else fx.push([S.name,c]);}
  const dif=[];for(let j=1;j<bases.length;j++)dif.push(Math.abs(bases[j]-bases[j-1]));dif.sort((x,y)=>x-y);const noise=dif.length?f(dif[dif.length>>1]):-1; // v11.212: how far the frame as it is moved between neighbouring measurements (the median) — a cost under it is not measured
  bases.sort((x,y)=>x-y);const base=bases.length?f(bases[bases.length>>1]):-1;
  const by=(x,y)=>(y[1]===null?-1e9:y[1])-(x[1]===null?-1e9:x[1]);parts.sort(by);fx.sort(by);
  const r={at:P.at,pose:P.pose,buf:P.buf,tier:P.tier,above:P.above,gpu:base,noise:noise,parts:parts,fx:fx,exit:exitS};REC.probe.push(r);if(REC.probe.length>PROBE_K.keep)REC.probe.shift();
  const top=parts.concat(fx).filter(x=>x[1]!==null).sort(by).slice(0,5);
  probeSay('the GPU here '+base+' ms a frame (noise ±'+noise+') — '+top.map(x=>x[0]+' '+x[1]).join(' · ')+' (kept for the next report, F9)');
  console.log('probe at tp('+P.at[0]+','+P.at[2]+'), '+P.buf.join('×')+', '+P.tier+': the GPU '+base+' ms a frame, noise ±'+noise+'\n'+parts.map(x=>'  '+x[0].padEnd(11)+String(x[1]).padStart(7)+' ms  '+x[2]+' draws').join('\n')+'\n'+fx.map(x=>'  '+x[0].padEnd(11)+String(x[1]).padStart(7)+' ms  (effect)').join('\n'));}
addEventListener('keydown',e=>{if(e&&e.code==='F8'){if(e.preventDefault)e.preventDefault();probe();}});
