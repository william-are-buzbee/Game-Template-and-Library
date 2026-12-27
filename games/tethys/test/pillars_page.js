// test/pillars_page.js — the columns painted are the columns that stand (v11.397; pillars.js, whose every rule is written twice): the shader's own code (PIL_GLSL, and scene.js's noise
// it reads) run in headless Chromium on a WebGL2 canvas of its own, against the processor's, at the places the walls' flows are: the flows' warp and thickness within half a metre, and
// each column's top and foot the same. A column's height comes of steps (which flow, how many tiers, which tier), so a point on a step's edge may fall either side: at most one in a hundred.
// Not in --test (a browser); in the smoke tests (test/browsers.js). The game itself is not booted.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..'),{playwright}=require('./benchpage.js');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__P={ISLANDS,sampleH,PIL,PIL_ROW,PIL_R,PIL_O,PIL_GLSL,ROCK_L_PARS,pilI,pilSel,pilWarp,pilPond,pilTop};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-pillarsp-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const pw=playwright(),log=console.log,had=new Map(Object.getOwnPropertyNames(globalThis).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const X=global.__P;for(const k of Object.getOwnPropertyNames(globalThis)){const d=had.get(k);if(!d)delete globalThis[k];else if(d.configurable)Object.defineProperty(globalThis,k,d);else if(d.writable)globalThis[k]=d.value;} // node's own timers and the rest back: Playwright waits on them
const P=X.PIL;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('pillars_page: the shader\'s columns against the processor\'s');
// the points: columns of the lattice all over the archipelago's islands, the ground's height there and its rise
const N=4096,A=new Float32Array(N*4),B=new Float32Array(N*4),W=[];{let s=1913;const r=()=>(s=(s*16807)%2147483647)/2147483647;const L=X.ISLANDS.filter(R=>R.land||R.rimR);
  let n=0;while(n<N){const R=L[Math.floor(r()*L.length)],rr=(R.land?R.land.r:R.rimR)*(R.sc||1),a=r()*6.2832,d=Math.sqrt(r())*rr,x0=R.x+Math.cos(a)*d,z0=R.z+Math.sin(a)*d,rw=Math.round(z0/X.PIL_ROW),q=Math.round(x0/P.w-rw/2),x=(q+rw/2)*P.w,z=rw*X.PIL_ROW,h=X.sampleH(x,z);if(h<-160)continue;
    const w=X.pilWarp(x,z);let i=Math.floor((h+w)/P.t);if(!X.pilSel(i)&&r()<0.75)continue;let rise=r()*7,H=h;if(n%4===1){let j=i;while(j<64&&!X.pilSel(j))j++;if((((q+rw)%2)+2)%2===1&&X.pilSel(j)){H=j*P.t-w-r()*8;rise=r()*4;}} /* some just under a pooled flow's floor, where broken rock lies */ A.set([q,rw,H,rise],n*4);W.push([x,z,H,rise,q,rw]);n++;}}
