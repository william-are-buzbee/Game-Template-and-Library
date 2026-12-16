// ---------- the wood's cards (v11.342) ----------
// The person, 15 Dec 2026 (LAND.md, decision 17): "The trees sound like a clever solution, textured like that" — past the middle copy (WOOD_MID.d) a
// tree is a card: its real geometry (the full tree, f.geo, the variant by vid) drawn at load into an atlas from CARD.az directions round it and
// CARD.rows heights over it — its colour (the vertex colours, as the tree's material multiplies them by the instance's) and its normals (the tree's
// own frame) — and at play one quad an instance, turned to the eye, the cell for the eye's direction from the tree's own frame (two azimuths and two
// heights mixed by an ordered dither), lit per pixel by those normals (MeshPhong: the sun, the sky, the game's fog, tint, shadows and windows through
// addTint). Two triangles where the far copy (far.js WOOD_FAR) took 15–144. A recipe: nothing is stored, the atlas is drawn every load.
// GL2 and the high tier only (the atlas's mipmaps at any size, the shader's inverse(); the low tier's far copy starts at 90 m, too near for a card);
// where the bake cannot run (the stub's tests, a context without a texture) CARD.on is false and the far copies stay.
const CARD={on:GL2&&Q.tier==='high'&&WOOD_MID.on,az:8,rows:[0.0,0.6,1.2],px:96,inset:0.03,margin:1.06,bend:0.5,k:1,cols:0,rowsN:0,rt:null,geo:[],mat:[],W:[],H:[],C:[],ms:0};
function cardBake(){ // the atlas: per form (WOOD_FORMS) and variant, CARD.rows × CARD.az cells of colour, then as many of normals beside them
  const t0=performance.now(),A=CARD.az,R=CARD.rows.length,px=CARD.px,F=WOOD_FORMS.length;CARD.cols=A*2;CARD.rowsN=F*3*R;
  const rt=new THREE.WebGLRenderTarget(CARD.cols*px,CARD.rowsN*px,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true,stencilBuffer:false,generateMipmaps:false});
  if(!rt.texture){CARD.on=false;return;}
  let mx=1;for(const f of WOOD_FORMS){const c=f.geo.attributes.color.array;for(let i=0;i<c.length;i++)if(c[i]>mx)mx=c[i];}CARD.k=mx; // the colours stored over k (a bark over its leaf's can pass 1), times k at the draw
  const vs='attribute float vid;varying vec3 vC;varying vec3 vN;uniform float uVid;void main(){vC=color;vN=normal;gl_Position=abs(vid-uVid)>0.5?vec4(2.0,2.0,2.0,1.0):projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
  const mA=new THREE.ShaderMaterial({uniforms:{uVid:{value:0},uK:{value:1/mx}},vertexShader:vs,fragmentShader:'varying vec3 vC;varying vec3 vN;uniform float uK;void main(){gl_FragColor=vec4(vC*uK,1.0);}',vertexColors:true,side:THREE.DoubleSide});
  const mN=new THREE.ShaderMaterial({uniforms:{uVid:mA.uniforms.uVid},vertexShader:vs,fragmentShader:'varying vec3 vC;varying vec3 vN;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;gl_FragColor=vec4(n*0.5+0.5,1.0);}',vertexColors:true,side:THREE.DoubleSide}); // a plate is seen from either side: the normal of the face seen, as the tree's own (DoubleSide) light takes it — not the one nearer the eye's direction, which a plate seen almost edge-on (the lowest row) gets wrong half the time and draws the canopy black
  const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0.1,1000),prev=renderer.getRenderTarget(),ac=renderer.autoClear,cc=new THREE.Color(),ca=renderer.getClearAlpha();renderer.getClearColor(cc);renderer.autoClear=false;
  const v3=new THREE.Vector3(),bg=new THREE.Color();
  WOOD_FORMS.forEach((f,fi)=>{const g=f.geo,p=g.attributes.position.array,vid=g.attributes.vid.array,c=g.attributes.color.array,W=[0,0,0],H=new THREE.Matrix3(),C=[0,0,0];
    const mesh=new THREE.Mesh(g,mA);mesh.frustumCulled=false;sc.add(mesh);
    for(let v=0;v<3;v++){let r=0,y0=1e9,y1=-1e9,lr=0,lg=0,lb=0,ln=0;for(let i=0;i<vid.length;i++){if(vid[i]!==v)continue;const x=p[i*3],y=p[i*3+1],z=p[i*3+2];r=Math.max(r,Math.hypot(x,z));y0=Math.min(y0,y);y1=Math.max(y1,y);if(y>(y0+y1)*0.5){lr+=c[i*3];lg+=c[i*3+1];lb+=c[i*3+2];ln++;}}
      const h=y1-y0;W[v]=2*r*CARD.margin;C[v]=(y0+y1)*0.5;for(let ri=0;ri<R;ri++)H.elements[v*3+ri]=(h*Math.cos(CARD.rows[ri])+2*r*Math.sin(CARD.rows[ri]))*CARD.margin; // a cell the tree's own box from that height: as wide as the crown, as tall as the trunk's cylinder seen from there (to v11.342's first draft a square of the largest, most of a side view's cell empty)
      bg.setRGB(ln?lr/ln/mx:0.3,ln?lg/ln/mx:0.4,ln?lb/ln/mx:0.3); // the crown's mean colour under the empty texels: the mipmaps fade a tree's edge toward its own leaves, not to black
      mA.uniforms.uVid.value=v;
      for(let ri=0;ri<R;ri++){const e=CARD.rows[ri],y=(fi*3+v)*R+ri,hh=H.elements[v*3+ri]/2;cam.left=-W[v]/2;cam.right=W[v]/2;cam.bottom=-hh;cam.top=hh;cam.updateProjectionMatrix();
        for(let ai=0;ai<A;ai++){const a=ai/A*TAU;v3.set(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e));cam.position.set(v3.x*500,C[v]+v3.y*500,v3.z*500);cam.up.set(0,1,0);if(e>1.5)cam.up.set(-Math.cos(a),0,-Math.sin(a));cam.lookAt(0,C[v],0);
          for(let kind=0;kind<2;kind++){const x=(ai+kind*A)*px;rt.viewport.set(x,y*px,px,px);rt.scissor.set(x,y*px,px,px);rt.scissorTest=true;renderer.setRenderTarget(rt);
            if(kind)renderer.setClearColor(0x80ff80,0);else renderer.setClearColor(bg,0);renderer.clear(true,true,false);
            mesh.material=kind?mN:mA;renderer.render(sc,cam);}}}}
    sc.remove(mesh);CARD.W.push(new THREE.Vector3(W[0],W[1],W[2]));CARD.H.push(H);CARD.C.push(new THREE.Vector3(C[0],C[1],C[2]));});
  renderer.setRenderTarget(prev);renderer.autoClear=ac;renderer.setClearColor(cc,ca);rt.scissorTest=false;
  {const gl=renderer.getContext(),tx=/** @type {any} */(renderer.properties.get(rt.texture)).__webglTexture;gl.bindTexture(gl.TEXTURE_2D,tx);gl.generateMipmap(gl.TEXTURE_2D);gl.bindTexture(gl.TEXTURE_2D,null);} // once, at the end (three would make them after every cell)
  mA.dispose();mN.dispose();CARD.rt=rt;CARD.ms=performance.now()-t0;}
