// test/arrow.js — the arrow's body (v11.NNN, creatures_spec.js CORES.cups, arms.js CATCH; the person, 1 Jan 2027, of ten drawings: "H2 for sure", and "I would be open to the new arrow being
// smaller- it seems a bit oversized itself for a small prey hunter"). Its size; the pump, three cups that slide in and out of one another and never through; the two catchers, whose elbow folds one
// way whatever they do; what it catches, with both clasps on it; one catcher lost, done without and grown back; and a save of before, whose arrow is the one it was. Both tiers. `node test/arrow.js`.
'use strict';
const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__aw={DEFS,SPECS,CLADES,CUP,CATCH,AUTOTOMY,DAY_S,derive,compile,playerClade,founderClade,spawn,removeCreature,creatures,schools,holds,releaseHold,startHold,autotomy,canDropArm,armsOf,landsOn,swallows,playerBite,player,choose,V3,groundAt,chunkAt,mulberry,localToWorld,keys,CRV,placeIn,'
  +'startNew,startFrom,saveRecord,camBody,updateCreatures,updateSchools,updatePlayer,finishPlayer,updateStates,get bodies(){return bodies;},get mode(){return mode;},at(x,y,z){player.pos.set(x,y,z);cellsAround();},get t(){return t;},setT(v){t=v;},'
  +'setClock(h){clockH=h;TIDE=tideAt(h);clockTick();}};';
const tmp=path.join(require('os').tmpdir(),'tethys_arrow_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';require('./stub.js');require('./geo.js')(global.THREE);require(tmp);fs.unlinkSync(tmp); // geo.js: the real triangles, for how long it is and where the cups are
const X=global.__aw,P=X.player,PL=require('./places.js'),OLD=require('./oldarrow.js'),dt=1/60,DEG=180/Math.PI,[AX,AZ]=PL.arena;let fails=0;
Math.random=X.mulberry(61);
function check(ok,msg){if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);}
const f1=v=>v.toFixed(1),f2=v=>v.toFixed(2);
function step(){X.setT(X.t+dt);if(X.mode==='play')X.updatePlayer(dt);X.updateSchools(dt);X.updateCreatures(dt);if(X.mode==='play')X.finishPlayer(dt,X.bodies);X.updateStates(dt);}
function clearAll(){for(const h of X.holds.slice())X.releaseHold(h);for(const c of X.creatures.slice())X.removeCreature(c);X.schools.length=0;}
const catchers=o=>{const r=[];for(const g of o.b.rigs||[])for(const c of g.chains)if(c.elbow)r.push(c);return r;};
// every corner of a body as it is drawn, in its own space: the meshes, and the chains' boxes where its pose at rest has them
function corners(b){const A=[],s=b.g.scale.x,M=new global.THREE.Matrix4();b.g.updateMatrix();b.g.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position||(b.rigs||[]).some(r=>r.mesh===o))return;const q=o.geometry.attributes.position.array,e=X.placeIn(o,b.g,M);
    for(let i=0;i<q.length;i+=3)A.push((e[0]*q[i]+e[4]*q[i+1]+e[8]*q[i+2]+e[12])*s,(e[1]*q[i]+e[5]*q[i+1]+e[9]*q[i+2]+e[13])*s,(e[2]*q[i]+e[6]*q[i+1]+e[10]*q[i+2]+e[14])*s);});
  for(const r of b.rigs||[])for(const c of r.chains)for(let i=0;i<c.n*3+3;i++)A.push(c.restL[i]*s);return A;}
const span=(A,k)=>{let a=1e9,b=-1e9;for(let i=k;i<A.length;i+=3){if(A[i]<a)a=A[i];if(A[i]>b)b=A[i];}return [a,b];};

