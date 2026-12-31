// eating.js — a dead body as a body (v11.NNN, EATING.md §3): it goes limp, sinks, turns as the water turns it, comes to rest along the ground, and is
// rolled by the waves where they reach. The person, 31 December 2026: "corpses maintain their physics in the water and on land ragdoll"; "a physical
// eating of a body is better than it turning sideways and then disappearing."
// To v11.481 a dead animal was slid down at one speed, turned a quarter over about its own length whatever it was, and held 0.3 of its size off the floor.
// What dies and of what, and how much of it is left (c.flesh, tonnes), are the rules' and stay where they were (creatures_ai.js kill, updateCarcass, eatAt).
// The sim's half here is a step's and draws nothing from Math.random (test/simrand.js): two bodies that die alike fall alike.
const LIMP={
  along:0.5,across:0.175,line:0.25, // the water's hold on it: /m along its length (÷ its length) and across it (÷ its half height), and /s whatever its shape: it glides on its way and stops short sideways
  rel:{hide:0.045,skin:0.03,plate:0.11,shell:0.26,bell:0.004}, // how much heavier than the water by what covers it: a finback a twentieth, a shell a quarter
  vt:[0.12,2.4], // m/s the slowest and the fastest it sinks at
  turn:0.6,damp:1.1, // the turn onto the way it sinks (/s², /s) for a 2 m body; slower for a longer
  sway:0.22, // rad it rocks by as it sinks
  mu:0.7, // friction on the ground: it slides on a slope over 35°
  roll:3, // the turn onto its flank is this much stronger with the ground under it
  still:0.035,rest:0.6,tire:[10,10], // m/s under which it is still, and s of that before it has settled; and what will not lie still by itself is let come to it after the first of these s on the ground, over the second
  surge:1.5, // how much of a change in the water's own speed it takes on
  calm:0.2,hang:9,ease:1.6, // its limbs are left to fall until they are slower than this (m/s) or this long after the body is still (s); then they slow to nothing over this long, and do not stop short
  look:0.5,wake:0.45, // s between a settled body's looks at the waves, and the water's m/s that moves it again
  arm:0.6,armD:3, // a limb's own sinking speed (× the body's) and how fast the water takes it along (/s)
  chain:0.7}; // how nearly straight a limb's joints stay (the least distance over two links, × their length)
const BQ=new THREE.Quaternion(),BQ2=new THREE.Quaternion(),BW=V3(),BD=new Float64Array(3),BZ=new Float64Array(3);
// ---------- the shape ----------
// Where each part's faces lie in the body's one mesh (creatures_spec.js compile, before its merge): the triangles before each piece, and how many pieces are the
// core's. On a playing tape the pieces have no faces to count (parts.js LAZY_G), so the count is recorded with the merges and handed back
function cutRanges(P,nCore){const T=GEO_TAPE;if(T!==null&&T.play){const r=T.list[T.i++];if(!r||!r.cut)throw new Error('the build tape: entry '+(T.i-1)+' is not a part count');return r.cut;}
  const off=new Int32Array(P.length+1);for(let i=0;i<P.length;i++){const g=P[i].g,n=g.index?g.index.count:g.attributes.position?g.attributes.position.count:0;off[i+1]=off[i]+Math.floor(n/3);}
  const cut={off:off,core:nCore};if(T!==null)T.list.push({cut:cut});return cut;}
// a mesh's place in the body's frame (its own matrix and its parents', up to the group), as sixteen numbers
function placeIn(o,g,out){o.updateMatrix();out.copy(o.matrix);for(let q=o.parent;q&&q!==g;q=q.parent){q.updateMatrix();_m.multiplyMatrices(q.matrix,out);out.copy(_m);}return out.elements;}
// the faces of some pieces, flat: 9 numbers a triangle in the body's own frame. want: which parts' pieces and meshes ('core' the core's own)
function facesOf(b,spec,want){const A=[],pa=b.body.geometry.attributes.position.array,C=b.cut,m4=new THREE.Matrix4();
  const range=(i0,i1)=>{for(let i=C.off[i0]*9,e=Math.min(pa.length,C.off[i1]*9);i<e;i++)A.push(pa[i]);};
  if(want('core',null))range(0,C.core);
  spec.parts.forEach((p,k)=>{const r=b.built[k];if(!r||!want(p.kind,p))return;range(r.P[0],r.P[1]);
    for(const n of r.nodes)n.traverse(o=>{if(!o.isMesh||(r.rig&&r.rig.mesh===o))return;const q=o.geometry.attributes.position.array,e=placeIn(o,b.g,m4);for(let i=0;i<q.length;i+=3)A.push(e[0]*q[i]+e[4]*q[i+1]+e[8]*q[i+2]+e[12],e[1]*q[i]+e[5]*q[i+1]+e[9]*q[i+2]+e[13],e[2]*q[i]+e[6]*q[i+1]+e[10]*q[i+2]+e[14]);});});
  return A;}
