// test/block.js — the reef's blocks (v11.438; world.js RB, rbBed, rbAt; src/block.js; CORAL.md "The big shapes"). 1. The rule: some stand, on ground the rule allows, none over the lowest tide or past the bay; both shapes, the flat tops all at one level; the same whatever is asked first; the ground's rise, sand and shade. 2. The shape: closed enough to
// swim under and not into — faces whole, their normals of length one, each under its own height; 3. A cell: built twice the same to the bit, one draw, its bodies in its neighbour's hash too. 4. A body: held on a ledge, kept out of a trunk, free under a ledge.
const fs=require('fs'),path=require('path'),os=require('os'),ROOT=path.join(__dirname,'..');
const O=fs.readFileSync(ROOT+'/src/order.txt','utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');let js=O.map(n=>fs.readFileSync(ROOT+'/src/'+n+'.js','utf8')).join('\n');
js+='\nglobal.__C={sample,sampleH,RF,RB,RB_M,RB_N,RB_L,RB_H,FI,rbEach,rbBed,rbAt,rbKeep,rbBuild,reefPlace,reefAt,solidPush,CELL,chunks,cellOf,ckey,loadChunkNow,unloadChunk,V3};';
process.env.PICK='1';const log=console.log;console.log=()=>{};require('./stub.js');
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'tethys-block-')),'bundle.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');require(tmp);console.log=log;const Z=global.__C,{RF,RB,FI}=Z;
let fails=0;const ok=(c,s)=>{log((c?'  ok   ':'  FAIL ')+s);if(!c)fails++;};log('block: the reef\'s big shapes');
// ---- 1. the rule ----
const [X0,Z0,R0]=RF.at[0],all=()=>{const L=[];Z.rbEach(X0-R0,Z0-R0,X0+R0,Z0+R0,b=>L.push(b));return L;},L=all(),mush=L.filter(b=>b.k===1),ring=L.filter(b=>b.k===2),shelf=L.filter(b=>!b.k),big=L.filter(b=>b.R>5);
ok(L.length>=15&&mush.length>=5&&shelf.length>=5&&big.length>=5,L.length+' blocks in the bay: '+mush.length+' flat-topped, '+shelf.length+' of shelves, '+big.length+' of them over ten metres wide');
ok(ring.length===1&&ring[0].R>13&&ring[0].st.length>=5&&!L.some(b=>b!==ring[0]&&Math.hypot(b.x-ring[0].x,b.z-ring[0].z)<b.R+ring[0].R+1),'and one old ring, '+(ring[0].R*2).toFixed(0)+' m across on '+ring[0].st.length+' legs, clear of every other');
const top=b=>b.y+b.m*0.8+b.H;
ok(L.every(b=>Z.reefPlace(b.x,b.z)>0&&-b.y>=RB.d[0]&&-b.y<=RB.d[1]&&b.sl<=RB.slope),'each on ground the rule allows');
ok(L.every(b=>top(b)<=RB.top+1e-6),'none over the lowest tide (the highest top at '+Math.max(...L.map(top)).toFixed(2)+' m)');
{const T=mush.concat(ring).filter(b=>b.H<RB.tall-0.01).map(top);ok(Math.max(...T)-Math.min(...T)<1e-6,'every flat top at one level, '+T[0].toFixed(2)+' m');}
{let n=0;for(let i=0;i<L.length;i++)for(let j=0;j<i;j++)if(Math.hypot(L[i].x-L[j].x,L[i].z-L[j].z)<(L[i].R+L[j].R)*0.6)n++;ok(n===0,'none stands in another');}
{const key=b=>[b.x,b.z,b.y,b.R,b.H,b.k,b.seed].join(),a=L.map(key).join(';');Z.RB_M.clear();Z.RB_N.clear();Z.RB_H.clear();Z.RB_L.i=NaN;const o=Z.reefAt(X0+20,Z0+60,-9,Z.sample(X0+20,Z0+60).f),c0=o.c,k0=Array.from(o.k).join();Z.rbBed(Math.floor((X0+R0)/RB.bed)-3,Math.floor((Z0+R0)/RB.bed)-3);Z.rbBed(Math.floor(X0/RB.bed),Math.floor(Z0/RB.bed)+1);
  ok(o.c===c0&&Array.from(o.k).join()===k0,'finding a bed leaves the reef\'s last answer as it was');for(let k=0;k<200;k++)Z.sampleH(X0+R0-k*2.7,Z0-R0+k*2.7);ok(all().map(key).join(';')===a,'the same blocks whatever is asked first');}
{const b=big.filter(b=>b.k<2).sort((p,q)=>p.sl-q.sl)[0],at=(d,a)=>{const o=Z.rbAt(b.x+Math.cos(a)*d,b.z+Math.sin(a)*d);return {up:o.up,sand:o.sand,shade:o.shade,in:o.in};},m=at(0,0),e=[0,1,2,3,4,5].map(a=>at(b.R*1.08,a)),far=Z.rbAt(X0+R0*4,Z0);
  ok(m.up>0.4&&m.up<1.6&&m.in&&m.shade<0.45,'the ground rises '+m.up.toFixed(2)+' m to a foot, dark under it');ok(e.filter(o=>o.sand>0.5).length>=4,'bare sand round it');ok(far.up===0&&far.sand===0&&far.shade===1&&!far.in,'and nothing where there is no block');
  const s=Z.sample(b.x+b.R*1.05,b.z);ok(Z.rbKeep(b.x,b.z)&&s.f[FI.sub]<0.75,'no loose rock is laid where one stands');}
