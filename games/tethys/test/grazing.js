// test/grazing.js — what eats plants, sand and plankton does it where you can see it (v11.NNN; EATING.md §4 and §5; the person, 31 Dec 2026: "Eating is unclear, like what the larger
// fatter fish are eating" and "no clouds of food can disappear, they must actually get the plankton the way they can and put it in their mouths visually").
// 1. The grazers: a herd by weeds goes to weeds that are there, its mouths are at them when they bite, the weed is shorter for it, never by more than half, and most of those round
// them never touched; it is whole again when you have gone; and they do not all do the same at the same time. 2. The sand and the film: the mouth at the ground, a mark left, gone when you are.
// 3. The strainers: in a cloud, specks that were there are caught on what catches them, are carried to the mouth and are gone inside it; none goes out or jumps where it was; the cloud shows
// what its flesh leaves; and the flesh taken is to the last figure what it is with nothing drawn. 4. The pools hold and no animal gets a new key. Both tiers (TIER=low). `node test/grazing.js`.
'use strict';
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
const have=n=>js.includes('function '+n+'(')||js.includes('const '+n+'=');
js+='\nglobal.__gt={DEFS,SPECS,spawn,removeCreature,creatures,schools,holds,releaseHold,player,camera,choose,V3,groundAt,chunkAt,mulberry,simSeed,bioMass,ecoOf,updateCreatures,updateSchools,updateStates,updateDebris,updatePlankton,swarmShare,swarmR,pp,ps,PN,PN_SN,bodyClear,POP,Q,ORIGIN,chunks,'
  +'at(x,y,z){player.pos.set(x,y,z);cellsAround();},get t(){return t;},setT(v){t=v;},get TIDE(){return TIDE;},setClock(h){clockH=h;TIDE=tideAt(h);clockTick();},frame(){frameNo++;},'
  +['mouthOf','GZ','GRAZE','CROPS','CROP','CROP_SEEN','MARKS','fodderOf','STRS','stS','stO','netOf'].filter(have).join(',')+'};';
const tmp=path.join(require('os').tmpdir(),'tethys_grazing_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='0';require('./stub.js');require('./geo.js')(global.THREE);require(tmp);fs.unlinkSync(tmp); // geo.js: the mouth and the reach are measured on the hull's real triangles
const X=global.__gt,P=X.player,D=X.DEFS,PL=require('./places.js'),dt=1/60;let fails=0;Math.random=X.mulberry(61);
function check(ok,msg){if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);}
const f1=v=>v.toFixed(1),f2=v=>v.toFixed(2),V=X.V3(),q=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[Math.floor(p*(a.length-1))]:NaN;};
function clearAll(){for(const h of X.holds.slice())X.releaseHold(h);for(const c of X.creatures.slice())X.removeCreature(c);X.schools.length=0;}
function step(px,py,pz,cx){P.pos.set(px,py,pz);P.vel.set(0,0,0);X.camera.position.set(cx===undefined?px:cx,py,pz);X.setT(X.t+dt);X.updateSchools(dt);X.updateCreatures(dt);X.updateStates(dt);X.updateDebris(dt);}
const put=(k,x,y,z,s,a)=>{const c=X.spawn(X.chunkAt(x,z),k,X.V3(x,y,z),X.mulberry(s),{ent:-1});c.g.quaternion.setFromAxisAngle(X.V3(0,1,0),a||0);c.g.visible=true;c.lod=0;return c;};
X.choose(1);P.dead=false;if(!P.shapesW)P.shapesW=[];X.setClock(5); // midday: the grazers are up
const G=X.GRAZE,keys={};for(const k of ['grazer','comb'])keys[k]=null;

