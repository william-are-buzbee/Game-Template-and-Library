// main.js — boot, the frame loop, the debug readout (backquote) and its fog tuner
// the readout's hold line (v11.54, COMBAT.md §2): every hold near the player — holder grip/edge on held covering: the edge's verdict there, the hold's age and its struggle
function holdLine(){let s='',n=0;for(const h of holds){if(n>=3)break;if(!(h.a===player||h.b===player||h.a.pos.distanceTo(player.pos)<95))continue;n++;const nm=o=>o===player?'you':o.kind;s+=(s?'   ':'')+nm(h.a)+' '+h.kind+'/'+(h.edge||'-')+' on '+nm(h.b)+' '+(h.cover||'?')+': '+(h.thru||'-')+' k '+(h.k||0).toFixed(2)+(h.saw>1?'×'+h.saw.toFixed(2):'')+'  '+h.t.toFixed(1)+'s pull '+h.pull.toFixed(2)+(h.pinned?' subdued':' calm '+h.calm.toFixed(1))+(h.swallowT>0?' swallow '+h.swallowT.toFixed(1):'')+(h.tear>0?' tear '+h.tear.toFixed(2):'')+' stam '+stamOf(h.b).toFixed(2);}const P=player,L=P.blood||0;let bl='';if(L>0||P.bleed>1e-5)bl='\nblood '+(L*100).toFixed(1)+'% lost'+(P.bleed>1e-5?'  −'+(P.bleed*100).toFixed(2)+'%/s from '+(P.wounds?P.wounds.length:0)+' wound'+(P.wounds&&P.wounds.length===1?'':'s'):'  clotted')+(L>=BLOOD.collapse?'  collapsing':L>=BLOOD.weak?'  weak':'')+'  ×'+bloodK(P).toFixed(2);return (s?'\nhold '+s:'')+bl;} // v11.91: the blood lost and the rate (combat.js)
let showStats=false,statT=0,fpsEma=60,msEma=16,physEma=0,physMs=0,renderMs=0,renderEma=0,frameMs=0,genMs=0; // frameMs: the whole of the last frame's work; genMs: the streaming's share of it (the cells and the far layer) // physMs: the frame's creature, contact, arm, pad, disturbance and snow time (physics.js and friends); renderMs: renderer.render — the submit plus any wait on the GPU's queue (v11.12; when it runs away from the rest of the frame the GPU is the limit)
// The work, not the wait (v11.32.1). `ms` is dt: the wall clock between frames, which on a vsynced 120 Hz display is 8.3 whatever
// the frame costs, so every screenshot of a machine with headroom read the same number and the headroom was invisible. `work` is
// frameMs — the top of loop() to the bottom — as an EMA and, after the slash, the worst single frame since the readout last drew
// (a quarter second). The worst is the one that matters: the shadow map re-renders only when the sun turns, the camera drifts 20 m
// or a cell loads, and on those frames it adds its whole cost at once. An EMA hides that; a max does not. `gen` is the streaming's
// share of the same frame. All three are CPU time: renderer.render is the submit, not the GPU's own execution.
let frameEma=0,frameMax=0,genEma=0,resK=1; // resK (v11.188): the drawing buffer's scale now (scene.js RES)
function poolLine(){const p=poolStats();return p.draws+(p.hid>0?' +'+(p.hid/1000).toFixed(1)+'k hid':'')+(VPULL_N?'':' packed');} // the pools' draws, and (v11.125) the hidden instances they draw until packed (chunks.js poolPack): they leave the shader at once but count in tris
let statCopied=-1e9;function statCopy(){try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(recAt(recPose())).then(()=>{statCopied=performance.now();statT=0;},()=>{});}catch(e){}} // v11.388 (the person, 24 Dec 2026: "coords keep getting cut off"): the place first, on a line of its own, and enter puts it on the clipboard; the lines wrap (shell.html #stats)
function toggleStats(){showStats=!showStats;statsEl.style.display=showStats?'block':'none';statT=0;}
// Fog tuner: while the readout is open, these keys nudge the sea fog live and the readout's second line shows the numbers,
// so the look can be dialled in without a build — paste the line back and it gets baked into SEA_FOG (world.js).
// Backspace restores the built-in numbers. Shares at 1, sun 0 and ground 0.15 is close to the pre-v8 fog (the water colours aside).
// shareS only matters if it differs from share: it lets small things (flora, small creatures) fade sooner than the terrain.
const FOG_DEF=Object.assign({},SEA_FOG);
const FOG_TUNE=[
  {k:'share',lo:'Digit1',hi:'Digit2',step:0.02,min:0,max:1,d:2},
  {k:'shareS',lo:'Digit3',hi:'Digit4',step:0.02,min:0,max:1,d:2},
  {k:'dens',lo:'Digit5',hi:'Digit6',step:0.0004,min:0.001,max:0.03,d:4},
  {k:'far',lo:'Digit7',hi:'Digit8',step:0.0001,min:0,max:0.01,d:4},
  {k:'bright',lo:'Digit9',hi:'Digit0',step:0.05,min:0.2,max:3,d:2},
  {k:'sun',lo:'Minus',hi:'Equal',step:0.1,min:0,max:3,d:1},
  {k:'ground',lo:'BracketLeft',hi:'BracketRight',step:0.05,min:0,max:2,d:2},
  {k:'reach',lo:'Comma',hi:'Period',step:20,min:20,max:1600,d:0},
  {k:'placeMix',lo:'Semicolon',hi:'Slash',step:0.05,min:0,max:1,d:2},
  {k:'dlAt',lo:'KeyO',hi:'KeyN',step:0.1,min:0,max:1,d:1}, // 1: daylight at the sample point; 0: at the camera (with placeMix 0, the pre-v8 uniform veil). v11.34: was o-p, and p places the lab's creature, so with the readout open in the lab it did both. KeyO has no other use and KeyN none at all — every other letter is taken (the game's, or AU_TUNE's g-h j-k v-b)
  {k:'cau',lo:'KeyT',hi:'KeyY',step:0.1,min:0,max:4,d:1}, // the caustics' contrast (v11.35: 1 is the physical focusing, 0 none)
  {k:'shd',lo:'KeyU',hi:'KeyI',step:0.05,min:0,max:1,d:2}]; // the bodies' shadows' strength (v11.13; 0 is none)
