// basalt.js — new lava where it ran into the sea (v11.NNN, ROCKS.md "Built: new lava in the sea"): the ground's own part of it. What lies on that ground, cut, is lava.js's
// The person, 31 Dec 2026: "I also think basalt underwater (especially to make the area where the lava flowed down more interesting, assuming that's where the basalt would be) is a great idea too." A flow that reaches the sea does four things, and this writes them in the order they happen:
//   1. It builds the shore out: a **delta**, flat and black, its edge a cliff the surf keeps breaking. Each tube's mouth makes a fan of its own (NL.fan), a delta is two to four of them, and pieces of its edge have fallen in (bite), whole or half way (tier).
//   2. What breaks off and what shatters in the water falls in front of it, and lies as steep as loose rock can: the **front**, 35 to 40 degrees (Moore and others 1973), down to the old sea floor.
//   3. Lava that comes out under the water goes on down over the old floor as **tongues**: thick, round-backed, steep at the nose. Each is walked down the slope by the ground itself (nlWalk), so it goes round a rise and into a hollow, as lava does.
//   4. Between two of them the old floor is left, a trough, and what the sea sheds gathers there: sand.
// A place, then, has its causes and no picture: NL.coasts says which shores have had lava lately (a volcano's record, and the angles of its shore), and the rest is drawn from each one's own number. **To give another young coast the same, add it to that list.**
// It is asked by sample() (world.js), after the islands' own ground and before the ground's conditions. The old deltas of those shores (region.js rgSlumps, `dl`) are not made there. Everything is in world metres, in a frame of each delta's own: the record's angle and radius run together where a coast turns in, as it does all round this arm's bay.
const NL={on:true,coasts:/** @type {any[]} */([['m168',0.44,0.535]]),
  slot:[880,0.3,0.4],      // one delta to so many metres of shore, set in it from this share on and over that one
  calm:[-46,150],          // no delta where the old floor is deeper than this so far out: the lava ran on down
  fan:{n:[3,5],r:[58,120],foot:[-9,-25],wide:[170,340],root:0.55}, // how many fans, how wide each, how deep the old floor is at its edge, how far to either side of the middle they spread, and how much of that already at the shore
  top:[3,8.5],lean:0.013,  // the bench: how high its edge stands, m, and its fall toward the sea
  bite:{n:[1,4],r:[16,46]},tier:{w:[16,34],d:[1.4,3.4],p:0.5}, // what has fallen in; what has only sunk: how wide a strip behind the edge, how far, along how much of it
  cliff:[2.2,-2.2,1.6],    // the edge's face: over how many metres, to what level, and how that varies
  front:[0.7,0.84],toe:2.4,rib:[2.6,1/17,1/60], // the rubble's slope, rise over run; how it meets the floor; its ribs and chutes
  rag:[3.4,1/11,7,1/37],   // how the edge wanders: straight pieces some 11 m long, and slower
  tongue:{n:[4,7],w:[12,26],T:[4.4,8.5],L:[110,400],deep:-85,old:0.5,top:-1.4,step:9,turn:0.55}, // how many to a delta, half as wide, how thick, how long, no deeper; the share laid down some centuries earlier; planed by the surf there; the walk's stride, and how far it may turn at one
  tube:{T:5.4,w:15,L:[45,104],r:[3.1,4.1],from:20,pit:9,step:8.5,gap:[0.42,0.62],fill:0.5,crust:1.5}, // a tube the lava ran out of: in a tongue at least so thick and so wide, so long, half as wide, from so far down the tongue; its upper end fallen in for so far, its roof in lengths of a stride, one fallen at about the middle; what lies on its floor, and how thick its roof
  sand:[20,5],pale:0.5,    // the sand between tongues: from how far off one to how near; how much of it is the reef's crumbs and shells, not black
  calm2:[0.75,300,520]};   // the old ridges of those shores (SLP.rib) are lower near the land, by so much, the troughs between them filled since: whole to so far out, none past there
