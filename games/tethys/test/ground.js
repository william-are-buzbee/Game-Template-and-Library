// test/ground.js — the fine ground (v11.400; chunks.js FINE, fineGrid, buildTerrain; DESIGN "The fine ground"). At ten kinds of ground (a cove, a flow's chutes, the coast, a wall, the slope, land, the open floor, an old island's shallows, an atoll, a reef's lagoon with the old volcano standing out of its sand), the cell and its two neighbours:
// 1. the mesh is whole: every triangle faces up, no edge is left open but the cell's own, and together they cover the cell once. 2. Two cells agree along the edge they share: the same points, at the same height, with the same normal and the same colours,
// so no gap and no line. 3. What is drawn is what is stood on: ch.h at a triangle's middle is the triangle. 4. It is the world's own ground, to what FINE lets go. 5. Points are spent where the ground bends: few on the open floor. 6. No loose rock on
// a wall: no boulder, and no fallen block, on ground steeper than REST_SLOPE under the whole of it. 7. Nothing about a cell's ground goes by which cells were there first.
// (All of it of the ground's own triangles: the sand banked against the rocks is on the end of the same mesh, and is test/sanded.js's, v11.472.) 8. The line between sand and rock is only where there is a margin (scene.js SRL.edge): in a cove, not on a flat floor that is half of each, where it cut puddles, nor on land; and the rock is one colour across it (world.js LAG_FE: a lagoon's outcrops had a pale rim) (the person, 28 Dec 2026). In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__G={sampleH,CELL,cellOf,genChunk,chunkIJ,chunks,ckey,rocksGen,REST_SLOPE,FINE,FLORA_BY_ID,ORIGIN,OS,osBare,osPlace};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-ground-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const Z=global.__G,C=Z.CELL;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('ground: the cells\' fine ground');
const AT={cove:[5463,-2183],chutes:[5567,-1904],coast:[-5478,14187],wall:[-42629,-20629],slope:[8000,-6000],land:[-20930,-1330],open:[30000,30000],shallows:[52000,-26000],rise:[87944,-16795],atoll:[109800,4000],lagoon:[109420,-6783]},all={},grids=new Map();
// v11.484: the shallows' flat floor, half sand and half rock, was at (87944, -16795), which is a lagoon's reef now. The floor is another of the same kind, on no reef; the reef stays as `rise`. At its edge
// the ground turns from sand to rock within half a metre, and a reef builds 3 to 4 m on the rock and none on the sand (world.js reefLand): a small wall, as in the first bay, and none of the other places here had one. So where the ground there climbs steeper than 45 degrees the height is measured across the face, as the cliff's is, to the same 0.35 m
// the old shore's cliff (v11.446; on every steep coast since v11.447, the slope's cell here): the ground folded by its own height, 9 to 19 m nearly upright in a step or two of the grid. A height off by a metre there is a hand's breadth across the face, so on it both are measured across the face, and the open ground keeps its own limits
const fold=(x,z)=>Z.osPlace(x,z)>0&&[[0,0],[2,0],[-2,0],[0,2],[0,-2]].some(([a,b])=>Math.abs(Z.sampleH(x+a,z+b)-Z.osBare(()=>Z.sampleH(x+a,z+b)))>0.5),cliff={n:0,drawn:0,world:0};
const run=(i,j)=>{const g=Z.genChunk(i,j);while(!g.next().done);return Z.chunkIJ(i,j);};
const STEP={n:0,d:0};let off=0,steep=0,blocks=0,fallen=0,hang=0;
for(const k in AT){const ci=Z.cellOf(AT[k][0]),cj=Z.cellOf(AT[k][1]),B=[[0,0],[1,0],[0,1]].map(d=>run(ci+d[0],cj+d[1]));
  const T=B.map(ch=>{const g=ch.terrain.geometry,p=g.attributes.position.array,x=g.index.array.subarray(0,ch.ground?ch.ground.i:undefined),E=new Map();let down=0,area=0,open=0,over=0,apart=0;
    for(let t=0;t<x.length;t+=3){const a=x[t]*3,b=x[t+1]*3,c=x[t+2]*3,ny=(p[b+2]-p[a+2])*(p[c]-p[a])-(p[b]-p[a])*(p[c+2]-p[a+2]);if(!(ny>1e-9))down++;area+=ny/2;
      for(const [s,e] of [[x[t],x[t+1]],[x[t+1],x[t+2]],[x[t+2],x[t]]]){const q=s<e?s*1e6+e:e*1e6+s;E.set(q,(E.get(q)||0)+1);}
      const mx=ch.ox+(p[a]+p[b]+p[c])/3,mz=ch.oz+(p[a+2]+p[b+2]+p[c+2])/3,d=Math.abs(ch.h(mx,mz)-(p[a+1]+p[b+1]+p[c+1])/3);if(d>0.35&&fold(mx,mz)){const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];cliff.n++;cliff.drawn=Math.max(cliff.drawn,d*Math.abs(uz*vx-ux*vz)/Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx));}else{let e=d;if(k==='rise'&&d>0.35){const h=(a,b)=>ch.h(mx+a,mz+b),g=Math.hypot(h(0.5,0)-h(-0.5,0),h(0,0.5)-h(0,-0.5));if(g>1){e=d/Math.hypot(1,g);STEP.n++;STEP.d=Math.max(STEP.d,e);}}apart=Math.max(apart,e);}}
    const X0=ch.x0-ch.ox,Z0=ch.z0-ch.oz,rim=new Set();for(const [q,n] of E){if(n===2)continue;if(n>2){over++;continue;}const a=Math.floor(q/1e6)*3,b=(q%1e6)*3,on=(c,v)=>Math.abs(p[a+c]-v)<1e-2&&Math.abs(p[b+c]-v)<1e-2;if(on(0,X0)||on(0,X0+C)||on(2,Z0)||on(2,Z0+C)){rim.add(a/3);rim.add(b/3);}else open++;}
    return {ch,g,p,n:x.length/3,down,open,over,area:area/C/C,apart,rim:[...rim]};});
  ok(T.every(t=>!t.down&&!t.open&&!t.over&&Math.abs(t.area-1)<1e-4),k+': '+T.map(t=>t.n).join(', ')+' triangles, none facing down ('+T.map(t=>t.down)+'), no edge open ('+T.map(t=>t.open)+') or shared by three ('+T.map(t=>t.over)+'), the cell covered once ('+T.map(t=>t.area.toFixed(5))+')');
  const edge=(t,c,v)=>new Map(t.rim.filter(i=>Math.abs(t.p[i*3+c]+(c?t.ch.oz:t.ch.ox)-v)<1e-2).map(i=>[(t.p[i*3+2-c]+(c?t.ch.ox:t.ch.oz)).toFixed(2),i])),D={miss:0,h:0,n:0,c:0},A=T[0];let pts=0;
  for(const [t,c] of [[T[1],0],[T[2],2]]){const v=(c?A.ch.z0:A.ch.x0)+C,a=edge(A,c,v),b=edge(t,c,v);pts+=a.size;D.miss+=Math.abs(a.size-b.size);
    for(const [z,i] of a){const q=b.get(z);if(q===undefined){D.miss++;continue;}D.h=Math.max(D.h,Math.abs(A.p[i*3+1]-t.p[q*3+1]));
      for(const [nm,key] of [['normal','n'],['aSand','c'],['aRock','c']]){const m=A.g.attributes[nm].array,w=t.g.attributes[nm].array;for(let e=0;e<(key==='n'?3:4);e++)D[key]=Math.max(D[key],Math.abs(m[i*4+e]-w[q*4+e]));}}}
  ok(pts>=194&&!D.miss&&D.h<1e-5&&D.n<=1&&D.c<=1,'  across its two edges '+pts+' points, '+D.miss+' missing on one side; height within '+D.h.toExponential(0)+' m, normal '+D.n+' of 32767, colour '+D.c+' of 255');
  all[k]=T;let e=0;for(let q=0;q<4000;q++){const x=A.ch.x0+((q*0.618034)%1)*C,z=A.ch.z0+((q*0.754878)%1)*C;const d=Math.abs(A.ch.h(x,z)-Z.sampleH(x,z));if(d>1.2&&fold(x,z))cliff.world=Math.max(cliff.world,d/Math.hypot(1,A.ch.h(x+0.5,z)-A.ch.h(x-0.5,z),A.ch.h(x,z+0.5)-A.ch.h(x,z-0.5)));else e=Math.max(e,d);}off=Math.max(off,e);
  grids.set(k,Float32Array.from(A.ch.hf));
  const slope=(x,z,r)=>{const R=Math.max(2,r);return Math.hypot(Z.sampleH(x+R,z)-Z.sampleH(x-R,z),Z.sampleH(x,z+R)-Z.sampleH(x,z-R))/(2*R);};
  for(const d of [[0,0],[1,0],[0,1]]){const g=Z.rocksGen(ci+d[0],cj+d[1]);let r;do r=g.next();while(!r.done);for(const s of r.value){blocks++;const e=s.m.elements;if(slope(s.x,s.z,Math.hypot(e[4],e[5],e[6]))>Z.REST_SLOPE+0.02)steep++;}}
  const F=Z.FLORA_BY_ID.ledge;for(const t of T)for(const P of t.ch.pooled)if(P.f===F||P.id==='ledge'||P.geo===F.geo)for(const b of P.blocks)if(b.ch===t.ch)for(let n=b.start;n<b.start+b.count;n++){fallen++;const M=P.im.instanceMatrix.array,o=n*16,s=Math.hypot(M[o+4],M[o+5],M[o+6]),x=M[o+12]+Z.ORIGIN.x,z=M[o+14]+Z.ORIGIN.z;if(M[o+13]-s>t.ch.h(x,z)+0.1)hang++;}}
