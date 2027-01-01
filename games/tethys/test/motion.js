#!/usr/bin/env node
// test/motion.js — the bugs that come back, flown (v11.356; REGRESSIONS.md). The person, 19 Dec 2026: the same bugs keep coming back — the ring of
// detail under you from 2 km up, the flicker in the clouds and at the horizon, the blur inside the deck, "low and high" — and each was closed on
// still frames, on one tier (REGRESSIONS.md, "What every class has in common"). This flies the game in the bench's page (test/benchpage.js: its
// clock, Math.random seeded) on both tiers, first person with the body hidden, and measures what a still cannot show:
//
//   ring     over m168's coast wood at 300, 1,000 and 2,000 m, the clouds cleared, looking straight down, flying east 10 m a frame for 36 frames:
//            their mean. The ground scrolls and blurs in it; whatever is fixed to the eye — a disc of detail, a hand-over's edge, the near sea's
//            reach — stays sharp. `fixed` the steepest 1% of the mean's gradient along the flight (luminance a pixel); `frame` the same of one
//            frame, for scale (not a fault). At v11.356: a disc's edge ~870 m out at 1,000 m (3.7, against 1.2 at 300 m), and a pale sea fixed
//            to the eye at 2,000 m.
//   deck     inside the deck by the peak (the person's highland): the field's density at the eye nearest 0.6 with cloud round it, over a grid 3 km round it, a
//            quarter of the way up, looking 14° down at the land through it (as the person's photo of 19 Dec 2026): `flick` the still frames'
//            flicker (each pixel's |second difference in time|, luminance of 255, mean), `flick8` the share over 8; `dots` what is left of the
//            march's 4×4 dither after its history, read in the clouds' own target (the resolved cloud's opacity, its mean |laplacian| between
//            neighbouring march pixels, ×1000 — the same on every tier whatever its scale); then flown 30 frames (0.5 m and 0.01 rad a frame)
//            and the frame it arrives at against the same pose and the same moment held 60 frames (the clock and the clouds' drift put back
//            each frame, so only the history settles): `smear` their mean |difference|, `blur` the detail lost (1 − the arriving frame's mean
//            |laplacian| over the settled one's), `dotsMoving` the dither left arriving.
//            To v11.356 `dots` was the screen's luminance over the 16 phases, which read low's 0.35 scale (2 or 3 pixels a march pixel) as dots
//            with the clouds off (0.63); and the held frame was a second later, so `smear` was the clouds' drift (6.6 of it; 1.9 the history's).
//   horizon  2.2 km over the coast wood facing the sea, level (PLACES.high): the horizon's rows (±24 round the middle) held still, then turning
//            0.02 rad a frame, each frame's columns brought onto the middle one's (a level turn moves the horizon's rows sideways only):
//            `flick`, `flick8`, `turnFlick`, `turnFlick8`.
//   body     the person's place (20 Dec 2026, at(-1697,762.8,-6223,-1.4,0.38,24.66), its clock): third person, the clouds behind the body;
//            held 30 frames, then turned 0.06 rad a frame for 8 as a player turns (the camera following the yaw as the game eases it), the
//            same twice from the same moment, the body shown and hidden: `ghost` the share of their frames' pixels off the body's own (drawn
//            alone, white on black, 2 pixels round) that differ by over 8 of 255 (the mean is not kept: the eye's exposure meters the body, and
//            moves the whole frame ~1.5); `bodyShare` the screen it covers (not a fault). At v11.358 0.0062, the hole's print beside the fin; 0.0004 after.
//            To v11.359 the march's hole at the body was carried by the history across the cloud behind it ("You can see my tail outline on it").
//
//   bars     318 m over the low sands of the east, looking down 31° (the person, 24 Dec 2026, at(228048,318.5,28031,1.71,-0.54,0.14): sand, sea and white
//            flickering into one another round every bar), held: ten frames a third of a second apart; `white` the share of the lower 0.7 of the frame that
//            is solid white, 5×5 pixels of it (a surf line is thin, a slab is not), `flip` the share that jumps by over 25 of 255 from one frame to the next.
//            From v11.503 over the sands at (245900, 11950), awash at that hour: an islet stands on the person's place now, and dry coral sand is as white as foam. The fault is
//            as plain there: with v11.387's cures taken out it is 0.0066 white and 0.0093 flip on high, with them 0 and 0.0032.
//
//   rise     the world from above (v), a zoom out from 110 km, 2% a frame for 15 frames, over the clouds (the person, 25 Dec 2026, on low: "a circle is created around you that seems like a distant rendering thing.
//            Lots of flickering"), read in the clouds' own target (their opacity): `star` how much less they change outward from the middle than round it (0 none, 1 all spokes), `boil` a frame against the one
//            before it, the zoom taken out, their mean |difference| ×100. At v11.391 the spokes ran from the point under the eye (the history found by direction alone past 60 km).
//
// Each number is a fault's size (lower is better). test/motion.json holds them per tier; --check fails a number grown past both ×(1+GROW) and
// +FLOOR of its kind over the held one (a fix makes it smaller: --update commits the new); with neither it prints the table only.
//   node test/motion.js [--check|--update]     TIER=low|high one tier (both by default); ONLY=ring,deck,horizon,body,bars,rise; BASE=<dir> another tree's sources
//   FXOFF=deckFog,… those switches off (what one of them does); SIZE=640x360 (the held numbers are at it); SHOTS=1 writes the frames' means and the arriving/held frames to test/render/motion_*.png
// Needs Playwright and cdnjs; `npm run smoke` (CI: test/browsers.js, a tier and a path a run), not --test. ~5 min a tier here; the same run twice agrees to ~7% (cells and creatures stream on their own time)
'use strict';
const fs=require('fs'),path=require('path');
const {here,playwright,open,bootThrough,PLACES}=require('./benchpage.js');
const PL=require('./places.js');
const ROOT=process.env.BASE?path.resolve(process.env.BASE):here;
const CHECK=process.argv.includes('--check'),UPDATE=process.argv.includes('--update');
const [W,H]=(process.env.SIZE||'640x360').split('x').map(Number);
const TIERS=(process.env.TIER||'high,low').split(',');
const ONLY=(process.env.ONLY||'ring,deck,horizon,body,bars,rise').split(',');
const JSONF=path.join(here,'test','motion.json');
const GROW=0.3,FLOOR={fixed:1,frame:Infinity,flick:0.4,flick8:0.01,dots:0.5,smear:1.5,blur:0.08,ghost:0.003,white:0.0015,flip:0.002,star:0.08,boil:1,bodyShare:Infinity}; // a number fails grown past both; `at` is where, never a fault
const HEIGHTS=[300,1000,2000],RING_F=36,DECK_DN=0.6,BODY={x:-1697,y:762.8,z:-6223,yaw:-1.4,pitch:0.38,h:24.66,turn:0.06,n:8},BARS={x:246425,y:318.5,z:11876,yaw:1.71,pitch:-0.54,h:0.14};