const NL_O={h:0,n:0,bare:0,sub:0,sand:0,age:0,k:0},NL_Q=new Map(),NL_0={d:[],t:[],n:0},NL_L={i:NaN,j:NaN,L:NL_0},NL_SQ=48;
let NL_TB=true,NL_C=null,NL_OFF=0,NL_B=[1e9,1e9,-1e9,-1e9]; // NL_C: every delta's place; NL_OFF: 1 the ground with no lava on it, 2 with a delta's own fans and no tongues; NL_B the box they are all in
// the deltas' places along a record's young shores, as the region is made (region.js rgSlumps): only where the old shore runs is asked, nothing of the ground
function nlIn(id,a){if(!NL.on)return false;for(const c of NL.coasts)if(c[0]===id&&a>c[1]&&a<c[2])return true;return false;}
const nlCalm=(V,a,d)=>{let k=0;for(let i=0;i<V.length;i+=2)k=Math.max(k,smooth(V[i],V[i]+0.012,a)*smooth(V[i+1],V[i+1]-0.012,a));const C=NL.calm2;return k>0?1-C[0]*k*smooth(C[2],C[1],d):1;};
function nlPlan(R,id){if(!NL.on)return;for(const c of NL.coasts){if(c[0]!==id)continue;(R.nl||(R.nl=[])).push(c[1],c[2]);const n=Math.ceil((c[2]-c[1])/0.0004),X=[],Z=[],P={x:0,z:0},S=[0];for(let i=0;i<=n;i++){rgShore(R,lerp(c[1],c[2],i/n),P);X.push(P.x);Z.push(P.z);if(i)S.push(S[i-1]+Math.hypot(X[i]-X[i-1],Z[i]-Z[i-1]));}
    const at=s=>{let lo=0,hi=n;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m]<=s)lo=m;else hi=m;}const t=clamp((s-S[lo])/Math.max(1e-6,S[hi]-S[lo]),0,1);return [lerp(X[lo],X[hi],t),lerp(Z[lo],Z[hi],t)];},len=S[n],K=NL.slot,rd=v=>Math.round(v*10)/10;
    for(let i=0;(i+1)*K[0]<=len+K[0]*0.5;i++){const h=mulberry(WB.hashString('lava:'+id+':'+c[1]+':'+i)),s=(i+K[1]+K[2]*h())*K[0];if(s>len)break;const p=at(s),a=at(Math.max(0,s-170)),b=at(Math.min(len,s+170)),l=Math.hypot(b[0]-a[0],b[1]-a[1]);let nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if((p[0]-R.x)*nx+(p[1]-R.z)*nz<0){nx=-nx;nz=-nz;}
      if(!NL_C)NL_C=[];const D={x:rd(p[0]),z:rd(p[1]),nx:Math.round(nx*1e4)/1e4,nz:Math.round(nz*1e4)/1e4,seed:'lava:'+id+':'+i,g:null};NL_C.push(D);NL_B=[Math.min(NL_B[0],D.x-900),Math.min(NL_B[1],D.z-900),Math.max(NL_B[2],D.x+900),Math.max(NL_B[3],D.z+900)];}}}
// a delta: its fans, what has fallen from its edge, and its tongues; made once, the first time any ground near it is asked
function nlMake(D){const h=mulberry(WB.hashString(D.seed+':d')),rd=q=>q[0]+(q[1]-q[0])*h(),r1=v=>Math.round(v*10)/10,was=NL_OFF,G=D.g={ok:false,c:[],b:[],t:[],x:D.x,z:D.z,nx:D.nx,nz:D.nz,T:rd(NL.top),s:rd(NL.front),e:h()*200,R:0};NL_OFF=1;
  const at=(u,v)=>[D.x+D.nx*u-D.nz*v,D.z+D.nz*u+D.nx*v],y=(u,v)=>{const p=at(u,v);return sampleH(p[0],p[1]);};
  const F=NL.fan,W=rd(F.wide),n=Math.round(rd(F.n));if(y(NL.calm[1],0)>NL.calm[0])for(let i=0;i<n;i++){const v=n>1?(-1+2*(i+0.15+0.7*h())/n)*W*0.75:0,r=rd(F.r),foot=rd(F.foot);let u=20;while(u<330&&y(u,v)>foot)u+=6;if(u>=330&&y(u,v)>foot)u=200+90*h();const p=at(Math.max(u-r,-20),v),b=at(-70,v*F.root);G.c.push([r1(p[0]),r1(p[1]),r1(r),r1(b[0]),r1(b[1])]);G.R=Math.max(G.R,Math.hypot(u,v)+r+60);}
  G.ok=G.c.length>0;
  if(G.ok){const B=NL.bite,edge=(k,a)=>{const c=G.c[k];return [c[0]+Math.cos(a)*c[2],c[1]+Math.sin(a)*c[2]];},out=Math.atan2(D.nz,D.nx),free=(p,m)=>G.c.every(c=>nlFan(c,p[0],p[1])>-m);
    for(let i=0,m=Math.round(rd(B.n));i<m;i++){const r=rd(B.r),p=edge(Math.floor(h()*n),out+(h()-0.5)*2.4);if(free(p,2))G.b.push([r1(p[0]+D.nx*r*0.55),r1(p[1]+D.nz*r*0.55),r1(r)]);}
    NL_OFF=2;NL_ONE.d[0]=G;const K=NL.tongue,m=Math.round(rd(K.n));for(let i=0;i<m*4&&G.t.length<m;i++){const k=Math.floor(h()*n),a=out+(h()-0.5)*2,p=edge(k,a),q=[h(),h(),h(),h(),h()];if(!free(p,5)||G.t.some(t=>Math.hypot(t.p[0]-p[0],t.p[1]-p[1])<58))continue;const T=nlWalk(p[0]+Math.cos(a)*9,p[1]+Math.sin(a)*9,Math.cos(a),Math.sin(a),lerp(K.L[0],K.L[1],q[0]),lerp(K.w[0],K.w[1],q[1]),lerp(K.T[0],K.T[1],q[2]*0.6+q[1]*0.4),q[3]*200);T.old=q[4]<K.old?1:0;G.t.push(T);}}
  nlTube(G,h);NL_OFF=was;return G;}
