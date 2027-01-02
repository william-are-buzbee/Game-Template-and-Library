// longback.js — a long body in one skin (v11.507): the core `longback`, its mouth of wedges and its tail of lashes (creatures_spec.js holds their registry entries). Made for the eel; its links, plates,
// outline and swimming are numbers of the spec, so that another long animal is another set of them.
// The person, 1 January 2027, on the eel: "make it look less like a complete earth rip-off and consider that it needs to have unguiliform swimming (whatever is where you use your whole body to move) in order to be
// effective at turning in that environment"; of its mock-ups: "I find the corkscrew absolutely terrifying … it's confusing face is so freaky and I love that"; "the almost invisible eyes and pointy rather than meaty
// head is so creepy".
// The body is a chain of links behind a head (physics.js), and its skin one piece over them: each ring of the skin rides one link, so a face between two rings stretches and no joint gapes. Plates: each link's skin ends
// in an edge that lies over the next one, and that edge rides the next one (a plate fixed to its own link dug into the one behind at 17° of bend), so it lies over it at any bend. The mouth's arms are the head's own
// ridges drawn on to a point: shut there is no lip to see. Lengths are metres at the spec's scale; s is how far back from where the head turns (the head is at s under 0), and φ an angle round the body, 0 the top.
const LONGB={
  bend:0.6, // rad: the most a joint takes of a turn, which brings the eel about in a ring 1.1 m across; the plates' edges still lie on a third of the next one at 0.66
  lain:0.9, // how much of the swim's wave is gone out of a body laid so
  over:2.2, // m behind the turning point: the joints that share the head's turn (physics.js BEND.over, four of 0.68)
  wave:{neck:0.25,tail:1.8}, // the swim's swing of a part's heading at the neck and at the tail's end, of the amplitude
  push:0.26, // the drive a metre squared of its side gives: set so that the eel at 7 m goes what the old one would at that length, 6.8 m/s
  arm:{in:0.225,out:[1.15,0.45],ks:320,damp:24}, // the mouth's arms: they turn this share of the head's length behind its front, and how much of the opening each of the two lengths takes, so they stand open as claws do
  lash:{stiff:2,trail:0.35,rest:0.16,brake:0.5,grip:0.4,hold:-0.7,rate:3,writhe:0.05} // the lashes: how stiff, of the body's; how much less of its wave they have at their ends; rad each stands out by when it hangs still, at the most when the body slows, and holding on in its hole, where all of them turn down to the ground (hold); 1/s; the slow stir of them at rest
};
const LONGB_PROF=[[0.140,-5.70],[0.170,-5.5],[0.236,-4.8],[0.300,-4],[0.350,-3.2],[0.370,-2.5],[0.364,-1.9],[0.330,-1.2],[0.276,-0.6],[0.219,-0.14],[0.198,0],[0.167,0.2],[0.135,0.4],[0.101,0.6],[0.066,0.8]]; // the eel's outline: half its width, and where (the tail's end first)
const LONGB_END=new Float64Array(12),LONGB_LP=new Float64Array(3*40); // the last link's frame (x, y, z axes, where it starts) as the last lkPose or lkEnd left it, in the owner's frame
const lkH=(i,j,q)=>{const v=Math.sin(i*12.9898+j*78.233+(q||1)*37.719)*43758.5453;return v-Math.floor(v);},lkMix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
// ---------- its measures ----------
// J: where each link starts (the head's own first, then the n behind it) and the last ends; W(s): its half width there
function lkPlan(c){const n=Math.max(3,Math.round(c.n)),J=[c.neck-c.L,c.neck],T=c.prof;for(let k=0;k<n;k++)J.push(J[k+1]+c.L*(1-(1-c.lt)*k/(n-1)));
  const W=s=>{const z=-s,m=T.length;let i=1;while(i<m-1&&z>T[i][1])i++;const a=T[i-1],b=T[i],k=(z-a[1])/(b[1]-a[1]);return z<=T[0][1]?T[0][0]:Math.max(a[0]+(b[0]-a[0])*k,0.01);}; // past its front on along the same slope
  return {n:n,J:J,end:J[n+1],W:W,len:J[n+1]-J[0]};}
// its colours off a coat: its own where the coat has them, made of the back's and the belly's where not
function lkCoat(pal){const top=palk(pal,'top','mantle','flesh'),belly=pal.belly||lkMix(top,[1,1,1],0.4),f=(c,k)=>c.map(v=>v*k),side=pal.plate||lkMix(top,belly,0.22),dark=pal.dark||f(top,0.4),ridge=pal.ridge||f(top,0.85);
  return {top:top,side:side,belly:belly,ridge:ridge,dark:dark,seam:pal.seam||lkMix(pal.band||f(top,0.5),dark,0.45),under:lkMix(dark,pal.band||dark,0.2),lash:pal.fin||f(side,1.05),pad:lkMix(belly,pal.band||belly,0.35),pale:lkMix(side,belly,0.3),flesh:pal.band||[0.29,0.11,0.085],horn:pal.jaw||lkMix(belly,dark,0.45),throat:pal.mouth||f(dark,0.5)};}
// ---------- the skin ----------
// what a skin is made into: corners (model space, the segment each rides) and a colour a face; fr: the segments' frames in the pose it is drawn in
function lkOut(){return {p:[],c:[],id:[]};}
// rings R of points [x, y, z, segment], the same number in each; col(i, j, x, y, z): a face's colour, or null for none. o: a, b: shut at the first, the last, in this colour; flip: its inside is its outside (a throat)
function lkSkin(O,R,col,o){o=o||{};const m=R[0].length,V=[],K=[],D=(a,b)=>(a[0]-b[0])*(a[0]-b[0])+(a[1]-b[1])*(a[1]-b[1])+(a[2]-b[2])*(a[2]-b[2]);
  const tri=(a,b,d,i,j,end)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];if(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)<1e-8)return;const k=end||col(i,j,(a[0]+b[0]+d[0])/3,(a[1]+b[1]+d[1])/3,(a[2]+b[2]+d[2])/3);if(k){V.push(a,b,d);K.push(k);}};
  for(let j=0;j<R.length-1;j++)for(let i=0;i<m;i++){const a=R[j][i],b=R[j][(i+1)%m],d=R[j+1][(i+1)%m],e=R[j+1][i];if(D(a,d)<=D(b,e)){tri(a,b,d,i,j);tri(a,d,e,i,j);}else{tri(a,b,e,i,j);tri(b,d,e,i,j);}}
  if(o.a)for(let i=1;i<m-1;i++)tri(R[0][0],R[0][i+1],R[0][i],i,0,o.a);if(o.b){const l=R[R.length-1];for(let i=1;i<m-1;i++)tri(l[0],l[i],l[i+1],i,0,o.b);}
  let cx=0,cy=0,cz=0,v=0;for(const q of V){cx+=q[0]/V.length;cy+=q[1]/V.length;cz+=q[2]/V.length;} // turned outward whatever way the rings run
  for(let i=0;i<V.length;i+=3){const a=V[i],b=V[i+1],d=V[i+2],ax=a[0]-cx,ay=a[1]-cy,az=a[2]-cz,bx=b[0]-cx,by=b[1]-cy,bz=b[2]-cz;v+=(ay*bz-az*by)*(d[0]-cx)+(az*bx-ax*bz)*(d[1]-cy)+(ax*by-ay*bx)*(d[2]-cz);}
  const f=(v<0)!==!!o.flip;for(let i=0;i<V.length;i+=3)for(const q of f?[V[i],V[i+2],V[i+1]]:[V[i],V[i+1],V[i+2]]){O.p.push(q[0],q[1],q[2]);O.id.push(q[3]);O.c.push(K[i/3][0],K[i/3][1],K[i/3][2]);}}
