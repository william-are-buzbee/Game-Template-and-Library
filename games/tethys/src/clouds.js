// clouds.js — the cloud field and the near clouds (v11.87, CLOUDS.md). The trade-wind deck as one function of a point, written twice — in GLSL for
// the dome, the sea's topside and the land in air, in JavaScript for the beam at the player — from a hash that is exact in float32
// (Ashima's permute polynomial: integers under 2^24 only, so the GPU and the CPU agree to the pixel). The field: a billow noise (1−|2n−1|: convex
// puffs, not amoebae) in three dimensions — a slice at its height is its own shape, so the deck's slices are no longer nested contours of one map
// (the contour-map look v11.17 asked about and nobody answered; seen 23 Sep 2026) — in the wind's frame, stretched along the wind (a fixed stretch: v11.321), in streets while
// the trades blow (rows CLD.rowL apart, wandering; a calm dissolves them — a street needs a wind), leaning downwind with height, plus a cap over any
// island whose land stands above the base (the giant: 900 m over a 650 m base, the trades forced up its windward flank — ARCHIPELAGO "cloud on the
// top"). The threshold that cuts the field into cloud is the field's own quantile of the cover, calibrated once at load (CLD_TH), so cover 0.4 is four
// tenths of the sky and not a number. The lumps of v11.87 (the near clouds as low-poly heaps in the horizon pass) and the slice deck they stood in for are struck in v11.90: the volume (the last section) is the clouds, the call of the person on v11.89.
const CLD={sc:1/750,zk:0.55,lean:0.16,stretch:1.25,rowL:4200,rowA:0.07,edge:0.05,rise:0.30,shade:CLD_SHADE,capR:[3000,1800],capOff:1200,capA:0.42,bump:0.5,base:0.12}; // the noise's scale (1/m; v11.90: 750 — at 1250 one cloud filled the sky overhead at half cover; trade cumulus are 0.5–1.5 km across and more of them; the person on v11.89: "almost too large"); the vertical scale of the 3D noise per unit of the deck's height (0.55: a top is related to its base, not a copy); the downwind lean of the tops (noise units per unit height); the along-wind stretch (v11.321: fixed — it was 1 + 0.5 × the streets' weight, and the weight moves: the field's coordinate along the wind is its absolute one, tens of km with the drift in it, so any change of the stretch slid every cloud along the wind at that distance times the change, 229 m/s as a shower's rain came in a minute after boot and km/s an hour on, and shrank them all — the person: "Everything just ZOOMED across the screen"); the streets' spacing across the wind (m) and their weight; the density's edge width; the threshold's rise with height (the tops narrower than the bases); how much of the beam a cloud takes (world.js CLD_SHADE: scene.js reads it before this file loads); the cap's radii along and across the wind (m), its centre's offset downwind of the summit, its full strength; a shower cell's lift of the field at its centre (v11.88: the congestus); the base's roll-off as a share of the deck's height (v11.90: the threshold rises again under it, so a bottom is rounded, not a cut — the person: "a clear line where the clouds go and stop")
const CLD_ATLAS={w:2048,h:1024,s:256,nx:8,nz:32,zmax:0.6,per:16}; // the volume's noise atlas (v11.89): 32 slices of 256² (8 by 4 in a 2048×1024 texture), one 16-cell tile (20 km) across a slice, the slices from z 0 to 0.6 noise units (the deck's height × CLD.zk 0.55, with a margin); 78 m a texel
const FZ0=0.1; // the height in the deck at which the shadows and the beam read the field (a tenth up: the base's roll-off is under it) — the slice deck's first slice to v11.89
const WA0=Math.cos(WIND_A),WA1=Math.sin(WIND_A),WP0=-Math.sin(WIND_A),WP1=Math.cos(WIND_A); // the wind's frame: along, across
// the caps: every island record whose land stands into the deck (v11.87: the giant); the centre a little downwind of the summit, since the cloud forms over the flank and streams off the top
const CLD_CAPS=ISLANDS.filter(R=>R.land&&R.land.h>CLOUD_H*0.8).map(R=>{const sc=R.sc/(R.lmax||1);return {x:R.x+WA0*CLD.capOff*sc,z:R.z+WA1*CLD.capOff*sc,ia:1/Math.pow(CLD.capR[0]*sc,2),ic:1/Math.pow(CLD.capR[1]*sc,2),h:R.land.h*sc,sc:sc};}); // v11.135: the island's scale without its lobes' (rgLobe folds the farthest into sc)
const CLD_S={life:0,th:1,street:0,cap:0,rise:CLD.rise,here:0,deckL:0,deckC:[1,1,1]}; // the field's live state (atmosphere.js updateSky writes it): the threshold, the streets' weight, the cap's strength, the threshold's rise with height, the density over the player, the deck's sunlight and its colour
const FOG_CLD=new Float32Array(4),FOG_CLDB=new Float32Array([0,0,CLD.rise,CLOUD_H]),FOG_CELLA=new Float32Array(4),FOG_CELLB=new Float32Array(4),FOG_FNTA=new Float32Array(4),FOG_FNTB=new Float32Array(4),FOG_RAINC=new Float32Array(3); // uCellA/B (v11.88): the two showers — the cell's anchor in the field's frame, 1/R², its strength // uCld: the wind's drift x,z (m), the threshold, the density over the player; uCldB: the streets, the cap, the rise, the base's height — shared through ShaderLib like the fog's, written by pushSky
// ---------- the formations (v11.369, CLOUDS.md §21; the person, 22 Dec 2026: "continue on new formations") ----------
// What the wind, a shower and an island do to the field, one term (cldForm) for all its readers: the march, the shadows, and JavaScript's twin.
// CLD_FNT, a front: a shower's rain cools the air under it, the cold air falls and spreads over the sea, and where its edge shoulders the warm air up a ring of
// cumulus stands, clear sky inside. The ring: `ring` added to the field over `w` m each side of the front, `clr` taken from it behind; the front bent ±`warp`/2 by the regional
// cover's own noise and the ring `dn` weaker on the upwind side, so it is broken cumulus on a bent arc and not a compass's circle; behind a very wide one the sky fills in
// again `back` m behind. Its radius √(r0² + k·t): a fixed weight of cold air spreading, 9 m/s at first and 2.6 at `life`. Two at once, anchored in the field's
// frame as a shower is (uFntA, uFntB: x, z, the radius, the strength); a third shower's leaves none. The dawn roll is the same front (CLD_ROLL, updateFronts).
const CLD_FNT={n:2,r0:1500,k:28000,life:900,grow:150,fade:350,ring:0.32,w:520,moat:0.14,clr:0.6,warp:1400,dn:0.25,back:[7000,12000]};
// CLD_LEE, behind the islands that reach the deck, in the trades (uCldB.x). Air of 7 m/s in the trades' stable layer (N about 0.012 /s) can climb some 600 m. So the giant
// (3.8 km) parts it: a lane without cloud downwind (`wk`, half-width `ww` × the island's scale, to `wl` m), a line of cloud down each side (`wf`) where the parted
// air meets the trades again. Over the 1.1 km island some of it goes, and bobs behind: bars of cloud across the wind 2π·U/N = `rl` m apart (`rp`), bowed, dying out
// over `rd` m. Both stand still while the cloud drifts through them, as the caps do.
const CLD_LEE={split:2000,wk:0.42,ww:3300,wl:[26000,40000],wf:0.16,rp:0.45,rl:3700,rd:16000,rw:5500,bow:15000};
// ---------- the field in GLSL ----------
// The noise (v11.89: tileable — the cell's hash folded into a period per octave, CLD_ATLAS.per base cells doubling with each octave and a lacunarity of exactly 2, so the field
// repeats every per × 1250 m = 20 km and the volume's atlas holds one tile; a seed per octave in place of the old offsets; exact in float32 as before). CLD_NOISE_GLSL is the
// procedural noise alone (the bake runs it once over the tile); CLD_GLSL adds the field: cellK, and cldN (procedural — the shadows on the sea and the land, the beam at
// the player) and cldNT (the same field read from the atlas — the volume) from one template, CLD_FIELD.
const CLD_NOISE_GLSL=['float cldP(float x){return mod((34.0*x+1.0)*x,289.0);}', // the permute: a permutation of 0..288, exact in float32 (the product stays under 2^24)
  'float cldH3(vec3 i){return cldP(cldP(cldP(mod(i.z,289.0))+mod(i.y,289.0))+mod(i.x,289.0))/289.0;}',
  'float cldV(vec3 p,float per,vec3 sd){vec3 i=floor(p),f=p-i;f=f*f*(3.0-2.0*f);vec3 i0=mod(i,per)+sd,i1=mod(i+1.0,per)+sd;',
  '  float a=cldH3(i0),b=cldH3(vec3(i1.x,i0.y,i0.z)),c=cldH3(vec3(i0.x,i1.y,i0.z)),d=cldH3(vec3(i1.x,i1.y,i0.z)),e=cldH3(vec3(i0.x,i0.y,i1.z)),g=cldH3(vec3(i1.x,i0.y,i1.z)),h=cldH3(vec3(i0.x,i1.y,i1.z)),k=cldH3(i1);',
  '  return mix(mix(mix(a,b,f.x),mix(c,d,f.x),f.y),mix(mix(e,g,f.x),mix(h,k,f.x),f.y),f.z);}',
  'float cldF(vec3 p){float P='+CLD_ATLAS.per.toFixed(1)+';float s=0.5*cldV(p,P,vec3(0.0));p*=2.0;P*=2.0;float a=0.225;for(int i=1;i<4;i++){s+=a*(1.0-abs(2.0*cldV(p,P,vec3(float(i)*37.0,float(i)*53.0,float(i)*17.0))-1.0));p*=2.0;P*=2.0;a*=0.45;}return s*1.1478;}'].join('\n')+'\n'; // the first octave plain (the outline of a cloud is a blob), the finer three billow (|2n−1| folds the noise into ridges, 1− it into puffs: the cauliflower inside it); the gain 0.45
