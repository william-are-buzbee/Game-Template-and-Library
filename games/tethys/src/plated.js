// plated.js — the hingeshells' body (v11.NNN). The person, 1 January 2027: "they are just these segmented insectoid like underwater creatures. They are more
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
  // the two ways of plating. hem: how far down, × the last of ph; sw: each row of the shield swept back along its hem; in: how far inside the outline; all in `edge`s (the core's size of edges and gaps)
  shield:{gap:0.14,q:0.955,zs:[0,0.19,0.5],back:0.09,ph:[0,30,62,98],hem:[1.22,1.1,1.05,1.07,1.07],sw:[0.1,0.02,0.02,0.5,0.5],ins:[0,0.02,0.05,0.11,0.125],th:0.05,roof:0.15,
    pp:[0,34,70,106],f:[0,0,0.08,0.3],g:[0,0.05,0.24,0.72],li:0.07,pt:0.045,trunk:[[0.05,-0.03],[0.18,-0.07],[0.5,-0.12]],hind:[[0.15,-0.13],[0.45,-0.11],[0.75,-0.08]],tail:[0.2,-0.11]},
  brow:{gap:0.16,q:0.965,zs:[-0.03,0.14,0.46],back:0.11,ph:[0,24,62,104],hem:[0.9,1,1.06,1.06,1.04],sw:[0.16,0.06,0,0.12,0.12],ins:[0,0.05,0.06,0.11,0.13],th:0.075,roof:0.25,
    pp:[0,24,66,112],f:[0,0,0.05,0.16],g:[0.1,0,0.1,0.42],li:0.068,pt:0.06,trunk:[[0.17,-0.17],[0.34,-0.12],[0.7,-0.04]],hind:[[0.05,-0.01],[0.38,-0.01],[0.7,-0.01]],tail:[0.05,-0.03]}
};
// ---------- small vectors, as lists ----------
const pvA=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],pvS=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],pvX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pvO=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  pvN=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];},pvL=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)],pvK=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],pvD=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// ---------- faces, each in its own colour ----------
// to: a point they face away from
class PltFaces{constructor(){this.p=[];this.c=[];}
  tri(a,b,c,k,to){const n=pvX(pvS(b,a),pvS(c,a));if(Math.hypot(n[0],n[1],n[2])<1e-9)return;const s=n[0]*((a[0]+b[0]+c[0])/3-to[0])+n[1]*((a[1]+b[1]+c[1])/3-to[1])+n[2]*((a[2]+b[2]+c[2])/3-to[2]);for(const v of s<0?[a,c,b]:[a,b,c]){this.p.push(v[0],v[1],v[2]);this.c.push(k[0],k[1],k[2]);}}
  quad(a,b,c,d,k,to){if(pvD(a,c)<=pvD(b,d)){this.tri(a,b,c,k,to);this.tri(a,c,d,k,to);}else{this.tri(a,b,d,k,to);this.tri(b,c,d,k,to);}}}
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
const pltBoth=ph=>ph.slice(1).map((v,i)=>[-v,i+1]).reverse().concat(ph.map((v,i)=>[v,i])); // the corners of an arch, hem to hem: [degrees, which of ph]
// ---------- plates ----------
// the arch of plate k, from Z[k] to Z[k+1]: its front goes in under the one before, its hinder edge stands out with a dark gap under it
function pltPlate(B,c,o,K,Z,k,n,far){const s=o.s,a=Z[k],b=Z[k+1],l=a-b,t=1-0.45*k/n,li=K.li*s*t,th=K.pt*s*t,A=pltBoth(K.pp),J=A.length-1,top=K.pp[K.pp.length-1],mg=1-Math.min(0.3,th*1.5/l),ov=k?0.16:0.8,ax=p=>[0,pltRow(o.R,p[2])[4]-0.1,p[2]];
  const row=(u,d,dz)=>A.map(([f,i])=>pltAt(o,a-Math.max(0,u)*l-(u<0?K.f[i]:lerp(K.f[i],K.g[i],u))*l+(u<0?-u*l:0)+(dz||0),f,d));
  const S=far?[row(0,0),row(1,li)]:[row(-ov,-li*1.1),row(mg,li*0.86),row(1,li),row(1,li-th*0.75),row(1,-li*1.5,l*0.06+li*1.2)],N=S.length-1,
    into=(p,dz)=>{const q=ax(p),w=pvD(p,q);return pvA(pvL(p,q,Math.min(0.6,(li+0.3*s)/w+0.1)),[0,0,dz],1);}; // from a hem in under to the trunk
  if(!far)for(const j of [0,J]){const a0=S[0][j],m0=S[1][j],b0=S[2][j],i0=into(a0,0),i1=S[4][j]=into(b0,l*0.06+li*1.2);for(const [k1,u] of [[pvK(c.rim,0.42),1],[c.seam,-9]]){const to=[a0[0]*0.8,a0[1]+u,a0[2]];B.quad(a0,m0,i1,i0,k1,to);B.tri(m0,b0,i1,k1,to);}} // the hem, turned in: from below no plate is hollow
  for(let i=0;i<N;i++)for(let j=0;j<J;j++){const g=(Math.abs(A[j][0])+Math.abs(A[j+1][0]))/2/top,q=pvL(S[i][j],S[i+1][j+1],0.5);
    B.quad(S[i][j],S[i][j+1],S[i+1][j+1],S[i+1][j],i===3?pvK(c.seam,1.2):i?pvK(c.rim,lerp(1,0.66,g*g)*(i===2?0.9:1)):pvK(c.shell,lerp(1.13,0.64,g*g)*(k%2?0.95:1.04)),i>=2?[q[0],q[1],q[2]+1]:ax(q));}}
