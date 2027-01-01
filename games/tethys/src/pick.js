// pick.js — new game's founder picker (v11.311; the person, 11 Dec 2026: "the biggest barrier to entry when starting playing. Better to have a
// selection of 3d animals to click from, with there being the new 3 on screen for you to click"). The founders (creatures_defs.js FOUNDER_OF, FOUNDER_ALSO),
// alive, in the game's own light; the species seen up close (menu.js founderList) a row of names under them.
// v11.390 (the person, 24 Dec 2026): "we make a single world space that has open ocean like the character creator … if you pick a flyer, it merely brings you up
// to above the water line. Aquatic stays below, and land animals can have a small island (doesn't have to be a real place in Tethys, but that would be fun …
// like minecraft's classic starting seed image) … it stays in the same general shot or area, you just move up for the bird and drop back down for sea animals."
// So one real place, at one real hour, the same every time (PICK.isle: tp(-32261,-8233) stands on it), an islet 60 m across and 5 m high, and three stations. `sea`: in the water 120 m off the islet, over 22 m, looking along its
// slope into the kelp; `air`: straight up from there through the surface, and a quarter turn to the islet; `land`: on ahead to its top. A choice moves the camera; the same again, begin or enter starts the game.
// v11.393 (the person, 25 Dec 2026: "completely agree about making it all one place"; then "the whole idea of the fish teleporting to that place has gotta go. The starter animals are all around that little island … All we have
// to do is move the camera a bit, or turn it"): to v11.392 the swimmers hung in open water 3 km off, the sea there being bluer, and every game began somewhere else at random, behind the black. Now they are by the islet too, and a
// game begins where the animal is, at the shot's own hour, never black: the chosen one turns away, the camera comes in behind it to where the game's own will be, the flyer climbs to PICK.sky m (pickRun). The last frame here is
// the game's first. A start at random is still there, through the black (pickAny).
// It opens when the ground seen from the first station stands (pickSee), and from then the world is alive (pick.live: the sim steps, as behind the title). Behind it (pickWorld) what the air's and the land's shot shows is
// built, the camera waiting just under the surface if it is asked for before that; then the rest of the ground round the islet.
const pick={on:false,n:0,hz:false,prep:0,D:{sea:8,air:8,land:8},sec:1,shot:null,h:0,B:[],sel:0,hover:-1,st:'sea',go:'',k:1,from:null,cam:{p:[0,0,0],d:[0,0,-1],wet:true},t:0,begin:false,run:null,live:false,ok:{sea:false,shot:false,isle:false,rest:false}};
// isle the islet's top; rocks some 600 m off at the left of the air's shot; off m from the islet to the column of the sea's and the air's stations; look the way the air's and the land's face (unit x, z: from the column to the islet), side the sea's, a quarter turn from it;
// (v11.401: ten degrees round and 150 m off, 120 to v11.400: the shelf left 11 m of water where there were 22, and the row hung on its floor; the column stands at the shelf's edge now, the rocks just past the shot's left side at 16:9)
// hour the clock's game hours, the light, the tide and the clouds; depth m under the water the row hangs, dip the camera's look down there, see m of water seen through; gap m between bodies; sway rad each swings about its
// profile at swayF Hz; face rad turned from the profile toward the camera, hface the chosen one's; margin the row's width over the view's; up m the camera over the water in the air; fill the same for the one body at the air's
// and the land's; ms of a frame the world behind may take, hurry when the camera waits for it; secs of a move, far to or from the islet; a begin: turn s it turns away in, climb s the flyer's, to sky m
const PICK={isle:[-32261,-8233],rocks:[-31760,-8030],off:150,look:[0.0872,0.9962],side:[0.9962,-0.0872],hour:154,depth:9,dip:-0.12,see:90,gap:0.9,sway:0.25,swayF:0.07,face:0.3,hface:0.75,margin:1.7,up:12,fill:1.5,ms:10,hurry:24,secs:1.7,far:2.4,turn:1.1,climb:3,sky:90};
function pickWay(st){return st==='sea'||st==='brim'?PICK.side:PICK.look;} // the way a station looks
function pickFounder(r){return FOUNDER_OF[r.clade]===r.id||!!FOUNDER_ALSO[r.id];}
function pickSplit(){const L=founderList();return {main:L.filter(pickFounder),seen:L.filter(r=>!pickFounder(r))};}
function pickLine(r){const d=DEFS[r.id];return r.niche+(d&&d.legs?' · starts on the islet':FOUNDER_ALSO[r.id]?' · starts over the islet':' · starts by the islet')+(FOUNDER_ALSO[r.id]?' · '+derive(SPECS[r.id]).wingB.toFixed(1)+' m across':d?' · '+(2*d.size).toFixed(1)+' m':'');}
function pickKind(id){const d=DEFS[id];return d&&d.legs?'land':'water';}
function pickStation(id){return FOUNDER_ALSO[id]?'air':pickKind(id)==='land'?'land':'sea';}
function pickClock(){clockH=PICK.hour+pick.t*CLOCK_RATE;t=clockH/CLOCK_RATE;TIDE=tideAt(clockH);} // the shot's hour, going on at the game's own pace
function pickEnter(){
  if(pick.on)pickClear();else{pick.h=clockH;if(menu.worldOf!==null){menu.contOf=menu.worldOf;menu.worldOf=null;menu.worldRec=null;}} // the world under the title goes, the new game's comes: back is through the fade, and so is continue
  pick.on=true;menuEl.classList.add('picking');pick.shot=menu.shot;pick.sel=0;pick.hover=-1;pick.st='sea';pick.go='';pick.k=1;pick.t=0;pick.n=0;
  worldNew();CRV.fill=true;pick.hz=false;pick.run=null;pick.live=false;pick.ok.sea=pick.ok.shot=pick.ok.isle=pick.ok.rest=false;
  pickClock();hazeSnap=true;eyeSnap=true;snapMed=true;hzFirst();const S=pickSplit(),B=pick.B;pick.begin=false;
  const rank=r=>['sea','air','land'].indexOf(pickStation(r.id));S.main.sort((a,b)=>rank(a)-rank(b)); // the names in the camera's order: the swimmers, the flyer, the walker
  for(const r of S.main){const d=DEFS[r.id];let b;try{b=d.build();}catch(e){console.warn('pick: '+r.id+': '+e.message);continue;}
    b.owner={b:b,pos:b.g.position,grab:null,reach:0,shapesW:null,armG:0,armS:0,armF:false};castOn(b.g);scene.add(b.g);
    B.push({r:r,b:b,d:d,st:pickStation(r.id),R:Math.max(0.5,zooRadius(b.g)),ph:B.length*2.1,foot:pickFoot(b),off:0,x:0,y:0,z:0,f:0,fly:FOUNDER_ALSO[r.id]?wingQ({k:0,amp:0.1,on:true}):undefined});}
  mfoundersEl.innerHTML='<div id="pkrow">'+B.map((o,i)=>'<div class="pk" id="pk'+i+'" data-id="'+escH(o.r.id)+'"><b>'+escH(o.r.name||o.r.id)+'</b></div>').join('')+'</div><div id="pkline"></div><div id="pkgo" data-go="1">begin</div><div id="pkany" data-go="any">or somewhere at random</div>'+
    (S.seen.length?'<div id="pkseen"><span class="mdim">also seen</span>'+S.seen.map(r=>'<i data-id="'+escH(r.id)+'">'+escH(r.name||r.id)+'</i>').join('')+'</div>':'');
  pickWords();pickFit();updatePick(0);}
