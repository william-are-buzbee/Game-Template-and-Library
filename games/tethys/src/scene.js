// scene.js — app state, quality tier, renderer, camera, lights, shared materials
if(typeof THREE==='undefined'){document.getElementById('title').textContent='three.js did not load';throw new Error('three.js missing');}
// v11.218 (the three.js upgrade's work, analysis_project.md §6): r187, the upgrade's target. What differs between it and r128 and is mended both ways
// keys on this; only these two are tested (test/benchpage.js THREE=187), so a version between is neither. grep `three.js-ready` for the rest.
const T187=+THREE.REVISION>=187;
// r128's look on r187 (v11.218): no colour management — r128 took every colour as given and wrote the result as it came (r187 converts sRGB in and
// out); and the lights' units — r128's three multiplied every light's colour by π (WebGLLights, its legacy mode) where r187 does not, so a light set
// here is set ×LI and read back ÷LI (atmosphere.js, the snow; haloSet); point lights fall off by r128's formula (below, lightLegacy). Exact, not by eye.
if(T187)/** @type {any} */(THREE).ColorManagement.enabled=false;
const LI=T187?Math.PI:1;
// oneP (v11.218): a transparent double-sided material drawn in one pass, as r128 drew every one — r187 draws its back faces, then its front, unless told
// (forceSinglePass). The surface from below came out as the sky through it, its fog and refraction lost (test/benchpage.js THREE=187). r187 declares the key.
function oneP(m){if(T187)/** @type {any} */(m).forceSinglePass=true;return m;}

let mode='menu',t=0;
const canvas=/** @type {HTMLCanvasElement} */(document.getElementById('c'));
const hurtEl=document.getElementById('hurt'),fadeEl=document.getElementById('fade'),holdEl=document.getElementById('holdline'),holdBar=/** @type {HTMLElement|null} */(holdEl&&holdEl.firstElementChild),biomeEl=document.getElementById('biome'),hintEl=document.getElementById('hint'),menuEl=document.getElementById('menu'),statsEl=document.getElementById('stats'),compassEl=document.getElementById('compass'),cstripEl=document.getElementById('cstrip');
const isTouch=('ontouchstart' in window)||navigator.maxTouchPoints>0;

// The URL's flags, any order, separated by & or , : the tier (#low, #high), #zoo, #lab or #lab=<spec>. v11.31.4: they were read
// as the whole hash, so a forced tier and the lab were exclusive — and the lab, which writes its spec into the hash, threw away a
// #low the person had asked for. HASH_TIER is what the lab puts back (lab.js labHash).
const HASH_FLAGS=(location.hash||'').replace('#','').split(/[&,]/),HASH_TIER=HASH_FLAGS.indexOf('low')>=0?'low':HASH_FLAGS.indexOf('high')>=0?'high':'';
// Quality tier: numbers only, never code paths. Override with #low or #high in the URL; else this browser's verdict (v11.199, TIER_SAVED below: the
// tier its GPU chose); else low on a small touch screen, high anywhere else. why: 'hash', 'machine', 'touch' or 'default'.
const TIER_LS='tethys.tier';
// TIER_FORM (v11.340): a verdict counts only if saved in this form. To v11.337 the buffer kept the boot's pixel ratio through a browser zoom, so a
// page zoomed out timed a GPU drawing up to 2.4 times the screen's pixels: the person's card read over 20 ms on high and was put low (15 Dec 2026),
// and on low it read 7, never under the 6 that raises it. Every verdict saved before is that evidence; dropped, the next start judges again.
const TIER_FORM=2;
const TIER_SAVED=(function(){try{const o=JSON.parse((window.localStorage&&window.localStorage.getItem(TIER_LS))||'null');return o&&o.form===TIER_FORM&&(o.tier==='low'||o.tier==='high')?o:null;}catch(e){return null;}})();
const Q=(function(){
  const small=Math.min(screen.width||9999,screen.height||9999)<900;
  const tier=HASH_TIER||(TIER_SAVED?TIER_SAVED.tier:(isTouch&&small)?'low':'high'),why=HASH_TIER?'hash':TIER_SAVED?'machine':(isTouch&&small)?'touch':'default';
  return tier==='low'
    ?{tier:tier,why:why,pr:1.0,far:1000,flora:0.45,creatures:0.6,lights:2,phong:false,aa:false,budgetMs:8,farMs:2,farQ:6,surf:96,lodNear:0.7,target:14,casters:6,shafts:2,cau:3,hrtf:0,vol:1,snow:1000,hz:200,cldSh:0,march:28,sparks:384,cloudRes:0.35,cloudPx:0.35e6,reed:[160,40],lod:45}
    :{tier:tier,why:why,pr:1.5,far:1600,flora:1.0,creatures:1.0,lights:4,phong:true,aa:true,budgetMs:6,farMs:3,farQ:12,surf:192,lodNear:1.0,target:7.5,casters:16,shafts:4,cau:5,hrtf:1,vol:1,snow:1800,hz:100,cldSh:1,march:80,sparks:1024,cloudRes:0.5,cloudPx:0.8e6,reed:[300,50],lod:0};
  // snow (v11.24): the marine snow's points (atmosphere.js); the deep is sparse, so many of them are dormant at a time
  // sparks (v11.160): the bioluminescence's pool (fx.js SPK): the most flashes alive at once — a bloom round a sprinting body and a hunter keeps a few hundred
  // reed (v11.239): the reed's draw distance [far, fade], metres (MATRD) — the person, 25 Nov 2026: 160 on the low tier, 300 on the high "for now" (option 2's 250 left a shore's far clumps half-faded)
  // lod (v11.241): past this many metres a plant's tile draws its light copy (grow.js PLOD, chunks.js poolCull); 0 none. The low tier's: the person, 25 Nov 2026
  // cloudPx (v11.341): the most pixels the cloud volume's pass marches, however large the window. The cloud is soft and upsampled, and a frame's own pixels
  // grew it: at the person's largest window (3240×1822, their worst case on purpose) cloudRes 0.5 marched 1.48M, the clouds and the sky 16 ms of 25 in the
  // cloud's base (report #338). Their usual window (2087×1463: 0.76M) is under it, so unchanged
  // cloudRes (v11.188): the cloud volume's pass, a fraction of the drawing buffer on a side (atmosphere.js CLDP; 1 marches in the dome as to v11.187)
  // march (v11.89; v11.90: the name — `vol` was the master volume's key above, and the clouds' 80 steps played the game at 80× gain, the person's "hilariously bass boosted"): the most steps of the cloud volume's march per sky pixel (atmosphere.js cloudVol); the low tier's 28 unmeasured there
  // cldSh (v11.87): the clouds' shadows on the sea and the land in air — one 3D billow noise per fragment (clouds.js cloudSh); off on the low tier until measured there
  // hrtf, vol (v11.14, the sound): HRTF panning on the placed voices (front/back and up/down; the audio thread's one real cost) or equal-power; the master volume
  // casters (v11.23): the creatures that cast into the shadow map each frame (the nearest by size; the player always); shafts, cau (v11.13, the light pass): the
  // light-shaft grid's side (4 = sixteen shafts round the camera); the caustic's ripple trains (CAU_RINGS; 5 the sea, 3 its long rings — v11.37)
  // target (v11.12): the frame the streaming must fit in, ms — the cell generator gets what the rest of the frame leaves of it, at most
  // budgetMs (main.js). 7.5 is a 120 Hz frame with a little to spare; 14 a 60 Hz phone's. Before, 6 ms of generation on a 4 ms frame
  // made 10 ms frames all through a cell's load: fine at 60 Hz, a hitch at 120.
})();

// The world's own target (v11.326; the person, 13 Dec 2026, on the clouds' rewrite: "Go for your stages and order"). The clouds are to be marched to
// whatever the world drew at each pixel (stage 2), so the world's depth has to outlive its pass: a canvas's depth cannot be read. On WebGL2 the canvas
// is asked for without its own antialiasing and the world is drawn into WD's buffers instead — multisampled as the canvas was (Q.aa: WD.samples), then
// resolved, colour and depth in one blit, into two textures, and the colour blitted to the canvas. #nodepth in the address keeps the old way (the
// canvas antialiased, nothing kept), for comparing the two on one machine; WebGL1, or a context or buffer refused, is the old way too.
const WD_CTX=(function(){if(HASH_FLAGS.indexOf('nodepth')>=0||typeof canvas.getContext!=='function')return null;
  try{const g=canvas.getContext('webgl2',{alpha:false,depth:true,stencil:false,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'default'});return typeof WebGL2RenderingContext!=='undefined'&&g instanceof WebGL2RenderingContext?g:null;}catch(e){return null;}})(); // a WebGL2 context or none (the tests' stub canvas answers anything)
const renderer=new THREE.WebGLRenderer(WD_CTX?{canvas:canvas,context:/** @type {any} */(WD_CTX)}:{canvas:canvas,antialias:Q.aa});
if(T187)/** @type {any} */(renderer).outputColorSpace=/** @type {any} */(THREE).LinearSRGBColorSpace; // v11.218: written as computed, as r128 wrote it
const GL2=!!(renderer.capabilities&&renderer.capabilities.isWebGL2); // WebGL2 (v11.187): the caustic's tiles as one array (CAU_ARR) and the flora's variants pulled (VPULL_GLSL); WebGL1 (and the tests' stub) as before
const ARR_GL=GL2; // the maps of when a wave arrives (arrive.js): one texture more in every program that knows the sea's height, and WebGL1's have none to spare
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,Q.pr));
// WD (v11.326): the world's buffers. fb is what the world is drawn into (three binds it through WD.rt, a target whose framebuffer is this one): with
// samples, renderbuffers resolved into rfb by wdEnd; without (the low tier: no antialiasing), renderbuffers too since v11.327 (the clouds read the depth
// while they draw over the world, and a texture read while its framebuffer is bound is a feedback loop), copied into rfb the same way. wdDepth: the
// depth alone resolved mid-frame (atmosphere.js cloudOver), so wdEnd resolves only the colour (dDone). WD.split: the horizon pass's share of the depth
// range when the clouds are laid by it (horizon.js renderFrame). color and depth wrap the two
// textures for the shaders (three binds a texture's __webglTexture when it has nothing to upload). The canvas then takes the colour by a blit. Raw GL
// throughout: r128 resolves a multisampled target after every render into it (the horizon pass and the world would be two resolves) and keeps no depth
// in a canvas; framebuffer binds go round three's cache and are put back as three left them.
const WD={on:!!WD_CTX,samples:0,w:0,h:0,fb:/** @type {any} */(null),rfb:/** @type {any} */(null),cb:/** @type {any} */(null),db:/** @type {any} */(null),ct:/** @type {any} */(null),dt:/** @type {any} */(null),
  rf:/** @type {any} */(null),rft:/** @type {any} */(null),rw:0,rh:0,dDone:false,split:0.5,rt:/** @type {any} */(null),color:/** @type {any} */(null),depth:/** @type {any} */(null),refr:/** @type {any} */(null),v:new THREE.Vector2(),why:'',frames:0}; // color, depth, refr: three textures, made with the target (none without it: the tests' stub has no Texture)
if(WD.on){const gl=/** @type {WebGL2RenderingContext} */(WD_CTX);WD.samples=Q.aa?Math.min(4,gl.getParameter(gl.MAX_SAMPLES)||0):0;
  WD.rt=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false,generateMipmaps:false});
  for(const k of ['color','depth','refr']){WD[k]=new THREE.Texture();WD[k].generateMipmaps=false;}}
function wdTex(gl,w,h,ifmt,filt){const t=gl.createTexture(),st=/** @type {any} */(renderer.state);st.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filt);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texStorage2D(gl.TEXTURE_2D,1,ifmt,w,h);st.bindTexture(gl.TEXTURE_2D,null);return t;}
function wdWrap(t,glt){/** @type {any} */(renderer.properties.get(t)).__webglTexture=glt;}
function wdFree(gl){for(const k of ['fb','rfb'])if(WD[k]){gl.deleteFramebuffer(WD[k]);WD[k]=null;}for(const k of ['cb','db'])if(WD[k]){gl.deleteRenderbuffer(WD[k]);WD[k]=null;}for(const k of ['ct','dt'])if(WD[k]){gl.deleteTexture(WD[k]);WD[k]=null;}}
function wdBuild(gl,w,h){wdFree(gl);const S=WD.samples,ok=fb=>{const s=gl.checkFramebufferStatus(gl.FRAMEBUFFER);if(s!==gl.FRAMEBUFFER_COMPLETE)throw new Error('the world\'s framebuffer incomplete ('+s+')');return fb;};
  WD.ct=wdTex(gl,w,h,gl.RGBA8,gl.LINEAR);WD.dt=wdTex(gl,w,h,gl.DEPTH_COMPONENT24,gl.NEAREST);
  const tex=()=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,WD.ct,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,WD.dt,0);return ok(f);};
  const store=(f)=>S>0?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,S,f,w,h):gl.renderbufferStorage(gl.RENDERBUFFER,f,w,h); // v11.327: renderbuffers without samples too — the clouds read WD.depth while they draw over the world, and a texture read while it is the bound framebuffer's is a feedback loop
  try{WD.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,WD.fb);
    WD.cb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,WD.cb);store(gl.RGBA8);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,WD.cb);
    WD.db=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,WD.db);store(gl.DEPTH_COMPONENT24);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,WD.db);
    gl.bindRenderbuffer(gl.RENDERBUFFER,null);ok(WD.fb);WD.rfb=tex();}
  finally{gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
  WD.w=w;WD.h=h;wdWrap(WD.color,WD.ct);wdWrap(WD.depth,WD.dt);
  const R=WD.rt,P=/** @type {any} */(renderer);if(typeof P.setRenderTargetFramebuffer==='function')P.setRenderTargetFramebuffer(R,WD.fb);else /** @type {any} */(renderer.properties.get(R)).__webglFramebuffer=WD.fb;
  R.width=w;R.height=h;R.viewport.set(0,0,w,h);R.scissor.set(0,0,w,h);}
function wdOff(why){WD.on=false;WD.why=why;console.warn('the world\'s own target is off, drawing to the canvas: '+why);try{wdFree(/** @type {WebGL2RenderingContext} */(WD_CTX));}catch(e){}}
function wdBegin(){ // horizon.js renderFrame, before the frame's passes: the world's target bound, at the drawing buffer's size; false: draw to the canvas
  if(!WD.on)return false;const gl=/** @type {WebGL2RenderingContext} */(WD_CTX);renderer.getDrawingBufferSize(WD.v);const w=WD.v.x|0,h=WD.v.y|0;
  if(w<1||h<1)return false;if(w!==WD.w||h!==WD.h){try{wdBuild(gl,w,h);}catch(e){wdOff(e.message);return false;}}
  renderer.setRenderTarget(WD.rt);return true;}
function wdBlit(gl,from,to,w,h,mask){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,from);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,to);gl.blitFramebuffer(0,0,w,h,0,0,w,h,mask,gl.NEAREST);}
function wdEnd(){ // after the frame's passes: resolved (with samples) into the textures, the colour onto the canvas, three's binding back to the canvas
  const gl=/** @type {WebGL2RenderingContext} */(WD_CTX),w=WD.w,h=WD.h;renderer.setRenderTarget(null);
  wdBlit(gl,WD.fb,WD.rfb,w,h,gl.COLOR_BUFFER_BIT|(WD.dDone?0:gl.DEPTH_BUFFER_BIT));wdBlit(gl,WD.rfb,null,w,h,gl.COLOR_BUFFER_BIT);gl.bindFramebuffer(gl.FRAMEBUFFER,null);WD.dDone=false;WD.frames++;}
function wdDepth(){ // v11.327 (horizon.js renderFrame, the clouds over the world): the depth so far resolved into WD.depth mid-frame, three's binding back to fb
  const gl=/** @type {WebGL2RenderingContext} */(WD_CTX);wdBlit(gl,WD.fb,WD.rfb,WD.w,WD.h,gl.DEPTH_BUFFER_BIT);gl.bindFramebuffer(gl.FRAMEBUFFER,WD.fb);WD.dDone=true;}
function wdRefr(){ // atmosphere.js refrMark, under the water, in the world's pass: the frame so far into WD.refr (a texture of its own: the colour texture is fb's own without samples), three's binding back to fb
  const gl=/** @type {WebGL2RenderingContext} */(WD_CTX),w=WD.w,h=WD.h;
  if(WD.rw!==w||WD.rh!==h){if(WD.rf){gl.deleteFramebuffer(WD.rf);gl.deleteTexture(WD.rft);}WD.rft=wdTex(gl,w,h,gl.RGBA8,gl.LINEAR);WD.rf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,WD.rf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,WD.rft,0);WD.rw=w;WD.rh=h;wdWrap(WD.refr,WD.rft);}
  wdBlit(gl,WD.fb,WD.rf,w,h,gl.COLOR_BUFFER_BIT);gl.bindFramebuffer(gl.FRAMEBUFFER,WD.fb);}
// ---------- the resolution that holds the frame (v11.188) ----------
// The person, 20 Nov 2026, on v11.187's third call (a low tier for a weak machine): "I'm not knowledgeable about dynamic resolution, but I'm open to whatever
// you think would help run on lower end GPUs." A weak GPU is held by its pixels (test/fill.js: the terrain, the sky, the surface, the fog in every
// material — each a cost per pixel), and fewer pixels is the one lever that helps all of them at once. So the drawing buffer's scale moves to hold
// RES.target (60 fps): frames slower than it by RES.slow while the CPU's work is under RES.cpu of the frame (a frame the CPU is slow on — the streaming,
// the creatures — is never helped by fewer pixels), for RES.down seconds, step the scale down by RES.step, to RES.min. Then it checks: a step that did
// not make the frame faster within RES.check seconds is undone and none is tried for RES.hold seconds (doubling to RES.holdMax) — the frame was not the
// GPU's: a browser capped at 30 fps on a battery, a screen that slow, a vsync the step was too small to cross. RES.up seconds clean step back up, and an
// up step that drops again doubles the wait for the next (to RES.maxUp), so it settles instead of swinging. A card that makes 60 fps never moves it. The
// browser stretches the smaller buffer to the window (the text is the page's, sharp); each step reallocates the buffer once. `hold the frame` on the
// effects list (FX.autoRes); the readout's `res`. resStep is pure on its state (test/res.js drives it with simulated machines).
const RES={target:16.7,slow:1.2,cpu:0.6,min:0.5,step:0.1,down:1.0,check:1.5,gain:0.93,hold:60,holdMax:600,up:4,maxUp:64}; // target ms (60 fps); slow: a frame this many targets is a dropped one; cpu: the CPU's share under which the wait is the GPU's; min, step: the scale; down: seconds of drops before a step; check: seconds a step has to show; gain: the frame's ratio after it that counts as helped; hold, holdMax: seconds before trying again after one that did not; up: seconds clean before a step up; maxUp: the longest wait for one
let RES_PR=Math.min(window.devicePixelRatio||1,Q.pr);const RES_S={k:1,ema:RES.target,cpu:0,bad:0,good:0,upW:RES.up,lastUp:-1e9,t:0,holdT:0,holdW:RES.hold,probe:null,moves:0};
// The device's pixel ratio read again when it changes (v11.338). It was read once, at boot: a browser zoomed out after it (the page's CSS pixels
// grow, the device's ratio falls with them) kept the boot's ratio, and the buffer outgrew the screen — the person's F9 reports, at 60% zoom: drawn
// 3600×2025 on a panel of 2304×1440, 2.4 times its pixels, every full-screen pass (the clouds, the sky) paying for them. Called on a resize (a zoom
// is one) and when the ratio's media query stops matching (a window moved to another screen); keeps autoRes's scale (resK).
function resPrSync(){const pr=Math.min(window.devicePixelRatio||1,Q.pr);if(pr===RES_PR)return false;const k=renderer.getPixelRatio()/RES_PR;RES_PR=pr;renderer.setPixelRatio(pr*k);return true;}
function resStep(S,ivMs,cpuMs){ // a frame's interval and the CPU's work in it (ms) → the scale
  if(!(ivMs>0)||ivMs>250)return S.k; // a stall or a hidden tab is not a frame
  const dt=ivMs/1000;S.t+=dt;S.ema+=(ivMs-S.ema)*0.1;S.cpu+=(cpuMs-S.cpu)*0.1;
  if(S.probe){if(S.t-S.probe.t<RES.check)return S.k; // a step down: did it make the frame faster?
    if(!(S.ema<S.probe.ema*RES.gain||S.ema<RES.target*RES.slow)){S.k=S.probe.k;S.holdT=S.t+S.holdW;S.holdW=Math.min(RES.holdMax,S.holdW*2);S.moves++;}S.probe=null;S.bad=0;S.good=0;return S.k;}
  const gpu=S.ema>RES.target*RES.slow&&S.cpu<S.ema*RES.cpu,clean=S.ema<RES.target*1.08;
  if(gpu){S.bad+=dt;S.good=0;}else if(clean){S.good+=dt;S.bad=0;}else{S.bad=Math.max(0,S.bad-dt);S.good=0;}
  if(S.bad>=RES.down&&S.k>RES.min+1e-6&&S.t>=S.holdT){S.probe={k:S.k,ema:S.ema,t:S.t};S.k=Math.max(RES.min,Math.round((S.k-RES.step)*100)/100);S.bad=0;S.good=0;S.moves++;if(S.t-S.lastUp<S.upW+RES.down+RES.check*2)S.upW=Math.min(RES.maxUp,S.upW*2);}
  else if(S.good>=S.upW&&S.k<1-1e-6){S.k=Math.min(1,Math.round((S.k+RES.step)*100)/100);S.good=0;S.lastUp=S.t;S.moves++;}
  return S.k;}
// ---------- the tier that follows the machine (v11.199) ----------
// The person, 21 Nov 2026 (analysis_project.md §4, "Yeah let's just go for option 2"): the tier was 'high' on any desktop, and the work tower's Intel
// UHD 730 drew it at 82 ms a frame (#137) where #low made 33 (#138) — its GPU fell with the triangles, which no resolution helps. A tier cannot change
// in a session (the context's antialias, the materials' lighting, the pools and the flora's density are made at load), so each browser keeps a
// verdict (localStorage TIER_LS: the tier, the GPU's median that chose it, when) and the next start is that tier (Q above). The evidence is the GPU's
// own time a frame (rec.js's timer; its junk dropped, v11.198) or, where the browser has no timer, a frame's interval while the CPU's work is under
// TIER_K.cpu of it. Two verdicts: on the menu before any play, TIER_K.menuS seconds of the high tier over TIER_K.now ms (the work tower's 82: the
// whole world far too heavy) reloads into the low tier at once, once (TIER_K.again); in play, the median of the first TIER_K.playS seconds over
// TIER_K.down on high is the low tier from the next start, and under TIER_K.up on a low the machine chose (timer only: a frame on a 60 Hz screen
// says nothing of the headroom) the high from the next start — each said in a hint. #low or #high in the URL: no verdict. tierStep is pure on its
// state (test/tier.js drives it with simulated machines).
const TIER_K={now:40,down:20,up:6,nowIv:60,downIv:36,cpu:0.4,menuS:3,playS:60,settle:1.5,again:600,binMs:0.5,bins:400}; // ms on the GPU (now, down, up) or a frame's interval without the timer (nowIv, downIv); cpu: the CPU's share of a frame under which its interval is the GPU's; menuS, playS: seconds of samples; settle: seconds after the boot before the menu's count; again: seconds within which no second reload; the median's histogram (binMs a bin, bins of them)
function tierNew(tier,why,timer){return {tier:tier,why:why,timer:!!timer,H:new Uint32Array(TIER_K.bins),n:0,s:0,M:new Uint32Array(TIER_K.bins),mn:0,ms:0,played:false,v:'',med:0};}
function tierMed(H,n){let c=0;for(let i=0;i<H.length;i++){c+=H[i];if(c*2>=n)return (i+0.5)*TIER_K.binMs;}return H.length*TIER_K.binMs;}
function tierStep(S,ms,dt,pl){ // a frame's sample (the GPU's ms, or the frame's interval with no timer), its seconds, and whether it is play → '', 'now' (low, reload), 'low' or 'high' (from the next start); one verdict a session
  if(S.v||S.why==='hash'||!(ms>=0)||!(dt>0))return '';const b=Math.min(TIER_K.bins-1,Math.floor(ms/TIER_K.binMs));
  if(!pl){if(S.played||S.tier!=='high')return '';S.M[b]++;S.mn++;S.ms+=dt;
    if(S.ms>=TIER_K.menuS){const m=tierMed(S.M,S.mn);if(m>(S.timer?TIER_K.now:TIER_K.nowIv)){S.med=m;S.v='now';return 'now';}}return '';}
  S.played=true;S.H[b]++;S.n++;S.s+=dt;if(S.s<TIER_K.playS)return '';
  const m=tierMed(S.H,S.n);S.med=m;
  if(S.tier==='high'&&m>(S.timer?TIER_K.down:TIER_K.downIv)){S.v='low';return 'low';}
  if(S.tier==='low'&&S.why==='machine'&&S.timer&&m<TIER_K.up){S.v='high';return 'high';}
  S.v='keep';return '';}
const TIER_S=tierNew(Q.tier,Q.why,false);let tierBoot=-1,tierGpuN=0;
function tierOff(){const d=REC.dev,g=String((d&&d.gpu)||'');return !!(navigator&&navigator.webdriver)||/swiftshader|llvmpipe|software/i.test(g);} // no verdict under automation (CI's boot, the site's cards, npm run look) or on a software renderer: neither is a machine anyone plays on
function tierFrame(iv,work){ // main.js, every frame: a sample to tierStep, and what its verdict does
  if(TIER_S.v||TIER_S.why==='hash')return;const now=performance.now();if(!BOOT.done){return;}if(tierBoot<0){tierBoot=now;if(tierOff()){TIER_S.v='off';return;}tierSaid();return;}
  const pl=mode==='play'?1:mode==='menu'?0:-1;if(pl<0||(pl===0&&now-tierBoot<TIER_K.settle*1000))return;
  TIER_S.timer=RG.on;let ms=-1;
  if(RG.on){if(RG.goodN===tierGpuN)return;tierGpuN=RG.goodN;if(RG.lastPl!==pl)return;ms=RG.last;} // the GPU's latest whole frame (rec.js recGpuFlush)
  else{if(!(iv>0)||iv>250||work>iv*TIER_K.cpu)return;ms=iv;} // no timer: a frame the CPU did not make slow
  const v=tierStep(TIER_S,ms,iv/1000,pl===1);if(!v)return;
  const m=+TIER_S.med.toFixed(1),re=v==='now'&&!(TIER_SAVED&&TIER_SAVED.re&&Date.now()-TIER_SAVED.at<TIER_K.again*1000);
  try{window.localStorage.setItem(TIER_LS,JSON.stringify({tier:v==='high'?'high':'low',ms:m,from:Q.tier,timer:TIER_S.timer,at:Date.now(),v:String((window.TETHYS_BUILD&&window.TETHYS_BUILD.v)||''),form:TIER_FORM,re:re?1:0,fresh:1}));}catch(e){return;}
  if(re){location.reload();return;}
  if(v==='low'||v==='high'){const msg=v==='low'?'this machine\'s GPU: '+m+' ms a frame — the lighter world from the next start (#high keeps this one)':'this machine\'s GPU: '+m+' ms a frame here — the full world from the next start (#low keeps this one)';
    hintEl.textContent=msg;hintEl.style.opacity='1';setTimeout(()=>{if(hintEl.textContent===msg)hintEl.style.opacity='0';},8000);}}
window.tier=function(a){ // the console (v11.199): tier() says this start's tier and why, and the verdict; tier('forget') clears the verdict (the next start judges again)
  if(a==='forget'){try{window.localStorage.removeItem(TIER_LS);}catch(e){}return 'the verdict forgotten: the next start judges again';}
  const v=TIER_SAVED;return 'tier '+Q.tier+' ('+Q.why+')'+(v?'; the verdict: '+v.tier+' (GPU '+v.ms+' ms a frame on '+v.from+(v.timer?'':', no timer')+', '+new Date(v.at).toISOString().slice(0,10)+')':'; no verdict yet')+(TIER_S.v&&TIER_S.v!=='keep'&&TIER_S.v!=='off'?'; this session: '+TIER_S.v:'');};
function tierSaid(){if(!TIER_SAVED||!TIER_SAVED.fresh||Q.why!=='machine')return; // the start after a verdict says it once, on the menu
  menuNote(Q.tier==='low'?'the lighter world for this machine (its GPU '+TIER_SAVED.ms+' ms a frame on the full one) — #high in the address for the full one':'the full world for this machine (its GPU '+TIER_SAVED.ms+' ms a frame on the lighter one)');
  try{window.localStorage.setItem(TIER_LS,JSON.stringify(Object.assign({},TIER_SAVED,{fresh:0})));}catch(e){}}
renderer.setSize(innerWidth,innerHeight);
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x1a7591,SEA_FOG.dens);
scene.background=scene.fog.color;
const FAR=Q.far;
// The camera's numbers (v11.48, the person's ask after the Subnautica-VR scale question): fov is the vertical field in degrees in third person,
// fovFP in first person, arm is added to the clade's cam distance in third person (m). Tunable live from the readout (main.js CAM_TUNE:
// arrows and pgup-pgdn) so the big animals can be looked at at 62, 55 and 50 with the body in frame; bake a chosen number in here.
// 62 vertical is ~94° horizontal at 16:9 — Subnautica's default, the one that made a 55 m reaper feel like a shark your size on a flat screen.
const CAM_K={fov:62,fovFP:62,arm:0};const CAM_DEF=Object.assign({},CAM_K);
const camera=new THREE.PerspectiveCamera(CAM_K.fov,innerWidth/innerHeight,0.2,FAR);