// Camera tuner (v11.48): the field of view and the third-person arm, live, for the scale question — on a flat screen a wide field renders every
// animal at about half its true angular size, and the fix is a narrower field with a longer arm (the body keeps its framing, the far creature
// grows relative to it). Arrows and pgup-pgdn: every letter is taken. The bestiary's arrows stand down while the readout is open (zoo.js).
const CAM_TUNE=[{k:'fov',lo:'ArrowLeft',hi:'ArrowRight',step:2,min:30,max:110,d:0},{k:'fovFP',lo:'PageDown',hi:'PageUp',step:2,min:30,max:110,d:0},{k:'arm',lo:'ArrowDown',hi:'ArrowUp',step:0.5,min:-4,max:8,d:1}];
function camTune(code){if(code==='Backspace'){Object.assign(CAM_K,CAM_DEF);}else{const e=CAM_TUNE.find(e=>e.lo===code||e.hi===code);if(!e)return false;CAM_K[e.k]=clamp(CAM_K[e.k]+(code===e.hi?e.step:-e.step),e.min,e.max);}applyCam();return true;}
function camLine(){return 'cam  fov '+CAM_K.fov.toFixed(0)+'°  fovFP '+CAM_K.fovFP.toFixed(0)+'°  arm '+(CAM_K.arm>=0?'+':'')+CAM_K.arm.toFixed(1)+'m  ('+(camera.fov*2*Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect)*180/Math.PI/camera.fov).toFixed(0)+'° across)   (←→ fov  pgdn-pgup fovFP  ↓↑ arm)';}
function fogTune(code){
  if(code==='Backspace'){Object.assign(SEA_FOG,FOG_DEF);audioTune(code);camTune(code);}
  else{if(audioTune(code)||camTune(code)){statT=0;return;}const e=FOG_TUNE.find(e=>e.lo===code||e.hi===code);if(!e)return;SEA_FOG[e.k]=clamp(SEA_FOG[e.k]+(code===e.hi?e.step:-e.step),e.min,e.max);}
  applyFog(wasAbove===true);statT=0;
}
function fogLine(){return 'fog  '+FOG_TUNE.map(e=>e.k+' '+SEA_FOG[e.k].toFixed(e.d)).join('  ')+'   (1-2 3-4 5-6 7-8 9-0 -= [] ,. ;/ o-n t-y u-i  backspace resets)';}
function updateStats(dt){
  fpsEma+=(1/Math.max(dt,0.001)-fpsEma)*0.05;msEma+=(dt*1000-msEma)*0.05;physEma+=(physMs-physEma)*0.05;renderEma+=(renderMs-renderEma)*0.05;
  frameEma+=(frameMs-frameEma)*0.05;genEma+=(genMs-genEma)*0.05;if(frameMs>frameMax)frameMax=frameMs; // the worst frame since the last draw, below
  statT-=dt;if(statT>0||!showStats)return;statT=0.25;
  const fMax=frameMax;frameMax=0; // read and reset: the max belongs to the quarter second just gone, not to the session
  const r=renderer.info.render;
  statsEl.textContent=recAt(recPose())+(performance.now()-statCopied<1500?'   copied':'   (enter copies this)')+'\n'+fpsEma.toFixed(0)+' fps  '+msEma.toFixed(1)+' ms  work '+frameEma.toFixed(1)+'/'+fMax.toFixed(1)+'ms'+(genEma>0.05?'  gen '+genEma.toFixed(1)+'ms':'')+(resK<1?'  res '+resK.toFixed(1):'')+'  draws '+r.calls+'  tris '+(r.triangles/1000).toFixed(0)+'k  cells '+visibleChunks+'/'+chunks.size+'  pools '+poolLine()+'  far '+visibleRegions+'/'+farBuilt+'  creatures '+visibleCreatures+'/'+creatures.length+'  phys '+physEma.toFixed(2)+'ms  render '+renderEma.toFixed(2)+'ms'+(RG.ema>=0?'  gpu '+RG.ema.toFixed(2)+'ms':'')+(SHS_P[1]>0?'  wshadow '+shsMs.toFixed(2)+'ms/'+shsN:'')+'  lights '+lightSources.length+(performance.memory?'  heap '+(performance.memory.usedJSHeapSize/1048576).toFixed(0)+'M':'')+'  '+Q.tier+'  '+(player.fl.on?flyLine(player):player.sub<0.5?(player.grounded?'strand':'air'):'sea')+(player.fp?'  fp':'')+'  oxy '+oxyAt(player.pos.x,player.pos.y,player.pos.z).toFixed(2)+'  tide '+(TIDE>=0?'+':'')+TIDE.toFixed(1)+'m '+(tideRate(clockH)>0.02?'rising':tideRate(clockH)<-0.02?'falling':'slack')+' '+((clockH+SOLAR_H0)%DAY_H).toFixed(1)+'h  year '+yearPhase(clockH).toFixed(3)+(seasonAt(clockH)>0.3?' windy':seasonAt(clockH)<-0.3?' still':' between')+'  sun '+(Math.asin(SKY.sunAlt)*180/Math.PI).toFixed(0)+'°  moon '+(Math.asin(SKY.moonAlt)*180/Math.PI).toFixed(0)+'° '+(SKY.illum*100).toFixed(0)+'%  light '+SKY.skyL.toFixed(2)+(wasAbove===false?'/'+SKY.skyLw.toFixed(2):'')+(SKY.eye>1.005||SKY.eyeT>1.005?'  eye ×'+SKY.eye.toFixed(2)+(Math.abs(SKY.eyeT-SKY.eye)>0.05?'→'+SKY.eyeT.toFixed(2):''):'')+(DSP.g*DSP.hab>0.01?'  displays '+(DSP.g*DSP.hab).toFixed(2):'')+(MILKY_P[0]>0.01?'  milky '+MILKY_P[0].toFixed(2):'')+'  cloud '+SKY.cover.toFixed(2)+'  vis '+SKY.vis.toFixed(0)+' km'+(SKY.rainA>0.02?'  rain '+SKY.rainA.toFixed(2):'')+(SKY.windK<0.5?'  calm':'')+(SKY.eclL>0.02?'  eclipse '+SKY.eclL.toFixed(2):'')+(SKY.dawn>0.02?'  mist '+SKY.dawn.toFixed(2):'')+(SKY.pool>0.002?'  pool '+(SKY.pool/CFOG.pool.k).toFixed(2):'')+(FOG_CAP[3]>0.0005?'  in cloud':'')+'\n'+fogLine()+'\n'+audioLine()+'\n'+camLine()+'\n'+(mode==='play'?hungerLine()+'\n':'')+ecoLine()+holdLine(); // the stomach's line (player.js, v11.73)
}
// Every shader program compiled behind the fade instead of on first sight (v11.12): a sway program is ~90 ms, and the flicker's
// translucent material, the big creatures' far ghost, the sky (on the first breach) and the rain compiled mid-play. One tiny mesh per
// material, in the instanced form where the game uses it (the instanced programs are separate), compiled by renderer.compile with the
// scene's lights and fog, then removed. Run at the end of the first frame, so the programs that frame compiled anyway cost nothing
// more and only the rest are paid for (~400 ms, under the black fade). A failure only means the old stalls.
// The boot's warm-up (v11.189): the same meshes, compiled one at a time behind the loading page — each with only the scene's lights beside it (three's
// compile walks every material in the scene, drawn or not), so a frame takes a program or two and the page's line moves between them; then the scene once (the
// sky, the surface and its occluder, the dome, the snow); then, only with the world's shadows on (FX.statics, off by default), the depth programs of its
// map — a dozen and more programs no default game draws, compiled at every boot to v11.188 (switched on later, they compile at its first pass).
// warmShaders() is all of it at once (bootFinish: a game, the bestiary or a test before the boot was through).
function warmPrep(){const g=new THREE.Group(),g2=new THREE.Group(),geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0.01,0,0.01,0,0],3));geo.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));geo.setAttribute('color',new THREE.Float32BufferAttribute([1,1,1,1,1,1,1,1,1],3));
  for(const m of [MAT,MAT_HIT,MATBIG,MATLM,MATT,TERRAIN_MAT,MAT_HI,shM,new THREE.MeshLambertMaterial({color:0x06080a,transparent:true,opacity:0.9})])g.add(new THREE.Mesh(geo,m)); // the last is the ink cloud's; shM the light shafts' (v11.13)
  const c=new THREE.Color(1,1,1);
  const pulled=new Set(vpullMats.values()); // v11.187: a pulled species' geometry has no colour attribute, and three keys the program by it (vertexAlphas), so its warm mesh has none either
  const flora=[MATV,MATVD,MATVS,MATG,MATSG,MATB,MATR,MATW,MATS,MATSC,MATM,MATGL,MATRD,MATGT,MATGH,MATGM,MATTR,MATWD].filter(m=>!vpullMats.has(m)); // a pulled one's own program is never drawn in the world (every species of it draws its copy): not compiled, nor its depth program
  for(const m of [MAT,MATT,MATROCK,MATROCKF,MATROCKB,MATSHELL,...(FL.on?[MATFL]:[]),MATFAR,MATTRF,MATWDF,MATWDFC,MATWDFL,MATWDFX,GLOW,...flora,...pulled]){const ig=geo.clone();if(pulled.has(m))ig.deleteAttribute('color');ig.setAttribute('aVar',new THREE.InstancedBufferAttribute(new Float32Array(1),1));ig.setAttribute('aDip',new THREE.InstancedBufferAttribute(new Float32Array(1),1));ig.setAttribute('aCur',new THREE.InstancedBufferAttribute(new Float32Array(2),2));ig.setAttribute('aTide',new THREE.InstancedBufferAttribute(new Float32Array(2),2));const im=new THREE.InstancedMesh(ig,m,1);im.setColorAt(0,c);g.add(im);}
  g2.add(new THREE.Mesh(geo,oneP(new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide}))),new THREE.Points(geo,new THREE.PointsMaterial({transparent:true,depthWrite:false}))); // v11.187: the splash's ring and drops (player.js), made at the first breach
  if(VT.on)g2.add(new THREE.Mesh(geo,VT_COL),new THREE.Mesh(geo,VT_STM),new THREE.Points(geo,VT_AIR));if(RV.on)g2.add(new THREE.Mesh(geo,RV_WARM),new THREE.Points(geo,RV_FLK)); // v11.NNN: a hot spring's columns, its steam and its bubbles (vents.js), made when one is first near
  g.position.set(0,-1e5,0);g2.position.set(0,-1e5,0);let est=0;scene.traverse(o=>{if(o.material&&!Array.isArray(o.material))est++;}); // the scene's own objects, a guess at the steps the rest will take (most share programs already made)
  return {g:g,items:g.children.concat(g2.children),i:0,k:0,est:Math.min(est,24),rest:false,more:[],passes:false,hz:false,depth:false,cast:false};}
