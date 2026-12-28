// Headless audio check (v11.14): the audio graph (audio.js) built against the stub's fake AudioContext (every param throws on NaN), the player put
// at five sites with their cells loaded, and the space's numbers printed for each — the closed fraction, the mean wall distance, the floor, the lid,
// the wet, the wave's rate, the forest's density, the voices in use. Then the tick's cost: frames timed with the audio on and off. Proves the paths
// run and the numbers are sane; says nothing about how it sounds.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__T={upd:0n,n:0};{const o=updateAudio;updateAudio=function(a){const t0=process.hrtime.bigint();o(a);__T.upd+=process.hrtime.bigint()-t0;__T.n++;};}';
js+='\nglobal.__au={line:()=>audioLine(),A:()=>AU_LINE,on:()=>AU.on,set:(x,y,z)=>{player.pos.set(x,y,z);player.vel.set(0,0,0);camera.position.set(x,y+2,z+8);const ci=cellOf(x),cj=cellOf(z);for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)if(gridIn(ci+di,cj+dj))loadChunkNow(ci+di,cj+dj);},'+
  'ground:(x,z)=>groundAt(x,z),tide:()=>TIDE,hurt:()=>hurtPlayer(1,creatures[0]&&creatures[0].pos),mute:()=>toggleMute(),off:()=>{AU.on=false;},surf:(d,k)=>{whirlOff();if(d){const p=player.pos;whirlSet({x:p.x+d,z:p.z,d:40,V:8,rc:9,sg:1,id:"t",own:true});WHIRL.k=k;}updateAudio(1/20);updateAudio(1/20);const r={off:Math.hypot(AU.surf.x-player.pos.x,AU.surf.z-player.pos.z),a:AU.surf.a,g:AU.surf.g};whirlOff();return r;},voices:()=>AU.voices.filter(v=>v.em).map(v=>v.em===AU.slosh?"slosh":v.em===AU.sloshB?"sloshB":v.em===AU.rain?"rain":v.em===AU.surf?"surf":v.em===AU.surfW?"surfW":v.em===AU.ventR?"ventR":v.em===AU.ventB?"ventB":v.em===AU.forest?"forest":"body")};';
const tmp=path.join(require('os').tmpdir(),'tethys_audio_bundle.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='1';
require('./stub.js');
require(tmp);
const h=global.__h;
for(let i=0;i<30;i++)__step(1);
global.__newGame('needle'); // v11.47: the menu's new game, then (v11.75) a founder from the list (the finback to v11.308, the needle since v11.309)
let failed=false;
function ok(c,msg){console.log((c?'  ok   ':'  FAIL ')+msg);if(!c)failed=true;}
ok(__au.on(),'the audio graph built against the stub');
const key=(code,down)=>h['win:'+(down?'keydown':'keyup')].forEach(f=>f({code,preventDefault(){}}));
key('KeyW',true);__step(40);key('KeyW',false);
const PL=require('./places.js'); // v11.280: ours' caldera, shelf forest, flank and vent went with ours; the same kinds of water found in the generated world (test/places.js)
const sites=[
  {name:'the stage\'s shallows by the shore, 3 m up (the closed place: v11.95 the pit to v11.94, then ours\' caldera to v11.279)',x:PL.lagoon[0],z:PL.lagoon[1],dy:3},
  {name:'a stalk forest',x:PL.weed[0],z:PL.weed[1],dy:3},
  {name:'open water over the deep, 100 m up',x:PL.deep[0],z:PL.deep[1],dy:100},
  {name:'the abyss, 340 m up',x:PL.abyss[0],z:PL.abyss[1],dy:340}]; // the vent's site went with ours' fissure (v11.280); its beds are built and silent
for(const s of sites){
  const y=__au.ground(s.x,s.z)+s.dy;__au.set(s.x,y,s.z);__step(45); // three probes
  const A=__au.A();console.log('  '+s.name+'  y '+y.toFixed(0)+'  depth '+(__au.tide()-y).toFixed(0)+'\n    '+__au.line()+'\n    voices: '+__au.voices().join(' '));
  ok(A.enc>=0&&A.enc<=1&&A.size>0&&A.wet>=0&&A.wet<=1,'numbers in range');
  s.A=Object.assign({},A);
}
ok(sites[0].A.enc>sites[2].A.enc+0.15,'the shallows by the shore are more closed than open water over the deep ('+sites[0].A.enc.toFixed(2)+' vs '+sites[2].A.enc.toFixed(2)+')');
ok(sites[1].A.forest>sites[0].A.forest,'the stalk forest reads as forest ('+sites[1].A.forest.toFixed(2)+' vs '+sites[0].A.forest.toFixed(2)+' in the shallows)');
// the breakers' bed is the whirlpool's roar when that is the louder at the ear (v11.403): one 190 m off does not take the surf from beside you, one near by does
{const p=require('./benchpage.js').PLACES.shore;__au.set(p.x,p.y,p.z);__step(45);const none=__au.surf(0),far=__au.surf(190,0.7),near=__au.surf(30,1);
  ok(none.g>0.01&&none.off<30&&far.off<30&&Math.abs(near.off-30)<1,'at the shore the surf stands '+none.off.toFixed(0)+' m off; with a whirlpool at 190 m it still does ('+far.off.toFixed(0)+' m), at 30 m that is what is heard ('+near.off.toFixed(0)+' m)');}
// the events: a hit from a creature (a placed one-shot), mute and back
__au.set(PL.lagoon[0],__au.ground(PL.lagoon[0],PL.lagoon[1])+3,PL.lagoon[1]);__step(5);__au.hurt();__step(5);__au.mute();__step(5);__au.mute();__step(5);ok(true,'a placed hit, mute and unmute ran');
// the cost: 600 frames sprinting through a stalk forest, updateAudio timed (the ticks are every third frame at 60 Hz, the probe every fifteenth)
__au.set(PL.weed[0],__au.ground(PL.weed[0],PL.weed[1])+3,PL.weed[1]);__step(60);
key('KeyW',true);__T.upd=0n;__T.n=0;__step(600);const per=Number(__T.upd)/1e6/__T.n;
console.log('  cost: updateAudio '+per.toFixed(3)+' ms a frame averaged over '+__T.n+' frames (this machine, headless, against the stub)');
ok(per<0.3,'under 0.3 ms a frame headless');
console.log(failed?'AUDIO FAILED':'audio ok');
if(failed)process.exit(1);
