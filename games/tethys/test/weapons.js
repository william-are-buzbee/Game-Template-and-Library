// test/weapons.js — a weapon hits where it is drawn (v11.NNN; COMBAT.md §13, src/weapons.js). The person, 31 Dec 2026: "Weaponry should recieve some attention so that the hitboxes are accurate and you
// can physically use your weapons to harm or hunt". Of sixty blows of the old hood forty-nine fell with nothing of its claws on the prey. Here: the edge of each wired weapon lies on what is drawn, in its poses; a body beside
// the path is not hit and one in it is, on the part that was in it; a fast point does not pass through a thin body; a slow touch pushes and does not wound; a point is as deep as its tip is, deeper the
// faster it came; armour stops it; and the hood's blows fall with its claws on the skin, as often as they fell. Both tiers. `node test/weapons.js`.
'use strict';
const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__wp={DEFS,SPECS,CLADES,playerClade,spawn,removeCreature,creatures,schools,holds,releaseHold,player,choose,V3,groundAt,chunkAt,mulberry,freshShapes,worldShapes,edgeGap,simSeed,faceQ,simStep,carcasses,bodyExt,'
  +'Wpn,WPN,WPN_POSE,WPN_AI,WPN_ME,WH,wpnOf,wpnWired,wpnSweep,wpnPose,wpnTurn,wpnPlace,wpnGo,bite,grab(v){mouseGrab=v;},get mode(){return mode;},setClock(h){clockH=h;TIDE=tideAt(h);clockTick();},at(x,y,z){player.pos.set(x,y,z);cellsAround();},'
  +'on:{land:null,wound:null,bruise:null,kill:null,miss:null,hold:null}};'
  +'{const F=__wp.on,cb=combatBite,ow=openWound,br=bruise,kl=kill,ms=missed,sh=startHold;combatBite=function(a,b,h){if(F.land)F.land(a,b,h);return cb(a,b,h);};openWound=function(o,by,ci,rho,at,v){const w=ow(o,by,ci,rho,at,v);if(F.wound)F.wound(o,by,ci,rho,at,v);return w;};'
  +'bruise=function(o,by,at){if(F.bruise)F.bruise(o,by,at);return br(o,by,at);};kill=function(c,by,sw){if(c.alive&&F.kill)F.kill(c,by,sw);return kl(c,by,sw);};missed=function(c,tg){ms(c,tg);if(F.miss)F.miss(c,tg);};startHold=function(a,b,h,d){const r=sh(a,b,h,d);if(F.hold)F.hold(a,b,h,r);return r;};}'
  +'die=function(){for(const h of holds.slice())if(h.b===player)releaseHold(h);player.blood=0;player.bleed=0;player.wounds=null;};';
const tmp=path.join(require('os').tmpdir(),'tethys_weapons_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';require('./stub.js');require(tmp);fs.unlinkSync(tmp);
const X=global.__wp,P=X.player,PL=require('./places.js'),dt=1/60,V=X.V3,T0=process.cpuUsage().user;let fails=0;
Math.random=X.mulberry(61);
function check(ok,msg){if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);}
const f2=v=>v.toFixed(2),[AX,AZ]=PL.arena,AY=-14;
function clearAll(){for(const h of X.holds.slice())X.releaseHold(h);for(const c of X.creatures.slice())X.removeCreature(c);X.schools.length=0;for(const k in X.on)X.on[k]=null;}
const mk=(k,x,y,z,yaw,seed)=>{const c=X.spawn(X.chunkAt(AX,AZ),k,V(x,y,z),X.mulberry(seed||5),{ent:-1});c.soft=false;c.moultT=0;c.juv=0;c.home.copy(c.pos);c.g.quaternion.setFromAxisAngle(V(0,1,0),yaw||0);return c;};
X.setClock(4);X.at(AX,AY,AZ);X.choose(0,V(AX,AY,AZ),0,0);for(let i=0;i<40;i++){P.pos.set(AX,AY,AZ);X.simStep(dt);}
function be(kind){X.CLADES[3]=X.playerClade(X.SPECS[kind]);X.choose(3,V(AX,AY,AZ),0,0);clearAll();P.dead=false;P.pos.set(AX,AY,AZ);P.vel.set(0,0,0);P.yaw=P.byaw=Math.PI;P.pitch=P.bpitch=0;P.biteCD=0;P.grabCD=0;X.grab(false);X.faceQ(P);P.g.position.copy(P.pos);P.g.updateMatrix();X.worldShapes(P);}
// ---- the edge is the drawn piece ----
{const body=k=>{const c=mk(k,AX,AY,AZ,0.7);return c;};
  for(const [k,style] of [['hood','claws'],['sickle','spears']]){clearAll();const c=body(k),W=new X.Wpn(c),s=c.g.scale.x;c.g.position.copy(c.pos);c.g.updateMatrix();let off=0,out=0,n=0;const D=X.WPN_POSE[style];
    check(W.n===(style==='claws'?4:2)&&W.style===style,k+': '+W.n+' drawn pieces are its edges');
    for(const [a,b,p] of [['rest','drawn',0],['rest','drawn',0.5],['drawn','out',0],['drawn','out',0.4],['drawn','out',0.8],['drawn','out',1]]){for(let i=0;i<2;i++)for(let j=0;j<3;j++)W.q[i*3+j]=D[a][j]+(D[b][j]-D[a][j])*p;X.wpnTurn(W);W.fresh=true;X.wpnPlace(c,W);
      for(let j=0;j<W.n;j++){const m=W.mesh[j],A=m.geometry.attributes.position,N=W.now,q=j*6,E=[[N[q],N[q+1],N[q+2]],[N[q+3],N[q+4],N[q+5]]],v=V(),near=[1e9,1e9],len=Math.hypot(E[0][0]-E[1][0],E[0][1]-E[1][1],E[0][2]-E[1][2]);
        for(let i=0;i<A.count;i++){v.set(A.getX(i),A.getY(i),A.getZ(i));for(let g=m;g&&g!==c.g;g=g.parent){g.updateMatrix();v.applyMatrix4(g.matrix);}v.applyMatrix4(c.g.matrix);
          for(let e=0;e<2;e++)near[e]=Math.min(near[e],Math.hypot(v.x-E[e][0],v.y-E[e][1],v.z-E[e][2]));
          out=Math.max(out,X.edgeGap(...E[0],...E[1],v.x,v.y,v.z,v.x,v.y,v.z)/len);}
        off=Math.max(off,near[0]/len,near[1]/len);n++;}}
    check(off<0.2&&out<0.24,k+': in six poses each edge ends where its piece does (within '+f2(off)+' of its length) and nothing of the piece stands further off it than '+f2(out)+' of that');}}
// ---- in the path and beside it ----
const go=(o)=>{const R={hit:null,w:[],b:0,k:null,held:false,meet:0};X.on.wound=(b,by,ci,rho,at,v)=>{if(by===P)R.w.push({ci:ci,v:v,at:at.clone?at.clone():V(at.x,at.y,at.z)});};X.on.bruise=(b,by)=>{if(by===P)R.b++;};X.on.kill=(c,by)=>{if(by===P)R.k=c.kind;};X.on.hold=(a,b,h,r)=>{if(a===P){R.held=true;R.ci=h?h.ci:-1;}};
  const q0=o.q.pos.clone();R.deep=0;R.d2=0;
  for(let i=0;i<(o.n||60);i++){if(o.still!==false||i<2){o.q.stun=1;o.q.vel.set(0,0,0);o.q.pos.copy(q0);}else o.q.stun=1;if(o.speed!==undefined&&i<(o.push||1e9)&&!R.stop)P.vel.set(0,0,o.speed);else if(o.speed===undefined)P.vel.set(0,0,0);if(o.speed===undefined)P.pos.set(AX,AY,AZ);if(o.click&&i===2)X.bite();if(o.grab)X.grab(true);
    const n0=R.w.length+R.b+(R.k?1:0)+(R.held?1:0);X.simStep(dt);const W=P.wpn;for(let k=0;k<2;k++)if(W&&W.inB[k]){R.deep=Math.max(R.deep,W.inM[k]);R.d2=W.inD[k];R.stop=true;}
    if(!R.hit&&R.w.length+R.b+(R.k?1:0)+(R.held?1:0)>n0)R.hit={x:X.WH.x,y:X.WH.y,z:X.WH.z,ci:X.WH.ci,v:X.WH.v,i:i,ph:W.ph};if(o.until&&R.hit)break;}
  R.pushed=o.q.vel.length();R.moved=o.q.pos.distanceTo(q0);X.grab(false);return R;};
// the whole way the claws take, and how near a body put somewhere comes to it: the test's own measure, off the drawn path
const pathGap=(q)=>{const W=X.wpnOf(P),s=P.g.scale.x,m=P.g.matrix.elements,w=(i)=>{const L=W.path,x=L[i],y=L[i+1],z=L[i+2];return [m[0]*x+m[4]*y+m[8]*z+P.pos.x,m[1]*x+m[5]*y+m[9]*z+P.pos.y,m[2]*x+m[6]*y+m[10]*z+P.pos.z];};X.freshShapes(q);let d=1e9;for(let k=0;k<X.WPN.K;k++)for(let j=0;j<W.n;j++){const i=(k*W.n+j)*6,a=w(i),b=w(i+3);for(const c of q.shapesW)d=Math.min(d,X.edgeGap(...a,...b,c.ax,c.ay,c.az,c.bx,c.by,c.bz)-c.r-W.fit[j][6]*s);}return d;};
{let on=0,onN=0,off=0,offN=0,far=0;const rng=X.mulberry(12);
  for(let i=0;i<70;i++){be('hood');const q=mk('needle',AX+(rng()-0.5)*3,AY+(rng()-0.5)*2.6,AZ+1.6+rng()*2.6,rng()*6.28,9);q.g.position.copy(q.pos);q.shapeF=-1;let own=1e9;X.freshShapes(q);for(const w of q.shapesW)for(const v of P.shapesW)own=Math.min(own,X.edgeGap(w.ax,w.ay,w.az,w.bx,w.by,w.bz,v.ax,v.ay,v.az,v.bx,v.by,v.bz)-w.r-v.r);if(own<0.1){continue;}
    const g=pathGap(q);if(g>-0.06&&g<0.12)continue;const r=go({q:q,click:true,n:34});if(g>=0.12){offN++;if(r.hit)off++;}else{onN++;if(r.hit){on++;far=Math.max(far,Math.abs(X.edgeGap(r.hit.x,r.hit.y,r.hit.z,r.hit.x,r.hit.y,r.hit.z,q.shapesW[r.hit.ci].ax,q.shapesW[r.hit.ci].ay,q.shapesW[r.hit.ci].az,q.shapesW[r.hit.ci].bx,q.shapesW[r.hit.ci].by,q.shapesW[r.hit.ci].bz)-q.shapesW[r.hit.ci].r));}}}
  check(off===0&&offN>=8,'the claws, shut: a body beside their path is not hit ('+off+' of '+offN+', the nearest 0.12 m off it)');check(on===onN&&onN>=6,'and one in it is ('+on+' of '+onN+')');check(far<0.02,'at a point on its skin (within '+f2(far)+' m)');}
// the part that was in the path: a ridge lying across it, its tail in the claws or its trunk
{const part=(dz)=>{be('hood');const q=mk('ridge',AX,AY-0.35,AZ+3.1,Math.PI/2,4);q.g.position.copy(q.pos);q.g.updateMatrix();X.freshShapes(q);const w=q.shapesW[dz],u=dz?0.85:0.5;q.pos.x-=w.bx+(w.ax-w.bx)*u-AX;q.pos.y-=(w.ay+w.by)/2-(AY-0.35);q.pos.z-=(w.az+w.bz)/2-(AZ+3.0+w.r);q.g.position.copy(q.pos);q.shapeF=-1;const r=go({q:q,grab:true,n:50,until:true});return r.held?r.ci:-1;};
  const n=mk('ridge',AX+40,AY,AZ,0,4).b.hit.length,own=[];for(let i=0;i<n;i++)own.push(part(i));check(own.every((c,i)=>c===i),'the hold is on the part that was in them: '+own.map((c,i)=>'capsule '+i+' → '+c).join(', '));}
// what they hold is no swivel: carried along, it keeps the way it lay (to here it came about to face the way it was carried, and swung through the claws), and turns with who holds it
{const rel=(q)=>{const u=P.g.quaternion,v=P.hold.fix,x=u.clone().multiply(v),w=q.g.quaternion;return 2*Math.acos(Math.min(1,Math.abs(x.x*w.x+x.y*w.y+x.z*w.z+x.w*w.w)));};
  const carry=(kind,turn)=>{be('hood');const q=mk(kind,AX+0.2,AY-0.5,AZ+4.4,Math.PI/2,6),r=go({q:q,grab:true,speed:4.5,still:false,n:90,until:true});if(!r.held)return [kind,-1,-1,-1];X.grab(true);const y0=P.yaw,u0=P.g.quaternion.clone();let most=0,t=0;for(let i=0;i<70&&P.hold;i++){P.yaw=P.byaw=y0+turn*Math.min(1,i/50);q.stun=1;P.vel.set(0,0,2);X.simStep(dt);if(P.hold){most=Math.max(most,rel(q));t++;}}const w=P.g.quaternion;X.grab(false);return [kind,most,2*Math.acos(Math.min(1,Math.abs(u0.x*w.x+u0.y*w.y+u0.z*w.z+u0.w*w.w))),t];};
  const a=carry('grazer',0),b=carry('ridge',0.9);console.log('  held and carried: '+[a,b].map(r=>r[0]+' '+f2(r[1])+' rad at most from how it lay, the holder turned '+f2(r[2])+' ('+r[3]+' steps)').join(', '));
  check(a[1]>=0&&a[1]<X.WPN.give+0.1&&a[3]>40,'a body held in the claws keeps the way it lay in them as it is carried');check(b[1]>=0&&b[2]>0.5&&b[1]<b[2],'and comes round with who holds it');}
// ---- a fast point through a thin body ----
{be('sickle');const W=X.wpnOf(P),q=mk('needle',AX,AY,AZ+9,Math.PI/2,3);q.g.position.copy(q.pos);q.shapeF=-1;X.freshShapes(q);const r=Math.min(...q.shapesW.map(w=>w.r));let n=0;for(let k=0;k<20;k++){const z0=AZ+7+k*0.09;for(const [a,z] of [[W.was,z0],[W.now,z0+3]]){a[0]=AX;a[1]=AY;a[2]=z-4;a[3]=AX;a[4]=AY;a[5]=z;}if(X.wpnSweep(P,W,0,q,dt,true)&&Math.abs(X.WH.z-(AZ+9))<r*1.2+0.05)n++;}
  check(n===20,'a point going 3 m in a step (180 m/s) is stopped by a needle '+f2(r*2)+' m through ('+n+' of 20 starts)');for(const [a,z] of [[W.was,AZ+5],[W.now,AZ+11]]){a[0]=AX;a[1]=AY+r*3;a[2]=z-4;a[3]=AX;a[4]=AY+r*3;a[5]=z;}check(!X.wpnSweep(P,W,0,q,dt,true),'and not by one it passes over');}
// ---- the spears, swum with ----
{const swim=(kind,v,o)=>{be('sickle');const q=mk(kind,AX+0.76,AY-0.75,AZ+14,Math.PI/2,6);for(let i=0;i<45;i++){P.pos.set(AX,AY,AZ);P.vel.set(0,0,0);q.pos.set(AX+0.76,AY-0.75,AZ+14);q.vel.set(0,0,0);q.stun=1;X.grab(true);X.simStep(dt);}if(o&&o.back){q.g.quaternion.setFromAxisAngle(V(0,1,0),Math.PI/2);}const r=go(Object.assign({q:q,grab:true,speed:v,still:false,n:o&&o.n||200},o));r.r=q.b.hit[0].r*q.g.scale.x;r.q=q;return r;};
  const s=swim('grazer',1.6,{n:330});check(!s.w.length&&!s.k&&!s.held&&s.deep===0&&s.moved>0.1,'levelled spears brought against a grazer at 1.6 m/s push it ('+f2(s.moved)+' m) and do not wound it');
  const a=swim('grazer',2.6,{push:400,n:260}),b=swim('grazer',3.0,{push:400,n:240}),c=swim('grazer',6,{push:400,n:160});console.log('  at 2.6, 3 and 6 m/s: '+[a,b,c].map(r=>f2(r.deep)+' m in'+(r.k?', dead':r.held?', held':'')+(r.w.length?', '+r.w.length+' wounds':'')).join(' | ')+' (its trunk '+f2(a.r)+' m in radius)');
  check(a.deep>0&&b.deep>a.deep&&(c.k||c.deep>b.deep),'the faster it is swum in, the deeper it goes');check(a.deep<b.r*2&&(a.w.length||a.held||a.k),'and it is a wound, as deep as the tip went');
  const h=swim('hood',5,{push:400,n:220});check(!h.w.length&&!h.k&&h.deep===0&&h.b>0,'a hood\'s shell stops it: felt, not opened');}
// ---- small prey on a point: dead where the point was, not drawn to the mouth; at the mouth a click takes it ----
{be('sickle');let e=null;X.bite();for(let i=0;i<60&&!e;i++){P.pos.set(AX,AY,AZ);P.vel.set(0,0,0);X.simStep(dt);const N=P.wpn.now;if(P.wpn.ph===4)e=V(N[3]+(N[0]-N[3])*0.2,N[4]+(N[1]-N[4])*0.2,N[5]+(N[2]-N[5])*0.2);} // a place the point goes through
  be('sickle');const q=mk('needle',e.x,e.y,e.z,Math.PI/2,6),n0=X.carcasses.length,r=go({q:q,click:true,n:34}),d=q.pos.distanceTo(e);check(!q.alive&&q.dead===true&&X.carcasses.length===n0+1&&d<1.5,'a needle on the point is killed there and lies there ('+f2(d)+' m from where it was), not in the mouth');
  const eat=z=>{be('sickle');const c=mk('needle',AX,AY,AZ+z,Math.PI/2,8);for(let i=0;i<2;i++){c.pos.set(AX,AY,AZ+z);c.vel.set(0,0,0);c.stun=1;P.pos.set(AX,AY,AZ);P.vel.set(0,0,0);X.simStep(dt);}X.bite();return !c.alive&&!c.dead;},W=X.wpnOf(P);check(eat(W.front+0.5)&&!eat(W.front+1.6),'a click takes a small animal half a metre from the mouth, and not one a metre and a half off');}
// ---- the click: out along its line and back, on what is there or on water ----
{be('sickle');const W=X.wpnOf(P);X.bite();const tip=()=>{const l=[W.now[5]-P.pos.z,W.ph];return l;};let far=0,back=0,ph=new Set();for(let i=0;i<90;i++){P.pos.set(AX,AY,AZ);P.vel.set(0,0,0);X.simStep(dt);const [z,p]=tip();ph.add(p);far=Math.max(far,z);back=z;}
  check(ph.has(1)&&ph.has(3)&&ph.has(4)&&ph.has(5)&&W.ph===0,'a click with nothing there: drawn, thrust, back, and carried again');check(far>8.5&&back<3,'the point '+f2(far)+' m ahead at its furthest, folded away at the end ('+f2(back)+')');}
// ---- the hood ----
{const L=[];let miss=0,open=1e9;const rng=X.mulberry(99),N=14;for(let i=0;i<N;i++){be('hood');X.choose(0,V(AX,AY,AZ),0,0);clearAll();P.dead=false;const az=rng()*6.283,d=9+rng()*5,yaw=rng()*6.283,sp=1+rng()*2,q=i%2?P:mk('darter',AX,AY,AZ,0,7+i),h=mk('hood',AX+Math.cos(az)*d,AY+(rng()-0.5)*3,AZ+Math.sin(az)*d,0,50+i),fy=Math.atan2(AX-h.pos.x,AZ-h.pos.z);h.g.quaternion.setFromAxisAngle(V(0,1,0),fy);h.vel.set(Math.sin(fy)*3,0,Math.cos(fy)*3);if(q!==P)P.pos.set(AX+26,AY+6,AZ);
    let land=false;X.on.land=(a,b,hit)=>{if(a!==h||land)return;land=true;X.freshShapes(b);const W=h.wpn;let g=1e9;for(let j=0;j<W.n;j++)for(const w of b.shapesW)g=Math.min(g,X.edgeGap(W.now[j*6],W.now[j*6+1],W.now[j*6+2],W.now[j*6+3],W.now[j*6+4],W.now[j*6+5],w.ax,w.ay,w.az,w.bx,w.by,w.bz)-w.r-W.fit[j][6]*h.g.scale.x);L.push(g);};X.on.miss=a=>{if(a===h){miss++;open=Math.min(open,h.biteT);}};
    for(let k=0;k<60*14&&!land;k++){h.hunger=1;h.stam=1;P.hunger=0;P.oxyD=0;if(h.state!=='chase'&&!h.hold){h.state='chase';h.target=q;h.cool=0;}q.stun=q===P?0:0.2;q.vel.set(Math.sin(yaw)*sp,0,Math.cos(yaw)*sp);q.pos.addScaledVector(q.vel,q===P?0:dt);X.simStep(dt);}}
  const m=Math.max(...L);console.log('  the hood: '+L.length+' of '+N+' prey struck, '+miss+' strikes missed; the claws off the skin as the blow fell: '+f2(m)+' m at most');
  check(L.length>=N-4,'the hood still hunts');check(m<0.12,'and every blow falls with its claws on the prey (1.64 m off at the most to v11.493)');if(miss)check(open>1.5,'a miss leaves it open: '+f2(open)+' s before it can strike again');}
console.log('  '+((process.cpuUsage().user-T0)/1e6).toFixed(0)+' s');
if(fails){console.error('weapons: '+fails+' failed');process.exit(1);}console.log('weapons: all ok');process.exit(0);
