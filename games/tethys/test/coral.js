// test/coral.js — the reef is the ground (v11.404; world.js RF, reefAt, reefLand; src/coral.js; CORAL.md). 1. The rule: living cover between nothing and RF.most, its forms' shares whole; none over the lowest tide, on sand or outside the patch; the forms in their order by depth, the red farmer last and only where the green light is going.
// 2. What it built keeps under the lowest tide, and outside the patch the sea floor is what it was. 3. The pieces: closed skins facing out, whole numbers, no more triangles than the frame was priced at; all cut (each triangle its own normal and one colour); each as tall as RC.tall says; and each corner's place in the next copy is where that copy has it, no triangle starting in a later one, so a change of copy shows nothing. 4. A cell's pieces: the same built twice, to the bit; on the ground, not over it nor under;
// as much living as the rule says; none standing on end; no plant of the floor grown through them. 5. A body is put out of one it is in and left alone over it. 6. Drawn: only where there is reef, near ones whole and far ones not, nothing chosen again while the eye is still, chosen again when it turns, rolls or its lens changes; a square changes copy only where its corners are all in their last place; far off fewer are drawn, those of the lowest rank; out to where the haze has them. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nRB_OFF=false;global.__C={sample,RF,RC,FI,reefAt,reefPlace,reefLand,reefPush,reefDraw,rcKeep,reefAmt,FX,rbAt,rlAt,RC_D,RC_U,RC_PK,rcShare,Q,CV,CORAL,CELL,chunks,cellOf,ckey,loadChunkNow,unloadChunk,camera,V3,ORIGIN};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-coral-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const Z=global.__C,{RF,RC,FI}=Z;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('coral: the reef is the ground');
// 1. the rule
const [X0,Z0,R0]=RF.home[0],G=[];for(let x=X0-R0-60;x<=X0+R0+60;x+=4)for(let z=Z0-R0-60;z<=Z0+R0+60;z+=4){const s=Z.sample(x,z),f=Float64Array.from(s.f),o=Z.reefAt(x,z,s.h,f);G.push({x,z,h:s.h,c:o.c,pot:o.pot,old:o.old,k:Array.from(o.k),sub:f[FI.sub],w:Math.hypot(x-X0,z-Z0)<R0-70?1:0.5});}
{const L=G.filter(g=>g.c>0),sum=g=>g.k.reduce((a,b)=>a+b,0);
  ok(L.length>2000&&L.every(g=>g.c<=RF.most&&g.c<=g.pot+1e-9&&Math.abs(sum(g)-1)<1e-9&&g.k.every(v=>v>=0)),'living coral at '+L.length+' of '+G.length+' points, its cover '+RF.most+' at the most and its forms\' shares whole');
  ok(L.every(g=>g.h<RF.top&&g.h>-RF.red[3]&&g.w>0&&g.sub>RF.hard[0]),'none over the lowest tide ('+RF.top+' m), none on sand');
  const d=[0,1,2,3,4].map(k=>{let a=0,b=0;for(const g of L){a+=g.c*g.k[k]*-g.h;b+=g.c*g.k[k];}return a/b;});
  ok(d.every((v,k)=>!k||v>d[k-1]),'the forms go down in their order: heads '+d.map(v=>v.toFixed(0)).join(', ')+' m in the mean (heads, mounds, fingers, plates, the red farmer\'s)');
  ok(L.every(g=>g.k[4]===0||-g.h>RF.red[0]),'the red farmer only under '+RF.red[0]+' m');
  const M=G.filter(g=>g.w>0.99&&g.sub>RF.hard[1]),at=(a,b)=>{const v=M.filter(g=>-g.h>=a&&-g.h<b);return v.reduce((s,g)=>s+g.c,0)/v.length;},c=[[5,8],[12,17],[22,30],[40,55]].map(([a,b])=>at(a,b));
  ok(c[1]>0.45&&c[2]>0.45&&c[0]<c[1]&&c[3]<c[2]&&c[1]<0.75,'on the rock: '+c.map(v=>(100*v).toFixed(0)+'%').join(', ')+' living at 5–8, 12–17, 22–30 and 40–55 m (Kona\'s best sites are over half; the surf and the dark take the ends)');}
