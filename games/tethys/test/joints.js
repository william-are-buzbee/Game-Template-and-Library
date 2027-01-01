// test/joints.js — every part belongs to a body (v11.478; creatures_spec.js the seat, CREATOR.md Ninth round). The person, December 2026: "find the ones with
// nonsensical geometry- the little blue guys with shells have legs attached to nothing, the arrow has nonsense geometry". test/gaps.js looks at a body as
// the lab builds it, at rest, its rigs (arms, lines, tentacles) left out: the rasp's six arms stood 29 cm off a body of 62 and nothing said so. Here every
// species is built as the game builds it (the second build, off the tape), rigs and all, and looked at still, swimming, striking and jetting, in the poses
// its own hooks give it; and so are its individuals (every proportion set, the old), its young, and the player's own bodies: the blanks, the presets of
// v11.308, the wasted, children with every number moved within its band, and arms put down where there is no body. Its own arithmetic, not the seat's.
//   1. no piece (the triangles that share corners) stands off the rest by more than 1% of the body's length or 3 cm, whichever is less — at its largest individual's size;
//   2. an arm is held at its root: its first segment meets something that is not an arm;
//   3. no hull is open: from 26 sides, the nearest face is a back face (not drawn: the water behind shows through) over no more than OPEN of what is seen;
//   4. what lives on the floor stands on it: its lowest point is the def's `clear` under its origin, within FOOT.
//   node test/joints.js             ONLY=rasp,arrow node test/joints.js   V=1: every case's worst   PART=kinds|kin|own|hull|foot
const fs=require('fs'),path=require('path'),ROOT=process.env.JROOT||path.join(__dirname,'..');
const GAP=0.01,CM=0.03,OPEN=0.01,FOOT=0.03;
const SUNK={stone:0.6,trap:0.35}; // sits in the ground on purpose: how far its lowest point may be under it, m
function load(){
  const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
  let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
  js+='\nglobal.__jt={PAL,DEFS,SPECS,SPEC_BLANK,PARTS,CORES,ROSTER,VARIETY,BREED,compile,validate,derive,buildKind,juvDef,varKind,variantSpec,variantDef,gauntClade,flyState,rigRest,paramsFor,regParam,mulberry,hashStr,bodyClear};';
  const tmp=path.join(require('os').tmpdir(),'tethys_joints_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
  const log=console.log,warn=console.warn;process.env.PICK='0';console.log=()=>{};console.warn=()=>{};
  require('./stub.js');require('./geo.js')(global.THREE);require(tmp);fs.unlinkSync(tmp);console.log=log;console.warn=warn;return global.__jt;}
// ---------- the pieces of a built body ----------
function matOf(o){if(o.matrixAutoUpdate===false)return o.matrix.elements; // a side's legs, sheared (legSwing)
  const q=new THREE.Quaternion(),e=o.rotation;if(e.x||e.y||e.z)q.setFromEuler(e);else q.copy(o.quaternion);return new THREE.Matrix4().compose(o.position,q,o.scale).elements;}
function mul(a,b){const c=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)c[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];return c;}
const ID=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function meshes(g){const out=[],walk=(o,m)=>{if(o.visible===false)return;const e=o===g?ID:mul(m,matOf(o));if(o.isMesh&&o.geometry&&o.geometry.attributes.position)out.push({o:o,e:e});for(const c of o.children)walk(c,e);};walk(g,ID);return out;}
// each mesh cut once into its pieces (a rig's segment is cut in its own frame, so two boxes that meet in a pose stay two)
function cut(b){const rigOf=new Map();for(const r of b.rigs||[])rigOf.set(r.mesh,r); // a chain body (the eel) is the body, not an arm
  const P=[];
  for(const {o} of meshes(b.g)){const a=o.geometry.attributes.position.array,r=rigOf.get(o),L=r?r.lo:a,n=a.length/9,par=new Int32Array(n),ids=new Map(),vid=new Int32Array(n*3),f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;};let nv=0;const at=[];
    for(let i=0;i<n;i++)par[i]=i;
    for(let i=0;i<n*3;i++){const k=(r?r.sg[i]:0)+':'+Math.round(L[i*3]*1e5)+','+Math.round(L[i*3+1]*1e5)+','+Math.round(L[i*3+2]*1e5);let q=ids.get(k);if(q===undefined){q=nv++;ids.set(k,q);at.push([i,i/3|0]);}else par[f(i/3|0)]=f(at[q][1]);vid[i]=q;}
    const G=new Map();for(let i=0;i<n;i++){const c=f(i);if(!G.has(c))G.set(c,[]);G.get(c).push(i);}
    const root=new Set();if(r)for(const c of r.chains)root.add(c.base);
    for(const ts of G.values()){const loc=new Map(),src=[],T=new Int32Array(ts.length*3);ts.forEach((t,q)=>{for(let k=0;k<3;k++){const v=vid[t*3+k];let w=loc.get(v);if(w===undefined){w=src.length;loc.set(v,w);src.push(at[v][0]);}T[q*3+k]=w;}});
      const flat=ts.length<=2;P.push({o:o,rig:r&&o!==b.body?r:null,root:!!r&&o!==b.body&&root.has(r.sg[ts[0]*3])&&!flat,src:src,T:T,V:new Float64Array(src.length*3),lo:[0,0,0],hi:[0,0,0]});}}
  return P;}
