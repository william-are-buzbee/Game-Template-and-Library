// test/coral.js — the reef is the ground (v11.404; world.js RF, reefAt, reefLand; src/coral.js; CORAL.md). 1. The rule: living cover between nothing and RF.most, its forms' shares whole; none over the lowest tide, on sand or outside the patch; the forms in their order by depth, the red farmer last and only where the green light is going.
// 2. What it built keeps under the lowest tide, and outside the patch the sea floor is what it was. 3. The pieces: closed skins facing out, whole numbers, one index for a copy's three variants, no more triangles than the frame was priced at; what lives is cut (each triangle its own normal and one colour) and the old frame is smooth; each as tall as RC.tall says. 4. A cell's pieces: the same built twice, to the bit; on the ground, not over it nor under;
// as much living as the rule says; none standing on end; no plant of the floor grown through them. 5. A body is put out of one it is in and left alone over it. 6. Drawn: only where there is reef, near ones whole and far ones not, nothing chosen again while the eye is still. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__C={sample,RF,RC,FI,reefAt,reefPlace,reefLand,reefPush,reefDraw,RC_D,RC_Q,CORAL,CELL,chunks,cellOf,ckey,loadChunkNow,unloadChunk,camera,V3,ORIGIN};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-coral-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const Z=global.__C,{RF,RC,FI}=Z;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('coral: the reef is the ground');
// 1. the rule
const [X0,Z0,R0]=RF.at[0],G=[];for(let x=X0-R0-60;x<=X0+R0+60;x+=4)for(let z=Z0-R0-60;z<=Z0+R0+60;z+=4){const s=Z.sample(x,z),f=Float64Array.from(s.f),o=Z.reefAt(x,z,s.h,f);G.push({x,z,h:s.h,c:o.c,pot:o.pot,old:o.old,k:Array.from(o.k),sub:f[FI.sub],w:Z.reefPlace(x,z)});}
{const L=G.filter(g=>g.c>0),sum=g=>g.k.reduce((a,b)=>a+b,0);
  ok(L.length>2000&&L.every(g=>g.c<=RF.most&&g.c<=g.pot+1e-9&&Math.abs(sum(g)-1)<1e-9&&g.k.every(v=>v>=0)),'living coral at '+L.length+' of '+G.length+' points, its cover '+RF.most+' at the most and its forms\' shares whole');
  ok(L.every(g=>g.h<RF.top&&g.h>-RF.red[3]&&g.w>0&&g.sub>RF.hard[0]),'none over the lowest tide ('+RF.top+' m), none on sand, none outside the patch');
  const d=[0,1,2,3,4].map(k=>{let a=0,b=0;for(const g of L){a+=g.c*g.k[k]*-g.h;b+=g.c*g.k[k];}return a/b;});
  ok(d.every((v,k)=>!k||v>d[k-1]),'the forms go down in their order: heads '+d.map(v=>v.toFixed(0)).join(', ')+' m in the mean (heads, mounds, fingers, plates, the red farmer\'s)');
  ok(L.every(g=>g.k[4]===0||-g.h>RF.red[0]),'the red farmer only under '+RF.red[0]+' m');
  const M=G.filter(g=>g.w>0.99&&g.sub>RF.hard[1]),at=(a,b)=>{const v=M.filter(g=>-g.h>=a&&-g.h<b);return v.reduce((s,g)=>s+g.c,0)/v.length;},c=[[5,8],[12,17],[22,30],[40,55]].map(([a,b])=>at(a,b));
  ok(c[1]>0.45&&c[2]>0.45&&c[0]<c[1]&&c[3]<c[2]&&c[1]<0.75,'on the rock: '+c.map(v=>(100*v).toFixed(0)+'%').join(', ')+' living at 5–8, 12–17, 22–30 and 40–55 m (Kona\'s best sites are over half; the surf and the dark take the ends)');}
