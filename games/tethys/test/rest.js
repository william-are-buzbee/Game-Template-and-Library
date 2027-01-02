// test/rest.js — how the animals lie down and how a strike ends (v11.481; BEHAVIOUR.md §2b; the person, 31 Dec 2026: animals "laying face down in the dirt on the ground. Maybe that's a sleeping
// animation? Or a bug?" — a bug). Every kind that rests on the floor (read off DEFS: cover, floor, bury, and the ones that sit), at an hour it rests at — the day's and the night's — on
// the flat and on a slope: it lies along the ground under its own length, its nose out of it (the buried ones' level with the rest of them), and it neither turns nor moves in a jump as
// it lies down or gets up. A walker's belly follows the slope it walks and a scavenger's the ground it eats on. The chains: no point faster than CHAIN_V about its root in a strike, and
// the eel's tail stays behind its head. A strike's end: the head's turn a step. The bite that kills: held CLAMP s first. The camera out of the lash. Both tiers. `node test/rest.js`.
'use strict';
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__rs={lkOf,LKH,CK,REST,DEFS,awakeOf,bodyClear,solidPush,spawn,removeCreature,creatures,schools,holds,releaseHold,dropTarget,player,choose,V3,groundAt,cellOf,chunkAt,mulberry,camera,camFrame,kill,'
  +'updateCreatures,updateSchools,updatePlayer,finishPlayer,updateStates,get bodies(){return bodies;},get mode(){return mode;},at(x,y,z){player.pos.set(x,y,z);cellsAround();},get t(){return t;},setT(v){t=v;},'
  +'setClock(h){clockH=h;TIDE=tideAt(h);clockTick();}};';
const tmp=path.join(require('os').tmpdir(),'tethys_rest_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';require('./stub.js');require(tmp);fs.unlinkSync(tmp);
const X=global.__rs,P=X.player,D=X.DEFS,PL=require('./places.js'),dt=1/60,DEG=180/Math.PI;let fails=0;
Math.random=X.mulberry(61);
function check(ok,msg){if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);}
const cl=v=>Math.max(-1,Math.min(1,v)),F=X.V3(),U=X.V3(),f1=v=>v.toFixed(1),f2=v=>v.toFixed(2);
const fwd=c=>F.set(0,0,1).applyQuaternion(c.g.quaternion),qa=q=>[q.x,q.y,q.z,q.w],turned=(q,p)=>2*Math.acos(cl(Math.abs(q.x*p[0]+q.y*p[1]+q.z*p[2]+q.w*p[3])))*DEG;
function step(){X.setT(X.t+dt);if(X.mode==='play')X.updatePlayer(dt);X.updateSchools(dt);X.updateCreatures(dt);if(X.mode==='play')X.finishPlayer(dt,X.bodies);X.updateStates(dt);}
function clearAll(){for(const h of X.holds.slice())X.releaseHold(h);for(const c of X.creatures.slice())X.removeCreature(c);X.schools.length=0;}
X.choose(1);P.dead=false;

// ---- the places: six on the flat (test/places.js arena), six on a slope of 14 to 31° over 8 m, clear of anything solid ----
function places(at,lo,hi){const g=X.groundAt,out=[];X.at(at[0],-30,at[1]);
  for(let r=0;r<115&&out.length<6;r+=3)for(let a=0;a<6.28&&out.length<6;a+=0.5){const x=at[0]+Math.cos(a+r)*r,z=at[1]+Math.sin(a+r)*r,h=g(x,z);if(h>-6)continue;
    const s=Math.hypot(g(x+4,z)-g(x-4,z),g(x,z+4)-g(x,z-4))/8,s2=Math.hypot(g(x+1,z)-g(x-1,z),g(x,z+1)-g(x,z-1))/2;if(s<lo||s>hi||Math.abs(s2-s)>0.2)continue;
    if(X.solidPush(X.V3(x,h+1.5,z),3,null,null,true)||out.some(p=>Math.hypot(p[0]-x,p[1]-z)<10))continue;out.push([x,z,s]);}return out;}
const SITES={flat:PL.arena,slope:[-18720,9950]}; // the slope: the mouth of the first bay, 700 m off its beach (PL.tidewood), −115 to −147 m
// the kinds: what rests on the floor, and what sits on it
const kinds=Object.keys(D).filter(k=>['cover','floor','bury'].includes(D[k].rest)||D[k].role==='trap'||(D[k].role==='ambush'&&!D[k].upright&&!D[k].hang));
const hours=k=>{const d=D[k],out={};if(!d.rest)return {day:4,night:18};for(let h=0;h<90;h+=0.5){X.setClock(h);const w=X.CK.sun>0.3?'day':X.CK.sun<-0.3?'night':null;if(w&&out[w]===undefined&&X.awakeOf(d)<X.REST.on-0.02)out[w]=h;}return out;};
const wakes=k=>{for(let h=0;h<90;h+=0.5){X.setClock(h);if(X.awakeOf(D[k])>X.REST.off+0.1)return h;}return -1;};
// the slope from the tail to the nose under a body headed (hx, hz)
function lieOf(c){const s=c.g.scale.x,B=c.b.F,a=Math.max(0.5,B.nose*s),e=Math.max(0.5,-B.tail*s);fwd(c);const l=Math.hypot(F.x,F.z)||1,hx=F.x/l,hz=F.z/l,x=c.pos.x,z=c.pos.z,g=X.groundAt;
  const gf=(g(x+hx*a,z+hz*a)-g(x-hx*e,z-hz*e))/(a+e),off=Math.abs(Math.asin(cl(F.y))-Math.atan(gf)+c.dip)*DEG, // c.dip (v11.497, grazing.js): how far its head is down to feed, which it is meant to be
    b=Math.max(0.4,c.def.size*0.35),gs=(g(x+hz*b,z-hx*b)-g(x-hz*b,z+hx*b))/(2*b);U.set(0,1,0).applyQuaternion(c.g.quaternion);
  const n=Math.hypot(1,gf,gs),roll=Math.acos(cl((U.y-U.x*(gf*hx+gs*hz)-U.z*(gf*hz-gs*hx))/n))*DEG; // its back against the ground's own normal, over its length and a third of it to each side
  const up=u=>c.pos.y+F.y*u-g(x+F.x*u,z+F.z*u),nose=up(B.nose*s);return {off:off,roll:roll,nose:nose,ends:Math.min(nose,up(B.tail*s)),mid:c.pos.y-g(x,z)};} // v11.NNN: its own ends (the nose to then, and not nearer than half a metre: of a small body a place out before it, which it cannot keep off the ground)
// how far over the ground it lies with nothing to hold it up (m): its middle over its own lie (creatures_ai.js lieAt), when neither end of it is down in the hollow it lies across (LIE.ends) and no rock is under it (v11.NNN)
function aloft(c){if(c.coil>0){const up=c.pos.y-X.groundAt(c.pos.x,c.pos.z)-X.LKH.up*c.g.scale.x;return up<0.15?0:up;} /* a long body folded in its hole holds its face up on its neck (longback.js LKH.up); the ring under it is asked of below, near by: far off its links are not moved */ const s=c.g.scale.x,d=c.def,k=X.bodyClear(d),mid=c.pos.y-X.groundAt(c.pos.x,c.pos.z)-(d.lie!==undefined?Math.min(k,d.lie*d.size):k);fwd(c);const end=a=>c.pos.y+F.y*a-X.groundAt(c.pos.x+F.x*a,c.pos.z+F.z*a);
  return mid<Math.max(0.06,0.02*d.size)||Math.min(end(c.b.F.nose*s),end(c.b.F.tail*s))<0.11||X.solidPush(X.V3(c.pos.x,c.pos.y-0.1,c.pos.z),d.size*0.75,null,null,true)?0:mid;}
// is it under a rock, which will not let it rise: the three places a body meets the solid at (physics.js bodyPush: its middle, its nose end, its tail end), 3 cm higher than they are
function under(c){const z=c.def.size;fwd(c);return [[0,0.35],[0.75,0.28],[-0.75,0.28]].some(([a,r])=>{const q=X.V3(c.pos.x+F.x*a*z,c.pos.y+F.y*a*z+0.03,c.pos.z+F.z*a*z),y=q.y;return X.solidPush(q,r*z,null,null,true)&&q.y<y-0.002;});}
// how much of the built body (not the far mesh) is over the ground, as a share of its height: a level body's
function shows(c){let lo=9,hi=-9;const walk=(o,y,s)=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position){const a=o.geometry.attributes.position.array;for(let i=1;i<a.length;i+=3){lo=Math.min(lo,y+a[i]*s);hi=Math.max(hi,y+a[i]*s);}}for(const q of o.children)walk(q,y+q.position.y*s,s*q.scale.y);};walk(c.b.g,0,1); // all that is built of it (v11.NNN: to v11.499 its first mesh alone, and the scuttle's first is the body under its leaves)
  const s=c.g.scale.x,y=c.pos.y-X.groundAt(c.pos.x,c.pos.z);return (y+hi*s)/((hi-lo)*s);}
