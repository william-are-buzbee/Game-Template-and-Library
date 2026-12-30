// Headless check of flight (v11.371; FLIGHT.md, src/flight.js): the soarer flown through the real frame loop with the keys a player has, in air held still or rising by a
// known amount, and what it does read against what a wing of its size and weight does on Earth. Fails when the glide, the sink, the climb, the dive, the plunge, a launch or a landing is
// out of its band, when flight makes energy out of nothing, on a NaN, or when the air itself (airAt) lifts where it should not. `node test/fly.js`; TIER=low. LOG=1 prints a line a second.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nconst __air0=airAt;global.__fl={webWings,wingQ,wingArea,WING,camArm,player,choose,keys,founderClade,waveH,groundAt,sampleH,cellsAround,creatures,removeCreature,FX,fxToggle,FLY,UPDR,SKY,CELLS,FRONTS,CLD_LF,CLD_LIFE,CLD_S,SPECS,derive,compile,startSpot,startNew,flyYaw,founderList,seen,setMode:m=>{mode=m;},setT:v=>{t=v;clockH=v*CLOCK_RATE;},setAir:f=>{airAt=f||__air0;},airAt:(x,y,z)=>__air0(x,y,z,{x:0,y:0,z:0}),cldTh0,cldN,cldBaseAt,FZ0,CLOUD_H,CLOUD_T,groundIn:inWorld,roofed:(x,h,z)=>{const ch=chunkAt(x,z);for(let y=h+0.8;y<h+6;y+=0.6)if(solidPush(V3(x,y,z),1.2,null,ch,true))return true;return false;}};';
const tmp=path.join(require('os').tmpdir(),'tethys_fly'+(process.env.TIER||'')+'.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';
require('./stub.js');require('./geo.js')(global.THREE);require(tmp);
const X=global.__fl,P=X.player,K=X.keys,G=9.8;let fails=0;
const check=(ok,msg)=>{if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);};
const PLC=require('./places.js'),[DX,DZ]=PLC.beside;
const C=X.founderClade('soarer'),W=C.flies;
const still=(x,y,z,o)=>{o.x=o.y=o.z=0;return o;},rise=w=>(x,y,z,o)=>{o.x=o.z=0;o.y=w;return o;};
const clearKeys=()=>{for(const k in K)K[k]=false;};
function put(y,v,yaw,vy){for(const c of X.creatures.slice())X.removeCreature(c);clearKeys();P.pos.set(DX,y,DZ);P.yaw=P.byaw=yaw||0;P.pitch=P.bpitch=0;P.vel.set(-Math.sin(P.yaw)*v,vy||0,-Math.cos(P.yaw)*v);P.fl.on=false;P.fl.tired=0;P.fl.free=0;P.fl.out=0;P.fl.cd=0;P.fl.k=0;P.fl.amp=0;P.fl.stall=0;P.fl.sT=0;P.fl.down=0;P.hunger=0;P.dead=false;}
const E=()=>G*P.pos.y+0.5*P.vel.lengthSq(); // J/kg
let nan=0;function fly(sec,keys,each){Object.assign(K,keys||{});for(let i=0;i<sec*60;i++){if(each)each(i);global.__step(1);if(![P.pos.x,P.pos.y,P.pos.z,P.vel.x,P.vel.y,P.vel.z,P.byaw,P.bpitch,P.fl.bank,P.fl.v].every(isFinite))nan++;
    if(process.env.LOG&&i%60===59)console.log('   ',(i/60+1/60).toFixed(0)+'s y '+P.pos.y.toFixed(1)+' v '+P.fl.v.toFixed(1)+' vy '+P.vel.y.toFixed(2)+' bank '+(P.fl.bank*57.3).toFixed(0)+' g '+P.fl.load.toFixed(2)+' k '+P.fl.k.toFixed(2)+' tired '+P.fl.tired.toFixed(2)+' sub '+P.sub.toFixed(2)+(P.grounded?' ground':''));}}
