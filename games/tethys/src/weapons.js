// weapons.js — a weapon hits where it is drawn (v11.NNN; the person, 31 Dec 2026: "Weaponry should recieve some attention so that the hitboxes are accurate and
// you can physically use your weapons to harm or hunt"). To here a claw or a spear landed when two bodies were near (creatures_ai.js reachOf, combat.js
// playerTarget): of sixty blows of a hood on a body it wanted, forty-nine fell with nothing of the claws on it, up to 1.6 m off. Now:
//   the edge    each piece of the drawn weapon is a segment with a radius, fitted to its built geometry (edgeFit) — nothing about it is typed by hand — and carried by the
//               node the anim turns, so it is where the picture has it
//   the sweep   from where it was a step ago to where it is, in the frame of the body it may meet (wpnSweep), against that body's own capsules (physics.js
//               shapesW). The first crossing is the hit: the point, the capsule, how fast. No crossing, no hit
//   the strike  a limb that is drawn back, goes out along its joints' own path, stops on what it meets and comes back (Wpn, the phases below). Nothing turns it toward anything
//   the force   combat.js's for the muscle (thruK); for a point, the two bodies' closing speed and masses as well, and it goes in as far as that takes it
// Wired so far (WPN_AI, WPN_ME): the hood's claws, and the player's claws and spears. The rest land as they did
const WPN_AI={hood:1},WPN_ME={claws:1,spears:1};
// the joints of a limb by style, the angles (rad) of each pose; claws: the upper arm's pitch, its yaw (outward), the lower arm's pitch; spears: the shaft's pitch, how far it is slid along itself (its
// lengths), nothing. rest: carried; drawn: cocked; out: shut (claws), thrust home (spears)
const WPN_POSE={claws:{rest:[0,0,0],drawn:[-0.6,0.4,-0.5],out:[0.8,-0.25,1.1]},spears:{rest:[Math.PI*0.92,0,0],drawn:[0.06,-0.36,0],out:[0.06,0,0]}};
// the limb's clock, s: draw (the player's own; a hunter's is its tell), out, stay (what it did is seen), back; ref: the limb's length (m) they are for — a longer one is slower by the root of it
const WPN={claws:{draw:0.12,out:0.15,stay:0.12,back:0.4,ref:1.2},spears:{draw:0.26,out:0.1,stay:0.12,back:0.45,ref:3},
  K:9, // the samples of the path the limb takes, kept once a body (wpnMeets, the hunters' aim)
  skin:0.03, // m: how near is touching
  slow:2,felt:3.5, // m/s: a point that comes slower than slow pushes and does not pierce (the body gives way before the force has built); a blow that does not get in is felt from felt
  thin:0.05, // the least a point must get in to be in, a share of the struck capsule's radius (a covering's thickness)
  limb:0.04, // the share of the striker's mass that is behind a limb that hits (the shove it gives)
  rush:0.22, // s: how much longer a hunter's rush may run than its strike did, its claws open, before they shut on water. By this a hood kills a swimmer as often as it did (51 of 60 in a minute, 52 to v11.493; at 0.15 s 46)
  give:0.3,swing:4, // rad, rad/s: how far what is held in it can turn from the way it lay when it was taken, and how fast the grip brings a lighter body back to that
  span:0.8, // how thick a body the claws get round, its radius as a share of the piece that hooks over it; anything thicker is cut or pushed
  haul:0.5,wrap:11,joint:10,slide:3, // the grip: s to draw a body in to the mouth; rad/s a claw goes round its skin; rad/s its joints turn; m/s it slides along it
  round:[0.6,-0.3,0.75], // where on the body the claws want to be, from its axis: out to their own side, under it, and past it (the mouth has the near side)
  slip:0.4, // s: neither claw round it by then, and it is out of them
  press:1, // rad/s: the most a claw's face turns what it is pressed on
  mouth:0.8, // m: what is this near the front of the trunk is at the mouth
  out:0.12}; // m: a point that has gone back this close to the skin is out
const EDGES=new WeakMap(); // geometry → its segment (a build's geometry is shared by its kind)
// the segment of a drawn piece, in the piece's own frame: along the vertices' longest axis, end to end, the end nearer its joint first (the frame's origin is the joint); the radius the
// root mean square of how far they stand off it. [ax ay az bx by bz r]
function edgeFit(geo){let E=EDGES.get(geo);if(E)return E;const A=geo.attributes.position.array,n=A.length/3;let mx=0,my=0,mz=0,xx=0,xy=0,xz=0,yy=0,yz=0,zz=0;for(let i=0;i<A.length;i+=3){mx+=A[i];my+=A[i+1];mz+=A[i+2];}mx/=n;my/=n;mz/=n;
  for(let i=0;i<A.length;i+=3){const x=A[i]-mx,y=A[i+1]-my,z=A[i+2]-mz;xx+=x*x;xy+=x*y;xz+=x*z;yy+=y*y;yz+=y*z;zz+=z*z;}
  let ux=0.3,uy=0.2,uz=1;for(let k=0;k<50;k++){const x=xx*ux+xy*uy+xz*uz,y=xy*ux+yy*uy+yz*uz,z=xz*ux+yz*uy+zz*uz,l=len3(x,y,z)||1;ux=x/l;uy=y/l;uz=z/l;}
  let lo=1e9,hi=-1e9,s2=0;for(let i=0;i<A.length;i+=3){const x=A[i]-mx,y=A[i+1]-my,z=A[i+2]-mz,d=x*ux+y*uy+z*uz;if(d<lo)lo=d;if(d>hi)hi=d;s2+=x*x+y*y+z*z-d*d;}
  if(hyp2(mx+ux*lo,my+uy*lo)+Math.abs(mz+uz*lo)>hyp2(mx+ux*hi,my+uy*hi)+Math.abs(mz+uz*hi)){ux=-ux;uy=-uy;uz=-uz;const q=lo;lo=-hi;hi=-q;}
  E=new Float64Array([mx+ux*lo,my+uy*lo,mz+uz*lo,mx+ux*hi,my+uy*hi,mz+uz*hi,Math.sqrt(Math.max(0,s2/n))]);EDGES.set(geo,E);return E;}
// the phases: 0 carried, 1 being drawn, 2 drawn and held so, 3 going out, 4 on what it met (or shut on water), 5 coming back, 6 round what they caught (wpnGrip)
class Wpn{constructor(o){const b=o.b;this.b=b;this.style='';this.arms=null;this.n=0;this.ph=0;this.phT=0;this.T=1;this.K=1;this.on=false;this.fresh=true;this.hit=0;this.click=false;this.cool=0;this.met=null;this.metT=0;this.len=0;this.far=0;this.front=0;this.swY=0;this.swZ=0;this.grip=null;this.hook=0;this.u=0;this.gT=0;this.gl=new Float64Array(3);this.gn=new Float64Array(6);this.gu=new Float64Array(2);this.gx=new Float64Array(2);this.gp=new Float64Array(2);this.gon=new Int8Array(2);this.jaw=new Int8Array(2); // the grip: the hold, the hooking piece's length (m), how far it is drawn in, since when, where it was taken (its own frame), and each limb's place on it: the way out of its axis, how far along, how far off the skin its bend keeps it, how deep it is on it now, whether it is round it
  
