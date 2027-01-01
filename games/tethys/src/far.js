// far.js — what lies beyond the loaded cells, built once and kept: the whole mountain as a coarse terrain, every big
// structure (the rock forms of flora.js, the old domes, the cairns) and every landmark. Near cells draw their own fine terrain and flora on top and only
// register collision for the structures and landmarks (chunks.js), so nothing pops when a cell loads: the crag you saw
// from 1200 units is the crag you swim through. The far terrain is pushed down under loaded cells so the fine mesh wins
// wherever both exist. Also fills the water colour map the fog reads (scene.js).
// Built region by region (4x4 cells, 860 units) under a per-frame time budget, nearest to the player first: the ring
// beyond the loaded cells is up within a second or two of boot (behind the menu), the rest follows.

// ---------- the water map ----------
// waterColor() of the floor's conditions (world.js), the front's X in alpha (v11.81), one texel per ~36 units, box-blurred so borders
// blend over ~70 units. A coarse pass at boot (every 4th texel); each region refines its own block as it is built.
// v11.104 (GLOBE §10, the windows): the maps are a window (scene.js WM_HALF, WM_O) on a fixed grid of texels anchored at WM_A, the v11.65 square's
// corner, so a texel is a fixed place: the window's corner is the texel (WM_I0, WM_J0) of that grid, and moving it moves whole texels — what a
// moved window holds at a place is what it would hold had it been filled there (wmShiftGen). While the world is the window's square it never moves.
const WM_A=-CELL*120; // the anchor: cell 0's corner, six texels a cell, so cell i's first texel is 6i (v11.111; WM_C0, the world's corner on it, went with the regions' numbering from GRID0)
let WM_I0=Math.round(((0-WM_A)/(2*WM_HALF/WM_N)-WM_N/2)/24)*24,WM_J0=WM_I0; // the window's corner on the anchor's grid, at boot centred on the world's middle (0 today), a region's 24 texels to a step
const WM_T=2*WM_HALF/WM_N,wmRaw=new Float32Array(WM_N*WM_N*4),fmRaw=new Float32Array(WM_N*WM_N),wfRaw=new Float32Array(WM_N*WM_N),pgRaw=new Float32Array(WM_N*WM_N),pfRaw=new Float32Array(WM_N*WM_N),wmTx=[0,0,0]; // fmRaw (v11.27): the floor's depth, 0..1 of FM_SCALE, filled and blurred beside the colour; wfRaw (v11.44): the place's wave energy (world.js waveFac) in the floor map's green; pgRaw, pfRaw (v11.81): the plankton's green and gold crops (world.js plankTexel) in its blue and alpha, X in the water map's alpha
// How much of a pale floor shows through the water over it, 0 to 1 (v11.NNN, atmosphere.js LAGOON): sand, not mud, rubble or rock; of the reef's pale kind, not a young coast's black (chunks.js terrainColor's rule, without its
// noise); and by the water over it, from `up` m, in full to `d0`, none at `d1`. Of the sample the maps take at a texel anyway
const LAG={up:[0.5,2],d0:3,d1:24,sand:[0.45,0.9]};
function lagGlow(s){const d=-s.h;if(d<=LAG.up[0]||d>=LAG.d1)return 0;const f=s.f,b=f[FI.sub]*3,A=SHORE_SAND.age,K=SAND_K;if(b>=2)return 0;
  const pale=Math.max(0,f[FI.lime],smooth(A[0],A[1],f[FI.age]),smooth(0,0.3,f[FI.shel]),lerp(K.off[0],K.off[1],smooth(K.sub[0],K.sub[1],f[FI.sub]))*smooth(K.h[0],K.h[1],s.h)*(1-smooth(0.3,0.7,f[FI.young])));
  return (b<1?b:2-b)*smooth(LAG.sand[0],LAG.sand[1],pale)*smooth(LAG.up[0],LAG.up[1],d)*(1-smooth(LAG.d0,LAG.d1,d));}
function wmFill(i0,i1,j0,j1,step){
  for(let j=j0;j<j1;j+=step)for(let i=i0;i<i1;i+=step){
    const x=WM_A+(WM_I0+i+0.5*step)*WM_T,z=WM_A+(WM_J0+j+0.5*step)*WM_T,s=sample(x,z),c=waterColor(s),fd=clamp(-s.h/FM_SCALE,0,1),wf=waveEnergy(x,z,s),p=plankTexel(x,z,s,wmTx);if(((i|j)&7)===0)LAG_DATA[((j>>3)*LAG_N+(i>>3))*4]=Math.round(255*lagGlow(s));
    for(let jj=j;jj<Math.min(j1,j+step);jj++)for(let ii=i;ii<Math.min(i1,i+step);ii++){const n=(jj*WM_N+ii)*4,m=jj*WM_N+ii;wmRaw[n]=c[0];wmRaw[n+1]=c[1];wmRaw[n+2]=c[2];wmRaw[n+3]=p[2];fmRaw[m]=fd;wfRaw[m]=wf;pgRaw[m]=p[0];pfRaw[m]=p[1];} // alpha: the canopy's weight to v11.80, the front's X since v11.81
  }
}
// ---------- the plankton in the maps (v11.81, PLANKTON.md §7) ----------
// The lit layer's two crops (world.js plankTexel: green and gold on a log scale) ride the floor map's blue and alpha and the tidal front's
// criterion X the water map's alpha — filled and blurred with the colour and the floor above (one sample() per texel, nothing extra), so the
// ring is drawn at the maps' 36 m grain. The fragment shaders were at WebGL's 16 texture units, so a map of their own could not be bound. Static per
// place; the clock's part — the ring's breathing with the spring–neap cycle and the storm's pulse — is uFogB (world.js FOG_B), written per frame by bloomTick.
// a point's texel on the window and its weights (v11.106): the place and the weights are the anchor's grid's — (x − WM_A)/WM_T − 0.5, its floor and
// fraction — and the window's corner, a whole number, comes off the index after, so a moved window reads a place with the same bits it did before
// the move (u − WM_I0 rounds the fraction once the corner is negative, which v11.104's window, the square, never was); at the anchor, v11.103's
const WM_R=new Float64Array(4); // i0, j0 (on the window, clamped to it), fu, fv
function wmAt(x,z){const ua=(x-WM_A)/WM_T-0.5,va=(z-WM_A)/WM_T-0.5,ia=Math.floor(ua),ja=Math.floor(va),i=ia-WM_I0,j=ja-WM_J0,i0=clamp(i,0,WM_N-1),j0=clamp(j,0,WM_N-1);
  WM_R[0]=i0;WM_R[1]=j0;WM_R[2]=i0===i?ua-ia:clamp(ua-ia+i-i0,0,1);WM_R[3]=j0===j?va-ja:clamp(va-ja+j-j0,0,1);}
// the maps at a point, bilinear like the GPU reads them: out = [green enc, gold enc, X enc, the floor's depth in m]
function wmBloom(x,z,out){
  wmAt(x,z);const i0=WM_R[0],j0=WM_R[1],i1=Math.min(i0+1,WM_N-1),j1=Math.min(j0+1,WM_N-1),fu=WM_R[2],fv=WM_R[3],F=FM_DATA,W=WM_DATA,bl=(D,c)=>{const a=D[(j0*WM_N+i0)*4+c]*(1-fu)+D[(j0*WM_N+i1)*4+c]*fu,b=D[(j1*WM_N+i0)*4+c]*(1-fu)+D[(j1*WM_N+i1)*4+c]*fu;return (a*(1-fv)+b*fv)/255;};
  out[0]=bl(F,2);out[1]=bl(F,3);out[2]=bl(W,3);out[3]=bl(F,0)*FM_SCALE;return out;
}
// the crops at a point from the maps, now: out = [green, gold, red] mg/m³ (the CPU's read of what the veil draws; updateAtmosphere)
const bmB=[0,0,0,0];
function bloomAt(x,y,z,out){wmBloom(x,z,bmB);return bloomC(bmB,bmB[3],TIDE-y,out);}
// the clock's part of the field, per frame: the front's criterion shifted by the tide's amplitude (u ∝ amp: 3·log10), and the storm's pulse —
// the rain of the past four days (weatherAt, 2 h steps) through a kernel rising over a day and decaying over three, recomputed every 2 s
let bmPulse=0,bmPulseT=-1e9,bmFlash=0,bmFlashT=-1e9,bmMilkyT=-1e9;
// the milky seas' pulse at hour h (v11.161, world.js MILKY): the rain through a kernel peaking MILKY.T later, a weighted mean × e (the gold's units)
// v11.374 (STUDY-LIGHT.md): the three pulses read the rain from one table, a value each RAIN_STEP h. To v11.373 each read weatherAt at its own coarse step (2, 6 and 8 h) and
// a shower is shorter than that, so as the clock moved the samples slid over single showers: the milky sea went out and came back in 8–15 seconds, 211 times in 180 h.
const RAIN_STEP=0.5,RAIN_T=new Float32Array(2048),RAIN_K=new Float64Array(2048).fill(NaN),RAIN_O={}; // a ring of 1,024 h, over twice the longest kernel's span
function rainStep(k){const i=((k%2048)+2048)%2048;if(RAIN_K[i]!==k){RAIN_K[i]=k;RAIN_T[i]=weatherAt(k*RAIN_STEP,RAIN_O).rain;}return RAIN_T[i];}
function rainKernel(T,n,span,all){const N=Math.round(span/RAIN_STEP),w=new Float64Array(N+1);let s=0;for(let i=1;i<=N;i++){const u=i*RAIN_STEP/T;s+=w[i]=Math.pow(u,n)*Math.exp(n*(1-u));}for(let i=1;i<=N;i++)w[i]*=(all||Math.E)/s;return {w:w,k:NaN,a:0,b:0};} // a weighted mean × e (`all`), about the gold's units
function rainSum(K,k){let p=0;const w=K.w;for(let i=1;i<w.length;i++)p+=rainStep(k-i)*w[i];return p;}
function rainPulse(K,h){const x=h/RAIN_STEP,k=Math.floor(x);if(K.k!==k){K.a=K.k===k-1?K.b:rainSum(K,k);K.b=rainSum(K,k+1);K.k=k;}return K.a+(K.b-K.a)*(x-k);} // straight between two steps
const KER_GOLD=rainKernel(30,1,96,2.2636),KER_FLASH=rainKernel(FLASH.T,FLASH.n,FLASH.span),KER_MILKY=rainKernel(MILKY.T,MILKY.n,MILKY.span);
function milkyPulse(h){return rainPulse(KER_MILKY,h);}
function bloomTick(){
  FOG_B[0]=PLK.xc+3*Math.log10(tideAmp(clockH)/TIDE_A1);
  if(clockH-bmPulseT>2*CLOCK_RATE||clockH<bmPulseT){bmPulse=rainPulse(KER_GOLD,clockH);bmPulseT=clockH;}
  FOG_B[2]=PLK.storm*Math.max(0,bmPulse-PLK.calm);FOG_B[3]=seasonAt(clockH); // the season (v11.83)
  if(clockH-bmFlashT>2*CLOCK_RATE||clockH<bmFlashT){bmFlash=rainPulse(KER_FLASH,clockH);bmFlashT=clockH;} // the flashers' pulse (v11.160, world.js FLASH): the rain through a kernel peaking FLASH.T later, as a weighted mean × e so a steady rain gives what the gold's kernel gives it and the same calm applies
  FLASH_P[0]=PLK.storm*Math.max(0,bmFlash-PLK.calm);
  if(clockH-bmMilkyT>2*CLOCK_RATE||clockH<bmMilkyT){MILKY_P[1]=milkyPulse(clockH);MILKY_P[0]=smooth(MILKY.on[0],MILKY.on[1],MILKY_P[1]);bmMilkyT=clockH;} // v11.161: the milky seas (world.js MILKY)
}
// the floor's depth at a point as the shader reads it (bilinear on the blurred map), in units (v11.27)
function wmFloor(x,z){
  wmAt(x,z);const i0=WM_R[0],j0=WM_R[1],i1=Math.min(i0+1,WM_N-1),j1=Math.min(j0+1,WM_N-1),fu=WM_R[2],fv=WM_R[3],D=FM_DATA;
  const a=D[(j0*WM_N+i0)*4]*(1-fu)+D[(j0*WM_N+i1)*4]*fu,b=D[(j1*WM_N+i0)*4]*(1-fu)+D[(j1*WM_N+i1)*4]*fu;return (a*(1-fv)+b*fv)/255*FM_SCALE;
}
// the place's wave energy at a point (v11.44, the floor map's green), bilinear like the GPU reads it
function wmWave(x,z){
  wmAt(x,z);const i0=WM_R[0],j0=WM_R[1],i1=Math.min(i0+1,WM_N-1),j1=Math.min(j0+1,WM_N-1),fu=WM_R[2],fv=WM_R[3],D=FM_DATA;
  const a=D[(j0*WM_N+i0)*4+1]*(1-fu)+D[(j0*WM_N+i1)*4+1]*fu,b=D[(j1*WM_N+i0)*4+1]*(1-fu)+D[(j1*WM_N+i1)*4+1]*fu;return (a*(1-fv)+b*fv)/255;
}
// the map at a point, bilinear like the GPU reads it: rgb the floor's water, a the front's X (0..1 floats)
function wmSample(x,z,out){
  wmAt(x,z);const i0=WM_R[0],j0=WM_R[1],i1=Math.min(i0+1,WM_N-1),j1=Math.min(j0+1,WM_N-1),fu=WM_R[2],fv=WM_R[3],D=WM_DATA;
  for(let c=0;c<4;c++){const a=D[(j0*WM_N+i0)*4+c]*(1-fu)+D[(j0*WM_N+i1)*4+c]*fu,b=D[(j1*WM_N+i0)*4+c]*(1-fu)+D[(j1*WM_N+i1)*4+c]*fu;out[c]=(a*(1-fv)+b*fv)/255;}
  return out;
}
function wmUpload(){waterMap.needsUpdate=true;floorMap.needsUpdate=true;lagMap.needsUpdate=true;} // v11.200: on its own — the texture's setter, read in wmBlur's optimised code, threw it out 8–19 times a session (its feedback never held)
function wmBlur(i0,i1,j0,j1){wmBlurN(i0,i1,j0,j1);wmUpload();}
function wmBlurN(i0,i1,j0,j1){ // the same, the upload left to the caller (v11.380)
  for(let j=Math.max(0,j0);j<Math.min(WM_N,j1);j++)for(let i=Math.max(0,i0);i<Math.min(WM_N,i1);i++){
    let r=0,g=0,b=0,a=0,f=0,wf=0,pg=0,pf=0,n=0;
    for(let dj=-1;dj<=1;dj++){const jj=j+dj;if(jj<0||jj>=WM_N)continue;for(let di=-1;di<=1;di++){const ii=i+di;if(ii<0||ii>=WM_N)continue;const k=(jj*WM_N+ii)*4,m=jj*WM_N+ii;r+=wmRaw[k];g+=wmRaw[k+1];b+=wmRaw[k+2];a+=wmRaw[k+3];f+=fmRaw[m];wf+=wfRaw[m];pg+=pgRaw[m];pf+=pfRaw[m];n++;}}
    const k=(j*WM_N+i)*4;WM_DATA[k]=Math.round(255*clamp(r/n,0,1));WM_DATA[k+1]=Math.round(255*clamp(g/n,0,1));WM_DATA[k+2]=Math.round(255*clamp(b/n,0,1));WM_DATA[k+3]=Math.round(255*clamp(a/n,0,1));
    FM_DATA[k]=Math.round(255*clamp(f/n,0,1));FM_DATA[k+1]=Math.round(255*clamp(wf/n,0,1));FM_DATA[k+2]=Math.round(255*clamp(pg/n,0,1));FM_DATA[k+3]=Math.round(255*clamp(pf/n,0,1));
  }
}
WM_O[0]=WM_A+WM_I0*WM_T+WM_HALF;WM_O[1]=WM_A+WM_J0*WM_T+WM_HALF; // the window's centre, the shaders' uWmO (0 today: −25800 + 0 + 25800)
if(!wcMaps()){wmFill(0,WM_N,0,WM_N,4);wmBlur(0,WM_N,0,WM_N);}wcKeepMaps(); // v11.214: the first fill from the world cache when this build has one (wcache.js)
// The first fill is one sample a 4×4 block, copied across it (wmFill's step), so the cache keeps a block's eight values — the colour, the front's X, the
// floor's depth, the wave energy, the two crops — (WM_N/4)² of them, and the two blurred maps whole: 4.1 + 16.6 MB, not the 66 MB of the raw floats.
function wcMaps(){const C=wcBuf('mapC'),W=wcBuf('mapW'),Fb=wcBuf('mapF'),Lb=wcBuf('mapL'),N=WM_N,n=N/4;if(!C||!W||!Fb||!Lb||Lb.byteLength!==LAG_DATA.length||C.byteLength!==n*n*8*4||W.byteLength!==WM_DATA.length||Fb.byteLength!==FM_DATA.length)return false;
  const c=new Float32Array(C);for(let bj=0;bj<n;bj++)for(let bi=0;bi<n;bi++){const o=(bj*n+bi)*8;for(let jj=bj*4;jj<bj*4+4;jj++)for(let ii=bi*4;ii<bi*4+4;ii++){const m=jj*N+ii,q=m*4;wmRaw[q]=c[o];wmRaw[q+1]=c[o+1];wmRaw[q+2]=c[o+2];wmRaw[q+3]=c[o+3];fmRaw[m]=c[o+4];wfRaw[m]=c[o+5];pgRaw[m]=c[o+6];pfRaw[m]=c[o+7];}}
  WM_DATA.set(new Uint8Array(W));FM_DATA.set(new Uint8Array(Fb));LAG_DATA.set(new Uint8Array(Lb));wmUpload();WC.hit.maps=true;return true;}