function warmOne(sc,cam,o){const kids=sc.children,L=[],en=renderer.shadowMap.enabled;sc.traverse(x=>{if(x.isLight)L.push(x);});sc.children=L.concat([o]);renderer.shadowMap.enabled=FX.shadows&&LIGHT_K[1]>0; // the shadow map as play has it (scene.js updateShadow sets it every frame, after this): three keys every program by it
  try{renderer.compile(sc,cam);}finally{sc.children=kids;renderer.shadowMap.enabled=en;}} // one object's programs, with only its scene's lights beside it (three's compile walks every material in the scene, drawn or not)
function warmStep(W){ // the next program (or the depth pass); true when there is nothing left
  W.k++;try{
    if(W.i<W.items.length){warmOne(scene,camera,W.items[W.i++]);return false;}
    if(!W.rest){W.rest=true;W.more=[];renderer.shadowMap.enabled=FX.shadows&&LIGHT_K[1]>0;const seen=new Set(),pr=m=>{const p=renderer.properties.get(m);return p&&(p.currentProgram||p.program);}; // then the scene's own, one object a step: the sky, the surface and its occluder, the dome, the snow, what has streamed in
      if(renderer.properties)scene.traverse(o=>{const m=o.material;if(o!==W.g&&m&&!Array.isArray(m)&&!seen.has(m)&&!pr(m)){seen.add(m);W.more.push(o);}});return false;}
    if(W.more.length){warmOne(scene,camera,W.more.shift());return false;}
    if(!W.passes){W.passes=true;if(CLDP.on)renderer.compile(CLDP.scene,CLDP.cam);if(SPT_PASS)renderer.compile(SPT_PASS.scene,camera);if(BOLT_PASS)renderer.compile(BOLT_PASS.scene,camera);return false;} // the clouds' pass (v11.188); the waterspout's (v11.370), so the first one seen compiles nothing
    if(!W.hz){W.hz=true;if(wasAbove===true)hzFirst(); // the horizon pass's scene, built here as renderFrame would at the first frame in air
      if(hzSea){const sp=sky.parent,tm=new THREE.Mesh(W.g.children[0].geometry,HZ_TERRAIN_MAT);hzScene.add(sky);hzScene.add(tm);renderer.compile(hzScene,hzCam);hzScene.remove(tm);if(sp)sp.add(sky);}return false;} // its programs with its own lights and fog: the sky in it, the sea disc, the members' land (tm: the first member is built later, hzStep)
    if(!W.depth){W.depth=true;if(FX.statics){scene.add(W.g);W.g.traverse(o=>{if(o.isMesh&&!o.material.noCast){shadowCaster(o,o.material);o.castShadow=true;o.frustumCulled=false;}});shadowFrame();updateShadowS(0,true);scene.remove(W.g);}} // the depth programs of the world's shadow map (v11.30), one forced pass, only when it is on
    if(!W.cast){W.cast=true;if(FX.shadows)warmCast(W.g.children[0].geometry);return false;} // the bodies' shadow pass (v11.273)
  }catch(e){console.warn('shader warm-up: '+e.message);W.i=W.items.length;W.rest=W.passes=W.hz=W.depth=W.cast=true;W.more=[];}
  return W.i>=W.items.length&&W.rest&&!W.more.length&&W.passes&&W.hz&&W.depth&&W.cast;}
