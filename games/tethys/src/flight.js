// flight.js — flight (v11.371; FLIGHT.md; the person, 22 Dec 2026: "I want to be able to soar through the clouds"): the air a flyer moves through, and a winged body in it.
// Earth's air at 1 g (TETHYS.md), so a wing here is a wing there: lift ½ρV²S·CL at right angles to the flow, up to a stall; drag from the skin (CD0) and from the lift
// itself (CL²/πeA); weight. Nothing is scripted — a glide's slope, the speed it trims at, the height a dive buys back and the radius of a circle all come from the body's
// mass, wing area and span, which derive reads off its spec (creatures_spec.js wings, wingS, wingB). What the animal does by itself is what a bird does
// by itself: it banks to turn, keeps its speed over its stall by lowering its nose, draws its wings in as it goes faster.
// The keys: w flies where you look (without free look it always does), a and d bank into a circle, space beats the wings, shift beats them hard, s brakes, c folds and dives.
// Off the ground or the water, space launches. In the water it is a small jetter with its wings folded (player.js), on land it walks, slowly.
// rho kg/m³; cl, clB the lift coefficient at the stall, wings plain and braked; cd0, cdB the skin's drag and the brake's; e the span's efficiency; cla lift per rad of attack; n the most g it pulls;
// tuck the span and area a folded wing loses, and cdT the drag folded; turn, turnMax the heading's rate (1/s, rad/s) and climb the path's; roll the bank's rate
// (1/s); bank, bankK the steepest bank steering by the look and by a and d; pw, pb W/kg of body: the steady beat and the hard one (v11.372, the person: "quite hard to go up": 14 and 42 before,
// what a goose keeps up for hours; now what a big bird has for a minute or two, and for seconds); rest, tire, tireB s to rest from empty, to empty at the steady beat and at the hard; weak the steady beat's share when spent: level flight, no climb
// v11.372: lift the share a beat adds to the most lift (times amp); rise the nose-up of a beat with speed to spare, rad; stall [s of asking too much before it goes, the lift left, the speed over the stall's that ends it, the nose-down, rad];
// step rad of its walk's stride a metre; push the share of the most lift it can push down with; crash [m/s into the ground or a tree that tumbles it, s down]
const FLY={rho:1.2,cl:1.5,clB:2,cd0:0.03,cdB:0.2,e:0.9,cla:4.6,n:4,tuck:[0.62,0.6],cdT:0.045,turn:2.2,turnMax:1.8,climb:3,climbMax:2.6,roll:5,bank:1.1,bankK:0.7,pw:19,pb:58,lift:0.5,rise:0.45,stall:[0.2,0.45,1.35,0.8],push:0.5,crash:[7,1.6],tMax:0.95,rest:30,tire:120,tireB:10,weak:0.55,
  beat:[2.1,3.1],amp:[0.5,0.85],wet:2.5,vMax:55,launch:{sea:[9,7],land:[8,6],free:2.5,cd:1.2},walk:1.4,step:5};