console.log('lying down and getting up');
for(const site of ['flat','slope']){const SP=places(SITES[site],site==='flat'?0:0.25,site==='flat'?0.08:0.6);
  check(SP.length>=4,SP.length+' places '+(site==='flat'?'on the flat':'on a slope of '+SP.map(p=>f1(Math.atan(p[2])*DEG)).join(', ')+'°'));
  for(const k of kinds){const d=D[k],H=hours(k);for(const w of Object.keys(H)){clearAll();X.setClock(H[w]);const L=[];
      SP.forEach(([x,z],i)=>{const g=X.groundAt(x,z),sits=!d.rest,c=X.spawn(X.chunkAt(x,z),k,X.V3(x,g+(sits?X.bodyClear(d):1.5+d.size*0.4),z),Math.random,{ent:-1});c.hunger=0;c.soft=false;c.moultT=0;c.home.set(x,g+X.bodyClear(d),z);
        if(sits)c.state='sit';else c.vel.set(Math.cos(i*2.4)*0.6,0,Math.sin(i*2.4)*0.6);if(d.dens)c.den=X.V3(x,g+X.bodyClear(d),z);L.push({c:c,q:qa(c.g.quaternion),p:0,t:0,j:0});});
      const run=s=>{for(let i=0;i<s*60;i++){P.pos.set(SP[0][0],X.groundAt(SP[0][0],SP[0][1])+40,SP[0][1]);P.vel.set(0,0,0);P.hunger=0;for(const o of L)o.c.hunger=0;step();
          for(const o of L){const c=o.c;if(!c.alive)continue;o.t=Math.max(o.t,turned(c.g.quaternion,o.q));const ov=c.pos.y-X.groundAt(c.pos.x,c.pos.z);const up=Math.abs(ov-o.p)-Math.abs(c.vel.y)*dt;if(i>1&&!(up>0.05&&X.solidPush(X.V3(c.pos.x,c.pos.y,c.pos.z),d.size*1.05,null,null,true)))o.j=Math.max(o.j,up);o.q=qa(c.g.quaternion);o.p=ov;}}};
      let ran=0;do{run(6);ran+=6;}while(ran<150&&L.some(o=>o.c.alive&&!['rest','sit'].includes(o.c.state)||o.c.vel.length()>0.03||o.c.pos.y-X.groundAt(o.c.pos.x,o.c.pos.z)>X.bodyClear(d)+0.15));run(3);const R=L.filter(o=>o.c.alive&&(o.c.state==='rest'||o.c.state==='sit')),m={off:0,roll:0,nose:9,dip:0};for(const o of R){const q=lieOf(o.c);m.off=Math.max(m.off,q.off);m.roll=Math.max(m.roll,q.roll);m.nose=Math.min(m.nose,q.ends);m.dip=Math.max(m.dip,q.mid-q.nose);}
      const T0=Math.max(...L.map(o=>o.t)),J0=Math.max(...L.map(o=>o.j));for(const o of L){o.t=0;o.j=0;}
      const buried=d.rest==='bury'||d.role==='trap';
      check(R.length>=L.length-1&&m.off<3&&m.roll<5&&(buried?m.dip<0.9:m.nose>0.05),k+' by '+w+' on the '+site+': '+R.length+' of '+L.length+' lying, '+f1(m.off)+'° off the ground along it and '+f1(m.roll)+'° across at most, '+(buried?'the nose '+f2(m.dip)+' m under its middle at most':'its ends '+f2(m.nose)+' m over it at least'));
      if(d.rest&&!buried){const A=R.map(o=>aloft(o.c)),n=A.filter(v=>v>0).length;check(n===0,'   and on the ground under it: '+n+' of them over it, '+f2(Math.max(0,...A))+' m at most');}
      // pushed along as it sleeps, as a rock pushes: its place is changed, toward where it meant to lie, and it is given no speed. It is laid again on the ground it has come to (v11.NNN)
      if(d.rest&&!buried){for(const o of R){const c=o.c;fwd(c);const l=(Math.hypot(F.x,F.z)||1)*(F.x*(c.wander.x-c.pos.x)+F.z*(c.wander.z-c.pos.z)<0?-1:1);c.pos.x+=F.x/l*0.45;c.pos.z+=F.z/l*0.45;}run(5);const S=R.filter(o=>o.c.alive&&o.c.state==='rest'),N=S.filter(o=>!under(o.c)).map(o=>lieOf(o.c));
        check(S.length>=R.length-1&&N.length>0&&N.every(q=>q.off<3&&q.roll<5&&q.ends>0.05),'   and pushed half a metre along as it sleeps, on the ground it came to: '+f1(Math.max(0,...N.map(q=>q.off)))+'° off it, its ends '+f2(Math.min(9,...N.map(q=>q.ends)))+' m over it at least ('+N.length+', '+(S.length-N.length)+' under a rock)');}
      if(d.rest){const up=wakes(k);if(up>=0){X.setClock(up);run(5);}const T1=Math.max(...L.map(o=>o.t)),J1=Math.max(...L.map(o=>o.j)),cap=Math.max(3,1.6*d.turn*DEG*dt); // a body's own turn rate and half as much again (creatures_ai.js TURN_CAP), or 3°
        // a nose or a tail swung into a rock is put back out of it in one step (physics.js bodyPush): not the lying down's, so not counted where something solid is in the body's reach
        check(T0<cap&&T1<cap&&J0<0.08&&J1<0.08,'   it turns by '+f1(T0)+'° a step lying down and '+f1(T1)+'° getting up at most (its rate '+f1(d.turn*DEG*dt)+'°), and moves by '+f2(J0)+' and '+f2(J1)+' m up or down past its own velocity');}}}}

