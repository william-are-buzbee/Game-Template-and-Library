// test/rock.js — what the ground is made of (v11.396, ROCKS.md; world.js FI lime, cut, pil, wth, rockAt, rockName, rockTint; region.js rgRecord's ws and
// dead, L.wear; chunks.js terrainColor's rock and sand; far.js rocksGen). 1. A reef has no basalt in the light: every bare point of a living atoll's and a barrier's ring is
// limestone, and so are the loose blocks on it. 2. The active shield is black or grey: no rust on it and none of its heart open; what is not its own basalt is the new lava of the great cliff's falls, on top of it. 3. The oldest high island is rusted, and its cooked
// core shows only where hundreds of metres have gone from over it. 4. Under the shore a volcano was built to it is pillow lava, black while it is young. 5. A block is the colour of the rock where
// it lies: the ground and the blocks cannot disagree. 6. A young volcano's sand: black at the strand, pale off its sheltered side, dark where the waves strike. 7. The rule reads the
// height and the fields and nothing else. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__R={ISLANDS,sample,sampleH,terrainColor,fixF,FI,NF,ROCK,RK_W,rockAt,rockName,rockTint,rocksGen,ROCKT,SHORE_SAND,SUB_COL,CELL,HALF,CARB,rock:window.rock,set lavaOff(v){NL_OFF=v;},get falls(){return LF_B;}};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-rock-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const Z=global.__R,I=Z.FI;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('rock: what the ground is made of');
const f=new Float32Array(Z.NF),tc=new Float32Array(3),lum=c=>0.2126*c[0]+0.7152*c[1]+0.0722*c[2];
const grid=(R,rr,n,fn)=>{for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=R.x+((i+0.5)/n*2-1)*rr,z=R.z+((j+0.5)/n*2-1)*rr,h=Z.sample(x,z,f).h;fn(x,z,h);}};
const blocks=(cx,cz,n)=>{const L=[];for(let dj=-n;dj<=n;dj++)for(let di=-n;di<=n;di++){const g=Z.rocksGen(Math.floor((cx+Z.HALF)/Z.CELL)+di,Math.floor((cz+Z.HALF)/Z.CELL)+dj);let r;do r=g.next();while(!r.done);L.push(...r.value);}return L;};
const land=Z.ISLANDS.filter(R=>R.land&&R.land.ag),act=land.filter(R=>R.state==='shield').sort((a,b)=>b.land.h-a.land.h)[0],small=land.filter(R=>R.state==='shield').sort((a,b)=>a.land.h-b.land.h)[0],
  old=land.filter(R=>R.state==='high').sort((a,b)=>b.dead-a.dead)[0],reefs=Z.ISLANDS.filter(R=>R.state==='atoll');
const reach=R=>(R.land?R.land.r:R.rimR)*(R.sc||1);
// 1. the reefs
{let n=0,bad=0,at='';for(const R of reefs)grid(R,reach(R)*1.1,90,(x,z,h)=>{if(h<-60)return;if(f[I.age]===undefined)return;const d=Math.hypot(x-R.x,z-R.z);n++;if(Z.rockName(h,f)!=='reef limestone'){bad++;at=R.id+' '+x.toFixed(0)+','+z.toFixed(0);}});
  let bn=0,bd=0;for(const R of reefs){let best=null;grid(R,reach(R)*1.1,60,(x,z,h)=>{if(h>-20&&f[I.sub]>0.8&&(!best||h>best[2]))best=[x,z,h];});if(!best)continue;for(const b of blocks(best[0],best[1],1)){if(b.y<-60)continue;bn++;if(lum(b.col)<0.38)bd++;}}
  ok(reefs.length>=2&&n>2000&&bad===0&&bn>20&&bd===0,reefs.length+' living atolls: '+n+' points above -60 m, every one limestone ('+bad+' not'+(bad?', at '+at:'')+'); '+bn+' loose blocks on their rims, none dark ('+bd+')');}
// 2. the active shield
{const c={};let n=0,wear=0,stray=0;grid(act,reach(act),160,(x,z,h)=>{if(h<45)return;n++;const k=Z.rockName(h,f);c[k]=(c[k]||0)+1;if(f[I.wth]>5.3)wear++;
    if(k==='new lava'){const B=Z.falls;Z.lavaOff=1;const h0=Z.sample(x,z,f).h,u=Z.rockName(h0,f);Z.lavaOff=0;if(u!=='shield basalt'||x<B[0]||x>B[2]||z<B[1]||z>B[3])stray++;}}); // v11.492: but for the lava falls and their cone, which lie on it
  const sb=c['shield basalt']||0,nw=c['new lava']||0;ok(n>5000&&sb+nw===n&&nw>0&&nw<0.02*n&&stray===0&&wear===0,act.id+' (active): '+n+' land points, all shield basalt but '+nw+' of new lava, each of those on the great cliff\'s falls with shield basalt under it ('+stray+' not); none of it weathered 200,000 years');}