// the world behind the shot, in place of main.js's streaming: the cells and the far regions stream round player.pos (chunks.js, far.js), so it is put at what is being built and back. First the ground seen from the sea's station (ok.sea), then what the shot over the water shows (ok.shot: the nine
// cells round the islet, the horizon's land and the far regions ahead; the horizon's own land stands in for the rest of those, CRV.fill), then the rest of it (ok.isle), then
// all that a game there has round it (ok.rest); a begin's own nine cells before anything else
function pickSee(){const A=pickPose('sea').p,L=PICK.side;for(let i=0;i<7;i++){const a=i?(i%3-1)*0.65:0,d=i?(i<4?0.5:1)*PICK.see:0,x=A[0]+(L[0]*Math.cos(a)-L[1]*Math.sin(a))*d,z=A[2]+(L[1]*Math.cos(a)+L[0]*Math.sin(a))*d;
  if(!chunks.has(ckey(cellOf(x),cellOf(z)))){player.pos.set(x,A[1],z);return false;}}return true;} // whether every cell seen through the water stands; if not, the streaming put at the first that does not
function pickRound(B){for(let i=0;i<4;i++){const x=B.x+(i&1?1:-1)*PICK.see,z=B.z+(i&2?1:-1)*PICK.see;if(!chunks.has(ckey(cellOf(x),cellOf(z)))){player.pos.set(x,B.y,z);return false;}}return true;} // the same all round a swimmer: four cells at most, a cell being 215 m
function pickAhead(q){const I=PICK.isle,L=PICK.look,x=q.x-I[0],z=q.z-I[1],d=Math.hypot(x,z);return d<q.t||(x*L[0]+z*L[1])/d>0.45;} // a member of the horizon's land the shot can see, or stands in
function pickPut(m){const I=PICK.isle,L=PICK.look;player.pos.set(I[0]+L[0]*m,6,I[1]+L[1]*m);} // the streaming's centre, m past the islet the way the shot looks: nothing behind the camera is ever seen, so none of it is built
function pickNear(){const i=cellOf(player.pos.x),j=cellOf(player.pos.z);for(let q=0;q<9;q++)if(!chunks.has(ckey(i-1+q%3,j-1+(q/3|0))))return false;return true;}
function pickSeen(){const I=PICK.isle,L=PICK.look,S=FR*CELL,a=Math.floor((I[0]+HALF)/S),b=Math.floor((I[1]+HALF)/S);for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const x=(a+i+0.5)*S-HALF-I[0],z=(b+j+0.5)*S-HALF-I[1],d=Math.hypot(x,z);if(d<2600&&(x*L[0]+z*L[1])>0.6*d&&!regions.has(ckey(a+i,b+j)))return false;}return true;} // all the far regions in the shot
function pickFar(){const I=PICK.isle,L=PICK.look,S=FR*CELL,at=(x,z)=>{if(regions.has(ckey(Math.floor((x+HALF)/S),Math.floor((z+HALF)/S))))return false;player.pos.set(x,6,z);return true;}; // the far regions from the islet to 1.2 km past it, ahead, and the rocks' at the shot's left edge (PICK.rocks, v11.394: they came up in the middle of the climb); if one does not stand, the streaming put at it
  for(let k=0;k<3;k++)if(at(I[0]+L[0]*k*600,I[1]+L[1]*k*600))return false;return !at(PICK.rocks[0],PICK.rocks[1]);}
