// test/landrock.js — loose rock on land (v11.470, ROCKS.md "Loose rock on land"; far.js LROCK, landRocks, rocksGen). 1. Every block on land has a cause: a fallen one a wall above it and lies no farther out than its friction lets it, a
// washed-out one lies in a hollow, a flow's on ground too young for soil, the surf's low on a struck shore. 2. The hills the person photographed are bare: the crests of the great slide's hummocks have none, their hollows keep some. 3. Few are large
// and many small. 4. Each wears its ground: nearer to it in colour than bare rock is, and never lost in it. 5. Under h0 the sea floor's blocks are, block for block, what they were. 6. The same list twice, whichever cell is asked first. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__R={ISLANDS,sample,sampleH,terrainColor,fixF,FI,NF,rockAt,rocksGen,rockCache,LROCK,WOOD,_wd,woodAt,CELL,HALF,STEP,cellOf,REST_SLOPE};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-landrock-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const Z=global.__R,I=Z.FI,K=Z.LROCK,H=Z.sampleH;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('landrock: loose rock on land');
const f=new Float32Array(Z.NF),tc=new Float32Array(3),lum=c=>0.2126*c[0]+0.7152*c[1]+0.0722*c[2],list=(i,j)=>{const g=Z.rocksGen(i,j);let r;do r=g.next();while(!r.done);return r.value;};
let s0=11;const rg=()=>{s0=(s0*16807)%2147483647;return s0/2147483647;};
const slope=(x,z,e)=>{const h=H(x,z);return Math.hypot(H(x+e,z)-h,H(x,z+e)-h)/e;},ring=(x,z)=>{let m=0;for(let k=0;k<8;k++)m+=H(x+Math.cos(k*Math.PI/4)*K.wash.R,z+Math.sin(k*Math.PI/4)*K.wash.R)/8;return m-H(x,z);};
// cells of the three high islands, their shores with them
const high=Z.ISLANDS.filter(R=>R.land&&R.land.r>1500),cells=[];while(cells.length<150){const R=high[cells.length%high.length],u=Math.sqrt(rg())*1.02,a=rg()*2*Math.PI,x=R.x+Math.cos(a)*R.land.r*R.sc*u,z=R.z+Math.sin(a)*R.land.r*R.sc*u;if(H(x,z)>-20)cells.push([Z.cellOf(x),Z.cellOf(z)]);}
// and of their struck shores
{let n=0;for(let k=0;k<4000&&n<40;k++){const R=high[k%high.length],a=rg()*2*Math.PI;let x=0,z=0,q=1.3;for(;q>0.3;q-=0.004){x=R.x+Math.cos(a)*R.land.r*R.sc*q;z=R.z+Math.sin(a)*R.land.r*R.sc*q;if(H(x,z)>2)break;}if(q>0.3&&Z.sample(x,z,f).h<10&&f[I.expo]>0.6&&f[I.lime]<0.2){cells.push([Z.cellOf(x),Z.cellOf(z)]);n++;}}}
const by={scree:[],washed:[],flowrock:[],surfrock:[]};let sea=0,land=0,other=0;for(const [i,j] of cells)for(const b of list(i,j)){if(by[b.f.id]){by[b.f.id].push(b);land++;}else{sea++;if(H(b.x,b.z)>=K.h0)other++;}}
// 1. the causes (v11.477: the wall looked for every 1.5 m of the way up, not 6: a flow's front on m168, LVS, is a wall a few metres wide, and a look every 6 m stepped over it; and a block goes in strides of K.fall.step, so it may lie one of them past where its friction holds it, which under a wall 3 m high is most of the way)
{let n=0,bad=0,far=0,steep=0;for(const b of by.scree.slice(0,120)){n++;const h=H(b.x,b.z);let up=false;for(let k=0;k<24&&!up;k++)for(let r=1.5;r<=K.fall.run+6&&!up;r+=1.5){const x=b.x+Math.cos(k*Math.PI/12)*r,z=b.z+Math.sin(k*Math.PI/12)*r;if((H(x,z)-h)/Math.max(r-K.fall.step,1.5)>K.fall.rest[0]*0.95&&slope(x,z,2)>K.fall.wall*0.97)up=true;}if(!up)bad++;if(slope(b.x,b.z,2)>Z.REST_SLOPE)steep++;}
  ok(n>40&&bad<=0.04*n&&steep===0,n+' fallen blocks: '+(n-bad)+' have a wall over them no farther off than a block that size runs (the line up to it over 26°); none lies on ground too steep to hold it ('+steep+')');
  let dry=0;for(const b of by.washed)if(!(ring(b.x,b.z)>K.wash.cc[0]))dry++;ok(by.washed.length>150&&dry===0,by.washed.length+' washed out: every one in a hollow ('+dry+' not)');
  let old=0;for(const b of by.flowrock){const h=Z.sample(b.x,b.z,f).h;if(h>Z.WOOD.spray[0])Z.woodAt(b.x,b.z,h,slope(b.x,b.z,Z.STEP),f,null,0);if(!((h>Z.WOOD.spray[0]?Z._wd.dev:f[I.age])<K.flow.dev[0]))old++;}ok(by.flowrock.length>30&&old===0,by.flowrock.length+' on flows: every one where the soil has not come yet ('+old+' not)');
  let hi=0;for(const b of by.surfrock){const h=Z.sample(b.x,b.z,f).h;if(h>K.surf.h[0]||f[I.expo]<K.surf.expo[0])hi++;}ok(by.surfrock.length>8&&hi===0,by.surfrock.length+' of the surf: every one under '+K.surf.h[0]+' m on a coast the waves strike ('+hi+' not)');
  ok(other===0,'none of the sea floor\'s '+sea+' stands over '+K.h0+' m ('+other+')');}
