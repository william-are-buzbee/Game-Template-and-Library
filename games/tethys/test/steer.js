// Headless check of the steering (v11.77): the mouse sets a heading, the body's own facing turns toward it at derive's rate, and the orientation is
// composed from the facing — never a lookAt against up. Scripted input through the real frame loop for every playable clade (the three roster
// players, and a hingeshell founder — the hose, and the sickle, the slowest-turning body you can found): straight up, straight down, a loop, a
// knockback, the old strafe keys, a breach (the surface crossed both ways) and first person. Fails on a flip (the body's forward more than a set
// angle from the heading once it has had time to come round), a spike in angular speed (any frame faster than the body's turn rate — the arc's
// allowance in the air), a strafe (a velocity across the body while swimming), a body ever upside down, or a NaN anywhere. `node test/steer.js`; TIER=low.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__st={player,choose,keys,founderClade,hurtPlayer,waveH,groundAt,cellsAround,STEER,BUOY_V,seekTurn,DEFS,PITCH_MAX,TURN_MIN,camera,creatures,removeCreature,WALK,solidPush,V3,HEAD_MAX,FX,fxToggle,look,setTouch:(o)=>{tstate.L=o?{id:0,x0:100,y0:400,x:100+70*o.mx,y:400-70*o.mz,t0:0,moved:1}:null;},toggleFP,get t(){return t;},setT:(v)=>{t=v;},get mode(){return mode;},setMode:(m)=>{mode=m;}};';
const tmp=path.join(require('os').tmpdir(),'tethys_steer.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';
require('./stub.js');require(tmp);
const X=global.__st,P=X.player,K=X.keys;let fails=0;
function check(ok,msg){if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);}
const DT=1/60,DEG=180/Math.PI;
const V=Object.getPrototypeOf(P.pos).constructor,fwdQ=(q)=>new V(0,0,1).applyQuaternion(q); // the body's forward off its quaternion (the stub's applyQuaternion is real)
const upQ=(q)=>new V(0,1,0).applyQuaternion(q);
const headV=()=>{const cp=Math.cos(P.pitch);return {x:-Math.sin(P.yaw)*cp,y:Math.sin(P.pitch),z:-Math.cos(P.yaw)*cp};};
const ang=(a,b)=>Math.acos(Math.max(-1,Math.min(1,a.x*b.x+a.y*b.y+a.z*b.z)))*DEG;
const fin=(v)=>isFinite(v.x)&&isFinite(v.y)&&isFinite(v.z);
function clearKeys(){for(const k in K)K[k]=false;}
function place(x,y,z){P.pos.set(x,y,z);P.vel.set(0,0,0);P.hold=null;X.cellsAround();}
// v11.280: the deep water is test/places.js beside, past the break off the stage (ground −278), and the slope and the strand are searched for
// round the stage; to v11.279 the deep water was over ours' flank at (700, −700), ground −151, and the two on ours' west shelf
const PLC=require('./places.js'),[DX,DZ]=PLC.beside,[SX,SZ]=PLC.stage;
// a phase: n frames with the keys down and a heading function per frame; returns the worst frame's turn (deg/s), the angle to the heading at the end,
// the strafe (the share of the velocity across the body on the last frame, swimming faster than 1 m/s), the least body-up y, and NaNs
function phase(name,n,ks,head,cap,capAir){ // cap, capAir: the turn allowed a frame (deg/s) in the water and in the air
  clearKeys();Object.assign(K,ks||{});let over=0;for(const c of X.creatures.slice())X.removeCreature(c); // the world's bodies out of the way: a shove is not the steering
  let side=0,rise=0,last=fwdQ(P.g.quaternion),maxTurn=0,maxAngV=0,strafe=0,minUp=1,nan=0,airFrames=0,arcOff=0,subMin=1,subMax=0,y0=P.pos.y,yMin=P.pos.y,yMax=P.pos.y;
  for(let i=0;i<n;i++){
    if(head)head(i);
    global.__step(1);
    const f=fwdQ(P.g.quaternion),u=upQ(P.g.quaternion),turn=ang(f,last)/DT;last=f;
    if(!fin(P.pos)||!fin(P.vel)||!isFinite(P.g.quaternion.x+P.g.quaternion.y+P.g.quaternion.z+P.g.quaternion.w)||!fin(X.camera.position))nan++;
    if(i>0){maxTurn=Math.max(maxTurn,turn);if(turn>(P.sub<0.5&&!P.grounded?capAir:cap))over++;}maxAngV=Math.max(maxAngV,(P.angV||0)*DEG);minUp=Math.min(minUp,u.y);
    const v=P.vel.length();if(i===n-1&&v>1&&P.sub>=0.5&&!P.grounded){const along=P.vel.dot(f)/v;strafe=Math.sqrt(Math.max(0,1-along*along));} // the steady state: the share of the velocity across the body on the phase's last frame
    if(i===n-1){side=((P.byaw-P.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;rise=v>0.5?P.vel.y/v:0;} // the body's yaw off the heading (left positive) and the velocity's share up, on the last frame
    if(P.sub<0.5&&!P.grounded){airFrames++;if(v>2.5&&airFrames>10){const vv={x:P.vel.x/v,y:P.vel.y/v,z:P.vel.z/v};arcOff=Math.max(arcOff,ang(f,vv));}}
    subMin=Math.min(subMin,P.sub);subMax=Math.max(subMax,P.sub);yMin=Math.min(yMin,P.pos.y);yMax=Math.max(yMax,P.pos.y);
  }
  const f=fwdQ(P.g.quaternion),h=headV(),off=ang(f,h);
  const bf={x:-Math.sin(P.byaw)*Math.cos(P.bpitch),y:Math.sin(P.bpitch),z:-Math.cos(P.byaw)*Math.cos(P.bpitch)},compose=ang(f,bf);
  return {name,off,maxTurn,over,maxAngV,strafe,side,vup:rise,minUp,nan,airFrames,arcOff,subMin,subMax,rise:P.pos.y-y0,yMin,yMax,compose,spd:P.vel.length()};
}
function run(C,label){
  X.setMode('menu');X.choose(C);P.dead=false;clearKeys();X.setT(120);
  if(X.FX.freeLook)X.fxToggle('freeLook'); // v11.79: free look is the default now, so this battery turns it off — it is the clamped mode (HEAD_MAX) that it tests; the free-look block below turns it back on
  place(DX,-90,DZ); // deep water past the break (ground −278): eight seconds straight up stays under
  P.yaw=0.4;P.pitch=0;P.byaw=P.yaw;P.bpitch=0;global.__step(30);
  const rate=Math.max(P.clade.turnYaw,P.clade.turnPitch)*DEG,cap=rate*1.05,capAir=rate*X.STEER.air*1.05; // the turn's cap (deg/s): derive's faster axis (v11.264), and the arc's allowance in the air
  console.log(label+': turn '+P.clade.turn+' rad/s (left-right '+P.clade.turnYaw+', up-down '+P.clade.turnPitch+'; '+rate.toFixed(0)+'°/s at its top speed, '+(rate*X.TURN_MIN).toFixed(0)+' at rest), speed '+P.clade.speed+', mode '+P.clade.mode+', buoyancy '+P.clade.buoy);
  const R=[];
  R.push(phase('settle',120,{KeyW:true},null,cap,capAir));
  R.push(phase('straight up',480,{KeyW:true},i=>{P.pitch=X.PITCH_MAX;},cap,capAir)); // the heading held there every frame, as a mouse would: HEAD_MAX lets it lead the body by 80° at most (v11.77.1)
  R.push(phase('straight down',480,{KeyW:true},i=>{P.pitch=-X.PITCH_MAX;},cap,capAir));
  R.push(phase('level',180,{KeyW:true},i=>{P.pitch=0;},cap,capAir));
  const y1=P.yaw;R.push(phase('a loop',360,{KeyW:true},i=>{P.yaw=y1+Math.PI*2*(i+1)/360;},cap,capAir)); // the heading swept once round in six seconds
  R.push(phase('after the loop',300,{KeyW:true},null,cap,capAir));
  let knock=null;R.push(phase('a knockback',150,{KeyW:true},i=>{if(i===10){const from=P.pos.clone();from.x+=2;X.hurtPlayer(10,from);knock=fwdQ(P.g.quaternion);}},cap,capAir));
  const yA=P.yaw;R.push(phase('a and d',120,{KeyW:true,KeyA:true},null,cap,capAir));const turnedA=P.yaw-yA;const sideA=R[R.length-1].side;
  const yD=P.yaw;R.push(phase('d',240,{KeyW:true,KeyD:true},null,cap,capAir));const turnedD=P.yaw-yD,sideD=R[R.length-1].side,offD=R[R.length-1].off;
  const pS=P.pitch;R.push(phase('space and c',90,{KeyW:true,Space:true},null,cap,capAir));const pitchedS=P.pitch-pS,upS=R[R.length-1].vup,bpS=P.bpitch;
  const pC=P.pitch;R.push(phase('c',180,{KeyW:true,KeyC:true},null,cap,capAir));const pitchedC=P.pitch-pC,upC=R[R.length-1].vup,bpC=P.bpitch;
  R.push(phase('s',300,{KeyS:true},i=>{P.pitch=0;},cap,capAir));
  R.push(phase('up',60,{KeyW:true,Space:true},i=>{P.pitch=0;},cap,capAir)); // v11.264: from the s's level, a climb alone — a pure pitch
  // touch: the left stick sideways turns, up swims
  const yT=P.yaw;R.push(phase('touch',120,null,i=>{X.setTouch(i<119?{mx:1,mz:1,sprint:false}:null);},cap,capAir));X.setTouch(null);const turnedT=P.yaw-yT;
  // the breach: from just under the surface, up at a steep pitch at a sprint — the body follows its arc in the air, and comes back to the heading
  // v11.398: up to three goes, each on another wave: the coilshell, 2.6 m/s, clears it or not by the wave it meets (0.48 of it under at its best to v11.397, against 0.5; 0.53 at the place's new spot)
  let B=null;for(let g=0;g<3&&!(B&&B.subMin<0.5&&B.airFrames>3);g++){const wl=X.waveH(DX,DZ);place(DX,wl-8,DZ);P.yaw=P.byaw=1.2;P.pitch=P.bpitch=0.6;global.__step(20);B=phase('the breach',360,{KeyW:true,ShiftLeft:true},null,cap,capAir);}R.push(B);
  R.push(phase('back under',300,{KeyW:true},i=>{P.pitch=-0.4;},cap,capAir)); // the heading down, or it porpoises on
  // first person: the camera at the nose, the body still steering itself
  place(DX,-90,DZ);X.toggleFP();R.push(phase('first person',120,{KeyW:true},i=>{P.yaw+=0.01;},cap,capAir));X.toggleFP();
  console.log('  phase           off°  turn°/s  angV°/s strafe  up.y  air arcOff°  sub       rise   spd');
  for(const r of R)console.log('  '+r.name.padEnd(15)+r.off.toFixed(1).padStart(5)+'  '+r.maxTurn.toFixed(0).padStart(6)+'  '+r.maxAngV.toFixed(0).padStart(6)+'  '+r.strafe.toFixed(2).padStart(5)+' '+r.minUp.toFixed(2).padStart(5)+'  '+String(r.airFrames).padStart(3)+' '+r.arcOff.toFixed(0).padStart(6)+'  '+r.subMin.toFixed(2)+'-'+r.subMax.toFixed(2)+' '+r.rise.toFixed(1).padStart(6)+' '+r.spd.toFixed(1).padStart(5));
  const nan=R.reduce((s,r)=>s+r.nan,0);check(nan===0,label+': no NaN in the body, its velocity, its orientation or the camera'+(nan?' ('+nan+' frames)':''));
  check(R.every(r=>r.compose<0.5),label+': the quaternion composes the facing (forward off the quaternion within 0.5° of byaw/bpitch)');
  const held=R.filter(r=>['settle','straight up','straight down','level','after the loop','s','back under'].indexOf(r.name)>=0);
  check(held.every(r=>r.off<3),label+': the body comes round to a held heading within 3° ('+held.map(r=>r.name+' '+r.off.toFixed(1)).join(', ')+')');
  check(R[1].rise>5&&R[2].rise<-5,label+': straight up rose '+R[1].rise.toFixed(1)+' m and straight down fell '+(-R[2].rise).toFixed(1)+' m — pitching the head, no elevator key');
  const water=R.filter(r=>r.name!=='the breach'&&r.name!=='back under');
  check(R.every(r=>r.over===0),label+': no spike — every frame turns within the body\'s rate, the arc\'s allowance in the air (the worst under water '+Math.max(...water.map(r=>r.maxTurn)).toFixed(0)+' of '+cap.toFixed(0)+'°/s)');
  check(B.over===0&&R[R.length-2].over===0,label+': through the surface within the arc\'s allowance ('+Math.max(B.maxTurn,R[R.length-2].maxTurn).toFixed(0)+' of '+capAir.toFixed(0)+'°/s)');
  check(B.subMin<0.5&&B.airFrames>3,label+': the breach left the water ('+B.airFrames+' frames in the air, sub down to '+B.subMin.toFixed(2)+')');
  check(B.arcOff<25,label+': in the air the body followed its arc (forward within '+B.arcOff.toFixed(0)+'° of the velocity)');
  check(R.every(r=>r.minUp>-0.01),label+': never upside down (body up.y ≥ '+Math.min(...R.map(r=>r.minUp)).toFixed(2)+')');
  check(held.every(r=>r.strafe<0.2),label+': no strafe — a held heading swum, the velocity is along the body (across share '+held.map(r=>r.strafe.toFixed(2)).join(' ')+')');
  const kb=R.find(r=>r.name==='a knockback');check(kb.off<6&&kb.maxTurn<=cap,label+': a knockback does not turn the body to the knock (off '+kb.off.toFixed(1)+'° after it)');
  check(Math.abs(turnedA)<0.01&&Math.abs(turnedD)<0.01&&Math.abs(sideA*DEG-45)<8&&Math.abs(sideD*DEG+45)<8&&R.find(r=>r.name==='d').strafe<0.2,label+': a and d turn the body into the sidestep — '+(sideA*DEG).toFixed(0)+'° left and '+(sideD*DEG).toFixed(0)+'° right of the heading with w, swimming where it faces, the heading (the camera) untouched');
  check(Math.abs(pitchedS)<0.01&&Math.abs(pitchedC)<0.01&&upS>0.3&&upC<-0.3&&Math.abs(bpS*DEG-39)<8&&Math.abs(bpC*DEG+39)<8,label+': space climbs and c dives with w — the body pitched '+(bpS*DEG).toFixed(0)+'° and '+(bpC*DEG).toFixed(0)+'°, '+(upS*100).toFixed(0)+'% and '+(upC*100).toFixed(0)+'% of the velocity vertical, the heading untouched');
  {const ad=R.find(r=>r.name==='a and d'),sc=R.find(r=>r.name==='up'),wy=P.clade.turnYaw*DEG,wp=P.clade.turnPitch*DEG; // v11.264: a turn left or right at its yaw rate, up or down at its pitch rate — each its fins' (derive)
    check(Math.abs(ad.maxAngV/wy-1)<0.03&&Math.abs(sc.maxAngV/wp-1)<0.03,label+': it turns left and right at '+ad.maxAngV.toFixed(0)+'°/s (its yaw rate '+wy.toFixed(0)+') and up and down at '+sc.maxAngV.toFixed(0)+'°/s (its pitch rate '+wp.toFixed(0)+')');}
  const sP=R.find(r=>r.name==='s');const rvK=P.clade.jet?X.STEER.rev.jet:X.STEER.rev.swim,rvW=P.clade.speed*rvK; // v11.79: every body reverses, a jetter fastest
  check(sP.spd>rvW*0.5&&sP.spd<rvW*1.4&&sP.strafe<0.2,label+': s backs it along its own body at STEER.rev ('+sP.spd.toFixed(2)+' m/s of '+rvW.toFixed(2)+', across share '+sP.strafe.toFixed(2)+')');
  const tc=R.find(r=>r.name==='touch');check(Math.abs(turnedT)<0.01&&tc.spd>1&&Math.abs(tc.side*DEG+45)<8,label+': the touch stick swims and turns into its sidestep ('+tc.spd.toFixed(1)+' m/s, '+(tc.side*DEG).toFixed(0)+'° off the heading) on the same model');
  P.yaw+=Math.PI;global.__step(1);const ahead=Math.abs(((P.yaw-P.byaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI);check(ahead<=X.HEAD_MAX+0.01,label+': a flick of the mouse round the back stops '+(ahead*DEG).toFixed(0)+'° off the body (HEAD_MAX '+(X.HEAD_MAX*DEG).toFixed(0)+'°): the camera never looks it in the face');global.__step(120);
  return R;
}
const soft=X.founderClade('arrow'),finC=X.founderClade('needle'),coil=X.founderClade('rasp'),hose=X.founderClade('hose'),sickle=X.founderClade('sickle');
run(finC,'finback');run(soft,'soft-arm');run(coil,'coilshell');run(hose,'hose (hingeshell)');run(sickle,'sickle (the slowest hingeshell)');
// ---- lift (v11.264): a sinker's flat fins carry it at speed — the finback held level at a swim keeps its depth, at rest it settles at BUOY_V; with its lift taken away it settles swimming too ----
{X.setMode('menu');X.choose(finC);P.dead=false;clearKeys();X.setT(120);if(X.FX.freeLook)X.fxToggle('freeLook');place(DX,-90,DZ);P.yaw=P.byaw=0.4;P.pitch=P.bpitch=0;global.__step(30);
  const C=P.clade,cap=Math.max(C.turnYaw,C.turnPitch)*DEG*1.05,lv=C.liftV,vy=()=>P.vel.y;
  phase('swim',240,{KeyW:true},i=>{P.pitch=0;},cap,cap);const swim=vy(),spd=P.vel.length();phase('rest',360,{},i=>{P.pitch=0;},cap,cap);const rest=vy();
  C.liftV=999;phase('swim, no lift',240,{KeyW:true},i=>{P.pitch=0;},cap,cap);const none=vy();C.liftV=lv;
  check(C.buoy==='sinks'&&lv>0&&lv<spd,'finback: sinks, its flat fins carry it from '+lv+' m/s (it swims at '+spd.toFixed(1)+')');
  check(Math.abs(swim)<0.02&&Math.abs(rest-X.BUOY_V.sinks)<0.03&&Math.abs(none-X.BUOY_V.sinks)<0.03,'finback: swimming level it holds its depth ('+swim.toFixed(3)+' m/s), at rest it settles ('+rest.toFixed(3)+'), swimming without its lift it settles ('+none.toFixed(3)+')');
  if(!X.FX.freeLook)X.fxToggle('freeLook');}
// ---- the creatures' chase (v11.264, creatures_ai.js seekTurn): a hose swimming level turns its velocity toward a prey beside it at its yaw rate and toward one above it at its pitch rate; a body with the two equal turns at its turn as before ----
for(const id of ['hose','needle']){const d=X.DEFS[id],q=P.g.quaternion.clone().set(0,0,0,1);
  const turned=to=>{const c={def:d,pos:new V(0,0,0),vel:new V(0,0,d.speed),g:{quaternion:q},turnK:1,therm:1,blood:0,stungT:0,sickT:0,speedK:1,held:0,turnedF:0};X.seekTurn(c,to,d.speed,DT,2);return Math.acos(Math.max(-1,Math.min(1,c.vel.z/c.vel.length())))/DT;};
  const yw=turned(new V(50,0,0)),pt=turned(new V(0,50,0));
  check(Math.abs(yw/d.turnYaw-1)<0.01&&Math.abs(pt/d.turnPitch-1)<0.01,id+' (a creature): its chase turns '+yw.toFixed(2)+' rad/s toward a prey beside it (its yaw rate '+d.turnYaw+') and '+pt.toFixed(2)+' toward one above (its pitch rate '+d.turnPitch+')');}
// ---- free look (v11.77.3, the effects list's switch): the mouse spins the camera round a body that holds; w turns it toward the camera — pivoting first when it faces it, the thrust fading in as it comes round ----
for(const [C,label] of [[finC,'finback'],[sickle,'sickle']]){
  X.setMode('menu');X.choose(C);P.dead=false;clearKeys();X.setT(120);place(DX,-90,DZ);P.yaw=P.byaw=0.4;P.pitch=P.bpitch=0;global.__step(30);const cap=Math.max(P.clade.turnYaw,P.clade.turnPitch)*DEG*1.05;
  if(!X.FX.freeLook)X.fxToggle('freeLook');check(X.FX.freeLook===true,label+': free look on');
  const y0=P.byaw;P.yaw=y0+Math.PI;const hold=phase('spun round',120,{},null,cap,cap*X.STEER.air);
  check(Math.abs(hold.off-180)<2&&Math.abs(P.byaw-y0)<1e-6&&Math.abs(P.yaw-y0-Math.PI)<1e-9,label+': the camera spun round the back and the body held its facing ('+hold.off.toFixed(0)+'° off, the heading unclamped)');
  clearKeys();K.KeyW=true;global.__step(10);const early=P.vel.length();const come=phase('w',360,{KeyW:true},null,cap,cap*X.STEER.air);
  check(early<0.8&&come.off<3&&come.spd>P.clade.speed*0.5&&come.over===0,label+': w turns it toward the camera — pivoting first ('+early.toFixed(2)+' m/s after ten frames, facing the camera), then swimming off ('+come.spd.toFixed(1)+' m/s, '+come.off.toFixed(1)+'° off after six seconds), no spike');
  X.fxToggle('freeLook');check(X.FX.freeLook===false,label+': free look off again');}
if(!X.FX.freeLook)X.fxToggle('freeLook');check(X.FX.freeLook===true,'free look is the default (v11.79) — the walking below runs in it'); // and the rest of the file runs as the game ships
// ---- the camera's round and the glide (v11.502, effects.js steady, glide): a brisk turn of the mouse leaves the animal near the middle of the screen; an animal let go of carries on, and s still stops it; the camera still eases after a body that moves, and a flick never throws it about ----
for(const [C,label] of [[soft,'arrow'],[sickle,'sickle']]){
  const go=()=>{X.setMode('menu');X.choose(C);P.dead=false;clearKeys();X.setT(120);place(DX,-90,DZ);P.yaw=P.byaw=0.4;P.pitch=P.bpitch=0;for(let i=0;i<120;i++){for(const c of X.creatures.slice())X.removeCreature(c);global.__step(1);}};
  const slide=on=>{X.FX.steady=on;go();let m=0,jump=0,last=X.camera.position.clone();const arm=last.distanceTo(P.pos);for(let i=0;i<60;i++){P.yaw+=Math.PI*DT;global.__step(1);const c=X.camera.position,x=P.pos.x-c.x,z=P.pos.z-c.z;m=Math.max(m,Math.abs(Math.atan2(x*Math.cos(P.yaw)-z*Math.sin(P.yaw),-x*Math.sin(P.yaw)-z*Math.cos(P.yaw)))*DEG);jump=Math.max(jump,Math.abs(c.distanceTo(P.pos)-arm)/arm);}return {m,jump};};
  const a=slide(false),b=slide(true);X.FX.steady=true;
  check(b.m<4&&a.m>15&&b.jump<0.1,label+': the mouse swept half round in a second leaves it '+b.m.toFixed(1)+' degrees off the middle ('+a.m.toFixed(0)+' with the steady camera off), the camera as far off it as before within '+(b.jump*100).toFixed(0)+'%');
  {go();const d=()=>X.camera.position.distanceTo(P.pos),k=P.clade.cam,d0=d();P.clade.cam=1.5*k;global.__step(1);const d1=d();global.__step(120);const d2=d();P.clade.cam=k;
    check(d2>1.3*d0&&d1-d0<0.25*(d2-d0),label+': a longer arm is eased to, '+d0.toFixed(1)+' m, '+d1.toFixed(1)+' a frame on, '+d2.toFixed(1)+' at last: only the turn is carried at once');}
  const stop=(g,ks)=>{X.FX.glide=g>0;if(g)X.FX.glideK=g;go();K.KeyW=true;global.__step(360);const l=(P.clade.cam-1.04)/1.79,v=P.vel.length(),p=P.pos.clone();clearKeys();Object.assign(K,ks);let n=0;while(n<1200&&-P.vel.x*Math.sin(P.byaw)-P.vel.z*Math.cos(P.byaw)>0.5*v){n++;global.__step(1);}return {l:P.pos.distanceTo(p)/l,t:n*DT};};
  const n=stop(0,{}),g=stop(0.6,{}),s=stop(0.6,{KeyS:true});X.FX.glide=false;clearKeys();
  check(g.l>1.8*n.l&&s.l<0.5*g.l,label+': let go of at speed it has half of it left after '+n.l.toFixed(1)+' of its lengths, and with glide on after '+g.l.toFixed(1)+' ('+g.t.toFixed(1)+' s); s, '+s.l.toFixed(1));}
{const y=P.yaw;X.FX.lookK=2;X.look(100,0);const d2=y-P.yaw;X.FX.lookK=1;P.yaw=y;X.look(100,0);check(Math.abs(d2-2*(y-P.yaw))<1e-9&&d2>0,'the mouse turns the view as its speed says');P.yaw=y;}
// ---- walking on the floor (v11.78): a legged founder walks a slope nose-up at derive's walk speed, turns on the spot, steps back where its legs are
// jointed, keeps its feet down a step and falls off a ledge, hops, cannot swim when its legs are all it has (and sinks back), walks the strand; a
// flapper with legs (the ram) walks on the floor and swims off it ----
// a shelf's slope near the stage (ground −14..−5, gradient 0.2–0.5, rising 5 m over 24 m uphill) and the beach above it (ground +0.6..2, the sea behind, rising ahead), each with a path clear of rock (the picker walked into a boulder and stood there: contact, not the walk)
const gh=(x,z)=>X.groundAt(x,z),gradAt=(x,z)=>({x:(gh(x+1,z)-gh(x-1,z))/2,z:(gh(x,z+1)-gh(x,z-1))/2});
function clearPath(x,z,ux,uz,len){for(let s=-2;s<=len;s+=2){const px=x+ux*s,pz=z+uz*s,p=X.V3(px,gh(px,pz)+1.0,pz);if(X.solidPush(p,1.2,null,null,true))return false;}return true;}
function findSpot(kind){for(let x=SX-240;x<=SX+240;x+=4)for(let z=SZ-240;z<=SZ+240;z+=4){const h=gh(x,z);const g=gradAt(x,z),gl=Math.hypot(g.x,g.z)||1e-9,ux=g.x/gl,uz=g.z/gl;
    if(kind==='slope'){if(!(h>-14&&h<-5&&gl>0.2&&gl<0.5))continue;if(!(gh(x+12*ux,z+12*uz)-h>2.6&&gh(x+24*ux,z+24*uz)-h>5))continue;P.pos.set(x,h+2,z);X.cellsAround();if(clearPath(x,z,ux,uz,26))return [x,z];}
    else{if(!(h>1.6&&h<2.4&&gl>0.08&&gl<0.3))continue; /* from 1.6 m (v11.286; 1.2 to v11.285, 0.6 to v11.233): the tidewood's trunks had kept the search off (−278, 48), ground 1.0, where a scuttle's 6.9 m in 3 s leaves it 61% under the water; v11.286, m122's moat moved the stage and the first strand found, (1766, 1582) at 1.9, left it 60% in the swash at 2.7 */if(!(gh(x+8*ux,z+8*uz)-h>0.6&&gh(x+16*ux,z+16*uz)-h>1.2&&gh(x-8*ux,z-8*uz)-h<-0.6))continue;P.pos.set(x,h+2,z);X.cellsAround();if(clearPath(x,z,ux,uz,16))return [x,z];}}
  return null;}
let SLOPE=null,STRAND=null;
function walkRun(id,label){
  const C=X.founderClade(id);X.setMode('menu');X.choose(C);P.dead=false;clearKeys();X.setT(120);
  const ls=P.clade.landSpeed,cap=P.clade.turn*DEG*1.05,capAir=cap*X.STEER.air,grad=gradAt;
  if(!SLOPE){SLOPE=findSpot('slope');STRAND=findSpot('strand');console.log('the slope at '+SLOPE+' (ground '+gh(SLOPE[0],SLOPE[1]).toFixed(1)+'), the strand at '+STRAND+' (ground '+gh(STRAND[0],STRAND[1]).toFixed(1)+')');}
  const set=(x,z,dy)=>{const h=gh(x,z);P.pos.set(x,h+P.clade.clear+(dy||0.05),z);P.vel.set(0,0,0);P.hold=null;X.cellsAround();P.grounded=true;P.wasGrounded=true;};
  set(SLOPE[0],SLOPE[1]);const g=grad(P.pos.x,P.pos.z);P.yaw=P.byaw=Math.atan2(-g.x,-g.z);P.pitch=P.bpitch=0;global.__step(30); // facing uphill
  console.log(label+': walk '+ls+' m/s (swims '+P.clade.speed+', mode '+P.clade.mode+', canSwim '+P.clade.canSwim+', backs '+P.clade.legsBack+'), clearance '+P.clade.clear.toFixed(2)+' m, turn '+P.clade.turn+' rad/s; the slope '+Math.hypot(g.x,g.z).toFixed(2)+' at '+P.pos.y.toFixed(1)+' m');
  const walk=(name,n,ks,head)=>{clearKeys();Object.assign(K,ks||{});for(const c of X.creatures.slice())X.removeCreature(c);let gr=0,pit=0,nan=0,ymin=1e9,ymax=-1e9,off=0,over=0,last=fwdQ(P.g.quaternion);const p0=P.pos.clone();
    for(let i=0;i<n;i++){if(head)head(i);global.__step(1);const f=fwdQ(P.g.quaternion),turn=ang(f,last)/DT;last=f;if(P.grounded)gr++;pit+=P.bpitch;if(!fin(P.pos)||!fin(P.vel)||!isFinite(P.rollBias||0))nan++;ymin=Math.min(ymin,P.pos.y);ymax=Math.max(ymax,P.pos.y);if(i>0&&turn>(P.grounded?cap:capAir))over++;}
    const f=fwdQ(P.g.quaternion),h={x:-Math.sin(P.yaw),y:0,z:-Math.cos(P.yaw)},fh={x:f.x,y:0,z:f.z};const l=Math.hypot(fh.x,fh.z)||1;fh.x/=l;fh.z/=l;off=ang(fh,h);
    const d=P.pos.clone().sub(p0),along=d.x*fh.x+d.z*fh.z,spd=Math.hypot(d.x,d.z)/(n*DT);
    const r={name,gr:gr/n,pitch:pit/n,nan,ymin,ymax,off,over,along,spd,rise:P.pos.y-p0.y,ground:gh(P.pos.x,P.pos.z),sub:P.sub,lean:P.rollBias||0};
    console.log('  '+name.padEnd(12)+' grounded '+(r.gr*100).toFixed(0).padStart(3)+'%  pitch '+(r.pitch*DEG).toFixed(0).padStart(4)+'°  lean '+(r.lean*DEG).toFixed(0).padStart(3)+'°  off '+r.off.toFixed(1).padStart(5)+'°  along '+r.along.toFixed(1).padStart(6)+' m  '+r.spd.toFixed(2)+' m/s  rise '+r.rise.toFixed(2).padStart(6)+'  y '+P.pos.y.toFixed(1)+' over '+r.ground.toFixed(1)+'  sub '+r.sub.toFixed(2)+(r.nan?'  NaN '+r.nan:'')+(r.over?'  spikes '+r.over:''));return r;};
  const up=walk('uphill',240,{KeyW:true});
  check(up.nan===0&&up.over===0,label+': no NaN and no spike walking');
  check(up.gr>0.95&&up.rise>1&&up.pitch>0.08,label+': walks up the slope with its feet on the ground ('+(up.gr*100).toFixed(0)+'% grounded), rose '+up.rise.toFixed(1)+' m, nose up '+(up.pitch*DEG).toFixed(0)+'°');
  check(Math.abs(up.spd-ls)<ls*0.4,label+': at derive\'s walk speed ('+up.spd.toFixed(2)+' of '+ls+' m/s)');
  const y0=P.yaw;P.yaw=y0+HPI2;const tn=walk('turn',120,{KeyW:true});
  check(tn.off<5&&tn.gr>0.95,label+': turns on its legs to a heading a right angle off ('+tn.off.toFixed(1)+'° left after 2 s)');
  walk('settle',40,{});const bk=walk('back',120,{KeyS:true});
  check(bk.along<(P.clade.legsBack>=1?-0.8:-0.4),label+': steps back on s ('+bk.along.toFixed(1)+' m'+(P.clade.legsBack>=1?', jointed pairs':', awkwardly — a paddle row at '+P.clade.legsBack+' of a jointed pair')+')');
  // a step and a ledge: lifted a little it keeps its feet; lifted a body's height it is off the ground and falls back onto it
  P.pos.y+=0.2;const st=walk('a step',30,{});
  check(st.gr>0.9,label+': a step of 0.2 m keeps its feet on the ground ('+(st.gr*100).toFixed(0)+'%)');
  P.pos.y+=X.WALK.step*Math.max(0.8,P.clade.size)+1.5;let fell=0,landed=-1;clearKeys();for(let i=0;i<240;i++){global.__step(1);if(!P.grounded)fell++;else if(fell>3&&landed<0)landed=i;}
  check(fell>3&&(landed>0||(P.clade.canSwim&&P.vel.y<0)),label+': off a ledge it '+(landed>0?'falls ('+fell+' frames in the water) and lands again at '+(landed*DT).toFixed(1)+' s':'is off the ground, sinking at '+(-P.vel.y).toFixed(2)+' m/s (a swimmer settles at its buoyancy)'));
  // the hop: off the floor; a legs-only body has no thrust in the water and sinks back; a flapper swims away
  const yb=P.pos.y;let hopped=0,hs=0,land=-1,peak=yb,vmax=0,vw=0;clearKeys();K.KeyW=true;K.Space=true;global.__step(2);K.Space=false;for(let i=0;i<300;i++){global.__step(1);if(!P.grounded){hopped++;peak=Math.max(peak,P.pos.y);vmax=Math.max(vmax,P.vel.length());vw=Math.max(vw,Math.hypot(P.vel.x,P.vel.z));}else if(hopped>3&&land<0){land=i;break;}}
  if(P.clade.canSwim)check(hopped>100&&vmax>ls*1.5,label+': hops off the floor and swims away on its flaps ('+vmax.toFixed(1)+' m/s, off the ground for '+hopped+' frames'+(land>0?', until the rising shelf':'')+')'); // the slope climbs to the beach ahead: on the low tier's grid it meets the ground again 26 m on
  else check(hopped>3&&land>0&&vw<ls*1.3, // the way w would take it (v11.511): the hop's own 2.5 m/s is up, and more than a scuttle of 1.2 m walks at
    label+': hops '+(peak-yb).toFixed(2)+' m off the floor, cannot swim (along at '+vw.toFixed(1)+' m/s with w held) and sinks back onto it at '+(land*DT).toFixed(1)+' s');
  // the strand
  set(STRAND[0],STRAND[1]);{const g2=grad(P.pos.x,P.pos.z);P.yaw=P.byaw=Math.atan2(-g2.x,-g2.z);}P.pitch=P.bpitch=0;global.__step(20); // up the beach, away from the sea
  const sd=walk('the strand',180,{KeyW:true});
  check(sd.sub<0.5&&sd.gr>0.9&&sd.along>3&&Math.abs(sd.spd-ls)<ls*0.4&&sd.nan===0,label+': walks the strand ashore ('+sd.along.toFixed(1)+' m at '+sd.spd.toFixed(2)+' m/s, '+(sd.gr*100).toFixed(0)+'% grounded)');
}
const HPI2=Math.PI/2;
walkRun('picker','picker (walk legs)');walkRun('scuttle','scuttle (paddle legs)');walkRun('ram','ram (flaps and legs)');
console.log(fails?'\nsteer: '+fails+' FAILED':'\nsteer: all ok');
process.exit(fails?1:0);