// ---------- fog: by distance, two populations of light, the water's colour where the light comes from ----------
// three's fog reads view-space depth (-z), not distance, so the same object is less fogged at the edge of the screen than
// dead ahead: a landmark 350 units out vanished when you looked at it and showed in the corner of your eye. Every fog
// chunk is replaced here, before any material compiles. (1) Radial distance. (2) Two populations: the near haze as before
// (exp2, fogDensity) and a slow extinction (uFogP.x) that keeps a share (1-uFogP.y) of the contrast out to the far plane,
// so big distant things stay as ghosts instead of ending at 250 units. uFogP is per material: big things (terrain, structures,
// landmarks, glow, the surface, the dome, big creatures) read FOG_P, small things (flora, small creatures, impostors) read
// FOG_PS with a smaller ghost — see addTint. (3) Under water the veil's colour is the water's from a world-space map (WATER
// by the floor's conditions, far.js; the plankton's tint from the bloom map beside it, v11.81), sampled at the camera and at a point at most uFogW.w units along the
// ray (the light scattered into the eye comes from the water near it: the void beyond the rim never paints the horizon),
// darkened by the daylight at that point (dark looking down into the deep, light looking up), brightened toward the sun
// (uFogS), scaled by uFogW.y. The black dome at the far plane (atmosphere.js) is fogged by the same code, so the "sky" under
// water is this veil in every direction. Above water fogColor (the air haze) is used. (4, v11.13) The chemocline PLANET asks for:
// a thin milky plate at -450 (the ray's length inside [-452,-448] in closed form from the camera's and the fragment's heights, an
// extinction of 0.25 a metre toward a pale grey) and browner water below it (the veil warmed by the bounded point's depth).
// uFogP: far, share, placeMix, under-water flag. uFogW: the tide, brightness, dlAt, reach. uFogS: sun direction, sun glow.
// uFogW.x was the water map's scale until v11.32; that is 1/(2*HALF) and HALF is a constant, so it is written into the shader
// strings as WM_SCALE and the slot carries TIDE instead — the daylight curve needs it (world.js daylightAt) and there was no
// spare component in any of the four vectors. main.js writes it with the other clock uniforms.
// uFogC / uFogR: the camera's world position and rotation (updateFogCamera, called from the frame loop).
// The extra uniforms are shared by every material through ShaderLib: three clones a library's uniforms per material,
// but assigns typed arrays by reference and calls clone() on textures, and the map returns itself from clone().
// The camera is passed by hand (v8.5) because three's own `cameraPosition` uniform is only uploaded for Phong, Standard
// and Shader materials (WebGLRenderer.setProgram, r128): on Lambert, Basic and Points it stays at the GLSL default (0,0,0).
// The world-space veil (v8.2–v8.4) read `cameraPosition` and so was right on the Phong terrain alone; every Lambert/Basic
// thing — creatures, flora, rocks, structures, impostors, the dome — was fogged as if the camera stood at the world
// origin: the home shelf's bright water at full daylight, wherever the player was. That is the "ground resists the fog"
// of v8.2 and v8.4 exactly: the ground was the one thing fogged to the water it stood in.
const SUN_POS=[30,100,10],SUN_LEN=Math.hypot(SUN_POS[0],SUN_POS[1],SUN_POS[2]); // the boot direction only: since v11 the sun (or the moon, at night) is placed by the clock every frame (atmosphere.js updateSky)
const FOG_P=new Float32Array([SEA_FOG.far,SEA_FOG.share,SEA_FOG.placeMix,1]),FOG_PS=new Float32Array([SEA_FOG.far,SEA_FOG.shareS,SEA_FOG.placeMix,1]);
const FOG_PSURF=new Float32Array([SEA_FOG.far,SEA_FOG.share,SEA_FOG.placeMix,0]); // the surface mesh's own set (v11.42): w 0 — its fragments are the boundary, so its ray is in the camera's medium whole (the plane test would put a far crest's fragment on the wrong side and fog the underside as air — v8.3's pale horizon again)
const FOG_A=new Float32Array([AIR.ray[0],AIR.ray[1],AIR.ray[2],SEA_FOG.dens]),FOG_AC=new Float32Array([AIR.fog[0],AIR.fog[1],AIR.fog[2],0]); // v11.42, the two-segment fog: (v11.185) the clear air's Rayleigh extinction by channel at the water (world.js AIR.ray; to v11.184 the radial fog's far, share and density) and the sea's density; the air's colour (the sky's horizon by the hour) and, in w, the water level at the camera now (atmosphere.js applyFog / updateAtmosphere)
const SCAT_D=3.0; // v11.320: the metres of water over which SCAT's scramble takes hold — a slope's tilt moves the image under it by about the water's depth times the tilt, so a floor a hand under the surface keeps its sand at any angle; v11.322: the veil's colour too eases back to the whole ray's by this depth — deeper, the floor's colour is the one the far sea and the water under no floor take (seaUnder, horizon.js), or the edge of the drawn floor showed as a ring and wedges from 500 m (the person, 12 Dec 2026)
const SCAT=[0.06,0.30]; // v11.42.1: the chop scrambles what is seen through the surface from above at grazing angles — a wind sea's slopes (rms ~0.1 rad at 7 m/s) break a transmitted image up within a few slope-widths of the horizon, and what is left is the water's own colour under the reflected sky. The water segment's transmittance from above goes to zero as the ray's elevation (−rd.y) falls from SCAT[1] to SCAT[0], both × the chop (uFogChop, 0.25 in a calm): 17°–3° in the trades, 4°–1° in a calm. The person's video (14 Sep): creatures under water seen from just above it at hundreds of metres against the pale reflection, gone the moment the camera went under
const UPWELL=[0.50,0.43,0.60]; // v11.42: the water seen from above along a downward ray is the upwelling light, darker and bluer than the horizontal veil; v11.82.1: × the plankton's tint at the crossing point (the person: green water from above looked the blue of all other water — this violet-grey multiplier undid the veil's green; the upwelling light in a bloom is the bloom's colour); this is the old TINT_COL (0.05,0.20,0.34) over WCOL[0] — straight down the deep is the colour it was, at grazing it is the veil
const FOG_W=new Float32Array([0,SEA_FOG.bright,SEA_FOG.dlAt,SEA_FOG.reach]),FOG_S=new Float32Array([SUN_POS[0]/SUN_LEN,SUN_POS[1]/SUN_LEN,SUN_POS[2]/SUN_LEN,SEA_FOG.sun]);
// the water/floor map's scale, a constant of the world's size, written into every shader that samples them (it was uFogW.x);
// and the two depth curves of world.js as GLSL, generated from the same constants the JS reads so the two cannot drift again
// v11.104 (GLOBE §10, the windows): the maps cover a window of 2·WM_HALF, not the world — 120 cells either side, the v11.65 square's size — whose
// centre WM_O (a shared uniform, uWmO: a typed array, which three passes by reference) far.js wmRecentre moves as the player travels; every
// shader reads a map at (p - uWmO)*WM_SCALE + 0.5. While the world is that square the window is the world and never moves (WM_O 0, the old reads)
const WM_HALF=CELL*120,WM_SCALE=(1/(2*WM_HALF)).toFixed(9),WM_O=new Float32Array(2);
const SPEC_DOWN=y=>'vec3(exp(-uSpec.xy*('+(SPECTRAL.slant*SPECTRAL.down).toFixed(3)+'*max(uFogW.x-('+y+')-uSpec.z,0.0))),1.0)'; // v11.164 (world.js SPECTRAL): the sun's light at a point under the water, by channel — what the metres of water over it (along the light's mean slant) left of the red and the green (the blue is the veil's own curve: 1); 1 in air and with the effect off (uSpec.xy 0). v11.164.1: less the metres the eye has adapted to (uSpec.z, the camera's depth × SPECTRAL.adapt): what is at your depth keeps its colour, what is below you loses it
const DK_GLSL=y=>'mix(1.0,exp(-max(uFogW.x-('+y+')-uDeep.x,0.0)*uDeep.y),uDeep.z)'; // v11.170 (world.js DEEP): the deep's own fade below d0
const DL_GLSL=y=>'mix(clamp(1.0+min(0.0,('+y+')-uFogW.x)/'+DL_REF.toFixed(1)+','+DL_MIN.toFixed(2)+',1.0)*'+DK_GLSL(y)+',max(exp(-max(uFogW.x-('+y+'),0.0)*'+(1/DLIGHT.L).toFixed(5)+'),'+DL_MIN.toFixed(2)+'*(1.0-uDeep.z)),uDeep.w)'; // v11.173 (world.js DLIGHT): uDeep.w, the one exponential
const DIR_GLSL='float dirK(vec3 rd){return 1.0+uDeep.w*rd.y*('+((DLIGHT.up-DLIGHT.dn)/2).toFixed(3)+'+'+((DLIGHT.up+DLIGHT.dn)/2-1).toFixed(3)+'*rd.y);}\n'; // v11.173: the veil's shape by direction (world.js DLIGHT), the camera in the water: `up` straight up, `dn` straight down, 1 level. v11.177: the parabola through the three (to v11.176 two lines meeting at the level, mix(1, up or dn, |rd.y|) — a corner in the veil's slope at the horizon, a line on it)
const SMX_GLSL='float smx(float a,float b,float k){float d=a-b;float m=max(k-abs(d),0.0)/k;return max(a,b)+m*m*k*0.25;}\nfloat smn(float a,float b,float k){return -smx(-a,-b,k);}\n'; // v11.177: util.js smax in GLSL, and its min — the veil's corners rounded (world.js VEIL_K)
// The veil closes completely between FOG_CUT0 and FOG_CUT1 (v11.27): the slow population never reached zero (1.1% at the far plane), so the black
// dome and a terrain fragment at the same distance differed by a percent or two of the terrain's lit colour — enough, on a dark gradient,
// for the far mesh's outline against the dome to read as a horizon. Past FOG_CUT1 every fragment is the veil at that direction exactly,
// so nothing has an edge against the dome or the far plane. 2.7% contrast at the cut's start, 0 at its end; the same term in fogExtinctOnly and the shafts.
const FOG_CUT0=FAR*0.62,FOG_CUT1=FAR*0.9,FOG_CUT_GLSL='*(1.0-smoothstep('+FOG_CUT0.toFixed(1)+','+FOG_CUT1.toFixed(1)+',d))';
const EYE_FULL=Math.min(NIGHT_EYE.max,Math.pow(NIGHT_EYE.ref/STARL,NIGHT_EYE.k)); // the gain at a moonless night: the colour fully drained there (v11.162)
const TONE_GLSL='vec3 toneC(vec3 c,float k){float m=max(max(c.r,c.g),c.b);if(k<0.5||m<='+TONE.T.toFixed(3)+')return c;return c*(('+TONE.T.toFixed(3)+'+'+(1-TONE.T).toFixed(3)+'*(1.0-exp(-(m-'+TONE.T.toFixed(3)+')/'+(1-TONE.T).toFixed(3)+')))/m);}\n'; // v11.175 (world.js TONE): the soft highlights, k = uSkD.w (`soft highlights`)
const EYE_GLSL=TONE_GLSL+'vec3 eyeC(vec3 c,float e){float s='+NIGHT_EYE.desat.toFixed(2)+'*clamp((e-1.0)/'+(EYE_FULL-1).toFixed(3)+',0.0,1.0);float l=dot(c,vec3(0.25,0.62,0.13));return mix(c,vec3(l)*vec3(0.86,0.97,1.12),s)*e;}\n'; // the eye (v11.162, world.js NIGHT_EYE): the gain, and the colour drained toward a rod's blue-grey as it opens
// The vignette (v11.177): the screen's corners darkened by 0.5·s², s from half the way out to the corner (the CSS gradient's ellipse, farthest-corner) — in
// `dithering()`, so before the per-pixel noise, in every material and in the sky's and the horizon's shaders. To v11.176 a CSS layer over the canvas, a line
// from 58%: an 8-bit overlay can only take whole levels off a dark picture and is not dithered, so in the dark it drew two or three hard rings round the middle
// of the screen (seen headless: a 1.2-level step at its edge at 610 m), and its corner at 58% was an ellipse in every view (the person, 18 Nov 2026: rings round
// you). Transparent and additive materials are vignetted by their own colour, which is the same as darkening what they cover; the few shaders of our own with no
// dithering (the shafts, the rain, the sparks, the pall's faces) are not, and stand a shade brighter at the screen's edge. VIG: 1/the drawing buffer's width and
// height (vigSize, on boot and on resize), the strength (0 or VIG_A; the effects list's `vignette`). The colour is clipped at 1 first, as the screen had it under
// the layer: unclipped, an over-bright sky came out of the corners blue with its clouds where the layer had greyed a white.
const VIG_A=0.5,VIG=new Float32Array([0,0,VIG_A,0]);
function vigSize(){const c=renderer.domElement;VIG[0]=1/Math.max((c&&c.width)||1,1);VIG[1]=1/Math.max((c&&c.height)||1,1);}vigSize();
const DITHER_PARS='uniform vec4 uVig;vec3 dithering(vec3 color){vec2 vq=(gl_FragCoord.xy*uVig.xy-0.5)*1.41421;float vs=clamp(length(vq)*2.0-1.0,0.0,1.0);color=min(color,vec3(1.0))*(1.0-uVig.z*vs*vs);float grid_position=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 dither_shift_RGB=vec3(0.25/255.0,-0.25/255.0,0.25/255.0);dither_shift_RGB=mix(2.0*dither_shift_RGB,-2.0*dither_shift_RGB,grid_position);return color+dither_shift_RGB;}'; // r128's dithering_pars_fragment without its #ifdef (the rand() it relied on lives in common.glsl, written out here so the sky shader can use it too)
const FOG_C=new Float32Array(3),FOG_R=new Float32Array([1,0,0,0,1,0,0,0,1]); // camera world position; camera world rotation as a column-major mat3
const FOG_CAP=new Float32Array([0,CLOUD_H,CLOUD_H,0]),FOG_CAPC=new Float32Array([0.8,0.85,0.9,0.5]),FOG_POOL=new Float32Array(16); // the cloud as fog (v11.186, clouds.js CFOG, updateCloudFog): uCap the caps' in-cloud extinction × their strength now, the band they fill (the deck's base and a share of its depth), the deck's own extinction at the camera; uCapC the cloud's light and its forward glow; uPool two radiation-fog pools (the high islands' calderas), each a centre and its density, then 1/its half-width and 1/its half-height
const MIST_P=new Float32Array([0,0,0,1/4]),MIST_C=new Float32Array([0.8,0.85,0.9,0.5]),MIST_L=new Float32Array([0.8,0.85,0.9]),MIST_W=new Float32Array([0,0,1/140,0]); // the air above the water (v11.17; v11.185, atmosphere.js updateHaze): uMist the boundary layer's extinction below the cloud base and in the cumulus layer (x, y: world.js HAZE — to v11.184 a 70 m exponential layer, its extinction at the water and 1/scale height) and the surf's spray (its extinction at the water, 1/scale height); uMistC the haze's colour and its forward glow toward the light; uMistW the water level, (v11.17.1) a third layer — the dawn mist — its extinction and 1/scale height, and (v11.185) the shower's rain at the camera, /m. Read by the air branch of the fog chunk and by the dome
const FOG_SKA=new Float32Array(4),FOG_SKB=new Float32Array(4),FOG_SKC=new Float32Array(4),FOG_SKD=new Float32Array([1,1,1,0]),FOG_SKE=new Float32Array([0,1,0,1]),FOG_SKF=new Float32Array([0,-1,0,0]),FOG_SKG=new Float32Array([1,1,1,0]),SKY_AIR=0.22; /* FOG_SKG (v11.367, atmosphere.js skyAir): the zenith by the air over the eye; SKY_AIR: how far the pale band draws in with none left */ // the sky as every fragment reads it (v11.45): zenith+dayK, horizon+cover, the glow+moonL, the sun's colour, the sun's direction (w: the eye's gain, v11.159 — atmosphere.js NIGHT_EYE), the moon's — atmosphere.js pushSky writes them each frame; shared through ShaderLib like the mist's, so the air's far colour (skyFar) and the surface's reflection (skyLite) are the dome's own sky
// The reduced sky (v11.43 for the window, moved here v11.45 for the air's fog): the dome's gradient, aureole, horizon glow, sun disc and glare, the moon's disc
// and halo, and the deck's shade without its noise — a function of a world direction. SKY_FS (atmosphere.js) is the reference; when its gradient or glare
// changes, change this with it. skyFar is the same seen through the boundary layer to infinity (mistFar, glowing toward the light): what a fragment in air
// converges to at the far cut, in its own direction — the rule the veil has had under water since v11.27, for air (WATER.md Part 3, item 1: the air's far
// colour was one constant, the horizon keyframe, which the dome never shows, so the far sea ended in a pale rim under a darker sky, inverting toward the sun).
// The sun's side and the far side at dusk (v11.374, STUDY-LIGHT.md), one function each for the dome, the air's far colour and the sea's reflection (to v11.373 the glow was written twice and the far
// side in the dome alone, so the haze under the horizon was not in the planet's shadow: a hard line from the air). skyGl: over a low sun the sky goes gold, then pale, then blue, and
// the glow draws down to a line as the sun sinks; under the sea's line it goes again, the low air there being in the shadow. SKY_GLOW: `h` the gold's height (sine) at sunset, how much more by the sun's sine, least and most (by day about the (1 − up)⁴ it was); the
// reddened way through the air takes `tint` of what is behind it; `pale` over it, `pk` of the glow's brightness, `ph` times as tall. gGT and gGH are left for the haze, which glows as the sky does, at dusk alone (by day its own white covers the sky's glow).
// twiSide (`twilight`): opposite the sun the planet's shadow, blue-grey (`shC` by `shK`), its edge `e0` + `e1` × the sun's depression and lower toward the sides, as a round shadow is; and over it the
// pink belt (`belt` by `bK`), sharp below, fading up over `bw`: the sky's own brightness tinted, not added to (it stood out as a lit stripe). The belt from the sun at sin `b`[3] to `b`[0], the shadow `s`.
// uSkH: the glow's height, how far it is dusk (nothing once the glow is, 17° under: left on, the tint held an olive patch on the night's horizon over the sun), the belt, the shadow (skyDusk, below). LUM_SET: the luminary's glitter on the sea goes with its disc.
const SKY_GLOW={h:[0.10,0.43,0.03,0.25],tint:[1.0,0.89,0.48],pale:[1.0,0.89,0.68],ph:2.6,pk:0.6},TWI={e0:0.01,e1:0.85,bw:0.09,belt:[1.50,0.84,1.05],bK:1.0,shC:[0.55,0.62,0.88],shK:0.8,b:[-0.12,-0.06,0.0,0.06],s:[-0.14,-0.09,-0.01,0.01]};
const FOG_SKH=new Float32Array([0.25,0,0,0]),LUM_SET='smoothstep(-0.005,0.005,uFogS.y)';
function skyDusk(s,twi){const G=SKY_GLOW,B=TWI.b,S=TWI.s;FOG_SKH[0]=clamp(G.h[0]+G.h[1]*s,G.h[2],G.h[3]);FOG_SKH[1]=smooth(0.25,0.0,s)*smooth(-0.30,-0.12,s);FOG_SKH[2]=twi?smooth(B[0],B[1],s)*(1-smooth(B[2],B[3],s)):0;FOG_SKH[3]=twi?smooth(S[0],S[1],s)*(1-smooth(S[2],S[3],s)):0;}
const SKYGLOW_GLSL=(()=>{const v=a=>'vec3('+a.map(q=>q.toFixed(3)).join(',')+')',n=q=>q.toFixed(3),L='vec3(0.25,0.62,0.13)',G=SKY_GLOW,T=TWI;return 'uniform vec4 uSkH;vec3 gGT=vec3(1.0),gGA=vec3(0.0),gGH=vec3(0.0);float gGc=0.0;\n'+
  'void skyGl(vec3 d,vec3 s,vec3 G){gGc=dot(normalize(d.xz+vec2(1e-4,0.0)),normalize(s.xz+vec2(1e-4,0.0)));float u=max(max(d.y,-0.045-1.5*d.y),0.0)/uSkH.x,a=max(gGc,0.0),e=exp(-u),p=u*'+n(1/G.ph)+';p=exp(-p*p);gGT=mix(vec3(1.0),'+v(G.tint)+',a*a*e*uSkH.y);gGA=G*(a*a*a*e)+'+v(G.pale)+'*(dot(G,'+L+')*a*a*p*(1.0-e)*uSkH.y*'+n(G.pk)+');gGH=gGA*uSkH.y;}\n'+
  'vec3 twiSide(vec3 c,float up,float sy){if(gGc<0.0&&uSkH.z+uSkH.w>0.0){float o=-gGc,w=smoothstep(0.0,1.0,o),x=up-('+n(T.e0)+'+max(-sy,0.0)*'+n(T.e1)+')*o;c=mix(c,dot(c,'+L+')*'+v(T.shC)+',uSkH.w*w*'+n(T.shK)+'*(1.0-smoothstep(-0.01,0.02,x)));'+
  'c=mix(c,dot(c,'+L+')*'+v(T.belt)+',uSkH.z*w*'+n(T.bK)+'*smoothstep(-0.01,0.025,x)*exp(-max(x,0.0)*'+n(1/T.bw)+'));}return c;}\n';})();
const SKYLITE_GLSL=SKYGLOW_GLSL+'vec3 skyLiteA(vec3 d,float shade,float dsc,vec4 air){vec3 uZen=uSkA.xyz,uHor=uSkB.xyz,uGlow=uSkC.xyz,uSunC=uSkD.xyz,uSun=uSkE.xyz,uMoon=uSkF.xyz;float uDay=uSkA.w,uCover=uSkB.w,uMoonL=uSkC.w;float up=d.y;float cs=dot(d,uSun);float k=smoothstep(-0.04,0.55-'+SKY_AIR.toFixed(2)+'*air.w,up);vec3 col=mix(uHor,uZen*air.xyz,k)*(0.92+0.10*cs*cs);'+
  'col+=(uSunC*0.55+uHor*0.45)*0.17*pow(max(cs,0.0),6.0)*uDay*(1.4-0.6*k);skyGl(d,uSun,uGlow);col=col*gGT+gGA;'+
  'col*=1.0-0.35*uCover*shade;float disc=smoothstep('+Math.cos(SUN_R*1.3).toFixed(6)+','+Math.cos(SUN_R*0.85).toFixed(6)+',cs)*step(-'+SUN_R.toFixed(5)+',uSun.y)*(1.0-0.9*uCover)*dsc;col=mix(col,mix(uSunC/max(max(uSunC.r,uSunC.g),max(uSunC.b,1e-3)),vec3(1.0),'+SUN_DISC.white.toFixed(2)+')*1.4,disc);'+
  'col+=uSunC*(pow(max(cs,0.0),300.0)*0.7*dsc+pow(max(cs,0.0),10.0)*0.13)*uDay*(1.0-0.85*uCover);'+ // dsc (v11.49): the disc and its sharp glare, or not — the window reads the sky without them per facet and draws the sun once from the mean surface (atmosphere.js), since a disc through every facet was a scatter of little bright circles flickering as the facets turned (the person, 14 Sep: "in the bin")
  'float cm=dot(d,uMoon);float md=smoothstep('+Math.cos(MOON_R*1.15).toFixed(6)+','+Math.cos(MOON_R*0.9).toFixed(6)+',cm)*step(-'+MOON_R.toFixed(5)+',uMoon.y)*(1.0-0.9*uCover)*dsc;col=mix(col,vec3(0.95,0.93,0.85)*(0.15+0.85*min(1.0,uMoonL*3.6))*(1.0-0.6*uDay),md);col+=vec3(0.80,0.85,0.95)*0.22*uMoonL*(1.0-uDay)*exp(-(1.0-cm)*2600.0);return col;}\n'+
  'vec3 skyLite2(vec3 d,float shade,float dsc){return skyLiteA(d,shade,dsc,vec4(1.0,1.0,1.0,0.0));}\n'+ // v11.367: the sky from the sea's level; skyLiteA from the eye's height (uSkG)
  'vec3 skyLite(vec3 d){return skyLite2(d,1.0,1.0);}\n'+ // the reflection's sky: the deck's mean shade stands in for the clouds it cannot draw; the window (v11.49) calls skyLite2 itself, without the disc and with the clouds
  'vec3 skyRefl(vec3 r,float dsc){float hm=1.0-exp(-mistFar(0.0,r.y));vec3 c=skyLite2(r,1.0,dsc);return twiSide(mix(c,(uMistC.rgb+uMistL*(uMistC.w*pow(max(dot(r,uFogS.xyz),0.0),6.0)))*gGT+gGH,hm),r.y,uSkE.y);}\n'+ // v11.292: the sky a mirrored ray reaches, through the haze it crosses on the way — the dome's own sky at that height (atmosphere.js: its haze by mistFar from the eye), where skyLite2 is the clear gradient alone; a calm sea at dusk mirrors the glowing band over the horizon
  'vec3 skyFar(vec3 rd,float cy){float hm=1.0-exp(-mistFar(cy,rd.y));vec3 hc=uMistC.rgb+uMistL*(uMistC.w*pow(max(dot(rd,uFogS.xyz),0.0),6.0));vec3 c=skyLiteA(rd,0.0,1.0,uSkG);return twiSide(mix(c,hc*gGT+gGH,hm),rd.y,uSkE.y);}\n'; // the fog's far colour: no deck shade — the dome draws its clouds where they are and its gradient between them is unshaded, so a far thing must converge to the unshaded gradient or it stands as a silhouette 15% darker than the dome beside it (seen: the cone from 1500 m)
const FOG_T=new Float32Array([1,1,1,1]); // the sky's light now (v11, atmosphere.js updateSky): x = how much of noon's light reaches the surface (1 noon, ~0.3 under a full moon, 0.035 a moonless night); yzw = its colour relative to noon (warm at dusk, blue-grey by moonlight). The veil, the tint from above and the CPU-side lights all scale by it
function updateFogCamera(){const e=camera.matrixWorld.elements;FOG_SPEC[2]=SPECTRAL.adapt*Math.max(TIDE-e[13],0); // the eye's adaptation to the light's colour where it is (v11.164.1, world.js SPECTRAL)
  FOG_C[0]=e[12];FOG_C[1]=e[13];FOG_C[2]=e[14];FOG_R[0]=e[0];FOG_R[1]=e[1];FOG_R[2]=e[2];FOG_R[3]=e[4];FOG_R[4]=e[5];FOG_R[5]=e[6];FOG_R[6]=e[8];FOG_R[7]=e[9];FOG_R[8]=e[10];}
const WM_N=Math.round(2*WM_HALF/(CELL/6)),WM_DATA=new Uint8Array(WM_N*WM_N*4); // six texels a cell, ~36 m (to v11.103 NCELL·6: the window was the world)
const waterMap=new THREE.DataTexture(WM_DATA,WM_N,WM_N,THREE.RGBAFormat,THREE.UnsignedByteType);
waterMap.minFilter=waterMap.magFilter=THREE.LinearFilter;waterMap.wrapS=waterMap.wrapT=THREE.ClampToEdgeWrapping;waterMap.generateMipmaps=false;waterMap.clone=function(){return this;};
const FM_DATA=new Uint8Array(WM_N*WM_N*4),floorMap=new THREE.DataTexture(FM_DATA,WM_N,WM_N,THREE.RGBAFormat,THREE.UnsignedByteType); // (v11.27) the floor's depth under each texel of the water map, r = depth/FM_SCALE, blurred like it (far.js wmBlur): the veil blends the floor's colour out by the height above it (world.js FLOOR_H); g the wave energy (v11.44); b, a the plankton's green and gold crops (v11.81, below)
FM_DATA.fill(255);for(let i=2;i<FM_DATA.length;i+=4){FM_DATA[i]=0;FM_DATA[i+1]=0;} // deep water and full waves everywhere until the far layer fills the map (v11.44): the wave sum reads it, and headless tests without the far layer keep the deep-water sea; the crops (v11.81) at the gyre's floor
const FM_SCALE=1024;floorMap.minFilter=floorMap.magFilter=THREE.LinearFilter;floorMap.wrapS=floorMap.wrapT=THREE.ClampToEdgeWrapping;floorMap.generateMipmaps=false;floorMap.clone=function(){return this;};
// The pale floors that light a cloud's base (v11.509; atmosphere.js LAGOON, far.js lagGlow): one texel to eight of the maps' (~290 m: what lights a base 650 m up is spread as wide), so its edge is soft by itself
const LAG_N=WM_N/8,LAG_DATA=new Uint8Array(LAG_N*LAG_N*4),lagMap=new THREE.DataTexture(LAG_DATA,LAG_N,LAG_N,THREE.RGBAFormat,THREE.UnsignedByteType);
lagMap.minFilter=lagMap.magFilter=THREE.LinearFilter;lagMap.wrapS=lagMap.wrapT=THREE.ClampToEdgeWrapping;lagMap.generateMipmaps=false;lagMap.clone=function(){return this;};
// The plankton (v11.81, PLANKTON.md §7) rides the same two maps: the lit layer's green and gold crops on a log scale in the floor map's blue and
// alpha, the tidal front's criterion X in the water map's alpha (world.js plankTexel; far.js wmFill/wmBlur write them beside the colour and the
// floor). The fragment shaders were at WebGL's 16 texture units, so a third map could not be bound (seen: every tinted material failed to
// compile). Static per place; the clock's part (the ring's spring–neap breathing, the storm's pulse) is uFogB, written per frame by far.js
// bloomTick. The veil reads them at both its samples and tints the column's colour at each sample's own depth (bloomC, bloomTint in the fog block).
// The air above the water, y above the level. The boundary layer (v11.185, world.js HAZE; analysis_fog.md): a slab, uMist.x /m from the water to the cloud
// base, uMist.y in the cumulus layer to the inversion, nothing above, each edge a linear ramp over ±HAZE.soft — blF(y) its optical depth from the water
// to y (the ramp's integral is a quadratic, so blF is exact and smooth), blL the depth along a straight ray between two heights, blS the density at one
// (for a level ray). Under it the thin layers, rho(y) = rho0·exp(-y/h): the surf's spray (uMist.z, w) and the dawn mist (uMistW.y, z). All integrated in
// closed form along a ray from height cy to height fy over length d — the ray is cut at the water level, a fragment beneath it (the floor through the
// surface) counts only its part in air. mistFar is the same to infinity for a ray leaving at slope up (the dome): the boundary layer seen edge-on.
const timeU={value:0},tideU={value:0},tideRU={value:0}; // the time; the tide now and its rate (world.js, set by main.js each frame)
// The wave sum from world.js as GLSL, so the surface mesh and the rafts move with exactly the water level the physics uses.
// sp is the local grid spacing: waves the mesh can't resolve fade out (used by the far, coarse part of the surface mesh).
// A wave the grid can't resolve is faded out (sp: the local vertex spacing) — fully drawn at seven samples a wavelength, gone at
// three and a third (v11.4; it was 3.6 to 2.0, i.e. drawn aliased right up to the Nyquist limit, a sawtooth of facets the noon sun
// lit evenly and a low sun lights light/dark: the rows of wedges on the far sea). The crest sharpening puts a wave's mean at
// WSH_MEAN of its amplitude below zero; a faded wave keeps that mean, so the far, flat sea sits at the same level as the near one.
const WSH_MEAN=-0.19514;
const FOG_SN=Q.surf,FOG_SR=FAR*1.05; // the surface grid's side and reach, as atmosphere.js SN and SR — change both or neither
// where the mesh lets a wave go, by its grid's spacing. The 150 m sooner (v11.383): what is left of a wave past HZ_SEA0 of the far plane is a trough the sea's far end must lie under
// (horizon.js HZ_DIP), and a gale's is five times as deep. Drawn to ~800 m, where it was 1,400; past that it is in the light, as every faded wave is (seaRough).
const wfd=w=>w.L>100?[w.L*0.11,w.L*0.21]:[w.L*0.14,w.L*0.30];
const WAVE_FADE_D=WAVES.map(w=>wfd(w).map(sp=>{const s0=FOG_SR*0.06*2/FOG_SN;if(sp<=s0)return 0;const u=Math.sqrt((sp*FOG_SN/(2*FOG_SR)-0.06)/2.82);return FOG_SR*(0.06*u+0.94*u*u*u);})); // per wave: the distance (max of |dx|,|dz| from the camera) at which it starts to fade, and where it is gone (the fog chunk's sum, v11.42.2)
const chopU={value:1}; // SEA_CHOP for the shaders (atmosphere.js writes it)
// The sums (v11.44): waveAmpGLSL is a wave's amplitude at a point — its deep-water amplitude × the chop (the wind sea) or half the place's wave
// energy (the swell) × Green's law as the floor comes up, no more than the breaking limit (world.js waveFac, the same numbers: WAVE_BRK,
// WAVE_SHOAL_MAX); dw is (the water depth, the wave energy) from waveDep. waveSumGLSL builds a sum with the mesh's fade either by a spacing
// parameter (the surface's aSpace, 'sp') or by the distance from the camera ('rm', the fog chunk, WAVE_FADE_D). waveBrk is the breaking excess.
const WAVE_DEP_GLSL='vec2 waveDep(vec2 p,float tide){vec4 f=texture2D(uFloorMap,(p-uWmO)*'+WM_SCALE+'+0.5);return vec2(max(f.r*'+FM_SCALE.toFixed(1)+'+tide,0.05),f.g);}\n';
// The wind sea's warped point (world.js SEA_WARP, v11.292): pw, and with j the warp's Jacobian less the identity, pj.xy ∂Wx/∂(x,z) and pj.zw ∂Wz/∂(x,z).
// wphOf is where along its way a wave is read; wgOf its phase's gradient over k (the direction, turned and stretched by the warps).
const wanderGLSL=(v,g,W,p,j)=>'float '+v+'=0.0;'+(j?'vec2 '+g+'=vec2(0.0);':'')+W.map(w=>{const arg='dot('+p+',vec2('+w.dx.toFixed(8)+','+w.dz.toFixed(8)+'))*'+w.k.toFixed(9)+'+'+w.ph.toFixed(4);return j?'{float sa='+arg+';'+v+'+='+w.a.toFixed(2)+'*sin(sa);'+g+'+='+(w.a*w.k).toFixed(6)+'*cos(sa)*vec2('+w.dx.toFixed(6)+','+w.dz.toFixed(6)+');}':v+'+='+w.a.toFixed(2)+'*sin('+arg+');';}).join(''); // v += W's wander at p, in metres, and with j its gradient g
const swGLSL=(p,j,long)=>'vec2 pw='+p+';'+(j?'vec4 pj=vec4(0.0);':'')+SEA_WARP.map((w,i)=>{const arg='dot('+p+',vec2('+w.dx.toFixed(6)+','+w.dz.toFixed(6)+'))*'+w.k.toFixed(7)+'+'+w.ph.toFixed(4),c=i<2?'x':'y';return j?'{float sa='+arg+';pw.'+c+'+='+w.a.toFixed(2)+'*sin(sa);pj.'+(i<2?'xy':'zw')+'+='+(w.a*w.k).toFixed(6)+'*cos(sa)*vec2('+w.dx.toFixed(6)+','+w.dz.toFixed(6)+');}':'pw.'+c+'+='+w.a.toFixed(2)+'*sin('+arg+');';}).join('')+(long===false?'':wanderGLSL('sd','sj',SWELL_WARP,p,j))+wanderGLSL('se','ej',CHOP_WARP,p,j); // sd, se: the long waves' and the shortest's wander in metres (SWELL_WARP, CHOP_WARP), sj, ej their gradients
const ARR_GLSL='\n'+arrGLSL(),ARR_AT=p=>ARR_GL?'arrRead('+p+');':'',ARR_SW='xyzw',arrS=(w,ph)=>ARR_GL&&w.ar>=0?'(arrB.'+ARR_SW[w.ar]+'*sin('+ph+'+arrD.'+ARR_SW[w.ar]+'))':'sin('+ph+')',arrA=w=>!ARR_GL?'':w.ar>=0?'*arrK.'+ARR_SW[w.ar]:'*arrS',arrGk=w=>'vec2(arrGx.'+ARR_SW[w.ar]+',arrGz.'+ARR_SW[w.ar]+')*'+(1/w.k).toFixed(5); // v11.491: a long wave as it gets there, and its strength (arrive.js), of the point arrRead was last given
const wswOf=(w,a,b)=>w.sw?(w.sw>0?'+':'-')+(w.L<20?b:a):'',wphOf=w=>'(dot('+(w.L<20?'pw':'p')+',vec2('+w.dx.toFixed(5)+','+w.dz.toFixed(5)+'))'+wswOf(w,'sd','se')+')'; // how far along its way a wave is read, in metres
const wgOf=w=>'(vec2('+w.dx.toFixed(5)+','+w.dz.toFixed(5)+')'+(w.L<20?'+('+w.dx.toFixed(5)+')*pj.xy+('+w.dz.toFixed(5)+')*pj.zw':'')+wswOf(w,'sj','ej')+')';
const galeGLSL=(w,chop)=>w.g?'*(1.0+'+w.g.toFixed(2)+'*max('+chop+'-1.0,0.0))':'',galeUpGLSL=(w,chop)=>w.g?'+'+(-WSH_MEAN).toFixed(5)+'*(1.0-1.0/(1.0+'+w.g.toFixed(2)+'*max('+chop+'-1.0,0.0)))':''; // v11.383: a gale's share of a long wave, and its mean put back (world.js WAVES' g, galeUp)
const waveAmpGLSL=(w,chop,still)=>'min('+w.A.toFixed(3)+(w.set&&!still?'*(1.0'+(w.set>0?'+':'-')+WARP_SET[w.L<20?1:0].toFixed(3)+'*'+(w.L<20?'se':'sd')+')':'')+'*'+(w.L<20?'(min('+chop+',1.0)*dw.y)':'(0.5+0.5*dw.y)')+galeGLSL(w,chop)+'*clamp(pow('+(w.L*0.5).toFixed(2)+'/dw.x,0.25),1.0,'+WAVE_SHOAL_MAX.toFixed(2)+')'+(still?'':arrA(w))+',cap)';
const waveSumGLSL=(name,chop,wshName,fade)=>ARR_GLSL+'float '+name+'(vec2 p,float t,float '+(fade==='sp'?'sp':'rm')+',vec2 dw){float h=0.0;float cap='+WAVE_BRK.toFixed(2)+'*dw.x;'+swGLSL('p',false)+
  WAVES.map((w,i)=>'h+='+waveAmpGLSL(w,chop)+'*(mix('+WSH_MEAN.toFixed(4)+','+wshName+'('+arrS(w,wphOf(w)+'*'+w.k.toFixed(5)+'-'+w.w.toFixed(5)+'*t+'+w.ph.toFixed(4))+'),1.0-smoothstep('+(fade==='sp'?wfd(w)[0].toFixed(2)+','+wfd(w)[1].toFixed(2):WAVE_FADE_D[i][0].toFixed(2)+','+WAVE_FADE_D[i][1].toFixed(2))+','+(fade==='sp'?'sp':'rm')+'))'+galeUpGLSL(w,chop)+');').join('')+'return h;}\n';
// v11.316, the person (11 Dec 2026): "foam is created just for being close to the surface. Might be believable but it looks a bit odd." To v11.312 waveBrk was
// the excess alone, a function of the depth: wherever the floor shoals a wave past breaking, a sheet of foam lay still on the water. A wave breaks at its crest, and
// its foam is where a crest has just been: each wave's excess now counts on its crest (sin of its phase over s), so the surf comes in as lines with the waves. Where
// the mesh no longer draws the wave (its spacing over fade × L, the waves' own fade in waveH) the crest is gone too, and the excess counts at the crests' mean
// cover (BRK_CREST.mean; the far sea's seaBrk the same), not whole, and the excess is held to 1 before the crest counts it (over a flat 0.5 m deep a wave is
// 2–3 times past breaking, and e × the crest saturated over most of each wave's cycle — the waves together, all of it); and past BRK_CREST.over the wave broke on its way in and spent itself, so the foam fades (on a flat or a lagoon behind a bar, where
// the waves arrive whole for want of shelter, a wave 2–4 times its breaking height is surf that is over, not surf): at full, every flat under a metre of water turned white from the air in floor-map squares
// (the person, 11 Dec 2026, of v11.316's preview: "the entire shore turning white around me ... It was making white blocks in squares")
const BRK_CREST={s:[0.35,0.95],fade:[0.14,0.30],mean:0.25,over:[1.5,4.0]};
const WAVE_GLSL='uniform float uChop;float wsh(float s){return 2.0*pow(max((s+1.0)*0.5,1e-4),1.7)-1.0;}\n'+waveSumGLSL('waveH','uChop','wsh','sp')+
  'float waveBrk(vec2 p,float t,float sp,vec2 dw){float cap='+WAVE_BRK.toFixed(2)+'*dw.x;float b=0.0;'+swGLSL('p',false)+WAVES.map(w=>'{float e=('+waveAmpGLSL(w,'uChop').replace(/^min\(/,'(').replace(/,cap\)$/,')')+'-cap)/cap;if(e>0.0){float s='+arrS(w,wphOf(w)+'*'+w.k.toFixed(5)+'-'+w.w.toFixed(5)+'*t+'+w.ph.toFixed(4))+';'+
    'b=max(b,min(e,1.0)*(1.0-smoothstep('+BRK_CREST.over[0].toFixed(2)+','+BRK_CREST.over[1].toFixed(2)+',e))*mix(smoothstep('+BRK_CREST.s[0].toFixed(2)+','+BRK_CREST.s[1].toFixed(2)+',s),'+BRK_CREST.mean.toFixed(2)+',smoothstep('+(w.L*BRK_CREST.fade[0]).toFixed(2)+','+(w.L*BRK_CREST.fade[1]).toFixed(2)+',sp)));}}').join('')+'return clamp(b,0.0,1.0);}\n';