  let S=null;for(const r of b.built)if(r&&r.limbs&&WPN_POSE[r.limbs.style])S=r.limbs;const seg=[];if(S){this.style=S.style;this.arms=S.arms;S.arms.forEach((a,i)=>{for(const g of [a.A,a.B])if(g)for(const m of g.children)if(m.isMesh)seg.push({m:m,arm:i,low:g===a.B||!a.B});});}
  const n=this.n=seg.length;this.mesh=seg.map(s=>s.m);this.arm=new Int8Array(seg.map(s=>s.arm));this.low=new Int8Array(seg.map(s=>s.low?1:0));this.fit=seg.map(s=>edgeFit(s.m.geometry)); // low: the piece that bites (a claw's lower arm, the spear)
  this.loc=new Float64Array(n*6);this.now=new Float64Array(n*6);this.was=new Float64Array(n*6);this.path=new Float64Array(n*6*WPN.K); // its ends in the body's frame, in the world now and a step ago, and along the whole way it goes
  this.q=new Float64Array(6);this.q0=new Float64Array(6);this.p=new Float64Array(2);this.stop=new Float64Array(2); // the joints now, and as the phase began; how far each limb is through it; where it was stopped (1: not)
  this.inB=[null,null];this.inL=new Float64Array(6);this.inC=new Int32Array(2);this.inD=new Float64Array(2);this.inM=new Float64Array(2);this.inS=[false,false]; // a point in a body: whose, where it went in (its frame), the capsule, how deep now and at most, come to rest
  if(!n)return;const s=b.g.scale.x,R=WPN_POSE[this.style].rest;for(let i=0;i<2;i++){this.q[i*3]=R[0];this.q[i*3+1]=R[1];this.q[i*3+2]=R[2];}
  const D=WPN_POSE[this.style].drawn;for(let k=0;k<WPN.K;k++){for(let i=0;i<2;i++){this.q0[i*3]=D[0];this.q0[i*3+1]=D[1];this.q0[i*3+2]=D[2];this.stop[i]=1;this.p[i]=k/(WPN.K-1);}this.ph=3;wpnPose(this);wpnLocal(this);this.path.set(this.loc,k*n*6);}
  {let y=0,z=0,c=0;const k0=Math.round((WPN.K-1)*0.5),P=this.path;for(let j=0;j<n;j++)if(this.low[j]){const i=(k0*n+j)*6;y+=(P[i+1]+P[i+4])/2;z+=(P[i+2]+P[i+5])/2;c++;}this.swY=y/c*s;this.swZ=z/c*s;} // the middle of what bites, half way through: where a hunter wants its prey (m)
  let far=0;for(let i=0;i<this.path.length;i+=3)far=Math.max(far,len3(this.path[i],this.path[i+1],this.path[i+2]));this.far=far*s;for(const h of b.hit)this.front=Math.max(this.front,(Math.max(h.a[2],h.b[2])+h.r)*s);for(let j=0;j<n;j++){const f=this.fit[j];const l=len3(f[3]-f[0],f[4]-f[1],f[5]-f[2]);this.len+=l*s*(this.arm[j]===0?1:0);if(this.low[j]){this.jaw[this.arm[j]]=j;this.hook=Math.max(this.hook,l*s);}}
  this.K=clamp(Math.sqrt(this.len/WPN[this.style].ref),0.6,1.6);this.ph=0;for(let i=0;i<2;i++){this.p[i]=0;for(let k=0;k<3;k++)this.q[i*3+k]=this.q0[i*3+k]=R[k];}wpnTurn(this);}}
// the body's weapon as edges, made the first time it is asked for (and again when the player's body is another); null: it has none of these
function wpnOf(o){let W=o.wpn;if(!W||W.b!==o.b){if(!o.b||!o.b.built)return null;W=o.wpn=new Wpn(o);}return W.n?W:null;}
function wpnWired(o){if(o===player){const W=wpnOf(o);return W&&WPN_ME[W.style]?W:null;}return WPN_AI[o.kind]?wpnOf(o):null;}
function wpnGo(W,ph,T){W.ph=ph;W.phT=0;W.T=T;for(let i=0;i<6;i++)W.q0[i]=W.q[i];W.p[0]=W.p[1]=0;W.stop[0]=W.stop[1]=1;}
// the joints by the phase and how far through it the limb is: out of whatever pose the phase found it in. A claw goes out from the shoulder first and shuts at the elbow after
function wpnPose(W){const P=WPN_POSE[W.style],to=W.ph===1||W.ph===2?(W.style==='spears'&&!W.click?P.out:P.drawn):W.ph===3||W.ph===4?P.out:P.rest;if(W.ph===2||W.ph===4||W.ph===6)return wpnTurn(W);
  for(let i=0;i<2;i++){const p=W.p[i];let a,c;if(W.ph===3){a=W.style==='claws'?smooth(0,0.75,p):p*p*(1.8-0.8*p);c=smooth(0.2,1,p);}else a=c=smooth(0,1,p);
    const k=i*3;if(W.ph===5&&W.style==='spears'){const u=smooth(0,0.45,p),f=smooth(0.4,1,p);W.q[k]=lerp(W.q0[k],to[0],f);W.q[k+1]=lerp(lerp(W.q0[k+1],Math.min(W.q0[k+1],P.drawn[1]),u),to[1],f);continue;} // a point is drawn straight out before it is folded away
    W.q[k]=lerp(W.q0[k],to[0],a);W.q[k+1]=lerp(W.q0[k+1],to[1],a);W.q[k+2]=lerp(W.q0[k+2],to[2],c);}
  wpnTurn(W);}
