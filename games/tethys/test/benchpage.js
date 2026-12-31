// test/benchpage.js — the page the browser benches run the game in (test/bench_creatures.js, v11.149; test/gpu.js, v11.179): any tree's
// sources served as build.js writes dev.html, on a clock of the bench's own, with Math.random seeded — so a run is the same run every time, and
// two trees (BASE, and here) can be compared draw for draw. Not a test of its own.
//   pageOf(root)          the page's html: this tree's shell (or the root's own), the seed and the clock, three.js r128's module from cdnjs, the root's
//                         src/ in its order.txt's order
//   serve(root, iso)      a local server for it (`/` and `/bench.html` the page, the rest the root's files); `.address().port`. iso: the page
//                         cross-origin isolated (COOP and COEP), so its clock reads to 5 µs, not 100 (v11.237.1: a body's rebuild is ~0.15 ms)
//   open(pw, root, opt)   a browser of its own (software WebGL), the page loaded: {browser, page, server, errs, close()}. opt: {width, height,
//                         init: [functions run in the page before any script, e.g. tools/lib/browser.ts glCounting], iso: as serve's}
//   bootThrough(page)     the boot run through to the menu's world, the same frames every run (main.js BOOT)
//   playwright()          Playwright: PLAYWRIGHT_MODULE, else the global one (a cloud session has one; CI installs one)
// In the page: performance.now and requestAnimationFrame are the bench's (the page's clock is still between steps, so a streaming budget never
// runs out: each frame generates one whole cell and one whole far region), setTimeout runs at once, and `__step(n)` runs n frames of 1000/60 ms (`window.__FRAME_MS` another: v11.210, a screen at another rate).
// `__real()` is the wall clock, for the benches' own timings.
// Pointer lock is never asked for (v11.328.1): choose() asks for it (input.js tryLock), headless Chrome grants it without a click, and from then on
// its renderer and browser processes grow by up to 1 GB every 10 s of wall clock whenever the machine is short of cores (none with four free; ~1 GB
// per 10 s on one core, the page idle) — on CI the first shot of depth_page lost 7 GB to it on v11.327 and was killed at 1 GB free on v11.328 (main,
// 14 Dec 2026). The lock only steers the mouse (input.js `locked`), which no bench moves.
'use strict';
const fs=require('fs'),path=require('path'),http=require('http'),{execSync}=require('child_process');
const here=path.join(__dirname,'..');
function playwright(){try{return require(process.env.PLAYWRIGHT_MODULE||'playwright');}catch(e){return require(path.join(execSync('npm root -g',{encoding:'utf8'}).trim(),'playwright'));}}
const THREE_URL=fs.readFileSync(path.join(here,'build.js'),'utf8').match(/const THREE_URL='([^']+)'/)[1]; // build.js's three.js (v11.215): one address to change
// THREE=187 (v11.218, the upgrade's work): the page on r187 instead — its module, and by an import map its minified core (cdnjs minified the module
// itself and kept its import of the unminified core, 1.5 MB). For comparing the two versions' pictures and costs; the game ships build.js's.
const THREE_ALT={'187':{url:'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.187.0/three.module.min.js',map:{'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.187.0/three.core.js':'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.187.0/three.core.min.js'}}};
const THREE_PAGE=THREE_ALT[process.env.THREE||'']||{url:THREE_URL,map:null};
function pageOf(root){const shell=fs.readFileSync(path.join(fs.existsSync(path.join(root,'shell.html'))?root:here,'shell.html'),'utf8'),order=fs.readFileSync(path.join(root,'src/order.txt'),'utf8').split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#'));
  const seed='<script>(function(){let s=20261114>>>0;Math.random=function(){s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};'+ // mulberry32: the same draws in every run
    'window.__noHome=1;const real=performance.now.bind(performance);window.__real=real;let now=0,raf=null;performance.now=()=>now;window.requestAnimationFrame=f=>{raf=f;return 1;};window.setTimeout=(f)=>{f();return 1;};'+ // the page's own clock: still between the bench's steps
    'let su=777;window.__uuidR=function(){su=(su+0x6D2B79F5)>>>0;let t=su;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};'+ // three's UUIDs on a stream of their own (below)
    'Element.prototype.requestPointerLock=function(){};'+ // no pointer lock (above)
    'window.__step=n=>{for(let i=0;i<n;i++){const f=raf;raf=null;if(!f)break;now+=window.__FRAME_MS||1000/60;f(now);}};})();</script>\n';
  // three.js as dev.html takes it (v11.215): its module, then the src files deferred — the two run in order, before the page's load event
  return shell.replace('<!--SCRIPTS-->',()=>(THREE_PAGE.map?'<script type="importmap">'+JSON.stringify({imports:THREE_PAGE.map})+'</script>\n':'')+seed+'<script type="module">import * as T from "'+THREE_PAGE.url+'";window.THREE=Object.assign({},T);</script>\n'+order.map(n=>'<script defer src="src/'+n+'.js"></script>\n').join(''));}
