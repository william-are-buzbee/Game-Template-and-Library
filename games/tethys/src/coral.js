// coral.js — the reef's living skin (v11.404, CORAL.md; the person, 28 Dec 2026: "the reef is the ground"). World.js says where living coral covers the ground and in which form (reefAt), and what it has built there (reefLand); this file draws the skin near the eye: pieces a few
// metres wide, each a dozen colonies grown into each other, laid edge to edge over the ground and sloped with it. Past RC.d the ground's own paint carries it (chunks.js terrainColor), in the same colours. A piece is a recipe: colonies placed by a seed, each a smooth skin.
// Six forms (RF.col's order, then the frame), a shape for each cause: 0 cauliflower heads on a pink crust, short and thick, the surf's; 1 lobed mounds run together; 2 finger thickets, where the water is calm enough for them to stand; 3 plates in tiers, where the light is going; 4 the red farmer's plates, flat to the slope, for the last of it; 5 not living: the reef's old frame under its pink crust, wherever no colony holds the ground.
// Each form has three variants and three copies: whole (c 0), the same colonies on a coarser skin (1), and a few bumps (2). The three variants of a copy have one index, so a drawn vertex is shaded once for its six triangles; which variant's numbers it takes comes from the vertex texture (grow.js VPULL).
const RC={n:6,r:1.35,g:1.9,bin:6,d:[7,26,112],fade:30,lean:0.75,move:0.7,turn:0.996,wide:1.12,most:1.35,long:1.2,big:[0.05,1.7],solid:[0.36,0.5,0.46,0.5,0,0],reach:3};
// ---------- the builders ----------
const rcNew=()=>({p:[],c:[],ix:[],n:0});
function rcV(B,x,y,z,s,t){B.p.push(x,y,z);B.c.push(s*t[0],s*t[1],s*t[2]);return B.n++;}
// a closed skin of rings round a pole: at(i,j) puts a vertex of ring i (0 the pole), the j-th round, and says its number; wound to face out
function rcRings(B,m,n,at){const o=at(0,0);let a=[];for(let j=0;j<m;j++)a.push(at(1,j));for(let j=0;j<m;j++)B.ix.push(o,a[(j+1)%m],a[j]);
  for(let i=2;i<=n;i++){const b=[];for(let j=0;j<m;j++)b.push(at(i,j));for(let j=0;j<m;j++){const k=(j+1)%m;B.ix.push(a[j],a[k],b[k],a[j],b[k],b[j]);}a=b;}}
// a mound: a dome of radius r whose skin is lobes, K of them, each a small dome of its own with a crease between; q how flat, a how deep the creases, t its own shade of the piece's colour
function rcMound(B,o,m,n){const L=o.lobes,th1=o.th||1.72;
  rcRings(B,m,n,(i,j)=>{const th=Math.pow(i/n,0.85)*th1,ph=(j+(i&1)*0.5)/m*TAU,s=Math.sin(th),dx=s*Math.cos(ph),dy=Math.cos(th),dz=s*Math.sin(ph);let b=9;for(let k=0;k<L.length;k+=4){const x=dx-L[k],y=dy-L[k+1],z=dz-L[k+2],d=(x*x+y*y+z*z)*L[k+3];if(d<b)b=d;}
    const v=Math.sqrt(Math.max(0,1-Math.min(b,1))),k=1-o.a+o.a*v,y=o.y+dy*o.r*o.q*k;return rcV(B,o.x+dx*o.r*k,y,o.z+dz*o.r*k,rcShade(y,o)*lerp(o.a>0?0.5:0.9,1.06,v),o.t);});}
