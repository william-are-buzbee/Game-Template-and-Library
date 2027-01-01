// straining.js — what lives on plankton takes it where you can see it (v11.497, EATING.md §5). The person, 31 December 2026: "This includes filter feeders, no clouds of food can
// disappear, they must actually get the plankton the way they can and put it in their mouths visually".
// The food is the plankton that is drawn already (PLANKTON.md §10): a swarm is points of the marine snow. To v11.487 a feeder circled in the cloud and points of it went out, one by one, anywhere
// in it. Now a point near what does the catching is drawn towards it, caught on it, carried down it to the mouth and gone inside; the points that are left are those it has not had, so
// the water behind it is clearer. How much it eats is the rules' and unchanged (creatures_ai.js filterIntake): a cloud shows the share of its points its flesh leaves, and the ones that go are the
// ones that were eaten. Only what is seen, near the camera, once a frame (atmosphere.js updatePlankton): Math.random is its own, and the sim reads nothing of it
const STR={n:4,see:80, // how many at once are followed, the nearest for their size; and how near (m)
  ahead:2.4,side:1.5, // how far ahead of the net and out from it the water is drawn in (× its half width)
  pull:[1.5,1.0], // m/s: the way in, along it and from the side
  near:0.24,least:0.3, // how near an arm a point is caught (× the net's half width; m at least)
  clump:1.15,solid:1.6, // how large a speck looks on the net (SW_FINE in the water), and how far from see-through (0.85)
  last:9, // s it has for that
  into:0.28, // s a speck takes to go in at the least: a small body's went from all there to gone between two frames (v11.NNN: the ram's)
  gap:0.45, // s between two such looks round for feeders
  meet:[1.2,3.2], // s ahead of the net, by the way it is going, that they come in
  lead:0.75, // the share of a cloud's new points that come in ahead of a feeder
  turn:0.12, // the share of a fed cloud's points behind the feeder that thin out in a second, and come in again ahead: the water behind it clears
  slack:0.3, // how far what is seen may lag behind what is eaten (a share of the block) before points thin out by themselves
  pick:[1.3,18]}; // m a small fish of a school takes a grain from, and how near the camera
// How each kind of net is emptied. arms: a web of arms, an arm at a time drawn down to the beak; combs: two long combs, one and then the other folded back under the head (creatures_spec.js, the combs' anim: st.w0, st.w1);
// rake: a comb set over the mouth, drawn off by what is round it; ring: a mouth held open like a hoop, shut on what has gathered in it. wait: s between two; slide: s from the tip to the mouth; into: s from there to inside it; full, hold: it is emptied when it has this many on it, or has had any for this long
// The large ones are slow about it and wait till there is a row to be had: full is for a net three metres across, less for a smaller, and a body of seven metres takes the times as they are, a small one less (S.tk). row: what gathers on it is to be seen as a row, solid
const NETS={arms:{wait:9,slide:4.4,into:0.5,full:70,hold:11,all:true,row:true},combs:{wait:5.6,slide:3.4,into:0.55,full:20,hold:9,row:true},rake:{wait:0.8,slide:0.5,into:0.3,full:2,hold:2},ring:{wait:3,slide:0.55,into:0.5,full:5,hold:5}};
const STRS=[];for(let i=0;i<STR.n;i++)STRS.push({o:null,by:'',k:0,snow:false,n:0,A:new Float32Array(26*15),x:0,y:0,z:0,fx:0,fy:0,fz:1,mx:0,my:0,mz:0,R:1,arm:0,wait:0,load:new Uint16Array(26),go:new Float32Array(26),D:new Float32Array(26*3),tk:1,gulp:0,s:1,end:0,held:0,ra:1,rs:1,lim:1,c:1,vx:0,vy:0,vz:0,old:0}); // A: five places along each arm, root to tip, in the world; x..: the middle of the net; m: the mouth; load: what is on each arm; go: s since that arm began to be emptied (0 not); D: the way a tooth hangs from it, its length; tk: how long it takes about things
let strN=0,strT=0;const strNear=[];
// what a body strains with: the part that sieves, or the web of a ringmouth's arms. By its spec, found once
const NETOF=new WeakMap();
function netOf(o){const b=o.b,sp=b&&b.built?specOf(o):null;if(!sp)return null;let N=NETOF.get(b);if(N!==undefined)return N;N=null;let f=null;try{f=fillSpec(sp);}catch(e){f=null;}
  if(f)f.parts.forEach((p,k)=>{if(N&&N.by!=='rake')return;const r=b.built[k];if(!r)return;if(p.kind==='weapon'&&p.style==='combs')N={by:'combs',k:k,p:p,at:r.nodes.filter(n=>n.children&&n.children.length),seg:combLine(p,f),teeth:Math.max(2,Math.round(p.n)*Math.round(p.teeth))};else if(p.kind==='arms'&&(p.style==='net'||p.sieve)&&r.rig)N={by:'arms',k:k,p:p};else if(p.kind==='mouth'&&p.sieve)N={by:'ring',k:k,p:p};else if(p.kind==='comb'&&p.sieve)N={by:'rake',k:k,p:p};});
  NETOF.set(b,N);return N;}
