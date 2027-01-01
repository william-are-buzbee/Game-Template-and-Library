// test/ringmouths.js — the ringmouths' pass (v11.230; BEHAVIOUR.md §4). The plumb's night: at its wall cell, hungry at a moonless midnight with nothing
// under it, it leaves its post to forage (PLUMB) — away from its station, never under its shell's floor, leaning into its way — goes up a carcass's scent
// to eat at it, and at noon goes home to its wall; the trim (an old giant keeps to its day depth while a young one rises with the layer); the quill's
// stand (one phase; down into the stalks and still when the player comes close, striking nothing); the arrows' pack (an idle packmate joins a hunt and
// comes in from its own side) and their ink (held, a cloud: unseen, the holder slipping, the arrow off); the lurker giving up a post where nothing
// passes. v11.230.1: every plumb roams the night just under the surface, fed or not, climbing as it goes across; by day the hangers roam round
// their posts (a stand together); the wider ranges' rows. The whole bundle against the stub, as test/plumb.js. `node test/ringmouths.js`.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__rm={CK,clockTick,PLUMB,QUILL,ROAM,hangGo,STATION,plumbWait,stOf,setWander,weedAt,PACK,INK,LURK,HANG,REST,DEFS,SPAWN,CELL,HALF,NCELL,FI,sample,envW,gridRise,stationW,ecoId,ecoCap,POP,trimOf,phaseOf,plumbY,sightOf,currentAt,'
  +'updatePlayer,finishPlayer,get bodies(){return bodies;},get mode(){return mode;},spawn,removeCreature,creatures,schools,makeSchool,placeKind,loadChunkNow,chunkIJ,cellOf,groundAt,player,choose,faceQ,V3,mulberry,kill,holds,startHold,releaseHold,updateCreatures,updateSchools,'
  +'at(x,z){player.pos.set(x,-30,z);cellsAround();},get t(){return t;},setT(v){t=v;},setClock(h){clockH=h;TIDE=tideAt(h);clockTick();}};';
const tmp=path.join(require('os').tmpdir(),'tethys_ringmouths_'+process.pid+'.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';
require('./stub.js');require(tmp);fs.unlinkSync(tmp);
const X=global.__rm;let fails=0;
Math.random=X.mulberry(41);
function check(ok,msg){if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);}
const dt=1/60,P=X.player,D=X.DEFS;
function frames(n,each){for(let i=0;i<n;i++){X.setT(X.t+dt);if(X.mode==='play')X.updatePlayer(dt);X.updateSchools(dt);X.updateCreatures(dt);if(X.mode==='play')X.finishPlayer(dt,X.bodies);if(each&&each(i))return i;}return -1;} // the game's creature path, the player's own step in it (its shapes for the contact), as test/plumb.js's
const hold=()=>{P.vel.set(0,0,0);};
let noon=0,hi=-2,dark=-1;for(let h=0;h<600;h+=0.05){X.setClock(h);if(h<30&&X.CK.sun>hi){hi=X.CK.sun;noon=h;}if(dark<0&&X.CK.night>0.99&&X.CK.moonK<0.002)dark=h;}
X.choose(1);Math.random=X.mulberry(41);P.dead=false; /* v11.269: the test's stream again after choose(), whose audio start drew from it — the noise buffers drew millions (their own stream since, audio.js auRng), so every body the test builds after came from wherever they left it */P.pos.set(1e4,-30,1e4);

// ---- 1. the plumb's night: a wall cell (test/plumb.js's search), a plumb placed at its station ----
console.log('the plumb\'s night');
const E=X.SPAWN[X.SPAWN.findIndex(e=>e.kind==='plumb')];
const cellW=(i,j)=>{const x0=i*X.CELL-X.HALF,z0=j*X.CELL-X.HALF,hs=[],fs2=[];for(let b=0;b<6;b++)for(let a=0;a<6;a++){const s=X.sample(x0+(a+0.5)/6*X.CELL,z0+(b+0.5)/6*X.CELL);hs.push(s.h);fs2.push(s.f);}
  let w=0;for(let n=0;n<36;n++){const r=X.gridRise(hs,6,n);let tt=X.envW(E.env,hs[n],0,fs2[n]);if(tt>0)tt*=X.stationW(D.plumb.station,hs[n],r,X.CELL/6,fs2[n],D.plumb.deepY);w+=tt;}return w;};
