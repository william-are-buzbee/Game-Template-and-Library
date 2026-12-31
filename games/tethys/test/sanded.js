// test/sanded.js: the loose ground against what lies on it (v11.472, ROCKS.md "The bank"; src/sanded.js), in the cells of a wall's foot on sand, the open mud, a black shore, bare lava and dry land. 1. What stands on loose ground has its bank and what stands on bare rock has none. 2. The bank: every face
// up, its foot over the ground and against the thing, its end under the ground, no higher than SND.h and a slope allow, lower on land; at its end the ground's own colour, to a byte. 3. The ground's own mesh and what else is in the cell are as they are without it, and it is the same whichever cell was
// there first. 4. What it costs, in triangles. `node test/sanded.js`; V=1 says where it fails
const fs=require('fs'),path=require('path'),os=require('os'),ROOT=path.join(__dirname,'..');
const O=fs.readFileSync(ROOT+'/src/order.txt','utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');let js=O.map(n=>fs.readFileSync(ROOT+'/src/'+n+'.js','utf8')).join('\n');
js+='\nglobal.__L=[];{const o=sndCell;sndCell=function*(ch,L){__L.push([ch,L.slice()]);yield* o(ch,L);};}\nRB_OFF=false;global.__C={SND,SDK_O,FI,CELL,chunks,cellOf,loadChunkNow,unloadChunk,chunkIJ,hOut,sndLoose,sndFoot,sndTris};';
process.env.PICK='1';const log=console.log;console.log=()=>{};require('./stub.js');
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-sanded-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');require(tmp);console.log=log;const C=global.__C,{SND}=C,say=process.env.V?log:()=>{};
let fails=0;const ok=(c,s)=>{log((c?'  ok   ':'  FAIL ')+s);if(!c)fails++;};
log('sanded: the loose ground against what lies on it');
const AT={'the wall\'s foot':[-20105,8704],'the mud':[-32137,-8346],'the black shore':[-19628,8568],'the first bay':[-18720,9560],'young land':[-20930,-1330],'old land':[-33008,-10015],'dry land':[-32793,-10015],'spurs of lava':[-5478,14187]};
const S={with:0,should:0,none:0,on:0,down:0,flat:0,high:0,out:0,far:0,col:0,low:[0,0],tris:0,cells:0,rings:0,most:0,wetH:[],dryH:[],grit:0},NR=SND.t.length+2;
for(const k in AT){const [X,Z]=AT[k],i=C.cellOf(X),j=C.cellOf(Z);C.loadChunkNow(i,j);const ch=C.chunkIJ(i,j),L=__L.find(q=>q[0]===ch)[1],G=ch.terrain.geometry,A=n=>G.attributes[n].array,p=A('position'),nr=A('normal'),x=G.index.array,g=ch.ground;S.cells++;
  // what is there, and which of it has a bank
  for(const o of L){if(!C.sndFoot(ch,C.sndTris(o.geo),o.m.elements))continue;const q=C.SDK_O,cx=q.x,cz=q.z,top=q.top;let lo=1,hi=0;const r=Math.hypot(o.m.elements[0],o.m.elements[2]);for(let a=0;a<24;a++){const d=r*[0.7,1.4,2.2][a%3],w=C.sndLoose(ch,cx+Math.cos(a*0.2618)*d,cz+Math.sin(a*0.2618)*d,C.hOut(ch,cx,cz));lo=Math.min(lo,w);hi=Math.max(hi,w);}
    const b=g&&g.rings.find(R=>Math.abs(R[2]-cx)<1e-6&&Math.abs(R[3]-cz)<1e-6);if(hi===0){S.on++;if(b){S.none++;say('on rock',k,cx,cz);}}else if(lo>0.9&&top>0.6&&r>0.8){const e=2,sl=Math.hypot(C.hOut(ch,cx+e,cz)-C.hOut(ch,cx-e,cz),C.hOut(ch,cx,cz+e)-C.hOut(ch,cx,cz-e))/(2*e);if(sl<0.4&&C.hOut(ch,cx,cz)<-9){S.should++;if(b)S.with++;else say('bare',k,o.col&&'rock',cx.toFixed(0),cz.toFixed(0),r.toFixed(1),top.toFixed(1));}}}
  if(!g){say(k,'no bank',L.length);continue;}const t=(x.length-g.i)/3;say(k,L.length,'things',g.rings.length,'banks',t,'triangles');S.tris+=t;S.most=Math.max(S.most,t);S.rings+=g.rings.length;
  for(let q=g.i;q<x.length;q+=3){const a=x[q]*3,b=x[q+1]*3,c=x[q+2]*3,ny=(p[b+2]-p[a+2])*(p[c]-p[a])-(p[b]-p[a])*(p[c+2]-p[a+2]);if(Math.min(x[q],x[q+1],x[q+2])<g.v)S.flat++;if(!(ny>-1e-7))S.down++;}
  const y=n=>p[n*3+1]-C.hOut(ch,p[n*3]+ch.ox,p[n*3+2]+ch.oz);let G5=g.v;
  for(const [st,n,cx,cz,r,H] of g.rings){let h=0;for(let q=0;q<n;q++){const v=st+g.v+q*NR,e=v+NR-1;h=Math.max(h,y(v+1));if(y(v+1)<-0.09)S.low[0]++;if(y(e)>-0.01)S.low[1]++;if(Math.hypot(p[e*3]+ch.ox-cx,p[e*3+2]+ch.oz-cz)>r*4+4)S.far++;if(!(nr[e*4+1]>0))S.down++;}
    if(h>SND.h[2]*2.3||h>H*2.3+r*0.3)S.high++;const dry=C.hOut(ch,cx,cz)>6;(dry?S.dryH:S.wetH).push(h/r);}
  // its end against the ground's own points there: the colour between the four of its square
  for(const [st,n] of g.rings)for(let q=0;q<n;q+=3){const e=st+g.v+q*NR+NR-1,X=p[e*3]+ch.ox-ch.x0,Y=p[e*3+2]+ch.oz-ch.z0,s=C.CELL/48;if(X<0||Y<0||X>C.CELL||Y>C.CELL)continue;const a=Math.min(47,Math.floor(X/s)),b=Math.min(47,Math.floor(Y/s)),lo=[1e9,1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9,-1e9];let f=0;
      const near=ch.__pt||(ch.__pt=(()=>{const M=new Map();for(let v=0;v<g.v;v++){const u=(p[v*3]+ch.ox-ch.x0)/s,w=(p[v*3+2]+ch.oz-ch.z0)/s;if(Math.abs(u-Math.round(u))<1e-3&&Math.abs(w-Math.round(w))<1e-3)M.set(Math.round(w)*64+Math.round(u),v);}return M;})());
      for(let d=0;d<4;d++){const v=near.get((b+(d>>1))*64+a+(d&1));if(v===undefined)continue;f++;for(let c=0;c<4;c++){const w=A('aSand')[v*4+c];lo[c]=Math.min(lo[c],w);hi[c]=Math.max(hi[c],w);}}
      if(f<4){S.flat++;continue;}S.rim=(S.rim||0)+1;for(let c=0;c<4;c++){const w=A('aSand')[e*4+c];if(w<lo[c]-1||w>hi[c]+1){S.col++;break;}}}}