// the tube of a delta: in the young tongue whose roof would lie shallowest, of those thick, wide and long enough. A trough in the ground, open above; lava.js puts the crust back over it
function nlTube(G,h){const K=NL.tube,r=lerp(K.r[0],K.r[1],h()),g=h(),e=h();let B=null,by=-46;for(const t of G.t){if(t.T<K.T||t.w<K.w||t.L<K.from+K.L[0])continue;const s1=Math.min(t.L+1,K.from+lerp(K.L[0],K.L[1],e)),k=Math.min(t.n-1,Math.round(s1/NL.tongue.step)),y=sampleH(t.p[k*3],t.p[k*3+1]);if(y>by){by=y;B=[t,s1];}}
  if(!B)return;const t=B[0],n=Math.floor((B[1]-K.from-K.pit)/K.step),s1=K.from+K.pit+n*K.step;t.old=0;t.tube={s0:K.from,s1:s1,end:s1>t.L-10,r:r,n:n,gap:n>5?Math.floor(n*lerp(K.gap[0],K.gap[1],g)):-1};G.tube=t;t.lobe=t.lobe.filter(c=>{let m=1e9;for(let k=0;k<t.n;k++)if(t.p[k*3+2]<s1+20)m=Math.min(m,Math.hypot(t.p[k*3]-c[0],t.p[k*3+1]-c[1]));return m>c[2]+6;});}
// how much light is left on the floor of one at (x, z): whole under a fallen roof and at its ends
function nlShade(x,z){if(NL_C===null||x<NL_B[0]||x>NL_B[2]||z<NL_B[1]||z>NL_B[3])return 1;let o=1;const L=nlHere(x,z);for(const [T,a,b] of L.t){const U=T.tube;if(!U)continue;nlOn(T,a,b,x,z);if(NL_S.d>U.r+1.5)continue;const s=(NL_S.s-NL.tube.from-NL.tube.pit)/NL.tube.step,m=Math.min(s,U.n-s,U.gap<0?99:Math.max(U.gap-s,s-U.gap-1));if(m>-0.6)o=Math.min(o,lerp(1,0.3,smooth(-0.6,1.3,m)));}return o;}
// where (x, z) is along a tongue and how far from its line
const NL_S={s:0,d:0};
function nlOn(T,a,b,x,z){const P=T.p;let m=1e9;for(let k=a;k<=b;k++){const ax=P[k*3],az=P[k*3+1],ux=P[k*3+3]-ax,uz=P[k*3+4]-az,t=clamp(((x-ax)*ux+(z-az)*uz)/(ux*ux+uz*uz),k===T.n-2?0:0,k===T.n-2?3:1),d=(x-ax-ux*t)**2+(z-az-uz*t)**2;if(d<m){m=d;NL_S.s=P[k*3+2]+t*NL.tongue.step;}}NL_S.d=Math.sqrt(m);}
const NL_ONE={d:[null],t:[],n:1}; // the ground with one delta's fans on it: what its tongues are walked down
// a tongue walked down the ground from (x, z), headed (dx, dz): p its line, [x, z, metres from its start]
function nlWalk(x,z,dx,dz,L,w,T,e){const K=NL.tongue,p=[x,z,0],g=11;let s=0;while(s<L){const gx=sampleH(x+g,z)-sampleH(x-g,z),gz=sampleH(x,z+g)-sampleH(x,z-g),l=Math.hypot(gx,gz);if(l>0.01){const f=K.turn*Math.min(1,l/(0.25*2*g));dx=lerp(dx,-gx/l,f);dz=lerp(dz,-gz/l,f);}const b=0.5*(vnoise(s/47+e,e*1.7)-0.5),q=Math.hypot(dx,dz)||1,c=Math.cos(b),n=Math.sin(b),ux=dx/q,uz=dz/q;dx=ux*c-uz*n;dz=uz*c+ux*n;x+=dx*K.step;z+=dz*K.step;s+=K.step;x=Math.round(x*100)/100;z=Math.round(z*100)/100;p.push(x,z,s);if(sampleH(x,z)<K.deep)break;}
  const lobe=[];const n=p.length/3;for(let i=0,m=Math.floor(s/75);i<m;i++){const k=Math.min(n-2,2+Math.floor(hash(i+31,Math.floor(e)+7)*(n-3))),sd=hash(i+77,Math.floor(e)+3)<0.5?-1:1,X=p[k*3+3]-p[k*3],Z=p[k*3+4]-p[k*3+1],l=Math.hypot(X,Z)||1,r=w*(0.55+0.3*hash(i+5,Math.floor(e)));lobe.push([p[k*3]-Z/l*sd*w*0.85+X/l*4,p[k*3+1]+X/l*sd*w*0.85+Z/l*4,r]);} // where it broke out at its side
  return {p:p,n:n,L:s,w:w,T:T,e:e,lobe:lobe,old:0};}