// v11.398: and its station at least 30 m down, or there is no climb to watch (the nearest wall on m168's new coast hangs its plumb at -15); and the cells round it, for it forages out of its own, where there is no current with no cell to read it from
let Pl=null,ch=null;const stand=(i,j)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)X.loadChunkNow(i+a,j+b);ch=X.chunkIJ(i,j);for(const c of X.creatures.slice())X.removeCreature(c);const g=X.placeKind(ch,E,1,X.mulberry(5),{ent:-1});let r=g.next();while(!r.done)r=g.next();Pl=X.creatures.find(c=>c.kind==='plumb')||null;return !!Pl&&Pl.pos.y<-100;}; // v11.NNN: at least 100 m down (30 to then): a plumb of 13 m hangs by lower walls than one of 20, and the first found is now in the shallows, where there is no climb
let wall=null;const c0=X.cellOf(0);for(let r=1;r<40&&!wall;r++)for(let a=0;a<r*8&&!wall;a++){const ang=a/(r*8)*Math.PI*2,i=c0+Math.round(Math.cos(ang)*r),j=c0+Math.round(Math.sin(ang)*r);if(i<0||j<0||i>=X.NCELL||j>=X.NCELL)continue;if(cellW(i,j)>2&&stand(i,j))wall={i,j};}
check(!!Pl,'a plumb at a wall cell'+(wall?' ('+wall.i+', '+wall.j+')':''));
if(Pl){const away=()=>{P.pos.set(Pl.pos.x+300,-30,Pl.pos.z);hold();};away();X.setClock(dark);Pl.hunger=0.7;Pl.cool=0;Pl.scanT=0;
  const st0=Pl.home.clone();const k=frames(60*30,()=>{away();return Pl.state==='forage';});
  check(k>=0&&k/60>X.plumbWait(Pl)-1,'hungry at a moonless midnight, nothing under it, it waits '+(k/60).toFixed(1)+' s at its post (its own wait '+X.plumbWait(Pl).toFixed(1)+') and leaves it to forage');
  let far=0,lo=1e9,lean=0,n=0;frames(60*60,()=>{away();far=Math.max(far,Math.hypot(Pl.pos.x-st0.x,Pl.pos.z-st0.z));lo=Math.min(lo,Pl.pos.y);if(Pl.vel.length()>0.2){n++;const z=X.V3(0,0,1).applyQuaternion(Pl.g.quaternion);if(z.x*Pl.vel.x+z.z*Pl.vel.z>0)lean++;}});
  check(Pl.state==='forage'&&far>15&&far<X.PLUMB.range+20,'it forages off the wall: '+far.toFixed(0)+' m from its station at the most in a minute ('+Pl.state+')');
  check(lo>=-450,'and never under its shell\'s floor (its lowest '+lo.toFixed(0)+')');
  check(n>0&&lean>n*0.7,'leaning into its way ('+(100*lean/Math.max(1,n)).toFixed(0)+'% of its moving frames)');
  // carrion up its scent: a grazer's carcass on the floor down the current of it, within its nose
  const cu=X.currentAt(Pl.pos.x,Pl.pos.z,Pl.pos.y,X.V3()),cl=Math.hypot(cu.x,cu.z)||1;let cx=Pl.pos.x-cu.x/cl*60,cz=Pl.pos.z-cu.z/cl*60; // up the current of it: the scent comes down to it
  if(X.groundAt(cx,cz)<-445||X.groundAt(cx,cz)>-20){cx=Pl.pos.x+20;cz=Pl.pos.z;}
  const gz=X.spawn(ch,'grazer',X.V3(cx,X.groundAt(cx,cz)+1,cz),Math.random,{ent:-1});X.kill(gz,null);const f0=gz.flesh;Pl.scavT=0;
  const at=frames(60*240,()=>{away();return Pl.state==='feed'&&gz.flesh<f0*0.99;});
  check(at>=0,'it smells a carcass 60 m up the current and goes to eat at it ('+(at>=0?(at/60).toFixed(0)+' s':'not reached: '+Pl.state+', '+Pl.pos.distanceTo(gz.pos).toFixed(0)+' m off')+')');
  X.setClock(noon);const back=frames(60*240,()=>{away();return Pl.state==='sit'&&Math.hypot(Pl.pos.x-st0.x,Pl.pos.z-st0.z)<3;});
  check(back>=0,'at noon it is home at its wall ('+(back>=0?(back/60).toFixed(0)+' s':'not: '+Pl.state)+')');
  // the trim: an old giant keeps to its day depth
  X.setClock(dark);const fl=X.groundAt(st0.x,st0.z),yY=(Pl.k=1,X.plumbY(D.plumb,fl,Pl)),yO=(Pl.k=1.5,X.plumbY(D.plumb,fl,Pl));X.setClock(noon);const yD=(Pl.k=1,X.plumbY(D.plumb,fl,Pl));Pl.k=1;
  const top=-(D.plumb.size*X.HANG.above+X.HANG.surf);
  check(yY<=top+1e-6&&yY>=top-X.PLUMB.surf-1e-6&&Math.abs(yO-yD)<1,'at night a typical plumb\'s station rises to just under the surface ('+yD.toFixed(0)+' → '+yY.toFixed(1)+', its shell\'s top '+(-(yY+D.plumb.size*X.HANG.above)).toFixed(1)+' m under), an old one\'s (size factor 1.5) stays at its day depth ('+yO.toFixed(0)+')');
  check(X.trimOf({k:1})===1&&X.trimOf({k:1.5})===0,'the trim: all of the layer at 1, none at 1.5');}

