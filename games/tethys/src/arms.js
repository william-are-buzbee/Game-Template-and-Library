// arms.js — where an arm wants to be (v11.486; COMBAT.md §12). physics.js simulates the chains; this says what pose they are drawn to when the body has something to
// do with them: a prey to take, or water to go through fast. Nothing of it runs for a body that has neither, whose chains keep the pose its own anim gives them.
// The person, 31 Dec 2026: the mouthparts of anything that attacks "orbit towards you in an unbelievable and strange way", they "aren't like, appendages they grab you
// with and pull you in to eat you with, they're like lines that they touch you with at a point, like pointing many pencil tips at you", "sometimes that mouth part will
// home in on you at a 90 degree angle from the animals face", and the arrow's "will fly backwards into your own head". To then every free point of every chain
// was drawn at one point of the prey, 8 a second. Now each chain has a pose of its own, made a segment at a time from its root out (armGoal), and the springs hold it to it:
//   gather  after its prey, an animal carries its arms ahead of it in a bundle, the petals shut to a point;
//   open    a body's length off they flare, wide enough to go round what is ahead, as a flower does;
//   take    an arm that can reach its place on the prey, inside the cone about its head, goes to it and lays what is left of it along or round the body there. The place is
//           its own (its side of the ring), kept on the prey as both move, so an arm that is drawn in has more of itself to wrap: the reel (combat.js) brings the prey to
//           the mouth and the arms close on it from every side. Round a prey too thin to lie on (ARM.thin) what is left of a long one curls: past it on one side, over in
//           front, back toward the mouth. One that cannot reach goes on being open, and one outside the cone stays home: the head turns first;
//   stream  faster than ARM.fast through the water, the arms go back along the outside of the body and lie there till it slows. They get there by a fold (ARM.fold): the water holds
//           the free end back, so the bend starts there and runs up the arm to its root, out to the arm's own left or right, a hairpin close along the body; as it slows the same
//           fold runs down again, the root first. No box but the one in the bend ever stands across the way it goes.
// ks, damp: the spring's and the drag's rate while a pose of these is held; cone, coneM: cos of the half-angle about the body's axis the prey's near side must be in for an
// arm, a petal, to go for it, and slip: how far past it one that has it keeps it; root: cos of how far off the way to the prey an arm may leave its root; wide [least,
// most] rad: how far they open, and widest for petals; near: s of the closing speed, and m at least, before an arm's reach at which it opens; along: how far along the body
// the places are spread, a share of the arm; fast [on, off] m/s (not a flyer on the wing: parts.js flyArms has those); acc: m/s² of the body's own that an arm feels (what is over it goes into the arm as into the body: flown from rest to 60 m/s by hand they were flung through the head); rate /s: how quickly each comes on; curl: cos a joint gives to when an arm winds round a thin prey, thin [none, all]: a box's length over the prey's radius and its own; fold: t s from ahead to back for an arm of len m (longer ones slower, by the root of it) at v m/s, slow the least share of that rate (at 14 m/s the water pushes less), w the share of it one box takes to go round, lean rad inward of what is still ahead, g the share spent first coming together ahead, bend cos a joint gives to in the fold, ks, damp the spring's while it lasts; let: s an arm without a place holds the last before it lets go
const ARM={ks:150,damp:17,cone:0.8,coneM:0.85,slip:0.2,root:0.42,bend:0.3,curl:-0.4,thin:[1.4,2.4],wide:[0.35,0.75],wideM:0.5,near:[0.28,1],along:0.3,fast:[14,11],acc:30,fold:{t:0.45,v:24,slow:0.6,len:1.2,w:0.32,lean:0.17,g:0.28,bend:-0.75,ks:900,damp:52},rate:{gather:5,open:9,take:11,drop:6}};
// this frame's grab, one body's at a time: the prey, the way to it (a) from the root's middle, and what is half way from the body's axis to that (b: they open about it, never far off the face), its near side (h) and the middle of the body there (c, radius r), how far the
// near side is and how fast it comes; ok, okM: inside the arms' cone, the petals'
const AG={G:null,S:null,mx:0,my:0,mz:0,ax:0,ay:0,az:0,bx:0,by:0,bz:0,fx:0,fy:0,fz:0,hx:0,hy:0,hz:0,cx:0,cy:0,cz:0,r:0,v:0,cos:0,held:false,any:false},AN={x:0,y:0,z:0,r:0,d:0,to:0,back:0,nx:0,ny:0,nz:0,ex:0,ey:0,ez:0,i:-1};
// the nearest of the capsules to a point: AN its axis point and which it is (i), the distance to its skin (under 0 inside), the way out, the capsule's own direction and how much of it there is on either hand (to, back)
function armNear(S,x,y,z){let bd=1e9;for(let m=0;m<S.length;m++){const w=S[m],ex=w.bx-w.ax,ey=w.by-w.ay,ez=w.bz-w.az,l2=ex*ex+ey*ey+ez*ez;let qx=w.ax,qy=w.ay,qz=w.az,tt=0;
    if(l2>1e-6){tt=clamp(((x-qx)*ex+(y-qy)*ey+(z-qz)*ez)/l2,0,1);qx+=ex*tt;qy+=ey*tt;qz+=ez*tt;}
    const dx=x-qx,dy=y-qy,dz=z-qz,d=len3(dx,dy,dz);if(d-w.r<bd){bd=d-w.r;const l=Math.sqrt(l2)||1,k=d||1;AN.x=qx;AN.y=qy;AN.z=qz;AN.r=w.r;AN.d=bd;AN.to=(1-tt)*l;AN.back=tt*l;AN.nx=dx/k;AN.ny=dy/k;AN.nz=dz/k;AN.ex=ex/l;AN.ey=ey/l;AN.ez=ez/l;AN.i=m;}}
  return bd;}
