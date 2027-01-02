// plated.js — the hingeshells' body (v11.511). The person, 1 January 2027: "they are just these segmented insectoid like underwater creatures. They are more
// rigid and have closed circulation and such"; "the hingeshells need no gimmick". To here every one of them was a row of boxes under a board on the back.
// One body for the clade, set by numbers (creatures_spec.js, the `plated` core): an outline, a shield for a head, and behind it n plates, each an arch from
// hem to hem that lies over the front of the next. Under them the soft trunk, dark at the sides, and out from under the hems the limbs. The plates do not
// open. Each is stiff, and turns a few degrees on the one before it: the hinge in the clade's name is that joint. So a body bows when it turns and when it
// gathers to strike, and is otherwise as rigid as it looks. What is drawn:
//   the body     one mesh, every plate's corners carried by its plate (pltSkin), drawn anew only when the bow has changed: in a straight line it costs nothing
//   the limbs    one mesh for all of a part's paddles or legs, each a stiff piece on the plate it grows from (pltMesh)
// What has not moved by half a pixel since it was last drawn is not drawn anew (PLT.send), so a body that lies still sends the GPU nothing; and what is some
// way off is looked at less often than every frame
// Colours: shell the plates, rim their lit edges, seam the dark line under each, flesh the soft trunk, joint the pale joints, flap the paddles, leg the legs,
// plate and claw a blade and its edge
const PLT={
  bend:{k:0.6,rate:3.5,tell:-0.14,tr:7,least:0.0008}, // k: s of its turning the bow answers to (rad of bow for rad/s), up to the core's `bend`; rate, per s, how fast it bows; tell: rad its tail goes down as it gathers; least: rad the bow must change by before the body is drawn anew
  send:{near:0.0004,px:0.0007,d:[15,40],dt:[0,0.03,0.046]}, // near: m a piece must move by to be drawn anew, and px for each m it is off (half a pixel of a screen of 1080 lines); past each of d (m) no more often than every dt (s): past 15 m thirty times a second, past 40 twenty
  pixel:0.06, // m: what a far body has that is thinner is drawn as thick as this, a pixel of it at 40 m: a whip's tip broke up into dots
  keel:[[0,-0.13],[24,0.10],[66,0.02],[112,0.05]], // a plate's section where it is no ellipse: by degrees round from the back, out by this share of the half width
  // the ways of plating. hem: how far down, × the last of ph; sw: each row of the shield swept back along its hem; in: how far inside the outline; all in `edge`s (the core's size of edges and gaps)
  shield:{gap:0.14,q:0.955,zs:[0,0.19,0.5],far:[0,1,2,4],back:0.09,ph:[0,30,62,98],hem:[1.22,1.1,1.05,1.07,1.07],sw:[0.1,0.02,0.02,0.5,0.5],ins:[0,0.02,0.05,0.11,0.125],th:0.05,roof:0.15,
    pp:[0,34,70,106],f:[0,0,0.08,0.3],g:[0,0.05,0.24,0.72],li:0.07,pt:0.045,trunk:[[0.05,-0.03],[0.18,-0.07],[0.5,-0.12]],hind:[[0.15,-0.13],[0.45,-0.11],[0.75,-0.08]],tail:[0.2,-0.11]},
  brow:{gap:0.16,q:0.965,zs:[-0.03,0.14,0.46],far:[0,1,2,4],back:0.11,ph:[0,24,62,104],hem:[0.9,1,1.06,1.06,1.04],sw:[0.16,0.06,0,0.12,0.12],ins:[0,0.05,0.06,0.11,0.13],th:0.075,roof:0.25,
    pp:[0,24,66,112],f:[0,0,0.05,0.16],g:[0.1,0,0.1,0.42],li:0.068,pt:0.06,trunk:[[0.17,-0.17],[0.34,-0.12],[0.7,-0.04]],hind:[[0.05,-0.01],[0.38,-0.01],[0.7,-0.01]],tail:[0.05,-0.03]},
  // the ram's: its front is one thick curve, closed before and round under the chin (cap: how far its middle stands out before its edge, × the shield's length), a dark groove behind it (kc) and then the shield
  ram:{gap:0.14,q:0.955,zs:[0,0.055,0.16,0.3,0.325,0.6],far:[0,1,3,5,7],back:0.09,ph:[0,26,54,84,112],hem:[1.3,1.3,1.27,1.18,1.14,1.03,0.97,0.97],sw:[0.5,0.44,0.34,0.2,0.16,0.06,0.3,0.3],ins:[0,0.02,0.05,0.09,-0.05,0.05,0.11,0.125],cap:0.02,kc:['boss','boss','boss','seam','shell','shell'],th:0.05,roof:0.15,
    pp:[0,34,70,106],f:[0,0,0.08,0.3],g:[0,0.05,0.24,0.72],li:0.07,pt:0.045,trunk:[[0.2,-0.1],[0.4,-0.1],[0.7,-0.12]],hind:[[0.15,-0.13],[0.45,-0.11],[0.75,-0.08]],tail:[0.2,-0.11]},
  // the plough's: a wedge. Its flanks are hollow and its hem stands out (keel), so what its front lifts goes to either side, as off a ploughshare
  prow:{gap:0.14,q:0.955,zs:[0,0.24,0.6],far:[0,1,2,4],back:0.09,cap:0.02,fit:0.62,keel:[[0,0.16],[26,0.02],[62,-0.1],[108,0.08]],ph:[0,26,64,104],hem:[1.02,1.04,1.05,1.05,1.05],sw:[0,0,0,0.5,0.5],ins:[0,0.02,0.05,0.11,0.125],th:0.05,roof:0.12,
    pp:[0,34,70,106],f:[0,0,0.08,0.3],g:[0,0.05,0.24,0.72],li:0.07,pt:0.045,trunk:[[0.12,-0.05],[0.3,-0.08],[0.6,-0.12]],hind:[[0.15,-0.13],[0.45,-0.11],[0.75,-0.08]],tail:[0.2,-0.11]},
  // one too small for its edges to be seen: the shield's numbers with half as many corners round it, and it is one stiff piece
  small:{gap:0.14,q:0.955,zs:[0,0.19,0.5],far:[0,2,4],back:0.09,ph:[0,48,98],hem:[1.22,1.1,1.05,1.07,1.07],sw:[0.1,0.02,0.02,0.5,0.5],ins:[0,0.02,0.05,0.11,0.125],th:0.05,roof:0.15,
    pp:[34,106],f:[0,0.25],g:[0,0.4],li:0.07,pt:0.045,trunk:[[0.25,-0.24]],hind:[[0.3,-0.26]],tail:[0.2,-0.2]},
  // the scuttle's leaves (platedLeaves), in shares of their size: the collar's height and how far forward it is, how far a leaf lies over the ones beside it, its ridge, how wide it is where it is widest, and by degrees round from the front how far it
  // reaches and how far it is lifted (degrees) as it walks; st: a leaf's outline, [along it, its width]; in: the inner ones, a share shorter and narrower, in the gaps of the outer; shut: how high they stand pressed down, of what they do lifted, each turned down about its root; body: how far what is under them draws itself in then, [narrower, lower, shorter]
  leaves:{h:0.6,z:0.1,lay:0.03,rid:0.026,w:0.3,r:0.045,at:[[0,0.8,30],[48,0.76,27],[92,0.7,22],[136,0.9,17],[180,1.2,11]],st:[[0,0.3],[0.34,0.62],[0.72,1],[1,0.1]],in:[0.9,0.8],shut:0.83,body:[0.85,0.6,0.7]}
};
// ---------- small vectors, as lists ----------
const pvA=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],pvS=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],pvX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pvO=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  pvN=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];},pvL=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)],pvK=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],pvD=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// ---------- faces, each in its own colour ----------
// to: a point they face away from
class PltFaces{constructor(){this.p=[];this.c=[];}
  tri(a,b,c,k,to){const n=pvX(pvS(b,a),pvS(c,a));if(Math.hypot(n[0],n[1],n[2])<1e-9)return;const s=n[0]*((a[0]+b[0]+c[0])/3-to[0])+n[1]*((a[1]+b[1]+c[1])/3-to[1])+n[2]*((a[2]+b[2]+c[2])/3-to[2]);for(const v of s<0?[a,c,b]:[a,b,c]){this.p.push(v[0],v[1],v[2]);this.c.push(k[0],k[1],k[2]);}}
  quad(a,b,c,d,k,to){if(pvD(a,c)<=pvD(b,d)){this.tri(a,b,c,k,to);this.tri(a,c,d,k,to);}else{this.tri(a,b,d,k,to);this.tri(b,c,d,k,to);}}
  // a leaf with two sides, the other in colour q: the same face turned over (two points to face away from can both lie on the one side of a steep face, and then it is a hole from the other)
  tri2(a,b,c,k,q,to){const p=this.p,n=p.length;this.tri(a,b,c,k,to);if(p.length===n)return;for(const i of [0,6,3]){p.push(p[n+i],p[n+i+1],p[n+i+2]);this.c.push(q[0],q[1],q[2]);}}
  quad2(a,b,c,d,k,q,to){if(pvD(a,c)<=pvD(b,d)){this.tri2(a,b,c,k,q,to);this.tri2(a,c,d,k,q,to);}else{this.tri2(a,b,d,k,q,to);this.tri2(b,c,d,k,q,to);}}}
// a piece of the body: the faces f puts in, on plate k (pl; 'z': each corner on the plate it lies under)
function pltPart(base,pl,f){const p=part(G.faces(()=>{const B=new PltFaces();f(B);return B;},base),0,0,0,base);p.pl=pl;return p;}
function pltSolid(S,col,pl,o){const p=part(G.skin(S,Object.assign({a:true,b:true},o)),0,0,0,col);p.pl=pl;return p;}
// ---------- the outline ----------
// rows [z, half width, half height over its middle, half height under it, its middle's height], back to front
function pltRow(R,z){let i=1;while(i<R.length-1&&z>R[i][0])i++;const a=R[i-1],b=R[i],k=clamp((z-a[0])/(b[0]-a[0]),0,1);return [z,lerp(a[1],b[1],k),lerp(a[2],b[2],k),lerp(a[3],b[3],k),lerp(a[4],b[4],k)];}
function pltKeel(b,f){if(!b)return 0;const a=Math.abs(f);let i=1;while(i<b.length-1&&a>b[i][0])i++;const p=b[i-1],q=b[i];return lerp(p[1],q[1],clamp((a-p[0])/(q[0]-p[0]),0,1));}
// a place on it: f degrees round from the back, out over it by b
function pltAt(o,z,f,b){const q=pltRow(o.R,z),a=f*DEG,s=Math.sin(a),c=Math.cos(a),e=(b||0)+pltKeel(o.b,f)*q[1];return [s*(q[1]+e),q[4]+c*((c>0?q[2]:q[3])+e),z];}
function pltSteps(a,b,n,q){let t=0,w=1;for(let i=0;i<n;i++){t+=w;w*=q;}const Z=[a];w=(b-a)/t;for(let i=0;i<n;i++){Z.push(Z[i]+w);w*=q;}return Z;} // from a to b in n, each q of the last
const pltBoth=ph=>ph.map((v,i)=>[-v,i]).reverse().concat(ph.map((v,i)=>[v,i])).filter((q,i)=>q[0]!==0||i===ph.length); // the corners of an arch, hem to hem: [degrees, which of ph]
// ---------- plates ----------
// the arch of plate k, from Z[k] to Z[k+1]: its front goes in under the one before, its hinder edge stands out with a dark gap under it
function pltPlate(B,c,o,K,Z,k,n,far){const s=o.s,a=Z[k],b=Z[k+1],l=a-b,t=1-0.45*k/n,li=K.li*s*t*o.lap,th=K.pt*s*t*o.lap,A=pltBoth(K.pp),J=A.length-1,top=K.pp[K.pp.length-1],fl=u=>i=>u>0?o.flare*s*u*[0,0.3,1][Math.max(0,i-K.pp.length+3)]:0, // flare: the hems stand out behind, a row of blunt points from above
    mg=1-Math.min(0.3,th*1.5/l),ov=k?0.16:0.8,ax=p=>{const q=pltRow(o.R,p[2]);return [0,q[4]-Math.min(0.1,0.4*q[2]),p[2]];}; // a little under its middle
  const row=(u,d,dz)=>A.map(([f,i])=>pltAt(o,a-Math.max(0,u)*l-(u<0?K.f[i]:lerp(K.f[i],K.g[i],u))*l+(u<0?-u*l:0)+(dz||0),f,d+fl(u)(i)));
  const S=far===2?[k?row(0,0):row(-0.5,-li),row(1,li),row(1,-li)]:far?[row(0,0),row(1,li)]:[row(-ov,-li*1.1),row(mg,li*0.86),row(1,li),row(1,li-th*0.75),row(1,-li*1.5,l*0.06+li*1.2)],N=S.length-1,
    into=(p,dz)=>{const q=ax(p),w=pvD(p,q);return pvA(pvL(p,q,Math.min(far===2?0.96:0.85,(li+0.3*s)/w+(far===2?0.35:0.1)+o.in*0.75)),[0,0,dz],1);}; // from a hem in under to the trunk
  if(!far)for(const j of [0,J]){const a0=S[0][j],m0=S[1][j],b0=S[2][j],i0=into(a0,0),i1=S[4][j]=into(b0,l*0.06+li*1.2);const to=[a0[0]*0.8,a0[1]+1,a0[2]],k1=pvK(c.rim,0.42);B.quad2(a0,m0,i1,i0,k1,c.seam,to);B.tri2(m0,b0,i1,k1,c.seam,to);} // the hem, turned in: from below no plate is hollow
  else if(far===2)for(const j of [0,J]){const a0=S[0][j],b0=S[1][j];const q=pvK(c.seam,1.2);B[k===n-1?'quad2':'quad'](a0,b0,into(b0,0),into(a0,0),q,k===n-1?q:[a0[0]*0.8,a0[1]+1,a0[2]],[a0[0]*0.8,a0[1]+1,a0[2]]);} // one that is stiff and near
  for(let i=0;i<N;i++)for(let j=0;j<J;j++){const g=(Math.abs(A[j][0])+Math.abs(A[j+1][0]))/2/top,q=pvL(S[i][j],S[i+1][j+1],0.5);
    const C=i===3||(i&&far)?pvK(c.seam,1.2):i?pvK(c.rim,lerp(1,0.66,g*g)*(i===2?0.9:1)):pvK(c.shell,lerp(1.13,0.64,g*g)*(k%2?0.95:1.04)),to=i>=2||(i&&far)?[q[0],q[1],q[2]+1]:ax(q);
    if((i===3&&(j===0||j===J-1))||(far===2&&k===0&&i===0))B.quad2(S[i][j],S[i][j+1],S[i+1][j+1],S[i+1][j],C,C,to); /* at the hem the dark behind it is seen from in front too, from below */else B.quad(S[i][j],S[i][j+1],S[i+1][j+1],S[i+1][j],C,to);}}
