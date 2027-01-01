// test/region.js — the region model (v11.94, GLOBE.md §9; src/region.js): the pieces against their numbers and the history against its pins.
// kei against Abramowitz & Stegun's table; the sea level's sawtooth; the track through ours and the giant; the pins' summits and the floor beside
// ours tuned to the records'; the same seed the same province to the bit; no NaN; every state a named one; the grid finite and the flood's fill
// never under the ground; and a table of the default province (the states, the land, what shows from ours, the basins) for the log. In --test.
'use strict';
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const util=fs.readFileSync(path.join(root,'vendor/wb-core.global.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'src/util.js'),'utf8');
let world=fs.readFileSync(path.join(root,'src/world.js'),'utf8');const cut=world.indexOf('// ---------- the light');if(cut>0)world=world.slice(0,cut); // the geology and the fields (test/map.js's cut)
const region=fs.readFileSync(path.join(root,'src/region.js'),'utf8');
const THREE={Vector3:class{constructor(x,y,z){this.x=x;this.y=y;this.z=z;}},Matrix4:class{},Quaternion:class{}};
const G=new Function('THREE',util+'\n'+world+'\n'+region+'\nreturn {RF,OS,NL,CC,rgSeaSet,rgSeaDeep,RG_SEA_K,RG_TERR,rgBench,RG_BITE,RG_GR:()=>RG_GR,RG_GR_K,rgGrain,rgFloor,BASIN,RG_SAD:()=>RG_SAD,RG_SAD_K,rgSad,rgSaddles,WIND_A,rgAt,rgLoc,rgRecord,recLoc,rdgBound,sample,HALF,WX0,WX1,WZ0,WZ1,WORLD70,CELL,FI,ISLANDS,REGION_K,RG_ANCHOR,RG_STATE,regionModel,regionGrid,regionBasins,regionSeen,rgKei,rgSea,rgTrack,OXY,chemoAt,chemoD,oxyAt,underChemo,chemoB:()=>CHEMO_B,apronAt,apronR,RG_BUILT,rgFloor,BASIN,islandH,recsAt,FILL_TOP,rgAng,rgLagD,rgRadial,rgPlat,rgPlatSd,rgPlatform,RG_PL:()=>RG_PL,RG_PL_K,shT,SHELTER,rgRingAt,RG_VLY,lbAt,vlyCut,rgStep,RG_STEP,_vy:()=>_vy,REGION,RG_FL:()=>RG_FL,RG_COLL,RG_CL,rgClD,rgFanG};')(THREE);
let fails=0;const ok=(c,msg)=>{console.log((c?'  ok   ':'  FAIL ')+msg);if(!c)fails++;};
console.log('region: the pieces');
// kei(x) (A&S Table 9.12): 1 → −0.494991, 2 → −0.202400, 3 → −0.051123, 4 → +0.002198; the table is kei/kei(0), kei(0) = −π/4
for(const [x,v] of [[1,-0.494991],[2,-0.202400],[3,-0.051123],[4,0.002198]]){const k=G.rgKei(x)*-Math.PI/4;ok(Math.abs(k-v)<2e-4,`kei(${x}) ${k.toFixed(6)} against ${v}`);}
// the sea (v11.281, region.js rgSeaSet; TETHYS.md, the terraces and the curve): Earth's by default — about 120 m from high to low, cycles of about
// 100 kyr that fall slowly and rise fast, today at a high — and seeded per world. Over the last 1 Myr of four seeds: the lowstands, the highs, the
// terminations (the sea from under −80 to over −20) and how long the rises and the falls between them take, today's last 7 kyr; and two seeds' seas differ.
const seaOf=seed=>{G.rgSeaSet({seed});const dt=0.0005,s=[];for(let k=0;k*dt<=1;k++)s.push(G.rgSea(k*dt));return s;},dts=0.5; /* kyr a sample */
for(const seed of [G.REGION_K.seed,7,1234,2026]){const s=seaOf(seed);let lo=0,hi=-1e9,now=0;for(const v of s){lo=Math.min(lo,v);hi=Math.max(hi,v);}for(let k=0;k*dts<=7;k++)now=Math.max(now,Math.abs(s[k]));
  const rise=[],fall=[];let st='',hiK=-1,loK=-1;for(let k=s.length-1;k>=0;k--){if(s[k]<-80){if(st==='hi')fall.push((hiK-k)*dts);st='lo';loK=k;}else if(s[k]>=-20){if(st==='lo')rise.push((loK-k)*dts);st='hi';hiK=k;}} /* forward in time: a rise from the last sample under −80 to the first over −20, a fall the other way */
  const mr=rise.reduce((a,b)=>a+b,0)/Math.max(1,rise.length),mf=fall.reduce((a,b)=>a+b,0)/Math.max(1,fall.length);
  ok(s[0]===0&&lo>=-165&&lo<=-115&&hi<=12&&rise.length>=8&&rise.length<=12&&mr<=20&&mf>=3*mr&&now<=10,`the sea, seed ${seed}: 0 now (within ${now.toFixed(1)} m over 7 kyr), lowstands to ${lo.toFixed(1)}, highs to ${hi.toFixed(1)}; ${rise.length} terminations in 1 Myr (one every ${(1000/rise.length).toFixed(0)} kyr), rising in ${mr.toFixed(0)} kyr, falling in ${mf.toFixed(0)}`);}
{const a=seaOf(7),b=seaOf(32);let d=0;for(let k=0;k<a.length;k++)d=Math.max(d,Math.abs(a[k]-b[k]));G.rgSeaSet(G.REGION_K);const D=G.RG_SEA_K.deep;
  ok(d>20&&G.rgSea(3.1)===G.rgSeaDeep(3.1)&&Math.abs(G.rgSea(D[1]-1e-4)-G.rgSeaDeep(D[1]-1e-4))<0.01,`two seeds, two seas (as much as ${d.toFixed(0)} m apart); older than ${D[1]} Ma the old sawtooth (rgSeaDeep), blended in from ${D[0]}`);}
// the terraces (v11.281, rgBench): every record's terr one shape; each terraced island's cut from its own history — a windward and a lee table from 0
// to 1, never falling, the windward the sharper, the benches inside its band — and islandH reads them
{const T=G.ISLANDS.map(R=>R.terr),keys=T.map(t=>Object.keys(t).join()),tr=G.ISLANDS.filter(R=>R.terr.n>0),N=G.RG_TERR.N;
  const lin=a=>{let e=0;for(let k=0;k<=N;k++)e+=Math.abs(a[k]-k/N);return e/(N+1);},good=a=>a instanceof Float32Array&&a.length===N+1&&a[0]===0&&a[N]===1&&a.every((v,k)=>k===0||v>=a[k-1]);
  const bad=tr.filter(R=>{const t=R.terr;let D0=R.h0;for(const p of R.prof)if(p[1]<=t.r0)D0-=p[2];if(!good(t.tw)||!good(t.tl)||!(lin(t.tw)>lin(t.tl))||!(lin(t.tw)>0.02))return true;for(let k=0;k<t.bk.length;k+=2)if(t.bk[k]>D0+0.5||t.bk[k]<D0-t.n*t.step-0.5||!(t.bk[k+1]>0&&t.bk[k+1]<=1))return true;return false;});
  let moved=0;for(const R0 of tr){const R=Object.assign({},R0,{barrier:null,terr:Object.assign({},R0.terr)}),t=R.terr,o={},h1=[],at=i=>{const a=i*0.0157,r=t.r0+(t.r1-t.r0)*((i*0.618)%1);return G.islandH(R,0,0,o,r*Math.cos(a),r*Math.sin(a));}; /* its barrier's lagoon taken off: it fills the band where there is one (m109's to −52) */
    for(let i=0;i<400;i++)h1.push(at(i));t.tw=null;t.tl=null;for(let i=0;i<400;i++)moved=Math.max(moved,Math.abs(h1[i]-at(i)));}
  ok(new Set(keys).size===1&&keys[0]==='r0,r1,n,step,tw,tl,bk'&&tr.every(R=>R.terr.tw)&&bad.length===0&&(tr.length===0||moved>3),`every record's terraces one shape (${keys[0]}); ${tr.length} terraced, each cut from its own history (${tr.map(R=>R.id+' benches at '+Array.from(R.terr.bk).filter((v,k)=>k%2===0).join(', ')).join('; ')})${bad.length?', wrong: '+bad.map(R=>R.id).join(', '):''}; islandH reads them (as much as ${moved.toFixed(0)} m from the ramp)`);}
// the flank collapses (v11.283, rgColl, rgFan; TETHYS.md, the collapses): seed 32's two tall islands fail, its small shields do not; each scar on a flank
// between two rift arms, at most RG_COLL.keep, lowering only (islandH with them never above it without, and the same to the bit off them); the same
// member's the same by its own draws; every collapse's fan on the floor's grid, its debris the scar's volume bulked (and nothing off the fans moved);
// and under the sea a fresh scar's floor is the crags' ground (rubble, fresh rock, −60 to −300)
{const C=G.RG_COLL,CL=G.RG_CL,KR=G.REGION.K,MR=G.REGION.M,I=id=>G.ISLANDS.find(R=>R.id===id),tall=G.ISLANDS.filter(R=>R.cfan&&R.cfan.length),sc=tall.filter(R=>R.coll);
  const small=G.ISLANDS.filter(R=>R.land&&MR.find(m=>m.id===R.id).H<=C.Hc);
  ok(I('m168')&&I('m168').coll&&I('m109')&&I('m109').coll&&small.length>=2&&small.every(R=>!R.cfan&&!R.coll),`the tall fail: ${tall.map(R=>R.id+' '+R.cfan.length+' ('+(R.coll?R.coll.length/CL:0)+' scars)').join(', ')}; under ${C.Hc} m none (${small.map(R=>R.id).join(', ')})`);
  const FL=G.RG_FL(),H0=FL.H.slice();for(let j=0;j<FL.nz;j++)for(let i=0;i<FL.nx;i++)FL.H[j*FL.nx+i]=G.REGION.floorAt(FL.x0+(i-FL.mi)*FL.G,FL.z0+(j-FL.mj)*FL.G); /* the floor as the records were shaped on it (rgBuild stamps the fans after) */
  let arm=1e9,most=0,same=true;for(const R of sc){const A=R.arm.map(a=>((a%(2*Math.PI))+2*Math.PI)%(2*Math.PI)).sort((a,b)=>a-b),gap=Math.min(...A.map((a,i)=>(i+1<A.length?A[i+1]:A[0]+2*Math.PI)-a));most=Math.max(most,R.coll.length/CL);
    for(let k=0;k<R.coll.length;k+=CL){const a=Math.atan2(R.coll[k+1],R.coll[k]);for(const b of A){let d=a-b;d-=2*Math.PI*Math.round(d/(2*Math.PI));arm=Math.min(arm,Math.abs(d)/gap);}}
    const m=MR.find(q=>q.id===R.id),Q=G.rgRecord(m,KR,MR);same=same&&JSON.stringify(Array.from(Q.coll||[]))===JSON.stringify(Array.from(R.coll))&&JSON.stringify(Q.cfan.map(f=>[f.t,f.x,f.z,f.V]))===JSON.stringify(R.cfan.map(f=>[f.t,f.x,f.z,f.V]));}
  FL.H.set(H0);
  ok(sc.length>0&&arm>=0.25&&most<=C.keep&&same,`each scar between two rift arms (its axis ${arm.toFixed(2)} of the narrowest gap from the nearest, at least 0.25), at most ${C.keep} a record (${most}); the same member's the same by its own draws`);
  let n=0,lower=0,over=0,off=0,deep=0;for(const R of sc){const R0=Object.assign({},R,{coll:undefined}),o={},o0={};for(let i=0;i<6000;i++){const a=i*2.399963,r=((i*0.618034)%1)*Math.max(...Array.from({length:R.coll.length/CL},(_,k)=>R.coll[k*CL+9])),lx=r*Math.cos(a),lz=r*Math.sin(a);
      G.islandH(R,0,0,o,lx,lz);G.islandH(R0,0,0,o0,lx,lz);n++;if(o.h>o0.h+1e-9||o.hs>o0.hs+1e-9)over++;else if(o.hs<o0.hs){lower++;deep=Math.max(deep,o0.hs-o.hs);}else if(o.h!==o0.h)off++;}}
  ok(over===0&&off===0&&lower>200&&deep>300,`lowering only: of ${n} points round the scarred, ${lower} lowered (as much as ${deep.toFixed(0)} m), ${over} raised, ${off} moved off them`);
  const F=G.RG_FL(),Gd=F.G;let vol=0,want=0,moved=0,far=0,toe=true;const fans=[];for(const R of tall)for(const f of R.cfan)fans.push(f);
  for(const f of fans)want+=C.fan.bulk*f.V;
  for(let j=0;j<F.nz;j++)for(let i=0;i<F.nx;i++){const x=F.x0+(i-F.mi)*Gd,z=F.z0+(j-F.mj)*Gd,d=F.H[j*F.nx+i]-Math.fround(G.REGION.floorAt(x,z));
    const near=fans.some(f=>Math.hypot(x-f.x,z-f.z)<f.L+f.w*(1+C.fan.sp)+2*Gd);if(near){vol+=d*Gd*Gd;if(d!==0)moved++;}else if(d!==0)far++;}
  for(const f of fans){const i=Math.round((f.x+f.dx*0.1*f.L-F.x0)/Gd)+F.mi,j=Math.round((f.z+f.dz*0.1*f.L-F.z0)/Gd)+F.mj;if(i>=0&&j>=0&&i<F.nx&&j<F.nz){const x=F.x0+(i-F.mi)*Gd,z=F.z0+(j-F.mj)*Gd;if(!(F.H[j*F.nx+i]-G.REGION.floorAt(x,z)>0.3*f.T))toe=false;}}
  ok(fans.length>=tall.length&&far===0&&toe&&Math.abs(vol/want-1)<0.25,`${fans.length} fans on the floor's grid (${moved} nodes raised, ${far} off them): ${(vol/1e9).toFixed(0)} km³ of debris for the scars' ${(want/1e9).toFixed(0)} bulked (${(100*vol/want).toFixed(0)}%, the blocks and the toe's onlap the rest); each a third or more of its thickness a tenth of the way out`);
  let crag=0;const P={};for(const R of sc)for(let k=0;k<R.coll.length;k+=CL){const a=Math.atan2(R.coll[k+1],R.coll[k]);for(let u=R.coll[k+8];u<R.coll[k+9];u+=50){G.rgAt(R,u,a,P);const q=G.sample(P.x,P.z);if(q.h<-60&&q.h>-300&&q.f[G.FI.young]>=0.8&&q.f[G.FI.sub]>=0.5&&q.f[G.FI.sub]<=0.85)crag++;}}
  ok(crag>=5,`a fresh scar's chute is the crags' ground: ${crag} points down the scars' axes 60–300 m under, rubble on fresh rock`);
  // v11.284: the fans' own ground — a young fan's blocky half fresh rubble (the boulders' young ≥ 0.6 and substrate 0.55–0.78; crag2's young ≥ 0.4)
  // where the floor is the ground, an old one's buried by the drape; and the floor's hills buried under thick debris
  let yb=0,yn=0,ob=0,on=0,bur=0,bn=0;const go={};for(const f of fans){const yng=f.t<0.4,old=f.t>2;if(!yng&&!old)continue;
    for(let t=0.05;t<0.5;t+=0.05)for(const l of [-0.3,0,0.3]){const w=f.w*(1+C.fan.sp*t),x=f.x+f.dx*t*f.L-f.dz*l*w,z=f.z+f.dz*t*f.L+f.dx*l*w,g=G.rgFanG(x,z);if(!(g.d>30))continue;
      const q=G.sample(x,z),fy=q.f[G.FI.young],fs=q.f[G.FI.sub];if(yng){yn++;if(fy>=0.6&&fs>=0.55&&fs<=0.78)yb++;}else{on++;if(fy>=0.4)ob++;}
      if(g.d>300){const d=g.d;G.rgGrain(x,z,go,0);const h0=Math.abs(go.hill);G.rgGrain(x,z,go,d);bn++;if(Math.abs(go.hill)<=0.25*h0+1e-9)bur++;}}}
  ok(yn>0&&yb>=0.5*yn&&on>0&&ob===0&&bn>0&&bur===bn,`the fans' ground: down the young fans' (under 0.4 Myr) blocky half the boulders' at ${yb} of ${yn} points; the old ones' (over 2 Myr) fresh rock at ${ob} of ${on} (buried); under 300 m of debris or more the floor's hills a quarter of their own or less at ${bur} of ${bn}`);}
console.log('region: the default province');
const t0=Date.now(),R=G.regionModel(),ms=Date.now()-t0,K=R.K,M=R.M,A=G.RG_ANCHOR;
const o={x:0,z:0};R.track(K.ageOurs,o);const dO=Math.hypot(o.x-A[0].x,o.z-A[0].z);R.track(R.tg,o);const dG=Math.hypot(o.x-A[1].x,o.z-A[1].z);
ok(dO<1&&dG<1,`the track passes under its first anchor at ${K.ageOurs} Ma (${dO.toFixed(3)} m) and its second at ${R.tg.toFixed(2)} Ma (${dG.toFixed(3)} m)`);
ok(Math.abs(R.tg-1.31)<0.03,`the second anchor's age from the speed: ${R.tg.toFixed(3)} Ma (1.06 cm/yr over 17.9 km from 3 Ma)`);
ok(R.top===K.top&&R.iter===0,`the plateau at K.top (${R.top}) and nothing held to a summit (v11.280: no pins, no tune) — ${R.iter} rounds`);
// v11.280 (TETHYS.md): nothing pinned. The pinned model's east to the metre: its states and summits as v11.279 had them (the plateau at that solve's level)
{const E={m88:['atoll',-551],m117:['atoll',-355],m109:['high',451],m93:['atoll',-838],m91:['bank',-218],m60:['bank',-395],m31:['bank',-706]} /* v11.286: m122 back, its load lowers the east (m88 −505, m117 −307, m109 470, m93 −827, m91 −205, m60 −393, m31 −707 to v11.285); the states as they were */,bad=Object.keys(E).filter(id=>{const m=M.find(q=>q.id===id);return !m||m.state!==E[id][0]||Math.abs(m.zv-E[id][1])>8;});
  ok(bad.length===0,`the east: the pinned model's states, its summits as m122's load leaves them (v11.286): ${Object.keys(E).map(id=>{const m=M.find(q=>q.id===id);return id+' '+(m?m.state+' '+m.zv.toFixed(0):'gone');}).join(', ')}${bad.length?' — moved: '+bad.join(', '):''}`);}
const num=['x','z','age','V','H','R','Ts','zv','peak','E','rt','top','rtop','shore','land','fl'];let bad=0;
for(const m of M){for(const k of num)if(!Number.isFinite(m[k]))bad++;if(!G.RG_STATE[m.state])bad++;}
ok(bad===0,`${M.length} members: every number finite, every state a named one`);
const R2=G.regionModel(),same=JSON.stringify(R2.M.map(m=>[m.x,m.z,m.age,m.V,m.zv,m.rt,m.state]))===JSON.stringify(M.map(m=>[m.x,m.z,m.age,m.V,m.zv,m.rt,m.state]));
ok(same,'the same knobs, the same province to the bit');
const R3=G.regionModel({seed:K.seed+1});ok(R3.M.length!==M.length||R3.M[2].x!==M[2].x,'another seed, another province');
{const m=M.find(q=>q.id==='m122'),Rm=G.ISLANDS.find(r=>r.id==='m122'); // v11.286 (the person, 6 Dec 2026: "add the island back as how the generator would've added it"): v11.244's strike (K.strike; "pick one and kill it") gone with its knob, seed 32's m122 born as every member is
  ok(K.strike===undefined&&!!m&&!!Rm&&m.state==='high'&&!!Rm.land&&!!Rm.barrier,
    `nothing struck by hand: m122 ${m?'a '+m.state+' island, '+m.zv.toFixed(0)+' m, born '+m.age.toFixed(1)+' Ma':'not born'}${Rm&&Rm.barrier?', its barrier '+(Rm.barrier.r/1000).toFixed(1)+' km out':''} (struck v11.244–285)`);}
const VT=M.flatMap(m=>m.vents||[m]),ages=VT.map(m=>m.age);ok( // v11.134: the births are the volcanoes' vents
Math.min(...ages)>=0&&Math.max(...ages)<=K.span+0.01,`births between now and ${K.span} Ma`);
const atA=VT.filter(m=>m.age<0.6),atB=VT.filter(m=>m.age>K.span-3);let dA=0,dB=0;R.track(0,o);for(const m of atA)dA+=Math.hypot(m.x-o.x,m.z-o.z)/atA.length;R.track(K.span,o);for(const m of atB)dB+=Math.hypot(m.x-o.x,m.z-o.z)/atB.length;
ok(atA.length>0&&atB.length>0&&dA<2*K.foot*1000&&dB<2*K.foot*1000,`the young births sit by the plume now (${(dA/1000).toFixed(0)} km) and the oldest by the head (${(dB/1000).toFixed(0)} km)`);
console.log('region: the grid and the basins');
const span=520e3,n=260,x0=-140e3,z0=-260e3,t1=Date.now(),H=G.regionGrid(R,x0,z0,span,n),t2=Date.now(),B=G.regionBasins(H,n,span/n),t3=Date.now();
let fin=true,under=0;for(let k=0;k<n*n;k++){if(!Number.isFinite(H[k]))fin=false;if(B.F[k]<H[k]-1e-3)under++;}
ok(fin,`${n}² heights, all finite`);ok(under===0,'the flood\'s fill is never under the ground');
let edge=true;for(let i=0;i<n;i++)for(const k of [i,(n-1)*n+i,i*n,i*n+n-1])if(B.F[k]!==H[k])edge=false;ok(edge,'the grid\'s edge is the open ocean: its fill is its ground');
const f9=new Float32Array(9),Hg=G.regionGrid(R,x0,z0,span,n,(x,z)=>G.sample(x,z,f9).h,[G.WX0,G.WX1,G.WZ0,G.WZ1]),ci=Math.floor((6000-x0)/(span/n)),cj=Math.floor(-z0/(span/n));
ok(Math.abs(Hg[cj*n+ci]-G.sample(6000+0.5*span/n-((6000-x0)%(span/n)),0.5*span/n-(-z0%(span/n)),f9).h)<1,'inside the game\'s world the grid is the game\'s own ground');
// v11.148 (the performance pass): the track's nearest point by blocks (regionModel's trk) against the plain loop over every segment it replaced,
// and rlT's two halves (rlG, rlTg: rgPlatform's steps) against rlT — to the bit
{const TP=[];for(let t=0;t<=K.span+1e-9;t+=0.25)TP.push(R.track(t));const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},cl=(v,a,b)=>v<a?a:v>b?b:v;
  const brute=(x,z)=>{let d=1e18,ta=0;for(let i=1;i<TP.length;i++){const a=TP[i-1],b=TP[i],ex=b.x-a.x,ez=b.z-a.z,l=ex*ex+ez*ez,u=l>0?cl(((x-a.x)*ex+(z-a.z)*ez)/l,0,1):0,qx=a.x+ex*u-x,qz=a.z+ez*u-z,q=qx*qx+qz*qz;if(q<d){d=q;ta=(i-1+u)*0.25;}}return [Math.sqrt(d),ta];};
  let bt=0,bp=0,bg=0,n=0,ng=0,s=20261114;const rnd=()=>{s=(Math.imul(s,1103515245)+12345)>>>0;return s/4294967296;},g=new Float64Array(R.cen.length);
  for(let k=0;k<30000;k++){const far=k%5===0?6:1,x=G.WX0-50000+rnd()*(G.WX1-G.WX0+100000)*far-(far>1?1e6:0),z=G.WZ0-50000+rnd()*(G.WZ1-G.WZ0+100000)*far-(far>1?8e5:0),[d,ta]=brute(x,z);n++;
    if(!Object.is(R.tAge(x,z),ta))bt++;if(!Object.is(R.platW(x,z),Math.max(1-sm(K.platW*1000,(K.platW+40)*1000,d),1-sm(K.headR*600,K.headR*1000,Math.hypot(x-R.head.x,z-R.head.z)))))bp++;
    if(k%3===0){const a=R.rlAt(x,z);for(const t of [0,0.37,5,12.5,20,29]){ng++;if(!Object.is(R.rlT(a,t),R.rlTg(a,R.rlG(t,g))))bg++;}}}
  for(const tp of TP){const [d,ta]=brute(tp.x,tp.z);n++;if(!Object.is(R.tAge(tp.x,tp.z),ta))bt++;} // on the track's own points, where two segments tie
  ok(bt===0&&bp===0&&bg===0,`the track's nearest point by blocks the plain loop's to the bit at ${n} points, on the track and to 1,000 km off it (its age ${bt}, the plateau's weight ${bp} differ); rlTg(rlG) rlT's own double at ${ng} (${bg} differ)`);}
console.log('region: the game\'s own water (v11.96, DEEP §2, §9)');
// the basins of the game's own ground (v11.102: the model's members in it; v11.106: the world's, ±WHALF): those silled by region.js's rule
const t4=Date.now();G.chemoAt(0,0);const CB=G.chemoB(),silled=CB.B.filter(b=>b.silled),bXZ=b=>[CB.x0+(b.cx+0.5)*CB.G,CB.z0+(b.cz+0.5)*CB.G];
console.log(`  the world's ground at ${CB.G} m (${CB.nx}×${CB.nz}, ${Date.now()-t4} ms): ${CB.B.length} hollows and lagoons, ${silled.length} silled by region.js's rule: `+silled.map(b=>{const p=bXZ(b);return `${b.area.toFixed(0)} km² behind ${b.sill.toFixed(0)} at ${(p[0]/1000).toFixed(1)}, ${(p[1]/1000).toFixed(1)} km (nut ${b.nut.toFixed(2)}, food over oxygen ${b.D.toFixed(2)})`;}).join('; '));
// v11.108 (the person, 11 Nov 2026: "believability is the deciding factor"): a silled basin's still water goes anoxic only when the food raining
// onto its sill outweighs the oxygen its inflow brings (world.js chemoD, OXY.anox). The rule against Earth's basins on the game's profile, then
// the world: the moat round ours and the basin 28 km west are one silled water behind −999 (v11.106) — oxic; no basin in the world is anoxic
const E=[['Cariaco',-146,0.6,true],['Santa Barbara',-475,0.5,true],['Santa Monica',-740,0.5,false],['San Clemente',-1800,0.3,false]];
ok(E.every(([n,sl,nu,an])=>(G.chemoD(sl,nu)>=1)===an),'the rule on Earth\'s basins: '+E.map(([n,sl,nu])=>n+' '+G.chemoD(sl,nu).toFixed(2)).join(', ')+' (anoxic at 1: the first two are, the last two are not)');
const labAt=(x,z)=>{const i=Math.floor((x-CB.x0)/CB.G),j=Math.floor((z-CB.z0)/CB.G);return CB.lab[j*CB.nx+i];},mo=CB.B[labAt(6000,0)];
let west=false;if(mo)for(let k=0;k<CB.nx*CB.nz;k++)if(CB.lab[k]===mo.id&&CB.x0+(k%CB.nx+0.5)*CB.G<-30000){west=true;break;}
// v11.121: the province's shape moved the moat (to v11.120 the floor east of ours lay in 603 km² behind −999 joined to the basin west); what holds is that it is oxic
ok(!mo||!mo.anox&&mo.D<0.5,`the floor east of ours is ${mo?(mo.silled?'in a silled basin — ':'in a hollow — ')+mo.area.toFixed(0)+' km² behind '+mo.sill.toFixed(1)+(west?', the moat joined to the basin west':'')+' — and oxic: its food over its oxygen '+mo.D.toFixed(2)+' (nut '+mo.nut.toFixed(2)+')':'open to the ocean, oxic'}`);
ok(silled.every(b=>!b.anox)&&CB.ch.every(c=>c===null),`no basin in the world is anoxic (the nearest ${Math.max(...silled.map(b=>b.D)).toFixed(2)}): no chemocline anywhere`);
const spots=[[0,0,'the origin (m168)'],[6000,0,'the floor east'],[-15400,9200,'the giant\'s old place'],[-400,-11100,'the drowned atoll north'],[20000,20000,'a far corner'],[-27900,-5100,'the basin west']];
ok(spots.every(([x,z])=>G.chemoAt(x,z)===null),'no chemocline over '+spots.map(p=>p[2]).join(', '));
ok(!G.underChemo(6000,-1000,0),'the floor east of ours at -1000 is not under a chemocline');
// the profile: 1 in the light, the core's minimum, back to half at the floor; the core lower where the food rains
const ox=y=>G.oxyAt(3000,y,0),o50=ox(-50),o300=ox(-300),o650=ox(-650),o1100=ox(-1100);
ok(o50===1&&o300<1&&o650<o300&&o1100>o650,`the profile over the fed water 3 km east of ours (6 km out, the open basin's, the core is the mild 0.5 and the floor's): ${o50.toFixed(2)} at -50, ${o300.toFixed(2)} at -300, ${o650.toFixed(2)} at -650 (the core), ${o1100.toFixed(2)} at -1100`);
ok(o650>=G.OXY.min[0]-1e-9&&o650<=G.OXY.min[1]+1e-9&&Math.abs(o1100-G.OXY.deep)<1e-9,'the core within the table\'s minimum, the floor at its deep value — survivable everywhere (the person, 10 Nov 2026)');
const near=G.oxyAt(3000,-650,0),far=G.oxyAt(15000,-650,-15000);
ok(near<far,`the core lower under the island's fed water (${near.toFixed(2)} 3 km out) than in the open basin (${far.toFixed(2)})`);
// the reefs' carbonate cap (v11.107, DEEP §3; world.js CARB): an atoll's or a bank's slope below its terraces is spurs and chutes down to
// CARB.base — the crests hard and proud of the smoothed slope, the chutes mud and hollow; ours, the giant and the seamounts have none
{const reefs=G.ISLANDS.filter(R=>R.carb),f9c=new Float32Array(9);let n=0,crest=0,chute=0;
  for(const R of reefs)for(let a=0;a<64;a++){const t=a/64*Math.PI*2;for(let d=R.rimR+1400;d<R.rimR+9000;d+=37){const x=R.x+Math.cos(t)*d,z=R.z+Math.sin(t)*d,s=G.sample(x,z,f9c);
    if(s.h>-500)continue;if(s.h<-800)break;if(G.RG_SAD()&&G.rgSad(x,z)>s.h-200)continue;n++; /* v11.143: the reef's own slope, not the saddles' base over it */if(f9c[G.FI.sub]>=0.55&&f9c[G.FI.rel]>=0.6)crest++;if(f9c[G.FI.sub]<=0.3&&f9c[G.FI.rel]<0.5)chute++;}}
  ok(reefs.length>=5&&reefs.every( // v11.134: 9 since the composites (30+ to v11.133)
R=>R.state==='atoll'||R.state==='bank'||R.state==='drowned')&&!G.ISLANDS.some(R=>R.carb&&R.bare!==undefined),`${reefs.length} reef records carry the cap (atolls, banks, drowned banks); the high islands and the seamounts none`);
  ok(n>2000&&crest>0.15*n&&chute>0.2*n,`their slopes at 500–800 m (${n} samples): ${(100*crest/n).toFixed(0)}% hard convex spur, ${(100*chute/n).toFixed(0)}% soft chute`);
}  // (ours' own deep flanks 5 km out were checked mud here to v11.279: they went with ours)
// the floor's supply (v11.97, DEEP §2): the islands' aprons by their land, the open floor beyond them
{const hi=G.ISLANDS.filter(R=>R.land&&R.fade).sort((p,q)=>q.land.r-p.land.r),big=hi[0],bare=G.ISLANDS.find(R=>!R.land&&R.fade),fb=bare?bare.fade[1]:0,fg=big?big.fade[1]:0; // v11.280: ours and the giant's own checks to v11.279, generic now
  ok(bare&&G.apronR(bare,fb)===1&&G.apronR(bare,fb+2500)<0.4,`a record with no land (${bare&&bare.id}): its apron ${bare?G.apronR(bare,fb).toFixed(2):'-'} at its foot, ${bare?G.apronR(bare,fb+2500).toFixed(2):'-'} 2.5 km past it (no land sheds little)`);
  ok(big&&G.apronR(big,fg+3000)>0.7,`the most land (${big&&big.id}, ${big?(big.land.r/1000).toFixed(1):'-'} km): its apron ${big?G.apronR(big,fg+3000).toFixed(2):'-'} 3 km past its foot`);
  ok(big&&G.apronR(big,fg+11000)>0&&G.apronR(big,fg+11200)===0,'and its run-out stops 11.1 km past its foot: more land, a thicker apron, not a longer one');}
{let deep=0,ap=0,none=0;for(let x=-G.HALF+250;x<G.HALF;x+=500)for(let z=-G.HALF+250;z<G.HALF;z+=500){if(G.sample(x,z).h>-700)continue;deep++;const a=G.apronAt(x,z);if(a>0.5)ap++;else if(a===0)none++;}
  ok(ap>deep/10&&none>0,`the square's floor under -700 (v11.280: a tenth or more, m168 one composite where ours, the giant and the awesome shield stood three; a quarter or more to v11.279, half to v11.133, its many cones): ${(100*ap/deep).toFixed(0)}% apron (the archipelago's debris), ${(100*none/deep).toFixed(0)}% open floor beyond every apron`);}
// the records (v11.102, GLOBE §8 step 5): every member whose ground reaches the world, the buried struck, ours and the giant unchanged inside their cores
const RB=G.RG_BUILT;ok(RB.recs.length>=10&&RB.recs.every(r=>Number.isFinite(r.reach)&&r.hi&&r.hi.length>0&&r.an),`${RB.recs.length} of the model's members are records (${RB.recs.map(r=>r.id+' '+r.state).join(', ')}), each with its bound and its angular tables`);
{const inB=(r,w)=>typeof w==='number'?Math.max(Math.abs(r.x),Math.abs(r.z))-r.reach<w:r.x+r.reach>w[0]&&r.x-r.reach<w[1]&&r.z+r.reach>w[2]&&r.z-r.reach<w[3],o=RB.recs.slice(0,RB.n0),w=RB.recs.slice(RB.n0,RB.n1),v=RB.recs.slice(RB.n1); // v11.106: the old square's first, as v11.102 built them, then the ±70.5 km world's; v11.115 then the province's
  const W7=G.WORLD70,b7=[W7.i0*G.CELL-G.HALF-2000,W7.i1*G.CELL-G.HALF+2000,W7.j0*G.CELL-G.HALF-2000,W7.j1*G.CELL-G.HALF+2000];
  ok(RB.n0>=1&&RB.n1>RB.n0&&o.every(r=>inB(r,G.HALF+2000))&&w.every(r=>inB(r,b7)&&!inB(r,G.HALF+2000)),`the first ${RB.n0} reach the old square (v11.102's, in its order; two with m122 to v11.243, which was struck v11.244–285), the ${w.length} after them v11.106's ±70.5 km alone: ${w.map(r=>r.id+' '+r.state).join(', ')}`);
  ok(v.length>=5&&v.every(r=>inB(r,[G.WX0-2000,G.WX1+2000,G.WZ0-2000,G.WZ1+2000])&&!inB(r,b7)),`the ${v.length} after them the province alone (x ${(G.WX0/1000).toFixed(1)}…${(G.WX1/1000).toFixed(1)}, z ${(G.WZ0/1000).toFixed(1)}…${(G.WZ1/1000).toFixed(1)} km): ${v.map(r=>r.id+' '+r.state).join(', ')}`);
}
ok(RB.struck.every(q=>RB.recs.some(r=>r.id===q.by)||q.by==='platform'),`${RB.struck.length} struck as inside another's ground: `+RB.struck.map(q=>q.id+' in '+q.by).join(', '));
{let bad=0,n=0;for(const R of RB.recs){const rq=Math.max(R.reach,R.rdgR||0)*R.sc;for(let r=0;r<rq;r+=97)for(let k=0;k<12;k++){const a=k/12*Math.PI*2+r*0.01,x=R.x+Math.cos(a)*r,z=R.z+Math.sin(a)*r,I={};
    // v11.138: as sample() reads it — the record's own radius (recLoc), its table within its reach and its ridges' bound at the point (rdgBound);
    // past its reach it counts by its ridges alone (its own flank there was never sample()'s, v11.102), so there what a ridge raises is under their
    // bound (to v11.137 the table by the world distance over sc)
    const rl=G.recLoc(R,x-R.x,z-R.z),out=rl>R.reach;if(out&&!(R.rdg&&rl<=R.rdgR))continue;G.islandH(R,x,z,I);const rb=R.rdg?G.rdgBound(R):-1e9;
    if(out){const J={};G.islandH(Object.assign({},R,{rdg:undefined}),x,z,J);if(I.h<=J.h+0.5)continue;n++;if(I.h>rb)bad++;continue;}
    n++;const bi=Math.max(R.hi[Math.min(R.hi.length-1,Math.floor(rl/R.hiS))],rb);if(I.h>bi||I.hs>bi)bad++;}}
  ok(bad===0,`every record's ground stays under the bound sample() skips by (its table, its ridges'): ${bad} over, of ${n}`);}
// v11.143 (analysis_archipelago §11.5; the person: "Go right ahead onto the channels between the banks at middle depth"): the saddles. Earth's plume
// archipelagos' neighbouring shallows are joined by passes at −110 to −230 m 5–10 km apart, −160 to −500 at 10–20, −260 to −900 at 20–40 (medians,
// test/earth.js's grids); ours fell to the floor between (−800 to −1,550)
{const S=G.RG_SAD(),K=G.RG_SAD_K;let mx=-1e9;for(const v of S.B)if(v>mx)mx=v;const by=[[5000,10000,-450,-100],[10000,20000,-650,-150],[20000,40000,-950,-250]],rows=[];let ok1=true,low=0;
  for(const p of S.pairs){const h=G.sample(p.x,p.z).h;if(h<p.pass-300)low++;}
  for(const [g0,g1,lo,hi] of by){const ps=S.pairs.filter(p=>p.gap>=g0&&p.gap<g1).map(p=>G.sample(p.x,p.z).h).sort((a,b)=>a-b);if(!ps.length)continue;const m=ps[ps.length>>1];rows.push(`${g0/1000}–${g1/1000} km ${m.toFixed(0)} (${ps.length})`);if(ps.length>=3&&(m<lo||m>hi))ok1=false;} // v11.280: a median of one pair is no median (m168 and a vent on its flank, 5–10 km, at −64)
  ok(S.pairs.length>=8&&mx<=-K.sh-K.b0&&low===0&&ok1&&rows.length>=2,`the saddles (v11.143): ${S.pairs.length} pairs of neighbours joined, built in ${S.ms} ms; the passes where they come nearest, by gap: ${rows.join(', ')} (Earth's medians in range where a band has three pairs or more); none more than 300 m under its pass (${low}); the base never above ${-K.sh-K.b0} m (its highest ${mx.toFixed(0)})`);}
// v11.144 (analysis_archipelago §11.6; the person: "Then the floor texture"): the floor's grain. Earth's deep floor carries 20–113 m (std) of relief
// at 2–8 km and 0–44 seamounts 200 m proud per 10,000 km²; ours had 24 m and none. The abyssal hills' spread, the seamounts (none in the light),
// the old fracture zones on the model's own lines, and the grain never under the floor's margin sample() skips records by (fl − hill − 2.5 knees)
{const Gr=G.RG_GR(),o={};let n=0,s1=0,s2=0,mn=1e9;for(let q=0;q<20000;q++){const x=G.WX0+(G.WX1-G.WX0)*((q*0.618034)%1),z=G.WZ0+(G.WZ1-G.WZ0)*((q*0.414214)%1),g=G.rgGrain(x,z,o);n++;s1+=o.hill;s2+=o.hill*o.hill;if(g<mn)mn=g;}
  const sd=Math.sqrt(s2/n-(s1/n)*(s1/n)),top=Math.max(...Gr.sm.map(q=>q.H+G.rgFloor(q.x,q.z)));
  ok(sd>30&&sd<120&&Gr.sm.length>=150&&top<=-250+1e-6&&Gr.lines.size>=5&&mn>-(G.BASIN.hill+2.5*G.BASIN.knee),`the floor's grain (v11.144): the abyssal hills ${sd.toFixed(0)} m (std); ${Gr.sm.length} seamounts, the highest top ${top.toFixed(0)} m (none in the light); ${Gr.lines.size} old fracture zones; the grain never under ${mn.toFixed(0)} m (the floor's margin −${G.BASIN.hill+2.5*G.BASIN.knee})`);}
// v11.145 (analysis_archipelago §11.7; the third blind sheet, 3 of 3 found by "the uniformity"): the shallows spread over depth as Earth's banks'.
// Saya de Malha's water 0–150 m deep: 4, 24, 11, 16, 15, 15, 12, 3% by 20 m band; the platform's was 59% in one (60–80 m, the drowned flat)
{const P=G.RG_PL(),b=new Array(8).fill(0);let n=0;for(let x=Math.max(P.bb[0],G.WX0);x<Math.min(P.bb[1],G.WX1);x+=1000)for(let z=Math.max(P.bb[2],G.WZ0);z<Math.min(P.bb[3],G.WZ1);z+=1000){const h=G.sample(x,z).h;if(h<0&&h>-150){n++;b[Math.min(7,Math.floor(-h/20))]++;}}
  const sh=b.map(c=>c/n),mx=Math.max(...sh);
  ok(n>8000&&mx<0.35&&sh[5]+sh[6]>0.08,`the platform's shallows by depth (v11.145): ${sh.map(v=>(100*v).toFixed(0)+'%').join(' ')} of ${n} km² by 20 m band — none over 35% (Saya de Malha's most 24%; 59% to v11.144), ${(100*(sh[5]+sh[6])).toFixed(0)}% at 100–140 m`);}
// v11.146 (analysis_archipelago §11.8; the fourth blind sheet, Chagos's bank against ours): a living bank's top is a flat with basins in it —
// Chagos's 5, 28, 42, 8, 5, 4, 3, 3, 2, 1% by 10 m band from the sea to 100 m; ours spread evenly from 10 to 70 m to v11.145
{const P=G.RG_PL(),b=new Array(10).fill(0);let n=0;for(let x=Math.max(P.bb[0],G.WX0);x<Math.min(P.bb[1],G.WX1);x+=700)for(let z=Math.max(P.bb[2],G.WZ0);z<Math.min(P.bb[3],G.WZ1);z+=700){if(G.rgPlatSd(x,z)<2000)continue;const h=G.sample(x,z).h;if(h<0&&h>-100){n++;b[Math.min(9,Math.floor(-h/10))]++;}}
  const sh=b.map(c=>c/n),mx=Math.max(...sh),deep=sh[6]+sh[7]+sh[8]+sh[9];
  ok(n>3000&&mx>=0.4&&deep>=0.03,`the living banks' tops (v11.146): ${sh.map(v=>(100*v).toFixed(0)+'%').join(' ')} by 10 m band — a flat (the most ${(100*mx).toFixed(0)}% in one; Chagos 42%) and basins under 60 m (${(100*deep).toFixed(0)}%; Chagos 9%)`);}
// v11.114: where records meet, the fill (smax's knee) stops at FILL_TOP: above it the ground is the highest record's own, so no land stands where
// no record has land — to v11.113 coalesced banks' lagoons (−20) met at up to +90, hundreds of km² of plateau the model has not got
// v11.445: asked of the ground with no reef on it (RF.on and OS.on off for the while: v11.447), and no new lava (NL.on, v11.492: a delta is built on the records' ground out into the sea; test/basalt.js's to test; and no column coast, CC.on, v11.501, a flow that stands higher than the valley it filled: test/columns.js's): a reef builds on the records' ground, up to its blocks' feet, and is coral.js's and block.js's to test
{const reef=G.RF.on;G.RF.on=false;G.OS.on=false;G.NL.on=false;G.CC.on=false;let n=0,over=0,land=0,worst=-1e9,at='';const I={};for(let x=G.WX0+200;x<G.WX1;x+=400)for(let z=G.WZ0+200;z<G.WZ1;z+=400){const h=G.sample(x,z).h;if(h<=G.FILL_TOP)continue;n++;if(h>0)land++;
    let own=G.rgPlat(x,z,{});for(const i of G.recsAt(x,z)){const R=G.ISLANDS[i];if(Math.hypot(x-R.x,z-R.z)>R.reach*R.sc)continue;G.islandH(R,x,z,I);if(I.h>own)own=I.h;}
    if(h>own+0.01){over++;if(h-own>worst){worst=h-own;at=`(${(x/1000).toFixed(1)}, ${(z/1000).toFixed(1)}) km`;}}}
  ok(n>1000&&over===0,`above ${G.FILL_TOP} m the ground is the highest record's own or the platform's (v11.122): ${over} of ${n} places at 400 m over the world higher${over?' (the worst '+worst.toFixed(1)+' m at '+at+')':''}; ${(land*0.16).toFixed(0)} km² of land, every bit some record's or the platform's rim`);G.RF.on=reef;G.OS.on=true;G.NL.on=true;G.CC.on=true;}
// v11.117 (analysis_flora_diversity §5.4; the person, 12 Nov 2026): the islands shelter each other — what stands at the surface upwind casts a
// wave shadow, what stands up into the current a wake (world.js SHELTER, shelterBuild); the pins take none (their fields were set by hand); the
// land is untouched (its rain and its sea cliffs read the record's own aspect, the shelter only the water's fields)
{const I=id=>G.ISLANDS.find(R=>R.id===id),sh=(id,k,a)=>{const R=I(id);return R&&R.sh?G.shT(R.sh,k,a):0;},WA=Math.atan2(-Math.sin(3.49),-Math.cos(3.49)),CA=5.44;
  // v11.134: re-chosen among the composites (to v11.133 m133's windward face 0.4+, m146's fed face 0.3+, m131's open; v11.121 before that m138, m141, m148)
  const c165=sh('m165',1,CA),w91=sh('m91',0,WA),o117=sh('m117',1,CA),n=G.ISLANDS.filter(R=>R.sh&&[...R.sh].some(v=>v>0.3)).length;
  ok(c165>0.2&&w91>0.2&&o117<0.1,`the young shield 55 km west's fed face in a wake (m165, ${c165.toFixed(2)}; m154's 0.3+ to v11.279, gone into m168), the bank m91's windward face in a wave shadow (${w91.toFixed(2)}), the atoll m117's fed face open (${o117.toFixed(2)}; v11.135: m88 to v11.134, 0.11 with the lobes); ${n} of ${G.ISLANDS.length} records sheltered over 0.3 somewhere`);
  const pts=[];for(let k=0;k<4000;k++){const R=G.ISLANDS[k%G.ISLANDS.length],a=k*2.399,r=(R.land?R.land.r*1.2:R.rimR!==undefined?R.rimR+800:1500)*R.sc*((k%7)/7+0.2);pts.push([R.x+Math.cos(a)*r,R.z+Math.sin(a)*r]);}
  const reef=G.RF.on;G.RF.on=false; // the bare ground: a reef grows by the waves and the water, so by the shelter too (v11.447, when it went to every shore)
  const h1=pts.map(p=>G.sample(p[0],p[1]).h),keep=G.ISLANDS.map(R=>R.sh);for(const R of G.ISLANDS)R.sh=null;const h0=pts.map(p=>G.sample(p[0],p[1]).h);G.ISLANDS.forEach((R,i)=>{R.sh=keep[i];});G.RF.on=reef;
  ok(h1.every((h,i)=>h===h0[i]),'the ground with the shelter and without it the same to the bit at 4,000 places over every record (the water\'s fields alone take it)');}
// v11.121 (analysis_archipelago §1.2, §2.5, §6; the person, 12 Nov 2026): the edifice that holds its volume (7° above the sea it was born
// under, 12° below: rgShape2), the awesome shield held at its 2,533 m (K.tune), and a high island's living reef ring built as a barrier reef
{const reefs=M.filter(m=>m.reef&&m.ring>800),out=reefs.filter(m=>m.ring>m.R+1);
  ok(Object.keys(K.tune||{}).length===0&&!M.some(m=>m.tuned),'no member held by hand (v11.280: the awesome shield, m153, held at 2,533 m to v11.279, went into m168 with its vents)');
  const dry=out.filter(m=>m.b0<=0||R.rlT(m.rl,0)-R.rlT(m.rl,m.age)>1); // born where the plateau's head stood above the sea (24–30 Ma): its shore is the plateau's, the platform's (analysis_archipelago §2.3, the next step); v11.126: or lifted after its birth by a centre growing under it
  ok(out.length===dry.length,`every reef ring of a member born under the sea within its own volcano's foot: ${out.length-dry.length} of ${reefs.length-dry.length} outside (56 of 95 to v11.120: the land a 7° cone drawn over a 12° one); ${dry.length} born on the dry plateau or lifted by a centre after its birth (v11.126), whose shore was the plateau's`);
  const B=G.ISLANDS.filter(R=>R.barrier),I={};let low=0,lag=0,n=0,fea=0;
  // v11.129: half-way out in the record's own frame (an oval's); v11.151 to the ring where it stands on that side (rgRingAt: the lee's step back), the
  // floor as deep as its basins and the masters' channels under it (RG_VLY md, ic)
  for(const R of B)for(let k=0;k<48;k++){const a=k/48*Math.PI*2,P0=G.rgAt(R,R.barrier.r,a,{}),rb=G.rgRingAt(R,Math.atan2(P0.z-R.z,P0.x-R.x)),rr=(R.land.r+rb)/2,P=G.rgAt(R,rr,a,{}),x=P.x,z=P.z,dl=R.vly?R.vly.md+R.vly.ic:0;G.islandH(R,x,z,I);const ch=R.vly?G._vy().m:0;n++;if(I.h>R.barrier.lag-dl-6&&I.h<R.barrier.top-10)lag++;if(I.h>R.barrier.lag-dl-170&&I.h<R.barrier.top+1)fea++;
    const Q=Object.assign({},R,{barrier:undefined}),J={};G.islandH(Q,x,z,J);if(I.h<J.h-1e-9&&!(ch>0))low++;} /* v11.151: but where a master valley's channel crosses the lagoon (its floor cut under the lagoon's, deeper than the island's own channel without a barrier) */
  ok(B.length>=1&&lag>0.75*n&&low===0,`${B.length} high islands with a barrier reef (m122 back since v11.286; three with it to v11.243, one while it was struck; ${B.map(R=>R.id+' '+R.barrier.r+' m at '+R.barrier.top).join(', ')}): the lagoon at its floor half-way out at ${lag} of ${n} places (v11.123: a patch reef or a blue hole at the rest — ${fea} of ${n} within them), the cap never lowers the island's ground (${low})`);}
// v11.151 (analysis_archipelago §10.8; the person, 15 Nov 2026: "go ahead with the coast by its valleys"): the sixth blind sheet's tells — the halo, an
// even band echoing every high island's coast, and the land's spokes. The valleys: none at the summit (their heads part-way down), each high island's
// coast in and out by its drowned valleys (the coast's radius along 192 rays of its own frame, from its summit out to its first water), a barrier's
// ring nearer the coast in its lee by kl; the lobes' spline never past its table (sc still the farthest lobe)
{const V=G.ISLANDS.filter(R=>R.vly),I={},rows=[];let top=0,inK=0,spl=0,sn=0,lee=0,ln=0;
  for(const R of V){const Q=R.vly;if(G.vlyCut(Q,R.land.r,0.9,1000,0,0.1*R.land.r,1,0)>0)top++; // a point 90% of the way up: no valley there
    if(Q.mat<0.5)continue;const rc=[];for(let k=0;k<192;k++){const a=k/192*Math.PI*2;let r=0.3*R.land.r;for(;r<1.6*R.land.r;r+=25){const P=G.rgAt(R,r,a,{});G.islandH(R,P.x,P.z,I);if(I.h<0)break;}rc.push(r/R.land.r);}
    rc.sort((x,y)=>x-y);const med=rc[96],bay=rc.filter(v=>v<0.9*med).length/192;if(bay>=0.05)inK++;rows.push(R.id+' '+(100*bay).toFixed(0)+'% in bays, the coast '+rc[19].toFixed(2)+'–'+rc[172].toFixed(2)+' of its radius');
    if(R.barrier){ln++;const w=G.WIND_A,up=G.rgRingAt(R,w+Math.PI),dn=G.rgRingAt(R,w);if(Math.abs(up-R.barrier.r)<1&&Math.abs(dn-(R.land.r+(R.barrier.r-R.land.r)*(1-Q.kl)))<1)lee++;}}
  for(const R of G.ISLANDS){if(!R.lobe)continue;let mx=-1e9,mn=1e9;for(let k=0;k<R.lobe.length-1;k++){mx=Math.max(mx,R.lobe[k]);mn=Math.min(mn,R.lobe[k]);}for(let k=0;k<4096;k++){const v=G.lbAt(R.lobe,k/4096*Math.PI*2);sn++;if(v<=mx+1e-12&&v>=mn-1e-12)spl++;}}
  ok(V.length>=3&&top===0&&inK===rows.length&&rows.length>=1&&lee===ln&&spl===sn,`the valleys on ${V.length} high islands (none at a summit: ${top}); ${rows.join('; ')} (m122 struck v11.244–285); ${lee} of ${ln} barriers' rings stepped back in their lee by ${G.RG_VLY.kl}; the lobes' spline inside its table at ${spl} of ${sn} angles`);}
// v11.498: a drowned valley runs on past the coast (world.js vlyCut, RG_VLY.cx): all round each old high island the ground is the same on both sides of the land's
// outline (0.05 m of the record's either way; to v11.480 a wall of up to 12 m stood across every small valley's bay), and off the deepest of its bays the bed goes on
// under the shelf between the bays, and has let the shelf be by cx. A volcano still building is not asked: its coast is the surf's and the slides'
{const I={},rows=[],bad=[];for(const R of G.ISLANDS){const Q=R.vly;if(!Q||Q.hold>0||Q.mat<0.5)continue;let n=0,mx=0;const L=R.land,A=[];
    for(let k=0;k<4096;k++){const a=k/4096*Math.PI*2,h=r=>{const P=G.rgAt(R,r,a,{});return G.islandH(R,P.x,P.z,I);};let lo=0.5*L.r,hi=1.6*L.r;for(let i=0;i<30;i++){const m=(lo+hi)/2;h(m);if(I.rw<L.r)lo=m;else hi=m;}const h0=h(lo-0.05),h1=h(hi+0.05);n++;mx=Math.max(mx,Math.abs(h1-h0));A.push([h0,hi,h]);}
    const S=Q.S,M=Q.M,s0=Float64Array.from(S),m0=Float64Array.from(M),cut=(k,x)=>{const g=on=>{for(let i=0;i<Q.n1;i++)S[i*7+6]=on?s0[i*7+6]:0;return A[k][2](A[k][1]+x);};return g(false)-g(true);}; // how much the small valleys lower the ground x m out from the coast
    for(let i=0;i<Q.n0;i++)M[i*7+6]=0;let bays=0,on=0,past=0;for(let k=0;k<4096;k+=8){const c=cut(k,1);if(c<3)continue;bays++;if(cut(k,100)>0.5*c)on++;if(cut(k,Q.cx+20)===0)past++;}S.set(s0);M.set(m0);
    if(mx>0.3||bays<50||on<0.8*bays||past<bays)bad.push(R.id);rows.push(`${R.id} ${mx.toFixed(2)} m at the most over ${n} bearings, and of ${bays} in a small valley's bay ${on} are still over half as deep 100 m out, ${past} back to the shelf by ${Q.cx} m`);}
  ok(rows.length>=1&&bad.length===0,`no wall across a drowned valley's mouth: ${rows.join('; ')}`);}
// v11.152 (analysis_archipelago §10.9; the person, 15 Nov 2026: "go ahead with your thoughts on the saddles and the scarping"): the saddles' base stepped
// into flats and scarps (region.js rgStep) — never above its top (−160), never more than sample()'s skip allows over the smooth base (up·H and the cones'
// h1), and its slopes on a 400 m lattice over the base flats and scarps, not v11.151's ramp
{const K=G.RG_STEP,top=-G.RG_SAD_K.sh-G.RG_SAD_K.b0,lim=K.up*K.H+K.cone.h1;let n=0,hi=0,over=0,fl=0,sc=0,ra=0,m=0;const S=G.RG_SAD(),r=(()=>{let a=7;return ()=>{a=(a*16807)%2147483647;return a/2147483647;};})();
  for(let k=0;k<200000;k++){const x=S.x0+(2+r()*(S.nx-5))*S.G,z=S.z0+(2+r()*(S.nz-5))*S.G,b=G.rgSad(x,z);if(!(b>-1100))continue;n++;const v=G.rgStep(b,x,z);if(v>top)hi++;if(v>b+lim)over++;
    if(b<-200&&b>-1000){m++;const e=400,dx=(G.rgStep(G.rgSad(x+e,z),x+e,z)-G.rgStep(G.rgSad(x-e,z),x-e,z))/(2*e),dz=(G.rgStep(G.rgSad(x,z+e),x,z+e)-G.rgStep(G.rgSad(x,z-e),x,z-e))/(2*e),sl=Math.hypot(dx,dz);if(sl<0.03)fl++;else if(sl>0.2)sc++;else ra++;}}
  ok(n>10000&&hi===0&&over===0&&fl>0.3*m&&sc>0.08*m,`the saddles' base stepped at ${n} places: above its top at ${hi}, past the skip's margin at ${over}; its slopes (−200 to −1,000 m, 400 m apart) flat under 3% at ${(100*fl/m).toFixed(0)}%, scarps over 20% at ${(100*sc/m).toFixed(0)}%, the ramp between at ${(100*ra/m).toFixed(0)}%`);}
// v11.121: sample() a function of its point alone — to v11.120 a record past the loop's break kept the previous sample's mark and its influence
// was dropped or kept by whatever had been sampled before (found by test/maps.js on m147's new atoll: flow 0.334 against 0.332 at one texel)
{let diff=0,n=0;const key=p=>{const q=G.sample(p[0],p[1]);return [q.h,...q.f].join(',');};
  for(let k=0;k<400;k++){const R=G.ISLANDS[k%G.ISLANDS.length],a=k*2.399,r=(R.reach||3000)*0.7*((k%5)/5+0.1),p=[R.x+Math.cos(a)*r,R.z+Math.sin(a)*r];
    G.sample(R.x,R.z);const k1=key(p);G.sample(p[0]+150000,p[1]);const k2=key(p);G.sample(p[0]+40,p[1]-30);const k3=key(p);n++;if(k1!==k2||k2!==k3)diff++;}
  ok(diff===0,`sample() the same at a place whatever was sampled before it: ${diff} of ${n} places over the records differ`);}
// v11.122 (analysis_archipelago §2.3, §6 step 2; the person, 12 Nov 2026): the plateau's platform — the members' reef rule run on the plateau's
// own surface (region.js rgPlatform): where its reef lives today, a rim at its top, the lagoon behind, a wall outside; the members on it buried
{const P=G.RG_PL(),RB=G.RG_BUILT,bur=RB.struck.filter(q=>q.by==='platform'),t1=Date.now();G.rgPlatform(R);const ms2=Date.now()-t1;
  const lab=new Int32Array(P.sd.length).fill(-1),banks=[];for(let k=0;k<P.sd.length;k++){if(P.sd[k]<=0||lab[k]>=0)continue;let n=0;const st=[k];lab[k]=banks.length;while(st.length){const q=st.pop();n++;const i=q%P.nx,j=(q-i)/P.nx;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=P.nx||jj>=P.nz)continue;const w=jj*P.nx+ii;if(P.sd[w]>0&&lab[w]<0){lab[w]=banks.length;st.push(w);}}}banks.push(n*P.G*P.G/1e6);} // v11.126: the living banks, apart
  const big=banks.filter(a=>a>300).sort((a,b)=>b-a);
  ok(P&&P.area>5000&&P.area<25000&&big.length>=3&&P.drowned>5000&&P.bb[0]>100000,`the platform a chain (v11.126): ${big.length} banks over 300 km² (${big.map(a=>a.toFixed(0)).join(', ')}), ${P?P.area.toFixed(0):'-'} km² living and ${P?P.drowned.toFixed(0):'-'} drowned (Saya de Malha's 40,808, mostly drowned; one platform of 29,259 to v11.125), its box from x ${P?(P.bb[0]/1000).toFixed(0):'-'} km — none of it within ±70.5 km of ours; built in ${ms2} ms`);
  let lag=0,ln=0,lf=0,bas=0,rim=0,rn=0,wall=0,wn=0,slope=0,sn=0;const o={};for(let k=0;k<P.sd.length;k++){const i=k%P.nx,j=Math.floor(k/P.nx),x=P.x0+i*P.G,z=P.z0+j*P.G;if(P.sd[k]>9000&&x>G.WX0&&x<G.WX1&&z>G.WZ0&&z<G.WZ1){ln++;const h=G.rgPlat(x,z,o);if(h<=-10&&h>-36)lag++;if(h<=-40&&h>-100)bas++;if(h<0&&h>-245)lf++;}} /* v11.146: the flat and its basins (to v11.145 −25 to −80) */
  const edge=[];for(let k=0;k<P.sd.length;k++){const x=P.x0+(k%P.nx)*P.G,z=P.z0+Math.floor(k/P.nx)*P.G;if(Math.abs(P.sd[k])<P.G&&x>G.WX0&&x<G.WX1&&z>G.WZ0&&z<G.WZ1)edge.push([x,z]);} // the margin's nodes; about each, places on the warped rim
  for(let q=0;q<40000&&rn<400;q++){const e=edge[q%edge.length],x=e[0]+3000*(((q*0.618034)%1)-0.5)*2,z=e[1]+3000*(((q*0.414214)%1)-0.5)*2;G.rgPlat(x,z,o);if(Math.abs(o.sd)<120&&o.rimA>0.62){rn++;const h=G.rgPlat(x,z,o);if(h>-20)rim++;
      const ox=x+o.nx*1500,oz=z+o.nz*1500;wn++;const dro=G.rgPlatSd(ox,oz,true)>0&&G.rgPlatSd(ox,oz)<0;if(G.sample(ox,oz).h<h-(dro?30:150))wall++;
      const fx=x+o.nx*6000,fz=z+o.nz*6000;if(G.rgPlatSd(fx,fz,true)<=0){sn++;const hf=G.sample(fx,fz).h;if(hf<-400&&hf>-1100)slope++;}}} // v11.142: and 6 km out, off the carbonate, on the slope
  ok(ln>100&&lag>0.5*ln&&bas>0.05*ln&&bas<0.4*ln&&lf===ln&&rn>5&&rim>0.75*rn&&wall>0.8*wn&&sn>50&&slope>0.75*sn,`its lagoon 9 km in a flat at −10 to −36 m at ${lag} of ${ln} nodes and its basins under −40 at ${bas} (v11.146: Chagos's bank tops 70% at 10–30 m, a tail of basins to 100; to v11.145 between −25 and −80; patch reefs and blue holes the rest — ${lf} of ${ln} between −245 and the sea); its rim within 20 m of the sea at ${rim} of ${rn} places on its crest between the passes; the ground 1.5 km outside 150 m lower, or 30 m onto the drowned carbonate (v11.126), at ${wall} of ${wn} (the wall), and 6 km out, off the carbonate, between −400 and −1,100 at ${slope} of ${sn} (v11.142: the slope, Earth's banks' −600 to −800 there; to v11.141 the wall fell to the floor in 2 km)`);
  const landB=bur.filter(q=>{const m=M.find(mm=>mm.id===q.id);return m&&m.zv>0;});
  ok(bur.length>=1&&landB.length===0,`${bur.length} members buried in it (v11.134: 2, the composites; 30+ to v11.133) (their reefs its own now), none with land`);}
