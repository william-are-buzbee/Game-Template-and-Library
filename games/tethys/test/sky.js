// Headless sky check (v11.87, CLOUDS.md): the cloud field's JavaScript twin against its own calibration — the threshold table monotone, the cloud
// fraction equal to the cover it was asked for, no NaN over the world (the giant's cap included), the beam's shadow in range — the weather's
// clocks over a year (showers ~8% of hours and twice as likely before dawn as in the afternoon, the cirrus the still season's, the calms a
// quarter, boot fair with a shower a few hours in), with the cost. It proves the numbers; it says nothing about how the sky looks — test/render/v87*.png are the looks.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__sky={rainAt,RAINC,FOG_RAINL,FOG_RAINK,SPT,SPOUTS,spoutBirth,spoutStage,updateSpouts,SPT_PASS,ICE,iceU,iceAt,CLD_FNT,CLD_LEE,CLD_ROLL,FOG_FNTA,FOG_FNTB,FRONTS,rollBirth,updateFronts,cldForm,WA0,WA1,WP0,WP1,THREE_LIFE:()=>THREE.ShaderLib.lambert.uniforms.uCldL.value===FOG_LIFE,FOG_LIFE,CLD_LIFE,CLD_VAR,cldLifeAt,cldLife,cldThAt,CELL_DRY,wmapCloudRow,wmapCldAt,cldBaseAt,CLOUD_T,WMAP_CLD,WMAP_R2,sampleH,weatherAt,CLD_TH,cldThOf,cldTh0,cldN,cldDensity,cloudAt,CLD_S,CLD,CLD_CAPS,FZ0,DAY_H,SOLAR_H0,YEAR_D,seasonAt,SKY,CLOUD_H,camera,player,WX,ISLANDS,HALF,step:__step,SHWR,CELLS,updateCells,WIND_A,updateSky,eyeK,eyeStep,NIGHT_EYE,STARL,setClock:h=>{clockH=h;},updateHaze,MIST_P,MIST_W,HAZE,AIR,CLOCK_RATE,snapHaze:()=>{hazeSnap=true;},updateCloudFog,FOG_CAP,FOG_CLD,FOG_CLDB,cellMax,cldBaseAt,skyU,pushSky,FOG_CAPC,FOG_POOL,POOLS_C,CFOG,CLD_VAR,cldVar,cldMix,cldF,CLD_GLSL,CLD_VOL_GLSL,VOL_GLSL,WA0,WA1,WP0,WP1,CLOUD_GLSL,CIRR,SKY_FS};';
const tmp=path.join(require('os').tmpdir(),'tethys_sky_bundle.js');
fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
process.env.PICK='1';
require('./stub.js');
require(tmp);
const S=global.__sky;let failed=false;
function ok(c,msg){console.log((c?'  ok   ':'  FAIL ')+msg);if(!c)failed=true;}
const T=v=>+v.toFixed(3);
// ---------- the field ----------
console.log('the field');
let mono=true;for(let k=1;k<S.CLD_TH.length;k++)if(!(S.CLD_TH[k]<=S.CLD_TH[k-1]))mono=false;
ok(mono&&S.CLD_TH.length===21,'the threshold table falls with the cover: '+S.CLD_TH.map(x=>x.toFixed(2)).join(' '));
const rng=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647;})(77);
S.CLD_S.street=0;S.CLD_S.cap=0;S.CLD_S.rise=S.CLD.rise;
for(const cv of [0.15,0.45,0.75]){S.CLD_S.th=S.cldThOf(cv);let c=0;const N=4000,th0=S.cldTh0();for(let i=0;i<N;i++){const x=(rng()-0.5)*40000,z=(rng()-0.5)*40000;if(S.cldN(x,z,x+123,z+456,S.FZ0)>th0)c++;}
  ok(Math.abs(c/N-cv)<0.06,'cover '+cv+' is '+(c/N).toFixed(3)+' of the field over its threshold');}
S.CLD_S.street=1;{let c=0;const N=4000,th0=S.cldTh0();for(let i=0;i<N;i++){const x=(rng()-0.5)*40000,z=(rng()-0.5)*40000;if(S.cldN(x,z,x+123,z+456,S.FZ0)>th0)c++;}ok(Math.abs(c/N-0.75)<0.08,'with the streets on cover 0.75 is '+(c/N).toFixed(3));}
{let nan=0,lo=1e9,hi=-1e9;S.CLD_S.cap=S.CLD.capA;for(let i=0;i<6000;i++){const x=(rng()-0.5)*2*S.HALF*1.4,z=(rng()-0.5)*2*S.HALF*1.4,n=S.cldN(x,z,x+9000,z-4000,rng());if(n!==n)nan++;lo=Math.min(lo,n);hi=Math.max(hi,n);}
  ok(nan===0&&lo>=0&&hi<=1.5,'no NaN over the world at any height with the cap on: '+T(lo)+' .. '+T(hi));}
