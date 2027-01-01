// A small reader of GLSL for the tests (v11.491): enough of the language to run a shader's own text on numbers, so that a sum the physics and the shaders both have can be held to one answer without a GPU.
// run(text, uniforms, textures) gives {call(name, ...args), get(name)}: floats are numbers, vectors arrays; a texture is a function (u, v) => [r, g, b, a]. No loops, no matrices, no arrays: what needs them is not for this.
let R=x=>x; // run.single(true): the sums in single floats, and a sine by the fraction of a turn in one, as a card has them: of an argument in the tens of millions that fraction has four values, and a hash made of it is no hash
const isV=Array.isArray,map2=(a,b,f)=>isV(a)?isV(b)?a.map((x,i)=>f(x,b[i])):a.map(x=>f(x,b)):isV(b)?b.map(x=>f(a,x)):f(a,b),map1=(a,f)=>isV(a)?a.map(f):f(a),map3=(a,b,c,f)=>isV(a)||isV(b)||isV(c)?(isV(a)?a:isV(b)?b:c).map((_,i)=>f(isV(a)?a[i]:a,isV(b)?b[i]:b,isV(c)?c[i]:c)):f(a,b,c);
const len=a=>isV(a)?Math.hypot(...a):Math.abs(a),clp=(x,a,b)=>Math.min(Math.max(x,a),b),TY={float:1,int:1,bool:1,vec2:2,vec3:3,vec4:4},SW={x:0,y:1,z:2,w:3,r:0,g:1,b:2,a:3};
const FN={sin:a=>map1(a,x=>{if(R(0.1)===0.1)return Math.sin(x);const q=R(x*0.15915494309);return R(Math.sin(2*Math.PI*(q-Math.floor(q))));}),cos:a=>map1(a,Math.cos),exp:a=>map1(a,Math.exp),log:a=>map1(a,Math.log),sqrt:a=>map1(a,Math.sqrt),abs:a=>map1(a,Math.abs),floor:a=>map1(a,Math.floor),mod:(a,b)=>map2(a,b,(x,y)=>x-y*Math.floor(x/y)),fract:a=>map1(a,x=>R(x-Math.floor(x))),sign:a=>map1(a,Math.sign),pow:(a,b)=>map2(a,b,Math.pow),min:(a,b)=>map2(a,b,Math.min),max:(a,b)=>map2(a,b,Math.max),
  mix:(a,b,k)=>map3(a,b,k,(x,y,t)=>x*(1-t)+y*t),clamp:(a,b,c)=>map3(a,b,c,clp),step:(a,b)=>map2(a,b,(e,x)=>x<e?0:1),smoothstep:(a,b,x)=>map3(a,b,x,(p,q,v)=>{const k=clp((v-p)/(q-p),0,1);return k*k*(3-2*k);}),length:len,dot:(a,b)=>isV(a)?a.reduce((s,x,i)=>R(s+R(x*b[i])),0):R(a*b),fwidth:a=>map1(a,()=>0),atan:(a,b)=>b===undefined?map1(a,Math.atan):map2(a,b,Math.atan2),texture2D:(T,u)=>T(u[0],u[1]),textureLod:(T,u)=>T(u[0],u[1])};
