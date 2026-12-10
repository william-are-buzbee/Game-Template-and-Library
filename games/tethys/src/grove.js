// grove.js — the grove, the strata and the scale figure: dev tools (v11.297; the person, 8 Dec 2026, LAND.md Decided 9; the strata v11.301). Nothing in the world reads any of them: no
// collision, no save, no far copy, no ledger, no random draw of the sim's (each its own mulberry). Drawn with MATBIG — no sway, no light through the plates, so a
// plate reads darker than the platewood's would — and cast into the world's shadow map (scene.js SHS_EXTRA).
// ---------- the grove ----------
// grove() in the console plants round the player, on land, the jointed trees and the fronds of the 8 Dec mockups (LAND.md Open 6 and 7): a trial to walk among
// before the wood and the brake are rebuilt from what is chosen in it. Facing as the camera does: ahead-left a stand of pagodas (a closed roof, a 40 m emergent
// in it, whorl herbs under it); ahead the candelabras as a grid of nine (left to right the trunk thicker, near to far fewer limbs, spread wider); ahead-right
// colonnades spaced wide over open ground, candelabras of every kind between; at the feet a plot of each frond (left the fan brake, middle the whorl herb, right
// the split ribbon). grove() again clears it. The builders are the game's kit (grow.js axis, bladeAt; parts.js part, merge, G), every colour absolute.
const GV_C={bark:[0.47,0.38,0.29],jbark:[0.50,0.45,0.35],jnode:[0.30,0.26,0.18],leaf:[0.30,0.36,0.15],dead:[0.47,0.35,0.22],root:[0.47,0.39,0.30],jroot:[0.50,0.45,0.35]}; // warmer than the platewood's own: MATBIG has none of the plates' light through (MATWD's thin)
function gvRing(P,p,d,r,s,k){k=k||1.16;P.push(part(G.cyl(r*k,r*k,Math.max(0.04,r*0.5*(k/1.16)),s||6,true),p.x,p.y,p.z,GV_C.jnode,{dir:d}));} // a node: the jointed line's ring, k its swelling over the stem
function gvShade(c,k,rg){const j=1+(rg()-0.5)*0.08;return [c[0]*k*j,c[1]*k*j,c[2]*k*j];}
// a plate: a whorl's twigs flattened and webbed (the platewood's leaf, LAND.md) — a fan of `ribs` radiating over `span`, each rib in two segments drooping at
// the rim, the odd ribs `lob` shorter (the forks' lobes) and raised or lowered by `pleat` (a folded fan's pleats); both faces wound, so it is seen from below
function gvPlate(P,p,yaw,pitch,R,col,rg,o){plateAt(P,p,yaw,pitch,R,col,rg,Object.assign({mid:true,two:true},o));} // grow.js plateAt, bent at the middle and both faces wound (MATBIG draws one)
// a trunk: grow.js axis, ribbed with a ring at every node (jointed) or round; its foot a swollen first joint (jointed) or a flare
function gvTrunk(P,H,r0,j,rg,o){o=o||{};const segs=o.segs||Math.max(3,Math.round(H/2.5));
  const N=axis(P,{segs:segs,len:H,r0:r0,r1:r0*(o.r1k||0.28),wander:j?0.022:0.035,lean:j?0.05:0.07,sides:j?6:7,rib:j,open:true,col:j?GV_C.jbark:GV_C.bark},rg);
  if(j)for(let k=1;k<N.length-1;k++)gvRing(P,N[k],N[k].d,N[k].r,6,o.ring);
  P.push(part(G.cyl(r0,r0*(j?1.35:1.8),Math.min(2,H*0.06),j?6:7,true),0,Math.min(1,H*0.03),0,j?GV_C.jbark:GV_C.bark));
  return N;}
// a limb: two segments, the second bent down by its weight; a spray of plates at the tip and a pair at the bend; jointed: a node at the bend
function gvLimb(P,p,yaw,L,el,r,droop,j,u,rg,o){o=o||{};const d1=jDir(yaw,el),m=p.clone().add(d1.clone().multiplyScalar(L*0.55)),d2=jDir(yaw+(rg()-0.5)*0.3,el-droop),e=m.clone().add(d2.clone().multiplyScalar(L*0.45));
  const col=j?GV_C.jbark:GV_C.bark;jSeg(P,p,m,r,r*0.7,5,col);jSeg(P,m,e,r*0.7,r*0.35,4,col);if(j)gvRing(P,m,d1,r*0.7,5);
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
    for(let k=1;k<N.length;k++){const n=N[k];if(n.t<t0){if(n.t>0.25&&rg()<0.6){const y=rg()*TAU;jSeg(P,V3(n.x,n.y,n.z),V3(n.x,n.y,n.z).add(jDir(y,-0.2).multiplyScalar(0.5+rg()*0.6)),n.r*0.35,n.r*0.2,4,GV_C.dead);}continue;} // the shed limbs' stubs
      const u=(n.t-t0)/(1-t0),nb=5+(tier%2);
      for(let i=0;i<nb;i++)gvLimb(P,V3(n.x,n.y,n.z),ph+tier*0.63+(i/nb)*TAU+(rg()-0.5)*0.25,reach(u)*(0.85+rg()*0.3),elev(u),Math.max(0.05,n.r*0.45),dr(u),true,u,rg,{fan:5});
      tier++;}}
  else{const nb=Math.round((1-t0)*H*1.2);
    for(let i=0;i<nb;i++){const t=t0+(1-t0)*Math.min(1,(i+rg()*0.8)/nb),u=(t-t0)/(1-t0),A=jAt(N,t);
      gvLimb(P,A.p,i*2.39996+(rg()-0.5)*0.3,reach(u)*(0.8+rg()*0.4),elev(u)+(rg()-0.5)*0.15,Math.max(0.05,A.r*0.45),dr(u),false,u,rg,{fan:5});}
    for(let i=0;i<4;i++){const A=jAt(N,0.25+rg()*(t0-0.25));jSeg(P,A.p,A.p.clone().add(jDir(rg()*TAU,-0.15).multiplyScalar(0.4+rg()*0.5)),A.r*0.35,A.r*0.2,4,GV_C.dead);}}
  const top=N[N.length-1];for(let i=0;i<6;i++)gvPlate(P,V3(top.x,top.y,top.z),i/6*TAU+rg(),0.08,1.2+0.04*H,gvShade(GV_C.leaf,1.1,rg),rg); // the leader's own shelf
  return P;}
// the candelabra: each fork turns up into new leaders (sympodial forking; Leeuwenberg's model). o, its knobs (the grid's axes, GV_CAND): rk the trunk's
// radius over H, h0 the bole's share of H, n the leaders off the bole, el their rise from level [lo, hi] (rad), nf the branches at every later fork, a their
// angle off the parent, up their lift (each kept at least 10° over level: a fork turns to the light), lev the forks' levels, L1 the first's length over H,
// ring the node's swelling. A rosette of plates and one upright at every tip.
function gvFork(P,p,d,L,r,lev,j,R,rg,o){const b=p.clone().add(d.clone().multiplyScalar(L)),col=j?GV_C.jbark:GV_C.bark;
  if(j){const m=p.clone().add(d.clone().multiplyScalar(L*0.5));jSeg(P,p,m,r,r*0.88,5,col);jSeg(P,m,b,r*0.88*1.06,r*0.76,5,col);gvRing(P,b,d,r*0.78,5,o.ring);}
  else{const m=p.clone().add(d.clone().multiplyScalar(L*0.5).add(V3(0,L*0.06,0)));jSeg(P,p,m,r,r*0.86,6,col);jSeg(P,m,b,r*0.86,r*0.74,6,col);}
  if(lev===0){const n=j?6:7,ph=rg()*TAU,lc=gvShade(GV_C.leaf,1+(rg()-0.5)*0.1,rg);for(let i=0;i<n;i++)gvPlate(P,b,ph+i/n*TAU,-0.12+(rg()-0.5)*0.15,R*(0.85+rg()*0.3),lc,rg);gvPlate(P,b,rg()*TAU,1.1,R*0.6,gvShade(lc,1.1,rg),rg);return;}
  const n=o.nf,ph=rg()*TAU,[u,v]=jPerp(d);
  for(let i=0;i<n;i++){const f=ph+i/n*TAU+(rg()-0.5)*0.4,s=o.a+(rg()-0.5)*0.15,c=d.clone().multiplyScalar(Math.cos(s)).add(u.clone().multiplyScalar(Math.cos(f)*Math.sin(s))).add(v.clone().multiplyScalar(Math.sin(f)*Math.sin(s)));c.y=Math.max(c.y+o.up,0.17);c.normalize();
    gvFork(P,b,c,L*(0.72+rg()*0.12),r*0.68,lev-1,j,R,rg,o);}}
function gvCandelabraB(rg,H,j,o){const P=[],r0=o.rk*H,N=gvTrunk(P,H*o.h0,r0,j,rg,{segs:j?3:2,r1k:0.8,ring:o.ring}),top=N[N.length-1],ph=rg()*TAU;
  for(let i=0;i<o.n;i++){const d=jDir(ph+i/o.n*TAU+(rg()-0.5)*0.3,lerp(o.el[0],o.el[1],rg()));gvFork(P,V3(top.x,top.y,top.z),d,H*o.L1*(0.9+rg()*0.2),top.r*0.85,o.lev,j,o.R||(1.2+0.06*H),rg,o);}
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
    for(let i=0;i<nb;i++){const A=j?{p:V3(N[kn].x,N[kn].y,N[kn].z),r:N[kn].r}:jAt(N,tt+(rg()-0.5)*0.1),yaw=j?ph+i/nb*TAU+(rg()-0.5)*0.2:ph+i*2.39996+(rg()-0.5)*0.4,
        Ls=spread*sk*(0.85+rg()*0.3),segs=4,rr=Math.max(0.12,A.r*0.62);let p=A.p,el=0.16;
      for(let s=0;s<segs;s++){const d=jDir(yaw+(rg()-0.5)*(j?0.12:0.35),el),q=p.clone().add(d.clone().multiplyScalar(Ls/segs)),r=rr*(1-0.55*s/segs);jSeg(P,p,q,r,r*0.86,6,col);el-=0.07;if(j)gvRing(P,q,d,r*0.86,6);
        const u=(s+1)/segs;
        for(let c=0;c<2;c++)gvLimb(P,q,yaw+(c?1:-1)*(0.6+rg()*0.6),H*(0.13+0.05*rg()),0.75+rg()*0.3,r*0.45,0.55,j,0.6+0.4*u,rg,{fan:4,R:1.2+0.04*H});
        if(j||rg()<0.55){const g=gh(q.x,q.z),full=s<segs-1,age=1-s/segs,R=(full?0.07+0.30*age*age*(tk?0.55:1):0.035)*(H/20),drop=full?q.y-g+0.3:(q.y-g)*(0.35+rg()*0.35);
          let a=q.clone();for(let k=1;k<=4;k++){const w=j?0.15:0.9,b=V3(q.x+(rg()-0.5)*w*k/4,q.y-drop*k/4,q.z+(rg()-0.5)*w*k/4);jSeg(P,a,b,R*(0.55+0.45*(k-1)/4),R*(0.55+0.45*k/4),j?6:5,rc);if(j&&k<4&&R>0.08)gvRing(P,b,V3(0,-1,0),R*(0.55+0.45*k/4),6);a=b;}
          if(full&&R>0.14)P.push(part(G.cyl(R,R*1.7,0.9,6,true),a.x,g+0.35,a.z,rc));}
        p=q;}}
    tk++;}
  const top=N[N.length-1];for(let i=0;i<7;i++)gvLimb(P,V3(top.x,top.y,top.z),i/7*TAU+rg(),H*0.2,0.35,top.r*0.6,0.3,j,1,rg,{fan:5,R:1.4+0.05*H});
  return P;}
