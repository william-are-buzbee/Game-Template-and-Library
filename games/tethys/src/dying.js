// dying.js — the player's death, as it is seen (v11.NNN; the person, 2 Jan 2027: "Allow player to actually be visually gulped down when eaten"; "Fix player
// camera during death, where you are visibly still alive after and the fish swims off after biting you")
//
// To v11.511 a death was the screen going black over an animal still swimming: its stroke, its eyes and the mouse's hand on the camera went on, what had killed it lost interest in
// what was no longer prey (playerGone) and left, and the menu came 2.8 s later. Now what is dead is an animal like any other that dies. At the death a creature of the player's own
// build (line.js lineKind) takes its place, in the pose, at the speed and with the limbs it had (dyeBody), and is killed by the world's own rule (creatures_ai.js kill): a body
// limp from that step (eating.js corpseMake), that bleeds, turns over and sinks, is fed on by what killed it and by what smells it, and rots where it comes to lie. Nothing here
// moves it or eats it but that, with one exception: a mouth that can take it whole (combat.js swallows, or a hold that ended in the mouth) has it drawn in, end first, in two to
// four gulps (dyeDraw) — what kill does for any other prey in half a second (eating.js gulpShow), at the length of a thing that is looked at, and with the body itself.
//
// The camera (dyeCam) is nobody's: the mouse turns nothing. It starts from exactly where it was and looks where it looked, and from there comes round to hold the body, drawing
// slowly back, to the side of the line between the body and what is at it, out of the ground, the rock and the animals. Swallowed, it is drawn in to the mouth, the light goes as
// the mouth shuts, and it is outside again: the animal swims on with you in it. player.pos goes with the body (or the one it is in), so what is drawn, lit and streamed is there.
// Space or enter ends it sooner (DYING.key s on at the earliest). Then the menu or the young, as before (player.js die).
const DYING={all:7.6,fade:1.7, // s from the death to what comes after it, the last of them the dark falling
  eaten:3.4,after:4, // sooner, if there is nothing more to see: s from the last of it eaten, and from the mouth shut on it
  key:0.7,cut:0.4, // the key is heard from key s on, and the dark it calls takes cut s
  turn:0.6,gulp:0.7, // a swallow: s the body is turned to go in, and s a gulp takes
  on:60, // m ahead of it that it makes for after
  eyes:[0.3,0.5], // out of first person: s in which the eyes close on it, and in which it is light again from outside. To back out of its own head, past the head of what has it, was to see nothing but flanks
  dark:0.6,hold:0.05,light:0.9, // s the dark takes as the mouth shuts, how long it is whole, and how long it takes to lift
  back:[1.5,0.85,5], // the camera draws back to this many times its own arm, or to the two animals' length between them × the second, and never past the third × the body's own
  side:2, // rad: how far to the side of the line from the body to what is at it the camera comes round, or from where it was, if nothing is
  lip:{great:1.3}, // m the drawn face stands before the mouth's own point, for a kind in which that is more than three quarters of its gape (the great's hood)
  bleed:7}; // s the wound goes on giving into the water
const DYE={on:false,c:null,by:null,whole:false,id:0,go:null,age:0,T:0,falling:false,ph:0,phT:0,n:0,L:0,half:0,zc:0,gp:0,lp:0,wd:1,a0:0,a1:0,bl:0,shut:false,out:false,gh:false,cut:false,work:false,t0:0,h0:0,pt:0,left:false, // t0, h0, pt: the world's clock, its hour and the time played at the death, for the slot's record (save.js slotDeath); left: the page is going, and this is being settled now (dyeLeave); ph: 0 a body in the water, 1 being swallowed, 2 inside; gh: it was looking out of its own eyes, and they are closing: till they have, it is not drawn; cut: the camera is put where it belongs at once
  to:V3(),o:V3(),q:new THREE.Quaternion(),q1:new THREE.Quaternion(),f:V3(),l:V3(),cq:new THREE.Quaternion(),az:0,az0:0,el:0,r:0,r0:0,side:1,cn:0,fresh:false,seen:false,hint:false}; // to: where what swallowed it goes; o, q, q1: the body in the mouth's frame, and turned to go in; f, l: what the camera goes with and looks at; cq: how it looked at the death
