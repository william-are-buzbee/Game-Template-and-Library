// above.js — the world from above (v11.379; BACKLOG C; the person, 22 Dec 2026: "world map being a realtime, low-poly zoomout of the actual gameworld", "fast travel that zooms out to the same thing",
// "view-only tool, where you can select which creature you'd like to begin inhabitting"). `v` in play: the eye rises off the animal until the island and the ones round it lie under it, north up, and `v` brings it
// back. It is the game, not a picture of it: horizon.js's far land and sea, the clouds and their shadows as they stand, the hour's light. The `n` map stays beside it (the person: "keep both maps yes").
//   the wheel zooms about the cursor, a drag or w a s d pans; the ring is where you are;
//   u puts the clouds aside, as on the `n` map: under a wet week's deck there is no island to see;
//   in creative mode a click draws the way to a place, and `go` takes you: what you are is the panel's (g), not asked here (the person, 23 Dec 2026).
// The world goes on underneath, as it does under the `n` map: the animal floats where it was left, and a wound or a death brings the eye down. In a plain game it is a view and nothing else.
// The eye never comes nearer the ground than ABV_K.low by itself: under that the land near it is the fine ground's (chunks.js, far.js), which stands round the animal alone.
// Two levels (v11.NNN; the person, 1 Jan 2027: "add a higher resolution layer so that when you press V, your character and the world in general is still rendered. Only upon wheeling up after that do you go to the
// higher level zoom. There could be a small visual that shows if youre in zoomed out mode or not"). `v` rises to the close one, over the animal: ABV_K.near m up, the main pass's world (abvFar), which stands round the
// animal, so the eye keeps to it (abvTie) and goes with it as it drifts. A turn of the wheel past the close one's top goes on up to the map, at the height it was last left at; one past the map's least, over the
// animal, comes down to the close one again. Between the two, where neither would be right for long, it does not stop. The rule at the right edge says which it is and how high, and a click on it goes to the other.
// To another place (v11.380, creative mode): a click draws the way there from where you are, and enter, `go` or a click on its end sets off. The eye drops back to the animal, which is picked up from where it stands and
// carried over as from the `n` map (creative.js crvGo). To v11.379 the eye went down to the place by itself (the person: "you click on a new area and just sort of materialize there … the act of flying from where you
// are to where you want to be … is infinitely more fun"; and of a first try that dived straight from the view: "I'm here, then I'm picked up and move over here").
const ABV={on:false,ph:'',s:0,T:1,x:0,z:0,h:0,hT:0,ax:0,az:0,hv:0,ex:0,ey:0,ez:0,yaw0:0,pit0:0,yaw:0,pit:0,hurt:0,drag:null,moved:0,mx:0,my:0,pick:null,said:'',clear:false,ck:0,held:false,vx:0,vz:0,k:{},b:null,line:'',dist:'',bx:0,bz:0,gh:null,gg:null,rule:'',out:0,far:false}; // far: on the way from one level to the other // bx, bz: where the animal was last step; gh, gg: whether its body is hidden, as in first person, and which body (abvGhost); ph: 'up', 'view', 'back', 'down'; s: the way's share; x, z: the ground under the view's middle; h: the eye over it (m), hT where the wheel has it going, ax, az the place that holds still meanwhile; hv: the height it opens at (kept); e, yaw0, pit0: where a way began; pick: the place clicked; v: the keys' pan, k its keys (its own: the game's `keys` would swim the animal); b: the way back to over the animal (abvShow); clear: the clouds put aside (u), ck how far they are (the sky's own threshold raised, atmosphere.js, so they thin and come back rather than blink)
// low, top m: the eye's least and most over the ground; open: the first time's height; notch: the wheel's; ease 1/s; pit: the look down at `low` and from `pitH` up; T: s of a way [base, a doubling of the height's more, least, most]; pan: heights a second;
// near: the close level's least and most over the animal; over: where it opens [over an animal no deeper than the second, else its depth less the third but no more than the fourth: under water, or the sea is all there is to see]; tie: how far
// the view's middle may be off the animal [share of the height, m]; rate: the most the height changes by, close or to and from the map (its logarithm's, 1/s); stop: abvZoom; ring: the ring is not drawn over an animal this long on the screen [fading from, gone by, px]; nT: T of a way to the close level or from it
const ABV_K={near:[12,600],over:[60,20,4,40],tie:[0.6,15],rate:2.6,stop:0.93,ring:[18,36],nT:[0.55,0.21,0.9,2],low:2300,top:210000,open:42000,notch:1.22,ease:7,pit:[-0.85,-1.42],pitN:-1.1,pitH:60000,T:[1.7,0.24,2.2,5.6],h0:8,pan:0.7,drag:5};
const abvEl=document.getElementById('abv'),abvL=document.getElementById('abvl'),abvMe=document.getElementById('abvme'),abvAt=document.getElementById('abvat'),abvBtn=document.getElementById('abvgo'),abvWay=document.getElementById('abvway'),abvRule=document.getElementById('abvz'),abvTick=document.getElementById('abvzt');
const _abvP=V3(0,0,0),_abvD=V3(0,0,0),_abvE={x:0,y:0,z:0,yaw:0,pit:0};
function abvGround(x,z){return Math.max(0,sampleH(x,z));}
function abvPitch(h){const K=ABV_K;if(h<K.low)return lerp(K.pitN,K.pit[0],clamp(Math.log(h/K.near[0])/Math.log(K.low/K.near[0]),0,1));const u=clamp(Math.log(h/K.low)/Math.log(K.pitH/K.low),0,1);return lerp(K.pit[0],K.pit[1],u);}
function abvUp(h){return clamp((h-ABV_K.near[1])/(ABV_K.low-ABV_K.near[1]),0,1);} // 0 at the close level, 1 at the map
function abvEye(o){const K=ABV_K,p=abvPitch(ABV.h),u=abvUp(ABV.h);o.x=ABV.x;o.z=ABV.z+ABV.h/Math.tan(-p);o.yaw=0;o.pit=p;if(u===1){o.y=Math.max(abvGround(ABV.x,ABV.z)+ABV.h,abvGround(o.x,o.z)+K.low);return o;} // the eye that looks at x, z from h up: south of it, looking north
  const y=lerp(crvPos(player).y,abvGround(ABV.x,ABV.z),u)+ABV.h;o.y=Math.max(y,lerp(groundAt(o.x,o.z)+2,abvGround(o.x,o.z)+K.low,u));return o;} // close, its height is over the animal, wherever in the water or the air that is
