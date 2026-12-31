// test/patch.js: the lagoons' patch reefs (v11.NNN, CORAL.md "The patch reefs"; world.js `PR`, `reefUp`, the bare ring `GZ`; young.js `ygStill`), on two banks, an atoll and behind a barrier.
// 1. What stands up out of a lagoon's floor is rock with coral on it, and sand lies on the floor and in the hollows, rubble between. 2. None of it stands over the lowest tide. 3. Outside every rim the ground is, to the bit, what it is with the rule off.
// 4. Each carries the new reef: big shapes, half-grown, young. 5. A bare ring goes round each and then the grass begins; wider round a big reef than a small one; the paint and the plants alike.
// `node test/patch.js`; V=1 says more
const fs=require('fs'),path=require('path'),os=require('os'),ROOT=process.env.BASE||path.join(__dirname,'..');
const O=fs.readFileSync(ROOT+'/src/order.txt','utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');let js=O.map(n=>fs.readFileSync(ROOT+'/src/'+n+'.js','utf8')).join('\n');
js+='\nconst opt=f=>{try{return f();}catch(e){return null;}};global.__C={RB,YG,FI,NF,CELL,sample,reefAt,reefHome,rbEach,rbOn,rbBare,osBare,ygHalf,ygGroup,meadowCover,MEADOW_SP,POOLS,ORIGIN,chunks,cellOf,loadChunkNow,unloadChunk,crop:opt(()=>gzCrop),old:opt(()=>(PR_OLD,v=>{PR_OLD=v;}))};';
process.env.PICK='1';const log=console.log;console.log=()=>{};require('./stub.js');
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-patch-'+process.pid+'-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');require(tmp);console.log=log;const C=global.__C,{RB,YG,FI}=C,F=new Float32Array(C.NF),say=process.env.V?log:()=>{};
let fails=0;const ok=(c,s)=>{log((c?'  ok   ':'  FAIL ')+s);if(!c)fails++;};const pc=v=>Math.round(100*v)+'%';
const bare=fn=>C.rbBare(()=>C.osBare(fn)),at=(x,z)=>{const h=C.sample(x,z,F).h;return {h:h,s:F[FI.sub],lag:F[FI.shel],c:C.reefAt(x,z,h,F).c};};
let seed=5;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
// the four places: a box each, the lagoon floor's depth there, and how little of a rise's ground may be rock
const PLACES=[['a bank',196000,68000,6000,0.5],['another',208000,60500,6000,0.5],['an atoll',70600,25400,4000,0.4],['behind a barrier',110800,6300,2600,0.3]];
bare(()=>{for(const [n,x0,z0,W,least] of PLACES){const g=W/150,H=new Float32Array(150*150),L=[];for(let j=0;j<150;j++)for(let i=0;i<150;i++){const o=at(x0+(i+.5)*g,z0+(j+.5)*g);L.push(o);H[j*150+i]=o.h;}
  const inn=L.filter(o=>o.lag>0.95&&o.h>-60),sorted=inn.map(o=>o.h).sort((a,b)=>a-b),floor=sorted[Math.floor(sorted.length*0.4)],up=inn.filter(o=>o.h>floor+(n[0]==='b'?2:5)),low=inn.filter(o=>o.h<floor+1);
  const rock=up.filter(o=>o.s>0.8).length/up.length,sand=up.filter(o=>o.s<0.45).length/up.length,rub=up.filter(o=>o.s>=0.45&&o.s<=0.8).length/up.length,coral=up.filter(o=>o.c>0.2).length/up.length,flat=low.filter(o=>o.s<0.45).length/low.length,over=up.filter(o=>o.s>0.6&&o.h>RB.top).length/up.length,top=Math.max(...up.filter(o=>o.s>0.6).map(o=>o.h));
  ok(rock>=least&&coral>=least*0.7,n+': what stands up out of the lagoon\'s floor is rock, '+pc(rock)+' of it, and coral has '+pc(coral));
  ok(sand>0.05&&rub>0.015&&flat>0.95,'  with sand in its hollows ('+pc(sand)+'), rubble between ('+pc(rub)+') and the floor round it sand ('+pc(flat)+')');
  ok(over<0.02&&top<-3.9&&top>-9,'  and next to none of it over the lowest tide ('+(100*over).toFixed(1)+'%, a knoll\'s head; the highest at '+top.toFixed(1)+' m)');}});
// no hard edge: from sand to rock takes some metres
bare(()=>{let n=0,sharp=0;for(let k=0;k<400;k++){const x=196000+rnd()*6000,z=68000+rnd()*6000,a=rnd()*6.283,ux=Math.cos(a),uz=Math.sin(a);let p=at(x,z).s;for(let d=2;d<200;d+=2){const s=at(x+ux*d,z+uz*d).s;if(p<0.45&&s>0.45){n++;let q=s;for(let e=2;e<=2;e+=2)q=at(x+ux*(d+e),z+uz*(d+e)).s;if(q>0.85)sharp++;}p=s;}}
  ok(n>10&&sharp/n<0.15,'no hard edge: of '+n+' crossings from sand to rock '+sharp+' are done in two metres');});
