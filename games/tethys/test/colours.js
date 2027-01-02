// test/colours.js — the colour audit's rules (v11.509): a colour has its cause in the world. 1. The light through a crest is what a few metres of sea pass: paler where thinner, a turquoise and never a strong mint.
// 2. On a clear evening the haze along the ray has taken less than the sun has over the sky (e^11.5) at every height, so the disc keeps its brightness to the horizon; in thick air it does not. 3. A low sun's light is the
// yellow-orange clear air leaves, not red. 4. A cloud is lit from below by pale floors alone: the atoll's sand, none of the first coast's black sand and lava, soft at its edge. 5. A bark has its own colour, no leaf's tint on
// it, and a wood's barks are one family. 6. An underside is lit by what lies below it: the sea in the column coast's cave, soil on the land, and the one goes over into the other without a step.
// 7. Under a low sun the shade is lit by the sky, as light as noon's or a little more; noon, dusk, night and an eclipse are as they were.
// 8. Rust lies in the land's hollows and on some faces of its stones, never on a slope, a rise or young lava. 9. The columns are the other cliffs' basalt. 10. The clear shallows are the half step to what clear sea passes, and the deep is what it was. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__C={MIST_P,SKY,camera,uSunG,sunGlare,SUN_R,CREST,SUN_DISC,HAZE,CLOUD_H,CLOUD_T,SKYC,LAG,LAG_N,LAG_DATA,lagGlow,sample,sampleH,WOOD_BARK,woodCols,WOOD_C,BARK_GLSL,BELOW,belowStep,wmFill,WM_N,WM_A,WM_I0,WM_J0,WM_T,airShade,twilAt,smooth,STARL,RUST,loadChunkNow,chunks,ckey,cellOf,rocksGen,CCR,ROCK,WCOL,wcolAt,SUB_COL,SHORE_SAND,CLDT,cldJump,CLOCK_RATE};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-colours-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const Z=global.__C;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('colours: the colour audit\'s rules');
// OKLab: [lightness, chroma, hue in degrees] of a colour as the screen has it
const lin=v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4),lch=c=>{const r=lin(c[0]),g=lin(c[1]),b=lin(c[2]),l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459429*b),m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b),s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b),
  A=1.9779984951*l-2.4285922050*m+0.4505937099*s,B=0.0259040371*l+0.7827717662*m-0.8086757660*s;return [0.2104542553*l+0.7936177850*m-0.0040720468*s,Math.hypot(A,B),(Math.atan2(B,A)*180/Math.PI+360)%360];};
// 1. the crest
{const C=Z.CREST,thru=d=>C.K.map(k=>Math.exp(-k*d)),foot=lch(thru(C.s[0])),top=lch(thru(C.s[1]));
  ok(C.s[1]<C.s[0]&&top[1]<foot[1]&&C.s[0]<=C.cap&&C.s[0]<=10,'a crest\'s light crosses '+C.s[1]+' m of sea at its top and '+C.s[0]+' at its foot, and is palest where it is thinnest (chroma '+top[1].toFixed(3)+' and '+foot[1].toFixed(3)+')');
  ok(top[2]>195&&foot[2]<225&&foot[1]<0.13,'white light comes through it turquoise, hue '+top[2].toFixed(0)+' at the top and '+foot[2].toFixed(0)+' at the foot (a low sun\'s takes it toward sea-green); to v11.498 one green for every sea, hue '+lch([0.16,0.62,0.52])[2].toFixed(0)+' at chroma '+lch([0.16,0.62,0.52])[1].toFixed(2));
  ok(1/C.knee<=0.4,'and however strong the sun behind it, it adds no more than '+(1/C.knee).toFixed(2)+' of white: no neon toward a low sun');}
