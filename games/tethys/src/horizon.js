// horizon.js — the horizon tier (v11.64, ARCHIPELAGO step 3): what lies past the far plane, seen from above the water. The far layer ends at
// FAR (1600/1000) and to v11.63 the air's fog closed there (FOG_CUT), so the giant 18 km off could not exist for the eye. Now, with the camera
// in air, a second pass draws first — the sky dome, a sea disc from the surface mesh's edge to HZ_FAR, and one coarse mesh of every island's
// land and shallows (above HZ_CUT) sampled once from sample() at Q.hz metres — through a camera whose near plane sits at HZ_NEAR of the far
// plane, and the main pass draws over it with the depth cleared: everything nearer than the far plane is the world as it was, everything
// beyond is this. The planet's curvature is a vertex-shader drop of d²/2R from the camera's foot (PLANET: 1 g and nothing else, so R is
// Earth's): from the water the giant's shore at 18 km sits 25 m under the sea's curve and its summit stands 2.6° up; from 40 m the shore shows.
// The mesh and the disc are fogged by the same air as the world (scene.js fogAir: the boundary layer and the thin layers, then the clear air toward
// the sky in the ray's direction) without the far cut, and at the fragment's height over the curve, not the dropped one (v11.185: the slab follows
// the planet; fogAir's fl) — so at 18 km from the water the giant keeps ~16–20% of its contrast on an ordinary trade day, ~36% in a calm, ~5% in a
// strong trade and nothing under a shower (world.js HAZE: ~39 km at the water; v11.64–184 a Gaussian near term over clear air, ~23 km on paper and
// ~18 in effect; to v11.63 ~1 km, "a hazy coast" — WATER.md P6). Under
// water nothing changes: the pass is skipped and the dome goes back to the main scene. Built over the first frames above the water (v11.102: a
// slice of HZ_MS a frame, ~1 s of sample() in all; to v11.101 ~0.3 s in one frame, behind the boot's fade; v11.109: a mesh per member, nearest
// first) and kept; nothing streams yet. The pass is not in the tests (the stub's renderer has no clear, so it never runs headless); the land's build is (test/horizon.js, v11.109).
const HZ_NEAR=20,HZ_FAR=250000,HZ_CUT=-5,HZ_R=6371000,HZ_SEA0=0.75; // the pass's near plane (m — not the far plane: near-plane clipping is by view depth, so a plane at FAR cut the dome and anything off-axis to a 32° cone; the main pass overdraws whatever the horizon pass drew nearer than FAR, since its depth is cleared between; 20 rather than 5 for the depth's resolution at 18 km, ~1 m); its far plane; the ground under which no triangle is kept (a triangle stays if any corner is above it, so every shore quad stays; the sea disc covers the rest — at -60 the shallows under the disc fought it for the depth at 18 km and showed as specks on the line); the planet's radius; the sea disc's inner radius as a fraction of FAR (under the surface mesh's edge at 1.05)
// The land's light (v11.288, one light for every distance): the world's own — the key (scene.js `sun`: the sun by day, the moon by night, its strength the beam
// at the player, the cloud over the player taken) along the luminary (uFogS; in air the key's own direction, scene.js shadowFrame), and the fill (`hemi`:
// its sky and ground colours by the normal's tilt) — as three lights the world's terrain, read each frame (hzLight) — with each point's own cloud on the key
// (clouds.js cloudK). To v11.287 it had a light of its own: the sun's colour by the daylight alone (never the moon, never the cloud over the player or over
// the point) and the sky's zenith and horizon colours as the fill (0.62 and 1.15, tuned in v11.65 at noon): past the far plane the land stood in full sun
// under a dark deck and, at night, in the sky's glow alone while the land nearer was moonlit and patched with the clouds' shadows.
const HZ_LIT={key:{value:new THREE.Vector3(1,1,1)},fs:{value:new THREE.Vector3(0.5,0.5,0.5)},fg:{value:new THREE.Vector3(0.1,0.1,0.1)}};
function hzLight(){const kk=sun.intensity/LI,fk=hemi.intensity/LI;HZ_LIT.key.value.set(sun.color.r*kk,sun.color.g*kk,sun.color.b*kk);HZ_LIT.fs.value.set(hemi.color.r*fk,hemi.color.g*fk,hemi.color.b*fk);HZ_LIT.fg.value.set(hemi.groundColor.r*fk,hemi.groundColor.g*fk,hemi.groundColor.b*fk);} // three's lights as its Lambert and Phong sum them (r128's legacy units; r187's ×π, scene.js LI, undone)
const hzScene=new THREE.Scene(),hzCam=new THREE.PerspectiveCamera(CAM_K.fov,innerWidth/innerHeight,HZ_NEAR,HZ_FAR);
const hzLand=new THREE.Group(),hzRock=new THREE.Group();hzScene.add(hzLand);hzScene.add(hzRock);let hzSea=null,hzTried=false; // hzRock: the cut rock that stands on it (lavafalls.js lfHz); hzLand: the members' land meshes (v11.106: one mesh, hzMesh)
sky.onBeforeRender=function(){if(sky.parent===hzScene||sky.parent===CLD_OVR.sky)recGpu(4);};sky.onAfterRender=function(){if(sky.parent===hzScene)recGpu(1);else if(sky.parent===CLD_OVR.sky)recGpuEnd();}; // v11.206: the sky's GPU time apart from the far land and sea (rec.js pass 4) — the timer switched round its one draw, no draw or pass more; the tower's horizon pass was 6.5 ms in air (#149–152), and which of the two it is decides the cut
// the shared fog and sky uniforms, the same objects the world's materials read (scene.js shares them through ShaderLib)
function hzUniforms(){const L=(THREE.ShaderLib&&THREE.ShaderLib.lambert&&THREE.ShaderLib.lambert.uniforms)||{},u={};for(const k of ['uFogC','uFogR','uFogW','uFogP','uFogS','uFogT','uFogA','uFogAC','uMist','uMistC','uMistL','uMistW','uWaterMap','uFloorMap','uWmO','uReach','uReachO','uArr','uArrO','uArrC','uFogB','uSpec','uDeep','uHaloP','uHaloC','uMurk','uFogTC','uSkA','uSkB','uSkC','uSkD','uSkE','uSkF','uSkG','uSkH','uVig','uCld','uCldB','uCellA','uCellB','uFntA','uFntB','uCldL','uRainC','uRainK','uRainL','uCap','uCapC','uPool'])if(L[k])u[k]=L[k];return u;}
const HZ_VS_HEAD='uniform vec3 uFogC;uniform mat3 uFogR;uniform vec4 uFogW;varying float vFogDepth;varying vec3 vFogPos;\n'; // the fog's vertex stage by hand: vFogPos is the dropped world position
const HZ_FS_HEAD='#define USE_FOG\n'+DITHER_PARS+'\n'; // then the chunk: fogAir, skyLite, the mist
function hzMat(vs,fs){return new THREE.ShaderMaterial({uniforms:hzUniforms(),vertexShader:vs,fragmentShader:fs,vertexColors:true,side:THREE.DoubleSide,fog:false});}
const HZ_WOOD=woodK('distance(w,uFogC)')+'float wdY=aWood.y*wdK;'; // the wood's shell (v11.180, scene.js woodGLSL): the same rule by hand — down past the far plane to WOOD_RISE, the field's end (v11.344; to v11.342 always up here, the rise ending at 0.85 of it)
// The tide's mark on the far shore (v11.373): the near ground's own (scene.js BAND_GLSL at the terrain's 0.7: the film between the tides, the bleach over it, the wet
// line walking with the tide), by the point's height over the curve, so the shore is one colour near and far. To v11.372 the far land had none and its sand went
// from the near's yellow to pink at the hand-over. Where a pixel spans more height than the band is tall it goes to nothing, so a far cliff does not glitter.
const HZ_BAND='{float vWy=vFogPos.y+dr;float bk=1.0-smoothstep(1.0,4.0,fwidth(vWy));if(bk>0.0&&vWy<8.0){vec3 c0=col;'+BAND_GLSL(0.7).replace(/gl_FragColor\.rgb/g,'col')+'col=mix(c0,col,bk);}}';
// The lava's layers on a steep face (v11.395): the near ground's own (scene.js ROCK_L), by the height over the curve
const HZ_ROCK=ROCK_L_GLSL('col','(vFogPos.y+dr)','vFogPos.xz','vGr*(1.0-smoothstep('+ROCK_L.ny[1].toFixed(3)+','+ROCK_L.ny[0].toFixed(3)+',normalize(vN).y))');
// The ground's grain on the far land (v11.373; the person: "eerily similar to google maps"): past the regions (~1.5 km) the land was smooth between points Q.hz apart. What that
// drops was measured on 2,900 points of land over 6 m, the ground's own colour and slope against the lattice's between them: the brightness ±16% (`lum`), the slope ±0.1 (`rel`), in patches 20–40 m
// across (`cell`, two sizes of value noise, each with its gradient for the slope). Put back a pixel at a time, each size gone before a patch is a pixel or two (by the ground a pixel spans), and none under
// the wood, whose crowns are its grain. It is the near ground's statistics, not its pebbles: at the hand-over one fades into the other.
const HZ_GRAIN={cell:[26,61],lum:0.09,rel:0.055,fade:[0.3,0.75]}; // drawn at half of what was measured: the same ground drawn by the near mesh (18 m between points, itself smooth between them) and by this has the same contrast so (7.0% against 7.4 at 13–45 m; the whole of it 9.6)
const HZ_GRAIN_PARS='varying float vGr;\nfloat hzH(vec2 p){p=fract(p*vec2(0.1031,0.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x)*2.0-1.0;}\nvec3 hzN(vec2 p){vec2 i=floor(p),f=p-i;i=mod(i,4096.0);vec2 u=f*f*f*(f*(f*6.0-15.0)+10.0),du=30.0*f*f*(f*(f-2.0)+1.0);'+
  'float a=hzH(i),b=hzH(i+vec2(1.0,0.0)),c=hzH(i+vec2(0.0,1.0)),d=hzH(i+vec2(1.0,1.0)),k=a-b-c+d;return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y,du*(vec2(b-a,c-a)+k*u.yx));}\n';
const HZ_GRAIN_FS=(()=>{const G=HZ_GRAIN,n=v=>v.toFixed(4),kl=G.lum/0.42/Math.SQRT2,kr=G.rel/0.8/Math.SQRT2; // 0.42, 0.8: about this noise's rms, its value's and its slope's a cell; two of them
  return 'float gl=1.0;{vec2 gp=vFogPos.xz;float fp=length(fwidth(gp));if(vGr>0.01&&fp<'+n(G.cell[1]*G.fade[1])+'){vec3 g=hzN(gp/'+n(G.cell[0])+')*(1.0-smoothstep('+n(G.cell[0]*G.fade[0])+','+n(G.cell[0]*G.fade[1])+',fp))+hzN(vec2(0.8*gp.x-0.6*gp.y,0.6*gp.x+0.8*gp.y)/'+n(G.cell[1])+'+71.0)*(1.0-smoothstep('+n(G.cell[1]*G.fade[0])+','+n(G.cell[1]*G.fade[1])+',fp));'+
    'gl=exp('+n(kl)+'*g.x*vGr);n=normalize(vec3(n.x-'+n(kr)+'*g.y*vGr*n.y,n.y,n.z-'+n(kr)+'*g.z*vGr*n.y));}}';})();
