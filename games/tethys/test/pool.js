// Headless check of the flora pools (v11.52, chunks.js): one instanced mesh per species across the loaded cells. Cells are loaded and
// unloaded by hand and the pools' bookkeeping is checked against them — every block contiguous and in order, the counts summing to the
// mesh's count, no NaN in a matrix, a cell's block byte-identical whether it loads alone, first or last (the placement is the cell's own rng),
// a removed cell leaving the others' blocks untouched, the card species pooled (v11.187; to v11.186 never), a pool growing without losing what it had; by sight (v11.125):
// a cell coming into or out of view writing its own blocks' flags and nothing else, the blocks packed once the pool is still. It proves
// the storage, not the look. Same bundle and stub as the smoke test.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__pool={POOL_TILE,CELL,ORIGIN,camera,cutFarOf,poolFar,POOLS,poolStats,poolCull,chunks,ckey,cellOf,loadChunkNow,unloadChunk,worldClear,FLORA,FAR_IMP,player,Q,NCELL,distAge,sample,FI,POOL_BUSY,poolPackBytes,impCache,impostorsGen};';
const tmp=path.join(require('os').tmpdir(),'tethys_pool.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';
require('./stub.js');require(tmp);
const X=global.__pool;let fails=0;
function ok(c,msg){console.log((c?'  ok   ':'  FAIL ')+msg);if(!c)fails++;}
function check(label){ // the invariants over every pool
  let bad=[];for(const [f,P] of X.POOLS){let n=0,prev=0;for(const b of P.blocks){if(b.start!==prev)bad.push(f.id+': block at '+b.start+' expected '+prev);if(!X.chunks.has(b.ch.k))bad.push(f.id+': block of an unloaded cell');prev=b.start+b.count;n+=b.count;}
    let nv=0,end=0;const H=P.geo.attributes.aHide.array;for(const b of P.blocks){if(b.vis){nv+=b.count;end=b.start+b.count;}for(let k=b.start;k<b.start+b.count;k++)if(H[k]!==(b.vis?0:2)){bad.push(f.id+': a flag not its block\'s sight');break;}} // v11.125: every instance's aHide its block's, the draw to the last seen block
    if(n!==P.n||nv!==P.nVis||P.nDraw!==end||P.im.count!==P.nDraw)bad.push(f.id+': counts '+n+' '+P.n+' vis '+nv+' '+P.nVis+' draw '+end+' '+P.nDraw+' '+P.im.count);if(P.n>P.cap)bad.push(f.id+': over capacity');
    const M=P.im.instanceMatrix.array;for(let i=0;i<P.n*16;i++)if(M[i]!==M[i])bad.push(f.id+': NaN');
    }
  ok(bad.length===0,label+': '+X.POOLS.size+' pools, '+JSON.stringify(X.poolStats())+(bad.length?' — '+bad.slice(0,4).join('; '):''));}
// v11.212: a cell's data across its tiles, in tile order
function blockOf(f,ch){const P=X.POOLS.get(f);if(!P)return null;const bs=P.blocks.filter(b=>b.ch===ch).sort((a,c)=>a.t-c.t);if(!bs.length)return null;const cat=(A,sz)=>{const o=[];for(const b of bs)for(let k=b.start*sz;k<(b.start+b.count)*sz;k++)o.push(A[k]);return o;};const n=bs.reduce((q,x)=>q+x.count,0);return {m:cat(P.im.instanceMatrix.array,16),c:cat(P.im.instanceColor.array,3),v:P.vars?cat(P.geo.attributes.aVar.array,1):null,cur:P.cur?cat(P.geo.attributes.aCur.array,2):null,n:n};}
function same(a,b){if(!a||!b)return a===b;if(a.n!==b.n)return false;for(const k of ['m','c','v','cur']){if(!a[k]&&!b[k])continue;if(!a[k]||!b[k]||a[k].length!==b[k].length)return false;for(let i=0;i<a[k].length;i++)if(a[k][i]!==b[k][i])return false;}return true;}
// a 3×3 of cells at a stalk forest (test/places.js weed; to v11.279 the forest's edge on ours, the person's readout spot of 15 Sep, 147, -3, -443)
const PL=require('./places.js'),ci=X.cellOf(PL.weed[0]),cj=X.cellOf(PL.weed[1]);const cells=[];for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)cells.push([ci+di,cj+dj]);
X.worldClear();for(const [i,j] of cells)X.loadChunkNow(i,j);
check('a 3×3 at the forest loaded');
const mid=X.chunks.get(X.ckey(ci,cj));ok(!!mid&&mid.pooled.length>0,'the middle cell wrote '+(mid?mid.pooled.length:0)+' blocks');
const heavy=[...X.POOLS.values()].sort((a,b)=>b.n-a.n).slice(0,6).map(P=>P.f.id+' '+P.n);console.log('  biggest pools: '+heavy.join(', '));
// the card species pooled since v11.187 (their blocks hide by the cell's sight and FLORA_FAR edge, as their cell meshes did); the padded (the buttons) and glow ones stay per cell
const cards=X.FAR_IMP.filter(sp=>!sp.f.pads).map(sp=>sp.f.id),pooledC=cards.filter(id=>[...X.POOLS.keys()].some(f=>f.id===id));ok(pooledC.length>0,'card species pooled where they grew: '+pooledC.join(' ')+' of '+cards.join(' '));
// the far copy's mirror (v11.188): at the tidewood's stand on the giant since v11.234 (below) — none grows round ours now
{const cm=new Set();for(const sp of X.FAR_IMP)if(!sp.f.pads){cm.add(sp.f.mat);if(sp.f.mp)cm.add(sp.f.mp);}ok([...X.chunks.values()].every(ch=>ch.flora.every(m=>!cm.has(m.material))),'no card species left in a cell mesh');}
// the middle cell's blocks, then the cell out: the others' blocks unchanged
const before=new Map();for(const P of mid.pooled)before.set(P.f,blockOf(P.f,mid));
const others=[...X.chunks.values()].filter(ch=>ch!==mid);const keep=[];for(const ch of others)for(const P of ch.pooled)keep.push([P.f,ch,blockOf(P.f,ch)]);
X.unloadChunk(mid);check('the middle cell unloaded');
ok(![...X.POOLS.values()].some(P=>P.blocks.some(b=>b.ch===mid)),'no block of the unloaded cell remains');
ok(keep.every(([f,ch,b])=>same(b,blockOf(f,ch))),'the other cells\' blocks are byte-identical after the removal');
// the cell back, last: its block equals what it wrote first time (the placement is the cell's own rng, the pool only storage)
X.loadChunkNow(ci,cj);const mid2=X.chunks.get(X.ckey(ci,cj));check('the middle cell reloaded last');
function diffList(ch){const L=[];for(const [f,b] of before){const c=blockOf(f,ch);if(same(b,c))continue;const w=[];for(const k of ['m','c','v','cur']){if(!b[k]&&!c[k])continue;if(!b[k]||!c[k]||b[k].length!==c[k].length||b[k].some((x,i)=>x!==c[k][i]))w.push(k);}L.push(f.id+'('+w.join(',')+')');}return L;}
function placed(L){return !L.some(d=>d.slice(d.indexOf('(')+1,-1).split(',').some(k=>k==='m'||k==='v'));} // a difference only in the colours' jitter or aCur is not a placement
const dN=diffList(mid2);ok(placed(dN),'its blocks match its first load: '+(before.size-dN.length)+' same, '+dN.length+' different'+(dN.length?' — '+dN.join(' '):''));
// alone
X.worldClear();check('the world cleared');ok([...X.POOLS.values()].every(P=>P.n===0&&P.blocks.length===0),'every pool empty after worldClear');
X.loadChunkNow(ci,cj);const mid3=X.chunks.get(X.ckey(ci,cj));let sameA=0,diffA=0;const diffs=[];for(const [f,b] of before){const c=blockOf(f,mid3);if(same(b,c))sameA++;else{diffA++;const w=[];for(const k of ['m','c','v','cur']){if(!b[k]&&!c[k])continue;if(!b[k]||!c[k]||b[k].length!==c[k].length||b[k].some((x,i)=>x!==c[k][i]))w.push(k);}diffs.push(f.id+'('+w.join(',')+')');}}
// a cell alone against the same cell in a 3×3: the placement must not read the neighbours (DESIGN Determinism). A difference only in aCur (the lean
// to the current, read through steadyOf) is the current's field reading a neighbour's grid — cosmetic; a matrix difference is a placement that read one.
ok(diffs.every(d=>!d.slice(d.indexOf('(')+1,-1).split(',').some(k=>k==='m'||k==='v')),'loaded alone, its blocks match: '+sameA+' same, '+diffA+' different'+(diffs.length?' — '+diffs.join(' '):''));
// by sight (v11.52.1; v11.125 by flags): every cell seen, then the middle hidden, then a corner — each change writing only that cell's flags,
// no instance moved — then the pools still long enough to pack (the seen blocks first), then all back
X.POOL_TILE.on=false; // the cells' sight as v11.125 had it: the tiles' own test is checked below
X.worldClear();for(const [i,j] of cells)X.loadChunkNow(i,j);const all=[...X.chunks.values()];for(const ch of all){ch.group.visible=true;ch.near=true;}X.poolCull(0);
const snap=()=>{const L=[];for(const ch of all)for(const P of ch.pooled)L.push([P.f,ch,blockOf(P.f,ch)]);return L;};const s0=snap();
const ATTRS=['aVar','aCur','aTide'];
function sent(){ // the ranges pending upload, by attribute, then cleared as three's upload would
  const r={data:0,hide:0};for(const P of X.POOLS.values()){const L=[[P.im.instanceMatrix,'data'],[P.geo.attributes.aHide,'hide']];if(P.im.instanceColor.updateRange)L.push([P.im.instanceColor,'data']);for(const a of ATTRS)if(P.geo.attributes[a])L.push([P.geo.attributes[a],'data']);
    for(const [a,k] of L){const u=a.updateRange;if(u&&u.count>0){r[k]+=u.count*4;u.count=-1;u.offset=0;}}}return r;}
