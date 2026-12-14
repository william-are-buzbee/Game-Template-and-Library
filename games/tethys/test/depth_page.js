// test/depth_page.js — the world's own target (v11.326, scene.js WD) in headless Chromium: the bench's page (test/benchpage.js: its clock, Math.random
// seeded, the high tier, multisampled) in the coast wood (bench place `wood`, above the water) and off the flats' shore under it (`canopy`: the
// refraction's copy of the frame, wdRefr). Fails unless
//  - the world is drawn into WD with 4 samples (a WebGL2 page) and the canvas page, #nodepth, has none of it;
//  - the frame is the same pixel for pixel as #nodepth's (the canvas antialiased, nothing kept) — the target changes what is kept, not what is seen;
//  - in the wood the depth kept is the world's: each of a grid of points rebuilt from it (the camera's inverse projection) lies on or above the
//    ground there (groundAt, less GROUND_SLACK: the terrain's triangles against its bilinear height), most within REACH of it or of a tree's bark;
//    and what is past the far plane (the horizon pass's, the sky) reads 1;
//  - under the water the surface had its copy (surfaceU.uRefrOn) from WD's buffers;
//  - and on any page error. Needs Playwright and cdnjs; `npm run smoke` (CI), not --test. ~2 min.
//   node test/depth_page.js            BASE=<dir> the same against another tree's sources
'use strict';
const path=require('path');
const {here,playwright,open,bootThrough,PLACES}=require('./benchpage.js');
const ROOT=process.env.BASE?path.resolve(process.env.BASE):here;
const W=640,H=360,GX=16,GY=9,GROUND_SLACK=0.6,REACH=0.35; // the page's size; the grid of depth samples; m under the ground a point may be; the share of points that must be within 1.5 m of the ground
const NODEPTH=()=>{history.replaceState(null,'',location.pathname+'#nodepth');};
async function shoot(pw,name,flat){const P=await open(pw,ROOT,{width:W,height:H,init:flat?[NODEPTH]:[]});
  try{const page=P.page;await bootThrough(page);const p=PLACES[name];
    const o=await page.evaluate(([p,GX,GY])=>{const rf=window.renderFrame;window.renderFrame=function(){};choose(0,V3(p.x,p.y,p.z),p.yaw,-0.25);player.fp=true;
      const hold=()=>{player.pos.set(p.x,p.y,p.z);player.vel.set(0,0,0);player.yaw=player.byaw=p.yaw;player.pitch=player.bpitch=-0.25;};
      let q=0;for(let i=0;i<900&&q<30;i++){const c=chunks.size;hold();window.__step(1);q=(chunks.size===c&&cellsPending()===0)?q+1:0;}
      for(let i=0;i<30;i++){hold();window.__step(1);}window.renderFrame=rf;for(let i=0;i<3;i++){hold();window.__step(1);}
      const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(w*h*4);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);
      let bin='';for(let i=0;i<px.length;i+=32768)bin+=String.fromCharCode.apply(null,px.subarray(i,i+32768));
      const r={on:WD.on,samples:WD.samples,frames:WD.frames,why:WD.why,pixels:btoa(bin),refr:surfaceU.uRefrOn.value,under:surfaceU.uUnder.value,pts:[]};
      if(!WD.on)return r;
      // the depth at a grid's points, read through a shader into bytes (a depth texture cannot be read back): 24 bits over three channels
      const rt=new THREE.WebGLRenderTarget(GX,GY,{depthBuffer:false,stencilBuffer:false}),sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
      const m=new THREE.ShaderMaterial({uniforms:{uD:{value:WD.depth}},vertexShader:'varying vec2 vU;void main(){vU=position.xy*0.5+0.5;gl_Position=vec4(position.xy,0.0,1.0);}',
        fragmentShader:'uniform sampler2D uD;varying vec2 vU;void main(){float d=texture2D(uD,vU).r*16777215.0;float a=floor(d/65536.0),b=floor((d-a*65536.0)/256.0),c=d-a*65536.0-b*256.0;gl_FragColor=vec4(a,b,c,255.0)/255.0;}',depthTest:false,depthWrite:false});
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const ms=new THREE.Mesh(g,m);ms.frustumCulled=false;sc.add(ms);
      const prev=renderer.getRenderTarget();renderer.setRenderTarget(rt);renderer.render(sc,cam);renderer.setRenderTarget(prev);const b=new Uint8Array(GX*GY*4);renderer.readRenderTargetPixels(rt,0,0,GX,GY,b);
      const v=new THREE.Vector3();
      for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const k=(j*GX+i)*4,d=(b[k]*65536+b[k+1]*256+b[k+2])/16777215,u=(i+0.5)/GX,t=(j+0.5)/GY;
        if(d>=0.999999){r.pts.push({d,u,t});continue;}
        v.set(u*2-1,t*2-1,d*2-1).applyMatrix4(camera.projectionMatrixInverse).applyMatrix4(camera.matrixWorld);r.pts.push({d,u,t,x:v.x,y:v.y,z:v.z,g:groundAt(v.x,v.z),dist:v.distanceTo(camera.position)});}
      rt.dispose();m.dispose();g.dispose();return r;},[p,GX,GY]);
    o.errs=P.errs.slice();return o;}finally{await P.close();}}
(async()=>{const pw=playwright();let fails=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
  for(const name of ['wood','canopy']){console.log(name+' ('+(PLACES[name].above?'above':'under')+' the water):');
    const a=await shoot(pw,name,false),b=await shoot(pw,name,true);
    for(const [o,t] of [[a,'the target'],[b,'#nodepth']])ok(!o.errs.length,'no page errors with '+t+(o.errs.length?': '+o.errs.slice(0,3).join(' | '):''));
    ok(a.on&&a.samples===4&&a.frames>0,'the world drawn into its own target, 4 samples ('+[a.on,a.samples,a.frames,a.why].join(', ')+')');
    ok(!b.on,'#nodepth draws to the canvas');
    const pa=Buffer.from(a.pixels,'base64'),pb=Buffer.from(b.pixels,'base64');let n=0,mx=0;for(let i=0;i<Math.min(pa.length,pb.length);i++){const d=Math.abs(pa[i]-pb[i]);if(d){n++;if(d>mx)mx=d;}}
    ok(pa.length===pb.length&&n===0,'the same picture as #nodepth ('+n+' channels differ, by at most '+mx+')');
    if(name==='wood'){const pts=a.pts.filter(p=>p.x!==undefined),far=a.pts.filter(p=>p.x===undefined);
      const under=pts.filter(p=>p.y<p.g-GROUND_SLACK),near=pts.filter(p=>p.y<p.g+1.5);
      ok(pts.length>=GX*GY/3,'the world in front of the far plane at '+pts.length+' of '+GX*GY+' points');
      ok(under.length===0,'no point under the ground'+(under.length?': '+under.slice(0,4).map(p=>'('+p.x.toFixed(1)+', '+p.y.toFixed(1)+', '+p.z.toFixed(1)+') ground '+p.g.toFixed(1)).join(' '):''));
      ok(near.length>=REACH*pts.length,near.length+' of '+pts.length+' points on the ground (within 1.5 m)');
      ok(far.every(p=>p.t>0.3),'the sky and the horizon pass read 1, and only above the lower third ('+far.length+' points)');}
    else ok(a.under>0.5&&a.refr===1&&b.refr===1,'under the water the surface had its copy of the frame ('+a.refr+', '+b.refr+')');}
  console.log(fails?fails+' FAILED':'all ok');process.exit(fails?1:0);})().catch(e=>{console.error(e);process.exit(1);});
