// grove.js — the grove and the scale figure: two dev tools (v11.297; the person, 8 Dec 2026, LAND.md Decided 9). Nothing in the world reads either: no
// collision, no save, no far copy, no ledger, no random draw of the sim's (each its own mulberry). Drawn with MATBIG — no sway, no light through the plates, so a
// plate reads darker than the platewood's would — and cast into the world's shadow map (scene.js SHS_EXTRA).
// ---------- the grove ----------
// grove() in the console plants round the player, on land, the jointed trees and the fronds of the 8 Dec mockups (LAND.md Open 6 and 7): a trial to walk among
// before the wood and the brake are rebuilt from what is chosen in it. Facing as the camera does: ahead-left a stand of pagodas (a closed roof, a 40 m emergent
// in it, whorl herbs under it); ahead the candelabras as a grid of nine (left to right the trunk thicker, near to far fewer limbs, spread wider); ahead-right
// colonnades spaced wide over open ground, candelabras of every kind between; at the feet a plot of each frond (left the fan brake, middle the whorl herb, right
// the split ribbon). grove() again clears it. The builders are the game's kit (grow.js axis, bladeAt; parts.js part, merge, G), every colour absolute.
const GV_C={bark:[0.47,0.38,0.29],jbark:[0.50,0.45,0.35],jnode:[0.30,0.26,0.18],leaf:[0.30,0.36,0.15],dead:[0.47,0.35,0.22],root:[0.47,0.39,0.30],jroot:[0.50,0.45,0.35]}; // warmer than the platewood's own: MATBIG has none of the plates' light through (MATWD's thin)
// yaw turns +x toward -z (bladeAt's convention), el up from level
function gvDir(yaw,el){return V3(Math.cos(el)*Math.cos(yaw),Math.sin(el),-Math.cos(el)*Math.sin(yaw));}
function gvSeg(P,a,b,r0,r1,s,col){const v=b.clone().sub(a),L=v.length();if(L<1e-4)return;P.push(part(G.cyl(r1,r0,L*1.03,s,true),(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,col,{dir:v}));}
function gvRing(P,p,d,r,s,k){k=k||1.16;P.push(part(G.cyl(r*k,r*k,Math.max(0.04,r*0.5*(k/1.16)),s||6,true),p.x,p.y,p.z,GV_C.jnode,{dir:d}));} // a node: the jointed line's ring, k its swelling over the stem
function gvShade(c,k,rg){const j=1+(rg()-0.5)*0.08;return [c[0]*k*j,c[1]*k*j,c[2]*k*j];}
// a plate: a whorl's twigs flattened and webbed (the platewood's leaf, LAND.md) — a fan of `ribs` radiating over `span`, each rib in two segments drooping at
// the rim, the odd ribs `lob` shorter (the forks' lobes) and raised or lowered by `pleat` (a folded fan's pleats); both faces wound, so it is seen from below
function gvPlateGeo(R,span,ribs,droop,pleat,lob,rg){const M=[],T=[],O=[0,0,0],A=[];
  for(let i=0;i<ribs;i++){const a=-span/2+span*i/(ribs-1)+(rg()-0.5)*0.06,c=Math.cos(a),s=Math.sin(a),L=R*(0.88+rg()*0.24)*(i%2?lob:1),pl=(i%2?1:-1)*pleat*L;
    M.push([c*L*0.5,-droop*0.12*L+pl*0.5,-s*L*0.5]);T.push([c*L,-droop*0.45*L+pl,-s*L]);}
  const t=(p,q,r)=>{A.push(p[0],p[1],p[2],q[0],q[1],q[2],r[0],r[1],r[2]);A.push(r[0],r[1],r[2],q[0],q[1],q[2],p[0],p[1],p[2]);};
  for(let i=0;i<ribs-1;i++){t(O,M[i],M[i+1]);t(M[i],T[i],T[i+1]);t(M[i],T[i+1],M[i+1]);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));return g;}