// 2. what it built
{let up=0,hi=-1e9,n=0;const H=G.map(g=>g.h);RF.on=false;const B=G.map(g=>Z.sample(g.x,g.z).h);RF.on=true;for(let i=0;i<G.length;i++){const e=H[i]-B[i];if(e<-1e-9)n++;if(e>0.05)hi=Math.max(hi,H[i]);up=Math.max(up,e);}
  ok(!n&&up>2&&up<6&&hi<=RF.top,'what it built stands up to '+up.toFixed(1)+' m over the lava, its top at '+hi.toFixed(1)+' m, and nowhere under it');}
// 3. the pieces
{const most=[[720,130,30],[320,140,45],[780,160,60],[260,130,30],[190,95,30],[45,27,0],[390,60,32],[300,185,100]],K=Z.RC_PK,G3=(k,c)=>Z.CORAL[k*3+c];let bad=[],inw=[],big=[],soft=[],tall=[],off=[],late=0,moved=0;for(const g of Z.CORAL){const id=g.k+'/'+g.c;if(g.tris>most[g.k][g.c])big.push(id+' '+g.tris);late+=g.late;if(!g.n){if(id!=='5/2')bad.push(id);continue;}
    const A=g.geo.attributes,p=A.position.array,nn=A.normal.array,c=A.color.array,x=A.next.array;if([p,nn,c,x].some(a=>a.some(v=>!Number.isFinite(v)))||p.length!==9*g.n||g.n%3||x.some(v=>v<0||v>=16777216||v!==Math.floor(v)))bad.push(id);
    let cut=0,hi=0;for(let i=0;i<p.length;i+=9){let one=true;for(let q=0;q<3;q++)if(nn[i+q]!==nn[i+3+q]||nn[i+q]!==nn[i+6+q]||c[i+q]!==c[i+3+q]||c[i+q]!==c[i+6+q])one=false;if(one)cut++;}for(let i=1;i<p.length;i+=3)hi=Math.max(hi,p[i]);if(cut!==3*g.tris)soft.push(id);if(g.k<5&&(hi>RC.tall[g.k]+0.02||(!g.c&&hi<RC.tall[g.k]-0.1)))tall.push(id+' '+hi.toFixed(2));
    for(let v=0;v<3;v++){let vol=0;for(let i=v*g.n;i<(v+1)*g.n;i+=3){const o=i*3;vol+=(p[o]*(p[o+4]*p[o+8]-p[o+5]*p[o+7])+p[o+1]*(p[o+5]*p[o+6]-p[o+3]*p[o+8])+p[o+2]*(p[o+3]*p[o+7]-p[o+4]*p[o+6]))/6;}if(vol<=0)inw.push(id+' v'+v);}
    const N=g.c<2?G3(g.k,g.c+1):null;if(N&&N.n)for(let v=0;v<3;v++){const S=new Set(),q=N.geo.attributes.position.array;for(let i=v*N.n;i<(v+1)*N.n;i++)S.add([q[i*3],q[i*3+1],q[i*3+2]].join());const T=new Set();for(let i=v*g.n;i<(v+1)*g.n;i++){const w=x[i*2],P=[Math.floor(w/65536),Math.floor(w/256)%256,w%256].map((u,j)=>Math.fround(u*K.s[j]+K.o[j]));T.add(P.join());moved++;}for(const s of S)if(!T.has(s))off.push(id+' v'+v);}}
  ok(Z.CORAL.length===24&&Z.CORAL.every((g,i)=>g.k*3+g.c===i)&&!bad.length,'the '+Z.CORAL.length+' pieces are whole numbers, the old frame\'s last copy empty: it is the ground\'s paint'+(bad.length?': '+bad:''));ok(!inw.length,'every skin faces out'+(inw.length?': '+inw:''));ok(!big.length,'none has more triangles than it was priced at'+(big.length?': '+big:''));
  ok(!soft.length,'all of it is cut, a face one normal and one colour'+(soft.length?': not '+soft:''));ok(!tall.length,'each stands as high as RC.tall says'+(tall.length?': not '+tall:''));
  ok(!late&&!off.length&&moved>5000,'every corner of a copy is a place the copy before it ends in, to the bit, and no triangle starts in a later one'+(off.length?': not '+off:''));}