// the shield: one plate of five rows, its front drawn to an edge
function pltShield(B,c,o,K,z0,z1,far,back){const s=o.s,l=z0-z1,A=pltBoth(K.ph),top=K.ph[K.ph.length-1],all=K.zs.map(u=>z0-u*l).concat([z1+K.back*s,z1]),use=far?K.far:all.map((_,i)=>i),N=use.length,last=all.length-1,th=K.th*s,
    ax=p=>{const q=pltRow(o.R,Math.max(p[2],z1));return [0,q[4]-(K.fit?0.2*q[1]:0.15*Math.min(1,s*2)),p[2]];};
  const S=use.map(r=>A.map(([f,i])=>{const z=all[r]-K.sw[r]*(r>=last-1?1+o.horn:1)*s*Math.pow(K.ph[i]/top,1.5),p=pltAt(o,o.horn>0?Math.max(z,z1):z,f*K.hem[r],K.ins[r]*s);p[2]=z;return p;})); // horn: its hinder corners drawn back, as wide as the shield is there
  for(let r=0;r<N-1;r++)for(let j=0;j<A.length-1;j++){const g=(Math.abs(A[j][0])+Math.abs(A[j+1][0]))/2/top,q=pvL(S[r][j],S[r+1][j+1],0.5),k=K.kc&&K.kc[use[r]];B.quad(S[r][j],S[r][j+1],S[r+1][j+1],S[r+1][j],k==='seam'&&!far?c.seam:k==='boss'?pvK(c.rim,lerp(1.02,0.62,g*g)*((r+j)%2?0.95:1)):!far&&r===N-2?pvK(c.rim,lerp(1,0.66,g*g)):pvK(c.shell,lerp(1.16,0.66,g*g)*((r+j)%2?0.97:1.03)),k==='seam'?pvA(ax(q),[0,0,1],l*0.2):ax(q));}
  const L=S[N-1],E=A.map(([f],j)=>o.horn>0||K===PLT.small?pltAt(back,z1+0.12*l,f*K.hem[last],-0.1*s):pvA(pvA(L[j],pvN(pvS(ax(L[j]),L[j])),th*6.5),[0,0,1],th*3.5)),L1=L.map(p=>pvA(p,pvN(pvS(ax(p),p)),th*0.9)); // the hinder edge, and the dark behind it
  for(let j=0;j<A.length-1;j++){const q=L[j],to=[q[0],q[1],q[2]+1];if(!far)B.quad(L[j],L[j+1],L1[j+1],L1[j],pvK(c.rim,0.85),to);B[!far&&(j===0||j===A.length-2)?'quad2':'quad'](...[(far?L:L1)[j],(far?L:L1)[j+1],E[j+1],E[j],c.seam].concat(!far&&(j===0||j===A.length-2)?[c.seam]:[],[to]));}
  if(K.cap){const C=[0,ax(S[0][0])[1]+0.1*pltRow(o.R,z0)[2],z0+K.cap*l],F=S[0].concat([S[0][0]]);for(let i=0;i<F.length-1;i++){const g=Math.abs(i-(A.length-1)/2)/(A.length/2);B.tri(F[i],F[i+1],C,pvK(c.rim,lerp(0.98,0.5,g*g)),[0,C[1],z1]);}} // the front, closed
  const rim=S.map(r=>r[0]).reverse().concat(K.cap?[]:S[0].slice(1,-1),S.map(r=>r[r.length-1])),inn=rim.map(p=>{const a=ax(p);return pvA(pvA(p,pvN(pvS(a,p)),K.fit?Math.min(th*1.7,pvD(a,p)*0.6):th*1.7),[0,0,-1],th*0.9);}); // the hem and the front edge, turned in, and the dark roof over them
  if(!far)for(let i=0;i<rim.length-1;i++)B.quad(rim[i],rim[i+1],inn[i+1],inn[i],pvK(c.rim,0.78),[rim[i][0]*0.7,rim[i][1]+1,rim[i][2]-0.6]);
  const ct=[0,0,0];for(const p of inn)for(let k=0;k<3;k++)ct[k]+=p[k]/inn.length;const hi=[0,K.cap?ct[1]+K.roof*s:Math.max(ct[1]+K.roof*s,S[0][(A.length-1)/2|0][1]),ct[2]],I=far?rim:inn;for(let i=0;i<I.length-1;i++){const q=pvK(c.seam,1.25),to=[(I[i][0]+I[i+1][0]+hi[0])/3,ct[1]+9,(I[i][2]+I[i+1][2]+hi[2])/3];if(o.horn>0&&!far)B.tri2(I[i],I[i+1],hi,q,q,to);else B.tri(I[i],I[i+1],hi,q,to);}
  if(!far&&!K.cap)for(const i of [N-1,I.length-1-N])B.tri(I[i],I[i+1],hi,pvK(c.seam,1.25),[0,ct[1]-3,ct[2]]); // the front edge's two corners are folded: dark from either side
  if(o.horn>0||(K===PLT.small&&far!==true)){const Q=[I[0]].concat(E,[I[I.length-1]]);for(let i=0;i<Q.length-1;i++){const k=pvK(c.seam,1.25);if(o.horn>0&&!far)B.tri2(Q[i],Q[i+1],hi,k,k,[0,ct[1]+3,ct[2]+3]);else B.tri(Q[i],Q[i+1],hi,k,[0,ct[1]+3,ct[2]+3]);}}} // and from it back to the body, which is narrower
// what has grown on its plates: k flat scabs on each, of five sides and no two alike, two or three together and the largest in the middle (a fixed draw: every one of a kind has them in the same places)
function pltCrust(pal,f,k,far){const out=[],o=f.o,s=f.s,rnd=mulberry(11),col=pal.crust||pal.rim;for(let j=0;j<=f.n;j++){const A=(rnd()*2-1)*46;for(let i=0;i<k+(j?0:2);i++){const a=A+(i?(rnd()*2-1)*48:0),u=rnd(),w=i?rnd()*0.5:0.7+0.3*rnd(),z=j?lerp(f.Z[j-1],f.Z[j],0.38+0.3*u):lerp(f.z0,f.Z[0],0.35+0.45*u),r=(0.07+0.11*w)*s*(1-0.5*j/f.n);if(far&&w<0.6)continue;
    out.push(pltPart(pal.shell,j,B=>{const b=0.055*s*o.lap*(j?0.3+u*0.3:0.08),q=pltAt(o,z,a,b),n=pvN(pvS(pltAt(o,z,a,b+1),q)),x=pvN(pvX([0,0.1,1],n)),y=pvX(n,x),m=far?4:6,at=(t,l,h)=>{const v=pltAt(o,q[2]+(y[2]*Math.sin(t)+x[2]*Math.cos(t))*l,a+Math.cos(t)*l/Math.max(0.05,pltRow(o.R,z)[1])*50*Math.sign(x[0]||1),b);return pvA(v,n,h);},R=Array.from({length:m},(_,h)=>{const t=(h+rnd()*0.6)/m*TAU;return [t,r*(0.65+0.6*rnd())];}),top=pvA(at(1,r*0.2,0),n,r*0.22);
      for(let h=0;h<m;h++){const g=R[h],e=R[(h+1)%m];B.tri(at(g[0],g[1],-0.03*s),at(e[0],e[1],-0.03*s),top,pvK(col,(h%2?0.8:0.98)*(w>0.6?1:0.66+0.3*u)),pvA(q,n,-1));}}));}}return out;}
const K0=0.07; // a plate's hinder edge stands this far out (PLT li)
// ---------- the core ----------
// the numbers of a plated body: what is under its plates hangs a little under a brow
function pltForm(c){const brow=c.form==='brow',K=PLT[c.form]||PLT.shield,u=c.under===undefined?1:c.under,R=c.out,z0=R[R.length-1][0],L=z0-R[0][0];c.z1=clamp(c.z1,z0-0.8*L,z0-0.08*L);c.z2=clamp(c.z2,R[0][0]-0.1*L,c.z1-0.1*L);const l=z0-c.z1,s=c.edge,n=Math.max(2,Math.round(c.n)),o={R:R,b:brow?PLT.keel:K.keel||null,s:s,lap:c.lap===undefined?1:c.lap,flare:c.flare||0,horn:c.horn||0,in:Math.max(0,1-u)},
  back=!(o.horn>0)?o:Object.assign({},o,{R:(()=>{const q=pltRow(R,Math.min(c.z1-0.01*L,R[Math.max(0,R.findIndex(r=>r[0]>c.z1)-1)][0])),e=R[R.length-1];return R.filter(r=>r[0]<q[0]-1e-6).concat([q,[c.z1+0.3*l,q[1]*(K.fit||1),Math.min(q[2],0.75*pltRow(R,c.z1+0.3*l)[2]),q[3],q[4]],[z0,Math.min(q[1],e[1])*0.9,e[2]*0.5,e[3],e[4]]]);})()}), // horn: the shield is wider than the body: what goes on under it is as wide as what is behind it
  inn=brow?{R:R.map(r=>[r[0],r[1]*0.84,r[2]*0.86,r[3]*lerp(0.85,1.42,clamp((z0-r[0])/l/0.7,0,1)),r[4]]),b:null,s:s}:u<1?{R:R.map(r=>[r[0],r[1]*u,r[2],r[3],r[4]]),b:null,s:s}:back;
  return {K:K,o:o,back:back,inn:inn,z0:z0,l:l,s:s,n:n,Z:pltSteps(c.z1+K.gap*s,c.z2,n,K.q)};}
