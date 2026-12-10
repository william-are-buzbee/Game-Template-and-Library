// test/grove.js — the grove's builders and the scale figure (v11.297, src/grove.js): dev tools nothing in the game calls, so nothing else would notice them
// break. 1. Every form and frond builds from the kit (grow.js axis, bladeAt; parts.js) and lands in its triangle band (the 8 Dec mockups' counts, ±40%); the
// candelabra grid's corners differ as the knobs say (the thick trunk wider at the foot, the wide spread lower). 2. A plant moved by gvPut keeps its shape
// (the same triangles) and stands where it is put. 3. The figure is 1.75 m tall. 4. The strata (v11.301): every builder in its band (the stub's count when
// it was made, ±40%) and as tall as asked; a cylinder read back from its vertices (segOf) is the one made; a wood tree rebuilt (pagodaHost) stands at its
// matrix; the climbers hug the trunk they climb; the coat sits on the rain side. 5. The strand (v11.305): every builder in its band (the stub's count when it
// was made, ±40%; the stub's spheres are their grids of points, so a count can be fractional), and each the shape the trial says: the creeper and the mat lie
// on the ground they are given, sloped or flat; the spray shrub rises inland (+x); the leaning crown leans out to the sea (−x); the tree on stilts and the
// tidewood stand on roots that reach the ground, the tidewood's foot held off it; the wrack lies on the ground along its line. In --test.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__A={gvPagodaB,gvCandelabraB,gvCand,gvColonnadeB,gvFanB,gvWhorlB,gvRibbonB,gvPut,humanB,merge,mulberry,sampleH,gvTreeFanB,gvRosetteB,gvFixerB,gvClimbJB,gvClimbRB,gvCoat,pagodaHost,segOf,jSeg,V3,WIND_A,gvCreeperB,gvSucMatB,gvSprayB,gvCoastB,gvStiltB,gvTidewoodB,gvWrack};';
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
// 4. the strata (v11.301): the bands (the stub's counts, 9 Dec 2026), and the height asked
{const S=[['the trunked fan, 6.5 m',()=>Z.gvTreeFanB(R(1),6.5,0),1089,6.5,1.25],['the trunked fan forked once, 8 m',()=>Z.gvTreeFanB(R(2),8,1),1799,8,1.25],['forked twice, 9 m',()=>Z.gvTreeFanB(R(3),9,2),3735,9,1.3],
    ['the rosette tree young, 4.5 m',()=>Z.gvRosetteB(R(4),4.5,false),548,4.5,1.1],['the rosette tree old, 5.5 m',()=>Z.gvRosetteB(R(5),5.5,true),2842,5.5,1.1],['the emergent, parasol, 32 m',()=>Z.gvFixerB(R(6),32,0),38565,32,1.1],['the emergent, billowed, 32 m',()=>Z.gvFixerB(R(7),32,1),63723,32,1.1]];
  for(const [n,f,t,H,hk] of S){let k=0,b=null,e='';try{const g=Z.merge(f());k=g.attributes.position.count/3;b=box(g);}catch(x){e=' threw: '+x.message;}
    ok(!e&&k>t*0.6&&k<t*1.4&&b[4]>H*0.85&&b[4]<H*hk&&b[1]>-0.5,n+': '+Math.round(k)+' (~'+t+'), '+(b?b[4].toFixed(1):'?')+' m tall'+e);}}
// a cylinder read back from its vertices is the one made
{const P=[],a=Z.V3(1,2,3),b=Z.V3(2,5,3.5);Z.jSeg(P,a,b,0.3,0.2,5,[1,1,1]);const s=Z.segOf(P[0]);
  ok(s.a.distanceTo(a)<0.1&&s.b.distanceTo(b)<0.1&&Math.abs(s.r0-0.3)<0.01&&Math.abs(s.r1-0.2)<0.01,'segOf reads a segment back: '+[s.a,s.b].map(v=>v.x.toFixed(2)+','+v.y.toFixed(2)+','+v.z.toFixed(2)).join(' to ')+', r '+s.r0.toFixed(2)+' to '+s.r1.toFixed(2));}
