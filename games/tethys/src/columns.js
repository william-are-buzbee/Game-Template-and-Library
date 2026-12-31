// columns.js — the column coast, cut (v11.NNN, ROCKS.md "Built: the column coast"): the columns of region.js CC as they are seen and as a body meets them. That file says where each stands and how high; this one draws what of them is free, a top where nothing lies on it and a side where the next is lower, and keeps bodies out of them.
// Flat faces, one colour each. The upper third is another rock than the lower: it cooled from above, unevenly, into thinner columns that lean this way and that, and hangs a little over the thick upright ones, so there is a line under it. Its bends are a rule of the place (ccBend), not of the column, so neighbours stay packed.
// One set of triangles for every distance: the far regions draw it, near and far (ccFar), and past them the horizon the same (ccHz).
const CCR={side:[0.66,0.685,0.72],ent:[0.78,0.755,0.70],top:[0.70,0.68,0.61],rust:[0.66,0.60,0.54], // the rock where it broke along a joint: the thick columns, the upper third; where it broke across, weathered pale; a joint the water comes out of
  cut:[0.24,0.25,0.27],      // the shadow under the upper third
  band:[-1.2,3.4,7.4],rag:[0.5,0.8,1.6],tint:[[1.12,1.1,1.0],[0.47,0.48,0.49],[1,1,1]], // by height, m: a pale band of barnacles, then the dark of what the spray keeps wet; from where, how far up or down of that a small group of columns has it (straight across the whole wall it was a painted stripe at low water), and what the rock's own colour is multiplied by
  under:[0.80,0.86,0.80],    // and under the tides
  ent_:{d:15.5,wave:2.2,out:0.8,lean:1.9,len:30,split:0.34}, // the upper third: how deep it comes down from the top, how far that line wanders; how far it hangs over; how far its columns lean, over what length; how far each is split into two
  sky:[0.36,1.16],group:0.2, // how light a face is that sees none of the sky before it, and one that sees all: so a bay is dark and a buttress light; and by how much one big group differs from the next
  grass:-20,                // inland of this a ledge is grown over, and only its face is bare
  ent0:[-62,-36],            // inland of this the bare rock is all upper third, and too low to show two
  bx:9,bz:10,skin:4};        // a piece: so many cells by so many; and its level turf in so many squares a side, each four where it must be
// the cells of a piece and M more round it, in flat lists
const CC_PM=7;
function ccPatch(G,a,b){const M=CC_PM,nx=CCR.bx+2*M,nz=CCR.bz+2*M,n=nx*nz,g={G:G,i0:a-M,j0:b-M,nx:nx,nz:nz,cu:new Float64Array(n),cv:new Float64Array(n),top:new Float32Array(n).fill(-1e3),lv:new Float32Array(n),k:new Uint8Array(n)};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=i+g.i0,z=j+g.j0;if(x<0||z<0||x>=G.nx||z>=G.nz)continue;const t=ccTile(G,x>>3,z>>3),e=(z&7)*8+(x&7),m=j*nx+i;g.cu[m]=t.cu[e];g.cv[m]=t.cv[e];g.top[m]=t.top[e];g.lv[m]=t.lv[e];g.k[m]=t.k[e];}return g;}
// the outline of a cell of a patch: its corners [u, v, which cell is on the far side of the edge from here to the next]
function ccPoly(g,n){const nx=g.nx,i=n%nx,j=(n-i)/nx,u=g.cu[n],v=g.cv[n],w=CC.p*1.2;let P=[[u-w,v-w,-1],[u+w,v-w,-1],[u+w,v+w,-1],[u-w,v+w,-1]];for(let b=Math.max(0,j-2);b<=Math.min(g.nz-1,j+2);b++)for(let a=Math.max(0,i-2);a<=Math.min(nx-1,i+2);a++){const m=b*nx+a;if(m===n)continue;const ex=g.cu[m]-u,ey=g.cv[m]-v,c=(ex*ex+ey*ey)/2;let cut=false;const s=[];for(const p of P){const e=(p[0]-u)*ex+(p[1]-v)*ey-c;s.push(e);if(e>0)cut=true;}if(!cut)continue;const Q=[];
    for(let k=0;k<P.length;k++){const l=(k+1)%P.length,p=P[k],q=P[l];if(s[k]<=0)Q.push(p);if(s[k]<=0!==s[l]<=0){const t=s[k]/(s[k]-s[l]),x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t;Q.push(s[k]<=0?[x,y,m]:[x,y,p[2]]);}}P=Q;}return P;}
