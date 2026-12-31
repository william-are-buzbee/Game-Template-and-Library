// test/horizon.js — the horizon's land as a mesh per member (v11.109, GLOBE §10.1; horizon.js hzGen, hzLand): the whole game against the stub,
// the build run to its end from the camera at ours, then again with the members collapsed to one (the source patched: the first member takes
// every cell in the box, as v11.102–108's one mesh did). Every triangle is in one member's mesh and no other; the members' triangles are the one
// mesh's, each to the bit with its winding; each vertex is on the lattice; the members are built nearest first; the giant's land is done after
// a small share of the whole (by the triangles: the stub's clock stands within a frame). v11.237: the sea line — the two numbers the water dome's
// cut and the sea disc's reach rest on, from the waves themselves, the disc v11.233's from an eye over 3 m, the dome's code (the picture is
// test/horizon_page.js's, in smoke). In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..'),ONE=process.env.HZ==='one';
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
const P=[['for(const m of order)yield* hzMember(m);','yield* hzMember(order[0]);'],['const cells=[],i0=Math.max(0,Math.floor((m.x-m.t-x0)/C)),i1=Math.min(cx-1,Math.floor((m.x+m.t-x0)/C)),j0=Math.max(0,Math.floor((m.z-m.t-z0)/C)),j1=Math.min(cz-1,Math.floor((m.z+m.t-z0)/C));','const cells=[],i0=0,i1=cx-1,j0=0,j1=cz-1;'],['if(own!==m)continue;','if(!own)continue;']];
let fails=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
function build(one){let src=js;if(one)for(const [a,b] of P){if(!src.includes(a))throw new Error('horizon.js not as expected: '+a.slice(0,50));src=src.replace(a,b);}
  src+='\nglobal.__HZ'+(one?1:0)+'={step:{hzStep,hzPark,hzSort,HZ_FIRST,g:()=>hzG,of:()=>hzOf,H:()=>hzSetup()},run(x,z){const g=hzGen(x,z);let n=0;for(;;){const r=g.next();n++;if(r.done)break;}return {land:hzLand,steps:n};},watch:(x,y,z)=>{const H=hzSetup();H.built.clear();H.queue.length=0;for(const q of H.tops)q.queued=false;hzWatch(x,y,z);return H.queue.map(q=>q.id);},sight:(id,y)=>{const q=hzSetup().tops.find(t=>t.id===id);return q?hzSight(q,y):null;},ISLANDS,Q,SH:{HZ_SHORE,HZ_TILES,hzTiles,x0:()=>HZ.x0,z0:()=>HZ.z0},lit:{HZ_LIT,hzLight,sun,hemi,LI,mat:HZ_TERRAIN_MAT,CLD_SH_GLSL,CLD_DIFF,CLD_SHADE,LIGHT_GLSL,LIGHT_CLD_POST,FOGV:THREE.ShaderChunk&&THREE.ShaderChunk.fog_vertex},warp:{VOL_HIGH,VOL_DECK,SEA_WARP,SWELL_WARP,CHOP_WARP,WARP_SET,swellWarp,VOL_GLSL,CLD_SHEET,CLD_VOL_GLSL,seaWarp,swGLSL,WAVES,WAVE_GLSL,WAVE_SLOPE_GLSL,WAVE_PAIR_GLSL,RIP_GLSL,CAU_GLSL},sea:{hzLevel,HZ_LOW,WAVE_MEAN,tide:()=>TIDE,surface,WAVES,WSH_MEAN,WAVE_SHOAL_MAX,WAVE_FADE_D,FOG_SR,FOG_SN,FAR,HZ_DIP,HZ_SEA0,HZ_IN,HZ_FAR,HZ_REACH,DOME_M,FM_SCALE,hzIn,hzSeaBuild,disc:()=>hzSea,dome:waterDome,sky,SKY_FS,VOL_LID,VOL_DECK,lid:()=>CLD_LID,cloudLid,camera,CELLS,FOG_CLDB,skyU,SHWR,CLOUD_H,skyVis:v=>{sky.visible=v;},GND,gndAt,sampleH,HZ:()=>HZ,VOL_GLSL,FOG_CAP,FOG_CAPC,CFOG,LID_S,LID_IN,CAP_GLSL,updateCloudFog,WD_U,CLD_OVR,THREE_GD:THREE.GreaterDepth,CLDP,CLDT,WD_GLSL,VOL_DECK,VOL_FAR,VOL_DT,Q,cldMarch,cldZAttach,GL2,CLD_DET,CLD_WISP,CLD_SHEET,VOL_AIR,AIR,CL_LIT,CLD,CLD_TOP,CLD_MID,CLD_S,cldThAt,cldThOf,cldN,FOG_A,FOG_SKG,FOG_SKH,skyDusk,SKY_GLOW,skyAir,SKY_AIR,SKYLITE_GLSL,applyFog,pushSky,camera,cldShade,SKY,cldDetU,cldDetData,CLD_VOL_GLSL,CLDUP_GLSL,CLD_OVER},crownLight:{HZ_CROWN_MAT,FIELD_MAT,HZ_TERRAIN_MAT,FAR_THIN,crownMaterial,TERRAIN_MAT,fieldGeo,WOOD_FIELD},field:{FIELD,fieldTile,fieldStep,fieldShare,fieldPick,WOOD_FIELD,WOOD_RISE,WOOD_FAR,camera,frustum,HZ:()=>HZ}};';
  const tmp=path.join(os.tmpdir(),'tethys_horizon'+(one?'_one':'')+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+src+'\n})();');require(tmp);return global['__HZ'+(one?1:0)];}
process.env.PICK='1';require('./stub.js');
const tris=land=>{const out=[];for(const m of land.children){const p=m.geometry.attributes.position.array,ix=m.geometry.index.array||m.geometry.index,o=m.position;const k=v=>(o.x+p[3*v]).toFixed(4)+','+p[3*v+1]+','+(o.z+p[3*v+2]).toFixed(4); // the world's position (v11.110: each mesh local to a lattice point by it)
  for(let t=0;t<ix.length;t+=3){const a=[k(ix[t]),k(ix[t+1]),k(ix[t+2])],r=a.indexOf([...a].sort()[0]);out.push([a[r],a[(r+1)%3],a[(r+2)%3]].join('|')+'@'+m.name);}}return out;};
const N=build(false),t1=Date.now(),rn=N.run(0,0),msN=Date.now()-t1;
const O=build(true),t2=Date.now(),ro=O.run(0,0),msO=Date.now()-t2;
console.log(`horizon: ${rn.land.children.length} tiles of the members' meshes (${msN} ms, ${rn.steps} slices), against one (${msO} ms)`);
const tn=tris(rn.land),to=tris(ro.land),bare=s=>s.slice(0,s.lastIndexOf('@'));
const seen=new Map();let dup=0;for(const t of tn){const b=bare(t);if(seen.has(b))dup++;seen.set(b,t);}
ok(dup===0,`every triangle in one member's mesh (${tn.length} triangles, ${dup} in two)`);
const so=new Set(to.map(bare));let miss=0,extra=0;for(const t of to)if(!seen.has(bare(t)))miss++;for(const b of seen.keys())if(!so.has(b))extra++;
ok(miss===0&&extra===0&&tn.length===to.length,`the members' triangles are the one mesh's, each with its winding: ${to.length} against ${tn.length} (${miss} missing, ${extra} more)`);
const S=N.Q.hz,K=N.SH.HZ_SHORE.k;let off=0;for(const m of rn.land.children){const p=m.geometry.attributes.position.array;for(let k=0;k<p.length;k+=3){const fx=p[k]*K/S,fz=p[k+2]*K/S; /* local: whole steps from the mesh's lattice point (v11.110) */if(Math.abs(fx-Math.round(fx))>1e-6||Math.abs(fz-Math.round(fz))>1e-6)off++;}}
ok(off===0,'every vertex on the lattice or the shore\'s (a '+K+'th of a step), whole steps of it from its mesh\'s place ('+off+' off it)');
// v11.373, the shore's finer step (HZ_SHORE): where a fine quad meets a whole one its edge's vertices lie on that one's edge: every open edge a step long (one triangle's alone) that has shore vertices along it has them on its line.
// And a tile far off (its `far` index) is the plain lattice's.
{const E=new Map(),V=new Map(),q=v=>Math.round(v*K/S);for(const m of rn.land.children){const p=m.geometry.attributes.position.array,ix=m.geometry.index.array||m.geometry.index,o=m.position,X=v=>q(o.x+p[3*v]-N.SH.x0()),Z=v=>q(o.z+p[3*v+2]-N.SH.z0());
    for(let t=0;t<ix.length;t+=3)for(let k=0;k<3;k++){const a=ix[t+k],b=ix[t+(k+1)%3],xa=X(a),za=Z(a),xb=X(b),zb=Z(b);if(xa!==xb&&za!==zb)continue;V.set(xa+','+za,p[3*a+1]);const f=xa<xb||za<zb,key=f?xa+','+za+','+xb+','+zb:xb+','+zb+','+xa+','+za;E.set(key,(E.get(key)||0)+1);}}
  let joins=0,crack=0,worst=0;for(const [k,n] of E){if(n!==1)continue;const [xa,za,xb,zb]=k.split(',').map(Number);if(Math.abs(xb-xa)+Math.abs(zb-za)!==K)continue;const ya=V.get(xa+','+za),yb=V.get(xb+','+zb);let any=false;
    for(let t=1;t<K;t++){const y=V.get((xa+(xb-xa)*t/K)+','+(za+(zb-za)*t/K));if(y===undefined)continue;any=true;const d=Math.abs(y-(ya+(yb-ya)*t/K));if(d>worst)worst=d;if(d>2e-3)crack++;}if(any)joins++;}
  ok(joins>1000&&crack===0,joins+' joins of the fine shore to the plain land, none open ('+crack+' vertices off the line, '+(worst*1000).toFixed(2)+' mm at most)');
  let far=0,bad=0;for(const t of N.SH.HZ_TILES){const p=t.far.attributes.position.array,ix=t.far.index.array||t.far.index;far+=ix.length/3;for(const v of ix)if(Math.abs(p[3*v]/S-Math.round(p[3*v]/S))>1e-6||Math.abs(p[3*v+2]/S-Math.round(p[3*v+2]/S))>1e-6)bad++;}
  const near=N.SH.HZ_TILES.reduce((a,t)=>a+(t.near.index.array||t.near.index).length/3,0);N.SH.hzTiles({x:1e7,z:1e7});const all=rn.land.children.reduce((a,m)=>a+(m.geometry.index.array||m.geometry.index).length/3,0);N.SH.hzTiles({x:0,z:0});
  ok(bad===0&&far>0&&all<0.5*tn.length,'a tile past '+(N.SH.HZ_SHORE.far/1000)+' km is the plain land: '+N.SH.HZ_TILES.length+' tiles, '+far+' triangles far for '+near+' near ('+all+' in the world with all of them far, '+tn.length+' near)');}