console.log('1. a herd at the weeds');
const W=[5326,846];X.at(W[0],-15,W[1]);clearAll();
{const [x,z]=W,g=X.groundAt(x,z),herd=[];for(let i=0;i<8;i++){const a=i*2.4,r=1.5+Math.sqrt(i)*3,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;herd.push(put('grazer',px,X.groundAt(px,pz)+X.bodyClear(D.grazer)+0.4,pz,5+i,a));}
  const n0=herd.map(c=>Object.keys(c).length+' '+Object.keys(c.st).length),h0=herd.map(c=>c.hunger+' '+c.flesh+' '+c.hp),off=[],over=[],beat={};let bites=0,meals=0,atPlant=0,low=1,busy=0,tot=0;const last=herd.map(()=>[0,0]);
  for(let i=0;i<60*75;i++){step(x+13,g+4,z);if(!G)break;let eat=0;herd.forEach((c,j)=>{const M=c.gz,L=last[j];tot++;if(!M)return;if(M.st===1||M.st===2)busy++;if(M.st===2)eat++;
      if(M.st===2&&L[0]===2&&M.n<L[1]){bites++;if(M.P)atPlant++;c.g.position.copy(c.pos);X.mouthOf(c,V);off.push(Math.hypot(V.x-M.x,V.z-M.z));over.push(V.y-M.y);beat[i]=(beat[i]||0)+1;}if(M.st===3&&L[0]!==3)meals++;L[0]=M.st;L[1]=M.n;});
    if(i%60===0){for(const r of X.CROPS)if(r.b)low=Math.min(low,r.f);}}
  check(G&&bites>40&&meals>8,'eight grazers in 75 s: '+bites+' bites, '+meals+' swallows, '+Math.round(busy/tot*100)+'% of their time at it or on their way');
  check(atPlant>bites*0.3,Math.round(atPlant/bites*100)+'% of the bites are out of a weed that is there, the rest off the ground');
  check(q(over,0.5)<0.5&&q(over,0.9)<0.7,'and it comes down to it: '+f2(q(over,0.5))+' m over the ground in the middle, '+f2(q(over,0.9))+' m at nine in ten');
  check(q(off,0.5)<0.25&&q(off,0.9)<0.6,'the mouth is at it when it bites: '+f2(q(off,0.5))+' m off in the middle, '+f2(q(off,0.9))+' m at nine in ten');
  check(Object.values(beat).length>bites*0.85,'each at its own beat: '+bites+' bites in '+Object.values(beat).length+' different steps');
  const L=G?X.CROPS.filter(r=>r.b):[];check(L.length>3&&low>=0.5-1e-6&&low<0.95,L.length+' weeds stand shorter, the shortest at '+Math.round(low*100)+'% of its height');
  check(L.length>0&&L.every(r=>{const M=r.P.im.instanceMatrix.array,o=(r.b.start+r.k)*16;return Math.abs(M[o+5]-r.y*r.f)<1e-4;}),'and that is what is drawn: the plant\'s own instance, no other');
  if(G){let all=0,cut=0;const O=X.ORIGIN;for(const ch of X.chunks.values())for(const {P,b} of X.fodderOf(ch)){const M=P.im.instanceMatrix.array;for(let k=0;k<b.count;k++){const o=(b.start+k)*16;if(Math.hypot(M[o+12]+O.x-x,M[o+14]+O.z-z)<14){all++;if(L.some(r=>r.b===b&&r.k===k))cut++;}}}
    check(all>15&&cut<=all*0.3+2.5*Math.sqrt(all*0.21),'round them '+cut+' of the '+all+' weeds are short: three in ten are ever eaten');}
  check(herd.every((c,i)=>Object.keys(c).length+' '+Object.keys(c.st).length===n0[i]),'no grazer has a key it was not made with');
  check(herd.every((c,i)=>c.hunger+' '+c.flesh+' '+c.hp===h0[i]),'what it takes by the numbers is what it was: nothing');
  if(G){const keep=L.map(r=>[r.P.im.instanceMatrix.array,(r.b.start+r.k)*16+5,r.y]);clearAll();for(let i=0;i<30;i++)step(x+13,g+4,z);const near=X.CROPS.filter(r=>r.b).length;for(let i=0;i<60*8;i++)step(x+100,g+8,z);
    check(near>=L.length*0.9&&!X.CROPS.some(r=>r.b)&&keep.every(([M,o,y])=>Math.abs(M[o]-y)<1e-4),'they stay short while you are there ('+near+'), and are whole when you have been 100 m away');}}

console.log('2. the sand and the film');
{const S0=[36506,-13096],R0=[5903,-4790];for(const [k,at,lim] of [['plough',S0,0.8],['tread',S0,1.6],['cinder',R0,0.5],['wedge',R0,0.5],['picker',S0,0.7]]){clearAll();const [x,z]=at,far=16+D[k].size;X.at(x,-10,z);const g=X.groundAt(x,z),c=put(k,x,g+X.bodyClear(D[k]),z,7,0.4),off=[];let eat=0,sw=0,was=0,mk=0;const rest=D[k].rest;D[k].rest=undefined; // by day some of them lie up: this is how they eat, not when
    if(G)for(const m of X.MARKS)m.on=0;
    for(let i=0;i<60*45;i++){step(x+far,g+6,z);const M=c.gz;if(!M)continue;if(M.st===2){eat++;if(i%10===0){c.g.position.copy(c.pos);X.mouthOf(c,V);off.push(V.y-X.groundAt(V.x,V.z));}}if(M.st===3&&was!==3)sw++;was=M.st;if(X.MARKS)mk=Math.max(mk,X.MARKS.filter(m=>m.on===1).length);}
    D[k].rest=rest;check(eat>60*6&&sw>0&&q(off,0.5)<lim&&(mk>2||k==='picker'),k+': '+f1(eat/60)+' s of 45 at it, '+sw+' swallows, its mouth '+f2(q(off,0.5))+' m over the ground, '+mk+' marks');
    if(G){clearAll();for(let i=0;i<60*7;i++)step(x+230,g+10,z);check(!X.MARKS.some(m=>m.on),'  and the marks are gone when you are');}}}