X.setMode('menu');X.choose(C);X.setT(120);X.setAir(still);if(!X.FX.freeLook)X.fxToggle('freeLook');
console.log('the soarer: '+W.m.toFixed(2)+' kg, '+W.b.toFixed(2)+' m across, '+W.S.toFixed(3)+' m² of wing, aspect '+W.A.toFixed(1)+', '+(W.m*G/W.S).toFixed(0)+' N/m²; stalls at '+W.vs.toFixed(1)+' m/s, glides flattest at '+W.vg.toFixed(1)+'; swims '+C.speed.toFixed(1)+' m/s; camera '+C.cam+' m');
check(W.m>3.5&&W.m<7.5&&W.b>2.7&&W.b<3.3&&W.A>8&&W.A<14,'its mass, span and aspect are a big soaring bird\'s');
// 1 the glide, hands off
put(300,W.vg);fly(12);{const y0=P.pos.y,x0=P.pos.x,z0=P.pos.z;fly(30);const dy=y0-P.pos.y,d=Math.hypot(P.pos.x-x0,P.pos.z-z0),r=d/dy;console.log('  the glide: '+(d/30).toFixed(1)+' m/s, sinking '+(dy/30).toFixed(2)+' m/s, '+r.toFixed(1)+' to 1');
  check(r>12&&r<20&&dy/30>0.35&&dy/30<0.95,'hands off it glides 12–20 to 1, sinking 0.35–0.95 m/s');check(P.fl.v>W.vs*1.05,'and holds its speed over the stall');}
// 2 dropped from rest it recovers
put(300,0);{let lo=1e9;fly(12,null,()=>{lo=Math.min(lo,P.pos.y);});check(lo>225&&P.vel.y>-1.5&&P.fl.v>W.vs,'dropped from rest it is gliding again within 75 m ('+(300-lo).toFixed(0)+' m lost in 12 s)');}
// 3 the beat
put(300,W.vg);fly(5,{Space:true});{const y0=P.pos.y;fly(20,{Space:true});const c=(P.pos.y-y0)/20;check(c>0.7&&c<2,'the steady beat climbs 0.7–2 m/s ('+c.toFixed(2)+')');}
put(300,W.vg);{const e0=E();fly(9,{ShiftLeft:true});const c=(E()-e0)/G/9;check(c>3&&c<6.5,'the hard beat is worth 3–6.5 m/s of climb ('+c.toFixed(2)+')');check(P.fl.tired>0.6,'and tires it in seconds ('+P.fl.tired.toFixed(2)+' after 9 s)');}
put(300,W.vg);P.fl.tired=1;fly(5,{Space:true});{const y0=P.pos.y;fly(20,{Space:true},()=>{P.fl.tired=1;});const c=(P.pos.y-y0)/20;check(c>-0.45&&c<0.5,'spent, the beat barely holds it up ('+c.toFixed(2)+' m/s)');}
// 4 no energy from nothing: a dive and a zoom without a beat
put(400,W.vg);{const e0=E();let hi=e0,vm=0,up=0,rk=0;fly(4,{KeyC:true},i=>{if(i>60)rk=Math.max(rk,Math.abs(P.fl.bank));hi=Math.max(hi,E());vm=Math.max(vm,P.fl.v);});let yl=P.pos.y;clearKeys();P.yaw=P.byaw;fly(9,{KeyW:true},()=>{P.pitch=0.6;hi=Math.max(hi,E());if(P.pos.y<yl){yl=P.pos.y;up=yl;}up=Math.max(up,P.pos.y);});
  console.log('  a 4 s dive: '+(400-yl).toFixed(0)+' m down at '+vm.toFixed(1)+' m/s, then '+(up-yl).toFixed(0)+' m back');check(rk<0.35,'it dives straight, not rocking ('+(rk*57.3).toFixed(0)+'° at most)');check(hi<=e0+2,'a dive and a zoom make no energy');check(vm>22&&vm<50,'folded it goes 22–50 m/s');check(up-yl>0.35*(400-yl),'and buys back over a third of the height');}