// ---- in the page: the grab and the measures (installed once) ----
function install(){
  const M=window.__mo={};FX.autoRes=false; // the drawing buffer one size throughout: frames compared pixel by pixel
  M.grab=()=>{const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);
    const L=new Float32Array(w*h);for(let i=0,k=0;i<w*h;i++,k+=4)L[i]=0.2126*px[k]+0.7152*px[k+1]+0.0722*px[k+2];return {w,h,L,px};};
  // the player put at a pose and held (as the console's at(): v11.355), first person, the body hidden; the camera's eased spot snapped
  M.pose=(x,y,z,yaw,pitch,snap)=>{const P=player;P.pos.set(x,y,z);P.vel.set(0,0,0);P.hold=null;P.yaw=yaw;P.byaw=yaw;P.pitch=pitch;P.bpitch=0;P.angV=0;faceQ(P);TP_HOLD=y;
    if(M.tp){if(P.fp)toggleFP();}else if(!P.fp)toggleFP();if(P.g)P.g.visible=!!M.show;if(snap){P.g.position.copy(P.pos);camFrame(1);}};
  // each path from the same moment, whichever ran before it (CI runs them apart): the clock and the clouds' drift set (the bench's own clock
  // at the boot's end, ~0.6 game hours; SKY.windOff the drift the clock alone does not give back — rec.js's view keeps it)
  M.moment=()=>{t=M.t0/CLOCK_RATE;clockH=M.t0;TIDE=tideAt(clockH);SKY.windOff[0]=0;SKY.windOff[1]=0;eyeSnap=true;hazeSnap=true;};M.t0=+clockH.toFixed(3);
  M.step=(n,draw)=>{const rf=window.renderFrame;if(!draw)window.renderFrame=function(){};try{window.__step(n);}finally{window.renderFrame=rf;}if(player.g)player.g.visible=!!M.show;};
  M.lap=(G)=>{const {w,h,L}=G;let s=0,n=0;for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;s+=Math.abs(4*L[k]-L[k-1]-L[k+1]-L[k-w]-L[k+w]);n++;}return s/n;};
  M.mad=(A,B,rows)=>{const {w,h}=A;if(A.L.length!==B.L.length)throw new Error('motion: the frames are of two sizes ('+A.w+'×'+A.h+', '+B.w+'×'+B.h+')');let s=0,n=0;const j0=rows?rows[0]:0,j1=rows?rows[1]:h;for(let j=j0;j<j1;j++)for(let i=0;i<w;i++){const k=j*w+i;s+=Math.abs(A.L[k]-B.L[k]);n++;}return s/n;};
  // a turn's frames brought onto the middle one's: each column moved where a turn of t radians about the vertical takes it (x' = f·tan(atan(x/f)+t)),
  // sampled between pixels; the rows by the horizon (y ≈ 0) barely move up or down in a level turn, so only the columns
  M.turned=(G,t,fov)=>{const {w,h,L}=G,f=(h/2)/Math.tan(fov/2*Math.PI/180),O=new Float32Array(w*h).fill(NaN);
    for(let i=0;i<w;i++){const x=i+0.5-w/2,xs=f*Math.tan(Math.atan(x/f)-t)+w/2-0.5,i0=Math.floor(xs),u=xs-i0;if(i0<0||i0+1>=w)continue;for(let j=0;j<h;j++){const k=j*w;O[k+i]=L[k+i0]*(1-u)+L[k+i0+1]*u;}}return {w,h,L:O};};
  M.sec=(A,B,C,rows)=>{const {w,h}=B;if(A.L.length!==B.L.length||C.L.length!==B.L.length)throw new Error('motion: the frames are of two sizes');let s=0,o=0,n=0;const j0=rows?rows[0]:0,j1=rows?rows[1]:h;for(let j=j0;j<j1;j++)for(let i=0;i<w;i++){const k=j*w+i,d=Math.abs(B.L[k]-(A.L[k]+C.L[k])/2);if(d!==d)continue;s+=d;if(d>8)o++;n++;}return [s/n,o/n];};
  // the march's dither: its 4×4 cells are the clouds' target's pixels (atmosphere.js CLDP), scale s of the drawing buffer's
  // the dither left in the clouds' resolved target (atmosphere.js CLDP: the history's output this frame), its opacity's mean |laplacian| ×1000
  M.grain=()=>{const P=CLDP,rt=P.rh[1-P.ph],gl=renderer.getContext(),w=rt.width,h=rt.height,f=new Float32Array(w*h*4);renderer.setRenderTarget(rt);gl.readPixels(0,0,w,h,gl.RGBA,gl.FLOAT,f);renderer.setRenderTarget(null);
    let s=0,n=0;for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=(j*w+i)*4+3;s+=Math.abs(4*f[k]-f[k-4]-f[k+4]-f[k-4*w]-f[k+4*w]);n++;}return {dots:250*s/n,s:w/renderer.getContext().drawingBufferWidth};};
  // the clouds' resolved opacity (atmosphere.js CLDP: the history's output this frame), a march pixel a value
  M.alpha=()=>{const P=CLDP,rt=P.rh[1-P.ph],gl=renderer.getContext(),w=rt.width,h=rt.height,f=new Float32Array(w*h*4);renderer.setRenderTarget(rt);gl.readPixels(0,0,w,h,gl.RGBA,gl.FLOAT,f);renderer.setRenderTarget(null);
    const a=new Float32Array(w*h);for(let i=0;i<w*h;i++)a[i]=f[i*4+3];return a;};
  // the clock and the clouds' drift kept, put back before each frame: the same moment held, so only the march's history moves
  M.hold=()=>{const S={t,h:clockH,w:[SKY.windOff[0],SKY.windOff[1]]};return ()=>{t=S.t;clockH=S.h;TIDE=tideAt(clockH);SKY.windOff[0]=S.w[0];SKY.windOff[1]=S.w[1];};};
  M.dots=(G)=>{const {w,h,L}=G;let s=1;try{if(CLDP&&CLDP.rt)s=CLDP.rt.width/w;}catch(e){}const S=new Float64Array(16),N=new Float64Array(16);
    for(let j=0;j<h;j++){const cj=Math.floor(j*s)&3;for(let i=0;i<w;i++){const c=cj*4+(Math.floor(i*s)&3);S[c]+=L[j*w+i];N[c]++;}}
    let m=0,c=0;const v=[];for(let k=0;k<16;k++)if(N[k]){v.push(S[k]/N[k]);m+=S[k]/N[k];c++;}m/=c;let q=0;for(const x of v)q+=(x-m)*(x-m);return {dots:Math.sqrt(q/c),s};};
  // what stayed sharp across the flight's mean: the steepest 1% of its gradient along the flight (east, the screen's x), luminance a pixel —
  // the ground scrolled and blurred along it, so what is left is fixed to the eye: an edge of detail, a disc, a ring, wherever on the screen
  M.fixed=(Mn,w,h)=>{const g=[];for(let j=8;j<h-8;j++)for(let i=8;i<w-8;i++){const k=j*w+i;g.push(Math.abs(Mn[k+2]-Mn[k-2])/4);}g.sort((a,b)=>b-a);const n=Math.max(1,Math.floor(g.length/100));let s=0;for(let i=0;i<n;i++)s+=g[i];return s/n;};
  M.png=G=>{const {w,h,px}=G,o=new Uint8Array(w*h*3);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=((h-1-j)*w+i)*4,b=(j*w+i)*3;o[b]=px[a];o[b+1]=px[a+1];o[b+2]=px[a+2];}return {w,h,rgb:Array.from(o)};};
  return {buf:[renderer.getContext().drawingBufferWidth,renderer.getContext().drawingBufferHeight],tier:Q.tier};}

