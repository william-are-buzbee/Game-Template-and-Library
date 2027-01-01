// Headless check of a body behind its head (physics.js bodyBend, v11.496): the eel bends where its head turned. Each turn is driven by hand, clear of any ground, with the swim wave on: the head goes at a speed and turns at a rate, and the
// body's points are read off the chain itself (v11.NNN: of the eel's new body, longback.js, its links two thirds as long, at its own size). What is asked: it turns about in far less room than its length; each part goes the way the head went; standing still it folds and does not swing; swimming straight it is as
// it was; no joint folds past its limit and no segment stretches; up and down as well as sideways; and a teleport leaves it straight. TELL=1 says the numbers of the old way beside them (BEND.max 0).
const fs=require('fs'),path=require('path'),os=require('os'),ROOT=path.join(__dirname,'..');
let js=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#').map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__bend={compile,SPECS,stepRigs,rigSkin,lkLoose,LONGB,BEND,setT(v){t=v;},V3};';
const tmp=path.join(os.tmpdir(),'tethys_bend_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');process.env.PICK='0';
require('./stub.js');require(tmp);fs.unlinkSync(tmp);
const X=global.__bend;let fails=0;const check=(ok,msg)=>{if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);},dt=1/60,tell=process.env.TELL==='1',NOSE=X.SPECS.eel.core.hl*X.SPECS.eel.s;
// one turn: v m/s ahead, w rad/s to the side (up: nose up), from a straight swim, until the head has turned `deg`; then the straight on for `after` s
function swim(o){const b=X.compile(X.SPECS.eel),g=b.g,c=b.rigs[0].chains[0],P=[0,6000,0],own={b:b,rigO:null,rigV:null,shapesW:[],reach:0,pos:g.position,armS:0};let yaw=0,pit=0,T=0,turned=0,stray=0,worst=1,stretch=0,tip=0,off=0;const path=[],n=c.n;
  const q=new THREE.Quaternion(),e=new THREE.Euler();
  const step=w=>{T+=dt;X.setT(T);if(o.up)pit-=w*dt;else yaw+=w*dt;turned+=w*dt;e.set(pit,yaw,0,'YXZ');q.setFromEuler(e);const f=new THREE.Vector3(0,0,1).applyQuaternion(q);P[0]+=f.x*o.v*dt;P[1]+=f.y*o.v*dt;P[2]+=f.z*o.v*dt;g.position.set(P[0],P[1],P[2]);g.quaternion.copy(q);g.updateMatrix();b.anim(T,o.wave===0?0:o.v,{});
    const t0=[c.pts[n*3],c.pts[n*3+1],c.pts[n*3+2]];X.stepRigs(own,null,dt);path.push(P.slice());return Math.hypot(c.pts[n*3]-t0[0],c.pts[n*3+1]-t0[1],c.pts[n*3+2]-t0[2])/dt;};
  for(let i=0;i<180;i++)step(0);
  const size=()=>{const Q=[];for(let k=0;k<=n;k++)Q.push([c.pts[k*3],c.pts[k*3+1],c.pts[k*3+2]]);const f=new THREE.Vector3(0,0,NOSE).applyQuaternion(q);Q.push([P[0]+f.x,P[1]+f.y,P[2]+f.z]);return Q;};
  const N=Math.round(o.deg*Math.PI/180/o.w/dt);let tipMax=0;
  for(let i=0;i<N;i++){const s=step(o.w);tipMax=Math.max(tipMax,s);for(let k=2;k<=n;k++){const i3=k*3,a=[0,1,2].map(j=>c.pts[i3-3+j]-c.pts[i3-6+j]),d=[0,1,2].map(j=>c.pts[i3+j]-c.pts[i3-3+j]);worst=Math.min(worst,(a[0]*d[0]+a[1]*d[1]+a[2]*d[2])/(Math.hypot(...a)*Math.hypot(...d)));}
    {const f=new THREE.Vector3(0,0,1).applyQuaternion(q),h=[0,1,2].map(j=>c.pts[j]-c.pts[3+j]);off=Math.max(off,Math.acos(Math.min(1,(h[0]*f.x+h[1]*f.y+h[2]*f.z)/Math.hypot(...h)))*180/Math.PI);}
    for(let k=1;k<=n;k++)stretch=Math.max(stretch,Math.abs(Math.hypot(c.pts[k*3]-c.pts[k*3-3],c.pts[k*3+1]-c.pts[k*3-2],c.pts[k*3+2]-c.pts[k*3-1])/c.L[k-1]-1));}
  // how far each part is from where the head has been
  const S=size();for(let k=1;k<=n;k++){let m=1e9;for(const p of path)m=Math.min(m,Math.hypot(S[k][0]-p[0],S[k][1]-p[1],S[k][2]-p[2]));stray=Math.max(stray,m);}
  let bend=0;{const a=[0,1,2].map(j=>c.pts[j]-c.pts[3+j]),d=[0,1,2].map(j=>c.pts[n*3-3+j]-c.pts[n*3+j]);bend=Math.acos(Math.max(-1,Math.min(1,(a[0]*d[0]+a[1]*d[1]+a[2]*d[2])/(Math.hypot(...a)*Math.hypot(...d)))))*180/Math.PI;}
  return {own:own,v:v=>{o.v=v;},stray:stray,bend:bend,worst:Math.acos(worst)*180/Math.PI,stretch:stretch,tip:tipMax,off:off,c:c,step:step,P:P,g:g};}