// The quad: its corners in aQ; its positions only the tree's extent (a pool's reach and cut, chunks.js poolReach, cutFit, read the geometry's bounds).
function cardGeo(fi){const w=Math.max(CARD.W[fi].x,CARD.W[fi].y,CARD.W[fi].z)/2,h=Math.max(...CARD.H[fi].elements)/2,c=Math.max(CARD.C[fi].x,CARD.C[fi].y,CARD.C[fi].z),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([-w,c-h,0,w,c-h,0,w,c+h,0,-w,c+h,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));
  g.setAttribute('aQ',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2)); /* aQ, not uv: r187 declares uv only for a material with a map */g.setAttribute('color',new THREE.Float32BufferAttribute([1,1,1,1,1,1,1,1,1,1,1,1],3));g.setIndex([0,1,2,0,2,3]);return g;}
// The card's material: lodMaterial's window (gone nearer than the middle copy's end, shrunk into its root over the shell's rise, gone past it), the
// quad turned to the eye in the instance's own frame, the atlas's cells chosen there; the colour and the normal from the atlas, per pixel.
const CARD_A2C=WD.on?WD.samples>0:Q.aa; // alpha to coverage where the world is multisampled (the high tier's): a card smaller than its cell covers a pixel by its share, as the tree would, where a test at 0.5 drops what is thinner than a texel of the mip (a plate seen edge-on, a limb) and leaves the trunk as a dark speck; without samples, the test
const CARD_THIN=0.25; // the share of the far face's light through a plate: the tree's own (scene.js MATWD's thin), so the card is lit as the tree it stands for
function cardMaterial(fi,L){const A=CARD.az,R=CARD.rows.length,m=new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,specular:0x000000,shininess:1});
  const u={uCardW:{value:CARD.W[fi]},uCardH:{value:CARD.H[fi]},uCardC:{value:CARD.C[fi]},uCardF:{value:fi},uCardT:{value:CARD.rt.texture},uCardK:{value:CARD.k}};
  const rowE=CARD.rows.map(e=>e.toFixed(4)),d0=(WOOD_MID.d-WOOD_MID.fade).toFixed(1);
  m.onBeforeCompile=function(sh){Object.assign(sh.uniforms,u);
    sh.vertexShader='attribute float aVar;attribute vec2 aQ;uniform vec3 uCardW,uCardC;uniform mat3 uCardH;varying vec2 vQ;varying vec4 vCell;varying vec2 vRowH;varying vec3 vIx,vIy,vIz;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{'+
      'float W=aVar<0.5?uCardW.x:(aVar<1.5?uCardW.y:uCardW.z),cy=aVar<0.5?uCardC.x:(aVar<1.5?uCardC.y:uCardC.z);mat4 IM=modelMatrix*instanceMatrix;float sk=1.0;'+
      '\n#ifdef USE_FOG\n{float ld=distance(IM[3].xyz,uFogC);if(ld<'+d0+')'+GONE+'if(ld>'+L.far.toFixed(1)+')'+GONE+'sk=1.0-smoothstep('+(L.far-L.ffade).toFixed(1)+','+L.far.toFixed(1)+',ld);}\n#endif\n'+
      'vec3 C=vec3(0.0,cy,0.0),V=(inverse(IM)*vec4(cameraPosition,1.0)).xyz-C;float hl=length(V.xz);vec3 Vn=normalize(V),r=hl>1e-4?vec3(V.z,0.0,-V.x)/hl:vec3(1.0,0.0,0.0),up=cross(Vn,r);'+
            'float a=fract(atan(V.z,V.x)/6.2831853+1.0)*'+A.toFixed(1)+',e=atan(V.y,max(hl,1e-4)),ri=0.0,rf=0.0;'+
      rowE.slice(1).map((v,i)=>'if(e>'+rowE[i]+'){rf=clamp((e-'+rowE[i]+')/('+v+'-'+rowE[i]+'),0.0,1.0);ri='+i+'.0;}').join('')+
      'if(e>='+rowE[R-1]+'){ri='+(R-1)+'.0;rf=0.0;}if(e<='+rowE[0]+'){ri=0.0;rf=0.0;}'+
      'vec3 Hv=aVar<0.5?uCardH[0]:(aVar<1.5?uCardH[1]:uCardH[2]);float h0=ri<0.5?Hv.x:(ri<1.5?Hv.y:Hv.z),h1=ri<0.5?Hv.y:Hv.z,Hq=rf>0.0?max(h0,h1):h0;vRowH=vec2(Hq/h0,Hq/h1);'+ /* the quad both rows' boxes: each row's cell read over its own share of it */
      'transformed=(C+r*((aQ.x-0.5)*W)+up*((aQ.y-0.5)*Hq))*sk;vQ=aQ;'+
      'vCell=vec4(floor(a),fract(a),ri,rf);mat3 M=mat3(instanceMatrix);vIx=normalize(normalMatrix*(M*vec3(1.0,0.0,0.0)));vIy=normalize(normalMatrix*(M*vec3(0.0,1.0,0.0)));vIz=normalize(normalMatrix*(M*vec3(0.0,0.0,1.0)));}\n#endif\n');
    const cell='vec2 cardUv(float az,float row,float kind,vec2 q){float fx=az+kind*'+A.toFixed(1)+',fy=(uCardF*3.0+vVar)*'+R.toFixed(1)+'+row;return (vec2(fx,fy)+'+CARD.inset.toFixed(3)+'+q*'+(1-2*CARD.inset).toFixed(3)+')/vec2('+CARD.cols.toFixed(1)+','+CARD.rowsN.toFixed(1)+');}';
    sh.vertexShader=sh.vertexShader.replace('varying vec2 vQ;','varying vec2 vQ;varying float vVar;').replace('vQ=aQ;','vQ=aQ;vVar=aVar<0.5?0.0:(aVar<1.5?1.0:2.0);');
    const thin=CARD_THIN.toFixed(2),dl=/float dotNL = saturate\( dot\( (geometry\.normal|geometryNormal), directLight\.direction \) \);/;
    sh.fragmentShader=sh.fragmentShader.replace('#include <lights_phong_pars_fragment>',()=>THREE.ShaderChunk.lights_phong_pars_fragment.replace(dl,(x,n)=>'float dotNL = mix( saturate( dot( '+n+', directLight.direction ) ), saturate( - dot( '+n+', directLight.direction ) ), '+thin+' );'));
    sh.fragmentShader='uniform sampler2D uCardT;uniform float uCardF,uCardK;varying vec2 vQ;varying float vVar;varying vec4 vCell;varying vec2 vRowH;varying vec3 vIx,vIy,vIz;\n'+cell+'\n'+sh.fragmentShader
      .replace('#include <map_fragment>','vec2 cq=mod(floor(gl_FragCoord.xy),4.0),c2=mod(cq,2.0),ch=floor(cq*0.5);float cj=(4.0*(2.0*c2.x+3.0*c2.y-4.0*c2.x*c2.y)+(2.0*ch.x+3.0*ch.y-4.0*ch.x*ch.y)+0.5)/16.0;'+
        'float cAz=mod(vCell.x+(cj<vCell.y?1.0:0.0),'+A.toFixed(1)+'),cRow=min(vCell.z+(fract(cj*7.0+0.37)<vCell.w?1.0:0.0),'+(R-1).toFixed(1)+');vec2 cs='+((1-2*CARD.inset)).toFixed(3)+'/vec2('+CARD.cols.toFixed(1)+','+CARD.rowsN.toFixed(1)+'),cq0=vec2(vQ.x,vQ.y*vRowH.x),cdx=dFdx(cq0)*cs,cdy=dFdy(cq0)*cs,cqq=vec2(vQ.x,(vQ.y-0.5)*(cRow>vCell.z?vRowH.y:vRowH.x)+0.5);if(cqq.y<0.0||cqq.y>1.0)discard;vec4 cA=textureGrad(uCardT,cardUv(cAz,cRow,0.0,cqq),cdx,cdy);float ct=max(length(dFdx(cq0)),length(dFdy(cq0)))*'+(CARD.px*(1-2*CARD.inset)).toFixed(2)+',ca=ct<1.0?(cA.a-0.5)/max(ct,0.05)+0.5:cA.a;'+(CARD_A2C?'if(ca<0.04)discard;diffuseColor.a=clamp(ca,0.0,1.0);':'if(ca<0.5)discard;')+'diffuseColor.rgb*=cA.rgb*uCardK;vec3 cN=textureGrad(uCardT,cardUv(cAz,cRow,1.0,cqq),cdx,cdy).xyz*2.0-1.0;')
      .replace('#include <normal_fragment_maps>','normal=normalize(mix(vIx*cN.x+vIy*cN.y+vIz*cN.z,vIy,'+CARD.bend.toFixed(2)+'));');};
  m.hideAll=true;m.alphaToCoverage=CARD_A2C;return m;}
if(CARD.on){try{cardBake();}catch(e){CARD.on=false;console.warn('cards: the bake failed, the far copies stay',e);}}
if(CARD.on){CARD.geo=WOOD_FORMS.map((f,i)=>cardGeo(i));CARD.mat=WOOD_FORMS.map((f,i)=>addTint(cardMaterial(i,WOOD_LOD),'phwdk',true,undefined,undefined,'card'));} // one program for the four (their own uniforms); far.js puts them in FAR_IMP
