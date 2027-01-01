// test/orthos.js — the ortho's mind (v11.493; BEHAVIOUR.md §3c, src/orthos.js). The person, 31 Dec 2026: "Orthos need to be more exploratory, threatening and curious … terrorize
// smaller creatures with their speed and potential for tiny outline despite larger size. Orthos could fight in packs to hunt you, but don't." One is put before the player fed, and
// followed as it comes to look, end-on; a pack of three hungry, against a player who does nothing, who turns to each as it comes, who swims at them, who goes up into the light; one by
// itself; a pack at a school; a ridge coming by; the hour's ground, at dusk and at dawn; and the ledger's total through a pack called together and shared out again. Both tiers.
// `node test/orthos.js`.
'use strict';
const fs=require('fs'),path=require('path');
const ROOT=process.env.ROOT||path.join(__dirname,'..'); // ROOT: another tree's source, for a before
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__or={DEFS,spawn,makeSchool,removeCreature,creatures,schools,holds,releaseHold,player,choose,V3,groundAt,chunkAt,mulberry,clamp,simStep,simSeed,CK,POP,SPAWN,Q,ecoId,indiv,watches,kgOfKind,schoolLive,'
  +'get BANDS(){return typeof BANDS==="undefined"?[]:BANDS;},K:typeof BAND==="undefined"?null:{BAND,LOOK,RING,OUT},bandLeg:typeof bandLeg==="undefined"?null:bandLeg,bandHour:typeof bandHour==="undefined"?null:bandHour,get hi(){return typeof bandHi!=="undefined"&&bandHi;},'
  +'get mode(){return mode;},at(x,y,z){player.pos.set(x,y,z);cellsAround();},cellsPending,manageChunks,setClock(h){t=h/CLOCK_RATE;clockH=h;TIDE=tideAt(h);clockTick();},get t(){return t;},'
  +'wrap(n){if(typeof bandGather==="undefined")return;const g=bandGather,s=bandScatter,k=bandKeep;bandGather=function(c,e){return n("gather",()=>g(c,e));};bandScatter=function(c){return n("scatter",()=>s(c));};bandKeep=function(c){return n("keep",()=>k(c));};},'
  +'fill(){while(POP.gen)ecoTick(0);},tick(){bandsTick(0.001);},hold(n){const s=startHold;startHold=function(a,b){n(a,b);return s(a,b);};},noDeath(n){die=function(c){n(c);for(const h of holds.slice())if(h.b===player)releaseHold(h);player.blood=0;player.bleed=0;player.wounds=null;};}};';
const tmp=path.join(require('os').tmpdir(),'tethys_orthos_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';require('./stub.js');require(tmp);fs.unlinkSync(tmp);
const X=global.__or,P=X.player,dt=1/60,DEG=180/Math.PI,TAU=Math.PI*2;let fails=0;Math.random=X.mulberry(61);
function check(ok,msg){if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);}
const cl=v=>Math.max(-1,Math.min(1,v)),F=X.V3(),W=X.V3(),f1=v=>v.toFixed(1),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),mean=a=>a.reduce((s,v)=>s+v,0)/(a.length||1),L=X.DEFS.ortho.size;
const PX=-18375,PZ=10040; // the edge of the first bay's outer reef, a floor of 50 to 60 m
let bites=[],deaths=0;X.hold((a,b)=>{if(b===P&&a.kind==='ortho')bites.push(a);});X.noDeath(()=>{deaths++;});
X.choose(0,X.V3(PX,-45,PZ),0,0);
// the angle between an ortho's spear and the way from it to a point; how far it is from where the player looks; how far its arms stand off its axis
const off=(c,p)=>{F.set(0,0,1).applyQuaternion(c.g.quaternion);W.copy(p).sub(c.pos);return Math.acos(cl(F.dot(W)/(W.length()||1)))*DEG;};
const view=c=>{F.set(0,0,1).applyQuaternion(P.g.quaternion);W.copy(c.pos).sub(P.pos);return Math.acos(cl(F.dot(W)/(W.length()||1)))*DEG;};
const wide=c=>{F.set(0,0,1).applyQuaternion(c.g.quaternion);let m=0;for(const g of c.b.rigs)for(const h of g.chains){if(h.mouth||h.sign<0||h.feel)continue;for(let k=0;k<=h.n;k++){const x=h.pts[k*3]-c.pos.x,y=h.pts[k*3+1]-c.pos.y,z=h.pts[k*3+2]-c.pos.z,a=x*F.x+y*F.y+z*F.z;m=Math.max(m,Math.sqrt(Math.max(0,x*x+y*y+z*z-a*a)));}}return m;};
const aim=(p,r)=>{const w=Math.atan2(-(p.x-P.pos.x),-(p.z-P.pos.z)),d=wrap(w-P.yaw);P.yaw+=Math.max(-r,Math.min(r,d));P.byaw=P.yaw;const e=X.clamp(Math.atan2(p.y-P.pos.y,Math.hypot(p.x-P.pos.x,p.z-P.pos.z)),-1.2,1.2)-P.pitch;P.pitch+=Math.max(-r,Math.min(r,e));P.bpitch=P.pitch;};
// the player still at the reef's edge on a dark evening, nothing else there, and orthos at [distance, bearing off where the player looks, height]
function stage(o){for(const h of X.holds.slice())X.releaseHold(h);X.simSeed(o.seed||77);P.dead=false;P.blood=P.bleed=0;P.wounds=null;P.inkT=0;P.hunger=0;P.mass=o.mass||BIG;P.vel.set(0,0,0);X.setClock(o.h||11.8);X.at(o.x||PX,o.y||-48,o.z||PZ);
  for(const c of X.creatures.slice())X.removeCreature(c);X.schools.length=0;X.BANDS.length=0;P.yaw=P.byaw=Math.PI;P.pitch=P.bpitch=0;const G=X.groundAt(P.pos.x,P.pos.z);if(P.pos.y<G+3)P.pos.y=G+3;bites=[];deaths=0;
  const ch=X.chunkAt(P.pos.x,P.pos.z),O=[];for(const [r,b,y] of o.at){const a=-P.yaw-Math.PI/2+b,x=P.pos.x+Math.cos(a)*r,z=P.pos.z+Math.sin(a)*r,c=X.spawn(ch,o.kind||'ortho',X.V3(x,Math.max(X.groundAt(x,z)+4,P.pos.y+(y||0)),z),X.mulberry(41+O.length*7),o.seeds?{ent:0,seed:o.seeds[O.length]}:{ent:-1});
    c.soft=false;c.juv=0;c.hunger=o.hunger;c.cool=0;c.home.copy(c.pos);const f=Math.atan2(P.pos.x-x,P.pos.z-z);c.g.quaternion.setFromAxisAngle(X.V3(0,1,0),f);c.vel.set(Math.sin(f)*2,0,Math.cos(f)*2);O.push(c);}
  if(o.school){const [x,y,z,n]=o.school,p=X.V3(P.pos.x+x,Math.max(X.groundAt(P.pos.x+x,P.pos.z+z)+6,P.pos.y+y),P.pos.z+z),g=X.makeSchool(ch,'darter',p,n,X.mulberry(9),{ent:-1});while(!g.next().done);}
  O.still=P.pos.clone();return O;}
