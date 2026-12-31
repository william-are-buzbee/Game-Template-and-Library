// test/age.js — the ground's age and the sequence on it (v11.294, LAND.md "The ground's age"; world.js AGE, flowAge, AGE_D, AGE_C, woodAt;
// region.js rgRecord's L.ag; chunks.js terrainColor; far.js woodImpGen). 1. The tallest island, an active shield, against Earth's: a little of
// its land under 100 yr, most of it 1–10 kyr, some 10–100 kyr, none older (Hawai'i Island's split, LAND.md). 2. An old shield's planezes at its
// shield's end and its valleys younger. 3. A flow's margin is metres wide, and a ramp, not a step (v11.295: to v11.294 no two points 2 m apart
// differed by more than 0.1 — the margins a quarter of a slot wide, the near and far trees reading different points; now both read the tree's
// own, test/woodfar.js). 4. The sequence: fresh rock darker than any
// forest floor and carrying no wood; the wet windward flank on 1–10 kyr ground a closed forest; the old planezes' canopy lower than the old
// island's valleys'; bogs only where the development is old, the ground flat and the rain heavy. 5. far.js's bound: the cover on the flat less a
// bog's cut is never less than the cover at any slope. 6. The relief (v11.295, world.js AGE.rl): none on the old shield; on the active one the
// young flows stand over the ground they buried, the margins between a young flow and old ground a front of metres; the turf's species read the
// development. 7. The ground cover by its zone (v11.296: chunks.js TC_L, grow.js landW, flora.js `land`). 8. The understory (v11.299): the whorl herb
// under a wet canopy, the split ribbon where the wind loads the ground, and no water's stain on a plant in air. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__A={CINDER,ISLANDS,sample,sampleH,woodAt,terrainColor,_wd,FI,NF,STEP,AGE,AGE_D,WOOD,FLORA,FLORA_BY_ID,TC_L,landW,LZ,tintBy,floraChem};';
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
  ok(worst>0.5&&sub<worst/8,'along 24 lines across both islands\' land every 2 m: the largest change '+worst.toFixed(4)+' (over 0.5: a flow\'s margin metres wide, at '+at+'), and a ramp there, not a step: its largest fortieth of the 2 m '+sub.toFixed(4)+' (under an eighth of it)');}
// 4. the sequence
{let ci=0,ciL=0,fr=0,frD=0,frL=0,frW=0,fo=0,foL=1,wet=0,wetC=0;const lum=()=>0.2126*tc[0]+0.7152*tc[1]+0.0722*tc[2];
  grid(act,250,(x,z,h)=>{const sl=slope(x,z,h);if(sl>0.4)return;const c=Z.woodAt(x,z,h,sl,f,o,0),dv=Z._wd.dev,r=Z._wd.r;Z.terrainColor(x,z,h,f,sl,tc,0,null);const L=lum();
    if(f[Z.FI.age]<1.2&&h>Z.WOOD.spray[2]+10){fr++;if(c>0.01)frW++;if(dv<1.6){if(tc[0]>1.5*tc[1]){ci++;ciL=Math.max(ciL,L);}else{frD++;frL=Math.max(frL,L);}}}else if(c>0.8){fo++;foL=Math.min(foL,L);}
    if(r>0.85&&f[Z.FI.age]>3&&f[Z.FI.age]<4&&h<600&&f[Z.FI.expo]>0.8){wet++;if(c>0.7)wetC++;}});
  // v11.477: the red ground apart: it is cinder, burnt by the air it fell through (chunks.js CINDER, v11.396), not a flow's fresh rock, and by its own colour near the forest floor's darkest. Until the land's old noise went, the grid met none lighter than that
  const cL=0.2126*Z.CINDER.c[0]+0.7152*Z.CINDER.c[1]+0.0722*Z.CINDER.c[2];
  ok(fr>20&&frW===0&&frD>5&&fo>100&&frL<foL&&ci>0&&ci<frD&&ciL<1.15*cL,fr+' points on fresh rock (under 16 yr) with no wood ('+frW+' with); the '+frD+' of them not yet crusted (development under 1.6: the dry, the high) and not red cinder the brightest '+frL.toFixed(3)+', darker than the darkest of '+fo+' forest floors ('+foL.toFixed(3)+'); '+ci+' of red cinder, at most '+(ciL/cL).toFixed(2)+' of its own colour\'s lightness');
  ok(wet>20&&wetC/wet>0.6,(100*wetC/wet).toFixed(0)+'% of '+wet+' wet windward points on 1–10 kyr ground under a closed forest (cover over 0.7)');
  let pH=0,pN=0,vH=0,vN=0,bog=0,bogBad=0;grid(old,150,(x,z,h)=>{const sl=slope(x,z,h),c=Z.woodAt(x,z,h,sl,f,o,0);if(Z._wd.bog>0.05){bog++;if(!(Z._wd.dev>Z.AGE_D.bog[0]&&sl<Z.AGE_D.bogS[0]&&Z._wd.r>Z.AGE_D.bogR[0]))bogBad++;}
    if(c<0.8||Z._wd.r<0.7)return;const rl=f[Z.FI.rel];if(rl>0.49&&sl<0.12){pN++;pH+=o[1]/c;}else if(rl<0.3){vN++;vH+=o[1]/c;}});
  ok(pN>20&&vN>10&&pH/pN<0.85*vH/vN,old.id+'\'s wet closed forest: the canopy on its flat planezes (slope under 0.12) '+(pH/pN).toFixed(1)+' m, in its valleys '+(vH/vN).toFixed(1)+' m (the leached planezes stunted)');
  ok(bog>10&&bogBad===0,bog+' bog points on '+old.id+', each old ('+Z.AGE_D.bog[0]+'+), flat (under '+Z.AGE_D.bogS[0]+') and wet (over '+Z.AGE_D.bogR[0]+'): '+bogBad+' not');}
