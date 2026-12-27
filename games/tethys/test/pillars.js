// test/pillars.js — the basalt columns (v11.397, ROCKS.md step 2; pillars.js; chunks.js pilCell, pilAt, placePillars; physics.js addPrism). 1. Which flows pooled: about a
// fifth, never two running, and the shader is given the same ones. 2. On the walls: a band among the layers (a few in a hundred of the bare steep rock), none on a reef's limestone.
// 3. The solid ones of a wall's cells: each on the lattice, in its own cell, over its ground, its foot under it or at the flow's floor, one collider each with its own top and
// sides; a cell made again is the same to the bit. 4. No gaps: ground in the middle of a flow is under a column. 5. A body set down on one stands on it, and one pushed at its side is put
// out in front. 6. No slab lies in them. 7. They have sunk before the cells end. 8. (v11.398) The jumble over them starts at one height in a flow, and broken rock is banked against the feet, but not on a sheer wall. 9. The heaps (far.js colHeaps): every
// piece lies where a heap can rest, on the ground or on others, with a collider of its own; the same each time; none where no flow pooled. The shader's half is test/pillars_page.js. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__P={ISLANDS,sample,sampleH,fixF,woodAt,FI,NF,PIL,PIL_SET,PIL_ROW,PIL_R,PIL_GLSL,ROCK_L,pilI,pilSel,pilWarp,pilPond,pilAble,pilTop,pilAt,PIL_F,PIL_FL,PIL_O,placePillars,smooth,rocksGen,rockCache,COLPIECE,chunks,ckey,cellOf,loadChunkNow,unloadChunk,POOLS,ORIGIN,solidPush,FLORA_BY_ID,FLORA_FAR,LOAD_R,CELL,GR,STEP,HALF};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-pillars-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const X=global.__P,I=X.FI,P=X.PIL;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('pillars: the basalt columns');
const f=new Float32Array(X.NF),wo=new Float32Array(4),ny=X.ROCK_L.ny;
// 1. the flows
{const S=X.PIL_SET,n=S.reduce((a,b)=>a+b,0);let two=0;for(let i=1;i<S.length;i++)if(S[i]&&S[i-1])two++;
  const g=X.PIL_GLSL(),m=[...g.slice(g.indexOf('bool pilSel')).split('\n')[0].matchAll(/(\d+)u[:;]/g)].map(a=>+a[1]),bits=[];for(const w of m.slice(0,4))for(let i=0;i<32;i++)bits.push((w>>>i)&1);
  ok(S.length===128&&n>=16&&n<=32&&two===0&&bits.length===128&&bits.every((b,i)=>b===S[i]),n+' of 128 flows pooled, none beside another, and the shader has the same');}
// 2. where
{let steep=0,on=0,lime=0,bad=0;const walls=[],thins=[];for(const R of X.ISLANDS){if(!(R.land&&R.land.ag)&&R.state!=='atoll')continue;const rr=(R.land?R.land.r:R.rimR)*(R.sc||1)*1.05,N=Math.min(700,Math.ceil(2*rr/(R.state==='atoll'?60:36))),st=2*rr/N;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=R.x-rr+(i+0.5)*st,z=R.z-rr+(j+0.5)*st,h=X.sampleH(x,z);if(h<-160)continue;const gx=(X.sampleH(x+9,z)-X.sampleH(x-9,z))/18,gz=(X.sampleH(x,z+9)-X.sampleH(x,z-9))/18,sl=Math.hypot(gx,gz),k=1-X.smooth(ny[1],ny[0],1/Math.sqrt(1+sl*sl));if(k<0.6)continue;
      X.sample(x,z,f);X.fixF(f,sl);const a=X.pilAble(f);if(f[I.lime]>0.63){lime++;if(a>0)bad++;continue;}if(h<8||X.woodAt(x,z,h,sl,f,wo,0)>0.3)continue;steep++;const rw=X.pilWarp(x,z),q=Math.floor((h+rw)/P.t);if(!X.pilSel(q))continue;const t=X.pilPond(x,z,q,h),u=h+rw-q*P.t;if(u<t&&t>7&&t<11)thins.push([sl,x,z]);if(u<t&&t>8){on++;walls.push([t*Math.min(u/t,1-u/t),x,z]);}}}
  ok(steep>1000&&on/steep>0.02&&on/steep<0.12&&lime>1000&&bad===0,(100*on/steep).toFixed(1)+'% of '+steep+' points of bare steep rock in air lie in a pooled flow; '+lime+' of steep limestone, none that may hold one');
  walls.sort((a,b)=>b[0]-a[0]);X.walls=walls.filter((w,i)=>walls.findIndex(v=>Math.hypot(v[1]-w[1],v[2]-w[2])<300)===i).slice(0,6);X.thins=thins.sort((a,b)=>b[0]-a[0]).filter((w,i,L)=>L.findIndex(v=>Math.hypot(v[1]-w[1],v[2]-w[2])<300)===i).slice(0,3);}