// 4b (v11.372) up is up: space lifts the nose at once; looking up climbs until the speed runs out, then it stalls, drops and flies again; looking down pushes over; a dive first buys the height a glide cannot
put(300,W.vg);{fly(1,{Space:true});check(P.bpitch>0.2&&P.vel.y>1.2,'a second of space: the nose is up and it is climbing ('+(P.bpitch*57.3).toFixed(0)+'°, '+P.vel.y.toFixed(1)+' m/s)');}
const zoom=(sec,look)=>{let y0=P.pos.y,hi=y0,st=0,lo=1e9;fly(sec,{KeyW:true},()=>{P.pitch=look;if(P.fl.stall&&!st)st=1;if(st)lo=Math.min(lo,P.pos.y);hi=Math.max(hi,P.pos.y);});return {up:hi-y0,st:st,drop:hi-lo};};
put(300,W.vg);{const z=zoom(6,0.8);console.log('  looking up from a glide: '+z.up.toFixed(1)+' m gained, then '+(z.st?'a stall, '+z.drop.toFixed(1)+' m lost':'no stall'));check(z.up>1&&z.up<8&&z.st,'it climbs a few metres, runs out of speed and stalls');check(z.drop<40,'and catches itself within 40 m');
  fly(4,{KeyW:true},()=>{P.pitch=-0.1;});check(!P.fl.stall&&P.fl.v>W.vs,'the nose lowered it flies on');}
put(300,W.vg);{let st=0;fly(20,{KeyW:true},()=>{P.pitch=0.05;st=Math.max(st,P.fl.stall);});check(!st&&P.pos.y<300&&P.pos.y>270,'w held at the horizon for 20 s glides, no stall');}
put(300,W.vg);{fly(2.5,{KeyW:true},()=>{P.pitch=-1;});const v=P.fl.v,d=300-P.pos.y;check(d>18&&v>18,'looking down it goes down ('+d.toFixed(0)+' m in 2.5 s, '+v.toFixed(0)+' m/s)');let lo=1e9;const z=(()=>{let y=1e9,hi=0;fly(5,{KeyW:true},()=>{P.pitch=0.8;y=Math.min(y,P.pos.y);hi=Math.max(hi,P.pos.y-y);});return hi;})();check(z>14,'and the speed buys a wall: '+z.toFixed(0)+' m over the bottom of the dive');}
// 5 the steering
put(300,W.vg);fly(6,{KeyW:true},()=>{P.yaw=1.5;P.pitch=0;});check(Math.abs(Math.atan2(Math.sin(P.byaw-1.5),Math.cos(P.byaw-1.5)))<0.12,'w turns it onto the look');
put(300,W.vg);fly(3);{const b0=P.byaw;P.yaw=b0+2.5;fly(4);check(Math.abs(P.byaw-b0)<0.05,'free look, no key: it holds its course while the view goes round');}
put(300,W.vg);fly(4,{KeyA:true});{let turned=0,b=P.byaw,y0=P.pos.y,mb=0;fly(20,{KeyA:true},()=>{const d=Math.atan2(Math.sin(P.byaw-b),Math.cos(P.byaw-b));turned+=d;b=P.byaw;mb=Math.max(mb,Math.abs(P.fl.bank));});const w=turned/20,r=P.fl.v/w;
  console.log('  circling: '+r.toFixed(0)+' m radius, banked '+(mb*57.3).toFixed(0)+'°, sinking '+((y0-P.pos.y)/20).toFixed(2)+' m/s');check(w>0.4&&P.fl.bank<-0.4,'a circles it to the left, left side down');check(r>8&&r<30,'in a circle of 8–30 m');check((y0-P.pos.y)/20<1.8,'sinking under 1.8 m/s');}