const starts=()=>{const m=new Map();for(const P of X.POOLS.values())for(const b of P.blocks)m.set(b,b.start);return m;};
sent();check('every cell in view');ok([...X.POOLS.values()].every(P=>P.nVis===P.n&&P.nDraw===P.n),'every block seen: nVis = nDraw = n');
X.POOL_BUSY.on=false; // these are of a camera that has only just turned, and what is packed in motion has its own below: a coast's boulders have so many cones that two cells of them out of sight pass its `min` (v11.NNN)
const m5=X.chunks.get(X.ckey(ci,cj)),st0=starts();let mb=0;for(const P of m5.pooled)for(const b of P.blocks)if(b.ch===m5)mb+=b.count*4;
m5.group.visible=false;X.poolCull(0);check('the middle cell out of view');let u=sent();
ok([...X.POOLS.values()].every(P=>P.blocks.every(b=>(b.ch!==m5)===b.vis)),'only the middle cell\'s blocks hidden');
ok(u.data===0&&u.hide===mb&&[...st0].every(([b,s])=>b.start===s),'nothing moved: '+u.data+' bytes of instance data and '+u.hide+' of flags sent (its blocks\' '+mb+'), every block where it was');
ok(s0.every(([f,ch,b])=>same(b,blockOf(f,ch))),'every block\'s data intact');
const c5=all.find(ch=>ch!==m5);c5.near=false;X.poolCull(0);check('a corner cell past FLORA_FAR too');u=sent();ok(u.data===0&&s0.every(([f,ch,b])=>same(b,blockOf(f,ch))),'intact again, '+u.hide+' bytes of flags sent');
X.POOL_BUSY.on=true;
// in motion (v11.310, POOL_BUSY): a pool whose hidden vertices pass `min` is packed though its flags have not stood still (dt 0: never calm), one a frame,
// the bytes sent what poolPackBytes said, and no pack over `cap`
{const B=X.POOL_BUSY,m0=B.min,c0=B.cap;B.min=1;let packs=0,bad=[];
  for(let f=0;f<6;f++){const want=new Map();for(const P of X.POOLS.values())want.set(P,X.poolPackBytes(P));const st=starts();X.poolCull(0);const u=sent();
    const moved=[...X.POOLS.values()].filter(P=>P.blocks.some(b=>b.start!==st.get(b)));if(moved.length>1)bad.push('frame '+f+': '+moved.length+' pools packed');
    if(moved.length===1){packs++;const w=want.get(moved[0]);if(u.data+u.hide!==w)bad.push(moved[0].f.id+': sent '+(u.data+u.hide)+' bytes, poolPackBytes '+w);if(w>B.cap)bad.push(moved[0].f.id+': '+w+' bytes over the cap');}}
  B.cap=0;const st=starts();X.poolCull(0);const none=[...X.POOLS.values()].every(P=>P.blocks.every(b=>b.start===st.get(b)));sent();B.min=m0;B.cap=c0;
  ok(packs>0&&bad.length===0&&none,'in motion: '+packs+' pools packed one a frame, each sending what poolPackBytes said; none over a cap of 0'+(bad.length?' — '+bad.slice(0,3).join('; '):''));
  ok(s0.every(([f,ch,b])=>same(b,blockOf(f,ch))),'every block\'s data intact after packing in motion');}