// a comb's middle line, five places from its root, as the kit built it (creatures_spec.js, weapon 'combs'), for the right side: the left is its mirror
function combLine(p,f){const ns=Math.max(1,Math.round(p.n)),H=[[0,0,0]];let q=[0,0,0],d=V3(0.4,-0.12,1).normalize();for(let i=0;i<ns;i++){const L=p.seg*(p.len||1);q=[q[0]+d.x*L,q[1]+d.y*L,q[2]+d.z*L];H.push(q);d=V3(d.x*0.7,d.y-0.28,d.z*0.85).normalize();}
  const out=[];for(let i=0;i<5;i++){const u=i/4*ns,k=Math.min(ns-1,Math.floor(u)),v=u-k;out.push([lerp(H[k][0],H[k+1][0],v),lerp(H[k][1],H[k+1][1],v)-p.tl*0.45,lerp(H[k][2],H[k+1][2],v)]);}return out;} // in the middle of its teeth, not on its spine
const SM4=new THREE.Matrix4(),SV=V3();
// where the net is this frame
function netFill(S){const o=S.o,N=netOf(o),b=o.b,g=o.g,s=g.scale.x,A=S.A;g.position.copy(o.pos);g.updateMatrix();const e=g.matrix.elements;mouthOf(o,SV);S.mx=SV.x;S.my=SV.y;S.mz=SV.z;S.fx=BM.x;S.fy=BM.y;S.fz=BM.z;S.s=s;let n=0;
  {const z=o.def?o.def.size:2;S.ra=S.R*STR.ahead+z*0.3;S.rs=S.R*STR.side+z*0.2;S.lim=Math.max(STR.least,S.R*STR.near,Math.min(0.5,z*0.12));S.c=z<1.5?0.6:S.R<1.5?1.6:1;S.tk=clamp(Math.sqrt(z/7),0.35,1.2);} // how far it draws the water in goes by the body as well: the ram is seven metres behind a comb of one and a half
  if(S.by==='arms'){const C=b.built[N.k].rig.chains;for(const q of C){if(n>=26)break;if(q.gone)continue;const P=q.pts;for(let i=0;i<5;i++){const u=i/4*q.n,k=Math.min(q.n-1,Math.floor(u)),v=u-k,j=n*15+i*3;for(let c=0;c<3;c++)A[j+c]=P[k*3+c]+(P[k*3+3+c]-P[k*3+c])*v;}n++;}}
  else if(S.by==='combs'){for(const C of N.at){const m=placeIn(C,g,SM4),sx=C.position.x<0?-1:1;for(let i=0;i<5;i++){const L=N.seg[i],x=L[0]*sx,y=L[1],z=L[2],a=m[0]*x+m[4]*y+m[8]*z+m[12],c=m[1]*x+m[5]*y+m[9]*z+m[13],d=m[2]*x+m[6]*y+m[10]*z+m[14],j=n*15+i*3;A[j]=e[0]*a+e[4]*c+e[8]*d+e[12];A[j+1]=e[1]*a+e[5]*c+e[9]*d+e[13];A[j+2]=e[2]*a+e[6]*c+e[10]*d+e[14];}{const l=-N.p.tl*0.8,a=m[4]*l,c=m[5]*l,d=m[6]*l,j=n*3;S.D[j]=e[0]*a+e[4]*c+e[8]*d;S.D[j+1]=e[1]*a+e[5]*c+e[9]*d;S.D[j+2]=e[2]*a+e[6]*c+e[10]*d;}n++;}}
  else if(S.by==='rake'){const p=N.p;for(const sx of [1,-1]){for(let i=0;i<5;i++){const a=sx*p.w*0.5*i/4,c=p.y+0.1*p.len,d=p.z+p.len*0.7,j=n*15+i*3;A[j]=e[0]*a+e[4]*c+e[8]*d+e[12];A[j+1]=e[1]*a+e[5]*c+e[9]*d+e[13];A[j+2]=e[2]*a+e[6]*c+e[10]*d+e[14];}n++;}}
  S.n=n;if(S.by==='ring'||n===0){S.R=Math.max(gapeOf(o),0.2);S.x=S.mx+S.fx*S.R*0.3;S.y=S.my+S.fy*S.R*0.3;S.z=S.mz+S.fz*S.R*0.3;return;}
  let x=0,y=0,z=0;for(let a=0;a<n;a++)for(let i=1;i<5;i++){x+=A[a*15+i*3];y+=A[a*15+i*3+1];z+=A[a*15+i*3+2];}const q=n*4;x/=q;y/=q;z/=q;let R=0;for(let a=0;a<n;a++){const j=a*15+12;R=Math.max(R,len3(A[j]-x,A[j+1]-y,A[j+2]-z));}S.x=x;S.y=y;S.z=z;S.R=Math.max(R,0.25);}