function dyeing(){return DYE.on&&player.dead;}
// two bodies of one build: every node, every joint and every limb of the second as it is in the first
function dyeNode(a,b){b.position.copy(a.position);b.quaternion.copy(a.quaternion);b.scale.copy(a.scale);b.visible=a.visible;const n=Math.min(a.children.length,b.children.length);for(let i=0;i<n;i++)dyeNode(a.children[i],b.children[i]);}
function dyePose(P,c){const A=P.b,B=c.b,v=P.g.visible;P.g.visible=true;dyeNode(P.g,c.g);P.g.visible=v;c.g.position.copy(c.pos);
  if(A.rigs&&B.rigs)for(let i=0;i<Math.min(A.rigs.length,B.rigs.length);i++){const ra=A.rigs[i],rb=B.rigs[i];for(let k=0;k<Math.min(ra.chains.length,rb.chains.length);k++){const p=ra.chains[k],q=rb.chains[k];
      for(const j in p){const v=p[j];if(v instanceof Float32Array||v instanceof Float64Array){if(q[j]&&q[j].length===v.length)q[j].set(v);}else if(typeof v==='number'||typeof v==='boolean')q[j]=v;}}}
  c.armsLost=P.armsLost||0;c.rigV=P.rigV?P.rigV.slice():undefined;}
// the death: by is what did it, if anything did, and is still there to eat; act how ('swallowed' a hold that ended in the mouth). True if there is a body to see
function dyeBegin(by,act){const P=player,D=DYE;D.on=false;D.c=null;D.t0=t;D.h0=clockH;D.pt=playT;if(!P.g||!P.b||!P.clade||mode!=='play')return false;const ch=chunkAt(P.pos.x,P.pos.z);if(!ch)return false;
  if(by===P||!by||!by.alive||by.gone||by.pos.distanceTo(P.pos)>BLOOD.near)by=null;if(P.fp)ghostBody(P.g,false);
  const sp=P.clade.spec,c=spawn(ch,lineKind(P.soft?Object.assign({},sp,{coat:softCoat(sp)}):sp),P.pos.clone(),mulberry(7),{ent:-1});if(P.soft){c.b.cover=c.b.cover.map(()=>'skin');c.st.soft=1;}dyePose(P,c);/* killed in the moult, it is as pale and as soft dead as it was, and its valves stay down */c.g.quaternion.copy(P.g.quaternion);c.vel.copy(P.vel);c.sub=P.sub===undefined?1:P.sub;c.bleed=0;setLOD(c,0);c.g.visible=true;c.g.updateMatrix();P.g.visible=false;
  D.on=true;D.c=c;D.by=by;D.whole=!!by&&(act==='swallowed'||cladeOf(by)==='slowbloods'&&swallows(by,P));D.age=0;D.T=DYING.all;D.falling=false;D.ph=0;D.phT=0;D.cn=0;D.half=0;D.gh=D.cut=false;D.fresh=true;D.bl=act||by?DYING.bleed:0;D.shut=D.out=D.work=D.seen=D.hint=false;
  if(D.whole&&act!=='swallowed')P.cause='swallowed by a '+by.kind; // and the menu says what was seen: it may have been the bite that opened it that killed it
  kill(c,by,D.whole);if(P.fp&&!c.gone){D.gh=true;ghostBody(c.g,true);}P.vel.set(0,0,0);return true;}