// N slices across a heap of faces along an axis (0 x, 1 y, 2 z): each one's half widths on the other two axes, its middle, and the share of the volume up to it
function slicesOf(A,ax,N){const u=ax===0?1:0,w=ax===2?1:2;let z0=Infinity,z1=-Infinity;for(let i=ax;i<A.length;i+=3){if(A[i]<z0)z0=A[i];if(A[i]>z1)z1=A[i];}
  const S={ax:ax,u:u,w:w,N:N,z0:z0,z1:z1,dz:(z1-z0)/N,a:new Float64Array(N),b:new Float64Array(N),ca:new Float64Array(N),cb:new Float64Array(N),vol:new Float64Array(N+1)};
  for(let k=0;k<N;k++){const z=z0+(k+0.5)*S.dz;let u0=Infinity,u1=-Infinity,w0=Infinity,w1=-Infinity;
    for(let i=0;i<A.length;i+=9)for(let e=0;e<3;e++){const p=i+e*3,q=i+((e+1)%3)*3,d0=A[p+ax]-z,d1=A[q+ax]-z;if((d0<0)===(d1<0))continue;const f=d0/(d0-d1),x=A[p+u]+(A[q+u]-A[p+u])*f,y=A[p+w]+(A[q+w]-A[p+w])*f;if(x<u0)u0=x;if(x>u1)u1=x;if(y<w0)w0=y;if(y>w1)w1=y;}
    if(u1>=u0){S.a[k]=(u1-u0)/2;S.ca[k]=(u1+u0)/2;S.b[k]=(w1-w0)/2;S.cb[k]=(w1+w0)/2;}S.vol[k+1]=S.vol[k]+Math.PI*S.a[k]*S.b[k]*S.dz;}
  const v=S.vol[N]||1;for(let k=1;k<=N;k++)S.vol[k]/=v;return S;}
// The hull a body lies on: its trunk, shell and plates in nine slices (the lowest of its fore, middle and hind three are what touch the ground), and
// how a dead one of its build hangs in the water (p0, its nose up or down; r0, over on which side) and may lie on the ground (rolls). Its kind's, made once
const HULL=new WeakMap();
function hullOf(c){const b=c.b,key=b.body.geometry,h0=HULL.get(key);if(h0)return h0;const spec=specOf(c),core=spec.core.kind,cl=spec.clade,N=9;let H;
  if(core==='chain'){const q=b.rigs[0].chains[0],r=q.rr[1]||q.rr[0]||0.2;H={N:3,z:[-r,0,r],a:[r,r,r],b:[r,r,r],cy:[0,0,0],box:0,am:r,bm:r,r:r,L:spec.core.L||8,Lc:r*3,R:r*2,zm:0,rolls:[HPI,-HPI],p0:-0.5,r0:HPI,chain:true};HULL.set(key,H);return H;}
  const A=facesOf(b,spec,k=>k==='core'||k==='shell'||k==='plates'||k==='valves'&&core!=='shield'),S=slicesOf(A,2,N);let m=0,R=0,vb=0,va=0;
  for(let k=0;k<N;k++){const z=S.z0+(k+0.5)*S.dz;if(Math.max(S.a[k],S.b[k])>Math.max(S.a[m],S.b[m]))m=k;R=Math.max(R,len3(z,S.a[k]+Math.abs(S.ca[k]),S.b[k]+Math.abs(S.cb[k])));va+=S.a[k];vb+=S.b[k];}
  const L=S.z1-S.z0,shell=b.cover[0]==='shell'&&cl==='ringmouths',cone=shell&&spec.parts.some(p=>p.kind==='shell'&&p.style==='cone'),legs=spec.parts.some(p=>p.kind==='legs');
  let zm=0;for(let k=0;k<N;k++)zm+=(S.vol[k+1]-S.vol[k])*(S.z0+(k+0.5)*S.dz);if(Math.abs(zm)<L*0.08)zm=0; // its middle by its weight
  H={N:N,zm:zm,z:Array.from({length:N},(_,k)=>S.z0+(k+0.5)*S.dz),a:Array.from(S.a),b:Array.from(S.b),cy:Array.from(S.cb),box:cl==='hingeshells'?0.3:0,am:S.a[m],bm:S.b[m],r:Math.max(0.02,vb/N),L:L,Lc:L,R:R,rolls:[2.1,-2.1],p0:-0.35,r0:2.1,chain:false};
  if(cl==='drifters'){H.rolls=[0];H.r0=0;H.p0=0;}                                     // a bell or a float the way it swam, only slower
  else if(cone){H.rolls=[HPI,-HPI];H.r0=0;H.p0=1.15;}                                   // a straight shell goes down point first, the arms after it
  else if(shell){H.rolls=[HPI,-HPI];H.r0=HPI;H.p0=0.1;}                                  // a coil lies on its flat side
  else if(cl==='ringmouths'){H.rolls=[HPI,-HPI];H.r0=1.3;H.p0=0.45;}                     // a soft one mantle first
  else if(cl==='hingeshells'){H.rolls=legs?[Math.PI]:va>vb*1.15?[0,Math.PI]:[HPI,-HPI];H.r0=legs?Math.PI:H.rolls[0];H.p0=0.1;} // on its back, the legs up
  else if(va>vb*1.3){H.rolls=[Math.PI,0];H.r0=Math.PI;H.p0=-0.15;}
  HULL.set(key,H);return H;}