// 2. the sun's disc in the haze
{const H=Z.HAZE,tau=(deg,salt)=>H.dens*salt*(Z.CLOUD_H+H.cl*Z.CLOUD_T)/Math.max(Math.sin(deg*Math.PI/180),0.012)+0,D=Z.SUN_DISC.air,clear=[0,0.5,1,3].map(a=>tau(a,1.25)),thick=tau(1,4);
  ok(clear[0]<Math.log(1e5)&&Math.max(...clear)<(D[0]+D[1])/2,'a clear evening\'s haze takes e^'+clear.map(v=>v.toFixed(1)).join(', e^')+' of the sun at 0, 0.5, 1 and 3 degrees: less than the e^11.5 it has over the sky, so the disc holds (SUN_DISC.air '+D.join(', ')+')');
  ok(thick>D[1],'air three times as thick takes e^'+thick.toFixed(1)+' at 1 degree, and the sun is the dull orange disc of a hazy evening');
  const g=(x,z,deg)=>{const y=Math.sin(deg*Math.PI/180),c=Math.sqrt(1-y*y);Z.SKY.eclS=0;Z.camera.position.set(x,8,z);Z.SKY.sun.set(-c*Math.cos(0.17),y,c*Math.sin(0.17));Z.sunGlare(Z.SKY);return Z.uSunG.value;},P0=Z.MIST_P.slice();Z.MIST_P.set([1.12e-4,0.56e-4,0.4e-4,0.25]);const bay=[30,20,3,1,-1].map(d=>g(-18720,9560,d)),beh=[3,1].map(d=>g(36000,-32000,d));Z.MIST_P[0]*=4;Z.MIST_P[1]*=4;const hazy=g(-18720,9560,2);Z.MIST_P.set(P0);
  ok(bay[0]===0&&bay[1]>0&&bay[2]===1&&bay[3]===1&&bay[4]===0,'over open sea its glare is there from about 24 degrees down to the horizon, and not at 30 or below it ('+bay.map(v=>v.toFixed(2)).join(', ')+')');
  ok(beh[0]===1&&beh[1]===0,'where a mountain 58 km off stands 2.2 degrees high, unseen in the haze, the glare goes when the sun is behind it');ok(hazy<0.5,'in air four times as thick there is little of it at 2 degrees: '+hazy.toFixed(2));}
// 3. the low sun's light
{const k=Z.SKYC.find(e=>e[0]===0.06),h=lch(k[4])[2];ok(h>62&&h<80,'the light of a sun 3.4 degrees up is hue '+h.toFixed(0)+' (clear air leaves 72; to v11.498 '+lch([1,0.62,0.32])[2].toFixed(0)+')');}
// 4. the floors that light a cloud
{let at=0,n=0,st=0,m=0,sm=0;for(let x=-2000;x<=2000;x+=100)for(let z=-2000;z<=2000;z+=100){const a=Z.sample(36506+x,-13096+z);if(a.h<-1&&a.h>-24){n++;at+=Z.lagGlow(a);}const b=Z.sample(4985+x,510+z);if(b.h<-1&&b.h>-24){m++;sm+=Z.lagGlow(b);st=Math.max(st,Z.lagGlow(b));}}
  ok(n>50&&at/n>0.12,'the atoll\'s shallows light the cloud over them: '+(at/n).toFixed(2)+' on the mean of '+n+' points');ok(m>20&&sm/m<0.15*at/n,'the first coast\'s, over black sand and lava, do not: '+(sm/m).toFixed(3)+' on the mean of '+m+' points, '+st.toFixed(2)+' at a pocket of its reefs\' crumbs');
  const i0=(Z.WM_N>>1)-64;Z.LAG_DATA.fill(7);Z.wmFill(i0,i0+64,i0,i0+64,1);let wrote=0,bad=0;for(let j=0;j<8;j++)for(let i=0;i<8;i++){const k=((i0/8+j)*Z.LAG_N+i0/8+i)*4,x=Z.WM_A+(Z.WM_I0+i0+i*8+0.5)*Z.WM_T,z=Z.WM_A+(Z.WM_J0+i0+j*8+0.5)*Z.WM_T;wrote++;if(Z.LAG_DATA[k]!==Math.round(255*Z.lagGlow(Z.sample(x,z))))bad++;}
  ok(wrote===64&&bad===0&&i0%8===0,'its map has a texel for every eight of the water map\'s, from the point they share ('+bad+' of '+wrote+' not)');
  const P={clk:19},j=h=>Z.cldJump(P,h);ok(j(34)&&!j(34)&&!j(34+Z.CLOCK_RATE*0.25)&&j(26.5)&&!j(26.5),'when the clock jumps the clouds are drawn afresh, or the hour before stays on their edges for twenty frames; a slow frame, a quarter of a second, is no jump');}
