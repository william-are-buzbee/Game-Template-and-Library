// creative.js — creative mode (v11.376; BACKLOG B; the person, 22 Dec 2026: "a fully functional debug AND player friendly mode for goofing off"): a switch in any game,
// not a mode chosen at the start; on, the save is marked creative for good (save.js `creative`, the list says so). `g` opens its panel. What it holds:
//   play, fly, camera — play is the animal as it is; fly goes where you look with w a s d, space and c up and down, through anything but the ground, the wheel the speed;
//     camera leaves the animal where it stands and flies the eye alone (back to it when it ends, or the animal brought to the eye);
//   go to — the floor, the water line, the clouds, over them, or a height typed in metres over the sea; and a click on the map (n), which in any other game goes nowhere.
//     Both cross the world in sight, up, over and down (crvGo; the person: "it should move you across the world so you don't get a black screen"), nothing cut to black;
//   time, the sky's rare things, the animals by their pictures — put one here, or be one;
//   unhurt (nothing wounds you, starves you or ends the line; on by default) and unseen (no animal minds you).
// While you fly, look through the camera or travel no animal sees you or touches you (crvGhost, player.js playerGone). The console's tp, at, hover and skip are as they were, in any game.
const CRV={on:false,open:false,page:'main',sure:false,mv:'',back:'',spd:20,unhurt:true,unseen:false,still:false,vx:0,vy:0,vz:0,lx:NaN,ly:0,lz:0,px:0,py:0,pz:0,byaw:0,made:[],go:null,fill:false,note:'',noteT:0,key:'',drawn:''}; // mv: '' play, 'fly', 'cam', 'go' (on the way); back: what it goes back to when the camera or the way ends; v: the flight's velocity; l: the body as last drawn (the camera's ride); p, byaw: where the camera left the animal; made: the animals put here; fill: after a trip, the horizon's land stands in for the far regions not yet built (v11.380, horizon.js HZ_FILL)
// spd m/s: least, most, a wheel's notch; hard: shift's share more; ease 1/s; top m: the highest it goes; put: the most animals put here at once, school: of a schooling kind at a click; over: m over the clouds' tops; dive: the deepest a click on the map leaves an animal
const CRV_K={spd:[2,500],notch:1.25,hard:3,ease:6,top:12000,put:80,school:12,over:350,dive:25};
// the way (crvGo): T s: base, per doubling of the distance (km), least, most; up: the height it climbs over the higher end, a share of the distance [share, least, most] m; clear m over the highest ground on the line; look: the pitch at the top;
// short m: under this it only slides across; load: the share of the way at which the world under the end starts to stream in; hold: the share it waits at for its nine cells, wait s at most; ms a frame for the cells on the way
const CRV_GO={T:[2.6,1.15,3,10],up:[0.22,60,5200],clear:250,look:-0.42,short:150,load:0.25,hold:0.74,wait:5,ms:10};
const crvEl=document.getElementById('crv');
function crvGhost(){return CRV.unseen||CRV.mv!=='';}
function crvSafe(){return CRV.on&&CRV.unhurt;}
function crvReset(){CRV.on=false;CRV.mv='';CRV.back='';CRV.go=null;CRV.still=false;CRV.unhurt=true;CRV.unseen=false;CRV.sure=false;CRV.made.length=0;CRV.page='main';CRV.lx=NaN;} // a game starting or loading (save.js)
function crvOut(){return CRV.on?{fly:(CRV.mv==='cam'||CRV.mv==='go'?CRV.back:CRV.mv)==='fly',unhurt:CRV.unhurt,unseen:CRV.unseen}:null;} // for the save
function crvIn(o){crvReset();if(!o||typeof o!=='object')return;CRV.on=true;CRV.unhurt=o.unhurt!==false;CRV.unseen=!!o.unseen;if(o.fly)crvMode('fly');} // from it, the player in the world already
function crvPos(P){const g=CRV.go;return CRV.mv==='cam'||g&&g.cam?_crvP.set(CRV.px,CRV.py,CRV.pz):g?_crvP.set(g.x1,g.y1,g.z1):P.pos;} // where the animal is, whatever the eye does (the save's)
const _crvP=V3(0,0,0),_crvF=V3(0,0,0);
function crvSay(s){CRV.note=s||'';CRV.noteT=6;const el=document.getElementById('crvnote');if(el)el.textContent=CRV.note;}
function crvHint(s){hintEl.textContent=s;hintEl.style.opacity='1';setTimeout(()=>{if(hintEl.textContent===s)hintEl.style.opacity='0';},2500);}
// ---------- moving ----------
function crvMode(m){const P=player,was=CRV.mv;if(mode!=='play'||!P.g||P.dead||was==='go'||m===was)return;
  if(was==='cam'){const far=P.pos.distanceTo(_crvP.set(CRV.px,CRV.py,CRV.pz))>120;P.pos.copy(_crvP);P.byaw=CRV.byaw;P.g.position.copy(P.pos);if(far){cellsAround();CRV.mv='';camFrame(1);}CRV.still=false;} // back to the animal: across the world, the camera at its place at once
  if(m!==''){releaseAll(P);P.hold=null;TP_HOLD=NaN;for(const c of creatures)if(c.target===P)dropTarget(c);if(!was){CRV.vx=P.vel.x;CRV.vy=P.vel.y;CRV.vz=P.vel.z;}}
  if(m==='cam'){if(P.fp)toggleFP();CRV.back=was;CRV.px=P.pos.x;CRV.py=P.pos.y;CRV.pz=P.pos.z;CRV.byaw=P.byaw;CRV.vx=CRV.vy=CRV.vz=0;P.vel.set(0,0,0);P.bpitch=0;faceQ(P);P.pos.copy(camera.position);{const q=T1.set(0,0,-1).applyQuaternion(camera.quaternion);P.pitch=Math.asin(clamp(q.y,-1,1));}} // the look as it was, undipped
  CRV.mv=m;CRV.lx=NaN;if(m===''&&P.clade.flies)flyStart(P);
  if(document.body&&document.body.classList)document.body.classList.toggle('crvcam',m==='cam');crvDraw();}