// 4. a cell's pieces
const ci=Z.cellOf(X0-30),cj=Z.cellOf(Z0+110),key=Z.ckey(ci,cj);Z.CV.on=false;Z.loadChunkNow(ci,cj);let ch=Z.chunks.get(key);const E=ch.reef; // without the ground cover, which takes some of the living's places (test/small.js)
{const M=Float32Array.from(E.M),C=Float32Array.from(E.C);Z.unloadChunk(ch);Z.loadChunkNow(ci,cj);ch=Z.chunks.get(key);const F=ch.reef;ok(F.n===M.length/16&&F.n>3000&&F.M.every((v,i)=>v===M[i])&&F.C.every((v,i)=>v===C[i]),'a cell\'s '+F.n+' pieces are the same built twice, to the bit');}
{const F=ch.reef,nb=F.nb,kind=new Int8Array(F.n);for(let b=0;b<nb*nb;b++)for(let k=0;k<RC.n;k++)for(let n=F.S[b*RC.n+k];n<F.S[b*RC.n+k+1];n++)kind[n]=k;
  let off=0,wall=0,live=0,flat=0,top=-1e9;for(let n=0;n<F.n;n++){const o=n*16,x=ch.x0+F.M[o+12],z=ch.z0+F.M[o+14],h=ch.h(x,z),e=F.M[o+13]-h,edge=Math.min(F.M[o+12],F.M[o+14],Z.CELL-F.M[o+12],Z.CELL-F.M[o+14])<0;if(!edge&&(e<-0.031||e>0.18))off++;const s=Math.hypot(ch.h(x+1.1,z)-ch.h(x-1.1,z),ch.h(x,z+1.1)-ch.h(x,z-1.1))/2.2;if(s>1.95)wall++;if(kind[n]<5){top=Math.max(top,F.M[o+13]+RC.tall[kind[n]]*Math.hypot(F.M[o+4],F.M[o+5],F.M[o+6]));if(s<0.6)live++;}}
  for(let x=ch.x0+1;x<ch.x0+Z.CELL;x+=2)for(let z=ch.z0+1;z<ch.z0+Z.CELL;z+=2){const s=Math.hypot(ch.h(x+1.1,z)-ch.h(x-1.1,z),ch.h(x,z+1.1)-ch.h(x,z-1.1))/2.2;if(s<0.6&&!Z.rbAt(x,z).in&&!Z.rlAt(x,z).in)flat+=4*Z.reefAt(x,z,ch.h(x,z),ch.f(x,z)).c;}
  const want=flat/(RC.g*RC.g*0.866);ok(!off&&!wall,'each lies on the ground it was given ('+off+' off it), none on what stands on end');ok(Math.abs(live/want-1)<0.06,'as much is living as the rule says: '+live+' pieces, '+want.toFixed(0)+' expected');ok(top<-2.8,'the highest top is '+top.toFixed(1)+' m, under all but the lowest springs');}
Z.CV.on=true;Z.unloadChunk(ch);Z.loadChunkNow(ci,cj);ch=Z.chunks.get(key);
// how much of each form there is (v11.438): the benched ones, none; all of it again for the rest of this file, which is about the skin's machinery
const AMT=RC.amt.slice(),all=v=>{for(let k=0;k<RC.n;k++)RC.amt[k]=v?1:AMT[k];Z.RC_D.v=-1;};all(true);
// 5. a body
{const F=ch.reef,nb=F.nb;let n=-1;for(let b=0;b<nb*nb&&n<0;b++)for(let q=F.S[b*RC.n+1];q<F.S[b*RC.n+2];q++)if(F.M[q*16+5]>1){n=q;break;}
  const x=ch.x0+F.M[n*16+12],y=F.M[n*16+13],z=ch.z0+F.M[n*16+14],p=Z.V3(x,y+0.1,z),v=Z.V3(0,-3,0),r=Z.reefPush(ch,p,0.3,v),q=Z.V3(x,y+3,z);
  ok(r&&p.y>y+0.55&&p.y<y+1.4&&v.y>-1.2,'a body of 0.3 m inside a mound is put '+(p.y-y).toFixed(2)+' m up and stops falling');ok(!Z.reefPush(ch,q,0.3,null)&&q.y===y+3,'one three metres over it is left alone');}