// ---------- the body ----------
/** what a dead animal carries (Creature.corpse, null until it dies): its turning, the way it means to lie, and whether it has settled */
class Corpse{constructor(c,m0,seed){const H=hullOf(c),s=c.g.scale.x,w=c.b.cover[0],clade=cladeOf(c),up=seed&1?1:-1,j=((seed>>>3)&255)/255-0.5;
  this.H=H;this.m0=m0;this.seed=seed>>>0;this.s=s;
  this.wx=0;this.wy=0;this.wz=0; // how it turns (rad/s, in the world)
  this.vt=clamp(Math.sqrt(2.6*(LIMP.rel[clade==='drifters'?'bell':w]||LIMP.rel.hide)*GRAV*H.r*s),LIMP.vt[0],LIMP.vt[1]); // m/s it sinks at
  this.r0=H.r0*up+j*0.5;this.p0=H.p0*(1+j*0.6); // over which way, and its nose how far up or down, as it sinks
  this.tau=clamp(Math.sqrt(H.L*s/2),0.5,2.2); // a long body turns slower
  this.rest=false;this.still=0;this.look=0;this.ground=false;this.dry=false;this.armV=0;this.ease=0;this.hit=0;this.wave=0;this.ox=0;this.oy=0;this.oz=0; // wave: the most the waves have moved the water here of late (m/s), and how they last did
  this.down=0; // s it has been on the ground
  this.g0=0;this.nx=0;this.ny=1;this.nz=0; // the ground under its middle, and its slope
  this.len=0;if(c.b.rigs)for(const r of c.b.rigs)for(const q of r.chains){let l=0;for(let k=0;k<q.n;k++)l+=q.rl[k];if(l*s>this.len)this.len=l*s;} // its longest limb (m)
  this.seat=false;this.skin=true;this.tail=0;}} // seat: its limbs have been put where the body is; skin: they are to be drawn again
// a death: the way it was going is kept, and what the frame was leaning and swaying by goes into the body itself, so nothing jumps
function corpseMake(c,m0,seed){const b=c.b,f=b.frame,z=f.rotation.z;c.corpse=new Corpse(c,m0,seed);if(z){BQ.setFromAxisAngle(ZED,z);c.g.quaternion.multiply(BQ);f.rotation.z=0;}
  if(!(c.lod===0&&c.g.visible&&c.rigV&&t-c.rigV[3]<0.2)||!c.b.rigs)limpSeat(c);else c.corpse.seat=true;return c.corpse;}