// how long the body is, and where the middle of it is
function dyeLong(c){const D=DYE,s=c.g.scale.x,H=c.corpse.H,z0=H.z[0]-(H.z[1]-H.z[0])/2,z1=H.z[H.N-1]+(H.z[1]-H.z[0])/2;D.L=(z1-z0)*s;D.half=D.L/2;D.zc=(z0+z1)/2*s;}
// kill's: this one is swallowed here, and slowly (creatures_ai.js). Its place in the mouth's own frame, so it goes with the head that has it
function dyeTake(c,by){const D=DYE;if(!D.on||c!==D.c||!D.whole||!by||!by.g)return false;corpseMake(c,bioMass(c.def),7);dyeLong(c);
  D.gp=gapeOf(by)||by.def.size*0.06;D.wd=Math.max(0.01,widestR(c));D.n=clamp(Math.ceil(D.L/(D.gp*3)),2,4);D.ph=1;D.phT=0;
  mouthOf(by,BP);const u=by.g.quaternion;_q.set(-u.x,-u.y,-u.z,u.w);D.q.copy(_q).multiply(c.g.quaternion);BS.set(0,0,1).applyQuaternion(D.q);D.o.copy(c.g.position).sub(BP).applyQuaternion(_q).addScaledVector(BS,D.zc); // o: its middle
  BW.set(0,0,BS.z<0?-1:1);BQ.setFromUnitVectors(BS,BW);D.q1.copy(BQ).multiply(D.q);D.a0=D.o.z;D.lp=D.gp*0.75;D.a1=D.lp+D.half*0.85;return true;} // whichever end is nearer the throat goes first; one that is half in the mouth already is let out as far as it takes to turn it
// a step of it: turned to lie along the throat, then drawn in gulp by gulp, the mouth opening for each, and what is in narrower; its limbs trail after it
function dyeDraw(h){const D=DYE,c=D.c,by=D.by,T=DYING.turn,G=D.n*DYING.gulp;D.phT+=h;const u=smooth(0,T,D.phT),g=clamp((D.phT-T)/DYING.gulp,0,D.n-1e-4),b=Math.floor(g),fr=g-b,v=D.phT<=T?0:(b+smooth(0.1,0.75,fr))/D.n,last=D.phT>=T+G;
  if(by.gone||!by.g||!by.alive){dyeDrop();return;} // what had it was killed with it in its mouth
  by.vel.multiplyScalar(Math.exp(-1.6*h));by.cool=Math.max(by.cool||0,20);by.st.fed=2;by.st.strike=Math.max(by.st.strike||0,last?0:D.phT<=T?0.9:0.35+0.65*(1-smooth(0.35,0.9,fr)));
  const e=by.g.quaternion;mouthOf(by,BP);_q.copy(D.q).slerp(D.q1,u);BS.set(0,0,1).applyQuaternion(_q);const al=D.a0+(D.a1-D.a0)*u,a=al+(D.lp-D.half*1.1-al)*v;
  BW.set(D.o.x*(1-u),D.o.y*(1-u),a).addScaledVector(BS,-D.zc).applyQuaternion(e);c.pos.copy(BP).add(BW);c.vel.copy(by.vel);c.g.quaternion.copy(e).multiply(_q);c.sub=by.sub===undefined?1:by.sub;
  c.g.position.copy(c.pos);limpFrame(c,h);limpStep(c,h);const w=1-(1-clamp(D.gp*0.6/D.wd,0.5,1))*smooth(0.05,0.55,v);c.b.frame.scale.x=w;c.b.frame.scale.y=w;
  if(c.b.rigs){const w=D.gp*0.4,bx=BP.x,by0=BP.y,bz=BP.z,mx=BM.x,my=BM.y,mz=BM.z;for(const r of c.b.rigs){if(!r.mesh.visible)continue;for(const q of r.chains){const P=q.pts;for(let i=0;i<=q.n*3;i+=3){const x=P[i]-bx,y=P[i+1]-by0,z=P[i+2]-bz,l=x*mx+y*my+z*mz;if(l>=D.lp)continue; // what of a limb is past the lips lies along the throat, not through its side
          const rx=x-mx*l,ry=y-my*l,rz=z-mz*l,d=len3(rx,ry,rz);if(d<=w)continue;const k=w/d;P[i]=bx+mx*l+rx*k;P[i+1]=by0+my*l+ry*k;P[i+2]=bz+mz*l+rz*k;}}}}
  c.g.updateMatrix();if(c.b.rigs)for(const r of c.b.rigs)if(r.mesh.visible)rigSkin(r,c.g.matrix.elements);player.pos.copy(c.pos);
  if(!D.shut&&D.phT>=T+G-DYING.dark){D.shut=true;fadeEl.style.transition='opacity '+DYING.dark+'s';fadeEl.style.opacity='1';}
  if(last){c.g.visible=false;removeCreature(c);D.ph=2;D.phT=0;dyeSoon(DYING.after);BW.set(0,0,1).applyQuaternion(e);D.to.copy(by.pos).addScaledVector(BW,DYING.on);D.to.y=Math.max(by.pos.y,groundAt(D.to.x,D.to.z)+by.def.size);if(D.to.y>-by.def.size)D.to.y=Math.min(by.pos.y,-by.def.size);thump(0.8,58,24,null,0.5,0.22);}} // heard from inside