// ---- buried: its back and its eyes out of the sand, by its own height and not by how high it stands (the person's scuttle stands 24 cm up here, 2 on its feet) ----
console.log('buried');
for(const k of kinds.filter(k=>D[k].rest==='bury')){const d=D[k],was=d.clear,H=hours(k),h=H.day!==undefined?H.day:H.night;for(const clear of [was,0.02]){d.clear=clear;clearAll();X.setClock(h);const L=[];
    for(const [x,z] of places(PL.arena,0,0.08)){const c=X.spawn(X.chunkAt(x,z),k,X.V3(x,X.groundAt(x,z)+X.bodyClear(d),z),Math.random,{ent:-1});c.hunger=0;c.soft=false;c.moultT=0;L.push(c);}
    for(let i=0;i<60*12;i++){P.pos.set(PL.arena[0],X.groundAt(PL.arena[0],PL.arena[1])+30,PL.arena[1]);P.vel.set(0,0,0);P.hunger=0;for(const c of L)c.hunger=0;step();}
    const R=L.filter(c=>c.alive&&c.state==='rest'),q=R.map(shows),lo=Math.min(...q),hi=Math.max(...q),head=Math.min(...R.map(c=>c.pos.y-X.groundAt(c.pos.x,c.pos.z)+(c.b.F.hy+c.b.F.ht)*c.g.scale.x)); // the top of its head: the eyes stand on it
    check(R.length>=L.length-1&&lo>0.15&&hi<0.55&&head>0,'a '+k+' that stands '+Math.round(X.bodyClear(d)*100)+' cm over the ground, buried: '+Math.round(lo*100)+' to '+Math.round(hi*100)+'% of its height shows, and its head by '+f1(head*100)+' cm ('+R.length+')');}d.clear=was;}