// the variety (v11.348, CLOUDS.md §12): two slow fields over the field, drifting with it — a regional cover (clusters and clear gaps, the weather's
// cover kept over all) and a size (the same noise read at half the scale where it is high); the mixed field keeps the noise's spread, so the
// threshold table still means the cover
// the cirrus (v11.349, CLOUDS.md §13): two sheets of the fibres with a thickness and a shear, each lit by its slope to the sun, two fall streaks under
// them read where the heads were; one coarse read for where it is, nothing past it where it is clear; none from over the layer
console.log('the cirrus');
{const C=S.CIRR,G=S.CLOUD_GLSL,amax=1-(1-C.amp)*(1-C.amp)*(1-C.fa[0])*(1-C.fa[1]);
  ok(G.includes('for(int k=0;k<2;k++){float dz=k==0?-'+C.dz.toFixed(1)+':'+C.dz.toFixed(1))&&G.includes('float sl=cirrN2(cp)-cirrN2(cp+su)')&&G.includes('cirrP(d,uCirrusH-dz,dz*'+C.lag.toFixed(2))&&
    G.includes('if(wh<0.002)return 0.0;')&&G.includes('uCirrusH<'+(C.fall[1]+50)+'.0)return 0.0;')&&S.SKY_FS.includes('col=mix(col,uCirrC*vCirL,ci);')&&(G.match(/\bfbm\(/g)||[]).length===3,
    'two sheets '+(2*C.dz)+' m apart, sheared '+C.shear+' m a metre; lit by the slope sunward ('+C.ls+' m, soft reads); fall streaks '+C.fall.join(' and ')+' m under, trailing '+C.lag+' m a metre; four full noise reads a pixel at most (the coarse, two sheets, one fine cross-read)');
  ok(amax>0.45&&amax<0.6,'at its densest the cirrus covers '+amax.toFixed(2)+' of the sky behind it (the flat field 0.45)');}
console.log('the variety');
{const r=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647;})(5),cs=S.CLD_S,k0=[cs.street,cs.cap,cs.th];cs.street=0;cs.cap=0;S.CLD_S.th=S.cldThOf(0.35);const th=S.cldTh0(),at=(x,z)=>S.cldN(x,z,x,z,S.FZ0)>th;
  const fr=[];for(let k=0;k<120;k++){const cx=(r()-0.5)*3e5,cz=(r()-0.5)*3e5;let c=0;for(let i=0;i<150;i++)if(at(cx+(r()-0.5)*2000,cz+(r()-0.5)*2000))c++;fr.push(c/150);}fr.sort((a,b)=>a-b);
  const mf=fr.reduce((a,b)=>a+b)/fr.length,p10=fr[12],p90=fr[108];
  ok(Math.abs(mf-0.35)<0.05&&p10<0.12&&p90>0.6,'cover 0.35 over the world is '+mf.toFixed(3)+'; in 2 km squares from '+p10.toFixed(2)+' (the tenth) to '+p90.toFixed(2)+' (the ninetieth): clusters and clear gaps');
  const a=[],b=[];for(let i=0;i<12000;i++){const al=(r()-0.5)*4e5,cr=(r()-0.5)*4e5,px=al*S.CLD.sc/S.CLD.stretch-S.FZ0*S.CLD.lean,py=cr*S.CLD.sc,pz=S.FZ0*S.CLD.zk;a.push(S.cldMix(px,py,pz,al,cr));b.push(S.cldF(px,py,pz));}
  const st=v=>{const m=v.reduce((x,y)=>x+y)/v.length;return [m,Math.sqrt(v.reduce((x,y)=>x+(y-m)*(y-m),0)/v.length)];},A=st(a),B=st(b);
  ok(Math.abs(A[0]-B[0])<0.03&&A[1]>B[1]*0.95&&A[1]<B[1]*1.25,'the mixed field '+A[0].toFixed(3)+' ± '+A[1].toFixed(3)+' against the noise\'s '+B[0].toFixed(3)+' ± '+B[1].toFixed(3)+' (the regional cover adds a little)');
  const runs={s:[],b:[]};let both=0,nw=0;for(let k=0;k<1500;k++){const al0=(r()-0.5)*4e5,cr=(r()-0.5)*4e5,w=S.cldVar(al0,cr)[1];nw++;if(w>0&&w<1)both++;const key=w>0.95?'b':w<0.05?'s':null;if(!key)continue;
    let inC=false,len=0;for(let j=0;j<400;j++){const al=al0+j*25,x=al*S.WA0+cr*S.WP0,z=al*S.WA1+cr*S.WP1;if(at(x,z)){len+=25;inC=true;}else if(inC){runs[key].push(len);len=0;inC=false;}}}
  const mean=v=>v.reduce((x,y)=>x+y,0)/Math.max(v.length,1),rs=mean(runs.s),rb=mean(runs.b);
  ok(runs.s.length>500&&runs.b.length>200&&rb>1.35*rs&&both/nw<0.35,'along the wind a cloud is '+rs.toFixed(0)+' m where the size is small, '+rb.toFixed(0)+' where it is big (×'+(rb/rs).toFixed(2)+'; the noise ×2, a 10 km line leaving the region); '+(100*both/nw).toFixed(0)+'% of the sky reads both sizes');
  cs.street=k0[0];cs.cap=k0[1];cs.th=k0[2];
  ok(S.CLD_GLSL.includes('vec3 cldVar(float al,float cr)')&&S.CLD_GLSL.includes('vec3 cv=cldVar(al,cr);float n=0.0;{float w=cv.y;')&&S.CLD_VOL_GLSL.includes('float n=0.0;{float w=vCv.y;if(w<1.0)n+=(1.0-w)*cldFT(p);')&&
    S.VOL_GLSL.includes('vCv=mix(vCvA,vCvB,clamp((ts-vCvTA)/max(vCvTB-vCvTA,1.0),0.0,1.0));vDetW=')&&S.VOL_GLSL.includes('vCvTB=max(vCvTA+'+S.CLD_VAR.step.toFixed(1)+',ts)'),
    'the shadows read both fields at each point, the march every '+S.CLD_VAR.step+' m along its ray and between by a line');}
// growth and death (v11.368, CLOUDS.md §20): the clouds come and go where they are, the cover over all staying what the weather says; the crown behind the base
console.log('growth and death');
{const L=S.CLD_LIFE,cs=S.CLD_S,k0=[cs.street,cs.cap,cs.th,cs.life];cs.street=0;cs.cap=0;cs.th=S.cldThOf(0.45);const r=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647;})(9),P=[];for(let i=0;i<2500;i++)P.push([(r()-0.5)*3e5,(r()-0.5)*3e5]);
  const at=(f,s)=>{cs.life=S.cldLifeAt(s);const th=S.cldThAt(f,0);return P.map(p=>S.cldN(p[0],p[1],p[0],p[1],f)>th);},sh=b=>b.filter(Boolean).length/P.length,left=(a,b)=>{let k=0,n=0;for(let i=0;i<a.length;i++)if(a[i]){n++;if(b[i])k++;}return k/n;};
  const b0=at(0.1,5e4),c0=at(0.5,5e4),t2=[at(0.1,5e4+60),at(0.5,5e4+60)],t10=[at(0.1,5e4+600),at(0.5,5e4+600)],cov=[0,300,600,900,1200,20*3600,300*3600].map(s=>sh(at(0.1,s))),tr=at(0.5,5e4+L.P);
  ok(cov.every(c=>Math.abs(c-0.45)<0.05),'cover 0.45 stays '+Math.min(...cov).toFixed(3)+'–'+Math.max(...cov).toFixed(3)+' at every moment tried, to 300 hours in: as many clouds grow as die');
  ok(left(b0,t2[0])>0.9&&left(c0,t2[1])>0.85&&left(b0,t10[0])<0.8&&left(c0,t10[1])<0.6,'of the sky under a cloud, still under it after a minute '+left(b0,t2[0]).toFixed(2)+' (half way up '+left(c0,t2[1]).toFixed(2)+'), after ten '+left(b0,t10[0]).toFixed(2)+' ('+left(c0,t10[1]).toFixed(2)+')');
  ok(left(c0,tr)<0.93,'a turn on ('+L.P+' s) the sky is not the same one: '+left(c0,tr).toFixed(2)+' of it (the cells\' own paces)');
  let lag=0,n=0;for(let i=0;i<60;i++){const p=P[i];let hb=-9,hc=-9,sb=0,sc=0;for(let k=0;k<150;k++){const s=k/150*L.P;cs.life=S.cldLifeAt(s);const a=S.cldN(p[0],p[1],p[0],p[1],0),c=S.cldN(p[0],p[1],p[0],p[1],0.8);if(a>hb){hb=a;sb=k;}if(c>hc){hc=c;sc=k;}}let d=(sc-sb)/150;d-=Math.round(d);lag+=d;n++;}
  ok(lag/n>0.05&&lag/n<0.4,'a crown at 0.8 of the depth is at its fullest '+(lag/n*L.P).toFixed(0)+' s after its base');
  const m=S.cldLife(12.3,-7.7).slice();cs.life+=1/600;const m2=S.cldLife(12.3,-7.7);ok(Math.abs(m[0]-m2[0])<0.01,'and smooth: '+Math.abs(m[0]-m2[0]).toFixed(4)+' of the cover in '+(L.P/600).toFixed(1)+' s');
  ok(S.CLD_GLSL.includes('vec2 cldLife(vec2 p)')&&S.CLD_GLSL.includes('*fract(h*7.0))')&&S.skyU.uCldL.value===S.FOG_LIFE&&S.THREE_LIFE(),'the shader\'s twin takes the same cells and paces; the dome and every fogged material the same clock');
  cs.street=k0[0];cs.cap=k0[1];cs.th=k0[2];cs.life=k0[3];}
{const C=S.CLD_CAPS[0];ok(!!C,'a cap over the first high island ('+(C?C.x.toFixed(0)+', '+C.z.toFixed(0):'none')+')');
  if(C){S.CLD_S.th=S.cldThOf(0.15);S.CLD_S.cap=S.CLD.capA;S.CLD_S.street=0;let inC=0,out=0;for(let i=0;i<400;i++){const a=rng()*Math.PI*2,r=rng()*1200;inC+=S.cldDensity(C.x+Math.cos(a)*r,C.z+Math.sin(a)*r,C.x+Math.cos(a)*r+5000,C.z+Math.sin(a)*r+7000);out+=S.cldDensity(C.x+20000+Math.cos(a)*r,C.z+Math.sin(a)*r,C.x+20000+Math.cos(a)*r+5000,C.z+Math.sin(a)*r+7000);}
    ok(inC/400>out/400+0.3,'under a clear sky (cover 0.15) it wears its cap: density '+T(inC/400)+' over it against '+T(out/400)+' 20 km off');}}
{S.CLD_S.th=S.cldThOf(0.5);S.CLD_S.cap=0;let bad=0;for(let i=0;i<2000;i++){const c=S.cloudAt((rng()-0.5)*4000,-5,(rng()-0.5)*4000,{x:0.3,y:0.2+0.8*rng(),z:0.2});if(!(c>=0&&c<=1))bad++;}ok(bad===0,'the density over a point is 0..1');
  ok(S.cloudAt(0,-5,0,{x:1,y:0.01,z:0})===S.SKY.cover,'a ray flatter than the deck reads the cover');}