function crvStop(){abvStop();if(CRV.mv==='')return;const P=player;if(CRV.mv==='cam'||CRV.go){const p=crvPos(P);P.pos.copy(p);if(P.g)P.g.position.copy(P.pos);}CRV.mv='';CRV.go=null;CRV.still=false;if(document.body&&document.body.classList)document.body.classList.remove('crvcam');crvDraw();} // at once, wherever it was: a death, the menu, the console's at() and tp()
function crvBring(){const P=player;if(CRV.mv!=='cam')return;T1.set(0,0,-1).applyQuaternion(camera.quaternion);const d=2+P.clade.size*2.5,x=worldX(camera.position.x+T1.x*d,25),z=worldZ(camera.position.z+T1.z*d,25);CRV.px=x;CRV.pz=z;CRV.py=Math.max(camera.position.y+T1.y*d,groundAt(x,z)+crvClear(P));CRV.byaw=wrapA(P.yaw+Math.PI/2);P.byaw=CRV.byaw;faceQ(P);P.g.position.copy(crvPos(P));} // the animal in front of the eye, side on
function crvClear(P){return Math.max(0.5,P.clade.size*0.4);}
function crvKeep(P){P.hunger=0;P.starveT=0;P.oxyD=0;P.chokeT=0;P.blood=0;P.bleed=0;P.eaten=0;if(P.wounds)P.wounds=null;P.paraT=0;P.stungT=0;P.sickT=0;} // unhurt, every step
function crvWish(out){const P=player,cp=Math.cos(P.pitch),sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);let f=(keys.KeyW?1:0)-(keys.KeyS?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),u=(keys.Space?1:0)-(keys.KeyC?1:0);if(touchL){f+=touchL.mz;r+=touchL.mx;}
  out.set(-sy*cp*f+cy*r,Math.sin(P.pitch)*f+u,-cy*cp*f-sy*r);const l=out.length();if(l>1)out.multiplyScalar(1/l);return out.multiplyScalar(CRV.spd*(keys.ShiftLeft||keys.ShiftRight?CRV_K.hard:1));} // where the keys ask to go, m/s
function crvEase(dt){const w=crvWish(_crvF),e=1-Math.exp(-CRV_K.ease*dt);CRV.vx+=(w.x-CRV.vx)*e;CRV.vy+=(w.y-CRV.vy)*e;CRV.vz+=(w.z-CRV.vz)*e;}
function crvStep(dt){ // the player's step while it flies, or while the eye is away from it (player.js updatePlayer)
  const P=player,C=P.clade;P.withdrawn=false;P.shut=false;P.sprint=false;P.hopT=0;P.rollBias=0;P.grounded=false;P.wasGrounded=false;P.onPad=null;P.landV=0;P.hitRk=0;P.hitFl=0;P.grab=null;P.heldT=0;P.swT=0;
  if(CRV.mv==='fly'){crvEase(dt);const p=P.pos;p.x=worldX(p.x+CRV.vx*dt,25);p.z=worldZ(p.z+CRV.vz*dt,25);p.y+=CRV.vy*dt;const g=groundAt(p.x,p.z)+crvClear(P);if(p.y<g){p.y=g;CRV.vy=Math.max(0,CRV.vy);}if(p.y>CRV_K.top)p.y=CRV_K.top;
    P.pitch=clamp(P.pitch,-PITCH_MAX,PITCH_MAX);const v=Math.sqrt(CRV.vx*CRV.vx+CRV.vy*CRV.vy+CRV.vz*CRV.vz),y0=P.byaw,p0=P.bpitch;
    if(v>0.5){const e=1-Math.exp(-5*dt),h=Math.sqrt(CRV.vx*CRV.vx+CRV.vz*CRV.vz);if(h>0.3)P.byaw=wrapA(P.byaw+wrapA(Math.atan2(-CRV.vx,-CRV.vz)-P.byaw)*e);P.bpitch+=(clamp(Math.atan2(CRV.vy,h),-1.2,1.2)-P.bpitch)*e;}else P.bpitch*=Math.exp(-2*dt);
    const k=Math.min(1,1.5*C.speed/Math.max(v,1e-6));P.vel.set(CRV.vx*k,CRV.vy*k,CRV.vz*k); // the rest of the game (the body's beat, the plants, the sound) is told a speed the animal has
    const dy=wrapA(P.byaw-y0);P.angV=dt>0?Math.sqrt(dy*dy+(P.bpitch-p0)*(P.bpitch-p0))/dt:0;}
  else{P.vel.set(0,0,0);P.angV=0;}
  const b=crvPos(P),R=C.flies?0.35:0.9;P.sub=clamp((waveH(b.x,b.z)-(b.y-R))/(2*R),0,1);P.wet=P.sub>0.5;
  if(C.flies){const f=P.fl,air=CRV.mv==='fly'&&P.sub<0.5,e=1-Math.exp(-4*dt);f.on=false;f.stall=0;f.sT=0;f.down=0;f.brake=0;f.load=1;f.aoa=0;f.bank*=1-e;f.k+=((air?0:1)-f.k)*e;f.amp+=((air?0.4:0)-f.amp)*e;f.ph=air?(f.ph+TAU*1.6*dt)%TAU:0;}
  faceQ(P);P.g.position.copy(b);P.g.updateMatrix();worldShapes(P);}
