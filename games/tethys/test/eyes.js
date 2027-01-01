// test/eyes.js — one eye for every animal (v11.480; parts.js `eye`, creatures_spec.js `eyesIn`). The person, 31 December 2026: "Yes that works because black
// makes more sense evolutionarily and makes them less immediately empathetic", and before: "Animal eyes should not have white sclera". Every species is built
// as the game builds it (the second build, off the tape), and so are its individuals' proportions, its young, the blanks, the presets of v11.308 and children
// with their numbers moved; its eyes are looked at as triangles, by their colour:
//   1. it has as many as its parts say (a drifter none), and they are black;
//   2. nothing round an eye is paler than the skin it is set in: no white, no iris, no ring;
//   3. none is over 30 cm across, on the largest individual of its kind either;
//   4. it is in the skin: a lens stands out of it by no more than PROUD of its own radius (a stalk's end is let off), and no plate or body lies over it;
//   5. every eye off the middle line has its mirror, but those its spec puts where they are one by one (4, the plate, and 2 not asked of the children: a number moved by a quarter can put a collar under the shell; nor 5 of their stalks, which the seat brings to a lopsided bean one by one);
//   6. for its length, a hunter in the dim has larger chief eyes than a grazer or a filterer (the arrow is let off by name, with why, at the check);
//   7. one maker: nothing but eye() and stalkEye() reads the coat's eye.
//   node test/eyes.js          ONLY=eel,ridge node test/eyes.js          V=1: every body's eyes
const fs=require('fs'),path=require('path'),J=require('./joints.js'),X=J.load(),ROOT=process.env.JROOT||path.join(__dirname,'..');
const MAX=0.30,BLACK=0.05,PROUD=0.5,ONLY=process.env.ONLY?process.env.ONLY.split(','):null,V=!!process.env.V,bad=[];let bodies=0,eyes=0;
const luma=c=>0.2126*c[0]+0.7152*c[1]+0.0722*c[2],kmax=id=>{const v=X.varKind(id);return v?Math.max(1,v.row.size[1]*(1+v.range)):1;},sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// how many eyes a spec asks for
function asked(sp){let n=0;for(const p of sp.parts){const c=Math.round(p.n||0);if(p.kind==='head')n+=c>3?5:3;if(p.kind!=='eyes')continue;n+=p.style==='collar'||p.style==='front'?c:p.style==='side'?2*Math.max(1,c):p.style==='cluster'?(c>3?5:3):p.style==='ring'?(p.at?p.at.length:p.pred?8:6):p.style==='stalks'?2*Math.max(1,c):p.style==='crown'?3:p.style==='valve'?(sp.parts.some(q=>q.kind==='valves')?4:0):p.style==='rows'?Math.max(1,c)*Math.max(1,Math.round(p.rows)):Math.max(2,c);}return n;}
// of eyes a spec places one by one (v11.NNN: the ring's `at`, the eel's), how many it gives no mirror itself: the person's pick of 1 January 2027 has a level pair and six small ones, none of which is another's mirror
function lone(sp){let n=0;for(const p of sp.parts)if(p.kind==='eyes'&&p.at)for(const e of p.at)if(Math.abs(Math.sin(e[0]/57.2958))>0.02&&!p.at.some(q=>q!==e&&Math.abs(q[0]+e[0])<1&&Math.abs(q[1]-e[1])<0.01&&Math.abs(q[2]-e[2])<0.002))n++;return n;}
// a body's triangles in metres, its arms left out, and the pieces of those that share corners
function pieces(b,k){const s=b.g.scale.x*k,arms=new Set((b.rigs||[]).filter(r=>r.mesh!==b.body).map(r=>r.mesh)),out=[];for(const r of b.rigs||[])X.rigRest(r);
  for(const {o,e} of J.meshes(b.g)){if(arms.has(o))continue;const a=o.geometry.attributes.position.array,c=o.geometry.attributes.color&&o.geometry.attributes.color.array,n=a.length/9,par=new Int32Array(n),at=new Map(),f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;},T=[];
    for(let i=0;i<n;i++)par[i]=i;
    for(let i=0;i<n;i++){const q=[];for(let j=i*9;j<i*9+9;j+=3){const x=a[j],y=a[j+1],z=a[j+2],key=Math.round(x*1e5)+','+Math.round(y*1e5)+','+Math.round(z*1e5),h=at.get(key);if(h===undefined)at.set(key,i);else par[f(i)]=f(h);q.push([0,1,2].map(m=>(e[m]*x+e[4+m]*y+e[8+m]*z+e[12+m])*s));}T.push({p:q,c:c?[c[i*9],c[i*9+1],c[i*9+2]]:[1,1,1]});}
    const G=new Map();T.forEach((t,i)=>{const g=f(i);if(!G.has(g))G.set(g,[]);G.get(g).push(t);});for(const g of G.values())out.push(g);}
  return out;}