function wpnTurn(W){for(let i=0;i<W.arms.length;i++){const a=W.arms[i],k=i*3,q=W.q;if(W.style==='claws'){a.A.rotation.x=q[k];a.A.rotation.y=a.sx*q[k+1];a.B.rotation.x=q[k+2];}else{const L=W.fit[i][5];a.A.rotation.x=q[k];a.A.position.set(0,-Math.sin(q[k])*q[k+1]*L,Math.cos(q[k])*q[k+1]*L);}}}
// the pieces' ends in the body's own frame, through the nodes that carry them
const WV=V3();
function wpnLocal(W){for(const a of W.arms){a.A.updateMatrix();if(a.B)a.B.updateMatrix();a.A.parent.updateMatrix();}const g=W.b.g;for(let j=0;j<W.n;j++){const m=W.mesh[j],F=W.fit[j];m.updateMatrix();for(let e=0;e<6;e+=3){WV.set(F[e],F[e+1],F[e+2]);for(let q=m;q&&q!==g;q=q.parent)WV.applyMatrix4(q.matrix);const i=j*6+e;W.loc[i]=WV.x;W.loc[i+1]=WV.y;W.loc[i+2]=WV.z;}}}
function toWorld(o,L,i,out,k){const e=o.g.matrix.elements,x=L[i],y=L[i+1],z=L[i+2];out[k]=e[0]*x+e[4]*y+e[8]*z+o.pos.x;out[k+1]=e[1]*x+e[5]*y+e[9]*z+o.pos.y;out[k+2]=e[2]*x+e[6]*y+e[10]*z+o.pos.z;}
// where the drawn weapon is this step, and where it was in the last
function wpnPlace(o,W){const t0=W.was;W.was=W.now;W.now=t0;wpnLocal(W);for(let i=0;i<W.n*6;i+=3)toWorld(o,W.loc,i,W.now,i);if(W.fresh){W.was.set(W.now);W.fresh=false;}}
// the nearest of two segments a–b and c–d: the distance; where on each in SS.s, SS.t (0..1)
const SS={s:0,t:0};
function edgeGap(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz){const ux=bx-ax,uy=by-ay,uz=bz-az,vx=dx-cx,vy=dy-cy,vz=dz-cz,wx=ax-cx,wy=ay-cy,wz=az-cz,A=ux*ux+uy*uy+uz*uz,B=ux*vx+uy*vy+uz*vz,E=vx*vx+vy*vy+vz*vz,D=ux*wx+uy*wy+uz*wz,F=vx*wx+vy*wy+vz*wz,q=A*E-B*B;
  let s=q>1e-9?clamp((B*F-E*D)/q,0,1):0,u=E>1e-9?(B*s+F)/E:0;if(u<=0){u=0;s=A>1e-9?clamp(-D/A,0,1):0;}else if(u>1){u=1;s=A>1e-9?clamp((B-D)/A,0,1):0;}SS.s=s;SS.t=u;return len3(wx+ux*s-vx*u,wy+uy*s-vy*u,wz+uz*s-vz*u);}
// the hit: the piece, where along it, the capsule, the point on the skin, the way out of the skin there, the edge's velocity against the body's, m/s
const WH={j:-1,s:0,ci:-1,x:0,y:0,z:0,nx:0,ny:0,nz:0,vx:0,vy:0,vz:0,v:0,f:0};
// limb i's edges on b this step: the first place one of them crosses one of its capsules between where it was and where it is. The body's own way in the step is taken off the edge's, and the
// way is walked in pieces no longer than the two radii, so a fast one does not pass through a thin body. points: only what is a point's tip
function wpnSweep(o,W,i,b,dt,point){freshShapes(b);const S=b.shapesW;if(!S||!S.length)return false;const tv=b.vel,s=W.b.g.scale.x,N=W.now,L=W.was,mx=tv.x*dt,my=tv.y*dt,mz=tv.z*dt;let best=2;
  for(let j=0;j<W.n;j++){if(W.arm[j]!==i)continue;const k=j*6,r=point?0:W.fit[j][6]*s,a=point?k+3:k,tr=Math.max(len3(N[a]-L[a]-mx,N[a+1]-L[a+1]-my,N[a+2]-L[a+2]-mz),len3(N[k+3]-L[k+3]-mx,N[k+4]-L[k+4]-my,N[k+5]-L[k+5]-mz));
    for(let c=0;c<S.length;c++){const w=S[c],R=r+w.r+WPN.skin,n=Math.min(40,Math.ceil(tr/(R*0.7))||1);
      for(let q=0;q<=n;q++){const f=q/n;if(f>=best)break;const g=1-f,ox=mx*g,oy=my*g,oz=mz*g; // the edge at f of the step, in the body's frame as it is now
        const ax=L[a]*g+N[a]*f+ox,ay=L[a+1]*g+N[a+1]*f+oy,az=L[a+2]*g+N[a+2]*f+oz,bx=L[k+3]*g+N[k+3]*f+ox,by=L[k+4]*g+N[k+4]*f+oy,bz=L[k+5]*g+N[k+5]*f+oz,d=edgeGap(ax,ay,az,bx,by,bz,w.ax,w.ay,w.az,w.bx,w.by,w.bz);
        if(d>R)continue;best=f;const u=SS.s,v=SS.t,ex=ax+(bx-ax)*u,ey=ay+(by-ay)*u,ez=az+(bz-az)*u,cx=w.ax+(w.bx-w.ax)*v,cy=w.ay+(w.by-w.ay)*v,cz=w.az+(w.bz-w.az)*v;let nx=ex-cx,ny=ey-cy,nz=ez-cz;const l=len3(nx,ny,nz);if(l>1e-5){nx/=l;ny/=l;nz/=l;}else{nx=o.pos.x-cx;ny=o.pos.y-cy;nz=o.pos.z-cz;const m=len3(nx,ny,nz)||1;nx/=m;ny/=m;nz/=m;}
        WH.j=j;WH.s=u;WH.ci=c;WH.f=f;WH.nx=nx;WH.ny=ny;WH.nz=nz;WH.x=cx+nx*w.r;WH.y=cy+ny*w.r;WH.z=cz+nz*w.r;
        const q0=k+3,h=1/dt;WH.vx=((N[a]-L[a])*(1-u)+(N[q0]-L[q0])*u)*h-tv.x;WH.vy=((N[a+1]-L[a+1])*(1-u)+(N[q0+1]-L[q0+1])*u)*h-tv.y;WH.vz=((N[a+2]-L[a+2])*(1-u)+(N[q0+2]-L[q0+2])*u)*h-tv.z;WH.v=len3(WH.vx,WH.vy,WH.vz);break;}}}
  return best<=1;}