// eaten where it was held, it would lie in the head of what eats it: the jaws and the arms that have it turn it, the end that is next to them and the rest of it out in the water before them, and keep what is next at the lips
function dyeOffer(h){const D=DYE,c=D.c,by=D.by;if(!by||by.gone||!by.g||!c.corpse||by.state!=='feed'||by.eatB!==c||c.flesh<=0.01)return;if(!D.half)dyeLong(c);
  siteOf(by,c,BS);BW.set(0,0,1).applyQuaternion(c.g.quaternion);T2.copy(BS).sub(c.pos);const e=BW.dot(T2)<0?-1:1,k=1-Math.exp(-2.2*h);mouthOf(by,BP);T2.copy(BS).sub(BP);const on=T2.dot(BM),lp=DYING.lip[by.kind]||(gapeOf(by)||by.def.size*0.06)*0.75;if(T2.lengthSq()>4*(D.half*D.half+lp*lp))return; // e: which end of it is next; on: how far before the mouth that is
  BW.multiplyScalar(-e);if(BW.dot(BM)<0.5){BQ.setFromUnitVectors(BW,BM);_q.set(0,0,0,1).slerp(BQ,k);BQ.copy(_q).multiply(c.g.quaternion);c.g.quaternion.copy(BQ);T2.copy(c.pos).sub(BS).applyQuaternion(_q);c.pos.copy(BS).add(T2);}
  if(on<lp){c.pos.addScaledVector(BM,(lp-on)*k);c.vel.multiplyScalar(1-k);by.vel.multiplyScalar(Math.exp(-10*h));}} // and it stands while it eats
// what had it is dead: it is loose in the water again, a body like any other
function dyeDrop(){const D=DYE,c=D.c;D.ph=0;D.by=null;D.whole=false;c.dead=true;c.flesh=bioMass(c.def);c.deadT=0;carcasses.push(c);}
// each step of the sim while it is seen (step.js)
function dyeStep(h){const D=DYE,P=player;if(!dyeing())return;const c=D.c,by=D.by;D.age+=h;P.vel.set(0,0,0);P.spd=0;P.fovKickT=Math.max(0,(P.fovKickT||0)-h);P.hurtT=Math.max(0,P.hurtT-h);P.jetT=0;P.pulse=0;
  if(D.gh){if(D.age<=h+1e-6){fadeEl.style.transition='opacity '+DYING.eyes[0]+'s';fadeEl.style.opacity='1';}else if(D.age>=DYING.eyes[0]+0.05){D.gh=false;D.cut=D.fresh=true;if(c&&!c.gone)ghostBody(c.g,false);if(!D.shut&&!D.falling){fadeEl.style.transition='opacity '+DYING.eyes[1]+'s';fadeEl.style.opacity='0';}}}
  if(D.ph===1)dyeDraw(h);
  else if(D.ph===2){D.phT+=h;if(by&&!by.gone){P.pos.copy(by.pos);
      if(by.alive&&(by.state==='wander'||by.state==='rest')&&by.def.role==='hunter'&&!by.def.floor&&!by.def.legs){by.state='wander';by.wander.copy(D.to);by.wanderT=Math.max(by.wanderT,1);} // on its way, the way it was going: not round on the one that looks, nor down to sleep where it is
      if(!D.work&&D.phT>DYING.hold+DYING.light*0.6){D.work=true;by.snapT=0.3;by.st.strike=Math.max(by.st.strike||0,0.45);by.st.fed=2;thump(0.35,70,34,by.pos,0.6,0.16);}} // its throat works, once
    if(!D.out&&D.phT>DYING.hold){D.out=true;D.fresh=true;fadeEl.style.transition='opacity '+DYING.light+'s';fadeEl.style.opacity='0';}}
  else if(c&&!c.gone){dyeOffer(h);P.pos.copy(c.pos);if(c.flesh<=0.01&&!D.out){D.out=true;dyeSoon(DYING.eaten);}if(D.bl>0){const k=D.bl/DYING.bleed;D.bl-=h;D.cn-=h;if(D.cn<=0){D.cn=0.1+0.35*(1-k);if(c.sub>0.3)bloodBurst(c.pos,k>0.6?2:1,cladeOf(c),0.7);}}}
  P.sub=c?c.sub:1;P.wet=P.sub>0.5;
  if(D.age>1.4&&!D.falling&&!D.hint){D.hint=true;hintEl.textContent=isTouch?'tap to go on':'space to go on';hintEl.style.opacity='1';}
  if(!D.falling&&D.age>=D.T-DYING.fade)dyeDark(DYING.fade);}