// ---- 1b. v11.230.1: every plumb roams the night just under the surface, fed or not; by day it roams round its post ----
console.log('the plumb\'s roam');
if(Pl){for(const c of X.creatures.slice())X.removeCreature(c);const g=X.placeKind(ch,E,1,X.mulberry(6),{ent:-1});let r=g.next();while(!r.done)r=g.next();Pl=X.creatures.find(c=>c.kind==='plumb');}
if(Pl){const away=()=>{P.pos.set(Pl.pos.x+300,-30,Pl.pos.z);hold();};away();const post=Pl.post,dd=Pl.def,top=-(dd.size*X.HANG.above+X.HANG.surf);
  check(!!post&&Math.hypot(post.x-Pl.home.x,post.z-Pl.home.z)<0.01,'placed at its station, its post is there');
  X.setClock(dark);Pl.hunger=0;Pl.cool=0;Pl.scanT=0;const k=frames(60*40,()=>{away();return Pl.state==='forage';});
  check(k>=0,'fed (hunger 0) at a moonless midnight it leaves its station all the same ('+(k/60).toFixed(1)+' s)');
  const y0=Pl.pos.y;let n=0,lat=0,path=0;const q=X.V3().copy(Pl.pos);
  const up=frames(60*600,()=>{away();Pl.hunger=0;path+=Math.hypot(Pl.pos.x-q.x,Pl.pos.z-q.z);q.copy(Pl.pos);if(Pl.vel.y>0.3){n++;if(Math.hypot(Pl.vel.x,Pl.vel.z)>0.2)lat++;}return Pl.pos.y>top-X.PLUMB.surf-0.5;});
  check(up>=0,'it climbs from '+y0.toFixed(0)+' to just under the surface ('+Pl.pos.y.toFixed(1)+', its shell\'s top '+(-(Pl.pos.y+dd.size*X.HANG.above)).toFixed(1)+' m under) in '+(up/60).toFixed(0)+' s');
  check(n>0&&lat>n*0.8,'moving across as it climbs (the climb a slant, not a lift: '+(100*lat/Math.max(1,n)).toFixed(0)+'% of its climbing frames, '+path.toFixed(0)+' m across)');
  let lo=0,hi=-1e9,far=0;frames(60*120,()=>{away();Pl.hunger=0;lo=Math.min(lo,Pl.pos.y);hi=Math.max(hi,Pl.pos.y);far=Math.max(far,Math.hypot(Pl.pos.x-post.x,Pl.pos.z-post.z));});
  check(Pl.state==='forage'&&hi<=top+0.3&&lo>top-X.PLUMB.surf-3,'and roams there two minutes, fed, taking nothing ('+lo.toFixed(1)+' to '+hi.toFixed(1)+'; '+far.toFixed(0)+' m from its post at most; '+Pl.state+')');
  X.setClock(noon);const back=frames(60*600,()=>{away();return Pl.state==='sit'&&Math.abs(Pl.pos.y-Pl.home.y)<1;});
  check(back>=0,'at noon it is back at its station, down at its day depth ('+(back>=0?(back/60).toFixed(0)+' s, '+Pl.pos.y.toFixed(0):'not: '+Pl.state)+')');
  const ev=X.ROAM.hang.every;X.ROAM.hang.every=1;Pl.scanT=0;const h0=Pl.home.clone();const rk=frames(60*20,()=>{away();return Pl.state==='roam';});
  const gl=Pl.goal,gd=gl?Math.hypot(gl.x-h0.x,gl.z-h0.z):0,gp=gl?Math.hypot(gl.x-post.x,gl.z-post.z):1e9,gch=gl?X.chunkIJ(X.cellOf(gl.x),X.cellOf(gl.z)):null;
  check(rk>=0&&gd>=X.ROAM.hang.step[0]-0.01&&gd<=X.ROAM.hang.step[1]+0.01&&gp<=X.ROAM.hang.leash,'by day, a roam\'s chance taken, it makes for a new station '+gd.toFixed(0)+' m off ('+gp.toFixed(0)+' m from its post)');
  check(!!gch&&X.sample(gl.x,gl.z).f[X.FI.flow]<=X.STATION.lee.hi,'in still water');
  X.ROAM.hang.every=1e12;let ln=0,lm=0;const at=frames(60*300,()=>{away();if(Pl.vel.length()>0.1){lm++;const z=X.V3(0,0,1).applyQuaternion(Pl.g.quaternion);if(z.x*Pl.vel.x+z.z*Pl.vel.z>0)ln++;}return Pl.state==='sit';});
  check(at>=0&&Math.hypot(Pl.home.x-gl.x,Pl.home.z-gl.z)<0.01,'jets there ('+(at/60).toFixed(0)+' s) and sits: its station now');
  check(lm>0&&ln>lm*0.7,'leaning into its way ('+(100*ln/Math.max(1,lm)).toFixed(0)+'%)');
  X.ROAM.hang.every=5;let worst=0;frames(60*600,()=>{away();worst=Math.max(worst,Math.hypot(Pl.pos.x-post.x,Pl.pos.z-post.z));});
  check(worst<X.ROAM.hang.leash+X.HANG.drift[0]+3,'roaming every 5 s on the mean for ten minutes, never past its leash of its post ('+worst.toFixed(0)+' m at most)');
  // v11.245: into a current it makes its jet good over the ground (to v11.244 at most 1.2 × its jet through the water: a day's roam at 0.35 m/s stalled in the
  // 0.3–0.56 m/s the tide runs at the walls), and held where it is — against a solid, as the walls' colliders held it — it gives the roam up there
  {X.ROAM.hang.every=1e12;const jet=X.ROAM.hang.jet,g=X.V3(Pl.pos.x+20,Pl.pos.y,Pl.pos.z),cur0=Pl.cur,car0=Pl.carried;Pl.cur=X.V3(-0.75,0,0);Pl.carried=true;Pl.vel.set(0,0,0);let gx=0;
    for(let i=0;i<60*6;i++){X.hangGo(Pl,g,jet,dt);if(i>=60*4)gx+=(Pl.vel.x+Pl.cur.x)*dt;}Pl.cur=cur0;Pl.carried=car0;
    check(gx/2>=jet*0.9,'into a 0.75 m/s current it makes its '+jet+' m/s jet good over the ground ('+(gx/2).toFixed(2)+' m/s)');
    Pl.state='sit';Pl.cool=1e9;X.ROAM.hang.every=1;Pl.scanT=0;const r0=frames(60*20,()=>{away();return Pl.state==='roam';});X.ROAM.hang.every=1e12;const gl2=Pl.goal.clone(),at=Pl.pos.clone(),dv=at.clone().sub(gl2);dv.y=0;if(dv.length()<8){dv.setLength(8);at.set(gl2.x+dv.x,at.y,gl2.z+dv.z);} // v11.309: held 8 m or more off its goal, so the stall is a stall whatever goal the stream drew (one 4 m off failed the 5 m test when derive stopped drawing on the world's stream)
    const st=frames(60*30,()=>{away();Pl.pos.copy(at);Pl.vel.set(0,0,0);return Pl.state!=='roam';});
    check(r0>=0&&st>=0&&Math.abs(st/60-X.ROAM.stall[0])<0.5&&Pl.state==='sit'&&Math.hypot(Pl.home.x-at.x,Pl.home.z-at.z)<0.01&&Math.hypot(gl2.x-at.x,gl2.z-at.z)>5,
      'held where it is, it gives its roam up in '+(st/60).toFixed(1)+' s and hangs there: its station now ('+Pl.state+')');Pl.cool=0;}
  X.ROAM.hang.every=ev;X.removeCreature(Pl);}