// warmCast(geo) (v11.273): the bodies' shadow pass's depth program (scene.js updateShadow: a plain mesh's, MeshDepthMaterial's), compiled behind the
// fade by one pass of a scene of its own — a light that casts and one tiny caster, its own camera turned away from it (so the main pass draws
// nothing and compiles nothing), into a target of a texel. To v11.272 it compiled the first frame a body cast in sight: the menu's creature at the
// boot, by chance of the menu's view, until v11.273's terraces moved it (struck in v11.277), and then in play (test/gpu.js `sight`: a stall at every place) — kept: it was chance, not design, that hid it
function warmCast(geo){const sc=new THREE.Scene(),L=new THREE.DirectionalLight(0xffffff,0),m=new THREE.Mesh(geo,MAT),cam=new THREE.PerspectiveCamera(10,1,1,2),rt=new THREE.WebGLRenderTarget(1,1),prt=renderer.getRenderTarget(),en=renderer.shadowMap.enabled;
  L.castShadow=true;L.shadow.mapSize.set(16,16);L.position.set(0,10,0);sc.add(L,L.target,m);shCast(m,true);cam.position.set(0,100,0);cam.lookAt(0,200,0);
  try{renderer.shadowMap.enabled=true;renderer.setRenderTarget(rt);renderer.render(sc,cam);}finally{renderer.setRenderTarget(prt);renderer.shadowMap.enabled=en;rt.dispose();dropShadowMap(L);}}
function warmShaders(W){W=W||warmPrep();while(!warmStep(W));} // all of it now
// ---------- the boot (v11.189, analysis_loading.md; the person, 20 Nov 2026) ----------
// "black screen, tethys + loading, then the scene loads without the tethys name moving"; "the slower the card, the longer you extend the black simple loading
// screen". The page is black with the title in its menu place before any of this runs (shell.html #boot; the build runs the game after the first paint),
// and the line under the title slides while the scripts' own work holds the page. Then, a stage a frame at a time, nothing drawn: `store` — the profile and the
// slots read, and the last slot's world opened under the camera note (bootSlot: its clock, its ledger, its falls; the cells wait for it, so what spawns is
// that world's); `load` — the warm-up a program or two a frame (BOOT.warmMs) while the cells round the camera and the far regions stream with BOOT.budget a
// frame, the line showing both; `settle` — the world drawn behind the black (the first draws upload and compile what is left) until a frame comes in under
// BOOT.settleMs or BOOT.settleMax has passed; then the black fades (3 s, #boot.off) and the column rises MENU_RISE later. A slow machine is longer at every
// stage and so longer in the black, by its own work, not a guess. Anything that leaves the menu first (a game, the bestiary, a test's choose) finishes it at
// once (bootFinish): the warm-up whole, the black gone.
const BOOT={stage:'store',done:false,W:null,world0:0,t0:0,n:0,settleT:0,asked:false,askT:0,slotMax:8000,storeMax:4000,warmMs:20,budget:24,settleMs:50,settleMax:3000,settleN:4,bootEl:document.getElementById('boot'),lineEl:document.getElementById('bootline')};
function bootLine(f){const L=BOOT.lineEl;if(!L)return;L.classList.remove('wait');const i=L.firstElementChild;if(i)i.style.transform='scaleX('+clamp(f,0,1).toFixed(3)+')';}
function bootSlot(){if(BOOT.done||BOOT.stage!=='store'||BOOT.asked)return; // the store's answer (main.js profileLoad → menuRefresh), or its timeout
  // v11.195: the list is the slots' summaries; the last slot's record is read whole here, the one slot the boot opens (save.js slotGet), and kept for continue
  if(mode==='menu'){const note=camRead(),s=note&&note.id?saveList.find(r=>r.id===note.id):null,home=note&&camHere()?null:homeNext();if(home){menu.contOf=s?s.id:null;homeShow(home);contShow();bootGo();return;}if(s&&!s.over){BOOT.asked=true;BOOT.askT=performance.now();
    slotGet(s.id,rec=>{if(!BOOT.asked)return;BOOT.asked=false;if(BOOT.done||BOOT.stage!=='store'||mode!=='menu')return; // the boot went on without it (bootTick's wait), or play began
      if(rec&&!rec.over){try{slotWorld(rec);menu.worldOf=rec.id;menu.worldRec=rec;}catch(e){console.warn('the last slot\'s world: '+e.message);}}contShow();bootGo();});return;}
    if(note&&camHere()&&note.h===note.h)homeClock(note.h);} // v11.388: a line that ended there: its place and its hour, no slot's world
  bootGo();}
function bootGo(){BOOT.stage='load';BOOT.W=warmPrep();BOOT.world0=0;bootLine(0);}
function bootTick(iv){if(BOOT.done)return;if(mode!=='menu'){bootFinish();return;}
  const now=performance.now();if(!BOOT.t0)BOOT.t0=now;
  if(BOOT.stage==='store'){if(BOOT.asked){if(now-BOOT.askT>BOOT.slotMax){BOOT.asked=false;bootGo();}}else if(now-BOOT.t0>BOOT.storeMax)bootSlot();return;} // a store that never answers: the boot goes on without the slot (v11.195: and a slot's read past slotMax, without its world)
  if(BOOT.stage==='load'){const w0=performance.now();if(BOOT.W){do{if(warmStep(BOOT.W)){BOOT.W=null;break;}}while(performance.now()-w0<BOOT.warmMs);}
    const pend=cellsPending()+farPending();BOOT.world0=Math.max(BOOT.world0,pend);const W=BOOT.W,wf=W?W.k/(W.k+(W.items.length-W.i)+(W.rest?W.more.length:W.est+1)+(W.passes?0:1)+(W.hz?0:1)+(W.depth?0:1)):1,gf=BOOT.world0?1-pend/BOOT.world0:1;bootLine(0.5*wf+0.5*gf);
    if(!W&&pend===0){BOOT.stage='settle';BOOT.settleT=now;BOOT.n=0;bootLine(1);if(BOOT.lineEl)BOOT.lineEl.classList.add('settle');}return;}
  if(BOOT.stage==='settle'){BOOT.n++;if(BOOT.n>=BOOT.settleN&&(iv<BOOT.settleMs||now-BOOT.settleT>BOOT.settleMax))bootIn();}}