// ---- 2. the shape ----
{let bad=0,nan=0,faces=0,over=0,wide=0;for(const b of L){const B=Z.rbBuild(b),M=B.M,n=M.p.length/3;faces+=n/3;if(n!==M.n.length/3||n!==M.c.length/3||n%9&&n%3)bad++;
    for(let i=0;i<M.p.length;i+=3){const y=M.p[i+1],r=Math.hypot(M.p[i],M.p[i+2]);if(!(Math.abs(Math.hypot(M.n[i],M.n[i+1],M.n[i+2])-1)<1e-4)||!(M.c[i]>=0&&M.c[i]<=1.2))nan++;if(y>b.H+0.7)over++;if(r>b.R*1.55)wide++;}
    if(B.S.length<3)bad++;}
  ok(!bad&&!nan,Math.round(faces)+' faces in all, every one whole, its normal of length one and its colour a colour');ok(!over&&!wide,'none higher or wider than its block says');ok(faces/L.length<800,'about '+Math.round(faces/L.length)+' faces to a block');}
{ // rays at each from all round and from under its top: the first face each meets is seen from its front, or the block is open there. A place inside a trunk (the way out of it goes through more backs than fronts) is no place to look from
  const cast=(p,N,o,d,all)=>{let best=1e9,face=0,net=0;for(let i=0;i<p.length;i+=9){const a=N[i],b=N[i+1],c=N[i+2],dn=d[0]*a+d[1]*b+d[2]*c;if(Math.abs(dn)<1e-9)continue;const u=((p[i]-o[0])*a+(p[i+1]-o[1])*b+(p[i+2]-o[2])*c)/dn;if(u<=0||(!all&&u>=best))continue;const x=o[0]+d[0]*u,y=o[1]+d[1]*u,z=o[2]+d[2]*u;let inn=true;
      for(let k=0;k<3&&inn;k++){const e=i+k*3,f=i+(k+1)%3*3,ex=p[f]-p[e],ey=p[f+1]-p[e+1],ez=p[f+2]-p[e+2],wx=x-p[e],wy=y-p[e+1],wz=z-p[e+2];inn=(ey*wz-ez*wy)*a+(ez*wx-ex*wz)*b+(ex*wy-ey*wx)*c>=-1e-7;}if(inn){best=u;face=dn;net+=dn>0?1:-1;}}return all?net:face;}; // under 0 a front, over 0 a back, 0 nothing
  let open=0,hit=0,s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(const b of L){const {p,n:N}=Z.rbBuild(b).M;for(let q=0;q<90;q++){const a=rnd()*6.283,un=q%3===0,r=b.R*(un?0.75*Math.sqrt(rnd()):1.7),o=[Math.cos(a)*r,b.H*(un?0.25+0.2*rnd():rnd()*1.6),Math.sin(a)*r],w=b.R*(un?0.6:1.4),t=[(un?o[0]:0)+(rnd()-0.5)*w,b.H*(un?1:0.15+0.85*rnd()),(un?o[2]:0)+(rnd()-0.5)*w];
      if(un&&[0,1,2,3,4].filter(k=>cast(p,N,o,[Math.cos(k*1.2566),0,Math.sin(k*1.2566)],true)>0).length>2)continue;const f=cast(p,N,o,[t[0]-o[0],t[1]-o[1],t[2]-o[2]]);if(f)hit++;if(f>0){open++;if(process.env.V)log('   open',b.k,b.R.toFixed(1),b.H.toFixed(1),'from',o.map(v=>v.toFixed(1)).join(),'to',t.map(v=>v.toFixed(1)).join(),un?'under':'');}}}
  ok(hit>1000&&open===0,'no ray of '+hit+' sees into one ('+open+' do)');}