// 6. drawn
{const D=Z.RC_D,cam=Z.camera,kn=Z.Q.lodNear,look=(x,y,z,yaw,roll,lens)=>{const e=cam.matrixWorld.elements,c=Math.cos(yaw||0),s=Math.sin(yaw||0),u=Math.cos(roll||0),v=Math.sin(roll||0);[c*u,v,-s*u,0,-c*v,u,s*v,0,s,0,c,0,x-Z.ORIGIN.x,y,z-Z.ORIGIN.z,1].forEach((q,i)=>e[i]=q);const p=cam.projectionMatrix.elements;p[0]=0.8*(lens||1);p[5]=1.4*(lens||1);Z.reefDraw();};
  const x=X0-30,z=Z0+130,y=ch.h(x,z)+3;look(x,y,z);const b=D.built,n=D.tot,t=D.tris,N=c=>D.m.reduce((s,m,q)=>s+(m&&m.visible&&Z.CORAL[q].c===c?m.count:0),0),near=N(0);look(x,y,z);
  ok(n>500&&N(0)+N(1)+N(2)===n&&near>0&&near<0.3*n&&t<8e5,'at 3 m over it '+n+' pieces are drawn, '+near+' of them whole, '+(t/1000).toFixed(0)+' thousand triangles');ok(D.built===b,'a still eye chooses nothing again');
  const deg=Math.PI/180;look(x,y,z,2*deg);const same=D.built===b;look(x,y,z,RC.turn*1.1*deg);const a=D.built;look(x,y,z,RC.turn*1.1*deg,RC.turn*1.1*deg);const r=D.built;look(x,y,z,RC.turn*1.1*deg,RC.turn*1.1*deg,1.05);ok(same&&a===b+1&&r===a+1&&D.built===r+1,'it is chosen again when the eye has turned '+RC.turn+' degrees, rolled as far, or its lens has changed');look(x,y,z);
  // every piece drawn as a copy is past where the copy before it ends, but for RC.move
  let early=0;const eye=[x,y,z],M=[0,1,2].map(c=>1/Z.RC_U.morph[c].value.y+Z.RC_U.morph[c].value.x);D.m.forEach((m,q)=>{if(!m||!m.visible)return;const c=Z.CORAL[q].c,I=m.instanceMatrix.array;for(let i=0;i<m.count;i++){const d=Math.hypot(I[i*16+12]+Z.ORIGIN.x-eye[0],I[i*16+13]-eye[1],I[i*16+14]+Z.ORIGIN.z-eye[2]);if(c&&d<M[c-1]+RC.move)early++;}});
  ok(!early&&M[0]<RC.d[0]*kn-RC.move&&M[1]<RC.d[1]*kn-RC.move,'no piece changes copy before its corners are in their last places');ok(Z.rcShare(RC.d[2],1)<0.35&&Z.rcShare(RC.thin[0]*0.9,1)===1,'at '+RC.d[2]+' m '+(100*Z.rcShare(RC.d[2],1)).toFixed(0)+'% of them are left, each wider for it');
  {const of=k=>D.m.reduce((s,m,q)=>s+(m&&m.visible&&(q/3|0)===k?m.count:0),0),K=['lvHead','lvDome','lvBush','lvShelf','lvRed','lvMat','lvCover'],F=Z.FX,was=K.map(k=>F[k]),full=of(1)+of(3);all(false);look(x,y,z);const few=of(1)+of(3),none=of(0)+of(2)+of(5);
    const dome=[0,0.3,0.6,1].map(v=>{F.lvDome=v;Z.reefAmt();look(x,y,z);return of(1);});K.forEach((k,i)=>F[k]=was[i]);Z.reefAmt();ok(none===0&&few>0&&few<0.45*full,'the heads, the thickets and the pads are on the bench; of the domes and shelves '+few+' of '+full+' are drawn');ok(dome[0]===0&&dome[1]>0&&dome[2]>dome[1]&&dome[3]>dome[2],'and the slider adds them: '+dome.join(', '));
    let under=0;for(let n=0;n<ch.reef.n;n++){const x=ch.x0+ch.reef.M[n*16+12],z=ch.z0+ch.reef.M[n*16+14];if(Z.rbAt(x,z).in||Z.rlAt(x,z).in)under++;}ok(under===0,'none lies under a block, a lip or what fell');all(true);}
  look(X0+5000,-10,Z0);ok(D.tot===0&&D.m.every(m=>!m||!m.visible),'and nothing of it is drawn 5 km off');}
log(fails?'coral: '+fails+' FAILED':'coral: ok');process.exit(fails?1:0);