// what the flyer sees of the ground as it climbs from B: the nine cells under it, and of the rest round it those in the view ahead (v11.394; to v11.393 all twenty-five, before it might leave: the others come while it climbs)
function pickFront(B){const L=PICK.look,h=Math.tan((camera.fov||60)*Math.PI/360)*(camera.aspect||16/9)*1.1,ci=cellOf(B.x),cj=cellOf(B.z);player.pos.copy(B);if(!crvReady(B.x,B.z))return false;
  for(let j=cj-LOAD_R;j<=cj+LOAD_R;j++)for(let i=ci-LOAD_R;i<=ci+LOAD_R;i++){if(!gridIn(i,j)||chunks.has(ckey(i,j)))continue;for(let q=0;q<4;q++){const x=(i+(q&1))*CELL-HALF-B.x,z=(j+(q>>1))*CELL-HALF-B.z,a=x*L[0]+z*L[1];if(a>0&&Math.abs(z*L[0]-x*L[1])<a*h){player.pos.set((i+0.5)*CELL-HALF,B.y,(j+0.5)*CELL-HALF);return false;}}}return true;}
// while the title is up (main.js), the horizon's land the shot will need: it stays built wherever the camera goes, and on high it was most of the wait. It goes ahead of what is farther than HZ_FIRST from the title's own camera (v11.394; to v11.393 after all of that)
function pickPrep(){if(pick.prep===2||menu.page!=='main'||menu.busy||menu.rise||!BOOT.done)return;
  if(HZ&&!pick.prep){pick.prep=1;const A=pickPose('air').p;hzWatch(A[0],A[1],A[2]);for(const q of HZ.queue)q.first=pickAhead(q)&&Math.hypot(q.x-A[0],q.z-A[2])<hzSight(q,A[1]);hzSort(camera.position.x,camera.position.z);}
  if(HZ&&(hzG||HZ.queue.length)){if(wasAbove!==true)hzStep();return;}if(cellsPending()||farPending())return;if(!hzTried)hzFirst();else pick.prep=2;}