console.log('1. the body');
const d=X.derive(X.SPECS.arrow),B=X.compile(X.SPECS.arrow);B.anim(0,0,{});
{const A=corners(B),z=span(A,2),x=span(A,0),y=span(A,1),L=z[1]-z[0],C=X.CLADES.find(c=>c.id==='arrow');
  check(Math.abs(L-1.8)<0.06,'over all, its arms folded, it is '+f2(L)+' m (1.8 asked), '+f2(x[1]-x[0])+' wide and '+f2(y[1]-y[0])+' high');
  check(d.mass*1000>=60&&d.mass*1000<=80,'and '+(d.mass*1000).toFixed(0)+' kg (60 to 80 asked)');
  check(d.speed>=5.2&&d.speed<6.3,'what its build gives it is '+d.speed+' m/s');
  check(X.SPECS.arrow.core.kind==='cups'&&B.F.cups.length===3,'no gladius: a collar and three cups that slide');
  const A2=catchers({b:B});check(A2.length===2&&A2.every(c=>c.clasp&&c.n===3)&&A2[0].ringR>0&&A2[0].i!==A2[1].i,'and two arms, each of an upper arm, a forearm and a clasp, one a side');
  check(C.cam>=2.9&&C.cam<=3.3&&Math.abs(d.trunk/C.cam-1.54/3.8)<0.02,'the camera '+C.cam+' m behind it: the same share of the screen as the old one had at 3.8 ('+f2(d.trunk/C.cam)+', '+f2(1.54/3.8)+')');}

console.log('2. the pump');
{const Q=B.F.cups,rest=Q.map(q=>q.d),at=(spd,st,n)=>{let lo=Q.map(()=>1e9),hi=Q.map(()=>-1e9),t=10;for(let i=0;i<n;i++){t+=dt;B.anim(t,spd,st);if(i>60)Q.forEach((q,k)=>{const z=q.o.position.z;lo[k]=Math.min(lo[k],z);hi[k]=Math.max(hi[k],z);});}return Q.map((q,k)=>(hi[k]-lo[k])/rest[k]);};
  const still=at(0,{},400),swim=at(5,{},400);
  check(swim.every(v=>v>1)&&still.every(v=>v>0.1&&v<0.6),'swimming, every cup goes out its whole slide and in past where it is drawn, each stroke (×'+swim.map(f2).join(', ')+'); at rest it breathes (×'+still.map(f2).join(', ')+')');
  check(rest.every((v,k)=>!k||v>rest[k-1]),'the further back the further: '+rest.map(v=>f2(v*B.g.scale.x)).join(', ')+' m');
  // one in another: at every slide, the rim of a cup behind never wider than the one it goes into is round it
  const ring=(o,z0,z1)=>{let r=0;const p=o.geometry.attributes.position.array,e=o.position.z;for(let i=0;i<p.length;i+=3){const z=p[i+2]+e;if(z>=z0&&z<=z1)r=Math.max(r,Math.hypot(p[i],p[i+1]));}return r;};
  let bad=0,n=0;for(const f of [-0.35,0,0.5,1]){for(const q of Q)q.o.position.z=-q.d*f;for(let k=1;k<Q.length;k++){const a=Q[k-1].o,b=Q[k].o,A=span(Array.from(a.geometry.attributes.position.array),2),z0=A[0]+a.position.z,zf=span(Array.from(b.geometry.attributes.position.array),2)[1]+b.position.z;n++;if(!(zf>z0+0.01&&ring(b,z0+0.01,zf)<ring(a,z0-1e-3,zf)))bad++;}}
  check(!bad,'pulled in, as drawn and drawn right out, each cup stands in the one before it: no gap between two, and none through another ('+n+' looked at)');}

console.log('3. the arms');
X.setClock(4);X.at(AX,-18,AZ);X.choose(0,X.V3(AX,-18,AZ),0,0);P.dead=false;const gy=X.groundAt(AX,AZ);
// the elbow of each catcher, step by step: how far from straight it is (°), and whether the hinge it folds about ever turns over from one step to the next (past 150° it is shut, and which way that lies is how the shoulder is rolled)
const E={lo:180,hi:0,flip:0,n:0,M:new Map()};
function elbows(o){for(const c of catchers(o)){if(c.gone)continue;const p=c.pts,a=[p[3]-p[0],p[4]-p[1],p[5]-p[2]],b=[p[6]-p[3],p[7]-p[4],p[8]-p[5]],la=Math.hypot(...a),lb=Math.hypot(...b),h=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lh=Math.hypot(...h)||1e-9,
    ang=Math.atan2(lh,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])*DEG,w=E.M.get(c);E.lo=Math.min(E.lo,ang);E.hi=Math.max(E.hi,ang);E.n++;if(w&&ang>8&&ang<150&&(h[0]*w[0]+h[1]*w[1]+h[2]*w[2])/lh<0)E.flip++;E.M.set(c,h.map(v=>v/lh));}}