// the islets (the person, 22 Dec 2026: "smaller than the smallest unit of the furthest LOD"): the atoll m88's pieces of land under 300 m across, found on a 20 m grid, against the mesh's ground there
{const R=N.ISLANDS.find(q=>q.id==='m88'),g=20,t=5500,n=Math.ceil(2*t/g),h=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)h[j*n+i]=N.sea.sampleH(R.x-t+i*g,R.z-t+j*g);
  N.SH.hzTiles(R);const dry=new Set();for(const m of rn.land.children){if(m.name!=='m88')continue;const p=m.geometry.attributes.position.array,ix=m.geometry.index.array||m.geometry.index,o=m.position;for(const v of ix)if(p[3*v+1]>0)dry.add(Math.round((o.x+p[3*v]-R.x+t)/g)+','+Math.round((o.z+p[3*v+2]-R.z+t)/g));}
  const seen=new Uint8Array(n*n);let N0=0,got=0;const miss=[];for(let s=0;s<n*n;s++){if(seen[s]||h[s]<=0)continue;const st=[s];seen[s]=1;let a=0,hit=false;while(st.length){const c=st.pop(),i=c%n,j=(c-i)/n;a++;for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)if(dry.has((i+u)+','+(j+v)))hit=true;for(const [k,in_] of [[c-1,i>0],[c+1,i<n-1],[c-n,j>0],[c+n,j<n-1]])if(in_&&!seen[k]&&h[k]>0){seen[k]=1;st.push(k);}}if(a*g*g<90000&&a*g*g>=(S/K)*(S/K)*2){N0++;if(hit)got++;else miss.push(a*g*g);}}
  N.SH.hzTiles({x:0,z:0});ok(N0>=4&&got===N0,'the atoll m88\'s islets under 300 m across and over two of the shore\'s cells: '+got+' of '+N0+' drawn'+(miss.length?' (missing, m²: '+miss.join(' ')+')':''));}
const R=n=>N.ISLANDS.find(q=>q.id===n),edge=m=>{const r=R(m.name);return Math.hypot(r.x,r.z);};
const names=[...new Set(rn.land.children.map(m=>m.name))];ok(names[0]==='m168'&&names.indexOf('m171')>=0&&names.indexOf('m171')<names.indexOf('m117'),`built nearest first from the origin (m168's land; ours to v11.279): ${names.slice(0,6).join(', ')} … (${names.length})`);
{let cum=0,tot=0,at={};for(const m of rn.land.children)tot+=m.geometry.index.length/3;for(const m of rn.land.children){cum+=m.geometry.index.length/3;at[m.name]=cum/tot;} // the work by the triangles built (the stub's clock stands within a frame, so the build never yields here)
  ok(at.m171<at.m117,`m171's land, 28 km off, done after ${(100*at.m171).toFixed(0)}% of the build's triangles, the atoll m117's, 87 km off, after ${(100*at.m117).toFixed(0)}% (m168's, under the camera, ${(100*at.m168).toFixed(0)}%; the giant's under 10% to v11.279)`);}
// v11.394: the queue. `only` begins none but those it passes, though there is time left of the slice; one part built goes back and is finished from where it stood; one marked `first` counts as no farther than HZ_FIRST
{const T=N.step,H=T.H(),pn=performance.now;H.built.clear();H.queue.length=0;for(const q of H.tops)q.queued=false;const q=id=>H.tops.find(t=>t.id===id),set=ids=>{H.queue.length=0;for(const i of ids){const m=q(i);m.queued=true;H.queue.push(m);}},ids=()=>H.queue.map(m=>m.id).join();
  let c=0;performance.now=()=>c+=0.001;set(['m171','m165','m88']);T.hzStep(m=>m.id==='m171');ok(H.built.size===1&&H.built.has(q('m171'))&&!T.g()&&ids()==='m165,m88','the queue: only what is asked for is begun, with time left of the slice');
  performance.now=()=>c+=2.5;T.hzStep(m=>m.id==='m165');T.hzPark();const at=!!q('m165').gen;set(['m88','m165']);let n=0;while(H.queue.length&&n++<9999)T.hzStep();while(T.g()&&n++<9999)T.hzStep();performance.now=pn;ok(at&&H.built.size===3&&!q('m165').gen,'one put back half built is finished in its turn');
  const x=q('m168').x,z=q('m168').z,D=m=>Math.hypot(m.x-x,m.z-z)-m.to,W=H.tops.slice().sort((a,b)=>D(a)-D(b)),far=W.find(m=>D(m)>T.HZ_FIRST*2.5);set(W.map(m=>m.id));far.first=true;T.hzSort(x,z);const i=H.queue.indexOf(far);far.first=false;ok(i>0&&H.queue.slice(0,i).every(m=>D(m)<=T.HZ_FIRST)&&H.queue.slice(i+1).every(m=>D(m)>=T.HZ_FIRST),'one marked first ('+far.id+', '+(D(far)/1000).toFixed(0)+' km off) goes after the '+i+' within '+T.HZ_FIRST/1000+' km and before the rest');H.queue.length=0;for(const m of H.tops)m.queued=false;}
// v11.113: by sight — from 2 m up at the stage the queue holds the near land (m168, m171; to v11.279 at ours the giant and the awesome shield; the 799 m
// island m122 48 km east to v11.243, struck v11.244, queued again since v11.286 at 1,029 m, 47 km off) and not the atoll m117 87 km east (its rim a few metres up), which comes in from m168's summit. v11.134: to v11.133 the 308 m
// island m138 and the low island m150 62 km west (a 50 m island seen ~30 km off to v11.129, a 4 m rim since v11.130), both vents of composites now
{const ST=require('./places.js').stage,q0=N.watch(ST[0],2,ST[1]),low=N.sight('m117',2),T=R('m168');ok(q0.includes('m168')&&q0.includes('m171')&&!q0.includes('m117')&&low>5000&&low<40000,`by sight from the water at the stage (v11.280; ours to v11.279): ${q0.length} members queued, the near land among them (${q0.slice(0,4).join(', ')} …), the atoll m117 not (seen ${(low/1000).toFixed(0)} km off; it is 87)`);
  const q1=N.watch(T.x,T.land.h+20,T.z);ok(q1.includes('m117'),'from m168\'s summit ('+(T.land.h/1000).toFixed(1)+' km up; the awesome shield\'s to v11.279) the atoll m117 comes into sight: '+q1.length+' queued');}