function pickWorld(){const a=performance.now(),ms=pkUp&&!pick.live||pick.begin&&!pick.ok.shot?HOLD.ms:pick.go||pick.run&&!pick.run.ok?PICK.hurry:PICK.ms,p=player.pos,x=p.x,y=p.y,z=p.z,left=()=>ms-(performance.now()-a);
  if(mapsPending()){pickPut(0);manageFar(ms);}
  else if(!pick.ok.sea){if(pickSee())pick.ok.sea=true;else manageChunks(ms);}
  else if(pickGoing()&&(pick.ok.shot||pickTo()==='sea')){ // a begin, from the click: the ground where it will be, what a swimmer sees round it, what the flyer has ahead; then the rest of the cells, and the far land, nearest first
    const R=pick.run,st=pickTo(),B=R?R.B:pickSeat(st);p.copy(B);if(!R||!R.ok){const ok=st==='sea'?pickRound(B):st==='air'?pickFront(B):crvReady(B.x,B.z);if(R)R.ok=ok;if(ok)p.copy(B);}if(cellsPending())manageChunks(ms);else if(farPending())manageFar(ms);}
  else if(!pick.ok.isle){const hz=()=>!!HZ&&(!!hzG||HZ.queue.length>0),far=m=>{pickPut(m);manageFar(Math.max(1,left()));pickPut(0);};
    pickPut(0);if(mapsPending()||!pick.hz)manageFar(mapsPending()?ms:0);
    if(!mapsPending()){if(HZ&&!pick.hz){pick.hz=true;const A=pickPose('air').p;hzWatch(A[0],A[1],A[2]);if(hzG&&hzOf&&!pickAhead(hzOf))hzPark();HZ.queue.sort((q,r)=>(pickAhead(q)?0:1)-(pickAhead(r)?0:1));} // the sort keeps the nearest first in each half
      if(!pick.ok.shot){if(!pickNear())manageChunks(Math.max(1,left()));const n=pickNear(),h=()=>hz()&&(!!hzG||pickAhead(HZ.queue[0]));while(n&&h()&&left()>1)hzStep(pickAhead);if(n&&!h()){if(!pickFar()&&left()>0)manageFar(Math.max(1,left()));pick.ok.shot=pickFar();pickPut(0);}}
      else{pickPut(CELL);if(!pickNear())manageChunks(Math.max(1,left()));else if(!pickSeen()||farGen)far(1300);else if(hz())hzStep();else pick.ok.isle=!activeGen;}}}
  else if(!pick.ok.rest){pickPut(0);manageChunks(ms);if(!cellsPending())manageFar(Math.max(1,left()));pick.ok.rest=!cellsPending()&&!farPending();}
  p.set(x,y,z);}