// a piece that is fixed to the head, as a part of the body (base: the part's own colour, which the seat gives an eye's lip: creatures_spec.js eyesIn)
function lkPart(base,draw){if(GEO_TAPE!==null&&GEO_TAPE.play)return part(LAZY_G,0,0,0,base);const O=lkOut(),g=new THREE.BufferGeometry();draw(O);for(let i=0;i<O.c.length;i++)O.c[i]/=base[i%3];g.setAttribute('position',new THREE.Float32BufferAttribute(O.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(O.c,3));return part(g,0,0,0,base);}
// the frames of a chain's links in a pose (the owner's frame, points P): x, y, z axes and the start of each, its y carried from link to link, not turned to an up — as rigSkin has them
function lkFrames(c,P){const F=new Float64Array(12*c.n);let ux=c.up[0],uy=c.up[1],uz=c.up[2];
  for(let k=0;k<c.n;k++){const i=k*3,f=k*12;let zx=(P[i+3]-P[i])*c.sign,zy=(P[i+4]-P[i+1])*c.sign,zz=(P[i+5]-P[i+2])*c.sign;const l=Math.hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;const d=ux*zx+uy*zy+uz*zz;ux-=zx*d;uy-=zy*d;uz-=zz*d;const m=Math.hypot(ux,uy,uz)||1;ux/=m;uy/=m;uz/=m;
    F[f]=uy*zz-uz*zy;F[f+1]=uz*zx-ux*zz;F[f+2]=ux*zy-uy*zx;F[f+3]=ux;F[f+4]=uy;F[f+5]=uz;F[f+6]=zx;F[f+7]=zy;F[f+8]=zz;F[f+9]=P[i];F[f+10]=P[i+1];F[f+11]=P[i+2];}return F;}
// a drawn skin taken apart for the rig: each corner and its face's normal in the frame of the segment it rides (what makeRig gathers from its segments' parts)
function lkBind(O,chains){const n=O.id.length,r={pos:new Float32Array(n*3),nor:new Float32Array(n*3),col:O.c,sg:O.id},S=[];for(const c of chains){const F=lkFrames(c,c.restL);for(let k=0;k<c.n;k++)S[c.base+k]=F.subarray(k*12,k*12+12);}
  const p=O.p;for(let i=0;i<n;i+=3){const o=i*3,ux=p[o+3]-p[o],uy=p[o+4]-p[o+1],uz=p[o+5]-p[o+2],vx=p[o+6]-p[o],vy=p[o+7]-p[o+1],vz=p[o+8]-p[o+2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    for(let q=i;q<i+3;q++){const F=S[O.id[q]],h=q*3,x=p[h]-F[9],y=p[h+1]-F[10],z=p[h+2]-F[11];for(let a=0;a<3;a++){r.pos[h+a]=F[a*3]*x+F[a*3+1]*y+F[a*3+2]*z;r.nor[h+a]=F[a*3]*nx+F[a*3+1]*ny+F[a*3+2]*nz;}}}
  return r;}
// The skin by its points. A face has three corners of its own and one normal, so a point of the skin is written wherever faces meet, five times on the mean; and a face that runs over a joint turns with two links and has neither's normal. So
// each point is placed once and copied to its corners, and each face's normal is taken off them. u: the points in their links' frames, f: where those frames stand in rigSkin's list, ix: the point of each corner, w: where they are.
// Made once for a shape (LONGB_K, the last few): it is the same for every animal of it
const LONGB_K=[];
function lkPoints(rig){const L=rig.lo,SG=rig.sg,n=SG.length;for(const o of LONGB_K)if(o.lo.length===L.length){let i=0;while(i<L.length&&o.lo[i]===L[i])i++;let v=0;if(i===L.length)while(v<n&&o.sg[v]===SG[v])v++;if(i===L.length&&v===n)return o.K;}
  const at=new Map(),u=[],f=[],ix=new Uint16Array(n);for(let v=0;v<n;v++){const i=v*3,k=SG[v]+','+L[i]+','+L[i+1]+','+L[i+2];let q=at.get(k);if(q===undefined){q=f.length;at.set(k,q);u.push(L[i],L[i+1],L[i+2]);f.push(SG[v]*12);}ix[v]=q*3;}
  const K={u:Float32Array.from(u),f:Int32Array.from(f),ix:ix,w:new Float32Array(u.length)};LONGB_K.unshift({lo:L.slice(),sg:SG.slice(),K:K});if(LONGB_K.length>12)LONGB_K.pop();return K;}
function lkFlat(K,F,pos,nor){const U=K.u,A=K.f,W=K.w,X=K.ix;for(let q=0,i=0,m=A.length;q<m;q++,i+=3){const f=A[q],x=U[i],y=U[i+1],z=U[i+2];W[i]=F[f]*x+F[f+3]*y+F[f+6]*z+F[f+9];W[i+1]=F[f+1]*x+F[f+4]*y+F[f+7]*z+F[f+10];W[i+2]=F[f+2]*x+F[f+5]*y+F[f+8]*z+F[f+11];}
  for(let v=0,o=0,m=X.length;v<m;v+=3,o+=9){const a=X[v],b=X[v+1],c=X[v+2],ax=W[a],ay=W[a+1],az=W[a+2],bx=W[b],by=W[b+1],bz=W[b+2],cx=W[c],cy=W[c+1],cz=W[c+2],ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az;let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);nx*=l;ny*=l;nz*=l;
    pos[o]=ax;pos[o+1]=ay;pos[o+2]=az;pos[o+3]=bx;pos[o+4]=by;pos[o+5]=bz;pos[o+6]=cx;pos[o+7]=cy;pos[o+8]=cz;nor[o]=nor[o+3]=nor[o+6]=nx;nor[o+1]=nor[o+4]=nor[o+7]=ny;nor[o+2]=nor[o+5]=nor[o+8]=nz;}}
// ---------- the head ----------
// twelve points round for a mouth of six: a ridge to each of its arms and a furrow between. Each ring's points stand a little forward or back of it, and where the mouth begins the ridges start well in front of the
// furrows, so that no line goes round
const LONGB_HEAD=[[1,0.8],[0.775,0.93],[0.5375,1],[0.275,0.8],[0.0125,0.33]]; // the rings: where, of the head's length, and how deep the furrows, of `ridge`
const lkJog=(i,j,f)=>j===0?(i%2?0.062:-0.045)+(lkH(i,0,31)-0.5)*0.035:(lkH(i,j,31)-0.5)*0.115*(f===undefined?1:f);
function lkHeadRings(c,M,m){return LONGB_HEAD.map((h,j)=>Array.from({length:m*2},(_,i)=>{const s=-h[0]*c.hl,d=lkJog(i,j),a=i*Math.PI/m,w=M.W(s+d)*(j?1+(lkH(i,j,57)-0.5)*(j<2?0.02:0.045):1)*(i%2?1-c.ridge*h[1]:1);return [Math.sin(a)*w,Math.cos(a)*w,-s-d,0];}));}
// the head's markings: patches of three tones, no two sides of it alike, and dark ones of an eye's size here and there, so that the eyes are some of them (eyes: [z, φ, r] of the chief ones, each in a patch)
function lkHeadCol(C,eyes){const top=lkMix(C.top,C.ridge,0.4),side=lkMix(C.side,C.top,0.35);return (i,j,x,y,z)=>{const a=Math.abs(Math.atan2(x,y))/DEG;let v=a<50?top:a<112?side:lkMix(side,C.belly,a<148?0.3:0.55);const h=lkH(i,j,3),g=lkH(i>>1,j,6);
  if(h>0.66)v=lkMix(v,C.pale,0.38);if(g<0.27)v=lkMix(v,C.dark,0.86);else if(h<0.25)v=lkMix(v,C.dark,0.4);for(const e of eyes)if(Math.abs(z-e[0])<e[2]*2.6&&Math.abs(a-Math.abs(e[1]))<22)v=lkMix(v,C.dark,0.8);const k=1+(lkH(i*2+1,j,21)-0.5)*0.12;return [v[0]*k,v[1]*k,v[2]*k];};}
// a place on the head's skin: s back, φ round, l over it
function lkOn(H,s,ph,l){const z=-s,m=H[0].length,at=i=>{let j=1;while(j<H.length-1&&z<H[j][i][2])j++;const a=H[j-1][i],b=H[j][i],k=clamp((z-a[2])/(b[2]-a[2]),0,1);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];},w=Math.PI*2/m,u=((ph/w)%m+m)%m,i=Math.floor(u),p=at(i),q=at((i+1)%m),dx=Math.sin(ph),dy=Math.cos(ph),den=dx*(q[1]-p[1])-dy*(q[0]-p[0]),r=(p[0]*(q[1]-p[1])-p[1]*(q[0]-p[0]))/den+(l||0);return [dx*r,dy*r,z,0];}
// ---------- the core ----------
function lkBody(ctx,c){
  const P=ctx.P,M=lkPlan(c),n=M.n,parts=(ctx.spec&&ctx.spec.parts)||[],C=lkCoat(ctx.pal),mouth=parts.find(p=>p.kind==='mouth'&&p.style==='wedges'),eyes=parts.find(p=>p.kind==='eyes'&&Array.isArray(p.at)),m=mouth?Math.max(3,Math.round(mouth.n||6)):6,H=lkHeadRings(c,M,m),hc=lkHeadCol(C,eyes?eyes.at.filter(e=>e[2]>0.03).map(e=>[e[1],e[0],e[2]]):[]),
    ch=makeChain(n+1,-1,0,1,0,{ks:c.ks,damp:c.damp,cosMax:c.cosMax}),beat=ctx.beat||(ctx.spec&&ctx.spec.core.beat)||[2.2,0.8],pl=Math.max(1,Math.round(c.plates)),m9=pl*3;
  ch.kind=4;ch.z0=-M.J[0];ch.curve=c.kph;ch.sy=1;ch.dz=M.J[n+1]-M.J[0];for(let k=0;k<=n;k++){ch.rl[k]=M.J[k+1]-M.J[k];ch.rr[k]=M.W((M.J[k]+M.J[k+1])/2)*(k?1:0.8);}
  const skins=[],chains=[ch],still=[()=>{const a=ch.sp0,B=ch.bend;ch.sp0=0;ch.bend=null;lkPose(ch);ch.sp0=a;ch.bend=B;}],LB={c:c,ch:ch,M:M,C:C,H:H,hc:hc,m:m,skins:skins,chains:chains,still:still}; // what its own mouth and tail are drawn to and add themselves to: their chains, their part of the one skin, and the pose it is drawn in (still: straight, shut)
  P.push(lkPart(C.dark,O=>lkSkin(O,mouth?H.slice(1):H,(i,j,x,y,z)=>hc(i,mouth?j+1:j,x,y,z))));
  if(!mouth){const r=M.W(-c.hl)*0.9;P.push(part(G.pit([r,c.hl],r*2,m*2),0,0,0,C.throat,{r:[HPI,0,0]}));} // another mouth stands on its front (a ring of petals): a hole for it
  for(const v of Array.isArray(c.vents)?c.vents:[])P.push(lkPart(C.throat,O=>{const a=v[0]*DEG,b=v[2]*DEG,w=v[3],q=(s,f,l)=>lkOn(H,s,f,l);lkSkin(O,[[q(v[1]-w*0.2,a-b,0.008),q(v[1]-w*0.5,a,0.014),q(v[1]-w*0.2,a+b,0.008),q(v[1],a,-0.01)],[q(v[1]+w*0.2,a-b,0.008),q(v[1]+w*0.5,a,0.013),q(v[1]+w*0.2,a+b,0.008),q(v[1],a,-0.01)]],i=>i<2?C.throat:null);}));
  // the head's hind edge over the first link, and the links: each a plate a side, its edge drawn out to a point over the one behind, the first hardly more than lines
  skins.push((O,far)=>{const J=M.J,W=M.W,id=ch.base,ring=(s,w,k,f)=>Array.from({length:m9},(_,i)=>{const a=i*TAU/m9,q=f?f(i):[0,1];return [Math.sin(a)*w*q[1],Math.cos(a)*w*q[1],-s-q[0],id+k];});
    const shade=(i,j,x,y,z)=>{const a=Math.abs(Math.atan2(x,y))/DEG,k=j>>1,e=i%3===1,low=i*360/m9>=118&&i*360/m9<238;if(e)return lkMix(lkMix(hc(i,j+20,x,y,z),C.seam,Math.min(1,k*0.34)),a>110?C.belly:C.top,a>110?0.4:0.15);
      let v=low?lkMix(C.side,C.belly,0.9):a<30?C.ridge:a<75?C.top:C.side;const h=lkH(k,i,7);if(a<115&&(k%5===1||k%5===2&&h>0.45))v=lkMix(v,C.dark,0.75);else if(a<115&&h>0.78)v=lkMix(v,C.belly,0.3);return k<3?lkMix(hc(i,j+20,x,y,z),v,0.25+0.25*k):v;},
      tone=(i,j,x,y,z)=>{const v=j%2?C.under:shade(i,j,x,y,z),k=1+(lkH(i*2,j,5)-0.5)*0.12;return [v[0]*k,v[1]*k,v[2]*k];};
    if(far){const R=[];for(let k=0;k<=n;k+=k<n?Math.min(2,n-k):1)R.push(Array.from({length:6},(_,i)=>{const a=i*TAU/6,s=k?J[k+1]:-0.05,w=W(s)*1.04;return [Math.sin(a)*w,Math.cos(a)*w,-s,id+Math.min(n,k)];}));R.unshift(R[0].map(()=>[0,0,c.hl*1.42,id]));
      lkSkin(O,R,(i,j,x,y,z)=>{const a=Math.abs(Math.atan2(x,y))/DEG,v=a<70?C.top:a<115?lkMix(C.side,C.seam,0.4):lkMix(C.side,C.belly,0.9);return lkMix(v,C.dark,j?0.12+0.3*lkH(i,j,7):0.3);},{b:C.under});return;}
    const h=H[H.length-1],t=m*2/pl,nk=c.neck,hood=h.map((_,i)=>{const a=i*Math.PI/m,p=i%t===0,w=W(nk+0.02)*(p?1.045:1.02);return [Math.sin(a)*w,Math.cos(a)*w,-nk-0.02-(p?0.075:i%t===t/2?-0.02:0.01),id+1];});
    lkSkin(O,[h,hood,h.map((_,i)=>{const a=i*Math.PI/m,w=W(nk)*0.9;return [Math.sin(a)*w,Math.cos(a)*w,-nk,id+1];})],(i,j,x,y,z)=>j?C.under:hc(i,4,x,y,z));
    const R=[ring(nk-0.04,W(nk-0.04)*0.9,1)];for(let k=0;k<n;k++){const s=J[k+2],w=W(s),q=Math.min(1,0.3+0.22*k),b=Math.min(n,k+2);R.push(ring(s,w*(1+c.lift*(0.57+1.43*q)),b,i=>i%3===0?[c.lap*(1-0.026*k)*(0.35+0.65*q),1+c.lift*(1+0.71*q)]:[-0.03*q,1]),ring(s-0.02,w*(1-0.14*q),b));}
    lkSkin(O,R,tone,{b:C.under});});
  let vol=0,side=0,Rmax=0;const N=60,z0=M.end,z1=-c.hl;for(let i=0;i<N;i++){const w=M.W(z1+(z0-z1)*(i+0.5)/N),d=(z0-z1)/N;vol+=Math.PI*0.94*w*w*d;side+=2*w*d;Rmax=Math.max(Rmax,w);}
  const wAt=z=>M.W(-z);let ck=null,was=0,rev=0;const calm=easer(2); // rev: the wave runs the other way while it backs
  return {L:c.hl+M.end,nose:c.hl,tail:-M.end,Rmax:Rmax,rAt:wAt,wAt:wAt,hAt:wAt,zAt:u=>lerp(c.hl,-M.end,u),sway:false,round:true,lk:LB,
    anchors:{eyes:{z:c.hl*0.52,R:M.W(-c.hl*0.52)},mouth:{z:c.hl,r:M.W(-c.hl)*4,len:c.hl*0.42,n:6,w:M.W(-c.hl)},chevrons:{z0:-c.neck,z1:-M.end,ds:c.L,sz:Rmax*0.25}},
    finish:(Pf,mat)=>{const rig=lkRig(LB,[{parts:Pf,chain:ch,k:0,oz:ch.z0}],mat,false);rig.mesh.userData.far=()=>{const S=chains.map(c=>c.restL.slice()),r=lkRig(LB,[],mat,true);if(LKF.laid){lkLaid(ch,chains);rigRest(r);}chains.forEach((c,i)=>c.restL.set(S[i]));return r.geo;};return rig;}, // far: the body far off (parts.js bakeLOD): a plain tube of the same outline and colours, a tenth of the faces; and as it lies in its hole (lkFar)
    anim:(t,spd)=>{if(!ck)ck=swimClock(beat[0],beat[1]);const q=ck(t,spd);if(ch.back)rev+=2*(q-was);was=q;ch.ph=q-rev;ch.sp0=c.amp*Math.min(1,c.sp0+spd*c.spk)*(1-calm(t,ch.lie)*LONGB.lain);lkPose(ch);},
    thrust:side*c.amp*LONGB.push*Math.sqrt(beat[0]+beat[1]),mode:'undulate',hit:[{a:[0,0,-0.45*c.hl],b:[0,0,c.hl*0.7],r:M.W(0)*1.1}].concat(Array.from({length:Math.ceil(n/2)},(_,i)=>{const a=i*2+1,b=Math.min(n+1,a+2);return {a:[0,0,-M.J[b]],b:[0,0,-M.J[a]],r:Math.max(ch.rr[a],ch.rr[b-1]),k0:a,k1:b,own:b>n?'tail':''};})), // the head, then a capsule to each two links (physics.js worldShapes); the last of them is where its lashes hang: bitten through there, they go
    volume:vol,area:Math.PI*Rmax*Rmax,cd:0.5,jet:false,fins:[]};}