// would the limbs, going out now, meet b on their way: each piece that bites, at each sample of the path, against where b will be by then (its speed against the body's). A hunter's claws shut on this, and
// the player's that are held open; it is a look at the picture a tenth of a second on, not a reach. The sample it would be met at first, 0 for none: a prey coming on is met late in the stroke at first, and earlier with every step.
// Below 0: claws would meet its near side first, and knock it away: not yet, it is not between them
const WA=new Float64Array(6);
function wpnMeets(o,W,b){freshShapes(b);const S=b.shapesW;if(!S||!S.length)return 0;const T=WPN[W.style].out*W.K,s=W.b.g.scale.x,vx=b.vel.x-o.vel.x,vy=b.vel.y-o.vel.y,vz=b.vel.z-o.vel.z;
  const e=o.g.matrix.elements,near=W.style==='claws'?-0.35*s:-2*s;let bad=false;
  for(let k=1;k<WPN.K;k++){const tk=T*k/(WPN.K-1);let met=false;for(let j=0;j<W.n;j++){if(!W.low[j])continue;const i=(k*W.n+j)*6;toWorld(o,W.path,i,WA,0);toWorld(o,W.path,i+3,WA,3);const r=W.fit[j][6]*s;
    for(let c=0;c<S.length;c++){const w=S[c],x=vx*tk,y=vy*tk,z=vz*tk;if(edgeGap(WA[0],WA[1],WA[2],WA[3],WA[4],WA[5],w.ax+x,w.ay+y,w.az+z,w.bx+x,w.by+y,w.bz+z)>=r+w.r*0.8)continue;met=true;const u=SS.s,v=SS.t,nx=WA[0]+(WA[3]-WA[0])*u-w.ax-x-(w.bx-w.ax)*v,ny=WA[1]+(WA[4]-WA[1])*u-w.ay-y-(w.by-w.ay)*v,nz=WA[2]+(WA[5]-WA[2])*u-w.az-z-(w.bz-w.az)*v,l=len3(nx,ny,nz);if(nx*e[8]+ny*e[9]+nz*e[10]<near*l)bad=true;}}if(met)return bad?-k:k;}
  return 0;}
// where a hunter steers its rush so that what bites passes over the prey half way through its stroke (Wpn swY, swZ): the prey's nearest part, led by the time to get there, and the body as far off that line as
// its weapon hangs under it — claws that shut downward come in over the prey, a point comes in along itself
function wpnAim(c,W,tg,speed,out){const tv=tg.vel;freshShapes(tg);T4.set(0,W.swY,W.swZ);T4.applyQuaternion(c.g.quaternion).add(c.pos);bodyPointNear(tg,T4,out);const dx=out.x-c.pos.x,dy=out.y-c.pos.y,dz=out.z-c.pos.z,D=len3(dx,dy,dz)||1,tt=clamp((D-W.swZ)/Math.max(2,speed-(tv.x*dx+tv.y*dy+tv.z*dz)/D),0,STRIKE.lead);
  out.addScaledVector(tv,tt);const h=hyp2(dx,dz)||1e-3,uy=h/D,ux=-dx/h*dy/D,uz=-dz/h*dy/D;out.x-=ux*W.swY;out.y-=uy*W.swY;out.z-=uz*W.swY;return out;} // up, square to the line it comes on
function meetsNow(o,W,b){const k=wpnMeets(o,W,b);return k>0&&k<=WPN.K*0.6;} // met while the limb is still on its way, not as it ends
// ---------- the step ----------
// once a step, after the bodies have moved and pushed apart and before the holds (creatures_ai.js updateCreatures): the player's weapon while it is anything but carried, a hunter's from its
// tell until it is carried again (WACT)
const WACT=[];
function wpnBegin(c,T){const W=wpnOf(c);if(!W)return null;if(!W.on){W.on=true;W.fresh=true;WACT.push(c);}W.click=true;W.hit=0;wpnGo(W,1,T);return W;}
function weaponsStep(dt){if(!(dt>1e-4))return;
  for(let k=WACT.length-1;k>=0;k--){const c=WACT[k],W=c.wpn;if(!W||!c.alive||!W.on){if(W)W.on=false;WACT.splice(k,1);continue;}wpnHunter(c,W,dt);if(W.ph===0){W.on=false;WACT.splice(k,1);}}
  const P=player;if(P.clade&&mode==='play'){const W=wpnWired(P);if(W)wpnPlayer(P,W,dt);}}
// the limbs a step on through the phase: each stops where it was stopped
function wpnTick(W,dt){W.phT+=dt;for(let i=0;i<2;i++)W.p[i]=Math.min(W.stop[i],W.phT/W.T);wpnPose(W);return W.phT>=W.T;}
// limb i stopped on what it crossed in this step: at the first place from the crossing (WH.f) on where it is on the body as the two are now, not where the step ended (17 cm further in, at the claws' speed)
function wpnOn(o,W,i,b){wpnLocal(W);for(let k=0;k<W.n*6;k+=3)toWorld(o,W.loc,k,W.now,k);const N=W.now,s=W.b.g.scale.x;for(let j=0;j<W.n;j++)if(W.arm[j]===i)for(const w of b.shapesW){const k=j*6;if(edgeGap(N[k],N[k+1],N[k+2],N[k+3],N[k+4],N[k+5],w.ax,w.ay,w.az,w.bx,w.by,w.bz)<W.fit[j][6]*s+w.r+WPN.skin)return true;}return false;}
function wpnHalt(o,W,i,b,dt){const p1=W.p[i],p0=Math.max(0,p1-dt/W.T);for(let k=Math.floor(WH.f*5);k<=5;k++){W.p[i]=p0+(p1-p0)*k/5;wpnPose(W);if(wpnOn(o,W,i,b))break;}W.stop[i]=W.p[i];}
// a hunter's: drawn through its tell, held drawn through its rush until they would meet the prey, shut on it or on water, and back (creatures_ai.js updateHunter has the rush and the miss)
function wpnHunter(c,W,dt){const K=WPN[W.style],tg=c.target;if(c.g.position.x!==c.pos.x||c.g.position.y!==c.pos.y||c.g.position.z!==c.pos.z){c.g.position.copy(c.pos);}c.g.updateMatrix();
  const done=wpnTick(W,dt);wpnPlace(c,W);
  if(W.ph===1&&done)wpnGo(W,2,1);
  if(W.ph===2){if(c.strikeT<=0&&c.tellT<=0)wpnGo(W,5,K.back*W.K);else if(c.strikeT>0&&tg&&(meetsNow(c,W,tg)||c.strikeT<=dt*1.5))wpnGo(W,3,K.out*W.K);}
  else if(W.ph===3){if(tg&&!c.hold&&(tg===player?!playerGone():tg.alive)&&c.pos.distanceTo(tg.pos)<W.far+bodyExt(tg).hitB+1)for(let i=0;i<2;i++)if(!W.hit&&wpnSweep(c,W,i,tg,dt,false)){W.hit=1;wpnHalt(c,W,i,tg,dt);c.bit=true;c.face=null;landBite(c,tg,WH);break;}
    if(c.hold&&c.hold.wpn===W)wpnTake(c,W,c.hold);else if(done)wpnGo(W,4,K.stay);}
  else if(W.ph===6)wpnGrip(c,W,dt);
  else if(W.ph===4&&done)wpnGo(W,5,K.back*W.K);}