// ---- 2. the quill's stand (a stalk forest: test/places.js weed) ----
console.log('the quill\'s stand');
for(const c of X.creatures.slice())X.removeCreature(c);X.schools.length=0;const WD=require('./places.js').weed;X.at(WD[0],WD[1]);let wx=null;
for(let r=0;r<200&&!wx;r+=10)for(let a=0;a<16&&!wx;a++){const x=WD[0]+Math.cos(a*0.39)*r,z=WD[1]+Math.sin(a*0.39)*r,h=X.groundAt(x,z);if(h<-25&&h>-50)wx=[x,z];}
check(!!wx,'a place in the weed\'s depths near ('+WD+')');
if(wx){X.setClock(noon);const wch=X.chunkIJ(X.cellOf(wx[0]),X.cellOf(wx[1])),bx=Math.floor(wx[0]/6)*6+3,bz=Math.floor(wx[1]/6)*6+3,fl=X.groundAt(bx,bz);
  const evS=X.ROAM.stand.every;X.ROAM.stand.every=1e12;const post=X.V3(bx,fl,bz); // no roaming while the stand's fright is tested; its post shared, as placeKind gives a stand
  const q=[0,1,2].map(i=>{const c=X.spawn(wch,'quill',X.V3(bx+(i-1)*1.2,fl+8,bz),Math.random,{ent:-1});c.state='sit';c.t0=10+i*30.3;c.home.copy(c.pos);c.home.y=X.plumbY(D.quill,fl,c);c.hunger=0;c.cool=1e9;c.post=post;return c;});
  check(X.phaseOf(q[0])===X.phaseOf(q[1])&&X.phaseOf(q[1])===X.phaseOf(q[2])&&X.phaseOf(q[0])!==q[0].t0,'three quills of a stand share one phase (they sway and drift as one)');
  P.pos.set(bx+60,fl+6,bz);hold();frames(60*8,()=>{P.pos.set(bx+60,fl+6,bz);hold();});const y0=q.map(c=>c.pos.y);
  const m0=q[1].pos.clone(),hid=frames(60*12,()=>{P.pos.set(m0.x+3,m0.y,m0.z);P.vel.set(1.6,0,0);}); /* 3 m from where the middle one hangs by now (v11.449: it was from where it was put, and they drift: 3.99 m on a sight of 4.00): in the weed the player is covered, and a quill's eyes see it there within ~4 m (the senses) */const dy=q.map((c,i)=>y0[i]-c.pos.y);
  check(q.every(c=>c.waitT>0)&&dy.every(v=>v>1.5),'the player swimming 3 m off: the stand slips down into the stalks ('+dy.map(v=>v.toFixed(1)).join(', ')+' m down)');
  q[0].hunger=1;q[0].cool=0;const dit=X.makeSchool(wch,'darter',X.V3(q[0].pos.x,q[0].pos.y-3,q[0].pos.z),1,Math.random,{ent:-1});while(!dit.next().done);const dsc=X.schools[X.schools.length-1];dsc.t=1e9;dsc.scanT=1e9;const dr=dsc.members[0];
  const lg=frames(60*1,()=>{P.pos.set(bx+3,fl+6,bz);P.vel.set(1.6,0,0);dr.pos.set(q[0].pos.x,q[0].pos.y-3,q[0].pos.z);return q[0].state==='lunge';});
  check(lg<0,'and, hiding, takes nothing (a darter 3 m under one, starving)');X.removeCreature(dr);X.schools.length=0;
  // v11.230.1: by day a stand roams, together
  P.pos.set(bx+80,fl+6,bz);hold();for(const c of q){c.waitT=0;c.hunger=0;c.cool=1e9;c.state='sit';}const off=q.map(c=>[c.home.x-q[0].home.x,c.home.z-q[0].home.z]);
  X.ROAM.stand.every=1;const rk=frames(60*20,()=>{P.pos.set(bx+80,fl+6,bz);hold();return q.some(c=>c.state==='roam');});X.ROAM.stand.every=1e12;
  const lead=q.find(c=>c.state==='roam'),gs=q.map(c=>c.goal);
  check(rk>=0&&q.every(c=>c.state==='roam'),'by day one of the stand roams and its mates come with it ('+q.map(c=>c.state).join(', ')+')');
  check(rk>=0&&gs.every(g=>!!g)&&q.every((c,i)=>Math.hypot(gs[i].x-gs[0].x-off[i][0],gs[i].z-gs[0].z-off[i][1])<0.01),'each keeping its place in the stand');
  check(rk>=0&&!!lead&&X.weedAt(lead.goal.x,lead.goal.z)>0.2,'and the stand, of the weed, keeps to the stalks (cover '+(lead?X.weedAt(lead.goal.x,lead.goal.z).toFixed(2):'?')+')');
  const arr=frames(60*120,()=>{P.pos.set(bx+80,fl+6,bz);hold();return q.every(c=>c.state==='sit');});
  check(arr>=0,'all three there and sitting in '+(arr/60).toFixed(0)+' s');
  X.ROAM.stand.every=evS;for(const c of q)X.removeCreature(c);}