// the one skin over all its chains, in the pose they are still in; segs: what else the rig carries (the head's pieces)
function lkRig(LB,segs,mat,far){for(const f of LB.still)f();const rig=makeRig(segs.concat(LB.skins.map(f=>({parts:[],chain:null,k:0,oz:0,skin:()=>{const O=lkOut();f(O,far);return lkBind(O,LB.chains);}}))),mat,LB.chains);rig.flat=lkPoints(rig);rigRest(rig);return rig;}
// ---------- the mouth: wedges ----------
// Its arms are the head's ridges drawn on: each a wedge of the same taper, its root points the head's own front ring, which rides them, so the mouth opens out of the point with the skin of the face drawn open round it.
// Each is a chain of two lengths of the one rig (physics.js), hinged a little way back in the head; it opens by `gape` on the bite, and arms.js flares it at a prey and shuts it on what it has, as any mouth's arms
function lkMouth(ctx,p){
  const LB=ctx.F.lk;if(!LB)return {};const c=LB.c,M=LB.M,C=LB.C,m=LB.m,A=LONGB.arm,s0=-c.hl,sr=s0+A.in*c.hl,R=M.W(s0),r1=M.W(sr)*0.75,r2=R*0.1,L=p.len+A.in*c.hl,al=Math.atan2(r1-r2,L),l=Math.hypot(r1-r2,L)/2,arms=[],ids=LB.ch;
  for(let a=0;a<m;a++){const g=[Math.sin(a*TAU/m),Math.cos(a*TAU/m)],k=makeChain(2,1,g[0],g[1],0,{ks:A.ks,damp:A.damp,cosMax:0.45});k.phi=a*TAU/m;k.kind=4;k.i=a;k.dz=l;k.mouth=true;k.sx=g[0];k.sy=g[1];k.of=LB.ch;k.rl[0]=k.rl[1]=l;k.rr[0]=R*0.5;k.rr[1]=R*0.3;arms.push(k);LB.chains.push(k);}
  let was=-1;const pose=open=>{const on=Math.abs(open-was)>1e-3;if(on)was=open;for(const k of arms){const T=k.restL;if(on)k.z=t+0.5; // it moves: simulated till it is still (lkStep)
      let r=r1,z=-sr;T[0]=k.sx*r;T[1]=k.sy*r;T[2]=z;for(let j=0;j<2;j++){const th=open*A.out[j]-al;r+=Math.sin(th)*l;z+=Math.cos(th)*l;T[j*3+3]=k.sx*r;T[j*3+4]=k.sy*r;T[j*3+5]=z;}}};
  LB.still.push(()=>pose(0));pose(0);
  LB.skins.push((O,far)=>{if(far)return;const H=LB.H,m2=m*2,F=H[0].map((q,i)=>[q[0],q[1],q[2],arms[i>>1].base]),sl=(M.W(s0+0.1)-R)/(0.1*R),f0=c.ridge*LONGB_HEAD[0][1],sn=Math.sin(Math.PI/m),cs=Math.cos(Math.PI/m),TH=[];
    lkSkin(O,[H[1].map(q=>[q[0],q[1],q[2],ids.base]),F],(i,j,x,y,z)=>LB.hc(i,0,x,y,z));
    for(let a=0;a<m;a++){const k=arms[a],g=[k.sx,k.sy],t=[g[1],-g[0]],len=p.len*[1,0.95,1.02,0.97,1.03,0.94][a%6],at=(s,x,r,j)=>[g[0]*r+t[0]*x,g[1]*r+t[1]*x,-s,k.base+j],rad=u=>R*(1-Math.pow(u,1.3)*0.86);
      const V=[0,0.3,0.64,1],ring=u=>{const r=rad(u),b=r*(1-f0*(1-0.5*u)),w=b*sn*(1-0.012-0.16*u*u),s=s0-len*u,v=(q,x,y)=>{const d=lkJog((a*2+q+m2)%m2,0)*Math.pow(1-u,1.5),e=1+d*sl;return at(s+d,x*e,y*e,1);};return [v(0,0,r),v(1,w,b*cs),at(s,0,r*(0.16+0.1*u),1),v(-1,-w,b*cs)];};
      const S=V.map((u,j)=>j?ring(u):[F[a*2],F[a*2+1],at(s0+0.02,0,R*0.5,0),F[(a*2-1+m2)%m2]]);TH.push(S[0][2],S[0][1]);
      lkSkin(O,S,(q,j,x,y,z)=>{const u=(V[j]+V[j+1])/2;return q===1||q===2?lkMix(C.flesh,C.dark,u*u*0.8).map(v=>v*(q===1?1:0.86)):lkMix(LB.hc((a*2+(q?m2-1:0))%m2,-1-j,x,y,z),C.dark,0.75*u*u);},{b:C.dark});
      for(const u of [0.46,0.72]){const s=s0-len*u,w=R*0.17*(1.25-0.6*u),r=rad(u)*0.3,tip=at(s+w*1.2,0,r-w*1.5,1);lkSkin(O,[[at(s-w,-w*0.6,r,1),at(s-w,w*0.6,r,1),at(s+w,0,r,1)],[tip,tip,tip]],()=>C.horn);}}
    const e=[0,0,-(s0+R*6),ids.base];lkSkin(O,[TH,H[1].map(q=>[q[0]*0.82,q[1]*0.82,q[2],ids.base]),TH.map(()=>e)],()=>C.throat,{flip:true});}); // the throat, from the arms' own roots and within the head's skin, so that nothing shows through
  return {anim:(t,spd,st)=>pose(p.idle+p.tell*(st.tell||0)+p.kk*Math.max(st.strike||0,p.pulse?st.pulse||0:0)),mass:m*p.len*R*R*0.8,lk:arms};}
