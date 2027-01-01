// test/vents.js — a live volcano's heat in the sea (v11.NNN, region.js VT, ROCKS.md "Built: the hot springs"), the world alone: the rule finds its one place and no other, the mouths lie where the gas can leave the water
// and stand in lines, nothing is hot off it, no edge in the field, no reef and no lime on the hot ground, and the same every time. In --test.
'use strict';
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const util=fs.readFileSync(path.join(root,'vendor/wb-core.global.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'src/util.js'),'utf8');
let world=fs.readFileSync(path.join(root,'src/world.js'),'utf8');const cut=world.indexOf('// ---------- the light');if(cut>0)world=world.slice(0,cut);
const region=fs.readFileSync(path.join(root,'src/region.js'),'utf8'),THREE={Vector3:class{constructor(x,y,z){this.x=x;this.y=y;this.z=z;}},Matrix4:class{},Quaternion:class{}};
const G=new Function('THREE',util+'\n'+world+'\n'+region+'\nreturn {VT,VTR,VT_L:()=>VT_L,VT_B:()=>VT_B,vtAll,vtArm,vtHeat,sample,sampleH,reefAt,FI,NF,ISLANDS,mulberry,WX0,WX1,WZ0,WZ1};')(THREE);
let fails=0;const ok=(c,msg)=>{console.log((c?'  ok   ':'  FAIL ')+msg);if(!c)fails++;};
const L=G.VT_L().filter(S=>!S.rust),CH=G.VT_L().filter(S=>S.rust),VT=G.VT, /* CH: the rust chimneys on the same crack, deep (region.js RV) */
  F=new Float32Array(G.NF),live=G.ISLANDS.filter(R=>R.state==='shield'&&R.rifts&&R.land);
console.log('vents: the hot springs');
ok(live.length>=3&&L.length===1&&L[0].id==='m171',`of ${live.length} live volcanoes one has its magma near a shore it has just erupted at: ${L.map(S=>S.id).join()}`);
const arms=live.map(R=>R.id+' '+R.rifts.map(a=>{const A=G.vtArm(R,a);return A?A.hot.toFixed(2):'-';}).join('/'));ok(arms.filter(s=>/\d\.\d/.test(s)).length===1,`its heat at each arm's shore: ${arms.join(', ')}`);
const S=L[0],V=S.V,g=V.filter(v=>v.great),y=V.map(v=>G.sampleH(v.x,v.z));
ok(V.length>=12&&V.length<=40&&y.every(h=>h<VT.deep[0]+1&&h>VT.deep[1]-1),`${V.length} mouths, all ${-Math.max(...y).toFixed(0)} to ${-Math.min(...y).toFixed(0)} m down: the gas still comes out of the water`);
ok(g.length===VT.great.n&&g.every((a,i)=>g.every((b,j)=>i===j||Math.hypot(a.x-b.x,a.z-b.z)>=VT.great.far))&&V.every(v=>v.great||v.k<=VT.small),`${g.length} of them great, ${VT.great.far} m apart or more; no other near them in strength`);
{let n=0;for(const v of V){let near=1e9;for(let i=0;i<S.nc*6;i+=6){const dx=v.x-S.c[i],dz=v.z-S.c[i+1],s=dx*S.c[i+2]+dz*S.c[i+3];if(s>-1&&s<S.c[i+4]+1)near=Math.min(near,Math.abs(dx*S.c[i+3]-dz*S.c[i+2]));}if(near<2)n++;}ok(n===V.length,`every mouth on one of ${S.nc} cracks`);}
const B=S.B,step=3;let hot=0,ring=0,mx=0,reef=0,lime=0,grad=0,area=0;
for(let z=B[1]-30;z<B[3]+30;z+=step)for(let x=B[0]-30;x<B[2]+30;x+=step){const s=G.sample(x,z,F),h=s.h,q=F[G.FI.heat];mx=Math.max(mx,q);if(q>0)area+=step*step;if(q>0.3)hot+=step*step;if(q>G.VTR.bare[1]){ring+=step*step;reef=Math.max(reef,G.reefAt(x,z,h,F).c);lime=Math.max(lime,F[G.FI.lime]);}const q2=G.vtHeat(x+0.25,z),q1=G.vtHeat(x,z);grad=Math.max(grad,Math.abs(q2-q1)*4);}
ok(mx<=1&&mx>0.7&&hot>200&&hot<4000&&ring>4*hot,`the crust ${Math.round(hot)} m², the bare ground ${Math.round(ring)} m², warm at all ${Math.round(area)} m²; the most ${mx.toFixed(2)}`);
ok(grad<0.6,`no edge in it: the most it changes in a metre is ${grad.toFixed(2)}`);ok(reef===0&&lime<=0,`no coral and no lime on the bare ground (${reef.toFixed(2)}, ${lime.toFixed(2)})`);
{const r=G.mulberry(5);let bad=0;for(let i=0;i<6000;i++){const R=i&1?G.ISLANDS[Math.floor(r()*G.ISLANDS.length)]:null,w=R&&R.land?R.land.r*3:900,x=R?R.x+(r()-0.5)*w:G.WX0+r()*(G.WX1-G.WX0),z=R?R.z+(r()-0.5)*w:G.WZ0+r()*(G.WZ1-G.WZ0);if([B].concat(CH.map(c=>c.B)).some(b=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]))continue;if(G.sample(x,z,F).f[G.FI.heat]!==0)bad++;}ok(bad===0,'nothing is hot anywhere else, at 6000 points');}
{const a=JSON.stringify(Array.from(S.v)),b=JSON.stringify(Array.from(S.c));G.vtAll();const T=G.VT_L()[0];ok(JSON.stringify(Array.from(T.v))===a&&JSON.stringify(Array.from(T.c))===b,'found again, the same');
  VT.on=false;G.vtAll();const off=G.sample(g[0].x,g[0].z,F).f[G.FI.heat];VT.on=true;G.vtAll();ok(off===0&&G.sample(g[0].x,g[0].z,F).f[G.FI.heat]>0.7,'and with the switch off, none');}
// what is built there (vents.js, chunks.js), by the whole game without a page (block.js's way): the mouths, and the ground that carries the crust
{const os=require('os'),O=fs.readFileSync(root+'/src/order.txt','utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');let js=O.map(n=>fs.readFileSync(root+'/src/'+n+'.js','utf8')).join('\n');js+='\nglobal.__C={VT_L,VTB,VTG,vtRecs,vtBuild,sampleH,CELL,chunks,cellOf,ckey,loadChunkNow,unloadChunk};';
  process.env.PICK='1';const log=console.log;console.log=()=>{};require('./stub.js');const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-vents-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');require(tmp);console.log=log;const Z=global.__C,T=Z.VT_L[0],Q=Z.vtRecs(T);
  let down=0,tall=0,out=0,lo=9,faces=0,hulls=0,same=true,pale=0;for(const b of Q){const {M,S:H}=Z.vtBuild(b),p=M.p;faces+=p.length/9;hulls+=H.length;if(JSON.stringify(Z.vtBuild(b).M.p)!==JSON.stringify(p))same=false;
    for(let i=0;i<p.length;i+=9){if(M.n[i+1]<-0.01)down++;let y=1e9;for(let j=0;j<9;j+=3){const g=Z.sampleH(b.x+p[i+j],b.z+p[i+j+2])-b.y;tall=Math.max(tall,p[i+j+1]-g);out=Math.max(out,Math.hypot(p[i+j],p[i+j+2])-b.R);y=Math.min(y,p[i+j+1]-g);}lo=Math.min(lo,y);}}
  // straight down the hole: what is met first, at 25 points about its middle, is its own black
  for(const b of Q){const {M}=Z.vtBuild(b),p=M.p,c=M.c,ca=Math.cos(b.a),sa=Math.sin(b.a),r=0.12+(b.great?0.12:0);for(let k=0;k<25;k++){const d=r*Math.sqrt(k/24),x=Math.cos(k*2.4)*d*1.2*ca-Math.sin(k*2.4)*d*sa,z=Math.cos(k*2.4)*d*1.2*sa+Math.sin(k*2.4)*d*ca;let y=-1e9,l=1;
    for(let i=0;i<p.length;i+=9){const D=(p[i+5]-p[i+8])*(p[i]-p[i+6])+(p[i+6]-p[i+3])*(p[i+2]-p[i+8]);if(Math.abs(D)<1e-9)continue;const u=((p[i+5]-p[i+8])*(x-p[i+6])+(p[i+6]-p[i+3])*(z-p[i+8]))/D,v=((p[i+8]-p[i+2])*(x-p[i+6])+(p[i]-p[i+6])*(z-p[i+8]))/D,w=1-u-v;if(Math.min(u,v,w)<0)continue;const h=u*p[i+1]+v*p[i+4]+w*p[i+7];if(h>y){y=h;l=Math.max(c[i],c[i+1],c[i+2]);}}if(l>0.06)pale++;}}
  ok(pale===0,'every throat is dark, with nothing of its shelves showing in it');
  ok(Q.length===T.V.length&&hulls===3&&same,`a mouth built at each of the ${Q.length}, ${faces} faces in all, the three great ones a body's to meet, and built again the same`);
  ok(down===0&&lo<-0.4,'no face of them looks down, so none has an edge to see under; their sides end '+(-lo).toFixed(2)+' m and more under the ground at the deepest');ok(tall<1.1&&out<0.5,`none stands higher than ${tall.toFixed(2)} m over its ground`);
  const v=T.V.find(a=>a.great),ci=Z.cellOf(v.x),cj=Z.cellOf(v.z),K=(i,j)=>{Z.loadChunkNow(i,j);const c=Z.chunks.get(Z.ckey(i,j)),a=c.terrain.geometry.attributes,h=a.aFarC.array,x=a.position.array;let m=0,n=0,near=1e9;for(let k=0;k<h.length/4;k++){if(h[k*4+3])n++;m=Math.max(m,h[k*4+3]);if(h[k*4+3]>90){const d=Math.hypot(x[k*3]+c.ox-v.x,x[k*3+2]+c.oz-v.z);if(d<9)near=Math.min(near,d);}}Z.unloadChunk(c);return {m,n,near};},a=K(ci,cj),b=K(ci+4,cj);
  ok(a.m>180&&a.n>300&&a.near<1.2&&b.n===0,`the ground there carries its heat for the crust's colour (${a.n} points, one within ${a.near.toFixed(1)} m of a great mouth); the ground elsewhere none`);}
console.log(fails?`vents: ${fails} FAILED`:'vents: all passed');process.exit(fails?1:0);