// ---- 2b. v11.230.1: the wider ranges — rows with their own stations (stOf), a quill alone past the weed, a plumb off the walls, a pack in the open water ----
console.log('the wider ranges');
{const rows=X.SPAWN.map((e,i)=>[e,i]),soloQ=rows.filter(([e])=>e.kind==='quill'&&!e.grp),openP=rows.find(([e])=>e.kind==='plumb'&&e.st),pel=rows.find(([e])=>e.kind==='arrow'&&e.mid);
  check(soloQ.length===2&&!!openP&&!!pel,'the new rows: two of quills alone, one of plumbs off the walls, one of a pelagic pack');
  const lee=soloQ.find(([e])=>e.st);check(!!lee&&X.stOf(lee[0])===lee[0].st&&X.stOf(X.SPAWN.find(e=>e.kind==='quill'))===D.quill.station,'a row\'s stations are its own when it names them (stOf), its kind\'s otherwise');
  const PLC=require('./places.js'),findCell=(ei,at)=>{const C=at||PLC.stage,ci=X.cellOf(C[0]),cj=X.cellOf(C[1]);for(let r=1;r<60;r++)for(let a=0;a<r*8;a++){const ang=a/(r*8)*Math.PI*2,i=ci+Math.round(Math.cos(ang)*r),j=cj+Math.round(Math.sin(ang)*r);if(i<0||j<0||i>=X.NCELL||j>=X.NCELL)continue;const c=X.ecoId(i,j);if(c<0)continue;X.ecoCap(c,null);if(X.POP.k[ei][c]>0.3)return {i,j};}return null;};
  const place=(e,ei,seed,at)=>{const cl=findCell(ei,at);if(!cl)return [];X.loadChunkNow(cl.i,cl.j);const wch=X.chunkIJ(cl.i,cl.j);const before=new Set(X.creatures);const g=X.placeKind(wch,e,e.grp||1,X.mulberry(seed),{ent:-1});let r=g.next();while(!r.done)r=g.next();return X.creatures.filter(c=>!before.has(c)&&c.kind===e.kind);};
  X.setClock(noon);
  if(lee){const got=place(lee[0],lee[1],11,PLC.alone),c=got[0]; // from m168's sheltered shallows (test/places.js `alone`; from the lee sand to v11.397: the nearest to that is 13.6 km off now)
    check(got.length===1&&!!c.post&&c.wallD===undefined&&c.state==='sit','a quill placed alone past the weed: one, at its post, no wall');
    if(c){const f=X.sample(c.home.x,c.home.z).f;check(f[X.FI.flow]<=X.STATION.lee.hi,'in still water (flow '+f[X.FI.flow].toFixed(2)+', the weed\'s cover there '+X.weedAt(c.home.x,c.home.z).toFixed(2)+')');}}
  if(openP){const got=place(openP[0],openP[1],12),c=got[0];
    check(got.length===1&&c.wallD===undefined&&!!c.post,'a plumb placed off the walls: no wall to lean from, a post');
    if(c){const f=X.sample(c.home.x,c.home.z).f,fl=X.groundAt(c.home.x,c.home.z);check(f[X.FI.flow]<=X.STATION.lee.hi&&c.pos.y>=Math.max(fl+D.plumb.clear,-450),'in still water, hung over a floor at '+fl.toFixed(0)+' ('+c.pos.y.toFixed(0)+')');}}
  if(pel){const got=pel?place(pel[0],pel[1],13):[];
    check(got.length===pel[0].grp&&got.every(c=>c.pel),'a pelagic pack of '+got.length+' placed, each marked so');
    let ok=got.length>0,worst=0;for(const c of got){const fl=X.groundAt(c.home.x,c.home.z);if(c.home.y<fl+9)ok=false;for(let k=0;k<20;k++){X.setWander(c);worst=Math.max(worst,Math.abs(c.wander.y-c.home.y));}}
    check(ok&&worst<=20.01,'in the water column, not on the floor, and its wanders keep to its depth (±'+worst.toFixed(1)+' m)');}
  for(const c of X.creatures.slice())X.removeCreature(c);}

