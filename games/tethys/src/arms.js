// arms.js — where an arm wants to be (v11.NNN; COMBAT.md §12). physics.js simulates the chains; this says what pose they are drawn to when the body has something to
// do with them: a prey to take, or water to go through fast. Nothing of it runs for a body that has neither, whose chains keep the pose its own anim gives them.
// The person, 31 Dec 2026: the mouthparts of anything that attacks "orbit towards you in an unbelievable and strange way", they "aren't like, appendages they grab you
// with and pull you in to eat you with, they're like lines that they touch you with at a point, like pointing many pencil tips at you", "sometimes that mouth part will
// home in on you at a 90 degree angle from the animals face", and the arrow's "will fly backwards into your own head". To then every free point of every chain
// was drawn at one point of the prey, 8 a second. Now each chain has a pose of its own, made a segment at a time from its root out (armGoal), and the springs hold it to it:
//   gather  after its prey, an animal carries its arms ahead of it in a bundle, the petals shut to a point;
//   open    a body's length off they flare, wide enough to go round what is ahead, as a flower does;
//   take    an arm that can reach its place on the prey, inside the cone about its head, goes to it and lays what is left of it along or round the body there. The place is
//           its own (its side of the ring), kept on the prey as both move, so an arm that is drawn in has more of itself to wrap: the reel (combat.js) brings the prey to
//           the mouth and the arms close on it from every side. One that cannot reach goes on being open, and one outside the cone stays home: the head turns first;
//   stream  faster than ARM.fast through the water, the arms go back along the outside of the body and lie there till it slows.
// ks, damp: the spring's and the drag's rate while a pose of these is held; cone, coneM: cos of the half-angle about the body's axis the prey's near side must be in for an
// arm, a petal, to go for it, and slip: how far past it one that has it keeps it; root: cos of how far off the way to the prey an arm may leave its root; wide [least,
// most] rad: how far they open, and widest for petals; near: s of the closing speed, and m at least, before an arm's reach at which it opens; along: how far along the body
// the places are spread, a share of the arm; fast [on, off] m/s (not a flyer on the wing: parts.js flyArms has those); acc: m/s² of the body's own that an arm feels (what is over it goes into the arm as into the body: flown from rest to 60 m/s by hand they were flung through the head); rate /s: how quickly each comes on; let: s an arm without a place holds the last before it lets go
const ARM={ks:150,damp:17,cone:0.8,coneM:0.85,slip:0.2,root:0.42,bend:0.3,wide:[0.35,0.75],wideM:0.5,near:[0.28,1],along:0.3,fast:[14,11],acc:30,rate:{gather:5,open:9,take:11,drop:6,stream:5}};
// this frame's grab, one body's at a time: the prey, the way to it (a) from the root's middle, and what is half way from the body's axis to that (b: they open about it, never far off the face), its near side (h) and the middle of the body there (c, radius r), how far the
// near side is and how fast it comes; ok, okM: inside the arms' cone, the petals'
const AG={G:null,S:null,mx:0,my:0,mz:0,ax:0,ay:0,az:0,bx:0,by:0,bz:0,fx:0,fy:0,fz:0,hx:0,hy:0,hz:0,cx:0,cy:0,cz:0,r:0,v:0,cos:0,held:false,any:false},AN={x:0,y:0,z:0,r:0,d:0,to:0,back:0,nx:0,ny:0,nz:0,ex:0,ey:0,ez:0};
// the nearest of the capsules to a point: AN its axis point, the distance to its skin (under 0 inside), the way out, the capsule's own direction and how much of it there is on either hand (to, back)
function armNear(S,x,y,z){let bd=1e9;for(let m=0;m<S.length;m++){const w=S[m],ex=w.bx-w.ax,ey=w.by-w.ay,ez=w.bz-w.az,l2=ex*ex+ey*ey+ez*ez;let qx=w.ax,qy=w.ay,qz=w.az,tt=0;
    if(l2>1e-6){tt=clamp(((x-qx)*ex+(y-qy)*ey+(z-qz)*ez)/l2,0,1);qx+=ex*tt;qy+=ey*tt;qz+=ez*tt;}
    const dx=x-qx,dy=y-qy,dz=z-qz,d=len3(dx,dy,dz);if(d-w.r<bd){bd=d-w.r;const l=Math.sqrt(l2)||1,k=d||1;AN.x=qx;AN.y=qy;AN.z=qz;AN.r=w.r;AN.d=bd;AN.to=(1-tt)*l;AN.back=tt*l;AN.nx=dx/k;AN.ny=dy/k;AN.nz=dz/k;AN.ex=ex/l;AN.ey=ey/l;AN.ez=ez/l;}}
  return bd;}