const ZED=V3(0,0,1);
// q turned by the angle a about a unit axis of the world
function spinBy(q,x,y,z,a){BW.set(x,y,z);BQ.setFromAxisAngle(BW,a);BQ2.copy(BQ).multiply(q);const n=1/Math.sqrt(BQ2.x*BQ2.x+BQ2.y*BQ2.y+BQ2.z*BQ2.z+BQ2.w*BQ2.w);q.set(BQ2.x*n,BQ2.y*n,BQ2.z*n,BQ2.w*n);}
// a body turned about its own middle (m along its length from where its place is measured), not about that place: a straight shell's is at its point
function spinBody(p,q,m,x,y,z,a){if(m===0){spinBy(q,x,y,z,a);return;}p.x+=2*(q.x*q.z+q.w*q.y)*m;p.y+=2*(q.y*q.z-q.w*q.x)*m;p.z+=(1-2*(q.x*q.x+q.y*q.y))*m;spinBy(q,x,y,z,a);p.x-=2*(q.x*q.z+q.w*q.y)*m;p.y-=2*(q.y*q.z-q.w*q.x)*m;p.z-=(1-2*(q.x*q.x+q.y*q.y))*m;}
// a step of a dead body
function corpseStep(c,dt,dp){const C=c.corpse,H=C.H,s=C.s,p=c.pos,v=c.vel,q=c.g.quaternion,r=H.r*s,L=H.Lc*s;
  if(C.rest){C.look-=dt;if(C.look>0)return;C.look=LIMP.look; // settled: a look now and then at whether the waves have reached it
    if(p.y<TIDE-ORB_D*0.4)return;const h=waveH(p.x,p.z);if(h<p.y-r){if(C.dry)return;C.dry=true;C.rest=false;C.still=0;return;}C.dry=false;orbitAt(p.x,p.y,p.z,C.g0,ORBV);if(len3(ORBV.x,ORBV.y,ORBV.z)<LIMP.wake)return;C.rest=false;C.still=0;C.wave=0;}
  // the water it is in: how much of it is under, and the way the water goes (the current twice a second; the waves' own round where they reach)
  let sub=1;if(p.y+r>TIDE-TIDE_A1-WAVE_AMP*2)sub=clamp((waveH(p.x,p.z)-(p.y-r))/(2*r),0,1);c.sub=sub;
  if(!c.cur){c.cur=V3(0,0,0);c.curT=0;}c.curT-=dt;if(c.curT<=0){c.curT=0.5;currentAt(p.x,p.z,p.y,c.cur);}
  let wx=c.cur.x,wy=c.cur.y,wz=c.cur.z;if(C.ground){wx*=0.5;wy=0;wz*=0.5;} // the current is slower at the ground
  if(sub>0&&p.y>TIDE-ORB_D){orbitAt(p.x,p.y,p.z,C.g0,ORBV);const o=ORBV;wx+=o.x;wz+=o.z;if(!C.ground)wy+=o.y;
    if(C.wave>0){const k=LIMP.surge*sub;v.x+=(o.x-C.ox)*k;v.z+=(o.z-C.oz)*k;if(!C.ground)v.y+=(o.y-C.oy)*k;} // the water's own speeding up and slowing down is what shifts a heavy thing on the bottom, more than its flow does
    C.ox=o.x;C.oy=o.y;C.oz=o.z;C.wave=Math.max(len3(o.x,o.y,o.z),C.wave*Math.exp(-dt/5))+1e-9;}else C.wave=0;
  // its axes in the world
  const x=q.x,y=q.y,z=q.z,w=q.w,fx=2*(x*z+w*y),fy=2*(y*z-w*x),fz=1-2*(x*x+y*y),ux=2*(x*y-w*z),uy=1-2*(x*x+z*z),uz=2*(y*z+w*x),sx=1-2*(y*y+z*z),sy=2*(x*y+w*z),sz=2*(x*z-w*y);
  // the water's hold on it, along its length and across it
  {let rx=v.x-wx,ry=v.y-wy,rz=v.z-wz;const al=rx*fx+ry*fy+rz*fz;rx-=al*fx;ry-=al*fy;rz-=al*fz;const cr=len3(rx,ry,rz),ka=1/(1+(LIMP.along/L*Math.abs(al)+LIMP.line)*sub*dt),kc=1/(1+(LIMP.across/r*cr+LIMP.line)*sub*dt),A=al*ka;
    v.x=wx+rx*kc+A*fx;v.y=wy+ry*kc+A*fy;v.z=wz+rz*kc+A*fz;}
  const gW=(LIMP.across/r*C.vt+LIMP.line)*C.vt,gE=GRAV*(1-sub)+gW*sub;v.y-=gE*dt; // its weight in the water is what sinks it at vt broadside on
  p.x=worldX(p.x+v.x*dt,2);p.y+=v.y*dt;p.z=worldZ(p.z+v.z*dt,2);
  // the ground: read under its middle, and under its ends and beside it once it is near
  const gm=groundAt(p.x,p.z),R=H.R*s;C.g0=gm;let hit=false,lie=0,nx=C.nx,ny=C.ny,nz=C.nz;
  if(p.y-R*2.2<gm){const d=Math.max(0.3,R*0.5);nx=gm-groundAt(p.x+d,p.z);nz=gm-groundAt(p.x,p.z+d);const nl=len3(nx,d,nz);nx/=nl;ny=d/nl;nz/=nl;C.nx=nx;C.ny=ny;C.nz=nz;
    const lx=Math.abs(sx*nx+sy*ny+sz*nz),lu=Math.abs(ux*nx+uy*ny+uz*nz),dl=fx*nx+fy*ny+fz*nz,dc=ux*nx+uy*ny+uz*nz,lf=Math.abs(dl)*0.5,m3=H.N/3;let deep=0;
    for(let i=0;i<3;i++){let bk=0,be=0,bd=-1e9; // the slice of the three that is lowest against the slope; the ground is read under that one alone
      for(let k=i*m3;k<(i+1)*m3;k++){const a=H.a[k]*lx,b=H.b[k]*lu,g=Math.min(H.a[k],H.b[k])*lf,e=(Math.sqrt(a*a+b*b+g*g)*(1-H.box)+(a+b)*H.box)*s,d2=e-(H.z[k]*dl+H.cy[k]*dc)*s;if(d2>bd){bd=d2;bk=k;be=e;}}
      const zi=H.z[bk]*s,cy=H.cy[bk]*s;BZ[i]=zi-H.zm*s;BD[i]=(groundAt(p.x+fx*zi+ux*cy,p.z+fz*zi+uz*cy)-(p.y+fy*zi+uy*cy))*ny+be;if(BD[i]>deep)deep=BD[i];if(i===0)lie-=be-cy*dc;else if(i===2)lie=(lie+be-cy*dc)/((H.z[H.N-1]-H.z[0])*s||1);} // lie: how steep its middle line is when it lies along the ground on its own side, thick end up
    if(deep>0){hit=true;const I=L*L/10,zm=H.zm*s;let th=0,up=0; // each end or middle that is under lifts it, and turns it if it is an end: so it comes to lie along the slope
      for(let k=0;k<3;k++)for(let i=0;i<3;i++){const d2=BD[i]-up-th*BZ[i];if(d2<=0)continue;const l=d2/(1+BZ[i]*BZ[i]/I);up+=l;th+=l*BZ[i]/I;}
      const cap=2.5*dt,tc=clamp(th,-cap,cap);if(tc!==0){let ax=fy*nz-fz*ny,ay=fz*nx-fx*nz,az=fx*ny-fy*nx;const al=len3(ax,ay,az);if(al>1e-3)spinBody(p,q,zm,ax/al,ay/al,az/al,tc);}
      let lift=0;for(let i=0;i<3;i++)lift=Math.max(lift,BD[i]-tc*BZ[i]);lift=Math.min(lift,Math.max(3*dt,deep*0.35)); // never in one step up out of a hole: a body the ground was raised under comes up over a third of a second
      p.x+=nx*lift;p.y+=ny*lift;p.z+=nz*lift;
      const vn=v.x*nx+v.y*ny+v.z*nz;if(vn<0){v.x-=nx*vn;v.y-=ny*vn;v.z-=nz*vn;}
      const sp=len3(v.x,v.y,v.z),k=sp>1e-6?Math.max(0,1-LIMP.mu*gE*ny*dt/sp):0;v.x*=k;v.y*=k;v.z*=k;}}
  if(dp<c.nearR&&solidPush(p,Math.min(r,1.2),v,null,true)){const k=Math.exp(-3*dt);v.x*=k;v.z*=k;if(v.y>-0.05)hit=true;}
  C.hit=hit?0.5:Math.max(0,C.hit-dt);if(C.hit>0)hit=true; // on the ground is half a second's fact: one that rocks on its end is not hanging in the water between two touches
  C.ground=hit;C.down=hit?C.down+dt:Math.max(0,C.down-dt*4);const tire=C.wave<LIMP.wake?clamp((C.down-LIMP.tire[0])/LIMP.tire[1],0,1):0;if(tire>0){const k=1/(1+tire*12*dt);v.x*=k;v.z*=k;}
  // its turning: onto the way it hangs as it sinks, or onto its flank on the ground; the ground stops it, the water slows it, a wave across it rolls it
  const K=LIMP.turn/(C.tau*C.tau),D=(LIMP.damp/C.tau)*(0.3+0.7*sub)+(hit?5+tire*20:0),dk=1/(1+D*dt);
  {const rx=hit?nx:0,ry=hit?ny:1,rz=hit?nz:0,dn=fx*rx+fy*ry+fz*rz;let bx=rx-fx*dn,by=ry-fy*dn,bz=rz-fz*dn;const bl=len3(bx,by,bz);
    const sink=hit?0:clamp(-v.y/C.vt,0,1)*sub,ph=C.seed%7+t*1.4/C.tau;
    if(!hit){let ax=fy*0-fz*1,az=fx*1-fy*0;const al=Math.sqrt(ax*ax+az*az);if(al>0.05){const er=Math.asin(clamp(fy,-1,1))-(C.p0+LIMP.sway*0.6*Math.sin(ph*0.8)*sink),a=-er*K*sub*dt/al;C.wx+=ax*a;C.wz+=az*a;}}
    if(hit){let ax=fy*nz-fz*ny,ay=fz*nx-fx*nz,az=fx*ny-fy*nx;const al=len3(ax,ay,az);if(al>1e-3){const a=-clamp(Math.asin(clamp(dn,-1,1))-lie,-0.8,0.8)*K*LIMP.roll*4*dt/al;C.wx+=ax*a;C.wy+=ay*a;C.wz+=az*a;}} // it topples onto its side
    if(bl>0.12){bx/=bl;by/=bl;bz/=bl;const cx=fy*bz-fz*by,cy=fz*bx-fx*bz,cz=fx*by-fy*bx,ro=Math.atan2(ux*cx+uy*cy+uz*cz,ux*bx+uy*by+uz*bz);let to=C.r0+LIMP.sway*Math.sin(ph)*sink;
      if(hit){to=H.rolls[0];for(const g of H.rolls)if(Math.abs(wrapA(ro-g))<Math.abs(wrapA(ro-to)))to=g;}
      const a=-clamp(wrapA(ro-to),-1.2,1.2)*K*(hit?LIMP.roll*4:1)*(hit?1:sub)*bl*dt;C.wx+=fx*a;C.wy+=fy*a;C.wz+=fz*a;
      if(hit){const vc=v.x*cx+v.z*cz;if(vc*vc>0.04){const k=Math.min(1,4*dt)*vc/Math.max(r,0.1);C.wx-=fx*k;C.wy-=fy*k;C.wz-=fz*k;}}}}
  C.wx*=dk;C.wy*=dk;C.wz*=dk;const wl=len3(C.wx,C.wy,C.wz);if(wl>1e-4)spinBody(p,q,H.zm*s,C.wx/wl,C.wy/wl,C.wz/wl,Math.min(wl,3)*dt);
  c.grounded=hit;const tn=Math.sqrt(Math.max(0,8*(1-Math.abs(x*q.x+y*q.y+z*q.z+w*q.w))))/dt; // how fast it did turn (rad/s), the ground's own hand in it with the rest
  C.still=hit&&len3(v.x,v.y,v.z)<LIMP.still*(1+tire*3)&&tn<0.04*(1+tire*4)&&C.wave<LIMP.wake?C.still+dt:0;
  C.ease=C.still>LIMP.rest*0.5&&(C.ease>0||C.armV<LIMP.calm||C.still>LIMP.hang)?C.ease+dt/LIMP.ease:0;
  if(C.still>LIMP.rest&&C.ease>=1){C.rest=true;v.set(0,0,0);C.wx=C.wy=C.wz=0;C.look=LIMP.look;}}
