// test/hingeshells.js — the hingeshells' pass (v11.232; BEHAVIOUR.md §3f). The valves breathing at rest and still when clamped or moving (VALVE);
// the moult's cue (its last hour: the valves down and to its rest, out of its hours); the den kept and gone back to, bolted for at a threat and
// clamped in, covered there (DEN); the strike as the only hunt — no sprint, and a hunt with no strike begun or two missed given up (HINGE); the hook
// striking only what is under it, climbing back to its post, and climbing to another in the structure when nothing passes (HOOK); the scuttles out
// on the flats at low water and not at high (TIDEW). The whole bundle against the stub, as test/clock.js. `node test/hingeshells.js`.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__hg={SPECS,PAL,coatChem,rgb2hsl,COAT_CHEM_KEYS,mulberry,simSeed,CK,MOULT,VALVE,DEN,HINGE,HOOK,TIDEW,FREEZE,REST,DEFS,DAY_S,DAY_H,get TIDE(){return TIDE;},premoult,awakeC,coverOf,inDen,setWander,hangSpot,perchFind,perchOn,bodyClear,floorAt,solidPush,spawn,removeCreature,creatures,schools,player,choose,V3,groundAt,cellOf,chunkIJ,'
  +'updateCreatures,updateSchools,updatePlayer,finishPlayer,updateWounds,updateStates,get bodies(){return bodies;},get mode(){return mode;},mulberry,'
  +'at(x,z){player.pos.set(x,-30,z);cellsAround();},get t(){return t;},setT(v){t=v;},setClock(h){clockH=h;TIDE=tideAt(h);clockTick();}};';
const tmp=path.join(require('os').tmpdir(),'tethys_hingeshells_'+process.pid+'.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';
require('./stub.js');require(tmp);fs.unlinkSync(tmp);
const X=global.__hg;let fails=0;
Math.random=X.mulberry(47);
function check(ok,msg){if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);}
const dt=1/60,P=X.player,D=X.DEFS,TAU16=Math.PI/8;
function frames(n,each){for(let i=0;i<n;i++){X.setT(X.t+dt);if(X.mode==='play')X.updatePlayer(dt);X.updateSchools(dt);X.updateCreatures(dt);if(X.mode==='play')X.finishPlayer(dt,X.bodies);X.updateStates(dt);if(each&&each(i))return i;}return -1;}
function clearAll(){for(const c of X.creatures.slice())X.removeCreature(c);X.schools.length=0;}
const hold=()=>{P.vel.set(0,0,0);P.hunger=0;P.oxyD=0;}; // the one who watches does not starve over the hour all this takes: when it did, nothing hunted any more
let noon=0,hi=-2,midnight=0,lo=2;for(let h=0;h<30;h+=0.05){X.setClock(h);if(X.CK.sun>hi){hi=X.CK.sun;noon=h;}if(X.CK.sun<lo){lo=X.CK.sun;midnight=h;}}
X.choose(1);P.dead=false;
// a stretch of hard floor 13 m down (test/places.js rock) for the walkers and the hunters: out of the weed's cover, and in the light ours' shelf had
// at (330, 40), 14.5 m down, to v11.279
const PL=require('./places.js'),AT=PL.rock;X.at(AT[0],AT[1]);const ch=X.chunkIJ(X.cellOf(AT[0]),X.cellOf(AT[1]));
let SX=0,SZ=0;for(let r=0;r<200&&!SX;r+=8)for(let a=0;a<16&&!SX;a++){const x=AT[0]+Math.cos(a*0.39)*r,z=AT[1]+Math.sin(a*0.39)*r,h=X.groundAt(x,z);if(h<-12&&h>-40)SX=x,SZ=z;}
const SH=X.groundAt(SX,SZ);
const put=(kind,x,z,up)=>{const c=X.spawn(ch,kind,X.V3(x,X.groundAt(x,z)+(up||1),z),Math.random,{ent:-1});c.home.copy(c.pos);c.hunger=0;c.cool=0;c.scanT=0;return c;};

