// menu.js — the menu (v11.47, the person's ask): the world under the title screen's camera (v11.47.2: the sea shot at first, then wherever you last
// left, died or saved — MENU_SHOTS, menuCam), the title, and a column — new game, continue,
// options, and the creator once it is yours (save.js PROFILE.creator: the lab used once, or #creator in the URL). New game lists the founders
// (v11.75; each clade's species of the world from the first visit, v11.309: the arrow, the needle, the scuttle — the scuttle on the strand) in a new slot; continue lists the save files (save.js) to load, export to a file, or delete (twice: the word asks
// first); a file can be imported; options opens the effects list (effects.js) over the caldera; the creator opens the lab as the player's
// (lab.js lab.player: only what has been seen). Esc in play with the pointer free saves and returns here; z and l still open the bestiary and
// the lab from here (dev tools). choose() is the bare start the tests drive (anim, combat, physics): the body as the clade, the cells, play.
const menu={page:'main',confirm:null,busy:false,rise:0,wakeAt:0,idle:false,worldOf:null,worldRec:null,shot:null,contOf:null,home:null}; // home (v11.377): the view the title opened on, until play or the picker's daylight // contOf (v11.376): the last slot when the title opened on a kept view, not on its world (creative.js homeShow): continue is still its, through the fade
// worldRec (v11.195): that slot's whole record, kept from its read (the boot's) or its write (toMenu's), so continue need not read it again // worldOf (v11.189): the slot whose world is under the menu (continue's straight way in) // rise: the wall-clock ms at which the column comes up; wakeAt: the wall-clock ms the mouse last moved on the menu (the wall clock, not dt: a throttled loop — the app's pane — still idles at the right time)
const MENU_IDLE_IV=1000/30-2; // ms (v11.202): the least interval between the idle menu's frames — ~30 fps at 60, 120 or 144 Hz (the 2 ms the vsync's jitter); the person's #143 drew the menu at 120 fps for 57 min, 3 ms of the CPU a frame for a screen nobody watched
const MENU_RISE=2400,MENU_RISE_BACK=1200,MENU_IDLE=12000; // ms after the boot's black begins to fade (v11.189, main.js bootIn; to v11.188 after load) and after a return from play before the column rises; ms still before the menu fades away (v11.47.1)
function menuRise(ms){menu.rise=performance.now()+ms;mlistEl.classList.remove('up');menuWake();}
function menuWake(){menu.wakeAt=performance.now();if(menu.idle){menu.idle=false;menuEl.classList.remove('idle');}}
function updateMenu(){ // the column's rise and the idle fade (main.js, every frame; not over the picker, v11.393: its words are the way on)
  if(mode!=='menu'||!BOOT.done)return;const now=performance.now(); // !BOOT.done (v11.189): nothing rises or idles behind the loading page
  if(menu.rise&&now>=menu.rise){menu.rise=0;mlistEl.classList.add('up');}
  if(!menu.idle&&now-menu.wakeAt>MENU_IDLE&&!fxOpen&&!menu.busy&&!pick.on){menu.idle=true;menuEl.classList.add('idle');}
}
addEventListener('mousemove',()=>{if(mode==='menu')menuWake();});addEventListener('touchstart',()=>{if(mode==='menu')menuWake();},{passive:true});addEventListener('keydown',()=>{if(mode==='menu')menuWake();});
const mlistEl=document.getElementById('mlist'),msavesEl=document.getElementById('msaves'),mslotsEl=document.getElementById('mslots'),mcreatorEl=document.getElementById('mcreator'),mnoteEl=document.getElementById('mnote'),mfoundEl=document.getElementById('mfound'),mfoundersEl=document.getElementById('mfounders');
// The founder (v11.75, the person, 21 Sep 2026: "the founder is any existing species of the chosen clade — the roster is the presets"): new game lists
// each clade's founder (creatures_defs.js FOUNDER_OF; the roster's three players to v11.308) and every species the profile has seen up close (save.js PROFILE.seen, as the creator is gated), drifters excluded (LINEAGE §3:
// maybe later), in the bestiary's order; a click starts a new slot as that species — its spec copied with `founder` on it (creatures_defs.js founderDef:
// what is not physics comes from its row), its numbers derive's, its ability its parts' (player.js). Nothing here judges what can be played: the roster's
// sessile, buried and forage species are offered as they are (HANDOFF asks which should not be)
function founderList(){return ROSTER.filter(r=>r.clade!=='drifters'&&SPECS[r.id]&&(FOUNDER_OF[r.clade]===r.id||FOUNDER_ALSO[r.id]||seen('sp',r.id)));} // v11.309: each clade's founder (creatures_defs.js FOUNDER_OF) from the first visit — the roster's three players to v11.308
function founderClade(id){const sp=SPECS[id];if(!sp)return null;const spec=JSON.parse(specToJSON(sp));spec.founder=id;return playerClade(spec);} // a copy of the species' spec that knows its founder
function menuFounders(){pickEnter();} // v11.311: the founders alive at the stage, the seen in a row of names (pick.js); to v11.310 a list of words
// The title screen's camera (v11.47.2, the person's ask): a table of shots — the sea shot is the start (from the water 6 m up over the stage, player.js
// STAGE, the horizon in the middle, toward the nearest island with land; to v11.279 off ours' north-east coast toward its cone), the stage shot over
// the stage's floor (v11.13.1's over the peak's shallows, kept) — and after any game at all the title screen opens from the exact camera of the moment you left, died or last saved
// (save.js camNote/camRead, written synchronously at every one of those events), every time. The cells stream round player.pos, so a shot sets it too.
const MENU_SHOTS=(()=>{let b=null,bd=1e18;for(const R of ISLANDS){if(!R.land)continue;const d=Math.hypot(R.x-STAGE.x,R.z-STAGE.z);if(d<bd){bd=d;b=R;}}const dx=b?b.x-STAGE.x:0,dz=b?b.z-STAGE.z:-1,L=Math.hypot(dx,dz)||1;
  return {sea:{p:[STAGE.x,6,STAGE.z],d:[dx/L,0,dz/L]},stage:{p:[STAGE.x,dispY+0.6,STAGE.z+10],d:[0,-0.08,-1]}};})();