// the shield: one plate of five rows, its front drawn to an edge
function pltShield(B,c,o,K,z0,z1,far){const s=o.s,l=z0-z1,A=pltBoth(K.ph),top=K.ph[K.ph.length-1],all=[z0-K.zs[0]*l,z0-K.zs[1]*l,z0-K.zs[2]*l,z1+K.back*s,z1],use=far?[0,1,2,4]:[0,1,2,3,4],N=use.length,ax=p=>[0,pltRow(o.R,p[2])[4]-0.15,p[2]],th=K.th*s;
  const S=use.map(r=>A.map(([f,i])=>pltAt(o,all[r]-K.sw[r]*s*Math.pow(K.ph[i]/top,1.5),f*K.hem[r],K.ins[r]*s)));
  for(let r=0;r<N-1;r++)for(let j=0;j<A.length-1;j++){const g=(Math.abs(A[j][0])+Math.abs(A[j+1][0]))/2/top,q=pvL(S[r][j],S[r+1][j+1],0.5);B.quad(S[r][j],S[r][j+1],S[r+1][j+1],S[r+1][j],!far&&r===N-2?pvK(c.rim,lerp(1,0.66,g*g)):pvK(c.shell,lerp(1.16,0.66,g*g)*((r+j)%2?0.97:1.03)),ax(q));}
  const L=S[N-1],E=A.map((_,j)=>pvA(pvA(L[j],pvN(pvS(ax(L[j]),L[j])),th*6.5),[0,0,1],th*3.5)),L1=L.map(p=>pvA(p,pvN(pvS(ax(p),p)),th*0.9)); // the hinder edge, and the dark behind it
  for(let j=0;j<A.length-1;j++){const q=L[j],to=[q[0],q[1],q[2]+1];if(!far)B.quad(L[j],L[j+1],L1[j+1],L1[j],pvK(c.rim,0.85),to);B.quad((far?L:L1)[j],(far?L:L1)[j+1],E[j+1],E[j],c.seam,to);}
  const rim=S.map(r=>r[0]).reverse().concat(S[0].slice(1,-1),S.map(r=>r[r.length-1])),inn=rim.map(p=>pvA(pvA(p,pvN(pvS(ax(p),p)),th*1.7),[0,0,-1],th*0.9)); // the hem and the front edge, turned in, and the dark roof over them
  if(!far)for(let i=0;i<rim.length-1;i++)B.quad(rim[i],rim[i+1],inn[i+1],inn[i],pvK(c.rim,0.78),[rim[i][0]*0.7,rim[i][1]+1,rim[i][2]-0.6]);
  const ct=[0,0,0];for(const p of inn)for(let k=0;k<3;k++)ct[k]+=p[k]/inn.length;const hi=[0,ct[1]+K.roof*s,ct[2]],I=far?rim:inn;for(let i=0;i<I.length-1;i++)B.tri(I[i],I[i+1],hi,pvK(c.seam,1.25),[0,ct[1]+3,ct[2]]);}
// ---------- the core ----------
// the numbers of a plated body: what is under its plates hangs a little under a brow
function pltForm(c){const brow=c.form==='brow',K=brow?PLT.brow:PLT.shield,R=c.out,z0=R[R.length-1][0],L=z0-R[0][0];c.z1=clamp(c.z1,z0-0.8*L,z0-0.08*L);c.z2=clamp(c.z2,R[0][0]-0.1*L,c.z1-0.1*L);const l=z0-c.z1,s=c.edge,n=Math.max(2,Math.round(c.n)),o={R:R,b:brow?PLT.keel:null,s:s},
  inn=brow?{R:R.map(r=>[r[0],r[1]*0.84,r[2]*0.86,r[3]*lerp(0.85,1.42,clamp((z0-r[0])/l/0.7,0,1)),r[4]]),b:null,s:s}:o;
  return {K:K,o:o,inn:inn,z0:z0,l:l,s:s,n:n,Z:pltSteps(c.z1+K.gap*s,c.z2,n,K.q)};}