function gvPlate(P,p,yaw,pitch,R,col,rg,o){o=o||{};P.push(part(gvPlateGeo(R,o.span||2.4,o.ribs||5,o.droop===undefined?0.5:o.droop,o.pleat||0.03,o.lob||0.8,rg),p.x,p.y,p.z,col,{r:[0,yaw,pitch],order:'YXZ'}));}
// a point along a trunk's nodes at t (0..1)
function gvAt(N,t){const f=t*(N.length-1),i=Math.min(N.length-2,Math.floor(f)),u=f-i;return {p:V3(lerp(N[i].x,N[i+1].x,u),lerp(N[i].y,N[i+1].y,u),lerp(N[i].z,N[i+1].z,u)),r:lerp(N[i].r,N[i+1].r,u)};}
// a trunk: grow.js axis, ribbed with a ring at every node (jointed) or round; its foot a swollen first joint (jointed) or a flare
function gvTrunk(P,H,r0,j,rg,o){o=o||{};const segs=o.segs||Math.max(3,Math.round(H/2.5));
  const N=axis(P,{segs:segs,len:H,r0:r0,r1:r0*(o.r1k||0.28),wander:j?0.022:0.035,lean:j?0.05:0.07,sides:j?6:7,rib:j,open:true,col:j?GV_C.jbark:GV_C.bark},rg);
  if(j)for(let k=1;k<N.length-1;k++)gvRing(P,N[k],N[k].d,N[k].r,6,o.ring);
  P.push(part(G.cyl(r0,r0*(j?1.35:1.8),Math.min(2,H*0.06),j?6:7,true),0,Math.min(1,H*0.03),0,j?GV_C.jbark:GV_C.bark));
  return N;}
// a limb: two segments, the second bent down by its weight; a spray of plates at the tip and a pair at the bend; jointed: a node at the bend
function gvLimb(P,p,yaw,L,el,r,droop,j,u,rg,o){o=o||{};const d1=gvDir(yaw,el),m=p.clone().add(d1.clone().multiplyScalar(L*0.55)),d2=gvDir(yaw+(rg()-0.5)*0.3,el-droop),e=m.clone().add(d2.clone().multiplyScalar(L*0.45));
  const col=j?GV_C.jbark:GV_C.bark;gvSeg(P,p,m,r,r*0.7,5,col);gvSeg(P,m,e,r*0.7,r*0.35,4,col);if(j)gvRing(P,m,d1,r*0.7,5);
  const R=o.R||(0.26*L+0.8),lc=gvShade(GV_C.leaf,0.84+0.24*u,rg),pt=(o.pitch||0)-0.08+(rg()-0.5)*0.12;
  const nf=o.fan||3;for(let k=0;k<nf;k++){const s=nf>1?k/(nf-1)*2-1:0;gvPlate(P,e,yaw+s*(nf>3?1.0:0.7)+(rg()-0.5)*0.2,pt+(s?-0.05:0.04),R*(s?0.85:1),lc,rg);}
  if(L>2.5)for(const s of [-1,1])gvPlate(P,m,yaw+s*(1.25+(rg()-0.5)*0.3),pt-0.04,R*0.7,gvShade(lc,0.95,rg),rg);
  return e;}