// ---------- the tail: lashes ----------
// n lashes from the last link: shut they are one blade that carries the body's wave on and pushes the water; as the body slows they stand out and brake it, and when it hangs still they hang a little open. Each is a chain
// whose root is the last link as it is, not as it is asked to be (chain.of): lkHang. Its shape is made in that link's frame (gw)
function lkTail(ctx,p){
  const LB=ctx.F.lk,Q=LONGB.lash;if(!LB)return {};const c=LB.c,M=LB.M,C=LB.C,b=LB.ch,n=Math.max(1,Math.round(p.n)),sg=Math.max(2,Math.round(p.segs)),last=b.rl[b.n-1],out=p.w*0.44,all=[],U=j=>j?0.14+0.86*(j-1)/(sg-1):0;
  for(let i=0;i<n;i++){const a=i*TAU/n,L=p.len*(i%3?0.9:1),k=makeChain(sg,-1,Math.sin(a),Math.cos(a),0,{ks:c.ks*Q.stiff,damp:c.damp,cosMax:c.cosMax});k.phi=a;k.ph=i*2.1;k.kind=4;k.i=i;k.dz=L;k.sx=Math.sin(a);k.sy=k.cy=Math.cos(a);k.of=b;k.gw=new Float32Array(3*sg+3);for(let j=0;j<sg;j++){k.rl[j]=L*(U(j+1)-U(j));k.rr[j]=p.w*(1.05-U(j))*0.8;}all.push(k);LB.chains.push(k);}
  const d0=M.len-last,pose=(open,stir,t)=>{const w0=lkWave(b,d0);for(const k of all){const G=k.gw;let x=k.sx*out,y=k.sy*out,z=-(last-0.1),s=M.len-0.1;G[0]=x;G[1]=y;G[2]=z;
    for(let j=0;j<sg;j++){const l=k.rl[j],q=stir*Math.sin(t*0.7+k.ph-j*0.8),th=open*(1.2-0.9*j/(sg-1))+q,w=lkWave(b,s)*(1-Q.trail*(j+1)/sg)-w0+(stir?q*0.6:0),ct=Math.cos(th),sh=Math.sin(th);x+=l*(k.sx*sh-Math.sin(w)*ct);y+=l*k.sy*sh;z-=l*Math.cos(w)*ct;s+=l;G[j*3+3]=x;G[j*3+4]=y;G[j*3+5]=z;}lkHang(k);}};
  LB.still.push(()=>{const a=b.sp0;b.sp0=0;pose(0,0,0);b.sp0=a;});
  LB.skins.push((O,far)=>{for(const k of all){const g=[k.sx,k.sy],t=[-g[1],g[0]],L=k.dz,s1=M.end-0.1,sec=j=>{const u=U(j),h=1-Math.pow(u,1.35)*0.94,f=u?1:0.8,r=(p.w*h+0.004)*f,w=(p.w*0.86*h+0.003)*f,at=(x,y)=>[g[0]*(out+x)+t[0]*y,g[1]*(out+x)+t[1]*y,-s1-u*L,k.base+Math.min(j,sg-1)];return [at(r*(1+0.5*Math.sin(Math.PI*Math.min(1,u*1.1))),0),at(-0.15*r,w),at(-0.5*r,0),at(-0.15*r,-w)];};
    if(far){const R=[0,Math.ceil(sg/2)].map(j=>{const q=sec(j);return [q[0],q[1],q[3]];}),e=[g[0]*out,g[1]*out,-s1-L,k.base+sg-1];R.push([e,e,e]);lkSkin(O,R,i=>i===1?C.pad:C.lash);continue;}
    lkSkin(O,Array.from({length:sg+1},(_,j)=>sec(j)),(i,j)=>{const v=i===1||i===2?C.pad:j%3===1?lkMix(C.lash,C.dark,0.5):C.lash,q=1+(lkH(i*2,j,9+k.i)-0.5)*0.12;return [v[0]*q,v[1]*q,v[2]*q];},{a:C.under,b:C.pad});}});
  const slow=easer(1.2),op=easer(LONGB.lash.rate);
  return {anim:(t,spd)=>{const br=clamp((slow(t,spd)-spd)/2.5,0,1),still=1-clamp(spd/1.2,0,1),o=op(t,Math.max(Q.rest*still,Q.brake*br,Q.grip*b.lie));for(const k of all)k.sy=lerp(k.cy,Q.hold,b.lie);pose(o,Q.writhe*clamp(o/Q.rest,0,1),t);},
    thrust:n*p.len*p.w*c.amp*LONGB.push*Math.sqrt(ctx.beat[0]+ctx.beat[1]),mass:n*p.len*p.w*p.w*0.7,area:n*p.len*p.w*DERIVE_K.lobeF,extent:[0.1-M.end-p.len,-M.end],lk:all,
    fins:ctx.fp?[[0.3,3.9],[3.9,0.3]].map(q=>finPlate(p.w*q[0],p.w*q[1],p.len*0.6,[{p:[0,0,-M.end-p.len*0.4]}])):null};} // for the sum (derive), what they are shut: a stalk as broad as they are together, from the side and from above, tapered; it steadies a turn either way