// 2. the ground behind the person's shore, at(-32137,-2.8,-8346): the floor of m168's great slide. To v11.477 it had round hills (the crests and hollows here); now it goes down in flows: a crest is a flow's lip, a hollow the foot of its front
{const x0=-32700,x1=-31500,z0=-10600,z1=-9100,A={},N={};for(let k=0;k<4000;k++){const x=x0+rg()*(x1-x0),z=z0+rg()*(z1-z0);if(H(x,z)<K.h0)continue;const c=ring(x,z),q=c<0?'crest':c>1?'hollow':'side';A[q]=(A[q]||0)+(x1-x0)*(z1-z0)/1e4/4000;}
  for(let j=Z.cellOf(z0)-1;j<=Z.cellOf(z1)+1;j++)for(let i=Z.cellOf(x0)-1;i<=Z.cellOf(x1)+1;i++)for(const b of list(i,j)){if(b.x<x0||b.x>x1||b.z<z0||b.z>z1||H(b.x,b.z)<K.h0)continue;const c=ring(b.x,b.z),q=c<0?'crest':c>1?'hollow':'side';N[q]=(N[q]||0)+1;}
  const d=q=>(N[q]||0)/A[q];ok(A.crest>40&&d('crest')<0.6&&d('hollow')>10*d('crest')&&d('hollow')>3,'the slide\'s floor: '+d('crest').toFixed(2)+' blocks a hectare on what stands out ('+A.crest.toFixed(0)+' ha), '+d('hollow').toFixed(1)+' in the hollows and at the flows\' feet ('+A.hollow.toFixed(0)+' ha)');}
// 3. sizes
{const L=[...by.scree,...by.washed,...by.flowrock].map(b=>{const e=b.m.elements;return Math.hypot(e[4],e[5],e[6]);}).sort((a,b)=>a-b),m=L[L.length>>1],t=L[Math.floor(L.length*0.95)];ok(m<1.3&&t>2*m&&L[L.length-1]<=4.5,'half of them under '+m.toFixed(1)+' m in radius, one in twenty over '+t.toFixed(1)+', the largest '+L[L.length-1].toFixed(1));}
// 4. colour
{let n=0,near=0,lost=0,loud=0;for(const b of [...by.scree,...by.washed,...by.flowrock,...by.surfrock]){const s=Z.sample(b.x,b.z,f),sl=slope(b.x,b.z,Z.STEP);Z.fixF(f,sl);Z.terrainColor(b.x,b.z,s.h,f,sl,tc,0,null);const G=[...tc],R=Z.rockAt(s.h,f).slice(),u=c=>c.map(v=>v/(c[0]+c[1]+c[2])),d=(a,c)=>Math.hypot(...u(a).map((v,i)=>v-u(c)[i]));n++;if(d(b.col,G)<=d(R,G)+1e-6)near++;const q=lum(b.col)/lum(G);if(Math.abs(q-1)<0.04)lost++;if(q<0.3)loud++;}
  ok(near===n&&lost<0.35*n&&loud===0,n+' blocks: the hue of every one lies between its rock\'s and its ground\'s ('+near+'); '+(100*lost/n).toFixed(0)+'% as light as the ground to a hair, none under a third of it ('+loud+')');}
// 5. the sea floor as it was, and 6. the same twice
{const C=cells.filter(([i,j])=>{const x=(i+0.5)*Z.CELL-Z.HALF,z=(j+0.5)*Z.CELL-Z.HALF;return H(x,z)<25;}).slice(0,40),key=b=>b.f.id+' '+b.m.elements.map(v=>v.toFixed(4)).join()+' '+b.col.map(v=>v.toFixed(5)).join(),A=C.map(([i,j])=>list(i,j).map(key));
  Z.rockCache.clear();const B=C.slice().reverse().map(([i,j])=>list(i,j).map(key)).reverse();ok(A.every((L,q)=>L.join('|')===B[q].join('|')),C.length+' cells asked again in the other order: the same blocks');
  const h0=K.h0;Z.rockCache.clear();K.h0=1e9;let n=0,off=0;C.forEach(([i,j],q)=>{const W=list(i,j).filter(b=>H(b.x,b.z)<h0).map(key),S=A[q].filter(k=>!/^(scree|washed|flowrock|surfrock) /.test(k));n+=W.length;if(W.join('|')!==S.join('|'))off++;});K.h0=h0;Z.rockCache.clear();
  ok(n>100&&off===0,'under '+h0+' m the '+n+' blocks of those cells are the ones the sea\'s own rule lays ('+off+' cells differ)');}
log(fails?'landrock: '+fails+' FAILED':'landrock: all ok');process.exit(fails?1:0);