function hit(o,d,q){const e=sub(q[1],q[0]),f=sub(q[2],q[0]),h=crs(d,f),A=dot(e,h);if(Math.abs(A)<1e-15)return null;const s=sub(o,q[0]),u=dot(s,h)/A;if(u<-1e-5||u>1.00001)return null;const w=crs(s,e),v=dot(d,w)/A;return v<-1e-5||u+v>1.00001?null:{t:dot(f,w)/A,front:A<0};} // front: the face looks along d
function look(name,b,sp,pal,k){bodies++;const eye=pal.eye,P=pieces(b,k),is=t=>eye&&Math.abs(t.c[0]-eye[0])+Math.abs(t.c[1]-eye[1])+Math.abs(t.c[2]-eye[2])<2e-4,E=P.filter(g=>g.some(is)),skin=[].concat(...P.filter(g=>!g.some(is)));let chief=0;const kin=/a child/.test(name),fail=m=>bad.push(name+': '+m);
  const n=asked(sp);if(E.length!==n)fail(E.length+' eyes, '+n+' asked for');if(E.length&&luma(eye)>BLACK)fail('its eyes are not black ('+eye.map(v=>v.toFixed(2)).join()+')');
  for(const g of E){eyes++;const L=g.filter(t=>luma(t.c)<0.1&&(is(t)||t.c[2]>t.c[0])),lip=g.filter(t=>!L.includes(t));let N=[0,0,0];const pts=[].concat(...g.filter(is).map(t=>t.p));for(const t of g.filter(is)){const x=crs(sub(t.p[1],t.p[0]),sub(t.p[2],t.p[0]));for(let m=0;m<3;m++)N[m]+=x[m];}
    const l=Math.hypot(...N)||1,d=N.map(v=>v/l),mid=[0,1,2].map(m=>pts.reduce((s,v)=>s+v[m],0)/pts.length);
    let wide=0,top=-1e9;for(const v of pts){const r=sub(v,mid),a=dot(r,d);wide=Math.max(wide,2*Math.sqrt(Math.max(0,dot(r,r)-a*a)));top=Math.max(top,a);}g.mid=mid;g.wide=wide;chief=Math.max(chief,wide);if(wide>MAX)fail('an eye '+(wide*100).toFixed(0)+' cm across');
    if(!lip.length){g.stalk=true;continue;} // a stalk's end
    let under=-1e9,on=null,over=false;for(const t of skin){if([0,1,2].some(m=>Math.min(t.p[0][m],t.p[1][m],t.p[2][m])>mid[m]+wide*3||Math.max(t.p[0][m],t.p[1][m],t.p[2][m])<mid[m]-wide*3))continue;const h=hit(mid,d,t.p);if(!h||!h.front)continue;if(h.t>top&&h.t<wide*3)over=t;else if(h.t<=top&&h.t>under){under=h.t;on=t;}}
    if(over&&!kin)fail('an eye with the body over it');if(!on){fail('an eye with no skin under it');continue;}if(top-under>PROUD*wide/2&&top-under>0.004)fail('an eye '+((top-under)*100).toFixed(1)+' cm out of the skin, '+(wide*100).toFixed(1)+' across');
    const pale=Math.max(...lip.map(t=>luma(t.c)));if(pale>luma(on.c)*1.3+0.02&&!kin)fail('round an eye it is paler ('+pale.toFixed(2)+') than the skin there ('+luma(on.c).toFixed(2)+')');}
  let odd=lone(sp);for(const g of E)if(!(kin&&g.stalk)&&Math.abs(g.mid[0])>0.02*g.wide&&!E.some(q=>q!==g&&Math.hypot(q.mid[0]+g.mid[0],q.mid[1]-g.mid[1],q.mid[2]-g.mid[2])<(kin||g.stalk?1:0.5)*g.wide)&&odd--<=0)fail('an eye with no mirror');
  if(V)console.log('  '+name.padEnd(26)+E.length+' eyes, '+(chief*100).toFixed(1)+' cm the widest');return chief;}
