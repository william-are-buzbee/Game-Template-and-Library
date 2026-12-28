// above.js — the world from above (v11.379; BACKLOG C; the person, 22 Dec 2026: "world map being a realtime, low-poly zoomout of the actual gameworld", "fast travel that zooms out to the same thing",
// "view-only tool, where you can select which creature you'd like to begin inhabitting"). `v` in play: the eye rises off the animal until the island and the ones round it lie under it, north up, and `v` brings it
// back. It is the game, not a picture of it: horizon.js's far land and sea, the clouds and their shadows as they stand, the hour's light. The `n` map stays beside it (the person: "keep both maps yes").
//   the wheel zooms about the cursor, a drag or w a s d pans; the ring is where you are;
//   u puts the clouds aside, as on the `n` map: under a wet week's deck there is no island to see;
//   in creative mode a click draws the way to a place, and `go` takes you: what you are is the panel's (g), not asked here (the person, 23 Dec 2026).
// The world goes on underneath, as it does under the `n` map: the animal floats where it was left, and a wound or a death brings the eye down. In a plain game it is a view and nothing else.
// The eye never comes nearer the ground than ABV_K.low by itself: under that the land near it is the fine ground's (chunks.js, far.js), which stands round the animal alone.
// To another place (v11.380, creative mode): a click draws the way there from where you are, and enter, `go` or a click on its end sets off. The eye drops back to the animal, which is picked up from where it stands and
// carried over as from the `n` map (creative.js crvGo). To v11.379 the eye went down to the place by itself (the person: "you click on a new area and just sort of materialize there … the act of flying from where you
// are to where you want to be … is infinitely more fun"; and of a first try that dived straight from the view: "I'm here, then I'm picked up and move over here").
const ABV={on:false,ph:'',s:0,T:1,x:0,z:0,h:0,hT:0,ax:0,az:0,hv:0,ex:0,ey:0,ez:0,yaw0:0,pit0:0,yaw:0,pit:0,hurt:0,drag:null,moved:0,mx:0,my:0,pick:null,said:'',clear:false,ck:0,held:false,vx:0,vz:0,k:{},b:null,line:'',dist:''}; // ph: 'up', 'view', 'back', 'down'; s: the way's share; x, z: the ground under the view's middle; h: the eye over it (m), hT where the wheel has it going, ax, az the place that holds still meanwhile; hv: the height it opens at (kept); e, yaw0, pit0: where a way began; pick: the place clicked; v: the keys' pan, k its keys (its own: the game's `keys` would swim the animal); b: the way back to over the animal (abvShow); clear: the clouds put aside (u), ck how far they are (the sky's own threshold raised, atmosphere.js, so they thin and come back rather than blink)
// low, top m: the eye's least and most over the ground; open: the first time's height; notch: the wheel's; ease 1/s; pit: the look down at `low` and from `pitH` up; T: s of a way [base, a doubling of the height's more, least, most]; pan: heights a second;
const ABV_K={low:2300,top:210000,open:42000,notch:1.22,ease:7,pit:[-0.85,-1.42],pitH:60000,T:[1.7,0.24,2.2,5.6],h0:8,pan:0.7,drag:5};
const abvEl=document.getElementById('abv'),abvL=document.getElementById('abvl'),abvMe=document.getElementById('abvme'),abvAt=document.getElementById('abvat'),abvBtn=document.getElementById('abvgo'),abvWay=document.getElementById('abvway');
const _abvP=V3(0,0,0),_abvD=V3(0,0,0),_abvE={x:0,y:0,z:0,yaw:0,pit:0};
function abvGround(x,z){return Math.max(0,sampleH(x,z));}
function abvPitch(h){const K=ABV_K,u=clamp(Math.log(h/K.low)/Math.log(K.pitH/K.low),0,1);return lerp(K.pit[0],K.pit[1],u);}
function abvEye(o){const p=abvPitch(ABV.h);o.x=ABV.x;o.y=abvGround(ABV.x,ABV.z)+ABV.h;o.z=ABV.z+ABV.h/Math.tan(-p);o.yaw=0;o.pit=p;o.y=Math.max(o.y,abvGround(o.x,o.z)+ABV_K.low);return o;} // the eye that looks at x, z from h up: south of it, looking north
function abvHome(o){const P=player,b=crvPos(P);if(CRV.mv==='cam'||CRV.go&&CRV.go.cam){o.x=P.pos.x;o.y=P.pos.y;o.z=P.pos.z;o.yaw=P.yaw;o.pit=P.pitch;return o;}
  crvEnd(b.x,b.y,b.z,P.yaw,P.pitch,false,_abvD);o.x=_abvD.x;o.y=_abvD.y;o.z=_abvD.z;o.yaw=P.yaw;o.pit=P.pitch-(P.fp?0:camDip(P.clade));return o;} // where the camera stands when the view is not up