function bootIn(){BOOT.done=true;BOOT.stage='done';wcWrite();bootLine(1);if(BOOT.bootEl)BOOT.bootEl.classList.add('off');if(BOOT.lineEl)BOOT.lineEl.classList.add('off');menuRise(MENU_RISE);} // the black fades, the title stays, the column rises after
function bootFinish(){if(BOOT.done)return;warmShaders(BOOT.W||undefined);BOOT.W=null;BOOT.done=true;BOOT.stage='done';wcWrite();if(BOOT.bootEl){BOOT.bootEl.style.transition='none';BOOT.bootEl.classList.add('off');}if(BOOT.lineEl)BOOT.lineEl.classList.add('off');}
window.bootFinish=bootFinish;window.__boot=BOOT; // the benches (test/gpu.js): the boot's warm-up counted with the boot, as to v11.188
// the profile and the slots (save.js), then the menu's creator word and its list, then the boot opens the last slot's world under the menu's camera (v11.189,
// bootSlot; to v11.188 the menu's 3×3 cells were built here, before the first frame, the page frozen meanwhile). After BOOT: a store that answers at once
// (the tests' memory one) calls bootSlot from here
profileLoad(()=>{if(HASH_FLAGS.indexOf('creator')>=0)grantCreator();menuRefresh(bootSlot);}); // the profile and the slots (save.js), then the menu's creator word and its list; #creator grants the creator
let last=performance.now();
function loop(now){
  requestAnimationFrame(loop);chemoStep(4); // the basins' flood a slice a frame until it is built (v11.113, world.js)
  const idleM=mode==='menu'&&menu.idle&&BOOT.done;if(idleM&&now-last<MENU_IDLE_IV)return; // v11.202: the menu nobody is moving the mouse over draws at ~30 fps, not the screen's rate (menu.js MENU_IDLE_IV)
  const f0=performance.now(),iv=now-last,dt=clamp(iv/1000,0,0.05);last=now; // dt: the frame's own interval, for what is only seen; the sim steps SIM_STEP below (v11.210, step.js)
  if(HOLD.on&&BOOT.done){if(holdFrame())return;} // v11.388: a change of world being built behind the black (save.js HOLD)
  readTouch();bootTick(iv); // the boot's stages (v11.189), before the streaming they gate
  // the streaming gets what the rest of the last frame left of Q.target (v11.12): a 3 ms frame leaves 4.5 for the cells, a 6 ms frame 2 (the floor)
  const g0=performance.now(),bl=!BOOT.done&&BOOT.stage==='load';if(pick.on)pickWorld();else{if(mode==='menu')pickPrep();if(BOOT.done||BOOT.stage!=='store')manageChunks(bl?BOOT.budget:CRV.mv==='go'?CRV_GO.ms:Math.min(Q.budgetMs,Math.max(2,Q.target-(frameMs-genMs))));manageFar(bl?BOOT.budget:CRV.fill?crvFarMs():Q.farMs);}genMs=performance.now()-g0;bloomTick();const a0=performance.now(); // a0…: the phases' marks for the recorder (v11.191, rec.js recFrame) // v11.189: the cells wait for the boot's slot (its ledger is what they spawn from); behind the loading page both stream with BOOT.budget (to v11.188 the far layer had 14 ms through the menu's first 2.4 s) // the plankton's clock (far.js, v11.81): the front by the tide's amplitude, the storm's pulse // the far layer streams in behind the fade (black until ~2.2 s), then in the gaps (v11.12: 14 ms all through the menu had its creatures stuttering for the first second)
  updateMenu();updateZoo(dt);updatePick(dt);updateLab(dt); // updateMenu (v11.47.1): the column's rise and the idle fade
  const p0=performance.now();
  if(pick.on&&!pick.live)stepAcc=0;else if(!CRV.still)stepAcc=Math.min(stepAcc+dt,SIM_STEP*SIM_STEP_MAX);while(stepAcc>=SIM_STEP-1e-9){lerpSnap();simStep(SIM_STEP);simSteps++;stepAcc-=SIM_STEP;}if(stepAcc<0)stepAcc=0;labClock(); // the sim (v11.210, step.js): as many whole steps as the frame's time holds (then the lab's stage pins the light's hour, labClock), at most SIM_STEP_MAX
  physMs=performance.now()-p0;const x0=performance.now();
  {const a=stepAcc/SIM_STEP,tr=pick.on&&!pick.live?t:t-(1-a)*SIM_STEP;timeU.value=tr;FOG_TC[0]=tr;tideU.value=TIDE;tideRU.value=tideRate(clockH);tintU.value.x=TIDE;FOG_W[0]=TIDE; // the shaders' clock at the drawing's moment; the tide's uniforms (FOG_W[0]: the fog chunk's copy, v11.32 — the daylight curve measures depth from it)
   lerpApply(a);siFrame();if(mode==='play')camFrame(dt);else{player.camF=false;camNearSet(CAM_NEAR.min);}} // the drawing between the last two steps (step.js), the far schools' instances from it (creatures_ai.js), the camera from the body as drawn (player.js); out of play it forgets which way it looked (camF), or the next animal's first frame would be turned from the last one's
  updateDisturbers(dt);if(FX.snow)updatePlankton(dt);updateInks(dt);updateSplashes(dt);updateBlood(dt);updateDebris(dt);updateSparks(dt);updateFlush(dt); // what is only seen: the plants pushed aside, the snow, ink, splashes, blood, debris, sparks, the flush of a hit (combat.js, v11.31)
  updateAtmosphere(dt);updateSurface();ventStep(dt);rvStep(dt);luStep(dt);const s0=performance.now();
  camera.updateMatrixWorld();updateFogCamera();cullChunks(dt);cullFar();assignLights();updateShadow();updateShadowS(dt);updateAudio(dt);const h0=performance.now(); // the shadow map's box and casters (v11.23): after everything has moved; the sound (v11.14) last, with the camera where it is
  updateCompass(dt);updateFX();updateWMap(dt);updateCreative(dt);updateSpark(dt); // the sparkle (line.js, v11.69): the handover's mark, over everything // no health bar since v11.55: the body shows the damage (COMBAT.md §5)
  const r0=performance.now();probeStep();if(BOOT.done||BOOT.stage==='settle'){renderFrame();renderMs=performance.now()-r0;}else renderMs=0;lerpRestore(); /* the sim's poses back (v11.210) */ // v11.64: the horizon pass first when the camera is in air (horizon.js), then the world; v11.189: nothing drawn behind the loading page until the world is there
  updateStats(dt);frameMs=performance.now()-f0;
  if(!idleM&&PROBE===null){const k=FX.autoRes?resStep(RES_S,iv,frameMs):1;if(k!==resK){resK=k;renderer.setPixelRatio(RES_PR*k);vigSize();}} /* the idle menu's own pace is no slow frame (v11.202) */
  if(!idleM&&PROBE===null)tierFrame(iv,frameMs); /* v11.208: neither the resolution nor the tier moves while a probe runs (probe.js) — v11.207: v11.202's comment above had swallowed this call, so from v11.202 to v11.206 the tier never sampled a frame */ // the tier that follows the machine (v11.199, scene.js): a sample, and the verdict when there is one // the resolution that holds the frame (v11.188, scene.js RES): applied for the next frame
  recFrame(iv,frameMs,genMs,p0-a0,physMs,s0-x0,h0-s0,r0-h0,renderMs); // the flight recorder (v11.191, rec.js): the frame's interval and its phases — streaming, play, the creatures, the effects, the scene (cull, lights, shadows, sound), the HUD, the render's submit
}
// tp(x,z,y) from the browser's console (v11.60.2): the player put at x,z (east +, south +), y above the ground there (10 by default; a depth
// is a negative absolute y), still, the camera with it, the cells round it loaded now. The bundle is one IIFE, so this is the one way in
// from tethys.html; the map's stat line gives x,z in km under the mouse. A dev tool, not a feature: nothing saves it, nothing reads it.
window.tp=function(x,z,y){if(mode!=='play'||!player.clade)return 'start a game first';crvStop();const cx=worldX(x,25),cz=worldZ(z,25),held=cx!==x||cz!==z;x=cx;z=cz;const g=groundAt(x,z),py=y===undefined?g+10:y<0?y:g+y;player.pos.set(x,py,z);player.vel.set(0,0,0);player.hold=null;camera.position.copy(player.pos).add(V3(-6,3,-6));if(TP_HOLD===TP_HOLD)TP_HOLD=py;cellsAround();if(farPending())CRV.fill=true; /* v11.388: the horizon's land where the far regions are not built yet, as after a trip */return (held?'outside the world (x '+Math.round(WX0)+'…'+Math.round(WX1)+', z '+Math.round(WZ0)+'…'+Math.round(WZ1)+'): held at ':'at ')+x.toFixed(0)+', '+z.toFixed(0)+', y '+py.toFixed(0)+' (ground '+g.toFixed(0)+')';};
// hover(y) from the console (v11.294; the person, 8 Dec 2026, high over an island after a tp(): "It's beautiful but I can't see"): the player held at its
// height — or y over the ground here — and still, until hover() again lets it fall; a tp() while it holds moves the hold to the new height. step.js simStep
// holds it after the player's own step (TP_HOLD). A dev tool beside tp: nothing saves it, nothing reads it but the step.
window.hover=function(y){if(mode!=='play'||!player.clade)return 'start a game first';crvStop();if(y===undefined&&TP_HOLD===TP_HOLD){TP_HOLD=NaN;return 'hover off: falling';}TP_HOLD=y===undefined?player.pos.y:groundAt(player.pos.x,player.pos.z)+(+y);player.pos.y=TP_HOLD;player.vel.set(0,0,0);return 'hovering at y '+TP_HOLD.toFixed(0)+' (ground '+groundAt(player.pos.x,player.pos.z).toFixed(0)+'); hover() again to fall';};
// rock() from the console (v11.396, ROCKS.md): what the ground under you is made of (world.js rockName) and what made it so; rock(x,z) there. A dev tool beside tp
window.rock=function(x,z){if(x===undefined&&(mode!=='play'||!player.clade))return 'start a game first';if(x===undefined){x=player.pos.x;z=player.pos.z;}const s=sample(+x,+z),f=s.f,yr=v=>{const y=Math.pow(10,v);return y>=1e6?(y/1e6).toFixed(1)+' million':Math.round(y).toLocaleString('en');};
  return rockName(s.h,f)+' at '+s.h.toFixed(0)+' m: this face '+yr(f[FI.age])+' years old, '+(f[FI.lime]>0.5?'built by a reef':'its rock '+yr(f[FI.wth])+' years in the weather, '+f[FI.cut].toFixed(0)+' m of volcano gone from over it, erupted '+(f[FI.pil]>0.5?'under the sea':'in the air'));};