// The air: the wind by height (a log profile over the waves, z0 m of roughness: slower in the lee of a trough, so a low flyer in a strong wind has less against it), and what
// rises. Clouds (CLOUDS.md §20): up m/s in the core of a cloud at its fastest growth, down as it dies, sink between them; below its base a share of that, down to `low` near the sea. A
// shower: tower m/s in it while it grows, rain falling air under it once it pours. A front's edge (§21) front m/s. A slope the wind climbs: the wind along it times its steepness, fading over rh m.
const UPDR={up:4.5,down:1.6,sink:0.35,low:0.3,tower:8,rain:4,front:2.8,ridge:[-2,5],rh:200,z0:0.0004,every:0.1,ease:3};
function airAt(x,y,z,o){ // the air's velocity at a point, m/s → o.x, o.y, o.z
  const K=SKY,fx=x-K.windOff[0],fz=z-K.windOff[1],g=sampleH(x,z),sea=Math.max(g,waveH(x,z)),a=Math.max(y-sea,0.02),f=Math.min(Math.log(1+a/UPDR.z0)/Math.log(1+10/UPDR.z0),1.3);
  o.x=K.wind[0]*f;o.z=K.wind[1]*f;let w=0;
  const base=cldBaseAt(x,z),up=(y-base)/CLOUD_T,pr=(y<base?lerp(UPDR.low,1,smooth(0.1*base,base,y)):1-smooth(0.7,1.05,up))*smooth(0,40,a); // the column's share at this height
  const n=cldN(x,z,fx,fz,FZ0),gr=clamp(-CLD_LF[1]/CLD_LIFE.a*1.4,-1,1),th=cldTh0(),d=smooth(th-0.04,th+0.08,n); // CLD_LF: cldN's own cldLife, its growth and its decay
  w+=pr*(d*(gr>0?UPDR.up*(0.25+0.75*gr):UPDR.down*gr)-UPDR.sink*(1-d));
  for(let i=0;i<2&&i<CELLS.length;i++){const c=CELLS[i],dx=x-c.x,dz=z-c.z,r2=(dx*dx+dz*dz)/(c.R*c.R),yg=1-smooth(0.35,0.6,c.t/SHWR.life);
    w+=pr*c.s*yg*UPDR.tower*Math.exp(-r2*3);if(y<base)w-=c.s*(1-yg)*UPDR.rain*smooth(1,0.5,Math.sqrt(r2)/SHWR.shaft)*smooth(0,120,a);}
  for(let i=0;i<2&&i<FRONTS.length;i++){const q=FRONTS[i],dx=x-q.x,dz=z-q.z,e=(Math.sqrt(dx*dx+dz*dz)-q.r)/CLD_FNT.w;w+=UPDR.front*Math.min(q.s,1)*Math.exp(-2*e*e)*smooth(0,150,a)*(1-smooth(1200,1700,y));}
  if(a<5*UPDR.rh){const r=50,H=(u,v)=>Math.max(sampleH(u,v),TIDE);w+=clamp(K.wind[0]*(H(x+r,z)-H(x-r,z))/(2*r)+K.wind[1]*(H(x,z+r)-H(x,z-r))/(2*r),UPDR.ridge[0],UPDR.ridge[1])*Math.exp(-a/UPDR.rh);}
  o.y=w;if(SPOUTS.length)spoutAir(x,y,z,o);return o;}
const _air={x:0,y:0,z:0};
/** @returns {any} the flight's state on the player (player.fl), one shape: on: in the air; k, amp, ph, load, brake, rr (the roll it is making, −1..1), stand (on the ground, 0..1), walk (its step's phase), loose (stalled or tumbling, 0..1) the wings' (webWings pose), legs the keel arms put down to land (flyArms); near the camera in, wings folded (player.js camArm); bank rad, right down positive; yaw the course held; v airspeed; aoa; tired 0 fresh..1 spent; free s of launch power left; stall 1 while stalled, sT s asking too much, sd the wing that drops; down s left tumbled; cd, out: the launch's wait and the s it is flying whatever the water says; ax, ay, az the air here, tx, ty, tz what it eases to, at the s to the next reading */
function flyState(){return {on:false,k:1,amp:0,ph:0,load:1,brake:0,rr:0,stand:0,walk:0,loose:0,legs:0,near:0,bank:0,yaw:0,v:0,aoa:0,tired:0,free:0,cd:0,out:0,stall:0,sT:0,sd:1,down:0,ax:0,ay:0,az:0,tx:0,ty:0,tz:0,at:-1};}
function wingsOf(st,j){ // the flight's constants for a clade (player.js playerClade), from derive's: j a juvenile's scale. vs the stall, vg the speed of the flattest glide, m/s
  if(!(st.wingS>0))return null;const S=st.wingS*j*j,b=st.wingB*j,m=st.wingM*j*j*j,A=b*b/S,q=2*m*GRAV/(FLY.rho*S),cl=Math.min(Math.sqrt(FLY.cd0*Math.PI*FLY.e*A),0.8*FLY.cl);
  return {S:S,b:b,m:m,A:A,vs:Math.sqrt(q/FLY.cl),vg:Math.sqrt(q/cl)};}
function flyLaunch(P,C,sea){ // off the water: one gulp out through the funnel, as a flying squid goes (they leave the water at 9–11 m/s); off the ground: every arm at once
  const L=FLY.launch,f=P.fl,u=sea?L.sea:L.land,cy=-Math.sin(P.yaw),cz=-Math.cos(P.yaw),k=1-0.25*f.tired;f.out=0.35;f.cd=L.cd;f.free=L.free;f.k=Math.min(f.k,0.4);f.yaw=P.yaw;P.byaw=P.yaw;
  P.vel.set(cy*u[0]*k,u[1]*k,cz*u[0]*k);P.grounded=false;P.wasGrounded=false;if(sea){P.pulse=1;thump(0.3,300,90,null,1.6,0.4);}else thump(0.2,120,50,null,1.2,0.2);}