function abvBody(c,on){const b=document.body;if(b&&b.classList)b.classList.toggle(c,on);} // the tests' page has none
function abvKeys(){for(const k in keys)keys[k]=false;ABV.k={};mouseGrab=false;drag=null;}
function abvShow(on){const P=player;if(on){if(ABV.on||mode!=='play'||!P.g||P.dead||CRV.mv==='go'||wmap.open||fxOpen)return;
    crvShow(false);unlock();abvKeys();const c=camera.position;ABV.on=true;ABV.ph='up';ABV.s=0;ABV.ex=c.x;ABV.ey=c.y;ABV.ez=c.z;const h=abvHome(_abvE);ABV.yaw0=h.yaw;ABV.pit0=h.pit;ABV.hurt=P.lastHurt;ABV.vx=ABV.vz=0;
    ABV.x=c.x;ABV.z=c.z;ABV.h=ABV.hT=ABV.hv||ABV_K.open;ABV.ax=ABV.x;ABV.az=ABV.z;abvTime();abvCard0();abvEl.classList.add('on');abvBody('abv',true);return;}
  if(!ABV.on||ABV.ph==='down'||ABV.ph==='back')return;if(ABV.ph==='view'){const b=crvPos(P),D=Math.hypot(b.x-ABV.x,b.z-ABV.z); // panned away: out until both places are in sight, over the animal, and then down (or it would skim the sea all the way)
    if(D>1.1*ABV.h){const h1=Math.min(ABV_K.top,Math.max(ABV.h,D*0.9));ABV.b={x0:ABV.x,z0:ABV.z,h0:ABV.h,x1:b.x,z1:b.z,h1:h1};ABV.hv=ABV.hT;ABV.ph='back';ABV.s=0;ABV.T=clamp(0.7+0.4*Math.log(h1/ABV.h)+0.25*D/h1,0.9,4);abvCard0();abvEl.classList.remove('on');return;}ABV.hv=ABV.hT;}
  abvDown();}