const CLD_ATLAS_GLSL='uniform sampler2D uCldTex;float cldFT(vec3 p){vec2 f=fract(p.xy*'+(1/CLD_ATLAS.per).toFixed(6)+')*'+(1-2/CLD_ATLAS.s).toFixed(6)+'+'+(1/CLD_ATLAS.s).toFixed(6)+';float zs=clamp(p.z*'+(CLD_ATLAS.nz/CLD_ATLAS.zmax).toFixed(4)+'-0.5,0.0,'+(CLD_ATLAS.nz-1).toFixed(1)+');float s0=floor(zs),s1=min(s0+1.0,'+(CLD_ATLAS.nz-1).toFixed(1)+'),zf=zs-s0;'+
  'vec2 u0=(vec2(mod(s0,'+CLD_ATLAS.nx.toFixed(1)+'),floor(s0*'+(1/CLD_ATLAS.nx).toFixed(6)+'))+f)*vec2('+(1/CLD_ATLAS.nx).toFixed(6)+','+(CLD_ATLAS.nx/CLD_ATLAS.nz).toFixed(6)+');vec2 u1=(vec2(mod(s1,'+CLD_ATLAS.nx.toFixed(1)+'),floor(s1*'+(1/CLD_ATLAS.nx).toFixed(6)+'))+f)*vec2('+(1/CLD_ATLAS.nx).toFixed(6)+','+(CLD_ATLAS.nx/CLD_ATLAS.nz).toFixed(6)+');return mix(texture2D(uCldTex,u0).r,texture2D(uCldTex,u1).r,zf);}\n'; // the noise off the atlas: the tile's x,y inset a texel from the slice's edge (bilinear must not read the neighbour slice), the height between two slices
// The variety (v11.348, CLOUDS.md §12): to v11.347 one noise at one size cut by one threshold for the whole sky, so every cloud was a sibling.
// Now the field is two sizes of the same noise, mixed by a slow field of its own, and the cover varies by region. size: the noise read at `big` of
// its frequency (so its clouds twice as wide and, the height read as slowly, deeper), at its own place in the tile (off); the share of it a slow
// value noise (sk noise units a cell, 18 km across the wind, 22 along) through smoothstep(w[0], w[1]) — whole regions of the small, whole regions of the big, and a mix
// between (narrow: where it mixes, the noise is read twice). step: the march takes both slow fields every `step` metres along a ray and between
// them by a line (cldDensT reads vCv), the light samples the step's: they change over kilometres, and two value noises at every sample cost a fifth of it. The mix of two noises is flatter than either (fewer high values), so it is rescaled about the noise's mean (mu) by 1/√((1−w)² + w²).
// cov: the cover's regional swing — a second value noise (ck noise units a cell, 10–13 km) times a, added to the field: a
// region of more cloud and one of less, the weather's cover the mean (CLD_TH samples it). Both slow fields move with the wind (the field's point).
// Not a size that varies smoothly over the map: the field's point carries the wind's drift (tens of km and growing), so a scale that changes
// with place slides every cloud along at that distance times the change (the v11.321 lesson: "Everything just ZOOMED across the screen").
const CLD_VAR={mu:0.568,big:0.5,off:[5.31,9.17],sk:24,w:[0.42,0.58],ck:14,a:0.3,so:[3.7,1.9],co:[7.3,2.9],step:300};
// Growth and death (v11.368, CLOUDS.md §20; the person, 22 Dec 2026: clouds should lift a flyer "if that is physically believable", "and should thus grow and die").
// To v11.367 the deck was one frozen shape carried by the wind. A trade cumulus lives twenty minutes or so: a parcel of warm damp air rises through the
// base, heaps up, uses itself up mixing with the dry air round it, sinks and is gone, and others come up beside it. So the field takes a third slow term:
// over cells of `sc` noise units (about 1.2 km, 1.5 along the wind) a swing of ±`a` of the regional cover's reach that runs round once in about `P` s, each cell
// at its own moment of it (a hash) and its own pace (±`v`/2, or the whole sky came back the same every P s: measured), between cells by the value noise's ease. The cover over all is what it was: at any moment as many grow as die. The
// crown comes after the base: at height h (0–1) the swing is cos θ + `lag`·h·sin θ, so its fullest moment is atan(lag·h) later (about four minutes at the top)
// and it swings wider up there: a young cloud is low and flat-based, its top still climbing, an old one a top whose base has gone. Linear in h, so the shaders carry two numbers a place (cldVar's x and z) and the march still reads them every CLD_VAR.step m. The
// phases stand in the field's frame and never change, so nothing slides (the v11.321 lesson). uCldL.x the turn now (CLD_S.life, from the game's
// seconds, so a moment held is held). The shadows, the map and the eye's fog read cldVar, so they grow and die with the clouds.
const CLD_LIFE={P:1500,sc:1.6,a:0.45,lag:1.9,sd:83,v:0.4},FOG_LIFE=new Float32Array(4);
function cldLifeAt(s){return s/CLD_LIFE.P;} // not wrapped: the cells' paces differ, so there is no common turn
// The hash of a cell's four corners is taken at once (cldC4; `pz` the permute of the seed, a constant): the same numbers as cldH3's, bit for bit, for the
// cover and the size too: every lit pixel of the world reads them for its cloud's shadow. The shadow's function alone, against v11.367's in one page: +12% with cldH3
// four times over and sines, +4% so. cldWv: the swing, a cosine within 0.02, x in turns.
function cldVarGLSL(){const V=CLD_VAR,f=v=>v.toFixed(5);return 'vec4 cldC4(vec2 i,float pz){vec2 x=mod(vec2(i.x,i.x+1.0),289.0),y=mod((34.0*mod(vec2(i.y,i.y+1.0),289.0)+34.0*pz+1.0)*(mod(vec2(i.y,i.y+1.0),289.0)+pz),289.0);vec4 q=y.xxyy+x.xyxy;return mod((34.0*q+1.0)*q,289.0)/289.0;}\n'+
  'float cldV2(vec2 p,float pz){vec2 i=floor(p),f=p-i;f=f*f*(3.0-2.0*f);vec4 h=cldC4(i,pz);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}\n'+
  'vec4 cldWv(vec4 x){x=abs(2.0*fract(x)-1.0);return x*x*(6.0-4.0*x)-1.0;}\n'+
  'vec2 cldLife(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.0-2.0*f);vec4 h=cldC4(i,'+cldP(CLD_LIFE.sd).toFixed(1)+');h+=uCldL.x*('+(1-CLD_LIFE.v/2).toFixed(2)+'+'+CLD_LIFE.v.toFixed(2)+'*fract(h*7.0));vec4 w=vec4((1.0-f.x)*(1.0-f.y),f.x*(1.0-f.y),(1.0-f.x)*f.y,f.x*f.y);return vec2(dot(w,cldWv(h)),dot(w,cldWv(h-0.25)));}\n'+
  'vec3 cldVar(float al,float cr){vec2 u=vec2(al*'+(CLD.sc/CLD.stretch).toFixed(8)+',cr*'+CLD.sc.toFixed(7)+');'+
  'vec2 lf=cldLife(u*'+f(1/CLD_LIFE.sc)+')*'+f(CLD_LIFE.a)+';return vec3(lf.x+cldV2(u*'+f(1/V.ck)+'+vec2('+f(V.co[0])+','+f(V.co[1])+'),'+cldP(61).toFixed(1)+'),smoothstep('+f(V.w[0])+','+f(V.w[1])+',cldV2(u*'+f(1/V.sk)+'+vec2('+f(V.so[0])+','+f(V.so[1])+'),'+cldP(71).toFixed(1)+')),lf.y*'+f(CLD_LIFE.lag/CLD.zk)+');}\n';}
// the two sizes and the regional cover, in GLSL: F the noise (cldF procedural, cldFT the atlas), p the small's point, v cldVar's; sets n
function cldMixGLSL(F,v){const V=CLD_VAR,f=x=>x.toFixed(5);return 'float n=0.0;{float w='+v+'.y;if(w<1.0)n+=(1.0-w)*'+F+'(p);if(w>0.0)n+=w*'+F+'(vec3(p.x*'+f(V.big)+'+'+f(V.off[0])+',p.y*'+f(V.big)+'+'+f(V.off[1])+',p.z*'+f(V.big)+'));'+
  'n=max('+f(V.mu)+'+(n-'+f(V.mu)+')*inversesqrt((1.0-w)*(1.0-w)+w*w)+'+f(V.a)+'*('+v+'.x+'+v+'.z*p.z-0.5),0.0);}';}
// the formations' twin pair: w the world point, f the field point, v cldVar's cover. The GLSL leaves an island out where it adds under 1e-7 (the caps' exponentials were taken at every sample in the world)
function cldFormGLSL(){const F=CLD_FNT,E=CLD_LEE,f=v=>v.toFixed(5),W='vec2('+WA0.toFixed(5)+','+WA1.toFixed(5)+')';
  return 'float cldFront(vec2 f,float v,vec4 P){if(P.w<0.01)return 0.0;vec2 d=f-P.xy;float l=length(d),x=l-P.z+'+f(F.warp)+'*(v-0.5);if(x>'+f(5*F.w)+'||x<'+f(-F.back[1])+')return 0.0;float e=x*'+f(1/F.w)+';return P.w*('+f(F.ring)+'*(1.0-'+f(F.dn/2)+'+'+f(F.dn/2)+'*dot(d,'+W+')/max(l,1.0))*exp(-e*e)-'+f(F.moat)+'*exp(-0.5*(e-2.8)*(e-2.8))-'+f(F.clr)+'*(1.0-smoothstep('+f(-3*F.w)+','+f(-F.w)+',x))*smoothstep('+f(-F.back[1])+','+f(-F.back[0])+',x));}\n'+
  'float cldForm(vec2 w,vec2 f,float v){float n=0.0;'+CLD_CAPS.map(C=>'{vec2 dd=w-vec2('+C.x.toFixed(1)+','+C.z.toFixed(1)+');float a=dot(dd,'+W+');if(a>'+f(-4.2/Math.sqrt(C.ia))+'&&a<'+f(C.h>E.split?E.wl[1]:3*E.rd)+'){float c=dot(dd,vec2('+WP0.toFixed(5)+','+WP1.toFixed(5)+'));if(abs(c)<'+f(C.h>E.split?3*E.ww*C.sc:3*(E.rw*C.sc+0.75*E.rd))+'){n+=uCldB.y*exp(-(a*a*'+C.ia.toExponential(4)+'+c*c*'+C.ic.toExponential(4)+'));'+
    (C.h>E.split?'if(a>0.0){float u=c*'+(1/(E.ww*C.sc)).toExponential(4)+',q=abs(u)-1.35;n+=uCldB.x*smoothstep(1500.0,7000.0,a)*(1.0-smoothstep('+f(E.wl[0])+','+f(E.wl[1])+',a))*('+f(E.wf)+'*exp(-q*q*9.0)-'+f(E.wk)+'*exp(-u*u*u*u));}'
      :'if(a>0.0){float u=c/('+f(E.rw*C.sc)+'+0.25*a);n+=uCldB.x*'+f(E.rp)+'*smoothstep(0.0,2500.0,a)*(1.0-smoothstep('+f(2*E.rd)+','+f(3*E.rd)+',a))*exp(-a*'+(1/E.rd).toExponential(4)+'-u*u)*cos((a-c*c/('+f(E.bow)+'+a))*'+(TAU/E.rl).toExponential(5)+');}')+'}}}').join('')+
  'return n+cldFront(f,v,uFntA)+cldFront(f,v,uFntB);}\n';}