const put=(k,x,y,z,yaw)=>{const c=X.spawn(X.chunkAt(AX,AZ),k,X.V3(x,y,z),Math.random,{ent:-1});c.soft=false;c.moultT=0;c.juv=0;c.home.copy(c.pos);c.g.quaternion.setFromAxisAngle(X.V3(0,1,0),yaw);c.cool=0;return c;};
// (a quill, 33 kg: it was a picker while that weighed 35; the plated one is 20, a quarter of the arrow, which it eats and does not hold)
{const R=[];for(const [dx,dy,yaw] of [[0,0,1.2],[0.5,0,0.3],[-0.5,0.1,2],[0.1,0.5,0],[0,-0.5,1.5]]){clearAll();E.M.clear();P.hold=null;P.grabCD=0;P.yaw=P.byaw=Math.PI;P.pitch=P.bpitch=0;const q=put('quill',AX+dx,gy+9+dy,AZ+1.7,yaw),r={held:false,on:0,gap:9};
    for(let i=0;i<110;i++){if(!P.hold){P.pos.set(AX,gy+9,AZ);P.vel.set(0,0,0);q.pos.set(AX+dx,gy+9+dy,AZ+1.7);q.vel.set(0,0,0);}q.stun=0.2;q.hunger=0;P.hunger=0;P.oxyD=0;X.keys.KeyR=i>30;step();elbows(P);if(P.hold&&P.hold.b===q){r.held=true;r.on=Math.max(r.on,P.armT);}}
    X.keys.KeyR=false;R.push(r);}
  check(R.every(r=>r.held)&&R.filter(r=>r.on===2).length>=4,'it takes hold of a quill, which it is too light to swallow, ahead, to either side, above and below ('+R.filter(r=>r.held).length+' of 5), both clasps on it in '+R.filter(r=>r.on===2).length);
  // what it can swallow: a click, and the two go out for it, shut on it and bring it in, and it is eaten there; a second click has it at once
  const M=[];for(const two of [0,1]){clearAll();P.hold=null;P.grabCD=P.biteCD=0;P.hunger=0.5;P.yaw=P.byaw=Math.PI;const q=put('darter',AX+0.2,gy+9.1,AZ+1.5,1.2),w={on:0,at:-1};for(let i=0;i<90&&w.at<0;i++){if(i<20){P.pos.set(AX,gy+9,AZ);q.pos.set(AX+0.2,gy+9.1,AZ+1.5);}P.vel.set(0,0,0);if(i<=20)q.vel.set(0,0,0);q.stun=0.2;P.oxyD=0;if(i===20||two&&i===23){P.biteCD=0;X.playerBite();}step();elbows(P);w.on=Math.max(w.on,P.armT);if(!q.alive)w.at=(i-20)*dt;}M.push(w);}
  check(M[0].on===2&&M[0].at>0.3&&M[0].at<0.8&&M[1].at<0.1&&M[1].at>=0,'a click at a darter 1.5 m ahead: both clasps on it ('+M[0].on+') and it is eaten '+f2(M[0].at)+' s later, at a second click '+f2(M[1].at));
  // and swimming, the fish coming at it or making off, its tail to you, and wide awake (stunned it hid both of these): what it holds does not stop it (the player is kept out of the tails near it, and this one is at its mouth), nor turns round in its
  // clasps, which drew it into the head and the hands after it, and they came home over the brow
  {const R=[];for(const yaw of [0,0.6,1.2,1.9,2.5,Math.PI])for(const up of [0.12,-0.12]){clearAll();P.hold=null;P.grabCD=P.biteCD=0;P.hunger=0.5;P.yaw=P.byaw=Math.PI;P.pitch=P.bpitch=0;P.pos.set(AX,gy+9,AZ);P.vel.set(0,0,0);X.keys.KeyW=true;for(let i=0;i<90;i++){P.oxyD=0;step();}
      const r={v0:P.vel.length(),least:99,at:-1,high:-9,on:0},p=P.pos,q=put('darter',p.x,p.y+up,p.z+2.1,yaw);q.vel.copy(P.vel).multiplyScalar(0.7);q.school={members:[q],target:X.V3(p.x,p.y,p.z+30),pos:q.pos.clone(),home:q.pos.clone(),t:5,threat:null,scanT:0,sw:null};P.biteCD=0;X.playerBite();
      for(let i=0;i<90&&(r.at<0||i<r.at+40);i++){P.oxyD=0;step();r.least=Math.min(r.least,P.vel.length());r.on=Math.max(r.on,P.armT);if(!q.alive&&r.at<0)r.at=i;if(r.at>=0)for(const c of catchers(P))r.high=Math.max(r.high,c.pts[c.n*3+1]-p.y);}X.keys.KeyW=false;R.push(r);}
    const lo=k=>f2(Math.min(...R.map(k))),hi=k=>f2(Math.max(...R.map(k)));
    check(R.every(r=>r.at>10&&r.least>r.v0*0.8),'at a swim it takes one without stopping, however it lies: '+f1(R[0].v0)+' m/s at the click, '+lo(r=>r.least)+' at the least in '+R.length+' until it is eaten and two thirds of a second more; eaten '+lo(r=>r.at*dt)+' to '+hi(r=>r.at*dt)+' s on');
    check(R.every(r=>r.on===2),'both clasps on it before it is eaten, in '+R.filter(r=>r.on===2).length+' of '+R.length);
    check(R.every(r=>r.high<0.1),'and its hands fold home under the chin, not over the brow: '+hi(r=>r.high)+' m over its middle at the highest');}
  clearAll();P.hold=null;for(const v of [27,200]){E.M.clear();X.CRV.on=true;X.CRV.mv='fly';X.CRV.vx=X.CRV.vy=X.CRV.vz=0;X.CRV.spd=v;P.pos.set(PL.open[0],v>100?150:-20,PL.open[1]);P.yaw=0;for(let i=0;i<200;i++){X.keys.KeyW=i>20&&i<140;if(i===90)P.yaw+=1.2;P.hunger=0;P.oxyD=0;step();elbows(P);}X.keys.KeyW=false;}X.CRV.mv='';X.CRV.on=false;
  check(E.flip===0&&E.lo>5&&E.hi<178,'through all of that and flown at 200 m/s, no elbow goes straight and none folds the other way: '+f1(E.lo)+' to '+f1(E.hi)+'° from straight, '+E.flip+' turned over in '+E.n+' steps');}
