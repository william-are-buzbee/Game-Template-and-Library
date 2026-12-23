// above.js — the world from above (v11.379; BACKLOG C; the person, 22 Dec 2026: "world map being a realtime, low-poly zoomout of the actual gameworld", "fast travel that zooms out to the same thing",
// "view-only tool, where you can select which creature you'd like to begin inhabitting"). `v` in play: the eye rises off the animal until the island and the ones round it lie under it, north up, and `v` brings it
// back. It is the game, not a picture of it: horizon.js's far land and sea, the clouds and their shadows as they stand, the hour's light. The `n` map stays beside it (the person: "keep both maps yes").
//   the wheel zooms about the cursor, a drag or w a s d pans; the ring is where you are;
//   u puts the clouds aside, as on the `n` map: under a wet week's deck there is no island to see;
//   in creative mode a click on a place asks: go there, or be one of the animals that live there (abvLives: the ledger's own rows, creatures_defs.js SPAWN), and the eye comes down to it.
// The world goes on underneath, as it does under the `n` map: the animal floats where it was left, and a wound or a death brings the eye down. In a plain game it is a view and nothing else.
// The eye never comes nearer the ground than ABV_K.low by itself: under that the land near it is the fine ground's (chunks.js, far.js), which stands round the animal alone. The way down to a new place puts the
// animal there first, out of sight under the clouds, and waits at ABV_K.hold for its ground (crvReady, farPending), so nothing is seen being made.
const ABV={on:false,ph:'',s:0,T:1,x:0,z:0,h:0,hT:0,ax:0,az:0,hv:0,ex:0,ey:0,ez:0,yaw0:0,pit0:0,yaw:0,pit:0,hurt:0,wait:0,dest:false,drag:null,moved:0,mx:0,my:0,pick:null,said:'',clear:false,ck:0,best:null,held:false,vx:0,vz:0,k:{},b:null}; // ph: 'up', 'view', 'back', 'down'; s: the way's share; x, z: the ground under the view's middle; h: the eye over it (m), hT where the wheel has it going, ax, az the place that holds still meanwhile; hv: the height it opens at (kept); e, yaw0, pit0: where a way began; pick: the place clicked; v: the keys' pan, k its keys (its own: the game's `keys` would swim the animal); b: the way back to over the animal (abvShow); clear: the clouds put aside (u), ck how far they are (the sky's own threshold raised, atmosphere.js, so they thin and come back rather than blink)
// low, top m: the eye's least and most over the ground; open: the first time's height; notch: the wheel's; ease 1/s; pit: the look down at `low` and from `pitH` up; T: s of a way [base, a doubling of the height's more, least, most]; hold m: where the way down waits for the ground, wait s at most; pan: heights a second; ms: the cells' share of a frame on the way; near: how far round a click what lives there is looked for: m, or a share of the height (a pixel is 40 m from 40 km)
const ABV_K={low:2300,top:210000,open:42000,notch:1.22,ease:7,pit:[-0.85,-1.42],pitH:60000,T:[1.7,0.24,2.2,5.6],h0:8,hold:2600,wait:7,pan:0.7,ms:10,near:[700,0.03],lives:12,drag:5};
const abvEl=document.getElementById('abv'),abvL=document.getElementById('abvl'),abvMe=document.getElementById('abvme'),abvAt=document.getElementById('abvat'),abvCard=document.getElementById('abvcard');
const _abvP=V3(0,0,0),_abvD=V3(0,0,0),_abvE={x:0,y:0,z:0,yaw:0,pit:0};
function abvGround(x,z){return Math.max(0,sampleH(x,z));}
function abvPitch(h){const K=ABV_K,u=clamp(Math.log(h/K.low)/Math.log(K.pitH/K.low),0,1);return lerp(K.pit[0],K.pit[1],u);}
function abvEye(o){const p=abvPitch(ABV.h);o.x=ABV.x;o.y=abvGround(ABV.x,ABV.z)+ABV.h;o.z=ABV.z+ABV.h/Math.tan(-p);o.yaw=0;o.pit=p;o.y=Math.max(o.y,abvGround(o.x,o.z)+ABV_K.low);return o;} // the eye that looks at x, z from h up: south of it, looking north
function abvHome(o){const P=player,b=crvPos(P);if(CRV.mv==='cam'||CRV.go&&CRV.go.cam){o.x=P.pos.x;o.y=P.pos.y;o.z=P.pos.z;o.yaw=P.yaw;o.pit=P.pitch;return o;}
  crvEnd(b.x,b.y,b.z,P.yaw,P.pitch,false,_abvD);o.x=_abvD.x;o.y=_abvD.y;o.z=_abvD.z;o.yaw=P.yaw;o.pit=P.pitch-(P.fp?0:camDip(P.clade));return o;} // where the camera stands when the view is not up