function dyeDark(s){DYE.falling=true;fadeEl.style.transition='opacity '+s+'s';fadeEl.style.opacity='1';hintEl.style.opacity='0';}
function dyeKey(){const D=DYE;if(!dyeing()||D.age<DYING.key||D.T-D.age<DYING.cut+0.05)return false;D.falling=false;dyeSoon(DYING.cut);dyeDark(DYING.cut);return true;}
// it is over s from now, if it was to be later
function dyeSoon(s){const D=DYE;if(D.falling||D.T-D.age<=s)return;D.T=D.age+s;if(D.go)setTimeout(D.go,s*1000);}
// then: what follows once it has been seen, by the sim's own clock (a slow machine sees all of it); in a page whose timers run at once (the tests) it follows at once
function dyeWait(then){const D=DYE,id=++D.id;const go=()=>{if(D.id!==id)return;if(dyeing()&&D.age>0&&D.age<D.T-0.01){setTimeout(go,Math.max(30,(D.T-D.age)*1000));return;}D.id++;D.go=null;dyeEnd();then();};D.go=go;setTimeout(go,(D.on?DYING.all:2.8)*1000);}
// the page is going, or is put out of sight (save.js), with a death still to be seen: what follows it follows now, and is stored. To v11.511 a tab closed within those 2.8 s left the slot as it was before the death; they are 7.6 s now
function dyeLeave(gone){const D=DYE;if(!D.go||!player.dead||!curSave||mode!=='play')return;D.age=D.T;D.left=!!gone;try{D.go();}finally{D.left=false;}}
function dyeEnd(){const D=DYE,P=player;if(!D.on)return;D.on=false;if(D.gh&&D.c&&!D.c.gone)ghostBody(D.c.g,false);D.gh=false;if(D.ph===1&&D.c&&!D.c.gone)removeCreature(D.c);if(P.g){P.g.visible=true;if(P.fp)ghostBody(P.g,true);}fadeEl.style.transition='';hintEl.style.opacity='0';D.hint=false;D.c=null;D.by=null;}
// ---------- the camera ----------
// once a frame (player.js camFrame): from where it was, round and back, or in to the mouth
const DYE_F=V3(),DYE_L=V3();
function dyeCam(dt){if(DYE.gh)return;const D=DYE,P=player,c=D.c,by=D.by&&!D.by.gone&&D.by.g?D.by:null,cam=camera.position,inn=D.ph===2&&!!by,see=inn&&D.out,arm=camArm(P.clade);
  if(inn){mouthOf(by,DYE_F);DYE_L.copy(DYE_F);if(see)DYE_F.copy(by.g.position);}else{DYE_F.copy(c.g.position);DYE_L.copy(DYE_F);if(by){mouthOf(by,BP);const d=BP.distanceTo(DYE_L);if(D.ph===1)DYE_L.lerp(BP,0.6);else if(d<14)DYE_L.lerp(BP,0.3*(1-smooth(7,14,d)));}}
  const Lk=by?lengthOf(by):0,Lc=Math.max(1,c?lengthOf(c):1);
  if(D.fresh){D.fresh=false;
    if(see){const q=by.g.quaternion,y=Math.atan2(2*(q.x*q.z+q.w*q.y),1-2*(q.x*q.x+q.y*q.y)),s=wrapA(D.az-y)<0?-1:1;D.side=s;D.az=y+s*1.9;D.el=0.22;D.r=Lk*0.95+1.6;D.f.copy(DYE_F);D.l.copy(DYE_F);} // outside again: beside it and a little behind, on the side it was seen from
    else{D.f.copy(DYE_F);D.l.copy(DYE_L);BS.copy(cam).sub(DYE_F);D.r=D.r0=Math.max(0.3,BS.length());D.az=D.az0=Math.atan2(BS.x,BS.z);D.el=Math.asin(clamp(BS.y/D.r,-1,1));D.cq.copy(camera.quaternion);if(by){BW.copy(by.g.position).sub(DYE_F);D.side=wrapA(D.az-Math.atan2(BW.x,BW.z))<0?-1:1;}}}
  const on=smooth(0,1.5,D.age),kf=1-Math.exp(-7*dt);D.f.lerp(DYE_F,see?1-Math.exp(-1.1*dt*(1-smooth(0.3,2.2,D.phT))):kf);D.l.lerp(DYE_L,see?1-Math.exp(-5*dt):kf);
  if(!see){let ta=D.az,te=by?0.18:0.3,tr;
    if(D.ph>0&&by){mouthOf(by,BP);ta=Math.atan2(BM.x,BM.z)+D.side*0.95;te=0.16;tr=Math.max(1.5,D.gp*3.2+D.L*(D.phT>DYING.turn||inn?0.55:0.95));}
    else{tr=Math.max(arm*DYING.back[0],by?(Lk*0.6+Lc)*DYING.back[1]:0);tr=Math.min(tr,Math.max(arm*1.2,Lc*DYING.back[2]));if(by){BW.copy(by.g.position).sub(DYE_F);if(BW.x*BW.x+BW.z*BW.z>0.05)ta=Math.atan2(BW.x,BW.z)+D.side*DYING.side;}else ta=D.az0+D.side*DYING.side;}
    const k=(1-Math.exp(-(D.ph>0?2.6:0.55)*dt))*on;D.az+=wrapA(ta-D.az)*(1-Math.exp(-(D.ph>0?2:by?0.9:0.4)*dt))*on;D.el+=(te-D.el)*k;D.r+=(tr-D.r)*k;if(D.cut){D.az=ta;D.el=te;D.r=tr;}}
  const ce=Math.cos(D.el);T2.set(D.f.x+D.r*Math.sin(D.az)*ce,D.f.y+D.r*Math.sin(D.el),D.f.z+D.r*Math.cos(D.az)*ce);
  if(see){BW.copy(T2).sub(by.g.position);const d=BW.length(),m=Lk*0.7+1;if(d<m&&d>0.01)T2.addScaledVector(BW,(m-d)/d);} // should it come round, it is given room
  {const g=floorAt(T2.x,T2.z,T2.y)+0.8;if(T2.y<g)T2.y=g;}solidPush(T2,0.6,null,null,true);camClear(T2);
  if(D.cut||see&&!D.seen){D.seen=see;cam.copy(T2);}else cam.lerp(T2,1-Math.exp(-9*dt));{const g=floorAt(cam.x,cam.z,cam.y)+0.5;if(cam.y<g)cam.y=g;}camClear(cam);
  if(D.l.distanceTo(cam)>0.01){_m.lookAt(cam,D.l,UP);_q.setFromRotationMatrix(_m);if(D.cut)D.cq.copy(_q);if(see)camera.quaternion.copy(_q);else camera.quaternion.copy(D.cq).slerp(_q,smooth(0,D.ph>0?0.9:1.5,D.age));}
  D.cut=false;camSide(P,T2,dt);applyCam();plight.position.copy(D.f);plight.position.y+=1;camNearSet(CAM_NEAR.min);}