// ---- at work: walking a slope, eating on it ----
console.log('at work');
{const SP=places(SITES.slope,0.25,0.6);clearAll();X.setClock(18);
  for(const k of ['plough','scuttle','wedge']){const d=D[k];let n=0,sum=0,worst=0,fed=0;const each=[];for(let r=0;r<5;r++){let m=0,a=0;for(const [x,z] of SP){clearAll();const g=X.groundAt(x,z),c=X.spawn(X.chunkAt(x,z),k,X.V3(x,g+X.bodyClear(d),z),Math.random,{ent:-1});c.hunger=0;c.soft=false;c.moultT=0;c.home.copy(c.pos);
      for(let i=0;i<240;i++){P.pos.set(x,g+20,z);P.vel.set(0,0,0);P.hunger=0;c.hunger=0;c.state='wander';c.wander.set(x+12,X.groundAt(x+12,z)-2,z);c.wanderT=9;step();if(i>90&&c.grounded){const o=lieOf(c).off;n++;sum+=o;m++;a+=o;worst=Math.max(worst,o);if(c.dip!==0)fed++;}}}each.push(m?a/m:0);}
    check(n>1000&&sum/n<4&&worst<12,'a '+k+' walking a slope keeps its belly to it: '+f1(sum/n)+'° off it on the mean of five times '+SP.length+' of them ('+each.map(f1).join(', ')+'), '+f1(worst)+'° at most ('+n+' steps on the ground, its head down to feed in '+fed+')');}
  {const d=D.scuttle,[x,z]=SP[0],g=X.groundAt(x,z);clearAll();const v=X.spawn(X.chunkAt(x,z),'grazer',X.V3(x,g+0.8,z),Math.random,{ent:-1});X.kill(v,null,false);const c=X.spawn(X.chunkAt(x,z),'scuttle',X.V3(x+2,X.groundAt(x+2,z)+0.4,z),Math.random,{ent:-1});c.soft=false;c.moultT=0;let ate=0,off=0;
    for(let i=0;i<600;i++){P.pos.set(x,g+20,z);P.vel.set(0,0,0);P.hunger=0;c.hunger=0.9;step();if(c.face&&c.scav&&c.vel.length()<0.1&&c.grounded&&i>400){ate++;off=Math.max(off,lieOf(c).off);}}
    check(ate>30&&off<6,'a scuttle eating at a carcass stands on the ground it eats on: '+f1(off)+'° off it at most in '+ate+' steps');}}

