// test/eating.js — a dead body is a body, and it is eaten (v11.NNN; EATING.md; the person, 31 Dec 2026: "a physical eating of a body is better than it turning sideways and then
// disappearing"). 1. The limp body: every kind that leaves one is killed on its way and let fall, on the flat and on a slope: it keeps the way it was going, turns no faster than water
// turns it, limbs and all, sinks at its own pace, and comes to lie along the ground, its hull neither in the sand nor off it; then it is still, and nothing of it is worked out.
// In the surf the waves move it, and on land it lies. Both tiers (TIER=low). `node test/eating.js`.
'use strict';
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__et={DEFS,SPECS,spawn,removeCreature,creatures,carcasses,schools,holds,releaseHold,player,choose,V3,groundAt,waveH,facesOf:typeof facesOf==="function"?facesOf:null,cellOf,chunkAt,mulberry,kill,bioMass,ecoOf,eatAt,solidPush,updateCarcass,updateCreatures,updateSchools,updatePlayer,'
  +'finishPlayer,updateStates,updateDebris,updateBlood,get bodies(){return bodies;},get mode(){return mode;},at(x,y,z){player.pos.set(x,y,z);cellsAround();},get t(){return t;},setT(v){t=v;},get TIDE(){return TIDE;},'
  +'setClock(h){clockH=h;TIDE=tideAt(h);clockTick();}};';
const tmp=path.join(require('os').tmpdir(),'tethys_eating_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';require('./stub.js');require('./geo.js')(global.THREE);require(tmp);fs.unlinkSync(tmp); // geo.js: the hull's real triangles, which the stub's shapes do not have
const X=global.__et,P=X.player,D=X.DEFS,PL=require('./places.js'),dt=1/60,DEG=180/Math.PI;let fails=0;
Math.random=X.mulberry(61);
function check(ok,msg){if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);}
const f1=v=>v.toFixed(1),f2=v=>v.toFixed(2),F=X.V3(),qa=q=>[q.x,q.y,q.z,q.w],turned=(q,p)=>2*Math.acos(Math.min(1,Math.abs(q.x*p[0]+q.y*p[1]+q.z*p[2]+q.w*p[3])))*DEG;
function clearAll(){for(const h of X.holds.slice())X.releaseHold(h);for(const c of X.creatures.slice())X.removeCreature(c);X.schools.length=0;}
X.choose(1);P.dead=false;
function places(at,lo,hi,want){const g=X.groundAt,out=[];X.at(at[0],-30,at[1]);
  for(let r=0;r<115&&out.length<want;r+=3)for(let a=0;a<6.28&&out.length<want;a+=0.5){const x=at[0]+Math.cos(a+r)*r,z=at[1]+Math.sin(a+r)*r,h=g(x,z);if(h>-6)continue;
    const s=Math.hypot(g(x+4,z)-g(x-4,z),g(x,z+4)-g(x,z-4))/8,s2=Math.hypot(g(x+1,z)-g(x-1,z),g(x,z+1)-g(x,z-1))/2;if(s<lo||s>hi||Math.abs(s2-s)>0.2)continue;
    if(X.solidPush(X.V3(x,h+1.5,z),4,null,null,true)||out.some(p=>Math.hypot(p[0]-x,p[1]-z)<10))continue;out.push([x,z,s]);}return out;}
// a body of a kind, killed at a place on its way (yaw a), its limbs drawn (lod 0)
function dead(k,x,y,z,a,v){const c=X.spawn(X.chunkAt(x,z),k,X.V3(x,y,z),Math.random,{ent:-1});c.g.quaternion.setFromAxisAngle(X.V3(0,1,0),a);c.g.visible=true;c.lod=0;c.g.position.copy(c.pos);c.g.updateMatrix();
  if(c.b.rigs)for(const r of c.b.rigs)for(const q of r.chains){const e=c.g.matrix.elements,R=q.restL;for(let i=0;i<=q.n*3;i+=3){q.pts[i]=e[0]*R[i]+e[4]*R[i+1]+e[8]*R[i+2]+e[12];q.pts[i+1]=e[1]*R[i]+e[5]*R[i+1]+e[9]*R[i+2]+e[13];q.pts[i+2]=e[2]*R[i]+e[6]*R[i+1]+e[10]*R[i+2]+e[14];}}
  c.rigV=[0,0,0,X.t];c.vel.set(Math.sin(a)*v,0,Math.cos(a)*v);X.kill(c,null);return c;}
// the faces of its trunk with its shell and its plates: what it lies on (a spine or a claw may stand in the sand)
function trunk(c){const b=c.b,C=b.cut,a=b.body.geometry.attributes.position.array,S=X.SPECS[c.kind];if(!C)return [[a,0,a.length/9]];const out=[[a,0,C.off[C.core]]];S.parts.forEach((p,k)=>{const r=b.built[k];if(r&&(p.kind==='shell'||p.kind==='plates'))out.push([a,C.off[r.P[0]],C.off[r.P[1]]]);});
  if(S.parts.some(p=>p.kind==='valves')&&S.core.kind!=='shield'){const v=X.facesOf(b,S,k=>k==='valves');out.push([v,0,v.length/9]);}return out;} // a pair of valves is hinged on: meshes of their own
// the drawn hull's lowest point over the ground (m) and the share of it more than 6 cm under; the limbs' lowest
function lies(c){const b=c.b,e=c.g.matrix.elements;let lo=9,n=0,u=0,arm=9;c.g.updateMatrix();
  if(b.body!==(b.rigs&&b.rigs[0]&&b.rigs[0].mesh))for(const [a,q0,q1] of trunk(c))for(let q=q0*9;q<q1*9;q+=9){const h=e[1]*a[q]+e[5]*a[q+1]+e[9]*a[q+2]+e[13]-X.groundAt(e[0]*a[q]+e[4]*a[q+1]+e[8]*a[q+2]+e[12],e[2]*a[q]+e[6]*a[q+1]+e[10]*a[q+2]+e[14]);n++;if(h<lo)lo=h;if(h<-0.06)u++;}
  if(b.rigs)for(const r of b.rigs)for(const q of r.chains)if(!q.mouth)for(let i=0;i<=q.n*3;i+=3)arm=Math.min(arm,q.pts[i+1]-X.groundAt(q.pts[i],q.pts[i+2]));
  return {lo:lo,under:u/Math.max(1,n),arm:arm};}
const kinds=Object.keys(D).filter(k=>X.SPECS[k]&&!(D[k].role==='boid'&&D[k].size<0.5)); // what leaves a body (kill)
const limbs=c=>{const out=[];if(c.b.rigs)for(const r of c.b.rigs)for(const q of r.chains)for(let i=0;i<q.pts.length;i++)out.push(q.pts[i]);return out;};
console.log('1. the limp body');
for(const site of ['flat','slope']){const slope=site==='slope',SP=places(slope?[-18720,9950]:PL.arena,slope?0.25:0,slope?0.6:0.08,2);X.setClock(4);
  check(SP.length===2,'two places '+(slope?'on a slope of '+SP.map(p=>f1(Math.atan(p[2])*DEG)).join(' and ')+'°':'on the flat'));
  for(const k of kinds){const d=D[k],s0=d.size;clearAll();const V=(d.top||d.speed||1)*0.6,r={keep:9,snap:0,turn:0,pt:0,rest:0,lo:9,hi:-9,under:0,arm:9,done:0,len:0};
    SP.forEach((p,i)=>{const [x,z]=p,a=i*2.2+0.4,c=dead(k,x,X.groundAt(x,z)+5+d.size*0.6,z,a,V);if(!c.dead){r.done=-1;return;}if(c.b.rigs)for(const g of c.b.rigs)for(const h of g.chains){let l=0;for(let m=0;m<h.n;m++)l+=h.rl[m];r.len=Math.max(r.len,l*c.g.scale.x);}
      let q=qa(c.g.quaternion),L=limbs(c),still=0,touch=-1,j=0;for(;j<60*90&&still<60;j++){X.setT(X.t+dt);const y=c.pos.y,px=c.pos.x,pz=c.pos.z;X.updateCarcass(c,dt,20);
        if(j===0){r.keep=Math.min(r.keep,(c.vel.x*Math.sin(a)+c.vel.z*Math.cos(a))/V);r.snap=Math.max(r.snap,turned(c.g.quaternion,q));}
        const tq=turned(c.g.quaternion,q);r.turn=Math.max(r.turn,tq);q=qa(c.g.quaternion);
        const M=limbs(c);let mv=0;for(let m=0;m<M.length;m+=3)mv=Math.max(mv,Math.hypot(M[m]-L[m],M[m+1]-L[m+1],M[m+2]-L[m+2]));r.pt=Math.max(r.pt,mv);L=M;
        const go=Math.hypot(c.pos.x-px,c.pos.y-y,c.pos.z-pz);if(touch<0&&c.grounded)touch=j;still=go<1e-5&&tq<1e-3&&mv<1e-5?still+1:0;}
      const w=lies(c),rock=X.solidPush(c.pos.clone(),Math.max(1.3,s0*0.3),null,null,true);if(rock)w.lo=Math.min(w.lo,0);r.rock=r.rock||rock;r.rest=Math.max(r.rest,(j-60-touch)/60);r.lo=Math.min(r.lo,w.lo);r.hi=Math.max(r.hi,w.lo);r.under=Math.max(r.under,w.under);r.arm=Math.min(r.arm,w.arm);if(still>=60&&touch>=0)r.done++;});
    if(r.done<0)continue;const hull=r.lo<9,s=d.size;
    check(r.done===2&&r.keep>0.9&&r.snap<4&&r.turn<4&&r.pt<0.35+0.025*Math.max(s,r.len)&&(!hull||(r.lo>-0.15-0.035*s&&r.hi<0.12+0.045*s&&r.under<0.12))&&r.arm>-0.22-0.02*s,
      k+' on the '+site+': '+r.done+' of 2 at rest, '+f1(r.rest)+' s after it touched, '+f2(r.keep)+' of its way kept, '+f1(r.turn)+'° a step at most, a limb '+(r.len?'of '+f1(r.len)+' m ':'')+f2(r.pt)+' m; its hull '+(hull?f2(r.lo)+' to '+f2(r.hi)+' m over the ground, '+(100*r.under).toFixed(0)+'% of it in it':'its links')+(r.rock?', against a rock':'')+(r.arm<8?', its limbs '+f2(r.arm):''));}}
// ---- the surf, and the land ----
{clearAll();X.setClock(4);const sx=PL.surf[0]-40,sz=PL.surf[1];X.at(sx,-3,sz);const c=dead('grazer',sx,X.groundAt(sx,sz)+1.5,sz,0.5,1);let far=0,roll=0,q=qa(c.g.quaternion);const p0=c.pos.clone();
  for(let i=0;i<60*40;i++){X.setT(X.t+dt);X.updateCarcass(c,dt,20);if(i>600){far=Math.max(far,c.pos.distanceTo(p0));const tq=turned(c.g.quaternion,q);roll+=tq>0.02?tq:0;}else p0.copy(c.pos);q=qa(c.g.quaternion);}
  check(far>0.4&&c.dead,'a grazer in the surf ('+f1(X.groundAt(sx,sz))+' m): the waves move it '+f1(far)+' m in half a minute and turn it by '+f1(roll)+'° in all');
  let L=null;X.at(PL.flats[0],0,PL.flats[1]);for(let r=20;r<400&&!L;r+=10)for(let a=0;a<6.28&&!L;a+=0.4){const x=PL.flats[0]+Math.cos(a)*r,z=PL.flats[1]+Math.sin(a)*r;if(!X.chunkAt(x,z))continue;const h=X.groundAt(x,z);if(h>X.TIDE+2.5&&h<X.TIDE+30&&Math.hypot(X.groundAt(x+3,z)-h,X.groundAt(x,z+3)-h)<1&&!X.solidPush(X.V3(x,h+1.5,z),2,null,null,true))L=[x,z,h];}
  check(!!L,'a place on land by the shore');if(L){const e=dead('grazer',L[0],L[2]+3,L[1],0,0);let v=0,i=0,st=0;for(;i<60*20&&st<60;i++){X.setT(X.t+dt);const y=e.pos.y;X.updateCarcass(e,dt,20);v=Math.max(v,(y-e.pos.y)*60);st=Math.abs(y-e.pos.y)<1e-5?st+1:0;}const w=lies(e);
    check(v>4&&st>=60&&w.lo>-0.2&&w.lo<0.15,'on land it falls ('+f1(v)+' m/s) and lies still after '+f1((i-60)/60)+' s, its hull '+f2(w.lo)+' m over the ground');}}
console.log(fails?fails+' FAILED':'the bodies: all ok');process.exit(fails?1:0);