// a wood tree rebuilt at a matrix; the climbers on it, the coat on its rain side
{const T3=global.THREE,m=new T3.Matrix4().compose(new T3.Vector3(5,2,-3),new T3.Quaternion(),new T3.Vector3(1,1,1)),A=Z.pagodaHost(1,m),T=A.T,top=T[T.length-1].p;
  ok(T.length>4&&T[0].p.distanceTo(Z.V3(5,2,-3))<0.3&&top.y>T[0].p.y+15&&A.B.length>10,'pagodaHost: the pagoda\'s trunk '+T.length+' points from '+T[0].p.y.toFixed(1)+' to '+top.y.toFixed(1)+' m, '+A.B.length+' limbs, its foot at the matrix');
  const axis=y=>{let i=0;while(i<T.length-2&&T[i+1].p.y<y)i++;const u=Math.max(0,Math.min(1,(y-T[i].p.y)/(T[i+1].p.y-T[i].p.y)));return {x:T[i].p.x+(T[i+1].p.x-T[i].p.x)*u,z:T[i].p.z+(T[i+1].p.z-T[i].p.z)*u,r:T[i].r+(T[i+1].r-T[i].r)*u};};
  for(const [n,P,f] of [['root-climber',Z.gvClimbJB(R(9),T,0.5),0.95],['rosette climber',Z.gvClimbRB(R(10),T,0.48),0.7]]){const a=Z.merge(P).attributes.position.array;let k=0,w=0,y1=-1e9;
    for(let i=0;i<a.length;i+=3){const q=axis(a[i+1]);k++;if(Math.hypot(a[i]-q.x,a[i+2]-q.z)-q.r<0.8)w++;y1=Math.max(y1,a[i+1]);}
    ok(w/k>f&&y1<top.y*0.65&&y1>top.y*0.4,'the '+n+' hugs the trunk: '+Math.round(w/k*100)+'% of it within 0.8 m of the bark, up to '+y1.toFixed(1)+' m of '+top.y.toFixed(1));}
  const tc=Math.atan2(-Math.cos(Z.WIND_A),-Math.sin(Z.WIND_A)),ux=Math.sin(tc),uz=Math.cos(tc),y0=Math.min(...A.B.map(s=>Math.min(s.a.y,s.b.y))),a=Z.merge(Z.gvCoat([],T,A.B,0.5,R(8))).attributes.position.array;let sx=0,sz=0,k=0;
  for(let i=0;i<a.length;i+=3){if(a[i+1]>=y0)continue;const q=axis(a[i+1]),dx=a[i]-q.x,dz=a[i+2]-q.z,l=Math.hypot(dx,dz)||1;if(l>q.r*1.5)continue;sx+=dx/l;sz+=dz/l;k++;}
  ok(k>200&&(sx*ux+sz*uz)/k>0.7,'the coat on the bole below the limbs faces the rain: its mean bearing · the windward '+((sx*ux+sz*uz)/k).toFixed(2)+' over '+k+' vertices');}
// 5. the strand (v11.305): the bands (the stub's counts, 10 Dec 2026), and the shapes
{const g0=()=>0,gs=(x,z)=>0.3*x,arr=P=>Z.merge(P).attributes.position.array,band=(n,P,t)=>{let k=0,e='';try{k=Z.merge(P).attributes.position.count/3;}catch(x){e=' threw: '+x.message;}ok(!e&&k>t*0.6&&k<t*1.4,n+': '+Math.round(k)+' triangles (~'+t+')'+e);};
  band('the creeper',Z.gvCreeperB(R(1),3,g0),1003);band('the succulent mat',Z.gvSucMatB(R(2),1,g0),4267);band('the spray shrub',Z.gvSprayB(R(3),1.4,g0),17148);
  band('the leaning crown',Z.gvCoastB(R(4),9,g0),37088);band('the tree on stilts',Z.gvStiltB(R(5),7,g0),5413);band('the tidewood re-read',Z.gvTidewoodB(R(6),6,g0),25439);
  for(const [n,P,gh,top] of [['the creeper on a slope of 0.3',Z.gvCreeperB(R(1),3,gs),gs,0.35],['the succulent mat on a slope of 0.3',Z.gvSucMatB(R(2),1,gs),gs,0.2]]){const a=arr(P);let lo=1e9,hi=-1e9;
    for(let i=0;i<a.length;i+=3){const d=a[i+1]-gh(a[i],a[i+2]);lo=Math.min(lo,d);hi=Math.max(hi,d);}ok(lo>-0.12&&hi<top,n+' lies on it: '+lo.toFixed(2)+' to '+hi.toFixed(2)+' m over the ground');}
  {const a=arr(Z.gvSprayB(R(3),1.4,g0));let s=0,l=0;for(let i=0;i<a.length;i+=3){if(a[i]<-0.8)s=Math.max(s,a[i+1]);if(a[i]>0.8)l=Math.max(l,a[i+1]);}ok(l>s*1.4,'the spray shrub rises inland: '+s.toFixed(2)+' m tall on the sea side, '+l.toFixed(2)+' m inland');}
  {const a=arr(Z.gvCoastB(R(4),9,g0));let x=0,k=0;for(let i=0;i<a.length;i+=3)if(a[i+1]>4){x+=a[i];k++;}ok(k>0&&x/k<-1.5,'the leaning crown leans to the sea: its crown\'s centre '+(x/k).toFixed(2)+' m out over the strand');}
  for(const [n,P,foot] of [['the tree on stilts',Z.gvStiltB(R(5),7,g0),0.03],['the tidewood re-read',Z.gvTidewoodB(R(6),6,g0),0.3]]){const a=arr(P);let far=0,near=1e9;
    for(let i=0;i<a.length;i+=3){const r=Math.hypot(a[i],a[i+2]);if(a[i+1]<0.05)far=Math.max(far,r);if(a[i+1]<0.4)near=Math.min(near,r);}
    ok(far>0.9&&near>foot,n+' stands on roots: they reach the ground '+far.toFixed(2)+' m out, nothing within '+near.toFixed(2)+' m of its axis below 0.4 m');}
  {const C=[];for(let i=0;i<40;i++)C.push([i*0.7,0.3*i*0.7,0,0,1]);const a=arr(Z.gvWrack([],C,(x,z)=>0.3*x,R(7)));let lo=1e9,hi=-1e9,x0=1e9,x1=-1e9;
    for(let i=0;i<a.length;i+=3){const d=a[i+1]-0.3*a[i];lo=Math.min(lo,d);hi=Math.max(hi,d);x0=Math.min(x0,a[i]);x1=Math.max(x1,a[i]);}
    ok(lo>-0.15&&hi<0.6&&x1-x0>25,'the wrack lies along its line: '+lo.toFixed(2)+' to '+hi.toFixed(2)+' m over the ground, '+(x1-x0).toFixed(1)+' m of it');}}
log(fails?'grove: '+fails+' FAILED':'grove: ok');process.exit(fails?1:0);