// each chain's side, once: the way out from the middle of its rig's roots to its own, in the body's frame; a flat ring's (the lurker's, lying round the body) goes below for the arm
// in front, up the sides, and over the top for the one behind; several from one point are dealt round
function armSides(rig){const C=rig.chains,n=C.length;let x=0,y=0;for(const c of C){x+=c.restL[0];y+=c.restL[1];}x/=n;y/=n;
  for(let i=0;i<n;i++){const c=C[i];let dx=c.restL[0]-x,dy=c.restL[1]-y,l=Math.hypot(dx,dy);if(c.kind===1){dx=Math.sin(c.phi);dy=-Math.cos(c.phi);l=1;}
    else if(l<1e-3){const m=c.n*3;dx=c.restL[m]-c.restL[0];dy=c.restL[m+1]-c.restL[1];l=Math.hypot(dx,dy);if(l<0.05*c.dz*c.n){const a=(i+0.5)/n*TAU;dx=Math.cos(a);dy=Math.sin(a);l=1;}}
    c.sx=dx/l;c.sy=dy/l;}}
// what the body is about this step (stepRigs, before its chains): fills AG, eases the body's own shares (o.armG the bundle, o.armS the stream)
function armAim(o,e,s,dt){
  if(whipsOut(o)){AG.G=null;AG.any=false;o.armG=0;o.armS=0;for(const g of o.b.rigs)for(const c of g.chains)c.aim=c.open=0;return;} // v11.500: a whip being struck with goes where it is swung and to nothing (weapons.js)
  const b=o.b,G=o.hold&&o.hold.near?o.hold.b:o.grab,tg=G||(o!==player&&(o.state==='chase'||o.state==='lunge')?o.target:null),sp=!tg&&o!==player&&o.band?spearAim(o):null; // sp: what an ortho has its spear on (orthos.js, v11.493): the same bundle, or seen end-on it is a star and no spear
  AG.G=null;AG.any=false;const fl=len3(e[8],e[9],e[10])||1,fx=e[8]/fl,fy=e[9]/fl,fz=e[10]/fl;AG.fx=fx;AG.fy=fy;AG.fz=fz;let gather=0;
  if(tg&&tg.pos){const p=tg===player?player.pos:tg.pos,dx=p.x-o.pos.x,dy=p.y-o.pos.y,dz=p.z-o.pos.z,l=len3(dx,dy,dz)||1;if((dx*fx+dy*fy+dz*fz)/l>0.6&&l<o.reach*4+8)gather=1;}
  else if(sp){const dx=sp.x-o.pos.x,dy=sp.y-o.pos.y,dz=sp.z-o.pos.z,l=len3(dx,dy,dz)||1;if((dx*fx+dy*fy+dz*fz)/l>0.6)gather=1;}
  const v=len3(SIM.vx,SIM.vy,SIM.vz),fast=SIM.jump?o.armF:!gather&&!(o===player&&o.fl.on)&&v>ARM.fast[o.armF?1:0];o.armF=fast;
  o.armG+=(gather-o.armG)*(1-Math.exp(-ARM.rate.gather*dt));if(o.armG<0.004)o.armG=0;if(fast?o.armS<1:o.armS>0){let l=0;for(const g of b.rigs)for(const c of g.chains){let q=0;for(let k=0;k<c.n;k++)q+=c.rl[k];if(q>l&&c.sign>0&&!c.mouth&&!c.feel)l=q;}const q=dt*clamp(v/ARM.fold.v,ARM.fold.slow,1)/(ARM.fold.t*Math.sqrt(Math.max(1,l*s/ARM.fold.len)));o.armS=clamp(o.armS+(fast?q:-q),0,1);}
  if(G&&G.pos&&G.shapesW&&G.shapesW.length){if(G!==player)freshShapes(G);
    const g=b.grip,m=g?localToWorld(o,g.at,T1):T1.copy(o.pos),h=o.hold&&o.hold.b===G?o.hold:null,S=G.shapesW;AG.G=G;AG.S=S;AG.held=!!h;AG.mx=m.x;AG.my=m.y;AG.mz=m.z;
    if(h&&h.near){armNear(S,h.at.x,h.at.y,h.at.z);}else armNear(S,m.x,m.y,m.z);
    const r=Math.max(0.01,(h&&h.near?len3(h.at.x-AN.x,h.at.y-AN.y,h.at.z-AN.z):len3(m.x-AN.x,m.y-AN.y,m.z-AN.z))-AN.d);AG.cx=AN.x;AG.cy=AN.y;AG.cz=AN.z;AG.r=r;
    let wx=m.x-AN.x,wy=m.y-AN.y,wz=m.z-AN.z;const wl=len3(wx,wy,wz);if(wl>1e-3){wx/=wl;wy/=wl;wz/=wl;}else{wx=-fx;wy=-fy;wz=-fz;}AG.hx=AN.x+wx*r;AG.hy=AN.y+wy*r;AG.hz=AN.z+wz*r; // its skin on the mouth's side
    // the way to it: from the middle of the head behind the mouth, never further off the body's axis than the cone (a held prey is at the mouth, whatever of it is beside)
    const bk=Math.max(0.3,(b.F&&b.F.nose?b.F.nose:1)*s*0.2),ox=m.x-fx*bk,oy=m.y-fy*bk,oz=m.z-fz*bk;let ax=AG.hx-ox,ay=AG.hy-oy,az=AG.hz-oz;const al=len3(ax,ay,az)||1;ax/=al;ay/=al;az/=al;let cs=ax*fx+ay*fy+az*fz;AG.cos=cs;
    if(cs<ARM.cone){const k=Math.sqrt((1-ARM.cone*ARM.cone)/Math.max(1e-6,1-cs*cs));ax=fx*ARM.cone+(ax-fx*cs)*k;ay=fy*ARM.cone+(ay-fy*cs)*k;az=fz*ARM.cone+(az-fz*cs)*k;}
    AG.ax=ax;AG.ay=ay;AG.az=az;{let x=ax+fx,y=ay+fy,z=az+fz;const l=len3(x,y,z)||1;AG.bx=x/l;AG.by=y/l;AG.bz=z/l;}const gv=G.vel;AG.v=Math.max(0,(SIM.vx-gv.x)*ax+(SIM.vy-gv.y)*ay+(SIM.vz-gv.z)*az);}
  else{AG.ax=fx;AG.ay=fy;AG.az=fz;AG.bx=fx;AG.by=fy;AG.bz=fz;}
  AG.any=o.armG>0||o.armS>0||AG.G!==null;
}
// ---------- the catchers (v11.NNN) ----------
// Two arms of an upper arm, a forearm and a clasp, with an elbow (physics.js makeChain: elbow, clasp, jaw). An arm of bones and muscle, not a tentacle: its links keep their length, the elbow
// folds one way, and what it does is three things: it lies folded under the collar; it goes out to the prey, the clasp open, each from its own side; and the clasp shuts there and holds on, the elbow
// folding out to the side as the prey is brought to the mouth (combat.js reels it in: the hand stays where it took hold). fold, go, out: the ways the upper arm and the forearm lie at rest, at speed and struck out at nothing (a strike with no prey to put them on: the bestiary's, the player's bite at water; cock: how far of that way while it is only meant)
// (+x the arm's own side, +z ahead; the clasp goes on from the forearm). open, shut: the angle between its leaves, rad, reaching and on the prey (less on a thin one). in: how much the hand turns in
// to the prey from the way to it; wrist: cos the clasp gives to there; near: of the clasp's length, how near its place it shuts (and three times as near it stays shut); lead s: how far ahead of a place that moves it goes, give m at most; ahead: s of the closing speed, and m at most, that they start before what it goes for is in their reach, or a small fish is past them before they are out (creatures_ai.js armReach); ks, damp: ARM's, stiffer: a pair, and muscle on a bone; rate /s: out, home, and the leaves'
const CATCH={fold:[[0.125,-0.29,-1],[-0.185,-0.065,1]],go:[[0.105,-0.19,-1],[-0.22,-0.11,1]],out:[[0.42,-0.42,0.8],[-0.2,0.1,1]],cock:0.5,open:0.95,shut:0.34,in:0.6,wrist:0.45,near:0.6,least:0.5,lead:0.08,give:0.3,ahead:[0.25,2],ks:320,damp:26,rate:{out:11,home:5,jaw:16},q:new Float64Array(9)};
// the hinge of an arm whose links go along a then b, as `up`: square to both, the same way round whichever way it lies
function catchHinge(up,ax,ay,az,bx,by,bz){const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=len3(x,y,z);if(l>0.03){up[0]=x/l;up[1]=y/l;up[2]=z/l;}}
// at rest, k 0..1 the share of the way to lying flat at speed, r that to struck out, the clasp opening as they go; wob: a slow stir of the forearms
function catchPose(rig,k,wob,r){const A=CATCH.fold,B=CATCH.go,O=CATCH.out;for(const c of rig.chains){const R=c.restL,sx=c.i?-1:1,w=0.03*Math.sin(wob+c.i*1.7)*(1-k);c.gape=CATCH.open*r;
    let x=c.ringR*sx,y=c.y0,z=c.z,px=0,py=0,pz=0;R[0]=x;R[1]=y;R[2]=z;
    for(let q=0;q<3;q++){if(q<2){const a=A[q],b=B[q],o=O[q],e=1-r;const vx=((a[0]+(b[0]-a[0])*k)*e+o[0]*r)*sx,vy=(a[1]+(b[1]-a[1])*k)*e+o[1]*r+(q?w:-w),vz=(a[2]+(b[2]-a[2])*k)*e+o[2]*r,l=len3(vx,vy,vz);if(q)catchHinge(c.up,px,py,pz,vx,vy,vz);px=vx/l;py=vy/l;pz=vz/l;}
      const L=c.rl[q];x+=px*L;y+=py*L;z+=pz*L;R[q*3+3]=x;R[q*3+4]=y;R[q*3+5]=z;}}}
