// physics.js — contact. Colliders in a per-cell hash (spheres, capsules, bobbing pads), body shapes (capsules) for every
// creature and the player, verlet chains for arms, tails and tentacles (simulated, collided and skinned into one mesh per
// creature every frame at near LOD), body-to-body contact between creatures and the player, and the disturbance lists
// the sway shader (flora bending out of the way) and the marine snow (displaced water) read.
// Everything here works in world units on plain {x,y,z} objects; nothing allocates per frame. (len3 instead of
// Math.hypot: hypot is several times slower in V8 and this file is the frame's hot loop.)
const len3=(x,y,z)=>Math.sqrt(x*x+y*y+z*z);

// ---------- colliders ----------
// A cell owns its solids and a 2D hash over xz (HB-unit buckets; a solid is entered into every bucket its footprint
// touches, so a query reads only the buckets under the point). Types: 0 sphere {x,y,z,r}; 1 capsule {x,y,z,x2,y2,z2,r};
// 2 pad {x,y,z,r,h,ox,oz,inst}: a horizontal disc of half-thickness h that rides the wave at (ox,oz) and dips under load;
// 3 ellipsoid {x,y,z,m,mi,br}: the unit sphere through an affine map (m: its 3x3, column-major; mi: the inverse) — fans;
// 4 rock {x,y,z,pl,br}: a dodecahedron through an affine map, as its twelve world-space planes (pl: nx,ny,nz,d per face).
// Every dodecahedral rock (boulders, the lumps of heaps, sheets, stacks and ledges) is one, exact to its
// stretch and tilt. v9's spheres took the shortest axis of a lump and left the long one open; v9.1's ellipsoids left the
// corners and edges out (a dodecahedron's vertices stand 26% past its inradius — six units on a 24 m heap).
const HB=16,HN=Math.ceil(CELL/HB)+1;
function makeHash(){return new Array(HN*HN).fill(null);}
function hashAdd(ch,s,x0,x1,z0,z1){
  const i0=clamp(Math.floor((x0-ch.x0)/HB),0,HN-1),i1=clamp(Math.floor((x1-ch.x0)/HB),0,HN-1),j0=clamp(Math.floor((z0-ch.z0)/HB),0,HN-1),j1=clamp(Math.floor((z1-ch.z0)/HB),0,HN-1);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*HN+i;(ch.hash[k]||(ch.hash[k]=[])).push(s);}
}
function solidBound(ch,x,y,z,r){ch.solidR=Math.max(ch.solidR,r);const c=ch.sphere.center,d=len3(x-c.x,y-c.y,z-c.z)+r;if(d>ch.sphere.radius)ch.sphere.radius=d;}
function addSolid(ch,x,y,z,r){const s={t:0,x:x,y:y,z:z,r:r};ch.solids.push(s);hashAdd(ch,s,x-r,x+r,z-r,z+r);solidBound(ch,x,y,z,r);}
function addCapsule(ch,x,y,z,x2,y2,z2,r){const s={t:1,x:x,y:y,z:z,x2:x2,y2:y2,z2:z2,r:r};ch.solids.push(s);hashAdd(ch,s,Math.min(x,x2)-r,Math.max(x,x2)+r,Math.min(z,z2)-r,Math.max(z,z2)+r);solidBound(ch,(x+x2)/2,(y+y2)/2,(z+z2)/2,r+len3(x-x2,y-y2,z-z2)/2);}
function addPad(ch,x,y,z,r,h,ox,oz,inst){const s={t:2,x:x,y:y,z:z,r:r,h:h,ox:ox,oz:oz,inst:inst};ch.solids.push(s);hashAdd(ch,s,x-r,x+r,z-r,z+r);solidBound(ch,x,y,z,r+2);}
// W: the 16 elements of the world matrix that carries the unit sphere onto the rock (a Matrix4's elements).
function addEllipsoid(ch,W){
  const m=new Float32Array([W[0],W[1],W[2],W[4],W[5],W[6],W[8],W[9],W[10]]),mi=new Float32Array(9);
  const a=m[0],b=m[3],c=m[6],d=m[1],e=m[4],f=m[7],g=m[2],h=m[5],i=m[8]; // rows: (a b c / d e f / g h i)
  const A=e*i-f*h,B=-(d*i-f*g),C=d*h-e*g,det=a*A+b*B+c*C;if(Math.abs(det)<1e-9)return;
  const id=1/det;mi[0]=A*id;mi[3]=-(b*i-c*h)*id;mi[6]=(b*f-c*e)*id;mi[1]=B*id;mi[4]=(a*i-c*g)*id;mi[7]=-(a*f-c*d)*id;mi[2]=C*id;mi[5]=-(a*h-b*g)*id;mi[8]=(a*e-b*d)*id;
  const br=Math.max(len3(m[0],m[1],m[2]),len3(m[3],m[4],m[5]),len3(m[6],m[7],m[8]));
  const s={t:3,x:W[12],y:W[13],z:W[14],m:m,mi:mi,br:br};ch.solids.push(s);hashAdd(ch,s,s.x-br,s.x+br,s.z-br,s.z+br);solidBound(ch,s.x,s.y,s.z,br);
}
// A dodecahedron of circumradius 1 (three's DodecahedronGeometry(1,0)) has these twelve face normals; its inradius is
// DINR. W maps it into the world (the 16 elements of a Matrix4: the lump's own transform, then the instance's); each face
// plane n.x <= DINR becomes ((W^-T n) . (p - c)) <= DINR, normalised.
const DN=(function(){const t=(1+Math.sqrt(5))/2,out=[];for(const a of [1,-1])for(const b of [1,-1]){out.push([a,0,b*t]);out.push([0,a*t,b]);out.push([a*t,b,0]);}return out.map(v=>{const l=Math.hypot(v[0],v[1],v[2]);return [v[0]/l,v[1]/l,v[2]/l];});})();
const DINR=0.7946544723; // the inradius of a dodecahedron of circumradius 1 (flora.js rockGeo builds the drawn rock on the same figure)
function addRock(ch,W){
  const a=W[0],d=W[1],g=W[2],b=W[4],e=W[5],h=W[6],c=W[8],f=W[9],i=W[10]; // rows (a b c / d e f / g h i) of the 3x3
  const A=e*i-f*h,B=-(d*i-f*g),C=d*h-e*g,det=a*A+b*B+c*C;if(Math.abs(det)<1e-9)return;
  const id=1/det;
  // the inverse, by rows: r0=(A, -(b*i-c*h), (b*f-c*e)) ...; W^-T n = (col0 of Winv . n, col1 . n, col2 . n) = (rows of Winv^T)
  const i00=A*id,i01=-(b*i-c*h)*id,i02=(b*f-c*e)*id,i10=B*id,i11=(a*i-c*g)*id,i12=-(a*f-c*d)*id,i20=C*id,i21=-(a*h-b*g)*id,i22=(a*e-b*d)*id;
  const cx=W[12],cy=W[13],cz=W[14],pl=new Float32Array(48);
  for(let k=0;k<12;k++){const n=DN[k];let nx=i00*n[0]+i10*n[1]+i20*n[2],ny=i01*n[0]+i11*n[1]+i21*n[2],nz=i02*n[0]+i12*n[1]+i22*n[2];const nl=len3(nx,ny,nz);nx/=nl;ny/=nl;nz/=nl;
    pl[k*4]=nx;pl[k*4+1]=ny;pl[k*4+2]=nz;pl[k*4+3]=DINR/nl+nx*cx+ny*cy+nz*cz;}
  const br=Math.max(len3(W[0],W[1],W[2]),len3(W[4],W[5],W[6]),len3(W[8],W[9],W[10]));
  const s={t:4,x:cx,y:cy,z:cz,pl:pl,br:br};ch.solids.push(s);hashAdd(ch,s,cx-br,cx+br,cz-br,cz+br);solidBound(ch,cx,cy,cz,br);
}
// Lumps: {x,y,z,r,s,rot} (a rock lump: a dodecahedron of circumradius r, stretched s and tilted rot, through m) or
// {x,y,z,r} (a plain sphere of radius r*rs through m's translation).
const LM4=new THREE.Matrix4(),LQ=new THREE.Quaternion(),LE=new THREE.Euler(),LV=new THREE.Vector3(),LS=new THREE.Vector3();
function lumpMatrix(l,m){LE.set(l.rot[0],l.rot[1],l.rot[2]);LQ.setFromEuler(LE);LV.set(l.x,l.y,l.z);LS.set(l.s[0]*l.r,l.s[1]*l.r,l.s[2]*l.r);LM4.compose(LV,LQ,LS);if(m)LM4.premultiply(m);return LM4.elements;}
function addLumps(ch,lumps,m,rs){for(const l of lumps){if(l.s)addRock(ch,lumpMatrix(l,m));else{T4.set(l.x,l.y,l.z).applyMatrix4(m);addSolid(ch,T4.x,T4.y,T4.z,l.r*rs);}}}
// A flora instance's colliders from its entry's `col` (local unit space) through the instance matrix. Capsule radii scale
// with the xz scale, spheres with the mean scale. Pads (rafts) become discs that follow the instance's bob.
function addFloraSolids(ch,f,m,x,y,z,inst,soft){ // soft: a swaying plant — its solids are flagged fl, so a push against them is a brush, not a knock (audio.js)
  const n0=ch.solids.length,e=m.elements,sx=len3(e[0],e[1],e[2]),sy=len3(e[4],e[5],e[6]),sz=len3(e[8],e[9],e[10]),sm=(sx+sy+sz)/3,sh=(sx+sz)/2;
  if(f.col)for(const c of f.col){
    if(c.s){T4.set(c.s[0],c.s[1],c.s[2]).applyMatrix4(m);addSolid(ch,T4.x,T4.y,T4.z,c.s[3]*sm);}
    else if(c.e){LV.set(c.e[0],c.e[1],c.e[2]);LS.set(c.e[3],c.e[4],c.e[5]);LQ.identity();LM4.compose(LV,LQ,LS).premultiply(m);addEllipsoid(ch,LM4.elements);}
    else if(c.d){LV.set(0,0,0);LS.set(c.d,c.d,c.d);LQ.identity();LM4.compose(LV,LQ,LS).premultiply(m);addRock(ch,LM4.elements);}
    else{T4.set(c.a[0],c.a[1],c.a[2]).applyMatrix4(m);const ax=T4.x,ay=T4.y,az=T4.z;T4.set(c.b[0],c.b[1],c.b[2]).applyMatrix4(m);addCapsule(ch,ax,ay,az,T4.x,T4.y,T4.z,c.r*sh);}
  }
  if(f.pads)for(const p of f.pads){T4.set(p.x,0,p.z).applyMatrix4(m);addPad(ch,T4.x,T4.y,T4.z,p.r*sh,Math.max(0.12,p.h*sy),x,z,inst);}
  if(soft)for(let k=n0;k<ch.solids.length;k++)ch.solids[k].fl=1;
}
// Push p out of every solid near it (pad = the body's radius). Returns true if it moved; vel, if given, loses its inward
// component. extra: a chunk not yet in the grid (used while it is being generated). Pads: a body whose centre is above the
// disc's centre is set down on it (within a short reach, so a body bobbing just over a pad, or a pad rising under one,
// sticks) and `lastPad` says so; a body below is kept under it. A pad seen from the side is nothing.
// whether a ball is in a solid: what solidPush would push it out of (pads apart), and nothing pushed; and those of a cell being built that a ball meets, for one that asks again and again round the same spot (v11.489: a cell's skin asks some hundred thousand times, coral.js rcFit)
function solidHit(s,x,y,z,r){const t=s.t;if(t===2)return false;
  if(t===3||t===4){const dx=x-s.x,dy=y-s.y,dz=z-s.z,bb=s.br+r;if(dx*dx+dy*dy+dz*dz>=bb*bb)return false;
    if(t===4){const pl=s.pl;for(let q=0;q<48;q+=4)if(pl[q]*x+pl[q+1]*y+pl[q+2]*z-pl[q+3]>=r)return false;return true;}
    const mi=s.mi,m=s.m,a=mi[0]*dx+mi[3]*dy+mi[6]*dz,b=mi[1]*dx+mi[4]*dy+mi[7]*dz,c=mi[2]*dx+mi[5]*dy+mi[8]*dz,l=len3(a,b,c);if(l<1e-6)return true;const u=a/l,v=b/l,w=c/l;return (l-1)*len3(m[0]*u+m[3]*v+m[6]*w,m[1]*u+m[4]*v+m[7]*w,m[2]*u+m[5]*v+m[8]*w)<r;}
  let sx=s.x,sy=s.y,sz=s.z;if(t===1){const ex=s.x2-s.x,ey=s.y2-s.y,ez=s.z2-s.z,l2=ex*ex+ey*ey+ez*ez;if(l2>1e-6){const u=clamp(((x-s.x)*ex+(y-s.y)*ey+(z-s.z)*ez)/l2,0,1);sx+=ex*u;sy+=ey*u;sz+=ez*u;}}const R=s.r+r,d2=(x-sx)**2+(y-sy)**2+(z-sz)**2;return d2<R*R&&d2>=1e-6;}