// the camera by itself, a frame at a time (player.js camFrame): the eye moves, and the world streams round it (player.pos is the eye's while it is out)
function crvLookQ(yaw,pit){const cp=Math.cos(pit),sp=Math.sin(pit),cy=Math.cos(yaw),sy=Math.sin(yaw);T1.set(-sy*cp,sp,-cy*cp);T4.set(sp*sy,cp,sp*cy);T2.copy(camera.position).add(T1);_m.lookAt(camera.position,T2,T4);camera.quaternion.setFromRotationMatrix(_m);} // T1 left as the look
function crvCam(dt){const P=player,c=camera.position;crvEase(dt);c.x=worldX(c.x+CRV.vx*dt,25);c.z=worldZ(c.z+CRV.vz*dt,25);c.y=clamp(c.y+CRV.vy*dt,groundAt(c.x,c.z)+0.6,CRV_K.top);P.pitch=clamp(P.pitch,-PITCH_MAX,PITCH_MAX);
  P.pos.copy(c);camSide(P,c,dt);applyCam();crvLookQ(P.yaw,P.pitch);plight.position.set(CRV.px,CRV.py+1,CRV.pz);camNearSet(camNearFor(P,T1));}
// ---------- the way there ----------
function crvReady(x,z){const ci=cellOf(x),cj=cellOf(z);for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)if(gridIn(ci+di,cj+dj)&&!chunks.has(ckey(ci+di,cj+dj)))return false;return true;}
function crvEnd(x,y,z,yaw,pit,cam,o){if(cam||player.fp)return o.set(x,y,z);const C=player.clade,arm=camArm(C),cp=Math.cos(pit);o.set(x+Math.sin(yaw)*cp*arm,y-Math.sin(pit)*arm+arm*CAM_LIFT,z+Math.cos(yaw)*cp*arm);o.y=Math.max(o.y,groundAt(o.x,o.z)+1);return o;} // where the camera stands when the animal (or the eye) is at x, y, z
function crvGo(x,y,z,after,look){ // to x, y, z in sight, then `after` ('' or 'fly'; the camera, when it is out, goes alone); look [yaw, pitch]: how it ends, else the way it came
  const P=player,C=P.clade;if(mode!=='play'||!P.g||P.dead||CRV.mv==='go')return false;const cam=CRV.mv==='cam';x=worldX(+x,30);z=worldZ(+z,30);y=clamp(+y,sampleH(x,z)+(cam?1.5:crvClear(P)),CRV_K.top);
  const c=camera.position,D=Math.hypot(x-c.x,z-c.z),K=CRV_GO,far=D>K.short,yaw=look?look[0]:far?Math.atan2(-(x-c.x),-(z-c.z)):P.yaw,pit=look?look[1]:far?-0.12:P.pitch,wy=far?Math.atan2(-(x-c.x),-(z-c.z)):yaw,dy=Math.abs(y-c.y);
  crvEnd(x,y,z,yaw,pit,cam,_crvF);let top=Math.max(c.y,_crvF.y);if(far){let g=-1e9;for(let k=0;k<=40;k++)g=Math.max(g,sampleH(lerp(c.x,x,k/40),lerp(c.z,z,k/40)));top=Math.min(CRV_K.top+2000,Math.max(top+clamp(D*K.up[0],K.up[1],K.up[2]),g+K.clear));}
  if(!cam){releaseAll(P);P.hold=null;for(const q of creatures)if(q.target===P)dropTarget(q);}TP_HOLD=NaN;
  CRV.go={x0:c.x,y0:c.y,z0:c.z,x1:x,y1:y,z1:z,ex:_crvF.x,ey:_crvF.y,ez:_crvF.z,yaw0:P.yaw,pit0:P.pitch,yawM:wy,yaw1:yaw,pit1:pit,top:top,far:far,s:0,T:far?clamp(K.T[0]+K.T[1]*Math.log2(1+D/1000),K.T[2],K.T[3]):clamp(0.8+dy/900,0.9,2.6),wait:0,cam:cam,after:after||'',from:null};
  CRV.back=cam?CRV.back:after||'';CRV.mv='go';CRV.fill=CRV.fill||far;CRV.vx=CRV.vy=CRV.vz=0;P.vel.set(0,0,0);return true;}