// ---------- the formations (v11.369, CLOUDS.md §21) ----------
console.log('the formations');
{const F=S.CLD_FNT,E=S.CLD_LEE,R=S.CLD_ROLL,cs=S.CLD_S,k0=[cs.street,cs.cap,cs.th];cs.street=0;cs.cap=0;cs.th=S.cldThOf(0.45);const far=1e6,X=3e4,Z=-2e4;
  const share=(a,b)=>{let k=0,n=0;for(let i=0;i<4000;i++){const r=a+(b-a)*rng(),q=rng()*Math.PI*2,x=X+Math.cos(q)*r,z=Z+Math.sin(q)*r;n++;if(S.cldN(x+far,z,x,z,S.FZ0)>S.cldTh0())k++;}return k/n;};
  const r=Math.sqrt(F.r0*F.r0+F.k*500),h0=share(0,r-2000),e0=share(r-400,r+400);S.FOG_FNTA.set([X,Z,r,1]);const h1=share(0,r-2000),e1=share(r-400,r+400),o1=share(r+4500,r+7000);
  ok(h1<0.02&&e1>e0+0.15&&e1<0.97,'500 s after a shower its front stands '+(r/1000).toFixed(1)+' km out: '+T(e1)+' of it under cloud (was '+T(e0)+'), a broken ring; '+T(h1)+' inside (was '+T(h0)+')');
  S.FOG_FNTA.set([X,Z,r,0]);ok(share(r+4500,r+7000)<1&&Math.abs(o1-share(r+4500,r+7000))<0.05,'past it the sky is as it was');
  // a shower leaves one as it dies, and it goes; no more than two at once
  S.CELLS.length=0;S.FRONTS.length=0;S.WX.rain=0;const cell=t=>({ax:X,az:Z,R:2600,t:t,s:1,here:0,x:X,z:Z}),step=(n,d)=>{for(let i=0;i<n;i++)S.updateCells(d);};
  S.CELLS.push(cell(S.SHWR.life-S.SHWR.fade-1));step(1,0.5);const n0=S.FRONTS.length;step(3,0.5);const n1=S.FRONTS.length,sp=[];for(let i=0;i<8;i++){const a=S.FRONTS[0].r;step(100,1);if(S.FRONTS.length)sp.push((S.FRONTS[0].r-a)/100);}step(200,1);
  ok(n0===0&&n1===1&&S.FRONTS.length===0&&S.FOG_FNTA[3]===0,'a shower leaves one front, as it starts to die, and '+F.life+' s later it is gone');
  ok(sp[0]<10&&sp[sp.length-1]>1.5&&sp.every((v,i)=>!i||v<sp[i-1]),'it spreads at '+sp[0].toFixed(1)+' m/s and slows to '+sp[sp.length-1].toFixed(1));
  for(let i=0;i<4;i++){S.CELLS.push(cell(S.SHWR.life-S.SHWR.fade));step(2,1);}ok(S.FRONTS.length===F.n,'four showers dying together leave '+S.FRONTS.length);S.CELLS.length=0;S.FRONTS.length=0;step(1,0.1);
  // the lees: the giant's lane, the lower island's bars, both only while the trades blow
  const lee=(C,a,c)=>{const x=C.x+S.WA0*a+S.WP0*c,z=C.z+S.WA1*a+S.WP1*c;return S.cldForm(x,z,x,z,0.5);},G=S.CLD_CAPS.find(c=>c.h>E.split),I=S.CLD_CAPS.find(c=>c.h<=E.split);
  ok(lee(G,15000,0)===0||Math.abs(lee(G,15000,0))<1e-6,'in a calm the islands leave the deck alone');cs.street=1;
  ok(lee(G,15000,0)<-0.3&&lee(G,15000,1.35*E.ww*G.sc)>0.1&&Math.abs(lee(G,15000,3*E.ww*G.sc))<0.01&&Math.abs(lee(G,E.wl[1]+1,0))<1e-6&&Math.abs(lee(G,-15000,0))<1e-3,'in the trades the giant has a clear lane behind it with a line of cloud down each side, gone by '+E.wl[1]/1000+' km, nothing ahead of it');
  let up=0,last=lee(I,3000,0);for(let a=3000;a<3000+4*E.rl;a+=50){const v=lee(I,a,0);if(last<=0&&v>0)up++;last=v;}ok(up===4,'behind the '+Math.round(I.h)+' m island a bar of cloud every '+E.rl+' m: '+up+' in four lengths');
  // the dawn roll: rare, on a still night, and only within reach of the giant
  const p=S.player.pos,px=p.x,pz=p.z;p.x=G.x+20000;p.z=G.z;let nights=0,rolls=0;S.FRONTS.length=0;for(let d=0;d<4*S.YEAR_D;d++){const h=d*S.DAY_H-S.SOLAR_H0+R.at+0.1;if(h<0)continue;S.setClock(h);S.weatherAt(h,S.WX);S.WX.rain=0;S.updateFronts(0);nights++;rolls+=S.FRONTS.filter(q=>q.roll!==null).length;S.FRONTS.length=0;}
  const yr=rolls/nights*S.YEAR_D;ok(yr>2&&yr<16,'the dawn roll comes '+yr.toFixed(1)+' mornings a year ('+S.YEAR_D+' days)');
  const q=S.rollBirth(R.ahead);S.FRONTS.push(q);const lead=20000-q.r;p.x=G.x+3000;const near=S.rollBirth(R.ahead);p.x=G.x+20000;ok(q&&!near&&Math.abs(lead-R.ahead)<1,'it starts '+Math.round(lead)+' m short of the player; none on the giant itself');
  let g=0,at=0;for(let i=0;i<R.life/2+2;i++){S.updateFronts(2);if(S.SKY.gust>g){g=S.SKY.gust;at=i*2;}}ok(g>0.9&&S.FRONTS.length===0,'its gust reaches the player after '+at+' s ('+T(g)+'), and it goes');
  p.x=px;p.z=pz;S.FRONTS.length=0;S.updateFronts(0);
  ok(S.CLD_GLSL.includes('float cldForm(vec2 w,vec2 f,float v)')&&S.CLD_VOL_GLSL.includes('n+=cldForm(wp.xz,f,vCv.x);')&&S.CLD_GLSL.includes('n+=cldForm(w,f,cv.x);')&&S.skyU.uFntA.value===S.FOG_FNTA&&S.skyU.uFntB.value===S.FOG_FNTB,'the march and the shadows take the one term, and the dome the same fronts');
  cs.street=k0[0];cs.cap=k0[1];cs.th=k0[2];}
{const K=S.SKY,I=S.ICE,k0=[K.ice,K.dayK,K.cover,K.rainA,K.moonL],l0=K.lum.clone(),s0=K.sun.clone(),v={a:null,set(...q){this.a=q;}},at=(deg,ice)=>{const a=deg*Math.PI/180;K.ice=ice;K.dayK=1;K.cover=0.2;K.rainA=0;K.sun.set(Math.cos(a),Math.sin(a),0);K.lum.copy(K.sun);S.iceU(v);return v.a;};
  const lo=at(5,1),mid=at(40,1),hi=at(65,1),no=at(40,0),D=180/Math.PI,across=(q,deg)=>2*Math.asin(Math.sin(q[1]/2)*Math.cos(deg/D))*D;ok(no[0]===0&&no[3]===0&&mid[0]>0.1,'no halo and no veil without the ice');
  ok(Math.abs(across(lo,5)-22)<0.6&&across(mid,40)>27&&across(mid,40)<29&&lo[2]>0&&hi[2]===0,'the sun dogs stand '+across(lo,5).toFixed(1)+'° across the sky from a sun 5° up, '+across(mid,40).toFixed(1)+'° from one 40° up, and none at 65°');
  K.ice=k0[0];K.dayK=k0[1];K.cover=k0[2];K.rainA=k0[3];K.moonL=k0[4];K.lum.copy(l0);K.sun.copy(s0);
  let n=0,days=0;const o={};for(let d=0;d<S.YEAR_D;d++){let m=0;for(let q=0;q<13;q++){const h=d*S.DAY_H+4-6+q;if(h<0)continue;S.weatherAt(h,o);m=Math.max(m,S.iceAt(h,o.cirrus)*(o.cover<0.6?1:0));}days++;if(m>0.5)n++;}
  ok(n/days>0.03&&n/days<0.35,'a halo day comes '+n+' days in '+days);}