for(const n of ['vec2','vec3','vec4'])FN[n]=(...a)=>{const f=a.flat();return f.length===1?new Array(TY[n]).fill(f[0]):f.slice(0,TY[n]);};
function run(text,U,X){
  const src=text.replace(/#ifndef (\w+)\n#define \1\n([\s\S]*?)#endif/g,(m,n,b)=>{const k='/*'+n+'*/';if(run.seen.has(n))return '';run.seen.add(n);return b;}).replace(/\/\*[\s\S]*?\*\//g,'').replace(/^#.*$/gm,''),T=src.match(/[A-Za-z_]\w*|\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+|&&|\|\||[-+*/<>=!]=|[-+*/<>=!?:;,.(){}[\]]/g);let p=0;
  const at=s=>T[p]===s,eat=s=>{if(T[p]!==s)throw Error('glsl: '+s+' wanted at '+T.slice(p-6,p+6).join(' '));p++;},F={},G=Object.create(null);
  const prim=()=>{const k=T[p++];let e;if(k==='('){const a=expr();eat(')');e=a;}else if(/^[\d.]/.test(k)){const v=+k;e=()=>v;}else if(k==='true'||k==='false'){const v=k==='true';e=()=>v;}
    else if(at('(')){p++;const A=[];while(!at(')')){A.push(expr());if(at(','))p++;}p++;e=S=>{const a=A.map(f=>f(S));return F[k]?call(k,a):FN[k](...a);};if(!FN[k]&&!F[k])e.name_=k;}
    else e=S=>{for(let s=S;s;s=s.up)if(k in s.v)return s.v[k];if(k in G)return G[k];if(X&&k in X)return X[k];if(k in U)return U[k];throw Error('glsl: no '+k);};
    if(/^[A-Za-z_]/.test(k))e.id=k;while(at('.')){p++;const q=T[p++],a=e,ix=[...q].map(c=>SW[c]);const n=ix.length===1?S=>a(S)[ix[0]]:S=>{const v=a(S);return ix.map(i=>v[i]);};n.of=a.id;n.ix=ix;e=n;}return e;};
  const un=()=>{if(at('-')){p++;const a=un();return S=>map1(a(S),x=>-x);}if(at('!')){p++;const a=un();return S=>!a(S);}if(at('+'))p++;return prim();};
  const bin=(next,ops)=>()=>{let a=next();while(ops[T[p]]){const f=ops[T[p++]],l=a,r=next();a=f.lazy?S=>f(l,r,S):S=>f(l(S),r(S));}return a;};
  const and=(a,b,S)=>a(S)&&b(S),or=(a,b,S)=>a(S)||b(S);and.lazy=or.lazy=true;
  const mul=bin(un,{'*':(a,b)=>map2(a,b,(x,y)=>R(x*y)),'/':(a,b)=>map2(a,b,(x,y)=>x/y)}),add=bin(mul,{'+':(a,b)=>map2(a,b,(x,y)=>R(x+y)),'-':(a,b)=>map2(a,b,(x,y)=>R(x-y))}),rel=bin(add,{'<':(a,b)=>a<b,'>':(a,b)=>a>b,'<=':(a,b)=>a<=b,'>=':(a,b)=>a>=b}),eq=bin(rel,{'==':(a,b)=>String(a)===String(b),'!=':(a,b)=>String(a)!==String(b)}),lor=bin(bin(eq,{'&&':and}),{'||':or});
  const expr=()=>{const c=lor();if(!at('?'))return c;p++;const a=expr();eat(':');const b=expr();return S=>c(S)?a(S):b(S);};
  const put=(S,k,v)=>{for(let s=S;s;s=s.up)if(k in s.v){s.v[k]=v;return;}if(k in G){G[k]=v;return;}throw Error('glsl: no '+k);},read=(S,k)=>{for(let s=S;s;s=s.up)if(k in s.v)return s.v[k];return G[k];};
  const decl=()=>{const n=T[p++],L=[];for(;;){const k=T[p++];let e=null;if(at('=')){p++;e=expr();}L.push([k,e]);if(at(',')){p++;continue;}eat(';');break;}return S=>{for(const [k,e] of L){const v=e?e(S):TY[n]===1?0:new Array(TY[n]).fill(0);S.v[k]=isV(v)?v.slice():v;}};};
  const stmt=()=>{if(at('{')){p++;const L=[];while(!at('}'))L.push(stmt());p++;return S=>{const s={v:Object.create(null),up:S};for(const f of L){const r=f(s);if(r)return r;}};}
    if(at('if')){p++;eat('(');const c=expr();eat(')');const a=stmt();let b=null;if(at('else')){p++;b=stmt();}return S=>c(S)?a(S):b?b(S):undefined;}
    if(at('return')){p++;if(at(';')){p++;return ()=>({v:undefined});}const e=expr();eat(';');return S=>({v:e(S)});}
    if(TY[T[p]]&&/^[A-Za-z_]/.test(T[p+1]))return decl();
    const l=prim();if(at(';')){p++;return S=>{l(S);};}const o=T[p++],e=expr();eat(';');const f=o==='='?(a,b)=>b:o==='+='?(a,b)=>map2(a,b,(x,y)=>x+y):o==='-='?(a,b)=>map2(a,b,(x,y)=>x-y):o==='*='?(a,b)=>map2(a,b,(x,y)=>x*y):null;if(!f)throw Error('glsl: '+o);
    return S=>{const v=e(S);if(l.ix){const a=read(S,l.of);l.ix.forEach((i,n)=>{a[i]=f(a[i],isV(v)?v[n]:v);});}else{const r=f(read(S,l.id),v);put(S,l.id,isV(r)?r.slice():r);}};};
  const call=(k,a)=>{const q=F[k],s={v:Object.create(null),up:null};q.a.forEach((n,i)=>{s.v[n]=isV(a[i])?a[i].slice():a[i];});const r=q.b(s);return r&&r.v;};
  while(p<T.length){if(at(';')){p++;continue;}if(at('uniform')||at('varying')||at('attribute')){p++;while(!at(';')){const k=T[p++];if(TY[k]||k==='highp'||k==='lowp'||k.startsWith('sampler')||k===',')continue;G[k]=X&&k in X?X[k]:U[k];}p++;continue;}
    if(at('const'))p++;if(T[p+2]==='('){const k=T[p+1];p+=3;const A=[];while(!at(')')){if(at(',')||at('in')){p++;continue;}p++;A.push(T[p++]);}p++;F[k]={a:A,b:null};F[k].b=stmt();}else{const d=decl();d({v:G,up:null});}}
  return {call:(k,...a)=>call(k,a),get:k=>G[k],set:(k,v)=>{G[k]=v;}};}
run.seen=new Set();
module.exports={run:(t,U,X)=>{run.seen=new Set();return run(t,U,X);},single:on=>{R=on?Math.fround:x=>x;}};