function platedCore(ctx,c){const P=ctx.P,pal=ctx.pal,f=pltForm(c),K=f.K,o=f.o,inn=f.inn,Z=f.Z,n=f.n,s=f.s,z0=f.z0,R=c.out,lite=c.form==='small',bare=c.form==='bare',stiff=lite||bare||!(c.bend>0),far=!!ctx.far||lite,cz=c.z2+0.12*s,tail=cz-c.cl;
  if(ctx.bf&&!ctx.fp&&bare){const T=pltSolid(()=>(ctx.far?[[0,-0.075],[0.175,-0.035],[0.907,-0.04]]:[[0,-0.075],[0.175,-0.035],[0.55,-0.035],[0.907,-0.04]]).map(([u,b])=>Array.from({length:6},(_,k)=>pltAt(o,lerp(z0,R[0][0],u),(k+0.5)*60,b*s))),pal.flesh,0,{tone:i=>{const u=Math.abs((i+1)*60-180);return u>60?0.3:u>20?0.72:0.95;}});T.lip=pvK(pal.flesh,0.3);P.push(T);} // the soft body alone: what is over it is a part of its own (platedLeaves)
  else if(ctx.bf&&!ctx.fp){ // a body that will be drawn (the defaults' and derive's builds read only the frame)
    const C=K.trunk.map(([u,b])=>[z0-f.l*u,b*s]).concat(K.hind.map(([u,b])=>[lerp(c.z1,c.z2,u),b*s]),[[c.z2+K.tail[0]*s,K.tail[1]*s]]),m=lite?5:8,use=far&&!lite?[0,2,4,6]:C.map((_,i)=>i);
    const T=pltSolid(()=>use.map(i=>Array.from({length:m},(_,k)=>pltAt(inn,C[i][0],(k+0.5)/m*360,C[i][1]))),pal.flesh,'z',{ak:0.45,tone:i=>{const u=Math.abs((i+1)/m*360-180);return u>100?0.32:u>50?0.46:u>20?0.7:0.92;}});T.lip=pvK(pal.flesh,0.5);// the soft trunk: dark at the sides, paler under
    P.push(pltPart(pal.shell,0,B=>pltShield(B,pal,o,K,z0,c.z1,lite&&!ctx.far?2:far,f.back)),T); // the shield first: it stands still (pltSkin)
    const Q=lite&&ctx.far?Z.filter((_,i)=>i%2===0||i===n):Z,N=Q.length-1; // two of a small one's plates are one from far off
    for(let k=0;k<N;k++)P.push(pltPart(pal.shell,k+1,B=>pltPlate(B,pal,f.back,K,Q,k,N,lite&&!ctx.far?2:far)));
    if(c.crust>0)P.push(...pltCrust(pal,f,c.crust,far));
    if(lite)P.push(pltPart(pal.shell,n,B=>{const y=pltRow(inn.R,cz)[4],q=[0,y-0.1*s,cz-c.cl],T=Array.from({length:m},(_,i)=>pltAt(inn,cz,(i+0.5)*360/m,-0.05*s));for(let i=0;i<m;i++){const u=Math.abs((i+1)*360/m-180);B.tri(T[i],T[(i+1)%m],q,pvK(pal.shell,u>100?0.95:u>40?0.72:0.45),[0,y,cz]);}if(!ctx.far)for(let i=1;i<m-1;i++)B.tri(T[0],T[i],T[i+1],pvK(pal.flesh,0.5),[0,y,cz-1]);}));
    else P.push(pltSolid(()=>(far?[[0.3,1],[0,1],[-1,0.2]]:[[0.3,1],[0,1],[-0.45,0.86],[-0.82,0.55],[-1,0.2]]).map(([t,k])=>Array.from({length:m},(_,i)=>{const v=pltAt(inn,cz,(i+0.5)*360/m,-0.05*s),y=pltRow(inn.R,cz)[4];return [v[0]*k,y+(v[1]-y)*k,cz+t*c.cl];})),pal.shell,n,{tone:i=>{const u=Math.abs(i*360/m-135);return u>100?0.95:u>40?0.72:0.45;}}));} // the last piece: closed, drawn to its end
  const wAt=z=>pltRow(R,z)[1],hAt=z=>{const q=pltRow(R,z);return (q[2]+q[3])/2;},mid=z=>{const q=pltRow(R,z);return q[4]+(q[2]-q[3])/2;},zh=(z0+c.z1)/2,hq=pltRow(R,zh),H={w:hq[1]*2,h:hq[2]+hq[3],l:f.l};
  let vol=0,area=0,Rm=0;for(let k=0;k<24;k++){const z=lerp(z0,tail,(k+0.5)/24),a=Math.PI*wAt(z)*hAt(z);vol+=a*(z0-tail)/24;if(a>area)area=a;Rm=Math.max(Rm,wAt(z),hAt(z));}
  // where it can be hit: the shield, the thick half behind it, the thin half; each goes with its plates (pltBow)
  const zm=(c.z1+c.z2)/2,hit=[[z0,c.z1],[c.z1,zm],[zm,tail]].map(([a,b],i)=>{const m=lerp(a,b,i===2?0.35:0.5),r=(wAt(m)+hAt(m))/2;return {a:[0,mid(b),i===2?Math.min(b+r*0.6,(a+b)/2):b],b:[0,mid(a),i?a:a-r],r:r};});
  const pl={n:n,Z:Z,Y:Z.map(z=>pltRow(R,z)[4]),M:pltRest(n+1),max:c.bend*DEG,stiff:stiff,lite:lite,t:-1,due:true,least:0,skin:null,hit:null,hit0:null,hitK:null,lift:null,o:o,inn:inn,form:c.form,s:s},B=PLT.bend,yaw=easer(B.rate),dip=easer(B.tr),lie=easer(1.5);let la=0,lv=0,lq=0;
  return {L:z0-tail,nose:z0,tail:tail,Rmax:Rm,rAt:z=>Math.max(wAt(z),hAt(z)),wAt:wAt,hAt:hAt,zAt:u=>lerp(z0,tail,u),sway:false,round:true,cy:mid(zm),ride:null,H:H,zh:zh,ht:H.h/2,hy:mid(zh),zf:z0,z0:c.z1,z1:c.z2,LT:c.z1-c.z2,
    w0:wAt(c.z1)*2,w1:wAt(c.z2)*2,h0:hAt(c.z1)*2,h1:hAt(c.z2)*2,anchors:{},plates:pl,
    anim:lite||bare?null:stiff?(t,spd,st)=>{pltDue(pl,t,st.dist||0);}:(t,spd,st)=>{if(!pltDue(pl,t,st.dist||0))return;const a=yaw(t,pl.max*Math.tanh((st.turn||0)*B.k/pl.max)),v=dip(t,B.tell*(st.tell||0)),q=pl.lift?pl.lift.a*lie(t,st.low||0):0,e=Math.max(B.least,pl.least*2/(z0-tail));if(Math.abs(a-la)<e&&Math.abs(v-lv)<e&&Math.abs(q-lq)<e)return;la=a;lv=v;lq=q;pltBow(pl,a,v,q);},
    hit:hit,volume:vol,area:area,cd:0.62,jet:false};}
// ---------- the joints ----------
// where each plate is: twelve numbers a plate, the head's first (it stands still in the body's frame)
function pltRest(n){const M=new Float64Array(n*12);for(let k=0;k<n;k++)M[k*12]=M[k*12+5]=M[k*12+10]=1;return M;}
// is it time to look at it again, d m off: its limbs go by the same answer (due), and by how far a piece must have moved to be drawn anew (least)
function pltDue(pl,t,d){const S=PLT.send,w=S.dt[d>S.d[1]?2:d>S.d[0]?1:0];pl.least=Math.max(S.near,S.px*d);if(w>0&&t>=pl.t&&t-pl.t<w)return pl.due=false;pl.t=t;return pl.due=true;}
// the plate a place z lies under, 0 the head
function pltOn(pl,z){let k=0;while(k<pl.n&&z<pl.Z[k])k++;return k;}
// the body bowed by a (rad, to its left as it turns left) and v (its tail up), shared out over its joints; q: a hose that hangs, raised as it lies (lift: about where, and how far)
function pltBow(pl,a,v,q){const M=pl.M,n=pl.n,F=pl.lift;if(F){const m=(n+1)*12,c=Math.cos(q),s=Math.sin(-q);M[m+5]=M[m+10]=c;M[m+6]=-s;M[m+9]=s;M[m+7]=F.y-c*F.y+s*F.z;M[m+11]=F.z-s*F.y-c*F.z;}
  for(let k=1;k<=n;k++){const A=-a*k/n,V=v*k/n,ca=Math.cos(A),sa=Math.sin(A),cv=Math.cos(V),sv=Math.sin(V),m=k*12,p=m-12,y=pl.Y[k-1],z=pl.Z[k-1];
    const X=M[p+1]*y+M[p+2]*z+M[p+3],Y=M[p+5]*y+M[p+6]*z+M[p+7],W=M[p+9]*y+M[p+10]*z+M[p+11]; // the joint, where the plate before has it
    M[m]=ca;M[m+1]=sa*sv;M[m+2]=sa*cv;M[m+4]=0;M[m+5]=cv;M[m+6]=-sv;M[m+8]=-sa;M[m+9]=ca*sv;M[m+10]=ca*cv;
    M[m+3]=X-M[m+1]*y-M[m+2]*z;M[m+7]=Y-M[m+5]*y-M[m+6]*z;M[m+11]=W-M[m+9]*y-M[m+10]*z;}
  if(pl.skin)pltDraw(pl.skin,M,0);
  if(pl.hit)for(let i=0;i<pl.hit.length;i++){const h=pl.hit[i],q=pl.hit0[i];pltPut(M,pl.hitK[i*2],q.a,h.a);pltPut(M,pl.hitK[i*2+1],q.b,h.b);}}
function pltPut(M,k,p,out){const m=k*12,x=p[0],y=p[1],z=p[2];out[0]=M[m]*x+M[m+1]*y+M[m+2]*z+M[m+3];out[1]=M[m+4]*x+M[m+5]*y+M[m+6]*z+M[m+7];out[2]=M[m+8]*x+M[m+9]*y+M[m+10]*z+M[m+11];}
// ---------- a mesh of stiff pieces ----------
// of: the piece each corner is on. Its rest is read the first time it is moved: the seat may still shift it as it is built (creatures_spec.js seatParts)
function pltSkin(mesh,of,head){mesh.userData.own=true;const g=mesh.geometry;g.attributes.position.setUsage(THREE.DynamicDrawUsage);g.attributes.normal.setUsage(THREE.DynamicDrawUsage); // own: not its kind's shared geometry (creatures_ai.js spawn)
  let R=PLT_RUNS.get(of);if(!R){R=[];for(let i=0,a=0;i<of.length;i++)if(i+1===of.length||of[i+1]!==of[a]){R.push(a,i+1,of[a]);a=i+1;}PLT_RUNS.set(of,R=Int32Array.from(R));}let a=0,b=R.length;if(head){while(a<b-3&&R[a+2]===0)a+=3;while(b>a+3&&R[b-1]===0)b-=3;}return {geo:g,runs:R,r0:a,r1:b,lo:null,ln:null,was:null};} // r0, r1: the runs that can move. The head's own (head: piece 0 stands still) is left out of it at either end, and is never sent again
const PLT_RUNS=new WeakMap(); // the runs of corners on one piece: [from, to, piece], once for a list (a kind's bodies share theirs)
// least: m. Nothing is done where no piece has moved by as much since it was last drawn: nine of its twelve numbers turn it, over about a metre, three move it
function pltDraw(S,M,least){const pa=S.geo.attributes.position,na=S.geo.attributes.normal,p=pa.array,q=na.array,R=S.runs;if(S.lo===null){S.lo=p.slice();S.ln=q.slice();S.was=new Float64Array(M.length).fill(1e9);S.geo.computeBoundingSphere();const s=S.geo.boundingSphere;if(s)s.radius*=1.15;}const lo=S.lo,ln=S.ln,W=S.was;
  let i=0;while(i<M.length&&Math.abs(M[i]-W[i])<least)i++;if(i===M.length)return;W.set(M);
  for(let r=S.r0;r<S.r1;r+=3){const m=R[r+2]*12,a=M[m],b=M[m+1],c=M[m+2],u=M[m+3],d=M[m+4],e=M[m+5],f=M[m+6],v=M[m+7],g=M[m+8],h=M[m+9],k=M[m+10],w=M[m+11];
    for(let i=R[r]*3,n=R[r+1]*3;i<n;i+=3){const x=lo[i],y=lo[i+1],z=lo[i+2],X=ln[i],Y=ln[i+1],Z=ln[i+2];p[i]=a*x+b*y+c*z+u;p[i+1]=d*x+e*y+f*z+v;p[i+2]=g*x+h*y+k*z+w;q[i]=a*X+b*Y+c*Z;q[i+1]=d*X+e*Y+f*Z;q[i+2]=g*X+h*Y+k*Z;}}
  const a=R[S.r0],n=R[S.r1-2]-a;poolUp(pa,a,n,3);poolUp(na,a,n,3);} // only from the first corner that can move to the last (util.js poolUp)
// which plate (pl: the core's, its P the body's pieces) or which piece of a list (pl null) each corner is on. On the build's tape, as the pieces' faces are (creatures_spec.js cutRanges)
function pltOf(P,pl){const T=GEO_TAPE;if(T!==null&&T.play){const r=T.list[T.i++];if(!r||!r.of)throw new Error('the build tape: entry '+(T.i-1)+' is not a list of plates');return r.of;}
  const out=[],v=V3();P.forEach((p,i)=>{const g=p.g,n=g.index?g.index.count:g.attributes.position.count,A=g.attributes.position;if(!pl){for(let k=0;k<n;k++)out.push(i);return;}
    if(p.pl==='z'){for(let k=0;k<n;k++)out.push(pltOn(pl,v.fromBufferAttribute(A,g.index?g.index.getX(k):k).applyMatrix4(p.m).z));return;}
    let k=p.pl;if(k===undefined){let z=0;for(let j=0;j<A.count;j++)z+=v.fromBufferAttribute(A,j).applyMatrix4(p.m).z/A.count;k=pltOn(pl,z);}for(let j=0;j<n;j++)out.push(k);}); // what another part put on the body goes with the plate it stands on
  const of=Uint8Array.from(out);if(T!==null)T.list.push({of:of});return of;}