function platedCore(ctx,c){const P=ctx.P,pal=ctx.pal,f=pltForm(c),K=f.K,o=f.o,inn=f.inn,Z=f.Z,n=f.n,s=f.s,z0=f.z0,R=c.out,far=!!ctx.far,cz=c.z2+0.12*s,tail=cz-c.cl;
  if(ctx.bf&&!ctx.fp){ // a body that will be drawn (the defaults' and derive's builds read only the frame)
    const C=K.trunk.map(([u,b])=>[z0-f.l*u,b*s]).concat(K.hind.map(([u,b])=>[lerp(c.z1,c.z2,u),b*s]),[[c.z2+K.tail[0]*s,K.tail[1]*s]]),m=8,use=far?[0,2,4,6]:C.map((_,i)=>i);
    const T=pltSolid(()=>use.map(i=>Array.from({length:m},(_,k)=>pltAt(inn,C[i][0],(k+0.5)/m*360,C[i][1]))),pal.flesh,'z',{ak:0.45,tone:i=>{const u=Math.abs((i+1)/m*360-180);return u>100?0.32:u>50?0.46:u>20?0.7:0.92;}});T.lip=pvK(pal.flesh,0.5);// the soft trunk: dark at the sides, paler under
    P.push(pltPart(pal.shell,0,B=>pltShield(B,pal,o,K,z0,c.z1,far)),T); // the shield first: it stands still (pltSkin)
    for(let k=0;k<n;k++)P.push(pltPart(pal.shell,k+1,B=>pltPlate(B,pal,o,K,Z,k,n,far)));
    P.push(pltSolid(()=>(far?[[0.3,1],[0,1],[-1,0.2]]:[[0.3,1],[0,1],[-0.45,0.86],[-0.82,0.55],[-1,0.2]]).map(([t,k])=>Array.from({length:m},(_,i)=>{const v=pltAt(inn,cz,(i+0.5)*45,-0.05*s),y=pltRow(inn.R,cz)[4];return [v[0]*k,y+(v[1]-y)*k,cz+t*c.cl];})),pal.shell,n,{tone:i=>{const u=Math.abs(i*45-135);return u>100?0.95:u>40?0.72:0.45;}}));} // the last piece: closed, drawn to its end
  const wAt=z=>pltRow(R,z)[1],hAt=z=>{const q=pltRow(R,z);return (q[2]+q[3])/2;},mid=z=>{const q=pltRow(R,z);return q[4]+(q[2]-q[3])/2;},zh=(z0+c.z1)/2,hq=pltRow(R,zh),H={w:hq[1]*2,h:hq[2]+hq[3],l:f.l};
  let vol=0,area=0,Rm=0;for(let k=0;k<24;k++){const z=lerp(z0,tail,(k+0.5)/24),a=Math.PI*wAt(z)*hAt(z);vol+=a*(z0-tail)/24;if(a>area)area=a;Rm=Math.max(Rm,wAt(z),hAt(z));}
  // where it can be hit: the shield, the thick half behind it, the thin half; each goes with its plates (pltBow)
  const zm=(c.z1+c.z2)/2,hit=[[z0,c.z1],[c.z1,zm],[zm,tail]].map(([a,b],i)=>{const m=lerp(a,b,i===2?0.35:0.5),r=(wAt(m)+hAt(m))/2;return {a:[0,mid(b),i===2?Math.min(b+r*0.6,(a+b)/2):b],b:[0,mid(a),i?a:a-r],r:r};});
  const pl={n:n,Z:Z,Y:Z.map(z=>pltRow(R,z)[4]),M:pltRest(n+1),max:c.bend*DEG,t:-1,due:true,least:0,skin:null,hit:null,hit0:null,hitK:null,o:o,inn:inn,form:c.form,s:s},B=PLT.bend,yaw=easer(B.rate),dip=easer(B.tr);let la=0,lv=0;
  return {L:z0-tail,nose:z0,tail:tail,Rmax:Rm,rAt:z=>Math.max(wAt(z),hAt(z)),wAt:wAt,hAt:hAt,zAt:u=>lerp(z0,tail,u),sway:false,round:true,cy:mid(zm),ride:null,H:H,zh:zh,ht:H.h/2,hy:mid(zh),zf:z0,z0:c.z1,z1:c.z2,LT:c.z1-c.z2,
    w0:wAt(c.z1)*2,w1:wAt(c.z2)*2,h0:hAt(c.z1)*2,h1:hAt(c.z2)*2,anchors:{},plates:pl,
    anim:(t,spd,st)=>{if(!pltDue(pl,t,st.dist||0))return;const a=yaw(t,pl.max*Math.tanh((st.turn||0)*B.k/pl.max)),v=dip(t,B.tell*(st.tell||0)),e=Math.max(B.least,pl.least*2/(z0-tail));if(Math.abs(a-la)<e&&Math.abs(v-lv)<e)return;la=a;lv=v;pltBow(pl,a,v);},
    hit:hit,volume:vol,area:area,cd:0.62,jet:false};}