let pkUp=null;function pickHold(up){pkUp=up;} // the black over the picker lifts when what the first station sees stands and it has been drawn twice behind it, and the world goes from then (menu.js menuGo)
function pickLift(){if(!pkUp)return;if(!pick.on||pick.ok.sea&&++pick.n>2){pick.live=pick.on;const f=pkUp;pkUp=null;f();}}
// ---------- the stations ----------
function pickFit(){const a=camera.aspect||16/9,v=(camera.fov||60)*Math.PI/360,h=Math.atan(Math.tan(v)*a),th=Math.tan(h),tv=Math.tan(v),L=pick.B.filter(o=>o.st==='sea'); // each station's distance: its bodies' width in the view, and their height
  let W=-PICK.gap;for(const o of L)W+=2*o.R+PICK.gap;let x=-W/2;for(const o of L){x+=o.R;o.off=x;x+=o.R+PICK.gap;}
  pick.D.sea=Math.max(4,W*PICK.margin/2/th,2.2/tv);for(const s of ['air','land']){let R=0.5;for(const o of pick.B)if(o.st===s)R=Math.max(R,o.R);pick.D[s]=Math.max(R*PICK.fill/th,R*1.9/tv);}}
function pickPose(st){const L=pickWay(st),I=PICK.isle,D=pick.D[st],ax=I[0]-PICK.look[0]*PICK.off,az=I[1]-PICK.look[1]*PICK.off; // ax, az: the column
  if(st==='sea')return {p:[ax,TIDE-PICK.depth+D*0.1,az],d:[L[0],PICK.dip,L[1]],wet:true};
  if(st==='brim')return {p:[ax,TIDE-3,az],d:[L[0],0.12,L[1]],wet:true};
  if(st==='air')return {p:[ax,TIDE+PICK.up,az],d:[L[0],-0.10,L[1]],wet:false};
  const x=I[0]-L[0]*D,z=I[1]-L[1]*D;return {p:[x,Math.max(groundAt(I[0],I[1])+D*0.36,groundAt(x,z)+0.8),z],d:[L[0],-0.32,L[1]],wet:false};}
function pickFoot(b){const v=new THREE.Vector3();let y=0;b.anim(50,0,{});b.g.updateMatrixWorld(true);b.g.traverse(o=>{const P=o.isMesh&&o.geometry.attributes.position;if(P)for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(v.z<0)y=Math.min(y,v.y);}});return -y;} // how far its feet reach under its origin: the lowest of its back half (a scuttle's mouth hangs lower than its feet)
function pickStand(){ // the bodies where they stand, the water's level now: the row in the water, the flyer ahead of its camera, the walker on the islet's top
  for(const o of pick.B){const A=pickPose(o.st),D=pick.D[o.st],L=pickWay(o.st);o.x=A.p[0]+L[0]*D-L[1]*o.off;o.z=A.p[2]+L[1]*D+L[0]*o.off;
    o.y=o.st==='land'?groundAt(o.x,o.z)+o.foot:o.st==='air'?A.p[1]+D*0.05:TIDE-PICK.depth;o.b.g.position.set(o.x,o.y,o.z);}}