// the whole body's mesh, and its hit shapes, on its plates (compile)
function pltBody(pl,mesh,of,hit){pl.skin=pltSkin(mesh,of,true);pl.hit=hit;pl.hit0=hit.map(h=>({a:h.a.slice(),b:h.b.slice()}));pl.hitK=[];for(const h of hit)pl.hitK.push(pltOn(pl,h.a[2]),pltOn(pl,h.b[2]));}
function pltMesh(ctx,L,to){const of=pltOf(L,null),m=new THREE.Mesh(merge(L),ctx.mat);(to||ctx.bf).add(m);return pltSkin(m,of,false);}
// piece i turned by R (nine numbers) about p on plate k, and moved by d
const PLR=new Float64Array(9);
function pltTurn(out,i,M,k,p,R,dx,dy,dz){const m=k*12,o=i*12;for(let r=0;r<3;r++){const a=M[m+r*4],b=M[m+r*4+1],c=M[m+r*4+2],x=a*R[0]+b*R[3]+c*R[6],y=a*R[1]+b*R[4]+c*R[7],z=a*R[2]+b*R[5]+c*R[8];out[o+r*4]=x;out[o+r*4+1]=y;out[o+r*4+2]=z;out[o+r*4+3]=a*(p[0]+dx)+b*(p[1]+dy)+c*(p[2]+dz)+M[m+r*4+3]-x*p[0]-y*p[1]-z*p[2];}}
// ---------- paddles ----------
// a hard paddle: a knuckle under the hem, then one stiff blade with a rib, broad behind it. d: out along it, e: the way its front edge looks, l long, w wide
function pltPaddle(B,c,p,d0,e0,l,w,k,sh,far){const d=pvN(d0),e=pvN(pvA(e0,d,-pvO(e0,d))),n=pvX(e,d),at=(u,v,h)=>pvA(pvA(pvA(p,d,u*l),e,v*w),n,h*w),up=at(0.5,0,-9),dn=at(0.5,0,9);
  if(far){const a=at(-0.1,0,0),f=at(0.5,0.42,0),t=at(1,-0.25,0),h=at(0.55,-0.5,0);B.quad(a,f,t,h,pvK(k,sh),up);B.quad(a,f,t,h,pvK(k,0.52*sh),dn);return;}
  const a=at(-0.1,0.2,0),b=at(-0.1,-0.2,0),m=at(0.45,-0.05,0.22),h=at(0.55,-0.5,0),f=at(0.5,0.42,0),t=at(1,-0.25,0);B.tri(a,f,m,pvK(k,1.12*sh),up);B.tri(f,t,m,pvK(k,1.05*sh),up);B.tri(t,h,m,pvK(k,0.85*sh),up);B.tri(h,b,m,pvK(k,0.92*sh),up);B.tri(b,a,m,pvK(c.joint,0.6*sh),up);B.quad(a,f,h,b,pvK(k,0.5*sh),dn);B.tri(f,t,h,pvK(k,0.55*sh),dn);}
// a row of them a side, each rowing a little after the one before it, and where there is one a row of fins down the back that lean with them
function platedOars(ctx,p){const pl=ctx.F.plates,np=Math.max(2,Math.round(p.np)),nc=Math.max(0,Math.round(p.crest)),A=[];
  for(let k=0;k<np;k++)for(const s of [1,-1]){const u=k/(np-1),z=Math.max(lerp(p.z0,p.z1,u),pl.Z[pl.n]),g=Math.sin(lerp(0.9,2.75,u))*1.02; /* none behind the last plate (a child's numbers can ask for it) */A.push({k:pltOn(pl,z),s:s,p:pltAt(pl.inn,z,p.f*s,-p.tuck),d:[s*p.ox,-p.oy,-p.oz],e:[s*0.35,0.25,1],l:p.len*Math.max(0.45,g),w:p.w*Math.max(0.5,g),ph:k*p.lag+(s<0?p.side:0),up:false});}
  for(let i=0;i<nc;i++){const g=Math.max(0.5,Math.sin(lerp(0.75,2.7,nc>1?i/(nc-1):0))),j=Math.min(pl.n,Math.round(lerp(1,pl.n-1,nc>1?i/(nc-1):0))),z=pl.Z[j]-0.02*pl.s;A.push({k:j+1,s:1,p:pltAt(pl.o,z,0,-0.06*pl.s),d:[0.1*Math.sin(i*1.1),0.58,-1],e:[0,0.8,0.6],l:p.cl*g,w:p.cw*g,ph:i*p.lag,up:true});}
  const thrust=np*2*p.len*p.w*Math.sqrt(p.w*(ctx.beat[0]+ctx.beat[1]))*0.55, // the narrower the blade, the more of the water slips round it
    area=np*p.w*p.len*0.06;
  if(!ctx.bf||ctx.fp)return {thrust:thrust,area:area,fins:ctx.fp?A.map(a=>pltFin(a)):null}; // v11.262: each a plate that steadies
  const pal=ctx.pal;if(pl.stiff)return Object.assign({thrust:thrust,area:area,fins:null},pltRows(ctx,p,A));
  const S=pltMesh(ctx,A.map(a=>pltPart(pal.flap,undefined,B=>pltPaddle(B,pal,a.p,a.d,a.e,a.l,a.w,pal.flap,a.up?1.3:1,!!ctx.far)))),M=new Float64Array(A.length*12),ck=ctx.clock(ctx.beat[0],ctx.beat[1]);
  const inn=easer(3),lie=easer(1.5); // lie: it lies on the ground, and they are still
  return {thrust:thrust,area:area,fins:null,anim:(t,spd,st)=>{if(!pl.due)return;const shut=inn(t,st.soft||0),k=p.amp*(0.35+0.65*Math.min(1,spd))*(1-shut)*(1-lie(t,st.low||0)),ph=ck(t,spd),R=PLR,cl=Math.cos(shut),sl=Math.sin(shut); // shut: drawn in, laid back along the hull (a body near its moult, or one that holds itself shut)
    for(let i=0;i<A.length;i++){const a=A[i],q=ph-a.ph,s=a.s;if(a.up){const x=0.35*k*Math.sin(q),c=Math.cos(x),n=Math.sin(x);R[0]=c;R[1]=-n;R[2]=0;R[3]=n;R[4]=c;R[5]=0;R[6]=0;R[7]=0;R[8]=1;} // a fin leans to either side
      else{const x=s*k*Math.sin(q),y=s*(0.2+k*0.9*Math.cos(q)),cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y);R[0]=cx*cy;R[1]=-sx;R[2]=cx*sy;R[3]=sx*cy;R[4]=cx;R[5]=sx*sy;R[6]=-sy;R[7]=0;R[8]=cy; // down and back, up and forward
        if(shut>0.001)for(let j=0;j<3;j++){const u=R[3+j],v=R[6+j];R[3+j]=cl*u-sl*v;R[6+j]=sl*u+cl*v;}}
      pltTurn(M,i,pl.M,a.k,a.p,R,0,0,0);}
    pltDraw(S,M,pl.least);}};}
// a stiff body's: the row of a side is one piece and beats as one, turned by its node, so nothing of it is moved by the processor. From far off, half as many twice as wide
function pltRows(ctx,p,A){const G=[],pal=ctx.pal,y=A[0].p[1];for(const s of [1,-1]){const L=A.filter((a,i)=>a.s===s&&!a.up&&(!ctx.far||(i>>1)%2===0)),x=A.reduce((a,b)=>a+Math.abs(b.p[0]),0)/A.length*s,N=new THREE.Group();N.position.set(x,y,0);N.add(new THREE.Mesh(merge([pltPart(pal.flap,undefined,B=>{for(const a of L)pltPaddle(B,pal,[Math.min(0,(a.p[0]-x)*s)*s,a.p[1]-y,a.p[2]],a.d,a.e,a.l,a.w*(ctx.far?1.8:1),pal.flap,1,true);})]),ctx.mat));ctx.bf.add(N);G.push({N:N,s:s});}
  const ck=ctx.clock(ctx.beat[0],ctx.beat[1]);return {anim:(t,spd,st)=>{const k=st.low||st.soft?0:p.amp*(0.35+0.65*Math.min(1,spd)),q=Math.sin(ck(t,spd));for(const g of G)g.N.rotation.z=g.s*k*q;}};}
function pltFin(a){const d=pvN(a.d),e=pvN(pvA(a.e,d,-pvO(a.e,d))),n=pvX(e,d),c=pvA(a.p,d,a.l*0.5),across=Math.abs(d[2])<=Math.abs(e[2]);return {S:a.l*a.w*0.6,b:across?a.l:a.w,c:across?a.w*0.6:a.l,t:a.w*0.1,x:c[0],y:c[1],z:c[2],nx:n[0],ny:n[1],nz:n[2],own:false};} // as creatures_spec.js finPlate
// ---------- legs ----------
// a limb's length as a four-sided tube from a to b, r its thickness at each end; side: across it
function pltTube(B,a,b,ra,rb,side,col,ends,three){const d=pvN(pvS(b,a)),y=pvX(side,d),C=three?[[0,1.2],[-1.1,-0.6],[1.1,-0.6]]:[[0,1.25],[-1.1,0.1],[0,-1.1],[1.1,0.1]],n=C.length,ring=(p,r)=>C.map(v=>pvA(pvA(p,side,v[0]*r),y,v[1]*r)),S=ring(a,ra),E=ring(b,rb),m=pvL(a,b,0.5);for(let k=0;k<n;k++){const w=(k+1)%n;B.quad(S[k],S[w],E[w],E[k],pvK(col,k===1||k===2?0.9:1.06),m);}const cap=(Q,k,to)=>n===3?B.tri(Q[0],Q[1],Q[2],pvK(col,k),to):B.quad(Q[0],Q[1],Q[2],Q[3],pvK(col,k),to);if(ends)cap(E,0.8,a);if(ends===2)cap(S,0.6,b);}
// a few short pointed legs held in under the plates of one that swims, each stiff on its plate (small)
function platedStubs(ctx,p){const F=ctx.F,pl=F.plates,n=Math.max(1,Math.round(p.n)),c=ctx.pal;if(ctx.bf&&!ctx.fp&&!ctx.far)for(let k=0;k<n;k++)for(const s of [1,-1]){const z=p.z+k*p.dz,h=pltAt(pl.inn,z,p.f*s,-p.tuck),g=lerp(1,0.7,n>1?k/(n-1):0),K=[h[0]+s*p.kx*g,h[1]+p.ky*g,z-0.1*p.kx],E=[h[0]+s*p.fx*g,h[1]+p.fy*g,z-0.5*p.kx*g];ctx.P.push(pltPart(c.leg,pltOn(pl,z),B=>{pltTube(B,h,K,p.wl*g,p.wl*0.85*g,[0,0,1],c.leg,true);pltRod(B,K,E,p.wl*0.95*g,pvK(c.leg,0.85));}));}
  return {legs:true,leg:Math.abs(p.fy),thrust:n*F.w1*F.h1*2};}
// walking legs, a pair to a plate: a thigh and a shin, the foot on the ground while the body goes on over it, then up and forward. A wave runs along them; a turning body steps further on its outside
function platedLegs(ctx,p){const F=ctx.F,pl=F.plates,n=Math.max(1,Math.round(p.n)),L=[],size=(ctx.spec&&ctx.spec.size||1)*0.5/(ctx.spec&&ctx.spec.s||1);
  for(let k=0;k<n;k++)for(const s of [1,-1]){const u=n>1?k/(n-1):0,z=p.z+k*p.dz,h=pltAt(pl.inn,z,p.f*s,-p.tuck),x=Math.abs(h[0]),g=pl.lite?1:lerp(1,0.72,u),w=p.wl*lerp(1,0.66,u*u),A=[s*x*0.62,h[1]+p.hy,z+0.15*pl.s/2],fz=p.fan?p.fan*(1-2*u):0,K=[s*(x+p.kx*g),h[1]+p.ky,z+0.06*pl.s+fz*0.45],E=[s*(x+p.fx*g),p.floor,z-0.05*pl.s+fz];
    L.push({k:pltOn(pl,z),s:s,A:A,K:K,E:E,w:w,x:E[0],ph:k*p.step+(s<0?p.side:0),l1:pvD(A,K),l2:pvD(K,E),d1:pvN(pvS(K,A)),d2:pvN(pvS(E,K)),h:null,f:0});}
  const leg=Math.max(...L.map(a=>a.l1+a.l2)),out={legs:true,leg:leg,thrust:n*2*p.wl*(p.kx+p.fx)*3,mass:n*2*p.wl*p.wl*leg*1.5};
  if(!ctx.bf||ctx.fp)return out;
  const pal=ctx.pal,far=!!ctx.far,parts=[];for(const a of L){const side=pvN(pvX(a.d1,a.d2)),b=a.w*0.55;
    parts.push(pltPart(pal.leg,undefined,B=>{if(far){pltRod(B,a.K,a.A,a.w,pal.leg);return;}if(pl.lite){pltTube(B,a.A,a.K,a.w*0.8,a.w,side,pal.leg,true,true);return;}pltTube(B,a.A,pvA(a.K,a.d1,-b),a.w*0.8,a.w*0.92,side,pal.leg);pltTube(B,pvA(a.K,a.d1,-b),pvA(a.K,a.d2,b),a.w*0.98,a.w*0.9,side,pvK(pal.joint,0.7));}));
    parts.push(pltPart(pal.leg,undefined,B=>{if(far||pl.lite)pltRod(B,pl.lite?pvA(a.K,a.d2,-b*0.6):a.K,a.E,a.w*(far?1:1.15),pvK(pal.leg,0.94));else pltTube(B,pvA(a.K,a.d2,b*0.5),a.E,a.w*0.86,a.w*0.13,side,pvK(pal.leg,0.94));}));}
  const S=pltMesh(ctx,parts),M=new Float64Array(parts.length*12),I=pltRest(1),H=[0,0,0],W=[0,0,0],on=easer(4),ends=[0,1,L.length-2,L.length-1];let lt=-1,f=0;
  // the ground goes by under each foot at a speed of its own: back as the body goes on, and across under its two ends as it turns. They step in one time, each as far as its own ground has gone while it was down
  return Object.assign(out,{anim:(t,spd,st)=>{if(pl.lite?!pltDue(pl,t,st.dist||0):!pl.due)return; /* a small one's body has nothing to move and does not ask for them */const dt=lt<0?0:clamp(t-lt,0,0.1);lt=t;const v=spd*size,w=st.turn||0,D=p.duty;let V=1e-4;for(const i of ends){const E=L[i].E;V=Math.max(V,Math.hypot(w*E[2],w*E[0]-v));}
    const go=on(t,Math.min(1,V/p.pace)),step=Math.max(0.05,go)*p.stride,K=step/V;f+=D/K*dt;
    for(let i=0;i<L.length;i++){const a=L[i],q0=f-a.ph/TAU,q=q0-Math.floor(q0),j=i*2;let d0,up=0;if(q<D)d0=q/D-0.5;else{const e=(q-D)/(1-D);d0=0.5-smooth(0,1,e);up=Math.sin(Math.PI*e);}
      pltPut(pl.M,a.k,a.A,H);pltPut(pl.M,a.k,a.E,W);W[0]-=w*a.E[2]*K*d0;W[1]=a.E[1]+up*p.lift*go;W[2]+=(w*a.E[0]-v)*K*d0; // the hip where its plate has it, the foot on the ground under the body
      pltBend(M,j,I,a,H,W,0.55);}
    pltDraw(S,M,pl.least);}});}
