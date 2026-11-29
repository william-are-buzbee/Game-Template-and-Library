// test/gaps.js — what floats off its body (v11.250; per piece since v11.251, the seat: creatures_spec.js `seatParts`, CREATOR.md Ninth round).
// Every species built as the lab builds it (validate, compile with split, at rest: no anim), its meshes cut into their primitives (the triangles
// that share corners), and the primitives joined to the core through touching ones (a corner within 1% of the body's length of another's faces,
// or inside it — the crossings of a ray, odd). What is left is listed: each cluster of a part's primitives not joined to the body, its gap over
// the body's length. The rigs (arms, lines, tentacles) are left out: their skins are posed each frame. Its own arithmetic, not the seat's: a check
// on it. test/seat.js holds the roster to it; run alone it is a list.
//   node test/gaps.js           every cluster off by 1% of the body or more
//   GAP=0.005 node test/gaps.js another floor;  ONLY=crusher,flicker  just these;  SEAT=0 the build without the seat (v11.250's bodies)
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
function load(){
  const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
  let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
  js+='\nglobal.__gaps={SPECS,SPEC_BLANK,PARTS,compile,validate,paramsFor,SEAT};';
  const tmp=path.join(require('os').tmpdir(),'tethys_gaps_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
  const log=console.log,warn=console.warn;console.log=()=>{};console.warn=()=>{};
  require('./stub.js');require('./geo.js')(global.THREE);require(tmp);console.log=log;console.warn=warn;
  return global.__gaps;}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function ptTri(p,[a,b,c]){const ab=sub(b,a),ac=sub(c,a),ap=sub(p,a),d1=dot(ab,ap),d2=dot(ac,ap);if(d1<=0&&d2<=0)return dot(ap,ap);
  const bp=sub(p,b),d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return dot(bp,bp);
  const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){const v=d1/(d1-d3),q=sub(p,[a[0]+v*ab[0],a[1]+v*ab[1],a[2]+v*ab[2]]);return dot(q,q);}
  const cp=sub(p,c),d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return dot(cp,cp);
  const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){const w=d2/(d2-d6),q=sub(p,[a[0]+w*ac[0],a[1]+w*ac[1],a[2]+w*ac[2]]);return dot(q,q);}
  const va=d3*d6-d5*d4;if(va<=0&&(d4-d3)>=0&&(d5-d6)>=0){const w=(d4-d3)/((d4-d3)+(d5-d6)),bc=sub(c,b),q=sub(p,[b[0]+w*bc[0],b[1]+w*bc[1],b[2]+w*bc[2]]);return dot(q,q);}
  const den=1/(va+vb+vc),v=vb*den,w=vc*den,q=sub(p,[a[0]+ab[0]*v+ac[0]*w,a[1]+ab[1]*v+ac[1]*w,a[2]+ab[2]*v+ac[2]*w]);return dot(q,q);}
// a ray along a slanted direction (no seam lies along it), from the point and from a hair aside: inside when both cross an odd number of faces
function rayN(o,ts,d){let n=0;for(const [a,b,c] of ts){const e1=sub(b,a),e2=sub(c,a),p=cross(d,e2),det=dot(e1,p);if(Math.abs(det)<1e-12)continue;const inv=1/det,t0=sub(o,a),u=dot(t0,p)*inv;if(u<0||u>1)continue;const q=cross(t0,e1),v=dot(d,q)*inv;if(v<0||u+v>1)continue;if(dot(e2,q)*inv>0)n++;}return n;}
function inside(p,ts){return rayN(p,ts,[0.5773,0.5774,0.5775])%2===1&&rayN(p,ts,[-0.4472,0.7746,-0.4472])%2===1;}
// an object's place in the creature's frame, composed from its own and its parents' position, turn and scale up to the root (the stub keeps no
// matrixWorld; three keeps it only as it draws)
function place(o,root,THREE){const q=new THREE.Quaternion();let M=null;
  for(let p=o;p&&p!==root;p=p.parent){const r=p.quaternion,e=new THREE.Matrix4().compose(p.position,r.x===0&&r.y===0&&r.z===0&&r.w===1?q.setFromEuler(p.rotation):r,p.scale).elements.slice();
    if(!M){M=e;continue;}const c=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=e[k*4+i]*M[j*4+k];c[j*4+i]=s;}M=c;}
  return M||[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];}
function prims(objs,owner,THREE,root,only){const out=[];for(const r of objs)r.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position||!o.visible||(only&&o!==r))return; // only: the object itself (the body: since v11.252 the parts' meshes hang from it in the lab)
  const g=o.geometry,pa=g.attributes.position,ix=g.index,n=ix?ix.count:pa.count,E=place(o,root,THREE);const P=k=>{const x=pa.getX(k),y=pa.getY(k),z=pa.getZ(k);return[E[0]*x+E[4]*y+E[8]*z+E[12],E[1]*x+E[5]*y+E[9]*z+E[13],E[2]*x+E[6]*y+E[10]*z+E[14]];};
  const tris=[];for(let i=0;i+2<n;i+=3)tris.push([P(ix?ix.getX(i):i),P(ix?ix.getX(i+1):i+1),P(ix?ix.getX(i+2):i+2)]);
  const par=tris.map((_,i)=>i),f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;},key=p=>p.map(x=>Math.round(x*1e4)).join(','),seen=new Map();
  tris.forEach((t,i)=>{for(const p of t){const k=key(p);if(seen.has(k))par[f(i)]=f(seen.get(k));else seen.set(k,i);}});
  const grp=new Map();tris.forEach((t,i)=>{const r=f(i);if(!grp.has(r))grp.set(r,[]);grp.get(r).push(t);});
  for(const ts of grp.values()){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const t of ts)for(const p of t)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}out.push({ts,lo,hi,owner});}});return out;}