// the pieces of a place: every one that has an edge of it near, whether or not anything of it turns out to be free
function ccLay(G){if(G.lay)return G.lay;const F=G.F,L=G.lay=[],w=CCR.bx*CC.p,d=CCR.bz*CC.p*0.866;for(let b=0;b<G.nz;b+=CCR.bz)for(let a=0;a<G.nx;a+=CCR.bx){const u=(a+G.i0)*CC.p+w/2,v=(b+G.j0)*CC.p*0.866+d/2,e=ccInside(F.rim,u,v);if(u<F.end-w)continue;let on=e>-56;if(!on&&u>200){on=ccStair(F,u,v)<36;for(const S of F.stacks)if(Math.hypot(u-S[0],v-S[1])<S[2]*1.6+24)on=true;}if(on)L.push({x:F.at[0]+F.dir[0]*u+F.dir[1]*v,z:F.at[1]+F.dir[1]*u-F.dir[0]*v,a:a,b:b,u:u,v:v,G:G,M:null,W:null});}return L;}
// how the upper third bends: what is moved at (u, v), a share q of the way up it (0 its foot, 1 the top): out over the edge, and along it this way or that, most half way up. CC_O the answer
const CC_O=[0,0];
function ccBend(F,u,v,q){const E=CCR.ent_,e=2,d=ccInside(F.rim,u,v);let x=ccInside(F.rim,u+e,v)-d,y=ccInside(F.rim,u,v+e)-d;const l=Math.hypot(x,y)||1;x/=l;y/=l;const s=E.lean*2*(vnoise(u/E.len+11,v/E.len+4)-0.5)*4*q*(1-q)*1.6;const w=smooth(CCR.ent0[0],CCR.ent0[1],u);const o=E.out*smooth(0,0.4,q)*(1-smooth(5,12,d));CC_O[0]=u-(x*o+y*s)*w;CC_O[1]=v-(y*o-x*s)*w;return CC_O;}
const ccEnt=(F,u,v,T)=>u<CCR.ent0[0]?1e3:T-CCR.ent_.d+CCR.ent_.wave*2*(vnoise(u/52+1,v/52+6)-0.5); // the line under it
const ccTint=(y,B)=>{let w=CCR.under;for(let s=0;s<B.length;s++)if(y>B[s])w=CCR.tint[s];return w;}; // what a face at that height is multiplied by, its column's bands from B
const ccPack=Q=>({p:Float32Array.from(Q.p),n:Float32Array.from(Q.n),c:Float32Array.from(Q.c),w:Float32Array.from(Q.w)});
const CC_F=new Float32Array(NF),CC_C=new Float32Array(3),CC_W=new Float32Array(4);
function ccTurf(x,z,h){if(typeof terrainColor==='undefined')return [0.5,0.47,0.33,0,0,1,0];const o=CC_OFF;CC_OFF=3;const f=fixF(sample(x,z,CC_F).f,0.05);CC_OFF=o;terrainColor(x,z,h,f,0.05,CC_C,0,CC_W);return [CC_C[0],CC_C[1],CC_C[2],CC_W[0],CC_W[1],CC_W[2],CC_W[3]];}
// a piece, cut: b.M the rock's triangles and b.W the turf's, both from (b.x, 0, b.z)
function* ccCut(b){const G=b.G,F=G.F,E=CCR.ent_,g=ccPatch(G,b.a,b.b),nx=g.nx,M={p:[],n:[],c:[],w:[]},W={p:[],n:[],c:[],w:[]},ax=F.dir[0],az=F.dir[1],X=(u,v)=>F.at[0]+ax*u+az*v-b.x,Z=(u,v)=>F.at[1]+az*u-ax*v-b.z;
  // a flat face of three or four corners [u, v, y], turned to look along (nu, y, nv)
  const face=(P,nu,ny,nv,c)=>{const o=P[0],q=P[P.length-1],a=P[1],k=P[P.length-2],f=P.length===3?[a,q]:[k,[a[0]+o[0]-q[0],a[1]+o[1]-q[1],a[2]+o[2]-q[2]]],x1=f[0][0]-o[0],y1=f[0][2]-o[2],z1=f[0][1]-o[1],x2=f[1][0]-o[0],y2=f[1][2]-o[2],z2=f[1][1]-o[1];let n0=y1*z2-z1*y2,n1=z1*x2-x1*z2,n2=x1*y2-y1*x2;const l=Math.hypot(n0,n1,n2);if(l<1e-6)return;const s=(n0*nu+n1*ny+n2*nv<0?-1:1)/l;n0*=s;n1*=s;n2*=s;
    const wx=n0*ax+n2*az,wz=n0*az-n2*ax;for(let i=1;i+1<P.length;i++){let p=P[i],r=P[i+1];const ex=p[0]-o[0],ey=p[2]-o[2],ez=p[1]-o[1],gx=r[0]-o[0],gy=r[2]-o[2],gz=r[1]-o[1];if((ey*gz-ez*gy)*n0+(ez*gx-ex*gz)*n1+(ex*gy-ey*gx)*n2>0){const t=p;p=r;r=t;} // the frame is a mirror of the world's: what turns right in it turns left there
      for(const w of [o,p,r]){M.p.push(X(w[0],w[1]),w[2],Z(w[0],w[1]));M.n.push(wx,n1,wz);M.c.push(c[0],c[1],c[2]);}}};
  const turf=(P,y,C)=>{for(let i=1;i+1<P.length;i++){const A=P[0],B=P[i],D=P[i+1],up=(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])>0,I=up?[0,i,i+1]:[0,i+1,i];for(const e of I){const w=P[e],c=C.length===1?C[0]:C[e];W.p.push(X(w[0],w[1]),y===null?w[2]:y,Z(w[0],w[1]));W.n.push(0,1,0);W.c.push(c[0],c[1],c[2]);W.w.push(c[3],c[4],c[5],c[6]);}}};
  // the level turf in squares, where every column under one is whole: all of it. The ground lies just under it: far off that is let down for 30 m and more round every break, and near to it is drawn as bare rock where the far ground is steep (scene.js vRk)
  const sk=CCR.skin*2,su=CCR.bx*CC.p/sk,sv=CCR.bz*CC.p*0.866/sk,u0=b.u-CCR.bx*CC.p/2,v0=b.v-CCR.bz*CC.p*0.433,ful=new Uint8Array(sk*sk).fill(1);
  for(let n=0;n<g.k.length;n++){if(g.k[n]>1)continue;const i0=Math.max(0,Math.floor((g.cu[n]-2.2-u0)/su)),i1=Math.min(sk-1,Math.floor((g.cu[n]+2.2-u0)/su)),j0=Math.max(0,Math.floor((g.cv[n]-2.2-v0)/sv)),j1=Math.min(sk-1,Math.floor((g.cv[n]+2.2-v0)/sv));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)ful[j*sk+i]=0;}
  const V=new Map(),at=(i,j)=>{const k=j*16+i;let c=V.get(k);if(!c){const u=u0+i*su,v=v0+j*sv,y=ccTop(F,u,v)+0.1;V.set(k,c=[u,v,y,ccTurf(X(u,v)+b.x,Z(u,v)+b.z,y)]);}return c;},sq=(i,j,e)=>{const P=[at(i,j),at(i+e,j),at(i+e,j+e),at(i,j+e)];turf(P,null,P.map(p=>p[3]));};
  for(let j=0;j<sk;j+=2)for(let i=0;i<sk;i+=2){const o=j*sk+i;if(ful[o]&&ful[o+1]&&ful[o+sk]&&ful[o+sk+1])sq(i,j,2);else for(let e=0;e<4;e++)if(ful[o+(e&1)+(e>>1)*sk])sq(i+(e&1),j+(e>>1),1);yield;}
  const inFull=(u,v)=>{const i=Math.floor((u-u0)/su),j=Math.floor((v-v0)/sv);return i>=0&&j>=0&&i<sk&&j<sk&&ful[j*sk+i]===1;};
  const cell=(u,v)=>{const q=CC.p*0.866,l=Math.round(v/q)-G.j0-g.j0;let d=1e9,m=-1;for(let j=l-1;j<=l+1;j++){if(j<0||j>=g.nz)continue;const a=Math.round(u/CC.p-((j+g.j0+G.j0)&1)*0.5)-G.i0-g.i0;for(let i=a-1;i<=a+1;i++){if(i<0||i>=nx)continue;const n=j*nx+i,e=(g.cu[n]-u)*(g.cu[n]-u)+(g.cv[n]-v)*(g.cv[n]-v);if(e<d){d=e;m=n;}}}return m;};
  const ground=(u,v)=>sampleH(X(u,v)+b.x,Z(u,v)+b.z);
  const BU=new Int8Array(g.k.length),bur=n=>{if(BU[n]===0)BU[n]=g.cu[n]<70&&ground(g.cu[n],g.cv[n])>(g.k[n]===1?g.top[n]:g.lv[n])+0.6?1:2;return BU[n]===1;}; // under the bank, and not drawn
  for(let bj=0;bj<CCR.bz;bj++)for(let bi=0;bi<CCR.bx;bi++){if(bi%3===0)yield;const n=(bj+CC_PM)*nx+bi+CC_PM,k=g.k[n];if(k===0||k===3)continue;const u=g.cu[n],v=g.cv[n],h=g.top[n],T=g.lv[n],i=g.i0+G.i0+bi+CC_PM,j=g.j0+G.j0+bj+CC_PM;
    let open_=k===1;if(!open_)for(let e=-1;e<=1&&!open_;e++)for(let a=-1;a<=1;a++)if(g.k[n+e*nx+a]<2){open_=true;break;}
    let P=null;if(!open_){let on=true,near=false;for(let a=0;a<4&&on;a++)if(!inFull(u+(a&1?1.9:-1.9),v+(a&2?1.9:-1.9)))on=false;for(let a=0;a<8&&on&&!near;a++)near=!inFull(u+3.4*Math.cos(a*0.785),v+3.4*Math.sin(a*0.785));if(on&&near){P=ccPoly(g,n);on=P.every(p=>inFull(p[0],p[1]));}if(on)continue;}
    if(P===null)P=ccPoly(g,n);const m=P.length;if(bur(n))continue;
    const yv=k===2?p=>ccTop(F,p[0],p[1])+0.12:()=>h,gr=ccBig(F,ccGroup(CC.big,11,u,v)),k0=(1+CCR.group*2*(gr.e-0.5))*(0.96+0.08*ccH(i,j,71)),sg=ccGroup(CC.step,31,u,v),B=CCR.band.map((y,s)=>y+CCR.rag[s]*(1.5*(ccH(sg.i,sg.j,76)-0.5)+0.5*(ccH(i,j,77)-0.5))),R=[]; // R: its top's outline as it is cut
    for(let e=0;e<m;e++){const p=P[e],q=P[(e+1)%m],o=p[2],lu=q[0]-p[0],lv=q[1]-p[1],l=Math.hypot(lu,lv),w=o<0?0:g.k[o],ho=w===0?-1e3:g.top[o],yp=yv(p),yq=yv(q),y1=(yp+yq)/2,free=l>0.004&&w<2&&ho<y1-0.05,Tp=ccTop(F,p[0],p[1]),e1=ccEnt(F,p[0],p[1],Tp),qp=clamp((yp-e1)/(Tp-e1),0,1);
      const c1=yp>e1+1.2?ccBend(F,p[0],p[1],qp):p;R.push([c1[0],c1[1],yp]);if(!free)continue;
      let nu=lv/l,nv=-lu/l;const mu=(p[0]+q[0])/2,mv=(p[1]+q[1])/2;if((mu-u)*nu+(mv-v)*nv<0){nu=-nu;nv=-nv;}
      const gm=o<0||g.k[o]===0||u<70?ground(mu+nu*0.7,mv+nv*0.7):-1e3;if(gm>y1+0.1)continue;let y0=w===1&&bur(o)?gm-2.4:Math.max(gm-2.4,ho>-999?ho-0.3:-1e3); // down to the next one's top, or into the ground
      // how much of the sky it has before it, half way up
      const mid=lerp(Math.max(y0,gm),y1,0.55);let sky=0;for(let s=-1;s<=1;s++){const sa=Math.sin(s*0.8),ca=Math.cos(s*0.8),du=nu*ca-nv*sa,dv=nu*sa+nv*ca;let t=0;for(const r of [5,12,22]){const c=cell(mu+du*r,mv+dv*r);if(c>=0&&g.k[c])t=Math.max(t,(g.top[c]-mid)/r);}sky+=1/Math.sqrt(1+t*t);}
      const kk=k0*(0.97+0.06*ccH(i*7+e,j,74))*lerp(CCR.sky[0],CCR.sky[1],Math.pow(sky/3,1.5)),ga=ccGroup(CC.big,11,mu+nv*2.6,mv-nu*2.6),g1=ga.i*4096+ga.j,gb=ccGroup(CC.big,11,mu-nv*2.6,mv+nu*2.6),rust=g1!==gb.i*4096+gb.j&&ccH(i,j*3+(e>>1),75)<0.34,own=rust?CCR.rust:u<CCR.ent0[0]?CCR.ent:CCR.side,tone=(c,w)=>[c[0]*w[0]*kk,c[1]*w[1]*kk,c[2]*w[2]*kk];
      const Tq=ccTop(F,q[0],q[1]),e2=ccEnt(F,q[0],q[1],Tq),el=(e1+e2)/2,hasE=y1>el+1.2,yl=hasE?Math.min(e1,e2):y1; // the lower, upright part
      const Y=[y0];for(const y of B)if(y>y0+0.5&&y<yl-0.5)Y.push(y);if(hasE&&yl-1.5>Y[Y.length-1]+0.5)Y.push(yl-1.5);Y.push(yl);
      for(let r=0;r+1<Y.length;r++){const a=Y[r],c=Y[r+1],m_=(a+c)/2,last=r+2===Y.length;const w=ccTint(m_,B);const col=hasE&&last&&c-a<1.6?tone(CCR.cut,[1.5,1.5,1.5]):tone(own,w);
        face([[p[0],p[1],a],[q[0],q[1],a],[q[0],q[1],last?(hasE?e2:yq):c],[p[0],p[1],last?(hasE?e1:yp):c]],nu,0,nv,col);}
      if(!hasE)continue;
      // the upper third: hung out a little, split in two, leaning one way half way up and back
      const q2=clamp((yq-e2)/(Tq-e2),0,1),row=(f,y)=>{const A=ccBend(F,p[0],p[1],qp*f).slice(),B=ccBend(F,q[0],q[1],q2*f).slice(),ya=y===null?lerp(e1,yp,f):y,yb=y===null?lerp(e2,yq,f):y,t=0.5+0.24*(ccH(i,j*5+e,77)-0.5);return l<1.7?[[A[0],A[1],ya],[B[0],B[1],yb]]:[[A[0],A[1],ya],[lerp(A[0],B[0],t)+(f>0?nu*E.split:0),lerp(A[1],B[1],t)+(f>0?nv*E.split:0),lerp(ya,yb,t)],[B[0],B[1],yb]];};
      const tall=y1-el>5,rows=tall?[row(0,null),row(0.5,null),row(1,null)]:[row(0,null),row(1,null)],lt=ccH(i,j*5+e,78);
      const nr=rows[0].length;
      for(let r=0;r+1<rows.length;r++)for(let s=0;s+1<nr;s++){const w=0.93+0.14*(s?lt:1-lt)+(r?0.05:0);face([rows[r][s],rows[r][s+1],rows[r+1][s+1],rows[r+1][s]],nu,0,nv,tone(rust&&s===0?CCR.rust:CCR.ent,[w,w,w]));}
      if(nr>2)R.push(rows[rows.length-1][1]);}
    if(k===2||h>14&&u<CCR.grass+40*(ccH(gr.i,gr.j,81)-0.5)){turf(R,null,[ccTurf(X(u,v)+b.x,Z(u,v)+b.z,T)]);continue;}
    const w=ccTint(h,B).map(a=>lerp(a,1,0.35));
    const kt=k0*(0.94+0.12*ccH(i,j,79)),c=[CCR.top[0]*kt*w[0],CCR.top[1]*kt*w[1],CCR.top[2]*kt*w[2]];face(R,0,1,0,c);}
  b.M=ccPack(M);b.W=ccPack(W);}