function crvFarMs(){if(!CRV.go&&farPending()===0)CRV.fill=false;return !CRV.go?5:cellsPending()?1:9;} // v11.380: the far regions' share of a frame round a trip: the near cells first, then most of it, then a little till they stand
function crvTravel(dt){const P=player,G=CRV.go,K=CRV_GO,c=camera.position;if(!G)return;let v=dt/G.T;const F=G.from&&G.from.s<1?G.from:null;if(ABV.ck)ABV.ck=ABV.ck<0.002?0:ABV.ck*Math.exp(-4*dt);if(F){F.s=Math.min(1,F.s+dt/F.T);if(F.s<1)v=0;} // from the view above: the eye first comes to rest behind the animal, and only then is it picked up: seen here, then moved (above.js abvGo)
  if(G.far&&G.s>K.hold&&G.wait<K.wait&&!crvReady(G.x1,G.z1)){v*=0.12;G.wait+=dt;} // the world under the end is not all there: slower, a while
  G.s=Math.min(1,G.s+v);const s=G.s,q=clamp((s-0.05)/0.9,0,1),h=q*q*q*(q*(q*6-15)+10),e=smooth(0,1,s);
  if(G.far){const up=smooth(0,0.34,s),dn=smooth(0.5,1,s);c.set(lerp(G.x0,G.ex,h),s<0.5?lerp(G.y0,G.top,up):lerp(G.top,G.ey,dn),lerp(G.z0,G.ez,h));P.yaw=wrapA(G.yaw0+wrapA(G.yawM-G.yaw0)*smooth(0,0.22,s)+wrapA(G.yaw1-G.yawM)*smooth(0.62,1,s));P.pitch=lerp(lerp(G.pit0,K.look,smooth(0.02,0.35,s)),G.pit1,smooth(0.6,1,s));}
  else{c.set(lerp(G.x0,G.ex,e),lerp(G.y0,G.ey,e),lerp(G.z0,G.ez,e));P.yaw=wrapA(G.yaw0+wrapA(G.yaw1-G.yaw0)*e);P.pitch=lerp(G.pit0,G.pit1,e);}
  if(s<1){const g=groundAt(c.x,c.z)+0.8;if(c.y<g)c.y=g;}
  if(G.far&&s>K.load||!G.far)P.pos.set(G.x1,c.y,G.z1);else P.pos.set(c.x,c.y,c.z);
  const dip=G.cam||P.fp?0:camDip(P.clade);if(!F)camSide(P,c,dt);applyCam();crvLookQ(P.yaw,P.pitch-dip);let lx=T1.x,ly=T1.y,lz=T1.z;
  if(!G.cam){const C=P.clade,arm=P.fp?0:camArm(C),cp=Math.cos(P.pitch),b=P.g.position;b.set(c.x-Math.sin(P.yaw)*cp*arm,c.y+Math.sin(P.pitch)*arm-(P.fp?0:arm*CAM_LIFT),c.z-Math.cos(P.yaw)*cp*arm);P.byaw=P.yaw;P.bpitch=0.4*P.pitch;faceQ(P);P.g.updateMatrix();plight.position.set(b.x,b.y+1,b.z);} // the animal goes with you, where the camera has it
  if(F){abvFrom(F,c);camSide(P,c,dt);crvLookQ(wrapA(F.yaw+wrapA(P.yaw-F.yaw)*smooth(0.1,0.85,F.s)),lerp(F.pit,P.pitch-dip,smooth(0.35,1,F.s)));lx=T1.x;ly=T1.y;lz=T1.z;}
  T1.set(lx,ly,lz);camNearSet(camNearFor(P,T1));if(s>=1)crvArrive();}
function crvArrive(){const P=player,G=CRV.go;if(!G)return;P.pos.set(G.x1,G.y1,G.z1);if(!crvReady(G.x1,G.z1))cellsAround();CRV.go=null;CRV.lx=NaN;
  if(G.cam){P.pos.copy(camera.position);CRV.mv='cam';}else{P.pos.y=Math.max(P.pos.y,groundAt(P.pos.x,P.pos.z)+crvClear(P));P.g.position.copy(P.pos);CRV.mv=G.after;P.wasGrounded=true;P.wet=waveH(P.pos.x,P.pos.z)>P.pos.y;if(!G.after&&P.clade.flies)flyStart(P);}crvDraw();}
function crvMapY(x,z){const P=player,g=sampleH(x,z),up=CRV.mv!==''; // the map's click: at the height you are flying at, or for an animal that is not, where it can live
  return up?Math.max(CRV.mv==='cam'?camera.position.y:P.pos.y,g+15):P.clade.flies?Math.max(g,TIDE)+120:g<TIDE-3?clamp(g+10,TIDE-CRV_K.dive,TIDE-1.5):g+2;}
function crvMapGo(x,z){return crvGo(x,crvMapY(x,z),z,CRV.mv==='fly'?'fly':'');}
function crvHeight(w){const P=player,eye=CRV.mv==='cam'?camera.position:P.pos,x=eye.x,z=eye.z,g=groundAt(x,z),base=cldBaseAt(x,z),y=w==='bottom'?g+2+crvClear(P):w==='water'?TIDE:w==='clouds'?base+60:w==='over'?base+CLOUD_T*(WX.deep||1)+CRV_K.over:+w;
  if(!isFinite(y))return;const yy=clamp(y,g+crvClear(P),CRV_K.top),air=yy>Math.max(g,TIDE)+3;crvGo(x,yy,z,CRV.mv==='fly'||(air&&!P.clade.flies)?'fly':'');
  if(y<g)crvSay('the ground here is at '+Math.round(g)+' m');}