function ready(o){for(const b of X.BANDS){b.you=o.you===undefined?0:o.you;b.sat=o.sat===undefined?1e9:o.sat;b.eyeT=1e9;b.home.copy(P.pos);b.goal.copy(P.pos);b.rr=0;b.stop=0;}}
// T seconds of it: act(t) is what the player does, see(t) what is read each step; stops when stop(t)
function run(o,T,act,see,stop){for(let i=0;i<T*60;i++){const q=i*dt;P.hunger=0;P.vel.set(0,0,0);if(act)act(q);X.simStep(dt);if(i===2)ready(o);if(see)see(q,i);if(stop&&stop(q))return q;}return T;}
const B=()=>X.BANDS[0]||{mode:'',members:[],you:0,why:'',miss:0,back:0,lead:null};
// the player going toward p at v m/s: its speed is set and the sim carries it, less the water's drag in the step (to v11.493 this moved it as well, so it went at nearly twice the v asked: an arrow's own best is 6.3)
const going=v=>(v+0.3)/0.93,swimAt=(p,v)=>{P.vel.copy(p).sub(P.pos).normalize().multiplyScalar(going(v));};
const TRIO=[[34,0.1,3],[42,0.35,1],[46,-0.3,4]];
const OKG=X.kgOfKind('ortho'),ARROW=P.mass,BIG=OKG*0.57; // kg: an ortho; the arrow you start as, a small share of one and nothing it need fear (riskOf), and a body grown to half of one, which it goes about with care (v11.NNN: 3500 kg to then, half of an 11 m one)