// ---- 1. the valves ----
console.log('the valves');
{clearAll();const diff=(a,b)=>a.reduce((m,v,i)=>Math.max(m,Math.abs(v-b[i])),0),pose=b=>{const r=[];b.g.traverse(o=>{o.updateMatrix();r.push(...o.matrix.elements);});return r;};
  // the breath alone: the pose of a body that breathes against that of its twin that does not, the rest of them (the legs' clock) the same, at the top of a breath. v11.511: two bodies taken through the same six seconds, for the
  // leaves are drawn down and lifted over a quarter of one; and how far any piece is moved, turned or drawn in, where it was the turn alone: leaves round a collar do not turn on a hinge, they come down together
  const br=X.VALVE.lift,at=(spd,soft)=>{const B=[br,0].map(l=>{const b=D.scuttle.build(),st={tell:0,strike:0,soft:soft};X.VALVE.lift=l;for(let i=0;i<=X.VALVE.p*75;i++)b.anim(i/60,spd,st);X.VALVE.lift=br;return pose(b);});return diff(B[0],B[1]);},b1=at(0);
  check(b1>0.05,'at rest a scuttle\'s leaves breathe: the whole rim of them '+b1.toFixed(3)+' of their height lower at the breath\'s top (every '+X.VALVE.p+' s)');
  check(at(1.2)<1e-9,'walking they stay up, as they were');
  check(at(0,1)<1e-9,'clamped they stay shut');}

// ---- 2. the moult's cue ----
console.log('the moult\'s cue');
{clearAll();X.setClock(midnight);P.pos.set(SX+200,SH+6,SZ);hold();const c=put('lash',SX,SZ,2);c.hunger=0.3;const H=X.DAY_S/X.DAY_H;
  c.moultT=H*3;frames(60);check(!X.premoult(c)&&c.awake>0.5&&c.st.soft===undefined,'three hours before its moult, a lash is about at night (awake '+c.awake.toFixed(2)+', not drawn in)');
  c.moultT=H*X.MOULT.cue*0.9;c.scanT=0;frames(60*3,()=>{P.pos.set(SX+200,SH+6,SZ);hold();});
  check(X.premoult(c)&&c.awake===0&&c.st.soft===1,'in its last hour it is drawn in and out of its hours (awake '+c.awake+')');
  check(c.state==='rest','and it goes to its rest ('+c.state+')');
  X.removeCreature(c);}