// ---------- the grip ----------
// What a claw shuts on it keeps, if it can get round it (WPN.span). The claws do what limbs that fold down and back do: each goes on round the skin to the body's far side, folding as it goes, and with one of them
// there the body is drawn in to the mouth — or, where it is the heavier of the two, the striker up onto it (the hold's joint shares the way by the masses, combat.js updateHolds). So what is held has something on
// both sides of it: the claws, and the mouth or the other claw. It keeps the way it lay (wpnFix) but for what a claw's face pressed on it turns it (wpnPress)
function wpnRound(W,b,ci){const w=b.shapesW&&b.shapesW[ci];return !!w&&w.r<=W.hook*WPN.span;}
const GA=[0,0,0],GB=[0,0,0],GP=V3(),GW=V3(),GN=V3(),GQ=new THREE.Quaternion();
// the point a share f along the piece of limb i that hooks, in the body's own frame, by the joints as they are set
function wpnPoint(W,i,f,out){const j=W.jaw[i],m=W.mesh[j],F=W.fit[j],a=W.arms[i],g=W.b.g;a.A.updateMatrix();if(a.B)a.B.updateMatrix();out.set(F[0]+(F[3]-F[0])*f,F[1]+(F[4]-F[1])*f,F[2]+(F[5]-F[2])*f);for(let q=m;q&&q!==g;q=q.parent)out.applyMatrix4(q.matrix);return out;}
// limb i's joints a step toward having that point at x, y, z (the body's frame): the elbow folds or opens by how far off the shoulder the place is, always the way these limbs fold, and the shoulder turns to it.
// How far the point is off it
const GLIM=[[-1.1,1.2],[-0.6,0.75],[-0.45,2.3]],GS=V3();
function wpnReach(W,i,f,x,y,z,most){const q=W.q,k=i*3,sx=W.arms[i].sx;wpnPoint(W,i,f,GP);const tx=x-GS.x,ty=y-GS.y,tz=z-GS.z,px=GP.x-GS.x,py=GP.y-GS.y,pz=GP.z-GS.z;
  let e=Math.atan2(-ty,tz)-Math.atan2(-py,pz);if(e>Math.PI)e-=TAU;else if(e<-Math.PI)e+=TAU;q[k]=clamp(q[k]+clamp(e,-most,most),GLIM[0][0],GLIM[0][1]);
  q[k+1]=clamp(q[k+1]+sx*clamp(Math.atan2(tx,hyp2(ty,tz))-Math.atan2(px,hyp2(py,pz)),-most,most),GLIM[1][0],GLIM[1][1]);
  q[k+2]=clamp(q[k+2]+clamp((len3(px,py,pz)-len3(tx,ty,tz))/(0.7*f*W.hook/W.b.g.scale.x),-most,most),GLIM[2][0],GLIM[2][1]);return len3(tx-px,ty-py,tz-pz);}
// the hold is made: each claw's place on the body as it is now, and where the body is taken from
function wpnTake(o,W,h){W.grip=h;W.u=0;W.gT=0;W.ph=6;W.phT=0;W.T=1;for(let k=0;k<3;k++)W.gl[k]=h.la[k];const w=h.b.shapesW[h.ci],N=W.now,s=W.b.g.scale.x,L=len3(w.bx-w.ax,w.by-w.ay,w.bz-w.az);wpnLocal(W);for(let k=0;k<W.n*6;k+=3)toWorld(o,W.loc,k,N,k);
  GQ.copy(o.g.quaternion);GQ.x=-GQ.x;GQ.y=-GQ.y;GQ.z=-GQ.z;
  for(let i=0;i<2;i++){const k=W.jaw[i]*6;edgeGap(N[k],N[k+1],N[k+2],N[k+3],N[k+4],N[k+5],w.ax,w.ay,w.az,w.bx,w.by,w.bz);const u=SS.s,v=SS.t;W.gu[i]=v*L/s;W.gx[i]=0;W.gp[i]=-1;GN.set(N[k]+(N[k+3]-N[k])*u-w.ax-(w.bx-w.ax)*v,N[k+1]+(N[k+4]-N[k+1])*u-w.ay-(w.by-w.ay)*v,N[k+2]+(N[k+5]-N[k+2])*u-w.az-(w.bz-w.az)*v).applyQuaternion(GQ);const l=GN.length()||1;W.gn[i*3]=GN.x/l;W.gn[i*3+1]=GN.y/l;W.gn[i*3+2]=GN.z/l;W.gon[i]=0;}}
function wpnGrip(o,W,dt){const h=W.grip,K=WPN[W.style];if(!h||o.hold!==h){W.grip=null;wpnGo(W,5,K.back*W.K);return;}
  const b=h.b,s=W.b.g.scale.x;freshShapes(b);const w=b.shapesW&&b.shapesW[h.ci];if(!w)return;W.gT+=dt;
  HP1.set(w.ax,w.ay,w.az);worldToLocal(o,HP1,GA);HP1.set(w.bx,w.by,w.bz);worldToLocal(o,HP1,GB);const M=gripOf(o).at,r=w.r/s,hk=W.hook/s;let ux=GB[0]-GA[0],uy=GB[1]-GA[1],uz=GB[2]-GA[2];const L=len3(ux,uy,uz);if(L>1e-4){ux/=L;uy/=L;uz/=L;}else ux=uy=uz=0;
  let on=0;for(let i=0;i<2;i++){const sx=W.arms[i].sx,k=i*3,n=W.gn,to=clamp((M[0]+sx*hk*0.45-GA[0])*ux+(M[1]-GA[1])*uy+(M[2]+hk*0.3-GA[2])*uz,0,L),v=WPN.slide/s*dt;W.gu[i]+=clamp(to-W.gu[i],-v,v);
    let x=sx*WPN.round[0],y=WPN.round[1],z=WPN.round[2];const d=x*ux+y*uy+z*uz;x-=ux*d;y-=uy*d;z-=uz*d;const l=len3(x,y,z)||1;x/=l;y/=l;z/=l; // square to the body's own axis: past one that lies across, on either side of one that points at the mouth
    GS.set(0,0,0);for(let q=W.arms[i].A;q&&q!==W.b.g;q=q.parent)GS.applyMatrix4(q.matrix);
    const l1=W.arms[i].B.position.length()*0.9,R=r+W.fit[W.jaw[i]][6]+W.gx[i],cx=GA[0]+ux*W.gu[i],cy=GA[1]+uy*W.gu[i],cz=GA[2]+uz*W.gu[i],far=len3(cx+x*R-GS.x,cy+y*R-GS.y,cz+z*R-GS.z)>l1+hk*0.95; // its far side is out of the limb's reach yet: from where the claw is, it is only drawn nearer
    const c=clamp(n[k]*x+n[k+1]*y+n[k+2]*z,-1,1),an=Math.acos(c),st=WPN.wrap*dt,n0=n[k],n1=n[k+1],n2=n[k+2];if(an>st){if(c<-0.9){const e=n[k+1];x=-n[k]*e;y=1-n[k+1]*e;z=-n[k+2]*e;}else{x-=n[k]*c;y-=n[k+1]*c;z-=n[k+2]*c;}const tl=len3(x,y,z)||1,cs=Math.cos(st),sn=Math.sin(st)/tl;n[k]=n[k]*cs+x*sn;n[k+1]=n[k+1]*cs+y*sn;n[k+2]=n[k+2]*cs+z*sn;}else{n[k]=x;n[k+1]=y;n[k+2]=z;}
    if(far&&n[k+2]>0.15&&n[k+2]>n2){n[k]=n0;n[k+1]=n1;n[k+2]=n2;}
    const X=cx+n[k]*R,Y=cy+n[k+1]*R,Z=cz+n[k+2]*R,f=clamp((len3(X-GS.x,Y-GS.y,Z-GS.z)-l1)/hk,0.5,0.95), // the place on the skin
      off=wpnReach(W,i,f,X,Y,Z,WPN.joint*dt);
    W.gon[i]=(off<hk*0.2||W.gp[i]>-0.05)&&n[k+2]>-0.2?1:0;on+=W.gon[i];}
  wpnTurn(W);
  if(on)W.u=Math.min(1,W.u+dt/WPN.haul);else if(W.u===0&&W.gT>WPN.slip){releaseHold(h);return;}
  const p=smooth(0,1,W.u);for(let k=0;k<3;k++)h.la[k]=W.gl[k]+(M[k]-W.gl[k])*p;wpnPress(o,W,h,dt);
  if(h.eat&&W.u>=1){releaseHold(h);W.grip=null;wpnGo(W,4,0.6);gulpLay=true;kill(b,o,h.eat===2);gulpLay=false;if(o!==player)dropTarget(o,6);}} // at the mouth, and eaten there
