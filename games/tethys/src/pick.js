// pick.js — new game's founder picker (v11.311; the person, 11 Dec 2026: "the biggest barrier to entry when starting playing. Better to have a
// selection of 3d animals to click from, with there being the new 3 on screen for you to click"). The founders (creatures_defs.js FOUNDER_OF, FOUNDER_ALSO),
// alive, in the game's own light; the species seen up close (menu.js founderList) a row of names under them.
// v11.390 (the person, 24 Dec 2026): "we make a single world space that has open ocean like the character creator … if you pick a flyer, it merely brings you up
// to above the water line. Aquatic stays below, and land animals can have a small island (doesn't have to be a real place in Tethys, but that would be fun …
// like minecraft's classic starting seed image) … it stays in the same general shot or area, you just move up for the bird and drop back down for sea animals."
// So one real place, at one real hour, the same every time (PICK.isle: tp(-32261,-8233) stands on it): three stations, all looking the same way. `sea`, in the
// open water; `air`, straight up through the surface; `land`, on ahead to an islet 60 m across and 5 m high. The open water is 3 km off the islet, where the sea is
// 390 m deep and as blue as the creator's (75 m of it, and green, beside the islet): the camera goes from one to the other as it breaks the surface, when
// there is nothing but water to see. A choice moves the camera; the same again, begin or enter starts the game.
// It opens as soon as the water's maps are there: no ground can be seen from down there. Behind it (pickWorld) what the shot shows of the islet is built, and the camera goes up when that stands; then
// the two places a founder can begin (v11.389), shallows, and a strand for what walks. The sim waits. To v11.388 the row stood at the stage among the plants;
// v11.389 hung it before a painted backdrop.
const pick={on:false,n:0,hz:false,prep:0,D:{sea:8,air:8,land:8},sec:1,shot:null,h:0,B:[],sel:0,hover:-1,st:'sea',go:'',k:1,from:null,cam:{p:[0,0,0],d:[0,0,-1],wet:true},t:0,at:'isle',seen:0,P:{water:null,land:null},ok:{shot:false,isle:false,water:false,land:false}};
// isle the islet's top; deep the open water; off m from the islet to the air's column; look the way every station faces (unit x, z: from the column to the islet); hour the clock's game hours, the light, the tide and the clouds;
// depth m under the water the row hangs; gap m between bodies; sway rad each swings about its profile at swayF Hz; face rad turned from the profile toward the camera, hface the chosen one's; margin the row's width over the view's;
// up m the camera over the water in the air; fill the same for the one body at the air's and the land's; ms of a frame the world behind may take, hurry when the camera waits for it; secs of a move, far to or from the islet
const PICK={isle:[-32261,-8233],deep:[-33761,-5635],off:120,look:[0.2588,0.9659],hour:154,depth:12,gap:0.9,sway:0.25,swayF:0.07,face:0.3,hface:0.75,margin:1.7,up:12,fill:1.5,ms:10,hurry:24,secs:1.7,far:2.4};
function pickFounder(r){return FOUNDER_OF[r.clade]===r.id||!!FOUNDER_ALSO[r.id];}
function pickSplit(){const L=founderList();return {main:L.filter(pickFounder),seen:L.filter(r=>!pickFounder(r))};}
function pickLine(r){const d=DEFS[r.id];return r.niche+(d&&d.legs?' · starts on the shore':FOUNDER_ALSO[r.id]?' · starts in the air':' · starts in the shallows')+(FOUNDER_ALSO[r.id]?' · '+derive(SPECS[r.id]).wingB.toFixed(1)+' m across':d?' · '+(2*d.size).toFixed(1)+' m':'');} // a walker starts on the strand (player.js startSpot, C.legs)
function pickKind(id){const d=DEFS[id];return d&&d.legs?'land':'water';}
function pickStation(id){return FOUNDER_ALSO[id]?'air':pickKind(id)==='land'?'land':'sea';}
function pickClock(){clockH=PICK.hour+pick.t*CLOCK_RATE;t=clockH/CLOCK_RATE;TIDE=tideAt(clockH);} // the shot's hour, going on at the game's own pace
function pickEnter(){
  if(pick.on)pickClear();else{pick.h=clockH;if(menu.worldOf!==null){menu.contOf=menu.worldOf;menu.worldOf=null;menu.worldRec=null;}} // the world under the title goes, the new game's comes: back is through the fade, and so is continue
  pick.on=true;menuEl.classList.add('picking');pick.shot=menu.shot;pick.sel=0;pick.hover=-1;pick.st='sea';pick.go='';pick.k=1;pick.t=0;pick.n=0;pick.at='isle';pick.seen=-1;
  worldNew();{const st=HASH_FLAGS.indexOf('stage')>=0;pick.P.water=st?V3(STAGE.x,dispY,STAGE.z):startSpot(null);pick.P.land=st?pick.P.water:startSpot({legs:true});} /* #stage: startNew's */ CRV.fill=true;pick.hz=false;pick.ok.shot=pick.ok.isle=pick.ok.water=pick.ok.land=false;
  pickClock();hazeSnap=true;eyeSnap=true;snapMed=true;hzFirst();const S=pickSplit(),B=pick.B;
  const rank=r=>['sea','air','land'].indexOf(pickStation(r.id));S.main.sort((a,b)=>rank(a)-rank(b)); // the names in the camera's order: the swimmers, the flyer, the walker
  for(const r of S.main){const d=DEFS[r.id];let b;try{b=d.build();}catch(e){console.warn('pick: '+r.id+': '+e.message);continue;}
    b.owner={b:b,pos:b.g.position,grab:null,reach:0,shapesW:null};castOn(b.g);scene.add(b.g);
    B.push({r:r,b:b,d:d,st:pickStation(r.id),R:Math.max(0.5,zooRadius(b.g)),ph:B.length*2.1,foot:pickFoot(b),off:0,x:0,y:0,z:0,f:0,fly:FOUNDER_ALSO[r.id]?wingQ({k:0,amp:0.1,on:true}):undefined});}
  mfoundersEl.innerHTML='<div id="pkrow">'+B.map((o,i)=>'<div class="pk" id="pk'+i+'" data-id="'+escH(o.r.id)+'"><b>'+escH(o.r.name||o.r.id)+'</b></div>').join('')+'</div><div id="pkline"></div><div id="pkgo" data-go="1">begin</div>'+
    (S.seen.length?'<div id="pkseen"><span class="mdim">also seen</span>'+S.seen.map(r=>'<i data-id="'+escH(r.id)+'">'+escH(r.name||r.id)+'</i>').join('')+'</div>':'');
  pickWords();pickFit();updatePick(0);}