// what may touch the ground of a square of NL_SQ m
function nlHere(x,z){const K=NL_L,i=Math.floor(x/NL_SQ),j=Math.floor(z/NL_SQ);if(K.i===i&&K.j===j)return K.L;const key=(i+524288)*1048576+(j+524288);let L=NL_Q.get(key);
  if(!L){L=NL_0;const cx=(i+0.5)*NL_SQ,cz=(j+0.5)*NL_SQ,m=NL_SQ*0.71;for(const D of NL_C){if(Math.abs(D.x-cx)>820||Math.abs(D.z-cz)>820)continue;const G=D.g||nlMake(D);if(!G.ok)continue;let d=1e9;for(const c of G.c)d=Math.min(d,nlFan(c,cx,cz));if(d<m+90){if(L===NL_0)L={d:[],t:[],n:1};L.d.push(G);}
      for(const T of G.t){let a=-1,b=-1;const q=m+T.w*1.5+NL.sand[0]+4;for(let k=0;k<T.n;k++)if(Math.hypot(T.p[k*3]-cx,T.p[k*3+1]-cz)<q+NL.tongue.step){if(a<0)a=k;b=k;}if(a>=0||T.lobe.some(c=>Math.hypot(c[0]-cx,c[1]-cz)<m+c[2]+NL.sand[0])){if(L===NL_0)L={d:[],t:[],n:1};L.t.push([T,Math.max(0,a-1),b<0?-1:Math.min(T.n-2,b)]);}}}
    if(NL_Q.size>16384)NL_Q.clear();NL_Q.set(key,L);}
  K.i=i;K.j=j;K.L=L;return L;}
