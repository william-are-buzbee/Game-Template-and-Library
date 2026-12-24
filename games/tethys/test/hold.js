// Headless check of a change of world (v11.388; src/save.js HOLD, main.js bootSlot): the whole bundle, driven through the frame loop by the menu's own clicks. Fails when the black lifts on a world with cells
// missing, when a frame builds more than its share, when the sim steps while the world is not there, when esc throws away the world you are in, when a slot continued after esc is not as it was left, or when the
// title is not where you last were in a tab that has been played in. `node test/hold.js`; TIER=low.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__c={HOLD,BOOT,menu,pick,player,camera,chunks,creatures,CRV,STAGE,pickStart,toMenu,menuTurn,menuContinue,contRec,cellsPending,farPending,mapsPending,startNew,founderClade,saveNow,camHere,camRead,homeNext,HOME_OWN,homeOwn,menuCam,fadeEl,crvReady,cellOf,get mode(){return mode;},get t(){return t;},get clockH(){return clockH;},get TIDE(){return TIDE;},get curSave(){return curSave;}};';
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
X.menuCam({p:[57000,500,-11000],d:[0,-0.1,-1]});for(let i=0;i<900&&X.cellsPending();i++)step(1);
change('new game',()=>X.menuTurn('found'),true);check(X.pick.on&&X.pick.B.length>=3&&X.pick.fixed,'the founders stand where they will stay');
change('a founder in the water',()=>X.pickStart('arrow'),true);check(X.mode==='play'&&X.curSave,'in play');
step(30);
// esc: the world stays
{const ks=[...X.chunks.keys()].join(),n=X.creatures.length,id=X.curSave.id,at=P.pos.clone();X.toMenu();let k=0;while(X.HOLD.on&&k++<60)step(1);check(X.mode==='menu'&&[...X.chunks.keys()].join()===ks&&Math.abs(X.creatures.length-n)<=2,'esc: the title over the world as it stands, in '+k+' frames ('+X.creatures.length+' animals, '+n+' before)');
  check(X.menu.worldOf===id,'and it is the slot\'s');step(20);const r=X.contRec();check(!!r&&r.id===id,'continue is for it');X.menuContinue(r);check(X.mode==='play'&&!X.menu.busy&&P.pos.distanceTo(at)<1&&[...X.chunks.keys()].join()===ks,'and goes straight back in, '+P.pos.distanceTo(at).toFixed(2)+' m from there');step(30);}
// the title is where you last were, in this tab; in a new one, a view of its own
{const c=X.camRead();check(X.camHere()&&c&&Math.hypot(c.p[0]-P.pos.x,c.p[2]-P.pos.z)<30&&c.h===c.h,'the tab knows it has been played in, the place and its hour');
  global.__noHome=0;const seen=new Set();let twice=false,was='';for(let i=0;i<40;i++){const k=X.homeNext().p.join();if(k===was)twice=true;was=k;seen.add(k);}check(seen.size===X.HOME_OWN.length&&!twice,'a new tab: all '+seen.size+' of its own views come up, none twice running');global.__noHome=1;}
// a flyer, from the menu
X.toMenu();step(20);change('a founder in the air',()=>X.pickStart('soarer'),false);
console.log(fails?'hold: '+fails+' FAILED':'hold: ok');process.exit(fails?1:0);