check(P.b.frame.rotation.z<-0.3,'and the body drawn has its left side (+x) down ('+P.b.frame.rotation.z.toFixed(2)+' rad)');
// 6 rising air
X.setAir(rise(3));put(300,W.vg);fly(3,{KeyD:true});{const y0=P.pos.y;fly(20,{KeyD:true});const c=(P.pos.y-y0)/20;check(c>1.2&&c<2.6,'circling in air that rises 3 m/s it climbs 1.2–2.6 ('+c.toFixed(2)+')');}X.setAir(still);
// 7 the plunge and the way out; and a dive across the wind, which must not rock either
X.setAir((x,y,z,o)=>{o.x=5+0.01*y;o.y=0;o.z=-3;return o;});put(400,W.vg);{let rk=0;fly(4,{KeyC:true},i=>{if(i>90)rk=Math.max(rk,Math.abs(P.fl.bank));});check(rk<0.6,'in a cross wind it dives without rolling over ('+(rk*57.3).toFixed(0)+'°)');}X.setAir(still);
put(60,W.vg);fly(1,{KeyC:true});{let vin=0,deep=0;for(let i=0;i<600&&P.sub<0.5;i++){fly(1/60);if(P.sub<0.5)vin=P.vel.length();}fly(2,{KeyC:true},()=>{deep=Math.min(deep,P.pos.y);});console.log('  the plunge: in at '+vin.toFixed(1)+' m/s, '+(-deep).toFixed(1)+' m deep');check(vin>15&&deep<-2.5&&deep>-25,'it dives in at speed, 2.5–25 m deep');check(!P.dead&&P.fl.k>0.8,'its wings folded in the water');
  clearKeys();let t=0,out=false;fly(25,{Space:true},()=>{t++;if(!out&&P.sub<0.1&&P.pos.y>2.5)out=t/60;});check(out!==false,'space brings it up and out of the water ('+(out||0).toFixed?.(1)+' s)');check(P.pos.y>4&&P.fl.on&&P.fl.v>W.vs*0.9,'and the beat carries it away ('+P.pos.y.toFixed(1)+' m up at '+P.fl.v.toFixed(1)+' m/s)');}
// 7b (v11.372; the person: "I stuck to it and couldn't get up") lying on the sea's floor, space or w and a look up lifts it off (v11.398: a floor flat to 0.8 m within 3; the first at that depth is a slope of 45° now, where it lies half against the rock; v11.455: and open water over it, for the first is beside a young mushroom of coral now, and under a cap one swims out and not up)
{let s=null;for(let r=200;r<30000&&!s;r+=100)for(let a=0;a<6.28&&!s;a+=0.1){const x=DX+Math.cos(a)*r,z=DZ+Math.sin(a)*r,h=X.groundIn(x,z,500)?X.sampleH(x,z):-99;if(h<-9&&h>-16&&[[3,0],[-3,0],[0,3],[0,-3]].every(q=>Math.abs(X.sampleH(x+q[0],z+q[1])-h)<0.8)){put(0,0);P.pos.set(x,h+1,z);X.cellsAround();if(!X.roofed(x,h,z))s=[x,h,z];}}
  for(const [nm,ks,pt] of [['space',{Space:true},0],['w, looking up',{KeyW:true},0.9]]){put(0,0);P.pos.set(s[0],s[1]+1,s[2]);X.cellsAround();fly(4,{KeyC:true});const g=P.grounded,y0=P.pos.y;clearKeys();fly(2,ks,()=>{P.pitch=pt;});check(g&&P.pos.y-y0>1.5,'off the sea\'s floor with '+nm+' ('+(P.pos.y-y0).toFixed(1)+' m in 2 s)');}}
// 8 the land: down on it, a walk, off it again
{let s=null;for(let r=500;r<60000&&!s;r+=250)for(let a=0;a<6.28&&!s;a+=0.4){const x=DX+Math.cos(a)*r,z=DZ+Math.sin(a)*r,h=X.groundIn(x,z,500)?X.sampleH(x,z):-1;if(h>6&&h<60&&[0,1,2,3,4,5,6,7].every(k=>Math.abs(X.sampleH(x+30*Math.cos(k*0.785),z+30*Math.sin(k*0.785))-h)<2.5))s=[x,h,z];}
  check(!!s,'a flat place on land to try');if(s){put(0,0);P.pos.set(s[0],s[1]+3,s[2]);P.vel.set(0,0,-W.vg);X.cellsAround();for(const c of X.creatures.slice())X.removeCreature(c);let down=false;fly(8,{KeyS:true},()=>{if(P.grounded)down=true;});clearKeys();fly(1);check(down&&P.grounded&&!P.dead,'braking it lands');check(P.fl.k>0.8&&P.vel.length()<0.6,'folds its wings and stands');
    const x0=P.pos.x,z0=P.pos.z;P.yaw=P.byaw;P.pitch=0;fly(3,{KeyW:true});const d=Math.hypot(P.pos.x-x0,P.pos.z-z0);check(d>1.5&&d<8&&P.grounded,'walks, slowly ('+(d/3).toFixed(1)+' m/s)');clearKeys();fly(0.5);const g0=P.pos.y;let hi=0;fly(6,{Space:true},()=>{hi=Math.max(hi,P.pos.y-X.groundAt(P.pos.x,P.pos.z));});check(P.fl.on&&hi>2.5,'and launches off flat ground in still air ('+hi.toFixed(1)+' m over it in 6 s)');}}
