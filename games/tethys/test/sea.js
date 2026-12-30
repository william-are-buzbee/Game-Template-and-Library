// Headless check of the sea's state (v11.383): a gale's height and level, the shaders' share of it against the physics', a body riding it, how often gales come. The far end's fit is horizon.js's.
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__sea={sg,SN,SSTEP,surface,camera,updateSurface,ripGLSL,RIP_BEND,RIP_CAP,SEA_OUT_GLSL,seaFogFrag,TONE,WAVES,WAVE_AMP,GALE_AMP,GALE,ORB_D,WSH_MEAN,galeUp,galeGLSL,galeUpGLSL,waveH,orbitAt,weatherAt,DAY_H,YEAR_D,SKY,updateHaze,updateSky,THREE,get TIDE(){return TIDE;},get top(){return SEA_TOP;},set chop(v){SEA_CHOP=v;},get chop(){return SEA_CHOP;},set t(v){t=v;},set clock(v){clockH=v;},snap(){hazeSnap=true;},sampleH};';
const tmp=path.join(require('os').tmpdir(),'tethys_sea_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');process.env.PICK='1';
require('./stub.js');require(tmp);fs.unlinkSync(tmp);
const S=global.__sea,T=v=>+v.toFixed(3);let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++;};
const X=9000,Z=17000;ok(S.sampleH(X,Z)<-100,'over deep water ('+T(S.sampleH(X,Z))+' m)');
const stat=c=>{S.chop=c;let m=0,v=0,hi=-99,n=0;for(let k=0;k<40;k++){S.t=1000+k*13.7;for(let i=0;i<400;i++){const h=S.waveH(X+i*11.3,Z+((i*37)%400)*9.1)-S.TIDE;m+=h;v+=h*h;hi=Math.max(hi,h);n++;}}m/=n;return {m:m,hs:4*Math.sqrt(v/n-m*m),hi:hi};};
const calm=stat(0.25),trade=stat(1),gale=stat(2);
ok(calm.hs<trade.hs&&trade.hs>1.4&&trade.hs<2.2,'the trades\' sea stands '+T(trade.hs)+' m at the significant height (a calm\'s '+T(calm.hs)+'): as it was');
ok(gale.hs>4&&gale.hs<6.5,'a full gale\'s '+T(gale.hs)+' m ("very rough", 4 to 6)');ok(Math.abs(gale.m-trade.m)<0.12,'its mean level the trades\' to '+T(Math.abs(gale.m-trade.m))+' m');
ok(gale.hi<=S.WAVE_AMP+S.GALE_AMP+0.8,'no crest over what SEA_TOP allows: '+T(gale.hi)+' of '+T(S.WAVE_AMP+S.GALE_AMP));
{let st=0;for(const w of S.WAVES){const a=w.A*(1+w.g)*(w.set?1.4:1);st=Math.max(st,a*w.k);}ok(st<0.30,'no wave steeper than it can stand: '+T(st)+' at most in a set (it breaks at 0.44)');}
{let d=0;for(const c of [0.25,0.9,1,1.3,2])for(const w of S.WAVES){const e=(s,z)=>new Function('max','return '+(s||z).replace(/^\*/,'1*').replace(/^\+/,'0+'))(Math.max),g=Math.max(c-1,0);d=Math.max(d,Math.abs(e(S.galeGLSL(w,c.toFixed(3)),'1')-1-w.g*g),Math.abs(e(S.galeUpGLSL(w,c.toFixed(3)),'0')-S.galeUp(w,g)));}
  ok(d<1e-4,'the shaders\' share of a gale is the physics\' ('+d.toExponential(1)+')');}