// v11.123 (analysis_archipelago §1.4, §3.1, §3.4–3.6; the person, 12 Nov 2026: "go ahead with step 3"): one margin per reef, the lagoon by its size,
// its patch reefs and blue holes, the reef's walls and its one bench
{const L=G.ISLANDS.filter(R=>R.rimR!==undefined||R.barrier),ring=R=>R.rimR!==undefined?R.rimR:R.barrier.r,top=R=>R.rimR!==undefined?R.rimH:R.barrier.top;
  // v11.126: the living rims (a drowned member's, on the drowned carbonate, lies under its flat)
  let arcs=0,sunk=0;const I={};for(const R of L){if(!R.rimM||top(R)<-20)continue;for(let k=0;k<96;k++){const a=k/96*Math.PI*2,x=R.x+Math.cos(a)*ring(R),z=R.z+Math.sin(a)*ring(R);G.islandH(R,x,z,I);
    if(G.rgAng(R.rimM,a)<0.05){arcs++;if(G.sample(x,z).h<top(R)-8)sunk++;}}}
  const faros=L.filter(A=>L.some(B=>B!==A&&ring(A)<=2500&&Math.hypot(A.x-B.x,A.z-B.z)+ring(A)<ring(B)-1.6*(B.rimR!==undefined?B.rimW:B.barrier.w)));
  ok(sunk>=0.8*arcs,`one margin per reef (v11.134: the composites' living rims stand apart, so ${arcs} places on lost arcs; 50+ to v11.133): ${L.filter(R=>R.rimM).length} of ${L.length} rims lose an arc to another's lagoon or the platform's; at ${sunk} of ${arcs} places on those arcs the ground is under the crest (the lagoon's floor or the other's; a patch reef the rest); ${faros.length} faros kept (${faros.map(R=>R.id).join(', ')})`);
  const dep=[[800,18],[4000,31],[9000,40],[21000,50]].map(([r,d])=>Math.abs(G.rgLagD(r)-d)<1.5);
  ok(dep.every(Boolean)&&G.rgLagD(60000)===60,`the lagoon by its ring (rgLagD): ${[800,4000,9000,21000,60000].map(r=>(r/1000)+' km '+G.rgLagD(r).toFixed(0)+' m').join(', ')} — the widest the deepest (to v11.122 a bank flat at 20)`);
  const P=G.RG_PL();let kn=0,ho=0,nn=0;for(let q=0;q<80000;q++){const x=P.bb[0]+(P.bb[1]-P.bb[0])*((q*0.618034)%1),z=P.bb[2]+(P.bb[3]-P.bb[2])*((q*0.414214)%1),o={};if(x<G.WX0||x>G.WX1||z<G.WZ0||z>G.WZ1)continue;const h=G.rgPlat(x,z,o);if(o.sd>9000){nn++;if(h>o.hs+10)kn++;if(h<o.hs-40)ho++;}}
  ok(nn>1000&&kn>0.03*nn&&kn<0.3*nn&&ho>0,`the platform's lagoon: patch reefs over ${(100*kn/nn).toFixed(0)}% of it, blue holes at ${ho} of ${nn} places`);
  const at=L.filter(R=>R.rimR!==undefined&&R.state==='atoll'&&!R.rimM).slice(0,8);let st=0,bn=0,sl=0;
  for(const R of at){const r=R.rimR;const h1=G.rgRadial(R,r+190),h2=G.rgRadial(R,r+310),h3=G.rgRadial(R,r+350),h4=G.rgRadial(R,r+390);if((h1-h2)/120>0.6)st++;if(Math.abs(h3-(R.rimH-122))<8&&Math.abs(h4-h3)<6)bn++;const fr=R.flank.r,hA=G.rgRadial(R,fr+200),hB=G.rgRadial(R,fr+700);if((hA-hB)/500>0.55)sl++; /* v11.141: the talus past the reef's apron (rgApron), at its flank's start */}
  ok(at.length>=3&&st===at.length&&bn===at.length&&sl===at.length,`the reef's walls: on ${at.length} atolls a wall of 31°+ from −32 to −122, the bench at the reef's top −122 (the last Myr's lowstands), the talus past 29°: ${st}, ${bn}, ${sl}`);}