// ---------- the pose, and how it turns ----------
// the swim: the heading of the part d m down the chain, off the way the body lies (rad): a wave that runs from the neck to the tail and grows on the way (parts.js tailPose's, its phase by the metre)
function lkWave(c,d){return c.sp0*(LONGB.wave.neck+(LONGB.wave.tail-LONGB.wave.neck)*Math.min(1,d/c.dz))*Math.sin(c.ph-d*c.curve);}
// its rest: each link off the one before by the joint's bend (c.bend: yaw, pitch) and the wave, in the frame of the link before and not off one up, so that it may stand on its tail or lie folded over itself. c: ph, sp0,
// curve: the wave's phase, amplitude and rad a metre; z0: where it starts
function lkPose(c){const R=c.restL,B=c.bend,n=c.n,E=LONGB_END;let x0=1,x1=0,x2=0,y0=0,y1=1,y2=0,z0=0,z1=0,z2=1,px=0,py=0,pz=c.z0,d=0,was=0;const a0=c.sp0*LONGB.wave.neck,a1=c.sp0*(LONGB.wave.tail-LONGB.wave.neck)/c.dz;R[0]=px;R[1]=py;R[2]=pz;
  for(let k=0;k<n;k++){if(k>0){const w=(a0+a1*d)*Math.sin(c.ph-d*c.curve);let Y=w-was,T=0;was=w;if(B!==null){Y+=B[k*2];T=B[k*2+1];}
      if(Y!==0){const q=Math.cos(Y),h=Math.sin(Y),a=z0*q+x0*h,b=z1*q+x1*h,g=z2*q+x2*h;x0=x0*q-z0*h;x1=x1*q-z1*h;x2=x2*q-z2*h;z0=a;z1=b;z2=g;}
      if(T!==0){const q=Math.cos(T),h=Math.sin(T),a=z0*q+y0*h,b=z1*q+y1*h,g=z2*q+y2*h;y0=y0*q-z0*h;y1=y1*q-z1*h;y2=y2*q-z2*h;z0=a;z1=b;z2=g;}}
    if(k===n-1){E[0]=x0;E[1]=x1;E[2]=x2;E[3]=y0;E[4]=y1;E[5]=y2;E[6]=z0;E[7]=z1;E[8]=z2;E[9]=px;E[10]=py;E[11]=pz;}
    const l=c.rl[k],i=k*3+3;px-=z0*l;py-=z1*l;pz-=z2*l;d+=l;R[i]=px;R[i+1]=py;R[i+2]=pz;}}
// what hangs from a body's last link, put where that link is (LONGB_END): its pose there, and which way is its outside
function lkHang(c){const E=LONGB_END,G=c.gw,R=c.restL;for(let i=0,m=c.n*3+3;i<m;i+=3){const x=G[i],y=G[i+1],z=G[i+2];R[i]=E[9]+E[0]*x+E[3]*y+E[6]*z;R[i+1]=E[10]+E[1]*x+E[4]*y+E[7]*z;R[i+2]=E[11]+E[2]*x+E[5]*y+E[8]*z;}
  c.up[0]=E[0]*c.sx+E[3]*c.sy;c.up[1]=E[1]*c.sx+E[4]*c.sy;c.up[2]=E[2]*c.sx+E[5]*c.sy;}
// the last link of a body as it is simulated, into LONGB_END: its frames carried down the chain as the skin's are
function lkEnd(c,e,s){const P=c.pts,n=c.n,q=1/(s*s),E=LONGB_END,Q=LONGB_LP,tx=e[12],ty=e[13],tz=e[14];for(let i=0,m=n*3+3;i<m;i+=3){const x=P[i]-tx,y=P[i+1]-ty,z=P[i+2]-tz;Q[i]=(e[0]*x+e[1]*y+e[2]*z)*q;Q[i+1]=(e[4]*x+e[5]*y+e[6]*z)*q;Q[i+2]=(e[8]*x+e[9]*y+e[10]*z)*q;}
  let ux=c.up[0],uy=c.up[1],uz=c.up[2],zx=0,zy=0,zz=1;for(let i=0,m=n*3;i<m;i+=3){zx=Q[i]-Q[i+3];zy=Q[i+1]-Q[i+4];zz=Q[i+2]-Q[i+5];const l=1/(Math.sqrt(zx*zx+zy*zy+zz*zz)||1);zx*=l;zy*=l;zz*=l;const d=ux*zx+uy*zy+uz*zz;ux-=zx*d;uy-=zy*d;uz-=zz*d;const h=1/(Math.sqrt(ux*ux+uy*uy+uz*uz)||1);ux*=h;uy*=h;uz*=h;}
  E[0]=uy*zz-uz*zy;E[1]=uz*zx-ux*zz;E[2]=ux*zy-uy*zx;E[3]=ux;E[4]=uy;E[5]=uz;E[6]=zx;E[7]=zy;E[8]=zz;const i=n*3-3;E[9]=Q[i];E[10]=Q[i+1];E[11]=Q[i+2];}
function lkRoot(c,e,s){if(c.i===0)lkEnd(c.of,e,s);lkHang(c);}
// the chain a body is, where it is one (the old chain core, this one): what shakes and hauls with its front half (combat.js), lies limp whole and is eaten from its tail up (eating.js)
function lkLive(o){const q=lkChain(o.b);return q!==null&&!q.fresh&&(o.corpse?o.corpse.seat:t-q.lastT<0.25)?q:null;} // the same while its points are where it is: a step or two old, or a dead one's, laid (physics.js worldShapes)
function lkChain(b){return b&&b.F&&b.F.mode==='undulate'&&b.rigs.length?b.rigs[0].chains[0]:null;}
// one step of it, before its chain is simulated (physics.js stepRigs): the body's bends, or the root of what hangs from it. The mouth's arms are posed by the anim alone, and true if it is done with them: shut, or held as
// they are for half a second with nothing to take, they are the head's own and need no simulating
function lkStep(c,e,s,dt){if(c.of===null){lkBend(c,e,s,dt);lkPose(c);if(c.out>=0)lkLay(c,e,s);}else if(c.sign<0)lkRoot(c,e,s);
  else if(!AG.any&&t>c.z){const P=c.pts,R=c.restL;for(let i=0,m=c.n*3+3;i<m;i+=3){const x=R[i],y=R[i+1],z=R[i+2];P[i]=e[0]*x+e[4]*y+e[8]*z+e[12];P[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14];}c.fresh=true;c.touch=0;return true;}
  return false;}
