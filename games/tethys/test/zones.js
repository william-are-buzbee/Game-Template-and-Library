// test/zones.js — the forest's zones' colours (v11.293, LAND.md "The zones' colours"; world.js WOOD_Z, woodAt; scene.js WOOD_DEC; chunks.js
// woodPick). 1. The canopy's colour goes to the shaders as three bytes in one float: the shader's decode, run here as JavaScript in single
// precision (every step a power of two or an integer), gives back every byte exactly. 2. On the tallest island's windward flank: the wet forest
// below the cloud base is the leaf; the cloud band (CLOUD_H to the inversion) darker by the moss and the small leaves, by 5–20%; over the inversion
// greyer (its saturation under 0.8 of the leaf's) — and the trees take the crown (woodPick's tint over its pick is the crown over the leaf). 3. A
// tree differs from its neighbour in brightness alone: one shake for all three channels (v11.NNN, the colour audit; to v11.498 each channel had its own, in proportion to the
// crown's saturation, so a green wood's trunks were lilac, pink and green side by side and this asked for that proportion). In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__Z={ISLANDS,sample,sampleH,woodAt,woodPick,_wd,FI,NF,CLOUD_H,CLOUD_T,WOOD_C,WOOD_Z,WOOD_DEC,FLORA_BY_ID};';
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-zones-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');
const log=console.log;console.log=()=>{};console.warn=()=>{};require('./stub.js');require(tmp);console.log=log;
const Z=global.__Z;let fails=0;const ok=(c,m)=>{log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++;};
log('zones: the forest\'s zones\' colours');
// 1. the bytes, through the shader's own arithmetic
{const g=Z.WOOD_DEC.match(/floor\(aWood\.w\*([0-9.]+)\).*?floor\(wpQ\*([0-9.]+)\)/),k1=Math.fround(+g[1]),k2=Math.fround(+g[2]),F=Math.fround;let bad=0,n=0;
  for(let r=0;r<256;r+=3)for(let gg=0;gg<256;gg+=5)for(let b=0;b<256;b+=7){n++;const p=F(r*65536+gg*256+b),R=Math.floor(F(p*k1)),Q=F(p-F(R*65536)),G=Math.floor(F(Q*k2)),B=F(Q-F(G*256));if(R!==r||G!==gg||B!==b)bad++;}
  ok(k1===1/65536&&k2===1/256&&bad===0,n+' colours packed and unpacked by the shader\'s steps in single precision, '+bad+' wrong (its constants 1/65536 and 1/256 exact)');}
// 2. the tallest island's windward flank
{let R=null,top=-1;for(const r of Z.ISLANDS){if(!r.land||!r.land.r)continue;const h=Z.sampleH(r.x,r.z);if(h>top){top=h;R=r;}}
  const f=new Float32Array(Z.NF),o=new Float32Array(4),L=Z.WOOD_C.leaf,inv=Z.CLOUD_H+Z.CLOUD_T,lum=c=>0.2126*c[0]+0.7152*c[1]+0.0722*c[2],sat=c=>(Math.max(...c)-Math.min(...c))/Math.max(...c);
  let best=null;for(let a=0;a<32;a++){const t=a/32*2*Math.PI,x=R.x+Math.cos(t)*4000,z=R.z+Math.sin(t)*4000;Z.sample(x,z,f);if(!best||f[Z.FI.expo]>best.e)best={t,e:f[Z.FI.expo]};}
  const wet=[],cloud=[],high=[];let tree=0,treeBad=0;
  for(let d=0;d<60000;d+=150){const x=R.x+Math.cos(best.t)*d,z=R.z+Math.sin(best.t)*d,s=Z.sample(x,z,f),h=s.h;if(h<0)break;if(f[Z.FI.young]>0.02)continue;
    const c=Z.woodAt(x,z,h,0.1,f,o,0);if(c<0.5)continue;const cr=Array.from(Z._wd.c);
    const p=o[3],pr=Math.floor(p/65536),pq=p-pr*65536,pg=Math.floor(pq/256),pc=[pr/255,pg/255,(pq-pg*256)/255];
    for(let i=0;i<3;i++)if(Math.abs(pc[i]-cr[i]*Z.WOOD_Z.can[i])>0.5/255+1e-6)treeBad++;
    const W=Z.woodPick(Z.FLORA_BY_ID.platewood,7,11,d,Z._wd.c),t0=Z.FLORA_BY_ID.platewood.tints;tree++;if(!t0.some(t=>[0,1,2].every(i=>Math.abs(W.c[i]-t[i]*cr[i]/L[i])<1e-9)))treeBad++;
    if(h>200&&h<Z.CLOUD_H-200&&Z._wd.r>0.85)wet.push(cr);else if(h>Z.CLOUD_H+200&&h<inv-150)cloud.push(cr);else if(h>inv+300)high.push(cr);}
  const mean=A=>[0,1,2].map(i=>A.reduce((s,c)=>s+c[i],0)/Math.max(1,A.length));const mw=mean(wet),mc=mean(cloud),mh=mean(high);
  ok(wet.length>5&&[0,1,2].every(i=>Math.abs(mw[i]-L[i])<0.01),R.id+' ('+top.toFixed(0)+' m), its windward flank: '+wet.length+' wet points below the cloud base, their crown the leaf ['+mw.map(v=>v.toFixed(3)).join(', ')+']');
  const dk=1-lum(mc)/lum(L);ok(cloud.length>5&&dk>0.05&&dk<0.2,cloud.length+' points in the cloud band, the crown '+(dk*100).toFixed(0)+'% darker than the leaf (moss and small leaves; 5–20%)');
  ok(high.length>0&&sat(mh)<0.8*sat(L),high.length+' points over the inversion, the crown\'s saturation '+sat(mh).toFixed(2)+' against the leaf\'s '+sat(L).toFixed(2)+' (the hairs grey it; under 0.8 of it)');
  ok(tree>20&&treeBad===0,tree+' trees picked along it: each one\'s tint its pick × the crown over the leaf, and the shell\'s bytes the crown × can within half a byte ('+treeBad+' not)');}
// 3. the shake is brightness, whatever the crown
{const P=Z.FLORA_BY_ID.platewood,L=Z.WOOD_C.leaf,g=[0.4,0.41,0.38];let same=0,flat=0,lo=9,hi=0;const n=200;
  for(let k=0;k<n;k++){const a=Z.woodPick(P,3,5,k,L),ja=a.j.slice();const b=Z.woodPick(P,3,5,k,g),jb=b.j.slice();
    if(Math.abs((ja[0]+ja[1]+ja[2])-(jb[0]+jb[1]+jb[2]))<1e-12)same++;if([ja,jb].every(j=>j[0]===j[1]&&j[1]===j[2]))flat++;lo=Math.min(lo,ja[0]);hi=Math.max(hi,ja[0]);}
  ok(same===n&&flat===n&&lo>=0.85&&hi<=1.1&&hi-lo>0.2,n+' trees: lighter or darker and never another hue, in a green crown and a grey one ('+flat+'), the same tree by the same amount in both ('+same+'); '+lo.toFixed(2)+' to '+hi.toFixed(2));}
log(fails?'zones: '+fails+' FAILED':'zones: all ok');process.exit(fails?1:0);