// ---------- the clock and the sky ----------
function crvSkip(h){if(!(h>0))return;const s=h/CLOCK_RATE,L=lineCur();t+=s;clockH=t*CLOCK_RATE;TIDE=tideAt(clockH);eyeSnap=true;hazeSnap=true;if(L){L.born+=s;L.grown+=s;if(L.hardAt)L.hardAt+=s;}} // the clock on by h game hours; the animal you are is not older for it
function crvSun(h){return skyDir(sunHA(h),_crvF,sunDec(h)).y;}
function crvWhen(w){let b=-1,bv=w==='noon'?-2:2,y0=crvSun(clockH+0.2);for(let d=0.25;d<=DAY_H+0.25;d+=0.05){const y=crvSun(clockH+d);if(w==='dawn'&&y0<0.02&&y>=0.02||w==='dusk'&&y0>0.05&&y<=0.05)return d;if(w==='noon'?y>bv:w==='midnight'&&y<bv){bv=y;b=d;}y0=y;}return b;} // game hours to the next one
function crvSky(w){let s;if(w==='milky'){const n=milkyNext();if(!n)s='none in 400 days';else{crvSkip(n.d*DAY_H);s=n.d.toFixed(0)+' days on: midnight, and a milky sea over the rich water';}}else s=window.cloud(w);crvSay(s);}
// ---------- the home screen's views ----------
// The person (22 Dec 2026): "tethys home screen might be underwater, might be in a forest, might be a sunset, might be a 500m or a 3000m view". crvView flies the camera to a first framing of one,
// from where it is moved by hand; `keep` puts the view and its hour with the others, on this computer (localStorage tethys.home), and the title screen then opens on them in turn (main.js bootSlot).
// None kept (v11.377; the person, 23 Dec 2026: "It should indeed rotate"), it turns through HOME_OWN and the place you last left. To v11.376 it was always the last place
const HOME={key:'tethys.home',max:12,find:[400,30000]}; // the most kept; m: the search's step and reach
// the game's own, chosen by eye at the hour each is best: x, y over the sea or up over the ground, z, yaw, pitch, h. The world is generated, so one that a change of it spoils is found again (test/creative.js holds
// each clear of the ground, in the water or out of it, by day or at dusk as its word says). Five, the person's words: underwater, a forest, a sunset, 500 m, 3,000 m
const HOME_OWN=[{w:'under',x:-2514,up:17,z:13094,yaw:1.2,pitch:0.3,h:4},{w:'3000',x:2006,y:3000,z:8000,yaw:0.6,pitch:-0.18,h:10.4},{w:'wood',x:-3569,up:2.5,z:-7160,yaw:4.5,pitch:0.12,h:9},{w:'500',x:57000,y:500,z:-11000,yaw:1.12,pitch:-0.14,h:5},{w:'dusk',x:9000,y:30,z:2000,yaw:1.57,pitch:0.03,h:11.3}];
function homeOwn(o){const c=Math.cos(o.pitch);return {p:[o.x,o.up===undefined?o.y:sampleH(o.x,o.z)+o.up,o.z],d:[-Math.sin(o.yaw)*c,Math.sin(o.pitch),-Math.cos(o.yaw)*c],h:o.h};}
const HOME_DAY=4; // the founders are picked by day, whatever the view's hour (pick.js)
function homeList(){try{const ls=window.localStorage,L=ls&&JSON.parse(ls.getItem(HOME.key)||'[]');return Array.isArray(L)?L.filter(o=>o&&Array.isArray(o.p)&&Array.isArray(o.d)&&o.p.length===3&&o.d.length===3&&o.p.concat(o.d,[o.h]).every(v=>typeof v==='number'&&isFinite(v))&&inWorld(o.p[0],o.p[2],0)&&o.h>=0):[];}catch(e){return [];}}
function homeWrite(L){try{const ls=window.localStorage;if(!ls)return false;ls.setItem(HOME.key,JSON.stringify(L));return true;}catch(e){return false;}}
function homeKeep(){if(CRV.mv!=='cam')return;const L=homeList(),s=camNow();if(L.length>=HOME.max){crvSay('it holds '+HOME.max+': forget them first');return;}L.push({p:s.p.map(r3),d:s.d.map(r3),h:r3(clockH)});crvSay(homeWrite(L)?'kept: the home screen opens on '+(L.length>1?'one of these '+L.length+' in turn':'this'):'this browser keeps nothing');}
function homeNext(){if(window.__noHome)return null;let L=homeList(),i=0;if(!L.length)L=HOME_OWN.map(homeOwn);const n=L.length;try{const s=window.localStorage.getItem(HOME.key+'.i'),was=s===null?-1:(+s||0)%n;i=was<0||n<2?Math.floor(Math.random()*n):(was+1+Math.floor(Math.random()*(n-1)))%n;window.localStorage.setItem(HOME.key+'.i',String(i));}catch(e){}return L[i];} // the title screen's in a tab not played in yet, at random and never the same twice running (v11.388; the person, 24 Dec 2026: where you last were belongs to the visit, "if you delete the page and re-load it, it should begin to show the random assortment"; to v11.387 in turn, your last place one of them). __noHome: the benches', which stand at the sea shot (test/benchpage.js)
function homeClock(h){t=h/CLOCK_RATE;clockH=h;TIDE=tideAt(clockH);hazeSnap=true;eyeSnap=true;}
function homeShow(o){menu.home=o;homeClock(o.h);menuCam(o);} // main.js bootSlot: no slot's world under it, its own hour
function crvFind(ok){const c=camera.position;for(let r=0;r<=HOME.find[1];r+=HOME.find[0]){const n=r?Math.ceil(TAU*r/HOME.find[0]/1.5):1;for(let k=0;k<n;k++){const a=TAU*k/n,x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;if(inWorld(x,z,200)&&ok(x,z))return [x,z];}}return null;} // the nearest place that will do
function crvUp(x,z){const e=30;return Math.atan2(-(sampleH(x+e,z)-sampleH(x-e,z)),-(sampleH(x,z+e)-sampleH(x,z-e)));} // the yaw that looks up the slope
function crvLand(x,z){let b=null,bd=1e18;for(const R of ISLANDS){if(!R.land)continue;const d=Math.hypot(R.x-x,R.z-z);if(d<bd){bd=d;b=R;}}return b?Math.atan2(-(b.x-x),-(b.z-z)):player.yaw;} // toward the nearest island
function crvView(w){if(CRV.mv==='go')return;if(CRV.mv!=='cam')crvMode('cam');const c=camera.position;let p=[c.x,c.z],y=+w,look=null;
  if(w==='under'){p=crvFind((x,z)=>{const h=sampleH(x,z);return h<-9&&h>-16;});if(p){y=sampleH(p[0],p[1])+3;look=[crvUp(p[0],p[1]),0.08];}}
  else if(w==='wood'){const F=new Float32Array(NF),W=new Float32Array(4);p=crvFind((x,z)=>{const h=sample(x,z,F).h;return h>25&&woodAt(x,z,h,0.1,F,W,0)>0.75;});if(p){y=sampleH(p[0],p[1])+2.2;look=[crvUp(p[0],p[1])+Math.PI/2,0.1];}}
  else if(w==='dusk'){const h=clockH+crvWhen('dusk'),s=skyDir(sunHA(h),_crvF,sunDec(h)),l=Math.hypot(s.x,s.z)||1,sx=s.x/l,sz=s.z/l,far=[0,150,400,900,1800,3500,6000,9000];p=crvFind((x,z)=>far.every(d=>sampleH(x+sx*d,z+sz*d)<-6));if(p){y=TIDE+4;look=[Math.atan2(-sx,-sz),0.05];}} // open sea all the way to the sun
  else look=[crvLand(c.x,c.z),y>1000?-0.2:-0.16];
  if(!p||!look){crvSay('none within '+HOME.find[1]/1000+' km');return;}
  crvSkip(crvWhen(w==='dusk'?'dusk':'noon'));crvGo(p[0],y,p[1],'',look);}