// 5. the bark
{const B=Z.WOOD_BARK.map(b=>lch(b.bark)),own=Z.WOOD_BARK.every((b,i)=>{const C=Z.woodCols(i);return ['bark','node','shed'].every(k=>C[k].every((v,c)=>v===-b[k][c]));});
  ok(own&&/vColor\.g<0\.0/.test(Z.BARK_GLSL)&&/instanceColor/.test(Z.BARK_GLSL),'the bark, its nodes and its stubs are colours of their own in every form, and the shader takes the leaves\' tint off them');
  ok(B.every(b=>b[1]<0.05&&b[2]>70&&b[2]<110),'the four barks are one family: hue '+B.map(b=>b[2].toFixed(0)).join(', ')+', chroma '+B.map(b=>b[1].toFixed(3)).join(', '));}
// 6. the light from below
{const S=Z.belowStep,sea=S(2071,1829,0,true),land=S(696,826,0,true);ok(sea>0.5,'in the column coast\'s cave '+(sea*100).toFixed(0)+'% of what lies below is sea');ok(land===0,'in the coast wood none of it is');
  let w=S(4880,470,0,true),most=0,last=w;for(let f=0;f<60*40;f++){w=S(4880+f/60*6,470+f/60*3,1/60,false);most=Math.max(most,Math.abs(w-last));last=w;}ok(most<0.03&&last>0.5,'walked from the land into the sea at 7 m/s it goes over by '+(most*100).toFixed(1)+'% a frame at the most, to '+(last*100).toFixed(0)+'% sea');}
// 7. the shade under a low sun
{const sky=(deg,ecl)=>{const a=Math.sin(deg*Math.PI/180),d=Z.smooth(-0.12,0.05,a)*0.28+Z.smooth(0,0.4,a)*0.72,dayK=d*(1-0.97*ecl),K={sunAlt:a,eclS:ecl,moonL:0,dayK,twil:Z.twilAt(a,dayK)*(1-ecl)};return [Math.pow(K.dayK+K.twil+(1-K.dayK)*Z.STARL,0.85),Z.airShade(K)];},at=d=>{const q=sky(d,0);return q[0]*q[1];};
  const day=[20,15,10,6,4.1].map(at),x4=sky(4,0)[1];ok(x4>1.9&&x4<3.3&&day.every((v,i)=>v>=1&&v<1.35&&(!i||v>=day[i-1])),'with the sun 4 degrees up the sky fills a shade '+x4.toFixed(2)+' times as much as to v11.498, when it had '+(sky(4,0)[0]*100).toFixed(0)+'% of noon\'s; from 24 degrees down to 4 a shade has what it has at noon and a little more the lower the sun ('+day.map(v=>(v*100).toFixed(0)).join(', ')+'% at 20, 15, 10, 6 and 4)');
  ok([90,40,24,-2.1,-4,-8,-30].every(d=>sky(d,0)[1]===1)&&Math.abs(sky(69,0.9)[1]-1)<1e-9,'from 24 degrees up and from 2 under the horizon down it is to the digit what it was, and at noon in an eclipse too; between, '+[1,0,-1].map(d=>'x'+sky(d,0)[1].toFixed(2)).join(', ')+' at 1, 0 and -1 degrees');
  let step=0,l=at(-3);for(let d=-3;d<30;d+=0.05){const v=at(d);step=Math.max(step,v-l);l=v;}ok(step<0.015,'and it goes over without a step: '+(step*100).toFixed(1)+'% of noon\'s in a twentieth of a degree at the most, '+(0.05*14).toFixed(1)+' s');}