function CLD_FIELD(name,F){return ['float '+name+'(vec2 w,vec2 f,float fz){float al=dot(f,vec2('+WA0.toFixed(5)+','+WA1.toFixed(5)+')),cr=dot(f,vec2('+WP0.toFixed(5)+','+WP1.toFixed(5)+'));', // w: the world point (the caps stand still); f: the field point (the world plus the wind's drift); fz: the height in the deck
  '  vec3 p=vec3(al*'+(CLD.sc/CLD.stretch).toFixed(8)+'-fz*'+CLD.lean.toFixed(3)+',cr*'+CLD.sc.toFixed(7)+',fz*'+CLD.zk.toFixed(3)+');vec3 cv=cldVar(al,cr);'+cldMixGLSL(F,'cv'),
  '  n+='+CLD.rowA.toFixed(3)+'*uCldB.x*cos(cr*'+(TAU/CLD.rowL).toFixed(7)+'+4.0*'+F+'(vec3(al*'+(CLD.sc*0.18).toFixed(8)+',cr*'+(CLD.sc*0.3).toFixed(8)+',0.3)));', // the streets: rows across the wind, wandering on the same noise read coarse
  '  n+=cldForm(w,f,cv.x);',
  '  n+='+CLD.bump.toFixed(2)+'*cellK(f);return n;}'].join('\n')+'\n';}
const CLD_GLSL=CLD_NOISE_GLSL+cldVarGLSL()+'float cellK(vec2 f){vec2 a=f-uCellA.xy,b=f-uCellB.xy;return uCellA.w*exp(-dot(a,a)*uCellA.z)+uCellB.w*exp(-dot(b,b)*uCellB.z);}\n'+cldFormGLSL()+CLD_FIELD('cldN','cldF'); // the showers (v11.88): each cell a Gaussian in the field's frame, its strength through its life
const CLD_SH_GLSL='float cloudC(vec3 wp){vec3 s=uFogS.xyz;if(s.y<0.05)return 0.0;float up=uCldB.w+'+CLOUD_T.toFixed(1)+'-wp.y;if(up<=0.0)return 0.0;vec2 q=wp.xz+s.xz*(max(uCldB.w-wp.y,0.0)/s.y);float n=cldN(q,q+uCld.xy,'+FZ0.toFixed(4)+');float th=uCld.z+uCldB.z*'+(FZ0*FZ0).toFixed(5)+';return smoothstep(th,th+'+CLD.edge.toFixed(3)+',n)*min(up*'+(1/CLOUD_T).toExponential(4)+',1.0);}\n'+ // v11.292: the cloud between a world point and the luminary, 0 to 1
  'float cloudSh(vec3 wp){return 1.0-'+CLD.shade.toFixed(2)+'*cloudC(wp);}\n'+ // the beam's transmission at a world point: the base slice where the ray toward the luminary meets it (uFogS: the luminary's direction, the fog chunk's). v11.288: a point over the deck's top (CLOUD_T over its base) is in the sun, one inside it under the share of the deck above it (to v11.287 the field was read below a point over the base, so the giant's slopes over 650 m took the shadows of a deck they stand above)
  'vec2 cloudKs(vec3 wp){if(uFogS.y<0.05)return vec2(1.0);float c=cloudC(wp);return clamp(vec2(1.0-'+CLD_DIFF.toFixed(2)+'*c,1.0-'+CLD_SHADE.toFixed(2)+'*c)/max(1.0-'+CLD_SHADE.toFixed(2)+'*uCld.w,0.05),0.0,'+(1/(1-CLD_SHADE)).toFixed(3)+');}\n'; // v11.288, one light for every distance: the luminary's beam at a point over the beam the key light already carries — the beam at the player (atmosphere.js K.lumL by CLD_S.here, uCld.w) — so the key times this is the point's own: a face under more cloud than the player darker, one under less brighter, up to the whole beam (1/(1 − CLD_SHADE), the most a cloud over the player takes). The surface's direct light, the world's (scene.js addTint) and the horizon's land (horizon.js) all take it. v11.292 cloudKs: x the diffuse light's (the cloud takes CLD_DIFF of it — the quarter of the beam it scatters down through itself still lights the shade), y the beam's (CLD_SHADE: the glint, the speculars) — both over the beam at the player, which the key carries. Under 0.05 of the luminary's height the shadows are off and cloudAt reads the cover, which the key already carries: 1
// every fogged material can read the field and the shadow: the uniforms declared at the chunk's head, the functions after its own (scene.js writes the chunk; the sky dome takes CLD_GLSL directly)
THREE.ShaderChunk.fog_pars_fragment=THREE.ShaderChunk.fog_pars_fragment.replace('#ifdef USE_FOG\n','#ifdef USE_FOG\nuniform vec4 uCld;uniform vec4 uCldB;uniform vec4 uCellA;uniform vec4 uCellB;uniform vec4 uFntA;uniform vec4 uFntB;uniform vec4 uCldL;uniform vec3 uRainC;\n')+'\n#ifdef USE_FOG\n'+CLD_GLSL+CLD_SH_GLSL+'#endif\n';
for(const k in THREE.ShaderLib){const u=THREE.ShaderLib[k]&&THREE.ShaderLib[k].uniforms;if(u&&u.fogColor){u.uCld={value:FOG_CLD};u.uCldB={value:FOG_CLDB};u.uCellA={value:FOG_CELLA};u.uCellB={value:FOG_CELLB};u.uFntA={value:FOG_FNTA};u.uFntB={value:FOG_FNTB};u.uCldL={value:FOG_LIFE};u.uRainC={value:FOG_RAINC};}}
// ---------- the cloud as fog (v11.186, analysis_fog.md §5, §6 items 3 and 5; the person, 19 Nov 2026: "of course, that sounds very accurate") ----------
// A cloud touching the ground is fog. The dome marches the deck and starts at the camera when the camera is in it, but every other material took only
// the clear air: inside the giant's cap at 843 m the sky was a flat grey and the forest a kilometre off stood dark and sharp (analysis_fog §5). Three
// stand-ins every fragment in air integrates in closed form (scene.js fogAir, toward the cloud's light uCapC — the volume's shade lifted `lift` toward the
// light, darkened `shade` under rain, below):
// - **the caps** (CLD_CAPS, the trades forced up a high island past the cloud base): each the same Gaussian footprint the field adds, × `q` (the
//   threshold sharpens it), filling the band from the deck's base to `top` of its depth — the ray's interval in the band, then the Gaussian along it,
//   an erf (Winitzki's, to ~1e-4) — at `k` /m at a full cap (~130 m of sight), × the cap's strength now (CLD_S.cap: the afternoon's swell, the wind,
//   a shower). So from the sea the giant's summit goes into its cloud, and on its windward flank above 650 m the trees dissolve within a few hundred metres.
// - **the deck at the camera** (the general cumulus, the caps left out): the field's density where the camera is, `deck` /m in a cloud, over at most
//   `deckR` m of a ray inside the band — what the shield's flanks walk through. Zero below the base, which is everywhere but the high land.
// - **the pools** (`pool`): radiation fog in a high island's caldera on a calm clear night — the cold air drains into the hollow and saturates; it
//   builds after midnight, is thickest at dawn and burns off within `to` hours of sunrise (the sun's altitude in hours, as the dawn mist's clock). Each a
//   lens on the caldera's floor, `fill` × its depth tall and `rim` × its rim's radius wide, its density (1 − r²) × `k` (~130 m at its heart); the two
//   nearest within `far` m. Valleys are not in it: a valley has no centre or floor to put a lens on (analysis_fog §8).
const CFOG={k:0.03,q:1.5,top:0.6,deck:0.03,deckR:500,lift:0.2,shade:0.35,pool:{k:0.03,fill:0.6,rim:0.9,calm:[0.5,0.15],cover:[0.45,0.15],from:-6.0,peak:-0.5,to:1.5,far:30000}};
const CAP_GLSL='float erfA(float x){float x2=x*x,ax=0.147*x2;return sign(x)*sqrt(max(1.0-exp(-x2*(1.2732395+ax)/(1.0+ax)),0.0));}\n'+ // Winitzki's erf
  'vec2 capBand(vec3 o,float dy,float b0,float b1,float L){if(abs(dy)<1e-6)return (o.y<b0||o.y>b1)?vec2(0.0):vec2(0.0,L);float s0=(b0-o.y)/dy,s1=(b1-o.y)/dy;return vec2(max(min(s0,s1),0.0),min(max(s0,s1),L));}\n'+ // the ray's interval in a level band
  'float capFog(vec3 o,vec3 rd,float L,float fl){float dy=rd.y+fl/max(L,1.0);vec2 dI=capBand(o,dy,uCap.y,uCapC.w,L),cI=capBand(o,dy,uCap.y,uCap.z,L);float t=uCap.w*clamp(dI.y-dI.x,0.0,'+CFOG.deckR.toFixed(1)+'),tc=0.0;if(cI.y<=cI.x)return t;float ta=cI.x,tb=cI.y;'+ // v11.325: the deck's own band, its base to its top over the camera (uCapC.w): to v11.324 it shared the caps' lower 60%, and from the deck's upper part the near land took no cloud at all
  'vec2 wa=vec2('+WA0.toFixed(5)+','+WA1.toFixed(5)+'),wq=vec2('+WP0.toFixed(5)+','+WP1.toFixed(5)+');float ad=dot(rd.xz,wa),cd=dot(rd.xz,wq);\n'+
  CLD_CAPS.map(C=>{const ia=(C.ia*CFOG.q).toExponential(4),ic=(C.ic*CFOG.q).toExponential(4);return '  {vec2 dd=o.xz-vec2('+C.x.toFixed(1)+','+C.z.toFixed(1)+');float a0=dot(dd,wa),c0=dot(dd,wq);float A=ad*ad*'+ia+'+cd*cd*'+ic+',B=2.0*(a0*ad*'+ia+'+c0*cd*'+ic+'),C=a0*a0*'+ia+'+c0*c0*'+ic+';'+
    'if(A<1e-12)tc+=exp(-C)*(tb-ta);else{float sa=sqrt(A),m=B/(2.0*A);tc+=0.8862269/sa*exp(min(B*m*0.5-C,0.0))*(erfA(sa*(tb+m))-erfA(sa*(ta+m)));}}';}).join('\n')+
  '\n  return t+uCap.x*tc;}\n'+
  'float poolFog(vec3 o,vec3 rd,float L){float s=0.0;for(int i=0;i<2;i++){vec4 P=uPool[2*i],S=uPool[2*i+1];if(P.w<=0.0)continue;vec3 q=(o-P.xyz)*S.xyx,d=rd*S.xyx;float a=dot(d,d),b=dot(q,d);float tm=-b/a,r2=dot(q,q)+b*tm;if(r2>=1.0)continue;'+ // the ray's closest approach to the lens's centre, in its unit frame
  'float w=sqrt((1.0-r2)/a),u0=max(-w,-tm),u1=min(w,L-tm);if(u1>u0)s+=P.w*((1.0-r2)*(u1-u0)-a*(u1*u1*u1-u0*u0*u0)/3.0);}return s;}\n'; // ∫(1 − r²) along the chord, from the closest approach: no cancellation however far the camera