// ---------- the fronds (LAND.md Open 6: less Earth's fern) ----------
// the fan brake: the fronds line's blade as a forked fan, webbed between its forks, unfolding pleated (not uncoiling: no fiddlehead), a young one still folded
function gvFanB(rg,S){const P=[],n=7+Math.floor(rg()*5),young=[0.47,0.56,0.2],old=[0.34,0.44,0.17];
  for(let i=0;i<n;i++){const yaw=i/n*TAU+(rg()-0.5)*0.5,el=lerp(0.85,1.3,rg()),L=(0.35+rg()*0.45)*S,a=V3(0,0.02,0),b=a.clone().add(jDir(yaw,el).multiplyScalar(L));
    jSeg(P,a,b,0.018*S,0.012*S,3,gvShade(old,0.9,rg));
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
// the list merged into meshes of at most 3,000 parts each (a merge's arrays stay small), each cast into the world's shadow map; K the trial's own (GROVE, or STRATA)
function gvMerge(L,X0,Z0,K){K=K||GROVE;for(let i=0;i<L.length;i+=3000){const g=merge(L.slice(i,i+3000));g.computeBoundingSphere();const m=new THREE.Mesh(g,MATBIG);m.position.set(X0,0,Z0);m.updateMatrixWorld(true);shadowCaster(m,MATBIG);
    scene.add(m);SHS_EXTRA.push(m);K.meshes.push(m);K.tris+=g.attributes.position.count/3;}}
function gvClear(K){K=K||GROVE;for(const m of K.meshes){scene.remove(m);const k=SHS_EXTRA.indexOf(m);if(k>=0)SHS_EXTRA.splice(k,1);m.geometry.dispose();}K.meshes.length=0;K.tris=0;shsDirty=true;}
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
// ---------- the wet forest's strata (v11.301; LAND.md "The wet forest's strata") ----------
// strata() in the console plants under the real wet forest round the player the candidates for the strata beneath its roof (LAND.md build order 3): a
// trial, as the grove was, nothing in the world changed. The coats and the climbers go on the real trees: each pagoda of the pool near the player rebuilt
// from its variant's own seed (grow.js species), so a coat lies on that tree's limbs and a climber on its trunk; everything else stands clear of the trunks.
const ST_C={mantle:[0.27,0.20,0.14],stub:[0.38,0.29,0.19],stalk:[0.34,0.38,0.18],fanY:[0.47,0.56,0.2],fan:[0.33,0.44,0.17],fanD:[0.45,0.34,0.21],
  stem:[0.56,0.48,0.38],scar:[0.34,0.28,0.22],rleaf:[0.20,0.32,0.13],rleafO:[0.37,0.40,0.16],pollen:[0.62,0.53,0.29],cone:[0.42,0.37,0.21],seed:[0.31,0.25,0.15],
  jstem:[0.42,0.47,0.27],jnode:[0.28,0.26,0.17],jleaf:[0.36,0.47,0.17],rstem:[0.38,0.33,0.20],
  mat:[0.29,0.34,0.14],matB:[0.37,0.33,0.16],matT:[0.40,0.43,0.19],beard:[0.50,0.49,0.33],litter:[0.30,0.22,0.14],
  pale:[0.68,0.65,0.57],paleD:[0.54,0.53,0.49],sickle:[0.42,0.48,0.29],sickleY:[0.52,0.52,0.31],wcone:[0.46,0.40,0.31]}; // absolute, as GV_C (MATBIG)
// a cone (LANDLIFE, the ladder): a shoot's scale-leaves packed tight round its axis, here n rings each narrower at its top than its foot, so each
// laps the next as scales do; from p along d, L long, R at its widest; a plain colour, its rings a shade apart (the scales' edges)
function gvCone(P,p,d,L,R,col,rg){const n=clamp(Math.round(L/R*2.2),4,7);for(let k=0;k<n;k++){const t=(k+0.5)/n,r=R*Math.sin(Math.PI*lerp(0.14,0.9,t)),q=p.clone().add(d.clone().multiplyScalar(L*t));
  P.push(part(G.cyl(r*0.72,r,L/n*1.2,5,true),q.x,q.y,q.z,gvShade(col,k%2?0.88:1,rg),{dir:d}));}
  const e=p.clone().add(d.clone().multiplyScalar(L*1.02));P.push(part(G.cone(R*0.35,L*0.12,5),e.x,e.y,e.z,gvShade(col,0.9,rg),{dir:d}));}
// a strip with both faces wound (MATBIG draws one): C its centreline, W each point's half-width, in the plant's frame
function gvStrip(P,C,W,col){const A=[],q=(a,b,c)=>{A.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,c.x,c.y,c.z,b.x,b.y,b.z,a.x,a.y,a.z);};
  for(let i=0;i<C.length-1;i++){const a=C[i].clone().sub(W[i]),b=C[i].clone().add(W[i]),c=C[i+1].clone().sub(W[i+1]),d=C[i+1].clone().add(W[i+1]);q(a,b,d);q(a,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));P.push(part(g,0,0,0,col));}
// a leaf from p, turned yaw, leaving a0 above level and bending down by droop over its length L; w its half-width at its widest (0.4 of the way), pointed.
// edge: turned on its edge, its face to the side (a leaf hung edge-on to the sun); else flat, its face to the sky. Where it ends
function gvLeaf(P,p,yaw,a0,droop,L,w,col,segs,edge){segs=segs||4;const C=[],W=[],cy=Math.cos(yaw),sy=Math.sin(yaw);let x=0,y=0,a=a0;
  for(let k=0;k<=segs;k++){const t=k/segs,ww=w*(t<0.4?lerp(0.35,1,t/0.4):Math.sqrt(Math.max(0,(1-t)/0.6)));C.push(V3(p.x+cy*x,p.y+y,p.z-sy*x));
    W.push(edge?V3(-Math.sin(a)*cy,Math.cos(a),Math.sin(a)*sy).multiplyScalar(ww):V3(sy,0,cy).multiplyScalar(ww));x+=Math.cos(a)*L/segs;y+=Math.sin(a)*L/segs;a-=droop/segs;}
  gvStrip(P,C,W,col);return C[segs];}
// the trunked fan (the fronds line, a spore plant: no cambium, so no wood to thicken a stem with — it stands on one stem sheathed in a mantle of its own
// roots, thickest at the foot, and holds a shuttlecock of the line's fans at the top, last year's hung dead below as a skirt; Earth's tree ferns and its
// palms, the same answer twice). Its fans are the fan brake's grown big, and a blade that big splits at the rim between its ribs (lob, the short ribs, half
// the long) as a big leaf does in wind. fork: 0 one stem; 1 forked once, 2 twice — by dichotomy, as the fan's own ribs fork (Earth's first trees, the
// lycopsids, forked so): each fork a stem of its own, never a lever, so a plant with no wood can branch at all
function gvTreeFanB(rg,H,fork){const P=[],S=0.75+0.07*H,hf=fork?H*lerp(0.5,0.62,rg()):H,lens=fork===2?[hf,(H-hf)*0.6,(H-hf)*0.55]:fork===1?[hf,(H-hf)*1.05]:[H];
  const crown=(T,n)=>{const ph=rg()*TAU;
    for(let i=0;i<n;i++){const young=i<2,yaw=ph+i*2.39996+(rg()-0.5)*0.3,el=young?1.4:lerp(0.5,1.05,rg()),L=S*(young?0.9:1.4+rg()*0.6),m=T.clone().add(jDir(yaw,el).multiplyScalar(L*0.5)),e=m.clone().add(jDir(yaw,el-(young?0.05:0.45)).multiplyScalar(L*0.5));
      jSeg(P,T,m,0.035*S,0.026*S,3,ST_C.stalk);jSeg(P,m,e,0.026*S,0.016*S,3,ST_C.stalk);
      if(young)gvPlate(P,e,yaw,1.3,0.45*S,ST_C.fanY,rg,{span:0.5,ribs:7,droop:0.04,pleat:0.12,lob:0.85}); // still folded
      else gvPlate(P,e,yaw,lerp(-0.2,0.2,rg()),(0.95+rg()*0.4)*S,gvShade(ST_C.fan,0.85+rg()*0.3,rg),rg,{span:2.6,ribs:11,droop:0.45,pleat:0.08,lob:0.62});}
    const nd=4+Math.floor(rg()*5);for(let i=0;i<nd;i++){const yaw=rg()*TAU,a=T.clone().add(V3(0,-0.15,0)),e=a.clone().add(jDir(yaw,-1.25+(rg()-0.5)*0.3).multiplyScalar(S*(0.7+rg()*0.4)));
      jSeg(P,a,e,0.025*S,0.015*S,3,ST_C.fanD);gvPlate(P,e,yaw,-1.35+(rg()-0.5)*0.2,0.8*S,gvShade(ST_C.fanD,0.85+rg()*0.25,rg),rg,{span:1.2,ribs:7,droop:0.2,pleat:0.06,lob:0.5});}}; // the skirt
  const stem=(p,d,lev,r0,r1)=>{const L=lens[lev],n=Math.max(2,Math.round(L/1.1)),dd=d.clone();let a=p;
    for(let k=1;k<=n;k++){dd.x+=(rg()-0.5)*0.08;dd.z+=(rg()-0.5)*0.08;dd.normalize();const b=a.clone().add(dd.clone().multiplyScalar(L/n));jSeg(P,a,b,lerp(r0,r1,(k-1)/n),lerp(r0,r1,k/n),6,gvShade(ST_C.mantle,0.9+rg()*0.2,rg));a=b;}
    for(let k=0;k<7;k++){const q=p.clone().lerp(a,0.55+0.42*k/7);jSeg(P,q,q.clone().add(jDir(k*2.39996+rg(),0.3).multiplyScalar(r1*1.6+0.08)),r1*0.32,r1*0.2,3,ST_C.stub);} // old stalks' bases above the mantle
    if(lev<lens.length-1){const [u,v]=jPerp(dd),ph=rg()*TAU,w=u.clone().multiplyScalar(Math.cos(ph)).add(v.clone().multiplyScalar(Math.sin(ph)));for(const s of [-1,1]){const c=dd.clone().multiplyScalar(Math.cos(0.38)).add(w.clone().multiplyScalar(s*Math.sin(0.38))).normalize();stem(a,c,lev+1,r1*0.95,r1*0.8);}}
    else crown(a,fork?10:14);};
  const r0=0.15+0.012*H;stem(V3(0,0,0),V3((rg()-0.5)*0.12,1,(rg()-0.5)*0.12).normalize(),0,r0,0.09+0.006*H);
  P.push(part(G.cyl(r0,r0*2.1,0.8,7,true),0,0.38,0,ST_C.mantle)); // the mantle's foot
  for(let i=0;i<6;i++){const y=rg()*TAU,o=jDir(y,0);jSeg(P,o.clone().multiplyScalar(r0*0.9).add(V3(0,0.5+rg()*0.6,0)),o.clone().multiplyScalar(r0+0.3+rg()*0.25).add(V3(0,-0.1,0)),0.035,0.025,3,ST_C.mantle);} // roots down from it
  return P;}
// the rosette tree (the rosettes line: an herb that crossed inside a flyer and turned woody here, as island herbs do where no frost or big grazer stops
// them; Carlquist's insular woodiness): a thin pithy stem, little wood, bare below and ringed with the scars of the leaves it dropped as it grew; at each tip
// a rosette of long soft leaves, the understory's dim light taken from every side for the least wood. No flowers (LANDLIFE decided 1, v11.303): a plant
// is pollen or seed (one in three pollen: Earth's cycads, every one male or female), its cone in a rosette's heart, pollen tan-yellow on the wind; a
// seed plant holds its seeds out under the rosette on stalks, dull and sticky — they ride the sea-feeding flyer's body, not its gut, so nothing in
// them is for an eye (LANDLIFE, the rosettes). A shoot that cones ends there, and the stem forks beneath it (sympodial, Earth's lobelioids and cycads):
// so branched is the old plant, a candelabra of rosettes over the spent cones; unbranched the young, a pole that has not coned yet
function gvRosetteB(rg,H,branched){const P=[],tips=[],S=0.7+0.08*H,pol=rg()<0.33;
  const stem=(p,d,L,r,lev)=>{const n=Math.max(2,Math.round(L/0.7)),dd=d.clone();let a=p;
    for(let k=1;k<=n;k++){dd.y+=0.18/n;dd.x+=(rg()-0.5)*0.1;dd.z+=(rg()-0.5)*0.1;dd.normalize();const b=a.clone().add(dd.clone().multiplyScalar(L/n)),rr=r*(1-0.2*k/n);
      jSeg(P,a,b,r*(1-0.2*(k-1)/n),rr,5,ST_C.stem);if(k<n||lev>0)P.push(part(G.cyl(rr*1.12,rr*1.12,0.035,5,true),b.x,b.y,b.z,ST_C.scar,{dir:dd}));a=b;} // a ring of leaf scars at every step
    if(lev>0){const nk=rg()<0.3?3:2,ph=rg()*TAU;
      if(rg()<0.5)gvCone(P,a,dd,0.3*S,0.07*S,gvShade(ST_C.cone,0.75,rg),rg); // the cone that ended it, spent and brown
      for(let i=0;i<nk;i++)stem(a,jDir(ph+i/nk*TAU,lerp(0.6,0.95,rg())),L*(0.6+rg()*0.2),r*0.78,lev-1);}
    else tips.push({p:a,d:dd});};
  stem(V3(0,0,0),V3((rg()-0.5)*0.1,1,(rg()-0.5)*0.1).normalize(),branched?H*0.45:H*0.82,0.045+0.006*H,branched?2:0);
  for(const t of tips){const n=18+Math.floor(rg()*8),ph=rg()*TAU;
    for(let i=0;i<n;i++){const u=i/(n-1);gvLeaf(P,t.p,ph+i*2.39996,lerp(-0.25,1.25,u)+(rg()-0.5)*0.2,lerp(1.4,0.5,u),S*(0.75+rg()*0.3)*lerp(1.05,0.7,u),0.06*S,u<0.35?gvShade(ST_C.rleafO,0.9+rg()*0.2,rg):gvShade(ST_C.rleaf,0.9+rg()*0.25,rg),4);} // the lower leaves older
    if(rg()<0.75){gvCone(P,t.p.clone().add(t.d.clone().multiplyScalar(0.02*S)),t.d,(pol?0.55:0.4)*S,(pol?0.07:0.1)*S,pol?ST_C.pollen:ST_C.cone,rg); // the cone in its heart
      if(!pol)for(let k=0;k<5;k++){const q=t.p.clone().add(t.d.clone().multiplyScalar(-(0.1+rg()*0.25)*S)),e=q.clone().add(jDir(rg()*TAU,-0.9).multiplyScalar(0.12*S));jSeg(P,q,e,0.008*S,0.006*S,3,ST_C.stem);
        for(let c=0;c<2;c++)P.push(part(G.sph(0.024*S,4,3),e.x+(c-0.5)*0.03*S,e.y-0.02*S-c*0.015*S,e.z,gvShade(ST_C.seed,0.9+rg()*0.2,rg),{s:[0.8,1.25,0.8]}));}}} // the seeds on stalks, under the rosette
  return P;}
// the root-climber (the jointed line's: it roots at its nodes, as the colonnade does from its limbs, but into a host's bark): a jointed stem spiralling
// up the trunk, a node every 0.42 m, a half-whorl of small plates out from every other, to top (0..1) of the trunk — the crown's first tier — where it
// leaves the trunk and hangs from the tier in strings. T the host's trunk in the frame it is built in
function gvClimbJB(rg,T,top){const P=[],Lc=[0];for(let i=1;i<T.length;i++)Lc.push(Lc[i-1]+T[i].p.distanceTo(T[i-1].p));
  const LT=Lc[Lc.length-1]*top,pitch=4+rg()*3,pl={span:1.6,ribs:5,droop:0.35,pleat:0.03,lob:0.85,two:true};
  for(let st=0;st<2;st++){const ph0=rg()*TAU;let prev=null,k=0;
    for(let l=0.25+st*0.7;l<=LT*(st?0.8:1);l+=0.38,k++){const A=alongT(T,Lc,l),[u,v]=jPerp(A.d),th=ph0+TAU*l/pitch,o=u.clone().multiplyScalar(Math.cos(th)).add(v.clone().multiplyScalar(Math.sin(th))),q=A.p.clone().add(o.clone().multiplyScalar(A.r*1.06+0.04));
      if(prev){jSeg(P,prev,q,0.04,0.037,5,ST_C.jstem);P.push(part(G.cyl(0.05,0.05,0.05,5,true),q.x,q.y,q.z,ST_C.jnode,{dir:q.clone().sub(prev)}));}
      const yaw=Math.atan2(-o.z,o.x);for(let w=0;w<4;w++)plateAt(P,q,yaw+(w-1.5)*0.7+(rg()-0.5)*0.3,0.15+(rg()-0.5)*0.35,0.26+rg()*0.14,gvShade(ST_C.jleaf,0.8+rg()*0.35,rg),rg,pl); // a half-whorl out from the bark at every node
      prev=q;}
    if(prev)for(let s=0;s<3;s++){let a=prev;const yaw=rg()*TAU,L2=1.5+rg()*2.5;
      for(let j=1;j<=6;j++){const b=j<=1?a.clone().add(jDir(yaw,0.1).multiplyScalar(0.6)):a.clone().add(V3((rg()-0.5)*0.12,-L2/5,(rg()-0.5)*0.12));jSeg(P,a,b,0.03,0.026,4,ST_C.jstem);
        for(let w=0;w<3;w++)plateAt(P,b,rg()*TAU,-0.3,0.22+rg()*0.1,gvShade(ST_C.jleaf,0.8+rg()*0.35,rg),rg,pl);a=b;}}} // strings hung from the first tier
  return P;}
// the rosette climber (the rosettes line's: a stem that climbs by roots clasped round its host, Earth's commonest climber on Hawaii's wet forest, the
// climbing screw-pine): a looser, steeper spiral, a ring of roots round the trunk every metre or so, and every metre a short branch ending in a rosette of
// straps, some with a cone in their hearts (v11.303: no flowers, LANDLIFE); at the top branches out into the light
function gvClimbRB(rg,T,top){const P=[],Lc=[0];for(let i=1;i<T.length;i++)Lc.push(Lc[i-1]+T[i].p.distanceTo(T[i-1].p));
  const LT=Lc[Lc.length-1]*top,ph0=rg()*TAU,pitch=2.5+rg()*1.5;let prev=null,k=0;
  const ros=(p,n,S)=>{const ph=rg()*TAU;for(let i=0;i<n;i++){const u=i/(n-1);gvLeaf(P,p,ph+i*2.39996,lerp(-0.3,1.2,u),lerp(1.2,0.4,u),S*(0.55+rg()*0.2),0.04*S,gvShade(u<0.3?ST_C.rleafO:ST_C.rleaf,0.9+rg()*0.25,rg),3);}
    if(rg()<0.35)for(let c=0;c<3;c++){const d=jDir(rg()*TAU,1.2);gvCone(P,V3(p.x+d.x*0.05,p.y+0.02*S,p.z+d.z*0.05),d,0.15*S,0.04*S,ST_C.cone,rg);}}; // the cones in the heart
  for(let l=0.3;l<=LT;l+=0.35,k++){const A=alongT(T,Lc,l),[u,v]=jPerp(A.d),th=ph0+TAU*l/pitch,o=u.clone().multiplyScalar(Math.cos(th)).add(v.clone().multiplyScalar(Math.sin(th))),q=A.p.clone().add(o.clone().multiplyScalar(A.r*1.08+0.04));
    if(prev)jSeg(P,prev,q,0.045,0.042,5,ST_C.rstem);
    if(k%3===1)P.push(part(G.cyl(A.r*1.1+0.04,A.r*1.1+0.04,0.05,8,true),A.p.x,A.p.y,A.p.z,ST_C.rstem,{dir:A.d})); // clasping roots
    if(k%2===0){const e=q.clone().add(o.clone().multiplyScalar(0.3+rg()*0.3)).add(V3(0,0.25,0));jSeg(P,q,e,0.035,0.028,4,ST_C.rstem);ros(e,13,1.35);}
    prev=q;}
  if(prev)for(let s=0;s<4;s++){const e=prev.clone().add(jDir(rg()*TAU,0.35).multiplyScalar(0.8+rg()*0.8));jSeg(P,prev,e,0.04,0.03,5,ST_C.rstem);ros(e,15,1.5);}
  return P;}
// the nest (the fronds line on a branch: an epiphyte has no soil, so it makes one — its fans held up in a basket catch the falling litter, which rots in
// it; Earth's bird's-nest fern): narrow, undivided fans (lob 0.95) in a ring round a mound of litter
function gvNest(P,p,S,rg){P.push(part(G.sph(0.22*S,6,4),p.x,p.y+0.05*S,p.z,ST_C.litter,{s:[1,0.6,1]}));const n=9+Math.floor(rg()*5),ph=rg()*TAU;
  for(let i=0;i<n;i++){const yaw=ph+i/n*TAU+(rg()-0.5)*0.3;gvPlate(P,p.clone().add(jDir(yaw,0).multiplyScalar(0.12*S)),yaw,0.75+rg()*0.45,(0.55+rg()*0.3)*S,gvShade(i%4?ST_C.fan:ST_C.fanY,0.9+rg()*0.25,rg),rg,{span:0.55,ribs:5,droop:0.35,pleat:0.04,lob:0.95});}}
// the coat (the mats line on a host: no tubes, so it lives on the water it catches from the air, and the wet forest's air keeps it): a sleeve of mat on
// some of the trunk's segments, its rain side the thicker (the trade wind's, WIND_A); cushions along the tops of the limbs where the rain stands; beards
// hanging from them; a nest in a few of the thick limbs' crotches. B the host's members (flora.js pagodaHost: its trunk's segments and its limbs'), k the coat's
// thickness (the wet forest's 0.5; the cloud forest's whole coat is build order 6)
function gvCoat(P,T,B,k,rg){const tc=Math.atan2(-Math.cos(WIND_A),-Math.sin(WIND_A)),mc=()=>gvShade(ST_C[rg()<0.45?'mat':rg()<0.7?'matB':'matT'],0.85+rg()*0.3,rg); // the rain side: windward, at angle tc round a trunk (a turn θ about y carries +z to (sin θ, cos θ))
  for(let i=0;i<T.length-1;i++){if(rg()>0.4+0.6*k)continue;const a=T[i].p,b=T[i+1].p,h0=rg()*0.3,h1=0.7+rg()*0.3,n=Math.round((14+rg()*14)*k*2),sp=1.2+rg()*1.6; // a patch: a share of the segment, an arc of the trunk round the rain side
    for(let j=0;j<n;j++){const u=lerp(h0,h1,rg()),th=tc+(rg()-0.5)*sp*(1-0.3*rg()),r=lerp(T[i].r,T[i+1].r,u),c=a.clone().lerp(b,u),rl=r*(0.17+rg()*0.17);
      P.push(part(G.sph(rl,5,4),c.x+Math.sin(th)*(r+rl*0.12),c.y,c.z+Math.cos(th)*(r+rl*0.12),mc(),{r:[0,th,0],s:[1.1,1.5,0.4]}));}} // a cushion, flattened against the bark
  for(const s of B){const v=s.b.clone().sub(s.a),L=v.length(),d=v.clone().multiplyScalar(1/L),r=(s.r0+s.r1)/2;if(r<0.03)continue;
    const nc=Math.floor(L*k*0.8+rg());for(let i=0;i<nc;i++){const q=s.a.clone().add(v.clone().multiplyScalar(0.15+0.7*rg()));P.push(part(G.sph(r*1.2,6,4),q.x,q.y+r*0.6,q.z,mc(),{dir:d,s:[1,Math.min(3,L*0.3/r),1]}));}
    if(rg()<0.7*k)for(let i=0,n=2+Math.floor(rg()*4);i<n;i++){const q=s.a.clone().add(v.clone().multiplyScalar(0.2+0.75*rg())),h=0.4+rg()*2*k,C=[],W=[],yw=rg()*TAU,wv=V3(Math.cos(yw),0,Math.sin(yw)).multiplyScalar(0.04+rg()*0.04);
      for(let j=0;j<=3;j++){C.push(q.clone().add(V3((rg()-0.5)*0.06,-h*j/3-r*0.6,(rg()-0.5)*0.06)));W.push(wv.clone().multiplyScalar(1-0.6*j/3));}gvStrip(P,C,W,gvShade(ST_C.beard,0.85+rg()*0.3,rg));}
    if(r>0.09&&rg()<0.14*k)gvNest(P,s.a.clone().add(d.clone().multiplyScalar(Math.min(0.6,L*0.3))).add(V3(0,r*0.8,0)),0.9+rg()*0.5,rg);}
  return P;}
// the pale emergent (the fixers: a seed line that crossed by sea or in a flyer, nitrogen fixed by partners in its roots, so it wins on ground too young
// to hold nitrogen — a gulch's fresh-cut sides, the younger flows): it rises through the jointed roof into full sun and wind. Its bark pale (a trunk in the
// sun; Earth's emergents' and its koa's); buttresses at the foot (a 30 m lever on wet, shallow ground; Earth's rainforest emergents); a clear bole, then
// a few great limbs; its leaves flattened stalks hung edge-on (a crown in full sun turns its leaves' edges to it: less heat taken, less water lost;
// Earth's acacias and eucalypts — so its crown is grey-green and the light comes through it); small woody cones, its seeds on their scales (v11.303: no
// pods, LANDLIFE the fixers). crown 0 the parasol (its limbs out wide and level,
// a flat crown over the roof), 1 the billows (steeper limbs, the leaves in clouds)
function gvFixerB(rg,H,crown){const P=[],r0=0.02*H,hb=H*0.58,tips=[];
  const N=axis(P,{segs:Math.max(4,Math.round(hb/3)),len:hb,r0:r0,r1:r0*0.72,wander:0.03,lean:0.06,sides:8,open:true,col:ST_C.pale},rg);
  const nb=4+Math.floor(rg()*2),ph=rg()*TAU;for(let i=0;i<nb;i++){const o=jDir(ph+i/nb*TAU+(rg()-0.5)*0.4,0),R=r0*(2.4+rg()*1.2),hB=r0*(3+rg()*2),C=[],W=[];
    for(let j=0;j<=4;j++){const t=j/4,y=hB*(1-t)*(1-t);C.push(o.clone().multiplyScalar(lerp(r0*0.8,R,t)).add(V3(0,y/2,0)));W.push(V3(0,y/2+0.03,0));}gvStrip(P,C,W,gvShade(ST_C.pale,0.92,rg));} // the buttresses
  const limb=(p,d,L,r,lev)=>{const b=p.clone().add(d.clone().multiplyScalar(L)),m=p.clone().lerp(b,0.5).add(V3(0,L*0.04,0));jSeg(P,p,m,r,r*0.85,6,ST_C.pale);jSeg(P,m,b,r*0.85,r*0.7,6,ST_C.pale);
    if(lev===0){tips.push(b);return;}if(lev===1)tips.push(p.clone().lerp(b,0.6));const [u,v]=jPerp(d),n=3,f0=rg()*TAU,a=crown?0.5:0.6;
    for(let i=0;i<n;i++){const f=f0+i/n*TAU,c=d.clone().multiplyScalar(Math.cos(a)).add(u.clone().multiplyScalar(Math.cos(f)*Math.sin(a))).add(v.clone().multiplyScalar(Math.sin(f)*Math.sin(a)));c.y=crown?Math.max(c.y+0.1,0.25):Math.max(c.y,0.12);c.normalize();limb(b,c,L*0.68,r*0.65,lev-1);}};
  const top=N[N.length-1],T0=V3(top.x,top.y,top.z),nl=crown?5:4;
  for(let i=0;i<nl;i++)limb(T0,jDir(ph+i/nl*TAU+(rg()-0.5)*0.4,crown?lerp(0.8,1.05,rg()):lerp(0.55,0.75,rg())),H*(crown?0.2:0.24),top.r*0.75,2);
  const sp=H/30;for(const b of tips){for(let c=0,nc=crown?4:3;c<nc;c++){const q=b.clone().add(V3((rg()-0.5)*2.4*sp,(rg()-0.15)*(crown?1.8:0.8)*sp,(rg()-0.5)*2.4*sp)),n=18+Math.floor(rg()*8);jSeg(P,b,q,0.05,0.03,3,ST_C.paleD);
      for(let i=0;i<n;i++){const yaw=rg()*TAU;gvLeaf(P,q.clone().add(jDir(yaw,0).multiplyScalar((0.2+rg()*0.9)*sp)).add(V3(0,(rg()-0.5)*0.6*sp,0)),yaw,lerp(-0.1,-0.9,rg()),0.8,(0.8+rg()*0.5)*sp,0.07*sp,gvShade(rg()<0.2?ST_C.sickleY:ST_C.sickle,0.85+rg()*0.3,rg),3,true);}}
    if(rg()<0.5)for(let k=0;k<3;k++){const q=b.clone().add(V3((rg()-0.5)*0.8,-0.15,(rg()-0.5)*0.8));gvCone(P,q,V3((rg()-0.5)*0.4,-1,(rg()-0.5)*0.4).normalize(),0.13,0.05,ST_C.wcone,rg);}} // cones, hanging
  return P;}
// ---------- planting the strata ----------
const STRATA={meshes:/** @type {import('three').Mesh[]} */([]),tris:0,roof:0,seen:/** @type {Array<[string,number,number]>} */([])}; // seen: what the line-up shows and where, [name, x, z]; roof: m, the canopy's height where it was planted
window.strata=function(){if(mode!=='play'||!player.clade)return 'start a game first';if(STRATA.meshes.length){gvClear(STRATA);return 'the strata cleared';}
  const t0=performance.now(),p=player.pos,X0=p.x,Z0=p.z,f=V3();camera.getWorldDirection(f);f.y=0;if(f.lengthSq()<1e-6)f.set(0,0,1);f.normalize();
  const rg=mulberry(0x57a7),at=(a,b)=>[X0+f.x*a-f.z*b,Z0+f.z*a+f.x*b];let seed=0x51a7;const tr=()=>mulberry(seed+=7919);
  // the real trees round the player: the pagodas from their pool (each rebuilt: flora.js pagodaHost), every trunk from the cells' colliders
  const R=90,PW=POOLS.get(WOOD_FORMS[0]),trees=[],trunks=[],taken=[];
  if(PW){const M=PW.im.instanceMatrix.array,V=PW.geo.attributes.aVar.array;for(let i=0;i<PW.n;i++){const x=M[i*16+12]+ORIGIN.x,z=M[i*16+14]+ORIGIN.z,d=Math.hypot(x-X0,z-Z0);if(d>R)continue;
    const m=new THREE.Matrix4().fromArray(M,i*16);m.elements[12]=x-X0;m.elements[14]=z-Z0;trees.push({m:m,v:Math.round(V[i]),x:x,z:z,d:d,ah:((x-X0)*f.x+(z-Z0)*f.z)/Math.max(d,1e-3)});}}
  trees.sort((a,b)=>a.d-b.d);
  for(const ch of chunks.values())for(const s of ch.solids)if(s.t===1&&s.y>-1&&s.y2-s.y>2.5&&Math.hypot(s.x-X0,s.z-Z0)<R+30)trunks.push(s);
  const Hs=trees.slice(0,30).map(t=>{const e=t.m.elements;return len3(e[4],e[5],e[6])*WOOD.H*[0.65,1,1.25][t.v];}).sort((a,b)=>a-b),Hc=Hs.length?Hs[Hs.length>>1]:22; // the roof's height here: the median tree's
  if(trees.length<8)return 'the strata want the wet forest: '+trees.length+' pagodas within '+R+' m here (the bench\'s wet forest: tp(-500,0))';
  const clear=(x,z,c)=>{for(const s of trunks)if((s.x-x)*(s.x-x)+(s.z-z)*(s.z-z)<(s.r+c)*(s.r+c))return false;for(const q of taken)if((q[0]-x)*(q[0]-x)+(q[1]-z)*(q[1]-z)<(q[2]+c)*(q[2]+c))return false;return gvSpot(x,z,1,0.9);};
  const near=(c,r)=>{for(let k=0;k<40;k++){const a=rg()*TAU,d=k?r*Math.sqrt(rg()):0,x=c[0]+Math.cos(a)*d,z=c[1]+Math.sin(a)*d;if(clear(x,z,1.2))return [x,z];}return null;};
  const L=[],cnt={fan:0,rosette:0,pole:0,emergent:0,coat:0,climbJ:0,climbR:0},put=(P,q,r)=>{gvPut(L,P,q[0],q[1],rg()*TAU,X0,Z0,-0.1);taken.push([q[0],q[1],r]);};
  const frame=P=>{for(const q of P)L.push(q);};
  // the line-up, 14 m ahead, left to right: the trunked fan, forked, the rosette tree young (a pole) and old (branched); the two emergents 45–60 m ahead
  STRATA.seen=[];const seen=STRATA.seen,LU=/** @type {Array<[string,()=>any[],'fan'|'pole'|'rosette']>} */([['the trunked fan',()=>gvTreeFanB(tr(),6.5,0),'fan'],['the rosette tree, young',()=>gvRosetteB(tr(),4.5,false),'pole'],['the rosette tree, old',()=>gvRosetteB(tr(),5.5,true),'rosette']]); // v11.303: one stem, never forked (the person, 10 Dec 2026)
  LU.forEach((u,i)=>{const q=near(at(14,(i-1)*7),3);if(!q)return;put(u[1](),q,2.5);cnt[u[2]]++;seen.push([u[0],q[0],q[1]]);});
  for(const [c,s] of [[0,-1],[1,1]]){const q=near(at(52,s*24),10);if(!q)continue;put(gvFixerB(tr(),Hc*(1.45+rg()*0.15),c),q,4);cnt.emergent++;seen.push(['the emergent, '+(c?'billowed':'parasol'),q[0],q[1]]);}
  // the real trees: the three nearest ahead show the coat, the root-climber and the rosette climber; round them the mix
  const ahead=trees.filter(t=>t.ah>0.5&&t.d>6&&t.d<40).slice(0,3),job=(t,w)=>{const A=pagodaHost(t.v,t.m),r=tr();
    if(w===0){frame(gvCoat([],A.T,A.B,0.7+0.3*r(),r));cnt.coat++;}else if(w===1){frame(gvClimbJB(r,A.T,0.5));cnt.climbJ++;}else{frame(gvClimbRB(r,A.T,0.48));cnt.climbR++;}};
  ahead.forEach((t,i)=>{job(t,i);seen.push([['the coat','the root-climber','the rosette climber'][i]+' on the tree',t.x,t.z]);});
  for(const t of trees){if(ahead.includes(t)||t.d>70)continue;const h=shHash(Math.round(t.x),Math.round(t.z),0x5c);if(h<0.45)job(t,0);else if(h<0.62)job(t,1);else if(h<0.72)job(t,2);}
  for(let n=0;n<40;n++){const q=near([X0,Z0],70);if(!q)continue;if(Math.hypot(q[0]-X0,q[1]-Z0)<6)continue;put(gvTreeFanB(tr(),3+rg()*5,0),q,1.8);cnt.fan++;}
  for(let n=0;n<14;n++){const q=near([X0,Z0],70);if(!q)continue;const old=rg()<0.6;put(gvRosetteB(tr(),old?4+rg()*2.5:2.5+rg()*2.5,old),q,1.5);cnt[old?'rosette':'pole']++;}
  for(let n=0;n<2;n++){const a=rg()*TAU,q=near([X0+Math.cos(a)*65,Z0+Math.sin(a)*65],15);if(!q)continue;put(gvFixerB(tr(),Hc*(1.4+rg()*0.2),n%2),q,4);cnt.emergent++;}
  STRATA.roof=Hc;gvMerge(L,X0,Z0,STRATA);shsDirty=true;
  return 'the strata: '+cnt.fan+' trunked fans, '+(cnt.rosette+cnt.pole)+' rosette trees ('+cnt.pole+' young), '+cnt.emergent+' pale emergents, on the real pagodas '+cnt.coat+' coats, '+cnt.climbJ+' root-climbers and '+cnt.climbR+' rosette climbers — '+
    Math.round(STRATA.tris/1000)+'k triangles, '+Math.round(performance.now()-t0)+' ms; the roof here '+Math.round(Hc)+' m. Ahead, left to right: '+seen.map(q=>q[0]+' '+gvTp([q[1],q[2]],0)).join('; ')+'. strata() again clears it';};
// ---------- the strand (v11.305; LAND.md "The strand — the drift line") ----------
// strand() in the console plants on the real shore nearest the player the candidates for the drift line's plants (LAND.md build order 4), each in its band
// by height over the sea: the tidewood re-read in the tide band (−4.5 to +4.5 m), the wrack along spring high water, the creeper and the succulent mat
// on the strand above it, the spray shrub behind them, the two coastal trees at the spray belt's back. A trial, as the strata were: nothing in the world
// changed. Every form is the drift line's (LANDLIFE: seeds that float and survive months of salt): seed plants with cones, their seeds big and corky,
// their leaves thick, waxy or succulent (water held against the salt). A builder's frame: +x inland (the sea at −x), y up from the plant's foot, and
// gh(x, z) the ground there over the foot's, so what lies on the ground (runners, roots, fallen cones) lies on it.
const SD_C={run:[0.45,0.31,0.22],cleaf:[0.27,0.41,0.17],cleafG:[0.38,0.47,0.30],bead:[0.40,0.48,0.20],beadR:[0.60,0.30,0.20],beadY:[0.56,0.53,0.24],
  sstem:[0.48,0.38,0.27],sleaf:[0.47,0.55,0.44],sleafD:[0.38,0.48,0.30],burnt:[0.45,0.34,0.24],
  bark:[0.52,0.41,0.30],tleaf:[0.20,0.31,0.12],tleafR:[0.58,0.27,0.15],cork:[0.57,0.45,0.29],
  stilt:[0.56,0.46,0.33],scar:[0.38,0.30,0.22],strap:[0.35,0.45,0.22],strapD:[0.52,0.44,0.26],head:[0.64,0.45,0.22],
  mbark:[0.48,0.37,0.27],mroot:[0.55,0.42,0.30],mleaf:[0.21,0.33,0.15],prop:[0.36,0.38,0.17],
  weed:[0.17,0.12,0.07],weedO:[0.27,0.20,0.10],drift:[0.66,0.58,0.48],seed:[0.52,0.40,0.25]}; // absolute, as GV_C (MATBIG)
// the creeper (Earth's beach morning glory and sea purslane, twice over): runners over sand and rock from one crown, rooting at their nodes (the sand moves;
// a plant tied down at every node keeps its place), a pair of fleshy leaves up on short stalks at every node, now and then a small cone. R its reach (m)
function gvCreeperB(rg,R,gh){const P=[],n=4+Math.floor(rg()*4),ph=rg()*TAU,at=(x,z,dy)=>V3(x,gh(x,z)+dy,z);
  P.push(part(G.sph(0.1,5,3),0,0.04,0,SD_C.run,{s:[1,0.5,1]})); // the crown
  for(let i=0;i<n;i++){let a=ph+i/n*TAU+(rg()-0.5)*0.5,x=0,z=0,p=at(0,0,0.05);const L=R*(0.55+rg()*0.45),ns=Math.max(3,Math.round(L/0.4));
    for(let k=1;k<=ns;k++){a+=(rg()-0.5)*0.5;x+=Math.cos(a)*L/ns;z+=Math.sin(a)*L/ns;const q=at(x,z,0.035);jSeg(P,p,q,0.02,0.017,3,SD_C.run);
      const lc=gvShade(rg()<0.3?SD_C.cleafG:SD_C.cleaf,0.85+rg()*0.3,rg),s=0.75+0.5*(1-k/ns);
      for(const sd of [-1,1]){const ya=a+sd*(1.1+(rg()-0.5)*0.4),st=q.clone().add(V3(Math.cos(ya)*0.07*s,0.09*s+0.03,Math.sin(ya)*0.07*s));jSeg(P,q,st,0.008,0.006,3,SD_C.run);
        P.push(part(G.sph(0.08*s,5,3),st.x+Math.cos(ya)*0.06*s,st.y+0.015,st.z+Math.sin(ya)*0.06*s,lc,{r:[0,-ya,0.3],s:[1.15,0.3,1]}));} // a leaf: thick, held level
      if(rg()<0.1){const c=q.clone().add(V3(0,0.12,0));jSeg(P,q,c,0.008,0.006,3,SD_C.run);gvCone(P,c,V3(0,1,0),0.07,0.025,SD_C.seed,rg);}
      p=q;}}
  return P;}
// the succulent mat (Earth's sea purslane and ice plants on the rock): a low cushion of fleshy leaves like beads, the water held in them against the salt,
// red where the salt and the sun stress them most (the rim). R its radius (m)
function gvSucMatB(rg,R,gh){const P=[],n=Math.round(120+520*R*R),th=u=>(0.02+0.1*(1-u*u))*Math.min(1.3,R);
  for(let i=0;i<n;i++){const a=rg()*TAU,u=Math.sqrt(rg()),x=Math.cos(a)*u*R,z=Math.sin(a)*u*R,y=gh(x,z)+th(u)*0.85,d=V3((rg()-0.5)*0.7+Math.cos(a)*u*0.9,1,(rg()-0.5)*0.7+Math.sin(a)*u*0.9),
      c=u>0.6&&rg()<0.6?SD_C.beadR:rg()<0.12?SD_C.beadY:SD_C.bead;
    P.push(part(G.sph(0.026+rg()*0.012,4,3),x,y,z,gvShade(c,0.85+rg()*0.3,rg),{dir:d,s:[0.9,1.35,0.9]}));}
  return P;}
// the spray shrub (Earth's naupaka and beach heliotrope): thick grey-green leaves in rosettes at the twigs' tips, the whole a dome the salt wind shears — a
// shoot on the sea side is burnt back, so the crown rises inland in a ramp (the windward face's dead twigs show it). H its height at the back (m)
function gvSprayB(rg,H,gh){const P=[],W=H*1.4,Wz=H*1.15,top=x=>H*(0.28+0.72*smooth(-W,W*0.55,x)),ends=[];
  for(let k=0;k<5;k++){const x=(rg()-0.4)*W*0.9,z=(rg()-0.5)*Wz*0.9,e=V3(x,top(x)*0.45,z),b=V3((rg()-0.5)*0.2,0,(rg()-0.5)*0.2);jSeg(P,b,e,0.045,0.03,4,SD_C.sstem);ends.push(e);}
  const nc=Math.round(110+60*H);for(let i=0;i<nc;i++){const a=rg()*TAU,u=Math.sqrt(rg()),x=Math.cos(a)*u*W,z=Math.sin(a)*u*Wz,y=Math.max(0.12,gh(x,z)*0.5+top(x)*Math.pow(Math.max(0,1-u*u),0.35)*(i%3?0.85+0.15*rg():0.45+0.3*rg())),q=V3(x,y,z);
    let e=ends[0],dm=1e9;for(const s of ends){const d=(s.x-q.x)*(s.x-q.x)+(s.y-q.y)*(s.y-q.y)+(s.z-q.z)*(s.z-q.z);if(d<dm){dm=d;e=s;}}jSeg(P,e,q,0.02,0.01,3,SD_C.sstem);ends.push(q); // each twig off the nearest shoot already grown: short, hidden in the leaves
    if(x<-W*0.35&&rg()<0.4){for(let t=0;t<3;t++)jSeg(P,q,q.clone().add(V3(-0.15-rg()*0.2,(rg()-0.3)*0.15,(rg()-0.5)*0.25)),0.01,0.006,3,SD_C.burnt);continue;} // burnt back by the salt
    const n=7+Math.floor(rg()*3),ph=rg()*TAU,lc=gvShade(rg()<0.3?SD_C.sleafD:SD_C.sleaf,0.88+rg()*0.24,rg);
    for(let j=0;j<n;j++)gvLeaf(P,q,ph+j/n*TAU,0.25+rg()*0.5,0.4,0.22+rg()*0.1,0.065,lc,3);
    if(rg()<0.12)gvCone(P,q,V3(0,1,0),0.08,0.03,SD_C.cork,rg);}
  return P;}
// the coastal tree, the leaning crown (Earth's beach mahogany, tropical almond, fish-poison tree): a trunk leaning out over the strand to the sea's
// light and turning up at its end, a broad crown of big leathery leaves in rosettes at the shoots' tips (an old leaf reddens before it falls), and big
// corky cones under it, the seeds in them made to float for months; the fallen ones round its foot. H its height (m)
function gvCoastB(rg,H,gh){const P=[],r0=0.1+0.025*H,lean=0.55+rg()*0.25,tips=[];let a=V3(0,0,0),d=V3(-Math.sin(lean),Math.cos(lean),(rg()-0.5)*0.2).normalize();const Lt=H*0.55/Math.cos(lean*0.6);
  for(let k=0;k<4;k++){const b=a.clone().add(d.clone().multiplyScalar(Lt/4));jSeg(P,a,b,r0*(1-0.12*k),r0*(1-0.12*(k+1)),7,SD_C.bark);a=b;d.y+=0.16;d.normalize();}
  P.push(part(G.cyl(r0,r0*1.7,0.7,7,true),0,0.3,0,SD_C.bark));
  const limb=(p,dd,L,r,lev)=>{const b=p.clone().add(dd.clone().multiplyScalar(L)),m=p.clone().lerp(b,0.5).add(V3(0,L*0.05,0));jSeg(P,p,m,r,r*0.85,5,SD_C.bark);jSeg(P,m,b,r*0.85,r*0.65,5,SD_C.bark);
    if(lev===0){tips.push(b);return;}tips.push(m);const n=2+(rg()<0.4?1:0),[u,v]=jPerp(dd),f0=rg()*TAU;
    for(let i=0;i<n;i++){const f=f0+i/n*TAU,c=dd.clone().multiplyScalar(Math.cos(0.55)).add(u.clone().multiplyScalar(Math.cos(f)*Math.sin(0.55))).add(v.clone().multiplyScalar(Math.sin(f)*Math.sin(0.55)));c.y=Math.max(c.y,0.08);c.normalize();limb(b,c,L*0.62,r*0.65,lev-1);}};
  const nl=6+Math.floor(rg()*2),ph=rg()*TAU;for(let i=0;i<nl;i++)limb(a,jDir(ph+i/nl*TAU+(rg()-0.5)*0.4,0.15+rg()*0.25),H*(0.32+rg()*0.08),r0*0.55,2);
  for(const t of tips){const nr=4;for(let c=0;c<nr;c++){const q=t.clone().add(V3((rg()-0.5)*1.6,(rg()-0.3)*0.5,(rg()-0.5)*1.6)),n=10+Math.floor(rg()*4),ph2=rg()*TAU;jSeg(P,t,q,0.03,0.02,3,SD_C.bark);
      for(let j=0;j<n;j++)gvLeaf(P,q,ph2+j*2.39996,0.1+rg()*0.4,0.6,0.45+rg()*0.2,0.14,rg()<0.07?gvShade(SD_C.tleafR,0.9+rg()*0.2,rg):gvShade(SD_C.tleaf,0.85+rg()*0.3,rg),4);}
    if(rg()<0.3)gvCone(P,t.clone().add(V3(0,-0.1,0)),V3((rg()-0.5)*0.5,-1,(rg()-0.5)*0.5).normalize(),0.24,0.09,SD_C.cork,rg);}
  for(let i=0;i<7;i++){const an=rg()*TAU,r=1+rg()*H*0.45,x=Math.cos(an)*r-H*0.15,z=Math.sin(an)*r,y=rg()*TAU;gvCone(P,V3(x,gh(x,z)+0.06,z),V3(Math.cos(y),0.1,Math.sin(y)).normalize(),0.22,0.08,gvShade(SD_C.cork,0.8+rg()*0.2,rg),rg);} // fallen
  return P;}
// the coastal tree on stilts (Earth's screw pine, Pandanus): a slender trunk held up on prop roots that it sends down as it grows (sand that shifts under
// a foot needs the tripod), ringed with the scars of its leaves; it forks by twos, and every shoot ends in a spiral tuft of long straps that bend under their
// own length, the old ones hung dead beneath. Its seed cone is big and round, the seeds in it corky wedges that float. H its height (m)
function gvStiltB(rg,H,gh){const P=[],ys=1.1+rg()*0.8,tips=[];
  const stem=(p,dd,L,r0,r1,lev)=>{const n=Math.max(2,Math.round(L/0.6)),d=dd.clone();let a=p;
    for(let k=1;k<=n;k++){d.y+=0.06;d.x+=(rg()-0.5)*0.06;d.z+=(rg()-0.5)*0.06;d.normalize();const b=a.clone().add(d.clone().multiplyScalar(L/n)),r=lerp(r0,r1,k/n);jSeg(P,a,b,lerp(r0,r1,(k-1)/n),r,6,SD_C.bark);
      P.push(part(G.cyl(r*1.12,r*1.12,0.03,6,true),b.x,b.y,b.z,SD_C.scar,{dir:d}));a=b;}
    if(lev===0){tips.push({p:a,d:d});return;}const [u,v]=jPerp(d),f=rg()*TAU,w=u.clone().multiplyScalar(Math.cos(f)).add(v.clone().multiplyScalar(Math.sin(f)));
    for(const s of [-1,1]){const c=d.clone().multiplyScalar(Math.cos(0.5)).add(w.clone().multiplyScalar(s*Math.sin(0.5))).normalize();stem(a,c,L*0.75,r1,r1*0.8,lev-1);}};
  const Lt=H*0.5;jSeg(P,V3(0,0.25,0),V3(0,ys,0),0.07,0.12,6,SD_C.bark);stem(V3(0,ys,0),V3((rg()-0.5)*0.15,1,(rg()-0.5)*0.15).normalize(),Lt-ys,0.12,0.1,H>6?3:2);
  const nr=6+Math.floor(rg()*4),ph=rg()*TAU;for(let i=0;i<nr;i++){const an=ph+i/nr*TAU+(rg()-0.5)*0.4,y0=0.5+rg()*(ys+0.4),D=0.7+rg()*0.9+y0*0.25,o=V3(Math.cos(an),0,Math.sin(an));
    const S=o.clone().multiplyScalar(0.1).add(V3(0,y0,0)),E=o.clone().multiplyScalar(D),C=o.clone().multiplyScalar(D*0.35).add(V3(0,y0*0.85,0));E.y=gh(E.x,E.z)-0.05;let pr=S;
    for(let k=1;k<=4;k++){const t=k/4,q=S.clone().multiplyScalar((1-t)*(1-t)).add(C.clone().multiplyScalar(2*t*(1-t))).add(E.clone().multiplyScalar(t*t));jSeg(P,pr,q,0.035+0.015*(k-1)/4,0.035+0.015*k/4,5,SD_C.stilt);pr=q;}
    P.push(part(G.cyl(0.06,0.07,0.12,5,true),E.x,E.y+0.06,E.z,SD_C.scar));} // the prop roots, thickening to the ground; a root cap
  for(const t of tips){const n=24+Math.floor(rg()*8),ph2=rg()*TAU;
    for(let i=0;i<n;i++){const u=i/(n-1);gvLeaf(P,t.p,ph2+i*2.39996,lerp(-0.1,1.35,u)+(rg()-0.5)*0.15,lerp(1.7,0.6,u),(1.0+rg()*0.5)*lerp(1,0.7,u),0.045,gvShade(SD_C.strap,0.85+rg()*0.3,rg),5);}
    for(let i=0,nd=3+Math.floor(rg()*4);i<nd;i++){const y=rg()*TAU,q=t.p.clone().add(V3(0,-0.1,0));gvLeaf(P,q,y,-1.2-rg()*0.3,0.2,0.8+rg()*0.4,0.04,gvShade(SD_C.strapD,0.85+rg()*0.3,rg),3);} // the dead straps
    if(rg()<0.35){const q=t.p.clone().add(V3((rg()-0.5)*0.2,-0.15,(rg()-0.5)*0.2)),e=q.clone().add(V3(0,-0.25,0));jSeg(P,q,e,0.02,0.018,4,SD_C.bark);
      gvCone(P,e,V3(0,-1,0),0.34,0.15,SD_C.head,rg);}} // the seed cone, big and round, hanging
  return P;}
// the tidewood re-read (Earth's mangroves, convergent in several families): a drift seed that roots in the tide. Its trunk stands on arching stilt roots
// (mud is no footing, and roots under it would drown: these breathe through their bark above the water) and drops more from its lowest limbs; a dense
// crown of leathery leaves in pairs; and its seedlings hang from its cones, each a long green spike grown on the tree (it germinates there, Earth's
// mangroves' way) that drops and stands in the mud or floats until it finds some. H its height over the mud (m)
function gvTidewoodB(rg,H,gh){const P=[],y0=1.4+rg()*0.8,r0=0.09+0.012*H,tips=[];
  const N=axis(P,{segs:3,len:H*0.5-y0+0.5,y:y0-0.5,r0:r0,r1:r0*0.75,wander:0.04,lean:0.12,sides:6,open:true,col:SD_C.mbark},rg),top=N[N.length-1];
  const arch=(S,o,D,hm,r)=>{const E=S.clone().add(o.clone().multiplyScalar(D)),C=S.clone().add(o.clone().multiplyScalar(D*0.42));C.y=S.y+hm;E.y=gh(E.x,E.z)-0.08;let pr=S;
    for(let k=1;k<=5;k++){const t=k/5,q=S.clone().multiplyScalar((1-t)*(1-t)).add(C.clone().multiplyScalar(2*t*(1-t))).add(E.clone().multiplyScalar(t*t));jSeg(P,pr,q,r,r*0.92,5,SD_C.mroot);pr=q;}return {S:S,C:C,E:E};};
  const nr=8+Math.floor(rg()*4),ph=rg()*TAU;
  for(let i=0;i<nr;i++){const an=ph+i/nr*TAU+(rg()-0.5)*0.35,o=V3(Math.cos(an),0,Math.sin(an)),A=jAt(N,0.1+rg()*0.5),S=V3(A.p.x,A.p.y,A.p.z).add(o.clone().multiplyScalar(A.r*0.8)),
      R=arch(S,o,1.3+rg()*1.5,0.5+rg()*0.5,0.06);
    if(rg()<0.45){const t=0.45,M=R.S.clone().multiplyScalar((1-t)*(1-t)).add(R.C.clone().multiplyScalar(2*t*(1-t))).add(R.E.clone().multiplyScalar(t*t)),o2=V3(Math.cos(an+(rg()-0.5)*0.8),0,Math.sin(an+(rg()-0.5)*0.8));arch(M,o2,1+rg()*1.2,0.2+rg()*0.3,0.045);}} // a root branching on as it arches
  const limb=(p,dd,L,r,lev)=>{const b=p.clone().add(dd.clone().multiplyScalar(L));jSeg(P,p,b,r,r*0.7,5,SD_C.mbark);if(lev===0){tips.push(b);return;}tips.push(p.clone().lerp(b,0.6));
    const [u,v]=jPerp(dd),f0=rg()*TAU;for(let i=0;i<2;i++){const f=f0+i*Math.PI,c=dd.clone().multiplyScalar(Math.cos(0.5)).add(u.clone().multiplyScalar(Math.cos(f)*Math.sin(0.5))).add(v.clone().multiplyScalar(Math.sin(f)*Math.sin(0.5)));c.y=Math.max(c.y,0.15);c.normalize();limb(b,c,L*0.65,r*0.65,lev-1);}};
  const T0=V3(top.x,top.y,top.z),nl=5+Math.floor(rg()*3);for(let i=0;i<nl;i++){const yw=ph+i/nl*TAU+(rg()-0.5)*0.4,dd=jDir(yw,0.3+rg()*0.45);limb(T0,dd,H*(0.22+rg()*0.08),top.r*0.6,2);
    if(i<3){const q=T0.clone().add(dd.clone().multiplyScalar(H*0.12)),e=V3(q.x+(rg()-0.5)*0.3,gh(q.x,q.z)-0.05,q.z+(rg()-0.5)*0.3);jSeg(P,q,e,0.025,0.03,4,SD_C.mroot);}} // drop roots from the low limbs
  for(const t of tips){for(let s=0;s<7;s++){const yw=rg()*TAU,q=t.clone().add(jDir(yw,0.1+rg()*0.7).multiplyScalar(0.4+rg()*0.5));jSeg(P,t,q,0.02,0.012,3,SD_C.mbark);
      for(let j=0;j<4;j++){const qq=t.clone().lerp(q,0.4+j*0.2),ya=yw+(j%2?Math.PI/2:0);for(const sd of [-1,1])gvLeaf(P,qq,ya+sd*Math.PI/2,0.15+rg()*0.35,0.35,0.26+rg()*0.08,0.085,gvShade(SD_C.mleaf,0.85+rg()*0.3,rg),3);}} // leaves in pairs, each pair across the last
    if(rg()<0.4)for(let k=0,np=1+Math.floor(rg()*3);k<np;k++){const q=t.clone().add(V3((rg()-0.5)*0.5,-0.05-rg()*0.15,(rg()-0.5)*0.5));gvCone(P,q,V3(0,-1,0),0.05,0.02,SD_C.seed,rg);
      const L=0.25+rg()*0.25,e=q.clone().add(V3((rg()-0.5)*0.03,-0.05-L,(rg()-0.5)*0.03));jSeg(P,q.clone().add(V3(0,-0.05,0)),e,0.012,0.009,4,SD_C.prop);P.push(part(G.sph(0.016,4,3),e.x,e.y,e.z,SD_C.prop,{s:[1,1.6,1]}));}} // the seedlings, hanging
  return P;}
// the wrack, in the trial's own frame: along C (the contour's points on the ground, [x, y, z], their inland normals nx, nz), the drift line — what the
// spring tides leave: the stranded weed in clumps and strands, the drift seeds and cones, and logs bleached by sun and salt
function gvWrack(P,C,gw,rg){
  for(let i=0;i<C.length-1;){const k=2+Math.floor(rg()*4),SW=[],WW=[];for(let j=i;j<Math.min(C.length,i+k);j++){const c=C[j];if(SW.length&&Math.hypot(c[0]-C[j-1][0],c[2]-C[j-1][2])>1.1)break;
      const w=0.12+rg()*0.3,ax=c[0]+c[3]*w,az=c[2]+c[4]*w,bx=c[0]-c[3]*w,bz=c[2]-c[4]*w,ya=gw(ax,az),yb=gw(bx,bz);SW.push(V3(c[0],(ya+yb)/2+0.03,c[2]));WW.push(V3(c[3]*w,(ya-yb)/2,c[4]*w));}
    if(SW.length>1&&rg()<0.7)gvStrip(P,SW,WW,gvShade(SD_C.weed,0.85+rg()*0.3,rg));i+=Math.max(1,SW.length-1)+Math.floor(rg()*3);} // the band, in patches
  for(let i=0;i<C.length;i++){const c=C[i],tx=-c[4],tz=c[3];
    if(rg()<0.85)for(let k=0,n=2+Math.floor(rg()*4);k<n;k++){const x=c[0]+(rg()-0.5)*1.4+c[3]*(rg()-0.5)*0.6,z=c[2]+(rg()-0.5)*1.4+c[4]*(rg()-0.5)*0.6,r=0.05+rg()*0.1;P.push(part(G.sph(r,5,3),x,gw(x,z)+r*0.2,z,gvShade(rg()<0.5?SD_C.weed:SD_C.weedO,0.85+rg()*0.3,rg),{r:[0,rg()*TAU,0],s:[1.3,0.35,0.8]}));}
    if(rg()<0.6){const x=c[0]+(rg()-0.5),z=c[2]+(rg()-0.5),a=rg()*TAU,SC=[],SWd=[];for(let j=0;j<4;j++){const px=x+Math.cos(a)*j*0.3+(rg()-0.5)*0.1,pz=z+Math.sin(a)*j*0.3+(rg()-0.5)*0.1;SC.push(V3(px,gw(px,pz)+0.03,pz));SWd.push(V3(-Math.sin(a)*0.035,0,Math.cos(a)*0.035));}gvStrip(P,SC,SWd,SD_C.weedO);} // a strand of weed
    if(rg()<0.22){const x=c[0]+(rg()-0.5)*1.4,z=c[2]+(rg()-0.5)*1.4,y=rg()*TAU;if(rg()<0.6)gvCone(P,V3(x,gw(x,z)+0.05,z),V3(Math.cos(y),0.05,Math.sin(y)),0.16+rg()*0.1,0.06,gvShade(SD_C.cork,0.75+rg()*0.25,rg),rg);
      else P.push(part(G.sph(0.05+rg()*0.03,5,4),x,gw(x,z)+0.04,z,gvShade(SD_C.seed,0.8+rg()*0.3,rg)));} // a cone or a seed, stranded
    if(i%16===8&&rg()<0.7){const L=1.8+rg()*2.5,a=Math.atan2(tz,tx)+(rg()-0.5)*0.8,dx=Math.cos(a)*L/2,dz=Math.sin(a)*L/2,r=0.1+rg()*0.1,A=V3(c[0]-dx,gw(c[0]-dx,c[2]-dz)+r*0.8,c[2]-dz),B=V3(c[0]+dx,gw(c[0]+dx,c[2]+dz)+r*0.8,c[2]+dz);
      jSeg(P,A,B,r,r*0.85,6,gvShade(SD_C.drift,0.9+rg()*0.15,rg));for(let k=0;k<4;k++){const o=jDir(rg()*TAU,(rg()-0.3)*1.2);jSeg(P,A,A.clone().add(o.multiplyScalar(0.3+rg()*0.4)),r*0.35,r*0.15,4,SD_C.drift);}}} // a log, its root plate's stubs
  return P;}
// ---------- planting the strand ----------
const SDT={meshes:/** @type {import('three').Mesh[]} */([]),tris:0,seen:/** @type {Array<[string,number,number]>} */([]),at:/** @type {number[]} */([])}; // seen: the line-up, [name, x, z]; at: the strand's point and its seaward normal [x, z, nx, nz]
window.strand=function(){if(mode!=='play'||!player.clade)return 'start a game first';if(SDT.meshes.length){gvClear(SDT);return 'the strand cleared';}
  const t0=performance.now(),p=player.pos,X0=p.x,Z0=p.z,rg=mulberry(0x57a2),HW=TIDE_A1;let seed=0x5d17;const tr=()=>mulberry(seed+=7919);
  // the strand: the nearest ring round the player with a point at spring high water and the sea below it within 60 m; on it, the gentlest
  let S=null;for(let r=0;r<=400&&!S;r+=4){const na=Math.max(1,Math.round(r*TAU/4));for(let k=0;k<na;k++){const a=k/na*TAU,x=X0+Math.cos(a)*r,z=Z0+Math.sin(a)*r;if(Math.abs(sampleH(x,z)-HW)>0.4)continue;
      const gx=sampleH(x+2,z)-sampleH(x-2,z),gz=sampleH(x,z+2)-sampleH(x,z-2),gl=Math.hypot(gx,gz);if(gl<1e-3)continue;const nx=-gx/gl,nz=-gz/gl;
      if(sampleH(x+nx*40,z+nz*40)>-0.5&&sampleH(x+nx*60,z+nz*60)>-0.5)continue;if(!S||gl<S.g)S={x:x,z:z,nx:nx,nz:nz,g:gl};}}
  if(!S)return 'no strand within 400 m: go to a shore (the stage\'s windward strand: tp(4973,-523); a sheltered one: tp(-12363,9853))';
  const ux=-S.nx,uz=-S.nz,tx=-S.nz,tz=S.nx,yaw0=Math.atan2(-uz,ux),HS=(x,z)=>sampleH(x,z);
  // where the shore reaches height hT, a metres along it: from the strand's point along the shore, then inland (or seaward) to the height
  const find=(a,hT)=>{const x0=S.x+tx*a,z0=S.z+tz*a,h=s=>HS(x0+ux*s,z0+uz*s)-hT;let best=null;
    for(let s=-80;s<120;s+=2){const h0=h(s),h1=h(s+2);if(h0<0&&h1>=0&&(best===null||Math.abs(s)<Math.abs(best)))best=s;}if(best===null)return null;
    let lo=best,hi=best+2;for(let k=0;k<8;k++){const m=(lo+hi)/2;if(h(m)<0)lo=m;else hi=m;}const s=(lo+hi)/2;return [x0+ux*s,z0+uz*s];};
  const slope=(x,z)=>Math.hypot(HS(x+1,z)-HS(x-1,z),HS(x,z+1)-HS(x,z-1))/2,taken=[];
  const clear=(q,r)=>{for(const t of taken)if((t[0]-q[0])*(t[0]-q[0])+(t[1]-q[1])*(t[1]-q[1])<(t[2]+r)*(t[2]+r))return false;return true;};
  const spot=(a,h0,h1,r,maxSl)=>{for(let k=0;k<12;k++){const q=find(a+(k?(rg()-0.5)*6:0),lerp(h0,h1,k?rg():0.5));if(!q||!clear(q,r)||slope(q[0],q[1])>maxSl)continue;return q;}return null;};
  const gfn=(x,z,yaw)=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),b=HS(x,z);return (lx,lz)=>HS(x+lx*cy+lz*sy,z-lx*sy+lz*cy)-b;};
  const L=[],cnt={tide:0,creeper:0,mat:0,shrub:0,lean:0,stilt:0},seen=SDT.seen;seen.length=0;
  const put=(B,q,r,dy,yj)=>{const yaw=yaw0+(rg()-0.5)*(yj||0);gvPut(L,B(gfn(q[0],q[1],yaw)),q[0],q[1],yaw,X0,Z0,dy);taken.push([q[0],q[1],r]);};
  const KIND=/** @type {Array<[string,string,number,number,number,number,number,(g:any)=>any[]]>} */([ // name, count's key, along, h from, h to, room, steepest, builder
    ['the tidewood re-read','tide',-24,-0.8,2.2,2.5,1.2,g=>gvTidewoodB(tr(),5+rg()*2.5,g)],['the creeper','creeper',-9,HW+0.5,HW+2,1.5,1.5,g=>gvCreeperB(tr(),2+rg()*1.5,g)],
    ['the succulent mat','mat',-4,HW+0.8,HW+3,1,3,g=>gvSucMatB(tr(),0.7+rg()*0.6,g)],['the spray shrub','shrub',1,HW+2,HW+5,2.2,1.2,g=>gvSprayB(tr(),1+rg()*0.9,g)],
    ['the leaning crown','lean',9,HW+5,HW+9,4,1,g=>gvCoastB(tr(),8+rg()*3,g)],['the tree on stilts','stilt',19,HW+4,HW+8,3,1,g=>gvStiltB(tr(),5.5+rg()*2.5,g)]]);
  // the line-up, from the sea up and left to right as one faces the shore: one of each near the strand's point; the wrack's line through it
  for(const u of KIND){const q=spot(u[2],u[3],u[4],u[5],u[6]);if(!q)continue;put(u[7],q,u[5],u[1]==='tide'?0:u[1]==='lean'||u[1]==='stilt'?-0.15:-0.03,u[1]==='shrub'?0.3:0);cnt[u[1]]++;seen.push([u[0],q[0],q[1]]);}
  const C=[];for(let a=-45;a<=45;a+=0.7){const q=find(a,HW+0.5+0.25*Math.sin(a*0.21));if(!q)continue;
    const gx=HS(q[0]+1,q[1])-HS(q[0]-1,q[1]),gz=HS(q[0],q[1]+1)-HS(q[0],q[1]-1),gl=Math.hypot(gx,gz)||1;C.push([q[0]-X0,HS(q[0],q[1]),q[1]-Z0,gx/gl,gz/gl]);}
  if(C.length){gvWrack(L,C,(fx,fz)=>HS(fx+X0,fz+Z0),rg);const m=C[C.length>>1];seen.splice(1,0,['the wrack',m[0]+X0,m[2]+Z0]);}
  // the rest, along 90 m of the shore in their bands
  const more=/** @type {Array<[number,string]>} */([[4,'tide'],[9,'creeper'],[11,'mat'],[9,'shrub'],[2,'lean'],[2,'stilt']]);
  for(const [n,k] of more){const u=KIND.find(v=>v[1]===k);if(!u)continue;for(let i=0;i<n;i++){const a=k==='tide'?-40+rg()*25:-45+rg()*90,q=spot(a,u[3],u[4],u[5],u[6]);if(!q)continue;put(u[7],q,u[5],k==='tide'?0:k==='lean'||k==='stilt'?-0.15:-0.03,k==='shrub'?0.3:0);cnt[k]++;}}
  SDT.at=[S.x,S.z,S.nx,S.nz];gvMerge(L,X0,Z0,SDT);shsDirty=true;
  const f=new Float64Array(NF);sample(S.x,S.z,f);const sub=f[FI.sub],ex=f[FI.expo],eye=[S.x+S.nx*6-tx*8,S.z+S.nz*6-tz*8];
  return 'the strand at '+gvTp([S.x,S.z],0)+' ('+(sub>0.55?'rock':'sand')+', sub '+sub.toFixed(2)+'; '+(ex>0.7?'windward':ex<0.4?'lee':'half open')+', expo '+ex.toFixed(2)+'): '+cnt.tide+' tidewoods, '+cnt.creeper+' creepers, '+cnt.mat+' succulent mats, '+cnt.shrub+
    ' spray shrubs, '+cnt.lean+' leaning crowns, '+cnt.stilt+' trees on stilts, the wrack along '+Math.round(C.length*0.7)+' m — '+Math.round(SDT.tris/1000)+'k triangles, '+Math.round(performance.now()-t0)+' ms. From the sea up: '+
    seen.map(q=>q[0]+' '+gvTp([q[1],q[2]],0)).join('; ')+'. To look along it from the water: '+gvTp(eye,-2)+'. strand() again clears it';};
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
