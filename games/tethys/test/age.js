// test/age.js — the ground's age and the sequence on it (v11.294, LAND.md "The ground's age"; world.js AGE, flowAge, AGE_D, AGE_C, woodAt;
// region.js rgRecord's L.ag; chunks.js terrainColor; far.js woodImpGen). 1. The tallest island, an active shield, against Earth's: a little of
// its land under 100 yr, most of it 1–10 kyr, some 10–100 kyr, none older (Hawai'i Island's split, LAND.md). 2. An old shield's planezes at its
// shield's end and its valleys younger. 3. The field has no step: along lines across the flanks no two points 2 m apart differ by more than
// 0.1, and the largest is a ramp (the near reads its fields from the cell's grid, the far from sample(): test/woodfar.js). 4. The sequence: fresh rock darker than any
// forest floor and carrying no wood; the wet windward flank on 1–10 kyr ground a closed forest; the old planezes' canopy lower than the old
// island's valleys'; bogs only where the development is old, the ground flat and the rain heavy. 5. far.js's bound: the cover on the flat less a
// bog's cut is never less than the cover at any slope. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__A={ISLANDS,sample,sampleH,woodAt,terrainColor,_wd,FI,NF,STEP,AGE,AGE_D,WOOD};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-age-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const Z=global.__A;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('age: the ground\'s age and the sequence on it');
const f=new Float32Array(Z.NF),o=new Float32Array(4),tc=new Float32Array(3);
const slope=(x,z,h)=>Math.hypot((Z.sampleH(x+Z.STEP,z)-h)/Z.STEP,(Z.sampleH(x,z+Z.STEP)-h)/Z.STEP);
const lands=Z.ISLANDS.filter(r=>r.land&&r.land.r&&r.land.ag);
const act=lands.filter(r=>r.state==='shield').sort((a,b)=>b.land.h-a.land.h)[0],old=lands.filter(r=>r.state==='high').sort((a,b)=>b.land.h-a.land.h)[0];
function grid(R,G,fn){const rr=R.land.r*(R.sc||1)*1.05;for(let x=R.x-rr;x<=R.x+rr;x+=G)for(let z=R.z-rr;z<=R.z+rr;z+=G){const s=Z.sample(x,z,f);if(s.h>4)fn(x,z,s.h);}}
// 1. the active shield's ages
{const b=[0,0,0,0,0];let n=0;grid(act,400,(x,z,h)=>{n++;const a=f[Z.FI.age];b[a<2?0:a<3?1:a<4?2:a<5?3:4]++;});const p=b.map(v=>v/n);
  ok(act&&p[0]<0.2&&p[2]>0.4&&p[3]>0.1&&p[3]<0.4&&p[4]===0,act.id+' (active, '+act.land.h+' m): of '+n+' land points '+p.map(v=>(v*100).toFixed(0)+'%').join(' · ')+' under 100 yr · 100 yr–1 kyr · 1–10 kyr · 10–100 kyr · older (Hawai\'i Island: little under 100 yr, most 1–10 kyr, a quarter 10–100 kyr)');}
// 2. the old shield's planezes and valleys
{const base=old.land.ag[0];let pl=0,pn=0,vy=0,vn=0;grid(old,150,(x,z,h)=>{const a=f[Z.FI.age],rl=f[Z.FI.rel];if(rl>0.49){pn++;if(Math.abs(a-base)<0.01)pl++;}if(rl<0.05){vn++;vy+=a;}});
  ok(pn>50&&pl/pn>0.8&&vn>20&&vy/vn<base-0.5,old.id+' (old): '+(100*pl/pn).toFixed(0)+'% of '+pn+' planezes (relief 0.49 and over: the valleys only cut down) at its shield\'s end ('+base.toFixed(2)+', '+(Math.pow(10,base)/1e6).toFixed(2)+' Myr), its '+vn+' valley floors (relief under 0.05: 18 m or more under the smoothed ground) younger by half a log or more on the mean ('+(vy/vn).toFixed(2)+')');}
