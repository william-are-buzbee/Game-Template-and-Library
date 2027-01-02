// The creator as the player sees it (v11.248, creator.js): the lab with its words taken away. Headless, against the stub's DOM: for every species
// of SPECS and every clade's blank, opened in the creator with everything seen, the overlay is drawn without a throw — one picture tile a part kind
// of the clade in its standard style (v11.250, CRT_STD), the same column for every body of a clade, each dropped on each body and built, the bar's icons, the coat swatches, the
// name — and nothing but the name is a word on the screen (every other word is a tooltip). The undo and redo walk back and forth to the very spec;
// the conception's window shows its budget bar and the lay and decline icons. The drag onto the body and off it is the browser's (raycasts): looked
// at, not tested here.
//   node test/creator.js
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__cr={lab,labEnter,labLeave,labLoad,labBuild,labUndo,labRedo,labUndoPush,labStyles,crtEl,crtRender,CRT,CRT_STD,CRT_CFG,crtConfigs,crtUsable,crtCfgApply,crtAddCfg,crtSelect,crtShape,labPlaceKeys,labPartMove,LAB_SP,paramsFor,labNoonH,labClock,LAB_STAGE,SOLAR_H0,DAY_H,getClock:()=>clockH,setClock:h=>{clockH=h;},crtKinds,crtSpecOf,stylesFor,validate,compile,derive,limbRoot,LIMB_JOB,DEG,labLimbSel,labLimbAct,labLimbWheel,labLimbWs,labAimFrom,labAimVec,PROFILE,SEAT,seatMesh,seatNear,seatInside,SPECS,SPEC_BLANK,PARTS,spineOf,spineSize,setMode:m=>{mode=m;},makeChain,simSeed,labArmsEach,labArmsMap,labArmMove,labArmAt,armsPlan,PLANS,crtArmAdd,crtBundle,crtMultiOk,labBundleTake,labBundleSet,coatTab,coatFromColour,crtCoatTabs,coatPigments,pigmentRgb,COAT_PIGMENTS,COAT_ROLE,coatFill,rgb2hsl,hsl2rgb,PAL_FIXED};';
const tmp=path.join(require('os').tmpdir(),'tethys_creator_'+process.pid+'.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';
const log=console.log,warn=console.warn;console.log=()=>{};console.warn=()=>{};
require('./stub.js');require('./geo.js')(global.THREE);require(tmp);
console.log=log;console.warn=warn;
const X=global.__cr,bad=[],fail=(...a)=>bad.push(a.join(' '));
// v11.309: the presets as v11.308 had them (test/presets308.json: the soft-arm, the finback, the coilshell) put back among the species for this test —
// the game has no presets now, and they are the bodies much of what follows was pinned on (their limbs, beaks and rings)
{const OLD=JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'presets308.json'),'utf8'));for(const id in OLD)X.SPECS[id]=OLD[id];}
// everything seen, as a profile that has met every species
for(const id in X.SPECS){const sp=X.SPECS[id],S=X.PROFILE.seen;if(S.sp.indexOf(id)<0)S.sp.push(id);if(S.cl.indexOf(sp.clade)<0)S.cl.push(sp.clade);if(S.co.indexOf(sp.core.kind)<0)S.co.push(sp.core.kind);
  for(const p of sp.parts){const v=p.kind+':'+(p.style||X.PARTS[p.kind].styles[0]);if(S.pt.indexOf(v)<0)S.pt.push(v);}}
X.setMode('menu');X.labEnter(X.SPECS.fin,true);
if(!X.lab.player)fail('the creator did not open as the player\'s');
const words=h=>h.replace(/<div id="crt-stats">[\s\S]*?<\/div><\/div><\/div>(?!<div class="st")/,'').replace(/<input[^>]*>/g,'').replace(/title="[^"]*"/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(); // what the screen says: the markup's text, the name's field, the tooltips and the stat sheet (v11.266: its words the person's ask) aside
let n=0,tiles=0;const cols={};
// the standard styles: one for every kind a clade's cores take, each a style of that clade
for(const cl in X.CRT_STD)for(const k of Object.keys(X.PARTS)){const st=X.stylesFor(k,cl),d=X.CRT_STD[cl][k];if(st.length&&!d)fail(cl,'no standard '+k);if(d&&st.indexOf(d)<0)fail(cl,'the standard '+k+' '+d+' is not the clade\'s');
  if(d){try{const b=X.compile(X.crtSpecOf(k,d,cl),1,undefined,{split:true});if(!b.built[0]||!b.built[0].meshes||!b.built[0].meshes.length)fail(cl,'the picture of '+k+' has no mesh');}catch(e){fail(cl,'the picture of '+k+' threw: '+e.message);}}}
const all=Object.keys(X.SPECS).map(k=>X.SPECS[k]).concat(Object.keys(X.SPEC_BLANK).map(k=>X.SPEC_BLANK[k]));
for(const sp of all){
  try{X.labLoad(sp);X.crtRender();}catch(e){fail(sp.id,sp.clade,'the overlay threw: '+e.message);continue;}
  const h=X.crtEl.innerHTML||'',v=X.lab.v;
  // one tab a part (v11.250 one tile; v11.254 a tab): every kind the clade has, once, pictured by the clade's standard style; and the tabs the same for every body of the clade
  const col=(h.split('<div id="crt-tabs">')[1]||'').split('<div id="crt-vars">')[0].replace(/ src="[^"]*"/g,'').replace(/ class="tab[^"]*"/g,'');
  if(cols[v.clade]===undefined)cols[v.clade]=col;else if(cols[v.clade]!==col)fail(sp.id,'the tabs differ from the '+v.clade+"' first body's");
  for(const kind of X.crtKinds(v.clade)){tiles++;const m=h.split('data-tab="'+kind+'"').length-1;if(m!==1)fail(sp.id,m+' tabs for '+kind);if(h.indexOf('p|'+v.clade+'|'+kind+'|'+X.CRT_STD[v.clade][kind])<0)fail(sp.id,kind+'\'s tab is not its standard style');
    const t=JSON.parse(JSON.stringify(sp)),st=X.CRT_STD[v.clade][kind];if(!X.crtAddCfg(t,{style:st,p:{kind:kind,style:st},from:null,k:0,also:[]}))continue; // the standard dropped on this body builds
    try{X.labLoad(t);if(!X.lab.b)fail(sp.id,'with '+kind+' added it does not build');}catch(e){fail(sp.id,'with '+kind+' added the lab threw: '+e.message);}}
  for(const a of ['undo','redo','turn','swim','act','new','keep','done'])if(h.indexOf('data-crt="'+a+'"')<0)fail(sp.id,'no '+a+' icon');
  if(h.indexOf('id="crt-name"')<0)fail(sp.id,'no name');
  {const st=(h.split('<div id="crt-stats">')[1]||'');if(X.lab.d&&!['speed','yaw','pitch','accel','mass','length'].every(k=>st.indexOf('data-bar="'+k+'"')>=0&&st.indexOf('class="k"')>=0))fail(sp.id,'the stat sheet is not speed, turning left-right and up-down, acceleration, mass, length, each a word (v11.266)');if((h.split('<div id="crt-top">')[1]||'').split('</div>')[0].indexOf('data-bar')>=0)fail(sp.id,'bars still under the name');}
  if(h.indexOf('data-coat="')<0)fail(sp.id,'no coat swatch');
  const w=words(h);if(w)fail(sp.id,'words on the screen: "'+w.slice(0,80)+'"');
  n++;}