// at(x,y,z,yaw,pitch,h,body) from the console (v11.355; the person, 19 Dec 2026, of reports and photos: "angle you are facing and also angle of camera is
// really important … you have trouble pivoting once at my tp position"): the readout's own order, which F9 and F8 write too (rec.js recAt) — x, y absolute
// (under 0 under the water; held clear of the ground), z; the camera's yaw (0 faces north, −z; π/2 west) and pitch (radians, up +); the clock (game hours
// since the start, clockH: the sun, the weather and the clouds are of it); the body's facing (the camera's by default). Each left out is left as it is.
// The body is held at y, as hover() holds it, until hover() lets it fall; the camera put where the frame would put it. No argument: the pose now.
// tp(x,z,y) stays as it was (y above the ground). A dev tool: nothing saves it.
window.at=function(x,y,z,yaw,pitch,h,body){if(mode!=='play'||!player.clade)return 'start a game first';const P=player,n=v=>v!==undefined&&v!==null&&isFinite(v);
  if(!n(x)||!n(z))return recAt(recPose());
  crvStop();
  x=worldX(+x,25);z=worldZ(+z,25);const g=groundAt(x,z),py=n(y)?Math.max(+y,g+0.5):g+10;
  P.pos.set(x,py,z);P.vel.set(0,0,0);P.hold=null;if(P.g)P.g.position.copy(P.pos);
  if(n(yaw)){P.yaw=wrapA(+yaw);P.byaw=n(body)?wrapA(+body):P.yaw;}else if(n(body))P.byaw=wrapA(+body);
  if(n(pitch))P.pitch=clamp(+pitch,-PITCH_MAX,PITCH_MAX);P.bpitch=0;P.angV=0;if(P.g)faceQ(P);
  if(n(h)){t=(+h)/CLOCK_RATE;clockH=t*CLOCK_RATE;TIDE=tideAt(clockH);eyeSnap=true;hazeSnap=true;}
  TP_HOLD=py;cellsAround();if(farPending())CRV.fill=true;camFrame(1); // the camera at its spot now, not eased there from the last one
  return recAt(recPose())+' (ground '+g.toFixed(0)+'): held there; hover() lets it fall';};
// cloudPx(m) from the console (v11.352, the cloud performance pass): the most pixels the clouds' march takes a frame (Q.cloudPx, scene.js; atmosphere.js
// cldMarch), in millions — for trying a budget on this GPU, F8 measuring it, before one is chosen (the high tier's 0.8, the low's 0.35). No argument: what it
// is now. Nothing saves it: a reload is the tier's again. The march is most of the clouds' cost, and its pixels are what it scales by (test/fill.js).
window.cloudPx=function(m){if(m!==undefined){const v=+m;if(!(v>0))return 'cloudPx(m): m in millions of pixels, e.g. cloudPx(0.45)';Q.cloudPx=Math.min(Math.max(v,0.05),4)*1e6;}
  const P=CLDP;if(!P.on)return 'this machine marches the clouds in the dome, at full size (Q.cloudRes 1 or WebGL1): cloudPx does nothing here';
  renderer.getDrawingBufferSize(P.v);const sr=Math.min(Q.cloudRes,Math.sqrt(Q.cloudPx/Math.max(1,P.v.x*P.v.y)));
  return 'the clouds march up to '+(Q.cloudPx/1e6).toFixed(2)+'M pixels: '+Math.round(P.v.x*sr)+'×'+Math.round(P.v.y*sr)+' of '+P.v.x+'×'+P.v.y+(sr>=Q.cloudRes?' (at its most here: Q.cloudRes '+Q.cloudRes+' a side)':'');};