function flyStep(P,C,dt,mx,mz,my,hard,still){ // one step in the air: the velocity and the facing (player.js moves it, and takes the ground and the water from there)
  const f=P.fl,W=C.flies,K=FLY,v=P.vel,free=!!FX.freeLook,look=!still&&(!free||mz>0);
  P.heldT=Math.max(0,P.heldT-dt);P.grabT=Math.max(0,P.grabT-dt);if(P.grabT<=0||(P.grab&&!P.grab.alive))P.grab=null;P.rollBias=0;
  const first=!f.on;if(first){f.on=true;f.at=-1;f.bank=0;}
  // the air here: read ten times a second, eased between
  if((f.at-=dt)<=0){const s=f.at<-0.5;airAt(P.pos.x,P.pos.y,P.pos.z,_air);f.tx=_air.x;f.ty=_air.y;f.tz=_air.z;f.at=UPDR.every;if(s){f.ax=f.tx;f.ay=f.ty;f.az=f.tz;}}
  {const e=1-Math.exp(-UPDR.ease*dt);f.ax+=(f.tx-f.ax)*e;f.ay+=(f.ty-f.ay)*e;f.az+=(f.tz-f.az)*e;}
  let ux=v.x-f.ax,uy=v.y-f.ay,uz=v.z-f.az,V=Math.sqrt(ux*ux+uy*uy+uz*uz);f.v=V;
  if(V>0.5){ux/=V;uy/=V;uz/=V;}else{const b=bodyFwd(P,T1);ux=b.x;uy=b.y;uz=b.z;}
  const gam=Math.asin(clamp(uy,-1,1)),hz=Math.max(0.05,Math.sqrt(ux*ux+uz*uz)),psi=ux*ux+uz*uz>1e-6?Math.atan2(-ux,-uz):P.byaw;
  if(first)f.yaw=psi; // the course it holds is its heading through the air, not over the ground
  // the wings: folded by c, drawn in with speed and by looking steeply down, spread to brake or turn
  const dive=!still&&my<0,brake=!still&&mz<0&&!dive,beat=!still&&(my>0||hard)&&!dive,kT=dive||f.down>0?1:brake?0:look&&P.pitch<-0.6&&!beat?clamp((-P.pitch-0.6)*1.4,0,0.7):clamp((V-1.6*W.vg)/45,0,0.45)*(1-Math.min(1,Math.abs(f.bank)))*clamp(1.6-0.5*f.load,0,1); // spread again to pull: the lift's own drag goes by the span squared
  f.k+=(kT-f.k)*(1-Math.exp(-(dive?5:4)*dt));f.brake+=((brake?1:0)-f.brake)*(1-Math.exp(-5*dt));
  const S=W.S*(1-K.tuck[1]*f.k),b=W.b*(1-K.tuck[0]*f.k),q=0.5*K.rho*V*V,clF=lerp(K.cl,K.clB,f.brake)*(1+K.lift*f.amp),vs=W.vs*Math.sqrt(K.cl/clF); // a beating wing meets more air than the body does: more lift, and a slower stall
  // where it wants to go. Hands off it trims itself: level while it has the speed, the nose down to keep off the stall. On the beat the nose comes up as far as the speed over the stall
  // allows. On the look it goes where it is told, can pay for it or not (but a look near level, under some 10° up, it trims as with hands off: only a pull that is meant stalls; v11.372; the person: "to even attempt and fail, like an airplane"): the speed runs out and it stalls
  let yc=f.yaw,gc,bk=null;const bg=beat?K.rise*clamp((V-1.08*vs)/(0.15*vs),-0.5,1):0;
  if(dive)gc=look?Math.min(P.pitch,-0.15):-1.25;else{const trim=Math.min(0,lerp(-0.35,0,Math.max((V-vs)/(W.vg-W.vs),-0.5)));gc=beat?(look?P.pitch:0)+bg:look?lerp(Math.min(P.pitch,trim),P.pitch,smooth(0.12,0.3,P.pitch)):trim;}
  if(look){yc=P.yaw;f.yaw=psi;}
  if(mx&&!still){bk=mx*K.bankK;f.yaw=psi;}
  if(look&&!dive&&f.free<=0&&gc>gam-0.05&&(q*S*clF/W.m<0.97*GRAV*Math.cos(gam)||V<0.7*vs))f.sT+=dt;else f.sT=0;
  if(f.sT>K.stall[0]&&!f.stall){f.stall=1;f.sd=srnd(-1,1)<0?-1:1;thump(0.12,90,40,null,1.2,0.5);}
  if(f.stall&&(V>K.stall[2]*vs||dive))f.stall=0;
  if(f.stall){gc=-K.stall[3];yc=psi;if(bk===null)bk=f.sd*0.45;}
  const clm=f.down>0?0.05:clF*(f.stall?K.stall[1]:1);
  const dg=clamp(K.climb*(gc-gam),-K.climbMax,K.climbMax),dpsi=clamp(K.turn*(dive?0.35:1)*wrapA(yc-psi),-K.turnMax,K.turnMax),push=dive||(look&&gc<gam-0.1);
  const up=Math.max(0,GRAV*Math.cos(gam)+V*dg),lat=-V*hz*hz*dpsi; // m/s²: what the wings must give across the path, up and to the right (hz twice: near the vertical a heading means little)
  const bT=bk!==null?bk:clamp(Math.atan2(lat,Math.max(up,4)),dive?-0.5:-K.bank,dive?0.5:K.bank);{const rr=clamp((bT-f.bank)*K.roll,-3.2,3.2);f.bank+=rr*dt;f.rr+=(clamp(rr*0.6,-1,1)-f.rr)*(1-Math.exp(-9*dt));}
  const cb=Math.cos(f.bank),sb=Math.sin(f.bank),aMax=Math.min(q*S*clm/W.m,K.n*GRAV),aL=Math.min((GRAV*Math.cos(gam)+V*dg)/Math.max(cb,0.35),aMax),L=Math.max(aL,push?-K.push*aMax:0), /* it pushes down only when told to: else over the top of a climb it falls free */ cl=q*S>1e-6?L*W.m/(q*S):0;f.load=L/GRAV;
  // drag; near the water or the ground the lift costs less (the vortices have no room: half at a seventh of the span)
  const hgt=Math.max(0.05,P.pos.y-Math.max(groundAt(P.pos.x,P.pos.z),waveH(P.pos.x,P.pos.z))),ge=(16*hgt/b)*(16*hgt/b),lg=dive?0:Math.max(f.brake,smooth(3.5,1.2,hgt)*smooth(1,-0.5,v.y)*(P.sub>0||waterAt(P)?0:1)),aD=(q*S*(lerp(K.cd0,K.cdT,f.k*f.k)+K.cdB*Math.max(f.brake,f.stall*0.6)+cl*cl/(Math.PI*K.e*b*b/S)*ge/(1+ge)))/W.m;
  f.legs+=(lg-f.legs)*(1-Math.exp(-6*dt));f.near+=(0.7*f.k*f.k-f.near)*(1-Math.exp(-2*dt));f.stand*=Math.exp(-9*dt);f.loose+=((f.stall||f.down>0?1:f.sT>0?0.5:0)-f.loose)*(1-Math.exp(-8*dt));
  // the beat: power over speed, in pulses on the downstroke; hard tires it in seconds, steady in minutes, a glide rests it
  let pw=0;f.free=Math.max(0,f.free-dt);if(f.free>0&&!dive)pw=K.pb;else if(beat){const h=hard&&f.tired<0.98;pw=h?K.pb:K.pw*lerp(1,K.weak,smooth(0.8,1,f.tired));f.tired=Math.min(1,f.tired+dt/(h?K.tireB:K.tire));}
  if(!(pw>0)||f.free>0)f.tired=Math.max(0,f.tired-dt/K.rest);
  const hd=pw>=K.pb*0.9,aT0=pw>0?(hd?K.amp[1]:K.amp[0]):0;f.amp+=(aT0-f.amp)*(1-Math.exp(-4*dt));
  if(f.amp>0.02||pw>0){const p0=f.ph;f.ph=(f.ph+TAU*(hd?K.beat[1]:K.beat[0])*dt)%TAU;if(f.ph<p0&&pw>0)thump(hd?0.12:0.07,130,55,null,1.4,0.5);}else f.ph=0; // 0: the top of the stroke, its whoosh as it starts down
  const aT=Math.min(pw/Math.max(V,4),K.tMax*GRAV)*(1+0.7*Math.sin(f.ph));
  // the sum: along the flow the beat less the drag; across it the lift, up in the path's own plane by cos bank, to the right by sin; the weight, less what the water holds up
  const nx=-ux*uy/hz,ny=hz,nz=-uz*uy/hz,rx=-uz/hz,rz=ux/hz,al=aT-aD,ls=L*(1+0.35*f.amp*Math.sin(f.ph)),lu=ls*cb,lr=ls*sb; // each stroke heaves
  v.x+=(ux*al+nx*lu+rx*lr)*dt;v.y+=(uy*al+ny*lu-GRAV*(1-P.sub))*dt;v.z+=(uz*al+nz*lu+rz*lr)*dt;
  if(P.sub>0&&f.out<=0)v.multiplyScalar(Math.exp(-K.wet*P.sub*dt)); // through a crest
  const vl=v.length();if(vl>K.vMax)v.multiplyScalar(K.vMax/vl);
  // the facing: along the flow, raised by the angle the wing meets it at
  const aT1=clamp(cl/K.cla,-0.15,0.45)*Math.max(0,cb)*(1-0.8*f.k);f.aoa+=(aT1-f.aoa)*(1-Math.exp(-6*dt));
  const y0=P.byaw,p0=P.bpitch,e=1-Math.exp(-12*dt);P.byaw=wrapA(P.byaw+wrapA(psi-P.byaw)*e);P.bpitch=clamp(P.bpitch+(clamp(gam+f.aoa+(f.sT>0||f.stall?0.06*Math.sin(P.pos.x*3+P.pos.z*2.3):0),-PITCH_MAX,PITCH_MAX)-P.bpitch)*e,-PITCH_MAX,PITCH_MAX);
  const dy=wrapA(P.byaw-y0);P.angV=dt>0?Math.sqrt(dy*dy+(P.bpitch-p0)*(P.bpitch-p0))/dt:0;faceQ(P);
  if(mx&&!still)P.yaw+=dy; // circling on a or d the view goes round with it; else the mouse alone turns it
  if(free)P.pitch=clamp(P.pitch,-PITCH_MAX,PITCH_MAX);else{P.yaw=P.byaw+clamp(wrapA(P.yaw-P.byaw),-HEAD_MAX,HEAD_MAX);P.pitch=clamp(P.bpitch+clamp(P.pitch-P.bpitch,-HEAD_MAX,HEAD_MAX),-PITCH_MAX,PITCH_MAX);}}