// ---- 3. the den ----
console.log('the den');
{clearAll();X.setClock(noon);X.CK.hi=0;P.pos.set(SX+200,SH+6,SZ);hold();
  // v11.506: six times, each on a stream of its own: the one draw this took went by what had been built ahead of it, and about one look in six finds no cover at all
  const far=()=>{P.pos.set(SX+200,SH+6,SZ);hold();},R=[];let when=0;for(let sd=1;sd<=6;sd++){clearAll();Math.random=X.mulberry(sd);X.simSeed(sd);
    const w=put('lash',SX,SZ,2);w.hunger=0;w.cool=1e9;const k=frames(60*6,()=>{far();return w.state==='rest';});when=Math.max(when,k);frames(60*45,far); /* 45 s: one held up between two rocks is off to another place after LIE.stuck */if(k<0||!w.den){X.removeCreature(w);continue;}
    const den=w.den.clone(),r={m:den.distanceTo(w.home),cov:X.inDen(w)?X.coverOf(w):0,back:-2};R.push(r); // the one it lies in: with a rock before the first it thought of, where it was stopped is its den (creatures_ai.js restStep)
    let a=-1;for(let q=0;q<16&&a<0;q++){let free=true;for(let m=4;m<16&&free;m+=1){const v=X.V3(den.x+Math.cos(q*TAU16)*m,0,den.z+Math.sin(q*TAU16)*m);v.y=Math.max(den.y+2*m/15,X.groundAt(v.x,v.z)+1.5);if(X.groundAt(v.x,v.z)>den.y+2||X.solidPush(v,2,null,null,true))free=false;}if(free)a=q*TAU16;} // a side it can come from: nothing stands in the way
    if(a>=0){w.state='wander';w.pos.set(den.x+Math.cos(a)*15,den.y+2,den.z+Math.sin(a)*15);w.vel.set(0,0,0);w.scanT=0;w.covT=-9;const k2=frames(60*30,()=>{far();return w.state==='rest'&&X.inDen(w);});r.back=k2>=0&&w.den.distanceTo(den)<1e-6?k2/60:-1;}
    X.removeCreature(w);}
  const bk=R.filter(r=>r.back>-2);
  check(when>=0&&R.length>=4,'a lash out of its hours rests, and in '+R.length+' of 6 tries keeps the cover it found as its den ('+R.map(r=>r.m.toFixed(1)).join(', ')+' m from where it was)');
  check(R.length>0&&R.every(r=>r.cov===1),'it lies in its den, covered there (cover '+R.map(r=>r.cov.toFixed(2)).join(', ')+')');
  check(bk.length>=3&&bk.every(r=>r.back>=0),'put 15 m off with the way open, at its next rest it goes back to the same den ('+bk.map(r=>r.back<0?'not':r.back.toFixed(0)).join(', ')+' s)');
  // and with one it cannot get to, in the middle of a rock: to v11.497 it lay down before the rock all day, uncovered, and kept the den (creatures_ai.js restStep)
  {clearAll();Math.random=X.mulberry(3);X.simSeed(3);const big=[...new Set(ch.hash.filter(Boolean).flat())].filter(o=>(o.t===3||o.t===4)&&o.br>1.8&&o.br<9&&X.groundAt(o.x,o.z)<-8&&X.solidPush(X.V3(o.x,X.groundAt(o.x,o.z)+0.5,o.z),0.1,null,null,true)).sort((a,b)=>Math.hypot(a.x-SX,a.z-SZ)-Math.hypot(b.x-SX,b.z-SZ)).slice(0,6),out=[];
    for(const o of big){const g=X.groundAt(o.x,o.z);let a=0;while(a<16&&X.groundAt(o.x+Math.cos(a*TAU16)*(o.br+9),o.z+Math.sin(a*TAU16)*(o.br+9))>g+1.5)a++;const x=o.x+Math.cos(a*TAU16)*(o.br+9),z=o.z+Math.sin(a*TAU16)*(o.br+9);if(a>15)continue;
      const w=put('lash',x,z,2);w.hunger=0;w.cool=1e9;w.den=X.V3(o.x,g+0.5,o.z);frames(60*60,far);if(w.state==='rest')out.push(!w.den?'none':X.inDen(w)&&X.coverOf(w)===1?'where it lies':'out of its reach');X.removeCreature(w);}
    check(out.length>=2&&out.every(s=>s!=='out of its reach'),'one whose den it cannot get to has it where it was stopped, or none, and never lies short of one it keeps ('+out.join(', ')+')');}
  // a grazer with a den bolts for it
  const g=put('scuttle',SX,SZ);D.scuttle.dens; /* the scuttle buries: no den */const wd=X.spawn(ch,'wedge',X.V3(SX,SH+1,SZ),Math.random,{ent:-1});
  check(!D.scuttle.dens&&!!D.wedge.dens&&!!D.lash.dens&&!D.lurker.dens,'the dens are the hingeshells\' that rest in cover (the wedge, the lash, the hose, the sickle), not the buriers\' nor the other clades\'');
  X.removeCreature(g);wd.home.copy(wd.pos);wd.den=X.V3(SX-10,SH+0.5,SZ);wd.state='wander';wd.hunger=0;
  P.pos.set(SX+2,wd.pos.y,SZ);P.vel.set(-1.6,0,0);const run=frames(60*12,()=>{P.pos.set(Math.max(wd.pos.x+2.5,SX-6),wd.pos.y,SZ);P.vel.set(-1.6,0,0);return X.inDen(wd);});
  check(run>=0,'a wedge the player comes at bolts for its den 10 m off, away from the player ('+(run>=0?(run/60).toFixed(1)+' s':wd.state+', '+wd.pos.distanceTo(wd.den).toFixed(1)+' m off')+')');
  if(run>=0){frames(30,()=>{P.pos.set(SX-6,wd.pos.y,SZ);hold();});check(wd.st.soft===1&&wd.vel.length()<0.6,'and clamps there ('+wd.vel.length().toFixed(2)+' m/s)');}
  X.removeCreature(wd);}

