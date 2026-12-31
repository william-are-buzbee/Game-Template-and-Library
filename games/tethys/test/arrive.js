// Headless check of when a wave gets to a place and from which way (v11.NNN, src/arrive.js, WATER.md Part 11): on a plane beach against Snell's law and the energy between the ways, worked out by hand; on a made coast with a cape, that the
// crests come in square to the beach, that it is weak behind the cape, and that the open sea is what it was to the bit; that nothing jumps as the tide goes up, turns and comes down, nor as the player walks from one map to the next; that a wave's run up
// the beach still leaves no wet place without a wet way to the sea; that the shaders' sums, run from their own text (test/glslrun.js), are the physics'.
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),GL=require('./glslrun.js');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js=js.replace('const ARR_GL=GL2;','const ARR_GL=true;'); // the stub's canvas has no WebGL; the maps are WebGL2's
{const n=js.length;js=js.replace(/(ARR=\{at:)(\[[^\]]*\]|null),/,'$1[430,215],');if(js.length===n)throw Error('arrive.js: no place to try it');} // near the world's middle: the shaders write a wave's number with five places, which is 0.2 rad off 40 km out (v11.44's own, and every wave's), and it is the maps that are looked at here
js+='\nglobal.__r={arrLeadGLSL,SHORE,FOAM_COV,SHORE_GLSL,swellWarp,SWELL_WARP,ARR,AR,ARR_W,ARR_N,ARR_H,ARR_O,ARR_C,ARR_D,ARR_K,ARD,ARQ,ARB,ARC,arrK,arrWave,arrStep,arrAt,arrGLSL,arrFloor,RCH,RCH_O,RCH_D,WAY,wayBuild,waySea,wayRun,reachAt,waveH,waveFac,orbitAt,WAVE_GLSL,WAVE_DEP_GLSL,WSHD_GLSL,seaRoughGLSL,reachGLSL,WM_O,WAVES,player,fmRaw,WM_N,WM_T,WM_A,FM_SCALE,FM_DATA,WAVE_BRK,FX,tideAt,CLOCK_RATE,'+
  'win:(x,z)=>{WM_I0=Math.round(((x-WM_A)/WM_T-WM_N/2)/24)*24;WM_J0=Math.round(((z-WM_A)/WM_T-WM_N/2)/24)*24;WM_O[0]=WM_A+WM_I0*WM_T+WM_HALF;WM_O[1]=WM_A+WM_J0*WM_T+WM_HALF;return [WM_I0,WM_J0];},upload:()=>wmBlurN(0,WM_N,0,WM_N),V3,chunks,ckey,cellOf,CELL,HALF,FG1,set v(x){CHUNK_V=x;},set chop(x){SEA_CHOP=x;},get t(){return t;},set t(x){t=x;},get T(){return TIDE;},set T(x){TIDE=x;},set h(x){clockH=x;t=x/CLOCK_RATE;TIDE=tideAt(x);},get h(){return clockH;}};';
