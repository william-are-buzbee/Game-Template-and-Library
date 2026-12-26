#!/usr/bin/env node
// test/flatten.js — the ifs Windows runs both ways (v11.361): every fragment shader the game compiles, read as ANGLE reads it for Direct3D (test/flatlib.js).
// Chrome and Edge on Windows draw WebGL through ANGLE's Direct3D 11 back end, which flattens an `if` that holds a loop with a gradient in it (a texture read
// with an implicit level of detail, or a derivative): both arms run for every pixel. The person's machines are both Windows; the bench's software GPU
// takes the branch, so no time here shows it (v11.361: the dome carried the cloud march in an arm it never took, and on the 4060 its one draw was 22 ms
// of 38 under water, a twentieth of the frame in test/fill.js). So this finds them by reading the code: the game booted in headless Chromium on both
// tiers, stood at the coast, every fragment shader's source kept as it reached the GPU, and each flattened if listed with
// the function it is in, its condition, its arms' sizes and which arm holds the loop.
//   node test/flatten.js             the list, both tiers (an if in many programs once, with their count)
// And every program links (v11.397): a shader that does not compile is no page error, only a mesh that is not there: v11.397's first low tier had no ground, and every other test passed.
//   node test/flatten.js --check     fails when an if is flattened that test/flatten.json does not list (the known ones, each with why it is fine)
//   node test/flatten.js --update    writes test/flatten.json from what is found
// Env: BASE=<dir> (another tree's sources, as test/fill.js takes them), TIERS (high,low), ONLY (places: test/benchpage.js PLACES; coast — the boot's warm-up compiles every program, so one place a tier reads them all: the forest
// and the peak added none on v11.361). Not in --test (a browser); in the smoke tests (test/browsers.js).
'use strict';
const fs=require('fs'),path=require('path');
const {here,playwright,open,PLACES,bootThrough}=require('./benchpage.js');
const {flattened}=require('./flatlib.js');
const ROOT=process.env.BASE?path.resolve(process.env.BASE):here;
const JSON_F=path.join(__dirname,'flatten.json');
const TIERS=(process.env.TIERS||'high,low').split(','),ONLY=(process.env.ONLY||'coast').split(',').filter(k=>k in PLACES);
function keep(){ // in the page, before any script: every fragment shader's source as handed to the GPU
  const K=window.__frag=new Set();for(const P of [window.WebGL2RenderingContext,window.WebGLRenderingContext]){if(!P)continue;const cs=P.prototype.createShader,ss=P.prototype.shaderSource,T=new WeakMap();
    P.prototype.createShader=function(type){const s=cs.call(this,type);if(s)T.set(s,type);return s;};
    P.prototype.shaderSource=function(s,src){if(T.get(s)===this.FRAGMENT_SHADER)K.add(src);return ss.call(this,s,src);};}}
function stand(a){ // as test/gpu.js stands: the streaming run with the render left out, then frames drawn — 90 frames drawn while the cells
  // streamed ran 75 s a tier here and past CI's 450 s on its four cores; the warm-up has compiled every program by then, and what the place adds is in the drawn frames
  let gens=0;for(const n of ['genChunk','genRegion']){const f=window[n];if(typeof f==='function')window[n]=function(){gens++;return f.apply(this,arguments);};}
  window.__step(3);const rf=window.renderFrame;window.renderFrame=function(){};choose(0,V3(a.x,a.y,a.z),a.yaw,0);
  if(a.hold){const st=window.__step;window.__step=n=>{for(let i=0;i<n;i++){player.pos.y=a.y;player.vel.y=0;st(1);}};}
  let k=0,quiet=0;for(;k<600&&quiet<20;k++){const n=gens;window.__step(1);quiet=gens===n?quiet+1:0;}
  window.renderFrame=rf;window.__step(8);
  const gl=renderer.getContext();window.__unlinked=renderer.info.programs.filter(p=>!gl.getProgramParameter(p.program,gl.LINK_STATUS)).map(p=>p.name+': '+gl.getAttachedShaders(p.program).map(s=>gl.getShaderInfoLog(s)).join(' ').trim().slice(0,300)); // v11.397: a shader that does not compile is no page error, its mesh is only not there: the low tier's whole ground, once
  return window.__frag.size;}
