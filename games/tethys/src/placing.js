// placing.js — where the animals of a cell are put as it loads, and the ledger's recruits after (v11.NNN: out of chunks.js, word for word, so that a change to where an animal stands does not touch the file that builds the ground).
// ---------- creatures per cell ----------
// a point in the cell where the envelope holds (weighted rejection); swimmers get proper water (floor under -5), not the surf
function chunkPoint(ch,rng,env,land){for(let k=0;k<40;k++){const x=ch.x0+rng()*CELL,z=ch.z0+rng()*CELL,h=ch.h(x,z);if(land?h<=0.5:h>=-5)continue;if(env&&rng()>=ch.w(env,x,z))continue;return V3(x,h,z);}return null;}
// the cell's mean tolerance for an envelope, over a 6x6 grid of points
// (v11.33: cellW is gone — ecology.js ecoCap does the same 6x6 mean over a cell and is the one the ledger uses.)
function openY(ch,p,rng,lo,hi){if(p.y<OXY.top)return -60-rng()*260; // over the deep the open water's hunters keep above the oxygen minimum (DEEP §2; the chemocline's -450 to v11.95)
  return clamp(p.y+lo+rng()*(hi-lo),p.y+4,-8);}
// v11.26: a cell spawns what the ledger holds for it (ecology.js ecoTake), placed by kind through placeKind — the same routine the
// ledger's recruits use (ecoTick), with off:true (out of the player's sight) and juv:true (born small). The sailers' fleets are the
// lee's and outside the ledger: drifters die of nothing.
function* spawnChunkCreatures(ch,rng){
  const c=ecoCellOf(ch);if(c<0)return;ecoCap(c,ch); // the ledger's cell (v11.105: its patch split if it was coarse)
  // the sailers' fleets: where the eddies keep drifters (the retention field, world.js leeW), on the water, over deep ground; one great sailer in three cells
  const cw=cellLee(ch);if(cw>0.3){const n=Math.round((1+3*cw)*Q.creatures);let g=rng()<0.35;
    for(let k=0;k<n+(g?1:0);k++){let p=null;for(let tr=0;tr<12&&!p;tr++){const x=ch.x0+rng()*CELL,z=ch.z0+rng()*CELL;if(leeW(x,z)>0.3&&ch.h(x,z)<-40)p=V3(x,0,z);}if(!p)break;
      const kind=g&&k===n?'greatsailer':'sailer',c=spawn(ch,kind,p,rng);c.g.rotation.y=rng()*TAU;yield;}}
  for(let ei=0;ei<SPAWN.length;ei++){const e=SPAWN[ei];if(POP.k[ei][c]<0.02)continue;const n=ecoTake(ei,c,rng);if(n>0){const placed=yield* placeKind(ch,e,n,rng,{ent:ei});POP.n[ei][c]=placed/Q.creatures;}} // the ledger holds what stood (a hook with no structure to hang in is not owed)
}
// a point for a kind in the cell, off the player's screen if asked (further than 110 m, or behind the camera and past 30): the
// recruits are never seen appearing
function kindPoint(ch,rng,e,off){for(let tr=0;tr<(off?8:1);tr++){const p=chunkPoint(ch,rng,e.env,!!e.land);if(!p)return null;if(!off||mode!=='play')return p;
  const dx=p.x-player.pos.x,dz=p.z-player.pos.z,d2=dx*dx+dz*dz;if(d2>110*110)return p;if(d2>30*30){T1.set(dx,0,dz);T2.set(0,0,-1).applyQuaternion(camera.quaternion);T2.y=0;if(T1.dot(T2)<0)return p;}}return null;}
// the best of a cell's points for a kind's stations (v11.223, creatures_defs.js STATION): an 8×8 grid jittered over the cell, each scored by the kind's
// envelope and its stations off the cell's own heights (the rise to a neighbour STATION_RUN m off in eight directions — the ledger's 6×6 points are as
// far apart), one drawn by its score squared. Writes the point (on the ground) into p and the wall's way (toward the higher ground) into dir; false
// when the cell has none
const STATION_RUN=CELL/6,ST_DIR=[[1,0],[-1,0],[0,1],[0,-1],[0.7071,0.7071],[0.7071,-0.7071],[-0.7071,0.7071],[-0.7071,-0.7071]],ST_W=new Float32Array(64),ST_X=new Float32Array(64),ST_Z=new Float32Array(64),ST_D=new Int8Array(64);
function stationPoint(ch,e,D,rng,p,dir,st){let tot=0; // st: the row's stations (stOf, v11.230.1)
  for(let n=0;n<64;n++){const x=ch.x0+((n&7)+0.2+0.6*rng())/8*CELL,z=ch.z0+((n>>3)+0.2+0.6*rng())/8*CELL,h=ch.h(x,z);let rise=0,k=0;
    for(let q=0;q<8;q++){const r=ch.h(x+ST_DIR[q][0]*STATION_RUN,z+ST_DIR[q][1]*STATION_RUN)-h;if(r>rise){rise=r;k=q;}}
    const f=ch.f(x,z);let w=envW(e.env,h,ch.slope(x,z),f);if(w>0)w*=stationW(st,h,rise,STATION_RUN,f,D.deepY,x,z);if(w>0&&ccOn(x,z,h))w=0;w*=w;ST_W[n]=w;ST_X[n]=x;ST_Z[n]=z;ST_D[n]=k;tot+=w;}
  if(tot<1e-6)return false;let u=rng()*tot;
  for(let n=0;n<64;n++){u-=ST_W[n];if(u<=0||n===63){p.set(ST_X[n],ch.h(ST_X[n],ST_Z[n]),ST_Z[n]);dir.set(ST_DIR[ST_D[n]][0],0,ST_DIR[ST_D[n]][1]);return true;}}
  return false;}