// 2. what it built
{let up=0,hi=-1e9,n=0;const at=RF.at,H=G.map(g=>g.h);RF.at=[];const B=G.map(g=>Z.sample(g.x,g.z).h);RF.at=at;for(let i=0;i<G.length;i++){const e=H[i]-B[i];if(G[i].w===0){if(e!==0)n++;continue;}if(e<-1e-9)n++;if(e>0.05)hi=Math.max(hi,H[i]);up=Math.max(up,e);}
  ok(!n&&up>2&&up<6&&hi<=RF.top,'what it built stands up to '+up.toFixed(1)+' m over the lava, its top at '+hi.toFixed(1)+' m, and the sea floor outside the patch is as it was');}
// 3. the pieces
{const most=[[720,130],[320,140],[780,160],[260,130],[190,95],[460,130,24]];let bad=[],inw=[],big=[],soft=[],tall=[];for(const g of Z.CORAL){const p=g.geo.attributes.position.array,nn=g.geo.attributes.normal.array,c=g.geo.attributes.color.array,t=g.ix.length/3,id=g.k+'/'+g.c;
    if([p,nn,c].some(a=>a.some(v=>!Number.isFinite(v)))||g.ix.some(i=>i<0||i>=g.n)||p.length!==9*g.n)bad.push(id);if(t>most[g.k][g.c])big.push(id+' '+t);
    let cut=0,hi=0;for(let i=0;i<g.ix.length;i+=3){const a=g.ix[i]*3,b=g.ix[i+1]*3,d=g.ix[i+2]*3;let one=true;for(let q=0;q<3;q++)if(nn[a+q]!==nn[b+q]||nn[b+q]!==nn[d+q]||c[a+q]!==c[b+q]||c[b+q]!==c[d+q])one=false;if(one)cut++;}for(let i=1;i<p.length;i+=3)hi=Math.max(hi,p[i]);if(g.k<5?cut!==t:cut>0)soft.push(id);if(g.k<5&&(hi>RC.tall[g.k]+0.02||(!g.c&&hi<RC.tall[g.k]-0.1)))tall.push(id+' '+hi.toFixed(2));
    for(let v=0;v<3;v++){let vol=0;for(let i=0;i<g.ix.length;i+=3){const q=j=>{const o=(g.ix[i+j]+v*g.n)*3;return [p[o],p[o+1],p[o+2]];},a=q(0),b=q(1),d=q(2);vol+=(a[0]*(b[1]*d[2]-b[2]*d[1])+a[1]*(b[2]*d[0]-b[0]*d[2])+a[2]*(b[0]*d[1]-b[1]*d[0]))/6;}if(vol<=0)inw.push(id+' v'+v);}}
  ok(Z.CORAL.length===13&&Z.RC_Q.length===RC.n&&Z.RC_Q.every((Q,k)=>Q.length===3&&Q.every(q=>Z.CORAL[q].k===k))&&!bad.length,'the '+Z.CORAL.length+' pieces are whole numbers and one index each'+(bad.length?': '+bad:''));ok(!inw.length,'every skin faces out'+(inw.length?': '+inw:''));ok(!big.length,'none has more triangles than it was priced at'+(big.length?': '+big:''));
  ok(!soft.length,'what lives is cut, a face one normal and one colour, and the old frame is smooth'+(soft.length?': not '+soft:''));ok(!tall.length,'each stands as high as RC.tall says'+(tall.length?': not '+tall:''));}
