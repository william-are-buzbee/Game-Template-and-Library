// eating.js — a dead body as a body (v11.487, EATING.md §3): it goes limp, sinks, turns as the water turns it, comes to rest along the ground, and is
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
  chain:0.7, // how nearly straight a limb's joints stay (the least distance over two links, × their length)
  fine:8}; // m (and twice its size) past which the skin of its limbs is drawn anew every other step: most of what a sinking body costs
const BQ=new THREE.Quaternion(),BQ2=new THREE.Quaternion(),BW=V3(),BD=new Float64Array(3),BZ=new Float64Array(3);
// ---------- the shape ----------
// a mesh's place in the body's frame (its own matrix and its parents', up to the group), as sixteen numbers
function placeIn(o,g,out){o.updateMatrix();out.copy(o.matrix);for(let q=o.parent;q&&q!==g;q=q.parent){q.updateMatrix();_m.multiplyMatrices(q.matrix,out);out.copy(_m);}return out.elements;}
// the faces of some pieces, flat: 9 numbers a triangle in the body's own frame. want: which parts' pieces and meshes ('core' the core's own)
function facesOf(b,spec,want){const A=[],pa=b.body.geometry.attributes.position.array,C=b.cut,m4=new THREE.Matrix4();
  const range=(i0,i1)=>{for(let i=C.off[i0]*9,e=Math.min(pa.length,C.off[i1]*9);i<e;i++)A.push(pa[i]);};
  if(want('core',null)){range(0,C.core);if(b.F.cups)for(const q of b.F.cups){const g=q.o.geometry.attributes.position.array;for(let i=0;i<g.length;i++)A.push(g[i]);}} // the cups slide and are meshes of their own (v11.NNN), and they are its trunk
  spec.parts.forEach((p,k)=>{const r=b.built[k];if(!r||!want(p.kind,p))return;range(r.P[0],r.P[1]);
    for(const n of r.nodes)n.traverse(o=>{if(!o.isMesh||(r.rig&&r.rig.mesh===o))return;const q=o.geometry.attributes.position.array,e=placeIn(o,b.g,m4);for(let i=0;i<q.length;i+=3)A.push(e[0]*q[i]+e[4]*q[i+1]+e[8]*q[i+2]+e[12],e[1]*q[i]+e[5]*q[i+1]+e[9]*q[i+2]+e[13],e[2]*q[i]+e[6]*q[i+1]+e[10]*q[i+2]+e[14]);});});
  return A;}
// N slices across a heap of faces along an axis (0 x, 1 y, 2 z): each one's half widths on the other two axes, its middle, and the share of the volume up to it
function slicesOf(A,ax,N){const u=ax===0?1:0,w=ax===2?1:2;let z0=Infinity,z1=-Infinity;for(let i=ax;i<A.length;i+=3){if(A[i]<z0)z0=A[i];if(A[i]>z1)z1=A[i];}if(!A.length)z0=z1=0; // no faces (the shapes of the tests' stub): a point, and not a length that is no number, which would be the body's place a step later
  const S={ax:ax,u:u,w:w,N:N,z0:z0,z1:z1,dz:(z1-z0)/N,a:new Float64Array(N),b:new Float64Array(N),ca:new Float64Array(N),cb:new Float64Array(N),vol:new Float64Array(N+1)};
  for(let k=0;k<N;k++){const z=z0+(k+0.5)*S.dz;let u0=Infinity,u1=-Infinity,w0=Infinity,w1=-Infinity;
    for(let i=0;i<A.length;i+=9)for(let e=0;e<3;e++){const p=i+e*3,q=i+((e+1)%3)*3,d0=A[p+ax]-z,d1=A[q+ax]-z;if((d0<0)===(d1<0))continue;const f=d0/(d0-d1),x=A[p+u]+(A[q+u]-A[p+u])*f,y=A[p+w]+(A[q+w]-A[p+w])*f;if(x<u0)u0=x;if(x>u1)u1=x;if(y<w0)w0=y;if(y>w1)w1=y;}
    if(u1>=u0){S.a[k]=(u1-u0)/2;S.ca[k]=(u1+u0)/2;S.b[k]=(w1-w0)/2;S.cb[k]=(w1+w0)/2;}S.vol[k+1]=S.vol[k]+Math.PI*S.a[k]*S.b[k]*S.dz;}
  const v=S.vol[N]||1;for(let k=1;k<=N;k++)S.vol[k]/=v;return S;}