// is it at it: in the cloud it seeks, hungry; one that lives on what sinks always is
function strains(o){const sw=o.sw;if(!sw||!sw.alive)return false;if(o!==player&&o.state!=='filter'&&o.def.role!=='boid')return false;const R=swarmR(sw)+3;return o.hunger>0.002&&o.pos.distanceTo(sw.pos)<R;}
function strainPick(){const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;strNear.length=0;
  const add=o=>{const N=netOf(o);if(!N)return;const snow=N.by==='arms'&&!(o.def&&o.def.filter>0)&&o!==player;if(!snow&&!strains(o))return;const s=o.def?o.def.size:2,d=len3(o.pos.x-cx,o.pos.y-cy,o.pos.z-cz);strNear.push({o:o,w:d-Math.min(s,10)*1.5,snow:snow,by:N.by,k:N.k});};
  for(const c of creatures){if(!c.alive||c.lod!==0||!c.g.visible)continue;const d=c.def;if(!(d.filter>0)&&c.kind!=='pall')continue;if(Math.abs(c.pos.x-cx)>STR.see||Math.abs(c.pos.z-cz)>STR.see)continue;add(c);}
  if(mode==='play'&&!player.dead&&player.b&&player.sw&&eaterK(player).filter>0)add(player);
  strNear.sort((a,b)=>a.w-b.w);strNear.length=Math.min(strNear.length,STR.n);
  for(const S of STRS){if(!S.o)continue;if(strNear.some(q=>q.o===S.o)){S.end=0;continue;}let on=0;const j=STRS.indexOf(S);for(let i=0;i<PNL&&!on;i++)if((stS[i]===2||stS[i]===3)&&stO[i]===j)on=1;S.end+=STR.gap;if(!on&&S.gulp<=0&&S.end>STR.gap||S.end>STR.last)strainDrop(S);} // one that is full, or has left the cloud, first puts away what is on its net
  for(const q of strNear){if(STRS.some(S=>S.o===q.o))continue;const S=STRS.find(S=>!S.o);if(!S)break;S.o=q.o;S.by=q.by;S.k=q.k;S.snow=q.snow;S.arm=0;S.wait=1;S.gulp=0;S.end=0;S.held=0;S.old=0;S.load.fill(0);S.go.fill(0);}
  strN=0;for(const S of STRS)if(S.o)strN++;for(let k=0;k<SN_SWB;k++)swFed[k]=swAt[k]?STRS.findIndex(S=>S.o&&!S.snow&&S.end===0&&S.o.sw===swAt[k])+1:0;}