function place(b,P,s){const E=new Map();for(const m of meshes(b.g))E.set(m.o,m.e);
  for(const p of P){const e=E.get(p.o),a=p.o.geometry.attributes.position.array;p.on=!!e;if(!e)continue;for(let k=0;k<3;k++){p.lo[k]=1e9;p.hi[k]=-1e9;}
    for(let i=0;i<p.src.length;i++){const j=p.src[i]*3,x=a[j],y=a[j+1],z=a[j+2];for(let k=0;k<3;k++){const v=(e[k]*x+e[4+k]*y+e[8+k]*z+e[12+k])*s;p.V[i*3+k]=v;if(v<p.lo[k])p.lo[k]=v;if(v>p.hi[k])p.hi[k]=v;}}
    p.d=(p.hi[0]-p.lo[0])*(p.hi[1]-p.lo[1])*(p.hi[2]-p.lo[2])+(p.hi[2]-p.lo[2])*1e-6;}}
// ---------- how far apart two of them are ----------
function ptTri(V,i,W,T,t){const a=T[t]*3,b=T[t+1]*3,c=T[t+2]*3,ax=W[a],ay=W[a+1],az=W[a+2],e0=W[b]-ax,e1=W[b+1]-ay,e2=W[b+2]-az,f0=W[c]-ax,f1=W[c+1]-ay,f2=W[c+2]-az,x=V[i]-ax,y=V[i+1]-ay,z=V[i+2]-az;
  const D=(u,v)=>{const p=x-u*e0-v*f0,q=y-u*e1-v*f1,r=z-u*e2-v*f2;return p*p+q*q+r*r;},c1=(q)=>q<0?0:q>1?1:q;
  const ee=e0*e0+e1*e1+e2*e2,ff=f0*f0+f1*f1+f2*f2,ef=e0*f0+e1*f1+e2*f2,xe=x*e0+y*e1+z*e2,xf=x*f0+y*f1+z*f2,det=ee*ff-ef*ef;
  if(det>1e-18){const u=(ff*xe-ef*xf)/det,v=(ee*xf-ef*xe)/det;if(u>=0&&v>=0&&u+v<=1)return D(u,v);}
  let m=D(c1(ee?xe/ee:0),0);m=Math.min(m,D(0,c1(ff?xf/ff:0)));const gg=ee+ff-2*ef,w=c1(gg?(ff-ef+xe-xf)/gg:0);return Math.min(m,D(w,1-w));}
function segSeg(V,a,b,W,c,d){const ux=V[b]-V[a],uy=V[b+1]-V[a+1],uz=V[b+2]-V[a+2],vx=W[d]-W[c],vy=W[d+1]-W[c+1],vz=W[d+2]-W[c+2],wx=V[a]-W[c],wy=V[a+1]-W[c+1],wz=V[a+2]-W[c+2],A=ux*ux+uy*uy+uz*uz,B=ux*vx+uy*vy+uz*vz,C=vx*vx+vy*vy+vz*vz,D=ux*wx+uy*wy+uz*wz,E=vx*wx+vy*wy+vz*wz,q=A*C-B*B,cl=x=>x<0?0:x>1?1:x;
  let s=q>1e-18?cl((B*E-C*D)/q):0,t=C>0?cl((B*s+E)/C):0;s=A>0?cl((B*t-D)/A):0;const x=wx+s*ux-t*vx,y=wy+s*uy-t*vy,z=wz+s*uz-t*vz;return x*x+y*y+z*z;}