// ---------- the joints ----------
// where each plate is: twelve numbers a plate, the head's first (it stands still in the body's frame)
function pltRest(n){const M=new Float64Array(n*12);for(let k=0;k<n;k++)M[k*12]=M[k*12+5]=M[k*12+10]=1;return M;}
// is it time to look at it again, d m off: its limbs go by the same answer (due), and by how far a piece must have moved to be drawn anew (least)
function pltDue(pl,t,d){const S=PLT.send,w=S.dt[d>S.d[1]?2:d>S.d[0]?1:0];pl.least=Math.max(S.near,S.px*d);if(w>0&&t>=pl.t&&t-pl.t<w)return pl.due=false;pl.t=t;return pl.due=true;}
// the plate a place z lies under, 0 the head
function pltOn(pl,z){let k=0;while(k<pl.n&&z<pl.Z[k])k++;return k;}
// the body bowed by a (rad, to its left as it turns left) and v (its tail up), shared out over its joints
function pltBow(pl,a,v){const M=pl.M,n=pl.n;for(let k=1;k<=n;k++){const A=-a*k/n,V=v*k/n,ca=Math.cos(A),sa=Math.sin(A),cv=Math.cos(V),sv=Math.sin(V),m=k*12,p=m-12,y=pl.Y[k-1],z=pl.Z[k-1];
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
  const a=R[S.r0],n=R[S.r1-2]-a;poolUp(pa,a,n,3);poolUp(na,a,n,3);} // only from the first corner that can move to the last (chunks.js poolUp)
// which plate (pl: the core's, its P the body's pieces) or which piece of a list (pl null) each corner is on. On the build's tape, as the pieces' faces are (creatures_spec.js cutRanges)
function pltOf(P,pl){const T=GEO_TAPE;if(T!==null&&T.play){const r=T.list[T.i++];if(!r||!r.of)throw new Error('the build tape: entry '+(T.i-1)+' is not a list of plates');return r.of;}
  const out=[],v=V3();P.forEach((p,i)=>{const g=p.g,n=g.index?g.index.count:g.attributes.position.count,A=g.attributes.position;if(!pl){for(let k=0;k<n;k++)out.push(i);return;}
    if(p.pl==='z'){for(let k=0;k<n;k++)out.push(pltOn(pl,v.fromBufferAttribute(A,g.index?g.index.getX(k):k).applyMatrix4(p.m).z));return;}
    let k=p.pl;if(k===undefined){let z=0;for(let j=0;j<A.count;j++)z+=v.fromBufferAttribute(A,j).applyMatrix4(p.m).z/A.count;k=pltOn(pl,z);}for(let j=0;j<n;j++)out.push(k);}); // what another part put on the body goes with the plate it stands on
  const of=Uint8Array.from(out);if(T!==null)T.list.push({of:of});return of;}
// the whole body's mesh, and its hit shapes, on its plates (compile)
function pltBody(pl,mesh,of,hit){pl.skin=pltSkin(mesh,of,true);pl.hit=hit;pl.hit0=hit.map(h=>({a:h.a.slice(),b:h.b.slice()}));pl.hitK=[];for(const h of hit)pl.hitK.push(pltOn(pl,h.a[2]),pltOn(pl,h.b[2]));}
function pltMesh(ctx,L){const of=pltOf(L,null),m=new THREE.Mesh(merge(L),ctx.mat);ctx.bf.add(m);return pltSkin(m,of,false);}
// piece i turned by R (nine numbers) about p on plate k, and moved by d
const PLR=new Float64Array(9),PL3=[0,0,0];
function pltTurn(out,i,M,k,p,R,dx,dy,dz){const m=k*12,o=i*12;for(let r=0;r<3;r++){const a=M[m+r*4],b=M[m+r*4+1],c=M[m+r*4+2],x=a*R[0]+b*R[3]+c*R[6],y=a*R[1]+b*R[4]+c*R[7],z=a*R[2]+b*R[5]+c*R[8];out[o+r*4]=x;out[o+r*4+1]=y;out[o+r*4+2]=z;out[o+r*4+3]=a*(p[0]+dx)+b*(p[1]+dy)+c*(p[2]+dz)+M[m+r*4+3]-x*p[0]-y*p[1]-z*p[2];}}
// ---------- paddles ----------
// a hard paddle: a knuckle under the hem, then one stiff blade with a rib, broad behind it. d: out along it, e: the way its front edge looks, l long, w wide
function pltPaddle(B,c,p,d0,e0,l,w,k,sh,far){const d=pvN(d0),e=pvN(pvA(e0,d,-pvO(e0,d))),n=pvX(e,d),at=(u,v,h)=>pvA(pvA(pvA(p,d,u*l),e,v*w),n,h*w),up=at(0.5,0,-9),dn=at(0.5,0,9);
  if(far){const a=at(-0.1,0,0),f=at(0.5,0.42,0),t=at(1,-0.25,0),h=at(0.55,-0.5,0);B.quad(a,f,t,h,pvK(k,sh),up);B.quad(a,f,t,h,pvK(k,0.52*sh),dn);return;}
  const a=at(-0.1,0.2,0),b=at(-0.1,-0.2,0),m=at(0.45,-0.05,0.22),h=at(0.55,-0.5,0),f=at(0.5,0.42,0),t=at(1,-0.25,0);B.tri(a,f,m,pvK(k,1.12*sh),up);B.tri(f,t,m,pvK(k,1.05*sh),up);B.tri(t,h,m,pvK(k,0.85*sh),up);B.tri(h,b,m,pvK(k,0.92*sh),up);B.tri(b,a,m,pvK(c.joint,0.6*sh),up);B.quad(a,f,h,b,pvK(k,0.5*sh),dn);B.tri(f,t,h,pvK(k,0.55*sh),dn);}
// a row of them a side, each rowing a little after the one before it, and where there is one a row of fins down the back that lean with them
function platedOars(ctx,p){const pl=ctx.F.plates,np=Math.max(2,Math.round(p.np)),nc=Math.max(0,Math.round(p.crest)),A=[];
  for(let k=0;k<np;k++)for(const s of [1,-1]){const u=k/(np-1),z=lerp(p.z0,p.z1,u),g=Math.sin(lerp(0.9,2.75,u))*1.02;A.push({k:pltOn(pl,z),s:s,p:pltAt(pl.inn,z,p.f*s,-p.tuck),d:[s*p.ox,-p.oy,-p.oz],e:[s*0.35,0.25,1],l:p.len*Math.max(0.45,g),w:p.w*Math.max(0.5,g),ph:k*p.lag+(s<0?p.side:0),up:false});}
  for(let i=0;i<nc;i++){const g=Math.max(0.5,Math.sin(lerp(0.75,2.7,nc>1?i/(nc-1):0))),j=Math.min(pl.n,Math.round(lerp(1,pl.n-1,nc>1?i/(nc-1):0))),z=pl.Z[j]-0.02*pl.s;A.push({k:j+1,s:1,p:pltAt(pl.o,z,0,-0.06*pl.s),d:[0.1*Math.sin(i*1.1),0.58,-1],e:[0,0.8,0.6],l:p.cl*g,w:p.cw*g,ph:i*p.lag,up:true});}
  const thrust=np*2*p.len*p.w*Math.sqrt(p.w*(ctx.beat[0]+ctx.beat[1]))*0.55, // the narrower the blade, the more of the water slips round it
    area=np*p.w*p.len*0.06;
  if(!ctx.bf||ctx.fp)return {thrust:thrust,area:area,fins:ctx.fp?A.map(a=>pltFin(a)):null}; // v11.262: each a plate that steadies
  const pal=ctx.pal,S=pltMesh(ctx,A.map(a=>pltPart(pal.flap,undefined,B=>pltPaddle(B,pal,a.p,a.d,a.e,a.l,a.w,pal.flap,a.up?1.3:1,!!ctx.far)))),M=new Float64Array(A.length*12),ck=ctx.clock(ctx.beat[0],ctx.beat[1]);
  const inn=easer(3),lie=easer(1.5); // lie: it lies on the ground, and they are still
  return {thrust:thrust,area:area,fins:null,anim:(t,spd,st)=>{if(!pl.due)return;const shut=inn(t,st.soft||0),k=p.amp*(0.35+0.65*Math.min(1,spd))*(1-shut)*(1-lie(t,st.low||0)),ph=ck(t,spd),R=PLR,cl=Math.cos(shut),sl=Math.sin(shut); // shut: drawn in, laid back along the hull (a body near its moult, or one that holds itself shut)
    for(let i=0;i<A.length;i++){const a=A[i],q=ph-a.ph,s=a.s;if(a.up){const x=0.35*k*Math.sin(q),c=Math.cos(x),n=Math.sin(x);R[0]=c;R[1]=-n;R[2]=0;R[3]=n;R[4]=c;R[5]=0;R[6]=0;R[7]=0;R[8]=1;} // a fin leans to either side
      else{const x=s*k*Math.sin(q),y=s*(0.2+k*0.9*Math.cos(q)),cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y);R[0]=cx*cy;R[1]=-sx;R[2]=cx*sy;R[3]=sx*cy;R[4]=cx;R[5]=sx*sy;R[6]=-sy;R[7]=0;R[8]=cy; // down and back, up and forward
        if(shut>0.001)for(let j=0;j<3;j++){const u=R[3+j],v=R[6+j];R[3+j]=cl*u-sl*v;R[6+j]=sl*u+cl*v;}}
      pltTurn(M,i,pl.M,a.k,a.p,R,0,0,0);}
    pltDraw(S,M,pl.least);}};}