// The slopes (v11.46). chopSlope: the wind sea's gradient (L < 20, the full amplitude — the physics' chop) for the foam by steepness (WATER.md E): a whitecap
// is where the short waves are locally too steep, not where the swell is high. restSlope (to v11.288; seaRough since v11.289, below): for the surface's fragment, the gradient of what the mesh has faded
// out — each component by the complement of its drawn weight (the vertex's fade by aSpace) — so a facet tilts its reflection by the wave it no longer carries
// in height ("the ripple layer lives only in the light", for the swell at distance; WATER.md Part 3, P3), each component faded again where its phase turns
// more than SLOPE_AA rad per pixel (fwidth) so it never aliases. wshD is the crest sharpening's derivative, so the slope is the drawn shape's.
const SLOPE_AA=[0.8,1.6];
const waveSlopeGLSL=(name,chop,which)=>ARR_GLSL+'vec2 '+name+'(vec2 p,float t,vec2 dw){vec2 sl=vec2(0.0);float cap='+WAVE_BRK.toFixed(2)+'*dw.x;'+swGLSL('p',true,WAVES.some(w=>w.sw&&which(w)))+
  WAVES.map(w=>which(w)?'{float ph='+wphOf(w)+'*'+w.k.toFixed(5)+'-'+w.w.toFixed(5)+'*t+'+w.ph.toFixed(4)+';float s=sin(ph);float wg=1.0;'+
    'sl+='+waveAmpGLSL(w,chop)+'*'+w.k.toFixed(5)+'*'+wgOf(w)+'*cos(ph)*wshD(s)*wg;}':'').join('')+'return sl;}\n';
const WSHD_GLSL='float wshD(float s){return 1.7*pow(max((s+1.0)*0.5,1e-4),0.7);}\n';
const WAVE_SLOPE_GLSL=WSHD_GLSL+waveSlopeGLSL('chopSlope','uChop',w=>w.L<20);
// The fog chunk sums the same waves per fragment near the water level (v11.42) under its own names, since the lit materials' fragment stage
// already declares uTime and uChop (LIGHT_PARS) and the surface's declares uTime.
// The fog chunk's wave sum is the *drawn* surface's (v11.42.2): the mesh fades each wave out where its grid cannot resolve it (aSpace: fully drawn at
// seven samples a wavelength, gone at three and a third, atmosphere.js sg), so 200 m out it sits at the mean level while the full sum swings ±1.2 m.
// v11.42–v11.42.1 cut the ray at the full sum, and everything in the band between the two — the far kelp's tops, 1.4 m under mean level — was
// classed as air on a trough and drawn in the air's haze: a white wall of stalks on the horizon from either side (the person's three stills).
// The fade is a function of the fragment's distance from the mesh's centre (the camera's x,z) on the grid's per-axis mapping, so the two
// distances per wave where the fade starts and ends are found here once from the same numbers the mesh is built on (Q.surf, FAR·1.05).
// The level is the higher of the drawn surface and the true wave (v11.42.3): the kelp folds to the true wave (the sway shader's cap, 0.45 m
// under it) and a raft rides it, so far out a folded top on a crest stands above the drawn mean surface — under the water all the same.
const WAVE_GLSL_FOG='uniform vec2 uFogTC;float fogWsh(float s){return 2.0*pow(max((s+1.0)*0.5,1e-4),1.7)-1.0;}\n'+WAVE_DEP_GLSL; // the sum itself is fogWaveH2's since v11.187 (below)
// The fog's water level near the surface (v11.187): the wave sum with the far fade (rm) and without it (0), both from one pass over the waves — to v11.186 two
// calls of fogWaveH and two reads of the floor map, every pixel within 3 m of the tide (the shore, a kelp's top, anything breaching): the same terms, each
// sine and power taken once. x is fogWaveH(p, t, rm, dw), y fogWaveH(p, t, 0, dw), to the bit.
const WAVE_PAIR_GLSL=ARR_GLSL+'vec2 fogWaveH2(vec2 p,float t,float rm,vec2 dw){vec2 h=vec2(0.0);float cap='+WAVE_BRK.toFixed(2)+'*dw.x;'+swGLSL('p',false)+
  WAVES.map((w,i)=>'{float a='+waveAmpGLSL(w,'uFogTC.y')+';float s=fogWsh('+arrS(w,wphOf(w)+'*'+w.k.toFixed(5)+'-'+w.w.toFixed(5)+'*t+'+w.ph.toFixed(4))+');h.x+=a*(mix('+WSH_MEAN.toFixed(4)+',s,1.0-smoothstep('+WAVE_FADE_D[i][0].toFixed(2)+','+WAVE_FADE_D[i][1].toFixed(2)+',rm))'+galeUpGLSL(w,'uFogTC.y')+');h.y+=a*(mix('+WSH_MEAN.toFixed(4)+',s,1.0-smoothstep('+WAVE_FADE_D[i][0].toFixed(2)+','+WAVE_FADE_D[i][1].toFixed(2)+',0.0))'+galeUpGLSL(w,'uFogTC.y')+');}').join('')+'return h;}\n';
const FOG_SPEC=new Float32Array(4); // (v11.164, world.js SPECTRAL) x, y the red's and the green's extra loss over the blue's per metre × the effects list's strength, z the metres the eye has adapted to (v11.164.1, updateFogCamera), w the view path's share; effects.js specApply writes it, 0 is off
// The lights' halo in the water (v11.166, WATER.md Part 4 item 2; BIOLUM §1: a light that reads here is on a body's faces or is a volume). A light in water
// lights the water round it: what a ray passes through near a lamp scatters some of the lamp's light into the eye — the cone of murk round a diver's torch,
// the glow round a lure. In closed form (the single-scattering 'airlight' of an isotropic point source, Sun et al. 2005, without the medium's loss on the way,
// which `ext` puts back by the distance to the light): along a ray from o, for L metres, a light at m from o, t its projection on the ray and h its distance
// from the ray, ∫ ds / (h² + (s−t)²) = (atan((L−t)/h) + atan(t/h)) / h. × the light's colour and intensity × `k` (the water's scattering, per steradian),
// faded where the ray passes further than its `distance` reaches. Four lights: the own light and the three nearest of the pool (assignLights). Under water
// only (the camera's water segment). `halo` on the effects list, its strength `haloK`. Nothing glows that does not already light something.
// Murk by place (v11.167, WATER.md Part 4 item 6; the person, 17 Nov 2026: "I think that works and we can tweak if we need" — DESIGN Visibility's "one density
// per medium" revised). Subnautica's water thickens by biome; here by what is in the water: the plankton's crop (the floor map's two crops, bloomC at each sample's
// own depth, the veil's two samples as the colour has them). Particles attenuate light as ~`a`·C^`p` per metre (Morel's bio-optics, C the pigment in mg/m³) over the
// water's own `cw`; the fog's two densities (the near haze and the far tail) are scaled by that over its value at `ref`, the crop of the forest at (330, 0) —
// the place the fog was tuned in, which is rich water (2.1 mg/m³ by the maps, measured in the game; island water by the start and the lagoon 0.29, the shelf 0.7,
// open water 0.6–0.85, the fed flank's break 6.2). So the forest is as it was; the fed flank ×1.8, a bloom (10–20) ×2.3 to `max` 3; poorer water up to a fifth
// clearer, held at `min` 0.8 (the far cut and the world's edge were tuned at 1; at `ref` 0.3, island water's, the forest was ×2.4 and green — seen).
// `murk` on the effects list, its strength `murkK` (a mix toward 1).
const MURK={cw:0.06,a:0.4,p:0.57,ref:2.0,min:0.8,max:3.0};
const FOG_MURK=new Float32Array([1,0,0,0]); // x: the strength (0 off, 1 as MURK), effects.js murkApply; y (v11.176): golden water on (world.js GOLD)
const HALO={k:0.05,ext:0.03,core:0.25,own:0.5,up:1,reach:0.5}; // k 0.05: seen in the deep by day and at night in the forest (0.02 a pinpoint, 0.10 a lantern); core m, a lamp's own radius and own the own light's (v11.391): h² + core², so the glow is rounded in the middle — to v11.390 h was held at 0.25 (`hmin`), and every ray that passed closer took one brightness: a flat disc with a hard edge, a metre over the animal in the dark (BACKLOG A6); up m, the own light's height over the body (player.js), taken off for its glow, so the water glows round the animal and not over it — but in first person, where the eye would be inside it; ext per m, the light lost on its way to the scattering water; reach (v11.177): the scattering water's range, × the light's distance — the water lit as 1/r² − 1/(r²+R²), ~1/r² near the lamp and gone by a few R. To v11.176 1/r² to infinity: a ray to the dome 1.5 km off gathered 11–40% more glow than one ending on the floor 60 m off (rays passing the lamp at 10–30 m), so in the dark every far edge stood out against the dome — the world's border (the person, 18 Nov 2026)
const HALO_P=new Float32Array(16),HALO_C=new Float32Array(16); // per light: x, y, z, its distance; r, g, b (colour × intensity × k), its core² (0: off)
const FOG_TC=new Float32Array([0,1]); // the time and the chop for the fog chunk's wave sum, as a typed array (v11.42.1): v11.42 handed the chunk timeU itself, and r128's cloneUniforms copies a number by value into every material, so the chunk's clock stood at zero — the level it cut the ray at was a frozen sea. main.js writes x, updateHaze y
const WAVE_MEAN=WSH_MEAN*WAVE_AMP; // the mean water level relative to the tide, the crest sharpening's offset
const MIST_GLSL='float blR(float y,float e){float u=y-e+'+HAZE.soft.toFixed(1)+';return u<=0.0?0.0:(u>=2.0*'+HAZE.soft.toFixed(1)+'?y-e:u*u*'+(1/(4*HAZE.soft)).toExponential(4)+');}\n'+ // the ramp's integral: 0 below e − soft, y − e above e + soft
  'float blF(float y){y=max(y,0.0);float rb=blR(y,'+CLOUD_H.toFixed(1)+');return uMist.x*(y-rb)+uMist.y*(rb-blR(y,'+(CLOUD_H+CLOUD_T).toFixed(1)+'));}\n'+
  'float blS(float y){y=max(y,0.0);float ab=clamp((y-'+CLOUD_H.toFixed(1)+'+'+HAZE.soft.toFixed(1)+')/(2.0*'+HAZE.soft.toFixed(1)+'),0.0,1.0),at=clamp((y-'+(CLOUD_H+CLOUD_T).toFixed(1)+'+'+HAZE.soft.toFixed(1)+')/(2.0*'+HAZE.soft.toFixed(1)+'),0.0,1.0);return uMist.x*(1.0-ab)+uMist.y*(ab-at);}\n'+
  'float blL(float y0,float y1,float d){float dy=y1-y0;return abs(dy)<0.5?d*blS(0.5*(y0+y1)):d*(blF(y1)-blF(y0))/dy;}\n'+
  'float rnL(float y0,float y1,float d){float lo=min(y0,y1),hi=max(y0,y1),h='+HAZE.rainH.toFixed(1)+';float k=hi<=h?1.0:(lo>=h?0.0:(h-lo)/(hi-lo));return uMistW.w*min(d*k,'+HAZE.rainR.toFixed(1)+');}\n'+ // the rain (v11.185): below the shower's base, at most rainR of the ray
  'float mistL(float cy,float dy,float d,float rho,float ih){float k=dy*ih;float a=exp(-max(cy,0.0)*ih),b=exp(-max(cy+dy,0.0)*ih);return abs(k)<1e-3?rho*a*d:rho*(a-b)*d/k;}\n'+ // v11.65: the same integral as rho·exp(-cy·ih)·(1-exp(-k))/k, written with both exponentials bounded — from 90 m up a ray down to the water had k < -88 on the spray's 4 m layer, exp(-k) overflowed float32 and e underflowed, 0·∞ = NaN, and the fragment went black (seen from the giant's summit: the sea and the flank past the far plane black to the horizon)
  'float mistRay(float cy,float fy0,float d){float fy=max(fy0,0.0);float dy0=fy0-cy;float dd=abs(dy0)>1e-3?d*clamp((fy-cy)/dy0,0.0,1.0):d;float dy=fy-cy;return blL(cy,fy,dd)+rnL(cy,fy,dd)+mistL(cy,dy,dd,uMist.z,uMist.w)+mistL(cy,dy,dd,uMistW.y,uMistW.z);}\n'+
  'float mistFar(float cy,float up){float u=max(up,0.012);return ((blF(1.0e5)-blF(cy))+uMistW.w*min(max('+HAZE.rainH.toFixed(1)+'-cy,0.0),u*'+HAZE.rainR.toFixed(1)+')+uMist.z*exp(-max(cy,0.0)*uMist.w)/uMist.w+uMistW.y*exp(-max(cy,0.0)*uMistW.z)/uMistW.z)/u;}\n';
(function(){
  const C=THREE.ShaderChunk;
  if(!C||!C.fog_vertex||C.fog_vertex.indexOf('mvPosition')<0)console.warn('fog chunks not as expected; fog left as three.js has it');
  // Dithering on every material (v11.29). The person saw "rings of brightness in solid lines" in the deep: banding — the veil is a smooth
  // gradient of dark blues, an 8-bit channel has only a handful of levels across it, and the fog is radial so the contours are rings
  // round the view. A red-light screen filter compresses the blue channel (the deep's whole signal) and makes it worse. The cure is the
  // one every game uses: ±half a level of per-pixel noise before the colour is quantised (three's own `dithering`, an option per
  // material, here made unconditional in the chunk so every built-in material has it; the sky shader adds the same line by hand).
  C.dithering_pars_fragment=DITHER_PARS;C.dithering_fragment='gl_FragColor.rgb=dithering(gl_FragColor.rgb);';
  C.fog_pars_vertex='#ifdef USE_FOG\nuniform vec3 uFogC;uniform mat3 uFogR;uniform vec4 uFogW;uniform vec4 uSpec;uniform vec4 uDeep;varying float vFogDepth;varying vec3 vFogPos;varying vec3 vFogRel;\n#endif'; // uFogW in the vertex stage too since v11.32: SUNK_V (the Lambert sun by depth) reads the tide from it, and until now only the fragment chunk declared it
  C.fog_vertex='#ifdef USE_FOG\nvFogDepth=length(mvPosition.xyz);vFogRel=uFogR*mvPosition.xyz;vFogPos=uFogC+vFogRel;\n#endif'; // vFogRel (v11.308): the point from the camera, in the world's axes — small near the eye, so its screen derivatives keep their precision anywhere in the world (LIGHT_GLSL's face normal)
  C.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;uniform vec3 uFogC;uniform vec4 uFogP;uniform vec4 uFogW;uniform vec4 uFogS;uniform vec4 uFogT;uniform vec4 uFogA;uniform vec4 uFogAC;uniform vec4 uMist;uniform vec4 uMistC;uniform vec3 uMistL;uniform vec4 uMistW;uniform vec4 uCap;uniform vec4 uCapC;uniform vec4 uPool[4];uniform sampler2D uWaterMap;uniform sampler2D uFloorMap;uniform vec2 uWmO;uniform vec4 uFogB;uniform vec4 uSpec;uniform vec4 uDeep;uniform vec4 uHaloP[4];uniform vec4 uHaloC[4];uniform vec4 uMurk;float gMk=1.0;uniform vec4 uSkA,uSkB,uSkC,uSkD,uSkE,uSkF,uSkG;varying float vFogDepth;varying vec3 vFogPos;varying vec3 vFogRel;\n#ifdef FOG_EXP2\nuniform float fogDensity;\n#else\nuniform float fogNear;uniform float fogFar;\n#endif\n'+EYE_GLSL+DIR_GLSL+SMX_GLSL+MIST_GLSL+SKYLITE_GLSL+WOPEN_GLSL+BLOOM_GLSL+WAVE_GLSL_FOG+WAVE_PAIR_GLSL+reachGLSL('fogReach','uFogTC.y')+
    // the veil seen along a ray in water from o for L (v8–v11.32's fog body, now a function of its origin, v11.42): the water map at o and at the bounded point, the floor's colour only near the floor, the plankton's tint at each sample's own depth (v11.81: the bloom map through bloomC/bloomTint, world.js; the canopy's green to v11.80), daylight, the sun's glow, the sky's light and tint, the chemocline's brown
    // the milk's share of the veil along a ray (v11.374): the light from the stretch of it inside the layer, dimmed by the water before it, over the whole ray's; four bottoms from top[0] to top[1] for
    // its soft edge. To v11.373 it was the layer's weight at either end of the ray, whatever lay between: from 30 m down the sea over you was all alight and all black, cut along a straight line.
    // Within the water it is over what the veil lays on, by channel (fogWater's 1 − t3; by the mean it came out pink), so the light is the layer's own whatever the veil's curve; and two fifths of it scattered round, under the layer too, fading over ~22 m
    'vec3 milkW(vec3 o,vec3 rd,float L){if(L<0.01)return vec3(0.0);float dk=uFogA.w*gMk,k=max(dk*1.13,1e-4),t=1.0-exp(-k*L);vec3 q=vec3(t);vec3 oc=o-uFogC;if(dot(oc,oc)<1.0){vec3 t3=vec3(mix(exp(-uFogP.x*gMk*L),exp(-dk*dk*L*L),uFogP.y));if(uSpec.x>0.0)t3.rg*=exp(-uSpec.xy*(uSpec.w*L));q=max(1.0-t3,0.15*q);}vec4 B=vec4('+[0.125,0.375,0.625,0.875].map(u=>(MILKY.top[0]+(MILKY.top[1]-MILKY.top[0])*u).toFixed(2)).join(',')+')-max(uFogW.x-o.y,0.0);'+ // B: how far under the eye each bottom is (under 0: over it)
    'float u=rd.y<0.0?min(rd.y,-1e-3):max(rd.y,1e-3);vec4 s=clamp(-B/u,0.0,L),i=step(0.0,B),e=exp(-k*s)-exp(-k*L);return dot(u<0.0?i*(t-e):mix(e,vec4(t),i),vec4(0.25))/q+0.4*exp(-max(uFogW.x-o.y-rd.y*min(L,60.0)-15.0,0.0)*0.045);}\n'+
    'vec3 fogVeil(vec3 o,vec3 rd,float L){vec3 sp=o+rd*smn(L,uFogW.w,'+VEIL_K.reach.toFixed(1)+');vec2 m0=(o.xz-uWmO)*'+WM_SCALE+'+0.5,m1=(sp.xz-uWmO)*'+WM_SCALE+'+0.5;vec4 w0=texture2D(uWaterMap,m0),w1=texture2D(uWaterMap,m1),f0=texture2D(uFloorMap,m0),f1=texture2D(uFloorMap,m1);'+
    'w0.rgb=mix(wopen(-o.y),w0.rgb,exp(-smx(o.y+f0.r*'+FM_SCALE.toFixed(1)+'-'+FLOOR_FREE.toFixed(1)+',0.0,'+VEIL_K.floor.toFixed(1)+')*'+(1/FLOOR_H).toFixed(5)+'));w1.rgb=mix(wopen(-sp.y),w1.rgb,exp(-smx(sp.y+f1.r*'+FM_SCALE.toFixed(1)+'-'+FLOOR_FREE.toFixed(1)+',0.0,'+VEIL_K.floor.toFixed(1)+')*'+(1/FLOOR_H).toFixed(5)+'));'+ // v11.177: the open water's colour eased (world.js WOPEN), the floor's say and the sample's reach with a knee (VEIL_K)
    'vec3 C0=bloomC(vec3(f0.ba,w0.a),f0.r*'+FM_SCALE.toFixed(1)+',uFogW.x-o.y),C1=bloomC(vec3(f1.ba,w1.a),f1.r*'+FM_SCALE.toFixed(1)+',uFogW.x-sp.y);w0.rgb=bloomTint(w0.rgb,C0);w1.rgb=bloomTint(w1.rgb,C1);'+
    'if(uMurk.x>0.0){float m0=('+MURK.cw.toFixed(3)+'+'+MURK.a.toFixed(3)+'*pow(C0.x+C0.y+C0.z+1e-4,'+MURK.p.toFixed(3)+')),m1=('+MURK.cw.toFixed(3)+'+'+MURK.a.toFixed(3)+'*pow(C1.x+C1.y+C1.z+1e-4,'+MURK.p.toFixed(3)+'));gMk=mix(1.0,clamp(mix(m0,m1,uFogP.z)*'+(1/(MURK.cw+MURK.a*Math.pow(MURK.ref,MURK.p))).toFixed(4)+','+MURK.min.toFixed(2)+','+MURK.max.toFixed(2)+'),uMurk.x);}else gMk=1.0;'+ // murk (v11.167, MURK above): the crops' attenuation over island water's, read by fogWater
    'vec4 wm=mix(w0,w1,uFogP.z);float y=mix(o.y,sp.y,uFogW.z);float yl=mix(y,o.y+rd.y*smn(L,'+DLIGHT.near.toFixed(1)+','+VEIL_K.near.toFixed(1)+'),uDeep.w);float dl='+DL_GLSL('yl')+';float sg=pow(max(dot(rd,uFogS.xyz),0.0),6.0);'+
    'vec3 tm=mix(vec3(1.0),uFogT.yzw,smoothstep(-40.0,0.0,y));vec3 gc=wm.rgb*tm;if(uMurk.y>0.0){vec3 bc=uSkD.xyz/vec3('+SKYC[4][4].map(v=>v.toFixed(3)).join(',')+');float gw=uMurk.y*'+GOLD.k.toFixed(2)+'*exp(-max(uFogW.x-yl,0.0)*'+(1/GOLD.d).toFixed(4)+')*clamp(1.0-bc.b,0.0,1.0)*clamp(uSkA.w*3.0,0.0,1.0);gw=min(gw,1.0);gc=mix(gc,bc*(dot(gc,vec3(0.25,0.62,0.13))/max(dot(bc,vec3(0.25,0.62,0.13)),1e-3)),gw);}'+ // v11.176 (world.js GOLD): the glow toward the luminary in the beam's colour near the surface
    'vec3 fc=(wm.rgb*tm+gc*uFogS.w*sg*dl)*uFogW.y*mix(0.3*'+DK_GLSL('y')+'+0.7*dl,dl,uDeep.w)*uFogT.x;'+ // the glow toward the luminary added in its own colour (gc; v11.176 — to v11.175 the water's: wm·tint·(1 + glow), which gc is with `golden water` off)
    'if(uSkF.w>0.0){float g0='+PLK.cmin.toFixed(3)+'*exp2(f0.a*'+PLK_ENC.toFixed(4)+'),g1='+PLK.cmin.toFixed(3)+'*exp2(f1.a*'+PLK_ENC.toFixed(4)+');fc+=vec3('+MILKY.col.map(v=>v.toFixed(2)).join(',')+')*uSkF.w*mix(smoothstep('+MILKY.gold[0].toFixed(2)+','+MILKY.gold[1].toFixed(2)+',g0),smoothstep('+MILKY.gold[0].toFixed(2)+','+MILKY.gold[1].toFixed(2)+',g1),uFogP.z)*milkW(o,rd,L);}'+ // a milky sea (v11.161, world.js MILKY): the water's own light in the top layer over rich gold, not scaled by the sky's — uSkF.w is E × the strength × the night (fx.js updateNightLights)
    'return fc;}\n'+ // v11.96: the chemocline's brown below -450 is gone with it (DEEP §2); it comes back as a basin's, by uniforms, when one is in the world (DEEP §9)
    // the water segment (v11.96: the chemocline's milky plate is gone from it with the -450 — DEEP §2; a basin's comes back by uniforms, DEEP §9): the veil by the two-population transmittance (uFogP.y the material's share); dn: the downward darkening from above; ck: the far cut, on the camera's segment only
    'vec3 fogWater(vec3 col,vec3 o,vec3 rd,float L,float Lv,float Ls,vec3 dn,float ck){vec3 fc=fogVeil(o,rd,Lv)*dn;'+
    'float dk=uFogA.w*gMk;float tr=mix(exp(-uFogP.x*gMk*L),exp(-dk*dk*L*L),uFogP.y)*ck;vec3 t3=vec3(tr);if(uSpec.x>0.0)t3.rg*=exp(-uSpec.xy*(uSpec.w*Ls));return mix(col,fc,1.0-t3);}\n'+ // v11.320: Lv the reach the veil's colour is read over — from the air the water the ray is in (the crossing to the fragment), not L, which from above is the whole ray and read the deep ocean's colour far under a shallow floor (the person's dark green at the shores, 11–12 Dec 2026) // v11.164: the transmittance by channel (world.js SPECTRAL) — the veil's curve for the blue, red and green lost faster over Ls, the metres of the ray in water (from above the refracted path through the point's depth, not L)
    'vec3 cropT(vec2 p){vec2 mc=(p-uWmO)*'+WM_SCALE+'+0.5;vec4 f=texture2D(uFloorMap,mc);return bloomTint(vec3(1.0),bloomC(vec3(f.ba,texture2D(uWaterMap,mc).a),f.r*'+FM_SCALE.toFixed(1)+',0.0));}\n'+ // the plankton's tint of the water at its surface over p: 1 in poor water. Every colour of the sea seen from above that is not the veil's own takes it: UPWELL's (v11.82.1), and the surface's body (v11.461, atmosphere.js SURF_BODY; the far sea's, horizon.js)
    'vec3 upDn(vec3 M,vec3 rd){return mix(vec3(1.0),vec3('+UPWELL.map(v=>v.toFixed(2)).join(',')+')*M,clamp(-rd.y,0.0,1.0));}\n'+ // the downward darkening from above (UPWELL) × M, the plankton's tint at the crossing point (cropT, v11.82.1)
    'vec3 seaUnder(vec3 cp,vec3 rd,float L,vec3 M){return fogVeil(cp,rd,L)*upDn(M,rd);}\n'+ // v11.291: the water under the surface where it hides the floor — what the fog chunk paints under a far point of the surface from above (the veil along the eye, darkened downward), for the surface's last stretch and the far sea (atmosphere.js SURF_MAT, horizon.js) to take as the column under them. To v11.290 they took the open ocean's (seaCol, one colour): over a lagoon or a bank that runs on past the far plane's 0.6, a dark line at the horizon over the shallows' green (the person, 7 Dec 2026)
    'vec3 haloL(vec3 o,vec3 rd,float L){vec3 a=vec3(0.0);for(int i=0;i<4;i++){vec4 c=uHaloC[i];if(c.w<=0.0)continue;vec4 p=uHaloP[i];vec3 m=p.xyz-o;float t=dot(m,rd);float h=sqrt(max(dot(m,m)-t*t,0.0)+c.w);'+
    'float R=p.w*'+HALO.reach.toFixed(2)+',H=sqrt(h*h+R*R);a+=c.rgb*((atan((L-t)/h)+atan(t/h))/h-(atan((L-t)/H)+atan(t/H))/H)*(1.0-smoothstep(0.35*p.w,p.w,h))*exp(-'+HALO.ext.toFixed(3)+'*length(m));}return a;}\n'+ // the halo (v11.166, HALO above): c.w, the core², keeps a ray through the lamp itself finite, and rounds it (v11.391); v11.177: the water lit by 1/r² − 1/(r²+R²), R = `reach` × the light's distance — the light's own range, so a ray to the dome gathers no more than one that ends on the floor beyond it
    // the air segment (v11.186: first the cloud — a cap the ray passes through, the deck round a camera inside it — toward the cloud's light; the radiation fog in a
    // caldera with the haze) then the boundary layer and the thin layers on the water integrated over the segment (MIST_GLSL, heights over the water level), glowing toward
    // the light; then the clear air by channel toward the sky in the ray's direction (v11.185: Rayleigh, world.js AIR.ray, over the air's 8 km scale height — to
    // v11.184 the radial fog, one transmittance, a Gaussian near term over clear air). fl: the far end's height over the flat frame's — the horizon pass drops its
    // vertices by the planet's curve (horizon.js), and a layer that follows the curve sees the fragment at its own height, not under the sea
    'float capFog(vec3 o,vec3 rd,float L,float fl);float poolFog(vec3 o,vec3 rd,float L);vec3 rainAir(vec3 col,vec3 o,vec3 rd,float L);\n'+ // the cloud as fog (v11.186): clouds.js appends them to the chunk (they read its cap list)
    'vec3 fogAir(vec3 col,vec3 o,vec3 rd,float L,float ck,float fl){float cy=o.y-uMistW.x,fy=cy+rd.y*L+fl;float tc=capFog(o,rd,L,fl);if(tc>0.0)col=mix(col,uCapC.rgb,1.0-exp(-tc));col=rainAir(col,o,rd,L);float mo=mistRay(cy,fy,L)+poolFog(o,rd,L);vec3 sf=skyFar(rd,cy);float hq=1.0-exp(-L*6.7e-5);col=mix(col,twiSide((uMistC.rgb+uMistL*(uMistC.w*pow(max(dot(rd,uFogS.xyz),0.0),6.0)))*mix(vec3(1.0),gGT,hq)+gGH*hq,rd.y,uSkE.y),1.0-exp(-mo));'+ // v11.374: the haze on the way glows at dusk as the sky behind it (skyFar leaves gGT, gGH), by how far it goes: the air near you is in the shadow by then, and an island stands dark before the glow
    'vec3 tr=exp(-uFogA.xyz*mistL(cy,fy-cy,L,1.0,'+(1/8000).toExponential(4)+'))*ck;return mix(col,sf,1.0-tr);}\n#endif'; // the far colour is the sky in the ray's direction with the haze to infinity (v11.45, skyFar), not uFogAC's constant: at the cut a fragment is the dome exactly, so the far sea, the kelp cards and the shore end in the sky behind them and the sea's edge is no longer a pale rim (WATER.md Part 3)

  // The two-segment fog (v11.42, WATER.md A and L). The medium is not the camera's: each ray is cut at the water where it crosses it, and
  // each part takes its own medium's fog — the water's veil over the part in water, the air's haze and mist over the part in air, the part
  // nearer the fragment applied first. So from above a stalk 300 m off at 4 m depth is gone into the water's colour (91%), not drawn crisp
  // through 53% of air haze and an 18% depth tint as it was (the person's third screenshot, 14 Sep: the forest readable to the horizon under
  // glass); the shallows clear over sand, the deep the upwelling blue (UPWELL); the lagoon and the open shelf differ from above as they do
  // from below; and a camera at the line sees air above the water and water below it in one frame — the split camera POLISH struck as a pass
  // is a plane test here. **From above, the water's part is fogged over the whole ray's length, not its own** (v11.42.1): the true ray refracts
  // at the surface and shows a compressed sliver of what is close under the exit point, which this geometry cannot draw; fogging the water part by
  // its own length (v11.42) let a stalk 200 m off and 5 m deep through 128 m of water against a bright surface veil — the person: "the fog goes away
  // once you leave the water", three stills of the forest crisp to the horizon from just above it. Over the whole length nothing under water is
  // seen further from above than from below, the two halves of a view at the line match, and near things stay clear either side. On top of that
  // the chop's scatter at grazing (SCAT). The water level: at the camera the wave itself (uFogAC.w, JS waveH); at a fragment within 3 m of the tide the same
  // wave sum per fragment (fogWaveH2 since v11.187: a raft's pad on a crest is *at* the surface, not 0.4 m above a plane, so it is seen through water whole),
  // else the mean level; the crossing is found against the level blended between the two. uFogP.w 0 (the surface mesh, FOG_PSURF) keeps the
  // whole ray in the camera's medium: its fragments are the boundary. The far cut (FOG_CUT_GLSL) closes the camera's segment only.
  // The ray from the fragment's own position (v11.177): d its length, rd its direction, per fragment. To v11.176 d was vFogDepth, the length at the vertices
  // interpolated, and rd the interpolated position over it — on a big triangle the position runs along the chord and the length does not, so rd came out short
  // by up to ~3% on the dome (a 24×12 sphere at 1.5 km), differently on each facet: the halo by the lamp (h from t), dirK, the sun's glow and the 260 m
  // sample point all moved by facet — the dome's latitude rings (one of them the horizon) and meridians as faint lines in the veil, and in the dark the own
  // light's glow a third weaker on the dome than on the floor in front of it: the world's edge (the person, 18 Nov 2026). horizon.js the same.
  C.fog_fragment='#ifdef USE_FOG\n{vec3 dv=vFogPos-uFogC;float d=length(dv);vec3 rd=dv/max(d,1e-3);float cy=uFogC.y,fy=vFogPos.y,wl=uFogAC.w;float ck=1.0'+FOG_CUT_GLSL+';'+
    'bool cu=cy<wl;vec3 cp,col=gl_FragColor.rgb;\n#ifdef FOG_WHOLE\nif(cu){col=fogWater(col,uFogC,rd,d,d,d,vec3(dirK(rd)),ck);col+=haloL(uFogC,rd,d);}else col=fogAir(col,uFogC,rd,d,1.0,0.0);\n#else\n'+ // FOG_WHOLE: the surface's own program (atmosphere.js). Its ray is never cut (FOG_PSURF, w 0), and to v11.476 it was asked all the same, at every pixel of the sea, how high the waves stand and where the shore is
    'bool sea=true;float lev=uFogW.x;if(abs(fy-uFogW.x)<3.0+3.0*max(uFogTC.y-1.0,0.0)){vec2 dw=waveDep(vFogPos.xz,uFogW.x);'+ARR_AT('vFogPos.xz')+'vec3 rc=fogReach(vFogPos.xz,uFogW.x,uFogTC.x,dw);sea=rc.z>0.5;vec2 lh=fogWaveH2(vFogPos.xz,uFogTC.x,max(abs(vFogPos.x-uFogC.x),abs(vFogPos.z-uFogC.z)),vec2(rc.x,dw.y));lev+=max(lh.x,lh.y)+rc.y;}else lev+='+WAVE_MEAN.toFixed(4)+';bool fu=sea&&fy<lev;float s=1.0;'+
    'if(uFogP.w>0.5&&cu!=fu){float den=cy-fy;if(abs(den)<1e-4)den=1e-4;float s0=clamp((cy-wl)/den,0.0,1.0);s=clamp((cy-mix(wl,lev,s0))/den,0.0,1.0);}'+
    'float dC=s*d,dO=d-dC;cp=uFogC+rd*dC;'+
    'if(cu){if(dO>0.0)col=fogAir(col,cp,rd,dO,1.0,0.0);col=fogWater(col,uFogC,rd,dC,dC,dC,vec3(dirK(rd)),ck);col+=haloL(uFogC,rd,dC);}'+
    'else{if(dO>0.0){float sc=smoothstep('+SCAT[0].toFixed(2)+'*uFogTC.y,'+SCAT[1].toFixed(2)+'*uFogTC.y,-rd.y);float ls=max(lev-fy,0.0)/sqrt(max(1.0-(1.0-rd.y*rd.y)*0.5653,0.25));float lw=min(ls,d),sh=smoothstep(0.0,'+SCAT_D.toFixed(1)+',lw);col=fogWater(col,cp,rd,mix(lw,d,sh),mix(dO,d,sh),lw,upDn(cropT(cp.xz),rd),mix(1.0,sc,sh)*ck);}col=fogAir(col,uFogC,rd,dC,1.0,0.0);}\n#endif\n'+ // v11.64: the air part takes no cut from above — the horizon tier (horizon.js) draws what lies past the far plane, so a fragment in air keeps its haze contrast to the plane instead of dissolving into the sky by FOG_CUT1 // the water part over the whole length d (v11.42.1), its transmittance scaled by the chop's scatter at grazing (sc, SCAT: 0 at the horizon) and the far cut; the cut closes the ray to the medium the *fragment* is in (v11.42.3): on a split ray the air part takes none, or the dome and the far floor past the cut came out the sky's horizon white under the water — the white backdrop from above
    'gl_FragColor.rgb=toneC(eyeC(col,uSkE.w),uSkD.w);}\n#endif'; // uSkE.w: the eye's gain (v11.159, atmosphere.js NIGHT_EYE; v11.162 eyeC, its colour too) — 1 by day; a world material with fog off misses it (only the dome and the horizon pass are, and they take it by hand)
  for(const k in THREE.ShaderLib){const u=THREE.ShaderLib[k]&&THREE.ShaderLib[k].uniforms;if(u&&u.fogColor){u.uFogP={value:FOG_P};u.uFogW={value:FOG_W};u.uFogS={value:FOG_S};u.uFogT={value:FOG_T};u.uMist={value:MIST_P};u.uMistC={value:MIST_C};u.uMistL={value:MIST_L};u.uMistW={value:MIST_W};u.uCap={value:FOG_CAP};u.uCapC={value:FOG_CAPC};u.uPool={value:FOG_POOL};u.uFogC={value:FOG_C};u.uFogR={value:FOG_R};u.uWaterMap={value:waterMap};u.uFloorMap={value:floorMap};u.uWmO={value:WM_O};u.uReach={value:RCH_T};u.uReachO={value:RCH_O};u.uArr={value:ARR_TX};u.uArrO={value:ARR_O};u.uArrC={value:ARR_C};u.uFogB={value:FOG_B};u.uSpec={value:FOG_SPEC};u.uDeep={value:DEEP_U};u.uMurk={value:FOG_MURK};u.uHaloP={value:HALO_P};u.uHaloC={value:HALO_C};u.uFogA={value:FOG_A};u.uFogAC={value:FOG_AC};u.uFogTC={value:FOG_TC};u.uSkA={value:FOG_SKA};u.uSkB={value:FOG_SKB};u.uSkC={value:FOG_SKC};u.uSkD={value:FOG_SKD};u.uSkE={value:FOG_SKE};u.uSkF={value:FOG_SKF};u.uSkG={value:FOG_SKG};u.uSkH={value:FOG_SKH};}if(u)u.uVig={value:VIG};}
  // Sunlight by the fragment's own depth (v8.4). sun.intensity is the surface value (atmosphere.js); the directional light
  // is scaled here by the daylight at the lit point's world height (the same 0.28..1 curve the fog and the ambient use),
  // so a floor 150 under a player at the surface is lit by 64% sun, not 100% — before this, everything was lit by the
  // daylight at the *player's* depth, and from just under the surface the massif's rocks 150 down were sunlit like reef
  // rock while the veil in front of them was dim: bright tops, black flanks, hard edges the fog could not soften. Point
  // lights (vents, the player's glow) are not touched: they are local. Lambert lights in the vertex shader (world height
  // from mvPosition and the fog's camera uniforms — this runs before fog_vertex, so vFogPos isn't set yet), Phong in the
  // fragment (vFogPos from the fog varying). Both need USE_FOG for the uniforms; a Lambert material with fog off gets the
  // plain sun. If a chunk doesn't match, it warns and the sun stays as it was.
  const SUNK_V='\n#ifdef USE_FOG\ndirectLight.color*='+DL_GLSL('(uFogC+uFogR*mvPosition.xyz).y')+'*'+SPEC_DOWN('(uFogC+uFogR*mvPosition.xyz).y')+';\n#endif\n';
  const SUNK_F='\n#ifdef USE_FOG\ndirectLight.color*='+DL_GLSL('vFogPos.y')+'*'+SPEC_DOWN('vFogPos.y')+';\n#endif\n';
  const reDir=/(getDirectional\w*\s*\(\s*directionalLights?\s*(?:\[\s*i\s*\])?\s*,\s*(?:geometry\s*,\s*)?directLight\s*\)\s*;)/g; // r187 (v11.218): getDirectionalLightInfo( directionalLight, directLight ), in the fragment for Lambert too
  let nv=0,nf=0;
  if(C.lights_lambert_vertex)C.lights_lambert_vertex=C.lights_lambert_vertex.replace(reDir,(m)=>{nv++;return m+SUNK_V;});
  if(C.lights_fragment_begin)C.lights_fragment_begin=C.lights_fragment_begin.replace(reDir,(m)=>{nf++;return m+SUNK_F;});
  if(T187?nf!==1:(nv!==1||nf!==1))console.warn('sun-by-depth: light chunks not as expected (lambert '+nv+', phong '+nf+'); the sun is lit by the player\'s depth');
  if(T187){const L0='float getDistanceAttenuation(',L1='return distanceFalloff;\n}',s=C.lights_pars_begin||'',a=s.indexOf(L0),b=s.indexOf(L1,a); // lightLegacy (v11.218): r128's point-light falloff
    if(a<0||b<0)console.warn('lightLegacy: getDistanceAttenuation not as expected; point lights fall off as r187\'s');
    else C.lights_pars_begin=s.slice(0,a)+'float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {\n\tif ( cutoffDistance > 0.0 && decayExponent > 0.0 ) return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );\n\treturn 1.0;\n}'+s.slice(b+L1.length);}
  // A dark point light is skipped (v11.238). The pool's lights and the own light are never taken out of the scene — a light count that changed would
  // recompile every program — so an unlit one stands at intensity 0, and three still worked all five through for every vertex (Lambert) and every
  // terrain pixel (Phong) only to add nothing: by day in the shallows all five are dark. A light whose colour (×intensity: three's uniform) is black
  // adds exactly 0, so the branch changes no value; it is the same for every vertex and pixel of a draw, which a GPU takes at the cost of one test.
  const rePt=/(for\s*\(\s*int\s+i\s*=\s*0\s*;\s*i\s*<\s*NUM_POINT_LIGHTS\s*;\s*i\s*\+\+\s*\)\s*\{)([\s\S]*?)(\n\t\}\n\t#pragma unroll_loop_end)/;let np=0;
  const ptSkip=k=>{const s=C[k];if(!s||!rePt.test(s))return;C[k]=s.replace(rePt,(m,a,b,c)=>{np++;return a+'\n\tif ( pointLights[ i ].color != vec3( 0.0 ) ) {'+b+'\n\t}'+c;});};
  ptSkip('lights_lambert_vertex');ptSkip('lights_fragment_begin');
  if(np!==(T187?1:2))console.warn('dark lights: light chunks not as expected ('+np+' point loops patched); every light is worked through');
})();
const hemi=new THREE.HemisphereLight(0x9fd6e0,0x101c1c,0.9);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff2d8,1.2);sun.position.set(SUN_POS[0],SUN_POS[1],SUN_POS[2]);scene.add(sun);
const plight=new THREE.PointLight(0x6fbfe0,0,40,2);scene.add(plight);

