// test/depth_page.js — the world's own target (v11.326, scene.js WD) and the clouds laid by its depth (v11.327, atmosphere.js CLD_OVR) in headless
// Chromium: the bench's page (test/benchpage.js: its clock, Math.random seeded, the high tier, multisampled) in the coast wood (bench place `wood`,
// above the water), off the flats' shore under it (`canopy`: the refraction's copy of the frame, wdRefr) and in the deck over a forest (DECK). Fails unless
//  - the world is drawn into WD with 4 samples (a WebGL2 page) and the canvas page, #nodepth, has none of it;
//  - with the clouds off (above the water) or under the water, the frame is the same pixel for pixel as #nodepth's (the canvas antialiased, nothing
//    kept) — the target changes what is kept, not what is seen; with them on above the water the clouds were laid by the depth (WD_U.uWDk.w);
//  - in the wood the depth kept is the world's: each of a grid of points rebuilt from it (the camera's inverse projection, the world's in the depth
//    range's front half, WD.split) lies on or above the ground there (groundAt, less GROUND_SLACK: the terrain's triangles against its bilinear
//    height; and less half a pixel at its distance, `px`, v11.477: 1.8 km off a pixel is 3 m of ground, and a flow's front in it 3 m high was 1.1 m out), most within REACH of it or of a tree's bark; the horizon pass's in the back half and the sky's 1, only above the lower third;
//  - under the water the surface had its copy (surfaceU.uRefrOn) from WD's buffers;
//  - in the deck the cloud is one over the land and the sky: across DECK.box (a hill's ridge against the sky, where to stage 1 the lid's cloud met
//    the dome's on a line 50 levels deep) no two neighbouring pixels differ by more than DECK.step;
//  - the march laid at full size by depth (v11.328, atmosphere.js cldUp), on made-up 2×2 textures (one march pixel ran to a leaf 10 m off, three to
//    the sky): a sky pixel among them takes the three's cloud only, not a quarter of the leaf's (the rim of clear sky round leaves), and a leaf pixel
//    the leaf's; and the world's far plane, stored a step past WD.split by a 24-bit depth, is read as 1600 m, not the horizon pass's 20 m (wdZ);
//  - the close detail there (v11.331, clouds.js CLD_DET): its 3D tile made, centred and mipmapped, read in the march at its step's level, given to
//    the dome; toward a cloud's top the same tile read along the wind (v11.332, CLD_WISP: the wisps); cldUp read at level 0 (and the deck's
//    check above: the tile's finest octave read at the near steps showed the jitter's grid);
//  - from 6 km over the deck its far rows are cloud, not haze (v11.333, atmosphere.js VOL_AIR: the far layer);
//  - inside a cloud by day the fog has sheets in it (v11.336, clouds.js CLD_SHEET), and the march reads them on WebGL2 only: the eye in full cloud, the light
//    spread by them, and flat when the same page draws it again with CLD_SHEET.k 0 (v11.432: a check that cannot tell the two is blind, and fails);
//  - and on any page error. Needs Playwright and cdnjs; `npm run smoke` (CI), not --test. ~3 min.
//   node test/depth_page.js            BASE=<dir> the same against another tree's sources
'use strict';
const path=require('path');
const {here,playwright,open,bootThrough,PLACES}=require('./benchpage.js');
const ROOT=process.env.BASE?path.resolve(process.env.BASE):here;
const W=640,H=360,GX=16,GY=9,GROUND_SLACK=0.6,REACH=0.35; // the page's size; the grid of depth samples; m under the ground a point may be; the share of points that must be within 1.5 m of the ground
const NODEPTH=()=>{history.replaceState(null,'',location.pathname+'#nodepth');};
// in the deck over the forest west of the giant, looking up the slope at a hill's ridge against the sky (the person's in-cloud forest, 13 Dec 2026)
// (v11.395: 155 m west of where it stood to v11.394, −20085, −27167, whose ground a wall's move raised 50 m, over the cloud; the same height, the same place in
// the clouds' field — drift moved with it — and a ridge across the box as there. 3.0 levels; 15.7 with the clouds not laid by the depth)
const DECK={x:-20240,y:1232,z:-27167,yaw:-0.6,pitch:0.25,hour:0.5,box:[450,0,640,110],step:8,bare:true,drift:[-3955,-800]}; // bare (v11.400): the eye's own body not drawn. Its arms hang into the top of the frame and wave: one reached the box when a new ground moved their time, 107.8 levels, the cloud the same. hour: 1 to v11.398, the same second of the clouds' drift: since v11.399 a game hour is twice as long, and the sky behind the ridge had become white, 4.2 with the clouds not laid by the depth, which is no check; at 0.5, 3.1 and 13.9; drift: the wind's offset held (SKY.windOff), so the eye is in cloud by the field, not by where the wind had it on the boot (v11.348: the field's variety left this spot in clear air at the boot's −30, −11)
// from 6 km over the deck toward its horizon at noon (v11.333, the far layer): the deck's far rows (`band`, of the height) are cloud, not haze — the
// spread of the light across a row at least `std` levels (at 960×540, v11.332's haze there 5.8, with its march's speckles in it; v11.333 11.2)
const FARV={x:-41447,y:6000,z:-21851,yaw:0,pitch:-0.1,hour:10,band:[0.58,0.64],std:18.5}; // std: 23 to v11.366 (25.7 there, 19.8 with the clouds lost in haze); since v11.367 the sea between the clouds has haze too: 20.4, and 16.7 with v11.332's haze put back on the clouds
// inside a cloud by day, looking level (v11.336, clouds.js CLD_SHEET: the in-cloud fog's sheets): over `box` (of the frame) the light smoothed over `lo` px less
// the same over `hi` (box blurs, at the page's 640 wide: the march's 4×4 jitter out, the gradient toward the sky out) spreads at least `std` levels, the sheets, and
// at most `flat` with their k 0. The eye (v11.432) is over the open deep sea with full cloud for 480 m ahead, the wind's offset held (`drift`): 7.65, and 0.77
// with k 0; k 4 is 4.93, and the eye moved 10 m across, 5 m up or down or turned 0.05 rad, 5.5 to 8.0. Nothing else is in the frame, so no ground, tree or arm can stand in for a sheet.
// To v11.401 it stood in the forest at (−19964, 1232, −27288): 7.37 in v11.336 to 347, and from v11.348, whose variety moved the clouds' field, in clear air, where the trees and
// the hillside spread 16.9 with the sheets or without. The sheets had not faded (CLOUDS.md, Stage 4, the fog's sheets). How strong they are goes by where they lie:
// 1.0 to 7.6 over 138 eyes in this one cloud, 2.7 the mean; so the eye is a place where they are plain, as v11.336's was, and the limit is v11.336's.
// They rise by the clock's seconds, so those are held too (`secs`, the shaders' own time): without it a day of another length (v11.399) was another lie of them, 2.84 at v11.394.
// If the clouds' field moves again, `gate` says the eye is out of cloud: find it another, and leave the limit
const SHEETV={x:36000,y:1121,z:-32000,yaw:-1.33,pitch:0,hour:10,drift:[-4461,437],bare:true,secs:1600,sheet:true,box:[0.02,0.25,0.98,0.5],lo:3,hi:48,std:5,flat:2,gate:0.99};
function sheetSpread(a){const px=Buffer.from(a.pixels,'base64'),w=a.w,h=a.h,S=new Float64Array((w+1)*(h+1)),k=w/640;
  for(let y=0;y<h;y++){let r=0;for(let x=0;x<w;x++){const q=((h-1-y)*w+x)*4;r+=0.25*px[q]+0.62*px[q+1]+0.13*px[q+2];S[(y+1)*(w+1)+x+1]=S[y*(w+1)+x+1]+r;}}
  const bl=(x,y,b)=>{const x0=Math.max(x-b,0),x1=Math.min(x+b+1,w),y0=Math.max(y-b,0),y1=Math.min(y+b+1,h);return (S[y1*(w+1)+x1]-S[y0*(w+1)+x1]-S[y1*(w+1)+x0]+S[y0*(w+1)+x0])/((x1-x0)*(y1-y0));};
  const lo=Math.round(SHEETV.lo*k),hi=Math.round(SHEETV.hi*k),[bx0,by0,bx1,by1]=SHEETV.box;let s=0,s2=0,n=0;
  for(let y=Math.round(h*by0);y<Math.round(h*by1);y++)for(let x=Math.round(w*bx0);x<Math.round(w*bx1);x++){const d=bl(x,y,lo)-bl(x,y,hi);s+=d;s2+=d*d;n++;}
  return Math.sqrt(Math.max(s2/n-(s/n)*(s/n),0));}