function pltFin(a){const d=pvN(a.d),e=pvN(pvA(a.e,d,-pvO(a.e,d))),n=pvX(e,d),c=pvA(a.p,d,a.l*0.5),across=Math.abs(d[2])<=Math.abs(e[2]);return {S:a.l*a.w*0.6,b:across?a.l:a.w,c:across?a.w*0.6:a.l,t:a.w*0.1,x:c[0],y:c[1],z:c[2],nx:n[0],ny:n[1],nz:n[2],own:false};} // as creatures_spec.js finPlate
// ---------- legs ----------
// a limb's length as a four-sided tube from a to b, r its thickness at each end; side: across it
function pltTube(B,a,b,ra,rb,side,col,ends){const d=pvN(pvS(b,a)),y=pvX(side,d),ring=(p,r)=>[[0,1.25],[-1.1,0.1],[0,-1.1],[1.1,0.1]].map(v=>pvA(pvA(p,side,v[0]*r),y,v[1]*r)),S=ring(a,ra),E=ring(b,rb),m=pvL(a,b,0.5);for(let k=0;k<4;k++){const w=(k+1)%4;B.quad(S[k],S[w],E[w],E[k],pvK(col,k===1||k===2?0.9:1.06),m);}if(ends)B.quad(E[0],E[1],E[2],E[3],pvK(col,0.8),a);if(ends===2)B.quad(S[0],S[1],S[2],S[3],pvK(col,0.6),b);}
// walking legs, a pair to a plate: a thigh and a shin, the foot on the ground while the body goes on over it, then up and forward. A wave runs along them; a turning body steps further on its outside
function platedLegs(ctx,p){const F=ctx.F,pl=F.plates,n=Math.max(1,Math.round(p.n)),L=[],size=(ctx.spec&&ctx.spec.size||1)*0.5/(ctx.spec&&ctx.spec.s||1);
  for(let k=0;k<n;k++)for(const s of [1,-1]){const u=n>1?k/(n-1):0,z=p.z+k*p.dz,h=pltAt(pl.inn,z,p.f*s,-p.tuck),x=Math.abs(h[0]),g=lerp(1,0.72,u),w=p.wl*lerp(1,0.66,u*u),A=[s*x*0.62,h[1]+p.hy,z+0.15*pl.s/2],K=[s*(x+p.kx*g),h[1]+p.ky,z+0.06*pl.s],E=[s*(x+p.fx*g),p.floor,z-0.05*pl.s];
    L.push({k:pltOn(pl,z),s:s,A:A,K:K,E:E,w:w,x:E[0],ph:k*p.step+(s<0?p.side:0),l1:pvD(A,K),l2:pvD(K,E),d1:pvN(pvS(K,A)),d2:pvN(pvS(E,K)),f:0});}
  const leg=Math.max(...L.map(a=>a.l1+a.l2)),out={legs:true,leg:leg,thrust:n*2*p.wl*(p.kx+p.fx)*3,mass:n*2*p.wl*p.wl*leg*1.5};
  if(!ctx.bf||ctx.fp)return out;
  const pal=ctx.pal,far=!!ctx.far,parts=[];for(const a of L){const side=pvN(pvX(a.d1,a.d2)),b=a.w*0.55;
    parts.push(pltPart(pal.leg,undefined,B=>{if(far){pltRod(B,a.K,a.A,a.w,pal.leg);return;}pltTube(B,a.A,pvA(a.K,a.d1,-b),a.w*0.8,a.w*0.92,side,pal.leg);pltTube(B,pvA(a.K,a.d1,-b),pvA(a.K,a.d2,b),a.w*0.98,a.w*0.9,side,pvK(pal.joint,0.7));}));
    parts.push(pltPart(pal.leg,undefined,B=>{if(far)pltRod(B,a.K,a.E,a.w,pvK(pal.leg,0.94));else pltTube(B,pvA(a.K,a.d2,b*0.5),a.E,a.w*0.86,a.w*0.13,side,pvK(pal.leg,0.94));}));}
  const S=pltMesh(ctx,parts),M=new Float64Array(parts.length*12),I=pltRest(1),H=[0,0,0],W=[0,0,0],N=[0,0,0],T=[0,0,0],on=easer(4),ends=[0,1,L.length-2,L.length-1];let lt=-1,f=0;
  // the ground goes by under each foot at a speed of its own: back as the body goes on, and across under its two ends as it turns. They step in one time, each as far as its own ground has gone while it was down
  return Object.assign(out,{anim:(t,spd,st)=>{if(!pl.due)return;const dt=lt<0?0:clamp(t-lt,0,0.1);lt=t;const v=spd*size,w=st.turn||0,D=p.duty;let V=1e-4;for(const i of ends){const E=L[i].E;V=Math.max(V,Math.hypot(w*E[2],w*E[0]-v));}
    const go=on(t,Math.min(1,V/p.pace)),step=Math.max(0.05,go)*p.stride,K=step/V;f+=D/K*dt;
    for(let i=0;i<L.length;i++){const a=L[i],q0=f-a.ph/TAU,q=q0-Math.floor(q0),j=i*2;let d0,up=0;if(q<D)d0=q/D-0.5;else{const e=(q-D)/(1-D);d0=0.5-smooth(0,1,e);up=Math.sin(Math.PI*e);}
      pltPut(pl.M,a.k,a.A,H);pltPut(pl.M,a.k,a.E,W);W[0]-=w*a.E[2]*K*d0;W[1]=a.E[1]+up*p.lift*go;W[2]+=(w*a.E[0]-v)*K*d0; // the hip where its plate has it, the foot on the ground under the body
      let x=W[0]-H[0],y=W[1]-H[1],z=W[2]-H[2],d=Math.hypot(x,y,z);const most=(a.l1+a.l2)*0.995,k=d>most?most/d:1;x*=k;y*=k;z*=k;d*=k;const c=(a.l1*a.l1-a.l2*a.l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,a.l1*a.l1-c*c));x/=d;y/=d;z/=d;
      N[0]=a.s;N[1]=0.55;N[2]=0;const e=N[0]*x+N[1]*y;N[0]-=e*x;N[1]-=e*y;N[2]-=e*z;const nl=Math.hypot(N[0],N[1],N[2])||1; // the knee: out and up
      for(let r=0;r<3;r++){T[r]=(r===0?x:r===1?y:z)*c+N[r]/nl*h;}
      pltAim(PLR,a.d1,T[0]/a.l1,T[1]/a.l1,T[2]/a.l1);pltTurn(M,j,I,0,a.A,PLR,H[0]-a.A[0],H[1]-a.A[1],H[2]-a.A[2]);
      pltAim(PLR,a.d2,(x*d-T[0])/a.l2,(y*d-T[1])/a.l2,(z*d-T[2])/a.l2);pltTurn(M,j+1,I,0,a.K,PLR,H[0]+T[0]-a.K[0],H[1]+T[1]-a.K[1],H[2]+T[2]-a.K[2]);}
    pltDraw(S,M,pl.least);}});}