function abvOpen(y){const O=ABV_K.over,d=TIDE-y;return d<=O[1]?O[0]:Math.min(O[3],d-O[2]);} // how high over an animal at y the close level opens
function abvTie(h){const T=ABV_K.tie;return T[0]*h+T[1];}
function abvHeld(b,dt){const dx=ABV.x-b.x,dz=ABV.z-b.z,D=Math.sqrt(dx*dx+dz*dz),R=abvTie(ABV.h);if(ABV.h>=ABV_K.low||D<=R)return;const q=(1-R/D)*(1-Math.exp(-8*dt));ABV.x-=dx*q;ABV.z-=dz*q;ABV.ax-=dx*q;ABV.az-=dz*q;}
// in first person the body is not drawn (scene.js ghostBody): from above it is, once the eye is off it
function abvGhost(c){const P=player;if(!P.g)return;const g=P.fp&&c.distanceTo(P.g.position)<Math.max(3,1.6*P.clade.size);if(g===ABV.gh&&ABV.gg===P.g)return;ABV.gh=g;ABV.gg=P.g;if(P.fp)ghostBody(P.g,g);}
function abvHome(o){const P=player,b=crvPos(P);if(CRV.mv==='cam'||CRV.go&&CRV.go.cam){o.x=P.pos.x;o.y=P.pos.y;o.z=P.pos.z;o.yaw=P.yaw;o.pit=P.pitch;return o;}
  crvEnd(b.x,b.y,b.z,P.yaw,P.pitch,false,_abvD);o.x=_abvD.x;o.y=_abvD.y;o.z=_abvD.z;o.yaw=P.yaw;o.pit=P.pitch-(P.fp?0:camDip(P.clade));return o;} // where the camera stands when the view is not up