const rcShade=(y,o)=>0.4+0.6*smooth(-0.04,o.up||0.3,y); // darker towards the ground, where a crowd shades itself
function rcLobes(rg,K,w){const L=[];for(let i=0;i<K;i++){const y=1-1.25*(i+0.5)/K,s=Math.sqrt(Math.max(0,1-y*y)),a=i*2.39996+(rg()-0.5)*1.1,j=0.55/Math.sqrt(K),x=s*Math.cos(a)+(rg()-0.5)*j,z=s*Math.sin(a)+(rg()-0.5)*j,v=y+(rg()-0.5)*j,l=Math.hypot(x,v,z),r=w*Math.sqrt(4.6/K)*(0.8+rg()*0.45);L.push(x/l,v/l,z/l,1/(r*r));}return L;}
// a finger: a stub from (x, y, z) along d, a little thicker to its round end, which is the pale growing part
function rcStub(B,x,y,z,d,len,r0,r1,m,n,t,lo){const ax=Math.abs(d.y)>0.9?V3(1,0,0):V3(0,1,0),u=V3(0,0,0).crossVectors(d,ax).normalize(),v=V3(0,0,0).crossVectors(u,d);
  const S=n>2?[[1,0],[0.93,0.72],[0.72,1],[0,0.86]]:[[1,0],[0.86,0.95],[0,0.9]];
  rcRings(B,m,n,(i,j)=>{const q=S[i],R=(i===n?r0:r1)*q[1],a=j/m*TAU+i*0.4,c=Math.cos(a)*R,s=Math.sin(a)*R,l=len*q[0];return rcV(B,x+d.x*l+u.x*c+v.x*s,y+d.y*l+u.y*c+v.y*s,z+d.z*l+u.z*c+v.z*s,i===0?1.16:i===1?1.08:i===n?lo:lerp(lo,1,0.6),t);});}
// a plate: a thin dish with a wavy rim, r across, dished by k, tipped up by tip to its own side a; its underside dark, drawn in to a stalk at the ground
function rcPlate(B,o,m,n){const ca=Math.cos(o.a),sa=Math.sin(o.a),W=o.w,rim=ph=>1+0.13*Math.sin(ph*2+W)+0.09*Math.sin(ph*3+W*2.3)+0.05*Math.sin(ph*7+W*5);
  const put=(q,ph,dy,s)=>{const R=o.r*q*rim(ph),x=Math.cos(ph)*R,z=Math.sin(ph)*R*0.86,y=o.y+dy+o.k*o.r*q*q+0.012*Math.sin(ph*5+W*3+q*9)*q+x*o.tip;return rcV(B,o.x+x*ca-z*sa,y,o.z+x*sa+z*ca,s,o.t);};
  const Q=n>2?[0,0.42,0.8,1]:n>1?[0,0.6,1]:[0,1],S=[0.8,0.86,0.94,1.22];const U=o.low?1:n>2?3:n>1?2:1;rcRings(B,m,n+U,(i,j)=>{const ph=(j+(i&1)*0.5)/m*TAU,e=i-n;return e<=0?put(Q[i],ph,0,i===n?S[3]:S[i]):e===1?put(U>1?0.9:0.4,ph,-0.03-0.02*o.r,0.42):e===2&&U>2?put(0.26,ph,-0.05-0.04*o.r,0.4):put(0.15,ph,-o.y*1.15,0.28);});}
