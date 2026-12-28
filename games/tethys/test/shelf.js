// test/shelf.js — a growing volcano's coast by depth (v11.401; world.js SHF, region.js RG_SHF; ROCKS.md "Built: the shelf"). m168's coast is walked at 512 places, straight out from its old shore. 1. Where it stands whole it has Kona's parts (USGS SIR 2006-5256):
// a shallow bench, a small step, a second bench, an edge near 20 m, a drop of 20-45 degrees, a sheet of sand at the foot; the surf's side has the wider. 2. Where the lava is new there is none of it: the slope goes straight down. 3. Whole, slid and new coast each have
// their share. 4. The cove the person liked is there. 5. The ground meets itself where the angle wraps, under the sea (a step 22 m high to v11.400). 6. The shelf only moves the bottom: nothing of it stands out of the water. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__S={sample,ISLANDS,rgSlumpy,rgShore,rgAt,rgNew,rgWhole,SHF,FI,shelfIn,shelfT,_sf,WIND_C,WIND_S,TAU,ISLANDS};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-shelf-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const Z=global.__S;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('shelf: a growing volcano\'s coast by depth');
const V=Z.ISLANDS.filter(Z.rgSlumpy);ok(V.length===1&&!!V[0].shf,'one volcano is still building and big enough: '+V.map(R=>R.id));
const R=V[0],N=512,H=(x,z)=>Z.sample(x,z).h,mid=(v,f)=>v.slice().sort((a,b)=>a-b)[Math.floor(v.length*(f===undefined?0.5:f))];
// each place's kind, and the slope of its ground (degrees) and its sand by how deep the shelf has it
const at=(a,dr)=>{const p=Z.rgShore(R,a,{}),q=Z.rgShore(R,a+1e-3,{}),l=Math.hypot(q.x-p.x,q.z-p.z);return {x:p.x,z:p.z,nx:(q.z-p.z)/l,nz:-(q.x-p.x)/l};};
const K={surf:[],lee:[],slid:[],fresh:[]},len={surf:0,lee:0,slid:0,fresh:0};let all=0;
for(let i=0;i<N;i++){const a=(i+0.5)/N*Z.TAU,p=at(a),q=at(a+Z.TAU/N),l=Math.hypot(q.x-p.x,q.z-p.z),nw=Z.rgNew(R,a),wh=Z.rgWhole(R,a),dx=p.x-R.x,dz=p.z-R.z,ex=0.5-0.5*(dx*Z.WIND_C+dz*Z.WIND_S)/Math.hypot(dx,dz),k=nw>0.5?'fresh':wh<0.5?'slid':ex>0.55?'surf':'lee';len[k]+=l;all+=l;
  if((nw>0.02&&nw<0.98)||(wh>0.02&&wh<0.98))continue;const s=p.nx*dx+p.nz*dz<0?-1:1,h=[],sub=[];for(let d=-200;d<1100;d+=5){const o=Z.sample(p.x+s*p.nx*d,p.z+s*p.nz*d);h.push(o.h);sub.push(o.f[Z.FI.sub]);}
  Z.shelfIn(R.shf,a);K[k].push({h,sub,F:Array.from(Z._sf)});}
const deg=(L,lo,hi)=>{const v=[];for(const p of L){const a=lo(p.F),b=hi(p.F);for(let k=0;k+1<p.h.length;k++){const m=-(p.h[k]+p.h[k+1])/2;if(m>=a&&m<b)v.push(Math.atan((p.h[k]-p.h[k+1])/5)*57.3);}}return v;};
const wide=(L,lo,hi)=>mid(L.map(p=>p.h.filter(h=>-h>=lo(p.F)&&-h<hi(p.F)).length*5));
for(const k of ['surf','lee']){const L=K[k],b1=deg(L,F=>0.5,F=>F[2]),b2=deg(L,F=>F[2]+F[3],F=>F[5]),dr=deg(L,F=>F[5]+3,F=>F[7]-3),w1=wide(L,F=>0,F=>F[2]),w2=wide(L,F=>F[2]+F[3],F=>F[5]),sand=[];
  for(const p of L)for(let i=0;i<p.h.length;i++)if(-p.h[i]>p.F[7]+2&&-p.h[i]<p.F[7]+10)sand.push(p.sub[i]);
  log('  '+k+' ('+L.length+' places): the first bench '+w1+' m wide at '+mid(b1).toFixed(0)+'°, the second '+w2+' m at '+mid(b2).toFixed(0)+'°, the drop '+mid(dr).toFixed(0)+'° ('+mid(dr,0.9).toFixed(0)+'° at the steep tenth), the foot '+(100*sand.filter(s=>s<0.4).length/sand.length).toFixed(0)+'% sand');
  ok(L.length>20&&mid(b1)<6&&mid(b2)<12&&mid(dr)>2.2*mid(b2)&&mid(dr)>17&&mid(dr,0.9)>33,'  '+k+': two gentle benches, then a drop');ok(sand.filter(s=>s<0.4).length>0.6*sand.length,'  '+k+': sand lies at the foot of it');}
ok(wide(K.surf,F=>0,F=>F[5])>1.15*wide(K.lee,F=>0,F=>F[5])||mid(K.surf.map(p=>p.F[2]))>1.5*mid(K.lee.map(p=>p.F[2])),'the surf\'s side is cut deeper: its first bench ends at '+mid(K.surf.map(p=>p.F[2])).toFixed(1)+' m, the lee\'s at '+mid(K.lee.map(p=>p.F[2])).toFixed(1));
ok(K.fresh.length>20&&K.fresh.every(p=>p.F[0]<0.03),'new lava has no shelf: '+K.fresh.length+' places');
const sh=Object.fromEntries(Object.keys(len).map(k=>[k,len[k]/all]));ok(sh.surf+sh.lee>0.2&&sh.slid>0.2&&sh.fresh>0.12&&Math.max(sh.surf+sh.lee,sh.slid,sh.fresh)<0.6,'the shore comes in stretches ('+(all/1000).toFixed(0)+' km): '+Object.keys(sh).map(k=>k+' '+(100*sh[k]).toFixed(0)+'%').join(', '));
const cv=H(5463,-2183),rim=H(5463-150,-2183);ok(cv<-24&&cv>-34&&rim>-2,'the cove at (5463, -2183) is there: its sand at '+cv.toFixed(0)+' m under a rim at '+rim.toFixed(0));
{const A={x:0,z:0},B={x:0,z:0};let m=0;for(let r=R.land.r-300;r<1.4*R.land.r;r+=8){for(const a of [Math.PI,0]){Z.rgAt(R,r,a-1e-7,A);Z.rgAt(R,r,a+1e-7-(a?Z.TAU:0),B);const h=H(A.x,A.z);if(h<5)m=Math.max(m,Math.abs(h-H(B.x,B.z)));}}ok(m<0.5,'the ground meets itself where the angle wraps: '+m.toFixed(2)+' m apart at most');}
{let bad=0,m=0,n=0;for(const k in K)for(const p of K[k]){for(let i=0;i<9;i++)Z._sf[i]=p.F[i];let last=0;for(let d=0.05;d<100;d+=0.05){const y=Z.shelfT(d);n++;if(y<=0||y<last-1e-9)bad++;last=y;if(d>Z.SHF.to)m=Math.max(m,Math.abs(y-d));}}ok(!bad&&m<1e-9,'the shelf keeps the order of depths and nothing of it leaves the water ('+n+' depths), and is over by '+Z.SHF.to+' m');}
log(fails?'shelf: '+fails+' FAILED':'shelf: ok');process.exit(fails?1:0);
