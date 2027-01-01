// Headless snow check (v11.24): the player put at sites down the column with their cells loaded, the cloud run until its refresh
// has been round every point several times, and what the water there holds printed — the share of the count live (the density),
// the kinds' mix, the mean alpha and size, the mean settling. Then the invariants: no NaN in a position, bubbles only at the top,
// black flakes only under the chemocline or at a vent, the lit layer mostly live, the plate denser than the water above it, the
// nepheloid layer over mud denser than the mid-water over it, and the loop's cost. It proves the population goes where it should;
// it says nothing about how it looks.
// 18 Nov 2026 (v11.179): Math.random seeded (mulberry32, as test/smoke.js and test/frames.js), so a run is the same run every time. Unseeded, the
// points the cloud places are a fresh sample each run, and the plate check (−450 against 40 m above it, one field, 15% slack) read 11–14% against
// 11–13% over five runs here and failed in CI on a pull request that changed no game code (#124, tethys-3: 14% vs 12%).
{let s=1234;Math.random=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__T={upd:0n,n:0};{const o=updatePlankton;updatePlankton=function(a){const t0=process.hrtime.bigint();o(a);__T.upd+=process.hrtime.bigint()-t0;__T.n++;};}';
js+='\nglobal.__sn={set:(x,y,z)=>{player.pos.set(x,y,z);player.vel.set(0,0,0);camera.position.set(x,y+2,z+8);const ci=cellOf(x),cj=cellOf(z);for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)if(gridIn(ci+di,cj+dj))loadChunkNow(ci+di,cj+dj);},'+
  'ground:(x,z)=>groundAt(x,z),tide:()=>TIDE,n:()=>PN_SN,'+
  'stats:()=>{const o={live:0,kinds:[0,0,0,0,0,0],alpha:0,size:0,fall:0,nan:0,ymin:1e9,ymax:-1e9};for(let i=0;i<PN_SN;i++){const x=pp[i*3],y=pp[i*3+1],z=pp[i*3+2];if(x!==x||y!==y||z!==z)o.nan++;if(pk[i]===255||pk[i]===254)continue;o.live++;o.kinds[pk[i]]++;o.alpha+=ps[i*2+1];o.size+=ps[i*2];o.fall+=SN_K[pk[i]].fall;if(y<o.ymin)o.ymin=y;if(y>o.ymax)o.ymax=y;}'+
  'if(o.live){o.alpha/=o.live;o.size/=o.live;o.fall/=o.live;}o.share=o.live/PN_SN;return o;},'+
  // v11.481: the share over n refreshes of every point, the cloud alone run where the camera is, on a stream of its own (the rest of the run's draws are not moved)
  'mean:n=>{const R=Math.random;let s=99,m=0;Math.random=()=>{s=(s+0x6D2B79F5)>>>0;let q=s;q=Math.imul(q^(q>>>15),q|1);q^=q+Math.imul(q^(q>>>7),q|61);return ((q^(q>>>14))>>>0)/4294967296;};'+
  'for(let k=0;k<n;k++){for(let f=0;f<=SN_REF;f++)updatePlankton(1/60);m+=__sn.stats().share/n;}Math.random=R;return m;},'+
  'W:(x,y,z)=>{snowSeed(0,x,y,z);const w=[];let W=0;for(let k=0;k<6;k++){w.push(+snowW(k,0,y).toFixed(3));W+=w[k];}return {W:+W.toFixed(3),w:w};}};';
// v11.236: the light at the snow's points by the shader's sum over its uniforms, against the ground's from three's lights (below)
function snowLit(){const f=(dx,dy,dz,D)=>{const u=Math.max(0,1-Math.sqrt(dx*dx+dy*dy+dz*dz)/D);return u*u;},lum=(r,g,b)=>0.2126*r+0.7152*g+0.0722*b;
  return {pl:on=>{FX.plight=on;},clear:on=>{if(on){if(!window.__cA)window.__cA=cloudAt;cloudAt=()=>0;}else if(window.__cA)cloudAt=window.__cA;}, /* v11.321: no cloud between the point and the sun (cloudAt, atmosphere.js K.cloudHere), so the noon light is the clear sky's wherever the clouds fall */dayl:y=>daylightAt(y),hour:h=>{const now=(clockH+SOLAR_H0)%DAY_H;window.skip(((h-now+DAY_H)%DAY_H)/DAY_H);},
    src:(x,y,z)=>{const s={x:x,y:y,z:z,color:0x6fe0c8,intensity:1,distance:12,d:0};lightSources.push(s);return s;},/* v11.269: mid() the drawn flake nearest the camera (past 2 m), deep in the shell; to v11.268 the first in the buffer, which could be one about to be recycled at the shell's edge, by Math.random's draws before it (the noise buffers' own stream, audio.js auRng, moved them, and the light had nothing within 4 m) */mid:()=>{let b=-1,bd=1e9;for(let i=0;i<PN;i++){if(pk[i]===255||ps[i*2+1]<=0)continue;const d=Math.hypot(ppG[i*3]+ORIGIN.x-camera.position.x,ppG[i*3+1]-camera.position.y,ppG[i*3+2]+ORIGIN.z-camera.position.z);if(d>2&&d<bd){bd=d;b=i;}}return b<0?null:{x:ppG[b*3]+ORIGIN.x+1,y:ppG[b*3+1],z:ppG[b*3+2]+ORIGIN.z};},unsrc:s=>{const k=lightSources.indexOf(s);if(k>=0)lightSources.splice(k,1);},
    eval:s=>{let n=0,maxL=0,maxG=0,worst=0,nearL=0;const ox=ORIGIN.x,oz=ORIGIN.z,L=[0,0,0],G=[0,0,0];
      for(let i=0;i<PN;i++){if(pk[i]===255||ps[i*2+1]<=0)continue;n++;const x=ppG[i*3],y=ppG[i*3+1],z=ppG[i*3+2],wx=x+ox,wz=z+oz,dl=daylightAt(y);
        const pf=f(x-plU.value.x,y-plU.value.y,z-plU.value.z,plight.distance),gf=f(wx-plight.position.x,y-plight.position.y,wz-plight.position.z,plight.distance),C=['r','g','b'];
        for(let c=0;c<3;c++){const k=C[c];L[c]=pm.color[k]+(c===0?snSunU.value.x:c===1?snSunU.value.y:snSunU.value.z)*dl+plCU.value[k]*plU.value.w*pf;G[c]=hemi.color[k]*hemi.intensity/LI+sun.color[k]*sun.intensity/LI*dl+plight.color[k]*plight.intensity/LI*gf;
          for(let j=0;j<SN_LN;j++){L[c]+=snLC[j*3+c]*f(x-snLP[j*4],y-snLP[j*4+1],z-snLP[j*4+2],snLP[j*4+3]);const l=lightPool[j];if(l&&l.intensity>0)G[c]+=l.color[k]*l.intensity/LI*f(wx-l.position.x,y-l.position.y,wz-l.position.z,l.distance);}}
        const lL=lum(L[0],L[1],L[2]),lG=lum(G[0],G[1],G[2])*SN_ALB;if(lL>maxL)maxL=lL;if(lG>maxG)maxG=lG;for(let c=0;c<3;c++){const r=L[c]/Math.max(G[c]*SN_ALB,1e-9);if(L[c]>1e-7&&r>worst)worst=r;}
        if(s&&Math.hypot(wx-s.x,y-s.y,wz-s.z)<4&&lL>nearL)nearL=lL;}
      return {n:n,maxL:maxL,maxG:maxG,worst:worst,nearL:nearL};}};}
js+='\nglobal.__lt=('+snowLit.toString()+')();';
const tmp=path.join(require('os').tmpdir(),'tethys_snow_bundle.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='1';
require('./stub.js');
require(tmp);
const h=global.__h;
for(let i=0;i<30;i++)__step(1);
global.__newGame('needle'); // v11.47: the menu's new game, then (v11.75) a founder from the list (the finback to v11.308, the needle since v11.309)
let failed=false;
function ok(c,msg){console.log((c?'  ok   ':'  FAIL ')+msg);if(!c)failed=true;}
const PL=require('./places.js'); // v11.280: the sites were ours' (the peak's shallows, its surf and lee, its shelf forest, its slope, its vent) and went with it; the same kinds of water found in the generated world (test/places.js)
const KN=['live','floc','silt','bubble','black','chain'];
const sites=[
  {name:'the lit shallows of the stage, 3 m under',x:PL.lagoon[0],z:PL.lagoon[1],y:-3},
  {name:'the windward shallows (the surf)',x:PL.surf[0],z:PL.surf[1],y:-4},
  {name:'the lee shallows (sand)',x:PL.lee[0],z:PL.lee[1],dy:2},
  {name:'a stalk forest, 4 m over the floor',x:PL.weed[0],z:PL.weed[1],dy:4},
  {name:'island water, mid-water',x:PL.shelf[0],z:PL.shelf[1],dy:8},
  {name:'the thermocline over the deep',x:PL.deep[0],z:PL.deep[1],y:-64},
  {name:'mid-water over the deep',x:PL.deep[0],z:PL.deep[1],y:-110},
  {name:'the deep floor: the nepheloid layer',x:PL.deep[0],z:PL.deep[1],dy:3},
  {name:'the deep, 60 m over the same floor',x:PL.deep[0],z:PL.deep[1],dy:60},
  {name:'the old chemocline\'s depth over the abyssal floor',x:PL.abyss[0],z:PL.abyss[1],y:-450,many:24}, // v11.96: no chemocline but a basin's (DEEP §2) — the column checks there is no plate and no black flakes; over the pit (struck v11.95) to v11.94
  {name:'40 m above it',x:PL.abyss[0],z:PL.abyss[1],y:-410,many:24},
  {name:'70 m below it, in the oxygen minimum',x:PL.abyss[0],z:PL.abyss[1],y:-520},
  {name:'the front ring at the break (v11.82)',x:PL.ring[0],z:PL.ring[1],y:-20}, // the vent field's site went with ours' fissure (v11.280): its sulfide grains wait for a generated vent
  {name:'past the break beside it, the same depth',x:PL.beside[0],z:PL.beside[1],y:-20},
  {name:'the deep maximum over a fed flank',x:PL.flank[0],z:PL.flank[1],y:-95},
  {name:'the same column at 140',x:PL.flank[0],z:PL.flank[1],y:-140}];
for(const s of sites){
  const g=__sn.ground(s.x,s.z),y=s.y!==undefined?s.y:g+s.dy;__sn.set(s.x,y,s.z);__step(400); // six refreshes round every point
  const S=__sn.stats(),W=__sn.W(s.x+3,y,s.z+3);s.S=S;s.W=W;if(s.many)s.mean=__sn.mean(s.many);
  const mix=S.kinds.map((n,k)=>n?KN[k]+' '+(100*n/S.live).toFixed(0)+'%':'').filter(Boolean).join('  ');
  console.log('  '+s.name+'  y '+y.toFixed(0)+' (floor '+g.toFixed(0)+', depth '+(__sn.tide()-y).toFixed(0)+')\n    live '+(100*S.share).toFixed(0)+'% of '+__sn.n()+'  W '+W.W+' ['+W.w.join(' ')+']  alpha '+S.alpha.toFixed(2)+'  size '+S.size.toFixed(2)+'  fall '+(S.fall*100).toFixed(1)+' cm/s\n    '+(mix||'nothing'));
  ok(S.nan===0,'no NaN in a position');
}
const sh=(s,k)=>s.S.live?s.S.kinds[k]/s.S.live:0;
ok(sites[0].W.w[0]>sites[0].W.w[2]+sites[0].W.w[3]&&sh(sites[0],0)+sh(sites[0],5)>0.35,'the lit water over the shallows is mostly live (the water '+sites[0].W.w[0]+' vs silt '+sites[0].W.w[2]+' and bubbles '+sites[0].W.w[3]+'; the box '+(100*(sh(sites[0],0)+sh(sites[0],5))).toFixed(0)+'% with the chains, v11.82)');
ok(sh(sites[1],3)>0.03,'the surf carries bubbles ('+(100*sh(sites[1],3)).toFixed(0)+'%)');
ok(sh(sites[2],2)>0.15,'the lee shallows carry sand ('+(100*sh(sites[2],2)).toFixed(0)+'%)');
ok(sh(sites[6],3)===0&&sh(sites[7],3)===0,'no bubbles in the mid-water or the deep');
ok(sites[5].W.w[1]>sites[6].W.w[1],'the thermocline holds more floc than the water under it ('+sites[5].W.w[1]+' vs '+sites[6].W.w[1]+'; by the weight since v11.82: the live kind is the field\'s now and its share moves)');
ok(sites[7].W.w[2]>sites[7].W.w[1]&&sh(sites[7],2)>0.2,'the nepheloid layer over the deep mud is silt (the layer '+sites[7].W.w[2]+' vs floc '+sites[7].W.w[1]+'; the box '+(100*sh(sites[7],2)).toFixed(0)+'%)');
ok(sites[7].S.share>sites[8].S.share,'the bed is denser than 60 m over it ('+(100*sites[7].S.share).toFixed(0)+'% vs '+(100*sites[8].S.share).toFixed(0)+'%)');
// v11.481: over 24 refreshes. One is 1,350 points of which an eighth are live, so its share is out by 0.9% either way and the 15% (1.8%) of slack was 1.3 of the
// pair's deviations: about one stream of random numbers in ten failed it with nothing changed in the water (#124, and again when v11.481 moved the animals' draws)
ok(sites[9].mean<=sites[10].mean*1.15,'no plate at -450 out of a basin: no denser than 40 m above it ('+(100*sites[9].mean).toFixed(1)+'% vs '+(100*sites[10].mean).toFixed(1)+'% over 24 refreshes; v11.96 — the plate is a basin\'s now)');
ok(sh(sites[11],4)===0&&sh(sites[9],4)===0,'no black flakes in the oxygen minimum out of a basin (v11.96: they fall only under a basin\'s chemocline)');
ok(sh(sites[10],4)===0&&sh(sites[6],4)===0,'no black flakes in oxic water away from a vent');
ok(sites[11].W.W<=sites[10].W.W,'the snow thins with depth through the minimum (the column\'s weight '+sites[11].W.W+' at -520 vs '+sites[10].W.W+' at -410)'); // v11.28: by the column's weight, not the cloud's share — over the pit the site is 34 m off the bed and the nepheloid layer is in the box; the void, 280 m over its floor, is a flank now
// v11.82 (PLANKTON.md §9): the snow's life follows the field
ok(sites[12].W.w[0]>sites[13].W.w[0]*1.5&&sites[12].S.share>sites[13].S.share,'the ring at the break holds more life than the slope beside it (the live weight '+sites[12].W.w[0]+' vs '+sites[13].W.w[0]+'; the box '+(100*sites[12].S.share).toFixed(0)+'% vs '+(100*sites[13].S.share).toFixed(0)+'%)');
ok(sh(sites[12],5)>0.03,'and chains in it ('+(100*sh(sites[12],5)).toFixed(0)+'%)');
ok(sites[14].W.w[0]>sites[15].W.w[0]*1.5&&sh(sites[14],0)>0.15,'the deep maximum at 95 m is alive where the same column 45 m under it is not (the live weight '+sites[14].W.w[0]+' vs '+sites[15].W.w[0]+' at 140; the box '+(100*sh(sites[14],0)).toFixed(0)+'% live)');
// v11.236 (the person, 25 Nov 2026: "only as bright as its surroundings"): the light on the snow is the world's where each point is. At every point
// drawn, the light the shader adds up from its uniforms (atmosphere.js ptsLit: the ambient in pm.color, the sun by the point's depth, the own light and
// the pool's by r128's falloff; the sun's per-channel loss with depth left out, it only lowers it) against the light the ground facing up takes there
// from three's own lights (hemi's sky colour, the sun by depth, plight and the pool by the same falloff) × SN_ALB: never over it. To v11.233 the
// ambient's floor (0.45, 0.75, 0.95) lit the snow at 480 m by day at ~60% of its noon light, where the ground had under 1%.
{const lt=__lt;lt.clear(true); // v11.321: the light under a clear sky — the noon shallows' 0.957 is a clear noon's; a cloud drifting over the point dims the ground and the snow alike (the drift's direction and the field's stretch moved the clouds, and one now stands over the forest)
  const at=(name,x,y,z,hour,pl,src)=>{__sn.set(x,y,z);lt.hour(hour);lt.pl(pl);__step(90);let s=null;if(src){const m=lt.mid()||{x:x+3,y:y,z:z+1};s=lt.src(m.x,m.y,m.z);__step(3);} /* v11.262: a metre off a flake that is drawn (the snow is a shell round the camera, which the body's turn places): beside the body, 3 m off, it fell outside the shell once the soft-arm's turn rate moved */const o=lt.eval(src?s:null);if(s)lt.unsrc(s);o.name=name;
    console.log('  '+name+': '+o.n+' points, the snow\'s light up to '+o.maxL.toFixed(4)+' (luminance; the ground\'s facing up × SN_ALB '+o.maxG.toFixed(4)+'), at most '+o.worst.toFixed(3)+' of the ground\'s'+(src?', within 4 m of the light '+o.nearL.toFixed(3):''));return o;};
  const sh=at('the lit shallows at noon (a stalk forest, 8 m)',PL.weed[0],-8,PL.weed[1],15,true);
  const mid=at('mid-water at noon (120 m down over a fed flank)',PL.flank[0],-120,PL.flank[1],15,true);
  const dk=at('the dark deep at noon, 480 m, the own light off',PL.abyss[0],-480,PL.abyss[1],15,false);
  const dl=at('the same, the own light on',PL.abyss[0],-480,PL.abyss[1],15,true);
  const ng=at('the shallows at midnight, the own light off',PL.weed[0],-8,PL.weed[1],0,false);
  const ls=at('the dark deep with a light source a metre off a flake (the pool: a bacterial glow\'s)',PL.abyss[0],-480,PL.abyss[1],15,false,true);
  lt.clear(false);lt.pl(true);
  for(const o of [sh,mid,dk,dl,ng,ls])ok(o.n>50&&o.worst<=1+1e-6,o.name+': never brighter than the ground facing up takes ('+o.worst.toFixed(3)+' of it × SN_ALB, '+o.n+' points)');
  ok(dk.maxL<0.015*sh.maxL,'black water with nothing lit leaves the snow dark: its light at 480 m by day '+(100*dk.maxL/sh.maxL).toFixed(2)+'% of the noon shallows\' (the daylight there '+(100*lt.dayl(-480)).toFixed(2)+'%; to v11.233 ~60%)');
  ok(Math.abs(mid.maxL/sh.maxL-mid.maxG/sh.maxG)<0.25*mid.maxG/sh.maxG,'at 120 m it falls with the world\'s light: '+(100*mid.maxL/sh.maxL).toFixed(0)+'% of the shallows\' against the ground\'s '+(100*mid.maxG/sh.maxG).toFixed(0)+'%');
  ok(dl.maxL>10*dk.maxL,'the own light lights it in the dark ('+dl.maxL.toFixed(4)+' against '+dk.maxL.toFixed(4)+')');
  ok(ls.nearL>10*dk.maxL,'and so does a light source (the brightest point within 4 m of it '+ls.nearL.toFixed(4)+')');
  ok(Math.abs(sh.maxL-0.957)<0.25,'the lit shallows as they were: the brightest point\'s light '+sh.maxL.toFixed(3)+' (0.957 of white to v11.233)');}
// the cost
__sn.set(PL.weed[0],__sn.ground(PL.weed[0],PL.weed[1])+3,PL.weed[1]);__step(60);__T.upd=0n;__T.n=0;
const key=(code,down)=>h['win:'+(down?'keydown':'keyup')].forEach(f=>f({code,preventDefault(){}}));
key('KeyW',true);__step(400);key('KeyW',false);const per=Number(__T.upd)/1e6/__T.n;
console.log('  cost: updatePlankton '+per.toFixed(3)+' ms a frame over '+__T.n+' frames moving through the shelf forest (this machine, headless)');
ok(per<0.6,'under 0.6 ms a frame headless');
console.log(failed?'SNOW FAILED':'snow ok');
if(failed)process.exit(1);