function abvBody(c,on){const b=document.body;if(b&&b.classList)b.classList.toggle(c,on);} // the tests' page has none
function abvKeys(){for(const k in keys)keys[k]=false;ABV.k={};mouseGrab=false;drag=null;}
function abvShow(on){const P=player;if(on){if(ABV.on||mode!=='play'||!P.g||P.dead||CRV.mv==='go'||wmap.open||fxOpen)return;
    crvShow(false);unlock();abvKeys();const c=camera.position;ABV.on=true;ABV.ph='up';ABV.s=0;ABV.ex=c.x;ABV.ey=c.y;ABV.ez=c.z;const h=abvHome(_abvE);ABV.yaw0=h.yaw;ABV.pit0=h.pit;ABV.hurt=P.lastHurt;ABV.vx=ABV.vz=0;
    const b=crvPos(P);ABV.x=ABV.bx=b.x;ABV.z=ABV.bz=b.z;ABV.h=ABV.hT=abvOpen(b.y);ABV.gh=null;ABV.out=0;ABV.far=false;ABV.ax=ABV.x;ABV.az=ABV.z;abvTime();abvCard0();abvEl.classList.add('on');abvBody('abv',true);return;}
  if(!ABV.on||ABV.ph==='down'||ABV.ph==='back')return;if(ABV.ph==='view'){if(ABV.hT>=ABV_K.low)ABV.hv=ABV.hT;if(abvBack(1.1,false))return;}
  abvDown();}
// the view's middle more than `off` of its height from the animal: out until both places are in sight, over the animal, and then down (or it would skim the sea all the way), to the animal or to the close level
function abvBack(off,near){const b=crvPos(player),D=Math.hypot(b.x-ABV.x,b.z-ABV.z);if(ABV.h<ABV_K.low||D<=off*ABV.h)return false;
  const h1=Math.min(ABV_K.top,Math.max(ABV.h,D*0.9));ABV.b={x0:ABV.x,z0:ABV.z,h0:ABV.h,x1:b.x,z1:b.z,h1:h1,near:near};ABV.ph='back';ABV.s=0;ABV.T=clamp(0.7+0.4*Math.log(h1/ABV.h)+0.25*D/h1,0.9,4);abvCard0();if(!near)abvEl.classList.remove('on');return true;}