// ---------- the waterspouts (v11.370, CLOUDS.md §22) ----------
console.log('the waterspouts');
{const K=S.SKY,P=S.SPT,p=S.player.pos,k0=[p.x,p.z,K.windS,S.WX.rain,K.gust];S.WX.rain=0;S.FRONTS.length=0;
  const cell=(x,z,t)=>({ax:x-K.windOff[0],az:z-K.windOff[1],R:2600,t:t,s:1,here:0,x:x,z:z}),run=(x,z,wind)=>{S.CELLS.length=0;S.SPOUTS.length=0;K.windS=wind;const c=cell(x,z,0);S.CELLS.push(c);let born=-1,end=-1,q=null,g=0,far=1e9;
    for(let i=0;i<900;i++){S.updateCells(1);if(S.SPOUTS[0]&&!q){q=S.SPOUTS[0];born=i;far=Math.hypot(q.x-c.x,q.z-c.z)/c.R;}if(q&&end<0&&!S.SPOUTS.length)end=i;if(q&&end<0&&i===born+200){p.x=q.x;p.z=q.z;S.updateSpouts(0);g=K.gust;p.x=k0[0];p.z=k0[1];}}return {born:born,end:end,q:q,g:g,far:far};};
  const X=36000,Z=-32000,sea=run(X,Z,0.3),windy=run(X,Z,0.9);
  ok(S.sampleH(X,Z)<-100&&sea.q&&Math.abs(sea.born-P.at)<3&&sea.end-sea.born>P.life-3,'a shower born in light wind over the sea lets one down at '+sea.born+' s, gone '+(sea.end-sea.born)+' s after');ok(!windy.q,'one born in the trades has none');
  ok(sea.far>S.SHWR.shaft*1.15,'it hangs outside the rain, '+T(sea.far)+' of the shower\'s radius from its middle');ok(sea.g>0.9,'its wind at its foot: '+T(sea.g));
  let I=null;for(const i of S.ISLANDS)if(!I||S.sampleH(i.x,i.z)>S.sampleH(I.x,I.z))I=i;const land=run(I.x,I.z,0.3);ok(!land.q,'none over an island');
  // sea when it is born, land when it moves: it dies within `shore` seconds of the shallows
  {S.CELLS.length=0;S.SPOUTS.length=0;const c=cell(I.x,I.z,P.at);c.spout=false;S.CELLS.push(c);const q=S.spoutBirth(c,3);q.ox=q.oz=0;q.t=100;S.SPOUTS.push(q);let n=0;while(S.SPOUTS.length&&n<400){S.updateCells(1);n++;}ok(n<=P.shore+3,'come ashore, it is gone in '+n+' s');}
  const st=t=>Object.assign({},S.spoutStage(t,{})),a=st(30),b=st(70),m=st(220),e=st(P.life-12);ok(a.k>0.5&&a.f<0.05&&a.s===0&&b.s>a.s&&b.f<0.7&&b.f>0.2&&m.k===1&&m.s===1&&m.f===1&&m.o===0&&e.o>0.8&&e.f<0.6&&e.s<0.05,'the mark on the sea, the spray, the funnel from the cloud down, whole, and a rope that leaves the sea');
  S.CELLS.length=0;S.SPOUTS.length=0;for(let i=0;i<2;i++)S.CELLS.push(cell(X+i*9000,Z,P.at-5));K.windS=0.3;let most=0;for(let i=0;i<60;i++){S.updateCells(1);most=Math.max(most,S.SPOUTS.length);}ok(most===1,'one at a time');
  S.CELLS.length=0;S.SPOUTS.length=0;p.x=k0[0];p.z=k0[1];K.windS=k0[2];S.WX.rain=k0[3];S.updateCells(0);K.gust=k0[4];}
// ---------- the weather's clocks ----------
console.log('the weather');
{const o={};let n=0,rain=0,calm=0,cov=0,cir=[0,0],cN=[0,0],rD=[0,0],rN=[0,0],spread=0,deepMax=0;
  for(let h=0;h<30*S.YEAR_D;h+=0.25){S.weatherAt(h,o);n++;cov+=o.cover;if(o.rain>0.5)rain++;if(o.wind<0.5)calm++;const s=o.season>0?0:1;cir[s]+=o.cirrus;cN[s]++;const lh=(h+S.SOLAR_H0)%S.DAY_H;if(lh>=2&&lh<8){rD[0]+=o.rain;rN[0]++;}if(lh>=17&&lh<23){rD[1]+=o.rain;rN[1]++;}spread+=o.spread;deepMax=Math.max(deepMax,o.deep);
    if(!(o.cover>=0.08&&o.cover<=0.92&&o.rain>=0&&o.rain<=1&&o.cirrus>=0&&o.cirrus<=1&&o.wind>=0&&o.wind<=1&&o.deep>=1&&o.spread>=0&&o.spread<=1&&o.hazeK>=1)){ok(false,'a weather number out of range at h '+h+': '+JSON.stringify(o));break;}}
  const rp=rain/n,cp=calm/n;ok(rp>0.04&&rp<0.13,'showers '+(rp*100).toFixed(1)+'% of the year\'s hours');ok(cp>0.15&&cp<0.4,'calms '+(cp*100).toFixed(1)+'%');ok(cov/n>0.3&&cov/n<0.55,'mean cover '+T(cov/n));
  ok(rD[0]/rN[0]>1.5*(rD[1]/rN[1]),'showers before dawn against the afternoon: '+T(rD[0]/rN[0])+' / '+T(rD[1]/rN[1]));
  ok(cir[1]/cN[1]>2*(cir[0]/cN[0]),'the cirrus is the still season\'s: '+T(cir[1]/cN[1])+' against the windy '+T(cir[0]/cN[0]));
  ok(spread/n>0.01&&spread/n<0.2,'the tops spread '+T(spread/n)+' of the time');ok(deepMax>1.3&&deepMax<2,'the congestus at most '+T(deepMax)+' deep');
  S.weatherAt(0,o);ok(o.rain<0.05&&o.cover>0.3&&o.cover<0.6,'boot is fair: cover '+T(o.cover)+', rain '+T(o.rain));
  let first=-1;for(let h=0;h<40;h+=0.25){S.weatherAt(h,o);if(o.rain>0.5){first=h;break;}}ok(first>1&&first<8,'the first shower '+first+' h in');}
