// young.js — the reef's middle sizes (v11.450, CORAL.md "The middle sizes"): what stands between the big shapes (block.js) and the ground. The person, 29 Dec 2026: "it would behoove us to add the biggest -> smallest coral in that order, not jump from big to flowers."
// They come in groups, for one cause: bits break off a big shape, roll to its foot and take there. So a group is mostly one clone's form, most groups are at a foot and few are far out, and round a group's large ones (two to four metres) are its small (half a metre to two).
// A young one is no copy of an old one at a tenth the size, or the old one would look like a toy: it has one slab where the old has five, on a thicker stalk, and the smaller the fewer faces. Five forms: 0 a young shelf, 1 a thicket of boughs, 2 a boulder of domes, 3 tubes, 4 a vase; each in a large size and a small, three makes of each.
const YG={on:true,at:[-18720,9560,250,50], // at: the bay they are tried in (x, z, how far, how wide its edge fades)
  g:7.5,jit:0.55,near:[0.95,0.72,0.3,0.05],deep:[-5.6,-46],slope:0.7, // the square that has one group at most, m; how likely one is within 3 m of a big shape, within 7, within 12, and out on the open floor; the depths, and the steepest ground
  n:[[1,3],[3,8]],s:[[0.85,1.25],[0.75,1.3]],wide:[3.9,1.5], // how many large and small to a group; their scale; how far from the middle the last of the large may stand, and the small from the large
  tone:[0.90,1.25,0.84,1.18,1.32],like:0.72, // the shade each form is off its stand's colour, and how much of a group is its first form
  rim:[1.36,1.34,1.26],bark:[0.80,0.76,0.72]};
const YG_1=[1,1,1];
// ---------- built ----------
// a ring of m corners round (x, y, z), r wide, uneven by v
const ygRing=(rg,m,A,x,y,z,r,v)=>rbRing(m,A,a=>{const q=r*(1-v+2*v*rg());return [x+Math.cos(a)*q,y,z+Math.sin(a)*q];});
// one slab on a stalk that stands at (x, z) and leans to (x+lx, z+lz): H its top, R how wide, r the stalk; m sides
function ygSlab(M,rg,x,z,lx,lz,y0,H,R,r,m){const A=rg()*TAU,th=R*(0.15+0.05*rg()),dr=R*(0.2+0.08*rg()),E=[];for(let j=0;j<m;j++)E.push([A+(j+(rg()-0.5)*0.4)/m*TAU,R*(0.84+0.3*rg()),(rg()-0.5)*th*0.7]);const oa=rg()*TAU,of=R*(0.1+0.16*rg()),cx=x+lx,cz=z+lz,ox=Math.cos(oa)*of,oz=Math.sin(oa)*of,at=(f,h)=>E.map(e=>[cx+ox*f+Math.cos(e[0])*e[1]*f,h+e[2],cz+oz*f+Math.sin(e[0])*e[1]*f]),q=[cx+ox,H-th/2,cz+oz],k=Math.min(m,6);
  const top=at(1,H),low=at(0.93,H-th),nk=rbRing(m,A,a=>[cx+Math.cos(a)*r*1.05,H-th-dr,cz+Math.sin(a)*r*1.05]);rbFan(M,rg,[cx+ox,H-th*0.12,cz+oz],top,[cx,H-9,cz],YG_1,1);rbBand(M,rg,top,low,q,YG.rim,0.98,0.72);rbBand(M,rg,low,nk,[cx,H+4,cz],YG_1,0.56,0.36);
  const s0=ygRing(rg,k,A,x,y0,z,r*2.1,0.22),s1=ygRing(rg,k,A+0.5,x+lx*0.5,lerp(y0,H,0.5),z+lz*0.5,r*0.98,0.14),s2=ygRing(rg,k,A,cx,H-th-dr*0.7,cz,r*1.3,0.08);rbBand(M,rg,s0,s1,[x+lx*0.2,(y0+H)/2,z+lz*0.2],YG.bark,0.95,0.8);rbBand(M,rg,s1,s2,[x+lx*0.7,(y0+H)/2,z+lz*0.7],YG.bark,0.8,0.5);}
