// Headless check of a change of world (v11.388; src/save.js HOLD, main.js bootSlot): the whole bundle, driven through the frame loop by the menu's own clicks. Fails when the black lifts on a world with cells
// missing, when the picker's camera comes up before its shot stands, when a frame builds more than its share, when the sim steps while the world is not there, when esc throws away the world you are in, when a slot continued after esc is not as it was left, or when the
// title is not where you last were in a tab that has been played in. `node test/hold.js`; TIER=low.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__c={pickFront,regions,ckey,pickGoing,pickSeat,HASH_FLAGS,HOLD,BOOT,menu,pick,player,camera,chunks,creatures,CRV,STAGE,pickStart,PICK,scene,startSpot,POP,sampleH,FLY_H,toMenu,menuTurn,menuContinue,contRec,cellsPending,farPending,mapsPending,startNew,founderClade,saveNow,camHere,camRead,homeNext,HOME_OWN,homeOwn,menuCam,fadeEl,crvReady,cellOf,pickChoose,pickPose,pickClick,wmRefine,farList,WM_O,get wmEpoch(){return wmEpoch;},get wmGen(){return wmGen;},get mode(){return mode;},get t(){return t;},get clockH(){return clockH;},get TIDE(){return TIDE;},get curSave(){return curSave;}};';
const tmp=path.join(require('os').tmpdir(),'tethys_hold'+(process.env.TIER||'')+'.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';global.devicePixelRatio=1;
require('./stub.js');require('./geo.js')(global.THREE);
const mem=()=>{const M=new Map();return {getItem:k=>M.has(k)?M.get(k):null,setItem:(k,v)=>{M.set(k,String(v));},removeItem:k=>{M.delete(k);},key:i=>[...M.keys()][i],get length(){return M.size;}};};
if(!global.localStorage)global.localStorage=mem();if(!global.sessionStorage)global.sessionStorage=mem();
require(tmp);
const X=global.__c,P=X.player,H=X.HOLD;let fails=0;
const check=(ok,msg)=>{if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);};
const step=n=>global.__step(n);
for(let i=0;i<3000&&!X.BOOT.done;i++)step(1);check(X.BOOT.done&&!X.camHere(),'the boot done, in a tab not played in');
// one change of world: what is done at once, what each frame does, what is there when the black lifts
const change=(what,f,wet)=>{const n0=new Set(X.chunks.keys());f();const at=[...X.chunks.keys()].filter(k=>!n0.has(k)).length;check(X.HOLD.on&&at===0,what+': nothing built at once ('+at+' cells)');
  const t0=X.t;let n=0,most=0,moved=false,last=X.chunks.size;while(X.HOLD.on&&n++<900){const c=X.cellsPending();step(1);const now=X.chunks.size;most=Math.max(most,now-last);last=now;if(c>1&&X.t!==t0)moved=true;}
  check(!X.HOLD.on&&+X.fadeEl.style.opacity===0,what+': the black lifts, after '+n+' frames');check(!moved&&most<=1,what+': nothing stepped while it was built, a cell a frame at most');
  check(X.cellsPending()===0&&(wet?!X.mapsPending():X.farPending()===0||X.CRV.fill),what+': the ground is all there ('+X.chunks.size+' cells, '+X.farPending()+' far regions to come'+(X.farPending()?', the horizon\'s land for them':'')+')');};
