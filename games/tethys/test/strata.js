// test/strata.js — the wet forest's strata in the world (v11.304, LAND.md decided 14; flora.js fanTreeB, coatB, climbJB, climbRB, fixerB, pagodaHost;
// world.js woodForm's form 3; chunks.js woodRiders). 1. Over the world on a 300 m lattice: the pale emergent (form 3) only where the pagoda's emergent
// could stand — on young ground (none past the development's fix.dv[1]), none in the cloud band's core, a few in a hundred of the wooded points; its
// parasol (k 0) the drier, more exposed places' (its share higher in the drier half), and about a quarter the young one (k 2). 2. The builders: each in
// its triangle band (the stub's count when it was made, ±40%); every variant of the trunked fan the same count (a pulled species draws each at its
// heaviest's); a rider rides its host — the coat's points on the pagoda's trunk or limbs, a climber's on its trunk below the crown. 3. The near at the
// wet forest (tp(-500,0)): every rider on a pagoda of its own variant, at that tree's matrix to the bit; no tree with two coats or two climbers; most
// trees coated there (the rain index is high); the trunked fans under the roof, none standing in a pagoda's trunk. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__W={sample,sampleH,woodAt,woodPick,_wd,FI,NF,WX0,WX1,WZ0,WZ1,FLORA_BY_ID,WOOD_FORMS,RIDE_F,WOOD_FORM,POOLS,ORIGIN,player,cellsAround,dispY,merge,mulberry,hashStr,fanTreeB,coatB,climbJB,climbRB,fixerB,pagodaHost,RIDE,tp:(x,z)=>{player.pos.set(x,dispY,z);cellsAround();}};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-strata-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const X=global.__W;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('strata: the wet forest\'s strata in the world');
const F=new Float32Array(X.NF),O=new Float32Array(4),FX=X.WOOD_FORM.fix;
const slope=(x,z)=>Math.hypot((X.sampleH(x+4,z)-X.sampleH(x-4,z))/8,(X.sampleH(x,z+4)-X.sampleH(x,z-4))/8);
// 1. the pale emergent over the world
{let n=0,nf=0,old=0,cl=0;const v=[0,0,0],half=[[0,0],[0,0]],dr=[];
  for(let x=X.WX0;x<X.WX1;x+=300)for(let z=X.WZ0;z<X.WZ1;z+=300){if(X.sampleH(x,z)<4)continue;const h=X.sample(x,z,F).h,c=X.woodAt(x,z,h,slope(x,z),F,O,0);if(c<0.3)continue;
    const W=X.woodPick(X.WOOD_FORMS[0],Math.floor(x/215),Math.floor(z/215),n++,X._wd.c,F[X.FI.rel]);if(W.form!==3)continue;
    nf++;v[W.v]++;if(X._wd.dev>FX.dv[1])old++;if(X._wd.cl>FX.cl[1])cl++;if(W.v<2)dr.push([X._wd.dry,W.v]);}
  dr.sort((a,b)=>a[0]-b[0]);dr.forEach((d,i)=>{const H=half[i<dr.length/2?0:1];H[0]++;if(d[1]===0)H[1]++;});const ps=half.map(H=>H[1]/Math.max(1,H[0]));
  ok(nf>n*0.005&&nf<n*0.05&&old===0&&cl===0,nf+' pale emergents of '+n+' wooded points ('+(nf/n*100).toFixed(1)+'%) ['+old+' old, '+cl+' cloud], none on ground past the development '+FX.dv[1]+' nor in the cloud band\'s core');
  ok(v[0]>0&&v[1]>0&&ps[1]>ps[0]&&Math.abs(v[2]/nf-FX.young)<0.1,'its crowns: '+v[0]+' parasols, '+v[1]+' billowed, '+v[2]+' young; the parasol '+(ps[0]*100).toFixed(0)+'% of the wetter half, '+(ps[1]*100).toFixed(0)+'% of the drier');}