// ---------- the animals ----------
function crvList(be){return ROSTER.filter(r=>SPECS[r.id]&&DEFS[r.id]&&(be?r.clade!=='drifters':r.id!=='soarer'));} // the drifters are not played (menu.js founderList); the flyer does not fly by itself yet (creatures_defs.js)
function crvMade(){let n=0;for(let i=CRV.made.length-1;i>=0;i--){if(CRV.made[i].alive&&!CRV.made[i].gone)n++;else CRV.made.splice(i,1);}return n;}
function crvPut(id){ // one of them (a schooling kind: a school) ahead of you, clear of the ground and in the water if it needs it. Outside the ledger: gone with its cell, never saved
  const P=player,d=DEFS[id],r=ROSTER.find(q=>q.id===id);if(mode!=='play'||!d||!P.g||CRV.mv==='go')return null;const boid=d.role==='boid',n=boid?CRV_K.school:1;if(crvMade()+n>CRV_K.put){crvSay('that is as many as it holds: clear them first');return null;}
  const cam=CRV.mv==='cam',o=cam?camera.position:P.pos,cp=Math.cos(P.pitch),m=(cam?3:P.clade.size+2)+d.size*2.4+2,x=worldX(o.x-Math.sin(P.yaw)*cp*m,25),z=worldZ(o.z-Math.cos(P.yaw)*cp*m,25),ch=chunkAt(x,z);if(!ch){crvSay('the ground there is still loading');return null;}
  const g=groundAt(x,z),wl=waveH(x,z),cl=bodyClear(d),low=g+cl+0.05,sail=d.role==='sail',floor=!!(d.floor||r&&r.floor||d.legs);let y=clamp(o.y+Math.sin(P.pitch)*m,low,Math.max(low,wl-d.size*0.6-0.4));
  if(wl-g<(floor?0.3:d.size*1.2+0.6)&&!d.legs){crvSay((r&&r.name||id)+' needs deeper water: face the sea');return null;}if(floor)y=low;if(sail)y=wl;
  const p=V3(x,y,z),k0=creatures.length;if(boid){const G=makeSchool(ch,id,p,n,SIMR,{ent:-1});while(!G.next().done);}else spawn(ch,id,p,SIMR,{ent:-1});
  let c=null;for(let i=k0;i<creatures.length;i++){c=creatures[i];if(!boid&&c.def.role!=='trap'){T1.set(o.x-x,0,o.z-z);c.g.quaternion.setFromEuler(_E.set(0,Math.atan2(T1.x,T1.z)+Math.PI/2,0,'YXZ'));c.vel.set(T1.z,0,-T1.x).normalize().multiplyScalar(0.3);}CRV.made.push(c);}
  crvSay(boid?n+' '+(r&&r.name||id)+' ahead of you':(r&&r.name||id)+' ahead of you');crvDraw();return c;}
