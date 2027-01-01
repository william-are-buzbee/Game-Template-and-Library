// arrive.js — when a wave gets to a place, and from which way, on the shore round the player (v11.491; WATER.md Part 11).
//
// The person, 30 Dec 2026 (report #467): "It's obvious that we need some sort of system for creating a shoreline that has the correct direction and such." To v11.476 every wave was one plane wave over the
// whole world: it ran through an island as if the island were not there, and came to a beach at whatever angle the wind had, the crests standing out from the shore like the teeth of a comb.
//
// A wave slows as the floor comes up. So the end of a crest that is over the shallows falls behind the end that is not, and the crest turns: it comes in square to the beach, it wraps round a headland, and behind
// the headland it is weak. All of that is one question asked at every point, when does the wave get here, and its answer is the least time over all the ways there (Fermat's): the crests are where that time is one
// value. For each of the four long waves (WAVES, 20 m and over) two numbers are kept at a point:
//   the offset, in radians: how much later the wave is here than the plane wave it was (0 where nothing is in its way, and there the sea is what it was to the bit);
//   the strength: the wave's height over the plane wave's. The energy between two of its ways is held, so where they spread it is low, where they close it is high. (What the depth alone does, Green's law and the breaking, stays waveFac's.)
// Found over two maps. The coarse one is the floor map's own points (36 m) over 8.7 km, at mean sea level, so that a shore in an island's lee has what comes round the island's ends; the fine one is every ARR.step-th point of the reach's
// map of the ground (reach.js), at two levels of the tide with the tide between them, its edge given by the coarse one. A sweep of a map a unit, ARR.per units a frame: nothing here has a clock but the slide from one map to the next.
//
// It is on trial on one stretch of coast (the person agreed to that first): ARR.at. null there is the whole world.
const ARR={at:[-39880,-14438],zone:[700,900],band:[300,420],step:2,NC:241,lv:0.3,min:0.4,max:1.5,wild:0.16,shut:8,per:2,look:2,slide:5,rise:3,edge:6,chop:0.2,lag:0.6,shal:1.5,ease:[3,2],home:[300,450],dry:0.4,slant:0.2,isle:4e4,graze:[30,90,0.03],foam:{s:3.0,core:1.0,edge:0.12,weak:0.5,thin:0.3}};
// at: where; zone: m from there it goes over to the plane waves; band: the same from the player (the map's nearest edge is 430 m off); step: the reach map's points to a point; NC: the coarse map's side; lv: m of tide between two levels; min, max: the least and
// most strength; wild: a sea has no one direction, and this share of it gets in behind anything; shut: how much slower than the shallows a wave is over land (it must be a number, and not one that lets it through); per: sweeps a frame; look: s between looks at whether the
// floor map has been refined; slide, rise: s from one map's sea to the next's, and for the first to come up; edge: points at the map's own edge it is gone over; chop: what is left of the wind's own waves where none of the long ones comes straight in: they need kilometres of open water to grow, and a lee shore has none; lag: how long after a crest its water is at
// the top of the beach, rad of the longest wave; shal: ground this far over the tide is still shallows (a run gets there); ease: passes that round the offset's kinks (where two ways meet) and the strength's; home: m from the shore to which the sea is the shore's own, and from which it is the open sea's again: there is the line its waves come in from (arrHome); dry: m over the tide from which ground is shore to it; slant: how much of its own way a wave has at the line it comes in from, so it is at one end of a beach before the other; isle: m² of land that has such a line; graze: m from land within which, and to which, a wave that does not run in to it is weak, and what is left of its energy there; foam: arrLeadGLSL
const ARR_W=WAVES.map((w,i)=>i).filter(i=>WAVES[i].L>=20),ARR_N=(RCH.N-1)/ARR.step+1,ARR_H=CELL/RCH.n*ARR.step,ARR_L=ARR_W.reduce((b,i,s)=>WAVES[i].L>WAVES[ARR_W[b]].L?s:b,0); // the long waves; the fine map's side, its points' distance; which of the four is the longest
// a wave's radians a metre by the depth (Guo's 2002 fit of the dispersion relation, within 0.75%), at steps of √d; least the depth it is taken at: under a metre the crests stand so close the points cannot hold them, and the longest is held at two, or its run up a
// beach would come late faster than the beach rises (RCH.fric), and a wet place would be cut off
const ARR_KD=200,ARR_KN=1024,ARR_K=ARR_W.map(i=>{const w=WAVES[i],o=new Float32Array(ARR_KN+1),lo=w.L>100?2:0.8;for(let q=0;q<=ARR_KN;q++){const d=Math.max(ARR_KD*(q/ARR_KN)*(q/ARR_KN),lo);o[q]=w.w*w.w/GRAV*Math.pow(1-Math.exp(-Math.pow(w.w*Math.sqrt(d/GRAV),2.5)),-0.4)*w.k/(w.w*w.w/GRAV*Math.pow(1-Math.exp(-Math.pow(w.w*Math.sqrt(ARR_KD/GRAV),2.5)),-0.4));}return o;});
const arrK=(s,d)=>ARR_K[s][d<=0?0:d>=ARR_KD?ARR_KN:Math.sqrt(d/ARR_KD)*ARR_KN|0];
function arrEase(F,G,N,n){for(let q=0;q<n;q++){for(let j=0,m=0;j<N;j++)for(let i=0;i<N;i++,m++)G[m]=(F[i?m-1:m]+2*F[m]+F[i<N-1?m+1:m])*0.25;for(let j=0,m=0;j<N;j++)for(let i=0;i<N;i++,m++)F[m]=(G[j?m-N:m]+2*G[m]+G[j<N-1?m+N:m])*0.25;}return F;}
// One wave over a map G {N, h, x0, z0, D: the depth, land: 1 where it is not water}. edge(m, x, z, nx, nz, o): what comes in at a point of the map's edge, n the way in: o [offset, strength], false where the wave goes out there. Into O, eight numbers a point: slot s its offset, 4 + s its strength
const ARR_T={n:0,P:null,S:null,K:null,F:null,G:null,A:null,B:null,I:null,R:null,C:null,L:null};
function arrRoom(n){const T=ARR_T;if(T.n<n){T.n=n;T.P=new Float64Array(n);T.S=new Float64Array(n);T.K=new Float32Array(n);T.F=new Uint8Array(n);T.G=new Float32Array(n);T.A=new Float32Array(n);T.B=new Float32Array(n);T.R=new Float32Array(n);T.C=new Float32Array(n);T.L=new Uint8Array(n);T.I=new Int32Array(n);}return T;}
function arrSweep(P,K,F,N,q){const a=q===0||q===3,b=q<2,i0=a?0:N-1,di=a?1:-1,dm=b?N:-N;let ch=0;for(let y=0,r=b?0:(N-1)*N;y<N;y++,r+=dm)for(let x=0,m=r+i0;x<N;x++,m+=di){
  const i=m-r,l=i>0?P[m-1]:1e9,g=i<N-1?P[m+1]:1e9,j=b?y:N-1-y,u=j>0?P[m-N]:1e9,d=j<N-1?P[m+N]:1e9,A=l<g?l:g,C=u<d?u:d,s=K[m],Q=A-C;let v;if(Q>=s)v=C+s;else if(-Q>=s)v=A+s;else v=0.5*(A+C+Math.sqrt(2*s*s-Q*Q));
  if(v<P[m]){const e=P[m]-v;if(e>ch)ch=e;P[m]=v;F[m]=0;}}return ch;} // the time's equation, |∇P| = k, the upwind way (Zhao 2005's fast sweeping): four of them, one from each corner, till nothing moves