// a body left at the face for three minutes: it goes up and down with the water, and does not wander off
for(const [c,name] of [[1,'the trades'],[2,'a gale']]){S.chop=c;const p=new S.THREE.Vector3(X,0,Z),v=new S.THREE.Vector3();let t=500,off=0,run=0,sp=0;S.t=t;p.y=S.waveH(X,Z)-0.5;let n=0,e1=0,e2=0,w1=0,w2=0;
  for(let i=0;i<180*30;i++){t+=1/30;S.t=t;S.orbitAt(p.x,p.y,p.z,-200,v);p.addScaledVector(v,1/30);sp=Math.max(sp,v.length());const h=S.waveH(p.x,p.z);e1+=h-p.y;e2+=(h-p.y)**2;w1+=h;w2+=h*h;n++;}const E=Math.sqrt(e2/n-(e1/n)**2),F=Math.sqrt(w2/n-(w1/n)**2);
  run=Math.hypot(p.x-X,p.z-Z);ok(E<0.5*F&&Math.abs(e1/n-0.5)<1.4,name+': afloat, its depth under the face swings by '+T(E)+' m rms ('+T(e1/n)+' at the mean), where the face itself moves '+T(F));
  ok(run<180*0.5&&sp<(c>1?6:1.6),'  it drifts '+run.toFixed(0)+' m in three minutes, '+T(sp)+' m/s at the most');}
{S.chop=2;const v=new S.THREE.Vector3(),at=y=>{let m=0;for(let i=0;i<300;i++){S.t=i*0.9;m+=S.orbitAt(X,y,Z,-200,v).length()/300;}return m;},a=at(-2),b=at(-30),c=at(-S.ORB_D-1);ok(b<0.35*a&&b>0.02*a&&c===0,'under it the water moves '+T(a)+' m/s at 2 m, '+T(b)+' at 30, nothing past '+S.ORB_D);
  let up=0;for(let i=0;i<100;i++){S.t=i;up=Math.max(up,Math.abs(S.orbitAt(X,-20,Z,-20,v).y));}ok(up===0,'nothing goes through the floor');}
// the weather
{const Y=S.YEAR_D*S.DAY_H,o={};let n=0,on=0,runs=0,p=0,first=-1,w=1;for(let h=0;h<4*Y;h+=0.5){S.weatherAt(h,o);n++;if(o.storm>0.5){on++;if(!p)runs++;p=1;if(first<0)first=h;w=Math.min(w,o.wind);}else p=0;}
  const every=4*S.YEAR_D/runs,len=on*0.5/runs;ok(on/n>0.03&&on/n<0.09,'a gale '+T(100*on/n)+'% of the time');ok(every>6&&every<14,'one every '+every.toFixed(1)+' days, '+len.toFixed(0)+' h long ('+(len/S.DAY_H*40).toFixed(0)+' minutes)');ok(first>45&&first<110,'the first '+first+' h into a new game ('+(first/S.DAY_H*40).toFixed(0)+' minutes)');ok(w>0.5,'and it blows in every one');}
// the sea behind the wind
{const K=S.SKY;S.clock=0;S.snap();S.updateSky(0.02);S.updateHaze(0.02,true);const c0=S.chop;ok(K.sea===0&&c0<=1.0001,'fair at the start');S.GALE.on=true;let r=0;for(let i=0;i<60*10;i++){S.updateSky(0.1);S.updateHaze(0.1,true);if(i===100)r=K.sea-K.storm;}
  ok(r<0&&K.sea>0.99&&S.chop>1.99&&Math.abs(S.top-S.WAVE_AMP-S.GALE_AMP)<0.05,'called up, the wind is ahead of the sea ('+T(-r)+' at 10 s), then both whole');const u=Math.hypot(K.wind[0],K.wind[1]);ok(u>16&&u<22,'the wind '+T(u)+' m/s');
  S.GALE.on=false;for(let i=0;i<60*12;i++){S.updateSky(0.1);S.updateHaze(0.1,true);}ok(K.sea===0&&S.chop<=1.0001,'let go, it goes down');}
{const a=S.ripGLSL('x',true),b=S.ripGLSL('y',false);ok(S.RIP_BEND>0&&a.split('+dot(rb,').length===S.RIP_CAP.length+1&&!b.includes('rb'),'v11.386: every capillary train bends with the ripples it rides; the rings\' own slope has none');}
// v11.386: the glint over the water (scene.js SEA_OUT_GLSL): the curve after the cover, not before
{const f=S.seaFogFrag();ok(f.indexOf(S.SEA_OUT_GLSL+'gl_FragColor.a*=dryK;')>0&&f.indexOf('gl_FragColor.rgb=toneC(eyeC(col,uSkE.w),uSkD.w);}\n#endif')<0,'the surface\'s last line is its own, and v11.387: gone over ground that stands out of it');
  const T=S.TONE.T,tone=m=>m<=T?m:T+(1-T)*(1-Math.exp(-(m-T)/(1-T))),was=(c,a,u)=>Math.min(tone(c),1)*a+u*(1-a),js=S.SEA_OUT_GLSL.replace('vec3 ec=eyeC(col,uSkE.w);float a0=gl_FragColor.a;','').replace('vec3 q=min(toneC(ec*a0,uSkD.w),vec3(1.0));float a1=','const q=Math.min(tone(ec*a0),1),a1=').replace('max(max(ec.r,ec.g),ec.b)','ec').replace('max(max(q.r,q.g),q.b)','q')
    .replace('gl_FragColor=vec4(q/max(a1,1e-3),a1);','return q/max(a1,1e-3)*a1+u*(1-a1);').replace('gl_FragColor.rgb=toneC(ec,uSkD.w);','return tone(ec)*a0+u*(1-a0);').replace('uUnder<0.5&&gl_FrontFacing','true');
  const now=new Function('ec','a0','u','tone','max',js);let same=0,less=0,one=0;for(const a of [0.05,0.22,0.4,0.7,1])for(const u of [0,0.15,0.4])for(let c=0;c<20;c+=0.05){const n=now(c,a,u,tone,Math.max),w=was(c,a,u);if(c<=T&&Math.abs(n-w)>1e-9)same++;if(n<w-1e-3&&n<u)less++;if(a===1&&Math.abs(n-w)>1e-9)one++;}
  ok(same===0,'nothing under the curve\'s foot is changed');ok(one===0,'opaque, it is what the far sea is');ok(less===0,'no glint darkens what is under it');const g=was(8,0.4,0.1),n=now(8,0.4,0.1,tone,Math.max);ok(g<0.5&&n>0.95,'a glint 8 times white at a cover of 0.4: '+n.toFixed(2)+' (it was '+g.toFixed(2)+')');}