// the world behind the shot, in place of main.js's streaming: the cells and the far regions stream round player.pos (chunks.js, far.js), so it is put at what is being built and back. First what the shot shows (ok.shot: the nine
// cells round the islet, the horizon's land and the far regions ahead; the horizon's own land stands in for the rest of those, CRV.fill), then the rest of it (ok.isle); then the two starts, the chosen founder's first. Those are
// built at the new game's own hour, with the water's maps left where they are, the islet's (far.js wmRefine makes the starts' own once a game begins)
function pickAhead(q){const I=PICK.isle,L=PICK.look,x=q.x-I[0],z=q.z-I[1],d=Math.hypot(x,z);return d<q.t||(x*L[0]+z*L[1])/d>0.45;} // a member of the horizon's land the shot can see, or stands in
function pickPut(m){const I=PICK.isle,L=PICK.look;player.pos.set(I[0]+L[0]*m,6,I[1]+L[1]*m);} // the streaming's centre, m past the islet the way the shot looks: nothing behind the camera is ever seen, so none of it is built
function pickNear(){const i=cellOf(player.pos.x),j=cellOf(player.pos.z);for(let q=0;q<9;q++)if(!chunks.has(ckey(i-1+q%3,j-1+(q/3|0))))return false;return true;}
function pickSeen(){const I=PICK.isle,L=PICK.look,S=FR*CELL,a=Math.floor((I[0]+HALF)/S),b=Math.floor((I[1]+HALF)/S);for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const x=(a+i+0.5)*S-HALF-I[0],z=(b+j+0.5)*S-HALF-I[1],d=Math.hypot(x,z);if(d<2600&&(x*L[0]+z*L[1])>0.6*d&&!regions.has(ckey(a+i,b+j)))return false;}return true;} // all the far regions in the shot
function pickFar(){const I=PICK.isle,L=PICK.look,S=FR*CELL;for(let k=0;k<3;k++)if(!regions.has(ckey(Math.floor((I[0]+L[0]*k*600+HALF)/S),Math.floor((I[1]+L[1]*k*600+HALF)/S))))return false;return true;} // the far regions from the islet to 1.2 km past it, ahead
// while the title is idle (main.js), the horizon's land the shot will need: it stays built wherever the camera goes, and on high it is most of the wait
function pickPrep(){if(pick.prep===2||menu.page!=='main'||menu.busy||menu.rise||!BOOT.done)return;if(HZ&&(hzG||HZ.queue.length)){if(wasAbove!==true)hzStep();return;}if(cellsPending()||farPending())return;if(!hzTried){hzFirst();return;}if(HZ&&!pick.prep){pick.prep=1;const A=pickPose('air').p;hzWatch(A[0],A[1],A[2]);}else pick.prep=2;}
function pickWorld(){const a=performance.now(),ms=pkUp?HOLD.ms:pick.go?PICK.hurry:PICK.ms,p=player.pos,x=p.x,y=p.y,z=p.z,left=()=>ms-(performance.now()-a);
  if(!pick.ok.isle){const hz=()=>!!HZ&&(!!hzG||HZ.queue.length>0),far=m=>{pickPut(m);manageFar(Math.max(1,left()));pickPut(0);};
    pickPut(0);if(mapsPending()||!pick.hz)manageFar(mapsPending()?ms:0);
    if(!mapsPending()){if(HZ&&!pick.hz){pick.hz=true;const A=pickPose('air').p;hzWatch(A[0],A[1],A[2]);HZ.queue.sort((q,r)=>(pickAhead(q)?0:1)-(pickAhead(r)?0:1));} // the sort keeps the nearest first in each half
      if(!pick.ok.shot){if(!pickNear())manageChunks(Math.max(1,left()));const n=pickNear(),h=()=>hz()&&(!!hzG||pickAhead(HZ.queue[0]));while(n&&h()&&left()>1)hzStep();if(n&&!h()){if(!pickFar()&&left()>0)far(500);pick.ok.shot=pickFar();}}
      else{pickPut(CELL);if(!pickNear())manageChunks(Math.max(1,left()));else if(!pickSeen()||farGen)far(1300);else if(hz())hzStep();else pick.ok.isle=!activeGen;}}}
  else{const o=pick.B[pick.sel],w=o?pickKind(o.r.id):'water',s=!pick.ok[w]?w:!pick.ok.water?'water':!pick.ok.land?'land':'';
    if(s&&!activeGen&&!farGen||pick.at==='isle')pick.at=s||'water';
    if(s){const t0=t;t=0;clockH=0;TIDE=tideAt(0);p.copy(pick.P[pick.at]);manageChunks(ms);if(!cellsPending())manageFar(Math.max(1,left()));if(!cellsPending()&&!farPending())pick.ok[pick.at]=true;t=t0;clockH=t*CLOCK_RATE;TIDE=tideAt(clockH);}}
  p.set(x,y,z);if(creatures.length!==pick.seen){pick.seen=creatures.length;for(const c of creatures)c.g.visible=false;}} // nothing lives while the sim waits: what the cells spawned is not shown standing still