// new game from a view elsewhere, and back
{const F=X.HASH_FLAGS,i=F.indexOf('stage');if(i>=0)F.splice(i,1);} // the starts as the game has them, not at the tests' stage
X.menuCam({p:[57000,500,-11000],d:[0,-0.1,-1]});for(let i=0;i<900&&X.cellsPending();i++)step(1);
// the picker (v11.390, pick.js; v11.393: all of it by one islet): up when the ground its first station sees stands, under the water beside the islet; a founder of the air or the land takes the camera up when its shot stands, not
// before, straight up out of the water and round to the islet; the world alive behind it, the new game's own; a founder begins where it stands, at the shot's hour, with no black: the picker's last frame is the game's first
const K=X.pick,I=X.PICK.isle,cam=X.camera,till=(f,n)=>{let k=0;while(!f()&&k++<n)step(1);return k;},who=id=>K.B.findIndex(o=>o.r.id===id),word=q=>X.pickClick({dataset:q}),key=c=>{for(const f of global.__h['win:keydown'])f({code:c,key:c,preventDefault(){},stopPropagation(){},target:{}});};
const h0=X.clockH,shot0=cam.position.clone();X.menuTurn('found');{const n=till(()=>+X.fadeEl.style.opacity===0,900);check(K.on&&!X.HOLD.on&&K.B.length===4&&!X.mapsPending()&&K.ok.sea&&!K.ok.shot&&X.chunks.size<9,'new game: the founders in '+n+' frames, when the ground seen from there stands ('+X.chunks.size+' cells)');}
check(K.B.map(o=>o.st).join()==='sea,sea,air,land'&&K.sel===0&&cam.position.y<X.TIDE-5&&cam.position.y>X.sampleH(cam.position.x,cam.position.z)+5&&K.B.every(o=>Math.hypot(o.x-I[0],o.z-I[1])<X.PICK.off+10),'the swimmers first, in the water, all of them by the islet ('+K.B.map(o=>o.r.id+' '+Math.hypot(o.x-I[0],o.z-I[1]).toFixed(0)+' m').join(', ')+')');
{const n=X.creatures.length,t0=X.t;let moved=0;const at=new Map(X.creatures.map(c=>[c,c.pos.clone()]));step(20);for(const [c,q] of at)if(c.pos.distanceTo(q)>0.02)moved++;check(X.t>t0+0.2&&moved>n/4&&X.creatures.some(c=>c.g.visible)&&Math.abs(X.clockH-X.PICK.hour)<0.1,'the shot\'s own hour, and the world alive in it ('+moved+' of '+n+' animals moving)');}
word({id:'soarer'});check(K.sel===who('soarer')&&X.mode==='menu','one click on the flyer chooses it');{let early=false,side=0,k=0;const x0=cam.position.x,z0=cam.position.z;while(!(K.st==='air'&&K.k>=1)&&k++<1500){step(1);side=Math.max(side,Math.hypot(cam.position.x-x0,cam.position.z-z0));if(!K.ok.shot&&cam.position.y>X.TIDE)early=true;}
  {const G=(x,z)=>X.ckey(Math.floor((x+25800)/860),Math.floor((z+25800)/860));check(X.sampleH(X.PICK.rocks[0],X.PICK.rocks[1])>4&&X.regions.has(G(I[0],I[1]))&&X.regions.has(G(X.PICK.rocks[0],X.PICK.rocks[1])),'the far ground under the islet and the rocks at the shot\'s edge there first (v11.394)');}
  check(!early&&K.ok.shot&&side<0.5,'straight up when the shot stands and not before, after '+k+' frames');check(cam.position.y>X.TIDE+5&&Math.hypot(cam.position.x-I[0],cam.position.z-I[1])<200,'over the water, the islet '+Math.hypot(cam.position.x-I[0],cam.position.z-I[1]).toFixed(0)+' m off');}
check(X.sampleH(I[0],I[1])>4&&X.chunks.has((()=>{let k=null;for(const [q,c] of X.chunks)if(Math.abs(c.cx-I[0])<108&&Math.abs(c.cz-I[1])<108)k=q;return k;})()),'the islet is a real one, '+X.sampleH(I[0],I[1]).toFixed(1)+' m high, its cell built');
key('ArrowRight');till(()=>K.st==='land'&&K.k>=1,400);{const o=K.B[who('scuttle')];check(K.sel===who('scuttle')&&Math.hypot(o.x-I[0],o.z-I[1])<1&&Math.abs(o.y-o.foot-X.sampleH(I[0],I[1]))<0.1&&o.y<X.sampleH(I[0],I[1])+1.5&& /* its feet on the ground (v11.511): the new scuttle's height is counted from its feet, where the old one's middle was 14 cm up, and the ground as it is drawn is 3 cm under the sampled height here */cam.position.distanceTo(o.b.g.position)<12,'the arrow key: the walker, on the islet\'s top');}
till(()=>K.ok.rest,2500);check(K.ok.isle&&K.ok.rest&&X.cellsPending()===0,'then the rest of the ground round the islet');
// v11.394: what the flyer waits for before it climbs, each cell round it taken away in turn: the nine under it and those ahead, not one behind
{const B=X.pickSeat('air'),L=X.PICK.look,q0=P.pos.clone(),ci=X.cellOf(B.x),cj=X.cellOf(B.z);let near=0,ahead=0,behind=0,put=true,n=0;const all=X.pickFront(B);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const k=X.ckey(ci+i,cj+j),c=X.chunks.get(k);if(!c)continue;n++;X.chunks.delete(k);const w=!X.pickFront(B);X.chunks.set(k,c);if(!w)continue;
    if(Math.max(Math.abs(i),Math.abs(j))<2)near++;else{put=put&&X.cellOf(P.pos.x)===ci+i&&X.cellOf(P.pos.z)===cj+j;if((c.cx-B.x)*L[0]+(c.cz-B.z)*L[1]>0)ahead++;else behind++;}}P.pos.copy(q0);
  check(n===25&&all&&near===9&&ahead>=3&&behind===0&&put,'the flyer waits for the nine cells under it and '+ahead+' ahead, none behind it, and the streaming goes to the one missing');}
