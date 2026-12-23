// Headless check of creative mode (v11.376; src/creative.js): the whole bundle, driven through the frame loop by the keys, the panel's own words and the map's click. Fails when a click on the map moves
// you in a game that is not creative, when the switch does not mark the save or the mark does not come back with it, when flying is not as fast as it says or leaves the world or the ground, when the camera
// takes the animal with it (or the save writes the camera's place for the animal's), when the way across the world cuts to black, jumps or ends in the wrong place or on cells not there, when an animal put here is
// not there, when being another species leaves the life the old one's, when unhurt can be killed, when a kept view does not come back. `node test/creative.js`; TIER=low; PART=1 or 2, a half of it.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__c={CRV,CRV_K,CRV_GO,player,keys,camera,crvDo,crvShow,crvGo,crvMapGo,crvPut,crvBe,crvMode,crvList,crvReady,crvWhen,crvSun,crvHTML,crvView,crvClearMade,homeList,homeNext,HOME_OWN,homeOwn,startNew,startFrom,saveRecord,slotSum,founderClade,lineCur,creatures,groundAt,sampleH,waveH,cldBaseAt,die,wmapShow,wmap,fadeEl,playerGone,camNow,CLOUD_T,WX,lineAge:()=>t-lineCur().born,growS,saveNow,get mode(){return mode;},get clockH(){return clockH;},get TIDE(){return TIDE;},get curSave(){return curSave;}};';
const tmp=path.join(require('os').tmpdir(),'tethys_creative'+(process.env.TIER||'')+(process.env.PART||'')+'.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';global.devicePixelRatio=1;
require('./stub.js');require('./geo.js')(global.THREE);
{const M=new Map(Object.entries({}));if(!global.localStorage){global.localStorage={getItem:k=>M.has(k)?M.get(k):null,setItem:(k,v)=>{M.set(k,String(v));},removeItem:k=>{M.delete(k);},key:i=>[...M.keys()][i],get length(){return M.size;}};if(global.window&&global.window!==global)global.window.localStorage=global.localStorage;}}
require(tmp);
const X=global.__c,P=X.player,C=X.CRV,K=X.keys;let fails=0;
const check=(ok,msg)=>{if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);};
const ok3=p=>[p.x,p.y,p.z].every(isFinite),clear=()=>{for(const k in K)K[k]=false;};
const run=(sec,ks,each)=>{clear();Object.assign(K,ks||{});for(let i=0;i<sec*60;i++){global.__step(1);if(each)each(i);}clear();};
const arrive=()=>{let n=0,black=0,jump=0,last=X.camera.position.clone();while(C.mv==='go'&&n<60*30){global.__step(1);n++;if(+X.fadeEl.style.opacity>0)black++;const d=X.camera.position.distanceTo(last);jump=Math.max(jump,d);last.copy(X.camera.position);}return {s:n/60,black:black,jump:jump};};
const T0=Date.now(),lap=m=>{if(process.env.LOG)console.log('   '+((Date.now()-T0)/1000).toFixed(0)+' s '+m);};
X.startNew(X.founderClade('needle'));run(1);
lap('1');
const home=P.pos.clone();
// 1 not creative: the map goes nowhere, the panel does nothing but offer the switch
const wm=e=>{try{X.wmapShow(true);}catch(x){}/* the stub has no canvas to draw on */ X.wmap.open=true;X.wmap.cw=800;X.wmap.ch=600;X.wmap.mpp=60;global.__h['wmapc:mousedown'].forEach(f=>f(e));(global.__h['win:mouseup']||[]).concat(global.__h['wmapc:mouseup']||[]).forEach(f=>f(e));const o=X.wmap.open;X.wmapShow(false);global.__step(1);return o;};global.document.getElementById('wmapc').getBoundingClientRect=()=>({left:0,top:0,right:800,bottom:600,width:800,height:600});
const ev={button:0,clientX:200,clientY:120,offsetX:200,offsetY:120,preventDefault(){}};
{const x=P.pos.x,z=P.pos.z;let how='';try{wm(ev);}catch(e){how=e.message;}check(!how&&Math.hypot(P.pos.x-x,P.pos.z-z)<20&&C.mv==='','a click on the map moves nobody in a plain game '+how);
  X.crvDo('m:fly');X.crvDo('h:clouds');check(C.mv===''&&!C.on,'and the panel moves nobody until it is on');check(!X.saveRecord().creative,'the save is not marked');}