THREE.ShaderChunk.fog_pars_fragment+='\n#ifdef USE_FOG\n'+CAP_GLSL+'#endif\n';
// the pools' places: every record with a caldera — its floor sampled at the centre, its rim the mean over eight bearings of where the ground stands half
// the caldera's depth over the floor, in eighths of its radius to twice it (the oval and the lobes measured, not assumed; 128 samples a caldera at load)
const POOLS_C=ISLANDS.filter(R=>R.land&&R.land.cald).map(R=>{const fl=sampleH(R.x,R.z),K=R.land.cald,sc=R.sc||1;let rs=0;for(let k=0;k<8;k++){const a=k*TAU/8;let r=0;for(let j=1;j<=16;j++){r=K.r*sc*j/8;if(sampleH(R.x+Math.cos(a)*r,R.z+Math.sin(a)*r)>fl+0.5*K.d)break;}rs+=r;}
  return {x:R.x,z:R.z,y:fl,r:rs/8*CFOG.pool.rim,h:K.d*CFOG.pool.fill};});
function updateCloudFog(dt,hs,rising){const K=SKY,P=CFOG.pool,b=FOG_CLDB[3];
  FOG_CAP[0]=CFOG.k*CLD_S.cap/CLD.capA;FOG_CAP[1]=b;FOG_CAP[2]=b+CFOG.top*CLOUD_T;
  // the deck at the camera, the caps left out (they are their own term): the field's 3D density there, as the volume reads it
  {const c=camera.position,fz=(c.y-cldBaseAt(c.x,c.z))/CLOUD_T;let dn=0;if(fz>0&&fz<1){const fx=c.x-K.windOff[0],fzz=c.z-K.windOff[1];let n=cldN(c.x,c.z,fx,fzz,fz);for(let i=0;i<CLD_CAPS.length;i++){const C=CLD_CAPS[i],dx=c.x-C.x,dz=c.z-C.z,a=dx*WA0+dz*WA1,e=dx*WP0+dz*WP1;n-=CLD_S.cap*Math.exp(-(a*a*C.ia+e*e*C.ic));}
    const th=cldThAt(fz,cellKAt(c.x,c.z));dn=smooth(th,th+CLD.edge,n);}FOG_CAP[3]=CFOG.deck*dn;}
  // the cloud's light: the volume's shade (atmosphere.js cloudVol's shdC by CL_LIT — the sky's mean, desaturated, × shN by night to shD by day: the light inside a
  // thick cloud, which is what the dome shows from in one) lifted `lift` toward the light's white, × the volume's own darkening under rain; no forward glow — a
  // brighter colour than the dome's in-cloud grey stood the far trees out as white shapes inside the cap (seen)
  {const S=cldShade(),rk=1-CFOG.shade*K.rainA;for(let i=0;i<3;i++)FOG_CAPC[i]=lerp(S[i],0.96*K.tint[i]*K.skyL,CFOG.lift)*rk; // v11.367: the march's own shade (atmosphere.js cldShade), no copy of it
    {const c=camera.position;FOG_CAPC[3]=cldBaseAt(c.x,c.z)+CLOUD_T*(WX.deep||1)*(1+2*cellKAt(c.x,c.z));}} // v11.325: w the deck's top over the camera (its own band, below; to v11.324 a forward glow, always 0)
  // the pools: calm, clear, the night's second half to the hour after sunrise; the two nearest
  const win=rising?smooth(P.from,P.peak,hs)*smooth(P.to,P.peak,hs):0,on=P.k*win*smooth(P.calm[0],P.calm[1],K.windK)*smooth(P.cover[0],P.cover[1],K.cover)*(1-K.rainA);K.pool=on;
  let i0=-1,i1=-1,d0=P.far,d1=P.far;const cx=camera.position.x,cz=camera.position.z;
  for(let i=0;i<POOLS_C.length;i++){const p=POOLS_C[i],dx=p.x-cx,dz=p.z-cz,d=Math.sqrt(dx*dx+dz*dz);if(d<d0){d1=d0;i1=i0;d0=d;i0=i;}else if(d<d1){d1=d;i1=i;}}
  for(let s=0;s<2;s++){const i=s?i1:i0,o=s*8;if(i<0||on<=0){FOG_POOL[o+3]=0;continue;}const p=POOLS_C[i];FOG_POOL[o]=p.x;FOG_POOL[o+1]=p.y;FOG_POOL[o+2]=p.z;FOG_POOL[o+3]=on;FOG_POOL[o+4]=1/p.r;FOG_POOL[o+5]=1/p.h;FOG_POOL[o+6]=0;FOG_POOL[o+7]=0;}}
// ---------- the field in JavaScript: the same arithmetic ----------
function cldM(x,per){x=x%per;return x<0?x+per:x;}
function cldP(x){return ((34*x+1)*x)%289;}
function cldH3(x,y,z){return cldP(cldP(cldP(cldM(z,289))+cldM(y,289))+cldM(x,289))/289;}
function cldV(x,y,z,per,sx,sy,sz){const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);let fx=x-ix,fy=y-iy,fz=z-iz;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz);const x0=cldM(ix,per)+sx,y0=cldM(iy,per)+sy,z0=cldM(iz,per)+sz,x1=cldM(ix+1,per)+sx,y1=cldM(iy+1,per)+sy,z1=cldM(iz+1,per)+sz;
  const a=cldH3(x0,y0,z0),b=cldH3(x1,y0,z0),c=cldH3(x0,y1,z0),d=cldH3(x1,y1,z0),e=cldH3(x0,y0,z1),g=cldH3(x1,y0,z1),h=cldH3(x0,y1,z1),k=cldH3(x1,y1,z1);
  const ab=a+(b-a)*fx,cd=c+(d-c)*fx,eg=e+(g-e)*fx,hk=h+(k-h)*fx,l0=ab+(cd-ab)*fy,l1=eg+(hk-eg)*fy;return l0+(l1-l0)*fz;}
function cldF(x,y,z){let P=CLD_ATLAS.per,s=0.5*cldV(x,y,z,P,0,0,0);x*=2;y*=2;z*=2;P*=2;let a=0.225;for(let i=1;i<4;i++){s+=a*(1-Math.abs(2*cldV(x,y,z,P,i*37,i*53,i*17)-1));x*=2;y*=2;z*=2;P*=2;a*=0.45;}return s*1.1478;}
function cldV2(x,y,sd){const ix=Math.floor(x),iy=Math.floor(y);let fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);const a=cldH3(ix,iy,sd),b=cldH3(ix+1,iy,sd),c=cldH3(ix,iy+1,sd),d=cldH3(ix+1,iy+1,sd),ab=a+(b-a)*fx,cd=c+(d-c)*fx;return ab+(cd-ab)*fy;} // the GLSL cldV2: a 2D value noise, unperiodic
const CLD_LF=[0,0],CLD_V=[0,0,0];
function cldWv(x){x=Math.abs(2*(x-Math.floor(x))-1);return x*x*(6-4*x)-1;}
function cldLife(x,y){const ix=Math.floor(x),iy=Math.floor(y);let fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);let c=0,s=0;for(let k=0;k<4;k++){const a=k&1,b=k>>1,q=cldH3(ix+a,iy+b,CLD_LIFE.sd),h=q+CLD_S.life*(1-CLD_LIFE.v/2+CLD_LIFE.v*(q*7%1)),w=(a?fx:1-fx)*(b?fy:1-fy);c+=w*cldWv(h);s+=w*cldWv(h-0.25);}CLD_LF[0]=c*CLD_LIFE.a;CLD_LF[1]=s*CLD_LIFE.a;return CLD_LF;} // the GLSL cldLife
function cldVar(al,cr){const V=CLD_VAR,ux=al*CLD.sc/CLD.stretch,uy=cr*CLD.sc,L=cldLife(ux/CLD_LIFE.sc,uy/CLD_LIFE.sc);CLD_V[2]=L[1]*CLD_LIFE.lag/CLD.zk;CLD_V[0]=L[0]+cldV2(ux/V.ck+V.co[0],uy/V.ck+V.co[1],61);CLD_V[1]=smooth(V.w[0],V.w[1],cldV2(ux/V.sk+V.so[0],uy/V.sk+V.so[1],71));return CLD_V;} // the GLSL cldVar: the regional cover's noise, the big size's share
function cldMix(px,py,pz,al,cr){const V=CLD_VAR,v=cldVar(al,cr),w=v[1];let n=0;if(w<1)n+=(1-w)*cldF(px,py,pz);if(w>0)n+=w*cldF(px*V.big+V.off[0],py*V.big+V.off[1],pz*V.big);return Math.max(V.mu+(n-V.mu)/Math.sqrt((1-w)*(1-w)+w*w)+V.a*(v[0]+v[2]*pz-0.5),0);} // the GLSL cldMixGLSL
function cldFront(fx,fz,v,P){if(P[3]<0.01)return 0;const F=CLD_FNT,dx=fx-P[0],dz=fz-P[1],l=Math.sqrt(dx*dx+dz*dz),x=l-P[2]+F.warp*(v-0.5);if(x>5*F.w||x<-F.back[1])return 0;const e=x/F.w;
  return P[3]*(F.ring*(1-F.dn/2+F.dn/2*(dx*WA0+dz*WA1)/Math.max(l,1))*Math.exp(-e*e)-F.moat*Math.exp(-0.5*(e-2.8)*(e-2.8))-F.clr*(1-smooth(-3*F.w,-F.w,x))*smooth(-F.back[1],-F.back[0],x));} // the GLSL cldFront
