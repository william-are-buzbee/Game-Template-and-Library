// test/woodfar.js — (3, v11.335: the middle copy's flags and draws) the wood's far copies (v11.290, GLOBE §11.3; chunks.js woodPick, far.js woodImpGen, woodPack; v11.298 a form each, the colonnades' sites): the whole game against the stub in
// m168's coast wood (test/places.js `wood`), its cells loaded and its regions built round it. 1. Every near tree has a far copy where it stands, as it
// stands — the same place, size, variant and colour (the near's own stream and woodPick, so the swap at a cell's FLORA_FAR edge moves nothing) — and the
// copies with no tree are few (the trees the near's clearOf took out: a boulder, a trunk). 2. The camera swum 600 m up the wood and back, then held:
// after every frame (cullFar) each region in sight draws its wood's cells that are not the pool's and come within WOOD_LOD.far (WOOD_HYS of hysteresis)
// and only those, and its crowns (v11.343) the cells reaching from WOOD_CROWN.sw[0] to their end (WOOD_FIELD.end[1], v11.344; v11.343 WOOD_RISE[1]) in 3D, in both passes, each tree once, from its lists as built, and shows the mesh only with trees in it. 4. (v11.346) The near cells' crowns: every
// far-copied tree a crown at its place, the swap's number from the world, and packed from 1 km over the wood. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__L={ckey,POOLS,FLORA_BY_ID,WOOD_FORMS,WOOD_SI,impostorsGen,impCache,FAR_IMP,farList,camera,player,cellsAround,cullFar,chunkIJ,ORIGIN,CELL,HALF,FR,WOOD_LOD,WOOD_HYS,WOOD_MID,WOOD_CROWN,WOOD_RISE,WOOD_FIELD,AFAR,AHIDE,poolCull,chunks,dispY,crownHash,sampleH,farApplyCell,tp:(x,z)=>{player.pos.set(x,dispY,z);cellsAround();}};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-woodfar-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};process.env.PICK='1';require('./stub.js');require(tmp);console.log=log;
const X=global.__L;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('woodfar: the wood\'s far copies');
const W=require('./places.js').wood;
const WX=W[0],WZ=W[1];X.tp(WX,WZ);__step(400);
// 1. near against far, cell by cell — each form's pool against its own copies (v11.298: the pagoda, the candelabra, the colonnade; to v11.297 the platewood's one)
{let tot=0,match=0,extra=0,far=0,bad=[],wS=0,wH=0,ncell=0;const per=[],IMP=new Map();
  const impOf=(i,j)=>{const k=i+','+j;if(!IMP.has(k)){X.impCache.delete(X.ckey(i,j));const g=X.impostorsGen(i,j,1e9);let r=g.next();while(!r.done)r=g.next();IMP.set(k,r.value);}return IMP.get(k);};
  for(let fi=0;fi<X.WOOD_FORMS.length;fi++){const P=X.POOLS.get(X.WOOD_FORMS[fi]),si=X.WOOD_SI[fi];let ft=0;
    if(si<0){bad.push('form '+fi+' has no FAR_IMP entry');continue;}
    if(!P){per.push(0);continue;}
    const M=P.im.instanceMatrix.array,C=P.im.instanceColor.array,V=P.geo.attributes.aVar.array,cells=new Map();
    for(const b of P.blocks){const k=b.ch.i+','+b.ch.j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(b);}
    ncell=Math.max(ncell,cells.size);
    for(const [k,bs] of cells){const [i,j]=k.split(',').map(Number);
      const F=impOf(i,j).filter(e=>e.si===si),used=new Set();far+=F.length;
      for(const b of bs)for(let n=b.start;n<b.start+b.count;n++){tot++;ft++;const x=M[n*16+12]+X.ORIGIN.x,z=M[n*16+14]+X.ORIGIN.z,sy=Math.hypot(M[n*16+4],M[n*16+5],M[n*16+6]);
        let q=-1,bd=1e9;for(let t=0;t<F.length;t++){const e=F[t].m.elements,dd=Math.hypot(e[12]-x,e[14]-z);if(dd<bd){bd=dd;q=t;}}
        if(bd>=0.01)continue;match++;used.add(q);const e=F[q],fs_=Math.hypot(e.m.elements[4],e.m.elements[5],e.m.elements[6]);
        wS=Math.max(wS,Math.abs(fs_-sy)/sy);wH=Math.max(wH,Math.abs(e.m.elements[13]-M[n*16+13]));if(Math.abs(fs_-sy)>sy*1e-4)bad.push('a scale '+fs_.toFixed(3)+' against '+sy.toFixed(3));if(V[n]!==e.v)bad.push('a variant '+e.v+' against '+V[n]);
        if(Math.abs(Math.atan2(Math.sin(Math.atan2(e.m.elements[8],e.m.elements[0])-Math.atan2(M[n*16+8],M[n*16])),Math.cos(Math.atan2(e.m.elements[8],e.m.elements[0])-Math.atan2(M[n*16+8],M[n*16]))))>1e-3)bad.push('a turn');
        for(let c=0;c<3;c++)if(Math.abs(e.col[c]-C[n*3+c])>1e-3){bad.push('a colour '+e.col[c].toFixed(5)+' against '+C[n*3+c].toFixed(5));break;}
        if(Math.abs(e.m.elements[13]-M[n*16+13])>0.01)bad.push('a height '+(e.m.elements[13]-M[n*16+13]).toFixed(2)+' m off');}
      extra+=F.length-used.size;}
    per.push(ft);}
  ok(ncell>=9&&tot>1000&&match>=tot*0.995&&bad.length===0,tot+' trees ('+per.map((n,k)=>n+' '+['pagodas','candelabras','colonnades','pale emergents'][k]).join(', ')+') in up to '+ncell+' cells, '+match+' with a far copy of its own form where it stands (within 1 cm), each the same turn and variant, its colour within 0.001 (the place\'s stain from the cell\'s fields near), its size within 0.01% and the ground within 1 cm — both read at the tree since v11.295 (sample() at its point near and far; the far copy on the near\'s grid), to v11.294 2% and 0.5 m, the near reading its grid (the worst here '+(wS*100).toFixed(3)+'% and '+wH.toFixed(3)+' m)'+(bad.length?' — '+bad.slice(0,4).join('; '):''));
  ok(extra<=far*0.08,extra+' of '+far+' copies with no tree (the near\'s clearOf), under 8%');}