// v11.126 (analysis_archipelago §8; the person, 13 Nov 2026: "a chain of banks", "drowned saddles"): the old end's relief — a lower head with volcanic
// centres where the head arrived and at the pulses — and its necks, swept by the currents and the tides that cross the ridge, drowned under the big swings
{const P=G.RG_PL(),Rl=K.relief;let z70=0,n70=0;for(let q=0;q<2000;q++){const x=(((q*0.618034)%1)-0.5)*2*70520,zz=(((q*0.414214)%1)-0.5)*2*70520;n70++;if(R.rlAt(x,zz).every(v=>v===0))z70++;}
  ok(R.cen.length>=4&&z70===n70,`the old end's relief: ${R.cen.length} centres (${R.cen.map(c=>c.t.toFixed(1)+' Ma '+Math.round(c.H)+' m').join(', ')}); none of it within ±70.5 km of ours (nothing at ${z70} of ${n70} places)`);
  const d=[];for(let k=0;k<P.sd.length;k++)if(P.sd2&&P.sd2[k]>0&&P.sd[k]<=0)d.push(P.top2[k]);d.sort((a,b)=>a-b);const med=d.length?d[d.length>>1]:0,q=p=>d.length?d[Math.floor(p*(d.length-1))].toFixed(0):'-';
  ok(d.length>100&&med<-55&&med>-150,`the drowned carbonate: ${(P.drowned||0).toFixed(0)} km², its top today ${q(0.1)} … ${med.toFixed(0)} (median) … ${q(0.9)} m — past the light's end, as Saya de Malha's interior (70–150 m); the early necks the deepest`);
  const R1=Object.assign({},R,{K:Object.assign({},K,{relief:Object.assign({},Rl,{swept:1})})}),P1=G.rgPlatform(R1);
  ok(P1&&(P1.drowned||0)<0.05*P.drowned,`the drowning is the necks': unswept (relief.swept 1) ${P1?(P1.drowned||0).toFixed(0):'-'} km² drowns (${(P.drowned||0).toFixed(0)} swept), ${P1?P1.area.toFixed(0):'-'} lives`);
  const swl=M.filter(m=>m.sw&&m.alive&&m.rt>-K.photic);let hi=-1e9;for(let x=125000;x<G.WX1;x+=2000)for(let z=G.WZ0;z<G.WZ1;z+=2000)hi=Math.max(hi,G.sample(x,z).h);
  ok(swl.length===0&&hi<10,`the members on a neck swept and drowned with it (${M.filter(m=>m.sw).length}, none living${swl.length?': '+swl.map(m=>m.id).join(', '):''}); the east's highest ground ${hi.toFixed(1)} m (the rims' islets)`);}