// A low sun's glare over the land (v11.NNN, atmosphere.js sunGlare): as the dome has it, by how much of the air is before the land, in the sun's colour there
const HZ_GLARE='if(uSunG>0.0){float cs=dot(rd,uFogS.xyz);col=mix(col,mix(uSkD.rgb/max(max(uSkD.r,uSkD.g),max(uSkD.b,1e-3)),vec3('+SUN_DISC.low.map(v=>v.toFixed(2)).join(',')+'),'+SUN_DISC.lowK.toFixed(2)+'),min('+SUN_GLARE+'*uSunG*(1.0-exp(-d*uMist.x)),1.0));}';
const HZ_TERRAIN_MAT=hzMat(HZ_VS_HEAD+'attribute vec4 aWood;varying vec3 vCol;varying vec3 vN;varying float vGr;void main(){vec3 w=(modelMatrix*vec4(position,1.0)).xyz;vec2 dd=w.xz-uFogC.xz;float dr=dot(dd,dd)*'+(0.5/HZ_R).toExponential(6)+';'+HZ_WOOD+'vec4 mv=modelViewMatrix*vec4(position.x,position.y-dr+wdY,position.z,1.0);vFogDepth=length(mv.xyz);vFogPos=vec3(w.x,w.y-dr+wdY,w.z);'+WOOD_DEC+'vCol=mix(color,wdC*aWood.z*wdL,aWood.x*wdF);vGr=1.0-aWood.x*wdF;vN=normal;gl_Position=projectionMatrix*mv;}',
  HZ_FS_HEAD+THREE.ShaderChunk.fog_pars_fragment+'\nvarying vec3 vCol;varying vec3 vN;'+HZ_GRAIN_PARS+ROCK_L_PARS+'void main(){vec3 dv=vFogPos-uFogC;float d=length(dv);if(d<uHzMin)discard;float dr=dot(dv.xz,dv.xz)*'+(0.5/HZ_R).toExponential(6)+';if(vFogPos.y+dr<uHzCut)discard;vec3 n=normalize(vN);'+HZ_GRAIN_FS+'float sd=max(dot(n,uFogS.xyz),0.0);'+(Q.cldSh?'if(sd>0.0)sd*=cloudKs(vec3(vFogPos.x,vFogPos.y+dr,vFogPos.z)).x;':'')+'vec3 col=vCol*gl*(mix(uHzFG,uHzFS,0.5+0.5*n.y)+uHzKey*sd);'+HZ_ROCK+HZ_BAND+ // v11.288: the world's lights (HZ_LIT) and the point's cloud at its height over the curve, not the dropped one
  'vec3 rd=dv/max(d,1e-3);col=fogAir(col,uFogC,rd,d,1.0,dr);col=toneC(eyeC(col,uSkE.w),uSkD.w);'+HZ_GLARE+'gl_FragColor=vec4(dithering(col),1.0);}'); // uSkE.w: the eye's gain (v11.159; v11.162 its colour, eyeC), as the world's fog chunk takes it // lit by the sky's own uniforms (the zenith and horizon as the ambient, the sun's colour by dayK), an approximation of the world's hemisphere and sun that the haze at 1.3 km hides
HZ_TERRAIN_MAT.defaultAttributeValues=Object.assign({},HZ_TERRAIN_MAT.defaultAttributeValues,{aWood:[0,0,1,0]}); // every member carries aWood; the default is for safety (scene.js TERRAIN_MAT)
if(HZ_TERRAIN_MAT.extensions)HZ_TERRAIN_MAT.extensions.derivatives=true;HZ_TERRAIN_MAT.uniforms.uTint=tintU;HZ_TERRAIN_MAT.uniforms.uSunG=uSunG;HZ_TERRAIN_MAT.uniforms.uHzMin={value:FAR*HZ_SEA0};HZ_TERRAIN_MAT.uniforms.uHzCut={value:-1e9};HZ_TERRAIN_MAT.uniforms.uHzKey=HZ_LIT.key;HZ_TERRAIN_MAT.uniforms.uHzFS=HZ_LIT.fs;HZ_TERRAIN_MAT.uniforms.uHzFG=HZ_LIT.fg;HZ_TERRAIN_MAT.fragmentShader='uniform float uSunG;uniform vec4 uTint;uniform float uHzMin;uniform float uHzCut;uniform vec3 uHzKey;uniform vec3 uHzFS;uniform vec3 uHzFG;\n'+HZ_TERRAIN_MAT.fragmentShader; // v11.86.1: the land mesh draws only past HZ_SEA0 of the far plane, where the sea disc starts and the main pass hands over — nearer, its Q.hz-metre triangles can stand over the camera where the fine ground is a hollow (the tuff cone's crater: from its floor the sky was the mesh's tan underside; the person, 23 Sep 2026), and nothing in the main pass covers the sky
// The crown copies past the far plane (v11.343, scene.js WOOD_CROWN; far.js farCrownGeo, woodPack): the regions' crowns from their tree's hand-over
// (by view depth, as the main pass's crown material leaves it) to its own end (WOOD_FIELD.end, v11.344: the field's start; to v11.343 sunk over WOOD_RISE) — drawn here because the main
// pass ends at FAR. The land's light and air (HZ_TERRAIN_MAT's fragment, every distance), the curve's drop;
// its shape by the instance (aShape; scene.js CROWN_GLSL). On the regions' own instance buffers (the main pass's crown mesh's), so one pack serves both.
// The crowns' light past the far plane (v11.345): the land's, but the sun on a face by the far material's thin rule (scene.js FAR_THIN, thinLight:
// 0.65 of it on the lit side, 0.35 through to the other), as the main pass lights the same crowns to the hand-over. To v11.344 the land's full
// n·l: from the hand-over at 0.955 of FAR out, every crown's lit top took half as much sun again, a line of yellow-green the person saw from the
// air (17 Dec 2026) — the region crowns' and the field's alike.
const HZ_CROWN_FS=(()=>{const f=HZ_TERRAIN_MAT.fragmentShader.replace('if(d<uHzMin)discard;','').replace(HZ_BAND,'').replace(HZ_ROCK,'').replace(ROCK_L_PARS,'').replace(HZ_GRAIN_PARS,'').replace(HZ_GRAIN_FS,'float gl=1.0;'),a='float sd=max(dot(n,uFogS.xyz),0.0);';if(f.indexOf(a)<0)throw new Error('HZ_CROWN_FS: the land fragment changed');
  return f.replace(a,'float sd=mix(max(dot(n,uFogS.xyz),0.0),max(-dot(n,uFogS.xyz),0.0),'+FAR_THIN.toFixed(2)+');');})();
const HZ_CROWN_MAT=(()=>{const C=WOOD_CROWN,m=hzMat(HZ_VS_HEAD+'attribute vec4 aShape;uniform vec4 uHzF;varying vec3 vCol;varying vec3 vN;'+CROWN_N_GLSL+'void main(){vec3 cb=(modelMatrix*vec4(instanceMatrix[3].xyz,1.0)).xyz;float ld=distance(cb,uFogC),hh='+crownHash('instanceMatrix')+';'+
  'if(ld<=mix('+C.hz[0].toFixed(1)+','+C.hz[1].toFixed(1)+',hh)){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}'+CROWN_GLSL+
  'if(ld>mix('+WOOD_FIELD.end[0].toFixed(1)+','+WOOD_FIELD.end[1].toFixed(1)+',hh)){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}vec4 w=modelMatrix*instanceMatrix*vec4(cp,1.0);vec2 dd=w.xz-uFogC.xz;w.y-=dot(dd,dd)*'+(0.5/HZ_R).toExponential(6)+';'+
  'vec4 mv=viewMatrix*w;vFogDepth=length(mv.xyz);vFogPos=w.xyz;vCol=color*instanceColor;mat3 im=mat3(instanceMatrix);vN=mat3(modelMatrix)*im*(crownN()/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));gl_Position=projectionMatrix*mv;}',
  HZ_CROWN_FS);
  Object.assign(m.uniforms,{uHzF:{value:HZ_FADE.u},uHzMin:{value:0},uHzKey:HZ_LIT.key,uHzFS:HZ_LIT.fs,uHzFG:HZ_LIT.fg});return m;})();
