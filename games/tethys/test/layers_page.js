// test/layers_page.js — the noise a wall's layers wander by has no edge (v11.397; scene.js ROCK_L_PARS `rkN`): the shader's own code run in headless Chromium on a WebGL2 canvas of its
// own, at 2,048 pairs of points 2 mm of a cell apart, one each side of the lines where the cells' numbers come round from 4,096 to 0 and of ordinary cells' lines. To v11.396 the far
// corners of a cell did not come round with the near ones, so on six lines across the world (x = 0 and z = 0 among them) every layer on a wall stepped up or down, by up to 29 m on
// m168. Not in --test (a browser); in the smoke tests (test/browsers.js). The game itself is not booted.
'use strict';
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),{playwright}=require('./benchpage.js');
const src=fs.readFileSync(path.join(ROOT,'src','scene.js'),'utf8'),L=src.split('\n').filter(l=>/float rkH\(vec2 p\)|float rkN\(vec2 p\)/.test(l)).map(l=>/'(float rk[HN]\(vec2 p\).*?)\\n'/.exec(l)); // the two lines as they stand in the source
if(L.length!==2||L.some(m=>!m)){console.log('  FAIL scene.js no longer writes rkH and rkN a line each: this test reads them there');process.exit(1);}
const GLSL=L.map(m=>m[1]).join('\n');let fails=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
console.log('layers_page: the walls\' layers, across the lines where their noise comes round');
const N=2048,A=new Float32Array(N*4),e=0.001;{let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let k=0;k<N;k++){const seam=k<N/2,c=seam?(k&4?4096:0):(1+Math.floor(r()*149))*(k&2?-1:1),o=r()*300-150;A.set(k&1?[c-e,o,c+e,o]:[o,c-e,o,c+e],k*4);}} // the first half on the seam, the rest on any cell's line
(async()=>{const browser=await playwright().chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{const page=await browser.newPage();const out=await page.evaluate(({glsl,a,N})=>{const c=document.createElement('canvas'),gl=c.getContext('webgl2');gl.getExtension('EXT_color_buffer_float');
      const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;},p=gl.createProgram();
      gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(vec2(float(gl_VertexID&1)*4.0-1.0,float(gl_VertexID>>1)*4.0-1.0),0.0,1.0);}'));
      gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;uniform highp sampler2D A;out vec4 o;\n'+glsl+'\nvoid main(){vec4 q=texelFetch(A,ivec2(gl_FragCoord.xy),0);o=vec4(rkN(q.xy),rkN(q.zw),0.0,1.0);}'));
      gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));gl.useProgram(p);const S=64,tex=d=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,S,N/S,0,gl.RGBA,gl.FLOAT,d);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);return t;};
      const t0=tex(null);gl.bindFramebuffer(gl.FRAMEBUFFER,gl.createFramebuffer());gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t0,0);tex(new Float32Array(a));gl.viewport(0,0,S,N/S);gl.drawArrays(gl.TRIANGLES,0,3);
      const b=new Float32Array(N*4);gl.readPixels(0,0,S,N/S,gl.RGBA,gl.FLOAT,b);return {b:Array.from(b),e:gl.getError()};},{glsl:GLSL,a:Array.from(A),N});
    let seam=0,line=0,lo=1,hi=0;for(let k=0;k<N;k++){const d=Math.abs(out.b[k*4]-out.b[k*4+1]);if(k<N/2)seam=Math.max(seam,d);else line=Math.max(line,d);lo=Math.min(lo,out.b[k*4]);hi=Math.max(hi,out.b[k*4]);}
    ok(out.e===0&&hi-lo>0.8,'the noise runs from '+lo.toFixed(2)+' to '+hi.toFixed(2));
    ok(line<0.01,'across an ordinary cell\'s line it moves by '+line.toFixed(4)+' at most');
    ok(seam<0.01,'across the line where the cells come round, by '+seam.toFixed(4)+' (to v11.396, 0.8 and more)');
  }catch(x){ok(false,'threw: '+String(x).slice(0,400));}finally{await browser.close();}
  console.log(fails?'layers_page: '+fails+' FAILED':'layers_page: all ok');process.exit(fails?1:0);})();
