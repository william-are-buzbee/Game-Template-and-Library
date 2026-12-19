// test/boot.js — the boot and continue (v11.189, analysis_loading.md; main.js BOOT, menu.js menuContinue), in headless Chromium with the real three.js on
// the bench's page (test/benchpage.js: its clock, Math.random seeded): a first visit's boot through its stages to the fade, on the sea shot, with no slot's
// world; a game played and saved; then the page opened again in the same browser profile (its IndexedDB and localStorage): the boot opens that slot's
// world under the camera note (the slot's id on menu.worldOf, its clock), streams the world round it, fades in; continue puts the player into that world
// with no fade, nothing cleared, where it was saved; and the saves list still goes through the fade for a slot elsewhere. v11.196: the slot's ledger as binary
// streams in IndexedDB (Blobs), read back as written, a save in slices the same, the next visit's ledger loaded from them. Run by `npm run smoke` (CI).
'use strict';
const {here,playwright,serve}=require('./benchpage.js');
let failed=false;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)failed=true;};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const errsOf=a=>a.filter(e=>!/Pointer ?Lock|pointer lock/i.test(e)); // requestPointerLock wants a real click; nothing else may throw
// the frames the test plays are undrawn (renderFrame stubbed) and shadowless (FX.shadows off: updateShadow renders the creatures' map outside renderFrame) —
// on CI's slower runner that queue of software-GPU work made leaving the page wait minutes, and the last leave outlived the job (20 Nov 2026); what is left
// of it is waited out with a one-pixel read (gl.finish does not wait in Chromium) before the page is left
const drain=page=>page.evaluate(()=>{const gl=renderer.getContext(),px=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);});
async function boot(page){ // the store's answer waited for with no frame stepped (as test/gpu.js), then frames until the boot is through
  for(let k=0;k<500;k++){if(await page.evaluate(()=>window.__boot.stage!=='store'))break;await wait(20);}
  await page.evaluate(()=>{for(let i=0;i<3000&&!window.__boot.done;i++)__step(1);});
  return page.evaluate(()=>{const B=window.__boot,b=document.getElementById('boot');return {done:B.done,stage:B.stage,off:b.classList.contains('off'),worldOf:menu.worldOf,t:t,cells:chunks.size,cam:[camera.position.x,camera.position.y,camera.position.z],mode:mode,line:document.getElementById('bootline').className};});}