// a leg as one stiff bent piece through the points Q, three-sided, r its thickness at each, closed to a point at the foot
function pltLimb(B,Q,r,side,col,far){const n=Q.length,R=Q.slice(0,n-1).map((q,i)=>{const d=pvN(pvS(Q[i+1],i?Q[i-1]:q)),y=pvX(side,d);return [[0,1.2],[-1.1,-0.6],[1.1,-0.6]].map(v=>pvA(pvA(q,side,v[0]*r[i]),y,v[1]*r[i]));});
  for(let i=0;i<n-2;i++){const m=pvL(Q[i],Q[i+1],0.5);for(let k=0;k<3;k++){const w=(k+1)%3;B.quad(R[i][k],R[i][w],R[i+1][w],R[i+1][k],pvK(col,(k===1?0.72:1.04)*(i?0.94:1)),m);}}
  const a=R[n-2],m=pvL(Q[n-2],Q[n-1],0.3);for(let k=0;k<3;k++)B.tri(a[k],a[(k+1)%3],Q[n-1],pvK(col,(k===1?0.66:0.96)),m);}
// Walking legs of a low animal (pace): every other one of each side with the ones between them of the other, and so two sets, each one stiff piece moved by its node. A set that is down stands where it stood on the ground while the
// body goes on over it and turns over it; then it is lifted and carried forward. Their hips are out of sight under the plates, where a set slides; nothing of it is moved by the processor
function platedPace(ctx,p){const F=ctx.F,pl=F.plates,n=Math.max(1,Math.round(p.n)),size=(ctx.spec&&ctx.spec.size||1)*0.5/(ctx.spec&&ctx.spec.s||1),L=[];
  for(let k=0;k<n;k++)for(const s of [1,-1]){const u=n>1?k/(n-1):0,z=p.z+k*p.dz,h=pltAt(pl.inn,z,p.f*s,-p.tuck),x=Math.abs(h[0]),fz=p.fan*(1-2*u),A=[s*x*0.62,h[1]+p.hy,z],K=[s*(x+p.kx),h[1]+p.ky,z+fz*0.5],E=[s*(x+p.fx),p.floor,z+fz];L.push({g:(k+(s<0?1:0))%2,s:s,Q:[A,K,[lerp(K[0],E[0],0.62),lerp(K[1],E[1],0.5),lerp(K[2],E[2],0.42)],E],E:E});}
  const leg=Math.max(...L.map(a=>pvD(a.Q[0],a.Q[1])+pvD(a.Q[1],a.E))),out={legs:true,leg:leg,thrust:n*2*p.wl*(p.kx+p.fx)*3,mass:n*2*p.wl*p.wl*leg*1.5};
  if(!ctx.bf||ctx.fp)return out;
  const c=ctx.pal,w=p.wl,draw=a=>pltPart(c.leg,0,B=>pltLimb(B,ctx.far?[a.Q[0],a.Q[1],a.E]:a.Q,ctx.far?[w,w]:[w*0.9,w,w*0.72],[0,0,1],c.leg));
  if(ctx.far){for(const a of L)ctx.P.push(draw(a));return out;}
  const N=[0,1].map(g=>{const o=new THREE.Mesh(merge(L.filter(a=>a.g===g).map(draw)),ctx.mat);ctx.bf.add(o);return o;}),on=easer(4),ends=[L[0],L[1],L[L.length-2],L[L.length-1]];let lt=-1,f=0;
  return Object.assign(out,{anim:(t,spd,st,B)=>{const sc=B&&B.body?B.body.scale:null; // what draws itself in under its leaves draws its legs in with it (platedLeaves)
    const dt=lt<0?0:clamp(t-lt,0,0.1);lt=t;const v=spd*size,tw=st.turn||0,D=p.duty;let V=1e-4;for(const a of ends)V=Math.max(V,Math.hypot(tw*a.E[2],tw*a.E[0]-v));
    const go=on(t,Math.min(1,V/p.pace)),step=Math.max(0.05,go)*p.stride,K=step/V;f+=D/K*dt; // as platedLegs: K is how long a set is down, and the ground goes by under it at V
    for(let g=0;g<2;g++){const q0=f+g*0.5,q=q0-Math.floor(q0);let d0,up=0;if(q<D)d0=q/D-0.5;else{const e=(q-D)/(1-D);d0=0.5-smooth(0,1,e);up=Math.sin(Math.PI*e);}const o=N[g];o.position.y=up*p.lift*go;o.position.z=-v*K*d0;o.rotation.y=-tw*K*d0;if(sc)o.scale.set(sc.x,sc.y,sc.z);}}});}
// The hook's (grip): long, jointed once, the last joint a hook. Lying against the rock it stands on they are spread over it, bent out and down; in the open water they hang up over it, as if there were something there to hold; letting go they are
// thrown forward and wide, a ring of hooks with the mouth in the middle, and shut on what is in it (tell: when)
function platedGrip(ctx,p){const F=ctx.F,pl=F.plates,n=Math.max(1,Math.round(p.n)),L=[];
  for(let k=0;k<n;k++)for(const s of [1,-1]){const u=n>1?k/(n-1):0,z=p.z+k*p.dz,h=pltAt(pl.inn,z,p.f*s,-p.tuck),x=Math.abs(h[0]),fz=p.fan*(1-2*u),A=[s*x*0.62,h[1]+p.hy,z],g=k===1?1:0.9,K=[s*(x+p.kx*g),h[1]+p.ky,z+fz*0.45],E=[s*(x+p.fx*g),p.floor,z+fz],nz=F.nose;
    L.push({s:s,A:A,K:K,E:E,l1:pvD(A,K),l2:pvD(K,E),d1:pvN(pvS(K,A)),d2:pvN(pvS(E,K)),h:pvN(pvX(pvS(K,A),pvS(E,K))),ph:k*2.1+(s<0?1.3:0),
      up:[s*(x+p.fx*0.62*g),p.up,z+fz*0.7],out:[s*(x+p.fx*(u<0.4?0.52:u<0.7?0.66:0.5)),u<0.4?0.5*p.up:u<0.7?-0.55*p.up:0.5*p.up,u<0.4?nz+0.28*p.fx:u<0.7?nz-0.1*p.fx:z+0.45*p.fx],shut:[s*x*(u<0.7?0.5:1.4),u<0.4?0.1*p.up:u<0.7?-0.16*p.up:0.35*p.up,u<0.4?nz+0.2*p.fx:u<0.7?nz+0.05*p.fx:z+0.6*p.fx]});}
  const leg=Math.max(...L.map(a=>a.l1+a.l2)),out={legs:true,leg:leg,reach:p.fx*0.8,thrust:n*2*p.wl*(p.kx+p.fx)*2,mass:n*2*p.wl*p.wl*leg*1.5};
  if(!ctx.bf||ctx.fp)return out;
  const pal=ctx.pal,far=!!ctx.far,parts=[];for(const a of L){const side=pvN(pvX(a.d1,a.d2)),b=p.wl*0.55,w=p.wl;
    parts.push(pltPart(pal.leg,undefined,B=>{if(far){pltRod(B,a.K,a.A,w,pal.leg);return;}pltTube(B,a.A,pvA(a.K,a.d1,-b),w*0.8,w*0.9,side,pal.leg);pltTube(B,pvA(a.K,a.d1,-b),pvA(a.K,a.d1,b*0.9),w*1.04,w*1.04,side,pvK(pal.joint,0.7),1);}));
    parts.push(pltPart(pal.leg,undefined,B=>{if(far){pltRod(B,a.K,a.E,w,pvK(pal.leg,0.94));return;}const T=pvA(a.E,a.d2,-p.hook),y=pvX(side,a.d2),in1=pvO(y,[-a.s,0,0])<0?-1:1;pltTube(B,a.K,T,w*0.88,w*0.5,side,pvK(pal.leg,0.94));
      pltLimb(B,[pvA(T,a.d2,-w*0.3),pvA(pvA(T,a.d2,p.hook*0.66),y,-in1*p.hook*0.14),pvA(a.E,y,in1*p.hook*0.42)],[w*0.56,w*0.42],side,pvK(pal.joint,0.75));}));}
  const S=pltMesh(ctx,parts),M=new Float64Array(parts.length*12),I=pltRest(1),H=[0,0,0],W=[0,0,0],on=easer(5),open=easer(13),shut=easer(9);
  return Object.assign(out,{anim:(t,spd,st)=>{if(!pl.due)return;const k=st.strike||0,lie=far?1:on(t,st.low||0),o=open(t,k>0.5?1:0),c=shut(t,k>0.5&&st.tell>0.5?1:0),go=(1-lie)*(1-o),wv=p.wob*(1+2*Math.min(1,spd));
    for(let i=0;i<L.length;i++){const a=L[i],b=Math.sin(t*(0.9+1.6*Math.min(1,spd))+a.ph)*wv*go*p.fx;for(let r=0;r<3;r++){H[r]=a.A[r];const r0=lerp(a.up[r],a.E[r],lie);W[r]=lerp(r0+(r===2?b:0),lerp(a.out[r],a.shut[r],c),o);}
      pltBend(M,i*2,I,a,H,W,lerp(0.1,1,lie)*(1-o)+0.6*o);}
    pltDraw(S,M,pl.least);}});}
// the two joints of leg a put where its hip is at H and its foot at W (each from its rest A, K, E): the knee out, and up by this much
function pltBend(M,j,I,a,H,W,ny){let x=W[0]-H[0],y=W[1]-H[1],z=W[2]-H[2],d=Math.hypot(x,y,z);const most=(a.l1+a.l2)*0.995,k=d>most?most/d:1;x*=k;y*=k;z*=k;d*=k;const c=(a.l1*a.l1-a.l2*a.l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,a.l1*a.l1-c*c));x/=d;y/=d;z/=d;
  const e=a.s*x+ny*y;let n0=a.s-e*x,n1=ny-e*y,n2=-e*z;const nl=Math.hypot(n0,n1,n2)||1;n0/=nl;n1/=nl;n2/=nl;const sx=n1*z-n2*y,sy=n2*x-n0*z,sz=n0*y-n1*x;n0=x*c+n0*h;n1=y*c+n1*h;n2=z*c+n2*h; // s: the joint's own pin
  const aim=(d1,px,py,pz)=>{if(a.h)pltPin(PLR,d1,a.h,px,py,pz,sx,sy,sz);else pltAim(PLR,d1,px,py,pz);};
  aim(a.d1,n0/a.l1,n1/a.l1,n2/a.l1);pltTurn(M,j,I,0,a.A,PLR,H[0]-a.A[0],H[1]-a.A[1],H[2]-a.A[2]);
  aim(a.d2,(x*d-n0)/a.l2,(y*d-n1)/a.l2,(z*d-n2)/a.l2);pltTurn(M,j+1,I,0,a.K,PLR,H[0]+n0-a.K[0],H[1]+n1-a.K[1],H[2]+n2-a.K[2]);}