// v11.127 (analysis_archipelago §8.5 step 2; the person, 13 Nov 2026: "follow Earth's pattern for this size"): the banks' margins by their side —
// the windward crest at the sea with the islets, the lee one under it by the bank's shallows upwind, the windward wall the atolls', the lee a gentler
// slope — and each bank's lagoon by its size
{const P=G.RG_PL(),wa=G.WIND_A,o={},S=P.sd,rows={w:[],l:[]};
  for(let j=0;j<P.nz-1;j++)for(let i=0;i<P.nx-1;i++){const k=j*P.nx+i,a=S[k],b=S[k+1];if((a>0)===(b>0))continue;const x=P.x0+(i+a/(a-b))*P.G,z=P.z0+j*P.G;if(x<G.WX0+2000||x>G.WX1-6000||z<G.WZ0+2000||z>G.WZ1-6000)continue;
    G.rgPlat(x,z,o);const nx=o.nx,nz=o.nz,e=-(nx*Math.cos(wa)+nz*Math.sin(wa));if(Math.abs(e)<0.4)continue;let bs=null,prev=null;for(let s=-2500;s<=2500;s+=20){G.rgPlat(x+nx*s,z+nz*s,o);if(prev!==null&&(prev>0)!==(o.sd>0)&&(bs===null||Math.abs(s)<Math.abs(bs)))bs=s;prev=o.sd;}if(bs===null)continue;let best=-1e9;for(let s=bs-60;s<=bs+60;s+=10)best=Math.max(best,G.sample(x+nx*s,z+nz*s).h); // the crest where the warped margin is (the nearest crossing of its sd along the normal)
    const ox=x+nx*(bs+1500),oz=z+nz*(bs+1500),dro=G.rgPlatSd(ox,oz,true)>0,fe=P.fe[Math.floor((z-P.z0)/P.G)*P.nx+Math.floor((x-P.x0)/P.G)];(e>0?rows.w:rows.l).push({c:best,drop:dro?null:best-G.sample(ox,oz).h,fe});}
  const med=A=>{const v=A.filter(q=>q!==null).sort((p,q)=>p-q);return v.length?v[v.length>>1]:NaN;},W=rows.w,L=rows.l,TOP=4.5,iw=W.filter(r=>r.c>TOP).length,il=L.filter(r=>r.c>TOP).length,/* v11.NNN: an islet is ground over the highest tide, 4.5 m; to v11.499 it was anything over 0.5, which the sea covered */far=L.filter(r=>r.fe>40000),near=L.filter(r=>r.fe<15000);
  ok(W.length>30&&L.length>30&&med(W.map(r=>r.c))>-2&&iw>0.2*W.length&&iw<0.7*W.length&&il<0.05*L.length&&med(far.map(r=>r.c))<med(near.map(r=>r.c))-5,`the crest by its side: windward at ${med(W.map(r=>r.c)).toFixed(1)} m (median of ${W.length}), islets over the highest tide at ${iw}; lee at ${med(L.map(r=>r.c)).toFixed(1)} (${L.length}), islets at ${il} — behind 40+ km of bank ${med(far.map(r=>r.c)).toFixed(1)} (${far.length}), under 15 km ${med(near.map(r=>r.c)).toFixed(1)} (${near.length}): Saya de Malha's west 50–55 m behind 230 km, its windward east 30–35`);
  const dw=med(W.map(r=>r.drop)),dl=med(L.map(r=>r.drop));
  ok(dl<0.75*dw,`the wall by its side: 1.5 km out onto the plateau the windward ground ${dw.toFixed(0)} m under the crest (the atolls' wall and talus), the lee ${dl.toFixed(0)} (its slope of shed sand)`);
  const lb=new Int32Array(S.length).fill(-1),L2=[];for(let k=0;k<S.length;k++){if(!(S[k]>0)||lb[k]>=0)continue;const st=[k];let n=0,d=P.lg[k],one=true;lb[k]=k; // v11.244: each bank its own 4-connected piece, as rgPlatform labels them (to v11.243 grouped by its lagoon's depth, which two banks of one size share)
    while(st.length){const q=st.pop();n++;if(P.lg[q]!==d)one=false;const i=q%P.nx,j=(q-i)/P.nx;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=P.nx||jj>=P.nz)continue;const w=jj*P.nx+ii;if(S[w]>0&&lb[w]<0){lb[w]=k;st.push(w);}}}L2.push([one?d:NaN,n]);}
  const by=L2.map(([d,n])=>({d,A:n*P.G*P.G/1e6})).sort((p,q)=>q.A-p.A),law=by.every(b=>Math.abs(b.d-G.rgLagD(Math.sqrt(b.A*1e6/Math.PI)))<0.5);
  ok(by.length>=3&&law&&by[0].d>by[by.length-1].d,`each bank's lagoon by its size (rgLagD of the disc of its area): ${by.slice(0,5).map(b=>b.A.toFixed(0)+' km² '+b.d.toFixed(0)+' m').join(', ')}${by.length>5?' …':''} (50 for all to v11.126)`);}