// ---- the hole (v11.507, longback.js LKH): an eel at its hours of rest, where the ledger puts one: a gap among what stands there, backed into; what passes its door taken from it, and back; and out of it at dusk ----
console.log('the hole');
{const day=H=>{for(let h=0;h<90;h+=0.5){X.setClock(h);if(X.CK.sun>0.3&&X.awakeOf(D.eel)<X.REST.on-0.02)return;}},spots=[],clear=(x,y,z)=>{F.set(x,y,z);U.set(x,y,z);X.solidPush(U,0.1,null,null,true);return F.distanceTo(U);};
  for(const at of ['arena','rock','flank','lagoon','weed','wood','lee','shelf']){if(spots.length>2)break;X.at(PL[at][0],-20,PL[at][1]);const e=X.creatures.filter(c=>c.kind==='eel'&&Math.hypot(c.pos.x-PL[at][0],c.pos.z-PL[at][1])<330&&!spots.some(p=>p.distanceTo(c.pos)<30))[0];if(e)spots.push(e.pos.clone());}
  let laid=0,took=0,back=0,off=0,wide=0,low=9,rock=0,far=0;const say=[],V=[],J=[],q99=L=>L.slice().sort((a,b)=>a-b)[Math.floor(L.length*0.99)];
  for(const p of spots){day();X.at(p.x,p.y,p.z);clearAll();const c=X.spawn(X.chunkAt(p.x,p.z),'eel',p,Math.random,{ent:-1}),q=X.lkOf(c),s=c.g.scale.x,n=q.n*3;c.soft=false;c.moultT=0;let was=null,o=null,i=0;
    const go=(k,h,end)=>{for(i=0;i<60*k;i++){P.dead=true;P.pos.set(c.pos.x+5,c.pos.y+6,c.pos.z);P.vel.set(0,0,0);for(const e of X.creatures)e.hunger=e===c?h:0;step();const Q=q.pts;if(was&&c.lod===0&&c.coil>2){let v=0;for(let m=0;m<=n;m+=3)v=Math.max(v,Math.hypot(Q[m]-was[m],Q[m+1]-was[m+1],Q[m+2]-was[m+2])/dt);V.push(v);}was=Q.slice();if(end())return true;}return false;};
    go(1,0,()=>false);if(!go(90,0,()=>c.coil===4&&i>120))continue;go(2,0,()=>false);laid++;say.push(Math.round(c.pos.distanceTo(p))+' m off'); // laid: how it lies
    for(let m=0;m<=n;m+=3){wide=Math.max(wide,Math.hypot(q.pts[m]-c.pos.x,q.pts[m+2]-c.pos.z)/s);low=Math.min(low,q.pts[m+1]-X.groundAt(q.pts[m],q.pts[m+2]));rock=Math.max(rock,clear(q.pts[m],q.pts[m+1],q.pts[m+2]));}
    const den=c.pos.clone(),a=c.door;o=X.spawn(X.chunkAt(p.x,p.z),'darter',X.V3(den.x+Math.sin(a)*3.2,den.y+0.3,den.z+Math.cos(a)*3.2),Math.random,{ent:-1});o.soft=false;o.school={pos:o.pos.clone(),home:o.pos.clone(),target:o.pos.clone(),t:99,chunk:o.chunk,members:[o],threat:null,scanT:99,awake:1,rest:false,by:null};X.schools.push(o.school);c.cool=0;
    if(go(40,0.6,()=>{if(o.alive){const u=(i*dt*1.5)%8-4,X1=Math.sin(c.door),Z1=Math.cos(c.door);o.vel.set(Z1*1.5,0,-X1*1.5);o.pos.set(den.x+X1*2.2+Z1*u,den.y+0.3,den.z+Z1*2.2-X1*u);}far=Math.max(far,c.pos.distanceTo(den)/s);return !o.alive;}))took++;
    if(go(15,0,()=>{far=Math.max(far,c.pos.distanceTo(den)/s);return c.state==='rest'&&c.coil===4;}))back++;
    X.setClock(wakes('eel'));if(go(30,0,()=>{const Q=q.pts;let sharp=0;if(c.coil>0)for(let m=6;m<=n;m+=3){F.set(Q[m-3]-Q[m-6],Q[m-2]-Q[m-5],Q[m-1]-Q[m-4]);U.set(Q[m]-Q[m-3],Q[m+1]-Q[m-2],Q[m+2]-Q[m-1]);sharp=Math.max(sharp,Math.acos(cl(F.dot(U)/Math.sqrt(F.lengthSq()*U.lengthSq())))*DEG);}if(c.coil>0)J.push(sharp);return c.coil===0&&c.pos.distanceTo(den)>9;}))off++;}
  check(spots.length>=2&&laid===spots.length,'of '+spots.length+' eels put where the ledger had one, '+laid+' lie in a gap they found, backed in: '+say.join(', '));
  check(wide<2.4&&low>0.1&&rock<0.12,'all of it within '+f2(wide)+' m of its face (at its own scale; it is 7 m long), its backbone '+f2(low)+' m off the ground at the least and '+f2(rock)+' m into the rock at most');
  check(took===laid&&back===laid&&far<6,'and take what swims past 2.2 m before their door at 1.5 m/s ('+took+'), no further out than '+f1(far)+' m, and go back in ('+back+')');
  check(off===laid&&q99(J)<57,'and at their hour they are out of it and off ('+off+') along their own folds, no joint past '+f1(q99(J))+'° but in one step of a hundred ('+f1(Math.max(...J))+')');
  check(q99(V)<16&&Math.max(...V)<60,'nothing of them is thrown about: no point faster than '+f1(q99(V))+' m/s, lunging, going back in and leaving, but in one step of a hundred ('+f1(Math.max(...V))+')');P.dead=false;P.cause='';}