// a square bough from p along d, l long, r0 thick to r1, blunt; its end pale where it is growing
function ygBough(M,rg,p,d,l,r0,r1,k0,k1,tip){const a=V3(0,0,0).crossVectors(d,Math.abs(d.y)>0.9?V3(1,0,0):V3(0,1,0)).normalize(),b=V3(0,0,0).crossVectors(d,a),e=[p[0]+d.x*l,p[1]+d.y*l,p[2]+d.z*l],R=(c,r)=>rbRing(4,0.785,g=>[c[0]+(a.x*Math.cos(g)+b.x*Math.sin(g))*r,c[1]+(a.y*Math.cos(g)+b.y*Math.sin(g))*r,c[2]+(a.z*Math.cos(g)+b.z*Math.sin(g))*r]),A=R(p,r0),B=R(e,r1),m=[(p[0]+e[0])/2,(p[1]+e[1])/2,(p[2]+e[2])/2];
  rbBand(M,rg,A,B,m,YG_1,k0,k1);if(tip)rbFan(M,rg,[e[0]+d.x*r1*0.35,e[1]+d.y*r1*0.35,e[2]+d.z*r1*0.35],B,m,YG.rim,1.12);return e;}
// a thicket: n boughs from one foot, spread by the golden angle, each forked f times, H high
function ygThicket(M,rg,n,f,H,sp){const A=rg()*TAU,r=H*0.1;const go=(p,d,l,q,k,left)=>{const e=ygBough(M,rg,p,d,l,q,q*(left?0.86:0.78),k,k+0.16,!left);if(!left)return;const a=rg()*TAU,s=V3(Math.cos(a),0,Math.sin(a));s.addScaledVector(d,-s.dot(d)).normalize();for(const w of [0.5+0.2*rg(),-0.45-0.2*rg()]){const v=d.clone().addScaledVector(s,w);v.y+=0.28;go([e[0]-d.x*q*0.5,e[1]-d.y*q*0.5,e[2]-d.z*q*0.5],v.normalize(),l*(0.72+0.2*rg()),q*0.84,k+0.14,left-1);}};
  for(let i=0;i<n;i++){const a=A+i*2.39996+(rg()-0.5)*0.4,t=sp*Math.sqrt((i+0.35)/n),d=V3(Math.cos(a)*Math.sin(t),Math.cos(t),Math.sin(a)*Math.sin(t)),L=H*(f>1?0.4:f?0.55:0.92)*(0.85+0.3*rg())/(0.45+0.55*Math.cos(t));go([Math.cos(a)*r*1.4*t,-0.12,Math.sin(a)*r*1.4*t],d,L,r*(1.15-0.2*t),0.6,f);}}