// one browser, the page left (about:blank) and opened again — never two of this game at once, which is more memory than a cloud session has; one server,
// so the origin and with it the IndexedDB and the localStorage are the same. (Two persistent-profile sessions lost the IndexedDB between them: Chrome
// commits it lazily, and a closed headless browser does not wait.)
(async()=>{const pw=playwright(),server=await serve(here),url='http://127.0.0.1:'+server.address().port+'/bench.html';
  const browser=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),ctx=await browser.newContext({viewport:{width:800,height:450}}),page0=await ctx.newPage();
  const session=async(fn,leave)=>{const errs=[],on=e=>errs.push(String(e));page0.on('pageerror',on);try{await page0.goto(url,{waitUntil:'load',timeout:300000});return await fn(page0,errs);}finally{page0.off('pageerror',on);if(leave){await drain(page0).catch(()=>{});await page0.goto('about:blank',{timeout:300000});}}}; // leave: off the page before the next visit (the last is closed with the browser)
  try{
    let s=null;
    await session(async(page,errs)=>{
      console.log('a first visit');
      const b=await boot(page);
      ok(b.done&&b.stage==='done'&&b.off,'the boot through its stages, the black fading ('+b.stage+', #boot '+(b.off?'off':'on')+', the line '+b.line+')');
      ok(b.worldOf===null&&b.mode==='menu','no slot\'s world on a first visit; the menu');
      {const cs=await page.evaluate(()=>getComputedStyle(document.getElementById('mcont')).display);ok(cs==='none','no continue on a first visit (v11.213: nothing to continue)');}
      ok(b.cells>=9,'the world round the camera streamed before the fade: '+b.cells+' cells');
      { // v11.338 (scene.js resPrSync): a browser zoom moves the device's pixel ratio, and the buffer follows it — to v11.337 the boot's ratio was kept,
        // so a page zoomed out drew more pixels than the screen has (the person's F9 reports: 3600×2025 on a panel of 2304×1440, at 60%)
        const cdp=await ctx.newCDPSession(page),rd=()=>page.evaluate(()=>{const c=renderer.domElement,pr=Math.min(devicePixelRatio,Q.pr)*resK;return {w:c.width,h:c.height,ew:Math.floor(innerWidth*pr),eh:Math.floor(innerHeight*pr),dpr:devicePixelRatio,iw:innerWidth};}),
          settle=async()=>{const t0=Date.now(),fit=()=>page.evaluate(()=>{const c=renderer.domElement,pr=Math.min(devicePixelRatio,Q.pr)*resK;return Math.abs(c.width-Math.floor(innerWidth*pr))<=1&&Math.abs(c.height-Math.floor(innerHeight*pr))<=1;});while(!(await fit())&&Date.now()-t0<30000)await new Promise(r=>setTimeout(r,100));const r=await rd();r.ms=Date.now()-t0;return r;}, // v11.342: asked from here every 100 ms for 30 s, not by waitForFunction: its poll runs on the page's frames, and after a change of the override headless Chromium can go on without one (here the way back's poll ran out at 30 s with the buffer already right; on CI it read the 200% buffer at 10 s, #344, and some runs of main) — and the page's timers are the bench's
          at=async(w,h,d)=>{await cdp.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:d,mobile:false});{const t0=Date.now();while(!(await page.evaluate(d=>devicePixelRatio===d,d))&&Date.now()-t0<30000)await new Promise(r=>setTimeout(r,100));}return settle();};
        const [w0,h0,d0]=await page.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio]),out=await at(1600,900,0.5),inn=await at(400,225,2),back=await at(w0,h0,d0);await cdp.send('Emulation.clearDeviceMetricsOverride'); // back by an override of the boot's own metrics, as the two before it (v11.342): ending the override instead left CI's Chromium without a frame for 10 s on some runs (#344; main's fe8ccf7a, 52d93ad1): with a size check in the frame loop the buffer still read the 200% one, so no frame ran; never seen here
        ok(Math.abs(out.w-out.ew)<=1&&Math.abs(out.h-out.eh)<=1&&out.w<=800,'zoomed out to 50%: the buffer '+out.w+'×'+out.h+', the screen\'s pixels (not 1600×900, the boot\'s ratio kept)');
        ok(Math.abs(inn.w-inn.ew)<=1&&Math.abs(inn.h-inn.eh)<=1,'zoomed in to 200%: '+inn.w+'×'+inn.h+' (the high tier\'s cap of 1.5 a CSS pixel)');
        const bOk=back.iw===w0&&Math.abs(back.w-back.ew)<=1&&Math.abs(back.h-back.eh)<=1;let why='';if(!bOk)why=' — '+JSON.stringify(await page.evaluate(()=>new Promise(res=>{let n=0;const f0=performance.now()-last;const tick=()=>{n++;if(n<1e6)requestAnimationFrame(tick);};requestAnimationFrame(tick);setTimeout(()=>res({rafIn2s:n,sinceLoop:Math.round(f0),vis:document.visibilityState,dpr:devicePixelRatio,iw:innerWidth,ih:innerHeight,pr:renderer.getPixelRatio(),resK:resK,mode:mode}),2000);}))); /* v11.342: what the page was doing, when it fails (CI #344) */
        ok(bOk,'back to 100%: '+back.w+'×'+back.h+' ('+back.iw+' CSS pixels across, the boot\'s '+w0+'; '+back.ms+' ms)'+why);await cdp.detach();}
      console.log('a game, played and saved');
      s=await page.evaluate(()=>{const rf=window.renderFrame,sh=FX.shadows;window.renderFrame=function(){};FX.shadows=false;startNew(CLADES[0]);for(let i=0;i<120;i++)__step(1);saveNow();window.renderFrame=rf;FX.shadows=sh;return {id:curSave.id,t:t,pos:[player.pos.x,player.pos.y,player.pos.z],mode:mode};}); // played undrawn: under software WebGL a hundred frames drawn queue minutes of the GPU's work
      ok(s.mode==='play'&&typeof s.id==='string','playing, saved as '+s.id+' at t '+s.t.toFixed(2));
      await wait(500); // the store's write
      // v11.196: the ledger as binary streams, stored as Blobs in IndexedDB and read back; a save in slices writes the streams a save at once does
      const q=await page.evaluate(()=>new Promise(done=>{const same=(p,q)=>{const L=[];for(const k of ['n','k','ke','cd','ow','done'])L.push([p[k],q[k]]);if(p.pt)for(const k of ['n','k','ke','cd','done'])L.push([p.pt[k],q.pt&&q.pt[k]]);
          return L.every(([x,y])=>x&&y&&x.v.length===y.v.length&&x.v.every((v,i)=>v===y.v[i])&&x.c.every((c,i)=>c===y.c[i]));},id=curSave.id,want=popBin();
        slotGet(id,a=>{const typed=!!(a&&a.pop&&a.pop.bin===1&&a.pop.n.v instanceof Float32Array&&a.pop.n.c instanceof Uint32Array),s1=typed&&same(want,a.pop);
          saveSoon();let n=0;while(saveJob&&n<10000){saveStep();n++;}
          const tx=store.db.transaction('kv','readonly');tx.objectStore('kv').get(id);tx.oncomplete=()=>slotGet(id,b=>{done({typed,s1,n,s2:!!(b&&b.pop&&same(want,b.pop)),kb:Math.round(['n','k','ke','cd','ow','done'].reduce((m,k)=>m+want[k].v.byteLength*2,0)/1024)});});});}));
      ok(q.typed&&q.s1,'the slot in IndexedDB: the ledger\'s streams back as typed arrays, as written ('+q.kb+' KB of the fine box\'s)');
      ok(q.n>2&&q.s2,'a save in slices ('+q.n+' frames): the same streams, stored as Blobs table by table');
      const e=errsOf(errs);ok(!e.length,'no page errors'+(e.length?': '+e.slice(0,3).join(' | '):''));},true);
    await session(async(page,errs)=>{
      console.log('the game opened again');
      const b=await boot(page);
      ok(b.done&&b.off,'the boot through its stages ('+b.stage+')');
      ok(b.worldOf===s.id,'the slot\'s world under the menu: '+b.worldOf);
      {const cs=await page.evaluate(()=>getComputedStyle(document.getElementById('mcont')).display);ok(cs!=='none','and continue there, for it alone');}
      {const L=await page.evaluate(id=>new Promise(done=>slotGet(id,r=>{const P=ECO_PT,before=P.bp.slice();done({ok:!!r&&popLoad(r.pop),last:r&&r.pop.last});})),s.id);
        ok(L.ok,'its ledger loads from the stored streams (the last step at '+L.last+')');}
      ok(Math.abs(b.t-s.t)<60,'its clock: the saved '+s.t.toFixed(2)+', now '+b.t.toFixed(2)+' (the boot\'s frames since)');
      const dc=Math.hypot(b.cam[0]-s.pos[0],b.cam[1]-s.pos[1],b.cam[2]-s.pos[2]);ok(dc<20,'the camera at the moment saved, '+dc.toFixed(1)+' m from the body');
      const c=await page.evaluate(()=>{const n=chunks.size,ids=[...chunks.keys()].join();document.getElementById('mcont').click();return {mode:mode,busy:menu.busy,fade:+getComputedStyle(fadeEl).opacity,id:curSave&&curSave.id,pos:[player.pos.x,player.pos.y,player.pos.z],kept:[...chunks.keys()].join()===ids,n:n};});
      ok(c.mode==='play'&&!c.busy&&c.fade<0.01,'continue: in play at once, no fade ('+c.mode+', busy '+c.busy+', fade '+c.fade+')');
      ok(c.id===s.id,'as the saved slot: '+c.id);
      const dp=Math.hypot(c.pos[0]-s.pos[0],c.pos[1]-s.pos[1],c.pos[2]-s.pos[2]);ok(dp<0.5,'where it was saved ('+dp.toFixed(3)+' m)');
      ok(c.kept,'nothing cleared: the '+c.n+' cells the menu streamed are the ones played in');
      await page.evaluate(()=>{const rf=window.renderFrame,sh=FX.shadows;window.renderFrame=function(){};FX.shadows=false;for(let i=0;i<29;i++)__step(1);window.renderFrame=rf;FX.shadows=sh;__step(1);}); // the last one drawn
      const e=errsOf(errs);ok(!e.length,'thirty frames of play after: no page errors'+(e.length?': '+e.slice(0,3).join(' | '):''));
      // the flight recorder (v11.191, src/rec.js) in a real browser: the machine read, the frames counted, the session through the browser's own deflate to a link that fits and decodes
      const r=await page.evaluate(async()=>{const f=__rec.full(),o=await __rec.body();return {frames:f.all.frames,menu:f.menu.frames,gpu:f.dev.gpu,gl:f.dev.gl,timer:f.dev.timer,boot:f.boot,len:o.len,max:__rec.K.url,url:o.url};});
      ok(r.frames>=30&&r.menu>0&&r.gpu&&r.gl===2,'the recorder: '+r.frames+' play frames, '+r.menu+' menu frames, on '+r.gpu+' (WebGL'+r.gl+', GPU timer '+(r.timer?'yes':'no')+')');
      ok(r.boot.done>0&&r.boot.first<=r.boot.done,'the boot\'s stages recorded: first frame '+r.boot.first+' s, in '+r.boot.done+' s (the bench\'s clock)');
      const p=require('./report.js').decode(decodeURIComponent(r.url.split('&body=')[1]));ok(r.len<=r.max&&p&&p.all.frames===r.frames,'its report: '+r.len+' characters, decoded by test/report.js');
      // at() (v11.355, main.js; the person, 19 Dec 2026: "you have trouble pivoting once at my tp position"): a place, the camera's angles and the clock
      // from the readout's own order — the body held there, the camera looking along the heading at once, the report's pose the same, at() with nothing the pose back
      const A=await page.evaluate(()=>{const x=Math.round(player.pos.x)+40,z=Math.round(player.pos.z)-30,g=groundAt(x,z),y=Math.round(g+60),h=+(clockH+3).toFixed(2);
        const said=window.at(x,y,z,1.1,-0.35,h);const rf=window.renderFrame;window.renderFrame=function(){};for(let i=0;i<20;i++)__step(1);window.renderFrame=rf;__step(1);
        const d=camera.getWorldDirection(new THREE.Vector3()),f=__rec.full();return {x,y,z,h,said,pos:[player.pos.x,player.pos.y,player.pos.z],yaw:Math.atan2(-d.x,-d.z),pitch:Math.asin(d.y),
          dip:player.pitch-Math.asin(d.y),clock:clockH,pose:f.pose,again:window.at(),hold:TP_HOLD};});
      ok(Math.abs(A.pos[0]-A.x)<0.01&&Math.abs(A.pos[1]-A.y)<0.01&&Math.abs(A.pos[2]-A.z)<0.01&&A.hold===A.y,'at() puts the body there and holds it ('+A.pos.map(v=>v.toFixed(1)).join(',')+' after 21 frames): '+A.said);
      ok(Math.abs(A.yaw-1.1)<0.01&&A.dip>=0&&A.dip<0.3,'the camera looks along the yaw given ('+A.yaw.toFixed(3)+') and the pitch less the third person\'s dip ('+A.pitch.toFixed(3)+', dip '+A.dip.toFixed(3)+')');
      ok(A.clock>=A.h&&A.clock<A.h+0.1,'the clock set: '+A.clock.toFixed(3)+' (asked '+A.h+')');
      ok(A.pose[0]===A.x&&A.pose[1]===A.y&&A.pose[2]===A.z&&A.pose[3]===1.1&&A.pose[4]===-0.35&&A.again.indexOf('at('+A.x+','+A.y+','+A.z+',1.1,-0.35,')===0,'the report\'s pose and at() say it back: '+A.again);});
  }catch(e){ok(false,'threw: '+e.message);}finally{await browser.close();server.close();}
  console.log(failed?'boot: FAILED':'boot: all ok');process.exit(failed?1:0);})();
