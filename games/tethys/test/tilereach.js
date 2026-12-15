// test/tilereach.js — a pool's tiles judged by their own boxes (v11.339, chunks.js tileD). To v11.338 a tile's nearest instance was bounded from its
// centre at its *cell's* height, less the reach to its instances; on a slope the heights part by tens of metres and the bound with them, so tiles far
// past a cut counted as inside it: at the person's highland (tp(-33003,-21003), F9 reports #330–332) 2,453 candelabras were drawn whole for 657
// within the tree's 220 m. Here, on the stub, the 5×5 cells round that place loaded and the camera on its ground: every pool's flags are
// conservative — no instance of a block left out (past the reach), sent to the copy (past the cut), or past the middle copy is nearer than its
// edge — and tight: the instances a pool sends to its whole plant (or draws at all) are within 1.6 of those within its edge, where v11.338 sent
// 5.8 here (the candelabra 3,749 for 654; in the game, with the view's planes, 3.7). In --test (build.js SIDE).
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
const js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n')+
  '\nglobal.__T={POOLS,poolCull,poolFar,cutFarOf,chunks,camera,Q,PLOD_HYS,WOOD_MID,loadChunkNow,worldClear,cellOf,ORIGIN,sampleH,POOL_TILE};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-tilereach-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};process.env.PICK='0';require('./stub.js');require(tmp);console.log=log;
const X=global.__T;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
const PX=-33005,PZ=-21006,ci=X.cellOf(PX),cj=X.cellOf(PZ);
X.worldClear();for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++)X.loadChunkNow(ci+di,cj+dj);
for(const ch of X.chunks.values()){ch.group.visible=true;ch.near=true;}
X.camera.position.set(PX,X.sampleH(PX,PZ)+1.5,PZ);for(let i=0;i<3;i++)X.poolCull(1/60);
const c=X.camera.position,dist=(M,k)=>Math.hypot(M[k*16+12]+X.ORIGIN.x-c.x,M[k*16+13]-c.y,M[k*16+14]+X.ORIGIN.z-c.z);
let bad=[],pools=0,drawn=0,within=0,wholeSent=0,wholeIn=0;const worst=[];
for(const P of X.POOLS.values()){if(!P.n)continue;pools++;const M=P.im.instanceMatrix.array,reach=X.poolFar(P),L=P.plod!==null||P.lod!==null,cut=P.lod?X.cutFarOf(P.mat):X.Q.lod;
  let pd=0,pin=0,ws=0,win=0;
  for(const b of P.blocks)for(let k=b.start;k<b.start+b.count;k++){const d=dist(M,k);
    if(!b.vis&&d<reach-1e-6){bad.push(P.f.id+': an instance at '+d.toFixed(1)+' m left out (its reach '+reach+')');break;}
    if(b.vis&&b.far&&d<cut-X.PLOD_HYS-1e-6){bad.push(P.f.id+': an instance at '+d.toFixed(1)+' m sent to the copy (its cut '+cut+')');break;}
    if(b.vis&&b.fx&&d<X.WOOD_MID.d-1e-6){bad.push(P.f.id+': an instance at '+d.toFixed(1)+' m past the middle copy');break;}
    if(b.vis)pd++;if(d<reach)pin++;if(L){if(b.vis&&!b.far)ws++;if(d<cut)win++;}}
  drawn+=pd;within+=pin;wholeSent+=ws;wholeIn+=win;if(L&&win>20)worst.push([P.f.id,ws,win]);}
ok(pools>10&&bad.length===0,pools+' pools at the highland: no instance left out, sent to its copy or past the middle copy inside its edge'+(bad.length?' — '+bad.slice(0,4).join('; '):''));
ok(within>0&&drawn<=1.6*within,'drawn '+drawn+' instances for '+within+' within their pools\' reach (×'+(drawn/Math.max(within,1)).toFixed(2)+')');
worst.sort((a,b)=>b[1]/b[2]-a[1]/a[2]);
ok(worst.length>0&&wholeSent<=1.6*wholeIn,'sent whole '+wholeSent+' for '+wholeIn+' within their cuts (×'+(wholeSent/Math.max(wholeIn,1)).toFixed(2)+'; v11.338 ×5.77, the candelabra 3749/654): '+worst.slice(0,4).map(([f,s,w])=>f+' '+s+'/'+w).join(', '));
log(fails?fails+' FAILED':'tilereach: ok');process.exit(fails?1:0);