function strainDrop(S){const st=S.o.st;if(st){st.w0=0;st.w1=0;}S.o=null;const j=STRS.indexOf(S);for(let i=0;i<PNL;i++)if((stS[i]===2||stS[i]===3)&&stO[i]===j){if(i<PN_SN){stS[i]=0;ps[i*2+1]=Math.min(ps[i*2+1],stW[i]);}else{stS[i]=5;stT[i]=1.8*clamp(ps[i*2+1]/0.85,0,1);}}} // what it had caught it lets go
// a point of the snow: 0 free; 2 on a net; 3 on its way in; 4 eaten, or the share its cloud has lost; 5 coming into the cloud; 6 thinning out
const stS=new Uint8Array(PN),stO=new Uint8Array(PN),stA=new Uint8Array(PN),stU=new Float32Array(PN),stT=new Float32Array(PN),stX=new Float32Array(PN*3),stW=new Float32Array(PN),swLive=new Int16Array(SN_SWB),swCnt=new Int16Array(SN_SWB),swGo=new Int16Array(SN_SWB),swSeen=new Int16Array(SN_SWB),swFed=new Uint8Array(SN_SWB);stS.fill(4,Q.snow);for(let i=Q.snow;i<PN;i++)ps[i*2+1]=0; /* the reserve: there is nothing to be seen of it till a cloud is fed in */ // of each block, last frame: the points drawn, and those of them that are not on their way out (swLive); swGo is this frame's count of the ones that are
// once a frame, before the points
function strainFrame(dt){strT-=dt;if(strT<=0){strT=STR.gap;strainPick();}for(let k=0;k<SN_SWB;k++){swLive[k]=swCnt[k]-swGo[k];swSeen[k]=swCnt[k];swCnt[k]=swGo[k]=0;}if(!strN)return;
  for(const S of STRS){const o=S.o;if(!o)continue;if(o.gone||!o.g||o!==player&&!o.alive){strainDrop(S);strN--;continue;}const x0=S.x,y0=S.y,z0=S.z;netFill(S);if(S.old&&dt>0){const k=Math.min(1,2.5*dt)/dt,j=Math.min(1,2.5*dt);S.vx+=(S.x-x0)*k-S.vx*j;S.vy+=(S.y-y0)*k-S.vy*j;S.vz+=(S.z-z0)*k-S.vz*j;}else{S.vx=S.vy=S.vz=0;S.old=1;} // how the net itself goes: a mouth on a long body swings faster than the body swims
    const N=NETS[S.by],ring=S.by==='ring',T=N.slide*S.tk;
    // one arm after another, those with something on them, is drawn down to the mouth
    S.wait-=dt;if(S.wait<=0){let a=-1;const n=ring?1:S.n;for(let q=1;q<=n;q++){const k=(S.arm+q)%n;if(S.go[k]===0&&S.load[k]>(a<0?0:S.load[a]))a=k;}if(a>=0)S.held+=dt+0.1;else S.held=0;let on=a>=0?S.load[a]:0;if(N.all){on=0;for(let k=0;k<n;k++)on+=S.load[k];}if(a>=0&&(on>=Math.max(2,N.full*clamp(S.R/3,0.15,1.2)*(Q.tier==='low'?0.6:1))||S.held>N.hold*S.tk||S.end>0)){if(N.all)for(let k=0;k<n;k++)S.go[k]=1e-4;else S.go[a]=1e-4;S.arm=a;S.held=0;S.wait=N.wait*S.tk*(0.9+Math.random()*0.2);}else S.wait=0.1;}
    for(let a=0;a<26;a++){if(S.go[a]>0){S.go[a]+=dt;if(S.go[a]>T*1.5)S.go[a]=0;}S.load[a]=0;}
    if(S.gulp>0)S.gulp-=dt;const st=o.st;if(st&&o!==player){if(ring){const u=S.go[0]/T;if(S.go[0]>0)st.strike=Math.min(st.strike,1-0.85*smooth(0,0.45,u)*(1-smooth(0.9,1.5,u)));}else if(S.gulp>0)st.strike=Math.max(st.strike,0.6*Math.sin(clamp(S.gulp/0.3,0,1)*Math.PI));}
    if(st&&S.by==='combs')for(let a=0;a<2;a++){const u=S.go[a]/T,w=S.go[a]>0?smooth(0,0.45,u)*(1-smooth(1,1.5,u)):0;if(a)st.w1=w;else st.w0=w;}
    else if(st&&N.all){const u=S.go[0]/T;st.w0=S.go[0]>0?smooth(0,0.5,u)*(1-smooth(0.95,1.5,u)):0;}}}