// A body behind its head bends where its head turned (physics.js bodyBend says why; this is the same for links of any length, in metres). What the head turns this step is shared by the joints within LONGB.over of where it
// turns, by shares that add to all of it and leave what is behind them where it lay; going forward, each bend is handed down the body with the water it was made in, so every part goes the way the head went; the most a
// joint takes is LONGB.bend, the rest going on to the next
const LONGB_D=new Float64Array(40);
function lkBend(c,e,s,dt){const n=c.n,B=c.bend||(c.bend=new Float32Array(2*n));if(SIM.jump||c.fresh||t-c.lastT>0.25){B.fill(0);return;}
  const T=SIM.dR,l=c.rl,wx=(T[7]-T[5])/2,wy=(T[2]-T[6])/2,wz=(T[3]-T[1])/2,kd=Math.exp(-BEND.ease*dt);let go=(SIM.vx*e[8]+SIM.vy*e[9]+SIM.vz*e[10])*dt/(s*s);
  if(go<0){const R=c.restL,i=(n>>1)*3,a=R[i]-R[i+3],b=R[i+1]-R[i+4],g=R[i+2]-R[i+5];go=Math.max(go,Math.min(0,(SIM.vx*(e[0]*a+e[4]*b+e[8]*g)+SIM.vy*(e[1]*a+e[5]*b+e[9]*g)+SIM.vz*(e[2]*a+e[6]*b+e[10]*g))*dt/(s*s*l[n>>1])));} // it goes backward only as far as its own middle does: one that has turned its head about and still glides the way it went takes its bends along as they are
  if(go>0){let a=0,b=0;for(let k=1;k<n;k++){const i=k*2,f=Math.min(1,go/l[k]),p=B[i]*f,q=B[i+1]*f;B[i]=(B[i]-p+a)*kd;B[i+1]=(B[i+1]-q+b)*kd;a=p;b=q;}} // what a joint hands on is what the next one takes
  else if(go<0){let a=0,b=0;for(let k=n-1;k>=1;k--){const i=k*2,f=Math.min(1,-go/l[k]),p=B[i]*f,q=B[i+1]*f;B[i]=(B[i]-p+a)*kd;B[i+1]=(B[i+1]-q+b)*kd;a=p;b=q;}} // going backward it comes the way its tail lay
  let y=-(wx*e[4]+wy*e[5]+wz*e[6])/s,p=(wx*e[0]+wy*e[1]+wz*e[2])/s;if(y===0&&p===0)return;
  let N=0,d=-c.z0,m=0;for(let k=1;k<n;k++){d+=l[k-1];if(k>1&&d>LONGB.over)break;LONGB_D[k]=d;m+=d;N=k;}m/=N;let v=0;for(let k=1;k<=N;k++)v+=(LONGB_D[k]-m)*(LONGB_D[k]-m);const g=v>0?m/v:0,max=LONGB.bend; // each share 1/N less g times how far it is from their middle: they add to 1, and times their distance behind the turning point to 0
  // turned back in less room than it can bend in, it first takes out what it has just put in, and lays no second bend against the first
  {const Y=Math.hypot(y,p),u=clamp(2-Math.max(0,go)*max/(Y*l[0]),0,1);if(u>0){let a=0;for(let k=1;k<=N;k++)a+=Math.max(0,-(B[k*2]*y+B[k*2+1]*p)/Y);if(a>0){const q=Math.min(1,a/Y)*u,f=q/a;for(let k=1;k<=N;k++){const i=k*2,o=Math.max(0,-(B[i]*y+B[i+1]*p)/Y)*f;B[i]+=y*o;B[i+1]+=p*o;}y*=1-q;p*=1-q;}}}
  let cy=0,cp=0;for(let k=1;k<n&&(k<=N||cy!==0||cp!==0);k++){const i=k*2,w=k<=N?1/N-g*(LONGB_D[k]-m):0;cy+=B[i]+y*w;cp+=B[i+1]+p*w;const h=Math.hypot(cy,cp),q=h>max?max/h:1;B[i]=cy*q;B[i+1]=cp*q;cy-=B[i];cp-=B[i+1];}}
// ---------- the hole ----------
// The brief of 1 January 2027: it "rests folded in a hole or a gap of rock or reef with its face at the door, holds on with the three lashes, lunges at what passes, and hauls it in backward". The world has no holes of its own:
// its ground is a height field and each of its rocks a solid lump. What it has is gaps, between two rocks, a rock and a bank, under a reef's shelf; so of LKH.tries places near it the eel takes the one most shut in that
// its ring has room in, its face to the middle of the widest way out. With nothing to lie in it lies against what there is, and with nothing at all in the open.
// It comes round to the door, goes out by its own length along the way it will lie, and backs in: the lashes first, feeling behind, the body after them into its ring. A cell's gaps never move, so it keeps its hole (c.den,
// c.door) as a hingeshell does (DEN). Lengths are × the body's own scale
const LKH={
  way:[[0.1,0,-1.45],[0.78,0,1.45],[1.46,1.45,0],[3.6,1.2,0],[5,0.9,0]], // how it lies, from the face back: [s, toward its side, up], from s on it bends so many rad a metre: the neck down, and a ring on the ground behind it that opens toward the tail, so that the tail passes under the neck outside the ring's beginning
  up:0.99, // the face's height over the ground
  mid:[0.68,1.15], // the ring's middle from its face: to its side, behind
  room:1.05, // clear all round that middle
  tries:150,slope:0.5,wet:3, // the places looked at; the most the ground may fall across the ring; and how far it is under the lowest water
  wall:1.75,low:0.7,lid:2.2, // how far from the middle, and how high, a wall is felt for, eight ways round; how high a roof
  path:[1.5,3,4.5,6], // the way out, looked along
  go:0.35,turn:1.3,back:1.3,over:[0.6,5,20], // the share of its speed it comes at; how far before its door it turns; m/s it backs in at; it comes down to its door from above, so much a metre, from no more than so high, and that much more each time something stands in its way, up to the last
  tail:5.5, // how far out its head is when its tail is at the door
  tether:3.2, // the most it comes out of it for what passes, at its hours of rest
  cone:0.7, // and how far round from the way it faces (the cosine)
  haul:1.8}; // m/s it draws what it has hold of toward its hole
function lkOf(c){return c.b.F.lk.ch;} // the chain a body made here is (c.long)
// a place to lie, into c.den, c.door, c.dside; its kept one while that is near
function lkHole(c){const K=LKH,s=c.g.scale.x,ch=c.chunk;if(c.den&&c.den.distanceTo(c.pos)<DEN.r)return true;if(!ch)return false;let best=-1;
  for(let k=0;k<K.tries*2&&best<9;k++){const far=k>=K.tries;if(far&&best>=0)break;const a=SIMR()*TAU,rr=REST.r*(far?1.5:1),r=Math.sqrt(SIMR())*rr;let x=c.pos.x+Math.cos(a)*r,z=c.pos.z+Math.sin(a)*r;
    const B=ch.hash[clamp(Math.floor((z-ch.z0)/HB),0,HN-1)*HN+clamp(Math.floor((x-ch.x0)/HB),0,HN-1)];
    if(B){const o=B[Math.floor(SIMR()*B.length)],b=SIMR()*TAU,e=(o.t===1||o.t===0?o.r:o.t===2?0:o.br*0.8)+K.room*s*(1+SIMR()*0.4);if(o.t!==2&&Math.abs(o.x-c.pos.x)<rr&&Math.abs(o.z-c.pos.z)<rr){x=o.x+Math.cos(b)*e;z=o.z+Math.sin(b)*e;}} // beside something: most of a floor is open
    const h=groundAt(x,z),R=K.room*s;if(h>-TIDE_A1-K.wet||Math.abs(groundAt(x+R,z)-groundAt(x-R,z))>K.slope*s*(far?2:1)||Math.abs(groundAt(x,z+R)-groundAt(x,z-R))>K.slope*s*(far?2:1))continue; // none: as many again, further off, steeper, or behind something
    T1.set(x,h+R*0.75,z);if(solidPush(T1,R,null,null,true))continue;T1.set(x,h+R*0.75,z);if(best>=0&&!solidPush(T1,R+1.2*s,null,null,true))continue; // room for it, and something beside it (or the first place open to all sides)
    let w=0,n=0;for(let i=0;i<8;i++){const q=i*TAU/8,X=x+Math.sin(q)*K.wall*s,Z=z+Math.cos(q)*K.wall*s;T2.set(X,h+K.low*s,Z);if(groundAt(X,Z)>h+s||solidPush(T2,0.35*s,null,null,true)){w|=1<<i;n++;}}
    T2.set(x,h+K.lid*s,z);if(solidPush(T2,0.35*s,null,null,true))n+=2;if(n<=best)continue;
    let run=0,top=0,at=0;for(let i=0;i<16;i++){if(w>>(i%8)&1)run=0;else if(++run>top&&run<=8){top=run;at=i-(run-1)/2;}}if(top<2)continue; // the widest way out, a quarter of the way round or more
    const d=top>=8?a:at*TAU/8,X=Math.sin(d),Z=Math.cos(d);
    for(let side=-1;side<2;side+=2){const px=x+X*K.mid[1]*s-Z*side*K.mid[0]*s,pz=z+Z*K.mid[1]*s+X*side*K.mid[0]*s,py=groundAt(px,pz)+K.up*s;let m=n; // its ring to this side of its face, or to that
      T2.set(px,py,pz);const fall=groundAt(x-X*R,z-Z*R)-groundAt(x+X*R,z+Z*R);if(fall>0.5*R||solidPush(T2,0.5*s,null,null,true))continue;let i=0;for(;i<K.path.length;i++){const X2=px+X*K.path[i]*s,Z2=pz+Z*K.path[i]*s;T2.set(X2,Math.max(py,groundAt(X2,Z2)+0.5*s),Z2);if(groundAt(X2,Z2)>-TIDE_A1-1||solidPush(T2,0.45*s,null,null,true))break;}if(i<2)continue;m-=(K.path.length-i)*2+(fall>0.2*R?2:0); // with its face down a slope its neck is bent the more
      if(m>best&&(far||lkOpen(c,px+X*K.turn*s,py,pz+Z*K.turn*s,0.5*s))){best=m;(c.den||(c.den=V3())).set(px,py,pz);c.door=d;c.dside=side;}}}
  return best>=0;}