// ---------- the showers (v11.88) ----------
console.log('the showers');
{const K=S.SKY,W=S.WX,px=200,pz=-300;S.player.pos.set(px,pz*0+6,pz);K.windOff[0]=0;K.windOff[1]=0;K.wind[0]=Math.cos(S.WIND_A)*7;K.wind[1]=Math.sin(S.WIND_A)*7;
  // an episode: the first shower's hour (test above: 3.25 h in); the trigger births one cell upwind of the player, and one only
  // an episode is rain after CELL_DRY game hours without (v11.337): the clock comes to it through a dry half hour
  S.setClock(3.0);W.rain=0;S.updateCells(0.02);S.setClock(3.3);W.rain=0;S.updateCells(0.02);
  S.setClock(3.5);S.weatherAt(3.5,W);ok(W.rain>0.5,'the trigger is on at h 3.5 ('+T(W.rain)+')');
  S.updateCells(0.02);S.updateCells(0.02);ok(S.CELLS.length===1,'one cell for the episode after two frames');
  const c=S.CELLS[0],al0=(c.x-px)*Math.cos(S.WIND_A)+(c.z-pz)*Math.sin(S.WIND_A),cr0=-(c.x-px)*Math.sin(S.WIND_A)+(c.z-pz)*Math.cos(S.WIND_A);
  ok(al0<-S.SHWR.ahead*0.9&&Math.abs(cr0)<=S.SHWR.band,'born '+(-al0|0)+' m upwind, '+(cr0|0)+' m across the wind');
  ok(c.R>=S.SHWR.R[0]&&c.R<=S.SHWR.R[1],'its radius '+(c.R|0));
  // it moves along the wind at SHWR.u × the trades; it grows; the field lifts at its anchor; it dies at its life's end
  for(let i=0;i<100;i++)S.updateCells(1);const al1=(c.x-px)*Math.cos(S.WIND_A)+(c.z-pz)*Math.sin(S.WIND_A);
  ok(Math.abs((al1-al0)-100*(S.SHWR.u-1)*7)<5,'100 s on it has moved '+((al1-al0)|0)+' m downwind through the field (its steering less the drift; the field itself is still here, so the world sees the trades × '+S.SHWR.u+')');
  ok(c.s>0.5,'grown to '+T(c.s));
  S.CLD_S.th=S.cldThOf(0.15);S.CLD_S.street=0;S.CLD_S.cap=0;ok(S.cldDensity(c.x,c.z,c.ax,c.az)>0.9,'the field is cloud over its centre under a clear sky (density '+T(S.cldDensity(c.x,c.z,c.ax,c.az))+')');
  ok(S.cldDensity(c.x+4*c.R,c.z,c.ax+4*c.R,c.az)<0.5,'and not four radii off');
  // v11.382: its rain is cores that come and go, not a disc: some of it raining all its life, no round, nothing far out, no step from one frame to the next
  {const p=S.player.pos,TAU=2*Math.PI;let least=9,most=0,far=0,step=0,arM=0,arL=9,odd=0;const N=24,at=(x,z)=>S.rainAt(c,c.x+x*c.R,p.y,c.z+z*c.R),t0=c.t;c.ax=px-K.windOff[0];c.az=pz-K.windOff[1];
    for(let q=0;q<60;q++){c.t=S.SHWR.grow+q*(S.SHWR.life-S.SHWR.fade-S.SHWR.grow)/60;S.updateCells(0.02);const s0=[0.1,0.3].map(d=>at(d,0.1));let mx=0,ar=0;const wet=[];
      for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=(i+0.5)/N*2.4-1.2,z=(j+0.5)/N*2.4-1.2,v=at(x,z);mx=Math.max(mx,v);if(v>0.15){ar+=2.4*2.4/N/N;wet.push([x,z]);}if(Math.hypot(x,z)>1.05)far=Math.max(far,v);}
      const mx0=wet.reduce((a,q)=>a+q[0],0)/wet.length,mz0=wet.reduce((a,q)=>a+q[1],0)/wet.length,rr=Math.sqrt(ar/Math.PI);odd+=wet.filter(q=>Math.hypot(q[0]-mx0,q[1]-mz0)>rr).length/wet.length/60;
      least=Math.min(least,mx);most=Math.max(most,mx);arM=Math.max(arM,ar);arL=Math.min(arL,ar);c.t+=0.1;S.updateCells(0);[0.1,0.3].forEach((d,k)=>{step=Math.max(step,Math.abs(at(d,0.1)-s0[k]));});}
    ok(least>0.35&&most>0.85&&most<=1,'its hardest rain '+T(least)+' to '+T(most)+' through its life');ok(arL>0.07&&arM<1.6,'over '+T(arL)+' to '+T(arM)+' of its radius squared (a disc of the old shaft: 0.79)');
    ok(odd>0.12,'no disc: '+T(odd)+' of the ground it wets lies outside the disc of that size (a disc: 0)');ok(far<0.1,'little past its own radius ('+T(far)+')');ok(step<0.02,'a tenth of a second changes it by '+T(step)+' at most');
    c.t=t0;S.updateCells(0.02);const b=c.rk.indexOf(Math.max(...c.rk.filter((v,i)=>i%4===3)))-3,up=S.FOG_CLDB[3]-p.y;c.ax-=c.rk[b]+S.FOG_RAINL[0]*up;c.az-=c.rk[b+1]+S.FOG_RAINL[1]*up;S.updateCells(0.02);ok(K.rain>0.45*c.s&&Math.abs(K.rain-c.here)<1e-6,'under its strongest core it rains on the player ('+T(K.rain)+')');}
  c.ax=px-K.windOff[0]+c.R*3.5;S.updateCells(0.02);ok(K.rain<0.01&&K.cellNear<0.2,'three and a half radii off, no rain and the cover barely lifted');
  // v11.321: the base falls under the cell's centre, not across the sky (it was the whole sky's, with the camera in the rain)
  c.ax=px-K.windOff[0];c.az=pz-K.windOff[1];c.s=1;c.t=S.SHWR.grow+10;S.updateCells(0.02);S.FOG_CLDB[3]=S.CLOUD_H*(1-S.SHWR.drop*S.cellMax());
  {const b0=S.cldBaseAt(c.x,c.z),b1=S.cldBaseAt(c.x+3*c.R,c.z);ok(Math.abs(b0-S.CLOUD_H*(1-S.SHWR.drop))<S.CLOUD_H*S.SHWR.drop*0.05,'the base under the cell\'s centre is down '+Math.round(S.CLOUD_H-b0)+' m');
   ok(Math.abs(b1-S.CLOUD_H)<5,'three radii off it is the deck\'s own ('+Math.round(b1)+' m)');}
  c.t=S.SHWR.life+1;S.updateCells(0.02);ok(S.CELLS.length===0,'gone at its life\'s end');
  S.setClock(3.5);for(let i=0;i<3;i++)S.updateCells(0.02);ok(S.CELLS.length===0,'the same episode births no second cell');}
