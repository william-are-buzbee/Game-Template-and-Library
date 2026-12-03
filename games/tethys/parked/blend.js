// parked/blend.js — the contact blend (v11.274), parked in v11.277: not loaded, not built, not type-checked (src/order.txt and
// tsconfig.json know only src/). The person (3 Dec 2026): "I enjoy the blend effect ... leave those effects intact, but not implemented or
// accessible in-game" — kept whole for the world generation that replaces the fixed island. See parked/README.md for how it was wired.
// As it stood at the end of src/scene.js's rock materials (after MATROCKF), v11.276; the diorama's b key toggled GBU.
// ---------- the rock's foot in the ground (v11.274; ROCK.md "The contact") ----------
// The person (3 Dec 2026): the rocks are not bad in themselves; the line where a rock meets the ground is — "a plane + elevation, and then
// objects to stick onto it", the seam "unnoticeable at best, blatant clipping at worst". So every rock (the ledges MATROCK, the boulders
// MATROCKF, the wall and the structures MATROCKB) asks the ground as it is drawn under each of its points: the ground map, GM, the loaded cells'
// own terrain grid (chunks.js buildTerrain's heights and vertex colours, the same triangles: a quad's diagonal from (0,1) to (1,0)), one block of
// 49×49 texels a cell in a window of GM_N×GM_N cells by the cell's index mod GM_N, each texel (height, colour packed in 24 bits, the cell's i, j)
// — a block not its cell's is no ground (unloaded, or a cell past the window: the far layer's rock is as before). Near the ground a rock's
// vertices take the ground's normal (GB.n m above it, GB.kn of the way at the contact: the light of the floor), and its pixels the ground's
// colour (GB.h m, GB.k of the way, the line wobbled ±GB.j m by a noise every 1/GB.s m): the sediment over its foot. Only where the rock stands
// proud: a stone that shows less than GB.lo×GB.ref m keeps its own colour and light (the person: the flat stones set in the sand "do not look
// bad at all" — a first try blended them into the floor), and a face turned up keeps them too (the sand banks against a rock's sides; a
// slab's top stays rock). WebGL2 only (a vertex texture, texelFetch; WebGL1's sixteen units are full). r187 lights Lambert by the pixel, so
// there only the colour blends.
const GM_G=49,GM_N=8,GM_W=GM_N*GM_G,GB={h:0.9,k:0.85,j:0.35,s:0.75,n:1.0,kn:0.7,ref:2.5,min:0.2,lo:0.4,hi:0.8,f0:0.55,f1:0.85,m:1.5}; // GM_G a cell's grid a side (chunks.js GR, CH_RES 48 + 1: chunks.js loads after this file); GM_N the window in cells a side; GB as above, the bands h and n (and the wobble j) for a rock ref m tall, a smaller one's in proportion down to min of them (a stone in the sand is not buried to its top), and below lo of ref none at all, all of it from hi (a flat stone set in the sand reads already: it keeps its own colour and light); and a face turned up past f0 (the y of its normal) takes less of the colour and of the light, none past f1 (and a pixel asks the map only within the band and m m of it, by its vertices' height above the ground: the most of a rock asks nothing): the sand banks against a rock's sides, and a slab's top stays rock
const GM=GL2?(function(){const d=new Float32Array(GM_W*GM_W*4);for(let i=0;i<GM_W*GM_W;i++){d[i*4+2]=-1e5;d[i*4+3]=-1e5;}
  const t=new THREE.DataTexture(d,GM_W,GM_W,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return {t:t,d:d,blk:new Float32Array(GM_G*GM_G*4)};})():null;
const GMU={value:GM?GM.t:null},GBU={value:1}; // GBU: the blend on (1) or off (0): the diorama's b, to judge it
const GB_S='\nmat3 gbM=mat3(modelMatrix);\n#ifdef USE_INSTANCING\ngbM=gbM*mat3(instanceMatrix);\n#endif\nfloat gbS=length(vec3(gbM[0][1],gbM[1][1],gbM[2][1]));vec4 gbC=vec4(0.0,0.0,0.0,1.0);\n#ifdef USE_INSTANCING\ngbC=instanceMatrix*gbC;\n#endif\ngbC=modelMatrix*gbC;{vec3 cn,cc;vec2 cg=gmAt(gbC.xz,cn,cc);if(cg.y>0.5)gbS=clamp(gbC.y+gbS-cg.x,0.0,2.0*gbS);}gbS/='+GB.ref.toFixed(2)+';float gbK=smoothstep('+GB.lo.toFixed(2)+','+GB.hi.toFixed(2)+',gbS)*uGbOn;gbS=clamp(gbS,'+GB.min.toFixed(2)+',1.0);'; // the rock's size against GB.ref: how far its top stands above the drawn ground at its centre (its half-height in the world — the unit geometry's reach up after every turn and stretch — over its centre's height above the ground; the half-height alone where the ground is not drawn). A big rock sunk to its shoulders is a stone set in the sand, and stays one
const GM_GLSL='uniform sampler2D uGm;uniform float uGbOn;\n'+
  // gmAt(p,n,c): the drawn ground under p (world x, z): x its height, y 1 if a loaded cell's; n its triangle's normal, c its colour
  'vec2 gmAt(vec2 p,out vec3 n,out vec3 c){vec2 q=(p+'+HALF.toFixed(3)+')/'+CELL.toFixed(3)+';vec2 ce=floor(q);vec2 l=(q-ce)*48.0;vec2 f=min(floor(l),vec2(47.0));vec2 t=l-f;'+
  'ivec2 s=ivec2(mod(ce,'+GM_N.toFixed(1)+'))*49+ivec2(f);vec4 a=texelFetch(uGm,s,0),b=texelFetch(uGm,s+ivec2(1,0),0),e=texelFetch(uGm,s+ivec2(0,1),0),d=texelFetch(uGm,s+ivec2(1,1),0);'+
  'float ok=(a.z==ce.x&&a.w==ce.y)?1.0:0.0;float st='+(CELL/48).toFixed(5)+';float h;vec3 w;vec4 A,B,C;'+
  'if(t.x+t.y<=1.0){h=a.x+t.x*(b.x-a.x)+t.y*(e.x-a.x);n=normalize(vec3(-(b.x-a.x)/st,1.0,-(e.x-a.x)/st));w=vec3(1.0-t.x-t.y,t.x,t.y);A=a;B=b;C=e;}'+
  'else{h=d.x+(1.0-t.x)*(e.x-d.x)+(1.0-t.y)*(b.x-d.x);n=normalize(vec3(-(d.x-e.x)/st,1.0,-(d.x-b.x)/st));w=vec3(t.x+t.y-1.0,1.0-t.y,1.0-t.x);A=d;B=b;C=e;}'+
  'vec3 ca=vec3(floor(A.y/65536.0),mod(floor(A.y/256.0),256.0),mod(A.y,256.0)),cb=vec3(floor(B.y/65536.0),mod(floor(B.y/256.0),256.0),mod(B.y,256.0)),cc=vec3(floor(C.y/65536.0),mod(floor(C.y/256.0),256.0),mod(C.y,256.0));'+
  'c=(ca*w.x+cb*w.y+cc*w.z)/255.0;return vec2(h,ok);}\n'+
  'float gbNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);vec3 q;float v[4];for(int k=0;k<4;k++){vec2 o=vec2(float(k-2*(k/2)),float(k/2));q=fract(vec3((i+o).xyx)*0.1031);q+=dot(q,q.yzx+33.33);v[k]=fract((q.x+q.y)*q.z);}return mix(mix(v[0],v[1],f.x),mix(v[2],v[3],f.x),f.y);}\n';
// groundBlend(m): the foot in the ground on material m (its program keyed apart: 'gb')
function groundBlend(m){if(!GM)return m;const prev=m.onBeforeCompile,key=m.customProgramCacheKey;
  m.onBeforeCompile=function(sh){if(prev)prev.call(m,sh);sh.uniforms.uGm=GMU;sh.uniforms.uGbOn=GBU;const foot=sh.vertexShader.indexOf('varying float vFoot')>=0;
    sh.vertexShader=GM_GLSL+'varying float vGbS;varying float vGbK;varying float vGbD;\n'+sh.vertexShader.replace('#include <lights_lambert_vertex>','{'+GB_S+'vGbS=gbS;vGbK=gbK;vGbD=1e4;if(gbK>0.0){vec4 gw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\ngw=instanceMatrix*gw;\n#endif\ngw=modelMatrix*gw;vec3 gn,gc;vec2 g=gmAt(gw.xz,gn,gc);'+
      'if(g.y>0.5){vGbD=gw.y-g.x;float wn=(1.0-smoothstep(0.0,'+GB.n.toFixed(2)+'*gbS,vGbD))*'+GB.kn.toFixed(2)+'*gbK*(1.0-smoothstep('+GB.f0.toFixed(2)+','+GB.f1.toFixed(2)+',abs(normalize(inverseTransformDirection(normalize(transformedNormal),viewMatrix)).y)));transformedNormal=normalize(mix(normalize(transformedNormal),normalize((viewMatrix*vec4(gn,0.0)).xyz),wn));'+(foot?'vFoot=mix(vFoot,1.0,gbK);':'')+'}}}\n#include <lights_lambert_vertex>');
    sh.fragmentShader=GM_GLSL+'varying float vGbS;varying float vGbK;varying float vGbD;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n#ifdef USE_FOG\n{float gf=abs(normalize(cross(dFdx(vFogPos),dFdy(vFogPos))).y);if(vGbK>0.001&&abs(vGbD-'+(GB.h/2).toFixed(2)+'*vGbS)<'+((GB.h/2+GB.j).toFixed(2))+'*vGbS+'+GB.m.toFixed(2)+'){vec3 gn,gc;vec2 g=gmAt(vFogPos.xz,gn,gc);if(g.y>0.5){float wc=(1.0-smoothstep(0.0,'+GB.h.toFixed(2)+'*vGbS,vFogPos.y-g.x+(gbNoise(vFogPos.xz*'+GB.s.toFixed(2)+')-0.5)*'+(2*GB.j).toFixed(2)+'*vGbS))*'+GB.k.toFixed(2)+'*vGbK*(1.0-smoothstep('+GB.f0.toFixed(2)+','+GB.f1.toFixed(2)+',gf));diffuseColor.rgb=mix(diffuseColor.rgb,gc,wc);}}}\n#endif');};
  m.customProgramCacheKey=function(){return (key?key.call(m):'')+'gb';};return m;}
