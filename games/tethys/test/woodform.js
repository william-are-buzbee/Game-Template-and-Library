// test/woodform.js — the wood's forms by place (v11.298, LAND.md "The forms' places"; world.js woodForm, woodSite, woodSitesIn, woodClear; chunks.js
// woodPick, woodPlace). 1. Over the world on a 500 m lattice, every wooded point's tree: the pagoda where it is wet (over 85% under woodAt's dryness 0.2),
// the candelabra where it is dry (over 85% over 0.8), the pagoda's share falling with the dryness; within the candelabra the short wide one (k 2) only
// where it is dry (none under 0.5) and the most of them over 0.8. 2. The colonnades' sites over the world: a few hundred, each where its gates say (warm,
// wet, wooded, on old ground, level under its crown), its variant by its reach, wider than it is scaled up; the same asked again with the cache cleared.
// 3. The near at the widest site: the colonnade in its pool where its site is, as the site says, and no pagoda or candelabra within its reach. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__W={sample,sampleH,woodAt,woodPick,woodSite,woodSitesIn,_wd,FI,NF,WX0,WX1,WZ0,WZ1,FLORA_BY_ID,WOOD_FORMS,WOOD_F,WOOD_SITE,WOOD_J,COL_K,SITES,shHash,POOLS,ORIGIN,player,cellsAround,dispY,tp:(x,z)=>{player.pos.set(x,dispY,z);cellsAround();}};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-woodform-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const X=global.__W;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('woodform: the wood\'s forms by place');
const F=new Float32Array(X.NF),O=new Float32Array(4);
const slope=(x,z)=>Math.hypot((X.sampleH(x+4,z)-X.sampleH(x-4,z))/8,(X.sampleH(x,z+4)-X.sampleH(x,z-4))/8);
// 1. the forms by dryness
{const B=[[0,0.2],[0.2,0.5],[0.5,0.8],[0.8,1.01]],st=B.map(()=>({n:0,p:0,c:[0,0,0]}));let n=0,hiP=0;
  for(let x=X.WX0;x<X.WX1;x+=500)for(let z=X.WZ0;z<X.WZ1;z+=500){if(X.sampleH(x,z)<4)continue;const h=X.sample(x,z,F).h,c=X.woodAt(x,z,h,slope(x,z),F,O,0);if(c<0.5)continue;
    const dry=X._wd.dry,hi=X._wd.hi,W=X.woodPick(X.WOOD_FORMS[0],Math.floor(x/215),Math.floor(z/215),n++,X._wd.c,F[X.FI.rel]); // the relief at the point (to v11.303 WOOD_F's, which the sample here does not fill)
    if(hi>0.9){if(W.form===0||W.form===3)hiP++;continue;}if(hi>0.1)continue;
    const b=st[B.findIndex(q=>dry>=q[0]&&dry<q[1])];b.n++;if(W.form===0||W.form===3)b.p++;else b.c[W.v]++;} // v11.304: the pale emergent (form 3) is the pagoda's emergent's place
  const sh=st.map(b=>b.p/Math.max(1,b.n)),c2=st.map(b=>b.c[2]/Math.max(1,b.c[0]+b.c[1]+b.c[2]));
  ok(n>2000&&st.every(b=>b.n>100)&&sh[0]>0.85&&sh[3]<0.15&&sh[0]>sh[1]&&sh[1]>sh[2]&&sh[2]>sh[3]&&hiP===0,n+' wooded points: the pagoda\'s share by dryness '+sh.map(v=>(v*100).toFixed(0)+'%').join(', ')+' (over 85% wet, under 15% dry, falling), none of the '+'trees over the inversion a pagoda');
  const wet2=(st[0].c[2]+st[1].c[2])/(st[0].n+st[1].n); // v11.477: none at all to here; a valley's brink on m168 is a bare ridge in the wet, where the rule's own score (candK) lets one stand
  ok(wet2<0.002&&c2[3]>c2[2]&&c2[3]>0.1,'the candelabra\'s short wide form (k 2) at '+(wet2*1000).toFixed(1)+' of 1,000 wooded points under dryness 0.5, its share '+(c2[2]*100).toFixed(0)+'% then '+(c2[3]*100).toFixed(0)+'% of the candelabras over it');}