function menuCam(shot){const p=shot.p,d=shot.d;menu.shot={p:p.slice(),d:d.slice()};camera.position.set(p[0],p[1],p[2]);camera.lookAt(p[0]+d[0],p[1]+d[1],p[2]+d[2]);player.pos.set(p[0],p[1],p[2]);player.vel.set(0,0,0);snapMed=true;}
function camNow(){const d=V3(0,0,-1).applyQuaternion(camera.quaternion);return {p:[camera.position.x,camera.position.y,camera.position.z],d:[d.x,d.y,d.z]};}
function layoutMenu(){menuCam(menu.shot);} // the current shot again (a resize; the bestiary and the lab moved the camera)
menuCam(camRead()||MENU_SHOTS.sea); // the column rises when the boot has faded in (main.js BOOT), not at a fixed time (to v11.188 MENU_RISE after load)
function menuPage(p){if(menu.page==='found'&&p!=='found')pickLeave(p==='none');menu.page=p;menu.confirm=null;mlistEl.style.display=p==='main'?'':'none';msavesEl.classList.toggle('on',p==='saves');mfoundEl.classList.toggle('on',p==='found');if(p==='saves')menuSlots();if(p==='found')menuFounders();if(p==='main')contShow();menuWake();} // 'main' | 'saves' | 'found' (the founder, v11.75) | 'none' (the bestiary and the lab)
function menuRefresh(cb){mcreatorEl.style.display=PROFILE.creator?'':'none';saveRefresh(()=>{if(menu.page==='saves')menuSlots();contShow();if(cb)cb();});} // the profile and the slots read again (boot, main.js; the creator granted)
function menuNote(s){mnoteEl.textContent=s;mnoteEl.style.opacity=s?1:0;if(s)setTimeout(()=>{if(mnoteEl.textContent===s)mnoteEl.style.opacity=0;},3000);}
function fmtAgo(ms){const s=(Date.now()-ms)/1000;return s<90?'just now':s<5400?Math.round(s/60)+' min ago':s<172800?Math.round(s/3600)+' h ago':Math.round(s/86400)+' days ago';}
function fmtPlay(s){return s<3600?Math.max(1,Math.round(s/60))+' min':(s/3600).toFixed(1)+' h';}
function menuSlots(){
  if(!saveList.length){mslotsEl.innerHTML='<div class="mdim">no saved games</div>';return;}
  mslotsEl.innerHTML=saveList.map(r=>{const conf=menu.confirm===r.id,sp=r.specId&&r.specId!==r.clade?r.specId:''; // the list is the slots' summaries (v11.195, save.js slotSum) // a spec that is no preset shows its own id (v11.68)
    return '<div class="slot" data-id="'+escH(r.id)+'"><b>'+escH(r.name||'game')+'</b><span>'+escH(sp||nameOf(r.clade))+'</span>'+(r.gens>1?'<span>gen '+r.gens+'</span>':'')+'<span>'+fmtPlay(+r.playT||0)+'</span>'+(r.creative?'<span>creative</span>':'')+(r.over?'<span>the line ended</span>':'')+'<span>'+fmtAgo(+r.played||+r.made||Date.now())+'</span>'+(r.dead?'<span>'+r.dead+' dead · '+escH(r.cause)+'</span>':'')+'<i data-act="export">export</i><i data-act="del"'+(conf?' class="warn"':'')+'>'+(conf?'sure?':'delete')+'</i></div>';}).join('');
}
function menuGo(fn,how){ // how (v11.389): 'maps' lifts it when the ground the picker's first station sees stands (pick.js pickLift), 'draw' draws first even with the ground all there (a game out of the picker)
  // a quick fade to black round a change of world (a game starting, the menu coming back); the fade's own 1.8 s is the boot's and death's
  if(menu.busy)return;menu.busy=true;fadeEl.style.transition='opacity .35s';fadeEl.style.opacity=1;
  setTimeout(()=>{HOLD.arm=true;try{fn();}finally{HOLD.arm=false;}const up=()=>{menu.busy=false;fadeEl.style.opacity=0;setTimeout(()=>{fadeEl.style.transition='';},500);};if(how==='maps')pickHold(up);else worldHold(up,how==='draw');},380); // v11.388: the black stays till the place is built (save.js HOLD)
}
function menuTurn(p){if(pickGoing())return;if(p==='found'){menuGo(()=>menuPage(p),'maps');return;}const s=pick.shot?{x:pick.shot.p[0],z:pick.shot.p[2]}:null;if(s&&!crvReady(s.x,s.z))menuGo(()=>{menuPage(p);cellsAround();});else menuPage(p);} // to the founders and back, through the short fade (v11.377; v11.389: the founders with no ground to wait for; back, the title's ground built again behind it if it went)
function choose(c,pos,yaw,pitch){ // into play as clade c (an index or the clade), at pos (the stage by default, player.js STAGE): the body, the cells round it, the mode
  const C=typeof c==='number'?CLADES[c]:c;
  playerBody(C,pos||V3(STAGE.x,dispY,STAGE.z),yaw,pitch);cellsAround();
  mode='play';menu.contOf=null;menu.home=null;menuEl.classList.add('gone');fxShow(false);
  hintEl.textContent=C.flies?(isTouch?'left side: drag up to fly where you look, further to beat the wings. right side: drag to look':(FX.freeLook?'mouse looks, w flies where you look,':'mouse steers,')+' a d circle, space beats the wings, shift harder, s brakes, c folds and dives. space off the ground or the water'):isTouch?'left side: drag to swim. right side: drag to steer, tap to bite, hold to grab. two fingers: ability':(FX.freeLook?'mouse looks, w a d swim, s reverse,':'mouse steers, w a s d swim,')+' space rise, c dive, shift burst, q ability, x lay, click bite, right button or r hold, f first person, tab cursor, m mute, g creative, esc menu';
  hintEl.style.opacity=1;setTimeout(()=>{hintEl.style.opacity=0;},10000);
  saveT=SAVE_EVERY;initAudio();tryLock();
}
function toMenu(){ // play to the menu (esc with the pointer free): the game saved, the world cleared, the peak's cells back under the menu's camera
  if(mode!=='play'||menu.busy)return;const wid=curSave?curSave.id:null;saveLeave();unlock(); // wid (v11.189): the world under the menu is this slot's still — continue goes straight back in; saveLeave (v11.204): the save walked through the fade, not at the key
  const shot=camNow(); // the camera as it is: the title screen opens from here (v11.47.2)
  menuGo(()=>{const wrec=saveFinish(wid);worldLeave();curSave=null;playerDrop();mode='menu';menuCam(shot);menu.worldOf=wid;menu.worldRec=wrec&&wrec.id===wid?wrec:null;menuEl.classList.remove('gone');menuPage('main');menuRise(MENU_RISE_BACK);hintEl.style.opacity=0;menuRefresh();});
}
document.getElementById('mnew').addEventListener('click',()=>{if(mode==='menu'&&menu.page==='main')menuTurn('found');}); // v11.75: the founder's list (the finback was the start to v11.74)
document.getElementById('mfback').addEventListener('click',()=>{if(mode==='menu')menuTurn('main');});
mfoundersEl.addEventListener('click',e=>{if(mode!=='menu'||menu.page!=='found')return;let el=e.target;while(el&&el!==mfoundersEl&&!(el.dataset&&(el.dataset.id||el.dataset.go)))el=el.parentNode;if(!el||el===mfoundersEl)return;pickClick(el);});
// Continue (v11.189; the person, 20 Nov 2026: "a game world that you can enter by hitting continue, just like that, right in the world you already see"):
// the slot whose world the menu shows (menu.worldOf: the boot opened it under the last camera, or play left it there), the player put into it where it
// was — no fade, nothing cleared — when its body is within CONT_NEAR of the camera; any other slot, or one whose body is elsewhere (a death that continued
// as a child far off), through the fade as before. `saves` is the list (to v11.188 continue was).
// v11.213 (the person, 22 Nov 2026: "continue should only ever do one thing, which is bring you to your last … moment of play. If you died, no continue
// screen because nothing to continue. You have to go into saves and then continue a save. Otherwise, continue should not be there."): continue is the
// slot whose world the menu shows, and only it — not the latest slot that can go on, not the list. It is not there when that slot is over (a death that
// ended the line) or the menu shows no slot's world (a first visit); `saves` continues any other (contShow, after every change of the list or the world).
const CONT_NEAR=60;
function contRec(){const id=menu.worldOf===null?menu.contOf:menu.worldOf;return id===null?null:saveList.find(r=>r.id===id&&!r.over)||null;} // the shown slot, if it can go on (v11.213: nothing else)
function contShow(){const el=document.getElementById('mcont');if(el)el.style.display=contRec()?'':'none';} // continue there only when it has its one thing to do
// v11.195: `s` is a slot's summary; the shown slot's record is menu.worldRec (no read), any other is read whole first (slotGet), then the fade
function menuContinue(s){if(!s||s.over)return;const p=Array.isArray(s.pos)?s.pos:null,W=menu.worldRec,near=p&&s.id===menu.worldOf&&W&&W.id===s.id&&Math.hypot(p[0]-camera.position.x,p[1]-camera.position.y,p[2]-camera.position.z)<CONT_NEAR;
  if(near){menu.worldOf=null;menu.worldRec=null;slotPlayer(W);}else slotGet(s.id,rec=>{if(!rec||rec.over||mode!=='menu')return;menuGo(()=>{menu.worldOf=null;menu.worldRec=null;startFrom(rec);});});}