// a claw lies on the skin and not in it: a bend that would cut into the body stands it off; what it still presses with turns the body about where the mouth has it
function wpnPress(o,W,h,dt){const b=h.b,N=W.now,s=W.b.g.scale.x;let d0=-1,d1=-1,top=0.04,an=0;localToWorld(b,h.lb,HP2);for(const w of b.shapesW)for(let j=0;j<W.n;j++){const k=j*6,g=edgeGap(N[k],N[k+1],N[k+2],N[k+3],N[k+4],N[k+5],w.ax,w.ay,w.az,w.bx,w.by,w.bz),pen=W.fit[j][6]*s+w.r-g;if(W.arm[j])d1=Math.max(d1,pen);else d0=Math.max(d0,pen);if(pen<=top||g<1e-4)continue;
    const u=SS.s,v=SS.t,cx=w.ax+(w.bx-w.ax)*v,cy=w.ay+(w.by-w.ay)*v,cz=w.az+(w.bz-w.az)*v,nx=(cx-N[k]-(N[k+3]-N[k])*u)/g,ny=(cy-N[k+1]-(N[k+4]-N[k+1])*u)/g,nz=(cz-N[k+2]-(N[k+5]-N[k+2])*u)/g,lx=cx-HP2.x,ly=cy-HP2.y,lz=cz-HP2.z,x=ly*nz-lz*ny,y=lz*nx-lx*nz,z=lx*ny-ly*nx,m=len3(x,y,z);
    if(m<0.1)continue;top=pen;GN.set(x/m,y/m,z/m);an=(pen-0.04)/m;} // the one that is deepest in it: about the mouth, the way it pushes
  const hk=W.hook/s*0.4;W.gp[0]=d0;W.gp[1]=d1;W.gx[0]=clamp(W.gx[0]+(d0-0.02)/s*0.35,0,hk);W.gx[1]=clamp(W.gx[1]+(d1-0.02)/s*0.35,0,hk);if(!an||b===player)return;
  const ma=massOf(o);GQ.setFromAxisAngle(GN,Math.min(an,WPN.press*dt)*ma/(ma+massOf(b)));GW.copy(b.pos).sub(HP2).applyQuaternion(GQ).add(HP2);b.pos.copy(GW);WFQ.copy(GQ).multiply(b.g.quaternion);b.g.quaternion.copy(WFQ);b.shapeF=-1;
  if(h.fix){WFQ.copy(o.g.quaternion).multiply(h.fix);GQ.multiply(WFQ);WFQ.copy(o.g.quaternion);WFQ.x=-WFQ.x;WFQ.y=-WFQ.y;WFQ.z=-WFQ.z;h.fix.copy(WFQ.multiply(GQ));}}
// what is held in it turns with the holder: two claws shut on a body, or a shaft through it, are no swivel. It works itself about by WPN.give; past that the grip turns it back, a heavy one slowly (share: the holder's of the two masses)
const WFQ=new THREE.Quaternion();
function wpnLay(a,b){const q=a.g.quaternion.clone();q.x=-q.x;q.y=-q.y;q.z=-q.z;return q.multiply(b.g.quaternion);} // how b lies as a sees it
function wpnFix(h,share,dt){WFQ.copy(h.a.g.quaternion).multiply(h.fix);const q=h.b.g.quaternion,an=2*Math.acos(Math.min(1,Math.abs(q.x*WFQ.x+q.y*WFQ.y+q.z*WFQ.z+q.w*WFQ.w)));if(an>WPN.give)q.slerp(WFQ,Math.min(an-WPN.give,WPN.swing*Math.min(1,2*share)*dt)/an);}
// ---------- the player's ----------
// Claws: a click draws them and shuts them; the right button (or r) holds them drawn open, and they shut on what comes into them and keep it while it is held. Spears: folded back along the belly they are nothing to swim with;
// levelled (the right button, or a sprint) they are two points with the whole body behind them; a click draws them back and thrusts. What they meet, they meet: the click finds nothing by itself
function wpnClick(P,W){if(W.ph===3||(W.ph===1&&W.click))return false;W.click=true;W.hit=0;wpnGo(W,1,(W.ph===2?0.5:1)*WPN[W.style].draw*W.K);return true;}
function wpnPlayer(P,W,dt){const K=WPN[W.style],C=W.style==='claws',ok=!P.dead&&!P.withdrawn&&!P.shut,want=ok&&P.grabKey,up=want||(!C&&ok&&!!P.sprint&&(P.paraT||0)<=0);W.cool=Math.max(0,W.cool-dt);
  if(W.ph===0&&!up&&!W.inB[0]&&!W.inB[1]){W.fresh=true;return;} // carried: the body's own anim has it (creatures_spec.js)
  P.g.position.copy(P.pos);P.g.updateMatrix();
  const done=wpnTick(W,dt);wpnPlace(P,W);
  if(W.ph===0){if(up&&P.grabCD<=0){W.click=false;W.hit=0;wpnGo(W,1,K.draw*W.K*(C?1:1.4));}}
  else if(W.ph===1){if(done){if(W.click){wpnGo(W,3,K.out*W.K);W.hit=0;}else wpnGo(W,2,1);}}
  else if(W.ph===2){if(!up)wpnGo(W,5,K.back*W.K);else if(C&&P.grabCD<=0)for(const b of bodies)if(b!==P&&b.alive&&P.pos.distanceTo(b.pos)<W.far+bodyExt(b).hitB+0.6&&meetsNow(P,W,b)){W.hit=0;wpnGo(W,3,K.out*W.K);break;}}
  else if(W.ph===3){if(C)clawsMeet(P,W,dt,want);if(done&&W.ph===3)wpnGo(W,4,W.hit?K.stay*1.5:K.stay);}
  else if(W.ph===6)wpnGrip(P,W,dt);
  else if(W.ph===4){if(done){W.click=false;if(up&&!P.hold)wpnGo(W,C?1:2,C?K.back*W.K*0.6:1);else wpnGo(W,5,K.back*W.K);}}
  else if(W.ph===5&&done){W.ph=0;W.click=false;}
  if(!C)spearsStep(P,W,dt,want);}