// nothing seen (v11.250.1, the person: "all parts unlock by default"): a fresh profile has every part of the clade and every species to start from
{const S=X.PROFILE.seen,keep={};for(const k in S){keep[k]=S[k].slice();S[k].length=0;}
  for(const id of ['fin','eel','soft','sickle','jelly']){X.labLoad(X.SPECS[id]);X.CRT.pick=true;X.crtRender();const h=X.crtEl.innerHTML||'',cl=X.SPECS[id].clade,want=Object.keys(X.CRT_STD[cl]).filter(k=>X.stylesFor(k,cl).length);
    for(const k of want)if(h.indexOf('data-tab="'+k+'"')<0)fail(id,'with nothing seen, no tab for '+k);
    for(const sid in X.SPECS)if(h.indexOf('data-load="'+sid+'"')<0)fail(id,'with nothing seen, '+sid+' is not in the picker');}
  X.CRT.pick=false;for(const k in S){S[k].length=0;for(const v of keep[k])S[k].push(v);}}
// the parts breathe with the body (v11.252): in the lab every part's own mesh hangs from the body's, so a mantle's pulse or a coil's breath moves it
// as the merged body moves it in play — beside the body, the flesh swelled over the eyes
for(const id of ['soft','plumb','coil','sickle','fin']){X.labLoad(X.SPECS[id]);const b=X.lab.b;b.built.forEach((r,i)=>{if(!r||!r.meshes)return;const m=r.meshes[r.meshes.length-1];
  if(r.P[1]>r.P[0]&&m.parent!==b.body)fail(id,X.lab.v.parts[i].kind,'its mesh does not hang from the body');});}
// a part's variants (v11.253 its configs; v11.254 the panel's): a click on a part picks it and opens its tab — the part as each species of the clade
// wears it and each style none wears, those that build on this body offered (the rest dimmed), the part's own lit — and every one offered either
// takes the part over (its style; its numbers, lengths scaled by the girths; its place kept), an undo putting it back, or is added to the body and builds
let cfgN=0,cfgTaken=0,cfgAdded=0;
for(const id of ['soft','ortho','fin','sickle','scuttle','jelly']){X.labLoad(X.SPECS[id]);const v=X.lab.v;
  v.parts.forEach((p,i)=>{const all=X.crtConfigs(p.kind,v.clade,v.core.kind);if(!all.length){fail(id,p.kind,'no variants');return;}
    const ok=X.crtUsable(p.kind);if(!ok.length)fail(id,p.kind,'no variant builds on it');
    X.crtSelect(i);if(X.CRT.tab!==p.kind)fail(id,p.kind,'picked, its tab is '+X.CRT.tab);const h=X.crtEl.innerHTML||'',vs=(h.split('<div id="crt-vars">')[1]||'').split('<div id="crt-top">')[0],arm=(vs.match(/data-v="-1"/g)||[]).length,n=(vs.match(/data-v="/g)||[]).length-arm,t=(vs.match(/class="tile/g)||[]).length-arm;/* v11.261: the arm pair's tile is not a variant */
    if(n!==ok.length||t!==all.length)fail(id,p.kind,'the panel offers '+n+' of '+ok.length+', shows '+t+' of '+all.length);
    if(!all.some(c=>X.crtShape(c.p)===X.crtShape(X.lab.spec.parts[i])))fail(id,p.kind,'its own shape is not a variant');else if(vs.indexOf('class="tile on')<0)fail(id,p.kind,'the part\'s own variant is not lit');
    if(words(h))fail(id,p.kind,'words on the screen with a part picked: "'+words(h).slice(0,60)+'"');cfgN+=ok.length;
    const before=JSON.stringify(X.lab.spec),pv=JSON.parse(JSON.stringify(v.parts[i])),c=all[ok[ok.length-1]];
    X.crtCfgApply(i,c);const np=X.lab.spec.parts[i];if(!X.lab.b)fail(id,p.kind,'a variant taken: the body did not build');
    if(np.style!==c.style)fail(id,p.kind,'a variant taken: the style is '+np.style+', not '+c.style);
    for(const k of ['x','y','z'])if(typeof pv[k]==='number'&&X.paramsFor(p.kind,c.style).indexOf(k)>=0&&np[k]!==pv[k])fail(id,p.kind,'a variant taken moved its '+k);
    X.labUndo();if(JSON.stringify(X.lab.spec)!==before)fail(id,p.kind,'undo does not put the part back');cfgTaken++;
    X.crtSelect(-1);if(X.CRT.sel!==-1||(X.crtEl.innerHTML||'').indexOf('tile on')>=0)fail(id,p.kind,'let go, a variant is still lit');});
  for(const kind of X.crtKinds(v.clade))for(const j of X.crtUsable(kind)){const c=X.crtConfigs(kind,v.clade,v.core.kind)[j],t=JSON.parse(JSON.stringify(X.lab.spec));
    if(!X.crtAddCfg(t,c))continue;try{X.labLoad(t);if(!X.lab.b)fail(id,'with a '+kind+' '+c.style+' added it does not build');else cfgAdded++;}catch(e){fail(id,'with a '+kind+' '+c.style+' added the lab threw: '+e.message);}X.labLoad(X.SPECS[id]);}}
// any ringmouth takes a shell (the person, 29 Nov 2026: "I should be able to add a large cone to whatever ringmouth I'm building"): every shell
// variant is offered on every ringmouth core that takes one
for(const id in X.SPECS){const sp=X.SPECS[id];if(sp.clade!=='ringmouths'||!X.stylesFor('shell','ringmouths',sp.core.kind).length)continue;X.labLoad(sp);
  const all=X.crtConfigs('shell','ringmouths',sp.core.kind),ok=X.crtUsable('shell');if(ok.length!==all.length)fail(id,'offers '+ok.length+' of '+all.length+' shells');}
