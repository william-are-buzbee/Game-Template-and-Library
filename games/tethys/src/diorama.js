// diorama.js — the rock diorama (v11.270): the game at a named place with an orbit camera, for judging rock in its setting. `#dio` in the
// address (`#dio=fan`, `#dio=scarp`, `#dio=edge`, `#dio=terrace` to start at one) skips the menu: the body is put at the place and hidden, held there so the
// cells and the far layer stream round it, and the camera orbits it — the real terrain, the real fog and light, the real rock. The person,
// 2 Dec 2026: changing the rocks' shape "in a vacuum is going to lead to just, it looking odd 15 different ways"; the rock goes to kits
// judged here first (ROCK.md). Not part of the game: nothing reads DIO unless the address asks for it.
// Keys: 1–4 the places, drag to turn, the wheel to come nearer, r the rock on and off (the bare ground under it), b the rock's foot blended into the ground or not (v11.274), n noon or as it was, v the volume (v11.275, below: the ground and the rock as one surface), h the help.
const DIO={on:HASH_FLAGS.some(f=>f==='dio'||f.indexOf('dio=')===0),started:false,place:0,yaw:0,pitch:0.35,dist:80,drag:null,rock:true,noon:true,helpEl:null,
  // the scarp and the fan (the person's pick, 2 Dec 2026): the collapse's axis is world.js COLL.a 3.9 rad from ours; the headwall drops from −5 to
  // −85 between 325 and 400 m out along it, the fan lies beyond at −100 to −220 (sampled 2 Dec 2026). x, z the centre the camera turns round,
  // y its height over the ground there, yaw the bearing the camera looks from (0 from +z, the south), pitch above level, dist metres
  places:[
    {id:'scarp',what:'the scarp: the collapse\'s headwall from its foot',x:-312,z:-295,y:12,yaw:-2.33,pitch:0.12,dist:75},
    {id:'fan',what:'the fan: the slide\'s field of broken blocks and hummocks',x:-406,z:-385,y:8,yaw:-2.0,pitch:0.45,dist:95},
    {id:'edge',what:'the fan\'s edge, out toward the apron',x:-581,z:-550,y:6,yaw:-2.6,pitch:0.35,dist:85},
    // v11.273: a terrace's riser (world.js terrRise), the fifth step down on ours' south flank (−94 to −105), from the tread below
    {id:'terrace',what:'a terrace\'s riser: the sand apron, the rock band, the crest',x:0,z:872,y:4,yaw:0.35,pitch:0.22,dist:45}]};
{const f=HASH_FLAGS.find(f=>f.indexOf('dio=')===0);if(f){const k=DIO.places.findIndex(p=>p.id===f.slice(4));if(k>=0)DIO.place=k;}}
const DIO_T=new THREE.Vector3();
// dioPlace(k): the camera to place k, as the place says
function dioPlace(k){if(VOL.on||VOL.gen)volOff();const p=DIO.places[k];DIO.place=k;DIO.yaw=p.yaw;DIO.pitch=p.pitch;DIO.dist=p.dist;DIO_T.set(p.x,groundAt(p.x,p.z)+p.y,p.z);dioHelp();}
// dioStart(): once the boot is done, the body at the place and the cells round it, as menu.js choose() makes them — but in the mode 'dio', not
// play: no pointer lock (it wants a click), no save (a diorama is no game), no sound (an audio context wants a gesture), no hint
function dioStart(){DIO.started=true;const p=DIO.places[DIO.place];playerBody(CLADES[0],V3(p.x,sampleH(p.x,p.z)+p.y,p.z),0,0);cellsAround();mode='dio';menuEl.classList.add('gone');fxShow(false);
  dioPlace(DIO.place);dioRock(true);dioNoon(true);}