function flyHit(P,dv){const f=P.fl;if(dv<FLY.crash[0]||f.down>0||P.dead)return;f.down=FLY.crash[1]*clamp(dv/12,0.8,1.8);f.stall=0;P.vel.multiplyScalar(0.35);hurtPlayer(0,null);thump(clamp(dv/22,0.25,0.7),140,38,null,1.4,0.3);} // v11.372: into the ground, a rock or a tree at speed: it tumbles, down for a second or two, unhurt
function waterAt(P){return waveH(P.pos.x,P.pos.z)>groundAt(P.pos.x,P.pos.z);}
function flyRest(P,dt){const f=P.fl,on=P.wasGrounded&&P.sub<0.5&&!P.dead;f.stand+=((on?1:0)-f.stand)*(1-Math.exp(-7*dt));if(on)f.walk=(f.walk+FLY.step*Math.min(P.vel.length(),3)*dt)%TAU;f.rr*=Math.exp(-6*dt);f.loose+=((P.dead?0.6:0)-f.loose)*(1-Math.exp(-3*dt));f.legs*=Math.exp(-5*dt);f.near+=(1-f.near)*(1-Math.exp(-1.6*dt));f.on=false;f.v=0;f.stall=0;f.sT=0;f.k+=(1-f.k)*(1-Math.exp(-6*dt));f.brake=0;f.bank*=Math.exp(-6*dt);f.amp*=Math.exp(-6*dt);f.load+=(1-f.load)*(1-Math.exp(-6*dt));f.aoa=0;f.tired=Math.max(0,f.tired-dt/FLY.rest);} // on the ground or in the water: the wings in, the breath back
function flyStart(P){const C=P.clade;if(!C||!C.flies||P.pos.y<Math.max(groundAt(P.pos.x,P.pos.z),TIDE)+8)return;const v=1.15*C.flies.vg;P.vel.set(-Math.sin(P.yaw)*v,0,-Math.cos(P.yaw)*v);P.fl.k=0;} // put into the world in the air (a new game, a save loaded): gliding, not dropped, its wings out (v11.393: they began folded and opened)
// a new game's start (player.js startSpot): over shallows, FLY_H m up, toward the highest ground within sight, so there is land ahead and a slope to try
const FLY_H=320;
function flyYaw(p){let b=-1e9,y=0;for(let k=0;k<16;k++){const a=k*TAU/16;let h=0;for(let r=600;r<=2400;r+=600)h=Math.max(h,sampleH(p.x-Math.sin(a)*r,p.z-Math.cos(a)*r));if(h>b){b=h;y=a;}}return y;}
function flyLine(P){const f=P.fl;return f.on?'air '+f.v.toFixed(1)+' m/s  climb '+(P.vel.y>=0?'+':'')+P.vel.y.toFixed(1)+' (the air '+(f.ay>=0?'+':'')+f.ay.toFixed(1)+')  '+f.load.toFixed(1)+' g  bank '+(f.bank*180/Math.PI).toFixed(0)+'°  tired '+(f.tired*100).toFixed(0)+'%'+(f.stall?'  STALL':f.down>0?'  tumbled':''):'';} // the readout's line
