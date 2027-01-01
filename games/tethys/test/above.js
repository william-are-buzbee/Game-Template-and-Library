// The world from above (v11.379; src/above.js, and what horizon.js draws for it): the whole bundle, driven through the frame loop by its keys and its mouse. Fails when the way up or down jumps or ends in the wrong
// place, when v does not open close over the animal with the near world drawn, or a turn of the wheel takes it from one level to the other unasked (v11.NNN), when the animal moves or hears the keys while the view is up, when the wheel or a drag lets go of the ground under the cursor, when a plain game can go anywhere by it, when a wound leaves the eye up there,
// when in creative mode a click does more than draw the way, when go does not come down to the animal before it is picked up, or leaves from or ends anywhere else, or with no ground there, when the far sea's wide map is not the
// world's. `node test/above.js`; TIER=low; PART=1 or 2, a half of it.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__a={ABV,ABV_K,CRV,CRV_K,player,keys,camera,abvKey,abvShow,abvGo,abvClick,abvZoom,abvRay,abvPx,abvEye,abvHome,abvOpen,abvTie,abvFar,abvLevel,toggleFP,MATGHOST,abvGround,crvDo,crvMode,crvReady,crvPos,farPending,manageFar,startNew,founderClade,sampleH,sample,waterColor,plankTexel,waveEnergy,SPAWN,envW,NF,DEFS,WW,wwGen,hzRim,HZ_R,HZ_FAR,FM_SCALE,FAR,WX0,WX1,WZ0,WZ1,fadeEl,camNote,groundAt,saveRecord,ISLANDS,get mode(){return mode;},get TIDE(){return TIDE;}};';
const tmp=path.join(require('os').tmpdir(),'tethys_above'+(process.env.TIER||'')+(process.env.PART||'')+'.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';global.devicePixelRatio=1;
require('./stub.js');require('./geo.js')(global.THREE);
const M=new Map();if(!global.localStorage)global.localStorage={getItem:k=>M.has(k)?M.get(k):null,setItem:(k,v)=>{M.set(k,String(v));},removeItem:k=>{M.delete(k);},key:i=>[...M.keys()][i],get length(){return M.size;}};if(global.window&&global.window!==global)global.window.localStorage=global.localStorage;
require(tmp);
const X=global.__a,P=X.player,A=X.ABV,K=X.ABV_K,C=X.CRV,cam=X.camera;let fails=0;
const check=(ok,msg)=>{if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);};
const step=n=>{for(let i=0;i<n;i++)global.__step(1);};
const key=c=>{let stop=false;const e={code:c,preventDefault(){},stopImmediatePropagation(){stop=true;}};X.abvKey(e);if(!stop)for(const f of global.__h['win:keydown']||[])if(f!==X.abvKey)f(e);};
const way=()=>{let n=0,black=0,rough=0,ld=0,low=1e9;const last=cam.position.clone();while((C.mv==='go'||A.on&&A.ph!=='view')&&n<60*30){global.__step(1);n++;if(+X.fadeEl.style.opacity>0)black++;const c=cam.position,d=c.distanceTo(last),over=Math.max(c.y-X.abvGround(c.x,c.z),20);rough=Math.max(rough,Math.min(d/over,n>1?Math.abs(d-ld)/Math.max(d,ld):1));ld=d;low=Math.min(low,c.y-X.sampleH(c.x,c.z));last.copy(c);}return {s:n/60,black:black,rough:rough,last:ld,low:low};}; // rough: the most the eye moves in a frame, a share of its height, or where it goes fast and low, how much that changes from one frame to the next
const under=(x,y)=>{const o={x:0,z:0};return X.abvRay(x,y,o)?o:null;},PART=process.env.PART||'';
const wheel=(f,n)=>{X.abvZoom(innerWidth/2,innerHeight/2,f);step(n||1);};
// from the close level to the map, as by hand: out to the close one's top, and one notch more
const high=()=>{key('KeyV');const a=way();wheel(1e3,150);wheel(K.notch,150);return a;};
X.startNew(X.founderClade('needle'));step(60);
if(PART!=='2'){
// 1 up, in a plain game
const p0=P.pos.clone();key('KeyV');check(A.on&&A.ph==='up','v raises the eye');{const a=way();check(A.ph==='view'&&a.s>0.5&&a.s<2.5&&!a.black,'up in '+a.s.toFixed(1)+' s, nothing cut to black');check(a.rough<0.2,'and no jump: at most '+(100*a.rough).toFixed(0)+'% a frame');check(a.low>0,'clear of the ground');}
const mid=y=>{const m={};X.abvPx(P.pos.x,y,P.pos.z,m);return Math.hypot(m.x-innerWidth/2,m.z-innerHeight/2);};
// the close level (v11.NNN)
check(Math.abs(A.h-X.abvOpen(P.pos.y))<0.5&&A.h<=K.near[1]&&!X.abvFar(),'close over it, '+A.h.toFixed(0)+' m up, the near world drawn');check(mid(P.pos.y)<12,'the animal '+mid(P.pos.y).toFixed(1)+' px off the middle');
check(X.abvOpen(X.TIDE-10)===K.over[0]&&[30,60,400].every(d=>{const h=X.abvOpen(X.TIDE-d);return h>=K.near[0]&&h<=d-4;}),'over a deep one it opens under the water');
{const dx=A.x-P.pos.x;for(let i=0;i<60;i++){P.pos.x+=0.1;step(1);}const d=Math.abs(A.x-P.pos.x-dx);check(d<0.3,'as it drifts the view goes with it ('+d.toFixed(2)+' m off)');for(let i=0;i<60;i++){P.pos.x-=0.1;step(1);}}
A.k={KeyD:true};step(300);{const d=Math.hypot(A.x-P.pos.x,A.z-P.pos.z);check(d>5&&d<1.4*X.abvTie(A.h),'the keys pan it, and never far off the animal: '+d.toFixed(0)+' m');}A.k={};
{let top=0,n=0,last=A.h,r=0;for(let i=0;i<40;i++)X.abvZoom(innerWidth/2,innerHeight/2,K.notch);for(;n<200;n++){step(1);top=Math.max(top,A.h);r=Math.max(r,Math.abs(Math.log(A.h/last)));last=A.h;}check(Math.abs(top-K.near[1])<5&&!X.abvFar(),'a hard turn of the wheel stops at its top, '+top.toFixed(0)+' m');check(r<1.1*K.rate/60,'no faster than '+(100*r).toFixed(1)+'% a frame');}
wheel(1e-3,200);check(Math.abs(A.h-K.near[0])<0.5,'and in, '+A.h.toFixed(0)+' m');
{const nm=()=>{let n=0;P.g.traverse(o=>{if(o.isMesh&&o.material===X.MATGHOST)n++;});return n;};key('KeyV');way();X.toggleFP();step(5);const a=nm();key('KeyV');way();const b=nm();key('KeyV');way();const c=nm();X.toggleFP();check(a>0&&b===0&&c===a&&nm()===0,'in first person its body is drawn from above, and hidden again after ('+[a,b,c]+')');key('KeyV');way();}
// the map
wheel(1e3,150);wheel(K.notch,1);{let r=0,n=0;const last=cam.position.clone();while(Math.abs(A.h-A.hT)>0.01*A.hT&&n++<600){step(1);r=Math.max(r,cam.position.distanceTo(last)/cam.position.y);last.copy(cam.position);}check(r<0.12,'one notch more and it goes up to the map, '+(n/60).toFixed(1)+' s, no jump ('+(100*r).toFixed(0)+'%)');}
step(60);{const o=X.abvEye({});check(Math.abs(cam.position.y-o.y)<1&&Math.abs(A.h-K.open)<0.01*K.open&&X.abvFar(),'it stands '+(cam.position.y/1000).toFixed(1)+' km up');check(mid(0)<12,'over the animal: it is '+mid(0).toFixed(1)+' px off the middle');}
key('KeyW');step(60);check(!X.keys.KeyW,'its keys are its own');check(A.vz<0&&P.pos.distanceTo(p0)<25,'w pans the view, and the animal does not swim off ('+P.pos.distanceTo(p0).toFixed(1)+' m)');A.k={};step(60);
// 2 the mouse: the ground under the cursor holds through the wheel and a drag
{const px=innerWidth*0.63,py=innerHeight*0.41;let a=under(px,py);X.abvZoom(px,py,1/3);step(150);let b=under(px,py);check(Math.hypot(a.x-b.x,a.z-b.z)<0.06*A.h,'the wheel zooms about the cursor: from '+(K.open/1000)+' to '+(A.h/1000).toFixed(1)+' km, the ground under it '+Math.hypot(a.x-b.x,a.z-b.z).toFixed(0)+' m off');
  const ev=(t,x,y)=>({type:t,button:0,buttons:1,clientX:x,clientY:y,target:null,preventDefault(){}});const cl=new Set(),el=global.document.getElementById('abv');el.classList={add:k=>cl.add(k),remove:k=>cl.delete(k),contains:k=>cl.has(k),toggle(){}};global.document.getElementById('abvgo').contains=()=>false;
  const fire=(w,e)=>{for(const f of global.__h[w]||[])f(e);};a=under(px,py);fire('abv:mousedown',ev('mousedown',px,py));for(let i=1;i<=20;i++){fire('win:mousemove',ev('mousemove',px-9*i,py+5*i));step(1);}b=under(px-180,py+100);fire('win:mouseup',ev('mouseup',px-180,py+100));check(b&&Math.hypot(a.x-b.x,a.z-b.z)<0.02*A.h,'a drag holds it: '+Math.hypot(a.x-b.x,a.z-b.z).toFixed(0)+' m off at '+(A.h/1000).toFixed(1)+' km');}
for(let i=0;i<60;i++)X.abvZoom(innerWidth/2,innerHeight/2,K.notch);step(200);check(Math.abs(A.h-K.top)<0.01*K.top,'out to '+(A.h/1000).toFixed(0)+' km and no farther');{const h=cam.position.y;check(X.hzRim(h)>Math.sqrt(2*X.HZ_R*h),'the far sea reaches past the horizon there ('+(X.hzRim(h)/1000).toFixed(0)+' km)');}
for(let i=0;i<60;i++)X.abvZoom(innerWidth/2,innerHeight/2,1/K.notch);step(200);{let lo=1e9;for(let i=0;i<30;i++){A.ax=A.x+=700;A.az=A.z-=350;step(2);lo=Math.min(lo,cam.position.y-X.abvGround(cam.position.x,cam.position.z));}check(lo>X.FAR*1.05,'and down to '+lo.toFixed(0)+' m over whatever is there, past the near world\'s end ('+X.FAR+')');wheel(1/K.notch,60);check(A.h>=K.low*0.999,'away from the animal it comes no lower');}
// 3 it is a view
{const x=P.pos.clone();X.abvClick(innerWidth/2,innerHeight/2);check(!A.pick&&!X.abvGo()&&P.pos.distanceTo(x)<3,'in a plain game a click goes nowhere');M.delete('tethys.cam');X.camNote();check(!M.has('tethys.cam'),'the title screen does not take its place for the animal\'s');}
key('KeyV');{const a=way();check(!A.on&&!a.black&&a.rough<0.2,'v brings it back in '+a.s.toFixed(1)+' s, no jump ('+(100*a.rough).toFixed(0)+'%)');check(cam.position.distanceTo(P.pos)<P.clade.cam+8,'behind the animal ('+cam.position.distanceTo(P.pos).toFixed(1)+' m)');const c=cam.position.clone();step(1);check(cam.position.distanceTo(c)<1,'and the play\'s own camera takes it from there');}
A.hv=0;high();wheel(1e-3,200);check(Math.abs(A.h-K.low)<0.01*K.low,'over the animal the wheel stops at the map\'s least too');wheel(1/K.notch,150);check(Math.abs(A.h-K.near[1])<5&&!X.abvFar()&&mid(P.pos.y)<12,'and one notch more comes down to the close level, '+A.h.toFixed(0)+' m');wheel(K.notch,150);check(Math.abs(A.h-K.low)<0.01*K.low,'one back undoes it');
X.abvLevel();step(150);check(Math.abs(A.h-X.abvOpen(P.pos.y))<1,'the rule\'s click goes to the close level');X.abvLevel();step(200);check(X.abvFar(),'and to the map');A.ax=A.x+=40000*(A.x>120000?-1:1);step(5);X.abvLevel();{const a=way();step(200);check(A.ph==='view'&&!a.black&&a.rough<0.2&&!X.abvFar()&&mid(P.pos.y)<12,'from 40 km off as well, by way of both ('+(100*a.rough).toFixed(0)+'%)');}
P.lastHurt=1e6;step(1);check(A.ph==='down','a wound brings the eye down');way();key('KeyV');step(20);key('Escape');check(A.ph==='down','esc too, half way up');way();check(!A.on&&X.mode==='play','into play');
}if(PART!=='1'){
// 4 creative: down to another place
C.on=true;high();let where=null;for(const R of X.ISLANDS){if(where||!R.land||Math.hypot(R.x-P.pos.x,R.z-P.pos.z)<30000)continue;for(let a=0;a<6.28&&!where;a+=0.4)for(let r=R.land.r*0.6;r<R.land.r*1.6;r+=250){const x=R.x+Math.cos(a)*r*R.sc,z=R.z+Math.sin(a)*r*R.sc,h=X.sampleH(x,z);if(h<-15&&h>-30){where=[x,z];break;}}}
check(!!where,'another island\'s shallows: '+where.map(Math.round));A.ax=A.x=where[0];A.az=A.z=where[1];step(5);{const m={},c=P.clade.id,h=P.pos.clone();X.abvPx(where[0],0,where[1],m);X.abvClick(m.x,m.z);check(A.on&&C.mv===''&&A.pick&&Math.hypot(A.pick.x-where[0],A.pick.z-where[1])<60,'a click draws the way to the place under it, and goes nowhere yet');
  step(30);const e0=cam.position.clone();check(key('Enter')===undefined&&C.mv==='go'&&!A.on&&!A.pick,'enter goes');check(cam.position.distanceTo(e0)<1,'the eye from where it was');
  const F=C.go.from;let n=0,back=1e9,left=0;while(C.go&&C.go.s===0&&n++<400){global.__step(1);if(C.go&&C.go.s===0)back=cam.position.distanceTo(h);}check(n/60>1&&n/60<3&&back<P.clade.cam+6,'down to the animal first, '+(n/60).toFixed(1)+' s: '+back.toFixed(1)+' m behind it when it is picked up');
  check(Math.hypot(C.go.x0-h.x,C.go.z0-h.z)<P.clade.cam+8,'and it leaves from where it was');const a=way();check(!a.black&&a.rough<0.25,'over there in '+a.s.toFixed(1)+' s more, no black, no jump ('+(100*a.rough).toFixed(0)+'%)');
  check(P.clade.id===c&&Math.hypot(P.pos.x-where[0],P.pos.z-where[1])<80&&P.pos.y<X.TIDE&&P.pos.y>X.groundAt(P.pos.x,P.pos.z),'as it was, in the water there');check(X.crvReady(P.pos.x,P.pos.z)&&cam.position.distanceTo(P.pos)<P.clade.cam+8,'the ground there, the camera behind it');
  const c0=cam.position.clone();step(1);check(cam.position.distanceTo(c0)<1,'and the play\'s own camera takes it from there');check(C.fill||X.farPending()===0,'the horizon\'s land stands in for what is not built');for(let i=0;i<400&&X.farPending();i++)X.manageFar(40);step(2);check(!C.fill&&X.farPending()===0,'until it is');}
// the way is changed by another click, put away by esc, gone by a click on its end
{high();X.abvClick(innerWidth*0.4,innerHeight*0.4);const a=A.pick;X.abvClick(innerWidth*0.6,innerHeight*0.6);check(A.on&&A.pick&&a&&A.pick!==a,'another click moves its end');key('Escape');check(A.on&&!A.pick,'esc puts it away');check(!X.abvGo()&&C.mv==='','and then go goes nowhere');
  A.ax=A.x+=90000*(A.x>120000?-1:1);A.x=A.ax;step(3);X.abvClick(innerWidth*0.45,innerHeight*0.5);const q=A.pick;X.abvClick(innerWidth*0.45,innerHeight*0.5);check(C.mv==='go','a click on its end goes, from a view 90 km off');const w=way();check(!w.black&&w.rough<0.25&&w.low>-1&&Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<80,'there, '+w.s.toFixed(1)+' s in all ('+(100*w.rough).toFixed(0)+'%)');}
// and from low over a place far off, as the wheel gets there: out, and in again over it (v11.402)
{high();const D=90000*(P.pos.x>120000?-1:1),m={};for(let i=0;i<30;i++)X.abvZoom(innerWidth/2,innerHeight/2,K.notch);step(90);X.abvPx(P.pos.x+D,0,P.pos.z,m);for(let i=0;i<40;i++)X.abvZoom(m.x,m.z,1/K.notch);step(90);const c=cam.position,h=A.h,off=Math.hypot(c.x-P.pos.x,c.z-P.pos.z);check(h<K.low*1.01&&off>80000,'the wheel out and in: '+(h/1000).toFixed(1)+' km up, '+(off/1000).toFixed(0)+' km off');
  X.abvClick(innerWidth*0.45,innerHeight*0.5);const q=A.pick;check(X.abvGo()&&C.mv==='go','and go from there');const w=way();check(!w.black&&w.rough<0.25&&w.low>-1&&Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<80,'no jump from there either: '+w.s.toFixed(1)+' s in all ('+(100*w.rough).toFixed(0)+'%)');}
// half way up already
{key('KeyV');step(35);check(A.ph==='up'&&cam.position.y>P.pos.y+10,'half way up');A.pick={x:P.pos.x+3000,y:0,z:P.pos.z+2000};const q=A.pick;check(X.abvGo()&&C.mv==='go','it can be left for a place');const a=way();check(Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<40&&!a.black&&a.rough<0.3,'and goes ('+a.s.toFixed(1)+' s, '+(100*a.rough).toFixed(0)+'%)');}
// from the close level
{key('KeyV');way();X.abvClick(innerWidth*0.3,innerHeight*0.2);const q=A.pick;check(q&&Math.hypot(q.x-P.pos.x,q.z-P.pos.z)<4*A.h&&X.abvGo(),'a place picked from close');const w=way();check(!w.black&&w.rough<0.3&&Math.hypot(P.pos.x-q.x,P.pos.z-q.z)<80,'and gone to, '+w.s.toFixed(1)+' s ('+(100*w.rough).toFixed(0)+'%)');}
// the camera, and flying by hand
{X.crvMode('cam');step(5);const b=P.g.position.clone();key('KeyV');way();A.pick={x:b.x+9000,y:0,z:b.z+2000};check(X.abvGo(),'with the camera out');way();check(C.mv==='cam'&&P.g.position.distanceTo(b)<3&&Math.hypot(cam.position.x-b.x-9000,cam.position.z-b.z-2000)<40,'the eye goes, the animal stays');X.crvMode('');X.crvMode('fly');step(5);key('KeyV');way();const p=P.pos.clone();key('KeyW');step(30);check(P.pos.distanceTo(p)<2,'flying, it hangs where it is under the view');A.k={};key('KeyV');way();check(C.mv==='fly'&&!A.on,'and flies on after');X.crvMode('');}
// 5 the wide map is the world's
{const W=X.WW,g=X.wwGen(0,0),t0=process.hrtime.bigint();let n=0;while(!g.next().done)n++;const ms=Number(process.hrtime.bigint()-t0)/1e6,[nx,nz]=W.n,D=W.data,up=D.length/2;let ef=0,ec=0,m=0,wf=0;
  for(let i=0;i<3000;i++){const a=(i*7919)%nx,b=(i*104729)%nz,x=X.WX0+(a+0.5)/nx*(X.WX1-X.WX0),z=X.WZ0+(b+0.5)/nz*(X.WZ1-X.WZ0),s=X.sample(x,z),c=X.waterColor(s),k=(b*nx+a)*4,f=Math.min(1,Math.max(0,-s.h/X.FM_SCALE)),e=Math.abs(D[up+k]/255-f);m++;ef+=e;wf=Math.max(wf,e);for(let q=0;q<3;q++)ec=Math.max(ec,Math.abs(D[k+q]/255-c[q]));}
  check(ef/m<0.004&&ec<0.12,'the wide map: the floor '+(ef/m*X.FM_SCALE).toFixed(1)+' m off on the mean, a colour '+ec.toFixed(3)+' at most ('+W.n1+' samples of '+nx*nz+' places, '+ms.toFixed(0)+' ms in '+n+' slices)');}
}
console.log(fails?'above: '+fails+' FAILED':'above: ok');process.exit(fails?1:0);