// n places in the piece's disc, each its own size, none nearer another than `gap` of the two sizes together
function rcSpread(rg,sizes,R,gap){const P=[];for(const r of sizes){let b=null,bd=-1e9;for(let t=0;t<60;t++){const a=rg()*TAU,q=Math.sqrt(rg())*Math.max(0,R-r*0.55),x=Math.cos(a)*q,z=Math.sin(a)*q;let d=1e9;for(const p of P)d=Math.min(d,Math.hypot(x-p.x,z-p.z)-gap*(r+p.r));if(d>bd){bd=d;b={x:x,z:z,r:r};if(d>=0)break;}}P.push(b);}return P;}
const rcTone=(rg,k)=>{const l=1+(rg()-0.5)*k,h=(rg()-0.5)*k*0.55;return [l*(1+h),l,l*(1-h)];}; // a colony's own shade of the piece's colour: lighter or darker, and a little redder or greener
// ---------- the forms: rcForm[k](rg, c) builds the piece of a seed at copy c ----------
const RC_T={mound:[[[32,12],[14,6],[7,2]],[[20,8],[10,4],[5,2]],[[11,5],[6,3],null]],stub:[[6,3],[5,2]],plate:[[17,3],[11,2],[6,1]]};
function rcCrust(B,rg,c,r,h,t,K){const L=rcLobes(rg,K,1);if(c===2)return;rcMound(B,{x:0,y:-0.1,z:0,r:r,q:h/r,a:0.4,t:t,lobes:L,up:0.12,th:1.5},c?9:20,c?3:6);}
const rcForm=[
  (rg,c)=>{const B=rcNew(),pk=[1.35,1.0,1.15];rcCrust(B,rg,c,1.15,0.24,pk,26); // heads: a ball of thick stubs, a hand apart, on what the pink crust has cemented
    for(const p of rcSpread(rg,[0.34,0.3,0.27,0.24,0.2,0.17],1.2,1.12)){const t=rcTone(rg,0.3),r=p.r,y=0.08+r*0.3;if(c===2){if(r>0.21)rcMound(B,{x:p.x,y:y,z:p.z,r:r,q:0.85,a:0,t:t,lobes:[0,1,0,1],up:0.3},5,2);continue;}
      const K=c?0:Math.round(15+34*r);if(c){rcMound(B,{x:p.x,y:y,z:p.z,r:r,q:0.88,a:0.3,t:t,lobes:rcLobes(rg,24,1),up:0.3},9,4);continue;}
      for(let i=0;i<K;i++){const v=1-1.12*(i+0.5)/K,s=Math.sqrt(1-v*v),a=i*2.39996+(rg()-0.5)*0.3,d=V3(s*Math.cos(a),v,s*Math.sin(a)).normalize(),w=r*(1.84/Math.sqrt(K))*(0.86+rg()*0.24);rcStub(B,p.x+d.x*r*0.3,y+d.y*r*0.26,p.z+d.z*r*0.3,d,r*(0.66+rg()*0.08),w*0.5,w,6,2,t,0.34);}}
    return B;},
  (rg,c)=>{const B=rcNew(),S=[0.72,0.5,0.46,0.4,0.36,0.3,0.27,0.24,0.2,0.17],P=rcSpread(rg,S,RC.r,0.8);P.forEach((p,i)=>{const g=i<1?0:i<5?1:2,T=RC_T.mound[g][c],K=[30,17,9][g],L=rcLobes(rg,K,1.12),q=0.72+rg()*0.3,t=rcTone(rg,0.22);if(!T)return;
      rcMound(B,{x:p.x,y:-0.1*p.r,z:p.z,r:p.r,q:q,a:c?c>1?0:0.2:0.34,t:t,lobes:L,up:0.62*p.r},T[0],T[1]);});return B;},
  (rg,c)=>{const B=rcNew(),R=1.28,t0=rcTone(rg,0.1),top=r=>0.52*(1-0.62*Math.pow(r/R,2.6)),t1=rcTone(rg,0.14),dir=rg()*TAU; // a thicket is one stand: its fingers' ends make a surface of their own
    rcMound(B,{x:0,y:-0.12,z:0,r:R*0.97,q:c===2?0.44:0.27,a:0,t:c===2?[0.88,0.88,0.88]:[0.34,0.3,0.28],lobes:[0,1,0,1],up:c===2?0.4:0.1},c===2?8:12,c===2?3:3);
    const s=c===2?0.62:c?0.285:0.235,T=RC_T.stub[Math.min(c,1)],hx=Math.ceil(R/s)+1;for(let j=-hx;j<=hx;j++)for(let i=-hx;i<=hx;i++){const x=(i+(j&1)*0.5+(rg()-0.5)*0.42)*s,z=(j*0.866+(rg()-0.5)*0.42)*s,w=0.8+rg()*0.4,e=0.8+rg()*0.38,r=Math.hypot(x,z),lx=rg()-0.5,lz=rg()-0.5;if(r>R-s*0.3)continue;
      const H=top(r)*e,d=V3(x/R*0.75+lx*0.5,1,z/R*0.75+lz*0.5).normalize(),k=smooth(-0.5,0.5,Math.cos(dir)*x+Math.sin(dir)*z+0.3*lx),t=t0.map((v,q)=>lerp(v,t1[q],k)*(0.93+0.14*w*0.5));
      if(c===2){rcStub(B,x,H-0.32,z,d,0.34,s*0.5,s*0.5,4,2,t,0.6);continue;}rcStub(B,x-d.x*0.1,Math.max(-0.05,H-0.36),z-d.z*0.1,d,0.36,s*0.3*w,s*(c?0.44:0.36)*w,T[0],T[1],t,0.3);}return B;},
  (rg,c)=>{const B=rcNew(),S=[0.74,0.62,0.56,0.5,0.45,0.4,0.36,0.32,0.28,0.25,0.22],T=RC_T.plate[c];rcSpread(rg,S,RC.r+0.1,0.42).forEach((p,i)=>{const t=rcTone(rg,0.24),y=0.1+0.26*rg()+0.3*p.r,a=(rg()-0.5)*1.3,w=rg()*TAU;if(c===2&&i>5)return;rcPlate(B,{x:p.x,y:y,z:p.z,r:p.r,k:0.06+rg()*0.1,tip:0.14+rg()*0.2,a:a,w:w,t:t},T[0],T[1]);});return B;}, // tiers: each plate tipped up on its downhill side (+x), to lie level or nearly on a slope
  (rg,c)=>{const B=rcNew(),S=[0.7,0.58,0.5,0.4,0.33,0.26],T=RC_T.plate[c];rcSpread(rg,S,RC.r,0.72).forEach((p,i)=>{const t=rcTone(rg,0.26),y=0.19+0.1*rg(),a=(rg()-0.5)*2,w=rg()*TAU;if(c===2&&i>3)return;rcPlate(B,{x:p.x,y:y,z:p.z,r:p.r,k:0.05+rg()*0.05,tip:0.02+rg()*0.1,a:a,w:w,t:t,low:true},T[0]+(c?0:2),T[1]);});return B;},
  (rg,c)=>{const B=rcNew(),t=rcTone(rg,0.16),L=rcLobes(rg,46,1.12).map((v,i)=>i&3?v:v*(0.8+rg()*0.5)); // the old frame: what dead colonies left, worn down and grown over by the pink crust; one lumpy sheet, its edges under its neighbours'
    rcMound(B,{x:0,y:-0.1,z:0,r:1.5,q:0.2,a:c===2?0.2:0.42,t:t,lobes:L,up:0.16,th:1.5},[26,13,7][c],[9,5,2][c]);return B;}];