const tmp=path.join(require('os').tmpdir(),'tethys_arrive_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');process.env.PICK='1';
require('./stub.js');require(tmp);fs.unlinkSync(tmp);
const R=global.__r,A=R.ARR,N=R.ARR_N,h=R.ARR_H;let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++;},ms=()=>Number(process.hrtime.bigint())/1e6;
// ---------- a plane beach, by hand
{let eo=0,ek=0,ea=0,n=0;const slope=0.05,O=new Float32Array(N*N*8);
  for(const deg of [0,30,60])for(let s=0;s<4;s++){const w=R.WAVES[R.ARR_W[s]],a=Math.atan2(w.dz,w.dx)+deg*Math.PI/180,nx=Math.cos(a),nz=Math.sin(a),sn=w.k*Math.sin(deg*Math.PI/180),cs=Math.cos(deg*Math.PI/180),G={N,h,x0:-N*h/2,z0:-N*h/2,D:new Float32Array(N*N),land:new Uint8Array(N*N)},dep=(x,z)=>8-(x*nx+z*nz)*slope;
    for(let j=0,m=0;j<N;j++)for(let i=0;i<N;i++,m++){const d=dep(G.x0+i*h,G.z0+j*h);G.D[m]=Math.max(d,0.3);G.land[m]=d<-A.shal?1:0;}
    // Snell: along the beach nothing changes, so over the depth the phase is the integral of what is left of k across it; the energy goes as the ways' cosines
    const kn=d=>{const k=R.arrK(s,d);return Math.sqrt(k*k-sn*sn);},D0=200,Q=[0];for(let q=1;q<=20000;q++)Q.push(Q[q-1]+(kn(D0-q*0.01)-w.k*cs)*0.01/slope);const off=d=>Q[Math.round((D0-Math.min(Math.max(d,0),D0))/0.01)],kr=d=>Math.sqrt(cs/(kn(d)/R.arrK(s,d)));
    const edge=(m,x,z,p,q,o)=>{const d=dep(x,z);if(d<0||w.k*(w.dx*p+w.dz*q)+off(dep(x+p,z+q))-off(d)<=0)return false;o[0]=off(d);o[1]=kr(d)**2;};for(const _ of R.arrWave(G,s,edge,O));
    for(let j=24;j<N-24;j+=2)for(let i=24;i<N-24;i+=2){const m=j*N+i,d=dep(G.x0+i*h,G.z0+j*h);if(d<2||d>25)continue;n++;eo=Math.max(eo,Math.abs(O[m*8+s]-off(d)));const K=Math.min(Math.sqrt(A.wild+(1-A.wild)*kr(d)**2),A.max);ek=Math.max(ek,Math.abs(O[m*8+4+s]-K));
      const gx=w.k*w.dx+(O[(m+1)*8+s]-O[(m-1)*8+s])/(2*h),gz=w.k*w.dz+(O[(m+N)*8+s]-O[(m-N)*8+s])/(2*h),was=Math.asin(Math.min(1,Math.abs(gx*nz-gz*nx)/Math.hypot(gx,gz))),is=Math.asin(sn/R.arrK(s,d));ea=Math.max(ea,Math.abs(was-is)*180/Math.PI);}}
  ok(eo<0.6&&ek<0.09&&ea<3,`a plane beach, the four waves at 0, 30 and 60 degrees to it: the time within ${eo.toFixed(2)} rad of Snell's, the way within ${ea.toFixed(1)} degrees, the strength within ${ek.toFixed(3)} (${n} points from 25 m deep to 2)`);}
// ---------- a wall of land right across the way, two points thick: nothing comes over it but the swell of other quarters
{const G={N,h,x0:0,z0:0,D:new Float32Array(N*N).fill(60),land:new Uint8Array(N*N)},O=new Float32Array(N*N*8),w=R.WAVES[R.ARR_W[0]];for(let j=0;j<N;j++)for(let i=119;i<121;i++)G.land[j*N+i]=1;let a=0,b=0;
  for(const _ of R.arrWave(G,0,(m,x,z,p,q,o)=>{o[0]=0;o[1]=1;return p*w.dx+q*w.dz>0&&(x>121*h)===(w.dx<0);},O));for(let j=60;j<180;j+=4){a=Math.max(a,Math.abs(O[(j*N+(w.dx<0?160:80))*8+4]-1));b=Math.max(b,O[(j*N+(w.dx<0?80:160))*8+4]);}
  ok(a<0.02&&b<A.min+0.03,`a wall of land across the way: before it the open sea's strength to ${a.toFixed(3)}, behind it ${b.toFixed(2)} (the least is ${A.min})`);}