// ---- 4. the strike as the only hunt ----
console.log('the strike');
{clearAll();X.setClock(midnight);const y=SH+6;const s=X.spawn(ch,'sickle',X.V3(SX,y,SZ),Math.random,{ent:-1});s.home.copy(s.pos);s.hunger=1;s.cool=0;s.scanT=0;
  let gx=SX+25;P.pos.set(gx,y,SZ);hold();const k=frames(60*4,()=>{P.pos.set(gx,y,SZ);P.vel.set(1.6,0,0);return s.state==='chase';});
  check(k>=0,'a starving sickle takes on the player 25 m off ('+s.state+')');
  let top=0,gone=-1,near=1e9,last=0;frames(60*25,i=>{s.biteT=1e9;gx=Math.max(gx,s.pos.x+16);P.pos.set(gx,y,SZ);P.vel.set(3,0,0);top=Math.max(top,Math.hypot(s.vel.x,s.vel.z));const gap=s.pos.distanceTo(P.pos);if(gap<near-X.HINGE.gain){near=gap;last=i/60;}if(s.state!=='chase'){gone=i/60;return true;}}); // its strikes held off (biteT): the pursuit alone
  check(top<=D.sickle.speed*1.08,'no sprint: '+top.toFixed(1)+' m/s at the most in pursuit, its speed '+D.sickle.speed.toFixed(1)+' (burst and coast; its strike\'s own lunge is '+D.sickle.strike.speed+')');
  gone-=last;check(gone>=X.HINGE.chase-0.5&&gone<X.HINGE.chase+1,'with no strike begun, it lets the player go '+gone.toFixed(1)+' s after it last came a metre nearer (HINGE.chase '+X.HINGE.chase+')'); // v11.511: to then from the chase's start, and what it was coming up on got away
  s.state='chase';s.target=P;s.cool=0;s.chaseT=0;s.missN=X.HINGE.misses;P.pos.set(s.pos.x+8,y,SZ);hold();frames(2);
  check(s.state!=='chase'&&s.missN===0,'a hunt its strikes have missed '+X.HINGE.misses+' times it gives up ('+s.state+'; its count back to 0)');
  const r=X.spawn(ch,'ridge',X.V3(SX,y,SZ+30),Math.random,{ent:-1});r.state='chase';r.target=P;r.missN=5;r.chaseT=20;r.hunger=1;P.pos.set(r.pos.x+8,y,r.pos.z);hold();frames(2);
  check(r.state==='chase','a ridge (a slowblood) is not held to it');X.removeCreature(r);X.removeCreature(s);}