// the normals, each the mean of its triangles' by their size, so the skin is smooth across them
function rcNormals(p,ix){const N=new Float32Array(p.length);for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const q of [a,b,c]){N[q]+=x;N[q+1]+=y;N[q+2]+=z;}}
  for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l;}return N;}
// a form's copy: its three variants in one geometry (packVariants' attributes: a `vid` says whose a vertex is). They are built alike, so one index serves; where a variant has fewer colonies than another the shorter is filled out with points nothing draws
function rcGeo(k,c){const V=[0,1,2].map(v=>rcForm[k](mulberry(hashStr('reef'+k)+v*7919),c)),n=Math.max(...V.map(B=>B.n)),pos=[],nor=[],col=[],vid=[];let big=V[0];for(const B of V)if(B.ix.length>big.ix.length)big=B;
  V.forEach((B,v)=>{const N=rcNormals(B.p,B.ix);for(let i=0;i<n;i++){const j=i<B.n?i*3:-1;for(let q=0;q<3;q++){pos.push(j<0?0:B.p[j+q]);nor.push(j<0?(q===1?1:0):N[j+q]);col.push(j<0?0:B.c[j+q]);}vid.push(v);}});
  const g=new THREE.BufferGeometry(),at=(s,a,w)=>g.setAttribute(s,new THREE.BufferAttribute(new Float32Array(a),w));at('position',pos,3);at('normal',nor,3);at('color',col,3);at('vid',vid,1);
  const ix=big.ix,all=new Array(ix.length*3);for(let v=0;v<3;v++)for(let i=0;i<ix.length;i++)all[v*ix.length+i]=ix[i]+v*n;g.setIndex(all);return {geo:g,ix:ix,n:n,same:V.every(B=>B.n===n&&B.ix.length===ix.length),k:k,c:c,gp:null};}
