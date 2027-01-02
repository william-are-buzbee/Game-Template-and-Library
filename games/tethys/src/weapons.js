// weapons.js — a weapon hits where it is drawn (v11.500; the person, 31 Dec 2026: "Weaponry should recieve some attention so that the hitboxes are accurate and
// you can physically use your weapons to harm or hunt"). To here a claw or a spear landed when two bodies were near (creatures_ai.js reachOf, combat.js
// playerTarget): of sixty blows of a hood on a body it wanted, forty-nine fell with nothing of the claws on it, up to 1.6 m off. Now:
//   the edge    each piece of the drawn weapon is a segment with a radius, fitted to its built geometry (edgeFit) — nothing about it is typed by hand, but a curved blade's, which
//               is no straight piece: from its back to its point (plated.js platedBlades edge, barb) — and carried by the
//               node the anim turns, so it is where the picture has it
//   the sweep   from where it was a step ago to where it is, in the frame of the body it may meet (wpnSweep), against that body's own capsules (physics.js
//               shapesW). The first crossing is the hit: the point, the capsule, how fast. No crossing, no hit
//   the strike  a limb that is drawn back, goes out along its joints' own path, stops on what it meets and comes back (Wpn, the phases below). Nothing turns it toward anything
//   the force   combat.js's for the muscle (thruK); for a point, the two bodies' closing speed and masses as well, and it goes in as far as that takes it
//   the grip    both claws go round what they shut on, and draw it in to the mouth as it lay (wpnGrip; whipGrip for the lash). What a point goes into stays on the shaft until it is
//               backed off, shaken off or eaten (spearsStep)
// WPN_AI, WPN_ME: whose. The mouths that crush, tear and suck (jaws, beaks, petals) and an ortho's arms are combat.js's and arms.js's own, and as they were
const WPN_AI={hood:1,sickle:1,ram:1,lash:1,hose:1,trap:1,relict:1},WPN_ME={claws:1,spears:1,ram:1,whips:1,fold:1};
// the joints of a limb by style, the angles (rad) of each pose; claws: the upper arm's pitch, its yaw (outward), the lower arm's pitch; spears: the shaft's pitch, how far it is slid along itself (its
// lengths), nothing. rest: carried; drawn: cocked; out: shut (claws), thrust home (spears)
const WPN_POSE={claws:{rest:[0,0,0],drawn:[-0.6,0.4,-0.5],out:[0.8,-0.25,1.1]},spears:{rest:[Math.PI*0.92,0,0],drawn:[0.06,-0.36,0],out:[0.06,0,0],cocked:[0.06,-0.9,0]},fold:{rest:[0,0,0],drawn:[0,0.35,0.5],out:[0,-0.15,3.5]},ram:{rest:[0,0,0],drawn:[0,0,0],out:[0,0,0]},plates:{rest:[0,0,0],drawn:[0,0,0],out:[0,0,0]},whips:{rest:[0.55,0,0],drawn:[1.9,0.3,0],out:[-0.12,1.3,0]}}; // whips: how wide of straight ahead, and the bend along it, in at the tip. Cocked: a hunter's, drawn right back along its flanks, so that its points begin at its mouth and not three metres past what it is after
// the limb's clock, s: draw (the player's own; a hunter's is its tell), out, stay (what it did is seen), back; ref: the limb's length (m) they are for — a longer one is slower by the root of it
const WPN={claws:{draw:0.12,out:0.15,stay:0.12,back:0.4,ref:1.2},spears:{draw:0.26,out:0.1,stay:0.12,back:0.45,ref:3},fold:{draw:0.12,out:0.14,stay:0.12,back:0.4,ref:1.6,wait:0.7,lift:5,sees:0.5},whips:{draw:0.22,out:0.2,stay:0.1,back:0.55,ref:3.8,lag:1.5,ks:320,damp:14,reel:5,hook:0.3,near:0.85}, // lag: rad its tip trails its root by as it is flicked; ks, damp: the muscle in it at work; reel: m/s it draws in what it is round; hook: how much of it goes round a body (0.22 to v11.511: the plated lash's whips are shorter for their work, and go two thirds round a hood or a finback, one from each side)
  plates:{draw:0.1,out:0.1,stay:0.3,back:0.2,ref:3}, // the mouth itself, where an animal has no more than that to strike with
  ram:{draw:0.1,out:0.1,stay:0.3,back:0.2,ref:3,face:0.6,bounce:0.7,shake:3}, // face: cos of how squarely its front must meet a body for a blow (less is a graze: the two push each other aside); bounce: how much of the closing speed is given back; shake: m/s knocked into a body for a second of stun
  K:9, // the samples of the path the limb takes, kept once a body (wpnMeets, the hunters' aim)
  skin:0.03, // m: how near is touching
  slow:2,felt:3.5, // m/s: a point that comes slower than slow pushes and does not pierce (the body gives way before the force has built); a blow that does not get in is felt from felt
  thin:0.05, // the least a point must get in to be in, a share of the struck capsule's radius (a covering's thickness)
  limb:0.04, // the share of the striker's mass that is behind a limb that hits (the shove it gives)
  rush:0.22,runs:0.9, // s: how much longer a hunter's rush may run than its strike did, its claws open, before they shut on water. By this a hood kills a swimmer as often as it did (51 of 60 in a minute, 52 to v11.493; at 0.15 s 46)
  mid:0.35, // the share of a part's length at either end that a point is not aimed at
  room:0.4, // m: how far short of the prey a cocked point must stand for a rush to begin
  line:0.97, // cos of how far off its own line a hunter with points begins a strike
  give:0.3,swing:4, // rad, rad/s: how far what is held in it can turn from the way it lay when it was taken, and how fast the grip brings a lighter body back to that
  span:0.85, // how thick a body the claws get round, its radius as a share of the piece that hooks over it; anything thicker is cut or pushed
  haul:0.5,wrap:11,joint:10,slide:3, // the grip: s to draw a body in to the mouth; rad/s a claw goes round its skin; rad/s its joints turn; m/s it slides along it
  round:[0.6,-0.3,0.75], // where on the body the claws want to be, from its axis: out to their own side, under it, and past it (the mouth has the near side)
  slip:0.4, // s: neither claw round it by then, and it is out of them
  press:1, // rad/s: the most a claw's face turns what it is pressed on
  mouth:0.8, // m: what is this near the front of the trunk is at the mouth
  stick:0.12, // what flesh holds a point back with, a share of the force it took to go in there; a head wider than its shaft (Wpn barb) holds by as much more
  tear:1, // /s: how fast a load of twice that wears it loose
  through:0.12, // m: how far past a small one the head comes out
  draw:3.6,bring:8, // m/s a shaft slides back to bring what is on it to the mouth, and how much better it holds in that: the head is turned across the hole
  out:0.06}; // m: a point that has gone back this close to the skin is out
const EDGES=new WeakMap(); // geometry → its segment (a build's geometry is shared by its kind)
// the segment of a drawn piece, in the piece's own frame: along the vertices' longest axis, end to end, the end nearer its joint first (the frame's origin is the joint); the radius the
// root mean square of how far they stand off it. [ax ay az bx by bz r]
function edgeFit(geo){let E=EDGES.get(geo);if(E)return E;const A=geo.attributes.position.array,n=A.length/3;let mx=0,my=0,mz=0,xx=0,xy=0,xz=0,yy=0,yz=0,zz=0;for(let i=0;i<A.length;i+=3){mx+=A[i];my+=A[i+1];mz+=A[i+2];}mx/=n;my/=n;mz/=n;
  for(let i=0;i<A.length;i+=3){const x=A[i]-mx,y=A[i+1]-my,z=A[i+2]-mz;xx+=x*x;xy+=x*y;xz+=x*z;yy+=y*y;yz+=y*z;zz+=z*z;}
  let ux=0.3,uy=0.2,uz=1;for(let k=0;k<50;k++){const x=xx*ux+xy*uy+xz*uz,y=xy*ux+yy*uy+yz*uz,z=xz*ux+yz*uy+zz*uz,l=len3(x,y,z)||1;ux=x/l;uy=y/l;uz=z/l;}
  let lo=1e9,hi=-1e9,s2=0;for(let i=0;i<A.length;i+=3){const x=A[i]-mx,y=A[i+1]-my,z=A[i+2]-mz,d=x*ux+y*uy+z*uz;if(d<lo)lo=d;if(d>hi)hi=d;s2+=x*x+y*y+z*z-d*d;}
  if(hyp2(mx+ux*lo,my+uy*lo)+Math.abs(mz+uz*lo)>hyp2(mx+ux*hi,my+uy*hi)+Math.abs(mz+uz*hi)){ux=-ux;uy=-uy;uz=-uz;const q=lo;lo=-hi;hi=-q;}
  E=new Float64Array([mx+ux*lo,my+uy*lo,mz+uz*lo,mx+ux*hi,my+uy*hi,mz+uz*hi,Math.sqrt(Math.max(0,s2/n))]);EDGES.set(geo,E);return E;}