// dioFrame(dt) (main.js loop, after the camera's own): the body held at the place, unseen; the camera on its orbit round the centre
function dioFrame(dt){if(!DIO.on)return;if(!DIO.started){if(BOOT.done)dioStart();return;}if(mode!=='dio')return;
  const P=player;P.pos.copy(DIO_T);P.vel.set(0,0,0);if(P.g)P.g.visible=false;
  const cp=Math.cos(DIO.pitch);camera.position.set(DIO_T.x+Math.sin(DIO.yaw)*cp*DIO.dist,DIO_T.y+Math.sin(DIO.pitch)*DIO.dist,DIO_T.z+Math.cos(DIO.yaw)*cp*DIO.dist);
  const g=groundAt(camera.position.x,camera.position.z)+1.5;if(camera.position.y<g)camera.position.y=g; // never under the ground
  camera.up.set(0,1,0);camera.lookAt(DIO_T);if(DIO.noon)dioHold(0.25);volStep();}
// dioRock(on): every rock drawn or none — the boulders (MATROCKF), the structures (MATROCKB), the cliffs' ledges (MATROCK): the bare ground under them
function dioRock(on){DIO.rock=on;for(const m of [MATROCK,MATROCKF,MATROCKB])m.visible=on;dioHelp();}
// dioNoon(on): the light held at the local noon the rock is judged in (each frame the clock drifts a quarter hour past it, set back), or left to run
function dioNoon(on){DIO.noon=on;if(on)dioHold(0);dioHelp();}
function dioHold(tol){let d=((clockH+SOLAR_H0)%DAY_H+DAY_H)%DAY_H-DAY_H/2;if(Math.abs(d)<=tol)return;t=Math.max(0,t-d/CLOCK_RATE);clockH=t*CLOCK_RATE;TIDE=tideAt(clockH);hazeSnap=true;eyeSnap=true;}
function dioHelp(){if(!DIO.on)return;if(!DIO.helpEl){const e=document.createElement('div');e.id='dio-help';e.style.cssText='position:fixed;left:18px;bottom:16px;color:#cfe;font:12px Georgia,serif;letter-spacing:0.18em;text-transform:lowercase;opacity:0.8;pointer-events:none;text-shadow:0 0 4px #000;white-space:pre';document.body.appendChild(e);DIO.helpEl=e;}
  const p=DIO.places[DIO.place];DIO.helpEl.textContent=p.what+'\n1–4 the places · drag to turn · wheel nearer · r rock '+(DIO.rock?'on':'off')+' · b blend '+(GBU.value?'on':'off')+' · n '+(DIO.noon?'noon':'the clock')+' · v volume '+(VOL.gen?'building':VOL.on?'on ('+VOL.stat.tris+' triangles for '+VOL.stat.hidTris+', '+VOL.stat.ms+' ms)':'off')+' · h hide';}
canvas.addEventListener('mousedown',e=>{if(mode!=='dio')return;DIO.drag={x:e.clientX,y:e.clientY};});
addEventListener('mouseup',()=>{DIO.drag=null;});
addEventListener('mousemove',e=>{if(mode!=='dio'||!DIO.drag)return;DIO.yaw-=(e.clientX-DIO.drag.x)*0.005;DIO.pitch=clamp(DIO.pitch+(e.clientY-DIO.drag.y)*0.004,-0.3,1.4);DIO.drag={x:e.clientX,y:e.clientY};});
canvas.addEventListener('wheel',e=>{if(mode!=='dio')return;DIO.dist=clamp(DIO.dist*Math.exp(e.deltaY*0.001),8,400);},{passive:true});
addEventListener('keydown',e=>{if(mode!=='dio')return;const k=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(k>=0&&k<DIO.places.length)dioPlace(k);
  if(e.code==='KeyR')dioRock(!DIO.rock);if(e.code==='KeyB'){GBU.value=GBU.value?0:1;dioHelp();}if(e.code==='KeyN')dioNoon(!DIO.noon);if(e.code==='KeyH'&&DIO.helpEl)DIO.helpEl.style.display=DIO.helpEl.style.display==='none'?'':'none';
  if(e.code==='KeyV'){if(VOL.on||VOL.gen)volOff();else volOn();}});