// ---------- the drift (v11.321) ----------
// the deck drifts with the wind (it drifted against it: its field's offset was the wind's integral, not its negative), and the streets' weight changes the
// rows only: the field's along-wind coordinate is its absolute one, so a stretch that moved slid every cloud along the wind (the person: "Everything just ZOOMED")
console.log('the drift');
{const K=S.SKY;S.setClock(10);const w0=[K.windOff[0],K.windOff[1]];for(let i=0;i<20;i++)S.updateSky(0.05);const dx=K.windOff[0]-w0[0],dz=K.windOff[1]-w0[1];
  S.pushSky();const fo=-(dx*Math.cos(S.WIND_A)+dz*Math.sin(S.WIND_A)),U=S.skyU.uWind.value;
  ok(dx*Math.cos(S.WIND_A)+dz*Math.sin(S.WIND_A)>0&&Math.abs(U.x+K.windOff[0])<1e-6&&Math.abs(S.FOG_CLD[0]+K.windOff[0])<1e-6,'the field\'s offset runs against the wind ('+T(fo)+' m in a second), so a cloud runs with it');
  S.CLD_S.th=S.cldThOf(0.45);let worst=0;for(let i=0;i<300;i++){const x=(rng()-0.5)*4e5,z=(rng()-0.5)*4e5;S.CLD_S.street=0;const n0=S.cldN(x+1e6,z,x,z,S.FZ0);S.CLD_S.street=1;const n1=S.cldN(x+1e6,z,x,z,S.FZ0);worst=Math.max(worst,Math.abs(n1-n0));}
  ok(worst<=S.CLD.rowA+1e-9,'the streets\' weight moves the field by the rows alone, 200 km out ('+T(worst)+' ≤ '+S.CLD.rowA+')');
  let hw=-1;for(let h=0;h<200&&hw<0;h+=0.25){S.weatherAt(h,S.WX);if(S.WX.wind>0.95)hw=h;}S.setClock(hw);K.windS=0;S.updateSky(1);ok(hw>=0&&K.windS<0.05,'the sky\'s wind follows the weather\'s over about a minute, not at once ('+T(K.windS)+' after 1 s)');}
// ---------- the map's clouds (v11.334) ----------
// worldmap.js draws the deck's cover over the map: its alpha at a sample is the field's density there (cldDensity, the base slice), the cover's share
// of the sky is the cover asked for, and a picture made at one wind offset and slid by the drift since (wmapCloudDraw) is the field now
console.log('the map\'s clouds');
{const A=255*S.WMAP_CLD.a,n=400,st=50,ox=1234,oz=-5678,row=new Uint8ClampedArray(n);S.CLD_S.th=S.cldThOf(0.45);S.CLD_S.street=1;S.CLD_S.cap=S.CLD.capA;let bad=0,cov=0,N=0;
  for(let r=0;r<60;r++){const x0=(rng()-0.5)*1.2e5,z=(rng()-0.5)*1.2e5;S.wmapCloudRow(row,0,x0,z,st,n,ox,oz);
    for(let i=0;i<n;i++){const x=x0+(i+0.5)*st;if(row[i]!==Math.round(A*S.cldDensity(x,z,x-ox,z-oz)))bad++;if(row[i]>0)cov++;N++;}}
  ok(bad===0,'the layer\'s alpha is the field\'s density at every sample ('+N+' samples, '+bad+' off)');
  {const k=16,st2=2000,m2=new Uint8Array(50);let worst=0;for(let r=0;r<10;r++){const x0=(rng()-0.5)*1e5,z=(rng()-0.5)*1e5;S.wmapCloudRow(m2,0,x0,z,st2,50,ox,oz,k);
    for(let i=0;i<50;i++){let s=0;const xc=x0+(i+0.5)*st2;for(let q=0;q<k;q++){const x=xc+S.WMAP_R2[2*q]*st2,y=z+S.WMAP_R2[2*q+1]*st2;s+=S.cldDensity(x,y,x-ox,y-oz);}worst=Math.max(worst,Math.abs(m2[i]-Math.round(A*s/k)));}}
    ok(worst===0,'far out a sample is the mean of the field over its cell (16 points, 500 samples of 2 km)');}
  S.CLD_S.cap=0;cov=0;N=0;for(let r=0;r<60;r++){const x0=(rng()-0.5)*1.2e5,z=(rng()-0.5)*1.2e5;S.wmapCloudRow(row,0,x0,z,st,n,ox,oz);for(let i=0;i<n;i++){if(row[i]>0)cov++;N++;}}
  ok(Math.abs(cov/N-0.45)<0.08,'at cover 0.45 the map is clouded over '+T(cov/N)+' of the world');
  // the ground under the deck (the person: no cloud shown on top of the big mountain, which stands over the deck's top)
  {S.CLD_S.th=S.cldThOf(0.9);S.CLD_S.cap=S.CLD.capA;const R=S.ISLANDS.filter(r=>r.land&&r.land.h>S.CLOUD_H*0.8).sort((a,b)=>b.land.h*b.sc-a.land.h*a.sc)[0];
    let x0=R.x,z0=R.z,hm=-1e9;for(let i=-20;i<=20;i++)for(let j=-20;j<=20;j++){const x=R.x+i*100,z=R.z+j*100,h=S.sampleH(x,z);if(h>hm){hm=h;x0=x;z0=z;}}
    const top=S.cldBaseAt(x0,z0)+S.CLOUD_T*(S.WX.deep||1),H=new Float32Array(9),r9=new Uint8Array(9);S.wmapCloudRow(r9,0,x0-4.5*30,z0,30,9,ox,oz,1,H,0,true);
    const over=[];for(let i=0;i<9;i++)if(H[i]>=top)over.push(r9[i]);
    ok(hm>top&&over.length>0&&over.every(v=>v===0),'over the highest summit ('+Math.round(hm)+' m, the deck\'s top '+Math.round(top)+') no cloud on the map at cover 0.9 with the cap on: '+over.join(' '));
    // on its flanks, ground in the deck: the field at the ground's height; the map's samples are wmapCldAt's
    let bad=0,inDeck=0;const n2=60,H2=new Float32Array(n2),r2=new Uint8Array(n2);for(let r=0;r<12;r++){const z=R.z+(r-6)*700,xs=R.x-12000;S.wmapCloudRow(r2,0,xs,z,400,n2,ox,oz,1,H2,0,true);
      for(let i=0;i<n2;i++){const x=xs+(i+0.5)*400,h=S.sampleH(x,z),want=Math.round(A*(h<=0?S.cldDensity(x,z,x-ox,z-oz):S.wmapCldAt(x,z,ox,oz,h)));if(r2[i]!==want||H2[i]!==Math.fround(h))bad++;if(h>S.cldBaseAt(x,z)+0.1*S.CLOUD_T&&h<top)inDeck++;}}
    ok(bad===0&&inDeck>20,'on its flanks the map reads the deck at the ground\'s height ('+inDeck+' samples with the ground in the deck, '+bad+' off)');
    let lo=0;for(let q=0;q<200;q++){const x=(rng()-0.5)*1e5,z=(rng()-0.5)*1e5;if(Math.abs(S.wmapCldAt(x,z,ox,oz,100)-S.cldDensity(x,z,x-ox,z-oz))>1e-12)lo++;}
    ok(lo===0,'ground under the deck\'s base: the base\'s density, as before');S.CLD_S.th=S.cldThOf(0.45);S.CLD_S.cap=0;}
  const dx=830,dz=-410,r0=new Uint8ClampedArray(n),r1=new Uint8ClampedArray(n);let worst=0;
  for(let r=0;r<20;r++){const x0=1e6+(rng()-0.5)*1e5,z=(rng()-0.5)*1e5;S.wmapCloudRow(r0,0,x0-dx,z-dz,st,n,ox,oz);S.wmapCloudRow(r1,0,x0,z,st,n,ox+dx,oz+dz);for(let i=0;i<n;i++)worst=Math.max(worst,Math.abs(r0[i]-r1[i]));}
  ok(worst<=1,'a picture slid by the wind\'s drift since it was made is the deck now (worst '+worst+'/255)');
  const t0=process.hrtime.bigint();for(let r=0;r<50;r++)S.wmapCloudRow(row,0,r*977,r*313,st,n,ox,oz);const us=Number(process.hrtime.bigint()-t0)/(50*n)/1000;
  console.log('  cost: a map sample '+us.toFixed(2)+' µs');S.CLD_S.street=0;}