// ---- the paths ----
async function ring(page,shots){const out={};await page.evaluate(()=>window.__mo.moment());
  // the sky cleared — the clouds' threshold past any density (clouds.js cldThOf), the regions' variety too (the clouds' own faults are the deck's and the horizon's): the land under you alone, as on a clear day
  await page.evaluate(()=>{if(!window.__wx0){window.__wx0=weatherAt;weatherAt=function(h,o){const r=window.__wx0(h,o),q=o||r;q.cover=0.02;q.cirrus=0;return r;};}eyeSnap=true;hazeSnap=true;window.__vig=FX.vignette;FX.vignette=false;fxApply();if(!window.__th){window.__th=cldThOf;cldThOf=function(){return 5;};}});
  for(const hgt of HEIGHTS){const r=await page.evaluate(a=>{const M=window.__mo,g=groundAt(a.x,a.z),y=g+a.h;M.pose(a.x,y,a.z,0,-1.54,true);M.step(90,false);M.step(8,true);
      window.__mean=null;window.__n=0;return {y,g};},{x:PL.wood[0]-120,z:PL.wood[1],h:hgt});
    for(let f=0;f<RING_F;f++)await page.evaluate(f=>{const M=window.__mo,P=player;M.pose(P.pos.x+10,P.pos.y,P.pos.z,0,-1.54,false);M.step(1,true);const G=M.grab();
      if(!window.__mean)window.__mean=new Float64Array(G.L.length);const S=window.__mean;for(let i=0;i<S.length;i++)S[i]+=G.L[i];window.__n++;window.__wh=[G.w,G.h];window.__last=G;},f);
    const m=await page.evaluate(a=>{const M=window.__mo,[w,h]=window.__wh,S=window.__mean,n=window.__n,Mn=new Float32Array(S.length);for(let i=0;i<S.length;i++)Mn[i]=S[i]/n;
      const o={};o.fixed=M.fixed(Mn,w,h);o.frame=M.fixed(window.__last.L,w,h);if(a.shot){const px=new Uint8Array(w*h*4);for(let i=0;i<w*h;i++){const v=Math.max(0,Math.min(255,Math.round(Mn[i])));px[i*4]=px[i*4+1]=px[i*4+2]=v;}o.png=M.png({w,h,px});o.one=M.png(window.__last);}window.__last=null;return o;},{h:hgt,shot:!!shots});
    if(m.png){shots('ring_'+hgt,m.png);shots('ring_'+hgt+'_frame',m.one);delete m.png;delete m.one;}
    out[hgt]={fixed:+m.fixed.toFixed(2),frame:+m.frame.toFixed(2)};}
  await page.evaluate(()=>{if(window.__wx0){weatherAt=window.__wx0;window.__wx0=null;}eyeSnap=true;hazeSnap=true;FX.vignette=window.__vig;fxApply();if(window.__th){cldThOf=window.__th;window.__th=null;}});
  return out;}