// the pagoda: one leader, tiers of limbs, the lower ones shed as the crown shades them (Hallé–Oldeman's tiered models). Jointed: the limbs in whorls at the
// trunk's nodes, the tiers alternating; smooth: a spiral, one at a time. A tropical crown (11.5°, the sun near overhead: Horn's monolayer, not a high
// latitude's cone): a clear bole, then shelves widening upward into a flat-topped parasol; reach(u) the limb's by its height in the crown
function gvPagodaB(rg,H,j){const P=[],r0=0.032*H,N=gvTrunk(P,H,r0,j,rg),t0=0.5;
  const reach=u=>H*(0.15+0.19*smooth(0,0.75,u))*(1-0.18*smooth(0.85,1,u)),elev=u=>lerp(0.5,0.18,u),dr=u=>lerp(0.35,0.2,u);
  if(j){let tier=0;const ph=rg()*TAU;
    for(let k=1;k<N.length;k++){const n=N[k];if(n.t<t0){if(n.t>0.25&&rg()<0.6){const y=rg()*TAU;gvSeg(P,V3(n.x,n.y,n.z),V3(n.x,n.y,n.z).add(gvDir(y,-0.2).multiplyScalar(0.5+rg()*0.6)),n.r*0.35,n.r*0.2,4,GV_C.dead);}continue;} // the shed limbs' stubs
      const u=(n.t-t0)/(1-t0),nb=5+(tier%2);
      for(let i=0;i<nb;i++)gvLimb(P,V3(n.x,n.y,n.z),ph+tier*0.63+(i/nb)*TAU+(rg()-0.5)*0.25,reach(u)*(0.85+rg()*0.3),elev(u),Math.max(0.05,n.r*0.45),dr(u),true,u,rg,{fan:5});
      tier++;}}
  else{const nb=Math.round((1-t0)*H*1.2);
    for(let i=0;i<nb;i++){const t=t0+(1-t0)*Math.min(1,(i+rg()*0.8)/nb),u=(t-t0)/(1-t0),A=gvAt(N,t);
      gvLimb(P,A.p,i*2.39996+(rg()-0.5)*0.3,reach(u)*(0.8+rg()*0.4),elev(u)+(rg()-0.5)*0.15,Math.max(0.05,A.r*0.45),dr(u),false,u,rg,{fan:5});}
    for(let i=0;i<4;i++){const A=gvAt(N,0.25+rg()*(t0-0.25));gvSeg(P,A.p,A.p.clone().add(gvDir(rg()*TAU,-0.15).multiplyScalar(0.4+rg()*0.5)),A.r*0.35,A.r*0.2,4,GV_C.dead);}}
  const top=N[N.length-1];for(let i=0;i<6;i++)gvPlate(P,V3(top.x,top.y,top.z),i/6*TAU+rg(),0.08,1.2+0.04*H,gvShade(GV_C.leaf,1.1,rg),rg); // the leader's own shelf
  return P;}
// the candelabra: each fork turns up into new leaders (sympodial forking; Leeuwenberg's model). o, its knobs (the grid's axes, GV_CAND): rk the trunk's
// radius over H, h0 the bole's share of H, n the leaders off the bole, el their rise from level [lo, hi] (rad), nf the branches at every later fork, a their
// angle off the parent, up their lift (each kept at least 10° over level: a fork turns to the light), lev the forks' levels, L1 the first's length over H,
// ring the node's swelling. A rosette of plates and one upright at every tip.
function gvPerp(d){const a=Math.abs(d.y)<0.9?V3(0,1,0):V3(1,0,0),u=a.clone().cross(d).normalize(),v=d.clone().cross(u).normalize();return [u,v];}
function gvFork(P,p,d,L,r,lev,j,R,rg,o){const b=p.clone().add(d.clone().multiplyScalar(L)),col=j?GV_C.jbark:GV_C.bark;
  if(j){const m=p.clone().add(d.clone().multiplyScalar(L*0.5));gvSeg(P,p,m,r,r*0.88,5,col);gvSeg(P,m,b,r*0.88*1.06,r*0.76,5,col);gvRing(P,b,d,r*0.78,5,o.ring);}
  else{const m=p.clone().add(d.clone().multiplyScalar(L*0.5).add(V3(0,L*0.06,0)));gvSeg(P,p,m,r,r*0.86,6,col);gvSeg(P,m,b,r*0.86,r*0.74,6,col);}
  if(lev===0){const n=j?6:7,ph=rg()*TAU,lc=gvShade(GV_C.leaf,1+(rg()-0.5)*0.1,rg);for(let i=0;i<n;i++)gvPlate(P,b,ph+i/n*TAU,-0.12+(rg()-0.5)*0.15,R*(0.85+rg()*0.3),lc,rg);gvPlate(P,b,rg()*TAU,1.1,R*0.6,gvShade(lc,1.1,rg),rg);return;}
  const n=o.nf,ph=rg()*TAU,[u,v]=gvPerp(d);
  for(let i=0;i<n;i++){const f=ph+i/n*TAU+(rg()-0.5)*0.4,s=o.a+(rg()-0.5)*0.15,c=d.clone().multiplyScalar(Math.cos(s)).add(u.clone().multiplyScalar(Math.cos(f)*Math.sin(s))).add(v.clone().multiplyScalar(Math.sin(f)*Math.sin(s)));c.y=Math.max(c.y+o.up,0.17);c.normalize();
    gvFork(P,b,c,L*(0.72+rg()*0.12),r*0.68,lev-1,j,R,rg,o);}}
