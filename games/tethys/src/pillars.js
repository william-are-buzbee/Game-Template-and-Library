// pillars.js — basalt columns (v11.397, ROCKS.md step 2), the jumble over them and the broken rock under them (v11.398). Lava that pooled thick cooled slowly, shrank, and cracked from the top and the bottom inwards into
// six-sided columns, whole and upright (Svartifoss, the Giant's Causeway, Los Órganos). A shield is mostly thin flows, which crack into rubble, so columns are one flow
// among the many a wall cuts through, and only where it pooled.
//
// Two things draw them and they are one set of columns. A column stands straight up, so which column a point belongs to is a question about x and z alone: one lattice over
// the whole world. The ground's own shader asks it a pixel at a time (PIL_GLSL: the ray to the pixel walked through the columns that would stand there, so they have tops,
// sides and light of their own), in the cells', the far regions' and the horizon's ground alike; near you the same columns stand solid (chunks.js placePillars, one prism each,
// with a collider), and past PIL.far they sink into the ground they are painted on. So nothing appears, grows or changes place as you come nearer.
//
// Every rule below is written twice, for the shader and for the processor, beside each other. test/pillars_page.js holds the two together, test/pillars.js what stands to what is painted.
const PIL={
  t:34,thin:[0.4,3],       // m: a pooled flow's greatest thickness; the thinnest of them, as a share of it; and m, where one has run out
  w:2.6,                   // m, a column flat to flat. The slower a flow cools the wider its columns: thirty metres of lava gives them about this
  share:0.2,seed:1913,     // of all flows, how many pooled, never two running; the draw that says which (this one spreads them over the heights the islands' walls have)
  pond:{len:430,air:[0.44,0.72],sea:[0.5,0.78],y:[-12,12]}, // where along the wall one had pooled, and how deep: a lens, by noise over len m; fewer under the sea, where lava mostly breaks up into pillows
  tier:[0.3,0.78,7],       // the wall has broken a flow's columns back in one step (this share of places), in two, or in three; m: one thinner than this in one
  grp:[24,4],              // columns: the size of a place with one number of steps, and of a buttress
  jit:0.7,drop:1.1,snap:[0.8,0.55], // how unevenly a step runs; m: a column's top broken down by up to; and past this draw one snapped off lower, by up to this share of its step
  sill:[1.9,0.4,1.2,0.2,1.6], // a first column goes down into the ground (this many of its rises, and m), but no farther below the floor than m, a share of the thickness, and by how much more from one buttress to the next: on a sheer wall it hangs clear, for what lay under it was softer
  cap:{at:0.62,front:0.88,jit:[0.13,2.2],tilt:[0.12,0.7],whole:0.75,lost:0.18}, // v11.398, the jumble over the columns (the flow's top, cooled fast and every way at once): from this share of the flow up; how high it stands at the front, the rest falling back to the wall; how unevenly, a share of the thickness and at most m; its blocks' slopes; how many are four columns wide; how many buttresses have lost theirs from the front
  shard:[0.8,1.7,0.6,1.8,0.3], // m, the jumble's shards: across, along; how unlike in lightness; how much of that runs across each one's own face, hollow as broken basalt is; how dark the crack round some of them (round all of them it was paving)
  fall:{d:6.5,lean:0.5,jit:1.7,p:0.95,sl:[1.7,3.2],step:0.3}, // v11.398, broken rock banked against the feet: from m below the first column's ground (in a flow 12 m thick; a thinner one's from less) up to it, at this share of the ground's own steepness, how unevenly, m; how much of the ground it covers, and the slopes (rise over run) between which it no longer lies; the share of the steps' tops with a piece on them
  lap:[0.87,0.35],         // shares of how much the ground rises across a column: one stands though its own middle is this far below the floor; and its top is this far over it. So a thin flow on a steep face is a row, not a comb
  on:[0.15,0.6],           // how much of a bare steep face the ground must be: columns begin, a hand high, and stand whole
  heap:{every:6,rest:0.75,step:4,run:96,fall:70,n:[8,0.5],r:[4.5,0.09],h:[1.4,0.09],len:[0.8,3.1],shard:0.3}, // v11.398, the heaps under them (far.js colHeaps): one source every so many m along a flow's floor; the slope broken rock rests at (37 degrees); m a step of its way down, and at most; m of height over which half as much again is dust; pieces in a heap, its radius and its height, m, each and what a metre of the flow's thickness adds; a piece's half length, m; how many are blocks of the jumble
  tone:[1.02,0.28,0.84],foot:0.22,under:0.6,// a column's lightness against the rock's colour: the least, and what its own draw adds; the jumble's against theirs; how much darker at the foot of a step (17 m down); its underside
  far:[405,95],            // m: the solid ones' end, and over how much of it they sink
  px:[0.35,0.9,1.6,3.2]     // m a pixel: single columns go from the first to the second, in shares of w; the steps from the third to the fourth, in metres
};
const PIL_ROW=PIL.w*Math.sqrt(3)/2,PIL_R=PIL.w/Math.sqrt(3);