// still: the pools pack one a frame once POOL_CALM has passed with an eighth of the draw hidden
let frames=0;for(;frames<200;frames++){X.poolCull(0.05);if([...X.POOLS.values()].every(P=>(P.nDraw-P.nVis)*8<=P.nDraw))break;}check('the pools still, packed');
ok([...X.POOLS.values()].every(P=>{let hid=false;for(const b of P.blocks){if(!b.vis)hid=true;else if(hid&&(P.nDraw-P.nVis)*8>P.nDraw)return false;}return true;}),'after '+frames+' frames every pool draws at most an eighth hidden: '+[...X.POOLS.values()].reduce((n,P)=>n+P.nDraw-P.nVis,0)+' hidden instances drawn, '+[...X.POOLS.values()].reduce((n,P)=>n+P.nVis,0)+' seen');
ok(s0.every(([f,ch,b])=>same(b,blockOf(f,ch))),'every block\'s data intact after the packing');sent();
m5.group.visible=true;c5.near=true;X.poolCull(0);check('all back in view');u=sent();ok([...X.POOLS.values()].every(P=>P.nVis===P.n&&P.nDraw===P.n)&&s0.every(([f,ch,b])=>same(b,blockOf(f,ch)))&&u.data===0,'all seen again, data intact, '+u.hide+' bytes of flags sent');
X.POOL_TILE.on=true;
// the tiles (v11.212): each cell's block in K×K (v11.300: K the pool's own, kf for a mesh cut within POOL_TILE.fine), in tile order, every instance inside its tile and its sphere, the rng's order kept within a tile, and
// no instance within its pool's reach ever hidden by its tile (the stub has no frustum: the reach is the part checked here; the view's is the browser's)
{let bad=[],nb=0,inst=0;const ks=new Set();
  for(const P of X.POOLS.values()){const K=P.tk,M=P.im.instanceMatrix.array,ox=X.ORIGIN.x,oz=X.ORIGIN.z;ks.add(K);if(K!==(X.cutFarOf(P.mat)<=X.POOL_TILE.fine?X.POOL_TILE.kf:X.POOL_TILE.k))bad.push(P.f.id+': tiles of '+K+' for a cut at '+X.cutFarOf(P.mat));
    for(const b of P.blocks){nb++;const ch=b.ch;for(let k=b.start;k<b.start+b.count;k++){inst++;const x=M[k*16+12]+ox,y=M[k*16+13],z=M[k*16+14]+oz;
      const ti=Math.min(K-1,Math.max(0,Math.floor((x-ch.x0)/X.CELL*K))),tj=Math.min(K-1,Math.max(0,Math.floor((z-ch.z0)/X.CELL*K)));if(tj*K+ti!==b.t){bad.push(P.f.id+': an instance outside its tile');break;}
      if(Math.hypot(x-b.x,y-b.y,z-b.z)>b.e+1e-3){bad.push(P.f.id+': an instance outside its sphere');break;}}}}
  ok(bad.length===0&&ks.size===2,'every instance in its tile and its sphere, the tiles '+[...ks].join(' and ')+' a side by the pool\'s cut (v11.300): '+nb+' blocks, '+inst+' instances'+(bad.length?' — '+bad.slice(0,3).join('; '):''));}
{const P=[...X.POOLS.values()].sort((a,b)=>b.n-a.n)[0],ch=[...X.chunks.values()][4],bs=P.blocks.filter(b=>b.ch===ch);
  ok(bs.length>1&&bs.every((b,i)=>i===0||b.t>bs[i-1].t),'a cell\'s blocks in a pool: '+bs.length+' tiles of '+P.f.id+', in tile order as written');}
{const all=[...X.chunks.values()];for(const ch of all){ch.group.visible=true;ch.near=true;}const c=X.camera.position,keep=c.clone();
  let lost=0,hid=0,checked=0;for(const at of [[0,0],[300,0],[-250,180],[0,-320]]){const ch0=all[4];c.set(ch0.cx+at[0],-10,ch0.cz+at[1]);X.poolCull(0);
    for(const P of X.POOLS.values()){const R=X.poolFar(P),M=P.im.instanceMatrix.array,ox=X.ORIGIN.x,oz=X.ORIGIN.z;
      for(const b of P.blocks){if(b.vis)continue;hid++;for(let k=b.start;k<b.start+b.count;k++){checked++;if(Math.hypot(M[k*16+12]+ox-c.x,M[k*16+13]-c.y,M[k*16+14]+oz-c.z)<=R)lost++;}}}}
  c.copy(keep);X.poolCull(0);
  ok(hid>0&&lost===0,'past the reach: '+hid+' tiles hidden from four places, '+checked+' instances in them, none within the reach of any mesh drawing its pool — its far copy\'s too (lost: '+lost+')');}
