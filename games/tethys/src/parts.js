// parts.js — geometry kit: primitives, merge-with-vertex-colors, arm rings, LOD baking
const G={
  box:(w,h,d)=>new THREE.BoxGeometry(w,h,d),
  sph:(r,w,h)=>new THREE.SphereGeometry(r,geoLk(w||6,3),geoLk(h||5,2)),
  cyl:(rt,rb,h,s,open)=>new THREE.CylinderGeometry(rt,rb,h,geoLk(s||8,3),1,!!open),
  cone:(r,h,s)=>new THREE.ConeGeometry(r,h,geoLk(s||6,3)),
  plane:(w,h)=>new THREE.PlaneGeometry(w,h),
  // A lathe's winding follows the profile's order: a profile written from the top down turns the surface inside out, and the
  // mesh vanishes under backface culling (v11.34.1: the finback's tail stem, FIN_TPROF, written nose-to-tip). Reverse a descending
  // profile here — the geometry is identical, only the normals (and so the countershading) come out right. Callers read the array
  // they passed (profR, nose, tail), so the copy stays local.
  lathe:(pts,s)=>{if(pts.length>1&&pts[pts.length-1][1]<pts[0][1])pts=pts.slice().reverse();return new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),geoLk(s||8,3));},
  // The spine's lathe (v11.246, CREATOR.md "Sixth round"): a profile whose rings may be ellipses off the axis — [r, z, y, h], y the ring's centre and h
  // its half-height, both in the world's y once the part is turned by HPI as every body lathe is (the lathe's local z is the world's −y). A profile
  // with neither on any ring is G.lathe itself, so a body nobody bent or squashed is the very geometry it was. The triangles are r128's
  // LatheGeometry's, in its order and winding, unindexed: a ring bent off the axis moves its facets and never retiles them.
  loft:(pts,s)=>{if(!pts.some(p=>(p[2]||0)!==0||(p.length>3&&p[3]!==p[0])))return G.lathe(pts,s);if(pts.length>1&&pts[pts.length-1][1]<pts[0][1])pts=pts.slice().reverse();
    s=geoLk(s||8,3);const n=pts.length,V=[],P=[];for(let i=0;i<=s;i++){const ph=i*(1/s)*Math.PI*2,sn=Math.sin(ph),cs=Math.cos(ph);for(const p of pts){const h=p.length>3?p[3]:p[0];V.push([p[0]*sn,p[1],h*cs-(p[2]||0)]);}}
    const t=(a,b,c)=>P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(let i=0;i<s;i++)for(let j=0;j<n-1;j++){const a=V[i*n+j],b=V[(i+1)*n+j],c=V[(i+1)*n+j+1],d=V[i*n+j+1];t(a,b,d);t(b,c,d);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));return g;},
  // The spine's ellipsoid (v11.246): G.sph(r,w,h) with its vertices moved by knots along its local z — K [{u,kw,kh,dy,dz}] ascending in u, u the
  // vertex's z over r (−1 the tail, 1 the nose); kw and kh scale it across, dy and dz move it, in the body's metres (the part scales the sphere by
  // sy and sz after, so they go in over those). Every knot 1, 1, 0, 0 moves nothing: the creature's body is G.sph's to the bit (a core without
  // knots never calls this)
  ellK:(r,w,h,K,sy,sz)=>{const g=new THREE.SphereGeometry(r,geoLk(w||6,3),geoLk(h||5,2)),a=/** @type {Float32Array} */(g.attributes.position.array); // r128's sphere: a Float32Array, written in place
    for(let i=0;i<a.length;i+=3){const u=a[i+2]/r;a[i]*=knotV(K,u,'kw');a[i+1]=a[i+1]*knotV(K,u,'kh')+knotV(K,u,'dy')/sy;a[i+2]+=knotV(K,u,'dz')/sz;}return g;},
  // the inside of a hollow (v11.478): from a ring p ([r, along, y, h], as G.loft's) back to a point d behind it, its faces turned in and forward — a
  // throat; two: its outside as well, a cup, shut from every side. Named, so the seat takes it with the open solid it shuts (creatures_spec.js seatRun)
  pit:(p,d,s,two)=>{s=geoLk(s||8,3);const g=new THREE.BufferGeometry(),P=[],h=p.length>3?p[3]:p[0],y=p[2]||0;for(let i=0;i<s;i++){const a=i*(1/s)*Math.PI*2,b=(i+1)*(1/s)*Math.PI*2,A=[p[0]*Math.sin(a),p[1],h*Math.cos(a)-y],B=[p[0]*Math.sin(b),p[1],h*Math.cos(b)-y],C=[0,p[1]-d,-y];
    P.push(C[0],C[1],C[2],A[0],A[1],A[2],B[0],B[1],B[2]);if(two)P.push(C[0],C[1],C[2],B[0],B[1],B[2],A[0],A[1],A[2]);}g.name='pit';g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));return g;},
  // an eye, r wide, looking along y (v11.480; EYE_FORM): what each face is goes with it, for eyeTint
  eye:(r,f)=>{const F=EYE_FORM[f],s=geoLk(F.n,3),g=new THREE.BufferGeometry(),P=[],K=[],at=(k,i)=>{const a=i/s*Math.PI*2,q=F.p[k];return [q[0]*r*Math.sin(a),q[1]*r,q[0]*r*Math.cos(a)];};
    for(let k=0;k<F.k.length;k++)for(let i=0;i<s;i++){const a=at(k,i),b=at(k,i+1),c=at(k+1,i+1),d=at(k+1,i);P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);K.push(F.k[k]);if(F.p[k+1][0]>0){P.push(a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2]);K.push(F.k[k]);}}
    g.name='eye';g.userData={k:K,r:r,cap:f==='cap',lens:null};g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));return g;},
  // a skin over rings of points given outright (v11.506), for what has no round section: the cups' waved rims, an arm flat on its inner face. S: a function that makes the rings ([[x,y,z]…], all
  // of one length, asked for only when the skin is made: not on a replay of the tape). o: a, b its first and last ring closed; flip: seen from inside; open: not joined round; tone(i,j): what the
  // part's colour is multiplied by on the faces between corners i and i+1 of rings j and j+1 — a number, three, or 0 for no face there; ak, bk: the ends'. Each four corners split by the shorter way across
  skin:(S,o)=>{o=o||{};S=S();const V=[],K=[],m=S[0].length,c=[0,0,0];let n=0;for(const s of S)for(const p of s){for(let k=0;k<3;k++)c[k]+=p[k];n++;}for(let k=0;k<3;k++)c[k]/=n;
    const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    const tri=(a,b,d,k)=>{if(k===0)return;const x=crs(sub(b,a),sub(d,a));if(Math.hypot(x[0],x[1],x[2])<1e-9)return;V.push(a,b,d);K.push(k);};
    for(let j=0;j<S.length-1;j++)for(let i=0;i<(o.open?m-1:m);i++){const a=S[j][i],b=S[j][(i+1)%m],d=S[j+1][(i+1)%m],e=S[j+1][i],k=o.tone?o.tone(i,j):1;if(far(a,d)<=far(b,e)){tri(a,b,d,k);tri(a,d,e,k);}else{tri(a,b,e,k);tri(b,d,e,k);}}
    if(o.a)for(let i=1;i<m-1;i++)tri(S[0][0],S[0][i+1],S[0][i],o.ak||1);if(o.b){const s=S[S.length-1];for(let i=1;i<m-1;i++)tri(s[0],s[i],s[i+1],o.bk||1);}
    let v=0;for(let i=0;i<V.length;i+=3){const x=crs(sub(V[i],c),sub(V[i+1],c)),d=sub(V[i+2],c);v+=x[0]*d[0]+x[1]*d[1]+x[2]*d[2];} // wound to face out from its middle
    const f=(v<0)!==!!o.flip,P=[],C=[];for(let i=0;i<V.length;i+=3){const k=K[i/3];for(const p of f?[V[i],V[i+2],V[i+1]]:[V[i],V[i+1],V[i+2]]){P.push(p[0],p[1],p[2]);if(Array.isArray(k))C.push(k[0],k[1],k[2]);else C.push(k,k,k);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;},
  // faces given outright, each corner in a colour of its own (v11.NNN, plated.js): make() gives {p, c}, asked for only when it is made, as skin's rings; base: the part's colour, which merge multiplies them by
  faces:(make,base)=>{const B=make(),C=B.c,g=new THREE.BufferGeometry();for(let i=0;i<C.length;i++)C[i]/=Math.max(1e-3,base[i%3]);g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;},
  // a quad a-b-c-d (each [x,y,z]) seen from both sides: four triangles, no index (the webs and the tail fans)
  quad:(a,b,c,d)=>{const g=new THREE.BufferGeometry(),P=[];const tri=(p,q,r)=>P.push(p[0],p[1],p[2],q[0],q[1],q[2],r[0],r[1],r[2]);tri(a,b,c);tri(a,c,d);tri(c,b,a);tri(d,c,a);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));return g;}
};
// Knots [{u, ...}] ascending in u (v11.246, the spine): key k at u, piecewise linear, the end segments carried on past the ends — so two knots at u 0
// and 1 are lerp(a, b, u) to the bit for any u, which is what lets a body's old linear taper (a trunk's w0 → w1) be its spine without moving a vertex
function knotV(K,u,k){let i=1;while(i<K.length-1&&u>K[i].u)i++;const a=K[i-1],b=K[i];return lerp(a[k],b[k],(u-a.u)/(b.u-a.u));}
// ---------- the build's tape (v11.149, the creature performance pass) ----------
// A kind's body is the same every time it is built: its spec, its scale and its palette (a coat class is a palette) decide every vertex. To
// v11.148 every spawn built it whole all the same — every primitive, every merge — and spawn() then threw the meshes' geometry away for the
// kind's shared copy (creatures_ai.js KIND_GEO): two thirds of a cell's generation where the animals are many (69 a cell on the forest's shelf).
// creatures_ai.js buildKind now records a kind's first build — every merge()'s output, in order (GEO_TAPE.play false) — and replays it on the
// next (play true): merge hands back its recorded output, and the primitives and the parts' transforms it would have read are not made
// (LAZY_G, part's m null). The builders themselves still run, so everything that is a creature's own — its rigs (skinned per frame), its
// anim's clocks and closures, the arms' random phases — is built for it as before. Nothing in a creature's build reads a primitive or a part's
// transform but merge (every G call is a part's geometry: test/bench_creatures.js proves the bodies the same to the bit, built and posed).
// A replay whose merges do not match the recording throws, and buildKind builds whole instead.
/** the build tape (v11.149): a class of its own (v11.200), so one shape no other object shares — as two literals ({play, list, i} and {play, list}) its `list` read in merge was thrown out of optimised code 125 times in 300 frames */
class GeoTape{constructor(play,list){this.play=play;this.list=list;this.i=0;}}
/** @type {GeoTape|null} */
let GEO_TAPE=null;
const LAZY_G={lazy:true,dispose(){}};
// The light copies' tessellation (v11.241, grow.js plodVariants): while GEO_LK is under 1 a primitive's sides and segments are that share of what it was
// asked for (at least m) — the plant's builder runs as ever, the same random draws in the same order, so the copy is the same plant with fewer facets.
// 1 everywhere else: every count as asked.
let GEO_LK=1;
function geoLk(n,m){return GEO_LK===1?n:Math.max(m,Math.round(n*GEO_LK));}
for(const k in G){const f=G[k];G[k]=function(){return GEO_TAPE!==null&&GEO_TAPE.play?LAZY_G:f.apply(null,arguments);};} // a primitive while a tape plays: not made
// A part is a geometry plus a transform and a color (optionally a belly color for countershading).
function part(g,x,y,z,c,o){
  if(GEO_TAPE!==null&&GEO_TAPE.play)return {g:g,m:null,c:c,c2:(o&&o.c2)||null,k2:null}; // v11.149: replaying, merge reads neither
  o=o||{};const r=o.r||[0,0,0],s=o.s||[1,1,1];
  const q=o.dir?new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),o.dir.clone().normalize()):new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0],r[1],r[2],o.order||'XYZ'));
  const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(s[0],s[1],s[2]));
  return {g:g,m:m,c:c,c2:o.c2||null,k2:o.k2||null}; // k2 (v11.505): how far up, by the way a face looks (its normal's y), the under colour c2 gives way to c; else -0.45 to 0.45, a side half of each
}
// Bake parts into one flat-shaded, vertex-colored geometry. Countershading blends by face normal. A geometry that carries
// its own `color` attribute (flora.js rockGeo: a shade per facet) has it multiplied into the part's colour.
function merge(parts){
  const T=GEO_TAPE;if(T!==null&&T.play){const r=T.list[T.i++];if(!r||r.n!==parts.length)throw new Error('the build tape: merge '+(T.i-1)+' does not match its recording');for(const p of parts)p.g.dispose(); // v11.149: the recorded output (fresh arrays: a caller may write into them, helix does)
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(r.pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(r.nor,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(r.col,3));return geo;}
  // v11.200: the vertices counted first and written into the typed arrays the geometry keeps (to v11.199 pushed onto growing arrays, then copied
  // by Float32BufferAttribute: the same 32-bit values, without the garbage), and the tape's copy taken from them, not read back through
  // geo.attributes — a read V8 threw out of optimised code 129 times in 400 frames (the attributes' shapes vary with every geometry)
  const GS=[];let L=0;for(const p of parts){const g=p.g.index?p.g.toNonIndexed():p.g;g.applyMatrix4(p.m);g.computeVertexNormals();GS.push(g);L+=g.attributes.position.array.length;}
  const pos=new Float32Array(L),nor=new Float32Array(L),col=new Float32Array(L);let o=0;
  for(let q=0;q<parts.length;q++){const p=parts[q],g=GS[q];
    const pa=g.attributes.position.array,na=g.attributes.normal.array,ga=g.attributes.color?g.attributes.color.array:null;
    const top=p.c,bot=p.c2||p.c,k0=p.k2?p.k2[0]:-0.45,k1=p.k2?p.k2[1]:0.45;
    for(let i=0;i<pa.length;i+=3){
      pos[o+i]=pa[i];pos[o+i+1]=pa[i+1];pos[o+i+2]=pa[i+2];nor[o+i]=na[i];nor[o+i+1]=na[i+1];nor[o+i+2]=na[i+2];
      let r,gg,b;
      if(bot===top){r=top[0];gg=top[1];b=top[2];}
      else{const k=smooth(k0,k1,na[i+1]);r=lerp(bot[0],top[0],k);gg=lerp(bot[1],top[1],k);b=lerp(bot[2],top[2],k);}
      if(ga){r*=ga[i];gg*=ga[i+1];b*=ga[i+2];}
      col[o+i]=r;col[o+i+1]=gg;col[o+i+2]=b;
    }
    o+=pa.length;if(g!==p.g)g.dispose();p.g.dispose();
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); // Float32BufferAttribute, as every other geometry's: one class through three's
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));   // per-draw code (a plain BufferAttribute here made renderFrame ×1.16–1.24 at the forest)
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  if(T!==null)T.list.push({n:parts.length,pos:pos.slice(),nor:nor.slice(),col:col.slice()}); // v11.149: recording — a copy, before any caller writes into it
  return geo;
}
// ---------- the eye (v11.480): one for every animal ----------
// The person, 31 December 2026, on a mock-up of it: "Yes that works because black makes more sense evolutionarily and makes them less immediately
// empathetic." And before: "Animal eyes should not have white sclera"; "the bug eyes feel like they're from earth. A more serious tone for the
// animals is in." So an eye is black, a low lens in a shallow socket in the skin, nothing round it paler than the skin: no ball, no iris, no
// pupil, no lobe that carries it forward. It is hard to read, which is the point: where an animal looks is where its head is turned.
// Eight places made eyes to v11.478, each its own balls; all of them call eye() or stalkEye() now. An eye is put down where its builder means it,
// looking the way it means, and is set into the skin there afterwards (creatures_spec.js eyesIn), which is also where its lip gets the skin's colour.
const EYE_C=[0.018,0.018,0.022]; // every coat's `eye`
const EYES={
  max:0.145, // m: the widest any eye is built, to its lip (29 cm across): a giant squid's are 27 and an ichthyosaur's were 25, and nothing that sees by lenses gains by more. The roster's own are less, so that the largest of a kind (VARIETY) keeps under it too
  big:0.05, // m: from here up a lens has a second ring of faces and a socket wall, and an animal's chief eyes at any size; under it a dark dish
  glint:[0.07,0.08,0.085], // the one face of a big eye's lens that looks most upward: the light on it, wet. The rest is the coat's `eye`
  lip:0.72,wall:0.34 // the skin's colour on the lip, and on the wall of the socket inside it
};
// its outline from the skin in: [out, up] in radii, and what each ring of faces between two of them is (0 the lip, 1 the socket's wall, 2 the lens)
const EYE_FORM={big:{p:[[1.32,-0.55],[1,0.13],[0.87,0.01],[0.5,0.1],[0,0.13]],k:[0,1,2,2],n:7},dish:{p:[[1.3,-0.5],[1,0.1],[0,0.05]],k:[0,2],n:5},bead:{p:[[1.2,-0.3],[0,0.35]],k:[2],n:4},cap:{p:[[1,-0.15],[0.94,0.38],[0.55,0.72],[0,0.82]],k:[2,2,2],n:5}};
const EYE_W=[1,1,1]; // an eye's colours are its geometry's own
// an eye at (x,y,z) that looks along (dx,dy,dz), r its radius in the body's units. o: ctx (the scale and the coat); f: 'big', a chief one, or 'cap', a stalk's end
function eye(P,o,x,y,z,dx,dy,dz,r,f){const R=Math.min(r,EYES.max/o.s),p=part(G.eye(R,f||(R*o.s>=EYES.big?'big':'dish')),x,y,z,EYE_W,{dir:V3(dx,dy,dz)});if(p.m)eyeTint(p,palk(o.pal,'top','mantle','flesh')||EYE_W,o.pal.eye);P.push(p);}
// an eye's faces coloured: the lip as the skin round it, the lens dark, its one wet face the one that looks most up and forward
function eyeTint(p,skin,lens){const g=p.g,U=g.userData,a=g.attributes.position.array,n=a.length/9,C=new Float32Array(a.length),e=p.m.elements;let top=-1,best=-Infinity;if(lens||!U.lens)U.lens=lens||EYE_C;
  for(let i=0;i<n;i++){if(U.k[i]!==2||n<20)continue;const o=i*9,ux=a[o+3]-a[o],uy=a[o+4]-a[o+1],uz=a[o+5]-a[o+2],vx=a[o+6]-a[o],vy=a[o+7]-a[o+1],vz=a[o+8]-a[o+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,q=((e[1]*nx+e[5]*ny+e[9]*nz)+0.35*(e[2]*nx+e[6]*ny+e[10]*nz))/(Math.hypot(nx,ny,nz)||1);if(q>best+1e-6){best=q;top=i;}}
  for(let i=0;i<n;i++){const k=U.k[i],c=k===2?(i===top?EYES.glint:U.lens):skin,m=k===2?1:k===1?EYES.wall:EYES.lip;for(let j=0;j<9;j+=3){C[i*9+j]=c[0]*m;C[i*9+j+1]=c[1]*m;C[i*9+j+2]=c[2]*m;}}
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));}
// A helical band over a merged geometry: vertices between zA and zB coloured c1 or c2 by a stripe that winds `turns` times along
// the length (the ortho's shell: bands as a screw, not rings). Returns the geometry, for a part with a white colour.
function helix(geo,c1,c2,zA,zB,turns){
  const pa=geo.attributes.position.array,ca=geo.attributes.color.array;
  for(let i=0;i<pa.length;i+=3){const x=pa[i],y=pa[i+1],z=pa[i+2];if(z<zA||z>zB)continue;const u=(Math.atan2(y,x)/TAU+(z-zA)/(zB-zA)*turns)%1,b=((u+1)%1)<0.5;const c=b?c1:c2;ca[i]=c[0];ca[i+1]=c[1];ca[i+2]=c[2];}
  return geo;
}
// A stalked eye (PLANET: hingeshells): a stalk from (x,y,z) along dir (a Vector3, any length), len long and rs thick, its end the eye, re wide
function stalkEye(P,o,x,y,z,dir,len,rs,re,cs){const d=dir.clone().normalize();P.push(part(G.cyl(rs,rs*1.15,len,5),x+d.x*len/2,y+d.y*len/2,z+d.z*len/2,cs,{dir:d}));eye(P,o,x+d.x*len,y+d.y*len,z+d.z*len,d.x,d.y,d.z,re,'cap');}
// n arms on a ring, each a chain of segs tapering boxes. The chains are simulated by physics.js (simChain) and skinned into
// ONE mesh for the whole ring (a rig): the arms bend, lag, collide and wrap for real. Each frame the creature's anim sets
// the swim pose with ringPose (the chains' rest), then stepRigs moves them. o: flat (ring around y, arms radial along the
// floor: the lurker), down (ring around y, hanging: the jelly), y0 (ring height for flat/down), z0 (where the arms start
// along their axis), phase, taper (0.76), h (box height over width), c2, mat, ks/damp/cosMax (spring, drag, joint limit),
// r (collision radius over width, 0.6), web ({c, spread}: the arms webbed together, the pall), plan (CLADES, the ring
// differentiated: an entry per arm {phi: its angle, len/w: multipliers on len and w, sp: a spread offset in the pose} — the
// 2-4-2 ring of the ringmouths; an arm without an entry is as before; v11.261, the arms as pieces: an entry's own segs, curve and ws —
// each segment's width, root first — where it has them). phi: for a ring (kind 0) 0 is the top, positive toward
// -x; for a flat ring (kind 1) 0 is forward (+z), positive toward +x.
function armRing(parent,n,z,ringR,len,w,col,segs,curve,o){
  o=o||{};const taper=o.taper!==undefined?o.taper:0.76,chains=[],segd=[];
  for(let i=0;i<n;i++){
    const pl=(o.plan&&o.plan[i])||{},sg=pl.segs>=1?Math.round(pl.segs):segs,dz=len*(pl.len||1)/sg;
    const phi=pl.phi!==undefined?pl.phi:i/n*TAU+(o.phase!==undefined?o.phase:Math.PI/n);
    const up=o.flat?[0,1,0]:o.down?[Math.cos(phi),0,Math.sin(phi)]:[-Math.sin(phi),Math.cos(phi),0];
    const c=makeChain(sg,1,up[0],up[1],up[2],o);c.phi=phi;c.ph=SIMR()*TAU;c.z=z+(pl.z||0);c.ringR=ringR*(pl.R||1);c.curve=pl.curve!==undefined?pl.curve:curve||0;c.z0=o.z0||0;c.y0=o.y0||0;c.kind=o.flat?1:o.down?2:0;c.dz=dz;c.i=i;c.sp0=pl.sp||0;c.curl=pl.curl||0;c.pin=!!pl.pin;
    const wa=k=>pl.ws&&isFinite(pl.ws[k])?pl.ws[k]:w*(pl.w||1)*Math.pow(taper,k),nh=o.flatIn?(pl.hooks===undefined?o.flatIn.hooks:pl.hooks):0; // flatIn (v11.NNN): the arms with muscle on them (creatures_builders.js armPiece)
    let ww=w*(pl.w||1);for(let k=0;k<sg;k++){const wk=pl.ws&&isFinite(pl.ws[k])?pl.ws[k]:ww,sp=o.seg?o.seg(wk,wa(k+1),dz,k):o.flatIn?armPiece(o.flatIn.pal,pl.bone&&o.flatIn.pal.shell||col,wk,wa(k+1),dz,o.h||1,k===0,k===sg-1,Array.from({length:nh},(_,q)=>[lerp(0.53,0.9,(q+0.5)/nh)*sg-k,q%2?1:-1]).filter(q=>q[0]>=0&&q[0]<1),o.flatIn.far,pl.hand||0):[part(G.box(wk,wk*(o.h||1),dz*1.06),0,0,dz/2,col,{c2:o.c2})];
      // web: a quad between this arm and the mid-angle to each neighbour, at the arms' radial distance in the pose o.web.spread
      // (the arm's frame: y radial, x tangential); the halves of neighbouring arms meet in that pose and shear a little off it
      if(o.web){const wc=Math.cos(o.web.spread),ws=Math.sin(o.web.spread),hc=Math.sin(Math.PI/n),d0=(ringR+c.curve*dz*k)*wc+(c.z0+k*dz)*ws,d1=(ringR+c.curve*dz*(k+1))*wc+(c.z0+(k+1)*dz)*ws;sp.push(part(G.quad([-d0*hc,0,0],[d0*hc,0,0],[d1*hc,0,dz],[-d1*hc,0,dz]),0,0,0,o.web.c));}
      segd.push({parts:sp,chain:c,k:k});c.rl[k]=dz;c.rr[k]=wk*(o.r||0.6);ww*=taper;}
    chains.push(c);
  }
  const rig=makeRig(segd,o.mat||MAT,chains);rig.solid=!o.soft;
  ringPose(rig,0.3,0,0,0);rigRest(rig);parent.add(rig.mesh);
  return rig;
}
// A swim clock for a builder's anim: the beat's phase, advanced each call by the frequency f0 + f1*spd over the time since
// the last call, so a change of speed changes the beat's rate and never its phase. Every anim used to write t*f(spd),
// which is a rate only while the speed holds: d/dt of t*f is f + t*f'*dspd/dt, so a minute into a session any change of
// speed — a key, a turn, the lerp settling — spun the beat by hundreds of rad/s (the tail a blur, the arms flung about the
// rest pose they chase). First call: t*f, so the menu, the bestiary and the preview PNGs start where they did. dt is capped at
// 0.1 s: a creature back from far LOD steps its phase a little, not by minutes. Two anims that shared t*f (a tail and its
// fins) share one clock and take ph and ph*0.8.
function swimClock(f0,f1){let ph=0,lt=-1;return (t,spd)=>{const f=f0+f1*(spd||0);ph=lt<0?t*f:ph+f*clamp(t-lt,0,0.1);lt=t;return ph;};}
// A first-order ease in wall time for a pose that would otherwise switch (the jet pose): value(t, target) relaxes to the
// target at `rate` per second, so an arm ring closes over a few frames rather than snapping and flinging the chains.
function easer(rate){let v=0,lt=-1;return (t,target)=>{if(lt<0)v=target;else v+=(target-v)*(1-Math.exp(-rate*clamp(t-lt,0,0.1)));lt=t;return v;};}
// The swim pose of a ring: every arm swung by -(spread + amp*sin(tf + phase + i*0.9)) about its pivot (out of the body
// for spread > 0), flat rings also swept sideways by sw*sin. Writes the chains' rest points in the creature's frame.
function ringPose(rig,spread,amp,tf,sw){
  for(const c of rig.chains){
    const th=-(spread+(c.sp0||0)+amp*Math.sin(tf+c.ph+c.i*0.9)),ct=Math.cos(th),st=Math.sin(th),cp=Math.cos(c.phi),sp=Math.sin(c.phi),R=c.restL;
    if(c.curl||c.pin){ringCurl(c,R,ct,st,cp,sp,(sw||0)*Math.sin(tf*0.5+c.ph),rig.zoff||0);continue;} // an arm of its own bend (v11.261): the walk below; none, the closed forms as ever
    if(c.kind===0){for(let k=0;k<=c.n;k++){const y0=c.ringR+c.curve*c.dz*k,z0=c.z0+k*c.dz,y1=y0*ct-z0*st,z1=y0*st+z0*ct;R[k*3]=-y1*sp;R[k*3+1]=y1*cp;R[k*3+2]=z1+c.z+(rig.zoff||0);}}
    else if(c.kind===1){const ps=(sw||0)*Math.sin(tf*0.5+c.ph),cs=Math.cos(ps),ss=Math.sin(ps);
      for(let k=0;k<=c.n;k++){const zz=c.z0+k*c.dz,x=zz*ss,y=-zz*cs*st,z=zz*cs*ct;R[k*3]=x*cp+z*sp;R[k*3+1]=y+c.y0;R[k*3+2]=-x*sp+z*cp;}}
    else{for(let k=0;k<=c.n;k++){const L=k*c.dz;R[k*3]=cp*c.ringR+st*L*cp;R[k*3+1]=c.y0-ct*L;R[k*3+2]=sp*c.ringR+st*L*sp;}}
  }
}
// An arm bent along its length (v11.261, the arms as pieces; the person: "if it curves or not"): each segment turned by curl × (k + ½)/n from
// the last, toward the ring's axis (a ring) or down toward the floor (a flat ring) — positive curls in, as a grasp — then the pose's spread as
// ringPose turns the straight arm. A hanging ring (kind 2) is not bent.
function ringCurl(c,R,ct,st,cp,sp,ps,zoff){
  const r0=c.pin&&c.kind===0?c.ringR:0;let u=c.kind===0?c.ringR-r0:0,v=c.z0;const n=c.n; // pin (v11.NNN): the arm swings about its own root, not the ring's middle
  for(let k=0;k<=n;k++){
    if(c.kind===0){const y1=u*ct-v*st+r0,z1=u*st+v*ct;R[k*3]=-y1*sp;R[k*3+1]=y1*cp;R[k*3+2]=z1+c.z+zoff;}
    else if(c.kind===1){const cs=Math.cos(ps),ss=Math.sin(ps),x=v*ss,y=-v*cs*st+u*ct,z=v*cs*ct+u*st;R[k*3]=x*cp+z*sp;R[k*3+1]=y+c.y0;R[k*3+2]=-x*sp+z*cp;}
    else{const L=k*c.dz;R[k*3]=cp*c.ringR+st*L*cp;R[k*3+1]=c.y0-ct*L;R[k*3+2]=sp*c.ringR+st*L*sp;}
    if(k<n){const f=c.curl*(k+0.5)/n,cf=Math.cos(f),sf=Math.sin(f),a=c.kind===0?c.curve*c.dz:0,b=c.dz;u+=a*cf-b*sf;v+=a*sf+b*cf;}
  }
}
// The arms of a flyer that are not its wings (v11.378), in the air and stood on the ground: the two long grasp arms held together ahead, a slight bend in them as a heron's neck, straight
// for a dive; the two short keel arms folded back under the body, put down and forward to land and to stand on. f: the flight's state (flight.js flyState). In the yz plane each segment
// has its angle (0 ahead, −π/2 down), and the arm goes in to its own line x. No joint turns more than the chains allow (cosMax).
const FARM={g:[-0.22,-0.02,0.12,0.2],gd:[-0.1,0.02,0.04,0.04],gl:[-0.75,-0.3,0.25,0.6],k:[-2.35,-2.95,-3.15,-3.1],kl:[-1.15,-1.45,-1.2,-0.75],ks:[-1.45,-1.5,-1.35,-0.6]};
function flyArms(rig,f,t){
  const k=clamp(f.k,0,1),lg=clamp(f.legs||0,0,1),s=clamp(f.stand||0,0,1),lo=clamp(f.loose||0,0,1);
  for(const c of rig.chains){const R=c.restL,n=c.n,cp=Math.cos(c.phi),sp=Math.sin(c.phi),keel=cp>-0.75,sx=sp>0?-1:1,L=c.dz,wk=keel?Math.sin((f.walk||0)+(sx>0?Math.PI/2:-Math.PI/2)):0;
    let x=-sp*c.ringR,y=cp*c.ringR,z=c.z+c.z0;R[0]=x;R[1]=y;R[2]=z;
    for(let i=0;i<n;i++){const q=Math.min(3,Math.floor((i+0.5)/n*4));let a=keel?lerp(lerp(FARM.k[q],FARM.kl[q],lg),FARM.ks[q]+0.35*wk,s):lerp(lerp(lerp(FARM.g[q],FARM.gd[q],k),FARM.gl[q],Math.max(lg*0.7,0)),FARM.g[q],s);
      a+=(0.03+0.5*lo)*Math.sin(t*(1.6+7*lo)-i*0.9+c.ph);const tx=keel?sx*lerp(0.05,0.17,Math.max(lg,s)):sx*lerp(0.022,0.09,lg),dx=clamp((tx-x)*0.6,-0.6*L,0.6*L),h=Math.sqrt(L*L-dx*dx);
      x+=dx;y+=Math.sin(a)*h;z+=Math.cos(a)*h;R[i*3+3]=x;R[i*3+4]=y;R[i*3+5]=z;}}
  rig.hold=1;} // held: it goes with the body, as a ring closed on the jet does