const CORAL=[];for(let k=0;k<RC.n;k++)for(let c=0;c<3;c++)CORAL.push(rcGeo(k,c)); // [form * 3 + copy]
// ---------- the skin's material ----------
// Lambert as the plants' is, one-sided (every colony is a closed skin), gone past RC.d[2]. A pixel's colour has the polyps in it, near the eye: a pit every RC_P.cell m, set unevenly (the nearest of eight points), gone before a pixel spans one. The frame's has no polyps: a rough, uneven grain
const RC_P={cell:0.021,amp:0.24,k:TAU/0.13,big:0.09};
const RC_POLYP='\n{float px=length(fwidth(vGrid)),w1=1.0-smoothstep(0.18,0.6,px*'+(1/RC_P.cell).toFixed(3)+');'+
  'if(w1>0.0){vec3 q=vGrid*'+(1/RC_P.cell).toFixed(3)+'-0.5,c=floor(q);float d=9.0;for(int i=0;i<8;i++){vec3 o=vec3(float(i-(i/2)*2),float(i/2-(i/4)*2),float(i/4)),k=c+o,h=fract(vec3(dot(k,vec3(0.7131,0.3917,0.5519)),dot(k,vec3(0.2713,0.8317,0.4391)),dot(k,vec3(0.6173,0.1379,0.9241))));h=fract(h*(h.yzx+17.31)*3.71);vec3 e=k+0.25+0.5*h-q;d=min(d,dot(e,e));}'+
  'diffuseColor.rgb*=1.0-'+RC_P.amp.toFixed(2)+'*w1*(1.0-smoothstep(0.02,0.24,d))+'+(RC_P.amp*0.3).toFixed(3)+'*w1;}}\n';
const RC_ROUGH='\n{vec3 g=vGrid*'+RC_P.k.toFixed(3)+';float px=length(fwidth(g)),w=1.0-smoothstep(0.8,2.6,px);if(w>0.0){g+=1.3*sin(g.zxy*0.37+1.7);float a=dot(sin(g),cos(g.yzx)),b=dot(sin(g*2.7+a),cos(g.yzx*2.3));diffuseColor.rgb*=1.0+'+RC_P.big.toFixed(2)+'*w*(0.6*a+0.6*b);}}\n';
function reefMaterial(live){const m=/** @type {any} */(new THREE.MeshLambertMaterial({vertexColors:true}));m.cutAt=[RC.d[2],RC.fade];
  m.onBeforeCompile=function(sh){sh.uniforms.uCut=cutUOf(m);sh.vertexShader=CUT_V+VAR_GLSL+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+farCut()+VAR_COLLAPSE+FAR_FADE);sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>'+(live?RC_POLYP:RC_ROUGH));};
  addTint(m,live?'lamreef':'lamframe',true,undefined,undefined,'plant');m.defaultAttributeValues={color:[1,1,1],aHide:[0]};return m;}
const MATREEF=reefMaterial(true),MATFRAME=reefMaterial(false);for(const G of CORAL)G.mat=G.k<5?MATREEF:MATFRAME; // pulled with the flora's (chunks.js VPULL_N): G.gp, G.mp
// ---------- the pieces of a cell ----------
// Their colours, muted (the person, 28 Dec 2026): what a farmer of a green alga looks through its own skin, brown to olive; the red one's a dark red-brown. Neighbours are alike, for a stand is a few clones; one place in RC_RARE is a brighter one
const RC_TINT=[[[0.55,0.46,0.33],[0.50,0.44,0.35],[0.56,0.50,0.32],[0.50,0.38,0.34]],[[0.47,0.47,0.28],[0.52,0.48,0.31],[0.42,0.45,0.31],[0.54,0.47,0.36]],[[0.58,0.48,0.38],[0.54,0.43,0.37],[0.52,0.48,0.34],[0.60,0.50,0.43]],[[0.44,0.38,0.24],[0.49,0.40,0.28],[0.39,0.38,0.25],[0.46,0.35,0.28]],[[0.40,0.18,0.16],[0.35,0.15,0.17],[0.44,0.23,0.17],[0.33,0.17,0.13]],[[0.52,0.37,0.36],[0.47,0.37,0.33],[0.55,0.37,0.39],[0.43,0.36,0.31]]],
  RC_BRIGHT=[[0.60,0.50,0.27],[0.47,0.39,0.50],[0.36,0.47,0.43],[0.60,0.39,0.36]],RC_RARE=34;
