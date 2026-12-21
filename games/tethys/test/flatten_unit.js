// test/flatten_unit.js — test/flatlib.js against shaders whose answer is known (v11.361): which ifs ANGLE's Direct3D back end flattens, read as
// ASTMetadataHLSL.cpp and OutputHLSL.cpp (visitIfElse) decide it. The browser tool (test/flatten.js) runs it over the game's own shaders.
'use strict';
const {flattened,preprocess}=require('./flatlib.js');
let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++;};
const H='#version 300 es\nprecision highp float;\nuniform sampler2D t;uniform float u;out vec4 o;\n';
const conds=s=>flattened(H+s).map(f=>f.cond+':'+f.heavy).sort().join(' ');
// the dome as v11.360 had it: a read of the march's target, else the march itself — the else's loop reads with a gradient, so both run
ok(conds('vec4 m(vec2 q){vec4 a=vec4(0);for(int i=0;i<8;i++){a+=texture(t,q*float(i));if(a.a>0.9)break;}return a;}\nvoid main(){if(u>0.5){o=texture(t,vec2(0));}else{o=m(vec2(1));}}')==='u>0.5:else','an if whose else calls a function with a gradient loop is flattened (v11.360\'s dome)');
ok(conds('vec4 m(vec2 q){vec4 a=vec4(0);for(int i=0;i<8;i++){a+=textureLod(t,q*float(i),0.0);if(a.a>0.9)break;}return a;}\nvoid main(){if(u>0.5){o=texture(t,vec2(0));}else{o=m(vec2(1));}}')==='','the same with textureLod is not: no gradient');
ok(conds('void main(){o=vec4(0);if(u>0.5){o=texture(t,vec2(0));}}')==='','a gradient in an if without a loop is not');
ok(conds('void main(){o=vec4(0);for(int i=0;i<4;i++){if(u>float(i))o+=texture(t,vec2(float(i)));}}')==='','an if inside a gradient loop is not (the loop is not inside it)');
ok(conds('void main(){o=vec4(0);if(u>0.5){for(int i=0;i<2;i++)o+=dFdx(o);}}')==='u>0.5:then','a derivative counts as a gradient');
ok(conds('void main(){o=vec4(0);if(u>0.5){if(u>0.7){for(int i=0;i<2;i++)o+=texture(t,vec2(0));}}}')==='u>0.5:then u>0.7:then','an if holding a flattened if is flattened');
ok(conds('#define LOD\nvoid main(){o=vec4(0);if(u>0.5){for(int i=0;i<2;i++)\n#ifdef LOD\no+=textureLod(t,vec2(0),0.0);\n#else\no+=texture(t,vec2(0));\n#endif\n}}')==='','the preprocessor: the #ifdef\'s arm is the one read');
ok(conds('#define TX texture2D\nvoid main(){o=vec4(0);if(u>0.5){for(int i=0;i<2;i++)o+=TX(t,vec2(0));}}')==='u>0.5:then','an object-like macro is expanded (three.js #defines texture2D as texture)');
ok(conds('void main(){o=vec4(0);if(u>0.5){o=vec4(1);}else if(u>0.2){for(int i=0;i<2;i++)o+=texture(t,vec2(0));}}')==='u>0.2:then u>0.5:else','else if: the outer if flattened for the inner one');
ok(preprocess('#if defined( A ) && ( B > 0 )\nx\n#elif 1\ny\n#endif\n').trim()==='y','#if with defined() and #elif');
if(bad){console.log('flatten_unit: '+bad+' FAILED');process.exit(1);}
console.log('flatten_unit: ok');