key('ArrowRight');till(()=>K.st==='sea'&&K.k>=1,400);check(K.sel===0&&cam.position.y<X.TIDE-5,'and round to the arrow, back under');
// back: the title as it was
X.menuTurn('main');till(()=>!X.HOLD.on&&+X.fadeEl.style.opacity===0,900);check(!K.on&&Math.abs(X.clockH-h0)<0.05&&cam.position.distanceTo(shot0)<1&&X.cellsPending()===0,'back: the title\'s place and hour, its ground there');
till(()=>X.chunks.size<=36,90);check(X.chunks.size<=36,'and the rest let go');till(()=>!X.wmGen,2500);{const L=X.farList.filter(r=>Math.max(Math.abs(r.cx-X.WM_O[0]),Math.abs(r.cz-X.WM_O[1]))<15000);check(L.length>0&&L.every(r=>r.wm===X.wmEpoch),'the maps as fine under the regions that stood as under ones built now ('+L.length+')');}
// begin (v11.393): the frame before play and the one after, the black, the hour, the place
const begin=(what,id,ready,seat)=>{X.menuTurn('found');till(()=>+X.fadeEl.style.opacity===0,900);if(ready)till(()=>K.ok.rest,2500);const i=who(id);if(K.sel!==i)word({id:id});word({go:'1'});check(X.menu.busy&&X.pickGoing(),what+': answered at the click');
  key('ArrowRight');word({go:'any'});X.menuTurn('main');check(K.on&&K.sel===i&&!X.HOLD.on,'and nothing turns it back');
  let k=0,black=false,built=0,last=X.chunks.size,most=0;const c0=cam.position.clone(),Q=cam.quaternion;while(X.mode!=='play'&&k++<1500){c0.copy(cam.position);step(1);if(+X.fadeEl.style.opacity>0||X.HOLD.on)black=true;most=Math.max(most,X.chunks.size-last);last=X.chunks.size;}
  const p=X.pickSeat(seat),d=cam.position.distanceTo(c0),l=K.cam.d,turn=Math.hypot(l[0]+2*(Q.x*Q.z+Q.w*Q.y),l[1]+2*(Q.y*Q.z-Q.w*Q.x),l[2]+1-2*(Q.x*Q.x+Q.y*Q.y)); // the picker's last look and the game's first
  check(X.mode==='play'&&X.curSave&&!K.on&&!X.menu.busy&&!black&&most<=1,what+': in play after '+k+' frames, never black, a cell a frame at most');
  check(d<3&&turn<0.01&&X.crvReady(P.pos.x,P.pos.z)&&Math.abs(X.clockH-X.PICK.hour)<0.5,'its last frame is the game\'s first ('+d.toFixed(2)+' m, '+turn.toFixed(4)+' rad), the ground there, the hour going on');
  check(Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<(seat==='air'?40:4)&&Math.abs(P.pos.y-p.y)<2,'where it stood: '+Math.hypot(P.pos.x-I[0],P.pos.z-I[1]).toFixed(0)+' m from the islet\'s middle, y '+P.pos.y.toFixed(1)+' over '+X.sampleH(P.pos.x,P.pos.z).toFixed(1));
  step(5);check(X.creatures.filter(c=>c.g.visible).length>0,'and what lives there is seen');return k;};
begin('an arrow, after a look round','arrow',true,'sea');check(P.pos.y<X.TIDE-2&&P.pos.y>X.sampleH(P.pos.x,P.pos.z)+3,'in the water, clear of the floor');
step(30);P.pos.x=(Math.floor(P.pos.x/215)+0.5)*215;P.pos.z=(Math.floor(P.pos.z/215)+0.5)*215;step(60);till(()=>!X.cellsPending()&&!X.farPending(),900); // mid-cell: the title's camera, behind the body, is then in the body's own cell