// ---------- the eye (v11.159; an animal's since v11.162) ----------
// dusk (v11.374, world.js TWIL, KEY): the light falls all the way to the night, with no cliff and no stop, and the one directional light does not swing over the sky while it is lit
console.log('dusk');
{const K=S.SKY;S.player.pos.set(0,-10,0);let worst=0,wAt=0,swing=0,n=0,rise=0;const L=[],w0=S.weatherAt;
  for(let d=0;d<26;d++){let p=null,l0=null,s0=0;for(let h=d*S.DAY_H+9;h<d*S.DAY_H+17;h+=0.0125){S.setClock(h);S.updateSky(1);const a=Math.asin(K.sunAlt)*57.3;if(l0&&K.lum.distanceTo(l0)>0.05&&Math.abs(K.sunL-s0)<0.02)swing=Math.max(swing,K.lumL);l0=l0?l0.copy(K.lum):K.lum.clone();s0=K.sunL; // not where a cloud's edge crosses the player between two samples
    if(a<2&&a>-17&&K.moonL<0.01&&K.rain<0.01){if(p!==null){const f=K.skyLw*S.eyeK(K.skyLw)/p;if(1-f>worst){worst=1-f;wAt=a;}if(a<-6&&a>-13&&f<0.9999)n++;rise=Math.max(rise,f-1);}p=K.skyLw*S.eyeK(K.skyLw);if(d===13&&L.length<1&&a<-7)L.push(K.skyLw/S.STARL);}else p=null;}}
  ok(worst<0.02,'a second of play takes at most '+(worst*100).toFixed(2)+'% of the light seen (at '+wAt.toFixed(1)+'°)');ok(n>50,'it is still falling from 6° to 13° under');
  ok(swing<0.02,'where the key light turns from the sun to the moon it gives at most '+swing.toFixed(3)+' of noon\'s');}
// the gain the frame is multiplied by at night (world.js NIGHT_EYE, atmosphere.js eyeK, eyeStep): 1 in the day's full light, rising through dusk to a moonless
// night's ~3.1, never over the cap, never NaN; over a month of the real sky (updateSky) — the bright day untouched, the moonlit and the moonless nights
// where world.js says, and the light they show; and its clock — opening over a game hour, closing in seconds
console.log('the eye');
{const E=S.NIGHT_EYE;let mono=true,inR=true,prev=Infinity;for(let L=0.001;L<=1.2;L*=1.05){const e=S.eyeK(L);if(!(e>=1&&e<=E.max))inR=false;if(e>prev+1e-12)mono=false;prev=e;}
  ok(inR&&mono,'eyeK in [1, '+E.max+'] and never rising with the light');ok(S.eyeK(E.ref)===1&&S.eyeK(1)===1,'1 at the reference and at noon');ok(S.eyeK(0)>=1&&S.eyeK(NaN)>=1,'no NaN at 0 or NaN');
  const K=S.SKY;S.player.pos.set(0,-10,0);let day=0,dayOff=0,sunUp=0,nights=0,dark3=0,lo=9,full=9,dark=9;
  for(let h=0;h<26*S.DAY_H;h+=0.25){S.setClock(h);S.updateSky(1);const e=S.eyeK(K.skyLw);if(!(e>=1&&e<=E.max)){ok(false,'the eye out of range at h '+h);break;}
    if(K.dayK>0.72){day++;if(e!==1)dayOff++;}if(K.sunAlt>0)sunUp=Math.max(sunUp,e);
    if(K.dayK<0.01){nights++;if(e>=2.9)dark3++;lo=Math.min(lo,K.skyLw*e);const lh=(h+S.SOLAR_H0)%S.DAY_H;if(lh>29||lh<1){const d=Math.floor(h/S.DAY_H);if(d===0||d===25)full=Math.min(full,e);if(d===13)dark=Math.min(dark,e);}}}
  ok(dayOff===0,'the bright day untouched: 1 at every one of '+day+' quarter-hours with dayK over 0.72 (the sun over ~15°)');ok(sunUp<1.6,'at most '+T(sunUp)+' with the sun up (the eye begins at sunset)');
  ok(full>1.3&&full<1.7,'a full moon\'s midnight at '+T(full)+' (a dusk to a night-adapted fish)');ok(dark>2.9&&dark<=E.max,'the new moon\'s at '+T(dark)+' (moonlight to it)');
  ok(dark3/nights>0.3&&dark3/nights<0.7,T(dark3/nights)+' of the month\'s night hours at ×2.9 or more (the moon new or down)');
  ok(lo>=0.1,'the darkest night shown at '+T(lo)+' of noon (v11.158: '+S.STARL+'; v11.159: 0.084)');
  let e=1;for(let i=0;i<80*60;i++)e=S.eyeStep(e,3,1/60);const open=e;for(let i=0;i<5*60;i++)e=S.eyeStep(e,1,1/60);
  ok(Math.abs(open-(1+2*(1-Math.exp(-1))))<0.01,'it opens over E.open: from 1 toward 3, '+T(open)+' after 80 s (a game hour, the retina\'s own)');ok(e<1.8,'and closes in seconds: '+T(e)+' 5 s after the light comes back');}
// ---------- the air (v11.185, analysis_fog.md §3, §6) ----------
// the boundary layer's extinction by the weather (atmosphere.js updateHaze; world.js HAZE): the visibility at the water (SKY.vis, Koschmieder's with
// Rayleigh's green) in the trades, a calm, the windy season, a shower and the hours after it; the salt followed slowly; never NaN
console.log('the air');
{const K=S.SKY,W=S.WX,H=S.HAZE,hr=1/S.CLOCK_RATE;S.player.pos.set(0,-10,0);
  const at=(wind,rain,season,hz)=>{W.season=season;W.hazeK=hz;K.windK=wind;K.rainA=rain;S.updateHaze(1/60,true);return K.vis;};
  const snap=(wind,rain,season,hz)=>{S.snapHaze();return at(wind,rain,season,hz);};
  const tr=snap(1,0,0,1),calm=snap(0,0,0,1),wind=snap(1,0,1,1),wet=snap(1,0,-1,1.5);
  ok(tr>35&&tr<42,'the trades: '+tr.toFixed(1)+' km at the water (an ordinary trade day, 35–40)');
  ok(calm>60&&calm<75,'a calm: '+calm.toFixed(1)+' km (the whitecaps gone, half the salt)');
  ok(wind>25&&wind<32,'the windy season\'s trades: '+wind.toFixed(1)+' km');ok(wet<tr,'the still season\'s humid trades: '+wet.toFixed(1)+' km');
  snap(1,0,0,1);const sh=at(1,1,0,1);ok(sh>4&&sh<8,'a shower at the camera: '+sh.toFixed(1)+' km (the rain '+S.MIST_W[3].toExponential(1)+' /m below its base)');
  const washed=at(1,0,0,1);for(let i=0;i<16;i++)S.updateHaze(hr,true);const later=K.vis;
  ok(washed>tr*1.4,'the air washed after it: '+washed.toFixed(1)+' km');ok(later<washed&&later<tr*1.1,'and back to the trades\' within half a day: '+later.toFixed(1)+' km 16 game hours on');
  snap(1,0,0,1);K.windK=0;S.updateHaze(hr,true);const lag=K.vis;ok(lag>tr&&lag<tr*1.2,'a calm clears the air over hours, not at once: '+lag.toFixed(1)+' km a game hour into it');
  let nan=0;for(const v of S.MIST_P)if(!(v>=0))nan++;for(const v of S.MIST_W)if(!(v===v))nan++;ok(nan===0,'the haze\'s uniforms finite');
  ok(S.AIR.ray[2]>S.AIR.ray[1]&&S.AIR.ray[1]>S.AIR.ray[0],'Rayleigh takes blue fastest, then green, then red');}