// v11.483 (the person, 31 Dec 2026, of a survey of odd shapes: "please start on the step 1 fixes"): no wall that the grid or a join makes. To v11.476 the
// margin's direction was one square's of the 3 km grid, so the ground, the food and the current stepped on its lines; the ground behind a lee crest stood
// 6 m under the sand outside it, a sheer step along the whole lee; a drowned flat's roll and its direction stopped at its edge; and the first fall
// of a reef's outer slope had no width on a ring over 5 km. The platform's own ground (rgPlat) and what it tells the water, two centimetres apart
{const P=G.RG_PL(),a={},b={},fa=new Float32Array(32),fb=new Float32Array(32),FI=G.FI,jump=(x0,z0,x1,z1)=>{const g0=G.rgPlat(x0,z0,a),g1=G.rgPlat(x1,z1,b);if(!(g0>-400)||!(g1>-1e8))return null;return {h:Math.abs(g1-g0),n:Math.hypot(a.nx-b.nx,a.nz-b.nz),k:Math.max(Math.abs(a.rimK-b.rimK),Math.abs(a.rimA-b.rimA),Math.abs(a.carb-b.carb),Math.abs(a.lag-b.lag))};};
  let n=0,mh=0,mn=0,mk=0,mw=0,bad=0;for(const ax of [0,1])for(let k=0;k<(ax?P.nz:P.nx);k++){const l=(ax?P.z0:P.x0)+k*P.G;if(ax?(l<P.bb[2]||l>P.bb[3]):(l<P.bb[0]||l>P.bb[1]))continue;
    for(let u=(ax?P.bb[0]:P.bb[2])+70;u<(ax?P.bb[1]:P.bb[3]);u+=170){const A=ax?[u,l-0.01,u,l+0.01]:[l-0.01,u,l+0.01,u],j=jump(...A);if(!j)continue;n++;mh=Math.max(mh,j.h);mn=Math.max(mn,j.n);mk=Math.max(mk,j.k);if(j.h>0.4||j.n>0.02||j.k>0.02)bad++;
      G.sample(A[0],A[1],fa);G.sample(A[2],A[3],fb);mw=Math.max(mw,Math.abs(fa[FI.nut]-fb[FI.nut]),Math.abs(fa[FI.flow]-fb[FI.flow]));}}
  ok(n>40000&&bad===0&&mw<0.03,`the grid's lines, 3 km apart: at ${n} places on them the platform's ground, its way out, its rim and its cover the same on both sides (most ${mh.toFixed(2)} m, ${mn.toFixed(3)}, ${mk.toFixed(3)}; ${bad} over), the food and the current too (${mw.toFixed(3)}); to v11.476 up to 71 m, 243 km of wall in water under 400 m`);
  // the margin itself, where a net of 1 km crosses it, and along 300 walks of a kilometre by any other join (outside the lagoon: a blue hole's rim is sheer, and right)
  let e=0,me=0;for(let z=P.bb[2]+500;z<P.bb[3];z+=1000){let s0=null;for(let x=P.bb[0];x<P.bb[1];x+=100){if(G.rgPlatSd(x,z)<-4000||!(G.rgPlat(x,z,a)>-1e8)){s0=null;continue;}const s=a.sd;if(s0!==null&&(s0>0)!==(s>0)){let u=x-100,v=x;while(v-u>0.02){const m=(u+v)/2;G.rgPlat(m,z,a);if((a.sd>0)===(s>0))v=m;else u=m;}const j=jump(u,z,v,z);if(j){e++;me=Math.max(me,j.h);}}s0=s;}}
  let w=0,tears=0,mt=0,mr=0,sd=77;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};for(let q=0;q<20000&&w<300;q++){let x=P.bb[0]+rnd()*(P.bb[1]-P.bb[0]),z=P.bb[2]+rnd()*(P.bb[3]-P.bb[2]);const d=G.rgPlatSd(x,z,true);if(Math.abs(d)>1500||!(G.rgPlat(x,z,a)>-400))continue;w++;const t=rnd()*Math.PI*2,ux=Math.cos(t),uz=Math.sin(t);
    for(let s=0;s<1000;s++,x+=ux,z+=uz){const j=jump(x,z,x+ux,z+uz);if(!j||a.lag>0.02||b.lag>0.02||(j.h<1&&j.n<0.05&&j.k<0.05))continue;let u=0,v=1;while(v-u>0.01){const m=(u+v)/2,l=jump(x+ux*u,z+uz*u,x+ux*m,z+uz*m),r=jump(x+ux*m,z+uz*m,x+ux*v,z+uz*v);if(!l||!r)break;if(l.h+l.n+l.k>r.h+r.n+r.k)v=m;else u=m;}const f=jump(x+ux*u,z+uz*u,x+ux*v,z+uz*v);if(f){mt=Math.max(mt,f.h);mr=Math.max(mr,f.n,f.k);if(f.h>0.4||f.n>0.04||f.k>0.04)tears++;}}}
  ok(e>250&&me<0.4&&w===300&&tears===0,`the platform's edge and its other joins: at ${e} crossings of the edge no step (most ${me.toFixed(2)} m; to v11.476 7.5, over 444 km), and none in ${w} walks of a kilometre about the margins, living and drowned (${tears}; the most left at a centimetre ${mt.toFixed(2)} m, ${mr.toFixed(3)} of the direction and the cover)`);
  const Q=G.ISLANDS.filter(r=>r.rimR!==undefined),sm=(a,b,x)=>{const t=b>a?Math.min(1,Math.max(0,(x-a)/(b-a))):x<a?0:1;return t*t*(3-2*t);},fall=(r,x)=>r.prof.reduce((h,q)=>h+q[2]*sm(q[0],q[1],x),0),st=Q.map(r=>{let m=0;for(let s=0;s<190;s+=0.5)m=Math.max(m,(fall(r,r.rimR+s+0.5)-fall(r,r.rimR+s))/0.5);return m*Math.sqrt(r.asq||1);}),wide=Q.filter(r=>r.rimR>=5000),toe=wide.map(r=>(r.prof[1][1]-r.prof[0][0])/Math.sqrt(r.asq||1)); /* across an oval, where its own metres are the shortest */
  ok(wide.length>=5&&st.every(v=>v<Math.tan(36/57.3))&&toe.every(v=>v>=60),`the first fall outside a reef's rim, no steeper than rubble lies: ${Q.map((r,i)=>r.id+' '+(Math.atan(st[i])*57.3).toFixed(0)+'°').join(', ')} (to v11.476 a sheer 6 m on every ring over 5 km: ${wide.map(r=>r.id).join(', ')}); its bank of rubble ${Math.min(...toe).toFixed(0)} m at the least from brink to foot`);}