// each chain's side, once: the way out from the middle of its rig's roots to its own, in the body's frame; a flat ring's (the lurker's, lying round the body) goes below for the arm
// in front, up the sides, and over the top for the one behind; several from one point are dealt round
function armSides(rig){const C=rig.chains,n=C.length;let x=0,y=0;for(const c of C){x+=c.restL[0];y+=c.restL[1];}x/=n;y/=n;
  for(let i=0;i<n;i++){const c=C[i];let dx=c.restL[0]-x,dy=c.restL[1]-y,l=Math.hypot(dx,dy);if(c.kind===1){dx=Math.sin(c.phi);dy=-Math.cos(c.phi);l=1;}
    else if(l<1e-3){const m=c.n*3;dx=c.restL[m]-c.restL[0];dy=c.restL[m+1]-c.restL[1];l=Math.hypot(dx,dy);if(l<0.05*c.dz*c.n){const a=(i+0.5)/n*TAU;dx=Math.cos(a);dy=Math.sin(a);l=1;}}
    c.sx=dx/l;c.sy=dy/l;}}
// what the body is about this step (stepRigs, before its chains): fills AG, eases the body's own shares (o.armG the bundle, o.armS the stream)
function armAim(o,e,s,dt){
  const b=o.b,G=o.hold&&o.hold.near?o.hold.b:o.grab,tg=G||(o!==player&&(o.state==='chase'||o.state==='lunge')?o.target:null);
  AG.G=null;AG.any=false;const fl=len3(e[8],e[9],e[10])||1,fx=e[8]/fl,fy=e[9]/fl,fz=e[10]/fl;AG.fx=fx;AG.fy=fy;AG.fz=fz;let gather=0;
  if(tg&&tg.pos){const p=tg===player?player.pos:tg.pos,dx=p.x-o.pos.x,dy=p.y-o.pos.y,dz=p.z-o.pos.z,l=len3(dx,dy,dz)||1;if((dx*fx+dy*fy+dz*fz)/l>0.6&&l<o.reach*4+8)gather=1;}
  const v=len3(SIM.vx,SIM.vy,SIM.vz),fast=SIM.jump?o.armF:!gather&&!(o===player&&o.fl.on)&&v>ARM.fast[o.armF?1:0];o.armF=fast;
  o.armG+=(gather-o.armG)*(1-Math.exp(-ARM.rate.gather*dt));if(o.armG<0.004)o.armG=0;o.armS+=((fast?1:0)-o.armS)*(1-Math.exp(-ARM.rate.stream*dt));if(o.armS<0.004)o.armS=0;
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
const armEase=(v,to,r,dt)=>{v+=(to-v)*(1-Math.exp(-r*dt));return v<0.004&&to===0?0:v;};
// how far a joint gives: an arm that has hold of something curls round it further than one that swims (cos of the angle)
const armBend=c=>c.mouth?c.cosMax:lerp(c.cosMax,ARM.bend,c.aim);
// the pose of one chain (world points into c.gw) from its own rest (RW, world) and this frame's AG; returns how much of it is a pose of these, 0 where it is its anim's alone
function armGoal(o,c,e,s,dt){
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
    else if(in_){
      if(c.on){localToWorld(G,c.pl,T2);px=T2.x;py=T2.y;pz=T2.z;const vx=px-x0,vy=py-y0,vz=pz-z0,l=len3(vx,vy,vz)||1;if(c.pf!==G||l>len*1.02||(vx*ax+vy*ay+vz*az)/l<ARM.root-0.12){c.on=false;}} // lost: the prey turned it out of reach
      if(!c.on){ // its place: out to its side of the near face, on the skin there; the arms along the body lie along it, those across it go round
        const f=lerp(-0.8,0.5,clamp(gap/(0.6*len),0,1))*AG.r,rr=AG.r+ARM.along*len*(c.i&1?1:0.55),X=AG.cx+ux*rr-ax*f,Y=AG.cy+uy*rr-ay*f,Z=AG.cz+uz*rr-az*f;armNear(AG.S,X,Y,Z); // on the near face from afar, over the far one of what is at the mouth already
        px=X-AN.nx*AN.d;py=Y-AN.ny*AN.d;pz=Z-AN.nz*AN.d;const vx=px-x0,vy=py-y0,vz=pz-z0,l=len3(vx,vy,vz)||1;
        if(l<len*0.95&&(vx*ax+vy*ay+vz*az)/l>=ARM.root){c.on=true;c.pf=G;T2.set(px,py,pz);worldToLocal(G,T2,c.pl);}}
      if(c.on)take=1;}
    else c.on=false;}
  else c.on=false;
  c.open=armEase(c.open,open,ARM.rate.open,dt);c.aim=armEase(c.aim,take,take?ARM.rate.take:ARM.rate.drop,dt);
  const st=c.mouth?0:o.armS,g=c.mouth?Math.max(o.armG,o.armS):o.armG,w=Math.max(g,st,c.open,c.aim);if(w<=0)return 0;
  const S=AG.G?AG.S:null,W=o.shapesW,fx=AG.fx,fy=AG.fy,fz=AG.fz,cb=Math.min(0.97,armBend(c)+JOINT_SOFT),sb=Math.sqrt(1-cb*cb);T[0]=x0;T[1]=y0;T[2]=z0;
  let x=x0,y=y0,z=z0,lx=ax,ly=ay,lz=az,past=false,used=0;
  for(let k=1;k<=n;k++){const i=k*3,L=c.L[k-1],u=(k-0.5)/n;
    let dx=(R[i]-R[i-3])/L,dy=(R[i+1]-R[i-2])/L,dz=(R[i+2]-R[i-1])/L;
    if(g>0){const q=c.mouth?-0.25:-0.12*u;dx+=(ax+ux*q-dx)*g;dy+=(ay+uy*q-dy)*g;dz+=(az+uz*q-dz)*g;}
    if(st>0){ // back along the body: out round the head from the root, then along the skin
      const q=k===1?0.6:0;let qx=x+(ux*q-fx)*L,qy=y+(uy*q-fy)*L,qz=z+(uz*q-fz)*L;if(W&&W.length){armNear(W,qx,qy,qz);const pen=c.r[k-1]*1.4+ra*0.5-AN.d;if(pen>0){let nx=AN.nx,ny=AN.ny,nz=AN.nz;if(nx*ux+ny*uy+nz*uz<0.2){nx=ux;ny=uy;nz=uz;}qx+=nx*pen;qy+=ny*pen;qz+=nz*pen;}}
      qx-=x;qy-=y;qz-=z;const l=len3(qx,qy,qz)||1,h=st*2-1;if(h<0){dx+=(ux-dx)*(1+h);dy+=(uy-dy)*(1+h);dz+=(uz-dz)*(1+h);}else{dx=ux+(qx/l-ux)*h;dy=uy+(qy/l-uy)*h;dz=uz+(qz/l-uz)*h;}} // by way of its side, as a parasol turns out: drawn straight back at its own root a chain only stands on it
    if(c.open>0){const a=th*(1.35-0.9*u),ca=Math.cos(a),sa=Math.sin(a);dx+=(AG.bx*ca+ux*sa-dx)*c.open;dy+=(AG.by*ca+uy*sa-dy)*c.open;dz+=(AG.bz*ca+uz*sa-dz)*c.open;}
    if(c.aim>0&&c.on){let qx,qy,qz;const vx=px-x,vy=py-y,vz=pz-z,l=len3(vx,vy,vz);
      if(!past&&l>L*0.6){const slack=clamp((len-used-l)/len,0,1)*(c.mouth?0.2:0.9);qx=vx/l+ux*slack;qy=vy/l+uy*slack;qz=vz/l+uz*slack;}
      else{past=true;armNear(S,x,y,z);/* on: along the skin, the more along the body the thinner it is, back from its end */const d=lx*AN.nx+ly*AN.ny+lz*AN.nz,de=lx*AN.ex+ly*AN.ey+lz*AN.ez;let hx=(Math.abs(de)>0.25?de>0:c.i&1)?1:-1;if((hx>0?AN.to:AN.back)<L*0.6&&(hx>0?AN.back:AN.to)>L*0.6)hx=-hx;hx*=clamp(L/(1.1*(AN.r+c.r[k-1])),0.35,1.8);let tx=lx-AN.nx*d+AN.ex*hx,ty=ly-AN.ny*d+AN.ey*hx,tz=lz-AN.nz*d+AN.ez*hx;const tl=len3(tx,ty,tz)||1;
        qx=x+tx/tl*L;qy=y+ty/tl*L;qz=z+tz/tl*L;armNear(S,qx,qy,qz);const off=AN.d-c.r[k-1]*0.7;qx-=AN.nx*off+x;qy-=AN.ny*off+y;qz-=AN.nz*off+z;}
      const ql=len3(qx,qy,qz)||1;dx+=(qx/ql-dx)*c.aim;dy+=(qy/ql-dy)*c.aim;dz+=(qz/ql-dz)*c.aim;}
    {const l=len3(dx,dy,dz);if(l<1e-3){dx=lx;dy=ly;dz=lz;}else{dx/=l;dy/=l;dz/=l;}}
    if(k>1){const d=dx*lx+dy*ly+dz*lz;if(d<cb){let qx=dx-lx*d,qy=dy-ly*d,qz=dz-lz*d;const l=len3(qx,qy,qz);if(l>1e-4){qx/=l;qy/=l;qz/=l;}dx=lx*cb+qx*sb;dy=ly*cb+qy*sb;dz=lz*cb+qz*sb;}} // no joint asked to bend more than it does
    let qx=x+dx*L,qy=y+dy*L,qz=z+dz*L;
    if(S&&(c.open>0||c.aim>0)){armNear(S,qx,qy,qz);const pen=c.r[k-1]*0.7-AN.d;if(pen>0){qx+=AN.nx*pen;qy+=AN.ny*pen;qz+=AN.nz*pen;const vx=qx-x,vy=qy-y,vz=qz-z,l=len3(vx,vy,vz)||1;dx=vx/l;dy=vy/l;dz=vz/l;qx=x+dx*L;qy=y+dy*L;qz=z+dz*L;}} // on the prey's skin, not in it
    x=qx;y=qy;z=qz;lx=dx;ly=dy;lz=dz;used+=L;T[i]=x;T[i+1]=y;T[i+2]=z;}
  return w;
}