function cldForm(wx,wz,fx,fz,v){const E=CLD_LEE;let n=0;for(let i=0;i<CLD_CAPS.length;i++){const C=CLD_CAPS[i],dx=wx-C.x,dz=wz-C.z,a=dx*WA0+dz*WA1,c=dx*WP0+dz*WP1;n+=CLD_S.cap*Math.exp(-(a*a*C.ia+c*c*C.ic));if(a<=0)continue;
    if(C.h>E.split){if(a<E.wl[1]){const u=c/(E.ww*C.sc),q=Math.abs(u)-1.35;n+=CLD_S.street*smooth(1500,7000,a)*(1-smooth(E.wl[0],E.wl[1],a))*(E.wf*Math.exp(-q*q*9)-E.wk*Math.exp(-u*u*u*u));}}
    else if(a<3*E.rd){const u=c/(E.rw*C.sc+0.25*a);n+=CLD_S.street*E.rp*smooth(0,2500,a)*(1-smooth(2*E.rd,3*E.rd,a))*Math.exp(-a/E.rd-u*u)*Math.cos((a-c*c/(E.bow+a))*TAU/E.rl);}}
  return n+cldFront(fx,fz,v,FOG_FNTA)+cldFront(fx,fz,v,FOG_FNTB);} // the GLSL cldForm
function cldN(wx,wz,fx,fz,h){const al=fx*WA0+fz*WA1,cr=fx*WP0+fz*WP1;let n=cldMix(al*CLD.sc/CLD.stretch-h*CLD.lean,cr*CLD.sc,h*CLD.zk,al,cr);
  n+=CLD.rowA*CLD_S.street*Math.cos(cr*(TAU/CLD.rowL)+4*cldF(al*CLD.sc*0.18,cr*CLD.sc*0.3,0.3));
  return Math.max(n+cldForm(wx,wz,fx,fz,CLD_V[0])+CLD.bump*cellK(fx,fz),0);} /* v11.348: the mix's spread can take the streets' trough under 0; under any threshold either way */
function cellK(fx,fz){const A=FOG_CELLA,B=FOG_CELLB,ax=fx-A[0],az=fz-A[1],bx=fx-B[0],bz=fz-B[1];return A[3]*Math.exp(-(ax*ax+az*az)*A[2])+B[3]*Math.exp(-(bx*bx+bz*bz)*B[2]);} // the showers' lift at a field point, 0..1 (the GLSL cellK)
// the threshold by the cover: the field's quantiles at the base slice's height, sampled once (the streets and the caps are not in the sample: they move a few percent)
const CLD_TH=(function(){const r=mulberry(8181),v=[];for(let i=0;i<12000;i++){const al=(r()-0.5)*4e5,cr=(r()-0.5)*4e5;v.push(cldMix(al*CLD.sc/CLD.stretch-FZ0*CLD.lean,cr*CLD.sc,FZ0*CLD.zk,al,cr));} /* v11.348: the mixed field over 400 km (the slow fields' cells are 10–23 km) */v.sort((a,b)=>a-b);const T=[];for(let k=0;k<=20;k++)T.push(v[Math.min(v.length-1,Math.round((1-k/20)*(v.length-1)))]);return T;})(); // T[k]: the value that k/20 of the sky is above
function cldThOf(cover){const u=clamp(cover,0,1)*20,k=Math.min(19,Math.floor(u));return lerp(CLD_TH[k],CLD_TH[k+1],u-k);}
function cldTh0(){return CLD_S.th+CLD_S.rise*FZ0*FZ0;} // the base slice's threshold
function cldDensity(wx,wz,fx,fz){const th=cldTh0();return smooth(th,th+CLD.edge,cldN(wx,wz,fx,fz,FZ0));} // 0..1, the deck's base at a field point
// the density over a world point along a direction (the luminary): what shades it. Below the deck's base only; a ray flatter than 0.05 finds the cover
function cloudAt(x,y,z,dir){if(dir.y<0.05||y>CLOUD_H)return SKY.cover;const k=(CLOUD_H-y)/dir.y,qx=x+dir.x*k,qz=z+dir.z*k;return cldDensity(qx,qz,qx-SKY.windOff[0],qz-SKY.windOff[1]);}
// ---------- the showers (v11.88, CLOUDS.md §6: pass D) ----------
// A shower is a cell with a place. The weather's rain (world.js weatherAt, the regional trigger: ~8% of hours, before dawn and on a disturbed day)
// opens an episode; each episode births one cell SHWR.ahead upwind of the player on a track across the wind hashed from the episode (±SHWR.band:
// most pass beside you, a quarter over you), steered along the wind at SHWR.u × the trades — the flow at 1–3 km that carries a congestus outruns
// the surface wind and the deck's drift — and alive SHWR.life real seconds (the deck drifts in real time; a shower crossing at 45× would be a film
// run fast), growing over SHWR.grow and dying over SHWR.fade. Its congestus is a bump in the cloud field at its anchor (cellK: the deck thickens and
// darkens there and grows to a tower, the sea goes dark under it through cloudSh), its rain is its cores' (RAINC, below; about
// SHWR.shaft of its radius: narrower than the cloud), and the dome draws them as a curtain from the base to the sea (atmosphere.js SKY_FS curtain). Everything that read the weather's rain reads the cell's here now — the rain, its rings, the patter, the haze,
// the gust, the base's drop, the scud, the bow (which stands on the curtain). Two cells at most (an episode every ~7 game hours, a cell alive 13
// real minutes: they overlap; since v11.337 a third waits for the oldest's fade, below). Born from the player's position at the episode's start, so a cell is a place from then on; a save loaded mid-episode
// gets none (the shower passed).
const SHWR={n:2,u:2.2,drop:0.35,life:800,grow:120,fade:220,R:[2200,3200],shaft:0.5,band:4500,ahead:6000}; // cells at once; the cell's speed in trade winds; how far the base falls under a cell's centre at full strength, a share of CLOUD_H (v11.321: the cell's own, cellKAt — it was the whole sky's, with the camera in the rain); its life, growth and fade (real s); its radius (m); the rain shaft as a share of the radius; the track's spread across the wind (m); how far upwind it is born
// The rain on every ray (v11.318, CLOUDS.md §10 option 2; the person, 11 Dec 2026: "For rain, 2 sounds great. 3 also sounds good"). The dome drew a shower's
// curtain (atmosphere.js curtain) on rays that rise only: from a hill, from the air, or with land behind it, a shower was a cloud like the others.
// rainAir, from every fogged fragment's air segment (scene.js fogAir — the world, the surface, the horizon's land): the rain on the ray,
// cut at the fragment and at the deck's base, toward the rain's shade (uRainC: the curtain's colour, pushSky) — so the two meet where the land meets the sky, and a hill in front of a shower hides it. And the
// footprint (option 3, RAIN_FOOT): a fragment under a shaft is darkened, the ground wet and the sea's face roughened by the rain.
// The cores (v11.382; the person: "looks like a perfect circle in the map and stands out visually, where in real life rain showers do not stand out so
// much"). To v11.381 a shaft was one upright cylinder: a disc from above, a dark column from beside. A shower is a handful of cores, each a few hundred
// metres across, coming and going over minutes while the cell lives: RAINC.n of them, each a Gaussian in the ground plane, its place, size and weight
// drawn by the cell's seed and its own turn (rainCores), leaning back from the cloud that outruns it by RAINC.lean m a metre fallen. Along a straight ray
// a leaning Gaussian column is a Gaussian, so the rain on a ray is a sum of error functions and needs no march (rnCore). Its sheets: a noise by where the
// ray passes the cell and at what height, falling at RAINC.fall m/s (st). The dome's curtain, the air before the land and the spout read the one function.
// n cores a cell; r their radii, at how far out, both a share of the cell's; a weights; T a core's life, s; vis: m of full rain that hide 63%; far: past this of the cell's radius a ray is let off; top: from this share of the base's height up a sheet melts into the cloud; lit: its grey, of the sky's (0.77 to v11.381: darker than the cloud it fell from)
const RAINC={n:5,r:[0.11,0.23],at:0.33,a:[0.5,1],T:[140,260],lean:0.6,vis:1600,fall:9,sheet:[85,800,0.75],far:0.95,lit:0.94,top:0.3},RAIN_FOOT=0.2;
const FOG_RAINK=new Float32Array(8*RAINC.n),FOG_RAINL=new Float32Array(3); // a core: x, z from its cell's anchor, 1/r, weight; the lean x, z and the metres the sheets have fallen
const RAIN_SH_GLSL='uniform vec4 uRainK['+2*RAINC.n+'];uniform vec3 uRainL;float rnE(float x){return x*inversesqrt(x*x+0.785);}\n'+
  'float rnCore(vec2 q0,vec2 u,float A,float s0,float s1,vec4 k){vec2 q=q0-k.xy;float B=dot(q,u)/A;q-=u*B;float g=dot(q,q)*k.z*k.z;if(g>5.0)return 0.0;float w=sqrt(A)*k.z;return k.w*(exp(-g)-0.0067)*0.886/w*(rnE((s1+B)*w)-rnE((s0+B)*w));}\n'+
  [0,1].map(c=>{const C=c?'uCellB':'uCellA',K=i=>'uRainK['+(c*RAINC.n+i)+']',each=f=>Array.from({length:RAINC.n},(_,i)=>f(K(i))).join('+');
    return 'float rainK'+c+'(vec3 p){if('+C+'.w<0.01)return 0.0;vec2 q=p.xz+uCld.xy-'+C+'.xy-uRainL.xy*(uCldB.w-p.y);if(dot(q,q)*'+C+'.z>1.2)return 0.0;float k='+each(k=>k+'.w*exp(-dot(q-'+k+'.xy,q-'+k+'.xy)*'+k+'.z*'+k+'.z)')+';return '+C+'.w*smoothstep(0.12,1.0,k*(0.45+1.1*cldV2(q*0.0045,3.0)));}\n'+
      'float rainShaft'+c+'(vec3 o,vec3 rd,float L){if('+C+'.w<0.01)return 0.0;float up=uCldB.w-o.y,s0=0.0,s1=L;if(up<0.0){if(rd.y>-1e-4)return 0.0;s0=up/rd.y;}else if(rd.y>1e-4)s1=min(s1,up/rd.y);if(s1<=s0)return 0.0;'+
      'vec2 q0=o.xz+uCld.xy-'+C+'.xy-uRainL.xy*up,u=rd.xz+uRainL.xy*rd.y;float A=max(dot(u,u),1e-4),B=dot(q0,u)/A;vec2 m=q0-u*B;if(dot(m,m)*'+C+'.z>'+(RAINC.far*RAINC.far).toFixed(3)+')return 0.0;'+
      'float d='+each(k=>'rnCore(q0,u,A,s0,s1,'+k+')')+';if(d<1.0)return 0.0;float st=mix(1.0,0.3+1.4*cldV2(vec2((q0.x*u.y-q0.y*u.x)*inversesqrt(A)*'+(1/RAINC.sheet[0]).toFixed(5)+',(o.y-rd.y*B+uRainL.z)*'+(1/RAINC.sheet[1]).toFixed(5)+'),7.0),'+RAINC.sheet[2].toFixed(2)+');return (1.0-exp(-d*st*'+(1/RAINC.vis).toExponential(4)+'))*'+C+'.w*(1.0-smoothstep('+RAINC.top.toFixed(2)+',1.0,(o.y+rd.y*clamp(-B,s0,s1))/uCldB.w));}\n';}).join('');