// v11.128 (analysis_archipelago §3.3; the person, 13 Nov 2026: "the atolls' rims by the wind"): the living atolls' and barriers' rims by their side —
// windward a broad flat at the reef's top with the islets, leeward under the sea and cut by passes (to v11.127 by the angular noise alone, the same all round)
{const wa=G.WIND_A,o={},S={w:{n:0,i:0,c:[]},l:{n:0,i:0,c:[]}};let nr=0;
  for(const R of G.ISLANDS){const ring=R.rimR!==undefined&&R.patch?R.rimR:R.barrier?R.barrier.r:0,tp=R.rimR!==undefined&&R.patch?R.rimH:R.barrier?R.barrier.top:-1e9;if(!ring||tp<-5||R.x<G.WX0||R.x>G.WX1||R.z<G.WZ0||R.z>G.WZ1)continue;nr++;
    for(let k=0;k<48;k++){const a=k/48*Math.PI*2,e=-(Math.cos(a)*Math.cos(wa)+Math.sin(a)*Math.sin(wa));if(Math.abs(e)<0.4)continue;let best=-1e9;
      for(let r=ring*0.8-300;r<=ring*1.2+300;r+=20){const x=R.x+Math.cos(a)*r,z=R.z+Math.sin(a)*r;G.islandH(R,x,z,o);if(o.rimK>0.5)best=Math.max(best,G.sample(x,z).h);}
      if(best>-1e9){const q=e>0?S.w:S.l;q.n++;q.c.push(best);if(best>0.5)q.i++;}}}
  const med=A=>{const v=A.slice().sort((p,q)=>p-q);return v.length?v[v.length>>1]:NaN;},iw=S.w.i/Math.max(1,S.w.n),il=S.l.i/Math.max(1,S.l.n);
  ok(nr>=8&&iw>0.4&&il<0.15&&med(S.w.c)>-1&&med(S.l.c)<med(S.w.c)-5,`the rims by their side on ${nr} living atolls and barriers: windward the crest at ${med(S.w.c).toFixed(1)} m (median), islets on ${(100*iw).toFixed(0)}% of rays; leeward ${med(S.l.c).toFixed(1)}, islets on ${(100*il).toFixed(0)}% (about a third each side to v11.127)`);}