function gvCandelabraB(rg,H,j,o){const P=[],r0=o.rk*H,N=gvTrunk(P,H*o.h0,r0,j,rg,{segs:j?3:2,r1k:0.8,ring:o.ring}),top=N[N.length-1],ph=rg()*TAU;
  for(let i=0;i<o.n;i++){const d=gvDir(ph+i/o.n*TAU+(rg()-0.5)*0.3,lerp(o.el[0],o.el[1],rg()));gvFork(P,V3(top.x,top.y,top.z),d,H*o.L1*(0.9+rg()*0.2),top.r*0.85,o.lev,j,o.R||(1.2+0.06*H),rg,o);}
  return P;}
// the grid's knobs (the person, 8 Dec: "very thick looking trunks and fewer limbs that move in directions that aren't just directly up"): three trunks by
// three spreads, the 8 Dec mockup's at [0][0]; gvCand(c, s) any point between, c and s 0..2
const GV_CAND={trunk:[{rk:0.05,ring:1.16,h0:0.42},{rk:0.075,ring:1.26,h0:0.38},{rk:0.1,ring:1.36,h0:0.34}],
  spread:[{n:4,el:[0.75,1.0],nf:3,a:0.5,up:0.12,L1:0.24},{n:3,el:[0.5,0.75],nf:3,a:0.65,up:0.06,L1:0.27},{n:3,el:[0.28,0.5],nf:2,a:0.8,up:0,L1:0.3}]};
function gvCand(c,s){const T=GV_CAND.trunk,S=GV_CAND.spread,i=Math.min(1,Math.floor(c)),u=c-i,k=Math.min(1,Math.floor(s)),w=s-k,A=S[k],B=S[k+1];
  return {rk:lerp(T[i].rk,T[i+1].rk,u),ring:lerp(T[i].ring,T[i+1].ring,u),h0:lerp(T[i].h0,T[i+1].h0,u),n:Math.round(lerp(A.n,B.n,w)),el:[lerp(A.el[0],B.el[0],w),lerp(A.el[1],B.el[1],w)],nf:Math.round(lerp(A.nf,B.nf,w)),a:lerp(A.a,B.a,w),up:lerp(A.up,B.up,w),L1:lerp(A.L1,B.L1,w),lev:2,R:0};}