function cross(V,a,b,W,T,t){const i=T[t]*3,j=T[t+1]*3,k=T[t+2]*3,e0=W[j]-W[i],e1=W[j+1]-W[i+1],e2=W[j+2]-W[i+2],f0=W[k]-W[i],f1=W[k+1]-W[i+1],f2=W[k+2]-W[i+2],d0=V[b]-V[a],d1=V[b+1]-V[a+1],d2=V[b+2]-V[a+2],h0=d1*f2-d2*f1,h1=d2*f0-d0*f2,h2=d0*f1-d1*f0,A=e0*h0+e1*h1+e2*h2;if(Math.abs(A)<1e-15)return false;
  const F=1/A,s0=V[a]-W[i],s1=V[a+1]-W[i+1],s2=V[a+2]-W[i+2],u=F*(s0*h0+s1*h1+s2*h2);if(u<0||u>1)return false;const q0=s1*e2-s2*e1,q1=s2*e0-s0*e2,q2=s0*e1-s1*e0,v=F*(d0*q0+d1*q1+d2*q2);if(v<0||u+v>1)return false;const r=F*(f0*q0+f1*q1+f2*q2);return r>=0&&r<=1;}
function inside(V,i,B){let n=0;const far=new Float64Array([V[i],V[i+1],V[i+2],V[i]+577.3,V[i+1]+613.7,V[i+2]+541.1]);for(let t=0;t<B.T.length;t+=3)if(cross(far,0,3,B.V,B.T,t))n++;return (n&1)===1;}
function box(A,B){let s=0;for(let k=0;k<3;k++){const g=Math.max(0,A.lo[k]-B.hi[k],B.lo[k]-A.hi[k]);s+=g*g;}return Math.sqrt(s);}
// whether they come within e of each other: the corners first (most do it there), then the edges through the faces, one inside the other, the edges against the edges
function meets(A,B,e){if(box(A,B)>e)return false;const e2=e*e,out=(V,i,X)=>V[i]<X.lo[0]-e||V[i]>X.hi[0]+e||V[i+1]<X.lo[1]-e||V[i+1]>X.hi[1]+e||V[i+2]<X.lo[2]-e||V[i+2]>X.hi[2]+e;
  for(const [X,Y] of [[A,B],[B,A]])for(let i=0;i<X.V.length;i+=3){if(out(X.V,i,Y))continue;for(let t=0;t<Y.T.length;t+=3)if(ptTri(X.V,i,Y.V,Y.T,t)<=e2)return true;}
  for(const [X,Y] of [[A,B],[B,A]])for(let q=0;q<X.T.length;q+=3)for(let k=0;k<3;k++){const a=X.T[q+k]*3,b=X.T[q+(k+1)%3]*3;if(a>b)continue;if(Math.max(X.V[a],X.V[b])<Y.lo[0]-e||Math.min(X.V[a],X.V[b])>Y.hi[0]+e||Math.max(X.V[a+1],X.V[b+1])<Y.lo[1]-e||Math.min(X.V[a+1],X.V[b+1])>Y.hi[1]+e||Math.max(X.V[a+2],X.V[b+2])<Y.lo[2]-e||Math.min(X.V[a+2],X.V[b+2])>Y.hi[2]+e)continue;
    for(let t=0;t<Y.T.length;t+=3){if(cross(X.V,a,b,Y.V,Y.T,t))return true;if(X===A)for(let r=0;r<3;r++)if(segSeg(X.V,a,b,Y.V,Y.T[t+r]*3,Y.T[t+(r+1)%3]*3)<=e2)return true;}}
  return inside(A.V,0,B)||inside(B.V,0,A);}
