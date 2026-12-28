// test/skin.js — the ground's skin (v11.437, src/skin.js; DESIGN.md "The ground's skin"). 1. A cell's skin, of the turf and of the reef's crust: whole numbers, cut (each face its own normal and one colour), its faces out of the ground, the same built twice. 2. No seam: along the side two cells share, the two skins have the same corners. 3. It covers
// what the rule says and nothing else: thick where the ground is covered, none on sand, on bare rock or on a steep face but for what hangs over the break. 4. It is seen as far as the ground is: one copy, in the cell's own group. 5. What stands on it: a foot, the reef's pieces. 6. The blades: only over turf and near the eye, none hanging in the
// air, the same tile the same again, nothing uploaded while the eye is still, none under the sea. 7. The effects list's switch and slider.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__C={SK_FREE,sample,sampleH,woodAt,SK,BL,BL_D,skinAt,skinOver,skinShow,blDraw,MATSKIN,FX,reefOverAt,CELL,chunks,cellOf,ckey,loadChunkNow,genChunk,unloadChunk,camera,V3,RF,FI};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-skin-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const Z=global.__C,{SK,BL,BL_D,CELL}=Z;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('skin: the ground\'s skin');
const cell=(x,z)=>{const i=Z.cellOf(x),j=Z.cellOf(z);Z.loadChunkNow(i,j);return Z.chunks.get(Z.ckey(i,j));},drop=()=>{for(const c of [...Z.chunks.values()])Z.unloadChunk(c);};
const PL={turf:[-25742,-28232],reef:[5160,620]},of=ch=>{const g=ch.skin.geometry;return {n:g.drawRange.count,p:g.attributes.position.array,N:g.attributes.normal.array,c:g.attributes.color.array,s:g.attributes.aSk.array,fc:g.attributes.aFC.array,fn:g.attributes.aFN.array};};
for(const k in PL){const [x,z]=PL[k];let ch=cell(x,z);const G=of(ch),A=G.p.slice(0,G.n*3),B=G.c.slice(0,G.n*4);
  // 1. the mesh
  let bad=0,soft=0,deep=0,hi=-1e9;for(let i=0;i<G.n;i+=3){for(let q=0;q<9;q++)if(!Number.isFinite(G.p[i*3+q]))bad++;for(let q=0;q<4;q++)if(q<3&&(G.N[i*4+q]!==G.N[i*4+4+q]||G.N[i*4+q]!==G.N[i*4+8+q])||G.c[i*4+q]!==G.c[i*4+4+q]||G.c[i*4+q]!==G.c[i*4+8+q])soft++;
    const l=Math.hypot(G.N[i*4],G.N[i*4+1],G.N[i*4+2]);if(l<120||l>129)bad++;const mx=(G.p[i*3]+G.p[i*3+3]+G.p[i*3+6])/3+ch.ox,mz=(G.p[i*3+2]+G.p[i*3+5]+G.p[i*3+8])/3+ch.oz,my=(G.p[i*3+1]+G.p[i*3+4]+G.p[i*3+7])/3,up=my-Z.chunks.get(ch.k).h(mx,mz);if(up<-1.5)deep++;hi=Math.max(hi,G.s[i*4+1]/100);}
  ok(G.n>9000&&!bad&&!soft,k+': '+(G.n/3)+' faces, whole numbers, each its own normal and one colour');ok(hi>0.3&&hi<1.4&&deep<G.n/3*0.02,k+': it stands '+hi.toFixed(2)+' m off the ground at the most');
  Z.unloadChunk(ch);ch=cell(x,z);const G2=of(ch);ok(G2.n===G.n&&A.every((v,i)=>v===G2.p[i])&&B.every((v,i)=>v===G2.c[i]),k+': the same built twice, to the bit');
  // from the air it ends at no line (test/motion.js "ring"): each corner carries the far mesh's colour and normal, and where turf lies its own is near that one
  let nf=0,A0=0,A1=0;for(let i=0;i<G.n;i++){const l=Math.hypot(G.fn[i*4],G.fn[i*4+1],G.fn[i*4+2]);if(l<40||l>129)nf++;A0+=G.c[i*4]+G.c[i*4+1]*2;A1+=(G.fc[i*4]+G.fc[i*4+1]*2)/127*1.6*255;}
  ok(!nf&&Math.abs(A0/A1-1)<(k==='turf'?0.15:0.4),k+': its colour is '+(A0/A1).toFixed(2)+' of the far ground\'s in the same places, which it goes over to');
  // 2. the side it shares with the next cell
  const w=SK.n+1,at=(c,j,i)=>c.skE?c.skE[j*w+i]:-1,east=cell(x+CELL,z),south=cell(x,z+CELL);let off=0,on=0;for(const [a,b] of [...Array(w).keys()].flatMap(q=>[[at(ch,q,SK.n),at(east,q,0)],[at(ch,SK.n,q),at(south,0,q)]])){if(a<=0&&b<=0)continue;on++;if(Math.abs(a-b)>0.005)off++;}
  ok(on>10&&!off,k+': along the sides it shares with the next cells '+on+' corners are up, and both cells have them as high to 5 mm'+(off?', but '+off:''));}