// The hull a body lies on: its trunk, shell and plates in nine slices (the lowest of its fore, middle and hind three are what touch the ground), and
// how a dead one of its build hangs in the water (p0, its nose up or down; r0, over on which side) and may lie on the ground (rolls). Its kind's, made once
const HULL=new WeakMap();
function hullOf(c){const b=c.b,key=b.body.geometry,h0=HULL.get(key);if(h0)return h0;const spec=specOf(c),core=spec.core.kind,cl=spec.clade,N=9;let H;
  if(lkChain(b)){const q=lkChain(b),r=q.rr[1]||q.rr[0]||0.2;H={N:3,z:[-r,0,r],a:[r,r,r],b:[r,r,r],cy:[0,0,0],box:0,am:r,bm:r,r:r,L:spec.core.L||8,Lc:r*3,R:r*2,zm:0,rolls:[HPI,-HPI],p0:-0.5,r0:HPI,chain:true};HULL.set(key,H);return H;}
  const A=facesOf(b,spec,k=>k==='core'||k==='shell'||k==='plates'||k==='valves'&&core!=='shield'),S=slicesOf(A,2,N);let m=0,R=0,vb=0,va=0;
  for(let k=0;k<N;k++){const z=S.z0+(k+0.5)*S.dz;if(Math.max(S.a[k],S.b[k])>Math.max(S.a[m],S.b[m]))m=k;R=Math.max(R,len3(z,S.a[k]+Math.abs(S.ca[k]),S.b[k]+Math.abs(S.cb[k])));va+=S.a[k];vb+=S.b[k];}
  const L=Math.max(0.05,S.z1-S.z0),shell=b.cover[0]==='shell'&&cl==='ringmouths',cone=shell&&spec.parts.some(p=>p.kind==='shell'&&p.style!=='coil'),legs=spec.parts.some(p=>p.kind==='legs');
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
  this.M=null;this.stage=0;this.cut=0;this.links=-1;this.gone=0; // how it is eaten: its order (mealOf), the step it is at, how many slices of the trunk are off (−1: all but what is hard), the links bared, the slices of the hull gone
  this.done=0;this.next=-1;this.biteT=0; // which of its fins and limbs have gone (a bit each), the one that is next, and when the last mouthful came away
  this.eatT=-1e9;this.seen=false;this.bare=0;this.F=null; // when it was last eaten at, and whether it is in sight; when the last of the flesh went, and the fall whose bones it is then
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
  const gm=floorAt(p.x,p.z,p.y),R=H.R*s;C.g0=gm;let hit=false,lie=0,nx=C.nx,ny=C.ny,nz=C.nz;
  if(p.y-R*2.2<gm){const d=Math.max(0.3,R*0.5);nx=gm-floorAt(p.x+d,p.z,p.y);nz=gm-floorAt(p.x,p.z+d,p.y);const nl=len3(nx,d,nz);nx/=nl;ny=d/nl;nz/=nl;C.nx=nx;C.ny=ny;C.nz=nz;
    const lx=Math.abs(sx*nx+sy*ny+sz*nz),lu=Math.abs(ux*nx+uy*ny+uz*nz),dl=fx*nx+fy*ny+fz*nz,dc=ux*nx+uy*ny+uz*nz,lf=Math.abs(dl)*0.5,m3=H.N/3;let deep=0;
    for(let i=0;i<3;i++){let bk=0,be=0,bd=-1e9; // the slice of the three that is lowest against the slope; the ground is read under that one alone
      for(let k=i*m3;k<(i+1)*m3;k++){if(C.gone>>k&1)continue;const a=H.a[k]*lx,b=H.b[k]*lu,g=Math.min(H.a[k],H.b[k])*lf,e=(Math.sqrt(a*a+b*b+g*g)*(1-H.box)+(a+b)*H.box)*s,d2=e-(H.z[k]*dl+H.cy[k]*dc)*s;if(d2>bd){bd=d2;bk=k;be=e;}}
      if(bd<-1e8){BZ[i]=0;BD[i]=-1e9;continue;}const zi=H.z[bk]*s,cy=H.cy[bk]*s;BZ[i]=zi-H.zm*s;BD[i]=(floorAt(p.x+fx*zi+ux*cy,p.z+fz*zi+uz*cy,p.y)-(p.y+fy*zi+uy*cy))*ny+be;if(BD[i]>deep)deep=BD[i];if(i===0)lie-=be-cy*dc;else if(i===2)lie=(lie+be-cy*dc)/((H.z[H.N-1]-H.z[0])*s||1);} // lie: how steep its middle line is when it lies along the ground on its own side, thick end up
    if(C.gone)lie=0;if(deep>0){hit=true;const I=L*L/10,zm=H.zm*s;let th=0,up=0; // each end or middle that is under lifts it, and turns it if it is an end: so it comes to lie along the slope
      for(let k=0;k<3;k++)for(let i=0;i<3;i++){const d2=BD[i]-up-th*BZ[i];if(d2<=0)continue;const l=d2/(1+BZ[i]*BZ[i]/I);up+=l;th+=l*BZ[i]/I;}
      const cap=2.5*dt,tc=clamp(th,-cap,cap);if(tc!==0){let ax=fy*nz-fz*ny,ay=fz*nx-fx*nz,az=fx*ny-fy*nx;const al=len3(ax,ay,az);if(al>1e-3)spinBody(p,q,zm,ax/al,ay/al,az/al,tc);}
      let lift=0;for(let i=0;i<3;i++)lift=Math.max(lift,BD[i]-tc*BZ[i]);lift=Math.min(lift,Math.max(3*dt,deep*0.35)); // never in one step up out of a hole: a body the ground was raised under comes up over a third of a second
      p.x+=nx*lift;p.y+=ny*lift;p.z+=nz*lift;
      const vn=v.x*nx+v.y*ny+v.z*nz;if(vn<0){v.x-=nx*vn;v.y-=ny*vn;v.z-=nz*vn;}
      const sp=len3(v.x,v.y,v.z),k=sp>1e-6?Math.max(0,1-LIMP.mu*gE*ny*dt/sp):0;v.x*=k;v.y*=k;v.z*=k;}}
  const y0=p.y;if(dp<c.nearR&&solidPush(p,Math.min(r,1.2),v,null,true)){const k=Math.exp(-3*dt);v.x*=k;v.z*=k;if(v.y>-0.05&&p.y>y0+1e-6)hit=true;} // v11.501: it lies on what pushes it up. What only holds it off sideways is no ground: to v11.487 a wall was, a wave's way down was not given to what lies on the ground, and each wave took a light body a little higher up the columns, 8 m in half a minute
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
  for(const rig of b.rigs){if(!rig.mesh.visible)continue;for(const q of rig.chains){const P=q.pts,V=q.vel,R=q.restL,n=q.n,body=H.chain&&rig===b.rigs[0];if(q.of!==null&&q.sign<0)lkRoot(q,e,s); // what hangs from the end of it (longback.js)
      P[0]=e[0]*R[0]+e[4]*R[1]+e[8]*R[2]+e[12];P[1]=e[1]*R[0]+e[5]*R[1]+e[9]*R[2]+e[13];P[2]=e[2]*R[0]+e[6]*R[1]+e[10]*R[2]+e[14];
      if(q.mouth||q.gone||!V){for(let i=3;i<=n*3;i+=3){P[i]=e[0]*R[i]+e[4]*R[i+1]+e[8]*R[i+2]+e[12];P[i+1]=e[1]*R[i]+e[5]*R[i+1]+e[9]*R[i+2]+e[13];P[i+2]=e[2]*R[i]+e[6]*R[i+1]+e[10]*R[i+2]+e[14];}continue;}
      const gv=body?C.vt*LIMP.armD*sub+GRAV*(1-sub):gA,h=n>>1,gr=near?C.g0-(C.nx*(P[0]-p.x)+C.nz*(P[2]-p.z))/Math.max(C.ny,0.2):0,gh=near?floorAt(P[h*3],P[h*3+2],P[h*3+1]):0,gt=near?floorAt(P[n*3],P[n*3+2],P[n*3+1]):0;let ux=e[8]*(R[3]-R[0]),uy=0,uz=0;
      {const a=R[3]-R[0],d=R[4]-R[1],f=R[5]-R[2];ux=e[0]*a+e[4]*d+e[8]*f;uy=e[1]*a+e[5]*d+e[9]*f;uz=e[2]*a+e[6]*d+e[10]*f;const l=len3(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;}
      for(let k=1;k<=n;k++){const i=k*3,ox=P[i],oy=P[i+1],oz=P[i+2],l=q.rl[k-1]*s;let vx=V[i],vy=V[i+1]-gv*dt,vz=V[i+2];vx+=(wx-vx)*kw;vy-=vy*kw;vz+=(wz-vz)*kw;
        let x=ox+vx*dt,y=oy+vy*dt,z=oz+vz*dt;
        if(k===1){const f=body?0.2:0.12;x+=(P[0]+ux*l-x)*f;y+=(P[1]+uy*l-y)*f;z+=(P[2]+uz*l-z)*f;} // the root is in the body: its first link leans the way it grew
        if(rb>0&&k>1){const dx=x-p.x,dy=y-p.y,dz=z-p.z,a=clamp(dx*fx+dy*fy+dz*fz,z0,z1),qx=dx-fx*a,qy=dy-fy*a,qz=dz-fz*a,d=len3(qx,qy,qz);if(d<rb&&d>1e-4){const f=(rb-d)/d*0.5;x+=qx*f;y+=qy*f;z+=qz*f;}} // out of the trunk
        let dx=x-P[i-3],dy=y-P[i-2],dz=z-P[i-1],d=len3(dx,dy,dz)||1e-6;x=P[i-3]+dx*l/d;y=P[i-2]+dy*l/d;z=P[i-1]+dz*l/d;
        if(k>1){const m=(q.rl[k-2]*s+l)*(body?0.93:LIMP.chain);dx=x-P[i-6];dy=y-P[i-5];dz=z-P[i-4];d=len3(dx,dy,dz)||1e-6;if(d<m){const f=(m-d)/d*0.5;x+=dx*f;y+=dy*f;z+=dz*f;dx=x-P[i-3];dy=y-P[i-2];dz=z-P[i-1];d=len3(dx,dy,dz)||1e-6;x=P[i-3]+dx*l/d;y=P[i-2]+dy*l/d;z=P[i-1]+dz*l/d;}}
        if(near){const f=(far&&k!==h&&k!==n?floorAt(x,z,y):k<=h?gr+(gh-gr)*k/h:gh+(gt-gh)*(k-h)/(n-h))+Math.max(q.rr[k-1]*s,0.02)*0.9;if(y<f){y=Math.min(f,Math.max(y,oy)+lim);x=ox+(x-ox)*0.25;z=oz+(z-oz)*0.25; // over the ground, which what lies on it drags on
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
  if(near&&(C.skin||!was)&&c.b.rigs&&(dp<LIMP.fine+c.def.size*2||(frameNo+C.seed)%2===0)){c.g.updateMatrix();const e=c.g.matrix.elements;for(const r of c.b.rigs)if(r.mesh.visible)rigSkin(r,e);C.skin=false;}}
// a body put down where it lay (a cell loaded with one in it, a save): its fall run through at once, unseen, until it lies still
function corpseSettle(c){const C=c.corpse;c.g.position.copy(c.pos);c.vel.set(0,0,0);limpSeat(c);for(let k=0;k<150&&!C.rest;k++){corpseStep(c,1/30,1e9);if(k>30||C.ground){limpFrame(c,1/30);limpStep(c,1/30);}}C.rest=C.rest||C.ground;c.vel.set(0,0,0);C.wx=C.wy=C.wz=0;
  c.g.position.copy(c.pos);c.g.updateMatrix();if(c.b.rigs)for(const r of c.b.rigs)rigSkin(r,c.g.matrix.elements);C.seat=true;C.skin=false;}
// ---------- how each kind eats (EATING.md §1, §2) ----------
// [its own food, a body]: swallow (whole), tear (the edge in, a shake, a piece away), crush (plates grind), rasp (a rough disc or a rake drawn over it), strain (water or sand through a comb or a
// net). No jaw on the planet has a hinge, and none of these needs one: a mouth of six centimetres eats a body as a mouth of two metres does, in more pieces. Every kind has a row (test/eating.js)
const EATS={darter:['strain','swallow'],glim:['strain','swallow'],arrow:['tear','tear'],soarer:['tear','tear'],grazer:['rasp','tear'],veil:['strain','tear'],great:['tear','tear'],ridge:['tear','tear'],ortho:['tear','tear'],abyssal:['tear','tear'],
  eel:['swallow','tear'],lurker:['swallow','tear'],jelly:['swallow','swallow'],deepbell:['swallow','swallow'],sailer:['swallow','swallow'],greatsailer:['swallow','swallow'],scuttle:['rasp','tear'],rasp:['rasp','rasp'],watcher:['tear','tear'],pall:['strain','tear'],
  needle:['swallow','tear'],basker:['tear','tear'],stone:['swallow','tear'],crusher:['crush','crush'],trap:['crush','crush'],plumb:['tear','tear'],quill:['tear','tear'],hoop:['strain','tear'],hook:['crush','crush'],tread:['strain','strain'],picker:['tear','tear'],gleaner:['tear','tear'],
  flicker:['strain','strain'],hose:['crush','crush'],sickle:['crush','tear'],swarm:null,hood:['crush','crush'],lash:['crush','crush'],ram:['crush','crush'],comb:['strain','tear'],sifter:['strain','strain'],cinder:['rasp','tear'],wedge:['rasp','tear'],plough:['strain','strain'],relict:['crush','crush']};
// a mouthful by each: t s for a 2 m eater (longer for a bigger), the head's shake (rad, /s) and how far it backs off with the piece (× its nose), and the bits that come away
const WAYS={tear:{t:1.3,shake:0.2,hz:2.6,pull:0.22,bits:3},crush:{t:1.6,shake:0.05,hz:1.4,pull:0,bits:4},rasp:{t:0.8,shake:0.06,hz:3.2,pull:0,bits:2},swallow:{t:1.1,shake:0,hz:1,pull:0.05,bits:1},strain:{t:1,shake:0.03,hz:2,pull:0,bits:1}};
const EDGE_WAY={crush:'crush',claws:'crush',ram:'crush',rasp:'rasp'};
function wayOf(o,body){const r=o===player?null:EATS[o.kind];return r?r[body?1:0]:EDGE_WAY[edgeOf(o)]||'tear';} // the player, and a line of the player's, by its own edge
// ---------- a body taken apart ----------
// How much of a body is left is c.flesh over what it weighed, the rules' own number; which parts are left is read off that number and nothing else, so the picture and the weight
// cannot part, and a save needs only the number. The order (mealOf): the tail, the fins, the legs, the arms; then the trunk a slice at a time, from the tail to the head (a shelled one
// from the mouth back into the shell); what is hard is left. A slice off is a cut through the drawn body: its own faces clipped at a ragged line and the wound closed over with flesh, into one
// of a few meshes kept for it (CUT_SLOTS), once a mouthful at the most
const FLESH={ringmouths:[0.5,0.55,0.56],slowbloods:[0.43,0.2,0.17],hingeshells:[0.6,0.52,0.4],drifters:[0.66,0.7,0.74]},BONE=[0.78,0.74,0.63],PEN=[0.6,0.52,0.36];
const SHARE={tail:0.07,fins:0.02,wings:0.05,skirt:0.02,legs:0.014,flaps:0.02,tailplate:0.05,weapon:0.05,comb:0.03,arms:0.24,bones:0.045}; // of the whole, each piece of a part (arms: all of them together); the trunk has the rest; bones: the last scraps off what is hard
const SLICE=0.065; // the trunk's slices: about this share of the body each
const REMAIN={t:600,sink:0.02,far:0.35}; // s what is hard lies there after the flesh is gone; then, unseen, it goes, and seen, sinks into the ground at this (m/s); it is not kept past this share of the distance it is drawn to
const CUT_SLOTS=Q.tier==='low'?6:12,CUTS=[];
const MEALS=new WeakMap();
// the order a body of this shape is taken in; its shape's, made once
function mealOf(c){const b=c.b,key=b.body.geometry;let M=MEALS.get(key);if(M)return M;const spec=specOf(c),core=spec.core.kind,cl=spec.clade,S=[],at=[],parts=spec.parts,armN=[];let used=0;
  const put=(k,w,i,j,p)=>{used+=w;S.push({k:k,w:w,i:i,j:j,p:p});};
  const m4=new THREE.Matrix4(),midOf=n=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;n.traverse(o=>{if(!o.isMesh)return;const q=o.geometry.attributes.position.array,e=placeIn(o,b.g,m4);for(let i=0;i<q.length;i+=9){const x=e[0]*q[i]+e[4]*q[i+1]+e[8]*q[i+2]+e[12],y=e[1]*q[i]+e[5]*q[i+1]+e[9]*q[i+2]+e[13],z=e[2]*q[i]+e[6]*q[i+1]+e[10]*q[i+2]+e[14];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);z0=Math.min(z0,z);z1=Math.max(z1,z);}});return x1<x0?[0,0,0]:[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];};
  const drawn=n=>{let k=0;n.traverse(o=>{if(o.isMesh)k++;});return k;};
  for(const kind of ['tail','fins','wings','skirt','tailplate','flaps','legs','comb','weapon'])parts.forEach((p,i)=>{const r=b.built[i];if(p.kind!==kind||!r)return;r.nodes.forEach((n,j)=>{if(!(r.rig&&r.rig.mesh===n)&&drawn(n))put('node',SHARE[kind],i,j,midOf(n));});});
  parts.forEach((p,i)=>{const r=b.built[i];if((p.kind==='arms'||p.kind==='weapon')&&r&&r.rig&&r.rig.chains.length)armN.push([b.rigs.indexOf(r.rig),r.rig.chains.length]);});
  {let n=0;for(const q of armN)n+=q[1];const per=Math.max(1,Math.ceil(n/8));for(const q of armN)for(let j=0;j<q[1];j+=per)put('arm',SHARE.arms*Math.min(per,q[1]-j)/n,q[0],j,null),S[S.length-1].n=Math.min(per,q[1]-j);}
  const bones=cl==='drifters'?0:SHARE.bones,left=Math.max(0.3,1-used-bones),k0=(1-bones-left)/Math.max(1e-6,used);for(const s of S)s.w*=k0; // many legs cannot take the trunk's share
  const n=clamp(Math.round(left/SLICE),5,12);let sl=null,dir=1,A=null;
  if(lkChain(b)){const q=lkChain(b);for(let i=0;i<q.n-1;i++)put('link',left/(q.n-1),0,q.n-1-i,null);}
  else{A=facesOf(b,spec,k=>k==='core');const ax=core==='bell'||core==='float'?1:2;sl=slicesOf(A,ax,14);const shell=b.cover[0]==='shell'&&cl==='ringmouths';dir=shell?-1:1;const all=cl==='drifters'?1:shell?0.94:0.84;let v0=0,v1=0,m=n,g=0; // m cuts from v1 of it to all (the first a step on from v1: g 0)
    const L=b.F.cups;if(L&&L.length){const at=z=>{const f=clamp((z-sl.z0)/sl.dz,0,14),j=Math.min(13,Math.floor(f));return lerp(sl.vol[j],sl.vol[j+1],f-j);};for(let q=L.length-1;q>=0;q--){const z=L[q].z,v=at(z);put('cup',left*(v-v0),q,0,null);S[S.length-1].z=z;v0=v;}m=Math.max(3,Math.round(n*(1-v0)*0.7));v1=at(L[0].hole[0]+L[0].hole[2]*1.1+0.2*L[0].hole[1]);g=1;} // a cup at a time, the last first (v11.NNN), and then what stands in the collar, from ahead of its waved rim
    for(let i=1;i<=m;i++){const v=v1+(i-g)/(m-g)*(all-v1),f=dir>0?v:1-v;let j=0;while(j<13&&sl.vol[j+1]<f)j++;const z=sl.z0+sl.dz*(j+clamp((f-sl.vol[j])/Math.max(1e-6,sl.vol[j+1]-sl.vol[j]),0,1));put('cut',left*(1-v0)/m,i,0,null);S[S.length-1].z=z;}} // the volume, not the length, in equal slices: the last sixth or so is the head
  if(bones)put('bones',bones,0,0,null);
  let a=0;for(const s of S){a+=s.w;at.push(a);}const e=at[at.length-1]||1;for(let i=0;i<at.length;i++)at[i]/=e;
  const pal=typeof spec.coat==='string'?PAL[spec.coat]:spec.coat;
  let pool=0;while(pool<31&&pool<S.length&&(S[pool].k==='node'||S[pool].k==='arm'))pool++;
  M={steps:S,at:at,n:S.length,pool:pool,sl:sl,dir:dir,roots:[],clade:cl,core:core,src:key,hard:parts.map(p=>p.kind==='shell'||p.kind==='valves'||p.kind==='mouth'&&cl==='ringmouths'),hardZ:b.cover[0]==='shell'&&cl==='ringmouths',flesh:FLESH[cl]||FLESH.slowbloods,inner:pal&&pal.flesh||null,keeps:cl!=='drifters',shell:pal&&(pal.shell||pal.plate||pal.top)||BONE};MEALS.set(key,M);return M;}
// the step it is at for what is left of it, and what has gone since: returns how many went. by: who ate it (null: the water)
function eatenTo(c){const C=c.corpse,M=C.M||(C.M=mealOf(c)),f=1-Math.max(0,c.flesh)/C.m0;let k=C.stage,cut=false;while(k<M.n&&M.at[k]<=f+1e-6){let i=k++;if(i<M.pool){i=C.next>=0?C.next:nextLimb(c,c);C.done|=1<<i;C.next=-1;}const s=M.steps[i];
    if(s.k==='node'){const o=c.b.built[s.i].nodes[s.j];o.visible=false;const i=c.parts.indexOf(o);if(i>=0)c.parts.splice(i,1);} // struck from what the near look shows again (setLOD)
    else if(s.k==='arm'){const r=c.b.rigs[s.i];for(let j=s.j;j<s.j+s.n;j++){const q=r.chains[j];q.gone=true;q.grow=M.clade==='drifters'?-1/Math.max(1,q.n-1):0;}C.skin=true;} // a stump is left of an arm (physics.js RIG_STUMP), nothing of a drifter's line
    else if(s.k==='link'){C.links=s.j;linkBone(c,s.j);C.skin=true;}
    else if(s.k==='cup'){cupOff(c,M,s.i);cut=true;}
    else{if(c.b.F.cups&&c.b.F.cups.length)c.b.F.cups[0].o.visible=false;C.cut=s.k==='bones'?-1:s.i;cut=true;}}
  const n=k-C.stage;C.stage=k;if(cut){C.rest=false;C.still=0;C.ease=0;C.down=Math.min(C.down,LIMP.tire[0]*0.8);if(M.sl){if(C.cut)cutBody(c);hullCut(c);}}return n;}
// a cup off (v11.NNN): what is left of it is its torn root in the cup ahead, and that goes with the cup ahead. Its own mesh has the root's shape from then on
function cupOff(c,M,i){const L=c.b.F.cups,q=L[i],o=q.o,was=o.geometry;if(i+1<L.length)L[i+1].o.visible=false;o.geometry=cupRoot(M,q,i);if(!SHARED_GEO.has(was))was.dispose();o.position.z=i?L[i-1].o.position.z:0;trimHits(c.b,M,q.z);}
function cupRoot(M,q,i){if(M.roots[i])return M.roots[i];const H=q.hole,rn=mulberry(i*77+5),f=M.flesh,S=[cupRing(12,H[0],H[1],H[1]*0.965,0,cupWave(H[2],H[3]),null,0)];
  S.push(S[0].map(v=>{const k=0.74+0.16*rn();return [v[0]*k,v[1]*k,lerp(v[2],H[0],0.5)-H[1]*(0.1+0.5*rn())];}),S[0].map(v=>[v[0]*0.3,v[1]*0.3,H[0]+H[1]*0.1])); // ragged, and its middle bitten in
  const g=merge([part(G.skin(()=>S,{b:true,bk:0.62,tone:(u,j)=>(j?0.8:1)+0.16*rn()}),0,0,0,f)]);SHARED_GEO.add(g);return M.roots[i]=g;}
// what is left of the trunk is what it lies on: the slices of its hull that have gone are not read (corpseStep)
function hullCut(c){const C=c.corpse,M=C.M,H=C.H,sl=M.sl;if(C.cut<0||H.chain||sl.ax!==2)return;const z=M.steps[C.stage-1].z;for(let k=0;k<H.N;k++){const off=M.dir>0?H.z[k]<z:H.z[k]>z;if(off&&!M.hardZ)C.gone|=1<<k;}if(C.gone===(1<<H.N)-1)C.gone&=M.dir>0?~(1<<(H.N-1)):~1;}
// which of the fins and limbs still on it is the next to go: the nearest to the mouth that is at it (the numbers say how many have gone, not which)
function nextLimb(o,c){const C=c.corpse,M=C.M,W=c.g.matrix.elements;let b=-1,bd=1e9;if(o!==c)mouthOf(o,BP);for(let i=0;i<M.pool;i++){if(C.done>>i&1)continue;if(o===c)return i;const s=M.steps[i];let d=1e8+i;
    if(s.p)d=len3(W[0]*s.p[0]+W[4]*s.p[1]+W[8]*s.p[2]+W[12]-BP.x,W[1]*s.p[0]+W[5]*s.p[1]+W[9]*s.p[2]+W[13]-BP.y,W[2]*s.p[0]+W[6]*s.p[1]+W[10]*s.p[2]+W[14]-BP.z);
    else if(C.seat){const q=c.b.rigs[s.i].chains[s.j],k=Math.min(q.n,2)*3;d=len3(q.pts[k]-BP.x,q.pts[k+1]-BP.y,q.pts[k+2]-BP.z);}if(d<bd){bd=d;b=i;}}return b;}
// a link of a body that is one chain (the eel): the flesh off it and the backbone left, the same links thinner and pale
function linkBone(c,k){const rig=c.b.rigs[0],q=rig.chains[0],id=q.base+k,SG=rig.sg,L=rig.lo,col=rig.geo.attributes.color.array;for(let v=0;v<SG.length;v++)if(SG[v]===id){const i=v*3;L[i]*=0.22;L[i+1]*=0.22;col[i]=BONE[0];col[i+1]=BONE[1];col[i+2]=BONE[2];}rig.geo.attributes.color.needsUpdate=true;rig.was=null;q.rr[k]*=0.3;if(rig.flat!==null)rig.flat=lkPoints(rig);if(k===q.n-1)for(const h of rig.chains)if(h.of===q&&h.sign<0){h.gone=true;h.grow=-1/Math.max(1,h.n-1);}} // the lashes go with the link they hang from, and leave no stump
// ---------- the cut ----------
// a mesh to hold a body that has been eaten into: one of CUT_SLOTS, its arrays kept and only ever made longer; the furthest body gives its up when all are held
function cutSlot(c){let s=null;for(const q of CUTS)if(q.own===c||!q.own||q.own.gone||q.own.b.body.geometry!==q.geo){s=q;break;}
  if(!s&&CUTS.length<CUT_SLOTS){s={geo:new THREE.BufferGeometry(),own:null,cap:0,n:0,pos:null,nor:null,col:null,pat:null};SHARED_GEO.add(s.geo);CUTS.push(s);} // SHARED_GEO: it is not the body's to throw away (disposeCreature)
  if(!s){let bd=c.pos.distanceTo(player.pos)+20;for(const q of CUTS){const d=q.own.pos.distanceTo(player.pos);if(d>bd){bd=d;s=q;}}if(!s)return null;const o=s.own;o.b.body.geometry=o.corpse.M.src;}
  s.own=c;return s;}
function cutRoom(s,tris){if(s.cap>=tris)return;const n=Math.ceil(tris*1.25)*3;s.geo.dispose();s.cap=Math.floor(n/3);const mk=()=>new THREE.Float32BufferAttribute(new Float32Array(n*3),3);s.pos=mk();s.nor=mk();s.col=mk();s.pat=mk();for(const a of [s.pos,s.nor,s.col,s.pat])a.setUsage(THREE.DynamicDrawUsage);
  s.geo.setAttribute('position',s.pos);s.geo.setAttribute('normal',s.nor);s.geo.setAttribute('color',s.col);s.geo.setAttribute('aPat',s.pat);}
const CB={s:null,n:0},PC=new Float64Array(48),QC=new Float64Array(48); // the slot being written and the corners in it; a face's corners, whole and clipped: x y z, r g b
function cbVert(x,y,z,nx,ny,nz,r,g,b,p){const s=CB.s,i=CB.n*3;s.pos.array[i]=x;s.pos.array[i+1]=y;s.pos.array[i+2]=z;s.nor.array[i]=nx;s.nor.array[i+1]=ny;s.nor.array[i+2]=nz;s.col.array[i]=r;s.col.array[i+1]=g;s.col.array[i+2]=b;if(p){s.pat.array[i]=p[0];s.pat.array[i+1]=p[1];s.pat.array[i+2]=p[2];}else s.pat.array[i]=s.pat.array[i+1]=s.pat.array[i+2]=0;CB.n++;}
// a flat face; out: a direction it must look (its corners are turned round if it does not)
function cbTri(ax,ay,az,bx,by,bz,cx,cy,cz,c,k0,k1,k2,ox,oy,oz){let nx=(by-ay)*(cz-az)-(bz-az)*(cy-ay),ny=(bz-az)*(cx-ax)-(bx-ax)*(cz-az),nz=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);const l=len3(nx,ny,nz);if(l<1e-12)return;nx/=l;ny/=l;nz/=l;
  if(nx*ox+ny*oy+nz*oz<0){let q=bx;bx=cx;cx=q;q=by;by=cy;cy=q;q=bz;bz=cz;cz=q;q=k1;k1=k2;k2=q;nx=-nx;ny=-ny;nz=-nz;}
  cbVert(ax,ay,az,nx,ny,nz,c[0]*k0,c[1]*k0,c[2]*k0,null);cbVert(bx,by,bz,nx,ny,nz,c[0]*k1,c[1]*k1,c[2]*k1,null);cbVert(cx,cy,cz,nx,ny,nz,c[0]*k2,c[1]*k2,c[2]*k2,null);}
// a bar from a to b, n-sided, tapering: a bone
function cbBar(ax,ay,az,bx,by,bz,ra,rb,n,c){let dx=bx-ax,dy=by-ay,dz=bz-az;const l=len3(dx,dy,dz);if(l<1e-6)return;dx/=l;dy/=l;dz/=l;let ux=Math.abs(dy)<0.9?0:1,uy=1-ux,uz=0;{const d=ux*dx+uy*dy;ux-=dx*d;uy-=dy*d;uz-=dz*d;const m=len3(ux,uy,uz);ux/=m;uy/=m;uz/=m;}const vx=dy*uz-dz*uy,vy=dz*ux-dx*uz,vz=dx*uy-dy*ux;
  for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1),x0=ux*c0+vx*s0,y0=uy*c0+vy*s0,z0=uz*c0+vz*s0,x1=ux*c1+vx*s1,y1=uy*c1+vy*s1,z1=uz*c1+vz*s1,ox=x0+x1,oy=y0+y1,oz=z0+z1,k=0.82+0.18*(oy>0?1:0);
    cbTri(ax+x0*ra,ay+y0*ra,az+z0*ra,ax+x1*ra,ay+y1*ra,az+z1*ra,bx+x1*rb,by+y1*rb,bz+z1*rb,c,k,k,k,ox,oy,oz);cbTri(ax+x0*ra,ay+y0*ra,az+z0*ra,bx+x1*rb,by+y1*rb,bz+z1*rb,bx+x0*rb,by+y0*rb,bz+z0*rb,c,k,k,k,ox,oy,oz);}}
// the drawn body with what has been eaten of its trunk gone. Works in the body's own frame, off the kind's whole mesh; C.cut: how many slices are off, −1 when only what is hard is left
function cutBody(c){const C=c.corpse,M=C.M,b=c.b,sl=M.sl,s=cutSlot(c);if(!s)return;const cu=b.cut,src=M.src.attributes,pa=src.position.array,na=src.normal.array,ca=src.color.array,pt=src.aPat?src.aPat.array:null,last=C.cut<0;let zc=0,st=1e9,z1=null;
  for(const q of M.steps)if(q.k==='cut'){if(z1!==null)st=Math.min(st,Math.abs(q.z-z1));z1=q.z;if(last||q.i<=C.cut)zc=q.z;}
  const ax=sl.ax,U=sl.u,W=sl.w,dir=M.dir,back=M.clade==='slowbloods',N=sl.N,rn=mulberry(C.seed^(C.cut*7919)),j=clamp(Math.floor((zc-sl.z0)/sl.dz),0,N-1),ra=Math.max(sl.a[j],1e-3),rb=Math.max(sl.b[j],1e-3),mu=sl.ca[j],mw=sl.cb[j],am=Math.min(ra,rb)*0.4,ja=Math.min(am,st*0.9),rj=mulberry(C.seed),J=[];for(let i=0;i<8;i++)J.push((rj()-0.5)*2*ja); // one ragged edge to a body, no deeper than a mouthful: nothing eaten comes back with the next (test/eating.js)
  const tris=cu.off[cu.off.length-1];cutRoom(s,Math.floor(tris*1.6)+520);CB.s=s;CB.n=0;
  const lev=(u,w)=>{const a=(Math.atan2(w-mw,u-mu)/TAU+1)*8,i=Math.floor(a)%8,f=a-Math.floor(a),r=Math.min(1,len3((u-mu)/ra,(w-mw)/rb,0));return zc+(J[i]+(J[(i+1)%8]-J[i])*f)*r;}; // the ragged line it is bitten off along: by the angle round the body
  const kz=zc+dir*Math.min(ra,rb)*0.35,K=[0,0,0];K[U]=mu;K[W]=mw;K[ax]=kz;const D=[0,0,0];D[ax]=-dir; // the wound is hollow: its middle is further in than its edge
  const bone=last&&back,sk=bone?0.8:1,tint=last&&M.clade==='hingeshells';
  const putFace=i=>{const q=i*9,f=M.inner,pale=tint&&!(f&&Math.abs(ca[q]*f[1]-ca[q+1]*f[0])<2e-3&&Math.abs(ca[q]*f[2]-ca[q+2]*f[0])<2e-3); // a whole face, as it is (or as the skull under it: drawn in, the colour of bone, the eyes' dark left); an empty shell pales on its outside, and its inside, the colour of its flesh in the dark, stays so (v11.NNN)
    for(let v=0;v<3;v++){const o=(i*3+v)*3;let x=pa[o],y=pa[o+1],z=pa[o+2],r=ca[o],g=ca[o+1],bl=ca[o+2];if(bone){x=x*sk;y=(y-mw)*sk+mw;if(r+g+bl>0.12){const h=0.86+0.14*((i*7)%5)/4;r=BONE[0]*h;g=BONE[1]*h;bl=BONE[2]*h;}}else if(pale&&r+g+bl>0.12){r=lerp(r,0.62,0.45);g=lerp(g,0.58,0.45);bl=lerp(bl,0.5,0.45);}
      cbVert(x,y,z,na[o],na[o+1],na[o+2],r,g,bl,bone||!pt?null:[pt[o],pt[o+1],pt[o+2]]);}};
  for(let i=0;i<cu.off[cu.core];i++){let k=0;for(let v=0;v<3;v++){const o=(i*3+v)*3,q=v*7;for(let e=0;e<3;e++){PC[q+e]=pa[o+e];PC[q+3+e]=ca[o+e];}const d=dir*(PC[q+ax]-lev(PC[q+U],PC[q+W]));PC[q+6]=d;if(d>0)k++;}
    if(k===3){putFace(i);continue;}if(k===0)continue;let n=0,e0=-1,e1=-1; // clipped: two or one corner in
    for(let v=0;v<3;v++){const p=v*7,q=((v+1)%3)*7,d0=PC[p+6],d1=PC[q+6];if(d0>0){for(let e=0;e<6;e++)QC[n*7+e]=PC[p+e];n++;}if((d0>0)!==(d1>0)){const f=d0/(d0-d1);for(let e=0;e<6;e++)QC[n*7+e]=PC[p+e]+(PC[q+e]-PC[p+e])*f;if(e0<0)e0=n;else e1=n;n++;}}
    const o=i*9,p3=pt?[pt[o],pt[o+1],pt[o+2]]:null,kx=bone?0:1;for(let v=1;v<n-1;v++)for(const q of [0,v,v+1]){const a=q*7;let r=QC[a+3],g=QC[a+4],bl=QC[a+5];if(bone&&r+g+bl>0.12){r=BONE[0]*0.9;g=BONE[1]*0.9;bl=BONE[2]*0.9;}cbVert(bone?QC[a]*sk:QC[a],bone?(QC[a+1]-mw)*sk+mw:QC[a+1],QC[a+2],na[o],na[o+1],na[o+2],r,g,bl,kx?p3:null);}
    if(e1>=0){const a=e0*7,q=e1*7,h=0.75+0.35*rn(),hol=last&&!back?0.35:1,m=bone?[0.2,0.16,0.13]:M.flesh;cbTri(QC[a]*(bone?sk:1),bone?(QC[a+1]-mw)*sk+mw:QC[a+1],QC[a+2],QC[q]*(bone?sk:1),bone?(QC[q+1]-mw)*sk+mw:QC[q+1],QC[q+2],K[0],K[1],K[2],m,1.12*h*hol,1.12*h*hol,0.62*h*hol,D[0],D[1],D[2]);}}
  // the pieces that ride the trunk (eyes, spines, plates): each stays or goes whole with the trunk under its middle; what is hard stays
  const P=specOf(c).parts;for(let k=0;k<P.length;k++){const r=b.built[k];if(!r)continue;for(let q=r.P[0];q<r.P[1];q++){const i0=cu.off[q],i1=cu.off[q+1];if(i1<=i0)continue;
      if(!M.hard[k]){let z=0;for(let i=i0*9+ax;i<i1*9;i+=3)z+=pa[i];z/=(i1-i0)*3;if(dir*(z-zc)<am*0.5||(last&&P[k].kind!=='eyes'))continue;if(last&&!back)continue;}for(let i=i0;i<i1;i++)putFace(i);}}
  if(back)cutBones(c,M,zc,last);else if(M.clade==='ringmouths'&&dir>0&&!b.F.cups){ // the pen in a soft one's back: a thin blade of horn, bare where the mantle is gone (one of cups has none)
    const n=5;for(let i=0;i<n;i++){const z0=sl.z0+(zc-sl.z0+am)*i/n+0.02,z1=sl.z0+(zc-sl.z0+am)*(i+1)/n+0.02,w=h=>Math.max(0.012,sliceAt(sl.a,sl,h)*0.16),y=h=>sliceAt(sl.cb,sl,h)+sliceAt(sl.b,sl,h)*0.45;for(const sd of [1,-1])for(const t2 of [0,1]){cbTri(-w(z0),y(z0),z0,w(z0),y(z0),z0,w(z1),y(z1),z1,PEN,1,0.9,1,0,sd,0);cbTri(-w(z0),y(z0),z0,w(z1),y(z1),z1,-w(z1),y(z1),z1,PEN,1,1,0.9,0,sd,0);if(t2===0)break;}}}
  s.n=CB.n;s.geo.setDrawRange(0,s.n);for(const a of [s.pos,s.nor,s.col,s.pat])a.needsUpdate=true;if(!M.src.boundingSphere)M.src.computeBoundingSphere();s.geo.boundingSphere=M.src.boundingSphere;b.body.geometry=s.geo;
  trimHits(b,M,zc);}
function trimHits(b,M,zc){if(M.sl.ax===2&&b.hit!==undefined)for(const h of b.hit){if(M.dir>0){h.a[2]=Math.max(h.a[2],zc);h.b[2]=Math.max(h.b[2],zc);}else{h.a[2]=Math.min(h.a[2],zc);h.b[2]=Math.min(h.b[2],zc);}}} // what is gone is not pushed against
function sliceAt(A,sl,z){const f=sl.dz>0?clamp((z-sl.z0)/sl.dz-0.5,0,sl.N-1):0,i=Math.min(sl.N-2,Math.floor(f));return A[i]+(A[i+1]-A[i])*(f-i);}
// a slowblood's backbone and ribs, where the trunk is off them: a bar down its middle to the root of the tail, and a pair of ribs to each step of its chest
function cutBones(c,M,zc,last){const sl=M.sl,L=sl.z1-sl.z0,y=z=>sliceAt(sl.cb,sl,z)+sliceAt(sl.b,sl,z)*0.3,n=7,z0=sl.z0+L*0.02,ze=zc+L*0.06;if(ze<=z0)return;const r=Math.max(0.012,Math.max(...sl.b)*0.1);
  for(let i=0;i<n;i++){const a=z0+(ze-z0)*i/n,b=z0+(ze-z0)*(i+1)/n,ra=r*(0.45+0.55*(a-z0)/L*1.4),rb=r*(0.45+0.55*(b-z0)/L*1.4);cbBar(0,y(a),a,0,y(b),b,Math.min(r,ra),Math.min(r,rb),5,BONE);}
  const m=9;for(let i=0;i<m;i++){const z=sl.z0+L*(0.2+0.62*i/(m-1));if(z>zc)break;const w=sliceAt(sl.a,sl,z)*0.86,h=sliceAt(sl.b,sl,z)*0.86,yc=sliceAt(sl.cb,sl,z),q=r*0.42;for(const sx of [1,-1]){cbBar(0,y(z),z,sx*w*0.92,yc+h*0.12,z-L*0.02,q,q*0.85,4,BONE);cbBar(sx*w*0.92,yc+h*0.12,z-L*0.02,sx*w*0.5,yc-h*0.72,z-L*0.035,q*0.85,q*0.4,4,BONE);}}}
// ---------- the mouthful ----------
const BP=V3(),BS=V3(),BM=V3();
// where the next mouthful of a body is, for one that comes at it from where o is: the middle of the fin or the tail that is next, a limb's own, or the edge of the wound on o's side of it
function siteOf(o,c,out){BN.copy(c.pos);const C=c.corpse,d=o.def;if((d.floor||d.legs)&&c!==o&&C.M&&C.M.sl&&C.stage<C.M.pool)return siteLow(o,c,out);return siteAt(o,c,out);}
// for what walks: it cannot get up to a fin over its head. The nearest of the fins and arms it can reach from the ground, or the skin in front of it
function siteLow(o,c,out){const C=c.corpse,M=C.M,top=o.pos.y+o.def.size*0.6,p=o.pos;c.g.updateMatrix();skinAt(o,c,null,out);let bd=len3(out.x-p.x,0,out.z-p.z),b=-1;
  for(let i=0;i<M.pool;i++){if(C.done>>i&1)continue;const s=M.steps[i];if(s.p)localToWorld(c,s.p,BM);else if(C.seat){const q=c.b.rigs[s.i].chains[s.j],k=Math.min(q.n,2)*3;BM.set(q.pts[k],q.pts[k+1],q.pts[k+2]);}else continue;if(BM.y>top||BM.y<p.y-o.def.size*0.5)continue;const e=len3(BM.x-p.x,0,BM.z-p.z);if(e<bd){bd=e;b=i;out.copy(BM);}}
  if(b>=0){C.next=b;BN.copy(out);}else if(C.next<0)C.next=nextLimb(o,c);return out;}
function siteAt(o,c,out){const C=c.corpse,M=C.M||(C.M=mealOf(c)),sl=M.sl;c.g.updateMatrix();if(C.stage<M.pool&&C.next<0)C.next=nextLimb(o,c);const s=M.steps[C.stage<M.pool?C.next:Math.min(C.stage,M.n-1)];
  if(s.k==='node'&&s.p)return localToWorld(c,s.p,out);
  if(s.k==='arm'){const q=c.b.rigs[s.i].chains[s.j],k=Math.min(q.n,2)*3;if(C.seat)return out.set(q.pts[k],q.pts[k+1],q.pts[k+2]);}
  if(s.k==='link'){const q=c.b.rigs[0].chains[0],k=Math.min(q.n,s.j)*3;if(C.seat)return out.set(q.pts[k],q.pts[k+1],q.pts[k+2]);}
  if(!sl)return out.copy(c.pos);
  let z=M.dir>0?sl.z0:sl.z1;for(let i=C.stage;i>=0;i--)if(M.steps[Math.min(i,M.n-1)].z!==undefined&&i<C.stage){z=M.steps[i].z;break;}
  return skinAt(o,c,z+M.dir*sl.dz*0.6,out);}
// the skin of the trunk on o's side of it: at z along it, or (null) the nearest to where o stands on what is left of it, its ends taken as round, so the way in to it is straight from any side
function skinAt(o,c,z,out){const C=c.corpse,sl=C.M.sl,e=c.g.matrix.elements,S2=C.s*C.s,dx=o.pos.x-c.pos.x,dy=o.pos.y-c.pos.y,dz=o.pos.z-c.pos.z,ax=sl.ax;let k=0.8,h=0;BL[0]=(e[0]*dx+e[1]*dy+e[2]*dz)/S2;BL[1]=(e[4]*dx+e[5]*dy+e[6]*dz)/S2;BL[2]=(e[8]*dx+e[9]*dy+e[10]*dz)/S2;
  if(z===null){let a=sl.z0,b=sl.z1;for(let i=0;i<C.stage;i++){const q=C.M.steps[i];if(q.z!==undefined){if(C.M.dir>0)a=Math.max(a,q.z);else b=Math.min(b,q.z);}}const m=(a+b)/2,r=Math.min((b-a)*0.4,(sliceAt(sl.a,sl,m)+sliceAt(sl.b,sl,m))*0.4);z=clamp(BL[ax],a+r,b-r);h=BL[ax]-z;k=0.95;}
  const a=sliceAt(sl.a,sl,z),b=sliceAt(sl.b,sl,z),ca=sliceAt(sl.ca,sl,z),cb=sliceAt(sl.cb,sl,z),u=BL[sl.u]-ca,w=BL[sl.w]-cb,l=k/(k<0.9?len3(u,w,0)||1:len3(u/a,w/b,h/((a+b)/2))||1);
  BL[sl.u]=ca;BL[sl.w]=cb;BL[ax]=z;localToWorld(c,BL,BN);BL[sl.u]=ca+u*l*(k<0.9?a:1);BL[sl.w]=cb+w*l*(k<0.9?b:1);BL[ax]=z+h*l;return localToWorld(c,BL,out);}
const BL=[0,0,0],BN=V3(); // BN: the middle of the trunk under the last such place, or of the body: what walks stands off along the line from there out through its skin, so never inside it
// at a body to eat: its mouth is brought to the mouthful, and kept on it as the body gets shorter. at: how near its middle must be to the body's to eat, as before (what it eats by the second is
// unchanged); sp: how fast it comes. True while it eats
function dine(c,f,dt,at,sp){const C=f.corpse,p=c.pos,dist=p.distanceTo(f.pos),d=c.def,nose=noseD(c)||d.size*0.45;
  if(!C){if(dist>at)seek(c,f.pos,sp,dt,1.4);else{c.vel.multiplyScalar(1-3*dt);if(d.floor)c.vel.y-=(c.vel.y+0.5)*Math.min(1,4*dt);eatAt(c,f,dt);}c.face=dist<at*1.4?f.pos:null;return dist<=at;} // a clutch of eggs
  const P=c.chewP||(c.chewP=V3());siteOf(c,f,P);const W=WAYS[wayOf(c,true)],ph=c.chewF>=frameNo-2?c.chew:0,wk=d.floor||d.legs,back=nose*(0.94+W.pull*(wk?0.4:1)*smooth(0.55,0.85,ph)*(1-smooth(0.9,1,ph))),ax=P.x-BN.x,az=P.z-BN.z,sk=wk&&ax*ax+az*az>0.01,hx=sk?ax:p.x-P.x,hz=sk?az:p.z-P.z,hl=Math.sqrt(hx*hx+hz*hz)||1,up=wk?0:0.36,ck=back*Math.sqrt(1-up*up)/hl;
  BP.set(P.x+hx*ck,P.y+back*up,P.z+hz*ck);if(wk)BP.y=p.y;const off=BP.distanceTo(p),eats=dist<=at||off<Math.max(0.25,nose*0.35); // BP: where it must be for its mouth to be there, its head a little down
  seek(c,BP,eats?Math.min(sp,0.05+off*1.6):sp,dt,eats?3.5:1.4);if(eats){if(d.floor)c.vel.y-=(c.vel.y+0.5)*Math.min(1,4*dt);eatAt(c,f,dt);}
  if(off<nose+1.5){c.eatB=f;c.eatF=frameNo;}c.face=off<nose*2+2?P:null;return eats;} // eatB: at its mouthful the two are not pushed apart, as a hold's are not (physics.js resolveBodies): what a body is pushed with is a round bar as thick as its middle, and at its thin ends that kept a mouth a metre off it
// a step of a mouthful (eatAt, creatures_ai.js): the mouth opens, shuts on it, the head shakes it loose and draws back, and it comes away (biteLands). The player's own bite is one mouthful
function eatSeen(o,c,dt){const C=c.corpse;C.eatT=t;if(o===player){biteLands(o,c);return;}const W=WAYS[wayOf(o,true)];
  if(o.chewF<frameNo-3){o.chew=0;if(t-C.biteT>30)C.biteT=t;if(o.chewP&&t-C.biteT<EATEN.wait&&mouthOf(o,BP).distanceTo(o.chewP)>0.35+noseD(o)*0.4)return;}o.chewF=frameNo; // by the rules it eats once it is within its reach; what is seen begins when its mouth is there, or it has been as near as it can come a while
  const T=W.t*clamp(Math.pow(o.def.size/2,0.25),0.7,1.7),p0=o.chew,p1=p0+dt/T;o.chew=p1%1;
  {const k=p1<0.28?smooth(0,0.2,p1):p1<0.38?1-smooth(0.28,0.38,p1)*0.8:p1>0.86?0.2+0.35*smooth(0.86,0.95,p1)*(1-smooth(0.95,1,p1)):0.2;o.st.strike=Math.max(o.st.strike,k*1.12);
    o.shakeYaw=p1>0.38&&p1<0.86?W.shake*Math.sin((p1-0.38)*T*W.hz*TAU)*smooth(0.38,0.46,p1)*(1-smooth(0.8,0.86,p1)):0;}
  if(p0<0.84&&p1>=0.84)biteLands(o,c);}
// it has let go: the shake is over (updateCreatures, each living animal each step)
function chewEnd(c){if(c.chewF>=0&&c.chewF<frameNo-3){c.chewF=-1;c.chew=0;c.shakeYaw=0;c.eatB=null;}}
// a mouthful comes away: what has gone from the body goes from the picture (eatenTo), a piece into the mouth, blood and a few scraps
function biteLands(o,c){const C=c.corpse;siteOf(o,c,BS);if(o===player&&C.M.sl){skinAt(o,c,null,BS);mouthOf(o,BP);const e=BS.distanceTo(BP);if(e>0.01)BS.lerp(BP,Math.min(1,0.22/e));}C.biteT=t; // yours comes off the skin in front of you, whichever fin the weight is taken from, and is let go a hand towards your mouth: at the skin itself the blood was inside the body
  snackAt(BS.x,BS.y,BS.z);if(!c.g.visible)return;const M=C.M,st=C.stage<M.pool?'node':C.stage<M.n?M.steps[C.stage].k:'',n=eatenTo(c);tug(o,c);if(c.pos.distanceTo(player.pos)>EATEN.see)return;
  const W=WAYS[wayOf(o,true)],g=o===player?Math.max(0.13,gapeOf(o)):gapeOf(o)||o.def.size*0.06,sz=clamp(Math.min(g*0.9,C.H.r*C.s*0.8),0.025,0.55),cl=M.clade,col=M.flesh,dry=c.sub<0.5||st==='bones';
  if(!dry)for(let i=0;i<3;i++)bloodBurst(BP.set(BS.x+rnd(-1.3,1.3)*sz,BS.y+rnd(-0.5,1.1)*sz,BS.z+rnd(-1.3,1.3)*sz),2+Math.round(sz*3),cl,0.35+sz*0.5);fxEmit(2,BS.x,BS.y,BS.z,4,0.6,col);
  bitTo(BS.x,BS.y,BS.z,sz*(n>0?1:0.7),st==='bones'?BONE:col,o);for(let i=0;i<W.bits;i++)bitDrop(BS.x,BS.y,BS.z,sz*(0.22+Math.random()*0.25),col,0.5);
  if(n>0&&st!=='cut'&&st!=='bones'){bodyColor(c,FX_BODY);bitDrop(BS.x,BS.y,BS.z,sz*0.6,FX_BODY,0.4);}}
// the pull of a mouthful torn off: the body comes a little way with it, the smaller what is left of it the further
function tug(o,c){const w=wayOf(o,true);if(w!=='tear'&&w!=='swallow')return;const C=c.corpse,m=(o.mass0||c.mass0)/Math.max(1,c.mass0*(0.15+0.85*c.flesh/C.m0)),v=Math.min(0.45,0.25*m),dx=o.pos.x-c.pos.x,dy=o.pos.y-c.pos.y,dz=o.pos.z-c.pos.z,d=len3(dx,dy,dz);if(d<0.01||v<0.04)return;C.rest=false;C.still=0;C.ease=0;c.vel.x+=dx/d*v;c.vel.y+=Math.max(0,dy/d*v)+v*0.3;c.vel.z+=dz/d*v;}
// a step of what the water and the small life in it take (updateCarcass): with nobody at it a body comes apart by itself, a few crumbs and no blood; and one that comes into sight is at once as far gone as it is
function waterTakes(c,vis,dt){const C=c.corpse;if(!vis){C.seen=false;return;}if(!C.seen){C.seen=true;C.eatT=t-EATEN.decay;if(c.flesh<C.m0*0.99)eatenTo(c);return;}
  if(t-C.eatT<EATEN.decay)return;C.eatT+=0.5;if(c.flesh>C.m0*0.99||!eatenTo(c))return;if(c.pos.distanceTo(player.pos)>EATEN.see)return;const M=C.M;siteOf(c,c,BS);for(let i=0;i<3;i++)bitDrop(BS.x,BS.y,BS.z,clamp(C.H.r*C.s*0.25,0.02,0.3)*(0.5+Math.random()*0.5),M.flesh,0.15);fxEmit(2,BS.x,BS.y,BS.z,5,0.3,M.flesh);}
const EATEN={see:110,decay:3,wait:3,gulp:0.42,fry:22,fryT:25}; // m past which nothing is shown of a mouthful; s after the last one before the water takes the next step; s an eater within reach is waited for to bring its mouth to the place; s a small animal takes to go down; how far (m) and how long (s) after it small fry come to a mouthful
// ---------- the bits ----------
// What comes off a body is a few chunky pieces of it, each a thing in the water: one goes into the mouth, some sink and lie on the ground till they are gone into it, or till a small fish has
// them. A fixed number, one draw while there are any, moved once a frame (fx.js updateDebris): they are only seen, and the sim reads nothing of them (Math.random is theirs)
const BIT_N=Q.tier==='low'?40:90,BITS=[];for(let i=0;i<BIT_N;i++)BITS.push({on:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,ux:0,uy:1,uz:0,a:0,w:0,s:0,l:1,f:1,wd:1,age:0,life:0,gy:0,gt:0,to:null,k:1,r:0,g:0,b:0}); // on: 0 not, 1 in the water, 2 into a mouth, 3 on the ground, 4 hanging out of a mouth (v11.497); l, f, wd: how long, thick and wide it is for its size: a leaf is a long flat one
let bitI=0,bitLive=0,bitNew=false,bitMesh=null,bitF=0;
function bitTake(x,y,z,s,c){let b=null;for(let k=0;k<BIT_N;k++){const q=BITS[(bitI+k)%BIT_N];if(!q.on){b=q;bitI=(bitI+k+1)%BIT_N;break;}}if(!b){for(let k=0;k<BIT_N&&!b;k++){const q=BITS[(bitI+k)%BIT_N];if(q.on===3){b=q;bitI=(bitI+k+1)%BIT_N;}}}if(!b)return null; // all in use: one that is lying on the ground gives up its place, never one that is moving
  b.x=x;b.y=y;b.z=z;b.s=s;b.l=b.f=b.wd=1;b.r=c[0]*(0.85+Math.random()*0.3);b.g=c[1]*(0.85+Math.random()*0.3);b.b=c[2]*(0.85+Math.random()*0.3);b.age=0;b.gt=0;b.k=0.6+Math.random()*0.8;b.a=Math.random()*TAU;const u=Math.random()*2-1,h=Math.random()*TAU,r=Math.sqrt(1-u*u);b.ux=r*Math.cos(h);b.uy=u;b.uz=r*Math.sin(h);b.to=null;bitNew=true;return b;}
function bitDrop(x,y,z,s,c,sp){const b=bitTake(x+(Math.random()-0.5)*s,y+(Math.random()-0.5)*s,z+(Math.random()-0.5)*s,s,c);if(!b)return null;b.on=1;b.vx=(Math.random()-0.5)*2*sp;b.vy=(Math.random()-0.3)*sp;b.vz=(Math.random()-0.5)*2*sp;b.w=1+Math.random()*3;b.life=14+Math.random()*16;b.gy=floorAt(b.x,b.z,b.y);return b;}
function bitTo(x,y,z,s,c,o){const b=bitTake(x,y,z,s,c);if(!b)return;b.on=2;b.to=o;b.vx=x;b.vy=y;b.vz=z;b.w=0.5;b.gt=0.22+0.06*Math.min(8,mouthOf(o,BP).distanceTo(b));b.life=0.55+b.gt;} // vx..: where it set out from
// a leaf that hangs out of a mouth and is drawn in, L long, over T seconds (v11.497, grazing.js). at: where along its lips, -1 to 1. vx: that; vy: how far it stands up
function bitHang(o,L,T,c,at){const b=bitTake(o.pos.x,o.pos.y,o.pos.z,L,c);if(!b)return;b.on=4;b.to=o;b.vx=at;b.vy=0.25-Math.random()*0.4;b.vz=0.55+Math.random()*0.35;b.f=0.06;b.wd=0.15+Math.random()*0.06;b.life=T;b.w=5+Math.random()*3;}
const LEAF_Q=[0,0,0,1];
// the turn that lays a piece's length along (x, y, z), a unit
function leafAlong(x,y,z){const w=1+x;if(w<1e-3){LEAF_Q[0]=0;LEAF_Q[1]=0;LEAF_Q[2]=1;LEAF_Q[3]=0;return;}const k=1/Math.sqrt(2*w);LEAF_Q[0]=0;LEAF_Q[1]=-z*k;LEAF_Q[2]=y*k;LEAF_Q[3]=w*k;}
// where an animal's mouth is, and the way it faces (BM); a bell's is under it
function mouthOf(o,out){const g=gripOf(o),q=o.g.quaternion;BM.set(2*(q.x*q.z+q.w*q.y),2*(q.y*q.z-q.w*q.x),1-2*(q.x*q.x+q.y*q.y));if(!g){if(cladeOf(o)==='drifters'){BM.set(0,-1,0);out.copy(o.pos);out.y-=(o.def?o.def.size:1)*0.3;return out;}out.copy(o.pos).addScaledVector(BM,(o.def?o.def.size:1)*0.45);return out;}
  const s=o.g.scale.x;out.set(g.at[0]*s,g.at[1]*s,g.at[2]*s).applyQuaternion(q).add(o.g.position);return out;}
function updateBits(dt){gulpFrame(dt);if(!bitLive&&!bitNew){if(bitMesh)bitMesh.visible=false;return;}
  if(!bitMesh){const geo=merge([part(G.sph(0.5,5,3),0,0,0,[1,1,1],{s:[1,0.62,0.8],r:[0.3,0.4,0.2]}),part(G.sph(0.3,4,2),0.24,0.12,0.1,[0.86,0.86,0.86],{r:[0.5,0.1,0.7]})]);patternOn(geo,[0,0,0]);bitMesh=new THREE.InstancedMesh(geo,MAT,BIT_N);cutFit(MAT,geo);bitMesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(BIT_N*3).fill(1),3);bitMesh.frustumCulled=false;bitMesh.castShadow=false;scene.add(bitMesh);}
  let n=0;const A=bitMesh.instanceMatrix.array,K=bitMesh.instanceColor.array,kd=1-Math.exp(-3*dt);bitF++;bitNew=false;
  for(let i=0;i<BIT_N;i++){const b=BITS[i];if(!b.on)continue;b.age+=dt;let s=b.s,sl=b.l,hang=false;
    if(b.on===2){const o=b.to;if(!o||o.gone||!o.g||b.age>b.life){b.on=0;b.to=null;continue;}
      mouthOf(o,BP);const u=smooth(0,b.gt,b.age),v=smooth(b.gt+0.08,b.life,b.age),h=Math.max(b.s*0.5,noseD(o)*0.05)-v*(noseD(o)*0.3+b.s);b.x=b.vx+(BP.x+BM.x*h-b.vx)*u;b.y=b.vy+(BP.y+BM.y*h-b.vy)*u;b.z=b.vz+(BP.z+BM.z*h-b.vz)*u;s*=1-0.45*v;b.a+=b.w*dt;} // held at the lips, then in
    else if(b.on===4){const o=b.to;if(!o||o.gone||!o.g||b.age>b.life){b.on=0;b.to=null;continue;}if(!o.alive&&o!==player){b.on=1;b.to=null;b.vx=b.vy=b.vz=0;b.w=1.5;b.life=4;b.s*=0.4;b.l=1.5;continue;} // it lets go of it
      mouthOf(o,BP);const l=Math.sqrt(BM.x*BM.x+BM.z*BM.z)||1,sx=BM.z/l,sz=-BM.x/l,g=gapeOf(o)*0.42,u=clamp(b.age/b.life,0,1),v=clamp(u+0.035*Math.sin(b.age*b.w*2)*(1-u),0,1);sl=1-0.97*v*v*(1.6-0.6*v); // in by small pulls, the last of it quickest
      let dx=BM.x*b.vz+sx*b.vx*0.85,dy=Math.max(BM.y,-0.15)*b.vz+b.vy-0.12*Math.sin(b.age*b.w),dz=BM.z*b.vz+sz*b.vx*0.85;const q=1/(Math.sqrt(dx*dx+dy*dy+dz*dz)||1);dx*=q;dy*=q;dz*=q;const h=b.s*sl*0.5-b.s*0.06,k=g*(1.2-1.1*u);b.x=BP.x+BM.x*k+sx*b.vx*g+dx*h;b.y=BP.y+BM.y*k+dy*h;b.z=BP.z+BM.z*k+sz*b.vx*g+dz*h;leafAlong(dx,dy,dz);hang=true;}
    else if(b.on===1){const f=-0.16-0.45*Math.sqrt(b.s)*b.k*(b.f<1?0.6:1);b.vx+=(CURV.x+Math.sin(b.age*1.7+b.a)*0.06-b.vx)*kd;b.vy+=(f-b.vy)*kd;b.vz+=(CURV.z+Math.cos(b.age*1.3+b.a)*0.06-b.vz)*kd;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.a+=b.w*dt*0.5;
      b.gt-=dt;if(b.gt<=0){b.gt=0.5;b.gy=floorAt(b.x,b.z,b.y);}if(b.y<b.gy+b.s*0.22){b.y=b.gy+b.s*0.22;b.on=3;b.age=0;}else if(b.age>90)b.on=0;}
    else{if(b.age>b.life){const k=(b.age-b.life)/2.5;if(k>=1){b.on=0;continue;}s*=1-0.4*k;b.y-=b.s*0.45*dt/2.5;}} // it goes into the silt
    if(hang)_q.set(LEAF_Q[0],LEAF_Q[1],LEAF_Q[2],LEAF_Q[3]);else{const sn=Math.sin(b.a/2);_q.set(b.ux*sn,b.uy*sn,b.uz*sn,Math.cos(b.a/2));}BS.set(b.x,b.y,b.z);BW.set(s*sl,s*b.f,s*b.wd);_m.compose(BS,_q,BW);A.set(_m.elements,n*16);K[n*3]=b.r;K[n*3+1]=b.g;K[n*3+2]=b.b;n++;}
  bitLive=n;bitMesh.count=n;bitMesh.visible=n>0;if(n){bitMesh.instanceMatrix.needsUpdate=true;bitMesh.instanceColor.needsUpdate=true;}
  if(n){const b=BITS[bitF%BIT_N];if((b.on===1||b.on===3)&&b.age>1.2)for(const c of nearList){if(c.def.role!=='boid'||!c.alive)continue;const dx=c.pos.x-b.x,dy=c.pos.y-b.y,dz=c.pos.z-b.z;if(dx*dx+dy*dy+dz*dz<0.8+c.def.size){b.on=2;b.to=c;b.vx=b.x;b.vy=b.y;b.vz=b.z;b.age=0;b.gt=0.3;b.life=0.7;break;}}}} // one bit a frame is looked at: the small fish by it has it