const RAIN_AIR_GLSL=RAIN_SH_GLSL+'vec3 rainAir(vec3 col,vec3 o,vec3 rd,float L){if(uCellA.w<0.01&&uCellB.w<0.01)return col;vec3 p=o+rd*L;if(p.y<uCldB.w)col*=1.0-'+RAIN_FOOT.toFixed(2)+'*max(rainK0(p),rainK1(p));'+
  'return mix(col,uRainC,max(rainShaft0(o,rd,L),rainShaft1(o,rd,L)));}\n';
for(const k in THREE.ShaderLib){const u=THREE.ShaderLib[k]&&THREE.ShaderLib[k].uniforms;if(u&&u.fogColor){u.uRainK={value:FOG_RAINK};u.uRainL={value:FOG_RAINL};}}
// a cell's cores now, into FOG_RAINK at slot i (0, 1; past them only the cell's own copy): each comes up, drifts a little on through the cell and goes, and its next turn is drawn anew
function rainCores(c,i){const Z=RAINC;if(!c.rk){c.rk=new Float32Array(4*Z.n);c.rs=Math.floor(Math.abs(c.ax)+Math.abs(c.az))%100003;}const K=c.rk;
  for(let k=0;k<Z.n;k++){const h=mulberry(c.rs*31+k*7919),T=lerp(Z.T[0],Z.T[1],h()),ph=c.t/T+h()+k/Z.n,g=Math.floor(ph),u=ph-g,r=mulberry(c.rs*131+k*7919+g*104729),a=r()*TAU,d=Math.sqrt(r())*Z.at*c.R,R=lerp(Z.r[0],Z.r[1],r())*c.R*(0.8+0.4*u),al=d*Math.cos(a)*1.3+(u-0.5)*0.12*c.R,cr=d*Math.sin(a)*0.9;
    K[k*4]=al*WA0+cr*WP0;K[k*4+1]=al*WA1+cr*WP1;K[k*4+2]=1/R;K[k*4+3]=lerp(Z.a[0],Z.a[1],r())*smooth(0,0.3,u)*smooth(1,0.6,u);}
  if(i<2)FOG_RAINK.set(K,i*4*Z.n);}
function rainAt(c,x,y,z){const K=c.rk,up=Math.max(FOG_CLDB[3]-y,0),qx=x-c.x-FOG_RAINL[0]*up,qz=z-c.z-FOG_RAINL[1]*up;if(!K||y>FOG_CLDB[3]+100)return 0;let s=0;for(let k=0;k<4*RAINC.n;k+=4){const a=qx-K[k],b=qz-K[k+1];s+=K[k+3]*Math.exp(-(a*a+b*b)*K[k+2]*K[k+2]);}return c.s*Math.min(1,1.15*s);} // how hard a cell rains at a point, 0 to 1: the shaders' columns
THREE.ShaderChunk.fog_pars_fragment+='\n#ifdef USE_FOG\n'+RAIN_AIR_GLSL+'#endif\n'; // after the chunk's own (clouds.js above, scene.js's fogAir declares it)
const CELLS=[];let cellH=null,cellDry=0,cellWait=null; // cellH: the clock at the last update; cellDry: game hours since it last rained; cellWait: an episode begun while two lived, born (upwind of where the player is then) when the oldest has faded; a later one in that wait takes its place
// An episode (v11.337) is a stretch of rain after at least CELL_DRY game hours without: its cell is born on the frame the rain starts, seeded by that
// quarter hour. To v11.336 the episode was found each frame by walking back from the clock a quarter hour at a time — from a clock that moves, so the
// walk landed on a different quarter hour every 20 real seconds of rain: a new cell each time, born 6 km upwind, and with two alive the oldest dropped
// in one frame, full grown or not (a year of the clock: 865 episodes, 4982 cells, 1047 dropped at over half strength — the person's tower that
// vanished). Now a third cell waits, and the oldest starts its fade (SHWR.fade) for it; an episode that begins in that wait takes the waiting one's place (69 of
// the year's 853: one cell is never seen, none is taken away). A clock that jumps (a save loaded, time skipped) starts dry
// at 0: a save loaded mid-episode gets none, as before.
const CELL_DRY=0.25,CELL_JUMP=0.5;
function cellBirth(ep){const K=SKY,r=mulberry(ep*7919+31),px=player.pos.x,pz=player.pos.z,al=px*WA0+pz*WA1-SHWR.ahead,cr=px*WP0+pz*WP1+(r()-0.5)*2*SHWR.band,R=lerp(SHWR.R[0],SHWR.R[1],r());
  const x=al*WA0+cr*WP0,z=al*WA1+cr*WP1;return {ax:x-K.windOff[0],az:z-K.windOff[1],R:R,t:0,s:0,here:0,x:x,z:z};}
function cellStrength(c){return smooth(0,SHWR.grow,c.t)*smooth(SHWR.life,SHWR.life-SHWR.fade,c.t);}
// the cells' field at a world point, as the shaders' cellK reads it (the first two: uCellA, uCellB); the strongest cell; the deck's base at a point (v11.321): the
// lowest base (FOG_CLDB[3], under the strongest cell's centre) and above it by SHWR.drop of CLOUD_H × how much weaker the cells are there — cldDensT's bl
function cellKAt(x,z){let k=0;for(let i=0;i<2&&i<CELLS.length;i++){const c=CELLS[i],dx=x-c.x,dz=z-c.z;k+=c.s*Math.exp(-(dx*dx+dz*dz)/(c.R*c.R));}return k;}
function cellMax(){let m=0;for(const c of CELLS)m=Math.max(m,c.s);return m;}
function cldBaseAt(x,z){return FOG_CLDB[3]+SHWR.drop*CLOUD_H*Math.max(cellMax()-cellKAt(x,z),0);}
// The fronts (CLD_FNT): each shower, as it starts to die, leaves one where it stands. The dawn roll (CLD_ROLL) is the same front at another size: on a still night cold air drains off the
// giant's slopes and runs out over the sea, and by dawn its edge is one low tube of cloud tens of kilometres long with clear air behind (the Morning Glory
// of the Gulf of Carpentaria, 10 m/s). Its middle is the giant's, held in the world; `ahead` m short of the player at `at` local, so it is over them about dawn; on a night whose wind is under
// `calm`, one in `odds` of those; only where the player is `D` m from the giant. `s`: stronger than a shower's, so the tube is whole.
const CLD_ROLL={u:10,ahead:4500,life:1500,grow:200,fade:400,at:3.5,calm:0.55,odds:5,D:[11000,45000],s:1.5};
const FRONTS=[];let rollDay=-1;
function rollBirth(ahead){const C=CLD_CAPS[0],p=player.pos;if(!C)return null;const d=Math.sqrt((p.x-C.x)*(p.x-C.x)+(p.z-C.z)*(p.z-C.z));if(d<CLD_ROLL.D[0]||d>CLD_ROLL.D[1])return null;
  return {x:C.x,z:C.z,ax:C.x-SKY.windOff[0],az:C.z-SKY.windOff[1],t:0,r:d-ahead,s:0,roll:d-ahead};}
function updateFronts(dt){const K=SKY,F=CLD_FNT,L=CLD_ROLL,lh=clockH+SOLAR_H0,day=Math.floor(lh/DAY_H),h=lh-day*DAY_H;let g=0;
  if(h>=L.at&&h<L.at+0.5&&rollDay!==day){rollDay=day;if(FRONTS.length<F.n&&WX.wind<L.calm&&WX.rain<0.01&&mulberry(day*6151+97)()*L.odds<1){const q=rollBirth(L.ahead);if(q)FRONTS.push(q);}}
  for(let i=FRONTS.length-1;i>=0;i--){const q=FRONTS[i],R=q.roll!==null?L:F;q.t+=dt;if(q.t>R.life){FRONTS.splice(i,1);continue;}
    if(q.roll!==null){q.r=q.roll+L.u*q.t;q.ax=q.x-K.windOff[0];q.az=q.z-K.windOff[1];}else{q.r=Math.sqrt(F.r0*F.r0+F.k*q.t);q.x=q.ax+K.windOff[0];q.z=q.az+K.windOff[1];}
    q.s=smooth(0,R.grow,q.t)*smooth(R.life,R.life-R.fade,q.t)*(q.roll!==null?L.s:1);
    const dx=q.x-player.pos.x,dz=q.z-player.pos.z,e=(Math.sqrt(dx*dx+dz*dz)-q.r+F.w)/F.w;g=Math.max(g,Math.min(q.s,1)*Math.exp(-e*e));}
  for(let i=0;i<2;i++){const q=FRONTS[i],A=i?FOG_FNTB:FOG_FNTA;if(q){A[0]=q.ax;A[1]=q.az;A[2]=q.r;A[3]=q.s;}else{A[0]=0;A[1]=0;A[2]=1;A[3]=0;}}
  K.gust=g;} // the wind as a front goes by, under its cloud and just behind (atmosphere.js windK)
function updateCells(dt){const K=SKY;
  const dh=cellH===null?0:clockH-cellH;cellH=clockH;if(dh<0||dh>CELL_JUMP)cellDry=0;
  if(WX.rain>0.001){if(cellDry>=CELL_DRY){const ep=Math.floor(clockH*4);if(CELLS.length>=SHWR.n){CELLS[0].t=Math.max(CELLS[0].t,SHWR.life-SHWR.fade);cellWait=ep;}else CELLS.push(cellBirth(ep));}cellDry=0;}
  else if(dh>=0&&dh<=CELL_JUMP)cellDry+=dh;
  if(cellWait!==null&&CELLS.length<SHWR.n){CELLS.push(cellBirth(cellWait));cellWait=null;}
  const vx=SHWR.u*WIND_U*WA0-K.wind[0],vz=SHWR.u*WIND_U*WA1-K.wind[1]; // the cell's motion in the field's frame: its own steering less the field's drift
  {const l=-RAINC.lean*(0.3+0.7*K.windS);FOG_RAINL[0]=l*WA0;FOG_RAINL[1]=l*WA1;FOG_RAINL[2]=(FOG_RAINL[2]+RAINC.fall*dt)%(4096*RAINC.sheet[1]);}
  let rain=0,near=0;for(let i=CELLS.length-1;i>=0;i--){const c=CELLS[i];c.t+=dt;if(c.t>SHWR.life){CELLS.splice(i,1);continue;}c.ax+=vx*dt;c.az+=vz*dt;c.x=c.ax+K.windOff[0];c.z=c.az+K.windOff[1];c.s=cellStrength(c);if(!c.front&&c.t>=SHWR.life-SHWR.fade){c.front=true;if(FRONTS.length<CLD_FNT.n)FRONTS.push({x:c.x,z:c.z,ax:c.ax,az:c.az,t:0,r:CLD_FNT.r0,s:0,roll:null});}
    rainCores(c,i);const dx=c.x-player.pos.x,dz=c.z-player.pos.z,d=Math.sqrt(dx*dx+dz*dz);c.here=rainAt(c,player.pos.x,player.pos.y,player.pos.z);rain=Math.max(rain,c.here);near=Math.max(near,c.s*smooth(c.R*3,c.R,d));}
  for(let i=0;i<2;i++){const c=CELLS[i],F=i?FOG_CELLB:FOG_CELLA;if(c){F[0]=c.ax;F[1]=c.az;F[2]=1/(c.R*c.R);F[3]=c.s;}else{F[0]=0;F[1]=0;F[2]=1;F[3]=0;}}
  K.rain=rain;K.cellNear=near;updateFronts(dt);updateSpouts(dt);} // rain: the shaft over the camera; cellNear: a cell within three radii, for the cover's lift and the bow