// ---- the strikes: the chains, the end, the hold, the camera ----
console.log('the strikes');
{const [px,pz]=PL.arena,py=-24;X.at(px,py,pz);X.setClock(18);
  const R={};for(const k of ['eel','lash','sickle','ridge','great','ortho']){const r=R[k]={tip:0,ahead:0,off:0,offs:[],bend:0,end:0,ends:0,hold:[],str:0,n:0};
    for(let q=0;q<5;q++){clearAll();const a=q*1.4,d=D[k];P.dead=false;P.cause='';P.blood=0;P.bleed=0;P.wounds=null;P.eaten=0;P.stam=1;P.held=0;P.hold=null;P.grab=null;P.pos.set(px,py,pz);P.vel.set(0,0,0);P.yaw=P.byaw=0;
      const c=X.spawn(X.chunkAt(px,pz),k,X.V3(px+Math.cos(a)*(10+d.size),py+1,pz+Math.sin(a)*(10+d.size)),Math.random,{ent:-1});c.cool=0;c.soft=false;c.moultT=0;let pq=qa(c.g.quaternion),was=false,had=null,end=0,held=0;const way=[];const pts=new Map(),ax=X.V3();
      for(let i=0;i<60*14;i++){c.hunger=0.95;P.hunger=0;if(k==='ortho'&&!c.hold&&(c.state==='wander'||c.state==='inspect'||c.state==='ring')){c.state='chase';c.target=P;} // v11.493: one ortho by itself only looks (test/orthos.js); here it is its strike that is measured, so it is set on
        if(!c.hold){P.pos.set(px,py,pz);P.vel.set(0,0,0);if(q>2&&was)P.pos.addScaledVector(ax.set(Math.cos(a+1.57),0,Math.sin(a+1.57)),(6+d.size)*(q>3?1:-1));} // still in the first three, so that it is taken; in the last two it is gone to the side as the strike comes, so that it is missed
        step();const str=c.commitT>0||c.strikeT>0,tr=turned(c.g.quaternion,pq);pq=qa(c.g.quaternion);if(str){r.str++;end=0;}else if(was)end=1;was=str;
        if(end>0&&!c.hold&&!had){r.end=Math.max(r.end,tr);if(end===1)r.ends++;if(end++>30)end=0;}had=c.hold;
        if(c.b.rigs&&c.lod===0)for(const g of c.b.rigs)for(const h of g.chains){const o=pts.get(h);if(o&&o.i===i-1)for(let m=1;m<=h.n;m++){const v=Math.hypot(h.pts[m*3]-o.p[m*3]-h.pts[0]+o.p[0],h.pts[m*3+1]-o.p[m*3+1]-h.pts[1]+o.p[1],h.pts[m*3+2]-o.p[m*3+2]-h.pts[2]+o.p[2])/dt;if(v>r.tip)r.tip=v;}pts.set(h,{i:i,p:h.pts.slice()});}
        if(k==='eel'&&c.lod===0){const h=c.b.rigs[0].chains[0],e=h.n*3,W=way;if(!W.length)for(let m=h.n;m>0;m--)W.push([h.pts[m*3],h.pts[m*3+1],h.pts[m*3+2]]);const w=W.length;if(Math.hypot(h.pts[0]-W[w-1][0],h.pts[1]-W[w-1][1],h.pts[2]-W[w-1][2])>0.1)W.push([h.pts[0],h.pts[1],h.pts[2]]);if(str){ // way: where its head went
          let off=1e9,g=0;for(let m=W.length-1;m>=0&&g<9;m--){off=Math.min(off,Math.hypot(W[m][0]-h.pts[e],W[m][1]-h.pts[e+1],W[m][2]-h.pts[e+2]));if(m)g+=Math.hypot(W[m][0]-W[m-1][0],W[m][1]-W[m-1][1],W[m][2]-W[m-1][2]);}if(g>=7.5){r.off=Math.max(r.off,off);const o=r.offs[q]||(r.offs[q]=[0,0]);o[0]+=off;o[1]++;}
          fwd(c);const y=(h.pts[e]-c.pos.x)*F.x+(h.pts[e+1]-c.pos.y)*F.y+(h.pts[e+2]-c.pos.z)*F.z,L=Math.hypot(h.pts[e]-c.pos.x,h.pts[e+1]-c.pos.y,h.pts[e+2]-c.pos.z);r.n++;if(y>-0.5*L&&q<3)r.ahead++;r.bend=Math.max(r.bend,Math.sqrt(Math.max(0,L*L-y*y)));}}
        if(c.hold&&c.hold.b===P)held++;if(P.cause){r.hold.push(held*dt);break;}}}}
  for(const k of ['eel','lash','ridge','great','ortho'])check(R[k].str>10&&R[k].tip<41,'the '+k+'\'s chains: no point past 40 m/s about its root in '+R[k].str+' steps of its strikes ('+f1(R[k].tip)+')');
// it lies along the way its head went (v11.496): a tail that came round ahead of it in a lunge was the fault this looks for. To v11.492 the body was stiff, and "never ahead" said it in every strike; now it bends where its
  // head turned, and when it comes round for what it has missed its tail is still in the turn, so that is asked of the strikes it comes straight at, and of them all that it is on the last nine metres of the head's way
  check(R.eel.n>20&&R.eel.ahead===0&&R.eel.bend>0.3,'the eel\'s tail stays behind its head in a lunge it came straight at (ahead of it in '+R.eel.ahead+' steps) and beats: its tip '+f1(R.eel.bend)+' m to the side at most');
// how far its tail is off its head's way, on the mean of each of the five strikes and at most. As it bends the middle one of them is 0.3 to 0.7 m on the mean and the most 2.1; stiff (v11.492, 32 strikes) 2.1 to 2.4, and never under 2.7 at most. To v11.496 the worst moment
  // alone was held, at 2 m: one that comes at you straight out of a U-turn begins its strike with the tail still coming round behind it, 2.1 m off and 0.5 a third of a second later, which is how a long body goes.
  // Its way begins with how it lay when it was put there: to v11.496 it began at its head, and a tail where it was spawned counted as off it
  const off=R.eel.offs.filter(o=>o).map(o=>o[0]/o[1]).sort((a,b)=>a-b);
  check(off.length>=4&&off[off.length>>1]<1.2&&R.eel.off<2.5,'and in its lunges lies along the way its head went: '+off.map(f1).join(', ')+' m off it on the mean of each, '+f1(R.eel.off)+' at most');
  // the first three of the five begin with it swimming at what it strikes, no turn behind it: 0.14 to 0.24 m on the mean of each over six seeds with the body of links (v11.507)
  const st=R.eel.offs.slice(0,3).filter(o=>o).map(o=>o[0]/o[1]);check(st.length>=2&&st.every(v=>v<0.4),'and its body follows its head as if down a pipe where it did not come out of a turn: '+st.map(f2).join(', ')+' m off its way on the mean of each');
  for(const k of ['lash','sickle','eel','ridge','great','ortho'])check(R[k].ends>0&&R[k].end<Math.max(3,1.6*D[k].turn*DEG*dt),'the '+k+'\'s head after a strike turns by '+f1(R[k].end)+'° a step at most, '+R[k].ends+' strikes that took nothing');
  for(const k of ['ridge','great','ortho'])check(R[k].hold.length>=2&&R[k].hold.every(v=>v>0.75&&v<1.4),'the '+k+' has hold of the finback before it kills it, '+R[k].hold.map(f2).join(', ')+' s ('+R[k].hold.length+' of 5 killed)');
  // the camera with a hunter where it would stand: out of its body
  const inside=c=>{const s=X.camera.position;for(const w of c.shapesW||[]){const ex=w.bx-w.ax,ey=w.by-w.ay,ez=w.bz-w.az,l=ex*ex+ey*ey+ez*ez||1e-9,u=Math.max(0,Math.min(1,((s.x-w.ax)*ex+(s.y-w.ay)*ey+(s.z-w.az)*ez)/l));if(Math.hypot(s.x-w.ax-ex*u,s.y-w.ay-ey*u,s.z-w.az-ez*u)<w.r)return true;}return false;};
  const still=n=>{for(let i=0;i<n;i++){P.pos.set(px,py,pz);P.vel.set(0,0,0);P.hunger=0;step();X.camFrame(dt);}},say=[];let bad=0,was=0;P.dead=false;P.cause='';P.blood=0;P.wounds=null;P.held=0;P.hold=null;
  for(const k of ['lash','great','ortho','crusher']){clearAll();still(90);const Q=X.camera.position.clone(),c=X.spawn(X.chunkAt(px,pz),k,Q.clone(),Math.random,{ent:-1});let n=0;
    for(let i=0;i<90;i++){c.pos.copy(Q);c.vel.set(0,0,0);c.hunger=0;c.cool=9;c.target=null;c.state='wander';still(1);if(i===0&&c.shapesW)was++;if(i>=45&&inside(c))n++;}bad+=n;say.push(k+' '+n);}
  check(was===4&&bad===0,'the camera stands out of a hunter that comes to where it stood: inside it for '+say.join(', ')+' of 45 frames');}
console.log(fails?fails+' FAILED':'rest: ok');process.exit(fails?1:0);