// Fixed pool of point lights. Chunks register light *sources*; each frame the nearest sources are
// mapped onto the pool. The light count never changes, so shaders never recompile mid-play.
const lightPool=[],lightSources=[];
for(let i=0;i<Q.lights;i++){const l=new THREE.PointLight(0xffffff,0,1,2);scene.add(l);lightPool.push(l);}
function assignLights(){
  const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
  for(const s of lightSources){const dx=s.x-cx,dy=s.y-cy,dz=s.z-cz;s.d=Math.sqrt(dx*dx+dy*dy+dz*dz)-s.distance*0.6;}
  lightSources.sort((a,b)=>a.d-b.d);
  for(let i=0;i<lightPool.length;i++){const l=lightPool[i],s=lightSources[i];if(s&&s.d<FAR){l.position.set(s.x,s.y,s.z);l.color.setHex(s.color);l.intensity=s.intensity*LI;l.distance=s.distance;}else l.intensity=0;}
  haloSet(0,plight);for(let i=1;i<4;i++)haloSet(i,lightPool[i-1]||null); // the halo's four (v11.166): the own light, then the pool's nearest
}
function haloSet(i,l){const k=(typeof FX!=='undefined'&&FX.halo?HALO.k*FX.haloK:0),j=i*4;if(!l||!(l.intensity>0)||!(k>0)){HALO_C[j+3]=0;return;}const p=l.position,c=l.color,e=l.intensity/LI*k;HALO_P[j]=p.x;HALO_P[j+1]=p.y-(i||player.fp?0:HALO.up);HALO_P[j+2]=p.z;HALO_P[j+3]=l.distance||40;HALO_C[j]=c.r*e;HALO_C[j+1]=c.g*e;HALO_C[j+2]=c.b*e;HALO_C[j+3]=i?HALO.core*HALO.core:HALO.own*HALO.own;} // never NaN into the arrays (r128 passes a typed array through only if its first element is a number)

// The through-water tint from above (v5–v11.41: every fragment under the water level mixed toward TINT_COL by 1−exp(−0.05·depth) when the camera
// was in air) is gone in v11.42: the two-segment fog paints the water's part of the ray instead, by path length and place (UPWELL is what is left of
// TINT_COL). uTint stays: x the water level now (LIGHT_GLSL reads it for the depth), y 1 when the camera is above the water, z the sky's light.
// `small` gives the material the small-thing fog (FOG_PS: a smaller far ghost) instead of the big-thing fog (FOG_P).
const tintU={value:new THREE.Vector4(0,0,1,0)};
// band: the tide's mark on rock (v10.3, the person's ask): the intertidal — the spring range ±TIDE_A1 — is a dark olive film (a
// mat of what lives between the tides: the film the cones and crusts sit in), bleached pale above it in the spray zone, and the
// rock just above the water *now* is darker, wet (the line walks with the tide). By world height in the fragment (vWy), so a
// block through the surface reads its band at 1 m. Strength 0..1 per material: rock 1, the terrain 0.7 (the sand of
// the flats and the passes gets the wet mark, less of the film).
const BAND_GLSL=b=>'{float y=vWy;float it=smoothstep('+(-TIDE_A1-1.1).toFixed(2)+','+(-TIDE_A1+0.9).toFixed(2)+',y)*(1.0-smoothstep('+(TIDE_A1-0.3).toFixed(2)+','+(TIDE_A1+0.9).toFixed(2)+',y));'+
  'float sp=smoothstep('+(TIDE_A1-0.3).toFixed(2)+','+(TIDE_A1+0.7).toFixed(2)+',y)*(1.0-smoothstep('+(TIDE_A1+1.7).toFixed(2)+','+(TIDE_A1+3.5).toFixed(2)+',y));'+
  'float wt=smoothstep(uTint.x-0.3,uTint.x+0.2,y)*(1.0-smoothstep(uTint.x+0.4,uTint.x+1.6,y));'+
  'gl_FragColor.rgb*=mix(vec3(1.0),vec3(0.58,0.64,0.52),it*'+b.toFixed(2)+');gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*1.25+vec3(0.06),sp*'+(0.55*b).toFixed(2)+');gl_FragColor.rgb*=1.0-'+(0.3*b).toFixed(2)+'*wt;}';
// ---------- the light (v11.13, POLISH.md pass A): caustics and the sun's shadows of bodies, in every tinted material's fragment ----------
// Fill is nearly free here and vertices are the frame (AUDIT: four times the pixels cost 0.4 ms), so the light is done per fragment
// in the shaders that already exist, from what every fragment already carries under USE_FOG: vFogPos (the world position), uFogC
// (the camera), uFogS.xyz (the luminary), uFogT (the sky's light), uTint.x (the water level now).
// The flat face normal is cross(dFdx, dFdy) of the world position — what the terrain's flat shading already does.
// Caustics (v11.35, redone from the 13 Sep effects audit; DESIGN The light): derived, not painted. The web on a floor is the sun
// focused by the surface's curvature — the Jacobian of the map from a surface point to where its refracted ray lands, J = I − d·c·H
// (d the depth, c = 1 − 1/1.33 the paraxial refraction factor, H the surface height's Hessian), and the irradiance is 1/|det J|:
// mean 1 over the floor by construction, so light is redistributed and never added (v11.13's was a gain, 1 + 1.3·k, and blew the
// sand to white). The swell (WAVES) can't do it: its shortest wave (L 6, A 0.06) has a focal length of ~60 m, so it never focuses in
// the top 30 m; the web comes from the wind's ripples, 1–3 m, which the surface mesh can't hold anyway (it fades waves under seven
// samples a wavelength). So CAU_RINGS is that ripple layer, living only in the light: Q.cau rings of trains round WIND_A, baked at boot (v11.36, below), each ring at its own
// deep-water speed (√(g k), as WAVES), amplitude by uChop (a calm goes glassy and the web dies — true). The surface point read is the
// one the fragment's beam came through (up the refracted sun, uSunW, by d), the Hessian is analytic (−A k² sin · dir⊗dir per train),
// each train blurred by the sun's disc and the beam's scatter at depth (CAU_SUN; the contrast fades by wavelength, the mean stays 1), and the result is
// a line where the focus reaches CAU_T (a soft step of CAU_SOFT either side, ×CAU_HI; two tones, pale lines on the floor and nothing
// else — v11.35.2–3) — then applied as 1 + cau·(I − 1) (cau = LIGHT_K.x, 1 physical; the readout's t-y) by the beam's share (uSunW.w), by
// and by whether the beam reaches this face at all (the shadows' nl rule, v11.34.1: clamp(dot(fn, sun)·2.5)).
// Nothing at the surface itself (d·c·H → 0 gives I → 1 on its own); wd gates the block to under water.
// Shadows (v11.23, the second pass): one low-resolution shadow map along the sun, rendered by three's own depth pass (sun.castShadow)
// and read by hand in every tinted fragment from the world position — never through three's receiveShadow (r128 keys a material's
// program on it and shares one program per material, so a mixed scene would be a lottery; here nothing "receives" as far as three
// knows and every fragment samples uShMap itself). The map is an orthographic box SHM_R either side of a point ahead of the camera,
// SHM_D deep both ways along the light, its texels snapped so the shadows don't crawl as the camera moves, its up vector north (the
// sun's and the moon's tracks lie east–west over the zenith, so the box never spins). Under water the light — and the Lambert key
// with it — is the refracted sun (uSunW), in air the true one, blended by the crossing (medK); under cloud the key rises toward the
// zenith and the shadows fade with the beam's share (uSunW.w), as the caustics do. Per fragment: the map coordinate (a mat4), one
// centre tap for the caster's distance, then four taps on a rotated square whose radius widens 5% a metre from the caster (a
// penumbra), each tap faded by that distance (35 m under water — scattering — 300 in air), the box's edge faded over its outer 7%.
// The casters are the creatures' meshes (castShadow, creatures_ai.js spawn; the nearest Q.casters bodies by size each frame,
// updateShadow) and the player's — in first person the body wears a ghost material that writes nothing but still casts, so your own
// shadow is under you. Nothing else casts: the flora, the rock and the terrain are lit by their build-time occlusion (below).
// LIGHT_FX false strips the whole light block (the fallback if the GLSL ever fails: everything tinted goes black or magenta at boot,
// since warmShaders compiles it all).
const LIGHT_FX=true;
const SUN_W=new Float32Array([0,1,0,0]); // the sun under water: xyz the refracted direction toward it, w the beam's share of the light (atmosphere.js updateSky)
const LIGHT_K=new Float32Array([SEA_FOG.cau,SEA_FOG.shd]); // caustic contrast (1 physical, v11.35), shadow strength: the readout's tuner moves them (main.js); the effects list zeroes them (effects.js)
const lightKU={value:LIGHT_K};
// the ripple layer the caustics are focused by (v11.35; baked v11.36). Six sines gave dots or stripes — the sea is a random field, and a
// net (connected fold lines round cells) needs a broadband one. The Hessian is linear in the trains and trains of one wavelength share
// one frequency (dispersion), so a ring of CAU_DIRS trains at that wavelength, random phases, directions within ±CAU_SPREAD of the
// wind, is baked once at boot into two tiles — the sin and cos parts of (Hxx, Hxy, Hzz), since sin(k·x − ωt + φ) = sin(k·x+φ)cos ωt −
// cos(k·x+φ)sin ωt — and the fragment recovers the exact field at any time from two taps and one sincos a ring. The wave vectors sit
// on the CAU_TILE lattice (k = 2π n / T) so the tile wraps; a ring is the lattice vectors whose wavelength lies within ±18% of its own.
// CAU_RINGS: [wavelength m, amplitude m per train at full chop]; Q.cau rings are used, longest first (5 high, 3 low). Bytes, ±CAU_HMAX.
const CAU_RINGS=[[8.0,0.076],[4.0,0.038],[2.0,0.019],[1.0,0.0095],[0.5,0.0048]],CAU_DIRS=8,CAU_SPREAD=1.2,CAU_TILE=40,CAU_N=384,CAU_HMAX=1.2; // v11.39 (PLANET, decided 14 Sep): a wind sea and nothing else — constant steepness ak 0.06 across the rings (8 m at 7.6 cm down to 0.5 m at 5 mm), which puts the
// curvature in the short waves: a fine fast web in the top few metres, metre cells at 5–10, 2 m at 10–15, soft 4 m patches by 20, each ring folding at its own
// depth and the sun's disc and the beam's diffusion taking the short ones first. The person chose believability over size ("even if it means smaller caustics");
// there is no film on this sea and no stated stylisation. v11.38 had 8 m down to 1 at equal curvature (a filmed sea, in effect); v11.37: ×2.5 in wavelength, and the amplitudes ∝ L² — equal curvature a ring — so the 5 m ring is an equal partner and the cells come out at its scale (the person, 14 Sep: cells of a metre are "tiny blobs" in a world whose grain is a 4 m facet and a 3 m animal; constant steepness, the physics of a wind sea, puts the curvature in the shortest waves and gives the fine web of a snorkel, which is what he did not want). The 0.7 m ring is a trace of that fine web in the top few metres
// the gusts (v11.37): a second tile, value noise at CAU_GUST[0] m, modulates the rings' amplitude by 1 − CAU_GUST[1]·(1 − n) — patches of strong net and patches of calm, as a gusty wind ripples a sea in patches, instead of one texture over the whole floor (the person's five shots of v11.36.1: "the same density everywhere")
const CAU_GUST=[110,0.75],CAU_GN=64;
// The de-res (v11.40, PIXEL.md pass A): in pixel mode every tinted surface's colour is constant over a cell of a texel grid fixed to the thing it is on —
// the world for the ground (TERRAIN_MAT, the landmarks' MATLM: grid 'world'), the body for an animal (object space × the object's scale), the instance for a
// plant or a placed rock or structure (instance space × its scale, read before the sway so the texels ride the blade). The light's blocks (CAU_PX) are the
// same size as the world's texel, so PIX_T is the one knob. PIX_TB: the bodies' texel (decided 14 Sep: 0.15). PIX_TONES: levels a channel is posterised to
// after the snap, so a gradient over a body reads as bands of tone, as pixel art does. The fragment cannot re-run the vertex stage, but within a facet every
// interpolated quantity is linear, so it extrapolates its own colour to the cell's centre with screen-space derivatives (PIX_GLSL, exact for a linear
// interpolant; the flat-shaded terrain's light is constant over a facet anyway). The cell is a column along the face's dominant axis — the xz grid on a floor,
// yz or xy on a wall — the three-way pick a Minecraft block makes; the centre is moved along the face's plane so it stays on the surface. The fog stays
// continuous (decided: water is not a surface); the caustic and the shadows snap themselves (v11.38). Off, the whole thing is one uniform test.
// v11.41.1: its own switch, `texels` (uTex, texU) — the person wants the textures with the smooth light too, so the light's blocks (uPix) and the texels are separate rows on the effects list.
const PIX_T=0.3,PIX_TB=0.15,PIX_TONES=16; // the world's texel m (= CAU_PX), the bodies' texel m, tone levels per channel
const CAU_SUN=0.02,CAU_T=3.0,CAU_SOFT=0.5,CAU_HI=1.5,CAU_D=30,CAU_DARK=0.35,CAU_SWELL=4,CAU_FAR=[30,70],CAU_PX=PIX_T,CAU_STEP=0;
// CAU_DARK (v11.39, PLANET decided 14 Sep: light is moved, not made): the cells of the net — where the surface defocuses, 1/|det J| < 1 — are darkened by
// CAU_DARK·(1 − I), so what the lines add the cells give back; test/caustic.js prints the mean of the drawn factor, ~1 at the depths the net is drawn
// CAU_SOFT 0.5 (v11.38.1; was 1.2): a wide step painted weak focus — a calm gust, a fold seen off its line — as broad faint smears beside crisp lines (the
// person: "arbitrary thin and blurry zones"); softness belongs to depth, not to the local strength. CAU_D: the beam's diffusion by scatter, a contrast fade
// exp(−d/CAU_D) on top of the sun-disc blur (which sets the cells' size) — the person had a clear net at 73 m; real caustics are gone by 25–30 m in clear water.
// Two versions of the light, one switch (v11.38, the person's ask: keep the pixel style and the high-resolution one, and compare): uPix (effects.js 'pixel light',
// pixU). Pixel: the caustic in CAU_PX blocks with a hard step, and the shadows snapped to the same world grid with a hard edge — one grain for both systems.
// Smooth: no snap, and a wide soft step (CAU_SOFT) for the caustic and the four-tap penumbra for the shadows — the OG's broad sweeping patches over the
// baked structure. The snapped point is moved along the face's plane (dy = −(fn.x·dx + fn.z·dz)/fn.y), so it stays on the surface and a slope takes no acne;
// a face steeper than ~72° (|fn.y| < 0.3) is not snapped.
const pixU={value:1},texU={value:0},texLU={value:0},windOffU={value:new THREE.Vector2(0,0)}; // uWindOff: the wind's integral (K.windOff, atmosphere.js) modulo the gust tile, for the gusts' drift (v11.39) // v11.37: CAU_SUN back to 0.02 — 0.03 left every floor past ~18 m dark (the person: "nothing in the kelp forest"); CAU_PX 0.3, lines two or three blocks wide at these scales // the beam's angular spread rad (v11.35.2: the sun's half-degree disc plus forward scatter; a ring's contrast at depth d falls by exp(-2(pi d CAU_SUN/L)^2), so the deep is the long rings' alone); the focus a line needs (1/|det J| at or over CAU_T; v11.36: 3 — a fold line is thin only where |det| is small, 1.5 was fat worms over a third of the floor) and the half-width of the step to it (v11.35.3: a hard two-tone at 40 cm read as a print); the line's brightness; how many of WAVES, longest first, the ripples ride; the fade from the eye per ring, in wavelengths
const CAU_TEX=[];let CAU_GTEX=null;
// the de-res fragment (v11.40; the reasoning at PIX_T): the grid-space tangent basis gx, gy from the varying, the cell centre's offset d put on the face's
// plane along its dominant axis, the 2×2 solve for the screen offset (a, b) that moves by d, the colour extrapolated there and posterised. det guards a
// face seen edge-on (nothing to extrapolate along). `grid` 'world' sizes the cell PIX_T; otherwise PIX_T for an instance and PIX_TB for a body.
// The pattern in the texel (v11.41, PIXEL.md pass B): a tone step per cell from a hash of the cell's index, ±PIX_GRAIN weighted by the material's
// class (PIX_CLASS: sand heavy, rock and the plants lighter, a body by half), and the class's own mark — rock: the grain on clumps of PIX_ROCK_CLUMP
// cells (v11.41.1; a stratum every 1.2 m of world height was rings round every boulder — binned by the person); a blade or a card: a vein, a darker line every PIX_VEIN[0] cells across the growth axis; the terrain: sand grain heavy,
// rock grain light, told apart by the vertex colour's luminance (the terrain colours by substrate); a body: its coat's pattern (creatures_spec.js
// PATTERNS, by clade unless the spec says — the person's rule, PIXEL.md Decided 5), carried per vertex as aPat (kind, cells per period, tone) on
// the body's own geometry, drawn in body space: stripes are bands along z (every creature faces +z), spots hashed clusters of scale² cells at a
// threshold, plates a coarser grid with a darker seam, scales the same grid with every other row offset by half. Applied after the posterise as
// one multiplier, so the grain is a step of tone and not quantised away. The chosen cell is the column along the face's dominant axis (pass A),
// so the pattern is read on the two axes across it (cid) and the across-growth index (ca) is the one not the growth axis.
const PIX_GRAIN=0.06,PIX_CLASS={terr:[0.6,1.0],rock:0.7,plant:0.4,blade:0.4,card:0.4,body:0.5},PIX_ROCK_CLUMP=3,PIX_VEIN=[3,0.08]; // the tone step; the grain weight per class (terr: [rock, sand] by luminance); rock's grain hashed on clumps of n cells (v11.41.1: the person wanted it "much more coarse"); a vein every n cells across by this much
const PIX_CLS_GLSL=cls=>(cls==='terr'?'\n#ifdef USE_COLOR\nfloat pw=mix('+PIX_CLASS.terr[0].toFixed(2)+','+PIX_CLASS.terr[1].toFixed(2)+',smoothstep(0.3,0.6,dot(vColor.rgb,vec3(0.3,0.5,0.2))));\n#else\nfloat pw='+PIX_CLASS.terr[1].toFixed(2)+';\n#endif\n':'float pw='+(PIX_CLASS[cls]||0).toFixed(2)+';')+
  'float tn=(floor(ph*3.0)-1.0)*'+PIX_GRAIN.toFixed(3)+'*pw;'+
  (cls==='rock'?'ph=fract(sin(dot(floor(cid/'+PIX_ROCK_CLUMP.toFixed(1)+'),vec2(12.9898,78.233)))*43758.5453);tn=(floor(ph*3.0)-1.0)*'+PIX_GRAIN.toFixed(3)+'*pw;':'')+
  (cls==='blade'||cls==='card'?'if(mod(ca,'+PIX_VEIN[0].toFixed(1)+')<0.5)tn-='+PIX_VEIN[1].toFixed(3)+';':'')+
  (cls==='body'?'float pk=vPat.x,psc=max(vPat.y,1.0),pto=vPat.z;'+
    'if(pk>0.5&&pk<1.5){if(mod(floor(ci.z/psc),2.0)<0.5)tn-=pto;}'+
    'else if(pk<2.5){if(fract(sin(dot(floor(cid/psc),vec2(41.17,7.31)))*23758.545)<0.3)tn-=pto;}'+
    'else if(pk<3.5){vec2 pm=mod(cid,psc);if(pm.x<0.5||pm.y<0.5)tn-=pto;}'+
    'else if(pk<4.5){float prow=floor(cid.y/psc);float pcx=cid.x+(mod(prow,2.0)<0.5?0.0:floor(psc*0.5));if(mod(cid.y,psc)<0.5||mod(pcx,psc)<0.5)tn-=pto;}':'');
const PIX_GLSL=(grid,cls)=>'if(uTex>0.5){vec3 gx=dFdx(vGrid),gy=dFdy(vGrid);float xx=dot(gx,gx),xy=dot(gx,gy),yy=dot(gy,gy),det=xx*yy-xy*xy;if(det>1e-4*xx*yy){'+(grid==='world'?'float pt='+PIX_T.toFixed(3)+';':'\n#ifdef USE_INSTANCING\nfloat pt='+PIX_T.toFixed(3)+';\n#else\nfloat pt='+PIX_TB.toFixed(3)+';\n#endif\n')+
  'vec3 nn=cross(gx,gy),an=abs(nn);vec3 ci=floor(vGrid/pt);vec3 d=(ci+0.5)*pt-vGrid;vec2 cid;float ca;if(an.y>=an.x&&an.y>=an.z){d.y=-(nn.x*d.x+nn.z*d.z)/nn.y;cid=ci.xz;ca=ci.x;}else if(an.x>=an.z){d.x=-(nn.y*d.y+nn.z*d.z)/nn.x;cid=ci.yz;ca=ci.z;}else{d.z=-(nn.x*d.x+nn.y*d.y)/nn.z;cid=ci.xy;ca=ci.x;}'+
  'float bx=dot(gx,d),by=dot(gy,d),a=(yy*bx-xy*by)/det,b=(xx*by-xy*bx)/det;vec3 lt=vec3(1.0),c0=gl_FragColor.rgb;if(uTexL<0.5){vec3 alb=max(diffuseColor.rgb,vec3(0.002));lt=c0/alb;c0=alb;}c0+=a*dFdx(c0)+b*dFdy(c0);float bdx=mod(cid.x,2.0),bdy=mod(cid.y,2.0),bd=0.125+0.5*bdx+0.75*bdy-bdx*bdy;c0=floor(clamp(c0,0.0,1.0)*'+(PIX_TONES-1).toFixed(1)+'+bd)/'+(PIX_TONES-1).toFixed(1)+';'+
  'float ph=fract(sin(dot(cid,vec2(12.9898,78.233)))*43758.5453);'+PIX_CLS_GLSL(cls)+'gl_FragColor.rgb=c0*(1.0+tn)*lt;}}';
// The light in the texel (v11.41.2). The person's v11.41.1 screenshots: the ground's light — the player's own point light, the sun's falloff — is a smooth
// ramp per vertex, and sixteen tones turn a ramp into level rings that travel with the player ("like light sources glow with rigid contours … reminds
// me of Morrowind", whose vertex lighting banded the same way). So by default the fragment splits what it has: the albedo is diffuseColor.rgb (the
// vertex colour times the material's, in scope at fog_fragment in r128's Lambert and Phong), the light is what is left after dividing it out; the albedo
// alone is extrapolated to the cell, posterised and grained, and the smooth light multiplies back — colour in cells, light continuous, countershade
// still banded since it is in the vertex colour. `banded light` on the effects list (uTexL, texLU) is the v11.41 look, kept to compare.
// v11.41.3: the person on the smooth light — "rainbow sherbet", the ground's colour patches frozen and the light no longer read as light. So the posterise is
// dithered instead: a 2×2 Bayer offset per cell (bd: 1/8, 5/8, 7/8, 3/8 on the cell's parity) in place of the half-step rounding, in both modes — a tone
// boundary becomes a checkered band of cells instead of a rigid contour, the way pixel art has always drawn a gradient. Banded light is the default again.
// the grid varying (vertex): the position before the model and instance matrices, read at begin_vertex (before the sway, the collapse, the wave), scaled
// to metres by the object's and the instance's scale; 'world' takes the world position instead so the cells' terrain and the far terrain share one grid
const PIX_GRID_V=grid=>grid==='world'?'vGrid=(modelMatrix*wpp).xyz;':'vGrid=pGrid*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));\n#ifdef USE_INSTANCING\nvGrid*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));\n#endif\n';
(function(){ // the bake: for each ring, the lattice vectors in its band, one train per direction bin within the spread, then the tiles
  const rng=mulberry(1717),T=CAU_TILE,N=CAU_N,nmax=Math.ceil(T/CAU_RINGS[CAU_RINGS.length-1][0]*1.25)+1,R=Math.min(Q.cau,CAU_RINGS.length);
  const mk=d=>{const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;t.clone=function(){return this;};return t;};
  // v11.214 (wcache.js): the tiles from the world cache when it holds as many rings as this tier draws (a ring's draws follow the earlier rings', so the
  // first R of five are a three-ring bake's), else baked as always and kept; the gust tile with them
  const cm=wcMeta('cau'),G0=CAU_GN;
  if(cm&&cm.rings>=R&&wcBuf('cauGust')&&wcBuf('cauGust').byteLength===G0*G0*4){let ok=true;for(let r=0;r<R;r++)if(!wcBuf('cauS'+r)||!wcBuf('cauC'+r)||!wcBuf('cauG'+r)||wcBuf('cauS'+r).byteLength!==N*N*4)ok=false;
    if(ok){for(let r=0;r<R;r++){const e=cm.ring[r];CAU_TEX.push({L:e.L,w:Math.sqrt(9.8*TAU/e.L),n:e.n,s:mk(new Uint8Array(wcBuf('cauS'+r))),c:mk(new Uint8Array(wcBuf('cauC'+r))),g:mk(new Uint8Array(wcBuf('cauG'+r))),sm:e.sm});}
      {const t=new THREE.DataTexture(new Uint8Array(wcBuf('cauGust')),G0,G0,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;t.clone=function(){return this;};CAU_GTEX=t;}
      WC.hit.cau=true;wcKeep('cau',null,cm);for(let r=0;r<cm.rings;r++)for(const k of ['cauS','cauC','cauG'])wcKeep(k+r,wcBuf(k+r));wcKeep('cauGust',wcBuf('cauGust'));return;}}
  const kept=[];
  for(let r=0;r<R;r++){const L=CAU_RINGS[r][0],A0=CAU_RINGS[r][1],trains=[];
    const bins=new Array(CAU_DIRS).fill(null);
    for(let nx=-nmax;nx<=nmax;nx++)for(let nz=-nmax;nz<=nmax;nz++){const nn=Math.hypot(nx,nz);if(nn<0.5)continue;const l=T/nn;if(Math.abs(l/L-1)>0.18)continue;
      let a=Math.atan2(nz,nx)-WIND_A;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>CAU_SPREAD)continue;
      const b=Math.min(CAU_DIRS-1,Math.floor((a+CAU_SPREAD)/(2*CAU_SPREAD)*CAU_DIRS)),err=Math.abs(l/L-1);if(!bins[b]||err<bins[b].err)bins[b]={nx:nx,nz:nz,a:a,err:err};}
    for(const b of bins)if(b){const k=TAU*Math.hypot(b.nx,b.nz)/T,dx=b.nx/Math.hypot(b.nx,b.nz),dz=b.nz/Math.hypot(b.nx,b.nz),A=A0*(0.6+0.4*Math.cos(b.a))*(0.7+0.6*rng());trains.push({kx:TAU*b.nx/T,kz:TAU*b.nz/T,c:-A*k*k,dx:dx,dz:dz,ph:rng()*TAU});}
    const S=new Uint8Array(N*N*4),C=new Uint8Array(N*N*4),G=new Uint8Array(N*N*4),q=127.5/CAU_HMAX;
    let sm=0;for(const w of trains){sm+=Math.abs(w.c)/Math.hypot(w.kx,w.kz);w.ak=-w.c/Math.hypot(w.kx,w.kz);} /* v11.148: a train's slope amplitude (ak) once — to v11.147 taken, with its Math.hypot, at each of the tile's texels for every train: a third of a second of the boot; the tiles' bytes the same */sm=Math.max(sm,1e-4);const qg=127.5/sm; // the ring's slope scale: Σ A·k (|c| = A k², over k) — the gradient tile's full range (v11.46)
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+0.5)/N*T,z=(j+0.5)/N*T;let sxx=0,sxy=0,szz=0,cxx=0,cxy=0,czz=0,gsx=0,gsz=0,gcx=0,gcz=0;
      for(const w of trains){const p=x*w.kx+z*w.kz+w.ph,sp=Math.sin(p),cp=Math.cos(p),s=sp*w.c,c=cp*w.c,ak=w.ak;sxx+=s*w.dx*w.dx;sxy+=s*w.dx*w.dz;szz+=s*w.dz*w.dz;cxx+=c*w.dx*w.dx;cxy+=c*w.dx*w.dz;czz+=c*w.dz*w.dz;gsx+=sp*ak*w.dx;gsz+=sp*ak*w.dz;gcx+=cp*ak*w.dx;gcz+=cp*ak*w.dz;}
      const o=(j*N+i)*4;S[o]=clamp(sxx*q+127.5,0,255);S[o+1]=clamp(sxy*q+127.5,0,255);S[o+2]=clamp(szz*q+127.5,0,255);S[o+3]=255;C[o]=clamp(cxx*q+127.5,0,255);C[o+1]=clamp(cxy*q+127.5,0,255);C[o+2]=clamp(czz*q+127.5,0,255);C[o+3]=255;
      G[o]=clamp(gsx*qg+127.5,0,255);G[o+1]=clamp(gsz*qg+127.5,0,255);G[o+2]=clamp(gcx*qg+127.5,0,255);G[o+3]=clamp(gcz*qg+127.5,0,255);} // the gradient tile (v11.46, the glitter): the slope's sin part (rg) and cos part (ba) of the same trains — h = Σ A sin(p − ωt), so ∇h = Σ A k dir (cos p cos ωt + sin p sin ωt)
    CAU_TEX.push({L:L,w:Math.sqrt(9.8*TAU/L),n:trains.length,s:mk(S),c:mk(C),g:mk(G),sm:sm});kept.push({L:L,n:trains.length,sm:sm});wcKeep('cauS'+r,S.slice());wcKeep('cauC'+r,C.slice());wcKeep('cauG'+r,G.slice());}
  wcKeep('cau',null,{rings:R,ring:kept});
  {const G=CAU_GN,D=new Uint8Array(G*G*4),sc=CAU_GUST[0];for(let j=0;j<G;j++)for(let i=0;i<G;i++){const o=(j*G+i)*4;let v=0,w=0;for(let k=0;k<3;k++){const f=1<<k;v+=fbm(((i/G)*f%1)*sc*0.035+40,((j/G)*f%1)*sc*0.035+70,2)/f;w+=1/f;}v=clamp((v/w-0.5)*4.0+0.5,0,1);D[o]=D[o+1]=D[o+2]=Math.round(v*255);D[o+3]=255;}
    const t=new THREE.DataTexture(D,G,G,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;t.clone=function(){return this;};CAU_GTEX=t;wcKeep('cauGust',D.slice());} // the gust tile: three octaves of the world's value noise, wrapped by taking each octave's coordinate mod 1 of the tile (a seam per octave that the blur hides), stretched to fill 0..1
})();
// The tiles as one texture array (v11.187, WebGL2): the ten a tinted material sampled (each ring's S and C, layers 2i and 2i+1) under one sampler, the same
// bytes, wrap and filter, so the same caustic — and nine of WebGL's sixteen texture units a fragment shader may use come free (the tinted materials were at
// sixteen: v11.81's third map failed every compile), one of them now the flora's vertex data (VPULL_GLSL). WebGL1 keeps the ten (CAU_TEX[i].s, .c).
const CAU_ARR=(function(){const ArrT=/** @type {any} */(THREE).DataArrayTexture||THREE.DataTexture2DArray; /* v11.215 (three.js-ready): renamed in r138 */if(!GL2||!CAU_TEX.length||!ArrT)return null;const N=CAU_N,L=CAU_TEX.length*2,D=new Uint8Array(N*N*4*L);
  CAU_TEX.forEach((r,i)=>{D.set(r.s.image.data,(2*i)*N*N*4);D.set(r.c.image.data,(2*i+1)*N*N*4);});
  const t=new ArrT(D,N,N,L);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;t.clone=function(){return this;};return t;})();