function abvDown(){ABV.ph='down';ABV.s=0;const c=camera.position;ABV.ex=c.x;ABV.ey=c.y;ABV.ez=c.z;ABV.yaw0=ABV.yaw;ABV.pit0=ABV.pit;abvTime();abvCard0();abvEl.classList.remove('on');}
function abvTime(){const K=ABV_K,up=ABV.ph==='up'?ABV.h:Math.max(ABV.ey-abvHome(_abvE).y,10);ABV.T=clamp(K.T[0]+K.T[1]*Math.log2(1+up/K.h0),K.T[2],K.T[3]);}
function abvFar(){return ABV.on&&(ABV.ph==='view'||ABV.ph==='back');} // nothing of the main pass is within its far plane (ABV_K.low over it): horizon.js leaves it out
function abvStop(){if(!ABV.on)return;ABV.on=false;ABV.ck=0;ABV.ph='';ABV.drag=null;abvCard0();abvEl.classList.remove('on');abvBody('abv',false);} // at once: the menu, a death, tp() and at()
function abvCam(dt){ // the camera while the view is up (player.js camFrame)
  const P=player,c=camera.position,K=ABV_K;if(P.dead){abvStop();camFrame(1);return;}ABV.ck+=((ABV.clear&&ABV.ph!=='down'?1:0)-ABV.ck)*(1-Math.exp(-3*dt));if(ABV.ck<0.002)ABV.ck=0;if(P.lastHurt!==ABV.hurt&&(ABV.ph==='up'||ABV.ph==='view'))abvShow(false);
  if(ABV.ph==='view'){const kk=ABV.k,fx=(kk.KeyD||kk.ArrowRight?1:0)-(kk.KeyA||kk.ArrowLeft?1:0),fz=(kk.KeyS||kk.ArrowDown?1:0)-(kk.KeyW||kk.ArrowUp?1:0),e=1-Math.exp(-K.ease*dt),v=K.pan*ABV.h;ABV.vx+=(fx*v-ABV.vx)*e;ABV.vz+=(fz*v-ABV.vz)*e;
    const h1=ABV.h*Math.exp(Math.log(ABV.hT/ABV.h)*e),k=h1/ABV.h;ABV.h=h1;ABV.x=worldX(ABV.ax+(ABV.x-ABV.ax)*k+ABV.vx*dt,25);ABV.z=worldZ(ABV.az+(ABV.z-ABV.az)*k+ABV.vz*dt,25);
    const o=abvEye(_abvE);c.set(o.x,o.y,o.z);ABV.yaw=o.yaw;ABV.pit=o.pit;}
  else if(ABV.ph==='back'){const b=ABV.b;ABV.s=Math.min(1,ABV.s+dt/ABV.T);const s=0.35*ABV.s+0.65*smooth(0,1,ABV.s),k=Math.log(b.h1/b.h0),w=k>0.01?(Math.exp(k*s)-1)/(Math.exp(k)-1):s;ABV.h=ABV.hT=lerp(b.h0,b.h1,w);ABV.x=lerp(b.x0,b.x1,w);ABV.z=lerp(b.z0,b.z1,w);const o=abvEye(_abvE);c.set(o.x,o.y,o.z);ABV.yaw=o.yaw;ABV.pit=o.pit;}
  else{const down=ABV.ph==='down';const v=dt/ABV.T,o=down?abvHome(_abvE):abvEye(_abvE);
    ABV.s=Math.min(1,ABV.s+v);const s=0.35*ABV.s+0.65*smooth(0,1,ABV.s),far=down?ABV.ey-o.y:o.y-ABV.ey,k=Math.log(Math.max(far,K.h0*2)/K.h0),u=down?1-s:s,w=(Math.exp(k*u)-1)/(Math.exp(k)-1); // by even shares of the height's logarithm: each second as much farther as the last
    const t=smooth(down?0.4:0.05,down?0.97:0.65,ABV.s),q=down?1-w:w;c.set(lerp(ABV.ex,o.x,q),lerp(ABV.ey,o.y,q),lerp(ABV.ez,o.z,q));ABV.yaw=wrapA(ABV.yaw0+wrapA(o.yaw-ABV.yaw0)*t);ABV.pit=lerp(ABV.pit0,o.pit,t);
    if(ABV.s<1){const g=groundAt(c.x,c.z)+0.8;if(c.y<g)c.y=g;}}
  camSide(P,c,dt);applyCam();crvLookQ(ABV.yaw,ABV.pit);plight.position.set(P.g.position.x,P.g.position.y+1,P.g.position.z);camNearSet(camNearFor(P,T1));
  if(ABV.ph!=='view'&&ABV.s>=1){if(ABV.ph==='up')ABV.ph='view';else if(ABV.ph==='back')abvDown();else abvDone();}
  abvHud();}
function abvDone(){abvStop();CRV.lx=NaN;if(!isTouch&&mode==='play')tryLock();}
// ---------- to a place ----------
function abvGo(){ // off to the place picked: the trip is the map's own (crvGo) from where the animal is, and the eye falls to it from the view (abvFrom)
  const P=player,q=ABV.pick;if(!q||!CRV.on||!ABV.on||(ABV.ph!=='view'&&ABV.ph!=='up')||!P.g||P.dead)return false;const c=camera.position,x=c.x,y=c.y,z=c.z,yaw=ABV.yaw,pit=ABV.pit,ck=ABV.ck;abvStop();
  const h=abvHome(_abvE);c.set(h.x,h.y,h.z);if(!crvGo(q.x,crvMapY(q.x,q.z),q.z,CRV.mv==='fly'?'fly':'')){CRV.lx=NaN;return false;}
  const G=ABV_G,l=ABV_K.h0,w=Math.max(1,y-h.y)+l,D=Math.max(1,Math.hypot(x-h.x,z-h.z)),a=G.rise*D,r=-Math.asinh((l*l-w*w+a*a)/(2*w*a)),k=-Math.asinh((l*l-w*w-a*a)/(2*l*a))-r;
  CRV.go.from={x:x-h.x,y:y-h.y,z:z-h.z,yaw:yaw,pit:pit,s:0,T:clamp(G.T[0]+G.T[1]*Math.log2(l*(Math.exp(k)-1)/1000),G.T[2],G.T[3]),k:k,r:r,w:w,a:w/a};
  c.set(x,y,z);ABV.ck=ck;if(!isTouch)tryLock();return true;}