function pickChoose(i){if(pickGoing())return;const o=pick.B[i];if(!o||pick.sel===i&&(pick.go||pick.st)===o.st)return;pick.sel=i;pick.go=o.st===pick.st?'':o.st;pickWords();}
function pickMove(dt){const wait=pick.go!==''&&pick.go!=='sea'&&!pick.ok.shot;if(wait?pick.st==='sea':pick.go){ // not there yet: up to just under the surface (brim), and on when it is
    const to=wait?'brim':pick.go;pick.from={p:pick.cam.p.slice(),d:pick.cam.d.slice(),wet:pick.cam.wet};pick.sec=to==='land'||pick.st==='land'?PICK.far:PICK.secs;pick.st=to;if(!wait)pick.go='';pick.k=0;}
  const T=pickPose(pick.st),C=pick.cam,mix=(o,a,b,k)=>{for(let i=0;i<3;i++)o[i]=a[i]+(b[i]-a[i])*k;};
  if(pick.k<1)pick.k=Math.min(1,pick.k+dt/pick.sec);const F=pick.from,e=smooth(0,1,pick.k);if(pick.k>=1||!F){C.p=T.p;C.d=T.d;C.wet=T.wet;return;}
  mix(C.d,F.d,T.d,e);C.wet=T.wet;if(F.wet===T.wet||pick.st==='air'||F.p[0]===T.p[0]&&F.p[2]===T.p[2]){mix(C.p,F.p,T.p,e);return;}
  const A=pickPose('air').p,m=1-e;for(let i=0;i<3;i++)C.p[i]=m*m*F.p[i]+2*m*e*A[i]+e*e*T.p[i];} // between the water and the islet's top: a curve by way of the air over the column, clear of the slope
function pickClear(){for(const o of pick.B){scene.remove(o.b.g);o.b.g.traverse(q=>{if(q.geometry)q.geometry.dispose();});}pick.B.length=0;pick.hover=-1;}
function pickLeave(starting){ // back to the main page (the camera as it was), or into a game (nothing to put back: the hour goes on, or a random start sets its own)
  if(!pick.on)return;pick.on=false;pick.run=null;menuEl.classList.remove('picking');pickClear();mfoundersEl.innerHTML='';if(starting)mfoundEl.classList.remove('on');if(!starting)homeClock(pick.h);if(!starting&&pick.shot)menuCam(pick.shot);}
// ---------- the words and the hand ----------
function pickWords(){const o=pick.B[pick.sel];for(let i=0;i<pick.B.length;i++){const el=document.getElementById('pk'+i);if(el&&el.classList)el.classList.toggle('on',i===pick.sel);}const l=document.getElementById('pkline');if(l&&o)l.textContent=pickLine(o.r);}
const _pkV=V3(0,0,0);
function pickAt(px,py){let best=-1,bd=1e9;const f=Math.tan((camera.fov||60)*Math.PI/360);for(let i=0;i<pick.B.length;i++){const o=pick.B[i];if(o.st!==pick.st||pick.k<1)continue;const D=pick.D[o.st];_pkV.set(o.x,o.y,o.z).project(camera);
    const d=Math.hypot(px-(_pkV.x+1)/2*innerWidth,py-(1-_pkV.y)/2*innerHeight)/Math.max(o.R/(D*f)*innerHeight/2,20);if(d<1.1&&d<bd){bd=d;best=i;}}return best;} // the body under the mouse, of those the camera stands before
// ---------- the begin (v11.393) ----------
function pickGoing(){return pick.begin||!!pick.run;} // from the click on
function pickTo(){return pick.run?pick.run.st:pick.B[pick.sel].st;} // and to which station
function pickSeat(w){const L=pickWay(w),A=pickPose(w).p,D=pick.D[w],I=PICK.isle; // where a game begins: the flyer over the sea before the islet, the walker on its top, the rest in the water where the row is
  if(w==='air')return V3(A[0],TIDE+PICK.sky,A[2]);if(w==='land')return V3(I[0],groundAt(I[0],I[1])+0.6,I[1]);return V3(A[0]+L[0]*D,TIDE-PICK.depth,A[2]+L[1]*D);}