// ---------- the cloud as fog (v11.186, analysis_fog.md §5, §6 items 3 and 5) ----------
// the state the fog chunk's capFog and poolFog read (clouds.js updateCloudFog): the caps' extinction by their strength and the band they fill; the deck's own
// density at a camera inside it, and none below the base; the pools — every caldera found, on its floor and inside its rim — on at a calm clear dawn, off at
// noon, in the trades or under cloud; never NaN. The closed-form integrals themselves are GLSL: checked on the GPU against a numerical sum (CHANGELOG v11.186)
console.log('the cloud as fog');
{const K=S.SKY,F=S.FOG_CAP,P=S.FOG_POOL,C=S.CFOG,cam=S.camera.position;
  const gR=S.ISLANDS.filter(R=>R.land&&R.land.cald).sort((a,b)=>b.land.h-a.land.h)[0],gK=gR&&gR.land.cald,gr=gR?gK.r*(gR.sc||1):0,g=gR&&S.POOLS_C.find(p=>Math.abs(p.x-gR.x)<1&&Math.abs(p.z-gR.z)<1); // v11.280: the giant's caldera went with the giant; the highest island's
  ok(S.POOLS_C.length>=2&&S.POOLS_C.every(p=>p.r>100&&p.h>5&&p.y===p.y),'a pool for every caldera ('+S.POOLS_C.length+'), each a floor, a rim and a depth');
  ok(!!g&&g.r>0.5*gr&&g.r<1.5*gr&&g.y>0&&Math.abs(g.y-S.sampleH(g.x,g.z))<1e-6,'the highest caldera\'s ('+(gR?gR.id:'none')+') on its floor at '+(g?g.y.toFixed(0):'?')+' m, its lens '+(g?g.r.toFixed(0):'?')+' m in radius (the record: a caldera of '+gr.toFixed(0)+', '+(gK?gK.d.toFixed(0):'?')+' deep)');
  S.CLD_S.cap=S.CLD.capA;K.rainA=0;K.windK=1;K.cover=0.4;K.dayK=1;cam.set(g.x,100,g.z);S.updateCloudFog(1/60,3,false);
  ok(Math.abs(F[0]-C.k)<1e-9&&F[2]>F[1]&&F[1]>=600,'a full cap: '+F[0].toFixed(3)+' /m over '+F[1].toFixed(0)+'–'+F[2].toFixed(0)+' m');ok(F[3]===0,'no deck fog below the base');
  let found=-1;for(let i=0;i<400&&found<0;i++){cam.set(-60000+i*233,1000,40000+i*97);S.updateCloudFog(1/60,3,false);if(F[3]>0.5*C.deck)found=i;}
  ok(found>=0,'a camera inside a cumulus at 1,000 m over the open sea takes its fog ('+F[3].toFixed(3)+' /m)');
  cam.set(g.x+300,g.y+20,g.z);K.windK=0;K.cover=0.1;S.updateCloudFog(1/60,-0.5,true);
  ok(P[3]>0.9*C.pool.k&&Math.abs(P[0]-g.x)<1&&Math.abs(P[4]-1/g.r)<1e-9,'a calm clear dawn: its pool on ('+(P[3]/C.pool.k).toFixed(2)+')');
  S.updateCloudFog(1/60,5,true);const noon=P[3];K.windK=1;S.updateCloudFog(1/60,-0.5,true);const trade=P[3];K.windK=0;K.cover=0.8;S.updateCloudFog(1/60,-0.5,true);const cloudy=P[3];
  ok(noon===0&&trade<0.05*C.pool.k&&cloudy<0.05*C.pool.k,'off by mid-morning ('+noon+'), in the trades ('+T(trade)+'), under cloud ('+T(cloudy)+')');
  K.cover=0.1;K.windK=0;S.updateCloudFog(1/60,-3,false);ok(P[3]===0,'none in the evening half of the night (it builds after midnight)');
  let nan=0;for(const v of F)if(v!==v)nan++;for(const v of P)if(v!==v)nan++;for(const v of S.FOG_CAPC)if(!(v>=0))nan++;ok(nan===0,'the uniforms finite');}
// ---------- the showers' cells over a year (v11.337) ----------
// One cell an episode (rain after CELL_DRY game hours without), and none taken away before its fade: to v11.336 the episode was found by walking
// back from a moving clock, a new cell every 20 real seconds of rain and the oldest dropped in one frame (1047 times a year at over half strength)
console.log('the showers');
{const dt=4,hrs=S.YEAR_D*S.DAY_H;let births=0,eps=0,dry=0,drop=0,dropS=0,grown=0,seen=new Set(),wasRain=false;S.CELLS.length=0;
  for(let rt=0;rt<hrs/S.CLOCK_RATE;rt+=dt){const h=rt*S.CLOCK_RATE;S.weatherAt(h,S.WX);S.setClock(h);const rain=S.WX.rain>0.001;if(rain&&dry>=S.CELL_DRY&&rt>0)eps++;if(rain)dry=0;else dry+=dt*S.CLOCK_RATE;
    const before=S.CELLS.slice();S.updateCells(dt);for(const c of S.CELLS)if(!seen.has(c)){seen.add(c);births++;}
    for(const c of before)if(S.CELLS.indexOf(c)<0){if(c.t<=S.SHWR.life){drop++;dropS=Math.max(dropS,c.s);}if(c.peak>0.99)grown++;}
    for(const c of S.CELLS)c.peak=Math.max(c.peak||0,c.s);}
  ok(births>0&&births<=eps+1&&births>0.85*eps,'a cell an episode at most: '+births+' cells for '+eps+' episodes in a year (v11.336: 4982 for 865; one begun while two live waits for the oldest to fade, and a later one takes its place)');
  ok(drop===0,'none taken away before its fade ends ('+drop+', strongest '+T(dropS)+'; v11.336: 1047 over half strength)');
  ok(grown>0.9*births-2,'nearly every cell grows full before it goes: '+grown+' of '+births);
  S.CELLS.length=0;}
// ---------- costs ----------
{let t0=process.hrtime.bigint();for(let i=0;i<10000;i++)S.cloudAt(i*0.3,-5,i*0.1,{x:0.3,y:0.8,z:0.2});const us=Number(process.hrtime.bigint()-t0)/1e4/1000;
  console.log('  cost: cloudAt '+us.toFixed(2)+' µs');ok(us<20,'the cost is small');}
console.log(failed?'sky: FAILED':'sky: ok');
process.exit(failed?1:0);