const mid=L=>L.sort((a,b)=>a-b)[L.length>>1]||0;
ok(S.rings>100&&S.should>25&&S.with>=S.should*0.97,S.rings+' banks in '+S.cells+' cells; of the '+S.should+' things on loose level ground under the breakers '+S.with+' have one');
ok(S.on>10&&S.none===0,'of the '+S.on+' on bare rock '+S.none+' have one');
ok(!S.down&&!S.flat,'every face up ('+S.down+' down), none of them tied to the ground\'s own points ('+S.flat+')');
ok(!S.low[0]&&!S.low[1]&&!S.far&&!S.high,'its foot over the ground ('+S.low[0]+' not), its end under it ('+S.low[1]+' not), near the thing ('+S.far+' not) and no higher than it may be ('+S.high+' are)');
ok(S.rim>300&&!S.col,'at its end the ground\'s own colour: '+S.col+' of '+S.rim+' points another');
ok(S.dryH.length>5&&mid(S.dryH)<0.8*mid(S.wetH),'as high as '+(100*mid(S.wetH)).toFixed(0)+'% of the thing\'s radius under water and '+(100*mid(S.dryH)).toFixed(0)+'% on land, at the middle one');
ok(S.tris/S.cells<7500&&S.most<19000,'it costs '+(S.tris/S.cells).toFixed(0)+' triangles a cell here, where there is most of it, and '+S.most+' at most');
// ---- the rest of the cell is as it was, and the bank the same whichever cell was there first ----
{const [X,Z]=AT['the wall\'s foot'],i=C.cellOf(X),j=C.cellOf(Z),snap=()=>{const ch=C.chunkIJ(i,j),G=ch.terrain.geometry;return {ch:ch,p:G.attributes.position.array,c:G.attributes.aSand.array,x:G.index.array,n:ch.meshes.length,s:ch.solids.length,f:ch.pooled.length};},drop=()=>{for(const c of [...C.chunks.values()])C.unloadChunk(c);};
  const a=snap();drop();C.loadChunkNow(i+1,j);C.loadChunkNow(i,j+1);C.loadChunkNow(i,j);const b=snap();let d=a.p.length===b.p.length?0:1;for(let q=0;q<a.p.length;q++)if(a.p[q]!==b.p[q])d++;for(let q=0;q<a.c.length;q++)if(a.c[q]!==b.c[q])d++;ok(d===0,'the same whichever cell was there first: '+d+' numbers differ');
  drop();SND.on=false;C.loadChunkNow(i,j);SND.on=true;const c=snap(),g=a.ch.ground;let e=c.p.length===g.v*3&&c.x.length===g.i?0:1;for(let q=0;q<c.p.length;q++)if(c.p[q]!==a.p[q])e++;for(let q=0;q<c.x.length;q++)if(c.x[q]!==a.x[q])e++;ok(e===0&&c.n===a.n&&c.s===a.s&&c.f===a.f,'the ground\'s own mesh, the solids and what grows are as they are without it ('+e+' numbers differ), and no mesh is added');}
log(fails?'sanded: '+fails+' FAILED':'sanded: ok');process.exit(fails?1:0);