// the turn that takes the way d and the pin h (square to it) to the way x and the pin s: for a leg that is flung right over, where the shortest turn has no side to go by
function pltPin(R,d,h,x0,x1,x2,s0,s1,s2){const n0=d[1]*h[2]-d[2]*h[1],n1=d[2]*h[0]-d[0]*h[2],n2=d[0]*h[1]-d[1]*h[0],m0=x1*s2-x2*s1,m1=x2*s0-x0*s2,m2=x0*s1-x1*s0;
  R[0]=x0*d[0]+s0*h[0]+m0*n0;R[1]=x0*d[1]+s0*h[1]+m0*n1;R[2]=x0*d[2]+s0*h[2]+m0*n2;R[3]=x1*d[0]+s1*h[0]+m1*n0;R[4]=x1*d[1]+s1*h[1]+m1*n1;R[5]=x1*d[2]+s1*h[2]+m1*n2;R[6]=x2*d[0]+s2*h[0]+m2*n0;R[7]=x2*d[1]+s2*h[1]+m2*n1;R[8]=x2*d[2]+s2*h[2]+m2*n2;}
// ---------- the scuttle's leaves (valves, leaves) ----------
// Hard leaves round one collar on the back, each over the next ones' gaps, lifted to walk and pressed to the rock to hide. A leaf is one stiff piece and turns about its root: they are drawn anew only while they go down or up, a second of it; its breath at rest is the node's
function platedLeaves(ctx,p){const c=ctx.pal,T=PLT.leaves,R=p.R,n=Math.max(4,Math.round(p.n)),far=!!ctx.far,H=T.h*R,N=new THREE.Group(),out=[],W=[],lin=c.lining||c.rim;
  const reach=a=>{let i=1;while(i<T.at.length-1&&a>T.at[i][0])i++;const q=T.at[i-1],w=T.at[i],k=clamp((a-q[0])/(w[0]-q[0]),0,1);return [lerp(q[1],w[1],k)*R,lerp(q[2],w[2],k)];};
  const turn=(v,e,a)=>{const r=[v[0],v[1]-H+0.02*R,v[2]],co=Math.cos(a),si=Math.sin(a),k=pvO(r,e)*(1-co),x=pvX(e,r);return [r[0]*co+x[0]*si+e[0]*k,H-0.02*R+r[1]*co+x[1]*si+e[1]*k,r[2]*co+x[2]*si+e[2]*k];};
  for(let i=0;i<n*2;i++){const inn=i%2===1;if(far&&inn)continue;const f=i*180/n,a0=(f>180?f-360:f),s=a0<0?-1:1,a=Math.min(180,Math.abs(a0)+3*Math.sin(Math.abs(a0)*DEG)),[l0,op]=reach(a),l=l0*(inn?T.in[0]:1),w=T.w*R*(inn?T.in[1]:1)*(8/n),u=[Math.sin(a*DEG)*s,0,Math.cos(a*DEG)],e=[Math.cos(a*DEG)*s,0,-Math.sin(a*DEG)],ly=inn?0:T.lay*R,r0=T.r*R;
      const J=far?[T.st[0],T.st[2],T.st[3]]:T.st,X=far?[-1,0,1]:[-1,0,0.76,1],G=X.map((x,i)=>J.map(([q,b])=>{const r=r0+(l-r0)*q,y=(H-0.012*R)*(1-Math.pow(q,1.55))+ly*(q<1?1:0.35)+(i===1?T.rid*R*b:0);return [u[0]*r+e[0]*w*b*x,y,u[2]*r+e[2]*w*b*x];})),K=(v)=>turn(v,e,-s*op*DEG),V=G.map(g=>g.map(K)),m=J.length-1;W.push([e,s*op*DEG]);out.push(pltPart(c.shell,0,B=>{
      for(let j=0;j<m;j++){const g=G[1][j],dn=K([g[0]-u[0]*0.5*R,g[1]-R,g[2]-u[2]*0.5*R]),hi=K([g[0]+u[0]*0.5*R,g[1]+R,g[2]+u[2]*0.5*R]);
        for(let i=0;i<X.length-1;i++)B.quad(V[i][j],V[i][j+1],V[i+1][j+1],V[i+1][j],i===2?pvK(c.seam,1.5):pvK(c.shell,(i?1.08:0.92)*(j%2?0.94:1.06)*(inn?0.82:1)),dn);
        B.quad(V[0][j],V[0][j+1],V[X.length-1][j+1],V[X.length-1][j],pvK(lin,0.85),hi);}}));} // its under side: a flat sheet from edge to edge, so a leaf is closed
  out.push(pltSolid(()=>[[H-0.28*R,0.05],[H+0.03*R,0.07],[H+0.05*R,0.02]].map(([y,r])=>Array.from({length:far?5:7},(_,i)=>[Math.sin(i/(far?5:7)*TAU)*r*R,y,Math.cos(i/(far?5:7)*TAU)*r*R])),c.shell,0,{tone:i=>i?1.15:0.6}));
  N.position.set(0,0,p.z0);ctx.g.add(N);if(far){N.add(new THREE.Mesh(merge(out),ctx.mat));return {set:()=>{}};}
  const S=pltMesh(ctx,out,N),M=new Float64Array(out.length*12),I=pltRest(1),A=[0,H-0.02*R,0],D=T.body;M.set(I,W.length*12);let was=0;
  return {set:(k,body)=>{const u=clamp(1-k/0.9,0,1),b=Math.max(0,k-0.9)*1.3;N.scale.y=lerp(1,T.shut,u)*(1-b);N.position.y=H*b;if(body)body.scale.set(lerp(1,D[0],u),lerp(1,D[1],u),lerp(1,D[2],u));
    if(Math.abs(u-was)<0.002&&!(u===0&&was>0))return;was=u;for(let i=0;i<W.length;i++){const e=W[i][0],a=W[i][1]*u,s=Math.sin(a),c=Math.cos(a),q=1-c,x=e[0],z=e[2];PLR[0]=c+x*x*q;PLR[1]=-z*s;PLR[2]=x*z*q;PLR[3]=z*s;PLR[4]=c;PLR[5]=-x*s;PLR[6]=x*z*q;PLR[7]=x*s;PLR[8]=c+z*z*q;pltTurn(M,i,I,0,A,PLR,0,0,0);}pltDraw(S,M,0);}};}
// its two scrapers (comb, hoes): an arm, and a broad plate that hangs from it, its lower edge the scraper; side by side before the mouth, and drawn in under the leaves when those come down
function platedHoes(ctx,p){const c=ctx.pal,S=p.len,far=!!ctx.far,o=pltPart(c.plate,0,B=>{for(const s of [1,-1]){const z=(s>0?0.05:-0.02),A=[[0.15,0.205,-0.34,0.060],[0.245,0.238,-0.025+z,0.044]].map(q=>[0,1,2].map(i=>{const k=i/3*TAU;return [s*(q[0]+Math.sin(k)*q[3])*S,(q[1]+Math.cos(k)*q[3])*S,q[2]*S];})),m=[s*0.2*S,0.218*S,-0.18*S];for(let i=0;i<3;i++){const k=(i+1)%3;B.quad(A[0][i],A[0][k],A[1][k],A[1][i],pvK(c.leg,0.95),m);}B.tri(A[0][0],A[0][1],A[0][2],pvK(c.leg,0.6),A[1][0]);
      const Q=[[0.245,0.262,-0.065,0.046,0.050],[0.235,0.165,0.035,0.072,0.034],[0.205,0.060,0.045,0.098,0.022],[0.190,0.004,0,0.094,0.006]].filter((_,i)=>!far||i!==2).map(q=>[[q[0]-q[3],q[2]],[q[0]+q[3],q[2]-0.030]].map(v=>[[s*v[0]*S,q[1]*S,(v[1]+z+q[4])*S],[s*v[0]*S,q[1]*S,(v[1]+z-q[4])*S]])),h=[s*0.215*S,0.13*S,(z-0.02)*S],J=Q.length-1;
      for(let j=0;j<J;j++){const a=Q[j],b=Q[j+1],k=j===J-1?c.claw:pvK(c.plate,j?1:1.18),h=pvL(pvL(a[0][0],a[1][1],0.5),pvL(b[0][0],b[1][1],0.5),0.5);B.quad(a[0][0],a[1][0],b[1][0],b[0][0],k,h);B.quad(a[0][1],a[1][1],b[1][1],b[0][1],pvK(k,0.9),h);B.quad(a[0][0],a[0][1],b[0][1],b[0][0],pvK(k,0.8),h);B.quad(a[1][0],a[1][1],b[1][1],b[1][0],pvK(k,0.8),h);}
      B.quad(Q[0][0][0],Q[0][0][1],Q[0][1][1],Q[0][1][0],c.joint,h);B.quad(Q[J][0][0],Q[J][0][1],Q[J][1][1],Q[J][1][0],c.claw,h);}});
  const m=new THREE.Mesh(merge([o]),ctx.mat);m.position.set(0,p.y,p.z);ctx.bf.add(m);const inn=easer(5);return {filter:0,anim:(t,spd,st)=>{const k=inn(t,st.soft?1:0);m.position.z=p.z-0.54*S*k;m.position.y=p.y+0.02*S*k;}};}
// a row of small legs that beat as one, from a pair to a plate (swim): the two rows one piece, rocked by its node
function platedSwim(ctx,p){const pl=ctx.F.plates,n=Math.max(1,Math.round(p.n)),c=ctx.pal,zc=p.z+(n-1)*p.dz/2,out={paddle:true,thrust:n*p.ll*p.wl*4,area:n*p.ll*p.wl};if(!ctx.bf||ctx.fp||ctx.far)return out;
  const m=new THREE.Mesh(merge([pltPart(c.leg,undefined,B=>{for(const s of [1,-1])for(let k=0;k<n;k++){const z=p.z+k*p.dz-zc,a=[s*p.x,0,z],t=[s*(p.x+Math.sin(p.splay*DEG)*p.ll),-Math.cos(p.splay*DEG)*p.ll,z-0.35*p.ll],b=pvA(a,[0,0,1],p.wl),d=pvA(a,[0,0,1],-p.wl);for(const q of [9,-9])B.tri(b,d,t,pvK(c.leg,q*s<0?1:0.6),[a[0]+q,a[1],a[2]]);}})]),ctx.mat);m.position.set(0,p.y,zc);ctx.bf.add(m);
  const ck=ctx.clock(ctx.beat[0]*1.6,ctx.beat[1]*1.6);return Object.assign(out,{anim:(t,spd)=>{m.rotation.x=0.32*Math.sin(ck(t,spd));}});}
// the flicker's tail (abdomen): n plates and a fan, drawn curled under, one piece that beats with its swimming and is flung under it as it bolts
function platedAbdomen(ctx,p){const c=ctx.pal,F=ctx.F,pl=F.plates,n=Math.max(1,Math.round(p.n)),far=!!ctx.far,X=[];let y=0,z=0,a=p.curl*0.5;for(let k=0;k<=n;k++){X.push([y,z,a]);a+=p.curl;z-=p.seg*Math.cos(a);y-=p.seg*Math.sin(a);}
  const e=X[n],W=k=>p.w0-k*p.dw,out={thrust:p.w0*p.seg*n*p.flick*0.5,fins:ctx.fp?[-1,0,1].map(i=>finPlate(p.w0*0.43,0.01,p.seg,[{p:[i*p.w0*0.29,e[0],e[1]-p.seg*0.5],r:[-e[2],i*0.3,0]},{p:[0,p.y,p.z]}])):null,extent:[p.z-p.seg*n,p.z]};if(!ctx.bf||ctx.fp)return out;
  const m=new THREE.Mesh(merge([pltPart(c.shell,undefined,B=>{const ring=(k,g)=>{const q=X[k],w=W(k)*g,d=[0,-Math.sin(q[2]),-Math.cos(q[2])],u=[0,Math.cos(q[2]),-Math.sin(q[2])],o=[0,q[0],q[1]];return [[-1,-0.35],[-0.8,0.55],[0,1],[0.8,0.55],[1,-0.35]].map(v=>pvA(pvA(o,[1,0,0],v[0]*w),u,v[1]*w*0.9));};
      const step=far?n:1;for(let k=0;k<n;k+=step){const A=ring(k,1),E=ring(k+step,far?0.8:1.1),N=k+step<n?ring(k+step,1):null,q=[0,(X[k][0]+X[k+step][0])/2,(X[k][1]+X[k+step][1])/2],o=[0,X[k+step][0],X[k+step][1]];for(let i=0;i<5;i++){const j=(i+1)%5;B.quad(A[i],A[j],E[j],E[i],i===4?pvK(c.flesh,0.8):pvK(c.shell,(i===0||i===3?0.84:1.08)*(k%2?0.94:1.03)),q);if(!N)B.tri(E[i],E[j],o,pvK(c.seam,1.4),q);else if(i<4)B.quad(E[i],E[j],N[j],N[i],pvK(c.seam,1.4),q);}if(k===0)for(let i=0;i<5;i++)B.tri(A[i],A[(i+1)%5],[0,0,0.02],c.seam,q);}
      for(const i of far?[0]:[-1,0,1]){const o=[i*p.w0*0.2,e[0],e[1]+p.seg*0.2],d=pvN([i*0.5,-Math.sin(e[2]),-Math.cos(e[2])]),x=pvN(pvX(d,[0,1,0.01])),l=p.seg*(far?1.5:1.7),w=p.w0*(far?0.7:0.34),g=pvA(pvA(o,d,l*0.62),x,w),h=pvA(pvA(o,d,l*0.62),x,-w),t=pvA(o,d,l);const to=pvA(o,[0,1,0],-9);B.tri2(o,g,t,c.flap,pvK(c.flap,0.66),to);B.tri2(o,t,h,pvK(c.flap,0.9),pvK(c.flap,0.6),to);}})]),ctx.mat);
  m.position.set(0,p.y,p.z);ctx.bf.add(m);const ck=ctx.clock(ctx.beat[0],ctx.beat[1]);return Object.assign(out,{anim:(t,spd,st)=>{m.rotation.x=p.amp*Math.sin(ck(t,spd))-p.flick*(st.strike||0);}});}