// esc: the world stays
{const ks=[...X.chunks.keys()].join(),n=X.creatures.length,id=X.curSave.id,at=P.pos.clone();X.toMenu();let k=0;while(X.HOLD.on&&k++<60)step(1);check(X.mode==='menu'&&[...X.chunks.keys()].join()===ks&&Math.abs(X.creatures.length-n)<=2,'esc: the title over the world as it stands, in '+k+' frames ('+X.creatures.length+' animals, '+n+' before)');
  check(X.menu.worldOf===id,'and it is the slot\'s');step(20);const r=X.contRec();check(!!r&&r.id===id,'continue is for it');X.menuContinue(r);check(X.mode==='play'&&!X.menu.busy&&P.pos.distanceTo(at)<1&&[...X.chunks.keys()].join()===ks,'and goes straight back in, '+P.pos.distanceTo(at).toFixed(2)+' m from there');step(30);}
// the title is where you last were, in this tab; in a new one, a view of its own
{const c=X.camRead();check(X.camHere()&&c&&Math.hypot(c.p[0]-P.pos.x,c.p[2]-P.pos.z)<30&&c.h===c.h,'the tab knows it has been played in, the place and its hour');
  global.__noHome=0;const seen=new Set();let twice=false,was='';for(let i=0;i<40;i++){const k=X.homeNext().p.join();if(k===was)twice=true;was=k;seen.add(k);}check(seen.size===X.HOME_OWN.length&&!twice,'a new tab: all '+seen.size+' of its own views come up, none twice running');global.__noHome=1;}
// a flyer, from the menu
const slot=X.curSave.id;X.toMenu();step(20);X.menuTurn('found');till(()=>!X.menu.busy,900);check(X.menu.worldOf===null&&X.menu.contOf===slot,'the picker takes the world from under the title: continue is still the slot\'s, through the fade');
X.menuTurn('main');till(()=>!X.menu.busy,900);
begin('a scuttle, asked for early','scuttle',false,'land');check(P.pos.y-X.sampleH(P.pos.x,P.pos.z)<1.5&&P.pos.y>X.TIDE+3,'on the islet\'s top');step(20);
X.toMenu();step(20);X.menuTurn('found');till(()=>!X.menu.busy,900);
{Object.defineProperty(K.ok,'shot',{get:()=>false,set(){},configurable:true});word({id:'soarer'});let top=-99,k=0;while(k++<200){step(1);top=Math.max(top,cam.position.y-X.TIDE);}check(K.st==='brim'&&top<-1&&cam.position.y>X.TIDE-5,'a flyer asked for before its shot stands: the camera waits just under the surface, '+(-top).toFixed(1)+' m down');Object.defineProperty(K.ok,'shot',{value:true,writable:true,configurable:true,enumerable:true});}
X.menuTurn('main');till(()=>!X.menu.busy,900);
begin('the flyer','soarer',false,'air');check(P.pos.y>X.TIDE+60&&P.vel.length()>10,'gliding, '+(P.pos.y-X.TIDE).toFixed(0)+' m up at '+P.vel.length().toFixed(0)+' m/s');step(20);
// one of the seen has no body in the picker: the islet's shallows too, through the black
X.toMenu();step(20);X.menuTurn('found');till(()=>!X.menu.busy,900);{const p=X.pickSeat('sea');change('a hose, one of the seen',()=>X.pickStart('hose'),false);check(P.clade.name==='hose'&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<3&&Math.abs(X.clockH-X.PICK.hour)<0.5,'in the water by the islet, at the shot\'s hour');}
// somewhere at random, as every start was: through the black, a new world, the clock at its start
X.toMenu();step(20);X.menuTurn('found');till(()=>!X.menu.busy,900);change('somewhere at random',()=>word({go:'any'}),false);check(X.mode==='play'&&X.t<0.3&&P.pos.y<X.TIDE&&Math.hypot(P.pos.x-I[0],P.pos.z-I[1])>200,'an arrow in shallows elsewhere, '+(Math.hypot(P.pos.x-I[0],P.pos.z-I[1])/1000).toFixed(1)+' km from the islet');
console.log(fails?'hold: '+fails+' FAILED':'hold: ok');process.exit(fails?1:0);