const cauTap=(k,i,uv)=>CAU_ARR?'texture(uCauA,vec3('+uv+','+(2*i+(k==='C'?1:0)).toFixed(1)+'))':'texture2D(uCau'+k+i+','+uv+')'; // a ring's S or C tile at uv, from the array or its own texture
// The ripples' slope at a surface point, for the glitter (v11.46, WATER.md F): the same trains the caustic is drawn from — "the ripple layer that lives only in the
// light" (PLANET, 14 Sep) — read as a gradient from the tiles' rg/ba parts at the ring's phase, carried by the swell as the caustic's are, gusted by the same
// patches (cat's paws are exactly what glitter shows), each ring faded where its wavelength is under a few pixels (RIP_FAR: the caustic's own CAU_FAR, in
// metres of distance per metre of wavelength). The surface's fragment tilts the normal the *specular* sees by it (GLIT_K), and nothing else: the reflected sky
// and the Fresnel keep the facet, the mesh holds no ripples. Uniforms bound by SURF_MAT: uCauR<i>, uCauG, uWindOff, uChop.
const RIP_FAR=[30,70],GLIT_K=1.0;
const RIP_CAP=[[0.22,0.10,-0.5],[0.15,0.09,0.3],[0.11,0.08,0.9]]; // slopes to a Cox–Munk rms of ~0.16 rad at 7 m/s (the first cut at half this left the lobe whole: one grey oval per near facet, seen) // the capillary ripples (v11.46): [wavelength m, slope rad, direction off the wind] — the cm-scale roughness a 7 m/s wind raises on every wave, which the caustic's rings stop short of (0.5 m: the net's scale) and which is what makes a sea *sparkle* rather than sheen; analytic in the fragment with the capillary dispersion (σ/ρ 7.4e-5), each faded where its phase turns more than ~1 rad a pixel, so they live within ~10 m of the eye, where the rings' smooth slopes gave one soft oval per facet (seen). Wind-scaled by uChop like the rings
const RIP_BEND=22; // rad of a capillary's phase a unit of the ripples' slope (v11.386). To v11.385 the three trains were straight for ever and their crossings a lattice of dots near the eye, hidden while the glint was grey
const RIP_PARS=CAU_TEX.map((r,i)=>'uniform sampler2D uCauR'+i+';').join('')+'uniform sampler2D uCauG;uniform vec2 uWindOff;';
function ripGLSL(name,caps){let s='vec2 '+name+'(vec2 wp,float dist,float ct){vec2 ps=wp;'; // caps: with the capillary trains (the glitter's ripSlope) or the rings alone (ripSlopeR, v11.51: the underside's refraction — a capillary 0.11–0.22 m long is 4–8 px from 17 m and shifts the image by more than that, so the sky folded into an interlace of stripes; the rings are 0.5 m and up and shift it by a fraction of themselves)
  s+='vec2 swo;float sdo;{'+swGLSL('ps',false)+'swo=pw-ps;sdo=sd;}'; // the wind sea's warp here (world.js SEA_WARP): its waves carry the ripples as the surface draws them
  for(let i=0;i<CAU_SWELL;i++){const w=WAVES[i];s+='ps+=vec2('+w.dx.toFixed(5)+','+w.dz.toFixed(5)+')*('+w.A.toFixed(3)+(w.L<20?'*min(uChop,1.0)':'')+galeGLSL(w,'uChop')+'*sin((dot(ps'+(w.L<20?'+swo':'')+',vec2('+w.dx.toFixed(5)+','+w.dz.toFixed(5)+'))'+(w.L<20?'':wswOf(w,'sdo',''))+')*'+w.k.toFixed(5)+'-'+w.w.toFixed(5)+'*ct+'+w.ph.toFixed(4)+'));';}
  s+='vec2 cu=ps*'+(1/CAU_TILE).toFixed(6)+';float gu=1.0-'+CAU_GUST[1].toFixed(2)+'*(1.0-texture2D(uCauG,(ps-uWindOff)*'+(1/CAU_GUST[0]).toFixed(6)+').r);vec2 sl=vec2(0.0);';
  for(let i=0;i<CAU_TEX.length;i++){const r=CAU_TEX[i];s+='{float g=1.0-smoothstep('+(r.L*RIP_FAR[0]).toFixed(1)+','+(r.L*RIP_FAR[1]).toFixed(1)+',dist);if(g>0.002){float ph='+r.w.toFixed(5)+'*ct;vec4 t=texture2D(uCauR'+i+',cu)*2.0-1.0;sl+=(t.ba*cos(ph)+t.rg*sin(ph))*('+r.sm.toFixed(4)+'*g*gu);}}';}
  if(caps)s+='vec2 rb=sl*'+RIP_BEND.toFixed(1)+';'; // v11.386: the capillaries ride the ripples under them, each train's phase moved by their slope, so its crests bend and break into groups
  if(caps)for(const c of RIP_CAP){const k=TAU/c[0],w=Math.sqrt(9.8*k+7.4e-5*k*k*k),a=WIND_A+c[2],dx=Math.cos(a),dz=Math.sin(a);s+='{float ph=dot(wp,vec2('+dx.toFixed(5)+','+dz.toFixed(5)+'))*'+k.toFixed(4)+'-'+w.toFixed(4)+'*ct+'+(c[2]*5.1).toFixed(3)+'+dot(rb,vec2('+Math.cos(c[2]*4).toFixed(3)+','+Math.sin(c[2]*4).toFixed(3)+'));sl+=vec2('+dx.toFixed(5)+','+dz.toFixed(5)+')*('+c[1].toFixed(3)+'*cos(ph))*(1.0-smoothstep(0.8,1.6,fwidth(ph)));}';}
  return s+'return sl*uChop;}\n';}
const RIP_GLSL=ripGLSL('ripSlope',true)+ripGLSL('ripSlopeR',false);
// The sea's roughness as a statistic (v11.289, GLOBE §11 2; Bruneton, Neyret & Holzschuch 2010, "Real-time realistic ocean lighting"). Every slope the
// surface stops drawing still tilts the water under a pixel: a wave the grid and seaRough fade (by aSpace, then where its phase turns past SLOPE_AA a
// pixel), a ripple ring past RIP_FAR, a capillary past a pixel. Their mean square (E|∇h|², su2) is what the pixel's facets do on average, and it is
// added where the drawn surface left off: to the glint's lobe (Blinn-Phong's shininess 500 as Beckmann's m², SEA_RGH.m0: the lobe's width is the
// sum), and to the reflection and the Fresnel from grazing, where the facets turned toward the eye fill the pixel and each mirrors sky higher up
// than the mean surface's and at a steeper incidence. To v11.288 a slope faded out was simply gone: past a few hundred metres the sea was a flat
// mirror with a needle of glint, and the far sea (horizon.js) the same mirror with none. The near surface and the far sea read these functions
// alike, so where the one ends the other goes on with the same light. SEA_RGH: m0, Beckmann's m² for the shininess 500 (2/(s+2)); refl and fres,
// the grazing limits for a Gaussian field of slopes — the facets seen are weighted by their tilt toward the eye, which then averages σ·√(π/2) per
// axis (σ² = su2/2), so the mirrored ray climbs twice that (refl π: (2·√(π/4)·√su2)²) and the incidence once (fres π/4) — joined to the drawn
// angle as a root sum of squares, so they fade as the eye looks down; disc, how fast the sun's and the moon's own discs and sharp glare leave the
// mirrored sky as su2 grows (exp(−disc·su2): the lobe carries them then); kap, a sharpened wave's E[(cos·wshD)²] over its phase (its mean square
// slope over (ak)²); band, the near surface's last stretch (of FAR, by distance) over which the water under it goes over to the far sea's column.
const SEA_RGH={m0:2/502,refl:Math.PI,fres:Math.PI/4,disc:1000,band:[0.6,0.97],kap:(function(){let m=0;const N=2048;for(let i=0;i<N;i++){const ph=(i+0.5)/N*TAU,c=Math.cos(ph)*1.7*Math.pow(Math.max((Math.sin(ph)+1)/2,1e-4),0.7);m+=c*c;}return m/N;})()};
// the ripples' mean square slope: each ring's from its own tile (the rg and ba parts at quadrature: their mean squares' half-sum, × its sm²), the
// capillaries' (c[1]²/2), the gusts' mean square factor over their tile (GU2) — read from the tiles as built, so a change to them moves these
const RIP_VAR=CAU_TEX.map(r=>{const g=r.g&&r.g.image&&r.g.image.data;if(!g||!g.length)return 0;let e=0,n=0;for(let i=0;i<g.length;i+=28){for(let k=0;k<4;k++){const v=g[i+k]/127.5-1;e+=v*v;}n++;}return r.sm*r.sm*e/(2*n);});
const GU2=(function(){const g=CAU_GTEX&&CAU_GTEX.image&&CAU_GTEX.image.data;if(!g||!g.length)return 1;let e=0,n=0;for(let i=0;i<g.length;i+=4){const u=1-CAU_GUST[1]*(1-g[i]/255);e+=u*u;n++;}return e/n;})();
// ripVar: the ripples' share of su2 at a surface point seen from dist — each ring by how far RIP_FAR has faded it, under the gust there (its own
// texels' mean square where they fall under a pixel: the tile has no mips), and each capillary by how far its fwidth fade has; × the chop², as
// ripSlope's slopes are × the chop. As y the whole of the ripples' (v11.291: the Fresnel at grazing). The disc (horizon.js) passes its own chop's name; uCauG and uWindOff are bound by both.
const RIP_VAR_GLSL='vec2 ripVar(vec2 wp,float dist,float ch){float tx=length(fwidth(wp))*'+(CAU_GN/CAU_GUST[0]).toFixed(5)+';float gu=1.0-'+CAU_GUST[1].toFixed(2)+'*(1.0-texture2D(uCauG,(wp-uWindOff)*'+(1/CAU_GUST[0]).toFixed(6)+').r);float v=0.0,vt='+RIP_VAR.reduce((a,b)=>a+b,0).toExponential(4)+';'+
  CAU_TEX.map((r,i)=>RIP_VAR[i]>0?'v+='+RIP_VAR[i].toExponential(4)+'*smoothstep('+(r.L*RIP_FAR[0]).toFixed(1)+','+(r.L*RIP_FAR[1]).toFixed(1)+',dist);':'').join('')+
  'float gk=mix(gu*gu,'+GU2.toFixed(4)+',smoothstep(1.0,4.0,tx));v*=gk;vt=vt*gk+'+RIP_CAP.reduce((a,c)=>a+c[1]*c[1]/2,0).toExponential(4)+';'+
  RIP_CAP.map(c=>{const k=TAU/c[0],a=WIND_A+c[2];return 'v+='+(c[1]*c[1]/2).toExponential(4)+'*smoothstep(0.8,1.6,fwidth(dot(wp,vec2('+Math.cos(a).toFixed(5)+','+Math.sin(a).toFixed(5)+'))*'+k.toFixed(4)+'));';}).join('')+
  'return vec2(v,vt)*(ch*ch);}\n';
// seaRough: the waves' slope the surface still draws in the light (restSlope's, v11.46, to the bit: the gradient of what the grid faded, each
// faded again where its phase turns past SLOPE_AA a pixel) and, as z, the mean square of what that last fade took: (a·k)² × kap (v11.291: to
// v11.290 a² — the slope's k left out, so the long swell's 0.30 m was a mean square of 0.05 where its slope's is 1e-4, and the far sea's ~0.2 in all),
// and as w the whole of it, drawn or not (v11.291: the Fresnel at grazing, below). sp is the grid's
// spacing (the surface's aSpace; the far sea's 1e9: no grid). chop: the chop's name in that shader.
const seaRoughGLSL=(name,chop)=>ARR_GLSL+'vec4 '+name+'(vec2 p,float t,float sp,vec2 dw){'+(ARR_GL?'arrSlope(p);':'')+'vec2 sl=vec2(0.0);float vr=0.0,vt=0.0;float cap='+WAVE_BRK.toFixed(2)+'*dw.x;'+swGLSL('p',true)+
  WAVES.map(w=>'{vec2 g='+wgOf(w)+';float ph='+wphOf(w)+'*'+w.k.toFixed(5)+'-'+w.w.toFixed(5)+'*t+'+w.ph.toFixed(4)+';float s='+arrS(w,'ph')+';float am='+waveAmpGLSL(w,chop)+';'+(ARR_GL&&w.ar>=0?'g+='+arrGk(w)+';vec2 gc=g*(arrB.'+ARR_SW[w.ar]+'*cos(ph+arrD.'+ARR_SW[w.ar]+'));':'vec2 gc=g*cos(ph);')+'float fs=smoothstep('+wfd(w)[0].toFixed(2)+','+wfd(w)[1].toFixed(2)+',sp),fa=smoothstep('+SLOPE_AA[0].toFixed(2)+','+SLOPE_AA[1].toFixed(2)+',fwidth(ph)'+(ARR_GL&&w.ar>=0?'*mix(1.0,length(g),step(1.0e-6,arrM))':'')+');'+
    'sl+=am*'+w.k.toFixed(5)+'*gc*wshD(s)*(fs*(1.0-fa));float k2=am*am*'+(w.k*w.k).toExponential(6)+'*dot(g,g)'+';vr+=k2*(fs*fa);vt+=k2;}').join('')+'return vec4(sl,vec2(vr,vt)*'+SEA_RGH.kap.toFixed(5)+');}\n';
// seaBrk: the breaking excess (WAVE_GLSL's waveBrk, which the surface takes per vertex) for the far sea, which has none: the same sum with its chop's name
const seaBrkGLSL=chop=>'float seaBrk(vec2 dw){float cap='+WAVE_BRK.toFixed(2)+'*dw.x;float b=0.0;'+WAVES.map(w=>'{float e=('+waveAmpGLSL(w,chop,true).replace(/^min\(/,'(').replace(/,cap\)$/,')')+'-cap)/cap;b=max(b,min(e,1.0)*(1.0-smoothstep('+BRK_CREST.over[0].toFixed(2)+','+BRK_CREST.over[1].toFixed(2)+',e)));}').join('')+'return b*'+BRK_CREST.mean.toFixed(2)+';}\n'; // v11.316: the crests' mean cover, as the near water's waveBrk where it no longer draws them
// the far sea's column: what the water under the surface sends up past it, as v11.65 tuned it for the far sea against the surface's far end from 300 m
// up (horizon.js, its weight 1 since); the near surface's last stretch (SEA_RGH.band) goes over to it, and the far sea is it
// The glint's masking (v11.289). three's Blinn-Phong is F·D/4 with no 1/(N·L N·V) — its masking is N·L·N·V, the implicit one, near enough for a mirror
// seen from above and ever darker toward grazing: toward a low sun the glitter's road went out as the slopes that make it were filtered into the lobe (seen:
// under an 8° sun the far sea a dark band to the horizon). Where the lobe is the filtered slopes' (the weight that takes the discs out of the mirrored sky,
// 1 − exp(−disc·su2)) the glint takes Smith's masking instead, height-correlated, for Beckmann's slopes (Λ: Walter et al. 2007) — three's times G/(N·L N·V).
// Facets the pixel still draws keep three's, as tuned; the light it adds is the key's (the sun, or the moon by night), so the road is as bright as it makes it.
// How much of the sky the sea mirrors (v11.461, WATER.md Part 8): Fresnel's, for water (Schlick: 2% straight down, 1 at the horizon), at the incidence the facets give. To v11.455 it was 0.85·(1 − c)³,
// which is right for a calm at the horizon and nowhere else: against Fresnel's own over the trades' slopes 1.2 times too much there, 1.5 to 1.8 times 10 to 30° down, and nothing at all straight down (test/seahue.js).
const SEA_FR_GLSL='float seaFr(float c){float q=1.0-min(c,1.0),q2=q*q;return 0.02+0.98*q2*q2*q;}\n';
const SEA_G_GLSL=SEA_FR_GLSL+'float seaGk(float nl,float nv,float su2){float u=1.0-exp(-'+SEA_RGH.disc.toFixed(1)+'*su2);if(u<1e-3)return 1.0;nl=clamp(nl,1e-3,0.999);nv=clamp(nv,1e-3,0.999);float m=sqrt('+SEA_RGH.m0.toExponential(6)+'+su2);'+
  'float av=nv/(m*sqrt(1.0-nv*nv)),al=nl/(m*sqrt(1.0-nl*nl));float Lv=av<1.6?(1.0-1.259*av+0.396*av*av)/(3.535*av+2.181*av*av):0.0,Ll=al<1.6?(1.0-1.259*al+0.396*al*al)/(3.535*al+2.181*al*al):0.0;return mix(1.0,1.0/((1.0+Lv+Ll)*nl*nv),u);}\n';
// The glint over the water (v11.386, BACKLOG A5). The surface is blended over what is under it at its cover (a, ~0.3 looked down on), and its colour was held under 1 before that, twice: by the highlights' curve
// (toneC) and by the frame's own 8 bits. So the sun's road, 6 to 20 times white, came out as white × a: a mid grey, to where the far sea (opaque, one curve over the sum) went on in white. The light that comes off
// the surface is its colour × a, and that is what the curve takes now; and where it is more than the cover the cover rises to it, as a glare hides what is behind it. Where nothing is over TONE.T it is as it was, to the bit.
const SEA_OUT_GLSL='{vec3 ec=eyeC(col,uSkE.w);float a0=gl_FragColor.a;if(uUnder<0.5&&gl_FrontFacing&&max(max(ec.r,ec.g),ec.b)>'+TONE.T.toFixed(3)+'){vec3 q=min(toneC(ec*a0,uSkD.w),vec3(1.0));float a1=max(a0,max(max(q.r,q.g),q.b));gl_FragColor=vec4(q/max(a1,1e-3),a1);}else gl_FragColor.rgb=toneC(ec,uSkD.w);}';
function seaFogFrag(){const s=THREE.ShaderChunk.fog_fragment,k='gl_FragColor.rgb=toneC(eyeC(col,uSkE.w),uSkD.w);';if(s.split(k).length!==2){console.warn('the sea\'s glint: fog_fragment not as expected; the road is grey near the eye');return '#include <fog_fragment>';}return s.replace(k,()=>SEA_OUT_GLSL+'gl_FragColor.a*=dryK;');} // dryK (v11.387, atmosphere.js shoreD, SHORE.dry): no water over ground that stands out of it
// three's Phong chunk with its glint times seaGk, for the surface (dotNL its own; the normal and the view as r128 or r187 name them)
function seaPhongPars(){const s=THREE.ShaderChunk.lights_phong_pars_fragment||'';let n=0;const o=s.replace(/(reflectedLight\.directSpecular\s*\+=[^;]*material\.specularStrength)\s*;/,(m,a)=>{n++;return a+'*seaGk(dotNL,dot('+(T187?'geometryNormal,geometryViewDir':'geometry.normal,geometry.viewDir')+'),su2);';});if(n!==1){console.warn('the sea\'s glint: lights_phong_pars_fragment not as expected; three\'s own masking');return '#include <lights_phong_pars_fragment>';}return o;}
// The focusing at a surface point, now, on the CPU (v11.39): the shader's math over the same tiles — the swell carry, the gust, the rings' sin/cos parts at
// their phases, the sun-disc blur, det J. The light shafts read it at their heads (atmosphere.js updateShafts): a shaft is a beam the surface focused, so its
// brightness is the same field the floor's net is drawn from — one clock for both, and the audit's "four clocks for one surface" is down to the shimmer.
function cauFocus(x,z,dep,t){
  let px=x,pz=z;const wf=waveFac(x,z,_wfac),sw=seaWarp(x,z,_swp),ox=sw[0]-x,oz=sw[1]-z,sd=swellWarp(x,z,SWELL_WARP);for(let i=0;i<CAU_SWELL;i++){const w=WAVES[i],sc=w.L<20,a=wf[i]*Math.sin(((px+(sc?ox:0))*w.dx+(pz+(sc?oz:0))*w.dz+(sc?0:w.sw*sd))*w.k-w.w*t+w.ph);px+=w.dx*a;pz+=w.dz*a;} // the amplitude now (v11.44: shoaled, sheltered, capped — world.js waveFac)
  const G=CAU_GN,gd=CAU_GTEX.image.data,gs=1/CAU_GUST[0],gx=((px-windOffU.value.x)*gs%1+1)%1,gz=((pz-windOffU.value.y)*gs%1+1)%1,gu=1-CAU_GUST[1]*(1-gd[((Math.floor(gz*G)%G)*G+Math.floor(gx*G)%G)*4]/255);
  const N=CAU_N,u=((px/CAU_TILE)%1+1)%1,v=((pz/CAU_TILE)%1+1)%1,o=((Math.floor(v*N)%N)*N+Math.floor(u*N)%N)*4,q=CAU_HMAX/127.5;let hxx=0,hxy=0,hzz=0;
  for(const r of CAU_TEX){const g=Math.exp(-dep*dep*2*Math.pow(Math.PI*CAU_SUN/r.L,2))*gu;if(g<0.002)continue;const S=r.s.image.data,C=r.c.image.data,ph=r.w*t,cp=Math.cos(ph)*g*q,sp=Math.sin(ph)*g*q;
    hxx+=(S[o]-127.5)*cp-(C[o]-127.5)*sp;hxy+=(S[o+1]-127.5)*cp-(C[o+1]-127.5)*sp;hzz+=(S[o+2]-127.5)*cp-(C[o+2]-127.5)*sp;}
  const jc=dep*0.248*SEA_CHOP,dj=(1-jc*hxx)*(1-jc*hzz)-jc*jc*hxy*hxy;return 1/Math.max(Math.abs(dj),0.02);
}
const CAU_PARS=(CAU_ARR?'uniform lowp sampler2DArray uCauA;':CAU_TEX.map((r,i)=>'uniform sampler2D uCauS'+i+';uniform sampler2D uCauC'+i+';').join(''))+'uniform sampler2D uCauG;uniform float uPix;uniform float uTex;uniform float uTexL;uniform vec2 uWindOff;';
const CAU_GLSL=(function(){let s='vec2 ps=vFogPos.xz+uSunW.xz*(dep/max(uSunW.y,0.3));vec3 H=vec3(0.0);float ct='+(CAU_STEP>0?'floor(uTime*'+CAU_STEP.toFixed(1)+')/'+CAU_STEP.toFixed(1):'uTime')+';';
  // the ripples ride the swell: the surface's horizontal orbital displacement (A sin, along the wave) carries the ripple field with it — for a 1.6 m ripple on a 46 m swell of 0.5 m that is ~2 rad of phase, and it is what keeps three fixed trains from interfering into a lattice (seen, 13 Sep)
  s+='vec2 swo;float sdo;{'+swGLSL('ps',false)+'swo=pw-ps;sdo=sd;}'; // the wind sea's warp here (world.js SEA_WARP): its waves carry the ripples as the surface draws them
  for(let i=0;i<CAU_SWELL;i++){const w=WAVES[i];s+='ps+=vec2('+w.dx.toFixed(5)+','+w.dz.toFixed(5)+')*('+w.A.toFixed(3)+(w.L<20?'*min(uChop,1.0)':'')+galeGLSL(w,'uChop')+'*sin((dot(ps'+(w.L<20?'+swo':'')+',vec2('+w.dx.toFixed(5)+','+w.dz.toFixed(5)+'))'+(w.L<20?'':wswOf(w,'sdo',''))+')*'+w.k.toFixed(5)+'-'+w.w.toFixed(5)+'*ct+'+w.ph.toFixed(4)+'));';}
  if(CAU_PX>0)s+='if(uPix>0.5)ps=(floor(ps*'+(1/CAU_PX).toFixed(4)+')+0.5)*'+CAU_PX.toFixed(4)+';';
  s+='vec2 cu=ps*'+(1/CAU_TILE).toFixed(6)+';float gu=1.0-'+CAU_GUST[1].toFixed(2)+'*(1.0-texture2D(uCauG,(ps-uWindOff)*'+(1/CAU_GUST[0]).toFixed(6)+').r);'; // the gust at this point; the patches drift downwind at the wind's speed (v11.39: cat's paws move — uWindOff is the wind's integral, atmosphere.js)
  for(let i=0;i<CAU_TEX.length;i++){const r=CAU_TEX[i]; // each ring: the field now from its two tiles, blurred by the sun's disc at depth and faded from the eye, both by its wavelength
    s+='{float ph='+r.w.toFixed(5)+'*ct;float g=exp(-dep*dep*'+(2*Math.pow(Math.PI*CAU_SUN/r.L,2)).toFixed(6)+')*(1.0-smoothstep('+(r.L*CAU_FAR[0]).toFixed(1)+','+(r.L*CAU_FAR[1]).toFixed(1)+',vFogDepth));'+
      'if(g>0.002)H+=(('+cauTap('S',i,'cu')+'.rgb*2.0-1.0)*cos(ph)-('+cauTap('C',i,'cu')+'.rgb*2.0-1.0)*sin(ph))*('+CAU_HMAX.toFixed(3)+'*g*gu);}';}
  s+='float jc=dep*0.248*uChop;float dj=(1.0-jc*H.x)*(1.0-jc*H.z)-jc*jc*H.y*H.y;'+
    'float cf=1.0/max(abs(dj),0.02);float ci=1.0+exp(-dep/'+CAU_D.toFixed(1)+')*('+(CAU_HI-1).toFixed(2)+'*(uPix>0.5?step('+CAU_T.toFixed(2)+',cf):smoothstep('+(CAU_T-CAU_SOFT).toFixed(2)+','+(CAU_T+CAU_SOFT).toFixed(2)+',cf))-'+CAU_DARK.toFixed(2)+'*(1.0-min(cf,1.0)));';
  return s;})();
