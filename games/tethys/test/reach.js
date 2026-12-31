// Headless check of where the sea can get to (v11.476, src/reach.js, WATER.md Part 10): on a made shore with a beach, a flat, hollows and a basin behind high ground, no water without a way to the sea,
// at any tide, over a wave's whole run, in the trades and in a gale; the waves never bare a place the tide covers; a hollow the sea has left keeps its water at its lip; the shaders' sums the physics'.
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__r={RCH,RCH_O,RCH_D,WAY,WAY_K,WAY_G,WAY_EDGE,WAY_POOLS,wayBuild,wayStep,wayEdge,wayEdgeDraw,wayPools,wayPoolsDraw,waySea,wayRun,reachAt,reachGLSL,waveH,wmWave,chunks,ckey,cellOf,CELL,HALF,FG1,FM,CH_RES,EDGE_U,smooth,clamp,TIDE_A1,set v(x){CHUNK_V=x;},set chop(x){SEA_CHOP=x;},get chop(){return SEA_CHOP;},set t(x){t=x;},get t(){return t;},set T(x){TIDE=x;}};';
const tmp=path.join(require('os').tmpdir(),'tethys_reach_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');process.env.PICK='1';
require('./stub.js');require(tmp);fs.unlinkSync(tmp);
const R=global.__r,K=R.RCH,N=K.N;let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++;};
// ---- a made shore: the sea to the west, the land up to the east
const ci=0,cj=0,X0=(ci-2)*R.CELL-R.HALF,Z0=(cj-2)*R.CELL-R.HALF,W=5*R.CELL,g=(x,a,b)=>Math.exp(-(((x-a)/b)**2));
const ground=(x,z)=>{const u=x-X0,v=z-Z0,wob=6*Math.sin(v*0.03)+3*Math.sin(v*0.011+1);let h;
  if(v<W*0.35)h=-20+(u+wob)*0.045; // a plain beach
  else if(v<W*0.7){const s=u+wob;h=s<330?-9+s*0.02:s<350?-2.4+(s-330)*0.1:s<560?-0.4+0.12*Math.sin(u*0.11)*Math.sin(v*0.09)+(s-350)*0.0006:-0.27+(s-560)*0.07;} // a flat at the tide's height, a hand high and low, behind a rim
  else h=-16+(u+wob)*0.04;
  h-=3.2*g(u,420,16)*g(v,W*0.2,14)+1.1*g(u,455,9)*g(v,W*0.5,12)+1.5*g(u,520,20)*g(v,W*0.85,16); // hollows
  const bx=(u-800)/70,bz=(v-W*0.5)/70,b=Math.hypot(bx,bz);if(b<1.6)h=b<1?-3:Math.max(h,9); // a basin under the tide, high ground all round
  return h;};
for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const hf=new Float32Array(R.FG1*R.FG1),s=R.CELL/(R.FG1-1);for(let j=0;j<R.FG1;j++)for(let i=0;i<R.FG1;i++)hf[j*R.FG1+i]=ground(a*R.CELL-R.HALF+i*s,b*R.CELL-R.HALF+j*s);R.chunks.set(R.ckey(a,b),{hf,i:a,j:b});}
R.v=1;ok(R.wayBuild(ci,cj,true)&&R.WAY.on,'the first map is found whole');
const M=R.WAY.m,st=R.CELL/K.n,S0=M.S.slice(),E0=M.E.slice(),H=M.H;
{let lo=0,eo=0;for(let k=0;k<N*N;k++){if(M.S[k]<H[k]-1e-5&&H[k]<K.hi)lo++;if(M.E[k]<M.S[k]-K.db)eo++;}ok(!lo&&!eo,'the lip is never under the ground, nor a wave\'s way in under the tide\'s ('+lo+', '+eo+')');}
const flood=W=>{const o=new Uint8Array(N*N),q=[];for(let k=0;k<N*N;k++)if(H[k]<=K.lo&&W[k]){o[k]=1;q.push(k);}for(let j=0;j<N;j++)for(const i of [0,N-1])for(const k of [j*N+i,i*N+j])if(W[k]&&!o[k]){o[k]=1;q.push(k);}
  while(q.length){const k=q.pop(),i=k%N,j=(k-i)/N;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const x=i+a,y=j+b;if(x<0||y<0||x>=N||y>=N)continue;const m=y*N+x;if(W[m]&&!o[m]){o[m]=1;q.push(m);}}}return o;};