groundBlend(MATROCK);groundBlend(MATROCKF);groundBlend(MATROCKB);
function gmByte(v){return Math.round(clamp(v,0,1)*255);}
// gmPut(ch,clear): a cell's block into the ground map (its terrain's heights and colours) or out of it (clear: no ground) — the CPU copy, and the GPU's
// block alone once the texture is up (texSubImage2D, 38 KB), else the whole at its first use
function gmPut(ch,clear){if(!GM)return;const G=GM_G,ox=(((ch.i%GM_N)+GM_N)%GM_N)*G,oz=(((ch.j%GM_N)+GM_N)%GM_N)*G,b=GM.blk,d=GM.d,o0=(oz*GM_W+ox)*4;
  if(clear&&(d[o0+2]!==ch.i||d[o0+3]!==ch.j))return; // its block another cell's now
  const col=!clear&&ch.terrain?ch.terrain.geometry.attributes.color.array:null;
  for(let jj=0;jj<G;jj++)for(let ii=0;ii<G;ii++){const n=jj*G+ii,k=n*4;
    if(clear){b[k]=0;b[k+1]=0;b[k+2]=-1e5;b[k+3]=-1e5;}
    else{b[k]=ch.hg[n];b[k+1]=col?gmByte(col[n*3])*65536+gmByte(col[n*3+1])*256+gmByte(col[n*3+2]):0;b[k+2]=ch.i;b[k+3]=ch.j;}
    const o=((oz+jj)*GM_W+ox+ii)*4;d[o]=b[k];d[o+1]=b[k+1];d[o+2]=b[k+2];d[o+3]=b[k+3];}
  const P=renderer.properties&&renderer.properties.get(GM.t);
  if(!P||!P.__webglTexture||GM.t.needsUpdate){GM.t.needsUpdate=true;return;}
  try{const gl=renderer.getContext();renderer.state.activeTexture(gl.TEXTURE0);renderer.state.bindTexture(gl.TEXTURE_2D,P.__webglTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
    gl.texSubImage2D(gl.TEXTURE_2D,0,ox,oz,G,G,gl.RGBA,gl.FLOAT,b);}catch(e){GM.t.needsUpdate=true;}}