// 2. the regions' packing, swum and held
{const R=X.WOOD_LOD.far,H=X.WOOD_HYS;let bad=[],frames=0,regs=0,drawn=0;
  function want(reg,I,k){const c=X.camera.position,x0=(reg.ci0+k%X.FR)*X.CELL-X.HALF,z0=(reg.cj0+(k/X.FR|0))*X.CELL-X.HALF,dx=Math.max(x0-c.x,c.x-x0-X.CELL,0),dz=Math.max(z0-c.z,c.z-z0-X.CELL,0),d=Math.hypot(dx,dz);
    if(!((I.cells>>k)&1))return 0;if((reg.nearM>>k)&1)return 0;const ch=X.chunkIJ(reg.ci0+k%X.FR,reg.cj0+(k/X.FR|0));if(ch&&ch.near)return -2;return d<R?1:d<R+H?2:0;} // 1 must, 2 may, 0 must not; -2 the near flag out of step
  function wantC(reg,k){const K=reg.cr,c=X.camera.position,x0=(reg.ci0+k%X.FR)*X.CELL-X.HALF,z0=(reg.cj0+(k/X.FR|0))*X.CELL-X.HALF,dx=Math.max(x0-c.x,c.x-x0-X.CELL,0),dz=Math.max(z0-c.z,c.z-z0-X.CELL,0),
      fx=Math.max(Math.abs(c.x-x0),Math.abs(c.x-x0-X.CELL)),fz=Math.max(Math.abs(c.z-z0),Math.abs(c.z-z0-X.CELL)),dyn=Math.max(c.y-reg.y1,reg.y0-c.y,0),dyf=Math.max(Math.abs(c.y-reg.y0),Math.abs(c.y-reg.y1)),
      n=Math.sqrt(dx*dx+dz*dz+dyn*dyn),f=Math.sqrt(fx*fx+fz*fz+dyf*dyf),C0=X.WOOD_CROWN.sw[0],C1=X.WOOD_FIELD.end[1];
    if(!((K.cells>>k)&1))return 0;return n<C1&&f>C0?1:n<C1+H&&f>C0-H?2:0;} // v11.346: the near cells' too (the pool's far copy ends at the same swap) // v11.343: the crowns' cells by their 3D reach (sw[0] … WOOD_FIELD.end[1], their end since v11.344; v11.343 WOOD_RISE[1])
  let cdrawn=0,cregs=0;
  function checkC(tag,reg){const K=reg.cr,A=K.im.instanceMatrix.array,S=K.g.attributes.aShape.array;let n=0;cregs++;
    if(K.hz.instanceMatrix!==K.im.instanceMatrix||K.hz.instanceColor!==K.im.instanceColor||K.hz.geometry!==K.im.geometry){bad.push(tag+': the horizon crowns not on the main ones\' buffers');return;}
    for(let k=0;k<X.FR*X.FR;k++){const w=wantC(reg,k),inM=K.mask>=0&&((K.mask>>k)&1);if(w===1&&!inM||w===0&&inM){bad.push(tag+': crowns cell '+k+(inM?' packed':' left out')+' ('+w+')');break;}
      if(inM){const s0=K.ranges[k][0],cn=K.ranges[k][1];for(let t=0;t<cn;t++){let o=true;for(let q=0;q<16;q++)if(A[(n+t)*16+q]!==K.mats[(s0+t)*16+q])o=false;for(let q=0;q<4;q++)if(S[(n+t)*4+q]!==K.shp[(s0+t)*4+q])o=false;if(!o){bad.push(tag+': a crown not its own');break;}}n+=cn;}}
    if(n!==K.im.count||n!==K.hz.count)bad.push(tag+': crowns '+K.im.count+' and '+K.hz.count+' drawn of '+n+' packed');if(n===0&&(K.im.visible||K.hz.visible)||n>0&&!K.im.visible&&!K.hz.visible)bad.push(tag+': crowns of '+n+(K.im.visible||K.hz.visible?' shown':' hidden in both passes'));cdrawn+=n;}
  function check(tag){for(const reg of X.farList){if(!reg.group.visible&&!(reg.hz&&reg.hz.visible))continue;if(reg.cr)checkC(tag,reg);if(!reg.group.visible)continue;for(const I of reg.imps){if(!I.wood)continue;regs++;
      const A=I.im.instanceMatrix.array,seen=new Map();let n=0;
      for(let k=0;k<X.FR*X.FR;k++){const w=want(reg,I,k),inM=I.mask>=0&&((I.mask>>k)&1);if(w===-2){bad.push(tag+': a near cell not marked');break;}if(w===1&&!inM||w===0&&inM){bad.push(tag+': cell '+k+(inM?' packed':' left out')+' ('+w+')');break;}
        if(inM){const s0=I.ranges[k][0],cn=I.ranges[k][1];for(let t=0;t<cn;t++){for(let q=0;q<16;q++)if(A[(n+t)*16+q]!==I.mats[(s0+t)*16+q]){bad.push(tag+': an instance not its own');t=cn;break;}}n+=cn;}}
      if(n!==I.im.count)bad.push(tag+': '+I.im.count+' drawn of '+n+' packed');if(I.im.visible!==(I.im.count>0))bad.push(tag+': a mesh of '+I.im.count+(I.im.visible?' shown':' hidden'));drawn+=I.im.count;}}}
  const y=X.camera.position.y,path_=[];for(let i=0;i<=60;i++)path_.push([WX-i*9,WZ-i*6]);for(let i=60;i>=0;i--)path_.push([WX-i*9,WZ-i*6]);
  for(const [x,z] of path_){X.camera.position.set(x,y,z);X.cullFar();frames++;check('frame '+frames);}
  for(let i=0;i<30;i++){X.cullFar();frames++;check('still '+i);}
  ok(bad.length===0&&regs>0&&drawn>0&&cdrawn>0&&cregs>0,frames+' frames swum and held: every region in sight draws its wood\'s cells short of '+R+' m that are not the pool\'s (to '+(R+H)+' m once drawn), each tree once, its own; a mesh shown only with trees — '+drawn+' tree-frames over '+regs+' region-frames; and its crowns (v11.343) the cells reaching '+X.WOOD_CROWN.sw[0].toFixed(0)+'–'+X.WOOD_FIELD.end[1].toFixed(0)+' m in 3D, the horizon pass\'s on the same buffers and count — '+cdrawn+' crown-frames over '+cregs+' region-frames'+(bad.length?' — '+bad.slice(0,4).join('; '):''));}