function ccEach(x0,z0,x1,z1,fn){if(!CC.on||x1<CC_B[0]||x0>CC_B[2]||z1<CC_B[1]||z0>CC_B[3])return;if(CC_L===null)ccAll();for(const G of CC_L)for(const b of ccLay(G))if(b.x>=x0&&b.x<x1&&b.z>=z0&&b.z<z1)fn(b);}
// pieces as one geometry from (ox, oz): of the rock ('M') or the turf ('W'). small: normals and colours as whole numbers, 22 bytes a corner and not 36; no colour over 1, which three in a hundred of the faces have, so for far off alone. It pauses every sixty pieces
function* ccGeo(V,S,ox,oz,small){let n=0,d=0;for(const b of V)for(const s of S)n+=b[s].p.length;const g=new THREE.BufferGeometry(),pos=new Float32Array(n),nor=small?new Int8Array(n/3*4):new Float32Array(n),col=small?new Uint16Array(n):new Float32Array(n),wd=S.indexOf('W')>=0?new Float32Array(n/3*4):null;if(wd)for(let i=2;i<wd.length;i+=4)wd[i]=1;let q=0;
  for(const s of S)for(const b of V){const M=b[s],dx=b.x-ox,dz=b.z-oz;for(let i=0;i<M.p.length;i+=3){pos[q+i]=M.p[i]+dx;pos[q+i+1]=M.p[i+1];pos[q+i+2]=M.p[i+2]+dz;}if(!small){nor.set(M.n,q);col.set(M.c,q);}else for(let i=0,k=q/3*4;i<M.n.length;i+=3,k+=4)for(let c=0;c<3;c++){nor[k+c]=Math.round(127*M.n[i+c]);col[q+i+c]=65535*clamp(M.c[i+c],0,1);}if(wd&&M.w.length)wd.set(M.w,q/3*4);q+=M.p.length;if(++d%60===0)yield;}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',small?new THREE.BufferAttribute(nor,4,true):new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3,!!small));if(wd)g.setAttribute('aWood',new THREE.BufferAttribute(wd,4));return g;}
// a far region's: the rock, which casts its own shadow, and the turf, a mesh of the ground's own stuff, or it would be another colour than the ground that comes up through it nearer to
function* ccFar(x0,z0,w,ox,oz,sphere){const V=[];ccEach(x0,z0,x0+w,z0+w,b=>{V.push(b);});if(!V.length)return null;let r=0,t=0;for(const b of V){if(!b.M)yield* ccCut(b);r+=b.M.p.length;t+=b.W.p.length;}const L=[];
  if(r){const im=shadowCaster(new THREE.InstancedMesh(yield* ccGeo(V,['M'],ox,oz),MATSHELL,1),MATSHELL,sphere);im.setMatrixAt(0,RB_ID);im.setColorAt(0,RB_W);im.userData.ownGeo=true;L.push(im);yield;}
  if(t){const m=new THREE.Mesh(yield* ccGeo(V,['W'],ox,oz),TERRAIN_MAT);m.frustumCulled=false;m.userData.ownGeo=true;L.push(m);}return L;}
// past the regions the same columns stand in the horizon's own pass, as the lava falls' crust does (lavafalls.js lfHz): made a piece at a time; and with them the ground that carries them, which the horizon's own points are too far apart to have: a skin over the tongue and its banks
function* ccHz(id){if(!CC.on)return;if(CC_L===null)ccAll();const V=[];for(const G of CC_L){if(G.F.isle!==id)continue;for(const b of ccLay(G)){if(!b.M)yield* ccCut(b);V.push(b);}yield* ccSkin(G,V);}if(!V.length)return;const [ox,oz]=originOf(V[0].x,V[0].z);yield;
  for(const s of ['M','W']){const g=yield* ccGeo(V,[s],ox,oz,true);yield;g.computeBoundingSphere();if(g.boundingSphere)g.boundingSphere.radius+=HZ_DROP;const m=new THREE.Mesh(g,HZ_TERRAIN_MAT);m.name='columns';m.position.set(ox,0,oz);hzRock.add(m);yield;}} // the turf apart: only it carries the wood's numbers
function* ccSkin(G,V){const F=G.F,s=14,W={p:[],n:[],c:[],w:[]},nu=Math.ceil((60-G.U[0])/s),nv=Math.ceil((G.V[1]-G.V[0])/s),H=[];
  for(let j=0;j<=nv;j++){for(let i=0;i<=nu;i++){const u=G.U[0]+i*s,v=G.V[0]+j*s,x=F.at[0]+F.dir[0]*u+F.dir[1]*v,z=F.at[1]+F.dir[1]*u-F.dir[0]*v,was=CC_OFF;CC_OFF=1;const o=sampleH(x,z);CC_OFF=2;const h=sampleH(x,z);CC_OFF=was;H.push({x:x,z:z,h:h,up:h>o+0.6,c:null});}yield;}
  const put=(A,B,C)=>{const ux=B.x-A.x,uy=B.h-A.h,uz=B.z-A.z,wx=C.x-A.x,wy=C.h-A.h,wz=C.z-A.z;let a=uy*wz-uz*wy,b=uz*wx-ux*wz,c=ux*wy-uy*wx;const l=Math.hypot(a,b,c);a/=l;b/=l;c/=l;if(b<0){const t=B;B=C;C=t;a=-a;b=-b;c=-c;}for(const q of [A,B,C]){if(!q.c)q.c=ccTurf(q.x,q.z,q.h);W.p.push(q.x-G.F.at[0],q.h+0.05,q.z-G.F.at[1]);W.n.push(a,b,c);W.c.push(q.c[0],q.c[1],q.c[2]);W.w.push(q.c[3],q.c[4],q.c[5],q.c[6]);}};
  for(let j=0;j<nv;j++){for(let i=0;i<nu;i++){const n=j*(nu+1)+i,Q=[H[n],H[n+1],H[n+nu+2],H[n+nu+1]];if(!Q.some(q=>q.up))continue;put(Q[0],Q[1],Q[2]);put(Q[0],Q[2],Q[3]);}yield;}
  V.push({x:G.F.at[0],z:G.F.at[1],M:ccPack({p:[],n:[],c:[],w:[]}),W:ccPack(W)});}
// ---- bodies ----
// A body is kept out of a column's sides by the cells themselves, not by a list of hulls, so it meets what is drawn. A top is ground (chunks.js groundAt), and one no more than CC_STEP over a body's middle is a step it takes
const CC_STEP=0.55,CC_PQ=[0,0];
// the nearest point of a cell's outline to (u, v), in CC_PQ; how far, 0 when inside
function ccNear(t,e,u,v){let P=t.P?t.P[e]:null;if(!P)return 1e9;let ins=true,d=1e18;for(let k=0,l=P.length-2;k<P.length;l=k,k+=2){const ax=P[l],ay=P[l+1],ex=P[k]-ax,ey=P[k+1]-ay,s=ex*(v-ay)-ey*(u-ax);if(s<0)ins=false;const f=clamp(((u-ax)*ex+(v-ay)*ey)/(ex*ex+ey*ey||1),0,1),x=ax+ex*f,y=ay+ey*f,q=(x-u)*(x-u)+(y-v)*(y-v);if(q<d){d=q;CC_PQ[0]=x;CC_PQ[1]=y;}}return ins?0:Math.sqrt(d);}
// a cell's outline kept, its corners the same way round
function ccShape(G,x,z){const t=ccTile(G,x>>3,z>>3),e=(z&7)*8+(x&7);if(!t.P)t.P=new Array(64).fill(null);if(!t.P[e]){const g={cu:[],cv:[],nx:5,nz:5};for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const a=x+i,b=z+j,p=CC.p,A=a+G.i0,B=b+G.j0;g.cu.push((A+(B&1)*0.5+CC.jit*2*(ccH(A,B,1)-0.5))*p);g.cv.push(B*p*0.866+CC.jit*2*(ccH(A,B,2)-0.5)*p);}const P=[];for(const q of ccPoly(g,12))P.push(q[0],q[1]);let s=0;for(let k=0,l=P.length-2;k<P.length;l=k,k+=2)s+=P[l]*P[k+1]-P[k]*P[l+1];if(s<0){const Q=[];for(let k=P.length-2;k>=0;k-=2)Q.push(P[k],P[k+1]);t.P[e]=Q;}else t.P[e]=P;}return t;}
function ccBody(p,pad,vel){if(!(p.x>CC_B[0]&&p.x<CC_B[2]&&p.z>CC_B[1]&&p.z<CC_B[3]))return false;if(CC_L===null)ccAll();let any=false;for(const G of CC_L){const F=G.F,ax=F.dir[0],az=F.dir[1],X=p.x-F.at[0],Z=p.z-F.at[1];let u=X*ax+Z*az,v=X*az-Z*ax;if(u<F.end-6||u<G.U[0]||u>G.U[1]||v<G.V[0]||v>G.V[1])continue;const lim=p.y+CC_STEP,q=CC.p*0.866,up=ccTop(F,u,v)>lim,wall=(t,e)=>t.k[e]===1?t.top[e]>lim:t.k[e]>0&&up; // the turf on whole ones is one slope: it is as high as it is here
    {const T=ccTop(F,u,v),e=ccEnt(F,u,v,T);if(p.y>e&&p.y<T+2){const o=ccBend(F,u,v,clamp((p.y-e)/(T-e),0,1));u=2*u-o[0];v=2*v-o[1];}} // up there the columns lean: it is asked where it would be if they did not
    let near=ccCell(G,u,v);if(!near)continue;const u0=u,v0=v;
    if(wall(near,CC_A.e)){ // its middle is in the rock: out by the nearest way there is
      const x0=CC_A.n%G.nx,z0=(CC_A.n-x0)/G.nx;let b=1e9,bu=0,bv=0,mu=0,mv=0;for(let r=1;r<=6&&b>(r-1.6)*CC.p;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const x=x0+i,z=z0+j;if(x<2||z<2||x>=G.nx-2||z>=G.nz-2)continue;const t=ccShape(G,x,z),e=(z&7)*8+(x&7);if(wall(t,e))continue;const d=ccNear(t,e,u,v);if(d<b){b=d;bu=CC_PQ[0];bv=CC_PQ[1];mu=t.cu[e];mv=t.cv[e];}}
      if(b>24)continue;u=lerp(bu,mu,0.04);v=lerp(bv,mv,0.04);} // a little into the free one: on its very edge it might be in a third
    let gu=u,gv=v; // the last place its middle was free: in a slot narrower than it is, being pushed off one side must not put it in the other: it settles toward the slot's middle
    for(let it=0;it<3;it++){let hit=0,hu=0,hv=0;const r=pad+CC.p,j0=Math.max(2,Math.floor((v-r)/q)-G.j0),j1=Math.min(G.nz-3,Math.ceil((v+r)/q)-G.j0),i0=Math.max(2,Math.floor((u-r)/CC.p-0.8)-G.i0),i1=Math.min(G.nx-3,Math.ceil((u+r)/CC.p+0.3)-G.i0);
      for(let z=j0;z<=j1;z++)for(let x=i0;x<=i1;x++){let t=ccTile(G,x>>3,z>>3);const e=(z&7)*8+(x&7);if(!wall(t,e))continue;const R=pad+CC.p;if((t.cu[e]-u)*(t.cu[e]-u)+(t.cv[e]-v)*(t.cv[e]-v)>R*R)continue;t=ccShape(G,x,z);const d=ccNear(t,e,u,v);if(d>=pad-1e-4)continue;if(pad-d>hit){hit=pad-d;const on=d<1e-6,a=u-(on?t.cu[e]:CC_PQ[0]),b=v-(on?t.cv[e]:CC_PQ[1]),l=Math.hypot(a,b)||1;hu=a/l;hv=b/l;} // on its very edge: away from its middle
      }
      if(!hit)break;u+=hu*hit;v+=hv*hit;const c=ccCell(G,u,v);if(c&&wall(c,CC_A.e)){const o=ccCell(G,gu,gv);u=o?lerp(gu,o.cu[CC_A.e],0.1):gu;v=o?lerp(gv,o.cv[CC_A.e],0.1):gv;break;}gu=u;gv=v;}
    const du=u-u0,dv=v-v0,l=Math.hypot(du,dv);if(l<1e-5)continue;any=true;contactK|=2;p.x+=du*ax+dv*az;p.z+=du*az-dv*ax;if(vel){const nx=(du*ax+dv*az)/l,nz=(du*az-dv*ax)/l,vn=vel.x*nx+vel.z*nz;if(vn<0){vel.x-=nx*vn;vel.z-=nz*vn;}}}
  return any;}