// ---------- the draws ----------
// an exact hash of two whole numbers, 0–1: the same bits on the processor and on any GPU
function pilI(a,b){let h=Math.imul(a|0,0x27d4eb2d)^Math.imul(b|0,0x165667b1);h^=h>>>15;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return (h>>>8)/16777216;}
// the shader's value noise (scene.js ROCK_L_PARS rkH, rkN) in its own 32-bit arithmetic: within 0.005 of any GPU's, so a flow's edge is within half a metre
const pilH=(function(){const f=Math.fround,A=f(0.1031),B=f(0.1030),C=f(33.33),fr=v=>v-Math.floor(v),M=new Map();
  return function(i,j){const k=i*4096+j;let v=M.get(k);if(v!==undefined)return v;let x=f(fr(f(i*A))),y=f(fr(f(j*B)));const d=f(f(x*f(y+C))+f(y*f(x+C)));x=f(x+d);y=f(y+d);v=fr(f(f(x+y)*x));if(M.size>4096)M.clear();M.set(k,v);return v;};})();
function pilN(x,y){const xi=Math.floor(x),yi=Math.floor(y);let u=x-xi,v=y-yi;const i=xi-4096*Math.floor(xi/4096),j=yi-4096*Math.floor(yi/4096),i1=(i+1)&4095,j1=(j+1)&4095;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(pilH(i,j),pilH(i1,j),u),lerp(pilH(i,j1),pilH(i1,j1),u),v);}
// which flows pooled, by their number up from −64: fixed, so the shader is given the answer
const PIL_SET=(function(){const S=[];for(let i=-64;i<64;i++)S.push(!S[S.length-1]&&pilI(i,PIL.seed)<PIL.share/(1-PIL.share)?1:0);return S;})();
const pilSel=i=>i>=-64&&i<64?PIL_SET[i+64]:0;
// how far the flows wander from level here, m (the layers' own warp: scene.js ROCK_L)
function pilWarp(x,z){const L=ROCK_L;return L.warp[0]*2*(pilN(x/L.len[0],z/L.len[0])-0.5)+L.warp[1]*2*(pilN(x/L.len[1]+31,z/L.len[1]+31)-0.5);}
// how thick flow i lies at a place, m; 0: it did not reach here
function pilPond(x,z,i,y){const P=PIL.pond,k=smooth(P.y[0],P.y[1],y),t=PIL.t*lerp(PIL.thin[0],1,pilI(i,77))*smooth(lerp(P.sea[0],P.air[0],k),lerp(P.sea[1],P.air[1],k),pilN(x/P.len+i*17+5,z/P.len+i*11+3));return t<PIL.thin[1]?0:t;}
// the column (q, r) whose own ground is h, rising by up to `rise` to its corner, in a flow t m thick whose floor is at b0 there; w: how much of a bare steep face. Its top at its middle; −1e9: none stands.
// PIL_O: its foot; its top's slope along x and z; and from what height up it is jumble, not column (all of a fallen piece is)
const PIL_O={foot:0,kx:0,kz:0,cap:0};
function pilTilt(g,m){const a=TAU*((g*64)%1),k=lerp(PIL.cap.tilt[0],PIL.cap.tilt[1],(g*4096)%1)*m;PIL_O.kx=Math.cos(a)*k;PIL_O.kz=Math.sin(a)*k;}
function pilTop(q,r,h,rise,b0,t,w){const G=PIL.grp,C=PIL.cap,F=PIL.fall,O=PIL_O;if(t<1.3+rise||h>=b0+t||h<b0-F.d-PIL.lap[0]*rise||w<=PIL.on[0])return -1e9;
  const a=pilI(q,r),d=(a*64)%1,e=(a*4096)%1,k=smooth(PIL.on[0],PIL.on[1],w);O.kx=O.kz=0;
  if(h<b0-PIL.lap[0]*rise){const D=F.d*Math.min(1,t/12);if(d>=F.p*(1-smooth(F.sl[0],F.sl[1],rise/PIL_R))*(1-smooth(0.3,1,(b0-PIL.lap[0]*rise-h)/D)))return -1e9;O.foot=O.cap=-1e9;pilTilt(a,k);return h+k*Math.max(0.3+e,(b0-h)*(1-F.lean)+(e-0.5)*F.jit);} // broken rock under the floor
  const b=pilI(Math.floor(q/G[1])+7000,Math.floor(r/G[1])),c=pilI(Math.floor(q/G[0]),Math.floor(r/G[0])+9000),tc=t*C.at,n=tc<PIL.tier[2]||c<PIL.tier[0]?1:c<PIL.tier[1]?2:3,s=tc/n;
  O.foot=b0-Math.min(PIL.sill[0]*rise+PIL.sill[1],PIL.sill[2]+PIL.sill[3]*t+PIL.sill[4]*b);O.cap=1e9;const l=clamp(Math.ceil((h-b0)/s+(n>1?(b-0.5)*PIL.jit+(a-0.5)*0.16:0)),1,n);
  if(l>=n&&((b*64)%1>=C.lost||h>b0+tc)){ // the jumble on it: a block of its own, or its share of one four columns wide
    const qb=Math.floor(q/2),rb=Math.floor(r/2),B=pilI(qb+11000,rb),wh=B<C.whole,g=wh?(B*256)%1:a;pilTilt(g,k);O.cap=b0+tc+(a-0.5)*0.5;let y=b0+t*lerp(C.front,1,clamp((h-b0)/t,0,1))+(g-0.5)*2*Math.min(C.jit[0]*t,C.jit[1]);
    if(wh){const dq=q-qb*2-0.5,dr=r-rb*2-0.5;y+=(O.kx*(dq+dr*0.5)*PIL.w+O.kz*dr*PIL_ROW);}
    return y<h+0.2?-1e9:lerp(h,y,k);}
  let top=b0+s*l-(PIL.drop*a+PIL.snap[1]*s*smooth(PIL.snap[0],1,d));
  if(top<h+0.25+PIL.lap[1]*rise){if(l>=n)return -1e9;top+=s;}
  if(e<F.step){O.cap=top;pilTilt(a,k);top+=0.4+1.3*d;} // a piece lying on the step
  return lerp(h,top,k);}
