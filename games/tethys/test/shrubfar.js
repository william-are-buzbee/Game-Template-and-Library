// test/shrubfar.js — the far ground plants (v11.347, LAND.md decided 22, "The far shrubs"; far.js SHRUB, shrubsGen, shrubPack; scene.js SHRUB_FAR,
// MATSHR): the whole game against the stub on a dry plain of tussock, fan brake, scrub and fan trees (−32351, −18900; its cells loaded, its regions
// built; (−32351, −17900) to v11.394, half of it now a wall's foot: m168's west wall has moved, world.js scarWan). 1. The copies stand as densely as the near plants they stand for: in the loaded cells, each species' copies times its thinning against its
// near pool's count, within 20%. 2. Each cell's run is sorted by its hash (the pack takes a prefix). 3. A region built again makes the same copies, float for float.
// 4. The pack holds every copy the shader keeps (MATSHR: grown in past its own near distance, under the share (d0/d)², short of the end), from the
// ground and from 300 m up, and still after the camera moves up to a step without a repack. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__L={POOLS,farList,regions,ckey,genRegion,dropRegion,SHR,SHRUB,SHRUB_REC,SHRUB_FAR,shrubPack,camera,player,dispY,cellsAround,sampleH,FR,tp:(x,z)=>{player.pos.set(x,dispY,z);cellsAround();}};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-shrubfar-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};process.env.PICK='1';require('./stub.js');require(tmp);console.log=log;
const X=global.__L,R=X.SHRUB_REC,S=X.SHRUB_FAR;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('shrubfar: the far ground plants');
const PX=-32351,PZ=-18900;X.tp(PX,PZ);__step(400);
const spOf=(a,o)=>X.SHRUB.filter(sp=>Math.abs(sp.near[0]-a[o+12])<1e-3&&Math.abs(sp.near[1]-a[o+13])<1e-3); // the species sharing a cut (the tussock and the brake)
// 1. density: the loaded cells' copies, by the cut they share, times their thinning, against the near pools
{const loaded=new Set(),near=new Map();
  for(const P of X.POOLS.values()){if(!P.f||!X.SHRUB.some(sp=>sp.f===P.f))continue;for(const b of P.blocks){loaded.add(b.ch.i+','+b.ch.j);const k=X.SHRUB.find(sp=>sp.f===P.f).near.join(',');near.set(k,(near.get(k)||0)+b.count);}}
  const far=new Map();
  for(const reg of X.farList){if(!reg.sh)continue;for(let k=0;k<X.FR*X.FR;k++){const rg=reg.sh.ranges[k];if(!rg||!loaded.has((reg.ci0+k%X.FR)+','+(reg.cj0+(k/X.FR|0))))continue;
    for(let e=rg[0];e<rg[0]+rg[1];e++){const L=spOf(reg.sh.a,e*R),key=L[0].near.join(',');far.set(key,(far.get(key)||0)+(L[0].thin||1));}}}
  const rows=[...near.keys()].map(k=>[k,near.get(k),far.get(k)||0]);
  ok(loaded.size>=9&&rows.length>=3&&rows.every(r=>r[1]>100&&Math.abs(r[2]/r[1]-1)<0.2),'in '+loaded.size+' loaded cells, each cut\'s copies (times their thinning) within 20% of the near plants they stand for (the fan tree\'s +15%: the near one\'s clearOf, not modelled): '+rows.map(r=>'cut ['+r[0]+'] '+r[1]+' near, '+r[2]+' far').join('; '));}
// 2. each cell's run sorted by hash, every copy's fields sane
{let n=0,bad=0,regs=0;for(const reg of X.farList){if(!reg.sh)continue;regs++;const a=reg.sh.a;for(const rg of reg.sh.ranges){if(!rg)continue;
    for(let e=rg[0];e<rg[0]+rg[1];e++){n++;const o=e*R;if(e>rg[0]&&a[o+11]<a[o-R+11])bad++;if(!(a[o+5]>0&&a[o+7]>0&&a[o+4]<a[o+5]&&a[o+11]>=0&&a[o+11]<1&&a[o+12]>0))bad++;}}}
  ok(regs>=9&&n>10000&&bad===0,n+' copies over '+regs+' regions, each cell\'s run sorted by hash, every copy with a height, a reach, its ring under its apex and a cut ('+bad+' not)');}
// 3. a region built again: the same copies
{const reg=X.farList.find(r=>r.sh&&r.sh.n>500),ri=reg.ri,rj=reg.rj,a0=reg.sh.a.slice(),r0=JSON.stringify(reg.sh.ranges);X.dropRegion(reg);
  const g=X.genRegion(ri,rj);while(!g.next().done);const re=X.regions.get(X.ckey(ri,rj));
  let same=!!(re&&re.sh)&&re.sh.a.length===a0.length&&JSON.stringify(re.sh.ranges)===r0;if(same)for(let i=0;i<a0.length;i++)if(a0[i]!==re.sh.a[i]){same=false;break;}
  ok(same,'region ('+ri+', '+rj+') dropped and built again: its '+(a0.length/R)+' copies the same, float for float');}
// 4. the pack against the shader's own rule
function kept(a,o,c){const dx=a[o]-c.x,dy=a[o+1]-c.y,dz=a[o+2]-c.z,ld=Math.max(Math.sqrt(dx*dx+dy*dy+dz*dz),1),hh=a[o+11],nc=a[o+12]+(a[o+13]-a[o+12])*((hh*61.7)%1);let k=Math.min(1,S.d0/ld);k*=k;
  return ld>=nc&&hh<k&&ld<S.end[1];}
function check(tag,c){const P=X.SHR.im,M=P?P.instanceMatrix.array:null,A=P?P.geometry.attributes.aShr.array:null,ox=X.SHR.group.position.x,oz=X.SHR.group.position.z,have=new Set();
  for(let n=0;n<X.SHR.n;n++)have.add(Math.round((M[n*16+12]+ox)*100)+','+Math.round((M[n*16+14]+oz)*100)+','+A[n*4].toFixed(5));
  let want=0,miss=0;for(const reg of X.farList){if(!reg.sh)continue;const a=reg.sh.a;for(let e=0;e<reg.sh.n;e++){const o=e*R;if(!kept(a,o,c))continue;want++;if(!have.has(Math.round(a[o]*100)+','+Math.round(a[o+2]*100)+','+a[o+11].toFixed(5)))miss++;}}
  return {want,miss,n:X.SHR.n};}
{const g=X.sampleH(PX,PZ),out=[];let bad=0;
  for(const [tag,h] of [['the ground',2],['300 m up',300]]){const c=X.camera.position;c.set(PX,g+h,PZ);X.camera.updateMatrixWorld();const t=process.hrtime.bigint();X.shrubPack();const ms=Number(process.hrtime.bigint()-t)/1e6;
    const r0=check(tag,c);c.set(PX+S.step*0.6,g+h+S.step*0.3,PZ-S.step*0.6);X.camera.updateMatrixWorld();X.shrubPack();const r1=check(tag+', moved',c);
    if(r0.want<200||r0.miss||r1.miss||r1.n!==r0.n||r0.n>r0.want*4)bad++;out.push(tag+': '+r0.want+' kept, '+r0.miss+' missing, '+r0.n+' packed in '+ms.toFixed(1)+' ms; moved '+(S.step*0.9).toFixed(0)+' m, '+r1.want+' kept, '+r1.miss+' missing, no repack');}
  ok(bad===0,'the pack holds every copy the shader keeps, and no more than four times as many — '+out.join('; '));}
log(fails?'shrubfar: '+fails+' FAILED':'shrubfar: ok');process.exit(fails?1:0);