function abvBody(c,on){const b=document.body;if(b&&b.classList)b.classList.toggle(c,on);} // the tests' page has none
function abvKeys(){for(const k in keys)keys[k]=false;ABV.k={};mouseGrab=false;drag=null;}
function abvShow(on){const P=player;if(on){if(ABV.on||mode!=='play'||!P.g||P.dead||CRV.mv==='go'||wmap.open||fxOpen)return;
    crvShow(false);unlock();abvKeys();const c=camera.position;ABV.on=true;ABV.ph='up';ABV.s=0;ABV.ex=c.x;ABV.ey=c.y;ABV.ez=c.z;const h=abvHome(_abvE);ABV.yaw0=h.yaw;ABV.pit0=h.pit;ABV.hurt=P.lastHurt;ABV.dest=false;ABV.vx=ABV.vz=0;
    ABV.x=c.x;ABV.z=c.z;ABV.h=ABV.hT=ABV.hv||ABV_K.open;ABV.ax=ABV.x;ABV.az=ABV.z;abvTime();abvCard0();abvEl.classList.add('on');abvBody('abv',true);return;}
  if(!ABV.on||ABV.ph==='down'||ABV.ph==='back')return;if(ABV.ph==='view'&&!ABV.dest){const b=crvPos(P),D=Math.hypot(b.x-ABV.x,b.z-ABV.z); // panned away: out until both places are in sight, over the animal, and then down (or it would skim the sea all the way)
    if(D>1.1*ABV.h){const h1=Math.min(ABV_K.top,Math.max(ABV.h,D*0.9));ABV.b={x0:ABV.x,z0:ABV.z,h0:ABV.h,x1:b.x,z1:b.z,h1:h1};ABV.hv=ABV.hT;ABV.ph='back';ABV.s=0;ABV.T=clamp(0.7+0.4*Math.log(h1/ABV.h)+0.25*D/h1,0.9,4);abvCard0();abvEl.classList.remove('on');return;}ABV.hv=ABV.hT;}
  abvDown();}