// ---- the lip against a flood of the ground itself
{let off=0,n=0,cut=0;for(const T of [-4,-2.5,-1,-0.4,-0.3,0,1,2.5,4.4]){const w=new Uint8Array(N*N);for(let k=0;k<N*N;k++)w[k]=H[k]<T?1:0;const o=flood(w);for(let k=0;k<N*N;k++){if(H[k]<=K.lo||H[k]>=K.hi||Math.abs(M.S[k]-T)<K.db*2)continue;n++;if((M.S[k]<T)!==!!o[k])off++;if(w[k]&&!o[k])cut++;}}
  ok(!off,`the sea is where the ground's own flood is, at nine tides: ${off} of ${n} points off, and ${cut} under the tide that no water can get to`);ok(cut>2000,'and the made shore has such places to get wrong');}
// ---- the water over time
const at=(i,j,o)=>{o[0]=Math.max(H[j*N+i],K.enc[0]);o[1]=M.S[j*N+i];o[2]=M.E[j*N+i];return o;},o=new Float32Array(3),e0=Math.ceil(K.edge[1]*N)+1;
for(const [chop,name] of [[1,'the trades'],[2,'a gale']]){R.chop=chop;let orph=0,wet=0,run=0,bare=0,minD=9,pools=0,moved=0;
  for(const T of [-3,-0.42,-0.3,0,0.4,2]){R.T=T;let last=null;for(let q=0;q<8;q++){R.t=500+q*1.35;const w=new Uint8Array(N*N);for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){if(H[k]<=K.lo){w[k]=1;continue;}if(H[k]>=K.hi)continue;at(i,j,o);const s=R.waySea(M.x0+i*st,M.z0+j*st,o,1);w[k]=s.wet?1:0;if(s.wet&&o[1]>=T)run++;}
    const f=flood(w);for(let k=0;k<N*N;k++)if(w[k]&&H[k]>K.lo){wet++;if(!f[k])orph++;}if(last)for(let k=0;k<N*N;k++)if(w[k]!==last[k])moved++;last=w;}
    for(let j=e0;j<N-e0;j+=3)for(let i=e0;i<N-e0;i+=3){const k=j*N+i;if(H[k]<=K.lo||H[k]>4.4)continue;const x=M.x0+i*st,z=M.z0+j*st;if(M.S[k]<T-0.02){for(let q=0;q<5;q++){R.t=700+q*2.3;const d=R.waveH(x,z)-M.S[k];minD=Math.min(minD,d);if(d<-0.01)bare++;}}
      else if(M.S[k]>T+1.2&&M.S[k]<K.top&&M.S[k]-H[k]>0.1){R.t=900;const a=R.waveH(x,z);R.t=904;pools++;if(Math.abs(a-M.S[k])>0.011||R.waveH(x,z)!==a)pools=-1e9;}}}
  ok(!orph,`in ${name}: ${orph} of ${wet} wet points have no wet way back to the sea, over six tides and a wave's run at each`);
  ok(run>200&&moved>200,`in ${name}: and the waves do run up the shore (${run} points over the tide wet, ${moved} changes)`);
  ok(!bare,`in ${name}: no wave bares what the tide covers (least depth over the lip ${minD.toFixed(3)} m)`);ok(pools>50,`in ${name}: a hollow the sea has left stands at its lip, and still (${pools} points)`);}
R.chop=1;
// ---- a hollow through a tide, and the basin the sea cannot get to
{const px=X0+420,pz=Z0+W*0.2;R.t=600;R.T=4.4;const hi=R.waveH(px,pz);R.T=-4.4;const lo=R.waveH(px,pz);R.reachAt(px,pz,o);ok(hi>o[1]+3&&Math.abs(lo-o[1])<0.02&&o[1]-o[0]>1,`the deep hollow: under the sea at high water (${hi.toFixed(2)}), at its lip at low (${lo.toFixed(2)}, ${(o[1]-o[0]).toFixed(1)} m deep)`);
  const bx=X0+800,bz=Z0+W*0.5;R.T=0;ok(ground(bx,bz)<-2.5&&R.waveH(bx,bz)<ground(bx,bz),'a basin under the tide behind high ground is dry');}