function pltAim(R,a,x,y,z){const vx=a[1]*z-a[2]*y,vy=a[2]*x-a[0]*z,vz=a[0]*y-a[1]*x,c=a[0]*x+a[1]*y+a[2]*z,k=1/Math.max(0.05,1+c);R[0]=c+vx*vx*k;R[1]=vx*vy*k-vz;R[2]=vx*vz*k+vy;R[3]=vx*vy*k+vz;R[4]=c+vy*vy*k;R[5]=vy*vz*k-vx;R[6]=vx*vz*k-vy;R[7]=vy*vz*k+vx;R[8]=c+vz*vz*k;} // the turn that takes the way a to the way (x, y, z), the shortest
// ---------- what it carries in front ----------
// the mouth: a small dark hole in a ring of short pale points that close on it
function platedMouth(ctx,p){const P=ctx.P,c=ctx.pal,r=p.R,at0=[0,p.y,p.z],n=pvN(p.where==='under'?[0,-0.78,0.62]:[0,-0.35,0.94]),x=pvN(pvX([0,1,0.01],n)),y=pvX(n,x),at=(a,k,h)=>pvA(pvA(pvA(at0,x,Math.cos(a)*r*k),y,Math.sin(a)*r*k),n,h*r);if(ctx.far||!ctx.bf||ctx.fp)return {reach:0};
  P.push(pltPart(c.joint,0,B=>{for(let i=0;i<6;i++){const a=i/6*TAU,b=(i+1)/6*TAU,m=(a+b)/2;B.tri(at(a,1,0),at(b,1,0),pvA(at0,n,-r*0.5),pvK(c.seam,0.6),pvA(at0,n,-9*r));B.tri(at(a,1.12,0),at(b,1.12,0),at(m,0.42,0.16),pvK(c.joint,0.44),pvA(at0,n,-9*r));}}));return {reach:0};}