// wild ones, hungry, each with one of its prey before it
{const out=[];for(const k of X.DEFS.arrow.prey){let got=0,both=0,sec=[];for(let n=0;n<4;n++){clearAll();P.pos.set(AX,gy+9,AZ-9);P.vel.set(0,0,0);const h=put('arrow',AX,gy+9,AZ,0),q=put(k,AX+(n-1.5)*0.8,gy+9.4,AZ+6,Math.PI/2);if(X.DEFS[k].role==='boid'){q.school={members:[q],target:q.pos.clone(),pos:q.pos.clone(),home:q.pos.clone(),t:5,threat:null,scanT:0};}let two=false,i=0;
      for(;i<60*12&&q.alive;i++){h.hunger=0.95;h.stam=1;h.cool=0;if(h.state!=='chase'&&h.state!=='lunge'&&!h.hold){h.state='chase';h.target=q;}P.hunger=0;step();if(h.armT===2)two=true;}if(!q.alive){got++;sec.push(i*dt);if(two)both++;}}out.push(k+' '+got+' of 4 ('+(sec.length?f1(sec.sort((a,b)=>a-b)[sec.length>>1])+' s':'-')+')');if(got<3)out.bad=1;out.both=(out.both||0)+both;out.n=(out.n||0)+got;}
  check(!out.bad,'wild and hungry it catches what it eats: '+out.join(', '));check(out.both>=8,'with both its arms on it, '+out.both+' of the '+out.n+' of them');
  const big=Object.keys(X.DEFS).filter(k=>X.SPECS[k]&&X.DEFS.arrow.prey.indexOf(k)>=0&&X.derive(X.SPECS[k]).mass>d.mass*1.2);check(!big.length,'and nothing it goes for is much heavier than it'+(big.length?': '+big.join(', '):''));}