// the hand moves every part by its own place (v11.254: a shell's place is cz and cy, a cone's z0 and y, a row's z0 and z1; only z and y were moved,
// so a shell stood still): every part of a placed style, dragged by 0.3 up and 0.4 back, moves those numbers and builds
let moved=0;
for(const id of ['soft','ortho','coil','fin','plumb','sickle','scuttle','jelly']){X.labLoad(X.SPECS[id]);
  X.lab.v.parts.forEach((pv,i)=>{const K=X.labPlaceKeys(pv);if(!K.z.length&&!K.y.length)return;const at={};for(const k of K.z.concat(K.y))if(typeof pv[k]==='number')at[k]=pv[k];
    X.LAB_SP.drag={kind:'part',i:i,off:null,gone:false,moved:9,p0:null,at:at};X.labPartMove(i,0.3,-0.4);X.LAB_SP.drag=null;const p=X.lab.spec.parts[i];
    for(const k of K.z)if(typeof at[k]==='number'&&Math.abs(p[k]-(at[k]-0.4))>1e-3)fail(id,pv.kind,pv.style,k+' did not move back');
    for(const k of K.y)if(typeof at[k]==='number'&&Math.abs(p[k]-(at[k]+0.3))>1e-3)fail(id,pv.kind,pv.style,k+' did not move up');
    X.labBuild();if(!X.lab.b)fail(id,pv.kind,'moved, it does not build');moved++;X.labLoad(X.SPECS[id]);});}
{const K=X.labPlaceKeys({kind:'shell',style:'cone'}),C=X.labPlaceKeys({kind:'shell',style:'coil'});if(K.z.join()!=='z0'||K.y.join()!=='y'||C.z.join()!=='cz'||C.y.join()!=='cy')fail('shell','its place is not its own numbers: cone '+JSON.stringify(K)+', coil '+JSON.stringify(C));}
{const cs=X.crtConfigs('mouth','ringmouths','mantle');if(!cs.some(c=>c.also.indexOf('great')>=0&&c.also.indexOf('soft')>=0))fail('soft','the great\'s beak and the soft-arm\'s are not one variant');if(!cs.some(c=>c.also.indexOf('ortho')>=0&&c.also.indexOf('quill')>=0))fail('ortho','the ortho\'s blades and the quill\'s are not one variant');} // v11.511: the ortho had the soft-arm's beak to then, and has the blades
// one appendage (v11.255): every style of every clade on bodies of each core — built for play (every limb of the body one rig, two chains a
// mirrored limb, one on the midline) and for the lab (a rig a limb, its own meshes); the root on the skin; the mirror's chain the first's
// reflected; a feeder blooming open on the bite and closing after; nothing a ring's arm reads (combat's armsOf) taken from the limbs; every
// chain, in play and in the lab, with makeChain's keys alone (v11.258)
let limbs=0;const CHAIN_K=Object.keys(X.makeChain(1,1,0,1,0)).join(); // every chain one shape (v11.258): makeChain's keys in its order, none added by a builder
for(const id of ['soft','coil','fin','eel','sickle','scuttle','tread']){const sp=X.SPECS[id];if(!sp)continue;
  for(const st of X.stylesFor('limb',sp.clade,sp.core.kind)){
    for(const lim of [{kind:'limb',style:st},{kind:'limb',style:st,x:0,y:5},{kind:'limb',style:st,mirror:false,x:-0.3}]){
      const t=JSON.parse(JSON.stringify(sp));t.parts=t.parts.filter(p=>p.kind!=='limb'); /* the body's own appendages (v11.257: the petals) aside: these count their own */t.parts.push(lim);t.parts.push({kind:'limb',style:st,z:0});const v=X.validate(t).spec,n=v.parts.length;
      let b,bs;try{b=X.compile(v,1);bs=X.compile(v,1,undefined,{split:true});}catch(e){fail(id,st,'does not build: '+e.message);continue;}
      const lr=b.rigs.filter(r=>r.limb);if(lr.length!==1)fail(id,st,lr.length+' limb rigs in play, not one');
      const want=[v.parts[n-2],v.parts[n-1]].reduce((a,p)=>a+(p.mirror&&Math.abs(X.limbRoot(b.F,p.x,p.y,p.z).x)>1e-3?2:1),0);
      if(lr[0]&&lr[0].chains.length!==want)fail(id,st,JSON.stringify(lim),'chains '+lr[0].chains.length+', not '+want);
      if(!b.F.finish)for(const i of [n-2,n-1]){const r=bs.built[i];if(!r||!r.rig||!r.rig.limb)fail(id,st,'in the lab a limb has no rig of its own');else if(!r.meshes||r.meshes.indexOf(r.rig.mesh)<0)fail(id,st,'in the lab a limb\'s rig is not among its meshes');}
      for(const r of b.rigs.concat(bs.rigs))for(const c of r.chains)if(Object.keys(c).join()!==CHAIN_K){fail(id,st,'a chain off makeChain\'s keys (v11.258, the shape rule): '+Object.keys(c).filter(k=>CHAIN_K.split(',').indexOf(k)<0).join(' '));break;}
      const c0=lr[0]&&lr[0].chains[0],p0=v.parts[n-2];
      if(c0){const zz=Math.max(b.F.tail,Math.min(b.F.nose,p0.z)),rx=b.F.wAt(zz),ry=b.F.hAt(zz);
        if(lim.x===undefined&&rx>1e-3&&ry>1e-3){const u=p0.x/rx,w=(p0.y-(b.F.cy||0))/ry,e=b.F.round===false?Math.max(Math.abs(u),Math.abs(w)):Math.hypot(u,w);if(Math.abs(e-1)>1e-3)fail(id,st,'placed by default, the root is off the skin ('+e.toFixed(3)+' of the surface)');}
        // where it was put, to the micrometre, if that is on the body (v11.256: no projection); v11.478: put off it (5 m over it, here), on the nearest of it that keeps still (a fin holds nothing) — every part belongs to a body
        // v11.511: nor do the valves (a scuttle's leaves lift and come down): they are known in the lab's build, where each part has its own
        const V=[],v3=new THREE.Vector3(),vl=new Set();bs.built.forEach((r,i)=>{if(r&&v.parts[i]&&v.parts[i].kind==='valves')for(const o of r.nodes||[])o.traverse(m=>vl.add(m));});bs.g.updateMatrixWorld(true);bs.g.traverse(m=>{if(!m.isMesh||vl.has(m)||m!==bs.body&&bs.rigs.some(r=>r.mesh===m))return;const A=m.geometry.attributes.position;for(let i=0;i<A.count;i++){v3.set(A.getX(i),A.getY(i),A.getZ(i)).applyMatrix4(m.matrixWorld);V.push(v3.x,v3.y,v3.z);}});
        const T=X.seatMesh(V),q=[0,0,0],near=Math.sqrt(X.seatNear(T,p0.x,p0.y,p0.z,Infinity,q)),went=Math.hypot(c0.restL[0]-p0.x,c0.restL[1]-p0.y,c0.restL[2]-p0.z),at=Math.sqrt(X.seatNear(T,c0.restL[0],c0.restL[1],c0.restL[2],Infinity,q)),in_=X.seatInside(T,p0.x,p0.y,p0.z);
        if(near<=0.002||in_?went>1e-6:near>X.SEAT.near+1e-6&&(at>2*X.SEAT.near+1e-3||!b.F.finish&&went>1.25*near+2*X.SEAT.near))fail(id,st,JSON.stringify(lim),'the root is not where it was put, nor on the body beside it: put '+near.toFixed(4)+' m off it, moved '+went.toFixed(4)+' m, now '+at.toFixed(4)+' m off');
        const c1=lr[0].chains[1];if(c1&&p0.mirror!==false&&!(p0.ring>=2)&&Math.abs(p0.x)>1e-3)for(let k=0;k<=c0.n;k++)if(Math.abs(c1.restL[k*3]+c0.restL[k*3])>1e-6||Math.abs(c1.restL[k*3+1]-c0.restL[k*3+1])>1e-6||Math.abs(c1.restL[k*3+2]-c0.restL[k*3+2])>1e-6){fail(id,st,'the mirror is not the reflection');break;}}
      if(X.LIMB_JOB[st]==='feed'&&c0){b.anim(0.5,0,{});const a=Array.from(c0.restL);b.anim(0.5,0,{strike:1});const o=Array.from(c0.restL);b.anim(0.5,0,{});const z=Array.from(c0.restL);
        const d=(q,r)=>Math.hypot(q[q.length-3]-r[r.length-3],q[q.length-2]-r[r.length-2],q[q.length-1]-r[r.length-1]);/* the tip, at one moment of the body's clock (its sway yaws the points: the limbs ride it) */
        if(!(d(o,a)>1e-4))fail(id,st,'the feeder does not open on the bite');if(d(z,a)>1e-6)fail(id,st,'the feeder does not close after it');}
      limbs++;}}}