const say=(n,r)=>console.log('    '+n.padEnd(34)+' head off '+r.off.toFixed(1)+'°, off the head\'s way '+r.stray.toFixed(2)+' m, tail to head '+r.bend.toFixed(0)+'°, the sharpest joint '+r.worst.toFixed(0)+'°, the tail\'s fastest '+r.tip.toFixed(1)+' m/s, stretched '+(100*r.stretch).toFixed(1)+'%');
const ways=[['3 m/s, 3 rad/s, half round',{v:3,w:3,deg:180}],['5 m/s, 2 rad/s, half round',{v:5,w:2,deg:180}],['8 m/s, 1.5 rad/s, half round',{v:8,w:1.5,deg:180}],['standing, 2 rad/s, half round',{v:0,w:2,deg:180}],['4 m/s, nose up 2 rad/s, 80°',{v:4,w:2,deg:80,up:true}],['5 m/s, straight',{v:5,w:1e-6,deg:2e-4}]];
if(tell){const m=X.BEND.max;X.BEND.max=0;for(const [n,o] of ways)say('before: '+n,swim(o));X.BEND.max=m;}
const R=ways.map(([n,o])=>{const r=swim(o);say(n,r);return r;});if(tell)process.exit(0);
// how far round its own way goes over its length, and no more than half a turn: most of that is what it must be bent by. (v11.NNN: 150, 70 and 50° were asked of 8.2 m, whose way bends 183 and 88° at the last two; 4.8 m of body has 109 and 51° to lie on)
const LEN=Array.from(R[0].c.L).reduce((a,b)=>a+b,0),ASK=ways.slice(0,3).map(([,o])=>Math.min(180,LEN*o.w/o.v*180/Math.PI)),BENT=ways.slice(0,3).map(([,o])=>swim(Object.assign({},o,{wave:0})).bend); // the swim's wave left out: it swings the last length 15° to either side, which is a third of the last of them
check(BENT.every((b,i)=>b>0.8*ASK[i]),'it bends to turn: tail to head '+BENT.map(b=>b.toFixed(0)).join(', ')+'° after half a round, of the '+ASK.map(a=>a.toFixed(0)).join(', ')+' its way has along its '+LEN.toFixed(1)+' m (the old way 30° at most)');
check(R[1].stray<1.4&&R[2].stray<1.4&&R[4].stray<1.7,'each part goes the way the head went: at most '+[1,2,4].map(i=>R[i].stray.toFixed(2)).join(', ')+' m off it with the wave on (the old way 5.8, 1.4, 5.2)');
check(R[3].bend>110&&R[3].tip<12,'standing it folds: '+R[3].bend.toFixed(0)+'°, its tail at '+R[3].tip.toFixed(1)+' m/s at most (19.5)');
check(Math.max(...R.slice(0,3).map(r=>r.tip))<16,'its tail is not flung round: '+Math.max(...R.slice(0,3).map(r=>r.tip)).toFixed(1)+' m/s at most (39)');
check(R[4].bend>55,'up and down too: '+R[4].bend.toFixed(0)+'° of 80');
check(R[5].stray<0.8,'straight on, its tail stays within '+R[5].stray.toFixed(2)+' m of its way, wave and all (2.98)');
check(Math.max(...R.map(r=>r.worst))<44,'no joint folds past its limit: '+Math.max(...R.map(r=>r.worst)).toFixed(0)+'° at most');
check(Math.max(...R.map(r=>r.stretch))<0.02,'and no length is drawn out: '+(100*Math.max(...R.map(r=>r.stretch))).toFixed(1)+'%');
check(Math.max(...R.map(r=>r.off))<1,'the head looks where its mouth does: '+Math.max(...R.map(r=>r.off)).toFixed(2)+'° apart at most');
{const r=swim({v:3,w:3,deg:180});for(let i=0;i<300;i++)r.step(0);const n=r.c.n,p=r.c.pts,a=Math.atan2(p[0]-p[3],p[2]-p[5]),d=Math.atan2(p[0]-p[n*3],p[2]-p[n*3+2]);let q=Math.abs(a-d);q=Math.min(q,2*Math.PI-q)*180/Math.PI;check(q<12,'five seconds on it is straight behind its head again: '+q.toFixed(0)+'° off');
  r.P[0]+=500;r.step(0);r.step(0);let big=0;for(let k=1;k<=n;k++)big=Math.max(big,Math.hypot(p[k*3]-r.P[0],p[k*3+2]-r.P[2]));check(big<n*0.72+0.5&&r.c.bend.every(v=>Math.abs(v)<0.2),'put down somewhere else it comes along, straight');}