async function shoot(pw,name,flat,clouds){const P=await open(pw,ROOT,{width:W,height:H,init:flat?[NODEPTH]:[]});
  try{const page=P.page;await bootThrough(page);const p=name==='deck'?DECK:name==='far'?FARV:name==='sheet'?SHEETV:PLACES[name];
    const o=await page.evaluate(([p,GX,GY,clouds])=>{const rf=window.renderFrame,pi=p.pitch!==undefined?p.pitch:-0.25;window.renderFrame=function(){};choose(0,V3(p.x,p.y,p.z),p.yaw,pi);player.fp=true;FX.clouds=clouds;
      const hold=()=>{player.pos.set(p.x,p.y,p.z);player.vel.set(0,0,0);player.yaw=player.byaw=p.yaw;player.pitch=player.bpitch=pi;if(p.hour!==undefined){t=p.hour/CLOCK_RATE;clockH=p.hour;TIDE=tideAt(clockH);}if(p.drift){SKY.windOff[0]=p.drift[0];SKY.windOff[1]=p.drift[1];}};
      let q=0;for(let i=0;i<900&&q<30;i++){const c=chunks.size;hold();window.__step(1);q=(chunks.size===c&&cellsPending()===0)?q+1:0;}
      for(let i=0;i<30;i++){hold();window.__step(1);}window.renderFrame=p.bare?function(){const g=player.b&&player.b.g||player.g;g.visible=false;if(p.secs)timeU.value=p.secs;return rf.apply(this,arguments);}:rf;for(let i=0;i<3;i++){hold();window.__step(1);}
      const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,grab=()=>{const px=new Uint8Array(w*h*4);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);
        let bin='';for(let i=0;i<px.length;i+=32768)bin+=String.fromCharCode.apply(null,px.subarray(i,i+32768));return btoa(bin);};
      const r={on:WD.on,samples:WD.samples,frames:WD.frames,why:WD.why,pixels:grab(),w,h,refr:surfaceU.uRefrOn.value,under:surfaceU.uUnder.value,laid:WD_U.uWDk.value.w,split:WD.split,pts:[]};
      // what the picture was drawn from (v11.509), so that two that should be one and are not say what was not the same: the clock, the lights, the sky's numbers, the surface's, and each thing drawn with its arrays summed
      {const sum=a=>{let x=2166136261;const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);for(let i=0;i<u.length;i++)x=Math.imul(x^u[i],16777619);return x>>>0;},S=r.st={t,clockH,tide:TIDE,chunks:chunks.size,timeU:timeU.value,hemi:[hemi.intensity,hemi.color.toArray(),hemi.groundColor.toArray()],sun:[sun.intensity,sun.color.toArray(),sun.position.toArray()],cam:camera.matrixWorld.elements.slice()};
        for(const k in SKY)if(typeof SKY[k]==='number')S['SKY.'+k]=SKY[k];for(const k in surfaceU){const v=surfaceU[k].value;if(typeof v==='number')S['surfaceU.'+k]=v;else if(v&&v.toArray&&!v.elements)S['surfaceU.'+k]=v.toArray();}
        scene.traverseVisible(o=>{const g=o.geometry;if(!g||!g.attributes||!g.attributes.position)return;const A=g.attributes,k=[o.type,o.name,o.material.type,A.position.count,o.count].join(' ');let n=0;while(S[k+' #'+n]!==undefined)n++;S[k+' #'+n]=[g.drawRange.count,o.matrixWorld.elements.slice(),Object.keys(A).map(q=>A[q].array?sum(A[q].array):0),o.instanceMatrix?sum(o.instanceMatrix.array):0,o.instanceColor?sum(o.instanceColor.array):0];});}
      if(!WD.on)return r;
      // the sheets' own shot again with their k 0, written into the march's shader, its history let go. The gate is the eye's density as the march had it (uNearK): FOG_CAP[3] is
      // zeroed as it is handed over (atmosphere.js cloudLid), so read after a frame it is 0 in any cloud
      if(p.sheet){r.gate=WD_U.uNearK.value/CFOG.deck;const M=CLDP.scene.children[0].material,f=k=>'1.0+'+k.toFixed(1)+'*(textureLod(uCldDet',on=f(CLD_SHEET.k);r.k=CLD_SHEET.k;r.cut=M.fragmentShader.includes(on);
        M.fragmentShader=M.fragmentShader.replace(on,f(0));M.needsUpdate=true;CLDP.last=-2;for(let i=0;i<3;i++){hold();window.__step(1);}r.off=grab();return r;}
      // the depth at a grid's points, read through a shader into bytes (a depth texture cannot be read back): 24 bits over three channels
      const rt=new THREE.WebGLRenderTarget(GX,GY,{depthBuffer:false,stencilBuffer:false}),sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
      const m=new THREE.ShaderMaterial({uniforms:{uD:{value:WD.depth}},vertexShader:'varying vec2 vU;void main(){vU=position.xy*0.5+0.5;gl_Position=vec4(position.xy,0.0,1.0);}',
        fragmentShader:'uniform sampler2D uD;varying vec2 vU;void main(){float d=texture2D(uD,vU).r*16777215.0;float a=floor(d/65536.0),b=floor((d-a*65536.0)/256.0),c=d-a*65536.0-b*256.0;gl_FragColor=vec4(a,b,c,255.0)/255.0;}',depthTest:false,depthWrite:false});
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const ms=new THREE.Mesh(g,m);ms.frustumCulled=false;sc.add(ms);
      const prev=renderer.getRenderTarget();renderer.setRenderTarget(rt);renderer.render(sc,cam);renderer.setRenderTarget(prev);const b=new Uint8Array(GX*GY*4);renderer.readRenderTargetPixels(rt,0,0,GX,GY,b);
      const v=new THREE.Vector3();
      for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const k=(j*GX+i)*4,d=(b[k]*65536+b[k+1]*256+b[k+2])/16777215,u=(i+0.5)/GX,t=(j+0.5)/GY;
        if(d>=(r.laid?r.split:0.999999)){r.pts.push({d,u,t});continue;}const dm=r.laid?d/r.split:d;
        v.set(u*2-1,t*2-1,dm*2-1).applyMatrix4(camera.projectionMatrixInverse).applyMatrix4(camera.matrixWorld);r.pts.push({d,u,t,x:v.x,y:v.y,z:v.z,g:groundAt(v.x,v.z),dist:v.distanceTo(camera.position),px:v.distanceTo(camera.position)*Math.tan(camera.fov*Math.PI/360)/h});}
      rt.dispose();m.dispose();g.dispose();return r;},[p,GX,GY,clouds]);
    if(name==='wood'&&!flat&&clouds)o.unit=await page.evaluate(UNIT);
    o.errs=P.errs.slice();return o;}finally{await P.close();}}