function apart(A,B,best){if(box(A,B)>=best)return best;let lo=0,hi=Math.min(best,Math.hypot(...[0,1,2].map(k=>Math.max(A.hi[k],B.hi[k])-Math.min(A.lo[k],B.lo[k]))));if(!meets(A,B,hi))return best;for(let i=0;i<14;i++){const m=(lo+hi)/2;if(meets(A,B,m))hi=m;else lo=m;}return hi;}
// the pieces that stand off, with how far: [{gap (m), P: the pieces}], and the arms whose first segment meets no body
function look(P,tol){const Q=P.filter(p=>p.on),n=Q.length,par=Q.map((_,i)=>i),f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;};let big=0;Q.forEach((p,i)=>{if(!p.rig&&p.d>(Q[big].rig?-1:Q[big].d))big=i;});
  const ord=Q.map((_,i)=>i).sort((a,b)=>Q[b].d-Q[a].d);for(const i of ord)for(const j of ord)if(f(i)!==f(j)&&meets(Q[i],Q[j],tol))par[f(i)]=f(j);
  const G=new Map();Q.forEach((p,i)=>{const r=f(i);if(!G.has(r))G.set(r,[]);G.get(r).push(p);});const main=G.get(f(big)),out=[];
  for(const g of G.values())if(g!==main){const own=new Set(g);let d=1e3;for(const a of g)for(const b of Q)if(!own.has(b))d=apart(a,b,d);out.push({gap:d,P:g});} // how far from the nearest thing that is not itself
  for(const p of main)if(p.root&&!main.some(q=>!q.rig&&meets(p,q,tol))){let d=1e3;for(const q of main)if(!q.rig)d=apart(p,q,d);if(d<1e3)out.push({gap:d,P:[p],arm:true});} // a body all of one rig (the eel) has nothing else to meet
  return out;}
// ---------- the poses ----------
const air=(o)=>Object.assign(__jt.flyState(),{on:true},o);
const POSES={still:[0.05,()=>({})],cruise:[0.7,()=>({})],fast:[2.4,()=>({})],cock:[0.6,u=>({tell:u})],strike:[0.8,u=>({tell:1-u,strike:u,pulse:u})],jet:[3,u=>({jet:true,pulse:1-u})],shut:[0.02,()=>({soft:1,withdrawn:true})],drift:[0.2,u=>({lx:0.5*u,lz:-0.4*u,pulse:u})]};
const AIR={flap:u=>({fly:air({k:0.1,amp:0.5,ph:u*6.28,load:1.4})}),dive:u=>({fly:air({k:u})}),stand:u=>({fly:air({on:false,stand:u,walk:u*5,legs:u})})};
function posesOf(id,few){const L=few?['still','fast','strike']:Object.keys(POSES),out=L.map(k=>[k].concat(POSES[k]));if(id==='soarer'&&!few)for(const k in AIR)out.push([k,3,AIR[k]]);return out;}
// a body through its poses: what stands off in any of them, worst first, a line a part and pose
function through(X,b,id,few,k,name){const s=b.g.scale.x*k,F=b.F||{},P=cut(b);place(b,P,s);let L=isFinite(F.nose)&&isFinite(F.tail)?(F.nose-F.tail)*s:0;if(!(L>0)){let a=1e9,c=-1e9;for(const p of P)if(p.on){a=Math.min(a,p.lo[2]);c=Math.max(c,p.hi[2]);}L=c-a;}
  const tol=Math.min(GAP*L,CM),bad=new Map();let t=3;
  for(const [nm,spd,st] of posesOf(id,few))for(let i=1;i<=(few?8:16);i++){t+=0.1;b.anim(t,spd,st(i/(few?8:16)));if(i%4)continue;for(const r of b.rigs||[])X.rigRest(r);place(b,P,s);
    for(const o of look(P,tol)){const key=nm+' '+(o.arm?'an arm\'s root':'')+who(b,o.P),q=bad.get(key);if(!q||o.gap>q.gap)bad.set(key,{pose:nm,what:(o.arm?'an arm\'s root, ':'')+who(b,o.P),gap:o.gap,pc:o.gap/L*100,n:o.P.length,x:o.P[0]});}}
  return {L:L,tol:tol,bad:[...bad.values()].sort((a,c)=>c.gap-a.gap)};}