// ---------- the look ----------
{const o={at:TRIO,hunger:0.1},O=stage(o);let c=null,offs=[],ds=[],az=[],t0=-1,t1=-1,arm=[],roam=[],others=1e9,near=1e9,sideOn=0;
  const T=run(o,90,()=>{aim((c||O[0]).pos,0.02);},(t,i)=>{const l=O.find(a=>a.state==='inspect');if(l&&!c){c=l;t0=t;}if(!c){if(i%30===0)roam.push(wide(O[0]));return;}
      if(c.state==='inspect'&&c.ph<4){const d=c.pos.distanceTo(P.pos);if(t>t0+1.5)offs.push(off(c,P.pos));ds.push(d);near=Math.min(near,d);if(t>t0+2)arm.push(wide(c));az.push(Math.atan2(c.pos.z-P.pos.z,c.pos.x-P.pos.x));for(const a of O)if(a!==c)others=Math.min(others,a.pos.distanceTo(P.pos));}
      else{if(t1<0)t1=t;sideOn=Math.max(sideOn,off(c,P.pos));}},()=>t1>0&&B().mode==='rove');
  check(!!c&&t0<15,'fed, one of three comes to look at a still player'+(c?', '+f1(t0)+' s after it is there to be seen':': none came in 90 s'));
  offs.sort((a,b)=>a-b);const p95=offs[Math.floor(offs.length*0.95)]||180,mo=offs[offs.length-1]||180;check(!!c&&p95<8&&mo<20,'   its spear on you all the while: 95% of it within '+f1(p95)+'° of you (under 8), '+f1(mo)+' at most');
  arm.sort((a,b)=>a-b);const aw=arm.length?arm[Math.floor(arm.length*0.9)]:9,rw=Math.max(...roam,0);check(aw<0.075*L&&rw>0.1125*L,'   its arms shut before it: no wider than '+(aw/L).toFixed(3)+' of its length off its axis (under 0.075; '+(rw/L).toFixed(3)+' as it swims, over 0.1125)');
  const st=ds.slice(Math.floor(ds.length*0.3)),m=mean(st);check(m>1.4*L&&m<2.2*L&&near>0.95*L,'   it stands off '+f1(m/L)+' of its lengths (1.4 to 2.2: where a player\'s own light catches its shell in the dark), never nearer than '+f1(near/L));
  let turn=0;for(const a of az)turn=Math.max(turn,Math.abs(wrap(a-az[0])));check(turn*DEG>35,'   and goes round to another side of you: '+Math.round(turn*DEG)+'°');
  check(others>1.6*L,'   the others hang back: never nearer than '+f1(others)+' m');
  check(t1>0&&t1-t0<75&&sideOn>70&&!bites.length&&B().you>600,'   it has seen enough after '+f1(t1-t0)+' s, turns its length to you ('+Math.round(sideOn)+'°) and goes, and they leave you be for '+Math.round(B().you/60)+' min');}
{const o={at:TRIO,hunger:0.1},O=stage(o);let c=null,t0=0,w=[],a=[];run(o,60,t=>{if(!c||t<t0+12)aim((c||O[0]).pos,0.03);else aim(P.pos.clone().multiplyScalar(2).sub(c.pos),0.05);},t=>{const l=O.find(q=>q.state==='inspect');if(l&&!c){c=l;t0=t;}if(c&&t>t0+8&&t<t0+12)w.push(c.pos.distanceTo(P.pos));if(c&&t>t0+20&&t<t0+23)a.push(c.pos.distanceTo(P.pos));},t=>c&&t>t0+23);
  check(w.length>0&&mean(a)<mean(w)-0.31*L,'look away and it comes nearer: '+f1(mean(w))+' m watched, '+f1(mean(a))+' behind your back (nearer by 0.31 of its length or more)');}
{const o={at:TRIO,hunger:0.1},O=stage(o);let c=null,t0=0,d0=0,far=0,aw=[],gone=-1,back=0;const T=run(o,60,t=>{const p=(c||O[0]).pos;aim(p,0.06);if(c&&((t>t0+8&&t<t0+11)||(t>t0+18&&t<t0+21)))swimAt(p,2.6);},t=>{const l=O.find(q=>q.state==='inspect');if(l&&!c){c=l;t0=t;}if(!c)return;const d=c.pos.distanceTo(P.pos);if(t<t0+8)d0=d;if(t>t0+8.5&&t<t0+12.5){aw.push(off(c,P.pos));back=Math.max(back,c.vel.length());far=Math.max(far,d);}if(c.ph===4&&gone<0)gone=t-t0;},()=>gone>0);
  check(far>d0+3&&back>5,'rush it and it backs off fast: from '+f1(d0)+' m to '+f1(far)+' at '+f1(back)+' m/s, though you come on');check(aw.length>0&&Math.max(...aw)<14,'   shell first, its spear still on you ('+f1(Math.max(...aw,0))+'° at most)');check(gone>0&&gone<32,'   rushed twice it goes for good ('+f1(gone)+' s after it came)');}