// may the ground here hold such a flow: the volcano's own rock, not a reef's
const pilAble=f=>clamp(1-1.6*f[FI.lime],0,1);

// ---------- the same, for the shader ----------
const PIL_GLSL=()=>{const P=PIL,n=v=>v.toFixed(5),m=[0,1,2,3].map(k=>{let b=0;for(let i=0;i<32;i++)if(PIL_SET[k*32+i])b|=1<<i;return (b>>>0)+'u';});return ''+
  'float pilI(ivec2 p){uint h=uint(p.x)*0x27d4eb2du^uint(p.y)*0x165667b1u;h^=h>>15;h*=0x85ebca6bu;h^=h>>13;h*=0xc2b2ae35u;h^=h>>16;return float(h>>8)/16777216.0;}\n'+
  'bool pilSel(float i){int k=int(i)+64;if(k<0||k>=128)return false;uint m=k<32?'+m[0]+':k<64?'+m[1]+':k<96?'+m[2]+':'+m[3]+';return ((m>>uint(k&31))&1u)==1u;}\n'+
  'float pilPond(vec2 p,float i,float y){float k=smoothstep('+n(P.pond.y[0])+','+n(P.pond.y[1])+',y),t='+n(P.t)+'*mix('+n(P.thin[0])+',1.0,pilI(ivec2(int(i),77)))*smoothstep(mix('+n(P.pond.sea[0])+','+n(P.pond.air[0])+',k),mix('+n(P.pond.sea[1])+','+n(P.pond.air[1])+',k),rkN(p/'+n(P.pond.len)+'+vec2(i*17.0+5.0,i*11.0+3.0)));return t<'+n(P.thin[1])+'?0.0:t;}\n'+
  // a column's side: y up it, e from its middle (0) to its edge (1), a its draw, px m a pixel: the crack at the edge, the cross-joints, each length's own tone
  'float pilSide(float y,float e,float a,float px){float l=1.2+1.9*a,s=y/l+a*37.0,i=floor(s),f=s-i,d=(1.0-e)*'+n(P.w/(2*Math.sqrt(3)))+',j=min(f,1.0-f)*l;'+
  'return (1.0+0.16*(pilI(ivec2(int(i),int(a*4096.0)))-0.5)*(1.0-smoothstep(0.3,0.9,px/l)))*(1.0-0.5*(1.0-smoothstep(0.02,0.14+px,d))*min(1.0,0.3/px))*(1.0-0.3*(1.0-smoothstep(0.02,0.07+px,j))*min(1.0,0.12/px));}\n'+
  'float pilFlat(float d,float px){return 1.12*(1.0-0.4*(1.0-smoothstep(0.02,0.14+px,d))*min(1.0,0.3/px));}\n'+ // its top: d m from its rim
  // the jumble (v11.398): shattered into shards, each block's lying its own way (a Voronoi pattern of cells SH m by m, each its own tone): s, m along the wall (east or north, so one pattern runs from block to block) and up it, or on a top east and north; k, the block's own slope, which says which way they lie
  'float pilHack(vec2 s,vec2 k,float px){if(px>0.9)return '+n(P.tone[2])+';float a=fract(dot(k,vec2(3.7,5.3))+0.5),z=(a-0.5)*2.6,c=cos(z),n=sin(z),e=9.0,g=9.0,t=0.5;vec2 w=vec2(0.0),q=vec2(c*s.x-n*s.y,n*s.x+c*s.y)/vec2('+n(P.shard[0])+','+n(P.shard[1])+'),i=floor(q),f=q-i;int b=int(a*64.0+0.5)*131;'+
  'for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y);float h=pilI(ivec2(i+o)+ivec2(b,0));o+=vec2(fract(h*16.0),fract(h*4096.0))-f;float d=dot(o,o);if(d<e){g=e;e=d;t=h;w=o;}else g=min(g,d);}'+
  'return '+n(P.tone[2])+'*(1.0+'+n(P.shard[2])+'*(t-0.5+'+n(P.shard[3])+'*dot(w,vec2(fract(t*64.0),fract(t*1024.0))-0.5))*(1.0-smoothstep(0.3,0.9,px)))*(1.0-'+n(P.shard[4])+'*(1.0-smoothstep(0.0,0.05+px,sqrt(g)-sqrt(e)))*step(0.6,fract(t*256.0))*min(1.0,0.12/px));}\n'+
  // the way such a face looks: rough, so hardly its own side's (f), more the wall's (o) and its block's (k)
  'vec3 pilRough(vec2 f,vec2 o,vec2 k){vec2 q=mix(f,o,0.75)-k*0.5;return normalize(vec3(q.x,0.4,q.y));}\n'+
  'vec2 pilTilt(float g,float m){float a=6.2831853*fract(g*64.0);return vec2(cos(a),sin(a))*mix('+n(P.cap.tilt[0])+','+n(P.cap.tilt[1])+',fract(g*4096.0))*m;}\n'+
  // k: its top's slope along x and z; cp: from what height up it is jumble
  'float pilTop(ivec2 c,float h,float rise,float b0,float t,float w,out float a,out float ft,out vec2 k,out float cp){a=pilI(c);ft=b0;k=vec2(0.0);cp=1e9;if(h<b0-'+n(P.fall.d)+'-'+n(P.lap[0])+'*rise||h>=b0+t)return -1e9;vec2 v=vec2(c);float d=fract(a*64.0),e=fract(a*4096.0);'+
  'if(h<b0-'+n(P.lap[0])+'*rise){if(d>='+n(P.fall.p)+'*(1.0-smoothstep('+n(P.fall.sl[0]*PIL_R)+','+n(P.fall.sl[1]*PIL_R)+',rise))*(1.0-smoothstep(0.3,1.0,(b0-'+n(P.lap[0])+'*rise-h)/('+n(P.fall.d)+'*min(1.0,t/12.0)))))return -1e9;ft=cp=-1e9;k=pilTilt(a,w);return h+w*max(0.3+e,(b0-h)*'+n(1-P.fall.lean)+'+(e-0.5)*'+n(P.fall.jit)+');}'+
  'float b=pilI(ivec2(floor(v/'+n(P.grp[1])+'))+ivec2(7000,0)),g=pilI(ivec2(floor(v/'+n(P.grp[0])+'))+ivec2(0,9000)),tc=t*'+n(P.cap.at)+',n=tc<'+n(P.tier[2])+'||g<'+n(P.tier[0])+'?1.0:g<'+n(P.tier[1])+'?2.0:3.0,s=tc/n;'+
  'ft=b0-min('+n(P.sill[0])+'*rise+'+n(P.sill[1])+','+n(P.sill[2])+'+'+n(P.sill[3])+'*t+'+n(P.sill[4])+'*b);float l=clamp(ceil((h-b0)/s+(n>1.5?(b-0.5)*'+n(P.jit)+'+(a-0.5)*0.16:0.0)),1.0,n);'+
  'if(l>n-0.5&&(fract(b*64.0)>='+n(P.cap.lost)+'||h>b0+tc)){vec2 q=floor(v*0.5);float B=pilI(ivec2(q)+ivec2(11000,0));bool wh=B<'+n(P.cap.whole)+';g=wh?fract(B*256.0):a;k=pilTilt(g,w);cp=b0+tc+(a-0.5)*0.5;float y=b0+t*mix('+n(P.cap.front)+',1.0,clamp((h-b0)/t,0.0,1.0))+(g-0.5)*2.0*min('+n(P.cap.jit[0])+'*t,'+n(P.cap.jit[1])+');'+
  'if(wh){vec2 o=v-q*2.0-0.5;y+=dot(k,vec2((o.x+o.y*0.5)*'+n(P.w)+',o.y*'+n(PIL_ROW)+'));}return y<h+0.2?-1e9:mix(h,y,w);}'+
  'float y=b0+s*l-'+n(P.drop)+'*a-'+n(P.snap[1])+'*s*smoothstep('+n(P.snap[0])+',1.0,d);if(y<h+0.25+'+n(P.lap[1])+'*rise){if(l>n-0.5)return -1e9;y+=s;}if(e<'+n(P.fall.step)+'){cp=y;k=pilTilt(a,w);y+=0.4+1.3*d;}return mix(h,y,w);}\n'+
  // p: the ground's point; v: from the eye to it; g: the ground's slope, dy/dx and dy/dz; w: how much of a bare steep face of basalt it is; px: m a pixel there. Gives how much of the pixel is
  // columns, and their light: n the way it faces (shorter than 1 where a pixel holds many: the mean of what it sees), tone its lightness
  'float pilHit(vec3 p,vec3 v,vec2 g,float w,float px,out vec3 n,out float tone){n=vec3(0.0,1.0,0.0);tone=1.0;const float F='+n(P.t)+',W='+n(P.w)+',R='+n(PIL_ROW)+';'+
  'float rw=rkW(p.xz),u=(p.y+rw)/F,i=floor(u);if(!pilSel(i)){i+=u-i>0.5?1.0:-1.0;if(!pilSel(i))return 0.0;}'+
  'float T=pilPond(p.xz,i,p.y),sl=length(g),rise=min(sl*'+n(PIL_R)+',9.0);if(T<1.3+rise||w<='+n(P.on[0])+')return 0.0;w=smoothstep('+n(P.on[0])+','+n(P.on[1])+',w);float b0=i*F-rw,vh=length(v.xz);u=(p.y-b0)/T;vec2 o=-g/max(sl,1e-3);'+
  'float aS=sl*max(-dot(v.xz,o),0.0),aT=max(-v.y,0.0),far=smoothstep('+n(P.px[2])+','+n(P.px[3])+',px),one=1.0-smoothstep('+n(P.px[0]*P.w)+','+n(P.px[1]*P.w)+',px);'+
  'vec3 nm=vec3(o.x*0.93*aS,aT,o.y*0.93*aS)/max(aS+aT,1e-3);float e=max(px/T,0.02),in1=smoothstep(-e,e,u)*(1.0-smoothstep(1.0-e,1.0+e,u)),mt='+n(P.tone[0]+P.tone[1]*0.5-0.12)+'*mix(1.0,'+n(P.tone[2])+',smoothstep('+n(P.cap.at)+'-e,'+n(P.cap.at)+'+e,u));'+
  'if(far>=1.0){n=nm;tone=mt;return w*in1;}'+
  'float kk=dot(g,v.xz)-v.y;if(kk<0.03)return 0.0;'+ // edge on, or from behind
  'float s=-min((T+1.5)*w/kk,44.0/max(vh,0.05)),sE=0.6*W/max(vh,0.2);vec2 x=p.xz+v.xz*s;float y=p.y+v.y*s;'+
  'vec2 c;c.y=x.y/R;c.x=x.x/W-c.y*0.5;vec3 h3=vec3(c.x,c.y,-c.x-c.y),q3=floor(h3+0.5),d3=abs(q3-h3);if(d3.x>d3.y&&d3.x>d3.z)q3.x=-q3.y-q3.z;else if(d3.y>d3.z)q3.y=-q3.x-q3.z;c=q3.xy;'+
  'vec2 m=x-vec2((c.x+c.y*0.5)*W,c.y*R),fn=o;float a=0.0,ft=0.0,cp=0.0;vec2 k=vec2(0.0);bool hit=false;'+
  'for(int it=0;it<26;it++){vec2 cc=x-m-p.xz;float t=pilTop(ivec2(c),p.y+dot(g,cc),rise,b0,T,w,a,ft,k,cp),tm=t+dot(k,m);'+
  'if(y<=tm&&y>=ft){float f=dot(m,vec2(-fn.y,fn.x));n=y>cp?pilRough(fn,o,k):vec3(fn.x,0.0,fn.y);tone=(y>cp?pilHack(vec2(abs(o.x)>abs(o.y)?x.y:x.x,y),k,px):pilSide(y,min(abs(f)/'+n(P.w/(2*Math.sqrt(3)))+',1.0),a,px))*(1.0-'+n(P.foot)+'*clamp((tm-y)/17.0,0.0,1.0));hit=true;break;}'+
  // out through which of its six sides
  'vec3 dn=vec3(v.x,0.5*v.x+0.8660254*v.z,-0.5*v.x+0.8660254*v.z),en=vec3(m.x,0.5*m.x+0.8660254*m.y,-0.5*m.x+0.8660254*m.y),sg=sign(dn),tt=(0.5*W-sg*en)/max(abs(dn),1e-5);float ts=min(tt.x,min(tt.y,tt.z));'+
  'float y1=y+v.y*ts;if(t>-1e8&&y>tm&&y1<tm+dot(k,v.xz)*ts){float tq=(tm-y)/(v.y-dot(k,v.xz));m+=v.xz*tq;if(k!=vec2(0.0)){n=normalize(vec3(-k.x,1.0,-k.y));tone=1.12*pilHack(x+v.xz*tq,k,px);hit=true;break;}vec3 em=abs(vec3(m.x,0.5*m.x+0.8660254*m.y,-0.5*m.x+0.8660254*m.y));tone=pilFlat(0.5*W-max(em.x,max(em.y,em.z)),px);hit=true;break;}'+
  'if(t>-1e8&&v.y>0.0&&y<ft&&y1>ft&&s+(ft-y)/v.y<0.0){n=vec3(0.0,-1.0,0.0);tone='+n(P.under)+';hit=true;break;}'+ // from below, its foot
  's+=ts;if(s>sE)break;vec2 st;if(tt.x<=ts){st=vec2(sg.x,0.0);fn=vec2(-sg.x,0.0);}else if(tt.y<=ts){st=vec2(0.0,sg.y);fn=-sg.y*vec2(0.5,0.8660254);}else{st=vec2(-sg.z,sg.z);fn=-sg.z*vec2(-0.5,0.8660254);}'+
  'x+=v.xz*ts;y=y1;m+=v.xz*ts-vec2((st.x+st.y*0.5)*W,st.y*R);c+=st;}'+
  'if(!hit)return far*w*in1;tone*='+n(P.tone[0])+'+'+n(P.tone[1])+'*mix(0.5,a,one);if(n.y<0.1&&n.y>-0.5)n=mix(vec3(o.x*0.93,0.0,o.y*0.93),n,one);n=mix(n,nm,far);tone=mix(tone,mt,far);return mix(1.0,w*in1,far);}\n';};