async function deck(page,shots){const p=PLACES.peak;await page.evaluate(()=>window.__mo.moment());
  // a place inside the deck by the peak: the field's density at the eye (clouds.js updateCloudFog's, the caps left out) nearest DECK_DN over a
  // grid 3 km round it, a quarter of the way up the deck, the ground clear under it by 150 m — in cloud, the land showing through, as in the
  // person's photo of 19 Dec 2026 (the work tower, the low tier)
  const at=await page.evaluate(a=>{const M=window.__mo,K=SKY;M.pose(a.x,groundAt(a.x,a.z)+300,a.z,a.yaw,0,true);M.step(30,false);let best=null;
    for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){const x=a.x+i*300,z=a.z+j*300,b=cldBaseAt(x,z),y=b+0.25*CLOUD_T;if(y<groundAt(x,z)+150)continue;
      const fz=0.25,n=cldN(x,z,x-K.windOff[0],z-K.windOff[1],fz),th=CLD_S.th+CLD_S.rise*fz*fz+0.8*CLD.rise*Math.pow(Math.max(CLD.base-fz,0)/CLD.base,2),dn=smooth(th,th+CLD.edge,n);
      // v11.369: with cloud round it too — the giant's wake (clouds.js CLD_LEE) left the nearest 0.6 a scrap in clear air, 0.12 of the view under cloud, where these are the fog's numbers
      let c=0;for(let q=0;q<12;q++){const r=q<6?200:450,X=x+r*Math.cos(q*TAU/6),Z=z+r*Math.sin(q*TAU/6);c+=smooth(th,th+CLD.edge,cldN(X,Z,X-K.windOff[0],Z-K.windOff[1],fz))/12;}
      const e=Math.abs(dn-a.dn)+(1-c);if(!best||e<best.e)best={x,y,z,dn,e};}
    if(best){M.pose(best.x,best.y,best.z,a.yaw,-0.25,true);M.step(90,false);M.step(16,true);}window.__f=[];return best;},Object.assign({dn:DECK_DN},p));
  if(!at)return {none:'no cloud near the peak at this clock'};
  const still=[];for(let f=0;f<10;f++)still.push(await page.evaluate(()=>{const M=window.__mo;M.step(1,true);const G=M.grab(),F=window.__f;F.push(G);if(F.length>3)F.shift();
    if(F.length<3)return null;return M.sec(F[0],F[1],F[2]);}));
  const s=still.filter(Boolean),flick=s.reduce((a,v)=>a+v[0],0)/s.length,flick8=s.reduce((a,v)=>a+v[1],0)/s.length;
  const d=await page.evaluate(()=>window.__mo.grain());
  const fly=()=>{const M=window.__mo,P=player,yw=P.yaw+0.01;M.pose(P.pos.x-Math.sin(yw)*0.5,P.pos.y,P.pos.z-Math.cos(yw)*0.5,yw,-0.25,false);M.step(1,true);};
  for(let f=0;f<29;f++)await page.evaluate(fly);
  // the 30th frame flown (snapped, as each held one is: the camera where the pose puts it) and read in one task: the drawing buffer is the page's only until the browser shows it (a read in the next call is black)
  const m=await page.evaluate(sh=>{const M=window.__mo,P=player,yw=P.yaw+0.01,x=P.pos.x-Math.sin(yw)*0.5,y=P.pos.y,z=P.pos.z-Math.cos(yw)*0.5,back=M.hold();
    M.pose(x,y,z,yw,-0.25,true);M.step(1,true);const A=M.grab(),dm=M.grain().dots;window.__A=A;for(let i=0;i<60;i++){back();M.pose(x,y,z,yw,-0.25,true);M.step(1,true);}
    const B=M.grab(),o={smear:M.mad(A,B),blur:Math.max(0,1-M.lap(A)/M.lap(B)),dotsMoving:dm};
    if(sh){o.a=M.png(A);o.b=M.png(B);}window.__A=null;window.__f=null;return o;},!!shots);
  if(m.a){shots('deck_arriving',m.a);shots('deck_held',m.b);}
  return {flick:+flick.toFixed(3),flick8:+flick8.toFixed(4),dots:+d.dots.toFixed(3),dotsMoving:+m.dotsMoving.toFixed(3),smear:+m.smear.toFixed(2),blur:+m.blur.toFixed(3),scale:+d.s.toFixed(3),at:'at('+Math.round(at.x)+','+Math.round(at.y)+','+Math.round(at.z)+')',dn:+at.dn.toFixed(2)};}