// T: s of the fall [base, a doubling of the height over 1 km (or of the height whose plain fall is as long a way), least, most]; rise: a view farther off than its height over this climbs first, to about half this times how far it is
const ABV_G={T:[1.1,0.2,0.9,4.2],rise:0.9};
// the trip's eye c, and what is left of the view's height and place on top of it: each moment as far, for how high it is, as the last (van Wijk and Nuij's way of zooming and panning at once, 2003; straight over the animal it is even shares of the
// height's logarithm). k is how long the way is so measured, r where on it the view starts, w its height, a its height over rise times how far off it is. To v11.401 the way sideways was timed by the height alone, and from 2.3 km up a view 90 km off went 1.4 km in its first frame
function abvFrom(F,c){
  const s=F.s,t=F.r+F.k*(0.12*(s*s*s-2*s*s+s)+s*s*(3-2*s)),C=Math.cosh(F.r),e=(F.w*C/Math.cosh(t)-ABV_K.h0)/(F.w-ABV_K.h0),q=1-F.a*(C*Math.tanh(t)-Math.sinh(F.r));c.x+=F.x*q;c.y+=F.y*e;c.z+=F.z*q;const g=groundAt(c.x,c.z)+0.8;if(c.y<g)c.y=g;}
// ---------- the page over it ----------
function abvRay(px,py,o){const c=camera.position,tn=Math.tan(camera.fov*Math.PI/360),d=_abvP.set((px/innerWidth*2-1)*tn*innerWidth/innerHeight,(1-py/innerHeight*2)*tn,-1).applyQuaternion(camera.quaternion);let y=0;if(d.y>-1e-3)return null; // the ground under a point of the screen: the curve's drop and the land's height, by turns
  for(let i=0;i<8;i++){const t=(y-c.y)/d.y,x=c.x+d.x*t,z=c.z+d.z*t,r=Math.hypot(x-c.x,z-c.z);o.x=x;o.z=z;if(!inWorld(x,z,30))return null;y=abvGround(x,z)-r*r/(2*HZ_R);}return o;}
function abvPx(x,y,z,o){const c=camera.position,r=Math.hypot(x-c.x,z-c.z),vx=x-c.x,vy=y-r*r/(2*HZ_R)-c.y,vz=z-c.z,q=camera.quaternion,on=(a,b,e)=>{_abvD.set(a,b,e).applyQuaternion(q);return vx*_abvD.x+vy*_abvD.y+vz*_abvD.z;},f=on(0,0,-1),k=innerHeight/2/Math.tan(camera.fov*Math.PI/360)/Math.max(f,1e-6);o.x=innerWidth/2+on(1,0,0)*k;o.z=innerHeight/2-on(0,1,0)*k;return f>0;}
function abvMark(el,on,x,y,z){let v=on&&abvPx(x,y,z,_abvE);el.style.opacity=v?'1':'0';if(v)el.style.transform='translate('+_abvE.x.toFixed(1)+'px,'+_abvE.z.toFixed(1)+'px)';}
function abvKm(h){return h<9950?(h/1000).toFixed(1):String(Math.round(h/1000));}
function abvHud(){const v=ABV.on&&(ABV.ph==='view'||ABV.ph==='up'&&!!ABV.pick),P=player;if(!v)return;const b=crvPos(P);abvMark(abvMe,true,b.x,Math.max(b.y,0),b.z);abvMark(abvAt,!!ABV.pick,ABV.pick?ABV.pick.x:0,ABV.pick?ABV.pick.y:0,ABV.pick?ABV.pick.z:0);abvLine(b);
  const s=abvKm(ABV.h)+' km up  ·  wheel  ·  drag'+(CRV.on?ABV.pick?'  ·  enter to go':'  ·  click a place':'')+'  ·  u clouds  ·  v back';if(s!==ABV.said){ABV.said=s;abvL.textContent=s;}}
function abvLine(b){if(!abvWay||!abvWay.setAttribute)return;const q=ABV.pick;let s='';if(q){const D=Math.hypot(q.x-b.x,q.z-b.z),up=clamp(D*CRV_GO.up[0],CRV_GO.up[1],CRV_GO.up[2]);let on=true; // the way as it will be flown: up over it and down, on the curve
    for(let i=0;i<=32&&on;i++){const t=i/32;on=abvPx(lerp(b.x,q.x,t),lerp(Math.max(b.y,0),q.y,t)+up*4*t*(1-t),lerp(b.z,q.z,t),_abvE);if(on)s+=_abvE.x.toFixed(1)+','+_abvE.z.toFixed(1)+' ';}
    if(!on)s='';on=abvPx(q.x,q.y,q.z,_abvE);abvBtn.style.transform='translate('+clamp(_abvE.x+16,8,innerWidth-130).toFixed(0)+'px,'+clamp(_abvE.z-13,8,innerHeight-80).toFixed(0)+'px)';const d='go<span>'+abvKm(D)+' km</span>';if(ABV.dist!==d){ABV.dist=d;abvBtn.innerHTML=d;}}
  if(s!==ABV.line){ABV.line=s;abvWay.setAttribute('points',s);}}