// straight up, over and down again, twice round, and about on its tail: no link of its skin turns over. A frame goes from link to link (rigSkin), so a step turns each by what the body turns and the joint moves
{const r=swim({v:4,w:2,deg:720,up:true}),n=r.c.n,F=X.rigSkin.F,was=[];let most=0,twist=0;const look=()=>{for(let k=0;k<n;k++){const f=(r.c.base+k)*12,y=[F[f+3],F[f+4],F[f+5]],z=[F[f+6],F[f+7],F[f+8]];if(was[k]){const a=Math.acos(Math.min(1,y[0]*was[k][0]+y[1]*was[k][1]+y[2]*was[k][2]))*180/Math.PI;most=Math.max(most,a);}was[k]=y;
    if(k){const p=f-12,d=F[p+3]*y[0]+F[p+4]*y[1]+F[p+5]*y[2],q=F[p+6]*z[0]+F[p+7]*z[1]+F[p+8]*z[2];twist=Math.max(twist,Math.acos(Math.min(1,d))-Math.acos(Math.min(1,q)));}}}; // in its own frame: how far each link's back leans from a step to the next, and off the one's before it beyond what the joint bends
  for(let i=0;i<400;i++){r.step(2);look();}check(most<8&&twist<0.02,'over and round again none of its links turns over: a link leans '+most.toFixed(1)+'° in a step at most, and is twisted '+(twist*180/Math.PI).toFixed(1)+'° on the one before');}