lap('2');
// 2 the switch
X.crvShow(true);X.crvDo('on');check(!C.on&&/sure/.test(X.crvHTML()),'it asks first');X.crvDo('on');check(C.on,'and is on');check(!!X.saveRecord().creative&&X.slotSum(X.saveRecord()).creative===true,'the save is marked, and the list says so');X.crvShow(false);
{const x=P.pos.x,z=P.pos.z;let how='',o=true;try{o=wm(ev);}catch(e){how=e.message;}check(C.mv==='go'&&!o,'now a click on the map goes there '+how);arrive();check(Math.hypot(P.pos.x-x,P.pos.z-z)>200,'and it did');X.crvGo(home.x,home.y,home.z,'');arrive();check(P.pos.distanceTo(home)<3,'and back');}
const PART=process.env.PART||'';if(PART!=='2'){lap('3');
// 3 fly
X.crvDo('m:fly');{C.spd=40;P.pitch=0;P.yaw=0;run(1.5,{Space:true});const y0=P.pos.y;run(2,{Space:true});const v=(P.pos.y-y0)/2;check(Math.abs(v-40)<1,'space goes up at the speed it says ('+v.toFixed(1)+' of 40 m/s)');run(2);const y1=P.pos.y;run(2);check(Math.abs(P.pos.y-y1)<0.05,'and hangs there with no key held');
  run(1,{KeyW:true});const z0=P.pos.z;run(2,{KeyW:true,ShiftLeft:true});const w=(z0-P.pos.z)/2;check(w>90&&w<125,'w goes where you look, shift three times faster ('+w.toFixed(0)+' m/s)');check(X.camera.position.distanceTo(P.pos)<P.clade.cam+6,'the camera keeps up ('+X.camera.position.distanceTo(P.pos).toFixed(1)+' m behind)');
  C.spd=300;run(3,{KeyC:true});check(P.pos.y>=X.groundAt(P.pos.x,P.pos.z)-0.01&&P.pos.y<X.groundAt(P.pos.x,P.pos.z)+3,'c stops at the ground');P.pos.y=X.CRV_K.top-300;C.spd=500;run(1.5,{Space:true});check(P.pos.y===X.CRV_K.top,'space at the top');check(X.playerGone(),'nothing hunts what flies');C.spd=20;P.pos.set(home.x,40,home.z);run(0.2);}
lap('4');
// 4 the heights
for(const [w,want] of [['water',()=>X.TIDE],['clouds',()=>X.cldBaseAt(P.pos.x,P.pos.z)+60],['bottom',()=>X.groundAt(P.pos.x,P.pos.z)+2.5]]){X.crvDo('h:'+w);const a=arrive();check(!a.black&&Math.abs(P.pos.y-want())<4,w+': '+P.pos.y.toFixed(0)+' m, in '+a.s.toFixed(1)+' s, the screen never black');}
lap('5');
// 5 across the world, as an animal and flying
X.crvDo('m:');run(0.5);{const x0=P.pos.x,z0=P.pos.z,x1=x0+21000,z1=z0-9000;check(X.crvMapGo(x1,z1),'the map sends it');let top=-1e9,un=0,a;{let n=0,black=0,last=X.camera.position.clone(),jump=0,pj=0,lv=0;while(C.mv==='go'&&n<60*30){global.__step(1);n++;top=Math.max(top,X.camera.position.y);if(+X.fadeEl.style.opacity>0)black++;const d=X.camera.position.distanceTo(last);pj=Math.max(pj,Math.abs(d-lv));lv=d;jump=Math.max(jump,d);last.copy(X.camera.position);if(!ok3(P.g.position)||!ok3(X.camera.position))un++;}a={s:n/60,black,jump,pj};}
  check(!un&&Math.hypot(P.pos.x-x1,P.pos.z-z1)<40,'22.8 km in '+a.s.toFixed(1)+' s, '+top.toFixed(0)+' m up at the top');check(!a.black,'nothing cut to black');check(a.pj<a.jump*0.25,'and no jump: the fastest frame '+a.jump.toFixed(0)+' m, the most it changed in one '+a.pj.toFixed(1));check(X.crvReady(P.pos.x,P.pos.z),'the ground there is there');
  check(C.mv===''&&P.pos.y>X.groundAt(P.pos.x,P.pos.z),'and it is the animal again');const g=X.groundAt(P.pos.x,P.pos.z);if(g<X.TIDE-3)check(P.pos.y<X.TIDE,'in the water, where the water is');const y=P.pos.y;run(1);check(Math.abs(P.pos.y-y)<8,'left where it was put');}}if(PART!=='1'){X.crvDo('m:');lap('6');
// 6 the camera
{const p0=P.pos.clone();X.crvDo('m:cam');C.spd=60;P.yaw=1;P.pitch=0.5;run(3,{KeyW:true});check(P.g.position.distanceTo(p0)<3&&X.camera.position.distanceTo(p0)>120,'the camera goes, the animal stays');const q=X.saveRecord().pos;check(Math.hypot(q[0]-p0.x,q[1]-p0.y,q[2]-p0.z)<3,'and the save has the animal\'s place, not the eye\'s');
  C.still=true;const h=X.clockH;run(1);check(X.clockH===h,'the world holds still');C.still=false;run(0.1);check(X.clockH>h,'and goes on');
  X.crvDo('keep');const L=X.homeList(),s=X.camNow();check(L.length===1&&Math.abs(L[0].p[1]-s.p[1])<0.01&&Math.abs(L[0].h-X.clockH)<0.01,'a view is kept with its hour');global.__noHome=0;check(X.homeNext(true).p[0]===L[0].p[0]&&X.homeNext(true).p[0]===L[0].p[0],'and is the home screen\'s, alone');X.crvDo('forget');check(!X.homeList().length,'and forgotten');
  {const seen=[];for(let i=0;i<12;i++){const o=X.homeNext(true);seen.push(o?o.p.join():'last');}const u=new Set(seen);check(u.size===6&&u.has('last')&&seen.slice(0,6).join('|')===seen.slice(6).join('|'),'with none kept it turns through its own five and the last place');
    const v=[0,1,2,3,4,5,6].map(()=>X.homeNext(false));check(v.every(Boolean),'a first visit: its own only');global.__noHome=1;check(X.homeNext(true)===null,'and the tests stand where they did');
    for(const o of X.HOME_OWN){const q=X.homeOwn(o),[x,y,z]=q.p,g=X.sampleH(x,z),s=X.crvSun(o.h),n=Math.hypot(...q.d),wet=y<0;check(Math.abs(n-1)<1e-9&&y>g+1&&wet===(o.w==='under')&&(o.w!=='wood'||g>25)&&(o.w!=='under'||y<-8)&&(o.w==='dusk'?s>0&&s<0.1:s>0.1),'its '+o.w+': '+y.toFixed(0)+' m, '+(y-g).toFixed(0)+' over the ground, the sun at '+s.toFixed(2));}}
  for(const w of ['under','dusk','500','wood']){X.crvView(w);const a=arrive();const c=X.camera.position,g=X.groundAt(c.x,c.z),wl=X.waveH(c.x,c.z);check(C.mv==='cam'&&!a.black&&(w==='under'?c.y<wl-3&&c.y>g:w==='wood'?g>10&&c.y<g+6:w==='500'?Math.abs(c.y-500)<2:c.y>wl&&X.crvSun(X.clockH)>0&&X.crvSun(X.clockH)<0.1),'the view of '+w+': '+c.y.toFixed(0)+' m over the sea, '+(c.y-g).toFixed(0)+' over the ground');}
  check(P.g.position.distanceTo(p0)<3,'the animal has not moved');X.crvDo('m:');check(P.pos.distanceTo(p0)<3&&X.camera.position.distanceTo(P.pos)<30&&X.crvReady(P.pos.x,P.pos.z),'back to it, the world round it whole');}
lap('7');
// 7 the clock
for(const [w,f] of [['noon',y=>y>0.8],['midnight',y=>y<-0.8],['dawn',y=>Math.abs(y)<0.06],['dusk',y=>Math.abs(y)<0.1]]){const a0=X.lineAge(),h0=X.clockH;X.crvDo('t:'+w);check(f(X.crvSun(X.clockH))&&X.clockH>h0&&X.clockH-h0<=30.3&&Math.abs(X.lineAge()-a0)<0.01,w+': the sun at '+X.crvSun(X.clockH).toFixed(2)+', the animal no older');}
lap('8');
// 8 the animals: each of them put here in the water it is in, and gone again
{let bad=[],n=0;X.crvDo('h:water');arrive();C.spd=20;X.crvDo('m:fly');run(1,{KeyC:true});P.pitch=0;for(const r of X.crvList(false)){const k=X.creatures.length,c=X.crvPut(r.id);if(!c&&!/deeper/.test(C.note))bad.push(r.id+' '+C.note);else if(c){n++;if(X.creatures.length<=k||!ok3(c.pos)||c.pos.y<X.groundAt(c.pos.x,c.pos.z)-0.2)bad.push(r.id+' at '+c.pos.y);}global.__step(3);X.crvClearMade();}
  check(!bad.length&&n>20,n+' kinds put here'+(bad.length?', not: '+bad.join('; '):''));check(!C.made.length,'and cleared');X.crvPut('needle');run(1);check(X.creatures.some(c=>c.kind==='needle'&&c.alive),'a needle, alive a second later');}
lap('9');
// 9 be another
{const p=P.pos.clone();let bad=[];for(const r of X.crvList(true)){X.crvBe(r.id);const L=X.lineCur();if(P.clade.spec.id!==r.id&&P.clade.spec.founder!==r.id||L.spec!==undefined&&JSON.stringify(L.spec)!==JSON.stringify(P.clade.spec)||P.clade.juv||X.saveRecord().spec.founder!==r.id)bad.push(r.id);global.__step(2);}
  check(!bad.length,X.crvList(true).length+' species to be'+(bad.length?', wrong: '+bad.join(' '):', the life and the save with it'));check(P.pos.distanceTo(p)<6,'where you were');}
// 10 unhurt, and the mark comes back with the save
X.crvBe('needle');X.crvDo('m:');{X.die('a test');check(!P.dead,'unhurt, nothing kills it');P.hunger=0.99;run(0.2);check(P.hunger<0.01,'nor hunger');X.crvDo('m:fly');const rec=JSON.parse(JSON.stringify(X.saveRecord()));X.startNew(X.founderClade('arrow'));check(!C.on&&C.mv==='','a new game is not creative');X.startFrom(rec);run(0.2);check(C.on&&C.mv==='fly'&&X.saveRecord().creative,'the marked one opens creative, flying as it was left');
  X.crvDo('m:');X.crvDo('unhurt');X.die('a test');check(P.dead&&C.mv==='','with unhurt off it can die');}}
lap('end');console.log(fails?fails+' failed':'creative: ok');process.exit(fails?1:0);