function wcKeepMaps(){if(WC.hit.maps){if(!WC.hit.cau)for(const k of ['mapC','mapW','mapF','mapL'])wcKeep(k,wcBuf(k));return;} // from the cache: kept as read, for a world written again (the caustics computed)
  const N=WM_N,n=N/4,c=new Float32Array(n*n*8); // the blocks' values as they stand now, before any region refines them
  for(let bj=0;bj<n;bj++)for(let bi=0;bi<n;bi++){const o=(bj*n+bi)*8,m=(bj*4)*N+bi*4,q=m*4;c[o]=wmRaw[q];c[o+1]=wmRaw[q+1];c[o+2]=wmRaw[q+2];c[o+3]=wmRaw[q+3];c[o+4]=fmRaw[m];c[o+5]=wfRaw[m];c[o+6]=pgRaw[m];c[o+7]=pfRaw[m];}
  wcKeep('mapC',c);wcKeep('mapW',WM_DATA.slice());wcKeep('mapF',FM_DATA.slice());wcKeep('mapL',LAG_DATA.slice());}
// moving the window (v11.104): once the player is half a window's half-width from its centre, it is centred on them again, snapped to a region's
// 24 texels. The overlap is rolled (every map, raw and blurred), the centre and the texture move together, and the uncovered strips — at least a
// quarter of the window from the player, where no far region stands (they are dropped at FAR_DROP) — are filled coarse a slice a frame and
// blurred; the regions refine them when they are built there, as at boot. Only when the world is wider than the window: since v11.106 (±WHALF).
const WM_MOVE=Math.max(WX1-WX0,WZ1-WZ0)>2*WM_HALF;let wmGen=null,wmShifts=0,wmEpoch=0; // wmEpoch (v11.390): how often the window was filled afresh, nothing of it rolled: a region's block is as fine as the region made it while its stamp (reg.wm) is this
function wmRecentre(px,pz){if(!WM_MOVE||wmGen)return;if(Math.max(Math.abs(px-WM_O[0]),Math.abs(pz-WM_O[1]))<WM_HALF/2)return;
  const I=Math.round(((px-WM_A)/WM_T-WM_N/2)/24)*24,J=Math.round(((pz-WM_A)/WM_T-WM_N/2)/24)*24;if(I!==WM_I0||J!==WM_J0)wmGen=wmShiftGen(I-WM_I0,J-WM_J0);}
// v11.380: a slice is a few ms. It was the roll through a copy of every map (40 ms), 32 rows filled at a time (25) and a strip blurred in one go (up to 180): a freeze at the end of every long trip and now and then in a
// fast flight. Now the maps roll in place, a map a slice; the strips are filled 4 rows and blurred 16 at a time; and the box round the player (WM_BOX texels each way: the far regions' whole reach) comes first, so the
// regions need not wait for the rest (manageFar) where the far sea has the wide map to show meanwhile (wmFar: horizon.js wideK). A move past the whole window rolls nothing and fills once, not twice.
const WM_BOX=120;let wmMid=false,wmFar=false;
function wmRoll(A,c,di,dj,n){const N=n||WM_N,i0=Math.max(0,-di),i1=Math.min(N,N-di),a=dj<0?N-1:0,s=dj<0?-1:1;for(let q=0,j=a;q<N;q++,j+=s){const k=j+dj;if(k>=0&&k<N)A.copyWithin((j*N+i0)*c,(k*N+i0+di)*c,(k*N+i1+di)*c);}}
function* wmShiftGen(di,dj){const N=WM_N,over=Math.abs(di)<N&&Math.abs(dj)<N,c0=N/2-WM_BOX,c1=N/2+WM_BOX;wmMid=false;wmFar=!over;if(!over)wmEpoch++;if(over){wmRoll(WM_DATA,4,di,dj);wmRoll(FM_DATA,4,di,dj);wmRoll(LAG_DATA,4,di/8,dj/8,LAG_N);wmUpload();}
  WM_I0+=di;WM_J0+=dj;WM_O[0]=WM_A+WM_I0*WM_T+WM_HALF;WM_O[1]=WM_A+WM_J0*WM_T+WM_HALF;wmShifts++;yield;
  if(over)for(const [A,c] of /** @type {[Float32Array,number][]} */([[wmRaw,4],[fmRaw,1],[wfRaw,1],[pgRaw,1],[pfRaw,1]])){wmRoll(A,c,di,dj);yield;}
  const S=[];if(!over)S.push([0,N,0,N]);else{if(di>0)S.push([N-di,N,0,N]);if(di<0)S.push([0,-di,0,N]);if(dj>0)S.push([0,N,N-dj,N]);if(dj<0)S.push([0,N,0,-dj]);}
  let any=false;for(const [a0,a1,b0,b1] of S){const x0=Math.max(a0,c0),x1=Math.min(a1,c1),y0=Math.max(b0,c0),y1=Math.min(b1,c1);if(x0>=x1||y0>=y1)continue;any=true;for(let j=y0;j<y1;j+=4){wmFill(x0,x1,j,j+4,4);if((j&15)===12)yield;}wmBlurN(x0-1,x1+1,y0-1,y1+1);yield;}
  yield* wmRefine(1200);if(any){wmUpload();yield;}wmMid=true;
  for(const [a0,a1,b0,b1] of S){for(let j=b0;j<b1;j+=4){if(j>=c0&&j<c1){if(a0<c0)wmFill(a0,Math.min(a1,c0),j,j+4,4);if(a1>c1)wmFill(Math.max(a0,c1),a1,j,j+4,4);}else wmFill(a0,a1,j,j+4,4);yield;} // the box is done, and a region may have refined it since
    for(let j=b0-1;j<b1+1;j+=16){wmBlurN(a0-1,a1+1,j,Math.min(b1+1,j+16));yield;}}
  yield* wmRefine(1e9);wmUpload();wmFar=false;}
// v11.390: the blocks of regions that stand already where the window comes to (the start built while the picker's window was the islet's; the title's, come back to): each as fine as a region built now makes its own
function* wmRefine(R){const tn=FR*6;for(const reg of farList.slice()){if(reg.wm===wmEpoch||Math.hypot(reg.cx-WM_O[0],reg.cz-WM_O[1])>R)continue;const a=reg.ri*tn-WM_I0,b=reg.rj*tn-WM_J0;if(a<0||b<0||a+tn>WM_N||b+tn>WM_N)continue;
  for(let j=b;j<b+tn;j+=6){wmFill(a,a+tn,j,j+6,1);yield;}wmBlurN(a-1,a+tn+1,b-1,b+tn+1);reg.wm=wmEpoch;yield;}}

// ---------- big structures ----------
// Where every structure stands, per cell, from the analytic terrain and a per-(cell, type) rng: computed on
// first request (by a region here, or by a cell loading before its region exists) and cached, so the far and near views
// agree by construction. The rules are placeFloraType's for `big` entries: per-biome density (the biome checked only once
// the cheap tests have passed, since a sample costs ~35 µs), field clustering, clear of landmarks, scaled to stay 12 under
// the surface unless on the strand, sunk into slopes. rs is the collision radius scale (chunks.js addLumps).
const BIG=FLORA.filter(f=>f.big),bigCache=new Map(),bigD=new THREE.Object3D();
// One structure of f at (x,z) on ground h: the instance matrix and collision scale, or null if it cannot fit. Under water a
// structure stays 12 under the surface (scaled down to); on the strand it stands as it likes. Set on the ground by the one
// rule (chunks.js settleOn), the ground read from sample().
const bigH=(x,z)=>sampleH(x,z),bigRng=()=>0.5;
function bigPlace(f,x,z,h,sc,yaw,sx,sz,minSc){
  if(h<0.5){const room=(-(f.clear||12)-h)/(f.top-(f.sink||0));sc=f.fill?Math.min(room,f.s?f.s[1]:room):Math.min(sc,room);} // `clear` under mean level (12: the rock; a reef 5: it grows to the lowest tide and stops); `fill`: as tall as that lets it (reef.js)
  if(sc<minSc)return null;
  if(!settleOn(bigD,f,x,z,h,sc,yaw,bigH,bigRng))return null;bigD.scale.set(sc*sx,sc,sc*sz);bigD.updateMatrix(); // a kit that can't lie on the ground here (fit, face) is not placed
  return {f:f,m:bigD.matrix.clone(),rs:sc*Math.min(sx,sz,1)};
}
// A generator (v11.12): a cell's structures are a few hundred sample() calls, which was one step of a region's build against a
// 3 ms budget; a yield every BIG_YIELD tries. bigsFor drains it for the callers that need the list at once (chunks.js
// placeBigSolids); the rng is untouched by a yield, so both paths agree.
// v11.31.3: the count was per entry and no entry has more than 20 tries (crag), so the yield had never once fired — a cell's whole
// structure pass was always a single step. Measured before the fix that step was 0.27-0.54 ms over all 256 cells, comfortably
// inside farMs, so nothing was stalling; the guard was simply dead, and would have stayed dead had a per gone up. The counter now
// runs over the whole cell and the cairns yield too. (The ~35 µs a sample this file used to cite is the cold figure; warm it
// measures 0.7 µs, 13 Sep — DESIGN "The far layer" already had it at ~2 µs warm.)
const BIG_YIELD=16; // tries between yields: a try is ~3 samples, or ~11 with settleOn's eight probes, so a step stays near 0.1 ms
function* bigsGen(i,j){return yield* rbStep(bigsGen0(i,j),true);} // v11.447: near or far, asked of the bare ground, so a cell's list is the same whoever asks first
function* bigsGen0(i,j){
  const ck=ckey(i,j);let L=bigCache.get(ck);if(L)return L;L=[];
  const x0=i*CELL-HALF,z0=j*CELL-HALF;let tn=0; // tn: tries this cell over every entry — the yield's clock
  for(let fi=0;fi<BIG.length;fi++){const f=BIG[fi];
    const rng=mulberry((((i*73856093)^(j*19349663)^(fi*83492791)^0x2545f491)>>>0));
    const maxN=f.per||0,tries=Math.round(maxN*Q.flora);
    for(let n=0;n<tries;n++){
      if(++tn%BIG_YIELD===0)yield;
      const x=x0+rng()*CELL,z=z0+rng()*CELL,u=rng();
      let q=1;if(f.field)q*=clamp(0.1+4*Math.pow(fbm(x*f.field+31,z*f.field+17,2),2.5),0,1.6);
      if(u>=q)continue; // the envelope can only lower the chance from here
      const s=sample(x,z),h=s.h,sl=Math.hypot((sampleH(x+STEP,z)-h)/STEP,(sampleH(x,z+STEP)-h)/STEP);
      if(f.env&&u>=q*envW(f.env,h,sl,fixF(s.f,sl)))continue;
      if(underChemo(x,h,z))continue; // nothing under a basin's chemocline (v11.96; the -450 to v11.95)
      let sc=f.s[0]+rng()*(f.s[1]-f.s[0]);
      if(h<0.5&&!f.fill)sc=Math.min(sc,(-(f.clear||12)-h)/(f.top-(f.sink||0)));if(sc<f.s[0]*0.5)continue; // the same test as bigPlace's, here so a rejection draws nothing more
      let yaw=rng()*TAU;const sx=f.sx?f.sx[0]+rng()*(f.sx[1]-f.sx[0]):1,sz=f.sx?f.sx[0]+rng()*(f.sx[1]-f.sx[0]):1;
      if(f.flow)yaw=flowYaw(x,z)+(yaw-Math.PI)*0.12; // a reef mound lies along the current, a drowned reef along the contour (reef.js); the draw is kept so the stream is unchanged
      const e=bigPlace(f,x,z,h,sc,yaw,sx,sz,f.s[0]*0.5);if(!e||h<OS.band[0]&&h>OS.band[1]&&osPlace(x,z)>0.2)continue;yield* rbStep(reefWarm(x-28,z-28,x+28,z+28),false);if(rbOn(()=>rbKeep(x,z)||rlAt(x,z).in))continue; /* v11.438: a reef block has the place */if(f.mat===MAT&&ygLeft(x,z,h)<0.5)continue; /* v11.450: the old heads and mounds go where the old small pieces do (young.js) */
      let tc=f.tints[Math.floor(rng()*f.tints.length)];if(f.tints===ROCKT)tc=rockTint(tc,h,s.f); // v11.396: the rock of the place (world.js rockAt)
      const ja=0.85+rng()*0.25,jb=0.85+rng()*0.25,jc=0.85+rng()*0.25,gr=f.mat===MATROCK;e.col=[tc[0]*ja,tc[1]*(gr?ja:jb),tc[2]*(gr?ja:jc)];L.push(e); /* gr (v11.395): basalt by its brightness alone, chunks.js makeInstanced */
    }
  }
  bigCache.set(ck,L);return L;
}
function bigsFor(i,j){const g=bigsGen(i,j);let r;do r=g.next();while(!r.done);return r.value;}