function clawsMeet(P,W,dt,want){if(P.hold)return;
  for(let i=0;i<2;i++){if(W.stop[i]<1)continue;let b=null,bf=2;for(const o of bodies)if(o!==P&&o.alive&&P.pos.distanceTo(o.pos)<W.far+bodyExt(o).hitB+0.6&&wpnSweep(P,W,i,o,dt,false)&&WH.f<bf){bf=WH.f;b=o;}
    if(!b)continue;wpnSweep(P,W,i,b,dt,false);wpnHalt(P,W,i,b,dt);if(W.hit)continue;W.hit=1;
    const eat=gulps(b)?2:0;if((want||eat)&&wpnRound(W,b,WH.ci)&&startHold(P,b,WH,-1,eat)){wpnTake(P,W,P.hold);return;}clawBlow(P,b);}}
// a claw's blow that takes hold of nothing: the edge at the point (combat.js thruK, cutAt), and the shove of the limb with what is behind it
function clawBlow(P,b){HP1.set(WH.x,WH.y,WH.z);if(P===player&&!playerHits(P,b,HP1))return;const k=thruK(P,b,WH.ci),ci=WH.ci;wpnShove(P,b,WPN.limb);if(b.def.hp>=1e8||k<1||b===player&&crvSafe()){wpnStopped(b,ci);bruise(b,P,HP1);}else{HP2.set(P.pos.x,P.pos.y,P.pos.z);cutAt(b,P,ci,HP1,edgeOf(P),rhoOf(P),0,HP2);}}
// what comes of the player's weapon on b before its edge does: what is small enough is eaten. True: there is still a body to hurt
function playerHits(P,b,at){P.nudgeT=0.15;(P.nudgeD||(P.nudgeD=V3())).copy(at).sub(P.pos).normalize();if(gulps(b)){bloodBurst(at,4,cladeOf(b));kill(b,P,true);return false;}if(b.hold&&b.hold.b===P)b.hold.pull+=0.35;return true;} // it has you: a blow is a reason to let go
// the momentum of the blow, shared: m: the share of the striker's mass behind it
function wpnShove(P,b,m){const ma=massOf(P)*m,mb=massOf(b),v=ma/(ma+mb),w=v*mb/massOf(P);b.vel.x+=WH.vx*v;b.vel.y+=WH.vy*v;b.vel.z+=WH.vz*v;P.vel.x-=WH.vx*w;P.vel.y-=WH.vy*w;P.vel.z-=WH.vz*w;}
// stopped by what it met: armour rings and gives a chip
const CHIP={plate:[0.34,0.28,0.2],shell:[0.72,0.67,0.56]};
function wpnStopped(b,ci){const c=coverAt(b,ci),q=CHIP[c];if(!q)return;thump(0.4,420,180,HP1,1.4,0.03);for(let i=0;i<3;i++)bitDrop(WH.x,WH.y,WH.z,0.04+Math.random()*0.05,q,0.8);}
// ---------- the points ----------
// what holds a point out of b at capsule ci, N: combat.js's balance (F × σ against τ × r) read as a force. Nothing gets into what takes no hurt
function pointHolds(b,ci){if(b!==player&&b.def&&b.def.hp>=1e8)return 1e12;const T=COVER_T[coverAt(b,ci)]||COVER_T.skin,S=b.shapesW;return T.cut*Math.max(0.03,S&&S[ci]?S[ci].r:trunkR(b))/EDGE_K.point.s;}
function pointPush(a){return EDGE_K.point.K*Math.pow(Math.max(1,kgOf(a)),2/3)*bloodK(a);} // the limb's own thrust, N (thruK's F)
// the player's two points, levelled or thrust. One that comes to a body point first, faster than a push, with force enough behind it, goes in; from there the body's own way along it, the thrust and what holds it out decide how far, step by step, and how
// deep it is is where the tip is. Held (the right button), it stays in; let go, it draws out and the wound is what it reached
function spearsStep(P,W,dt,want){const live=(W.ph>=2&&W.ph<=4)||(W.ph===1&&!W.click&&W.phT>W.T*0.8),N=W.now,L=W.was;
  for(let i=0;i<2;i++){const k=i*6,b=W.inB[i];let ax=N[k+3]-N[k],ay=N[k+4]-N[k+1],az=N[k+5]-N[k+2];const l=len3(ax,ay,az)||1;ax/=l;ay/=l;az/=l;
    if(b){spearIn(P,W,i,b,ax,ay,az,dt,want);continue;}
    if(!live||P.hold||W.cool>0)continue;
    for(const o of bodies){if(o===P||!o.alive||P.pos.distanceTo(o.pos)>W.far+bodyExt(o).hitB+0.6||!wpnSweep(P,W,i,o,dt,true))continue;
      const v=WH.vx*ax+WH.vy*ay+WH.vz*az,face=-(WH.nx*ax+WH.ny*ay+WH.nz*az);if(v<0.3||face<0.15)continue; // sideways, backwards, or along the skin: nothing for a point
      spearMeets(P,W,i,o,ax,ay,az,v,want);break;}}}