// ---------- the limbs ----------
// the limbs put where the body is, at rest: a body whose arms were not being moved (far off, or just loaded)
function limpSeat(c){const C=c.corpse,b=c.b;C.seat=true;C.skin=true;if(!b.rigs)return;c.g.position.copy(c.pos);c.g.updateMatrix();const e=c.g.matrix.elements;
  for(const rig of b.rigs)for(const q of rig.chains){const R=q.restL,P=q.pts,V=q.vel;for(let k=0;k<=q.n;k++){const i=k*3;P[i]=e[0]*R[i]+e[4]*R[i+1]+e[8]*R[i+2]+e[12];P[i+1]=e[1]*R[i]+e[5]*R[i+1]+e[9]*R[i+2]+e[13];P[i+2]=e[2]*R[i]+e[6]*R[i+1]+e[10]*R[i+2]+e[14];if(V)V[i]=V[i+1]=V[i+2]=0;}}}
// A step of them: each point sinks by its own small weight and goes with the water, a link's length from the one before it, no joint folded shut, out of the trunk
// and over the ground. The petals of a mouth are stiff and go with the head. Its own small routine, not physics.js simChain: nothing here reaches, holds or swims
function limpStep(c,dt){const C=c.corpse,b=c.b,H=C.H,s=C.s;if(!b.rigs)return;const g=c.g,p=c.pos;g.position.copy(p);g.updateMatrix();const e=g.matrix.elements,sub=c.sub;
  const hold=clamp(1-C.ease,0,1),vt=LIMP.arm*C.vt+0.05,kd=LIMP.armD*(0.15+0.85*sub),gA=GRAV*(1-sub)+vt*LIMP.armD*sub,kw=Math.min(1,kd*dt),cu=c.cur,wx=cu?cu.x*(C.ground?0.5:1):0,wz=cu?cu.z*(C.ground?0.5:1):0,lim=1.2*dt+0.006,far=C.len>4;let top=0;
  const fx=e[8]/s,fy=e[9]/s,fz=e[10]/s,z0=H.z[0]*s,z1=H.z[H.N-1]*s,rb=H.chain?0:Math.min(H.am,H.bm)*s*0.8,near=p.y-H.R*s-C.len<C.g0+2;
  for(const rig of b.rigs){if(!rig.mesh.visible)continue;for(const q of rig.chains){const P=q.pts,V=q.vel,R=q.restL,n=q.n,body=H.chain&&rig===b.rigs[0];
      P[0]=e[0]*R[0]+e[4]*R[1]+e[8]*R[2]+e[12];P[1]=e[1]*R[0]+e[5]*R[1]+e[9]*R[2]+e[13];P[2]=e[2]*R[0]+e[6]*R[1]+e[10]*R[2]+e[14];
      if(q.mouth||q.gone||!V){for(let i=3;i<=n*3;i+=3){P[i]=e[0]*R[i]+e[4]*R[i+1]+e[8]*R[i+2]+e[12];P[i+1]=e[1]*R[i]+e[5]*R[i+1]+e[9]*R[i+2]+e[13];P[i+2]=e[2]*R[i]+e[6]*R[i+1]+e[10]*R[i+2]+e[14];}continue;}
      const gv=body?C.vt*LIMP.armD*sub+GRAV*(1-sub):gA,h=n>>1,gr=near?C.g0-(C.nx*(P[0]-p.x)+C.nz*(P[2]-p.z))/Math.max(C.ny,0.2):0,gh=near?groundAt(P[h*3],P[h*3+2]):0,gt=near?groundAt(P[n*3],P[n*3+2]):0;let ux=e[8]*(R[3]-R[0]),uy=0,uz=0;
      {const a=R[3]-R[0],d=R[4]-R[1],f=R[5]-R[2];ux=e[0]*a+e[4]*d+e[8]*f;uy=e[1]*a+e[5]*d+e[9]*f;uz=e[2]*a+e[6]*d+e[10]*f;const l=len3(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;}
      for(let k=1;k<=n;k++){const i=k*3,ox=P[i],oy=P[i+1],oz=P[i+2],l=q.rl[k-1]*s;let vx=V[i],vy=V[i+1]-gv*dt,vz=V[i+2];vx+=(wx-vx)*kw;vy-=vy*kw;vz+=(wz-vz)*kw;
        let x=ox+vx*dt,y=oy+vy*dt,z=oz+vz*dt;
        if(k===1){const f=body?0.2:0.12;x+=(P[0]+ux*l-x)*f;y+=(P[1]+uy*l-y)*f;z+=(P[2]+uz*l-z)*f;} // the root is in the body: its first link leans the way it grew
        if(rb>0&&k>1){const dx=x-p.x,dy=y-p.y,dz=z-p.z,a=clamp(dx*fx+dy*fy+dz*fz,z0,z1),qx=dx-fx*a,qy=dy-fy*a,qz=dz-fz*a,d=len3(qx,qy,qz);if(d<rb&&d>1e-4){const f=(rb-d)/d*0.5;x+=qx*f;y+=qy*f;z+=qz*f;}} // out of the trunk
        let dx=x-P[i-3],dy=y-P[i-2],dz=z-P[i-1],d=len3(dx,dy,dz)||1e-6;x=P[i-3]+dx*l/d;y=P[i-2]+dy*l/d;z=P[i-1]+dz*l/d;
        if(k>1){const m=(q.rl[k-2]*s+l)*(body?0.93:LIMP.chain);dx=x-P[i-6];dy=y-P[i-5];dz=z-P[i-4];d=len3(dx,dy,dz)||1e-6;if(d<m){const f=(m-d)/d*0.5;x+=dx*f;y+=dy*f;z+=dz*f;dx=x-P[i-3];dy=y-P[i-2];dz=z-P[i-1];d=len3(dx,dy,dz)||1e-6;x=P[i-3]+dx*l/d;y=P[i-2]+dy*l/d;z=P[i-1]+dz*l/d;}}
        if(near){const f=(far&&k!==h&&k!==n?groundAt(x,z):k<=h?gr+(gh-gr)*k/h:gh+(gt-gh)*(k-h)/(n-h))+Math.max(q.rr[k-1]*s,0.02)*0.9;if(y<f){y=Math.min(f,Math.max(y,oy)+lim);x=ox+(x-ox)*0.25;z=oz+(z-oz)*0.25; // over the ground, which what lies on it drags on
            dx=x-P[i-3];dy=y-P[i-2];dz=z-P[i-1];const nd=Math.sqrt(Math.max(0,l*l-dy*dy)),hd=Math.sqrt(dx*dx+dz*dz);if(hd<nd){let cx=dx,cz=dz,cl=hd;if(cl<l*0.05){cx=P[0]-p.x;cz=P[2]-p.z;cl=Math.sqrt(cx*cx+cz*cz);if(cl<1e-3){cx=1;cz=0;cl=1;}}const m=Math.min(nd-hd,lim*Math.min(1,5/n))/cl;x+=cx*m;z+=cz*m;}}} // a link come down on its end goes over, outward
        if(hold<1){x=ox+(x-ox)*hold;y=oy+(y-oy)*hold;z=oz+(z-oz)*hold;}
        P[i]=x;P[i+1]=y;P[i+2]=z;vx=(x-ox)/dt;vy=(y-oy)/dt;vz=(z-oz)/dt;const sp=len3(vx,vy,vz),cp=sp>8?8/sp:1;V[i]=vx*cp;V[i+1]=vy*cp;V[i+2]=vz*cp;if(sp>top)top=sp;}}}
  C.armV=top;C.skin=true;}
// the frame and the tail let go: the body's last lean, its breath and its sway ease out; a tail trails up as it sinks and drops to the ground when it lies
function limpFrame(c,dt){const C=c.corpse,b=c.b,f=b.frame,k=1-Math.exp(-2.5*dt);f.rotation.y-=f.rotation.y*k;f.scale.x+=(1-f.scale.x)*k;f.scale.y+=(1-f.scale.y)*k;f.scale.z+=(1-f.scale.z)*k;b.body.scale.x+=(1-b.body.scale.x)*k;b.body.scale.y+=(1-b.body.scale.y)*k;b.body.scale.z+=(1-b.body.scale.z)*k;
  const T=tailOf(c);if(!T)return;const q=c.g.quaternion,x=T.axis==='x',d=x?1-2*(q.x*q.x+q.z*q.z):2*(q.x*q.y+q.w*q.z),want=C.ground?clamp(d,-1,1)*0.14:-clamp(d,-1,1)*0.4*clamp(-c.vel.y/C.vt,0,1); // d: how far up the way it bends points
  const to=x?-want:want;C.tail+=(to-C.tail)*(1-Math.exp(-dt*1.6/C.tau));if(x)T.m.rotation.x=C.tail;else T.m.rotation.y=C.tail;}
const TAILS=new WeakMap();
function tailOf(c){const b=c.b;let T=TAILS.get(b);if(T!==undefined)return T;T=null;const sp=specOf(c),i=sp?sp.parts.findIndex(p=>p.kind==='tail'):-1,r=i>=0?b.built[i]:null;if(r&&r.nodes.length){const m=r.nodes[0];T={m:m,axis:sp.parts[i].axis==='x'?'x':'y'};c.corpse.tail=T.axis==='x'?m.rotation.x:m.rotation.y;}TAILS.set(b,T);return T;}
// a step of all of it, for one that is drawn close (lod 0): the limbs are moved and drawn only while something moves
function corpseMove(c,dt,dp){const C=c.corpse,was=C.rest;corpseStep(c,dt,dp);
  const near=c.g.visible&&c.lod===0;if(near&&!C.seat)limpSeat(c);
  if(near&&!C.rest){limpFrame(c,dt);limpStep(c,dt);}else if(!C.rest)C.seat=false; // out of sight its limbs are not moved: they are put where it is when it is seen again
  c.g.position.copy(c.pos);
  if(near&&(C.skin||!was)&&c.b.rigs){c.g.updateMatrix();const e=c.g.matrix.elements;for(const r of c.b.rigs)if(r.mesh.visible)rigSkin(r,e);C.skin=false;}}
// a body put down where it lay (a cell loaded with one in it, a save): its fall run through at once, unseen, until it lies still
function corpseSettle(c){const C=c.corpse;c.g.position.copy(c.pos);c.vel.set(0,0,0);limpSeat(c);for(let k=0;k<150&&!C.rest;k++){corpseStep(c,1/30,1e9);if(k>30||C.ground){limpFrame(c,1/30);limpStep(c,1/30);}}C.rest=C.rest||C.ground;c.vel.set(0,0,0);C.wx=C.wy=C.wz=0;
  c.g.position.copy(c.pos);c.g.updateMatrix();if(c.b.rigs)for(const r of c.b.rigs)rigSkin(r,c.g.matrix.elements);C.seat=true;C.skin=false;}