// growth: a 5×5 forces some pools past their first capacity (12 cells' worth); nothing lost on the way
const caps=new Map();for(const P of X.POOLS.values())caps.set(P.f,P.cap);
X.worldClear();for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const i=ci+di,j=cj+dj;if(i>=0&&j>=0&&i<X.NCELL&&j<X.NCELL)X.loadChunkNow(i,j);}
check('a 5×5 loaded');let grew=0;for(const P of X.POOLS.values())if(P.cap>(caps.get(P.f)||0))grew++;console.log('  pools that grew: '+grew+' of '+X.POOLS.size);
const mid4=X.chunks.get(X.ckey(ci,cj));let sameG=0,diffG=0;for(const [f,b] of before){if(same(b,blockOf(f,mid4)))sameG++;else diffG++;}ok(diffG===0,'the middle cell\'s blocks intact across the growth: '+sameG+' same, '+diffG+' different');
const st=X.poolStats();console.log('  the 5×5: '+st.draws+' pool draws for '+st.inst+' instances; per cell it was '+[...X.chunks.values()].reduce((n,ch)=>n+ch.pooled.length,0)+' meshes');
X.worldClear();
// v11.234: the tidewood grows in stands (FLORA `stand`), so the far copy's mirror (v11.188, TREE_LOD) is checked at one (test/places.js tidewood;
// to v11.279 on the giant's south-west shore). (Its reach is the copy's, which has no cut, so no tile of it is ever hidden by distance.)
// v11.457: the tidewood is on the bench (flora.js BENCH): none grows, near or far, where its best stand was; and it is asked for here at its old number, so what is on the bench still works the day it comes back
{const si=X.cellOf(PL.tidewood[0]),sj=X.cellOf(PL.tidewood[1]),tw=X.FLORA.find(e=>e.id==='tidetree'),load=()=>{for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)X.loadChunkNow(si+di,sj+dj);},far=()=>{X.impCache.clear();let n=0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const g=X.impostorsGen(si+di,sj+dj,99);let r=g.next();while(!r.done)r=g.next();n+=r.value.filter(e=>X.FAR_IMP[e.si].f===tw).length;}X.impCache.clear();return n;};
  load();const near0=[...X.POOLS.values()].filter(P=>P.f===tw).reduce((n,P)=>n+P.n,0),far0=far();X.worldClear();tw.per=150;const far1=far();ok(tw&&near0===0&&far0===0&&far1>0,'the tidewood is on the bench: '+near0+' trees and '+far0+' far copies where its best stand was; asked for, '+far1+' far copies');
  load();check('a 3×3 at a tidewood stand loaded');
  const L=[...X.POOLS.values()].filter(P=>P.lod&&P.n>0);ok(L.length>0&&L.every(P=>P.lod.instanceMatrix===P.im.instanceMatrix&&P.lod.instanceColor===P.im.instanceColor&&P.lod.geometry.attributes.aHide===P.geo.attributes.aHide&&P.lod.geometry.attributes.aVar===P.geo.attributes.aVar),'the far copy\'s mirror (v11.188) on its pool\'s own buffers: '+L.map(P=>P.f.id+' '+P.n).join(' '));
  X.worldClear();tw.per=0;}