// ---------- a made coast where the trial is: a beach whose shore lies across the waves' way at a slant, a cape out from it, the sea deep past 200 m
const [PX,PZ]=A.at,W=R.WAVES[R.ARR_W[0]],CA=3.49+0.6,cx=Math.cos(CA),cz=Math.sin(CA); // cx, cz: straight up the beach, 34 degrees off the wind
const ground=(x,z)=>{const u=(x-PX)*cx+(z-PZ)*cz,v=-(x-PX)*cz+(z-PZ)*cx,cape=170*Math.exp(-(((v+60)/45)**2));let g=(u+cape-20+5*Math.sin(v*0.02))*0.045;if(g<-9)g=-9+(g+9)*4;return Math.min(Math.max(g,-300),30);};
{const F=R.FG1,s=R.CELL/(F-1),ci=R.cellOf(PX),cj=R.cellOf(PZ);for(let a=-4;a<=4;a++)for(let b=-3;b<=3;b++){const hf=new Float32Array(F*F),X=(ci+a)*R.CELL-R.HALF,Z=(cj+b)*R.CELL-R.HALF;for(let j=0;j<F;j++)for(let i=0;i<F;i++)hf[j*F+i]=ground(X+i*s,Z+j*s);R.chunks.set(R.ckey(ci+a,cj+b),{hf,i:ci+a,j:cj+b});}
  const [I,J]=R.win(PX,PZ),n=R.WM_N,i0=Math.round((PX-R.WM_A)/R.WM_T)-I,j0=Math.round((PZ-R.WM_A)/R.WM_T)-J; // the floor map's window, about the place
  for(let j=j0-160;j<j0+160;j++)for(let i=i0-160;i<i0+160;i++)R.fmRaw[j*n+i]=Math.min(Math.max(-ground(R.WM_A+(I+i+0.5)*R.WM_T,R.WM_A+(J+j+0.5)*R.WM_T)/R.FM_SCALE,0),1);R.upload();}
const go=(x,z)=>{R.player.pos.set(x,0,z);R.wayBuild(R.cellOf(x),R.cellOf(z),true);};
// a tide that stands: the clock at a turn, or the day's own
let hi=0;for(let q=0,b=-9;q<16;q+=0.05){const T=R.tideAt(4000+q);if(T>b){b=T;hi=4000+q;}}
R.h=hi-3.9;R.v=1;go(PX,PZ);const h0=[];for(let q=0;q<400;q++)h0.push(R.waveH(PX-400+(q*37)%800,PZ-400+(q*91)%800));
{const a=ms();R.arrStep(true);console.log(`         the first sea whole: ${(ms()-a).toFixed(0)} ms`);}
ok(R.AR.mode===1&&R.AR.m===1&&Math.abs(R.AR.k-(R.T/A.lv-R.AR.j))<1e-6,'the maps are there, two levels of the tide with the tide between them');
// ---------- square to the beach, weak behind the cape, and the open sea as it was
const phase=(x,z,s)=>{const w=R.WAVES[R.ARR_W[s]];R.arrAt(x,z);return (x*w.dx+z*w.dz)*w.k+R.ARD[s];};
{let q=0,was=0,is=0,worst=0;for(let v=60;v<260;v+=8)for(let s=0;s<4;s++){let u=-60;const at=u=>[PX+u*cx-v*cz,PZ+u*cz+v*cx];while(ground(...at(u))<R.T-1.6)u+=0.5;const [x,z]=at(u),e=4,w=R.WAVES[R.ARR_W[s]],gx=phase(x+e,z,s)-phase(x-e,z,s),gz=phase(x,z+e,s)-phase(x,z-e,s),nx=ground(x+e,z)-ground(x-e,z),nz=ground(x,z+e)-ground(x,z-e),
      an=(a,b)=>Math.acos(Math.min(1,(a*nx+b*nz)/Math.hypot(a,b)/Math.hypot(nx,nz)))*180/Math.PI,a=an(gx,gz);q++;was+=an(w.dx,w.dz);is+=a;worst=Math.max(worst,a);}
  ok(is/q<14&&is<was*0.5&&worst<25,`over 1.6 m of water the four waves run at ${(is/q).toFixed(0)} degrees to straight up the beach (${worst.toFixed(0)} at the most), and at ${(was/q).toFixed(0)} without the maps`);}
{const k=(u,v,s)=>{R.arrAt(PX+u*cx-v*cz,PZ+u*cz+v*cx);return R.ARQ[s];},w=R.WAVES[R.ARR_W[1]],side=-(-w.dx*cz+w.dz*cx)>0?1:-1;let f=0,b=0,n=0;for(let s=0;s<4;s++)for(let u=-150;u<-60;u+=15){n++;f+=k(u,-60+side*95,s);b+=k(u,-60-side*95,s);}
  ok(b/n<f/n*0.9&&f/n>0.8,`beside the cape the waves stand at ${(f/n).toFixed(2)} of the open sea's on the side they come to, and ${(b/n).toFixed(2)} behind it`);}
{let off=0,far=0,d=0,near=0;const o=new Float32Array(3);for(let q=0;q<4000;q++){const a=q*2.399,r=Math.sqrt(q/4000)*1300,x=PX+r*Math.cos(a),z=PZ+r*Math.sin(a),m=R.arrAt(x,z);if(r>A.band[1]&&m!==0)far++;if(m===1&&ground(x,z)<-140&&((x-PX)*cx+(z-PZ)*cz)<-260){d++;for(let s=0;s<4;s++)off=Math.max(off,Math.abs(R.ARD[s]));}if(m===1)near++;}
  ok(!far&&near>200,`nothing of it past ${A.band[1]} m from the player`);const before=[],after=[];for(let q=0;q<400;q++){const x=PX-400+(q*37)%800,z=PZ-400+(q*91)%800;after.push(R.waveH(x,z));}R.FX.arrive=false;R.arrStep(true);for(let q=0;q<400;q++)before.push(R.waveH(PX-400+(q*37)%800,PZ-400+(q*91)%800));R.FX.arrive=true;
  ok(before.every((v,i)=>v===h0[i])&&after.some((v,i)=>Math.abs(v-h0[i])>0.05),'and with it off the sea is what it was, to the bit');R.arrStep(true);}