function dist(A,B){let best=Infinity;for(const [X1,Y1] of [[A,B],[B,A]])for(const t of X1.ts)for(const p of t){
  if(p[0]>=Y1.lo[0]&&p[0]<=Y1.hi[0]&&p[1]>=Y1.lo[1]&&p[1]<=Y1.hi[1]&&p[2]>=Y1.lo[2]&&p[2]<=Y1.hi[2]&&inside(p,Y1.ts))return 0;
  for(const u of Y1.ts){const d=ptTri(p,u);if(d<best)best=d;}}return Math.sqrt(best);}
const near=(A,B,e)=>!(A.lo[0]>B.hi[0]+e||B.lo[0]>A.hi[0]+e||A.lo[1]>B.hi[1]+e||B.lo[1]>A.hi[1]+e||A.lo[2]>B.hi[2]+e||B.lo[2]>A.hi[2]+e);
// spec → [{gap (over the body's length), part (index), n (primitives)}] for every cluster not joined to the body; and the body's length; and, per
// part, its primitives (n) and those wholly inside the core (sunk: unseen)
function measure(X,spec,EPS){
  const THREE=global.THREE,sp=X.validate(spec).spec,b=X.compile(sp,1,undefined,{split:true});
  if(b.rigs)for(const r of b.rigs)if(r.mesh)r.mesh.visible=false;
  const C=prims([b.body],-1,THREE,b.g,true);let z0=1e9,z1=-1e9;for(const c of C){z0=Math.min(z0,c.lo[2]);z1=Math.max(z1,c.hi[2]);}const L=z1-z0,eps=(EPS||0.01)*L,nc=C.length;
  b.built.forEach((r,i)=>{if(r&&r.meshes)C.push(...prims(r.meshes,i,THREE,b.g));});
  const on=C.map(c=>c.owner<0);for(let grew=true;grew;){grew=false;for(let i=0;i<C.length;i++){if(on[i])continue;for(let j=0;j<C.length;j++){if(!on[j]||!near(C[i],C[j],eps))continue;if(dist(C[i],C[j])<=eps){on[i]=true;grew=true;break;}}}}
  const off=C.map((c,i)=>i).filter(i=>!on[i]),par={},f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;};for(const i of off)par[i]=i;
  for(const i of off)for(const j of off)if(i<j&&C[i].owner===C[j].owner&&f(i)!==f(j)&&near(C[i],C[j],eps)&&dist(C[i],C[j])<=eps)par[f(i)]=f(j);
  const cl=new Map();for(const i of off){const r=f(i);if(!cl.has(r))cl.set(r,[]);cl.get(r).push(i);}
  const out=[];for(const m of cl.values()){let g=Infinity;for(const i of m)C.forEach((d,j)=>{if(on[j]&&near(C[i],d,g))g=Math.min(g,dist(C[i],d));});out.push({gap:g/L,part:C[m[0]].owner,n:m.length});}
  const core=C.slice(0,nc).flatMap(c=>c.ts),sunk={},cnt={};C.slice(nc).forEach(c=>{cnt[c.owner]=(cnt[c.owner]||0)+1;if(c.ts.every(t=>t.every(p=>inside(p,core))))sunk[c.owner]=(sunk[c.owner]||0)+1;});
  return {off:out,L:L,sunk:sunk,n:cnt,spec:sp};}
module.exports={load,measure};
if(require.main===module){
  const X=load();if(process.env.SEAT==='0')X.SEAT.on=false;
  const ONLY=process.env.ONLY?process.env.ONLY.split(','):null,FLOOR=+(process.env.GAP||0.01),rows=[];let n=0;
  for(const id in X.SPECS){if(ONLY&&ONLY.indexOf(id)<0)continue;const m=measure(X,X.SPECS[id]);n++;for(const o of m.off)if(o.gap>=FLOOR){const p=m.spec.parts[o.part];rows.push([o.gap,id,p.kind+':'+(p.style||''),o.n]);}}
  rows.sort((a,b)=>b[0]-a[0]);for(const r of rows)console.log((100*r[0]).toFixed(1)+'%  '+r[1]+'  '+r[2]+'  '+r[3]+' primitive'+(r[3]>1?'s':''));
  console.log(n+' species, '+rows.length+' clusters of primitives off the body by '+(100*FLOOR)+'% of its length or more'+(X.SEAT.on?'':' (without the seat)'));}