console.log('3. the strainers');
{const [x,z]=PL.open,g=X.groundAt(x,z),y=-20;X.at(x,y,z);
  // a cloud and one that eats it; draw: whether the snow is drawn. The flesh left at each half second, and what became of the points
  const run=(k,secs,draw)=>{clearAll();Math.random=X.mulberry(99);X.simSeed(77);X.setT(1000);const sw=put('swarm',x,y,z,5);sw.flesh=X.bioMass(sw.def);const c=put(k,x-5,y+0.5,z+3,9,1.2);c.hunger=0.95;c.sw=sw;const n0=Object.keys(c).length+' '+Object.keys(c.st).length;const out={fl:[],caught:0,eaten:0,far:0,jump:0,pop:0,cut:0,err:0,keys:true,nan:0};
    const s0=X.stS?Uint8Array.from(X.stS):null,p0=Float64Array.from(X.pp),a0=Float32Array.from(X.ps);
    for(let i=0;i<60*secs;i++){step(x+48,y+3,z+4,x+13);sw.pos.y=y;c.g.visible=true;c.lod=0;if(!sw.alive)break;if(i%30===0)out.fl.push(sw.flesh);if(!draw)continue;X.updatePlankton(dt);
      let live=0;const S=X.STRS&&X.STRS.find(S=>S.o===c);for(let j=X.PN_SN;j<X.PN;j++){const s=X.stS?X.stS[j]:X.ps[j*2+1]>0?0:4,w=s0?s0[j]:a0[j*2+1]>0?0:4,a=X.ps[j*2+1];if(!(X.pp[j*3]===X.pp[j*3])||!(a===a))out.nan++;
        if(s!==4)live++;if(i>60){if(s===2&&w!==2)out.caught++;if(w===3&&s===4){out.eaten++;if(S)out.far=Math.max(out.far,Math.hypot(p0[j*3]-S.mx,p0[j*3+1]-S.my,p0[j*3+2]-S.mz));}
          if(s!==4&&w!==4&&Math.hypot(X.pp[j*3]-p0[j*3],X.pp[j*3+1]-p0[j*3+1],X.pp[j*3+2]-p0[j*3+2])>1.2)out.jump++;if(w!==4&&a0[j*2+1]>0.35&&a<0.05)out.cut++;if(s!==4&&w!==4&&Math.abs(a-a0[j*2+1])>0.3)out.pop++;}
        if(s0)s0[j]=s;}
      p0.set(X.pp);a0.set(X.ps);
      out.live=live;}
    out.share=sw.alive?X.swarmShare(sw):0;out.keys=Object.keys(c).length+' '+Object.keys(c.st).length===n0;return out;};
  for(const [k,secs,min,deep] of [['comb',30,8,1.2],['veil',30,60,1.2],['hoop',30,5,3.2],['ram',40,2,1.2]]){const a=run(k,secs,true),b=run(k,secs,false),N=k;
    check(a.caught>=min&&a.eaten>=a.caught*0.5,N+': '+a.caught+' specks caught, '+a.eaten+' gone in, of a cloud it took '+Math.round((1-a.share)*100)+'% of');
    check(a.eaten>0&&a.far<deep,'  inside the mouth: the furthest '+f2(a.far)+' m from it');
    check(a.cut===0&&a.pop===0&&a.jump===0&&a.nan===0,'  none went out where it was ('+a.cut+'), none blinked ('+a.pop+'), none jumped ('+a.jump+')');
    check(a.fl.length===b.fl.length&&a.fl.every((v,i)=>v===b.fl[i]),'  and the cloud\'s flesh is what it is with nothing drawn, at '+a.fl.length+' times');
    check(a.keys,'  no new key on it');}}
if(G)console.log('  the pools: '+X.CROPS.length+' weeds, '+X.MARKS.length+' marks, '+X.STRS.length+' strainers followed');
console.log(fails?fails+' failed':'grazing: all ok ('+X.Q.tier+')');process.exit(fails?1:0);