(async()=>{const browser=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{const page=await browser.newPage();const out=await page.evaluate(({pars,glsl,a,N,R,WD,F})=>{const c=document.createElement('canvas'),gl=c.getContext('webgl2');gl.getExtension('EXT_color_buffer_float');
      const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o)+s.slice(0,200));return o;},p=gl.createProgram();
      gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(vec2(float(gl_VertexID&1)*4.0-1.0,float(gl_VertexID>>1)*4.0-1.0),0.0,1.0);}'));
      gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;precision highp int;uniform highp sampler2D A;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;\n'+pars+'\n'+glsl+
        'void main(){vec4 q=texelFetch(A,ivec2(gl_FragCoord.xy),0);vec2 x=vec2((q.x+q.y*0.5)*'+WD+',q.y*'+R+');float w=rkW(x),i=floor((q.z+w)/'+F+'),t=pilPond(x,i,q.z),a=0.0,f=0.0,b=i*'+F+'-w,cp=0.0;vec2 k=vec2(0.0);if(mod(q.x+q.y,2.0)>0.5){float j=i+1.0;if(!pilSel(i)&&pilSel(j)){i=j;t=pilPond(x,i,q.z);b=i*'+F+'-w;}}float y=t>0.0&&t>=1.3+q.w?pilTop(ivec2(q.xy),q.z,q.w,b,t,1.0,vec2(0.6,0.8),a,f,k,cp):-1e9;o2=vec4(k,cp,0.0);o0=vec4(w,i,t,pilSel(i)?1.0:0.0);o1=vec4(y,f,a,pilI(ivec2(q.xy)));}'));
      gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));gl.useProgram(p);const S=64,tex=d=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,S,N/S,0,gl.RGBA,gl.FLOAT,d);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);return t;};
      const t0=tex(null),t1=tex(null),t2=tex(null),fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t0,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,t1,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT2,gl.TEXTURE_2D,t2,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1,gl.COLOR_ATTACHMENT2]);
      tex(new Float32Array(a));gl.viewport(0,0,S,N/S);gl.drawArrays(gl.TRIANGLES,0,3);const r=[0,1,2].map(k=>{const b=new Float32Array(N*4);gl.readBuffer(gl.COLOR_ATTACHMENT0+k);gl.readPixels(0,0,S,N/S,gl.RGBA,gl.FLOAT,b);return Array.from(b);});return {r,e:gl.getError()};
    },{pars:X.ROCK_L_PARS,glsl:X.PIL_GLSL(),a:Array.from(A),N,R:X.PIL_ROW.toFixed(5),WD:P.w.toFixed(5),F:P.t.toFixed(5)});
    const [G,H,K]=out.r;let slope=0,jum=0,fallen=0,dw=0,sel=0,edge=0,hash=0,pond=0,none=0,off=0,n=0,cols=0,worst=0;
    W.forEach(([x,z,h,rise,q,rr],k)=>{const w=X.pilWarp(x,z);let i=Math.floor((h+w)/P.t);if((((q+rr)%2)+2)%2===1&&!X.pilSel(i)&&X.pilSel(i+1))i++; /* half of them asked of the flow above, whose fallen rock may lie there */ const t=X.pilPond(x,z,i,h),o=k*4;dw=Math.max(dw,Math.abs(w-G[o]));if(H[o+3]!==X.pilI(q,rr))hash++;if(i!==G[o+1]){edge++;return;}if(!!X.pilSel(i)!==(G[o+3]>0.5))sel++;
      if((t>0)!==(G[o+2]>0)||Math.abs(t-G[o+2])>0.5)pond++;if(!t||!G[o+2])return;n++;const y=X.pilTop(q,rr,h,rise,i*P.t-w,t,1,0.6,0.8),O=X.PIL_O,f=O.foot,a=y>-1e8,b=H[o]>-1e8;if(a!==b){none++;return;}if(!a)return;cols++;const d=Math.max(Math.abs(y-H[o]),Math.abs(f-H[o+1]));if(O.cap<-1e8)fallen++;else if(O.cap<1e8)jum++;if(d>0.6||(O.cap<-1e8)!==(K[o+2]<-1e8)||(O.cap>1e8)!==(K[o+2]>1e8)||(Math.abs(O.cap)<1e8&&Math.abs(O.cap-K[o+2])>0.6)){off++;return;}worst=Math.max(worst,d);slope=Math.max(slope,Math.abs(O.kx-K[o]),Math.abs(O.kz-K[o+1]));});
    ok(out.e===0&&hash===0,N+' columns\' own draws the same to the bit ('+hash+' not)');
    ok(dw<0.5&&edge<=0.01*N&&sel===0,'the layers\' warp within '+dw.toFixed(3)+' m; '+edge+' points fall in the next flow ('+(100*edge/N).toFixed(2)+'%), the same flows pooled ('+sel+' not)');
    ok(pond<=0.01*N&&n>400,'how deep each pooled within half a metre ('+pond+' not)');
    ok(cols>300&&jum>100&&fallen>60&&slope<0.01,jum+' of them bear the jumble and '+fallen+' are broken rock at a foot, in both, their tops sloping the same within '+slope.toFixed(4));
    ok(cols>300&&none+off<=0.01*n,cols+' of '+n+' points in a flow bear a column in both: tops and feet within '+worst.toFixed(2)+' m, '+(none+off)+' on a step\'s edge fell the other way');
  }catch(e){ok(false,'threw: '+String(e).slice(0,600));}finally{await browser.close();}
  log(fails?'pillars_page: '+fails+' FAILED':'pillars_page: all ok');process.exit(fails?1:0);})();