// ---- 5. the hook ----
console.log('the hook');
{clearAll();X.setClock(noon);let h=X.spawn(ch,'hook',X.V3(SX,SH+9,SZ),Math.random,{ent:-1});h.home.copy(h.pos);h.perch=X.V3(0,0,1);/* v11.512: its post is on a face (HOOK), and it is as if it had one here: with none it does not stay up, below */h.state='sit';h.hunger=1;h.cool=0;h.scanT=0; /* starving: it dares the player (RISK), so only the geometry decides */
  P.pos.set(SX+3.5,h.pos.y,SZ);P.vel.set(0,0,1.6);const lv=frames(60*2,()=>{P.pos.set(SX+3.5,h.pos.y,SZ);P.vel.set(0,0,1.6);return h.state==='lunge';});
  check(lv<0,'at noon (out of its hours, it notices within ~4 m), the player level with a starving hook 3.5 m off: nothing');
  h.perch.set(1,0,0);h.state='sit';h.scanT=0;h.hunger=1;h.cool=0;P.pos.set(SX+1,h.pos.y-3.4,SZ);P.vel.set(0,0,1.6);const dn=frames(60*2,()=>{P.pos.set(SX+1,h.pos.y-3.4,SZ);P.vel.set(0,0,1.6);return h.state==='lunge';});
  check(dn>=0,'under it, 3.4 m down: it drops on it ('+(dn/60).toFixed(2)+' s)');
  X.setClock(midnight);
  P.pos.set(SX+300,SH+6,SZ);hold();h.state='return';h.target=null;h.pos.set(SX,SH+3,SZ);h.home.set(SX,SH+9,SZ);h.perch=X.V3(1,0,0);h.waitT=0;let vmax=0;const up=frames(60*20,()=>{P.pos.set(SX+300,SH+6,SZ);hold();vmax=Math.max(vmax,h.vel.length());return h.state==='sit';});
  check(up>=0&&vmax<=X.HOOK.climb*1.15,'it climbs back up to its post at '+vmax.toFixed(2)+' m/s ('+(up/60).toFixed(0)+' s; HOOK.climb '+X.HOOK.climb+')');
  // v11.512: and now among real rock, on a real face of it, as its cell puts it there: a face as long as the hook is not to be had at the stage
  X.removeCreature(h);const [RX,RZ]=PL.rock;X.at(RX,RZ);const rk=X.chunkIJ(X.cellOf(RX),X.cellOf(RZ));h=X.spawn(rk,'hook',X.V3(RX,X.groundAt(RX,RZ)+4,RZ),Math.random,{ent:-1});h.soft=false;
  {const fp=X.V3(),fn=X.V3(),w=X.mulberry(5);for(let q=0,ok=false;q<40&&!ok;q++){const it=X.perchFind(rk,rk.x0+20+w()*80,rk.z0+20+w()*80,fp,fn);let r;do r=it.next();while(!r.done);ok=r.value;if(ok)X.perchOn(h,fp,fn);}check(h.perch!==null,'among rock there is a face for it');}
  const h0=h.home.clone();h.hunger=0.9;h.cool=0;const mv=frames(60*(X.HOOK.give+15),()=>{P.pos.set(RX+300,h0.y,RZ);hold();return h.state==='return';});
  const fl=X.groundAt(h.home.x,h.home.z),over=h.home.y-fl,dd=Math.hypot(h.home.x-h0.x,h.home.z-h0.z);
  // v11.511: its post is a face of rock now, where there is one (perchSpot), and it lies on that: as far off as the legs of it want, and the rock is there
  const on=h.perch!==null,hi=X.HOOK.face[1]+2,lw=0.5,far=dd<=X.HOOK.step[1]+X.HOOK.far+0.01&&dd>=1-0.01;
  check(on&&mv>=0&&far&&over>=lw-0.01&&over<=hi+0.01,'hungry at night with nothing passing, after '+(mv/60).toFixed(0)+' s it climbs to another post '+dd.toFixed(0)+' m off, '+over.toFixed(1)+' m over the floor, '+(on?'on a face of rock':'in the open'));
  const at=k=>X.V3().copy(h.home).addScaledVector(h.perch,k),hit=(p,r)=>X.groundAt(p.x,p.z)+r>p.y||X.solidPush(p,r,null,rk,true,true),face=()=>{let k=0;while(k<1.5&&!hit(at(-k),0.05))k+=0.05;return k;};
  {const k=on?face():9;check(k>=0.15&&k<=X.HOOK.off+0.25,'its middle '+k.toFixed(2)+' m off the rock it lies on');}
  // v11.512 (the person, 2 Jan 2027: "Hanging hingeshells are still floating in the middle of nowhere"): with nothing to hold it does not hang. Put in open water, it goes down to the floor and waits there, or finds a face
  clearAll();{const o=X.spawn(ch,'hook',X.V3(SX,SH+9,SZ),Math.random,{ent:-1});o.home.copy(o.pos);o.state='sit';o.hunger=0;frames(60*14,()=>{P.pos.set(SX+60,SH+6,SZ);hold();return false;});const up=o.pos.y-X.floorAt(o.pos.x,o.pos.z,o.pos.y);
    check(o.perch!==null||up<X.bodyClear(o.def)+0.4,'with nothing to hold it does not hang: 14 s on it is '+up.toFixed(1)+' m over the floor'+(o.perch!==null?', on a face':''));}
  X.removeCreature(h);}

// v11.511: a coat the place's water shifts goes toward that water's colour the short way round the wheel: the hook's violet grey went to rust by way of green, on the rock it hides on
{const gap=(a,b)=>Math.abs(((b-a)%360+540)%360-180),bad=[];let n=0;for(const k in X.SPECS){const sp=X.SPECS[k],p=typeof sp.coat==='string'?X.PAL[sp.coat]:sp.coat;if(!p)continue;
  for(const q of X.COAT_CHEM_KEYS[sp.clade]||[])if(Array.isArray(p[q]))for(const [cls,to] of [['rust',14],['lime',40],['mn',30]]){const a=X.rgb2hsl(p[q]),b=X.rgb2hsl(X.coatChem(p,cls,sp.clade)[q]);if(a[1]<0.01||b[1]<0.01)continue;n++;if(gap(a[0],b[0])+gap(b[0],to)>gap(a[0],to)+1)bad.push(k+'.'+q+' '+cls+' '+a[0].toFixed(0)+' to '+b[0].toFixed(0));}}
  check(n>300&&!bad.length,'no coat takes a colour that is neither its own nor its water\'s ('+n+' asked'+(bad.length?'; '+bad.slice(0,4).join(', '):'')+')');}