// A grid over the whole sea floor, a place every RC.g m each way, moved a little at random; at a place there is a piece as often as living coral covers the ground there (world.js reefAt), of the form that holds it. A piece lies on the slope of its ground: its own upright is most of the way to the slope's.
// ch.reef: the pieces in order of their square (RC.bin m a side) and form, S where each form of each square begins, B the squares that have any [square, x, y, z of its middle]
function* coralCell(ch){if(!ch.rf)return;const g=RC.g,gz=g*0.866,L=[],nb=Math.ceil(CELL/RC.bin),x1=ch.x0+CELL,z1=ch.z0+CELL,HF=(x,z)=>hOut(ch,x,z);
  const put=(i,j,q,x,z)=>{const H=c=>shHash(i,j,c+q*20),h=HF(x,z);if(h>=RF.top||h<=-RF.red[3])return; // q 1: the second piece of a place on a steep face, whose ground is longer than the map's
      const e=1.1,xa=HF(x-e,z),xb=HF(x+e,z),za=HF(x,z-e),zb=HF(x,z+e),gx=(xb-xa)/(2*e),gzz=(zb-za)/(2*e),hump=h-Math.min(xa+xb,za+zb)/2,sl=Math.hypot(gx,gzz);if(sl>1.9||(q>0&&sl<0.75))return; // none on what stands on end
      const o=reefAt(x,z,h,ch.f(x,z)),u=H(3);if(o.old<=0)return;const room=(-h-2.9)/0.62;if(room<0.35)return;
      let k=0,v=H(4);while(k<4&&v>=o.k[k])v-=o.k[k++];if(k<3&&h<-7&&H(13)<smooth(0.7,1.2,sl)*0.85)k=3;const ks=[H(14)<o.old*1.25&&hump<0.3&&sl<1.9?5:-1,u<o.c&&sl<RC.most*(0.8+0.5*H(5))?k:-1]; // hump: how far the ground falls away under a piece's edges, m: a sheet of the frame is flat, and shrinks to what it can lie on // on a wall the light comes from one side only, and the plates have it
      for(k of ks){if(k<0)continue;const big=k<4&&k&1&&H(15)<RC.big[0]?RC.big[1]:1,s=(0.78+0.42*H(6))*(k<5?(0.7+0.3*smooth(0,0.35,o.c-u))*big*(1-0.35*smooth(0.15,0.6,hump)):1.08-0.6*smooth(0.05,0.3,hump)),sy=Math.min(s*(0.85+0.3*H(7)),room),ya=(k===3||k===4)&&sl>0.1?Math.atan2(-gzz,-gx)+(H(8)-0.5)*0.7:H(8)*TAU,c=Math.cos(ya),n=Math.sin(ya),ln=(k===3?0.4:RC.lean)/Math.max(1,sl*0.8);
      const ax=gx*c+gzz*n,az=gzz*c-gx*n,sa=s*Math.min(1,RC.long/Math.sqrt(1+ax*ax)),sb=s*Math.min(1,RC.long/Math.sqrt(1+az*az)),up=sy/Math.sqrt(1+ln*ln*sl*sl); // along the slope, but no longer than RC.long of its size
      const near=clamp(vnoise(x*0.09+k*31,z*0.09+7)*1.7-0.35+(H(9)-0.5)*0.25,0,0.999)*4|0,cl=hash(Math.floor(x/4.5)+700,Math.floor(z/4.5)+k*50),T=cl*RC_RARE<1&&k<3&&H(10)<0.7?RC_BRIGHT[cl*RC_RARE*4|0]:RC_TINT[k][near],l=0.88+0.24*H(11),bin=clamp(Math.floor((z-ch.z0)/RC.bin),0,nb-1)*nb+clamp(Math.floor((x-ch.x0)/RC.bin),0,nb-1);
      L.push({b:bin*RC.n+k,m:[sa*c,sa*ax,sa*n,0,-gx*ln*up,up,-gzz*ln*up,0,-sb*n,sb*az,sb*c,0,x-ch.x0,h-0.03+(k<5?0.4*clamp(-hump,0,0.5):0),z-ch.z0,1],c:[T[0]*l,T[1]*l,T[2]*l],v:H(12+(k===5?4:0))*3|0});}};
  for(let j=Math.ceil(ch.z0/gz);j*gz<z1;j++){const z0=j*gz;for(let i=Math.ceil(ch.x0/g-(j&1)*0.5);(i+(j&1)*0.5)*g<x1;i++){const x=(i+(j&1)*0.5+(shHash(i,j,1)-0.5)*0.5)*g,z=z0+(shHash(i,j,2)-0.5)*0.5*gz;put(i,j,0,x,z);put(i,j,1,x+g*0.5,z+gz*0.4);}if(j%6===0)yield;}
  if(!L.length)return;L.sort((a,b)=>a.b-b.b);const N=L.length,M=new Float32Array(N*16),C=new Float32Array(N*3),V=new Float32Array(N),S=new Uint32Array(nb*nb*RC.n+1),B=[];
  for(let i=0;i<N;i++){const p=L[i];M.set(p.m,i*16);C.set(p.c,i*3);V[i]=p.v;S[p.b+1]++;}for(let b=0;b<nb*nb*RC.n;b++)S[b+1]+=S[b];
  for(let b=0;b<nb*nb;b++){const a=S[b*RC.n],e=S[(b+1)*RC.n];if(e===a)continue;let lo=1e9,hi=-1e9;for(let i=a;i<e;i++){lo=Math.min(lo,M[i*16+13]);hi=Math.max(hi,M[i*16+13]);}B.push([b,ch.x0+(b%nb+0.5)*RC.bin,(lo+hi)/2,ch.z0+((b/nb|0)+0.5)*RC.bin,RC.bin*0.71+1.8+(hi-lo)/2]);}
  const R=new Float32Array(N*4),top=new Float32Array(nb*nb).fill(-1e9);for(let i=0;i<N;i++){const k=L[i].b%RC.n,b=(L[i].b-k)/RC.n,o=i*16,u=len3(M[o+4],M[o+5],M[o+6]),a=1.3*len3(M[o],M[o+1],M[o+2]),t=RC.solid[k]*u;if(!t)continue; // what a body meets: a cap of a ball, as wide and as high as the piece
    const r=(a*a+t*t)/(2*t),q=(t-r)/u;R[i*4]=M[o+12]+ch.x0+M[o+4]*q;R[i*4+1]=M[o+13]+M[o+5]*q;R[i*4+2]=M[o+14]+ch.z0+M[o+6]*q;R[i*4+3]=r;top[b]=Math.max(top[b],M[o+13]+t+a*Math.hypot(M[o+4],M[o+6])/u);}
  ch.reef={n:N,M:M,C:C,V:V,S:S,B:B,R:R,top:top,nb:nb};}