// the picker's (mouth, peck): a hose of a few lapped rings that hangs from under the shield and is swung down to peck
function platedPeck(ctx,p){const c=ctx.pal,far=!!ctx.far,n=far?1:3,L=p.len,d=pvN([0,-p.dip,1]),x=[1,0,0],y=pvX(d,x),ring=(u,k)=>Array.from({length:far?3:5},(_,i)=>{const a=(i+0.5)/(far?3:5)*TAU,r=p.r*lerp(1.15,0.6,u)*k;return pvA(pvA(pvK(d,L*u),x,Math.cos(a)*r),y,-Math.sin(a)*r);});
  const m=new THREE.Mesh(merge([pltPart(c.flesh,undefined,B=>{for(let k=0;k<n;k++){const S=ring(k/n,0.84),E=ring((k+1)/n,1.08),N=k+1<n?ring((k+1)/n,0.84):null,q=pvK(d,L*(k+0.5)/n),e=pvK(d,L*(k+1)/n),J=S.length;for(let i=0;i<J;i++){const j=(i+1)%J;B.quad(S[i],S[j],E[j],E[i],pvK(c.shell,(i<J/2?0.68:1.04)*(k%2?0.93:1.03)),q);if(N)B.quad(E[i],E[j],N[j],N[i],pvK(c.seam,1.3),q);else B.tri(E[i],E[j],pvA(e,d,far?0:-p.r*0.3),pvK(c.seam,1.2),q);if(k===0)B.tri(S[i],S[j],pvK(d,-p.r*0.4),c.seam,q);}}})]),ctx.mat);
  m.position.set(0,p.y,p.z);m.userData.root=true;ctx.bf.add(m);return {anim:(t,spd,st)=>{m.rotation.x=p.pk*(st.strike||0)+p.wob*Math.sin(t*0.7);},reach:L};}
function pltAim(R,a,x,y,z){const vx=a[1]*z-a[2]*y,vy=a[2]*x-a[0]*z,vz=a[0]*y-a[1]*x,c=a[0]*x+a[1]*y+a[2]*z,k=1/Math.max(0.004,1+c);R[0]=c+vx*vx*k;R[1]=vx*vy*k-vz;R[2]=vx*vz*k+vy;R[3]=vx*vy*k+vz;R[4]=c+vy*vy*k;R[5]=vy*vz*k-vx;R[6]=vx*vz*k-vy;R[7]=vy*vz*k+vx;R[8]=c+vz*vz*k;} // the turn that takes the way a to the way (x, y, z), the shortest
// ---------- what it carries in front ----------
// the mouth: a small dark hole in a ring of short pale points that close on it
function pltMouth(B,c,at0,n,r,end){const x=pvN(pvX([0,1,0.01],n)),y=pvX(n,x),at=(a,k,h)=>pvA(pvA(pvA(at0,x,Math.cos(a)*r*k),y,Math.sin(a)*r*k),n,h*r);
  for(let i=0;i<6;i++){const a=i/6*TAU,b=(i+1)/6*TAU,m=(a+b)/2;B.tri(at(a,1,0),at(b,1,0),pvA(at0,n,-r*0.5),pvK(c.seam,0.6),pvA(at0,n,-9*r));B.tri(at(a,1.12,0),at(b,1.12,0),at(m,0.42,0.16),pvK(c.joint,0.44),pvA(at0,n,-9*r));if(!end)B.tri(at(a,1.12,0),at(b,1.12,0),pvA(at0,n,-1.5*r),pvK(c.flesh,0.4),at0);}}
// under the shield, in its front (too small to be drawn on a stiff one), or at the end of a hose (probe): rings that each lap the next as its plates do, plen long, drooping by dip of it
function platedMouth(ctx,p){const P=ctx.P,c=ctx.pal,hose=p.where==='probe',L=p.plen,o={reach:hose?L:0};if(!ctx.bf||ctx.fp)return o;
  if(!hose){if(!ctx.far&&!ctx.F.plates.lite)P.push(pltPart(c.joint,0,B=>pltMouth(B,c,[0,p.y,p.z],pvN(p.where==='under'?[0,-0.78,0.62]:[0,-0.35,0.94]),p.R)));return o;}
  const n=ctx.far?2:Math.max(3,Math.round(L/p.R*0.62)),at=u=>[0,p.y-p.dip*L*u*u,p.z+(L+p.R)*u-p.R],way=u=>pvN([0,-2*p.dip*u*L,L+p.R]),r=u=>p.R*lerp(1.35,0.86,u),ring=(u,k)=>{const d=way(u),y=pvX(d,[1,0,0]);return Array.from({length:6},(_,i)=>{const a=(i+0.5)/6*TAU;return pvA(pvA(at(u),[1,0,0],Math.cos(a)*r(u)*k),y,-Math.sin(a)*r(u)*k);});};
  const pl=ctx.F.plates,a=Math.atan2(p.dip*L,L+p.R)-0.1;if(!pl.stiff&&a>0.1){pl.lift={y:p.y,z:p.z,a:a};pl.M=pltRest(pl.n+2);} // one that hangs is a piece of its own: lying down it is held up, and not in the sand
  P.push(pltPart(c.flesh,pl.lift?pl.n+1:0,B=>{for(let k=0;k<n;k++){const S=ring(k/n,ctx.far?1:0.84),E=ring((k+1)/n,ctx.far?1:1.1),m=at((k+0.5)/n),q=at((k+1)/n),N=k+1<n?ring((k+1)/n,0.84):null;
      for(let i=0;i<6;i++){const j=(i+1)%6,g=i===4?1.1:i>2?1.02:i===1?0.56:0.72;B.quad(S[i],S[j],E[j],E[i],pvK(c.shell,g*(k%2?0.93:1.03)),m);if(N&&!ctx.far)B.quad(E[i],E[j],N[j],N[i],pvK(c.seam,1.3),pvA(q,way((k+1)/n),-p.R));}}
    const q=at(1),d=way(1);if(ctx.far){const E=ring(1,1);for(let i=1;i<5;i++)B.tri(E[0],E[i],E[i+1],pvK(c.seam,1.4),pvA(q,d,-1));}else pltMouth(B,c,pvA(q,d,0.02*p.R),d,r(1)*0.96,true);}));
  return o;}
const pltRod=(B,a,b,r,k)=>{const d=pvN(pvS(b,a)),x=pvN(pvX(d,[0.2,1,0.1])),y=pvX(x,d),T=[0,1,2].map(i=>pvA(pvA(a,x,Math.cos(i/3*TAU)*r),y,Math.sin(i/3*TAU)*r)),m=pvL(a,b,0.4);for(let i=0;i<3;i++)B.tri(T[i],T[(i+1)%3],b,k,m);}; // a spine, three-sided
// the comb: a few stiff rods forward from the shield's edge (rake), or a row of them hung down to the sand (teeth)
function platedComb(ctx,p){if(p.style==='hoes')return ctx.bf&&!ctx.fp?platedHoes(ctx,p):{filter:0};const n=Math.max(1,Math.round(p.n)),pl=ctx.F.plates,c=ctx.pal;if(ctx.bf&&!ctx.fp&&!ctx.far)ctx.P.push(pltPart(c.joint,0,B=>{
    if(p.style==='teeth')for(let i=0;i<n;i++){const u=(i+0.5)/n*2-1,x=u*p.x,z=p.z-u*u*p.x*0.87,h=i%2?p.stag:0,q=pltRow(pl.inn.R,z-h),y=Math.max(p.y,q[4]-(q[3]-0.14*pl.s)*Math.sqrt(Math.max(0,1-Math.pow(x/(q[1]-0.14*pl.s),2)))),a=[x,y,z-h];pltRod(B,a,[x*1.05,y-p.len-(i%3)*p.len*0.016,z+p.len*Math.tan(p.rake*DEG)-h],p.w,pvK(c.joint,i%2?0.58:0.8));}
    else for(let i=0;i<n;i++)for(const s of [1,-1]){const u=n>1?i/(n-1):0,a=pltAt(pl.o,p.z,lerp(10,52,u)*s,-0.02*pl.s);pltRod(B,a,[a[0]*1.25,a[1]-0.02*pl.s,a[2]+p.len*lerp(1,0.74,u)],p.w,pvK(c.joint,0.72));}}));
  return {filter:p.sieve?n*p.w*p.len:0};}
// the tail: three stiff lobes round its end (plates), five spread level (fan), or one long spike (spine)
function platedTail(ctx,p){const pl=ctx.F.plates,st=p.style,y=pltRow(pl.o.R,st==='plates'?p.pz:st==='spine'?p.sz:p.z)[4],A=st==='plates'?[0,118,-118].map(f=>{const u=[Math.sin(f*DEG),Math.cos(f*DEG),0];return {k:pl.n,p:[u[0]*0.06*pl.s,y+u[1]*0.06*pl.s,p.pz],d:[u[0]*0.52,u[1]*0.52,-1],e:[u[0],u[1],0.5],l:p.pl*(f?0.92:1),w:p.ph};})
    :st==='fan'?[0,1,-1,2,-2].map(i=>{const a=Math.abs(i),f=i*0.52;return {k:pl.n,p:[i*p.dx*0.5+Math.sign(i)*p.x*0.5,p.y+a*p.dy,p.z+a*p.dz],d:[Math.sin(f),0.05+0.17*a,-Math.cos(f)],e:[Math.cos(f)*(i<0?-1:1),0,Math.abs(Math.sin(f))],l:p.l*(1-0.1*a),w:p.w};})
    :[{k:pl.n,p:[0,y,p.sz],d:[0,0.02,-1],e:[1,0,0],l:p.sl,w:p.sr}];
  if(ctx.bf&&!ctx.fp&&st==='spine')ctx.P.push(pltPart(ctx.pal.flap,pl.n,B=>{const a=A[0],q=pvA(a.p,a.d,a.l),m=pvL(a.p,q,0.5),R=[[1,0],[0,0.62],[-1,0],[0,-0.62]].map(v=>[a.p[0]+v[0]*a.w*0.5,a.p[1]+v[1]*a.w*0.5,a.p[2]+0.1*a.l]);for(let i=0;i<4;i++)B.tri(R[i],R[(i+1)%4],q,pvK(ctx.pal.flap,i<2?1.12:0.62),m);})); // four-sided: a flat one was not there from the side
  else if(ctx.bf&&!ctx.fp)for(const a of A)ctx.P.push(pltPart(ctx.pal.flap,pl.n,B=>pltPaddle(B,ctx.pal,a.p,a.d,a.e,a.l,a.w,ctx.pal.flap,1.1,!!ctx.far||pl.lite)));
  return {thrust:st==='plates'||st==='fan'?ctx.F.w1*ctx.F.w1*2:0,fins:ctx.fp?A.map(a=>pltFin(a)):null,extent:[A[0].p[2]-A[0].l*0.85,A[0].p[2]]};}
// ---------- the claws (weapon, claws and fold) ----------
// a claw's last joint: curved along e, its edge on the side n, l long and h half as deep at its root, with k spines on the edge
function pltHook(B,c,e,n,l,h,k,far){const x=pvX(e,n),U=far?[0,0.55,1]:[0,0.3,0.62,0.86,1],W=far?[0.8,0.95,0.06]:[0.8,1.1,0.92,0.52,0.06],mid=u=>pvA(pvK(e,l*u),n,l*(0.3*u*u*u-0.11*Math.sin(Math.PI*u))),R=U.map((u,i)=>{const m=mid(u),w=W[i]*h;return [pvA(m,n,-w),pvA(m,x,w*0.6),pvA(m,n,w*1.1),pvA(m,x,-w*0.6)];});
  for(let i=0;i<U.length-1;i++){const m=mid((U[i]+U[i+1])/2),last=i===U.length-2;for(let j=0;j<4;j++){const q=(j+1)%4;B.quad(R[i][j],R[i][q],R[i+1][q],R[i+1][j],last?pvK(c.claw,j===0||j===3?1:0.72):pvK(c.flap,j===0||j===3?1.12:0.74),m);}}
  const f=R[0];B.quad(f[0],f[1],f[2],f[3],pvK(c.joint,0.7),mid(0.3));
  if(!far)for(let i=0;i<k;i++){const u=(i+0.8)/(k+0.9),m=mid(u),w=h*lerp(1.05,0.75,u);pltRod(B,pvA(m,n,w*0.8),pvA(pvA(m,n,w*0.8+h*1.5),e,h*0.5),h*0.3,pvK(c.claw,0.8));}}