const pltRod=(B,a,b,r,k)=>{const d=pvN(pvS(b,a)),x=pvN(pvX(d,[0.2,1,0.1])),y=pvX(x,d),T=[0,1,2].map(i=>pvA(pvA(a,x,Math.cos(i/3*TAU)*r),y,Math.sin(i/3*TAU)*r)),m=pvL(a,b,0.4);for(let i=0;i<3;i++)B.tri(T[i],T[(i+1)%3],b,k,m);}; // a spine, three-sided
// the comb: a few stiff rods forward from the shield's edge (rake), or a row of them hung down to the sand (teeth)
function platedComb(ctx,p){const n=Math.max(1,Math.round(p.n)),pl=ctx.F.plates,c=ctx.pal;if(ctx.bf&&!ctx.fp&&!ctx.far)ctx.P.push(pltPart(c.joint,0,B=>{
    if(p.style==='teeth')for(let i=0;i<n;i++){const u=(i+0.5)/n*2-1,x=u*p.x,z=p.z-u*u*p.x*0.87,h=i%2?p.stag:0,a=[x,p.y,z-h];pltRod(B,a,[x*1.05,p.y-p.len-(i%3)*p.len*0.016,z+p.len*Math.tan(p.rake*DEG)-h],p.w,pvK(c.joint,i%2?0.58:0.8));}
    else for(let i=0;i<n;i++)for(const s of [1,-1]){const u=n>1?i/(n-1):0,a=pltAt(pl.o,p.z,lerp(10,52,u)*s,-0.02*pl.s);pltRod(B,a,[a[0]*1.25,a[1]-0.02*pl.s,a[2]+p.len*lerp(1,0.74,u)],p.w,pvK(c.joint,0.72));}}));
  return {filter:p.sieve?n*p.w*p.len:0};}
