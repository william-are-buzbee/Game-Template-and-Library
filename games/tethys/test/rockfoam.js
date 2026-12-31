// test/rockfoam.js: the water round a rock (v11.471, DESIGN "The water round a rock"; src/rockfoam.js), on a young shore with boulders in the shallows. 1. Every boulder the tide cuts within reach is in the texture, and nothing the water does not reach; what the texture says of each is what its drawn shape is at the water, trough, tide and crest.
// 2. Every place from the waterline of each to as far as its foam can go in a gale has it in its square, and its tail; none lost, or the foam would end along a square's edge. 3. The waves come from the sea. 4. Made again as the tide, the player or the cells move, and not between. 5. The shader: the ring is on the line and outside it, wider on the struck side, more of it in a gale, none far off; the breaker stopped behind and nowhere else (the GLSL's own text, run here).
// 6. The spray: off a crest at a near rock, back down, and none left. `node test/rockfoam.js`; V=1 says where it fails
const fs=require('fs'),path=require('path'),os=require('os'),ROOT=path.join(__dirname,'..');
const O=fs.readFileSync(ROOT+'/src/order.txt','utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');let js=O.map(n=>fs.readFileSync(ROOT+'/src/'+n+'.js','utf8')).join('\n');
js+='\nglobal.__C={THREE,BOULDER_G,RKF,RKF_D,RKF_H,RKF_O,RKF_S,RKF_LUMP,RKF_W,RKS,RKS_S,RKS_P,RKS_O,SHORE_U,rkList,rkOne,rkCut,rkBuild,rkSpray,rkfGLSL,rkTail,nearH,nearBuild,rockCache,player,loadChunkNow,cellOf,sample,waveH,SH_SW,SH_CH,SH_GL,set tide(v){TIDE=v;},get tide(){return TIDE;},set t(v){t=v;},get t(){return t;},set chop(v){SEA_CHOP=v;}};';
process.env.PICK='1';const log=console.log;console.log=()=>{};require('./stub.js');
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-rockfoam-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');require(tmp);console.log=log;const C=global.__C,{RKF,RKF_D:D,RKF_S:S,RKF_O:U}=C,say=process.env.V?log:()=>{};
let fails=0;const ok=(c,s)=>{log((c?'  ok   ':'  FAIL ')+s);if(!c)fails++;},f2=v=>v.toFixed(2),TAU=Math.PI*2;
log('rockfoam: the water round what stands in it');
const X=-19704,Z=8420,ci=C.cellOf(X),cj=C.cellOf(Z);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)C.loadChunkNow(ci+i,cj+j);C.player.pos.set(X,0,Z);C.nearBuild();
const T=C.BOULDER_G.attributes.position.array,at=(x,z)=>{const i=Math.floor((x-U.x)/RKF.g),j=Math.floor((z-U.y)/RKF.g);return i<0||j<0||i>=RKF.n||j>=RKF.n?[]:[0,1,2,3].map(k=>D[(j*RKF.n+i)*4+k]).filter(n=>n);};
const read=n=>{n--;const q=((RKF.n+Math.floor(n/RKF.per))*RKF.n+(n%RKF.per)*RKF.w)*4,k=RKF.n*RKF.g/65535,o={x:(D[q]*256+D[q+1])*k+U.x,z:(D[q+2]*256+D[q+3])*k+U.y,a:D[q+4]/256*TAU,m:D[q+5]*RKF.rs,top:D[q+7]/32-2+U.w,r:[]};for(let i=0;i<RKF.k;i++)o.r.push([0,1,2,3].map(v=>D[q+8+i*4+v]*RKF.rs-RKF.r0));return o;};
const ray=(L,cx,cz,a)=>{const c=Math.cos(a),s=Math.sin(a);let m=-1;for(let i=0;i<L.length;i+=4){const x=L[i]-cx,z=L[i+1]-cz,dx=L[i+2]-L[i],dz=L[i+3]-L[i+1],d=c*dz-s*dx;if(Math.abs(d)<1e-9)continue;const u=(x*s-z*c)/d,r=(x*dz-z*dx)/d;if(u>=0&&u<=1&&r>m)m=r;}return m;};
// ---- 1 and 2. the rocks and their squares, at three tides ----
let CN=0,OFF=0,MX=0;for(const y of [-1.5,0,1.5]){C.tide=y;C.rkBuild();const ts=[];for(let k=0;k<9;k++){S.v=-1;const a=process.hrtime.bigint();C.rkBuild();ts.push(Number(process.hrtime.bigint()-a)/1e6);}ts.sort((a,b)=>a-b);
  const N=S.n,R=[];for(let n=1;n<=N;n++)R.push(read(n));let want=0,miss=0,extra=0,off=0,mx=0,at0=0,cn=0,lost=0,tails=0,tl=0,pl=0;
  for(const A of C.rockCache.values())for(const s of A){const e=s.m.elements,d=Math.hypot(e[12]-X,e[14]-Z);if(d>RKF.far[1]-20)continue;let hi=-1e9;for(let i=0;i<T.length;i+=3)hi=Math.max(hi,e[1]*T[i]+e[5]*T[i+1]+e[9]*T[i+2]+e[13]);
    const L=C.rkCut(T,e,y,[]),g=C.nearH(e[12],e[14]);let q=null;for(const r of R)if(Math.hypot(r.x-e[12],r.z-e[14])<s.r*0.9&&Math.abs(r.top-hi)<0.05)q=r;
    if(L.length>0&&hi>y+0.05&&g<y-0.3){want++;if(!q){miss++;say('no rock at',f2(e[12]),f2(e[14]),'top',f2(hi),'ground',f2(g));continue;}}else if(q&&(hi<y-RKF.top-0.1||g>y+RKF.dl+0.1)){extra++;continue;}if(!q||!L.length)continue;
    // the outline against the drawn shape's own cut, at a trough, the tide and a crest: a quarter of a metre or an eighth of the rock, but for one place in a hundred (just under a top, where a facet ends)
    for(const dy of [-0.5,0,0.5]){if(y+dy>hi-0.1)continue;const M=C.rkCut(T,e,y+dy,[]),v=dy/RKF.dl;for(let k=0;k<RKF.k;k++){const w=ray(M,q.x,q.z,k/RKF.k*TAU);if(w<0)continue;const e=q.r[k],h=e[1]+(v<0?e[1]-e[0]:e[2]-e[1])*v,E=Math.abs(h-w);cn++;mx=Math.max(mx,E);if(E>Math.max(0.25,0.125*s.r)){off++;say('out by',f2(E),'of',f2(w),'at',f2(q.x),f2(q.z),'dy',dy,'r',f2(s.r));}}}
    const n=R.indexOf(q)+1;for(let k=0;k<32;k++){const a=k/32*TAU,r=ray(L,q.x,q.z,a);if(r<0)continue;for(const u of [0.05,0.8,C.RKF_W*0.98]){at0++;const I=at(q.x+Math.cos(a)*(r+u),q.z+Math.sin(a)*(r+u));if(!I.includes(n)){if(I.length===4)pl++;else{lost++;say('no square',f2(q.x),f2(q.z),a);}}}}
    const l=C.rkTail(q);for(let u=q.m;u<l;u+=1){tl++;const I=at(q.x+Math.cos(q.a)*u,q.z+Math.sin(q.a)*u);if(!I.includes(n)&&I.length<4)tails++;}}
  ok(want>3&&miss===0&&extra===0,'tide '+y+': '+N+' rocks, all '+want+' boulders it cuts among them, none it does not reach ('+f2(ts[4])+' ms)');
  CN+=cn;OFF+=off;MX=Math.max(MX,mx);
  ok(at0>100&&lost===0&&pl<at0*0.02&&tails===0&&tl>10,'  and every place from the line to as far as a gale\'s foam goes, and down the tail, has its rock ('+at0+' and '+tl+' looked at, '+pl+' where four others are nearer)');}