// the in-game mouths as pieces (v11.256 rebuilt here; v11.257 the roster's own: the person, "lets move onto making the mouth parts that exist now
// but implement them as individual pieces"): every species whose mouth is a `hole` and a ring of `petal` appendages, built back into the ring of
// petals it was (v11.256's tentacles: n the ring, idle, tell and kk the rest's, the cock's and the bite's opening over ringPose's 0.7), has every
// chain point where that ring's is — at rest, cocked, biting, both — to 10 µm (the numbers are written to six places), and the same grip, edge,
// gape, mass, speed, turn and filter. v11.260 (the person: "separate appendages is the right call, but still inverted on each side"): the
// petals are mirrored pairs, so the ring they make is turned until it is its own mirror (by at most half a gap); the ring's chains are turned by as much
let rebuilt=0;
for(const id in X.SPECS){const sp0=X.SPECS[id],hi=sp0.parts.findIndex(p=>p.kind==='mouth'&&p.style==='hole'),lp=sp0.parts[hi+1];if(hi<0||!lp||lp.kind!=='limb'||lp.style!=='petal')continue;
  let np=0;while(sp0.parts[hi+1+np]&&sp0.parts[hi+1+np].kind==='limb'&&sp0.parts[hi+1+np].style==='petal'){const q=sp0.parts[hi+1+np];if(!q.mirror||!q.bloom||q.ring>=2)fail(id,'petal '+np+' is not a mirrored piece of the ring');np++;}
  const N=2*np,cy=lp.ringY||0,step=2*Math.PI/N,a1=Math.atan2(-lp.x,lp.y-cy)-0.5,dl=a1-Math.round(a1/step)*step;/* the ring the pairs are: its petals' (ph 0.5 from the top) turned by dl, v11.260 */
  if(Math.abs(dl)>Math.PI/8+1e-6)fail(id,'the ring turned '+(dl*180/Math.PI).toFixed(1)+'°');
  const h=sp0.parts[hi],old=JSON.parse(JSON.stringify(sp0));old.parts.splice(hi,1+np,Object.assign({kind:'mouth',style:'tentacles',z:h.z,r:h.r,len:h.len,n:N,w:lp.w,segs:lp.segs,idle:lp.rest/0.7,tell:lp.tell/0.7,kk:lp.gape/0.7,pulse:!!lp.pulse},h.edge?{edge:h.edge}:{},h.sieve?{sieve:true}:{}));
  /* two steps, as the body's sway yaws the mouth and a turn about the axis does not commute with it: the pairs are the ring their first piece makes
     (turned), and that ring turned back by dl is the petals' ring the mouth was */
  const ringOf=back=>{const sp=JSON.parse(JSON.stringify(sp0)),c=Math.cos(back?-dl:0),sn=Math.sin(back?-dl:0),y=lp.y-cy,D=Math.PI/180,dv=[Math.cos(lp.pitch*D)*Math.sin(lp.yaw*D),Math.sin(lp.pitch*D),Math.cos(lp.pitch*D)*Math.cos(lp.yaw*D)],dx=dv[0]*c-dv[1]*sn,dy=dv[0]*sn+dv[1]*c;
    sp.parts.splice(hi+1,np,Object.assign({},lp,{x:lp.x*c-y*sn,y:cy+lp.x*sn+y*c,yaw:Math.atan2(dx,dv[2])/D,pitch:Math.asin(Math.max(-1,Math.min(1,dy)))/D,ring:N,mirror:false,bloom:false}));return sp;};
  let a,b,t,u;try{a=X.compile(X.validate(old).spec,1);b=X.compile(X.validate(JSON.parse(JSON.stringify(sp0))).spec,1);t=X.compile(X.validate(ringOf(false)).spec,1);u=X.compile(X.validate(ringOf(true)).spec,1);}catch(e){fail(id,'the mouth as pieces threw: '+e.message);continue;}
  const o=a.rigs.find(q=>q.chains.some(c=>c.mouth)&&!q.limb),l=b.rigs.find(q=>q.limb),lt=t.rigs.find(q=>q.limb),lu=u.rigs.find(q=>q.limb);if(!o||!l||o.chains.length!==l.chains.length){fail(id,'the pieces are not the petals\' chains');continue;}
  const far=(P,Q)=>{let worst=0;for(const c of P.chains){let best=1e9;for(const d of Q.chains){let e=0;for(let k=0;k<=c.n;k++)e=Math.max(e,Math.hypot(c.restL[k*3]-d.restL[k*3],c.restL[k*3+1]-d.restL[k*3+1],c.restL[k*3+2]-d.restL[k*3+2]));best=Math.min(best,e);}worst=Math.max(worst,best);}return worst;};
  for(const [nm,st] of [['rest',{}],['cock',{tell:1}],['bite',{strike:1}],['both',{tell:1,strike:1}],['your bite',{pulse:1}]]){for(const q of [a,b,t,u])q.anim(1,0,st);
    const w1=far(o,lu),w2=far(l,lt);if(w1>1e-5)fail(id,'the pairs\' ring turned back is '+w1.toExponential(1)+' m from the petals\' ring '+nm);if(w2>1e-5)fail(id,'the pairs are '+w2.toExponential(1)+' m from their ring '+nm);}
  if(a.edge!==b.edge)fail(id,'the edge is '+b.edge+', was '+a.edge);if(Math.abs(a.gape-b.gape)>1e-9)fail(id,'the gape is '+b.gape+', was '+a.gape);if(JSON.stringify(a.grip)!==JSON.stringify(b.grip))fail(id,'the grip moved: '+JSON.stringify(b.grip));
  const da=X.derive(X.validate(old).spec),db=X.derive(X.validate(JSON.parse(JSON.stringify(sp0))).spec);
  for(const k of ['mass','speed','turn','accel','filter'])if(typeof da[k]==='number'&&Math.abs(da[k]-db[k])>Math.max(1e-6,Math.abs(da[k])*1e-4))fail(id,'derive\'s '+k+' is '+db[k]+', was '+da[k]);
  rebuilt++;}
