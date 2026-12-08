// test/grove.js — the grove's builders and the scale figure (v11.297, src/grove.js): dev tools nothing in the game calls, so nothing else would notice them
// break. 1. Every form and frond builds from the kit (grow.js axis, bladeAt; parts.js) and lands in its triangle band (the 8 Dec mockups' counts, ±40%); the
// candelabra grid's corners differ as the knobs say (the thick trunk wider at the foot, the wide spread lower). 2. A plant moved by gvPut keeps its shape
// (the same triangles) and stands where it is put. 3. The figure is 1.75 m tall. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__A={gvPagodaB,gvCandelabraB,gvCand,gvColonnadeB,gvFanB,gvWhorlB,gvRibbonB,gvPut,humanB,merge,mulberry,sampleH};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-grove-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const Z=global.__A;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('grove: the trial\'s builders and the scale figure');
const R=s=>Z.mulberry(s),box=g=>{const a=g.attributes.position.array;const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=0;i<a.length;i+=3)for(let k=0;k<3;k++){if(a[i+k]<b[k])b[k]=a[i+k];if(a[i+k]>b[k+3])b[k+3]=a[i+k];}return b;};
const tris=P=>Z.merge(P).attributes.position.count/3;
// 1. the bands (the mockups' counts, 8 Dec 2026)
const cases=[['pagoda, jointed, 24 m',()=>Z.gvPagodaB(R(1),24,true),6900],['pagoda, smooth, 24 m',()=>Z.gvPagodaB(R(2),24,false),2900],['candelabra, the mockup\'s',()=>Z.gvCandelabraB(R(4),18,true,Z.gvCand(0,0)),7700],
  ['colonnade, jointed, 20 m',()=>Z.gvColonnadeB(R(7),20,true,()=>0),19600],['fan brake',()=>Z.gvFanB(R(10),1),460],['whorl herb',()=>Z.gvWhorlB(R(13),1),2100],['split ribbon',()=>Z.gvRibbonB(R(14),1),130]];
for(const [n,f,t] of cases){let k=0,e='';try{k=tris(f());}catch(x){e=' threw: '+x.message;}ok(!e&&k>t*0.6&&k<t*1.4,n+': '+Math.round(k)+' triangles (the mockup\'s ~'+t+')'+e);}
// the grid's corners: [trunk][spread] — the thickest trunk's foot wider, the widest spread's crown lower for its width
{const geo=(c,s)=>Z.merge(Z.gvCandelabraB(R(40),16,true,Z.gvCand(c,s))),foot=g=>{const A=g.attributes.position.array;let m=0;for(let i=0;i<A.length;i+=3)if(A[i+1]<1)m=Math.max(m,Math.hypot(A[i],A[i+2]));return m;},sh=g=>{const b=box(g);return (b[4]-b[1])/Math.max(b[3]-b[0],b[5]-b[2]);};
  const a=geo(0,0),t=geo(2,0),w=geo(0,2);
  ok(foot(t)>foot(a)*1.6,'the candelabra grid: the thickest trunk\'s foot '+foot(t).toFixed(2)+' m out against the mockup\'s '+foot(a).toFixed(2));
  ok(sh(w)<sh(a)*0.85,'the widest spread a lower crown for its width: height over width '+sh(w).toFixed(2)+' against the mockup\'s '+sh(a).toFixed(2)+' (fewer limbs, turned out)');}
// 2. gvPut: the same triangles, moved and turned to where it is put, on the ground there
{const x=37120,z=-20480,L=[],P=Z.gvFanB(R(10),1),n0=tris(Z.gvFanB(R(10),1));Z.gvPut(L,P,x+5,z+3,1.1,x,z,0);const g=Z.merge(L),bb=box(g),h=Z.sampleH(x+5,z+3);
  ok(g.attributes.position.count/3===n0&&bb[0]>5-1.5&&bb[3]<5+1.5&&bb[2]>3-1.5&&bb[5]<3+1.5&&Math.abs(bb[1]-h)<0.3,'a fan brake put 5 m east and 3 m south of the grove\'s origin: '+n0+' triangles, its box x '+bb[0].toFixed(1)+'…'+bb[3].toFixed(1)+', z '+bb[2].toFixed(1)+'…'+bb[5].toFixed(1)+', its foot at '+bb[1].toFixed(2)+' on ground at '+h.toFixed(2));}
// 3. the figure
{const bb=box(Z.humanB());ok(Math.abs(bb[4]-1.75)<0.03&&Math.abs(bb[1])<0.01&&bb[3]-bb[0]<0.7,'the scale figure: '+bb[1].toFixed(2)+' to '+bb[4].toFixed(2)+' m tall, '+(bb[3]-bb[0]).toFixed(2)+' m across the arms');}
log(fails?'grove: '+fails+' FAILED':'grove: ok');process.exit(fails?1:0);