// how much wider a point's head is than the shaft just behind it, by its geometry: 1 a smooth spike; an arrow's head, a barb, more
function headOf(geo){const E=edgeFit(geo),A=geo.attributes.position.array,ux=E[3]-E[0],uy=E[4]-E[1],uz=E[5]-E[2],l2=ux*ux+uy*uy+uz*uz||1;let head=0,neck=1e9;for(let i=0;i<A.length;i+=3){const x=A[i]-E[0],y=A[i+1]-E[1],z=A[i+2]-E[2],u=(x*ux+y*uy+z*uz)/l2,d=len3(x-ux*u,y-uy*u,z-uz*u);if(u>0.85&&d>head)head=d;if(u>0.6&&u<0.98&&d>1e-4&&d<neck)neck=d;}return neck<1e9?clamp(head/neck,1,3):1;}
// the phases: 0 carried, 1 being drawn, 2 drawn and held so, 3 going out, 4 on what it met (or shut on water), 5 coming back, 6 round what they caught (wpnGrip), 7 slid back to the mouth with what is on them
class Wpn{constructor(o){const b=o.b;this.b=b;this.style='';this.rest=null;this.hands=false;this.head=false;this.arms=null;this.rig=null;this.sF=-9;this.n=0;this.ph=0;this.phT=0;this.T=1;this.K=1;this.on=false;this.fresh=true;this.hit=0;this.click=false;this.cool=0;this.met=null;this.metT=0;this.len=0;this.far=0;this.front=0;this.swY=0;this.swZ=0;this.grip=null;this.hook=0;this.u=0;this.gT=0;this.gl=new Float64Array(3);this.gn=new Float64Array(6);this.gu=new Float64Array(2);this.gx=new Float64Array(2);this.gp=new Float64Array(2);this.gon=new Int8Array(2);this.jaw=new Int8Array(2); // the grip: the hold, the hooking piece's length (m), how far it is drawn in, since when, where it was taken (its own frame), and each limb's place on it: the way out of its axis, how far along, how far off the skin its bend keeps it, how deep it is on it now, whether it is round it
  let S=null;for(const r of b.built)if(r&&r.limbs&&WPN_POSE[r.limbs.style])S=r.limbs;const seg=[];if(!S&&b.grip&&b.grip.kind==='claws'){const q=b.gape/b.g.scale.x;S={style:'plates',arms:[]};seg.push({m:null,arm:0,low:true,fit:new Float64Array([-q,b.grip.at[1],b.grip.at[2],q,b.grip.at[1],b.grip.at[2],q*0.6])});}if(S){this.style=S.style;this.hands=S.style==='claws'||S.style==='fold';this.head=S.style==='ram'||S.style==='plates';this.arms=S.arms;this.rest=S.rest||null;S.arms.forEach((a,i)=>{for(const g of [a.A,a.B])if(g)for(const m of g.children)if(m.isMesh)seg.push({m:m,arm:i,low:g===a.B||!a.B,fit:a.edge});});
    if(S.face){const [w,y,h,z]=S.face,q=h/6;for(let k=-1;k<2;k++)seg.push({m:null,arm:0,low:true,fit:new Float64Array([-w+q,y+k*2*q,z-q,w-q,y+k*2*q,z-q,q])});
      const A=b.body.geometry.attributes.position.array;let x=0,zm=z,lo=1e9,hi=-1e9;for(let i=0;i<A.length;i+=3)if(A[i+2]>z+0.05&&Math.abs(A[i])<w&&Math.abs(A[i+1]-y)<h/2)zm=Math.max(zm,A[i+2]);if(zm>z+0.05){for(let i=0;i<A.length;i+=3)if(A[i+2]>zm-0.2&&Math.abs(A[i])<w&&Math.abs(A[i+1]-y)<h/2){x=Math.max(x,Math.abs(A[i]));lo=Math.min(lo,A[i+1]);hi=Math.max(hi,A[i+1]);}
        const t=Math.max(0.05,(hi-lo)/2);seg.push({m:null,arm:0,low:true,fit:new Float64Array([-x+t,(lo+hi)/2,zm-t,x-t,(lo+hi)/2,zm-t,t])});}}} // a ram's front, three bars across it and one along what it carries before it (the lip of its mouth's plates): it is the head and does not turn
  if(S&&S.rig){this.rig=S.rig;S.rig.chains.forEach((c,i)=>{for(let k=0;k<c.n;k++)seg.push({m:null,arm:i,low:true,fit:new Float64Array([0,0,0,0,0,0,c.rr[k]])});});}
  const n=this.n=seg.length;this.mesh=seg.map(s=>s.m);this.arm=new Int8Array(seg.map(s=>s.arm));this.low=new Int8Array(seg.map(s=>s.low?1:0));this.fit=seg.map(s=>s.fit||edgeFit(s.m.geometry)); // low: the piece that bites (a claw's lower arm, the spear)
  this.loc=new Float64Array(n*6);this.now=new Float64Array(n*6);this.was=new Float64Array(n*6);this.path=new Float64Array(n*6*WPN.K); // its ends in the body's frame, in the world now and a step ago, and along the whole way it goes
  this.q=new Float64Array(6);this.q0=new Float64Array(6);this.p=new Float64Array(2);this.stop=new Float64Array(2); // the joints now, and as the phase began; how far each limb is through it; where it was stopped (1: not)
  this.inB=[null,null];this.inL=new Float64Array(6);this.inC=new Int32Array(2);this.inD=new Float64Array(2);this.inM=new Float64Array(2);this.inS=[false,false];this.inQ=[new THREE.Quaternion(),new THREE.Quaternion()];this.inP=[new THREE.Quaternion(),new THREE.Quaternion()];this.inA=[true,true];this.inF=new Float64Array(2);this.inK=[false,false];this.load=1;this.barb=1;this.sh=0;this.shed=false;this.back=0;this.side=0;this.dr=null;this.vx=0;this.vy=0;this.vz=0;this.sp=0;this.ks=0;this.damp=0;this.sy=0;this.sz=0; // a point in a body: whose, where it went in (its frame), the capsule, how deep now and at most, come to rest, how the body lies to who has it, how it lay a step ago and whether it lived then, how far it is worked loose, run through and limp; the share of its turning what is on them leaves it; how much its head holds by; a hunter's: the shaft its hold is on, being drawn out of it, how far back they slide before they fold, and how far off its middle a point is (m); a ram's own speed a step ago
  if(!n)return;const s=b.g.scale.x,R=this.rest||WPN_POSE[this.style].rest,held=this.rig?this.rig.chains.map(c=>c.restL.slice()):null;if(held){this.sp=this.rig.chains[0].sp0;this.ks=this.rig.chains[0].ks;this.damp=this.rig.chains[0].damp;}for(let i=0;i<2;i++){this.q[i*3]=R[0];this.q[i*3+1]=R[1];this.q[i*3+2]=R[2];}
  const D=this.dr=o!==player&&WPN_POSE[this.style].cocked||WPN_POSE[this.style].drawn;for(let k=0;k<WPN.K;k++){for(let i=0;i<2;i++){this.q0[i*3]=D[0];this.q0[i*3+1]=D[1];this.q0[i*3+2]=D[2];this.stop[i]=1;this.p[i]=k/(WPN.K-1);}this.ph=3;wpnPose(this);wpnLocal(this);this.path.set(this.loc,k*n*6);}
  {let y=0,z=0,c=0;const k0=Math.round((WPN.K-1)*0.5),P=this.path;for(let j=0;j<n;j++)if(this.low[j]){const i=(k0*n+j)*6;y+=(P[i+1]+P[i+4])/2;z+=(P[i+2]+P[i+5])/2;c++;}this.swY=y/c*s;this.swZ=z/c*s;} // the middle of what bites, half way through: where a hunter wants its prey (m)
  if(this.style==='fold'){WV.set(0,0,0);for(let q=this.arms[0].A;q&&q!==b.g;q=q.parent)WV.applyMatrix4(q.matrix);this.sy=WV.y;this.sz=WV.z;} // its shoulder
  let far=0;for(let i=0;i<this.path.length;i+=3)far=Math.max(far,len3(this.path[i],this.path[i+1],this.path[i+2]));this.far=far*s;for(const h of b.hit)this.front=Math.max(this.front,(Math.max(h.a[2],h.b[2])+h.r)*s);for(let j=0;j<n;j++){const f=this.fit[j];const l=len3(f[3]-f[0],f[4]-f[1],f[5]-f[2]);this.len+=l*s*(this.arm[j]===0?1:0);if(this.low[j]){this.jaw[this.arm[j]]=j;this.hook=Math.max(this.hook,l*s);}}
  if(this.style==='spears'){this.back=D[1];const k=(WPN.K>>1)*n*6;this.side=Math.abs(this.path[k+3])*s;this.swY=this.path[k+4]*s;this.swZ=this.path[k+5]*s;}if(held){const c=this.rig.chains[0];let l=0;for(let k=0;k<c.n;k++)l+=c.rl[k];this.len=l*s;this.hook=l*s*WPN.whips.hook;const z=this.path[2];this.swZ=(z+l*0.6)*s;{const P=this.path,k=(WPN.K-1)*n*6;this.swY=P[k+4]*s;for(let j=0;j<c.n;j++){const i=k+j*6,a=P[i],b=P[i+3];if(a*b<=0&&a!==b){this.swY=lerp(P[i+1],P[i+4],a/(a-b))*s;break;}}} /* where they come across before it: they swing up as they come in, so not the height they grow at (v11.511: a darter went by a hand's breadth under them, 2 in 3) */ this.rig.chains.forEach((c,i)=>c.restL.set(held[i]));}if(this.style==='spears')this.barb=S.arms[0].barb||headOf(this.mesh[0].geometry);this.K=clamp(Math.sqrt(this.len/WPN[this.style].ref),held?1:0.6,1.6); /* v11.511: whips no quicker than they were made for: the spring that throws a chain (WPN.whips.ks) is the same at any length, and the plated lash's, half as long, were told to be across in two thirds of the time it takes them (not one darter, flicker or sifter in forty seconds) */this.ph=0;for(let i=0;i<2;i++){this.p[i]=0;for(let k=0;k<3;k++)this.q[i*3+k]=this.q0[i*3+k]=R[k];}wpnTurn(this);}}
// the body's weapon as edges, made the first time it is asked for (and again when the player's body is another); null: it has none of these
function wpnOf(o){let W=o.wpn;if(!W||W.b!==o.b){if(!o.b||!o.b.built)return null;if(W)for(let i=0;i<2;i++)pointOff(W,i);W=o.wpn=new Wpn(o);}return W.n?W:null;}
function wpnWired(o){if(o===player){const W=wpnOf(o);return W&&WPN_ME[W.style]?W:null;}return WPN_AI[o.kind]?wpnOf(o):null;}
function wpnSwung(o){const W=wpnWired(o);return W&&!W.head?W:null;} // a limb to strike with, not the head itself
function wpnGo(W,ph,T){if(W.ph===0&&W.rest)for(let i=0;i<2;i++)W.q[i*3]=W.arms[i].A.rotation.x; /* from where its anim carries it: a blade hangs, or lies back at speed (plated.js platedCarry) */W.ph=ph;W.phT=0;W.T=T;for(let i=0;i<6;i++)W.q0[i]=W.q[i];W.p[0]=W.p[1]=0;W.stop[0]=W.stop[1]=1;}
// the joints by the phase and how far through it the limb is: out of whatever pose the phase found it in. A claw goes out from the shoulder first and shuts at the elbow after
function wpnPose(W){const P=WPN_POSE[W.style],to=W.ph===1||W.ph===2?(W.style==='spears'&&!W.click?P.out:W.dr):W.ph===3||W.ph===4?P.out:W.rest||P.rest;if(W.ph===2||W.ph===4||W.ph===6)return wpnTurn(W);if(W.ph===7){for(let i=0;i<2;i++)W.q[i*3+1]=lerp(W.q0[i*3+1],W.gu[i],smooth(0,1,W.p[i]));return wpnTurn(W);}
  for(let i=0;i<2;i++){const p=W.p[i];let a,c;if(W.ph===3&&W.style==='whips'){a=smooth(0,0.7,p);c=p;W.q[i*3+1]=lerp(W.q0[i*3+1],to[1],smooth(0.4,1,p))-WPN.whips.lag*Math.sin(Math.PI*Math.min(1,p*1.3));W.q[i*3]=lerp(W.q0[i*3],to[0],a);continue;} /* the root first, the rest of it trailing out behind, and round at the end */if(W.ph===3){a=W.hands?smooth(0,0.75,p):p*p*(1.8-0.8*p);c=smooth(0.2,1,p);}else a=c=smooth(0,1,p);
    const k=i*3;if(W.ph===5&&W.style==='spears'){const u=smooth(0,0.45,p),f=smooth(0.4,1,p);W.q[k]=lerp(W.q0[k],to[0],f);W.q[k+1]=lerp(lerp(W.q0[k+1],Math.min(W.q0[k+1],W.back),u),to[1],f);continue;} // a point is drawn straight out before it is folded away
    W.q[k]=lerp(W.q0[k],W.ph===3&&W.style==='fold'?W.q0[k]:to[0],a);W.q[k+1]=lerp(W.q0[k+1],to[1],a);W.q[k+2]=lerp(W.q0[k+2],to[2],c);}
  wpnTurn(W);}