// a piece's name: its mesh's part, or, merged in the body, the part of the lab's build (a mesh a part) with the same piece in the same place
function sign(o,T,src){const a=o.geometry.attributes.position.array;let x=0,y=0,z=0;for(const j of src){x+=a[j*3];y+=a[j*3+1];z+=a[j*3+2];}const n=src.length;return T.length+':'+[x/n,y/n,z/n].map(v=>v.toFixed(3)).join();}
function who(b,P){const T=b.jt,s=new Set();if(!T)return '?';for(const p of P){let t=T.get(p.o)||(p.rig?(p.rig.limb?'limb':'arms'):null);
    if(!t){if(!T.lab){T.lab=new Map();if(b.F&&!b.F.finish){const c=T.X.compile(T.spec,1,undefined,{split:true});c.built.forEach((r,i)=>{if(!r||!r.meshes)return;const g=new THREE.Group();for(const m of r.meshes)if(m.parent===c.body)for(const q of cut({g:Object.assign(new THREE.Group(),{children:[m]}),rigs:[]}))T.lab.set(sign(q.o,q.T,q.src),T.spec.parts[i].kind+':'+(T.spec.parts[i].style||''));});}}
      t=T.lab.get(sign(p.o,p.T,p.src))||'the body itself';}
    s.add(t);if(s.size>3)break;}return [...s].join(' + ');}
function tag(X,b,spec){const T=b.jt=new Map();T.X=X;T.spec=X.validate(JSON.parse(JSON.stringify(spec))).spec;(b.built||[]).forEach((r,i)=>{if(r&&r.nodes)for(const o of r.nodes)o.traverse(q=>T.set(q,spec.parts[i].kind+':'+(spec.parts[i].style||'')));});return b;}
// ---------- the hull seen from outside ----------
function open(b,P,N){const D=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)if(x||y||z){const l=Math.hypot(x,y,z);D.push([x/l,y/l,z/l]);}
  const X3=(a,b2)=>[a[1]*b2[2]-a[2]*b2[1],a[2]*b2[0]-a[0]*b2[2],a[0]*b2[1]-a[1]*b2[0]],nz=v=>{const l=Math.hypot(...v);return v.map(q=>q/l);};let worst=[0,null];const Q=P.filter(p=>p.on&&!(p.rig&&!p.rig.limb));
  for(const f of D){const u=nz(X3(Math.abs(f[1])>0.9?[0,0,1]:[0,1,0],f)),v=X3(f,u);let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;const S=Q.map(p=>{const n=p.V.length/3,s=new Float64Array(n*3);for(let i=0;i<n;i++){const x=p.V[i*3],y=p.V[i*3+1],z=p.V[i*3+2],a=x*u[0]+y*u[1]+z*u[2],c=x*v[0]+y*v[1]+z*v[2];s[i*3]=a;s[i*3+1]=c;s[i*3+2]=x*f[0]+y*f[1]+z*f[2];a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,c);b1=Math.max(b1,c);}return s;});
    const back=1e-6*(a1-a0+b1-b0),k=(N-2)/Math.max(a1-a0,b1-b0),Z=new Float64Array(N*N).fill(-1e9),C=new Int8Array(N*N);
    Q.forEach((p,q)=>{const s=S[q],two=p.o.material&&p.o.material.side===2;for(let t=0;t<p.T.length;t+=3){const i=p.T[t]*3,j=p.T[t+1]*3,m=p.T[t+2]*3,ax=(s[i]-a0)*k+1,ay=(s[i+1]-b0)*k+1,bx=(s[j]-a0)*k+1,by=(s[j+1]-b0)*k+1,cx=(s[m]-a0)*k+1,cy=(s[m+1]-b0)*k+1,ar=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(Math.abs(ar)<1e-9)continue;const sg=ar>0||two?1:-1;
      for(let y=Math.max(0,Math.floor(Math.min(ay,by,cy)));y<=Math.min(N-1,Math.ceil(Math.max(ay,by,cy)));y++)for(let x=Math.max(0,Math.floor(Math.min(ax,bx,cx)));x<=Math.min(N-1,Math.ceil(Math.max(ax,bx,cx)));x++){const px=x+0.5,py=y+0.5,w0=((bx-px)*(cy-py)-(by-py)*(cx-px))/ar,w1=((cx-px)*(ay-py)-(cy-py)*(ax-px))/ar,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue;const z=w0*s[i+2]+w1*s[j+2]+w2*s[m+2]-(sg<0?back:0),h=y*N+x;if(z>Z[h]){Z[h]=z;C[h]=sg;}}}});
    let n=0,h=0;for(let i=0;i<N*N;i++)if(Z[i]>-1e8){n++;if(C[i]<0)h++;}if(h/n>worst[0])worst=[h/n,f.map(q=>Math.sign(+q.toFixed(3))).join()];}
  return worst;}