// the colonnade: limbs out level, and from their nodes roots down that thicken into trunks — one seed a grove. Jointed: a root from every limb node (the jointed
// line roots at its nodes, as Earth's horsetails do), the oldest (nearest the trunk) thickest, a trunk of its own; under the outermost a young root still
// hanging. Smooth: from random nodes, fewer, wandering. Over every limb node a pair of upturned shoots (the crown's dome). gh(x, z): the ground under a point
// of the tree's own frame, over its base
function gvColonnadeB(rg,H,j,gh,o){o=o||{};const P=[],r0=0.05*H,N=gvTrunk(P,H,r0,j,rg),spread=H*(o.spread||1),col=j?GV_C.jbark:GV_C.bark,rc=j?GV_C.jroot:GV_C.root;
  let tk=0;
  for(const [tt,sk] of [[0.46,0.62],[0.62,0.46]]){const nb=j?5:7,ph=rg()*TAU+tk*0.6,kn=Math.round(tt*(N.length-1));
    for(let i=0;i<nb;i++){const A=j?{p:V3(N[kn].x,N[kn].y,N[kn].z),r:N[kn].r}:gvAt(N,tt+(rg()-0.5)*0.1),yaw=j?ph+i/nb*TAU+(rg()-0.5)*0.2:ph+i*2.39996+(rg()-0.5)*0.4,
        Ls=spread*sk*(0.85+rg()*0.3),segs=4,rr=Math.max(0.12,A.r*0.62);let p=A.p,el=0.16;
      for(let s=0;s<segs;s++){const d=gvDir(yaw+(rg()-0.5)*(j?0.12:0.35),el),q=p.clone().add(d.clone().multiplyScalar(Ls/segs)),r=rr*(1-0.55*s/segs);gvSeg(P,p,q,r,r*0.86,6,col);el-=0.07;if(j)gvRing(P,q,d,r*0.86,6);
        const u=(s+1)/segs;
        for(let c=0;c<2;c++)gvLimb(P,q,yaw+(c?1:-1)*(0.6+rg()*0.6),H*(0.13+0.05*rg()),0.75+rg()*0.3,r*0.45,0.55,j,0.6+0.4*u,rg,{fan:4,R:1.2+0.04*H});
        if(j||rg()<0.55){const g=gh(q.x,q.z),full=s<segs-1,age=1-s/segs,R=(full?0.07+0.30*age*age*(tk?0.55:1):0.035)*(H/20),drop=full?q.y-g+0.3:(q.y-g)*(0.35+rg()*0.35);
          let a=q.clone();for(let k=1;k<=4;k++){const w=j?0.15:0.9,b=V3(q.x+(rg()-0.5)*w*k/4,q.y-drop*k/4,q.z+(rg()-0.5)*w*k/4);gvSeg(P,a,b,R*(0.55+0.45*(k-1)/4),R*(0.55+0.45*k/4),j?6:5,rc);if(j&&k<4&&R>0.08)gvRing(P,b,V3(0,-1,0),R*(0.55+0.45*k/4),6);a=b;}
          if(full&&R>0.14)P.push(part(G.cyl(R,R*1.7,0.9,6,true),a.x,g+0.35,a.z,rc));}
        p=q;}}
    tk++;}
  const top=N[N.length-1];for(let i=0;i<7;i++)gvLimb(P,V3(top.x,top.y,top.z),i/7*TAU+rg(),H*0.2,0.35,top.r*0.6,0.3,j,1,rg,{fan:5,R:1.4+0.05*H});
  return P;}
// ---------- the fronds (LAND.md Open 6: less Earth's fern) ----------
// the fan brake: the fronds line's blade as a forked fan, webbed between its forks, unfolding pleated (not uncoiling: no fiddlehead), a young one still folded
function gvFanB(rg,S){const P=[],n=7+Math.floor(rg()*5),young=[0.47,0.56,0.2],old=[0.34,0.44,0.17];
  for(let i=0;i<n;i++){const yaw=i/n*TAU+(rg()-0.5)*0.5,el=lerp(0.85,1.3,rg()),L=(0.35+rg()*0.45)*S,a=V3(0,0.02,0),b=a.clone().add(gvDir(yaw,el).multiplyScalar(L));
    gvSeg(P,a,b,0.018*S,0.012*S,3,gvShade(old,0.9,rg));
    if(i%5===0)gvPlate(P,b,yaw,1.25,0.32*S,young,rg,{span:0.55,ribs:5,droop:0.05,pleat:0.09,lob:0.9});
    else gvPlate(P,b,yaw,lerp(0.25,0.75,rg()),(0.32+rg()*0.25)*S,rg()<0.12?GV_C.dead:gvShade(old,0.9+rg()*0.3,rg),rg,{span:2.3,ribs:9,droop:0.35,pleat:0.07,lob:0.7});}
  return P;}