// ---------- small fry at a meal ----------
// A mouthful in the water draws the small schools near it to its scraps (a school that nothing is frightening: creatures_ai.js updateSchools). The sim's own: four places, the last ones, by its clock
const SNACKS=[];for(let i=0;i<4;i++)SNACKS.push({x:0,y:0,z:0,t:-1e9});let snackI=0,snackT=-1e9;
function snackAt(x,y,z){snackT=t;for(const s of SNACKS)if(t-s.t<EATEN.fryT&&(s.x-x)*(s.x-x)+(s.y-y)*(s.y-y)+(s.z-z)*(s.z-z)<16){s.x=x;s.y=y;s.z=z;s.t=t;return;}const s=SNACKS[snackI];snackI=(snackI+1)%4;s.x=x;s.y=y;s.z=z;s.t=t;}
function snackFor(s){if(s.threat||s.rest||!s.members.length||s.members[0].def.role!=='boid')return false;for(const q of SNACKS){if(t-q.t>EATEN.fryT)continue;const dx=q.x-s.pos.x,dy=q.y-s.pos.y,dz=q.z-s.pos.z;if(dx*dx+dy*dy+dz*dz<EATEN.fry*EATEN.fry){s.target.set(q.x+0.8*Math.sin(t*0.9),q.y-0.3,q.z+0.8*Math.cos(t*0.7));s.t=1.5;return true;}}return false;}
// ---------- the small prey ----------
// What is taken whole is out of the world at the moment it is taken, as before (kill); what is seen is its body, drawn on from there: into the mouth that has it, head or tail first, and gone
// inside half a second. One that died with nothing to eat it sinks and lies till it is gone into the ground. A few at a time, on the kind's own far body: nothing is built
const GULPS=[],GULP_N=Q.tier==='low'?5:10;let gulpLive=0,gulpLay=false; // gulpLay: this one is held at the mouth by claws (weapons.js wpnGrip): it is eaten as it lies in them, not turned to go in head first
function gulpShow(c,by){if(!c.g.visible||c.kind==='lab'||c.pos.distanceTo(player.pos)>EATEN.see)return;let src=c.lodMeshes&&c.lodMeshes.length?c.lodMeshes[0]:c.b.body;if(!SHARED_GEO.has(src.geometry))src=c.b.body;if(!SHARED_GEO.has(src.geometry)||c.corpse&&c.corpse.stage>0)return;
  let q=null;for(const g of GULPS)if(!g.on){q=g;break;}if(!q&&GULPS.length<GULP_N){q={on:0,m:new THREE.Mesh(src.geometry,src.material),by:null,age:0,T:0,x:0,y:0,z:0,qx:0,qy:0,qz:0,qw:1,s:1,len:0,gy:0,vx:0,vy:0,vz:0,n:1,k:0,lay:false,ox:0,oy:0,oz:0,cl:'',cr:0,cg:0,cb:0};q.m.visible=false;q.m.castShadow=false;scene.add(q.m);GULPS.push(q);}
  if(!q)for(const g of GULPS)if(!g.by&&(!q||g.age>q.age))q=g;if(!q)return;
  const a=c.g.quaternion;q.m.geometry=src.geometry;q.m.material=src.material;q.by=by&&by.g?by:null;q.on=1;q.age=0;q.T=EATEN.gulp*clamp(0.8+c.def.size*0.35,0.8,2.2);q.x=c.g.position.x;q.y=c.g.position.y;q.z=c.g.position.z;q.qx=a.x;q.qy=a.y;q.qz=a.z;q.qw=a.w;q.s=c.g.scale.x;q.len=c.def.size;q.vx=c.vel.x;q.vy=c.vel.y;q.vz=c.vel.z;q.gy=floorAt(q.x,q.z,q.y);q.m.position.set(q.x,q.y,q.z);q.m.quaternion.copy(a);q.m.scale.setScalar(q.s);q.m.visible=true;gulpLive++;
  q.n=1;q.k=0;q.lay=gulpLay&&!!q.by;q.cl=cladeOf(c);bodyColor(c,FX_BODY);q.cr=FX_BODY[0];q.cg=FX_BODY[1];q.cb=FX_BODY[2];
  if(q.lay){const u=by.g.quaternion;_q.set(-u.x,-u.y,-u.z,u.w);BS.copy(c.g.position).sub(mouthOf(by,BP)).applyQuaternion(_q);q.ox=BS.x;q.oy=BS.y;q.oz=BS.z;_q.multiply(a);q.qx=_q.x;q.qy=_q.y;q.qz=_q.z;q.qw=_q.w;const g=gapeOf(by)||(by.def?by.def.size:1)*0.06;q.n=clamp(Math.ceil(c.def.size/(g*3)),2,4);q.T=0.35+q.n*0.35;fxScraps(c,c.pos,3);if(c.sub>0.5)bloodBurst(c.pos,2,q.cl,0.3);} // where it lies to the mouth, and to who has it
  else if(q.by){const r=headR(c)||c.def.size*0.12,g=gapeOf(by)||(by.def?by.def.size:1)*0.06;if(r>g*0.75){q.n=clamp(Math.ceil(r/g*2),2,5);q.T=0.45+q.n*0.5;}fxScraps(c,c.pos,3);if(q.n>1&&c.sub>0.5)bloodBurst(c.pos,2,q.cl,0.3);}} // wider than the mouth: held at it and taken in so many bites