function solidsNear(ch,x,y,z,r,L){L.length=0;const mg=ch.solidR+r;if(!ch.solids.length||x<ch.x0-mg||x>ch.x0+CELL+mg||z<ch.z0-mg||z>ch.z0+CELL+mg)return L;
  const i0=clamp(Math.floor((x-r-ch.x0)/HB),0,HN-1),i1=clamp(Math.floor((x+r-ch.x0)/HB),0,HN-1),j0=clamp(Math.floor((z-r-ch.z0)/HB),0,HN-1),j1=clamp(Math.floor((z+r-ch.z0)/HB),0,HN-1);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const B=ch.hash[j*HN+i];if(B)for(let k=0;k<B.length;k++)if(solidHit(B[k],x,y,z,r)&&L.indexOf(B[k])<0)L.push(B[k]);}return L;}
let lastPad=null,contactK=0; // contactK: what the pushes since it was last cleared moved a point out of — 1 a soft plant, 2 rock or a hard thing (the player clears it, audio.js reads it)
// noPad: ignore pads (the camera).
function solidPush(p,pad,vel,extra,noPad,own){ // own (v11.52): only extra's hash — a cell placing its flora must not read what neighbours happen to be loaded (DESIGN Determinism; test/pool.js found the wisp placed differently by arrival order)
  const ci=cellOf(p.x),cj=cellOf(p.z),A=own?null:nb9(ci,cj);let any=false;lastPad=null; // A: the 3×3 round (v11.149, chunks.js nb9: the last cell's kept)
  for(let pass=0;pass<3;pass++){
    let moved=false;
    for(let n=-1;n<=(own?-1:8);n++){
      let ch;if(n<0)ch=extra;else{ch=A[n];if(!ch)continue;}
      if(ch&&ch.reef&&reefPush(ch,p,pad,vel))moved=true; // v11.404: the reef's own (coral.js)
      if(!ch||!ch.solids.length)continue;
      const mg=ch.solidR+pad;if(p.x<ch.x0-mg||p.x>ch.x0+CELL+mg||p.z<ch.z0-mg||p.z>ch.z0+CELL+mg)continue;
      const i0=clamp(Math.floor((p.x-pad-ch.x0)/HB),0,HN-1),i1=clamp(Math.floor((p.x+pad-ch.x0)/HB),0,HN-1),j0=clamp(Math.floor((p.z-pad-ch.z0)/HB),0,HN-1),j1=clamp(Math.floor((p.z+pad-ch.z0)/HB),0,HN-1);
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const B=ch.hash[j*HN+i];if(!B)continue;
        for(let k=0;k<B.length;k++){const s=B[k];if(WHIRL.on&&s.fl&&whirlLaid(s.x,s.z))continue; // v11.385: a plant a whirlpool has laid flat is not where it stood
          if(s.t===2){
            if(noPad)continue;const dx=p.x-s.x,dz=p.z-s.z,rr=s.r+pad*0.4;if(dx*dx+dz*dz>=rr*rr)continue;
            const cy=s.y+waveH(s.ox,s.oz)-s.inst.dip,top=cy+s.h,bot=cy-s.h;
            if(p.y>=cy){const fy=p.y-pad;
              if(fy<top+0.45&&fy>top-(2*s.h+pad*0.5)&&!(vel&&vel.y>0.6)){p.y=top+pad;moved=true;lastPad=s;if(vel&&vel.y<0)vel.y=0;} // set down on it
              else if(fy<top){const d=Math.sqrt(dx*dx+dz*dz)||1e-3,f=(rr-d)/d;p.x+=dx*f;p.z+=dz*f;moved=true; // too deep to climb on: the rim is a wall
                if(vel){const vn=(vel.x*dx+vel.z*dz)/d;if(vn<0){vel.x-=dx/d*vn;vel.z-=dz/d*vn;}}}}
            else{const hy=p.y+pad;if(hy>bot){p.y=bot-pad;moved=true;if(vel&&vel.y>0)vel.y=0;}} // under it: kept under
            continue;
          }
          if(s.t===4){ // rock: a sphere of radius pad against twelve planes; inside them all, out along the least-penetrated face
            const dx=p.x-s.x,dy=p.y-s.y,dz=p.z-s.z,bb=s.br+pad;if(dx*dx+dy*dy+dz*dz>=bb*bb)continue;
            const pl=s.pl;let best=-1e9,bk=0;
            for(let q=0;q<48;q+=4){const dd=pl[q]*p.x+pl[q+1]*p.y+pl[q+2]*p.z-pl[q+3];if(dd>=pad){best=1e9;break;}if(dd>best){best=dd;bk=q;}}
            if(best>=pad)continue;
            const nx=pl[bk],ny=pl[bk+1],nz=pl[bk+2],f=pad-best;p.x+=nx*f;p.y+=ny*f;p.z+=nz*f;moved=true;contactK|=s.fl?1:2;
            if(vel){const vn=vel.x*nx+vel.y*ny+vel.z*nz;if(vn<0){vel.x-=nx*vn;vel.y-=ny*vn;vel.z-=nz*vn;}}
            continue;
          }
          if(s.t===3){ // ellipsoid: into the unit-sphere frame, out along the ray from the centre to pad clear of the surface
            const dx=p.x-s.x,dy=p.y-s.y,dz=p.z-s.z,bb=s.br+pad;if(dx*dx+dy*dy+dz*dz>=bb*bb)continue;
            const mi=s.mi,m=s.m,qx=mi[0]*dx+mi[3]*dy+mi[6]*dz,qy=mi[1]*dx+mi[4]*dy+mi[7]*dz,qz=mi[2]*dx+mi[5]*dy+mi[8]*dz,ql=len3(qx,qy,qz);
            let ux,uy,uz;if(ql<1e-6){ux=0;uy=1;uz=0;}else{ux=qx/ql;uy=qy/ql;uz=qz/ql;}
            const wx=m[0]*ux+m[3]*uy+m[6]*uz,wy=m[1]*ux+m[4]*uy+m[7]*uz,wz=m[2]*ux+m[5]*uy+m[8]*uz,wl=len3(wx,wy,wz); // local scale along the ray
            if((ql-1)*wl>=pad)continue;
            const k=1+pad/wl;p.x=s.x+wx*k;p.y=s.y+wy*k;p.z=s.z+wz*k;moved=true;contactK|=s.fl?1:2;
            if(vel){let nx=mi[0]*ux+mi[1]*uy+mi[2]*uz,ny=mi[3]*ux+mi[4]*uy+mi[5]*uz,nz=mi[6]*ux+mi[7]*uy+mi[8]*uz;const nl=len3(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl; // the surface normal
              const vn=vel.x*nx+vel.y*ny+vel.z*nz;if(vn<0){vel.x-=nx*vn;vel.y-=ny*vn;vel.z-=nz*vn;}}
            continue;
          }
          let sx=s.x,sy=s.y,sz=s.z;
          if(s.t===1){const ex=s.x2-s.x,ey=s.y2-s.y,ez=s.z2-s.z,l2=ex*ex+ey*ey+ez*ez;if(l2>1e-6){const tt=clamp(((p.x-s.x)*ex+(p.y-s.y)*ey+(p.z-s.z)*ez)/l2,0,1);sx+=ex*tt;sy+=ey*tt;sz+=ez*tt;}}
          const R=s.r+pad,dx=p.x-sx,dy=p.y-sy,dz=p.z-sz,d2=dx*dx+dy*dy+dz*dz;if(d2>=R*R||d2<1e-6)continue;
          const d=Math.sqrt(d2),f=(R-d)/d;p.x+=dx*f;p.y+=dy*f;p.z+=dz*f;moved=true;contactK|=s.fl?1:2;
          if(vel){const vn=(vel.x*dx+vel.y*dy+vel.z*dz)/d;if(vn<0){vel.x-=dx/d*vn;vel.y-=dy/d*vn;vel.z-=dz/d*vn;}}
        }
      }
    }
    if(LU_O!==null&&!own&&!extra&&luPush(p,pad,vel))moved=true; // v11.511: the lava's own, which grow (pillows.js)
    if(CC.on&&ccBody(p,pad,vel))moved=true; // v11.501: the column coast's (columns.js)
    if(!moved)break;any=true;
  }
  return any;
}
// A body is a capsule, not a ball: the centre is pushed out with its radius rc, then the nose and the tail (len along the
// facing, radius rn) are pushed out and carry the body with them, so a finback can't park its snout in a rock. Returns the
// pad the centre landed on, if any.
function bodyPush(p,vel,q,len,rc,rn){
  solidPush(p,rc,vel,null);const pad=lastPad;
  T3.set(0,0,1).applyQuaternion(q);
  T1.copy(p).addScaledVector(T3,len);let ox=T1.x,oy=T1.y,oz=T1.z;if(solidPush(T1,rn,vel,null,true)){p.x+=T1.x-ox;p.y+=T1.y-oy;p.z+=T1.z-oz;}
  T1.copy(p).addScaledVector(T3,-len);ox=T1.x;oy=T1.y;oz=T1.z;if(solidPush(T1,rn,vel,null,true)){p.x+=T1.x-ox;p.y+=T1.y-oy;p.z+=T1.z-oz;}
  lastPad=pad;return pad;
}
// Pads dip under a body and spring back (a little under-damped, so a landing bounces once). The dip is per raft instance,
// written into the instance's aDip attribute (scene.js, the bob materials). Only loaded or still-moving pads are ticked.
const livePads=[];
function loadPad(s,amount){const I=s.inst;I.load=Math.max(I.load,amount);if(!I.live){I.live=true;livePads.push(I);}}
// No FLORA entry sets `pads` since the raft went (v11.16.1), so livePads is empty and this is a length check a frame. The path
// (grow.js vars[].pads, chunks.js f.pads, addPad here) is kept whole: a thing that takes a body’s weight is wanted again (v11.33).
function updatePads(dt){
  for(let i=livePads.length-1;i>=0;i--){const I=livePads[i];
    I.dv+=((I.load-I.dip)*60-I.dv*7)*dt;I.dip+=I.dv*dt;I.load=0;
    const a=I.im.geometry.attributes.aDip;if(a){a.array[I.idx]=I.dip;a.needsUpdate=true;}
    if(Math.abs(I.dip)<0.004&&Math.abs(I.dv)<0.01){I.dip=0;I.dv=0;if(a){a.array[I.idx]=0;a.needsUpdate=true;}I.live=false;livePads.splice(i,1);}
  }
}