// v11.129 (analysis_archipelago §3.3; the person, 13 Nov 2026: "let's do 1"): the volcanoes born on an old fracture zone as ovals along it — area kept, the
// rim where the record's own frame puts it, the pins and the tuned shield round
{const ov=G.ISLANDS.filter(R=>R.asq),fa=K.fracA,o={};
  // v11.134: a composite is long along its own vents' spread (rot, asp from the model, the awesome shield too); a single volcano on a zone as v11.129's
  const comp=ov.filter(R=>{const m=M.find(q=>q.id===R.id);return m&&m.asp>1.05;}),axis=ov.every(R=>{const m=M.find(q=>q.id===R.id);const s0=R.sc/(R.lmax||1); /* v11.135: sc carries the farthest lobe */if(m&&m.asp>1.05)return Math.abs(R.rot-m.rot)<1e-9&&Math.abs(R.asq-m.asp)<1e-9&&Math.abs(s0*s0-R.asq)<1e-9&&m.nv>1;
    let d=Math.abs(((R.rot-fa)%Math.PI+Math.PI*1.5)%Math.PI-Math.PI/2);return d<=0.2+1e-9&&R.asq>=1.3&&R.asq<=2.4&&Math.abs(s0*s0-R.asq)<1e-9;});
  let land=0,landR=0,landB=0;const isl=ov.filter(R=>R.land).slice(0,3);for(const R0 of isl){const R=Object.assign({},R0,{bite:undefined}) /* v11.154: the oval's area without its bites (a landslide takes land; the bites' own test below) */,L=R.land.r*R.sc,st=40;let n=0,nb=0;for(let x=R.x-L-200;x<=R.x+L+200;x+=st)for(let z=R.z-L-200;z<=R.z+L+200;z+=st){G.islandH(R,x,z,o);if(o.h>0)n++;G.islandH(R0,x,z,o);if(o.h>0)nb++;}land+=n*st*st;landB+=nb*st*st;
    const Q=Object.assign({},R,{rot:0,sc:1,asq:undefined,lobe:undefined}); /* v11.135: the round one unlobed too */let m=0;for(let x=R.x-R.land.r-200;x<=R.x+R.land.r+200;x+=st)for(let z=R.z-R.land.r-200;z<=R.z+R.land.r+200;z+=st){G.islandH(Q,x,z,o);if(o.h>0)m++;}landR+=m*st*st;}
  let rim=0,rn=0;for(const R of ov.filter(R=>R.rimR!==undefined&&R.rimH>-5).slice(0,10))for(let k=0;k<24;k++){rn++;for(let r=0.75*R.rimR;r<=1.25*R.rimR;r+=10){const P=G.rgAt(R,r,k/24*Math.PI*2,{});G.islandH(R,P.x,P.z,o);if(o.rimK>0.5){rim++;break;}}} // the crest on every ray of the record's own frame, within its ±16% warp
  ok(ov.length>=5&&comp.length>=5&&axis&&Math.abs(land/landR-1)<0.06&&rn>0&&rim>0.8*rn,`${ov.length} records oval, ${comp.length} of them composites along their vents, the rest along the fracture zones (aspect 1.3–2.4, the axis within 0.2 rad of ${fa}); an oval island's land ${(land/1e6).toFixed(1)} km² against ${(landR/1e6).toFixed(1)} round (${isl.map(R=>R.id).join(', ')}); the rim on ${rim} of ${rn} rays of their own frames on 10 living atolls (within the ±16% warp)`);
  // v11.154 (analysis_archipelago §10.12): the margins' bites — on the model's records only, none deeper than RG_BITE.D, and they take land, never give it
  const bt=G.ISLANDS.filter(R=>R.bite),bmax=Math.max(...bt.map(R=>Math.max(...R.bite)));
  ok(bt.length>=10&&bmax<=G.RG_BITE.D+1e-6&&bmax>0.05&&landB<=land&&landB>0.75*land,`the margins bitten on ${bt.length} records, the deepest bite ${(100*bmax).toFixed(0)}% of the radius (at most ${(100*G.RG_BITE.D).toFixed(0)}%); the three oval islands' land ${(landB/1e6).toFixed(1)} km² with their bites, ${(land/1e6).toFixed(1)} without`);}