// ---------- the volume (v11.275, an experiment; ROCK.md "The volume") ----------
// The person, 3 Dec 2026: "there ought to be some way for us to not be so stuck with the tools we have. A plane + elevation, and then objects to
// stick onto it" — where rock meets sand the line is "unnoticeable at best, blatant clipping at worst". Here the ground and the rock are one surface:
// a signed distance field — the ground's (y − the ground, over the slope's secant), each wall block and broken block a rounded box from its own
// matrix, a beach's boulder an ellipsoid, a rock structure its collision's lumps (a block's rounded boxes, the rest spheres) — the rocks joined by a plain min, the rocks and the ground by a smooth one
// (VOL.k m), so the sand banks up against a rock in a fillet instead of meeting it in a seam; meshed by surface nets on a VOL.vox lattice over the
// cell under the place. Its colour is the ground's (terrainColor) and the rock's by how much of each the smooth min took, a rock's upward faces under
// silt (VOL.silt). v builds it (in slices, VOL.budget ms a frame) and hides what it replaces — the cell's terrain, and the far layer's boulders, wall
// and rock structures centred in the cell; v again puts them back. Drawn only: the collision is the game's as it was. Inert without #dio.
const VOL={on:false,gen:null,mesh:null,k:1.2,vox:1,pad:2,bucket:4,budget:12,silt:0.55,kr:0.6,ao:0.45,bigs:true,ci:0,cj:0,hid:[],ims:[],stat:null}; // k: the smooth min's reach (m); vox: the lattice's step (m); pad: voxels of band past the ground and the rocks' tops; bucket: the rocks' grid over x, z (m); budget: ms a frame of building; silt: the most of the ground's colour a rock's upward face takes; kr: a rock's own reach over its least half-size (a boulder's fillet in proportion); ao: the most a crease darkens (the field read out along the normal at 0.6, 1.5 and 3 m: what the cell's terrain had as its cavity term, here for the rock's foot too); bigs: the rock structures as their lumps
const VOL_M=new THREE.Matrix4(),VOL_R=new THREE.Matrix4(),VOL_P=new THREE.Vector3(),VOL_Q=new THREE.Quaternion(),VOL_S=new THREE.Vector3(),VOL_HIT={w:0,q:/** @type {any} */(null)},
  VOL_E=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7]; // VOL_HIT: the last field's rock share and its nearest rock; VOL_E: a lattice cell's twelve edges, corner pairs (corner bit 1 x, 2 y, 4 z)
// volRock(rocks,e,t,k,rr,col): a rock from an instance matrix's elements e — t 0 a rounded box, 1 an ellipsoid; k its half-size over the matrix's
// scale; rr the box's corner radius (m); r the rotation's columns, so a point's own coordinates are three dot products
function volRock(rocks,e,t,k,rr,col){VOL_M.fromArray(e);VOL_M.decompose(VOL_P,VOL_Q,VOL_S);const r=VOL_R.makeRotationFromQuaternion(VOL_Q).elements,sx=Math.abs(VOL_S.x)*k,sy=Math.abs(VOL_S.y)*k,sz=Math.abs(VOL_S.z)*k;
  rocks.push({x:VOL_P.x,y:VOL_P.y,z:VOL_P.z,r:[r[0],r[1],r[2],r[4],r[5],r[6],r[8],r[9],r[10]],sx:sx,sy:sy,sz:sz,t:t,rr:Math.min(rr,0.45*Math.min(sx,sy,sz)),b:Math.hypot(sx,sy,sz),kq:Math.min(VOL.k,VOL.kr*Math.min(sx,sy,sz)),col:col});}
// volRockD(q,x,y,z): the distance from a point to rock q (an ellipsoid's is a bound: Quilez's k0·(k0−1)/k1)
function volRockD(q,x,y,z){const dx=x-q.x,dy=y-q.y,dz=z-q.z,R=q.r,lx=R[0]*dx+R[1]*dy+R[2]*dz,ly=R[3]*dx+R[4]*dy+R[5]*dz,lz=R[6]*dx+R[7]*dy+R[8]*dz;
  if(q.t===1){const k0=Math.hypot(lx/q.sx,ly/q.sy,lz/q.sz),k1=Math.hypot(lx/(q.sx*q.sx),ly/(q.sy*q.sy),lz/(q.sz*q.sz));return k1>1e-9?k0*(k0-1)/k1:-Math.min(q.sx,q.sy,q.sz);}
  const ax=Math.abs(lx)-(q.sx-q.rr),ay=Math.abs(ly)-(q.sy-q.rr),az=Math.abs(lz)-(q.sz-q.rr);return Math.hypot(Math.max(ax,0),Math.max(ay,0),Math.max(az,0))+Math.min(Math.max(ax,ay,az),0)-q.rr;}