document.getElementById('mcont').addEventListener('click',()=>{if(mode!=='menu'||menu.busy)return;const rec=contRec();if(rec)menuContinue(rec);});
document.getElementById('mload').addEventListener('click',()=>{if(mode==='menu')menuPage('saves');});
document.getElementById('mopt').addEventListener('click',()=>{if(mode==='menu')fxShow(!fxOpen);});
mcreatorEl.addEventListener('click',()=>{if(mode==='menu'&&menu.page==='main')labEnter(undefined,true);});
document.getElementById('mback').addEventListener('click',()=>{if(mode==='menu')menuPage('main');});
document.getElementById('mimport').addEventListener('click',()=>{if(mode!=='menu')return;filePick(txt=>{saveImport(txt,rec=>{if(rec){menuNote('imported '+rec.name);menuSlots();}else menuNote('not a tethys save file');});});});
mslotsEl.addEventListener('click',e=>{
  if(mode!=='menu')return;let el=e.target;const act=el.dataset&&el.dataset.act;while(el&&el!==mslotsEl&&!(el.dataset&&el.dataset.id))el=el.parentNode;if(!el||el===mslotsEl)return;
  const id=el.dataset.id,rec=saveList.find(r=>r.id===id);if(!rec)return;
  if(act==='del'){if(menu.confirm===id){menu.confirm=null;if(menu.worldOf===id){menu.worldOf=null;menu.worldRec=null;}slotDel(id,()=>{saveRefresh(menuSlots);});}else{menu.confirm=id;menuSlots();}}
  else if(act==='export')slotGet(id,r=>{if(r)fileSave((r.name||'game').replace(/[^\w-]+/g,'_')+'.tethys.json',slotJSON(r));else menuNote('that save could not be read');}); // the slot whole (v11.195: the list holds its summary)
  else if(rec.over)menuNote('this line has ended'); // v11.69: no living child at the last death — the slot is kept to look at (the shrine, later), never continued
  else menuContinue(rec); // the shown slot straight in (v11.189), another through the fade
});
addEventListener('keydown',e=>{if(e.code!=='Escape'||e.defaultPrevented)return;if(mode==='play'&&!locked&&!player.dead)toMenu();else if(mode==='menu'&&menu.page==='saves')menuPage('main');else if(mode==='menu'&&menu.page==='found')menuTurn('main');}); // effects.js takes esc first when its list is open (and prevents the default); with the pointer locked the browser keeps the first esc for the lock