// 3. the middle copy (v11.335, chunks.js poolMid): each wood pool's tiles flagged near, middle or past it, swum and held; the tree drawn to its last near
// block, the middle copy to its last block before the tiles past it, the far copy to the last seen; every seen tree in the draw of the mesh whose cut holds it
{const pools=[...X.POOLS.values()].filter(P=>P.mid&&P.n>0);let bad=[],frames=0,midSeen=0,fxSeen=0;
  function check(tag){const c=X.camera.position;
    for(const P of pools){const B=P.blocks,H=P.geo.attributes.aHide.array,M=P.im.instanceMatrix.array;let nv=0,nf=0,nx=0,eN=0,eM=0,eD=0;
      for(const b of B){const want=b.vis?(b.fx?X.AFAR:b.far?1:0):X.AHIDE;for(let k=b.start;k<b.start+b.count;k++)if(H[k]!==want){bad.push(tag+' '+P.f.id+': flag '+H[k]+', its block '+want);break;}
        if(!b.vis)continue;nv+=b.count;eD=b.start+b.count;if(b.far)nf+=b.count;if(b.fx)nx+=b.count;if(!b.far)eN=eD;if(!b.fx)eM=eD;
        for(let k=b.start;k<b.start+b.count;k++){const d=Math.hypot(M[k*16+12]+X.ORIGIN.x-c.x,M[k*16+13]-c.y,M[k*16+14]+X.ORIGIN.z-c.z);
          if(d<X.WOOD_LOD.d&&(b.far||k>=P.nNear)){bad.push(tag+' '+P.f.id+': a tree at '+d.toFixed(1)+' m not in the tree\'s draw');break;}
          if(d>=X.WOOD_LOD.d&&d<X.WOOD_MID.d){midSeen++;if(b.fx||k>=P.nMid){bad.push(tag+' '+P.f.id+': a tree at '+d.toFixed(1)+' m not in the middle copy\'s draw');break;}}
          if(d>=X.WOOD_MID.d)fxSeen++;}}
      if(nv!==P.nVis||nf!==P.nFar||nx!==P.nFx||eN!==P.nNear||eM!==P.nMid||eD!==P.nDraw||P.im.count!==P.nNear)bad.push(tag+' '+P.f.id+': counts vis '+nv+'/'+P.nVis+' far '+nf+'/'+P.nFar+' past '+nx+'/'+P.nFx+' ends '+eN+'/'+P.nNear+' '+eM+'/'+P.nMid+' '+eD+'/'+P.nDraw);}}
  for(const ch of X.chunks.values()){ch.group.visible=true;ch.near=true;}
  const y=X.camera.position.y,path_=[];for(let i=0;i<=60;i++)path_.push([WX-i*9,WZ-i*6]);for(let i=60;i>=0;i--)path_.push([WX-i*9,WZ-i*6]);
  for(const [x,z] of path_){X.camera.position.set(x,y,z);X.poolCull(1/60);frames++;check('frame '+frames);}
  for(let i=0;i<60;i++){X.poolCull(1/60);frames++;check('still '+i);}
  if(X.WOOD_MID.on)ok(bad.length===0&&pools.length>0&&midSeen>0&&fxSeen>0,frames+' frames swum and held, '+pools.length+' pools with a middle copy: every tile\'s flag near, middle or past it, the counts its blocks\', every seen tree in the draw of the mesh whose cut holds it — '+midSeen+' middle and '+fxSeen+' past it, tree-frames'+(bad.length?' — '+bad.slice(0,4).join('; '):''));
  else ok(pools.length===0,'no middle copy on this tier');}
