// test/eating.js — a dead body is a body, and it is eaten (v11.487; EATING.md; the person, 31 Dec 2026: "a physical eating of a body is better than it turning sideways and then
// disappearing"). 1. The limp body: every kind that leaves one is killed on its way and let fall, on the flat and on a slope: it keeps the way it was going, turns no faster than water
// turns it, limbs and all, sinks at its own pace, and comes to lie along the ground, its hull neither in the sand nor off it; then it is still, and nothing of it is worked out.
// In the surf the waves move it, and on land it lies. 2. Every kind has a way to eat, and its body goes part by part as its flesh does. 3. A killer eats what it killed, its mouth at the
// wound; the bones stay. 4. In a feeding crowd nothing goes in sight that was not eaten, and the pools hold. 5. A half-eaten body is kept by a save and by its cell. 6. The player's bite. Both tiers (TIER=low). `node test/eating.js`.
'use strict';
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__et={DEFS,SPECS,spawn,removeCreature,creatures,carcasses,schools,holds,releaseHold,player,choose,V3,groundAt,waveH,facesOf:typeof facesOf==="function"?facesOf:null,cellOf,chunkAt,mulberry,kill,bioMass,ecoOf,eatAt,solidPush,updateCarcass,updateCreatures,updateSchools,updatePlayer,'
  +'finishPlayer,updateStates,updateDebris,updateBlood,get bodies(){return bodies;},get mode(){return mode;},at(x,y,z){player.pos.set(x,y,z);cellsAround();},get t(){return t;},setT(v){t=v;},get TIDE(){return TIDE;},'
  +(js.includes('function mealOf(')?'EATS,WAYS,PEN,BONE,mealOf,eatenTo,siteOf,mouthOf,noseD,BITS,GULPS,GULP_N,CUTS,CUT_SLOTS,BARE,REMAIN,BODIES,bodiesOut,bodiesIn,unloadChunk,playerBite,eaterK,SNACKS,EATEN,nowD,ECO,Q,':'')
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
  if(b.F.cups)for(const q of b.F.cups){const g=q.o.geometry.attributes.position.array;out.push([g,0,g.length/9]);} // v11.506: the cups slide, and are meshes of their own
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
{X.setT(1e4);Math.random=X.mulberry(61);X.setClock(4);const sx=PL.surf[0]-40,sz=PL.surf[1],G=[];for(const a of [0.5,1.7,2.9,4.1,5.3]){clearAll();X.at(sx,-3,sz);const c=dead('grazer',sx,X.groundAt(sx,sz)+1.5,sz,a,1);let far=0,roll=0,q=qa(c.g.quaternion);const p0=c.pos.clone(); // five, each lying another way: one alone went 0.4 to 1.4 m by how it was born, and by where the waves were when it started (v11.506: a time of its own)
  for(let i=0;i<60*40;i++){X.setT(X.t+dt);X.updateCarcass(c,dt,20);if(i>600){far=Math.max(far,c.pos.distanceTo(p0));const tq=turned(c.g.quaternion,q);roll+=tq>0.02?tq:0;}else p0.copy(c.pos);q=qa(c.g.quaternion);}G.push({far:far,roll:roll,dead:c.dead});}
  const m=k=>G.reduce((t,r)=>t+r[k],0)/G.length;check(m('far')>0.6&&G.every(r=>r.dead&&r.far>0.2)&&m('roll')>10,'five grazers in the surf ('+f1(X.groundAt(sx,sz))+' m): the waves move them '+G.map(r=>f1(r.far)).join(', ')+' m in half a minute, and turn them by '+m('roll').toFixed(0)+'° on the mean');
  let L=null;X.at(PL.flats[0],0,PL.flats[1]);for(let r=20;r<400&&!L;r+=10)for(let a=0;a<6.28&&!L;a+=0.4){const x=PL.flats[0]+Math.cos(a)*r,z=PL.flats[1]+Math.sin(a)*r;if(!X.chunkAt(x,z))continue;const h=X.groundAt(x,z);if(h>X.TIDE+2.5&&h<X.TIDE+30&&Math.hypot(X.groundAt(x+3,z)-h,X.groundAt(x,z+3)-h)<1&&!X.solidPush(X.V3(x,h+1.5,z),2,null,null,true))L=[x,z,h];}
  check(!!L,'a place on land by the shore');if(L){const e=dead('grazer',L[0],L[2]+3,L[1],0,0);let v=0,i=0,st=0;for(;i<60*20&&st<60;i++){X.setT(X.t+dt);const y=e.pos.y;X.updateCarcass(e,dt,20);v=Math.max(v,(y-e.pos.y)*60);st=Math.abs(y-e.pos.y)<1e-5?st+1:0;}const w=lies(e);
    check(v>4&&st>=60&&w.lo>-0.2&&w.lo<0.15,'on land it falls ('+f1(v)+' m/s) and lies still after '+f1((i-60)/60)+' s, its hull '+f2(w.lo)+' m over the ground');}}
// ---------- 2. how each kind eats ----------
console.log('2. how each kind eats, and how each is eaten');
if(!X.EATS){check(false,'no table of how each kind eats');console.log(fails+' FAILED');process.exit(1);}
{const all=Object.keys(D).filter(k=>X.SPECS[k]),bad=all.filter(k=>!(k in X.EATS)||X.EATS[k]&&!X.EATS[k].every(w=>X.WAYS[w])),gone=Object.keys(X.EATS).filter(k=>!D[k]);check(!bad.length&&!gone.length,all.length+' kinds, each with a way to eat its food and a way to eat a body'+(bad.length?'; none for '+bad:'')+(gone.length?'; no such kind: '+gone:''));}
const step=()=>{X.setT(X.t+dt);if(X.mode==='play')X.updatePlayer(dt);X.updateSchools(dt);X.updateCreatures(dt);if(X.mode==='play')X.finishPlayer(dt,X.bodies);X.updateStates(dt);X.updateDebris(dt);X.updateBlood(dt);};
const [FL]=places(PL.arena,0,0.08,1),fh=X.groundAt(FL[0],FL[1]);
// what is drawn of a body: its mesh's volume, where its faces close it (the wound is capped); the area of its own skin, which is all that is not the colour of flesh, pen or bone; its loose parts
// and its limbs; a body that is one chain by its links' size
function drawn(c){const L=(c.b.F.cups||[]).filter(q=>q.o.visible!==false),r=drawnOf(c,c.b.body.geometry);for(const q of L){const s=drawnOf(c,q.o.geometry);r.A+=s.A;r.v+=s.v;}return r;} // v11.506: with what is left of its cups
function drawnOf(c,g){const p=g.attributes.position.array,n=g.drawRange&&isFinite(g.drawRange.count)?g.drawRange.count*3:p.length,V=o=>{let v=0;for(let i=0;i<n;i+=9){const a=p[i]-o,b=p[i+1]-o,d=p[i+2]-o,e=p[i+3]-o,f=p[i+4]-o,h=p[i+5]-o,k=p[i+6]-o,l=p[i+7]-o,m=p[i+8]-o;v+=(a*(f*m-h*l)-b*(e*m-h*k)+d*(e*l-f*k))/6;}return Math.abs(v);};
  let m=0,v=V(0),A=0;for(const r of c.b.built)if(r)for(const q of r.nodes)if(q.visible!==false)m++;if(c.b.rigs)for(const r of c.b.rigs)for(const q of r.chains)if(!q.gone)m++;
  const q=g.attributes.color.array,H=[c.corpse.M?c.corpse.M.flesh:X.PEN,X.PEN,X.BONE],own=i=>q[i]+q[i+1]+q[i+2]>0.12&&!H.some(h=>Math.abs(q[i]*h[1]-q[i+1]*h[0])<2e-3&&Math.abs(q[i]*h[2]-q[i+2]*h[0])<2e-3);
  for(let i=0;i<n;i+=9)if(own(i))A+=Math.hypot((p[i+4]-p[i+1])*(p[i+8]-p[i+2])-(p[i+5]-p[i+2])*(p[i+7]-p[i+1]),(p[i+5]-p[i+2])*(p[i+6]-p[i])-(p[i+3]-p[i])*(p[i+8]-p[i+2]),(p[i+3]-p[i])*(p[i+7]-p[i+1])-(p[i+4]-p[i+1])*(p[i+6]-p[i]))/2;
  if(c.corpse.H.chain){v=A=0;for(const w of c.b.rigs[0].lo)v+=Math.abs(w);}return {v:v,A:A,open:Math.abs(V(1)-v)>v*0.03,m:m};}
{const at=(k,i)=>dead(k,FL[0],fh+2+D[k].size*0.4,FL[1],0.4,0.5);let nk=0;for(const k of kinds){clearAll();const c=at(k);if(!c.dead)continue;nk++;const C=c.corpse,M=X.mealOf(c),d0=drawn(c),K=[];let bad='',last=0,vL=d0.v,AL=d0.A,mL=d0.m,off=0;
    for(let i=1;i<=50;i++){c.flesh=C.m0*(1-i/50);const want=M.at.filter(a=>a<=i/50+1e-6).length;X.eatenTo(c);if(C.stage!==want)bad=bad||'at '+(100-i*2)+'% left it is at step '+C.stage+' and not '+want;if(C.stage<last)bad=bad||'a part came back';
      if(C.stage>last){const q=drawn(c);if(q.A>AL*1.002+1e-6||q.m>mL)bad=bad||'more of it is drawn after a mouthful than before ('+f2(AL)+' to '+f2(q.A)+' m², '+mL+' to '+q.m+' parts)';if(q.v===vL&&q.m===mL&&!/bones/.test(M.steps[C.stage-1].k))off++;vL=q.v;AL=q.A;mL=q.m;}last=C.stage;}
    // the trunk's own: what is drawn of it and what is left of it by the rules
    let far=0;if(M.sl&&!d0.open&&M.keeps&&!M.hardZ&&M.clade!=='hingeshells'){clearAll();const e=at(k),E=e.corpse,cuts=M.steps.map((s,i)=>s.k==='cut'?i:-1).filter(i=>i>=0);for(const i of cuts){e.flesh=E.m0*(1-M.at[i])-1e-9;X.eatenTo(e);const share=1-(i-cuts[0]+1)/cuts.length*0.84;far=Math.max(far,Math.abs(drawn(e).v/d0.v-share));}}
    if(off>1)bad=bad||off+' mouthfuls that took nothing off it';if(far>0.22)bad=bad||'the trunk drawn is '+(100*far).toFixed(0)+'% of it away from what is left of it';if(C.stage!==M.n)bad=bad||'not all of it goes';
    if(bad)check(false,k+': '+bad);}
  check(nk>30,nk+' kinds that leave a body lose it part by part as their flesh goes, and what is drawn is what is left');}
// ---------- 3. a killer eats what it killed ----------
console.log('3. a kill, eaten');
{clearAll();X.setClock(4);P.pos.set(FL[0]+16,fh+5,FL[1]);P.vel.set(0,0,0);const put=(k,x,y,z)=>{const c=X.spawn(X.chunkAt(x,z),k,X.V3(x,y,z),Math.random,{ent:-1});c.g.visible=true;return c;};
  const a=put('ridge',FL[0],fh+4,FL[1]),b=put('grazer',FL[0],fh+4,FL[1]+D.ridge.size*0.5);a.hunger=0.85;step();X.kill(b,a,false);const C=b.corpse,s=X.V3(),m=X.V3();let near=0,lands=0,fl=b.flesh,most=0,st=0,bits=0,open=0,shut=1,jump=0,p0=b.pos.clone(),T=0;
  check(b.dead&&a.state==='feed','a ridge at 0.85 of its hunger kills a grazer ('+f1(C.m0)+' t)');
  for(let i=0;i<60*40&&a.state==='feed';i++){const s0=C.stage;step();P.pos.set(FL[0]+16,fh+5,FL[1]);T=i/60;jump=Math.max(jump,b.pos.distanceTo(p0));p0.copy(b.pos);most=Math.max(most,fl-b.flesh);fl=b.flesh;bits=Math.max(bits,X.BITS.filter(q=>q.on).length);if(a.chew>0){open=Math.max(open,a.st.strike);shut=Math.min(shut,a.st.strike);}
    if(C.stage>s0){lands++;st=C.stage;}if(a.chew>0.3&&a.chew<0.5){X.mouthOf(a,m);X.siteOf(a,b,s);const d=m.distanceTo(s);if(d<1.6)near++;else near-=0.5;}}
  check(T>8&&lands>=6&&b.flesh<C.m0*0.3,'it stays at it '+f1(T)+' s and takes '+lands+' mouthfuls that show: '+(100*Math.max(0,b.flesh)/C.m0).toFixed(0)+'% left, '+st+' of '+C.M.n+' parts gone');
  check(near>60&&open>0.8&&shut<0.3,'its mouth is at the wound when it shuts ('+near.toFixed(0)+' steps), and it opens ('+f2(open)+') and shuts ('+f2(shut)+')');check(bits>3&&bits<=X.BITS.length,'pieces come off it ('+bits+' at once at the most, of '+X.BITS.length+')');
  check(most<C.m0*0.02&&jump<0.35,'no more goes in a step than before, and the body does not jump ('+f2(jump)+' m)');
  // what is hard stays, and goes when nobody sees it go
  b.flesh=1e-9;step();step();check(!b.gone&&C.bare>0&&!X.carcasses.includes(b)&&b.g.visible&&C.stage===C.M.n,'the flesh gone, its bones lie there and are no carcass');
  const v0=drawn(b).v;for(let i=0;i<60*12;i++)step();check(!b.gone&&C.rest&&v0>0,'and lie still');X.setT(X.t+X.REMAIN.t+1);let y=b.pos.y,fall=0;for(let i=0;i<60*240&&!b.gone;i++){X.updateCarcass(b,dt,16);fall=Math.max(fall,y-b.pos.y);y=b.pos.y;}
  check(b.gone&&fall<0.01,'ten minutes on they go into the ground, in sight, at '+f2(fall*60)+' m/s at the most');}
// ---------- 4. nothing goes in sight unless it was eaten ----------
console.log('4. a feeding crowd: nothing near goes unseen');
{clearAll();const put=(k,x,y,z)=>{const c=X.spawn(X.chunkAt(x,z),k,X.V3(x,y,z),Math.random,{ent:-1});c.g.visible=true;c.hunger=0.9;c.awake=1;return c;},R=X.mulberry(5);P.pos.set(FL[0],fh+4,FL[1]);P.dead=false;
  const crowd=[['ridge',2],['ortho',3],['needle',4],['crusher',2],['arrow',5],['grazer',6],['scuttle',6],['picker',3],['quill',2],['hook',2]];for(const [k,n] of crowd)for(let i=0;i<n;i++){const a=R()*6.28,r=6+R()*26,x=FL[0]+Math.cos(a)*r,z=FL[1]+Math.sin(a)*r;put(k,x,X.groundAt(x,z)+1+R()*5,z);}
  for(let q=0;q<4;q++){const a=R()*6.28,x=FL[0]+Math.cos(a)*15,z=FL[1]+Math.sin(a)*15,ch=X.chunkAt(x,z),y=X.groundAt(x,z)+3,p=X.V3(x,y,z),s={pos:p,home:p.clone(),target:p.clone(),t:0,chunk:ch,members:[],threat:null,scanT:0,awake:1,rest:false};X.schools.push(s);ch.schools.push(s);for(let i=0;i<14;i++){const c=put(q&1?'glim':'darter',x+R()*2,y+R(),z+R()*2);c.school=s;s.members.push(c);}}
  let eaten=0,lost=[],over=0,bodiesN=0,fry=0,bites=0;for(let i=0;i<60*75;i++){const was=X.creatures.filter(c=>c.g.visible&&c.pos.distanceTo(P.pos)<60),live=new Map(was.map(c=>[c,c.alive]));P.hp=P.maxHP||P.hp;P.dead=false;step();P.pos.set(FL[0],fh+4,FL[1]);P.vel.set(0,0,0);
    for(const c of was){if(!c.gone)continue;const g=X.GULPS.find(q=>q.on&&q.age<0.05&&Math.hypot(q.x-c.pos.x,q.y-c.pos.y,q.z-c.pos.z)<2.5);if(live.get(c)){if(g)eaten++;else lost.push(c.kind);}else if(!(c.corpse&&c.corpse.M&&(c.corpse.stage===c.corpse.M.n)))lost.push(c.kind+"'s body");}
    over=Math.max(over,X.GULPS.length);bodiesN=Math.max(bodiesN,X.carcasses.length);bites=Math.max(bites,X.BITS.filter(q=>q.on).length);if(X.SNACKS.some(s=>X.t-s.t<5)&&X.schools.some(s=>X.SNACKS.some(q=>X.t-q.t<X.EATEN.fryT&&s.pos.distanceTo(X.V3(q.x,q.y,q.z))<4)))fry++;}
  check(eaten+bodiesN>4,eaten+' taken whole and '+bodiesN+' bodies at once in 75 s of a hungry crowd');check(lost.length===0,'each that went was seen into a mouth or eaten to the last of it'+(lost.length?': not '+lost:''));
  check(over<=X.GULP_N&&X.CUTS.length<=X.CUT_SLOTS&&bites<=X.BITS.length,'the pools hold: '+over+' of '+X.GULP_N+' going down, '+X.CUTS.length+' of '+X.CUT_SLOTS+' bodies cut into, '+bites+' of '+X.BITS.length+' pieces');console.log('       small fry at a meal for '+(fry/60).toFixed(0)+' s of it');
  // more bodies cut into than there are meshes for it: the furthest give theirs up
  clearAll();const L=[];for(let i=0;i<X.CUT_SLOTS+6;i++){const c=dead('grazer',FL[0]+4+i*2.5,fh+1,FL[1],0,0);c.flesh=c.corpse.m0*0.5;X.eatenTo(c);L.push(c);}const own=L.filter(c=>X.CUTS.some(s=>s.own===c)).length;check(X.CUTS.length===X.CUT_SLOTS&&own===X.CUT_SLOTS,(X.CUT_SLOTS+6)+' bodies cut into: '+own+' hold a mesh and there are '+X.CUTS.length);}
// ---------- 5. a half-eaten body is kept ----------
console.log('5. a half-eaten body, saved, and its cell let go');
{clearAll();X.bodiesIn([]);const c=dead('grazer',FL[0],fh+2,FL[1],0.7,0.4);for(let i=0;i<60*12;i++){X.setT(X.t+dt);X.updateCarcass(c,dt,20);}c.flesh=c.corpse.m0*0.45;X.eatenTo(c);for(let i=0;i<60*4;i++){X.setT(X.t+dt);X.updateCarcass(c,dt,20);}const st=c.corpse.stage,q=qa(c.g.quaternion),p=c.pos.clone(),fl=c.flesh;
  const rec=JSON.parse(JSON.stringify(X.bodiesOut()));check(rec.length===1,'the save has it ('+JSON.stringify(rec).length+' letters)');X.unloadChunk(X.chunkAt(FL[0],FL[1]));check(c.gone&&!X.carcasses.length&&X.BODIES.length===1,'its cell let go: one record');
  X.bodiesIn(rec);X.at(FL[0],-30,FL[1]);const e=X.carcasses.find(q=>q.kind==='grazer'&&q.pos.distanceTo(p)<0.6);check(!!e,'its cell back, it lies where it lay');if(e){X.updateCarcass(e,dt,20);
    check(Math.abs(e.flesh-fl)<c.corpse.m0*0.01&&e.corpse.stage===st&&turned(e.g.quaternion,q)<12&&Math.abs(e.corpse.m0-c.corpse.m0)<1e-4,'with '+(100*e.flesh/e.corpse.m0).toFixed(0)+'% of its flesh, the same '+st+' parts gone, turned '+f1(turned(e.g.quaternion,q))+'° from how it lay');check(X.BODIES.length===0,'and the record is spent');}
  X.bodiesIn([{kind:'nobody'},{kind:'grazer',x:'NaN',q:[0,0,0,1]},{kind:'grazer',x:1,y:1,z:1,q:[0,0,0],m0:1}]);check(X.BODIES.length===0,'a hand-edited save cannot put in a kind that is not or a NaN');}
// ---------- 6. the player's bite ----------
console.log('6. the player at a body');
{clearAll();for(const q of X.BITS)q.on=0;const c=dead('grazer',FL[0],fh+1.2,FL[1],0,0);for(let i=0;i<60*10;i++){X.setT(X.t+dt);X.updateCarcass(c,dt,10);}P.dead=false;P.hold=null;P.withdrawn=false;P.hunger=0.9;let ok=0;const f0=c.flesh;for(let k=0;k<12;k++){P.pos.set(c.pos.x,c.pos.y+0.6,c.pos.z-(X.noseD(P)+D.grazer.size*0.32));P.g.position.copy(P.pos);P.g.quaternion.setFromAxisAngle(X.V3(1,0,0),0.1);P.g.updateMatrix();P.biteCD=0;const n=X.BITS.filter(q=>q.on===2&&q.to===P).length;X.playerBite();if(X.BITS.filter(q=>q.on===2&&q.to===P).length>n)ok++;for(let i=0;i<50;i++){X.setT(X.t+dt);X.updateDebris(dt);X.updateBlood(dt);}}
  check(c.flesh<f0&&ok>=10,'twelve bites: '+((f0-c.flesh)*1000).toFixed(0)+' kg of it gone by the same rule as any mouth, a piece to the mouth '+ok+' times');check(P.hunger<0.9,'and the stomach has it');}
console.log(fails?fails+' FAILED':'the bodies: all ok');process.exit(fails?1:0);