// the place u along an arm
function netAt(S,a,u,out){const f=clamp(u,0,1)*4,k=Math.min(3,Math.floor(f)),v=f-k,j=a*15+k*3,A=S.A;out.set(A[j]+(A[j+3]-A[j])*v,A[j+1]+(A[j+4]-A[j+1])*v,A[j+2]+(A[j+5]-A[j+2])*v);return out;}
// a free point near a net: drawn in, or caught. True if it is caught
function strainAt(i,x,y,z,sw,dt){for(let j=0;j<STR.n;j++){const S=STRS[j];if(!S.o||S.end>0||(sw?S.snow||S.o.sw!==sw:!S.snow))continue;const dx=x-S.x,dy=y-S.y,dz=z-S.z,R=S.R,al=dx*S.fx+dy*S.fy+dz*S.fz;if(al<-R*0.8||al>S.ra)continue;const rx=dx-al*S.fx,ry=dy-al*S.fy,rz=dz-al*S.fz,r=len3(rx,ry,rz);if(r>S.rs)continue;
    if(ps[i*2+1]<0.1)continue;if(S.by==='ring'){if(S.go[0]===0&&r<R*0.95&&al<R*0.45&&al>-R*0.6){caught(i,S,j,0,1,x,y,z);return true;}}
    else{const A=S.A,lim=S.lim;let b=lim*lim,arm=-1,at=0;for(let a=0;a<S.n;a++)if(S.go[a]===0)for(let k=1;k<5;k++){const q=a*15+k*3,ax=A[q]-x,ay=A[q+1]-y,az=A[q+2]-z,d=ax*ax+ay*ay+az*az;if(d<b){b=d;arm=a;at=k;}}if(arm>=0){caught(i,S,j,arm,(S.by==='arms'?at-Math.random()*2.6:at-0.4+Math.random()*0.8)/4,x,y,z);return true;}}
    const k=(1-Math.max(0,al)/S.ra)*(1-r/S.rs),c=S.c,v=STR.pull[0]*c*k*(al>0?1:0.3)*dt,w=STR.pull[1]*c*k*(r>R*0.35?1:0)*dt/(r||1);pp[i*3]=x-S.fx*v-rx*w;pp[i*3+1]=y-S.fy*v-ry*w;pp[i*3+2]=z-S.fz*v-rz*w;return false;}return false;}