// The sun on them (n: the way a column's face looks; N: the ground's; both in the light's own frame, s towards it): where the ground itself faces away from it, the mountain stands between, and neither a top nor a side is lit
const PIL_SUN=(n,N,s)=>'{float ps=max(dot('+n+','+s+'),0.0);'+n+'-='+s+'*ps*(1.0-smoothstep(-0.04,0.08,dot('+N+','+s+')));}';

// ---------- the solid ones' shape ----------
// a hexagonal prism, unit radius (corner to centre) and unit tall from its foot at y 0, flat across x as the lattice's cells are; its sides in two lengths, a column's and the jumble's over it, which meet at y 0.5 here and where aVar says there (scene.js pillarMaterial).
// aP: across a side −1 to 1, and 0, or 3 on the jumble's; on the top 0 at the middle to 1 at the rim, and 1; on the foot 2
function pilGeo(){const pos=[],nrm=[],ap=[],C=k=>[Math.cos((k+0.5)*TAU/6),Math.sin((k+0.5)*TAU/6)];
  const v=(x,y,z,nx,ny,nz,a,b)=>{pos.push(x,y,z);nrm.push(nx,ny,nz);ap.push(a,b);};
  for(let k=0;k<6;k++){const a=C(k),b=C(k+1),nx=Math.cos((k+1)*TAU/6),nz=Math.sin((k+1)*TAU/6);
    for(const [y0,y1,p] of [[0,0.5,0],[0.5,1,3]]){v(a[0],y0,a[1],nx,0,nz,-1,p);v(a[0],y1,a[1],nx,0,nz,-1,p);v(b[0],y1,b[1],nx,0,nz,1,p);v(a[0],y0,a[1],nx,0,nz,-1,p);v(b[0],y1,b[1],nx,0,nz,1,p);v(b[0],y0,b[1],nx,0,nz,1,p);}
    v(0,1,0,0,1,0,0,1);v(b[0],1,b[1],0,1,0,1,1);v(a[0],1,a[1],0,1,0,1,1);v(0,0,0,0,-1,0,0,2);v(a[0],0,a[1],0,-1,0,0,2);v(b[0],0,b[1],0,-1,0,0,2);}
  const g=new THREE.BufferGeometry(),c=new Float32Array(pos.length).fill(1);
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(ap,2));g.computeBoundingSphere();return g;}