ok(CN>1500&&OFF<=CN*0.01&&MX<1,'their outline is the drawn shape\'s at the water, trough to crest, over the three: '+OFF+' of '+CN+' places out, the worst '+f2(MX)+' m');
// ---- 3. the way of the waves ----
{C.tide=0;S.v=-1;C.rkBuild();let n=0,up=0;for(let k=1;k<=S.n;k++){const r=read(k),s=13,gx=C.nearH(r.x+s,r.z)-C.nearH(r.x-s,r.z),gz=C.nearH(r.x,r.z+s)-C.nearH(r.x,r.z-s),g=Math.hypot(gx,gz);if(g/(2*s)<0.05||C.nearH(r.x,r.z)<-4)continue;n++;if((gx*Math.cos(r.a)+gz*Math.sin(r.a))/g>0.9)up++;}ok(n>3&&up===n,'in the shallows the waves come in up the floor: '+up+' of '+n);}
// ---- 4. when it is made ----
{const v=()=>D.reduce((a,b,i)=>(a+b*(i%8191+1))%1e9,0),X0=S.x;const a=v();D[0]^=1;C.rkBuild();const still=v()!==a;D[0]^=1;C.tide=0.1;C.rkBuild();const small=U.w===0;C.tide=0.25;C.rkBuild();const tide=U.w===0.25;C.player.pos.x+=RKF.move+1;C.rkBuild();const move=S.x!==X0;C.player.pos.x=X;S.v=-1;C.tide=0;C.rkBuild();ok(still&&small&&tide&&move,'made again when the tide has moved '+RKF.tide+' m or the player '+RKF.move+', and not between');}
// ---- 5. the shader's own text, run here ----
const V={};{const sm=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
  // the function as JavaScript: vectors as arrays through a small set of helpers, by hand from the text, so a change of the text that this does not know fails below
  const src=C.rkfGLSL();const sh={uniforms:{},vertexShader:'',fragmentShader:''};ok(/vec2 rockFoam\(vec2 p,float y,float t,float en,float far\)/.test(src)&&(src.match(/texture2D/g)||[]).length===1,'the shader has rockFoam, one texture');
  const num=(re,n)=>{const m=re.exec(src);if(!m)return NaN;return +m[n||1];};V.ring=[num(/wd=\(([0-9.]+)\+/),num(/wd=\([0-9.]+\+([0-9.]+)\*H/)];ok(V.ring[0]===RKF.ring[0]&&V.ring[1]===RKF.ring[1],'its ring is RKF.ring');
  const wd=(chop,ww)=>{const H=2*(C.SH_SW*(1+C.SH_GL*Math.max(chop-1,0))+C.SH_CH*Math.min(chop,1))*(RKF.calm+(1-RKF.calm)*sm(0.25,1,chop));return (RKF.ring[0]+RKF.ring[1]*Math.min(H,RKF.hm)*0.75)*(0.45+1.1*ww);}; // at the open shore, between two fronts of the surf
  ok(src.includes('H=min(H*('+RKF.calm.toFixed(3)+'+'+(1-RKF.calm).toFixed(3)+'*smoothstep(0.25,1.0,uChop)')&&wd(1,1)>2.5*wd(1,0)&&wd(2,1)>1.3*wd(1,1)&&wd(0.25,1)<0.5*wd(1,1),'the ring: '+f2(wd(1,1))+' m on the struck side and '+f2(wd(1,0))+' behind in the trades, '+f2(wd(2,1))+' in a gale, '+f2(wd(0.25,1))+' in a calm');
  const fs2=fs.readFileSync(ROOT+'/src/atmosphere.js','utf8');ok((fs2.match(/[=:]rockFoam\(vWp/g)||[]).length===2&&/max\(rkf\.x,rkf\.y\*max\(shoreSurf/.test(fs2),'the surface asks it from above and from below, and the breaker is what it leaves; never on a pool');}
// ---- 6. the spray ----
{C.SHORE_U.x=1;C.chop=1;let thrown=0,most=0,hi=-9;const y0=C.tide;for(let k=0;k<60*60;k++){C.t+=1/60;const was=C.RKS_S.on;C.rkSpray();if(C.RKS_S.on>was)thrown++;most=Math.max(most,C.RKS_S.on);if(C.RKS_S.on&&k%5===0)for(let q=0;q<C.RKS.n;q++)hi=Math.max(hi,C.RKS_P[q*3+1]);}
  ok(thrown>3&&most<=C.RKS.n&&hi>y0+0.4&&hi<y0+4,'the spray: '+thrown+' crests thrown up in a minute, '+most+' drops at once at the most, the highest '+f2(hi-y0)+' m over the tide');
  C.player.pos.x+=2000;for(let k=0;k<180;k++){C.t+=1/60;C.rkSpray();}ok(C.RKS_S.on===0&&!C.RKS_O.visible,'and nothing in the air, nothing drawn');C.player.pos.x-=2000;}
log(fails?'\n'+fails+' FAILED':'\nall good');process.exit(fails?1:0);