// they grow to 1.35 of the usual one: the biggest stand no farther off than the rest, where your light is
{const big=[];for(let k=1;big.length<3&&k<4000;k++){const q=X.indiv('ortho',k*7919,null);if(q&&q.k>1.29)big.push(k*7919);}
  for(const [what,hunger] of [['looks',0.1],['stands before you in a hunt',0.95]]){const o={at:TRIO,hunger:hunger,seeds:big},O=stage(o),ds=[];let c=null,t0=0;const near0=Math.min(...O.map(q=>q.def.size));
    run(o,60,()=>{aim((c||O[0]).pos,0.02);},t=>{const l=O.find(q=>hunger<0.5?q.state==='inspect'&&q.ph===1&&q.shy===0:q.state==='ring'&&q.ph===0);if(l&&!c){c=l;t0=t;}if(c&&l===c&&t>t0+(hunger<0.5?2:12))ds.push(c.pos.distanceTo(P.pos));},t=>c&&t>t0+22);
    check(near0>1.25*L&&ds.length>60&&mean(ds)<17.5,'one of '+f1(near0)+' m (over 1.25 of the usual) '+what+' at '+f1(mean(ds))+' m (under 17.5: past 20 it is as bright as the dark water)');}}

// ---------- the pack ----------
{const o={at:TRIO,hunger:0.95};let sides=0,runs=0,two=0,first=[],feints=0,feintNear=[],circ=[],front=0,frontN=0,shut=0,seenF=0,seeds=6,frontOff=[],low=0,open=[];
  for(let s=0;s<seeds;s++){o.seed=100+s*7;const O=stage(o);let seen=-1,bit=-1,feint=null,fd=1e9,fw=0,fv=180,ring=null,past=null,strike=null;
    run(o,60,()=>{aim(O[0].pos,0.02);},t=>{for(const c of O)if(seen<0&&c.pos.distanceTo(P.pos)<45)seen=t;const b=B();if(b.mode!=='hunt')return;
      const ch=O.filter(c=>c.state==='chase');if(ch.length>1)two++;const fr=O.find(c=>c.state==='ring'&&c.ph===0);
      if(fr){frontN++;if(view(fr)<40)front++;if(t>16)frontOff.push(off(fr,P.pos));}
      const q=ch[0]||(b.feinter&&b.feinter.state==='pass'?b.feinter:null);if(q&&q!==ring){runs++;if(view(q)>74)sides++;if(q.pos.y<P.pos.y-2)low++;ring=q;if(b.feinter===q){feints++;feint=q;fd=1e9;fw=0;fv=180;}}else if(!q)ring=null;
      if(feint){if(b.feinter===feint){fd=Math.min(fd,feint.pos.distanceTo(P.pos));if(feint.pos.distanceTo(P.pos)<14)fv=Math.min(fv,view(feint));if(feint.pos.distanceTo(P.pos)<14&&off(feint,P.pos)<60)fw=Math.max(fw,wide(feint));}else{feintNear.push(fd);if(fv<50)seenF++;if(fw<0.094*L)shut++;feint=null;}}
      if(ch[0]&&ch[0].hold===null&&ch[0].pos.distanceTo(P.pos)<14&&ch[0].pos.distanceTo(P.pos)>L*1.2)open.push(wide(ch[0]));
      if(bites.length&&bit<0){bit=t;}},()=>bit>0);if(bit>0)first.push(bit-seen);}
  check(feints===seeds,'hungry, a pack of three goes for a player of half their weight who does nothing, and its first run is a feint ('+feints+' of '+seeds+')');
  check(frontN>0&&front/frontN>0.9,'   one stays before your eyes ('+Math.round(100*front/(frontN||1))+'% of the time)');frontOff.sort((a,b)=>a-b);check(frontOff.length>0&&frontOff[Math.floor(frontOff.length*0.95)]<8,'   end-on, within '+f1(frontOff[Math.floor(frontOff.length*0.95)]||180)+'°');
  check(runs>=seeds*2&&sides/runs>0.85,'   the runs come from where you do not look: '+sides+' of '+runs+' from over 74° off, '+low+' from below');check(runs>0&&two===0,'   one at a time (never two strikes at once)');
  check(feintNear.length===seeds&&Math.min(...feintNear)>1&&Math.max(...feintNear)<9&&seenF===seeds,'   the feint passes '+f1(Math.min(...feintNear))+' to '+f1(Math.max(...feintNear))+' m from you, across before your face ('+seenF+' of '+seeds+'), and takes nothing');check(shut===seeds,'   with its arms shut');
  first.sort((a,b)=>a-b);check(first.length>=4&&first[0]>14,'   from the first moment one is within 45 m to the first bite: '+first.map(v=>v.toFixed(0)).join(', ')+' s (over 14; 3 to 6 before)');}
{const o={at:TRIO,hunger:0.95};let bit=0,over=[],past=[],n=6;for(let s=0;s<n;s++){o.seed=200+s*11;const O=stage(o);let ch=null,m=[],on=false;const T=run(o,110,()=>{const c=O.find(q=>q.state==='chase')||O.find(q=>q.state==='pass'&&B().feinter===q)||O.slice().sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0];aim(c.pos,0.07);},t=>{if(B().mode==='hunt')on=true;for(const q of m){q.t+=dt;q.d=q.c.pos.distanceTo(P.pos);}const c=O.find(q=>q.state==='chase');if(!c&&ch&&ch.state==='pass')m.push({c:ch,t:0,d:0,a:Math.atan2(ch.pos.z-P.pos.z,ch.pos.x-P.pos.x),q:0});ch=c||null;for(const q of m){if(q.t<2.2){const a=Math.atan2(q.c.pos.z-P.pos.z,q.c.pos.x-P.pos.x);q.q+=Math.abs(wrap(a-q.a));q.a=a;q.end=q.d;}}},()=>on&&B().mode==='rove');
    if(bites.length)bit++;over.push(on&&B().mode==='rove'?T:999);for(const q of m)if(q.t>2.2)past.push(q);}
  check(bit<=1,'turn to each as it comes and they do not have you: bitten in '+bit+' of '+n+' hunts');check(Math.max(...over)<100,'   they lose heart: over '+over.map(v=>v.toFixed(0)).join(', ')+' s after they come');
  check(past.length>=n&&past.filter(q=>q.end>10&&q.q<Math.PI*1.1).length>=past.length*0.8,'   one that is turned aside goes on past and away: '+past.filter(q=>q.end>10&&q.q<Math.PI*1.1).length+' of '+past.length+' over 10 m off 2 s later, never half round you');}
{const o={at:TRIO,hunger:0.95};let done=0,ts=[],backs=[],n=4;for(let s=0;s<n;s++){o.seed=300+s*13;const O=stage(o);let on=-1,out=-1,hunts=0,was='';run(o,240,t=>{const c=O.slice().sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0];if(on>=0&&B().mode==='hunt'){aim(c.pos,0.07);if(c.pos.distanceTo(P.pos)<34)swimAt(c.pos,2.6);}},t=>{const m=B().mode;if(m==='hunt'&&was!=='hunt'){hunts++;if(on<0)on=t;}if(was==='hunt'&&m!=='hunt'&&out<0)out=t-on;was=m;});if(out>0)done++;ts.push(out);backs.push(hunts);}
  check(done===n,'swim at them and they break: after '+ts.map(v=>v.toFixed(0)).join(', ')+' s');check(done===n&&Math.max(...backs)<=2,'   and come back once at the most ('+backs.join(', ')+' hunts in four minutes)');}
{const o={at:TRIO,hunger:0.95},O=stage(o);let on=-1,end=-1;run(o,90,t=>{aim(O[0].pos,0.03);if(on>=0&&t>on+3&&P.pos.y<-7){P.vel.set(0,going(4),0);}},t=>{const m=B().mode;if(m==='hunt'&&on<0)on=t;if(on>=0&&m==='rove'&&end<0)end=t;},()=>end>0);let hi=-99;for(const c of O)hi=Math.max(hi,c.pos.y);
  check(on>=0&&end>0&&end-on<30&&!bites.length&&B().why==='out','go up into the light and they let you go: '+f1(end-on)+' s after they came, no bite');check(on>=0&&hi<-11,'   none of them follows over '+f1(-hi)+' m down');}
{let ok=0,n=0,all=0;for(let k=0;k<24;k++){const x=PX+(k%6)*60-150,z=PZ+Math.floor(k/6)*60-90;if(X.groundAt(x,z)>-34)n++;all++;}
  const K=X.K;check(!!K&&K.BAND.least<=-38&&K.OUT.floor<=-30,'no leg of theirs ends over a floor above '+(K?K.BAND.least:'?')+' m, and over one above '+(K?K.OUT.floor:'?')+' they give a quarry up');}