function caught(i,S,j,a,u,x,y,z){stS[i]=2;snL[i]=i; /* a chain's (atmosphere.js) is its own now, or its leader's end would take it off the net */ stO[i]=j;stA[i]=a;stU[i]=clamp(u,0.12,1);stT[i]=0;stW[i]=ps[i*2+1];S.load[a]++;const s=S.R*0.05;stX[i*3]=(Math.random()-0.5)*s;stX[i*3+1]=(Math.random()-0.5)*s;stX[i*3+2]=(Math.random()-0.5)*s;if(S.by==='combs'){const n=netOf(S.o).teeth;stU[i]=(Math.min(n-1,Math.floor(stU[i]*n))+0.5)/n;stX[i*3]=Math.random()-0.5;} /* on a tooth, somewhere down it */ if(S.by==='ring'){const dx=x-S.x,dy=y-S.y,dz=z-S.z,al=dx*S.fx+dy*S.fy+dz*S.fz;stX[i*3]=(dx-al*S.fx)*0.7;stX[i*3+1]=(dy-al*S.fy)*0.7;stX[i*3+2]=(dz-al*S.fz)*0.7;}pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z;}
// a frame of a point that is caught: it rides the net, goes down its arm when the arm's turn comes, and in at the mouth, getting smaller. True when it has gone in
function strainRide(i,dt){const S=STRS[stO[i]];if(!S.o){stS[i]=0;return false;}const N=NETS[S.by],a=stA[i],T=N.slide*S.tk;stT[i]+=dt;let k=1-Math.exp(-7*Math.min(stT[i]*2,1)*dt);
  if(stS[i]===2){if(S.by==='ring'){SV.set(S.x+stX[i*3]-S.fx*S.R*0.35,S.y+stX[i*3+1]-S.fy*S.R*0.35,S.z+stX[i*3+2]-S.fz*S.R*0.35);if(S.go[0]>T*0.35){stS[i]=3;stT[i]=0;}S.load[0]++;}
    else{const u=S.go[a]/T,w=S.go[a]>0?stU[i]*(1-smooth(0.38,0.94,u)):stU[i];netAt(S,a,w,SV);if(S.by==='combs'){const h=stX[i*3],q=a*3;SV.x+=S.D[q]*h;SV.y+=S.D[q+1]*h;SV.z+=S.D[q+2]*h;}else{SV.x+=stX[i*3];SV.y+=stX[i*3+1];SV.z+=stX[i*3+2];} /* it comes in on the comb, the row still on it, and is drawn along it at the mouth */ if(S.go[a]>0){k=Math.max(k,1-Math.exp(-14*dt));if(u>0.92||S.go[a]>0&&w<0.1){stS[i]=3;stT[i]=0;if(S.gulp<=0)S.gulp=0.3;}}else S.load[a]++;}
    if(stT[i]>20&&S.go[a]===0)S.wait=Math.min(S.wait,0);}
  else{const h=S.s*(S.by==='ring'?0.5:0.12),into=Math.max(N.into*S.tk,STR.into),v=stT[i]/into,u=smooth(0,0.9,v);SV.set(S.mx-S.fx*h*u,S.my-S.fy*h*u,S.mz-S.fz*h*u);k=1-Math.exp(-(4+18*v)*dt*0.36/into*1.5);ps[i*2+1]=Math.min(ps[i*2+1],(i<PN_SN?stW[i]:N.row?STR.solid:0.95)*(1-smooth(N.row?0.5:0.6,1,v)));if(v>1)return true;}
  {const l=len3(SV.x-pp[i*3],SV.y-pp[i*3+1],SV.z-pp[i*3+2])*k,m=14*dt;if(l>m)k*=m/l;} /* never faster than the eye goes with it */
  pp[i*3]+=(SV.x-pp[i*3])*k;pp[i*3+1]+=(SV.y-pp[i*3+1])*k;pp[i*3+2]+=(SV.z-pp[i*3+2])*k;const v=S.o.vel;pp[i*3]+=v.x*dt*(1-k);pp[i*3+1]+=v.y*dt*(1-k);pp[i*3+2]+=v.z*dt*(1-k);if(i>=PN_SN){if(stS[i]===2){ps[i*2+1]=0.85+((N.row?STR.solid:0.95)-0.85)*Math.min(1,stT[i]*1.5);ps[i*2]+=(STR.clump*S.c*(0.75+0.5*swSeed[i-PN_SN]/TAU)-ps[i*2])*Math.min(1,2.5*dt);}else ps[i*2]+=(STR.clump*0.45-ps[i*2])*Math.min(1,3*dt);} /* what is on it clumps: a row to be seen from ten metres, where one speck is a dot; and is pressed small going in */ return false;}
