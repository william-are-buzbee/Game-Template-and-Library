// Headless check of a body behind its head (physics.js bodyBend, v11.496): the eel bends where its head turned. Each turn is driven by hand, clear of any ground, with the swim wave on: the head goes at a speed and turns at a rate, and the
// body's points are read off the chain itself. What is asked: it turns about in far less room than its length; each part goes the way the head went; standing still it folds and does not swing; swimming straight it is as
// it was; no joint folds past its limit and no segment stretches; up and down as well as sideways; and a teleport leaves it straight. TELL=1 says the numbers of the old way beside them (BEND.max 0).
const fs=require('fs'),path=require('path'),os=require('os'),ROOT=path.join(__dirname,'..');
let js=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#').map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__bend={compile,SPECS,stepRigs,BEND,setT(v){t=v;},V3};';
const tmp=path.join(os.tmpdir(),'tethys_bend_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');process.env.PICK='0';
require('./stub.js');require(tmp);fs.unlinkSync(tmp);
const X=global.__bend;let fails=0;const check=(ok,msg)=>{if(!ok){fails++;console.error('  FAIL '+msg);}else console.log('  ok   '+msg);},dt=1/60,tell=process.env.TELL==='1',NOSE=X.SPECS.eel.core.hl;
// one turn: v m/s ahead, w rad/s to the side (up: nose up), from a straight swim, until the head has turned `deg`; then the straight on for `after` s
function swim(o){const b=X.compile(X.SPECS.eel,1),g=b.g,c=b.rigs[0].chains[0],P=[0,6000,0],own={b:b,rigO:null,rigV:null,shapesW:[],reach:0,pos:g.position,armS:0};let yaw=0,pit=0,T=0,turned=0,stray=0,worst=1,stretch=0,tip=0,off=0;const path=[],n=c.n;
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
  return {stray:stray,bend:bend,worst:Math.acos(worst)*180/Math.PI,stretch:stretch,tip:tipMax,off:off,c:c,step:step,P:P,g:g};}
const say=(n,r)=>console.log('    '+n.padEnd(34)+' head off '+r.off.toFixed(1)+'°, off the head\'s way '+r.stray.toFixed(2)+' m, tail to head '+r.bend.toFixed(0)+'°, the sharpest joint '+r.worst.toFixed(0)+'°, the tail\'s fastest '+r.tip.toFixed(1)+' m/s, stretched '+(100*r.stretch).toFixed(1)+'%');
const ways=[['3 m/s, 3 rad/s, half round',{v:3,w:3,deg:180}],['5 m/s, 2 rad/s, half round',{v:5,w:2,deg:180}],['8 m/s, 1.5 rad/s, half round',{v:8,w:1.5,deg:180}],['standing, 2 rad/s, half round',{v:0,w:2,deg:180}],['4 m/s, nose up 2 rad/s, 80°',{v:4,w:2,deg:80,up:true}],['5 m/s, straight',{v:5,w:1e-6,deg:2e-4}]];
if(tell){const m=X.BEND.max;X.BEND.max=0;for(const [n,o] of ways)say('before: '+n,swim(o));X.BEND.max=m;}
const R=ways.map(([n,o])=>{const r=swim(o);say(n,r);return r;});if(tell)process.exit(0);
check(R[0].bend>150&&R[1].bend>70&&R[2].bend>50,'it bends to turn: tail to head '+R.slice(0,3).map(r=>r.bend.toFixed(0)).join(', ')+'° after half a round (the old way 30° at most)');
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
console.log(fails?'bend: '+fails+' FAILED':'bend: ok');process.exit(fails?1:0);