// ---- 6. the scuttles at low water ----
console.log('the flats');
{let low=-1,high=-1;for(let h=midnight-15;h<midnight+15;h+=0.05){X.setClock(h);if(X.CK.night<0.9)continue;if(low<0&&X.CK.hi<0.1)low=h;if(high<0&&X.CK.hi>0.9)high=h;}
  check(low>=0&&high>=0,'a low and a high water at night');X.setClock(low);const T0=X.TIDE;
  let fx=0,fz=0;const LG=PL.flats;for(let r=0;r<3000&&!fx;r+=20)for(let a=0;a<48;a++){const x=LG[0]+Math.cos(a/48*Math.PI*2)*r,z=LG[1]+Math.sin(a/48*Math.PI*2)*r,h=X.groundAt(x,z);if(h<T0-1.5&&h>T0-4){let wet=false;for(let b=0;b<8&&!wet;b++){const g=X.groundAt(x+Math.cos(b*0.785)*30,z+Math.sin(b*0.785)*30);if(g>T0+0.5&&g<T0+2)wet=true;}if(wet){fx=x;fz=z;break;}}}
  check(!!fx,'a shore at low water: 1.5–4 m under the low tide\'s line, the wet sand within 30 m ('+fx.toFixed(0)+', '+fz.toFixed(0)+')');
  if(fx){X.at(fx,fz);clearAll();const sch=X.chunkIJ(X.cellOf(fx),X.cellOf(fz));
    const sc=X.spawn(sch,'scuttle',X.V3(fx,X.groundAt(fx,fz)+0.6,fz),Math.random,{ent:-1});sc.home.copy(sc.pos);sc.hunger=0;
    X.setClock(low);let n=0,ok=0;for(let i=0;i<40;i++){X.setWander(sc);n++;const g=X.groundAt(sc.wander.x,sc.wander.z);if(g>=X.TIDE+X.TIDEW.band[0]-0.01&&g<=X.TIDE+X.TIDEW.band[1]+0.01)ok++;}
    check(ok>=30,'at low water ('+X.TIDE.toFixed(1)+' m) '+ok+' of '+n+' of its wanders are on the wet sand just above the waterline');
    X.setClock(high);let ok2=0;for(let i=0;i<40;i++){X.setWander(sc);const g=X.groundAt(sc.wander.x,sc.wander.z);if(g>=X.TIDE+X.TIDEW.band[0])ok2++;}
    check(ok2===0,'at high water ('+X.TIDE.toFixed(1)+' m) none ('+ok2+')');
    let sub0=1;const outs=[],WALK=130/D.scuttle.speed; /* as long as it takes it to walk 130 m: 90 s for the old one, which went half as fast again on longer legs (v11.511) */for(let sd=1;sd<=6;sd++){Math.random=X.mulberry(sd);X.simSeed(sd); // v11.506: six times, each on a stream of its own, and half of them at the least: in 90 s it is out in six draws of ten, in the version before too, and the one draw this took went by what had been built ahead of it
      X.setClock(low);sc.state='wander';sc.wanderT=0;sc.pos.set(fx,X.groundAt(fx,fz)+0.6,fz);sc.vel.set(0,0,0);P.pos.set(fx+60,-6,fz);hold();frames(2,()=>{P.pos.set(fx+60,-6,fz);hold();});sub0=Math.min(sub0,sc.sub);let out=-1;frames(60*WALK,i=>{P.pos.set(fx+60,-6,fz);hold();if(sc.sub<0.5&&out<0)out=i/60;return out>=0;});outs.push(out);}
    const got=outs.filter(o=>o>=0).length;check(sub0>0.9&&got>=3,'and walks up out of the water onto them in '+got+' of '+outs.length+' tries of '+WALK.toFixed(0)+' s (in it to start: '+sub0.toFixed(2)+'; out at '+outs.map(o=>o>=0?o.toFixed(0):'not').join(', ')+' s)');
    X.removeCreature(sc);}}

