// test/flatlib.js — the ifs Direct3D runs both ways (v11.361): a fragment shader read as ANGLE reads it before writing it out as HLSL for
// Chrome and Edge on Windows. ANGLE's OutputHLSL (src/compiler/translator/hlsl/OutputHLSL.cpp, visitIfElse) writes `[flatten]` before every
// `if` whose arms hold a loop with a gradient in it — texture/texture2D/textureCube/…Proj/…Offset (an implicit level of detail) or
// dFdx/dFdy/fwidth — in the loop's own code or in any function it calls (ASTMetadataHLSL.cpp, mIfsContainingGradientLoop; an if holding such an
// if is flattened too), and the D3D11 renderer compiles with ANGLE_ENABLE_LOOP_FLATTEN (Renderer11.cpp), so `[flatten]` is on. A flattened if runs
// both arms for every pixel and keeps one. textureLod is no gradient. Used by test/flatten.js (the game's shaders) and test/flatten_unit.js.
//   preprocess(src)   the shader's text with its #if/#ifdef/#define handled and comments gone (what ANGLE parses)
//   flattened(src)    [{fn, cond, then, else, heavy, line}] the ifs ANGLE flattens: fn the function they are in, cond their condition, then/else
//                     each arm's size in tokens, heavy the arm(s) holding the gradient loop ('then', 'else' or 'both'), line the if's text, short
'use strict';
const GRAD=new Set(['texture2D','texture2DProj','textureCube','dFdx','dFdy','fwidth','texture','textureProj','textureOffset','textureProjOffset']);
function stripComments(s){return s.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/\/\/[^\n]*/g,'');}
// the preprocessor, as much of it as three.js's shaders and the game's use: #define (object-like and function-like, the latter kept as a name only),
// #undef, #if/#ifdef/#ifndef/#elif/#else/#endif with defined(), numbers, ! && || and comparisons; object-like macros expanded in the code
function preprocess(src){const defs=new Map(),out=[],stack=[];let on=true;
  const lines=stripComments(src).split('\n');
  const val=e=>{e=e.replace(/defined\s*\(\s*(\w+)\s*\)|defined\s+(\w+)/g,(m,a,b)=>defs.has(a||b)?'1':'0').replace(/\b[A-Za-z_]\w*\b/g,n=>{const v=defs.get(n);return v!==undefined&&/^\s*-?[\d.]+\s*$/.test(v)?v:'0';});
    if(!/^[\d\s.()!&|<>=+\-*/%]*$/.test(e))throw new Error('#if: cannot read '+e);return !!Function('return ('+e+');')();};
  for(const l of lines){const m=/^\s*#\s*(\w+)\s*(.*)$/.exec(l);
    if(!m){if(on)out.push(l);else out.push('');continue;}
    const d=m[1],a=m[2].trim();
    if(d==='ifdef'||d==='ifndef'||d==='if'){const t=d==='ifdef'?defs.has(a.split(/\s/)[0]):d==='ifndef'?!defs.has(a.split(/\s/)[0]):val(a);stack.push({par:on,took:t,on:on&&t});on=on&&t;out.push('');continue;}
    if(d==='elif'){const s=stack[stack.length-1];const t=!s.took&&val(a);s.on=s.par&&t;s.took=s.took||t;on=s.on;out.push('');continue;}
    if(d==='else'){const s=stack[stack.length-1];s.on=s.par&&!s.took;s.took=true;on=s.on;out.push('');continue;}
    if(d==='endif'){const s=stack.pop();on=s.par;out.push('');continue;}
    if(!on){out.push('');continue;}
    if(d==='define'){const mm=/^(\w+)(\([^)]*\))?\s*(.*)$/.exec(a);if(mm)defs.set(mm[1],mm[2]?null:mm[3]);out.push('');continue;}
    if(d==='undef'){defs.delete(a);out.push('');continue;}
    out.push('');} // #version, #extension, #pragma, #error: nothing for this
  let code=out.join('\n');
  for(let k=0;k<4;k++){let moved=false;code=code.replace(/\b[A-Za-z_]\w*\b/g,n=>{const v=defs.get(n);if(typeof v==='string'&&v!==''&&v!==n&&!/^\s*-?[\d.]+\s*$/.test(v)){moved=true;return v;}return n;});if(!moved)break;}
  return code;}