// 3. no step
{let worst=0,at='',wa=null;for(const R of [act,old])for(let k=0;k<12;k++){const t=k/12*2*Math.PI,ca=Math.cos(t),sa=Math.sin(t);let pa=null;
    for(let d=200;d<R.land.r*(R.sc||1);d+=2){const x=R.x+ca*d,z=R.z+sa*d,s=Z.sample(x,z,f);if(s.h<=4){pa=null;continue;}const a=f[Z.FI.age];if(pa!==null){const dd=Math.abs(a-pa);if(dd>worst){worst=dd;at=R.id+' '+x.toFixed(0)+','+z.toFixed(0);wa=[x-ca*2,z-sa*2,x,z];}}pa=a;}}
  let sub=0;{const [x0,z0,x1,z1]=wa;let p=null;for(let i=0;i<=40;i++){Z.sample(x0+(x1-x0)*i/40,z0+(z1-z0)*i/40,f);const a=f[Z.FI.age];if(p!==null)sub=Math.max(sub,Math.abs(a-p));p=a;}}
  ok(worst<0.1&&sub<worst/8,'along 24 lines across both islands\' land every 2 m: the largest change '+worst.toFixed(4)+' (under 0.1, a log over 20 m: a flow\'s margin drawn over a cell\'s grid; at '+at+'), and a ramp there, not a step: its largest fortieth of the 2 m '+sub.toFixed(4)+' (under an eighth of it)');}
// 4. the sequence
{let fr=0,frD=0,frL=0,frW=0,fo=0,foL=1,wet=0,wetC=0;const lum=()=>0.2126*tc[0]+0.7152*tc[1]+0.0722*tc[2];
  grid(act,250,(x,z,h)=>{const sl=slope(x,z,h);if(sl>0.4)return;const c=Z.woodAt(x,z,h,sl,f,o,0),dv=Z._wd.dev,r=Z._wd.r;Z.terrainColor(x,z,h,f,sl,tc,0,null);const L=lum();
    if(f[Z.FI.age]<1.2&&h>Z.WOOD.spray[2]+10){fr++;if(c>0.01)frW++;if(dv<1.6){frD++;frL=Math.max(frL,L);}}else if(c>0.8){fo++;foL=Math.min(foL,L);}
    if(r>0.85&&f[Z.FI.age]>3&&f[Z.FI.age]<4&&h<600&&f[Z.FI.expo]>0.8){wet++;if(c>0.7)wetC++;}});
  ok(fr>20&&frW===0&&frD>5&&fo>100&&frL<foL,fr+' points on fresh rock (under 16 yr) with no wood ('+frW+' with); the '+frD+' of them not yet crusted (development under 1.6: the dry, the high) the brightest '+frL.toFixed(3)+', darker than the darkest of '+fo+' forest floors ('+foL.toFixed(3)+')');
  ok(wet>20&&wetC/wet>0.6,(100*wetC/wet).toFixed(0)+'% of '+wet+' wet windward points on 1–10 kyr ground under a closed forest (cover over 0.7)');
  let pH=0,pN=0,vH=0,vN=0,bog=0,bogBad=0;grid(old,150,(x,z,h)=>{const sl=slope(x,z,h),c=Z.woodAt(x,z,h,sl,f,o,0);if(Z._wd.bog>0.05){bog++;if(!(Z._wd.dev>Z.AGE_D.bog[0]&&sl<Z.AGE_D.bogS[0]&&Z._wd.r>Z.AGE_D.bogR[0]))bogBad++;}
    if(c<0.8||Z._wd.r<0.7)return;const rl=f[Z.FI.rel];if(rl>0.49&&sl<0.12){pN++;pH+=o[1]/c;}else if(rl<0.3){vN++;vH+=o[1]/c;}});
  ok(pN>20&&vN>10&&pH/pN<0.85*vH/vN,old.id+'\'s wet closed forest: the canopy on its flat planezes (slope under 0.12) '+(pH/pN).toFixed(1)+' m, in its valleys '+(vH/vN).toFixed(1)+' m (the leached planezes stunted)');
  ok(bog>10&&bogBad===0,bog+' bog points on '+old.id+', each old ('+Z.AGE_D.bog[0]+'+), flat (under '+Z.AGE_D.bogS[0]+') and wet (over '+Z.AGE_D.bogR[0]+'): '+bogBad+' not');}
// 5. far.js's bound
{let n=0,bad=0;for(const R of [act,old])grid(R,500,(x,z,h)=>{const c0=Z.woodAt(x,z,h,0,f,o,0),ub=c0/(1-Z.AGE_D.bogK*Z._wd.bog);for(const sl of [0.05,0.1,0.2,0.4,0.8,1.2,1.6]){n++;if(Z.woodAt(x,z,h,sl,f,o,0)>ub+1e-12)bad++;}});
  ok(n>1000&&bad===0,n+' points and slopes: the cover never over the flat\'s less its bog\'s cut ('+bad+' over) — far.js\'s first test drops no tree the near keeps');}
log(fails?'age: '+fails+' FAILED':'age: all ok');process.exit(fails?1:0);