// two joints a side. claws: the upper arm back under the shield and the claw forward again along it, so that it only has to swing down and round to be out before the head; fold: lying back along the body's side, swung out and round to the front. rest: how they are carried (weapons.js turns them from there)
const PLH={claws:{d:[0.12,-0.4,1],e:[-0.12,-0.8,0.6],rest:[2.52,-0.05,-3.6]},fold:{d:[0.4,-0.12,1],e:[0.25,0,-1],rest:[0,0,0]}};
function platedClaws(ctx,p,R,sx){const c=ctx.pal,K=PLH[p.style],far=!!ctx.far,d=pvN([sx*K.d[0],K.d[1],K.d[2]]),e=pvN([sx*K.e[0],K.e[1],K.e[2]]),n0=p.style==='fold'?[sx,0,0]:[0,-0.6,-0.8],n=pvN(pvA(n0,e,-pvO(n0,e))),k=pvK(d,p.armLen),h=p.h*p.w,side=pvN(pvX(d,[0,1,0]));
  const A=new THREE.Group(),L=new THREE.Group();L.position.set(k[0],k[1],k[2]);R.add(A);A.add(L);
  A.add(new THREE.Mesh(merge([pltPart(c.flap,undefined,B=>{if(far){pltTube(B,[0,0,0],k,h,h*0.9,side,c.flap,2);return;}pltTube(B,[0,0,0],pvA(k,d,-h*0.7),h*0.85,h,side,c.flap,2);pltTube(B,pvA(k,d,-h*1.1),pvA(k,d,h*0.75),h*1.18,h*1.05,side,pvK(c.joint,0.8),2);})]),ctx.mat));
  L.add(new THREE.Mesh(merge([pltPart(c.flap,undefined,B=>pltHook(B,c,e,n,p.blade,h,Math.round(p.n),far))]),ctx.mat));
  A.rotation.set(K.rest[0],sx*K.rest[1],0);if(p.style==='claws')L.rotation.x=K.rest[2];return {A:A,B:L,sx:sx,kind:'hand'};}
// where no target has them (the zoo, a tell that is only looked at): by the same poses
function pltHands(a,style,tell,strike){const r=PLH[style].rest,P=tell>0||strike>0?WPN_POSE[style]:{drawn:r,out:r},q=i=>lerp(lerp(r[i],P.drawn[i],tell),P.out[i],Math.min(1,strike));a.A.rotation.x=q(0);a.A.rotation.y=a.sx*q(1);if(style==='fold')a.B.rotation.y=-a.sx*q(2);else a.B.rotation.x=q(2);}
// ---------- the combs (weapon, combs) ----------
// a long arm in n joints, each a little further down and in (straining.js combLine has the same line), hung with long teeth: the two of them are the net. Turned whole by its node
function platedCombs(ctx,p,y){const c=ctx.pal,F=ctx.F,far=!!ctx.far,lite=F.plates.lite,ns=Math.max(1,Math.round(p.n)),nt=Math.max(1,Math.round(p.teeth)),out=[],r0=p.w*F.H.w*0.07,tc=c.comb||c.joint;
  for(const sx of [1,-1]){const C=new THREE.Group();C.position.set(sx*p.x,y,p.z);ctx.g.add(C);C.add(new THREE.Mesh(merge([pltPart(c.flap,undefined,B=>{let q=[0,0,0],d=pvN([sx*0.4,-0.12,1]);
      for(let k=0;k<ns;k++){const L=p.seg*p.len,e=pvA(q,d,L),side=pvN(pvX(d,[0,1,0])),a=r0*(1-0.72*k/ns),b=r0*(1-0.72*(k+1)/ns);
        if(far||lite)pltTube(B,q,e,a,b,side,pvK(c.flap,k%2?0.94:1.05),0,true);else{pltTube(B,pvA(q,d,k?a*0.4:0),pvA(e,d,-b*0.5),a*0.92,b,side,c.flap,k?0:2);pltTube(B,pvA(e,d,-b*0.9),pvA(e,d,b*0.7),b*1.25,b*1.1,side,pvK(c.joint,0.72),2);}
        const m=far?Math.max(2,Math.round(nt/3)):nt;for(let i=0;i<m;i++){const f=(i+0.5)/m,u=(k+f)/ns,o=pvL(q,e,f),l=p.tl*(0.62+0.38*Math.sin(Math.PI*Math.min(1,u*0.9+0.12))),w=L/m*(far?0.42:0.36),t=[o[0]+sx*l*0.1,o[1]-l,o[2]+l*0.12];
          {const a0=pvA(o,d,-w),b0=pvA(o,d,w);B.tri(a0,b0,t,pvK(tc,0.95),pvA(o,side,-9));B.tri(a0,b0,t,pvK(tc,0.62),pvA(o,side,9));}}
        q=e;d=pvN([d[0]*0.7,d[1]-0.28,d[2]*0.85]);}})]),ctx.mat));out.push({C:C,sx:sx});}
  return out;}
// ---------- the folding blades (weapon, spears) ----------
// A long curved blade on two arms: carried, it hangs from its hinge before the head, and folds back under the body the faster it swims; struck with, it is brought level and driven out along itself as any point is
// (weapons.js, where the hinge slides straight and the blade turns on it), and the two arms go wherever the hinge is (reach). b: [its back's height, the edge's depth under it, its thickness] along it; roll: its back leans out, rad about its own length, and so clears the head's side when it is drawn back; edge: what weapons.js strikes with, from this far up its root to its point, this thick: it lies along the way the blade is driven, so what its point goes into stays on it; barb: a hooked point holds as one with a head this much wider than its shaft
const PLB={u:[0,0.28,0.58,0.84,1],y:[0.05,0.28,0.405,0.35,0.17],w:[0.10,0.17,0.20,0.15,0.012],t:[0.085,0.08,0.066,0.044,0.012],rest:1.54,fast:2.72,low:2.94,swim:[1.4,3],out:0.06,roll:0.5,edge:[0.17,0.05],barb:2};
function platedBlades(ctx,p,R,sx){const c=ctx.pal,L=p.blade,h=p.h*p.w,far=!!ctx.far,S=new THREE.Group(),cu=c.claw.map((v,i)=>v/c.plate[i]),arm=p.armLen/2; // R: the hinge, where the blade is carried and where it is driven to
  S.rotation.z=-sx*PLB.roll;R.add(S);S.add(new THREE.Mesh(merge([part(G.skin(()=>(far?[0,2,4]:[0,1,2,3,4]).map(i=>{const z=PLB.u[i]*L,y=PLB.y[i]*L,w=PLB.w[i]*L*p.w,t=PLB.t[i]*L*p.w/2;return [[0,y,z],[t,y-w*0.4,z],[0,y-w,z],[-t,y-w*0.4,z]];}),{a:true,b:true,tone:i=>i===1||i===2?cu:1}),0,0,0,c.plate)]),ctx.mat));
  const tube=(Z,n,o)=>part(G.skin(()=>Z.map(([z,r])=>Array.from({length:n},(_,i)=>[Math.cos(i/n*TAU)*r,Math.sin(i/n*TAU)*r,z])),o),0,0,0,o.b?c.joint:c.plate);
  const bone=(r0,r1,knob)=>{const m=new THREE.Mesh(merge(far?[tube([[0,r0],[arm,r1]],3,{})]:[tube([[0,r0],[arm*0.5,(r0+r1)*0.56],[arm-r1*0.5,r1]],5,{a:true}),tube([[arm-r1*0.6,r1*knob],[arm+r1*0.1,r1*knob*1.06],[arm+r1*0.8,r1*knob*0.5]],5,{a:true,b:true})]),ctx.mat);R.add(m);return m;};
  const U=bone(h*0.9,h,0.9),V=bone(h*0.92,h*0.86,1.08),sh=[-sx*p.sx,p.sy,-p.sz],d=V3(),q=V3();
  const reach=()=>{const o=S.position,x=o.x-sh[0],y=o.y-sh[1],z=o.z-sh[2],D=Math.max(1e-3,Math.hypot(x,y,z)),most=arm*1.99,k=D>most?most/D:1,c2=D*k/2,g=Math.sqrt(Math.max(0,arm*arm-c2*c2));let nx=sx,ny=0.3,nz=0;const e=(nx*x+ny*y)/D;nx-=e*x/D;ny-=e*y/D;nz-=e*z/D;const l=Math.hypot(nx,ny,nz)||1; // the elbow: out and up
    U.position.set(sh[0],sh[1],sh[2]);d.set(x/D*c2+nx/l*g,y/D*c2+ny/l*g,z/D*c2+nz/l*g);V.position.copy(U.position).add(d);U.quaternion.setFromUnitVectors(PLZ,q.copy(d).normalize());V.quaternion.setFromUnitVectors(PLZ,q.set(o.x-V.position.x,o.y-V.position.y,o.z-V.position.z).normalize());};
  S.rotation.x=PLB.rest;reach();return {A:S,sx:sx,kind:'blade',reach:reach,edge:new Float64Array([0,PLB.edge[0]*L,0,0,PLB.y[4]*L,L,PLB.edge[1]*L]),barb:PLB.barb};}
const PLZ=new THREE.Vector3(0,0,1);
// its carriage by speed, and when it strikes with no target to strike (the zoo, the tell of a body that is only looked at)
function platedCarry(a,go,spd,tell,strike,low){const r=low?PLB.low:lerp(PLB.rest,PLB.fast,smooth(PLB.swim[0],PLB.swim[1],spd)),x=a.A.rotation.x;a.A.rotation.x=x+(lerp(r-0.5*tell,PLB.out,Math.min(1,strike))-x)*go;a.A.position.set(0,0,0);a.reach();} // low: it lies on the ground, or holds itself shut: back under it, out of the way. go: how much of the way this frame takes it
// ---------- the whips (weapon, whips) ----------
// one length of a whip: three-sided, thinning, a barb on its inner side; w0, w1 its widths, l its length
function pltWhip(c,w0,w1,l,k,far){const r=w=>w*0.55,ring=(w,z)=>[0,1,2].map(i=>[Math.cos(i/3*TAU+0.5)*r(w),Math.sin(i/3*TAU+0.5)*r(w),z]);return [pltPart(c.flap,undefined,B=>{const A=ring(w0,0),E=ring(w1*0.9,l*1.03),m=[0,0,l/2];for(let i=0;i<3;i++)B.quad(A[i],A[(i+1)%3],E[(i+1)%3],E[i],pvK(c.flap,(i===0?1.15:i===1?0.9:0.7)*(k%2?0.9:1.06)),m);
    if(k===0)for(let i=0;i<3;i++)B.tri(A[i],A[(i+1)%3],[0,0,-r(w0)*1.4],pvK(c.joint,0.8),m); // its root, closed
    if(!far&&k>1){const h=0.11*Math.pow(0.9,k),y=-r(w0)*0.5;for(const s of [9,-9])B.tri([0,y,0.02],[0,y,h*0.75],[0,y-h,-h*0.5],pvK(c.claw,0.6),[s,y,0]);}})];}
// what it grows from: a short stout jointed limb out from under the shield to the whip's root
function pltRoot(ctx,a,k,w,r){ctx.P.push(pltPart(ctx.pal.flap,0,B=>{const d=pvN(pvS(k,a)),e=pvN(pvS(w,k)),side=pvN(pvX(d,e)),b=r*0.55;pltTube(B,a,pvA(k,d,-b),r*0.8,r,side,ctx.pal.flap,2);pltTube(B,pvA(k,d,-b*1.3),pvA(k,e,b*1.3),r*1.22,r*1.16,side,pvK(ctx.pal.joint,0.8),2);pltTube(B,pvA(k,e,b),w,r*0.9,r*0.8,side,ctx.pal.flap,true);}));}
// ---------- its eyes ----------
// small, black and low, in the shield's own edge: n a side at the height f, each dz behind the last (side), or a row of n across the front under the brow (arc)
function platedEyes(ctx,p){const P=ctx.P,pl=ctx.F.plates,n=Math.max(1,Math.round(p.n));if(p.style==='side')for(let i=0;i<n;i++)for(const s of [1,-1]){const z=p.z-i*p.dz,f=(p.f+i*p.df)*s,a=pltAt(pl.o,z,f,0.01*pl.s),b=pltAt(pl.o,z,f,1),d=pvS(b,a);eye(P,ctx,a[0],a[1],a[2],d[0],d[1],d[2]+(i?0.3:0.6),i?p.size2:p.size,pl.lite?'bead':'dish');}
  else{const T=PLT[pl.form==='brow'?'brow':'shield'].trunk[0],R=pl.inn.R,z=lerp(R[R.length-1][0],pl.Z[0],T[0]),q=pltRow(R,z),w=(q[1]+T[1]*pl.s)*0.9; // the trunk's own front, and how much of it the brow's roof leaves to be seen
    for(let i=0;i<n;i++){const a=lerp(-p.arc,p.arc,n>1?i/(n-1):0.5)*DEG,x=clamp(Math.sin(a)*p.x,-w,w),c=Math.cos(a);eye(P,ctx,x,Math.min(p.y-p.drop*(1-c),q[4]+q[2]*(0.66-0.76*Math.pow(Math.abs(x)/w,1.5))),p.z+c*p.r,Math.sin(a)*0.1,0,1,p.size,'dish');}}}