// ---------- a meal ----------
// what cannot hurt one is not weighed up (orthos.js MEAL): the arrow, and what it can do about it
{const tryIt=(o,act,T,stop)=>{const O=stage(Object.assign({at:TRIO,hunger:0.7,mass:ARROW},o));const q={O:O,seen:-1,bit:-1,hunts:[],outs:[],feint:0,two:0,arm:[],why:[]};let was='';
    run(o,T,t=>act(t,q),t=>{for(const c of O)if(q.seen<0&&c.pos.distanceTo(P.pos)<45)q.seen=t;const b=B();if(b.feinter)q.feint++;if(O.filter(c=>c.state==='chase').length>1)q.two++;if(b.mode!==was){if(b.mode==='hunt')q.hunts.push(t);else if(was==='hunt'){q.outs.push(t);q.why.push(b.why);}was=b.mode;}
      const f=O.find(c=>c.state==='ring'&&c.ph===0);if(f&&t>5)q.arm.push(wide(f));if(bites.length&&q.bit<0)q.bit=t;},()=>q.bit>0||(stop&&stop(q)));return q;};
  const near=O=>O.slice().sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0],secs=L=>L.map(q=>q.bit<0?'none':(q.bit-q.seen).toFixed(0)).join(', '),S4=[100,107,114,121];
  const still=S4.map(s=>tryIt({seed:s},(t,q)=>aim(q.O[0].pos,0.02),40)),face=S4.map(s=>tryIt({seed:s},(t,q)=>aim((q.O.find(c=>c.state==='chase')||near(q.O)).pos,0.07),40));
  const ts=still.map(q=>q.bit-q.seen);check(still.every(q=>q.bit>0)&&Math.min(...ts)>=8&&Math.max(...ts)<=20,'an arrow is food: a pack has it '+secs(still)+' s after the first is there to be seen (8 to 20; a body half its weight is still being weighed up then)');
  check(still.every(q=>!q.feint&&!q.two),'   no feint, and still one at a time');const arm=still.flatMap(q=>q.arm).sort((a,b)=>a-b);check(arm.length>0&&arm[Math.floor(arm.length*0.9)]<0.075*L,'   the one before it comes with its arms shut, as ever: the sign is kept');
  check(face.every(q=>q.bit>0&&q.bit-q.seen<=20),'   and to face each as it comes does not stop it ('+secs(face)+' s)');
  const less=tryIt({seed:5,hunger:0.3},(t,q)=>aim(q.O[0].pos,0.02),40),fed=tryIt({seed:5,hunger:0.1},(t,q)=>aim(q.O[0].pos,0.02),40);check(less.hunts.length>0&&!fed.hunts.length&&fed.bit<0,'   it need not be hungry for that, only not fed (a hunger of 0.3 will do, 0.1 only looks)');
  // what is a meal is a share of its own weight (MEAL.risk: up to about a fifth), not a number of kilos: one a fiftieth of it and one a sixth are gone for as readily, and one a third of it is not
  const by=[0.02,0.16,0.33].map(k=>tryIt({seed:5,hunger:0.3,mass:OKG*k},(t,q)=>aim(q.O[0].pos,0.02),40,q=>q.hunts.length>0).hunts.length>0);check(by[0]&&by[1]&&!by[2],'   by its share of their weight: a fiftieth and a sixth of one are hunted at a hunger of 0.3, a third is not ('+by.join(', ')+')');
  const lone=[1,2,3].map(s=>tryIt({seed:s,at:[[34,0.1,3]]},(t,q)=>aim(q.O[0].pos,0.02),40));check(lone.every(q=>q.bit>0&&q.bit-q.seen>=5),'   one by itself takes it too ('+secs(lone)+' s)');
  // swim at them: they scatter, and are back, sooner each time, until they know it for nothing
  const rush=[100,107,121].map(s=>tryIt({seed:s},(t,q)=>{if(B().mode!=='hunt')return;const c=near(q.O);aim(c.pos,0.07);if(c.pos.distanceTo(P.pos)<30)swimAt(c.pos,4);},150,q=>q.hunts.length>=4)),gone=rush.map(q=>q.hunts.slice(1).map((h,i)=>h-q.outs[i]));
  check(rush.every(q=>q.outs.length>=2&&q.why[0]==='driven'&&q.why[1]==='driven'&&q.outs[0]-q.hunts[0]<8),'swim at them and all three scatter, small as it is: '+rush.map(q=>(q.outs[0]-q.hunts[0]).toFixed(0)).join(', ')+' s after they came, and again the second time');
  check(gone.every(g=>g.length>=2&&g[g.length-1]<g[0]),'   they come back, and sooner: '+gone.map(g=>g.map(v=>v.toFixed(0)).join(' then ')).join('; ')+' s later');
  const up=S4.map(s=>{let on=-1;return tryIt({seed:s},(t,q)=>{aim(q.O[0].pos,0.03);if(q.hunts.length&&on<0)on=t;if(on>=0&&t>on+3&&P.pos.y<-7){P.vel.set(0,going(5),0);}},40,q=>q.outs.length>0);});check(up.filter(q=>q.bit<0&&q.why[0]==='out').length>=3,'   and the light saves it yet: free in '+up.filter(q=>q.bit<0).length+' of 4');}