// 4. a cell's pieces
const ci=Z.cellOf(X0-30),cj=Z.cellOf(Z0+110),key=Z.ckey(ci,cj);Z.loadChunkNow(ci,cj);let ch=Z.chunks.get(key);const E=ch.reef;
{const M=Float32Array.from(E.M),C=Float32Array.from(E.C);Z.unloadChunk(ch);Z.loadChunkNow(ci,cj);ch=Z.chunks.get(key);const F=ch.reef;ok(F.n===M.length/16&&F.n>3000&&F.M.every((v,i)=>v===M[i])&&F.C.every((v,i)=>v===C[i]),'a cell\'s '+F.n+' pieces are the same built twice, to the bit');}
{const F=ch.reef,nb=F.nb,kind=new Int8Array(F.n);for(let b=0;b<nb*nb;b++)for(let k=0;k<RC.n;k++)for(let n=F.S[b*RC.n+k];n<F.S[b*RC.n+k+1];n++)kind[n]=k;
  let off=0,wall=0,live=0,flat=0,top=-1e9;for(let n=0;n<F.n;n++){const o=n*16,x=ch.x0+F.M[o+12],z=ch.z0+F.M[o+14],h=ch.h(x,z),e=F.M[o+13]-h,edge=Math.min(F.M[o+12],F.M[o+14],Z.CELL-F.M[o+12],Z.CELL-F.M[o+14])<0;if(!edge&&(e<-0.031||e>0.18))off++;const s=Math.hypot(ch.h(x+1.1,z)-ch.h(x-1.1,z),ch.h(x,z+1.1)-ch.h(x,z-1.1))/2.2;if(s>1.95)wall++;if(kind[n]<5){top=Math.max(top,F.M[o+13]+RC.tall[kind[n]]*Math.hypot(F.M[o+4],F.M[o+5],F.M[o+6]));if(s<0.6)live++;}}
  for(let x=ch.x0+1;x<ch.x0+Z.CELL;x+=2)for(let z=ch.z0+1;z<ch.z0+Z.CELL;z+=2){const s=Math.hypot(ch.h(x+1.1,z)-ch.h(x-1.1,z),ch.h(x,z+1.1)-ch.h(x,z-1.1))/2.2;if(s<0.6)flat+=4*Z.reefAt(x,z,ch.h(x,z),ch.f(x,z)).c;}
  const want=flat/(RC.g*RC.g*0.866);ok(!off&&!wall,'each lies on the ground it was given ('+off+' off it), none on what stands on end');ok(Math.abs(live/want-1)<0.06,'as much is living as the rule says: '+live+' pieces, '+want.toFixed(0)+' expected');ok(top<-2.8,'the highest top is '+top.toFixed(1)+' m, under all but the lowest springs');}
// 5. a body
{const F=ch.reef,nb=F.nb;let n=-1;for(let b=0;b<nb*nb&&n<0;b++)for(let q=F.S[b*RC.n+1];q<F.S[b*RC.n+2];q++)if(F.M[q*16+5]>1){n=q;break;}
  const x=ch.x0+F.M[n*16+12],y=F.M[n*16+13],z=ch.z0+F.M[n*16+14],p=Z.V3(x,y+0.1,z),v=Z.V3(0,-3,0),r=Z.reefPush(ch,p,0.3,v),q=Z.V3(x,y+3,z);
  ok(r&&p.y>y+0.55&&p.y<y+1.4&&v.y>-1.2,'a body of 0.3 m inside a mound is put '+(p.y-y).toFixed(2)+' m up and stops falling');ok(!Z.reefPush(ch,q,0.3,null)&&q.y===y+3,'one three metres over it is left alone');}
// 6. drawn
{const D=Z.RC_D,cam=Z.camera,look=(x,y,z)=>{const e=cam.matrixWorld.elements;for(let i=0;i<16;i++)e[i]=i%5?0:1;e[12]=x-Z.ORIGIN.x;e[13]=y;e[14]=z-Z.ORIGIN.z;const p=cam.projectionMatrix.elements;p[0]=0.8;p[5]=1.4;D.x=NaN;};
  const x=X0-30,z=Z0+130;look(x,ch.h(x,z)+3,z);Z.reefDraw();const b=D.built,n=D.tot,t=D.tris,near=D.m.filter((m,q)=>m&&m.visible&&Z.CORAL[q].c===0).reduce((s,m)=>s+m.count,0),all=D.m.filter(m=>m&&m.visible).reduce((s,m)=>s+m.count,0);Z.reefDraw();
  ok(n>500&&all===n&&near>0&&near<0.6*n&&t<8e5,'at 3 m over it '+n+' pieces are drawn, '+near+' of them whole, '+(t/1000).toFixed(0)+' thousand triangles');ok(D.built===b,'a still eye chooses nothing again');
  look(X0+5000,-10,Z0);Z.reefDraw();ok(D.tot===0&&D.m.every(m=>!m||!m.visible),'and nothing of it is drawn 5 km off');}
log(fails?'coral: '+fails+' FAILED':'coral: ok');process.exit(fails?1:0);