// 4. (v11.346) the near cells' crowns: past the swap a tree of a loaded cell is the pool's far copy no more, so its region's crown must stand in for it.
// Every far-copied tree of the pool has a crown at its place in its region's lists (within 1 cm); the two cut by one number (crownHash: the place in
// the world, the pool and the regions counting from different origins); and from 1 km over the wood (the person, 17 Dec 2026, a bare patch under them
// that slid as the camera rose and fell) every region packs the near cells' crowns.
{let tot=0,hit=0,packed=0,want=0;const near=new Map();for(const reg of X.farList)for(let k=0;k<X.FR*X.FR;k++)X.farApplyCell(reg,reg.ci0+k%X.FR,reg.cj0+(k/X.FR|0)); /* section 3 marked every loaded cell near */
  for(const reg of X.farList)if(reg.cr){const K=reg.cr,ox=reg.group.position.x,oz=reg.group.position.z;
    for(let k=0;k<X.FR*X.FR;k++){if(!((reg.nearM>>k)&1)||!K.ranges[k])continue;const L=[];for(let t=K.ranges[k][0];t<K.ranges[k][0]+K.ranges[k][1];t++)L.push([K.mats[t*16+12]+ox,K.mats[t*16+14]+oz]);near.set((reg.ci0+k%X.FR)+','+(reg.cj0+(k/X.FR|0)),L);}}
  for(const P of X.POOLS.values()){if(!P.lod||!X.WOOD_FORMS.includes(P.f))continue;const M=P.im.instanceMatrix.array;
    for(const b of P.blocks){const L=near.get(b.ch.i+','+b.ch.j);if(!L)continue;
      for(let n=b.start;n<b.start+b.count;n++){tot++;const x=M[n*16+12]+X.ORIGIN.x,z=M[n*16+14]+X.ORIGIN.z;if(L.some(q=>Math.abs(q[0]-x)<0.01&&Math.abs(q[1]-z)<0.01))hit++;}}}
  const H=X.crownHash('instanceMatrix');
  ok(tot>1000&&hit>=tot*0.995&&H.includes('modelMatrix'),tot+' trees of the near cells in the wood pools, '+hit+' with a crown at their place in their region\'s lists; the swap\'s number from the place in the world ('+H+')');
  const c=X.camera.position,y0=c.y;c.set(WX,X.sampleH(WX,WZ)+1000,WZ);X.cullFar();
  for(const reg of X.farList)if(reg.cr&&reg.nearM){for(let k=0;k<X.FR*X.FR;k++)if(((reg.nearM&reg.cr.cells)>>k)&1){want++;if(((reg.cr.mask>>k)&1))packed++;}}
  c.y=y0;X.cullFar();
  ok(want>0&&packed===want,'from 1 km over the wood the near cells\' crowns packed: '+packed+' of '+want+' cells');}
log(fails?'woodfar: '+fails+' FAILED':'woodfar: ok');process.exit(fails?1:0);