// ---------- nothing jumps
let P=[];const round=(X,Z)=>{P=[];for(let q=0;P.length<240;q++){const a=q*2.399,r=Math.sqrt((q%997)/997)*(A.band[0]-10),x=X+r*Math.cos(a),z=Z+r*Math.sin(a);if(ground(x,z)<R.T+0.4)P.push([x,z]);}};round(PX,PZ);
const shot=()=>{const o=new Float32Array(P.length*8);P.forEach((p,i)=>{const m=R.arrAt(p[0],p[1])>0.9999;for(let s=0;s<4;s++){o[i*8+s]=m?R.ARD[s]:NaN;o[i*8+4+s]=m?R.ARQ[s]:NaN;}});return o;};
const follow=(frames,dt,each)=>{let a=shot(),mo=0,mk=0,top=0,sum=0,n0=R.AR.n,md={};for(let f=0;f<frames;f++){R.h=R.h+dt*R.CLOCK_RATE;if(each)each(f);const c=ms();R.arrStep(false);const e=ms()-c;sum+=e;top=Math.max(top,e);md[R.AR.mode]=1;const b=shot();for(let i=0;i<b.length;i++){const d=Math.abs(b[i]-a[i]);if(!(d>=0))continue;if(i%8<4)mo=Math.max(mo,d);else mk=Math.max(mk,d);}a=b;}return {mo,mk,top,sum,puts:R.AR.n-n0,md};};
{const T0=R.T,q=follow(2400,1/6),T1=R.T; // 400 s of the tide's quickest, at six looks a second
  ok(q.puts>=8&&q.mo<0.12&&q.mk<0.02,`the tide from ${T0.toFixed(1)} m to ${T1.toFixed(1)}: ${q.puts} levels gone through, and no wave's place moves by more than ${q.mo.toFixed(3)} rad between two looks 1/6 s apart, nor its strength by ${q.mk.toFixed(3)} (the waves themselves go ${(R.WAVES[0].w/6).toFixed(2)})`);
  R.h=hi-0.25;R.AR.job=null;R.arrStep(true);const t=follow(2400,1/6);ok(t.mo<0.06&&t.mk<0.01,`and as it turns: ${t.mo.toFixed(3)} rad, ${t.mk.toFixed(3)}`);}
{R.h=hi-3.9;const x0=(R.cellOf(PX)+0.5)*R.CELL-R.HALF+R.CELL/2;go(x0-6,PZ);R.arrStep(true);const a=R.AR.x0;let slid=false;round(x0+40,PZ);const q=follow(1100,1/60,f=>{const x=x0-6+f*0.1;R.player.pos.x=x;R.wayBuild(R.cellOf(x),R.cellOf(PZ),false);slid=slid||R.AR.mode===2;});
  ok(R.AR.x0!==a&&slid&&R.AR.mode===1&&q.mo<0.15&&q.mk<0.03,`the player over a cell's border, at 6 m/s: the map moves on by ${(R.AR.x0-a).toFixed(0)} m, and no wave's place moves by more than ${q.mo.toFixed(3)} rad a frame, nor its strength by ${q.mk.toFixed(3)}`);
  console.log(`         a new map in slices: the dearest frame ${q.top.toFixed(1)} ms, ${(q.sum/1100).toFixed(2)} ms a frame over the walk`);}