const SHM_R=Q.tier==='low'?40:64,SHM_D=120,SHM_BIAS=0.3; // the box's half-side, its half-depth along the light, the depth bias in metres
const SHM_P=new Float32Array([0,0,0,0]),SHM_L=new Float32Array([0,1,0,2*SHM_D]); // uShP: texel size (map units), on, bias (depth units), the receiver's normal offset (m); uShL: the map's light direction, its depth range in metres
const shMapU={value:null},shMatU={value:sun.shadow.matrix},shPU={value:SHM_P},shLU={value:SHM_L};
function shadowSize(){return (Q.tier==='low'?1024:2048)*(FX.sharp?2:1);}
sun.castShadow=true;sun.shadow.bias=0;sun.shadow.camera.up.set(0,0,1);
{const c=sun.shadow.camera;c.left=-SHM_R;c.right=SHM_R;c.top=SHM_R;c.bottom=-SHM_R;c.near=1;c.far=2*SHM_D+1;c.updateProjectionMatrix();}
renderer.shadowMap.enabled=false;renderer.shadowMap.type=THREE.BasicShadowMap; // enabled per frame by updateShadow; Basic: a plain depth pass (the filtering is ours)
function setShadowSize(L){L=L||sun;const n=shadowSize();if(L.shadow.mapSize.x===n)return;L.shadow.mapSize.set(n,n);dropShadowMap(L);} // three makes the map again at the next shadow pass
function dropShadowMap(L){if(L.shadow.map){L.shadow.map.dispose();L.shadow.map=null;}}
// v11.218: on r187 the casters' depth is written as r128 writes it by default, packed into the colour (RGBADepthPacking) — what shDepth unpacks. r187's
// own depth material packs nothing (its map keeps depth in a depth texture), so without this the creatures' shadows vanish there. r187 declares
// customDepthMaterial on every Object3D, so setting it changes no object's shape; r128 does not (and needs none), so there it is left alone.
const SH_DEPTH=T187?new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}):null;
function shCast(o,on){if(SH_DEPTH&&!o.customDepthMaterial)o.customDepthMaterial=SH_DEPTH;o.castShadow=on;}
function castOn(g){g.traverse(o=>{if(o.isMesh)shCast(o,true);});} // a built creature casts: the menu's, the bestiary's, the lab's, every spawn
const SHM_BEST=[];for(let i=0;i<Q.casters;i++)SHM_BEST.push({c:null,s:0});
// The box's frame (v11.30, shared with the static map below): SH_F holds x (0..2), y (3..5) and z = the light (6..8). The light: the
// refracted sun under water and the true one in air, blended by the crossing; under cloud the key rises to the zenith. z the light,
// x = up × z with up north (as three's lookAt builds it), y = z × x. The light along north itself never happens (its track is
// east–west); guarded anyway. shadowCentre snaps a point to the map's texels in that frame (out: xyz), so the shadows don't crawl.
const SH_F=new Float32Array(9);
function shadowFrame(){
  const K=SKY,k=medK,zen=(1-k)*(1-clamp(K.lumL/Math.max(K.lumLw,1e-4),0,1));
  let lx=(SUN_W[0]*(1-k)+K.lum.x*k)*(1-zen),ly=(SUN_W[1]*(1-k)+K.lum.y*k)*(1-zen)+zen,lz=(SUN_W[2]*(1-k)+K.lum.z*k)*(1-zen);
  let ll=Math.sqrt(lx*lx+ly*ly+lz*lz);if(!(ll>1e-4)){lx=0;ly=1;lz=0;ll=1;}lx/=ll;ly/=ll;lz/=ll;
  let xx=-ly,xy=lx,xz=0,xl=Math.hypot(xx,xy);if(xl<1e-4){xx=1;xy=0;xl=1;}xx/=xl;xy/=xl;
  SH_F[0]=xx;SH_F[1]=xy;SH_F[2]=xz;SH_F[3]=ly*xz-lz*xy;SH_F[4]=lz*xx-lx*xz;SH_F[5]=lx*xy-ly*xx;SH_F[6]=lx;SH_F[7]=ly;SH_F[8]=lz;
}
function shadowCentre(cx,cy,cz,tx,out){
  const F=SH_F,px=Math.round((cx*F[0]+cy*F[1]+cz*F[2])/tx)*tx,py=Math.round((cx*F[3]+cy*F[4]+cz*F[5])/tx)*tx,pz=cx*F[6]+cy*F[7]+cz*F[8];
  out[0]=F[0]*px+F[3]*py+F[6]*pz;out[1]=F[1]*px+F[4]*py+F[7]*pz;out[2]=F[2]*px+F[5]*py+F[8]*pz;
}
const SH_C=new Float32Array(3);
function updateShadow(){
  setShadowSize();
  const on=FX.shadows&&LIGHT_K[1]>0;renderer.shadowMap.enabled=on;SHM_P[1]=on&&sun.shadow.map?1:0;shadowFrame();if(!on){if(sun.shadow.map){dropShadowMap(sun);shMapU.value=null;}return;} // off: the map freed (v11.52; the 13 Sep audit — it was kept at 16 MB, 67 sharp, for nothing)
  const N=sun.shadow.mapSize.x;SHM_P[0]=1/N;SHM_P[2]=SHM_BIAS/(2*SHM_D);SHM_P[3]=2*(2*SHM_R/N);
  const lx=SH_F[6],ly=SH_F[7],lz=SH_F[8];SHM_L[0]=lx;SHM_L[1]=ly;SHM_L[2]=lz;
  // the centre: ahead of the camera by 0.45 of the box, snapped to the map's texels in the box's frame
  const e=camera.matrixWorld.elements;let fx=-e[8],fz=-e[10];const fl=Math.hypot(fx,fz)||1;fx/=fl;fz/=fl;
  shadowCentre(camera.position.x+fx*SHM_R*0.45,camera.position.y,camera.position.z+fz*SHM_R*0.45,2*SHM_R/N,SH_C);const cx=SH_C[0],cy=SH_C[1],cz=SH_C[2];
  sun.position.set(cx+lx*SHM_D,cy+ly*SHM_D,cz+lz*SHM_D);sun.target.position.set(cx,cy,cz);sun.target.updateMatrixWorld();
  shMapU.value=sun.shadow.map?sun.shadow.map.texture:null;
  // which creatures cast: the nearest Q.casters bodies by size (distance less eight times the size, so the abyssal 60 m overhead
  // outranks the darters at the camera), within the box's reach; the rest are switched off so the depth pass stays small
  const room=Q.casters;let m=0;
  for(const c of creatures){if(!c.shM)continue;if(!c.alive||c.gone||!c.g.visible){if(c.cast)castSet(c,false);continue;}const sz=c.def.size||1,dx=c.pos.x-cx,dy=c.pos.y-cy,dz=c.pos.z-cz,d=Math.sqrt(dx*dx+dy*dy+dz*dz);
    if(d>SHM_R+SHM_D*0.5+sz*4){if(c.cast)castSet(c,false);continue;}const s=d-sz*8;
    if(m<room){SHM_BEST[m].c=c;SHM_BEST[m].s=s;m++;}else{let w=0;for(let i=1;i<m;i++)if(SHM_BEST[i].s>SHM_BEST[w].s)w=i;if(s<SHM_BEST[w].s){if(SHM_BEST[w].c.cast)castSet(SHM_BEST[w].c,false);SHM_BEST[w].c=c;SHM_BEST[w].s=s;}else if(c.cast)castSet(c,false);}}
  for(let i=0;i<m;i++)if(!SHM_BEST[i].c.cast)castSet(SHM_BEST[i].c,true);
}
function castSet(c,on){c.cast=on;for(const o of c.shM)shCast(o,on);}
// ---------- the world's shadows (v11.30): a second map for what does not move, rendered only when something has changed ----------
// The creatures' map above is redrawn every frame because they move. The flora, the rock, the structures and the ground don't, so
// their map (`sunS`, a DirectionalLight that is never in the scene — it lights nothing; only its shadow is used) is rendered by hand,
// — a render of the scene through `camS`, an orthographic camera on layer 1 looking at an empty box 500 km up, into a 4×4 target:
// three's depth pass can only run inside renderer.render (r128's setProgram reads the render state that render sets up), and this
// render draws nothing (every static caster is frustum-culled by `shBounds`, its cell's sphere, against camS's empty box — r128's
// Frustum.intersectsObject is patched below to read it — while the depth pass tests the same sphere against the light's box, a
// better cull than a cell's overlap test) and casts everything on layer 1 into sunS's map (sunS sits on layer 1 in the scene: the
// main camera never projects it, so it is neither a light nor a shadow to anything the person looks at) — and only when: the light has turned SHS_ANG
// (0.005 rad, ~0.3°; the sun does that in ~2 s by day — the tip of a 30 m shadow moves 15 cm, two texels), the camera has drifted
// SHS_MOVE (20 m; the box is SHS_R 80 either side of the camera itself — not ahead of it, so turning round moves nothing), a cell inside
// the box has loaded or gone, a switch flipped, or the map is missing. Between refreshes it costs the fragment its taps and nothing else.
// A refresh is a spike: every instanced mesh of every cell the box overlaps is drawn once (an instanced mesh can't be drawn by halves,
// so a cell at the box's corner still submits all of it — ~4 cells at noon, ~8 at a low sun); the readout shows it (`shsMs`, `shsN`).
// Casters: the cells' instanced flora and rock (`ch.flora`, chunks.js makeInstanced), drawn at rest through `depthFor` (a MeshDepthMaterial
// with the species' own vertex code under DEPTH_PASS: the variant collapse and the lean to the current kept, the sway, the bodies' pushes,
// the wave and the breathing dropped — a shadow that swayed only at each refresh would jump; still is better), the structures through a
// per-cell proxy on layer 1 only (`ch.shBig`, chunks.js placeBigSolids: the far layer's region meshes hold a whole region's structures
// and are never drawn into it), the landmarks to v11.279 (far.js LMK), and the ground itself (`ch.terrain`, the cell's mesh; a cliff's shadow on
// the sand; its own switch). Everything static sits on layer 1 as well as 0 and casts only while `castShadow` is true; the pass sets
// it on the casters inside the box, renders through `camS` (layer 1 only, so the creatures on layer 0 stay out of the map), and sets
// it off again before three's own pass runs in renderer.render — so the per-frame depth pass stays the creatures' few dozen draws.
// The depth programs are compiled at boot behind the fade (main.js warmShaders runs one forced pass over its warm-up meshes) so the
// switch does not stall the first time. The fragment reads both maps (uShMapS, uShMatS, uShPS, uShLS) and keeps the darker.
// Off (the default): the map is disposed (16 MB at 2048², 67 MB sharp), uShPS.y 0, the fragment's branch skipped.
const SHS_R=Q.tier==='low'?50:80,SHS_MOVE=20,SHS_ANG=0.005,SHS_GAP=0.25; // the box's half-side, the drift that refreshes, the light's turn that refreshes, the least time between refreshes
const SHS_P=new Float32Array([0,0,0,0]),SHS_L=new Float32Array([0,1,0,2*SHM_D]);
const sunS=new THREE.DirectionalLight(0x000000,0);sunS.castShadow=true;sunS.shadow.bias=0;sunS.shadow.camera.up.set(0,0,1);sunS.layers.set(1);scene.add(sunS); // in the scene (three renders a map for a light it projected), on layer 1 (the main camera projects nothing there)
{const c=sunS.shadow.camera;c.left=-SHS_R;c.right=SHS_R;c.top=SHS_R;c.bottom=-SHS_R;c.near=1;c.far=2*SHM_D+1;c.updateProjectionMatrix();}
const shMapSU={value:null},shMatSU={value:sunS.shadow.matrix},shPSU={value:SHS_P},shLSU={value:SHS_L};
const camS=new THREE.OrthographicCamera(-1,1,1,-1,0.1,2);camS.layers.set(1);camS.position.set(0,5e5,0);camS.updateMatrixWorld(); // the pass's render: layer 1, a 2 m box 500 km up with nothing in it
const shsRT=new THREE.WebGLRenderTarget(4,4); // where that render's (empty) picture goes; the map is its own target
hemi.layers.enable(1);plight.layers.enable(1);for(const l of lightPool)l.layers.enable(1); // the pass's render projects the same count of each kind of light as the main one (sunS for sun), so three's light-state hash — and every material's program binding — is untouched by it
const _fio=THREE.Frustum.prototype.intersectsObject; // r128: the object's geometry sphere by its matrixWorld — useless for an instanced mesh, whose instances are anywhere; shBounds is the mesh's real sphere
THREE.Frustum.prototype.intersectsObject=function(o){return o.shBounds?this.intersectsSphere(o.shBounds):_fio?_fio.call(this,o):true;};
const SHS_EXTRA=[]; // v11.297: meshes the dev tools add (grove.js: the grove, the scale figure), cast as a cell's structures are
let shsDirty=true,shsT=0,shsMs=0,shsN=0;const SHS_C=new Float32Array([1e9,0,0]),SHS_LD=new Float32Array(3);
function shadowDirty(ch){if(!ch||cellInBox(ch,SHS_C,SHS_R+SHS_MOVE))shsDirty=true;} // a cell far from the box changes nothing in it
// does the cell's box (x0..x0+CELL, minH..maxH, z0..z0+CELL) overlap the shadow box round c? The cell's corners projected on the box's
// three axes — a separating-axis test on the box's axes alone, so it can say yes to a cell that only nearly touches, never no to one that does
function cellInBox(ch,c,R){
  const F=SH_F,x0=ch.x0-c[0],x1=x0+CELL,z0=ch.z0-c[2],z1=z0+CELL,y0=ch.minH-c[1],y1=Math.max(ch.maxH,0)+60-c[1];
  for(let a=0;a<3;a++){const ax=F[a*3],ay=F[a*3+1],az=F[a*3+2],lim=a<2?R:SHM_D;let lo=1e9,hi=-1e9;
    for(let k=0;k<8;k++){const p=(k&1?x1:x0)*ax+(k&2?y1:y0)*ay+(k&4?z1:z0)*az;if(p<lo)lo=p;if(p>hi)hi=p;}
    if(hi<-lim||lo>lim)return false;}
  return true;
}
const depthCache=new Map();
function depthFor(mat){ // the depth material for a tinted material: its own vertex code (onBeforeCompile) under DEPTH_PASS, three's RGBA depth (what shDepth unpacks)
  let d=depthCache.get(mat);if(d)return d;
  d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.defines={DEPTH_PASS:1};
  if(mat.onBeforeCompile)d.onBeforeCompile=mat.onBeforeCompile;
  const key=mat.customProgramCacheKey?mat.customProgramCacheKey():'';d.customProgramCacheKey=function(){return key+'depth';};
  depthCache.set(mat,d);return d;
}
function shadowCaster(o,mat,bounds){o.layers.enable(1);o.customDepthMaterial=depthFor(mat);if(bounds){o.shBounds=bounds;o.frustumCulled=true;}return o;} // an object that may cast into the world's map; bounds: its world sphere (an instanced mesh: its cell's), for the cull
const shsVis=[];
function updateShadowS(dt,force){ // after updateShadow (shadowFrame has run); force: the warm-up's one pass over its meshes
  const on=force||((FX.statics||FX.ground)&&LIGHT_K[1]>0);
  if(!on){SHS_P[1]=0;if(sunS.shadow.map){dropShadowMap(sunS);shMapSU.value=null;shsDirty=true;}return;}
  setShadowSize(sunS);shsT-=dt;
  const F=SH_F,lx=F[6],ly=F[7],lz=F[8],p=camera.position,dx=p.x-SHS_C[0],dy=p.y-SHS_C[1],dz=p.z-SHS_C[2],dl=lx-SHS_LD[0],dm=ly-SHS_LD[1],dn=lz-SHS_LD[2];
  const need=force||!sunS.shadow.map||(shsT<=0&&(shsDirty||dx*dx+dy*dy+dz*dz>SHS_MOVE*SHS_MOVE||dl*dl+dm*dm+dn*dn>SHS_ANG*SHS_ANG));
  SHS_P[1]=sunS.shadow.map?1:0;if(!need)return;
  const t0=performance.now(),N=sunS.shadow.mapSize.x;SHS_P[0]=1/N;SHS_P[2]=SHM_BIAS/(2*SHM_D);SHS_P[3]=2*(2*SHS_R/N);
  SHS_L[0]=lx;SHS_L[1]=ly;SHS_L[2]=lz;SHS_LD[0]=lx;SHS_LD[1]=ly;SHS_LD[2]=lz;
  shadowCentre(p.x,p.y,p.z,2*SHS_R/N,SHS_C);const cx=SHS_C[0],cy=SHS_C[1],cz=SHS_C[2];
  sunS.position.set(cx+lx*SHM_D,cy+ly*SHM_D,cz+lz*SHM_D);sunS.target.position.set(cx,cy,cz);sunS.updateMatrixWorld();sunS.target.updateMatrixWorld();
  // the casters on: the cells the box overlaps (made visible for the pass — cullChunks hides what is behind the camera, and a kelp
  // behind you casts ahead of you), the landmarks within reach
  const st=force||FX.statics,gr=force||FX.ground;shsVis.length=0;
  for(const ch of chunks.values()){if(!cellInBox(ch,SHS_C,SHS_R))continue;shsVis.push(ch,ch.group.visible);ch.group.visible=true;
    if(st){for(const m of ch.flora)m.castShadow=true;for(const m of ch.shBig)m.castShadow=true;}if(gr&&ch.terrain)ch.terrain.castShadow=true;}
  if(st)for(const P of POOLS.values()){P.im.castShadow=true;P.im.count=P.n;}
  if(st)for(const m of SHS_EXTRA)m.castShadow=true; // the species pools (v11.52, chunks.js): every loaded cell's small flora and rock at once — the blocks out of sight too (v11.52.1), a kelp behind you casts ahead
  const en=renderer.shadowMap.enabled,rt=renderer.getRenderTarget();renderer.shadowMap.enabled=true;
  try{renderer.setRenderTarget(shsRT);recGpu(3);renderer.render(scene,camS);recGpuEnd();}catch(e){recGpuEnd();console.warn('world shadows: '+e.message);}
  renderer.setRenderTarget(rt);renderer.shadowMap.enabled=en;
  for(let i=0;i<shsVis.length;i+=2){const ch=shsVis[i];ch.group.visible=shsVis[i+1];for(const m of ch.flora)m.castShadow=false;for(const m of ch.shBig)m.castShadow=false;if(ch.terrain)ch.terrain.castShadow=false;}
  for(const P of POOLS.values()){P.im.castShadow=false;P.im.count=poolCount(P);}shsVis.length=0;
  for(const m of SHS_EXTRA)m.castShadow=false;
  shMapSU.value=sunS.shadow.map?sunS.shadow.map.texture:null;SHS_P[1]=sunS.shadow.map?1:0;
  shsDirty=false;shsT=SHS_GAP;shsN++;shsMs=performance.now()-t0;
}
// one map's shadow (v11.30, the same code for both): `s` names the uniform set ('' the creatures' uShMap/uShMat/uShP/uShL, 'S' the world's)
const SHM_PEN=[1.0,0.025]; // the penumbra (v11.52): the tap square's radius in texels at the caster and its widening per metre of caster distance — 1.5 and 0.05 to v11.51; the 13 Sep audit called the soft edge the foreign half of an otherwise in-style shadow and the person (15 Sep) said harden it: both halved, unseen
const SH_GLSL=s=>'if(uShP'+s+'.y>0.5){vec3 sp=pxp+fn*(uShP'+s+'.w*sign(dot(fn,uShL'+s+'.xyz)));vec4 sc=uShMat'+s+'*vec4(sp,1.0);'+ // the receiver stepped off its face along the light's side of it (no acne on a facet edge-on to the light)
  'float ef=smoothstep(0.0,0.07,min(min(sc.x,1.0-sc.x),min(sc.y,1.0-sc.y)));if(ef>0.0&&sc.z<1.0){float z=sc.z-uShP'+s+'.z;float fd=mix(300.0,35.0,wd);'+
  'float dm=max(z-shDepth(texture2D(uShMap'+s+',sc.xy)),0.0)*uShL'+s+'.w;float rr=uShP'+s+'.x*('+SHM_PEN[0].toFixed(2)+'+'+SHM_PEN[1].toFixed(3)+'*dm);vec2 o1=vec2(rr,0.4*rr),o2=vec2(-0.4*rr,rr);'+
  'float u=uPix>0.5?4.0*shTap(uShMap'+s+',sc.xy,z,fd):shTap(uShMap'+s+',sc.xy+o1,z,fd)+shTap(uShMap'+s+',sc.xy-o1,z,fd)+shTap(uShMap'+s+',sc.xy+o2,z,fd)+shTap(uShMap'+s+',sc.xy-o2,z,fd);'+ // pixel light (v11.38): one hard tap at the snapped point
  'sh=min(sh,1.0-0.25*u*ef);}}';
// The clouds' shadows in air (v11.87, clouds.js cloudSh). v11.288 (one light for every distance): a material with three's light loop takes them on its
// direct light, as the surface does (clouds.js cloudK: the point's beam over the player's, which the key light already carries) — a face under more cloud
// than the player darker, one under less brighter, to the whole beam — the same rule as the horizon's land past the far plane. To v11.287 every
// material took them after its light, on the beam's estimated share of the whole (uSunW.w, a face toward the luminary), and a face under less cloud
// than the player was left as it was: from under a cloud the near land in the sun was as dark as the player's, and past the far plane the horizon's
// land (no clouds at all) in full sun. LIGHT_CLD_POST is that rule, kept for a material without the loop's chunk (addTint picks).
const LIGHT_CLD_POST=Q.cldSh?'if(dep<0.0&&uSunW.w>0.002){vec3 fc=normalize(cross(dFdx(vFogRel),dFdy(vFogRel)));float ncl=clamp(dot(fc,uFogS.xyz)*2.5,0.0,1.0);float cs=1.0-'+CLD_DIFF.toFixed(2)+'*cloudC(vFogPos),ch=1.0-'+CLD_SHADE.toFixed(2)+'*uCld.w;gl_FragColor.rgb*=1.0-uSunW.w*ncl*(1.0-clamp(cs/max(ch,0.05),0.0,1.0));}':'';
const LIGHT_CLD_LIT=Q.cldSh?'\n#ifdef USE_FOG\nif(uTint.x-vFogPos.y<0.0){vec2 ck=cloudKs(vFogPos);reflectedLight.directDiffuse*=ck.x;reflectedLight.directSpecular*=ck.y;}\n#endif\n':''; // in air: the water level (uTint.x) under the point
const LIGHT_GLSL=LIGHT_FX?'\n#ifdef USE_FOG\n{float dep=uTint.x-vFogPos.y;if(uSunW.w>0.002){vec3 sd='+SPEC_DOWN('vFogPos.y')+';vec3 fn=normalize(cross(dFdx(vFogRel),dFdy(vFogRel)));float wd=clamp(dep*0.7-0.2,0.0,1.0);'+ // 0 in air and at the surface itself (a raft's pad at -0.45 barely), full 1.7 m under
  'if(wd>0.0&&uLightK.x>0.0){'+CAU_GLSL+'float nc=clamp(dot(fn,uSunW.xyz)*2.5,0.0,1.0);'+
  'gl_FragColor.rgb*=1.0+uLightK.x*(ci-1.0)*wd*nc*uSunW.w*sd;}'+ // v11.164: the caustic is the beam, red-starved at depth as the beam is // v11.81: no longer × (1 − 0.85 canopy) — the canopy's paint went (PLANKTON.md §12) // the fade from the eye is per train (CAU_FAR, in wavelengths: a 0.4 m train is gone by 28 m, the 2 m one by 140)
  'vec3 pxp=vFogPos;if(uPix>0.5&&abs(fn.y)>0.3){vec2 q=(floor(vFogPos.xz*'+(1/CAU_PX).toFixed(4)+')+0.5)*'+CAU_PX.toFixed(4)+';pxp=vec3(q.x,vFogPos.y-(fn.x*(q.x-vFogPos.x)+fn.z*(q.y-vFogPos.z))/fn.y,q.y);}'+ // the receiver snapped to the caustic's grid, along its face (v11.38)
  'float sh=1.0;'+SH_GLSL('')+SH_GLSL('S')+ // the creatures' map, then the world's (v11.30): the darker of the two
  'float nl=clamp(dot(fn,uShL.xyz)*2.5,0.0,1.0);'+ // the shadow takes away the beam, so a face the beam never reached loses nothing (v11.34.1)
  'float dl='+DL_GLSL('vFogPos.y')+';gl_FragColor.rgb*=1.0-uLightK.y*(1.0-sh)*uSunW.w*dl*nl*sd;}'+ // v11.164: a shadow takes away the beam it stands in, by channel
  LIGHT_CLD_POST+ // the clouds' shadows in air, where a material has no lit light to scale (below)
  '}\n#endif\n':'';
// shDepth: three's RGBA depth packing undone (packing.glsl's unpackRGBAToDepth, written out so no chunk is relied on; r187 packs the bytes the other way
// round, its most significant in red — v11.218); shTap: one tap of
// the map, a shadow if the caster is nearer the light than the fragment, faded by the metres between them
const LIGHT_GLSL_LIT=LIGHT_CLD_POST?LIGHT_GLSL.replace(LIGHT_CLD_POST,''):LIGHT_GLSL; // the same without the after-light rule, for a material that takes LIGHT_CLD_LIT
const LIGHT_PARS=CAU_PARS+'uniform float uTime;uniform float uChop;uniform vec4 uSunW;uniform vec2 uLightK;uniform sampler2D uShMap;uniform mat4 uShMat;uniform vec4 uShP;uniform vec4 uShL;uniform sampler2D uShMapS;uniform mat4 uShMatS;uniform vec4 uShPS;uniform vec4 uShLS;\n'+
  (T187?'float shDepth(vec4 v){return dot(v,vec4(0.99609375,0.99609375/256.0,0.99609375/65536.0,1.0/16777216.0));}':'float shDepth(vec4 v){return dot(v,vec4(0.99609375/16777216.0,0.99609375/65536.0,0.99609375/256.0,0.99609375));}')+'\n'+
  'float shTap(sampler2D m,vec2 uv,float z,float fd){float dz=z-shDepth(texture2D(m,uv));return dz>0.0?exp(-dz*uShL.w/fd):0.0;}\n'; // both maps are 2·SHM_D deep, so uShL.w serves the world's too
// A vertex that draws nothing leaves the shader at once (v11.125): GONE puts it outside every clip plane and returns, before three's lighting,
// the fog and the tint's own vertex work, so all its triangles are dropped as the collapse to the instance's origin dropped them (degenerate),
// at the cost of a branch. Three such: a pooled instance out of sight (chunks.js poolCull, `aHide` AHIDE — in every tinted material, so every
// pool's has it; an instanced mesh without the attribute reads WebGL's default 0, shown, as a geometry without `vid` does — AHIDE is 2, not 1,
// because the one other value a missing attribute can read is r128's (1,1,1) for a ShaderMaterial's missing `color`, set on whatever location
// that program gave it; not in the shadow pass, which draws every block, seen or not: updateShadowS), a species' other variants (VAR_COLLAPSE — two thirds of every flora vertex) and
// a small plant past FLORA_FAR (FAR_CUT). To v11.124 the last two set the vertex to the origin and ran the rest of the shader on it.
const GONE='{gl_Position=vec4(2.0,2.0,2.0,1.0);return;}';
const AHIDE=2;
// v11.241: the window of aHide an instanced draw shows, a uniform — 0 (seen, near) for every tinted material, 1 (seen, far) for a plant's light copy
// (chunks.js poolCull); AHIDE out of sight for both. A pool with no copy never writes 1.
const HIDE_NEAR={value:new THREE.Vector2(-1,0.5)},HIDE_FAR={value:new THREE.Vector2(0.5,1.5)},HIDE_ALL={value:new THREE.Vector2(-1,1.5)};
// v11.335, a pool with a middle copy (chunks.js poolMid): a seen tile past the middle copy's end shows AFAR, which the far copy's window holds and the
// whole tree's (HIDE_WOOD, m.hideWin) and the middle copy's (HIDE_MID: near and middle, past the tree's cut by its own) do not
const AFAR=-0.5,HIDE_WOOD={value:new THREE.Vector2(-0.25,0.5)},HIDE_MID={value:new THREE.Vector2(-0.25,1.5)}; // HIDE_ALL (v11.298): a far copy's (lodMaterial: m.hideAll), on a pool whose tiles past its near cut poolCull marks far (chunks.js tileFar)
const HIDE_V='#ifdef USE_INSTANCING\nattribute float aHide;\nuniform vec2 uHide;\n#endif\n',HIDE_GLSL='\n#if defined(USE_INSTANCING)&&!defined(DEPTH_PASS)\nif(aHide<uHide.x||aHide>uHide.y)'+GONE+'\n#endif\n';
function addTint(m,key,small,band,grid,cls){ // grid (v11.40): 'world' puts the de-res texels on the world grid; default the object's or instance's own. cls (v11.41): the texel pattern's class — terr, rock, plant, blade, card, body (PIX_CLASS)
  const prev=m.onBeforeCompile;
  m.onBeforeCompile=function(sh){
    if(prev)prev.call(m,sh);
    sh.vertexShader=HIDE_V+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+HIDE_GLSL);sh.uniforms.uHide=m.hideWin||(m.hideAll?HIDE_ALL:HIDE_NEAR); // before the material's own code at begin_vertex (prev put it there first)
    sh.uniforms.uTint=tintU;if(small)sh.uniforms.uFogP={value:FOG_PS};
    const lit=LIGHT_FX&&key!=='glow';if(lit){sh.uniforms.uTime=timeU;sh.uniforms.uChop=chopU;sh.uniforms.uSunW={value:SUN_W};if(CAU_ARR)sh.uniforms.uCauA={value:CAU_ARR};else for(let i=0;i<CAU_TEX.length;i++){sh.uniforms['uCauS'+i]={value:CAU_TEX[i].s};sh.uniforms['uCauC'+i]={value:CAU_TEX[i].c};}sh.uniforms.uCauG={value:CAU_GTEX};sh.uniforms.uPix=pixU;sh.uniforms.uTex=texU;sh.uniforms.uTexL=texLU;sh.uniforms.uWindOff=windOffU;sh.uniforms.uLightK=lightKU;sh.uniforms.uShMap=shMapU;sh.uniforms.uShMat=shMatU;sh.uniforms.uShP=shPU;sh.uniforms.uShL=shLU;sh.uniforms.uShMapS=shMapSU;sh.uniforms.uShMatS=shMatSU;sh.uniforms.uShPS=shPSU;sh.uniforms.uShLS=shLSU;}
    sh.vertexShader='varying float vWy;'+(lit?'varying vec3 vGrid;':'')+(lit&&cls==='body'?'varying vec3 vPat;\n#ifndef USE_INSTANCING\nattribute vec3 aPat;\n#endif\n':'')+'\n'+(lit?sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 pGrid=transformed;'):sh.vertexShader).replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n{vec4 wpp=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nwpp=instanceMatrix*wpp;\n#endif\nvWy=(modelMatrix*wpp).y;'+(lit?PIX_GRID_V(grid):'')+(lit&&cls==='body'?'\n#ifdef USE_INSTANCING\nvPat=vec3(0.0);\n#else\nvPat=aPat;\n#endif\n':'')+'}');
    const cldLit=lit&&!!LIGHT_CLD_LIT&&sh.fragmentShader.indexOf('#include <lights_fragment_end>')>=0; // v11.288: the clouds' shadows on the direct light where the material has it (LIGHT_CLD_LIT), else after it
    sh.fragmentShader='uniform vec4 uTint;varying float vWy;'+(lit?'varying vec3 vGrid;':'')+(lit&&cls==='body'?'varying vec3 vPat;':'')+'\n'+(lit?LIGHT_PARS:'')+(cldLit?sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>'+LIGHT_CLD_LIT):sh.fragmentShader).replace('#include <fog_fragment>',(lit?PIX_GLSL(grid,cls)+(cldLit?LIGHT_GLSL_LIT:LIGHT_GLSL):'')+(band?BAND_GLSL(band):'')+'\n#include <fog_fragment>');
  };
  m.customProgramCacheKey=function(){return key+'tint'+(band||'')+(grid||'')+(cls||'');};
  if(LIGHT_FX&&key!=='glow')m.extensions={derivatives:true}; // dFdx/dFdy on WebGL1 (WebGL2 has them)
  return m;
}
// Translucency for thin things (v11.13): r128's Lambert lights both faces of a double-sided material in the vertex shader (vLightFront,
// vLightBack) and the fragment picks one by gl_FrontFacing. A blade, a bladder, a pen, a far card passes a share of the light on its far
// face through — the canopy from below, lit through at a sunset. `k` is the share (0.35 blades); a stipe or a trunk is not thin. If the
// chunk isn't the expected text it warns once and the material lights as before. A depth material (DEPTH_PASS, v11.30) has no Lambert chunk and is left alone.
const THIN_RE=/reflectedLight\.directDiffuse\s*=\s*\(\s*gl_FrontFacing\s*\)\s*\?\s*vLightFront\s*:\s*vLightBack\s*;/;let thinWarned=false;
const THIN_NL='float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',THIN_INC='#include <lights_lambert_pars_fragment>';
function thinLight(sh,k){if(sh.defines&&sh.defines.DEPTH_PASS)return;const f=sh.fragmentShader;
  if(T187){const C=THREE.ShaderChunk.lights_lambert_pars_fragment; // v11.218: r187 lights Lambert by the pixel: each light's share of the far face's light, in RE_Direct_Lambert (the normal is the face's own there)
    if(!C||C.indexOf(THIN_NL)<0||f.indexOf(THIN_INC)<0){if(!thinWarned){thinWarned=true;console.warn('thinLight: lambert chunk not as expected; blades are opaque');}return;}
    sh.fragmentShader=f.replace(THIN_INC,()=>C.replace(THIN_NL,'float dotNL = mix( saturate( dot( geometryNormal, directLight.direction ) ), saturate( - dot( geometryNormal, directLight.direction ) ), '+k.toFixed(2)+' );'));return;}if(!THIN_RE.test(f)){if(!thinWarned){thinWarned=true;console.warn('thinLight: lambert chunk not as expected; blades are opaque');}return;}
  sh.fragmentShader=f.replace(THIN_RE,'reflectedLight.directDiffuse=mix((gl_FrontFacing)?vLightFront:vLightBack,(gl_FrontFacing)?vLightBack:vLightFront,'+k.toFixed(2)+');');}
function thinBody(k){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});m.onBeforeCompile=function(sh){thinLight(sh,k);};return m;}
function cutLambert(){const m=new THREE.MeshLambertMaterial({vertexColors:true});m.cutAt=null;m.onBeforeCompile=function(sh){sh.uniforms.uCut=cutUOf(m);sh.vertexShader=CUT_V+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+FAR_CUT+FAR_FADE);};return m;} // v11.155: MAT's instanced flora (limpets, chimneys, the sheds; the fans until v11.235) fade at FLORA_FAR like the rest; the creatures are never instanced, and the cut is USE_INSTANCING's alone
const MAT=addTint(cutLambert(),'lamc',true,undefined,undefined,'body'); // creatures, small flora (instanced: the plant class in the shader). 'lamc' (v11.155): its own program now — MAT_HIT and MATBIG keep 'lam'
const MATWEB=addTint(thinBody(0.45),'lamweb',true,undefined,undefined,'body'); // v11.378: a flyer's web (creatures_builders.js webWings): MAT, with the light of the far side through it (thinLight), so a wing against the sun glows and its underside is not black
const MATGHOST=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}); // the first-person body (v11.23, player.js): drawn as nothing, still cast into the shadow map
function ghostBody(g,on){g.traverse(o=>{if(!o.isMesh)return;if(on){if(o.material!==MATGHOST){o.userData.mat0=o.material;o.material=MATGHOST;}}else if(o.userData.mat0){o.material=o.userData.mat0;o.userData.mat0=null;}});}
const MAT_HIT=addTint(new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x262626}),'lam',true,undefined,undefined,'body'); // the flush (fx.js flushBody, POLISH 24, v11.53): MAT with a pale emissive for FLUSH_T after a bite; off by default
const MATBIG=addTint(new THREE.MeshLambertMaterial({vertexColors:true}),'lam',false,undefined,undefined,'body'); // big creatures' far LOD: the full ghost
const MATLM=addTint(new THREE.MeshLambertMaterial({vertexColors:true}),'lam',false,undefined,'world','rock'); // the landmarks that are not rock (far.js): MATBIG's fog, the de-res on the world grid (v11.40; on MATBIG they took the bodies' texel)
// The foot of a boulder (v11.13): the cell's rock sinks `sink` (0.35–0.45) of its scale into the ground (chunks.js settleOn), and the
// band where it meets the sand is darkened in the vertex shader — from the sink line up over 0.8 of the scale, by 35% — the
// occlusion a shadow map would give the one place it shows. Instanced only (the cell's boulders); structures are merged and keep their light.
const ROCK_FOOT='\n#ifdef USE_INSTANCING\n{float sy=length(instanceMatrix[1].xyz);float wy=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).y;float gy=(modelMatrix*vec4(instanceMatrix[3].xyz,1.0)).y+0.4*sy;vFoot=1.0-0.35*(1.0-smoothstep(gy,gy+0.8*sy,wy));}\n#endif\n';
function rockMaterial(far,fade){const m=new THREE.MeshLambertMaterial({vertexColors:true});if(far)m.cutAt=[far,fade||FLORA_FADE];m.onBeforeCompile=function(sh){sh.uniforms.uCut=cutUOf(m); // far, fade (v11.155): the instances' fade (farCut, below), FLORA_FAR's by default — read at compile, after FLORA_FAR is declared
  sh.vertexShader=CUT_V+'varying float vFoot;\n'+sh.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n'+RUST_V).replace('#include <begin_vertex>','#include <begin_vertex>'+farCut()+'\nvFoot=1.0;'+ROCK_FOOT+FAR_FADE);
  sh.fragmentShader='varying float vFoot;\n'+sh.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.rgb*=vFoot;\n#include <fog_fragment>');};return m;}
const MATROCK=addTint(rockMaterial(),'lamrock',true,1,undefined,'rock'); // rock placed by the cell (the ledges; the boulders until v11.157, MATROCKF since): with the tide's band and the foot
const MATROCKB=addTint(new THREE.MeshLambertMaterial({vertexColors:true}),'lam',false,1,undefined,'rock'); // structures (far.js): the same with the big-thing fog
const MATSHELL=addTint(new THREE.MeshLambertMaterial({vertexColors:true}),'lam',false,undefined,undefined,'rock'); // a living structure in the tides' band (v11.182, reef.js `farMat`): MATROCKB without the band — the band is wet rock's stain, and the knolls stand in it by design; with it their tubes were a burnt grey-green beside the same animal's cream alone
// the boulders (v11.157, far.js rocksGen): drawn by the far layer to ROCK_FAR, fading over ROCK_FADE (farCut) — past ~900 m the veil leaves 3%, and on
// the low tier the far cut's start (FOG_CUT0, 620) is the end of anything
const ROCK_FAR=Math.min(900,FAR*0.62),ROCK_FADE=120,MATROCKF=addTint(rockMaterial(ROCK_FAR,ROCK_FADE),'lamrockf',true,1,undefined,'rock');
// The far cards (v11.13): a sway on uTime by the card's height above its base, so the hand-off at FLORA_FAR is not a forest going still —
// 1.2 m at 25 m up, on the sway materials' phase from the instance's x,z; the raft discs (y 0) don't move. Thin like the blades (thinLight).
const FAR_THIN=0.35; // the far things' light through them (thinLight): a lit face takes 0.65 of the sun, its back 0.35 — horizon.js HZ_CROWN_FS lights the crowns past the far plane by the same rule (v11.345)
// A vertex whose colour is below nought is its own colour (v11.509, flora.js WOOD_BARK: a tree's bark): the instance's tint is the leaves' and is taken off it again, all but how light or dark that plant is, half of it
const BARK_GLSL='#ifdef USE_COLOR\nif(vColor.g<0.0){vColor.rgb=-vColor.rgb;\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb*=(0.5+'+(0.5/WOOD_C.leaf[1]).toFixed(3)+'*instanceColor.g)/max(instanceColor.rgb,vec3(0.001));\n#endif\n}\n#endif';
function farMaterial(){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});m.onBeforeCompile=function(sh){sh.uniforms.uTime=timeU;
  sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n'+BARK_GLSL).replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{float sx=length(instanceMatrix[0].xyz),sy=length(instanceMatrix[1].xyz),sz=length(instanceMatrix[2].xyz);float hw=transformed.y*sy;float k=pow(min(hw/25.0,1.0),1.5)*1.2;float ph=uTime*0.55+instanceMatrix[3][0]*0.31+instanceMatrix[3][2]*0.23;transformed.x+=sin(ph)*k/sx;transformed.z+=sin(ph*0.7+1.3)*k*0.6/sz;}\n#endif\n');
  thinLight(sh,FAR_THIN);};return m;}