async function horizon(page,shots){const p=PLACES.high;await page.evaluate(()=>window.__mo.moment());
  await page.evaluate(a=>{const M=window.__mo;M.pose(a.x,a.y,a.z,a.yaw,0,true);M.step(90,false);M.step(16,true);window.__f=[];},p);
  const run=async turn=>{const v=[];for(let f=0;f<12;f++)v.push(await page.evaluate(t=>{const M=window.__mo,P=player;if(t)M.pose(P.pos.x,P.pos.y,P.pos.z,P.yaw+t,0,false);M.step(1,true);const G=M.grab(),F=window.__f;F.push(G);if(F.length>3)F.shift();
      if(F.length<3)return null;const c=G.h>>1;return t?M.sec(M.turned(F[0],t,camera.fov),F[1],M.turned(F[2],-t,camera.fov),[c-24,c+24]):M.sec(F[0],F[1],F[2],[c-24,c+24]);},turn));const s=v.filter(Boolean);
    await page.evaluate(()=>{window.__f=[];});return [s.reduce((a,x)=>a+x[0],0)/s.length,s.reduce((a,x)=>a+x[1],0)/s.length];};
  const a=await run(0),b=await run(0.02);
  if(shots){const g=await page.evaluate(()=>{window.__mo.step(1,true);return window.__mo.png(window.__mo.grab());});shots('horizon',g);}
  return {flick:+a[0].toFixed(3),flick8:+a[1].toFixed(4),turnFlick:+b[0].toFixed(3),turnFlick8:+b[1].toFixed(4)};}