// cloud(what) from the console (v11.369): the rare clouds without the wait. 'rain': a shower 2.4 km ahead (v11.382); 'gale': a gale, until it is asked for again (v11.383); 'ring': a shower's cold front, two minutes old, its middle 4 km ahead of the view;
// 'roll': the dawn roll, two minutes from you (the giant 11–45 km off; the hour stays as it is); 'wake' and 'ripples': the at() to go and see them (they need the trades). Nothing saves it.
window.cloud=function(what){if(mode!=='play'||!player.clade)return 'start a game first';const P=player,put=q=>{if(FRONTS.length>=CLD_FNT.n)FRONTS.shift();FRONTS.push(q);};
  if(what==='ring'){const x=P.pos.x-Math.sin(P.yaw)*4000,z=P.pos.z-Math.cos(P.yaw)*4000;put({x:x,z:z,ax:x-SKY.windOff[0],az:z-SKY.windOff[1],t:120,r:0,s:0,roll:null});return 'a ring round a place 4 km ahead, spreading for '+Math.round((CLD_FNT.life-120)/60)+' minutes';}
  if(what==='roll'){const q=rollBirth(1200);if(!q)return 'the roll runs off the giant: be '+CLD_ROLL.D.map(v=>v/1000).join(' to ')+' km from it';q.t=CLD_ROLL.grow;q.roll-=CLD_ROLL.u*q.t;put(q);return 'a roll of cloud from the giant, over you in about two minutes';}
  if(what==='spout'){const x=P.pos.x-Math.sin(P.yaw)*1300,z=P.pos.z-Math.cos(P.yaw)*1300;if(sampleH(x,z)>SPT.deep-6)return 'face the open sea: a waterspout needs it, 1.3 km ahead of you';
    const R=2600,l=SPT.lag[0],cx=x+WP0*R*SPT.off+WA0*l,cz=z+WP1*R*SPT.off+WA1*l,c={ax:cx-SKY.windOff[0],az:cz-SKY.windOff[1],R:R,t:SPT.at,s:1,here:0,x:cx,z:cz,spout:false};if(CELLS.length>=SHWR.n)CELLS.shift();CELLS.push(c);
    const q=spoutBirth(c,Math.floor(t));q.ox=-WP0*R*SPT.off;q.oz=-WP1*R*SPT.off;spoutPlace(q);SPOUTS.length=0;SPOUTS.push(q);return 'a waterspout 1.3 km ahead: the mark on the sea now, the funnel in a minute, gone in '+Math.round(SPT.life/60)+'; it goes downwind with its shower';}
  if(what==='rain'){const x=P.pos.x-Math.sin(P.yaw)*2400,z=P.pos.z-Math.cos(P.yaw)*2400,c=cellBirth(Math.floor(t));c.ax=x-SKY.windOff[0];c.az=z-SKY.windOff[1];c.x=x;c.z=z;c.t=SHWR.grow*0.6;if(CELLS.length>=SHWR.n)CELLS.shift();CELLS.push(c);
    return 'a shower 2.4 km ahead, full in a minute, gone in '+Math.round((SHWR.life-c.t)/60)+'; it goes downwind';}
  if(what==='gale'){GALE.on=!GALE.on;return GALE.on?'a gale: the wind now, the sea behind it, whole in half a minute':'the gale is let go: a minute';}
  if(what==='whirlpool'){if(WHIRL.own){whirlOff();return 'the whirlpool is let go';}for(let D=90;D<=170;D+=20){const x=P.pos.x-Math.sin(P.yaw)*D,z=P.pos.z-Math.cos(P.yaw)*D,h=-sampleH(x,z);if(h<WHL.least)continue;whirlSet({x:x,z:z,d:h,V:7.4,rc:9.5,sg:1,id:'own',own:true});return 'a whirlpool '+D+' m ahead, until it is asked for again';}
    return 'a whirlpool needs '+WHL.least+' m of water: face deeper sea';} // v11.385
  if(what==='lightning'){const d=2600,a=P.yaw+(boltR()-0.5)*0.5,q=boltStrike(P.pos.x-Math.sin(a)*d,P.pos.z-Math.cos(a)*d,true);return 'a stroke '+(q.D/1000).toFixed(1)+' km ahead: thunder in '+Math.round(q.D/BOLT.snd)+' s';}
  const C=CLD_CAPS.find(c=>what==='wake'?c.h>CLD_LEE.split:what==='ripples'&&c.h<=CLD_LEE.split);if(!C)return "cloud('rain'), cloud('gale'), cloud('lightning'), cloud('spout'), cloud('whirlpool'), cloud('ring'), cloud('roll'), cloud('wake') or cloud('ripples')";
  const x=C.x+WA0*22000,z=C.z+WA1*22000,y=Math.atan2(WA0,WA1);return 'at('+x.toFixed(0)+',5000,'+z.toFixed(0)+','+y.toFixed(2)+',-0.35) — '+(SKY.windS<0.6?'the wind is '+(SKY.windS*100).toFixed(0)+'% of the trades now: faint':'the trades are blowing');};