// ---- found a frame's share at a time, it is the same map
{R.v=2;let n=0;while(!R.wayBuild(ci,cj,false)&&n<500)n++;const B=R.WAY.m;let d=0;for(let k=0;k<N*N;k++)if(B.S[k]!==S0[k]||B.E[k]!==E0[k])d++;ok(n>3&&n<500&&!d,`in slices of ${K.per} points over ${n+1} frames: the same map (${d} points differ)`);ok(!R.wayBuild(ci,cj,false)&&R.WAY.st===0,'and nothing more is done until a cell comes or goes');}
// ---- the edge's sheet: every square that can be wet and is not deep is in the stretch drawn, and the squares left to the sea's sheet are the others
{let miss=0,dbl=0,hole=0,most=0;R.wayEdge();for(const T of [-4,-1.2,-0.35,0.2,3])for(const chop of [1,2]){R.T=T;R.chop=chop;R.wayEdgeDraw();const top=T+K.run*(1+R.WAY_G*(chop-1)),I=R.WAY_K.ix,d=R.WAY_EDGE.o.geometry.drawRange,mine=new Set();for(let q=d.start;q<d.start+d.count;q+=6)mine.add(I[q]);most=Math.max(most,mine.size);
    for(let j=e0;j<N-1-e0;j++)for(let i=e0;i<N-1-e0;i++){const k=j*N+i,l=Math.min(R.WAY.m.S[k],R.WAY.m.S[k+1],R.WAY.m.S[k+N],R.WAY.m.S[k+N+1]);if(l>T-K.deep+K.kdb&&l<top&&!mine.has(k))miss++;const half=R.RCH_D[k*4+3],e=half>>10,v=(half?(1+(half&1023)/1024)*2**(e-15):0)*K.enc[1]+K.enc[0],out=v>R.EDGE_U.x&&v<R.EDGE_U.y;if(out&&!mine.has(k)&&l<top)hole++;if(!out&&mine.has(k)){let rim=l>=top-K.kdb;for(let b=-1;b<2&&!rim;b++)for(let a=-1;a<2;a++)if(!mine.has(k+b*N+a)){rim=true;break;}if(!rim)dbl++;}}}
  R.chop=1;ok(!miss&&!dbl&&!hole,`the water's edge is one stretch of the squares at any tide (${miss} left out), and the sea's own sheet leaves out just those but a square's overlap (${hole} drawn by neither, ${dbl} by both further in); at most ${most} squares`);}
{R.wayPools();R.T=-4.4;R.wayPoolsDraw();const P=R.WAY_POOLS,a=P.o.geometry.drawRange.count/6;R.T=4.6;R.wayPoolsDraw();ok(P.n>5&&a===P.n&&!P.o.visible,`the pools: ${P.n} strips, all drawn at the lowest water and none at the highest`);}
// ---- the shaders' sums are the physics'
{const src=R.reachGLSL('q','CH'),b=src.slice(src.indexOf('float ds='),src.lastIndexOf('}')).replace(/float /g,'var ').replace(/([^;{}]*)\?([^;:]*):([^;]*);/g,'$1?$2:$3;');
  const f=new Function('n','p','dw','T','t','k','CH','sin','max','min','smoothstep','mix','clamp','vec3','var reachQ;'+b),ss=(a,c,x)=>{const q=Math.min(Math.max((x-a)/(c-a),0),1);return q*q*(3-2*q);};let e=0,w=0,n=0;
  for(const chop of [1,1.7])for(const T of [-2,-0.3,0.5])for(let q=0;q<400;q++){R.chop=chop;R.T=T;R.t=300+q*0.37;const x=X0+80+(q*37)%900,z=Z0+80+(q*91)%900;if(!R.reachAt(x,z,o))continue;const s=R.waySea(x,z,o,1),v=f({x:o[0],y:o[1],z:o[2]},{x,y:z},{x:3,y:R.wmWave(x,z)},T,R.t,1,chop,Math.sin,Math.max,Math.min,ss,(a,c,k)=>a+(c-a)*k,R.clamp,(a,c,d)=>[a,c,d]);n++;e=Math.max(e,Math.abs(v[1]-s.up));if((v[2]>0.5)!==s.wet)w++;}
  R.chop=1;ok(n>1500&&e<1e-3&&!w,`the shaders' lift and water's edge are the physics' (${n} points, ${e.toExponential(1)} m, ${w} wet on one side only)`);}
console.log(bad?'reach: '+bad+' FAILED':'reach: ok');process.exit(bad?1:0);