// The far sea (v11.289, GLOBE §11 2): the surface's topside at its far end, term for term — atmosphere.js SURF_MAT as three lights it (Blinn-Phong:
// the body by the key along the luminary and the fill by the normal, the glint by the key, the emissive body, the sky mirrored at R, the foam) — with
// the slopes it still draws (scene.js seaRough, here with no grid: only the fwidth fade), the rest as su2 (ripVar), its Fresnel, mirrored sky, lobe
// and disc by them, the breaking where the floor shoals the waves (seaBrk), a milky sea's glow over the gold there, the clouds' shadow on the key
// (cloudK, the point at its height over the curve), and the water under it as the column the surface's last stretch goes over to (SEA_RGH.band;
// v11.291 seaUnder, scene.js: the water there seen from above, at the mean level — to v11.290 the open ocean's one colour, seaCol). So past the far plane the sea is what the surface was at it, the glint's road and the clouds' shadows going on to the horizon.
// To v11.288 the disc was v11.65's: the mean surface's mirror, the body by a daylight number, no glint, no shadow — a line at the far plane.
// The key is the surface's own (SUNK_F, scene.js: by the daylight at the water's mean level, as the surface's far end has it).
const HZ_SEA_MAT=hzMat(HZ_VS_HEAD+'uniform float uHzIn;void main(){vec3 q=position;float qr=length(q.xz);q.xz*=max(qr,uHzIn)/max(qr,1.0);vec4 wp=modelMatrix*vec4(q,1.0);vec2 dd=wp.xz-uFogC.xz;wp.y-=dot(dd,dd)*'+(0.5/HZ_R).toExponential(6)+';vec4 mv=viewMatrix*wp;vFogDepth=length(mv.xyz);vFogPos=wp.xyz;gl_Position=projectionMatrix*mv;}',
  HZ_FS_HEAD+THREE.ShaderChunk.fog_pars_fragment+'\nuniform float uBody;uniform vec3 uWin;uniform float uRain;uniform vec3 uHzKey;uniform vec3 uHzFS;uniform vec3 uHzFG;uniform sampler2D uCauG;uniform vec2 uWindOff;uniform float uHzGl;\n'+WSHD_GLSL+seaRoughGLSL('seaRough','uFogTC.y')+RIP_VAR_GLSL+seaBrkGLSL('uFogTC.y')+SEA_G_GLSL+
  'void main(){vec3 dv=vFogPos-uFogC;float d=length(dv);vec3 rd=dv/max(d,1e-3);float dr=dot(dv.xz,dv.xz)*'+(0.5/HZ_R).toExponential(6)+';vec2 p=vFogPos.xz;vec2 dw=waveDep(p,uFogW.x);vec4 rs=seaRough(p,uFogTC.x,1e9,dw);vec2 rv=ripVar(p,d,uFogTC.y);float su2=rs.z+rv.x,s2t=rs.w+rv.y;float fm=max(seaBrk(dw)*0.85,'+GFOAM.mean.toFixed(2)+'*clamp(uFogTC.y-1.0,0.0,1.0)*dw.y);'+
  'float cm=max(-rd.y,0.0);float R=seaFr(mix(sqrt(cm*cm+'+SEA_RGH.fres.toFixed(4)+'*s2t),cm,smoothstep('+REFL_GRAZE[0].toFixed(2)+','+REFL_GRAZE[1].toFixed(2)+',cm)))*(1.0-fm);float a=max(uBody+R-uBody*R,fm);'+ // the facet's own term is the mean's here (cv = cm: the surface's far facets are flat)
  'vec3 N=normalize(vec3(-rs.x,1.0,-rs.y));vec3 Rw=reflect(rd,N);Rw.y=sqrt(max(Rw.y,0.0)*max(Rw.y,0.0)+'+SEA_RGH.refl.toFixed(4)+'*su2);Rw=normalize(Rw+vec3(0.0,1e-3,0.0));'+
  'float mk=0.0;if(uSkF.w>0.0){vec4 fqm=texture2D(uFloorMap,(p-uWmO)*'+WM_SCALE+'+0.5);float gq='+PLK.cmin.toFixed(3)+'*exp2(fqm.a*'+PLK_ENC.toFixed(4)+');mk=uSkF.w*smoothstep('+MILKY.gold[0].toFixed(2)+','+MILKY.gold[1].toFixed(2)+',gq);}'+
  'float yl=uFogW.x+'+WAVE_MEAN.toFixed(4)+';vec3 L=uFogS.xyz;vec3 dir=uHzKey*'+DL_GLSL('yl')+'*'+SPEC_DOWN('yl')+'*max(dot(N,L),0.0);vec2 ck=vec2(1.0);'+(Q.cldSh?'ck=cloudKs(vec3(p.x,vFogPos.y+dr,p.y));':'')+
  'vec3 H=normalize(L-rd);float NH=max(dot(N,H),0.0),LH=max(dot(L,H),0.0),sh=2.0/('+SEA_RGH.m0.toExponential(6)+'+su2)-2.0,Fs=exp2((-5.55473*LH-6.98316)*LH);'+ // three's Blinn-Phong: F_Schlick on the specular colour (0xd8d8d8), G 1/4, D (s/2+1)·NHˢ (its 1/π against the light's π)
  'vec3 cM=cropT(p);vec3 col=vec3(0.070588,0.227451,0.298039)*cM*uBody*(1.0-R)*(1.0-fm)*(dir*ck.x+mix(uHzFG,uHzFS,0.5+0.5*N.y))+(vec3(0.031373,0.094118,0.125490)*cM*uWin*uBody*(1.0-R)+skyRefl(Rw,exp(-'+SEA_RGH.disc.toFixed(1)+'*su2))*R)*(1.0-fm)+vec3(0.88,0.92,0.92)*0.9*uWin*fm'+
  '+vec3('+MILKY.col.map(v=>v.toFixed(2)).join(',')+')*mk*(1.0-R)*(1.0-fm)+dir*ck.y*(((1.0-0.847059)*Fs+0.847059)*0.25*(sh*0.5+1.0)*pow(NH,sh)*seaGk(max(dot(N,L),0.0),max(-dot(N,rd),0.0),su2)*(1.0-fm)*(1.0-0.6*uRain)*a*uHzGl*'+LUM_SET+')+seaUnder(vec3(p.x,yl,p.y),rd,d,cM)*(1.0-a);'+ // the glint at a: the surface's blend takes its specular at its own alpha // cM (v11.461): the body × the plankton's tint, as the near surface's (atmosphere.js SURF_BODY)
  'col=fogAir(col,uFogC,rd,d,1.0,dr);gl_FragColor=vec4(dithering(toneC(eyeC(col,uSkE.w),uSkD.w)),1.0);}');