function gulpFrame(dt){if(!gulpLive)return;gulpLive=0;for(const q of GULPS){if(!q.on)continue;q.age+=dt;const m=q.m;
    if(q.by){const o=q.by;if(o.gone||!o.g||q.age>=q.T){q.on=0;q.by=null;m.visible=false;continue;}gulpLive++;mouthOf(o,BP);const k=q.age/q.T;if(o.st&&o!==player){o.st.strike=Math.max(o.st.strike||0,1-smooth(0.6,0.85,k));o.st.fed=2;}/* fed: its mouth is open for what goes in, and it strikes at nothing (creatures_spec.js, the catchers) */const u=smooth(0,q.n>1?0.3:0.5,k);let v=smooth(0.42,1,k),z=1-0.5*v;if(q.n>1){const f=clamp((q.age-0.35)/(q.T-0.35),0,0.999),b=Math.floor(f*q.n);v=(b+smooth(0.55,1,f*q.n-b))/q.n*0.8;z=1-0.75*b/q.n;
          if(b>q.k){q.k=b;const w=gapeOf(o)||0.1;FX_BODY[0]=q.cr;FX_BODY[1]=q.cg;FX_BODY[2]=q.cb;bloodBurst(m.position,2,q.cl,0.3);bitDrop(m.position.x,m.position.y,m.position.z,Math.min(w*0.5,0.3),FLESH[q.cl]||FLESH.slowbloods,0.4);bitDrop(m.position.x,m.position.y,m.position.z,Math.min(w*0.4,0.2),FX_BODY,0.4);if(o.st)o.st.strike=Math.max(o.st.strike||0,0.8);}}
        if(q.lay){const w=1-0.9*v,a=o.g.quaternion;BS.set(q.ox*w,q.oy*w,q.oz*w).applyQuaternion(a);m.position.copy(BP).add(BS);_q.set(q.qx,q.qy,q.qz,q.qw);m.quaternion.copy(a).multiply(_q);m.scale.setScalar(q.s*z);continue;}
        const h=q.len*0.42*(1-2.1*v);
      m.position.set(q.x+(BP.x+BM.x*h-q.x)*u,q.y+(BP.y+BM.y*h-q.y)*u,q.z+(BP.z+BM.z*h-q.z)*u);_q.set(q.qx,q.qy,q.qz,q.qw);const fx=2*(q.qx*q.qz+q.qw*q.qy),fy=2*(q.qy*q.qz-q.qw*q.qx),fz=1-2*(q.qx*q.qx+q.qy*q.qy),head=fx*BM.x+fy*BM.y+fz*BM.z<0;BW.set(0,0,1);BS.copy(BM);if(head)BS.multiplyScalar(-1);BQ.setFromUnitVectors(BW,BS);m.quaternion.copy(_q).slerp(BQ,u);m.scale.setScalar(q.s*z);}
    else{gulpLive++;const g=q.gy+q.len*0.12;if(q.age>40){q.on=0;m.visible=false;gulpLive--;continue;}q.vx+=(CURV.x-q.vx)*Math.min(1,2*dt);q.vz+=(CURV.z-q.vz)*Math.min(1,2*dt);q.vy+=(-0.28-q.vy)*Math.min(1,2*dt);
      if(m.position.y>g){m.position.x+=q.vx*dt;m.position.y=Math.max(g,m.position.y+q.vy*dt);m.position.z+=q.vz*dt;const w=0.7*dt;BQ.set(0,0,Math.sin(w/2),Math.cos(w/2));m.quaternion.multiply(BQ);if((bitF&15)===0)q.gy=floorAt(m.position.x,m.position.z,m.position.y);}else if(q.age>34)m.position.y-=q.len*0.05*dt;}}}