let pkUp=null;function pickHold(up){pkUp=up;} // the black over the picker lifts when the maps round the islet are there and it has been drawn twice behind it (menu.js menuGo)
function pickLift(){if(!pkUp)return;if(!pick.on||!mapsPending()&&++pick.n>2){const f=pkUp;pkUp=null;f();}}
// ---------- the stations ----------
function pickFit(){const a=camera.aspect||16/9,v=(camera.fov||60)*Math.PI/360,h=Math.atan(Math.tan(v)*a),th=Math.tan(h),tv=Math.tan(v),L=pick.B.filter(o=>o.st==='sea'); // each station's distance: its bodies' width in the view, and their height
  let W=-PICK.gap;for(const o of L)W+=2*o.R+PICK.gap;let x=-W/2;for(const o of L){x+=o.R;o.off=x;x+=o.R+PICK.gap;}
  pick.D.sea=Math.max(4,W*PICK.margin/2/th,2.2/tv);for(const s of ['air','land']){let R=0.5;for(const o of pick.B)if(o.st===s)R=Math.max(R,o.R);pick.D[s]=Math.max(R*PICK.fill/th,R*1.9/tv);}}
function pickPose(st){const L=PICK.look,I=PICK.isle,D=pick.D[st];
  if(st==='sea')return {p:[PICK.deep[0]-L[0]*D,TIDE-PICK.depth+D*0.1,PICK.deep[1]-L[1]*D],d:[L[0],-0.16,L[1]],wet:true};
  if(st==='brim'){const S=pickPose('sea');S.p[1]=TIDE-3;S.d[1]=0.12;return S;}
  if(st==='air')return {p:[I[0]-L[0]*PICK.off,TIDE+PICK.up,I[1]-L[1]*PICK.off],d:[L[0],-0.10,L[1]],wet:false};
  const x=I[0]-L[0]*D,z=I[1]-L[1]*D;return {p:[x,Math.max(groundAt(I[0],I[1])+D*0.36,groundAt(x,z)+0.8),z],d:[L[0],-0.32,L[1]],wet:false};}