// ---------- the volume (v11.89, CLOUDS.md §8; the only clouds since v11.90 — the slice deck of v11.17 and the lumps of v11.87 are struck, the person: "this is definitely the system we are going with") ----------
function updateClouds(dt){if(!cldBaked)cldBake();} // the atlas once, when the renderer is up (atmosphere.js updateAtmosphere)
// The deck as a volume: the same field, read from an atlas the GPU bakes once from CLD_NOISE_GLSL (cldBake: a quad over a render target, the noise at every texel of every
// slice — half float where the frame buffer allows it, bytes otherwise), and marched by the dome (atmosphere.js cloudVol). cldDensT is the density at a world point: the field's
// coordinate (the wind's frame, the streets' stretch, the lean, the height in the local deck — a shower cell's is deeper), the threshold rising with the height, the cell bumps and
// the caps as in cldN; the rows' wander is taken once a ray (rowW) since it changes over kilometres. The procedural cldN stays for the shadows and the beam (their materials have
// no texture unit to spare; the two agree to the atlas's interpolation).
const cldTexU={value:null};let cldBaked=false,cldRT=null; // cldRT: the atlas's render target, kept for a read-back
// Close detail (v11.331, CLOUDS.md stage 4): the field above is km across (CLD.sc), so a cloud met close was smooth fog with a smooth edge. Near the
// eye the march adds a small billowed noise to the field's value before the edge (cldDensT, vDetW: 1 to CLD_DET.near, 0 from CLD_DET.far), so
// the edge breaks into lumps and the inside thins and thickens; past CLD_DET.far nothing changes. The noise is a recipe: a 32³ tile of inverted
// cell noise, three octaves (4, 8, 16 cells a side), made at load, CLD_DET.span metres a side, carried by the wind with the field and rising
// through it at CLD_DET.boil m/s. It is mipmapped and read at the level of the march's step (vDetL: a texel half a step), so an octave finer
// than the steps is not sampled — sampled, it showed the jitter's 4×4 grid inside the deck. WebGL2 only (a 3D texture); WebGL1's as before.
const CLD_DET={n:32,span:240,amp:0.25,near:500,far:2400,boil:0.6,lodS:15,lodMax:1,dev:0.5}; // lodS: the step (m) the tile's full level is read to, a level coarser for each doubling, to lodMax; dev: the tile's reach either side of 0.5, set as it is made
function cldDetData(){const N=CLD_DET.n,d=new Uint8Array(N*N*N),fv=new Float32Array(N*N*N),oct=[[4,0.625],[8,0.25],[16,0.125]];
  const h=(i,j,k,o,c)=>{let x=(i*73856093^j*19349663^k*83492791^o*2654435761^c*40503)>>>0;x=Math.imul(x^(x>>>15),0x2c1b3c6d)>>>0;x=Math.imul(x^(x>>>12),0x297a2d39)>>>0;return ((x^(x>>>15))>>>0)/4294967296;};
  const pts=oct.map(([G],o)=>{const a=new Float32Array(G*G*G*3);for(let k=0;k<G;k++)for(let j=0;j<G;j++)for(let i=0;i<G;i++){const q=3*(i+G*(j+G*k));a[q]=i+h(i,j,k,o,1);a[q+1]=j+h(i,j,k,o,2);a[q+2]=k+h(i,j,k,o,3);}return a;});
  const AI=new Int32Array(N*3),AO=new Float32Array(N*3); // per axis, a texel's three cells round it: the wrapped index and the offset to its point
  for(let o=0;o<oct.length;o++){const G=oct[o][0],w=oct[o][1],P=pts[o];
    for(let x=0;x<N;x++){const p=(x+0.5)*G/N,c=Math.floor(p);for(let a=0;a<3;a++){const i=c+a-1,ii=(i+G)%G;AI[x*3+a]=ii;AO[x*3+a]=i-ii-p;}}
    for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){let m=9; // octave by octave, each texel's nearest point among the 27 cells round it
      for(let c=0;c<3;c++){const kz=G*G*AI[z*3+c],oz=AO[z*3+c];for(let b=0;b<3;b++){const ky=kz+G*AI[y*3+b],oy=AO[y*3+b];for(let a=0;a<3;a++){const q=3*(ky+AI[x*3+a]),dx=P[q]+AO[x*3+a],dy=P[q+1]+oy,dz=P[q+2]+oz,e=dx*dx+dy*dy+dz*dz;if(e<m)m=e;}}}
      fv[x+N*(y+N*z)]+=w*(1-Math.min(Math.sqrt(m),1));}}
  let mu=0;for(let i=0;i<fv.length;i++)mu+=fv[i];mu/=fv.length;let dv=0;for(let i=0;i<fv.length;i++){d[i]=Math.round(clamp(fv[i]-mu+0.5,0,1)*255);dv=Math.max(dv,Math.abs(d[i]/255-0.5));}CLD_DET.dev=dv+1/255; // centred: the detail moves the edge both ways, the cloud's size stays
  return d;}
function cldDetTex(){const N=CLD_DET.n,t=new (/** @type {any} */(THREE).Data3DTexture||THREE.DataTexture3D)(cldDetData(),N,N,N); // r138 renamed it Data3DTexture (test/three187.js)
  t.format=THREE.RedFormat;t.type=THREE.UnsignedByteType;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;/** @type {any} */(t).wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t;} // any: r128's types call wrapR a boolean