function tokens(code){const re=/[A-Za-z_]\w*|\d+\.?\d*(?:[eE][+-]?\d+)?[uUfF]?|\.\d+(?:[eE][+-]?\d+)?|\+\+|--|&&|\|\||[<>=!]=|[-+*/%]=|\S/g,t=[];let m;while((m=re.exec(code)))t.push(m[0]);return t;}
function match(t,i,o,c){let d=0;for(let j=i;j<t.length;j++){if(t[j]===o)d++;else if(t[j]===c){d--;if(d===0)return j;}}throw new Error('unbalanced '+o+' at '+i);}
// a statement from token i: {end (its last token), ifs, loops} — the ifs and the loops in it, each {a, b} its tokens' range
function stmt(t,i,acc){const k=t[i];
  if(k==='{'){const e=match(t,i,'{','}');let j=i+1;while(j<e)j=stmt(t,j,acc)+1;return e;}
  if(k==='if'){const pc=match(t,i+1,'(',')');const te=stmt(t,pc+1,acc);let ee=-1,end=te;if(t[te+1]==='else'){ee=stmt(t,te+2,acc);end=ee;}
    acc.ifs.push({a:i,c0:i+2,c1:pc,t0:pc+1,t1:te,e0:ee<0?-1:te+2,e1:ee,b:end});return end;}
  if(k==='for'||k==='while'){const pc=match(t,i+1,'(',')');const e=stmt(t,pc+1,acc);acc.loops.push({a:i,b:e});return e;}
  if(k==='do'){const e=stmt(t,i+1,acc);const pc=match(t,e+2,'(',')');acc.loops.push({a:i,b:pc+1});return pc+1;}
  if(k==='switch'){const pc=match(t,i+1,'(',')');const e=match(t,pc+1,'{','}');let j=pc+2;while(j<e){if(t[j]==='case'||t[j]==='default'){while(t[j]!==':')j++;j++;continue;}j=stmt(t,j,acc)+1;}return e;}
  let d=0;for(let j=i;j<t.length;j++){if(t[j]==='('||t[j]==='[')d++;else if(t[j]===')'||t[j]===']')d--;else if(t[j]===';'&&d===0)return j;}return t.length-1;}
const KW=new Set(['if','for','while','do','switch','return','else']);
function functions(t){const F=new Map();let d=0;
  for(let i=0;i<t.length;i++){if(t[i]==='{'){d++;continue;}if(t[i]==='}'){d--;continue;}
    if(d===0&&/^[A-Za-z_]/.test(t[i])&&t[i+1]==='('&&i>0&&/^[A-Za-z_]\w*$/.test(t[i-1])&&!KW.has(t[i])){const pc=match(t,i+1,'(',')');if(t[pc+1]==='{'){const e=match(t,pc+1,'{','}');const acc={ifs:[],loops:[]};let j=pc+2;while(j<e)j=stmt(t,j,acc)+1;
      F.set(t[i],{name:t[i],a:pc+2,b:e,ifs:acc.ifs,loops:acc.loops,grad:false,gl:false});i=e;}}}
  return F;}
function calls(t,a,b,F){const s=new Set();for(let i=a;i<=b;i++)if(t[i+1]==='('&&F.has(t[i])&&t[i-1]!=='.')s.add(t[i]);return s;}
function gradIn(t,a,b,F){for(let i=a;i<=b;i++)if(t[i+1]==='('&&(GRAD.has(t[i])||(F.has(t[i])&&F.get(t[i]).grad)))return true;return false;}
function gradLoopIn(t,a,b,F,fn){for(const L of fn.loops)if(L.a>=a&&L.b<=b&&gradIn(t,L.a,L.b,F))return true;for(const c of calls(t,a,b,F))if(F.get(c).gl)return true;return false;}
function flattened(src){const code=preprocess(src),t=tokens(code),F=functions(t),fs=[...F.values()];
  for(let k=0;k<fs.length+1;k++){let moved=false;for(const f of fs){const g=gradIn(t,f.a,f.b,F);if(g&&!f.grad){f.grad=true;moved=true;}}if(!moved)break;}
  for(let k=0;k<fs.length+1;k++){let moved=false;for(const f of fs){const g=gradLoopIn(t,f.a,f.b,F,f);if(g&&!f.gl){f.gl=true;moved=true;}}if(!moved)break;}
  const out=[];
  for(const f of fs)for(const I of f.ifs){const ht=gradLoopIn(t,I.t0,I.t1,F,f),he=I.e0>=0&&gradLoopIn(t,I.e0,I.e1,F,f);if(!ht&&!he)continue;
    const txt=t.slice(I.a,Math.min(I.b+1,I.a+40)).join(' ');
    out.push({fn:f.name,cond:t.slice(I.c0,I.c1).join(''),then:I.t1-I.t0+1,else:I.e0<0?0:I.e1-I.e0+1,heavy:ht&&he?'both':ht?'then':'else',line:txt.length>200?txt.slice(0,200)+'…':txt});}
  return out;}
module.exports={preprocess,tokens,flattened,GRAD};
