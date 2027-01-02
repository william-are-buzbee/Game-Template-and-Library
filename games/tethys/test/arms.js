// test/arms.js — what an animal does with its arms (v11.486; COMBAT.md §12, src/arms.js). The person, 31 Dec 2026: mouthparts "will orbit towards you in an unbelievable and strange way",
// "like pointing many pencil tips at you", "at a 90 degree angle from the animals face"; the arrow's "will fly backwards into your own head and disappear due to the speed"; the eel "rolls
// up on you and kind of whacks you with its tail". A hunter of each make is put before its prey and followed through its take: the arms gathered ahead of it, then each with a place of
// its own on the prey, none over the cone, none in the prey or in its own body, none faster than a chain goes, and the prey at the mouth at the end. Both tiers. `node test/arms.js`.
'use strict';
const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||path.join(__dirname,'..'); // ROOT: another tree's source, for a before
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__ar={DEFS,playerClade,simSeed,CHAIN_V,spawn,removeCreature,creatures,schools,holds,releaseHold,player,choose,V3,groundAt,chunkAt,mulberry,localToWorld,worldShapes,stepRigs,bodyPose,CRV,keys,'
  +'updateCreatures,updateSchools,updatePlayer,finishPlayer,updateStates,get bodies(){return bodies;},get mode(){return mode;},at(x,y,z){player.pos.set(x,y,z);cellsAround();},get t(){return t;},setT(v){t=v;},frame(){frameNo++;},'
  +'setClock(h){clockH=h;TIDE=tideAt(h);clockTick();}};';
const tmp=path.join(require('os').tmpdir(),'tethys_arms_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';require('./stub.js');require(tmp);fs.unlinkSync(tmp);
const X=global.__ar,P=X.player,D=X.DEFS,PL=require('./places.js'),OLD=require('./oldarrow.js'),dt=1/60,DEG=180/Math.PI;let fails=0;
Math.random=X.mulberry(61);
function check(ok,msg){if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);}
const cl=v=>Math.max(-1,Math.min(1,v)),F=X.V3(),f1=v=>v.toFixed(1),f2=v=>v.toFixed(2),med=a=>a.length?a.slice().sort((p,q)=>p-q)[a.length>>1]:0;
function step(){X.frame();X.setT(X.t+dt);if(X.mode==='play')X.updatePlayer(dt);X.updateSchools(dt);X.updateCreatures(dt);if(X.mode==='play')X.finishPlayer(dt,X.bodies);X.updateStates(dt);}
function clearAll(){for(const h of X.holds.slice())X.releaseHold(h);for(const c of X.creatures.slice())X.removeCreature(c);X.schools.length=0;}
const faceP=(yaw)=>{P.yaw=P.byaw=yaw+Math.PI;P.pitch=P.bpitch=0;};
// a body's own axes, its arms (the chains ahead of the body: a tail behind the head is none, nor a feeler), and how deep a point is in a body's capsules
const fwd=o=>F.set(0,0,1).applyQuaternion(o.g.quaternion);
const arms=o=>{const r=[];for(const g of o.b.rigs||[])for(const c of g.chains)if(c.sign>0&&!c.feel)r.push(c);return r;};
const deep=(S,x,y,z,k)=>{let d=1e9;for(const w of S||[]){const ex=w.bx-w.ax,ey=w.by-w.ay,ez=w.bz-w.az,l=ex*ex+ey*ey+ez*ez,u=l>1e-9?Math.max(0,Math.min(1,((x-w.ax)*ex+(y-w.ay)*ey+(z-w.az)*ez)/l)):0;d=Math.min(d,Math.hypot(x-w.ax-ex*u,y-w.ay-ey*u,z-w.az-ez*u)-w.r*(k||1));}return -d;};
// how deep an arm is in its own body past where its pose at rest has it (the root sits in the head: from the second free point)
const own=o=>{let m=0;const e=o.g.matrix.elements;for(const c of arms(o))for(let k=2;k<=c.n;k++){const i=k*3,R=c.restL,w=j=>e[j]*R[i]+e[j+4]*R[i+1]+e[j+8]*R[i+2]+e[j+12];
  m=Math.max(m,deep(o.shapesW,c.pts[i],c.pts[i+1],c.pts[i+2],0.85)-Math.max(0,deep(o.shapesW,w(0),w(1),w(2),0.85)));}return m;};
const off=(o,c)=>{fwd(o);const i=c.n*3,x=c.pts[i]-c.pts[0],y=c.pts[i+1]-c.pts[1],z=c.pts[i+2]-c.pts[2];return Math.acos(cl((x*F.x+y*F.y+z*F.z)/(Math.hypot(x,y,z)||1)))*DEG;};
// how far a point of a body's long arms (the longest, and any within a fifth of it) stands off the body's axis, as a share of the arm; how far the free end of one is from a prey's skin, as a share of it
const armLen=c=>{let q=0;for(const w of c.L)q+=w;return q;},longs=o=>{const A=arms(o),m=Math.max(...A.map(armLen));return A.filter(c=>armLen(c)>m*0.8);};
const wideOff=o=>{let m=0;fwd(o);for(const c of longs(o)){const l=armLen(c);for(let k=1;k<=c.n;k++){const x=c.pts[k*3]-o.pos.x,y=c.pts[k*3+1]-o.pos.y,z=c.pts[k*3+2]-o.pos.z,d=x*F.x+y*F.y+z*F.z;m=Math.max(m,Math.hypot(x-F.x*d,y-F.y*d,z-F.z*d)/l);}}return m;};
const freeEnd=(o,S)=>Math.max(...longs(o).filter(c=>!c.mouth).map(c=>{const i=c.n*3;return -deep(S,c.pts[i],c.pts[i+1],c.pts[i+2])/armLen(c);}),-9);
// how fast a point goes about its own root (m/s), from the step before, less what the body's own turning takes it along by (v11.506): that is what physics.js holds to CHAIN_V, and a lurker that turned as its arms whipped round came out at 40.5
const pace=(o,M)=>{let m=0;const u=o.g.quaternion.clone(),q=M.get(o)||u,v=X.V3();M.set(o,u);for(const c of arms(o)){const w=M.get(c);if(w)for(let k=1;k<=c.n;k++){const i=k*3;v.set(w[i]-w[0],w[i+1]-w[1],w[i+2]-w[2]).applyQuaternion(u.clone().set(-q.x,-q.y,-q.z,q.w)).applyQuaternion(u);m=Math.max(m,Math.hypot(c.pts[i]-c.pts[0]-v.x,c.pts[i+1]-c.pts[1]-v.y,c.pts[i+2]-c.pts[2]-v.z)/dt);}M.set(c,Float32Array.from(c.pts));}return m;};
// the capsule nearest a point, and a point's angle about its axis (degrees)
const nearCap=(S,m)=>{let b=null,d=1e9;for(const w of S){const q=-deep([w],m.x,m.y,m.z);if(q<d){d=q;b=w;}}return b;};
const about=(w,q)=>{const e=X.V3(w.bx-w.ax,w.by-w.ay,w.bz-w.az);if(e.length()<1e-3)e.set(0,0,1);e.normalize();const u=X.V3(0,1,0).addScaledVector(e,-e.y);if(u.length()<0.1)u.set(1,0,0).addScaledVector(e,-e.x);u.normalize();const v=e.clone().cross(u),r=X.V3(q[0]-w.ax,q[1]-w.ay,q[2]-w.az);return Math.atan2(r.dot(v),r.dot(u))*DEG;};
const mouth=o=>{const g=o.b.grip;return X.localToWorld(o,g.at,X.V3());};

const [AX,AZ]=PL.arena;X.setClock(4);X.at(AX,-18,AZ);X.choose(0,X.V3(AX,-18,AZ),0,0);P.dead=false;
for(let i=0;i<60;i++){P.pos.set(AX,-18,AZ);P.vel.set(0,0,0);step();}
// ---- the take ----
// h: the hunter, p: its prey, d: from how far, side: how far aside of its line it starts, over: how far over it the prey hangs (what sits); apart: m between the places two of its arms
// have on the prey, the middle pair's, at least (girth: on a prey so thick, r in m; on a thinner one its two sides are so much nearer, and its skin so much further in, and the arms are round it a few steps later: v11.506, the person's arrow is 0.19 and was 0.26); clasp: an arrow's two jointed arms (v11.506), each with its clasp on the skin and the two well apart, round it or along it; off: how far off its skin an arm is and still on it, of its length, 0.12 if not said (the quill is a shell 14 cm thick now, and the arrow's short arms, 14 cm long in a ring of 20, lie 4 cm off its sides: v11.511); the old arrow's ring of eight is asked of a hook: a quill is 14 cm thick now, and eight arms have no room on it; near: how far from the mouth it is at the least as it is taken (the eel takes with its mouth and not with its arms, and is 7 m and not 9: v11.507); wrap: arms, that go round it (a slowblood's petals are short and stiff: they close over it)
const SC={ortho:{h:'ortho',apart:0.565/* v11.511: 0.067 of its length, as it was: 0.72 of one of 10.8 m, and it is 8.45 */,girth:0.26,wrap:1,p:'player',d:16},great:{h:'great',apart:1.7,wrap:1,p:'grazer',d:16},lurker:{h:'lurker',apart:1.0,girth:0.26,wrap:1,p:'player',over:7},ridge:{h:'ridge',apart:0.5,p:'player',d:18},eel:{h:'eel',apart:0.2,near:0.04,p:'player',d:12},'the player\'s arrow':{h:'player',apart:0.15,off:0.3,clasp:1,p:'quill',d:1.9},'an arrow of an old save':{h:'player',spec:OLD,apart:0.4,wrap:1,p:'hook',d:1.9}};
function take(s){clearAll();const x=AX,z=AZ,G=X.groundAt(x,z),y=s.over?G+1.5+s.over:G+9,yp=Math.PI/2-0.5,ch=X.chunkAt(x,z);P.dead=false;P.cause='';P.blood=0;P.wounds=null;P.held=0;P.hold=null;P.grab=null;X.keys.KeyR=false;
  const mk=(k,X0,Y0,Z0,yaw)=>{const c=X.spawn(ch,k,X.V3(X0,Y0,Z0),Math.random,{ent:-1});c.soft=false;c.moultT=0;c.juv=0;c.home.copy(c.pos);c.g.quaternion.setFromAxisAngle(X.V3(0,1,0),yaw);c.cool=0;return c;};
  let H,Q;if(s.h==='player'){if(s.spec)X.choose(X.playerClade(s.spec),X.V3(x,y,z),0,0);H=P;P.pos.set(x,y,z);faceP(0);Q=mk(s.p,x+0.1,y+0.05,z+s.d,yp);}
  else{Q=s.p==='player'?P:mk(s.p,x,y,z,yp);if(Q!==P)P.pos.set(x+22,y,z); /* out of its way (v11.506): at the place the last prey was held it is in the great's path, and small enough now to be a mouthful */if(Q===P){P.pos.set(x,y,z);faceP(yp);}H=s.over?mk(s.h,x-0.4,G+0.6,z-1.2,0.3):mk(s.h,x-s.d*0.25,y+1.5,z-s.d,0);if(!s.over)H.vel.set(0,0,3);}
  const q0=Q.pos.clone(),M=new Map(),R={hold:-1,r:0,free:[],cone:[],open:[],tips:[],bend:[],span:[],pair:[],clasp:[],armL:0,prey:0,own:0,v:0,vi:0,gap0:0,gap1:0,n:0,on:0};
  for(let i=0;i<720;i++){
    if(R.hold<0){const e=s.h==='player'?0:i*dt*0.8;Q.pos.set(q0.x+Math.sin(yp)*e,q0.y,q0.z+Math.cos(yp)*e);Q.vel.set(0,0,0);if(Q!==P){Q.g.quaternion.setFromAxisAngle(X.V3(0,1,0),yp);Q.stun=0.1;Q.hunger=0;}
      if(H!==P){H.hunger=0.95;H.cool=0;H.stam=1;H.chaseT=0;if(s.over){if(i<40)H.state='sit';if(i===40){H.state='lunge';H.target=Q;H.lungeT=2.5;H.bit=false;H.biteT=0;}}else if(H.state!=='chase'){H.state='chase';H.target=Q;}}}
    if(H===P){P.pos.set(q0.x-0.1,q0.y-0.05,q0.z-s.d);P.vel.set(0,0,0);if(i===60)X.keys.KeyR=true;}
    P.hunger=0;P.oxyD=0;step();const A=arms(H),v=pace(H,M);if(i<30)continue;
    if(R.hold<0&&H.hold)R.hold=i;const h=H.hold;if(v>R.v){R.v=v;R.vi=i;}
    if(R.hold<0){R.own=Math.max(R.own,own(H));if(H.state==='chase'){const m=mouth(H),g=-deep(Q.shapesW,m.x,m.y,m.z);(g>Math.max(...A.map(c=>c.dz*c.n*H.g.scale.x))+3.7?R.cone:R.open).push(Math.max(...A.map(c=>off(H,c))));}continue;}
    if(!h||h.b!==Q||i>R.hold+75)break;
    const S=Q.shapesW,m=mouth(H);R.n++;const g=Math.max(0,-deep(S,m.x,m.y,m.z));if(R.n===1){R.gap0=Math.max(g,h.len);R.r=Math.max(...S.map(w=>w.r));}R.gap1=g;
    R.own=Math.max(R.own,own(H));for(const c of A)for(let k=1;k<=c.n;k++)R.prey=Math.max(R.prey,deep(S,c.pts[k*3],c.pts[k*3+1],c.pts[k*3+2]));
    if(R.n>=(s.girth&&R.r<s.girth?46:40))R.free.push(freeEnd(H,S));if(R.n>=20){const w=nearCap(S,m),T=[],E=[];let on=0,th=[],bend=[]; // w: the prey's capsule at the mouth; T: where each arm is on it, about its axis
      for(const c of A){let d=1e9,q=null;const zs=[];if(c.elbow){const i=c.n*3;E.push([c.pts[i],c.pts[i+1],c.pts[i+2],-deep(S,c.pts[i],c.pts[i+1],c.pts[i+2])]);R.armL=armLen(c);}for(let k=1;k<=c.n;k++){const z=-deep(S,c.pts[k*3],c.pts[k*3+1],c.pts[k*3+2])-c.r[k-1];zs.push(z);if(z<d){d=z;q=[c.pts[k*3],c.pts[k*3+1],c.pts[k*3+2]];}}
        if(d>(s.off||0.12)*(c.elbow?armLen(c):c.dz*c.n*H.g.scale.x))continue;on++;T.push(q);zs.forEach((z,k)=>{if(z<=Math.max(d,0.03*c.dz*c.n*H.g.scale.x))th.push(about(w,[c.pts[k*3+3],c.pts[k*3+4],c.pts[k*3+5]]));}); /* every part of it that touches (v11.511): an arm coiled round a thin prey has no one nearest point, and by the first of them the coil counted for nothing */ let t=0;for(let k=2;k<=c.n;k++){const i=k*3,p=c.pts,ax=p[i-3]-p[i-6],ay=p[i-2]-p[i-5],az=p[i-1]-p[i-4],bx=p[i]-p[i-3],by=p[i+1]-p[i-2],bz=p[i+2]-p[i-1];t+=Math.acos(cl((ax*bx+ay*by+az*bz)/(Math.hypot(ax,ay,az)*Math.hypot(bx,by,bz)||1)))*DEG;}bend.push(t);}
      const L=[];for(let a=0;a<T.length;a++)for(let b=0;b<a;b++)L.push(Math.hypot(T[a][0]-T[b][0],T[a][1]-T[b][1],T[a][2]-T[b][2]));R.tips.push(med(L));R.on=Math.max(R.on,on);R.bend.push(Math.max(0,...bend));
      th.sort((p,q)=>p-q);let gap=th.length?th[0]+360-th[th.length-1]:360;for(let a=1;a<th.length;a++)gap=Math.max(gap,th[a]-th[a-1]);R.span.push(360-gap);if(E.length===2){R.pair.push(Math.hypot(E[0][0]-E[1][0],E[0][1]-E[1][1],E[0][2]-E[1][2]));R.clasp.push(Math.max(E[0][3],E[1][3]));}}}
  X.keys.KeyR=false;R.A=arms(H).length;let l=0;for(const c of arms(H)){let q=0;for(const w of c.L)q+=w;l+=q/R.A;}R.len=l;if(s.spec)X.choose(0,X.V3(AX,-18,AZ),0,0);return R;}
console.log('the take');
for(const k of Object.keys(SC)){const sd=61+Object.keys(SC).indexOf(k);Math.random=X.mulberry(sd);X.simSeed(sd);const R=take(SC[k]); // each on streams of its own, the page's and the sim's (v11.506): what one does is not by what the ones before it drew
  const s=SC[k],thin=s.girth?Math.max(0,s.girth-R.r):0,apart=s.apart-2*thin,cone=Math.max(0,...R.cone),open=Math.max(0,...R.open);
  check(R.hold>0&&R.n>20,k+' takes hold of '+(s.p==='player'?'the person\'s arrow':'a '+s.p)+' ('+R.n+' steps of it read)');
  if(R.cone.length)check(cone<30&&open<60&&R.open.length>5,'   after it, its arms are ahead of it, none more than '+f1(cone)+'° off its axis; about to take it they open, '+f1(open)+'° at most');
  check(R.on===R.A&&med(R.tips)>apart,'   '+R.on+' of '+R.A+' arms are on it, each in a place of its own: '+f2(med(R.tips))+' m between two, over '+f2(apart));
  if(s.clasp)check(med(R.clasp)<0.06&&med(R.pair)>0.4*R.armL,'   the clasps of its two jointed arms are both on it, '+f2(med(R.clasp))+' m from its skin at most, and '+f2(med(R.pair))+' m apart, over '+f2(0.4*R.armL));
  if(s.wrap)check(med(R.span)>150&&med(R.bend)>60,'   they go round it: over '+med(R.span).toFixed(0)+'° of it, the most bent of them by '+med(R.bend).toFixed(0)+'°');
  if(s.wrap)check(R.free.length>5&&Math.max(...R.free)<0.27,'   what is over of a long arm curls in round it: no free end further from its skin than '+f2(Math.max(-9,...R.free))+' of the arm once it is at the mouth, under 0.27');
  check(R.gap0>(s.near||0.1)&&R.gap1<0.15+thin&&R.gap1<R.gap0,'   it is drawn in: '+f2(R.gap0)+' m from the mouth as it is taken, '+f2(R.gap1)+' at the end');
  check(R.prey<0.03&&R.own<0.03,'   no arm in the prey ('+f2(R.prey)+' m at most) nor in its own body past its rest ('+f2(R.own)+')');
  check(R.v<X.CHAIN_V+0.5,'   no part of an arm faster than '+f1(R.v)+' m/s about its root');
  if(process.env.SAY)console.log('    ','bend',f1(med(R.bend)),'span',f1(med(R.span)),'vmax at',R.vi-R.hold,'len',f2(R.len),'r',f2(R.r));
}
// ---- the cone: a prey within an arm's length and to the side is not reached for ----
console.log('the cone');
{const x=AX,z=AZ,y=X.groundAt(AX,AZ)+9;for(const k of ['ortho','ridge']){const W=[];for(const a of [0,25,60,90]){clearAll();const H=X.spawn(X.chunkAt(x,z),k,X.V3(x,y,z),Math.random,{ent:-1}),mx=k==='ortho'&&H.g.updateMatrix() /* v11.511: its scale is not in the matrix before this. The old ortho's was 1; the new one's prey stood 0.9 m further off than it says. The ridge's 2.2 m was found without it, and stays */,m=mouth(H).sub(H.pos).length(),L=Math.max(...arms(H).map(c=>c.dz*c.n*H.g.scale.x)),q=a/DEG,r=k==='ridge'?2.2:L*0.75;
      P.pos.set(x+Math.sin(q)*r,y,z+m+Math.cos(q)*r);P.vel.set(0,0,0);P.g.position.copy(P.pos);P.g.updateMatrix();X.worldShapes(P);H.target=P;let o=0,on=0,base=0;
      for(let i=0;i<90;i++){X.frame();X.setT(X.t+dt);H.vel.set(0,0,0);H.grab=i<30?null:P;H.g.updateMatrix();X.worldShapes(H);X.stepRigs(H,[P],dt);const v=Math.max(...arms(H).map(c=>off(H,c)));if(i===29)base=v;if(i>=30){o=Math.max(o,v);on=Math.max(on,H.holding);}}
      W.push({a:a,o:o,on:on,base:base});}
    const say=W.map(w=>w.a+'°: '+f1(w.o)+'° ('+f1(w.base)+' at rest)').join(', ');
    // v11.511: a bundle of arms leans half way from the body's axis to where the prey is, to the cone's edge at most (arms.js AG.b): 18° for a cone of 37°. The old ortho's eight lay up to 68° out at rest and never showed it, lean and all under 40°; the new one's lie within 28°
    const lean=k==='ridge'?0:Math.acos(0.8)*DEG/2;
    check(W.every(w=>w.o<=Math.max(66,w.base+3))&&(k==='ridge'||W[2].o<=W[2].base+lean+8)&&W[3].o<=W[3].base+lean+8&&W[2].o<=55&&W[3].o<=55/* and that far out from straight ahead at the most, however flat they lie at rest */&&W[3].on===0&&(k==='ridge'||W[0].on>0),'the furthest an arm of the '+k+' goes from its axis, the prey in reach at '+say);}}
// ---- the hull drawn out by a strike or a spurt (fx.js bodyPose): the roots go with it, or the head slides over its own mouthparts ----
{clearAll();const L=[];for(const k of ['ridge','ortho','eel','lurker']){const c=X.spawn(X.chunkAt(AX,AZ),k,X.V3(AX,-15,AZ),Math.random,{ent:-1});c.vel.set(0,0,2);const at=sq=>{c.anim(5,0,c.st);c.roll=c.rollV=0;c.sq=sq;c.lastSpd=2;c.spd=2;X.bodyPose(c,1e-3,0);return [arms(c).map(q=>q.restL[2]),c.b.frame.scale.z];},[z0,k0]=at(0),[z1,k1]=at(0.2);
    const own=c.b.rigs.some(r=>r.mesh===c.b.body); // v11.507: the eel's head is a length of its own chain, which a strike does not draw out, and its mouth is that skin's own end: there the roots stay
    L.push([k,Math.max(...z0.map((z,i)=>Math.abs(z*(own?1:k1/k0)-z1[i])))*c.g.scale.x,k1]);X.removeCreature(c);}
  check(L.every(l=>l[2]>1.15&&l[1]<0.02),'a hull drawn out by a fifth leaves none of its arms\' roots behind: '+L.map(l=>l[0]+' '+f2(l[1])).join(', ')+' m');}
// ---- the eel (v11.486): it comes head first, takes hold with its mouth, and shakes and hauls with its front half against a tail that lies behind it: no roll, nothing carried round, no whack. Its bite is kept off for the four seconds read (it takes a tail off at the first, and goes) ----
console.log('the eel');
{clearAll();X.choose(1,X.V3(AX,-18,AZ),0,0);P.dead=false;P.cause='';P.blood=0;P.wounds=null;P.held=0;const y=X.groundAt(AX,AZ)+9,yp=Math.PI/2-0.5,e=X.spawn(X.chunkAt(AX,AZ),'eel',X.V3(AX-3,y+1.5,AZ-12),Math.random,{ent:-1});e.soft=false;e.moultT=0;e.juv=0;e.cool=0;e.state='chase';e.target=P;e.vel.set(0,0,3);P.pos.set(AX,y,AZ);faceP(yp);
  const c=e.b.rigs[0].chains[0],B=[],R={roll:0,yaw0:9,yaw1:-9,near:1e9,tail:0,back:0,n:0,saw:0};let pt=null;
  for(let i=0;i<60*14&&R.n<60*4;i++){if(!e.hold){P.pos.set(AX,y,AZ);e.hunger=0.95;e.cool=0;e.chaseT=0;if(e.state!=='chase'&&e.state!=='lunge'){e.state='chase';e.target=P;}P.vel.set(0,0,0);}else{e.hold.biteT=1;e.hold.calm=0;}P.hunger=0;P.oxyD=0;P.blood=0;P.dead=false;step();
    const p=c.pts,k=c.n*3,m=mouth(e),S=P.shapesW,q=(c.n>>1)*3;let half=1e9;for(let j=q;j<=k;j+=3)half=Math.min(half,-deep(S,p[j],p[j+1],p[j+2]));
    if(!e.hold){if(R.n)break;const g=-deep(S,m.x,m.y,m.z);fwd(e);const to=P.pos.clone().sub(m);if(g<3&&g>0.3)B.push([g<half,Math.acos(cl(to.dot(F)/(to.length()||1)))*DEG]);continue;}
    R.n++;if(R.n<20){pt=null;continue;}const r=e.b.frame.rotation.z;R.roll=Math.max(R.roll,Math.abs(Math.atan2(Math.sin(r),Math.cos(r)))*DEG);fwd(e);const y1=Math.atan2(F.x,F.z);R.y0=R.y0===undefined?y1:R.y0;const d=Math.atan2(Math.sin(y1-R.y0),Math.cos(y1-R.y0))*DEG;R.yaw0=Math.min(R.yaw0,d);R.yaw1=Math.max(R.yaw1,d);R.near=Math.min(R.near,half);R.saw=e.hold.saw;
    const T=[p[k]-e.pos.x,p[k+1]-e.pos.y,p[k+2]-e.pos.z];if(pt)R.tail=Math.max(R.tail,Math.hypot(T[0]-pt[0],T[1]-pt[1],T[2]-pt[2])/dt);pt=T;R.back=Math.max(R.back,-(e.vel.x*F.x+e.vel.y*F.y+e.vel.z*F.z));}
  check(B.length>3&&B.every(b=>b[0])&&B[B.length-1][1]<60,'it comes at the finback head first: its mouth the nearest of it, '+(B.length?B[B.length-1][1].toFixed(0):'-')+'° off its axis as it takes it');
  check(R.n>=60*3.5,'and holds it: '+(R.n*dt).toFixed(1)+' s of it read');
  check(R.roll<25,'it does not roll: '+R.roll.toFixed(0)+'° at most');
  check(R.yaw1-R.yaw0>25&&R.yaw1-R.yaw0<120,'it shakes its head: over '+(R.yaw1-R.yaw0).toFixed(0)+'°');
  check(R.back>0.4,'and hauls back, at up to '+f1(R.back)+' m/s');
  check(R.near>1&&R.tail<8,'its rear half only pushes: never nearer the finback than '+f1(R.near)+' m, its tip no faster than '+f1(R.tail)+' m/s about its head');
  check(R.saw>=2,'and the saw is as it was: ×'+f2(R.saw)+' by then');
  clearAll();X.choose(0,X.V3(AX,-18,AZ),0,0);P.dead=false;}
// ---- at speed, in open water and (the fastest) over it: the person's arrow, "sent flying at 60 mph" — the one it was (an old save's, eight arms on a ring: they stream back) and the one it is (v11.506: two jointed arms, which stay folded under its collar, and four fingers, drawn to a point) — flown by hand (creative.js), from rest to 27, 60 and 200 m/s in its third of a second, turned at it and let go ----
for(const old of [true,false]){console.log('at speed, '+(old?'an old save\'s arrow':'the arrow'));clearAll();if(old)X.choose(X.playerClade(OLD),X.V3(AX,-18,AZ),0,0);else X.choose(0,X.V3(AX,-18,AZ),0,0);P.dead=false;P.hold=null;P.held=0;P.blood=0;P.wounds=null;P.vel.set(0,0,0);X.CRV.on=true;X.CRV.mv='fly';X.CRV.vx=X.CRV.vy=X.CRV.vz=0;P.pitch=0;P.yaw=0;
  const look=()=>{let ang=[],o=0,long=0,fold=0;const S=P.shapesW;for(const c of arms(P)){if(!c.elbow)ang.push(off(P,c));const p=c.pts;if(c.elbow)for(let i=3;i<=c.n*3;i+=3)fold=Math.max(fold,Math.hypot(p[i]-c.rw[i],p[i+1]-c.rw[i+1],p[i+2]-c.rw[i+2])/armLen(c));for(let k=1;k<=c.n;k++){const i=k*3,j=i-3;long=Math.max(long,Math.hypot(p[i]-p[j],p[i+1]-p[j+1],p[i+2]-p[j+2])/c.L[k-1]);
      for(const u of k===1?[0.75,1]:[0.25,0.5,0.75,1])o=Math.max(o,deep(S,p[j]+(p[i]-p[j])*u,p[j+1]+(p[i+1]-p[j+1])*u,p[j+2]+(p[i+2]-p[j+2])*u,0.85));}}return {lo:Math.min(...ang),hi:Math.max(...ang),own:o,long:long,fold:fold,wide:wideOff(P)};}; // along its boxes, not at its joints alone; in the hull as the chains know it (0.85 of the capsules); a box's length over its own
  const run=(n,from)=>{const R={own:0,long:0,fold:0,lo:180,hi:0,wide:0,swim:0,over:-9};for(let i=0;i<n;i++){P.hunger=0;P.oxyD=0;step();const r=look();R.own=Math.max(R.own,r.own);R.long=Math.max(R.long,r.long);R.fold=Math.max(R.fold,r.fold);if(P.armS>=0.5)R.wide=Math.max(R.wide,r.wide);else if(P.armS<=0.15)R.swim=Math.max(R.swim,r.wide);if(P.armS>0.05)R.over=Math.max(R.over,r.wide-0.8*(1-P.armS)-0.43*P.armS);if(i>=(from||0)){R.lo=Math.min(R.lo,r.lo);R.hi=Math.max(R.hi,r.hi);}}return R;};
  // from four moments of the arms' stroke (its widest, 0.80, is 15 steps on): from one alone the test hung on where the stroke was, and that on what ran before it
  for(const [v,on] of [[27,0],[27,15],[27,35],[27,55],[60,0],[200,0]]){X.CRV.spd=v;P.pos.set(PL.open[0],v>100?150:-20,PL.open[1]);P.yaw=0;const w0=run(60+on);X.keys.KeyW=true;const a=run(75,65),V=Math.hypot(X.CRV.vx,X.CRV.vz);P.yaw+=1.2;const b=run(45,40);X.keys.KeyW=false;const c=run(90,85);
    if(old)check(V>v*0.97&&a.lo>120&&b.lo>110,'at '+v+' m/s its arms are back along its body: '+a.lo.toFixed(0)+' to '+a.hi.toFixed(0)+'° off the way it goes, '+b.lo.toFixed(0)+' to '+b.hi.toFixed(0)+' after a turn');
    else check(V>v*0.97&&Math.max(a.fold,b.fold,c.fold)<0.1&&Math.max(a.hi,b.hi)<45,'at '+v+' m/s its two arms stay folded: never further from where they lie at rest than '+f2(Math.max(a.fold,b.fold,c.fold))+' of an arm, under 0.1, and its fingers are shut ahead of its mouth, '+Math.max(a.hi,b.hi).toFixed(0)+'° off its axis at most');
    check(Math.max(a.own,b.own,c.own)<0.08&&Math.max(a.long,b.long,c.long)<1.05,'   getting there, turning and stopping, none is in its body ('+f2(Math.max(a.own,b.own,c.own))+' m at most) or left behind (none longer than '+f2(Math.max(a.long,b.long,c.long))+' of itself)');
    check(a.wide>0&&c.wide>0&&Math.max(a.wide,b.wide,c.wide)<0.45&&Math.max(a.over,b.over,c.over)<0.05&&Math.max(a.swim,c.swim)<0.85,'   its long arms fold back along it and out again, never standing off: from half folded at most '+f2(a.wide)+' of their length from its axis as it starts, '+f2(b.wide)+' as it turns, '+f2(c.wide)+' as it stops, under 0.45, and on the way there no wider than the stroke they fold from ('+f2(Math.max(a.over,b.over,c.over))+' over it; the stroke itself '+f2(Math.max(w0.swim,a.swim,c.swim))+' at most)'); // the arrow's arms are held out at 25 to 30 degrees as it swims: that is its anim's, and no part of the fold
    check(c.hi<90,'   and they come forward again as it stops: '+c.lo.toFixed(0)+' to '+c.hi.toFixed(0)+'°');}
  X.CRV.mv='';X.CRV.on=false;}
console.log(fails?fails+' FAILED':'arms: ok');process.exit(fails?1:0);