// volField(L,x,y,z,dg,k): the field at a point whose ground distance is dg, over the rocks L near it — the rocks' min, smooth-min'd with the ground
// (h the ground's share; the reach the rock's own, kq: a small one's fillet small); VOL_HIT says the rock's share and which rock
function volField(L,x,y,z,dg,k){let dr=1e9,qq=null;for(let n=0;n<L.length;n++){const q=L[n],cx=x-q.x,cy=y-q.y,cz=z-q.z;if(Math.sqrt(cx*cx+cy*cy+cz*cz)-q.b>=dr)continue;const d=volRockD(q,x,y,z);if(d<dr){dr=d;qq=q;}}
  VOL_HIT.q=qq;if(!qq){VOL_HIT.w=0;return dg;}const kk=Math.min(k,qq.kq),h=clamp(0.5+0.5*(dr-dg)/kk,0,1);VOL_HIT.w=1-h;return dr+(dg-dr)*h-kk*h*(1-h);}
// volGeoCol(g): a geometry's mean vertex colour (kept a geometry)
const VOL_GC=new Map();
function volGeoCol(g){let c=VOL_GC.get(g);if(c)return c;const a=g.attributes.color?g.attributes.color.array:null;c=[1,1,1];if(a&&a.length){c=[0,0,0];for(let n=0;n<a.length;n+=3){c[0]+=a[n];c[1]+=a[n+1];c[2]+=a[n+2];}for(let k=0;k<3;k++)c[k]/=a.length/3;}VOL_GC.set(g,c);return c;}
// volBuild(ci,cj): the volume over cell (ci, cj), a generator — the rocks, the ground a lattice column at a time, the field in a band round the
// ground and the rocks (below it the ground's own distance stands: nothing there crosses), surface nets (a vertex a lattice cell the surface
// crosses, at its crossings' mean; a quad across every crossed lattice edge), normals from the field's gradient, the colours
function* volBuild(ci,cj){const T0=performance.now(),vx=VOL.vox,k=VOL.k,cx0=ci*CELL-HALF,cz0=cj*CELL-HALF,x0=cx0-vx,z0=cz0-vx,nx=Math.ceil((CELL+2*vx)/vx),nz=nx,NX=nx+1,NZ=nz+1,NC=NX*NZ,
    inC=(/** @type {ArrayLike<number>} */e)=>e[12]>=cx0&&e[12]<cx0+CELL&&e[14]>=cz0&&e[14]<cz0+CELL;
  const rocks=[];let nobig=0;
  for(const w of (yield* wallsGen(ci,cj)))if(inC(w.m.elements))volRock(rocks,w.m.elements,0,1,w.k===1?WALL.colR:0.35,w.col);
  for(const b of (yield* rocksGen(ci,cj)))if(inC(b.m.elements))volRock(rocks,b.m.elements,b.rd?1:0,b.rd?0.9:0.72,0.3,b.col); // the dodecahedron (radius 1, 0.8 in): a block of 0.72 rounded 0.3; a beach's round one an ellipsoid of 0.9
  if(VOL.bigs)for(const s of (yield* bigsGen(ci,cj))){if(!inC(s.m.elements)||(s.f.farMat&&s.f.farMat!==MATROCKB))continue;if(!s.f.lumps){nobig++;continue;}
    const gc=volGeoCol(s.f.geo),col=[s.col[0]*gc[0],s.col[1]*gc[1],s.col[2]*gc[2]]; // a structure's tint is over its kit's own colours
    for(const l of s.f.lumps){if(l.s)volRock(rocks,lumpMatrix(l,s.m),0,0.72,0.3,col);else{const p=new THREE.Vector3(l.x,l.y,l.z).applyMatrix4(s.m),r=l.r*s.rs;rocks.push({x:p.x,y:p.y,z:p.z,r:[1,0,0,0,1,0,0,0,1],sx:r,sy:r,sz:r,t:1,rr:0,b:r,kq:Math.min(VOL.k,VOL.kr*r),col:col});}}}
  yield;
  // the ground: a column a lattice point, its height and fields from sample(), its slope, its colour as the cell's terrain has it
  const H=new Float64Array(NC),SC=new Float32Array(NC),COL=new Float32Array(NC*3),FF=new Float32Array(NC*NF);let hMin=1e9,hMax=-1e9;
  for(let l=0;l<NZ;l++){for(let i=0;i<NX;i++){const c=l*NX+i;H[c]=sample(x0+i*vx,z0+l*vx,FF.subarray(c*NF,c*NF+NF)).h;}if(l%4===3)yield;}
  for(let l=0;l<NZ;l++){for(let i=0;i<NX;i++){const c=l*NX+i,a=Math.max(i-1,0),b=Math.min(i+1,NX-1),d=Math.max(l-1,0),e=Math.min(l+1,NZ-1),gx=(H[l*NX+b]-H[l*NX+a])/((b-a)*vx),gz=(H[e*NX+i]-H[d*NX+i])/((e-d)*vx),sl=Math.hypot(gx,gz);
    SC[c]=1/Math.sqrt(1+sl*sl);terrainColor(x0+i*vx,z0+l*vx,H[c],FF.subarray(c*NF,c*NF+NF),sl,COL,c);if(H[c]<hMin)hMin=H[c];if(H[c]>hMax)hMax=H[c];}if(l%16===15)yield;}
  // the rocks in buckets over x, z (each in every bucket its sphere and the blend's reach touch), each bucket's highest rock top
  const B=VOL.bucket,BN=Math.ceil((nx+1)*vx/B)+1,BK=/** @type {any[][]} */([]),BT=new Float32Array(BN*BN).fill(-1e9);for(let q=0;q<BN*BN;q++)BK.push([]);let rTop=-1e9;
  for(const q of rocks){const R=q.b+k,a0=Math.max(0,Math.floor((q.x-R-x0)/B)),a1=Math.min(BN-1,Math.floor((q.x+R-x0)/B)),b0=Math.max(0,Math.floor((q.z-R-z0)/B)),b1=Math.min(BN-1,Math.floor((q.z+R-z0)/B));
    for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++){BK[b*BN+a].push(q);BT[b*BN+a]=Math.max(BT[b*BN+a],q.y+q.b);}if(a0<=a1&&b0<=b1)rTop=Math.max(rTop,q.y+q.b);}
  const bkt=(/** @type {number} */x,/** @type {number} */z)=>BK[clamp(Math.floor((z-z0)/B),0,BN-1)*BN+clamp(Math.floor((x-x0)/B),0,BN-1)];
  // the band: a column's field is computed from under its lowest neighbour's ground to over its highest's and the rocks' tops, by VOL.pad
  const P=VOL.pad,y0=Math.floor(hMin)-(P+1)*vx,NY=Math.ceil((Math.max(hMax,rTop)+(P+1)*vx-y0)/vx)+1,LO=new Int32Array(NC),HI=new Int32Array(NC),OFF=new Int32Array(NC+1);
  for(let l=0;l<NZ;l++)for(let i=0;i<NX;i++){const c=l*NX+i;let lo=1e9,hi=-1e9;for(let d=Math.max(l-1,0);d<=Math.min(l+1,NZ-1);d++)for(let a=Math.max(i-1,0);a<=Math.min(i+1,NX-1);a++){lo=Math.min(lo,H[d*NX+a]);hi=Math.max(hi,H[d*NX+a]);}
    hi=Math.max(hi,BT[clamp(Math.floor(l*vx/B),0,BN-1)*BN+clamp(Math.floor(i*vx/B),0,BN-1)]);LO[c]=clamp(Math.floor((lo-y0)/vx)-P,0,NY-1);HI[c]=clamp(Math.ceil((hi-y0)/vx)+P,LO[c],NY-1);OFF[c+1]=OFF[c]+HI[c]-LO[c]+1;}
  const F=new Float32Array(OFF[NC]);let ev=0;
  for(let l=0;l<NZ;l++){for(let i=0;i<NX;i++){const c=l*NX+i,x=x0+i*vx,z=z0+l*vx,L=bkt(x,z),o=OFF[c]-LO[c];
    for(let j=LO[c];j<=HI[c];j++){const y=y0+j*vx,dg=(y-H[c])*SC[c];if(!L.length||dg<-2*vx){F[o+j]=dg;continue;}F[o+j]=volField(L,x,y,z,dg,k);ev++;}}if(l%8===7)yield;}
  const fv=(/** @type {number} */i,/** @type {number} */j,/** @type {number} */l)=>{const c=l*NX+i;return j<LO[c]||j>HI[c]?(y0+j*vx-H[c])*SC[c]:F[OFF[c]+j-LO[c]];};
  // surface nets: a lattice cell's band is its four columns' together
  const CL=new Int32Array(nx*nz),CH=new Int32Array(nx*nz),COF=new Int32Array(nx*nz+1);
  for(let l=0;l<nz;l++)for(let i=0;i<nx;i++){const cc=l*nx+i,c=l*NX+i;CL[cc]=Math.min(LO[c],LO[c+1],LO[c+NX],LO[c+NX+1]);CH[cc]=Math.min(NY-2,Math.max(HI[c],HI[c+1],HI[c+NX],HI[c+NX+1]));if(CH[cc]<CL[cc])CH[cc]=CL[cc]-1;COF[cc+1]=COF[cc]+CH[cc]-CL[cc]+1;}
  const CV=new Int32Array(COF[nx*nz]).fill(-1),pos=[],cv=new Float64Array(8);
  for(let l=0;l<nz;l++){for(let i=0;i<nx;i++){const cc=l*nx+i;for(let j=CL[cc];j<=CH[cc];j++){let m=0;for(let b=0;b<8;b++){const v=fv(i+(b&1),j+((b>>1)&1),l+((b>>2)&1));cv[b]=v;if(v<0)m|=1<<b;}if(m===0||m===255)continue;
      let sx=0,sy=0,sz=0,n=0;for(let e=0;e<24;e+=2){const a=VOL_E[e],b=VOL_E[e+1];if(((m>>a)&1)===((m>>b)&1))continue;const t=cv[a]/(cv[a]-cv[b]);sx+=(a&1)+t*((b&1)-(a&1));sy+=((a>>1)&1)+t*(((b>>1)&1)-((a>>1)&1));sz+=((a>>2)&1)+t*(((b>>2)&1)-((a>>2)&1));n++;}
      CV[COF[cc]+j-CL[cc]]=pos.length/3;pos.push((i+sx/n)*vx,y0+(j+sy/n)*vx,(l+sz/n)*vx);}}if(l%8===7)yield;}
  const vid=(/** @type {number} */i,/** @type {number} */j,/** @type {number} */l)=>{if(i<0||l<0||i>=nx||l>=nz)return -1;const cc=l*nx+i;return j<CL[cc]||j>CH[cc]?-1:CV[COF[cc]+j-CL[cc]];},idx=[];
  const quad=(/** @type {number} */a,/** @type {number} */b,/** @type {number} */c,/** @type {number} */d)=>{if(a<0||b<0||c<0||d<0)return;idx.push(a,b,c,a,c,d);};
  for(let l=0;l<nz;l++){for(let i=0;i<nx;i++){const cc=l*nx+i;for(let j=CL[cc];j<=CH[cc];j++){if(CV[COF[cc]+j-CL[cc]]<0)continue;const s0=fv(i,j,l)<0,v=CV[COF[cc]+j-CL[cc]];
      if(s0!==(fv(i+1,j,l)<0))quad(v,vid(i,j-1,l),vid(i,j-1,l-1),vid(i,j,l-1)); // the lattice edges from this cell's low corner: along x, y, z
      if(s0!==(fv(i,j+1,l)<0))quad(v,vid(i-1,j,l),vid(i-1,j,l-1),vid(i,j,l-1));
      if(s0!==(fv(i,j,l+1)<0))quad(v,vid(i-1,j,l),vid(i-1,j-1,l),vid(i,j-1,l));}}if(l%16===15)yield;}
  // a vertex's normal (the field's gradient: the ground between the columns bilinear) and colour (the ground's, the nearest rock's by its share)
  const NV=pos.length/3,PA=new Float32Array(pos),NA=new Float32Array(NV*3),CA=new Float32Array(NV*3),gH=(/** @type {number} */x,/** @type {number} */z)=>{const u=clamp((x-x0)/vx,0,NX-1.001),w=clamp((z-z0)/vx,0,NZ-1.001),i=Math.floor(u),l=Math.floor(w),fu=u-i,fw=w-l,c=l*NX+i;
      return {h:(H[c]*(1-fu)+H[c+1]*fu)*(1-fw)+(H[c+NX]*(1-fu)+H[c+NX+1]*fu)*fw,s:(SC[c]*(1-fu)+SC[c+1]*fu)*(1-fw)+(SC[c+NX]*(1-fu)+SC[c+NX+1]*fu)*fw,c:c,fu:fu,fw:fw};},
    fAt=(/** @type {number} */x,/** @type {number} */y,/** @type {number} */z)=>{const g=gH(x,z),L=bkt(x,z),dg=(y-g.h)*g.s;if(!L.length){VOL_HIT.w=0;VOL_HIT.q=null;return dg;}return volField(L,x,y,z,dg,k);};
  const eps=0.5*vx;
  for(let v=0;v<NV;v++){const x=x0+PA[v*3],y=PA[v*3+1],z=z0+PA[v*3+2];let gx=fAt(x+eps,y,z)-fAt(x-eps,y,z),gy=fAt(x,y+eps,z)-fAt(x,y-eps,z),gz=fAt(x,y,z+eps)-fAt(x,y,z-eps);const gl=Math.hypot(gx,gy,gz)||1;gx/=gl;gy/=gl;gz/=gl;NA[v*3]=gx;NA[v*3+1]=gy;NA[v*3+2]=gz;
    let ao=0;for(let m=0;m<3;m++){const dd=[0.6,1.5,3][m];ao+=Math.max(0,dd-fAt(x+gx*dd,y+gy*dd,z+gz*dd))/dd/(1<<m);}ao=1-VOL.ao*Math.min(1,ao/1.75);
    fAt(x,y,z);const g=gH(x,z),c=g.c,w00=(1-g.fu)*(1-g.fw),w10=g.fu*(1-g.fw),w01=(1-g.fu)*g.fw,w11=g.fu*g.fw,q=VOL_HIT.q,s=q?smooth(0.15,0.85,VOL_HIT.w):0;
    for(let ch=0;ch<3;ch++){const gr=COL[c*3+ch]*w00+COL[(c+1)*3+ch]*w10+COL[(c+NX)*3+ch]*w01+COL[(c+NX+1)*3+ch]*w11,rk=q?lerp(q.col[ch]*ROCK_COL[ch]/0.31,gr,VOL.silt*smooth(0.55,0.95,gy)):gr;CA[v*3+ch]=lerp(gr,rk,s)*ao;}
    if(v%4096===4095)yield;}
  for(let t=0;t<idx.length;t+=3){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3,ux=PA[b]-PA[a],uy=PA[b+1]-PA[a+1],uz=PA[b+2]-PA[a+2],wx=PA[c]-PA[a],wy=PA[c+1]-PA[a+1],wz=PA[c+2]-PA[a+2]; // each triangle turned to face out of the rock and the ground
    const fx=uy*wz-uz*wy,fy=uz*wx-ux*wz,fz=ux*wy-uy*wx;if(fx*(NA[a]+NA[b]+NA[c])+fy*(NA[a+1]+NA[b+1]+NA[c+1])+fz*(NA[a+2]+NA[b+2]+NA[c+2])<0){const s=idx[t+1];idx[t+1]=idx[t+2];idx[t+2]=s;}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(PA,3));geo.setAttribute('normal',new THREE.BufferAttribute(NA,3));geo.setAttribute('color',new THREE.BufferAttribute(CA,3));
  geo.setIndex(new THREE.BufferAttribute(NV>65535?new Uint32Array(idx):new Uint16Array(idx),1));geo.computeBoundingSphere();
  const mesh=shadowCaster(new THREE.Mesh(geo,TERRAIN_MAT),TERRAIN_MAT);mesh.position.set(x0,0,z0);
  return {mesh:mesh,ms:Math.round(performance.now()-T0),tris:idx.length/3,verts:NV,rocks:rocks.length,nobig:nobig,evals:ev,band:OFF[NC],lattice:NX*NY*NZ};}