// ---- 3. a cell ----
const T=big.find(b=>!b.k)||big[0],ci=Z.cellOf(T.x),cj=Z.cellOf(T.z),key=Z.ckey(ci,cj);Z.loadChunkNow(ci,cj);let ch=Z.chunks.get(key);
{const G=()=>ch.blocks.geometry.attributes,p=Float32Array.from(G().position.array),c=Float32Array.from(G().color.array),n=ch.solids.length;Z.unloadChunk(ch);Z.loadChunkNow(ci,cj);ch=Z.chunks.get(key);const q=G().position.array,d=G().color.array;ok(q.length===p.length&&q.every((v,i)=>v===p[i])&&d.every((v,i)=>v===c[i])&&ch.solids.length===n,'a cell\'s '+p.length/9+' faces are the same built twice, to the bit');}
// ---- 4. a body ----
{let kept=0,free=0,in_=0,n=0,m=0,f=0;for(const b of L.filter(b=>b.k<2&&Z.cellOf(b.x)===ci&&Z.cellOf(b.z)===cj&&b.R>4)){const y=b.y+b.m*0.8;n++;
    {const p=Z.V3(b.x,y+b.H+4,b.z),v=Z.V3(0,-6,0);let rest=0;for(let k=0;k<240;k++){v.y-=9*0.016;v.y*=0.99;p.y+=v.y*0.016;Z.solidPush(p,0.5,v,null,true);if(Math.abs(v.y)<0.3)rest++;}if(rest>60&&p.y>y+b.H*0.55)kept++;}
    {const p=Z.V3(b.x+0.1,y+b.H*0.35,b.z),q=p.clone();Z.solidPush(p,0.5,null,null,true);if(b.k===0&&Math.hypot(p.x-q.x,p.z-q.z)+Math.abs(p.y-q.y)>0.3)in_++;if(b.k===0)m++;}
    if(!b.k||b.H<1.9)continue;f++;let open=0;for(let a=0;a<12;a++){const p=Z.V3(b.x+Math.cos(a/12*6.283)*b.R*0.8,y+b.H*0.2+0.6,b.z+Math.sin(a/12*6.283)*b.R*0.8),q=p.clone();if(!Z.solidPush(p,0.5,null,null,true)||p.distanceTo(q)<0.05)open++;}if(open>=6)free++;}
  ok(n>1&&kept===n,'a body let fall on each of '+n+' comes to rest on top of it');ok(in_===m,'and one put in a trunk is put out of it');ok(f>0&&free===f,'and under each of its '+f+' taller flat tops there is room to swim');}
// ---- 5. through the old ring ----
{const b=ring[0],i=Z.cellOf(b.x),j=Z.cellOf(b.z);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)if(!Z.chunks.get(Z.ckey(i+u,j+v)))Z.loadChunkNow(i+u,j+v);const hx=b.x+b.hx,hz=b.z+b.hz,go=(p,q,r)=>{const n=60;for(let k=0;k<=n;k++){const c=Z.V3(p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n,p[2]+(q[2]-p[2])*k/n),w=c.clone();Z.solidPush(c,r,null,null,true);if(c.distanceTo(w)>0.05)return false;}return true;};
  const y=b.y+b.hy+2.6;ok(go([hx,b.y+b.H+3,hz],[hx,y,hz],1.2),'a body as wide as a man is tall goes down through the roof of the old ring');let out=0;for(let a=0;a<48;a++)if(go([hx,y,hz],[b.x+Math.cos(a/48*6.283)*b.R*1.3,b.y+3,b.z+Math.sin(a/48*6.283)*b.R*1.3],1))out++;ok(out>=12,'and out between its legs, '+out+' ways of 48');
  let roof=0;for(const [x,z] of b.st){const p=Z.V3(b.x+x,b.y+b.H+3,b.z+z),v=Z.V3(0,-5,0);let rest=0;for(let k=0;k<240;k++){v.y-=9*0.016;v.y*=0.99;p.y+=v.y*0.016;Z.solidPush(p,0.5,v,null,true);if(Math.abs(v.y)<0.3)rest++;}if(rest>60&&p.y>b.y+b.H-0.3)roof++;}ok(roof===b.st.length,'one let fall over each leg comes to rest on the roof');
  const under=Z.rbAt(b.x+b.st[0][0]*0.95+b.st[1][0]*0.05,b.z+b.st[0][1]*0.95+b.st[1][1]*0.05).shade,mid=Z.rbAt(hx,hz).shade;ok(under<0.6&&mid>0.95,'it is dark under the roof ('+under.toFixed(2)+') and light under the hole ('+mid.toFixed(2)+')');}
log(fails?'block: '+fails+' FAILED':'block: ok');process.exit(fails?1:0);