// the whorl herb: the jointed line's own at herb size — a few jointed stalks, at the top nodes a whorl of small plates (the tree's leaf, small)
function gvWhorlB(rg,S){const P=[],n=3+Math.floor(rg()*4),young=[0.44,0.52,0.19],old=[0.33,0.42,0.17];
  for(let i=0;i<n;i++){const a=rg()*TAU,d=rg()*0.18*S,H=(0.6+rg()*0.7)*S,N=axis(P,{x:Math.cos(a)*d,z:Math.sin(a)*d,segs:4,len:H,r0:0.022*S,r1:0.012*S,wander:0.12,lean:0.35,sides:4,rib:true,open:true,col:[0.42,0.47,0.27]},rg);
    for(let k=2;k<N.length;k++){const q=N[k],last=k===N.length-1,m=last?7:5,R=(0.12+0.05*(N.length-k))*S*(0.85+rg()*0.3),c=last?young:gvShade(old,0.9+rg()*0.2,rg),ph=rg()*TAU;
      for(let w=0;w<m;w++)gvPlate(P,V3(q.x,q.y,q.z),ph+w/m*TAU,last?0.35:-0.15,R,c,rg,{span:1.6,ribs:5,droop:0.4,pleat:0.02,lob:0.85});}}
  return P;}
// the split ribbon: straps that fork twice as they grow (the dichotomy of the first land plants, kept), curling outward
function gvRibbonB(rg,S){const P=[],n=6+Math.floor(rg()*4),c1=[0.40,0.50,0.18],c2=[0.33,0.43,0.17];
  const fork=(x,y,z,yaw,a0,len,w,lev,col)=>{const e=bladeAt(P,x,y,z,len,w,yaw,0.35,2,col,a0);if(lev===0)return;for(const s of [-1,1])fork(e.x,e.y,e.z,yaw+s*(0.35+rg()*0.2),a0-0.45,len*(0.75+rg()*0.15),w*0.78,lev-1,col);};
  for(let i=0;i<n;i++){const yaw=i/n*TAU+(rg()-0.5)*0.4;fork(0,0.02,0,yaw,1.15+rg()*0.25,(0.28+rg()*0.15)*S,0.07*S,2,rg()<0.15?GV_C.dead:gvShade(rg()<0.5?c1:c2,0.9+rg()*0.2,rg));}
  return P;}
// ---------- planting ----------
const GROVE={meshes:/** @type {import('three').Mesh[]} */([]),tris:0};
// a plant's parts moved to (x, z) on the ground, turned by yaw, into the list L, in the grove's frame (its origin X0, Z0 at sea level); false where it cannot stand
function gvSpot(x,z,minH,maxSl){const h=sampleH(x,z);if(h<minH)return false;const sl=Math.hypot(sampleH(x+2,z)-sampleH(x-2,z),sampleH(x,z+2)-sampleH(x,z-2))/4;return sl<=maxSl;}
function gvPut(L,P,x,z,yaw,X0,Z0,dy){const M=new THREE.Matrix4().compose(V3(x-X0,sampleH(x,z)+dy,z-Z0),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,yaw,0)),V3(1,1,1));for(const p of P){if(p.m)p.m.premultiply(M);L.push(p);}}
// the list merged into meshes of at most 3,000 parts each (a merge's arrays stay small), each cast into the world's shadow map
function gvMerge(L,X0,Z0){for(let i=0;i<L.length;i+=3000){const g=merge(L.slice(i,i+3000));g.computeBoundingSphere();const m=new THREE.Mesh(g,MATBIG);m.position.set(X0,0,Z0);m.updateMatrixWorld(true);shadowCaster(m,MATBIG);
    scene.add(m);SHS_EXTRA.push(m);GROVE.meshes.push(m);GROVE.tris+=g.attributes.position.count/3;}}