console.log('4. one arm lost');
const lose=(o)=>{const a=put('hood',o.pos.x,o.pos.y,o.pos.z+4,Math.PI),h=X.startHold(a,o,{x:o.pos.x,y:o.pos.y,z:o.pos.z,ci:0},0,0);if(!h)return false;X.autotomy(h);X.removeCreature(a);return true;};
{clearAll();P.pos.set(AX,gy+9,AZ);P.vel.set(0,0,0);P.hold=null;P.held=0;const A=catchers(P);check(X.canDropArm(P),'held, it can leave an arm behind');const v0=P.speedK;
  check(lose(P)&&P.armsLost===1&&A.filter(c=>c.gone).length===1,'it leaves one');check(!X.canDropArm(P),'and never the other');
  // (4 m off: what its arms touch, and not how near it is, which takes hold of a thing by itself: combat.js landsOn)
  const small=put('darter',AX,gy+9,AZ+4,0),large=put('picker',AX+1,gy+9,AZ+4,0);P.touchF=1e9;P.armT=1;P.grab=small;const s=X.landsOn(P,small);P.grab=large;const l=X.landsOn(P,large);P.grab=null;P.armT=0;P.touchF=-1;
  check(X.swallows(P,small)&&s&&!l,'with one it still takes what it can swallow whole, and nothing bigger');
  const rec=JSON.parse(JSON.stringify((()=>{X.startNew(X.founderClade('arrow'));X.at(AX,gy+9,AZ);lose(P);return X.saveRecord();})()));X.startFrom(rec);const g=catchers(P).filter(c=>{step();return c.gone;}).length;
  check(rec.arms===1&&P.armsLost===1&&g===1&&P.regrow&&P.regrow.length===1,'saved and loaded, it is still without it, and its time to grow back is kept');
  X.setT(X.t+X.AUTOTOMY.regrow*X.DAY_S*0.5);step();const half=catchers(P).find(c=>c.gone);check(!!half&&half.grow>0.4&&half.grow<0.6,'half the days on it is half back ('+(half?f2(half.grow):'-')+')');
  X.setT(X.t+X.AUTOTOMY.regrow*X.DAY_S*0.52);step();check(P.armsLost===0&&catchers(P).every(c=>!c.gone)&&P.speedK===v0,'and whole after '+X.AUTOTOMY.regrow);}

console.log('5. a save of before');
{clearAll();X.startNew(X.playerClade(JSON.parse(JSON.stringify(OLD))));const rec=JSON.parse(JSON.stringify(X.saveRecord()));X.startFrom(rec);const o=X.derive(OLD),n=P.b.rigs.reduce((m,r)=>Math.max(m,r.chains.length),0);let ok=true;
  for(let i=0;i<120;i++){X.keys.KeyW=true;step();ok=ok&&isFinite(P.pos.x+P.pos.y+P.pos.z);}X.keys.KeyW=false;
  check(P.clade.spec.core.kind==='mantle'&&n===8&&!catchers(P).length,'its arrow is the one it was: a mantle and eight arms');
  check(Math.abs(P.clade.mass-o.mass*1000)<1&&P.clade.speed===o.speed&&ok&&P.vel.length()>1,'as heavy as it was ('+P.clade.mass.toFixed(0)+' kg), as fast ('+P.clade.speed+' m/s), and it swims');}
console.log(fails?fails+' FAILED':'arrow: ok');process.exit(fails?1:0);