// a dome, seven-sided or six
function ygDome(M,rg,x,z,r,h,m){const A=rg()*TAU,a=ygRing(rg,m,A,x,-0.5*r,z,r*1.06,0.08),b=ygRing(rg,m,A+0.3,x,h*0.5,z,r*0.93,0.08),c=ygRing(rg,m,A+0.1,x,h*0.9,z,r*0.52,0.12),q=[x,h*0.2,z];rbBand(M,rg,a,b,q,YG_1,0.55,0.86);rbBand(M,rg,b,c,q,YG_1,0.98,1.1);rbFan(M,rg,[x,h,z],c,q,YG_1,1.22);}
// a tube or a vase: foot r0, waist r1 at half its height, mouth r2, open, dark within; leaning
function ygPipe(M,rg,x,z,lx,lz,H,r0,r1,r2,m,deep){const s1=1-0.5*Math.min(H*0.7,deep)/H,in1=Math.min(0.62,0.72*r1/r2);const A=rg()*TAU,R=(s,y,r)=>ygRing(rg,m,A,x+lx*s,y,z+lz*s,r,0.06),a=R(0,-0.15,r0),b=R(0.5,H*0.5,r1),c=R(1,H,r2),w=1-Math.min(0.24,0.06/r2+0.1),d=c.map(p=>[x+lx+(p[0]-x-lx)*w,H+r2*0.02,z+lz+(p[2]-z-lz)*w]),y=H-Math.min(H*0.7,deep),e=c.map(p=>[x+lx*s1+(p[0]-x-lx)*w*in1,y,z+lz*s1+(p[2]-z-lz)*w*in1]),q=[x+lx*0.5,H*0.4,z+lz*0.5];
  rbBand(M,rg,a,b,q,YG_1,0.6,0.84);rbBand(M,rg,b,c,q,YG_1,0.84,1);rbBand(M,rg,c,d,[x+lx,H-9,z+lz],YG.rim,1,0.95);let wi=0;for(let j=0;j<m;j++)wi-=rbOut(d[j],d[(j+1)%m],e[(j+1)%m],[x+lx,(H+y)/2,z+lz]);rbBand(M,rg,d,e,wi,YG_1,0.5,0.22);rbFan(M,rg,[x+lx*s1,y,z+lz*s1],e,[x,y-9,z],YG_1,0.2);}
