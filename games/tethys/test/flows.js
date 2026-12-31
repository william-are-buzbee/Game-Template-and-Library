// test/flows.js — a young coast's ground (v11.NNN; world.js LVS, lavaStep, coneAt, _wbl; region.js VNT, rgValleys, RG_CNE, rgCones; chunks.js SHORE_SAND.top; ledges.js; ARCHIPELAGO.md "A young coast's ground"). On m168, the volcano
// still building: 1. tops standing 10 m or more over their saddle, a km², on the floor of the great scar and over the whole land: Earth's young islands have 0.03–0.18, the noise's mounds had 1.20 and 0.72. 2. Ground no water could
// leave (closed hollows over 3 m deep): Earth's 0.05% outside craters, the mounds' 7.3%. 3. The land goes down in steps, their edges steep. 4. The scar, 194,000 years old, is cut by no valley, and nor is ground whose building has not long ended; the old shields are cut deep.
// 5. The cones: a few, on the rift arms, 45–150 m high, straight sides near 31°, a crater. 6. The drowned ground of the scar's shore, and the two bays, as it was. 7. An old island's beach colour stops at the beach. 8. The places for rock: every kind, the same whatever is asked first. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__W={sample,sampleH,ISLANDS,rgSlumpy,rgVentEnd,islandH,_islNew,_lvs,recLoc,anT,CNE,VNT,REGION,terrainColor,fixF,SHORE_SAND,FI,NF,ledgeSites,ledgeAt,TAU};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-flows-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const Z=global.__W;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('flows: a young coast\'s ground');
const V=Z.ISLANDS.filter(Z.rgSlumpy);ok(V.length===1&&!!V[0].cone&&!!V[0].vly,'one volcano is still building and big enough: '+V.map(R=>R.id));const R=V[0],m=Z.REGION.M.find(q=>q.id===R.id);
const grid=(x0,z0,x1,z1,d)=>{const w=Math.round((x1-x0)/d),n=Math.round((z1-z0)/d),h=new Float32Array(w*n);for(let j=0;j<n;j++)for(let i=0;i<w;i++)h[j*w+i]=Z.sampleH(x0+(i+0.5)*d,z0+(j+0.5)*d);return {w,n,h,d};};
const N8=w=>[1,-1,w,-w,w+1,w-1,-w+1,-w-1];
// tops: from the highest down, joining; where two meet the lower one's height over the meeting is what it stands
const tops=(G,hi)=>{const h=G.h,I=[];for(let k=0;k<h.length;k++)if(h[k]>5)I.push(k);I.sort((a,b)=>h[b]-h[a]);const P=new Int32Array(h.length).fill(-1),K=new Int32Array(h.length),f=a=>{while(P[a]!==a)a=P[a]=P[P[a]];return a;};let n=0,land=0;
  for(const p of I){if(h[p]<hi)land++;P[p]=p;K[p]=p;for(const d of N8(G.w)){const q=p+d;if(q<0||q>=h.length||P[q]<0||Math.abs(p%G.w-q%G.w)>1)continue;let a=f(q),b=f(p);if(a===b)continue;if(h[K[a]]<h[K[b]]){const t=a;a=b;b=t;}const s=h[K[b]]-h[p];if(s>=10&&s<250&&h[K[b]]<hi)n++;P[b]=a;}}
  return {n,km2:land*G.d*G.d/1e6};};
// hollows: the sea let in from the edge and the shore, over the lowest way (a heap); what stays under it could not drain
const hollows=G=>{const h=G.h,F=new Float32Array(h.length).fill(1e9),q=[],up=(k,v)=>{let i=q.length;q.push([v,k]);while(i){const p=(i-1)>>1;if(q[p][0]<=v)break;q[i]=q[p];i=p;}q[i]=[v,k];},pop=()=>{const t=q[0],e=q.pop();if(q.length){let i=0;for(;;){let c=2*i+1;if(c>=q.length)break;if(c+1<q.length&&q[c+1][0]<q[c][0])c++;if(q[c][0]>=e[0])break;q[i]=q[c];i=c;}q[i]=e;}return t;};
  for(let k=0;k<h.length;k++){const i=k%G.w,j=(k-i)/G.w;if(h[k]<1.5||!i||!j||i===G.w-1||j===G.n-1){F[k]=h[k];up(k,h[k]);}}
  while(q.length){const [v,k]=pop();if(v>F[k])continue;for(const d of N8(G.w)){const c=k+d;if(c<0||c>=h.length||Math.abs(k%G.w-c%G.w)>1)continue;const y=Math.max(v,h[c]);if(y<F[c]){F[c]=y;up(c,y);}}}
  let n=0,l=0;for(let k=0;k<h.length;k++)if(h[k]>5){l++;if(F[k]-h[k]>3)n++;}return n/l;};