// 8c into the ground: hard it tumbles and gets up; softly it does not
{let s=null;for(let r=500;r<60000&&!s;r+=250)for(let a=0;a<6.28&&!s;a+=0.4){const x=DX+Math.cos(a)*r,z=DZ+Math.sin(a)*r,h=X.groundIn(x,z,500)?X.sampleH(x,z):-1;if(h>6&&h<60&&[0,1,2,3,4,5,6,7].every(k=>Math.abs(X.sampleH(x+30*Math.cos(k*0.785),z+30*Math.sin(k*0.785))-h)<2.5))s=[x,h,z];}
  put(0,0);P.pos.set(s[0],s[1]+18,s[2]);P.vel.set(0,-4,-6);X.cellsAround();let dn=0;fly(3,{KeyC:true},()=>{dn=Math.max(dn,P.fl.down);});check(dn>0.8&&!P.dead,'dived into the ground it tumbles ('+dn.toFixed(1)+' s down), alive');clearKeys();fly(3);check(P.fl.down===0,'and gets up');}
// 8b launches in a trade wind, eight ways round: off the sea and off the land, each airborne and climbing away
{const W7=(x,y,z,o)=>{const g=Math.max(X.groundAt(x,z),X.waveH(x,z)),f=Math.min(Math.log(1+Math.max(y-g,0.02)/0.0004)/Math.log(25001),1.3);o.x=-7*f;o.y=0;o.z=0;return o;};X.setAir(W7);const bad=[];
  for(let k=0;k<8;k++){put(0,0,k*0.785);P.pos.y=X.waveH(DX,DZ)-0.05;fly(8,{Space:true});if(!(P.fl.on&&P.pos.y>1.5))bad.push('sea '+k*45+'° '+P.pos.y.toFixed(1));}
  check(!bad.length,'in a 7 m/s wind it leaves the sea whichever way it faces'+(bad.length?': '+bad.join(', '):''));}
// 9 the sky's own air: sampled over the sea under a settled deck
{X.setAir(null);X.CELLS.length=X.FRONTS.length=0;const S=[];let mean=0,n=0,cl=0,mc=0;for(let i=0;i<900;i++){const x=DX+((i*7919)%1000-500)*40,z=DZ+((i*104729)%1000-500)*40;if(X.sampleH(x,z)>-15)continue;const o=X.airAt(x,X.CLOUD_H+150,z);S.push(o.y);mean+=o.y;n++;const d=X.cldN(x,z,x-X.SKY.windOff[0],z-X.SKY.windOff[1],X.FZ0)>X.cldTh0()+0.05;if(d&&o.y>1.5)cl++;}
  mean/=n;S.sort((a,b)=>a-b);const up=S.filter(v=>v>1.5).length/n;console.log('  the air 150 m over the base, '+n+' points: '+S[0].toFixed(1)+' to '+S[n-1].toFixed(1)+' m/s, mean '+mean.toFixed(2)+', over 1.5 in '+(up*100).toFixed(0)+'% ; cover '+X.SKY.cover.toFixed(2));
  check(S[n-1]>2.5&&S[n-1]<7,'its best lift is 2.5–7 m/s');check(up>0.04&&up<0.4,'worth circling in over 4–40% of the sky');check(Math.abs(mean)<0.8,'and the sky as a whole hardly rises');
  let a=0;for(let i=0;i<60;i++)a=Math.max(a,X.airAt(DX+i*700,3,DZ).y);check(a<1,'close over the sea there is next to none');const lo=X.airAt(DX,1,DZ),hi=X.airAt(DX,200,DZ),u=o=>Math.hypot(o.x,o.z);check(u(lo)<u(hi),'the wind is slower near the waves');}