// a frame of a swarm's point (the last blocks of the snow, atmosphere.js). True if there is nothing more to do with it
function swarmPoint(i,k,sw,dt,cx,cy,cz){const s=stS[i],q=i*3;
  if(s===2||s===3){swCnt[k]++;if(strainRide(i,dt)){stS[i]=4;ps[i*2+1]=0;}return true;}
  if(!sw||!sw.alive){const a=ps[i*2+1]*Math.exp(-1.6*dt);if(s===4||a<0.03||Math.abs(pp[q]-cx)+Math.abs(pp[q+1]-cy)+Math.abs(pp[q+2]-cz)>SW_SEE){stS[i]=4;ps[i*2+1]=0;pp[q]=cx;pp[q+1]=cy;pp[q+2]=cz;}else{ps[i*2+1]=a;swCnt[k]++;swGo[k]++;}return true;} // its cloud is gone, or eaten up: what is left of it thins out where it is, or is gone at once if you are elsewhere by now (a tp: lit by its own shallows it was the brightest thing at 480 m)
  const want=swarmShare(sw)*SN_SWP;
  if(s===4){pp[q]=cx;pp[q+1]=cy;pp[q+2]=cz;ps[i*2+1]=0;if(swLive[k]<want-0.5&&Math.random()<Math.min(1,(want-swLive[k])*0.02)){stS[i]=5;stT[i]=0;swLive[k]++;swarmEnter(i,sw);}return true;} // eaten: as many come in again, away from the feeder, as the cloud still has flesh for
  swCnt[k]++;{const z=(swFed[k]||k>=SN_SWN?SW_FINE:SW_SZ)*(0.7+0.6*swSeed[i-PN_SN]/TAU);ps[i*2]+=(z-ps[i*2])*Math.min(1,0.8*dt);} // a cloud's own are as fine as the rest while it is being fed in
  if(s===5){stT[i]+=dt;if(stT[i]>1.8)stS[i]=0;}
  else if(s===6){swGo[k]++;stT[i]+=dt;if(stT[i]>1.8){stS[i]=4;ps[i*2+1]=0;swCnt[k]--;swGo[k]--;return true;}}
  else if(swLive[k]>want+(strN?SN_SWP*STR.slack:1)&&Math.random()<0.03){stS[i]=6;stT[i]=0;swLive[k]--;} // more are drawn than the cloud has, and nothing was there to be seen eating them
  else if(s===0&&swFed[k]&&Math.random()<STR.turn*dt){const S=STRS[swFed[k]-1];if(S.o&&(pp[q]-S.x)*S.fx+(pp[q+1]-S.y)*S.fy+(pp[q+2]-S.z)*S.fz<-Math.min(S.R,3)){stS[i]=6;stT[i]=0;}} // behind the feeder: it thins there
  return false;}
function swarmAlpha(i){const s=stS[i];return s===5?0.85*smooth(0,1.8,stT[i]):s===6?0.85*(1-smooth(0,1.8,stT[i])):0.85;}
// a point's place in its cloud, not in a feeder's wake; two in three on the way of one that is feeding, or a small one, which sweeps a square metre, would meet a speck a minute
function swarmEnter(i,sw){const R=swarmR(sw),o=(i-PN_SN)*3,q=i*3;let F=null;if(Math.random()<STR.lead)for(const S of STRS)if(S.o&&S.o.sw===sw&&S.end===0&&(!F||Math.random()<0.5))F=S;
  if(F){const u=STR.meet[0]+Math.random()*(STR.meet[1]-STR.meet[0]),l=F.R*(0.4+Math.random()*0.9)+0.3,e=F.R*0.9+0.2,x=F.x+F.vx*u+F.fx*l+(Math.random()*2-1)*e,y=F.y+F.vy*u+F.fy*l+(Math.random()*2-1)*e,z=F.z+F.vz*u+F.fz*l+(Math.random()*2-1)*e; // where the net will be when the speck is all there
    const dx=x-sw.pos.x,dy=y-sw.pos.y,dz=z-sw.pos.z,q0=F.o.pos,b=len3(F.x-q0.x,F.y-q0.y,F.z-q0.z); // anywhere it feeds by the rules: they ask whether its middle is in a ball round the cloud (filterIntake), and the ram's mouth is six metres ahead of that
    if(len3(dx,dy,dz)<R*1.1+b&&y<TIDE-0.6&&y>groundAt(x,z)+0.3){swOff[o]=dx;swOff[o+1]=y-sw.pos.y;swOff[o+2]=dz;pp[q]=x;pp[q+1]=y;pp[q+2]=z;pv[q]=pv[q+1]=pv[q+2]=0;return;}}
  for(let t2=0;t2<5;t2++){const a=Math.random()*TAU,u=Math.random()*2-1,rr=R*Math.cbrt(Math.random()),s=Math.sqrt(1-u*u);swOff[o]=rr*s*Math.cos(a);swOff[o+1]=rr*u*0.45;swOff[o+2]=rr*s*Math.sin(a);
    let ok=true;for(const S of STRS){if(!S.o||S.o.sw!==sw)continue;const dx=sw.pos.x+swOff[o]-S.x,dy=sw.pos.y+swOff[o+1]-S.y,dz=sw.pos.z+swOff[o+2]-S.z;if(dx*S.fx+dy*S.fy+dz*S.fz<Math.min(S.R,3)*0.5)ok=false;}if(ok)break;}
  pp[q]=sw.pos.x+swOff[o];pp[q+1]=sw.pos.y+swOff[o+1];pp[q+2]=sw.pos.z+swOff[o+2];pv[q]=pv[q+1]=pv[q+2]=0;}