// ---------- a wave's run up the beach, by its own time
{go(PX,PZ);R.v=2;R.wayBuild(R.cellOf(PX),R.cellOf(PZ),true);const M=()=>R.WAY.m,K=R.RCH,n=K.N,st=R.CELL/K.n,o=new Float32Array(3);
  for(const [chop,name] of [[1,'the trades'],[2,'a gale']]){R.chop=chop;let orph=0,wet=0,run=0,lo=9,hiR=0;for(const hh of [hi-3.9,hi-7.8]){R.h=hh;R.AR.job=null;R.arrStep(true);const H=M().H,S=M().S,E=M().E;for(let q=0;q<8;q++){R.t=R.t+1.35;R.AR.rev++;const w=new Uint8Array(n*n),L=[];
      for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){if(H[k]<=K.lo){w[k]=1;L.push(k);continue;}if(H[k]>=K.hi)continue;o[0]=Math.max(H[k],K.enc[0]);o[1]=S[k];o[2]=E[k];w[k]=R.waySea(M().x0+i*st,M().z0+j*st,o,1).wet?1:0;if(w[k]&&S[k]>R.T+0.03)run++;}
      const f=new Uint8Array(n*n);for(let j=0;j<n;j++)for(const i of [0,n-1])for(const k of [j*n+i,i*n+j])if(w[k])L.push(k);for(const k of L)f[k]=1;while(L.length){const k=L.pop(),i=k%n,j=(k-i)/n;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const x=i+a,y=j+b;if(x<0||y<0||x>=n||y>=n)continue;const m=y*n+x;if(w[m]&&!f[m]){f[m]=1;L.push(m);}}}
      for(let k=0;k<n*n;k++)if(w[k]&&H[k]>K.lo){wet++;if(!f[k])orph++;}const y=R.wayRun(PX+60*cx,PZ+60*cz,1);lo=Math.min(lo,y);hiR=Math.max(hiR,y);}}
    ok(orph<=wet*1e-4&&run>200&&hiR>lo*3,`in ${name}: ${orph} of ${wet} wet points have no wet way back to the sea; the run goes from ${lo.toFixed(2)} m to ${hiR.toFixed(2)}`);}
  R.chop=1;}