// how far (x, z) is out from a delta's edge, m, under 0 on it: its fans run together, less what has fallen from them, the line broken
const nlRag=(x,z,e)=>{const g=NL.rag,a=x*g[1]+e,b=z*g[1]+7,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,q=(p,o)=>hash((i+p)&255,(j+o)&255);return g[0]*2*(lerp(lerp(q(0,0),q(1,0),u),lerp(q(0,1),q(1,1),u),v)-0.5)+g[2]*(vnoise(x*g[3]+e,z*g[3]+31)-0.5);};
// (how far out from a fan: a finger from the shore, its end round)
const nlFan=(c,x,z)=>{const ux=c[3]-c[0],uz=c[4]-c[1],px=x-c[0],pz=z-c[1],t=clamp((px*ux+pz*uz)/(ux*ux+uz*uz),0,1),a=px-ux*t,b=pz-uz*t;return Math.sqrt(a*a+b*b)-c[2]*(1-0.2*t);};
function nlOut(G,x,z){let d=1e9;for(const c of G.c){const q=nlFan(c,x,z);d=d>1e8?q:-smax(-d,-q,16);}if(d>90)return d;for(const b of G.b)d=smax(d,b[2]-Math.hypot(x-b[0],z-b[1]),3);return d+nlRag(x,z,G.e);}
// the lava at a point, over the ground h: NL_O.h the ground, n how much of it is new lava, bare how much of that is too steep, too loose or too raw for anything to have settled, sub its substrate, sand the sand in the troughs beside it, age log10 of its years, k over 0 where any of this is
function nlAt(L,x,z,h){const o=NL_O;o.h=h;o.n=o.bare=o.sub=o.sand=o.k=0;o.age=1.2;let y=h;
  for(let q=0;q<L.d.length;q++){const G=L.d[q],d=nlOut(G,x,z);if(d>85)continue;const C=NL.cliff,v=x*-G.nz+z*G.nx,rb=NL.rib,f0=C[1]+C[2]*2*(vnoise(v/29+G.e,G.e)-0.5);let t;
    if(d<=C[0]){const K=NL.tier,w=lerp(K.w[0],K.w[1],vnoise(v/90+G.e,3)),s=smooth(0.56,0.6,vnoise(v/75+31,G.e+x*0.003))*smooth(w+1.2,w-1.2,-d),top=G.T+NL.lean*Math.max(0,-d)+0.9*(vnoise(x/31+G.e,z/31)-0.5)-s*lerp(K.d[0],K.d[1],vnoise(v/60,G.e+9));t=d<=0?top:lerp(top,f0,d/C[0]);}
    else{const e=d-C[0],r=smooth(1,14,e);t=f0-G.s*e+r*rb[0]*2*(vnoise(v*rb[1]+G.e,e*rb[2])-0.5);}
    const g=smax(y,t,NL.toe),up=smooth(0.15,1.2,g-y);if(g>y){y=g;}if(up>0){o.n=Math.max(o.n,up);o.bare=Math.max(o.bare,up);o.sub=lerp(o.sub,d>C[0]?0.8:0.96,up);o.k=1;}
    if(d>6&&y===h||up<1&&d>6)o.sand=Math.max(o.sand,smooth(26,4,h-t)*0.9);}
  let e0=-1e9,rise=0,old=0,side=0,cut=0;for(let q=0;q<L.t.length;q++){const [T,a,b]=L.t[q],P=T.p;let e=-1e9,w=T.w;for(let k=a;k<=b;k++){const ax=P[k*3],az=P[k*3+1],ux=P[k*3+3]-ax,uz=P[k*3+4]-az,l2=ux*ux+uz*uz,t=clamp(((x-ax)*ux+(z-az)*uz)/l2,0,1),dx=x-ax-ux*t,dz=z-az-uz*t,s=P[k*3+2]+t*NL.tongue.step,wd=T.w*(0.82+0.36*vnoise(s/33+T.e,T.e)+0.22*smooth(T.L-3.2*T.w,T.L-T.w,s)),r=wd-Math.sqrt(dx*dx+dz*dz);if(r>e){e=r;w=wd;}}
    for(const c of T.lobe){const r=c[2]-Math.hypot(x-c[0],z-c[1]);if(r>e){e=r;w=c[2];}}
    e+=1.5*(vnoise(x/7+T.e,z/7)-0.5);if(e>e0)e0=e;if(e<=0)continue;const k=T.T*0.8,u=Math.min(1,e/k),up=T.T*(0.86*Math.sqrt(1-(1-u)*(1-u))+0.14*(1-Math.pow(1-Math.min(1,e/w),2)))*(w<T.w*0.8?0.75:1);if(up>rise){rise=up;old=T.old;side=smooth(0.3,0.62,e/w);}}
  if(NL_TB&&rise>0)for(let q=0;q<L.t.length;q++){const T=L.t[q][0],U=T.tube;if(!U)continue;nlOn(T,L.t[q][1],L.t[q][2],x,z);const s=NL_S.s;if(s<U.s0-2||s>U.s1+(U.end?20:9))continue;const c=smooth(U.r+1.3,U.r+0.3,NL_S.d)*smooth(U.s0-2,U.s0+5,s)*(U.end?1:smooth(U.s1+9,U.s1+2,s));if(c>cut){cut=c;}}
  if(cut>0)rise=lerp(rise,Math.min(rise,NL.tube.fill),cut);
  if(e0>-NL.sand[0]&&e0<=0)o.sand=Math.max(o.sand,smooth(-NL.sand[0],-NL.sand[1],e0));
  if(rise>0){const c=NL.tongue.top,g=y+rise,up=smooth(0.1,1,rise);y=g>c?Math.max(y,c-0.25*Math.exp(c-g)):g;o.n=Math.max(o.n,up);o.bare=lerp(o.bare,old?1-side:1,up);o.sub=lerp(o.sub,0.97,up);if(old)o.age=lerp(1.2,2.6,up);o.sand*=1-up;if(cut>0){const c=smooth(0.8,1,cut);o.n*=1-c;o.bare*=1-c;o.sand=Math.max(o.sand,c);}o.k=1;}
  if(o.sand>0){o.sand*=smooth(-3.5,-6.5,y);if(o.sand>0)o.k=1;}
  o.h=y;return o;}
