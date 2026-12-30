// test/seahue.js — one water from both sides (v11.NNN, WATER.md Part 8). Under the water the sea is the veil (scene.js fogVeil: the water map's colour × the plankton's tint);
// from the air it is that veil, darkened downward (UPWELL), under the surface's own body (atmosphere.js SURF_BODY, a fifth of the pixel) and the sky it mirrors. The body was one
// teal everywhere, so over a green bloom the same water was another colour from above (the person, 30 Dec 2026). Here, from the game's own fields at the person's spot, in the
// first bay and over the open sea: the water's hue from above, before the sky, is its hue from below; without the tint it is not; the open sea is as it was. And the shaders, near
// and far, do it: the lines are read out of them as they are built. What it cannot say is how the sea looks. In --test (build.js SIDE).
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
const js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n')+
  '\nglobal.__K={sample,waterColor,wopenAt,plankTexel,bloomC,bloomTint,smax,VEIL_K,FLOOR_FREE,FLOOR_H,UPWELL,SURF_BODY,SURF_MAT,HZ_SEA_MAT,THREE};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-seahue-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const K=global.__K;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
const hsv=c=>{const M=Math.max(...c),m=Math.min(...c),d=M-m,h=d?60*(M===c[0]?((c[1]-c[2])/d)%6:M===c[1]?(c[2]-c[0])/d+2:(c[0]-c[1])/d+4):0;return {h:(h+360)%360,s:M?d/M:0,v:M};};
const mul=(a,b)=>a.map((v,i)=>v*b[i]),mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t);
// the water at the surface over a place: the veil from below, the plankton's tint, and the sea from above before the sky, looking `dn` down (the ray's −y)
const hex=c=>[c>>16&255,c>>8&255,c&255].map(v=>v/255),ALB=hex(0x123a4c),EMI=hex(0x081820); // SURF_MAT's own colour and emissive (held against the far sea's below)
function water(x,z,dn,tinted){const s=K.sample(x,z),fd=-s.h,t=K.plankTexel(x,z,s,[0,0,0]),C=K.bloomC(t,fd,1,[0,0,0]);
  const w=mix(K.wopenAt(1),K.waterColor(s),Math.exp(-K.smax(-1+fd-K.FLOOR_FREE,0,K.VEIL_K.floor)/K.FLOOR_H)),veil=K.bloomTint(w,C),M=K.bloomTint([1,1,1],K.bloomC(t,fd,0,[0,0,0]));
  const col=mul(veil,mix([1,1,1],mul(K.UPWELL,M),dn)),body=mul(ALB.map((v,i)=>v*1.2+EMI[i]),tinted?M:[1,1,1]); // the body under a noon's light on it: the key and the sky's fill come to about 1.2
  return {veil,M,body,sea:mix(col,body,K.SURF_BODY),crop:C[0]+C[1]};}
const gap=(a,b)=>{const d=Math.abs(hsv(a).h-hsv(b).h);return Math.min(d,360-d);};
for(const [name,x,z,was] of [['the person\'s spot, a kelp bed in a bloom',-14915,21775,12],['the first bay',-18720,9560,8]]){
  const now=water(x,z,0.12,true),old=water(x,z,0.12,false),a=hsv(now.veil),b=hsv(now.sea),c=hsv(old.sea);
  ok(gap(now.sea,now.veil)<6,name+' ('+now.crop.toFixed(1)+' mg/m³): from below hue '+a.h.toFixed(0)+'°, from above before the sky '+b.h.toFixed(0)+'°');
  ok(gap(old.sea,old.veil)>was,'  with the body one teal everywhere (to v11.455) it was '+c.h.toFixed(0)+'°, '+gap(old.sea,old.veil).toFixed(0)+'° off');
  ok(Math.abs(b.v-c.v)<0.03,'  no brighter or darker for it ('+b.v.toFixed(2)+', '+c.v.toFixed(2)+')');}
{const now=water(14300,9100,0.12,true),old=water(14300,9100,0.12,false),d=Math.max(...now.sea.map((v,i)=>Math.abs(v-old.sea[i])))*255;
  ok(d<2,'the open sea ('+now.crop.toFixed(2)+' mg/m³) is as it was: '+d.toFixed(1)+' of 255 at the most');}
// the shaders: the surface's own fragment as it is built, and the far sea's
{const sh={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <normal_fragment_begin>\n#include <emissivemap_fragment>\n#include <fog_fragment>'};K.SURF_MAT.onBeforeCompile(sh);
  const f=sh.fragmentShader,top=f.slice(f.indexOf('else if(gl_FrontFacing){')),i=top.indexOf('vec3 cM=cropT(vWp);diffuseColor.rgb*=cM;totalEmissiveRadiance*=cM;'),j=top.indexOf('diffuseColor.rgb=diffuseColor.rgb*uBody*');
  ok(i>0&&j>i,'the surface tints its body, its light and its glow alike, before the sky is laid over it');
  const h=K.HZ_SEA_MAT.fragmentShader,vec=c=>'vec3('+c.map(v=>v.toFixed(6)).join(',')+')';
  ok(h.includes('vec3 cM=cropT(p);')&&h.includes(vec(ALB)+'*cM*uBody*')&&h.includes(vec(EMI)+'*cM*uWin*uBody*'),'the far sea the same, on the same two colours');}
log(fails?'seahue: FAILED':'seahue: ok');process.exit(fails?1:0);