// the tail: three stiff lobes round its end (plates), or one long spike (spine)
function platedTail(ctx,p){const pl=ctx.F.plates,y=pltRow(pl.o.R,p.style==='plates'?p.pz:p.sz)[4],A=p.style==='plates'?[0,118,-118].map(f=>{const u=[Math.sin(f*DEG),Math.cos(f*DEG),0];return {k:pl.n,p:[u[0]*0.06*pl.s,y+u[1]*0.06*pl.s,p.pz],d:[u[0]*0.52,u[1]*0.52,-1],e:[u[0],u[1],0.5],l:p.pl*(f?0.92:1),w:p.ph};}):[{k:pl.n,p:[0,y,p.sz],d:[0,0.02,-1],e:[1,0,0],l:p.sl,w:p.sr}];
  if(ctx.bf&&!ctx.fp)for(const a of A)ctx.P.push(pltPart(ctx.pal.flap,pl.n,B=>pltPaddle(B,ctx.pal,a.p,a.d,a.e,a.l,a.w,ctx.pal.flap,1.1,!!ctx.far)));
  return {thrust:p.style==='plates'?ctx.F.w1*ctx.F.w1*2:0,fins:ctx.fp?A.map(a=>pltFin(a)):null,extent:[A[0].p[2]-A[0].l*0.85,A[0].p[2]]};}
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
function platedEyes(ctx,p){const P=ctx.P,pl=ctx.F.plates,n=Math.max(1,Math.round(p.n));if(p.style==='side')for(let i=0;i<n;i++)for(const s of [1,-1]){const z=p.z-i*p.dz,f=(p.f+i*p.df)*s,a=pltAt(pl.o,z,f,0.01*pl.s),b=pltAt(pl.o,z,f,1),d=pvS(b,a);eye(P,ctx,a[0],a[1],a[2],d[0],d[1],d[2]+(i?0.3:0.6),i?p.size2:p.size,'dish');}
  else{const T=PLT[pl.form==='brow'?'brow':'shield'].trunk[0],R=pl.inn.R,z=lerp(R[R.length-1][0],pl.Z[0],T[0]),q=pltRow(R,z),w=(q[1]+T[1]*pl.s)*0.9; // the trunk's own front, and how much of it the brow's roof leaves to be seen
    for(let i=0;i<n;i++){const a=lerp(-p.arc,p.arc,n>1?i/(n-1):0.5)*DEG,x=clamp(Math.sin(a)*p.x,-w,w),c=Math.cos(a);eye(P,ctx,x,Math.min(p.y-p.drop*(1-c),q[4]+q[2]*(0.66-0.76*Math.pow(Math.abs(x)/w,1.5))),p.z+c*p.r,Math.sin(a)*0.1,0,1,p.size,'dish');}}}