function abvDown(){ABV.ph='down';ABV.s=0;ABV.wait=0;const c=camera.position;ABV.ex=c.x;ABV.ey=c.y;ABV.ez=c.z;ABV.yaw0=ABV.yaw;ABV.pit0=ABV.pit;abvTime();abvCard0();abvEl.classList.remove('on');}
function abvTime(){const K=ABV_K,up=ABV.ph==='up'?ABV.h:Math.max(ABV.ey-abvHome(_abvE).y,10);ABV.T=clamp(K.T[0]+K.T[1]*Math.log2(1+up/K.h0),K.T[2],K.T[3]);}
function abvFar(){return ABV.on&&(ABV.ph==='view'||ABV.ph==='back');} // nothing of the main pass is within its far plane (ABV_K.low over it): horizon.js leaves it out
function abvStop(){if(!ABV.on)return;ABV.on=false;ABV.ck=0;ABV.ph='';ABV.drag=null;abvCard0();abvEl.classList.remove('on');abvBody('abv',false);} // at once: the menu, a death, tp() and at()
function abvCam(dt){ // the camera while the view is up (player.js camFrame)
  const P=player,c=camera.position,K=ABV_K;if(P.dead){abvStop();camFrame(1);return;}ABV.ck+=((ABV.clear&&ABV.ph!=='down'?1:0)-ABV.ck)*(1-Math.exp(-3*dt));if(ABV.ck<0.002)ABV.ck=0;if(P.lastHurt!==ABV.hurt&&!ABV.dest&&(ABV.ph==='up'||ABV.ph==='view'))abvShow(false);
  if(ABV.ph==='view'){const kk=ABV.k,fx=(kk.KeyD||kk.ArrowRight?1:0)-(kk.KeyA||kk.ArrowLeft?1:0),fz=(kk.KeyS||kk.ArrowDown?1:0)-(kk.KeyW||kk.ArrowUp?1:0),e=1-Math.exp(-K.ease*dt),v=K.pan*ABV.h;ABV.vx+=(fx*v-ABV.vx)*e;ABV.vz+=(fz*v-ABV.vz)*e;
    const h1=ABV.h*Math.exp(Math.log(ABV.hT/ABV.h)*e),k=h1/ABV.h;ABV.h=h1;ABV.x=worldX(ABV.ax+(ABV.x-ABV.ax)*k+ABV.vx*dt,25);ABV.z=worldZ(ABV.az+(ABV.z-ABV.az)*k+ABV.vz*dt,25);
    const o=abvEye(_abvE);c.set(o.x,o.y,o.z);ABV.yaw=o.yaw;ABV.pit=o.pit;}
  else if(ABV.ph==='back'){const b=ABV.b;ABV.s=Math.min(1,ABV.s+dt/ABV.T);const s=0.35*ABV.s+0.65*smooth(0,1,ABV.s),k=Math.log(b.h1/b.h0),w=k>0.01?(Math.exp(k*s)-1)/(Math.exp(k)-1):s;ABV.h=ABV.hT=lerp(b.h0,b.h1,w);ABV.x=lerp(b.x0,b.x1,w);ABV.z=lerp(b.z0,b.z1,w);const o=abvEye(_abvE);c.set(o.x,o.y,o.z);ABV.yaw=o.yaw;ABV.pit=o.pit;}
  else{const down=ABV.ph==='down';let v=dt/ABV.T;const o=down?abvHome(_abvE):abvEye(_abvE);
    if(down&&ABV.dest&&c.y-o.y<K.hold*1.6&&ABV.wait<K.wait&&!(crvReady(P.pos.x,P.pos.z)&&farPending()===0)){v*=c.y-o.y<K.hold?0:0.3;ABV.wait+=dt;}
    ABV.s=Math.min(1,ABV.s+v);const s=0.35*ABV.s+0.65*smooth(0,1,ABV.s),far=down?ABV.ey-o.y:o.y-ABV.ey,k=Math.log(Math.max(far,K.h0*2)/K.h0),u=down?1-s:s,w=(Math.exp(k*u)-1)/(Math.exp(k)-1); // by even shares of the height's logarithm: each second as much farther as the last
    const t=smooth(down?0.4:0.05,down?0.97:0.65,ABV.s),q=down?1-w:w;c.set(lerp(ABV.ex,o.x,q),lerp(ABV.ey,o.y,q),lerp(ABV.ez,o.z,q));ABV.yaw=wrapA(ABV.yaw0+wrapA(o.yaw-ABV.yaw0)*t);ABV.pit=lerp(ABV.pit0,o.pit,t);
    if(ABV.s<1){const g=groundAt(c.x,c.z)+0.8;if(c.y<g)c.y=g;}}
  camSide(P,c,dt);applyCam();crvLookQ(ABV.yaw,ABV.pit);plight.position.set(P.g.position.x,P.g.position.y+1,P.g.position.z);camNearSet(camNearFor(P,T1));
  if(ABV.ph!=='view'&&ABV.s>=1){if(ABV.ph==='up')ABV.ph='view';else if(ABV.ph==='back')abvDown();else abvDone();}
  abvHud();}