function pickFoot(b){const v=new THREE.Vector3();let y=0;b.anim(50,0,{});b.g.updateMatrixWorld(true);b.g.traverse(o=>{const P=o.isMesh&&o.geometry.attributes.position;if(P)for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(v.z<0)y=Math.min(y,v.y);}});return -y;} // how far its feet reach under its origin: the lowest of its back half (a scuttle's mouth hangs lower than its feet)
function pickStand(){const L=PICK.look; // the bodies where they stand, the water's level now: the row in the water, the flyer ahead of its camera, the walker on the islet's top
  for(const o of pick.B){const A=pickPose(o.st),D=pick.D[o.st];o.x=A.p[0]+L[0]*D-L[1]*o.off;o.z=A.p[2]+L[1]*D+L[0]*o.off;
    o.y=o.st==='land'?groundAt(o.x,o.z)+o.foot:o.st==='air'?A.p[1]+D*0.05:TIDE-PICK.depth;o.b.g.position.set(o.x,o.y,o.z);}}
function pickChoose(i){const o=pick.B[i];if(!o||pick.sel===i&&(pick.go||pick.st)===o.st)return;pick.sel=i;pick.go=o.st===pick.st?'':o.st;pickWords();}
function pickMove(dt){const wait=pick.go!==''&&pick.go!=='sea'&&!pick.ok.shot;if(wait?pick.st==='sea':pick.go){ // not there yet: up to just under the surface (brim), and on when it is
    const to=wait?'brim':pick.go;pick.from={p:pick.cam.p.slice(),d:pick.cam.d.slice(),wet:pick.cam.wet};pick.sec=to==='land'||pick.st==='land'?PICK.far:PICK.secs;pick.st=to;if(!wait)pick.go='';pick.k=0;}
  const T=pickPose(pick.st),C=pick.cam,mix=(o,a,b,k)=>{for(let i=0;i<3;i++)o[i]=a[i]+(b[i]-a[i])*k;};
  if(pick.k<1)pick.k=Math.min(1,pick.k+dt/pick.sec);const F=pick.from,e=smooth(0,1,pick.k);if(pick.k>=1||!F){C.p=T.p;C.d=T.d;C.wet=T.wet;return;}
  mix(C.d,F.d,T.d,e);if(F.wet===T.wet){mix(C.p,F.p,T.p,e);C.wet=T.wet;return;}
  // through the surface: to it straight up (or, going down, to it over the air's column), then on from it, at the other place
  const A=pickPose('air').p,S=pickPose('sea').p,up=!T.wet;if(e<0.5){mix(C.p,F.p,up?[F.p[0],TIDE,F.p[2]]:[A[0],TIDE,A[2]],e*2);C.wet=F.wet;}else{mix(C.p,up?[A[0],TIDE,A[2]]:[S[0],TIDE,S[2]],T.p,e*2-1);C.wet=T.wet;}}
function pickClear(){for(const o of pick.B){scene.remove(o.b.g);o.b.g.traverse(q=>{if(q.geometry)q.geometry.dispose();});}pick.B.length=0;pick.hover=-1;}
function pickLeave(starting){ // back to the main page (the camera as it was), or into a game (the fade's cover: nothing to put back)
  if(!pick.on)return;pick.on=false;menuEl.classList.remove('picking');pickClear();mfoundersEl.innerHTML='';if(starting)mfoundEl.classList.remove('on');homeClock(pick.h);if(!starting&&pick.shot)menuCam(pick.shot);}