// v11.120 (analysis_flora_diversity §5.7): the storm clearings — a mosaic of patch ages over the exposed shallows (grow.js distAge), each
// species back at its own pace (`succ`): the reef's polyps last, the canopy after its young, the turfs and crusts at once
{const f=new Float32Array(9),F=id=>X.FLORA.find(e=>e.id===id);let n=0,cl=0,deep=1,calm=1;
  const [SX,SZ]=PL.stage,[FX,FZ]=[1926,1569]; // v11.280: the stage's 3 km square (ours' to v11.279), and the fresh clearing nearest it (v11.286: the stage moved; (2353, 1658) to v11.285)
  for(let x=SX-1500;x<SX+1500;x+=20)for(let z=SZ-1500;z<SZ+1500;z+=20){const h=X.sample(x,z,f).h;if(h<-60)deep=Math.min(deep,X.distAge(x,z,f[X.FI.expo],h));if(f[X.FI.expo]<0.25&&h<-3)calm=Math.min(calm,X.distAge(x,z,f[X.FI.expo],h));
    if(h<-35||h>-3||f[X.FI.expo]<0.3||f[X.FI.sub]<0.5)continue;n++;if(X.distAge(x,z,f[X.FI.expo],h)<0.999)cl++;}
  const fresh=X.distAge(FX,FZ,X.sample(FX,FZ,f)&&f[X.FI.expo],X.sample(FX,FZ).h);
  ok(deep===1&&calm===1&&cl>0.1*n&&cl<0.4*n&&fresh<0.05,`the clearings: ${(100*cl/n).toFixed(0)}% of the stage's exposed hard shallows (${n} places at 20 m; ours' were 23% of 410 to v11.279, and the found places near the stage run 24–35%: m168's shallows are more exposed hard ground, so the band is 10–40), none below the storms' reach or in calm water, a fresh one at (${FX}, ${FZ}) by the stage (age ${fresh.toFixed(2)})`);
  const lo=id=>F(id)&&F(id).succ?F(id).succ[0]:null;
  ok(['table','horn','dome','bommie'].every(id=>lo(id)>=0.5)&&lo('stipe')>=0.25&&lo('stipe')<0.5&&lo('stipeling')<lo('stipe')&&lo('chain')<0.15&&lo('turf')===null&&lo('limerind')===null,`back in order: the polyps at ${['table','horn','dome','bommie'].map(lo).join('/')}, the canopy ${lo('stipe')}, its young ${lo('stipeling')}, the lime chain ${lo('chain')}; the turf and the lime rind at once`);}
console.log(fails?'\nFAIL '+fails:'\nALL OK');process.exit(fails?1:0);