function abvDone(){const to=ABV.dest;abvStop();if(to&&CRV.go)crvArrive();CRV.lx=NaN;if(!isTouch&&mode==='play')tryLock();}
// ---------- to a place ----------
function abvTop(id,x,z){let top=0;const h=sampleH(x,z);for(const e of SPAWN)if(e.kind===id&&!e.land&&e.env&&e.env.h&&h<=e.env.h[1]+60)top=Math.min(top,e.env.h[1]);return top;} // the top of the depths a kind lives in here (0: the surface)
function abvGo(x,z,id){const P=player,at=id&&ABV.best&&ABV.best.get(id);if(at){x=at.x;z=at.z;}if(!CRV.on||ABV.ph!=='view'||!P.g||P.dead)return false;const cam=CRV.mv==='cam'&&!id;
  if(CRV.mv==='cam'&&!cam){CRV.mv='';P.pos.set(CRV.px,CRV.py,CRV.pz);P.g.position.copy(P.pos);abvBody('crvcam',false);}
  if(id&&!crvBe(id))return false;x=worldX(x,30);z=worldZ(z,30);let y=cam?Math.max(P.pos.y,sampleH(x,z)+15):crvMapY(x,z);if(id&&!P.clade.flies&&sampleH(x,z)<TIDE-3){const top=abvTop(id,x,z);if(top<-CRV_K.dive)y=Math.max(sampleH(x,z)+10,top-5);}
  y=clamp(y,sampleH(x,z)+(cam?1.5:crvClear(P)),CRV_K.top);const after=CRV.mv==='fly'?'fly':'';
  if(!cam){releaseAll(P);P.hold=null;for(const q of creatures)if(q.target===P)dropTarget(q);}TP_HOLD=NaN;P.vel.set(0,0,0);
  if(!cam){P.pitch=-0.06;P.yaw=crvLand(x,z);P.byaw=P.yaw;P.bpitch=0;faceQ(P);}
  P.pos.set(x,y,z);CRV.go={x0:x,y0:y,z0:z,x1:x,y1:y,z1:z,ex:x,ey:y,ez:z,yaw0:P.yaw,pit0:P.pitch,yawM:P.yaw,yaw1:P.yaw,pit1:P.pitch,top:y,far:true,s:0,T:1,wait:0,cam:cam,after:after};CRV.back=cam?CRV.back:after;CRV.mv='go';CRV.vx=CRV.vy=CRV.vz=0;if(!cam)P.g.position.copy(P.pos);
  ABV.dest=true;abvShow(false);return true;}
const ABV_AT=[[0,0]];for(let k=0;k<24;k++){const r=Math.sqrt((k+0.5)/24),a=k*2.39996;ABV_AT.push([r*Math.cos(a),r*Math.sin(a)]);}
function abvLives(x,z){ // the animals that live round a place, the most at home first: every row of the ledger at 25 points round it, its tolerance there by the best of them, and that point kept (ABV.best): one chosen is put where it can live, not at the pixel
  const W=new Map(),F=new Float32Array(NF),e=12,R=Math.max(ABV_K.near[0],ABV_K.near[1]*ABV.h);ABV.best=W;for(const q of ABV_AT){const a=worldX(x+q[0]*R,25),b=worldZ(z+q[1]*R,25),h=sample(a,b,F).h,sl=Math.hypot(sampleH(a+e,b)-h,sampleH(a,b+e)-h)/e;
    for(const r of SPAWN){if(r.land?h<0.5:h>-5&&!(r.env&&r.env.h&&r.env.h[1]>0))continue;const w=r.env?envW(r.env,h,sl,F):1;const m=W.get(r.kind);if(w>0.05&&(!m||w>m.w+0.02))W.set(r.kind,{w:w,x:a,z:b});}}
  const L=crvList(true).filter(r=>W.has(r.id)).sort((a,b)=>W.get(b.id).w-W.get(a.id).w).slice(0,ABV_K.lives-1),fl=crvList(true).find(r=>r.id==='soarer');if(fl)L.push(fl);return L;} // the flyer over anywhere