// ---------- the boulders (v11.157) ----------
// The person (16 Nov 2026, under water): the rocks on the plateaus pop into existence "long after you see the slope they are on top of". To v11.156
// the four block entries (boulder, boulder2, boulder3, talus — FLORA `farRock`) were placed by the cell from its grid and drawn to FLORA_FAR, the
// guaranteed reach of the 5×5 loaded cells being 430 m. Now they are the far layer's, as the structures are: placed per cell from sample() by the
// same rules (placeFloraType's for a rock: the envelope, the slope, the chemocline, settleOn's ground and face), cached, drawn by the region to
// ROCK_FAR (MATROCKF: 900 m, fading over 120 — the veil leaves 3% there), and the cell only registers their collision and casts their shadows
// (chunks.js placeRockSolids). One list near and far, so nothing swaps: the rock you see from 900 m is the rock you swim past. Each cell's own rng
// per entry (hashStr(id), as before) — but the blocks moved once: the cell's grid and its envelope read are not sample()'s. A cache entry goes when
// its region is dropped (dropRegion), so travel does not keep the world's rocks.
const FROCK=FLORA.filter(f=>f.farRock),rockCache=new Map(),ROCK_YIELD=16,RK_F=new Float32Array(NF),RK_G=13,RK_GS=CELL/(RK_G-1),RK_M=0.15;
// the coarse look (RK_*): a cell's 13×13 lattice at 18 m, each point's tolerance of each entry, and each quad's best of its corners; a try
// whose quad's best + RK_M is under its draw costs no sample() — the sand under the bare-rock blocks, the deep's mud, the meadows (most of the
// world: 2,466 tries a cell, three samples each, were 3–20 ms of it); every other try is judged by the point's own sample(), as before
// ---------- loose rock on land (v11.470, ROCKS.md "Loose rock on land") ----------
// The person, 30 Dec 2026, of black blocks strewn evenly over yellow hills: "is it normal for there to be these black rocks everywhere … Where do they concentrate and how do you distribute them properly? It's starting to look like deer poop".
// To v11.463 the land had the sea floor's four entries: where they stood was read from the sea's sediment (`sub`, which means nothing in air), and the talus' "face" was any ground rising 6 m in 14, a grass hill of 23°: 98 in
// 100 of them had no cliff over them. Now a block on land has a cause, one of four, and where none is there is none:
// fall — it broke from a wall (steeper than `wall`) and ran down it by the steepest way until the line back up to where it broke is as low as its friction: 26°, the mean USGS measured from the talus' top to the farthest boulders
//   in Yosemite (OFR 98-467), for the largest, to 38°, loose rock's rest, for the small. So they gather under a wall, in cones below its grooves, the big ones farthest out;
// wash — rain has taken the soil from round it and left it: in gullies, stream beds and at a slope's foot (the ring at R stands `cc` over the point), in runs and gaps (`n`), never on a crest;
// flow — lava still too young for soil is rubble itself, in clumps, until it has grown over (`dev`, world.js woodAt's development: rain is faster than drought);
// surf — on a coast the waves strike, thrown up the shore as high as they reach.
// h0: under it the sea's own rule, as it was. ha: how many a hectare tries, where its cause is whole. s, D: sizes, few large and many small (a broken rock's, a power law; a flow's own rubble the coarser). q: how far its colour goes to the ground's under it (dust, lichen, its own rust).
const LROCK={h0:3,fall:{D:2.1,wall:0.95,ha:70,step:6,run:200,rest:[0.49,0.78],to:-1.5,s:[0.7,4.2],q:0.35},wash:{D:2.1,ha:110,R:12,cc:[0.6,2.4],up:[1,4],n:0.013,s:[0.45,2.2],q:0.55},flow:{D:1.1,ha:44,dev:[3.1,2.2],n:0.021,s:[0.9,4.5],q:0.55},surf:{D:1.6,ha:26,h:[8.5,4],expo:[0.35,0.7],s:[0.7,3],q:0.5}};
const LR_E={fall:rock('scree',null,{sink:0.3,tilt:true,rest:REST_SLOPE}),wash:rock('washed',null,{sink:0.5,tilt:true,rest:REST_SLOPE}),flow:rock('flowrock',null,{sink:0.35,tilt:true,rest:REST_SLOPE}),surf:rock('surfrock',null,{sink:0.42,tilt:true,rest:REST_SLOPE})},LR_C=new Float32Array(3),LR_FD=new Float32Array(NF);
// H, Fd: rocksGen0's lattice of the cell
function* landRocks(i,j,x0,z0,H,L){const G=RK_G,K=LROCK,rng=mulberry((((i*73856093)^(j*19349663)^hashStr('landrock'))>>>0)),A=RK_GS*RK_GS/1e4,HA=CELL*CELL/1e4;let tn=0;
  const put=(c,x,z,h,big)=>{const f=LR_E[c],C=K[c],a=1-Math.pow(C.s[0]/C.s[1],C.D),sc=C.s[0]*Math.pow(1-(big===undefined?rng():big)*a,-1/C.D),yaw=rng()*TAU;if(!settleOn(bigD,f,x,z,h,sc,yaw,bigH,rng))return false;
    const sx=f.sx[0]+rng()*(f.sx[1]-f.sx[0]),sz=f.sx[0]+rng()*(f.sx[1]-f.sx[0]);bigD.scale.set(sc*sx,sc,sc*sz);bigD.updateMatrix();const s=sample(x,z,LR_FD),sl=Math.hypot((sampleH(x+STEP,z)-s.h)/STEP,(sampleH(x,z+STEP)-s.h)/STEP);fixF(LR_FD,sl);
    terrainColor(x,z,s.h,LR_FD,sl,LR_C,0,null);const tc=rockTint(f.tints[Math.floor(rng()*f.tints.length)],s.h,LR_FD),q=C.q,k=0.88+rng()*0.24;L.push({f:f,m:bigD.matrix.clone(),x:x,y:bigD.position.y,z:z,r:sc*Math.max(sx,sz,1),col:[lerp(tc[0],LR_C[0],q)*k,lerp(tc[1],LR_C[1],q)*k,lerp(tc[2],LR_C[2],q)*k],ru:RUST_K*RUST.stone[c]>shHash(Math.round(x*4),Math.round(z*4),9)});return true;}; // ru (v11.NNN): rust on some of its faces (world.js RUST)
  // fall: from the walls of the cell, wherever they come to rest (a block may lie in the next cell: its list is still this one's)
  for(let qb=0;qb<G-1;qb++)for(let qa=0;qa<G-1;qa++){const o=qb*G+qa,a=H[o],b=H[o+1],c=H[o+G],d=H[o+G+1];if(Math.max(a,b,c,d)<K.h0||Math.max(Math.abs(a-b),Math.abs(c-d),Math.abs(a-c),Math.abs(b-d))<0.45*RK_GS)continue;
    for(let n=Math.floor(K.fall.ha*A*Q.flora+rng());n>0;n--){if(++tn%4===0)yield;let x=x0+(qa+rng())*RK_GS,z=z0+(qb+rng())*RK_GS,h=sampleH(x,z);const u=rng(),w=rng(),E=K.fall,e=2;let gx=(sampleH(x+e,z)-h)/e,gz=(sampleH(x,z+e)-h)/e,g=Math.hypot(gx,gz);if(g<E.wall||h<K.h0)continue;
      const top=h,fr=lerp(E.rest[1],E.rest[0],clamp(0.75*u+0.25*w,0,1));let run=0,on=false;while(run<E.run){x-=gx/g*E.step;z-=gz/g*E.step;run+=E.step;h=sampleH(x,z);if(h<E.to)break;gx=(sampleH(x+e,z)-h)/e;gz=(sampleH(x,z+e)-h)/e;g=Math.max(Math.hypot(gx,gz),1e-4);if(g<REST_SLOPE*0.95&&top-h<fr*run){on=true;break;}}
      if(on)put('fall',x,z,h,u);}}
  // wash: where the lattice is hollow, then by the ground itself
  const E=K.wash;for(let n=Math.round(E.ha*HA*Q.flora);n>0;n--){const x=x0+rng()*CELL,z=z0+rng()*CELL,u=rng(),a=clamp(Math.round((x-x0)/RK_GS),1,G-2),b=clamp(Math.round((z-z0)/RK_GS),1,G-2),o=b*G+a;if((H[o-1]+H[o+1]+H[o-G]+H[o+G])/4-H[o]<0.15||H[o]<K.h0-3)continue;if(++tn%4===0)yield;
    const h=sampleH(x,z);if(h<K.h0)continue;let m=0,up=-1e9;for(let k=0;k<8;k++){const q=sampleH(x+FACE_C[k]*E.R,z+FACE_S[k]*E.R);m+=q/8;if(q>up)up=q;}if(u<smooth(E.cc[0],E.cc[1],m-h)*smooth(E.up[0],E.up[1],up-h)*clamp(3.5*(fbm(x*E.n+61,z*E.n+3,2)-0.36),0.12,1))put('wash',x,z,h);}
  yield;
  // flow and surf: by the ground's age and by the shore
  const Fl=K.flow,Su=K.surf;for(let n=Math.round(Fl.ha*HA*Q.flora);n>0;n--){const x=x0+rng()*CELL,z=z0+rng()*CELL,u=rng();if(u>=clamp(4.5*(fbm(x*Fl.n+7,z*Fl.n+29,2)-0.42),0,1))continue;if(++tn%8===0)yield;const s=sample(x,z,LR_FD),h=s.h;if(h<K.h0||LR_FD[FI.lime]>0.5||LR_FD[FI.age]-1.1>Fl.dev[0])continue;
    const sl=Math.hypot((sampleH(x+STEP,z)-h)/STEP,(sampleH(x,z+STEP)-h)/STEP);if(h>WOOD.spray[0])woodAt(x,z,h,sl,LR_FD,null,0);if(u<clamp(4.5*(fbm(x*Fl.n+7,z*Fl.n+29,2)-0.42),0,1)*smooth(Fl.dev[0],Fl.dev[1],h>WOOD.spray[0]?_wd.dev:LR_FD[FI.age]))put('flow',x,z,h);}
  let lo=1e9;for(let k=0;k<G*G;k++)lo=Math.min(lo,H[k]);if(lo<Su.h[0])for(let n=Math.round(Su.ha*HA*Q.flora);n>0;n--){const x=x0+rng()*CELL,z=z0+rng()*CELL,u=rng(),a=Math.round((x-x0)/RK_GS),b=Math.round((z-z0)/RK_GS);if(H[b*G+a]>Su.h[0]+8||H[b*G+a]<-8)continue;if(++tn%8===0)yield;const h=sample(x,z,LR_FD).h;if(h<K.h0||h>Su.h[0])continue;if(u<smooth(Su.h[0],Su.h[1],h)*smooth(Su.expo[0],Su.expo[1],LR_FD[FI.expo])*(1-0.8*LR_FD[FI.lime]))put('surf',x,z,h);}
}
function* rocksGen(i,j){return yield* rbStep(rocksGen0(i,j),true);}
function* rocksGen0(i,j){
  const ck=ckey(i,j);let L=rockCache.get(ck);if(L)return L;L=[];
  const x0=i*CELL-HALF,z0=j*CELL-HALF,G=RK_G,NE=FROCK.length,RK_H=new Float64Array(G*G),RK_FG=new Float32Array(G*G*NF),RK_Q=new Float32Array((G-1)*(G-1)*NE),RK_R=new Float32Array((G-1)*(G-1));let tn=0; // its own buffers: a region's and a cell's generators may interleave
  for(let b=0;b<G;b++){for(let a=0;a<G;a++){const k=b*G+a;RK_H[k]=sample(x0+a*RK_GS,z0+b*RK_GS,RK_FG.subarray(k*NF,(k+1)*NF)).h;}if(b%4===3)yield;}
  for(let b=0;b<G;b++)for(let a=0;a<G;a++){const k=b*G+a,sl=Math.hypot((RK_H[b*G+Math.min(a+1,G-1)]-RK_H[b*G+Math.max(a-1,0)])/((Math.min(a+1,G-1)-Math.max(a-1,0))*RK_GS),(RK_H[Math.min(b+1,G-1)*G+a]-RK_H[Math.max(b-1,0)*G+a])/((Math.min(b+1,G-1)-Math.max(b-1,0))*RK_GS)),fv=fixF(RK_FG.subarray(k*NF,(k+1)*NF),sl);
    for(let e=0;e<NE;e++){const w=envW(FROCK[e].env,RK_H[k],sl,fv);if(w<=0)continue;for(let qb=Math.max(0,b-1);qb<=Math.min(G-2,b);qb++)for(let qa=Math.max(0,a-1);qa<=Math.min(G-2,a);qa++){const q=(qb*(G-1)+qa)*NE+e;if(w>RK_Q[q])RK_Q[q]=w;}}}
  for(let qb=0;qb<G-1;qb++)for(let qa=0;qa<G-1;qa++){let lo=1e9,hi=-1e9;for(let b=qb;b<=qb+1;b++)for(let a=qa;a<=qa+1;a++)lo=Math.min(lo,RK_H[b*G+a]);for(let b=Math.max(0,qb-1);b<=Math.min(G-1,qb+2);b++)for(let a=Math.max(0,qa-1);a<=Math.min(G-1,qa+2);a++)hi=Math.max(hi,RK_H[b*G+a]);RK_R[qb*(G-1)+qa]=hi-lo;} // the rise round each quad: a face (talus) wants f.face[1] within f.face[0] of the point
  let top=-1e9,low=1e9;for(let k=0;k<G*G;k++){top=Math.max(top,RK_H[k]);low=Math.min(low,RK_H[k]);}
  if(low<LROCK.h0+9)for(let e=0;e<NE;e++){const f=FROCK[e],rng=mulberry((((i*73856093)^(j*19349663)^hashStr(f.id))>>>0)),tries=Math.round((f.per||0)*Q.flora),maxSlope=f.maxSlope!==undefined?f.maxSlope:0.9;
    for(let n=0;n<tries;n++){
      if(++tn%ROCK_YIELD===0)yield;
      const x=x0+rng()*CELL,z=z0+rng()*CELL,u=rng();
      const qq=Math.min(G-2,Math.floor((z-z0)/RK_GS))*(G-1)+Math.min(G-2,Math.floor((x-x0)/RK_GS));
      if(u>=RK_Q[qq*NE+e]+RK_M||(f.face&&RK_R[qq]<f.face[1]*0.5))continue; // the coarse look refuses it: no tolerance round here, or no face to lie under
      const s=sample(x,z,RK_F),h=s.h,sl=Math.hypot((sampleH(x+STEP,z)-h)/STEP,(sampleH(x,z+STEP)-h)/STEP);
      if(u>=envW(f.env,h,sl,fixF(RK_F,sl)))continue;
      if(sl>maxSlope||underChemo(x,h,z))continue; // nothing on a cliff face; nothing under a basin's chemocline
      const sc=f.s[0]+rng()*(f.s[1]-f.s[0]),yaw=rng()*TAU;if(h<RF.top&&reefAt(x,z,h,RK_F).old>0.25||h<OS.band[0]&&h>OS.band[1]&&osPlace(x,z)>0.2)continue; // v11.404: under the reef; v11.447: by the reef's own rule and not block by block, for there are hundreds to a cell, near and far
      if(!settleOn(bigD,f,x,z,h,sc,yaw,bigH,rng))continue; // the one ground rule; a talus block only under a face
      const sx=f.sx?f.sx[0]+rng()*(f.sx[1]-f.sx[0]):1,sz=f.sx?f.sx[0]+rng()*(f.sx[1]-f.sx[0]):1;bigD.scale.set(sc*sx,sc,sc*sz);bigD.updateMatrix();
      let tc=f.tints[Math.floor(rng()*f.tints.length)];if(f.tints===ROCKT)tc=rockTint(tc,h,RK_F); // v11.396
      const ja=0.85+rng()*0.25,jb=0.85+rng()*0.25,jc=0.85+rng()*0.25,gr=f.mat===MATROCK;
      if(ogFine(x,z))continue; // v11.NNN: no loose block on a rust garden's crust (region.js OG), which would have grown over it
      if(h>=LROCK.h0)continue; // v11.470: the land has a rule of its own (landRocks); asked last, so the sea's blocks are drawn from the stream as they were
      L.push({f:f,m:bigD.matrix.clone(),x:x,y:bigD.position.y,z:z,r:sc*Math.max(sx,sz,1),col:[tc[0]*ja,tc[1]*(gr?ja:jb),tc[2]*(gr?ja:jc)],ru:false});
    }
  }
  if(top>LROCK.h0)yield* landRocks(i,j,x0,z0,RK_H,L);
  rockCache.set(ck,L);return L;
}


// ---------- far impostors: the forest, the bladder meadow and the rafts from a distance ----------
// The stipe forest (700/cell), bladders, rafts and colonies are placed by the cell's rng and exist only in loaded cells, so from 600 units the
// forest read as a green floor. A sparse stand-in for each: every 3rd stipe and every 2nd bladder as a low-poly copy of the real one stretched
// to the surface like it (v11.155; to v11.154 crossed cards with a pad on top — "two squares making an X stuck in the ground", the person,
// 16 Nov 2026), rafts and colonies as flat octagons, every 2nd tidewood as a low-poly copy of the real one (v11.124). Placed by the same density rules as
// placeFloraType (biome, field, pocket, the lee) from a pure per-cell rng, drawn by the region, and zeroed inside loaded
// cells the way the far terrain is sunk. They do not match the near flora one for one; only the density does.
function impGeo(tris){ // tris: [[x,y,z]x3, [r,g,b]] with the normal from the winding
  const pos=[],nor=[],col=[];
  for(const [a,b,c,k] of tris){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    for(const v of [a,b,c]){pos.push(v[0],v[1],v[2]);nor.push(nx,ny,nz);col.push(k[0],k[1],k[2]);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));
  g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nor),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(col),3));g.computeBoundingSphere();return g;
}
// a face whose normal points away from the axis (impGeo's normal is the winding's), for the stalks: a, b, c and the colour
function outTri(T,a,b,c,k){const ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],uy=b[1]-a[1],nx=uy*vz-uz*vy,nz=ux*vy-uy*vx;T.push(nx*(a[0]+b[0]+c[0])+nz*(a[2]+b[2]+c[2])<0?[a,c,b,k]:[a,b,c,k]);}
// a stalk of n sides from radius r0 at y0 to r1 at y1 (unit height: the instance stretches it to the water), phase ph
function farStalk(T,n,r0,r1,y0,y1,ph,k){const P=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];for(let i=0;i<n;i++){const a0=ph+i/n*TAU,a1=ph+(i+1)/n*TAU;outTri(T,P(a0,r0,y0),P(a1,r0,y0),P(a1,r1,y1),k);outTri(T,P(a0,r0,y0),P(a1,r1,y1),P(a0,r1,y1),k);}}
// a flat blade out from the axis at height y on bearing a: L long, w0 wide at the root and w1 at the tip, its tip dy lower (unit height); facing up
function farBlade(T,y,a,L,w0,w1,dy,k){const c=Math.cos(a),s=Math.sin(a),r0=0.05,A=[c*r0-s*w0/2,y,s*r0+c*w0/2],B=[c*r0+s*w0/2,y,s*r0-c*w0/2],C=[c*L+s*w1/2,y-dy,s*L-c*w1/2],D=[c*L-s*w1/2,y-dy,s*L+c*w1/2];
  for(const t of [[A,B,C],[A,C,D]]){const [a1,b1,c1]=t,ny=(c1[0]-a1[0])*(b1[2]-a1[2])-(b1[0]-a1[0])*(c1[2]-a1[2]);T.push(ny<0?[a1,c1,b1,k]:[a1,b1,c1,k]);}}