if(rebuilt<11)fail('rebuilt','only '+rebuilt+' mouths are pieces'); // v11.507: 12 before the eel's: its mouth is a style again, six wedges that are its own face's ridges (longback.js lkMouth)
// a ring or a pair made pieces of their own (v11.257, the strip's split): the finback's petals made a ring again and broken into its three mirrored
// pairs (v11.260: a ring its own mirror splits into pairs), the same ring twisted (not its own mirror) into its six, and a mirrored palp pair into its two, every chain where the whole's was, at rest and on the bite (the pieces of a ring open about its axis, `bloom`), each piece its own part
let split=0;
for(const [id,pick,want,tw] of [['fin',p=>p.kind==='limb'&&p.ring>=2,3,0],['fin',p=>p.kind==='limb'&&p.ring>=2,6,15],['sickle',null,2,0]]){const sp=JSON.parse(JSON.stringify(X.SPECS[id]));if(!pick)sp.parts.push({kind:'limb',style:'palp',x:0.3,y:-0.2,z:1});
  else{const i0=sp.parts.findIndex(p=>p.kind==='limb'&&p.style==='petal');let k=i0+1;while(sp.parts[k]&&sp.parts[k].kind==='limb'&&sp.parts[k].style==='petal')k++;sp.parts.splice(i0,k-i0,Object.assign({},sp.parts[i0],{ring:6,mirror:false,bloom:false,twist:tw}));}X.labLoad(sp);
  const i=pick?X.lab.spec.parts.findIndex(pick):X.lab.spec.parts.length-1,n0=X.lab.spec.parts.length;if(i<0){fail(id,'nothing to split');continue;}
  const a=X.compile(X.validate(JSON.parse(JSON.stringify(X.lab.spec))).spec,1);X.crtSelect(i);X.labLimbAct('split');
  const b=X.compile(X.validate(JSON.parse(JSON.stringify(X.lab.spec))).spec,1);
  if(X.lab.spec.parts.length!==n0+want-1)fail(id,'split into '+(X.lab.spec.parts.length-n0+1)+' pieces, not '+want);for(let k=i;k<i+want;k++){const q=X.lab.spec.parts[k];if(!!q.mirror!==(!!pick&&want===3))fail(id,'piece '+(k-i)+(q.mirror?' is':' is not')+' a mirrored pair');}
  const ca=a.rigs.find(r=>r.limb).chains,cb=b.rigs.find(r=>r.limb).chains;if(ca.length!==cb.length){fail(id,'the pieces have '+cb.length+' chains, the whole '+ca.length);continue;}
  for(const [nm,st] of [['rest',{}],['bite',{strike:1}]]){a.anim(1,0,st);b.anim(1,0,st);let worst=0;for(const c of ca){let best=1e9;for(const d of cb){let e=0;for(let q=0;q<(c.n+1)*3;q++)e=Math.max(e,Math.abs(c.restL[q]-d.restL[q]));best=Math.min(best,e);}worst=Math.max(worst,best);}/* the pieces' chains in another order than the ring's */
    if(worst>1e-5)fail(id,'the pieces are '+worst.toExponential(1)+' m from the whole '+nm);}
  X.labUndo();if(X.lab.spec.parts.length!==n0)fail(id,'undo does not put the whole back');split++;X.crtSelect(-1);}
// the appendage's handles and strip (v11.256): picked, the strip shows (no word); more and fewer segments keep a width each; the twist steps;
// the curve goes off and comes back as it was; a ring and the mirror; the wheel on a segment changes that segment alone, on the tip the length;
// each an undo back to the very spec. The aim off a normal points out of the skin, leaned forward by fw
let handled=0;
for(const id of ['fin','soft','sickle']){const sp=JSON.parse(JSON.stringify(X.SPECS[id])),st=X.CRT_STD[sp.clade].limb;sp.parts=sp.parts.filter(p=>p.kind!=='limb');sp.parts.push({kind:'limb',style:st});X.labLoad(sp);const i=X.lab.spec.parts.length-1;
  X.crtSelect(i);const L=X.labLimbSel();if(!L){fail(id,'the appendage picked has no handles');continue;}
  const h=X.crtEl.innerHTML||'';if(h.indexOf('id="crt-limb"')<0)fail(id,'no strip beside the appendage');if(words(h))fail(id,'words with the strip: "'+words(h).slice(0,60)+'"');
  const n0=L.c.n,spec0=JSON.stringify(X.lab.spec),pp=()=>X.lab.spec.parts[i],pv=()=>X.lab.v.parts[i];
  X.labLimbAct('segp');if(pv().segs!==n0+1||!Array.isArray(pp().ws)||pp().ws.length!==n0+1)fail(id,'more segments: '+pv().segs+', widths '+JSON.stringify(pp().ws));
  X.labLimbAct('segm');if(pv().segs!==n0||pp().ws.length!==n0)fail(id,'fewer segments: '+pv().segs);
  X.labLimbAct('twr');if(Math.abs(pv().twist-15)>1e-9)fail(id,'the twist is '+pv().twist+', not 15');
  const c0=pv().curl;X.labLimbAct('curve');if(Math.abs(pv().curl)>1e-9)fail(id,'the curve did not go off');X.labLimbAct('curve');if(Math.abs(pv().curl-c0)>1e-9)fail(id,'the curve came back '+pv().curl+', not '+c0);
  X.labLimbAct('ringp');if(pv().ring!==3)fail(id,'a ring of '+pv().ring+', not 3');X.labLimbAct('ringp');if(pv().ring!==4)fail(id,'the ring did not grow');
  {const lr=X.compile(X.lab.v,1).rigs.find(r=>r.limb);if(!lr||lr.chains.length!==4)fail(id,'a ring of 4 builds '+(lr?lr.chains.length:0)+' chains');}
  X.labLimbAct('ringm');X.labLimbAct('ringm');if(pv().ring!==0)fail(id,'the ring did not go: '+pv().ring);
  const w0=X.labLimbWs(pv());X.labLimbWheel(0,1.5);X.labBuild();const w1=X.labLimbWs(pv());if(!(Math.abs(w1[0]-w0[0]*1.5)<1e-3&&w1.slice(1).every((w,k)=>Math.abs(w-w0[k+1])<1e-9)))fail(id,'the wheel on segment 0: '+JSON.stringify(w0)+' → '+JSON.stringify(w1));
  const l0=pv().len;X.labLimbWheel(n0,1.2);X.labBuild();if(Math.abs(pv().len-l0*1.2)>1e-3)fail(id,'the wheel on the tip: '+l0+' → '+pv().len);
  for(let k=0;k<9;k++)X.labUndo();if(JSON.stringify(X.lab.spec)!==spec0)fail(id,'undo does not walk back to the spec before the strip');
  handled++;X.crtSelect(-1);}
{const n=new (require('./stub.js')&&global.THREE).Vector3(0.6,0.8,0),a=X.labAimFrom(n,0),d=X.labAimVec(a.yaw,a.pitch);if(Math.abs(d.x-0.6)>1e-3||Math.abs(d.y-0.8)>1e-3)fail('aim','straight out of the skin is not the normal: '+JSON.stringify(a));
  const b=X.labAimFrom(n,1),e=X.labAimVec(b.yaw,b.pitch);if(!(e.z>0.99))fail('aim','leaned all the way forward it does not point forward: '+JSON.stringify(b));}