// cldUp and wdZ on made-up textures (v11.328): drawn into four pixels of a byte target and read back
const UNIT=()=>{const n=0.2,f=1600,dLeaf=0.5*f*(1-n/10)/(f-n),tex=(a)=>{const t=new THREE.DataTexture(new Float32Array(a),2,2,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;};
  const S=0.8,L=0.02,cld=tex([0,0,0,L, S,S,S,S, S,S,S,S, S,S,S,S]),dep=tex([dLeaf,0,0,1, 1,0,0,1, 1,0,0,1, 1,0,0,1]); // texel (0,0) the leaf's, the rest the sky's
  const u={uCldRT:{value:cld},uWD:{value:dep},uWDk:{value:new THREE.Vector4(0.5,n,f,1)},uHzK:{value:new THREE.Vector2(20,250000)},uFwd:{value:new THREE.Vector3(0,0,-1)},uNearK:{value:0},uLoTx:{value:new THREE.Vector2(0.5,0.5)}};
  const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:'void main(){gl_Position=vec4(position.xy,0.0,1.0);}',depthTest:false,depthWrite:false,
    fragmentShader:'uniform sampler2D uCldRT;\n'+WD_GLSL+CLDUP_GLSL+'void main(){float i=floor(gl_FragCoord.x),o;if(i<0.5)o=cldUp(vec2(0.5),1e9).a;else if(i<1.5)o=cldUp(vec2(0.5),10.0).a;else if(i<2.5)o=wdZ('+(8388608/16777215).toFixed(9)+')/2000.0;else o=wdZ('+dLeaf.toFixed(9)+')/20.0;gl_FragColor=vec4(o);}'});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const ms=new THREE.Mesh(g,m);ms.frustumCulled=false;const sc=new THREE.Scene();sc.add(ms);
  const rt=new THREE.WebGLRenderTarget(4,1,{depthBuffer:false,stencilBuffer:false}),prev=renderer.getRenderTarget();renderer.setRenderTarget(rt);renderer.render(sc,new THREE.OrthographicCamera(-1,1,1,-1,0,1));renderer.setRenderTarget(prev);
  const b=new Uint8Array(16);renderer.readRenderTargetPixels(rt,0,0,4,1,b);rt.dispose();m.dispose();g.dispose();cld.dispose();dep.dispose();
  const dt=cldDetU.value,dd=dt&&dt.image&&dt.image.data;let mu=0;if(dd){for(const v of dd)mu+=v;mu/=dd.length;}
  const det={gl2:GL2,tex:!!(dt&&dt.isDataTexture3D),n:dd?dd.length:0,mu,dev:CLD_DET.dev,march:CLD_VOL_GLSL.includes(',dw=vDetW*am*'+CLD_DET.dev.toFixed(4)+';')&&CLD_VOL_GLSL.includes('dd+=(1.0-sh)*(textureLod(uCldDet,vec3(f.x,')&&CLD_VOL_GLSL.includes('n+=vDetW*am*dd;')&&VOL_GLSL.includes('vDetL=min(log2(dL*'),mip:!!(dt&&dt.generateMipmaps&&dt.minFilter===THREE.LinearMipmapLinearFilter)&&VOL_GLSL.includes('vDetW=1.0-smoothstep('),wisp:CLD_VOL_GLSL.includes('float sh=smoothstep('+CLD_WISP.f0.toFixed(2)+','+CLD_WISP.f1.toFixed(2)+',fz),am=mix('+CLD_DET.amp.toFixed(3)+','+CLD_WISP.amp.toFixed(3)+',sh)')&&CLD_VOL_GLSL.includes('dd+=sh*(textureLod(uCldDet,wsk((al-fz*'),sheet:CLD_VOL_GLSL.includes('float cldSheet(vec3 wp,float l)')&&VOL_GLSL.includes(',0.0),m0=cldSheet(wp,lS);nk=gS*')&&VOL_GLSL.includes('if(shd>=0.0){sH+=w*shd;sHw+=w;}')&&VOL_GLSL.includes('col*=mix(1.0,sH/max(sHw,1e-4),sHw/sA);')&&VOL_GLSL.includes('for(int i=0;i<'+(VOL_DECK.n+VOL_DECK.back+CLD_SHEET.extra)+';i++)'),sky:skyU.uCldDet===cldDetU,lod:CLDUP_GLSL.includes('textureLod(uWD,')&&CLDUP_GLSL.includes('textureLod(uCldRT,')};
  return {sky:b[0]/255,leaf:b[4]/255,far:b[8]/255*2000,near:b[12]/255*20,S,L,det};};