// a flat disc of n sides at height y, radius r (a float laid flat), as a fan from its first corner: n−2 triangles, facing up
function farDisc(T,y,r,n,ph,k){const P=i=>[Math.cos(ph+i/n*TAU)*r,y,Math.sin(ph+i/n*TAU)*r];for(let i=1;i<n-1;i++){const a=P(0),b=P(i),c=P(i+1),ny=(c[0]-a[0])*(b[2]-a[2])-(b[0]-a[0])*(c[2]-a[2]);T.push(ny<0?[a,c,b,k]:[a,b,c,k]);}}
// The stipe (v11.155): flora.js stipeB's middle ecotype (k 1) — the stalk 0.16 → 0.065 m (three sides for its five), four nodes of two flat
// blades each for its seven, spiralling as its do and 1.3× longer and wider for the nodes left out, and the canopy whorl's five blades just under
// the top; its vertex colours (WSTEM, W) under the real tint (FAR_IMP `pig`). 32 triangles (the cards were 10).
function farStipeGeo(){const T=[],rg=mulberry(0x51e7);farStalk(T,3,0.16,0.065,0,0.975,0.3,WSTEM);
  for(let i=0;i<4;i++){const y=0.26+i*0.18,sp=i*4.2+rg()*0.6;for(let j=0;j<2;j++)farBlade(T,y,sp+j*Math.PI+(rg()-0.5)*0.5,(1.5+rg()*0.6)*1.3,0.52,0.42,0,W);}
  for(let j=0;j<5;j++)farBlade(T,0.985,j/5*TAU+rg()*0.4,2.2+rg()*0.6,0.48,0.4,0,W);
  return impGeo(T);}
// The bladder (v11.155): bladderB's middle ecotype — the stalk 0.26 → 0.135 m (three sides for its six), its four floats at 0.6–0.9 of the column
// as flat pentagons, each with its two blades hanging just under it (4% and 6% of the column) in their own greens. 34 triangles (the cards were 10).
function farBladderGeo(){const T=[],rg=mulberry(0xb1ad);farStalk(T,3,0.26,0.135,0,1,0.9,[0.4,0.42,0.2]);
  for(let i=0;i<4;i++){const y=0.6+i*0.1+rg()*0.02,a=i*1.3+rg()*0.4;farDisc(T,y,0.5,5,a,[0.68,0.72,0.36]);farBlade(T,y-0.04,a,2.35,0.48,0.48,0,[0.45,0.55,0.25]);farBlade(T,y-0.06,a+1.6+Math.PI,2.35,0.48,0.48,0,[0.42,0.52,0.24]);}
  return impGeo(T);}
function farRaftGeo(col){const T=[];for(let k=0;k<8;k++){const a0=k/8*TAU+0.2,a1=(k+1)/8*TAU+0.2,r0=0.9+0.1*(k%2),r1=0.9+0.1*((k+1)%2);T.push([[0,0,0],[Math.cos(a0)*r0,0,Math.sin(a0)*r0],[Math.cos(a1)*r1,0,Math.sin(a1)*r1],col||W]);}return impGeo(T);}
// The tidewood (v11.124; to v11.123 a crossed pair of 1.2 m cards 9 m tall under a flat six-sided pad, olive on olive: from the water a fence
// of pale posts beside the real wood — "strange looking square LOD's", the person, 12 Nov 2026). Now the real one's middle size as flora.js
// tidewoodB draws it (H 9): a tapering trunk, four props to the sand, and the whorls — every rod one upright triangle from the trunk to where
// the real rod's kinked tip ends, so a whorl reads as the real one's V from any side and the crown is the real goblet (2.2 m out at 4.5,
// 2.7 at 7.5, the brush to 11). The trunk and props in JOINT, the rods white: the instance's tint is the real one's (impostorsGen, `pig`).
// 37 triangles (10 the cards).
function farTreeGeo(){
  const T=[],rg=mulberry(0x7d3e),P=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
  const out=(a,b,c,k)=>{const ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],uy=b[1]-a[1],nx=uy*vz-uz*vy,nz=ux*vy-uy*vx; // the trunk's faces outward (impGeo's normal is the winding's)
    T.push(nx*(a[0]+b[0]+c[0])+nz*(a[2]+b[2]+c[2])<0?[a,c,b,k]:[a,b,c,k]);};
  for(let k=0;k<4;k++){const a0=k/4*TAU+0.4,a1=(k+1)/4*TAU+0.4;out(P(a0,0.3,-0.3),P(a1,0.3,-0.3),P(a1,0.12,9.6),JOINT);out(P(a0,0.3,-0.3),P(a1,0.12,9.6),P(a0,0.12,9.6),JOINT);} // ribbed 0.27 → 0.11 in the real
  for(let k=0;k<4;k++){const a=k/4*TAU+rg()*0.6,h1=1.2+rg()*1.0,d=1.2+rg()*0.8+h1*0.35;T.push([[0,h1+0.15,0],[0,h1-0.35,0],P(a,d,-0.3),JOINT]);} // the props: from 1–2.4 m up the trunk to the sand
  for(const [y,n,ox,oy] of [[4.5,6,2.2,1.5],[6,7,2.5,1.9],[7.5,7,2.7,2.4],[9,5,1.2,2.0]]){ // node height, rods, the kinked tip's reach out and up (the real whorls at t 0.5, 0.67, 0.83 and the brush)
    const ph=rg()*TAU,L0=Math.hypot(ox,oy),e0=Math.atan2(oy,ox);
    for(let i=0;i<n;i++){const a=ph+i/n*TAU+(rg()-0.5)*0.5,L=L0*(0.8+rg()*0.4),e=e0+(rg()-0.5)*0.3;T.push([[0,y-0.1,0],[0,y+0.5,0],[Math.cos(a)*Math.cos(e)*L,y+Math.sin(e)*L,Math.sin(a)*Math.cos(e)*L],W]);}
  }
  return impGeo(T);
}
// The platewood (v11.290–v11.297, GLOBE §11.3; the paragraph is its record): flora.js platewoodB's canopy tree (k 1, H = WOOD.H, 22 m) as its silhouette — the trunk three-sided (four ribbed
// sides in three segments in the real), and each tier of seven plates one flat heptagon of the tier's radius at its height (each plate two triangles in the
// real; the notches between them, a metre or two at the rim, are a pixel past 450 m), the top tier sunlit as the real one's is, under the tree's own tint
// (impostorsGen's wood branch). The young and the emergent are this scaled whole (scene.js WOOD_LOD.hs, by the instance's aVar on the pool and in the regions
// alike). Two of them: the pool's past WOOD_LOD.d (220–760 m), all three tiers on a six-sided trunk, 21 triangles (66 the real one); the regions' past a cell's
// FLORA_FAR edge, where the wood's fill stands to 0.6 of the height (scene.js WOOD_FILL) over the lowest tier's 0.66, the top two on a three-faced spike, 13.
// v11.298: one a form (flora.js pagodaB, candelabraB, colonnadeB), each its k 1 as built (the pagoda 22 m, the candelabra 19.8 m, the colonnade 22 m and 30
// across) by the crown's reach a tenth of its height at a time: a disc for each tier (y, r in metres; the top's sunlit, the lower's shaded) on a trunk (r0,
// r1 its radius at the foot and the top, y1 its top), the lite one (the regions') its upper discs on a three-faced spike; the colonnade's full copy stands
// its crown on a ring of its columns (cols: [radius out, the column's radius, how many]). The other variants are scaled from it (scene.js WOOD_LOD,
// CAND_LOD, COL_LOD: hs and hw). The pagoda's full copy 4 tiers on its trunk, 62 triangles since v11.300's lenses (26 as discs; 460–916 the real one); the
// candelabra's 48 (21; 950–1,660); the colonnade's 84 (57; 2,270–9,980 since v11.298.1, its laterals; 1,240–4,290 to v11.298); the lite ones 23 each (13)
// v11.335 (the person, 15 Dec 2026, LAND.md "The far trees" 1 and 2): each copy cut to its own tree's shape, and every tier opened. From a height the
// copies were a carpet of solid domes past the swap — each tier a lens over its whole reach, where the real crown is limbs ending in fans with the floor
// between — and the candelabra and the pale emergent were the pagoda's stack of discs, their crowns floating over their trunks. Now a tier is a star
// (farStar): n lobes, each `fill` of its share of the circle, turned tier to tier as the real whorls are (0.63 rad, pagodaB's); the candelabra a bole
// and three leaders (farLimb) up and out to three rosettes, the cup its forks make; the pale emergent a pale trunk forking into four leaders under a
// dome of lobes, its leaves' grey-green over its twigs' cream (FIXC). Fewer or as many triangles as the lenses: below.
// WOOD_FAR[form]: r0, r1, y1 the trunk (the lite's spike to y1, or ly); t the tiers on the axis [y, r, n, fill, sunlit]; lim the leaders [m, R, y, r0, r1]
// and c the cluster at each one's end [y, r, n, fill, sunlit] (the lite's without the leaders, its clusters n − 2, none with lc false; since v11.342 it keeps every tier, a lobe fewer — to v11.341 it kept
// those from `lite` up, the rest under the fill);
// cols the colonnade's columns [radius out, the column's radius, how many]; lk the crown's shade over the leaf, ck the clusters'.
// Triangles, full and lite (to v11.334): the pagoda 44 and 19 (62, 23), the candelabra 62 and 21 (48, 23), the colonnade 144 and 69 (84, 23: 520 in
// the world), the pale emergent 76 and 15 (62, 23).
const WOOD_FAR=[
  {r0:0.62,r1:0.17,y1:21.3,t:[[12.8,4.8,4,0.4,0],[16.3,7.9,5,0.35,0],[19.1,10.1,5,0.35,0],[21.6,7.5,5,0.5,1]]}, // the pagoda: its whorls of four and five limbs, the leader's shelf at the top
  {r0:1.7,r1:1.2,y1:7.1,ly:9,t:[[17.2,3.6,4,0.8,1]],lim:[3,7,13.5,0.85,0.5],c:[14.5,5,5,0.8,1]}, // the candelabra k 1: the bole to 0.36 of 19.8 m, three leaders at 0.5–0.75 rad forking to rosettes 11 m out at most, an upright in the middle
  {r0:1.1,r1:0.4,y1:22.5,t:[[14.4,13,6,0.7,0],[22.4,5.5,5,1,1]],lim:[8,18,0,0,0],c:[12.5,8.5,5,0.8,1],cols:[[8,0.8,6],[15,0.6,6]]}, // the colonnade: its crown a ring of eight clumps (the laterals' shoots) round an inner tier, on its columns (lim's radii 0: no leaders)
  {r0:0.64,r1:0.46,y1:18.5,ly:26,t:[[28,10.5,7,0.4,1]],lim:[4,6,24.5,0.42,0.28],c:[25.5,5.5,4,0.5,0],lc:false,lk:FIXC.sickle,ck:[0.3,FIXC.pale]}]; // the pale emergent k 1 (fixerB's billowed: 32 m, its crown 12.5 m in radius at 24–28 m): the trunk to 0.58, four steep leaders, the twigs' dome
// v11.300 (LAND.md Open 9, the person's "distant trees tend to have flat parts that you can see through"): each tier a lens — up and dn its cones' heights
// over its radius (a tier's plates spread ~2 m deep on the real ones), kd the shade under it
const WOOD_LENS={up:0.14,dn:0.1,kd:0.72};
// a star at (cx, y, cz), radius r (v11.335): n lobes, each a triangle from the centre over `fill` of its share of the circle, a cone's face up to y + up·r over
// it and one down to y − dn·r under it in the shade (kd), 2n triangles; fill 1 is v11.300's lens (farLens, to v11.334)
function farStar(T,cx,cz,y,r,n,ph,fill,k,up,dn,kd){const w=fill*Math.PI/n,P=a=>[cx+Math.cos(a)*r,y,cz+Math.sin(a)*r],U=[cx,y+up*r,cz],D=[cx,y-dn*r,cz],ku=[k[0]*kd,k[1]*kd,k[2]*kd];
  for(let i=0;i<n;i++){const c=ph+i/n*TAU,a=P(c-w),b=P(c+w);for(const [o,q,s] of [[U,k,1],[D,ku,-1]]){const ny=(o[0]-a[0])*(b[2]-a[2])-(b[0]-a[0])*(o[2]-a[2]);T.push(ny*s<0?[a,o,b,q]:[a,b,o,q]);}}}
// a limb of three sides from a to b, its radius r0 at a and r1 at b (v11.335: the candelabra's and the pale emergent's leaders), each face turned away from its axis
function farLimb(T,a,b,r0,r1,k){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(d[0],d[1],d[2]);d[0]/=l;d[1]/=l;d[2]/=l;
  const h=Math.abs(d[1])<0.9?[0,1,0]:[1,0,0],u=[h[1]*d[2]-h[2]*d[1],h[2]*d[0]-h[0]*d[2],h[0]*d[1]-h[1]*d[0]],ul=Math.hypot(u[0],u[1],u[2]);u[0]/=ul;u[1]/=ul;u[2]/=ul;const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
  const Q=(p,r,t)=>[p[0]+(Math.cos(t)*u[0]+Math.sin(t)*v[0])*r,p[1]+(Math.cos(t)*u[1]+Math.sin(t)*v[1])*r,p[2]+(Math.cos(t)*u[2]+Math.sin(t)*v[2])*r],m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
  const tri=(p,q,s)=>{const ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],vx=s[0]-p[0],vy=s[1]-p[1],vz=s[2]-p[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,cx=(p[0]+q[0]+s[0])/3-m[0],cy=(p[1]+q[1]+s[1])/3-m[1],cz=(p[2]+q[2]+s[2])/3-m[2];T.push(nx*cx+ny*cy+nz*cz<0?[p,s,q,k]:[p,q,s,k]);};
  for(let i=0;i<3;i++){const t0=i/3*TAU,t1=(i+1)/3*TAU;tri(Q(a,r0,t0),Q(a,r0,t1),Q(b,r1,t1));tri(Q(a,r0,t0),Q(b,r1,t1),Q(b,r1,t0));}}
function farWoodGeo(form,lite){const T=[],W=WOOD_FAR[form],TR=ownC(WOOD_BARK[form].bark),LK=W.lk||[1,1,1],L=WOOD_LENS; // the bark is the form's own (flora.js WOOD_BARK, v11.NNN); lk (v11.304): its crown's shade over the leaf (the pale emergent's)
  const sh=(sun,K)=>(sun?[1.06,1.06,1.0]:[0.86,0.88,0.9]).map((v,i)=>v*K[i]),CK=W.ck?LK.map((v,i)=>lerp(v,W.ck[1][i],W.ck[0])):LK; // ck (v11.335): the clusters' shade, a share of the twigs' over the leaves'
  if(lite){const P=a=>[Math.cos(a)*W.r0,0,Math.sin(a)*W.r0],top=[0,W.ly||W.y1,0];for(let k=0;k<3;k++)outTri(T,P(0.4+k/3*TAU),P(0.4+(k+1)/3*TAU),top,TR);}
  else{farStalk(T,3,W.r0,W.r1,0,W.y1,0.4,TR);if(W.cols)for(const [R,r,m] of W.cols)for(let c=0;c<m;c++){const a=c/m*TAU+R*0.1,x=Math.cos(a)*R,z=Math.sin(a)*R,Q=b=>[x+Math.cos(b)*r,0,z+Math.sin(b)*r],top=[x,W.c?W.c[0]:W.t[0][0],z];for(let k=0;k<3;k++)outTri(T,Q(k/3*TAU),Q((k+1)/3*TAU),top,TR);}}
  if(W.lim&&!(lite&&W.lc===false)){const [m,R,y,a0,a1]=W.lim,c=W.c;for(let i=0;i<m;i++){const a=0.4+i/m*TAU,x=Math.cos(a)*R,z=Math.sin(a)*R;if(!lite&&a0>0)farLimb(T,[0,W.y1-0.5,0],[x,y,z],a0,a1,TR);
    farStar(T,x,z,c[0],c[1],lite?Math.max(3,c[2]-2):c[2],a+0.3,c[3],sh(c[4],CK),L.up*2,L.dn,L.kd);}} // a rosette's plates and its upright: twice the lens's rise
  for(let t=0;t<W.t.length;t++){const [y,r,n,fill,sun]=W.t[t];farStar(T,0,0,y,r,lite?Math.max(4,n-1):n,0.4+t*0.63,lite?Math.min(1,fill+0.1):fill,sh(sun,LK),L.up,L.dn,L.kd);}
  return impGeo(T);}