// v11.237, the sea line (the person, 25 Nov 2026: "horizon flickering black line above water"). In air the water dome (atmosphere.js) is drawn only
// where a pixel's step above it lies DOME_M under the drawn sea at its point, so a ray reaching it has crossed the sea's face first; a ray the main pass's
// sea leaves to the far plane falls to the horizon pass, whose disc reaches in to hzIn(h) (horizon.js), the tide's crossing of a ray that meets the
// drawn sea no nearer than the far plane when that sea is never more than HZ_DIP under the tide. Here those two numbers against the waves' own:
{const S=N.sea,M=S.WSH_MEAN,TAUx=2*Math.PI,wsh=s=>2*Math.pow((s+1)/2,1.7)-1,ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
  const wOf=(i,rm)=>1-ss(S.WAVE_FADE_D[i][0],S.WAVE_FADE_D[i][1],rm),amax=W=>W.A*S.WAVE_SHOAL_MAX; // a wave's drawn share at a grid distance (the mesh's fade, as the fog chunk has it); its amplitude at most: the chop and the place's energy whole, shoaled to the cap
  // the lowest the drawn sea sits under the tide past the disc's HZ_SEA0: every wave in its trough where it is drawn finest (the diagonal, rm = d/√2)
  for(const gk of [0,1]){const G=W=>1+W.g*gk,up=W=>W.g?-M*(1-1/(1+W.g*gk)):0; // v11.383: the trades' sea and a full gale's (world.js WAVES' g, galeUp)
  let low=0,lowAt=0;for(let d=S.FAR*S.HZ_SEA0;d<=S.FOG_SR*Math.SQRT2;d+=10){let h=0;S.WAVES.forEach((W,i)=>{h+=amax(W)*G(W)*(M-wOf(i,d/Math.SQRT2)*(1+M)+up(W));});if(-h>low){low=-h;lowAt=d;}}
  ok(low<=S.HZ_DIP,`${gk?'in a full gale':'in the trades'} the drawn sea past ${(S.FAR*S.HZ_SEA0).toFixed(0)} m is never more than HZ_DIP (${S.HZ_DIP} m) under the tide: at most ${low.toFixed(2)} m, at ${lowAt.toFixed(0)} m, shoaled`);
  // the mesh's chords against the wave sum at the dome's radius: at each bearing the grid's two spacings there (as atmosphere.js lays it out), a
  // triangle's longest edge their hypotenuse, and each drawn wave's worst gap between its shape and the straight edge over that step, summed
  const R=Math.max(...(()=>{const p=S.dome.geometry.attributes.position.array,r=[];for(let k=0;k<p.length;k+=3)r.push(Math.hypot(p[k],p[k+1],p[k+2]));return r;})());
  const SR=S.FOG_SR,SN=S.FOG_SN,uOf=x=>{let a=0,b=1;for(let k=0;k<50;k++){const m=(a+b)/2;if(SR*(0.06*m+0.94*m*m*m)<x)a=m;else b=m;}return a;},dmap=u=>SR*(0.06+2.82*u*u)*(2/SN);
  const gap=(dt)=>{let g=0;for(let t0=0;t0<TAUx;t0+=0.02)for(let f=0.05;f<1;f+=0.05){const a=wsh(Math.sin(t0)),b=wsh(Math.sin(t0+dt)),v=wsh(Math.sin(t0+f*dt));g=Math.max(g,Math.abs(v-(a+(b-a)*f)));}return g;};
  let chord=0,chAt=0;for(let ph=0;ph<=Math.PI/4+1e-9;ph+=Math.PI/72){const x=R*Math.cos(ph),z=R*Math.sin(ph),rm=Math.max(x,z),e=Math.hypot(dmap(uOf(x)),dmap(uOf(z)));let c=0;
    S.WAVES.forEach((W,i)=>{const w=wOf(i,rm);if(w>0)c+=amax(W)*G(W)*w*gap(W.k*e);});if(c>chord){chord=c;chAt=ph;}}
  ok(chord<=S.DOME_M,`at the dome's ${R.toFixed(0)} m the drawn mesh strays from the wave sum by at most ${chord.toFixed(3)} m (bearing ${(chAt*180/Math.PI).toFixed(0)}° off the grid, shoaled), within DOME_M ${S.DOME_M}`);}
  // the disc: from an eye over ~3 m it starts at HZ_SEA0 as to v11.233, its rings and triangles as they were; from a low one it reaches in
  S.hzSeaBuild();const g=S.disc().geometry,p=g.attributes.position.array,ix=g.index.array||g.index,r0=S.FAR*S.HZ_SEA0,K=18,NS=96;
  const at=(v,rin)=>{const x=p[3*v],z=p[3*v+2],r=Math.hypot(x,z),k=r>=rin-1e-3?1:rin/r;return [x*k,z*k];},key=q=>q.map(v=>v.toFixed(2)).join(','); // the shader's max(r,uHzIn)/r: 1 on the rings it leaves (a ring's float32 radius is within a millimetre of its own)
  const tri=rin=>{const out=[];for(let t=0;t<ix.length;t+=3){const a=at(ix[t],rin),b=at(ix[t+1],rin),c=at(ix[t+2],rin);if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))>1)out.push(key(a)+'|'+key(b)+'|'+key(c));}return out;};
  const old=[];{const q=[];for(let k=0;k<=K;k++){const r=r0*Math.pow(S.HZ_FAR/r0,k/K);for(let s=0;s<NS;s++){const a=s/NS*TAUx;q.push([Math.fround(Math.cos(a)*r),Math.fround(Math.sin(a)*r)]);}}for(let k=0;k<K;k++)for(let s=0;s<NS;s++){const a=k*NS+s,b=k*NS+(s+1)%NS,cc=a+NS,d=b+NS;for(const [i,j,l] of [[a,cc,b],[b,cc,d]])old.push(key(q[i])+'|'+key(q[j])+'|'+key(q[l]));}}
  const t3=tri(S.hzIn(3)),so=new Set(old),inner=Math.min(...Array.from({length:p.length/3},(_,v)=>Math.hypot(p[3*v],p[3*v+2])));
  ok(S.hzIn(3)===r0&&S.hzIn(40)===r0&&t3.length===old.length&&t3.every(t=>so.has(t)),`the disc from an eye 3 m or more over the tide is v11.233's: ${t3.length} triangles of ${old.length}, from ${S.hzIn(3).toFixed(0)} m`);
  ok(inner<=S.hzIn(0.3)&&S.hzIn(1)<r0&&S.hzIn(1)>=S.FAR*1/(1+S.HZ_DIP)-1e-6,`from a low eye it reaches in: ${S.hzIn(1).toFixed(0)} m from 1 m over the tide, ${S.hzIn(0.3).toFixed(0)} from 0.3 (its rings to ${inner.toFixed(0)})`);
  // v11.319: from high over the tide the main pass's sea is past its far plane, so the hole is held in HZ_REACH·FAR of the eye and closes from there up,
  // to the ring at 1 m (a hundredth of a pixel from there)
  {const f=S.HZ_REACH*S.FAR,h1=0.8*f,c0=tri(0).length;
    ok(S.hzIn(f)===0&&S.hzIn(2000)===0&&S.hzIn(h1)<=Math.sqrt(f*f-h1*h1)+1e-6&&S.hzIn(h1)<r0&&inner<=1+1e-3&&c0>t3.length,`from high it closes: ${S.hzIn(h1).toFixed(0)} m from ${h1.toFixed(0)} m up, to ${inner.toFixed(2)} m from ${f.toFixed(0)} up (${c0} triangles then, ${t3.length} with v11.233's hole)`);}
  // the clouds' lid (v11.321): a disc inside the horizon pass's far plane, bent with the deck — its rim sunk past the deck's horizon from 3 km over it
  {const L=S.lid(),p=L.far.geometry.attributes.position.array;let rmax=0;for(let i=0;i<p.length;i+=3)rmax=Math.max(rmax,Math.hypot(p[i],p[i+2]));
    const sag=rmax*rmax*0.5/S.VOL_DECK.R,hz=Math.sqrt(2*S.VOL_DECK.R*3000);
    ok(Math.abs(rmax-S.VOL_LID.R)<1&&S.VOL_LID.R<0.98*S.HZ_FAR&&/w\.y-=dot\(position\.xz,position\.xz\)\*/.test(L.far.material.vertexShader)&&hz<S.VOL_LID.R,
      `the lid a disc of ${(rmax/1000).toFixed(0)} km under the far plane's ${(S.HZ_FAR/1000).toFixed(0)}, bent ${sag.toFixed(0)} m down at its rim (the deck's horizon from 3 km over it: ${(hz/1000).toFixed(0)} km)`);}
  // which lid (v11.325): judged by the deck where the eye is, not the slab's highest top (a cell anywhere raised it to ~3.3 km, and 3 km over the giant was
  // 'inside', the lid at the base under the mountain, which hid the cloud before it); inside, the shell round the eye, the dome laying no cloud
  {const L=S.lid(),U=S.skyU.uLid.value,C=S.camera.position,T0=S.skyU.uVolT.value.x,mode=y=>{C.set(1000,y,1000);S.cloudLid();return U.x;};S.skyVis(true);S.skyU.uFxCloud.value=1;
    const cell=(dx,s)=>{S.CELLS.length=0;if(s>0)S.CELLS.push({ax:0,az:0,R:2500,t:300,s:s,here:0,x:1000+dx,z:1000});S.FOG_CLDB[3]=S.CLOUD_H*(1-S.SHWR.drop*s);S.skyU.uVolT.value.y=T0*(1+2*s);};
    cell(0,0);const a=[mode(S.CLOUD_H+T0+500),mode(S.CLOUD_H+200),mode(S.CLOUD_H-50)],shellOn=(mode(S.CLOUD_H+200),L.shell.visible&&!L.near.visible);
    cell(30000,1);const b=mode(S.CLOUD_H+T0+500),by=U.y;cell(0,1);const c=mode(S.CLOUD_H+T0+500);cell(0,0);
    ok(a.join()==='1,2,0'&&shellOn&&b===1&&Math.abs(by+500)<1&&c===2,`over the deck the disc on its top, inside it the shell, under it none (${a}); a full cell 30 km off: the disc still, on the deck's own top here (${b}, ${by.toFixed(0)} m); one overhead: inside its tower (${c})`);}
  // the march's ground (v11.325): the horizon's lattice heights every GND.step m, in GND.q m bytes, filled as the members are built (the whole world here,
  // from 0, 0); the march breaks under it, below the highest (uGndM). From over the deck by the giant, the slope under the lid's height took every cloud
  // behind the mountain (the person, 13 Dec 2026: "like it's just sortof been sliced in two")
  {const G=S.GND,H=S.HZ(),st=G.k*H.S,tex=S.skyU.uGnd.value,T=S.skyU.uGndT.value;let n=0,bad=0,land=0,top=-1e9,ti=0,tj=0;
    for(let gj=0;gj<G.h;gj++)for(let gi=0;gi<G.w;gi++){const v=G.d[(gj*G.w+gi)*4];if(!v)continue;n++;const x=H.x0+(gi+G.i0)*st,z=H.z0+(gj+G.j0)*st,h=S.sampleH(x,z);if(Math.abs(v*G.q-h)>G.q/2+1e-6)bad++;if(v*G.q>top){top=v*G.q;ti=gi;tj=gj;}}
    for(let k=0;k<400;k++){const gi=(k*7919)%G.w,gj=(k*104729)%G.h,x=H.x0+(gi+G.i0)*st,z=H.z0+(gj+G.j0)*st,h=S.sampleH(x,z);if(h>G.q)land++;if(h>G.q&&!G.d[(gj*G.w+gi)*4])bad++;}
    const C=S.camera.position,gm=[S.CLOUD_H+3000,S.CLOUD_H+200,S.CLOUD_H-50].map(y=>{C.set(1000,y,1000);S.skyVis(true);S.skyU.uFxCloud.value=1;S.cloudLid();return S.skyU.uGndM.value;});
    const tx=H.x0+(ti+G.i0)*st,tz=H.z0+(tj+G.j0)*st,u=(tx-T.x)*T.z,v=(tz-T.y)*T.w;
    ok(n>1000&&bad===0&&tex.image.data===G.d&&tex.image.width===G.w&&Math.abs(st-G.step)<=H.S/2&&Math.abs(u*G.w-(ti+0.5))<1e-6&&Math.abs(v*G.h-(tj+0.5))<1e-6&&G.top>=top&&top>2600&&gm[0]===G.top&&gm[1]===G.top&&gm[2]<-1e8,
      `the march's ground: ${G.w}×${G.h} at ${st} m, ${n} land texels, each its lattice point's height to ${G.q/2} m (${bad} off or missing, ${land} land of 400 spot points); the highest ${top} m at (${tx.toFixed(0)}, ${tz.toFixed(0)}), on its texel's centre; uGndM ${G.top.toFixed(0)} with the disc or the shell, off under the deck (${gm[2]})`);
    ok(S.VOL_GLSL.includes('if(wp.y<uGndM&&wp.y<gndH(wp.xz)){float lo=tp,hi=ts;for(int k=0;k<4;k++)')&&S.VOL_GLSL.includes('if(lo-tp<1.0)break;sl=lo-tp;')&&S.VOL_GLSL.includes('exp(-(dn*')&&S.VOL_GLSL.includes('}if(last)break;}'),'the march ends where its ray goes under the ground, the step that crosses it cut at the crossing and laid to there');
    {const C=S.camera.position,x=-19680,z=-20680,g=S.gndAt(x,z);let e=[];for(const y of [g+0.2,g+30]){C.set(x,y,z);S.cloudLid();e.push(S.skyU.uGndE.value);}
      ok(Math.abs(g-top)<1e-6&&Math.abs(e[0]-(G.eye-0.2))<1e-6&&e[1]===0,`the ground as the march reads it, at the highest texel's centre ${g.toFixed(0)} m; an eye 0.2 m over it lowers it by ${e[0].toFixed(2)} m to stay ${G.eye} m under, one 30 m over by ${e[1]}`);}}
  // inside a cloud (v11.325): the shell lays the march from uLidS, where the air's cloud fog (capFog, the deck's density at the eye) has hidden all but
  // e^−tau, drawn at that distance; eased to LID_IN as the eye leaves the cloud; none over the deck. The fog's deck band reaches the deck's top
  // (the person: "still seeing the horizon line when you're inside a cloud")
  {const C=S.camera.position,K=S.FOG_CAP,k0=K[3],at=(y,k)=>{K[3]=k;C.set(1000,y,1000);S.cloudLid();return S.skyU.uLidS.value;};S.skyVis(true);S.skyU.uFxCloud.value=1;S.CELLS.length=0;S.FOG_CLDB[3]=S.CLOUD_H;
    const full=at(S.CLOUD_H+200,S.CFOG.deck),clear=at(S.CLOUD_H+200,0),half=at(S.CLOUD_H+200,S.CFOG.deck*S.LID_S.dn*0.5),over=at(S.CLOUD_H+S.skyU.uVolT.value.x+500,S.CFOG.deck);K[3]=k0;
    const sh=S.lid().shell.material;
    ok(Math.abs(full-S.LID_S.tau/S.CFOG.deck)<1e-3&&clear===S.LID_IN&&half>full&&half<=S.CFOG.deckR&&over===0&&sh.fragmentShader.includes('gl_FragDepthEXT=')&&sh.fragmentShader.includes('uCam+normalize(vLw-uCam)*uLidS')&&sh.extensions.fragDepth===true&&!S.lid().near.material.fragmentShader.includes('gl_FragDepthEXT')&&S.VOL_GLSL.includes("t0=max(t0,uLidS);if(t1<=t0)return vec4(0.0);"),
      `inside a cloud the shell's cloud from ${full.toFixed(0)} m (the fog's 5%), ${half.toFixed(0)} at a quarter of the density (thinner: the fog sees farther), ${clear} in clear air, ${over} over the deck; the shell drawn there, the march started there; the disc as it was`);
    ok(S.CAP_GLSL.includes('capBand(o,dy,uCap.y,uCapC.w,L)')&&S.CAP_GLSL.includes('capBand(o,dy,uCap.y,uCap.z,L)')&&S.updateCloudFog.toString().includes('FOG_CAPC[3]=cldBaseAt(c.x,c.z)+CLOUD_T*(WX.deep||1)*(1+2*cellKAt(c.x,c.z))'),'the air\'s cloud fog: the deck\'s own band to its top over the camera (uCapC.w), the caps\' as it was');}
  // the clouds laid by the world's depth (v11.327, atmosphere.js cloudOver): in that frame no disc, no shell, no ground texture; the cloud fog's deck
  // and caps zeroed for the world, the deck's density at the eye handed to the march (uNearK) for its first CFOG.deckR; the dome's haze under the cloud
  // over the base (uLid.x 0.25), over it under it (0); the march cut at the depth (vMaxT, its last step at the world: vCut), the overlay at the far end
  {const C=S.camera.position,K=S.FOG_CAP,U=S.skyU.uLid.value,L=S.lid(),k0=[K[0],K[3]];S.skyVis(true);S.skyU.uFxCloud.value=1;S.CELLS.length=0;S.FOG_CLDB[3]=S.CLOUD_H;
    const at=y=>{K[0]=0.05;K[3]=S.CFOG.deck;C.set(1000,y,1000);S.cloudLid(true);return {x:U.x,near:S.WD_U.uNearK.value,k0:K[0],k3:K[3],gm:S.skyU.uGndM.value,ls:S.skyU.uLidS.value,vis:L.near.visible||L.far.visible||L.shell.visible};};
    const a=at(S.CLOUD_H+200),b=at(S.CLOUD_H-50);K[0]=k0[0];K[3]=k0[1];const m=S.CLD_OVR.mesh.material;
    ok(a.x===0.25&&b.x===0&&Math.abs(a.near-S.CFOG.deck)<1e-9&&a.k0===0&&a.k3===0&&a.gm<-1e8&&a.ls===0&&!a.vis&&!b.vis,`the clouds by the depth: uLid.x ${a.x} over the base, ${b.x} under; uNearK ${a.near.toFixed(3)} and the fog's ${a.k0}, ${a.k3}; no ground (${a.gm}), no lid start (${a.ls}), no disc or shell`);
    ok(S.VOL_GLSL.includes('bool vCut=vMaxT<t1;t1=min(t1,vMaxT);')&&S.VOL_GLSL.includes('if(ts>t1){if(!vCut||tp>=t1)break;ts=0.5*(tp+t1);}')&&S.VOL_GLSL.includes('bool last=vCut&&t>=t1;if(last)sl=t1-tp;')&&S.VOL_GLSL.includes('min((t-t0)*'+S.VOL_DECK.k.toFixed(3)+',dmin));')&&S.VOL_GLSL.includes('for(int i=0;i<'+(S.VOL_DECK.n+S.VOL_DECK.back+(S.GL2?S.CLD_SHEET.extra:0))+';i++)')&&/if\(uLid\.x<0\.1&&uLid\.z>0\.0\)\{vec3 d=normalize\(vDir\);float L=z\*.*hm=uLid\.z\*\(1\.0-exp\(-mistRay\(uCamH,/.test(m.fragmentShader)&&m.depthFunc===S.THREE_GD&&m.depthWrite===false&&/uVig/.test(m.fragmentShader),
      'the march to the depth, its last step cut at the world, its steps growing from where it enters the deck; the overlay depth-tested greater, writing none, vignetted, under the deck the haze laid over its cloud to the land');
    {const k=S.VOL_DECK.k,L=S.VOL_FAR*S.VOL_DECK.far,u=L/S.Q.march,st=t=>Math.max(S.VOL_DT[0],t*S.VOL_DT[1],Math.min(t*k,u));let t=0,n=0;while(t<L&&n<1000){t+=st(t);n++;}
      ok(n===S.VOL_DECK.n&&n<=1.6*S.Q.march&&st(300)<=(S.Q.march>=60?30:90)&&st(1000)<=(S.Q.march>=60?100:300)&&st(20000)===u,'v11.329: from the deck a ray\'s steps '+st(300).toFixed(0)+' m at 300 m, '+st(1000).toFixed(0)+' at 1 km, '+st(3000).toFixed(0)+' at 3, then '+u.toFixed(0)+' as to v11.328; '+L+' m in '+n+' steps (Q.march '+S.Q.march+')');}
    const bm=S.CLDP.box.children[0].material;
    ok(S.WD_GLSL.includes('if(d<uWDk.x+1e-6){float w=min(d/uWDk.x,1.0);')&&/vec4 c=cldUp\(uv,z\);/.test(m.fragmentShader)&&S.SKY_FS.includes('cdk=(uWDk.w>0.5?cldUp(cuv,1e9):texture2D(uCldRT,cuv))*lw;')&&bm.fragmentShader.includes('if(uWDk.w<0.5||abs(zn-z)<'+S.CLDT.dz+'*min(zn,z)){mn=min(mn,n);mx=max(mx,n);')&&bm.uniforms.uWD===S.WD_U.uWD&&S.skyU.uWD===S.WD_U.uWD,
      'v11.328: the world\'s far plane read a step past the split; the overlay and the dome laid by cldUp (the dome\'s the sky\'s, 1e9), the history clamped to the neighbours at the pixel\'s depth');
    // v11.330: the history found by the eye's move: the march writes its cloud's distance (cldZ, a second colour attachment), and the resolve takes the ray
    // from where the eye was: the last frame's view (rotation only) of r·zc + uDE, uDE the eye's move (now − before), is the point's own offset from the
    // eye then — a point 300 m off after a 7 m move, in plain vectors
    {const mm=S.CLDP.scene.children[0].material,X=[40,12,-300],E0=[5,1,-2],E1=[2,-5,0],d=X.map((v,k)=>v-E1[k]),zc=Math.hypot(...d),r=d.map(v=>v/zc),uDE=E1.map((v,k)=>v-E0[k]),
      q=r.map((v,k)=>v*zc+uDE[k]),err=Math.max(...q.map((v,k)=>Math.abs(v-(X[k]-E0[k]))));
      ok(S.VOL_GLSL.includes('vCldZ=tm;return vec4(col,sA*hf);')&&js.includes('fragmentShader:fs,glslVersion:THREE.GLSL3,')&&mm.fragmentShader.includes('layout(location=1) out highp vec4 cldZ;')&&mm.fragmentShader.includes('cldZ=vec4(c.a>0.0||uZU>1.0?min(vCldZ/uZU,')&&
        bm.fragmentShader.includes('uPrevVP*vec4(r*(zc*uZU)+uDE,1.0)')&&S.cldMarch.toString().includes('P.bu.uDE.value.set(e[12]-P.eye.x,e[13]-P.eye.y,e[14]-P.eye.z)')&&String(S.cldZAttach).includes('gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])')&&err<1e-9,
        'v11.330: the march writes its cloud\'s distance (a second output, GLSL3), and the history is found from where the eye was (a point after a 7 m move: off by '+err.toExponential(1)+' m)');
      // v11.392: P.rz is a half float; the distance is kept over uZU, so from the highest view (above.js ABV_K.top) a cloud at the picture's corner, twice the height off, is still inside zFar and not found by its direction alone
      const top=+/ABV_K=\{[^}]*?\btop:(\d+)/.exec(fs.readFileSync(path.join(__dirname,'..','src','above.js'),'utf8'))[1],zu=h=>Math.max(1,h/S.CLDT.zU);
      ok(2*top/zu(top)<0.99*S.CLDT.zFar&&S.CLDT.zFar<65504&&zu(7000)===1&&S.cldMarch.toString().includes('P.u.uZU.value=Math.max(1,y/CLDT.zU);'),'v11.392: from the highest view, '+top/1000+' km, a cloud twice that off is kept as '+Math.round(2*top/zu(top))+' of '+S.CLDT.zFar+', and at a flyer\'s height as it is');}
    // v11.351: the dots mid-jump and the line at the sea's horizon (the person, 18 Dec 2026). The history taken by the distance over the march's 4×4 as 1/z
    // (every offset of the dither once: the march's own distance is dithered with its start), this frame's part its neighbours' mean as the history
    // moves (0.25 to 2 march pixels), and past CLD_OVER.zs every depth the sky's in the matching by depth (the far sea against the sky beside it)
    {const zb=(bm.fragmentShader.match(/iz\+=1\.0\/max\(texture2D\(uZ,uv\+vec2\(/g)||[]).length,zs=S.CLD_OVER.zs.toFixed(1);
      ok(zb===16&&bm.fragmentShader.includes('zc=16.0/max(iz,1e-9);')&&bm.fragmentShader.includes('sm+=n;cn+=1.0;}')&&bm.fragmentShader.includes('c=mix(c,sm/cn,smoothstep('+S.CLDT.mv[0].toFixed(2)+','+S.CLDT.mv[1].toFixed(2)+',length(sh)));')&&
        bm.fragmentShader.includes('zn=min(zn,'+zs+');')&&S.CLDUP_GLSL.includes('zs=min(z,'+zs+')')&&S.CLDUP_GLSL.includes('zt=min(zi,'+zs+');')&&S.CLD_OVER.zs>S.VOL_FAR,
        'v11.351: the history by the 4×4\'s distance ('+zb+' reads, as 1/z), this frame\'s part its neighbours\' mean as the history moves, depths past '+S.CLD_OVER.zs+' m the sky\'s in the matching');}
    // v11.331: near the eye the field's value takes a small billowed noise before its edge (cldDensT, vDetW 1 to CLD_DET.near, 0 from CLD_DET.far),
    // so the edge breaks into lumps; the noise a 32³ tile made at load (WebGL2 only), centred, so the cloud's size is the same near as far, and
    // whole across its own seam; cldUp's four texels written out, set, read at level 0 (no warnings on Windows' compiler)
    {const D=S.CLD_DET,d=S.cldDetData(),N=D.n;let mu=0,sj=0,ss=0,ns=0,ni=0;
      if(d){for(const v of d)mu+=v;mu/=d.length;for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const e=Math.abs(d[x+N*(y+N*z)]-d[(x+1)%N+N*(y+N*z)]);if(x===N-1){sj+=e;ns++;}else{ss+=e;ni++;}}}
      const seam=sj/Math.max(ns,1),inner=ss/Math.max(ni,1);
      ok(!!d&&d.length===N*N*N&&Math.abs(mu-127.5)<1&&seam<1.5*inner&&S.skyU.uCldDet===S.cldDetU&&S.CLD_VOL_GLSL.includes('uCldDet')===S.GL2&&(!S.GL2||S.CLD_VOL_GLSL.includes('n+=vDetW*am*dd;')&&S.CLD_VOL_GLSL.includes('float sh=smoothstep('+S.CLD_WISP.f0.toFixed(2)+','))&&
        S.VOL_GLSL.includes('vDetW=1.0-smoothstep('+D.near.toFixed(1)+','+D.far.toFixed(1)+',ts);vDetL=min(log2(dL*'+(1/D.lodS).toExponential(4)+'),'+D.lodMax.toFixed(1)+');float dn=cldDensT(wp,rowW,fz)')&&!/for\(/.test(S.CLDUP_GLSL)&&S.CLDUP_GLSL.includes('vec4 rr=vec4(0.0),zz=vec4(0.0);')&&S.CLDUP_GLSL.includes(S.GL2?'textureLod(uWD,':'texture2D(uWD,'),
        'v11.331: the close detail: a '+N+'³ tile, mean '+(mu/255).toFixed(3)+', its seam as smooth as its inside ('+seam.toFixed(1)+' against '+inner.toFixed(1)+'), in the march to '+D.far+' m on WebGL2 (here '+(S.GL2?'2':'1, none')+'); cldUp unrolled');}}
    // v11.333: the far layer. From the deck or over it (dk) a cloud's haze is the air's along the ray — the world's boundary layer (mistRay) and a
    // thin air thinning with height (VOL_AIR) — where it was 9 km of haze at any height; under the deck as it was. And a far sample's edge is softened
    // by its step (vFarE), so the coarse far steps see a soft density, not hits and misses
    {const A=S.VOL_AIR,ra=(a,b)=>(Math.exp(-a/A.H)-Math.exp(-b/A.H))*A.H/(b-a),fNew=1-Math.exp(-ra(6000,1500)*60000*(A.b+S.AIR.ray[1])),fOld=1-Math.exp(-60000/9000);
      ok(fNew<0.95&&fOld>0.99&&S.VOL_GLSL.includes("if(dk>0.0){float yc=uCamH+d.y*tm+cv*tm*tm;")&&S.VOL_GLSL.includes('-ra*tm*uAirX),dk);}')&&
        S.VOL_GLSL.includes('vFarE='+A.soft.toFixed(2)+'*smoothstep('+A.s0.toFixed(1)+','+A.s1.toFixed(1)+',dL);')&&S.CLD_VOL_GLSL.includes('smoothstep(th-vFarE,th+')&&S.VOL_GLSL.includes('l2=vFarE>'+(A.soft*0.5).toFixed(3)+'?l1:'),
        'v11.333: the far deck hazed by the air on its ray from the deck or over it: from 6 km a top 60 km off '+(fNew*100).toFixed(0)+'% haze (v11.332 '+(fOld*100).toFixed(1)+'%); a far sample\'s edge softened by its step, its light read once');}
    // v11.336: the in-cloud fog's sheets (clouds.js CLD_SHEET). Here (WebGL1, as a WebGL1 browser gets it) the eye's one fog as before, the march's
    // steps from VOL_DT[0] (gS is 0: vNearK is set by the WebGL2 pass only) and its light read on every step (they are never closer than 30 m apart);
    // the sheets themselves are WebGL2's (test/depth_page.js)
    {const H=S.CLD_SHEET,g=S.CFOG.deck*H.gate;
      ok(S.VOL_GLSL.includes("d0=mix("+S.VOL_DT[0].toFixed(1)+","+H.fine.toFixed(1)+",gS);")&&S.VOL_GLSL.includes("gS=clamp(vNearK*"+(1/g).toFixed(3)+",0.0,1.0)")&&S.VOL_GLSL.includes("float dF=max(d0,min(t*")&&
        S.VOL_GLSL.includes("if(abs(ts-ltT)>(T>"+S.CL_LIT.deep[0].toFixed(2)+"?"+H.lt.toFixed(1)+":"+S.CL_LIT.deep[1].toFixed(1)+")){vLs=1.0;float l1=cldDensT(")&&H.lt<S.VOL_DT[0]&&H.fine<H.lt&&(S.GL2||S.VOL_GLSL.includes("nk=ts<"+S.CFOG.deckR.toFixed(1)+"?vNearK*smoothstep(")&&!S.VOL_GLSL.includes("cldSheet")),
        'v11.336: the march steps '+H.fine+' m near the eye in cloud (from '+S.VOL_DT[0]+'), its light read again past '+H.lt+' m; on WebGL1 (here: '+(S.GL2?'2':'1')+') the eye\'s one fog as before');}
  // v11.367 (CLOUDS.md §19): the clouds' tops, their lumps, the smooth light, the sky by the eye's height, one air for the cloud and the land
  {const C=S.CLD_S,th0=C.th,r0=C.rise;let nm=0;for(let i=0;i<3000;i++){const x=(i*7919%4001-2000)*90,z=(i*6151%3989-1990)*90;nm=Math.max(nm,S.cldN(x,z,x,z,1));}
    const reach=S.CLD_DET.dev*(S.CLD_MID.amp+S.CLD_TOP.t);let worst=1e9,low=0;
    for(const cv of [0.3,0.6,0.92])for(const sp of [1,0.4])for(const ck of [0,0.5,1]){C.th=S.cldThOf(cv);C.rise=S.CLD.rise*sp;worst=Math.min(worst,S.cldThAt(1,ck)-(nm+S.CLD.bump*ck+0.5*S.CLD_DET.dev*S.CLD_MID.amp+ck*S.CLD_TOP.t*0.25));low=Math.max(low,Math.abs(S.cldThAt(0.4,ck)-(C.th+C.rise*0.16)));}C.th=th0;C.rise=r0;
    ok(reach>0&&worst>0&&low<1e-12&&S.CLD_VOL_GLSL.includes('th+=tp*tp*('+S.CLD_TOP.a.toFixed(3)+'+'+S.CLD_TOP.ck.toFixed(3)+'*ck)+'+S.CLD_TOP.shut.toFixed(2)+'*te*te;'),
      'v11.367: every top closes under the layer\'s ceiling, a full overcast\'s and a shower\'s (the threshold there over the field\'s most by '+worst.toFixed(2)+' at the least); under half the depth as before');
    S.skyAir(0);const g0=[...S.FOG_SKG];S.skyAir(10000);const g1=[...S.FOG_SKG];const L=S.SKYLITE_GLSL;
    ok(g0.slice(0,3).every(v=>v===1)&&g0[3]===0&&g1.slice(0,3).every(v=>v>0.2&&v<0.4)&&S.SKY_FS.includes('0.55-'+S.SKY_AIR.toFixed(2)+'*uAir.w,up);vec3 col=mix(uHor,uZen*uAir.xyz,k)')&&L.includes('0.55-'+S.SKY_AIR.toFixed(2)+'*air.w,up);vec3 col=mix(uHor,uZen*air.xyz,k)')&&S.skyU.uAir.value===S.FOG_SKG&&
      L.includes('vec3 c=skyLiteA(rd,0.0,1.0,uSkG);return twiSide(mix(c,')&&L.includes('vec3 c=skyLite2(r,1.0,dsc);return twiSide(mix(c,'),
      'v11.367: the zenith by the air over the eye ('+g1.slice(0,3).map(v=>v.toFixed(2)).join(' ')+' of the sea\'s at 10 km), one array for the dome and the far colour; a sea\'s reflection keeps the sea\'s sky');
    {const D=S.SKY_FS,V=S.VOL_GLSL,n=(t,q)=>t.split(q).length-1,F=THREE.ShaderChunk.fog_pars_fragment;
      ok(n(D,'void skyGl(')===1&&n(F,'void skyGl(')===1&&n(D,'vec3 twiSide(')===1&&n(F,'vec3 twiSide(')===1&&n(D,'uGlow*pow(')===0&&n(L,'uGlow*pow(')===0&&n(V,'twiSide(hd*gGT+gGH')===1&&n(D,'twiSide(hc*gGT+gGH')===1&&n(F,'twiSide((uMistC.rgb+')===1&&n(F,'gGH*hq')===1&&S.skyU.uSkH.value===S.FOG_SKH&&D.indexOf('col=twiSide(col')<D.indexOf('vec4 cdk;'),
        'v11.374: the dusk\'s glow and its far side are one function each, for the dome, the haze, the clouds\' air, the far colour and the reflection, and go on the sky before the clouds are laid (they have their own)');
      const h=[];for(const a of [40,6,1,-2,-5,-9,-20]){S.skyDusk(Math.sin(a*Math.PI/180),true);h.push([...S.FOG_SKH]);}S.skyDusk(S.SKY.sunAlt,true);
      ok(h.every((v,i)=>!i||v[0]<=h[i-1][0])&&h[0][0]===S.SKY_GLOW.h[3]&&h[6][0]===Math.fround(S.SKY_GLOW.h[2])&&h[0][1]===0&&h[0][2]===0&&h[0][3]===0&&h[6][1]===0&&h[4][1]===1&&h[6][2]===0&&h[6][3]===0&&h[3][2]>0.9,'v11.374: the gold draws down as the sun sinks ('+h.map(v=>v[0].toFixed(2)).join(' ')+'); by day and by night no dusk, no belt, no shadow');}
    const y0=S.camera.position.y,at=y=>{S.camera.position.y=y;S.applyFog(true);S.pushSky();const u=S.skyU.uAirX.value;return [[u.x,u.y,u.z].every((v,i)=>Math.abs((v-S.AIR.ray[i])*S.VOL_AIR.land-(S.FOG_A[i]-S.AIR.ray[i]))<1e-9),S.FOG_A[1]];},a=at(2),b=at(3000);at(y0);
    ok(a[0]&&b[0]&&Math.abs(a[1]-S.AIR.ray[1])<1e-9&&Math.abs(b[1]-S.AIR.ray[1]-S.VOL_AIR.b*S.VOL_AIR.land)<1e-9&&!/VOL_AIR|e-5\),dk/.test(S.VOL_GLSL),
      'v11.367: the clear air at the sea as before, the grey haze from the deck up: whole on the clouds, '+S.VOL_AIR.land+' of it on the land, which the haze under the deck already covers');
    ok(S.VOL_GLSL.includes('mix(uShdC,')&&!S.VOL_GLSL.includes('fract(qx)')&&S.CLD_VOL_GLSL.includes('if(vLs<1.5){float mw=vMidW*')===S.GL2||!S.GL2,'v11.367: the light smooth, the shade cldShade\'s (one function with the eye\'s fog)');}
  // the dome's code: the cut at the drawn sea (fogWaveH2's x) a pixel's step above the fragment (the derivatives on), the tide's under water; the sky's
  const sh={fragmentShader:'a\n#include <fog_fragment>\nb',vertexShader:'',uniforms:{}};S.dome.material.onBeforeCompile(sh);
  ok(sh.fragmentShader.includes(').x-'+S.DOME_M.toFixed(2)+')discard')&&/fogWaveH2\(vFogPos\.xz/.test(sh.fragmentShader)&&/fyT=fy\+abs\(dFdx\(fy\)\)\+abs\(dFdy\(fy\)\)/.test(sh.fragmentShader)&&/if\(fy>uFogW\.x\+\(uFogC\.y<uFogAC\.w\?4\.0\*\(fyT-fy\):0\.0\)\)discard/.test(sh.fragmentShader)&&S.dome.material.extensions&&S.dome.material.extensions.derivatives===true,'the water dome cut at the drawn sea less DOME_M a pixel\'s step up in air, at the tide and four pixels\' steps under water (v11.390)');
  // v11.358 (the person's "perfect blue circle"): in air the dome is cut where the ray crosses the tide over land, by the floor map, which holds
  // land as depth 0 — so the land's test cannot be the tide's alone (above mean level it would never cut), but half the map's 4 m step
  ok(sh.fragmentShader.includes('vec2 pq=uFogC.xz+rq.xz*((uFogW.x-uFogC.y)/min(rq.y,-1e-3));if(texture2D(uFloorMap,(pq-uWmO)*')&&sh.fragmentShader.includes('+0.5).r*'+S.FM_SCALE.toFixed(1)+'<max(-uFogW.x,2.0))discard;')&&S.FM_SCALE/255<=4.02,
    'v11.358: in air the water dome is cut where its ray crosses the tide over land (the floor map under 2 m, at any tide): the ground\'s fade at 0.82–0.97 of FAR falls onto the horizon pass\'s land, not a ring of sea');
  // v11.468 (the person's reports #464, #465: "a bug when you're looking through a wave"): the eye in a trough, in air and under the tide's level. A ray down from it
  // meets the tide's plane behind the eye, so neither of the dome's tests in air may read what is there; the far sea lies under the eye, never a ceiling over it;
  // and the wave's face hides what is behind it
  {const T=S.tide(),lows=[-1.2,-0.92,-0.48,0,0.05].map(d=>T+d-S.hzLevel(T+d)),WM=S.WAVE_MEAN.toFixed(4);
    ok(sh.fragmentShader.includes('if(uFogC.y>=uFogAC.w&&uFogC.y>uFogW.x){vec3 rq=')&&sh.fragmentShader.includes('if(uFogC.y>=uFogAC.w&&uFogC.y>uFogW.x+'+WM+'&&fyT>uFogW.x-3.0'),'v11.468: from a trough, the eye in air under the tide, the water dome is kept: its land test only from over the tide, its wave test only from over the waves\' mean');
    ok(lows.every(h=>Math.abs(h-S.HZ_LOW)<1e-9&&S.hzIn(h)>0)&&S.hzLevel(T+0.5)===T&&S.hzLevel(T+40)===T,`v11.468: the far sea lies ${S.HZ_LOW} m under an eye that is under the tide, or by it (${lows.map(h=>h.toFixed(2)).join(' ')}), and at the tide for any other`);
    // v11.475: the third, and report #469 (31 Dec 2026, "a small issue with the white horizon showing through during a gale"): the surface's own share of what is behind it, wb, worked by the
    // shader's own line: whole where a level ray goes in by a wave's face, whatever the eye's height over the tide; none more than before on a flat sea, from a height or looking down
    const sf={fragmentShader:'#include <normal_fragment_begin>\n#include <emissivemap_fragment>',vertexShader:'#include <begin_vertex>',uniforms:{}};S.surface.material.onBeforeCompile(sf);
    const g=(sf.fragmentShader.match(/float wb=max\(.*?(?=(?:float |,)a=1\.0-\(1\.0-a0\))/)||[''])[0].replace(/float /g,'var ').replace(/length\(vFogPos-uFogC\)/g,'D').replace(/;?$/,';'),run=new Function('uFogTC','uFogW','uFogC','vFogPos','rdw','D','smoothstep','max','fwidth',g+'return wb;');
    const wb=(eye,deg,far,chop)=>{const a=deg*Math.PI/180,y=T+eye-far*Math.sin(a);return run({y:chop},{x:T},{y:T+eye},{y},{y:-Math.sin(a)},far,ss,Math.max,()=>0);}; // the eye over the tide, m; down from level, degrees; the point of the surface it meets, m off, at the height the ray has there; the chop
    const face=[[1.3,0.13,25,1.4],[1.3,1,25,1.4],[1.3,1.6,20,1.4],[2.5,0.5,40,1.8],[-0.92,1,20,1.31],[-0.92,3,15,1.31],[-0.48,2,10,1],[0.2,1,12,1]].map(a=>wb(...a)),flat=[[1.5,2.6,38,1],[3.5,2.5,85,1],[20,4,280,1.4],[1.3,12,5,1.4],[-0.5,8,5,1]].map(a=>wb(...a));
    ok(face.every(v=>v>0.9)&&flat.every(v=>v<0.02),`v11.475: a level ray that goes in by a wave's face meets the water's own colour, not what is behind: in a gale from 1.3 and 2.5 m over the tide, in a storm's trough and a calmer one (${face.map(v=>v.toFixed(2)).join(' ')}); a flat sea, one seen from 20 m, a face looked down through, as they were (${flat.map(v=>v.toFixed(2)).join(' ')})`);
    ok(sf.fragmentShader.includes('seaUnder(vFogPos,vec3(rdw.x,min(rdw.y,0.0),rdw.z),max(length(vFogPos-uFogC),uFogW.w),cM)'),'v11.475: and that colour is read as far on as the fog under the horizon reads it, level at the most, so a wave is one colour above the horizon\'s height and below it');}
  ok(S.SKY_FS.includes('if(uCamH+(dy+uSkyStep*(abs(dFdx(dy))+abs(dFdy(dy))))*')&&S.sky.material.extensions&&S.sky.material.extensions.derivatives===true,'the sky cut at the water a pixel\'s step down when uSkyStep is 1 (the horizon pass), at its fragment when 0');}
// v11.288 (GLOBE §11, one light for every distance): the land past the far plane is lit by the world's own key and fill, along the luminary, each point
// under its own cloud — not a light of its own (the sun's colour by the daylight, the sky's colours as the fill), which left it in full sun under a dark deck
// and unlit by the moon while the land nearer had both
{const L=N.lit,near=(a,b)=>Math.abs(a-b)<1e-6;L.sun.color.setRGB(0.9,0.8,0.7);L.sun.intensity=1.6*L.LI;L.hemi.color.setRGB(0.3,0.4,0.5);L.hemi.groundColor.setRGB(0.2,0.15,0.1);L.hemi.intensity=0.55*L.LI;L.hzLight();
  const k=L.HZ_LIT.key.value,f=L.HZ_LIT.fs.value,g=L.HZ_LIT.fg.value,U=L.mat.uniforms;
  ok(near(k.x,1.44)&&near(k.y,1.28)&&near(k.z,1.12)&&near(f.x,0.165)&&near(f.y,0.22)&&near(f.z,0.275)&&near(g.x,0.11)&&near(g.y,0.0825)&&near(g.z,0.055)&&U.uHzKey===L.HZ_LIT.key&&U.uHzFS===L.HZ_LIT.fs&&U.uHzFG===L.HZ_LIT.fg,
    'the land past the far plane takes the world\'s key and fill (scene.js sun and hemi, their intensity over LI), the objects its material reads');
  const fs=L.mat.fragmentShader;ok(fs.includes('max(dot(n,uFogS.xyz),0.0)')&&!fs.includes('uSkD.xyz*uSkA.w')&&fs.includes('mix(uHzFG,uHzFS,0.5+0.5*n.y)+uHzKey*sd')&&(N.Q.cldSh?fs.includes('sd*=cloudKs(')&&fs.includes(').x;'):!fs.includes('cloudKs(')),
    'along the luminary (uFogS: the sun or the moon), not the sun\'s colour by the daylight; each point\'s own cloud on the key, as the land\'s diffuse light (cloudKs .x)'+(N.Q.cldSh?'':' (off on this tier, as on the world\'s land)'));
  ok(L.CLD_SH_GLSL.includes('vec2 cloudKs(vec3 wp){if(uFogS.y<0.05)return vec2(1.0);')&&L.CLD_SH_GLSL.includes('if(up<=0.0)return 0.0;')&&L.CLD_SH_GLSL.includes('vec2(1.0-'+L.CLD_DIFF.toFixed(2)+'*c,1.0-'+L.CLD_SHADE.toFixed(2)+'*c)'),
    'the clouds\' rule (clouds.js cloudKs): the point\'s light over the player\'s, 1 with the shadows off; over the deck\'s top no cloud; the diffuse light keeps what the cloud scatters through (CLD_DIFF), the beam and glints only what passes straight (CLD_SHADE)');
  {const q=Math.pow(1-L.CLD_DIFF,2.2);ok(q>0.12&&q<0.3&&L.CLD_DIFF<L.CLD_SHADE,'v11.374: a cumulus lets through about a fifth of the sun as scattered light ('+q.toFixed(2)+', by the screen\'s curve; world.js CLD_DIFF), more than its direct beam');}}
// v11.292 (GLOBE §11.4 3): the wind sea short-crested — read at a warped point, the same on the CPU (world.js seaWarp: the physics) and in every shader's sum
// (scene.js swGLSL); the slopes take the warp's Jacobian. The GLSL warp is run here as JavaScript and held to the CPU's, its Jacobian to the CPU's differences.
{const X=N.warp,g=X.swGLSL('p',true);
  const js=g.replace('vec2 pw=p;','const pw=[p[0],p[1]];').replace('vec4 pj=vec4(0.0);','const pj=[0,0,0,0];').replace(/float sa=/g,'let sa=')
    .replace(/dot\(p,vec2\(([-\d.]+),([-\d.]+)\)\)/g,'(p[0]*$1+p[1]*$2)').replace(/pw\.x\+=/g,'pw[0]+=').replace(/pw\.y\+=/g,'pw[1]+=')
    .replace(/float (s[de])=0\.0;/g,'let $1=0;').replace(/vec2 ([se]j)=vec2\(0\.0\);/g,'const $1=[0,0];').replace(/([se]j)\+=([^;]+)\*vec2\(([-\d.]+),([-\d.]+)\);/g,'$1[0]+=$2*$3;$1[1]+=$2*$4;').replace(/pj\.xy\+=([^;]+)\*vec2\(([-\d.]+),([-\d.]+)\);/g,'pj[0]+=$1*$2;pj[1]+=$1*$3;').replace(/pj\.zw\+=([^;]+)\*vec2\(([-\d.]+),([-\d.]+)\);/g,'pj[2]+=$1*$2;pj[3]+=$1*$3;')
    .replace(/\bsin\(/g,'Math.sin(').replace(/\bcos\(/g,'Math.cos(');
  const F=new Function('p',js+'return [pw,pj,sd,sj,se,ej];'),o=[0,0],o2=[0,0];let dp=0,dj=0,gm=0,g2=0,n=0;
  for(let i=0;i<400;i++){const x=-20000+((i*7919)%400)*101.3,z=-15000+((i*104729)%400)*77.7,[pw,pj]=F([x,z]);X.seaWarp(x,z,o);dp=Math.max(dp,Math.abs(pw[0]-o[0]),Math.abs(pw[1]-o[1]));
    const e=0.01,J=[0,0,0,0];X.seaWarp(x+e,z,o2);J[0]=(o2[0]-o[0])/e-1;J[2]=(o2[1]-o[1])/e;X.seaWarp(x,z+e,o2);J[1]=(o2[0]-o[0])/e;J[3]=(o2[1]-o[1])/e-1;
    for(let k=0;k<4;k++){dj=Math.max(dj,Math.abs(J[k]-pj[k]));gm=Math.max(gm,Math.abs(pj[k]));g2+=pj[k]*pj[k];}n++;}
  ok(dp<0.01&&dj<2e-3,'the wind sea\'s warped point: the shaders\' (swGLSL) is the physics\' (seaWarp) to '+dp.toExponential(1)+' m, its Jacobian to '+dj.toExponential(1));
  const rms=Math.sqrt(g2/(n*2));ok(gm<0.3&&rms>0.08&&rms<0.2,'the warp bends a wave, never folds it: its slope '+rms.toFixed(3)+' rms ('+gm.toFixed(3)+' at most) — a heading and a length that wander by ~±8° and ±13%');
  // v11.375: the long waves and the two shortest wander along their own way (SWELL_WARP, CHOP_WARP), the shaders as the physics; and the swell is no tile: a
  // patch of its slopes against every other within 900 m is not found again (to v11.374 it was, whole: 1.00)
  {let d=0,dg=0,sm=[0,0];for(let i=0;i<200;i++){const x=-20000+((i*7919)%400)*101.3,z=-15000+((i*104729)%400)*77.7,q=F([x,z]),e=0.05;[[X.SWELL_WARP,2],[X.CHOP_WARP,4]].forEach(([W,k],j)=>{const a=X.swellWarp(x,z,W);d=Math.max(d,Math.abs(a-q[k]));
      const gx=(X.swellWarp(x+e,z,W)-X.swellWarp(x-e,z,W))/(2*e),gz=(X.swellWarp(x,z+e,W)-X.swellWarp(x,z-e,W))/(2*e);dg=Math.max(dg,Math.abs(gx-q[k+1][0]),Math.abs(gz-q[k+1][1]));sm[j]=Math.max(sm[j],Math.hypot(gx,gz));});}
    ok(d<0.01&&dg<2e-3&&sm[0]<0.45&&sm[1]<0.45,'v11.375: the long and the short waves\' wander: the shaders\' is the physics\' to '+d.toExponential(1)+' m, its slope to '+dg.toExponential(1)+' ('+sm.map(v=>v.toFixed(2)).join(' and ')+' at most: no wave folds)');
    const top=(L,W,g)=>g*W.reduce((a,w)=>a+w.a,0);ok(top(46,X.SWELL_WARP,X.WARP_SET[0])<1&&top(8,X.CHOP_WARP,X.WARP_SET[1])<1&&X.WAVES.filter(w=>w.set).length===4&&Math.abs(X.WAVES.reduce((a,w)=>a+w.A*w.set,0))<=0.0501,'the sets: a train never turns over, and what one of a pair gives the other takes (to 5 cm)');
    const L=X.WAVES.filter(w=>w.L>=20&&w.L<100),rep=on=>{const f=(x,z)=>{const s=on?X.swellWarp(x,z,X.SWELL_WARP):0;let h=0;for(const w of L)h+=w.A*(1+w.set*X.WARP_SET[0]*s)*w.k*Math.cos((x*w.dx+z*w.dz+w.sw*s)*w.k+w.ph);return h;};
      const P=[];for(let i=0;i<14;i++)for(let j=0;j<14;j++)P.push([i*23,j*23]);const a=P.map(p=>f(p[0],p[1]));let m=0;for(let lx=-900;lx<=900;lx+=9)for(let lz=0;lz<=900;lz+=9){const r=Math.hypot(lx,lz);if(r<300||r>900)continue;let ab=0,aa=0,bb=0;for(let q=0;q<P.length;q++){const b=f(P[q][0]+lx,P[q][1]+lz);ab+=a[q]*b;aa+=a[q]*a[q];bb+=b*b;}m=Math.max(m,ab/Math.sqrt(aa*bb));}return m;},r0=rep(false),r1=rep(true);
    ok(r0>0.95&&r1<0.88,'the swell from the air does not tile: a 300 m patch found again within 900 m to '+r1.toFixed(2)+' (straight trains: '+r0.toFixed(2)+')');}
  // v11.375: a cloud's shape is the same from any height: what is read of it is by its distance (dL), not by the ray's step, which grows with the ray
  ok(X.VOL_GLSL.includes('float dL=max(d0,min(ts*')&&/vFarE=[^;]*,dL\);/.test(X.VOL_GLSL)&&!/vMidL=[^;]*\(dt\*/.test(X.VOL_GLSL)&&!/vDetL=[^;]*\(dt\*/.test(X.VOL_GLSL)&&X.VOL_GLSL.includes('if(fn<=0.0&&dt>1.3*dF&&!last){fn=ts-tc;t=tc;'),
    'v11.375: the clouds\' detail is read by the distance, whatever the step; a long step that lands in cloud goes back to the last clear sample');
  // v11.379: from high the deck is met: no step of the march longer than an n-th of the ray's stretch through it, and the ray low over the sea as it was
  ok(X.VOL_GLSL.includes('float dCap=max(d0,(t1-t0)*'+(1/X.VOL_HIGH.n).toFixed(4)+')')&&X.VOL_HIGH.n>=6&&X.VOL_HIGH.n<=X.VOL_DECK.n,'v11.379: '+X.VOL_HIGH.n+' steps at least through the deck, from any height');
  const wind=X.WAVES.filter(w=>w.L<20).length,cnt=(s,r)=>(s.match(r)||[]).length;
  ok(cnt(X.WAVE_GLSL,/sin\(\(dot\(pw,/g)===2*wind&&cnt(X.WAVE_GLSL,/sin\(dot\(p,/g)===2*(X.SEA_WARP.length+X.SWELL_WARP.length+X.CHOP_WARP.length)&&cnt(X.WAVE_GLSL,/sin\(\(dot\(p,/g)===2*(X.WAVES.length-wind)&&cnt(X.WAVE_PAIR_GLSL,/sin\(\(dot\(pw,/g)===wind&&cnt(X.WAVE_SLOPE_GLSL,/dot\(pw,/g)===wind&&X.WAVE_SLOPE_GLSL.includes('*pj.xy+'),
    'every sum reads the wind sea ('+wind+' waves) at the warped point and the swell at the point (the height and, since v11.316, the breaking on the crests); the slope turns by the warp');
  ok(X.RIP_GLSL.includes('swo=pw-ps;')&&X.CAU_GLSL.includes('swo=pw-ps;'),'the ripples and the caustics ride the warped wind sea, as the surface draws it');}
// v11.308 (the shadows' flicker): the light block's face normal (the shadow's standoff side, the caustic's and the clouds' facing) is the screen derivatives of
// a position. vFogPos is the world's, and 32-bit floats hold it to 4 mm at 46 km — coarser than the pixels near the eye, so the normal was noise there and the
// shadow's standoff flipped into the surface, a speckle that changed every frame (the person's settings, statics and ground on). vFogRel is the point from the
// camera in the world's axes: small near the eye, so it keeps its precision anywhere. Here the arithmetic: a face 1 mm across at 46 km, in floats, both ways.
{const L=N.lit,f=Math.fround,sub=(a,b)=>[f(a[0]-b[0]),f(a[1]-b[1]),f(a[2]-b[2])],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],un=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);};
  const C=[46393.3,412.7,-14051.6],n0=un([0.3,0.9,0.2]),t1=un(cr(n0,[0,0,1])),t2=cr(n0,t1),r0=[0.8,-1.9,1.3],at=(a,b)=>r0.map((x,i)=>x+a*0.001*t1[i]+b*0.001*t2[i]);
  const rel=[at(0,0),at(1,0),at(0,1)].map(v=>v.map(f)),wld=rel.map(v=>v.map((x,i)=>f(f(C[i])+x)));
  const nr=un(cr(sub(rel[1],rel[0]),sub(rel[2],rel[0]))),nw=un(cr(sub(wld[1],wld[0]),sub(wld[2],wld[0]))),d=v=>v[0]*n0[0]+v[1]*n0[1]+v[2]*n0[2];
  ok(d(nr)>0.999&&!(d(nw)>0.9),'a face 1 mm across, 2 m from the eye at (46393, −14051), in 32-bit floats: its normal from the camera-relative point is right (cos '+d(nr).toFixed(4)+'), from the world point it is not ('+(isFinite(d(nw))?d(nw).toFixed(2):'none')+')');
  ok(!!L.LIGHT_GLSL&&!/dFd[xy]\(vFogPos\)/.test(L.LIGHT_GLSL+L.LIGHT_CLD_POST)&&L.LIGHT_GLSL.includes('cross(dFdx(vFogRel),dFdy(vFogRel))')&&(!L.LIGHT_CLD_POST||L.LIGHT_CLD_POST.includes('cross(dFdx(vFogRel),dFdy(vFogRel))')),
    'the light block takes its face normal from vFogRel, the point from the camera, never from the world position (scene.js LIGHT_GLSL, LIGHT_CLD_POST)');
  ok(!L.FOGV||!/mvPosition/.test(L.FOGV)||L.FOGV.includes('vFogRel=uFogR*mvPosition.xyz;vFogPos=uFogC+vFogRel;'),'the fog\'s vertex chunk writes vFogRel, and vFogPos from it as before');}
// v11.344, the field (horizon.js FIELD; scene.js WOOD_FIELD): the crowns past the regions, made from the members' own lattices. Round m168's coast
// wood (test/places.js `wood`): each member's lattice is its mesh's vertices, point for point; a tile is the same made twice; every crown in its tile,
// on the horizon mesh's own triangle under it (from the mesh's vertices, not the lattice), as tall as the canopy there at most 1.05 of, sorted by its
// hash; kept at the cover's rate. The pack from 150 m over the wood holds every crown the shader stands within WOOD_FIELD.far (its hash under k at its
// own distance, past the hand-over's start), and still does after a move of under WOOD_FIELD.step without packing again; and with a view (a 90° by
// 50° one, its four sides as the frustum's), every crown the shader stands in it, then still after a turn of under WOOD_FIELD.turn, packing only that cone.
{const F=N.field,FL=F.WOOD_FIELD,H=F.HZ(),S=H.S,T=FL.tile,W=require('./places.js').wood;
  let lat=0,bad=0;const V=new Map(),VS=new Map(),KS=N.SH.HZ_SHORE.k,sn=new Set();for(const m of rn.land.children){const q=H.tops.find(t=>t.id===m.name),p=m.geometry.attributes.position.array,o=m.position;if(sn.has(p))continue;sn.add(p); /* v11.373: a member's tiles share one set of points; the shore's between the lattice's (VS) are not the field's */
    for(let k=0;k<p.length;k+=3){const I=Math.round((o.x+p[k]-H.x0)*KS/S),J=Math.round((o.z+p[k+2]-H.z0)*KS/S),i=I/KS,j=J/KS;VS.set(J*H.nx*KS+I,p[k+1]);if(I%KS||J%KS)continue;V.set(j*H.nx+i,p[k+1]);if(q&&q.lat){const L=q.lat,qq=(j-L.j0)*L.w+(i-L.i0);lat++;if(L.H[qq]!==p[k+1])bad++;}}}
  ok(lat>10000&&bad===0,`the members' lattices are their meshes' vertices: ${lat} points, ${bad} off`);
  const ti0=Math.floor((W[0]-H.x0)/(T*S)),tj0=Math.floor((W[1]-H.z0)/(T*S));let n=0,out=0,offY=0,offH=0,unsorted=0,same=true,kept=0,cand=0,wy=0,sh=0,sy=[];
  for(let tj=tj0-3;tj<=tj0+3;tj++)for(let ti=ti0-3;ti<=ti0+3;ti++){const t=F.fieldTile(ti,tj),t2=F.fieldTile(ti,tj);if(t.n!==t2.n||t.P.some((v,k)=>v!==t2.P[k])||t.Q.some((v,k)=>v!==t2.Q[k]))same=false;
    for(let s=0;s<t.n;s++){n++;const x=t.P[s*4],y=t.P[s*4+1],z=t.P[s*4+2],u=(x-H.x0)/S,v=(z-H.z0)/S,i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j;
      if(i<ti*T||i>=(ti+1)*T||j<tj*T||j>=(tj+1)*T)out++;if(s&&t.P[s*4+3]<t.P[s*4-1])unsorted++;
      const a=V.get(j*H.nx+i),b=V.get(j*H.nx+i+1),c=V.get((j+1)*H.nx+i),d=V.get((j+1)*H.nx+i+1);if([a,b,c,d].some(q=>q===undefined)){offY++;continue;}
      const ym=fu+fv<=1?a+fu*(b-a)+fv*(c-a):d+(1-fu)*(c-d)+(1-fv)*(b-d);wy=Math.max(wy,Math.abs(ym-y));{const U=u*KS,Y=v*KS,I=Math.floor(U),J=Math.floor(Y),g=(e,h)=>VS.get((J+h)*H.nx*KS+I+e),A=g(0,0),B=g(1,0),C=g(0,1),D=g(1,1),e=U-I,h=Y-J;if(![A,B,C,D].some(q=>q===undefined)){sh++;sy.push(Math.abs((e+h<=1?A+e*(B-A)+h*(C-A):D+(1-e)*(C-D)+(1-h)*(B-D))-y));}}if(Math.abs(ym-y)>0.05)offY++;if(!(t.Q[s*4]>=4*FL.hk[0]-1e-3))offH++;}}
  ok(n>2000&&same&&out===0&&unsorted===0&&offY===0&&offH===0,`${n} crowns in the 7×7 tiles round the wood, made the same twice: each in its tile (${out} out), on the horizon mesh's triangle under it (${offY} off; within ${wy.toFixed(3)} m), at least the shortest canopy's (${offH} under), sorted by the hash (${unsorted} out of order)`);
  sy.sort((a,b)=>a-b);ok(sh<0.1*n&&(!sh||sy[sh>>1]<3),`v11.373: ${sh} of them (${(100*sh/n).toFixed(1)}%) over a quad drawn fine at the shore, standing on the plain one: ${sh?sy[sh>>1].toFixed(1)+' m off its ground at the median, '+sy[Math.floor(sh*0.95)].toFixed(1)+' at the 95th of a hundred':'none'}`);
  {const k=Math.round(S/FL.sp);for(let tj=tj0-1;tj<=tj0+1;tj++)for(let ti=ti0-1;ti<=ti0+1;ti++)for(let j=tj*T;j<(tj+1)*T;j++)for(let i=ti*T;i<(ti+1)*T;i++){const m=H.tops.find(q=>q.lat&&i>=q.lat.i0&&j>=q.lat.j0&&i+1<q.lat.i0+q.lat.w&&j+1<q.lat.j0+q.lat.h);if(!m)continue;const L=m.lat,q=(j-L.j0)*L.w+(i-L.i0),c=[q,q+1,q+L.w,q+L.w+1];if(c.some(z=>isNaN(L.H[z])))continue;
      const cw=c.map(z=>L.W[z*4]),ch=c.map(z=>L.W[z*4+1]);if(Math.max(...cw)<0.02)continue;const bl=(v,u,w)=>(1-u)*(1-w)*v[0]+u*(1-w)*v[1]+(1-u)*w*v[2]+u*w*v[3];let e=0;for(let b=0;b<20;b++)for(let a=0;a<20;a++){const u=(a+0.5)/20,w=(b+0.5)/20;if(bl(ch,u,w)>=4)e+=bl(cw,u,w);}cand+=k*k*e/400;}
    for(let tj=tj0-1;tj<=tj0+1;tj++)for(let ti=ti0-1;ti<=ti0+1;ti++)kept+=F.fieldTile(ti,tj).n;}
  ok(cand>500&&Math.abs(kept/cand-1)<0.05,`kept at the cover's rate in the 3×3 tiles under the wood: ${kept} crowns against ${cand.toFixed(0)} from the cover (the bilinear cover where the canopy is 4 m or more)`);
  { /* v11.354 (the person, 18 Dec 2026: "I'd want the trees that are most distant to still read as the same plants as the nearer ones"): each crown
       the tree its place stands for, by the regions' own rule (woodPick: its form, its species' tint, its jitter, its form's shade), so the crowns in one
       lattice quad differ as the regions' trees do; to v11.353 every crown took its nearest corner's canopy colour, one hue to a corner */
    const forms=new Map(),hue=new Map(),cnt=new Map();let n=0,bad=0;
    for(let tj=tj0-3;tj<=tj0+3;tj++)for(let ti=ti0-3;ti<=ti0+3;ti++){const t=F.fieldTile(ti,tj);for(let s=0;s<t.n;s++){n++;const r=t.Q[s*4+1],g=t.Q[s*4+2],b=t.Q[s*4+3];if(!(r>0&&g>0&&b>0))bad++;
      const i=Math.floor((t.P[s*4]-H.x0)/S),j=Math.floor((t.P[s*4+2]-H.z0)/S),key=j*H.nx+i;if(!hue.has(key))hue.set(key,new Set());hue.get(key).add((r/g).toFixed(4));if(!cnt.has(key))cnt.set(key,0);cnt.set(key,cnt.get(key)+1);}}
    for(const m of H.tops){const L=m.lat;if(!L)continue;for(let q=0;q<L.w*L.h;q++)if(L.W[q*4]>0.3){const K=F.fieldPick(L.F,q*3,L.W[q*4+3],q,7);forms.set(K.form,(forms.get(K.form)||0)+1);}}
    let quads=0,many=0;for(const [k,v] of hue)if(cnt.get(k)>=6){quads++;if(v.size>4)many++;} /* a corner's colour gave a quad 4 hues at most */
    ok(n>2000&&bad===0&&many>quads*0.5&&forms.size>=3,`each field crown its own tree's colour: ${n} crowns, ${bad} unlit; in ${many} of ${quads} lattice quads with 6 crowns or more over 4 hues (a corner's colour each: 4 at most); the forms drawn over the members' wooded points ${[...forms].sort((a,b)=>a[0]-b[0]).map(([f,c])=>f+': '+c).join(', ')}`);}
  const cam=F.camera.position,dist=(x,y,z)=>Math.hypot(x-cam.x,y-cam.y,z-cam.z);
  const check=()=>{const P=F.FIELD.geo.attributes.aP.array,o=F.FIELD.mesh.position,have=new Map();for(let s=0;s<F.FIELD.n;s++){const h=P[s*4+3];if(!have.has(h))have.set(h,[]);have.get(h).push(P[s*4]+o.x,P[s*4+2]+o.z);}const has=(x,z,h)=>{const L=have.get(h);if(L)for(let q=0;q<L.length;q+=2)if(Math.abs(L[q]-x)<0.05&&Math.abs(L[q+1]-z)<0.05)return true;return false;};
    let want=0,miss=0;for(const t of F.FIELD.tiles.values())for(let s=0;s<t.n;s++){const x=t.P[s*4],y=t.P[s*4+1],z=t.P[s*4+2],hf=t.P[s*4+3],d=dist(x,y,z);if(d>FL.far||d<FL.end[0]||hf>=F.fieldShare(d))continue;want++;if(!has(x,z,hf))miss++;}return {want,miss,n:F.FIELD.n};};
  cam.set(W[0],V.get(Math.round((W[1]-H.z0)/S)*H.nx+Math.round((W[0]-H.x0)/S))+150,W[1]);F.fieldStep();const r0=check(),px=F.FIELD.px;
  cam.x+=FL.step*0.6;cam.z+=FL.step*0.6;F.fieldStep();const r1=check();
  ok(r0.want>1000&&r0.miss===0&&r1.miss===0&&F.FIELD.px===px&&r0.n<r0.want*1.6,`from 150 m over the wood the pack holds every crown the shader stands: ${r0.want} of them, ${r0.miss} missing, in ${r0.n} packed; after ${(FL.step*0.85).toFixed(0)} m without packing again, ${r1.want}, ${r1.miss} missing`);
  {const fr=F.frustum,had=fr.planes,dir=new (F.camera.position.constructor)(),gw=F.camera.getWorldDirection,view=(th)=>{const f=[Math.cos(th),0,Math.sin(th)],r=[-Math.sin(th),0,Math.cos(th)],a=Math.PI/4,b=25*Math.PI/180,mk=(n)=>({normal:{x:n[0],y:n[1],z:n[2]},constant:-(n[0]*cam.x+n[1]*cam.y+n[2]*cam.z)});
      fr.planes=[mk(f.map((v,i)=>v*Math.sin(a)-r[i]*Math.cos(a))),mk(f.map((v,i)=>v*Math.sin(a)+r[i]*Math.cos(a))),mk([f[0]*Math.sin(b),Math.cos(b),f[2]*Math.sin(b)]),mk([f[0]*Math.sin(b),-Math.cos(b),f[2]*Math.sin(b)])];dir.set(f[0],0,f[2]);};
    F.camera.getWorldDirection=v=>v.copy(dir);const inV=(x,y,z)=>fr.planes.every(p=>p.normal.x*x+p.normal.y*y+p.normal.z*z+p.constant>=-1);
    const checkV=()=>{const P=F.FIELD.geo.attributes.aP.array,o=F.FIELD.mesh.position,have=new Set();for(let s=0;s<F.FIELD.n;s++)have.add(P[s*4+3]);let want=0,miss=0;
      for(const t of F.FIELD.tiles.values())for(let s=0;s<t.n;s++){const x=t.P[s*4],y=t.P[s*4+1],z=t.P[s*4+2],hf=t.P[s*4+3],d=dist(x,y,z);if(d>FL.far||d<FL.end[0]||hf>=F.fieldShare(d)||!inV(x,y+t.Q[s*4],z))continue;want++;if(!have.has(hf))miss++;}return {want,miss,n:F.FIELD.n};};
    let th=0,bw=-1;for(let q=0;q<8;q++){view(q*Math.PI/4);const w=checkV().want;if(w>bw){bw=w;th=q*Math.PI/4;}} /* the way with the most wood in view */
    view(th);F.FIELD.dirty=true;F.fieldStep();const v0=checkV(),n0=F.FIELD.n,px=F.FIELD.px;view(th+FL.turn*0.95);F.fieldStep();const v1=checkV(),same=F.FIELD.px===px;view(th+FL.turn*1.1);F.fieldStep();const again=F.FIELD.n!==n0;
    fr.planes=had;F.camera.getWorldDirection=gw;
    ok(v0.want>2000&&v0.miss===0&&v1.miss===0&&same&&again&&n0<r0.n*0.7,`with a 90° view, every crown the shader stands in it packed: ${v0.want}, ${v0.miss} missing, in ${n0} packed (against ${r0.n} the whole way round); after a turn of ${(FL.turn*0.95).toFixed(2)} rad without packing again, ${v1.want}, ${v1.miss} missing; packed again past ${FL.turn} rad`);}}
{ /* v11.345: the crowns past the far plane take the sun by the far material's thin rule (scene.js FAR_THIN), as the main pass lights them to the hand-over; the land keeps its full n·l */
  const L=N.crownLight,thin='float sd=mix(max(dot(n,uFogS.xyz),0.0),max(-dot(n,uFogS.xyz),0.0),'+L.FAR_THIN.toFixed(2)+');',full='float sd=max(dot(n,uFogS.xyz),0.0);';
  ok(L.HZ_CROWN_MAT.fragmentShader.includes(thin)&&L.FIELD_MAT.fragmentShader.includes(thin)&&L.HZ_TERRAIN_MAT.fragmentShader.includes(full)&&!L.HZ_TERRAIN_MAT.fragmentShader.includes(thin),`the region crowns and the field past the far plane lit by the thin rule (${L.FAR_THIN} through), the land by its full n·l`);}
{ /* v11.350: the hand-overs to the horizon pass by distance from the eye, not by view depth, so they stay put on the land as the camera turns (to v11.349 the ground's fade and the crowns' hand-over moved across the land with a turn or a tilt: the person's line from the m168 headwall, 17 Dec 2026) */
  const L=N.crownLight,vs=L.HZ_CROWN_MAT.vertexShader,cm=L.crownMaterial.toString(),tm=L.TERRAIN_MAT.onBeforeCompile.toString();
  ok(vs.includes('if(ld<=mix(')&&!vs.includes('uHzF.xyz')&&cm.includes('uHzF.w>0.5&&ld>mix(')&&!cm.includes('uHzF.xyz')&&tm.includes('length(vFogRel)')&&!tm.includes('dot(vFogRel,uHzF.xyz)'),'the crowns\' hand-over (both passes) and the ground\'s fade by distance, not view depth');}
{ /* v11.353: a field crown's radius by the ground its place stands for, not its height (to v11.352 0.74 of it: where the trees are short, a quarter of
     the ground the regions' crowns cover left bare), and its ring's normal lifted (level, its flat top lit as a steep one's: 5–10% darker than the
     regions' crowns at a high sun) — the person's line where the field takes over, 17–18 Dec 2026 */
  const L=N.crownLight,FL=L.WOOD_FIELD,vs=L.FIELD_MAT.vertexShader,g=L.fieldGeo(4),n=g.attributes.normal.array,p=g.attributes.position.array;let ring=0,lifted=0;
  for(let i=0;i<p.length/3;i++)if(Math.abs(p[i*3+1])<0.5){ring++;if(Math.abs(n[i*3+1]-FL.lift)<1e-6&&FL.lift>0)lifted++;}
  ok(FL.rs>0&&FL.lift>0&&vs.includes(',r='+(FL.rs*FL.sp).toFixed(4)+'*min(inversesqrt(k),'+FL.wmax.toFixed(4)+')*s,')&&ring===3&&lifted===3,`a field crown ${(FL.rs*FL.sp).toFixed(1)} m in radius whatever its height (${FL.rs} of the ${FL.sp} m spacing), its ring's 3 normals rising ${FL.lift}: ${lifted} of ${ring} (the high tier; the low keeps v11.352's)`);}
console.log(fails?`horizon: ${fails} FAILED`:'horizon: ok');process.exit(fails?1:0);