// the energy between the ways: what comes in over a point's four sides is what goes out over them. A point takes from those the wave was at before, so a sweep each way from each corner again
function arrFlux(P,S,K,F,land,N,q){const a=q===0||q===3,b=q<2,i0=a?0:N-1,di=a?1:-1,dm=b?N:-N;let ch=0;for(let y=0,r=b?0:(N-1)*N;y<N;y++,r+=dm)for(let x=0,m=r+i0;x<N;x++,m+=di){if(F[m])continue;
  const i=m-r,j=b?y:N-1-y,p=P[m],k=K[m];let inn=0,ins=0,out=0;
  if(i>0){const f=(p-P[m-1])*2/(k+K[m-1]);if(f>0){ins+=f;inn+=f*S[m-1];}else out-=f;}if(i<N-1){const f=(p-P[m+1])*2/(k+K[m+1]);if(f>0){ins+=f;inn+=f*S[m+1];}else out-=f;}
  if(j>0){const f=(p-P[m-N])*2/(k+K[m-N]);if(f>0){ins+=f;inn+=f*S[m-N];}else out-=f;}if(j<N-1){const f=(p-P[m+N])*2/(k+K[m+N]);if(f>0){ins+=f;inn+=f*S[m+N];}else out-=f;}
  let v=inn/(out>ins*0.8?out:ins*0.8);if(v>4)v=4;if(land[m])v*=0.15;const e=v>S[m]?v-S[m]:S[m]-v;if(e>ch)ch=e;S[m]=v;}return ch;} // where two of them meet nothing goes out: no more than a quarter over what came in, there
function* arrWave(G,s,edge,O,line){const w=WAVES[ARR_W[s]],N=G.N,n=N*N,h=G.h,T=arrRoom(n),{P,S,K,F}=T,A=T.A,D=G.D,land=G.land,dry=line?T.L:land,k0=w.k,o=[0,1];
  for(let m=0;m<n;m++){K[m]=h*arrK(s,D[m])*(land[m]?ARR.shut:1);P[m]=1e9;S[m]=0;F[m]=0;}
  yield;for(let q=0;q<N;q++)for(const [i,j,a,b] of [[q,0,0,1],[q,N-1,0,-1],[0,q,1,0],[N-1,q,-1,0]]){const m=j*N+i,x=G.x0+i*h,z=G.z0+j*h;if(edge(m,x,z,a,b,o)===false)continue;const v=k0*(x*w.dx+z*w.dz)+o[0];if(v<P[m]){P[m]=v;S[m]=o[1];F[m]=1;}}
  yield;
  const q0=w.dx>=0?(w.dz>=0?0:3):(w.dz>=0?1:2);for(let it=0;it<24;it++){const c=arrSweep(P,K,F,N,(q0+it)&3);yield;if(!(it&3))A[0]=0;A[0]=Math.max(A[0],c);if((it&3)===3&&A[0]<0.02)break;} // the wave's own corner first
  for(let it=0;it<16;it++){const c=arrFlux(P,S,K,F,land,N,(q0+it)&3);yield;if(!(it&3))A[0]=0;A[0]=Math.max(A[0],c);if((it&3)===3&&A[0]<0.02)break;}
  if(line){const B=T.B,R=T.R,H=G.H,top=G.T+ARR.dry;for(let j=0,m=0;j<N;j++)for(let i=0;i<N;i++,m++){const e=B[m]-ARR.home[1],q=H[m]>top;dry[m]=q?1:0;if(q)K[m]=h*arrK(s,0)*ARR.shut;const on=!q&&(e>=0||i===0||j===0||i===N-1||j===N-1);F[m]=0;R[m]=1;P[m]=on?ARR.slant*k0*((G.x0+i*h)*w.dx+(G.z0+j*h)*w.dz)-Math.min(e,40)*arrK(s,D[m]):1e9;}yield; // and at the map's edge inside the line, as late as the depth there makes it: too late if anything, and then the line's own gets there first
    for(let it=0;it<24;it++){const c=arrSweep(P,K,F,N,it&3);yield;if(!(it&3))A[0]=0;A[0]=Math.max(A[0],c);if((it&3)===3&&A[0]<0.02)break;}
    // a wave that runs along a shore, or off it behind a bar, has lost to the shore what it had: by the angle between its way and the way to the nearest land, in reach of that (each way by the lower of the two points beside it, so a point on land is never asked)
    const C=T.C,g=(U,m,d)=>{const a=U[m-d],b=U[m+d],c=U[m];return a<b?(a<c?c-a:0):b<c?b-c:0;};for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const m=j*N+i,d=C[m];if(d>=ARR.graze[1]||dry[m])continue;const ax=g(P,m,1),az=g(P,m,N),bx=g(C,m,1),bz=g(C,m,N),c=-(ax*bx+az*bz)/(Math.sqrt((ax*ax+az*az)*(bx*bx+bz*bz))||1),q=Math.max(smooth(0.3,0.75,c),smooth(ARR.graze[0],ARR.graze[1],d));R[m]=Math.sqrt(ARR.graze[2]+(1-ARR.graze[2])*q);}yield;}
  for(let j=0,m=0;j<N;j++)for(let i=0;i<N;i++,m++){const v=P[m]-k0*((G.x0+i*h)*w.dx+(G.z0+j*h)*w.dz);P[m]=v;const e=ARR.wild+(1-ARR.wild)*S[m];S[m]=clamp(Math.sqrt(e),ARR.min,ARR.max)*(line?T.R[m]:1);F[m]=dry[m]?255:0;}yield;
  // over the land, the nearest water's: the shore's own points are read between land and sea, and a run goes a way up
  for(let q=0;q<2;q++){const f=q===0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=f?x:N-1-x,j=f?y:N-1-y,m=j*N+i;if(!F[m])continue;const a=i>0?F[m-1]:255,b=i<N-1?F[m+1]:255,c=j>0?F[m-N]:255,d=j<N-1?F[m+N]:255,l=Math.min(a,b,c,d);if(l+1<F[m]){const e=l===a?m-1:l===b?m+1:l===c?m-N:m+N;F[m]=l+1;P[m]=P[e];S[m]=S[e];}}yield;}
  for(let m=0;m<n;m++){A[m]=F[m]===255?0:P[m];}arrEase(A,T.G,N,ARR.ease[0]);yield;for(let m=0;m<n;m++)O[m*8+s]=A[m];
  for(let m=0;m<n;m++)A[m]=S[m];arrEase(A,T.G,N,ARR.ease[1]);for(let m=0;m<n;m++)O[m*8+4+s]=A[m];yield;}