// 2. the colonnades' sites over the world
const W=X.WOOD_SITE,G=W.g,sites=[],ids=[];
for(let gi=Math.floor(X.WX0/G);gi<=Math.floor(X.WX1/G);gi++)for(let gj=Math.floor(X.WZ0/G);gj<=Math.floor(X.WZ1/G);gj++){
  if(X.shHash(gi,gj,77)>=W.p)continue;const x=(gi+0.15+0.7*X.shHash(gi,gj,78))*G,z=(gj+0.15+0.7*X.shHash(gi,gj,79))*G,h=X.sampleH(x,z);if(h<=W.h[0]||h>=W.h[1])continue;
  const S=X.woodSite(gi,gj);if(S){sites.push(S);ids.push([gi,gj]);}}
{const bad=[],byk=[0,0,0];
  for(const S of sites){byk[S.k]++;const h=X.sample(S.x,S.z,F).h,c=X.woodAt(S.x,S.z,h,slope(S.x,S.z),F,O,0);
    if(Math.abs(h-S.h)>1e-9)bad.push('a height');if(!(c>W.cov&&X._wd.dry<W.dry&&X._wd.dev>W.dv&&X._wd.cl<W.cl&&h>W.h[0]&&h<W.h[1]))bad.push('a gate at ('+S.x.toFixed(0)+', '+S.z.toFixed(0)+')');
    for(let q=0;q<8;q++){const a=q/8*Math.PI*2,g=X.sampleH(S.x+Math.cos(a)*S.R*0.7,S.z+Math.sin(a)*S.R*0.7);if(g<h-X.WOOD_J.sink||g>h+W.up){bad.push('not level');break;}}
    if(S.k!==(S.R<W.k[0]?0:S.R<W.k[1]?1:2))bad.push('a variant');if(Math.abs(S.sc-S.R/X.COL_K[S.k].R)>1e-9||S.sy>Math.max(1,S.sc)+1e-9||S.sc>1&&S.sy>=S.sc)bad.push('a scale');}
  const Rm=Math.max(...sites.map(s=>s.R));
  ok(sites.length>=200&&sites.length<=2000&&byk.every(v=>v>20)&&Rm>70&&bad.length===0,sites.length+' colonnade sites over the world ('+byk.map((v,k)=>v+' '+['young','grown','old'][k]).join(', ')+'), each warm, wet, wooded, on old ground and level under its crown; its variant by its reach; the widest '+(2*Rm).toFixed(0)+' m across and '+(sites.find(s=>s.R===Rm).sy*22).toFixed(0)+' m tall (wider than scaled up)'+(bad.length?' — '+bad.slice(0,4).join('; '):''));
  X.SITES.clear();let same=0;for(let k=0;k<sites.length;k++){const S=X.woodSite(ids[k][0],ids[k][1]),T=sites[k];if(S&&S.x===T.x&&S.z===T.z&&S.R===T.R&&S.k===T.k&&S.yaw===T.yaw&&S.c.every((v,i)=>v===T.c[i]))same++;}
  ok(same===sites.length,same+' of '+sites.length+' the same asked again with the cache cleared');}
// 3. the near at the widest site
{const S=sites.reduce((a,b)=>b.R>a.R?b:a);X.tp(S.x,S.z);__step(200);
  const PC=X.POOLS.get(X.WOOD_FORMS[2]);let found=null;
  if(PC){const M=PC.im.instanceMatrix.array,V=PC.geo.attributes.aVar.array;for(const b of PC.blocks)for(let n=b.start;n<b.start+b.count;n++){const x=M[n*16+12]+X.ORIGIN.x,z=M[n*16+14]+X.ORIGIN.z;if(Math.hypot(x-S.x,z-S.z)<0.01)found={sx:Math.hypot(M[n*16],M[n*16+1],M[n*16+2]),sy:Math.hypot(M[n*16+4],M[n*16+5],M[n*16+6]),y:M[n*16+13],v:V[n]};}}
  ok(!!found&&Math.abs(found.sx-S.sc)<1e-4*S.sc&&Math.abs(found.sy-S.sy)<1e-4*S.sy&&Math.abs(found.y-S.h)<0.01&&found.v===S.k,'the widest site, ('+S.x.toFixed(0)+', '+S.z.toFixed(0)+') at '+S.h.toFixed(0)+' m: its colonnade in the pool where it stands, '+(found?found.sx.toFixed(2)+' across and '+found.sy.toFixed(2)+' up, variant '+found.v:'none')+' (the site: '+S.sc.toFixed(2)+', '+S.sy.toFixed(2)+', '+S.k+')');
  let near=0,all=0;for(let f=0;f<2;f++){const P=X.POOLS.get(X.WOOD_FORMS[f]);if(!P)continue;const M=P.im.instanceMatrix.array;for(const b of P.blocks)for(let n=b.start;n<b.start+b.count;n++){all++;const x=M[n*16+12]+X.ORIGIN.x,z=M[n*16+14]+X.ORIGIN.z;for(const T of sites)if(Math.hypot(x-T.x,z-T.z)<T.R*W.clear){near++;break;}}}
  ok(all>100&&near===0,all+' pagodas and candelabras loaded round it, '+near+' within a colonnade\'s reach');}
log(fails?'woodform: '+fails+' FAILED':'woodform: ok');process.exit(fails?1:0);