// 5. far.js's bound
{let n=0,bad=0;for(const R of [act,old])grid(R,500,(x,z,h)=>{const c0=Z.woodAt(x,z,h,0,f,o,0),ub=c0/(1-Z.AGE_D.bogK*Z._wd.bog);for(const sl of [0.05,0.1,0.2,0.4,0.8,1.2,1.6]){n++;if(Z.woodAt(x,z,h,sl,f,o,0)>ub+1e-12)bad++;}});
  ok(n>1000&&bad===0,n+' points and slopes: the cover never over the flat\'s less its bog\'s cut ('+bad+' over) — far.js\'s first test drops no tree the near keeps');}
// 6. the relief
{const RL=Z.AGE.rl,keep=JSON.stringify(RL),lft=Z.AGE.lft.slice(),flat=()=>{RL.t=[0,0];RL.lev=0;RL.aa=0;RL.pa=0;Z.AGE.lft=[0,0];},back=()=>{Object.assign(RL,JSON.parse(keep));Z.AGE.lft=lft;}; // flat: no relief, and the last flows (AGE.lft) none thick
  const pts=(R,G)=>{const P=[];grid(R,G,(x,z,h)=>P.push([x,z,h,f[Z.FI.age]]));return P;};
  const P0=pts(old,300);flat();let od=0;for(const [x,z,h] of P0)od=Math.max(od,Math.abs(Z.sampleH(x,z)-h));back();
  ok(P0.length>500&&od===0,old.id+' (old): no relief at any of '+P0.length+' land points (the most moved '+od+' m)');
  const P1=pts(act,250);flat();let yN=0,yS=0,oN=0,oS=0;for(const [x,z,h,a] of P1){const d=h-Z.sampleH(x,z);if(a<1.5){yN++;yS+=d;}else if(a>3.9){oN++;oS+=Math.abs(d);}}back();
  ok(yN>50&&yS/yN>3&&oN>50&&oS/oN<0.5,act.id+' (active): its '+yN+' points on flows under 30 yr stand '+(yS/yN).toFixed(1)+' m over the ground they buried on the mean (over 3; the last flows\' own thickness with it), its '+oN+' on ground over 8 kyr '+(oS/oN).toFixed(2)+' m (under 0.5)');
  let fr=0,frN=0;for(const rr of [0.25,0.35,0.45,0.55,0.65,0.75]){const R=rr*act.land.r*act.sc*0.8,N=Math.round(2*Math.PI*R/2);let pa=null,ph=null; // circles: across the flows, which run down the slope
    for(let i=0;i<N;i++){const t=i/N*2*Math.PI,x=act.x+Math.cos(t)*R,z=act.z+Math.sin(t)*R,s=Z.sample(x,z,f),a=f[Z.FI.age];if(s.h<=10){pa=null;continue;}
      if(pa!==null&&Math.abs(a-pa)>1.2){frN++;const up=(a<pa?s.h-ph:ph-s.h);if(up>1)fr++;}pa=a;ph=s.h;}}
  ok(frN>20&&fr/frN>0.5,frN+' margins crossed (on six circles round it, every 2 m) where the age changes by over 1.2 logs in 2 m: on '+(100*fr/frN).toFixed(0)+'% the younger side stands over a metre above the older there (a front, not a stain)');
}
// 7. the ground cover by its zone (v11.296; v11.295 the turf's development alone, flora.js `turf`): the land's state a vertex (chunks.js TC_L) through each
// species' envelopes (grow.js landW) — nothing on fresh rock, the tussock and the scrub over the whole island's height (to v11.295 under 60 m), the brake only
// where it rains and under the inversion, the cushion on the cloud band's ground
{const sp=['tussock','scrub','brake','cushion'].map(id=>Z.FLORA_BY_ID[id]),L=Z.LZ;let n=0,fresh=0,freshBad=0,hi60=0,hi60T=0,dryB=0,dryBad=0,cl=0,clC=0;
  ok(sp.every(e=>e&&e.land&&e.lc),'the ground cover\'s four species are placed by the land\'s state (land) and coloured by their zone (lc)');
  for(const R of [act,old])grid(R,200,(x,z,h)=>{const sl=slope(x,z,h);Z.terrainColor(x,z,h,f,sl,tc,0,null);const T=Z.TC_L,w=sp.map(e=>Z.landW(T,e.land,0));n++;
    if(T[L.dv]<1.3){fresh++;if(Math.max(...w)>0)freshBad++;}
    if(h>60&&T[L.wc]<0.2&&T[L.dv]>3.3){hi60++;if(w[0]>0.4&&w[1]>0.4)hi60T++;}
    if(T[L.r]<0.44||T[L.hi]>0.5){dryB++;if(w[2]>0)dryBad++;}
    if(T[L.cl]>0.7&&T[L.dv]>2.8){cl++;if(w[3]>0.9)clC++;}});
  ok(fresh>20&&freshBad===0,fresh+' of '+n+' land points on fresh rock (development under 1.3): no ground cover on '+(fresh-freshBad)+' ('+freshBad+' with)');
  ok(hi60>100&&hi60T/hi60>0.9,(100*hi60T/hi60).toFixed(0)+'% of '+hi60+' open points over 60 m with turf (development over 3.3, cover under 0.2) take the tussock and the scrub (over 0.4 each; to v11.295 none over 69 m)');
  ok(dryB>100&&dryBad===0,dryB+' dry or over-the-inversion points (rain index under 0.44, or the inversion\'s share over 0.5): no brake on '+(dryB-dryBad));
  ok(cl>20&&clC/cl>0.9,(100*clC/cl).toFixed(0)+'% of '+cl+' points in the cloud band (its share over 0.7) take the cushion (over 0.9)');}