const worst=Math.max(...Object.values(all).flat().map(t=>t.apart));
ok(worst<0.35,'what is drawn is what is stood on: ch.h at every triangle\'s middle within '+worst.toFixed(2)+' m of the triangle (a square\'s middle against its two triangles; '+STEP.n+' on the faces of a reef\'s steps, within '+STEP.d.toFixed(2)+' across them)');
ok(off<1.2,'and it is the world\'s own ground: sampleH within '+off.toFixed(2)+' m at '+(4000*Object.keys(AT).length).toLocaleString('en')+' points');
ok(cliff.n>20&&cliff.drawn<1.3&&cliff.world<0.5,'on the old shore\'s cliff, across its face: what is drawn within '+cliff.drawn.toFixed(2)+' m of what is stood on (over 0.35 up and down at '+cliff.n+' triangles), and the ground within '+cliff.world.toFixed(2)+' of the world\'s');
ok(all.open[0].n<8000&&all.chutes[0].n>4*all.open[0].n,'points where the ground bends: '+all.open[0].n+' triangles on the open floor, '+all.chutes[0].n+' in the chutes');
ok(blocks>100&&steep===0,blocks+' boulders, '+steep+' on ground steeper than '+Z.REST_SLOPE);
ok(fallen>10&&hang===0,fallen+' fallen blocks at the walls\' feet, '+hang+' clear of the ground');
{const i=Z.cellOf(AT.wall[0]),j=Z.cellOf(AT.wall[1]);Z.chunks.clear();const a=run(i+1,j+1),b=run(i,j),g=grids.get('wall');let d=0;for(let n=0;n<g.length;n++)if(b.hf[n]!==g[n])d++;ok(!!a&&d===0,'the same ground whichever cell was there first: '+d+' of '+g.length+' points differ');}
{const S={};for(const k in all){const s=S[k]={mid:0,line:0,full:0,dry:0,wet:0}; // mid, line: of the place's own cell, at the 4.5 m grid's points (the mesh's own crowd where the ground bends, which is where a line belongs), on ground flatter than 0.33
  for(const T of all[k]){const p=T.p,a=T.g.attributes.aSand.array,b=T.g.attributes.aRock.array,m=T.g.attributes.normal.array;for(let n=0;n<p.length/3;n++){const h=p[n*3+1],q=a[n*4+3]/255,w=Math.min(1,(b[n*4+3]-128)/63.5);if(h>6){s.dry++;if(w>0.01)s.wet++;}else if(h<-3&&q>0.25&&q<0.75){if(w>0.95)s.full++;const u=p[n*3]/4.48,v=p[n*3+2]/4.48;if(T===all[k][0]&&Math.abs(u-Math.round(u))<0.01&&Math.abs(v-Math.round(v))<0.01&&m[n*4+1]>0.95*32767){s.mid++;if(w>0.5)s.line++;}}}}}
  const pc=s=>(100*s.line/Math.max(1,s.mid)).toFixed(0)+'%';
  ok(S.cove.full>200&&S.chutes.full>200,'a line where sand meets rock: '+S.cove.full+' points of a margin in the cove, '+S.chutes.full+' in the chutes');
  ok(S.shallows.mid>300&&S.atoll.mid>300&&S.shallows.line<0.15*S.shallows.mid&&S.atoll.line<0.15*S.atoll.mid,'and none on a flat floor that is half of each: '+pc(S.shallows)+' of '+S.shallows.mid+' such points in the shallows, '+pc(S.atoll)+' of '+S.atoll.mid+' on the atoll');
  ok(S.land.dry>2000&&Object.values(S).every(s=>s.wet===0),'nor on land: '+S.land.dry+' points, '+S.land.wet+' with one');}
{let n=0,s=0,m=0;for(const T of all.lagoon){const a=T.g.attributes.aSand.array,b=T.g.attributes.aRock.array,x=T.g.index.array;for(let t=0;t<x.length;t++){const u=x[t],v=x[t%3===2?t-2:t+1];if((a[u*4+3]<128)===(a[v*4+3]<128)||b[u*4+3]<186||b[v*4+3]<186)continue;let d=0;for(let c=0;c<3;c++)d=Math.max(d,Math.abs(b[u*4+c]-b[v*4+c]));n++;s+=d;m=Math.max(m,d);}}
  ok(n>200&&s/n<10,'the rock is one colour across its line in the lagoon: '+(s/n).toFixed(1)+' of 255 apart on the mean of '+n+' sides that cross it, '+m+' at most');}
log(fails?'ground: '+fails+' FAILED':'ground: ok');process.exit(fails?1:0);