function wpnTurn(W){if(W.rig){for(let i=0;i<2;i++){const c=W.rig.chains[i],k=WPN.whips;c.sp0=W.q[i*3];c.curl=W.q[i*3+1]||1e-6;c.ks=k.ks;c.damp=k.damp;}return;}for(let i=0;i<W.arms.length;i++){const a=W.arms[i],k=i*3,q=W.q;if(W.hands){a.A.rotation.x=q[k];a.A.rotation.y=a.sx*q[k+1];if(W.style==='fold')a.B.rotation.y=-a.sx*q[k+2];else a.B.rotation.x=q[k+2];} /* a fold's lower arm lies back along the upper one and swings out and round to the front, a claw's hangs and shuts back under */ else{const L=W.fit[i][5];a.A.rotation.x=q[k];a.A.position.set(0,-Math.sin(q[k])*q[k+1]*L,Math.cos(q[k])*q[k+1]*L);if(a.reach)a.reach();}}} // reach: a folding blade's two arms go wherever its hinge is (plated.js platedBlades)
// the pieces' ends in the body's own frame, through the nodes that carry them
const WV=V3();
function wpnLocal(W){if(W.rig){ringPose(W.rig,0,0,0,0);let j=0;for(const c of W.rig.chains)for(let k=0;k<c.n;k++,j++)for(let e=0;e<6;e++)W.loc[j*6+e]=c.restL[k*3+e];return;}if(W.head)W.b.frame.updateMatrix();for(const a of W.arms){a.A.updateMatrix();if(a.B)a.B.updateMatrix();a.A.parent.updateMatrix();}const g=W.b.g;for(let j=0;j<W.n;j++){const m=W.mesh[j]||W.b.frame,F=W.fit[j];if(W.mesh[j])m.updateMatrix(); /* no mesh of its own: a ram's front, as the body is drawn out by its rush (fx.js bodyPose) */ for(let e=0;e<6;e+=3){WV.set(F[e],F[e+1],F[e+2]);for(let q=m;q&&q!==g;q=q.parent)WV.applyMatrix4(q.matrix);const i=j*6+e;W.loc[i]=WV.x;W.loc[i+1]=WV.y;W.loc[i+2]=WV.z;}}}
function toWorld(o,L,i,out,k){const e=o.g.matrix.elements,x=L[i],y=L[i+1],z=L[i+2];out[k]=e[0]*x+e[4]*y+e[8]*z+o.pos.x;out[k+1]=e[1]*x+e[5]*y+e[9]*z+o.pos.y;out[k+2]=e[2]*x+e[6]*y+e[10]*z+o.pos.z;}
// where the drawn weapon is this step, and where it was in the last
function wpnPlace(o,W){if(W.rig)return; /* a whip is where the water and what it met have it: whipsMet */const t0=W.was;W.was=W.now;W.now=t0;wpnLocal(W);for(let i=0;i<W.n*6;i+=3)toWorld(o,W.loc,i,W.now,i);if(W.fresh){W.was.set(W.now);W.fresh=false;}}
// the nearest of two segments a–b and c–d: the distance; where on each in SS.s, SS.t (0..1)
const SS={s:0,t:0};
function edgeGap(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz){const ux=bx-ax,uy=by-ay,uz=bz-az,vx=dx-cx,vy=dy-cy,vz=dz-cz,wx=ax-cx,wy=ay-cy,wz=az-cz,A=ux*ux+uy*uy+uz*uz,B=ux*vx+uy*vy+uz*vz,E=vx*vx+vy*vy+vz*vz,D=ux*wx+uy*wy+uz*wz,F=vx*wx+vy*wy+vz*wz,q=A*E-B*B;
  let s=q>1e-9?clamp((B*F-E*D)/q,0,1):0,u=E>1e-9?(B*s+F)/E:0;if(u<=0){u=0;s=A>1e-9?clamp(-D/A,0,1):0;}else if(u>1){u=1;s=A>1e-9?clamp((B-D)/A,0,1):0;}SS.s=s;SS.t=u;return len3(wx+ux*s-vx*u,wy+uy*s-vy*u,wz+uz*s-vz*u);}