// The crown copy (v11.343, scene.js WOOD_CROWN): a form's crown as two four-sided cones on its widest ring — the tier or the clusters' reach the region
// copy draws widest (WOOD_CROWN.r of it, the lobes' gaps taken in), at that ring's height, its apex at the highest lens's top and its foot at the lowest's
// underside — the top lit as the sunlit tier, the underside in the lens's shade; no trunk (past 960 m one is under a pixel, and the region copy's is drawn in to its axis past 450 m). 8 triangles a tree.
// crownShape: a form's [ring's height, apex, foot, ring's radius] at k 1 (the instance's aShape, by the variant: WOOD_LODS hs and hw); CROWN_GEO the
// unit crown every form shares (scene.js CROWN_GLSL: y 0 the ring, 1 the apex, −1 the foot; its normal the face's mid-angle and side), its colours the
// lit top's and the shaded underside's over a leaf of 1 (the form's own shade, WOOD_FAR lk, on the instance's colour)
function crownShape(form){const W=WOOD_FAR[form],L=WOOD_LENS,P=[];
  for(const [y,r] of W.t)P.push([y,r,y+L.up*r,y-L.dn*r]);
  if(W.lim&&W.lc!==false){const c=W.c;P.push([c[0],W.lim[1]+c[1],c[0]+L.up*2*c[1],c[0]-L.dn*c[1]]);}
  let w=P[0];for(const p of P)if(p[1]>w[1])w=p;return [w[0],Math.max(...P.map(p=>p[2])),Math.min(...P.map(p=>p[3])),w[1]*WOOD_CROWN.r];}
const CROWN_SHAPE=WOOD_FAR.map((_,k)=>crownShape(k));
const CROWN_GEO=(()=>{const pos=[],nor=[],col=[],ku=[1.06,1.06,1.0],kd=[0.86,0.88,0.9].map(v=>v*WOOD_LENS.kd),R=a=>[Math.cos(a),0,Math.sin(a)];
  for(let i=0;i<4;i++){const a0=0.4+i/4*TAU,a1=0.4+(i+1)/4*TAU,m=(a0+a1)/2,A=R(a0),B=R(a1);
    for(const s of [1,-1]){const P=[0,s,0],k=s>0?ku:kd,V=s>0?[A,P,B]:[A,B,P];for(const v of V){pos.push(v[0],v[1],v[2]);nor.push(Math.cos(m),s,Math.sin(m));col.push(k[0],k[1],k[2]);}}} // wound so the face looks out (impGeo's rule)
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nor),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(col),3));g.computeBoundingSphere();return g;})();
// v11.342 (LAND.md decided 17, the person 16 Dec 2026: no ring where the trees end): the regions' copy is the lite one *whole* — every tier, a lobe
// fewer, no leaders, on its spike: the pagoda 35 triangles (44 full), the candelabra 29 (62), the colonnade 69 (144), the pale emergent 15 (76). To v11.341
// it was the upper tiers alone over the shell's fill (0.6 of the canopy, scene.js WOOD_FILL), so from a height the wood past 450 m was a lawn with specks.
// stride: one impostor per that many of the real thing. w: card width factor on the kelp's scale. r: pad extent (local units of the real geometry) for rafts.
// pig (v11.124): tinted as the real instances are — pigment(h, line) with the place's stain (grow.js tintBy) — not from the species' list. hs: the real
// variants' heights on the geometry's, one drawn per instance.
const FAR_IMP=[
  {f:FLORA_BY_ID.stipe,geo:farStipeGeo(),stride:3,pig:true}, // v11.155: the real one's copy under the real tint (pig); to v11.154 an olive card dimmed 0.55 against the real (v11.42.4: past the swap the cards' residual read paler than the veil where the real kelp's read darker — the person's last 5%, 14 Sep), one in five
  {f:FLORA_BY_ID.bladder,geo:farBladderGeo(),stride:2,pig:true}, // v11.155: the same; to v11.154 a card dimmed 0.7, one in three
  {f:FLORA_BY_ID.button,geo:farRaftGeo([0.56,0.82,0.78]),stride:2,r:1.1}, // the buttons' fleets, green-blue
  {f:FLORA_BY_ID.tidetree,geo:farTreeGeo(),stride:2,pig:true,hs:[6/9,1,12/9],lod:MATTRF}, // tidewoodB's 6, 9 and 12 m; lod (v11.188): the copy drawn on the real pool's instances past TREE_LOD.d (chunks.js poolLod)
  {f:FLORA_BY_ID.platewood,geo:farWoodGeo(0,true),lodGeo:farWoodGeo(0,false),form:0,stride:1,wood:true,lod:MATWDF}, // v11.290: every tree, where it stands (wood: the near's own stream and woodPick); lod the copy on the pool past WOOD_LOD.d
  {f:FLORA_BY_ID.candelabra,geo:farWoodGeo(1,true),lodGeo:farWoodGeo(1,false),form:1,stride:1,wood:true,lod:MATWDFC}, // v11.298: the platewood's stream's candelabras (woodImpGen sends them here)
  {f:FLORA_BY_ID.colonnade,geo:farWoodGeo(2,true),lodGeo:farWoodGeo(2,false),form:2,stride:1,wood:true,lod:MATWDFL}, // v11.298: the colonnades' sites (woodImpGen)
  {f:FLORA_BY_ID.fixer,geo:farWoodGeo(3,true),lodGeo:farWoodGeo(3,false),form:3,stride:1,wood:true,lod:MATWDFX} // v11.304: the platewood's stream's pale emergents (woodImpGen sends them here)
];
// ---------- the far ground plants (v11.347, LAND.md decided 22, "The far shrubs"; scene.js SHRUB_FAR, MATSHR) ----------
// The bigger ground plants past their own cut: each species' copies placed by the regions (genRegion) by its own rule — placeFloraType's for a land plant:
// its land envelope (grow.js landW) at the region grid's nearest point (the land's state there, terrainColor's TC_L as the region colours it), its env,
// field, slope and foot — from a stream of its own a cell (they do not match the near one for one: only the density, where the near's envelope reads the
// 4.5 m grid and this the region's 18 m one). Each is its variant's crown: two cones on a ring (CROWN_GEO, aShape) the variant's height and reach, the ring
// at `ring` of the height and its foot on the ground (a cone; the brake's and the fan tree's a spread on a spindle), in the variant's own mean colour (its faces' by their area) under its
// zone's tint and jitter, as the near one is coloured. cut: the real one's material's (where it shrinks away: scene.js THIN_CUT, FAN_CUT, FLORA_FAR),
// the copy growing in at its own distance in that band. thin: one try in so many (the dense turf's), the copy widened by its root to cover the same.
// A cell's copies are sorted by their hash, so a pack takes a prefix (shrubPack).
const SHRUB=[{f:FLORA_BY_ID.tussock,cut:THIN_CUT,ring:0.25,thin:2},{f:FLORA_BY_ID.brake,cut:THIN_CUT,ring:0.55,thin:2},{f:FLORA_BY_ID.scrub,cut:[FLORA_FAR,FLORA_FADE],ring:0.3},{f:FLORA_BY_ID.fantree,cut:FAN_CUT,ring:0.8}].filter(sp=>sp.f&&sp.f.land);
const SHRUB_REC=14,SHRUB_YIELD=64,SHRUB_K={r:0.4}; // a copy's floats (x, y, z, yaw, ring, apex, foot, radius, r, g, b, hash, near, near'); r: a variant's radius over its box's half-width (the plant's gaps between its blades and fronds taken out)
function shrubVars(g){const P=g.attributes.position.array,C=g.attributes.color?g.attributes.color.array:null,V=g.attributes.vid?g.attributes.vid.array:null,I=g.index?g.index.array:null,nt=(I?I.length:P.length/3)/3,O=[];
  for(let k=0;k<3;k++)O.push({x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9,c:[0,0,0],a:0});
  for(let t=0;t<nt;t++){const a=I?I[t*3]:t*3,b=I?I[t*3+1]:t*3+1,c=I?I[t*3+2]:t*3+2,o=O[V?Math.round(V[a]):0];if(!o)continue;
    const ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vy=P[c*3+1]-P[a*3+1],vz=P[c*3+2]-P[a*3+2],ar=0.5*Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);
    for(const q of [a,b,c]){const x=P[q*3],y=P[q*3+1],z=P[q*3+2];if(x<o.x0)o.x0=x;if(x>o.x1)o.x1=x;if(y<o.y0)o.y0=y;if(y>o.y1)o.y1=y;if(z<o.z0)o.z0=z;if(z>o.z1)o.z1=z;if(C)for(let i=0;i<3;i++)o.c[i]+=C[q*3+i]*ar/3;}o.a+=ar;}
  return O.filter(o=>o.a>0).map(o=>({h:o.y1,r:SHRUB_K.r*0.25*((o.x1-o.x0)+(o.z1-o.z0)),c:C?o.c.map(v=>v/o.a):[1,1,1]}));}
for(const sp of SHRUB){sp.v=shrubVars(sp.f.geo);sp.near=[sp.cut[0]-sp.cut[1],Math.max(sp.cut[0]-sp.cut[1],sp.cut[0]-SHRUB_FAR.grow)];}
const SHRUB_NEAR=SHRUB.length?Math.min(...SHRUB.map(sp=>sp.near[0])):1e9,SHRUB_C=[0,0,0];
// a cell's copies: rx0, rz0 the region's corner, hg (N×N, a ring round its FG×FG grid) its heights, fg their fields, lz its grid's land state (FG×FG)
function* shrubsGen(i,j,rx0,rz0,hg,fg,lz,N){const x0=i*CELL-HALF,z0=j*CELL-HALF,R=[];let tn=0;
  for(const sp of SHRUB){const f=sp.f,rng=mulberry((((i*73856093)^(j*19349663)^hashStr(f.id)^0x2f6b1d3)>>>0)),th=sp.thin||1,tries=Math.round((f.per||0)*Q.flora/th),ms=f.maxSlope!==undefined?f.maxSlope:0.9,wt=Math.sqrt(th);
    for(let n=0;n<tries;n++){if(++tn%SHRUB_YIELD===0)yield;
      const x=x0+rng()*CELL,z=z0+rng()*CELL,u=rng(),a=clamp(Math.round((x-rx0)/FSTEP),0,FG-1),b=clamp(Math.round((z-rz0)/FSTEP),0,FG-1),k=(b+1)*N+a+1,o=(b*FG+a)*LZN;
      if(hg[k]<(f.minH||0)-WOOD_TOP)continue;
      let p=landW(lz,f.land,o);if(p<=0)continue;if(f.field)p*=fieldK(f.field,x,z);if(u>=p)continue;
      const sl=Math.hypot((hg[k+1]-hg[k-1])/(2*FSTEP),(hg[k+N]-hg[k-N])/(2*FSTEP));if(sl>ms)continue;
      if(f.env){p*=envW(f.env,hg[k],sl,fixF(fg.subarray(k*NF,(k+1)*NF),sl));if(u>=p)continue;}
      const h=sampleH(x,z);if(f.minH!==undefined&&h<f.minH)continue;
      const V=sp.v[Math.min(sp.v.length-1,Math.floor(rng()*sp.v.length))],sc=f.s?f.s[0]+rng()*(f.s[1]-f.s[0]):1,yaw=rng()*TAU,q=lcJit(rng())[0],hh=rng();zoneTint(f.lc,lz,o,SHRUB_C);
      R.push([x,h,z,yaw,sp.ring*V.h*sc,V.h*sc,0,V.r*sc*wt,SHRUB_C[0]*V.c[0]*q,SHRUB_C[1]*V.c[1]*q,SHRUB_C[2]*V.c[2]*q,hh,sp.near[0],sp.near[1]]);}}
  R.sort((p,q)=>p[11]-q[11]);const A=new Float32Array(R.length*SHRUB_REC);for(let n=0;n<R.length;n++)A.set(R[n],n*SHRUB_REC);return A;}
// The pack (cullFar, every SHRUB_FAR.step metres moved or a region built or dropped): one mesh for every region's copies round the camera, at a render
// origin of its own (the nearest km). A cell takes the copies its nearest point can show: none if the whole cell is short of the nearest cut or past
// the end, else those whose hash is under the share (d0 / d)² a step nearer than its nearest point — the shader's own rule, so every copy it keeps is in.
const SHR={im:null,cap:0,n:0,px:1e9,py:1e9,pz:1e9,ver:-1,group:new THREE.Group()};scene.add(SHR.group);let shrubVer=0;
function shrubGeo(cap){const g=new THREE.BufferGeometry();for(const a of ['position','normal','color'])g.setAttribute(a,CROWN_GEO.attributes[a]);
  g.setAttribute('aShape',new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4));g.setAttribute('aShr',new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4));
  const im=new THREE.InstancedMesh(g,MATSHR,cap);im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);im.frustumCulled=false;im.count=0;return im;}
function shrubPack(){const c=camera.position,S=SHRUB_FAR;if(SHR.ver===shrubVer&&Math.hypot(c.x-SHR.px,c.y-SHR.py,c.z-SHR.pz)<S.step)return;
  SHR.ver=shrubVer;SHR.px=c.x;SHR.py=c.y;SHR.pz=c.z;const L=[];let tot=0;
  for(const reg of farList){const H=reg.sh;if(!H)continue;const dy=Math.max(reg.y0-c.y,c.y-reg.y1,0);
    for(let k=0;k<FR*FR;k++){const rg=H.ranges[k];if(!rg)continue;const x0=(reg.ci0+k%FR)*CELL-HALF,z0=(reg.cj0+((k/FR)|0))*CELL-HALF,dx=Math.max(x0-c.x,c.x-x0-CELL,0),dz=Math.max(z0-c.z,c.z-z0-CELL,0),
        d=Math.sqrt(dx*dx+dz*dz+dy*dy),fx=Math.max(Math.abs(c.x-x0),Math.abs(c.x-x0-CELL)),fz=Math.max(Math.abs(c.z-z0),Math.abs(c.z-z0-CELL)),fy=Math.max(Math.abs(c.y-reg.y0),Math.abs(c.y-reg.y1)),D=Math.sqrt(fx*fx+fz*fz+fy*fy);
      if(D+S.step<SHRUB_NEAR||d-S.step>S.end[1])continue;let q=Math.min(1,S.d0/Math.max(d-S.step,1));q*=q;
      const A=H.a;let lo=0,hi=rg[1];while(lo<hi){const md=(lo+hi)>>1;if(A[(rg[0]+md)*SHRUB_REC+11]<q)lo=md+1;else hi=md;}if(lo){L.push(A,rg[0],lo);tot+=lo;}}} // the run is sorted by hash: the prefix under q
  if(tot>SHR.cap){if(SHR.im){SHR.group.remove(SHR.im);SHR.im.geometry.dispose();SHR.im.dispose();}SHR.cap=Math.max(4096,Math.ceil(tot*1.5));SHR.im=shrubGeo(SHR.cap);SHR.group.add(SHR.im);}
  SHR.n=tot;if(!SHR.im)return;const ox=Math.round(c.x/1000)*1000,oz=Math.round(c.z/1000)*1000,im=SHR.im,M=im.instanceMatrix.array,C=im.instanceColor.array,G=im.geometry.attributes,Sh=G.aShape.array,Sr=G.aShr.array;SHR.group.position.set(ox,0,oz);let n=0;
  for(let t=0;t<L.length;t+=3){const A=L[t];for(let e=L[t+1];e<L[t+1]+L[t+2];e++){const o=e*SHRUB_REC,cy=Math.cos(A[o+3]),sy=Math.sin(A[o+3]);
    const b=n*16;M[b]=cy;M[b+1]=0;M[b+2]=-sy;M[b+3]=0;M[b+4]=0;M[b+5]=1;M[b+6]=0;M[b+7]=0;M[b+8]=sy;M[b+9]=0;M[b+10]=cy;M[b+11]=0;M[b+12]=A[o]-ox;M[b+13]=A[o+1];M[b+14]=A[o+2]-oz;M[b+15]=1;Sh[n*4]=A[o+4];Sh[n*4+1]=A[o+5];Sh[n*4+2]=A[o+6];Sh[n*4+3]=A[o+7];C[n*3]=A[o+8];C[n*3+1]=A[o+9];C[n*3+2]=A[o+10];Sr[n*4]=A[o+11];Sr[n*4+1]=A[o+12];Sr[n*4+2]=A[o+13];Sr[n*4+3]=0;n++;}}
  im.count=n;im.visible=n>0;if(n){poolUp(im.instanceMatrix,0,n,16);poolUp(im.instanceColor,0,n,3);poolUp(G.aShape,0,n,4);poolUp(G.aShr,0,n,4);}} // only what is packed is uploaded
