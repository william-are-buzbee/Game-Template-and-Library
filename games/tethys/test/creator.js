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
js+='\nglobal.__cr={lab,labEnter,labLeave,labLoad,labBuild,labUndo,labRedo,labUndoPush,labStyles,crtEl,crtRender,CRT,CRT_STD,CRT_CFG,crtConfigs,crtCfgUsable,crtCfgApply,crtCfgOpen,crtCfgClose,paramsFor,labNoonH,labClock,LAB_STAGE,SOLAR_H0,DAY_H,getClock:()=>clockH,setClock:h=>{clockH=h;},crtKinds,crtCan,crtSpecOf,crtAdd,stylesFor,validate,compile,PROFILE,SPECS,SPEC_BLANK,PARTS,spineOf,spineSize,setMode:m=>{mode=m;}};';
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
  // one tile a part (v11.250): every kind the clade has, once, dropping the clade's standard style; and the column the same for every body of the clade
  const col=(h.split('<div id="crt-parts">')[1]||'').split('<div id="crt-top">')[0].replace(/ src="[^"]*"/g,'');
  if(cols[v.clade]===undefined)cols[v.clade]=col;else if(cols[v.clade]!==col)fail(sp.id,'the parts column differs from the '+v.clade+"' first body's");
  for(const kind of X.crtKinds(v.clade)){tiles++;const m=h.split('data-kind="'+kind+'"').length-1;if(m!==1)fail(sp.id,m+' tiles for '+kind);if(h.indexOf('data-kind="'+kind+'" data-style="'+X.CRT_STD[v.clade][kind]+'"')<0)fail(sp.id,kind+' is not its standard style');
    const t=JSON.parse(JSON.stringify(sp));if(!X.crtCan(t,kind,X.CRT_STD[v.clade][kind]))continue;X.crtAdd(t,kind,X.CRT_STD[v.clade][kind],0); // the tile dropped on this body builds
    try{X.labLoad(t);if(!X.lab.b)fail(sp.id,'with '+kind+' added it does not build');}catch(e){fail(sp.id,'with '+kind+' added the lab threw: '+e.message);}}
  for(const a of ['undo','redo','turn','swim','act','new','keep','done'])if(h.indexOf('data-crt="'+a+'"')<0)fail(sp.id,'no '+a+' icon');
  if(h.indexOf('id="crt-name"')<0)fail(sp.id,'no name');
  if(h.indexOf('data-coat="')<0)fail(sp.id,'no coat swatch');
  const w=words(h);if(w)fail(sp.id,'words on the screen: "'+w.slice(0,80)+'"');
  n++;}
// nothing seen (v11.250.1, the person: "all parts unlock by default"): a fresh profile has every part of the clade and every species to start from
{const S=X.PROFILE.seen,keep={};for(const k in S){keep[k]=S[k].slice();S[k].length=0;}
  for(const id of ['fin','eel','soft','sickle','jelly']){X.labLoad(X.SPECS[id]);X.CRT.pick=true;X.crtRender();const h=X.crtEl.innerHTML||'',cl=X.SPECS[id].clade,want=Object.keys(X.CRT_STD[cl]).filter(k=>X.stylesFor(k,cl).length);
    for(const k of want)if(h.indexOf('data-kind="'+k+'"')<0)fail(id,'with nothing seen, no tile for '+k);
    for(const sid in X.SPECS)if(h.indexOf('data-load="'+sid+'"')<0)fail(id,'with nothing seen, '+sid+' is not in the picker');}
  X.CRT.pick=false;for(const k in S){S[k].length=0;for(const v of keep[k])S[k].push(v);}}
// the parts breathe with the body (v11.252): in the lab every part's own mesh hangs from the body's, so a mantle's pulse or a coil's breath moves it
// as the merged body moves it in play — beside the body, the flesh swelled over the eyes
for(const id of ['soft','plumb','coil','sickle','fin']){X.labLoad(X.SPECS[id]);const b=X.lab.b;b.built.forEach((r,i)=>{if(!r||!r.meshes)return;const m=r.meshes[r.meshes.length-1];
  if(r.P[1]>r.P[0]&&m.parent!==b.body)fail(id,X.lab.v.parts[i].kind,'its mesh does not hang from the body');});}
// a part's configs (v11.253): a click opens them beside the column — the part as it is, then each species' of the clade and each style no species
// wears — every one usable on this body taking the part over (its style; its numbers, lengths scaled by the girths; its place kept), and an undo
// putting it back; the list says no word (each picture's name a tooltip)
let cfgN=0,cfgTaken=0;
for(const id of ['soft','ortho','fin','sickle','scuttle','jelly']){X.labLoad(X.SPECS[id]);const v=X.lab.v;
  v.parts.forEach((p,i)=>{const all=X.crtConfigs(p.kind,v.clade,v.core.kind);if(!all.length){fail(id,p.kind,'no configs');return;}
    const ok=X.crtCfgUsable(i);if(!ok.length)fail(id,p.kind,'no config builds on it');
    X.crtCfgOpen(i,300,300);const h=X.crtEl.innerHTML||'',n=(h.match(/data-cfg="/g)||[]).length;if(n!==ok.length+1)fail(id,p.kind,'the list shows '+n+' of '+(ok.length+1));
    if(words(h))fail(id,p.kind,'words on the screen with its configs open: "'+words(h).slice(0,60)+'"');cfgN+=ok.length;
    const before=JSON.stringify(X.lab.spec),pv=JSON.parse(JSON.stringify(v.parts[i])),c=all[ok[ok.length-1]];
    X.crtCfgApply(i,c);const np=X.lab.spec.parts[i];if(!X.lab.b)fail(id,p.kind,'a config taken: the body did not build');
    if(np.style!==c.style)fail(id,p.kind,'a config taken: the style is '+np.style+', not '+c.style);
    for(const k of ['x','y','z'])if(typeof pv[k]==='number'&&X.paramsFor(p.kind,c.style).indexOf(k)>=0&&np[k]!==pv[k])fail(id,p.kind,'a config taken moved its '+k);
    X.labUndo();if(JSON.stringify(X.lab.spec)!==before)fail(id,p.kind,'undo does not put the part back');cfgTaken++;
    X.crtCfgClose();if(X.CRT_CFG.i!==-1||(X.crtEl.innerHTML||'').indexOf('crt-cfg')>=0)fail(id,p.kind,'the configs did not close');});}
{const cs=X.crtConfigs('mouth','ringmouths','mantle');if(!cs.some(c=>c.also.indexOf('ortho')>=0&&c.also.indexOf('soft')>=0))fail('soft','the ortho\'s beak and the soft-arm\'s are not one config');}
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
console.log('creator: '+n+' bodies in the creator, '+tiles+' part tiles (one a part, the same column through each clade, each dropped and built, all of them with nothing seen), the parts\' meshes on the body\'s (they breathe with it), '+cfgN+' configs offered and each part\'s last one taken and undone ('+cfgTaken+' parts), the stage at noon, the icons, the coats and the name on each; undo and redo; the conception\'s bar');
if(bad.length){console.log('CREATOR FAILED '+bad.length+'\n  '+bad.slice(0,30).join('\n  '));process.exit(1);}
console.log('OK');