// the makes: [M, rg, which of the three] to a body's solids; the large, then the small
const YG_MAKE=[
  [(M,rg,k)=>{const R=[1.75,1.35,1.5][k],H=[1.45,1.9,1.25][k],l=(rg()-0.5)*0.4;ygSlab(M,rg,0,0,l,0.1,-0.25,H,R,R*0.27,k?9:10);const C=[{e:[l,H-R*0.12,0.1,R*0.95,R*0.14,R*0.95]},{a:[0,0,0],b:[l,H-R*0.3,0.1],r:R*0.27}];if(k){const a=rg()*TAU,q=k>1?1.15:0.8,x=Math.cos(a)*(k>1?1.5:0.75),z=Math.sin(a)*(k>1?1.5:0.75),h=k>1?0.72:H*0.5;ygSlab(M,rg,x*(k>1?0.7:0.2),z*(k>1?0.7:0.2),x*(k>1?0.3:0.8),z*(k>1?0.3:0.8),-0.25,h,q,q*0.3,8);C.push({e:[x,h-q*0.12,z,q*0.9,q*0.14,q*0.9]});}return C;}, // a second one lower, off the same foot or beside it
   (M,rg,k)=>{const R=[0.62,0.48,0.75][k],H=[0.55,0.72,0.42][k];ygSlab(M,rg,0,0,(rg()-0.5)*0.15,0,-0.2,H,R,R*0.32,7);return k===1?null:[{e:[0,H-0.08,0,R*0.9,0.1,R*0.9]}];}],
  [(M,rg,k)=>{const H=[1.75,1.35,2.2][k];ygThicket(M,rg,[4,8,4][k],k===1?1:2,H,[0.72,1.0,0.6][k]);return [{e:[0,H*0.42,0,H*0.5,H*0.42,H*0.5]}];},
   (M,rg,k)=>{ygThicket(M,rg,[4,6,3][k],k===1?0:1,[0.75,0.5,0.95][k],[0.7,0.95,0.5][k]);return null;}],
  [(M,rg,k)=>{const C=[],n=[3,2,4][k];for(let i=0;i<n;i++){const a=i*2.4+rg(),r=[1.35,0.95,0.75,0.55][i]*(0.9+0.2*rg()),d=i?0.95+0.25*rg():0,h=r*(0.85+0.3*rg());ygDome(M,rg,Math.cos(a)*d,Math.sin(a)*d,r,h,i?6:8);C.push({e:[Math.cos(a)*d,0,Math.sin(a)*d,r*0.97,h,r*0.97]});}return C;},
   (M,rg,k)=>{const r=[0.55,0.42,0.62][k];ygDome(M,rg,0,0,r,r*(k===1?1:0.75),6);if(k)ygDome(M,rg,r*1.05,r*0.3,r*0.62,r*0.5,5);return [{e:[0,0,0,r*0.95,r*0.75,r*0.95]}];}],
  [(M,rg,k)=>{const C=[],n=[5,4,6][k];for(let i=0;i<n;i++){const a=i*2.39996+rg()*0.4,d=i?0.42+0.1*i:0.05,H=[2.4,1.7,1.35,1.0,0.8,0.6][i]*[1,1.15,0.85][k]*(0.9+0.2*rg()),r=0.2+0.05*rg()+(i?0:0.04),x=Math.cos(a)*d,z=Math.sin(a)*d,l=i?0.16+0.1*rg():0.03;ygPipe(M,rg,x,z,Math.cos(a)*l*H,Math.sin(a)*l*H,H,r*0.9,r*0.92,r*1.18,6,0.5);C.push({a:[x,0,z],b:[x+Math.cos(a)*l*H,H-r,z+Math.sin(a)*l*H],r:r});}return C;},
   (M,rg,k)=>{for(let i=0,n=[3,2,3][k];i<n;i++){const a=i*2.2+rg(),d=i?0.24:0,H=[0.95,0.62,0.45][i]*(0.85+0.3*rg()),r=0.115+0.03*rg();ygPipe(M,rg,Math.cos(a)*d,Math.sin(a)*d,Math.cos(a)*0.12*H,Math.sin(a)*0.12*H,H,r*0.9,r*0.95,r*1.2,5,0.25);}return null;}],
  [(M,rg,k)=>{const H=[1.7,1.35,2.0][k],R=[0.8,0.95,0.7][k],l=(rg()-0.5)*0.3;ygPipe(M,rg,0,0,l,0.1,H,R*0.34,R*0.5,R,8,H*0.55);const C=[{a:[0,0,0],b:[l,H-R*0.6,0.1],r:R*0.62}];if(k!==1){const a=rg()*TAU,q=R*0.62,h=H*0.55,x=Math.cos(a)*R*0.95,z=Math.sin(a)*R*0.95;ygPipe(M,rg,x*0.75,z*0.75,x*0.35,z*0.35,h,q*0.36,q*0.52,q,7,h*0.5);C.push({a:[x*0.75,0,z*0.75],b:[x,h-q*0.6,z],r:q*0.6});}return C;},
   (M,rg,k)=>{const H=[0.7,0.5,0.9][k],R=[0.32,0.38,0.28][k];ygPipe(M,rg,0,0,(rg()-0.5)*0.15,0,H,R*0.36,R*0.52,R,6,H*0.5);return null;}]];