// v11.462: the sheet is drawn from the eye outward (atmosphere.js sg), or the back of a wave is painted before the crest that hides it and shows through it as pale teeth
{const N=S.SN,n=N+1,P=S.sg.attributes.position.array,I=S.sg.index.array||S.sg.index,X0=[];for(let i=0;i<n;i++)X0.push(P[i*3]);
  const ranks=ix=>{const R=new Int32Array(N*N*2).fill(-1);for(let t=0;t<ix.length;t+=3){const v=[ix[t],ix[t+1],ix[t+2]];let i=n,j=n;for(const q of v){i=Math.min(i,q%n);j=Math.min(j,q/n|0);}R[(j*N+i)*2+(v.includes(j*n+i)?0:1)]=t/3;}return R;};
  const cell=x=>{let a=0,b=N;while(b-a>1){const m=(a+b)>>1;if(X0[m]<=x)a=m;else b=m;}return a;};
  const wrong=(R,x0,z0)=>{let w=0,m=0,h=0;for(let k=0;k<720;k++){const g=(k+0.31)/720*Math.PI*2,dx=Math.cos(g),dz=Math.sin(g);let was=-1,sq=-1;for(let r=0.05;r<S.sg.attributes.position.array[(n-1)*3]*0.98;r*=1.004){const x=x0+dx*r,z=z0+dz*r;const i=cell(x),j=cell(z),u=(x-X0[i])/(X0[i+1]-X0[i]),v=(z-X0[j])/(X0[j+1]-X0[j]),q=R[(j*N+i)*2+(u+v>1?1:0)];
    if(q!==was){m++;if(q<was){if(sq===j*N+i)h++;else w++;}was=q;sq=j*N+i;}}}return [w/m,h/m];};
  const R=ranks(I);ok(I.length===N*N*6&&!R.includes(-1),'every triangle of the sheet is there once ('+I.length/3+')');
  const old=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*n+i;old.push(a,a+n,a+1,a+1,a+n,a+n+1);}const O=ranks(old);let w=0,h=0,o=0,d=0;
  for(const [cx,cz] of [[12.3,-7.9],[-14915.02,21775.4],[-16541.6,21984.9],[S.SSTEP*7,S.SSTEP*-3],[-0.01,0.01]]){S.camera.position.set(cx,3,cz);S.updateSurface();const x=cx-S.surface.position.x,z=cz-S.surface.position.z;if(cell(x)!==N/2||cell(z)!==N/2)d++;const a=wrong(R,x,z),b=wrong(O,x,z);w=Math.max(w,a[0]);h=Math.max(h,a[1]);o=Math.max(o,b[0]+b[1]);}
  ok(d===0,'the eye is over the sheet\'s middle square, wherever it is');ok(w===0&&o>0.2,'whichever way one looks, the nearer square is drawn first (from one corner to the other, to v11.457, '+(100*o).toFixed(0)+'% of the steps outward went back)');
  // the two halves of one square: its cut runs one way, so in the squares on the other diagonal from the eye a look along the cut crosses it either way; and the square under the eye
  ok(h<0.005,'and in it the nearer half, but for the squares seen along their own cut: '+(100*h).toFixed(2)+'% of the steps');}
console.log(bad?'sea: FAILED':'sea: ok');process.exit(bad?1:0);