// the arms as pieces (v11.261, CREATOR.md Seventeenth round): every ringmouth whose ring carries `each` builds as its plan by name did, to the bit
// (the same draws from SIMR); on the soft-arm, an arm picked: the strip (no word); more segments on it and its twin alone; its bend on, the twin its
// mirror; the pair split into two arms and joined again; another beside it and taken off; the wheel on a segment and the tip; the tip turned round
// the ring by the hand (its twin the other way); a ring of copies alike (the pall's) written out as pairs at its first edit; each an undo back
let armsN=0;
{const sig=b=>{const o=[];for(const r of b.rigs)for(const c of r.chains)o.push(Array.from(c.restL).join(),c.n,Array.from(c.rl).join(),Array.from(c.rr).join());b.g.traverse(m=>{if(m.geometry&&m.geometry.attributes&&m.geometry.attributes.position)o.push(Array.from(m.geometry.attributes.position.array).join());});return o.join('|');};
  const SP=Object.assign({'an arrow of an old save':require('./oldarrow.js')},require('./oldshells.js'),X.SPECS),own=sp=>sp.parts.some(p=>p.kind==='arms'&&p.each&&p.each.some(e=>e.curl!==undefined)); // v11.506: the arrow's, the ortho's, the plumb's and the quill's rings of eight are gone from the game and not from the saves (oldarrow.js, oldshells.js): asked what they were. What they have now, and the gleaner, are arms each of its own bend: no plan by name ever was one, so those are asked below instead
  for(const id in SP){const sp=SP[id];if(!sp.parts.some(p=>p.kind==='arms'&&p.each)||sp.parts.some(p=>p.kind==='wings')||own(sp))continue; /* v11.371: a flyer's oar arms are its wings, its ring the four left: no plan by name */ const old=JSON.parse(JSON.stringify(sp));for(const p of old.parts)if(p.kind==='arms'&&p.each){p.plan=p.plan||'242';delete p.each;}
    X.simSeed(7);const a=X.compile(X.validate(old).spec,1);X.simSeed(7);const b=X.compile(X.validate(JSON.parse(JSON.stringify(sp))).spec,1);
    for(const t of [0.3,1.7])for(const st of [{},{jet:1}]){a.anim(t,0.5,st,a);b.anim(t,0.5,st,b);}
    if(sig(a)!==sig(b))fail(id,'its arms as pieces do not build as its plan did');if(JSON.stringify(X.derive(X.validate(old).spec))!==JSON.stringify(X.derive(X.validate(JSON.parse(JSON.stringify(sp))).spec)))fail(id,'its arms as pieces derive another body');armsN++;}
  if(armsN<10)fail('arms','only '+armsN+' rings are pieces');}
for(const id of ['soft','pall','ortho','gleaner']){X.labLoad(X.SPECS[id]);const ai=X.lab.spec.parts.findIndex(p=>p.kind==='arms'),spec0=JSON.stringify(X.lab.spec),pv=()=>X.lab.v.parts[ai],pp=()=>X.lab.spec.parts[ai],ch=()=>X.lab.b.built[ai].rig.chains;let undos=0;
  X.crtSelect(ai,0);const L=X.labLimbSel();if(!L||!L.arm){fail(id,'an arm picked has no handles');continue;}
  const h=X.crtEl.innerHTML||'';if(h.indexOf('data-lh="dup"')<0||h.indexOf('data-lh="twl"')>=0)fail(id,'the strip beside an arm is not the arm\'s');if(words(h))fail(id,'words with the arm\'s strip: "'+words(h).slice(0,60)+'"');
  const n0=ch()[0].n,n2=ch()[2].n,arms0=ch().length,bent0=Math.abs((pp().each&&pp().each[0].curl)||0)>0.1; // v11.511: n2: the third arm's own count (the ortho's arms are not all of one); bent0: the first has a bend to begin with
  X.labLimbAct('segp');undos++;if(ch()[0].n!==n0+1||ch()[1].n!==n0+1||ch()[2].n!==n2)fail(id,'more segments: '+ch().map(c=>c.n).join());if(id==='pall'&&!(Array.isArray(pp().each)&&pp().each.length===arms0/2))fail(id,'the ring of copies is not written out as pairs: '+JSON.stringify(pp().each));
  X.labLimbAct('curve');undos++;{const a=ch()[0].restL,b=ch()[1].restL;let w=0;for(let k=0;k<a.length;k+=3)w=Math.max(w,Math.abs(a[k]+b[k]),Math.abs(a[k+1]-b[k+1]),Math.abs(a[k+2]-b[k+2]));if(bent0?pp().each[0].curl!==0:!(Math.abs(pp().each[0].curl)>0.1))fail(id,'the bend did not '+(bent0?'go off':'come on'));if(w>1e-6)fail(id,'the bent twin is not the mirror ('+w.toExponential(1)+')');}
  X.labLimbAct('mir');undos++;if(pp().each.length!==arms0/2+1||ch().length!==arms0)fail(id,'the pair split: '+pp().each.length+' entries, '+ch().length+' arms');
  X.labLimbAct('mir');undos++;if(pp().each.length!==arms0/2||ch().length!==arms0)fail(id,'the pair joined: '+pp().each.length+' entries, '+ch().length+' arms');
  X.labLimbAct('dup');undos++;if(ch().length!==arms0+2||pv().n!==arms0+2)fail(id,'another beside it: '+ch().length+' arms, n '+pv().n);
  X.crtSelect(ai,0);X.labLimbAct('del');undos++;if(ch().length!==arms0||pv().n!==arms0)fail(id,'taken off: '+ch().length+' arms');
  X.crtSelect(ai,1);{const L2=X.labLimbSel(),w0=L2.p.ws.slice();X.labUndoPush();undos++;X.labLimbWheel(0,1.5);X.labBuild();const L3=(X.crtSelect(ai,1),X.labLimbSel());if(!(Math.abs(L3.p.ws[0]-w0[0]*1.5)<1e-3)||L3.p.ws.slice(1).some((w,k)=>Math.abs(w-w0[k+1])>1e-9))fail(id,'the wheel on segment 0: '+JSON.stringify(w0)+' → '+JSON.stringify(L3.p.ws));
    const l0=L3.p.len;X.labUndoPush();undos++;X.labLimbWheel(L3.c.n,1.2);X.labBuild();const L4=(X.crtSelect(ai,1),X.labLimbSel());if(Math.abs(L4.p.len-l0*1.2)>1e-3)fail(id,'the wheel on the tip: '+l0+' → '+L4.p.len);}
  {X.crtSelect(ai,1);const L5=X.labLimbSel(),c=L5.c,R=c.restL,n=c.n,V=global.THREE.Vector3,root=new V(R[0],R[1],R[2]),tip=new V(R[n*3],R[n*3+1],R[n*3+2]),phi0=L5.arm.e.phi,s=L5.arm.s,q=0.2,h2=new V(tip.x*Math.cos(q)-tip.y*Math.sin(q),tip.x*Math.sin(q)+tip.y*Math.cos(q),tip.z);
    X.labUndoPush();undos++;X.labArmMove({k:n,n:n,root:root,cl:tip.distanceTo(root),b:null,s0:0,len0:L5.p.len,arm:{i:ai,ci:1,e0:JSON.parse(JSON.stringify(L5.arm.e)),tip:tip,c:c}},h2);X.labBuild();
    const e=X.lab.spec.parts[ai].each[L5.arm.j],want=phi0+s*(c.kind===1?-q:q);if(Math.abs(Math.atan2(Math.sin(e.phi-want),Math.cos(e.phi-want)))>2e-3)fail(id,'the tip turned 0.2 rad round the axis moves phi '+phi0+' → '+e.phi+', not '+want.toFixed(4));
    if(Math.abs((e.sp||0)-(L5.arm.e.sp||0))>2e-3||Math.abs((e.len||1)-(L5.arm.e.len||1))>(id==='gleaner'?0.01:2e-3)/* three-sided: its roots stand on the skin, further out at one side than another */)fail(id,'turned round the ring the arm swung or grew: '+JSON.stringify(e));}
  X.crtSelect(ai,-1);X.CRT.tab='arms';X.crtRender();if((X.crtEl.innerHTML||'').indexOf('data-v="-1"')<0)fail(id,'no arm pair in the arms tab');
  X.crtArmAdd(null);undos++;if(ch().length!==arms0+2||X.CRT.arm!==arms0||!X.labLimbSel()||!X.labLimbSel().arm.e.mirror)fail(id,'one arm pair added: '+ch().length+' arms, picked '+X.CRT.arm);
  for(let k=0;k<undos;k++)X.labUndo();if(JSON.stringify(X.lab.spec)!==spec0)fail(id,'undo does not walk back to the spec before the arm\'s edits');
  armsN++;X.crtSelect(-1);}