// 8. the understory (v11.299, LAND.md "The understory"): the whorl herb on a wet canopy's floor and never on open ground; the split ribbon only where the
// wind loads the ground (world.js WOOD_WIND, the land's key wd), and there over the fan brake; no water's stain on a plant in air (chunks.js floraChem: to
// v11.298 the shallow rock's lime, its band open above -22 m, washed the trees of 64% of the wood 40% toward cream — the person's "pinkish" trees)
{const wh=Z.FLORA_BY_ID.whorl,rb=Z.FLORA_BY_ID.splitribbon,br=Z.FLORA_BY_ID.brake,L=Z.LZ;let can=0,canW=0,open=0,openBad=0,calm=0,calmBad=0,wnd=0,wndR=0;
  {const ids=Z.FLORA.map(f=>f.id),dup=ids.filter((d,i)=>ids.indexOf(d)!==i);ok(dup.length===0,'every species its own id, '+ids.length+' of them (v11.299: the split ribbon was `ribbon`, the float\'s)'+(dup.length?': '+dup.join(', '):''));}
  ok(!!(wh&&rb&&wh.land&&rb.land&&rb.comb>0),'the whorl herb and the split ribbon are placed by the land\'s state, the ribbon combed downwind');
  for(const R of [act,old])grid(R,200,(x,z,h)=>{const sl=slope(x,z,h);Z.terrainColor(x,z,h,f,sl,tc,0,null);const T=Z.TC_L,ww=Z.landW(T,wh.land,0),wr=Z.landW(T,rb.land,0),wb=Z.landW(T,br.land,0);
    if(T[L.wc]>0.7&&T[L.r]>0.75&&T[L.dv]>3.2&&T[L.hi]<0.2){can++;if(ww>0.9)canW++;}
    if(T[L.wc]<0.2&&T[L.bog]<0.001){open++;if(ww>0)openBad++;}
    if(T[L.wd]<0.2){calm++;if(wr>0)calmBad++;}
    if(T[L.wd]>0.7&&T[L.r]>0.4&&T[L.wc]<0.2&&T[L.dv]>3&&T[L.hi]<0.2){wnd++;if(wr>0.6&&wr>wb)wndR++;}});
  ok(can>100&&canW/can>0.95,(100*canW/can).toFixed(0)+'% of '+can+' points under a closed wet canopy (cover over 0.7, rain over 0.75) take the whorl herb (over 0.9)');
  ok(open>100&&openBad===0,open+' open points (cover under 0.2, no bog): the whorl herb on '+openBad);
  ok(calm>100&&calmBad===0,calm+' calm points (the wind\'s load under 0.2): the split ribbon on '+calmBad);
  ok(wnd>50&&wndR===wnd,wnd+' open windy points with turf (load over 0.7, rain over 0.4: mostly the spray belt\'s back, its rain 0.41–0.45): the split ribbon over 0.6 and over the fan brake on '+wndR);
  const F=new Float32Array(Z.NF);Z.sample(-500,0,F);const q=Z.tintBy(-25,F,false),air=Z.FLORA.filter(e=>e.wood||e.land),sea=Z.FLORA.find(e=>!e.photo&&!e.wood&&!e.land&&e.y!=='surface'&&e.chem!==false&&!e.big);
  ok(q!==null&&air.length>=9&&air.every(e=>Z.floraChem(e,224,F,false)===null)&&!!sea&&Z.floraChem(sea,-25,F,false)!==null,'at the wet windward forest (-500, 0) the lime stains the shallow rock\'s life ('+(sea&&sea.id)+') and none of the '+air.length+' plants in air');}
log(fails?'age: '+fails+' FAILED':'age: all ok');process.exit(fails?1:0);