// ---------- one by itself ----------
{const o={at:[[17,0.1,3]],hunger:0.95};let O=stage(o),look=0,hunt=0;run(o,60,()=>{aim(O[0].pos,0.02);},()=>{if(B().mode==='look')look++;if(B().mode==='hunt'||O[0].state==='chase')hunt++;});check(look>300&&hunt===0,'one by itself, hungry, comes to look at a body half its weight and no more ('+Math.round(look/60)+' s of it)');
  O=stage(o);hunt=0;run(o,60,t=>{aim(O[0].pos,0.02);if(t>8)P.blood=Math.max(P.blood,0.06);},()=>{if(B().mode==='hunt')hunt++;});check(hunt>60,'   but you bleeding, it hunts');}
{const o={at:TRIO,hunger:0.95},O=stage(o);let on=-1,end=-1;run(o,60,()=>{aim(O[0].pos,0.02);},t=>{if(B().mode==='hunt'&&on<0)on=t;if(on>=0&&t>on+4&&O.length===3){X.removeCreature(O[1]);X.removeCreature(O[2]);O.length=1;O[0].alive=true;}if(O.length===1&&B().mode==='rove'&&end<0)end=t;},()=>end>0);check(on>=0&&end>0&&end-on<8,'   the last of a pack gives the hunt up');}