// 3. the oldest high island
{const c={};let n=0,least=1e9,most=0;grid(old,reach(old),160,(x,z,h)=>{if(h<10||Math.hypot(x-old.x,z-old.z)>reach(old))return;n++;const k=Z.rockName(h,f);c[k]=(c[k]||0)+1;if(k==='the volcano\'s cooked core')least=Math.min(least,f[I.cut]);most=Math.max(most,f[I.cut]);});
  const rust=(c['rusted basalt']||0)/n,core=(c['the volcano\'s cooked core']||0)/n;
  ok(n>2000&&rust>0.3&&core>0.1&&core<0.7&&least>Z.ROCK.coreC[0],old.id+' ('+Math.pow(10,old.dead-6).toFixed(1)+' million years dead, its top worn '+old.land.wear+' m): '+(100*rust).toFixed(0)+'% of its land rusted basalt, '+(100*core).toFixed(0)+'% its cooked core, open nowhere under '+least.toFixed(0)+' m of wear');
  let sunk=0;for(const R of land)if(R.state==='high'&&R.ws<-20)sunk++;ok(sunk===land.filter(R=>R.state==='high').length&&land.filter(R=>R.state==='shield').every(R=>R.ws===0),'the shore an island was built to stands under the sea now on every dead one ('+land.filter(R=>R.state==='high').map(R=>R.id+' '+R.ws+' m').join(', ')+') and at it on every growing one');}
// 4. pillow lava
{let n=0,bl=0;grid(small,reach(small)*2.2,120,(x,z,h)=>{if(h>-80||h<-240||Math.hypot(x-small.x,z-small.z)>reach(small)*2.2||f[I.lime]>0)return;n++;if(Z.rockName(h,f)==='black pillow lava')bl++;});
  ok(n>400&&bl>0.9*n,small.id+' (active), -80 to -240 m: '+bl+' of '+n+' points black pillow lava');}
// 5. a block is the ground's rock
{let n=0,worst=0;for(const [R,k] of [[act,0.9],[old,0.7],[small,1.1],[reefs[0],1]])for(const b of blocks(R.x+reach(R)*k,R.z,1)){if(b.f.tints!==Z.ROCKT)continue;const h=Z.sample(b.x,b.z,f).h,sl=Math.hypot((Z.sampleH(b.x+4.479166666666667,b.z)-h)/4.479166666666667,(Z.sampleH(b.x,b.z+4.479166666666667)-h)/4.479166666666667);Z.fixF(f,sl);
    const C=Z.rockAt(h,f).slice(),q=b.col.map((v,i)=>v/C[i]);n++;worst=Math.max(worst,Math.max(...q)/Math.min(...q)-1);}
  ok(n>100&&worst<1e-3,n+' blocks on four islands, each its own ground\'s rock but for how light it is (the hue off by '+(100*worst).toFixed(3)+'% at most)');}
// 6. the sand of a young volcano
{const g=(h,sub,age,yng)=>{f.fill(0);f[I.sub]=sub;f[I.age]=age;f[I.wth]=age;f[I.young]=yng||0;Z.terrainColor(1000,1000,h,f,0.05,tc,0,null);return lum(tc);};
  const lee=g(-25,0.33,3),wind=g(-25,0.6,3),rift=g(-25,0.33,3,0.8),reef=g(-25,0.33,7),str=g(-1,0.33,3),strO=g(-1,0.33,7);
  ok(lee>0.8*reef&&wind<0.7*reef&&rift<0.6*reef&&str<0.45*strO,'sand off a 1,000-year-old flow, 25 m down, against a reef\'s '+reef.toFixed(2)+': the sheltered side '+lee.toFixed(2)+', where the waves strike '+wind.toFixed(2)+', on a rift '+rift.toFixed(2)+'; at the waterline '+str.toFixed(2)+' against '+strO.toFixed(2));}
// 7. only the height and the fields
{let moved=0,n=0,w=0;grid(old,reach(old)*1.3,40,(x,z,h)=>{const a=Z.rockAt(h,f).slice(),nm=Z.rockName(h,f),F=Float32Array.from(f);Z.rockAt(-3000,new Float32Array(Z.NF));const b=Z.rockAt(h,F);n++;if(a.some((v,i)=>v!==b[i])||Z.rockName(h,F)!==nm)moved++;for(const v of a)if(!(v>0.05&&v<0.8))w++;});
  ok(n===1600&&moved===0&&w===0,n+' points asked twice, another rock asked between: the same colour and name each time, every colour a rock\'s');
  const s=Z.rock(old.x,old.z);ok(/^(rusted basalt|the volcano's cooked core) at \d+ m: this face .+ years old, its rock .+ years in the weather, \d+ m of volcano gone from over it, erupted in the air$/.test(s),'rock() from the console: "'+s+'"');}
log(fails?'rock: '+fails+' FAILED':'rock: all ok');process.exit(fails?1:0);