const cldDetU={value:GL2?cldDetTex():null};
// Wisps (v11.332, CLOUDS.md stage 4): toward a cloud's top (fz CLD_WISP.f0 to f1), where the wind shears it, the close detail's tile is read
// stretched along the wind (la m a tile, against lc across and lv up; on a skew, wsk, so its repeat up does not stack), leaning downwind with the
// height (shear m over the cloud's depth) and sliding along it a little faster than the field (slide m/s), at a larger amplitude: the tops' edges
// torn into strands trailing downwind, the sides lumpy as before. One read per sample where the edge can move, two in the narrow band (f0 to
// f1) where the two mix. (One read at the mix of the two places fails: they are hundreds of tiles apart, so the mix runs through the tile in
// metres of height — stripes.)
const CLD_WISP={f0:0.40,f1:0.55,amp:0.50,la:1400,lc:260,lv:160,shear:400,slide:3};
// Sheets (v11.336, CLOUDS.md stage 4): inside a cloud the fog near the eye is the field's density at each point (the march's own, its close detail and
// wisps with it) × CFOG.deck, varied by the close detail's tile read flattened (h m a tile along, v m up: sheets about three times as wide as they are
// thick), carried by the wind with the field and boiling up as the detail does. m = max(lo, 1 + k·(tile − 0.5)): the tile's spread (0.11) × k, mean ~1,
// so the fog is as thick on the whole as the eye's was to v11.335 and passes thicker and thinner as the eye moves. To v11.335 it was the eye's one
// density to 500 m whatever the cloud did there: nothing passed. Near the eye the march steps `fine` m (from VOL_DT[0]'s 30) while the eye is in cloud
// (gate: the eye's density over gate×CFOG.deck, eased), `extra` more steps for it; on those the light toward the sun is read again only past `lt` m.
// Seen first without it: deep in a cloud a thicker or thinner fog is grey before grey — only where the world shows through did anything pass. So each
// near sample is shaded by the sheet's own slope toward the light (its density `ls` m sunward against here, × g, clamped to 1 ± r): the side of a sheet
// toward the sun lit, the far side in its shade, laid on the march's colour by the near samples' share of it. The tile is read at the step's mip level
// (its texel up is v/32 m) less `bias`: at level 0 its finest octave under a 12 m step showed the jitter's 4×4 grid (seen; as v11.331's detail did),
// at the step's own level the sheets went flat (seen).
const CLD_SHEET={h:340,v:120,k:6,lo:0.15,fine:12,gate:0.25,extra:8,lt:20,ls:12,g:0.9,r:0.4,bias:1,turn:[0.382,0.236]}; // turn (v11.375): the tile is v m tall, so in a climb the same sheets came round every 120 m (seen: 760, 880 and 1,000 m one picture); each time round it now lies this much of itself further along and across, and they lean with it
// Tops and lumps (v11.367, CLOUDS.md §19; the person, 22 Dec 2026: "I really am a fan of that new look for the clouds. Go right ahead with 1-6").
// CLD_TOP: to v11.366 the threshold rose by CLD.rise·fz² alone, 0.30 at the layer's ceiling, and where the field ran over that — a shower's tower (the
// bump, 0.5), a full overcast (a low threshold) — the cloud was cut flat by the ceiling: a table and a blank sheet. Now over `f` of the depth it rises
// again, by (a + ck·the shower's strength) × the square of the way to the ceiling, so every top closes under it on its own, at the height its field
// gives it. From `end` up it rises `shut` more, over any value the field has. In a tower the field itself takes `t` × the close detail's tile at `span` m,
// so it bulges on every side in heads ~700, 350 and 170 m across, as a congestus does (first tried: the ceiling alone moved up and down by it: mesas, seen).
// CLD_MID: the lumps between the field's (its finest octave ~90 m, at 0.02 of its height) and the close detail's (under 60 m, to CLD_DET.far): the same tile
// at `span` m, so its three octaves are ~290, 140 and 70 m — what a flyer reads a cumulus by. `amp` of the tile, `out` of it where it would add cloud
// outside the edge (whole, it left crumbs of cloud round every one), eased in over `base` of the depth so a base stays flat, gone from near to far;
// read a level coarser for each doubling of the step past `lodS` m, a whole level picked by the march's own dither (jit), which the history averages: read
// between two levels it was a third of the march. vCav keeps it: a hollow between two lumps is darker than their crowns
// (atmosphere.js CL_LIT.cav). `wisp`: what is left of the wisps' and the close detail's reach where the lumps are. The light's first sample (vLs 1) reads the lumps
// and not the close detail, its second (vLs 2) neither: with the lumps out of both the lit side was one flat cream (seen). cldThAt is the threshold in JavaScript, for the eye's fog and the map (no turrets).
const CLD_TOP={f:0.5,a:0.42,ck:0.75,t:1.9,span:2700,end:0.8,shut:0.9},CLD_MID={span:1150,amp:0.46,out:0.55,base:0.22,near:6000,far:14000,lodS:32,wisp:0.7};
function cldThAt(fz,ck){const p=Math.max(fz-CLD_TOP.f,0)/(1-CLD_TOP.f),e=smooth(CLD_TOP.end,1,fz);return CLD_S.th+CLD_S.rise*fz*fz+0.8*CLD.rise*Math.pow(Math.max(CLD.base-fz,0)/CLD.base,2)+p*p*(CLD_TOP.a+CLD_TOP.ck*ck)+CLD_TOP.shut*e*e;}
const CLD_VOL_GLSL=CLD_ATLAS_GLSL+(GL2?'uniform highp sampler3D uCldDet;':'')+'float vCav=0.0,vMidW=0.0,vMidL=0.0,vLs=0.0;float vDetW=0.0,vDetL=0.0,vFarE=0.0;vec3 vCv=vec3(0.5,0.0,0.0),vCvA=vec3(0.5,0.0,0.0),vCvB=vec3(0.5,0.0,0.0);float vCvTA=-1e9,vCvTB=-1e9;\n'+'vec3 cldVarAt(vec3 wp){vec2 f=wp.xz+uCld.xy;return cldVar(dot(f,vec2('+WA0.toFixed(5)+','+WA1.toFixed(5)+')),dot(f,vec2('+WP0.toFixed(5)+','+WP1.toFixed(5)+')));}\n'+[(GL2?'vec3 wsk(float a,float y,float c){return vec3(a+0.37,y*0.8+c*0.6+0.11,c*0.8-y*0.6+0.53);}\n'+
  'float cldSheet(vec3 wp,float l){vec2 f=wp.xz+uCld.xy;float v=(wp.y-uTime*'+CLD_DET.boil.toFixed(2)+')*'+(1/CLD_SHEET.v).toExponential(4)+';return max('+CLD_SHEET.lo.toFixed(2)+',1.0+'+CLD_SHEET.k.toFixed(1)+'*(textureLod(uCldDet,vec3(f.x*'+(1/CLD_SHEET.h).toExponential(4)+'+v*'+CLD_SHEET.turn[0].toFixed(3)+'+0.31,v+0.17,f.y*'+(1/CLD_SHEET.h).toExponential(4)+'+v*'+CLD_SHEET.turn[1].toFixed(3)+'+0.73),l).r-0.5));}\n':'')+'float cldDensT(vec3 wp,float rowW,out float fz){vec2 f=wp.xz+uCld.xy;float al=dot(f,vec2('+WA0.toFixed(5)+','+WA1.toFixed(5)+')),cr=dot(f,vec2('+WP0.toFixed(5)+','+WP1.toFixed(5)+'));float ck=cellK(f);float Tl=uVolT.x*(1.0+2.0*ck);fz=(wp.y-uCldB.w-'+(SHWR.drop*CLOUD_H).toFixed(1)+'*max((uVolT.y/uVolT.x-1.0)*0.5-ck,0.0))/Tl;if(fz<0.0||fz>1.0)return 0.0;',
  '  vec3 p=vec3(al*'+(CLD.sc/CLD.stretch).toFixed(8)+'-fz*'+CLD.lean.toFixed(3)+',cr*'+CLD.sc.toFixed(7)+',fz*'+CLD.zk.toFixed(3)+');'+cldMixGLSL('cldFT','vCv')+'n+='+CLD.rowA.toFixed(3)+'*uCldB.x*cos(cr*'+(TAU/CLD.rowL).toFixed(7)+'+4.0*rowW);',
  '  n+=cldForm(wp.xz,f,vCv.x);',
  '  n+='+CLD.bump.toFixed(2)+'*ck;float th=uCld.z+uCldB.z*fz*fz+'+(0.8*CLD.rise).toFixed(3)+'*pow(max('+CLD.base.toFixed(3)+'-fz,0.0)*'+(1/CLD.base).toFixed(4)+',2.0);float tcv=0.0;'+(GL2?'if(ck>0.05&&fz>0.1){tcv=min(ck,1.0)*smoothstep(0.1,0.4,fz)*(textureLod(uCldDet,vec3(f.x*0.8+f.y*0.6,wp.y,f.y*0.8-f.x*0.6)*'+(1/CLD_TOP.span).toExponential(4)+'+vec3(0.13,0.57,0.31),0.0).r-0.5);n+='+CLD_TOP.t.toFixed(2)+'*tcv;}':'')+'{float tp=max(fz-'+CLD_TOP.f.toFixed(2)+',0.0)*'+(1/(1-CLD_TOP.f)).toFixed(4)+',te=smoothstep('+CLD_TOP.end.toFixed(2)+',1.0,fz);th+=tp*tp*('+CLD_TOP.a.toFixed(3)+'+'+CLD_TOP.ck.toFixed(3)+'*ck)+'+CLD_TOP.shut.toFixed(2)+'*te*te;}'+ // v11.367: the tops close on their own (CLD_TOP)
  (GL2?'vCav=tcv;if(vLs<1.5){float mw=vMidW*smoothstep(0.02,'+CLD_MID.base.toFixed(2)+',fz),aw=mw*'+(CLD_MID.amp*CLD_DET.dev).toFixed(4)+';if(aw>0.0&&n>th-'+CLD_MID.out.toFixed(2)+'*aw&&n<th+'+CLD.edge.toFixed(3)+'+0.7*aw){float mv=textureLod(uCldDet,vec3(f.x*0.96+f.y*0.28,wp.y*1.15-uTime*'+CLD_DET.boil.toFixed(2)+',f.y*0.96-f.x*0.28)*'+(1/CLD_MID.span).toExponential(4)+'+vec3(0.21,0.43,0.67),vMidL).r-0.5;vCav+=mv*mw;n+='+CLD_MID.amp.toFixed(3)+'*mv*mw*mix('+CLD_MID.out.toFixed(2)+',1.0,step(mv,0.0));}'+ // v11.367: the lumps (CLD_MID)
  'float sh=smoothstep('+CLD_WISP.f0.toFixed(2)+','+CLD_WISP.f1.toFixed(2)+',fz),am=mix('+CLD_DET.amp.toFixed(3)+','+CLD_WISP.amp.toFixed(3)+',sh),dw=vDetW*am*'+CLD_DET.dev.toFixed(4)+';'+
    'if(vLs<0.5&&dw>0.0&&n>th-dw&&n<th+'+CLD.edge.toFixed(3)+'+dw){'+ // v11.331: read only where it can move the edge: the tile's reach is ±dev, so a sample further than am·dev inside the cloud or out of it stays as it was
    'float dd=0.0;if(sh<1.0)dd+=(1.0-sh)*(textureLod(uCldDet,vec3(f.x,wp.y-uTime*'+CLD_DET.boil.toFixed(2)+',f.y)*'+(1/CLD_DET.span).toExponential(6)+',vDetL).r-0.5);'+
    'if(sh>0.0)dd+=sh*(textureLod(uCldDet,wsk((al-fz*'+CLD_WISP.shear.toFixed(1)+'+uTime*'+CLD_WISP.slide.toFixed(1)+')*'+(1/CLD_WISP.la).toExponential(5)+',(wp.y-uTime*'+CLD_DET.boil.toFixed(2)+')*'+(1/CLD_WISP.lv).toExponential(5)+',cr*'+(1/CLD_WISP.lc).toExponential(5)+'),vDetL).r-0.5);'+ // v11.332: toward the tops the edge combed by the wind (CLD_WISP); both reads only in the narrow band where the two mix
    'n+=vDetW*am*dd;}}':'')+
  'float sd=smoothstep(th-vFarE,th+'+CLD.edge.toFixed(3)+'+vFarE,n);'+
  'return sd;}', // the threshold rises with the height (the tops narrower) and again under CLD.base (the bottom rounded)
  'float cldRowW(vec2 wxz){vec2 f=wxz+uCld.xy;float al=dot(f,vec2('+WA0.toFixed(5)+','+WA1.toFixed(5)+')),cr=dot(f,vec2('+WP0.toFixed(5)+','+WP1.toFixed(5)+'));return cldFT(vec3(al*'+(CLD.sc*0.18).toFixed(8)+',cr*'+(CLD.sc*0.3).toFixed(8)+',0.3));}'].join('\n')+'\n';
function cldBake(){if(cldBaked)return;cldBaked=true;
  try{const A=CLD_ATLAS,mk=type=>new THREE.WebGLRenderTarget(A.w,A.h,{type:type,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false,generateMipmaps:false});
    const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,2),m=new THREE.ShaderMaterial({uniforms:{},vertexShader:'void main(){gl_Position=vec4(position.xy,0.5,1.0);}',
      fragmentShader:CLD_NOISE_GLSL+'void main(){vec2 uv=gl_FragCoord.xy/vec2('+A.w.toFixed(1)+','+A.h.toFixed(1)+');vec2 g=uv*vec2('+A.nx.toFixed(1)+','+(A.nz/A.nx).toFixed(1)+');vec2 f=fract(g);float s=floor(g.x)+floor(g.y)*'+A.nx.toFixed(1)+';vec3 p=vec3(f*'+A.per.toFixed(1)+',(s+0.5)*'+(A.zmax/A.nz).toFixed(6)+');gl_FragColor=vec4(cldF(p),0.0,0.0,1.0);}'}); // a slice's texel: the tile's x,y at the texel's centre, the slice's z at its centre
    sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),m));const gl=renderer.getContext(),prev=renderer.getRenderTarget();
    let rt=mk(THREE.HalfFloatType);renderer.setRenderTarget(rt);let half=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    if(!half){renderer.setRenderTarget(null);rt.dispose();rt=mk(THREE.UnsignedByteType);renderer.setRenderTarget(rt);}
    renderer.render(sc,cam);renderer.setRenderTarget(prev);if(!rt.texture)throw new Error('no texture');cldTexU.value=rt.texture;cldRT=rt;m.dispose();
    console.log('clouds: the atlas baked, '+A.w+'×'+A.h+(half?', half float':', bytes'));}
  catch(e){cldTexU.value=null;console.warn('clouds: no atlas ('+(e&&e.message)+'); the sky keeps the slices');}}