const WOOD_SI=WOOD_FORMS.map(F=>FAR_IMP.findIndex(e=>e.f===F)); // v11.298: each form's copies in FAR_IMP (woodImpGen)
for(const sp of FAR_IMP)sp.f.card=true; // v11.52: a card species keeps an instanced mesh per cell (chunks.js makeInstanced) — its cards take over per cell at FLORA_FAR; every other species is pooled
const impCache=new Map(); // by ckey (v11.111; a dense array over the world's cells to v11.110)
// a generator (v11.12), like bigsGen: a cell's impostors are hundreds of sample() calls and were one step of a region's build
function* impostorsGen(i,j,top){ // top (v11.290): the cell's highest ground on its region's grid, for the wood's cheap test
  const ck=ckey(i,j);let L=impCache.get(ck);if(L)return L;L=[];
  const x0=i*CELL-HALF,z0=j*CELL-HALF,d=new THREE.Object3D();
  const cw=Math.max(leeW(x0+CELL/2,z0+CELL/2),leeW(x0,z0),leeW(x0+CELL,z0),leeW(x0,z0+CELL),leeW(x0+CELL,z0+CELL)); // the retention field (v11.81; the canopy mask to v11.80)
  for(let si=0;si<FAR_IMP.length;si++){const sp=FAR_IMP[si];
    if(sp.wood){if(sp.f===WOOD_FORMS[0]&&top+WOOD_TOP>sp.f.minH)yield* woodImpGen(L,si,sp,i,j,x0,z0,d);continue;} // v11.298: the platewood's stream walks for every form
    const f=sp.f,rng=mulberry((((i*73856093)^(j*19349663)^((si+40)*83492791)^0x2545f491)>>>0));
    let maxN=f.per||0;
    const lee=f.leePer&&cw>0.03;if(lee)maxN=Math.max(maxN,f.leePer);
    const tries=Math.round(maxN*Q.flora/sp.stride),floor=f.y!=='surface';
    for(let n=0;n<tries;n++){
      if(n%50===49)yield;
      const x=x0+rng()*CELL,z=z0+rng()*CELL,u=rng();
      // the envelope can only lower the chance: reject on the cheap terms first, sample() only for the rest
      const field=f.field?clamp(0.1+4*Math.pow(fbm(x*f.field+31,z*f.field+17,2),2.5),0,1.6):1;
      const pocket=f.pocket?0.1+smooth(0.6,0.72,fbm(x*f.pocket+53,z*f.pocket+29,2)):1;
      const cterm=lee?leeW(x,z)*f.leePer/maxN:0,stand=f.stand?standK(f.stand,x,z):1; // stand (v11.234): the tidewood's, as placeFloraType reads it
      if(u>=Math.max(pocket,cterm)*field*stand)continue;
      const s=sample(x,z),h=s.h,sl=Math.hypot((sampleH(x+STEP,z)-h)/STEP,(sampleH(x,z+STEP)-h)/STEP);
      if(u>=Math.max((f.per||0)/maxN*(f.env?envW(f.env,h,sl,fixF(s.f,sl)):1)*pocket,cterm)*field*stand)continue;
      if(floor&&underChemo(x,h,z))continue; // nothing on the floor under a basin's chemocline (v11.96; the -450 to v11.95)
      if(!floor&&h>-4)continue;
      if(floor&&sl>(f.maxSlope!==undefined?f.maxSlope:0.9))continue; // placeFloraType's slope (v11.124: the tidewood's 0.5; no other card species sets one)
      if(f.minH!==undefined&&h<f.minH)continue; // and its wet sand (v11.124: the tidewood's alone)
      let y=h,sc=f.s?f.s[0]+rng()*(f.s[1]-f.s[0]):1,sy=sc,sxz=sc;
      if(sp.hs)sy*=sp.hs[Math.floor(rng()*sp.hs.length)]; // a real variant's height (v11.124)
      if(f.reach){if(h>-14)continue;sy=-h-1.4;sxz=1;} // to just under the deepest trough (v11.4): the real stipes are folded to the wave, a card is not, and one that reached mean level stood 0.6 m out of every trough
      else if(!floor){y=f.ys!==undefined?f.ys:-0.45;sy=1;sxz=sc*sp.r;}
      else sxz=sc*(sp.w||1);
      d.position.set(x,y,z);d.rotation.set(0,rng()*TAU,0);d.scale.set(sxz,sy,sxz);d.updateMatrix();
      let tc;if(sp.pig){tc=pigment(h,f.line);if(floor)tc=reefWeed(tc,x,z,h,f.line);const q=tintBy(h,s.f,true);if(q)tc=[lerp(tc[0],q[0],q[3]),lerp(tc[1],q[1],q[3]),lerp(tc[2],q[2],q[3])];} // as chunks.js placeFloraType and makeInstanced tint the real ones
      else tc=f.tints[Math.floor(rng()*f.tints.length)];
      const dm=sp.dim||1;L.push({si:si,m:d.matrix.clone(),col:[tc[0]*(0.85+rng()*0.25)*dm,tc[1]*(0.85+rng()*0.25)*dm,tc[2]*(0.85+rng()*0.25)*dm],v:0});
    }
  }
  impCache.set(ck,L);return L;
}
// The wood's copies (v11.290): placeFloraType's loop for a `wood` species with sample() for the cell's grid — the cell's own stream (three draws a try,
// chunks.js woodPick) and its rule: the cover (woodAt; its slope term is 1 wherever the tree's maxSlope lets one stand, so it is asked at 0 and the
// slope only of the trees it passes), the slope, the tree's own size, turn, variant and tint, scaled to the canopy's height. clearOf is the near's alone
// (the far has no cell's solids): a tree it took out (a boulder there, a trunk) stands here, its neighbours unmoved. y is sample()'s, the near's the cell's
// grid (a few centimetres apart).
const WOOD_TOP=15; // m: the most the ground between a region's grid points stands over them (FSTEP 18 m high, 36 low) — a cell lower than its minH by more draws no try
const IMP_F=new Float32Array(NF),IMP_W=new Float32Array(4);
function* woodImpGen(L,si,sp,i,j,x0,z0,d){const f=sp.f,rng=mulberry((((i*73856093)^(j*19349663)^hashStr(f.id))>>>0)),tries=Math.round((f.per||0)*Q.flora),ms=f.maxSlope!==undefined?f.maxSlope:0.9,WS=woodSitesIn(x0,z0,x0+CELL,z0+CELL,[]); // WS (v11.298): the colonnades' sites over the cell, as the near asks them
  for(let n=0;n<tries;n++){
    if(n%50===49)yield;
    const x=x0+rng()*CELL,z=z0+rng()*CELL,u=rng();
    const s=sample(x,z,IMP_F),h=s.h;if(h<f.minH)continue;
    if(u>=woodAt(x,z,h,0,IMP_F,IMP_W,0)/(1-AGE_D.bogK*_wd.bog))continue; // v11.294: a bound first — the cover on the flat less a bog's cut is the most it can be at any slope (the slope only lowers it: WOOD.slope, and AGE_D.slip through the development)
    const gi=clamp(Math.round((x-x0)/STEP),1,CH_RES-1),gj=clamp(Math.round((z-z0)/STEP),1,CH_RES-1),xc=(i*CH_RES+gi)*STEP-HALF,zc=(j*CH_RES+gj)*STEP-HALF,xm=(i*CH_RES+gi-1)*STEP-HALF,xp=(i*CH_RES+gi+1)*STEP-HALF,zm=(j*CH_RES+gj-1)*STEP-HALF,zp=(j*CH_RES+gj+1)*STEP-HALF,hxm=sampleH(xm,zc),hxp=sampleH(xp,zc),hzm=sampleH(xc,zm),hzp=sampleH(xc,zp),sl=Math.hypot((hxp-hxm)/(2*STEP),(hzp-hzm)/(2*STEP));if(sl>ms)continue; // v11.294: the near's slope (chunks.js ch.slope: the nearest grid point's central difference) — the development reads it (AGE_D.slip); to v11.293 a forward difference at the tree. v11.295: the grid point where sampleRow takes it ((i·CH_RES + k)·STEP − HALF)
    if(u>=woodAt(x,z,h,sl,IMP_F,IMP_W,0))continue; // then the near's own, at its slope: its cover, its canopy's height, its crown
    if(WS.length&&!woodClear(WS,x,z))continue; // v11.298: none within a colonnade's reach
    const W=woodPick(f,i,j,n,_wd.c,IMP_F[FI.rel]),sc=W.s*IMP_W[1]/Math.max(IMP_W[0],0.05)/WOOD.H; // the variant's height is the shader's (aVar)
    d.position.set(x,h,z);d.rotation.set(0,W.yaw,0,'XYZ');d.scale.set(sc,sc,sc);d.updateMatrix();
    const tc=W.c; // v11.299: no stain (chunks.js floraChem: the water's chemistry; to v11.298 the shallow rock's lime washed 64% of the wood 40% to cream)
    L.push({si:WOOD_SI[W.form],m:d.matrix.clone(),col:[tc[0]*W.j[0],tc[1]*W.j[1],tc[2]*W.j[2]],v:W.v});} // v11.298: to its form's copies (the pagoda's are the stream's own, si)
  for(const S of WS){if(S.x<x0||S.x>=x0+CELL||S.z<z0||S.z>=z0+CELL)continue; // v11.298: the colonnades whose sites are in the cell, as chunks.js woodPlace stands them
    d.position.set(S.x,S.h,S.z);d.rotation.set(0,S.yaw,0,'XYZ');d.scale.set(S.sc,S.sy,S.sc);d.updateMatrix();const tc=S.c;
    L.push({si:WOOD_SI[2],m:d.matrix.clone(),col:[tc[0]*S.j[0],tc[1]*S.j[1],tc[2]*S.j[2]],v:S.k});}
}
const ZERO16=new Float32Array(16);
// show or hide one cell's impostors in a region: hidden (all-zero matrix, draws nothing) while the cell is loaded
function farApplyCell(reg,i,j){
  const ch=chunkIJ(i,j),on=!ch||!ch.near,k=(j-reg.cj0)*FR+(i-reg.ci0); // on: not loaded, or loaded but past FLORA_FAR (v11.12: the cell's flora is hidden then and the cards stand in)
  if(on)reg.nearM&=~(1<<k);else reg.nearM|=1<<k; // v11.290: the cells whose cards are off (cullFar: a region whose wood is all off draws none)
  for(const imp of reg.imps){const rg=imp.ranges[k];if(!rg||imp.wood)continue;const arr=imp.im.instanceMatrix.array; // the wood's (v11.290) packs its cells itself (woodPack, by nearM)
    for(let n=rg[0];n<rg[0]+rg[1];n++)arr.set(on?imp.mats.subarray(n*16,n*16+16):ZERO16,n*16);
    imp.im.instanceMatrix.needsUpdate=true;}
}