// each make of a form and size is a species of the flora's (grow.js), so the pools draw it and it goes with distance as the plants do; nothing places it but ygCell (per 0)
const YG_F=YG_MAKE.map((mk,f)=>mk.map((fn,z)=>{const e=species('young'+f+(z?'s':'l'),{mat:MATVD,tints:[YG_1],per:0,env:{h:[-60,-4]}},(rg,k)=>{const M=rbMesh(),C=fn(M,rg,k),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(M.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(M.c,3));return {P:[part(g,0,0,0,YG_1)],col:C};});FLORA.push(e);FLORA_BY_ID[e.id]=e;return e;}));
// ---------- placed ----------
// how much of the trial is at a spot: whole in the bay, gone past its edge
const ygHere=(x,z)=>!YG.on?0:!YG.at?1:smooth(YG.at[2]+YG.at[3],YG.at[2],Math.hypot(x-YG.at[0],z-YG.at[1]));
// how near a big shape's foot a spot is: 3 within 3 m of one, 2 within 7, 1 within 12, 0 out on the open floor; -1 under one or in it
const ygIn=(x,z)=>rbAt(x,z).in||rlAt(x,z).in;
function ygNear(x,z){if(ygIn(x,z))return -1;for(let q=0;q<3;q++)for(let k=0;k<8;k++){const a=(k+q*0.4)*0.7854,r=[3,7,12][q];if(ygIn(x+Math.cos(a)*r,z+Math.sin(a)*r))return 3-q;}return 0;}
// What is left of an old piece's chance at a spot (chunks.js placeFloraType). The person, 29 Dec 2026, asked whether the weeds go from the reefs alone or from everywhere: "Whatever is most physically believable. Are these weeds being cropped everywhere or only in reefs?" What eats weed hides in a reef by day and feeds round it, so near one the floor is cropped to a film, sand and rock alike.
// On a rich coast weed grows faster than it is eaten, and there is no reef there to hide in: both are one number, for the rich water that feeds the weed is what keeps the reef away (world.js reefRound). So nothing changes there. The old animals that stood alone on a reef's floor go by the same number: their places are the young shapes' now
const ygLeft=(x,z,h)=>{const w=h<-3?ygHere(x,z):0;return w>0?1-w*smooth(0.25,0.7,reefRound(x,z)):1;};
// the group of the square (i, j), or null: [form, x, z, scale, turn, make, large 0 or small 1, shade]...; the same whichever cell asks
const YG_L=new Map(),YG_S=new Float32Array(NF);
function ygGroup(i,j){const key=rbKey(i,j);let L=YG_L.get(key);if(L!==undefined)return L;L=null;const G=YG.g,H=c=>shHash(i,j,5200+c),x=(i+0.5+(H(0)-0.5)*YG.jit)*G,z=(j+0.5+(H(1)-0.5)*YG.jit)*G,u=H(2);
  if(u<YG.near[0]*ygHere(x,z)){const n=ygNear(x,z);if(n>=0&&u<YG.near[3-n]*ygHere(x,z)){const h=sample(x,z,YG_S).h,o=h<YG.deep[0]&&h>YG.deep[1]?reefAt(x,z,h,YG_S):null,pot=o?o.pot:0;if(pot>0.3){const d=-h,k=o.k,fl=YG_S[FI.flow],ex=YG_S[FI.expo],rg=mulberry((H(3)*4294967296)>>>0);
    // who holds the group: plates where the light is getting low, boughs where it is calm, domes where the waves come, tubes and vases, which feed on what goes by, where the water moves and it is not too bright
    const W=[0.8+0.9*k[3],0.3+0.9*k[2]+0.4*smooth(0.7,0.3,ex),0.2+0.6*k[1]+0.5*k[0],0.26+0.7*smooth(0.3,0.7,fl),0.24+0.45*smooth(0.25,0.6,fl)*smooth(7,14,d)],pick=()=>{let s=0;for(const w of W)s+=w;s*=rg();for(let q=0;q<5;q++)if((s-=W[q])<=0)return q;return 0;};
    const a0=pick(),b0=pick(),P=[],hits=(px,pz,r)=>P.some(p=>(p.x-px)**2+(p.z-pz)**2<(p.r+r)**2),put=(px,pz,small,f)=>{const s=lerp(YG.s[small][0],YG.s[small][1],rg()),r=[[1.5,1.25,1.5,0.8,0.8],[0.6,0.5,0.6,0.32,0.32]][small][f]*s;if(hits(px,pz,r*0.86)||ygIn(px,pz))return null;const e={f:f,x:px,z:pz,s:s,a:rg()*TAU,v:Math.floor(rg()*3),small:small,r:r,l:0.94+0.12*rg()};P.push(e);return e;},form=()=>rg()<YG.like?a0:b0;
    const nl=n===0&&rg()<0.5?0:YG.n[0][0]+Math.floor(rg()*(YG.n[0][1]-YG.n[0][0]+1)),ns=YG.n[1][0]+Math.floor(rg()*(YG.n[1][1]-YG.n[1][0]+1)); // out on the open floor half have only small ones
    for(let q=0,t=0;q<nl&&t<nl*4;t++){const a=rg()*TAU,r=q?YG.wide[0]*(0.45+0.55*rg()):0;if(put(x+Math.cos(a)*r,z+Math.sin(a)*r,0,q?form():a0))q++;}
    const B=P.slice();for(let q=0,t=0;q<ns&&t<ns*4;t++){const c=B.length?B[Math.floor(rg()*B.length)]:{x:x,z:z,r:0.2},a=rg()*TAU,r=c.r+0.25-Math.log(1-0.93*rg())*0.45*YG.wide[1]*(B.length?1:1.6);if(put(c.x+Math.cos(a)*r,c.z+Math.sin(a)*r,1,form()))q++;}
    L=P;}}}
  if(YG_L.size>32768)YG_L.clear();YG_L.set(key,L);return L;}