// a child: every number that has a band moved by up to a quarter of itself, inside the band
function child(X,id,q){const sp=X.SPECS[id],r=X.mulberry(X.hashStr(id)+q*7919),c=JSON.parse(JSON.stringify(X.validate(sp).spec)),mv=(o,P)=>{for(const key in P){const p=P[key];if(typeof o[key]!=='number'||!p||p.k==='n')continue;const B=typeof p.b==='function'?null:p.b;if(!B)continue;const v=o[key]*(1+0.25*(2*r()-1));o[key]=+Math.max(Math.min(B[0],o[key]),Math.min(Math.max(B[1],o[key]),v)).toFixed(4);}};
  mv(c.core,X.CORES[c.core.kind].params);for(const p of c.parts)mv(p,X.PARTS[p.kind].params);return c;}
module.exports={load,child,cut,place,look,open,through,tag,meshes,matOf,meets,apart,POSES,AIR};
if(require.main!==module)return;
// ---------- the run ----------
const X=load(),ONLY=process.env.ONLY?process.env.ONLY.split(','):null,V=!!process.env.V,PART=process.env.PART?process.env.PART.split(','):null,on=k=>!PART||PART.includes(k),want=id=>!ONLY||ONLY.includes(id);
const bad=[],T0=Date.now();let cases=0;const kmax=id=>{const v=X.varKind(id);return v?Math.max(1,v.row.size[1]*(1+v.range)):1;};
const KINDS=Object.keys(X.DEFS).filter(k=>X.SPECS[k]&&want(k));
function hold(name,b,spec,id,few,k){if(b.built)tag(X,b,spec);const r=through(X,b,id,few,k,name);cases++;if(V)console.log('  '+name.padEnd(26)+(r.bad.length?r.bad[0].pc.toFixed(1)+'%  '+(r.bad[0].gap*100).toFixed(1)+' cm  '+r.bad[0].pose+'  '+r.bad[0].what:'ok'));
  if(r.bad.length){const w=r.bad[0],more=[...new Set(r.bad.slice(1).map(o=>o.what+' ('+o.pose+', '+(o.gap*100).toFixed(1)+' cm)'))].slice(0,V?20:2);bad.push(name+': '+w.what+' off by '+(w.gap*100).toFixed(1)+' cm, '+w.pc.toFixed(1)+'% of its length, '+w.pose+(more.length?'; '+more.join('; '):''));}return r;}
const game=(d,id,cls,vx)=>{X.buildKind(d,id,cls,vx);return X.buildKind(d,id,cls,vx);}; // the second is the tape's
if(on('kinds'))for(const id of KINDS)hold(id,game(X.DEFS[id],id),X.SPECS[id],id,false,kmax(id));
if(on('kin'))for(const id of KINDS){hold(id+', young',game(X.juvDef(id),id),X.SPECS[id],id,true,1);const W=X.varKind(id);if(!W)continue;
  for(let s=0;s<W.sets;s++)for(const o of W.row.oldShell?[false,true]:[false]){if(!s&&!o)continue;const sp=X.variantSpec(id,0,s,o),d=X.variantDef(id,sp);hold(id+', set '+s+(o?', old':''),game(d,id),sp,id,true,o?kmax(id):1);}}
