// reach.js — where the sea can get to, on the shore round the player (v11.NNN; WATER.md Part 10).
//
// The person, 30 Dec 2026 (report #467): "The game currently just allows the water to clip through the land at whatever elevation it's at … a pocket of isolated area
// that goes around the water line will have water just spontaneous clip up from the floor and then disappear." To v11.466 the sea was one sheet that went up and down with
// the tide and the waves, and any ground under it was wet, with no question of how the water came there: on a flat shelf at the tide's height every wave stood whole
// patches of water up out of the floor and took them away again.
//
// Water comes to a place by a way from the sea, and a way is as high as its highest point. So for the 25 cells round the player (the near map of the ground the shore's foam
// has, 2.2 m to a point) three heights are kept at each point:
//   H the ground, as the terrain draws it;
//   S the lip: the least, over every way from the open sea, of the highest ground on it. Out of a hollow it is the ground itself; in one, the hollow's rim;
//   E the head a wave needs to run up to here: as S, but a way costs RCH.fric of height for every metre along it, so a wave runs up a beach and dies on a flat.
// The sea stands at a place when the tide is over S; a wave runs up to it when the tide and the wave's run (wayRun) are over E. Both only rise along a way, so whatever is wet has
// wet ground all the way back to the sea: nothing comes up out of the floor. A hollow whose lip the sea has left keeps its water, level with the lip (WAY_POOLS): the person,
// "hollows should stay full the way the real tide pools do". The tide goes over the lip (TIDE_A1 4.5 m, twice in a day of 31 h), and the pool is filled again.
// Nothing here is a clock or a state: S and E are the ground's alone, so they are found once for a set of cells and any tide and any wave reads them.
// The waves themselves are held to the water over the lip (RCH.w of it, for each wave: all of them down at once leave it covered), so they die out toward the water's edge, and behind a lip a hand deep the water is as good as still.
const RCH={n:96,N:481,lo:-5.5,hi:6.5,db:0.02,enc:[-12,20],w:0.36,wmin:0.003,fric:0.02,run:0.26,c:0.5,calm:1.2,skew:0.45,ph:[1.9,0.021,1.3,1.9,0.017,0.007],pool:0.04,top:4.7,per:16000,edge:[0.01,0.06],film:0.06,fup:0.35,deep:1.2,kdb:0.04};
// n: points a cell's side (chunks.js CH_RES × NEAR_R); lo, hi: under lo is the open sea, over hi no sea comes; db: the search's step in height, m; enc: the texture's least height and its span; w, wmin: the waves' depth over the lip, a wave; fric: height a metre of way
// costs a running wave; run: the trades' run-up over the tide, m (a gale's by its waves); c: how much of the head over the ground a tongue of water is deep; calm: the water over the lip, m, by which the run has gone into the waves; skew: up fast, back slow;
// ph: where along the shore a run is early or late (two slow sines; its slope is under fric, or a run's own shape would leave a wet place cut off); pool: the least depth of a pool; top: no lip higher is ever filled (the springs' 4.5 m); per: points a frame;
// film, fup: the least depth of water at its edge, m, and how far over a run the sheet still follows the ground (under the ground it would cut through it in blocks); deep: the water's edge has its own fine sheet (WAY_EDGE) from here to that much water over the lip; kdb: its step in height
const RCH_O=new Float32Array(4); // the map's corner (x, z), what turns metres into the texture's share, and half a texel; [2] 0 until there is a map
const WAY_HALF=(()=>{const a=new Uint16Array(4096),f=new Float32Array(1),u=new Uint32Array(f.buffer);for(let i=0;i<4096;i++){f[0]=i/4095;const b=u[0],e=((b>>>23)&255)-112;a[i]=i===0?0:e>0?(e<<10)|((b>>>13)&1023):((b&0x7fffff)|0x800000)>>>(14-e);}return a;})(); // 0..1 in 4095 steps (5 mm) as half floats: a byte a point is 6 cm to a step, and a flat's pools came out in its contours
const wayEnc=v=>{const i=(v-RCH.enc[0])/RCH.enc[1]*4095+0.5;return i<0?0:i>4095?4095:i|0;};
const RCH_D=new Uint16Array(RCH.N*RCH.N*4),RCH_T=(function(){const t=new THREE.DataTexture(RCH_D,RCH.N,RCH.N,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;t.clone=function(){return this;};return t;})();
// Found a few thousand points a frame (wayBuild), in arrays of its own, and swapped in whole: a cell coming in must not cost a frame, and the map on screen stays right till the new one is.
const wayMap=()=>({H:new Float32Array(RCH.N*RCH.N),S:new Float32Array(RCH.N*RCH.N),E:new Float32Array(RCH.N*RCH.N),x0:0,z0:0});
const WAY={on:false,m:null,b:null,st:0,head:null,nxt:null,at:0,ci:NaN,cj:NaN,v:-1,bci:0,bcj:0,bv:0,builds:0};
// One search over the shore's ground, from the sea up, lowest first (Dijkstra's, with the heights in RCH.db steps for its queue). A: the heights found; f: what a metre of way costs, 0 for S
function waySeed(B,A){const N=RCH.N,H=B.H,lo=RCH.lo,hi=RCH.hi,nb=Math.ceil((hi-lo)/RCH.db)+2;if(!WAY.head||WAY.head.length!==nb){WAY.head=new Int32Array(nb);WAY.nxt=new Int32Array(N*N);}WAY.head.fill(-1);WAY.at=0;
  for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){const h=H[k];if(h<=lo||h>=hi){A[k]=h;continue;}
    let sea=i===0||j===0||i===N-1||j===N-1;for(let b=-1;b<2&&!sea;b++)for(let a=-1;a<2;a++)if(H[k+b*N+a]<=lo){sea=true;break;} // the map's own edge counts as sea: what is past it is not known, and it is half a kilometre off
    A[k]=1e3;if(sea)wayPut(A,k,h);}}