// ---- 7. what they hunt does not get away ----
// The person, 1 January 2027, of the plated ones, which are slower than the old bodies were: "The slower hunting sounds perfect ... As long as the prey can't get away, we're good." Each hunter and a prey of its own, 10 to 15 m
// apart in open water, both as they are in the sea; sixteen starts, each on a stream of its own, a minute to each. All but one of these were sixteen of sixteen with the old bodies: a sickle had the grazer in 11, and hung there with the other five, its blade in beside all that mattered (combat.js biteOn). Without HINGE.gain the hose let three darters of
// sixteen go that it was coming up on; with the whips swung a hand's breadth over what they were swung at, the lash lost one flicker and missed 49 times.
// You are 45 m off: on the low tier that is further than a lash's whips are moved, and it had half of them till they went by their table there (weapons.js whipsFar).
console.log('what they hunt');
{const [OX,OZ]=PL.arena,OY=-14,N=16;X.setClock(4);X.at(OX,OZ);P.pos.set(OX,OY,OZ);frames(20,()=>{P.pos.set(OX,OY,OZ);hold();});
  const mk=(k,x,y,z,sd)=>{const c=X.spawn(X.chunkIJ(X.cellOf(OX),X.cellOf(OZ)),k,X.V3(x,y,z),X.mulberry(sd),{ent:-1});c.soft=false;c.moultT=0;c.juv=0;c.home.copy(c.pos);return c;};
  const band=(q,at)=>{q.school={members:[q],target:at,pos:q.pos.clone(),home:q.pos.clone(),t:50,threat:null,scanT:0,awake:1,rest:false,by:null,chunk:q.chunk};X.schools.push(q.school);};
  let lost=0,all=0;
  for(const [hk,prey] of [['hose',['darter','flicker']],['hood',['rasp','darter','scuttle']],['lash',['darter','flicker','needle']],['sickle',['needle','grazer']],['ram',['darter','flicker']],['relict',['picker']]])for(const k of prey){const rng=X.mulberry(77),L=[];
    for(let n=0;n<N;n++){clearAll();Math.random=X.mulberry(900+n);X.simSeed(900+n);const a=rng()*6.283,d=10+rng()*5,q=mk(k,OX,OY,OZ,7+n),h=mk(hk,OX+Math.cos(a)*d,OY+(rng()-0.5)*3,OZ+Math.sin(a)*d,50+n);
      h.g.quaternion.setFromAxisAngle(X.V3(0,1,0),Math.atan2(OX-h.pos.x,OZ-h.pos.z));if(D[k].role==='boid')band(q,X.V3(OX,OY,OZ+30));
      const i=frames(60*60,i=>{h.hunger=1;h.stam=Math.max(h.stam||0,0.5);P.pos.set(OX+45,OY+6,OZ);hold();if(h.state!=='chase'&&h.state!=='strike'&&i%30===29){h.state='chase';h.target=q;h.cool=0;}return !q.alive;});if(i>=0)L.push(i/60);}
    all+=N;lost+=N-L.length;L.sort((a,b)=>a-b);check(L.length>=N-1,'a '+hk+' has the '+k+' in '+L.length+' of '+N+' (half of them by '+(L.length?L[L.length>>1].toFixed(1):'-')+' s)');}
  check(lost<=2,'of them all '+(all-lost)+' of '+all);clearAll();}