// ---------- the page over it ----------
function abvRay(px,py,o){const c=camera.position,tn=Math.tan(camera.fov*Math.PI/360),d=_abvP.set((px/innerWidth*2-1)*tn*innerWidth/innerHeight,(1-py/innerHeight*2)*tn,-1).applyQuaternion(camera.quaternion);let y=0;if(d.y>-1e-3)return null; // the ground under a point of the screen: the curve's drop and the land's height, by turns
  for(let i=0;i<8;i++){const t=(y-c.y)/d.y,x=c.x+d.x*t,z=c.z+d.z*t,r=Math.hypot(x-c.x,z-c.z);o.x=x;o.z=z;if(!inWorld(x,z,30))return null;y=abvGround(x,z)-r*r/(2*HZ_R);}return o;}
function abvPx(x,y,z,o){const c=camera.position,r=Math.hypot(x-c.x,z-c.z),vx=x-c.x,vy=y-r*r/(2*HZ_R)-c.y,vz=z-c.z,q=camera.quaternion,on=(a,b,e)=>{_abvD.set(a,b,e).applyQuaternion(q);return vx*_abvD.x+vy*_abvD.y+vz*_abvD.z;},f=on(0,0,-1),k=innerHeight/2/Math.tan(camera.fov*Math.PI/360)/Math.max(f,1e-6);o.x=innerWidth/2+on(1,0,0)*k;o.z=innerHeight/2-on(0,1,0)*k;return f>0;}
function abvMark(el,on,x,y,z){let v=on&&abvPx(x,y,z,_abvE);el.style.opacity=v?'1':'0';if(v)el.style.transform='translate('+_abvE.x.toFixed(1)+'px,'+_abvE.z.toFixed(1)+'px)';}
function abvKm(h){return h<9950?(h/1000).toFixed(1):String(Math.round(h/1000));}
function abvHud(){const v=ABV.on&&ABV.ph==='view',P=player;if(!v)return;const b=crvPos(P);abvMark(abvMe,true,b.x,Math.max(b.y,0),b.z);abvMark(abvAt,!!ABV.pick,ABV.pick?ABV.pick.x:0,ABV.pick?ABV.pick.y:0,ABV.pick?ABV.pick.z:0);
  if(ABV.pick){abvPx(ABV.pick.x,ABV.pick.y,ABV.pick.z,_abvE);const w=abvCard.offsetWidth||300,h=abvCard.offsetHeight||200;abvCard.style.left=clamp(_abvE.x+22+w>innerWidth-12?_abvE.x-22-w:_abvE.x+22,12,Math.max(12,innerWidth-w-12)).toFixed(0)+'px';abvCard.style.top=clamp(_abvE.z-h/2,12,Math.max(12,innerHeight-h-44)).toFixed(0)+'px';}
  const s=abvKm(ABV.h)+' km up  ·  wheel  ·  drag'+(CRV.on?'  ·  click a place':'')+'  ·  u clouds  ·  v back';if(s!==ABV.said){ABV.said=s;abvL.textContent=s;}}
function abvCard0(){ABV.pick=null;abvCard.classList.remove('on');abvMe.style.opacity='0';abvAt.style.opacity='0';}
function abvClick(px,py){if(ABV.pick){abvCard0();return;}if(!CRV.on){return;}const p=abvRay(px,py,_abvE);if(!p)return;const x=p.x,z=p.z,h=sampleH(x,z);ABV.pick={x:x,y:Math.max(h,0),z:z};
  abvCard.innerHTML='<div class="row"><i data-go="1">'+(CRV.mv==='cam'?'go there':'go there as '+(/^[aeiou]/.test(nameOf(player.clade.id))?'an ':'a ')+escH(nameOf(player.clade.id)))+'</i><span>'+(h>0?Math.round(h)+' m high':Math.round(-h)+' m deep')+'</span></div><h4>or be one that lives here</h4><div class="grid">'+
    abvLives(x,z).map(r=>'<div class="an" data-id="'+escH(r.id)+'" title="'+escH(r.niche)+'"><img data-key="b|'+escH(r.id)+'" src="'+crtIconFor('b|'+r.id,SPECS[r.id],-1)+'" draggable="false"><span>'+escH(r.name||r.id)+'</span></div>').join('')+'</div>';abvCard.classList.add('on');}