// ---------- below the ridge ----------
{const o={at:TRIO,hunger:0.95},O=stage(o);let on=-1,end=-1,r=null,d0=0,d1=0;run(o,60,()=>{aim(O[0].pos,0.02);},t=>{if(B().mode==='hunt'&&on<0)on=t;if(on>=0&&!r&&t>on+3){const p=O[0].pos.clone().add(X.V3(50,0,0));p.y=Math.max(p.y,X.groundAt(p.x,p.z)+8);r=X.spawn(X.chunkAt(P.pos.x,P.pos.z),'ridge',p,X.mulberry(5),{ent:-1});r.hunger=0;r.cool=999;d0=Math.min(...O.map(c=>c.pos.distanceTo(p)));}if(r){r.pos.copy(r.home);r.vel.set(0,0,0);if(B().mode==='rove'&&end<0)end=t;if(end>0&&t>end+9)d1=Math.min(...O.map(c=>c.pos.distanceTo(r.pos)));}},t=>end>0&&t>end+9.5);
  check(on>=0&&end>0&&B().why==='ridge','a ridge comes within '+Math.round(d0)+' m and they break off'+(end>0?', at once':''));check(d1>d0+15,'   and keep clear of it: '+Math.round(d1)+' m off ten seconds later');}

// ---------- the school ----------
{const o={at:[[40,0.2,0],[46,0.4,2],[50,0,3]],hunger:0.95,you:1e9,sat:0,school:[0,3,26,24]},O=stage(o),s=X.schools[0],n0=s?X.schoolLive(s):0;let on=-1,end=-1,two=0,open=[],calm=[],lead=null,fl=0;const spr=()=>{let q=0,n=0;for(const c of s.members)if(c.alive){q+=c.pos.distanceTo(s.pos);n++;}return q/(n||1);};
  run(o,120,null,(t,i)=>{const b=B();if(b.mode==='hunt'&&b.qs===s&&on<0)on=t;if(on<0){calm.push(spr());return;}if(O.filter(c=>c.state==='chase').length>1)two++;const c=O.find(q=>q.state==='chase');if(c&&i%6===0){let m=1e9,k=0;F.copy(c.vel).normalize();for(const f of s.members){if(!f.alive)continue;W.copy(f.pos).sub(c.pos);const a=W.dot(F);if(a<2||a>12)continue;k++;m=Math.min(m,W.addScaledVector(F,-a).length());}if(k>3){open.push(m);}}if(b.mode==='rove'&&end<0)end=t;},()=>end>0);
  const n1=s?X.schoolLive(s):0;check(on>=0,'hungry, a pack goes to a school 40 m off');check(n0-n1>=2&&n0-n1<=9&&end>0,'   takes '+(n0-n1)+' of its '+n0+' in '+f1(end-on)+' s and leaves the rest');check(on>=0&&two===0,'   one spear at a time');}
{const o={at:[[52,Math.PI,2]],hunger:0.95,you:1e9,sat:1e9,school:[0,3,26,24]};const O=stage(o),s=X.schools[0],c=O[0],away=[],toward=[];let min=1e9,gap=0,shut=0;run({you:1e9},2,null);c.cool=1e9;const from=c.pos.clone().sub(s.pos);from.y=0;from.normalize();c.pos.copy(s.pos).addScaledVector(from,26);
  const spread=()=>{let q=0,n=0;W.copy(from).multiplyScalar(-1);for(const f of s.members)if(f.alive){const d=f.pos.clone().sub(c.pos),a=d.dot(W);if(a>1&&a<16){q+=d.addScaledVector(W,-a).length();n++;}}return n>2?q/n:-1;};
  const wide1=()=>{let q=0,n=0;for(const f of s.members)if(f.alive){q+=f.pos.distanceTo(s.pos);n++;}return q/n;};const wb=wide1();let best=0;for(let i=0;i<60*6;i++){P.vel.set(0,0,0);c.vel.copy(from).multiplyScalar(-9);c.state='wander';c.g.quaternion.setFromAxisAngle(X.V3(0,1,0),Math.atan2(-from.x,-from.z));X.simStep(dt);c.vel.copy(from).multiplyScalar(-9);const d=c.pos.distanceTo(s.pos);if(d<10){const q=spread();best=Math.max(best,q);for(const f of s.members)if(f.alive)min=Math.min(min,f.pos.distanceTo(c.pos));}}
  const w0=wide1();X.removeCreature(c);for(let i=0;i<60*12;i++)X.simStep(dt);const w1=wide1();
  check(best>wb*2.27,'a school opens before a spear: its fish '+f1(best)+' m off the line on average as it goes through, from '+f1(wb)+' m about its middle (over 2.27 times that, as 6.8 m was of a metre-long darter\'s 3.0; 1.87 before)');check(w1<w0+0.5&&w1<6,'   and closes behind it ('+f1(w1)+' m about its middle twelve seconds later)');}
{const o={at:[[30,0.1,2]],hunger:0.1,you:1e9,sat:1e9},O=stage(o),ch=X.chunkAt(P.pos.x,P.pos.z),p=O[0].pos.clone().add(X.V3(14,-2,4)),n=X.spawn(ch,'needle',p,X.mulberry(3),{ent:-1});n.hunger=0.1;let fled=0;run(o,12,null,()=>{if(n.state==='flee'&&n.dread===O[0])fled++;});check(fled>60,'a needle that sees one flees it');}