// the placed fin (v11.263): picked, its strip (no word) and its handles — the twist steps, the mirror and the beat go off and on, the tip broadens; the
// wheel on its tip its span, on its middle its chord; dropped on the skin it is aimed off it; every step undone back to the spec
let finsN=0;
for(const id of ['fin','soft','sickle']){const sp=JSON.parse(JSON.stringify(X.SPECS[id])),st=X.CRT_STD[sp.clade].fin;if(!st){fail(id,'no fin in the clade\'s tabs');continue;}sp.parts.push({kind:'fin',style:st});X.labLoad(sp);const i=X.lab.spec.parts.length-1,spec0=JSON.stringify(X.lab.spec),pv=()=>X.lab.v.parts[i];
  X.crtSelect(i);const L=X.labLimbSel();if(!L||!L.fin){fail(id,'a fin picked has no handles');continue;}const h=X.crtEl.innerHTML||'';if(h.indexOf('data-lh="beat"')<0)fail(id,'no fin strip');if(words(h))fail(id,'words with the fin\'s strip: "'+words(h).slice(0,60)+'"');
  X.labLimbAct('twr');if(Math.abs(pv().twist-15)>1e-9)fail(id,'the fin\'s twist is '+pv().twist);X.labLimbAct('mir');if(pv().mirror)fail(id,'the mirror did not go');X.labLimbAct('beat');if(!(pv().beat>0))fail(id,'the fin does not beat');X.labLimbAct('tipp');
  const s0=pv().span,c0=pv().chord;X.labUndoPush();X.labLimbWheel(1,1.2);X.labBuild();if(Math.abs(pv().span-s0*1.2)>1e-3)fail(id,'the wheel on the fin\'s tip: '+s0+' → '+pv().span);X.labUndoPush();X.labLimbWheel(0,1.2);X.labBuild();if(Math.abs(pv().chord-c0*1.2)>1e-3)fail(id,'the wheel on its middle: '+c0+' → '+pv().chord);
  for(let k=0;k<6;k++)X.labUndo();if(JSON.stringify(X.lab.spec)!==spec0)fail(id,'undo does not walk back to the spec before the fin\'s edits');finsN++;X.crtSelect(-1);}
// bundles (v11.265): a shift-click on two of the finback's petal pairs makes them one bundle (the first picked joins), another shift-click on one takes it
// out (one is a pick, not a bundle), a plain pick lets it go; a bundle turned and moved: each member turned about the body's axis from where it stood,
// its aim with it, and moved along the body; on the soft-arm two arms of the ring bundled, one in the hand: the other round the ring by its side's turn
let bundleN=0;
const player0=X.lab.player;
{X.labLoad(X.SPECS.fin);X.lab.player=true;const L=X.lab.spec.parts.map((p,i)=>p.kind==='limb'?i:-1).filter(i=>i>=0);X.crtSelect(L[0]);X.crtBundle(L[1],-1);
  if(X.CRT.multi.length!==2||X.CRT.sel!==L[1])fail('bundle','two shift-clicked are not a bundle: '+JSON.stringify(X.CRT.multi));
  X.crtBundle(L[1],-1);if(X.CRT.multi.length!==0||X.CRT.sel!==L[0])fail('bundle','one taken out leaves '+JSON.stringify(X.CRT.multi)+', picked '+X.CRT.sel);
  X.crtBundle(L[1],-1);X.crtBundle(L[2],-1);if(X.CRT.multi.length!==3)fail('bundle','three are not three: '+X.CRT.multi.length);
  const at=L.map(i=>JSON.parse(JSON.stringify(X.lab.spec.parts[i]))),D={i:L[0],arm:-1,e0:null,bz:X.labBundleTake(L[0],-1)},cy=X.lab.b.F.cy||0,dt=0.3,dz=-0.1;
  if(!D.bz)fail('bundle','a member taken up has no bundle');else{X.labBundleSet(D,dt,dz);
    for(let k=1;k<3;k++){const a=at[k],b=X.lab.spec.parts[L[k]],x=a.x*Math.cos(dt)-(a.y-cy)*Math.sin(dt),y=cy+(a.y-cy)*Math.cos(dt)+a.x*Math.sin(dt),v=X.labAimVec(a.yaw,a.pitch),w=X.labAimVec(b.yaw,b.pitch);
      if(Math.abs(b.x-x)>2e-4||Math.abs(b.y-y)>2e-4||Math.abs(b.z-(a.z+dz))>2e-4)fail('bundle','a member not turned '+dt+' about the axis and moved '+dz+': '+JSON.stringify([a.x,a.y,a.z])+' → '+JSON.stringify([b.x,b.y,b.z]));
      if(Math.abs(w.x-(v.x*Math.cos(dt)-v.y*Math.sin(dt)))>1e-4||Math.abs(w.y-(v.y*Math.cos(dt)+v.x*Math.sin(dt)))>1e-4||Math.abs(w.z-v.z)>1e-4)fail('bundle','a member\'s aim not turned with it');}
    if(JSON.stringify(X.lab.spec.parts[L[0]])!==JSON.stringify(at[0]))fail('bundle','the piece in the hand moved by the bundle');}
  X.crtSelect(L[0]);if(X.CRT.multi.length)fail('bundle','a plain pick keeps the bundle');bundleN++;}
{X.labLoad(X.SPECS.soft);const ai=X.lab.spec.parts.findIndex(p=>p.kind==='arms');X.crtSelect(ai,0);X.crtBundle(ai,2);const each0=X.labArmsEach(X.lab.v.parts[ai]),M=X.labArmsMap(each0);
  if(X.CRT.multi.length!==2)fail('bundle','two arms of the soft-arm\'s ring are not a bundle: '+JSON.stringify(X.CRT.multi));
  const D={i:ai,arm:0,e0:{phi:each0[M[0].j].phi,s:M[0].s,j:M[0].j},bz:X.labBundleTake(ai,0)},dt=0.25;X.labBundleSet(D,dt,0);const e=X.lab.spec.parts[ai].each;
  if(!e||Math.abs(e[M[2].j].phi-(each0[M[2].j].phi+M[2].s*dt))>2e-4||Math.abs(e[M[0].j].phi-each0[M[0].j].phi)>1e-9)fail('bundle','the other arm not round the ring by its side\'s turn: '+JSON.stringify(e&&e.map(q=>q.phi))+' from '+JSON.stringify(each0.map(q=>q.phi)));
  X.crtSelect(-1);bundleN++;X.lab.player=player0;}
