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
js+='\nglobal.__cr={lab,labEnter,labLeave,labLoad,labBuild,labUndo,labRedo,labUndoPush,labStyles,crtEl,crtRender,CRT,CRT_STD,CRT_CFG,crtConfigs,crtUsable,crtCfgApply,crtAddCfg,crtSelect,crtShape,labPlaceKeys,labPartMove,LAB_SP,paramsFor,labNoonH,labClock,LAB_STAGE,SOLAR_H0,DAY_H,getClock:()=>clockH,setClock:h=>{clockH=h;},crtKinds,crtSpecOf,stylesFor,validate,compile,limbRoot,LIMB_JOB,PROFILE,SPECS,SPEC_BLANK,PARTS,spineOf,spineSize,setMode:m=>{mode=m;}};';
const tmp=path.join(require('os').tmpdir(),'tethys_creator_'+process.pid+'.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';
const log=console.log,warn=console.warn;console.log=()=>{};console.warn=()=>{};
require('./stub.js');require('./geo.js')(global.THREE);require(tmp);
console.log=log;console.warn=warn;
const X=global.__cr,bad=[],fail=(...a)=>bad.push(a.join(' '));
// everything seen, as a profile that has met every species
for(const id in X.SPECS){const sp=X.SPECS[id],S=X.PROFILE.seen;if(S.sp.indexOf(id)<0)S.sp.push(id);if(S.cl.indexOf(sp.clade)<0)S.cl.push(sp.clade);if(S.co.indexOf(sp.core.kind)<0)S.co.push(sp.core.kind);
  for(const p of sp.parts){const v=p.kind+':'+(p.style||X.PARTS[p.kind].styles[0]);if(S.pt.indexOf(v)<0)S.pt.push(v);}}
X.setMode('menu');X.labEnter(X.SPECS.fin,true);
if(!X.lab.player)fail('the creator did not open as the player\'s');
const words=h=>h.replace(/<input[^>]*>/g,'').replace(/title="[^"]*"/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(); // what the screen says: the markup's text, the name's field and the tooltips aside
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
    X.crtSelect(i);if(X.CRT.tab!==p.kind)fail(id,p.kind,'picked, its tab is '+X.CRT.tab);const h=X.crtEl.innerHTML||'',vs=(h.split('<div id="crt-vars">')[1]||'').split('<div id="crt-top">')[0],n=(vs.match(/data-v="/g)||[]).length,t=(vs.match(/class="tile/g)||[]).length;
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
{const cs=X.crtConfigs('mouth','ringmouths','mantle');if(!cs.some(c=>c.also.indexOf('ortho')>=0&&c.also.indexOf('soft')>=0))fail('soft','the ortho\'s beak and the soft-arm\'s are not one variant');}
// one appendage (v11.255): every style of every clade on bodies of each core — built for play (every limb of the body one rig, two chains a
// mirrored limb, one on the midline) and for the lab (a rig a limb, its own meshes); the root on the skin; the mirror's chain the first's
// reflected; a feeder blooming open on the bite and closing after; nothing a ring's arm reads (combat's armsOf) taken from the limbs
let limbs=0;
for(const id of ['soft','coil','fin','eel','sickle','scuttle','tread']){const sp=X.SPECS[id];if(!sp)continue;
  for(const st of X.stylesFor('limb',sp.clade,sp.core.kind)){
    for(const lim of [{kind:'limb',style:st},{kind:'limb',style:st,x:0,y:5},{kind:'limb',style:st,mirror:false,x:-0.3}]){
      const t=JSON.parse(JSON.stringify(sp));t.parts.push(lim);t.parts.push({kind:'limb',style:st,z:0});const v=X.validate(t).spec,n=v.parts.length;
      let b,bs;try{b=X.compile(v,1);bs=X.compile(v,1,undefined,{split:true});}catch(e){fail(id,st,'does not build: '+e.message);continue;}
      const lr=b.rigs.filter(r=>r.limb);if(lr.length!==1)fail(id,st,lr.length+' limb rigs in play, not one');
      const want=[v.parts[n-2],v.parts[n-1]].reduce((a,p)=>a+(p.mirror&&Math.abs(X.limbRoot(b.F,p.x,p.y,p.z).x)>1e-3?2:1),0);
      if(lr[0]&&lr[0].chains.length!==want)fail(id,st,JSON.stringify(lim),'chains '+lr[0].chains.length+', not '+want);
      if(!b.F.finish)for(const i of [n-2,n-1]){const r=bs.built[i];if(!r||!r.rig||!r.rig.limb)fail(id,st,'in the lab a limb has no rig of its own');else if(!r.meshes||r.meshes.indexOf(r.rig.mesh)<0)fail(id,st,'in the lab a limb\'s rig is not among its meshes');}
      const c0=lr[0]&&lr[0].chains[0],p0=v.parts[n-2],R=X.limbRoot(b.F,p0.x,p0.y,p0.z);
      if(c0){const zz=Math.max(b.F.tail,Math.min(b.F.nose,R.z)),rx=b.F.wAt(zz),ry=b.F.hAt(zz);
        if(rx>1e-3&&ry>1e-3){const u=c0.restL[0]/rx,w=(c0.restL[1]-(b.F.cy||0))/ry,e=b.F.round===false?Math.max(Math.abs(u),Math.abs(w)):Math.hypot(u,w);if(Math.abs(e-1)>1e-3)fail(id,st,'the root is off the skin ('+e.toFixed(3)+' of the surface)');}
        const c1=lr[0].chains[1];if(c1&&c1.sx===-1)for(let k=0;k<=c0.n;k++)if(Math.abs(c1.restL[k*3]+c0.restL[k*3])>1e-6||Math.abs(c1.restL[k*3+1]-c0.restL[k*3+1])>1e-6||Math.abs(c1.restL[k*3+2]-c0.restL[k*3+2])>1e-6){fail(id,st,'the mirror is not the reflection');break;}}
      if(X.LIMB_JOB[st]==='feed'&&c0){b.anim(0,0,{});const a=Array.from(c0.restL);b.anim(0.5,0,{strike:1});const o=Array.from(c0.restL);b.anim(1,0,{});const z=Array.from(c0.restL);
        const tip=q=>Math.hypot(q[q.length-3]-q[0],q[q.length-2]-q[1],q[q.length-1]-q[2]);/* the chord, root to tip: the body's sway yaws the points (the limbs ride it) */if(!(tip(o)>tip(a)+1e-4))fail(id,st,'the feeder does not open on the bite');if(Math.abs(tip(z)-tip(a))>1e-6)fail(id,st,'the feeder does not close after it');}
      limbs++;}}}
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
console.log('creator: '+n+' bodies in the creator, '+tiles+' part tabs (one a part, the same through each clade, each standard dropped and built, all of them with nothing seen), the parts\' meshes on the body\'s (they breathe with it), '+cfgN+' variants offered and each part\'s last one taken and undone ('+cfgTaken+' parts), '+cfgAdded+' added and built, '+moved+' parts moved by their own place, '+limbs+' appendage bodies (every style, mirrored, on the midline, alone; play and lab), the stage at noon, the icons, the coats and the name on each; undo and redo; the conception\'s bar');
if(bad.length){console.log('CREATOR FAILED '+bad.length+'\n  '+bad.slice(0,30).join('\n  '));process.exit(1);}
console.log('OK');