function crvClearMade(){const n=crvMade();for(const c of CRV.made.slice())if(c.alive&&!c.gone){const s=c.school;removeCreature(c);if(s){const k=s.members.indexOf(c);if(k>=0)s.members.splice(k,1);}}CRV.made.length=0;crvSay(n?n+' gone':'');crvDraw();}
function crvBe(id){ // another species where you are, grown, whole; the life goes on as it (its clutches stay its own)
  const P=player,C=founderClade(id);if(!C||mode!=='play'||!P.g||P.dead||CRV.mv==='go')return false;const cam=CRV.mv==='cam',L=lineCur();if(cam)P.pos.set(CRV.px,CRV.py,CRV.pz);releaseAll(P);
  playerRebody(C);injuriesLoad({});P.hunger=0;P.starveT=0;P.soft=false;P.waste=0;
  if(L){const f=lifeNew(C.spec,C.id,L.parent,t-growS(C.spec),t);L.spec=f.spec;L.preset=f.preset;L.born=f.born;L.grown=f.grown;L._m=undefined;L.moults=moulting(L)?MOULT_P.juv:0;L.hardAt=0;}
  if(cam){P.byaw=CRV.byaw;P.bpitch=0;faceQ(P);P.g.position.copy(P.pos);P.pos.copy(camera.position);}else P.pos.y=Math.max(P.pos.y,groundAt(P.pos.x,P.pos.z)+crvClear(P));
  crvSay('you are '+(/^[aeiou]/.test(nameOf(id))?'an ':'a ')+nameOf(id));crvDraw();if(curSave)saveSoon();return true;}
// ---------- the panel ----------
function crvTurnOn(){CRV.on=true;CRV.sure=false;if(curSave)saveSoon();crvDraw();}
function crvBtn(a,s,on){return '<i data-a="'+a+'"'+(on?' class="on"':'')+'>'+s+'</i>';}
function crvHTML(){
  if(!CRV.on)return '<p>fly, look round with a free camera, cross the world by the map, set the hour, put animals here or be one.</p><p>it marks this save as creative, for good.</p><div class="row big">'+crvBtn('on',CRV.sure?'sure?':'turn it on',CRV.sure)+'</div>';
  if(CRV.page!=='main'){const be=CRV.page==='be';let h='<div class="row">'+crvBtn('main','back')+'<span>'+(be?'be one':'put one here')+'</span></div><div class="grid">',c='';for(const r of crvList(be)){if(r.clade!==c){c=r.clade;h+='<h4>'+c+'</h4>';}
      h+='<div class="an" data-id="'+escH(r.id)+'" title="'+escH(r.niche)+'"><img data-key="b|'+escH(r.id)+'" src="'+crtIconFor('b|'+r.id,SPECS[r.id],-1)+'" draggable="false"><span>'+escH(r.name||r.id)+'</span></div>';}return h+'</div>';}
  const m=CRV.mv==='go'?CRV.back:CRV.mv,mv=m!==''||CRV.mv==='go'&&CRV.go&&CRV.go.cam,cam=CRV.mv==='cam',n=crvMade(),nh=cam?homeList().length:0;
  return '<h4>move</h4><div class="row">'+crvBtn('m:','play',!mv)+crvBtn('m:fly','fly',m==='fly'&&!cam)+crvBtn('m:cam','camera',cam)+'</div>'+
    (mv?'<div class="row sl"><span>speed</span><input type="range" data-s="spd" min="0" max="1" step="0.01" value="'+crvSpdU().toFixed(2)+'"><b id="crvspd">'+crvSpdS()+'</b></div><p>w a s d, space up, c down, shift faster, the wheel for speed</p>':'')+
    (cam?'<div class="row">'+crvBtn('bring','bring the animal')+crvBtn('still','hold time still',CRV.still)+'</div>':'')+
    '<h4>go to</h4><div class="row">'+crvBtn('h:bottom','the bottom')+crvBtn('h:water','the water line')+crvBtn('h:clouds','the clouds')+crvBtn('h:over','over them')+'</div>'+
    '<div class="row"><input type="number" id="crvh" step="10" placeholder="metres"><span>− under the sea</span>'+crvBtn('h:n','go')+'</div><div class="row">'+crvBtn('map','the map (n)')+crvBtn('above','the world from above (v)')+'</div>'+
    '<h4>time</h4><div class="row">'+['dawn','noon','dusk','midnight'].map(w=>crvBtn('t:'+w,w)).join('')+crvBtn('t:day','a day on')+'</div>'+
    '<h4>sky and sea</h4><div class="row">'+crvBtn('s:rain','rain')+crvBtn('s:gale','gale')+crvBtn('s:lightning','lightning')+crvBtn('s:spout','waterspout')+crvBtn('s:whirlpool','whirlpool')+crvBtn('s:ring','cloud ring')+crvBtn('s:roll','roll cloud')+crvBtn('s:milky','milky sea')+'</div>'+
    '<h4>animals</h4><div class="row">'+crvBtn('p:put','put one here')+crvBtn('p:be','be one')+(n?crvBtn('clear','clear the '+n):'')+'</div>'+
    '<h4>you</h4><div class="row">'+crvBtn('unhurt','unhurt',CRV.unhurt)+crvBtn('unseen','unseen',CRV.unseen)+crvBtn('stats','readout',showStats)+'</div>'+
    (cam?'<h4>views for the home screen</h4><div class="row">'+[['under','underwater'],['wood','a forest'],['dusk','sunset'],['500','500 m'],['3000','3,000 m']].map(v=>crvBtn('v:'+v[0],v[1])).join('')+'</div><div class="row">'+crvBtn('keep','keep this view')+(nh?crvBtn('forget','forget the '+nh+' kept'):'')+'</div>':'');}