// whirls() from the console (v11.385): the whirlpools within 5 km, nearest first, which way the tide must run for each, and a tp() to 60 m off it
window.whirls=function(){const p=player.pos,C=WHL.cell,i=Math.floor(p.x/C),j=Math.floor(p.z/C),L=[];for(let b=-8;b<=8;b++)for(let a=-8;a<=8;a++)for(const w of [1,-1]){const q=whirlSite(i+a,j+b,w);if(q)L.push({m:Math.round(Math.hypot(q.x-p.x,q.z-p.z)),tide:w>0?'flood':'ebb',now:q.id===WHIRL.id&&WHIRL.k>0.1?'running':'still',speed:+q.V.toFixed(1),depth:Math.round(q.d),tp:'tp('+Math.round(q.x+60)+','+Math.round(q.z)+',-4)'});}return L.sort((x,y)=>x.m-y.m).slice(0,8);};
// pack(what) from the console (v11.493, orthos.js): you 38 m from the nearest pack of orthos, facing it, free to swim; pack('look') with them fed and curious,
// pack('hunt') hungry, pack('school') hungry and sent at the nearest school. The hour stays: they are at the reefs' edge in the dark, down at 110 m and more by day
window.pack=function(what){if(mode!=='play'||!player.clade)return 'start a game first';if(what!==undefined&&what!=='look'&&what!=='hunt'&&what!=='school')return "pack(), pack('look'), pack('hunt') or pack('school')";
  const W=/** @type {any} */(window),P=player,px=P.pos.x,pz=P.pos.z,near=()=>{let b=null,d=800;for(const q of BANDS){if(q.members.length<2)continue;const e=q.pos.distanceTo(P.pos);if(e<d){d=e;b=q;}}return b;};let b=near();
  if(!b){const L=[],i0=cellOf(px),j0=cellOf(pz),R=bandSites(),mid=i=>i*CELL-HALF+CELL/2,t0=performance.now();for(let i=-30;i<=30;i++)for(let j=-30;j<=30;j++){const c=ecoId(i0+i,j0+j);if(c<0)continue;let ok=R(c)>0.05;if(!ok&&!POP.done[c]&&!((i|j)&1)){const h=sampleH(mid(i0+i),mid(j0+j));ok=h<-55&&h>-170;}if(ok)L.push([Math.hypot(i,j),mid(i0+i),mid(j0+j)]);} // where the ledger has one, and the slope it has not counted yet
    L.sort((a,q)=>a[0]-q[0]);for(let k=0,n=0;k<L.length&&!b&&performance.now()-t0<45000;k++){const q=L[k];if(n&&Math.hypot(q[1]-P.pos.x,q[2]-P.pos.z)<CELL*3.5)continue;n++;W.at(q[1],Math.min(-20,groundAt(q[1],q[2])+15),q[2]);for(let i=0;i<2000&&!(b=near());i++){manageChunks(30);if(!cellsPending())break;}}} // the cells of the place loaded here and now: a standstill of some seconds
  if(!b){W.at(px,-20,pz);W.hover();return 'no pack within 6 km of you: at(-18375,-45,10040) is the edge of the first bay';}
  let S=null;if(what==='school'){let d=1400;for(const s of schools){const e=s.pos.distanceTo(b.pos)+(groundAt(s.pos.x,s.pos.z)>-40?500:0);if(schoolLive(s)>=6&&e<d&&!schoolSafe(s)&&b.members[0].def.prey.indexOf(s.members[0].kind)>=0){d=e;S=s;}}if(!S)return 'no school near enough to that pack: try again in a minute, or pack(\'hunt\')';}
  const M=b.members,c=S?S.pos:M[0].pos;let x=0,y=0,z=0,ok=false;for(let k=0;k<16&&!ok;k++){const a=k*TAU/16;x=c.x+Math.cos(a)*(S?34:38);z=c.z+Math.sin(a)*(S?34:38);const g=groundAt(x,z);y=Math.max(c.y,g+4);ok=y<-18&&g<OUT.floor-4;}
  W.at(x,y,z,Math.atan2(-(c.x-x),-(c.z-z)),Math.atan2(c.y-y,38));W.hover();b.you=what==='school'?600:0;b.back=0;for(const q of M){if(q.state==='rest')restEnd(q);if(what)q.hunger=what==='look'?0.1:0.92;q.cool=0;}
  if(!S)for(const q of M)if(q.pos.distanceTo(c)>30){const l=Math.hypot(c.x-x,c.z-z)||1;q.pos.set(c.x+(c.x-x)/l*14+srnd(-8,8),c.y+srnd(-3,3),c.z+(c.z-z)/l*14+srnd(-8,8));const h=groundAt(q.pos.x,q.pos.z)+4;if(q.pos.y<h)q.pos.y=h;} // the stragglers with the rest
  if(what==='look'){bandRove(b);bandLook(b,M[0],P);}else if(what==='hunt'){bandRove(b);bandHuntOn(b,P,null);} // hanging still at 38 m you are not noticed yet
  if(S){let bx=c.x,bz=c.z,bg=1e9;for(let k=0;k<12;k++){const a=k*TAU/12,X=c.x+Math.cos(a)*28,Z=c.z+Math.sin(a)*28,g=groundAt(X,Z);if(g<bg&&Math.hypot(X-x,Z-z)>30){bg=g;bx=X;bz=Z;}} // on its deep side
    for(const q of M){q.pos.set(bx+srnd(-9,9),c.y+srnd(-3,3),bz+srnd(-9,9));const h=groundAt(q.pos.x,q.pos.z)+4;if(q.pos.y<h)q.pos.y=h;}bandRove(b);b.sat=0;b.qs=S;}
  return 'a pack of '+M.length+(what==='look'?', fed':what?', hungry':'')+(S?', at the school ahead of you':', '+Math.round(M[0].pos.distanceTo(P.pos))+' m ahead')+' — '+recAt(recPose());};
// skip(days) from the console (v11.76): the world clock moved on by that many game days, in play — for looking at what a clock brings (a moult, a hatch, a
// brood's losses) without waiting for it; the ledger's model catches up over its next ticks (ecology.js ECO_MAX_STEP), the broods lazily (line.js
// broodCatchUp). A dev tool beside tp: nothing saves it, nothing reads it
// the next milky sea and the next dark dusk (v11.161), as the skip() that reaches them from now
function milkyNext(){const s=V3(),m=V3(),to=((-(clockH+SOLAR_H0))%DAY_H+DAY_H)%DAY_H/DAY_H;for(let d=to;d<400;d++){const h=clockH+d*DAY_H;skyDir(sunHA(h),s,sunDec(h));skyDir(moonHA(h),m);const k=smooth(MILKY.on[0],MILKY.on[1],milkyPulse(h))*(1-MILKY.moon*smooth(-0.05,0.25,m.y)*Math.pow(0.5*(1-s.dot(m)),1.8));
  if(k>0.5)return {d:d,k:k};}return null;}
window.milky=function(){const n=milkyNext();return n?'skip('+n.d.toFixed(2)+') — a milky sea at midnight over the rich gold (the fed flanks), strength '+n.k.toFixed(2):'none in 400 days';}; // v11.374: by the midnights, the moon counted
window.dusk=function(){return 'the dusk displays are struck (v11.162.1)';}; // their finder, kept for the rethink:
function duskNext(){const s=V3(),m=V3();for(let k=1;k<4000;k++){const h=clockH+k*0.1;skyDir(sunHA(h),s,sunDec(h));skyDir(moonHA(h),m);const il=0.5*(1-s.dot(m)),ml=smooth(-0.05,0.25,m.y)*Math.pow(il,1.8);if(dspGate(s.y,ml)>0.9)return 'skip('+(k*0.1/DAY_H).toFixed(3)+') — a dark dusk; the displays are over shallow sheltered floor (the lagoon, the reef flats)';}return 'none soon';};
window.skip=function(days){if(mode!=='play'||!player.clade)return 'start a game first';eyeSnap=true;hazeSnap=true;t+=(+days||0)*DAY_S;clockH=t*CLOCK_RATE;TIDE=tideAt(clockH);return 'day '+(clockH/DAY_H).toFixed(2);};
// falls() from the console (v11.99, DEEP §4): the nearest carcass falls — kind, how far, what stage, and the tp() to go and look. A dev tool beside tp() and skip()
window.falls=function(n){const t=nowD(),p=player.pos;return FALLS.map(F=>{const s=fallState(F,t);return {kind:F.kind,m:Math.round(Math.hypot(F.x-p.x,F.z-p.z)),depth:Math.round(-F.y),stage:s.flesh>0?'flesh '+(100*s.flesh/F.m0).toFixed(0)+'%':s.mat>0.3?'bones, mats':s.rich>0.3?'bones, enriched':'bones',tp:'tp('+Math.round(F.x)+','+Math.round(F.z)+',8)'};}).sort((a,b)=>a.m-b.m).slice(0,n||8);};
window.palls=function(n){const p=player.pos;return creatures.filter(c=>c.kind==='pall'&&c.alive&&!c.gone).map(c=>({m:Math.round(c.pos.distanceTo(p)),depth:Math.round(-c.pos.y),lure:+c.lumL.toFixed(2),dark:c.lumD>0?Math.round(c.lumD)+' s':'',tp:'tp('+Math.round(c.pos.x)+','+Math.round(c.pos.z)+','+Math.round(c.pos.y+10)+')'})).sort((a,b)=>a.m-b.m).slice(0,n||8);}; // v11.163: the loaded palls, nearest first — their depth, the lure's level (fx.js PHO), dark after a cloud, and a tp() to 10 m over each
requestAnimationFrame(loop);