// ---- 3. the arrows' pack and their ink ----
console.log('the arrows');
if(wx){X.setClock(dark);const wch=X.chunkIJ(X.cellOf(wx[0]),X.cellOf(wx[1])),fl=X.groundAt(wx[0],wx[1]),y=fl+8;P.pos.set(wx[0]+200,y,wx[1]);hold();
  const it=X.makeSchool(wch,'darter',X.V3(wx[0]+X.DEFS.arrow.detect+3,y,wx[1]),8,Math.random,{ent:-1});while(!it.next().done);const sc=X.schools[X.schools.length-1];sc.t=1e9;sc.scanT=1e9;sc.target.copy(sc.pos);
  const ar=[0,1,2].map(i=>{const c=X.spawn(wch,'arrow',X.V3(wx[0],y,wx[1]+(i-1)*4),Math.random,{ent:-1});c.hunger=i===0?1:0.6;c.cool=i===0?0:1e9;c.scanT=i===0?0:1e9;c.t0=i===2?80:20;c.home.copy(c.pos);return c;});
  const k=frames(60*3,()=>{P.pos.set(wx[0]+200,y,wx[1]);hold();if(ar[0].state==='chase')return true;for(const i of [1,2]){ar[i].pos.copy(ar[i].home);ar[i].vel.set(0,0,0);}return false;}); // v11.398: the mates held where they were set until it hunts, or one can have drifted past the 22 m a chase is dropped at
  check(k>=0&&ar[1].state==='chase'&&ar[2].state==='chase'&&ar[1].target===ar[0].target,'one arrow takes on a darter and its two packmates join it ('+ar.map(c=>c.state).join(', ')+')');
  let side=[0,0];frames(60*0.8,()=>{P.pos.set(wx[0]+200,y,wx[1]);hold();for(const i of [1,2]){const tg=ar[i].target;if(!tg)continue;const tx=tg.pos.x-ar[i].pos.x,tz=tg.pos.z-ar[i].pos.z,cr=tx*ar[i].vel.z-tz*ar[i].vel.x;side[i-1]+=Math.sign(cr);}});
  check(Math.sign(side[0])!==Math.sign(side[1])&&side[0]!==0&&side[1]!==0,'they come in from either side of the line (the flank: '+side.join(', ')+')');
  for(const c of ar)X.removeCreature(c);X.schools.length=0;
  // the ink: an eel chasing an arrow closes on it
  const a=X.spawn(wch,'arrow',X.V3(wx[0],y,wx[1]),Math.random,{ent:-1});a.hunger=0;a.scanT=1e9;a.cool=1e9;const e=X.spawn(wch,'eel',X.V3(wx[0]-9,y,wx[1]),Math.random,{ent:-1});e.hunger=1;e.state='chase';e.target=a;e.chaseT=0;
  const ki=frames(60*4,()=>{P.pos.set(wx[0]+200,y,wx[1]);hold();a.pos.set(wx[0],y,wx[1]);a.vel.set(0,0,0);return a.inkT>0;});
  check(ki>=0&&a.inkT>X.INK.cool-1&&e.pos.distanceTo(a.pos)<X.INK.near+1,'an eel closing on an arrow: the arrow inks ('+(ki/60).toFixed(1)+' s, the eel '+e.pos.distanceTo(a.pos).toFixed(1)+' m off)');
  check(X.sightOf(D.eel,y,a,3)===0,'in its cloud no eye sees it');
  check(a.state==='flee'&&a.dread===e,'and it jets off from the eel, which '+(e.target===a?'kept after it':'lost it (left it '+e.cool.toFixed(0)+' s)'));
  for(const c of [a,e])if(c.alive)X.removeCreature(c);}