const game=(d,id,cls,vx)=>{X.buildKind(d,id,cls,vx);return X.buildKind(d,id,cls,vx);},palOf=s=>(typeof s.coat==='string'?X.PAL[s.coat]:s.coat)||{},KINDS=Object.keys(X.DEFS).filter(k=>X.SPECS[k]&&(!ONLY||ONLY.includes(k))),chief={};
for(const id of KINDS){const sp=X.validate(X.SPECS[id]).spec,pal=palOf(sp),b=game(X.DEFS[id],id),F=b.F,c=look(id,b,sp,pal,1);if(kmax(id)>1)look(id+', the largest',b,sp,pal,kmax(id));if(c)chief[id]=c/Math.pow((F.nose-F.tail)*b.g.scale.x,0.55);
  look(id+', young',game(X.juvDef(id),id),sp,pal,1);const W=X.varKind(id);if(W)for(let s=1;s<W.sets;s++){const vs=X.variantSpec(id,0,s,false);look(id+', set '+s,game(X.variantDef(id,vs),id),X.validate(vs).spec,pal,1);}
  if(sp.clade!=='drifters')for(let q=0;q<2;q++){const v=X.validate(J.child(X,id,q)).spec;look(id+', a child '+(q+1),X.compile(v),v,palOf(v),1);}}
if(!ONLY){const OLD=JSON.parse(fs.readFileSync(path.join(__dirname,'presets308.json'),'utf8'));for(const [t,S] of [['a new ',X.SPEC_BLANK],['v11.308\'s ',OLD]])for(const k in S){const v=X.validate(JSON.parse(JSON.stringify(S[k]))).spec;look(t+k,X.compile(v),v,palOf(v),1);}
  // The one exception, by name: the arrow (v11.NNN). The person chose its new body as it was drawn ("H2 for sure", 1 January 2027; of its face, "keep the face (slightly recessed inside the shell)"),
  // and it was drawn with eight eyes of 2.2 parts in its collar's shade, so it goes by what was drawn and not by rule 6, which stands as it was for every other hunter: its eyes may be small, not smaller than that (0.029: the same face was 0.032 on the longer body it was drawn at, for the measure goes by the length's 0.55)
  const drawn={arrow:0.028};for(const k in drawn)if(!(chief[k]>=drawn[k]))bad.push(k+': its eyes ('+chief[k].toFixed(3)+') are smaller than they were drawn ('+drawn[k]+')');
  const dim=['lurker','ridge','basker', /* not the eel (v11.NNN): the person picked it for "the almost invisible eyes" (1 January 2027); it finds its prey by its side line (creatures_defs.js REST, lat) */ 'plumb','ortho','trap','hook'],fed=['grazer','rasp','darter','veil','hoop','tread','comb'],lo=Math.min(...dim.map(k=>chief[k])),hi=Math.max(...fed.map(k=>chief[k]));if(!(lo>hi))bad.push('for its length a hunter in the dim ('+dim.find(k=>chief[k]===lo)+', '+lo.toFixed(3)+') has no larger an eye than '+fed.find(k=>chief[k]===hi)+' ('+hi.toFixed(3)+')');
  for(const f of fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#'))fs.readFileSync(path.join(ROOT,'src',f+'.js'),'utf8').split('\n').forEach((l,i)=>{const c=l.replace(/\/\/.*/,'');if(/pal\.(eye|pupil)\b/.test(c)&&!/^function eye\(/.test(c)&&!/scol = /.test(c))bad.push('src/'+f+'.js:'+(i+1)+' makes an eye of its own');});}
console.log('eyes: '+bodies+' bodies, '+eyes+' eyes'+(process.env.TIER?' ('+process.env.TIER+')':''));
if(bad.length){console.log('EYES FAILED '+bad.length+'\n  '+bad.slice(0,60).join('\n  '));process.exit(1);}
console.log('OK');process.exit(0);