// ---------- the words and the hand ----------
function pickWords(){const o=pick.B[pick.sel];for(let i=0;i<pick.B.length;i++){const el=document.getElementById('pk'+i);if(el&&el.classList)el.classList.toggle('on',i===pick.sel);}const l=document.getElementById('pkline');if(l&&o)l.textContent=pickLine(o.r);}
const _pkV=V3(0,0,0);
function pickAt(px,py){let best=-1,bd=1e9;const f=Math.tan((camera.fov||60)*Math.PI/360);for(let i=0;i<pick.B.length;i++){const o=pick.B[i];if(o.st!==pick.st||pick.k<1)continue;const D=pick.D[o.st];_pkV.set(o.x,o.y,o.z).project(camera);
    const d=Math.hypot(px-(_pkV.x+1)/2*innerWidth,py-(1-_pkV.y)/2*innerHeight)/Math.max(o.R/(D*f)*innerHeight/2,20);if(d<1.1&&d<bd){bd=d;best=i;}}return best;} // the body under the mouse, of those the camera stands before
function pickStart(id){const C=founderClade(id);if(!C)return;const w=pickKind(id),p=pick.on?pick.P[w].clone():null;if(p&&C.flies)p.y=FLY_H;menuGo(()=>{pickLeave(true);startNew(C,p);},'draw');} // into the place made for it behind the shot
function pickTake(i){const o=pick.B[i];if(!o||menu.busy)return;if(i===pick.sel)pickStart(o.r.id);else pickChoose(i);} // once to see it, again to be it
function pickClick(el){if(el.dataset.go){pickTake(pick.sel);return;}const i=pick.B.findIndex(o=>o.r.id===el.dataset.id);if(i>=0)pickTake(i);else pickStart(el.dataset.id);} // menu.js: a word clicked; one seen starts at once
function updatePick(dt){
  if(!pick.on||mode!=='menu')return;dt=dt||0;pick.t+=dt;pickClock();pickMove(dt);pickStand();const vx=-PICK.look[1],vz=PICK.look[0],ux=-PICK.look[0],uz=-PICK.look[1]; // v: the screen's right; u: toward the camera
  for(let i=0;i<pick.B.length;i++){const o=pick.B[i],b=o.b,on=i===pick.sel,want=(on?PICK.hface:PICK.face)+PICK.sway*Math.sin(TAU*PICK.swayF*pick.t+o.ph);
    o.f+=(want-o.f)*Math.min(1,dt*3);const fx=vx*Math.cos(o.f)+ux*Math.sin(o.f),fz=vz*Math.cos(o.f)+uz*Math.sin(o.f); // facing: the profile (the screen's right) turned toward the camera
    b.g.rotation.set(0,Math.atan2(fx,fz),0);if(o.fly){o.fly.ph=pick.t*2.2;o.fly.amp=0.1+0.25*smooth(0.2,0.8,Math.sin(pick.t*0.7));b.frame.rotation.z=-0.75+0.12*Math.sin(pick.t*0.5);} /* the flyer: gliding, a few beats now and then */
    b.anim(pick.t+50,o.st==='land'?0:on?0.9:0.35,{fly:o.fly});b.g.updateMatrix();worldShapes(b.owner);stepRigs(b.owner,null,dt);}
  const C=pick.cam;camera.position.set(C.p[0],C.p[1],C.p[2]);camera.lookAt(C.p[0]+C.d[0],C.p[1]+C.d[1],C.p[2]+C.d[2]);camera.updateMatrixWorld();player.pos.copy(camera.position);pickLift();}
addEventListener('mousemove',e=>{if(!pick.on||mode!=='menu')return;const h=pickAt(e.clientX,e.clientY);if(h!==pick.hover){pick.hover=h;if(document.body&&document.body.style)document.body.style.cursor=h>=0?'pointer':'';}});
addEventListener('click',e=>{if(!pick.on||mode!=='menu'||menu.busy)return;const q=/** @type {Element|null} */(e.target);if(q&&q.closest&&q.closest('.mi,[data-id],[data-go]'))return; // the words have their own (menu.js)
  const h=pickAt(e.clientX,e.clientY);if(h>=0){if(document.body&&document.body.style)document.body.style.cursor='';pickTake(h);}});
addEventListener('keydown',e=>{if(!pick.on||mode!=='menu'||menu.busy||e.repeat)return;const n=pick.B.length;if(e.code==='ArrowRight'||e.code==='ArrowLeft'){pickChoose((pick.sel+(e.code==='ArrowRight'?1:n-1))%n);e.preventDefault();}else if(e.code==='Enter'||e.code==='NumpadEnter'){pickTake(pick.sel);e.preventDefault();}});
addEventListener('resize',()=>{if(pick.on)pickFit();});