// whether a column stands over the ground h there (v11.501): no animal is hung in its rock
function ccOn(x,z,h){return CC.on&&x>CC_B[0]&&x<CC_B[2]&&z>CC_B[1]&&z<CC_B[3]&&ccFloor(x,z)>h+0.5;}
// whether p is out of the player's sight for a recruit (kindPoint's rule: past 110 m, or behind the camera and past 30)
function unseenAt(p){if(mode!=='play')return true;const dx=p.x-player.pos.x,dz=p.z-player.pos.z,d2=dx*dx+dz*dz;if(d2>110*110)return true;if(d2>30*30){T1.set(dx,0,dz);T2.set(0,0,-1).applyQuaternion(camera.quaternion);T2.y=0;if(T1.dot(T2)<0)return true;}return false;}
// place `count` of an entry's kind in the cell in its groups (e.grp), each the way its kind lives: a school for the boids, a pack or
// herd or three spread round a point, a trap or stone lying on its floor, a hook hung in the structure, a lurker among rock, the
// pall in the dark, a floor kind on the floor, the big swimmers in open water. Yields after every member (a build is 1–5 ms);
// returns how many it placed
function* placeKind(ch,e,count,rng,opt){
  const kind=e.kind,D=DEFS[kind],ent=opt.ent!==undefined?opt.ent:-1,o={ent:ent,juv:!!opt.juv},st=stOf(e);let placed=0;
  while(count>0){const g=e.grp?Math.min(e.grp,count):1;count-=g;
    const p=opt.at?opt.at.clone():kindPoint(ch,rng,e,opt.off);if(!p)break;if(opt.at)p.y=ch.h(p.x,p.z); // at: a hatch, at the clutch
    if(e.land){p.y+=0.5;spawn(ch,kind,p,rng,o);placed++;yield;continue;}
    if(D.role==='boid'){if(!opt.juv&&!opt.at){const q=schoolSpot(ch,e);if(q)p.copy(q);} // v11.168: the block's spot for the kind, so the cells round it put their ribbons together
      p.y=D.mid?openY(ch,p,rng,10,50):clamp(p.y+1.5+rng()*5,p.y+1,-4); // mid (v11.66): a swarm of the water column
      let s=schoolNear(kind,p,opt.juv?60:SCHOOL.join),left=g; // v11.168: a recruit, or a cell's school at its block's spot, joins a ribbon of its kind with room
      if(s){const k=Math.min(left,SCHOOL.max-schoolLive(s));for(let i=0;i<k;i++){const q=s.pos.clone().add(V3((rng()-0.5)*4,(rng()-0.5)*2,(rng()-0.5)*4));q.y=clamp(q.y,groundAt(q.x,q.z)+1,-4);const m=spawn(ch,kind,q,rng,schoolOpt(o,rng));m.school=s;s.members.push(m);placed++;yield;}left-=k;}
      if(left>0){yield* makeSchool(ch,kind,p,left,rng,o);placed+=left;}}
    else if(D.role==='swarm'){p.y=openY(ch,p,rng,10,40);const c=spawn(ch,kind,p,rng,o);c.pig=swarmPig(p.x,p.y,p.z);c.q=rng();c.home.copy(p);c.flesh=bioMass(c.def);placed++;yield;} // v11.84: a swarm in the open water over its place, its pigment kind read off the crop there; v11.85: its biomass, which the filter feeders eat through (creatures_ai.js filterIntake)
    else if(st){const dir=V3(0,0,0);if(!stationPoint(ch,e,D,rng,p,dir,st)||(opt.off&&!unseenAt(p)))break; // a kind with stations (v11.223): at the best of the cell's, or not at all — the ledger holds what stood
      const p0=p.clone(),post=p0.clone(),wall=st.indexOf('wall')>=0;for(let i=0;i<g;i++){const q=i===0?p0:p0.clone().add(V3((rng()-0.5)*6,0,(rng()-0.5)*6));if(i&&ccOn(q.x,q.z,ch.h(q.x,q.z)))q.copy(p0);const fl=i===0?p0.y:ch.h(q.x,q.z); // v11.227.1: a group (e.grp) stands round the station's point, each at its own floor — the quills' stand, as shrimpfish hang together
        q.y=fl+(D.clear!==undefined?D.clear:D.size*0.35);const c=spawn(ch,kind,q,rng,o);c.wallD=wall?dir:undefined;c.post=post;c.state='sit';if(D.upright){c.pos.y=c.home.y=plumbY(c.def,fl,c);plumbPose(c,true);}else c.home.copy(c.pos);placed++;if(i<g-1)yield;}}
    else if(e.grp){const sp=kind==='grazer'?16:kind==='arrow'?8:5;for(let i=0;i<g;i++){const q=p.clone().add(V3((rng()-0.5)*sp,0,(rng()-0.5)*sp)),h=ch.h(q.x,q.z);if(e.mid){q.y=h;q.y=openY(ch,q,rng,10,50);}else q.y=D.floor?h+1.5+rng()*1.5:clamp(h+1+rng()*4,h+1,-5);const c=spawn(ch,kind,q,rng,o);if(e.mid)c.pel=true;placed++;yield;}} // mid (v11.230.1): a pack in the water column, which keeps to its depth (setWander)
    else if(D.role==='trap'){p.y+=(D.clear!==undefined?D.clear:D.size*0.35)+0.05;if(solidPush(p,1.5,null,ch))continue;p.y-=0.05;const c=spawn(ch,kind,p,rng,o);c.state='sit';c.g.rotation.y=rng()*TAU;placed++;} // the trap, the stone: lying on its floor, any way round (by role since v11.66)
    else if(D.role==='ambush'&&D.hang){const n=V3();for(let tr=0;tr<HOOK.tries;tr++){const q=chunkPoint(ch,rng,e.env);if(!q)break;if(opt.off&&!unseenAt(q)||!(yield* perchFind(ch,q.x,q.z,p,n)))continue;const c=spawn(ch,kind,p,rng,o);perchOn(c,p,n);placed++;break;}} // the hook: flat to a face of the rock (creatures_ai.js HOOK), and where there is none, none (v11.NNN)
    else if(D.role==='ambush'){let ok=false;for(let tr=0;tr<6&&!ok;tr++){const q=chunkPoint(ch,rng,e.env);if(!q)break;p.copy(q);p.y+=(D.clear!==undefined?D.clear:D.size*0.35)+0.1;ok=!solidPush(p,2,null,ch);}if(!ok)continue;const c=spawn(ch,kind,p,rng,o);c.state='sit';c.g.rotation.y=rng()*TAU;placed++;} // the lurker among rock, the hood under the sand (v11.66: by role, at its own clearance)
    else if(kind==='pall'){if(p.y>OXY.core[0]+20)continue;p.y=Math.max(p.y+10,OXY.core[0]-rng()*(OXY.core[0]-OXY.core[1]));spawn(ch,'pall',p,rng,o);placed++;} // in the oxygen minimum's core, -500..-800, off the mud (v11.96, DEEP §2; below the chemocline to v11.95)
    else if(D.floor){p.y+=D.size*0.35+0.3;spawn(ch,kind,p,rng,o);placed++;} // rasp, watcher, tread, picker, scuttle: on the floor
    else if(kind==='veil'){p.y=openY(ch,p,rng,30,110);spawn(ch,'veil',p,rng,o);placed++;}
    else if(kind==='ridge'||kind==='ortho'||kind==='abyssal'){p.y=openY(ch,p,rng,15,80);const c=spawn(ch,kind,p,rng,o);placed++;if(D.spear&&!opt.off&&bandPut(c)&&!opt.juv)for(let q=bandGather(ch,ent);q>0;q--){yield;bandPut(spawn(ch,kind,p,mulberry((ch.i*7919^ch.j*104729^q*31)>>>0),o));placed++;}} // v11.493: an ortho with the pack that is near (orthos.js)
    else if(kind==='great'){p.y=openY(ch,p,rng,4,12);spawn(ch,'great',p,rng,o);placed++;}
    else if(kind==='eel'){p.y=openY(ch,p,rng,2,12);spawn(ch,'eel',p,rng,o);placed++;}
    else{p.y=openY(ch,p,rng,6,60);spawn(ch,kind,p,rng,o);placed++;}
    yield;
  }
  return placed;
}
