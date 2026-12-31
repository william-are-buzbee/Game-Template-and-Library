// test/basalt.js: new lava in the sea (v11.NNN, ROCKS.md "Built: new lava in the sea"; region.js NL, lava.js). 1. Where the list of young coasts says it stands, and nowhere else: the first two bays and the rest of the world are to the bit what they were, and what is asked first changes nothing. 2. A delta is
// one: a bench 2 to 10 m high, its edge in the sea, its front as steep as loose rock lies. 3. Its tongues run down the ground they lie on and end in a steep nose. 4. The lava is black, but not a hole. 5. Coral has its back of the older tongues from 8 to 22 m and none of the raw rock. 6. What lies on it stands on it,
// and a body meets what is drawn. 7. A tube can be swum from end to end, is dark under its roof and open where the roof is not. `node test/basalt.js`; V=1 says where it fails
const fs=require('fs'),path=require('path'),os=require('os'),ROOT=path.join(__dirname,'..');
const O=fs.readFileSync(ROOT+'/src/order.txt','utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');let js=O.map(n=>fs.readFileSync(ROOT+'/src/'+n+'.js','utf8')).join('\n');
js+='\nglobal.__C={sample,sampleH,terrainColor,NF,FI,reefAt,reefPlace,RF,OS,NL:typeof NL==="undefined"?null:NL,...(typeof NL==="undefined"?{}:{NL_Q,NL_L,NLR,nlMake,nlLay,nlEdge,nlOut,nlShade,nlHeld,nlBuild,nlBig,nlRings,nlMid,nlEach,get at(){return NL_C;},get box(){return NL_B;}})};';
process.env.PICK='1';const log=console.log,warn=console.warn;console.log=console.warn=()=>{};require('./stub.js');
const tmp=path.join(os.tmpdir(),'tethys-basalt-'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');require(tmp);fs.unlinkSync(tmp);console.log=log;console.warn=warn;const C=global.__C,say=process.env.V?log:()=>{};
let fails=0;const ok=(c,s)=>{log((c?'  ok   ':'  FAIL ')+s);if(!c)fails++;},med=A=>A.length?A.slice().sort((a,b)=>a-b)[A.length>>1]:NaN,f1=v=>v.toFixed(1);
log('basalt: new lava in the sea');
if(!C.NL){ok(false,'there is new lava in the sea');process.exit(1);}
const f=new Float32Array(C.NF),D=C.at,B=C.box;
// ---- 1. where ----
ok(D.length>=12&&B[0]>-18360&&C.RF.home.every(h=>h[0]+h[2]+h[3]<B[0]||h[1]+h[2]+h[3]<B[1]||h[0]-h[2]-h[3]>B[2]||h[1]-h[2]-h[3]>B[3])&&C.OS.home[0]+C.OS.home[2]<B[0],D.length+' places along the south arm, x '+B[0]+' to '+B[2]+', clear of the first two bays and of the old shore\'s first');
{let n=0,m=0;const P=[];for(let i=0;i<40;i++)for(let j=0;j<30;j++)P.push([B[0]+(i+0.37)/40*(B[2]-B[0]),B[1]+(j+0.61)/30*(B[3]-B[1])]);const a=P.map(p=>C.sampleH(p[0],p[1]));C.NL_Q.clear();C.NL_L.i=NaN;for(const d of D)d.g=null;for(let k=P.length-1;k>=0;k--){n++;if(C.sampleH(P[k][0],P[k][1])!==a[k])m++;}ok(m===0,'asked from the other end, made anew, the same ground to the bit at '+n+' places');}
const G=D.map(d=>d.g||C.nlMake(d)).filter(g=>g.ok);ok(G.length>=10,G.length+' of them hold a delta; the rest is too deep close to shore');
// ---- 2. a delta ----
{const T=[],S=[],E=[];let dry=0;for(const g of G){const L=C.nlEdge(g);E.push(L.length);for(let i=0;i<L.length;i+=3){const [x,z,ux,uz]=L[i],at=u=>C.sampleH(x+ux*u,z+uz*u);T.push(at(-6));if(at(7)>-1)dry++;let u=6;const a=at(5);while(u<45&&at(u)-at(u+2)>1)u+=2;if(u>=13)S.push(Math.atan2(a-at(u),u-5)*57.3);}}
  T.sort((a,b)=>a-b);ok(T[Math.floor(T.length*0.03)]>1&&T[Math.floor(T.length*0.97)]<10.5&&med(T)>3,'the bench stands '+f1(T[Math.floor(T.length*0.03)])+' to '+f1(T[Math.floor(T.length*0.97)])+' m over the sea at its edge, '+f1(med(T))+' in the middle');
  ok(dry===0&&med(E)>60,'its edge is in the sea at every point asked ('+E.reduce((a,b)=>a+b)+')');ok(S.length>80&&med(S)>32&&med(S)<42,'the front under it lies at '+f1(med(S))+' degrees, as loose rock does ('+S.length+' places)');}
// ---- 3. its tongues ----
{let n=0,up=0,no=[],len=[],out=0;for(const g of G)for(const t of g.t){n++;const P=t.p,m=t.n-1,a=C.sampleH(P[0],P[1]),b=C.sampleH(P[m*3],P[m*3+1]);if(b>a+1)up++;len.push(t.L);const ux=P[m*3]-P[m*3-6],uz=P[m*3+1]-P[m*3-5],l=Math.hypot(ux,uz);if(t.tube&&t.tube.end)continue;let s=0;for(let u=0;u<t.w*1.6;u+=1.5){const h=u=>C.sampleH(P[m*3]+ux/l*u,P[m*3+1]+uz/l*u);s=Math.max(s,(h(u)-h(u+1.5))/1.5);}no.push(Math.atan(s)*57.3);if(Math.abs(P[m*3])>1e6)out++;}
  ok(n>=30&&up===0&&out===0,n+' tongues, every one lower at its end than where it began, '+Math.min(...len)+' to '+Math.max(...len)+' m long');ok(med(no)>38,'and its nose stands at '+f1(med(no))+' degrees at the steepest');}
// ---- 4 and 5. its colour, and who lives on it ----
{const K=[0,0,0],tc=new Float32Array(3),R={raw:[0,0,0],back:[0,0,0],old:[0,0,0]};let lo=9,hi=0,n=0;for(const g of G)for(let u=-60;u<420;u+=9)for(let v=-380;v<380;v+=9){const x=g.x+g.nx*u-g.nz*v,z=g.z+g.nz*u+g.nx*v,h=C.sample(x,z,f).h,l=f[C.FI.lime];if(h<-60)continue;if(l<-0.95){const sl=Math.hypot(C.sampleH(x+1,z)-C.sampleH(x-1,z),C.sampleH(x,z+1)-C.sampleH(x,z-1))/2;C.terrainColor(x,z,h,f,sl,tc,0);const y=0.3*tc[0]+0.59*tc[1]+0.11*tc[2];lo=Math.min(lo,y);hi=Math.max(hi,y);n++;}
    if(h<-8&&h>-22){const k=l>-0.05?'old':l>-0.7?'back':'raw',c=C.reefAt(x,z,h,f).c;R[k][0]++;R[k][1]+=c;}}
  const c=k=>R[k][1]/R[k][0];ok(n>2000&&lo>0.055&&hi<0.24,'new lava is black, '+lo.toFixed(2)+' to '+hi.toFixed(2)+' of white, never a hole ('+n+' places)');
  ok(R.back[0]>100&&c('back')>0.3&&c('back')<0.65&&c('raw')<0.03,'from 8 to 22 m coral covers '+(c('back')*100).toFixed(0)+'% of the older tongues\' backs, '+(c('raw')*100).toFixed(1)+'% of the raw rock and '+(c('old')*100).toFixed(0)+'% of the old ground beside');}
// ---- 6. what lies on it ----
{const N={};let fl=0,sunk=0,off=0,big=0,verts=0,lost=0;for(const g of G)for(const b of C.nlLay(g)){N[b.v]=(N[b.v]||0)+1;const M=C.nlBuild(b),p=M.M.p;let lo=1e9,hi=-1e9;for(let i=0;i<p.length;i+=3){const d=p[i+1]+b.y-C.sampleH(p[i]+b.x,p[i+2]+b.z);lo=Math.min(lo,d);hi=Math.max(hi,d);if(Math.abs(p[i])>b.R+1||Math.abs(p[i+2])>b.R+1){off++;say('out',b.v,f1(Math.max(Math.abs(p[i]),Math.abs(p[i+2]))-b.R));}}
    if(lo>0.2){fl++;say('floats',b.v,b.x,b.z,lo);}if(hi<0.15){sunk++;say('sunk',b.v,b.x,b.z,hi);}
    if(b.v===1||b.v===2||b.v===5||b.v===6)for(let i=0;i<p.length;i+=27){verts++;let d=1e9;for(const s of M.S){let m=-1e9;for(let k=0;k<48;k+=4)m=Math.max(m,s.pl[k]*p[i]+s.pl[k+1]*p[i+1]+s.pl[k+2]*p[i+2]-s.pl[k+3]);d=Math.min(d,m);}big=Math.max(big,d);if(d>0.9){lost++;say('lost',b.v,f1(d),f1(p[i+1]));}}}
  ok([1,2,3,4,5,6].every(k=>N[k]>0),'on them: '+N[1]+' stacks, '+N[5]+' arches, '+N[2]+' slabs over the edge, '+N[3]+' falls of blocks, '+N[4]+' piles of pillows, '+N[6]+' lengths of roof');
  ok(fl===0&&sunk===0&&off===0,'each touches the ground, shows over it and keeps inside its circle ('+fl+' float, '+sunk+' are buried, '+off+' corners out)');ok(verts>1500&&lost<verts*0.03,'and a body meets what is drawn: '+lost+' of '+verts+' corners stand more than 0.9 m clear of every hull');}
// ---- 7. the tubes ----
{let n=0,shut=0,bare=0,lit=0,pits=0,lens=[];const R=1.2;for(const g of G){if(!g.tube)continue;n++;const t=g.tube,U=t.tube,Q=C.nlRings(t),S=[];for(const b of C.nlLay(g))for(const s of C.nlBuild(b).S){const o=new Float32Array(48);for(let k=0;k<48;k+=4){o[k]=s.pl[k];o[k+1]=s.pl[k+1];o[k+2]=s.pl[k+2];o[k+3]=s.pl[k+3]+s.pl[k]*b.x+s.pl[k+1]*b.y+s.pl[k+2]*b.z;}S.push(o);}
    const inside=(x,y,z,r)=>S.some(o=>{for(let k=0;k<48;k+=4)if(o[k]*x+o[k+1]*y+o[k+2]*z-o[k+3]>r)return false;return true;});lens.push(U.n*C.NL.tube.step);
    for(let k=0;k<U.n;k++)for(const u of [0,0.5]){const a=C.nlMid(Q[k].i),b=C.nlMid(Q[k+1].i),x=a[0]+(b[0]-a[0])*u,z=a[2]+(b[2]-a[2])*u,g0=C.sampleH(x,z),y=g0+(k===U.gap&&u?3.6:Math.min(Q[k].H,Q[k+1].H)*0.5);if(inside(x,y,z,R)||y-g0<R){shut++;say('shut',Math.round(x),Math.round(z),f1(y-g0));}
      if(u){let roof=false;for(let h=0.5;h<9;h+=0.3)if(inside(x,y+h,z,0)){roof=true;break;}if(roof===(k===U.gap)){bare++;say('roof',k,U.gap,roof);}const l=C.nlShade(x,z);if(k===U.gap?l<0.8:l>0.9)lit++;}}
    {const p=C.nlMid(Q[0].i),q=C.nlMid(Q[1].i),x=p[0]-(q[0]-p[0])*0.6,z=p[2]-(q[2]-p[2])*0.6,y=C.sampleH(x,z)+2;if(!inside(x,y,z,R)&&!inside(x,y+4,z,R)&&C.nlHeld(x,z))pits++;}}
  ok(n>=6&&shut===0,n+' tubes, '+Math.min(...lens)+' to '+Math.max(...lens)+' m under a roof: a body '+(2*R)+' m across swims each from end to end');ok(bare===0&&lit===0&&pits===n,'its roof is whole but where it fell in, the floor dark under it, and its upper end is open');}
log(fails?'basalt: '+fails+' failed':'basalt: ok');process.exit(fails?1:0);