// a loaded cell went past FLORA_FAR or came back (chunks.js cullChunks): its impostors on or off, if its region is built
function farCellDrawn(i,j){const reg=regions.get(ckey(Math.floor(i/FR),Math.floor(j/FR)));if(reg)farApplyCell(reg,i,j);}
// ---------- the regions ----------
// A region is 4x4 cells: one terrain mesh on an 18-unit grid (36 on low; every 4th (8th) vertex of the fine grid, the same samples, so the
// two meet exactly at cell borders), and one instanced mesh per structure geometry holding every structure in the region.
// Vertices whose every touching cell is loaded are pushed 80 under (the fine mesh covers them); the vertices on the edge of
// the loaded block stay, so the far mesh runs up to the fine mesh's edge and dives under it.
const FR=4,FQ=Q.farQ,FS=CH_RES/FQ,FSTEP=STEP*FS,FG=FR*FQ+1; // FQ quads per cell, FS fine steps per far step
const regions=new Map(),farList=[];let farGen=null,farBuilt=0,visibleRegions=0; // the built regions by ckey(ri, rj), region (ri, rj) the cells from 4ri, 4rj (v11.111: by number from cell 0, any size of world; to v11.110 a dense array from GRID0), and as a list, farList, for the loops each frame
const RX0=WORLD.i0/FR,RX1=WORLD.i1/FR-1,RZ0=WORLD.j0/FR,RZ1=WORLD.j1/FR-1; // the world's regions, its bounds the clamp's (gridIn; v11.112 per axis, the world a rectangle)
function* genRegion(ri,rj){
  const ci0=ri*FR,cj0=rj*FR,x0=ci0*CELL-HALF,z0=cj0*CELL-HALF,[ox,oz]=originOf(x0,z0); // v11.110: the region's group at its corner, everything in it local
  yield* ccWarm(x0-FS*STEP,z0-FS*STEP,x0+(FR+0.2)*CELL,z0+(FR+0.2)*CELL); // v11.501: the column coast's plan, if any of it is here
  // the water map block first: the fog reads it every frame
  const tn=FR*6,ti=ri*tn-WM_I0,tj=rj*tn-WM_J0,a0=Math.max(0,ti),a1=Math.min(WM_N,ti+tn),b0=Math.max(0,tj),b1=Math.min(WM_N,tj+tn); // the region's block on the window (v11.104), clipped to it
  const wmE=ti>=0&&tj>=0&&ti+tn<=WM_N&&tj+tn<=WM_N?wmEpoch:-1;if(a0<a1&&b0<b1){for(let j=b0;j<b1;j+=6){wmFill(a0,a1,j,Math.min(b1,j+6),1);yield;}wmBlur(a0-1,a1+1,b0-1,b1+1);yield;}
  // heights on the region's grid plus a one-vertex ring outside it (for slopes at the edge)
  const N=FG+2,hg=new Float32Array(N*N),fg=new Float32Array(N*N*NF);let minH=1e9,maxH=-1e9;
  for(let jj=0;jj<N;jj++){CC_OFF=2; /* v11.501: the column coast's ground as points so far apart can have it (region.js ccAt) */
    for(let ii=0;ii<N;ii++){const gx=ci0*CH_RES+(ii-1)*FS,gz=cj0*CH_RES+(jj-1)*FS,k=jj*N+ii,s=sample(gx*STEP-HALF,gz*STEP-HALF,fg.subarray(k*NF,(k+1)*NF));hg[k]=s.h;
      if(ii>0&&ii<N-1&&jj>0&&jj<N-1){if(s.h<minH)minH=s.h;if(s.h>maxH)maxH=s.h;}}CC_OFF=0;
    yield;
  }
  const pos=new Float32Array(FG*FG*3),col=new Float32Array(FG*FG*3),idx=[],wd=maxH>0.5?new Float32Array(FG*FG*4):null;const lz=wd&&SHRUB.length?new Float32Array(FG*FG*LZN):null; // lz (v11.347): the land's state a grid point (terrainColor's TC_L), for the far ground plants (shrubsGen) // wd (v11.180): the wood's shell, on a region with land
  for(let jj=0;jj<FG;jj++){
    for(let ii=0;ii<FG;ii++){const n=jj*FG+ii,k=(jj+1)*N+(ii+1),gx=ci0*CH_RES+ii*FS,gz=cj0*CH_RES+jj*FS,x=gx*STEP-HALF,z=gz*STEP-HALF,h=hg[k];
      pos[n*3]=x-ox;pos[n*3+1]=h;pos[n*3+2]=z-oz;
      const sl=Math.hypot((hg[k+1]-hg[k-1])/(2*FSTEP),(hg[k+N]-hg[k-N])/(2*FSTEP));terrainColor(x,z,h,fixF(fg.subarray(k*NF,(k+1)*NF),sl),sl,col,n,wd);if(lz)lz.set(TC_L,n*LZN);}
    if(jj%8===7)yield;
  }
  for(let jj=0;jj<FG-1;jj++)for(let ii=0;ii<FG-1;ii++){const a=jj*FG+ii,b=a+1,c=a+FG,d=c+1;idx.push(a,c,b,b,c,d);}
  let P=pos,Cl=col,ext=0;
  if(ri===RX0||rj===RZ0||ri===RX1||rj===RZ1){P=Array.from(pos);Cl=Array.from(col);ext=apronGen(ri,rj,x0,z0,P,Cl,idx,ox,oz);P=new Float32Array(P);Cl=new Float32Array(Cl);yield;} // the world's edge: the terrain carried on past the far plane (v11.27)
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('color',new THREE.BufferAttribute(Cl,3));geo.setIndex(idx);
  if(wd){let W=wd;if(P.length/3>FG*FG){W=new Float32Array(P.length/3*4);W.set(wd);for(let v=FG*FG;v<P.length/3;v++)W[v*4+2]=1;}geo.setAttribute('aWood',new THREE.BufferAttribute(W,4));} // the apron's vertices (past the world's edge, the open floor) carry none
  geo.computeVertexNormals();{const nr=/** @type {Float32Array} */(geo.attributes.normal.array); // v11.400: the region's own points by the ground's slope there, the ring outside read, so two regions agree along their edge and with the cells' twin (chunks.js farTwin); three's normal knows no neighbour, and a smooth ground showed it as a line
    for(let jj=0;jj<FG;jj++)for(let ii=0;ii<FG;ii++){const n=(jj*FG+ii)*3,k=(jj+1)*N+ii+1,nx=(hg[k-1]-hg[k+1])/(2*FSTEP),nz=(hg[k-N]-hg[k+N])/(2*FSTEP),l=1/Math.sqrt(nx*nx+1+nz*nz);nr[n]=nx*l;nr[n+1]=l;nr[n+2]=nz*l;}}
  const mesh=new THREE.Mesh(geo,TERRAIN_MAT);mesh.frustumCulled=false;
  const reg={ri:ri,rj:rj,wm:wmE,ci0:ci0,cj0:cj0,cx:x0+FR*CELL/2,cz:z0+FR*CELL/2,hg:hg,N:N,geo:geo,group:new THREE.Group(),sphere:null,imps:[],ext:ext,lods:[],lodAll:-1,lodP:[0,0,0],nearM:0,hz:null,cr:null,y0:minH,y1:Math.max(maxH,minH)+WOOD_TOP}; /* hz, cr (v11.343): the crowns' group in the horizon pass and their lists (crownPack); y0, y1 the span their roots can stand in (WOOD_TOP: the ground between the grid's points) */ /* lods, lodAll, lodP: the kits' light copies (farLod; lodAll −1 never packed, 1 all the copy, 0 split) */reg.group.position.set(ox,0,oz);
  reg.group.add(mesh);
  const top=Math.max(maxH,0)+120; // structures stand up to ~100 over the ground
  reg.sphere=new THREE.Sphere(new THREE.Vector3(reg.cx,(minH+top)/2,reg.cz),Math.hypot(FR*CELL*0.71+80+ext,(top-minH)/2+(ext?600:0))); // an edge region's sphere takes its apron in (the void floor is ~550 under the apron)
  yield;
  // the structures, gathered by geometry
  const byGeo=new Map();
  for(let dj=0;dj<FR;dj++)for(let di=0;di<FR;di++){for(const s of (yield* bigsGen(ci0+di,cj0+dj))){let L=byGeo.get(s.f.geo);if(!L){L=[];byGeo.set(s.f.geo,L);}L.push(s);}yield;}
  const c=new THREE.Color();
  const rocks=(L,g,mt)=>{const gl=ROCK_LITE.get(g),im=new THREE.InstancedMesh(g,mt,L.length);im.frustumCulled=false;cutFit(im.material,g); // cutFit (v11.211, scene.js)
    for(let i=0;i<L.length;i++){im.setMatrixAt(i,L[i].m);c.setRGB(L[i].col[0],L[i].col[1],L[i].ru?-L[i].col[2]:L[i].col[2]);im.setColorAt(i,c);}instLocal(im,L,ox,oz,q=>q.m); // ru: scene.js RUST_V
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;reg.group.add(im);
    if(gl&&im.instanceColor){const il=new THREE.InstancedMesh(gl,mt,L.length),n=L.length,P=new Float32Array(n*3);il.frustumCulled=false;cutFit(mt,gl); // its light copy (v11.285): farLod packs the two from mats and cols
      for(let i=0;i<n;i++){il.setColorAt(i,c);const e=L[i].m.elements;P[i*3]=e[12];P[i*3+1]=e[13];P[i*3+2]=e[14];}
      const ma=/** @type {Float32Array} */(im.instanceMatrix.array),ca=/** @type {Float32Array} */(im.instanceColor.array);/** @type {Float32Array} */(il.instanceMatrix.array).set(ma);/** @type {Float32Array} */(il.instanceColor.array).set(ca); /* both whole until the first pack (hidden: farLod packs a region as it comes into sight) */
      reg.lods.push({im:im,il:il,n:n,P:P,mats:ma.slice(),cols:ca.slice()});im.visible=false;il.visible=false;reg.group.add(il);}};
  byGeo.forEach((L,g)=>rocks(L,g,L[0].f.farMat||MATROCKB));
  yield;
  // the boulders (v11.157): one instanced mesh for the region's blocks (they share one geometry), drawn near and far — the cells draw none
  {const L=[];for(let dj=0;dj<FR;dj++)for(let di=0;di<FR;di++){for(const s of (yield* rocksGen(ci0+di,cj0+dj)))L.push(s);yield;}
    if(L.length)rocks(L,BOULDER_G,MATROCKF);} // with a light copy too since v11.400
  yield;
  {const im=yield* nlFar(x0,z0,FR*CELL,ox,oz,reg.sphere);if(im)reg.group.add(im);} // v11.492: new lava's stacks, arches and slabs, near and far (lava.js)
  {const L=yield* ccFar(x0,z0,FR*CELL,ox,oz,reg.sphere);if(L)for(const m of L)reg.group.add(m);} // v11.501: the column coast, its rock and its turf (columns.js)
  // the impostors, one instanced mesh per kind, instances grouped by cell so a cell's run can be zeroed when it loads
  const cellL=[];for(let dj=0;dj<FR;dj++)for(let di=0;di<FR;di++){let top=-1e9;for(let b=dj*FQ;b<=(dj+1)*FQ;b++)for(let a=di*FQ;a<=(di+1)*FQ;a++)top=Math.max(top,hg[(b+1)*N+a+1]); // the cell's highest ground on the region's grid (v11.290: the wood's cheap test)
    cellL.push(yield* impostorsGen(ci0+di,cj0+dj,top));yield;}
  FAR_IMP.forEach((sp,si)=>{
    const ranges=new Array(FR*FR).fill(null);let total=0;
    for(let k=0;k<FR*FR;k++){let cnt=0;for(const e of cellL[k])if(e.si===si)cnt++;if(cnt){ranges[k]=[total,cnt];total+=cnt;}}
    if(!total)return;
    const g=sp.wood?sp.geo.clone():sp.geo,V=sp.wood?new Float32Array(total):null;if(V)g.setAttribute('aVar',new THREE.InstancedBufferAttribute(V,1)); // the wood's: its variant read by MATWDF (WOOD_LOD.hs), as on its pool
    const im=new THREE.InstancedMesh(g,sp.wood?sp.lod:MATFAR,total);im.frustumCulled=false;if(V)im.userData.ownGeo=true;const mats=new Float32Array(total*16);let n=0;
    for(let k=0;k<FR*FR;k++)for(const e of cellL[k]){if(e.si!==si)continue;if(V)V[n]=e.v;im.setMatrixAt(n,e.m);mats.set(e.m.elements,n*16);mats[n*16+12]=e.m.elements[12]-ox;mats[n*16+14]=e.m.elements[14]-oz;im.instanceMatrix.array.set(mats.subarray(n*16,n*16+16),n*16);c.setRGB(e.col[0],e.col[1],e.col[2]);im.setColorAt(n,c);n++;}
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;reg.group.add(im);const cols=V?new Float32Array(im.instanceColor.array):null,vars=V?V.slice():null;if(V)im.count=0; // the wood's: drawn as woodPack packs it
    if(sp.f.y==='surface')im.tide=true;else if(sp.f.reach)im.reach=true; // the raft and colony discs ride the tide (cullFar lifts them each frame); the kelp and bladder cards stand on the floor and reach mean level — at a low tide they follow the water down (v11.2), as the real stipes are folded to it
    let cm=0;for(let k=0;k<FR*FR;k++)if(ranges[k])cm|=1<<k;
    reg.imps.push({im:im,mats:mats,ranges:ranges,wood:!!sp.wood,cells:cm,cols:cols,vars:vars,mask:-1}); // cells, cols, vars, mask (v11.290, the wood's): the cells holding any of it, every instance's colour and variant as built, the cells packed (woodPack)
  });
  // the crowns (v11.343, scene.js WOOD_CROWN): every wood tree of the region, by the cell, its shape its form's by its variant (aShape) and its colour
  // under its form's shade (WOOD_FAR lk); one mesh in the world's group and one in the horizon pass's on the same buffers, packed by crownPack
  {const R=new Array(FR*FR).fill(null),M=[],Cl=[],S=[];let n=0,cm=0;
    for(let k=0;k<FR*FR;k++){const n0=n;for(const e of cellL[k]){const sp=FAR_IMP[e.si];if(!sp.wood)continue;const W=WOOD_FAR[sp.form],LK=W.lk||[1,1,1],L=WOOD_LODS[sp.form],sh=CROWN_SHAPE[sp.form],hs=L.hs[e.v],hw=L.hw[e.v],q=e.m.elements;
        for(let t=0;t<16;t++)M.push(q[t]);M[n*16+12]=q[12]-ox;M[n*16+14]=q[14]-oz;Cl.push(e.col[0]*LK[0],e.col[1]*LK[1],e.col[2]*LK[2]);S.push(sh[0]*hs,sh[1]*hs,sh[2]*hs,sh[3]*hw);n++;}
      if(n>n0){R[k]=[n0,n-n0];cm|=1<<k;}}
    if(n){const g=new THREE.BufferGeometry();for(const a of ['position','normal','color'])g.setAttribute(a,CROWN_GEO.attributes[a]);g.setAttribute('aShape',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));
      const ci=new THREE.InstancedMesh(g,MATWDK,n),hi=new THREE.InstancedMesh(g,HZ_CROWN_MAT,n);ci.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);hi.instanceMatrix=ci.instanceMatrix;hi.instanceColor=ci.instanceColor;
      for(const o of [ci,hi]){o.frustumCulled=false;o.count=0;o.visible=false;}reg.group.add(ci);reg.hz=new THREE.Group();reg.hz.position.set(ox,0,oz);reg.hz.visible=false;reg.hz.add(hi);hzScene.add(reg.hz);
      reg.cr={im:ci,hz:hi,g:g,mats:new Float32Array(M),cols:new Float32Array(Cl),shp:new Float32Array(S),ranges:R,cells:cm,mask:-1};}}
  // the far ground plants (v11.347, SHRUB): every cell's copies, one array, each cell's run sorted by hash (shrubPack takes a prefix)
  if(lz){const R=new Array(FR*FR).fill(null),A=[];let n=0;for(let dj=0;dj<FR;dj++)for(let di=0;di<FR;di++){const a=yield* shrubsGen(ci0+di,cj0+dj,x0,z0,hg,fg,lz,N),m=a.length/SHRUB_REC;if(m){R[dj*FR+di]=[n,m];A.push(a);n+=m;}yield;}
    if(n){const a=new Float32Array(n*SHRUB_REC);let o=0;for(const b of A){a.set(b,o);o+=b.length;}reg.sh={a:a,ranges:R,n:n};shrubVer++;}}
  scene.add(reg.group);regions.set(ckey(ri,rj),reg);farList.push(reg);farBuilt++;
  farPushRegion(reg);
}
// ---------- the apron (v11.27) ----------
// A region on the world's edge carries its terrain on past the far plane: APRON.length more columns (rows, and a block on a corner)
// of vertices beyond the edge at these offsets, sampled from the same sample() (the void's floor at ~-810 runs out flat), in the same
// mesh as the region, so the edge of the world has no edge. Before this the far mesh stopped at ±HALF and the black dome stood beyond
// it — a straight silhouette 25 m past the player's clamp, and the dome a shade darker than any terrain beside it (scene.js FOG_CUT).
// The last offset must exceed FAR from the clamp (25 inside the world's edge): at 2000 it does on both tiers. ~600 vertices on an edge region, ~1000 on a corner.
const APRON=[60,150,330,700,1300,2000];
function apronGen(ri,rj,x0,z0,pos,col,idx,ox,oz){ // appends to pos/col (plain arrays) and idx; returns the apron's reach beyond the edge
  const sides=[ri===RX0,ri===RX1,rj===RZ0,rj===RZ1]; // -x,+x,-z,+z: the world's edge
  const fT=new Float32Array(NF),cT=new Float32Array(3);let n=pos.length/3;
  const addV=(x,z)=>{const s=sample(x,z,fT);terrainColor(x,z,s.h,fixF(fT,0),0,cT,0);pos.push(x-ox,s.h,z-oz);col.push(cT[0],cT[1],cT[2]);return n++;};
  const L=FR*CELL,K=APRON.length,quad=(a,b,c,d)=>idx.push(a,c,b,b,c,d); // a→b along +x, a→c along +z: the interior's winding
  const strip={}; // strip['x+'][k][jj]: the vertex at level k beyond the +x edge on row jj (and so on)
  for(const sx of [-1,1]){if(!sides[sx<0?0:1])continue;const xe=sx<0?x0:x0+L,S=strip[sx<0?'x-':'x+']=[];
    for(let k=0;k<K;k++){S.push([]);for(let jj=0;jj<FG;jj++)S[k].push(addV(xe+sx*APRON[k],z0+jj*FSTEP));}
    const V=(k,jj)=>k<0?jj*FG+(sx<0?0:FG-1):S[k][jj];
    for(let k=0;k<K;k++)for(let jj=0;jj<FG-1;jj++){if(sx>0)quad(V(k-1,jj),V(k,jj),V(k-1,jj+1),V(k,jj+1));else quad(V(k,jj),V(k-1,jj),V(k,jj+1),V(k-1,jj+1));}}
  for(const sz of [-1,1]){if(!sides[sz<0?2:3])continue;const ze=sz<0?z0:z0+L,S=strip[sz<0?'z-':'z+']=[];
    for(let k=0;k<K;k++){S.push([]);for(let ii=0;ii<FG;ii++)S[k].push(addV(x0+ii*FSTEP,ze+sz*APRON[k]));}
    const V=(k,ii)=>k<0?(sz<0?0:FG-1)*FG+ii:S[k][ii];
    for(let k=0;k<K;k++)for(let ii=0;ii<FG-1;ii++){if(sz>0)quad(V(k-1,ii),V(k-1,ii+1),V(k,ii),V(k,ii+1));else quad(V(k,ii),V(k,ii+1),V(k-1,ii),V(k-1,ii+1));}}
  for(const sx of [-1,1])for(const sz of [-1,1]){const SX=strip[sx<0?'x-':'x+'],SZ=strip[sz<0?'z-':'z+'];if(!SX||!SZ)continue; // a corner: the block between two strips
    const xe=sx<0?x0:x0+L,ze=sz<0?z0:z0+L,ie=sx<0?0:FG-1,je=sz<0?0:FG-1,C=[];
    for(let a=0;a<K;a++){C.push([]);for(let b=0;b<K;b++)C[a].push(addV(xe+sx*APRON[a],ze+sz*APRON[b]));}
    const V=(a,b)=>a<0?(b<0?je*FG+ie:SZ[b][ie]):(b<0?SX[a][je]:C[a][b]);
    for(let a=0;a<K;a++)for(let b=0;b<K;b++){const A=V(a-1,b-1),B=V(a,b-1),Cc=V(a-1,b),D=V(a,b); // A→B steps along sx, A→Cc along sz
      if(sx>0&&sz>0)quad(A,B,Cc,D);else if(sx<0&&sz>0)quad(B,A,D,Cc);else if(sx>0)quad(Cc,D,A,B);else quad(D,Cc,B,A);}}
  return APRON[K-1];
}
// Vertex (ii,jj) of a region goes 80 under if every cell it touches is loaded. On the edge of the loaded block (some
// touching cells loaded) it is held at or below the fine mesh's heights around it, so where the coarse edge would stand
// above the fine one the far mesh dips under the fine edge (hidden from inside) instead of showing a sliver over it.
function farPushVertex(reg,ii,jj){
  const gx=reg.ci0*CH_RES+ii*FS,gz=reg.cj0*CH_RES+jj*FS,x=gx*STEP-HALF,z=gz*STEP-HALF;
  const i0=cellOf(x-0.01),i1=cellOf(x+0.01),j0=cellOf(z-0.01),j1=cellOf(z+0.01);
  let all=true,h=reg.hg[(jj+1)*reg.N+(ii+1)],lo=h;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(!gridIn(i,j))continue;const ch=chunkIJ(i,j);if(!ch){all=false;continue;}
    const li=gx-i*CH_RES,lj=gz-j*CH_RES; // this vertex on the cell's fine grid; the min over the coarse quad's reach around it
    for(let b=Math.max(0,lj-FS)*FM;b<=Math.min(CH_RES,lj+FS)*FM;b+=2)for(let a=Math.max(0,li-FS)*FM;a<=Math.min(CH_RES,li+FS)*FM;a+=2){const v=ch.hf[b*FG1+a];if(v<lo)lo=v;}} // v11.400: the fine ground's own points, 2.2 m apart
  reg.geo.attributes.position.array[(jj*FG+ii)*3+1]=all?h-80:Math.max(lo,h-30); // 30 covers the coarse grid's worst overshoot; more would dig a trench at the pit's rim
}
function farPushRegion(reg){for(let jj=0;jj<FG;jj++)for(let ii=0;ii<FG;ii++)farPushVertex(reg,ii,jj);reg.geo.attributes.position.needsUpdate=true;
  for(let dj=0;dj<FR;dj++)for(let di=0;di<FR;di++)farApplyCell(reg,reg.ci0+di,reg.cj0+dj);}