function spearMeets(P,W,i,b,ax,ay,az,v,want){HP1.set(WH.x,WH.y,WH.z);const ci=WH.ci;if(gulps(b)){if(W.ph===3||v>WPN.slow){W.cool=0.4;W.hit=1;spearFry(P,b,ax,ay,az,v);}return;}
  const S=b.shapesW,r=S[ci].r,ma=massOf(P),mb=massOf(b),mu=ma*mb/(ma+mb),R=pointHolds(b,ci),F=W.ph===3?pointPush(P):0,vb=Math.max(0,(P.vel.x-b.vel.x)*ax+(P.vel.y-b.vel.y)*ay+(P.vel.z-b.vel.z)*az-WPN.slow),vl=W.ph===3?v:0,e=0.5*mu*vb*vb+0.5*Math.min(ma*WPN.limb,mb)*vl*vl,deep=F>=R?1e9:e/Math.max(1,R-F*0.5); // the bodies' closing with all their mass behind it, the limb's own with its share
  if(v<=WPN.slow||deep<WPN.thin*r){ // a push, or a covering it cannot get through: the two bodies meet at the point
    const ml=ma*WPN.limb,vw=clamp((P.vel.x-b.vel.x)*ax+(P.vel.y-b.vel.y)*ay+(P.vel.z-b.vel.z)*az,0,v),q=vw*(v>WPN.slow?1.15:0.5),p=(v-vw)*ml*mb/(ml+mb),sa=q*mb/(ma+mb)+p/ma,sb=q*ma/(ma+mb)+p/mb; // the bodies' closing taken off with all their mass, the limb's own way with its share
    P.vel.x-=ax*sa;P.vel.y-=ay*sa;P.vel.z-=az*sa;b.vel.x+=ax*sb;b.vel.y+=ay*sb;b.vel.z+=az*sb;W.cool=0.1;
    if(v>WPN.felt){W.cool=0.4;W.hit=1;P.nudgeT=0.15;(P.nudgeD||(P.nudgeD=V3())).copy(HP1).sub(P.pos).normalize();wpnStopped(b,ci);bruise(b,P,HP1);if(W.ph===3)wpnGo(W,4,WPN.spears.stay);}return;}
  W.hit=1;playerHits(P,b,HP1);W.inB[i]=b;W.inC[i]=ci;W.inD[i]=0;W.inM[i]=0;W.inS[i]=false;const q=worldToLocal(b,HP1,WQ);W.inL[i*3]=q[0];W.inL[i*3+1]=q[1];W.inL[i*3+2]=q[2];
  bloodBurst(HP1,5,cladeOf(b),1.2);hitFx(b,P,HP1,6);thump(0.45,110,40,HP1,1,0.05);}
// what is small enough to eat is run through and left there dead, for the mouth to come to: the point is metres ahead of it (a claw is at the mouth, and what it shuts on goes in)
function spearFry(P,b,ax,ay,az,v){P.nudgeT=0.15;(P.nudgeD||(P.nudgeD=V3())).copy(HP1).sub(P.pos).normalize();bloodBurst(HP1,6,cladeOf(b));hitFx(b,P,HP1,6);const u=Math.min(3,v*0.3);b.vel.copy(P.vel);b.vel.x+=ax*u;b.vel.y+=ay*u;b.vel.z+=az*u;kill(b,null,false);}
// the small live thing at the mouth of a body whose weapon is not there: a click takes it as it takes a carcass (combat.js playerBite)
function atMouth(P,W){HP1.set(0,0,W.front).applyQuaternion(P.g.quaternion).add(P.pos);let best=null,bd=WPN.mouth;for(const c of bodies){if(c===P||!c.alive||P.pos.distanceTo(c.pos)>W.far+2||!gulps(c))continue;freshShapes(c);for(const w of c.shapesW){const d=edgeGap(HP1.x,HP1.y,HP1.z,HP1.x,HP1.y,HP1.z,w.ax,w.ay,w.az,w.bx,w.by,w.bz)-w.r;if(d<bd){bd=d;best=c;}}}return best;}
const WQ=[0,0,0],WE=V3();
function spearIn(P,W,i,b,ax,ay,az,dt,want){const k=i*6,N=W.now,L=W.was,ci=W.inC[i];if(!b.alive||!b.shapesW){W.inB[i]=null;W.cool=0.4;return;}freshShapes(b);WQ[0]=W.inL[i*3];WQ[1]=W.inL[i*3+1];WQ[2]=W.inL[i*3+2];localToWorld(b,WQ,WE);
  const d=(N[k+3]-WE.x)*ax+(N[k+4]-WE.y)*ay+(N[k+5]-WE.z)*az,off=len3(N[k+3]-WE.x-ax*d,N[k+4]-WE.y-ay*d,N[k+5]-WE.z-az*d),r=b.shapesW[ci]?b.shapesW[ci].r:trunkR(b);if(P.hold&&P.hold.b===b)return; // held on it: as deep as it was when it stopped
  W.inD[i]=d;if(d>W.inM[i])W.inM[i]=d;
  if(opens(b,ci,WE,'point',rhoOf(P),W.inM[i],P.pos,false)){W.inB[i]=null;W.cool=0.4;envenom(P,b);killAt(b,P,WE,'point');return;} // through to the vitals
  const ma=massOf(P),mb=massOf(b),mu=ma*mb/(ma+mb),v=(P.vel.x-b.vel.x)*ax+(P.vel.y-b.vel.y)*ay+(P.vel.z-b.vel.z)*az,sl=((N[k+3]-L[k+3])/dt-P.vel.x)*ax+((N[k+4]-L[k+4])/dt-P.vel.y)*ay+((N[k+5]-L[k+5])/dt-P.vel.z)*az; // the bodies' closing, and the limb's own slide
  const R=pointHolds(b,ci),F=W.ph===3?pointPush(P):0;
  if(v>0){const q=W.inS[i]?v:Math.min(v,Math.max(0,R-F)/mu*dt),sa=q*mb/(ma+mb),sb=q*ma/(ma+mb);P.vel.x-=ax*sa;P.vel.y-=ay*sa;P.vel.z-=az*sa;b.vel.x+=ax*sb;b.vel.y+=ay*sb;b.vel.z+=az*sb;} // at rest in it, it pushes: the two go on as one
  if(!W.inS[i]){if(v+Math.max(0,sl)<WPN.slow){W.inS[i]=true;/* slower than what pierces: it goes no further in */if(want&&W.ph!==5){WH.x=WE.x;WH.y=WE.y;WH.z=WE.z;WH.ci=ci;const h=startHold(P,b,WH,W.inM[i]);if(h)return;}}}
  if(d<0.01||(d<WPN.out&&W.inM[i]>WPN.out*1.5)||off>r*1.5||W.ph===0){W.inB[i]=null;W.cool=0.4;spearOut(P,W,i,b,ci);}}
// drawn out: the wound is as deep as it went (an opening of the point's width, its vessels by how much of the body it went through)
function spearOut(P,W,i,b,ci){const r=b.shapesW&&b.shapesW[ci]?b.shapesW[ci].r:trunkR(b);envenom(P,b);openWound(b,P,ci,rhoOf(P),WE,BLOOD.vessel.punct*clamp(W.inM[i]/(0.5*r),0.4,3));b.lastHurt=t;}