async function body(page,shots){const run=show=>page.evaluate(([a,show,sh])=>{const M=window.__mo,P=player;M.show=show;M.tp=true; // third person both times, the body only shown or not
    t=a.h/CLOCK_RATE;clockH=a.h;TIDE=tideAt(clockH);SKY.windOff[0]=0;SKY.windOff[1]=0;eyeSnap=true;hazeSnap=true;
    M.pose(a.x,a.y,a.z,a.yaw,a.pitch,true);M.step(60,false);CLDP.fr=0;const back=M.hold();for(let i=0;i<30;i++){back();M.step(1,true);} // the march's dither from the same phase both times
    for(let i=0;i<a.n;i++){back();P.yaw+=a.turn;P.byaw=P.yaw;M.step(1,true);} // turned as a player turns: the camera follows the yaw as the game eases it
    const G=M.grab();let mask=null;
    if(show){ // the body's own pixels in this frame: it alone, drawn white on black with this camera (its meshes on a layer of their own)
      const lay=[];P.g.traverse(o=>{lay.push([o,o.layers.mask]);o.layers.set(7);});const cm=camera.layers.mask,ov=scene.overrideMaterial,bg=scene.background,cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha();
      const rt=new THREE.WebGLRenderTarget(G.w,G.h);camera.layers.set(7);scene.overrideMaterial=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});scene.background=null;renderer.setClearColor(0x000000,1);
      renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,camera);const px=new Uint8Array(G.w*G.h*4);renderer.readRenderTargetPixels(rt,0,0,G.w,G.h,px);renderer.setRenderTarget(null);
      camera.layers.mask=cm;scene.overrideMaterial=ov;scene.background=bg;renderer.setClearColor(cc,ca);for(const [o,m] of lay)o.layers.mask=m;rt.dispose();
      mask=new Uint8Array(G.w*G.h);for(let j=0;j<G.h;j++)for(let i=0;i<G.w;i++)if(px[(j*G.w+i)*4]>0)for(let y=Math.max(0,j-2);y<=Math.min(G.h-1,j+2);y++)for(let x=Math.max(0,i-2);x<=Math.min(G.w-1,i+2);x++)mask[y*G.w+x]=1;}
    M.show=false;M.tp=false;if(P.g)P.g.visible=false;window.__bd=window.__bd||{};window.__bd[show?1:0]={L:G.L,mask,png:sh?M.png(G):null};
    return true;},[BODY,show,!!shots]);
  await run(true);await run(false);
  const r=await page.evaluate(()=>{const B=window.__bd,A=B[1],H=B[0],m=A.mask;let s=0,n=0,o=0,mb=0;for(let i=0;i<A.L.length;i++){if(m[i]){mb++;continue;}const d=Math.abs(A.L[i]-H.L[i]);s+=d;if(d>8)o++;n++;}
    const out={ghost:o/n,bodyShare:mb/A.L.length,a:A.png,h:H.png};window.__bd=null;return out;});
  if(r.a){shots('body_shown',r.a);shots('body_hidden',r.h);}
  return {ghost:+r.ghost.toFixed(4),bodyShare:+r.bodyShare.toFixed(3)};}