// ---------- what is hard ----------
const BARE=[];
// the last of the flesh is gone (updateCarcass): what is hard stays where it lies for REMAIN.t. True if anything of it does
function corpseBare(c){const C=c.corpse;if(!c.g.visible)return false;eatenTo(c);if(!C.M.keeps||C.H.chain&&C.links<0)return false;C.bare=t;const k=carcasses.indexOf(c);if(k>=0)carcasses.splice(k,1);BARE.push(c);
  if(c.fall){const F=C.F=c.fall,ch=c.chunk;F.c=null;c.fall=null;F.bare=c;if(ch&&chunks.get(ch.k)===ch)fallShow(F,ch);}let n=0;for(const q of BARE)if(!q.gone)BARE[n++]=q;BARE.length=n;if(n>(Q.tier==='low'?4:8)){const o=BARE.shift();o.corpse.bare=-1e9;}return true;}
function bareStep(c,dt,dp){const C=c.corpse,old=t-C.bare>REMAIN.t;corpseMove(c,dt,dp);
  if(dp>c.lodFar*(old?REMAIN.far:1)){bareGone(c);return;}
  if(old&&(!C.F||FALLS.indexOf(C.F)<0)){c.pos.y-=REMAIN.sink*dt;c.g.position.y=c.pos.y;if(c.pos.y<C.g0-C.H.R*C.s)bareGone(c);}} // a fall's stay till they are out of sight: its bones are the fall's from then (creatures_ai.js fallShow)