// ---- 4. the lurker gives up a post where nothing passes ----
console.log('the lurker');
if(wx){X.setClock(dark);for(const c of X.creatures.slice())X.removeCreature(c);X.schools.length=0; /* the cell's own animals out: nothing passes this post */const wch=X.chunkIJ(X.cellOf(wx[0]),X.cellOf(wx[1])),fl=X.groundAt(wx[0],wx[1]);P.pos.set(wx[0]+200,fl+10,wx[1]);hold();
  const l=X.spawn(wch,'lurker',X.V3(wx[0],fl+1,wx[1]),Math.random,{ent:-1});l.state='sit';l.home.copy(l.pos);l.hunger=0.8;l.cool=0;const h0=l.home.clone();
  const k=frames(60*(X.LURK.give*2+15),()=>{ /* two goes at finding another (v11.455): here one in 33 finds none, and it waits its time again */P.pos.set(wx[0]+200,fl+10,wx[1]);hold();return l.state==='return';});
  check(k>=0&&l.home.distanceTo(h0)>1.5,'hungry at night with nothing passing, after '+(k/60).toFixed(0)+' s it leaves its post for another '+l.home.distanceTo(h0).toFixed(0)+' m off');
  const s2=frames(60*20,()=>{P.pos.set(wx[0]+200,fl+10,wx[1]);hold();return l.state==='sit';});check(s2>=0&&l.pos.distanceTo(l.home)<1,'and sits there');}

try{fs.unlinkSync(tmp);}catch(e){}
console.log(fails?'ringmouths: '+fails+' FAILED':'ringmouths: ok');process.exit(fails?1:0);