function wayPut(A,k,v){A[k]=v;const b=(v-RCH.lo)/RCH.db|0,h=WAY.head;WAY.nxt[k]=h[b];h[b]=k;}
function wayFlood(B,A,f,per){const N=RCH.N,H=B.H,hd=WAY.head,nx=WAY.nxt,nb=hd.length,c1=f*CELL/RCH.n,c2=c1*Math.SQRT2;let n=0;
  for(;WAY.at<nb;WAY.at++)while(hd[WAY.at]>=0){if(n++>=per)return false;const k=hd[WAY.at];hd[WAY.at]=nx[k];const i=k%N,j=(k-i)/N,v=A[k];
    for(let b=-1;b<2;b++){const y=j+b;if(y<0||y>=N)continue;for(let a=-1;a<2;a++){const x=i+a;if(x<0||x>=N)continue;const m=y*N+x;if(A[m]!==1e3)continue;const w=v+(a&&b?c2:c1);wayPut(A,m,Math.min(w>H[m]?w:H[m],RCH.hi));}}}
  for(let k=0;k<A.length;k++)if(A[k]===1e3)A[k]=RCH.hi; // no way in under hi: land behind high ground, dry at any tide
  return true;}
function wayGather(ci,cj){const B=WAY.b||(WAY.b=wayMap()),n=RCH.n,N=RCH.N,s=FM*CH_RES/n;B.H.fill(-99);B.x0=(ci-2)*CELL-HALF;B.z0=(cj-2)*CELL-HALF; // a cell not in yet reads as the open sea, as it always has here
  for(let a=0;a<5;a++)for(let b=0;b<5;b++){const ch=chunks.get(ckey(ci-2+a,cj-2+b));if(!ch||!ch.hf)continue;const hf=ch.hf;for(let z=0;z<=n;z++){const row=(b*n+z)*N+a*n;for(let x=0;x<=n;x++)B.H[row+x]=hf[(z*FG1+x)*s];}}
  WAY.bci=ci;WAY.bcj=cj;WAY.bv=CHUNK_V;}