const MATFAR=addTint(farMaterial(),'lamds',true,undefined,undefined,'card'); // far impostor cards: seen from either side; small-thing fog so the swap with real kelp doesn't pop
const GLOW=addTint(new THREE.MeshBasicMaterial({vertexColors:true}),'glow'); // no FLORA entry sets `glow` since v10.1 took the bioluminescence out; kept, with its branches in chunks.js, for when it returns as events (PLANET Hooks) — one program at the boot warm-up (v11.33)
const MATT=addTint(new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:0.7}),'lamt',true,undefined,undefined,'body'); // translucent small creatures (the flicker); bakeLOD skips transparent parts, so they keep their real mesh at far LOD; a school's are baked in it (v11.505)
// The wood's shell (v11.180, world.js woodAt; DESIGN "The wood"). The terrain carries the canopy as an attribute — aWood: the cover, the canopy's height
// with its crowns' relief (m), their light, the canopy's colour (v11.293, three bytes: WOOD_DEC; the dry share to v11.292) — and every terrain vertex past the near trees' fade stands at the canopy's top in the canopy's
// colour: the cells' terrain, the far regions' and (horizon.js, by hand) the horizon's, one rule and one function, so a forest is part of the island
// from 250 km to the trees. Over FLORA_FAR − FLORA_FADE … FLORA_FAR, where the near trees shrink into their roots (farCut), it sinks to the ground and
// takes the floor's colour, so the trees stand in for it there; nearer it is the ground. No vertices, no draws: a vec4 a vertex and a few
// instructions. Not in the depth pass (the shadow map's casters are near, where the shell is down) — DEPTH_PASS shares this code (depthFor).
// A mesh without the attribute (a cell or region with no land, the warm-up's) reads TERRAIN_MAT's default, no wood.
const WOOD_DEC='float wpR=floor(aWood.w*0.0000152587890625),wpQ=aWood.w-wpR*65536.0,wpG=floor(wpQ*0.00390625);vec3 wdC=vec3(wpR,wpG,wpQ-wpG*256.0)*'+(1/255).toFixed(8)+';'; // v11.293: aWood.w's three bytes back to the canopy's colour (world.js woodAt, WOOD_Z): every step a power of two or an integer, exact in a highp float
function woodGLSL(pos){return '\n#if defined(USE_FOG)&&!defined(DEPTH_PASS)\n{'+woodK('distance((modelMatrix*vec4('+pos+',1.0)).xyz,uFogC)')+'transformed.y+=aWood.y*wdK;\n#ifdef USE_COLOR\n'+WOOD_DEC+'vColor.rgb=mix(vColor.rgb,wdC*aWood.z*wdL,aWood.x*wdF);\n#endif\n}\n#endif\n';} // uFogC: the camera (fog_pars_vertex); woodK, below, is read when a program compiles
function woodShell(m){m.onBeforeCompile=function(sh){sh.vertexShader='attribute vec4 aWood;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+woodGLSL('position'));};return m;}
const TERRAIN_MAT=addTint(woodShell(Q.phong?new THREE.MeshPhongMaterial({vertexColors:true,shininess:0,specular:0x000000}):new THREE.MeshLambertMaterial({vertexColors:true})),'terr',false,0.7,'world','terr'); // 'world' (v11.40): the cells' terrain and the far terrain de-res on one grid
TERRAIN_MAT.defaultAttributeValues={color:[1,1,1],aWood:[0,0,1,0],aFarH:[0],aFarC:[0,0,0,0],aFarN:[0,0,0],aSand:[0,0,0,0],aRock:[0,0,0,0]}; // a terrain mesh with no land carries no aWood: without this its slot would read whatever generic value WebGL last held there (three sets a material's defaults for a missing attribute)
// The hand-over (v11.323, chunks.js farTwin): a cell's vertex carries what the far terrain is under it (aFar: its height and colour; aFarN: its normal), and
// over FAR_TWIN.band m of the distance from the camera, ending at LOAD_R·CELL (the distance, not the level one: never less, so the edge is still reached by then, and from 450 m up the whole block is the far mesh's — no disc of detail under you), the cell becomes it — colour, normal and height — so by two cells (the nearest the loaded block's edge can be,
// LOAD_R) it is the far mesh's surface and the edge has nothing to show. A mesh without them (a far region, the warm-up's) reads the defaults: aFarN 0,
// no hand-over. Not in the depth pass (its casters are near). The flora still stands on the cell's ground; where the two differ by a metre at 300–430 m
// a plant's foot does too.
// v11.387: but its height, where the ground is within `low` m of the sea, by the level distance: from 320 m up all of the block was the far mesh's shape, chords 18 to 36 m long, and over a sand a metre high
// that is another shoreline than the one the water's foam is drawn by (atmosphere.js shoreFoam, the cell's own grid): white slabs and bare wedges round every bar (the person, 24 Dec 2026). Its colour and light go over as before.
const FAR_TWIN={band:150,low:[4,8]}; // m: the hand-over's width, ending at LOAD_R·CELL (chunks.js: read when the program compiles, after every file has loaded)
// The hand-over to the horizon pass (v11.324; the person, 12 Dec 2026, from 440 m over land: a line across the view ~900 m out). The main pass's ground
// ends at its far plane (FAR, by view depth); past it the horizon pass's own coarse land (horizon.js), drawn first and everywhere, under the main pass.
// From the ground the air hides the change; from high up there is little air, and the two met at a line. Over the last HZ_FADE.band of the far plane's
// depth the ground's alpha falls to nothing and it blends onto what the horizon pass left in the frame — its land at the same place — with custom
// blending, so it stays in the opaque pass (three blends a non-transparent material only by CustomBlending) and still writes depth. uHzF: the camera's
// forward in the world's axes (the view depth is vFogRel along it) and 1 while the horizon pass is drawn (horizon.js renderFrame); 0 under the water,
// where there is no horizon pass and the far plane is the fog's end: the ground opaque as ever. v11.350: the fade by distance from the eye, not
// view depth (length(vFogRel): a band by view depth swept across the land as the camera turned or tilted — the person's moving line from the
// m168 headwall, 17 Dec 2026, LAND.md decided 23); the band ends at 0.97 of FAR, inside the far plane at any angle, so nothing nearer is clipped.
const HZ_FADE={band:[0.82,0.97],u:new THREE.Vector4(0,0,-1,0)};
// The lava's layers on a steep face above the sea (v11.395; the person, 25 Dec 2026: slabs near them were the only rock a mountain showed). A shield is thousands of flows, one on
// another, and a wall cut through it shows them edge on: grey to dark bands a few metres to a hundred thick, some with a red top where the clinker lay in the air before the next came.
// Painted by the height (vWy) a pixel at a time, the same in the cells', the far regions' and the horizon's ground (horizon.js HZ_ROCK), so a band is where it was at any distance.
// t: the bands' thicknesses, m (a flow; a run of them; an age of the volcano); lum: how much each lightens or darkens; dark: the whole face darker by (basalt, wet as often as not); red: the clinker's red, on one flow in three; warp: how far a band
// wanders up and down, m, over len m — a flow is not level; mix: over how many metres along the wall one flow gives way to the next; bare: the bands come and go in patches, m along and m up (stains, scree, what grows on it); ny: the ground's upness from none to whole, as
// terrainColor greys a slope; y: from how high. Each size goes before a pixel spans it, so nothing glitters
const ROCK_L={t:[9,37,131],lum:[0.13,0.16,0.14],dark:0.18,red:[0.03,-0.1,-0.17],warp:[46,14],len:[1150,240],mix:330,bare:[260,90],ny:[0.76,0.53],y:[4,14]};
const ROCK_L_PARS='float rkH(vec2 p){p=fract(p*vec2(0.1031,0.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}\n'+
  'float rkN(vec2 p){vec2 i=floor(p),f=p-i,j=mod(i+1.0,4096.0);i=mod(i,4096.0);f=f*f*(3.0-2.0*f);return mix(mix(rkH(i),rkH(vec2(j.x,i.y)),f.x),mix(rkH(vec2(i.x,j.y)),rkH(j),f.x),f.y);}\n'+ // v11.397: the far corners wrap with the near ones (j); to v11.396 they did not, and the noise jumped along the line where its cells pass 4,096 back to 0: every layer on a wall cut off sheer there (test/layers_page.js)
  'vec2 rkB(float y,float t,float fw,float s,float m){float u=y/t,w=fw/t,i=floor(u),f=u-i,k=1.0-smoothstep(0.3,0.8,w);if(k<=0.0)return vec2(0.0);float e=clamp(w,0.1,0.5),q=smoothstep(1.0-e,1.0,f);'+ // a band's brightness −1 to 1 and its red top 0 to 1; m: from one flow to the next along the wall
  'i=mod(i,2048.0);float a=mix(rkH(vec2(i,s)),rkH(vec2(i,s+7.0)),m),b=mix(rkH(vec2(i+1.0,s)),rkH(vec2(i+1.0,s+7.0)),m);return vec2((mix(a,b,q)*2.0-1.0)*k,smoothstep(0.62,0.72,a)*smoothstep(0.55,0.8,f)*(1.0-q)*k);}\n';
const ROCK_L_GLSL=(col,y,xz,w)=>{const L=ROCK_L,n=v=>v.toFixed(5);return '{float rw='+w+'*smoothstep('+n(L.y[0])+','+n(L.y[1])+','+y+');if(rw>0.01){vec2 rp='+xz+';float ry='+y+',fw=fwidth(ry);ry+='+n(L.warp[0]*2)+'*(rkN(rp/'+n(L.len[0])+')-0.5)+'+n(L.warp[1]*2)+'*(rkN(rp/'+n(L.len[1])+'+31.0)-0.5);'+
  'float rm=smoothstep(0.35,0.65,rkN(rp/'+n(L.mix)+'+57.0));vec2 r0=rkB(ry,'+n(L.t[0])+',fw,3.0,rm),r1=rkB(ry,'+n(L.t[1])+',fw,19.0,rm),r2=rkB(ry,'+n(L.t[2])+',fw,41.0,rm);'+
  'float rs=0.3+0.7*smoothstep(0.3,0.7,rkN(vec2(rp.x-rp.y,rp.x+rp.y+ry*'+n(L.bare[0]/L.bare[1])+')/'+n(L.bare[0])+'+13.0));'+
  col+'*=exp(rw*(rs*('+n(L.lum[0])+'*r0.x+'+n(L.lum[1])+'*r1.x)+'+n(L.lum[2])+'*r2.x-'+n(L.dark)+'))*(1.0+rw*rs*min(r0.y+r1.y*0.7,1.0)*vec3('+L.red.map(n).join(',')+'));}}';};
// Sand and rock, and the line between them (v11.400; the person, 27 Dec 2026: "sections remain distinct … while keeping a more high res boundary between the two … we can't be having these triangles about"). A sandy
// floor lies to a level against the rock that stands out of it, so they meet at a line; the ground's colour was one mix from point to point, 4.5 m apart, and a triangle's edges showed in it. A cell's point now carries the
// colour it would have as sand and as rock (aSand, aRock; chunks.js TC_G) and how much of it is rock, and each pixel is the one or the other: where the rock stands higher than the sand lies, by the substrate between the points
// and an unevenness of the rock's own (n: its sizes, m; amp: how far it moves the line, in the substrate's scale). foot, rise: the sand's shade against the rock and over how much of that scale;
// two: only where the two are two colours (how far apart they are for none of it and all of it). On land and in the shallows one colour is both, and the shade alone drew dark smears with pale blobs in them (the person, 28 Dec 2026: "some kind of visual bug on surface textures").
// edge, steep: the line is only where there is a margin (chunks.js GE, in aRock's fourth: a half for none, three quarters for all of it): the substrate changing by this much a metre, 0.6% to 2% (real margins 2 to 10, idle ground under 0.6), or the ground this steep. Elsewhere it is the mix.
// hard, rag (v11.401): where the one gives way to the other within a few metres (hard: the change a metre, for none of it and all) the unevenness, in the substrate's scale, moved the line by centimetres and it ran straight from point to point; the smaller sizes are up to rag times as strong there (aRock's fourth, from three quarters to 1).
// It goes back to the mix over `far` m, which is what the far ground's mesh has; a mesh without the two (the far regions') is the mix.
const SRL={max:1.6,rub:0.8,mid:0.5,n:[9,3.1,1.05],amp:[0.17,0.09,0.025],rise:0.22,foot:0.34,far:[170,330],two:[0.03,0.12],edge:[0.006,0.02],steep:[0.42,0.55],hard:[0.03,0.13],rag:[1,1.8,4]};
// v11.509: the rust in the land's hollows (world.js RUST). A cut edge, as the line between sand and rock has: the amount a vertex carries (aSand's fourth, where aRock's fourth says land: 90 of 255) against a noise on a lattice of triangles, so its sides are straight and short; three sizes of it, each gone where a pixel is as large
const RUST_PARS="float tH(vec2 i){return rkH(mod(i+512.0,4096.0));}float tN(vec2 p){float s=(p.x+p.y)*0.36603;vec2 q=p+s,i=floor(q),f=q-i;float a=tH(i),d=tH(i+1.0);return f.x>f.y?(1.0-f.x)*a+(f.x-f.y)*tH(i+vec2(1.0,0.0))+f.y*d:(1.0-f.y)*a+(f.y-f.x)*tH(i+vec2(0.0,1.0))+f.x*d;}\n";
// What needs its neighbours' numbers (fwidth) is worked out before the branch: inside it, a pixel whose neighbour is not rust had from that neighbour whatever its register held, and the edge of a patch was a faint speck or two, another each time it was drawn (test/depth_page.js on GitHub's machines, twice,
// 2 Jan 2027: 9 and 22 pixels, 19 of the 22 among the 95 that it could touch). So `ue`, how soft the edge is, comes of the noises' own slopes: a pixel's width over each noise's, by how much of it is left.
const RUST_GLSL='\n#if defined(USE_FOG)&&!defined(DEPTH_PASS)\n{vec2 up=vFogPos.xz+vWy*vec2(0.37,0.61);float ux=length(fwidth(up)),uw=fwidth(vSand.a);if(vRock.a<0.42&&vRock.a>0.3){float uk=(1.0-smoothstep('+RUST.far[0].toFixed(1)+','+RUST.far[1].toFixed(1)+',length(vFogRel)))*smoothstep(0.03,0.08,vSand.a);if(uk>0.0){vec3 ud=vec3(0.75,0.45,0.2)*(1.0-smoothstep(vec3(1.8,0.6,0.2),vec3(4.5,1.5,0.5),vec3(ux)));float us=vSand.a*0.78-0.5+dot(ud,vec3(tN(up/4.3),tN(up/1.5+19.0),tN(up/0.5+7.0))-0.5),ue=max(0.78*uw+0.45*ux*length(ud/vec3(4.3,1.5,0.5)),0.004);diffuseColor.rgb=mix(diffuseColor.rgb,vec3('+RUST.c.map(v=>v.toFixed(3)).join(',')+')*(0.86+0.28*tN(up/2.2+71.0)),0.75*smoothstep(-ue,ue,us)*uk);}}}\n#endif\n';
// a stone's: one whose blue is below nought (far.js landRocks) has it on some of its faces, by the way a face looks and where the stone lies
const RUST_V='#if defined(USE_COLOR)&&defined(USE_INSTANCING_COLOR)\nif(instanceColor.b<0.0){vColor.b=-vColor.b;vec3 rn=floor(normal*3.0+0.5);if(fract(sin(dot(rn,vec3(12.99,78.23,37.72))+fract(instanceMatrix[3].x*0.137)*6.0)*437.58)<'+RUST.face.toFixed(2)+')vColor.rgb=vec3('+RUST.c.map(v=>(v/((ROCK.flow[0]+ROCK.flow[1]+ROCK.flow[2])/3)).toFixed(3)).join(',')+')*dot(vColor.rgb,vec3(0.3333));}\n#endif';
const SRL_GLSL=(()=>{const G=SRL,f=v=>v.toFixed(4);return '\n#if defined(USE_FOG)&&!defined(DEPTH_PASS)\nif(vRock.a>0.45){float gd=length(vFogRel),gq=vRock.a*4.0-2.0,ga=clamp(gq-1.0,0.0,1.0),gk=clamp(gq,0.0,1.0)*(1.0-smoothstep('+f(G.far[0])+','+f(G.far[1])+',gd));if(gk>0.0){vec2 gp=vFogPos.xz+vWy*vec2(0.37,0.61);float px=length(fwidth(gp)),gs=vSand.a;'+
  G.n.map((c,i)=>'gs+='+f(2*G.amp[i])+(G.rag[i]>1?'*(1.0+'+f(G.rag[i]-1)+'*ga)':'')+'*(rkN(gp/'+f(c)+'+'+f(i*37)+')-0.5)*(1.0-smoothstep('+f(c*0.35)+','+f(c*0.9)+',px));').join('')+
  'gs-='+f(G.mid)+';float ge=max(fwidth(gs),0.004),gw=smoothstep(-ge,ge,gs);float g2=smoothstep('+f(G.two[0])+','+f(G.two[1])+',length(vRock.rgb-vSand.rgb));vec3 gc=mix(vSand.rgb*(1.0-'+f(G.foot)+'*g2*smoothstep('+f(-G.rise)+',0.0,gs)),vRock.rgb,gw)*'+f(G.max)+';diffuseColor.rgb=mix(diffuseColor.rgb,gc,gk);}}\n#endif\n';})();
TERRAIN_MAT.blending=THREE.CustomBlending;TERRAIN_MAT.blendSrc=THREE.SrcAlphaFactor;TERRAIN_MAT.blendDst=THREE.OneMinusSrcAlphaFactor;
{const prev=TERRAIN_MAT.onBeforeCompile;TERRAIN_MAT.onBeforeCompile=function(sh,r){prev.call(this,sh,r);const G='\n#if defined(USE_FOG)&&!defined(DEPTH_PASS)\n';
  sh.vertexShader='attribute float aFarH;attribute vec4 aFarC;attribute vec3 aFarN;attribute vec4 aSand;attribute vec4 aRock;varying vec4 vSand;varying vec4 vRock;varying float vRk;varying float vHot;\n'+sh.vertexShader.replace('#include <beginnormal_vertex>',G+'float ftW=0.0,ftH=0.0;vSand=aSand;vRock=aRock;\n#ifdef USE_COLOR\nif(aRock.a>0.25)vColor.rgb=mix(aSand.rgb,aRock.rgb,aRock.a<0.45?0.0:clamp(aSand.a*3.0-1.0,0.0,1.0))*'+SRL.max.toFixed(2)+';\n#endif\nif(dot(aFarN,aFarN)>0.5)ftW=smoothstep('+(LOAD_R*CELL-FAR_TWIN.band).toFixed(1)+','+(LOAD_R*CELL).toFixed(1)+',distance((modelMatrix*vec4(position,1.0)).xyz,uFogC));ftH=mix(ftW,ftW*smoothstep('+(LOAD_R*CELL-FAR_TWIN.band).toFixed(1)+','+(LOAD_R*CELL).toFixed(1)+',distance((modelMatrix*vec4(position,1.0)).xz,uFogC.xz)),1.0-smoothstep('+FAR_TWIN.low[0].toFixed(1)+','+FAR_TWIN.low[1].toFixed(1)+',abs(position.y)));\n#ifdef USE_COLOR\nvColor.rgb=mix(vColor.rgb,aFarC.rgb*'+SRL.max.toFixed(2)+',ftW);\n#endif\nvHot=aFarC.a*(1.0-ftW);\n#endif\n#include <beginnormal_vertex>'+G+'objectNormal=normalize(mix(objectNormal,aFarN,ftW));\n#endif\n')
    .replace('#include <begin_vertex>','#include <begin_vertex>'+G+'transformed.y=mix(transformed.y,aFarH,ftH);vRk=(1.0-aWood.x)*(1.0-smoothstep('+ROCK_L.ny[1].toFixed(3)+','+ROCK_L.ny[0].toFixed(3)+',dot(aFarN,aFarN)>0.5?aFarN.y:normalize(normal).y));\n#endif\n'); /* vRk (v11.395): how much of a bare steep face the ground is here (ROCK_L); none under the wood. A cell's by the far mesh's normal there (its own are up on the tier whose facets come from the pixels), so the two agree where one hands over to the other */
  sh.uniforms.uHzF={value:HZ_FADE.u};sh.fragmentShader='uniform vec4 uHzF;varying float vRk;varying float vHot;varying vec4 vSand;varying vec4 vRock;\n'+ROCK_L_PARS+RUST_PARS+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>'+RUST_GLSL+SRL_GLSL+vtGround()).replace('#include <fog_fragment>',G+ROCK_L_GLSL('gl_FragColor.rgb','vWy','vFogPos.xz','vRk')+'\n#endif\n#include <fog_fragment>').replace('#include <dithering_fragment>','#include <dithering_fragment>'+G+'gl_FragColor.a=1.0-uHzF.w*smoothstep('+(FAR*HZ_FADE.band[0]).toFixed(1)+','+(FAR*HZ_FADE.band[1]).toFixed(1)+',length(vFogRel));\n#endif\n');};}
// Instanced sway: displacement in world units, scaled per instance so tall and short plants bend alike.
// bob: the whole instance rides the wave at its origin (surface rafts) and sinks by its aDip attribute (a pad under a body).
// H: the geometry's height along its growth axis in local units (dir: +1 grows up from the root, -1 hangs down from it).
// Disturbance (physics.js updateDisturbers; three vec4 arrays: uDistA xyz+radius, uDistB tail xyz+amplitude, uDistU
// velocity+flow radius). A stalk is pushed where the body is, and everything above the push goes with it: for each
// disturber the stalk is read at the body's height along it (`pd`: the body centre's projection on the stalk, clamped to
// the plant), the
// push found there — contact (out of the capsule by the depth inside, times the sample's amplitude, negative on the
// trail's rebound) plus the water the body pushes (potential flow round a sphere of radius a moving at U, the formula
// the marine snow follows, times KFLOW) — and applied to this vertex scaled by min(h/hd, 1): full from the contact
// height up, tapering to nothing at the root. So a fish at the base of a kelp stalk shoves the whole stalk aside from
// its knee up, and a fish that only brushes past it sways it. `strand` (rafts: a cluster of separate tendrils under one
// pad) reads each tendril on the vertical through its own vertex instead of the instance's axis. v9.1 read each vertex
// at its own height and ramped by height alone: the base never moved and the top only shifted when the body was up there.
const DIST_GLSL='uniform vec4 uDistA['+DIST_N+'];uniform vec4 uDistB['+DIST_N+'];uniform vec4 uDistU['+DIST_N+'];\n';
const KFLOW=0.45; // units of bend per unit of flow speed
// The tide (v10.3): rafts and colonies (bob) ride the wave plus uTide; every upright sway thing in the water (cap: MATG, MATB,
// MATS, MATM, MATW; not the tussock's MATGL) is folded down to 0.45 under the water now — the tide plus the wave at the instance's base (v11.4) — keeping 4% of its excess so the
// folded parts don't z-fight — a stipe reaching the surface at mean tide has its top 4 m in the air at a low spring, and a kelp
// does not stand in air: the canopy lies on the water instead. The current a sway instance leans to is aCur (steady) plus
// aTide (the tidal stream at full flood, chunks.js) times uTideR (the tide's rate now): on the dikes it turns with the tide.
// The current (v10.2): every sway instance carries `aCur`, the water's velocity at its base (chunks.js currentOf, world xz), and
// leans downstream by LEAN times its sway amplitude at full current (CUR_MAX), on the same height profile as the sway (k, ~h²:
// a cantilever), the tip dropping so the stalk doesn't stretch; the oscillation halves at full current (a stalk in a current
// streams and flutters; the back-and-forth is surge). v10.1 swayed about the vertical and only the colonies' baked lines trailed.
const LEAN=3.0;
// Species variants (grow.js): a flora geometry carries `vid` per vertex (which of its three variants a vertex belongs to) and the
// cell gives every instance `aVar`; vertices of the other variants collapse to the instance origin — degenerate triangles, no fill,
// one draw call per species. A geometry without `vid` (rocks, the kept plants) reads 0 for both and is untouched.
const VAR_GLSL='attribute float vid;attribute float aVar;\n',VAR_COLLAPSE='if(abs(vid-aVar)>0.5)'+GONE+'\n',
  VAR_BRANCH=VAR_COLLAPSE; // in the sway shader the collapse comes first so a collapsed vertex skips the disturbance loop (two thirds of the vertices are collapsed; the loop is the cost); since v11.125 it skips everything after it (GONE)
// The flora's draw distance (v11.12). Small flora is collapsed per instance in the shader beyond FLORA_FAR (the variants' trick:
// nothing drawn, and nothing pops as a cell), and a cell whose nearest edge is past it hides its instanced meshes and turns its far
// impostors on (chunks.js cullChunks, far.js farApplyCell). At 450 the veil leaves 6.6% contrast (world.js SEA_FOG), so what goes was
// already a ghost. The stipe, bladder, raft, colony and tidal-tree materials are not cut: their cards take over when the cell hides.
// Measured in the shelf's weed forest on an RTX 4060, 1600x900: 6.3 → 3.0 ms a frame with the loop guard below, draws 418 → 263.
// v11.155 (the person, 16 Nov 2026: rocks popping in on the plateaus "long after you see the slope they are on top of", the grass and the
// corals popping): the cut is a fade — over the last FLORA_FADE metres an instance shrinks into its own origin (its root; a boulder's sunk
// centre), so it grows out of the floor as it comes in instead of appearing. At 360 m the veil leaves ~7% of the contrast (world.js SEA_FOG),
// so the fade itself does not show; to v11.154 a hard cut, and the rocks and the fans (MATROCK, MAT) had none: a whole cell of them appeared
// at once when its nearest edge came within FLORA_FAR. farCut(far, fade) opens a material's vertex code (it declares fadeK), FAR_FADE closes
// it, after the material's own displacement. Instanced only: MAT's creatures and the depth pass (no USE_FOG) keep their size.
const FLORA_FAR=450,FLORA_FADE=90;
// The thin plants' own draw distance (v11.239; the person, 25 Nov 2026, on the work tower's report #205). A reed is 1.4–3.6 m of 7 cm rods and a strap
// blade 0.9–2 m by 0.16–0.24; at the tower's worst place (tp(72929,243), the low tier at 1070×624) 957 of the 1,157 reeds sent and 954 of the 1,175 straps
// were past 150 m — 800k of the frame's 1.33M triangles, specks a few pixels tall there. The seagrass (the strap, MATSG) is drawn to THIN_CUT on both tiers
// ("do the seagrass too"): under the water the fog has it gone by then, and nothing changed on screen. The reed (MATRD) to Q.reed: 160 m on the low tier,
// 300 on the high — at 1600×900 a reed bed at 160–250 m on a shore is clumps 15–20 px tall, and the person kept them there "for now" (option 2; the
// high tier may follow later). 250, the first guess, left ours' north shore's far bed half-faded (its clumps 200–250 m off, in the fade). Each has a material of its own (its family's program, its own uCut) and fades over the last [1] metres.
const THIN_CUT=[160,40];
// The small herbs' (v11.299: the whorl herb, the split ribbon): a metre-tall plant at 90 m is under 9 px at 1600x900, and the wet forest's floor is 46% of the land —
// past it the fade has them gone, and the fill they cost with it. Not their vertices: a pool sends a whole 72 m tile (chunks.js POOL_TILE) whose nearest point is
// within the cut, so at tp(-500,0) 3,699 whorl herbs are drawn (0.38M triangles), most past 90 m — culling a herb's pool at its own reach is the wood's pass's
const HERB_CUT=[90,25];
// The moss's (v11.300: the cushion): domes under 0.25 m tall in hummocks of a metre, under 5 px tall at 50 m — drawn to THIN_CUT to v11.299, 10,657 of
// them (1.79M triangles, 168 each) at the worst wood of report #286 (tp(46393,-14051)), the cloud forest's floor
const MOSS_CUT=[50,15];
// The wet forest's strata (v11.304, LAND.md decided 14): the trunked fan, 3.5–7.5 m on a stem a fifth of a metre thick, is 25 px tall at 140 m and its stem
// a pixel; what rides the pagodas (a coat's cushions a fifth of a metre, a climber's strands four centimetres) is under two pixels past 80 m. Each on
// MATWD's program (the cut is a uniform): its sway, so a coat or a climber bends with its host, the same phase and the same height's share
const FAN_CUT=[140,30],RIDE_CUT=[80,20];
// The reef's small animals (v11.463, MATVS: MATVD's program): cones and burrs a hand to half a metre wide, 4,300 of them on the first bay's rock alone, are two
// pixels or three at 110 m, and the water has them first
const SMALL_CUT=[110,30];
// v11.194 (analysis_project.md §4): the cut is a uniform, `uCut` (x: the near edge — an instance nearer is gone, 0 none; y: the far edge; z: the fade
// into it), each material's own (cutUOf) — made for v11.194's far copies (struck v11.201); kept, as it costs nothing and the pictures are the same.
// The numbers are the ones the shaders had as literals; a material with no cut has its far edge at NO_CUT, which nothing reaches.
const CUT_V='uniform vec4 uCut;\n',NO_CUT=1e7;
function farCut(){return '\nfloat fadeK=1.0;\n#if defined(USE_FOG)&&defined(USE_INSTANCING)\n{float fdk=distance((modelMatrix*vec4(instanceMatrix[3].xyz,1.0)).xyz,uFogC);if(fdk>uCut.y||fdk<uCut.x)'+GONE+'fadeK=1.0-smoothstep(uCut.y-uCut.z,uCut.y,fdk);'+'if(uCut.w>0.0){vec3 vq=(modelViewMatrix*vec4(instanceMatrix[3].xyz,1.0)).xyz;float rq=uCut.w*max(max(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz)),length(instanceMatrix[2].xyz))+2.0,p0=projectionMatrix[0][0],p1=projectionMatrix[1][1];if(vq.z>rq||p0*abs(vq.x)+vq.z>rq*sqrt(p0*p0+1.0)||p1*abs(vq.y)+vq.z>rq*sqrt(p1*p1+1.0))'+GONE+'}}\n#endif\n';} // uFogC: the camera (fog_pars_vertex)
// a material's cut: made at its first compile or clone (FLORA_FAR is read then, after it is declared); m.cutAt is [far, fade] or null for FLORA_FAR's
function cutUOf(m){if(!m.cutU){const a=m.cutAt||[FLORA_FAR,FLORA_FADE];m.cutU={value:new THREE.Vector4(0,a[0],a[1],VIEW_EXIT&&m.cutR?m.cutR:0)};}return m.cutU;}
// v11.211: uCut.w, the reach of the biggest thing an instanced mesh draws with the material, from its root (cutFit: the bounding sphere's centre's distance
// plus its radius) — an instance whose sphere (that, by its scale, and 2 m for the sway) is wholly outside the view exits at the top of its vertex shader, as
// one past the far edge does. 0: no such test. Every site that makes an instanced mesh with a cut material calls cutFit.
// OFF in play (VIEW_EXIT false, w 0 everywhere): on the software GPU the test cost the frame 7% and saved nothing (it runs the vertices four at a time,
// masked); a real GPU's may skip the off-screen instances' work — 34–45% of the plants' triangles on the low tier at the tower's places. The probe (F8)
// switches it on for one state and reports what it saved (probe.js, the `exit` state), so the tower's own GPU decides (CHANGELOG v11.211).
let VIEW_EXIT=false;const CUT_REG=new Set();
function viewExit(on){VIEW_EXIT=!!on;for(const m of CUT_REG)(m.cutU||cutUOf(m)).value.w=VIEW_EXIT?m.cutR:0;}
function cutFit(m,g){if(!m||(m.cutAt===undefined&&!m.cutU)||!g||!g.attributes.position)return;if(!g.boundingSphere&&g.computeBoundingSphere)g.computeBoundingSphere();const b=g.boundingSphere;if(!b||!b.center)return;const r=b.center.length()+b.radius;CUT_REG.add(m);if(!(r<=(m.cutR||0))){m.cutR=r;if(VIEW_EXIT)cutUOf(m).value.w=r;}}
const FAR_CUT=farCut(),FAR_FADE='\ntransformed*=fadeK;\n';
// The disturbance loop runs only for plants within DIST_R of the camera: every disturber is within 70 of it (physics.js
// updateDisturbers) plus a body. It ran for every vertex of every plant to the far plane; this alone was 6.3 → 4.6 ms in the forest.
// The tidewood's far copy near (v11.188; the person, 20 Nov 2026, on v11.187's "the tidewood's weight": "we can swap for now"). The real tree is ~690 triangles,
// up to 700 a cell, drawn whole to its cell's FLORA_FAR edge (its cards take over per cell past it): the heaviest plant at the shore after v11.187. Past
// TREE_LOD.d its far copy draws instead — far.js farTreeGeo, the real one's middle size in 37 triangles, the cards' own — on the pool's own instance buffers
// (chunks.js poolLod: the same matrix, tint, variant and sight flag), scaled to the instance's variant's height (hs: tidewoodB's 6, 9 and 12 m on the copy's 9).
// The swap is a cut (fade 1 m): the copy is the real one's silhouette, and at 120 m in air the haze has a little of it.
const TREE_LOD={d:120,fade:1,hs:[6/9,1,12/9]};
// The wood's far copy (v11.290, GLOBE §11.3; far.js farWoodGeo since v11.298, a copy a form — to v11.297 farPlatewoodGeo, 21 and 13 triangles for the real one's 66): on the pool's instances past WOOD_LOD.d
// (poolLod, as the tidewood's: 220 m, 90 on a tier with a light copy, Q.lod — the platewood had one past 45 m there, and a species with a far copy goes without:
// chunks.js poolPlod) and on every far region's (impostorsGen's wood branch: the same trees, chunks.js woodPick) to where it sinks into the shell; scaled whole by
// the variant (hs: the pagoda's young 0.65, canopy 1 and emergent 1.24 of H; hw its crown's width apart, v11.298; CAND_LOD and COL_LOD the other forms'); shrunk into its root
// over the shell's rise (far, ffade), so past it the shell is the forest as before; its trunk drawn in to the axis over 300–450 m (axis: past it a trunk is under a pixel and drawn as scattered pink ones, a picket fence along a cloud's shadow), so the regions' copies past 450 m are crowns on the fill.
// v11.343 (LAND.md decided 18): the rise moved out past the far plane, to where the built regions end (manageFar's FAR_R less a region's half-diagonal:
// FAR + 500 m), so the crown copies (WOOD_CROWN) stand on the shade to there; to v11.342 [FAR·0.65, FAR·0.85], where the region copies sank.
// v11.344 (LAND.md decided 19, "The field"): past the regions, the field (horizon.js FIELD) — crowns made from the horizon's own land, thinned by
// distance with the survivors widened — to WOOD_FIELD.far, and the rise moved out to its end. end: where the regions' crowns hand over to it, each
// tree at its own distance (where the built regions end); sp the field's spacing at full cover (a fifth of the horizon's lattice step: 20 m high,
// 40 low), tile its tiles in lattice steps, rs a crown's radius over sp (v11.353, the high tier: the ground one place stands for, whatever the
// trees' height — to v11.352 r × w of the crown's height, w its crowns' width over r: round m168's coast wood the regions stand 92,686 crowns where
// the field makes 33,232, so 1.8 covers the same ground by the crowns' area there; where the trees are short and many it left a quarter of the
// ground the regions' crowns cover bare), hk its height over the canopy's (0.75 + 0.3 × a hash: the regions' mean top), fade the share of a tree's
// thinning over which it shrinks away (no pop), step the metres moved between packs and turn the radians turned (a pack holds the tiles within
// cone radians of the view's sides), ms its tiles' making a frame; shape a crown's ring, apex and foot over its height (the pagoda's, far.js
// crownShape, near enough for all), wmax the most it is widened, lift its ring's normal's rise (v11.353, the high tier: to v11.352 level, so a
// crown's flat top took the light of a steep one — 5–10% darker than the regions' crowns, their faces ~0.9 up, at a high sun; LAND.md "The
// field"). (l, its light on the canopy's, went with v11.354: a crown's colour is now its own tree's, horizon.js fieldPick.) The low tier keeps v11.352's (rs 0, lift 0): there it matched at the headwall, and no width or lift tried
// bettered both places measured.
const WOOD_FIELD={end:[FAR+250,FAR+500],far:Q.lod>0?5000:8000,sp:Q.hz/5,tile:5,rs:Q.lod>0?0:0.6,w:1.8,wmax:4,fade:0.2,step:50,turn:0.25,cone:0.35,ms:2,shape:[0.85,1.03,0.56],r:0.41,lift:Q.lod>0?0:0.2,hk:[0.75,0.3]};
const WOOD_RISE=[WOOD_FIELD.far*0.8,WOOD_FIELD.far]; // v11.344: the field's end; v11.343 [FAR+250, FAR+500], where the regions end; to v11.342 [FAR*0.65,FAR*0.85] — m: the wood's shell rises the rest of the way to the canopy's top over these (woodGLSL, horizon.js HZ_WOOD); to v11.289 all of it over FLORA_FAR − FLORA_FADE … FLORA_FAR, where the trees ended
// The fill (v11.290): from r[0] to r[1] the shell rises to h of the canopy's height, in the canopy's colour at l of its light. The plates are a sheet thick, so from a
// low eye a far stand is its trunks, the plates edge-on between them (the real trees at 300–450 m were that to v11.289, the shell hiding it past them): the fill is the
// crowns' mass below the top tiers (0.81 and 0.96 of the height) and the shade under them, the way the shell stood for all of it before. Its line is under the
// lowest tier (0.66) wherever the canopy is closed.
// v11.342 (LAND.md decided 17): h 0 — the fill stands no higher than the ground, so the regions' copies stand whole on it to the rise, and it is the
// shade under them (l 0.65) — to v11.341 0.6 of the height at the canopy's full light, a bright lawn the copies' upper tiers poked through, and the
// line where the near trees ended was the line the person saw from 848 m (16 Dec 2026). lFar: the shell's light once risen (1 to v11.341) — a
// stand's mean seen from afar, its crowns' lit and shaded sides and the shade between them, so the far forest is no brighter than the trees that
// sink into it (a painted canopy, crowns hashed on the shell, was tried for it and struck: from near enough to see, its crowns read as scales).
const WOOD_FILL={r:[300,450],h:0,l:0.65,lFar:0.84};
function woodK(d){return 'float wdF=smoothstep('+WOOD_FILL.r[0].toFixed(1)+','+WOOD_FILL.r[1].toFixed(1)+','+d+'),wdR=smoothstep('+WOOD_RISE[0].toFixed(1)+','+WOOD_RISE[1].toFixed(1)+','+d+'),wdK=mix('+WOOD_FILL.h.toFixed(3)+'*wdF,1.0,wdR),wdL=mix('+WOOD_FILL.l.toFixed(3)+','+WOOD_FILL.lFar.toFixed(3)+',wdR);';} // the shell's height share (wdK), its colour's weight (wdF) and light (wdL) at distance d: woodGLSL and HZ_WOOD's one rule
// The crown copy (v11.343, LAND.md decided 18, the person 16 Dec 2026: "progressively lower poly versions of those trees"): past the region copies
// each tree is its crown alone, two four-sided cones on its widest ring (far.js crownShape, CROWN_GEO: 8 triangles; the region copy 15–69), its top lit and its
// underside in the shade. sw: the swap from the region copy, each tree at its own distance between the two (crownHash: its place), so the change is a
// scatter over 240 m, not a line (at 0.55–0.7 the low tier's nearest crowns, 550 m off, read as flat saucers). hz: from there (by distance, each tree its own again; v11.350, to v11.349 by view depth, which swept across the land as the camera turned) the horizon pass draws it (horizon.js HZ_CROWN_MAT), once
// the main pass's ground has handed over to that pass's land (HZ_FADE: under 1.3% of it left at 0.955 of FAR), and short of the far plane by the widest
// crown (the big colonnade's 34 m) — a crown there in the horizon pass under the main pass's ground half faded took the horizon land's air, not that
// ground's, and stood out of a cloud on the hill like specks; so the crowns go on past the far plane to WOOD_RISE, where they sink into the shell.
const WOOD_CROWN={sw:[FAR*0.6,FAR*0.75],hz:[FAR*0.955,FAR-40],r:0.9};
function crownHash(m){return 'fract(dot((modelMatrix*vec4('+m+'[3].xyz,1.0)).xz,vec2(0.1031,0.0731)))';} // a tree's own number in 0–1 from its place in the world: the same in every pass and copy, the pool's and the region's (v11.346: to v11.345 its place in its own mesh, which the pool and the regions count from different origins, so a near cell's tree swapped at one distance as its far copy and another as its crown)
const WOOD_LOD={d:Q.lod>0?90:220,fade:1,mid:true,hs:[0.65,1,1.24],hw:[0.63,1,1.14],far:WOOD_CROWN.sw[1],sw:WOOD_CROWN.sw,axis:[1.0,300,450]}; // far (v11.343): the region copy's reach, where every tree has gone to its crown (sw; to v11.342 WOOD_RISE[1], where it had sunk into the shell over ffade) // axis [r, from, to]: the copy's vertices within r m of its axis (the trunk) drawn in to it over from … to — a trunk is under a pixel wide past ~500 m, and drawn it is a broken line
// v11.298: one a form (flora.js pagodaB, candelabraB, colonnadeB; far.js farWoodGeo): hs and hw a variant's height and width over its form's k 1 (to v11.297 the platewood's
// three scaled whole, xyz), from the builders' own (the tops and the crowns' reach); axis the trunk's radius drawn in (the candelabra's bole and the colonnade's are thicker)
// The wood's middle copy (v11.335, the person 15 Dec 2026: LAND.md "The far trees" 3): past WOOD_LOD.d the tree itself, built again with less (grow.js JMID,
// midVariants), on the pool's own buffers to d (chunks.js poolMid, midMat), and the far copy only past it. The high tier's: the low keeps its copy from 90 m
const WOOD_MID={on:!(Q.lod>0),d:450,fade:1};
const CAND_LOD=Object.assign({},WOOD_LOD,{hs:[1.13,1,0.82],hw:[1,1,0.95],axis:[2.2,300,450]}),COL_LOD=Object.assign({},WOOD_LOD,{hs:[1,1,1],hw:[0.69,1,1.41],axis:[1.6,300,450]}),FIX_LOD=Object.assign({},WOOD_LOD,{hs:[1,1,0.75],hw:[1.36,1,0.76],axis:[1.0,300,450]}); // v11.304: the pale emergent's (flora.js fixerB: the parasol as tall as the billowed and 1.36 as wide, the young 0.75 and 0.76) // v11.298.1: the colonnade's hw [0.72, 1, 1.32] to v11.298 (its laterals reach further on the big one)
const WOOD_LODS=[WOOD_LOD,CAND_LOD,COL_LOD,FIX_LOD]; // v11.343: by form, as far.js WOOD_FAR (the crowns' hs and hw)
// the crown copy's material (v11.343, WOOD_CROWN): the region copy's light (farMaterial), drawn from its tree's swap (sw) to its hand-over to the horizon pass
// (hz, by distance, v11.350; while uHzF.w says the horizon pass is drawn; with no horizon pass, under the water, to the far plane), and gone past its own end
// (WOOD_FIELD.end, v11.344: the field takes over there; v11.343 sunk over WOOD_RISE as the shell rose). One geometry for every form (far.js CROWN_GEO, a unit crown): each tree's own shape is its instance's aShape (the ring's height,
// the apex's, the foot's, the ring's radius: its form's, by its variant's height and width), and the faces' normals are made from it (CROWN_GLSL), so a
// region's crowns are one draw a pass.
const CROWN_GLSL='float yy=position.y>0.5?aShape.y:(position.y<-0.5?aShape.z:aShape.x);vec3 cp=vec3(position.x*aShape.w,yy,position.z*aShape.w);'; // the vertex: the ring (y 0), the apex (1), the foot (−1)
const CROWN_N_GLSL='vec3 crownN(){float h=normal.y>0.0?aShape.y-aShape.x:aShape.x-aShape.z;return normalize(vec3(h*normal.x,normal.y*aShape.w*0.70711,h*normal.z));}'; // a face's normal: its mid-angle (normal.xz) and side (normal.y), over a quarter of the ring (cos 45°)
function crownMaterial(){const m=farMaterial(),ob=m.onBeforeCompile,C=WOOD_CROWN,H=crownHash('instanceMatrix');m.onBeforeCompile=function(sh){ob.call(m,sh);sh.uniforms.uHzF={value:HZ_FADE.u};
  sh.vertexShader='attribute vec4 aShape;uniform vec4 uHzF;\n'+CROWN_N_GLSL+'\n'+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=crownN();').replace('#include <begin_vertex>','#include <begin_vertex>\n'+CROWN_GLSL+'transformed=cp;\n#if defined(USE_FOG)&&defined(USE_INSTANCING)\n{vec3 cb=(modelMatrix*vec4(instanceMatrix[3].xyz,1.0)).xyz;float ld=distance(cb,uFogC),hh='+H+';if(ld<=mix('+C.sw[0].toFixed(1)+','+C.sw[1].toFixed(1)+',hh))'+GONE+'if(uHzF.w>0.5&&ld>mix('+C.hz[0].toFixed(1)+','+C.hz[1].toFixed(1)+',hh))'+GONE+'if(ld>mix('+WOOD_FIELD.end[0].toFixed(1)+','+WOOD_FIELD.end[1].toFixed(1)+',hh))'+GONE+'}\n#endif\n');};m.hideAll=true;return m;}
function lodMaterial(L){const m=farMaterial(),ob=m.onBeforeCompile;m.onBeforeCompile=function(sh){ob.call(m,sh);sh.vertexShader='attribute float aVar;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#if defined(USE_FOG)&&defined(USE_INSTANCING)\n{float ld=distance((modelMatrix*vec4(instanceMatrix[3].xyz,1.0)).xyz,uFogC);if(ld<'+(L.mid&&WOOD_MID.on?WOOD_MID.d-WOOD_MID.fade:L.d-L.fade).toFixed(1)+')'+GONE+(L.sw?'if(ld>mix('+L.sw[0].toFixed(1)+','+L.sw[1].toFixed(1)+','+crownHash('instanceMatrix')+'))'+GONE:'')+(L.axis?'if(dot(transformed.xz,transformed.xz)<'+(L.axis[0]*L.axis[0]).toFixed(2)+')transformed.xz*=1.0-smoothstep('+L.axis[1].toFixed(1)+','+L.axis[2].toFixed(1)+',ld);':'')+'}\n#endif\ntransformed'+(L.xyz?'':'.y')+'*=aVar<0.5?'+L.hs[0].toFixed(4)+':(aVar<1.5?'+L.hs[1].toFixed(4)+':'+L.hs[2].toFixed(4)+');\n'+(L.hw?'transformed.xz*=aVar<0.5?'+L.hw[0].toFixed(4)+':(aVar<1.5?'+L.hw[1].toFixed(4)+':'+L.hw[2].toFixed(4)+');\n':''));};m.hideAll=true;return m;} // hideAll (v11.298): it shows the pool's far instances and its near ones past the cut (HIDE_ALL) // sw (v11.343, the wood's): gone past its tree's swap to the crown (WOOD_CROWN; v11.290–342 far and ffade, shrunk into its root over the shell's rise); xyz: the variant scaled whole; hw (v11.298): its width apart from its height (hs) // the near cut where the real one's fade begins, so the two overlap by the fade, never leave a gap
const DIST_R=90,DIST_GUARD='\n#ifdef USE_FOG\nif(distance(base,uFogC)<'+DIST_R.toFixed(1)+')\n#endif\n';
// cut: collapsed beyond FLORA_FAR (the small things); the impostored species leave it off
function swayMaterial(amp,freq,hn,dir,bob,H,strand,cap,cut,thin){
  const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  m.cutAt=cut===true?null:Array.isArray(cut)?cut:[NO_CUT,1]; // v11.194: every sway material has the cut in its code (a far copy can take over any of them, chunks.js poolLod)
  m.onBeforeCompile=function(sh){
    if(thin)thinLight(sh,thin);
    sh.uniforms.uCut=cutUOf(m);sh.uniforms.uChop=chopU;sh.uniforms.uTime=timeU;sh.uniforms.uWhl=WHL_U.uWhl;sh.uniforms.uDistA=distU;sh.uniforms.uDistB=distBU;sh.uniforms.uDistU=distUU;sh.uniforms.uTide=tideU;sh.uniforms.uTideR=tideRU;
    sh.vertexShader=CUT_V+'uniform float uTime;uniform float uTide;uniform float uTideR;attribute vec2 aCur;attribute vec2 aTide;\n'+WHL_V+WHL_LEAN+VAR_GLSL+DIST_GLSL+(bob?'attribute float aDip;\n':'')+(bob||cap?'uniform sampler2D uFloorMap;uniform vec2 uWmO;\n'+WAVE_DEP_GLSL+WAVE_GLSL+reachGLSL('seaReach','uChop'):'')+sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n'+FAR_CUT+VAR_BRANCH+'{float sx=length(instanceMatrix[0].xyz),sy=length(instanceMatrix[1].xyz),sz=length(instanceMatrix[2].xyz);float ph=uTime*'+freq.toFixed(2)+'+instanceMatrix[3][0]*0.31+instanceMatrix[3][2]*0.23;float hw=max(transformed.y*'+dir.toFixed(1)+',0.0)*sy;float k=clamp(hw/'+hn.toFixed(2)+',0.0,1.3);k=k*k;'+
      'vec3 gd=normalize((modelMatrix*vec4(instanceMatrix[1].xyz,0.0)).xyz)*'+dir.toFixed(1)+';float hmax='+H.toFixed(2)+'*sy;'+
      (strand?'vec3 base=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz-gd*hw;':'vec3 base=(modelMatrix*vec4(instanceMatrix[3].xyz,1.0)).xyz;')+
      'vec3 push=vec3(0.0);\n#ifndef DEPTH_PASS\n'+DIST_GUARD+ // at rest in the world's shadow map (v11.30): no pushes, no sway, no wave
      'for(int i=0;i<'+DIST_N+';i++){vec4 A=uDistA[i];if(A.w<=0.0)continue;vec4 Bv=uDistB[i];vec4 Uv=uDistU[i];'+
        'vec3 Cb=(A.xyz+Bv.xyz)*0.5;float hd=clamp(dot(Cb-base,gd),0.25,hmax);vec3 pd=base+gd*hd;vec3 q=vec3(0.0);'+
        'vec3 ab=Bv.xyz-A.xyz;float l2=dot(ab,ab);float tt=l2>1e-4?clamp(dot(pd-A.xyz,ab)/l2,0.0,1.0):0.0;vec3 dv=pd-(A.xyz+ab*tt);float dl=length(dv);if(dl<A.w)q+=Bv.w*(A.w-dl)*(dv/max(dl,0.05));'+
        'float a=Uv.w;if(a>0.0){vec3 rv=pd-Cb;float r2=dot(rv,rv);if(r2<16.0*a*a){float r=max(sqrt(r2),a);vec3 rh=rv/r;float inv=a*a*a/(2.0*r*r*r);float ur=dot(Uv.xyz,rh);q+='+KFLOW.toFixed(2)+'*(inv*(3.0*ur*rh-Uv.xyz)+Uv.xyz*0.6*exp(-(r-a)/(0.35*a)));}}'+
        'push+=q*min(hw/hd,1.0);}'+
      'push.y*=0.3;float pl=length(push);if(pl>2.6)push*=2.6/pl;\n#endif\n'+
      'vec2 cv=aCur+aTide*uTideR;float cs=length(cv),cf=min(cs*'+(1/CUR_MAX).toFixed(4)+',1.0);if(cs>0.001&&hw>0.0){float dl=min('+(LEAN*amp).toFixed(3)+'*k*cf,hw*0.85);push+=vec3(cv.x,0.0,cv.y)*(dl/cs)-gd*(dl*dl/(2.0*max(hw,0.3)));}'+
      'if(uWhl.w>0.0&&hw>0.0)push+=whlLean(base.xz,gd,hw,ph);'+ // v11.385: laid over by a whirlpool
      'mat3 im=mat3(instanceMatrix);transformed+=vec3(dot(im[0],push)/(sx*sx),dot(im[1],push)/(sy*sy),dot(im[2],push)/(sz*sz));'+
      '\n#ifndef DEPTH_PASS\nfloat sa=1.0-0.5*cf;transformed.x+=sin(ph)*k*sa*'+amp.toFixed(2)+'/sx;transformed.z+=sin(ph*0.7+1.3)*k*sa*'+(amp*0.6).toFixed(2)+'/sz;\n#endif\n'+
      (bob?'\n#ifdef DEPTH_PASS\ntransformed.y+=(uTide-aDip)/sy;\n#else\nvec2 dwB=waveDep(instanceMatrix[3].xz,uTide);'+ARR_AT('instanceMatrix[3].xz')+'vec3 rcB=seaReach(instanceMatrix[3].xz,uTide,uTime,dwB);transformed.y+=(waveH(instanceMatrix[3].xz,uTime,0.0,vec2(rcB.x,dwB.y))+rcB.y-whlDip(instanceMatrix[3].xz,0.0)+uTide-aDip)/sy;\n#endif\n':cap?'float wy=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).y;float wl=uTide-0.45;\n#ifndef DEPTH_PASS\nif(wy>uTide-1.8){vec2 dwB=waveDep(base.xz,uTide);'+ARR_AT('base.xz')+'vec3 rcB=seaReach(base.xz,uTide,uTime,dwB);wl+=waveH(base.xz,uTime,0.0,vec2(rcB.x,dwB.y))+rcB.y;}\nif(uWhl.w>0.0)wl-=whlDip((modelMatrix*instanceMatrix*vec4(transformed,1.0)).xz,0.0);\n#endif\ntransformed.y-=max(wy-wl,0.0)*0.96/sy;':'')+'}'+(cut?FAR_FADE:'')).replace('#include <color_vertex>','#include <color_vertex>\n'+BARK_GLSL);
  };
  m.sway=true; // the cell gives its instances aCur (chunks.js makeInstanced)
  return addTint(m,'sway'+amp+freq+hn+dir+(bob?'b':'')+H+(strand?'s':'')+(cap?'c':'')+(cut?'x':'')+(thin?'t'+thin:''),true,undefined,undefined,thin?'blade':'plant');
}
// rigid flora with variants: Lambert, double-sided (the cones' comb legs and the stars are planes), the collapse and nothing else
// The sessile animals breathe (v11.13): a 2.5% radial pulse of everything above 0.25 m local, 0.4–0.6 Hz, phase from the instance's x,z —
// the tubes, cups, lilies, tulips, chains, burrs and loops, which were rigid. Crusts and cones under 0.25 m don't move; a collapsed vertex stays at zero.
const PULSE_GLSL='{float pp=uTime*0.7+instanceMatrix[3][0]*0.37+instanceMatrix[3][2]*0.29;float pk=smoothstep(0.25,1.0,transformed.y)*0.025*(1.0+0.5*sin(pp*1.7));transformed.xz*=1.0+pk*sin(pp);}';
function varMaterial(dead){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});m.cutAt=null;m.onBeforeCompile=function(sh){sh.uniforms.uCut=cutUOf(m);sh.uniforms.uTime=timeU;sh.vertexShader=CUT_V+'uniform float uTime;\n'+VAR_GLSL+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+FAR_CUT+VAR_COLLAPSE+(dead?'':'\n#if defined(USE_INSTANCING)&&!defined(DEPTH_PASS)\n'+PULSE_GLSL+'\n#endif\n')+FAR_FADE);};return addTint(m,dead?'lamvd':'lamv',true,undefined,undefined,'plant');} // no breathing in the world's shadow map (v11.30) // cut beyond FLORA_FAR too (v11.12)
const MATV=varMaterial(),MATVD=varMaterial(true),MATVS=varMaterial(true);MATVS.cutAt=SMALL_CUT; // MATVD: the variants without the breath — a stranded float is a corpse (v11.31.4)
// (v11.33: fogExtinctOnly is gone — nothing has called it since the glow clouds went in v10.1. The rule it carried stands and the
// light shafts re-implement it by hand: an additive thing must lose its own colour with distance and never take the veil's.)
const MATG=swayMaterial(0.35,1.6,2.4,1,false,2.4,false,true,true,0.35),MATSG=swayMaterial(0.35,1.6,2.4,1,false,2.4,false,true,THIN_CUT,0.35),MATB=swayMaterial(3.0,0.5,45,1,false,1.0,false,true,false,0.3),MATR=swayMaterial(2.2,0.9,12,-1,true,12,true,false,false,0.2), // the bladder, rafts and colonies: no cut, their cards take over
  MATW=swayMaterial(0.5,1.1,6,1,false,6.5,false,true,true,0.35), // whip corals bend too (fans are rigid and solid since v9.1); cut beyond FLORA_FAR
  MATS=swayMaterial(3.2,0.7,40,1,false,1.0,false,true), // the stipe: unit height stretched to the surface like the bladder, a slower deeper sway; no cut (the cards)
  MATSC=swayMaterial(3.2,0.7,40,1,false,1.0,false,true,true), // the stipeling (v11.155): the stipe's sway with the cut and its fade — it has no card, and on MATS a cell's young popped in at once at FLORA_FAR
  MATM=swayMaterial(1.6,1.0,12,1,false,14,false,true,true,0.35), // mid-height weed (ladder, ribbon, the pen): bends over its top ten metres; cut
  MATGL=swayMaterial(0.35,1.6,2.4,1,false,2.4,false,false,true,0.35), // the tussock: the grass sway on land, never folded to the water (cap); cut
  MATRD=swayMaterial(0.35,1.6,2.4,1,false,2.4,false,false,Q.reed,0.35), // the reed (v11.239): MATGL with its own cut, Q.reed — the same program (the cut is a uniform)
  MATGT=swayMaterial(0.35,1.6,2.4,1,false,2.4,false,false,THIN_CUT,0.35), // the ground cover (v11.296: the tussock, the brake, the cushion): MATGL drawn to THIN_CUT as the seagrass is — under a metre or two, specks past it, and the turf's paint carries it from there
  MATGH=swayMaterial(0.35,1.6,2.4,1,false,2.4,false,false,HERB_CUT,0.35), // the small herbs (v11.299: the whorl herb, the split ribbon): MATGT to HERB_CUT — the same program (the cut is a uniform)
  MATGM=swayMaterial(0.35,1.6,2.4,1,false,2.4,false,false,MOSS_CUT,0.35), // the moss (v11.300: the cushion): MATGT to MOSS_CUT, the same program
  MATTR=swayMaterial(0.3,0.45,9,1,false,14,false,false,[TREE_LOD.d,TREE_LOD.fade]), // the tidal forest (v11): a trunk in the wind — a slow sway from the crown, never capped to the water, never leaning to the current (land: chunks.js makeInstanced gives it no aCur); since v11.188 cut at TREE_LOD.d, where its far copy takes over (MATTRF), to v11.187 drawn whole to its cell's FLORA_FAR edge
  MATWD=swayMaterial(0.25,0.35,18,1,false,27,false,false,[WOOD_LOD.d,WOOD_LOD.fade],0.25), // the platewood (v11.180): a tall trunk in the wind, its plates lit through a little (thin); cut at WOOD_LOD.d, where its far copy takes over (MATWDF; to v11.289 at FLORA_FAR, where the terrain's shell rose)
  MATFT=swayMaterial(0.25,0.35,18,1,false,27,false,false,FAN_CUT,0.25), // v11.304: the trunked fan, MATWD's program to FAN_CUT
  MATRI=swayMaterial(0.25,0.35,18,1,false,27,false,false,RIDE_CUT,0.25); // v11.304: the pagodas' riders (the coats, the climbers), MATWD's program to RIDE_CUT: they bend as their host does
MATTR.land=true;MATWD.land=true;MATFT.land=true;MATRI.land=true; // thin (the last argument, v11.13): the share of the far face's light that comes through a blade — the weed, bladders, rafts, whips, the tussock; not the stipe, not the trunks
const MATTRF=addTint(lodMaterial(TREE_LOD),'lamdslod',true,undefined,undefined,'card'); // the tidewood's far copy near (v11.188, TREE_LOD): MATFAR's light and sway, cut inside TREE_LOD.d, scaled by the variant
if(WOOD_MID.on)MATWD.hideWin=HIDE_WOOD; // v11.335: the whole tree shows its near tiles only, never one past its middle copy (AFAR)
const MATWDF=addTint(lodMaterial(WOOD_LOD),'lamdslodw',true,undefined,undefined,'card'); // the platewood's far copy (v11.290, WOOD_LOD): on its pool past WOOD_LOD.d and on every far region's instances, one program
const MATWDFC=addTint(lodMaterial(CAND_LOD),'lamdslodc',true,undefined,undefined,'card'),MATWDFL=addTint(lodMaterial(COL_LOD),'lamdslodl',true,undefined,undefined,'card'); // v11.298: the candelabra's and the colonnade's far copies (CAND_LOD, COL_LOD), as MATWDF
const MATWDFX=addTint(lodMaterial(FIX_LOD),'lamdslodx',true,undefined,undefined,'card'); // v11.304: the pale emergent's far copy (FIX_LOD), as MATWDF
const MATWDK=addTint(crownMaterial(),'lamdscrown',true,undefined,undefined,'card'); // v11.343: the crown copies (WOOD_CROWN), every form
// The far ground plants (v11.347, LAND.md decided 22, "The far shrubs"; far.js SHRUB, shrubsGen, shrubPack): the bigger ground plants past their own cut —
// the tussock, the fan brake, the scrub, the trunked fan — each a crown's two cones (CROWN_GEO, aShape: ring, apex, foot, radius in metres: a squat
// dome, the fan tree's a fan on a spindle), placed by the regions by the plant's own rules. aShr: its hash, and the band it grows in over (`grow`) at
// its own distance — where the real one shrinks away (its material's cut), so the two cross. Past d0 it thins by (d0 / d)² with the survivors widened
// by the share's root (to wmax: the same ground covered, the speckle's strength kept), shrinking away over the last `fade` of its share; it ends over
// `end`, short of the far plane. step: the metres moved between packs (one mesh, far.js shrubPack: each cell's prefix by its hash to its share).
const SHRUB_FAR={d0:FAR*0.15,end:[FAR*0.75,FAR*0.94],wmax:4,fade:0.2,grow:25,step:30};
function shrubMaterial(){const m=farMaterial(),ob=m.onBeforeCompile,S=SHRUB_FAR,f=v=>v.toFixed(4);m.onBeforeCompile=function(sh){ob.call(m,sh);
  sh.vertexShader='attribute vec4 aShape;attribute vec4 aShr;\n'+CROWN_N_GLSL+'\n'+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=crownN();').replace('#include <begin_vertex>','#include <begin_vertex>\n'+CROWN_GLSL+
    '\n#if defined(USE_FOG)&&defined(USE_INSTANCING)\n{vec3 cb=(modelMatrix*vec4(instanceMatrix[3].xyz,1.0)).xyz;float ld=distance(cb,uFogC),hh=aShr.x,nc=mix(aShr.y,aShr.z,fract(hh*61.7)),k=min(1.0,'+f(S.d0)+'/max(ld,1.0));k*=k;if(ld<nc||hh>=k)'+GONE+
    'float s=smoothstep(nc,nc+'+f(S.grow)+',ld)*(1.0-smoothstep(k*'+f(1-S.fade)+',k,hh))*(1.0-smoothstep('+f(S.end[0])+','+f(S.end[1])+',ld));if(s<=0.0)'+GONE+'cp.xz*=s*min(inversesqrt(k),'+f(S.wmax)+');cp.y*=s;}\n#endif\ntransformed=cp;');};m.hideAll=true;return m;}
const MATSHR=addTint(shrubMaterial(),'lamdsshrub',true,undefined,undefined,'card');
// ---------- the variants pulled (v11.187, grow.js VPULL; DESIGN "The flora's vertices") ----------
// A pulled species' geometry is n vertices that carry only their number (aPull); the vertex shader fetches the instance's own variant's vertex from
// VPULL_TEX (chunks.js fills it from every species once FLORA is whole) before three's chunks read it: position, normal and colour stand in for the
// attributes at begin_vertex, beginnormal_vertex and color_vertex (r128's chunks, written out), and the collapse goes (every vertex is the instance's own;
// the padding leaves at once). The material is a copy of the species' own with its key + 'pull', so the shared one still draws the packed geometries
// (the bestiary's, a WebGL1 machine's) and the depth pass takes the same code through depthFor.
let VPULL_TEX=null;const vpullMats=new Map();
const VPULL_V='uniform highp sampler2D uPull;attribute vec2 aPull;vec3 pPos,pNor,pCol;\n';
const VPULL_MAIN=()=>'{int v=int(aPull.x+aVar*aPull.y+0.5);ivec2 q=ivec2((v%'+VPULL.row+')*3,v/'+VPULL.row+');vec4 pa=texelFetch(uPull,q,0);if(pa.w>0.5)'+GONE+'pPos=pa.xyz;pNor=texelFetch(uPull,q+ivec2(1,0),0).xyz;pCol=texelFetch(uPull,q+ivec2(2,0),0).xyz;}\n';
const VPULL_COLOR=T187?'\n#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )\nvColor=vec4(1.0);\n#endif\n#ifdef USE_COLOR\nvColor.rgb*=pCol;\n#endif\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb*=instanceColor.xyz;\n#endif\n' // v11.218: r187's vColor is a vec4 whenever it is declared (its color_pars_vertex)
  :'\n#if defined( USE_COLOR_ALPHA )\nvColor=vec4(1.0);\n#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )\nvColor=vec3(1.0);\n#endif\n#ifdef USE_COLOR\nvColor.rgb*=pCol;\n#endif\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb*=instanceColor.xyz;\n#endif\n'; // r128's color_vertex on the fetched colour (a vec3 unless USE_COLOR_ALPHA)
// v11.335: an instance that draws nothing leaves before the pull's three fetches — hidden (aHide outside its window) or past its cut (uCut, by its own
// distance: the wood's middle copy draws its pool's near trees' instances and leaves them here) — where to v11.334 it left after them, at begin_vertex
function vpullEarly(vs){return (vs.indexOf('uniform vec2 uHide')>=0?'\n#if defined(USE_INSTANCING)&&!defined(DEPTH_PASS)\nif(aHide<uHide.x||aHide>uHide.y)'+GONE+'\n#endif\n':'')+(vs.indexOf('uniform vec4 uCut')>=0?'\n#if defined(USE_FOG)&&defined(USE_INSTANCING)\n{float fdk0=distance((modelMatrix*vec4(instanceMatrix[3].xyz,1.0)).xyz,uFogC);if(fdk0>uCut.y||fdk0<uCut.x)'+GONE+'}\n#endif\n':'');}
function vpullGLSL(sh,main){sh.uniforms.uPull={value:VPULL_TEX};
  sh.vertexShader=VPULL_V+sh.vertexShader.split(VAR_COLLAPSE).join('').replace('void main() {','void main() {\n'+vpullEarly(sh.vertexShader)+(main||VPULL_MAIN)()).replace('#include <color_vertex>',VPULL_COLOR).replace('#include <beginnormal_vertex>','vec3 objectNormal=pNor;').replace('#include <begin_vertex>','vec3 transformed=pPos;');}
function vpullMat(m){let p=vpullMats.get(m);if(p)return p;p=m.clone();const ob=m.onBeforeCompile,key=m.customProgramCacheKey();
  if(m.cutAt!==undefined||m.cutU){p.cutU={value:cutUOf(m).value.clone()};} // v11.194: its own cut (poolLod moves it); the depth pass keeps the base's
  p.onBeforeCompile=function(sh){ob.call(m,sh);vpullGLSL(sh,m.pullMain);if(p.cutU&&!(sh.defines&&sh.defines.DEPTH_PASS))sh.uniforms.uCut=p.cutU;};p.customProgramCacheKey=function(){return key+'pull';};
  for(const k of ['sway','land','noCast','extensions','defaultAttributeValues'])if(m[k]!==undefined)p[k]=m[k];vpullMats.set(m,p);return p;}
// a plant's light copy draws with its pulled material's twin (v11.241): the same program (the same key), its own aHide window (HIDE_FAR), the same cut
const plodMats=new Map();
function plodMat(m){const p0=vpullMat(m);let p=plodMats.get(p0);if(p)return p;p=p0.clone();const ob=p0.onBeforeCompile,key=p0.customProgramCacheKey;
  p.onBeforeCompile=function(sh){ob.call(p0,sh);sh.uniforms.uHide=HIDE_FAR;};p.customProgramCacheKey=key;if(p0.cutU)p.cutU=p0.cutU;
  for(const k of ['sway','land','extensions','defaultAttributeValues','cutAt','cutR'])if(p0[k]!==undefined)p[k]=p0[k];plodMats.set(p0,p);return p;}
// the wood's middle copy (v11.335) draws with its tree's material's twin — pulled or not, as the tree's pool is — the same program, its own window (HIDE_MID)
// and its own cut: from where the tree's fade begins to WOOD_MID.d, fading over the last WOOD_MID.fade as the tree does into it
const midMats=new Map();
function midMat(b){let p=midMats.get(b);if(p)return p;p=b.clone();const ob=b.onBeforeCompile;p.cutU={value:new THREE.Vector4(WOOD_LOD.d-WOOD_LOD.fade,WOOD_MID.d,WOOD_MID.fade,0)};
  p.onBeforeCompile=function(sh){ob.call(b,sh);sh.uniforms.uHide=HIDE_MID;if(!(sh.defines&&sh.defines.DEPTH_PASS))sh.uniforms.uCut=p.cutU;};p.customProgramCacheKey=function(){return b.customProgramCacheKey();};
  for(const k of ['sway','land','extensions','defaultAttributeValues'])if(b[k]!==undefined)p[k]=b[k];midMats.set(b,p);return p;}