// 10 a new game's start
{X.setAir(null);{const p=X.startSpot(C);X.choose(C,p,X.flyYaw(p));}clearKeys();fly(8);check(P.pos.y>150&&!P.grounded&&P.fl.on&&!P.dead,'put into the world in the air it is gliding ('+P.pos.y.toFixed(0)+' m up after 8 s)');check(X.founderList().some(r=>r.id==='soarer'),'and a new game offers it from the first visit');}
// 11 (v11.378) the wings as they are drawn: the grid of webWings posed by itself, in the body's frame
{const R=0.148,p={span:7.2,chord:1.2,taper:0.6,sweep:0.28,dih:0.05,x:0.06,y:0.07,z:0.34,tz:-1.02,ty:0.015,tl:0.56,tw:0.67,w:0.05,th:0.005,sx:R*3.4,sy:-R*3.5},g={add(){}},pal={mantle:[1,1,1]},rAt=z=>z>0.1?R:Math.max(0.03,R*(z+1.1)/1.2),w=X.webWings(g,pal,p,null,rAt),V=w.pos,Q=X.wingQ,{N,M}=X.WING,side=N*M*36+(N+N-3)*72+36;
  const pose=(o,t)=>{w.pose(Q(o),t||0);return V.slice();},ext=(A,k)=>{let a=1e9,b=-1e9;for(let i=k;i<A.length;i+=3){a=Math.min(a,A[i]);b=Math.max(b,A[i]);}return [a,b];};check(side*2===V.length,'two wings and the tail, '+V.length/9+' triangles');
  const topArea=A=>{let S=0;for(let s=0;s<2;s++)for(let q=0;q<N*M;q++)for(let r=0;r<2;r++){const o=s*side+q*36+r*9;S+=Math.abs((A[o+3]-A[o])*(A[o+8]-A[o+2])-(A[o+5]-A[o+2])*(A[o+6]-A[o]))/2;}return S;};
  const S0=pose({}),a=topArea(S0),d=X.wingArea(p);check(Math.abs(a/d-1)<0.08,'the wing drawn is the wing it flies on ('+a.toFixed(2)+' and '+d.toFixed(2)+')');
  const F=pose({k:1}),fx=ext(F,0),fz=ext(F,2);check(fx[1]<0.3&&fx[0]>-0.3&&fz[0]>-1.8,'drawn in it lies along the body ('+(fx[1]-fx[0]).toFixed(2)+' across, from '+ext(S0,0)[1].toFixed(1)+' a side)');
  const H=pose({k:0.5}),hx=ext(H,0);check(hx[1]>0.9&&hx[1]<2.6&&ext(H,2)[1]>p.z+0.12,'half in it is shorter, the wrist pushed forward ('+hx[1].toFixed(2)+', '+ext(H,2)[1].toFixed(2)+' ahead, the shoulder '+p.z+')');
  const G0=pose({stand:1,k:1}),gy=ext(G0,1)[0],cl=0.22/0.4;check(gy>-cl-0.07&&gy<-cl+0.07,'stood on, its wrists reach the ground ('+(gy*0.4).toFixed(2)+' m, the body '+(cl*0.4).toFixed(2)+' up)');
  const L=pose({rr:1}),te=s=>{const i=Math.floor(N*0.7),q=s*side+(i*M+M-1)*36;let y=0;for(let k=0;k<6;k++)y+=L[q+k*3+1];return y;};check(te(1)>te(0)+0.05,'rolling right, the right wing\'s trailing edge is up');
  let far=0,bad=0,last=pose({});for(let i=1;i<=50;i++){const n=pose({k:i/50});for(let e=0;e<n.length;e+=3)far=Math.max(far,Math.hypot(n[e]-last[e],n[e+1]-last[e+1],n[e+2]-last[e+2]));last=n;}check(far<0.25,'it draws in without a jump ('+far.toFixed(2)+' at most in a fiftieth)');
  for(let i=0;i<400;i++){const r=k=>((i*k)%97)/96,n=pose({k:r(13),amp:r(29),ph:r(31)*6.3,load:r(37)*4,brake:r(41),rr:r(43)*2-1,stand:i%4?0:r(53),walk:r(59)*6.3,loose:r(61)},i);for(const v of n)if(!(Math.abs(v)<4.5))bad++;}check(!bad,'and in 400 poses at random no point is lost');
  check(X.camArm(C)<=C.cam&&X.camArm(C)>C.cam*0.4,'the camera stands no further than its span asks');}
check(nan===0,'no NaN');
console.log(fails?fails+' FAILED':'flight: all as it should be');process.exit(fails?1:0);
