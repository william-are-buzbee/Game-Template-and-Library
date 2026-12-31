// ---------- where big rock will stand (v11.NNN; ARCHIPELAGO.md "Where rock will stand") ----------
// The person, 30 Dec 2026: "we might end up sticking huge slabs of basalt in the right spots or other rocks, so keep that in mind". Nothing is built here yet: these are the spots, by what made the ground, and
// the way to ask for them. Four kinds, `k`:
//   'front'  a lava flow's edge or its front (world.js lavaStep), T m high: broken slabs along the lip, clinker blocks at the foot
//   'gully'  a rain-cut valley's side (vlyCut) steep enough to be bare, T the valley's depth there: beds of flows standing out as ledges
//   'scar'   a great slide's headwall and sides (R.coll), T how far the ground went down: the biggest faces
//   'head'   a headland: land under LDG.head.top m with the sea on more than LDG.head.sea of the ring LDG.head.r m round it: outcrops the surf has cleaned
// ledgeAt(x, z, o): the kind at a spot ('' where none), with h the ground, sl its slope (rise over run), nx, nz the way down it, T, and age (log₁₀ years: under about 4 the rock is still bare). ledgeSites(x0, z0, x1, z1, k): every
// spot of a box, or those of one kind — at most one to a square of LDG.g m of the world, moved on to the lip where it is a front — each with q, a number of its own from 0 to 1: take those with q under the
// share wanted. No list is kept, and it is the same whatever is asked first, so a cell can ask for its own box as it is built (about 0.1 ms a square). Nothing calls them in the game yet
const LDG={g:48,e:4,front:{T:2.5,sl:0.4},wall:{cut:20,sl:0.6},head:{r:90,n:12,sea:0.55,h:1.5,top:45}},_ldO=_islNew();
function ledgeAt(x,z,o){o=o||{};let R=null,h=-1e9;for(const i of recsAt(x,z)){const Q=ISLANDS[i];if(!Q.land)continue;const dx=x-Q.x,dz=z-Q.z,m=Q.reach*Q.sc;if(dx*dx+dz*dz>m*m||recLoc(Q,dx,dz)>1.3*Q.land.r)continue;const y=islandH(Q,x,z,_ldO);if(y>h){h=y;R=Q;}}
  o.k='';o.x=x;o.z=z;o.h=sampleH(x,z);o.sl=0;o.nx=1;o.nz=0;o.T=0;o.d=0;o.age=0;if(!R||o.h<LDG.head.h)return o;
  islandH(R,x,z,_ldO);const e=LDG.e,F=LDG.front,W=LDG.wall,K=LDG.head,T=_lvs.T,d=_lvs.d,cut=_lvs.cut,sc=_lvs.scar,gx=(sampleH(x+e,z)-sampleH(x-e,z))/(2*e),gz=(sampleH(x,z+e)-sampleH(x,z-e))/(2*e),s=Math.hypot(gx,gz);
  o.sl=s;o.age=_ldO.age;if(s>0){o.nx=-gx/s;o.nz=-gz/s;}
  if(sc>0.02&&sc<0.98&&s>W.sl){o.k='scar';o.T=_lvs.down;return o;}
  if(cut>W.cut&&s>W.sl){o.k='gully';o.T=cut;return o;}
  if(T>F.T){o.T=T;o.d=d;if(Math.abs(d)<0.9*T+1&&s>F.sl){o.k='front';return o;}}
  if(o.h<K.top){let n=0;for(let i=0;i<K.n;i++){const a=(i+0.5)/K.n*TAU;if(sampleH(x+K.r*Math.cos(a),z+K.r*Math.sin(a))<0)n++;}if(n>K.sea*K.n){o.k='head';o.T=o.h;}}
  return o;}
function ledgeSites(x0,z0,x1,z1,k){const g=LDG.g,L=[];for(let j=Math.floor(z0/g);j<z1/g;j++)for(let i=Math.floor(x0/g);i<x1/g;i++){const A=i&255,B=j&255,x=(i+0.15+0.7*hash(A,B+17))*g,z=(j+0.15+0.7*hash(A+91,B))*g;if(x<x0||x>=x1||z<z0||z>=z1)continue;
    let o=ledgeAt(x,z,null);if(!o.k&&o.T>LDG.front.T&&Math.abs(o.d)<0.5*g)o=ledgeAt(x+o.nx*o.d,z+o.nz*o.d,null); // on to the lip, down the slope or up it
    if(!o.k||(k&&o.k!==k))continue;o.q=hash(A+37,B+53);L.push(o);}
  return L;}