// ---------- the hour ----------
{const up=h=>{X.setClock(h);if(X.bandHour)for(let i=0;i<3;i++)X.bandHour(2);return X.hi;};const a=[9,12.2,18,25,28.5].map(up);check(!a[0]&&a[1]&&a[2]&&a[3]&&!a[4],'they are up the slope from sunset to first light and down by day (9 h, 12.2, 18, 25, 28.5: '+a.map(v=>v?'up':'down').join(', ')+')');
  const legs=(h)=>{const o={at:TRIO,hunger:0.1,h:h,you:1e9};const O=stage(o);run({you:1e9},1,null);up(h);const b=B(),f=[];if(!X.bandLeg||!b.members.length)return [0];b.home.copy(P.pos);const p=O[0].pos;for(let i=0;i<60;i++){X.bandLeg(b);const w=b.goal.clone().sub(p);b.yaw=Math.atan2(w.z,w.x);p.copy(b.goal);if(i>12)f.push(X.groundAt(p.x,p.z));}return f;};
  const n=legs(18),d=legs(7);check(mean(n)<-42&&mean(n)>-85&&Math.max(...n)<-39,'   in the dark their legs go over floors of '+Math.round(-mean(n))+' m on average, none over '+Math.round(-Math.max(...n)));check(mean(d)<-105,'   by day over '+Math.round(-mean(d))+' m');}

// ---------- the ledger ----------
{const E=[];X.SPAWN.forEach((s,i)=>{if(s.kind==='ortho')E.push(i);});const total=()=>{let s=0;for(const e of E){const N=X.POP.n[e];for(let i=0;i<N.length;i++)s+=N[i];}return s;};
  const D={gather:[0,0,0],scatter:[0,0,0],keep:[0,0,0]};let on=true;X.wrap((w,f)=>{if(!on)return f();const a=total(),n=f(),d=total()-a+(w==='gather'?n/X.Q.creatures:0),q=D[w];q[0]++;q[1]=Math.max(q[1],Math.abs(d));q[2]+=w==='gather'?n:0;return n;});
  for(const c of X.creatures.slice())X.removeCreature(c);X.setClock(18);const go=(x,z)=>{P.pos.set(x,-40,z);for(let i=0;i<4000;i++){X.manageChunks(50);X.tick();if(!X.cellsPending())break;}};X.fill();go(-14000,14500);let most=0,packs=0,alone=0;const t0=total();
  // three swims along 2.6 km of the slope: each pack met counted once, by the animals of it that are there (a cell's own leave its pack as it unloads: bandsTick)
  for(const s of [5,11,23]){const met=new Map();go(-14000,14500);X.simSeed(s);for(let k=0;k<4;k++){go(-19500+k*880,8900+k*880);for(const b of X.BANDS){const n=b.members.filter(c=>c.alive&&!c.gone).length;if(n)met.set(b,Math.max(met.get(b)||0,n));}}
    for(const n of met.values()){most=Math.max(most,n);if(n>1)packs++;else alone++;}}
  go(-14000,14500);const t1=total();on=false;
  check(most>=2&&most<=4&&packs>alone,'three swims along the slope meet packs: '+packs+' packs to '+alone+' alone, '+most+' the most together');
  check(D.gather[2]>0&&D.gather[1]<2e-3,'   called together out of the shares of the cells round them, '+D.gather[2]+' animals: the ledger is as much less as they are ('+D.gather[1].toExponential(1)+' off at most)');
  check(D.scatter[0]>0&&D.scatter[1]<2e-3&&D.keep[1]<2e-3,'   and shared out again as their cells unload, the total the same ('+Math.max(D.scatter[1],D.keep[1]).toExponential(1)+' off at most; '+t0.toFixed(1)+' in all before, '+t1.toFixed(1)+' after: the rounding of a cell to whole animals, as ever)');}

if(fails){console.error('orthos: '+fails+' failed');process.exit(1);}
console.log('orthos: ok');process.exit(0);