// ---------- the shaders' sea is the physics'
{const half=u=>{const e=u>>10&31,f=u&1023,s=u>>15?-1:1;return s*(e?(1+f/1024)*2**(e-15):f*2**-24);},tex=(D,w,hh,c)=>(u,v)=>{const x=u*w-0.5,y=v*hh-0.5,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,o=[0,0,0,0],q=(z,m)=>Math.min(Math.max(z,0),m-1);for(let k=0;k<4;k++)for(const [p,r,g] of [[0,0,(1-a)*(1-b)],[1,0,a*(1-b)],[0,1,(1-a)*b],[1,1,a*b]])o[k]+=g*c(D[(q(j+r,hh)*w+q(i+p,w))*4+k]);return o;};
  R.h=hi-3.3;R.AR.job=null;go(PX,PZ);R.arrStep(true);const U={uArrO:[...R.ARR_O],uArrC:[...R.ARR_C]},s=GL.run('#define X\n'+R.arrGLSL(),U,{uArr:tex(R.ARR_D,N,N*9,half)});let e=0,k=0,n=0,m1=0,b=0;
  for(let q=0;q<3000;q++){const a=q*2.399,d=Math.sqrt(q/3000)*(A.band[1]+30),x=PX+d*Math.cos(a),z=PZ+d*Math.sin(a),m=R.arrAt(x,z);s.set('arrP',[1e9,1e9]);s.call('arrRead',[x,z]);const D=s.get('arrD'),K=s.get('arrK'),B=s.get('arrB');m1=Math.max(m1,Math.abs(s.get('arrM')-m));if(!m)continue;n++;for(let i=0;i<4;i++){const y=(D[i]-R.ARD[i])/(2*Math.PI);e=Math.max(e,Math.abs(y-Math.round(y))*2*Math.PI);b=Math.max(b,Math.abs(B[i]-R.ARB[i]));k=Math.max(k,Math.abs(K[i]-R.ARQ[i]));}k=Math.max(k,Math.abs(s.get('arrS')-R.ARC.s));
    }
  ok(n>1500&&e<0.03&&k<2e-3&&b<5e-3&&m1<1e-6,`the shaders read the same maps: the waves' places within ${e.toFixed(3)} rad, their strengths within ${k.toExponential(1)} (${n} points)`);
  // and the whole of the water's height, as the surface's vertices have it, against waveH (early in the game, for the same reason)
  const V={...U,uTime:0,uWmO:[...R.WM_O],uReachO:[...R.RCH_O],uChop:1},g=GL.run('#define X\n'+R.WAVE_DEP_GLSL+R.WAVE_GLSL+R.reachGLSL('seaReach','uChop'),V,{uArr:tex(R.ARR_D,N,N*9,half),uReach:tex(R.RCH_D,R.RCH.N,R.RCH.N,half),uFloorMap:tex(R.FM_DATA,R.WM_N,R.WM_N,v=>v/255)});let w=0,c=0,mx=0;
  for(const chop of [1,1.8]){R.chop=chop;g.set('uChop',chop);for(let q=0;q<700;q++){const a=q*2.399,d=Math.sqrt(q/700)*(A.band[1]+30),x=PX+d*Math.cos(a),z=PZ+d*Math.sin(a);R.t=300+q*0.37;R.AR.rev++;const dw=g.call('waveDep',[x,z],R.T),rc=g.call('seaReach',[x,z],R.T,R.t,dw);if(rc[2]<0.5)continue;const v=R.T+g.call('waveH',[x,z],R.t,0,[rc[0],dw[1]])+rc[1],b=R.waveH(x,z);c++;w=Math.max(w,Math.abs(v-b));mx=Math.max(mx,Math.abs(b-R.T));}}
  R.chop=1;ok(c>600&&w<0.02&&mx>0.4,`and the water as the surface draws it is the water the bodies are in: within ${(w*1000).toFixed(1)} mm at ${c} points, in the trades and in a gale (the waves up to ${mx.toFixed(1)} m)`);
{ // and its slope, which is what the light is on: seaRough's against the drawn water's own, a side at a time. Of the plane wave's slope instead (v11.NNN's first try) the crests came in to the beach and shone as if they did not
  R.t=300;R.AR.rev++;const V={uArrO:[...R.ARR_O],uArrC:[...R.ARR_C],uChop:0},T={uArr:tex(R.ARR_D,N,N*9,half)},g=GL.run('#define X\n'+R.WAVE_GLSL+R.WSHD_GLSL+R.seaRoughGLSL('seaRough','uChop'),V,T),H=(x,z,t,dw)=>g.call('waveH',[x,z],t,0,dw),h2=0.4;let e=0,s=0,f=0,n=0;
  for(let q=0;q<900;q++){const a=q*2.399,d=Math.sqrt(q/900)*(A.band[0]-20),x=PX+d*Math.cos(a),z=PZ+d*Math.sin(a),D=R.T-ground(x,z),tt=300+q*0.41;if(D<1.5||D>20)continue;const dw=[D,0],v=g.call('seaRough',[x,z],tt,1e4,dw),gx=(H(x+h2,z,tt,dw)-H(x-h2,z,tt,dw))/(2*h2),gz=(H(x,z+h2,tt,dw)-H(x,z-h2,tt,dw))/(2*h2);n++;e+=(v[0]-gx)**2+(v[1]-gz)**2;s+=gx*gx+gz*gz;if(!(g.get('arrM')>0))f++;}
  ok(n>200&&f===0&&Math.sqrt(e/s)<0.25,`the light is on the water's own slope: off it by ${(100*Math.sqrt(e/s)).toFixed(0)}% of the slope, over ${n} points 1.5 to 20 m deep`);}
}
// ---------- the foam a crest leaves: whole at its front, then lace, then streaks with the water through them, then gone. In single floats and at the coast it is tried on, 42 km from the world's middle: there the first try's streaks were a grid of dots (the hash's sine of tens of millions)
{const src=R.SHORE_GLSL,pick=r=>src.match(r)[0],ws=[R.ARR_W[3],R.ARR_W[0]].map(i=>R.WAVES[i]),F=R.ARR.foam,T=w=>2*Math.PI/w.w;GL.single(true);
  const g=GL.run('#define X\n'+R.arrGLSL()+pick(/float shHash\([^\n]*/)+'\n'+pick(/float shNoise\([^\n]*/)+'\n'+R.arrLeadGLSL(),{uArrO:[0,0,0,0],uArrC:[0,0,0,0]},{uArr:()=>[0,0,0,0]});g.set('arrD',[0,0,0,0]);
  const B=[[0,0.15],[0.4,0.8],[0.9,1.5],[1.6,2.3],[F.s+0.1,99]].map(b=>({b,n:0,c:0,k:0}));let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,fr=Math.fround;
  for(let q=0;q<9000;q++){const x=fr(-39880+300*(rnd()-0.5)),z=fr(-14438+300*(rnd()-0.5)),t=fr(100+rnd()*40),ag=ws.map(w=>{const y=(Math.PI/2-((x*w.dx+z*w.dz+(w.sw||0)*R.swellWarp(x,z,R.SWELL_WARP))*w.k-w.w*t+w.ph))/(2*Math.PI);return (y-Math.floor(y))*T(w);}),a=Math.min(...ag);if(ws.some((w,i)=>T(w)-ag[i]<0.1))continue; // the front's own soft edge, just before it comes
    const o=B.find(v=>a>=v.b[0]&&a<v.b[1]);if(!o)continue;const v=g.call('arrLead',[x,z],t,1,0.8,0.02,1)*R.SHORE.k,k=Math.max(0,(v-R.FOAM_COV[0])/(R.FOAM_COV[1]-R.FOAM_COV[0]));o.n++;o.k+=k;if(k>0.04)o.c++;}
  GL.single(false);const c=B.map(v=>v.c/v.n),m=B.map(v=>v.c?v.k/v.c:0);
  ok(B.every(v=>v.n>300)&&c[0]>0.8&&m[0]>0.85&&c[1]<c[0]&&m[1]<m[0]&&m[2]<m[1]&&m[2]<0.5&&c[3]>0.15&&c[3]<0.6&&m[3]<0.35&&c[4]===0,'the foam behind a crest, by the seconds since it: '+B.map((v,i)=>v.b[0]+(v.b[1]<99?'-'+v.b[1]:' on')+' s '+Math.round(100*c[i])+'% covered, '+Math.round(100*m[i])+'% white').join('; '));}
console.log(bad?'arrive: '+bad+' FAILED':'arrive: ok');process.exit(bad?1:0);