// the pose of one catcher this step (armGoal's, for a chain with an elbow): world points into c.gw, the hinge into c.up, the clasp's opening into c.jaw; returns how much of it is this
function catchGoal(o,c,e,s,dt){const G=AG.G;if(G===null&&c.aim===0&&c.open===0&&c.jaw===0)return 0;
  const T=c.gw||(c.gw=new Float32Array((c.n+1)*3)),R=c.rw,K=CATCH,x0=R[0],y0=R[1],z0=R[2],ax=AG.ax,ay=AG.ay,az=AG.az,A=c.L[0],B=c.L[1],C=c.L[2],len=A+B+C;
  let ux=(e[0]*c.sx+e[4]*c.sy)/s,uy=(e[1]*c.sx+e[5]*c.sy)/s,uz=(e[2]*c.sx+e[6]*c.sy)/s;{const d=ux*ax+uy*ay+uz*az;ux-=ax*d;uy-=ay*d;uz-=az*d;const l=len3(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;} // its side, square to the way to the prey
  let out=0,take=0,jaw=0,px=x0+ax*len*0.93+ux*len*0.08,py=y0+ay*len*0.93+uy*len*0.08,pz=z0+az*len*0.93+uz*len*0.08,nx=ux,ny=uy,nz=uz; // p: where the clasp's point goes, n: the way out of the prey there
  if(G===null){const P=c.pts,m=c.n*3;px=P[m]+SIM.vx*dt;py=P[m+1]+SIM.vy*dt;pz=P[m+2]+SIM.vz*dt;} // let go: home from where the hand is, and not by way of straight out
  if(G!==null&&(AG.held||AG.cos>=ARM.cone-(c.on?ARM.slip:0))){const gap=(AG.hx-x0)*ax+(AG.hy-y0)*ay+(AG.hz-z0)*az;
    if(gap<len+Math.max(ARM.near[1],ARM.near[0]*AG.v)){out=1;jaw=K.open;const r=AG.r;
      if(c.on){localToWorld(G,c.pl,T2);if(c.pf!==G||len3(T2.x-x0,T2.y-y0,T2.z-z0)>len*1.06)c.on=false;else{px=T2.x;py=T2.y;pz=T2.z;armNear(AG.S,px,py,pz);nx=AN.nx;ny=AN.ny;nz=AN.nz;}}
      if(!c.on){armNear(AG.S,AG.cx+ux*r*0.95-ax*r*0.5,AG.cy+uy*r*0.95-ay*r*0.5,AG.cz+uz*r*0.95-az*r*0.5);const x=AN.x+AN.nx*AN.r,y=AN.y+AN.ny*AN.r,z=AN.z+AN.nz*AN.r,l=len3(x-x0,y-y0,z-z0); // its own flank of the near side
        nx=AN.nx;ny=AN.ny;nz=AN.nz;if(l<len){px=x;py=y;pz=z;c.on=true;c.pf=G;{const q=ux*AN.ex+uy*AN.ey+uz*AN.ez;c.wd=(Math.abs(q)>0.25?q>0:c.i&1)?1:-1;}T2.set(x,y,z);worldToLocal(G,T2,c.pl);}else{const k=len*0.97/l;px=x0+(x-x0)*k;py=y0+(y-y0)*k;pz=z0+(z-z0)*k;}}
      if(c.on&&AG.held){const vx=px-x0,vy=py-y0,vz=pz-z0,d2=vx*vx+vy*vy+vz*vz,m=len*K.least; // drawn in to the mouth, a slim thing lies by its shoulder, where it cannot fold to: it has it further along, each arm its own way
        if(d2<m*m){const ex=AN.ex,ey=AN.ey,ez=AN.ez,q=Math.sqrt(m*m-d2);if((c.wd>0?AN.to:AN.back)<q*0.7&&(c.wd>0?AN.back:AN.to)>(c.wd>0?AN.to:AN.back))c.wd=-c.wd;const h=Math.min(q,c.wd>0?AN.to:AN.back)*c.wd;armNear(AG.S,px+ex*h,py+ey*h,pz+ez*h);px+=ex*h-AN.nx*AN.d;py+=ey*h-AN.ny*AN.d;pz+=ez*h-AN.nz*AN.d;nx=AN.nx;ny=AN.ny;nz=AN.nz;}}
      if(c.on){take=1;const P=c.pts,m=c.n*3;if(AG.held||len3(P[m]-px,P[m+1]-py,P[m+2]-pz)<(C*K.near+c.r[2])*(c.shut?3:1)){c.shut=true;jaw=Math.min(K.shut,2*Math.atan(r*1.5/C));}else c.shut=false;
        if(!AG.held){const gv=G.vel,q=Math.min(1,K.give/(1e-6+len3(gv.x-SIM.vx,gv.y-SIM.vy,gv.z-SIM.vz)*K.lead))*K.lead;px+=(gv.x-SIM.vx)*q;py+=(gv.y-SIM.vy)*q;pz+=(gv.z-SIM.vz)*q;}}} // it gives with what comes at it: drawn to where the place is going, or at 6 m/s it stands 0.7 m past it
    else c.on=false;}
  else c.on=false;
  if(!take)c.shut=false;
  c.open=armEase(c.open,out,out?K.rate.out:K.rate.home,dt);c.aim=armEase(c.aim,take,take?ARM.rate.take:ARM.rate.drop,dt);c.jaw=armEase(c.jaw,jaw,K.rate.jaw,dt);
  const w=Math.max(c.open,c.aim);if(w<=0)return 0;
  // the hand turned in to the prey, the wrist behind its point, and the elbow out to the arm's own side: the two links' triangle
  let hx=ax-nx*K.in,hy=ay-ny*K.in,hz=az-nz*K.in;{const l=len3(hx,hy,hz)||1;hx/=l;hy/=l;hz/=l;}
  const Q=K.q;for(let it=0;it<3;it++){ // again for the hand as the wrist lets it lie
  let wx=px-hx*C-x0,wy=py-hy*C-y0,wz=pz-hz*C-z0,D=len3(wx,wy,wz)||1e-6;const wl=1/D;wx*=wl;wy*=wl;wz*=wl;D=clamp(D,Math.abs(A-B)+0.3*A,(A+B)*0.985);
  const ca=clamp((A*A+D*D-B*B)/(2*A*D),-1,1),sa=Math.sqrt(1-ca*ca);let qx=ux,qy=uy,qz=uz;{const d=qx*wx+qy*wy+qz*wz;qx-=wx*d;qy-=wy*d;qz-=wz*d;const l=len3(qx,qy,qz)||1;qx/=l;qy/=l;qz/=l;}
  Q[0]=wx*ca+qx*sa;Q[1]=wy*ca+qy*sa;Q[2]=wz*ca+qz*sa;Q[3]=(wx*D-Q[0]*A)/B;Q[4]=(wy*D-Q[1]*A)/B;Q[5]=(wz*D-Q[2]*A)/B;
  const d=Q[3]*hx+Q[4]*hy+Q[5]*hz;if(d>=K.wrist)break;{let gx=hx-Q[3]*d,gy=hy-Q[4]*d,gz=hz-Q[5]*d;const l=len3(gx,gy,gz)||1,sb=Math.sqrt(1-K.wrist*K.wrist)/l;hx=Q[3]*K.wrist+gx*sb;hy=Q[4]*K.wrist+gy*sb;hz=Q[5]*K.wrist+gz*sb;}}
  Q[6]=hx;Q[7]=hy;Q[8]=hz;let x=x0,y=y0,z=z0;T[0]=x;T[1]=y;T[2]=z;
  for(let k=0;k<3;k++){const i=k*3,L=c.L[k];let dx=(R[i+3]-R[i])/L,dy=(R[i+4]-R[i+1])/L,dz=(R[i+5]-R[i+2])/L;dx+=(Q[i]-dx)*w;dy+=(Q[i+1]-dy)*w;dz+=(Q[i+2]-dz)*w;const l=len3(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;Q[i]=dx;Q[i+1]=dy;Q[i+2]=dz;x+=dx*L;y+=dy*L;z+=dz*L;T[i+3]=x;T[i+4]=y;T[i+5]=z;}
  {const u=c.up,f=(a,b,d)=>(e[a]*Q[0]+e[b]*Q[1]+e[d]*Q[2])/s,g=(a,b,d)=>(e[a]*Q[3]+e[b]*Q[4]+e[d]*Q[5])/s;catchHinge(u,f(0,1,2),f(4,5,6),f(8,9,10),g(0,1,2),g(4,5,6),g(8,9,10));}
  return w;}
const armEase=(v,to,r,dt)=>{v+=(to-v)*(1-Math.exp(-r*dt));return v<0.004&&to===0?0:v;};
// how far a joint gives: an arm that has hold of something curls round it further than one that swims (cos of the angle)
const armThin=c=>AG.held&&!c.mouth?clamp((c.L[c.n-1]/(AG.r+c.r[c.n-1])-ARM.thin[0])/(ARM.thin[1]-ARM.thin[0]),0,1):0; // 0..1: how much too thin what it has hold of is for its boxes to lie on (while it only reaches for it the arms go to it: their touch is the grab, combat.js landsOn)
const armBend=c=>c.mouth?c.cosMax:lerp(c.cosMax,lerp(ARM.bend,ARM.curl,armThin(c)),c.aim);
// how much of a chain's joints is let go for the fold: all of it while it is on its way back or forward again
const armWay=st=>{const q=clamp(st/ARM.fold.g,0,1);return q*q*(3-2*q);}; // how much it is drawn to the fold at all, eased in: the arms come together ahead before the first of it bends
const armFold=(o,c)=>c.mouth?0:clamp(o.armS*(1-o.armS)*12,0,1);
// the pose of one chain (world points into c.gw) from its own rest (RW, world) and this frame's AG; returns how much of it is a pose of these, 0 where it is its anim's alone
function armGoal(o,c,e,s,dt){
  if(c.elbow)return catchGoal(o,c,e,s,dt); // v11.NNN
  const n=c.n,R=c.rw,hadG=c.aim>0||c.open>0;if(!AG.any&&!hadG){return 0;}
  const T=c.gw||(c.gw=new Float32Array((n+1)*3)),x0=R[0],y0=R[1],z0=R[2],ax=AG.ax,ay=AG.ay,az=AG.az,ra=c.r[0];let len=0;for(let k=0;k<n;k++)len+=c.L[k];
  // its side, square to the way to the prey
  let ux=(e[0]*c.sx+e[4]*c.sy)/s,uy=(e[1]*c.sx+e[5]*c.sy)/s,uz=(e[2]*c.sx+e[6]*c.sy)/s;{const d=ux*ax+uy*ay+uz*az;ux-=ax*d;uy-=ay*d;uz-=az*d;const l=len3(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;}
  let open=0,take=0,px=0,py=0,pz=0,th=0;
  if(AG.G){const G=AG.G,cone=c.mouth?ARM.coneM:ARM.cone,in_=AG.held||AG.cos>=cone-(c.on?ARM.slip:0);
    const gap=(AG.hx-x0)*ax+(AG.hy-y0)*ay+(AG.hz-z0)*az;if(in_&&gap<len+Math.max(ARM.near[1],ARM.near[0]*AG.v))open=1;
    {const out=AG.r*1.15+ra-((x0-AG.cx)*ux+(y0-AG.cy)*uy+(z0-AG.cz)*uz);th=c.mouth?ARM.wideM:clamp(Math.atan2(out,Math.max(0.5*len,gap+AG.r)),ARM.wide[0],ARM.wide[1]);} // as wide as what is ahead asks
    if(c.mouth){c.on=AG.held;if(c.on){c.pf=G; // a petal closes over what the mouth has: to a point ahead of the mouth, a third of its root's way out, or on the skin where the prey fills that
        const q=len*0.88,rr=Math.max(0,(x0-AG.mx)*ux+(y0-AG.my)*uy+(z0-AG.mz)*uz)*0.35;px=AG.mx+ax*q+ux*rr;py=AG.my+ay*q+uy*rr;pz=AG.mz+az*q+uz*rr;armNear(AG.S,px,py,pz);const pen=ra-AN.d;if(pen>0){px+=AN.nx*pen;py+=AN.ny*pen;pz+=AN.nz*pen;}take=1;}}
    else if(in_){const rt=gap<0.4*len&&armThin(c)>0?-1:ARM.root; // a thin thing at the mouth is beside the arms' roots, not ahead of them: the long ones come back round it
      if(c.on){partToWorld(G,c.pl[3],c.pl,T2);px=T2.x;py=T2.y;pz=T2.z;const vx=px-x0,vy=py-y0,vz=pz-z0,l=len3(vx,vy,vz)||1;if(c.pf!==G||l>len*1.02||(vx*ax+vy*ay+vz*az)/l<rt-0.12){c.on=false;}} // lost: the prey turned it out of reach
      if(!c.on){ // its place: out to its side of the near face, on the skin there; the arms along the body lie along it, those across it go round
        const f=lerp(-0.8,0.5,clamp(gap/(0.6*len),0,1))*AG.r,rr=AG.r+ARM.along*len*(c.i&1?1:0.55),X=AG.cx+ux*rr-ax*f,Y=AG.cy+uy*rr-ay*f,Z=AG.cz+uz*rr-az*f;armNear(AG.S,X,Y,Z); // on the near face from afar, over the far one of what is at the mouth already
        px=X-AN.nx*AN.d;py=Y-AN.ny*AN.d;pz=Z-AN.nz*AN.d;const vx=px-x0,vy=py-y0,vz=pz-z0,l=len3(vx,vy,vz)||1;
        if(l<len*0.95&&(vx*ax+vy*ay+vz*az)/l>=rt){c.on=true;c.pf=G;{const q=ux*(AN.ey*az-AN.ez*ay)+uy*(AN.ez*ax-AN.ex*az)+uz*(AN.ex*ay-AN.ey*ax);c.wd=(Math.abs(q)>0.1?q>0:c.i&1)?1:-1;}T2.set(px,py,pz);c.pl[3]=AN.i;worldToPart(G,AN.i,T2,c.pl);}}
      if(c.on)take=1;}
    else c.on=false;}
  else c.on=false;
  c.open=armEase(c.open,open,ARM.rate.open,dt);c.aim=armEase(c.aim,take,take?ARM.rate.take:ARM.rate.drop,dt);
  const st=c.mouth?0:o.armS,g=c.mouth?Math.max(o.armG,o.armS):o.armG,w=Math.max(g,armWay(st),c.open,c.aim);if(w<=0)return 0;
  let vx0=0,vy0=0,vz0=0;if(st>0){const q=c.sy>0?c.sy*clamp(1-Math.abs(c.sx)*2.5,0,1):c.sy;vx0=(e[0]*c.sx+e[4]*q)/s;vy0=(e[1]*c.sx+e[5]*q)/s;vz0=(e[2]*c.sx+e[6]*q)/s;const l=len3(vx0,vy0,vz0)||1;vx0/=l;vy0/=l;vz0/=l;} // the side it folds out by: its own, but an upper arm's to the left or right of it and not over the top: it stays low, and its root is nearer the middle that way
  const S=AG.G?AG.S:null,W=o.shapesW,fx=AG.fx,fy=AG.fy,fz=AG.fz,cb=Math.min(0.97,lerp(armBend(c)+JOINT_SOFT,ARM.fold.bend,armFold(o,c))),sb=Math.sqrt(1-cb*cb);T[0]=x0;T[1]=y0;T[2]=z0;
  const tn=c.aim>0&&c.on?armThin(c):0;let wx=ux,wy=uy,wz=uz,gx=0,gy=0,gz=0,gd=0; // round a thin prey: g its own line where the arm has it, w the side the arm goes by, square to that (c.wd: settled as it took its place, so it turns with the prey and never changes over), gd how far on along it
  if(tn>0){armNear(S,px,py,pz);gx=AN.ex;gy=AN.ey;gz=AN.ez;gd=clamp((ux*gx+uy*gy+uz*gz)*2,-1,1)*0.2;const qx=gy*az-gz*ay,qy=gz*ax-gx*az,qz=gx*ay-gy*ax,l=len3(qx,qy,qz);if(l>0.05){wx=qx*c.wd/l;wy=qy*c.wd/l;wz=qz*c.wd/l;}}
  let x=x0,y=y0,z=z0,lx=ax,ly=ay,lz=az,past=false,used=0;
  for(let k=1;k<=n;k++){const i=k*3,L=c.L[k-1],u=(k-0.5)/n;
    let dx=(R[i]-R[i-3])/L,dy=(R[i+1]-R[i-2])/L,dz=(R[i+2]-R[i-1])/L;
    if(g>0){const q=c.mouth?-0.25:-0.12*u;dx+=(ax+ux*q-dx)*g;dy+=(ay+uy*q-dy)*g;dz+=(az+uz*q-dz)*g;}
    if(st>0){ // back along the body by way of a fold: the bend starts at the free end, held back by the water, and runs up the arm to its root as armS goes 0 to 1 (and down it again); before it the arm lies ahead, behind it along the skin
      const F=ARM.fold,g1=armWay(st);let a=clamp((st-F.g*0.7-(1-u)*(1-F.w-F.g*0.7))/F.w,0,1);a=a*a*(3-2*a);const ph=-F.lean+((k===1?2.6:Math.PI)+F.lean)*a,cp=Math.cos(ph),sp=Math.sin(ph);
      let qx=(fx*cp+vx0*sp)*L,qy=(fy*cp+vy0*sp)*L,qz=(fz*cp+vz0*sp)*L;if(a>0&&W&&W.length){armNear(W,x+qx,y+qy,z+qz);const pen=(c.r[k-1]*1.4+ra*0.5-AN.d)*a;if(pen>0){let nx=AN.nx,ny=AN.ny,nz=AN.nz;if(nx*vx0+ny*vy0+nz*vz0<0.2){nx=vx0;ny=vy0;nz=vz0;}qx+=nx*pen;qy+=ny*pen;qz+=nz*pen;}}
      const l=len3(qx,qy,qz)||1;dx+=(qx/l-dx)*g1;dy+=(qy/l-dy)*g1;dz+=(qz/l-dz)*g1;}
    if(c.open>0){const a=th*(1.35-0.9*u),ca=Math.cos(a),sa=Math.sin(a);dx+=(AG.bx*ca+ux*sa-dx)*c.open;dy+=(AG.by*ca+uy*sa-dy)*c.open;dz+=(AG.bz*ca+uz*sa-dz)*c.open;}
    if(c.aim>0&&c.on){let qx,qy,qz;const vx=px-x,vy=py-y,vz=pz-z,l=len3(vx,vy,vz);
      if(!past&&(tn>0.3?k===1||vx*ax+vy*ay+vz*az>L*0.5:l>L*0.6)){const slack=clamp((len-used-l)/len,0,1)*(c.mouth?0.2:0.9);qx=vx/l+(ux+(wx-ux)*tn)*slack;qy=vy/l+(uy+(wy-uy)*tn)*slack;qz=vz/l+(uz+(wz-uz)*tn)*slack;
        if(tn>0){const f=Math.max(vx*ax+vy*ay+vz*az,L*0.6)/L,h=(vx*gx+vy*gy+vz*gz)/L,q=((vx*wx+vy*wy+vz*wz)+AG.r+c.r[k-1])/L;qx+=(ax*f+gx*h+wx*q-qx)*tn;qy+=(ay*f+gy*h+wy*q-qy)*tn;qz+=(az*f+gz*h+wz*q-qz)*tn;}} // past it on that side, not away from it
      else{past=true;armNear(S,x,y,z);/* on: along the skin, the more along the body the thinner it is, back from its end */const d=lx*AN.nx+ly*AN.ny+lz*AN.nz,de=lx*AN.ex+ly*AN.ey+lz*AN.ez;let hx=(Math.abs(de)>0.25?de>0:c.i&1)?1:-1;if((hx>0?AN.to:AN.back)<L*0.6&&(hx>0?AN.back:AN.to)>L*0.6)hx=-hx;hx*=clamp(L/(1.1*(AN.r+c.r[k-1])),0.35,1.8);let tx=lx-AN.nx*d+AN.ex*hx,ty=ly-AN.ny*d+AN.ey*hx,tz=lz-AN.nz*d+AN.ez*hx;const tl=len3(tx,ty,tz)||1;
        qx=x+tx/tl*L;qy=y+ty/tl*L;qz=z+tz/tl*L;armNear(S,qx,qy,qz);const off=AN.d-c.r[k-1]*0.7;qx-=AN.nx*off+x;qy-=AN.ny*off+y;qz-=AN.nz*off+z;
        if(tn>0){armNear(S,x,y,z);const d=lx*gx+ly*gy+lz*gz;let mx=lx-gx*d,my=ly-gy*d,mz=lz-gz*d;const ml=len3(mx,my,mz)||1;mx/=ml;my/=ml;mz/=ml;let hx=(gy*mz-gz*my)*c.wd,hy=(gz*mx-gx*mz)*c.wd,hz=(gx*my-gy*mx)*c.wd;// too thin to lie on: what is left curls in round it, always the one way, back toward the mouth
          const b=Math.min(2*Math.atan(L*0.5/(AG.r+c.r[k-1])),1.85,5.2/Math.max(1,n-1)),cb1=Math.cos(b),sb1=-Math.sin(b),ql=len3(qx,qy,qz)||1;qx=qx/ql+(mx*cb1+hx*sb1+gx*gd-qx/ql)*tn;qy=qy/ql+(my*cb1+hy*sb1+gy*gd-qy/ql)*tn;qz=qz/ql+(mz*cb1+hz*sb1+gz*gd-qz/ql)*tn;}}
      const ql=len3(qx,qy,qz)||1;dx+=(qx/ql-dx)*c.aim;dy+=(qy/ql-dy)*c.aim;dz+=(qz/ql-dz)*c.aim;}
    {const l=len3(dx,dy,dz);if(l<1e-3){dx=lx;dy=ly;dz=lz;}else{dx/=l;dy/=l;dz/=l;}}
    if(k>1){const d=dx*lx+dy*ly+dz*lz;if(d<cb){let qx=dx-lx*d,qy=dy-ly*d,qz=dz-lz*d;const l=len3(qx,qy,qz);if(l>1e-4){qx/=l;qy/=l;qz/=l;}dx=lx*cb+qx*sb;dy=ly*cb+qy*sb;dz=lz*cb+qz*sb;}} // no joint asked to bend more than it does
    let qx=x+dx*L,qy=y+dy*L,qz=z+dz*L;
    if(S&&(c.open>0||c.aim>0)){armNear(S,qx,qy,qz);const pen=c.r[k-1]*0.7-AN.d;if(pen>0){qx+=AN.nx*pen;qy+=AN.ny*pen;qz+=AN.nz*pen;const vx=qx-x,vy=qy-y,vz=qz-z,l=len3(vx,vy,vz)||1;dx=vx/l;dy=vy/l;dz=vz/l;qx=x+dx*L;qy=y+dy*L;qz=z+dz*L;}} // on the prey's skin, not in it
    x=qx;y=qy;z=qz;lx=dx;ly=dy;lz=dz;used+=L;T[i]=x;T[i+1]=y;T[i+2]=z;}
  return w;
}