async function bars(page,shots){await page.evaluate(a=>{const M=window.__mo;M.pose(a.x,a.y,a.z,a.yaw,a.pitch,true);M.step(30,false);for(let i=0;i<900&&(cellsPending()||farPending());i++)M.step(1,false);
    t=a.h/CLOCK_RATE;clockH=a.h;TIDE=tideAt(clockH);SKY.windOff[0]=0;SKY.windOff[1]=0;eyeSnap=true;hazeSnap=true;M.step(60,false);M.step(4,true);window.__p=null;},BARS);
  let w=0,f=0,n=0;for(let i=0;i<10;i++){const r=await page.evaluate(()=>{const M=window.__mo;M.step(19,false);M.step(1,true);const G=M.grab(),P=window.__p;const W=G.w,h=Math.floor(G.h*0.7),n=W*h,m=new Uint8Array(n);let w=0,f=0;for(let i=0,k=0;i<n;i++,k+=4){m[i]=G.L[i]>125&&Math.abs(G.px[k]-G.px[k+2])<30?1:0;if(P&&Math.abs(G.L[i]-P[i])>25)f++;}
      for(let y=2;y<h-2;y++)for(let x=2;x<W-2;x++){let a=1;for(let j=-2;a&&j<=2;j++)for(let i=-2;i<=2;i++)if(!m[(y+j)*W+x+i]){a=0;break;}w+=a;}window.__p=G.L;return [w/n,P?f/n:-1];}); // the rows from the bottom: the haze under the horizon is as white as foam
    w+=r[0]/10;if(r[1]>=0){f+=r[1];n++;}}
  if(shots){const g=await page.evaluate(()=>{window.__mo.step(1,true);return window.__mo.png(window.__mo.grab());});shots('bars',g);}
  return {white:+w.toFixed(4),flip:+(f/n).toFixed(4)};}

async function rise(page,shots){const r=await page.evaluate(sh=>{const M=window.__mo;M.moment();if(player.fp)toggleFP();abvKey({code:'KeyV',preventDefault(){},stopImmediatePropagation(){}});for(let i=0;i<900&&!(ABV.on&&ABV.ph==='view'&&WW.done);i++)M.step(1,false);
    if(!ABV.on||ABV.ph!=='view')throw new Error('rise: the view from above did not open');const at=h=>{ABV.h=ABV.hT=h;};at(110000);M.moment();M.step(4,false);CLDP.last=-9;M.step(24,true);
    const P=CLDP;let A=M.alpha(),h=camera.position.y,boil=0,n=0;const w=P.rt.width,H=P.rt.height,rd=(a,x,y)=>{const i=Math.max(0,Math.min(w-2,Math.floor(x))),j=Math.max(0,Math.min(H-2,Math.floor(y))),u=x-i,v=y-j,k=j*w+i;return (a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+w]*(1-u)+a[k+w+1]*u)*v;};
    for(let f=0;f<15;f++){at(ABV.h*1.02);M.step(1,true);const B=M.alpha(),s=camera.position.y/h;h=camera.position.y;if(f>=10)for(let j=8;j<H-8;j++)for(let i=8;i<w-8;i++){boil+=Math.abs(B[j*w+i]-rd(A,(i-w/2+0.5)*s+w/2-0.5,(j-H/2+0.5)*s+H/2-0.5));n++;}A=B;}
    let dr=0,dt=0;for(let j=2;j<H-2;j++)for(let i=2;i<w-2;i++){const x=i+0.5-w/2,y=j+0.5-H/2,r=Math.hypot(x,y);if(r<H*0.12||r>H*0.48)continue;const c=x/r,s=y/r;dr+=Math.abs(rd(A,i+c,j+s)-rd(A,i-c,j-s));dt+=Math.abs(rd(A,i-s,j+c)-rd(A,i+s,j-c));}
    const o={star:Math.max(0,1-dr/dt),boil:100*boil/n,km:h/1000};if(sh)o.png=M.png(M.grab());return o;},!!shots);
  if(r.png)shots('rise',r.png);return {star:+r.star.toFixed(3),boil:+r.boil.toFixed(2),km:Math.round(r.km)};}