function bareGone(c){const F=c.corpse.F,ch=c.chunk;removeCreature(c);if(F&&FALLS.indexOf(F)>=0&&!F.c&&ch&&chunks.get(ch.k)===ch){fallHide(F);fallShow(F,ch);}}
// ---------- the bodies a cell held ----------
// A big body is a fall and has its own record (creatures_ai.js FALLS). The rest, to v11.481, were lost with their cell and in a save; now each is a short record while its cell is away: what it is,
// where and how it lies, what is left of it and when that was — it rots on by the clock. The last BODY_N of them
const BODY_N=60,BODIES=[];
function bodyOut(c){const C=c.corpse,q=c.g.quaternion,r=(v,n)=>Math.round(v*n)/n;return {kind:c.kind,x:r(c.pos.x,1e3),y:r(c.pos.y,1e3),z:r(c.pos.z,1e3),q:[r(q.x,1e4),r(q.y,1e4),r(q.z,1e4),r(q.w,1e4)],m0:r(C.m0,1e5),flesh:r(c.flesh,1e5),seed:C.seed,ent:c.ent,var:c.seed===undefined?-1:c.seed,k:r(c.k,1e4),juv:c.juv>0,soft:!!c.soft,d:r(nowD(),1e5)};}
function bodyKept(c){return c.dead&&!c.gone&&!c.fall&&!!c.corpse&&c.flesh>0&&!c.corpse.bare&&c.kind!=='lab';}
function bodiesUnload(ch){for(const c of ch.creatures)if(bodyKept(c)){BODIES.push(bodyOut(c));if(BODIES.length>BODY_N)BODIES.shift();}}
function bodiesLoad(ch){for(let i=BODIES.length-1;i>=0;i--){const R=BODIES[i];if(cellOf(R.x)!==ch.i||cellOf(R.z)!==ch.j)continue;BODIES.splice(i,1);if(!DEFS[R.kind])continue;const fl=R.flesh-R.m0*Math.max(0,nowD()-R.d)/ECO.carc;if(!(fl>0))continue;
    const c=spawn(ch,R.kind,V3(R.x,R.y,R.z),mulberry(R.seed),{ent:R.ent,juv:R.juv,seed:R.var<0?undefined:R.var,soft:R.soft,k:R.k});c.alive=false;c.dead=true;c.flesh=fl;c.g.quaternion.set(R.q[0],R.q[1],R.q[2],R.q[3]);carcasses.push(c);corpseMake(c,R.m0,R.seed);corpseSettle(c);}}
function bodiesOut(){const A=BODIES.slice();for(const c of carcasses)if(bodyKept(c))A.push(bodyOut(c));return A.slice(-BODY_N);} // the save (save.js): those away, and those here
function bodiesIn(a){BODIES.length=0;if(!Array.isArray(a))return;for(const o of a){if(!o||!DEFS[o.kind]||!Array.isArray(o.q)||o.q.length!==4)continue;const R={kind:o.kind,q:o.q.map(Number),juv:!!o.juv,soft:!!o.soft};let ok=R.q.every(Number.isFinite);for(const k of ['x','y','z','m0','flesh','seed','ent','var','k','d']){R[k]=+o[k];if(!Number.isFinite(R[k]))ok=false;}if(ok&&R.m0>0&&R.k>0.2&&R.k<5)BODIES.push(R);if(BODIES.length>=BODY_N)break;}}