function abvZoom(px,py,f){const K=ABV_K,p=abvRay(px,py,_abvE);ABV.hT=clamp(ABV.hT*f,K.low,K.top);if(p){ABV.ax=p.x;ABV.az=p.z;}else{ABV.ax=ABV.x;ABV.az=ABV.z;}}
if(abvEl){
  abvEl.addEventListener('mousedown',e=>{e.preventDefault();if(!ABV.on||e.button!==0||ABV.ph!=='view'||abvCard.contains(/** @type {any} */(e.target)))return;ABV.drag=abvRay(e.clientX,e.clientY,{x:0,z:0});ABV.moved=0;ABV.mx=e.clientX;ABV.my=e.clientY;ABV.held=true;abvEl.classList.add('drag');});
  addEventListener('mousemove',e=>{if(!ABV.on||ABV.ph!=='view'||!(e.buttons&1)||!ABV.held)return;ABV.moved=Math.max(ABV.moved,Math.abs(e.clientX-ABV.mx)+Math.abs(e.clientY-ABV.my));if(ABV.moved<=ABV_K.drag)return;const p=ABV.drag&&abvRay(e.clientX,e.clientY,_abvE);if(!p)return; // the ground taken hold of stays under the hand
    ABV.x=worldX(ABV.x+ABV.drag.x-p.x,25);ABV.z=worldZ(ABV.z+ABV.drag.z-p.z,25);ABV.ax=ABV.x;ABV.az=ABV.z;ABV.hT=ABV.h;const o=abvEye(_abvE);camera.position.set(o.x,o.y,o.z);camera.updateMatrixWorld();});
  addEventListener('mouseup',e=>{if(!ABV.held)return;ABV.held=false;abvEl.classList.remove('drag');if(ABV.on&&ABV.ph==='view'&&ABV.moved<=ABV_K.drag)abvClick(e.clientX,e.clientY);ABV.drag=null;});
  abvEl.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();if(ABV.ph!=='view')return;abvCard0();abvZoom(e.clientX,e.clientY,e.deltaY>0?ABV_K.notch:1/ABV_K.notch);},{passive:false});
  abvEl.addEventListener('contextmenu',e=>e.preventDefault());
  abvCard.addEventListener('click',e=>{e.stopPropagation();let el=/** @type {any} */(e.target);while(el&&el!==abvCard&&!(el.dataset&&(el.dataset.go||el.dataset.id)))el=el.parentNode;if(!el||el===abvCard||!ABV.pick)return;abvGo(ABV.pick.x,ABV.pick.z,el.dataset.id||'');});}
// its keys, before the game's own (capture): while it is up nothing else hears one but the readout's and the recorder's
function abvKey(e){const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?document.activeElement.tagName:'');if(!ABV.on){if(e.code==='KeyV'&&mode==='play'&&!showStats&&!typing&&!e.repeat&&!e.ctrlKey&&!e.metaKey)abvShow(true);return;}
  if(/^F\d|^Backquote$|^KeyM$/.test(e.code)||e.ctrlKey||e.metaKey)return;e.stopImmediatePropagation();if(/^(Arrow|Space|Tab)/.test(e.code))e.preventDefault();if(e.code==='Escape'){e.preventDefault();if(ABV.pick)abvCard0();else abvShow(false);return;}if(e.code==='KeyV'){if(!e.repeat)abvShow(false);return;}
  if(e.code==='KeyU'&&!e.repeat)ABV.clear=!ABV.clear;if(ABV.ph==='view')ABV.k[e.code]=true;}
addEventListener('keyup',e=>{ABV.k[e.code]=false;});addEventListener('blur',()=>{ABV.k={};});
addEventListener('keydown',abvKey,true);