// The wide map (v11.379): the sea's colour, floor, waves and crops over the whole world. The maps the shaders read are a window 52 km wide about the player (scene.js WM_HALF), and past it a read is the
// window's edge smeared to the horizon: from 3 km up the haze hid it, from 60 the sea was a cross of bands. Past the window's edge the far sea reads this one: WW.n texels over the world, both maps in one
// texture (a unit, not two: the water's in its lower half, the floor's in its upper), made from sample() as they are, WW.ms a frame, once the eye is WW.from m up and the land in sight is built. A sample a
// block of WW.k texels first, straight between them; then every texel of a block whose floor differs from its neighbours' by WW.tol of the map's range (the open deep is one colour for 100 km), nearest first.
const WW={n:[512,320],k:8,ms:4,from:400,tol:0.02,edge:[0.44,0.49],up:20,gen:null,done:false,on:0,f:0,n1:0,cost:0,data:new Uint8Array(512*320*8),tex:null};
WW.tex=new THREE.DataTexture(WW.data,WW.n[0],WW.n[1]*2,THREE.RGBAFormat,THREE.UnsignedByteType);WW.tex.minFilter=WW.tex.magFilter=THREE.LinearFilter;WW.tex.wrapS=WW.tex.wrapT=THREE.ClampToEdgeWrapping;WW.tex.generateMipmaps=false;
const WW_GLSL='uniform sampler2D uWide;uniform float uWideK;uniform float uWideF;\nfloat wideK(vec2 m){vec2 e=abs(m-0.5);return uWideK*max(uWideF,smoothstep('+WW.edge[0].toFixed(2)+','+WW.edge[1].toFixed(2)+',max(e.x,e.y)));}\n'+
  'vec4 wideT(vec2 m,float hi){vec2 w=((m-0.5)*'+(2*WM_HALF).toFixed(1)+'+uWmO-vec2('+WX0.toFixed(1)+','+WZ0.toFixed(1)+'))/vec2('+(WX1-WX0).toFixed(1)+','+(WZ1-WZ0).toFixed(1)+');w.y=(clamp(w.y,'+(0.5/WW.n[1]).toFixed(6)+','+(1-0.5/WW.n[1]).toFixed(6)+')+hi)*0.5;return texture2D(uWide,w);}\n'+
  'vec4 wideW(vec2 m){float k=wideK(m);vec4 a=texture2D(uWaterMap,m);return k>0.0?mix(a,wideT(m,0.0),k):a;}\nvec4 wideF(vec2 m){float k=wideK(m);vec4 a=texture2D(uFloorMap,m);return k>0.0?mix(a,wideT(m,1.0),k):a;}\n';
{const mk='varying float vFogDepth;varying vec3 vFogPos;varying vec3 vFogRel;',F=HZ_SEA_MAT.fragmentShader;if(F.split(mk).length!==2)console.warn('the far sea: the fog chunk is not as the wide map expects');else HZ_SEA_MAT.fragmentShader=F.replace(/texture2D\(uFloorMap,/g,'wideF(').replace(/texture2D\(uWaterMap,/g,'wideW(').replace(mk,mk+'\n'+WW_GLSL);}
HZ_SEA_MAT.uniforms.uHzGl={value:1};HZ_SEA_MAT.uniforms.uWide={value:WW.tex};HZ_SEA_MAT.uniforms.uWideK={value:0};HZ_SEA_MAT.uniforms.uWideF={value:0}; // uWideF (v11.380): the wide map all over, while the window is somewhere new and not filled (far.js wmFar)
function wwTexel(i,j,o){const x=WX0+(i+0.5)/WW.n[0]*(WX1-WX0),z=WZ0+(j+0.5)/WW.n[1]*(WZ1-WZ0),s=osBare(()=>sample(x,z)),c=waterColor(s),p=plankTexel(x,z,s,wmTx);o[0]=c[0];o[1]=c[1];o[2]=c[2];o[3]=p[2];o[4]=clamp(-s.h/FM_SCALE,0,1);o[5]=waveEnergy(x,z,s);o[6]=p[0];o[7]=p[1];WW.n1++;} // far.js wmFill's eight
function wwPut(i,j,o){const D=WW.data,a=(j*WW.n[0]+i)*4,b=a+D.length/2;for(let c=0;c<4;c++){D[a+c]=Math.round(255*clamp(o[c],0,1));D[b+c]=Math.round(255*clamp(o[4+c],0,1));}}
function* wwGen(cx,cz){const [nx,nz]=WW.n,k=WW.k,bx=nx/k,bz=nz/k,C=new Float32Array(bx*bz*8),o=new Float32Array(8);
  for(let j=0;j<bz;j++)for(let i=0;i<bx;i++){wwTexel(i*k+(k-1)/2,j*k+(k-1)/2,o);C.set(o,(j*bx+i)*8);if((i&7)===7)yield;}
  for(let j=0;j<nz;j++){const v=clamp((j-(k-1)/2)/k,0,bz-1),j0=Math.min(bz-2,Math.floor(v)),fv=v-j0;for(let i=0;i<nx;i++){const u=clamp((i-(k-1)/2)/k,0,bx-1),i0=Math.min(bx-2,Math.floor(u)),fu=u-i0,a=(j0*bx+i0)*8;
      for(let c=0;c<8;c++)o[c]=(C[a+c]*(1-fu)+C[a+8+c]*fu)*(1-fv)+(C[a+bx*8+c]*(1-fu)+C[a+bx*8+8+c]*fu)*fv;wwPut(i,j,o);}if((j&31)===31)yield;}
  WW.tex.needsUpdate=true;WW.on=1e-3;yield;const L=[];
  for(let j=0;j<bz;j++)for(let i=0;i<bx;i++){let lo=2,hi=-1;for(let b=Math.max(0,j-1);b<=Math.min(bz-1,j+1);b++)for(let a=Math.max(0,i-1);a<=Math.min(bx-1,i+1);a++){const d=C[(b*bx+a)*8+4];if(d<lo)lo=d;if(d>hi)hi=d;}
    if(hi-lo>WW.tol)L.push([i,j,Math.hypot(WX0+(i+0.5)/bx*(WX1-WX0)-cx,WZ0+(j+0.5)/bz*(WZ1-WZ0)-cz)]);}
  L.sort((p,q)=>p[2]-q[2]);for(const q of L){for(let j=q[1]*k;j<(q[1]+1)*k;j++){for(let i=q[0]*k;i<(q[0]+1)*k;i++){wwTexel(i,j,o);wwPut(i,j,o);}yield;}}}
function wwStep(dt){if(WW.on>0&&WW.on<1)WW.on=Math.min(1,WW.on+dt);HZ_SEA_MAT.uniforms.uWideK.value=WW.on;{const F=HZ_SEA_MAT.uniforms.uWideF;F.value=wmFar?1:Math.max(0,F.value-2*dt);}WW.f++;if(WW.done||camera.position.y<WW.from||HZ&&(hzG||HZ.queue.length)&&WW.on)return;
  if(!WW.gen)WW.gen=wwGen(camera.position.x,camera.position.z);const t0=performance.now();while(performance.now()-t0<WW.ms)if(WW.gen.next().done){WW.done=true;WW.gen=null;WW.tex.needsUpdate=true;break;}WW.cost+=performance.now()-t0;if(WW.on&&WW.f%WW.up===0)WW.tex.needsUpdate=true;}
if(HZ_SEA_MAT.extensions)HZ_SEA_MAT.extensions.derivatives=true; // fwidth (seaRough, ripVar) on WebGL1 (a ShaderMaterial has the object; the stub's has none)
HZ_SEA_MAT.uniforms.uHzIn={value:FAR*HZ_SEA0};HZ_SEA_MAT.uniforms.uBody=surfaceU.uBody;HZ_SEA_MAT.uniforms.uWin=surfaceU.uWin;HZ_SEA_MAT.uniforms.uRain=surfaceU.uRain;HZ_SEA_MAT.uniforms.uHzKey=HZ_LIT.key;HZ_SEA_MAT.uniforms.uHzFS=HZ_LIT.fs;HZ_SEA_MAT.uniforms.uHzFG=HZ_LIT.fg;HZ_SEA_MAT.uniforms.uCauG={value:CAU_GTEX};HZ_SEA_MAT.uniforms.uWindOff=windOffU; // v11.237: where the disc starts this frame (hzIn); its rings nearer are drawn onto it. v11.289: the surface's own objects
// the extent: the world's square with its apron, and every island record's land or rim with a margin
function hzExtent(){let x0=WX0-2000,x1=WX1+2000,z0=WZ0-2000,z1=WZ1+2000;for(const R of ISLANDS){const r=((R.land?R.land.r:R.rimR||0)+3000)*R.sc;x0=Math.min(x0,R.x-r);x1=Math.max(x1,R.x+r);z0=Math.min(z0,R.z-r);z1=Math.max(z1,R.z+r);}return [x0,x1,z0,z1];}
// v11.102: the box grew with the model's records (111 × 98 km for seed 32, against the square's 56) and most of it is open sea, so the mesh is no
// longer sampled whole. A coarse pass at HZ_C·Q.hz, only inside some record's land, rim or cone, finds the cells that can hold something over
// HZ_CUT — a corner over it, or a reef's rim through it (a ring narrower than the coarse step) — and only those are sampled at Q.hz; the rest
// of the box is the sea disc's. ~1 s of sample() for seed 32 (node), against v11.101's ~0.25 for the square whole (v11.106's world: ~2.3 s).
// And it is built a slice at a time (hzStep, HZ_MS a frame) rather than in one frame: the disc and the sky draw from the first, the land when done.
const HZ_C=4,HZ_MS=6;
// v11.373, the shore's finer step (the person, 22 Dec 2026: "the islands are smaller than the smallest unit of the furthest LOD … some weird combo of missing land,
// water and the reflection from the sun"): one height every Q.hz m lost the atolls' islets between its points (of 110 pieces of land under 300 m across in six
// members, 80 had no point on dry ground) or kept a corner of one, a shard. Q.hz everywhere finer is 16 times the triangles; what shows is the shore. So a quad
// that is wrong about the ground between the tides — its middle or an edge's middle more than `tol` m off its own two triangles, somewhere within `tide` m of the
// mean sea (the springs reach ±4.5), none of its corners all deeper than `deep` — is drawn as k×k (hzFine: the lattice's heights alone decide, so two members
// agree). A flat reef is right as it is and costs nothing. Where a fine quad meets one that is not, its edge's vertices lie on that one's edge
// (hzMember fuse), so the two meet with no crack. Of the 110 pieces 97 are drawn (46 before), the rest rocks under ~35 m; the shore was wrong over 12–27% of the
// ground near the tide's line, by the tide, and is over 4–9%.
// What pays for it: a member's quads go in tiles of `tile` coarse cells a side (12.8 km), each its own index on the member's one set of vertices, so the view
// culls them (to v11.372 the whole of a 95 km member was drawn for one bay); and a tile past `far` m draws its plain quads, as v11.372 (hzTiles): there a step is 3 pixels.
// v11.395: and a quad on a tall steep face — its corners further apart in height than `rise` of the step — whose middle or an edge's middle is off its triangles by more than `wall` of it: a wall's grooves are 300 m
// apart (world.js RAIN), and at Q.hz a step they were lost or came out as teeth
// v11.NNN: each of a shore's fine quads is halved along the line that is nearer level. Halved all one way, a beach that ran the other way was saw-toothed, a tooth a quad, from every height the map is seen at. A wall's stay as they were: the crowns on it are seated on them (WH)
const HZ_SHORE={k:4,tide:5,deep:30,tol:0.6,tile:32,far:30000,rise:1,wall:0.15};
function hzFine(hAt,fAt,i,j){const K=HZ_SHORE.k,h=K>>1,a=hAt(i,j),b=hAt(i+1,j),c=hAt(i,j+1),d=hAt(i+1,j+1),lo=Math.min(a,b,c,d),hi=Math.max(a,b,c,d),T=HZ_SHORE.tide,e=HZ_SHORE.tol,I=i*K,J=j*K;if(hi<-HZ_SHORE.deep)return false;
  if(lo>T+3){if(hi-lo<HZ_SHORE.rise*Q.hz)return false;const w=HZ_SHORE.wall*Q.hz,p=(I,J,m)=>Math.abs(fAt(I,J)-m)>w;return p(I+h,J+h,(b+c)/2)||p(I+h,J,(a+b)/2)||p(I,J+h,(a+c)/2)||p(I+h,J+K,(c+d)/2)||p(I+K,J+h,(b+d)/2);}
  const o=(I,J,m)=>{const v=fAt(I,J);return Math.abs(v-m)>e&&Math.max(v,m)>-T&&Math.min(v,m)<T;};
  return o(I+h,J+h,(b+c)/2)||o(I+h,J,(a+b)/2)||o(I,J+h,(a+c)/2)||o(I+h,J+K,(c+d)/2)||o(I+K,J+h,(b+d)/2);} // (b+c)/2: the two triangles' shared edge
// v11.109 (GLOBE §10.1, before the province: a horizon mesh per member): each live coarse cell belongs to one member — of the records whose
// top holds its centre, the one it lies deepest inside (its distance over the top's radius least; the first in ISLANDS on a tie) — and each
// member's cells are one mesh, the members built in order of the camera's distance to their tops' edge when the build starts, so the nearest
// land shows first (the giant and the 308 m island in a fraction of the whole). A vertex on a boundary between two members is the same lattice
// point sampled for both, so they meet exactly; the cells, their quads and their vertices are v11.102's, and the union is its one mesh
// triangle for triangle (test/horizon.js). Each mesh is culled by its own sphere, widened by HZ_DROP for the curvature's drop.
const HZ_DROP=4000; // m: the most the vertex shader lowers a point a camera in the world can see (~200 km off: d²/2R ≈ 3.1 km), on each mesh's bounding sphere
// v11.113 (GLOBE §10.1, the province): the members are built as they come into sight, not all at the first surfacing. HZ is the lattice and every
// member's top, fixed by hzSetup at the first build; hzWatch, each frame above the water, queues the members whose top the camera could see
// from its height (hzSight: the two horizon distances, 3.57 km·√h each way, and the top's own radius) nearest first; hzStep builds them one at a
// time (hzMember), each with its own sample caches, so a province's members cost what is near and nothing is kept of the samples. hzGen(cx, cz)
// builds every member nearest first, as v11.109–112 did at the first surfacing (test/horizon.js).
let HZ=null,hzG=null,hzOf=null; // hzG the member being built, a slice at a time; hzOf which
function hzSetup(){if(HZ)return HZ;const E=hzExtent(),S=Q.hz,C=S*HZ_C,x0=E[0],z0=E[2],nx=Math.ceil((E[1]-x0)/S)+1,nz=Math.ceil((E[3]-z0)/S)+1;
  // what can stand over HZ_CUT is inside a record's land, rim or cone (its radius warped +16%, and a coarse cell's diagonal): only those cells
  // (v11.107: and a bare summit over the sea, to its terraces' foot — the low island m150, 50 m, the first record with no land or rim above water)
  // are sampled at all; of them, a cell is live with a corner over the cut or a rim through it. h: the top's height for its sight (v11.113)
  const tops=ISLANDS.map(R=>({x:R.x,z:R.z,t:((R.land?R.land.r:R.rimR!==undefined?R.rimR+R.rimW:R.h0>0&&R.terr?R.terr.r1:0)*1.16)*R.sc+C*0.75,r:(R.rimR||0)*R.sc,w:(R.rimW||0)*R.sc+C,id:R.id,
    h:R.land?R.land.h:R.rimR!==undefined?(R.rimH||0)+6:R.h0+(R.knob||0),to:0,lat:null,first:false,gen:null})).filter(q=>q.t>C*0.75); // to: set below, in the literal so every top is one shape (v11.193, test/types.js); lat (v11.344): its land's lattice once built, for the field (hzLat)
  for(const q of tops){const R=ISLANDS.find(I=>I.id===q.id);q.to=R&&R.lmax?(q.t-C*0.75)/R.lmax+C*0.75:q.t;} // v11.135: the order by an island's size without its farthest lobe (t, the cells' and the sight's, is its bound)
  HZ={S,C,x0,z0,nx,nz,cx:Math.ceil((nx-1)/HZ_C),cz:Math.ceil((nz-1)/HZ_C),tops,built:new Set(),queue:[],n:{cells:0,v:0,t:0,f:0,ms:0}};gndSetup(x0,z0,S,tops);return HZ;} // v11.325: the march's ground (atmosphere.js GND), filled as the members are built
function hzSight(q,cy){return 3570*(Math.sqrt(Math.max(cy,2))+Math.sqrt(Math.max(q.h,1)))+q.t;} // m: how far off the member's top can stand above the camera's horizon
function hzWatch(x,y,z){const H=hzSetup();let added=false;for(const q of H.tops){if(H.built.has(q)||q.queued)continue;if(Math.hypot(q.x-x,q.z-z)<hzSight(q,y)){q.queued=true;H.queue.push(q);added=true;}}
  if(added)hzSort(x,z);}
const HZ_FIRST=20000; // m (v11.394): a member marked `first` (the picker's shot, while the title is up: pick.js pickPrep) is built as if it were no farther off than this
function hzSort(x,z){const far=q=>{const d=Math.hypot(q.x-x,q.z-z)-q.to;return q.first?Math.min(d,HZ_FIRST):d;};HZ.queue.sort((a,b)=>far(a)-far(b));} // the queue, nearest first
function* hzMember(m){const H=hzSetup(),{S,C,x0,z0,nx,nz,cx,cz,tops}=H,t0=performance.now();let tq=t0;
  const CH=new Map(),cH=(i,j)=>{const k=j*(cx+1)+i;let h=CH.get(k);if(h===undefined){h=sampleH(x0+i*C,z0+j*C);CH.set(k,h);}return h;};
  // v11.394: a point is sampled once. Its height and the ground's fields there (NF of them) are kept while the member is built, by slot; to v11.393 a vertex sampled again what its height had been read from (512,000 samples for the 300,000 points of the giant's)
  const hs=[],FB=[],keepF=(x,z)=>{const n=hs.length,b=n&4095,co=CC_OFF;if(!b)FB.push(new Float32Array(4096*NF));CC_OFF=1;hs.push(sample(x,z,f).h);CC_OFF=co;const B=FB[n>>12];for(let c=0,o=b*NF;c<NF;c++)B[o+c]=f[c];return n;},fields=n=>{const B=FB[n>>12];for(let c=0,o=(n&4095)*NF;c<NF;c++)f[c]=B[o+c];return f;};
  const f=new Float32Array(NF),HH=new Map(),hSlot=(i,j)=>{const k=j*nx+i;let n=HH.get(k);if(n===undefined){n=keepF(x0+i*S,z0+j*S);HH.set(k,n);}return n;},hAt=(i,j)=>hs[hSlot(i,j)];
  const K=HZ_SHORE.k,s1=S/K,NX=(nx-1)*K+1,FH=new Map(),fSlot=(I,J)=>{const k=J*NX+I;let n=FH.get(k);if(n===undefined){n=keepF(x0+I*s1,z0+J*s1);FH.set(k,n);}return n;},fAt=(I,J)=>{if(I%K===0&&J%K===0)return hAt(I/K,J/K);return hs[fSlot(I,J)];}; // v11.373: the shore's own lattice, K to a step
  const RF=new Map(),fine=(i,j)=>{if(i<0||j<0||i>=nx-1||j>=nz-1)return true;const k=j*nx+i;let r=RF.get(k);if(r===undefined){r=hzFine(hAt,fAt,i,j);RF.set(k,r);}return r;};
  const cT=new Float32Array(3),wT=new Float32Array(4);
  const cells=[],i0=Math.max(0,Math.floor((m.x-m.t-x0)/C)),i1=Math.min(cx-1,Math.floor((m.x+m.t-x0)/C)),j0=Math.max(0,Math.floor((m.z-m.t-z0)/C)),j1=Math.min(cz-1,Math.floor((m.z+m.t-z0)/C));
  for(let j=j0;j<=j1;j++){for(let i=i0;i<=i1;i++){const mx=x0+(i+0.5)*C,mz=z0+(j+0.5)*C;let own=null,bu=2,rim=false;
      for(const q of tops){const d=Math.hypot(mx-q.x,mz-q.z);if(d<q.t){const u=d/q.t;if(u<bu){bu=u;own=q;}if(q.r>0&&Math.abs(d-q.r)<q.w)rim=true;}}
      if(own!==m)continue;if(rim||Math.max(cH(i,j),cH(i+1,j),cH(i,j+1),cH(i+1,j+1))>-HZ_SHORE.deep)cells.push(i,j);} // v11.373: to HZ_SHORE.deep, not HZ_CUT: an islet inside a coarse cell with every corner in the pass beside it
    if(performance.now()-tq>HZ_MS){yield;tq=performance.now();}}
  const keep=new Map(),pos=[],col=[],nrm=[],wd=[],wf=[],TL=new Map(),li=Math.round((m.x-x0)/S),lj=Math.round((m.z-z0)/S),[ox,oz]=originOf(x0+li*S,z0+lj*S),OL=ORIGIN.on; // v11.110: the mesh at a lattice point by the member, its vertices whole steps from it
  const use=(i,j)=>{const k=j*nx+i;let v=keep.get(k);if(v!==undefined)return v;const x=x0+i*S,z=z0+j*S,n=hSlot(i,j),h=hs[n];
    const gx=(hAt(Math.min(i+1,nx-1),j)-hAt(Math.max(i-1,0),j))/(2*S),gz=(hAt(i,Math.min(j+1,nz-1))-hAt(i,Math.max(j-1,0)))/(2*S),sl=Math.sqrt(gx*gx+gz*gz),L=Math.sqrt(gx*gx+1+gz*gz);
    terrainColor(x,z,h,fixF(fields(n),sl),sl,cT,0,wT);gndPut(i,j,CC.on&&x>CC_B[0]&&x<CC_B[2]&&z>CC_B[1]&&z<CC_B[3]?sampleH(x,z):h);v=pos.length/3;pos.push(OL?(i-li)*S:x,h,OL?(j-lj)*S:z);col.push(cT[0],cT[1],cT[2]);wd.push(wT[0],wT[1],wT[2],wT[3]);wf.push(hzB3(_wd.dry,_wd.hi,_wd.cl),hzB3(_wd.cov,_wd.wind,f[FI.rel]),_wd.dev);nrm.push(-gx/L,1/L,-gz/L);keep.set(k,v);return v;};
  // a vertex of the shore's lattice: a step's own point is the coarse vertex; one on an edge shared with a quad drawn whole is that edge's, by its ends (its height, colour, normal and wood), else its own
  const WQ=new Map(),WH=[],FV=new Map(),edge=(I,J)=>{const a=I%K,b=J%K;if(a&&b)return 0;const i=(I-a)/K,j=(J-b)/K;return a?(fine(i,j)&&fine(i,j-1)?0:1):fine(i,j)&&fine(i-1,j)?0:2;}; // 1 along x, 2 along z
  const fh=(I,J)=>{if(I%K===0&&J%K===0)return fAt(I,J);const e=edge(I,J);if(!e)return fAt(I,J);const a=I%K,b=J%K,i=(I-a)/K,j=(J-b)/K,t=(a+b)/K,p=hAt(i,j),q=e===1?hAt(i+1,j):hAt(i,j+1);return p+(q-p)*t;};
  const fuse=(I,J)=>{const a=I%K,b=J%K,i=(I-a)/K,j=(J-b)/K;if(!a&&!b)return use(i,j);const k=J*NX+I;let v=FV.get(k);if(v!==undefined)return v;const h=fh(I,J);
    if(edge(I,J)){const p=use(i,j),q=a?use(i+1,j):use(i,j+1),t=(a+b)/K,near=t<0.5?p:q;v=pos.length/3;pos.push(OL?(I-li*K)*s1:x0+I*s1,h,OL?(J-lj*K)*s1:z0+J*s1);
      for(let c=0;c<3;c++){col.push(col[p*3+c]+(col[q*3+c]-col[p*3+c])*t);nrm.push(nrm[p*3+c]+(nrm[q*3+c]-nrm[p*3+c])*t);wd.push(wd[p*4+c]+(wd[q*4+c]-wd[p*4+c])*t);}wd.push(wd[near*4+3]);}
    else{const x=x0+I*s1,z=z0+J*s1,n=fSlot(I,J);const gx=(fAt(Math.min(I+1,NX-1),J)-fAt(Math.max(I-1,0),J))/(2*s1),gz=(fAt(I,Math.min(J+1,(nz-1)*K))-fAt(I,Math.max(J-1,0)))/(2*s1),sl=Math.sqrt(gx*gx+gz*gz),L=Math.sqrt(gx*gx+1+gz*gz);
      terrainColor(x,z,h,fixF(fields(n),sl),sl,cT,0,wT);v=pos.length/3;pos.push(OL?(I-li*K)*s1:x,h,OL?(J-lj*K)*s1:z);col.push(cT[0],cT[1],cT[2]);nrm.push(-gx/L,1/L,-gz/L);wd.push(wT[0],wT[1],wT[2],wT[3]);}
    wf.push(0,0,0);FV.set(k,v);return v;}; // wf is read at the coarse vertices only (hzLat)
  for(let c=0;c<cells.length;c+=2){const ci=cells[c],cj=cells[c+1],tk=Math.floor(cj/HZ_SHORE.tile)*4096+Math.floor(ci/HZ_SHORE.tile);let tl=TL.get(tk);if(!tl){tl={n:[],f:[],fine:false};TL.set(tk,tl);}const idx=tl.n; // n: the tile as drawn near, f: its plain quads
    for(let j=cj*HZ_C;j<Math.min((cj+1)*HZ_C,nz-1);j++){for(let i=ci*HZ_C;i<Math.min((ci+1)*HZ_C,nx-1);i++){const dry=hAt(i,j)>=HZ_CUT||hAt(i+1,j)>=HZ_CUT||hAt(i,j+1)>=HZ_CUT||hAt(i+1,j+1)>=HZ_CUT,fn=fine(i,j);if(!dry&&!fn)continue;
        if(dry){const A=use(i,j),B=use(i+1,j),Cc=use(i,j+1),D=use(i+1,j+1);tl.f.push(A,Cc,B,B,Cc,D);if(!fn){idx.push(A,Cc,B,B,Cc,D);continue;}} // a→b along +x, a→c along +z, the far layer's winding (a fine quad's corners too: the field stands on them, hzLat)
        H.n.f++;tl.fine=true;const shore=Math.min(hAt(i,j),hAt(i+1,j),hAt(i,j+1),hAt(i+1,j+1))<=HZ_SHORE.tide+3;if(!shore){WQ.set(j*nx+i,WH.length);for(let J=j*K;J<=(j+1)*K;J++)for(let I=i*K;I<=(i+1)*K;I++)WH.push(fh(I,J));} // WQ, WH (v11.477): a wall's quarters as drawn, for the crowns on it (fieldTile)
        for(let J=j*K;J<(j+1)*K;J++)for(let I=i*K;I<(i+1)*K;I++){if(fh(I,J)<HZ_CUT&&fh(I+1,J)<HZ_CUT&&fh(I,J+1)<HZ_CUT&&fh(I+1,J+1)<HZ_CUT)continue;const A=fuse(I,J),B=fuse(I+1,J),Cc=fuse(I,J+1),D=fuse(I+1,J+1);if(shore&&Math.abs(fh(I,J)-fh(I+1,J+1))<Math.abs(fh(I+1,J)-fh(I,J+1)))idx.push(A,Cc,D,A,D,B);else idx.push(A,Cc,B,B,Cc,D);}}
      if(performance.now()-tq>HZ_MS){yield;tq=performance.now();}}}
  H.built.add(m);H.n.cells+=cells.length/2;gndFlush();H.n.ms+=performance.now()-t0;if(!pos.length)return;hzLat(m,keep,pos,wd,wf,nx,WQ,WH);H.n.v+=pos.length/3;
  const at={position:new THREE.Float32BufferAttribute(pos,3),color:new THREE.Float32BufferAttribute(col,3),normal:new THREE.Float32BufferAttribute(nrm,3),aWood:new THREE.Float32BufferAttribute(wd,4)};
  for(const tl of TL.values()){if(!tl.n.length&&!tl.f.length)continue;const ix=tl.n.length?tl.n:tl.f,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const L of [tl.n,tl.f])for(const v of L)for(let c=0;c<3;c++){const q=pos[v*3+c];if(q<lo[c])lo[c]=q;if(q>hi[c])hi[c]=q;}
    const ctr=V3((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2),rad=len3(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2,geo=L=>{const g=new THREE.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);g.setIndex(L);g.boundingSphere=new THREE.Sphere(ctr.clone(),rad+HZ_DROP);return g;};
    const near=geo(ix),far=tl.fine&&tl.f.length?geo(tl.f):null,mesh=new THREE.Mesh(near,HZ_TERRAIN_MAT);mesh.name=m.id;mesh.position.set(ox,0,oz);hzLand.add(mesh);H.n.t+=ix.length/3;if(far)HZ_TILES.push({mesh:mesh,near:near,far:far,x:ox+ctr.x,z:oz+ctr.z,r:rad});}
  yield* ccHz(m.id);
  yield* lfHz(m.id);} // v11.492: the lava falls' crust, the near one's own triangles (lavafalls.js)
const HZ_TILES=[]; // the tiles with a finer shore
function hzTiles(c){for(const t of HZ_TILES)t.mesh.geometry=Math.hypot(t.x-c.x,t.z-c.z)-t.r>HZ_SHORE.far?t.far:t.near;}
function* hzGen(cx0,cz0){const H=hzSetup(),order=H.tops.slice().sort((a,b)=>(Math.hypot(a.x-cx0,a.z-cz0)-a.to)-(Math.hypot(b.x-cx0,b.z-cz0)-b.to));
  for(const m of order)yield* hzMember(m);
  console.log('horizon: '+H.nx+'×'+H.nz+' at '+H.S+' m, '+H.n.cells+' coarse cells live, '+H.n.f+' quads fine at the shore, '+hzLand.children.length+' tiles, '+H.n.v+' vertices, '+H.n.t+' triangles, '+H.n.ms.toFixed(0)+' ms');}
// the sea disc: rings from HZ_SEA0·FAR to HZ_FAR, spaced by a power so the near rings are fine, about the camera each frame (the drop is the shader's).
// v11.237: and HZ_IN rings more inside it, on the same spacing (to ~0.16 of the far plane), which the vertex shader draws onto the circle at uHzIn:
// at HZ_SEA0·FAR from any eye over ~3 m above the tide, so the disc is v11.233's there, triangle for triangle (the inner ones of no area), and nearer
// from a low eye (hzIn). Since v11.237 the water dome steps aside wherever the sea's face might not be in front of it (atmosphere.js DOME_M), and a
// ray that passes over the surface mesh's waves to the far plane can reach the tide nearer than the disc's HZ_SEA0 from a low eye, where the pass
// has only its clear colour. On the sea line the sky's cut a pixel's step down covers that at ordinary sizes (the scans at 720 and 900 rows found
// none without the reach-in); this is the guarantee where it would not: a fine screen, a very low eye, shoaled water. A ray the main pass's sea does not cover meets the drawn far sea (never lower
// than HZ_DIP under the tide past HZ_SEA0·FAR: the faded waves' mean and what the grid still draws of the 150 m swell's trough, shoaled) beyond the
// far plane, so it reaches the tide past FAR·h/(h+HZ_DIP) for an eye h over it — where the disc now starts.
const HZ_IN=5,HZ_DIP=0.9; // the rings inside HZ_SEA0·FAR; m, the most the drawn sea sits under the tide past HZ_SEA0·FAR (0.73 by test/horizon.js: WAVE_MEAN shoaled to the cap, 0.48, and what is left there of the 150 m swell's trough)
// v11.319 (the person, 12 Dec 2026, from 2000 m on #304's preview: "I look down and see this empty circle below me"): the disc's hole is the main pass's
// sea to fill, and that sea is drawn only to the far plane, so from an eye high over the tide it drew none of it and the hole showed the pass's clear colour
// under the clouds, as wide as HZ_SEA0·FAR. A point within HZ_REACH·FAR of the eye is in front of the far plane whatever the view (its depth is at most its
// distance), so the hole is held inside that sphere's crossing of the tide, √((HZ_REACH·FAR)² − h²), and closes from an eye HZ_REACH·FAR up; the
// ring at HZ_EPS m is the centre that closes it (the shader's max(r, uHzIn)/max(r, 1) pushes it out with the rest while there is a hole; at 1 m, so the
// division leaves it where it is when there is none: a metre from 1500 m up is a hundredth of a pixel).
const HZ_REACH=0.95,HZ_EPS=1;
const HZ_LOW=0.1; // m (v11.468): the least the far sea lies under the eye. In the trough of a wave the eye is in air and under the tide's level, by a metre in a storm; the disc at the tide was then a ceiling over it, cut off at HZ_NEAR: a flat dark band of sea standing over the horizon (reports #464, #465), and under the horizon there was neither sea nor sky
function hzLevel(y){return Math.min(TIDE,y-HZ_LOW);} // where the far sea lies for an eye at y: the tide, or just under the eye
function hzIn(h){const e=Math.max(h,0),f=HZ_REACH*FAR;return Math.min(FAR*HZ_SEA0,FAR*e/(e+HZ_DIP),Math.sqrt(Math.max(f*f-e*e,0)));} // m: the disc's inner radius for an eye h over the tide
function hzSeaBuild(){const K=18,NS=96,r0=FAR*HZ_SEA0,p=[],c=[],ix=[];for(let k=-HZ_IN-1;k<=K;k++){const r=k<-HZ_IN?HZ_EPS:r0*Math.pow(HZ_FAR/r0,k/K);for(let s=0;s<NS;s++){const a=s/NS*TAU;p.push(Math.cos(a)*r,0,Math.sin(a)*r);c.push(1,1,1);}}
  for(let k=0;k<K+HZ_IN+1;k++)for(let s=0;s<NS;s++){const a=k*NS+s,b=k*NS+(s+1)%NS,cc=a+NS,d=b+NS;ix.push(a,cc,b,b,cc,d);}
  const sgm=new THREE.BufferGeometry();sgm.setAttribute('position',new THREE.Float32BufferAttribute(p,3));sgm.setAttribute('color',new THREE.Float32BufferAttribute(c,3));sgm.setIndex(ix);hzSea=new THREE.Mesh(sgm,HZ_SEA_MAT);hzSea.frustumCulled=false;hzScene.add(hzSea);}
// The view from high (v11.379): the disc of the low eye ends at HZ_FAR, which is the horizon from 5 km up, and its rings are 60 km apart there. From where the disc has no hole (hzIn: HZ_HIGH·FAR) another is drawn:
// its rim HZ_HIGHS.out past the horizon whatever the height, √(2·HZ_R·h), its rings spaced by a power so its chords hold to the curve (56 × 96: twice as many each way cost an eighth of a frame at 3 km and looked the same); the pass's planes go out with it (hzPlanes), and the land under the tide is not
// drawn, so the shore is the tide's own line and not where the disc's chords and the depth's steps put it.
const HZ_HIGH=1.25,HZ_HIGHS={out:1.12,rings:56,seg:96,pow:1.6,near:0.25,top:6000,gl:[0.12,9000,50000]};let hzSeaHi=null;
function hzHighBuild(){const K=HZ_HIGHS.rings,S=HZ_HIGHS.seg,p=[0,0,0],c=[1,1,1],ix=[];for(let k=1;k<=K;k++){const r=Math.pow(k/K,HZ_HIGHS.pow);for(let s=0;s<S;s++){const a=s/S*TAU;p.push(Math.cos(a)*r,0,Math.sin(a)*r);c.push(1,1,1);}}
  for(let s=0;s<S;s++)ix.push(0,1+(s+1)%S,1+s);for(let k=1;k<K;k++)for(let s=0;s<S;s++){const a=1+(k-1)*S+s,b=1+(k-1)*S+(s+1)%S;ix.push(a,b,a+S,b,b+S,a+S);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);hzSeaHi=new THREE.Mesh(g,HZ_SEA_MAT);hzSeaHi.frustumCulled=false;hzSeaHi.visible=false;hzScene.add(hzSeaHi);}
function hzRim(h){return Math.max(HZ_FAR,HZ_HIGHS.out*Math.sqrt(2*HZ_R*Math.max(h,0)));} // m: how far the far pass reaches from an eye h over the tide
function hzPlanes(h){const far=hzRim(h),near=Math.max(HZ_NEAR,HZ_HIGHS.near*(h-HZ_HIGHS.top));if(hzCam.far!==far||hzCam.near!==near){hzCam.far=far;hzCam.near=near;hzCam.updateProjectionMatrix();}
  const hi=h>HZ_HIGH*FAR;if(hi&&!hzSeaHi)hzHighBuild();hzSea.visible=!hi;if(hzSeaHi){hzSeaHi.visible=hi;hzSeaHi.scale.set(far,1,far);hzSeaHi.position.set(camera.position.x,TIDE,camera.position.z);}HZ_SEA_MAT.uniforms.uHzGl.value=lerp(1,HZ_HIGHS.gl[0],smooth(HZ_HIGHS.gl[1],HZ_HIGHS.gl[2],h));HZ_TERRAIN_MAT.uniforms.uHzCut.value=hi?TIDE:-1e9;
  HZ_TERRAIN_MAT.uniforms.uHzMin.value=CRV.fill?HZ_FILL*(1-smooth(20,60,camera.position.y-sampleH(camera.position.x,camera.position.z))):FAR*HZ_SEA0;}
const HZ_FILL=230; // m (v11.380): after a trip the far regions round the end take 2-5 s to build. Until they stand the horizon's own land is drawn from here, just past the nine cells, and they come up over it; from right under the eye while it is well over the ground, where no triangle of it can stand over the eye
function hzFirst(){if(hzTried||!renderer.clearDepth)return;hzTried=true;try{hzSeaBuild();hzSetup();}catch(e){console.warn('the horizon tier could not build: '+e.message);}} // the horizon pass's scene: at the first frame in air, in the boot's warm-up (main.js), or as the picker opens (v11.390)
function hzStep(only){if(!HZ)return;const t0=performance.now();try{while(performance.now()-t0<HZ_MS){if(!hzG){const q=HZ.queue[0];if(!q||only&&!only(q))return;HZ.queue.shift();q.queued=false;if(HZ.built.has(q))continue;hzOf=q;hzG=q.gen||hzMember(q);q.gen=null;}if(hzG.next().done)hzG=null;}}catch(e){hzG=null;console.warn('the horizon tier could not build: '+e.message);}} // the queue's members one at a time, HZ_MS a frame (v11.113); `only` (v11.394): none begun but those it passes. To v11.393 what was left of a slice began the next whatever it was, and the picker's camera waited for that too
function hzPark(){const q=hzOf;if(!hzG||!q)return;q.gen=hzG;q.queued=true;HZ.queue.unshift(q);hzG=null;} // the one being built put back in the queue as far as it has come (v11.394)
// The field (v11.344, LAND.md decided 19; scene.js WOOD_FIELD): the wood past the regions, to WOOD_FIELD.far — crowns made from the horizon's own land
// as each member is built (hzLat: its lattice's heights and aWood, kept where it has any wood), in tiles of WOOD_FIELD.tile lattice steps made as the
// camera comes near them (fieldTile, WOOD_FIELD.ms a frame). In each lattice quad, k×k places a side (WOOD_FIELD.sp apart), each jittered and kept
// where its hash is under the cover there; it stands on the horizon mesh's own triangle (so on the land drawn under it), as tall as the canopy there
// (aWood.y, ±15%), in the canopy's colour and light (aWood.w, .z: the shell's). A tile's crowns are sorted by a second hash, hf: past WOOD_FIELD.end[1]
// a crown stands where hf < k(d) = (end[1]/d)² — the farther, the fewer, by the square, so as many a degree of the view at every distance — and the
// survivors are widened by 1/√k, so the wood covers its ground as it did (fieldPack takes the prefix a tile can need; the shader thins each
// crown by its own distance, shrinking it away over the last WOOD_FIELD.fade of its share — no pop). Its near end is the regions' crowns' far one
// (each by its own hash over WOOD_FIELD.end), its far end the shell's rise (WOOD_RISE), where it shrinks into the shell. One draw, in this pass.
const FIELD={tiles:new Map(),geo:null,mesh:null,cap:0,n:0,px:NaN,py:NaN,pz:NaN,fwd:new THREE.Vector3(),dirty:false,f:0};
function fieldHash(a,b,s){let h=Math.imul(a,0x27d4eb2d)^Math.imul(b,0x165667b1)^Math.imul(s,0x9e3779b1);h=Math.imul(h^(h>>>15),0x85ebca6b);h=Math.imul(h^(h>>>13),0xc2b2ae35);return ((h^(h>>>16))>>>0)/4294967296;} // [0, 1) from three integers
function hzLat(m,keep,pos,wd,wf,nx,WQ,WH){let i0=1e9,i1=-1,j0=1e9,j1=-1,any=false;for(const [k,v] of keep){const i=k%nx,j=(k-i)/nx;if(i<i0)i0=i;if(i>i1)i1=i;if(j<j0)j0=j;if(j>j1)j1=j;if(wd[v*4]>0.02)any=true;}
  if(!any)return;const w=i1-i0+1,h=j1-j0+1,Hh=new Float32Array(w*h).fill(NaN),W=new Float32Array(w*h*4),F=new Float32Array(w*h*HZ_WF);
  for(const [k,v] of keep){const i=k%nx,j=(k-i)/nx,q=(j-j0)*w+(i-i0);Hh[q]=pos[v*3+1];for(let t=0;t<4;t++)W[q*4+t]=wd[v*4+t];for(let t=0;t<HZ_WF;t++)F[q*HZ_WF+t]=wf[v*HZ_WF+t];}
  m.lat={i0:i0,j0:j0,w:w,h:h,H:Hh,W:W,F:F,wq:WQ,wh:Float32Array.from(WH)};fieldDrop(i0,j0,i1,j1);} // NaN where the member has no vertex
function fieldDrop(i0,j0,i1,j1){const T=WOOD_FIELD.tile;for(const [k,t] of FIELD.tiles)if(t.ti*T<=i1&&(t.ti+1)*T>=i0&&t.tj*T<=j1&&(t.tj+1)*T>=j0)FIELD.tiles.delete(k);FIELD.dirty=true;} // a new member's tiles made again
const HZ_WF=3,ONE3=[1,1,1]; // v11.354: a lattice point's wood for woodForm and woodPick (hzLat's F): dry, hi, cl and cov, wind, rel, a byte each in two floats (hzB3), and dev (world.js _wd)
function hzB3(a,b,c){const q=v=>Math.round(Math.min(Math.max(v,0),1)*255);return q(a)*65536+q(b)*256+q(c);} // three shares in [0, 1] as three bytes in one float (exact to 2^24, as scene.js WOOD_DEC)
const FPK_C=[0,0,0],FPK_B=[0,0,0];
function hzU3(p){const a=Math.floor(p/65536),b=Math.floor((p-a*65536)/256);FPK_B[0]=a/255;FPK_B[1]=b/255;FPK_B[2]=(p-a*65536-b*256)/255;return FPK_B;}
function fieldPick(F,o,p,gi,gj){let u=hzU3(F[o]);_wd.dry=u[0];_wd.hi=u[1];_wd.cl=u[2];u=hzU3(F[o+1]);_wd.cov=u[0];_wd.wind=u[1];const rel=u[2];_wd.dev=F[o+2];
  const Z=WOOD_Z.can,R=Math.floor(p/65536),g=Math.floor((p-R*65536)/256);FPK_C[0]=R/255/Z[0];FPK_C[1]=g/255/Z[1];FPK_C[2]=(p-R*65536-g*256)/255/Z[2]; // the zone's crown, from the canopy's packed colour (world.js woodAt: its crown × WOOD_Z.can)
  return woodPick(WOOD_FORMS[0],gi,gj,0x7fff,FPK_C,rel);} // the platewood's stream (far.js woodImpGen), a place's own (gi, gj) and a try no cell reaches: _wd and WOOD_T are scratch, set here as woodAt sets them
function fieldTile(ti,tj){const H=hzSetup(),S=H.S,FL=WOOD_FIELD,T=FL.tile,k=Math.max(1,Math.round(S/FL.sp)),a0=ti*T,b0=tj*T,L=[];
  const mem=H.tops.filter(m=>m.lat&&m.lat.i0<a0+T&&m.lat.i0+m.lat.w>a0&&m.lat.j0<b0+T&&m.lat.j0+m.lat.h>b0).map(m=>m.lat);
  for(let j=b0;j<b0+T&&mem.length;j++)for(let i=a0;i<a0+T;i++){let M=null,q=0;
    for(const A of mem){const ii=i-A.i0,jj=j-A.j0;if(ii<0||jj<0||ii+1>=A.w||jj+1>=A.h)continue;q=jj*A.w+ii;const h=A.H;if(isNaN(h[q])||isNaN(h[q+1])||isNaN(h[q+A.w])||isNaN(h[q+A.w+1]))continue;M=A;break;}
    if(!M)continue;const W=M.W,qa=q*4,qb=qa+4,qc=(q+M.w)*4,qd=qc+4;if(Math.max(W[qa],W[qb],W[qc],W[qd])<0.02)continue;
    const ha=M.H[q],hb=M.H[q+1],hc=M.H[q+M.w],hd=M.H[q+M.w+1];
    const wq0=M.wq.get(j*H.nx+i); // v11.477: on a wall the mesh draws in quarters (hzFine; a valley's side) a crown stands on those: on the plain quad's two triangles it was up to 60 m off them
    for(let b=0;b<k;b++)for(let a=0;a<k;a++){const gi=i*k+a,gj=j*k+b,u=(a+fieldHash(gi,gj,1))/k,v=(b+fieldHash(gi,gj,2))/k,wa=(1-u)*(1-v),wb=u*(1-v),wc=(1-u)*v,wq=u*v;
      if(fieldHash(gi,gj,3)>=wa*W[qa]+wb*W[qb]+wc*W[qc]+wq*W[qd])continue;const ch=wa*W[qa+1]+wb*W[qb+1]+wc*W[qc+1]+wq*W[qd+1];if(ch<4)continue;
      let y=u+v<=1?ha+u*(hb-ha)+v*(hc-ha):hd+(1-u)*(hc-hd)+(1-v)*(hb-hd); // the mesh's own triangles: a,c,b and b,c,d (hzMember's winding)
      if(wq0!==undefined){const K=HZ_SHORE.k,U=u*K,Y=v*K,I=Math.min(K-1,Math.floor(U)),J=Math.min(K-1,Math.floor(Y)),e=U-I,h=Y-J,o=wq0+J*(K+1)+I,A=M.wh[o],B=M.wh[o+1],C=M.wh[o+K+1],D=M.wh[o+K+2];y=e+h<=1?A+e*(B-A)+h*(C-A):D+(1-e)*(C-D)+(1-h)*(B-D);}
      const ea=W[qa]>0.02?wa:-1,eb=W[qb]>0.02?wb:-1,ec=W[qc]>0.02?wc:-1,ed=W[qd]>0.02?wq:-1,qn=ea>=Math.max(eb,ec,ed)?qa:eb>=Math.max(ec,ed)?qb:ec>=ed?qc:qd,K=fieldPick(M.F,qn/4*HZ_WF,W[qn+3],gi,gj),LK=WOOD_FAR[K.form].lk||ONE3; // v11.354: the tree a place stands for, by the regions' own rule (chunks.js woodPick): its form, its species' tint, its jitter, its form's shade
      L.push(fieldHash(gi,gj,4),H.x0+(i+u)*S,y,H.z0+(j+v)*S,ch*(FL.hk[0]+FL.hk[1]*fieldHash(gi,gj,5)),K.c[0]*K.j[0]*LK[0],K.c[1]*K.j[1]*LK[1],K.c[2]*K.j[2]*LK[2]);}}
  const n=L.length/8,o=Array.from({length:n},(_,t)=>t).sort((x,y)=>L[x*8]-L[y*8]),P=new Float32Array(n*4),Qd=new Float32Array(n*4);let y0=Infinity,y1=-Infinity;
  o.forEach((s,t)=>{P[t*4]=L[s*8+1];P[t*4+1]=L[s*8+2];P[t*4+2]=L[s*8+3];P[t*4+3]=L[s*8];for(let c=0;c<4;c++)Qd[t*4+c]=L[s*8+4+c];y0=Math.min(y0,L[s*8+2]);y1=Math.max(y1,L[s*8+2]+L[s*8+4]);});
  return {ti:ti,tj:tj,n:n,P:P,Q:Qd,y0:y0,y1:y1};} // P: x, y, z, hf; Q: the height, the colour
function fieldSees(x,y,z,r){const P=frustum.planes;if(!P)return true;for(let i=0;i<4;i++){const p=P[i];if(p.normal.x*x+p.normal.y*y+p.normal.z*z+p.constant<-r)return false;}return true;} // the view's four sides (chunks.js frustum), the far plane not: the field is past it
function fieldShare(d){const r=WOOD_FIELD.end[1]/Math.max(d,1);return Math.min(1,r*r);} // the share of a tile's crowns standing at d (the shader's k)
const FIELD_MAT=(()=>{const FL=WOOD_FIELD,f=v=>v.toFixed(4),E0=f(FL.end[0]),E1=f(FL.end[1]),G='{gl_Position=vec4(2.0,2.0,2.0,1.0);return;}',m=hzMat(HZ_VS_HEAD+'attribute vec4 aP;attribute vec4 aQ;varying vec3 vCol;varying vec3 vN;void main(){'+
  'vec3 cb=(modelMatrix*vec4(aP.xyz,1.0)).xyz;float ld=distance(cb,uFogC),hf=aP.w,k=min(1.0,'+E1+'/max(ld,1.0));k*=k;if(hf>=k||ld<mix('+E0+','+E1+',fract(hf*61.7)))'+G+
  'float s=(1.0-smoothstep(k*'+f(1-FL.fade)+',k,hf))*(1.0-smoothstep('+f(WOOD_RISE[0])+','+f(WOOD_RISE[1])+',ld)),H=aQ.x*s,r='+(FL.rs>0?f(FL.rs*FL.sp)+'*min(inversesqrt(k),'+f(FL.wmax)+')*s,':f(FL.r*FL.w)+'*min(inversesqrt(k),'+f(FL.wmax)+')*H,')+'yw=fract(hf*113.0)*6.2832,cy=cos(yw),sy=sin(yw);'+
  'vec2 px=vec2(cy*position.x-sy*position.z,sy*position.x+cy*position.z),nx=vec2(cy*normal.x-sy*normal.z,sy*normal.x+cy*normal.z);float yy=position.y>0.5?'+f(FL.shape[1])+':(position.y<-0.5?'+f(FL.shape[2])+':'+f(FL.shape[0])+');'+
  'vN=vec3(nx.x,normal.y,nx.y);'+ // the ring's out and a little up (WOOD_FIELD.lift), the apex's up, the foot's down: smooth between
  'vec4 w=vec4(cb.x+px.x*r,cb.y+yy*H,cb.z+px.y*r,1.0);vec2 dd=w.xz-uFogC.xz;w.y-=dot(dd,dd)*'+(0.5/HZ_R).toExponential(6)+';vec4 mv=viewMatrix*w;vFogDepth=length(mv.xyz);vFogPos=w.xyz;vCol=color*aQ.yzw;gl_Position=projectionMatrix*mv;}',
  HZ_CROWN_FS);Object.assign(m.uniforms,{uHzMin:{value:0},uHzKey:HZ_LIT.key,uHzFS:HZ_LIT.fs,uHzFG:HZ_LIT.fg});return m;})();
function fieldGeo(cap){const g=new THREE.InstancedBufferGeometry(),pos=[],nor=[],col=[],ku=[1.06,1.06,1.0],kd=[0.86,0.88,0.9].map(v=>v*WOOD_LENS.kd),ix=[]; // far.js CROWN_GEO's colours, three sides on five shared vertices (the ring, the apex, the foot: smooth, a blob at its distance; 6 triangles, 5 vertices)
  for(let i=0;i<3;i++){const a=i/3*TAU;pos.push(Math.cos(a),0,Math.sin(a));nor.push(Math.cos(a),WOOD_FIELD.lift,Math.sin(a));col.push(ku[0],ku[1],ku[2]);ix.push(i,3,(i+1)%3,i,(i+1)%3,4);} // wound as CROWN_GEO's: the face looks out
  pos.push(0,1,0,0,-1,0);nor.push(0,1,0,0,-1,0);col.push(ku[0],ku[1],ku[2],kd[0],kd[1],kd[2]);
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);
  for(const a of ['aP','aQ'])g.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;return g;}
// each frame above the water: the tiles within WOOD_FIELD.far made (WOOD_FIELD.ms of them a frame) and, once the camera has moved WOOD_FIELD.step or
// a tile has changed, the crowns each can show packed into the one mesh about the camera (a tile's prefix to k at its nearest, a step nearer)
const FLD_FWD=new THREE.Vector3();
function fieldStep(){const H=HZ,F=FIELD,c=camera.position,FL=WOOD_FIELD;if(!H)return;camera.getWorldDirection(FLD_FWD);if(Math.hypot(c.x-F.px,c.y-F.py,c.z-F.pz)<FL.step&&FLD_FWD.dot(F.fwd)>Math.cos(FL.turn)&&!F.dirty)return;
  const t0=performance.now(),T=FL.tile*H.S,mi=Math.ceil((H.nx-1)/FL.tile)-1,mj=Math.ceil((H.nz-1)/FL.tile)-1,R=FL.far+FL.step,ia=Math.max(0,Math.floor((c.x-R-H.x0)/T)),ib=Math.min(mi,Math.floor((c.x+R-H.x0)/T)),ja=Math.max(0,Math.floor((c.z-R-H.z0)/T)),jb=Math.min(mj,Math.floor((c.z+R-H.z0)/T));
  const got=[];let miss=0,need=0;
  for(let tj=ja;tj<=jb;tj++)for(let ti=ia;ti<=ib;ti++){const x0=H.x0+ti*T,z0=H.z0+tj*T,dn=Math.hypot(Math.max(x0-c.x,0,c.x-x0-T),Math.max(z0-c.z,0,c.z-z0-T));if(dn>FL.far+FL.step)continue; /* a step's margin each way: what the next step can bring in */
    const key=tj*(mi+1)+ti;let t=F.tiles.get(key);if(!t){if(performance.now()-t0>FL.ms){miss++;continue;}t=fieldTile(ti,tj);F.tiles.set(key,t);}if(!t.n)continue;
    if(Math.hypot(Math.max(Math.abs(c.x-x0),Math.abs(c.x-x0-T)),Math.max(Math.abs(c.z-z0),Math.abs(c.z-z0-T)),Math.max(Math.abs(c.y-t.y0),Math.abs(c.y-t.y1)))<FL.end[0]-FL.step)continue;
    if(!fieldSees(x0+T/2,(t.y0+t.y1)/2,z0+T/2,Math.hypot(T*0.7072,(t.y1-t.y0)/2)+(dn+T)*Math.sin(FL.cone)))continue;const kk=fieldShare(dn-FL.step);let lo=0,hi=t.n;while(lo<hi){const m=(lo+hi)>>1;if(t.P[m*4+3]<kk)lo=m+1;else hi=m;}if(lo){got.push(t,lo);need+=lo;}}
  F.dirty=miss>0;if(miss&&(F.f++%8))return;F.px=c.x;F.py=c.y;F.pz=c.z;F.fwd.copy(FLD_FWD);if(F.dirty)F.px=NaN; // while tiles are still being made, a pack every 8 frames of what there is
  if(F.tiles.size>4096)for(const [k,t] of F.tiles){const x0=H.x0+t.ti*T,z0=H.z0+t.tj*T;if(Math.hypot(Math.max(x0-c.x,0,c.x-x0-T),Math.max(z0-c.z,0,c.z-z0-T))>FL.far*1.5)F.tiles.delete(k);}
  if(!F.mesh){F.geo=fieldGeo(F.cap=Math.max(4096,need*1.5|0));F.mesh=new THREE.Mesh(F.geo,FIELD_MAT);F.mesh.frustumCulled=false;F.mesh.name='field';F.mesh.renderOrder=-1; /* before the land: what it covers is not lit too */hzScene.add(F.mesh);}
  else if(need>F.cap){const g=fieldGeo(F.cap=need*1.5|0);F.mesh.geometry=g;F.geo.dispose();F.geo=g;}
  const aP=/** @type {any} */(F.geo.attributes.aP),aQ=/** @type {any} */(F.geo.attributes.aQ),P=aP.array,Qd=aQ.array,ox=Math.round(c.x),oz=Math.round(c.z);let o=0;
  for(let g=0;g<got.length;g+=2){const t=got[g],m=got[g+1];P.set(t.P.subarray(0,m*4),o*4);Qd.set(t.Q.subarray(0,m*4),o*4);for(let s=o;s<o+m;s++){P[s*4]-=ox;P[s*4+2]-=oz;}o+=m;}
  F.mesh.position.set(ox,0,oz);F.geo.instanceCount=o;F.n=o;F.mesh.visible=o>0;if(o){poolUp(aP,0,o,4);poolUp(aQ,0,o,4);}}
const HZ_FWD=new THREE.Vector3(); // v11.324: the camera's forward for the ground's hand-over to this pass (scene.js HZ_FADE; since v11.350 the hand-overs are by distance and read only its w, whether this pass is drawn)
// the frame's render (main.js): above the water the horizon pass first, then the world over it with the depth cleared; below, the world alone
function renderFrame(){const above=wasAbove===true&&!!renderer.clearDepth;SKY_UW.y=-2;if(!above&&!skyUnder())sky.visible=false;const wd=wdBegin(); // v11.326 (scene.js WD): the world into its own target, its depth kept
  // v11.240 (atmosphere.js skyUnder): under the water the dome and its clouds only when they can reach the screen // the cloud volume's own pass first (v11.188, atmosphere.js CLDP)
  if(above)hzFirst();
  if(above&&HZ){hzWatch(camera.position.x,camera.position.y,camera.position.z);hzStep();wwStep(1/60);hzTiles(camera.position);fieldStep();}
  // v11.327 (CLOUDS.md §11, stage 2): above the water with the world's target and the cloud pass, the clouds by the world's depth (atmosphere.js
  // cloudOver): the horizon pass into the depth range's back half and the world into its front half (WD.split), so neither is cleared and the
  // depth holds both; then the march to it, laid over what was drawn, and the dome last, on the samples nothing was drawn on (its cloud its own)
  const cn=wd&&above&&!!hzSea&&CLDP.on&&sky.visible&&skyU.uFxCloud.value>0.5,gl=/** @type {WebGL2RenderingContext} */(WD_CTX);cloudPass(cn);
  if(above&&hzSea){const sp=cn?CLD_OVR.sky:hzScene;if(sky.parent!==sp)sp.add(sky);if(CLD_LID.far.parent!==hzScene)hzScene.add(CLD_LID.far);hzLight();skyU.uSkyStep.value=1; // v11.237: in this pass the sky is cut at the water a pixel's step down: the cut is one fragment for every sample of a pixel, and on the sea line it took the pixel whole, leaving the samples over the disc's curved horizon to the clear colour (the disc and the land draw over the sky where they are)
    hzCam.position.copy(camera.position);hzCam.quaternion.copy(camera.quaternion);if(hzCam.fov!==camera.fov||hzCam.aspect!==camera.aspect){hzCam.fov=camera.fov;hzCam.aspect=camera.aspect;hzCam.updateProjectionMatrix();}hzPlanes(camera.position.y-TIDE);hzCam.updateMatrixWorld();
    camera.getWorldDirection(HZ_FWD);HZ_FADE.u.set(HZ_FWD.x,HZ_FWD.y,HZ_FWD.z,1);const lv=hzLevel(camera.position.y);hzSea.position.set(camera.position.x,lv,camera.position.z);HZ_SEA_MAT.uniforms.uHzIn.value=hzIn(camera.position.y-lv);skyU.uCamH.value=Math.max(skyU.uCamH.value,HZ_LOW);
    const bg=scene.background;hzScene.background=bg;scene.background=null; // three clears to a scene's background colour whatever autoClear says (WebGLBackground forces it), so the main pass takes none while the horizon pass is under it
    renderer.autoClear=false;recGpu(1);renderer.clear();if(cn)gl.depthRange(WD.split,1);renderer.render(hzScene,hzCam);if(cn)gl.depthRange(0,WD.split);else renderer.clearDepth();recGpu(0);MW.hide=true;if(!abvFar())renderer.render(scene,camera);MW.hide=false;recGpuEnd();
    if(cn){gl.depthRange(0,1);cloudOver();}renderer.autoClear=true;scene.background=bg;}
  else{HZ_FADE.u.w=0;if(sky.parent!==scene)scene.add(sky);skyU.uSkyStep.value=above?0:-4;/* v11.390: under water the sky stops four pixels' steps over the sea line, where the water dome does (atmosphere.js) */recGpu(0);MW.hide=true;renderer.render(scene,camera);MW.hide=false;recGpuEnd();} // MW.hide (v11.238, creatures_ai.js crMW): the main pass recomposes only the creatures' parts it draws // recGpu (v11.191, rec.js): the GPU's own time of each pass, where the browser can time it
  if(wd){recGpu(0);wdEnd();recGpuEnd();}} // v11.326: the resolve and the blit to the canvas, timed with the main pass