function gvClear(){for(const m of GROVE.meshes){scene.remove(m);const k=SHS_EXTRA.indexOf(m);if(k>=0)SHS_EXTRA.splice(k,1);m.geometry.dispose();}GROVE.meshes.length=0;GROVE.tris=0;shsDirty=true;}
window.grove=function(){if(mode!=='play'||!player.clade)return 'start a game first';if(GROVE.meshes.length){gvClear();return 'the grove cleared';}
  const t0=performance.now(),p=player.pos,X0=p.x,Z0=p.z,f=V3();camera.getWorldDirection(f);f.y=0;if(f.lengthSq()<1e-6)f.set(0,0,1);f.normalize();
  const rg=mulberry(0x9e0e),gt=gvTp,at=(a,b)=>[X0+f.x*a-f.z*b,Z0+f.z*a+f.x*b]; // a metres ahead, b to the right
  let seed=0x6a09;const tr=()=>mulberry(seed+=7919),cnt={pagoda:0,candelabra:0,colonnade:0,fronds:0};
  const disc=(c,R,n,gap,minH,maxSl)=>{const out=[];for(let k=0;k<n*12&&out.length<n;k++){const a=rg()*TAU,d=R*Math.sqrt(rg()),x=c[0]+Math.cos(a)*d,z=c[1]+Math.sin(a)*d;
    if(!gvSpot(x,z,minH,maxSl))continue;if(gap&&out.some(q=>(q[0]-x)*(q[0]-x)+(q[1]-z)*(q[1]-z)<gap*gap))continue;out.push([x,z]);}return out;};
  const FB=[gvFanB,gvWhorlB,gvRibbonB],fronds=(L,c,R,nf,nw,nr)=>{const N=[nf,nw,nr];for(let b=0;b<3;b++)for(const q of disc(c,R,N[b],0,0.5,1.2)){gvPut(L,FB[b](tr(),0.8+rg()*0.45),q[0],q[1],rg()*TAU,X0,Z0,-0.03);cnt.fronds++;}};
  // ahead-left: the stand, a closed roof of pagodas 13–22 m, one 40 m emergent at its heart, whorl herbs and fan brakes under it
  const SC=at(130,-120),SL=[];gvPut(SL,gvPagodaB(tr(),40,true),SC[0],SC[1],rg()*TAU,X0,Z0,-0.2);cnt.pagoda++;
  for(const q of disc(SC,62,42,9,1,1)){if(Math.hypot(q[0]-SC[0],q[1]-SC[1])<8)continue;gvPut(SL,gvPagodaB(tr(),13+rg()*9,true),q[0],q[1],rg()*TAU,X0,Z0,-0.2);cnt.pagoda++;}
  fronds(SL,SC,60,15,35,0);gvMerge(SL,X0,Z0);
  // ahead: the candelabras, three by three, 16 m: left to right the trunk thicker, near to far fewer limbs and wider (GV_CAND)
  const CL=[];for(let s=0;s<3;s++)for(let c=0;c<3;c++){const q=at(55+s*30,(c-1)*30);if(!gvSpot(q[0],q[1],1,1.2))continue;gvPut(CL,gvCandelabraB(tr(),16,true,gvCand(c,s)),q[0],q[1],rg()*TAU,X0,Z0,-0.2);cnt.candelabra++;}
  gvMerge(CL,X0,Z0);
  // ahead-right: the colonnades spaced wide over open ground (one a giant, spread 1.6), candelabras of every kind between, the ground's own fronds
  const VC=at(150,130),VL=[];let gi=0;
  for(const q of disc(VC,110,4,70,1,0.8)){const H=gi?18+rg()*5:24,x=q[0],z=q[1],yaw=rg()*TAU,cy=Math.cos(yaw),sy=Math.sin(yaw),b=sampleH(x,z);
    gvPut(VL,gvColonnadeB(tr(),H,true,(lx,lz)=>sampleH(x+lx*cy+lz*sy,z-lx*sy+lz*cy)-b,{spread:gi?1:1.6}),x,z,yaw,X0,Z0,-0.2);gi++;cnt.colonnade++;}
  for(const q of disc(VC,130,7,40,1,1)){gvPut(VL,gvCandelabraB(tr(),10+rg()*12,true,gvCand(rg()*2,rg()*2)),q[0],q[1],rg()*TAU,X0,Z0,-0.2);cnt.candelabra++;}
  fronds(VL,VC,125,30,12,70);gvMerge(VL,X0,Z0);
  // at the feet: a plot of each frond, 14 m ahead
  const FL=[];for(let b=0;b<3;b++)for(const q of disc(at(14,(b-1)*8),3.5,[9,9,14][b],0,0.3,1.5)){gvPut(FL,FB[b](tr(),0.8+rg()*0.45),q[0],q[1],rg()*TAU,X0,Z0,-0.03);cnt.fronds++;}
  gvMerge(FL,X0,Z0);shsDirty=true;
  return 'the grove: '+cnt.pagoda+' pagodas (ahead-left), '+cnt.candelabra+' candelabras (ahead, and ahead-right among '+cnt.colonnade+' colonnades), '+cnt.fronds+' fronds (at your feet: fan brake, whorl herb, split ribbon) — '+
    Math.round(GROVE.tris/1000)+'k triangles in '+GROVE.meshes.length+' meshes, '+Math.round(performance.now()-t0)+' ms. To go among them: the stand '+gt(SC,0)+', the candelabras '+gt(at(70,0),0)+
    ', the colonnades '+gt(VC,0)+', over the stand '+gt(SC,-70)+' and hover(). grove() again clears it';};