// The squares of the map (four points) sorted by the lowest lip at their corners, in steps of RCH.kdb: the water's edge at any tide is one run of them (WAY_EDGE, atmosphere.js), and the map's fourth channel says a square's step, so that the sea's
// own sheet knows, to the square, where it leaves off. at[b]: the first square of step b; ix: the squares' triangles in that order
const WAY_K={lo:RCH.lo-0.2,n:Math.ceil((RCH.hi-RCH.lo+0.4)/RCH.kdb),at:null,ix:null,q:0,key:new Int16Array(RCH.N*RCH.N)};
function wayKeys(B){const K=WAY_K,N=RCH.N,S=B.S,e=Math.ceil(RCH.edge[1]*N)+1,at=K.at||(K.at=new Int32Array(K.n+2)),key=K.key;at.fill(0);key.fill(-1);let q=0;
  for(let j=e;j<N-1-e;j++)for(let i=e;i<N-1-e;i++){const k=j*N+i,l=Math.min(S[k],S[k+1],S[k+N],S[k+N+1]),b=Math.floor((l-K.lo)/RCH.kdb);if(b<0||b>=K.n)continue;key[k]=b;at[b+1]++;q++;}
  for(let b=1;b<at.length;b++)at[b]+=at[b-1];if(!K.ix||K.ix.length<q*6)K.ix=new Uint32Array(Math.ceil(q*1.25)*6);const ix=K.ix,to=at.slice();K.q=q;
  for(let j=e;j<N-1-e;j++)for(let i=e;i<N-1-e;i++){const k=j*N+i,b=key[k];if(b<0)continue;const o=to[b]++*6;if((i+j)&1){ix[o]=k;ix[o+1]=k+N;ix[o+2]=k+1;ix[o+3]=k+1;ix[o+4]=k+N;ix[o+5]=k+N+1;}else{ix[o]=k;ix[o+1]=k+N;ix[o+2]=k+N+1;ix[o+3]=k;ix[o+4]=k+N+1;ix[o+5]=k+1;}}}
const wayStep=h=>clamp(Math.floor((h-WAY_K.lo)/RCH.kdb),0,WAY_K.n); // the step a height is in
function wayShow(){const B=WAY.b,D=RCH_D,n=RCH.N*RCH.N,q=WAY_HALF,key=WAY_K.key;wayKeys(B);for(let k=0,o=0;k<n;k++,o+=4){D[o]=q[wayEnc(B.H[k])];D[o+1]=q[wayEnc(B.S[k])];D[o+2]=q[wayEnc(B.E[k])];D[o+3]=q[key[k]<0?0:wayEnc(WAY_K.lo+(key[k]+0.5)*RCH.kdb)];}
  WAY.b=WAY.m;WAY.m=B;WAY.on=true;WAY.ci=WAY.bci;WAY.cj=WAY.bcj;WAY.v=WAY.bv;WAY.builds++;RCH_O[0]=B.x0;RCH_O[1]=B.z0;RCH_O[2]=RCH.n/(CELL*RCH.N);RCH_O[3]=0.5/RCH.N;RCH_T.needsUpdate=true;}
// a frame's share of the work: true when the map has changed. The first one whole (all), at the boot
function wayBuild(ci,cj,all){let per=all?1e9:RCH.per;
  if(WAY.st===0){if(ci===WAY.ci&&cj===WAY.cj&&WAY.v===CHUNK_V)return false;wayGather(ci,cj);waySeed(WAY.b,WAY.b.S);WAY.st=1;if(!all)return false;}
  if(WAY.st===1){if(!wayFlood(WAY.b,WAY.b.S,0,per))return false;waySeed(WAY.b,WAY.b.E);WAY.st=2;if(!all)return false;}
  if(WAY.st===2){if(!wayFlood(WAY.b,WAY.b.E,RCH.fric,per))return false;WAY.st=3;if(!all)return false;}
  WAY.st=0;wayShow();return true;}
// What the maps say at a point, between their points as the texture reads them: o [H, S, E]; returns how far to go by it, 0 off the map
const _rch=new Float32Array(3);
function reachAt(x,z,o){if(!WAY.on)return 0;const M=WAY.m,N=RCH.N,u=(x-M.x0)*RCH.n/CELL,v=(z-M.z0)*RCH.n/CELL,e=(Math.min(u,v,N-1-u,N-1-v)+0.5)/N;if(!(e>RCH.edge[0]))return 0;
  const i=Math.min(u|0,N-2),j=Math.min(v|0,N-2),a=u-i,b=v-j,k=j*N+i,w0=(1-a)*(1-b),w1=a*(1-b),w2=(1-a)*b,w3=a*b,c=RCH.enc[0],d=c+RCH.enc[1],f=A=>{const g=h=>h<c?c:h>d?d:h;return g(A[k])*w0+g(A[k+1])*w1+g(A[k+N])*w2+g(A[k+N+1])*w3;};
  o[0]=f(M.H);o[1]=f(M.S);o[2]=f(M.E);return smooth(RCH.edge[0],RCH.edge[1],e);}