// laid in its hole (longback.js LKH): it stays as it was put, looks about and its body lies where it lay, and let go it leaves along its own folds
{const r=swim({v:0,w:1e-6,deg:2e-4}),c=r.c,n=c.n,hung=r.own.b.rigs[0].chains.filter(k=>k.of===c&&k.sign<0),pts=()=>[Array.from(c.pts)],tips=()=>hung.map(k=>Array.from(k.pts)),off=(A,B)=>{let m=0;A.forEach((a,j)=>{for(let i=0;i<a.length;i+=3)m=Math.max(m,Math.hypot(a[i]-B[j][i],a[i+1]-B[j][i+1],a[i+2]-B[j][i+2]));});return m;};
  const sharp=()=>{let w=1;for(let k=2;k<=n;k++){const i=k*3,a=[0,1,2].map(j=>c.pts[i-3+j]-c.pts[i-6+j]),d=[0,1,2].map(j=>c.pts[i+j]-c.pts[i-3+j]);w=Math.min(w,(a[0]*d[0]+a[1]*d[1]+a[2]*d[2])/(Math.hypot(...a)*Math.hypot(...d)));}return Math.acos(w)*180/Math.PI;};
  c.hole={x:r.P[0],y:r.P[1],z:r.P[2],s:0,c:1,a:0,w:0,h:0,top:0,mx:0,my:0,mz:0};c.out=0;c.lie=1;for(let i=0;i<60;i++)r.step(0);const A=pts();const T0=tips();let w=sharp(),stir=0;for(let i=0;i<600;i++){r.step(0);if(i%20===0)stir=Math.max(stir,off(T0,tips()));}const B=pts();w=Math.max(w,sharp());
  for(let i=0;i<60;i++)r.step(0.5);for(let i=0;i<60;i++)r.step(-0.5);for(let i=0;i<60;i++)r.step(0);const C=pts();w=Math.max(w,sharp());
  let far=0;for(let k=0;k<=n;k++)far=Math.max(far,Math.hypot(c.pts[k*3]-r.P[0],c.pts[k*3+1]-r.P[1],c.pts[k*3+2]-r.P[2]));
  check(off(A,B)<0.04&&off(B,C)<0.04&&stir<0.25&&w<40,'laid folded it stays: '+(off(A,B)*100).toFixed(1)+' cm moved in ten seconds, '+(off(B,C)*100).toFixed(1)+' more after a look half a radian aside and back, its sharpest joint '+w.toFixed(0)+'°; only its lashes stir, '+(stir*100).toFixed(0)+' cm');
  check(far<LEN*0.55,'and all of its '+LEN.toFixed(1)+' m lie within '+far.toFixed(2)+' m of its head');
  X.lkLoose(c,r.g.quaternion);const way=[];r.v(3);let out=0;for(let i=0;i<180;i++){r.step(0);out=Math.max(out,sharp());way.push(r.P.slice());}let a=0;for(let k=1;k<=n;k++)a=Math.max(a,Math.hypot(c.pts[k*3]-r.P[0],c.pts[k*3+1]-r.P[1]));check(out<44&&a<0.6,'let go and off at 3 m/s it unwinds along itself: no joint past '+out.toFixed(0)+'°, and three seconds on it is behind its head, '+a.toFixed(2)+' m off the line at most');}
// what hangs from its end keeps to it, closed while it swims and open as it stops
{const r=swim({v:6,w:1e-6,deg:2e-4}),c=r.c,L=r.own.b.rigs[0].chains.filter(k=>k.of===c&&k.sign<0),end=()=>Math.max(...L.map(k=>Math.hypot(k.pts[0]-c.pts[c.n*3],k.pts[1]-c.pts[c.n*3+1],k.pts[2]-c.pts[c.n*3+2]))),wide=()=>{let m=0;for(const a of L)for(const b of L){const i=a.n*3;m=Math.max(m,Math.hypot(a.pts[i]-b.pts[i],a.pts[i+1]-b.pts[i+1],a.pts[i+2]-b.pts[i+2]));}return m;};
  let root=0;for(let i=0;i<120;i++){r.step(1.5);root=Math.max(root,end());}for(let i=0;i<120;i++)r.step(0);const shut=wide();r.v(0.5);let open=0;for(let i=0;i<60;i++){r.step(0);root=Math.max(root,end());open=Math.max(open,wide());}for(let i=0;i<400;i++)r.step(0);const rest=wide();
  check(L.length===3&&root<0.16,'its '+L.length+' lashes hang from its last link: their roots '+root.toFixed(2)+' m from its end at most, turning and stopping');check(open>shut*2.5&&rest>shut*1.3&&rest<open,'closed they are '+shut.toFixed(2)+' m wide, '+open.toFixed(2)+' as it brakes, '+rest.toFixed(2)+' as it hangs still');}
console.log(fails?'bend: '+fails+' FAILED':'bend: ok');process.exit(fails?1:0);