// volOn(): the volume over the cell under the place, built over the next frames (volStep)
function volOn(){if(VOL.gen||VOL.on)return;VOL.ci=Math.floor((DIO_T.x+HALF)/CELL);VOL.cj=Math.floor((DIO_T.z+HALF)/CELL);VOL.gen=volBuild(VOL.ci,VOL.cj);dioHelp();}
// volOff(): the volume gone, everything it hid back as it was
function volOff(){VOL.gen=null;if(VOL.mesh){scene.remove(VOL.mesh);VOL.mesh.geometry.dispose();VOL.mesh=null;}for(const o of VOL.hid)o.visible=true;VOL.hid=[];
  for(const s of VOL.ims){s.im.instanceMatrix.array.set(s.a);s.im.instanceMatrix.needsUpdate=true;}VOL.ims=[];VOL.on=false;dioHelp();}
// volHide(): the cell's terrain hidden, and every far boulder, wall piece and rock structure centred in the cell zeroed (its matrices kept to put
// back); the triangles they drew
function volHide(){const cx0=VOL.ci*CELL-HALF,cz0=VOL.cj*CELL-HALF,ch=chunks.get(ckey(VOL.ci,VOL.cj));let tris=0;const tr=(/** @type {import('three').BufferGeometry} */g)=>(g.index?g.index.count:g.attributes.position.count)/3;
  if(ch&&ch.terrain){ch.terrain.visible=false;VOL.hid.push(ch.terrain);tris+=tr(ch.terrain.geometry);}
  for(const reg of farList)for(const o of reg.group.children){const im=/** @type {import('three').InstancedMesh} */(o);if(!im.isInstancedMesh||(im.material!==MATROCKF&&im.material!==MATROCKB))continue;
    const a=/** @type {Float32Array} */(im.instanceMatrix.array),ox=reg.group.position.x,oz=reg.group.position.z;let n=0,keep=null;
    for(let q=0;q<im.count;q++){const x=a[q*16+12]+ox,z=a[q*16+14]+oz;if(x<cx0||x>=cx0+CELL||z<cz0||z>=cz0+CELL)continue;if(!keep)keep=Float32Array.from(a);for(let e=0;e<16;e++)a[q*16+e]=0;n++;}
    if(keep){VOL.ims.push({im:im,a:keep});im.instanceMatrix.needsUpdate=true;tris+=n*tr(im.geometry);}}
  return tris;}
// volStep() (dioFrame): the build's slices, VOL.budget ms a frame; at its end the mesh in, what it replaces out, and what each cost
function volStep(){if(!VOL.gen)return;const t0=performance.now();let r;do r=VOL.gen.next();while(!r.done&&performance.now()-t0<VOL.budget);if(!r.done)return;
  const R=r.value;VOL.gen=null;VOL.mesh=R.mesh;scene.add(R.mesh);const hid=volHide();VOL.stat={ms:R.ms,tris:R.tris,verts:R.verts,rocks:R.rocks,nobig:R.nobig,evals:R.evals,band:R.band,lattice:R.lattice,hidTris:hid};VOL.on=true;dioHelp();}