// outside the rims, to the bit. Not `rel`, how far the ground stands over what lies round it: an island's own rock that stands up out of a lagoon is no lagoon (shel 0), and what lies round it is the lagoon's floor
if(C.old){let n=0,d=0,i=0;for(const [x,z,r] of [[44367,-17093,17000],[99327,-4894,28000],[72588,27404,7000],[199000,71000,40000],[-18700,9470,400],[0,0,60000]])for(let k=0;k<2500;k++){const X=x+(rnd()*2-1)*r,Z=z+(rnd()*2-1)*r,a=C.sample(X,Z,F).h,A=Array.from(F);C.old(true);const b=C.sample(X,Z,F).h;C.old(false);if(A[FI.shel]>0||F[FI.shel]>0){i++;continue;}n++;if(a!==b||A.some((v,q)=>v!==F[q]&&q!==FI.rel)){d++;say(X.toFixed(1),Z.toFixed(1),a,b,A.map((v,q)=>v!==F[q]?q+':'+v+'>'+F[q]:'').join(' '));}}
  ok(n>9000&&d===0,'outside every rim the ground is what it is with the rule off, to the bit ('+n+' places, '+i+' more inside)');}else ok(false,'outside every rim the ground is what it is with the rule off: there is no rule');
// the new reef on one
C.rbOn(()=>{const X=198310,Z=70500,R=180,inn=p=>p&&Math.hypot(p.x-X,p.z-Z)<R,big=new Set();let half=0,young=0;C.rbEach(X-R,Z-R,X+R,Z+R,b=>{if(inn(b))big.add(b);});for(let j=Math.floor((Z-R)/YG.half.g);j*YG.half.g<Z+R;j++)for(let i=Math.floor((X-R)/YG.half.g);i*YG.half.g<X+R;i++)if(inn(C.ygHalf(i,j)))half++;
  for(let j=Math.floor((Z-R)/YG.g);j*YG.g<Z+R;j++)for(let i=Math.floor((X-R)/YG.g);i*YG.g<X+R;i++)for(const p of C.ygGroup(i,j)||[])if(inn(p))young++;
  ok(big.size>=15&&big.size<90&&half>40&&half<260&&young>200,'one of them carries the new reef: '+big.size+' big shapes, '+half+' half-grown, '+young+' young');});
// the bare ring: where the grass is half cropped, how far the nearest rock is, by how much rock is about
if(C.crop)bare(()=>{const W=[[],[]],rock=(x,z)=>at(x,z).s>0.6,reach=(x,z)=>{for(let d=2;d<44;d+=2)for(let k=0;k<20;k++)if(rock(x+d*Math.cos(k*0.314),z+d*Math.sin(k*0.314)))return d;return 44;};let edge=0,ne=0;
  for(let k=0;k<30000&&W[0].length+W[1].length<240;k++){const [x0,z0,r]=k%2?[198310,70500,200]:[112100,7300,900],x=x0+(rnd()*2-1)*r,z=z0+(rnd()*2-1)*r,c=C.crop(x,z);if(c<0.35||c>0.65)continue;if(rock(x,z))continue;let m=0;for(let q=0;q<60;q++){const w=q*2.399963,v=45*Math.sqrt((q+.5)/60);if(rock(x+v*Math.cos(w),z+v*Math.sin(w)))m++;}if(m<9||m>18)W[m>18?1:0].push(reach(x,z));}
  for(let k=0;k<6000&&ne<150;k++){const x=198310+(rnd()*2-1)*200,z=70500+(rnd()*2-1)*200;if(rock(x,z)||reach(x,z)>2)continue;ne++;if(C.crop(x,z)>0.8)edge++;}
  const mid=L=>L.sort((a,b)=>a-b)[L.length>>1];say(W.map(L=>L.join(' ')).join(' | '));ok(ne>60&&edge/ne>0.9,'no grass at a reef\'s edge ('+pc(edge/ne)+' of '+ne+' places within two metres)');
  ok(W[0].length>20&&W[1].length>20&&mid(W[0])>=4&&mid(W[1])<=26&&mid(W[1])>mid(W[0])+2,'the grass begins some '+mid(W[0])+' m out where there is little reef about and '+mid(W[1])+' where there is much');
  let far=0;for(let k=0;k<200;k++)far=Math.max(far,C.crop(198950+rnd()*200,70350+rnd()*200));ok(far===0,'and none is cropped half a kilometre out ('+far+')');});
else ok(false,'a bare ring round each: there is none');
// and the plants as they are laid: none of the grass within three metres of the reef, and some within sixty
{const X=198310,Z=70500,i0=C.cellOf(X),j0=C.cellOf(Z);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)C.loadChunkNow(i0+i,j0+j);const ids=new Set(C.MEADOW_SP.map(f=>f.id));let on=0,n=0;
  for(const [,P] of C.POOLS){if(!P.f||!ids.has(P.f.id))continue;const a=P.im.instanceMatrix.array,cap=a.length/16;for(let q=0;q<cap;q++){const x=a[q*16+12]+C.ORIGIN.x,z=a[q*16+14]+C.ORIGIN.z,y=a[q*16+13];if(!(y<-1)||Math.hypot(x-X,z-Z)>320)continue;n++;let hit=false;bare(()=>{for(let k=0;k<6&&!hit;k++)if(at(x+3*Math.cos(k),z+3*Math.sin(k)).s>0.8)hit=true;});if(hit)on++;}}
  ok(n>60&&on/n<0.03,'the grass as it is laid: '+n+' tufts within 320 m, '+on+' of them on the reef or against it');}
log(fails?fails+' FAILED':'patch: all ok');process.exit(fails?1:0);