// 3. the solid ones
const cells=[];{const seen=new Set();for(const w of X.walls.concat(X.thins)){const i=X.cellOf(w[1]),j=X.cellOf(w[2]);if(seen.has(i+','+j))continue;seen.add(i+','+j);X.loadChunkNow(i,j);cells.push(X.chunks.get(X.ckey(i,j)));}}
// a column: its place, foot and height, radius, its top's slope, where its jumble begins (a byte), whether soil lies on it, whether it is a lid (a top alone: PIL_FL)
const inst=ch=>{const L=[];for(const F of [X.PIL_F,X.PIL_FL]){const PO=X.POOLS.get(F);if(PO)for(const b of PO.blocks)if(b.ch===ch)for(let n=b.start;n<b.start+b.count;n++){const m=PO.im.instanceMatrix.array,C=PO.im.instanceColor.array,o=n*16;L.push([m[o+12]+X.ORIGIN.x,m[o+13],m[o+14]+X.ORIGIN.z,m[o+5],m[o],m[o+1]/m[o],m[o+9]/m[o],Math.floor(PO.geo.attributes.aVar.array[n]/65536),C[n*3]%1+C[n*3+1]%1+C[n*3+2]%1>0?1:0,F===X.PIL_FL?1:0]);}}return L.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);},
  qr=c=>{const r=Math.round(c[2]/X.PIL_ROW);return [Math.round(c[0]/P.w-r/2),r];},
  prisms=ch=>ch.solids.filter(s=>s.t===4&&s.pl[24]===0&&s.pl[25]===-1&&s.pl[26]===0).map(s=>({x:s.x,z:s.z,y0:-s.pl[27],w:s.pl[3]-s.x,at:(x,z)=>(s.pl[31]-s.pl[28]*x-s.pl[30]*z)/s.pl[29]}));
{let n=0,off=0,out=0,under=0,hang=0,diff=0,soil=0,loose=0,wide=0;for(const ch of cells){const L=inst(ch),S=prisms(ch),own=new Map(S.filter(s=>s.w<P.w).map(s=>[qr([s.x,0,s.z]).join(),s])),big=S.filter(s=>s.w>P.w);n+=L.length;wide+=big.length;
    for(const c of L){const [q,r]=qr(c),s=own.get(q+','+r),h=ch.h(c[0],c[2]),top=c[1]+c[3];if(Math.hypot((q+r/2)*P.w-c[0],r*X.PIL_ROW-c[2])>0.02)off++;if(c[0]<ch.x0-0.02||c[0]>ch.x0+X.CELL+0.02||c[2]<ch.z0-0.02||c[2]>ch.z0+X.CELL+0.02)out++;
      if(top<h-(c[8]?ch.slope(c[0],c[2])*X.PIL_R*1.3+0.5:0))under++;const A=X.pilAt(ch,c[0],c[2],h,1,9);if(!A||c[1]>Math.max(h,A.b0))hang++;
      if(c[8])soil++;if(s){if(Math.abs(s.at(c[0],c[2])-top)>0.02||Math.abs(s.at(c[0]+0.5,c[2])-top-0.5*c[5])>0.02||Math.abs(s.y0-c[1])>0.02)diff++;}else if(!c[8])diff++;else if(!big.some(b=>Math.hypot(b.x-c[0],b.z-c[2])<b.w*1.16&&b.at(c[0],c[2])>top-0.25))loose++;}}
  ok(cells.length>=3&&n>2000&&off+out+under+hang+diff+loose===0,n+' columns in '+cells.length+' cells of the walls: on the lattice ('+off+' off), each in its cell ('+out+' not), its top over its ground ('+under+' under) and its foot under it or at the flow\'s floor ('+hang+' not), a collider each with its top and foot ('+diff+' unlike), but for soil, whose '+soil+' share '+wide+' wide ones ('+loose+' on none)');
  // the soil is one bank: its tops meet, and none that has no sides stands at a drop, where one would see under it
  let e=0,apart=0,lids=0,hole=0,pit=0;for(const ch of cells){const T=new Map(inst(ch).map(c=>[qr(c).join(),c])),at=(c,x,z)=>c[1]+c[3]+c[5]*(x-c[0])+c[6]*(z-c[2]);for(const [k,c] of T){const [q,r]=k.split(',').map(Number);if(!c[8]){let best=0,dn=null;for(const [a,b] of [[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]){const v=ch.h(c[0],c[2])-ch.h(c[0]+(a+b/2)*P.w,c[2]+b*X.PIL_ROW);if(v>best){best=v;dn=T.get((q+a)+','+(r+b));}}if(dn&&dn[8]&&dn[1]+dn[3]>c[1]+c[3]+4)pit++;continue;}if(c[9])lids++;let drop=false;
      for(const [a,b] of [[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]){const x=c[0]+(a+b/2)*P.w/2,z=c[2]+b*X.PIL_ROW/2,d=T.get((q+a)+','+(r+b)),X2=c[0]+(a+b/2)*P.w,Z2=c[2]+b*X.PIL_ROW;if(X2<ch.x0||X2>ch.x0+X.CELL||Z2<ch.z0||Z2>ch.z0+X.CELL)continue;
        const y=at(c,x,z),y2=Math.max(d?at(d,x,z):-1e9,ch.h(x,z));if(d&&d[8]&&c[9]&&d[9]){e++;if(Math.abs(y-at(d,x,z))>0.2)apart++;}if(c[9]&&y-y2>0.6)drop=true;}if(drop)hole++;}}
  ok(lids>500&&apart<=0.04*e&&hole===0&&pit<=5,lids+' columns under soil are a top alone: '+apart+' of '+e+' edges between two stand over 0.2 m apart, '+hole+' at a drop; '+pit+' places where the rock is over 4 m under the bank downhill of it (notches at a bare floor\'s edge; with a cap lost behind the bank, a trench in it, 10)');}
{  const ch=cells[0],a=inst(ch).map(c=>c.join()).join(';'),i=ch.i,j=ch.j;X.unloadChunk(ch);X.loadChunkNow(i,j);cells[0]=X.chunks.get(X.ckey(i,j));ok(a===inst(cells[0]).map(c=>c.join()).join(';'),'a cell made again has the same columns');}
// 4. no gaps
{let n=0,bare=0;for(const ch of cells){const T=new Map();for(const c of inst(ch))T.set(qr(c).join(),c[1]+c[3]);
    for(let jj=2;jj<X.GR-2;jj++)for(let ii=2;ii<X.GR-2;ii++){const k=jj*X.GR+ii,x=ch.x0+ii*X.STEP,z=ch.z0+jj*X.STEP,h=ch.hg[k];if(!ch.pk||ch.pk[k]<P.on[1])continue;const sl=ch.slope(x,z);if(sl>4)continue;const A=X.pilAt(ch,x,z,h,ch.pk[k]);if(!A||A.t<18||h<A.b0+A.t*0.2||h>A.b0+A.t*0.55)continue;
      let near=-1e9;const r0=Math.round(z/X.PIL_ROW);for(let r=r0-1;r<=r0+1;r++){const q0=Math.round(x/P.w-r/2);for(let q=q0-1;q<=q0+1;q++)if(Math.hypot((q+r/2)*P.w-x,r*X.PIL_ROW-z)<=X.PIL_R)near=Math.max(near,T.has(q+','+r)?T.get(q+','+r):-1e9);}
      n++;if(near<h-1)bare++;}}
  ok(n>60&&bare<=0.03*n,n+' points of ground in the lower half of a thick flow: '+(n-bare)+' under a column');}
// 4b. what the paint shows is what stands: each place of the lattice asked as the shader asks it, from the ground round it (the flow of the point looked at, not of the column's own middle)
{let n=0,miss=0,more=0,thin=0;for(const ch of cells){if(!ch.pk)continue;const T=new Map(inst(ch).map(c=>[qr(c).join(),c[1]+c[3]]));
    for(let r=Math.ceil((ch.z0+6)/X.PIL_ROW);r*X.PIL_ROW<ch.z0+X.CELL-6;r++)for(let q=Math.ceil((ch.x0+6)/P.w-r/2);(q+r/2)*P.w<ch.x0+X.CELL-6;q++){const x=(q+r/2)*P.w,z=r*X.PIL_ROW,k=ch.pk[Math.round((z-ch.z0)/X.STEP)*X.GR+Math.round((x-ch.x0)/X.STEP)];if(k<0.99)continue;
      const h=ch.h(x,z),g=0.6,gx=(ch.h(x+g,z)-ch.h(x-g,z))/(2*g),gz=(ch.h(x,z+g)-ch.h(x,z-g))/(2*g),gl=Math.hypot(gx,gz)||1,rise=Math.min(gl*X.PIL_R,9);let yes=0,t0=0;
      for(let e=0;e<6;e++){const px=x+0.46*P.w*Math.cos(e*Math.PI/3),pz=z+0.46*P.w*Math.sin(e*Math.PI/3),ph=ch.h(px,pz),rw=X.pilWarp(px,pz),u=(ph+rw)/P.t;let i=Math.floor(u);if(!X.pilSel(i)){i+=u-i>0.75?1:-1;if(!X.pilSel(i))continue;}const t=X.pilPond(px,pz,i,ph);t0=t;if(t&&X.pilTop(q,r,h,rise,i*P.t-rw,t,1,gx/gl,gz/gl)>h+0.5)yes++;}
      const has=T.has(q+','+r);if(yes>=3){n++;if(t0<12)thin++;if(!has)miss++;}else if(!yes&&has&&T.get(q+','+r)>h+0.5)more++;}}
  ok(n>400&&thin>50&&miss<=0.01*n&&more<=0.1*n,n+' columns the paint shows on those walls, '+thin+' of them in flows under 12 m: '+miss+' do not stand, '+more+' more stand that it shows only from their edges');}
// 5. contact
{const ch=cells.slice().sort((a,b)=>inst(b).length-inst(a).length)[0],L=inst(ch),TOP=new Map(L.map(c=>[Math.round(c[0]*10)+','+Math.round(c[2]*10),c]));let n=0,fell=0,m=0,through=0,worst=0,tilted=0;const v={x:0,y:-3,z:0};
  for(const c of L){let flat=true;for(let e=0;e<6;e++){const q=TOP.get(Math.round((c[0]+P.w*Math.cos(e*Math.PI/3))*10)+','+Math.round((c[2]+P.w*Math.sin(e*Math.PI/3))*10));if(q&&q[1]+q[3]>c[1]+c[3]+0.3)flat=false;}
    const top=c[1]+c[3];if(flat){const p={x:c[0],y:top+0.4,z:c[2]},q=Math.sqrt(1+c[5]*c[5]+c[6]*c[6]);v.x=v.z=0;v.y=-3;X.solidPush(p,0.6,v);n++;if(q>1.0001){tilted++;if((p.y-top-c[5]*(p.x-c[0])-c[6]*(p.z-c[2]))/q<0.58&&Math.hypot(p.x-c[0],p.z-c[2])<P.w/2)fell++;}else if(Math.abs(p.y-top-0.6)>0.02||v.y<-0.01)fell++;} // a sloping top puts it out along its own slope
    const h=ch.h(c[0],c[2]),g=5,gx=ch.h(c[0]+g,c[2])-ch.h(c[0]-g,c[2]),gz=ch.h(c[0],c[2]+g)-ch.h(c[0],c[2]-g),l=Math.hypot(gx,gz)||1;if(top<h+4||m>=150)continue;
    // walked in from 14 m out, downhill, at a fixed height, a fifth of a metre a step, at the column's axis: never inside one
    const p={x:c[0]-gx/l*14,y:h+3,z:c[2]-gz/l*14};let deep=0;m++;for(let k=0;k<90;k++){p.x+=gx/l*0.2;p.z+=gz/l*0.2;p.y=h+3;X.solidPush(p,0.6);for(const s of L)if(p.y<s[1]+s[3]-0.3&&p.y>s[1]+0.3){const dx=p.x-s[0],dz=p.z-s[2];if(Math.abs(dx)<3&&Math.abs(dz)<3){let d=-1e9;for(let e=0;e<6;e++)d=Math.max(d,dx*Math.cos(e*Math.PI/3)+dz*Math.sin(e*Math.PI/3)-P.w/2);deep=Math.min(deep,d);}}}
    worst=Math.min(worst,deep);if(deep<-0.3)through++;}
  ok(n>30&&fell===0&&m>30&&through===0,n+' bodies set down on a top, '+tilted+' of them on a sloping one, are kept out of it ('+fell+' not); '+m+' walked at a column from 14 m out, '+through+' of them ever inside one (the deepest '+(-worst).toFixed(2)+' m)');}
// 6. the slabs
{const LP=X.POOLS.get(X.FLORA_BY_ID.ledge);let n=0,inn=0;if(LP)for(const b of LP.blocks)if(cells.includes(b.ch))for(let k=b.start;k<b.start+b.count;k++){const m=LP.im.instanceMatrix.array,x=m[k*16+12]+X.ORIGIN.x,z=m[k*16+14]+X.ORIGIN.z;n++;for(const c of inst(b.ch))if(Math.hypot(c[0]-x,c[2]-z)<P.w/2){inn++;break;}}
  ok(inn===0,n+' slabs in those cells, none in a column');}
// 7. the reach
ok(P.far[0]<=X.FLORA_FAR&&P.far[0]<=X.LOAD_R*X.CELL&&P.far[1]>=60,'the solid ones have sunk by '+P.far[0]+' m, inside the loaded cells ('+X.LOAD_R*X.CELL+' m) and the pools\' reach ('+X.FLORA_FAR+' m), over '+P.far[1]+' m');
// 8. the jumble over them, and at their feet
{let n=0,off=0,bare=0,low=0,fell=0,sheer=0,sheerN=0,red=0;for(const ch of cells)for(const c of inst(ch)){if(c[8])continue;const h=ch.h(c[0],c[2]),A=X.pilAt(ch,c[0],c[2],h,1,9);if(!A)continue;const sl=ch.slope(c[0],c[2]),under=h<A.b0-1;if(sl>3.4)sheerN++;
    if(c[7]===0){const g=5,gx=ch.h(c[0]+g,c[2])-ch.h(c[0]-g,c[2]),gz=ch.h(c[0],c[2]+g)-ch.h(c[0],c[2]-g),gl=Math.hypot(gx,gz)||1;X.pilTop(...qr(c),h,Math.min(sl*X.PIL_R,9),A.b0,A.t,1,gx/gl,gz/gl);if(X.PIL_O.cap===-3e9){red++;continue;}fell++;if(sl>3.4&&under)sheer++;continue;}if(c[7]>=255){bare++;continue;}const y=c[1]+c[3]*c[7]/255,at=(y-A.b0)/A.t;if(Math.abs(y-A.b0-A.t*P.cap.at)>0.3+c[3]/255)low++;n++;if(c[1]+c[3]>A.b0+A.t+P.cap.jit[1]+2.5)off++;}
  ok(n>400&&bare>400&&fell>100&&red>400&&low<=0.02*n&&off===0&&sheer<=0.1*Math.max(sheerN,1),n+' columns bear the jumble, from the one height in a flow ('+low+' not), none over the flow\'s own top ('+off+'); '+bare+' are bare; '+red+' of the baked floor under them, '+fell+' lengths of broken rock at their feet, '+sheer+' of them on the '+sheerN+' places of a sheer wall');}
// 9. the heaps
{let n=0,cl=0,sunk=0,high=0,noCol=0,steep=0,cellsN=0;const gen=(i,j)=>{X.rockCache.delete(X.ckey(i,j));const g=X.rocksGen(i,j);let r;do r=g.next();while(!r.done);return r.value;},key=L=>L.map(s=>[s.x,s.y,s.z,s.r].join()).join(';');let same=true;
  for(const ch of cells){for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const L=gen(ch.i+di,ch.j+dj);if(!di&&!dj)same=same&&key(L)===key(gen(ch.i,ch.j));const Q=L.filter(s=>s.f===X.COLPIECE);if(Q.length)cellsN++;
      for(const s of Q){n++;const g=X.sampleH(s.x,s.z),D=8,sl=Math.hypot(X.sampleH(s.x+D,s.z)-X.sampleH(s.x-D,s.z),X.sampleH(s.x,s.z+D)-X.sampleH(s.x,s.z-D))/(2*D);if(sl>1.4)steep++;if(s.y+1.6<g)sunk++;if(s.y>g+P.heap.h[0]+P.heap.h[1]*P.t+8*0.75+1)high++;
        if(s.x>ch.x0+3&&s.x<ch.x0+X.CELL-3&&s.z>ch.z0+3&&s.z<ch.z0+X.CELL-3){cl++;if(!ch.solids.some(q=>q.t===4&&Math.abs(q.x-s.x)<0.01&&Math.abs(q.y-s.y)<0.01&&Math.abs(q.z-s.z)<0.01))noCol++;}}}}
  let far=0,no=0;for(let k=0;k<400&&no<12;k++){const a=k*2.4,i=X.cellOf(X.ISLANDS[0].x+Math.cos(a)*90000),j=X.cellOf(X.ISLANDS[0].z+Math.sin(a)*90000);if(X.sampleH(i*X.CELL-X.HALF,j*X.CELL-X.HALF)>-3000)continue;no++;far+=gen(i,j).filter(s=>s.f===X.COLPIECE).length;}
  ok(n>400&&cl>100&&same&&noCol===0&&sunk<=0.01*n&&high===0&&steep<=0.05*n&&far===0,n+' pieces of columns in heaps in '+cellsN+' cells round those walls: '+steep+' on ground too steep for them, '+sunk+' buried, '+high+' in the air; the '+cl+' in the cells have a collider each ('+noCol+' not); the same when made again; none on '+no+' cells of the open sea');}
log(fails?'pillars: '+fails+' FAILED':'pillars: all ok');process.exit(fails?1:0);