// The run-up at a point now, m over the tide: 0 to its most and back in the long swell's period, up fast and back slow; en the place's wave energy (far.js wmWave)
const WAY_W0=WAVES.reduce((b,w)=>w.L>b.L?w:b).w,WAY_G=WAVES.reduce((a,w)=>a+w.A*w.g,0)/WAVES.reduce((a,w)=>a+(w.L<20?0:w.A),0);
function wayRun(x,z,en){const P=RCH.ph,th=WAY_W0*t+P[0]*Math.sin(x*P[1]+P[2])+P[3]*Math.sin(z*P[4]+x*P[5]);return RCH.run*(0.5+0.5*en)*(1+WAY_G*Math.max(SEA_CHOP-1,0))*(0.5+0.5*Math.sin(th+RCH.skew*Math.sin(th)));}
// The sea at a point (o from reachAt, k its share): the lift over the tide a run gives it, and whether the sea is there at all
const WAY_AT={up:0,wet:true};
function waySea(x,z,o,k){const ds=TIDE-o[1],r=wayRun(x,z,wmWave(x,z)),q=TIDE+r-o[2];WAY_AT.up=k*Math.max(ds>=0?RCH.c*Math.max(q,0)*(1-smooth(0,RCH.calm,ds)):clamp(RCH.c*q-ds,0,r),Math.min(o[0]+RCH.film-TIDE,r+RCH.fup));WAY_AT.wet=k<0.5||ds>=0||q>0;return WAY_AT;}
const wayPool=o=>o[1]-o[0]>RCH.pool&&o[1]<RCH.top; // a hollow that holds water when the sea is not in it
// The same for the shaders. seaReach: x the depth the waves go by (waveDep's, held to the water over the lip), y the lift over the tide, z 1 where the sea is and 0 where it is not. name, chop: the caller's own (the fog's chop is another uniform)
const REACH_U='#ifndef REACH_U\n#define REACH_U\nuniform sampler2D uReach;uniform vec4 uReachO;float reachQ=99.0;\n#endif\n'; // a program may take both the fog's and the surface's: declared once; reachQ: the head over the water's edge at the last point asked for, 0 at the edge itself
const reachGLSL=(name,chop)=>REACH_U+'vec3 '+name+'(vec2 p,float T,float t,vec2 dw){vec2 uv=(p-uReachO.xy)*uReachO.z+uReachO.w,e=min(uv,1.0-uv);float k=smoothstep('+RCH.edge[0].toFixed(3)+','+RCH.edge[1].toFixed(3)+',min(e.x,e.y));if(k<=0.0||uReachO.z<=0.0)return vec3(dw.x,0.0,1.0);'+
  'vec4 n=texture2D(uReach,uv)*'+RCH.enc[1].toFixed(1)+'+('+RCH.enc[0].toFixed(1)+');float ds=T-n.y,th='+WAY_W0.toFixed(5)+'*t+'+RCH.ph[0].toFixed(3)+'*sin(p.x*'+RCH.ph[1].toFixed(4)+'+'+RCH.ph[2].toFixed(3)+')+'+RCH.ph[3].toFixed(3)+'*sin(p.y*'+RCH.ph[4].toFixed(4)+'+p.x*'+RCH.ph[5].toFixed(4)+');'+
  'float r='+RCH.run.toFixed(3)+'*(0.5+0.5*dw.y)*(1.0+'+WAY_G.toFixed(4)+'*max('+chop+'-1.0,0.0))*(0.5+0.5*sin(th+'+RCH.skew.toFixed(3)+'*sin(th))),q=T+r-n.z;'+
  'float up=ds>=0.0?'+RCH.c.toFixed(2)+'*max(q,0.0)*(1.0-smoothstep(0.0,'+RCH.calm.toFixed(1)+',ds)):clamp('+RCH.c.toFixed(2)+'*q-ds,0.0,r);up=max(up,min(n.x+'+RCH.film.toFixed(3)+'-T,r+'+RCH.fup.toFixed(2)+'));reachQ=max(q,ds);'+
  'return vec3(mix(dw.x,min(dw.x,max('+RCH.w.toFixed(3)+'*ds,'+RCH.wmin.toFixed(4)+')),k),up*k,k<0.5||ds>=0.0||q>0.0?1.0:0.0);}\n';