function abvDown(){ABV.ph='down';ABV.s=0;const c=camera.position;ABV.ex=c.x;ABV.ey=c.y;ABV.ez=c.z;ABV.yaw0=ABV.yaw;ABV.pit0=ABV.pit;abvTime();abvCard0();abvEl.classList.remove('on');}
function abvTime(){const K=ABV_K,up=ABV.ph==='up'?ABV.h:Math.max(ABV.ey-abvHome(_abvE).y,10),T=up<K.low?K.nT:K.T;ABV.T=clamp(T[0]+T[1]*Math.log2(1+up/K.h0),T[2],T[3]);}
function abvFar(){return ABV.on&&(ABV.ph==='view'||ABV.ph==='back')&&ABV.h>=ABV_K.low*0.999;} // nothing of the main pass is within its far plane (ABV_K.low over it): horizon.js leaves it out
function abvStop(){if(!ABV.on)return;if(ABV.gh!==null&&player.fp&&player.g)ghostBody(player.g,true);ABV.gh=null;ABV.on=false;ABV.ck=0;ABV.ph='';ABV.drag=null;abvCard0();abvEl.classList.remove('on');abvBody('abv',false);} // at once: the menu, a death, tp() and at()
function abvCam(dt){ // the camera while the view is up (player.js camFrame)
  const P=player,c=camera.position,K=ABV_K;if(P.dead){abvStop();camFrame(1);return;}ABV.ck+=((ABV.clear&&ABV.ph!=='down'?1:0)-ABV.ck)*(1-Math.exp(-3*dt));if(ABV.ck<0.002)ABV.ck=0;if(P.lastHurt!==ABV.hurt&&(ABV.ph==='up'||ABV.ph==='view'))abvShow(false);
  if(ABV.ph==='view'||ABV.ph==='up'){const b=crvPos(P),dx=b.x-ABV.bx,dz=b.z-ABV.bz;if(ABV.h<K.low){ABV.x+=dx;ABV.z+=dz;ABV.ax+=dx;ABV.az+=dz;}ABV.bx=b.x;ABV.bz=b.z;} // close, it goes with the animal
  if(ABV.ph==='view'){const kk=ABV.k,fx=(kk.KeyD||kk.ArrowRight?1:0)-(kk.KeyA||kk.ArrowLeft?1:0),fz=(kk.KeyS||kk.ArrowDown?1:0)-(kk.KeyW||kk.ArrowUp?1:0),e=1-Math.exp(-K.ease*dt),v=K.pan*ABV.h;ABV.vx+=(fx*v-ABV.vx)*e;ABV.vz+=(fz*v-ABV.vz)*e;
    const b=crvPos(P),v0=Math.log(ABV.hT/ABV.h),v1=ABV.far||ABV.h<K.low*0.999?K.rate*dt:9,h1=Math.abs(v0)<5e-4?ABV.hT:ABV.h*Math.exp(clamp(v0*e,-v1,v1)),k=h1/ABV.h;if(Math.abs(v0)<0.05)ABV.far=false;ABV.h=h1;ABV.x=worldX(ABV.ax+(ABV.x-ABV.ax)*k+ABV.vx*dt,25);ABV.z=worldZ(ABV.az+(ABV.z-ABV.az)*k+ABV.vz*dt,25);abvHeld(b,dt);
    const o=abvEye(_abvE);c.set(o.x,o.y,o.z);ABV.yaw=o.yaw;ABV.pit=o.pit;}
  else if(ABV.ph==='back'){const b=ABV.b;ABV.s=Math.min(1,ABV.s+dt/ABV.T);const s=0.35*ABV.s+0.65*smooth(0,1,ABV.s),k=Math.log(b.h1/b.h0),w=k>0.01?(Math.exp(k*s)-1)/(Math.exp(k)-1):s;ABV.h=ABV.hT=lerp(b.h0,b.h1,w);ABV.x=lerp(b.x0,b.x1,w);ABV.z=lerp(b.z0,b.z1,w);const o=abvEye(_abvE);c.set(o.x,o.y,o.z);ABV.yaw=o.yaw;ABV.pit=o.pit;}
  else{const down=ABV.ph==='down';const v=dt/ABV.T,o=down?abvHome(_abvE):abvEye(_abvE);
    ABV.s=Math.min(1,ABV.s+v);const s=0.35*ABV.s+0.65*smooth(0,1,ABV.s),far=down?ABV.ey-o.y:o.y-ABV.ey,k=Math.log(Math.max(far,K.h0*2)/K.h0),u=down?1-s:s,w=(Math.exp(k*u)-1)/(Math.exp(k)-1); // by even shares of the height's logarithm: each second as much farther as the last
    const t=smooth(down?0.4:0.05,down?0.97:0.65,ABV.s),q=down?1-w:w;c.set(lerp(ABV.ex,o.x,q),lerp(ABV.ey,o.y,q),lerp(ABV.ez,o.z,q));ABV.yaw=wrapA(ABV.yaw0+wrapA(o.yaw-ABV.yaw0)*t);ABV.pit=lerp(ABV.pit0,o.pit,t);
    if(ABV.s<1){const g=groundAt(c.x,c.z)+0.8;if(c.y<g)c.y=g;}}
  abvGhost(c);camSide(P,c,dt);applyCam();crvLookQ(ABV.yaw,ABV.pit);plight.position.set(P.g.position.x,P.g.position.y+1,P.g.position.z);camNearSet(camNearFor(P,T1));
  if(ABV.ph!=='view'&&ABV.s>=1){if(ABV.ph==='up')ABV.ph='view';else if(ABV.ph==='back'){if(ABV.b.near){ABV.ph='view';abvNear();}else abvDown();}else abvDone();}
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
function abvRay(px,py,o,at){const c=camera.position,near=ABV.h<ABV_K.low,wet=c.y<TIDE,tn=Math.tan(camera.fov*Math.PI/360),d=_abvP.set((px/innerWidth*2-1)*tn*innerWidth/innerHeight,(1-py/innerHeight*2)*tn,-1).applyQuaternion(camera.quaternion);let y=near?at?c.y-ABV.h:crvPos(player).y:0;if(d.y>-1e-3||y>c.y-1)return null; // the ground under a point of the screen: the curve's drop and the land's height, by turns; close, the level of the animal, which its height is over, or with `at` the ground there, or the floor from under water
  for(let i=0;i<8;i++){const t=(y-c.y)/d.y,x=c.x+d.x*t,z=c.z+d.z*t,r=Math.hypot(x-c.x,z-c.z);o.x=x;o.z=z;if(!inWorld(x,z,30))return null;if(near&&!at)break;y=Math.min(wet?sampleH(x,z):abvGround(x,z)-r*r/(2*HZ_R),c.y-1);}return o;}
function abvPx(x,y,z,o){const c=camera.position,r=Math.hypot(x-c.x,z-c.z),vx=x-c.x,vy=y-r*r/(2*HZ_R)-c.y,vz=z-c.z,q=camera.quaternion,on=(a,b,e)=>{_abvD.set(a,b,e).applyQuaternion(q);return vx*_abvD.x+vy*_abvD.y+vz*_abvD.z;},f=on(0,0,-1),k=innerHeight/2/Math.tan(camera.fov*Math.PI/360)/Math.max(f,1e-6);o.x=innerWidth/2+on(1,0,0)*k;o.z=innerHeight/2-on(0,1,0)*k;return f>0;}
function abvMark(el,on,x,y,z){let v=on&&abvPx(x,y,z,_abvE);el.style.opacity=v?'1':'0';if(v)el.style.transform='translate('+_abvE.x.toFixed(1)+'px,'+_abvE.z.toFixed(1)+'px)';}
function abvKm(h){return h<100?h.toFixed(0)+' m':h<995?10*Math.round(h/10)+' m':abvKm1(h)+' km';}
function abvKm1(h){return h<9950?(h/1000).toFixed(1):String(Math.round(h/1000));}
function abvHud(){const v=ABV.on&&(ABV.ph==='view'||ABV.ph==='up'&&!!ABV.pick),P=player;if(!v)return;const b=crvPos(P);abvMark(abvMe,true,b.x,ABV.h<ABV_K.low?b.y:Math.max(b.y,0),b.z);{const R=ABV_K.ring,o=1-smooth(R[0],R[1],2*P.clade.size/ABV.h*-Math.sin(ABV.pit)*innerHeight/2/Math.tan(camera.fov*Math.PI/360));if(o<1)abvMe.style.opacity=o.toFixed(2);}abvMark(abvAt,!!ABV.pick,ABV.pick?ABV.pick.x:0,ABV.pick?ABV.pick.y:0,ABV.pick?ABV.pick.z:0);abvLine(b);
  abvScale();const s=abvKm(ABV.h)+' up  ·  '+(ABV.hT<ABV_K.low?'wheel out for the map':'wheel')+'  ·  drag'+(CRV.on?ABV.pick?'  ·  enter to go':'  ·  click a place':'')+(ABV.hT<ABV_K.low?'':'  ·  u clouds')+'  ·  v back';if(s!==ABV.said){ABV.said=s;abvL.textContent=s;}}
function abvLine(b){if(!abvWay||!abvWay.setAttribute)return;const q=ABV.pick;let s='';if(q){const D=Math.hypot(q.x-b.x,q.z-b.z),up=clamp(D*CRV_GO.up[0],CRV_GO.up[1],CRV_GO.up[2]);let on=true; // the way as it will be flown: up over it and down, on the curve
    for(let i=0;i<=32&&on;i++){const t=i/32;on=abvPx(lerp(b.x,q.x,t),lerp(Math.max(b.y,0),q.y,t)+up*4*t*(1-t),lerp(b.z,q.z,t),_abvE);if(on)s+=_abvE.x.toFixed(1)+','+_abvE.z.toFixed(1)+' ';}
    if(!on)s='';on=abvPx(q.x,q.y,q.z,_abvE);abvBtn.style.transform='translate('+clamp(_abvE.x+16,8,innerWidth-130).toFixed(0)+'px,'+clamp(_abvE.z-13,8,innerHeight-80).toFixed(0)+'px)';const d='go<span>'+abvKm(D)+'</span>';if(ABV.dist!==d){ABV.dist=d;abvBtn.innerHTML=d;}}
  if(s!==ABV.line){ABV.line=s;abvWay.setAttribute('points',s);}}
// the rule at the right edge: the two levels one over the other, each by the logarithm of its heights, a tick where the eye is, the one it is at lit
function abvScale(){if(!abvRule||!abvTick)return;const K=ABV_K,far=ABV.hT>=K.low,h=ABV.h,A=h<K.low?K.near:[K.low,K.top],v=clamp(Math.log(h/A[0])/Math.log(A[1]/A[0]),0,1),s=(h<K.low?'n':'f')+Math.round(v*200)+far;if(s===ABV.rule)return;ABV.rule=s;
  abvRule.classList[far?'add':'remove']('far');abvTick.style.top=(100*(h<K.low?1-ABV_RULE[1]*v:ABV_RULE[0]*(1-v))).toFixed(1)+'%';}
const ABV_RULE=[0.56,0.36]; // the share of the rule that is the map's, from its top, and the close level's, from its foot (shell.html #abvz)
function abvLevel(){if(!ABV.on||ABV.ph!=='view')return;if(ABV.hT<ABV_K.low){ABV.hT=ABV.hv||ABV_K.open;ABV.far=true;ABV.ax=ABV.x;ABV.az=ABV.z;return;}ABV.hv=ABV.hT;if(!abvBack(0.5,true))abvNear();} // to the other one
function abvNear(){const b=crvPos(player);ABV.hT=abvOpen(b.y);ABV.far=true;ABV.ax=b.x;ABV.az=b.z;}
function abvCard0(){ABV.pick=null;abvBtn.classList.remove('on');abvMe.style.opacity='0';abvAt.style.opacity='0';abvLine(player.pos);}
function abvClick(px,py){if(!CRV.on)return;if(ABV.pick){abvPx(ABV.pick.x,ABV.pick.y,ABV.pick.z,_abvE);if(Math.hypot(_abvE.x-px,_abvE.z-py)<14){abvGo();return;}} // on the end of the way: go
  const p=abvRay(px,py,_abvE,true);if(!p)return;ABV.pick={x:p.x,y:Math.max(sampleH(p.x,p.z),0),z:p.z};abvBtn.classList.add('on');abvHud();}
// A hard turn of the wheel stops at the end of a level, and the next goes on: only once the eye has come there (K.stop of the way) does it go to the other. ABV.out: how high the wheel goes out to, K.low once it has come in by it, so that one notch undoes the other
function abvZoom(px,py,f){const K=ABV_K,N=K.near,h=ABV.hT;let p=abvRay(px,py,_abvE);if(h<K.low){if(f>1&&h>N[1]*0.999){if(ABV.h<N[1]*K.stop)return;ABV.hT=ABV.out||ABV.hv||K.open;ABV.far=true;p=null;}else ABV.hT=clamp(h*f,N[0],N[1]);}
  else if(f<1&&h<K.low*1.001){const b=crvPos(player);if(ABV.h*K.stop<K.low&&Math.hypot(b.x-ABV.x,b.z-ABV.z)<1.5*abvTie(K.low)){ABV.out=K.low;ABV.hT=N[1];ABV.far=true;p=null;}}else ABV.hT=clamp(h*f,K.low,K.top);if(p){ABV.ax=p.x;ABV.az=p.z;}else{ABV.ax=ABV.x;ABV.az=ABV.z;}}
if(abvEl){
  abvEl.addEventListener('mousedown',e=>{e.preventDefault();if(!ABV.on||e.button!==0||(ABV.ph!=='view'&&ABV.ph!=='up')||abvBtn.contains(/** @type {any} */(e.target))||abvRule&&abvRule.contains&&abvRule.contains(/** @type {any} */(e.target)))return;ABV.drag=abvRay(e.clientX,e.clientY,{x:0,z:0});ABV.moved=0;ABV.mx=e.clientX;ABV.my=e.clientY;ABV.held=true;abvEl.classList.add('drag');});
  addEventListener('mousemove',e=>{if(!ABV.on||ABV.ph!=='view'||!(e.buttons&1)||!ABV.held)return;ABV.moved=Math.max(ABV.moved,Math.abs(e.clientX-ABV.mx)+Math.abs(e.clientY-ABV.my));if(ABV.moved<=ABV_K.drag)return;const p=ABV.drag&&abvRay(e.clientX,e.clientY,_abvE);if(!p)return; // the ground taken hold of stays under the hand
    ABV.x=worldX(ABV.x+ABV.drag.x-p.x,25);ABV.z=worldZ(ABV.z+ABV.drag.z-p.z,25);ABV.ax=ABV.x;ABV.az=ABV.z;ABV.hT=ABV.h;const o=abvEye(_abvE);camera.position.set(o.x,o.y,o.z);camera.updateMatrixWorld();});
  addEventListener('mouseup',e=>{if(!ABV.held)return;ABV.held=false;abvEl.classList.remove('drag');if(ABV.on&&(ABV.ph==='view'||ABV.ph==='up')&&ABV.moved<=ABV_K.drag)abvClick(e.clientX,e.clientY);ABV.drag=null;});
  abvEl.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();if(ABV.ph!=='view')return;abvZoom(e.clientX,e.clientY,e.deltaY>0?ABV_K.notch:1/ABV_K.notch);},{passive:false});
  abvEl.addEventListener('contextmenu',e=>e.preventDefault());
  abvBtn.addEventListener('click',e=>{e.stopPropagation();abvGo();});if(abvRule)abvRule.addEventListener('click',e=>{e.stopPropagation();abvLevel();});}
// its keys, before the game's own (capture): while it is up nothing else hears one but the readout's and the recorder's
function abvKey(e){const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?document.activeElement.tagName:'');if(!ABV.on){if(e.code==='KeyV'&&mode==='play'&&!showStats&&!typing&&!e.repeat&&!e.ctrlKey&&!e.metaKey)abvShow(true);return;}
  if(/^F\d|^Backquote$|^KeyM$/.test(e.code)||e.ctrlKey||e.metaKey)return;e.stopImmediatePropagation();if(/^(Arrow|Space|Tab)/.test(e.code))e.preventDefault();if(e.code==='Escape'){e.preventDefault();if(ABV.pick)abvCard0();else abvShow(false);return;}if(e.code==='KeyV'){if(!e.repeat)abvShow(false);return;}
  if(/^(Enter|NumpadEnter|Space)$/.test(e.code)&&!e.repeat)abvGo();if(e.code==='KeyU'&&!e.repeat)ABV.clear=!ABV.clear;if(ABV.ph==='view')ABV.k[e.code]=true;}
addEventListener('keyup',e=>{ABV.k[e.code]=false;});addEventListener('blur',()=>{ABV.k={};});
addEventListener('keydown',abvKey,true);