// 8. the rust
{const R=Z.RUST,cell=(x,z)=>{const i=Z.cellOf(x),j=Z.cellOf(z);Z.loadChunkNow(i,j);return Z.chunks.get(Z.ckey(i,j));},rust=(x,z)=>{const c=cell(x,z),g=c.terrain.geometry.attributes,A=g.aSand.array,B=g.aRock.array,P=g.position.array,o={land:0,half:0,some:0,high:0,low:1e9,n:0};
    for(let v=0;v<P.length/3;v++){if(B[v*4+3]!==90)continue;o.land++;const q=A[v*4+3]/255;if(q>0.03)o.some++;if(q>0.5){o.half++;if(o.n<400){o.n++;const X=P[v*3]+c.ox,W=P[v*3+2]+c.oz,d=(Z.sampleH(X+18,W)+Z.sampleH(X-18,W)+Z.sampleH(X,W+18)+Z.sampleH(X,W-18))/4-P[v*3+1];o.low=Math.min(o.low,d);}}}return o;};
  const a=rust(4880,470),b=rust(4650,300),y=rust(-18738,9240),s=(a.half+b.half)/(a.land+b.land);
  ok(s>0.03&&s<0.12&&Math.min(a.low,b.low)>0.3,'on the starting land '+(s*100).toFixed(1)+'% of the points are rusted by half or more (to v11.498 the noise had 25% of them), and each of those lies at least '+Math.min(a.low,b.low).toFixed(2)+' m under what is 18 m round it');
  ok(y.land>1000&&y.half===0,'on the first bay\'s young lava, 150 to 6,000 years old, none of '+y.land);
  let land=0,ru=0,sea=0,bad=0;for(const [x,z] of [[-33005,-21006],[1750,1500],[4650,300]])for(let d=0;d<9;d++){const g=Z.rocksGen(Z.cellOf(x)+d%3-1,Z.cellOf(z)+(d/3|0)-1);let r;do r=g.next();while(!r.done);for(const b of r.value){if(/^(scree|washed|flowrock|surfrock)$/.test(b.f.id)){land++;if(b.ru){ru++;if(b.f.id==='surfrock')bad++;}}else{sea++;if(b.ru)bad++;}}}
  ok(land>100&&ru/land>0.05&&ru/land<0.6&&bad===0&&R.face<0.5,ru+' of '+land+' stones on land have it, each on about '+(R.face*100).toFixed(0)+'% of its faces; none of '+sea+' in the sea and none the surf has thrown up');}
// 9. the columns
{const F=lch(Z.ROCK.flow),C=Z.CCR,q=['side','ent','top'].map(k=>lch(C[k])),old=[[0.66,0.685,0.72],[0.78,0.755,0.70],[0.70,0.68,0.61]].map(lch);
  ok(q.every(c=>Math.abs(c[0]-F[0])<0.1&&c[1]<0.03),'the columns\' sides, their upper third and their tops are the other cliffs\' basalt, lightness '+q.map(c=>c[0].toFixed(2)).join(', ')+' against '+F[0].toFixed(2)+' (to v11.498 '+old.map(c=>c[0].toFixed(2)).join(', ')+')');
  ok(C.cut[0]*1.5<C.side[0]*0.6&&C.sky[0]/C.sky[1]<0.45,'and a joint still reads: the line under the upper third is '+(C.cut[0]*1.5/C.side[0]*100).toFixed(0)+'% as light as the side, a column that sees no sky '+(C.sky[0]/C.sky[1]*100).toFixed(0)+'% of one that sees all');}
// 10. the clear shallows
{const was=[[0,[0.10,0.46,0.58]],[20,[0.10,0.42,0.52]],[60,[0.09,0.34,0.40]]],all=[[0,[0.08,0.43,0.62]],[20,[0.08,0.39,0.56]],[60,[0.07,0.31,0.45]]];
  ok(was.every(([d,c],i)=>c.every((v,k)=>Math.abs(Z.wcolAt(d)[k]-(v+all[i][1][k])/2)<0.006)),'the water at 0, 20 and 60 m is half-way from what it was to what the audit\'s picture had: hue '+was.map(([d])=>lch(Z.wcolAt(d))[2].toFixed(0)).join(', ')+' (it was '+was.map(e=>lch(e[1])[2].toFixed(0)).join(', ')+', the picture '+all.map(e=>lch(e[1])[2].toFixed(0)).join(', ')+')');
  ok(JSON.stringify(Z.WCOL.slice(3))==='[[150,[0.07,0.26,0.36]],[250,[0.05,0.2,0.32]]]','at 150 m and deeper it is what it was');const sd=lch(Z.SUB_COL[1]),bc=lch(Z.SHORE_SAND.reef);ok(sd[1]<0.085&&Math.abs(sd[2]-bc[2])<15,'the reef\'s sand is one sand under water and on the beach, hue '+sd[2].toFixed(0)+' and '+bc[2].toFixed(0)+', chroma '+sd[1].toFixed(3)+' and '+bc[1].toFixed(3)+' (it was '+lch([0.70,0.66,0.48])[1].toFixed(3)+' and '+lch([0.80,0.75,0.60])[1].toFixed(3)+')');}
log(fails?'colours: '+fails+' FAILED':'colours: all ok');process.exit(fails?1:0);