const nameOf=src=>{const m=/#define SHADER_NAME (.*)/.exec(src);return m?m[1].trim():'';};
const SEEN=new Set(),DEAD=[]; // DEAD (v11.397): programs that did not link
async function tier(pw,t){const found=new Map();process.env.TIER=t;
  for(const p of ONLY){const P=await open(pw,ROOT,{width:800,height:450,init:[keep]});
    try{await bootThrough(P.page);await P.page.evaluate(stand,PLACES[p]);const un=await P.page.evaluate(()=>window.__unlinked);if(un.length){DEAD.push(...un.map(u=>t+' at '+p+', '+u));}const srcs=await P.page.evaluate(()=>[...window.__frag]);const nw=srcs.filter(x=>!SEEN.has(x));for(const x of srcs)SEEN.add(x);console.log('  '+t+', '+p+': '+srcs.length+' fragment shaders read, '+nw.length+' not seen before');
      for(const s of srcs){let fl;try{fl=flattened(s);}catch(e){throw new Error('could not read a shader ('+nameOf(s)+'): '+e.message);}
        for(const f of fl){const k=f.fn+' | '+f.cond+' | '+f.heavy;const o=found.get(k)||{fn:f.fn,cond:f.cond,heavy:f.heavy,then:f.then,else:f.else,line:f.line,programs:new Set()};
          o.then=Math.max(o.then,f.then);o.else=Math.max(o.else,f.else);o.programs.add(nameOf(s)||String(s.length));found.set(k,o);}}
      if(P.errs.length)console.log('  page errors at '+p+': '+P.errs.slice(0,3).join(' | '));}
    finally{await P.close();}}
  delete process.env.TIER;return found;}
(async()=>{const pw=playwright(),all=new Map();
  for(const t of TIERS){const f=await tier(pw,t);for(const [k,o] of f){const a=all.get(k);if(a){for(const p of o.programs)a.programs.add(p);a.tiers.add(t);}else{o.tiers=new Set([t]);all.set(k,o);}}}
  const rows=[...all.entries()].sort((x,y)=>x[0]<y[0]?-1:1);
  console.log('the ifs ANGLE flattens on Direct3D (both arms run), in the game\'s fragment shaders — '+TIERS.join(' and ')+' tier, at '+ONLY.join(', ')+':');
  for(const [k,o] of rows)console.log('\n  '+o.fn+'(): if('+o.cond+') — the loop in '+o.heavy+'; then '+o.then+' tokens, else '+o.else+'; '+o.programs.size+' program'+(o.programs.size>1?'s':'')+' ('+[...o.programs].slice(0,4).join(', ')+(o.programs.size>4?', …':'')+'), '+[...o.tiers].join('/')+'\n    '+o.line);
  if(!rows.length)console.log('  none');
  console.log(DEAD.length?'\nflatten: '+DEAD.length+' program'+(DEAD.length>1?'s do':' does')+' not link; what it draws is not there:\n  '+DEAD.join('\n  '):'\nevery program links on '+TIERS.join(' and '));if(DEAD.length)process.exitCode=1;
  const known=fs.existsSync(JSON_F)?JSON.parse(fs.readFileSync(JSON_F,'utf8')):{};
  if(process.argv.includes('--update')){const out={};for(const [k] of rows)out[k]=known[k]||'(say why it is fine)';fs.writeFileSync(JSON_F,JSON.stringify(out,null,1)+'\n');console.log('\nwrote '+path.relative(here,JSON_F)+': '+rows.length+' ifs');return;}
  if(process.argv.includes('--check')){const bad=rows.filter(([k])=>!(k in known));
    if(bad.length){console.log('\nflatten: '+bad.length+' if'+(bad.length>1?'s':'')+' flattened that test/flatten.json does not list — on Windows both arms run for every pixel. Move the loop out of the if, read with textureLod, or say why it is fine (--update, then the reason in the file):');for(const [k] of bad)console.log('  '+k);process.exit(1);}
    console.log('\nflatten: ok, every flattened if is a known one ('+rows.length+')');}
})().catch(e=>{console.error(e);process.exit(1);});