function pickYaw(w){const L=pickWay(w);return Math.atan2(-L[0],-L[1]);} // the way it faces there, as a player's heading
function pickRun(i){const o=pick.B[i],C=o&&founderClade(o.r.id);if(!C||pick.run)return;
  const B=o.st==='air'?pickSeat('air'):V3(o.x,o.y,o.z),c=pick.cam,L=pickWay(o.st),a=C.cam+CAM_K.arm,v=C.flies?1.15*C.flies.vg:0;if(v){B.x+=L[0]*v*PICK.climb/2;B.z+=L[1]*v*PICK.climb/2;}
  // o, d: the camera from the body and its look now; arm, lift, dip: the game's own behind it (player.js camFrame)
  pick.run={i:i,C:C,st:o.st,A:V3(o.x,o.y,o.z),B:B,v:v,o:[c.p[0]-o.x,c.p[1]-o.y,c.p[2]-o.z],d:c.d.slice(),arm:a,lift:a*CAM_LIFT,dip:Math.atan2(a*CAM_LIFT*(1-CAM_AIM),a+3),a:0,b:0,sec:o.st==='air'?PICK.climb:0,ok:false};}
function pickRunStep(dt){const R=pick.run,o=pick.B[R.i],A=R.A,B=R.B,w=pickWay(R.st),c=pick.cam,mix=(a,b,k)=>a+(b-a)*k;R.a=Math.min(1,R.a+dt/PICK.turn);if(R.ok&&R.a>0.5)R.b=R.sec?Math.min(1,R.b+dt/R.sec):1;
  const e=smooth(0,1,R.a),k=smooth(0,1,R.b),h=R.b*R.b,cd=Math.cos(R.dip); // h: it leaves the climb at its gliding speed
  o.x=mix(A.x,B.x,h);o.z=mix(A.z,B.z,h);o.y=mix(A.y,B.y,k);o.b.g.position.set(o.x,o.y,o.z);
  c.p[0]=o.x+mix(R.o[0],-w[0]*R.arm,e);c.p[1]=o.y+mix(R.o[1],R.lift,e);c.p[2]=o.z+mix(R.o[2],-w[1]*R.arm,e);c.d[0]=mix(R.d[0],w[0]*cd,e);c.d[1]=mix(R.d[1],-Math.sin(R.dip),e);c.d[2]=mix(R.d[2],w[1]*cd,e);
  if(R.a>=1&&R.b>=1)pickBegin(R.C,V3(o.x,o.y,o.z),R.st);}
function pickBegin(C,p,w){const cp=camera.position.clone(),cam=pick.cam;cp.set(cam.p[0],cam.p[1],cam.p[2]);HOLD.arm=true;try{pickLeave(true);startNew(C,p,pickYaw(w));}finally{HOLD.arm=false;}camera.position.copy(cp);snapMed=false;menu.busy=false;} // arm: the cells the game wants round it that are not there yet stream in, none at once
function pickStart(id){const C=founderClade(id);if(!C||menu.busy)return;const i=pick.B.findIndex(o=>o.r.id===id); // begin: a founder from where it stands; one of the seen, which has no body here, the same place through the black
  if(HASH_FLAGS.indexOf('stage')>=0){menuGo(()=>{pickLeave(true);startNew(C);},'draw');return;}
  if(i>=0&&pick.on){if(i!==pick.sel)pickChoose(i);pick.begin=true;menu.busy=true;menuEl.classList.add('gone');if(document.body&&document.body.style)document.body.style.cursor='';tryLock();initAudio();}else{ /* the words go, the pointer is taken and the sound starts (0.1 s) at the click, whatever is still to be built */ const w=C.flies?'air':C.legs?'land':'sea';menuGo(()=>{pickLeave(true);startNew(C,pickSeat(w),pickYaw(w));},'draw');}}