function lkOpen(c,x,y,z,r){const p=c.pos;for(let i=1;i<7;i++){const q=i/6;T2.set(p.x+(x-p.x)*q,0,p.z+(z-p.z)*q);T2.y=Math.max(p.y+(y-p.y)*q,groundAt(T2.x,T2.z)+1.6*r);if(solidPush(T2,r,null,null,true))return false;}return true;} // nothing stands between it and there: under a ledge it would push at the roof
// it goes to rest: back into the hole it has only put its head out of, or round to its door
function lkRestBegin(c){const q=lkOf(c),s=c.g.scale.x,p=c.wander;c.wanderT=0;if(c.coil>2&&q.out>=0&&c.den.distanceTo(c.pos)<LKH.tail*s){p.copy(c.den);c.coil=3;return;}
  if(!lkHole(c)){c.coil=0;p.set(c.pos.x,groundAt(c.pos.x,c.pos.z)+lieAt(c),c.pos.z);return;} // nowhere near: it lies as it is, where it is, like any other (restStep)
  lkInto(c,1);}
function lkInto(c,n){const q=lkOf(c),p=c.den,K=LKH,s=c.g.scale.x,X=Math.sin(c.door),Z=Math.cos(c.door),x=p.x-(X*K.mid[1]-Z*c.dside*K.mid[0])*s,z=p.z-(Z*K.mid[1]+X*c.dside*K.mid[0])*s,R=K.room*s, // the ground under its ring: the lie of it, and how far it is over or under what that says at the face
    gx=(groundAt(x+R,z)-groundAt(x-R,z))/(2*R),gz=(groundAt(x,z+R)-groundAt(x,z-R))/(2*R),a=(gx*Z-gz*X)*c.dside,w=gx*X+gz*Z;c.wander.copy(p);c.coil=n;c.wanderT=0;q.side=c.dside;q.out=-1;q.lie=0;q.back=false;q.hole={x:p.x,y:p.y,z:p.z,s:X,c:Z,a:a,w:w,h:(groundAt(x,z)-p.y)/s+K.up-a*K.mid[0]+w*K.mid[1],top:K.over[1],mx:c.pos.x,my:c.pos.y,mz:c.pos.z};}
// Laid, it lies where the hole is, whatever its head does: each point goes to its place along the way, in the world, and the neck between the door and the head is drawn straight. chain.hole: the face's place, the sine and
// cosine of the way it faces, the ground its ring lies on (how it rises toward the ring's side, a, and the way it faces, w, and h over the face's own), how high it comes over to it, and where it last got on, m; out: how far the head is from there; lie, 0 to 1: how far it has gone over to that from its swimming pose. So what goes out or in slides along the way whole,
// its tail round the ring. LKW: the way as points, LKW.d apart
const LKW=(()=>{const d=0.1,n=90,A=new Float32Array(n*3),W=LKH.way;let x=0,y=0,z=0,a=0,b=0;for(let i=1;i<n;i++){const s=(i-0.5)*d;let k=-1;while(k+1<W.length&&W[k+1][0]<s)k++;if(k>=0&&s<7){a+=W[k][1]*d;b+=W[k][2]*d;}x+=Math.sin(a)*Math.cos(b)*d;y+=Math.sin(b)*d;z-=Math.cos(a)*Math.cos(b)*d;A[i*3]=x;A[i*3+1]=y;A[i*3+2]=z;}return {d:d,n:n,A:A};})();
function lkLay(c,e,s){const H=c.hole,A=LKW.A,R=c.restL,n=c.n,o=c.out,g=c.lie/(s*s),f=1-c.lie,hx=H.x-e[12],hy=H.y-e[13],hz=H.z-e[14];let u=-c.z0-o,pa=0,pb=0,pw=0,in0=false;
  for(let k=0;k<=n;k++){const l=c.rl[k];if(u+o<=0){u+=l;continue;}let x=hx,y=hy,z=hz;if(u<0){const t=1+u/o;x*=t;y*=t;z*=t;u+=l;}
    else{const low=c.rr[k>0?k-1:0]+0.01-LKH.up;let a=0,b=0,w=0;for(let p=in0?0:1;p<2;p++){const v=u/LKW.d,i=Math.min(LKW.n-2,v|0),q=v-i,j=i*3;a=A[j]+(A[j+3]-A[j])*q;b=A[j+1]+(A[j+4]-A[j+1])*q;w=A[j+2]+(A[j+5]-A[j+2])*q;if(b<low)b=low;b+=(H.a*a+H.w*w+H.h)*Math.min(1,-b/LKH.up);a*=c.side;if(p===0){const h=c.rl[k-1];u+=h-len3(a-pa,b-pb,w-pw);}} // a length is the chord of its stretch of the way: as far on as makes it one
      in0=true;pa=a;pb=b;pw=w;u+=l;x+=(H.c*a+H.s*w)*s;y+=b*s;z+=(H.c*w-H.s*a)*s;}
    const m=k*3;R[m]=R[m]*f+(e[0]*x+e[1]*y+e[2]*z)*g;R[m+1]=R[m+1]*f+(e[4]*x+e[5]*y+e[6]*z)*g;R[m+2]=R[m+2]*f+(e[8]*x+e[9]*y+e[10]*z)*g;}}
// it is out of its hole for good: what it lies in is now its own bends, and goes down its body as it swims off, so it leaves along its own folds
function lkLoose(c,at){const n=c.n,P=c.pts,B=c.bend;c.out=-1;c.lie=0;c.back=false;if(B===null)return;
  T1.set(1,0,0).applyQuaternion(at);T2.set(0,1,0).applyQuaternion(at);T3.set(0,0,1).applyQuaternion(at);let x0=T1.x,x1=T1.y,x2=T1.z,y0=T2.x,y1=T2.y,y2=T2.z,z0=T3.x,z1=T3.y,z2=T3.z;
  for(let k=1;k<n;k++){const i=k*3;let a=P[i]-P[i+3],b=P[i+1]-P[i+4],g=P[i+2]-P[i+5];const l=1/(Math.sqrt(a*a+b*b+g*g)||1);a*=l;b*=l;g*=l;const Y=Math.atan2(a*x0+b*x1+g*x2,a*z0+b*z1+g*z2),T=Math.asin(clamp(a*y0+b*y1+g*y2,-1,1)),cy=Math.cos(Y),sy=Math.sin(Y),ct=Math.cos(T),st=Math.sin(T);B[k*2]=Y;B[k*2+1]=T;
    const u0=x0*cy-z0*sy,u1=x1*cy-z1*sy,u2=x2*cy-z2*sy,v0=z0*cy+x0*sy,v1=z1*cy+x1*sy,v2=z2*cy+x2*sy;x0=u0;x1=u1;x2=u2;z0=v0*ct+y0*st;z1=v1*ct+y1*st;z2=v2*ct+y2*st;y0=y0*ct-v0*st;y1=y1*ct-v1*st;y2=y2*ct-v2*st;}}