// a body of radius pad put out of the pieces it is in (physics.js solidPush, whose rules these are): only the squares it can touch, and none it is over
function reefPush(ch,p,pad,vel){const E=ch.reef,q=RC.reach+pad,x=p.x-ch.x0,z=p.z-ch.z0,nb=E.nb;if(x<-q||z<-q||x>CELL+q||z>CELL+q)return false;
  const i0=Math.max(0,Math.floor((x-q)/RC.bin)),i1=Math.min(nb-1,Math.floor((x+q)/RC.bin)),j0=Math.max(0,Math.floor((z-q)/RC.bin)),j1=Math.min(nb-1,Math.floor((z+q)/RC.bin)),R=E.R;let any=false;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const b=j*nb+i;if(p.y-pad>=E.top[b])continue;const e=E.S[b*RC.n+5];for(let n=E.S[b*RC.n];n<e;n++){const r=R[n*4+3]+pad;if(r===pad)continue;const dx=p.x-R[n*4],dy=p.y-R[n*4+1],dz=p.z-R[n*4+2],d2=dx*dx+dy*dy+dz*dz;if(d2>=r*r||d2<1e-6)continue;
    const d=Math.sqrt(d2),f=(r-d)/d;p.x+=dx*f;p.y+=dy*f;p.z+=dz*f;any=true;contactK|=2;if(vel){const vn=(vel.x*dx+vel.y*dy+vel.z*dz)/d;if(vn<0){vel.x-=dx/d*vn;vel.y-=dy/d*vn;vel.z-=dz/d*vn;}}}}
  return any;}
// ---------- drawn ----------
// Which pieces, and which copy of each, is chosen afresh when the eye has moved RC.move m or turned a little (RC.turn, the cosine), or the cells have changed: the squares in a view a little wider than the screen's (RC.wide), by their distance, near ones whole. So a still view uploads nothing, and what is out of sight or past a copy's reach costs the GPU nothing.
// One mesh to a form and copy, eighteen at the most, those with nothing hidden
const RC_D={m:new Array(RC.n*3).fill(null),n:new Int32Array(RC.n*3),x:NaN,y:0,z:0,fx:0,fy:0,fz:0,v:-1,ox:NaN,oz:0,any:false,on:true,tot:0,tris:0,built:0};
function rcMesh(q,cap){const G=CORAL[q],pulled=!!G.gp,old=RC_D.m[q],g=(pulled?G.gp:G.geo).clone();if(old){poolGroup.remove(old);old.geometry.dispose();old.dispose();}
  g.setAttribute('aVar',new THREE.InstancedBufferAttribute(new Float32Array(cap),1));const m=new THREE.InstancedMesh(g,pulled?G.mp:G.mat,cap);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);m.frustumCulled=false;m.count=0;m.userData.cap=cap;poolGroup.add(m);return RC_D.m[q]=m;}