function gvTp(c,a){return 'tp('+Math.round(c[0])+','+Math.round(c[1])+','+(a<0?-a:3)+')';} // a console line to a place of the grove: 3 m over the ground, or −a m
// ---------- the scale figure (the person, 8 Dec 2026: "a human at scale … if you hit H, it would spawn a human shape next to you … just for me for fun") ----------
// A 1.75 m person, standing, arms down, facing the camera: beside the player (on the ground when the body is near it, else at the body's height, as a diver
// would be), or beside the body in the lab and the creator. H again takes it away. Low-poly as everything is: 0.2 m per box, a six-sided head.
const HUMAN={m:/** @type {import('three').Mesh|null} */(null)};
function humanB(){const P=[],sk=[0.80,0.62,0.50],sh=[0.62,0.36,0.24],tr=[0.24,0.27,0.34],hr=[0.20,0.15,0.10],bt=[0.16,0.14,0.12];
  for(const s of [-1,1]){P.push(part(G.box(0.11,0.07,0.26),s*0.1,0.035,0.04,bt),part(G.cyl(0.075,0.055,0.84,6),s*0.1,0.48,0,tr), // a shoe, a leg
    part(G.cyl(0.05,0.045,0.33,6),s*0.235,1.31,0,sh,{r:[0,0,s*0.08]}),part(G.cyl(0.042,0.036,0.29,6),s*0.25,1.0,0.01,sk),part(G.sph(0.045,5,4),s*0.25,0.82,0.015,sk));} // the arm: upper, fore, the hand
  P.push(part(G.box(0.34,0.16,0.2),0,0.92,0,tr),part(G.box(0.4,0.5,0.22),0,1.24,0,sh),part(G.cyl(0.05,0.055,0.1,6),0,1.52,0,sk), // the hips, the chest, the neck
    part(G.sph(0.105,6,5),0,1.63,0.005,sk,{s:[1,1.14,1]}),part(G.sph(0.11,6,4),0,1.645,-0.012,hr,{s:[1,0.95,1]})); // the head, its hair
  return merge(P);}
function humanToggle(){if(HUMAN.m){scene.remove(HUMAN.m);const k=SHS_EXTRA.indexOf(HUMAN.m);if(k>=0)SHS_EXTRA.splice(k,1);HUMAN.m.geometry.dispose();HUMAN.m=null;shsDirty=true;return;}
  let o=null,R=1;if(mode==='lab'&&lab.b){o=lab.o;R=lab.radius;}else if(mode==='play'&&player.g&&!player.dead){o=player.pos;R=zooRadius(player.g);}if(!o)return;
  const r=V3().setFromMatrixColumn(camera.matrixWorld,0);r.y=0;if(r.lengthSq()<1e-6)r.set(1,0,0);r.normalize();
  const x=o.x+r.x*(R+0.8),z=o.z+r.z*(R+0.8),g=groundAt(x,z),y=o.y-R-g<2.5?g:Math.max(g,o.y-0.9); // on the ground near the body's underside, else its middle at the body's
  const m=new THREE.Mesh(humanB(),MATBIG);m.position.set(x,y,z);m.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z);m.updateMatrixWorld(true);shadowCaster(m,MATBIG);
  scene.add(m);SHS_EXTRA.push(m);HUMAN.m=m;shsDirty=true;}
