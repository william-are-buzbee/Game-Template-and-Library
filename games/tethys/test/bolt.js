// Headless check of the lightning (v11.384, src/bolt.js, CLOUDS.md §26): where and how often it strikes, that it never flickers faster than an eye a strobe can harm allows, the channel's shape, the thunder's delay.
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
const ORDER=fs.readFileSync(path.join(ROOT,'src','order.txt'),'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&s[0]!=='#');
let js=ORDER.map(n=>fs.readFileSync(path.join(ROOT,'src',n+'.js'),'utf8')).join('\n');
js+='\nglobal.__b={BOLT,BOLTS,RUMBLE,BOLT_PASS,boltBirth,boltE,boltPath,boltStrike,updateBolts,updateSky,SKY,GALE,CELLS,player,sampleH,seasonAt,YEAR_D,DAY_H,SHWR,get TIDE(){return TIDE;},get t(){return t;},set t(v){t=v;},set clock(v){clockH=v;},hear(f){thunder=f;}};';
const tmp=path.join(require('os').tmpdir(),'tethys_bolt_'+process.pid+'.js');fs.writeFileSync(tmp,'(function(){"use strict";\n'+js+'\n})();');process.env.PICK='1';
require('./stub.js');require(tmp);fs.unlinkSync(tmp);
const S=global.__b,B=S.BOLT,K=S.SKY,T=v=>+v.toFixed(3);let bad=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++;};
const heard=[];S.hear((D,k)=>heard.push([S.t,D,k]));const P=S.player.pos;P.set(9000,2,17000);S.CELLS.length=0;
// run(s, storm): s seconds of it; the flashes born, and the sky's swell and the strokes each frame
const run=(s,storm,each)=>{const born=[];K.storm=storm;let seen=null;for(let i=0;i<s*60;i++){S.t+=1/60;S.updateBolts(1/60);const q=S.BOLTS[S.BOLTS.length-1];if(q&&q!==seen){seen=q;born.push({t:S.t,q:q});}if(each)each(q);}return born;};
ok(run(600,0).length===0&&K.flash===0,'no storm, no shower: no lightning');
const sky=[];let rises=0,up=false,last=0;const g=run(1800,1,()=>{if(K.flash>last+0.02&&!up){up=true;rises++;sky.push(S.t);}else if(K.flash<last)up=false;last=K.flash;});
ok(g.length>95&&g.length<170,'a full gale: '+g.length+' flashes in half an hour (one in '+(1800/g.length).toFixed(0)+' s)');
{let m=9;for(let i=1;i<g.length;i++)m=Math.min(m,g[i].t-g[i-1].t);ok(m>=B.apart,'never two within '+B.apart+' s ('+T(m)+')');}
ok(rises<=g.length,'the sky swells once a flash, whatever its strokes: '+rises+' for '+g.length);
{const d=g.map(e=>e.q.D),n=d.filter(v=>v<2500).length/d.length,c=g.filter(e=>e.q.ground).length/g.length;ok(Math.min(...d)>=B.near*0.99&&Math.max(...d)<=B.reach*1.01,'from '+(Math.min(...d)/1000).toFixed(1)+' to '+(Math.max(...d)/1000).toFixed(1)+' km off, '+(n*100).toFixed(0)+'% nearer than 2.5');ok(c>0.28&&c<0.56,(c*100).toFixed(0)+'% come down');}
// the flicker: the strokes' rises in any one second, over many flashes; W3C's line is three
{let most=0;for(let i=0;i<400;i++){const q=S.boltBirth(P.x+3000,P.z,true),ts=q.st.map(s=>s[0]);let n=0;for(let a=0;a<ts.length;a++)n=Math.max(n,ts.filter(v=>v>=ts[a]&&v<ts[a]+1).length);most=Math.max(most,n);}ok(most<=3,'at most '+most+' strokes in a second');}
{const q=S.boltBirth(P.x+3000,P.z,true);q.st=[[0,1]];q.t=0;const a=S.boltE(q);q.t=0.1;const b=S.boltE(q);q.t=B.life;ok(a===1&&b>=0.25&&b<0.5&&S.boltE(q)<0.01,'a stroke is whole at once, '+T(b)+' a tenth of a second on, out by its end');}
// the thunder
{S.RUMBLE.length=0;heard.length=0;S.BOLTS.length=0;const t0=S.t,q=S.boltStrike(P.x+2600,P.z,false);run(16,0);ok(heard.length===1&&Math.abs(heard[0][0]-t0-heard[0][1]/343)<0.05,'a flash '+T(q.D/1000)+' km off is heard '+T(heard[0][0]-t0)+' s after');S.boltStrike(P.x+20000,P.z,true);ok(S.RUMBLE.length===0,'one 20 km off is only seen');}
// the channel
{let w=0,off=0,n=0,deep=0;for(let i=0;i<60;i++){const q=S.boltBirth(P.x+3000,P.z,true),R=S.boltPath(q),M=R.slice(0,B.seg+1),e=M[M.length-1];n=Math.max(n,R.length);if(Math.hypot(e[0]-q.fx,e[1]-q.fy,e[2]-q.fz)>0.01)w++;for(const p of R){if(!p.slice(0,5).every(isFinite))w++;if(p[1]<q.fy-60)deep++;}
    let L=0;for(let k=1;k<M.length;k++)L+=Math.hypot(M[k][0]-M[k-1][0],M[k][1]-M[k-1][1],M[k][2]-M[k-1][2]);off+=L/Math.hypot(q.x-e[0],q.y-e[1],q.z-e[2])/60;}
  ok(w===0&&deep===0,'the channel ends at its foot, no branch under the sea');ok(off>1.08&&off<1.9,'it is '+T(off)+' as long as the straight line');ok(!S.BOLT_PASS||n<=S.BOLT_PASS.N,n+' points at most, within its mesh');}
// a shower's: the still season's, about one in three, and only while it rains
{const Y=S.YEAR_D*S.DAY_H;let hs=0,hw=0;for(let h=0;h<Y;h+=1){if(S.seasonAt(h)<S.seasonAt(hs))hs=h;if(S.seasonAt(h)>S.seasonAt(hw))hw=h;}
  const share=h=>{S.clock=h;let n=0;for(let i=0;i<300;i++){S.CELLS.length=0;const c={ax:i*977,az:i*613,R:2600,t:300,s:0,x:P.x+4000,z:P.z};S.CELLS.push(c);S.updateBolts(1/60);if(c.el)n++;}return n/300;},a=share(hs),b=share(hw);ok(a>0.25&&a<0.45&&b===0,'of the still season\'s showers '+(a*100).toFixed(0)+'% carry it, of the windy season\'s none');
  S.CELLS.length=0;S.CELLS.push({ax:0,az:0,R:2600,t:300,s:1,x:P.x+6000,z:P.z,el:true});S.BOLTS.length=0;const r=run(900,0);ok(r.length>25&&r.length<75&&r.every(e=>Math.hypot(e.q.x-P.x-6000,e.q.z-P.z)<1801),'one of them, whole: a flash in '+(900/r.length).toFixed(0)+' s, inside it');S.CELLS.length=0;}
console.log(bad?'bolt: FAILED':'bolt: ok');process.exit(bad?1:0);