// a cell loaded or unloaded: refresh the vertices of its block in every region that holds them (its edges are shared)
function farCellChanged(i,j){ // the regions that can hold the cell's block: its own and the ones its edges touch (v11.106: not a walk over every region)
  const R=FR*CH_RES,a=Math.floor(i/FR),b=Math.floor(j/FR);
  for(let rj=b-1;rj<=b+1;rj++)for(let ri=a-1;ri<=a+1;ri++){const reg=regions.get(ckey(ri,rj));if(!reg)continue;
    const g0=reg.ci0*CH_RES,h0=reg.cj0*CH_RES,lo=Math.max(i*CH_RES,g0),hi=Math.min((i+1)*CH_RES,g0+R),lz=Math.max(j*CH_RES,h0),hz=Math.min((j+1)*CH_RES,h0+R);
    if(lo>hi||lz>hz)continue;
    for(let gz=lz;gz<=hz;gz+=FS)for(let gx=lo;gx<=hi;gx+=FS)farPushVertex(reg,(gx-g0)/FS,(gz-h0)/FS);
    reg.geo.attributes.position.needsUpdate=true;
    if(i>=reg.ci0&&i<reg.ci0+FR&&j>=reg.cj0&&j<reg.cj0+FR)farApplyCell(reg,i,j);}
}
// (v11.58) The regions stream like the cells: built nearest first within FAR_R of the player (the far plane plus a region's reach — nothing
// beyond it can be drawn), dropped beyond FAR_DROP, one a frame (the band between is hysteresis, so a region on its edge does not thrash).
// To v11.57 the far layer was the whole world built once and kept: 16 regions. The basin's world is 900, a hundred megabytes of terrain
// nobody sees. A dropped region's water map block stays filled (the fog reads the whole map); its heights and structures are rebuilt on
// return from the same samples and caches, so nothing moves.
const FAR_R=FAR+FR*CELL*0.71+500,FAR_DROP=FAR_R+900;
function manageFar(budgetMs){
  const t0=performance.now(),px=player.pos.x,pz=player.pos.z;
  if(!pick.on||!pick.hz)wmRecentre(px,pz);/* v11.390: once the islet's maps stand the window is its, whatever is built elsewhere */const first=()=>wmGen&&!(wmMid&&wmFar&&WW.on>=1);while(first()&&performance.now()-t0<budgetMs)if(wmGen.next().done)wmGen=null; // the maps' window first (v11.104); after a trip past the whole of it, its middle, and the rest after the regions (v11.380)
  if(first())return;
  if(!farGen){let best=null,bd=FAR_R*FAR_R;
    const L=FR*CELL,a0=Math.max(RX0,Math.floor((px-FAR_R+HALF)/L)),a1=Math.min(RX1,Math.floor((px+FAR_R+HALF)/L)),b0=Math.max(RZ0,Math.floor((pz-FAR_R+HALF)/L)),b1=Math.min(RZ1,Math.floor((pz+FAR_R+HALF)/L));
    for(let rj=b0;rj<=b1;rj++)for(let ri=a0;ri<=a1;ri++){if(regions.has(ckey(ri,rj)))continue;const dx=(ri+0.5)*L-HALF-px,dz=(rj+0.5)*L-HALF-pz,d=dx*dx+dz*dz;if(d<bd){bd=d;best=[ri,rj];}}
    if(best)farGen=genRegion(best[0],best[1]);}
  while(farGen&&performance.now()-t0<budgetMs){if(farGen.next().done){farGen=null;break;}}
  while(wmGen&&!farGen&&performance.now()-t0<budgetMs)if(wmGen.next().done)wmGen=null;
  if(!pick.on)for(const reg of farList){if(Math.hypot(reg.cx-px,reg.cz-pz)>FAR_DROP+reg.ext){dropRegion(reg);break;}}
}
function mapsPending(){return !!wmGen&&!wmMid;} // the window's maps not yet filled round the player (v11.388, save.js HOLD: the water's colour is read from them)
function farPending(){const px=player.pos.x,pz=player.pos.z,L=FR*CELL,a0=Math.max(RX0,Math.floor((px-FAR_R+HALF)/L)),a1=Math.min(RX1,Math.floor((px+FAR_R+HALF)/L)),b0=Math.max(RZ0,Math.floor((pz-FAR_R+HALF)/L)),b1=Math.min(RZ1,Math.floor((pz+FAR_R+HALF)/L));let n=(farGen?1:0)+(wmGen?1:0); // the far regions manageFar still owes within FAR_R, and its maps' window (v11.189: the boot waits for none)
  for(let rj=b0;rj<=b1;rj++)for(let ri=a0;ri<=a1;ri++){if(regions.has(ckey(ri,rj)))continue;const dx=(ri+0.5)*L-HALF-px,dz=(rj+0.5)*L-HALF-pz;if(dx*dx+dz*dz<FAR_R*FAR_R)n++;}return n;}
function dropRegion(reg){scene.remove(reg.group);if(reg.cr){hzScene.remove(reg.hz);reg.cr.hz.dispose();reg.cr.g.dispose();} /* v11.343: the crowns' horizon mesh and their geometry (its shared attributes, CROWN_GEO's, stay: three frees a buffer by its attribute only when told) */reg.geo.dispose();for(let dj=0;dj<FR;dj++)for(let di=0;di<FR;di++){const k=ckey(reg.ci0+di,reg.cj0+dj);rockCache.delete(k);impCache.delete(k);} // the boulders' lists go with it (v11.157), and the cards' (v11.290: a wooded cell's are ~200 trees, and kept they grew with every island flown over); a loaded cell keeps its own in its hash
  for(const o of reg.group.children){if(o.isInstancedMesh)o.dispose();if(o.userData.ownGeo)o.geometry.dispose();}regions.delete(ckey(reg.ri,reg.rj));farList.splice(farList.indexOf(reg),1);farBuilt--;if(reg.sh)shrubVer++;} // the structure and card geometries are shared (FLORA's, FAR_IMP's): only the instance buffers go, and the wood's own clone (its aVar, v11.290)
// ---------- the kits' light copies (v11.285) ----------
// A heap is 3,600 triangles and a sheet 1,680 at any distance to v11.284, and a slide's fan holds thousands of them in sight (v11.284 thinned them
// for it). Now a region draws each kit with a light copy (flora.js ROCK_LITE: the same lumps, a pentagon a face, 0.6 of the triangles)
// past BIG_LOD of the camera and the whole one within it: two instanced meshes, each instance in one, packed from the region's own list (mats,
// cols) when the region comes into sight, when the camera has moved BIG_LOD_STEP since the last pack, or when the region's square passes wholly
// beyond BIG_LOD + BIG_LOD_STEP (then the copy alone, packed once). Only what is packed is uploaded (chunks.js `poolUp`).
const BIG_LOD=150,BIG_LOD_STEP=20; // m
function farLod(reg){
  const c=camera.position,h=FR*CELL/2,dx=Math.max(Math.abs(c.x-reg.cx)-h,0),dz=Math.max(Math.abs(c.z-reg.cz)-h,0),R=BIG_LOD+BIG_LOD_STEP,all=dx*dx+dz*dz>R*R?1:0,p=reg.lodP;
  if(all){if(reg.lodAll===1)return;}else if(reg.lodAll===0){const mx=c.x-p[0],my=c.y-p[1],mz=c.z-p[2];if(mx*mx+my*my+mz*mz<BIG_LOD_STEP*BIG_LOD_STEP)return;}
  reg.lodAll=all;p[0]=c.x;p[1]=c.y;p[2]=c.z;const D2=all?-1:BIG_LOD*BIG_LOD;
  for(const L of reg.lods){const A=L.im.instanceMatrix,B=L.il.instanceMatrix,Ac=L.im.instanceColor,Bc=L.il.instanceColor,P=L.P;let a=0,b=0;
    for(let i=0;i<L.n;i++){const x=P[i*3]-c.x,y=P[i*3+1]-c.y,z=P[i*3+2]-c.z;
      if(x*x+y*y+z*z<D2){A.array.set(L.mats.subarray(i*16,i*16+16),a*16);Ac.array.set(L.cols.subarray(i*3,i*3+3),a*3);a++;}
      else{B.array.set(L.mats.subarray(i*16,i*16+16),b*16);Bc.array.set(L.cols.subarray(i*3,i*3+3),b*3);b++;}}
    L.im.count=a;L.im.visible=a>0;L.il.count=b;L.il.visible=b>0;
    if(a){poolUp(A,0,a,16);poolUp(Ac,0,a,3);} /* chunks.js poolUp: r128's updateRange or a later three's updateRanges (three.js-ready; v11.285 wrote r128's alone, and r187 threw) */
    if(b){poolUp(B,0,b,16);poolUp(Bc,0,b,3);}}
}
// after cullChunks, which sets the frustum
// The wood's copies by the cell (v11.290): a region is 860 m across and its trees reach past where they sink into the shell (WOOD_LOD.far), so a region in
// sight drew every tree it holds — 35,000 more instances in the wood than are short of that line. Each region's wood draws only its cells that are
// neither the pool's (nearM) nor wholly past the line (WOOD_HYS of hysteresis), packed to the front of its buffers from its lists as built; packed again
// only when that set changes (a cell crosses the line every few tens of metres of travel), the written range alone uploaded.
const WOOD_HYS=25;
function woodPack(reg,I){const c=camera.position,R=WOOD_LOD.far;let m=0;
  for(let k=0;k<FR*FR;k++){if(!((I.cells>>k)&1)||((reg.nearM>>k)&1))continue;const x0=(reg.ci0+k%FR)*CELL-HALF,z0=(reg.cj0+(k/FR|0))*CELL-HALF,dx=Math.max(x0-c.x,c.x-x0-CELL,0),dz=Math.max(z0-c.z,c.z-z0-CELL,0),r=I.mask>=0&&((I.mask>>k)&1)?R+WOOD_HYS:R;if(dx*dx+dz*dz<r*r)m|=1<<k;}
  I.im.visible=m!==0;if(m===I.mask)return;I.mask=m;
  const im=I.im,M=im.instanceMatrix,C=im.instanceColor,V=im.geometry.attributes.aVar;let n=0;
  for(let k=0;k<FR*FR;k++){if(!((m>>k)&1))continue;const s0=I.ranges[k][0],cn=I.ranges[k][1];M.array.set(I.mats.subarray(s0*16,(s0+cn)*16),n*16);C.array.set(I.cols.subarray(s0*3,(s0+cn)*3),n*3);V.array.set(I.vars.subarray(s0,s0+cn),n);n+=cn;}
  im.count=n;if(n){poolUp(M,0,n,16);poolUp(C,0,n,3);poolUp(V,0,n,1);}}
// The crowns (v11.343, scene.js WOOD_CROWN): a region's cells whose trees can stand from the swap's start (sw[0]) to their end (WOOD_FIELD.end[1]; v11.343 the shell's top) in 3D
// — the cell's square and the region's ground span, as the shaders cut by — packed as woodPack packs, WOOD_HYS of hysteresis at both ends; each pass's
// mesh drawn only if some packed cell's trees can stand in its share of the distance (the main pass's short of hz[1], the horizon pass's past hz[0];
// v11.350: by the cells' nearest and furthest 3D distance, n3 and f3 squared, as the shaders now cut — to v11.349 by view depth).
// v11.346: the near cells too (to v11.345 skipped, as woodPack skips them for the pool's own): the pool's far copy ends at the same swap, so from
// high over a wood (the person at 1 km, 17 Dec 2026) the loaded cells' trees past it were drawn by neither, a bare patch that slid as the camera rose and fell
function crownPack(reg){const K=reg.cr,c=camera.position,C0=WOOD_CROWN.sw[0],C1=WOOD_FIELD.end[1],dyn=Math.max(c.y-reg.y1,reg.y0-c.y,0),dyf=Math.max(Math.abs(c.y-reg.y0),Math.abs(c.y-reg.y1));let m=0,vm=1e9,vx=-1e9;
  for(let k=0;k<FR*FR;k++){if(!((K.cells>>k)&1))continue;const x0=(reg.ci0+k%FR)*CELL-HALF,z0=(reg.cj0+(k/FR|0))*CELL-HALF,dx=Math.max(x0-c.x,c.x-x0-CELL,0),dz=Math.max(z0-c.z,c.z-z0-CELL,0),
      fx=Math.max(Math.abs(c.x-x0),Math.abs(c.x-x0-CELL)),fz=Math.max(Math.abs(c.z-z0),Math.abs(c.z-z0-CELL)),h=K.mask>=0&&((K.mask>>k)&1)?WOOD_HYS:0,n3=dx*dx+dz*dz+dyn*dyn,f3=fx*fx+fz*fz+dyf*dyf;
    if(n3<(C1+h)*(C1+h)&&f3>(C0-h)*(C0-h)){m|=1<<k;if(n3<vm)vm=n3;if(f3>vx)vx=f3;}}
  K.im.visible=m!==0&&(HZ_FADE.u.w<0.5||vm<WOOD_CROWN.hz[1]*WOOD_CROWN.hz[1]);K.hz.visible=m!==0&&vx>WOOD_CROWN.hz[0]*WOOD_CROWN.hz[0];if(m===K.mask)return;K.mask=m;
  const M=K.im.instanceMatrix,C=K.im.instanceColor,S=K.g.attributes.aShape;let n=0;
  for(let k=0;k<FR*FR;k++){if(!((m>>k)&1))continue;const s0=K.ranges[k][0],cn=K.ranges[k][1];M.array.set(K.mats.subarray(s0*16,(s0+cn)*16),n*16);C.array.set(K.cols.subarray(s0*3,(s0+cn)*3),n*3);S.array.set(K.shp.subarray(s0*4,(s0+cn)*4),n*4);n+=cn;}
  K.im.count=K.hz.count=n;if(n){poolUp(M,0,n,16);poolUp(C,0,n,3);poolUp(S,0,n,4);}}
// the horizon pass's sight of a region (v11.343, the crowns): the frustum's four sides alone (its far plane is the main pass's) (the stub has no planes: all seen)
function hzSees(s){const P=frustum.planes;if(!P)return true;for(let i=0;i<4;i++)if(P[i].distanceToPoint(s.center)<-s.radius)return false;return true;}
function cullFar(){
  visibleRegions=0;
  for(const reg of farList){const d=Math.hypot(reg.cx-camera.position.x,reg.cz-camera.position.z);const v=d<FAR+FR*CELL*0.71+reg.ext&&frustum.intersectsSphere(reg.sphere);reg.group.visible=v;
    const vh=!!reg.hz&&d<WOOD_RISE[1]+FR*CELL*0.71&&hzSees(reg.sphere);if(reg.hz)reg.hz.visible=vh; // v11.343: the crowns past the far plane, in the horizon pass
    if(v){visibleRegions++;if(reg.lods.length)farLod(reg);for(const I of reg.imps){if(I.im.tide)I.im.position.y=TIDE;else if(I.im.reach)I.im.position.y=Math.min(TIDE,0);else if(I.wood)woodPack(reg,I);}}
    if(reg.cr&&(v||vh))crownPack(reg);}
  shrubPack(); // v11.347: the far ground plants, every region's in one mesh
}