const A=grid(-38000,-16000,-26000,-6000,40),B=grid(R.x-24000,R.z-24000,R.x+24000,R.z+34000,80),tA=tops(A,600),tB=tops(B,600),hA=hollows(A),hB=hollows(B);
ok(tA.n/tA.km2<0.15,'tops on the scar\'s floor: '+tA.n+' on '+tA.km2.toFixed(0)+' km², '+(tA.n/tA.km2).toFixed(2)+' a km² (1.20 before; Earth 0.03–0.18)');
ok(tB.n>2&&tB.n/tB.km2<0.12,'tops on the whole land: '+tB.n+' on '+tB.km2.toFixed(0)+' km², '+(tB.n/tB.km2).toFixed(2)+' a km² (0.72 before)');
ok(hA<0.003&&hB<0.012,'closed hollows over 3 m deep: '+(100*hA).toFixed(2)+'% of the scar\'s floor (7.3 before), '+(100*hB).toFixed(2)+'% of all the land, the caldera with it (3.3)');
{let st=0,n=0,near=0,e=4;const O=Z._islNew();for(let k=0;k<6000;k++){const x=-34000+7000*((k*0.7548776662)%1),z=-14000+5000*((k*0.5698402910)%1),h=Z.sampleH(x,z);if(h<25)continue;Z.islandH(R,x,z,O);n++;if(Z._lvs.T<2.5||Math.abs(Z._lvs.d)>0.4*Z._lvs.T)continue;near++;const s=Math.hypot(Z.sampleH(x+e,z)-Z.sampleH(x-e,z),Z.sampleH(x,z+e)-Z.sampleH(x,z-e))/(2*e);if(s>0.45)st++;}
  ok(near>0.02*n&&near<0.3*n&&st>0.8*near,'the floor goes down in steps: '+(100*near/n).toFixed(0)+'% of it is an edge of 2.5 m or more, '+(100*st/near).toFixed(0)+'% of those over 24° steep');}
{const O=Z._islNew(),V0=R.vly,P=[],C=[];let young=0,yn=0,deep=0,on=0;for(let k=0;k<60000;k++){const x=R.x-26000+52000*((k*0.7548776662)%1),z=R.z-26000+60000*((k*0.5698402910)%1),h=Z.islandH(R,x,z,O);if(h<20||Z.recLoc(R,x-R.x,z-R.z)>R.land.r)continue;const cut=Z._lvs.cut,sc=Z._lvs.scar;if(sc>0.95)P.push([x,z]);
    const t=Z.rgVentEnd(R,m,x,z);if(t<-0.1){yn++;if(cut>20)young++;}else if(t>1.5&&sc===0){on++;if(cut>20)C.push(cut);deep=Math.max(deep,cut);}}
  const a=P.map(p=>Z.sampleH(p[0],p[1]));R.vly=Object.assign({},V0,{M:V0.M.map((v,i)=>i%7===6?0:v),S:V0.S.map((v,i)=>i%7===6?0:v)});let same=0,off=0;P.forEach((p,i)=>{const d=Math.abs(Z.sampleH(p[0],p[1])-a[i]);if(d<0.5)same++;off=Math.max(off,d);});R.vly=V0;
  ok(P.length>1000&&same===P.length,'no valley in a slide\'s floor: the ground within half a metre with and without them at '+same+' of '+P.length+' places ('+off.toFixed(2)+' m at most: the headwall\'s own rain reads the slope over it)');
  ok(yn>2000&&young<0.02*yn,'none on the volcano still building: over 20 m deep at '+young+' of '+yn+' places');
  ok(C.length>0.08*on&&deep>350,'the shields done 1.5 Myr ago and more are cut: over 20 m deep on '+(100*C.length/on).toFixed(0)+'% of them, '+deep.toFixed(0)+' m at the deepest');}
{const C=R.cone,n=C.length/Z.CNE.n;let bad=[],hs=[];for(let k=0;k<n;k++){const o=k*Z.CNE.n,x=C[o],z=C[o+1],H=C[o+2],b=C[o+3],c=C[o+4],sl=[],top=[];const rx=x-R.x,rz=z-R.z,l=Math.hypot(rx,rz),px=-rz/l,pz=rx/l; /* across the slope: the hill it stands on left out */
    for(const s of [1,-1]){const f=d=>Z.sampleH(x+s*px*d,z+s*pz*d);sl.push((f(c+0.3*(b-c))-f(c+0.8*(b-c)))/(0.5*(b-c)));top.push(f(c)-f(1.25*b));}
    const s=Math.atan((sl[0]+sl[1])/2)*57.3,t=(top[0]+top[1])/2,cr=(Z.sampleH(x+px*c,z+pz*c)+Z.sampleH(x-px*c,z-pz*c))/2-Z.sampleH(x,z);hs.push(t);if(!(s>24&&s<38&&t>0.6*H&&t<1.5*H&&cr>0.1*H))bad.push([Math.round(x),Math.round(z),H,s.toFixed(0)+'°',t.toFixed(0)+' m','crater '+cr.toFixed(0)].join(' '));}
  ok(n>=8&&n<=24&&bad.length<=1,n+' cones on the rift arms, '+Math.min(...hs).toFixed(0)+'–'+Math.max(...hs).toFixed(0)+' m high, sides near 31°, a crater in each'+(bad.length?'; not so: '+bad.join('; '):''));}