(async()=>{const pw=playwright();let fails=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
  const only=process.env.ONLY?process.env.ONLY.split(','):null,want=n=>!only||only.includes(n); // ONLY=wood,canopy,deck,far,sheet: those alone (v11.367)
  for(const name of ['wood','canopy'].filter(want)){const above=PLACES[name].above;console.log(name+' ('+(above?'above':'under')+' the water):');
    const a=await shoot(pw,name,false,true),s=above?await shoot(pw,name,false,false):a,b=await shoot(pw,name,true,!above);
    for(const [o,t] of [[a,'the target'],[b,'#nodepth']])ok(!o.errs.length,'no page errors with '+t+(o.errs.length?': '+o.errs.slice(0,3).join(' | '):''));
    ok(a.on&&a.samples===4&&a.frames>0,'the world drawn into its own target, 4 samples ('+[a.on,a.samples,a.frames,a.why].join(', ')+')');
    ok(!b.on,'#nodepth draws to the canvas');
    if(above)ok(a.laid===1&&!s.laid,'the clouds laid by the depth with them on, not with them off ('+a.laid+', '+s.laid+')');
    const pa=Buffer.from(s.pixels,'base64'),pb=Buffer.from(b.pixels,'base64');let n=0,mx=0;for(let i=0;i<Math.min(pa.length,pb.length);i++){const d=Math.abs(pa[i]-pb[i]);if(d){n++;if(d>mx)mx=d;}}
    ok(pa.length===pb.length&&n===0,'the same picture as #nodepth'+(above?', the clouds off':'')+' ('+n+' channels differ, by at most '+mx+')');
    if(n){const at=new Map();for(let i=0;i<pa.length;i++)if(pa[i]!==pb[i]){const q=i>>2,k=(q%s.w)+','+(s.h-1-Math.floor(q/s.w));at.set(k,(at.get(k)||'')+' '+'rgba'[i&3]+pa[i]+'/'+pb[i]);} // where (v11.509), and by what
      console.log('       at '+[...at].slice(0,40).map(([k,v])=>k+v).join('; '));const df=[...new Set(Object.keys(s.st).concat(Object.keys(b.st)))].filter(k=>JSON.stringify(s.st[k])!==JSON.stringify(b.st[k]));
      console.log('       not the same in the two: '+(df.length?df.slice(0,20).map(k=>k+' '+JSON.stringify(s.st[k])+' / '+JSON.stringify(b.st[k])).join('; ').slice(0,4000):'nothing it was drawn from'));}
    if(name==='wood'){const pts=a.pts.filter(p=>p.x!==undefined),far=a.pts.filter(p=>p.x===undefined);
      const low=pts.filter(p=>p.y<p.g-GROUND_SLACK),under=low.filter(p=>p.y<p.g-GROUND_SLACK-p.px),near=pts.filter(p=>p.y<p.g+1.5);
      ok(pts.length>=GX*GY/3,'the world in front of the far plane at '+pts.length+' of '+GX*GY+' points');
      ok(under.length===0,'no point under the ground'+(under.length?': '+under.slice(0,4).map(p=>'('+p.x.toFixed(1)+', '+p.y.toFixed(1)+', '+p.z.toFixed(1)+') ground '+p.g.toFixed(1)+', '+p.dist.toFixed(0)+' m off').join(' '):'')+(low.length>under.length?' ('+low.filter(p=>!under.includes(p)).map(p=>(p.g-p.y).toFixed(1)+' m under it '+p.dist.toFixed(0)+' m off, where half a pixel is '+p.px.toFixed(1)+' m').join('; ')+')':''));
      ok(near.length>=REACH*pts.length,near.length+' of '+pts.length+' points on the ground (within 1.5 m)');
      const U=a.unit;ok(U&&Math.abs(U.sky-U.S)<0.02,'a sky pixel beside a leaf takes the sky\'s cloud ('+(U&&U.sky.toFixed(3))+' of '+(U&&U.S)+'; read bilinearly '+(U&&(0.25*U.L+0.75*U.S).toFixed(3))+')');
      ok(U&&Math.abs(U.leaf-U.L)<0.01,'a leaf pixel takes the leaf\'s ('+(U&&U.leaf.toFixed(3))+' of '+(U&&U.L)+')');
      ok(U&&Math.abs(U.far-1600)<20&&Math.abs(U.near-10)<0.2,'the world\'s far plane read as 1600 m a step past WD.split ('+(U&&U.far.toFixed(0))+'), a leaf\'s depth as 10 m ('+(U&&U.near.toFixed(2))+')');
      const D=U&&U.det;ok(D&&D.gl2&&D.tex&&D.n===32768&&Math.abs(D.mu-127.5)<1&&D.dev>0.2&&D.dev<0.5&&D.march&&D.mip&&D.wisp&&D.sheet&&D.sky&&D.lod,'v11.331–336: the close detail on WebGL2: a 3D tile, mipmapped, combed along the wind toward the tops, read flat for the in-cloud fog\'s sheets ('+(D&&D.n)+' texels, mean '+(D&&D.mu.toFixed(1))+'), in the march, given to the dome; cldUp read at level 0 ('+JSON.stringify(D)+')');
      ok(far.every(p=>p.t>0.3),'the sky and the horizon pass past the world\'s, and only above the lower third ('+far.length+' points)');}
    else ok(a.under>0.5&&a.refr===1&&b.refr===1,'under the water the surface had its copy of the frame ('+a.refr+', '+b.refr+')');}
  if(want('deck')){console.log('deck (in the cloud over the forest):');const a=await shoot(pw,'deck',false,true);ok(!a.errs.length,'no page errors'+(a.errs.length?': '+a.errs.slice(0,3).join(' | '):''));
    ok(a.laid===1,'the clouds laid by the depth');
    const px=Buffer.from(a.pixels,'base64'),[x0,y0,x1,y1]=DECK.box.map((v,i)=>Math.round(v*(i%2?a.h/H:a.w/W))),L=(x,y)=>{const k=((a.h-1-y)*a.w+x)*4;return 0.25*px[k]+0.62*px[k+1]+0.13*px[k+2];};let mx=0,at='';
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const l=L(x,y);for(const [u,v] of [[x+1,y],[x,y+1]]){if(u>=x1||v>=y1)continue;const d=Math.abs(L(u,v)-l);if(d>mx){mx=d;at=x+','+y;}}}
    ok(mx<=DECK.step,'one cloud over the ridge and the sky: neighbours within '+DECK.step+' levels (at most '+mx.toFixed(1)+' at '+at+')');}
  if(want('far')){console.log('far (from 6 km over the deck):');const a=await shoot(pw,'far',false,true);ok(!a.errs.length,'no page errors'+(a.errs.length?': '+a.errs.slice(0,3).join(' | '):''));
    const px=Buffer.from(a.pixels,'base64'),L=(x,y)=>{const k=((a.h-1-y)*a.w+x)*4;return 0.25*px[k]+0.62*px[k+1]+0.13*px[k+2];};let sd=0,n=0;
    for(let y=Math.round(a.h*FARV.band[0]);y<Math.round(a.h*FARV.band[1]);y++){let s=0,s2=0,m=0;for(let x=Math.round(a.w*0.08);x<Math.round(a.w*0.92);x++){const l=L(x,y);s+=l;s2+=l*l;m++;}sd+=Math.sqrt(Math.max(s2/m-(s/m)*(s/m),0));n++;}sd/=n;
    ok(sd>=FARV.std,'v11.333: the far deck to its horizon, cloud not haze: the light across its far rows spread '+sd.toFixed(1)+' levels (at least '+FARV.std+')');}
  if(want('sheet')){console.log('sheet (inside a cloud by day):');const a=await shoot(pw,'sheet',false,true);ok(!a.errs.length,'no page errors'+(a.errs.length?': '+a.errs.slice(0,3).join(' | '):''));
    ok(a.gate>=SHEETV.gate,'the eye in full cloud: its density '+(a.gate===undefined?'not read':a.gate.toFixed(2))+' of a cloud\'s (at least '+SHEETV.gate+'; 0 is clear air, where there are no sheets)');
    const sd=sheetSpread(a),off=a.cut?sheetSpread({pixels:a.off,w:a.w,h:a.h}):NaN;ok(sd>=SHEETV.std,'v11.336: the fog in a cloud in sheets: the light over the cloud, its sheets\' scale, spread '+sd.toFixed(2)+' levels with CLD_SHEET.k '+a.k+' (at least '+SHEETV.std+')');
    ok(off<=SHEETV.flat,'and it is the sheets that spread it: '+off.toFixed(2)+' with k 0 (at most '+SHEETV.flat+(a.cut?'':'; cldSheet\'s k not found in the march\'s shader')+')');}
  console.log(fails?fails+' FAILED':'all ok');process.exit(fails?1:0);})().catch(e=>{console.error(e);process.exit(1);});