// 2. the builders
const tris=P=>X.merge(P).attributes.position.count/3,vtris=id=>{const a=X.FLORA_BY_ID[id].geo.attributes.vid.array,c=[0,0,0];for(let i=0;i<a.length;i++)c[a[i]]++;return c.map(k=>Math.round(k/3));};
{const B=[['fixer',[2151,2441,1493]],['fantree',[178,178,178]],['coat',[190,238,432]],['coatt',[292,346,598]],['climbj',[437,565,682]],['climbr',[475,567,658]]],bad=[];
  for(const [id,t] of B){const c=vtris(id);c.forEach((k,i)=>{if(k<t[i]*0.6||k>t[i]*1.4)bad.push(id+' '+i+': '+k+' (~'+t[i]+')');});}
  const ft=vtris('fantree');ok(bad.length===0&&ft[0]===ft[1]&&ft[1]===ft[2],'every builder in its band'+(bad.length?': '+bad.join(', '):'')+'; the trunked fan '+ft.join(' / ')+' a variant');}
{const near=(H,p)=>{let d=1e9;const seg=(a,b,r)=>{const ab=b.clone().sub(a),t=Math.max(0,Math.min(1,p.clone().sub(a).dot(ab)/ab.lengthSq())),q=a.clone().add(ab.multiplyScalar(t));d=Math.min(d,q.distanceTo(p)-r);};
    for(let i=0;i<H.T.length-1;i++)seg(H.T[i].p,H.T[i+1].p,H.T[i].r);for(const s of H.B)seg(s.a,s.b,s.r0);return d;};
  const out=[];for(let k=0;k<3;k++){const H=X.pagodaHost(k),top=H.T[H.T.length-1].p.y;
    for(const [id,P,lim,trunk] of [['coat',X.coatB(X.mulberry(5+k),k,1).P,1.2,false],['root-climber',X.climbJB(X.mulberry(6+k),k).P,0.7,true],['rosette climber',X.climbRB(X.mulberry(7+k),k).P,1.6,true]]){
      const a=X.merge(P).attributes.position.array;let w=0,m=0;const V=new (global.THREE.Vector3)();
      for(let i=0;i<a.length;i+=3){V.set(a[i],a[i+1],a[i+2]);if(trunk&&a[i+1]>top*X.RIDE.top[k]-0.5)continue;m++;if(near(trunk?{T:H.T,B:[]}:H,V)<lim)w++;}
      out.push([id+' on k '+k,w/Math.max(1,m)]);}}
  ok(out.every(o=>o[1]>0.9),'the riders on their hosts: '+out.map(o=>o[0]+' '+(o[1]*100).toFixed(0)+'%').join(', ')+' of their points within reach of the pagoda\'s trunk (or limbs, the coat\'s) below the crown');}
// 3. the near at the wet forest
X.tp(-500,0);__step(200);
{const P0=X.POOLS.get(X.WOOD_FORMS[0]),M0=P0.im.instanceMatrix.array,V0=P0.geo.attributes.aVar.array,trees=new Map();
  for(const b of P0.blocks)for(let n=b.start;n<b.start+b.count;n++)trees.set((M0[n*16+12]).toFixed(4)+','+(M0[n*16+14]).toFixed(4),{n:n,v:V0[n],coat:0,climb:0});
  let rid=0,bad=0;const per=[0,0,0,0];
  X.RIDE_F.forEach((f,k)=>{const P=X.POOLS.get(f);if(!P)return;const M=P.im.instanceMatrix.array,V=P.geo.attributes.aVar.array;
    for(const b of P.blocks)for(let n=b.start;n<b.start+b.count;n++){rid++;per[k]++;const t=trees.get((M[n*16+12]).toFixed(4)+','+(M[n*16+14]).toFixed(4));
      if(!t||t.v!==V[n]){bad++;continue;}for(let e=0;e<16;e++)if(M[n*16+e]!==M0[t.n*16+e]){bad++;break;}if(k<2)t.coat++;else t.climb++;}});
  let two=0;for(const t of trees.values())if(t.coat>1||t.climb>1)two++;
  ok(rid>trees.size*0.5&&bad===0&&two===0&&per[0]+per[1]>trees.size*0.6,rid+' riders on '+trees.size+' pagodas ('+per[0]+' coats, '+per[1]+' thick, '+per[2]+' root-climbers, '+per[3]+' rosette climbers): each on a pagoda of its own variant at its matrix to the bit, none twice on one tree');
  const PF=X.POOLS.get(X.FLORA_BY_ID.fantree);let nf=0,inside=0;
  if(PF){const M=PF.im.instanceMatrix.array;const trunks=[...trees.values()].map(t=>[M0[t.n*16+12],M0[t.n*16+14],Math.hypot(M0[t.n*16],M0[t.n*16+1],M0[t.n*16+2])]);
    for(const b of PF.blocks)for(let n=b.start;n<b.start+b.count;n++){nf++;const x=M[n*16+12],z=M[n*16+14];for(const T of trunks)if(Math.hypot(x-T[0],z-T[1])<0.4*T[2]){inside++;break;}}}
  ok(nf>trees.size*0.2&&inside===0,nf+' trunked fans round it, none standing in a pagoda\'s trunk');}
log(fails?'strata: '+fails+' FAILED':'strata: ok');process.exit(fails?1:0);