function serve(root,iso){const html=pageOf(root);return new Promise(ok=>{const s=http.createServer((req,res)=>{const u=decodeURIComponent(new URL(req.url,'http://x').pathname);if(u==='/'||u==='/bench.html'){res.writeHead(200,Object.assign({'content-type':'text/html'},iso?{'cross-origin-opener-policy':'same-origin','cross-origin-embedder-policy':'require-corp'}:{}));res.end(html);return;}
  const p=path.normalize(path.join(root,u));if(!p.startsWith(root)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){res.writeHead(404).end();return;}res.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript':p.endsWith('.html')?'text/html':'application/octet-stream'});fs.createReadStream(p).pipe(res);});s.listen(0,'127.0.0.1',()=>ok(s));});}
// three.js r128 draws four Math.random() for every geometry's UUID (its ct()): a build that makes fewer geometries (v11.149's replay) would shift
// every later draw — the arms' phases — and two trees could not be compared draw for draw. The page's three.js has those four on a stream of their
// own (__uuidR); the game's own draws stay on Math.random. In the game Math.random is not seeded at all, so this is the comparison's, nothing else
const THREE_JS=new Map(); // each three.js file as fetched, its UUID draws on __uuidR
async function open(pw,root,opt){opt=opt||{};const server=await serve(root,opt.iso),browser=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{const page=await browser.newPage({viewport:{width:opt.width||1280,height:opt.height||720}}),errs=[];page.on('pageerror',e=>errs.push(String(e)));
    for(const f of opt.init||[])await page.addInitScript(f);
    await page.route('**/ajax/libs/three.js/**',async route=>{const u=route.request().url();let t=THREE_JS.get(u); // every file of three's (r187: the module and its core)
      if(t===undefined){const r=await route.fetch();t=await r.text();const a=t.split('4294967295*Math.random()').length-1,b=t.split('Math.random()*4294967295').length-1; // r128's UUID draws, r187's
        if(a+b!==0&&a+b!==4)throw new Error('three.js: '+(a+b)+' UUID draws found in '+u+', 4 expected');t=t.split('4294967295*Math.random()').join('4294967295*window.__uuidR()').split('Math.random()*4294967295').join('window.__uuidR()*4294967295');THREE_JS.set(u,t);}
      await route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:t});}); // a module from another host: fetched with CORS
    await page.goto(`http://127.0.0.1:${server.address().port}/bench.html${process.env.TIER?'#'+process.env.TIER:''}`,{waitUntil:'load',timeout:300000}); // TIER=low (v11.208): the page at that tier, as the address's #low
    return {browser,page,server,errs,close:async()=>{await browser.close();server.close();}};}
  catch(e){await browser.close();server.close();throw e;}}
// the places the browser benches stand at (test/gpu.js, test/fill.js; v11.187 moved them here and added the shore and the canopy, the person's laggy
// places of 19 Nov: plants at the shore and breaching the surface): x, y (absolute: under 0 is under the water), z, the yaw (0 faces north, −z; π/2 west; π
// south), and whether the camera is above the water; hold: the body kept at y through the bench's frames (test/gpu.js, test/fill.js), for a camera that would
// otherwise ride the body down to the waterline
// v11.280: the places on ours and the giant (the forest at (330, 0), ours' shore, the giant's coast and wood) went with them; the same kinds found in
// the generated world (test/places.js). The atoll's is as it was (the east held to the metre); the open water's moved at v11.284: two old slides'
// fans (m168's at 1.7 and 2.5 Ma) raised the floor at (20000, 40000) from −1,077 to −750 m, into the far layer's 900 m reach of its rocks and cards,
// so the place was no longer the water column alone (+34% draws); 50 km east of m168 the floor is −1,281 on v11.283 and −1,287 on v11.284
const PL=require('./places.js');
const PLACES={
  forest:{x:PL.weed[0],y:-26,z:PL.weed[1],yaw:0,above:false,what:'a stalk forest 6.7 km from the stage, 8 m over its floor (v11.398 and v11.401: scanned again on m168\'s new coast, test/places.js): the heaviest place for creatures and flora (ours\' shelf forest at (330, 0) to v11.279)'},
  atoll:{x:109800,y:-10,z:4000,yaw:Math.PI/2,above:false,what:'the atoll 110 km east, 10 m down on its slope, facing its rim: a kelp stand, a third thinner since the reef took its hard ground (v11.447; the densest there was before)'},
  open:{x:36000,y:-30,z:-32000,yaw:0,above:false,what:'open water over the deep floor (−1,382; under −1,250 for 1.2 km round), no fan under it, 17 km south-south-west of m122: the water column, the snow and the fog alone ((32000, −8000) to v11.285, which m122 put on its flank; (20000, 40000) to v11.283)'},
  coast:{x:PL.stage[0],y:0.6,z:PL.stage[1],yaw:1.3,above:true,hold:true,what:'m168\'s coast from the sea\'s surface at the stage (held there since v11.309: the arrow, the bench\'s body now, is neutral and settles to −1.8 with its camera under; the soft-arm floated), facing the shore 180 m off (70 at yaw −0.45 to v11.397: the stage moved with the coast) and the island\'s 2.8 km behind it: the horizon pass, the sky, the clouds, the land (the giant\'s to v11.279)'},
  wood:{x:PL.wood[0],y:111.5,z:PL.wood[1],yaw:0,above:true,what:'inside m168\'s coast wood above the stage, 3 m over the ground (119.1 to v11.463: the old noise is out of the land, v11.NNN; 109.5 to v11.285) (the giant\'s windward forest to v11.279)'},
  shore:{x:4985,y:0.6,z:510,yaw:1.83,above:true,hold:true,what:'a shore 200 m from the stage, from the water\'s surface over a floor 1.4 m under the mean sea, facing the strand 1.4 m up and 20 m on ((4900, 870) to v11.400, its strand under the sea since; (5662, −3741) to v11.397) (ours\' north shore to v11.279); the body held at 0.6'},
  canopy:{x:4995,y:-4,z:410,yaw:2.36,above:false,what:'4 m down off the same shore, 20 m out over 6.1 m of water, facing it ((5115, 950) to v11.400; at the flats themselves to v11.397)'},
  // the person's flight (v11.338, 15 Dec 2026: "from high up in the clouds to flying down to the forest-dense area (but 30-40 m above it) before gliding
  // down to coastline level before plummeting into the ocean"): the coast and the canopy are its last two legs; these, its first three
  high:{x:PL.wood[0],y:2200,z:PL.wood[1],yaw:2.69,above:true,hold:true,what:'2.2 km over m168\'s coast wood, over the deck, facing the sea: the clouds from above, the far layer, the land through the gaps (the flight\'s first leg)'},
  glide:{x:PL.wood[0],y:143.5,z:PL.wood[1],yaw:2.69,above:true,hold:true,what:'35 m over m168\'s coast wood (the ground +109; +116 to v11.463), facing the sea across it: the canopy from above, the flora at its densest in sight (the flight\'s second leg)'},
  peak:{x:-33005,y:1144.7,z:-21006,yaw:-5.73,above:true,hold:true,what:'a highland 42 km from the stage, on its ground (+1,143; +1,171 to v11.463) in the cloud\'s base, the forest round it: the person\'s heaviest place in F9 reports #330–332 (the GPU 24 ms: the clouds 8.7, the sky 7.7, the flora 5.7)'},
};
// AT=x,y,z[,yaw[,pitch[,h]]] (v11.191; the pitch and the clock v11.355, as a report's pose has them): one more place, `at`, where a flight recorder's report says the worst frame was (test/report.js prints the line); the benches
// then stand there alone (test/gpu.js and test/fill.js take ONLY=at when AT is set and ONLY is not). y absolute as above; the camera above the water at y >= 0,
// the body held there. Not for gpu.js --check or --update: gpu.json holds the named places only
if(process.env.AT){const a=process.env.AT.split(',').map(Number);if(a.length<3||a.slice(0,3).some(v=>!isFinite(v)))throw new Error('AT=x,y,z[,yaw[,pitch[,h]]]: '+process.env.AT);
  PLACES.at={x:a[0],y:a[1],z:a[2],yaw:isFinite(a[3])?a[3]:0,pitch:isFinite(a[4])?a[4]:0,h:isFinite(a[5])?a[5]:undefined,above:a[1]>=0,hold:a[1]>=0,what:'AT='+process.env.AT+', from a flight recorder\'s report (test/report.js)'};}
// the boot through (test/gpu.js's to v11.249, shared with test/sound.js) to the scene (v11.189, main.js BOOT), as the game has it before anyone can play: its store answers between the steps, so a few at a time.
// A tree from before v11.189 has no __boot, and atPlace's three frames are its boot
async function bootThrough(page){ // the store's answer waited for with no frame stepped, then the rest stepped: the same frames, so the same clock, in every run
  for(let k=0;k<500;k++){if(await page.evaluate(()=>!window.__boot||window.__boot.stage!=='store'))break;await new Promise(r=>setTimeout(r,20));}
  await page.evaluate(()=>{for(let i=0;i<3000&&window.__boot&&!window.__boot.done;i++)window.__step(1);});}
module.exports={here,playwright,pageOf,serve,open,PLACES,bootThrough};