function abvCard0(){ABV.pick=null;abvBtn.classList.remove('on');abvMe.style.opacity='0';abvAt.style.opacity='0';abvLine(player.pos);}
function abvClick(px,py){if(!CRV.on)return;if(ABV.pick){abvPx(ABV.pick.x,ABV.pick.y,ABV.pick.z,_abvE);if(Math.hypot(_abvE.x-px,_abvE.z-py)<14){abvGo();return;}} // on the end of the way: go
  const p=abvRay(px,py,_abvE);if(!p)return;ABV.pick={x:p.x,y:Math.max(sampleH(p.x,p.z),0),z:p.z};abvBtn.classList.add('on');abvHud();}
function abvZoom(px,py,f){const K=ABV_K,p=abvRay(px,py,_abvE);ABV.hT=clamp(ABV.hT*f,K.low,K.top);if(p){ABV.ax=p.x;ABV.az=p.z;}else{ABV.ax=ABV.x;ABV.az=ABV.z;}}
if(abvEl){
  abvEl.addEventListener('mousedown',e=>{e.preventDefault();if(!ABV.on||e.button!==0||(ABV.ph!=='view'&&ABV.ph!=='up')||abvBtn.contains(/** @type {any} */(e.target)))return;ABV.drag=abvRay(e.clientX,e.clientY,{x:0,z:0});ABV.moved=0;ABV.mx=e.clientX;ABV.my=e.clientY;ABV.held=true;abvEl.classList.add('drag');});
  addEventListener('mousemove',e=>{if(!ABV.on||ABV.ph!=='view'||!(e.buttons&1)||!ABV.held)return;ABV.moved=Math.max(ABV.moved,Math.abs(e.clientX-ABV.mx)+Math.abs(e.clientY-ABV.my));if(ABV.moved<=ABV_K.drag)return;const p=ABV.drag&&abvRay(e.clientX,e.clientY,_abvE);if(!p)return; // the ground taken hold of stays under the hand
    ABV.x=worldX(ABV.x+ABV.drag.x-p.x,25);ABV.z=worldZ(ABV.z+ABV.drag.z-p.z,25);ABV.ax=ABV.x;ABV.az=ABV.z;ABV.hT=ABV.h;const o=abvEye(_abvE);camera.position.set(o.x,o.y,o.z);camera.updateMatrixWorld();});
  addEventListener('mouseup',e=>{if(!ABV.held)return;ABV.held=false;abvEl.classList.remove('drag');if(ABV.on&&(ABV.ph==='view'||ABV.ph==='up')&&ABV.moved<=ABV_K.drag)abvClick(e.clientX,e.clientY);ABV.drag=null;});
  abvEl.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();if(ABV.ph!=='view')return;abvZoom(e.clientX,e.clientY,e.deltaY>0?ABV_K.notch:1/ABV_K.notch);},{passive:false});
  abvEl.addEventListener('contextmenu',e=>e.preventDefault());
  abvBtn.addEventListener('click',e=>{e.stopPropagation();abvGo();});}
// its keys, before the game's own (capture): while it is up nothing else hears one but the readout's and the recorder's
function abvKey(e){const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?document.activeElement.tagName:'');if(!ABV.on){if(e.code==='KeyV'&&mode==='play'&&!showStats&&!typing&&!e.repeat&&!e.ctrlKey&&!e.metaKey)abvShow(true);return;}
  if(/^F\d|^Backquote$|^KeyM$/.test(e.code)||e.ctrlKey||e.metaKey)return;e.stopImmediatePropagation();if(/^(Arrow|Space|Tab)/.test(e.code))e.preventDefault();if(e.code==='Escape'){e.preventDefault();if(ABV.pick)abvCard0();else abvShow(false);return;}if(e.code==='KeyV'){if(!e.repeat)abvShow(false);return;}
  if(/^(Enter|NumpadEnter|Space)$/.test(e.code)&&!e.repeat)abvGo();if(e.code==='KeyU'&&!e.repeat)ABV.clear=!ABV.clear;if(ABV.ph==='view')ABV.k[e.code]=true;}
addEventListener('keyup',e=>{ABV.k[e.code]=false;});addEventListener('blur',()=>{ABV.k={};});
addEventListener('keydown',abvKey,true);