function pickAny(){if(pickGoing())return;const o=pick.B[pick.sel],C=o&&founderClade(o.r.id);if(C)menuGo(()=>{pickLeave(true);startNew(C);},'draw');} // somewhere at random, as every start was to v11.392 (player.js startSpot)
function pickTake(i){const o=pick.B[i];if(!o||menu.busy||pickGoing())return;if(i===pick.sel)pickStart(o.r.id);else pickChoose(i);} // once to see it, again to be it
function pickClick(el){if(el.dataset.go==='any'){pickAny();return;}if(el.dataset.go){pickTake(pick.sel);return;}const i=pick.B.findIndex(o=>o.r.id===el.dataset.id);if(i>=0)pickTake(i);else pickStart(el.dataset.id);} // menu.js: a word clicked; one seen starts at once
function updatePick(dt){
  if(!pick.on||mode!=='menu')return;dt=dt||0;pick.t+=dt;if(!pick.live)pickClock();if(pick.begin&&!pick.go&&pick.k>=1&&pick.st===pick.B[pick.sel].st){pick.begin=false;pickRun(pick.sel);}const R=pick.run;if(!R){pickMove(dt);pickStand();}else{pickRunStep(dt);if(!pick.on)return;}
  for(let i=0;i<pick.B.length;i++){const o=pick.B[i],b=o.b,L=pickWay(o.st),vx=-L[1],vz=L[0],ux=-L[0],uz=-L[1],on=i===pick.sel,go=R&&i===R.i?R:null,want=(on?PICK.hface:PICK.face)+PICK.sway*Math.sin(TAU*PICK.swayF*pick.t+o.ph);
    if(go){if(go.f===undefined)go.f=o.f;o.f=go.f+(-Math.PI/2-go.f)*smooth(0,1,go.a);}else o.f+=(want-o.f)*Math.min(1,dt*3); // away from the camera: the way it goes
    const fx=vx*Math.cos(o.f)+ux*Math.sin(o.f),fz=vz*Math.cos(o.f)+uz*Math.sin(o.f); // facing: the profile (v, the screen's right) turned toward the camera (u)
    b.g.rotation.set(0,Math.atan2(fx,fz),0);if(o.fly){o.fly.ph=pick.t*2.2;o.fly.amp=go?0.1+0.7*smooth(0,0.3,go.b)*(1-smooth(0.7,1,go.b)):0.1+0.25*smooth(0.2,0.8,Math.sin(pick.t*0.7));if(go)o.fly.ph=go.ph=(go.ph===undefined?pick.t*2.2:go.ph)+dt*(2.2+12*go.b*(1-go.b));b.frame.rotation.z=(-0.75+0.12*Math.sin(pick.t*0.5))*(go?1-smooth(0,1,go.a):1);} /* the flyer: gliding, a few beats now and then */
    b.anim(t,o.st==='land'?(go?0.5*(1-go.a):0):go?0.9:on?0.9:0.35,{fly:o.fly});b.g.updateMatrix();worldShapes(b.owner);stepRigs(b.owner,null,dt);}
  const C=pick.cam;camera.position.set(C.p[0],C.p[1],C.p[2]);camera.lookAt(C.p[0]+C.d[0],C.p[1]+C.d[1],C.p[2]+C.d[2]);camera.updateMatrixWorld();player.pos.copy(camera.position);pickLift();}
addEventListener('mousemove',e=>{if(!pick.on||mode!=='menu')return;const h=pickAt(e.clientX,e.clientY);if(h!==pick.hover){pick.hover=h;if(document.body&&document.body.style)document.body.style.cursor=h>=0?'pointer':'';}});
addEventListener('click',e=>{if(!pick.on||mode!=='menu'||menu.busy)return;const q=/** @type {Element|null} */(e.target);if(q&&q.closest&&q.closest('.mi,[data-id],[data-go]'))return; // the words have their own (menu.js)
  const h=pickAt(e.clientX,e.clientY);if(h>=0){if(document.body&&document.body.style)document.body.style.cursor='';pickTake(h);}});
addEventListener('keydown',e=>{if(!pick.on||mode!=='menu'||menu.busy||e.repeat)return;const n=pick.B.length;if(e.code==='ArrowRight'||e.code==='ArrowLeft'){pickChoose((pick.sel+(e.code==='ArrowRight'?1:n-1))%n);e.preventDefault();}else if(e.code==='Enter'||e.code==='NumpadEnter'){pickTake(pick.sel);e.preventDefault();}});
addEventListener('resize',()=>{if(pick.on)pickFit();});