// A tail behind a head (the eel): n segments of length L running -z from the origin. Over what the head has turned (physics.js bodyBend: each joint's own yaw and pitch, c.bend) lies the swim: a wave of the body's heading that
// runs from the neck to the tail and grows on the way, an eel's. To v11.489 each joint added its own sine to the one before, and the sum had a part all of them shared: the whole length swung about the head, 3 m a side at the
// tail for 9 m of eel, with the wave lost in it (test/bend.js). The chain adds lag, contact and the bend limit.
const TAIL_W={neck:0.5,tail:1.75}; // the heading's swing at the neck and at the tail, of `a`; the head itself (the first length) looks where it is going
function tailPose(c,L,a,tf,kph){
  const R=c.restL,B=c.bend,n=c.n;let x=0,y=0,z=0,Y=0,T=0;R[0]=0;R[1]=0;R[2]=0;
  for(let k=0;k<n;k++){if(B){Y+=B[k*2];T+=B[k*2+1];}const S=Y+(k?a*(TAIL_W.neck+(TAIL_W.tail-TAIL_W.neck)*k/n)*Math.sin(tf-k*kph):0),h=L*Math.cos(T);x-=h*Math.sin(S);y-=L*Math.sin(T);z-=h*Math.cos(S);R[(k+1)*3]=x;R[(k+1)*3+1]=y;R[(k+1)*3+2]=z;}
}
// Lines hung from a ring (the sailers' fishing lines, `down` chains): rest points that start straight down from the ring and stream
// along (lx,lz) — the way the water moves past the animal — more the deeper they go, so a line in a current is a curve, not a rod.
// lean: how far a line leans per unit of that flow (m of lean per m/s, at the tip); wobble: a slow sway by chain and time.
function linePose(rig,lx,lz,lean,tf){
  const fl=Math.hypot(lx,lz),ux=fl>1e-6?lx/fl:0,uz=fl>1e-6?lz/fl:0,a=Math.min(1.35,fl*lean);
  for(const c of rig.chains){const R=c.restL,cp=Math.cos(c.phi),sp=Math.sin(c.phi);let x=cp*c.ringR,y=c.y0,z=sp*c.ringR;R[0]=x;R[1]=y;R[2]=z;
    for(let k=0;k<c.n;k++){const q=Math.pow((k+1)/c.n,0.7),th=a*q+0.06*Math.sin(tf*0.4+c.ph+k*0.5),st=Math.sin(th),ct=Math.cos(th),L=c.dz;
      x+=ux*st*L;z+=uz*st*L;y-=ct*L;R[(k+1)*3]=x;R[(k+1)*3+1]=y;R[(k+1)*3+2]=z;}}
}
// A trunk in front of a head (the hose's proboscis): n segments of length L running +z from the origin, curling down by
// `curl` per segment (negative: up) with a slow wobble, and a sideways wander `yaw` per segment. Rest points for the chain.
// (v11.33: trunkPose, a proboscis pose for a chain, is gone — no spec ever used it; the hose's appendage is a rig posed by ringPose.)
// Flatten an animated creature group into one static mesh per material, in the group's local frame.
// Used as the far LOD: one draw call instead of thirty. Transparent parts (jelly bells) are skipped.
function bakeLOD(g,glass){ // glass (v11.505): a see-through body's parts too, in their own material (a schooler's: the flicker, which was drawn part by part however far off, three or four draws a fish)
  g.updateMatrixWorld(true);
  const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();
  const groups=new Map(),v=new THREE.Vector3(),m=new THREE.Matrix4(),nm=new THREE.Matrix3();
  g.traverse(o=>{
    if(!o.isMesh||!o.geometry.attributes.color||(o.material.transparent&&!(glass&&o.material===MATT)))return;
    m.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(m);const G0=o.userData.far?o.userData.far():o.geometry; // far: a body's own plainer skin for far off (longback.js)
    let acc=groups.get(o.material);if(!acc){acc={pos:[],nor:[],col:[]};groups.set(o.material,acc);}
    const pa=G0.attributes.position,na=G0.attributes.normal,ca=G0.attributes.color;
    for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(m);acc.pos.push(v.x,v.y,v.z);v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();acc.nor.push(v.x,v.y,v.z);acc.col.push(ca.getX(i),ca.getY(i),ca.getZ(i));}
  });
  const out=[];
  groups.forEach((acc,mat)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(acc.pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(acc.nor,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(acc.col,3));const mesh=new THREE.Mesh(geo,mat);mesh.visible=false;out.push(mesh);});
  return out;
}