// the cell's: each piece in the cell it stands in, set on its ground, in its stand's colour a shade off, with its solids
const YG_D=new THREE.Object3D();
function* ygCell(ch){if(!YG.on||!ch.rf||YG.at&&Math.hypot(Math.max(ch.x0-YG.at[0],0,YG.at[0]-ch.x0-CELL),Math.max(ch.z0-YG.at[1],0,YG.at[1]-ch.z0-CELL))>YG.at[2]+YG.at[3])return;
  const G=YG.g,m=YG.wide[0]+YG.wide[1]*3+2,Ls=YG_F.map(()=>[[],[]]);let n=0;for(let j=Math.floor((ch.z0-m)/G);j*G<ch.z0+CELL+m;j++)for(let i=Math.floor((ch.x0-m)/G);i*G<ch.x0+CELL+m;i++){if(++n%24===0)yield;const L=ygGroup(i,j);if(!L)continue;
    for(const p of L){if(p.x<ch.x0||p.x>=ch.x0+CELL||p.z<ch.z0||p.z>=ch.z0+CELL)continue;const h=ch.h(p.x,p.z),e=YG_F[p.f][p.small],d=YG_D;if(h>YG.deep[0]||h<YG.deep[1]||ch.slope(p.x,p.z)>YG.slope)continue;
      const top=e.top*p.s,room=RB.top+0.4-h;let sy=p.s;if(top>room){if(room<top*0.55)continue;sy*=room/top;} // none stands out of the lowest tide
      const gx=(hOut(ch,p.x+1,p.z)-hOut(ch,p.x-1,p.z))/2,gz=(hOut(ch,p.x,p.z+1)-hOut(ch,p.x,p.z-1))/2,g=Math.hypot(gx,gz);if(p.f===2)lieOn(d,gx,gz,p.a);else d.rotation.set(0,p.a,0,'XYZ'); // a dome lies on its slope; the rest grow up
      d.position.set(p.x,h-(p.f===2?0.04+Math.min(0.3,g*p.r*0.35):Math.min(0.15,g*p.r*0.3)),p.z);d.scale.set(p.s,sy,p.s);d.updateMatrix();if(!p.small&&!clearOf(ch,p.x,h,p.z,e,p.s,sy))continue;
      const c=reefHue(p.x,p.z),k=YG.tone[p.f]*p.l;Ls[p.f][p.small].push({m:d.matrix.clone(),x:p.x,y:h,z:p.z,sc:sy,v:p.v,tint:[c[0]*k,c[1]*k,c[2]*k],jit:YG_1,chem:null});}}
  yield;for(let f=0;f<5;f++)for(let s=0;s<2;s++){const L=Ls[f][s],e=YG_F[f][s];if(!L.length)continue;makeInstanced(ch,Math.random,e.geo,e.mat,e.tints,L,false,true,e);for(const p of L){const fv=e.vars[p.v];if(fv.col)addFloraSolids(ch,fv,p.m,p.x,p.y,p.z,null,false);}yield;}}