// ---- 8. and what goes by the two that hunt from a place ----
// The same of the trap in its sand and the hook flat to its rock: what they want to eat goes to and fro past them for a minute, 9 m off on one side to 9 m off on the other, close by one way and another, and is its own master
// once it has seen them. Sixteen starts each, and three times that for the hook, on streams of their own, round the hours of one day. Of 96 such starts the old trap had 88 needles and no flicker (fish saw it from five metres off, in its sand or not), the old hook
// 43 needles; 96, 61 and 69 now,
// for the place hides them (creatures_ai.js inPlace). A darter that has seen either is as good as gone, and was.
console.log('from their place');
X.setT(0); // the draws are their own, whatever was asked before them
for(const [hk,k,band,N,want] of [['trap','needle',1,16,15],['trap','flicker',12,16,5],['hook','needle',1,48,28]]){const ROCK=hk==='hook',[CX,CZ]=ROCK?PL.rock:PL.arena,L=[],rng=X.mulberry(77),d=D[k];let on=0;X.at(CX,CZ);
  for(let n=0;n<N;n++){clearAll();Math.random=X.mulberry(900+n);X.simSeed(900+n);X.setClock(n/N*X.DAY_H);let ch=X.chunkIJ(X.cellOf(CX),X.cellOf(CZ)),x=CX+(rng()-0.5)*20,z=CZ+(rng()-0.5)*20,f=rng()*6.283;
    if(ROCK)for(let q=0;q<40;q++){x=ch.x0+20+rng()*80;z=ch.z0+20+rng()*80;if(X.groundAt(x,z)<-9)break;}
    const h=X.spawn(ch,hk,X.V3(x,X.groundAt(x,z)+(ROCK?6:X.bodyClear(D[hk])),z),X.mulberry(50+n),{ent:-1});h.soft=false;h.moultT=0;h.juv=0;
    if(ROCK){const fp=X.V3(),fn=X.V3(),it=X.perchFind(ch,h.pos.x,h.pos.z,fp,fn);let r;do r=it.next();while(!r.done);if(r.value)X.perchOn(h,fp,fn);if(h.perch){on++;f=Math.atan2(h.perch.z,h.perch.x);}x=h.pos.x;z=h.pos.z;}else h.g.rotation.y=f;h.home.copy(h.pos);h.state='sit';const g=X.groundAt(x,z);
    // a way past: for one on a face, along the face and in front of it
    const way=()=>{const a=ROCK?f+Math.PI/2+(rng()-0.5)*0.8:rng()*6.283,o=ROCK?0.8+rng()*3.5:(rng()-0.5)*3,y=ROCK?1+rng()*10:0.4+rng()*2.6,s=rng()<0.5?9:-9,ux=Math.cos(a)*s,uz=Math.sin(a)*s,bx=ROCK?Math.cos(f)*o:-uz/9*o,bz=ROCK?Math.sin(f)*o:ux/9*o;
      return [-1,1].map(e=>{const X0=x+bx+ux*e,Z0=z+bz+uz*e;return X.V3(X0,Math.min(-1.5,Math.max(g+y,X.groundAt(X0,Z0)+0.5)),Z0);});};
    let w=way();const all=[];for(let e=0;e<band;e++){const c=X.spawn(ch,k,X.V3(w[0].x+(e?rng()-0.5:0)*2.4,w[0].y+(e?rng()-0.5:0)*1.2,w[0].z+(e?rng()-0.5:0)*2.4),X.mulberry(7+n*7+e),{ent:-1});c.soft=false;c.moultT=0;c.juv=0;all.push(c);}const q=all[0];
    if(d.role==='boid'){const s={members:all.slice(),target:w[1].clone(),pos:q.pos.clone(),home:q.pos.clone(),t:50,threat:null,scanT:0,awake:1,rest:false,by:null,chunk:ch};for(const c of all)c.school=s;X.schools.push(s);}
    const i=frames(60*60,i=>{X.updateWounds(dt);h.hunger=1;h.stam=1;P.pos.set(x+45,-6,z);hold(); /* the wounds' step too: what it holds it eats there (combat.js) */if(Math.hypot(q.pos.x-w[1].x,q.pos.z-w[1].z)<2.5||i%900===899){w=way();if(q.pos.distanceTo(w[0])>q.pos.distanceTo(w[1]))w.reverse();}
      for(const c of all){c.hunger=0;if(c.school){c.school.target.copy(w[1]);c.school.t=50;c.school.home.copy(w[1]);c.home.copy(w[1]);}else if(c.state==='wander'||c.state==='rest'){c.state='wander';c.sink=1;c.st.soft=undefined;c.wander.copy(w[1]);c.wanderT=5;c.home.copy(w[1]);}}
      return all.some(c=>!c.alive);});if(i>=0)L.push(i/60);}
  L.sort((a,b)=>a-b);check(L.length>=want&&(!ROCK||on>=N-2),'a '+hk+' has '+(band>1?'one of '+band+' '+k+'s':'the '+k)+' that go by it in '+L.length+' of '+N+' (half of them by '+(L.length?L[L.length>>1].toFixed(1):'-')+' s)'+(ROCK?', '+on+' of them on a face of rock':''));}
clearAll();

try{fs.unlinkSync(tmp);}catch(e){}
console.log(fails?'hingeshells: '+fails+' FAILED':'hingeshells: ok');process.exit(fails?1:0);