// ---- the run ----
const KIND=k=>k.replace(/^turn(.)/,(m,c)=>c.toLowerCase()).replace(/Moving$/,'');
(async()=>{const pw=playwright(),res={};let fails=0;const t0=Date.now();
  const shotDir=path.join(here,'test','render');
  for(const tier of TIERS){process.env.TIER=tier;const P=await open(pw,ROOT,{width:W,height:H});
    try{await bootThrough(P.page);
      await P.page.evaluate(()=>{const rf=window.renderFrame;window.renderFrame=function(){};choose(0);window.__step(3);window.renderFrame=rf;});
      const info=await P.page.evaluate(install);if(process.env.FXOFF)await P.page.evaluate(k=>{for(const n of k.split(','))FX[n]=false;fxApply();},process.env.FXOFF); // FXOFF=a,b: those switches off, to measure what one of them doesif(info.tier!==tier){console.log('the page is at the '+info.tier+' tier, not '+tier);fails++;}
      const shots=process.env.SHOTS?(name,g)=>{const {png}=require('./png.js');fs.mkdirSync(shotDir,{recursive:true});const f=path.join(shotDir,'motion_'+tier+'_'+name+'.png');fs.writeFileSync(f,png(Buffer.from(g.rgb),g.w,g.h));console.log('  '+path.relative(here,f));}:null;
      const r={buf:info.buf};
      if(ONLY.includes('ring'))r.ring=await ring(P.page,shots);
      if(ONLY.includes('deck'))r.deck=await deck(P.page,shots);
      if(ONLY.includes('horizon'))r.horizon=await horizon(P.page,shots);
      if(ONLY.includes('body'))r.body=await body(P.page,shots);
      if(ONLY.includes('bars'))r.bars=await bars(P.page,shots);
      if(ONLY.includes('rise'))r.rise=await rise(P.page,shots); // last: it leaves the eye up there
      if(P.errs.length){console.log(tier+': page errors: '+P.errs.slice(0,3).join(' | '));fails++;}
      res[tier]=r;}finally{await P.close();}}
  // the table
  const rows=[];for(const tier of Object.keys(res)){const r=res[tier];
    if(r.ring)for(const h of Object.keys(r.ring))rows.push([tier,'ring '+h+' m',r.ring[h]]);
    if(r.deck)rows.push([tier,'deck',r.deck]);if(r.horizon)rows.push([tier,'horizon',r.horizon]);if(r.body)rows.push([tier,'body',r.body]);if(r.bars)rows.push([tier,'bars',r.bars]);if(r.rise)rows.push([tier,'rise',r.rise]);}
  const held=fs.existsSync(JSONF)?JSON.parse(fs.readFileSync(JSONF,'utf8')):{};
  console.log('the faults flown at '+W+'×'+H+' (test/motion.js; lower is better; held: test/motion.json)');
  for(const [tier,name,o] of rows){const hk=held[tier]&&(name.startsWith('ring')?held[tier].ring&&held[tier].ring[name.split(' ')[1]]:held[tier][name]);
    const cells=Object.keys(o).map(k=>{const v=o[k],h=hk?hk[k]:undefined,F=FLOOR[KIND(k)];let mark='';
      if(h!==undefined&&F!==undefined&&F!==Infinity&&v>h*(1+GROW)&&v>h+F){mark=' !!';if(CHECK)fails++;}
      return k+' '+v+(h!==undefined&&h!==v?' (held '+h+')':'')+mark;});
    console.log('  '+(tier+' '+name).padEnd(18)+cells.join(' · '));}
  console.log('('+((Date.now()-t0)/1000).toFixed(0)+' s)');
  if(UPDATE){const o=Object.assign({},held);for(const t of Object.keys(res)){o[t]=Object.assign({},o[t]||{},res[t]);}fs.writeFileSync(JSONF,JSON.stringify(o,null,1)+'\n');console.log('test/motion.json updated');}
  if(CHECK&&!Object.keys(held).length){console.log('no test/motion.json to check against: --update first');fails++;}
  console.log(fails?'motion: '+fails+' FAILED':'motion: ok');process.exit(fails?1:0);})().catch(e=>{console.error(e);process.exit(1);});