// 6: heights of v11.463's world, metres: the two bays' (world.js RF.home), the scar's shore and its pools, the old shore's place off the first bay
{const Q=PINS();let w=0;for(const [x,z,h] of Q)w=Math.max(w,Math.abs(Z.sampleH(x,z)-h));ok(w<0.01,'the drowned ground as it was: '+Q.length+' places in and by the two bays and along the scar\'s shore, '+w.toFixed(3)+' m off at most');}
{const S=Z.SHORE_SAND,sand=S.reef.slice(),old=Z.ISLANDS.find(q=>q.id==='m109'),f=new Float32Array(Z.NF),a=[0,0,0],b=[0,0,0];let hi=0,lo=0,nh=0,nl=0;for(let k=0;k<40000&&(nh<400||nl<30);k++){const t=k*2.39996,r=(0.75+0.5*((k*0.4142135624)%1))*old.land.r*old.sc*0.8,x=old.x+r*Math.cos(t),z=old.z+r*Math.sin(t),h=Z.sample(x,z,f).h;if(h<1||h>40||(h>3&&h<7))continue;const sl=Math.hypot(Z.sampleH(x+4,z)-Z.sampleH(x-4,z),Z.sampleH(x,z+4)-Z.sampleH(x,z-4))/8;if(h<3&&sl>0.15)continue;Z.sample(x,z,f);const F=Z.fixF(f,sl);
    S.reef=sand;Z.terrainColor(x,z,h,F,sl,a,0,null);S.reef=[1,0,1];Z.terrainColor(x,z,h,F,sl,b,0,null);const d=Math.abs(a[1]-b[1]);if(h>7){nh++;hi=Math.max(hi,d);}else{nl++;lo+=d;}}
  S.reef=sand;ok(nh>100&&nl>10&&hi<1e-6&&lo/nl>0.15,'an old island\'s sand stops at its beach: none of its colour at '+nh+' places over 7 m, '+(lo/nl).toFixed(2)+' of it at '+nl+' under 3 m');}
{const by={},L=[[-27500,-15900],[-3400,-18700],[-32600,-9400]].map(p=>Z.ledgeSites(p[0]-900,p[1]-900,p[0]+900,p[1]+900));for(const l of L)for(const o of l)by[o.k]=(by[o.k]||0)+1;const all=L[1],half=Z.ledgeSites(-4300,-19600,-3400,-17800).concat(Z.ledgeSites(-3400,-19600,-2500,-17800)),key=o=>o.k+Math.round(o.x*10)+','+Math.round(o.z*10),S=new Set(half.map(key));
  ok(['front','gully','scar','head'].every(k=>by[k]>3)&&all.length===half.length&&all.every(o=>S.has(key(o))),'places for rock to stand: '+Object.keys(by).map(k=>k+' '+by[k]).join(', ')+' in three boxes of 3.2 km², the same asked whole or in halves');
  const f=L[1].filter(o=>o.k==='gully');ok(f.every(o=>Math.abs(Math.hypot(o.nx,o.nz)-1)<1e-6&&Z.sampleH(o.x+6*o.nx,o.z+6*o.nz)<Z.sampleH(o.x-6*o.nx,o.z-6*o.nz)&&o.q>=0&&o.q<=1),'each says which way is down');}
log(fails?'flows: '+fails+' FAILED':'flows: ok');process.exit(fails?1:0);
function PINS(){return [[-18700,9470,-6.566],[-18687,9325,-5.334],[-18531,9690,-11.804],[-18903,9434,-16.769],[-18624,9422,-5.34],[-18779,9318,-2.593],[-18426,9570,-6.661],[-26170,-2200,-12.5],[-26373,-2014,-24.704],[-26155,-2369,-15.655],[-25973,-1943,-55.559],[-26407,-2242,-43.6],[-26081,-2256,-17.171],[-26246,-1916,-9.674],[-26262,-2377,-10.68],[-25851,-2083,0.516],[-32107,-8685,-10.861],[-31960,-8459,-7.194],[-32321,-8701,-0.788],[-31498,-8113,-19.32],[-32011,-8615,-9.383],[-32184,-8707,-12.694],[-31962,-8520,-9.626],[-35109,-11608,-7.485],[-34272,-11645,-2.174],[-35124,-11243,-0.691],[-34259,-10733,-2.873],[-35070,-11103,-9.9],[-34092,-10788,-22.657],[-25200,-1300,0.372],[-24694,-640,-4.627],[-25809,-1408,-17.857],[-24972,-1445,3.021],[-24959,-533,-34.54],[-19140,9920,-156.57],[-19125,9746,-144.288],[-18938,10184,-159.683]];}