// a cell built whole while another is half done (a game's start) leaves the other as it would have been
{drop();const I=Z.cellOf(PL.turf[0]),J=Z.cellOf(PL.turf[1]);let G=of(cell(...PL.turf));const A=G.p.slice(0,G.n*3);let off=0;const tries=[4,10,14,18,21];for(const at of tries){drop();const g=Z.genChunk(I,J);const had=Z.SK_FREE.length;for(let q=0;q<2000&&Z.SK_FREE.length===had;q++)g.next(); /* its skin has begun: the scratch is taken */ for(let i=0;i<at;i++)g.next();cell(PL.turf[0]+CELL,PL.turf[1]);while(!g.next().done){}G=of(Z.chunks.get(Z.ckey(I,J)));if(G.n*3!==A.length||!A.every((v,i)=>v===G.p[i]))off++;}
  ok(!off,'a cell built in the middle of it changes nothing ('+tries.length+' places)');}
// 3. where it is
{const ch=cell(...PL.turf),wo=new Float32Array(4);let flat=0,fl=0;for(let x=ch.x0+3;x<ch.x0+CELL-3;x+=2.3)for(let z=ch.z0+3;z<ch.z0+CELL-3;z+=2.3){const s=Math.hypot(ch.h(x+1.1,z)-ch.h(x-1.1,z),ch.h(x,z+1.1)-ch.h(x,z-1.1))/2.2,t=Z.skinAt(ch,x,z);if(s<0.6){const q=Z.sample(x,z);if(Z.woodAt(x,z,q.h,s,Float32Array.from(q.f),wo,0)>0.7)continue;flat++;if(t>0.1)fl++;}}
  ok(flat>500&&fl>0.9*flat,'turf on '+(100*fl/flat).toFixed(0)+'% of the gentle ground that no closed wood shades');const c2=cell(102069,4197),B=[0,0],H=[0,0];for(let x=c2.x0+3;x<c2.x0+CELL-3;x+=1.7)for(let z=c2.z0+3;z<c2.z0+CELL-3;z+=1.7){const s=Math.hypot(c2.h(x+1.1,z)-c2.h(x-1.1,z),c2.h(x,z+1.1)-c2.h(x,z-1.1))/2.2,q=s>1&&s<1.6?0:s>2?1:-1;if(q<0)continue;B[q]++;if(Z.skinAt(c2,x,z)>0.05)H[q]++;}
  const a=100*H[0]/B[0],b=100*H[1]/Math.max(1,B[1]);ok(B[0]>500&&a>5&&a<40&&b<3,'where the ground breaks it goes on over: it is on '+a.toFixed(0)+'% of what is too steep for it (1 to 1.6), and on '+b.toFixed(1)+'% of the walls');
  const s=cell(36000,-32000);ok(!s.skin&&!s.skE,'none on the deep floor');}