// The crests near land (v11.491's second try). By the least time from the open sea alone the waves of a lee shore come round the island's end and run along it: over a flat shelf they have little left to turn in, and the person saw them stand out from the beach
// at up to fifty degrees and more, the comb's teeth again (reports #494, #495; 1 Jan 2027). There the sums were right and the sea was not: a real lee shore has the long swell of other quarters, which comes from the open side and has turned since a hundred metres down.
// So by land the waves start from a line ARR.home[1] m off the shore, with a share of their own way left in them (ARR.slant), and the time is counted again from there: square to the beach on any coast, round a bar and together behind it. Their strength stays what
// the open sea's own way gave: weak in the lee. The line is from land worth the name (ARR.isle); round a bar alone it would close from all sides at once. Past it the sea goes over to the plane waves, by height (arrAt). In water with no such line, a sound or a bay that fills the map, they come from the map's edge as before.
// Here: the distance from the shore into B, from any land at all into C, how much of this sea there is into O's tail (a number a point), and whether there is a line
function* arrHome(G,O){const N=G.N,n=N*N,T=arrRoom(n),{P,K,F,B,I}=T,A=T.A,H=G.H,dry=G.T+ARR.dry,least=ARR.isle/(G.h*G.h);
  for(let m=0;m<n;m++){K[m]=G.h;P[m]=1e9;F[m]=H[m]>dry?1:0;}yield;
  for(let q=0;q<n;q++){if(F[q]!==1)continue;let a=0,b=1,rim=false;I[0]=q;F[q]=2;while(a<b){const m=I[a++],i=m%N,j=m/N|0;if(i===0||j===0||i===N-1||j===N-1)rim=true;if(i>0&&F[m-1]===1){F[m-1]=2;I[b++]=m-1;}if(i<N-1&&F[m+1]===1){F[m+1]=2;I[b++]=m+1;}if(j>0&&F[m-N]===1){F[m-N]=2;I[b++]=m-N;}if(j<N-1&&F[m+N]===1){F[m+N]=2;I[b++]=m+N;}}
    if(rim||b>least)for(let a=0;a<b;a++)P[I[a]]=0;}yield;
  for(let it=0;it<16;it++){const c=arrSweep(P,K,F,N,it&3);yield;if(!(it&3))A[0]=0;A[0]=Math.max(A[0],c);if((it&3)===3&&A[0]<0.02)break;}
  for(let m=0;m<n;m++){B[m]=Math.min(P[m],1e6);P[m]=H[m]>dry?0:P[m];F[m]=0;}yield;for(let it=0;it<8;it++){const c=arrSweep(P,K,F,N,it&3);yield;if(!(it&3))A[0]=0;A[0]=Math.max(A[0],c);if((it&3)===3&&A[0]<0.02)break;}
  let far=0;for(let m=0;m<n;m++){const v=B[m];T.C[m]=Math.min(P[m],1e6);O[n*8+m]=1-smooth(ARR.home[0],ARR.home[1],v);if(v>=ARR.home[1])far++;}yield;return far>N;}