// v11.130 (analysis_archipelago §2.6, §5 #11; the person, 13 Nov 2026: "do 3a"): the fed rule by its time — a member is fed while nothing upstream of it
// stands in the light (to v11.129 once for all time, by what could ever stand above −300 m by today's floor: a shelter born after it sank still counted)
{const lit=m=>Math.max(m.zv,m.reef?m.rt:-1e9)>-K.photic,mis=M.filter(m=>m.up.length&&m.fed!==!m.up.some(i=>lit(M[i]))),fed=M.filter(m=>m.fed);
  ok(mis.length<=2,`fed today (v11.134: none among the composites, each with a member upstream in the light; 26 to v11.133): ${fed.length} members (${Object.entries(fed.reduce((o,m)=>(o[m.state]=(o[m.state]||0)+1,o),{})).map(([k,v])=>v+' '+k).join(', ')}), each with nothing upstream in the light now — ${mis.length} otherwise (the step's lag)`);}
// v11.131 (analysis_archipelago §2.7, §5 #8; the person, 13 Nov 2026: "do 2"): a member born on an older one's finished shield stands on its surface
// and rides it down — a satellite cone, or on an island the rejuvenated stage — and never buries its host
// v11.134: the composites take seed 32's late vents into their volcanoes (m151 is a vent of the awesome shield's now), so none is a satellite here: the
// rule is tested on the province drawn without composites (K.comp null, v11.133's), and on the records if any
{const R0=G.regionModel({comp:null}),M0=R0.M,sat0=M0.filter(m=>m.host>=0),hosts0=sat0.length>=10&&sat0.every(m=>{const q=M0[m.host];return q.age-m.age>=q.Ts-1e-9&&q.V>m.V&&Math.hypot(q.x-m.x,q.z-m.z)<q.R-0.5*m.R&&m.off>=0;});
  ok(hosts0&&M0.length===176,`without composites (v11.133's ${M0.length} cones; 159 to v11.279, none born within a pin's ground) ${sat0.length} satellites, each host older, bigger, finished and under it; with them (seed 32) ${M.filter(m=>m.host>=0).length}`);}
{const sat=M.filter(m=>m.host>=0),RB=G.RG_BUILT,land=G.ISLANDS.filter(R=>R.sat&&R.land&&R.land.b>0);
  const hosts=sat.every(m=>{const q=M[m.host];return q.age-m.age>=q.Ts-1e-9&&q.V>m.V&&Math.hypot(q.x-m.x,q.z-m.z)<q.R-0.5*m.R;});
  const recs=G.ISLANDS.every(R=>{const m=M.find(m=>m.id===R.id);return !R.sat===!(m&&m.off>0)&&(!R.sat||R.sat.b===Math.round(m.lastB)&&R.sat.host===M[m.host].id);});
  const own=RB.struck.every(q=>{const B=G.ISLANDS.find(R=>R.id===q.by);return !(B&&B.sat&&B.sat.host===q.id);});
  let on=0,nr=0,top=true;for(const R of land){if(G.sample(R.x,R.z).h<R.land.b+0.5*(R.land.h-R.land.b))top=false;
    for(let k=0;k<24;k++){const P=G.rgAt(R,1.3*R.land.r,k/24*Math.PI*2,{});nr++;if(G.sample(P.x,P.z).h>0)on++;}}
  ok(hosts&&recs&&own&&(land.length===0||top&&on>=0.9*nr&&land.every(R=>R.h0===R.land.b&&R.terr.n===0)),`${sat.length} members born on an older one's finished shield, each on its surface (${G.ISLANDS.filter(R=>R.sat).length} records); on land ${land.map(R=>`${R.id} ${R.land.h} m on ${R.sat.host} at ${R.land.b}`).join(', ')}, its host's land all round (${on}/${nr} rays at 1.3× its shore); no host buried by its own satellite`);}
// v11.132 (the person, 13 Nov 2026: "make the noise seed follow the member's id"): a record's noise seed and its rifts are its member's own, so a
// change to one member reshapes no other record
{const recs=G.ISLANDS,rf=recs.filter(R=>R.rifts);
  const seeds=recs.every(R=>R.ns===1000+37*Number(R.id.slice(1))),rifts=rf.every(R=>{const Q=G.rgRecord(M.find(m=>m.id===R.id),K);return Q.rifts&&Q.rifts[0]===R.rifts[0]&&Q.rifts[1]===R.rifts[1];});
  ok(seeds&&rf.length>0&&rifts&&new Set(G.ISLANDS.map(R=>R.ns)).size===G.ISLANDS.length,`${recs.length} records seeded by their member's id (ns 1000 + 37·n, none shared), the ${rf.length} with rifts drawing them alone`);}
// v11.135 (analysis_archipelago §9.6; the person, 13 Nov 2026: "The lobed is a solid idea"): every volcano's outline lobed by its vents and its rift
// zones, the area kept, whole to its land or rim and softer on the deep flank; its sc the farthest lobe's, so the bounds read by sc stay bounds
{const L=G.ISLANDS.filter(R=>R.lobe),N=L.length?L[0].lobe.length-1:0;
  const area=L.every(R=>{let q=0;for(let k=0;k<N;k++)q+=R.lobe[k]*R.lobe[k];return Math.abs(q/N-1)<1e-4&&R.lobe[N]===R.lobe[0]&&R.lmax>=1-1e-9;});
  let trip=0,tn=0,bad=0,bn=0;const o={};for(const R of L){for(let k=0;k<24;k++){const a=k/24*Math.PI*2,r=(0.3+0.4*(k%5))*R.lbR;G.rgAt(R,r,a,o);tn++;if(Math.abs(G.rgLoc(R,o.x,o.z)-r)<1e-6*r+1e-6)trip++;}
    for(let k=0;k<200;k++){const a=k*2.399,d=(k%20+0.5)*R.lbR*0.25,x=R.x+Math.cos(a)*d,z=R.z+Math.sin(a)*d;bn++;if(G.rgLoc(R,x,z)<d/R.sc-1e-6)bad++;}}
  const span=L.map(R=>R.lobe.slice(0,N)).map(T=>Math.max(...T)/Math.min(...T));
  ok(L.length===G.ISLANDS.length&&area&&trip===tn&&bad===0,`${L.length} records lobed (every one; ours and the giant not, to v11.279), each table's mean square 1 (the area kept); farthest over nearest ${Math.min(...span).toFixed(2)}–${Math.max(...span).toFixed(2)}; rgAt and rgLoc each other's inverse at ${trip} of ${tn} places; the own radius never under the world distance over sc (sample()'s bound) at ${bn-bad} of ${bn}`);}
// v11.138 (analysis_archipelago §11 A, E; the person, 13 Nov 2026: "I would love to start on 1 right now"): the flanks sculpted — every record (the
// pins none, to v11.279) carries submarine ridges along its rift arms and canyons on its flank; the ground never stands over the bound table sample() trusts
{const L=G.ISLANDS.filter(R=>R.rdg),I={};let n=0,over=0,worst=0,at='',up=0,un=0;
  for(const R of L){for(let k=0;k<1500;k++){const a=k*2.39996,d=(0.15+0.85*((k*0.618034)%1))*R.reach*R.sc,x=R.x+Math.cos(a)*d,z=R.z+Math.sin(a)*d,rl=G.recLoc(R,x-R.x,z-R.z);if(rl>R.reach)continue;
      G.islandH(R,x,z,I);n++;const b=Math.max(R.hi[Math.min(R.hi.length-1,Math.floor(rl/R.hiS))],G.rdgBound(R));if(I.h>b+1e-6){over++;if(I.h-b>worst){worst=I.h-b;at=R.id;}}}
    // a ridge's crest stands over the flank a few km out along its arm (the record's own ground with and without its ridges)
    const G0=R.rdg,c=G0.c[0],sn=G0.n[0],dd=G0.r0+0.35*G0.L,lxw=c*dd,lzw=sn*dd,w={};
    G.rgAt(R,dd,Math.atan2(sn,c),w);G.islandH(R,w.x,w.z,I);const hr=I.h;const Q=Object.assign({},R,{rdg:undefined,cny:undefined});G.islandH(Q,w.x,w.z,I);un++;if(hr>I.h+50)up++;}
  ok(L.length===G.ISLANDS.length&&L.every(R=>R.cny&&R.cny.n>=12)&&over===0&&up>=0.8*un,`${L.length} records with submarine ridges along their rift arms and canyons on their flanks (every one; ours and the giant none, to v11.279); a ridge stands 50 m or more over its own flank a third of the way out at ${up} of ${un}; the ground over sample()'s bound (the table and rdgBound at the point) at ${over} of ${n} places${over?' (worst '+worst.toFixed(1)+' m, '+at+')':''}`);}
// v11.119 (analysis_flora_diversity §5.6, SEAFLOOR §6): the lineages — hops down the colonisation chain from the founder, cut into the old
// east, the middle and the young west (region.js RANGE, rangeBuild): a brooding line's sister species keep to theirs
{const I=id=>G.ISLANDS.find(R=>R.id===id),n=[0,1,2].map(r=>G.ISLANDS.filter(R=>R.rng===r).length),w70=G.ISLANDS.filter(R=>Math.max(Math.abs(R.x),Math.abs(R.z))<70520),w50=G.ISLANDS.filter(R=>Math.hypot(R.x,R.z)<50000);
  // v11.122: the founder m2 and most of the old east lie buried in the platform (chunks.js chRange gives the platform the old east's range)
  const f2=M.filter(m=>m.lit!==null&&m.src<0).sort((a,b)=>b.lit-a.lit)[0]; // the founder: the first lit (m2 to v11.133; a vent of m4's volcano since v11.134)
  ok(f2&&G.rgPlatSd(f2.x,f2.z,true)>0&&I('m168')&&I('m168').rng===2&&n[0]>=1&&n[1]>=3&&n[2]>=3&&w50.every(R=>R.rng===2),`the chain's stretches: ${n[0]} records in the old east (and the platform), ${n[1]} in the middle, ${n[2]} in the young west; the founder ${f2&&f2.id} on the platform's carbonate, m168 ${I('m168')?I('m168').hops:'-'} hops (ours 8 to v11.279, 9 through m122 to v11.243); every record within 50 km of the origin the west's (${w50.length}: the brooders' forms there as they were), within ±70.5 km all but ${w70.filter(R=>R.rng!==2).map(R=>R.id+' '+(R.x/1000).toFixed(0)+' km east').join(', ')}`);}
// (the model's floor beside ours equal to BASIN.h, the pin's solve, was checked here to v11.279: the plateau's level is K.top now and BASIN.h only rgFloor's before the grid)
// the log: what the default province is
const cnt={};let land=0;for(const m of M){cnt[m.state]=(cnt[m.state]||0)+1;land+=m.land;}
console.log(`\n  ${M.length} members in ${ms} ms (seed ${K.seed}; the grid ${t2-t1} ms, the flood ${t3-t2} ms):`);
for(const s in G.RG_STATE)if(cnt[s])console.log(`    ${String(cnt[s]).padStart(3)}  ${G.RG_STATE[s]}`);
console.log(`  land ${land.toFixed(0)} km² (discs); above the sea:`);
for(const m of M.filter(m=>m.zv>0).sort((a,b)=>b.zv-a.zv))console.log(`    ${m.id.padEnd(6)} ${G.RG_STATE[m.state].padEnd(18)} ${String(Math.round(m.zv)).padStart(5)} m  ${m.age.toFixed(2).padStart(5)} Ma  ${String(Math.round(m.V/1e9)).padStart(5)} km³  ${String(Math.round(m.land)).padStart(5)} km²  at ${(m.x/1000).toFixed(1)}, ${(m.z/1000).toFixed(1)} km${m.inSq&&m.pin<0?'  (in the game\'s world)':''}`);
const seen=G.regionSeen(R,0,0);console.log(`  from the origin: ${seen.map(s=>`${s.m.id} ${(s.d/1000).toFixed(0)} km${s.haze?'':s.clear?' (clear days)':' (never)'}`).join(', ')}`);
const k0=cj*n+ci;console.log(`  the water beside the origin on the model's grid (the game's ground inside its world): floor ${Hg[k0].toFixed(0)}, its way out tops at ${regionFill(Hg,n,span,k0).toFixed(0)}`);
function regionFill(Hh,nn,sp,k){return G.regionBasins(Hh,nn,sp/nn).F[k];}
for(const b of B.B.filter(b=>b.silled).sort((a,b)=>b.area-a.area).slice(0,4))console.log(`  a silled basin: ${b.area.toFixed(0)} km², sill ${b.sill.toFixed(0)}, floor ${b.floor.toFixed(0)}, its line if anoxic ${b.chemo.toFixed(0)}`);
console.log(fails?`\nregion: ${fails} FAILED`:'\nregion: all passed');process.exit(fails?1:0);