// the coats' tabs (v11.268): on a body of every clade, the tabs are the game's coats, the pigments its clade carries (ommochrome only on a ringmouth,
// no blood on a drifter) and the nonsense last; every palette of every tab taken: the body that palette, its belly paler than its back, the eyes,
// mouths and claws untouched, a ringmouth's shell and band the water's under every believable tab and painted under the nonsense; the body built;
// no words with them; undone back to the spec
let paintN=0;
{const player0=X.lab.player;X.lab.player=true;
  for(const id of ['soft','coil','fin','hose','jelly']){X.labLoad(X.SPECS[id]);const spec0=JSON.stringify(X.lab.spec),cl=X.lab.v.clade,base=X.coatFill(X.lab.v.coat,cl),tabs=X.crtCoatTabs();
    if(tabs[0]!=='roster'||tabs[tabs.length-1]!=='free')fail(id,'the tabs are not the coats, the pigments, the nonsense: '+tabs.join());
    if(tabs.indexOf('ommochrome')>=0&&cl!=='ringmouths')fail(id,'ommochrome off a ringmouth');if(cl==='ringmouths'&&tabs.indexOf('ommochrome')<0)fail(id,'a ringmouth without its ommochrome');if(cl==='drifters'&&tabs.indexOf('blood')>=0)fail(id,'a drifter\'s blood');if(tabs.indexOf('mineral')>=0)fail(id,'the minerals as a tab');
    X.labUndoPush();
    for(const t of tabs.slice(1)){X.CRT.coatTab=t;X.crtRender();const h=X.crtEl.innerHTML||'';if(h.indexOf('data-ctab="'+t+'"')<0||(h.match(/data-pal="/g)||[]).length!==12)fail(id,t+': not twelve palettes');if(words(h))fail(id,'words with the coats: "'+words(h).slice(0,60)+'"');
      X.coatTab(cl,X.lab.v.coat,t).forEach((pal,i)=>{X.lab.spec.coat=pal;X.labBuild();if(!X.lab.b){fail(id,t+' '+i+' does not build');return;}const c=X.lab.v.coat,bk=['mantle','top','bell'].find(k=>Array.isArray(c[k]));
        if(bk&&Array.isArray(c.belly)&&!(X.rgb2hsl(c.belly)[2]>X.rgb2hsl(c[bk])[2]-1e-6))fail(id,t+' '+i+': the belly is not paler than the back');
        for(const k in X.PAL_FIXED)if(Array.isArray(base[k])&&JSON.stringify(c[k])!==JSON.stringify(base[k]))fail(id,t+' moved its '+k);
        if(cl==='ringmouths')for(const k of ['shell','band'])if(Array.isArray(base[k])&&(t==='free')===(JSON.stringify(c[k])===JSON.stringify(base[k])))fail(id,t+': its '+k+(t==='free'?' not painted':' moved off the water\'s'));
        paintN++;});}
    X.labUndo();if(JSON.stringify(X.lab.spec)!==spec0)fail(id,'undo does not walk back to the spec before the coats');X.CRT.coatTab='roster';}
  X.lab.player=player0;}
// the stage at noon (v11.253): in the lab from the menu, on the open stage, the hour drawn is the day's local noon; the clock itself runs on
{const h0=1234.5;X.setClock(h0);X.labClock();const h=X.getClock(),loc=((h+X.SOLAR_H0)%X.DAY_H+X.DAY_H)%X.DAY_H;
  if(Math.abs(loc-X.DAY_H/2)>1e-9)fail('stage','the hour drawn is '+loc.toFixed(2)+', not noon');if(Math.abs(h-h0)>X.DAY_H/2+1e-9)fail('stage','noon is not the same day');}
// undo and redo: back and forth to the very spec
{X.labLoad(X.SPECS.sickle);const a=JSON.stringify(X.lab.spec);X.labUndoPush();const S=X.spineOf(X.lab.spec);X.spineSize(X.lab.spec,S.H.findIndex(h=>h.role==='k'),1.4,1.4);X.labBuild();const b=JSON.stringify(X.lab.spec);
  X.labUndo();if(JSON.stringify(X.lab.spec)!==a)fail('sickle','undo is not the spec before');X.labRedo();if(JSON.stringify(X.lab.spec)!==b)fail('sickle','redo is not the spec after');}
// the conception's window: the budget bar, lay and decline
{X.lab.conceive={parent:JSON.parse(JSON.stringify(X.SPECS.fin)),gen:2,budget:4.5,at:null,price:null};X.labLoad(X.SPECS.fin);X.crtRender();const h=X.crtEl.innerHTML||'';
  if(h.indexOf('class="budget')<0)fail('conception','no budget bar');if(h.indexOf('data-crt="close"')<0||h.indexOf('data-crt="done"')<0)fail('conception','no lay and decline');if(h.indexOf('data-crt="new"')>=0)fail('conception','a child cannot start from another species');
  X.lab.conceive=null;}
X.labLeave();if(X.lab.player)fail('the creator left as the player\'s');
console.log('creator: '+n+' bodies in the creator, '+tiles+' part tabs (one a part, the same through each clade, each standard dropped and built, all of them with nothing seen), the parts\' meshes on the body\'s (they breathe with it), '+cfgN+' variants offered and each part\'s last one taken and undone ('+cfgTaken+' parts), '+cfgAdded+' added and built, '+moved+' parts moved by their own place, '+limbs+' appendage bodies (every style, mirrored, on the midline, alone; play and lab), '+rebuilt+' of the roster\'s mouths as pieces, built back into their petals\' rings (to 10 µm at rest, cocked and biting; the same grip, edge, gape, mass, speed, turn and filter), '+handled+' appendages shaped by the strip and the wheel and undone, '+split+' copies split into pieces (as the whole, at rest and biting), '+finsN+' placed fins shaped by their strip and wheel and undone, '+paintN+' whole-creature palettes from the coats\' tabs (every pigment its clade carries, the nonsense; undone), '+bundleN+' bundles (shift-clicked in and out; turned and moved together, petals and arms), '+armsN+' arm rings as pieces (as their plans to the bit; the soft-arm\'s and the pall\'s arms shaped one by one, twins mirrored, undone), the stage at noon, the icons, the coats and the name on each; undo and redo; the conception\'s bar');
if(bad.length){console.log('CREATOR FAILED '+bad.length+'\n  '+bad.slice(0,30).join('\n  '));process.exit(1);}
console.log('OK');