// the hit: the piece, where along it, the capsule, the point on the skin, the way out of the skin there, the edge's velocity against the body's, m/s
const WH={j:-1,s:0,ci:-1,x:0,y:0,z:0,nx:0,ny:0,nz:0,vx:0,vy:0,vz:0,v:0,f:0};
// limb i's edges on b this step: the first place one of them crosses one of its capsules between where it was and where it is. The body's own way in the step is taken off the edge's, and the
// way is walked in pieces no longer than the two radii, so a fast one does not pass through a thin body. point: only its tip, as wide as its head is on the whole
function wpnSweep(o,W,i,b,dt,point){freshShapes(b);const S=b.shapesW;if(!S||!S.length)return false;const tv=b.vel,s=W.b.g.scale.x,N=W.now,L=W.was,mx=tv.x*dt,my=tv.y*dt,mz=tv.z*dt;let best=2;
  for(let j=0;j<W.n;j++){if(W.arm[j]!==i)continue;const k=j*6,r=W.fit[j][6]*s*(point?0.6:1),a=point?k+3:k,tr=Math.max(len3(N[a]-L[a]-mx,N[a+1]-L[a+1]-my,N[a+2]-L[a+2]-mz),len3(N[k+3]-L[k+3]-mx,N[k+4]-L[k+4]-my,N[k+5]-L[k+5]-mz));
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
  for(let k=1;k<WPN.K;k++){const tk=T*k/(WPN.K-1);let met=false;for(let j=0;j<W.n;j++){if(!W.low[j])continue;const i=(k*W.n+j)*6;if(W.style==='fold'){for(let e=0;e<6;e++)WA[e]=W.path[i+e];foldUp(W,0);foldUp(W,3);toWorld(o,WA,0,WA,0);toWorld(o,WA,3,WA,3);}else{toWorld(o,W.path,i,WA,0);toWorld(o,W.path,i+3,WA,3);}if(W.style==='spears')toWorld(o,W.path,((k-1)*W.n+j)*6+3,WA,0);const r=W.fit[j][6]*s; // a point: its tip's way
    for(let c=0;c<S.length;c++){const w=S[c],x=vx*tk,y=vy*tk,z=vz*tk;if(edgeGap(WA[0],WA[1],WA[2],WA[3],WA[4],WA[5],w.ax+x,w.ay+y,w.az+z,w.bx+x,w.by+y,w.bz+z)>=r+w.r*0.8)continue;met=true;const u=SS.s,v=SS.t,nx=WA[0]+(WA[3]-WA[0])*u-w.ax-x-(w.bx-w.ax)*v,ny=WA[1]+(WA[4]-WA[1])*u-w.ay-y-(w.by-w.ay)*v,nz=WA[2]+(WA[5]-WA[2])*u-w.az-z-(w.bz-w.az)*v,l=len3(nx,ny,nz);if(nx*e[8]+ny*e[9]+nz*e[10]<near*l)bad=true;}}if(met)return bad?-k:k;}
  return 0;}
// what of the prey it is aimed at. Claws: what is nearest. A point has no width, and one aimed at the nearest end of a body slides along its side: it goes for the middle of the nearest of the thick parts
function pointAt(W,tg,from,out){const S=tg.shapesW;if(W.side<=0||!S||!S.length)return bodyPointNear(tg,from,out);let R=0,bd=1e9;for(const w of S)if(w.r>R)R=w.r;
  for(const w of S){if(w.r<R*0.7)continue;const bx=w.bx-w.ax,by=w.by-w.ay,bz=w.bz-w.az,l2=bx*bx+by*by+bz*bz,t=l2>1e-9?clamp(((from.x-w.ax)*bx+(from.y-w.ay)*by+(from.z-w.az)*bz)/l2,WPN.mid,1-WPN.mid):0,x=w.ax+bx*t,y=w.ay+by*t,z=w.az+bz*t,d=len3(from.x-x,from.y-y,from.z-z);if(d<bd){bd=d;out.set(x,y,z);}}
  return out;}
// where a hunter steers its rush so that what bites passes over the prey half way through its stroke (Wpn swY, swZ): the prey's nearest part, led by the time to get there, and the body as far off that line as
// its weapon hangs under it — claws that shut downward come in over the prey, a point comes in along itself
function wpnAim(c,W,tg,speed,out,wait){const tv=tg.vel;freshShapes(tg);T4.set(0,W.swY,W.swZ);T4.applyQuaternion(c.g.quaternion).add(c.pos);let sd=0;if(W.side>0){pointAt(W,tg,T4,out);T3.copy(out).sub(c.pos);T1.set(1,0,0).applyQuaternion(c.g.quaternion);sd=T3.dot(T1)<0?-W.side:W.side;} // the point nearer to it, not the gap between the two
  pointAt(W,tg,T4,out);const dx=out.x-c.pos.x,dy=out.y-c.pos.y,dz=out.z-c.pos.z,D=len3(dx,dy,dz)||1,va=(tv.x*dx+tv.y*dy+tv.z*dz)/D,tt=!W.hands?(wait||0)+rushTime(c,D-W.swZ+va*(wait||0),va,speed):clamp((D-W.swZ)/Math.max(2,speed-va),0,STRIKE.lead);
  out.addScaledVector(tv,tt);const h=hyp2(dx,dz)||1e-3,uy=h/D,ux=-dx/h*dy/D,uz=-dz/h*dy/D;out.x-=ux*W.swY+dz/h*sd;out.y-=uy*W.swY;out.z-=uz*W.swY-dx/h*sd;return out;} // up, square to the line it comes on
// a point has to be brought to bear: through the tell the hunter turns to where the prey will be when it gets there, and stops its own slip aside, so that the rush is along the shafts
function wpnLine(c,W,tg,speed,dt){T3.set(0,0,1).applyQuaternion(c.g.quaternion);const v=c.vel,a=v.x*T3.x+v.y*T3.y+v.z*T3.z,k=1-Math.exp(-8*dt);v.x+=(T3.x*a-v.x)*k;v.y+=(T3.y*a-v.y)*k;v.z+=(T3.z*a-v.z)*k;return wpnAim(c,W,tg,speed,c.strikeP||(c.strikeP=V3()),c.tellT);}
// is the prey near enough for the rush to get there, after a tell in which the hunter slows and the prey goes on: a ram, or a point, that begins from further off only stops short of it
function wpnRuns(c,W,tg,S){if(W.hands)return true;const dx=tg.pos.x-c.pos.x,dy=tg.pos.y-c.pos.y,dz=tg.pos.z-c.pos.z,D=len3(dx,dy,dz)||1,va=(tg.vel.x*dx+tg.vel.y*dy+tg.vel.z*dz)/D,v=c.vel.length();return rushTime(c,D-W.swZ+va*S.tell-v*(1-Math.exp(-3*S.tell))/3,va,S.speed,v*Math.exp(-3*S.tell))<(S.dur+WPN.rush)*WPN.runs;}
// how far off the prey's nearest part will be when the tell is over and the rush begins: it brakes through the tell, the prey goes on
function wpnGap(c,W,tg,tell){bodyPointNear(tg,localToWorld(c,[0,0,W.path[5]],T4),T2);const dx=T2.x-c.pos.x,dy=T2.y-c.pos.y,dz=T2.z-c.pos.z,D=len3(dx,dy,dz)||1;return D+(tg.vel.x*dx+tg.vel.y*dy+tg.vel.z*dz)/D*tell-c.vel.length()*(1-Math.exp(-3*tell))/3;}
// room for a point: cocked, it already stands metres ahead of the one that carries it, and a prey beside it there is one it cannot hit, however it rushes
function wpnRoom(c,W,tg,S){return W.side<=0||wpnGap(c,W,tg,S.tell)>W.path[5]*W.b.g.scale.x+WPN.room;}
// does a point bear on a slow prey: ahead at all, and room; once it has begun to turn on the spot for it (creatures_ai.js pivots), on the line it will rush along
function wpnBears(c,W,tg,on){const S=c.def.strike,P=wpnAim(c,W,tg,S.speed,c.strikeP||(c.strikeP=V3()),S.tell);return ahead(c,P,on?WPN.line:STRIKE.face)&&wpnRoom(c,W,tg,S);}
// how long a rush takes over a way of d m to a prey going off at va: it gathers speed as it goes (seekTurn), and a point has no width to be late with
function rushTime(c,d,va,speed,v){const a=2*(c.def.accel||ACC_REF),v0=clamp(v===undefined?c.vel.length():v,0,speed);let x=0.3;for(let k=0;k<8;k++)x=clamp((d+va*x+(speed-v0)*(1-Math.exp(-a*x))/a)/speed,0,1.2);return x;}
function meetsNow(o,W,b){if(W.rig){const T=WPN.whips.out*W.K*0.75,vx=(b.vel.x-o.vel.x)*T,vy=(b.vel.y-o.vel.y)*T,vz=(b.vel.z-o.vel.z)*T;T2.set(b.pos.x+vx,b.pos.y+vy,b.pos.z+vz);worldToLocal(o,T2,GA);const s=W.b.g.scale.x,l=W.hook/WPN.whips.hook/s,z=GA[2]-W.path[2];return z>-0.2*l&&z<l*WPN.whips.near&&hyp2(GA[0],GA[1])<l*0.8;} /* whips are too thin and too quick to be looked for along their way: is it in front of them, within their length, as they come across */ const k=wpnMeets(o,W,b);return k>0&&k<=WPN.K*(W.style==='fold'?1:0.6);} // met while the limb is still on its way, not as it ends; folded claws come together only there, and something thin is met by nothing before
// folded claws are raised or lowered while they are cocked (WPN.fold.lift rad/s), and once they are off they go where they were aimed: a trap lies still and what it is after goes by over it, and a walker's body keeps to the
// ground under it. A hunter's to what it is after; the player's to where the player looks
function foldAim(o,W,b,dt){let to=0;if(b){bodyPointNear(b,localToWorld(o,[0,W.sy,W.sz],T4),T2);T2.addScaledVector(b.vel,WPN.fold.out*W.K*0.6);worldToLocal(o,T2,GA);to=Math.atan2(W.sy-GA[1],Math.max(0.05,GA[2]-W.sz));}else to=o.bpitch-o.pitch;to=clamp(to,FLIM[0][0]-0.4,FLIM[0][1]);const v=WPN.fold.lift*dt;for(let i=0;i<2;i++)W.q[i*3]=W.q0[i*3]+=clamp(to-W.q[i*3],-v,v);wpnTurn(W);}
// the player's: what is small enough to eat and before them, within WPN.fold.sees rad of the way they point, they go up or down to meet by themselves (v11.505), as a mantis's do; else they point where you look
function foldSees(P,W){let best=null,bd=1e9;const at=localToWorld(P,[0,W.sy,W.sz],T4),f=T3.set(0,0,1).applyQuaternion(P.g.quaternion);for(const b of bodies){if(b===P||!b.alive||!gulps(b))continue;const dx=b.pos.x-at.x,dy=b.pos.y-at.y,dz=b.pos.z-at.z,d=len3(dx,dy,dz);if(d<bd&&d<W.far+1&&(dx*f.x+dy*f.y+dz*f.z)>Math.cos(WPN.fold.sees)*d){bd=d;best=b;}}return best;}
function foldUp(W,k){const y=WA[k+1]-W.sy,z=WA[k+2]-W.sz,c=Math.cos(W.q[0]),n=Math.sin(W.q[0]);WA[k+1]=W.sy+y*c-z*n;WA[k+2]=W.sz+y*n+z*c;} // a point of the path as they are raised now
// ---------- the step ----------
// once a step, after the bodies have moved and pushed apart and before the holds (creatures_ai.js updateCreatures): the player's weapon while it is anything but carried, a hunter's from its
// tell until it is carried again (WACT)
const WACT=[];
function wpnBegin(c,T){const W=wpnOf(c);if(!W)return null;if(!W.on){W.on=true;W.fresh=true;WACT.push(c);}W.click=true;W.hit=0;wpnGo(W,1,T);return W;}
function weaponsStep(dt){if(!(dt>1e-4))return;
  for(let k=WACT.length-1;k>=0;k--){const c=WACT[k],W=c.wpn;if(!W||!c.alive||!W.on){if(W)W.on=false;WACT.splice(k,1);continue;}wpnHunter(c,W,dt);if(W.ph===0){W.on=false;wpnCarry(W);WACT.splice(k,1);}}
  const P=player;if(P.clade&&mode==='play'){const W=wpnWired(P);if(W){if(W.style==='ram')ramSwim(P,W,dt);else wpnPlayer(P,W,dt);}}}
// the limbs a step on through the phase: each stops where it was stopped
function wpnTick(W,dt){W.phT+=dt;for(let i=0;i<2;i++)W.p[i]=Math.min(W.stop[i],W.phT/W.T);wpnPose(W);return W.phT>=W.T;}
// limb i stopped on what it crossed in this step: at the first place from the crossing (WH.f) on where it is on the body as the two are now, not where the step ended (17 cm further in, at the claws' speed)
function wpnOn(o,W,i,b){wpnLocal(W);for(let k=0;k<W.n*6;k+=3)toWorld(o,W.loc,k,W.now,k);const N=W.now,s=W.b.g.scale.x;for(let j=0;j<W.n;j++)if(W.arm[j]===i)for(const w of b.shapesW){const k=j*6;if(edgeGap(N[k],N[k+1],N[k+2],N[k+3],N[k+4],N[k+5],w.ax,w.ay,w.az,w.bx,w.by,w.bz)<W.fit[j][6]*s+w.r+WPN.skin)return true;}return false;}
function wpnHalt(o,W,i,b,dt){const p1=W.p[i],p0=Math.max(0,p1-dt/W.T);for(let k=Math.floor(WH.f*5);k<=5;k++){W.p[i]=p0+(p1-p0)*k/5;wpnPose(W);if(wpnOn(o,W,i,b))break;}W.stop[i]=W.p[i];}
// a hunter's: drawn through its tell, held drawn through its rush until they would meet the prey, shut on it or on water, and back (creatures_ai.js updateHunter has the rush and the miss)
function wpnHunter(c,W,dt){const K=WPN[W.style],tg=c.target;if(c.g.position.x!==c.pos.x||c.g.position.y!==c.pos.y||c.g.position.z!==c.pos.z){c.g.position.copy(c.pos);}c.g.updateMatrix();
  const done=wpnTick(W,dt);wpnPlace(c,W);if(W.rig!==null&&W.ph===3&&frameNo-W.sF>2)whipsFar(c,W,dt);if(W.ph===5&&done&&W.style!=='spears'){W.ph=0;return;} // carried again: its anim has it (weaponsStep)
  if(W.ph===2&&tg&&W.style==='fold')foldAim(c,W,tg,dt); // v11.505: every one that has them (a trap's to v11.505): a 35 cm fish goes by over a claw or under it
  if(W.ph===1&&done)wpnGo(W,2,1);
  if(W.head){const ram=W.style==='ram';if(W.ph===2&&c.strikeT>0&&tg&&!W.hit&&tg.alive!==false&&c.pos.distanceTo(tg.pos)<W.far+bodyExt(tg).hitL+1&&wpnSweep(c,W,0,tg,dt,false)&&(!ram||ramMeets(c,W,tg)>=WPN.felt)){W.hit=1;c.bit=true;c.face=null;if(ram)landBite(c,tg,WH);else landBite(c,tg);wpnGo(W,4,K.stay);}else if(W.ph===2&&c.strikeT<=0&&c.tellT<=0||W.ph===4&&done)wpnGo(W,5,K.back);W.vx=c.vel.x;W.vy=c.vel.y;W.vz=c.vel.z;return;}
  if(W.ph===2&&W.side>0&&tg&&c.strikeT>c.def.strike.dur*0.5+WPN.rush)wpnAim(c,W,tg,c.def.strike.speed,c.strikeP); // a point's is kept on the prey for the first of the rush: a turn after that is a dodge
  if(W.ph===2){if(c.strikeT<=0&&c.tellT<=0)wpnGo(W,5,K.back*W.K);else if(c.strikeT>0&&tg&&(meetsNow(c,W,tg)||c.strikeT<=dt*1.5))wpnGo(W,3,K.out*W.K);}
  else if(W.style==='spears'){hunterPoints(c,W,dt,done);return;}
  else if(W.rig&&W.ph>2){if(W.ph===3||W.ph===4){if(c.hold&&c.hold.wpn===W)whipTake(c,W,c.hold);else if(done)if(W.ph===3)wpnGo(W,4,K.stay);else wpnGo(W,5,K.back*W.K);}else if(W.ph===6)whipGrip(c,W,dt);}
  else if(W.ph===3){if(tg&&!c.hold&&(tg===player?!playerGone():tg.alive)&&c.pos.distanceTo(tg.pos)<W.far+bodyExt(tg).hitL+1)for(let i=0;i<2;i++)if(!W.hit&&wpnSweep(c,W,i,tg,dt,false)){W.hit=1;wpnHalt(c,W,i,tg,dt);c.bit=true;c.face=null;landBite(c,tg,WH);break;}
    if(c.hold&&c.hold.wpn===W)wpnTake(c,W,c.hold);else if(done)wpnGo(W,4,K.stay);}
  else if(W.ph===6)wpnGrip(c,W,dt);
  else if(W.ph===4&&done)wpnGo(W,5,K.back*W.K);}
// a hunter's two points: out along themselves with its rush behind them. One that comes to the prey point first goes in as far as the two bodies' way and the thrust take it (spearOn), and only then is it held on it (the
// hold's struggle, bites and clamp are combat.js's); what is small enough to eat is drawn back along the shaft to the mouth. Torn loose or done with, it slides off as the shafts are drawn back
function hunterPoints(c,W,dt,done){const K=WPN.spears,N=W.now,tg=c.target,on=tg&&(tg===player?!playerGone():tg.alive)&&c.pos.distanceTo(tg.pos)<W.far+bodyExt(tg).hitL+1;
  if(W.ph===6&&(!W.grip||c.hold!==W.grip)){W.grip=null;hunterDone(W);}
  for(let i=0;i<2;i++){const k=i*6;let ax=N[k+3]-N[k],ay=N[k+4]-N[k+1],az=N[k+5]-N[k+2];const l=len3(ax,ay,az)||1;ax/=l;ay/=l;az/=l;
    if(W.ph===3&&on&&!c.hold&&!W.hit&&wpnSweep(c,W,i,tg,dt,true)&&WH.vx*ax+WH.vy*ay+WH.vz*az>WPN.slow&&WH.nx*ax+WH.ny*ay+WH.nz*az<-0.15){W.hit=1;W.sh=i;c.bit=true;c.face=null;landBite(c,tg,WH);}
    const b=W.inB[i];if(b){if(W.ph!==6)spearOn(c,W,i,b,ax,ay,az,l,dt);}else if(on&&W.ph>1&&W.ph<5)sideOf(c,W,i,tg,ax,ay,az,dt);}
  const i=W.sh,b=W.inB[i];
  if(W.ph===3||W.ph===4){if(b&&(W.inS[i]||done&&W.ph===4)){W.ph=6;W.phT=0;W.u=0;W.q0.set(W.q);const e=small(c,b);partToWorld(b,W.inC[i],[W.inL[i*3],W.inL[i*3+1],W.inL[i*3+2]],WE);W.grip=startHold(c,b,{x:WE.x,y:WE.y,z:WE.z,ci:W.inC[i]},Math.max(0,W.inD[i]),e?(swallows(c,b)?2:1):0);
      if(e&&W.grip){if(b!==player)b.paraT=Math.max(b.paraT||0,3);wpnBring(W,i,b);}}
    else if(done)if(W.ph===3)wpnGo(W,4,K.stay);else hunterDone(W);}
  else if(W.ph===6){const h=W.grip,k=i*6,L=W.loc;if(h){const l=len3(L[k+3]-L[k],L[k+4]-L[k+1],L[k+5]-L[k+2])||1,f=W.inD[i]/(l*W.b.g.scale.x);for(let n=0;n<3;n++)h.la[n]=L[k+3+n]+(L[k+n]-L[k+3+n])*f; // it is where the shaft has it
      if(h.eat){W.u=Math.min(1,W.u+dt/W.gT);const p=smooth(0,1,W.u);for(let j=0;j<2;j++)W.q[j*3+1]=lerp(W.q0[j*3+1],W.gu[j],p);if(W.u>=1){releaseHold(h);W.grip=null;pointOff(W,i);b.paraT=0;gulpLay=true;kill(b,c,h.eat===2);gulpLay=false;dropTarget(c,6);wpnGo(W,4,K.stay);}}}}
  else if(W.ph===5&&done){for(let j=0;j<2;j++)pointOff(W,j);W.shed=false;W.back=W.dr[1];W.ph=0;}}
// the shafts straight back out of what they are in, and folded away
function hunterDone(W){const L=W.fit[0][5]*W.b.g.scale.x;let d=0;for(let i=0;i<2;i++)if(W.inB[i])d=Math.max(d,W.inD[i]);W.shed=true;W.back=Math.min(W.dr[1],Math.max(-0.95,W.q[1]-(d+0.4)/L));wpnGo(W,5,WPN.spears.back*W.K*(1+d*0.4));}
// how far back the shafts slide for what is on one of them to be at the mouth, and how long that takes (gu, gT)
function wpnBring(W,i,b){const k=i*6,s=W.b.g.scale.x,w=b.shapesW[W.inC[i]],far=Math.max(0,W.loc[k+5]*s-W.inD[i]-W.front-(w?w.r:0.2)*0.8),by=far/(W.fit[i][5]*s);W.gT=0.15+far/WPN.draw;for(let j=0;j<2;j++)W.gu[j]=Math.max(-0.95,W.q[j*3+1]-by);}
// the point of a hunter's shaft on b at WH (combat.js combatBite): in, or stopped by what covers it
function pointBlow(a,b){const W=a.wpn,i=W.sh,k=i*6,N=W.now,ci=WH.ci;let ax=N[k+3]-N[k],ay=N[k+4]-N[k+1],az=N[k+5]-N[k+2];const l=len3(ax,ay,az)||1;ax/=l;ay/=l;az/=l;HP1.set(WH.x,WH.y,WH.z);
  if(pointDeep(a,W,b,ci,ax,ay,az,WH.vx*ax+WH.vy*ay+WH.vz*az)<WPN.thin*b.shapesW[ci].r){wpnShove(a,b,WPN.limb);wpnStopped(b,ci);bruise(b,a,HP1);wpnGo(W,4,WPN.spears.stay);return;}
  spearTake(a,W,i,b,ci);bloodBurst(HP1,5,cladeOf(b),1.2);hitFx(b,a,HP1,6);thump(0.45,110,40,b===player?null:HP1,1,0.05);}
function small(o,b){return o===player?gulps(b):b!==player&&(b.def.hp<=1||swallows(o,b));} // it eats it whole, or in a bite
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
const GLIM=[[-1.1,1.2],[-0.6,0.75],[-0.45,2.3]],FLIM=[[-0.9,0.9],[-0.6,0.8],[2.4,4.6]],GS=V3(); // FLIM: a fold's, bent in round what it has
function wpnReach(W,i,f,x,y,z,most){const q=W.q,k=i*3,sx=W.arms[i].sx,Z=W.style==='fold'?FLIM:GLIM;wpnPoint(W,i,f,GP);const tx=x-GS.x,ty=y-GS.y,tz=z-GS.z,px=GP.x-GS.x,py=GP.y-GS.y,pz=GP.z-GS.z;
  let e=Math.atan2(-ty,tz)-Math.atan2(-py,pz);if(e>Math.PI)e-=TAU;else if(e<-Math.PI)e+=TAU;q[k]=clamp(q[k]+clamp(e,-most,most),Z[0][0],Z[0][1]);
  q[k+1]=clamp(q[k+1]+sx*clamp(Math.atan2(tx,hyp2(ty,tz))-Math.atan2(px,hyp2(py,pz)),-most,most),Z[1][0],Z[1][1]);
  q[k+2]=clamp(q[k+2]+clamp((len3(px,py,pz)-len3(tx,ty,tz))/(0.7*f*W.hook/W.b.g.scale.x),-most,most),Z[2][0],Z[2][1]);return len3(tx-px,ty-py,tz-pz);}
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
function wpnPress(o,W,h,dt){const b=h.b,N=W.now,s=W.b.g.scale.x;let d0=-1,d1=-1,top=0.04,an=0;partToWorld(b,h.ci,h.lb,HP2);for(const w of b.shapesW)for(let j=0;j<W.n;j++){const k=j*6,g=edgeGap(N[k],N[k+1],N[k+2],N[k+3],N[k+4],N[k+5],w.ax,w.ay,w.az,w.bx,w.by,w.bz),pen=W.fit[j][6]*s+w.r-g;if(W.arm[j])d1=Math.max(d1,pen);else d0=Math.max(d0,pen);if(pen<=top||g<1e-4)continue;
    const u=SS.s,v=SS.t,cx=w.ax+(w.bx-w.ax)*v,cy=w.ay+(w.by-w.ay)*v,cz=w.az+(w.bz-w.az)*v,nx=(cx-N[k]-(N[k+3]-N[k])*u)/g,ny=(cy-N[k+1]-(N[k+4]-N[k+1])*u)/g,nz=(cz-N[k+2]-(N[k+5]-N[k+2])*u)/g,lx=cx-HP2.x,ly=cy-HP2.y,lz=cz-HP2.z,x=ly*nz-lz*ny,y=lz*nx-lx*nz,z=lx*ny-ly*nx,m=len3(x,y,z);
    if(m<0.1)continue;top=pen;GN.set(x/m,y/m,z/m);an=(pen-0.04)/m;} // the one that is deepest in it: about the mouth, the way it pushes
  const hk=W.hook/s*0.4;W.gp[0]=d0;W.gp[1]=d1;W.gx[0]=clamp(W.gx[0]+(d0-0.02)/s*0.35,0,hk);W.gx[1]=clamp(W.gx[1]+(d1-0.02)/s*0.35,0,hk);if(!an||b===player||partOf(b,h.ci)!==null)return;
  const ma=massOf(o);GQ.setFromAxisAngle(GN,Math.min(an,WPN.press*dt)*ma/(ma+massOf(b)));GW.copy(b.pos).sub(HP2).applyQuaternion(GQ).add(HP2);b.pos.copy(GW);WFQ.copy(GQ).multiply(b.g.quaternion);b.g.quaternion.copy(WFQ);b.shapeF=-1;
  if(h.fix){WFQ.copy(o.g.quaternion).multiply(h.fix);GQ.multiply(WFQ);WFQ.copy(o.g.quaternion);WFQ.x=-WFQ.x;WFQ.y=-WFQ.y;WFQ.z=-WFQ.z;h.fix.copy(WFQ.multiply(GQ));}}
// what is held in it turns with the holder: two claws shut on a body, or a shaft through it, are no swivel. It works itself about by WPN.give; past that the grip turns it back, a heavy one slowly (share: the holder's of the two masses)
const WFQ=new THREE.Quaternion();
function wpnLay(a,b){const q=a.g.quaternion.clone();q.x=-q.x;q.y=-q.y;q.z=-q.z;return q.multiply(b.g.quaternion);} // how b lies as a sees it
function wpnFix(h,share,dt){layTo(h.a,h.b,h.fix,share,dt);}
function layTo(a,b,fix,share,dt){WFQ.copy(a.g.quaternion).multiply(fix);const q=b.g.quaternion,an=2*Math.acos(Math.min(1,Math.abs(q.x*WFQ.x+q.y*WFQ.y+q.z*WFQ.z+q.w*WFQ.w)));if(an>WPN.give)q.slerp(WFQ,Math.min(an-WPN.give,WPN.swing*Math.min(1,2*share)*dt)/an);}
// ---------- the player's ----------
// Claws: a click draws them and shuts them; the right button (or r) holds them drawn open, and they shut on what comes into them and keep it while it is held. Spears: folded back along the belly they are nothing to swim with;
// levelled (the right button, or a sprint) they are two points with the whole body behind them; a click draws them back and thrusts. What they meet, they meet: the click finds nothing by itself
// What is on a point goes with it (spearOn): dead, a click brings it back along the body to the mouth, and the next ones eat it; alive, a click drives the point deeper
function wpnClick(P,W){if(W.ph===3||(W.ph===1&&W.click))return false;
  if(W.ph===7)return true;for(let i=0;i<2;i++){const b=W.inB[i];if(!b)continue;if(b.alive&&!W.inK[i]){W.click=true;W.inS[0]=W.inS[1]=false;wpnGo(W,3,WPN.spears.out*2*W.K);return true;}
    wpnBring(W,i,b);wpnGo(W,7,W.gT);return true;}
  W.click=true;W.hit=0;wpnGo(W,1,(W.ph===2?0.5:1)*WPN[W.style].draw*W.K);return true;}
function wpnPlayer(P,W,dt){const K=WPN[W.style],C=W.style!=='spears',ok=!P.dead&&!P.withdrawn&&!P.shut,want=ok&&P.grabKey,up=want||(!C&&ok&&!!P.sprint&&(P.paraT||0)<=0);W.cool=Math.max(0,W.cool-dt);
  const has=!!W.inB[0]||!!W.inB[1];if(has&&P.dead)for(let i=0;i<2;i++)pointOff(W,i);
  if(W.ph===0&&!up&&!has){W.fresh=true;W.load=1;return;} // carried: the body's own anim has it (creatures_spec.js)
  P.g.position.copy(P.pos);P.g.updateMatrix();
  const done=wpnTick(W,dt);wpnPlace(P,W);
  if(W.ph===0){if(up&&P.grabCD<=0){W.click=false;W.hit=0;wpnGo(W,1,K.draw*W.K*(C?1:1.4));}}
  else if(W.ph===1){if(done){if(W.click){wpnGo(W,3,K.out*W.K);W.hit=0;}else wpnGo(W,2,1);}}
  else if(W.ph===2){if(W.style==='fold')foldAim(P,W,foldSees(P,W),dt);if(!up&&!has)wpnGo(W,5,K.back*W.K);else if(C&&P.grabCD<=0)for(const b of bodies)if(b!==P&&b.alive&&P.pos.distanceTo(b.pos)<W.far+bodyExt(b).hitL+0.6&&meetsNow(P,W,b)){W.hit=0;wpnGo(W,3,K.out*W.K);break;}}
  else if(W.ph===3){if(C&&!W.rig)clawsMeet(P,W,dt,want);if(done&&W.ph===3)wpnGo(W,4,W.hit?K.stay*1.5:K.stay);}
  else if(W.ph===6){if(W.rig)whipGrip(P,W,dt);else wpnGrip(P,W,dt);}
  else if(W.ph===7){if(!has)wpnGo(W,up?1:5,K.back*W.K);else if(done&&W.phT<W.T+dt*1.5)spearEat(P,W);}
  else if(W.ph===4){if(done){W.click=false;if((up||has)&&!P.hold)wpnGo(W,C?1:2,C?K.back*W.K*0.6:1);else wpnGo(W,5,K.back*W.K);}}
  else if(W.ph===5&&done){W.ph=0;W.click=false;wpnCarry(W);}
  if(!C)spearsStep(P,W,dt);}
function clawsMeet(P,W,dt,want){if(P.hold)return;
  for(let i=0;i<2;i++){if(W.stop[i]<1)continue;let b=null,bf=2;for(const o of bodies)if(o!==P&&o.alive&&P.pos.distanceTo(o.pos)<W.far+bodyExt(o).hitL+0.6&&wpnSweep(P,W,i,o,dt,false)&&WH.f<bf){bf=WH.f;b=o;}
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
// and what holds one in, once there: the flesh round it, however hard the skin was
function fleshHolds(b,ci){const S=b.shapesW;return Math.min(COVER_T.hide.cut,(COVER_T[coverAt(b,ci)]||COVER_T.skin).cut)*Math.max(0.03,S&&S[ci]?S[ci].r:trunkR(b))/EDGE_K.point.s;}
function pointPush(a){return EDGE_K.point.K*Math.pow(Math.max(1,kgOf(a)),2/3)*bloodK(a);} // the limb's own thrust, N (thruK's F)
// the player's two points, levelled or thrust. One that comes to a body point first, faster than a push, with force enough behind it, goes in; from there the bodies' own way along it, the thrust and what holds it out decide how
// far, step by step, and how deep it is is where the tip is. What it is in is on it, alive or dead (spearOn)
function spearsStep(P,W,dt){const live=(W.ph>=2&&W.ph<=4)||(W.ph===1&&!W.click&&W.phT>W.T*0.8),N=W.now;let turn=0;
  for(let i=0;i<2;i++){const k=i*6;let b=W.inB[i],ax=N[k+3]-N[k],ay=N[k+4]-N[k+1],az=N[k+5]-N[k+2];const l=len3(ax,ay,az)||1;ax/=l;ay/=l;az/=l;
    if(!b&&live&&!P.hold&&W.cool<=0)for(const o of bodies){if(o===P||!o.alive||P.pos.distanceTo(o.pos)>W.far+bodyExt(o).hitL+0.6||!wpnSweep(P,W,i,o,dt,true))continue;
      const v=WH.vx*ax+WH.vy*ay+WH.vz*az,face=-(WH.nx*ax+WH.ny*ay+WH.nz*az);if(v<0.3||face<0.15)continue; // sideways, backwards, or along the skin: nothing for a point
      spearMeets(P,W,i,o,ax,ay,az,v);b=W.inB[i];break;}
    if(b)spearOn(P,W,i,b,ax,ay,az,l,dt);b=W.inB[i];if(b&&(i===0||b!==W.inB[0])){const D=P.pos.distanceTo(b.pos);turn+=massOf(b)*D*D;}
    if(W.ph!==5||b)spearSide(P,W,i,ax,ay,az,dt);}
  const own=massOf(P)*W.front*W.front/3;W.load=Math.max(0.08,own/(own+turn));} // what hangs metres out in front turns slowly: the two bodies' moments (player.js faceToward)
// ---------- the whips ----------
// Two chains of the body's own (physics.js simChain): weapons.js bends the pose they are drawn to, back along the flanks and then in across the front, root first; where each part of them is is the water's doing and what
// they run up against. So they are looked at after the chains have been moved (stepRigs), each piece from where it was to where it is; the tip is the fastest thing in the sea and the thinnest, and the sweep goes by its own
// width (wpnSweep). What they come round they keep, wound about it as arms are (arms.js), and reel in to the mouth
function wpnCarry(W){if(W.rig)for(const c of W.rig.chains){c.sp0=W.sp;c.curl=0;c.ks=W.ks;c.damp=W.damp;}}
function whipsOut(o){const W=o.wpn;return !!W&&W.rig!==null&&W.b===o.b&&W.ph>0&&W.ph!==6;} // at work, and not an arm that reaches (arms.js armAim)
function whipsMet(o,dt){const W=o.wpn,t0=W.was;W.was=W.now;W.now=t0;{let j=0;for(const c of W.rig.chains)for(let k=0;k<c.n;k++,j+=6)for(let e=0;e<6;e++)W.now[j+e]=c.pts[k*3+e];}W.sF=frameNo;if(W.fresh){W.was.set(W.now);W.fresh=false;}
  if(W.ph!==3||W.hit||o.hold)return;
  if(o!==player){whipsOn(o,W,dt);return;}
  let b=null,bf=2,bi=0;for(const q of bodies)if(q!==o&&q.alive&&o.pos.distanceTo(q.pos)<W.far+bodyExt(q).hitL+0.6)for(let i=0;i<2;i++)if(wpnSweep(o,W,i,q,dt,false)&&WH.f<bf){bf=WH.f;b=q;bi=i;}
  if(!b)return;wpnSweep(o,W,bi,b,dt,false);W.hit=1;const eat=gulps(b)?2:0;if((o.grabKey||eat)&&wpnRound(W,b,WH.ci)&&startHold(o,b,WH,-1,eat)){whipTake(o,W,o.hold);return;}clawBlow(o,b);}
function whipsOn(o,W,dt){const tg=o.target;if(tg&&(tg===player?!playerGone():tg.alive)&&o.pos.distanceTo(tg.pos)<W.far+bodyExt(tg).hitL+1)for(let i=0;i<2;i++)if(wpnSweep(o,W,i,tg,dt,false)){W.hit=1;W.u=0;o.bit=true;o.face=null;landBite(o,tg,WH);return;}}
// One too far off for its chains to be moved (creatures_ai.js simList: past 53 m, or 37 on the low tier) swings them where they were told to go, by the table of their way (v11.511): they stood still, and no lash but one you could
// see caught anything
function whipsFar(o,W,dt){const n=W.n*6,k=clamp(W.p[0],0,1)*(WPN.K-1),a=Math.min(WPN.K-2,Math.floor(k)),f=k-a,A=W.path,t0=W.was;W.was=W.now;W.now=t0;for(let i=0;i<n;i++)W.loc[i]=A[a*n+i]+(A[(a+1)*n+i]-A[a*n+i])*f;for(let i=0;i<n;i+=3)toWorld(o,W.loc,i,W.now,i);if(W.fresh||W.phT<=dt*1.5){W.was.set(W.now);W.fresh=false;}if(!W.hit&&!o.hold)whipsOn(o,W,dt);}
function whipTake(o,W,h){W.grip=h;W.u=0;W.gT=0;W.ph=6;W.phT=0;W.T=1;const w=h.b.shapesW&&h.b.shapesW[h.ci],s=W.b.g.scale.x,F=W.b.F;let d=0;W.gn[0]=0;W.gn[1]=(F.hy||0)-(F.H?F.H.h*0.25:0);W.gn[2]=W.front/s+(w?w.r*0.5/s:0);for(let k=0;k<3;k++){W.gl[k]=h.la[k];d+=(W.gn[k]-W.gl[k])*(W.gn[k]-W.gl[k]);}W.gT=0.3+Math.sqrt(d)*s/WPN.whips.reel;} // gn: at the mouth, under the front of the head; gT: s to bring it there
function whipGrip(o,W,dt){const h=W.grip;if(!h||o.hold!==h){W.grip=null;wpnGo(W,5,WPN.whips.back*W.K);return;}
  W.u=Math.min(1,W.u+dt/W.gT);const p=smooth(0,1,W.u);for(let k=0;k<3;k++)h.la[k]=W.gl[k]+(W.gn[k]-W.gl[k])*p;
  if(h.eat&&W.u>=1){const b=h.b;releaseHold(h);W.grip=null;wpnGo(W,5,WPN.whips.back*W.K);gulpLay=true;kill(b,o,h.eat===2);gulpLay=false;if(o!==player)dropTarget(o,6);}}
// ---------- the ram ----------
// The front of the head, and what it does is by how fast it comes and how squarely: under WPN.felt, or along its side, the two bodies only push each other aside (physics.js resolveBodies). How fast it closed on b at WH, m/s, 0
// for a graze. The bodies have met by now and gone on as one, so the speed is what it had a step ago and b's before they met
function ramMeets(o,W,b){const e=o.g.matrix.elements,s=W.b.g.scale.x,nx=-WH.nx,ny=-WH.ny,nz=-WH.nz;if((nx*e[8]+ny*e[9]+nz*e[10])/s<WPN.ram.face)return 0;const ma=massOf(o),mb=massOf(b),v=W.vx*nx+W.vy*ny+W.vz*nz,u=b.vel.x*nx+b.vel.y*ny+b.vel.z*nz;return o.cWith===b?Math.max(0,v-u)*(ma+mb)/mb:Math.max(0,v-u);}
// the blow: both are thrown apart by it, by their masses, and the lighter is stunned by how hard it was thrown
function ramBlow(a,b){const W=a.wpn,v=ramMeets(a,W,b),ma=massOf(a),mb=massOf(b),wb=ma/(ma+mb),had=a.cWith===b?1:0,k=v*(1+WPN.ram.bounce-had),nx=-WH.nx,ny=-WH.ny,nz=-WH.nz,dv=v*(1+WPN.ram.bounce)*wb;HP1.set(WH.x,WH.y,WH.z);
  if(b!==player||!player.withdrawn){b.vel.x+=nx*k*wb;b.vel.y+=ny*k*wb;b.vel.z+=nz*k*wb;}const q=k*(1-wb);a.vel.x-=nx*q;a.vel.y-=ny*q;a.vel.z-=nz*q;thump(clamp(v/16,0.25,0.8),70,30,b===player||a===player?null:HP1,1,0.09);hitFx(b,a,HP1,Math.round(clamp(v,4,14)));wpnStopped(b,WH.ci);
  if(b===player){if(playerGone()||player.withdrawn)return;hurtPlayer(0,null);player.stungT=Math.max(player.stungT||0,RAM.daze*clamp(dv/6,0.3,1.5));return;}
  if(b.alive)b.stun=Math.max(b.stun||0,clamp(dv/WPN.ram.shake,0.3,RAM.stun*1.6));}
// the player's: swum into a body at speed it is the blow, with no click
function ramSwim(P,W,dt){P.g.position.copy(P.pos);P.g.updateMatrix();wpnPlace(P,W);W.cool=Math.max(0,W.cool-dt);
  if(W.cool<=0&&!P.dead&&!P.withdrawn&&len3(W.vx,W.vy,W.vz)>WPN.slow)for(const b of bodies)if(b!==P&&b.alive&&P.pos.distanceTo(b.pos)<W.far+bodyExt(b).hitL+0.6&&wpnSweep(P,W,0,b,dt,false)&&ramMeets(P,W,b)>=WPN.felt){W.cool=0.3;if(playerHits(P,b,HP1.set(WH.x,WH.y,WH.z)))ramBlow(P,b);break;}
  W.vx=P.vel.x;W.vy=P.vel.y;W.vz=P.vel.z;}
// how far a point would go in, by what is behind it: the bodies' closing with all their mass, the limb's own way with its share, and its thrust
function pointDeep(P,W,b,ci,ax,ay,az,v){const ma=massOf(P),mb=massOf(b),mu=ma*mb/(ma+mb),R=pointHolds(b,ci),F=W.ph===3?pointPush(P):0,vb=Math.max(0,(P.vel.x-b.vel.x)*ax+(P.vel.y-b.vel.y)*ay+(P.vel.z-b.vel.z)*az-WPN.slow),vl=W.ph===3?v:0;return F>=R?1e9:(0.5*mu*vb*vb+0.5*Math.min(ma*WPN.limb,mb)*vl*vl)/Math.max(1,R-F*0.5);}
function spearMeets(P,W,i,b,ax,ay,az,v){HP1.set(WH.x,WH.y,WH.z);const ci=WH.ci;if(gulps(b)){if(W.ph!==3&&v<=WPN.slow)return;W.hit=1;P.nudgeT=0.15;(P.nudgeD||(P.nudgeD=V3())).copy(HP1).sub(P.pos).normalize();bloodBurst(HP1,6,cladeOf(b));hitFx(b,P,HP1,6);spearTake(P,W,i,b,ci); // small enough to eat: run through, and it stays there for the mouth
    if(b.def.role==='boid'&&b.def.size<0.5){W.inK[i]=true;b.paraT=1e3;}else kill(b,null,false);return;}
  const r=b.shapesW[ci].r,ma=massOf(P),mb=massOf(b),deep=pointDeep(P,W,b,ci,ax,ay,az,v);
  if(v<=WPN.slow||deep<WPN.thin*r){ // a push, or a covering it cannot get through: the two bodies meet at the point
    const ml=ma*WPN.limb,vw=clamp((P.vel.x-b.vel.x)*ax+(P.vel.y-b.vel.y)*ay+(P.vel.z-b.vel.z)*az,0,v),q=vw*(v>WPN.slow?1.15:0.5),p=(v-vw)*ml*mb/(ml+mb),sa=q*mb/(ma+mb)+p/ma,sb=q*ma/(ma+mb)+p/mb; // the bodies' closing taken off with all their mass, the limb's own way with its share
    P.vel.x-=ax*sa;P.vel.y-=ay*sa;P.vel.z-=az*sa;b.vel.x+=ax*sb;b.vel.y+=ay*sb;b.vel.z+=az*sb;W.cool=0.1;
    if(v>WPN.felt){W.cool=0.4;W.hit=1;P.nudgeT=0.15;(P.nudgeD||(P.nudgeD=V3())).copy(HP1).sub(P.pos).normalize();wpnStopped(b,ci);bruise(b,P,HP1);if(W.ph===3)wpnGo(W,4,WPN.spears.stay);}return;}
  W.hit=1;playerHits(P,b,HP1);spearTake(P,W,i,b,ci);
  bloodBurst(HP1,5,cladeOf(b),1.2);hitFx(b,P,HP1,6);thump(0.45,110,40,HP1,1,0.05);}
// the small live thing at the mouth of a body whose weapon is not there: a click takes it as it takes a carcass (combat.js playerBite)
function atMouth(P,W){HP1.set(0,0,W.front).applyQuaternion(P.g.quaternion).add(P.pos);let best=null,bd=WPN.mouth;for(const c of creatures){if(!c.alive||P.pos.distanceTo(c.pos)>W.far+2||!gulps(c))continue;freshShapes(c);for(const w of c.shapesW){const d=edgeGap(HP1.x,HP1.y,HP1.z,HP1.x,HP1.y,HP1.z,w.ax,w.ay,w.az,w.bx,w.by,w.bz)-w.r;if(d<bd){bd=d;best=c;}}}return best;}
const WQ=[0,0,0],WE=V3(),WU=V3();
// ---------- what is on a point ----------
// A body a point is in goes with the shaft: it is held across it, its weight slows the swimmer and its turning by its share, and along it only the flesh's hold keeps it, as far as the head (WPN.stick, what holds the point out,
// and the point's head): so it slides off when it is drawn away from (the water has hold of it too), a hard turn throws it, and a live one's struggle works it loose
function spearTake(P,W,i,b,ci){const q=worldToPart(b,ci,HP1,WQ);W.inB[i]=b;W.inC[i]=ci;W.inD[i]=0;W.inM[i]=0;W.inS[i]=false;W.inF[i]=0;W.inK[i]=false;W.inL[i*3]=q[0];W.inL[i*3+1]=q[1];W.inL[i*3+2]=q[2];W.inQ[i].copy(wpnLay(P,b));W.inP[i].copy(b.g.quaternion);W.inA[i]=true;b.held=(b.held||0)+1;if(b!==player)b.clasp=true;W.shed=false;}
function pointOff(W,i){const b=W.inB[i];if(!b)return;W.inB[i]=null;W.cool=0.4;b.held=Math.max(0,(b.held||0)-1);if(b!==player)b.clasp=W.inB[1-i]===b;if(W.inK[i]){W.inK[i]=false;if(b.alive){b.paraT=0;kill(b,null,false);}}}
function spearOn(P,W,i,b,ax,ay,az,l,dt){const k=i*6,N=W.now,L=W.was,ci=W.inC[i];if(b===player?playerGone():b.gone||!b.alive&&!b.dead){pointOff(W,i);return;}if(!b.shapesW||!b.shapesW[ci]){pointOff(W,i);return;}
  const C=b.corpse;if(b.dead&&C){if(C.bare){pointOff(W,i);return;}C.rest=false;C.still=0;C.wx=C.wy=C.wz=0;}
  if(b.dead&&W.inA[i]){W.inA[i]=false;GQ.copy(W.inP[i]);GQ.x=-GQ.x;GQ.y=-GQ.y;GQ.z=-GQ.z;GQ.multiply(b.g.quaternion);W.inQ[i].multiply(GQ);GQ.x=-GQ.x;GQ.y=-GQ.y;GQ.z=-GQ.z;GN.set(W.inL[i*3],W.inL[i*3+1],W.inL[i*3+2]).applyQuaternion(GQ);W.inL[i*3]=GN.x;W.inL[i*3+1]=GN.y;W.inL[i*3+2]=GN.z;} // dead: its roll is its body's own from here (eating.js corpseMake), and the place is where it was
  if(b.dead)b.shapeF=-1;freshShapes(b);WQ[0]=W.inL[i*3];WQ[1]=W.inL[i*3+1];WQ[2]=W.inL[i*3+2];
  const r=b.shapesW[ci].r,ma=massOf(P),mb=massOf(b),wa=mb/(ma+mb),wb=1-wa,mu=ma*wa,u=clamp(1-W.inD[i]/l,0,1),h=1/dt; // u: where along the shaft it is
  WU.set((N[k]-L[k])*(1-u)+(N[k+3]-L[k+3])*u,(N[k+1]-L[k+1])*(1-u)+(N[k+4]-L[k+4])*u,(N[k+2]-L[k+2])*(1-u)+(N[k+5]-L[k+5])*u).multiplyScalar(h);if(WU.length()>120){pointOff(W,i);return;} // the shaft's own way there, its turning too; past that something has put one of them elsewhere
  WU.sub(b.vel);const ra=WU.x*ax+WU.y*ay+WU.z*az,sx=WU.x-ax*ra,sy=WU.y-ay*ra,sz=WU.z-az*ra,side=len3(sx,sy,sz),R=pointHolds(b,ci),H=fleshHolds(b,ci)*WPN.stick*W.barb*clamp(W.inD[i]/r,0.05,1.5)*(W.ph===7&&W.phT<W.T?WPN.bring:W.shed?0.05:1);
  let q=0;const thin=small(P,b)?2*r+WPN.through-W.inD[i]:0; // small enough to eat: it is run through, and stops when the head is out beyond it
  if(ra>0){if(W.inS[i])q=ra;else if(thin>0){q=Math.min(ra,ra*ra/(2*thin)*dt);W.inD[i]=Math.min(l*0.9,W.inD[i]+(ra-q*0.5)*dt);if(ra-q<0.2)W.inS[i]=true;}else{q=Math.min(ra,Math.max(0,R-(W.ph===3?pointPush(P):0))/mu*dt);W.inD[i]=Math.max(W.inD[i],Math.min(l*0.9,W.loc[k+5]*W.b.g.scale.x-W.front-r,W.inD[i]+(ra-q*0.5)*dt));if(ra-q<WPN.slow*0.5&&W.ph!==3)W.inS[i]=true;}} // going in; at rest in it, it pushes: the two go on as one
  else{q=Math.max(ra,-H/mu*dt);W.inD[i]+=(ra-q)*dt;}
  const jx=ax*q+sx,jy=ay*q+sy,jz=az*q+sz;b.vel.x+=jx*wb;b.vel.y+=jy*wb;b.vel.z+=jz*wb;P.vel.x-=jx*wa;P.vel.y-=jy*wa;P.vel.z-=jz*wa;
  if(W.inD[i]>W.inM[i])W.inM[i]=W.inD[i];W.inF[i]=clamp(W.inF[i]+dt*WPN.tear*clamp(mu*(Math.max(0,side-0.3*Math.max(0,ra))*0.8+Math.max(0,-ra))*h/H-1,-1,3),0,2);
  if(b!==player){b.clasp=true;if(partOf(b,ci)===null)layTo(P,b,W.inQ[i],wb,dt);}b.g.updateMatrix();partToWorld(b,ci,WQ,WE); // it lies as it was taken, and where the shaft has it
  const D=W.inD[i],ex=N[k+3]-ax*D-WE.x,ey=N[k+4]-ay*D-WE.y,ez=N[k+5]-az*D-WE.z;shiftBody(b,ex*wb,ey*wb,ez*wb);wpnBack(P,W,ex*wa,ey*wa,ez*wa);b.g.position.copy(b.pos);b.shapeF=-1;W.inP[i].copy(b.g.quaternion);WE.x+=ex*wb;WE.y+=ey*wb;WE.z+=ez*wb;
  if(P===player&&b.alive&&!W.inK[i]&&opens(b,ci,WE,'point',rhoOf(P),W.inM[i],P.pos,false)){envenom(P,b);killAt(b,P,WE,'point');if(b.gone)pointOff(W,i);return;} // through to the vitals: dead, and on it still
  const torn=W.inF[i]>=1;if(torn||D<=0||D<WPN.out&&W.inM[i]>WPN.out){const live=b.alive&&!W.inK[i];if(live&&P===player)spearOut(P,W,i,b,ci,torn?1.6:1);else bloodBurst(WE,3,cladeOf(b),0.6);pointOff(W,i);}}
// the swimmer set back by what it holds, its points with it: that is no speed of theirs the step after
function wpnBack(P,W,x,y,z){P.pos.x-=x;P.pos.y-=y;P.pos.z-=z;const N=W.now;for(let i=0;i<12;i+=3){N[i]-=x;N[i+1]-=y;N[i+2]-=z;}}
// drawn out: the wound is as deep as it went (an opening of the point's width, its vessels by how much of the body it went through), and more where it tore
function spearOut(P,W,i,b,ci,k){const r=b.shapesW&&b.shapesW[ci]?b.shapesW[ci].r:trunkR(b);envenom(P,b);openWound(b,P,ci,rhoOf(P),WE,k*BLOOD.vessel.punct*clamp(W.inM[i]/(0.5*r),0.4,3));b.lastHurt=t;}
// what is on them is at the mouth: a small one is eaten, a big one has the first mouthful taken; the clicks after are the mouth's (combat.js playerBite)
function spearEat(P,W){for(let i=0;i<2;i++){const b=W.inB[i];if(!b)continue;if(W.inK[i]){W.inK[i]=false;pointOff(W,i);b.paraT=0;kill(b,P,true);}else if(b.dead)eatAt(P,b,EAT.bite);}}
function onSpear(W){return W.inB[0]&&W.inB[0].dead?W.inB[0]:W.inB[1]&&W.inB[1].dead?W.inB[1]:null;}
// a shaft is not water: what comes against its side is pushed out of its way, and what is on the other point is turned about that
function spearSide(P,W,i,ax,ay,az,dt){for(const o of bodies)if(o!==P&&o.alive)sideOf(P,W,i,o,ax,ay,az,dt);for(const o of carcasses)if(!o.gone)sideOf(P,W,i,o,ax,ay,az,dt);}
function sideOf(P,W,i,o,ax,ay,az,dt){if(o===W.inB[i]||P.pos.distanceTo(o.pos)>W.far+bodyExt(o).hitL+0.6)return;const k=i*6,N=W.now,L=W.was;if(o.dead)o.shapeF=-1;freshShapes(o);if(!o.shapesW)return;const rs=W.fit[i][6]*W.b.g.scale.x;
  for(const w of o.shapesW){const g=edgeGap(N[k],N[k+1],N[k+2],N[k+3],N[k+4],N[k+5],w.ax,w.ay,w.az,w.bx,w.by,w.bz),pen=rs+w.r-g;if(pen<=0)continue;const u=SS.s,v=SS.t;let nx=w.ax+(w.bx-w.ax)*v-N[k]-(N[k+3]-N[k])*u,ny=w.ay+(w.by-w.ay)*v-N[k+1]-(N[k+4]-N[k+1])*u,nz=w.az+(w.bz-w.az)*v-N[k+2]-(N[k+5]-N[k+2])*u;const al=nx*ax+ny*ay+nz*az;
    if(u>0.98&&al>0.3*(len3(nx,ny,nz)||1))continue; // the point's own business
    nx-=ax*al;ny-=ay*al;nz-=az*al;let m=len3(nx,ny,nz);if(m<1e-4){nx=0;ny=-1;nz=0;m=1;}nx/=m;ny/=m;nz/=m;const ma=massOf(P),mb=massOf(o),wa=mb/(ma+mb),wb=1-wa,p=Math.min(pen,5*dt);
    if(o===W.inB[1-i]&&partOf(o,W.inC[1-i])===null){const j=(1-i)*3;WQ[0]=W.inL[j];WQ[1]=W.inL[j+1];WQ[2]=W.inL[j+2];localToWorld(o,WQ,HP2);const cx=N[k]+(N[k+3]-N[k])*u-HP2.x,cy=N[k+1]+(N[k+4]-N[k+1])*u-HP2.y,cz=N[k+2]+(N[k+5]-N[k+2])*u-HP2.z;GN.set(cy*nz-cz*ny,cz*nx-cx*nz,cx*ny-cy*nx);const q=GN.length();if(q<0.05)continue;GN.multiplyScalar(1/q);GQ.setFromAxisAngle(GN,Math.min(pen/q,2*dt)*wb);WFQ.copy(P.g.quaternion).multiply(W.inQ[1-i]);GQ.multiply(WFQ);WFQ.copy(P.g.quaternion);WFQ.x=-WFQ.x;WFQ.y=-WFQ.y;WFQ.z=-WFQ.z;W.inQ[1-i].copy(WFQ.multiply(GQ));continue;}
    shiftBody(o,nx*p*wb,ny*p*wb,nz*p*wb);wpnBack(P,W,nx*p*wa,ny*p*wa,nz*p*wa);const h=1/dt,vx=((N[k]-L[k])*(1-u)+(N[k+3]-L[k+3])*u)*h-o.vel.x,vy=((N[k+1]-L[k+1])*(1-u)+(N[k+4]-L[k+4])*u)*h-o.vel.y,vz=((N[k+2]-L[k+2])*(1-u)+(N[k+5]-L[k+5])*u)*h-o.vel.z,c=vx*nx+vy*ny+vz*nz;
    if(c>0&&c<60){o.vel.x+=nx*c*wb;o.vel.y+=ny*c*wb;o.vel.z+=nz*c*wb;P.vel.x-=nx*c*wa;P.vel.y-=ny*c*wa;P.vel.z-=nz*c*wa;if(o.corpse){o.corpse.rest=false;o.corpse.still=0;}}}}