function crvSpdU(){const S=CRV_K.spd;return Math.log(CRV.spd/S[0])/Math.log(S[1]/S[0]);}
function crvSpdS(){return (CRV.spd<10?CRV.spd.toFixed(1):CRV.spd.toFixed(0))+' m/s';}
function crvSpeed(v){CRV.spd=clamp(v,CRV_K.spd[0],CRV_K.spd[1]);const el=document.getElementById('crvspd');if(el)el.textContent=crvSpdS();}
function crvDraw(){if(!CRV.open||!crvEl)return;const b=document.getElementById('crvbody'),h=crvHTML(),k=CRV.on+CRV.page+h;if(!b||k===CRV.key)return;const keep=CRV.drawn===CRV.page?b.scrollTop||0:0;CRV.key=k;CRV.drawn=CRV.page;b.innerHTML=h;b.scrollTop=keep;}
function crvShow(on){if(on===CRV.open)return;if(on&&(mode!=='play'||player.dead))return;CRV.open=on;CRV.key='';CRV.sure=false;CRV.page='main';crvEl.classList.toggle('on',on);if(on){fxShow(false);crvSay('');crvDraw();if(locked)unlock();}else{const a=/** @type {any} */(document.activeElement);if(a&&a.blur)a.blur();if(mode==='play'&&!isTouch)tryLock();}}
function crvDo(a){const i=a.indexOf(':'),k=i<0?a:a.slice(0,i),v=i<0?'':a.slice(i+1);
  if(k==='on'){if(CRV.sure)crvTurnOn();else{CRV.sure=true;crvDraw();}return;}
  if(!CRV.on)return;
  if(k==='m')crvMode(v);else if(k==='main')CRV.page='main';else if(k==='p')CRV.page=v;else if(k==='bring')crvBring();else if(k==='v')crvView(v);else if(k==='keep')homeKeep();else if(k==='forget'){homeWrite([]);crvSay('forgotten: it turns through its own again');}else if(k==='still')CRV.still=!CRV.still;else if(k==='unhurt')CRV.unhurt=!CRV.unhurt;else if(k==='unseen')CRV.unseen=!CRV.unseen;
  else if(k==='h'){if(v==='n'){const el=/** @type {any} */(document.getElementById('crvh')),y=el?parseFloat(el.value):NaN;if(isFinite(y))crvHeight(y);else crvSay('type a height first');}else crvHeight(v);}
  else if(k==='map'){crvShow(false);wmapShow(true);return;}else if(k==='above'){abvShow(true);return;}else if(k==='t')crvSkip(v==='day'?DAY_H:crvWhen(v));else if(k==='s')crvSky(v);else if(k==='clear')crvClearMade();else if(k==='stats')toggleStats();
  crvDraw();}
function updateCreative(dt){ // once a frame (main.js): the panel and the camera go when play does; the note fades
  if(mode!=='play'){if(CRV.open)crvShow(false);if(CRV.mv||ABV.on)crvStop();return;}
  if(CRV.noteT>0&&(CRV.noteT-=dt)<=0)crvSay('');}
if(crvEl){crvEl.addEventListener('click',e=>{let el=/** @type {any} */(e.target);while(el&&el!==crvEl&&!(el.dataset&&(el.dataset.a||el.dataset.id)))el=el.parentNode;if(!el||el===crvEl)return;if(el.dataset.a)crvDo(el.dataset.a);else if(CRV.page==='be')crvBe(el.dataset.id);else crvPut(el.dataset.id);});
  crvEl.addEventListener('input',e=>{const el=/** @type {any} */(e.target);if(el.dataset&&el.dataset.s==='spd')crvSpeed(CRV_K.spd[0]*Math.pow(CRV_K.spd[1]/CRV_K.spd[0],+el.value));});
  crvEl.addEventListener('keydown',e=>{const el=/** @type {any} */(e.target);if(!el||el.id!=='crvh')return;if(e.code==='Escape'){el.blur();e.preventDefault();}else if(e.code==='Enter'||e.code==='NumpadEnter'){crvDo('h:n');el.blur();}e.stopPropagation();});} // a height being typed is no key of the game's
addEventListener('keydown',e=>{if(e.code==='KeyG'&&mode==='play'&&!ABV.on&&!showStats&&!wmap.open&&!e.repeat)crvShow(!CRV.open);else if(e.code==='Escape'&&CRV.open&&!e.defaultPrevented){if(CRV.page!=='main'){CRV.page='main';crvDraw();}else crvShow(false);e.preventDefault();}}); // with the readout open g is the sound tuner's (audio.js AU_TUNE)
addEventListener('wheel',e=>{if(mode!=='play'||wmap.open||ABV.on||(CRV.mv!=='fly'&&CRV.mv!=='cam'))return;const el=/** @type {any} */(e.target);if(el&&el.closest&&el.closest('#crv'))return;crvSpeed(CRV.spd*(e.deltaY>0?1/CRV_K.notch:CRV_K.notch));crvHint(crvSpdS());crvDraw();},{passive:true});
document.addEventListener('pointerlockchange',()=>{if(CRV.open&&document.pointerLockElement===canvas)crvShow(false);}); // a click on the canvas took the pointer back: the panel is done with