// 4. as far as the ground
{const ch=cell(...PL.reef);ok(ch.skin.parent===ch.group&&ch.meshes.includes(ch.skin)&&!ch.flora.includes(ch.skin),'it is drawn while its cell is, with no distance of its own');}
// 5. what stands on it
{const ch=cell(...PL.turf);let x=0,z=0,b=0;for(let i=0;i<400;i++){const X=ch.x0+20+(i*37)%170,Y=ch.z0+20+(i*53)%170,t=Z.skinAt(ch,X,Y);if(t>b){b=t;x=X;z=Y;}}const a=Z.reefOverAt(x,z,ch.h(x,z));ok(b>0.3&&Math.abs(a-0.8*b)<1e-6,'a foot on the turf is '+a.toFixed(2)+' m up, a little into its '+b.toFixed(2)+' m');
  const r=cell(...PL.reef),R=r.reef;let n=0,in2=0;for(let i=0;i<R.n;i++){const X=r.x0+R.M[i*16+12],Y=r.z0+R.M[i*16+14];if(X<r.x0+3||X>r.x0+CELL-3||Y<r.z0+3||Y>r.z0+CELL-3)continue;n++;if(R.M[i*16+13]<r.h(X,Y)-0.35)in2++;}ok(n>300&&in2<0.02*n,'the reef\'s '+n+' pieces stand on theirs, none under the ground');}
// 6. the blades
{drop();const [x,z]=PL.turf;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)cell(x+i*CELL,z+j*CELL);const cam=Z.camera,D=BL_D,spot=()=>{let b=0,o=null;for(let i=0;i<400;i++){const X=ch.x0+20+(i*37)%170,Y=ch.z0+20+(i*53)%170,t=Z.skinAt(ch,X,Y);if(t>b){b=t;o=[X,Y];}}return o;},run=(x,y,z,n)=>{cam.position.set(x,y,z);for(let i=0;i<(n||60);i++)Z.blDraw();},ch=Z.chunks.get(Z.ckey(Z.cellOf(x),Z.cellOf(z))),y=ch.h(x,z)+2;run(x,y,z);
  const T=()=>{let n=0,air=0,far=0;const A=D.A;for(const S of D.at.values())if(S.q>=0)for(let i=S.q*BL.k*BL.k;i<(S.q+1)*BL.k*BL.k;i++){if(A[i*4+3]>1)continue;n++;const X=A[i*4]+D.o.x,Y=A[i*4+2]+D.o.z,c=Z.chunks.get(Z.ckey(Z.cellOf(X),Z.cellOf(Y))),e=A[i*4+1]-c.h(X,Y);if(e<-0.3||e>1.2)air++;if(Math.hypot(X-cam.position.x,Y-cam.position.z)>BL.r+3*BL.tile)far++;}return {n,air,far};},a=T();
  ok(D.m.visible&&a.n>0.15*Math.PI*BL.r*BL.r*BL.k*BL.k/BL.tile/BL.tile&&!a.air&&!a.far,a.n+' tufts round an eye over the turf, each with its foot on the ground and none past reach');ok(D.at.size<=D.cap&&!D.wait.length&&[...D.at.values()].some(q=>q.q<0)&&D.top<=[...D.at.values()].filter(q=>q.q>=0).length+4,'in '+D.at.size+' tiles, '+D.top+' of the '+D.cap+' drawn: one with no turf takes no room');
  const S=[...D.at.values()].filter(q=>q.q>=0)[5],N=BL.k*BL.k,was=D.A.slice(S.q*N*4,(S.q+1)*N*4);const up=D.m.geometry.attributes.iA;ok(up.needsUpdate===true,'what is filled is sent');up.needsUpdate=false;run(x,y,z,5);ok(!up.needsUpdate,'a still eye uploads nothing');run(x+120,y,z);const gone=!D.at.has(S.i*65536+S.j);run(x,y,z);const S2=D.at.get(S.i*65536+S.j),now=D.A.slice(S2.q*N*4,(S2.q+1)*N*4);ok(gone&&was.every((v,i)=>v===now[i]||(was[i|3]>1&&now[i|3]>1)),'a tile left and come back to is the same one, to the bit');
  run(x,y+400,z,2);const high=D.m.visible;run(x,-30,z,2);ok(!high&&!D.m.visible,'none from high over it, none under the sea');run(x,y,z,2);
  // 7. the switches
  Z.FX.cvBlade=0;Z.skinShow();Z.blDraw();const none=!D.m.visible;Z.FX.cvBlade=1;Z.FX.cover=false;Z.skinShow();Z.blDraw();ok(none&&!Z.MATSKIN.visible&&!D.m.visible&&Z.skinOver(...spot())===0,'the effects list takes the blades out, and the skin, and then nothing stands on it');Z.FX.cover=true;Z.skinShow();ok(Z.MATSKIN.visible&&Z.skinOver(...spot())>0.2,'and puts it back');}
log(fails?'skin: '+fails+' FAILED':'skin: ok');process.exit(fails?1:0);