// a cloud that is fed in near you gets the reserve (atmosphere.js SN_SWX; swAssign, twice a second), shared out if there are several: its points come in over a second or two, and thin out when the feeder has done
function swarmLend(){let n=0;for(const S of STRS)if(S.o&&!S.snow&&S.end===0&&S.o.sw&&S.o.sw.alive&&swAt.indexOf(S.o.sw)>=0&&STRS.findIndex(q=>q.o&&q.o.sw===S.o.sw)===STRS.indexOf(S))n++;const each=n?Math.floor(SN_SWX/n):0;
  for(let k=SN_SWN;k<SN_SWB;k++){const sw=swAt[k];if(!sw)continue;let fed=false,m=0;for(const S of STRS)if(S.o&&!S.snow&&S.o.sw===sw)fed=true;for(let q=SN_SWN;q<k;q++)if(swAt[q]===sw)m++;if(!fed||m>=each)swAt[k]=null;}
  if(n)for(const S of STRS){const sw=S.o&&!S.snow&&S.end===0?S.o.sw:null;if(!sw||!sw.alive||swAt.indexOf(sw)<0)continue;let m=0;for(let q=SN_SWN;q<SN_SWB;q++)if(swAt[q]===sw)m++;
    for(let k=SN_SWN;k<SN_SWB&&m<each;k++)if(!swAt[k]&&swSeen[k]===0){swAt[k]=sw;swBlock(k,sw);for(let q=0;q<SN_SWP;q++){const i=PN_SN+k*SN_SWP+q;stS[i]=4;ps[i*2+1]=0;}m++;}}}
// ---------- the small ones that pick ----------
// A school of plankton eaters picks grains out of the water one by one: a flick of the mouth and one of the specks by it is in. One of them is looked at every other frame, and the speck is one that was there
let pickF=0;
function pickGrain(){if((++pickF&1)||!nearList.length)return;const c=nearList[(pickF>>1)*7%nearList.length],d=c.def;if(!c.alive||d.role!=='boid'||(c.kind!=='darter'&&c.kind!=='glim'&&c.kind!=='flicker')||c.pos.distanceTo(camera.position)>STR.pick[1]||c.school&&(c.school.threat||c.school.rest))return;
  mouthOf(c,SV);const R=STR.pick[0]*(0.6+d.size*0.6),x=SV.x+BM.x*R*0.7,y=SV.y+BM.y*R*0.7,z=SV.z+BM.z*R*0.7;let b=R*R*0.5,at=-1;for(let i=0;i<PNL;i++){if(stS[i]||ps[i*2+1]<0.12)continue;const dx=pp[i*3]-x,dy=pp[i*3+1]-y,dz=pp[i*3+2]-z,q=dx*dx+dy*dy+dz*dz;if(q<b){b=q;at=i;}}
  if(at<0)return;const f=FREE_PICK.find(p=>p.i<0);if(!f)return;f.i=at;f.o=c;f.t=0;f.a=ps[at*2+1];stS[at]=7;snL[at]=at;}
const FREE_PICK=[];for(let i=0;i<8;i++)FREE_PICK.push({i:-1,o:null,t:0,a:0});
function pickFrame(dt){for(const f of FREE_PICK){if(f.i<0)continue;const i=f.i,o=f.o;f.t+=dt;if(!o.alive||o.gone||f.t>0.34){f.i=-1;f.o=null;stS[i]=i<PN_SN?0:4;ps[i*2+1]=0;if(i<PN_SN)snowSeed(i,camera.position.x+(Math.random()-0.5)*2*SN_HW,camera.position.y+(Math.random()-0.5)*2*SN_HW,camera.position.z+(Math.random()-0.5)*2*SN_HW);continue;}
    mouthOf(o,SV);const k=1-Math.exp(-(6+f.t*40)*dt);pp[i*3]+=(SV.x-pp[i*3])*k;pp[i*3+1]+=(SV.y-pp[i*3+1])*k;pp[i*3+2]+=(SV.z-pp[i*3+2])*k;ps[i*2+1]=f.a*(1-smooth(0.24,0.34,f.t));o.st.strike=Math.max(o.st.strike,Math.sin(clamp(f.t/0.3,0,1)*Math.PI));}}