// a step of its rest (creatures_ai.js restStep). c.coil: 1 on its way to its door, 2 going out before it, 3 backing in, 4 laid, 5 leaving it
function lkOutOf(c,q,s){const H=q.hole,o=Math.min(0,(c.pos.x-c.den.x)*H.s+(c.pos.z-c.den.z)*H.c);H.x=c.den.x+H.s*o;H.z=c.den.z+H.c*o;q.out=Math.sqrt((c.pos.x-H.x)*(c.pos.x-H.x)+(c.pos.y-H.y)*(c.pos.y-H.y)+(c.pos.z-H.z)*(c.pos.z-H.z))/s;} // how far out its head is; pushed in past its place, what it lies in goes with it
function lkRest(c,dt){const q=lkOf(c),K=LKH,s=c.g.scale.x,p=c.wander,v=c.vel,X=Math.sin(c.door),Z=Math.cos(c.door);let dx=c.pos.x-p.x,dz=c.pos.z-p.z,far=Math.sqrt(dx*dx+dz*dz);const on=dx*X+dz*Z;c.sink=1;
  if(c.coil<4&&far>0.3*s){const H=q.hole,mx=c.pos.x-H.mx,my=c.pos.y-H.my,mz=c.pos.z-H.mz;c.wanderT+=dt;if(mx*mx+my*my+mz*mz>0.25){H.mx=c.pos.x;H.my=c.pos.y;H.mz=c.pos.z;c.wanderT=0;} // stopped on its way (where it is, not its velocity: one that leans on a rock has that): over it, no further out than there, or to another place
    if(c.coil===1&&c.wanderT>1&&q.hole.top<K.over[2]){q.hole.top+=K.over[1];c.wanderT=0;}
    if(c.wanderT>LIE.stuck){if(q.out>=0)lkLoose(q,c.g.quaternion);c.den=null;lkRestBegin(c);return;}}
  if(c.coil<3){const D=c.def,go=D.speed*K.go;
    if(t-q.lastT>0.25&&c.pos.distanceTo(player.pos)>c.lodNear){if(far<1){c.coil=4;q.out=0;q.lie=1;lkFar(c);}else seek(c,p,Math.min(go,0.4+far*0.5),dt,1.2);return;} // with no one near it goes straight to its place and is laid in it
    const o=c.coil===1?K.turn:K.tail+1.5;T2.set(p.x+X*o*s,p.y,p.z+Z*o*s);T2.y=Math.max(T2.y+(c.coil===1?clamp((Math.hypot(c.pos.x-T2.x,c.pos.z-T2.z)-1.3*s)*K.over[0],0,q.hole.top*s):0),groundAt(T2.x,T2.z)+bodyClear(D));
    if(c.coil===1&&c.pos.distanceTo(T2)<1.3*s)c.coil=2;else if(c.coil===2&&on>K.tail*s*(c.wanderT>1?0.4:1)&&far<on*1.15){c.coil=3;lkOutOf(c,q,s);}
    seek(c,T2,go,dt,2.2);return;}
  const g=c.goal||(c.goal=V3()),k=Math.min(1,2.5*dt);g.set(p.x+X*20*s,p.y,p.z+Z*20*s);lkOutOf(c,q,s);q.lie=Math.min(1,q.lie+1.2*dt);c.face=g;q.back=c.coil===3;
  if(c.coil===3){if(far>0.25*s){const sd=dx*Z-dz*X,a=Math.abs(sd)>0.4*on+0.1*s?0.6*s:-Math.min(K.back*s,0.15+Math.max(0,on)),b=-clamp(sd*2,-K.back*s,K.back*s),k=Math.min(1,(v.x*v.x+v.z*v.z>4*K.back*K.back*s*s?8:2.5)*dt); // in from straight before its door, so from aside it comes round to there first; out of a lunge its lashes stop it
    v.x+=(X*a+Z*b-v.x)*k;v.z+=(Z*a-X*b-v.z)*k;v.y+=(clamp((p.y-c.pos.y)*1.2,-0.8,0.8)-v.y)*k;return;}c.wanderT=0;}
  T3.set(0,0,1).applyQuaternion(c.g.quaternion);if(T3.x*X+T3.z*Z>0.99*Math.sqrt(T3.x*T3.x+T3.z*T3.z)){c.face=null;if(q.lie===1)c.coil=4;}
  v.x+=(clamp(-dx*0.8,-0.4,0.4)-v.x)*k;v.z+=(clamp(-dz*0.8,-0.4,0.4)-v.z)*k;v.y+=(clamp((p.y-c.pos.y)*0.8,-LIE.down,LIE.down)-v.y)*k;}
// a step of anything else while it is in its hole (creatures_ai.js updateCreatures). What passes its door at its hours of rest it takes with its tail still in, and what it has hold of it draws in. Else it is off: out by its door
// (coil 5), its body after it along the way it lay, until that is as good as straight; caught, stunned, or turned aside from that way, it is out of it there and then
function lkKeep(c,dt){if(c.state==='rest')return;const q=lkOf(c),s=c.g.scale.x,l=c.den.distanceTo(c.pos);T4.copy(c.pos).sub(c.den);const on=T3.set(0,0,1).applyQuaternion(c.g.quaternion).dot(T4);
  if(c.coil<3||q.out<0||c.held>0||c.stun>0||l>LKH.tail*0.85*s||l>0.8*s&&on<l*(c.coil===5?0.75:0.2)&&c.hold===null){if(q.out>=0)lkLoose(q,c.g.quaternion);if(c.coil===5)c.face=null;c.coil=0;lkFar(c);return;}
  lkOutOf(c,q,s);q.back=T3.dot(c.vel)<-0.2;
  if(c.hold){if(l>0.3){T4.multiplyScalar(-LKH.haul*Math.min(1,l)/l);c.vel.lerp(T4,1-Math.exp(-2*dt));}}
  else if(c.coil===5){if(l<LKH.tether*s){const H=q.hole,v=c.vel,a=Math.max(0,v.x*H.s+v.z*H.c),b=2*(T4.x*H.c-T4.z*H.s);v.x=H.s*a-H.c*b;v.z=H.c*a+H.s*b;v.y=clamp(v.y,-0.3*a,0.3*a);c.face=(c.goal||(c.goal=V3())).set(c.den.x+H.s*20*s,c.den.y,c.den.z+H.c*20*s);}else c.face=null;} // straight out at first: a head that came out aside would fold its neck at the door
  else if(lkShy(c)){if(l>LKH.tether*s&&!q.back)c.vel.multiplyScalar(Math.exp(-8*dt));} // its lashes hold: no further out than that
  else{c.coil=5;if(c.state==='wander'){const o=(LKH.tail+2)*s;c.wander.set(c.den.x+Math.sin(c.door)*o,c.den.y+0.25*o,c.den.z+Math.cos(c.door)*o);c.wanderT=6;}}}
function lkShy(c){return c.awake<REST.off&&c.hunger<=huntAt(c);} // at its hours of rest, and not so hungry that it hunts
// far off it is drawn as it was baked, straight: lying in its hole, by a second bake of it laid, made the first time one of its look lies within sight and kept beside the first
const LKF={laid:false,m:new Map(),I:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],H:{x:0,y:0,z:0,s:0,c:1,a:0,w:0,h:0,top:0,mx:0,my:0,mz:0}};
function lkLaid(c,chains){const h=c.hole,o=c.out,l=c.lie,P=c.pts;c.hole=LKF.H;c.out=0;c.lie=1;lkLay(c,LKF.I,1);c.pts=c.restL;lkEnd(c,LKF.I,1);for(const k of chains)if(k.of===c&&k.sign<0)lkHang(k);c.hole=h;c.out=o;c.lie=l;c.pts=P;}
function lkFar(c){const m=c.lodMeshes[0],U=m&&m.userData,want=c.coil===4;if(!m||c.lod!==1||c.lodMeshes.length>1||(U.laid===true)===want)return;if(!U.as)U.as=m.geometry;U.laid=want;if(!want){m.geometry=U.as;return;}
  let g=LKF.m.get(U.as);if(!g){const q=lkOf(c),sd=q.side;c.b.g.remove(m);LKF.laid=true;q.side=1;g=[];for(let i=0;i<2;i++){q.side=i?-1:1;const b=bakeLOD(c.b.g)[0].geometry;patternOn(b,c.b.pat);SHARED_GEO.add(b);g.push(b);}LKF.laid=false;q.side=sd;c.b.g.add(m);LKF.m.set(U.as,g);}
  m.geometry=g[c.dside<0?1:0];}
// what passes its door: near enough to take with its tail still in, and before its face
function lkReaches(c,tg){const p=tg===player?player.pos:tg.pos,s=c.g.scale.x,x=p.x-c.pos.x,y=p.y-c.pos.y,z=p.z-c.pos.z,l=Math.sqrt(x*x+y*y+z*z)||1;return l<LKH.tether*s+noseD(c)+(tg===player?0.5:tg.def.size*0.3)&&x*Math.sin(c.door)+z*Math.cos(c.door)>LKH.cone*l;}
function lkTied(c,tg){if(c.hold||!lkShy(c))return false;const p=tg===player?player.pos:tg.pos,s=c.g.scale.x,x=p.x-c.den.x,y=p.y-c.den.y,z=p.z-c.den.z;return c.pos.distanceTo(c.den)>LKH.tether*s||x*Math.sin(c.door)+z*Math.cos(c.door)<0.55*Math.sqrt(x*x+y*y+z*z);} // it goes no further out than that, nor after what has gone round to the side