// ---------- the maps ----------
// What is shown is two solutions, P and Q, of one fine map, and where between them it is, k. Following the tide: two levels ARR.lv apart with the tide between them, so the sea is a thing of the place and the tide and of nothing else, and the next level is found before the
// tide is there. When the map moves on (a cell over; ground come in; the floor map finer): what is shown now, and the new map where the tide will be, k going over in ARR.slide s, so that no crest jumps; then the new map's levels.
// ARR_D: as the shaders read it, half floats, ten squares one over the other (four waves a texel): the offsets' whole 32s (P's and Q's the same), the rest of P's, the rest of Q's (a half float holds 11 bits: 300 rad would be known to a quarter), P's strengths, Q's; and the offsets'
// slopes, rad/m, P's along x and z, Q's; and how much of the shore's own sea there is, P's and Q's: a turned wave's face looks another way and is steeper, and that is most of what one sees of it.
const ARR_D=new Uint16Array(ARR_N*ARR_N*10*4),ARR_TX=(function(){const t=new THREE.DataTexture(ARR_D,ARR_N,ARR_N*10,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.version=0;t.clone=function(){return this;};return t;})(); // version 0: not sent to the GPU (4.6 MB) till there is a map in it; nothing reads it before (uArrC.w)
const ARR_O=new Float32Array([0,0,1/ARR_H,0]),ARR_C=new Float32Array(4); // the map's corner, points a metre, k; where the player is, how far it has come up, and whether there is one
const AR={all:false,co:null,cr:0,ct:-1e9,cs:0,cl:0,G:null,wv:-1,gr:0,rev:0,P:null,Q:null,x0:0,z0:0,k:0,m:0,mode:0,t0:0,t:0,j:0,lv:new Map(),job:null,free:[],key:'',seen:'',st:0,n:0}; // mode: 0 none, 1 by the tide (P level j, Q the next), 2 a slide
const arrBuf=()=>AR.free.pop()||new Float32Array(ARR_N*ARR_N*9);
function arrDrop(){for(const b of AR.lv.values())if(b!==AR.P&&b!==AR.Q)AR.free.push(b);AR.lv.clear();}
const _arh=new Float32Array(1),_arb=new Uint32Array(_arh.buffer);
function arrHalf(v){_arh[0]=v;const b=_arb[0],e=(b>>>23)&255;return e<113?0:(b>>>16&0x8000)|((b>>>13&0x3ffff)-0x1c000);} // the numbers here are under 2,000 and nothing under a ten-thousandth matters
// the floor map's own depth at a point (m under mean level; 0 is land), as made, not in the eight bits the shaders have; off the window, the open sea
const arrFloor=(I,J)=>{const i=I-WM_I0,j=J-WM_J0;return i<0||j<0||i>=WM_N||j>=WM_N?ARR_KD:fmRaw[j*WM_N+i]*FM_SCALE;};
function arrCoarseAt(I0,J0){let s=0;for(let j=0;j<ARR.NC;j+=2)for(let i=0;i<ARR.NC;i+=2)s+=Math.min(arrFloor(I0+i,J0+j),ARR_KD)*(1+(i*7+j*13)%5);return s;} // has the floor map changed there
function* arrCoarse(I0,J0,sum){const N=ARR.NC,G={N:N,h:WM_T,x0:WM_A+(I0+0.5)*WM_T,z0:WM_A+(J0+0.5)*WM_T,D:new Float32Array(N*N),land:new Uint8Array(N*N)},O=new Float32Array(N*N*8);
  for(let j=0,m=0;j<N;j++)for(let i=0;i<N;i++,m++){const d=arrFloor(I0+i,J0+j);G.D[m]=Math.min(d,ARR_KD);G.land[m]=d<=0?1:0;}
  yield;for(let s=0;s<4;s++){const w=WAVES[ARR_W[s]];yield* arrWave(G,s,(m,x,z,a,b,o)=>{o[0]=0;o[1]=1;return a*w.dx+b*w.dz>0;},O);} // from past the map's edge the wave is the plane one
  AR.co={x0:G.x0,z0:G.z0,I0:I0,J0:J0,O:O};AR.cs=sum;AR.cr++;}
// the coarse map at a point: slot q of its eight. By a curve through its points (a cubic B-spline), not straight from one to the next: this is the fine map's edge, and a corner in it goes in with the wave, a crease a side's length long every 36 m
const _acw=new Float64Array(8),arrBs=(f,o)=>{const g=1-f;_acw[o]=g*g*g/6;_acw[o+1]=(3*f*f*f-6*f*f+4)/6;_acw[o+2]=(3*g*g*g-6*g*g+4)/6;_acw[o+3]=f*f*f/6;};
function arrCo(x,z,q){const C=AR.co,N=ARR.NC,u=clamp((x-C.x0)/WM_T,1,N-2.001),v=clamp((z-C.z0)/WM_T,1,N-2.001),i=u|0,j=v|0,O=C.O;arrBs(u-i,0);arrBs(v-j,4);let r=0;for(let b=0;b<4;b++){const k=((j+b-1)*N+i-1)*8+q;r+=_acw[4+b]*(_acw[0]*O[k]+_acw[1]*O[k+8]+_acw[2]*O[k+16]+_acw[3]*O[k+24]);}return r;}
function* arrLevel(j,G,into){const N=ARR_N,n=N*N,T=j*ARR.lv,H=G.H,O=arrBuf(),D=G.D,land=G.land;
  for(let m=0;m<n;m++){const d=T-H[m];D[m]=d<0.3?0.3:d>ARR_KD?ARR_KD:d;land[m]=d<-ARR.shal?1:0;}arrEase(D,arrRoom(n).G,N,2);yield;
  G.T=T;const line=yield* arrHome(G,O);for(let s=0;s<4;s++){const w=WAVES[ARR_W[s]],e=WM_T;yield* arrWave(G,s,(m,x,z,a,b,o)=>{o[0]=arrCo(x,z,s);const f=arrCo(x,z,4+s);o[1]=clamp((f*f-ARR.wild)/(1-ARR.wild),0,4);return w.k*(a*w.dx+b*w.dz)+(arrCo(x+a*e,z+b*e,s)-o[0])/e>0;},O,line);}
  into.set(j,O);}
function arrGround(){const M=WAY.m,N=ARR_N,s=ARR.step,G=AR.G||(AR.G={N:N,h:ARR_H,x0:0,z0:0,D:new Float32Array(N*N),land:new Uint8Array(N*N),H:new Float32Array(N*N)});G.x0=M.x0;G.z0=M.z0;
  for(let j=0,m=0;j<N;j++)for(let i=0;i<N;i++,m++){const h=M.H[j*s*RCH.N+i*s];G.H[m]=h>-98?h:-arrFloor(Math.floor((G.x0+i*ARR_H-WM_A)/WM_T),Math.floor((G.z0+j*ARR_H-WM_A)/WM_T));} // a cell not in yet: the floor map's
  return G;}
// write a pair for the shaders, and then show it
function* arrPut(P,Q,mode,j,x0,z0){const N=ARR_N,n=N*N,D=ARR_D,a1=n*4,a2=n*8,a3=n*12,a4=n*16,q4=n/4|0;
  for(let p=0;p<4;p++){for(let m=p*q4,e=p===3?n:(p+1)*q4;m<e;m++)for(let s=0;s<4;s++){const o=m*4+s,r=m*8+s,v=Q[r],h=Math.round(v/32)*32;D[o]=arrHalf(h);D[a1+o]=arrHalf(P[r]-h);D[a2+o]=arrHalf(v-h);D[a3+o]=arrHalf(P[r+4]);D[a4+o]=arrHalf(Q[r+4]);}yield;}
  for(let p=0;p<4;p++){const A=p<2?P:Q,z=p&1,b=n*4*(5+p);for(let y=0,m=0;y<N;y++)for(let x=0;x<N;x++,m++){const lo=z?(y?m-N:m):(x?m-1:m),hi=z?(y<N-1?m+N:m):(x<N-1?m+1:m),f=1/(ARR_H*(z?(hi-lo)/N:hi-lo));for(let s=0;s<4;s++)D[b+m*4+s]=arrHalf((A[hi*8+s]-A[lo*8+s])*f);}yield;}
  for(let m=0,o=n*36;m<n;m++,o+=4){D[o]=arrHalf(P[n*8+m]);D[o+1]=arrHalf(Q[n*8+m]);}yield;
  const p0=AR.P,q0=AR.Q;AR.P=P;AR.Q=Q;for(const b of [p0,q0])if(b&&b!==P&&b!==Q&&AR.mode===2)AR.free.push(b);AR.mode=mode;AR.j=j;AR.x0=x0;AR.z0=z0;AR.t0=t;ARR_O[0]=x0;ARR_O[1]=z0;ARR_TX.needsUpdate=true;AR.n++;arrK01();}
const arrBra=()=>Math.floor(TIDE/ARR.lv);
function arrK01(){AR.k=AR.mode===1?clamp(TIDE/ARR.lv-AR.j,0,1):AR.mode===2?clamp((t-AR.t0)/ARR.slide,0,1):0;}
// a new map: its two levels, and over to it
const arrRate=()=>(tideAt(clockH+0.01)-tideAt(clockH-0.01))/0.02*CLOCK_RATE; // the tide, m/s
function* arrMove(key){const G=arrGround(),L=new Map(),x0=G.x0,z0=G.z0,late=()=>AR.m>0.02?TIDE+arrRate()*(ARR.slide+0.5):TIDE,j=Math.floor(late()/ARR.lv);yield;yield* arrLevel(j,G,L);yield* arrLevel(j+1,G,L);
  const N=ARR_N,di=Math.round((x0-AR.x0)/ARR_H),dj=Math.round((z0-AR.z0)/ARR_H),U=L.get(j),V=L.get(j+1);
  if(AR.mode&&AR.m>0.02&&Math.abs(di)<N*0.6&&Math.abs(dj)<N*0.6){const A=arrBuf(),B=arrBuf(),P=AR.P,Q=AR.Q,k=AR.k,f=clamp(late()/ARR.lv-j,0,1);
    for(let y=0;y<N;y++){const oy=clamp(y+dj,0,N-1),cy=clamp(oy-dj,0,N-1);for(let x=0;x<N;x++){const m=(y*N+x)*8,ox=clamp(x+di,0,N-1),o=(oy*N+ox)*8,c=(cy*N+clamp(ox-di,0,N-1))*8;
        for(let s=0;s<8;s++){const v=U[m+s]+(V[m+s]-U[m+s])*f,w=P[o+s]+(Q[o+s]-P[o+s])*k;B[m+s]=v;A[m+s]=c===m?w:w+v-(U[c+s]+(V[c+s]-U[c+s])*f);}const e=N*N*8,a=e+m/8,b=e+o/8;B[a]=U[a]+(V[a]-U[a])*f;A[a]=P[b]+(Q[b]-P[b])*k;} // past the old map's edge: as far off the new map as the edge is
      if((y&31)===31)yield;}
    yield* arrPut(A,B,2,j,x0,z0);}
  else{AR.m=0;yield* arrPut(U,V,1,j,x0,z0);}
  arrDrop();AR.lv=L;AR.key=key;}
// ---------- a frame's share ----------
function arrOff(){if(!AR.mode&&!AR.job&&!ARR_C[3])return;AR.job=null;arrDrop();AR.P=AR.Q=null;AR.mode=0;AR.m=0;AR.key='';ARR_C[2]=ARR_C[3]=0;AR.rev++;}
function arrWant(){const px=player.pos.x,pz=player.pos.z,h2=(ARR.NC-1)/2;if(wmGen)return null;
  if(!AR.co||t-AR.ct>=ARR.look||t<AR.ct){AR.ct=t;const I0=Math.round((px-WM_A)/WM_T/24)*24-h2,J0=Math.round((pz-WM_A)/WM_T/24)*24-h2,s=arrCoarseAt(I0,J0),C=AR.co;if(!C||C.I0!==I0||C.J0!==J0||s!==AR.cs&&s===AR.cl)return arrCoarse(I0,J0,s);AR.cl=s;}
  const M=WAY.m;if(WAY.st!==0||M.x0!==(cellOf(px)-2)*CELL-HALF||M.z0!==(cellOf(pz)-2)*CELL-HALF)return null; // the ground's map is on its way
  if(AR.wv!==WAY.builds){AR.wv=WAY.builds;let g=0;for(let k=0;k<M.H.length;k+=7)g+=M.H[k]*(1+k%5);AR.gr=g;}
  const key=M.x0+','+M.z0+','+AR.gr+','+AR.cr;if(key!==AR.seen){AR.seen=key;AR.st=t;}
  const j=arrBra(),L=AR.lv;if(AR.mode===1&&Math.abs(j-AR.j)>2){AR.m=0;AR.mode=0;ARR_C[3]=0;AR.key='';} // the clock has been put on: another sea, not this one hurrying
  if(key!==AR.key)return AR.all||t-AR.st>0.6||t<AR.st?arrMove(key):null; // once the cells have stopped coming in
  if(AR.mode===2&&AR.k<1&&!AR.all)return null;
  if(AR.mode===2||j!==AR.j){for(const q of [j,j+1])if(!L.has(q))return arrLevel(q,AR.G,L);return arrPut(L.get(j),L.get(j+1),1,j,AR.x0,AR.z0);}
  const q=arrRate()>=0?j+2:j-1;if(L.has(q))return null;for(const [a,b] of L)if(a<j-1||a>j+2){L.delete(a);AR.free.push(b);}return arrLevel(q,AR.G,L);}
function arrStep(all){const px=player.pos.x,pz=player.pos.z;AR.rev++;
  if(!ARR_GL||FX.arrive===false||!WAY.on||ARR.at&&Math.hypot(px-ARR.at[0],pz-ARR.at[1])>ARR.zone[1]+ARR.band[1])return arrOff();
  AR.all=!!all;let u=all?1e9:ARR.per;arrK01();while(u-->0){if(!AR.job&&!(AR.job=arrWant()))break;if(AR.job.next().done)AR.job=null;}
  const dt=clamp(t-AR.t,0,0.1);AR.t=t;arrK01();if(AR.mode)AR.m=all?1:Math.min(1,AR.m+dt/ARR.rise);ARR_O[3]=AR.k;ARR_C[0]=px;ARR_C[1]=pz;ARR_C[2]=AR.m;ARR_C[3]=AR.mode?1:0;}
// ---------- the sea's share of it ----------
// At a point: how far the sea there goes by the map (0: the plane waves), and then ARD the four offsets, ARQ the four strengths (gone over to 1 as the share goes to 0), ARC.s the short waves'. Where the share is between, the sea is the two seas by height, a share of each,
// and never a share of the offset, which would turn the waves round and round; two sines of one length are one sine again, of a height (ARB) and a place (then ARD) of its own, so a wave costs one sine wherever it is
const ARD=new Float32Array(4),ARQ=new Float32Array(4),ARB=new Float32Array([1,1,1,1]),ARC={s:1,x:NaN,z:NaN,v:-1,m:0};
function arrAt(x,z){if(!ARR_C[3])return 0;if(x===ARC.x&&z===ARC.z&&ARC.v===AR.rev)return ARC.m;ARC.x=x;ARC.z=z;ARC.v=AR.rev;const N=ARR_N,u=(x-ARR_O[0])*ARR_O[2],v=(z-ARR_O[1])*ARR_O[2],e=Math.min(u,v,N-1-u,N-1-v);if(!(e>0))return ARC.m=0;
  const m=ARR_C[2]*smooth(0,ARR.edge,e)*(1-smooth(ARR.band[0],ARR.band[1],Math.hypot(x-ARR_C[0],z-ARR_C[1])))*(ARR.at?1-smooth(ARR.zone[0],ARR.zone[1],Math.hypot(x-ARR.at[0],z-ARR.at[1])):1);if(m<=0)return ARC.m=0;
  const i=Math.min(u|0,N-2),j=Math.min(v|0,N-2),a=u-i,b=v-j,o=(j*N+i)*8,w0=(1-a)*(1-b),w1=a*(1-b),w2=(1-a)*b,w3=a*b,P=AR.P,Q=AR.Q,k=ARR_O[3],k0=1-k,r=o+8,c=o+N*8,d=c+8,q=N*N*8+j*N+i,g=Math.max(m*((P[q]*w0+P[q+1]*w1+P[q+N]*w2+P[q+N+1]*w3)*k0+(Q[q]*w0+Q[q+1]*w1+Q[q+N]*w2+Q[q+N+1]*w3)*k),1e-6); // g: how much of it is the shore's own sea; the strengths are the map's all over it
  for(let s=0;s<4;s++){ARD[s]=(P[o+s]*w0+P[r+s]*w1+P[c+s]*w2+P[d+s]*w3)*k0+(Q[o+s]*w0+Q[r+s]*w1+Q[c+s]*w2+Q[d+s]*w3)*k;const y=s+4;ARQ[s]=1+((P[o+y]*w0+P[r+y]*w1+P[c+y]*w2+P[d+y]*w3)*k0+(Q[o+y]*w0+Q[r+y]*w1+Q[c+y]*w2+Q[d+y]*w3)*k-1)*m;if(g<1){const e=1-g+g*Math.cos(ARD[s]),f=g*Math.sin(ARD[s]);ARB[s]=Math.sqrt(e*e+f*f);ARD[s]=Math.atan2(f,e);}else ARB[s]=1;}
  ARC.s=1-m*(1-ARR.chop)*(1-clamp(((ARQ[2]-1)/m+1-ARR.min)/(1-ARR.min),0,1));return ARC.m=g;}
// the slope of an offset at the point arrAt was last given, rad/m: into ARG [x, z]
const ARG=new Float64Array(2);function arrSlope(s){const N=ARR_N,u=(ARC.x-ARR_O[0])*ARR_O[2],v=(ARC.z-ARR_O[1])*ARR_O[2],i=clamp(Math.round(u),1,N-2),j=clamp(Math.round(v),1,N-2),o=(j*N+i)*8+s,P=AR.P,Q=AR.Q,k=ARR_O[3],f=0.5*ARR_O[2],n=N*8;ARG[0]=((P[o+8]-P[o-8])*(1-k)+(Q[o+8]-Q[o-8])*k)*f;ARG[1]=((P[o+n]-P[o-n])*(1-k)+(Q[o+n]-Q[o-n])*k)*f;return ARG;}
// the way the longest wave goes at a point, rad; a where the sea is the plane one
function arrWay(x,z,a){if(!(arrAt(x,z)>0.5))return a;const g=arrSlope(ARR_L),m=ARC.m;return Math.atan2(ARW.k*ARW.dz+m*g[1],ARW.k*ARW.dx+m*g[0]);}
const arrSin=(p,s,m)=>m>0?ARB[s]*Math.sin(p+ARD[s]):Math.sin(p),arrCos=(p,s,m)=>m>0?ARB[s]*Math.cos(p+ARD[s]):Math.cos(p);
// how far up its run a wave is at a point, 0 to 1, by the longest wave's own arrival there: at the top ARR.lag after its crest, up fast and back slow (reach.js wayRun, which was one clock for the shore)
const ARW=WAVES[ARR_W[ARR_L]];
function arrRun(x,z,r,q){const m=arrAt(x,z);if(!(m>0))return r;const h=Math.PI-ARR.lag-((x*ARW.dx+z*ARW.dz+ARW.sw*swellWarp(x,z,SWELL_WARP))*ARW.k-ARW.w*t+ARW.ph+ARD[ARR_L]);return lerp(r,q*ARQ[ARR_L]*(0.5+0.5*Math.sin(h+RCH.skew*Math.sin(h))),m);}
// The same for the shaders (WebGL2: it is one texture more, and WebGL1's materials have none to spare; there the sea stays plane). A program reads it itself, once, at the point it is about to ask the sea of (ARR_AT, scene.js), before waveH, waveBrk, seaReach, seaRough, the shore's foam: arrM, arrD, arrB, arrK, arrS hold for that point till it reads another; arrSlope after it for arrGx, arrGz. Each of those read it for themselves at first, and it stood in the sea's vertex shader fifteen times: a card leaves by the first line where no map is near, but a renderer that runs both sides of an if (SwiftShader, CI's) paid for every one, a fifth of a frame under water anywhere in the world. Unread, the sea is the plane waves': what lies further off than ARR.band (the far sea, the water dome) does without. A program may take it twice, by the fog's sums and the surface's own: declared once
function arrGLSL(){if(!ARR_GL)return '';const F=(v,n)=>v.toFixed(n===undefined?1:n),N=ARR_N,W=ARW,ss=(a,x)=>'smoothstep('+F(a[0])+','+F(a[1])+','+x+')',tx=q=>'textureLod(uArr,u+vec2(0.0,'+F(q/10,7)+'),0.0)',uv='(g+0.5)/vec2('+F(N)+','+F(N*10)+')',Al=ARR_W.reduce((a,i)=>a+WAVES[i].A,0);
  return '#ifndef ARR_U\n#define ARR_U\nuniform highp sampler2D uArr;uniform vec4 uArrO;uniform vec4 uArrC;float arrM=0.0,arrS=1.0;vec4 arrD=vec4(0.0),arrB=vec4(1.0),arrK=vec4(1.0);vec2 arrPg=vec2(1.0e9);vec4 arrGx=vec4(0.0),arrGz=vec4(0.0);\n'+
  'void arrRead(vec2 p){if(uArrC.w<0.5)return;arrM=0.0;arrS=1.0;arrD=vec4(0.0);arrB=vec4(1.0);arrK=vec4(1.0);vec2 g=(p-uArrO.xy)*uArrO.z;float e=min(min(g.x,g.y),'+F(N-1)+'-max(g.x,g.y));if(e<=0.0)return;'+
  'float m=uArrC.z*smoothstep(0.0,'+F(ARR.edge)+',e)*(1.0-'+ss(ARR.band,'length(p-uArrC.xy)')+')'+(ARR.at?'*(1.0-'+ss(ARR.zone,'length(p-vec2('+F(ARR.at[0])+','+F(ARR.at[1])+'))')+')':'')+';if(m<=0.0)return;'+
  'vec2 u='+uv+',w='+tx(9)+'.xy;arrM=m*mix(w.x,w.y,uArrO.w);arrD='+tx(0)+'+mix('+tx(1)+','+tx(2)+',uArrO.w);arrK=mix(vec4(1.0),mix('+tx(3)+','+tx(4)+',uArrO.w),m);arrS=1.0-m*'+F(1-ARR.chop,3)+'*(1.0-clamp(((arrK.z-1.0)/m+'+F(1-ARR.min,3)+')*'+F(1/(1-ARR.min),5)+',0.0,1.0));if(arrM<1.0){vec4 c=1.0-arrM+arrM*cos(arrD),s=arrM*sin(arrD);arrB=sqrt(c*c+s*s);arrD=atan(s,c);}}\n'+
  'void arrSlope(vec2 p){if(p==arrPg)return;arrPg=p;arrGx=vec4(0.0);arrGz=vec4(0.0);if(arrM<=0.0)return;vec2 g=(p-uArrO.xy)*uArrO.z,u='+uv+';arrGx=arrM*mix('+tx(5)+','+tx(7)+',uArrO.w);arrGz=arrM*mix('+tx(6)+','+tx(8)+',uArrO.w);}\n'+ // the offsets' slopes, for what is lit: after arrRead
  'vec2 arrWay(vec2 p,vec2 w){if(arrM<0.5)return w;arrSlope(p);return normalize(vec2('+F(W.k*W.dx,7)+'+arrGx.'+'xyzw'[ARR_L]+','+F(W.k*W.dz,7)+'+arrGz.'+'xyzw'[ARR_L]+'));}\n'+
  'float arrLong(){return dot(arrK,vec4('+ARR_W.map(i=>F(WAVES[i].A/Al,5)).join(',')+'));}\n'+
  'float arrPh(vec2 p,float t){'+wanderGLSL('sd','sj',SWELL_WARP,'p',false)+'return (dot(p,vec2('+F(W.dx,6)+','+F(W.dz,6)+'))'+(W.sw>0?'+sd':W.sw<0?'-sd':'')+')*'+F(W.k,6)+'-'+F(W.w,5)+'*t+'+F(W.ph,4)+'+arrD.'+'xyzw'[ARR_L]+';}\n'+
  'float arrAge(float ph){return fract((1.5708-ph)*0.1591549);}\n'+ // since its crest went by here, of its period
  'float arrRun(vec2 p,float t,float r,float q){if(arrM<=0.0)return r;float h='+F(Math.PI-ARR.lag,5)+'-arrPh(p,t);return mix(r,q*arrK.'+'xyzw'[ARR_L]+'*(0.5+0.5*sin(h+'+F(RCH.skew,3)+'*sin(h))),arrM);}\n#endif\n';}
// The foam a crest carries in over the shallows (shoreFoam's front, atmosphere.js), on the crest that is drawn there: the longest wave's and the first of the swell's. It goes by the seconds since the crest was here: sharp before it and whole for the first metre; then left lying on the
// water, holes opening in it till it is lace; then the lace drawn out into streaks along the way the wave went; and all the while the water's own colour coming through, so a line has a leading edge and a tail. (At first it was one white from front to
// back and read as cut paper: the surface makes anything over FOAM_COV[1] whole.) dd: the water's depth; H: the sea's height there; zn: how far it is water to break in; pw: a pixel, m (a noise finer than that is its mean). ARR.foam: s: how long it lasts; core: m whole behind the front, a metre of sea; edge: how soft the front is, m;
// weak: how long it lasts where a crest breaks less (bk; there the front is thin and has gaps); thin: how much of its white is left at the end
function arrLeadGLSL(){if(!ARR_GL)return '';const F=(v,n)=>v.toFixed(n===undefined?2:n),M=ARR.foam,front=(s,k)=>{const V=WAVES[ARR_W[s]];return '{float a=arrAge((dot(p,vec2('+F(V.dx,6)+','+F(V.dz,6)+'))'+(V.sw>0?'+sd':V.sw<0?'-sd':'')+')*'+F(V.k,6)+'-'+F(V.w,5)+'*t+'+F(V.ph,4)+'+arrD.'+'xyzw'[s]+')*'+F(TAU/V.w,4)+',u=('+F(TAU/V.w,4)+'-a)*c,g=smoothstep(0.16,0.36,arrK.'+'xyzw'[s]+'),cs=co*g;'+ // g: a wave that is next to nothing carries none
    
    'f=max(f,vec2(max(1.0-smoothstep(cs*0.75,cs*1.15+0.05,a*c),1.0-smoothstep(0.0,'+F(M.edge)+',u))*smoothstep(0.02,0.12,cs),g*(1.0-a/(ls*'+F(k)+'))));}';};
  return 'float shM(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.0-2.0*f);vec4 j=mod(vec4(i,i+1.0),128.0);return mix(mix(shHash(j.xy),shHash(j.zy),f.x),mix(shHash(j.xw),shHash(j.zw),f.x),f.y);}\n'+ // shNoise with its cells counted round in 128s: forty km from the world's middle a cell of half a metre has a number in the ten thousands, the hash's sine an argument in the tens of millions, of which a card's single floats know the turn to a quarter: the streaks came out as nothing but a grid of dots
    'float shN(vec2 p,float k,float pw){return mix(shM(p*k),0.5,smoothstep(0.35,0.9,pw*k));}\n'+
  'float arrLead(vec2 p,float t,float dd,float H,float pw,float zn){float c=sqrt(9.8*max(dd,0.3)),bk=smoothstep(0.30,0.62,shNoise(p*0.055+vec2(-t*0.02,t*0.015))),nb=0.6*shM(p*0.62+vec2(t*0.05,0.0))+0.4*shN(p,1.7,pw),co='+F(M.core)+'*clamp(H,0.6,1.5)*clamp((nb-mix(0.42,0.12,bk))*mix(2.0,3.4,bk),0.0,1.5),ls='+F(M.s)+'*mix('+F(M.weak)+',1.0,bk);'+wanderGLSL('sd','sj',SWELL_WARP,'p',false)+'vec2 f=vec2(0.0);'+front(ARR_L,1)+front(0,0.85)+ // f: how whole it is by the front, and how much of its time is left
  'if(max(f.x,f.y)<=0.0)return 0.0;float o=clamp(1.0-f.y,0.0,1.0);vec2 w=arrWay(p,vec2(1.0,0.0)),q=p+0.9*vec2(shM(p*0.37+vec2(0.0,t*0.05)),shM(p*0.41+vec2(7.3,-t*0.04)));'+
  'float n1=shN(q,0.85,pw),n2=shN(vec2(dot(q,vec2(0.8,-0.6)),dot(q,vec2(0.6,0.8))),1.9,pw),web=1.0-0.62*abs(2.0*n1-1.0)-0.38*abs(2.0*n2-1.0),st=(shN(p,2.1,pw)+shN(p+w*0.55,2.1,pw)+shN(p+w*1.1,2.1,pw)+shN(p+w*1.65,2.1,pw))*0.25;'+ // web: high along the lines between two noises' halves, so what opens is round holes and what is left is threads
  'float h=mix(web,clamp((st-0.5)*3.2+0.5,0.0,1.0),smoothstep(0.25,0.7,o)),th=mix(mix(mix(0.66,0.40,bk),0.80,sqrt(o)),0.45,smoothstep(0.35,0.75,o)),b=smoothstep(th,th+0.18,h)*mix(0.9,'+F(M.thin)+',smoothstep(0.0,0.5,o))*smoothstep(0.0,0.25,f.y);float k=max(f.x,b)*zn;return k>0.0?('+F(FOAM_COV[0],3)+'+'+F(FOAM_COV[1]-FOAM_COV[0],3)+'*k)*'+F(1/SHORE.k,4)+'*smoothstep(0.0,0.04,k):0.0;}\n';}