if(on('own')){const OLD=JSON.parse(fs.readFileSync(path.join(__dirname,'presets308.json'),'utf8')),own=(name,sp,few)=>{let v;try{v=X.validate(JSON.parse(JSON.stringify(sp))).spec;}catch(e){bad.push(name+': '+e.message);return;}hold(name,X.compile(v),v,name,few,1);};
  if(!ONLY){for(const k in X.SPEC_BLANK)own('a new '+k.slice(0,-1),X.SPEC_BLANK[k]);for(const k in OLD)own('the '+k+' of v11.308',OLD[k]);}
  for(const id of KINDS){const sp=X.SPECS[id];if(sp.clade==='drifters')continue;
    if(sp.core.kind==='mantle'){const c=X.gauntClade({spec:sp,build:null},X.BREED.soft.gaunt);hold(id+', wasted',c.build(),sp,id,true,1);}
    for(let q=0;q<2;q++)own(id+', a child '+(q+1),child(X,id,q),true);
    // its arms and appendages put down where there is no body
    for(const [i,p] of X.validate(sp).spec.parts.entries())if(p.kind==='arms'||p.kind==='limb'){const c=JSON.parse(JSON.stringify(X.validate(sp).spec)),q=c.parts[i],F=X.compile(c,1).F,L=F.nose-F.tail;if(typeof q.z==='number')q.z+=0.4*L;if(typeof q.y0==='number')q.y0-=0.3*L;if(typeof q.R==='number')q.R*=2;if(p.kind==='limb')q.y+=0.3*L;own(id+', '+p.kind+' '+i+' put down off it',c,true);break;}}}
if(on('hull'))for(const id of KINDS){const b=game(X.DEFS[id],id),P=cut(b);let w=[0,''];for(const [nm,spd,st] of [['still',0.05,{}],['striking',0.8,{tell:0,strike:1,pulse:1}]]){for(let i=0;i<6;i++)b.anim(3+i*0.1,spd,st);for(const r of b.rigs)X.rigRest(r);place(b,P,b.g.scale.x);const o=open(b,P,110);if(o[0]>w[0])w=[o[0],o[1]+' '+nm];}
  {const c=X.compile(X.SPECS[id],undefined,undefined,{split:true}),Q=cut({g:Object.assign(new THREE.Group(),{children:[c.body]}),body:c.body,rigs:c.rigs}).filter(q=>q.o===c.body),k=c.g.scale.x;place(c,Q,k);const F=c.F,L=(F.nose-F.tail)*k||1,tol=Math.min(GAP*L,CM/kmax(id));for(const o of c.F.finish?[]:look(Q,tol))bad.push(id+': its own hull is in pieces, '+(o.gap*100).toFixed(1)+' cm apart ('+(o.gap/L*100).toFixed(1)+'%) at z '+o.P[0].lo[2].toFixed(2));} // the hull by itself: a neck's slit is a slit though an eye or a plate bridges it
  cases++;if(V)console.log('  '+(id+', its hull').padEnd(26)+(w[0]*100).toFixed(2)+'%  '+w[1]);if(w[0]>OPEN)bad.push(id+': its hull is open, '+(w[0]*100).toFixed(1)+'% of it seen through from '+w[1]);}
if(on('foot'))for(const id of KINDS){const d=X.DEFS[id];if(!d.floor&&d.role!=='trap'&&id!=='lurker')continue;const b=game(d,id),P=cut(b);let g=0;const N=24;for(let i=0;i<N;i++){b.anim(3+i*0.37,0,{});for(const r of b.rigs)X.rigRest(r);place(b,P,b.g.scale.x);let lo=1e9;for(const p of P)if(p.on)lo=Math.min(lo,p.lo[1]);g+=(lo+X.bodyClear(d))/N;} /* the middle of its sway (v11.505): the rasp's arms rise and fall 7 cm about the floor from a start drawn at random, and one moment of it passed or failed with what had been built before it */
  cases++;if(V)console.log('  '+(id+', its foot').padEnd(26)+(g*100).toFixed(1)+' cm');if(g>FOOT)bad.push(id+': stands '+(g*100).toFixed(0)+' cm over the floor');else if(g<-Math.max(FOOT*2,SUNK[id]||0)&&!b.rigs.length)bad.push(id+': stands '+(-g*100).toFixed(0)+' cm in the floor');}
console.log('joints'+(process.env.TIER?' ('+process.env.TIER+')':'')+': '+cases+' bodies in '+((Date.now()-T0)/1000).toFixed(0)+' s, '+bad.length+' with a part that belongs to nothing, a hull open or a foot in the air');
if(bad.length){console.log('JOINTS FAILED '+bad.length+'\n  '+bad.join('\n  '));process.exit(1);}
console.log('OK');process.exit(0);
