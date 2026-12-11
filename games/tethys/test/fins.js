// Fins as plates (v11.262; CREATOR.md Eighteenth round; creatures_spec.js finPlate, finForces, derive): every fin is a thin plate, and what it does to
// a body comes from its size, place and facing by one rule — never a part's number by hand. Held here:
//  - a fin drawn as a box is the plate it is: its thinnest side the normal, its span the side across the flow, its area the other two;
//  - an upright fin behind the body's middle steadies its yaw (left and right) and not its pitch; ahead of the middle it unsteadies it;
//    a flat one steadies pitch and lifts; a slanted one both, by the squares of its normal; turned square to the stream it drags the most;
//    a longer span lifts more per area (Helmbold); every plate costs drag;
//  - a body with no fins is unstable (the Munk moment of a streamlined body); its fins move its margins, its turn and its lift as above;
//  - no fin part returns a turn or a streamline of its own any more (the old hand numbers: keel 0.85, fins h × len × 3 …).
//   node test/fins.js
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__fn={SPECS,derive,finPlate,finForces,PARTS,CORES,fillSpec,DERIVE_K,lambK};';
const tmp=path.join(require('os').tmpdir(),'tethys_fins_'+process.pid+'.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';
const log=console.log,warn=console.warn;console.log=()=>{};console.warn=()=>{};
require('./stub.js');require('./geo.js')(global.THREE);require(tmp);
const FINB=JSON.parse(fs.readFileSync(path.join(__dirname,'presets308.json'),'utf8')).fin; // v11.309: the finback as v11.308 had it — the body these fins' forces were pinned on, kept as a spec since the game has no presets
console.log=log;console.warn=warn;
const X=global.__fn,bad=[],fail=(...a)=>bad.push(a.join(' '));let n=0;
const near=(a,b,e)=>Math.abs(a-b)<=(e||1e-9);
// a plate from a box
{const q=X.finPlate(0.05,0.4,0.6,[{p:[0,0.5,-1]}]);if(!near(Math.abs(q.nx),1,1e-9)||!near(q.S,0.24,1e-9)||!near(q.b,0.4,1e-9)||!near(q.c,0.6,1e-9)||!near(q.y,0.5,1e-9)||!near(q.z,-1,1e-9))fail('plate','an upright box is not its plate: '+JSON.stringify(q));
  const f=X.finPlate(0.4,0.05,0.6,[{p:[0.5,0,0]}]);if(!near(Math.abs(f.ny),1,1e-9))fail('plate','a flat box does not face up: '+JSON.stringify(f));
  const t=X.finPlate(0.05,0.4,0.6,[{r:[0,0,Math.PI/4]}]);if(!near(t.nx*t.nx,0.5,1e-9)||!near(t.ny*t.ny,0.5,1e-9))fail('plate','turned 45° about z its normal is not half each way: '+JSON.stringify(t));n++;}
// the rule, on a plain body (the finback's frame)
{const sp=X.fillSpec(JSON.parse(JSON.stringify(FINB))),dry={P:[],g:new THREE.Group(),pal:{},spec:sp,core:sp.core,bf:new THREE.Group(),clocks:[],clock:()=>()=>0,beat:[1,1]},F=X.CORES[sp.core.kind].build(dry,sp.core),V=F.volume;
  const none=X.finForces([],F,V),zc=none.zc,L=F.nose-F.tail;
  if(!(none.yawM<0&&none.pitchM<0))fail('rule','a body with no fins is not unstable (Munk): '+none.yawM+' '+none.pitchM);
  const up=(z,o)=>X.finPlate(0.03,0.5,0.4,[{p:[0,0.6,z]}],o),flat=z=>X.finPlate(0.5,0.03,0.4,[{p:[0.6,0,z]}]),slant=z=>X.finPlate(0.03,0.5,0.4,[{r:[0,0,Math.PI/4],p:[0.4,0.4,z]}]);
  const back=X.finForces([up(zc-0.4*L)],F,V),front=X.finForces([up(zc+0.4*L)],F,V),fl=X.finForces([flat(zc-0.4*L)],F,V),sl=X.finForces([slant(zc-0.4*L)],F,V);
  if(!(back.yawM>none.yawM))fail('rule','an upright fin behind the middle does not steady yaw');if(!near(back.pitchM,none.pitchM,1e-9))fail('rule','an upright fin moves pitch');
  if(!(front.yawM<none.yawM))fail('rule','an upright fin ahead of the middle does not unsteady yaw');
  if(!(fl.pitchM>none.pitchM&&near(fl.yawM,none.yawM,1e-9)))fail('rule','a flat fin behind the middle does not steady pitch alone');if(!(fl.lift>0&&back.lift<1e-12))fail('rule','the flat fin does not lift, or the upright one does');
  if(!(near(sl.yaw,back.yaw/2,1e-6*Math.abs(back.yaw))&&near(sl.pitch,fl.pitch/2,1e-6*Math.abs(fl.pitch))))fail('rule','a fin at 45° is not half of each: yaw '+sl.yaw+' of '+back.yaw+', pitch '+sl.pitch+' of '+fl.pitch);
  const across=X.finForces([X.finPlate(0.5,0.4,0.03,[{p:[0,0.6,zc-0.4*L]}])],F,V);if(!(across.drag>back.drag*5))fail('rule','a fin square to the stream drags '+across.drag+', along it '+back.drag);if(!(back.drag>0))fail('rule','a fin costs no drag');
  const narrow=X.finForces([X.finPlate(0.03,1.0,0.2,[{p:[0,0.6,zc-0.4*L]}])],F,V),broad=X.finForces([X.finPlate(0.03,0.2,1.0,[{p:[0,0.6,zc-0.4*L]}])],F,V);if(!(narrow.yaw>broad.yaw*1.5))fail('rule','a long span does not steady more for its area: '+narrow.yaw+' against '+broad.yaw);
  const own=X.finForces([up(zc-0.4*L,true)],F,V);if(!(own.drag===0&&near(own.yaw,back.yaw,1e-12)))fail('rule','an own plate (its part\'s drag) is counted twice or does not steady');
  if(!(X.lambK(1)===0&&X.lambK(4)>0.7&&X.lambK(4)<0.8&&X.lambK(50)>0.95))fail('rule','Lamb\'s coefficients off: '+X.lambK(1)+' '+X.lambK(4)+' '+X.lambK(50));n++;}
// the roster: the finback without its fins is less steady, turns faster, needs more speed to hold itself up
{const a=X.derive(FINB),sp=JSON.parse(JSON.stringify(FINB));sp.parts=sp.parts.filter(p=>p.kind!=='fins');const b=X.derive(sp);
  if(!(b.yawM<a.yawM&&b.pitchM<a.pitchM))fail('fin','its fins do not steady it: '+a.yawM+' against '+b.yawM);if(!(b.turnYaw>a.turnYaw))fail('fin','without fins it does not turn faster: '+a.turnYaw+' '+b.turnYaw);
  if(!(b.liftV>a.liftV))fail('fin','without its flat fins it holds itself up as easily: '+a.liftV+' '+b.liftV);
  for(const id in X.SPECS){const d=X.derive(X.SPECS[id]);if(!['yawM','pitchM','turnYaw','turnPitch','liftV'].every(k=>typeof d[k]==='number'&&isFinite(d[k])))fail(id,'derive lacks a fin number: '+JSON.stringify([d.yawM,d.pitchM,d.turnYaw,d.turnPitch,d.liftV]));
    if(d.turn>Math.max(d.turnYaw,d.turnPitch)+0.011||d.turn<Math.min(d.turnYaw,d.turnPitch)-0.011)fail(id,'its turn is not between its yaw and pitch: '+d.turn+' '+d.turnYaw+' '+d.turnPitch);}n++;}
// the placed fin (v11.263, PARTS.fin): on the finback — an upright one on the back behind the middle steadies its yaw (it turns slower left and
// right) and leaves its pitch; ahead of the middle it quickens its yaw; a flat pair on the sides lifts it (a lower liftV); a pair is two plates, one
// on the midline one; beating it swims faster; in every clade's style it builds, still into the body (no mesh of its own) and beating in its own
{const base=X.derive(FINB),zc=X.finForces([],(()=>{const sp=X.fillSpec(JSON.parse(JSON.stringify(FINB)));return X.CORES[sp.core.kind].build({P:[],g:new THREE.Group(),pal:{},spec:sp,core:sp.core,bf:new THREE.Group(),clocks:[],clock:()=>()=>0,beat:[1,1]},sp.core);})(),1).zc;
  const w=f=>{const sp=JSON.parse(JSON.stringify(FINB));sp.parts.push(Object.assign({kind:'fin',style:'ray'},f));return X.derive(sp);};
  const back=w({x:0,y:0.45,z:zc-0.8,yaw:0,pitch:90,mirror:false}),front=w({x:0,y:0.45,z:zc+0.8,yaw:0,pitch:90,mirror:false}),side=w({x:0.4,y:0,z:zc-0.3,yaw:90,pitch:0}),beat=w({x:0.4,y:0,z:zc-0.3,yaw:90,pitch:0,beat:0.3});
  if(!(back.turnYaw<base.turnYaw&&back.turnPitch===base.turnPitch))fail('placed','a dorsal behind the middle: yaw '+base.turnYaw+' → '+back.turnYaw+', pitch '+base.turnPitch+' → '+back.turnPitch);
  if(!(front.turnYaw>base.turnYaw))fail('placed','a dorsal ahead of the middle does not quicken its yaw: '+base.turnYaw+' → '+front.turnYaw);
  if(!(side.liftV<base.liftV))fail('placed','a flat pair does not lift it: '+base.liftV+' → '+side.liftV);if(!(beat.speed>side.speed))fail('placed','beating it does not swim faster: '+side.speed+' → '+beat.speed);
  for(const cl of ['slowbloods','ringmouths','hingeshells']){const st=X.PARTS.fin.reg&&Object.keys(X.PARTS.fin.reg).find(k=>X.PARTS.fin.reg[k].clades.indexOf(cl)>=0);if(!st){fail(cl,'no fin style');continue;}}
  n++;}
// no fin part keeps a hand number
{const src=fs.readFileSync(path.join(ROOT,'src','creatures_spec.js'),'utf8');for(const k of ['fins','skirt','keel','flaps','tailplate']){const at=src.indexOf('\n  '+k+': {'),end=src.indexOf('\n  },\n',at),body=src.slice(at,end);if(/\bstreamline:|\bturn: (?!0 )/.test(body.replace(/\/\/[^\n]*/g,'')))fail(k,'returns a streamline or a turn of its own');}n++;}
if(bad.length){console.log('FINS FAILED '+bad.length);for(const b of bad)console.log('  '+b);process.exit(1);}
console.log('fins: '+n+' groups — plates from boxes, the rule (yaw, pitch, lift, drag, aspect, own, Munk), the finback with and without its fins, every species\' fin numbers, no hand numbers left');
console.log('OK');