function reefDraw(){const D=RC_D;let any=false;if(D.on)for(const ch of chunks.values())if(ch.reef){any=true;break;}
  if(!any){if(D.any){for(const m of D.m)if(m)m.visible=false;D.any=false;D.tot=D.tris=0;D.x=NaN;}return;}
  const e=camera.matrixWorld.elements,cx=e[12],cy=e[13],cz=e[14],fx=-e[8],fy=-e[9],fz=-e[10];
  if(D.any&&D.v===CHUNK_V&&D.ox===ORIGIN.x&&D.oz===ORIGIN.z&&(cx-D.x)*(cx-D.x)+(cy-D.y)*(cy-D.y)+(cz-D.z)*(cz-D.z)<RC.move*RC.move&&fx*D.fx+fy*D.fy+fz*D.fz>RC.turn)return;
  D.any=true;D.v=CHUNK_V;D.x=cx;D.y=cy;D.z=cz;D.fx=fx;D.fy=fy;D.fz=fz;D.ox=ORIGIN.x;D.oz=ORIGIN.z;D.built++;
  const p=camera.projectionMatrix.elements,tx=RC.wide/p[0]+0.06,ty=RC.wide/p[5]+0.06,sx=Math.sqrt(1+tx*tx),sy=Math.sqrt(1+ty*ty),far=RC.d[2],T=[],N=D.n;N.fill(0); // the squares first, then the meshes to their size, then the pieces
  for(const ch of chunks.values()){const R=ch.reef;if(!R||cx<ch.x0-far-9||cx>ch.x0+CELL+far+9||cz<ch.z0-far-9||cz>ch.z0+CELL+far+9)continue;
    for(const b of R.B){const dx=b[1]-cx,dy=b[2]-cy,dz=b[3]-cz,r=b[4],d=Math.sqrt(dx*dx+dy*dy+dz*dz)-r;if(d>far)continue;const w=dx*fx+dy*fy+dz*fz;if(w<-r)continue;const u=Math.abs(dx*e[0]+dy*e[1]+dz*e[2]),v=Math.abs(dx*e[4]+dy*e[5]+dz*e[6]);if(u>w*tx+r*sx||v>w*ty+r*sy)continue;
      const c=d<RC.d[0]*Q.lodNear?0:d<RC.d[1]*Q.lodNear?1:2,o=b[0]*RC.n;T.push(ch,o,c);for(let k=0;k<RC.n;k++)N[k*3+c]+=R.S[o+k+1]-R.S[o+k];}}
  let tot=0,tris=0;for(let q=0;q<N.length;q++){let m=D.m[q];const n=N[q];if(!n){if(m)m.visible=false;continue;}if(!m||m.userData.cap<n)m=rcMesh(q,Math.max(64,Math.ceil(n*1.5)));m.count=n;m.visible=true;tot+=n;tris+=n*CORAL[q].ix.length/3;N[q]=0;}
  for(let t=0;t<T.length;t+=3){const ch=T[t],R=ch.reef,o=T[t+1],c=T[t+2],ax=ch.x0-ORIGIN.x,az=ch.z0-ORIGIN.z;for(let k=0;k<RC.n;k++){const a=R.S[o+k],b=R.S[o+k+1];if(a===b)continue;const q=k*3+c,m=D.m[q],s=N[q],A=m.instanceMatrix.array;A.set(R.M.subarray(a*16,b*16),s*16);for(let i=s;i<s+b-a;i++){A[i*16+12]+=ax;A[i*16+14]+=az;}m.instanceColor.array.set(R.C.subarray(a*3,b*3),s*3);m.geometry.attributes.aVar.array.set(R.V.subarray(a,b),s);N[q]=s+b-a;}}
  for(let q=0;q<N.length;q++){const n=N[q],m=D.m[q];if(!n)continue;poolUp(m.instanceMatrix,0,n,16);poolUp(m.instanceColor,0,n,3);poolUp(m.geometry.attributes.aVar,0,n,1);}
  D.tot=tot;D.tris=tris;}