// ---------- body shapes ----------
// A builder gives its creature `hit`: capsules {a:[x,y,z],b:[x,y,z],r} in its own unscaled frame (facing +z). Each frame
// the owners near the player get them in world space (shapesW), plus the live segments of their chains. A body in one skin over many links (longback.js) has a capsule to each two of
// them besides its head's, `k0`, `k1` the points of its chain it runs between: it lies where the chain has it, or, far off where nothing moves the chain, straight behind the head as it is
// drawn there. Such a one is `soft`: teeth, arms and points find it, and it pushes nobody, because a link gives way to what it meets by itself (simChain). v11.507
function worldShapes(o){
  const g=o.b.g,e=g.matrix.elements,s=len3(e[0],e[1],e[2]),hit=o.b.hit||[],q=hit.length>1&&hit[1].k0>=0?lkLive(o):null;
  const W=o.shapesW||(o.shapesW=[]),C=o.chainW||(o.chainW=[]);let n=0,m=0;
  const put=(A,i,ax,ay,az,bx,by,bz,r,soft)=>{let w=A[i];if(!w)w=A[i]={ax:0,ay:0,az:0,bx:0,by:0,bz:0,r:0,cx:0,cy:0,cz:0,br:0,own:o,soft:false};w.soft=soft;w.ax=ax;w.ay=ay;w.az=az;w.bx=bx;w.by=by;w.bz=bz;w.r=r;w.cx=(ax+bx)/2;w.cy=(ay+by)/2;w.cz=(az+bz)/2;w.br=r+len3(ax-bx,ay-by,az-bz)/2;};
  for(const h of hit){const a=h.a,b=h.b;if(q!==null&&h.k0>=0){const P=q.pts,i=h.k0*3,j=h.k1*3;put(W,n++,P[j],P[j+1],P[j+2],P[i],P[i+1],P[i+2],Math.max(q.rr[h.k0],q.rr[h.k1-1])*s,true);continue;}
    put(W,n++,e[0]*a[0]+e[4]*a[1]+e[8]*a[2]+e[12],e[1]*a[0]+e[5]*a[1]+e[9]*a[2]+e[13],e[2]*a[0]+e[6]*a[1]+e[10]*a[2]+e[14],
        e[0]*b[0]+e[4]*b[1]+e[8]*b[2]+e[12],e[1]*b[0]+e[5]*b[1]+e[9]*b[2]+e[13],e[2]*b[0]+e[6]*b[1]+e[10]*b[2]+e[14],h.r*s,h.k0>=0);}
  if(o.b.rigs)for(const rig of o.b.rigs)if(rig.solid)for(const c of rig.chains){const P=c.pts;for(let k=0;k<c.n;k++)put(C,m++,P[k*3],P[k*3+1],P[k*3+2],P[k*3+3],P[k*3+4],P[k*3+5],c.r[k],false);}
  W.length=n;C.length=m;
  let br=0,cr=0;for(const w of W){const d=len3(w.cx-o.pos.x,w.cy-o.pos.y,w.cz-o.pos.z)+w.br;if(d>br)br=d;}
  for(const w of C){const d=len3(w.cx-o.pos.x,w.cy-o.pos.y,w.cz-o.pos.z)+w.br;if(d>cr)cr=d;}
  o.bound=br;o.reach=Math.max(br,cr);
}
// A sphere (the player's body) kept out of the capsules of a list (a creature's arms): the arms are simulated against the
// player's body too, so the two meet in the middle and neither passes through the other.
function sphereOutOf(p,R,vel,C){
  for(const w of C){const cd=len3(w.cx-p.x,w.cy-p.y,w.cz-p.z);if(cd>w.br+R)continue;
    const ex=w.bx-w.ax,ey=w.by-w.ay,ez=w.bz-w.az,l2=ex*ex+ey*ey+ez*ez;let qx=w.ax,qy=w.ay,qz=w.az;
    if(l2>1e-6){const tt=clamp(((p.x-w.ax)*ex+(p.y-w.ay)*ey+(p.z-w.az)*ez)/l2,0,1);qx+=ex*tt;qy+=ey*tt;qz+=ez*tt;}
    const dx=p.x-qx,dy=p.y-qy,dz=p.z-qz,d=len3(dx,dy,dz),RR=w.r+R;if(d>=RR||d<1e-5)continue;
    const f=(RR-d)/d;p.x+=dx*f;p.y+=dy*f;p.z+=dz*f;
    if(vel){const vn=(vel.x*dx+vel.y*dy+vel.z*dz)/d;if(vn<0){vel.x-=dx/d*vn;vel.y-=dy/d*vn;vel.z-=dz/d*vn;}}}
}
// closest points of two segments (Ericson); writes the pair into CP
const CP={ax:0,ay:0,az:0,bx:0,by:0,bz:0};
function segSeg(A,B){
  const d1x=A.bx-A.ax,d1y=A.by-A.ay,d1z=A.bz-A.az,d2x=B.bx-B.ax,d2y=B.by-B.ay,d2z=B.bz-B.az,rx=A.ax-B.ax,ry=A.ay-B.ay,rz=A.az-B.az;
  const a=d1x*d1x+d1y*d1y+d1z*d1z,e=d2x*d2x+d2y*d2y+d2z*d2z,f=d2x*rx+d2y*ry+d2z*rz;let s=0,t=0;
  if(a<=1e-8&&e<=1e-8){}
  else if(a<=1e-8){t=clamp(f/e,0,1);}
  else{const c=d1x*rx+d1y*ry+d1z*rz;
    if(e<=1e-8){s=clamp(-c/a,0,1);}
    else{const b=d1x*d2x+d1y*d2y+d1z*d2z,den=a*e-b*b;s=den!==0?clamp((b*f-c*e)/den,0,1):0;t=(b*s+f)/e;
      if(t<0){t=0;s=clamp(-c/a,0,1);}else if(t>1){t=1;s=clamp((b-c)/a,0,1);}}}
  CP.ax=A.ax+d1x*s;CP.ay=A.ay+d1y*s;CP.az=A.az+d1z*s;CP.bx=B.ax+d2x*t;CP.by=B.ay+d2y*t;CP.bz=B.az+d2z*t;
}
// Bodies that touch push apart by their actual shapes, the lighter one moving more (mass ~ size³; a sitting lurker is
// wedged in its rock). Velocities lose the closing component. Moves pos and vel directly and drags the shapes along.
function shiftShapes(o,dx,dy,dz){o.pos.x+=dx;o.pos.y+=dy;o.pos.z+=dz;for(const w of o.shapesW){w.ax+=dx;w.ay+=dy;w.az+=dz;w.bx+=dx;w.by+=dy;w.bz+=dz;w.cx+=dx;w.cy+=dy;w.cz+=dz;}}
function resolveBodies(list){
  for(const o of list)o.cWith=null; // who this body touched this frame (combat.js reads it: a hold's rope stops shortening at the contact)
  for(let i=0;i<list.length;i++){const A=list[i];
    for(let j=i+1;j<list.length;j++){const B=list[j];
      const dd=A.pos.distanceTo(B.pos);if(dd>A.bound+B.bound)continue;
      if((A.hold&&A.hold.b===B)||(B.hold&&B.hold.b===A)||(A.eatB===B&&A.eatF>=frameNo-1)||(B.eatB===A&&B.eatF>=frameNo-1))continue; // eatB: at a mouthful of it (eating.js dine, v11.487);
      // a hold is a joint (combat.js, v11.92): the jaws are on the body — the two are not pushed apart
      const wa=B.mass/(A.mass+B.mass),wb=A.mass/(A.mass+B.mass);
      for(const sa of A.shapesW)if(!sa.soft)for(const sb of B.shapesW){if(sb.soft)continue;
        const cd=len3(sa.cx-sb.cx,sa.cy-sb.cy,sa.cz-sb.cz);if(cd>sa.br+sb.br)continue;
        segSeg(sa,sb);let nx=CP.ax-CP.bx,ny=CP.ay-CP.by,nz=CP.az-CP.bz;const d=len3(nx,ny,nz),R=sa.r+sb.r;if(d>=R)continue;
        A.cWith=B;B.cWith=A;
        if(d<1e-4){nx=A.pos.x-B.pos.x;ny=A.pos.y-B.pos.y;nz=A.pos.z-B.pos.z;const l=len3(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;}else{nx/=d;ny/=d;nz/=d;}
        const pen=R-d;shiftShapes(A,nx*pen*wa,ny*pen*wa,nz*pen*wa);shiftShapes(B,-nx*pen*wb,-ny*pen*wb,-nz*pen*wb);
        const vn=(A.vel.x-B.vel.x)*nx+(A.vel.y-B.vel.y)*ny+(A.vel.z-B.vel.z)*nz;
        if(vn<0){A.vel.x-=nx*vn*wa;A.vel.y-=ny*vn*wa;A.vel.z-=nz*vn*wa;B.vel.x+=nx*vn*wb;B.vel.y+=ny*vn*wb;B.vel.z+=nz*vn*wb;}
      }
    }
  }
}

// ---------- chains ----------
// A chain: n segments from a root that is welded to the owner (pts[0]), rest points restL in the owner's unscaled local
// frame (filled by the creature's anim each frame: the swimming pose), radii r[k] per segment (world), lengths L[k]
// (world). Position-based: each point is pulled toward its rest by a spring, damped by the water, kept at its length
// from the previous point (root-anchored), kept from folding past a joint limit, and pushed out of the ground, the
// solids, and the body shapes it is given (its owner's, the player's, its prey's). When the owner is grabbing, the tips
// are drawn to the prey and the shape contact wraps them around it. sign is the direction the geometry's segments run in
// (+z for arms, -z for a tail behind the head). up is the roll reference in the owner's frame.
// A chain is one shape (v11.258; CLAUDE.md "the shape rule"): every key any chain is given after this is in the literal, in this order, and its
// builder assigns it — never adds it. armRing's ring pose (phi … sp0, parts.js; the appendage's chains take the same, v11.257), makeRig's base,
// the mouth's flag (mouth), a dropped arm (gone, grow: combat.js autotomy), simChain's world rest (rw, made at its first step), and what arms.js keeps on it (feel: a feeler,
// which takes hold of nothing; its side sx, sy; how far it is open and has hold, open and aim; its place on the prey: on, pf, pl; its pose, gw). Each default
// reads as the key's absence did. To v11.257 they were added after, in several orders: 5 hidden classes for 3618 chains at the forest on v11.256
// (SHAPES=1 node test/frames.js, its chains row), every read in simChain, rigSkin and the poses past the shape rule's four.
function makeChain(n,sign,upx,upy,upz,o){
  o=o||{};return {n:n,sign:sign,pts:new Float32Array((n+1)*3),vel:new Float32Array((n+1)*3),restL:new Float32Array((n+1)*3),L:new Float32Array(n),r:new Float32Array(n),rl:new Float32Array(n),rr:new Float32Array(n),up:[upx,upy,upz],ks:o.ks||50,damp:o.damp||9,cosMax:o.cosMax||0.55,fresh:true,touch:0,lastT:-1,bdx:0,bdy:0,bdz:0,
    phi:0,ph:0,z:0,ringR:0,curve:0,z0:0,y0:0,kind:0,dz:0,i:0,sp0:0,curl:0,pin:false,base:0,mouth:false,gone:false,grow:0,rw:null,feel:false,sx:0,sy:0,cy:0,open:0,aim:0,on:false,pf:null,pl:[0,0,0,-1],wd:1,gw:null,bend:null,of:null,lie:0,out:-1,side:1,back:false,hole:null,elbow:0,clasp:false,jaw:0,gape:0,shut:false}; // of: the chain it is part of or hangs from; lie, out, side, back, hole: how it lies in its hole (longback.js; kind 4 are its chains). v11.506: elbow: the joint that is a hinge and bends one way only (0: none; `up` is then the hinge's own line, and the arm's back square to it); clasp: its last link is two leaves that open by jaw, rad (or by gape, what the pose itself asks: a strike at nothing); shut: they have closed on something
}
// A body behind its head (sign −1: the eel's) bends where its head turned (v11.496; the person, 1 Jan 2027: it "needs to have unguiliform swimming (whatever is where you use your whole body to move) in order to be
// effective at turning"). Its rest was straight behind the head and its spring drew it there, so a turn swung the whole length round behind the head: a ring 15 m and more across for 9 m of animal. Now the turn stays
// where it was made: what the head turns is taken by the first joint, and as the body goes forward a bend is handed from joint to joint toward the tail, so each part goes the way the head went; standing still the neck
// folds, and then what is behind it. c.bend: each joint's yaw and pitch (rad) off the one before, which tailPose lays the swim's wave over. over: how many joints take a turn, by shares that add to all of it and leave what is
// behind them where it lay: the first ones bend back and the last of them bends on again, an S in the neck (all of it in one joint threw the whole body sideways by that joint's distance behind the head, 8 m/s at the tail as it
// shook its head). max: the most a joint takes, the rest going on to the next one, and past the last
// the whole swings as it did; ease: 1/s, how it straightens by itself
const BEND={max:0.42,ease:0.25,over:4},BEND_WAS=new Float32Array(80); // BEND_WAS: the bends a step ago, while the next are worked out
function bodyBend(c,e,s,dt){const n=c.n,B=c.bend||(c.bend=new Float32Array(2*n));if(SIM.jump||c.fresh||t-c.lastT>0.25){B.fill(0);return;}
  const T=SIM.dR,wx=(T[7]-T[5])/2,wy=(T[2]-T[6])/2,wz=(T[3]-T[1])/2,f=clamp((SIM.vx*e[8]+SIM.vy*e[9]+SIM.vz*e[10])*dt/(s*s*(c.rl[0]||1)),-1,1),kd=Math.exp(-BEND.ease*dt),O=BEND_WAS;for(let i=2;i<2*n;i++)O[i]=B[i]; // the head's turn this step, and how much of a segment it went ahead
  if(f>=0)for(let k=n-1;k>=1;k--){const i=k*2,a=k>1?B[i-2]:0,b=k>1?B[i-1]:0;B[i]=(B[i]+(a-B[i])*f)*kd;B[i+1]=(B[i+1]+(b-B[i+1])*f)*kd;}
  else for(let k=1;k<n;k++){const i=k*2,a=k<n-1?B[i+2]:0,b=k<n-1?B[i+3]:0;B[i]=(B[i]-(a-B[i])*f)*kd;B[i+1]=(B[i+1]-(b-B[i+1])*f)*kd;} // going backward it comes the way its tail lay
  let y=-(wx*e[4]+wy*e[5]+wz*e[6])/s,p=(wx*e[0]+wy*e[1]+wz*e[2])/s;if(y!==0||p!==0){const N=Math.min(BEND.over,n-1),h=(N+1)/2,g=-(h-c.restL[2]/(c.rl[0]||1))*12/(N*(N*N-1));let cy=0,cp=0; // each share 1/N + g·(k − h): they add to 1, and times their distance behind the head's turning point to 0
    for(let k=1;k<n&&(k<=N||cy!==0||cp!==0);k++){const i=k*2,w=k<=N?1/N+g*(k-h):0;cy+=B[i]+y*w;cp+=B[i+1]+p*w;const m=Math.hypot(cy,cp),q=m>BEND.max?BEND.max/m:1;B[i]=cy*q;B[i+1]=cp*q;cy-=B[i];cp-=B[i+1];}}
  // the rest the anim has laid is the last step's bends turned with the head: each length of it by what its joint and those before have changed, or it stands a step's turn off (0.6 m at the tail in the head's shake, and back again)
  const R=c.restL;let dy=0,dp=0,px=R[3],py=R[4],pz=R[5],X=px,Y=py,Z=pz;for(let k=1;k<n;k++){const i=k*3+3;dy+=B[k*2]-O[k*2];dp+=B[k*2+1]-O[k*2+1];const vx=R[i]-px,vy=R[i+1]-py,vz=R[i+2]-pz,h=Math.sqrt(vx*vx+vz*vz),q=h>1e-6?(h*Math.cos(dp)+vy*Math.sin(dp))/h:1,cs=Math.cos(dy)*q,sn=Math.sin(dy)*q;px=R[i];py=R[i+1];pz=R[i+2];
    X+=vx*cs+vz*sn;Y+=vy*Math.cos(dp)-h*Math.sin(dp);Z+=vz*cs-vx*sn;R[i]=X;R[i+1]=Y;R[i+2]=Z;}}
// How much of the rest's *own* motion is not carried (v11.80, the person, 22 Sep 2026: "the creature parts do not sway with them when they curve at an
// angle while moving"). The drag was measured against the whole rest velocity, which carries translation, rotation and the swim stroke alike — so a
// body in a *steady* turn dragged nothing: the arms lagged the moment the turn rate changed (0.3 m on the finback, measured) and then settled back to
// their cruise offset (0.07 m) while it went on curving. A body's own translation must still be carried (or a straight swim streams the arms back for
// ever), but the part of the rest's motion that is the body turning under them, and the stroke moving them, is water they have to push: SWAY of it is
// left out of the drag reference, which parks the tip damp/ks × SWAY × that speed behind its rest — 0.18 s of it — for as long as the curve lasts.
const SWAY=0.5;
// A held ring (v11.93.2): the body's change of travel in a frame reaches a chain only through the drag's relaxation (damp, 9/s) and the spring (ks),
// so a point lags a steady acceleration by about a/ks — a/ks is 0.9 m under the soft-arm's squeeze (jetImp 10 m/s over JET_W 0.18 s, 55 m/s²). An arm
// that leads into the push cannot lag along its own length: its 1.05 m keel arms (PLAN242's ±2.9) buckled, the fold walked down the joints and snapped
// out at the tip in one frame (9 m/s; test/anim.js's "nor by the jet", which caught it about one run in three, by the arms' random stroke phase c.ph).
// A ring closed on the jet is held together, not trailed: rig.hold (0..1, the jet pose's ease, creatures_spec.js) is the share of the body's change of
// velocity its chains take whole, SIM.dv; the turn and the stroke still lag by SWAY. Every other rig's hold is 0, as before.
const SIM={shapes:[],self:null,ch:null,vx:0,vy:0,vz:0,hold:0,take:0,jump:false,dvx:0,dvy:0,dvz:0,dR:new Float64Array(9)},JOINT_SOFT=0.2; // the joint limit's ramp width in cos: 0.55 -> 0.75 is 57 -> 41 degrees
const CPT={x:0,y:0,z:0},CHAIN_V=40,SKIN_V=8; // CHAIN_V: m/s a chain's point moves at about its root, at most; SKIN_V (v11.507): one of a whole body in one skin past the way it goes: put against a rock its tail was thrown about by its own joints
function chainGround(x,z,y){const ch=SIM.ch;return ch&&x>=ch.x0&&x<ch.x0+CELL&&z>=ch.z0&&z<ch.z0+CELL?CC.on?ccStand(x,z,y,ch.h(x,z)+ogUp(x,z)):ch.h(x,z)+ogUp(x,z):floorAt(x,z,y);}
function simChain(c,e,s,dt){
  const P=c.pts,V=c.vel,R=c.restL,n=c.n;if(dt<1e-4)return;
  // rest in world; the rest's own velocity (the body moving, the swim pose) is what the drag is measured against, so a
  // steady swim carries the arms with it and only turns, lunges and contact make them lag
  const RW=c.rw||(c.rw=new Float32Array((n+1)*3)),RP=simChain.RP||(simChain.RP=new Float32Array(3*40));
  for(let i=0,m=(n+1)*3;i<m;i++)RP[i]=RW[i];
  for(let k=0;k<=n;k++){const x=R[k*3],y=R[k*3+1],z=R[k*3+2];RW[k*3]=e[0]*x+e[4]*y+e[8]*z+e[12];RW[k*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];RW[k*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14];}
  for(let k=0;k<n;k++){c.L[k]=c.rl[k]*s;c.r[k]=c.rr[k]*s;}
  let jx=RW[0]-P[0],jy=RW[1]-P[1],jz=RW[2]-P[2];const jump=len3(jx-SIM.vx*dt,jy-SIM.vy*dt,jz-SIM.vz*dt),stale=t-c.lastT>0.25;c.lastT=t; // stale: not simulated lately (far LOD), so its memory is no use
  if(c.fresh||stale||jump>8){for(let k=0;k<=n;k++){P[k*3]=RW[k*3];P[k*3+1]=RW[k*3+1];P[k*3+2]=RW[k*3+2];}V.fill(0);c.fresh=false;c.touch=0;return;}
  if(SIM.jump){for(let k=1;k<=n;k++){P[k*3]+=jx;P[k*3+1]+=jy;P[k*3+2]+=jz;}jx=jy=jz=0;}
  P[0]=RW[0];P[1]=RW[1];P[2]=RW[2];
  const gw=c.sign<0||c.feel?0:armGoal(SIM.self,c,e,s,dt),G=gw>0&&c.aim>0?AG.G:null,D=gw>0?c.gw:RW,sw=gw>0&&!c.mouth&&!c.elbow?armWay(SIM.self.armS):0,damp=lerp(c.damp,Math.max(c.damp,c.elbow?CATCH.damp:lerp(ARM.damp,ARM.fold.damp,sw)),gw),kd=Math.exp(-damp*dt),ks=lerp(c.ks,Math.max(c.ks,c.elbow?CATCH.ks:lerp(ARM.ks,ARM.fold.ks,sw)),gw)*dt; // the pose it is drawn to: its anim's, or what the body does with its arms (arms.js, v11.486; to v11.481 every free point went for one point of the prey). A body behind its head (sign −1, the eel's) is not an arm and reaches for nothing (v11.481)
  const Q=simChain.Q||(simChain.Q=new Float32Array(3*40));
  const bvx=SIM.vx,bvy=SIM.vy,bvz=SIM.vz,cy=c.elbow?1:gw>0?c.mouth?gw:Math.max(c.open,c.aim,sw):0,kw=c.sign<0?1:(1-SWAY)*(1-cy); // the owner's own travel (carried whole) and the share of the rest's motion under it that is carried (v11.80: SWAY of the turn and the stroke is not; a body behind its head keeps the whole of it: its rest lies along the way the head went, still in the water, v11.496)
  const lay=0.5*c.lie; // v11.507: a body laid in its hole (longback.js) goes by the way it lies and is not hauled round it: in a lunge its tail was drawn across the ring like the end of a whip
  const gd=(c.elbow||c.kind===4?1:gw)*dt; // (and a body in one skin all of it, longback.js: pushed ahead by it, its short links folded against each other) the pose is where the body goes this step and the point where it was: an arm at work is drawn to it less the travel, or it stands that far ahead of it (0.45 m at 27 m/s); the anim's own pose is held so still, a hand's breadth at a swim, as it has been tuned to. An arm with an elbow (v11.506) is held where it is put, folded or not: it goes with the body and its turning whole
  let rx=jx,ry=jy,rz=jz; // what its root moved past what it was carried by
  if(cy>0){const T=SIM.dR,ox=e[12]-bvx*dt,oy=e[13]-bvy*dt,oz=e[14]-bvz*dt; // an arm at work turns with the head it is on (v11.486): the ridge shakes its own at up to 18 m/s, and its petals trailed 60° behind it
    for(let k=0;k<=n;k++){const i=k*3,x=(k?P[i]:RW[0]-jx)-ox,y=(k?P[i+1]:RW[1]-jy)-oy,z=(k?P[i+2]:RW[2]-jz)-oz,dx=(T[0]*x+T[1]*y+T[2]*z)*cy,dy=(T[3]*x+T[4]*y+T[5]*z)*cy,dz=(T[6]*x+T[7]*y+T[8]*z)*cy;if(k){P[i]+=dx;P[i+1]+=dy;P[i+2]+=dz;}else{rx-=dx;ry-=dy;rz-=dz;}}}
  {const h=Math.max(SIM.hold,SIM.take,c.mouth&&gw>0?SIM.self.armS:sw);if(h>0){const dx=SIM.dvx*h,dy=SIM.dvy*h,dz=SIM.dvz*h;for(let k=1;k<=n;k++){V[k*3]+=dx;V[k*3+1]+=dy;V[k*3+2]+=dz;}}} // a held ring (v11.93.2, above): its share of the body's change of travel, taken whole; so does an arm streamed back, a mouth's own drawn to a point at speed (v11.506: 20 to 30 m/s² pulls a point 0.13 to 0.2 m off its place, more than an arrow's fingers are long, and laid them in over its face), and any of more than ARM.acc of it
  for(let k=1;k<=n;k++){const i=k*3;const rvx=bvx+((RW[i]-RP[i])/dt-bvx)*kw,rvy=bvy+((RW[i+1]-RP[i+1])/dt-bvy)*kw,rvz=bvz+((RW[i+2]-RP[i+2])/dt-bvz)*kw;
    let vx=rvx+(V[i]-rvx)*kd,vy=rvy+(V[i+1]-rvy)*kd,vz=rvz+(V[i+2]-rvz)*kd;
    vx+=(D[i]-P[i]-bvx*gd)*ks;vy+=(D[i+1]-P[i+1]-bvy*gd)*ks;vz+=(D[i+2]-P[i+2]-bvz*gd)*ks;
    let x=P[i]+vx*dt,y=P[i+1]+vy*dt,z=P[i+2]+vz*dt;
    if(lay>0){x+=(D[i]-x)*lay;y+=(D[i+1]-y)*lay;z+=(D[i+2]-z)*lay;}
    Q[i]=x;Q[i+1]=y;Q[i+2]=z;}
  const k0=c.sign<0?2:1;if(k0===2){Q[3]=RW[3];Q[4]=RW[4];Q[5]=RW[5];} // the first length of a body behind its head is the head's own, and its mouth and eyes are fixed to the frame: it goes with them (v11.496; to v11.489 it lagged, and in a turn the mouth stood beside the head)
  Q[0]=P[0];Q[1]=P[1];Q[2]=P[2];
  let hx=0,hy=0,hz=0;if(c.elbow){const u=c.up;hx=(e[0]*u[0]+e[4]*u[1]+e[8]*u[2])/s;hy=(e[1]*u[0]+e[5]*u[1]+e[9]*u[2])/s;hz=(e[2]*u[0]+e[6]*u[1]+e[10]*u[2])/s;}
  const lim=lerp((c.aim>0?armBend(c):c.cosMax)+JOINT_SOFT,ARM.fold.bend,sw>0?armFold(SIM.self,c):0),constrain=()=>{for(let k=1;k<=n;k++){const i=k*3,j=i-3;let dx=Q[i]-Q[j],dy=Q[i+1]-Q[j+1],dz=Q[i+2]-Q[j+2];const d=len3(dx,dy,dz)||1e-6,f=c.L[k-1]/d;Q[i]=Q[j]+dx*f;Q[i+1]=Q[j+1]+dy*f;Q[i+2]=Q[j+2]+dz*f;
    if(k>=2){const h=j-3;const ax=Q[j]-Q[h],ay=Q[j+1]-Q[h+1],az=Q[j+2]-Q[h+2],al=len3(ax,ay,az)||1e-6;dx=Q[i]-Q[j];dy=Q[i+1]-Q[j+1];dz=Q[i+2]-Q[j+2];
      if(k-1===c.elbow){ // a hinge (v11.506): it folds as far as it likes to one side, and not past straight to the other: what of the link lies that side of the plane of the hinge and the one before it is taken off
        const qx=hy*az-hz*ay,qy=hz*ax-hx*az,qz=hx*ay-hy*ax,q2=qx*qx+qy*qy+qz*qz,q=dx*qx+dy*qy+dz*qz;if(q<0&&q2>1e-12){const f=q/q2;Q[i]-=qx*f;Q[i+1]-=qy*f;Q[i+2]-=qz*f;}continue;}
      // the joint limit as a ramp: from JOINT_SOFT above cosMax the point is eased toward the straight continuation, fully (half-way
      // a pass) at cosMax. A hard threshold snapped an arm bent past it half-way straight in one pass — the coil's short segments got
      // there on every deceleration (an arm leads a slowing body by a/ks, 0.11 units on a 0.25 segment) and flung, one arm after another
      const cs=(ax*dx+ay*dy+az*dz)/(al*c.L[k-1]);if(cs<lim){const L=c.L[k-1]/al,wj=0.5*Math.min(1,(lim-cs)/JOINT_SOFT);Q[i]=lerp(Q[i],Q[j]+ax*L,wj);Q[i+1]=lerp(Q[i+1],Q[j+1]+ay*L,wj);Q[i+2]=lerp(Q[i+2],Q[j+2]+az*L,wj);}}}};
  constrain();constrain();
  // contact: ground, solids, bodies; the lengths again; then the bodies once more so the last word is the contact's
  let touch=0;const S=SIM.shapes,along=gw>0&&SIM.self.armS>0.3; // along: back along the body at speed, whose own way through the rock and off the ground is theirs
  const contact=(solids)=>{for(let k=k0;k<=n;k++){const i=k*3,r=c.r[k-1];let x=Q[i],y=Q[i+1],z=Q[i+2];
    if(!along){const gh=chainGround(x,z,y)+r;if(y<gh)y=gh;}
    if(solids&&!along){CPT.x=x;CPT.y=y;CPT.z=z;solidPush(CPT,r,null,null);x=CPT.x;y=CPT.y;z=CPT.z;}
    for(let m=0;m<S.length;m++){const w=S[m];const cd=len3(w.cx-x,w.cy-y,w.cz-z);if(cd>w.br+r)continue;
      const ex=w.bx-w.ax,ey=w.by-w.ay,ez=w.bz-w.az,l2=ex*ex+ey*ey+ez*ez;let qx=w.ax,qy=w.ay,qz=w.az;
      if(l2>1e-6){const tt=clamp(((x-w.ax)*ex+(y-w.ay)*ey+(z-w.az)*ez)/l2,0,1);qx+=ex*tt;qy+=ey*tt;qz+=ez*tt;}
      const dx=x-qx,dy=y-qy,dz=z-qz,d=len3(dx,dy,dz);let RR=w.r*(w.own===SIM.self?0.85:1)+r;
      if(w.own===SIM.self){ // its own body: the first free point is exempt (it sits where the arm leaves the hull, which the capsule
        // overshoots — the coil's ten arms were pushed out and pulled back every frame and shivered, and the push, outward only against
        // a swinging rest, ratcheted the arm into a bend); any other point may sit as deep as its rest point does, no deeper
        if(k===1)continue;
        if(d<RR){let ux=w.ax,uy=w.ay,uz=w.az;if(l2>1e-6){const tt=clamp(((RW[i]-w.ax)*ex+(RW[i+1]-w.ay)*ey+(RW[i+2]-w.az)*ez)/l2,0,1);ux+=ex*tt;uy+=ey*tt;uz+=ez*tt;}
          const dr=len3(RW[i]-ux,RW[i+1]-uy,RW[i+2]-uz);if(dr<RR)RR=dr;}}
      if(d<RR&&d>1e-5){const f=(RR-d)/d;x+=dx*f;y+=dy*f;z+=dz*f;if(G&&w.own===G)touch++;}}
    Q[i]=x;Q[i+1]=y;Q[i+2]=z;}};
  contact(true);
  constrain();contact(false);
  const own=c.kind===4&&c.of===null,m=(own?SKIN_V:CHAIN_V)*dt; // v11.481: the point is held to it and not its velocity alone — the lengths, the joints and the contact move a point too, and nothing capped them
  for(let k=1;k<=n;k++){const i=k*3;if(own){rx=RW[i]-RP[i];ry=RW[i+1]-RP[i+1];rz=RW[i+2]-RP[i+2];}let dx=Q[i]-P[i]-rx,dy=Q[i+1]-P[i+1]-ry,dz=Q[i+2]-P[i+2]-rz;const l=len3(dx,dy,dz);if(l>m){dx*=m/l;dy*=m/l;dz*=m/l;}
    dx+=rx;dy+=ry;dz+=rz;V[i]=dx/dt;V[i+1]=dy/dt;V[i+2]=dz/dt;P[i]+=dx;P[i+1]+=dy;P[i+2]+=dz;}
  c.touch=touch;
}
// A rig: the chains of one mesh plus the skin — per vertex, the segment it belongs to and its offset from that segment's
// origin in the segment's rest frame. Skinning is in the owner's local frame (points converted once per segment).
const RIG_STUMP=1; // a dropped arm (combat.js autotomy): this many segments stay as the stump; the rest collapse to its end and grow back as c.grow runs 0..1 (v11.57)
const RIG_STILL=0.0004; // m: a rig no point of which has moved by as much since it was drawn is not drawn anew
const ELBOW_STUMP=0.4; // v11.506: of an arm with an elbow, whose first link is half of it, no more than this share of that link; it is a whole upper arm again before the forearm comes
function rigSkin(rig,e){
  const s2=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],tx=e[12],ty=e[13],tz=e[14];
  const pos=rig.geo.attributes.position.array,nor=rig.geo.attributes.normal.array,LO=rig.lo,LN=rig.ln,SG=rig.sg;
  const F=rigSkin.F||(rigSkin.F=new Float32Array(12*160));let seg=0;
  for(const c of rig.chains){const P=c.pts,n=c.n,on=c.kind===4;let ux=c.up[0],uy=c.up[1],uz=c.up[2]; // on: the up carried from link to link (longback.js), so that no link turns over as it points straight up
    const LP=rigSkin.LP||(rigSkin.LP=new Float32Array(3*40));
    for(let k=0;k<=n;k++){const wx=P[k*3]-tx,wy=P[k*3+1]-ty,wz=P[k*3+2]-tz;LP[k*3]=(e[0]*wx+e[1]*wy+e[2]*wz)/s2;LP[k*3+1]=(e[4]*wx+e[5]*wy+e[6]*wz)/s2;LP[k*3+2]=(e[8]*wx+e[9]*wy+e[10]*wz)/s2;}
    for(let k=0;k<n;k++){const i=k*3;let zx=(LP[i+3]-LP[i])*c.sign,zy=(LP[i+4]-LP[i+1])*c.sign,zz=(LP[i+5]-LP[i+2])*c.sign;const zl=len3(zx,zy,zz)||1e-6;zx/=zl;zy/=zl;zz/=zl;
      let vx=ux,vy=uy,vz=uz;if(c.elbow){vx=zy*uz-zz*uy;vy=zz*ux-zx*uz;vz=zx*uy-zy*ux;} // its back, out of the bend: square to the link and to the hinge
      const d=vx*zx+vy*zy+vz*zz;let yx=vx-zx*d,yy=vy-zy*d,yz=vz-zz*d;let yl=len3(yx,yy,yz);if(yl<1e-4){yx=zy;yy=-zx;yz=0;yl=len3(yx,yy,yz)||1;}yx/=yl;yy/=yl;yz/=yl;
      const xx=yy*zz-yz*zy,xy=yz*zx-yx*zz,xz=yx*zy-yy*zx;
      const f=(seg+k)*12;F[f]=xx;F[f+1]=xy;F[f+2]=xz;F[f+3]=yx;F[f+4]=yy;F[f+5]=yz;F[f+6]=zx;F[f+7]=zy;F[f+8]=zz;F[f+9]=LP[i];F[f+10]=LP[i+1];F[f+11]=LP[i+2];if(on){ux=yx;uy=yy;uz=yz;}}
    if(c.gone){const keep=Math.min(n,RIG_STUMP+Math.round((c.grow||0)*(n-RIG_STUMP)));if(c.elbow&&keep===RIG_STUMP){const q=ELBOW_STUMP+(1-ELBOW_STUMP)*Math.min(1,(c.grow||0)*2*(n-RIG_STUMP)),f=seg*12,i=keep*3;for(let h=0;h<3;h++){F[f+6+h]*=q;LP[i+h]=LP[h]+(LP[i+h]-LP[h])*q;}}for(let k=keep;k<n;k++){const f=(seg+k)*12;for(let q=0;q<9;q++)F[f+q]=0;F[f+9]=LP[keep*3];F[f+10]=LP[keep*3+1];F[f+11]=LP[keep*3+2];}} // a dropped arm (combat.js autotomy, v11.55): the stump stays, the rest collapses to its end and grows back (v11.57)
    seg+=n;if(c.clasp){const l=(seg-1)*12;for(let q=0;q<2;q++){const f=(seg+q)*12,a=(c.on?c.jaw:Math.max(c.jaw,c.gape))*(q?-0.55:0.45),ca=Math.cos(a),sa=Math.sin(a);for(let h=0;h<3;h++){F[f+h]=F[l+h];F[f+3+h]=F[l+3+h]*ca-F[l+6+h]*sa;F[f+6+h]=F[l+6+h]*ca+F[l+3+h]*sa;F[f+9+h]=F[l+9+h];}}seg+=2;}} // the clasp's two leaves: the last link's own frame, each turned its share of the opening about the hinge's line at the wrist
  {const W=rig.was,n=seg*12,e=RIG_STILL/Math.sqrt(s2);if(W===null||W.length!==n)rig.was=F.slice(0,n);else{let i=0;while(i<n&&Math.abs(F[i]-W[i])<e)i++;if(i===n)return;W.set(F.subarray(0,n));}} // v11.511: as it was last drawn: nothing is worked out and nothing sent (a whip or a tail that lies on the ground)
  if(rig.flat!==null)lkFlat(rig.flat,F,pos,nor); // one skin over many links (longback.js)
  else for(let v=0,nv=SG.length;v<nv;v++){const f=SG[v]*12,i=v*3,lx=LO[i],ly=LO[i+1],lz=LO[i+2],nx=LN[i],ny=LN[i+1],nz=LN[i+2];
    pos[i]=F[f]*lx+F[f+3]*ly+F[f+6]*lz+F[f+9];pos[i+1]=F[f+1]*lx+F[f+4]*ly+F[f+7]*lz+F[f+10];pos[i+2]=F[f+2]*lx+F[f+5]*ly+F[f+8]*lz+F[f+11];
    nor[i]=F[f]*nx+F[f+3]*ny+F[f+6]*nz;nor[i+1]=F[f+1]*nx+F[f+4]*ny+F[f+7]*nz;nor[i+2]=F[f+2]*nx+F[f+5]*ny+F[f+8]*nz;}
  rig.geo.attributes.position.needsUpdate=true;rig.geo.attributes.normal.needsUpdate=true;
}
// Build a rig's mesh from segment parts: segs is a list of {parts:[part...], chain, k} (parts in the segment's rest frame,
// the segment's origin at its chain point; oz: how far ahead of theirs that is). One geometry for the whole rig.
// v11.149 (parts.js GEO_TAPE): the rig is one entry on a build's tape — its whole skin (positions, normals, colours, segments) recorded, its
// segments' merges inside it not; replayed, nothing is merged and the arrays are copied whole (to v11.148 a merge a segment, every vertex pushed
// through plain arrays and converted back: the most of a ringmouth's build). Its chains are made by the caller as before: they are the creature's own
function makeRig(segs,mat,chains){
  let base=0;for(const c of chains)c.base=base,base+=c.n+(c.clasp?2:0); // a clasp's leaves are two more
 
  const T=GEO_TAPE;let fp,fn,fc,fs;
  if(T!==null&&T.play){const r=T.list[T.i++];if(!r||r.rig!==segs.length)throw new Error('the build tape: rig '+(T.i-1)+' does not match its recording');for(const sd of segs)for(const p of sd.parts)p.g.dispose();fp=r.pos;fn=r.nor;fc=r.col;fs=r.sg.slice();} /* the attributes below copy them */
  else{const pos=[],nor=[],col=[],sg=[];GEO_TAPE=null; // its segments' merges are not on the tape: the rig is, below
    try{for(const sd of segs){if(sd.skin){const r=sd.skin();for(let i=0;i<r.pos.length;i++){pos.push(r.pos[i]);nor.push(r.nor[i]);col.push(r.col[i]);}for(const id of r.sg)sg.push(id);continue;} /* a skin over many segments (longback.js lkBind) */ const g=merge(sd.parts),pa=g.attributes.position.array,na=g.attributes.normal.array,ca=g.attributes.color.array,id=sd.chain.base+sd.k,oz=sd.oz||0;
      for(let i=0;i<pa.length;i+=3){pos.push(pa[i],pa[i+1],pa[i+2]-oz);nor.push(na[i],na[i+1],na[i+2]);col.push(ca[i],ca[i+1],ca[i+2]);sg.push(id);}
      g.dispose();}}finally{GEO_TAPE=T;}
    fp=new Float32Array(pos);fn=new Float32Array(nor);fc=new Float32Array(col);fs=Int16Array.from(sg);if(T!==null)T.list.push({rig:segs.length,pos:fp,nor:fn,col:fc,sg:fs.slice()});} /* fp, fn, fc are never written: the attributes and lo, ln are copies */
  const geo=new THREE.BufferGeometry();
  const pa=new THREE.Float32BufferAttribute(fp,3),na=new THREE.Float32BufferAttribute(fn,3);pa.setUsage(THREE.DynamicDrawUsage);na.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position',pa);geo.setAttribute('normal',na);geo.setAttribute('color',new THREE.Float32BufferAttribute(fc,3));
  const rig={geo:geo,mesh:new THREE.Mesh(geo,mat),chains:chains,lo:fp.slice(),ln:fn.slice(),sg:fs,flat:null,solid:true,was:null}; // was: every segment's frame as it was last drawn (rigSkin); flat: the points of a skin that runs over the joints (longback.js lkPoints)
  rig.mesh.frustumCulled=false;
  return rig;
}
// Rest pose in the rig's own frame, the identity matrix: used once at build so the geometry and the far-LOD bake hold the pose.
const IDM=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function rigRest(rig){for(const c of rig.chains){for(let k=0;k<=c.n;k++){c.pts[k*3]=c.restL[k*3];c.pts[k*3+1]=c.restL[k*3+1];c.pts[k*3+2]=c.restL[k*3+2];}}rigSkin(rig,IDM);}
// Step every rig of an owner (a creature, the player or a menu creature): its group's matrix is the frame; ctx gives the
// shapes to collide with and the grab target.
function stepRigs(o,near,dt){
  const b=o.b,g=b.g;if(!b.rigs)return;g.updateMatrix();const e=g.matrix.elements,s=len3(e[0],e[1],e[2]);
  SIM.self=o;SIM.ch=chunkAt(g.position.x,g.position.z);const S=SIM.shapes;S.length=0;
  // the body's own travel (SWAY: the one part of the rest's motion the chains are carried by whole), read off the frame's origin rather than o.vel —
  // a creature's velocity and where its group actually is need not agree (the tests move a body by hand, a hold drags one, a spawn teleports it)
  {const px=o.rigO||(o.rigO=new Float64Array(12)),ox=e[12],oy=e[13],oz=e[14];let vx=(ox-px[0])/dt,vy=(oy-px[1])/dt,vz=(oz-px[2])/dt;
   const pv=o.rigV||(o.rigV=[0,0,0,-1]),hand=o===player&&CRV.mv==='fly',on=pv[3]>=0&&t-pv[3]<0.1,qx=hand?CRV.vx:on?pv[0]:0,qy=hand?CRV.vy:on?pv[1]:0,qz=hand?CRV.vz:on?pv[2]:0; // what it was going at: the last step's, or what it is flown at by hand (creative.js)
   const jumped=!((vx-qx)*(vx-qx)+(vy-qy)*(vy-qy)+(vz-qz)*(vz-qz)<(hand?62500:2500));SIM.jump=jumped;if(jumped)vx=vy=vz=0; // over 50 m/s from that (250 by hand: the ground it flies along rises under it) is a teleport, a respawn or the first frame: no travel this step, the arms brought along (simChain). v11.486: to v11.481 over 50 m/s at all, and at 60 the arms were left behind in the head, drawn out to half as long again
   {const T=SIM.dR,k=1/(s*s),no=jumped||(px[3]===0&&px[4]===0&&px[5]===0);for(let i=0;i<3;i++)for(let j=0;j<3;j++){T[i*3+j]=no?0:(e[i]*px[3+j]+e[4+i]*px[6+j]+e[8+i]*px[9+j])*k-(i===j?1:0);}for(let i=0;i<3;i++){px[3+i]=e[i];px[6+i]=e[4+i];px[9+i]=e[8+i];}} // the body's turn since the last step, less one (simChain: an arm at work turns with it)
   px[0]=ox;px[1]=oy;px[2]=oz;SIM.vx=vx;SIM.vy=vy;SIM.vz=vz;
   const ok=!jumped&&on; // the travel's change since the last step, for a held ring (v11.93.2, simChain): none across a jump or a gap (far LOD, a respawn)
   SIM.dvx=ok?vx-pv[0]:0;SIM.dvy=ok?vy-pv[1]:0;SIM.dvz=ok?vz-pv[2]:0;{const a=len3(SIM.dvx,SIM.dvy,SIM.dvz)/dt;SIM.take=a>ARM.acc?1-ARM.acc/a:0;}pv[0]=vx;pv[1]=vy;pv[2]=vz;pv[3]=jumped?-1:t;}
  const lk=lkChain(b)!==null; // one body of links passes another's by: each would give way to the other, and neither lie still
  if(o.shapesW)for(const w of o.shapesW)if(!w.soft)S.push(w);
  if(near)for(const q of near){if(q===o||!q.shapesW)continue;if(q.pos.distanceTo(o.pos)>o.reach+q.bound+1)continue;for(const w of q.shapesW)if(!w.soft||!lk)S.push(w);}
  armAim(o,e,s,dt); // what it does with its arms this step (arms.js): the prey it takes, the speed it streams them at
  {const G=AG.G;if(G&&(!near||near.indexOf(G)<0))for(const w of G.shapesW)if(!w.soft||!lk)S.push(w);}
  let touch=0,at=0;
  for(const rig of b.rigs){SIM.hold=rig.hold||0;if(AG.any&&rig.chains.length&&rig.chains[0].sx===0&&rig.chains[0].sy===0)armSides(rig);for(const c of rig.chains){if(c.kind===4){if(lkStep(c,e,s,dt))continue;}else if(c.sign<0)bodyBend(c,e,s,dt);simChain(c,e,s,dt);if(c.gone)continue;touch+=c.touch;if(c.touch&&!c.mouth)at++;}rigSkin(rig,e);}SIM.hold=0;
  if(o.wpn&&o.wpn.rig&&o.wpn.b===b&&o.wpn.ph>0)whipsMet(o,dt); // v11.500: a whip at work, and what it came round this step (weapons.js)
  o.holding=touch;o.armT=at;o.touchF=frameNo; // v11.184: the arms touching what it grabs at, and the frame — the grab is that touch (combat.js landsOn)
}
// ---------- disturbance ----------
// What the flora bends away from and what the marine snow flows around: the player as a short capsule along its path with
// a trail of samples behind it (each sample springs back with an impulse response, so a stalk you pass bends, recoils past
// straight and settles), and the nearest moving creatures as capsules along their velocity. DIST_A: xyz, radius. DIST_B:
// tail xyz, amplitude (negative on the rebound). DIST_U: the body's velocity and its flow radius (0: no flow — the trail).
// FLOW: the same bodies as spheres with a velocity, for the snow.
const DIST_N=12,DIST_A=new Float32Array(DIST_N*4),DIST_B=new Float32Array(DIST_N*4),DIST_U=new Float32Array(DIST_N*4),distU={value:DIST_A},distBU={value:DIST_B},distUU={value:DIST_U};
const trail=[];let trailLast=null;
const FLOW=[];for(let i=0;i<6;i++)FLOW.push({x:0,y:0,z:0,a:0,a4:0,ux:0,uy:0,uz:0});let flowN=0; // a4: the reach, 4 radii
function impulse(tau){return Math.exp(-2.2*tau)*Math.cos(4.5*tau);}
function updateDisturbers(dt){
  const P=player,C=P.clade;let n=0;
  const put=(x,y,z,R,tx,ty,tz,amp,ux,uy,uz,a)=>{if(n>=DIST_N)return;const i=n*4;DIST_A[i]=x;DIST_A[i+1]=y;DIST_A[i+2]=z;DIST_A[i+3]=R;DIST_B[i]=tx;DIST_B[i+1]=ty;DIST_B[i+2]=tz;DIST_B[i+3]=amp;DIST_U[i]=ux||0;DIST_U[i+1]=uy||0;DIST_U[i+2]=uz||0;DIST_U[i+3]=a||0;n++;};
  flowN=0;
  if(mode==='play'&&!P.dead&&C&&CRV.mv!=='cam'&&CRV.mv!=='go'){
    const R=1.5+C.size*0.4,vx=P.vel.x,vy=P.vel.y,vz=P.vel.z,fa=0.9+C.size*0.35,hl=C.size*0.8;
    T3.set(0,0,1).applyQuaternion(P.g.quaternion); // the body itself, nose to tail (v9.1's capsule trailed the velocity, so plants dodged the tail)
    put(P.pos.x+T3.x*hl,P.pos.y+T3.y*hl,P.pos.z+T3.z*hl,R,P.pos.x-T3.x*hl,P.pos.y-T3.y*hl,P.pos.z-T3.z*hl,1.15,vx,vy,vz,fa);
    if(!trailLast||len3(P.pos.x-trailLast.x,P.pos.y-trailLast.y,P.pos.z-trailLast.z)>1.3){trailLast={x:P.pos.x,y:P.pos.y,z:P.pos.z,t0:t};trail.push(trailLast);if(trail.length>6)trail.shift();}
    for(let i=trail.length-1;i>=0;i--){const s=trail[i],tau=t-s.t0;if(tau>1.7){trail.splice(i,1);continue;}if(s===trailLast&&tau<0.05)continue;put(s.x,s.y,s.z,R,s.x,s.y,s.z,impulse(tau));}
    const f=FLOW[flowN++];f.x=P.pos.x;f.y=P.pos.y;f.z=P.pos.z;f.a=fa;f.a4=f.a*4;f.ux=vx;f.uy=vy;f.uz=vz;
  }
  flowN=jetFlow(dt,flowN); // v11.NNN: the water a jet has thrown (jet.js), in the places of the sixth and the fifth animal
  // the nearest creatures to the camera (a small insertion sort into NEAR6)
  const N6=updateDisturbers.N6||(updateDisturbers.N6=[]);N6.length=0;
  for(const c of creatures){if(!c.alive||!c.g.visible)continue;const d=c.pos.distanceTo(camera.position);if(d>70)continue;
    let i=N6.length;if(i>=6){if(d>=N6[5].d6)continue;i=5;}c.d6=d;N6[i]=c;while(i>0&&N6[i-1].d6>d){N6[i]=N6[i-1];N6[i-1]=c;i--;}}
  for(const c of N6){const fd=c.gz===null?0:feedPart(c,dt),R=(c.def.size*0.55+0.9)*(1-0.62*fd),sp=c.vel.length(),fa=c.def.size*0.45+0.3,hl=c.def.size*0.8,hn=hl*(1-1.35*fd); // v11.497: one with its head in the weeds does not push them out of its own mouth
    T3.set(0,0,1).applyQuaternion(c.g.quaternion);
    put(c.pos.x+T3.x*hn,c.pos.y+T3.y*hn,c.pos.z+T3.z*hn,R,c.pos.x-T3.x*hl,c.pos.y-T3.y*hl,c.pos.z-T3.z*hl,1.1,c.vel.x,c.vel.y,c.vel.z,sp>0.3?fa:0);
    if(flowN<FLOW.length&&sp>0.3&&c.d6<40){const f=FLOW[flowN++];f.x=c.pos.x;f.y=c.pos.y;f.z=c.pos.z;f.a=fa;f.a4=f.a*4;f.ux=c.vel.x;f.uy=c.vel.y;f.uz=c.vel.z;}}
  for(let i=n;i<DIST_N;i++)DIST_A[i*4+3]=0;
}
// The water a body displaces (the reference form; updatePlankton in atmosphere.js inlines it), as potential flow around a sphere of radius a moving at U: pushed aside ahead, drawn in
// behind, dying off as 1/r³; plus a thin layer that is dragged along with the body, which is what leaves a wake in the snow.
function flowAt(x,y,z,out){
  let vx=0,vy=0,vz=0;
  for(let i=0;i<flowN;i++){const f=FLOW[i],rx=x-f.x,ry=y-f.y,rz=z-f.z,r2=rx*rx+ry*ry+rz*rz,a=f.a;if(r2>a*a*16)continue;
    let r=Math.sqrt(r2);if(r<a*0.9){const k=(a*0.9-r)*8;r=Math.max(r,1e-3);vx+=rx/r*k;vy+=ry/r*k;vz+=rz/r*k;r=a*0.9;}
    const inv=a*a*a/(2*r*r*r),ur=(f.ux*rx+f.uy*ry+f.uz*rz)/(r*r),dr=Math.exp(-(r-a)/(0.35*a))*0.6;
    vx+=inv*(3*ur*rx-f.ux)+f.ux*dr;vy+=inv*(3*ur*ry-f.uy)+f.uy*dr;vz+=inv*(3*ur*rz-f.uz)+f.uz*dr;}
  out.x=vx;out.y=vy;out.z=vz;
}
