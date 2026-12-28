// test/farlod.js — the kits' light copies (v11.285; far.js farLod, BIG_LOD; flora.js ROCK_LITE, rockGeo `lite`): the whole game against the stub
// on m168's young fan (seed 32: its crags and slabs at −145 m), the regions round it built, the camera swum 600 m down it and back, then held
// (cullFar a frame). After every frame, for
// every region in sight that has kits: packed (none left as built); each kit's two meshes hold every instance once between them, the whole one
// [0, count) and the copy [0, count), each instance's colour still its own; the whole one only within BIG_LOD + BIG_LOD_STEP of the camera, the
// copy only past BIG_LOD − BIG_LOD_STEP (the pack's own place is at most BIG_LOD_STEP behind); a mesh shown only when it holds any. And the
// copies themselves: every kit has one, 0.6 of its triangles, the same bounds; and all loose rock is cut, a triangle its own corners and one shade (v11.435). The picture is test/fill.js's (CHANGELOG v11.285). In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__L={farList,camera,player,cellsAround,cullFar,BIG_LOD,BIG_LOD_STEP,ROCK_LITE,FLORA,MATROCK,tp:(x,z)=>{player.pos.set(x,dispY,z);cellsAround();}};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-farlod-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};process.env.PICK='1';require('./stub.js');require(tmp);console.log=log;
const X=global.__L;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('farlod: the kits\' light copies');
// the copies: one for every kit a structure entry draws, a pentagon a face: 36 of its 60 triangles a lump, its bounds to 5 cm in a kit 4 m across (3 to v11.398: a face's middle, which the pentagon has not, stands out a little since the rocks are worn round)
{const tri=g=>g.attributes.position.count/3,bb=g=>{const a=g.attributes.position.array,b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=0;i<a.length;i+=3)for(let c=0;c<3;c++){b[c]=Math.min(b[c],a[i+c]);b[c+3]=Math.max(b[c+3],a[i+c]);}return b;};
  const kits=new Set(X.FLORA.filter(f=>f.big&&f.lumps&&f.lumps.length>=7).map(f=>f.geo));let bad=[];
  for(const g of kits){const l=X.ROCK_LITE.get(g);if(!l){bad.push('a kit of '+tri(g)+' with none');continue;}const r=tri(l)/tri(g),A=bb(g),B=bb(l);
    if(Math.abs(r-0.6)>1e-9)bad.push(tri(g)+' → '+tri(l));if(A.some((v,k)=>Math.abs(v-B[k])>0.05))bad.push('bounds '+A.map(v=>v.toFixed(2))+' against '+B.map(v=>v.toFixed(2)));}
  ok(kits.size>=4&&bad.length===0,kits.size+' kits, each with a copy of 0.6 of its triangles and its bounds'+(bad.length?' — '+bad.join('; '):''));
  // cut, not smooth (v11.435): every loose rock's shape and its copy, each triangle with corners of its own and one shade. Its normal is its
  // corners' then (three's computeVertexNormals over what shares nothing; the stub has none to read). Smoothing shares the shade with it
  const all=new Set(X.FLORA.filter(f=>f.mat===X.MATROCK).map(f=>f.geo));for(const g of [...all])if(X.ROCK_LITE.has(g))all.add(X.ROCK_LITE.get(g));let soft=0,n=0,tinted=0;
  for(const g of all){const c=g.attributes.color.array;if(g.index)soft++;for(let t=0;t<c.length;t+=9){n++;if(c[t]!==c[0])tinted++;for(let q=3;q<9;q++)if(c[t+q]!==c[t+q%3]){soft++;break;}}}
  ok(all.size>=8&&soft===0&&tinted>0.9*n,all.size+' shapes of loose rock, '+n+' triangles, each its own corners and one shade'+(soft?' — '+soft+' are not':''));}
const FX=-30250,FZ=-3500; // m168's young fan where the chute's rubble meets it (CHANGELOG v11.284), −145 m
X.tp(FX,FZ);__step(400);
let bad=[],frames=0,nearSeen=0,farSeen=0,regs=0;const L2=X.BIG_LOD+X.BIG_LOD_STEP,L1=X.BIG_LOD-X.BIG_LOD_STEP;
function check(tag){const c=X.camera.position;
  for(const reg of X.farList){if(!reg.group.visible||!reg.lods.length)continue;regs++;if(reg.lodAll===-1){bad.push(tag+': a region in sight not packed');continue;}
    const gx=reg.group.position.x,gz=reg.group.position.z;
    for(const L of reg.lods){const seen=new Map();for(let i=0;i<L.n;i++)seen.set(L.mats[i*16+12].toFixed(3)+','+L.mats[i*16+13].toFixed(3)+','+L.mats[i*16+14].toFixed(3),i);
      let drawn=0;
      for(const [M,near] of [[L.im,true],[L.il,false]]){const A=M.instanceMatrix.array,Cc=M.instanceColor.array;if(M.visible!==(M.count>0))bad.push(tag+': a mesh of '+M.count+' '+(M.visible?'shown':'hidden'));
        for(let k=0;k<M.count;k++){const key=A[k*16+12].toFixed(3)+','+A[k*16+13].toFixed(3)+','+A[k*16+14].toFixed(3),i=seen.get(key);if(i===undefined){bad.push(tag+': an instance not the region\'s');break;}seen.delete(key);drawn++;
          if(Cc[k*3]!==L.cols[i*3]||Cc[k*3+1]!==L.cols[i*3+1]||Cc[k*3+2]!==L.cols[i*3+2]){bad.push(tag+': a colour not its own');break;}
          const d=Math.hypot(A[k*16+12]+gx-c.x,A[k*16+13]-c.y,A[k*16+14]+gz-c.z);
          if(near){nearSeen++;if(d>=L2){bad.push(tag+': whole at '+d.toFixed(0)+' m');break;}}else{farSeen++;if(d<=L1){bad.push(tag+': the copy at '+d.toFixed(0)+' m');break;}}}}
      if(drawn!==L.n)bad.push(tag+': '+drawn+' drawn of '+L.n);}}}
// the camera swum west-south-west down the fan at −140 and back, then held still: cullFar a frame (the stub's frustum takes every region; the
// regions built round the place at the start reach past the swim's end)
const path_=[];for(let i=0;i<=60;i++)path_.push([FX-i*9,FZ+i*4]);for(let i=60;i>=0;i--)path_.push([FX-i*9,FZ+i*4]);
for(const [x,z] of path_){X.camera.position.set(x,-140,z);X.cullFar();frames++;check('frame '+frames);}
for(let i=0;i<30;i++){X.cullFar();frames++;check('still '+i);}
ok(bad.length===0,frames+' frames swum and held over the fan: every region in sight packed, every instance drawn once, by the whole kit within '+L2+' m and its copy past '+L1+' m, its own colour; a mesh shown only with instances'+(bad.length?' — '+bad.slice(0,4).join('; '):''));
ok(nearSeen>0&&farSeen>nearSeen&&regs>0,'both drew: '+nearSeen+' whole and '+farSeen+' copies over '+regs+' region-frames');
log(fails?'farlod: '+fails+' FAILED':'farlod: ok');process.exit(fails?1:0);
